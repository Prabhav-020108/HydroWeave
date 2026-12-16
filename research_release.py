"""Verify source files and regenerate the research tables and poster."""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from reportlab.graphics import renderPDF
from reportlab.lib import colors
from reportlab.lib.pagesizes import A3, landscape
from reportlab.pdfgen import canvas

from evidence import DOI, LAYUPS, PHASES, RAW, diffusion_curves, manifest, measurements
from mechanics import modulus_analysis
from model import VERSION, Scenario, run
from reports import chart, csv_text


def verify_sources():
    for item in manifest():
        path = RAW / item["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError(f'Published source hash mismatch: {item["file"]}')


def make_poster(path, baseline, expansion, modulus):
    width, height = landscape(A3)
    page = canvas.Canvas(str(path), pagesize=(width, height))
    page.setTitle("HydroWeave | Evidence-guided composite durability research")
    page.setAuthor("HydroWeave project team")
    ink = colors.HexColor("#16343e")
    teal = colors.HexColor("#087f75")
    paper = colors.HexColor("#edf7f5")

    def label(x, y, value, size=16, bold=False, colour=ink):
        page.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        page.setFillColor(colour)
        page.drawString(x, y, value)

    def panel(x, y, heading, lines):
        label(x, y, heading, 24, True, teal)
        for i, line in enumerate(lines):
            label(x, y - 29 - i * 23, line)

    page.setFillColor(ink)
    page.rect(0, height - 162, width, 162, stroke=0, fill=1)
    label(42, height - 62, "HydroWeave", 44, True, colors.white)
    label(42, height - 105, "Moisture transport and conditioned response in flax / shape-memory epoxy", 26, True, colors.white)
    label(42, height - 137, "A reproducible virtual laboratory for the University of Bristol experimental dataset", 17, False, colors.white)

    panel(42, 635, "Evidence and model", [
        "Four layups and three recorded immersion/drying phases.",
        "A 1D finite-volume slab with fixed moisture at both faces.",
        "Fit four specimens and evaluate two held-out specimens per case.",
    ])
    panel(620, 635, "Measured response", [
        "Longitudinal and transverse expansion are analysed separately.",
        "A modulus regression withheld every 60 °C tensile specimen.",
        f'Ridge RMSE {modulus["ridge"]["rmse"]:.2f} GPa; group mean {modulus["baseline"]["rmse"]:.2f} GPa.',
    ])

    def draw(plot, x, y):
        page.saveState()
        page.translate(x, y)
        page.scale(1.05, 1.05)
        renderPDF.draw(plot, page, 0, 0)
        page.restoreState()

    observations = baseline["experimental"]
    curves = [(list(zip(baseline["times"], baseline["average"], strict=True)), "Fickian simulation")]
    for role, legend in [("fit", "Fit specimens"), ("held-out", "Held-out specimens")]:
        curves.append(([(p["t"], p["y"]) for p in observations if p["role"] == role], legend))
    draw(chart("Cycle 1 immersion, eight 90-degree plies", "Time (min)", "Moisture change (%)", curves, (1, 2)), 42, 290)
    draw(chart("Measured directional swelling", "Moisture content (%)", "Strain (%)", [
        ([(p["x"], p[direction]) for p in expansion], direction.title())
        for direction in ("longitudinal", "transverse")
    ], (0, 1)), 620, 290)

    page.setFillColor(paper)
    page.roundRect(40, 93, width - 80, 161, 12, stroke=0, fill=1)
    panel(60, 218, "Interpretation", [
        f'The baseline held-out error was {baseline["heldout"]["rmse"]:.2f} percentage points (RMSE).',
        "The simulation represents through-thickness transport under the recorded protocols.",
        "Independent exposure campaigns are needed to test transferability and calibrate predictive intervals.",
        "The source tensile tests describe recorded conditions. Time-dependent strength remains unmeasured.",
    ])
    label(42, 48, f"Source: Li et al., Mendeley Data V2, {DOI}, CC BY 4.0.  |  HydroWeave solver {VERSION}", 13)
    page.showPage()
    page.save()


def generate(output, poster=None):
    from research_checks import sensitivity, thermal_checks, thermal_study
    from thermal import MATERIALS, VERSION as thermal_version, ThermalScenario
    from dataclasses import asdict
    verify_sources()
    output.mkdir(parents=True, exist_ok=True)
    evidence = measurements()
    for name, table in evidence.items():
        (output / f"{name}.csv").write_bytes(csv_text(table).encode("utf-8"))
    diffusion, validation, fitted = [], [], []
    baseline = None
    for phase in PHASES:
        for layup in LAYUPS:
            curves = diffusion_curves(phase, layup)
            for specimen, points in curves.items():
                diffusion.extend({"phase": phase, "layup": layup, "specimen": specimen, **p} for p in points)
            horizon = max(points[-1]["t"] for points in curves.values())
            result = run(Scenario(phase=phase, layup=layup, minutes=horizon))
            if (phase, layup) == ("cycle1", "8"):
                baseline = result
            fitted.extend({"phase": phase, "layup": layup, **p} for p in result["experimental"])
            validation.append({"phase": phase, "layup": layup, "horizon_min": horizon,
                               "diffusivity_mm2_s": result["diffusivity_mm2_s"],
                               "surface_pct": result["surface"], "fit_ids": ";".join(result["train_ids"]),
                               "holdout_ids": ";".join(result["heldout_ids"]),
                               "benchmark_max_pp": result["benchmark"], "mass_balance_max_pp": result["balance"],
                               "holdout_rmse_pp": result["heldout"]["rmse"],
                               "holdout_mae_pp": result["heldout"]["mae"],
                               "alternative_rmse_pp": result["alternative"]["heldout"]["rmse"] if result["alternative"] else None})
    modulus = modulus_analysis()
    for name, rows in {"diffusion": diffusion, "diffusion_fit": fitted, "diffusion_validation": validation,
                       "modulus_holdout": modulus["predictions"]}.items():
        (output / f"{name}.csv").write_bytes(csv_text(rows).encode("utf-8"))
    expansion = evidence["expansion"]
    slopes = {key: float(np.polyfit([p["x"] for p in expansion], [p[key] for p in expansion], 1)[0])
              for key in ("longitudinal", "transverse")}
    summary = {"dataset_doi": DOI, "source_files": len(manifest()), "solver_version": VERSION,
               "rows": {**{key: len(value) for key, value in evidence.items()}, "diffusion": len(diffusion)},
               "expansion_slope_pct_strain_per_pct_moisture": slopes, "diffusion": validation,
               "modulus": {key: value for key, value in modulus.items() if key != "predictions"}}
    thermal = {"version": thermal_version, "properties": MATERIALS, "defaults": asdict(ThermalScenario()),
               "study": thermal_study(), "verification": thermal_checks()}
    for key in ("study", "verification"):
        (output / f"thermal_{key}.csv").write_text(csv_text(thermal[key]), encoding="utf-8", newline="")
    summary["thermal"] = thermal
    (output / "sensitivity.json").write_text(json.dumps(sensitivity(), allow_nan=False), encoding="utf-8")
    (output / "validation.json").write_text(json.dumps(summary, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    if poster is not None:
        make_poster(poster, baseline, expansion, modulus)
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("tmp/research"))
    parser.add_argument("--poster", type=Path, help="Optional PDF output path")
    args = parser.parse_args()
    summary = generate(args.output, args.poster)
    print(f'Verified {summary["source_files"]} source files and evaluated {len(summary["diffusion"])} diffusion cases.')
