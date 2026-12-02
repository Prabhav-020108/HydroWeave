# HydroWeave technical report

HydroWeave integrates the University of Bristol flax-fibre / shape-memory-epoxy measurements with a through-thickness moisture solver. It supports reproducible comparison of published exposure protocols and preserves the source coordinates of individual observations.

## Experimental evidence

The archived Mendeley V2 release contains vapour sorption, immersion and drying mass histories, directional hygroscopic expansion, and tensile measurements. Raw CSVs are preserved and checked against the version-specific manifest. Transport uses changes relative to the 50% RH reference mass. Vapour sorption uses the source dry reference. The different reference states and specimen pools are kept separate. The expansion series contains 49 published moisture/strain records, and the modulus table contains 100 specimen values across 20 experimental condition cells.

## Numerical method and validation

The one-dimensional diffusion equation uses a uniform initial state and prescribed moisture at both faces. Its solution is computed by a cell-centred finite-volume discretization and modal matrix exponential. The app evaluates the mass balance from cumulative boundary flux and checks the spatial mean against the corresponding analytical slab solution.

For each of three phases and four layups, HydroWeave fits effective diffusivity and equilibrium moisture to four complete specimen curves. It evaluates the two remaining curves, conditional on their measured time-zero moisture. This is within-campaign validation. For first-cycle immersion of the eight-ply 90° layup, the fit at nominal 0.56 mm gives 1.68 × 10⁻⁶ mm²/s and 0.478 percentage-point held-out RMSE. The exploratory two-rate fit gives 0.482 percentage points on the same specimens. Across the 12 cases, the single-rate held-out RMSE spans approximately 0.35–2.01 percentage points.

The user can vary the duration and geometry. A changed thickness assumes the same fitted effective diffusivity and is marked exploratory. The interface shows both diffusivity sensitivity at ±20% and a fitted parameter range obtained by omitting one training curve at a time. The range gives a direct check on sensitivity to specimen selection.

## Expansion and tensile analysis

HydroWeave fits a descriptive linear trend separately for longitudinal and transverse expansion over the observed moisture range. The transverse trend is larger. The source table omits specimen identifiers, which limits inference about independent replicates.

Tensile charts show modulus measurements by orientation, moisture environment and temperature, with access to individual compliance-corrected stress–strain curves. A separate exploratory modulus model fits log condition means with a ridge-penalized temperature slope for each direction/environment combination. The four development temperatures are 20, 40, 80 and 100 °C. Whole temperatures are withheld during penalty selection. All 20 specimens tested at 60 °C are reserved for final evaluation. Ridge RMSE is 0.740 GPa, compared with 0.950 GPa for the direction/environment group mean. Corresponding MAEs are 0.536 and 0.771 GPa. Omitting one development temperature at a time produced ranges with a mean width of 0.282 GPa, containing zero of 20 held-out specimen values. The refit range measures model sensitivity and has insufficient coverage for specimen prediction.

## Applicability and reproducibility

The diffusion model covers two recorded immersion absorption phases and one 50% RH drying phase. Vapour equilibrium measurements support comparison across reported humidity setpoints. Transient vapour diffusion at arbitrary temperature or humidity requires matched kinetic measurements. A time-dependent mechanical model requires tensile measurements after defined exposure durations. Independent campaigns are needed to test generalization and calibrate prediction intervals.

Run `python -m research_release --output tmp/research` to verify the source archive and regenerate observation, fit and validation tables. The application provides a Durability Passport PDF and exports the selected run as JSON and CSV. See the [data dictionary](../DATA_DICTIONARY.md), [source documentation](../DATA_SOURCES.md) and [third-party notices](../THIRD_PARTY_NOTICES.md).
