"""Exploratory modulus regression evaluated by whole temperature groups."""
from functools import lru_cache
from statistics import mean

import numpy as np

from evidence import measurements

HOLDOUT_C = 60
PENALTIES = (0.01, 0.1, 1.0, 10.0)
VERSION = "1.0"


def evaluate(actual, predicted):
    observed = np.asarray(actual)
    residual = observed - np.asarray(predicted)
    mse = float(np.mean(residual**2))
    variance = float(np.var(observed))
    return {"mae": float(np.mean(np.abs(residual))), "rmse": mse**0.5,
            "r2": 1 - mse / variance if variance else None}


def condition(row):
    return row["direction"], row["condition"]


def fit_group(rows, penalty):
    """Ridge slope on log modulus, using one mean per measured temperature."""
    temperatures = sorted({row["temperature"] for row in rows})
    x = (np.asarray(temperatures) - 60) / 40
    y = np.log([mean(row["y"] for row in rows if row["temperature"] == t) for t in temperatures])
    centered = x - x.mean()
    slope = float(centered @ (y - y.mean()) / (centered @ centered + penalty))
    return float(y.mean() - slope * x.mean()), slope


def fit_models(rows, penalty):
    groups = sorted({condition(row) for row in rows})
    return {group: fit_group([row for row in rows if condition(row) == group], penalty) for group in groups}


def predict(models, group, temperature):
    intercept, slope = models[group]
    return float(np.exp(intercept + slope * (temperature - 60) / 40))


@lru_cache(maxsize=1)
def modulus_analysis():
    rows = measurements()["mechanics"]
    development = [row for row in rows if row["temperature"] != HOLDOUT_C]
    test = [row for row in rows if row["temperature"] == HOLDOUT_C]
    temperatures = sorted({row["temperature"] for row in development})
    scores = []
    for penalty in PENALTIES:
        actual, predicted = [], []
        for t in temperatures:
            models = fit_models([row for row in development if row["temperature"] != t], penalty)
            for row in development:
                if row["temperature"] == t:
                    actual.append(row["y"])
                    predicted.append(predict(models, condition(row), t))
        scores.append({"penalty": penalty, **evaluate(actual, predicted)})

    selected = min(scores, key=lambda result: result["rmse"])
    models = fit_models(development, selected["penalty"])
    omitted_fits = [fit_models([row for row in development if row["temperature"] != t], selected["penalty"])
                    for t in temperatures]
    predictions = []
    for row in test:
        group = condition(row)
        estimates = [predict(model, group, HOLDOUT_C) for model in omitted_fits]
        predictions.append({**row, "predicted_gpa": predict(models, group, HOLDOUT_C),
                            "baseline_gpa": mean(item["y"] for item in development if condition(item) == group),
                            "refit_low_gpa": min(estimates), "refit_high_gpa": max(estimates)})
    observed = [row["y"] for row in predictions]
    coverage = mean(row["refit_low_gpa"] <= row["y"] <= row["refit_high_gpa"] for row in predictions)
    return {
        "version": VERSION, "development_temperatures_c": temperatures, "holdout_c": HOLDOUT_C,
        "development_count": len(development), "holdout_count": len(test), "selection": scores,
        "selected_penalty": selected["penalty"],
        "ridge": evaluate(observed, [row["predicted_gpa"] for row in predictions]),
        "baseline": evaluate(observed, [row["baseline_gpa"] for row in predictions]),
        "refit_coverage": coverage,
        "refit_mean_width_gpa": mean(row["refit_high_gpa"] - row["refit_low_gpa"] for row in predictions),
        "predictions": predictions,
    }
