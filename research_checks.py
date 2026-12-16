"""Reproduce the split, temperature and mesh sensitivity analyses used in the paper."""
from collections import defaultdict
from itertools import combinations


import numpy as np
from scipy.stats import linregress

from evidence import LAYUPS, PHASES, diffusion_curves, measurements
from mechanics import PENALTIES, condition, evaluate, fit_models, predict
from model import Scenario, analytical_fraction, field, fit, run

from thermal import MATERIALS, COOLING, ThermalScenario, simulate, stage, wall_reference


def transport():
    results = {}
    for phase in PHASES:
        for layup in LAYUPS:
            curves = diffusion_curves(phase, layup)
            horizon = max(p[-1]["t"] for p in curves.values())
            primary = run(Scenario(phase=phase, layup=layup, minutes=horizon))
            # Fold scores are descriptive. Each specimen appears in five test pairs.
            folds = []
            for test_ids in combinations(sorted(curves), 2):
                development = {key: curve for key, curve in curves.items() if key not in test_ids}
                estimates = []
                for alternative in (False, True):
                    try:
                        pars, predictor, _, _ = fit(development, phase == "desorb", alternative=alternative)
                    except ValueError:
                        estimates.append(None)
                        continue
                    errors = []
                    for key in test_ids:
                        points = curves[key]
                        y = np.array([p["y"] for p in points])
                        t = np.array([p["t"] for p in points])
                        errors.extend((y - predictor(t, pars, y[0])).tolist())
                    estimates.append(float(np.sqrt(np.mean(np.square(errors)))))
                folds.append(estimates)
            b = np.array([x[0] for x in folds])
            alt = [x for x in folds if x[1] is not None]
            results[phase + "_" + layup] = {
                "horizon": horizon, "n_observations": len(primary["experimental"]),
                "n_by_specimen": {key: len(points) for key, points in curves.items()},
                "primary": primary, "fold_baseline_min": float(b.min()),
                "fold_baseline_median": float(np.median(b)), "fold_baseline_max": float(b.max()),
                "fold_paired_median_delta": float(np.median([x[1] - x[0] for x in alt])) if alt else None,
                "fold_alternative_wins": sum(a < b for b, a in alt), "fold_alternative_successes": len(alt),
            }
    return results


def nested_mechanics():
    rows = measurements()["mechanics"]
    all_t = sorted({row["temperature"] for row in rows})
    output = {}
    for outer in all_t:
        development = [r for r in rows if r["temperature"] != outer]
        test = [r for r in rows if r["temperature"] == outer]
        candidates = []
        for penalty in PENALTIES:
            actual, predictions = [], []
            for inner in sorted({r["temperature"] for r in development}):
                model = fit_models([r for r in development if r["temperature"] != inner], penalty)
                for row in development:
                    if row["temperature"] == inner:
                        actual.append(row["y"])
                        predictions.append(predict(model, condition(row), inner))
            candidates.append((evaluate(actual, predictions)["rmse"], penalty))
        _, penalty = min(candidates)
        model = fit_models(development, penalty)
        actual = [r["y"] for r in test]
        ridge = [predict(model, condition(r), outer) for r in test]
        baseline, local = [], []
        for r in test:
            y_by_t = defaultdict(list)
            for item in development:
                if condition(item) == condition(r):
                    y_by_t[item["temperature"]].append(item["y"])
            baseline.append(np.mean([v for values in y_by_t.values() for v in values]))
            ts = sorted(y_by_t)
            if ts[0] < outer < ts[-1]:
                local.append(np.interp(outer, ts, [np.mean(y_by_t[t]) for t in ts]))
        output[outer] = {
            "penalty": penalty, "ridge": evaluate(actual, ridge), "baseline": evaluate(actual, baseline),
            "linear": evaluate(actual, local) if local else None,
        }
        if outer == 60:
            groups = {}
            for direction, humidity in sorted({condition(r) for r in test}):
                inds = [i for i, r in enumerate(test) if condition(r) == (direction, humidity)]
                groups[direction + "_" + humidity] = {
                    "mean": float(np.mean([actual[i] for i in inds])),
                    "sd": float(np.std([actual[i] for i in inds], ddof=1)),
                    "ridge": ridge[inds[0]], "baseline": float(baseline[inds[0]]), "linear": float(local[inds[0]]),
                }
            output[outer]["groups"] = groups
    return output


def metadata():
    data = measurements()
    expansion = {}
    for key in ("longitudinal", "transverse"):
        model = linregress([p["x"] for p in data["expansion"]], [p[key] for p in data["expansion"]])
        expansion[key] = {"slope": model.slope, "intercept": model.intercept, "r2": model.rvalue**2}
    expansion["min_max"] = [min(p["x"] for p in data["expansion"]), max(p["x"] for p in data["expansion"])]
    t = np.r_[0, np.geomspace(0.01, 500, 40)]
    reference = analytical_fraction(t, 0.0035)
    convergence = {}
    for cells in (16, 32, 64, 128):
        values, balance = field(t, 0.0035, 0, 1, cells=cells)
        convergence[cells] = {"error": float(np.max(np.abs(values.mean(axis=1) - reference))), "balance": balance}
    return {"counts": {key: len(v) for key, v in data.items()}, "expansion": expansion, "convergence": convergence}



def thermal_checks():
    # Step cooling of a uniform 20 mm slab with equal convection on both faces.
    # Compare at every integer second, against the centre and actual boundary.
    checks = []
    for material, m in MATERIALS.items():
        for h in COOLING.values():
            bi = .01*h/m["k"]
            fo = np.arange(1, 2401)*m["k"]/(m["rho"]*m["cp"]*.01**2)
            ref = [25 + 75*wall_reference(bi, fo, x) for x in (0, 1)]
            for n, dt in [(16, 1.), (32, 1.), (64, 1.), (128, 1.), (64, .5), (64, .25)]:
                u, v, _, _ = stage(np.full(n//2, 100.), m, 20, h, 25, 25, 2400, dt)
                step = int(1/dt)
                errors = [float(np.max(np.abs(y[step-1::step]-a))) for y, a in zip([u[:, 0], v], ref)]
                checks.append(dict(material=material, h=h, cells=n, dt=dt,
                                   core_error_c=errors[0], surface_error_c=errors[1]))
    return checks


def thermal_study():
    rows = []
    for material in MATERIALS:
        for thickness in (2, 10, 20):
            for cooling in COOLING:
                sc = ThermalScenario(material=material, thickness_mm=thickness, cooling=cooling)
                r = simulate(sc)
                rows.append(dict(material=material, thickness_mm=thickness, cooling=cooling,
                                 heating_h=r["heating_h"], cooling_h=r["cooling_h"], **r["metrics"]))
    return rows


def sensitivity():
    return dict(transport=transport(), nested=nested_mechanics(), **metadata())
