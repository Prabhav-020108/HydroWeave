"""Run with python -m streamlit run app.py."""
from dataclasses import asdict
from functools import lru_cache
from io import BytesIO
from pathlib import Path
import base64
import binascii
import json
import logging
from shutil import copyfile
from uuid import uuid4

import plotly
import streamlit as st
from PIL import Image

from evidence import DATA_URL, DOI, LAYUPS, MATERIAL, PHASES, ROOT, TENSILE_PREFIXES, UPLOAD_HEADER, diffusion_curves, manifest, measurements, read_upload, stress_curve
from model import NOMINAL_THICKNESS, Scenario, run
from mechanics import modulus_analysis
from reports import BOUNDARY, payload, thermal_payload
from thermal import MATERIALS, ThermalScenario, solve_cycle
from storage import list_studies, mutate, new_study, remove, save_observation

st.set_page_config(page_title="HydroWeave · Material Research Lab", page_icon="💧",
                   layout="wide", initial_sidebar_state="collapsed")
st.html("""<style>
header[data-testid="stHeader"], #MainMenu, footer {display:none}
[data-testid="stMainBlockContainer"] {padding:0!important;max-width:none}
.stApp {background:#f4f8f8}
</style>""")
asset = ROOT / "static" / "plotly.min.js"
if not asset.exists():
    staging = asset.with_name(f".{uuid4().hex}.tmp")
    copyfile(Path(plotly.__file__).parent / "package_data" / "plotly.min.js", staging)
    staging.replace(asset)
frontend = ROOT / "frontend"
mount = st.components.v2.component("hydroweave_ui", html='<div id="hydroweave"></div>',
                                    css=(frontend / "style.css").read_text(encoding="utf-8"),
                                    js="\n".join((frontend / f).read_text(encoding="utf-8")
                                                 for f in ("bench.js", "lab.js", "furnace.js", "thermal.js", "app.js")), isolate_styles=False)

state = st.session_state
for key, value in {"selected": None, "page": "research", "run_id": None,
                   "thermal_id": None, "thermal_peer": None,
                   "export": None, "notice": None, "tensile": None, "lab_peer": None}.items():
    if key not in state:
        state[key] = value


@lru_cache(maxsize=12)
def solve(scenario, uploaded_json=""):
    return run(scenario, json.loads(uploaded_json) if uploaded_json else None)


def scenario_inputs(raw):
    defaults = asdict(Scenario())
    for key in defaults:
        if key in raw:
            defaults[key] = raw[key]
    for key in ("minutes", "thickness_mm"):
        defaults[key] = float(defaults[key])
    return Scenario(**defaults)


def encoded(data):
    return base64.b64encode(data).decode("ascii")


def upload_for(record, scenario):
    return json.dumps(record["upload"]["curves"], sort_keys=True) if scenario.source == "upload" and record["upload"] else ""


def runs_for(study, lab="moisture"):
    return [r for r in study["scenarios"] if r.get("lab", "moisture") == lab] if study else []


def stored_run(row):
    sc = Scenario(**row["config"])
    return solve(sc, row.get("uploaded_json", ""))


def notify(message, error=False):
    state.notice = {"text": message, "error": error}


def on_action():
    action = state.workspace.action
    state.export = None
    state.notice = None
    name = action.get("type")
    record = next((row for row in list_studies() if row["id"] == state.selected), None)
    try:
        if name == "navigate":
            state.page = action["page"]
            return
        if name == "open":
            record = next((row for row in list_studies() if row["id"] == action["id"]), None)
            if not record:
                raise ValueError("This study is no longer available.")
            state.selected, state.page = record["id"], action.get("page", "setup")
            moisture, cycles = runs_for(record), runs_for(record, "thermal")
            state.run_id = moisture[-1]["id"] if moisture else None
            state.thermal_id = cycles[-1]["id"] if cycles else None
            state.thermal_peer = None
            if cycles and not moisture and "page" not in action:
                state.page = "thermal"
            return
        if name == "create":
            record = new_study(action["title"], action.get("author", ""))
            state.selected, state.page, state.run_id = record["id"], "thermal" if action.get("thermal") else "setup", None
            state.thermal_id = state.thermal_peer = None
            notify("Study created.")
            return
        if name == "tensile":
            prefix = TENSILE_PREFIXES[action["direction"]]
            specimen = f'{prefix}-{action["temperature"]}-{action["condition"]}-{action["replicate"]}'
            state.tensile = stress_curve(specimen)
            return
        if name in {"rename", "duplicate", "archive", "delete"}:
            target = next((row for row in list_studies() if row["id"] == action["id"]), None)
            if not target:
                raise ValueError("This study is no longer available.")
            if name == "rename":
                mutate(target["id"], lambda s: s.update(title=action["title"].strip()))
            elif name == "archive":
                mutate(target["id"], lambda s: s.update(archived=not s["archived"]))
            elif name == "duplicate":
                copy_state = {k: target[k] for k in ("version", "draft", "scenarios", "image", "upload")}
                new_study(target["title"][:93] + " (copy)", target["author"], copy_state)
            else:
                remove(target["id"])
                if state.selected == target["id"]:
                    state.selected, state.run_id = None, None
            notify({"rename":"Study renamed.", "duplicate":"Study duplicated.", "archive":"Archive status updated.",
                    "delete":"Study deleted."}[name])
            return
        if record is None:
            raise ValueError("Create or open a study first.")

        if name == "thermal_run":
            cycle = ThermalScenario.from_form(action["config"])
            solve_cycle(cycle)
            entry = {"id": uuid4().hex, "lab": "thermal", "config": asdict(cycle)}
            mutate(record["id"], lambda s: s["scenarios"].append(entry))
            state.thermal_peer, state.thermal_id = state.thermal_id, entry["id"]
            state.page = "thermal"
            notify("Thermal cycle saved.")
        elif name in {"thermal_select", "thermal_peer", "thermal_export"}:
            row = next((r for r in runs_for(record, "thermal") if r["id"] == action["id"]), None)
            if row is None:
                raise ValueError("Choose a saved thermal cycle.")
            if name == "thermal_select":
                state.thermal_peer, state.thermal_id = state.thermal_id, row["id"]
            elif name == "thermal_peer":
                state.thermal_peer = row["id"]
            else:
                cycle = ThermalScenario(**row["config"])
                file, mime, filename = thermal_payload(record, cycle, solve_cycle(cycle), action["format"])
                state.export = {"token": uuid4().hex, "filename": filename, "mime": mime, "data": encoded(file)}
        elif name == "observation":
            selected_id = state.thermal_id if state.page == "thermal" else state.run_id
            if action["id"] != selected_id:
                raise ValueError("Select the run again before saving.")
            save_observation(record["id"], selected_id, action["reading"], action["note"])
            notify("Observation saved to the lab notebook.")
        elif name == "lab_peer":
            if not any(row["id"] == action["id"] != state.run_id for row in runs_for(record)):
                raise ValueError("Choose a second run in this study.")
            state.lab_peer = action["id"]
        elif name == "upload":
            curves = read_upload(action["filename"], action["content"], action.get("mapping", {}))
            mutate(record["id"], lambda s: s.update(upload={"name": action["filename"], "curves": curves}))
            notify(f"Imported {sum(map(len, curves.values()))} measurements across {len(curves)} specimens.")
        elif name == "image":
            data = base64.b64decode(action["contents"], validate=True)
            if len(data) > 3_000_000:
                raise ValueError("Use a PNG, JPEG or WebP image under 3 MB.")
            with Image.open(BytesIO(data)) as image:
                if image.format not in {"PNG", "JPEG", "WEBP"} or image.width * image.height > 20_000_000:
                    raise ValueError("Unsupported specimen image format or dimensions.")
                image.thumbnail((1000, 800))
                stream = BytesIO()
                image.convert("RGB").save(stream, "WEBP", quality=86)
            mutate(record["id"], lambda s: s.update(image=f"data:image/webp;base64,{encoded(stream.getvalue())}"))
            notify("Specimen image attached.")
        elif name in {"validate", "save", "run"}:
            sc = scenario_inputs(action["config"])
            upload_json = upload_for(record, sc)
            if sc.source == "upload" and not upload_json:
                raise ValueError("Attach a validated experimental CSV first.")
            if name == "save":
                mutate(record["id"], lambda s: s.update(draft=asdict(sc)))
                notify("Scenario draft saved.")
            else:
                result = solve(sc, upload_json)
                if name == "validate":
                    notify("Inputs passed the solver checks." + (" " + " ".join(result["warnings"]) if result["warnings"] else ""))
                    mutate(record["id"], lambda s: s.update(draft=asdict(sc)))
                else:
                    entry = {"id": uuid4().hex, "lab": "moisture", "config": asdict(sc), "uploaded_json": upload_json}
                    def save_run(s):
                        s["draft"] = asdict(sc)
                        s["scenarios"].append(entry)
                    mutate(record["id"], save_run)
                    state.run_id, state.page = entry["id"], "lab"
                    notify("Simulation completed.")
        elif name == "select_run":
            if not any(row["id"] == action["id"] for row in runs_for(record)):
                raise ValueError("Choose a saved simulation.")
            state.run_id = action["id"]
        elif name == "export":
            row = next((r for r in runs_for(record) if r["id"] == action["id"]), None)
            if row is None:
                raise ValueError("Run a simulation before exporting its results.")
            result = stored_run(row)
            file, mime, filename = payload(record, Scenario(**row["config"]), result, measurements(), action["format"])
            state.export = {"token": uuid4().hex, "filename": filename, "mime": mime, "data": encoded(file)}
        else:
            raise ValueError("Unknown workspace action.")
    except (ValueError, TypeError, OSError, binascii.Error, KeyError, Image.DecompressionBombError) as error:
        notify((str(error) if not isinstance(error, OSError) else "The selected file could not be read or is unavailable."), True)
    except Exception:
        logging.exception("HydroWeave action failed: %s", name)
        notify("The action failed. Check the Streamlit terminal for the diagnostic details.", True)


@st.cache_data
def asset_links():
    return {p.stem: "data:image/webp;base64," + encoded(p.read_bytes()) for p in (ROOT / "static").glob("*.webp")}


studies = list_studies()
active = next((row for row in studies if row["id"] == state.selected), None)
moisture = runs_for(active)
run_row = next((row for row in moisture if row["id"] == state.run_id), None)
result = stored_run(run_row) if run_row and state.page in {"lab", "results", "reports"} else None
comparisons = []
if active and state.page == "results":
    for row in moisture:
        other = stored_run(row)
        comparisons.append({k: other[k] for k in ("times", "average", "doi", "warnings")} |
                           {"id": row["id"], "config": row["config"]})

all_measurements = measurements()
data = {
    "page": state.page, "assets": asset_links(), "selected": state.selected, "active": None,
    "summaries": [{k: s[k] for k in ("id", "title", "author", "archived", "updated")} |
                  {"runs": len(s["scenarios"]), "layup": (s["draft"] or {}).get("layup", "8"),
                   "thermal_count": len(runs_for(s, "thermal")), "has_upload": bool(s["upload"])} for s in studies],
    "run": result, "run_id": state.run_id, "run_config": run_row["config"] if run_row else None,
    "comparisons": comparisons, "notice": state.notice, "export": state.export,
    "tensile": state.tensile, "source_doi": DOI, "data_url": DATA_URL, "boundary": BOUNDARY,
    "material": MATERIAL, "layups": LAYUPS, "phases": {p: v[1] for p, v in PHASES.items()},
    "catalog": [{"phase": phase, "layup": layup, "count": len(curves),
                 "last": max(points[-1]["t"] for points in curves.values()),
                 "preview": [dict(point, specimen=specimen) for specimen, points in sorted(curves.items())[:1]
                             for point in points[:6]] if state.page == "setup" else []}
                for phase in PHASES for layup in LAYUPS if (curves := diffusion_curves(phase, layup))],
    "counts": {k: len(v) for k, v in all_measurements.items()} | {"files": len(manifest())},
    "defaults": asdict(Scenario()), "template": UPLOAD_HEADER, "nominal": NOMINAL_THICKNESS,
}
if active:
    data["active"] = {k: active[k] for k in ("id", "title", "author", "draft", "image")}
    data["active"]["scenarios"] = [{"id": row["id"], "config": row["config"]} for row in moisture]
    if active["upload"]:
        up = active["upload"]
        data["active"]["upload"] = {"name": up["name"], "curves": len(up["curves"]),
                                     "horizon": max(p[-1]["t"] for p in up["curves"].values()),
                                     "preview": [dict(pt, specimen=specimen) for specimen, rows in up["curves"].items()
                                                 for pt in rows][:8]}
if state.page == "thermal":
    cycles = runs_for(active, "thermal")
    data["thermal"] = {"materials": MATERIALS, "defaults": asdict(ThermalScenario()),
                       "runs": [{"id": r["id"], "config": r["config"]} for r in cycles]}
    if cycles:
        current = next((r for r in cycles if r["id"] == state.thermal_id), cycles[-1])
        state.thermal_id = current["id"]
        data["thermal"].update(id=current["id"], config=current["config"],
                               result=solve_cycle(ThermalScenario(**current["config"])),
                               notes=current.get("observations", []))
        peers = [r for r in cycles if r["id"] != current["id"]]
        if peers:
            peer = next((r for r in peers if r["id"] == state.thermal_peer), peers[-1])
            data["thermal"]["peer"] = {"id": peer["id"], "config": peer["config"],
                                       "result": solve_cycle(ThermalScenario(**peer["config"]))}
if result and state.page == "lab":
    data["observations"] = run_row.get("observations", [])
    data["expansion"] = all_measurements["expansion"]
    peers = [row for row in moisture if row["id"] != state.run_id]
    if peers:
        peer = next((row for row in peers if row["id"] == state.lab_peer), peers[-1])
        field = stored_run(peer)
        data["peer"] = {k: field[k] for k in ("times", "average", "profile", "initial", "surface", "warnings")} | {
            "id": peer["id"], "config": peer["config"]}
if state.page in {"results", "data"}:
    data["evidence"] = all_measurements
    data["modulus_analysis"] = modulus_analysis()
if state.page == "data":
    data["manifest"] = [{"file": item["file"], "url": item["url"], "bytes": item["bytes"]} for item in manifest()]
mount(key="workspace", data=data, on_action_change=on_action)
