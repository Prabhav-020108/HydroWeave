# HydroWeave

A local Streamlit research application for studying moisture transport in flax-fibre composites and transient heat transfer in engineering plates. Both laboratories work offline and can share a study. Existing runs without a laboratory identifier open as moisture runs.

## Run on your laptop

Use Python 3.12. On Windows PowerShell, run these commands from the extracted `HydroWeave` folder.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

On macOS or Linux, use `python3.12 -m venv .venv`, then use `.venv/bin/python` for the two Python commands. Streamlit prints the local URL. The startup writes the Plotly runtime to `static/` using the installed package. The application runs without an API key or internet connection after dependency installation. Use a writable project folder.

## Run a thermal experiment

1. Choose **Thermal cycling** in the workspace. Create a study or use the open one.
2. Run the default 20 mm borosilicate plate. The chamber ramps from 25 to 100 °C in 10 minutes and holds for 30 minutes. The plate then cools in 25 °C air for 180 minutes.
3. Use **Hold** and **Cool** to inspect the transitions. Move the thermocouple or drag the section marker. Use the camera switch for a false-colour surface and cutaway, and the arrow and +/− keys to control the view. Playback changes the display clock only.
4. Change **Cooling air** to forced, give the run a new name and run again. **Compare cycles** shows both fields on a common clock through their shared duration. **Analysis** shows the peak gap, core threshold times, signed mean rates and lumped comparison.
5. Use **Record observation**, the notebook and the four exports below the thermal viewer. Moisture exports remain on **Reports**.

The plate model uses constant properties, identical convection on both faces and a symmetry plane. The heating coefficient is 50 W/(m² K). The still and forced cooling cases assume 10 and 50 W/(m² K). These choices are illustrative. The model omits radiation, phase transformations, edge losses and changes in hardness. Physical validation requires independent measured temperatures. The 64-cell model advances by backward Euler in one-second steps. Exports include sampled frames, stage boundaries and full-step summary metrics.

## Run a moisture study

1. In **Research Workspace**, click **Start with published data** and create the study.
2. In **Experiment Setup**, keep the cycle 1 immersion baseline or choose another supported phase and laminate. The 0.56 mm default is nominal. Open **Research Brief** to draft editable settings from text, or attach your own specimen image and mapped CSV.
3. Select **Run Simulation**. **Virtual Lab** opens on the 3D bench. Choose **Immerse specimen** and press Play, or drag the timeline. For desorption, place the specimen in the 50% RH chamber.
4. Open **Results Studio** for measured versus modeled uptake, held-out residuals, the alternative model, parameter sensitivity, expansion and tensile evidence. For an overlay, run a second scenario under the same study.
5. In **Reports**, select a saved run and download the PDF **Durability Passport**, plotted tables, field CSV or reproducible JSON.

Studies and runs persist in `workspace.sqlite3`. Finished runs preserve their uploaded curve snapshot, so attaching a replacement CSV does not change previous runs. To change the database path, set `HYDROWEAVE_DB` before launch. Archives and study deletion are managed from study cards.

## Explore the Virtual Lab

- **3D bench** — Drag to orbit, scroll to zoom, or focus the canvas and use the arrow and +/− keys. Separate the eight visual plies to inspect the projected field. The locally bundled Three.js module needs WebGL 2. The lab falls back to a lightweight section when unavailable. **Field views** retains the original slab, section, surface, profile and uptake charts.
- **Moisture probes** — Drag each marker or use its slider to select a cell. Depth is measured from the top face to the cell centre. Predict which probe changes more during the first 10% of the run. Try moving the probes to opposite faces and repeat.
- **Compare runs** — Create two runs in one study. The sections share a colour scale and elapsed time up to the shorter run's duration. Values between frames are linearly interpolated. Each section spans its own thickness.
- **Balance** — Select a published specimen to inspect actual reference and exposed masses. The 50% RH reference differs from the saturated time-zero mass in desorption. Percentage-only uploads have no balance readings.
- **Tensile test** and **Swelling** — Replay a published stress–strain record or inspect individual expansion rows. These are independent unidirectional specimens. Tensile playback advances through sampled rows with illustrative timing and exaggerated machine travel. Swelling magnification affects the drawing only.
- **Microscope** — Zoom into a schematic of fibre, resin and interface. It illustrates possible mechanisms outside the effective slab model.
- **Record observation** — Save a snapshot and optional note to the current run. Open **Lab notebook** to review the entries and download a plain-text experiment summary. Notebook entries are separate from the scientific report exports.

## Scientific scope

- The transient solver covers the two immersion absorption phases and the recorded cycle-10 50% RH desorption phase. The separately measured vapour points describe equilibrium sorption by humidity. They establish no humidity-dependent transport kinetics.
- The model is an effective 1D finite-volume slab with two fixed surfaces, a uniform initial state and no lateral transport, anisotropy or interfacial resistance. The 3D slab view projects the same through-thickness field.
- Calibration uses weighted-by-record least squares on four specimen curves per published phase and layup, with the other two held out by specimen ID. For desorption, validation is conditional on a measured time-zero state. The two-rate alternative is descriptive and is compared on the same split. The displayed sensitivity band changes effective diffusivity by ±20%.
- A different thickness with the same fitted effective diffusivity, times beyond observations and user-supplied material evidence are flagged as exploratory. The tensile panel includes individual stress–strain records and a separate ridge regression evaluated on all 20 specimens at 60 °C. Refit ranges show model sensitivity. Calibrated prediction intervals and time-dependent strength predictions require further evidence.

The bundled dataset is [Mendeley Data V2](https://doi.org/10.17632/t7fr46vjcs.2), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [DATA_DICTIONARY.md](DATA_DICTIONARY.md), [DATA_SOURCES.md](DATA_SOURCES.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [RESEARCH_AND_IMPLEMENTATION.md](RESEARCH_AND_IMPLEMENTATION.md).

## Reproduce the research results

Run `python -m research_release --output tmp/research` in the project environment. The command verifies the bundled source hashes, evaluates all 12 moisture cases and writes modulus comparisons, all 180 specimen split pairs in summary form, 18 thermal scenarios and 36 analytical benchmark configurations. See `sensitivity.json`, `validation.json`, `thermal_study.csv` and `thermal_verification.csv`.

See the [A4 conference manuscript](docs/HydroWeave_IEEE_A4_Final.docx) and the earlier moisture [technical report](docs/TECHNICAL_REPORT.md), [draft](docs/MANUSCRIPT.md) and [poster](docs/HydroWeave_Poster.pdf).

## Test

```bash
python -m pip install pytest==9.2.0
python -m pytest -q
```

For the browser smoke test, install Playwright (`python -m pip install playwright` and `python -m playwright install chromium`), launch the app with `HYDROWEAVE_DB` set to a fresh disposable database, then run `python tests/browser_smoke.py` from the project folder. The test creates its own study and imports a synthetic fixture. Set `HYDROWEAVE_TEST_URL` if using a different port.

Run `python tests/browser_lab.py` and `python tests/browser_thermal.py` on the same disposable server to exercise the lab stations, mixed studies, exports, keyboard and pointer controls, notebook persistence, mobile layout and WebGL fallback.
