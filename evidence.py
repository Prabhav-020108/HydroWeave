"""Versioned source adapters and validation for HydroWeave."""
from collections import defaultdict
from functools import lru_cache
from io import StringIO
from pathlib import Path
import csv
import hashlib
import json
import math
import re

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "data" / "raw"
DOI = "10.17632/t7fr46vjcs.2"
DATA_URL = "https://data.mendeley.com/datasets/t7fr46vjcs/2"
LAYUPS = {"8": "[90₈]", "7": "[0₁, 90₇]", "6": "[0₂, 90₆]", "5": "[0₃, 90₅]"}
PHASES = {
    "cycle1": ("1st_absorb_weight.csv", "Immersion · cycle 1 absorption"),
    "cycle10": ("10th_absorb_weight.csv", "Immersion · cycle 10 absorption"),
    "desorb": ("10th_desorb_weight.csv", "50% RH · cycle 10 desorption"),
}
RH = [9, 33, 44, 75, 85, 100]
TENSILE_PREFIXES = {"longitudinal": "L", "transverse": "W"}
UPLOAD_HEADER = "time_min,uptake_pct,specimen_id\n"
MATERIAL = "Flax fibre / shape-memory epoxy"


def rows(file):
    with (RAW / file).open(newline="", encoding="cp1252") as source:
        yield from enumerate(csv.reader(source), start=1)


def provenance(file, row, column):
    return {"doi": DOI, "file": file, "row": row, "column": column}


def percent_gain(mass, reference):
    if reference <= 0:
        raise ValueError("Reference mass must be positive.")
    return 100 * (mass - reference) / reference


@lru_cache(maxsize=12)
def diffusion_curves(phase, layup):
    filename = "2- Mass Diffusion/" + PHASES[phase][0]
    curves = {}
    first = 2 if phase == "desorb" else 1
    for row, values in rows(filename):
        if values[0] == "Specimen Index":
            times = [float(value) for value in values[first:]]
        elif values[0].startswith(f"{layup}-"):
            reference = float(values[1])
            curves[values[0]] = [
                {
                    "t": time, "y": percent_gain(float(value), reference),
                    "mass_mg": float(value), "reference_mg": reference,
                    **provenance(filename, row, col),
                }
                for col, (time, value) in enumerate(zip(times, values[first:], strict=True), start=first + 1)
                if value.strip()
            ]
    if not curves:
        raise ValueError("No experimental diffusion curves match that laminate and phase.")
    return curves


@lru_cache(maxsize=1)
def measurements():
    file = "1-Water Vapor Sorption/moisture content.csv"
    vapour = []
    for row, values in rows(file):
        if values[0] == "Specimen Index":
            levels = [int(value.strip("%")) for value in values[1:]]
        elif re.fullmatch(r"[5678]-\d+", values[0]):
            for col, (rh, value) in enumerate(zip(levels, values[1:]), start=2):
                if value.strip():
                    vapour.append({
                        "specimen": values[0], "layup": values[0][0], "rh": rh,
                        "branch": "Absorption" if col <= 7 else "Desorption",
                        "y": float(value), **provenance(file, row, col),
                    })
    file = "3-Hygroscopic Expansion/longitude and transverse expansion.csv"
    expansion = []
    for row, values in rows(file):
        if row > 1 and values[0].strip():
            expansion.append({
                "x": float(values[0]), "longitudinal": float(values[1]),
                "transverse": float(values[2]), **provenance(file, row, None),
            })
    file = "4-Tensile Property/Tensile modulus.csv"
    mechanics = []
    for row, values in rows(file):
        if row > 1 and values[0].strip():
            mechanics.append({
                "specimen": values[0], "direction": values[1].replace("longitude", "longitudinal").lower(),
                "temperature": int(values[2]), "condition": "Immersed" if values[3].lower() == "immersed" else "50% RH",
                "y": float(values[4]), **provenance(file, row, 5),
            })
    return {"vapour": vapour, "expansion": expansion, "mechanics": mechanics}


@lru_cache(maxsize=1)
def manifest():
    return json.loads((RAW / "manifest.json").read_text())


def stress_curve(name):
    if not re.fullmatch(r"[LW]-(20|40|60|80|100)-(dry|wet)-[1-5]", name):
        raise ValueError("Choose a published tensile specimen.")
    file = f"4-Tensile Property/strain-stress/{name}.csv"
    data = [
        {"x": float(v[0]), "y": float(v[1]), "row": row}
        for row, v in rows(file) if row > 1 and v[0].strip()
    ]
    step = max(1, math.ceil(len(data) / 1800))
    return {"file": file, "total": len(data), "points": data[::step] + (data[-1:] if (len(data) - 1) % step else [])}


def read_upload(name, content, mapping):
    if not name.lower().endswith(".csv") or len(content.encode("utf-8")) > 512_000:
        raise ValueError("Use a UTF-8 CSV file under 500 KB.")
    columns = [mapping.get(key, key) for key in ("time_min", "uptake_pct", "specimen_id")]
    reader = csv.reader(StringIO(content.lstrip("\ufeff")))
    header = next(reader, [])
    if len(set(columns)) != 3 or any(header.count(col) != 1 for col in columns):
        raise ValueError("Map three unique columns for time (min), uptake (%) and specimen ID.")
    time_index, uptake_index, specimen_index = [header.index(column) for column in columns]
    fingerprint = hashlib.sha256(content.encode()).hexdigest()
    curves = defaultdict(list)
    for row_number, row in enumerate(reader, start=2):
        if not any(value.strip() for value in row):
            continue
        try:
            time, uptake = float(row[time_index]), float(row[uptake_index])
            specimen = row[specimen_index].strip()
        except (IndexError, ValueError) as error:
            raise ValueError(f"Row {row_number}: missing/non-numeric time or uptake.") from error
        if not specimen or len(specimen) > 100 or not math.isfinite(time) or not math.isfinite(uptake):
            raise ValueError(f"Row {row_number}: provide finite values and a specimen ID under 101 characters.")
        if not 0 <= time <= 100_000 or not -100 < uptake <= 1000:
            raise ValueError(f"Row {row_number}: values outside the supported minutes / percent range.")
        curves[specimen].append({"t": time, "y": uptake, "doi": "", "file": name, "row": row_number,
                                  "column": uptake_index + 1, "sha256": fingerprint})
        if len(curves) > 40 or row_number > 3000:
            raise ValueError("A CSV can contain up to 40 curves and 2,999 data rows.")
    if not curves:
        raise ValueError("The CSV has no measurements.")
    for specimen, points in curves.items():
        points.sort(key=lambda point: point["t"])
        times = [point["t"] for point in points]
        if times[0] != 0 or len(times) < 4 or len(set(times)) != len(times):
            raise ValueError(f"{specimen}: provide a time-zero record and at least four distinct timestamps.")
    return dict(curves)
