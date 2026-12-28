# Eliminating UE5.9's +64 MB SSSS Pass with 0 KB LUT 4D Analytic SSS · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_ue5_0kb_sss.html
> Summary: Reproducible RTX 4090 4K ProfileGPU teardown showing how 0 KB LUT closed-form 4D Analytic SSS removes Unreal Engine 5.9's +64 MB SSSS render target and 1.73 ms pass while hitting 55.9 FPS @ 4K, 9.39x PBRT-v4, and 1.46x Blender Cycles.
Engineering Journal

返回工程专栏

Real-Time Optics

实时图形学与光学

2026-12-28

8 min read

8 分钟深度拆解

Zero-VRAM Subsurface Scattering at 4K.

零显存开销的 4K 实时次表面散射。

Replacing Unreal Engine 5.9's +64 MB screen-space blur pass with a closed-form 4D analytical basepass node—backed by 122-frame RTX 4090 ProfileGPU telemetry and PBRT-v4 parity proofs.

用闭式 4D 解析 Basepass 节点取代 UE5.9 的 +64 MB 屏幕空间后处理模糊：公开 122 帧 RTX 4090 ProfileGPU 实测、PBRT-v4 跨引擎等精度对照与完整工程边界。

0.00 ms

SSSS Post-Process Cost

SSSS 后处理开销

55.9 FPS

UE5.9 Steady @ 4K

UE5.9 4K 稳态帧率

0 KB LUT

Saves +64 MB 4K RT

节省 +64 MB 4K 显存

9.39×

PBRT-v4 Equal-RMSE

PBRT-v4 等精度加速

Editorial optical material cover (celadon jade, warm alabaster, smoked quartz subsurface light transport). Scroll to Section 2 for the interactive UE5.9 4K ProfileGPU before/after comparator.

专栏光学材质封面示意（青玉、雪花石膏与烟晶次表面散射传输）。向下滚动至第 2 节可交互拖动查验真实 UE5.9 4K 实测对照。

Contents

文章目录

1. Why SSSS Hits a 4K Wall

1. 为何 SSSS 在 4K 撞墙

2. UE5.9 4K ProfileGPU Data

2. UE5.9 4K 原始实测数据

3. PBRT-v4 & Cycles Parity

3. PBRT-v4 与 Cycles 跨引擎对照

4. Material Graph Integration

4. 引擎接入接口与验证步骤

5. Honest Scope & Caveats

5. 诚实边界与适用限制

1. Why Screen-Space Subsurface Scattering Hits a Wall at 4K

1. 为什么传统屏幕空间次表面散射在 4K 分辨率下会撞墙？

Most real-time game and digital-human pipelines rely on Unreal Engine's separable Screen-Space Subsurface Scattering (SSSS) pass. At 1080p the trade-off looks acceptable, but at native

3840×2160

every additional full-resolution render target carries a steep memory and bandwidth tax. On our RTX 4090 Laptop 16 GB test rig, enabling the standard Subsurface Profile adds

+64 MB of 4K render-target VRAM

and executes a

1.73 ms fullscreen diffusion pass

every frame.

大多数实时游戏与数字人管线默认依赖 Unreal Engine 的可分离屏幕空间次表面散射（SSSS）。在 1080p 下这套权衡尚可接受，但一旦切到原生

3840×2160

，每增加一张全分辨率 Render Target 都会带来显著的显存与带宽开销。在 RTX 4090 Laptop 16 GB 实测平台上，开启官方 Subsurface Profile 会额外占用

+64 MB 4K 显存

，并每帧消耗

1.73 ms 全屏扩散后处理时间

More importantly for lookdev directors, screen-space blurring operates strictly in 2D image coordinates rather than true 3D optical thickness. Around thin backlit ears, nostrils, fingers, and translucent foliage, depth discontinuities bleed across silhouettes while washing out high-frequency normal-map pores. Switching to 64-spp real-time Random-Walk resolves geometry fidelity, yet drives the basepass to

7.43 ms

and drags 4K frame rates down to

44.1 FPS (37.1 FPS 1% low)

对美术总监更棘手的是视觉伪影：屏幕空间模糊只在二维像素平面卷积，无法感知真实三维几何厚度。在逆光耳廓、鼻翼、指尖与薄叶片边缘，深度不连续区域会产生明显亮边溢色，并把精细法线毛孔抹平。如果改用 64-spp 实时路径追踪 Random-Walk，画质虽有改善，但 Basepass 直接暴涨到

7.43 ms

，4K 帧率跌至

44.1 FPS（1% Low 仅 37.1 FPS）

Key Architectural Shift

核心架构转换

Instead of storing 52 KB–64 MB lookup tables or blurring pixels in post-processing, PhysMat evaluates a closed-form 4D analytical transport kernel directly in basepass ALU registers. That removes the fullscreen diffusion buffer entirely while preserving white-furnace energy conservation (

≤ 1.000

).

与其为每种材质烘焙 52 KB–64 MB 的查表贴图（LUT）或在后处理阶段模糊屏幕像素，PhysMat 直接在 Basepass 的 ALU 寄存器内评估闭式 4D 解析传输核：完全省去全屏扩散缓冲，同时严格满足白炉能量守恒（

≤ 1.000

）。

PIPELINE COMPARISON · 4K FRAME BUDGET

管线架构图 · 4K 单帧显存与耗时对照

-64 MB RT · -1.73 MS PASS

2. Reproducible UE5.9 4K ProfileGPU Measurements (122 Steady Frames)

2. 可复现 UE5.9 4K ProfileGPU 实测表（122 帧稳态采集）

All four modes below were captured on the identical camera, lighting rig, skin mesh, and 3840×2160 resolution after thermal warmup, averaging 122 steady frames via Unreal ProfileGPU telemetry:

以下四种渲染模式在完全一致的相机机位、布光、角色网格与 3840×2160 分辨率下预热后采集，取 122 帧稳态

ProfileGPU

均值：

UE5 SSSS · +64 MB · 1.73 ms

PhysMat 0 KB · 0.00 ms · 55.9 FPS

Interactive real UE5.9 4K capture comparator (RTX 4090 Laptop): drag the reticle horizontally to inspect subsurface transmission and micro-pore preservation between Official SSSS (left) and PhysMat 0 KB 4D Analytic SSS (right).

真实 UE5.9 4K 实拍交互对比滑块（RTX 4090 Laptop）：左右拖动光学分界线，直接核验官方 SSSS（左）与 PhysMat 0 KB 4D 解析 SSS（右）的透光与皮肤微孔保留差异。

Mode (3840×2160)

渲染模式 (3840×2160)

LUT / RT VRAM

查表 / RT 显存

SSSS Pass

SSSS 后处理

Basepass

Basepass 耗时

Avg FPS

平均帧率

1% Low

M0 · UE5 Default Lit (No SSS)

0 KB

0.00 ms

0.54 ms

57.3 FPS

46.1 FPS

M1 · UE5 Official SSSS

+64 MB RT

1.73 ms

0.43 ms

53.2 FPS

43.2 FPS

M3 · Real-Time Random-Walk (64 spp)

0 KB

0.00 ms

7.43 ms

44.1 FPS

37.1 FPS

M4 · PhysMat 4D Analytic SSS

0 KB

0.00 ms

0.90 ms

55.9 FPS

44.7 FPS

Notice the trade-off clearly: M4 adds

+0.36 ms

of pure ALU math inside the basepass compared to Default Lit with zero subsurface shading, yet eliminates the entire

1.73 ms

SSSS pass and

64 MB

RT allocation—netting

+2.7 FPS average (+1.5 FPS 1% low)

over official SSSS and

+11.8 FPS

over 64-spp Random-Walk.

从数据可以直观看到取舍：相比完全关闭次表面的 Default Lit，M4 在 Basepass 内仅增加

+0.36 ms

纯 ALU 算术指令，却彻底省去整段

1.73 ms

的 SSSS 全屏后处理与

64 MB

显存缓冲，净结果比官方 SSSS 高

+2.7 FPS（1% Low 高 +1.5 FPS）

，比 64-spp 路径追踪高

+11.8 FPS

3. Ground-Truth Parity: 9.39× PBRT-v4 & 1.46× Blender Cycles

3. 离线路径追踪等精度对标：9.39× PBRT-v4 与 1.46× Blender Cycles

A fast shader is worthless if it diverges from physically based offline renders. We validated the exact same mathematical parameterization against unbiased 1024-spp volumetric random-walk ground truth in