# Physically Plausible Jade, Wax, Marble & Foliage Shaders for UE5 & Blender · PhysMat Lab
> Canonical URL: https://physmatlab.com/solutions/jade-wax-foliage-translucent-shaders-ue5.html
> Summary: Move beyond skin-only subsurface hacks with 12 energy-conserving optical presets covering jade, marble, candle wax, milk, snow, and botanical foliage across 5 engines.
Solutions Matrix

返回 20 篇方案矩阵

Real-Time Optics

实时光学 · 0 KB 4D SSS · 英文技术原版

Verified 2026-12-28

12 Optical Presets: Jade, Marble, Wax, Skin & Foliage in 0 KB Analytic SSS

Move beyond skin-only subsurface hacks with 12 energy-conserving optical presets covering jade, marble, candle wax, milk, snow, and botanical foliage across 5 engines.

Optical subsurface scattering studio study (celadon jade, warm alabaster & quartz) verifying white-furnace energy conservation (<= 1.000) across thin contours.

On this page

本页目录

1. Production Bottleneck

1. 生产瓶颈定位

2. Deterministic Approach

2. 确定性工程方案

3. Verified Comparison

3. 量化对比实测

4. Integration Snippet

4. 接入与复现代码

5. Engineering FAQ

5. 常见工程问答

1. The Production Bottleneck

1. 生产环境核心瓶颈

Most built-in game engine SSS profiles are hardcoded for human skin diffusion radii and break down visually on high-albedo jade, marble statues, candle wax, or thin backlit botanical leaves.

2. Deterministic PhysMat Engineering Approach

2. PhysMat 确定性工程解法

PhysMat 4D Analytic SSS parameterizes optical scattering continuously in 4D physical space—shipping 12 verified presets (Human Skin, Imperial Jade, Carrara Marble, Beeswax, Milk, Snow, Botanical Leaf, Quartz, Porcelain, Amber, Soap, Coral) that remain energy-conserving across UE5, Unity, Blender, Vulkan, and WebGL2.

3. Verified Quantitative Comparison

3. 可复现量化对比表

Approach

Footprint

Latency / Speed

Production Tradeoff

Skin-Only SSSS Profiles

Fixed 3-channel profile

Over-glows on jade/marble

Screen-space halos

PhysMat 12 Optical Presets

Continuous 4D optical params

White-furnace <= 1.000

Identical across 5 engines

4. Portable Cross-Engine Preset Schema

JSON · Portable Cross-Engine Preset Schema

Copy

"preset": "imperial_jade",

"mean_free_path_mm": [4.2, 11.8, 5.1],

"anisotropy_g": 0.72,

"ior": 1.66,

"white_furnace_energy": 0.994

Verify Locally First — Or Lock 24h/48h Deterministic Delivery

先在本地零上传验真，再按需解锁生产版或定制交付

Test every claim locally with zero uploads (1K browser studio, 50K open dataset, or 17-tool zero-login MCP). Production licensing ships instantly via Creem USD, Afdian CNY, or Base USDC with a 14-day refund guarantee.

支持先本地零上传验真（1K 光学工坊、50K 开源数据集或 17 路零登录 MCP），商用授权支持 Creem USD、爱发电 CNY 与 Base USDC 0 秒交付，全渠道享 14 天退款保障。

Interactive Preset Studio ($0)

Get All 12 Presets + 5 Engines ($199)

Custom Material Calibration ($1,500)

Send Optics Benchmark Kit →

获取光学实测基准包 →

5. Frequently Asked Engineering Questions

5. 常见工程问题

How many presets are included out of the box?

12 physically calibrated presets plus 18 full 4K reference render plates.

Can we author custom materials for our jewelry or e-commerce brand?

Yes. Adjust parameters live in the WebGL2 Studio or commission custom spectrophotometric calibration via our Enterprise desk.

Are there per-seat royalties on shipped games or films?

Zero royalties. $199 perpetual covers up to 5 seats with full commercial rights.

Related Engineering Guides

延伸工程方案

Real-Time Optics

Fix UE5.9 SSSS Silhouette Bleeding & Free +64 MB 4K VRAM →

Real-Time Optics

UE5.9 4K Subsurface Scattering Benchmark: SSSS vs Random-Walk vs Analytic →

Real-Time Optics

Unity URP & HDRP 0 KB LUT Subsurface Scattering Shader →

Physical AI Data

4-Modality Conservation-Verified Synthetic Sensor Data (RGB + LWIR + Chemical + Stokes) →

Physical AI Data

Fixing LWIR Thermal & Polarization Sim-to-Real Conservation Drift →