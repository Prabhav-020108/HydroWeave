# An evidence-guided virtual laboratory for moisture transport in flax-fibre composites

Research manuscript draft · HydroWeave project team

## Abstract

Moisture transport and environmentally conditioned properties of flax composites are often reported in separate experimental tables. HydroWeave connects quality-checked public source data, a finite-volume transport solver and model validation in a reproducible desktop workflow. A phase- and layup-specific Fickian slab model was fitted to four specimen curves per condition and assessed against two withheld curves. First-cycle immersion of the eight-ply 90° laminate yielded a held-out RMSE of 0.478 percentage points. A separate ridge regression for tensile modulus reached 0.740 GPa RMSE at a withheld temperature, against 0.950 GPa for a group-mean baseline. These estimates are limited to a single experimental campaign and its recorded conditions.

## Introduction

Li and colleagues published sorption, immersion, expansion and tensile experiments on flax/shape-memory epoxy and separately investigated directional diffusion. Sadat evaluated tree regression on the same tensile source. These studies establish the underlying material observations and prior modelling. HydroWeave contributes a traceable workflow that links experiment selection, solver fields, specimen holdout, condition-level modulus evaluation and scenario export. The reduced slab trades anisotropic detail for transparent, fast comparisons. Water-ageing studies in flax/PLA provide context concerning matrix-specific degradation.

## Methods

HydroWeave reads the original Mendeley V2 CSVs using adapters specific to each experiment family. Gravimetric histories are converted to percent mass change from each specimen’s reference mass. Source coordinates accompany measured records. A one-dimensional slab with two fixed exposed surfaces is discretized using 64 finite volumes. Effective diffusivity and equilibrium moisture are estimated by least squares on the analytical slab mean, with a separate finite-volume field used for visualization. Specimens are split before fitting within each layup and phase. A weighted two-rate model is evaluated on the same holdout.

Directional expansion is summarized by separate linear trends. A log-scale ridge fit for modulus uses the mean per temperature and environment/direction group. The penalty is selected by withholding whole development temperatures. All observations at 60 °C are removed from development and used once as the reported test set. We measure absolute and squared error in GPa and compare against a temperature-agnostic group mean. We also examine the spread of refits that omit each development temperature in turn.

## Results

All 12 published phase/layup combinations run at their source horizons. Single-rate held-out transport error spans roughly 0.35–2.01 percentage points. For the first-cycle eight-ply 90° example, the two-rate candidate did not improve holdout error (0.482 versus 0.478 percentage points). The measured transverse expansion exhibits a steeper trend than the longitudinal expansion. At 60 °C, modulus predictions yield 0.536 GPa MAE and 0.740 GPa RMSE, versus 0.771 and 0.950 GPa for the baseline. No held-out modulus observation lies inside the range of refit predictions, illustrating why fit sensitivity cannot substitute for a predictive interval.

## Discussion

The 1D model neglects edge transport, directional variation and surface resistance. Diffusion thickness is a nominal study assumption. Holdout specimens and the held-out tensile temperature share the source campaign, so the reported metrics characterize internal validation only. Connecting uptake trajectories to evolving strength would require time-resolved mechanical data. Separate datasets for flax/PLA and flax/shape-memory epoxy should be treated as different material systems.

## Data and software availability

The public source archive and citation are documented in [Data sources](../DATA_SOURCES.md). Scripts, the original source manifest, and reproduction commands are provided with HydroWeave. The [technical report](TECHNICAL_REPORT.md) records quantitative checks and assumptions. Team and affiliation details should be supplied by the authors at submission.

## References

1. Li et al. (2022). Flax fibre/shape-memory epoxy hygromorph composite measurements. [Mendeley Data V2](https://data.mendeley.com/datasets/t7fr46vjcs/2). [Data in Brief companion article](https://pmc.ncbi.nlm.nih.gov/articles/PMC9234088/).
2. Li et al. (2022). Programmable and reconfigurable hygro-thermo morphing materials with multifunctional shape transformation. [Applied Materials Today](https://research-information.bris.ac.uk/en/publications/programmable-and-reconfigurable-hygro-thermo-morphing-materials-w/).
3. Li et al. (2023). Three-dimensional water diffusion and modelling of flax/shape-memory epoxy composites. [Composites Part A](https://research-information.bris.ac.uk/en/publications/three-dimensional-water-diffusion-and-modelling-of-flaxshape-memo/).
4. Sadat (2023). Machine learning-assisted tensile modulus prediction for flax fibre/shape memory epoxy hygromorph composites. [Applied Mechanics](https://www.mdpi.com/2673-3161/4/2/38).
5. Pantaloni et al. Influence of water ageing on the mechanical properties of flax/PLA non-woven composites. [Cambridge University Repository](https://doi.org/10.17863/CAM.84474).
