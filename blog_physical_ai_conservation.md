# Why Pseudo-Color Synthetic Data Breaks Robotics Sim-to-Real — 4-Modality Conservation Audit · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_physical_ai_conservation.html
> Summary: How pseudo-color thermal renders and energy-violating diffusion videos break embodied AI and world models, and how PhysMat verifies 6.29M pixels across Visible RGB, 8-14 um Planck LWIR, Beer-Lambert chemistry & Stokes polarization with 0 violations.
← BLOG

· PHYSICAL AI · 2026-12-26

Why Pseudo-Color Synthetic Data Breaks Robotics Sim-to-Real

为什么伪彩仿真数据会让具身智能 Sim-to-Real 翻车？四模态物理守恒审计指南

Perception models trained on uncalibrated RGB-only or heuristic false-color thermal renders hallucinate when deployed on real infrared and polarization sensors.

使用未标定伪彩红外或能量不守恒的视频生成样本训练感知与世界模型，在真实传感器部署时会遭遇灾难性域偏移。

Pixel-Registered 4-Modality Industrial Thermal Valve (585K): Visible RGB (4D-SSS) + 8–14 μm Planck LWIR + Beer-Lambert Chemical + Fresnel Stokes Polarization.

1. Four Physical Invariants Every Perception Dataset Must Pass

Stokes Passivity (

Q² + U² + V² ≤ I²

: Any pixel violating Stokes norm creates physically impossible polarization states that poison glare/transparent-object detectors.

8–14 μm Planck Spectral Radiance

: Real LWIR bolometers integrate band-limited blackbody emission scaled by emissivity — never arbitrary rainbow colormaps.

Beer-Lambert Spectral Attenuation

: Translucent media (tissue, fluids, polymers, jade) must obey exponential optical depth decay.

White-Furnace Energy Conservation (

≤ 1.000

, 0 NaN/Inf)

: Surfaces cannot reflect more total energy than they receive.

Audit 50,000 Open Rows Free or Run a 72-Hour Hybrid Data PoC

Download our free 24-scene (96-frame) 4-modality dataset + 50,000-row calibration grid (

6.29M pixels, 0 violations

) and run our 2.1 KB MIT

physdata-lint

WASM32 auditor locally before booking a custom B2B pipeline.

Book 72h Hybrid Data PoC ($2,500+)

Download Free 50K Parquet ↗

Run 2.1 KB physdata-lint