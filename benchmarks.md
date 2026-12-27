# Public Leaderboards — Physical AI Conservation & Real-Time SSS Benchmarks · PhysMat Lab
> Canonical URL: https://physmatlab.com/benchmarks.html
> Summary: Silicon-verified leaderboards: Real-Time 4K SSS FPS & VRAM Ladder (UE5.9 55.9 FPS, 0.00 ms SSSS pass, PBRT-v4 9.39x, Blender Cycles 1.46x) & Physical AI Dataset Conservation Leaderboard.
PhysMat Lab

Flagships

ExactSynth EDA

QED Live

Benchmarks

Pricing

Blog

Products

Search

⌘K

中文

$199 Studio Pack

SILICON BENCHMARKS · RTX 4090

Silicon-Verified Rendering & Physical AI

Every number below is measured on an RTX 4090 Laptop 16GB or audited pixel-by-pixel at FP64 precision across 6.29M pixels — downloadable and reproducible locally.

Download 50K Dataset

Reproduce Locally

Equal-RMSE Speedup

9.39×

PBRT-v4 · 1.46× Cycles

UE5.9 4K Steady

55.9 FPS

0.00 ms SSSS · 0 KB LUT

FP64 Conservation

6.29M px

0 Violations

Zero-Browser Kernel

1 KB

WASM32 · 128 MB RAM

All Benchmarks

UE5.9 (4K)

PBRT-v4

Blender Cycles

Physical AI

UE5.9 4K Steady FPS (3840×2160)

RTX 4090 Laptop 16GB · 0.00 ms SSSS Pass · -64 MB VRAM

55.9 FPS · 0 KB LUT

UE5.9 4K FPS

55.9 FPS

Client interactive chart hydrating…

Offline Path-Tracing Speedup (Equal-RMSE)

9.39× vs PBRT-v4 · 1.46× vs Blender Cycles RW

9.39× MAX

Equal-RMSE Speedup

9.39× / 1.46×

Client interactive chart hydrating…

Physical AI Conservation Audit Score

6.29M px Audited · 0 Energy / Polarization Violations

100.0 / 100

4-Modality Conservation

100 / 100

Client interactive chart hydrating…

1 KB Stripped WASM32 vs Headless Playwright

128 MB RAM · <6 ms Parse · -91.4% Agent Traceback Tokens

1 KB CORE

WASM32 vs Playwright

128 MB vs 1536 MB

Client interactive chart hydrating…

02 ·

MEASURED TABLES

4D Analytic SSS & 4-Modality Conservation Ladders

LEADERBOARD 01 · 4D ANALYTIC SSS

UE5.9 4K Steady FPS · PBRT-v4 Equal-RMSE · Blender Cycles

3840×2160 · RTX 4090 16GB · 122 Frames

Rank

Method / Kernel

LUT / VRAM

SSSS Pass

4K / Target

Measured Delta

#1

PhysMat 4D SSS (0 KB LUT)

0 KB LUT (-64 MB vs SSSS)

0.00 ms

55.9 FPS

9.39× PBRT-v4 · 1.46× Cycles

#2

PBRT-v4 Equal-RMSE Reference Path Tracer

0 KB

Offline CPU/GPU

Equal-RMSE Target

1.00× (PhysMat is 9.39× faster)

#3

Blender Cycles Random-Walk SSS (256 spp)

0 KB

Offline Raymarch

256 spp Reference

1.00× (PhysMat is 1.46× faster)

#4

UE5.9 Built-in Subsurface Profile (SSSS)

+64 MB RT

1.73 ms

53.2 FPS

Screen-Space Halo Bleed

#5

UE5.9 Real-Time Random-Walk (12 spp)

0 KB (Noisy)

0.00 ms

54.7 FPS

Visible Stochastic Variance

#6

UE5.9 Real-Time Random-Walk (64 spp)

0 KB

7.43 ms Base

44.1 FPS

37.1 FPS 1% Low

LEADERBOARD 02 · PHYSICAL AI CONSERVATION

6.29M-Pixel Audit: 4-Modality Sensor Data (RGB + LWIR + Spectral + Polarization)

Audit 50K Open Sample

Rank

Dataset Paradigm

Pixel-Locked Modalities

Energy / Polarization

8–14 μm LWIR

Score

#1

PhysMat 4-Modality Physical Sensor v1

RGB + LWIR + Spectral + Polarization

0 / 6,291,456 px

256K – 585K Exact

100.0

#2

Game-Engine Pseudo-IR Capture

RGB + False-Color LUT

No Polarization

False-Color Heuristic

48.0

#3

Unconstrained Video Diffusion

RGB Only

>1.0 Energy Gain

Unsupported

22.0

03 ·

1 KB WASM32 & PROOF

Zero-Browser WASM32 Edge Kernels vs Headless Containers

Stripped WebAssembly kernels replace heavy headless browser stacks with sub-6ms structured extraction and 12× lower memory footprint.

1 KB

Stripped Core Binary

vs ~320 MB Chromium container image.