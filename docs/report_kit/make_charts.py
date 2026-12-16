"""Redraw the six numerical report figures from the CSV files in this kit.

Run python make_charts.py with Matplotlib installed. Outputs go to redrawn/.
The analytical residuals come from the fit table, not the sampled field line.
"""
import csv
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "redrawn"
OUT.mkdir(exist_ok=True)
TEAL, OCHRE, PURPLE, INK = "#00736E", "#B43E17", "#624397", "#203648"
plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 9, "legend.fontsize": 8,
    "axes.spines.right": False, "axes.spines.top": False, "axes.edgecolor": INK,
    "axes.labelcolor": INK, "text.color": INK, "svg.fonttype": "path",
    "legend.frameon": False, "lines.linewidth": 1.55,
})


def load(key):
    with (ROOT / "data" / (key + ".csv")).open(encoding="utf-8", newline="") as src:
        return list(csv.DictReader(src))


def values(rows, key):
    return [float(row[key]) for row in rows]


def finish(fig, name):
    for ax in fig.axes:
        ax.set_axisbelow(True)
        ax.grid(axis="y", linewidth=.55, color="#D8E1E4")
    for ext in ("png", "svg"):
        fig.savefig(OUT / f"{name}.{ext}", dpi=360, facecolor="white", bbox_inches="tight")
    plt.close(fig)


def transport():
    rows = load("moisture_history")
    test = [r for r in load("diffusion_fit") if r["phase"] == "cycle1"
            and r["layup"] == "8" and r["role"] == "held-out"]
    fig, (a, b) = plt.subplots(2, 1, figsize=(6, 4.3), sharex=True,
                               height_ratios=(2, 1), layout="constrained")
    t = values(rows, "time_min")
    a.plot(t, values(rows, "single_numerical_pct"), color=TEAL, label="Single-rate mean")
    a.plot(t, values(rows, "two_rate_pct"), "--", color=PURPLE, label="Two-rate fit")
    b.axhline(0, color=INK, lw=.8)
    for name, marker, colour in [("8-5", "o", OCHRE), ("8-6", "s", INK)]:
        obs = [r for r in test if r["specimen"] == name]
        assert obs and all(abs(float(r["y"])-float(r["fitted"])-float(r["residual"])) < 1e-8 for r in obs)
        for ax, key in [(a, "y"), (b, "residual")]:
            ax.scatter(values(obs, "t"), values(obs, key), marker=marker, s=24,
                       facecolors="white", edgecolors=colour, zorder=3, label="Held out "+name)
    a.set_ylabel("Mass change (%)")
    a.legend(loc="lower right")
    b.set(xlabel="Elapsed time (min)", ylabel="Residual (pp)")
    finish(fig, "03-transport")


def section(moisture):
    key, y, label, name = (
        ("moisture_profiles", "mass_change_pct", "Mass change (%)", "04-field")
        if moisture else ("glass_profiles", "temperature_c", "Temperature (°C)", "06-depth")
    )
    rows = load(key)
    times = sorted(set(values(rows, "time_min")))
    if moisture:
        times.pop(1)  # The 57.17 min rows support the separate probe example.
    assert len(times) == 4
    fig, ax = plt.subplots(figsize=(5.5, 3.0), layout="constrained")
    for t, ls, col in zip(times, ("-", ":", "--", "-."), (TEAL, INK, OCHRE, PURPLE)):
        data = [row for row in rows if float(row["time_min"]) == t]
        assert len(data) == 66
        ax.plot(values(data, "depth_mm"), values(data, y), ls, color=col, label=f"{t:.4g} min")
    ax.set(xlabel="Depth from top face (mm)", ylabel=label)
    ax.legend(loc="lower center", bbox_to_anchor=(.5, 1), ncol=4, columnspacing=1)
    finish(fig, name)


def history():
    rows = load("glass_history")
    forced = [row for row in rows if row["cooling"] == "forced"]
    fig, (a, b) = plt.subplots(2, 1, sharex=True, figsize=(6, 4.2), layout="constrained")
    for key, ls, col, name in [("air_c", ":", INK, "Air"), ("face_c", "--", PURPLE, "Face"),
                               ("core_c", "-", OCHRE, "Core")]:
        a.plot(values(forced, "time_min"), values(forced, key), ls, color=col, label=name)
    for air, ls, col in [("still", "--", TEAL), ("forced", "-", OCHRE)]:
        data = [row for row in rows if row["cooling"] == air]
        b.plot(values(data, "time_min"), values(data, "signed_gap_c"), ls, color=col, label=air.title()+" air")
    for ax in (a, b):
        for t in (10, 40):
            ax.axvline(t, color="#657480", linestyle=":", lw=.9)
        ax.set(xlim=(0, 100), xticks=[0, 10, 25, 40, 60, 80, 100])
        ax.legend(loc="upper right")
    a.set_ylabel("Temperature (°C)")
    b.set(xlabel="Elapsed time (min)", ylabel="Face − core (°C)")
    finish(fig, "05-history")


def comparison():
    rows = load("thermal_study")
    assert len(rows) == 18
    fig, axes = plt.subplots(1, 2, sharey=True, figsize=(6.6, 3.4), layout="constrained")
    for ax, air in zip(axes, ("still", "forced")):
        for material, marker, col in [("glass", "o", TEAL), ("steel", "s", OCHRE), ("aluminium", "^", PURPLE)]:
            data = sorted([r for r in rows if r["cooling"] == air and r["material"] == material],
                          key=lambda x: float(x["thickness_mm"]))
            assert values(data, "thickness_mm") == [2, 10, 20]
            ax.plot([2, 10, 20], values(data, "cool_to_5_min"), marker=marker,
                    color=col, label=material.title())
        ax.set(title=air.title()+" air", xticks=[2, 10, 20], xlabel="Thickness (mm)", ylim=(0, 180))
    axes[0].set_ylabel("Cooling time from transfer (min)")
    axes[1].legend(loc="upper left")
    finish(fig, "07-compare")


def convergence():
    rows = [r for r in load("thermal_verification")
            if r["material"] == "glass" and float(r["h"]) == 50 and float(r["dt"]) == 1]
    rows.sort(key=lambda r: int(r["cells"]))
    n = values(rows, "cells")
    assert n == [16, 32, 64, 128]
    fig, ax = plt.subplots(figsize=(5.5, 3.1), layout="constrained")
    ax.plot(n, values(rows, "surface_error_c"), "o-", color=PURPLE, label="Face")
    ax.plot(n, values(rows, "core_error_c"), "s--", color=TEAL, label="Core")
    ax.set(xlabel="Full plate cell count", xticks=n, ylabel="Maximum absolute error (°C)", ylim=(0, .36))
    ax.legend(loc="lower center", bbox_to_anchor=(.5, 1), ncol=2)
    finish(fig, "08-convergence")


if __name__ == "__main__":
    transport()
    section(True)
    history()
    section(False)
    comparison()
    convergence()
    print(f"Saved six PNG and six SVG plots to {OUT}")
