---
language:
- en
- zh
license: cc-by-nc-4.0
pretty_name: TactileVLA-Physics-50K — Conservation-Verified Robotic Tactile & Deformable Manipulation Dataset
size_categories:
- 10K<n<100K
task_categories:
- robotics
tags:
- embodied-ai
- vla
- tactile-sensing
- hertz-contact
- coulomb-friction
- xpbd
- deformable-objects
- wrist-wrench
- synthetic-data
- physics-conservation
---

# Vero Touch — TactileVLA-Physics-50K

![Vero Touch TactileVLA-Physics 4-Modality Embodied Benchmark Preview](https://physmatlab.com/assets/hero/hero_physical_ai_4mod.jpg)

> **10s Demo Loop Slot**: [Watch Multi-Modality Physical AI Benchmark Loop](https://physmatlab.com/assets/video/physmat_flagship_launch_16x9.mp4) · [Open Interactive 24-Scene Inspector](https://physmatlab.com/stations/synthdata/robotics_tactile_vla/)

**Physics-Conservation-Verified Synthetic Tactile Arrays, 6-Axis Wrist Wrenches & XPBD Deformable Object Manipulation Data for Humanoid & Dexterous VLA Models.**

> **Free 50K Open Benchmark Magnet (HuggingFace / ModelScope / GitHub)** + **B2B Enterprise Custom Synthetic Data Factory (`$11,900` / `$28,000` / `$48,000`)**  
> Enterprise Custom Order & Evaluation Portal: https://physmatlab.com/stations/synthdata/robotics_tactile_vla/#pricing

---

## 1. Why TactileVLA-Physics Exists

Modern Vision-Language-Action (VLA) models trained solely on RGB teleoperation fail catastrophically on **contact-rich manipulation** — crushing thin glass, dropping wet ceramics, buckling FPC ribbon cables, or failing to seat flexible seals.

Collecting high-resolution tactile force fields alongside calibrated 6-axis wrist F/T wrenches and full 3D deformable mesh states in the real world costs **`$15–$40` per trajectory**. Standard rigid-body simulators violate contact mechanics (interpenetration spikes, non-physical friction jumps, energy blow-ups).

**TactileVLA-Physics** ships deterministic, mathematically verified multi-modal trajectories where **every single frame passes 5 independent conservation gates with zero violations**:

1. **Hertz Elastic Contact Pressure Field (`16×16` Taxel Array)**:
   $$p(r) = p_0 \sqrt{1 - \left(\frac{r}{a}\right)^2}, \quad a = \sqrt{R^* \delta}, \quad F_n = \frac{4}{3} E^* \sqrt{R^*} \delta^{3/2}$$
   Each `1 mm × 1 mm` taxel stores exact cell-averaged surface pressure via singularity-split trigonometric Gauss-Legendre integration, eliminating midpoint discretization drift.
2. **Cattaneo-Mindlin Tangential Shear & Coulomb Friction Cone**:
   $$\|\mathbf{F}_t\|_2 \le \mu F_n, \quad \|\mathbf{q}_{ij}\|_2 \le \mu \bar{p}_{ij}, \quad c = a \left(1 - \frac{\|\mathbf{F}_t\|}{\mu F_n}\right)^{1/3}$$
   Every frame carries physically grounded contact phase labels (`stick`, `incipient_slip`, `macro_slip_limit`) driven by true Cattaneo-Mindlin slip-annulus growth.
3. **6-Axis Wrist Newton-Euler Wrench Equilibrium**:
   $$\sum \mathbf{F} = \mathbf{F}_{\text{wrist}} + \mathbf{F}_L + \mathbf{F}_R + m\mathbf{g} = m\mathbf{a}$$
   $$\boldsymbol{\tau}_{\text{wrist}} + \mathbf{r}_L \times \mathbf{F}_L + \mathbf{r}_R \times \mathbf{F}_R + \mathbf{r}_{\text{com}} \times (m\mathbf{g}) + \boldsymbol{\tau}_{\text{ext}} = I\boldsymbol{\alpha} + \boldsymbol{\omega} \times (I\boldsymbol{\omega})$$
4. **XPBD Deformable Bodies (Cloth / Flexible Cable / Soft Elastomer)**:
   Sub-stepped Extended Position Based Dynamics (`10 substeps × 16 Gauss-Seidel iterations`) tracking exact 3D node positions, velocities, strain energy, Lagrange constraint residuals $C_k(\mathbf{x}) + \alpha_k \lambda_k$, and **strict monotonic total mechanical energy dissipation** ($E(t_n) \le E(t_{n-1})$).
5. **Zero `NaN`/`Inf` & 100% Complete VLA Schema**:
   Includes natural language `vla_prompt`, 7-DoF proprioception, delta end-effector actions, and anti-slip control gain targets.

---

## 2. Independent Verification Benchmark (24 Canonical Sample Pack)

Audited by standalone `verifier.mjs` using independent 10-point quadrature and raw-array recomputation on `sample_24_scenes.ndjson` (SHA-256: `6f8677000d6c634fb7d8bddfd25e783b178f724cbacd06a0951c8ee648b1ebb6`):

| Conservation Audit Gate | Threshold | Observed Worst-Case (576 Frames) | Violations | Status |
| :--- | :---: | :---: | :---: | :---: |
| Hertz Normal Integral Rel. Error | `< 1.0e-4` | `7.7015e-8` | `0` | **PASS** |
| Hertz Per-Taxel Profile Rel. Error | `< 1.0e-4` | `4.8479e-7` | `0` | **PASS** |
| Global Coulomb Cone Excess `||Ft|| - μFn` | `<= 1.0e-6 N` | `0` | `0` | **PASS** |
| Local Per-Taxel Coulomb Excess (147,456 taxels) | `<= 1.0e-3 Pa` | `9.2667e-7 Pa` | `0` | **PASS** |
| 6-Axis Wrist Force Balance Residual | `< 1.0e-4 N` | `8.6603e-9 N` | `0` | **PASS** |
| 6-Axis Wrist Torque Balance Residual | `< 1.0e-4 N·m` | `1.2231e-8 N·m` | `0` | **PASS** |
| XPBD Lagrange Constraint Residual (RMS) | `< 1.0e-4 m` | `4.5054e-8 m` | `0` | **PASS** |
| XPBD Energy Monotonicity `max(E_t - E_{t-1})` | `<= 1.0e-7 J` | `0` | `0` | **PASS** |
| Finite Numeric & Schema Completeness | `0 NaN/Inf` | `0` | `0` | **PASS** |

---

## 3. 24 Canonical Embodied Manipulation Scenarios

| Domain | Included Scenarios (`S01`–`S24`) |
| :--- | :--- |
| **Precision & Anti-Slip Grasp** | `S01` Thin-Wall Glass Cup Pinch · `S06` Wet Ceramic Mug (`μ=0.24`) · `S10` Ripe Strawberry Gentle Pick · `S13` Optical Lens Rim Zero-Slip · `S14` Soft IV Fluid Pouch Carry · `S22` Oiled Chrome Bearing Slip-Arrest (`μ=0.19`) |
| **Cable & Harness Manipulation** | `S02` FPC Ribbon ZIF Insertion · `S07` USB-C Cable Routing · `S11` Automotive Harness Clip Snap-In · `S15` Encoder Micro-Connector Unplug · `S20` Fiber Optic Bend-Safe Routing · `S23` Flex-PCB Conformal Press |
| **Cloth & Film Manipulation** | `S03` Cotton Towel Bi-Manual Fold · `S08` Medical Gauze Flattening · `S12` Microfiber Cloth Flip · `S16` Shirt Collar Tension Alignment · `S18` Battery Tab PET Film Peel · `S21` Garment Zipper Pull |
| **Compliant Assembly & Torque** | `S04` Bottle Cap Unscrew Torque · `S05` Compliant Peg-in-Hole · `S09` Silicone Tube Barb Fitting · `S17` Micro Hex Nut Tightening · `S19` Lab Rubber Stopper Seal · `S24` Shore 40A Silicone Gasket Slot Insert |

---

## 4. Reproduce & Inspect Offline in 2 Commands (Zero Dependencies)

```bash
# 1. Deterministically generate the 24-scene physics-verified sample
node generator.mjs --scenes 24 --out ./sample_24_scenes.ndjson

# 2. Run the independent conservation verifier & emit verification_receipt.json
node verifier.mjs --in ./sample_24_scenes.ndjson --out ./verification_receipt.json

# 3. Open index.html directly in any browser (100% offline, zero upload)
```

---

## 5. Free 50K Benchmark Magnet & B2B Enterprise Custom Tiers

The open-access **50K Benchmark Release** (CC-BY-NC-4.0) is designed for academic validation and pre-procurement auditing on HuggingFace, ModelScope, and GitHub. Teams deploying commercial humanoid robots, dexterous hands, or industrial VLA policies can license full-scale custom factories:

| Tier | Price (USD) | Volume & Scope | Delivery Formats & SLA | Inquiry & Order |
| :--- | :---: | :--- | :--- | :---: |
| **Starter Validation Pack** | **`$11,900`** | `10,000` verified trajectories · custom `16×16` or `32×32` tactile pad · 8 custom tasks | NDJSON / Parquet + SHA-256 Conservation Receipt (5 business days) | [Configure & Order](https://physmatlab.com/stations/synthdata/robotics_tactile_vla/#pricing) |
| **Production VLA Fleet** | **`$28,000`** | `100,000` trajectories · 24+ cloth/cable/elastomer scenes · incipient-slip negative perturbations | RLDS / LeRobot Parquet / HDF5 / NDJSON + Zero-Violation SLA (10 business days) | [Configure & Order](https://physmatlab.com/stations/synthdata/robotics_tactile_vla/#pricing) |
| **Enterprise Custom Factory** | **`$48,000`** | `500,000+` custom trajectories · proprietary hand URDF & sensor calibration · unlimited offline generator buyout | On-premise sterile generator + automated verifier CI + dedicated physics support | [Configure & Order](https://physmatlab.com/stations/synthdata/robotics_tactile_vla/#pricing) |

---

## 6. Citation

```bibtex
@dataset{tactile_vla_physics_2026,
  title   = {TactileVLA-Physics-50K: Conservation-Verified Tactile Arrays, 6-Axis Wrist Wrenches, and XPBD Soft-Body Trajectories for Embodied VLA Models},
  year    = {2026},
  version = {1.0},
  note    = {Deterministic Hertz + Cattaneo-Mindlin + Newton-Euler + XPBD Synthetic Data Factory}
}
```
