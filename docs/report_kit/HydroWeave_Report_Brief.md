# HydroWeave | Illustrated project report brief

**Purpose** — Give this file to a writer or AI that has never seen HydroWeave. It contains the research question, methods, results, source map, chapter plan and figure instructions needed to prepare a project report. Use it to write the report and keep these instructions out of the submission.

**For the person sharing the kit** — Send the complete ZIP when file uploads are available. If the receiving model accepts Markdown and images separately, extract the ZIP and upload this file plus the `figures` and `screens` folders. Include `data` if it can plot. If you can send only text, copy this entire file. The tables and diagram descriptions below remain usable. Binary images are separate files. Never paste their base64 into the prompt.

## 1. Start here — assignment for the report writer

> Prepare a complete, illustrated engineering project report on HydroWeave for faculty evaluating experiential learning. Write for someone familiar with engineering fundamentals who has never used the application. Explain what the team implemented, why the models were chosen, what was measured, what was simulated, how each claim was checked and where the models can fail. Use the evidence and instructions below. If tools permit, deliver an editable Word document with the images embedded, native tables, numbered equations, cross-references and a working contents page. Otherwise produce the complete report in Markdown with working relative figure links. Do not return another plan. Do not include these writing instructions, internal filenames, the assessment checklist or prompts in the submitted report.

**Working title** — *HydroWeave for Moisture Transport and Transient Heat Transfer in Engineering Materials*

**Deliverable priority** — Follow any project-report template and page limit supplied with the current request. In their absence, use the full report format in Section 3. The previous conference paper is a separate, shorter document. Only use the IEEE alternative below if the requester explicitly wants a paper.

**Unknown details** — Leave visible, editable placeholders for institution, department, programme, academic year, course, semester, guide, date and author details. Use six author slots by default, each with name, registration number, affiliation and email. Never derive identities from computer paths, screenshots or document metadata. Leave signatures, approvals, dates, finances and individual contributions blank unless supplied. Omit institutional seals and unsigned claims of certification.

**File priority** — The verified tables below and the bundled numerical files describe the completed two-lab study. Earlier moisture-only drafts and project posters may predate thermal cycling. Do not let those older drafts remove the thermal study. If a new measurement or rerun conflicts with an existing result, identify the run settings, source version and discrepancy before revising the result. Do not average conflicting versions. The working software, original Word paper and university templates are outside this kit.

## 2. The project in one page

### What problem does it address?

A balance measures total specimen mass. An oven controller measures the air temperature. Neither reading directly tells a researcher the condition inside the specimen. A laboratory experiment can run for hours while the surface, core and bulk average follow different histories. A researcher needs to know **which quantity, which location and which tolerance** define completion.

HydroWeave is a local, browser-based virtual laboratory for comparing those histories. It supports two separate investigations. The moisture lab fits an effective transport model to published flax-fibre and shape-memory-epoxy composite data and evaluates it on withheld specimens. The thermal lab solves heat conduction in aluminium, stainless steel and glass plates during heating, holding and air cooling. Analytical solutions and numerical checks provide the thermal reference.

**Central research question** — How do material, thickness and exposure conditions affect the time needed to approach an endpoint, and what spatial differences can a bulk or environmental reading conceal?

**Main contribution** — The application connects specimen selection, traceable measurements, calculated fields, movable probes, synchronized comparisons, notebook entries and exports. Researchers can inspect where a prediction comes from and what kind of evidence supports it. The contribution is the integrated workflow and controlled comparison. The classical diffusion and heat equations are established methods.

### Findings to lead with

- At 57.17 minutes in first immersion of the nominal 0.56 mm unidirectional laminate, the model gave 11.28% near one face, 0.27% near the midplane and a 4.45% mean. Only the whole-specimen response was evaluated against measured mass histories.
- On the primary moisture split the single-rate root mean square error (RMSE) ranged from 0.347 to 2.010 percentage points across 12 cases. For the first immersion of the unidirectional laminate the single-rate error was 0.478, compared with 0.482 for the two-rate fit.
- In the 20 mm glass simulation, increasing the assumed cooling coefficient from 10 to 50 W/(m² K) shortened the core cooling time from 86.08 to 19.47 minutes. The maximum absolute face-to-core gap over the cycle increased from 7.24 to 12.01 °C. The tradeoff is the main thermal result.
- In a separate step-cooling benchmark the worst default face discrepancy was 0.2785 °C across six material and film combinations. The largest core discrepancy was 0.0583 °C. These are errors against an analytical solution under matching idealizations.
- The completed version passed 33 Python tests and three browser workflows. These checks cover specified cases. No controlled learning study, equipment calibration, user satisfaction survey or physical thermal experiment was performed.

### Essential evidence distinctions

| Evidence | What can be claimed | Boundary |
|---|---|---|
| Published measurements | Mass, equilibrium vapour sorption, strain, modulus and recorded stress–strain histories originate in the cited public archive. | Do not imply the student team collected them or that every table follows the same specimen. |
| Fitted predictions | Moisture means were evaluated on withheld specimen curves within one campaign. | No external campaign validation. Local moisture profiles are calculated. |
| Numerical thermal study | Temperature histories follow the stated equations, properties and assumed boundary conditions. | No measured thermocouple agreement, validated furnace recipe, annealing, hardening, phase transformation, quench, residual stress or strength prediction. |
| Visualization | Three-dimensional scenes, a schematic microscope and animated machine movements communicate the experiment. | The underlying transport is one-dimensional. No resolved fibre-scale physics or simulated airflow. |
| User uploads | A user can attach a mapped moisture CSV and specimen image. | Uploads are unverified. They were excluded from the published comparison. |

## 3. Report structure and writing instructions

For a full project report without an institutional specification, aim for roughly 25–35 well-filled A4 pages including figures and references. This is an editorial default. Use fewer pages if the material is complete. Use English, SI units, a single column, consistent heading styles and numbered chapters. A practical default is 11–12 pt Times New Roman body text, 1.15–1.5 line spacing and 25 mm margins. Use automatic page numbers, contents, list of figures and list of tables. Keep captions with their exhibits.

| Section | Required substance | Evidence or visuals |
|---|---|---|
| Front matter | Title, editable identities, institution-required front matter, 180–250 word abstract, 5–7 keywords, contents, figure and table lists, abbreviations. | Abstract should state the problem, both methods, one result from each lab and the thermal limitation. |
| 1. Introduction | Open with the difference between chamber air and specimen core. Define the problem, stakeholders, scope, research question and measurable objectives. | Use the 20 mm steel example in Section 6 to illustrate why holding time matters. |
| 2. Literature and research gap | Relate flax composite evidence [1]–[7], slab transport [8], [9], verification [10], grouped evaluation [11]–[13] and material and thermal sources [14]–[17]. | Build a critical literature table with source, research question, method, evidence, limitation and relevance. Avoid claims of being the first such laboratory. |
| 3. Requirements and system design | Explain the two lab paths, user roles, offline operation, data provenance, storage, visualization and exports. | Use the workspace screenshot, architecture diagram and Fig. 1. |
| 4. Methodology | Present governing equations, initial and boundary conditions, calibration, train/test partition, thermal experiment matrix and verification thresholds. | Use the material table, geometry schematic and workflow. Separate the primary and sensitivity studies. |
| 5. Implementation and prototype | Walk through one complete experiment from each lab. Explain data flow, UI actions, input validation, notebook persistence and report generation. | Choose 4–6 legible screenshots from Section 9. Explain the interaction and the scientific meaning of each. |
| 6. Results | Report all 12 moisture cases and 18 thermal runs, the split analysis, mechanical comparison and independent numerical checks. | Use the results tables and Figs. 3–8. Give units, denominators and comparison conditions. |
| 7. Discussion and testing | Explain the cooling tradeoff, the change in model ranking by split, the direction-dependent mechanical errors and the grid study. Distinguish software tests from scientific validation. | Include a test matrix with action, expected behaviour, observed result and limitation. |
| 8. Conclusions and future work | Answer each objective with a quantified finding. Prioritize the next physical test and identify which uncertainty it would resolve. | No new claims or figures in the conclusion. |
| End matter | Acknowledgment and AI-use disclosure as appropriate, data availability, numbered references and appendices. | Include additional station images, reproduction commands and the full parameter matrix if they would crowd the main text. |

**Short IEEE alternative** — If asked for the conference version, use the supplied A4 Word template, maintain six author slots and aim for seven well-filled pages within the previously chosen 6–8 page range. Use the template’s two-column body, automatic heading numbering, heading styles, figure captions below images and table titles above tables. Keep the title and abstract free of equations, footnotes and unexplained symbols. Use the eight primary figures and five tables in their existing order, leaving optional screenshots to a longer report. Do not add a separate cover, table of contents, certificate, institutional forms or manual page numbers to the conference version. An exact template match requires the template file.

### Measurable objectives and acceptance evidence

| Objective | Evidence of completion |
|---|---|
| Reconstruct and evaluate effective moisture transport. | Verify 211 file hashes, reconstruct 72 phase–specimen histories, test 12 conditions and rotate all 15 withheld pairs per condition. |
| Determine how plate material, thickness and convection change the endpoint. | Compare 3 materials × 3 thicknesses × 2 cooling assumptions, with the same programmed heating and hold. Report core threshold times and maximum absolute face-to-core temperature differences. |
| Check numerical correctness independently. | Compare the moisture mean to the analytical sheet response. Check thermal centre and face errors against the plane-wall series with a predefined target below 0.5 °C. |
| Make model behaviour inspectable. | Demonstrate probe movement, stage changes, paired comparisons, saved notes, run retrieval and agreement between reports and displayed values. |

## 4. Implementation facts and diagrams

### Architecture

- **Runtime.** Python 3.12, Streamlit and a custom browser component written in JavaScript and CSS. The application runs locally after installation. No cloud service, API key or internet connection is needed for the normal laboratory workflow.
- **Computation.** NumPy and SciPy implement least squares, linear algebra, finite-volume fields, eigenvalue calculations and root finding. Ridge regression is implemented directly. The shader colours communicate the computed field.
- **Presentation.** Three.js and WebGL 2 draw the equipment and specimens. Plotly, SVG and canvas show numerical results. Keyboard controls, responsive layouts and reduced-motion handling support access. A lightweight section is available when 3D rendering fails.
- **Storage.** SQLite stores study records, configuration, uploaded moisture snapshots and observations. A laboratory identifier separates saved runs. Legacy runs without a lab identifier default to moisture. Reports use the selected run’s configuration. New study uploads do not replace the source curves of earlier completed runs.
- **Outputs.** ReportLab produces the moisture Durability Passport and thermal PDF. CSV and JSON carry numeric results and settings. The lab notebook supports a separate text download. Thermal CSV frames are sampled for display, while reported metrics are calculated from every integration step.
- **Code map when the repository is available.** `app.py` coordinates actions. `evidence.py` reads published measurements. `model.py` and `mechanics.py` implement the moisture and mechanical analyses. `thermal.py` implements the thermal calculations. `storage.py` and `reports.py` handle persistence and export. `frontend/` contains both interfaces. `research_release.py` and `research_checks.py` reproduce the study.

The following diagram is editable. Render the Mermaid source to SVG or recreate it using labelled vector boxes and connectors. Use the rendered figure in the report. Do not typeset the source code in the design chapter.

```mermaid
flowchart TB
  U["Researcher chooses a study and an experiment"] --> UI["Browser interface and Streamlit controller"]
  UI --> M["Moisture setup and source selection"]
  UI --> T["Thermal setup and schedule"]
  E["Published V2 archive or separate user upload"] --> M
  P["Reference properties and assumed air coefficients"] --> T
  M --> MF["Fit moisture curves and solve the slab"]
  T --> TF["Integrate plate temperatures across stages"]
  MF --> MC["Whole-specimen holdout and mass balance"]
  TF --> TC["Analytical benchmark and energy balance"]
  MC --> V["Fields, probes, comparisons and interpretation"]
  TC --> V
  V --> N["Notebook and run-specific exports"]
  UI <--> D[("Local SQLite studies and saved configurations")]
  N --> D
```

**Architecture caption** — Independent model paths use common study management and visualization. Only the moisture path has a measured transport dataset. The analytical benchmark is a research-release check. It need not run after every interactive frame.

### Demonstration sequence to describe

1. Start a published study and run first immersion with eight 90° plies and 0.56 mm nominal thickness. Inspect the slab and cross-section at output frame 5, counting the initial frame as zero. Compare near-face and central probes.
2. Change to tenth immersion and run for 720 min. At the last common time compare its mean of 13.0789% with the first-cycle interpolated mean of 13.3519%. The signed difference is −0.2730 percentage points. This comparison uses two cycles at the same elapsed time.
3. Inspect the measured mass of specimen 8-1. Show expansion, the schematic microscope and the tensile replay as separate evidence views. Save an observation and open the results and report controls.
4. In the same study, open Thermal Cycling. Run the default glass plate. Show the 10 min end of the ramp, the 40 min transfer state and subsequent cooling. Place a thermocouple, turn the thermal camera on and off and inspect the temperature plot.
5. Change only the cooling condition to forced air. Save the second cycle. Compare the core traces on a shared elapsed-time axis. The threshold times in the analysis are measured from each transfer. Export the thermal report and history. Reopen the saved study to demonstrate persistence.

## 5. Moisture and mechanical research

### Data and references

The primary archive is Q. Li and colleagues’ Mendeley Data V2 [3], DOI `10.17632/t7fr46vjcs.2`, under CC BY 4.0. Credit the original experimental authors and state that HydroWeave transforms and analyses their records. Retain the source file and row references in the data appendix. The measurements belong to the original campaign. The project team implemented the software and reanalysis.

| Evidence family | Count | Interpretation |
|---|---:|---|
| Source files | 211 | Files in the versioned manifest, including raw and derived tables. |
| Vapour sorption | 341 values | Equilibrium observations on ascending and descending humidity branches, relative to a dry mass. No transient humidity kinetics are inferred. |
| Mass diffusion | 864 readings | 72 phase–specimen histories. Four layups × three phases × six specimens. Some identifiers recur across phases. |
| Expansion | 49 rows | Paired longitudinal and transverse strains for a unidirectional material. Processed rows omit specimen identifiers. |
| Tensile modulus | 100 tests | Two directions × two environments × five temperatures × five replicates. Individual stress–strain curves are separate records. |

**Layups and phases** — Denote the count of 90° plies by p. Layups for p = 8, 7, 6 and 5 are [90₈], [0₁,90₇], [0₂,90₆] and [0₃,90₅]. A1 and A10 mean immersion absorption on cycles 1 and 10. D10 means desorption at 50% relative humidity (RH) on cycle 10. Do not simulate continuous cycles 2–9 or infer their histories from the available endpoints.

### Equations and model choices

Use native equation objects or mathematical typesetting. Define all variables before drawing conclusions. The following numbering aligns with the conference paper.

1. **Gravimetry.** \(M(t)=100[m(t)-m_r]/m_r\). The reference mass \(m_r\) is measured after conditioning at 50% RH. In tenth immersion, specimen 8-1 changes from 518 mg to 535 mg at 28 min, giving 3.28185%. During D10 the saturated starting mass for that identifier is 592 mg, while the denominator remains 518 mg.
2. **Fickian slab.** \(\partial C/\partial t=D\,\partial^2 C/\partial x^2\). The total thickness is H. Both faces have the same fixed concentration. The interior is initially uniform. The fitted effective D absorbs unresolved material effects. No lateral diffusion, anisotropy or interfacial resistance is solved.
3. **Analytical mean approach.** With \(\theta=Dt/H^2\), use \(F(\theta)=1-(8/\pi^2)\sum_{j=1,3,\ldots,399}\exp(-j^2\pi^2\theta)/j^2\). For \(\theta<0.01\), use \(4\sqrt{\theta/\pi}\). The predicted mass change is \(M_0+(M_\infty-M_0)F\). Keep time units consistent. For time in minutes the fitted rate is in min⁻¹. D is reported in mm²/s.
4. **Descriptive two-rate comparison.** \(F_2(\theta)=(1-w)F(\theta)+wF(r\theta)\), where \(0.05\leq w\leq0.95\) and \(2\leq r\leq100\). No unique microscopic mechanism can be assigned to the fitted components.

Fit the log rate and equilibrium by nonlinear least squares, weighting individual readings equally. The nominal thickness is a study assumption. For a known fitted rate the inferred diffusivity scales with the square of assumed thickness. Changing thickness while keeping D fixed is exploratory.

For visualization, use 64 cell-centred finite volumes across the whole thickness. Advance the semidiscrete system using its eigenmodes and a matrix exponential. Save 121 frames. Independently check the mean against Eq. 3 and mass storage against integrated boundary flux.

**Validation design** — Within each of the 12 cases, train on the first four sorted specimen identifiers and test on the remaining two. For the baseline these are 8-1 to 8-4 and 8-5 to 8-6. Never split individual timestamps randomly. Desorption predictions use the measured time-zero value for each replicate. Repeat fits with all 15 possible withheld pairs. The resulting 180 comparisons share specimens and cannot be treated as 180 independent experiments.

For residual \(e_i=y_i-\hat y_i\), report \(\mathrm{RMSE}=\sqrt{\sum_i e_i^2/n}\) and \(\mathrm{MAE}=\sum_i |e_i|/n\). For mass change, RMSE has units of **percentage points (pp)**. A difference between two percentages is expressed in pp. A relative reduction uses the original value as denominator.

### Report-ready moisture table

D₆ denotes D in units of 10⁻⁶ mm²/s. Single and Two are primary holdout RMSE. Median describes single-rate RMSE over the 15 pairs. A win means the two-rate fit had the lower error.

| Phase | p | D₆ | Single (pp) | Two (pp) | Median (pp) | Wins |
|---|---:|---:|---:|---:|---:|---:|
| A1 | 8 | 1.684 | 0.478 | 0.482 | 0.520 | 0/15 |
| A1 | 7 | 2.733 | 0.951 | 0.952 | 1.191 | 7/15 |
| A1 | 6 | 2.761 | 0.487 | 0.484 | 1.028 | 11/15 |
| A1 | 5 | 3.586 | 0.810 | 0.793 | 0.810 | 14/15 |
| A10 | 8 | 2.186 | 0.347 | 0.271 | 0.471 | 14/15 |
| A10 | 7 | 2.613 | 1.783 | 1.780 | 1.320 | 14/15 |
| A10 | 6 | 22.591 | 1.342 | 0.970 | 1.548 | 15/15 |
| A10 | 5 | 14.718 | 1.088 | 0.434 | 2.403 | 15/15 |
| D10 | 8 | 3.575 | 0.637 | 0.634 | 0.488 | 7/15 |
| D10 | 7 | 4.636 | 1.173 | 1.176 | 0.957 | 11/15 |
| D10 | 6 | 7.967 | 2.010 | 2.021 | 1.675 | 9/15 |
| D10 | 5 | 7.197 | 1.215 | 1.225 | 0.764 | 6/15 |

**Interpretation** — The two-rate candidate reduced RMSE in 123 of 180 pair selections. It won zero pairs for A1 with p = 8 but every pair for A10 with p = 5 and p = 6. The A10, p = 5 primary split looks favourable at 1.088 pp for a single rate, while the median over all splits is 2.403 pp. Discuss sensitivity to specimen selection. Avoid declaring a universally superior model.

For the unit-step grid study, maximum dimensionless mean deviations at 16, 32, 64 and 128 cells were 0.02204, 0.01102, 0.00551 and 0.00180. Across the 12 default fitted runs, maximum numerical-to-analytical mean disagreement was below 0.00865 pp. This is a different comparison from experimental RMSE.

**Baseline probes for a text-only report** — All entries are simulated for A1, p = 8, at the 0.56 mm nominal thickness. The midplane is at 0.28 mm. The second probe is a nearby cell centre.

| Time (min) | Near face, 0.030625 mm (%) | Near centre, 0.275625 mm (%) | Mean (%) |
|---:|---:|---:|---:|
| 11.43 | 7.5932 | <0.0001 | 1.9843 |
| 57.17 | 11.2807 | 0.2706 | 4.4520 |
| 114.33 | 12.2288 | 1.9077 | 6.2978 |
| 343.00 | 13.4827 | 8.3253 | 10.5842 |
| 1372.00 | 14.5065 | 14.3108 | 14.3965 |

### Independent expansion and mechanical evidence

Regress directional strain against moisture content with an intercept. Across 0.638–24.336% moisture, the transverse slope is 0.1334 pp strain per pp moisture with R² = 0.854. The longitudinal slope is −0.0059 with R² = 0.238. Avoid a strong causal claim about longitudinal shrinkage. Magnifying the drawing twentyfold affects the visual geometry only.

For tensile modulus, group by direction and environment. Fit log mean modulus at each temperature versus \((T-60)/40\), applying a ridge penalty to the slope. Hold out all 20 tests at 60 °C and select a penalty from 0.01, 0.1, 1 and 10 using whole-temperature inner folds. Repeat the outer split over all five temperatures. Local linear interpolation requires observed temperatures above and below the test temperature.

| Withheld °C | Penalty | Ridge RMSE (GPa) | Local linear RMSE (GPa) | Group mean RMSE (GPa) |
|---:|---:|---:|---:|---:|
| 20 | 0.01 | 1.226 | n/a | 3.236 |
| 40 | 0.1 | 1.145 | 0.898 | 1.890 |
| 60 | 0.1 | 0.740 | 0.890 | 0.950 |
| 80 | 0.01 | 0.879 | 0.927 | 1.952 |
| 100 | 0.1 | 0.709 | n/a | 2.780 |

At 60 °C, ridge MAE was 0.536 GPa versus 0.771 GPa for the group mean. At 40 °C local interpolation had the smaller RMSE. At 60 °C the longitudinal 50% RH group mean was 9.562 GPa versus 9.546 GPa predicted, whereas the transverse immersed mean was about 0.037 GPa versus 0.079 GPa predicted. Removing one development temperature at a time produced refit ranges covering **zero of twenty** held-out values. These ranges describe sensitivity and have no calibrated coverage guarantee. Do not infer strength evolution from the thermal or moisture trajectories.

## 6. Thermal cycling study

### Why add this experiment?

The moisture example asks how quickly the centre approaches a new surface condition. The thermal experiment asks a related question with a different boundary condition. The chamber air follows a controlled schedule and the surface exchanges heat with the air at a finite rate. This lets the user compare two ways to reduce waiting time and see their consequences for internal temperature differences. Each lab has its own material system and equations. There is no coupling between water transport and the thermal calculation.

### Reproducible protocol

Use a flat plate heated or cooled uniformly on both broad faces. Ignore edge and support losses, radiation, internal heat generation, phase changes, thermal expansion and property variation with temperature. Assume isotropic, constant properties at the following reference values. Explain that the manufacturer data apply at specific reference temperatures.

| Plate | Density ρ (kg/m³) | Conductivity k (W/(m K)) | Specific heat cₚ (J/(kg K)) | Source |
|---|---:|---:|---:|---|
| Aluminium 6061-T6 | 2700 | 167 | 896 | [14] Kaiser 6061 sheet. Density and conductivity at 20 °C, heat capacity converted from 0.214 Btu/lb °F at 100 °C. |
| Stainless steel 304 | 7900 | 15 | 475 | [15] Alleima SANMAC 304/304L. Reference properties at 20 °C. |
| Borosilicate glass | 2230 | 1.2 | 830 | [16] SCHOTT BOROFLOAT 33. Density at 25 °C, conductivity at 90 °C, heat capacity over 20–100 °C. |

- Test all three materials at full thicknesses of 2, 10 and 20 mm under two cooling conditions. The 18 combinations are deterministic simulation runs. The paired runs share their heating history.
- **Ramp, minutes 0–10.** Initially the plate and surrounding air are at 25 °C. Increase chamber air linearly to 100 °C over 10 minutes.
- **Hold, minutes 10–40.** Keep chamber air at 100 °C for 30 minutes. Use a heating coefficient of 50 W/(m² K) for both ramp and hold.
- **Transfer and cooling, minutes 40–220.** The final hold reading belongs to the heating chamber. Transfer immediately to 25 °C air for 180 minutes. Use an assumed coefficient of 10 W/(m² K) for still air or 50 W/(m² K) for forced air. The values are comparison assumptions. Air speed and actual film coefficients were never measured.
- **Endpoints.** Report the first time the core reaches 95 °C measured from the start. Separately report the first time it falls to 30 °C measured from transfer. Linearly interpolate between the two consecutive solver readings bracketing each threshold. If the threshold is missed in the allowed stage, report “not reached”. For the peak difference take the largest absolute face minus core temperature over the entire cycle. A signed plot retains the direction of the difference.
- **Interactive controls beyond this fixed study.** Full thickness 1–25 mm. Initial and ambient temperatures are limited to 20–95 °C, subject to a target at most 100 °C and strictly more than 5 °C above both. Ramp, hold and cooling take whole minutes in ranges 1–120, 1–240 and 1–480. The solver checks the core against the cooling air at transfer. Explain how shorter holds can leave an endpoint unmet.

### Equations, discretization and reference solution

Let \(L\) be the half-thickness in metres, \(x\) the distance from the midplane towards either face, \(T_a\) air temperature, \(T_s\) surface temperature, \(h\) the air-side heat transfer coefficient and \(\alpha=k/(\rho c_p)\). Use seconds inside the equations. The profile plots use depth from the **top face**, from 0 to \(2L\), converted to millimetres.

5. **Conduction.** \(\rho c_p\,\partial T/\partial t=k\,\partial^2 T/\partial x^2\).
6. **Symmetry and convection.** \(\partial T/\partial x=0\) at \(x=0\). At \(x=L\), \(-k\,\partial T/\partial x=h(T_s-T_a)\).
7. **Inward face flux.** With outer cell temperature \(T_n\) and cell width \(\Delta x\), \(q''_{\rm in}=(T_a-T_n)/(1/h+\Delta x/(2k))\). The surface follows from \(T_s=T_a-q''_{\rm in}/h\). This includes the resistance of the outer half-cell.
8. **Uniform-temperature comparison.** \(\rho c_p L\,dT_b/dt=h(T_a-T_b)\). Compare \(T_b\) to the resolved core history. The largest difference indicates the effect of the uniform assumption. It is separate from solver error.
9. **Independent plane-wall benchmark [17].** For a plate initially at 100 °C suddenly exposed to air at 25 °C, evaluate
\[
\frac{T(x,t)-25}{75}=\sum_{j=1}^{100}
 \frac{4\sin\mu_j}{2\mu_j+\sin(2\mu_j)}
 \cos(\mu_j x/L)\exp(-\mu_j^2\alpha t/L^2),
 \qquad \mu_j\tan\mu_j=\mathrm{Bi}=hL/k .
\]
Use the positive roots in ascending order. This step problem checks the method independently of the programmed heating schedule.

The default finite-volume system uses 32 cells on a half-plate, reflected to 64 across the full thickness. Backward Euler with a 1 s time step advances the solution in a modal basis. The cells closest to the midplane give the core estimate. The surface is reconstructed from the flux. Compare stored energy change with net boundary heat input and check the physical temperature limits. Thresholds and maxima use the complete integration history. The interactive animation and CSV history contain selected frames. Do not estimate exact crossing times from a compressed movie or sparse plotted samples.

### Results for the 18 runs

Each row combines a pair. Heat is time from start to 95 °C. Transfer is the core reading at minute 40. Still and forced times are minutes from transfer to 30 °C. Gaps are peak absolute differences anywhere in the cycle. The last column gives the maximum absolute difference between the lumped temperature and resolved core for the forced-air run. Split this wide table in two if required for legibility.

| Plate | mm | Heat (min) | Transfer (°C) | Still (min) | Forced (min) | Gap still (°C) | Gap forced (°C) | Lumped Δ (°C) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Glass | 2 | 9.963 | 100.000 | 8.404 | 1.721 | 0.306 | 1.444 | 0.962 |
| Glass | 10 | 15.236 | 99.997 | 42.480 | 9.069 | 2.291 | 6.703 | 3.101 |
| Glass | 20 | 25.094 | 99.395 | 86.079 | 19.468 | 7.239 | 12.012 | 5.693 |
| Steel | 2 | 10.795 | 100.000 | 16.964 | 3.414 | 0.025 | 0.122 | 0.229 |
| Steel | 10 | 22.711 | 99.679 | 84.683 | 17.044 | 0.311 | 0.608 | 0.276 |
| Steel | 20 | 39.662 | 95.132 | 165.651 | 33.498 | 0.852 | 1.131 | 0.477 |
| Aluminium | 2 | 10.155 | 100.000 | 10.942 | 2.207 | 0.002 | 0.011 | 0.287 |
| Aluminium | 10 | 16.922 | 99.983 | 54.619 | 10.947 | 0.021 | 0.056 | 0.078 |
| Aluminium | 20 | 27.387 | 98.950 | 108.669 | 21.772 | 0.064 | 0.110 | 0.067 |

**Interpret the results with a worked example** — In 20 mm glass, forced air saved 66.61 simulated minutes, a reduction of about 77.4% compared with still air. The core reached 30 °C at 59.47 minutes from the start under forced air and 126.08 minutes under still air. The maximum absolute face–core difference increased by 4.77 °C. Do not suggest that the larger difference necessarily caused cracking. Stress and fracture are outside this model.

The 20 mm steel plate reached 95 °C at 39.662 min, about 20 seconds before transfer, even though the air reached 100 °C at minute 10. Its higher volumetric heat capacity helps explain the long response under finite convection. Glass has the lowest conductivity and the largest internal differences. Explain why ranking these plates on conductivity alone cannot predict either endpoint. The 20 mm glass forced-air case has Bi ≈ 0.417, compared with ≈ 0.003 for aluminium. Its lumped comparison differs from the calculated core by up to 5.693 °C.

**Checkpoints for the 20 mm forced-air glass case** — Values below are temperatures in °C. Use them for a labelled schematic or a small table if full history data are unavailable.

| Time from start (min) | Air | Face | Core | Meaning |
|---:|---:|---:|---:|---|
| 10 | 100 | 64.9097 | 57.6727 | End of ramp, face warmer than centre. |
| 40 | 100 | 99.5021 | 99.3951 | Final hold state before transfer. |
| 40.8 | 25 | 83.2059 | 95.2183 | 48 s after transfer, core warmer than face. |
| 50 | 25 | 40.7439 | 44.1272 | Ten minutes into cooling. |

### Verification results

Apply Eq. 9 to 20 mm plates of each material with each of the two coefficients. Compare the numerical and analytical temperatures at the centre and surface at every integer second from 1 to 2400. Report the largest absolute discrepancies. The study comprises six physical parameter combinations at six discretizations, giving 36 verification configurations. Use the default 64 cells and 1 s for the acceptance check against 0.5 °C. The last column shows time-step refinement at fixed spatial resolution.

| Plate | h (W/(m² K)) | Core error (°C) | Face error (°C) | Face error at 0.25 s (°C) |
|---|---:|---:|---:|---:|
| Glass | 10.0 | 0.01312 | 0.05534 | 0.01158 |
| Glass | 50.0 | 0.05827 | 0.27846 | 0.06011 |
| Steel | 10.0 | 0.00542 | 0.01252 | 0.00327 |
| Steel | 50.0 | 0.02675 | 0.06261 | 0.01637 |
| Aluminium | 10.0 | 0.00570 | 0.00570 | 0.00142 |
| Aluminium | 50.0 | 0.02847 | 0.02843 | 0.00711 |

**Detailed refinement study for 20 mm glass at h = 50 W/(m² K).**

| Full cells | Step (s) | Max core error (°C) | Max face error (°C) |
|---:|---:|---:|---:|
| 16 | 1.0 | 0.11099 | 0.29860 |
| 32 | 1.0 | 0.06833 | 0.15419 |
| 64 | 1.0 | 0.05827 | 0.27846 |
| 128 | 1.0 | 0.05579 | 0.31131 |
| 64 | 0.5 | 0.03143 | 0.13900 |
| 64 | 0.25 | 0.01760 | 0.06011 |

At the default resolution both locations meet the numerical target in all six combinations. The face error falls from 16 to 32 cells and then rises at a fixed 1 s step. At 64 cells the face error falls from 0.27846 °C to 0.06011 °C when the time step is reduced to a quarter second. Spatial and temporal errors can interact. Avoid claiming monotonic grid convergence, an observed order of accuracy or proof of agreement with real furnace measurements.

## 7. How to make and insert the images

### Decide what type of figure you need

1. **Prototype evidence.** Use a real capture from Section 8 or 9. Preserve controls, stage and units. Crop empty margins if needed. Never fabricate an interface, add readings over a screenshot, or use a rendered laboratory as evidence of a physical experiment.
2. **Quantitative results.** Use an original chart from `figures/`, its vector counterpart in `redrawn/` or a programmatic plot of the corresponding CSV. An image generator cannot reproduce these values reliably. Never add noise, smooth curves by eye, invent error bars or create synthetic observations to fill missing samples.
3. **Conceptual explanations.** Prefer precise vector diagrams. Render the editable Mermaid diagram in Section 4 and use the prompts below where an illustration makes the method easier to understand. Make the illustrations when tools are available. Keep the finished artwork in the report and remove the prompts.
4. **If given only this Markdown.** Draw the architecture from the Mermaid code. Recreate the cooling-time comparison and refinement plot exactly from the rounded tables in Section 6. Plot the 12 primary errors as paired dots by phase and layup using Section 5. Use a table for the four thermal checkpoints. Do not interpolate four points into an apparently measured continuous history. Omit unavailable screenshots and describe the operations in prose. If no graphics tool is available, deliver labelled diagram source and tables with explicit image insertion notes to the requester outside the submission text.

### Art direction and placement

Use a white research-page background, dark navy text (#203648), deep teal (#00736E), burnt orange (#B43E17) and violet (#624397). Use line styles and marker shapes as well as colour. Keep the plot area uncluttered and label physical quantities with units. Compare like quantities on matching scales. Show zero on residual plots and use different symbols for measurements and predictions. Avoid gradients on charts unless they encode a defined field. Explain the scale beside any colour map.

Introduce each figure in the preceding paragraph with the question it answers. Place it near that reference. Add a numbered caption below, a short source credit and one or two sentences interpreting the important feature in the following paragraph. Place table titles above tables. Add alt text using the descriptions in the image links. Assign numbers in order of first mention. The identifiers below are asset keys. Renumber after adding or removing any visuals.

For the single-column A4 layout use a width of 145–160 mm for charts and wide screenshots, or 75–95 mm for paired vertical views if the labels remain readable. Use vector artwork for charts where supported. Aim for at least 300 pixels per inch for raster artwork at its printed size, about 1890 pixels for 160 mm. Use screenshots at a legible native size. Preserve aspect ratio, use at least 8 pt for final labels and inspect the printed scale. Embed the actual files in Word. Check that the images remain after moving the document away from the kit. Avoid duplicate images, stretched screenshots, orphan captions and large decorative panels.

**Credit lines to adapt** — “Source — HydroWeave interface, demonstration study.” “Source — HydroWeave analysis of Li et al. [3], CC BY 4.0. Mass readings normalized and models fitted by the project team.” “Source — HydroWeave simulation using the reference properties in [14]–[16] and assumed convection.” “Source — Conceptual illustration prepared for this report, dimensions exaggerated.” Disclose AI-assisted illustration where applicable under the institution’s policy.

### Ready-to-use prompts for new conceptual illustrations

Generate only the illustrations that serve the chosen report length. Render at high resolution, preferably 2400 pixels or more across. Add lettering, leaders, arrows, formulas and values separately as editable vector elements. Review the physical placement of every label.

**A. Laminate cutaway for the moisture methods chapter, 3:2 landscape.**

> Create an original precision engineering illustration on pure white. Show a shallow transparent water bath with a flat, thin, rectangular composite plate fully immersed, slightly elevated on two small corner supports with both broad faces exposed. In a magnified orthographic inset beside the bath draw a clean rectangular through-thickness section, eight equal fine horizontal plies, no separated layers or air gaps. Show a symmetric early-time moisture pattern, identical narrow teal surface bands fading smoothly into a pale centre. Leave a clear white gutter above and below the section for annotation. Use fine navy technical outlines and very restrained transparent water. No photorealistic fibres, molecular paths, symbols, text, numbers, legends, logos or watermark.

Add two inward flux arrows normal to the broad faces. Mark full thickness H = 0.56 mm, the midplane and the two probe depths from Section 5. Verify that the bands are symmetric. **Caption** — Conceptual section of the immersed laminate showing two-sided exposure and simulated probe positions. Thickness is exaggerated. Use Fig. 4 for quantitative profiles.

**B. Heating, holding and air cooling for the thermal methods chapter, 2:1 landscape.**

> Draw three aligned isometric engineering vignettes on a white page, with identical scale and viewpoint. Left, a small open benchtop convection chamber with a single horizontal rectangular borosilicate plate on slender ceramic supports. Middle, the same plate inside the same chamber at the holding stage, enclosed except for a cutaway front. Right, that same plate on an open cooling rack, both broad faces accessible to air, a small fan offset to the side. Use muted warm air shading inside the chamber and cool blue accents in the cooling bay. Glass stays transparent with restrained edge highlights. This is a low-temperature 100 degree Celsius illustration. No glowing glass, flames, molten metal, sparks, steam, liquid quench, operator, text, numbers, logos or interface overlays. Leave clear white margins below the three stages.

Add an editable timeline with breaks at 0, 10, 40 and 220 min. Label the chamber ramp 25→100 °C, hold 100 °C and air cooling 25 °C. Label the fan as optional for the forced case. **Caption** — Idealized boundary schedule for the plate experiment. The specimen carries its final hold temperature distribution into cooling. Illustrative equipment only.

**C. Optional chapter opener or cover image, wide horizontal crop** — Use only if a project-report cover allows artwork. Omit for an IEEE paper.

> Compose one restrained editorial illustration of a virtual materials laboratory, a clear water tank with a layered flax composite coupon on the left, a compact convection chamber and separate fan cooling rack with a flat glass plate on the right. Use consistent three-quarter perspective and a neutral white worktop. Tie the two stations together visually with soft directional daylight and a shared baseline. Reserve generous white space above. Teal and amber accents, crisp edges and accurate simple geometry. The stations are physically separate. No shared pipes, no wet furnace, no people, no fabricated screens, no floating data, no text, no photorealistic performance claims or institutional marks.

**Caption if used in the body** — Concept illustration of the independent moisture and thermal investigations available in HydroWeave. The application screenshots provide the actual prototype views.

## 8. Eight primary figures with captions and plotting instructions

The eight images below are the paper figures. Keep the originals for direct reuse. For a longer report the alternate colour plots in `redrawn/` offer clearer markers and vector lines. Insert only one version of each plot.

### Fig. 1 — Study workflow | system design

![Two parallel research paths with different checks, followed by comparison and export.](figures/01-flow.png)

**Caption** — HydroWeave study design. The moisture path withholds complete specimen histories. The thermal path uses an analytical step solution and mesh and time-step checks.

Use this to distinguish the research design from the application architecture. The paths meet only for interpretation and reporting.

### Fig. 2 — Cooling station | prototype

![The simulated plate sits in the cooling bay beside the open chamber with the thermal camera enabled.](figures/02-cooling.png)

**Caption** — Three-dimensional cooling station after transfer, with the calculated temperature field shown in false colour.

Pair with screen 09 for a before-and-after view. The bright colour encodes temperature in software. It is neither visible incandescence nor a physical infrared camera recording.

### Fig. 3 — Moisture history and residuals | validation

![First-immersion mass change and two series of held-out residuals around zero.](figures/03-transport.png)

**Caption** — First immersion of the eight-ply 90° laminate. Single-rate numerical mean and two-rate fit with withheld specimens 8-5 and 8-6 above, and single-rate analytical residuals below.

Plot `data/moisture_history.csv` against `time_min` using `single_numerical_pct` and `two_rate_pct`. Overlay `t` and `y` from `data/diffusion_fit.csv` filtered to `phase=cycle1`, `layup=8` and `role=held-out`. Separate the two specimens by marker. In the lower panel plot `residual`, defined as `y − fitted` in pp. The analytical fit gives the residuals, while the upper panel shows a numerical field mean. The two predictions nearly coincide here. Their ranking varies across other conditions.

### Fig. 4 — Moisture section | transport results

![Four symmetric calculated profiles showing the near-face region responding before the centre.](figures/04-field.png)

**Caption** — Predicted local mass change across the 0.56 mm laminate at approximately 11, 114, 343 and 1372 minutes of first immersion.

Plot `mass_change_pct` against `depth_mm`, grouping `data/moisture_profiles.csv` by `time_min`. Select 11.4333, 114.3333, 343 and 1372 min using the nearest stored times. Retain both physical boundary rows. The extra 57.1667 min frame supports the probes. The measurements constrain the mean. A local profile remains a model prediction.

### Fig. 5 — Cycle history | thermal results

![Air, face and core histories above a signed temperature difference that reverses after transfer.](figures/05-history.png)

**Caption** — First 100 minutes of the 20 mm glass cycle. The upper plot shows forced-air operation. The lower plot compares signed face minus core temperatures under the two cooling conditions.

Use `data/glass_history.csv`, with `time_min` on the horizontal axis. For `cooling=forced` plot `air_c`, `face_c` and `core_c`. Below, plot `signed_gap_c` for both conditions. Mark 10 and 40 min. The face warms first and cools first. The full simulation lasts 220 min.

### Fig. 6 — Glass temperature profiles | thermal results

![Glass plate temperature profiles showing a central minimum during heating and a central maximum during cooling.](figures/06-depth.png)

**Caption** — Through-thickness temperatures in 20 mm glass at the end of heating ramp, end of hold and two times during forced-air cooling.

Use `data/glass_profiles.csv` with `depth_mm` on the horizontal axis and `temperature_c` on the vertical axis. Plot groups at 10, 40, 40.8 and 50 min. The centre is at 10 mm. At 40.8 min both surfaces are about 12 °C colder than the core.

### Fig. 7 — Cooling time by material | comparative results

![Cooling time increases with thickness in still and forced air. Steel takes longest at each tested thickness.](figures/07-compare.png)

**Caption** — Time after transfer for the core to reach 30 °C in the 18 simulated plate cycles.

From `data/thermal_study.csv` split `cooling` into two panels, group by `material`, sort `thickness_mm` and plot `cool_to_5_min`. The field name refers to 5 °C above cooling air. Use matching 0–180 min axes and markers at 2, 10 and 20 mm. Joining segments are visual guides between tested thicknesses. Never add the 40 min heating period to this plot.

### Fig. 8 — Numerical refinement | verification

![Maximum face error falls and then rises with cell count while core error decreases at the fixed time step.](figures/08-convergence.png)

**Caption** — Maximum absolute step-cooling discrepancies for 20 mm glass at h = 50 W/(m² K) and a 1 s time step.

Filter `data/thermal_verification.csv` to `material=glass`, `h=50` and `dt=1`. Plot `core_error_c` and `surface_error_c` against `cells`. Discuss the refinement table from Section 6 alongside this figure. Keep the upward turn of the surface series.

### Recreate all six charts locally

From the extracted `report_kit` directory use a Python environment with a recent Matplotlib version. The following commands are optional. The finished plots are already supplied.

```sh
python -m pip install "matplotlib>=3.6"
python make_charts.py
```

The script reads only local CSV files and writes six 360 dpi PNGs and six vector SVGs in `redrawn/`. For example use [the vector cooling chart](redrawn/07-compare.svg) in a compatible editor. The script regenerates visualizations of saved results. It does not refit models or run the solver.

## 9. Actual prototype screenshot gallery

These eleven screen captures come from a demonstration study. Use the images that explain a decision or interaction. For a concise sequence select 01, 03, 05, 09 and 11, with the remaining screens available for the implementation chapter or appendix. Keep all views large enough to read. The captions below are suggestions.

### Screen 01 — Opening workspace | system design

![Two illustrated cards for Moisture transport and Thermal cycling.](screens/01-workspace.png)

**Caption** — A researcher chooses either laboratory when starting a study. Both use the same study and run management.

### Screen 02 — Immersion bath | prototype

![The immersed laminate and a modelled through-thickness section share a timeline.](screens/02-immersion.png)

**Caption** — First immersion at 57.17 min, showing the simulated moisture field on an eight-ply specimen. The playback controls select saved field frames.

### Screen 03 — Movable probes | prototype and results

![Movable probe markers at different depths with current readings and a time trace.](screens/03-probes.png)

**Caption** — At the same instant, the simulated near-face and near-centre probes read 11.28% and 0.27%. The whole-plate mean is 4.45%.

Use this image to ask which probe will change most rapidly at early time. Explain the depth dependence before showing the model profile.

### Screen 04 — Paired exposures | comparison

![Two moisture sections on one colour scale at a common elapsed time of 720 minutes.](screens/04-moisture-comparison.png)

**Caption** — At 720 min, the tenth and first immersion means differ by −0.2730 percentage points for the chosen laminate, taking tenth minus first.

The shared timeline ends with the shorter run. Comparisons depend on reference state and elapsed time.

### Screen 05 — Virtual balance | measurement traceability

![A balance displays 535 mg and the screen shows the source row and normalization calculation.](screens/05-balance.png)

**Caption** — Recorded mass of specimen 8-1 after 28 min of tenth immersion. The original 518 mg reference yields a 3.28185% increase.

Use this as a worked example of Eq. 1. The software replays a measurement from [3].

### Screen 06 — Directional swelling | material response

![A laminate outline changes differently along and across the fibres, with a magnification option enabled.](screens/06-swelling.png)

**Caption** — Directional expansion at 24.33581% moisture. Source row 50 gives −0.11442% longitudinal strain and 2.70867% transverse strain. Displacement is magnified 20 times for visibility.

### Screen 07 — Explanatory microscope | teaching interface

![Illustrated fibre cross-sections in a matrix with a control to identify the interface.](screens/07-microscope.png)

**Caption** — Schematic of fibre, matrix and interface. The drawing has no calibrated length scale. It provides no experimental microscopy or local concentration measurements.

### Screen 08 — Tensile replay | mechanical evidence

![A virtual tensile machine and recorded stress–strain curve for the longitudinal specimen at 20 degrees Celsius.](screens/08-tensile.png)

**Caption** — Playback of specimen L-20-dry-1 at 20 °C and 50% RH. The last recorded point shows strain 0.00666819 and stress 109.66167 MPa.

The interface displays 1752 of 7004 readings. Displacement and playback speed are illustrative. Keep stress in MPa distinct from the modulus regression in GPa.

### Screen 09 — Furnace and virtual thermocouple | prototype

![The chamber contains the heating glass plate and a virtual thermocouple, with a temperature history below.](screens/09-furnace.png)

**Caption** — End of the ten-minute ramp for the 20 mm glass plate. Air is at 100 °C while the core is still near 57.67 °C.

If this tall screenshot is reduced, crop to the chamber and readings and use Fig. 5 separately for the history. Keep the stage and temperature units.

### Screen 10 — Analysis | endpoint selection

![The still-air cycle summary contains the air, face and core histories, endpoint table and numerical checks.](screens/10-analysis.png)

**Caption** — Still-air results for the default 20 mm glass case, including the 86.08 min cooling interval and numerical checks.

Explain why final core temperature after the entire cooling window differs from the 30 °C crossing threshold.

### Screen 11 — Synchronized thermal comparison | discussion

![Two glass plates show different core temperatures in forced and still air on a shared timeline.](screens/11-thermal-comparison.png)

**Caption** — At elapsed minute 60, twenty minutes after transfer, the core is at 29.64 °C with forced air and 65.15 °C with still air.

The forced case has already crossed 30 °C. The still-air case requires about 66 more simulated minutes. This comparison holds the material, geometry, starting conditions and heating schedule constant.

## 10. Data, reproducibility and test evidence

### File map for the receiving AI

All data filenames below are relative to `data/`. Preserve text specimen identifiers such as `8-5` when importing into spreadsheets. Use UTF-8 and decimal points. Never sort a time or thickness column as text.

| Files | Contents and appropriate use |
|---|---|
| `study.json` | Dataset DOI, archive counts, solver versions, thermal properties and defaults, mechanical model selection, strain fits and moisture grid checks. |
| `diffusion_fit.csv` | 864 observed readings with source coordinates, masses, split role, fitted values and residuals. The column `y` is normalized mass change in %. |
| `diffusion_validation.csv` and `split_sensitivity.csv` | Twelve primary summaries and twelve summaries across withheld pairs. The latter report ranges, median and wins. They do not list each pair’s individual error. |
| `moisture_history.csv` and `moisture_profiles.csv` | 121 mean-history frames and five 66-point sections for the first-immersion example. |
| `vapour.csv` and `expansion.csv` | 341 sorption values and 49 expansion rows. Plot relative humidity against equilibrium moisture by branch, or strain against moisture by direction. Separate the two studies. |
| `mechanics.csv`, `modulus_holdout.csv` and `modulus_comparison.csv` | 100 modulus observations, 20 predictions for the 60 °C holdout and five outer-fold summaries. These are distinct from the tensile replay curve. |
| `thermal_study.csv` and `thermal_verification.csv` | 18 programmed cycles and 36 analytical checks. The former reports heating, cooling, peak difference, lumped discrepancy and energy residual. |
| `glass_history.csv` and `glass_profiles.csv` | 704 sampled time records across two cooling conditions and four 66-point forced-air sections. Use the study table for threshold times. |

**Data availability wording** — The original experimental records are available from Li et al. [3] under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). HydroWeave normalizes masses, organizes observations by specimen, fits models and produces derived tables. Numerical thermal outputs were computed using the material data in [14]–[16]. The kit contains selected source-derived records and results. It does not contain the entire source archive, the full application or the users’ saved laboratory database. Avoid claiming a public software release unless a working public repository is supplied.

### Reproduction with the separate source project

These commands require the complete HydroWeave project and its dependencies. Do not claim to have executed them if you received only the writing kit. From the project root with the Python environment active, the following commands reproduce the study and run the Python checks.

```sh
python -m research_release --output tmp/research
python -m pytest -q tests -p no:cacheprovider
```

For browser testing install the project dependencies, Playwright and its Chromium browser. Use an unused database path in a disposable workspace. In Windows PowerShell an isolated test server can be started as follows.

```powershell
$env:HYDROWEAVE_DB = Join-Path ([System.IO.Path]::GetTempPath()) ("hydroweave-" + [guid]::NewGuid().ToString() + ".sqlite3")
python -m streamlit run app.py --server.headless true --server.port 8501
```

With the server running, open a second shell at the same project root in the same environment. Use `HYDROWEAVE_TEST_URL` if the disposable server is on a different port. The browser workflows create studies and attach test data. Never point them at a personal study database.

```sh
python tests/browser_smoke.py
python tests/browser_lab.py
python tests/browser_thermal.py
```

### How to report the checks

The existing project verification record comprises 33 passing Python tests and three completed browser workflows. Treat these counts as version-specific. For a new rerun record the version, exact command, environment, date and actual results. Never manufacture timing measurements, a pass percentage for untested cases, institutional sign-off or participant feedback.

| Question | Procedure | Recorded outcome | Limit of inference |
|---|---|---|---|
| Are the inputs traceable? | Check hashes and rebuild the named mass example. | 211 source files checked. 518 to 535 mg gives 3.28185%. | Traceability does not establish instrument accuracy. |
| Does the moisture solver agree with the sheet solution? | Compare the numerical mean and analytical mean. | Worst disagreement below 0.00865 pp in the 12 default fits. | Agreement applies to the chosen equation. |
| Does it generalize to other specimens? | Hold out two complete histories per case and rotate pairs. | Primary RMSE 0.347–2.010 pp. Two-rate wins in 123/180 selections. | One experimental campaign with overlapping splits. |
| Is the thermal calculation verified? | Test 20 mm step cooling and refine space and time. | Worst default face error 0.27846 °C. Maximum normalized energy residual across the 18 programmed runs is about 2.02 × 10⁻⁷ K. | Physical agreement needs new measurements. |
| Can a user complete an investigation? | Run browser workflows for study setup, station interaction, comparison, notebook persistence and export. | Three workflows completed, including keyboard, responsive layout and fallback checks. | This supplies functional evidence. A usability trial would need participants. |

### Discussion and future experiments

1. Compare what the mass balance, the local modelled probe and the chamber air reading each reveal. Discuss why a bulk agreement cannot confirm an internal field.
2. Explain practitioner choices. A shorter cycle can produce a larger internal temperature difference. An extra fit parameter can improve one set of specimens and fail to improve another. The preferred criterion depends on the engineering objective.
3. Prioritize a future instrumented plate study. Independently measure chamber air, both faces and centre, record ambient conditions, estimate convection on a calibration run and evaluate threshold error and temperature RMSE on separate runs. Repeat across thicknesses and report sensor uncertainty. Treat this as proposed work.
4. For moisture, use independently measured thicknesses, additional batches and independent depth-sensitive measurements. For educational evaluation, propose a pre/post task asking students to predict gradient direction and threshold timing. Report no learning gain until a study exists.

## 11. Rubric alignment for the writer

The experiential-learning rubric totals 100 marks. Use this table to review coverage privately. The faculty award marks. No document can guarantee a grade. Keep genuine evidence of process separate from plans for future work.

| Criterion | Marks | What a strong submission should show |
|---|---:|---|
| Problem definition | 10 | A specific situation, affected researcher, practical consequence, existing evidence and a precise research question. Start with the delayed steel core. |
| Objectives | 5 | State measurable and achievable objectives from Section 3. Match each to an outcome in the conclusion. |
| Methodology | 5 | Flowchart, data provenance, equations, assumptions, controlled variables, holdouts, independent verification and endpoint rules. |
| Execution | 15 | Trace completed steps from data checking through implementation, validation, verification and export. Cite genuine logs for milestones, timing, revisions and contributions if supplied. Leave missing dates and ownership open. |
| Tools and techniques | 10 | Explain each technology’s role, the numerical choices, the integration through shared studies and how the fallback view helps on limited hardware. |
| Intermediate results | 5 | Use the balance example, model sensitivity, probe values and mesh study to show what each intermediate check revealed. |
| Prototype | 20 | Demonstrate working controls, repeatable paired runs, field probes, notebook and export. Explain the contribution of bringing these together. Include actual application screens and state current limitations. |
| Results and interpretation | 10 | Use readable comparisons, units, error definitions, exceptions and numerical evidence to answer each research question. |
| Report | 10 | Consistent structure, editable tables and equations, clear images, citations, cross-references, conclusion and reproducible appendices. |
| Poster or presentation | 10 | Separately assessed. Outside this report assignment. Do not claim the document earns these marks or create a slide deck unless asked. |

## 12. References and citation instructions

Use numbered citations and renumber in order of first appearance if the final text changes. Link claims to specific sources. Cite [3] at first use of experimental data, including derivative plots and tables. Use [10] for verification and validation terminology, [11]–[13] for evaluation and regression concepts, and [14]–[17] for thermal inputs and theory. The programme schedule and assumed air coefficients are project choices. Do not attribute them to material suppliers. Consult the original publications before adding claims about their individual results. Omit any reference that the final report does not use. Check the reference details for the required institutional style.

[1] Q. Li et al., “Programmable and reconfigurable hygro-thermo morphing materials with multifunctional shape transformation,” Appl. Mater. Today, vol. 27, Art. no. 101414, 2022, [DOI 10.1016/j.apmt.2022.101414](https://doi.org/10.1016/j.apmt.2022.101414).

[2] Q. Li et al., “Large datasets of water vapor sorption, mass diffusion immersed in water, hygroscopic expansion and mechanical properties of flax fibre/shape memory epoxy hygromorph composites,” Data Brief, vol. 43, Art. no. 108367, 2022, [DOI 10.1016/j.dib.2022.108367](https://doi.org/10.1016/j.dib.2022.108367).

[3] Q. Li et al., “Large datasets of water vapor sorption, mass diffusion immersed in water, hygroscopic expansion and mechanical properties of flax fibre/shape memory epoxy hygromorph composites,” Mendeley Data, ver. 2, 2022, [DOI 10.17632/t7fr46vjcs.2](https://doi.org/10.17632/t7fr46vjcs.2).

[4] Q. Li, A. Le Duigou, V. K. Thakur, L. Liu, J. Leng, and F. Scarpa, “Three-dimensional water diffusion and modelling of flax/shape memory epoxy composites,” Compos. Part A Appl. Sci. Manuf., vol. 171, Art. no. 107574, 2023, [DOI 10.1016/j.compositesa.2023.107574](https://doi.org/10.1016/j.compositesa.2023.107574).

[5] D. Scida, M. Assarar, C. Poilâne, and R. Ayad, “Influence of hygrothermal ageing on the damage mechanisms of flax-fibre reinforced epoxy composite,” Compos. Part B Eng., vol. 48, pp. 51–58, 2013, [DOI 10.1016/j.compositesb.2012.12.010](https://doi.org/10.1016/j.compositesb.2012.12.010).

[6] D. Pantaloni, A. Melelli, D. U. Shah, C. Baley, and A. Bourmaud, “Influence of water ageing on the mechanical properties of flax/PLA non-woven composites,” Polym. Degrad. Stab., vol. 200, Art. no. 109957, 2022, [DOI 10.1016/j.polymdegradstab.2022.109957](https://doi.org/10.1016/j.polymdegradstab.2022.109957).

[7] T. Sadat, “Machine learning-assisted tensile modulus prediction for flax fiber/shape memory epoxy hygromorph composites,” Appl. Mech., vol. 4, no. 2, pp. 752–762, 2023, [DOI 10.3390/applmech4020038](https://doi.org/10.3390/applmech4020038).

[8] J. Crank, The Mathematics of Diffusion, 2nd ed. Oxford, U.K.: Clarendon Press, 1975, ch. 4.

[9] C.-H. Shen and G. S. Springer, “Moisture absorption and desorption of composite materials,” J. Compos. Mater., vol. 10, no. 1, pp. 2–20, 1976, [DOI 10.1177/002199837601000101](https://doi.org/10.1177/002199837601000101).

[10] W. L. Oberkampf and T. G. Trucano, “Verification and validation in computational fluid dynamics,” Prog. Aerosp. Sci., vol. 38, no. 3, pp. 209–272, 2002, [DOI 10.1016/S0376-0421(02)00005-2](https://doi.org/10.1016/S0376-0421%2802%2900005-2).

[11] D. R. Roberts et al., “Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure,” Ecography, vol. 40, no. 8, pp. 913–929, 2017, [DOI 10.1111/ecog.02881](https://doi.org/10.1111/ecog.02881).

[12] A. E. Hoerl and R. W. Kennard, “Ridge regression: Biased estimation for nonorthogonal problems,” Technometrics, vol. 12, no. 1, pp. 55–67, 1970, [DOI 10.1080/00401706.1970.10488634](https://doi.org/10.1080/00401706.1970.10488634).

[13] G. C. Cawley and N. L. C. Talbot, “On over-fitting in model selection and subsequent selection bias in performance evaluation,” J. Mach. Learn. Res., vol. 11, pp. 2079–2107, 2010. [Article](https://jmlr.org/papers/v11/cawley10a.html).

[14] Kaiser Aluminum, [6061 Sheet, Coil and Plate](https://online.kaiseraluminum.com/depot/PublicProductInformation/Document/1015/Kaiser_Aluminum_6061_Sheet_Coil_and_Plate.pdf). Manufacturer data sheet.

[15] Alleima, [SANMAC 304/304L](https://www.alleima.com/contentassets/4cbc883cc079401e8379e4764c662077/datasheet-sanmac-304304l-en-v2025-05-09-0637-version-1.pdf/download). Manufacturer data sheet.

[16] SCHOTT, [BOROFLOAT 33 technical details](https://www.schott.com/en-us/products/borofloat/technical-details). Manufacturer reference data.

[17] M. L. Price, M. A. Matthews and T. Papathansiou, [Heat Transfer Analysis in Solids](https://cse.sc.edu/~gatzke/460/F-Heat%20Conduction.pdf), ECHE 460, University of South Carolina, Jan. 2000.

## 13. Final review before delivering the illustrated report

- [ ] The title, abstract and conclusion describe both laboratories and their different evidence bases. No claim implies physical thermal validation, a coupled model or a demonstrated learning gain.
- [ ] Every objective has a result and a limitation. The report distinguishes published work, the team’s contribution and proposed work.
- [ ] All six author positions remain editable. No author, guide, roll number, institutional approval, signature, schedule or funding claim was invented.
- [ ] The moisture split is by whole specimen. Paired comparisons use the same elapsed time. Percent and percentage points are distinct.
- [ ] Full and half thicknesses, SI conversions, direction of heat flux, peak absolute differences, time from start and time after transfer have been checked.
- [ ] All visual evidence has been embedded, cited and interpreted. A reader can identify each actual screenshot, numerical plot and concept illustration. Unavailable assets have not been fabricated.
- [ ] All equations have defined symbols and units. Table headings repeat where needed. Caption numbering, list of figures, table references, page numbering and contents have been refreshed.
- [ ] The bibliography matches in-text citations. Data attribution and any required AI-use disclosure are present.
- [ ] Render the finished Word file at A4 size and inspect every page, including the last page and appendices. Fix clipped equations, tiny chart labels, excessive white space, broken links and captions left alone on a page. Recheck the rendered version after corrections.
- [ ] Deliver the completed report in the requested format. Keep the prompts, source instructions and rubric checklist out of the submission. List any missing institutional details separately for the student to fill.
