import csv
import hashlib
import io
import json

import numpy as np
import pytest

from evidence import LAYUPS, PHASES, RAW, diffusion_curves, manifest, measurements, percent_gain, read_upload, stress_curve
from model import Scenario, analytical_fraction, field, run
from mechanics import modulus_analysis
from reports import payload
from storage import list_studies, mutate, new_study, remove, save_observation


def test_archive_and_source_groups():
    assert len(manifest()) == 211
    for item in manifest():
        assert hashlib.sha256((RAW / item["file"]).read_bytes()).hexdigest() == item["sha256"]
    data = measurements()
    assert set(p["layup"] for p in data["vapour"]) == set(LAYUPS)
    assert set(p["branch"] for p in data["vapour"]) == {"Absorption", "Desorption"}
    assert len(data["expansion"]) == 49
    assert len(data["mechanics"]) == 100
    stress = stress_curve("L-20-dry-1")
    assert stress["points"][0]["row"] == 2
    assert stress["points"][-1]["row"] == stress["total"] + 1


def test_reference_mass_and_csv_coordinates():
    absorb = diffusion_curves("cycle10", "8")["8-1"]
    assert absorb[1]["y"] == pytest.approx(100 * 17 / 518)
    assert absorb[1]["t"] == 28
    assert (absorb[1]["row"], absorb[1]["column"]) == (2, 3)
    desorb = diffusion_curves("desorb", "8")["8-1"]
    assert desorb[0]["y"] == percent_gain(592, 518)
    assert desorb[0]["t"] == 0
    assert desorb[0]["column"] == 3
    with pytest.raises(ValueError, match="positive"):
        percent_gain(1, 0)


def test_modulus_withholds_entire_temperature():
    result = modulus_analysis()
    assert result["development_temperatures_c"] == [20, 40, 80, 100]
    assert result["development_count"] == 80
    assert result["holdout_count"] == len(result["predictions"]) == 20
    assert {p["temperature"] for p in result["predictions"]} == {60}
    assert len({p["specimen"] for p in result["predictions"]}) == 20
    assert result["ridge"]["rmse"] == pytest.approx(0.73988, abs=0.0001)


def test_analytical_convergence_and_conservation():
    times = np.r_[0, np.geomspace(0.01, 500, 40)]
    d = 0.0035
    reference = analytical_fraction(times, d)
    errors = []
    for cells in (16, 32, 64):
        values, balance = field(times, d, 0, 1, cells=cells)
        assert np.min(values) >= -1e-10
        assert np.max(values) <= 1 + 1e-10
        assert np.all(np.diff(values.mean(axis=1)) >= -1e-10)
        np.testing.assert_allclose(values, values[:, ::-1], atol=1e-10)
        assert balance < 1e-9
        errors.append(np.max(np.abs(values.mean(axis=1) - reference)))
    assert errors[2] < errors[1] < errors[0]
    assert errors[2] < 0.006


@pytest.mark.parametrize("phase", PHASES)
@pytest.mark.parametrize("layup", LAYUPS)
def test_built_in_runs(phase, layup):
    result = run(Scenario(phase=phase, layup=layup))
    assert len(result["train_ids"]) == 4
    assert len(result["heldout_ids"]) == 2
    assert not (set(result["train_ids"]) & set(result["heldout_ids"]))
    assert result["diffusivity_mm2_s"] > 0
    assert result["balance"] < 1e-7
    np.testing.assert_allclose(np.mean(result["profile"], axis=1), result["average"], atol=1e-10)


def test_upload_validation_and_mapping():
    data = "min,pct,test\n0,0,A\n1,1,A\n10,2,A\n100,6,A\n"
    mapping = {"time_min": "min", "uptake_pct": "pct", "specimen_id": "test"}
    curves = read_upload("source.csv", data, mapping)
    assert len(curves["A"]) == 4 and curves["A"][1]["row"] == 3
    result = run(Scenario(source="upload"), curves)
    assert not result["heldout"] and not result["doi"]
    assert result["warnings"]
    with pytest.raises(ValueError, match="three unique"):
        read_upload("source.csv", data, {})
    with pytest.raises(ValueError, match="distinct"):
        read_upload("source.csv", data.replace("10,2", "1,2"), mapping)
    with pytest.raises(ValueError, match="finite"):
        read_upload("source.csv", data.replace("10,2", "NaN,2"), mapping)


def test_modified_geometry_preserves_D_but_changes_field():
    a = run(Scenario(minutes=150))
    b = run(Scenario(minutes=150, thickness_mm=1.12))
    assert a["diffusivity_mm2_s"] == pytest.approx(b["diffusivity_mm2_s"])
    assert b["average"][-1] < a["average"][-1]
    assert any("Thickness" in w for w in b["warnings"])


def test_storage_round_trip(monkeypatch, tmp_path):
    monkeypatch.setenv("HYDROWEAVE_DB", str(tmp_path / "workspace.db"))
    study = new_study("Local study", "Student")
    key = study["id"]
    mutate(key, lambda row: row.update(title="Updated", draft={"minutes": 20}))
    assert list_studies()[0]["title"] == "Updated"
    assert list_studies()[0]["draft"]["minutes"] == 20
    remove(key)
    assert list_studies() == []


def test_lab_notebook_is_run_scoped(monkeypatch, tmp_path):
    monkeypatch.setenv("HYDROWEAVE_DB", str(tmp_path / "workspace.db"))
    study = new_study("Notebook")
    key = study["id"]
    mutate(key, lambda s: s["scenarios"].extend([{"id": "first"}, {"id": "second"}]))
    save_observation(key, "first", "Probe A", "  A note  ")
    save_observation(key, "first", "Probe B", "")
    with pytest.raises(ValueError):
        save_observation(key, "missing", "Reading", "")
    with pytest.raises(ValueError):
        save_observation(key, "second", "Reading", "x" * 1501)
    first, second = list_studies()[0]["scenarios"]
    assert [o["reading"] for o in first["observations"]] == ["Probe A", "Probe B"]
    assert first["observations"][0]["note"] == "A note"
    assert "observations" not in second


def test_exports_match_displayed_results():
    scenario = Scenario()
    result = run(scenario)
    evidence = measurements()
    study = {"title": "Study", "author": "Student"}
    pdf, mime, _ = payload(study, scenario, result, evidence, "pdf")
    assert mime == "application/pdf" and pdf.startswith(b"%PDF") and pdf.rstrip().endswith(b"%%EOF")
    json_blob, _, _ = payload(study, scenario, result, evidence, "json")
    assert json.loads(json_blob)["run"]["average"] == result["average"]
    curve, _, _ = payload(study, scenario, result, evidence, "series")
    rows = list(csv.DictReader(io.StringIO(curve.decode())))
    assert len(rows) == len(result["times"])
    assert float(rows[-1]["simulated_average_pct"]) == result["average"][-1]
