import csv
import io
import json

import numpy as np
import pytest

from research_checks import thermal_checks, thermal_study
from reports import thermal_payload
from thermal import ThermalScenario, simulate, stage, MATERIALS


@pytest.mark.parametrize("bad", [
    {"material": "unknown"}, {"cooling": "arbitrary"}, {"hold_min": 0}, {"cool_min": 1.5},
    {"initial_c": 98}, {"thickness_mm": float("nan")}, {"target_c": 150}, {"name": ""},
])
def test_reject_invalid_cycles(bad):
    with pytest.raises(ValueError):
        ThermalScenario(**bad)


def test_reference_and_refinement():
    checks = thermal_checks()
    assert len(checks) == 36
    for row in checks:
        assert max(row["core_error_c"], row["surface_error_c"]) < .5
    for k in range(0, len(checks), 6):
        coarse, _, default, fine, half, quarter = checks[k:k+6]
        # Once temporal error dominates, refining only the grid need not improve it.
        assert abs(fine["core_error_c"] - default["core_error_c"]) < .005
        if coarse["material"] == "glass":
            assert fine["core_error_c"] < coarse["core_error_c"]
        assert quarter["core_error_c"] < half["core_error_c"] < default["core_error_c"]


def test_cycle_study():
    rows = thermal_study()
    assert len(rows) == 18
    for a, b in zip(rows[::2], rows[1::2]):
        assert a["cool_to_5_min"] > b["cool_to_5_min"] > 0
        assert a["transfer_core_c"] == pytest.approx(b["transfer_core_c"])
        assert max(a["energy_residual_k"], b["energy_residual_k"]) < 1e-4
    assert rows[12]["lumped_max_error_c"] < .2
    assert rows[4]["max_gap_c"] > 7
    assert 39 < rows[10]["heat_to_5_min"] < 40
    assert simulate(ThermalScenario(material="steel", hold_min=1))["metrics"]["heat_to_5_min"] is None


def test_stage_continuity_and_symmetry():
    sc = ThermalScenario(cool_min=1)
    r = simulate(sc)
    assert r["metrics"]["cool_to_5_min"] is None
    assert np.all(np.diff(r["times"]) > 0)
    assert np.allclose(r["profile"], np.array(r["profile"])[:, ::-1])
    at = r["times"].index(40.)
    assert r["air"][at] == 100 and r["air"][at+1] == 25
    assert r["core"][at] == pytest.approx(97, abs=3)
    assert abs(r["core"][at]-r["core"][at+1]) < .1
    assert r["surface"][at+1] < r["surface"][at]
    cells, face, air, residual = stage(np.full(32, 25.), MATERIALS["glass"], 20, 10, 25, 25, 60)
    assert np.allclose(cells, 25) and np.allclose(face, air) and np.allclose(residual, 0)


def test_exports():
    sc = ThermalScenario.from_form({"ramp_min": "10", "material": "steel"})
    result = simulate(sc)
    def get(kind):
        return thermal_payload({"title": "A & B"}, sc, result, kind)[0]
    assert get("pdf").startswith(b"%PDF")
    assert json.loads(get("json"))["result"] == result
    history = list(csv.DictReader(io.StringIO(get("series").decode())))
    assert float(history[-1]["core_c"]) == result["metrics"]["end_core_c"]
    assert len(get("field").splitlines()) == 1+len(history)*64
