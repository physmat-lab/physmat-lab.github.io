# Public Leaderboards — Physical AI Conservation & Real-Time SSS Benchmarks · PhysMat Lab
> Canonical URL: https://physmatlab.com/benchmarks.html
> Summary: Live silicon-verified leaderboards: (1) Real-Time 4K SSS FPS & VRAM Ladder (UE5.9, PBRT-v4 9.39x, Blender Cycles 1.46x); (2) Physical AI Synthetic Dataset Conservation Leaderboard (Stokes, Planck 8-14um LWIR, White-Furnace).
PUBLIC LEADERBOARDS · REPRODUCIBLE SILICON PROOF · ZERO MARKETING FLUFF

Real-Time SSS & Physical AI Conservation Leaderboards

实时次表面散射 × 物理 AI 守恒公开天梯榜

Every number below is reproducible on consumer RTX 4090 hardware or verifiable locally via our 2.1 KB MIT

physdata-lint

WASM32 auditor. Submit your dataset or engine benchmark to appear on the public ledger and claim a Founding 10 Studio Perpetual license.

榜单全部实测数据均可独立复现，物理守恒指标可用 2.1 KB 开源

physdata-lint

本地 0 上传校验。欢迎一线团队提交真实引擎/数据集压测结果上榜，并免费置换 Founding 10 永久商业授权。

Submit Run for Free $199 Seat

提交实测上榜换 $199 授权

Full Compare Matrix

深度对比矩阵

Engineering Blog

工程深度博客

4+

Verified Silicon Runs (D1 Live)

8+

Public MIT Repos (physmat-lab)

Live

50K 4-Modality Release Pulls

Fab.com

Marketplace Live · 13 MCP Tools

LEADERBOARD 01 · REAL-TIME 4K SSS & PATH-TRACING EFFICIENCY

UE5.9 4K ProfileGPU (3840×2160) · PBRT-v4 · Blender Cycles Ladder

UE5.9 4K ProfileGPU · PBRT-v4 · Blender Cycles 综合天梯

Hardware: RTX 4090 Laptop 16GB · 122 Steady Frames

Rank

Method / Engine Kernel

LUT / RT VRAM

SSSS Pass

4K Steady FPS

Efficiency Index

Equal-Quality Speedup

#1

PhysMat 4D Analytic SSS (Closed-Form)

0 KB

0.00 ms

55.9 FPS

9.39× PBRT-v4 · 1.46× Cycles

#2

UE5.9 Native Default Lit (No SSS Baseline)

0 KB

0.00 ms

57.3 FPS

No Subsurface Scattering

#3

UE5.9 Real-Time Random-Walk (12 spp)

0 KB (Noisy)

0.00 ms

54.7 FPS

1.00× (Visible Variance)

#4

UE5.9 Official Subsurface Profile (SSSS)

+64 MB RT

1.73 ms

53.2 FPS

Screen-Space Blur Halo

#5

UE5.9 Real-Time Random-Walk (64 spp)

0 KB

7.43 ms Base

44.1 FPS

1.00× (37.1 FPS 1% Low)

APACHE ECHARTS · UE5.9 4K FPS VS FRAME-TIME COST

RTX 4090 Laptop · 3840×2160

PBRT-v4 9.39× Equal-RMSE · Click Zoom

Blender Cycles 1.46× · Click Zoom

LEADERBOARD 02 · PHYSICAL AI SYNTHETIC DATA CONSERVATION ARENA

Multi-Modality Conservation Audit (Stokes + Planck 8–14 μm + White-Furnace)

物理 AI 合成数据多模态守恒天梯（Stokes 偏振 · Planck 热辐射 · 白炉能量）

Audit 50K Open Sample ↗

拉取 50K 样本验真 ↗

Rank

Dataset / Synthesis Paradigm

Modalities (Pixel-Registered)

Stokes Passivity Violations

8–14 μm Planck Band

White-Furnace Albedo

Audit Score

#1

PhysMat 4-Modality Physical Sensor v1 (50K Open + B2B)

RGB + LWIR + Chem + Stokes

0 / 6,291,456 px

Exact 256K–585K

≤ 1.000 (0 NaN)

100.0 / 100

#2

Conventional Game-Engine Pseudo-IR Capture

RGB + LUT False-Color IR

N/A (No Polarization)

Non-Planck Heuristic

Unbounded Bloom

48.0 / 100

#3

Unconstrained Diffusion / Video-Gen World Rollouts

RGB Only

Violates Energy & Geometry

Unsupported

> 1.0 Energy Gain

22.0 / 100

Want your synthetic dataset audited & listed on this leaderboard? Run

physdata-lint

locally or request a 72h Hybrid Data PoC.

想给你的具身智能/世界模型数据集跑守恒打分并登榜？本地零上传跑

physdata-lint

或预约 72 小时 Hybrid PoC。

Book 72h Hybrid Data PoC

预约 72h 混合数据 PoC

Open 2.1 KB physdata-lint

在线试跑 physdata-lint

LEADERBOARD 03 · PHYSMAT DEVTOOLS · EDGE EXECUTION

Zero-Browser 1–7 KB WASM32 Kernels vs Headless Playwright Containers

零浏览器 1–7 KB WASM32 核 vs 无头 Playwright 容器实测

Open DevTools MCP Hub ↗

前往 DevTools MCP 专页 ↗

128 MB

Apify Actor RAM (vs 1.5 GB Chrome)

< 6 ms

HTML Contact/JSON-LD/GEO Parse

2.1–7.4 KB

Zero-Import Stripped WASM32

-91.4%

AI Agent Traceback Token Burn