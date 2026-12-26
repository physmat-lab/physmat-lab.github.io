# Replacing UE5.9's +64 MB SSSS Pass with a 0 KB Closed-Form 4D Analytic SSS Node · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_ue5_0kb_sss.html
> Summary: Complete RTX 4090 4K ProfileGPU teardown showing how PhysMat 0 KB LUT 4D Analytic SSS removes Unreal Engine 5.9's +64 MB SSSS render target and 1.73 ms post-pass while hitting 55.9 FPS @ 4K and 9.39x PBRT-v4 equal-RMSE speedup.
← BLOG

· REAL-TIME GRAPHICS · 2026-12-26

Replacing UE5.9's +64 MB SSSS Pass with a 0 KB Closed-Form 4D Analytic SSS Node

在 UE5.9 中干掉 +64 MB SSSS 后处理：0 KB 闭式 4D 解析 SSS 全实测拆解

How closed-form radiative transfer removes screen-space blur halos, frees 64 MB of 4K render-target VRAM, runs at 55.9 FPS in UE5.9, and generalizes across Unity, Blender Cycles, Vulkan, and WebGL2.

用闭式解析辐射传输消除屏幕空间模糊光晕、释放 64 MB 4K 显存、在 UE5.9 稳跑 55.9 FPS，并零改方程无缝横跨 Unity / Blender / Vulkan / WebGL2。

200% Backlit Ear/Nose Crop (UE5.9 · 3840×2160 · RTX 4090 Laptop 16GB): Left = Official SSSS (+64 MB RT, 1.73 ms). Right = PhysMat 0 KB 4D Analytic SSS (0.00 ms SSSS pass, 55.9 FPS).

1. Why Screen-Space Subsurface Scattering (SSSS) Hits a Wall at 4K

At 3840×2160, Unreal Engine's default Subsurface Profile allocates additional full-resolution render targets (

+64 MB VRAM

) and executes a separable screen-space diffusion pass taking

1.73 ms per frame

on an RTX 4090 Laptop. Worse, because SSSS blurs in screen space, thin backlit geometry such as ears, nostrils, and foliage suffers from depth-discontinuity halos and washes out micro-normal pores. Switching to real-time 64-spp Random-Walk fixes accuracy but explodes the basepass to

7.43 ms

, dragging 4K framerate down to

44.1 FPS (37.1 FPS 1% low)

2. Reproducible UE5.9 4K ProfileGPU Measurements (122 Steady Frames)

Mode (3840×2160)

LUT / RT VRAM

SSSS Pass

Basepass

Avg FPS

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

3. Cross-Engine Ground Truth: 9.39× PBRT-v4 & 1.46× Blender Cycles

Instead of pre-baking 52 KB–64 MB lookup tables per material, PhysMat evaluates a closed-form 4D analytical profile directly in ALU registers (HLSL, GLSL, OSL, WebGL2). In unbiased path tracing against PBRT-v4 volumetric random-walk ground truth (1024 spp), the kernel achieves

9.39× equal-RMSE speedup

and

+2.16 dB PSNR

at equal 2spp. In Blender 5.2 Cycles CUDA (256 spp official Monster scene), it delivers

1.46× faster convergence

while strictly preserving white-furnace energy conservation (

≤ 1.000

).

$0 Free Trial First — Then Ship Across 5 Engines in 3 Minutes

0 元免费试一下，验真后再部署至五大引擎

Start with a

$0 Free Trial

: inspect real-time shading locally in our 1K browser WebGL2 optics studio (zero server GPU burn) or download the free 50K CC-BY-NC-4.0 non-commercial calibration grid. Ready for production? The complete 139 MB 5-engine package (10 native UE5.9

.uassets

, Unity URP/HDRP, Blender Cycles OSL + 4.x add-on, Vulkan GLSL, WebGL2, 12 optical presets & 18 true 4K plates) is live on

Fab.com

and direct R2 checkout ($199 perpetual ≤5 seats, 0% royalty, 14-day refund).

支持

0 元免费试一下

：直接在浏览器本地 1K 光学工坊零算力损耗试调参数，或下载 50K CC-BY-NC-4.0 非商用标定表本地验真。上线商用可秒提 139 MB 五引擎完整包（含 10 个 UE5.9 原生

.uasset

、Unity URP/HDRP、Blender Cycles OSL + 4.x 插件、Vulkan GLSL、WebGL2 与 18 张真 4K 对照板，$199 永久买断 ≤5 席，0% 版税，14 天可退）。

$0 Free Trial · 1K Local Browser Studio

0 元免费试一下 · 1K 本地工坊

Buy 5-Engine Pack ($199 · Instant ZIP)

买断五引擎包 ($199 · 秒发 ZIP)

5-Min Engine Quickstart

Full Public Leaderboards