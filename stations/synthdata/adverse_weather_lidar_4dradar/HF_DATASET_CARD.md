---
license: cc-by-nc-4.0
task_categories:
  - object-detection
  - robotics
language:
  - en
  - zh
tags:
  - autonomous-driving
  - lidar
  - 4d-radar
  - mmwave-radar
  - adverse-weather
  - low-altitude-uav
  - evtol
  - synthetic-data
  - physical-ai
  - beer-lambert
  - doppler-conservation
size_categories:
  - n<1K
pretty_name: PhysData Adverse-Weather LiDAR + 4D mmWave Radar
configs:
  - config_name: default
    data_files:
      - split: train
        path: dataset/scenes.ndjson
---

# Vero Radar — Adverse-Weather LiDAR + 4D mmWave Radar

![Vero Radar Adverse-Weather LiDAR & 4D mmWave Radar Preview](https://physmatlab.com/stations/assets/station2_synthdata_hero.jpg)

> **10s Demo Loop Slot**: [Watch Multi-Modality Physics Benchmark Loop](https://physmatlab.com/assets/video/physmat_flagship_launch_16x9.mp4) · [Open Interactive 24-Scene Inspector](https://physmatlab.com/stations/synthdata/adverse_weather_lidar_4dradar/)

**Conservation-verified multi-sensor synthetic dataset for Autonomous Driving (SAE Level 2–4) and Low-Altitude UAV / eVTOL perception under extreme weather.**

Real-world adverse weather (cloudbursts, dense radiation/advection fog, low-sun wet-asphalt glare, whiteout blizzards, haboob sandstorms, wildfire smoke, and offshore sea spray) is both dangerous and prohibitively expensive to collect with pixel-accurate 3D annotations. Naive synthetic point-cloud dropout breaks radiative physics and creates cross-modal inconsistencies between 905 nm LiDAR and 77 GHz 4D mmWave Radar.

This dataset enforces exact analytical physics across all **24 synchronized scenarios** (14 Autonomous Driving + 10 Low-Altitude UAV/eVTOL), verified frame-by-frame by an independent zero-dependency auditor (`verifier.mjs`) with **24/24 PASS and 0 conservation violations**.

---

## 1. Enforced Physical Conservation Laws

1. **Two-Way Beer-Lambert Atmospheric Attenuation (905 nm LiDAR)**:
   $$P_{\text{rx}}(R) = \frac{P_{\text{tx}} \cdot \rho_{\text{eff}} \cdot \exp(-2 \alpha R)}{R^2}$$
   - Every LiDAR target return, terrain return, and reference attenuation curve obeys exact monotonic two-way extinction $\tau(R) = \exp(-2 \alpha R)$ relative to the clear-sky baseline ($\alpha_{\text{clear}} = 0.00025\ \text{m}^{-1}$).
   - Verified maximum relative residual across all 5,455 points & 288 curve samples: **`1.825e-11`** (`< 1e-6` threshold), **100% strict monotonicity**.

2. **Mie Volumetric Scattering Rain / Fog / Snow / Dust Clutter**:
   - Near-to-mid-range airborne clutter (`1,441` Mie scatter returns across 24 scenes) sampled from exponential range extinction and cross-section proportional to $\alpha$, explicitly isolated (`is_mie_clutter: true`, `object_id: null`) so 3D ground-truth boxes remain uncontaminated.

3. **77 GHz 4D mmWave Radar Radial Doppler Velocity Conservation**:
   $$v_r = \mathbf{v}_{\text{rel},R} \cdot \hat{\mathbf{r}}, \qquad \hat{\mathbf{r}} = \frac{\mathbf{p}_R}{\|\mathbf{p}_R\|_2}, \qquad \mathbf{v}_{\text{rel},R} = R_{R \leftarrow L}(\mathbf{v}_{\text{obj},L} - \mathbf{v}_{\text{ego},L})$$
   - Verified maximum radial Doppler residual across all 1,194 4D radar points and 75 3D boxes: **`1.192e-9 m/s`** (`< 1e-5 m/s` threshold).

4. **Exact $SO(3)$ Rigid-Body Cross-Modal Extrinsic Consistency**:
   $$\mathbf{p}_R = R_{R \leftarrow L} \mathbf{p}_L + \mathbf{t}_{R \leftarrow L}, \qquad R^T R = I, \qquad \det(R) = +1$$
   - Verified maximum forward/inverse Euclidean transform error: **`4.011e-9 m`** (`< 1e-6 m` threshold), **0 NaN / Inf**.

---

## 2. Dataset Summary & Verification Metrics

| Metric | Verified Value |
| :--- | :--- |
| Total Scenarios | **24** (14 Autonomous Driving + 10 Low-Altitude UAV/eVTOL) |
| Total Synchronized LiDAR Points | **5,455** (incl. **1,441** Mie clutter points) |
| Total 4D mmWave Radar Points | **1,194** |
| Synchronized 3D Ground-Truth Boxes | **75** (dual-frame LiDAR + Radar centers & exact Doppler) |
| Audit Status | **24/24 PASS · `violations: 0` · `nan_count: 0`** |
| Max Beer-Lambert Relative Error | `1.825e-11` (Monotonicity: `100%`) |
| Max 4D Radial Doppler Residual | `1.192e-9 m/s` |
| Max LiDAR ↔ Radar Extrinsic Error | `4.011e-9 m` |
| Dataset SHA-256 (`dataset/scenes.ndjson`) | `827baef9b9dafc968c319beb7ca228a5c8df816b8a0b373b0485d1f1b029ac71` |

---

## 3. 24-Scenario Matrix

| ID | Domain | Weather | Rain (mm/h) | Vis (m) | $\alpha$ ($\text{m}^{-1}$) | Scenario |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| `AW-01` | Autonomous Driving | `heavy_rain` | 65 | 140 | 0.0245 | Highway Cloudburst Cut-In |
| `AW-02` | Autonomous Driving | `dense_fog` | 0 | 35 | 0.0856 | Radiation Dense Fog Highway Pileup |
| `AW-03` | Autonomous Driving | `solar_glare` | 6 | 380 | 0.0082 | Low-Sun Wet Asphalt Specular Glare + Ghosting |
| `AW-04` | Autonomous Driving | `blizzard` | 28 | 55 | 0.0545 | Whiteout Blizzard Crosswalk Occlusion |
| `AW-05` | Autonomous Driving | `monsoon_spray` | 95 | 80 | 0.0385 | Monsoon Truck Wake Spray Plume |
| `AW-06` | Autonomous Driving | `sandstorm` | 0 | 65 | 0.0462 | Haboob Desert Dust Wall Unprotected Left Turn |
| `AW-07` | Autonomous Driving | `night_rain_glare` | 48 | 120 | 0.0218 | Night Downpour LED Headlight Blooming Intersection |
| `AW-08` | Autonomous Driving | `tunnel_portal_glare` | 22 | 180 | 0.0154 | Wet Tunnel Exit Whiteout + Sudden Stop |
| `AW-09` | Autonomous Driving | `freezing_sleet` | 34 | 95 | 0.0315 | Freezing Rain & Sleet Mountain Switchback |
| `AW-10` | Autonomous Driving | `sea_fog` | 4 | 42 | 0.0714 | Coastal Advection Sea Fog Port AGV Yard |
| `AW-11` | Autonomous Driving | `exhaust_steam_fog` | 0 | 48 | 0.0625 | Sub-Zero Exhaust Plume Ghost Object Filtering |
| `AW-12` | Autonomous Driving | `wildfire_smoke` | 0 | 38 | 0.0789 | Wildfire Smoke Plume Emergency Evacuation |
| `AW-13` | Autonomous Driving | `hailstorm` | 80 | 105 | 0.0295 | Severe Hailstorm Urban Construction Detour |
| `AW-14` | Autonomous Driving | `heavy_rain_mine` | 72 | 88 | 0.0342 | Open-Pit Rain & Mud Mist Autonomous Haul Truck |
| `AW-15` | Low-Altitude UAV | `uav_fog_powerline` | 0 | 45 | 0.0668 | Dense Fog 220 kV Powerline Inspection |
| `AW-16` | Low-Altitude UAV | `uav_storm_vertiport` | 58 | 130 | 0.0231 | eVTOL Heavy Rain Vertiport Final Approach |
| `AW-17` | Low-Altitude UAV | `uav_canyon_squall` | 44 | 155 | 0.0196 | Urban Canyon Rain Squall Delivery Drone Corridor |
| `AW-18` | Low-Altitude UAV | `uav_sea_spray` | 36 | 110 | 0.0274 | Offshore Wind Turbine Sea-Spray Pad Approach |
| `AW-19` | Low-Altitude UAV | `uav_sunset_glare` | 0 | 420 | 0.0068 | Sunset Horizon Glare Anti-Drone Intercept |
| `AW-20` | Low-Altitude UAV | `uav_mountain_snow` | 32 | 50 | 0.0598 | Alpine Blizzard Search-and-Rescue UAV Valley Flight |
| `AW-21` | Low-Altitude UAV | `uav_night_downpour` | 62 | 115 | 0.0256 | Night Monsoon Bridge Deck Autonomous Inspection |
| `AW-22` | Low-Altitude UAV | `uav_industrial_steam` | 12 | 32 | 0.0935 | Petrochemical Cooling Tower Steam Plume Fly-Through |
| `AW-23` | Low-Altitude UAV | `uav_agri_dust` | 18 | 60 | 0.0498 | Agricultural Crop-Dusting Spray Mist Terrain Following |
| `AW-24` | Low-Altitude UAV | `uav_typhoon_coastal` | 88 | 72 | 0.0368 | Typhoon Outer-Band Coastal Medical Airlift |

---

## 4. Local Reproduction & Independent Audit

Requires Node.js >= 18 (zero external packages):

```bash
node generator.mjs
node verifier.mjs
```

Open `index.html` directly in any modern browser to inspect all 24 scenes interactively (BEV LiDAR point cloud, Mie clutter overlay, 4D radar Doppler velocity vectors, Beer-Lambert attenuation curves, and one-click JSON/CSV/NDJSON export).

---

## 5. Licensing & Commercial B2B Commissioning

- **Open 24-Scene Benchmark**: `CC-BY-NC-4.0` (free for research, evaluation, and non-commercial benchmarking).
- **Custom 48h Sensor-Matched PoC Pack (`$7,500`)**: 1,000 dense synchronized frames calibrated to your vehicle/UAV LiDAR beam pattern and 77 GHz radar extrinsics, with KITTI / nuScenes exporters and full commercial rights.
- **Enterprise Air-Gapped Factory (`$24,000`)**: 50,000+ temporal multi-weather frames, on-prem generator, automated CI conservation verifier, and NDA / SOTIF documentation.
- Commercial inquiries: [https://physmatlab.com/stations/synthdata/adverse_weather_lidar_4dradar/](https://physmatlab.com/stations/synthdata/adverse_weather_lidar_4dradar/) · [https://physmatlab.com/enterprise.html](https://physmatlab.com/enterprise.html)
