---
pretty_name: PhysData Medical Optical & Endoscopy (Zero-PII HIPAA/GDPR-Safe)
license: cc-by-nc-4.0
task_categories:
  - image-segmentation
  - depth-estimation
  - image-to-image
tags:
  - medical-imaging
  - endoscopy
  - narrow-band-imaging
  - two-flux radiative
  - beer-lambert
  - tissue-optics
  - zero-pii
  - hipaa-safe
  - synthetic-physics
  - surgical-ai
size_categories:
  - n<1K
language:
  - en
  - zh
---

# Vero Optic — Medical Optical & Endoscopy (Zero-PII HIPAA/GDPR-Safe)

![Vero Optic Biophotonics & Quad-Modality Endoscopy Preview](https://physmatlab.com/assets/showcase/quad_bio_4mod.png)

> **10s Demo Loop Slot**: [Watch Analytic Optical Tissue Scattering Loop](https://physmatlab.com/assets/video/optics_magic_split_16x9.mp4) · [Open Interactive 24-Scenario Inspector](https://physmatlab.com/stations/synthdata/medical_optical_endoscopy/)

> **100% Physics-Synthesized Endoscopic Tissue Optics Dataset — Zero Patients, Zero Clinical Records, Zero PII.**

## Overview

Training clinical endoscopy AI models (polyp/early-cancer segmentation, monocular endoscopic depth estimation, NBI-to-WLI domain translation, and surgical navigation) is severely bottlenecked by **HIPAA/GDPR privacy regulations**, hospital IRB approvals, scarce early-stage carcinoma annotations (e.g., JES IPCL Type B2, Paris 0-IIc, NICE Type 3), and the physical impossibility of collecting pixel-exact millimeter depth maps alongside live endoscopy frames.

**PhysData Medical Optical & Endoscopy** eliminates patient privacy liability entirely by generating physically verified multimodal endoscopic optical ground truth from first-principles biophotonics equations.

## Physical & Mathematical Foundation

1. **Beer-Lambert Chromophore Absorption (`400–700 nm`, `5 nm` resolution, 61 spectral bands)**:
   $$\mu_a(\lambda) = f_v \left[ S_{O_2} \mu_{a,\mathrm{HbO_2}}(\lambda) + (1 - S_{O_2})\mu_{a,\mathrm{Hb}}(\lambda) \right] + f_m \mu_{a,\mathrm{mel}}(\lambda) + f_b \mu_{a,\mathrm{bili}}(\lambda) + f_{\mathrm{base}}\mu_{a,\mathrm{base}}(\lambda)$$
   Uses empirical Prahl molar extinction anchors for oxy-hemoglobin ($\mathrm{HbO_2}$, 415nm Soret peak & 542/576nm Q-bands) and deoxy-hemoglobin ($\mathrm{Hb}$, 430nm & 555nm), plus Jacques power-law melanin absorption ($\propto (\lambda/500)^{-3.48}$).

2. **Mie + Rayleigh Biological Tissue Reduced Scattering**:
   $$\mu_s'(\lambda) = a \left[ f_{\mathrm{Ray}} \left(\frac{\lambda}{500}\right)^{-4} + (1 - f_{\mathrm{Ray}})\left(\frac{\lambda}{500}\right)^{-b_{\mathrm{Mie}}} \right]$$

3. **Exact Two-Layer Two-Flux Radiative Diffuse Reflectance with Saunderson Boundary Correction**:
   Models superficial epithelial/mucosal layers over deeper submucosal vascular beds with refractive index mismatch ($n_{\mathrm{mucosa}} = 1.38$), guaranteeing strict physical energy conservation $R(\lambda) \in [0, 1]$ across all wavelengths.

4. **Narrow-Band Imaging (NBI `415 nm` / `540 nm`) Optical Integration**:
   Integrates tissue reflectance against Gaussian optical passbands (`415 nm`, FWHM `30 nm` targeting superficial capillary networks; `540 nm`, FWHM `20 nm` targeting deeper submucosal veins) and maps channels according to clinical NBI display standards.

5. **Exact Coaxial Endoscopic Depth & $1/r^2$ Irradiance Ground Truth**:
   Analytical lumen, haustral fold, bronchial cartilage ring, and lesion SDF relief geometries produce exact millimeter depth maps $z(x,y)$ coupled strictly to coaxial point-source irradiance $E(x,y) = \Phi_0 \cos^\alpha\theta / r^2$.

## 24 Clinical Optical Scenarios Covered

| Domain | Count | Representative Clinical & Optical Scenarios |
|---|---:|---|
| **Upper GI (Esophagus & Stomach)** | 6 | Normal squamous mucosa, Barrett's esophagus island (0-IIb), Early ESCC IPCL Type B2, Antral gastritis, Early gastric adenocarcinoma demarcation (0-IIc), Active peptic ulcer with fibrin |
| **Lower GI (Colon & Rectum)** | 6 | Normal colonic crypts, Hyperplastic polyp (NICE 1), Pedunculated tubular adenoma (NICE 2), Granular LST-G, Deep invasive CRC (NICE 3), Active ulcerative colitis (Mayo 2) |
| **Airway / Bronchoscopy** | 6 | Normal bronchial cartilage rings, Squamous metaplasia, Central bronchial CIS (dotted vessels), Endobronchial hypervascular carcinoid, Chronic bronchitis edema, Bronchial anthracosis pigment |
| **Surgical & Micro-Pathology** | 6 | Laparoscopic hepatic parenchyma, Cholangioscopy CBD stone & bilirubin hyperemia, Cystoscopy papillary urothelial tumor, Vocal fold leukoplakia, Peritoneal micro-metastasis, Microsurgical ischemia-reperfusion $S_{O_2}$ border |

## Independent Verification Guarantees (`verification_receipt.json`)

Every release is audited by `verifier.mjs` (fully independent of `generator.mjs`) enforcing:
- **Spectral Energy Conservation**: `0 <= R(lambda) <= 1` across 100% of spectral bands and tissue classes, with Two-Flux Radiative recomputation residual `< 1e-5`.
- **NBI Physical Monotonicity**: $\mu_a(415\mathrm{nm}) > \mu_a(540\mathrm{nm}) > \mu_a(650\mathrm{nm})$, strict capillary darkening at 415nm, NBI 415nm contrast strictly exceeding 650nm red-channel contrast across all 24 scenes, and strict $\partial R(415)/\partial \mathrm{BVF} < 0$.
- **Inverse-Square Irradiance Law**: Pixel-level $E = \Phi_0 \cos\theta / r^2$ recomputation with Pearson $r > 0.99999$.
- **Zero-PII HIPAA Safe Harbor & GDPR Audit**: Recursive scan confirming `0` PII keys or clinical identifier patterns.

## Reproducibility

```bash
node generator.mjs
node verifier.mjs
```

## Commercial Licensing & Custom Sensor Calibration

This public 24-scene benchmark is released under **CC-BY-NC-4.0** for academic evaluation. Commercial R&D datasets (`$11,500`, `10,000+` aligned 1080p frames with mucus speculars, motion blur, and fisheye calibration) and private endoscope-matched enterprise pipelines (`$39,000`, `100,000+` frames) are available from **PhysMat Lab**.

- **Contact**: `hello@physmatlab.com`
- **Landing & Licensing**: [https://physmatlab.com/stations/synthdata/medical_optical_endoscopy/](https://physmatlab.com/stations/synthdata/medical_optical_endoscopy/)
