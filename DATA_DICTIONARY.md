# Version 2 data dictionary

CSV sources have no worksheets. See `data/raw/manifest.json` for all filenames, source IDs, URLs and SHA-256 hashes. Source coordinates in app exports use one-based physical CSV row and column numbers, including headers.

| Source area / file pattern | Original schema and interpretation | HydroWeave use |
|---|---|---|
| 1-Water Vapor Sorption / weight.csv | Specimen Index followed by mass (mg) at 0, 9, 33, 44, 75, 85, 100, 85, 75, 44, 33, 9% RH. The 0% measurement is the reference. Duplicate RH labels represent descending RH. | Archive and reference data. |
| 1-Water Vapor Sorption / moisture content.csv | Specimen Index, followed by mass gains (%) at the same RH levels starting at 9%. Ascending branch includes the 100% turning point. | Read each physical column separately. Blank separator rows are skipped. Evidence-only RH curves. |
| 2- Mass Diffusion / 1st_absorb_weight.csv and 10th_absorb_weight.csv | Four blocks of six specimens, each with its own minutes header. Time 0 is the nominal 50% RH-conditioned reference. Remaining cells are specimen masses (mg). | Convert each weight to 100 × (weight − reference weight) / reference weight. Keep identifiers and rows/columns. |
| 2- Mass Diffusion / 10th_desorb_weight.csv | Same block structure. Column 2 has an unlabeled reference mass at 50% RH. Column 3 is the saturated mass at 0 min. | Use column 2 as denominator and retain saturated 0 min as the initial desorption state. |
| 2- Mass Diffusion / analysis_*.csv | Derived source tables with √minutes headers. First absorption and tenth desorption entries are percent by numeric agreement with recorded weights. Tenth absorption entries are fractions despite generic documentation referring to percent. Blank/summary rows may occur. | Archive only. Primary workflow derives consistent percent from the original weights for all three phases. |
| 3-Hygroscopic Expansion / length and width.csv | Seven labelled sample blocks, mass (g), two lengths (mm) and two widths (mm). | Archive and metadata. |
| 3-Hygroscopic Expansion / longitude and transverse expansion.csv | Moisture content (%) and longitudinal/transverse strain (%). The source table does not identify specimens on the processed rows. Unidirectional [90₈]. | Plot reported points as two series. Fit descriptive slopes separately, with intercept. |
| 4-Tensile Property / Tensile modulus.csv | Specimen Index (1–100), direction, temperature (°C), humidity condition (50% RH or immersed), modulus (GPa). Original file uses a legacy degree symbol. | Preserve individual processed modulus values and report group means/SD. |
| 4-Tensile Property / force-displacement/{L,W}-{20,40,60,80,100}-{dry,wet}-{1..5}.csv | Force (N), displacement (mm). L/W = longitudinal/transverse. Dry = 50% RH, wet = immersed. | Archived via manifest. |
| 4-Tensile Property / strain-stress/same pattern | Strain (dimensionless), stress (MPa), publication's compliance-corrected signal. | Browse a selected specimen when its source file is available. Visualization may decimate very long series, preserving source coordinates. |

The raw specimen prefix 8, 7, 6 or 5 counts the 90° plies. The published stacking sequences are [90₈], [0₁, 90₇], [0₂, 90₆] and [0₃, 90₅]. The reported tensile series uses separate unidirectional samples. Equal-looking numbers across tables are not treated as common specimen keys.

## Uploaded data

Canonical header `time_min,uptake_pct,specimen_id`. Time is minutes and uptake is percent mass change from the recorded reference. Each curve begins at 0 minutes and has at least four increasing timestamps. Absorption uploads must anchor at approximately 0%; desorption uploads begin at the measured saturated value. Every upload keeps filename, row and content hash. Measurements are displayed as user-supplied, with external provenance unverified.
