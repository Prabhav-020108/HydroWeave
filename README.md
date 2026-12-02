# HydroWeave

A local Streamlit research application for studying moisture transport and moisture-conditioned response in flax-fibre / shape-memory-epoxy composites. The workspace follows the supplied HydroWeave references with five linked screens and a separate evidence library.

## Run on your laptop

Use Python 3.12. On Windows PowerShell, run these commands from the extracted `HydroWeave` folder.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

On macOS or Linux, use `python3.12 -m venv .venv`, then use `.venv/bin/python` for the two Python commands. Streamlit prints the local URL. The startup writes the Plotly runtime to `static/` using the installed package. The application runs without an API key or internet connection after dependency installation. Use a writable project folder.

## Run a complete study

1. In **Research Workspace**, click **Start with published data** and create the study.
2. In **Experiment Setup**, keep the cycle 1 immersion baseline or choose another supported phase and laminate. The 0.56 mm default is nominal. Open **Research Brief** to draft editable settings from text, or attach your own specimen image and mapped CSV.
3. Select **Run Simulation**. **Virtual Lab** plays the precomputed numerical frames in a slab, cross-section, surface or profile view.
4. Open **Results Studio** for measured versus modeled uptake, held-out residuals, the alternative model, parameter sensitivity, expansion and tensile evidence. For an overlay, run a second scenario under the same study.
5. In **Reports**, select a saved run and download the PDF **Durability Passport**, plotted tables, field CSV or reproducible JSON.

Studies and runs persist in `workspace.sqlite3`. Finished runs preserve their uploaded curve snapshot, so attaching a replacement CSV does not change previous runs. To change the database path, set `HYDROWEAVE_DB` before launch. Archives and study deletion are managed from study cards.

## Scientific scope

- The transient solver covers the two immersion absorption phases and the recorded cycle-10 50% RH desorption phase. The separately measured vapour points describe equilibrium sorption by humidity. They establish no humidity-dependent transport kinetics.
- The model is an effective 1D finite-volume slab with two fixed surfaces, a uniform initial state and no lateral transport, anisotropy or interfacial resistance. The 3D slab view projects the same through-thickness field.
- Calibration uses weighted-by-record least squares on four specimen curves per published phase and layup, with the other two held out by specimen ID. For desorption, validation is conditional on a measured time-zero state. The two-rate alternative is descriptive and is compared on the same split. The displayed sensitivity band changes effective diffusivity by ±20%.
- A different thickness with the same fitted effective diffusivity, times beyond observations and user-supplied material evidence are flagged as exploratory. The tensile panel includes individual stress–strain records and a separate ridge regression evaluated on all 20 specimens at 60 °C. Refit ranges show model sensitivity. Calibrated prediction intervals and time-dependent strength predictions require further evidence.

The bundled dataset is [Mendeley Data V2](https://doi.org/10.17632/t7fr46vjcs.2), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [DATA_DICTIONARY.md](DATA_DICTIONARY.md), [DATA_SOURCES.md](DATA_SOURCES.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [RESEARCH_AND_IMPLEMENTATION.md](RESEARCH_AND_IMPLEMENTATION.md).

## Reproduce the research results

Run `python -m research_release --output tmp/research` in the project environment. The command verifies the bundled source hashes, generates traceable CSV tables for all four evidence families, evaluates all 12 published transport combinations, and writes the modulus validation records and metrics.

See the [technical report](docs/TECHNICAL_REPORT.md), [research manuscript draft](docs/MANUSCRIPT.md) and [project poster](docs/HydroWeave_Poster.pdf).

## Test

```bash
python -m pip install pytest==9.2.0
python -m pytest -q
```

For the browser smoke test, install Playwright (`python -m pip install playwright` and `python -m playwright install chromium`), launch the app with `HYDROWEAVE_DB` set to a fresh disposable database, then run `python tests/browser_smoke.py` from the project folder. The test creates its own study and imports a synthetic fixture. Set `HYDROWEAVE_TEST_URL` if using a different port.
