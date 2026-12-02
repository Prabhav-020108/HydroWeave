"""One-dimensional, two-exposed-face Fickian slab baseline."""
from dataclasses import dataclass
from functools import lru_cache
import math

import numpy as np
from scipy.linalg import eigh_tridiagonal
from scipy.optimize import least_squares

from evidence import DOI, LAYUPS, PHASES, diffusion_curves

VERSION = "1.1.0"
NOMINAL_THICKNESS = 0.56


@dataclass(frozen=True)
class Scenario:
    phase: str = "cycle1"
    layup: str = "8"
    minutes: float = 1372
    thickness_mm: float = NOMINAL_THICKNESS
    name: str = "Baseline"
    source: str = "published"

    def __post_init__(self):
        if self.phase not in PHASES or self.layup not in LAYUPS or self.source not in {"published", "upload"}:
            raise ValueError("Select a supported exposure, laminate and source.")
        if not math.isfinite(self.minutes) or not 1 <= self.minutes <= 100_000:
            raise ValueError("Exposure time must be 1–100,000 minutes.")
        if not math.isfinite(self.thickness_mm) or not 0.05 <= self.thickness_mm <= 20:
            raise ValueError("Thickness must be 0.05–20 mm.")
        if not self.name.strip() or len(self.name) > 120:
            raise ValueError("Enter a scenario name of up to 120 characters.")


def analytical_fraction(time_min, rate_min):
    """Average fractional approach to equilibrium for a two-sided sheet."""
    fourier = np.asarray(time_min, dtype=float) * rate_min
    odd = np.arange(1, 400, 2, dtype=float)
    terms = (8 / np.pi**2) / odd**2
    fraction = 1 - np.exp(-np.outer(fourier, np.pi**2 * odd**2)) @ terms
    # Before the two face diffusion layers overlap, the half-space integral
    # avoids the slow convergence of the slab Fourier series.
    return np.where(fourier < 0.01, 4 * np.sqrt(fourier / np.pi), fraction)


@lru_cache(maxsize=12)
def modes(cells):
    diagonal = np.full(cells, -2.)
    diagonal[[0, -1]] = -3
    return eigh_tridiagonal(diagonal, np.ones(cells - 1))


def field(time_min, rate_min, initial, surface, cells=64):
    """Cell-centred finite volume with half-cell distances at exposed faces.

    Matrix exponential advances the semi-discrete system without time-step
    truncation. Boundary exchange is integrated independently per mode.
    """
    time = np.asarray(time_min)
    eigenvalues, vectors = modes(cells)
    rates = eigenvalues * rate_min * cells**2
    coefficients = vectors.T @ np.full(cells, initial - surface)
    exponential = np.exp(np.outer(time, rates))
    values = surface + (exponential * coefficients) @ vectors.T
    values[time == 0] = initial
    face_modes = vectors[0] + vectors[-1]
    integral = np.expm1(np.outer(time, rates)) / rates
    boundary_influx = -2 * rate_min * cells * (integral * coefficients) @ face_modes
    error = np.max(np.abs(values.mean(axis=1) - initial - boundary_influx))
    return values, float(error)


def scores(measured, prediction):
    errors = np.asarray(prediction) - np.asarray(measured)
    return {"rmse": float(np.sqrt(np.mean(errors**2))), "mae": float(np.mean(np.abs(errors)))}


def fit(curves, desorbing, alternative=False):
    time = np.array([p["t"] for points in curves.values() for p in points])
    observed = np.array([p["y"] for points in curves.values() for p in points])
    curve_starts = np.array([points[0]["y"] for points in curves.values()])
    starts_by_record = np.repeat(curve_starts, [len(points) for points in curves.values()])
    initial = float(np.mean(curve_starts))
    span = max(float(np.ptp(observed)), 0.1)
    last = float(np.mean([points[-1]["y"] for points in curves.values()]))
    limit = (min(float(np.min(observed)) - span, initial - 0.01), initial) if desorbing else (initial, float(np.max(observed)) + 2 * span)
    surface = float(np.clip(last, limit[0] + 1e-7, limit[1] - 1e-7))

    def predict(time, parameters, starting=initial):
        slow = analytical_fraction(time, np.exp(parameters[0]))
        if alternative:
            fast = analytical_fraction(time, np.exp(parameters[0] + parameters[2]))
            slow = (1 - parameters[3]) * slow + parameters[3] * fast
        return starting + (parameters[1] - starting) * slow

    time_scale = max(float(np.median(time[time > 0])), 1)
    start = [np.log(0.045 / time_scale), surface]
    lower, upper = [-22., limit[0]], [2., limit[1]]
    if alternative:
        start += [2., 0.45]
        lower += [math.log(2), 0.05]
        upper += [math.log(100), 0.95]
    output = least_squares(lambda p: predict(time, p, starts_by_record) - observed,
                           start, bounds=(lower, upper))
    if not output.success or not np.all(np.isfinite(output.x)):
        raise ValueError("The curve fit did not converge. Review the time span and reference measurements.")
    return output.x, predict, scores(observed, predict(time, output.x, starts_by_record)), initial


def run(scenario, uploaded=None):
    curves = diffusion_curves(scenario.phase, scenario.layup) if scenario.source == "published" else uploaded
    if not curves:
        raise ValueError("Attach a validated experimental CSV to this study first.")
    if scenario.phase != "desorb" and any(abs(points[0]["y"]) > 0.05 for points in curves.values()):
        raise ValueError("Absorption curves must begin at approximately 0% relative to their reference weight.")
    trends = [points[-1]["y"] - points[0]["y"] for points in curves.values()]
    if (np.median(trends) >= 0 if scenario.phase == "desorb" else np.median(trends) <= 0):
        raise ValueError("The measured trend does not match the selected absorption or desorption phase.")
    identifiers = sorted(curves)
    count = max(1, len(identifiers) // 3) if len(identifiers) >= 3 else 0
    holdouts = identifiers[-count:] if count else []
    training = {id_: curves[id_] for id_ in identifiers if id_ not in holdouts}
    params, predictor, training_metrics, initial = fit(training, scenario.phase == "desorb")
    rate, surface = float(np.exp(params[0])), float(params[1])
    ratio = (NOMINAL_THICKNESS / scenario.thickness_mm)**2 if scenario.source == "published" else 1.
    modeled_rate = rate * ratio
    steps = np.linspace(0, scenario.minutes, 121)
    moisture, balance = field(steps, modeled_rate, initial, surface)
    benchmark = initial + (surface - initial) * analytical_fraction(steps, modeled_rate)
    analytical_error = float(np.max(np.abs(benchmark - moisture.mean(axis=1))))
    if balance > 1e-7 or np.min(moisture) < min(initial, surface) - 1e-7 or np.max(moisture) > max(initial, surface) + 1e-7:
        raise ValueError("The diffusion field failed conservation or bounds checks.")
    alternative = None
    if holdouts and len(training) >= 3:
        try:
            alt_params, alt_predict, alt_training, _ = fit(training, scenario.phase == "desorb", alternative=True)
            alternative = {"values":alt_predict(steps * ratio, alt_params).tolist(), "training":alt_training,
                           "fast_fraction":float(alt_params[3]), "rate_ratio":float(np.exp(alt_params[2]))}
        except ValueError:
            alternative = None

    comparisons = []
    for specimen, points in curves.items():
        times = np.array([p["t"] for p in points])
        estimate = predictor(times, params, points[0]["y"])
        second = alt_predict(times, alt_params, points[0]["y"]) if alternative else [None] * len(times)
        for p, fitted, alternate in zip(points, estimate, second, strict=True):
            comparisons.append({**p, "specimen": specimen, "role": "held-out" if specimen in holdouts else "fit",
                                "fitted": float(fitted), "residual": float(p["y"] - fitted),
                                "alternative": float(alternate) if alternate is not None else None})
    held = [p for p in comparisons if p["role"] == "held-out"]
    if alternative:
        alternative["heldout"] = scores([p["y"] for p in held], [p["alternative"] for p in held])
    sensitivity = [initial + (surface - initial) * analytical_fraction(steps, modeled_rate * factor) for factor in (0.8, 1.2)]
    horizon = max(p["t"] for p in comparisons)
    warnings = []
    if scenario.minutes > horizon:
        warnings.append("Time extends beyond the last observed measurement.")
    if scenario.source == "published" and ratio != 1:
        warnings.append("Thickness differs from the nominal study geometry. The run keeps diffusivity fixed and is exploratory.")
    if scenario.source == "upload":
        warnings.append("User-supplied measurements. Verify material, reference mass, geometry and conditions independently.")
    if not held:
        warnings.append("Fewer than three curves. Held-out validation is unavailable.")
    refit = None
    if len(training) >= 3:
        estimates = []
        for omitted in training:
            reduced = {key: points for key, points in training.items() if key != omitted}
            try:
                fitted, _, _, _ = fit(reduced, scenario.phase == "desorb")
            except ValueError:
                continue
            estimates.append((float(np.exp(fitted[0])) * ratio * scenario.thickness_mm**2 / 60,
                              float(fitted[1])))
        if len(estimates) == len(training):
            diffusivity, equilibrium = zip(*estimates, strict=True)
            refit = {"diffusivity_mm2_s": [min(diffusivity), max(diffusivity)],
                     "surface_pct": [min(equilibrium), max(equilibrium)], "fits": len(estimates)}
    return {
        "times": steps.tolist(), "profile": moisture.tolist(),
        "depth_mm": ((np.arange(moisture.shape[1]) + 0.5) / moisture.shape[1] * scenario.thickness_mm).tolist(),
        "average": moisture.mean(axis=1).tolist(), "experimental": comparisons,
        "initial": initial, "surface": surface, "diffusivity_mm2_s": modeled_rate * scenario.thickness_mm**2 / 60,
        "balance": balance, "benchmark": analytical_error, "training": training_metrics, "alternative": alternative,
        "heldout": scores([p["y"] for p in held], [p["fitted"] for p in held]) if held else None,
        "train_ids": sorted(training), "heldout_ids": holdouts, "horizon": horizon, "warnings": warnings,
        "parameter_refit": refit,
        "sensitivity_low": np.minimum(*sensitivity).tolist(), "sensitivity_high": np.maximum(*sensitivity).tolist(),
        "version": VERSION, "doi": DOI if scenario.source == "published" else "",
    }
