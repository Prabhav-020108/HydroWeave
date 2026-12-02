# Research and implementation decisions

| Evidence or candidate | Consequence for HydroWeave |
|---|---|
| Li et al., Mendeley V2 and Data in Brief 108367 | Bundle the versioned evidence, parse each experiment family separately and retain physical CSV coordinates. The four laminates have independent curve fits. |
| Li et al., Applied Materials Today 101414, Fig. 3 and §5.3 | Treat raw diffusion header times as minutes. Use the matching 50% RH reference mass and room-temperature immersion protocol. Treat 0.56 mm as a nominal thickness. |
| Li et al., Composites Part A 107574 | Directional transport is established in the literature. The reduced slab is a practical, reproducible baseline. Edge-sealed directional measurements would be needed to independently identify separate directional coefficients. |
| Pantaloni et al., Cambridge repository | Keep flax/PLA as separate literature context. Its residual-property data use a different matrix and testing procedure. |
| Polymer Moisture Diffusion and IFDM | Compare separation of solver/configuration/dashboard and form layout. Independently implement a plane sheet because IFDM's reference geometry is cylindrical and the closest project has unclear reuse terms. |
| disc-diffusion-fit, hamopy, ASenD3D | Repository review checked licences, geometry and purpose. The inverse-fit structure is relevant. Their disc, building-envelope and general-purpose FEM implementations add assumptions or dependencies this baseline does not require. |
| DiffusionModels and commercial UI references | Adopt synchronized timeline interactions. Render HydroWeave's finite-volume arrays directly, using an original visual implementation and the project mockups for styling. |

## Solver and validation

Set the state to moisture mass change in percent relative to the experiment's recorded conditioned mass. For a constant (D), discretize the 1D Laplacian with a cell-centred finite-volume grid. Internal faces couple adjacent cells with a centred gradient. Exposed boundary faces use a half-cell distance and constant surface state. The symmetric tridiagonal operator is integrated by its matrix exponential. The spatial mean is an equal-volume cell average. Integrating the two boundary fluxes independently across the same modal solution gives a mass-balance residual in percentage points.

The historical specimen curves fit the standard two-sided analytical sheet solution for effective (D/L^2) and equilibrium moisture. The virtual lab generates its fields independently from the finite-volume solution. External surface resistance, fibre-direction transport, full 3D mechanics and unknown geometry remain modelling limitations. For cycles with a nonzero initial state, the recorded replicate baseline anchors that replicate's comparison.

The exploratory alternative is a weighted sum of two Fickian rate components with a shared equilibrium. The fast/slow rate ratio is constrained to 2–100 and the fast contribution to 0.05–0.95. An alternative that fits a held-out specimen more closely can still be weakly identifiable. HydroWeave uses the single-rate baseline for fields and exports both series where available.

## First calibration result

For cycle 1 absorption in the [90₈] laminate at nominal 0.56 mm, fit specimens are 8-1 through 8-4 and holdouts are 8-5 and 8-6. The single-rate fit gives approximately (1.68 × 10^{-6}) mm²/s and a holdout RMSE of 0.48 percentage points. The alternative also gives 0.48 percentage points after rounding and does not improve this baseline. Measurements from the same source campaign were used for both groups. An external campaign would be needed to assess broader generalization.

## Next research milestones

1. Compare phase-specific fits with additional independent exposure campaigns and run holdout checks outside the source laminate groups. Use documented specimen thicknesses and assess edge exposure assumptions.
2. Quantify parameter intervals using repeated complete specimens and evaluate coverage. Validate a same-material relationship between sorption and kinetics before offering arbitrary humidity/temperature transport simulation.
3. Evaluate the exploratory modulus model on an independent test campaign and add additional temperatures for grouped uncertainty calibration. Time-dependent mechanical ageing requires matching time-resolved tests.
4. Use the resulting validation for the academic report, poster and research-paper draft.

References and repository revisions are linked in [DATA_SOURCES.md](DATA_SOURCES.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
