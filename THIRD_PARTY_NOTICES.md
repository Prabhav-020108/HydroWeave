# Third-party notices

Licence and repository review dated 2 December 2026. The app uses the published library interfaces below. The pinned library distributions supply their respective copyright and licence texts. No third-party solver application code or pretrained weights are bundled.

| Runtime dependency | Version | Licence and use |
|---|---:|---|
| [Streamlit](https://github.com/streamlit/streamlit) | 1.66.1 | Apache-2.0, application host and Components v2 |
| [Three.js](https://github.com/mrdoob/three.js) | 0.160.1 | MIT, offline WebGL bench. The unmodified npm build is bundled in `static/three.module.min.js` with its [licence](static/three.LICENSE.txt). |
| [Plotly.py / bundled Plotly.js](https://github.com/plotly/plotly.py) | 6.5.2 | MIT, chart rendering via the upstream Plotly.js distribution shipped with Plotly.py, served at runtime |
| [NumPy](https://github.com/numpy/numpy) | 2.3.5 | BSD-3-Clause, arrays |
| [SciPy](https://github.com/scipy/scipy) | 1.17.0 | BSD-3-Clause, least-squares and symmetric eigensolver |
| [ReportLab](https://pypi.org/project/reportlab/) | 4.4.9 | BSD licence, PDF generation |
| [Pillow](https://github.com/python-pillow/Pillow) | 12.3.0 | HPND, specimen image decoding and normalization |
| [pytest](https://github.com/pytest-dev/pytest) | 9.2.0 | MIT, developer tests |

| Reference GitHub repository | Inspected revision | Licence and decision |
|---|---|---|
| [Polymer-Moisture-Diffusion-Adhesive-Performance](https://github.com/swastikjena08-ao/Polymer-Moisture-Diffusion-Adhesive-Performance) | 04885c60874217dc623b05b97d33470837702a7f | No standard repo licence detected. Architecture reference only. |
| [IFDM](https://github.com/SDI8/IFDM) | 97f4457b6ce401657da704d1601abc741c3121b0 | No standard repo licence detected. Cylindrical geometry differs from HydroWeave. |
| [hamopy](https://github.com/srouchier/hamopy) | 5ed90e804a38b557871d2042203c38e4e78c017e | LGPL-3.0. Coupled building-material FEM, independent of this implementation. |
| [DiffusionModels](https://github.com/cocokane/DiffusionModels) | 1ccc92e9cdf12a8aa48c8ef517a69ec8cb5797bb | README permission statement, no standard repo licence detected. Random-walk rendering reference only. |
| [ASenD3D](https://github.com/MSDOToolz/ASenD3D) | 4e3ecbe17961e7b07a9dfb9648fc3a240f23f2f2 | GPL-3.0. Optional future FEM reference. |
| [disc-diffusion-fit](https://github.com/dfauser/disc-diffusion-fit) | 842312ef82745d8872dfb597e76a4934c222155d | MIT. Inverse fitting reference, uses an axisymmetric geometry. |
| [swollen-polymer-diffusivity-predictor](https://github.com/IskinderA/swollen-polymer-diffusivity-predictor) | 81494d3023e356b3f5b38a49c1850b1c1261bebb | No standard repo licence detected. Separate solute problem, uncertainty/UI reference only. |

Material thumbnails and specimen illustration are cropped from the project team's attached HydroWeave mockups. They are illustrative. Citrine, COMSOL and other reference artwork is excluded. Dataset attribution, licence, adaptations and primary sources are listed in [DATA_SOURCES.md](DATA_SOURCES.md).
