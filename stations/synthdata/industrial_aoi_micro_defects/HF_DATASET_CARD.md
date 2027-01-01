---
license: cc-by-nc-4.0
task_categories:
  - image-segmentation
  - object-detection
language:
  - en
  - zh
tags:
  - industrial-aoi
  - defect-detection
  - pcb-inspection
  - semiconductor-wafer
  - lithium-battery
  - laser-welding
  - micro-defects
  - synthetic-data
  - optical-simulation
  - coco-rle
size_categories:
  - n<1K
pretty_name: PhysData Industrial AOI Rare Micro-Defects
configs:
  - config_name: default
    data_files:
      - split: train
        path: dataset/scenes.ndjson
---

# Vero Defect — Industrial AOI Rare Micro-Defects

![Vero Defect Industrial AOI Rare Micro-Defects Optical Preview](https://physmatlab.com/assets/hero/hero_exactsynth_wafer.jpg)

> **10s Demo Loop Slot**: [Watch Wafer & Optical Inspection Loop](https://physmatlab.com/assets/cinema_clips/exactsynth_wafer.mp4) · [Open Interactive 24-Defect Microscope](https://physmatlab.com/stations/synthdata/industrial_aoi_micro_defects/)

**1-in-a-million rare factory micro-defect optical imagery with 100% pixel-exact binary masks (COCO RLE + boundary polygons) and calibrated micron metrology.**

In high-yield semiconductor fabs, SMT electronics assembly, EV lithium-battery electrode lines, and precision laser welding, critical yield-killing micro-defects occur at roughly **1 per 700,000 to 3,100,000 units**. Collecting real-line positive samples takes months and manual pixel-level mask annotation introduces severe boundary drift.

This dataset synthesizes **24 balanced rare factory defect scenarios** (6 PCB/SMT + 6 Semiconductor Wafer + 6 Lithium Battery + 6 Precision Laser Weld) using coupled 3D micro-topography height fields and physical AOI illumination optics, verified independently with **24/24 PASS, 0 empty masks, 0 out-of-bounds errors, and 0 violations**.

---

## 1. Physical Optical Imaging & Metrology Guarantees

1. **Four Physical AOI Illumination Architectures**:
   - `coaxial_brightfield` (0°): Specular mirror-flat surfaces appear bright; pits, voids, and micro-cracks deflect rays away from the objective lens; exposed flat Cu foil at coating pinhole bottoms reflects strongly.
   - `low_angle_ring_darkfield` (15°–22°): Flat silicon wafers and rolled foils remain dark; nano-scratches, particles, tin whiskers, foil slitting burrs, and solidification cracks scatter brightly into the aperture.
   - `high_angle_ring` (50°–58°): Balanced brightfield specular + oblique slope relief for solder balls, BGA micro-cracks, coating streaks, and laser weld keyholes.
   - `dome_diffuse` (45°–48°): Glare-free hemispherical illumination highlighting matte cold-solder joints, ceramic separator punctures, and TBC thermal spallation pits.

2. **100% Pixel-Exact Coupled Binary Masks (Zero Sub-Pixel Drift)**:
   - Every 256×256 8-bit grayscale image and binary mask is solved jointly from the exact parametric defect equation.
   - Encoded losslessly as row-major COCO-compatible RLE (`sum(counts) === 65,536`) plus exact Moore-neighbor boundary polygons (`px` and calibrated `µm` coordinates).

3. **Exact Physical Micron Metrology Conservation**:
   $$A_{\mu\text{m}^2} = A_{\text{px}} \cdot p^2, \qquad d_{\text{eq}} = 2 \sqrt{\frac{A_{\mu\text{m}^2}}{\pi}}$$
   - Verified maximum area relative error: **`1.892e-16`** (IEEE-754 machine precision).
   - Independently recomputed optical SNR from decoded 8-bit image & decoded RLE mask: **`13.964 dB` to `36.380 dB`** (maximum recomputation residual **`4.72e-7 dB`**).

---

## 2. Dataset Summary & Verification Receipt

| Metric | Verified Value |
| :--- | :--- |
| Total Scenarios | **24** (strictly balanced: `6 PCB/SMT`, `6 Wafer`, `6 Battery`, `6 Weld`) |
| Image Resolution | `256 × 256` 8-bit calibrated optical grayscale |
| Calibrated Pixel Pitch | `0.4 µm/px` to `5.0 µm/px` |
| Audit Status | **24/24 PASS · `violations: 0` · `nan_count: 0`** |
| Empty Masks / OOB Errors | **`0` empty masks / `0` out-of-bounds** |
| Max Area Conservation Relative Error | `1.892e-16` |
| Measured Optical SNR Range | `13.964 – 36.380 dB` (max residual `4.72e-7 dB`) |
| Dataset SHA-256 (`dataset/scenes.ndjson`) | `4851c5f7449ef47ecc4e8f767337e60528f80d0c7c1e1cea1351cea9c2416a2c` |

---

## 3. 24-Scenario Factory Defect Matrix

| ID | Domain | Defect Class | Rarity | Illumination | Pitch (µm/px) |
| :--- | :--- | :--- | :--- | :--- | ---: |
| `AOI-01` | PCB / SMT | `cold_solder_joint` | 1 / 850,000 joints | `dome_diffuse` | 2.5 |
| `AOI-02` | PCB / SMT | `micro_solder_ball` | 1 / 1,200,000 pcs | `high_angle_ring` | 2.0 |
| `AOI-03` | PCB / SMT | `bga_micro_crack` | 1 / 1,600,000 balls | `high_angle_ring` | 1.8 |
| `AOI-04` | PCB / SMT | `enig_black_pad_pit` | 1 / 950,000 pads | `coaxial_brightfield` | 1.5 |
| `AOI-05` | PCB / SMT | `tin_whisker_bridge` | 1 / 2,400,000 pins | `low_angle_ring_darkfield` | 1.2 |
| `AOI-06` | PCB / SMT | `solder_mask_pinhole` | 1 / 720,000 boards | `high_angle_ring` | 2.2 |
| `AOI-07` | Semiconductor Wafer | `cmp_micro_scratch` | 1 / 1,800,000 dies | `low_angle_ring_darkfield` | 0.5 |
| `AOI-08` | Semiconductor Wafer | `photoresist_particle` | 1 / 2,100,000 dies | `low_angle_ring_darkfield` | 0.4 |
| `AOI-09` | Semiconductor Wafer | `wafer_edge_chipping` | 1 / 1,100,000 dies | `coaxial_brightfield` | 0.8 |
| `AOI-10` | Semiconductor Wafer | `cu_damascene_void` | 1 / 1,500,000 vias | `coaxial_brightfield` | 0.45 |
| `AOI-11` | Semiconductor Wafer | `epi_stacking_fault` | 1 / 1,900,000 dies | `low_angle_ring_darkfield` | 0.6 |
| `AOI-12` | Semiconductor Wafer | `wirebond_heel_crack` | 1 / 2,600,000 bonds | `high_angle_ring` | 0.75 |
| `AOI-13` | Lithium Battery | `cathode_slitting_burr` | 1 / 1,400,000 m | `low_angle_ring_darkfield` | 2.0 |
| `AOI-14` | Lithium Battery | `anode_coating_pinhole` | 1 / 920,000 cells | `coaxial_brightfield` | 3.0 |
| `AOI-15` | Lithium Battery | `die_slot_coating_streak` | 1 / 1,050,000 m | `high_angle_ring` | 3.5 |
| `AOI-16` | Lithium Battery | `separator_micro_puncture` | 1 / 2,200,000 m² | `dome_diffuse` | 1.6 |
| `AOI-17` | Lithium Battery | `tab_weld_spatter` | 1 / 1,350,000 tabs | `coaxial_brightfield` | 2.8 |
| `AOI-18` | Lithium Battery | `foil_micro_crease` | 1 / 1,150,000 m | `low_angle_ring_darkfield` | 2.4 |
| `AOI-19` | Precision Weld | `laser_weld_porosity` | 1 / 980,000 welds | `high_angle_ring` | 4.0 |
| `AOI-20` | Precision Weld | `haz_solidification_crack` | 1 / 1,750,000 welds | `low_angle_ring_darkfield` | 3.2 |
| `AOI-21` | Precision Weld | `lack_of_fusion_slit` | 1 / 1,450,000 seams | `coaxial_brightfield` | 3.6 |
| `AOI-22` | Precision Weld | `hermetic_seal_pinhole` | 1 / 3,100,000 lids | `coaxial_brightfield` | 2.0 |
| `AOI-23` | Precision Weld | `tbc_spallation_pit` | 1 / 1,650,000 blades | `dome_diffuse` | 5.0 |
| `AOI-24` | Precision Weld | `bearing_raceway_spalling` | 1 / 2,050,000 races | `low_angle_ring_darkfield` | 2.5 |

---

## 4. Local Reproduction & Independent Audit

Requires Node.js >= 18 (zero external packages):

```bash
node generator.mjs
node verifier.mjs
```

Open `index.html` directly in any modern browser to launch the interactive AOI microscope workstation (1×/2×/4× pixel zoom, raw vs mask overlay, exact polygon contours, calibrated micron scale bar, centerline optical intensity profile, and one-click PNG / Mask / COCO-RLE JSON export).

---

## 5. Licensing & B2B Factory-Line Commissioning

- **Open 24-Defect Benchmark**: `CC-BY-NC-4.0` (free for research and evaluation).
- **Single-Line Rare Defect Pack (`$8,900`)**: 2,000 1K/2K optical images calibrated to your AOI lens pitch and LED ring angles, delivered in 48 hours with YOLO-Seg / Mask2Former / COCO-RLE annotations and commercial rights.
- **Enterprise Air-Gapped AOI Factory (`$29,000`)**: Perpetual on-prem deployment (zero factory data leaves cleanroom), 4K multi-lighting synthesis, golden-sample background blending, and IATF 16949 metrology audit receipts.
- Commercial inquiries: [https://physmatlab.com/stations/synthdata/industrial_aoi_micro_defects/](https://physmatlab.com/stations/synthdata/industrial_aoi_micro_defects/) · [https://physmatlab.com/enterprise.html](https://physmatlab.com/enterprise.html)
