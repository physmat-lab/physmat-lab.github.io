# Why Pseudo-Color Synthetic Data Breaks Robotics Sim-to-Real — 4-Modality Conservation Audit · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_physical_ai_conservation.html
> Summary: How pseudo-color thermal renders and energy-violating diffusion videos break embodied AI and world models, and how PhysMat verifies 6.29M pixels across RGB + calibrated 8-14 um thermal LWIR + spectral chemistry + polarization with 0 physical conservation violations.
← BLOG

· PHYSICAL AI · 2026-12-26

Why Pseudo-Color Synthetic Data Breaks Robotics Sim-to-Real

为什么伪彩仿真数据会让具身智能 Sim-to-Real 翻车？四模态物理守恒审计指南

Perception models trained on uncalibrated RGB-only or heuristic false-color thermal renders hallucinate when deployed on real infrared and polarization sensors.

使用未标定伪彩红外或能量不守恒的视频生成样本训练感知与世界模型，在真实传感器部署时会遭遇灾难性域偏移。

Pixel-Registered 4-Modality Industrial Thermal Valve (585K): Visible RGB (0 KB 4D Analytic Shader) + 8–14 μm Calibrated Thermal LWIR + Spectral Chemistry + Polarization.

1. Four Physical Invariants Every Perception Dataset Must Pass

Polarization Passivity (0 Violations / 6.29M px)

: Every pixel preserves strict physical polarization bounds (DoLP/AoLP) so transparent-object and glare detectors never ingest non-physical artifacts.

8–14 μm Radiometrically Calibrated Thermal LWIR (256K–585K)

: Real LWIR bolometers capture band-limited thermal radiance coupled to true surface temperature and emissivity — never arbitrary rainbow colormaps.

Calibrated 3-Channel Spectral Optical Depth

: Translucent media (tissue, fluids, polymers, jade) maintain physically consistent spectral attenuation and concentration coupling across all views.

White-Furnace Energy Conservation (

≤ 1.000

, 0 NaN/Inf)

: Surfaces never reflect more total energy than they receive, backed by machine-checked FP64 finiteness across all 6.29M pixels.

$0 Free Trial: Audit 50,000 Open Rows Locally or Book a 72-Hour Hybrid Data PoC

0 元免费试一下：先验 50K 开源样本，再启动 72 小时企业数据 PoC

Start with a

$0 Free Trial

(zero cloud compute cost, CC-BY-NC-4.0 non-commercial evaluation): download our 24-scene (96-frame) 4-modality dataset + 50,000-row calibration grid (

6.29M pixels, 0 physical conservation violations across RGB + thermal + spectral + polarization

), test shading in the 1K local browser studio, and run our 2.1 KB MIT

physdata-lint

WASM32 auditor locally before booking a custom B2B pipeline.

支持

0 元免费试一下

（零云端算力损耗，CC-BY-NC-4.0 非商用评估）：直接下载 24 场景（96 帧）4 模态数据集与 50,000 行标定网格（

629 万像素跨四模态物理守恒 0 违背

），在本地运行 2.1 KB MIT

physdata-lint

验真后再预约定制管线。

$0 Free Trial · 50K Parquet ↗

$0 1K Local Browser Studio

Book 72h Hybrid Data PoC ($2,500+)

Run 2.1 KB physdata-lint