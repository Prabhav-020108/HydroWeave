"""Generate reproducible exports from the same run used by the workspace."""
from dataclasses import asdict
from datetime import datetime
from io import BytesIO, StringIO
import csv
import hashlib
from importlib.metadata import version
from statistics import mean
import json
from xml.sax.saxutils import escape
from zoneinfo import ZoneInfo

from reportlab.graphics.charts.lineplots import LinePlot
from reportlab.graphics.shapes import Drawing, Line, String
from reportlab.graphics.widgets.markers import makeMarker
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from evidence import DATA_URL, DOI, MATERIAL, PHASES
from mechanics import modulus_analysis

BOUNDARY = "Uniform initial state. Fixed surface values on both faces. Edge transport, anisotropy and surface-transfer resistance are omitted."
SOURCE = "Li, Sun, Le Duigou, Guo, Rossiter, Liu, Leng and Scarpa (2022). Mendeley Data V2. CC BY 4.0."


def csv_text(records):
    fields = list(dict.fromkeys(k for record in records for k in record))
    stream = StringIO(newline="")
    writer = csv.DictWriter(stream, fieldnames=fields)
    writer.writeheader()
    writer.writerows(records)
    return stream.getvalue()


def payload(study, scenario, result, evidence, format_):
    scenario_dict = asdict(scenario)
    observed = result["experimental"]
    provenance = sorted({p["file"] for p in observed})
    data = {
        "schema_version": 1, "study": study["title"], "author": study["author"],
        "material": MATERIAL, "scenario": scenario_dict,
        "scenario_sha256": hashlib.sha256(json.dumps(scenario_dict, sort_keys=True).encode()).hexdigest(),
        "dataset": {"doi": result["doi"], "files": provenance,
                    "licence": "CC BY 4.0" if result["doi"] else "User-supplied",
                    "upload_sha256": observed[0].get("sha256")},
        "model_version": result["version"], "boundary": BOUNDARY,
        "software_versions": {pkg: version(pkg) for pkg in ("numpy", "scipy", "reportlab", "streamlit", "plotly")},
        "parameters": {"D_mm2_s": result["diffusivity_mm2_s"], "initial_pct": result["initial"],
                       "surface_pct": result["surface"], "cells": len(result["depth_mm"]),
                       "times_min": result["times"]},
        "training": result["training"], "heldout": result["heldout"],
        "fit_specimens": result["train_ids"], "heldout_specimens": result["heldout_ids"],
        "max_mass_balance_residual_pp": result["balance"], "warnings": result["warnings"],
        "modulus_analysis": modulus_analysis(),
    }
    if format_ == "json":
        data["run"] = result
        return json.dumps(data, ensure_ascii=False, indent=2).encode(), "application/json", "scenario.json"
    if format_ == "measured":
        return csv_text(observed).encode(), "text/csv", "measured-and-fitted.csv"
    if format_ == "series":
        rows = [
            {"time_min": t, "simulated_average_pct": y, "lower_sensitivity_pct": lo,
             "upper_sensitivity_pct": hi, "alternative_model_pct": (result["alternative"]["values"][i] if result["alternative"] else ""),
             "model_version": result["version"], "source_doi": result["doi"]}
            for i, (t, y, lo, hi) in enumerate(zip(result["times"], result["average"], result["sensitivity_low"],
                                                    result["sensitivity_high"], strict=True))
        ]
        return csv_text(rows).encode(), "text/csv", "simulation-curve.csv"
    if format_ == "field":
        rows = [{"time_min": t, "depth_mm": x, "simulated_moisture_pct": y}
                for t, profile in zip(result["times"], result["profile"], strict=True)
                for x, y in zip(result["depth_mm"], profile, strict=True)]
        return csv_text(rows).encode(), "text/csv", "moisture-field.csv"
    if format_ == "modulus_validation":
        return csv_text(data["modulus_analysis"]["predictions"]).encode(), "text/csv", "modulus-holdout.csv"
    if format_ in evidence:
        labels = {
            "vapour": {"rh": "relative_humidity_pct", "y": "moisture_content_pct"},
            "expansion": {"x": "moisture_content_pct", "longitudinal": "longitudinal_strain_pct",
                          "transverse": "transverse_strain_pct"},
            "mechanics": {"temperature": "temperature_c", "y": "tensile_modulus_gpa"},
        }[format_]
        rows = [{labels.get(k, k): v for k, v in row.items()} for row in evidence[format_]]
        return csv_text(rows).encode(), "text/csv", f"{format_}-evidence.csv"
    if format_ != "pdf":
        raise ValueError("Choose a supported export format.")
    return passport(data, result, evidence), "application/pdf", "durability-passport.pdf"


def chart(title, xlabel, ylabel, series, discrete=()):
    drawing = Drawing(485, 210)
    drawing.add(String(0, 193, title, fontName="Helvetica-Bold", fontSize=11, fillColor=colors.HexColor("#172b36")))
    plot = LinePlot()
    plot.x, plot.y, plot.width, plot.height = 53, 47, 415, 130
    plot.data = [pairs for pairs, _ in series]
    plot.yValueAxis.visibleGrid = 1
    plot.yValueAxis.gridStrokeColor = colors.HexColor("#e4e9e8")
    palette = ["#087f75", "#4966ae", "#ae7541", "#772890"]
    for index, (_, label) in enumerate(series):
        line = plot.lines[index]
        shade = colors.HexColor(palette[index])
        line.strokeColor = shade
        line.strokeWidth = 1.35
        if index in discrete:
            line.strokeColor = None
            line.symbol = makeMarker("Circle", size=2.6, fillColor=shade, strokeColor=shade)
        x = index * 145 + 34
        drawing.add(Line(x, 9, x + 11, 9, strokeColor=shade, strokeWidth=2))
        drawing.add(String(x + 15, 6, label, fontSize=8, fillColor=colors.HexColor("#415763")))
    drawing.add(plot)
    drawing.add(String(257, 23, xlabel, fontSize=8.5, textAnchor="middle"))
    drawing.add(String(0, 176, ylabel, fontSize=8.5))
    return drawing


def thermal_payload(study, sc, result, kind):
    """All formats use the same displayed samples and full-step metrics."""
    if kind == "json":
        data = dict(study=study["title"], lab="thermal", config=asdict(sc), result=result)
        return json.dumps(data, ensure_ascii=False, allow_nan=False, indent=2).encode(), "application/json", "thermal-cycle.json"
    times = result["times"]
    if kind in ("series", "field"):
        if kind == "series":
            rows = [dict(time_min=t, **{key+"_c": result[key][i] for key in ("air", "surface", "core", "lumped")})
                    for i, t in enumerate(times)]
        else:
            rows = [dict(time_min=t, depth_mm=z, temperature_c=v)
                    for t, field in zip(times, result["profile"]) for z, v in zip(result["depth_mm"], field)]
        return csv_text(rows).encode(), "text/csv", "thermal-"+kind+".csv"
    if kind != "pdf":
        raise ValueError("Choose a thermal export format.")
    stream = BytesIO()
    doc = SimpleDocTemplate(stream, pagesize=(210*mm, 297*mm), leftMargin=15*mm, rightMargin=15*mm,
                            topMargin=15*mm, bottomMargin=15*mm, title="HydroWeave thermal cycle")
    styles = getSampleStyleSheet()
    content = []

    def paragraph(text, style="BodyText"):
        content.append(Paragraph(escape(text), styles[style]))

    p, q = result["properties"], result["metrics"]
    paragraph("HydroWeave | Thermal cycle", "Title")
    paragraph(study["title"]+" / "+sc.name, "Heading2")
    paragraph(f'{p["label"]}, {sc.thickness_mm:g} mm. Density {p["rho"]} kg/m³, conductivity {p["k"]} W/(m K), '
              f'heat capacity {p["cp"]} J/(kg K).')
    paragraph(f'{sc.initial_c:g} to {sc.target_c:g} °C in {sc.ramp_min:g} min, hold for {sc.hold_min:g} min, '
              f'{sc.cool_min:g} min in {sc.cooling} air at {sc.ambient_c:g} °C. Assumed heating / cooling coefficients '
              f'{result["heating_h"]:g} / {result["cooling_h"]:g} W/(m² K).')
    content.append(Spacer(1, 10))
    content.append(chart("Simulated temperature history", "Elapsed time (min)", "Temperature (°C)",
                         [(list(zip(times, result[k])), label) for k, label in
                          [("core", "Core"), ("surface", "Surface"), ("air", "Air")]]))
    paragraph("Cycle metrics", "Heading2")
    for key, label in [("heat_to_5_min", "Core within 5 °C of target from start"),
                       ("cool_to_5_min", "Core within 5 °C of ambient from transfer")]:
        paragraph(label+" - "+("not reached" if q[key] is None else f"{q[key]:.2f} min"))
    paragraph(f'Maximum surface-to-core gap {q["max_gap_c"]:.4g} °C at {q["gap_time_min"]:.2f} min. '
              f'Core at transfer {q["transfer_core_c"]:.2f} °C, final core {q["end_core_c"]:.2f} °C.')
    paragraph(f'Heating / cooling Biot numbers {q["bi_heating"]:.4g} / {q["bi_cooling"]:.4g}. '
              f'Maximum lumped-to-core difference {q["lumped_max_error_c"]:.4g} °C.')
    paragraph("Model and scope", "Heading2")
    paragraph(f'Version {result["version"]}. Symmetric plane wall, {result["cells"]} cells, backward Euler, '
              f'{result["dt_s"]:g} s steps. Constant properties, two convective faces. No radiation, edge losses, '
              'phase changes or hardness prediction. Simulation only. Air coefficients are scenario assumptions.')
    paragraph(p["reference"])
    paragraph(p["url"], "Normal")
    doc.build(content)
    return stream.getvalue(), "application/pdf", "thermal-cycle.pdf"


def passport(data, result, evidence):
    doc = BytesIO()
    styles = getSampleStyleSheet()
    story = []

    def add(text, style="BodyText"):
        normalized = str(text).translate(str.maketrans({"₀":"0","₁":"1","₂":"2","₃":"3","₅":"5","₆":"6","₇":"7","₈":"8","−":"-"}))
        story.append(Paragraph(escape(normalized), styles[style]))

    def footer(canvas, document):
        canvas.setFillColor(colors.HexColor("#526973"))
        canvas.setFont("Helvetica", 8)
        canvas.drawString(17 * mm, 12 * mm, "HYDROWEAVE  /  DURABILITY PASSPORT")
        canvas.drawRightString(193 * mm, 12 * mm, str(document.page))

    sc = data["scenario"]
    add("HydroWeave", "Title")
    add("Durability Passport", "Heading1")
    add(data["study"], "Heading2")
    if data["author"]:
        add(data["author"])
    add(datetime.now(ZoneInfo("Asia/Kolkata")).date().isoformat() + " IST")
    ply_90 = int(sc["layup"])
    layup = f"90° × {ply_90}" if ply_90 == 8 else f"0° × {8 - ply_90}, 90° × {ply_90}"
    add(f'{data["material"]} • [{layup}] • {sc["name"]}')
    add(f'{PHASES[sc["phase"]][1]} • {sc["minutes"]:g} min • {sc["thickness_mm"]:g} mm')
    add("Source and protocol", "Heading2")
    if result["doi"]:
        add(f"{SOURCE} DOI {DOI}. {DATA_URL}")
        add("Reference conditioning was 50% RH at 23 °C. " +
            ("The recorded drying phase followed saturation and used a 50% RH environment." if sc["phase"] == "desorb"
             else "Absorption was measured in room-temperature deionized water."))
    else:
        add(f'User-supplied measurements. Input CSV SHA-256 {data["dataset"]["upload_sha256"]}.')
    add(", ".join(data["dataset"]["files"]))
    add("Model and verification", "Heading2")
    add("Fick's second law, dC/dt = D × d²C/dx². Effective one-dimensional, cell-centred finite-volume slab.")
    add(BOUNDARY)
    add(f'D = {result["diffusivity_mm2_s"]:.3e} mm²/s. Initial = {result["initial"]:.3f}%. Surface = {result["surface"]:.3f}%.')
    add(f'Analytical mean discrepancy {result["benchmark"]:.3e} percentage points. Mass-balance residual {result["balance"]:.3e} percentage points.')
    add(f'Fit specimens {", ".join(result["train_ids"])}. Training RMSE {result["training"]["rmse"]:.3f} and MAE {result["training"]["mae"]:.3f} percentage points.')
    if result["heldout"]:
        add(f'Held-out specimens {", ".join(result["heldout_ids"])}. RMSE {result["heldout"]["rmse"]:.3f} and MAE {result["heldout"]["mae"]:.3f} percentage points. Each prediction uses its measured time-zero state.')
    if result["alternative"]:
        add(f'Two-rate candidate held-out RMSE {result["alternative"]["heldout"]["rmse"]:.3f} percentage points. This is an exploratory descriptive model.')
    if refit := result["parameter_refit"]:
        low, high = refit["diffusivity_mm2_s"]
        add(f'Effective diffusivity ranged from {low:.3e} to {high:.3e} mm²/s across {refit["fits"]} refits, each omitting one training specimen.')
    for warning in result["warnings"]:
        add(warning)
    add("Parameter sensitivity is calculated at ±20% effective diffusivity. A calibrated prediction interval has yet to be established.")
    story.append(Spacer(1, 10))
    series = [(list(zip(result["times"], result["average"], strict=True)), "Numerical simulation")]
    for role, name in [("fit", "Source measurements"), ("held-out", "Held-out measurements")]:
        points = [(p["t"], p["y"]) for p in result["experimental"] if p["role"] == role]
        if points:
            series.append((points, name))
    story.append(chart("Gravimetric moisture change", "Exposure time (min)", "Moisture change (%)", series, (1, 2)))
    midpoint = len(result["times"]) // 2
    story.append(chart("Through-thickness profile", "Depth (mm)", "Moisture change (%)", [
        (list(zip(result["depth_mm"], result["profile"][i], strict=True)), f'Simulated · {result["times"][i]:.0f} min')
        for i in (0, midpoint, -1)
    ]))
    add("Supporting experimental evidence", "Heading2")
    add(f'Primary dataset V2 includes {len(evidence["expansion"])} published moisture/strain rows and {len(evidence["mechanics"])} individual tensile-modulus values. The measurements are separate from the diffusion calibration.')
    add("The tensile measurements span 20–100 °C at 50% RH or immersed. These tests provide no continuous mechanical ageing trajectory.")
    expansion = evidence["expansion"]
    story.append(chart("Directional expansion data", "Moisture content (%)", "Strain (%)", [
        ([(p["x"], p[key]) for p in expansion], key.capitalize())
        for key in ("longitudinal", "transverse")
    ], (0, 1)))
    tensile = [p for p in evidence["mechanics"] if p["direction"] == "longitudinal"]
    modulus = [( [(t, mean(p["y"] for p in tensile if p["temperature"] == t and p["condition"] == condition))
                   for t in (20, 40, 60, 80, 100)], condition + " mean")
               for condition in ("50% RH", "Immersed")]
    story.append(chart("Longitudinal tensile modulus by condition", "Temperature (°C)", "Modulus (GPa)", modulus))
    add("Expansion and modulus chart sources: Mendeley Data V2, processed experimental tables. Each modulus mean uses the five published observations at the given condition.")
    analysis = data["modulus_analysis"]
    add(f'Exploratory tensile-modulus validation at {analysis["holdout_c"]} °C ({analysis["holdout_count"]} specimens): ridge RMSE '
        f'{analysis["ridge"]["rmse"]:.3f} GPa and group-mean baseline RMSE {analysis["baseline"]["rmse"]:.3f} GPa. '
        'The modulus model is separate from the diffusion solver.')
    add("Reproducibility and references", "Heading2")
    add(f'Run schema {data["schema_version"]} • Model {data["model_version"]} • {data["parameters"]["cells"]} cells • {len(result["times"])} frames.')
    add("Scenario SHA-256 " + data["scenario_sha256"])
    add(", ".join(f"{k} {v}" for k, v in data["software_versions"].items()))
    add("Li et al., Data in Brief, doi:10.1016/j.dib.2022.108367. Applied Materials Today, doi:10.1016/j.apmt.2022.101414.")
    SimpleDocTemplate(doc, pagesize=(210 * mm, 297 * mm), leftMargin=17 * mm, rightMargin=17 * mm,
                      topMargin=16 * mm, bottomMargin=20 * mm).build(story, onFirstPage=footer, onLaterPages=footer)
    return doc.getvalue()
