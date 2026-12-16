"""Two-sided convection on a symmetric plane wall. SI internally, Celsius and minutes in UI."""
from dataclasses import asdict, dataclass
from functools import lru_cache
import math

import numpy as np
from scipy.linalg import eigh_tridiagonal
from scipy.optimize import brentq

VERSION = "1.0"
# Constant reference properties. Source temperatures are retained in the export.
MATERIALS = {
    "glass": dict(label="Borosilicate glass", rho=2230, k=1.2, cp=830,
                  reference="SCHOTT BOROFLOAT 33. Density at 25 °C, conductivity at 90 °C, heat capacity over 20–100 °C.",
                  url="https://www.schott.com/en-us/products/borofloat/technical-details"),
    "steel": dict(label="Stainless steel 304", rho=7900, k=15., cp=475,
                  reference="Alleima SANMAC 304/304L. Reference properties at 20 °C.",
                  url="https://www.alleima.com/contentassets/4cbc883cc079401e8379e4764c662077/datasheet-sanmac-304304l-en-v2025-05-09-0637-version-1.pdf/download"),
    "aluminium": dict(label="Aluminium 6061-T6", rho=2700, k=167., cp=896,
                      reference="Kaiser 6061 sheet. Density and conductivity at 20 °C, heat capacity converted from 0.214 Btu/lb °F at 100 °C.",
                      url="https://online.kaiseraluminum.com/depot/PublicProductInformation/Document/1015/Kaiser_Aluminum_6061_Sheet_Coil_and_Plate.pdf"),
}
COOLING = {"still": 10., "forced": 50.}
HEATING = 50.


@dataclass(frozen=True)
class ThermalScenario:
    material: str = "glass"
    thickness_mm: float = 20
    initial_c: float = 25
    target_c: float = 100
    ramp_min: int = 10
    hold_min: int = 30
    ambient_c: float = 25
    cool_min: int = 180
    cooling: str = "still"
    name: str = "Thermal cycle"

    def __post_init__(self):
        if self.material not in MATERIALS or self.cooling not in COOLING:
            raise ValueError("Choose a material and cooling environment.")
        if not isinstance(self.name, str) or not self.name.strip() or len(self.name) > 100:
            raise ValueError("Use a run name with 1–100 characters.")
        if not 1 <= self.thickness_mm <= 25:
            raise ValueError("Thickness must be between 1 and 25 mm.")
        if not (20 <= self.initial_c <= 95 and 20 <= self.ambient_c <= 95 and
                max(self.initial_c, self.ambient_c) + 5 < self.target_c <= 100):
            raise ValueError("Use 20–100 °C and a chamber target more than 5 °C above both starting and ambient temperatures.")
        for v, limit in [(self.ramp_min, 120), (self.hold_min, 240), (self.cool_min, 480)]:
            if not 1 <= v <= limit or v != int(v):
                raise ValueError("Use whole minutes. Ramp 1–120, hold 1–240, cooling 1–480.")

    @classmethod
    def from_form(cls, values):
        args = asdict(cls())
        for key, default in args.items():
            if key in values:
                args[key] = values[key] if isinstance(default, str) else float(values[key])
        return cls(**args)


def stage(start, material, thickness_mm, h, air_start, air_end, seconds, dt=1.):
    """Backward Euler in the eigenbasis. Cells run from the symmetry plane to one face."""
    n = len(start)
    dx = thickness_mm / (2000 * n)
    k = material["k"]
    capacity = material["rho"] * material["cp"] * dx
    # Half a boundary cell and the air film act as resistances in series.
    conductance = 1 / (1/h + dx/(2*k))
    rate = k / (capacity*dx)
    diag = np.full(n, 2*rate)
    diag[0], diag[-1] = rate, rate+conductance/capacity
    lam, vectors = eigh_tridiagonal(diag, np.full(n-1, -rate))
    steps = int(round(seconds/dt))
    t = np.arange(1, steps+1)*dt
    slope = (air_end-air_start)/seconds
    air = air_start + slope*t
    # For a linear air ramp the offset -slope/lambda is a particular solution.
    offset = slope*vectors.sum(axis=0)/lam
    powers = np.exp(-np.outer(t/dt, np.log1p(dt*lam)))
    cells = air[:, None] + (powers*((start-air_start) @ vectors + offset)-offset) @ vectors.T
    flux = conductance*(air-cells[:, -1])
    surface = air-flux/h
    stored = capacity*(cells.sum(axis=1)-np.sum(start))
    return cells, surface, air, stored-np.cumsum(flux)*dt


def crossing(values, threshold, above, dt):
    reached = np.flatnonzero(values >= threshold if above else values <= threshold)
    if not reached.size:
        return None
    i = int(reached[0])
    if i == 0:
        return 0.
    weight = (threshold-values[i-1])/(values[i]-values[i-1])
    return float((i-1+weight)*dt/60)


def simulate(sc, cells=64, dt=1., full=False):
    if cells < 4 or cells % 2 or dt <= 0 or 60 % dt:
        raise ValueError("Use an even cell count and a time step dividing one minute.")
    m = MATERIALS[sc.material]
    h = COOLING[sc.cooling]
    durations = [sc.ramp_min, sc.hold_min, sc.cool_min]
    segments = [(HEATING, sc.initial_c, sc.target_c), (HEATING, sc.target_c, sc.target_c),
                (h, sc.ambient_c, sc.ambient_c)]
    state = np.full(cells//2, float(sc.initial_c))
    profiles, faces, gases, lumped = [state[None, :]], [[sc.initial_c]], [[sc.initial_c]], [[sc.initial_c]]
    capacity = m["rho"]*m["cp"]*sc.thickness_mm/2000
    balance = 0.
    for minutes, (film, a, b) in zip(durations, segments):
        seconds = minutes*60
        field, face, air, residual = stage(state, m, sc.thickness_mm, film, a, b, seconds, dt)
        profiles.append(field)
        faces.append(face)
        gases.append(air)
        state = field[-1]
        balance = max(balance, float(np.max(np.abs(residual)))/capacity)
        tau = capacity/film
        lag = (b-a)/seconds*tau
        t = np.arange(1, len(air)+1)*dt
        lumped.append(air-lag+(lumped[-1][-1]-a+lag)*np.exp(-t/tau))
    field = np.vstack(profiles)
    face, gas, uniform = map(np.concatenate, (faces, gases, lumped))
    core = field[:, 0]
    if (not np.isfinite(field).all() or field.min() < min(sc.initial_c, sc.ambient_c)-1e-6
            or field.max() > sc.target_c+1e-6 or not math.isfinite(balance) or balance > 1e-4):
        raise ValueError("Thermal conservation or temperature bounds failed.")
    ramp, switch, end = (np.cumsum(durations)*60/dt).astype(int)
    if core[switch] < sc.ambient_c:
        raise ValueError("Core below cooling air at transfer. Increase the hold or lower the cooling temperature.")
    t = np.arange(end+1)*dt/60
    # Metrics use every solver step, including the final hold reading before transfer.
    delta = np.abs(face-core)
    alpha = m["k"]/(m["rho"]*m["cp"])
    metrics = {
        "alpha_m2_s": alpha, "bi_heating": HEATING*sc.thickness_mm/(2000*m["k"]),
        "bi_cooling": h*sc.thickness_mm/(2000*m["k"]),
        "heat_to_5_min": crossing(core[:switch+1], sc.target_c-5, True, dt),
        "cool_to_5_min": crossing(core[switch:], sc.ambient_c+5, False, dt),
        "transfer_core_c": float(core[switch]), "end_core_c": float(core[-1]),
        "max_gap_c": float(delta.max()), "gap_time_min": float(t[delta.argmax()]),
        "mean_heating_c_min": float((core[switch]-core[0])/t[switch]),
        "mean_cooling_c_min": float((core[-1]-core[switch])/sc.cool_min),
        "lumped_max_error_c": float(np.max(np.abs(core-uniform))),
        "energy_residual_k": balance,
    }
    # Retain extrema, stage boundaries and denser samples just after air transfer.
    sample = np.arange(end+1) if full else np.unique(np.r_[
        np.linspace(0, ramp, 61), np.linspace(ramp, switch, 61), np.linspace(switch, end, 181),
        switch+np.geomspace(1, end-switch, 60), delta.argmax(), core.argmax(), switch+1
    ].round().astype(int))
    half = field[sample]
    return dict(version=VERSION, cells=cells, dt_s=dt, properties=m, heating_h=HEATING, cooling_h=h,
                metrics=metrics, times=t[sample].tolist(), core=core[sample].tolist(),
                surface=face[sample].tolist(), air=gas[sample].tolist(), lumped=uniform[sample].tolist(),
                depth_mm=((np.arange(cells)+.5)*sc.thickness_mm/cells).tolist(),
                profile=np.hstack((half[:, ::-1], half)).tolist())


@lru_cache(maxsize=8)
def solve_cycle(sc):
    return simulate(sc)


def wall_reference(biot, fourier, position):
    """Independent series for a uniform step, position measured from the centre / half-width."""
    roots = np.array([brentq(lambda x: x*np.tan(x)-biot, j*np.pi, (j+.5)*np.pi-1e-9)
                      for j in range(100)])
    weights = 4*np.sin(roots)/(2*roots+np.sin(2*roots))
    return np.exp(-np.outer(fourier, roots**2)) @ (weights*np.cos(roots*position))
