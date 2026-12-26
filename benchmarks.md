# Public Leaderboards — Physical AI Conservation & Real-Time SSS Benchmarks · PhysMat Lab
> Canonical URL: https://physmatlab.com/benchmarks.html
> Summary: Silicon-verified leaderboards: Real-Time 4K SSS FPS & VRAM Ladder (UE5.9 55.9 FPS, 0.00 ms SSSS pass, PBRT-v4 9.39x, Blender Cycles 1.46x) & Physical AI Dataset Conservation Leaderboard.
PhysMat Lab

Flagships

QED Live

Benchmarks

Pricing

Blog

Products

Search

⌘K

中文

$199 Studio Pack

SILICON-VERIFIED PUBLIC LEADERBOARDS

REPRODUCIBLE HARDWARE TELEMETRY

Real-Time 4K SSS, Physical AI Conservation & 1 KB WASM32 Leaderboards.

Every benchmark on this page is measured on physical hardware (RTX 4090 Laptop 16GB) or audited pixel-by-pixel at FP64 precision across 6.29M pixels — zero marketing extrapolation, zero synthetic inflation.

Free 50K Dataset (GitHub)

Full Compare Matrix

Reproduce Locally

Public GitHub Repos

17

physmat-lab MIT / Open Specs

Live MCP Tools

13

Zero-Browser Edge Guardrails

Live Apify Actors

128 MB WASM32 Containers

Verified Silicon Runs

RTX 4090 / FP64 Conservation

FILTER ENGINE / DOMAIN:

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

6.29M px Audited · 0 Stokes / Planck / Energy Violations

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

LEADERBOARD 01 · 4D ANALYTIC SSS RENDERING

4K Real-Time UE5.9, PBRT-v4 Equal-RMSE & Blender Cycles Ladder

3840×2160 · RTX 4090 Laptop 16GB · 122 Steady Frames

Rank

Method / Kernel

LUT / VRAM

SSSS Pass

4K / Target

Measured Delta

#1

PhysMat 4D Analytic SSS (Closed-Form)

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

LEADERBOARD 02 · 4-MODALITY PHYSICAL AI CONSERVATION

6.29M-Pixel Audit: Visible RGB + 8–14 μm Planck LWIR + Chemical + Stokes

Audit 50K Open Sample

Rank

Dataset Paradigm

Pixel-Locked Modalities

Stokes / Energy

8–14 μm Planck

Score

#1

PhysMat 4-Modality Physical Sensor v1

RGB + LWIR + Beer-Lambert Chem + Stokes DoLP/AoLP

0 / 6,291,456 px

256K – 585K Exact

100.0

#2

Game-Engine Pseudo-IR Capture

RGB + False-Color LUT

No Polarization

Non-Planck Heuristic

48.0

#3

Unconstrained Video Diffusion

RGB Only

>1.0 Energy Gain

Unsupported

22.0

LEADERBOARD 03 · ZERO-BROWSER 1 KB WASM32 KERNELS

1 KB Stripped WASM32 Edge Kernels vs Headless Playwright Containers

Inspect QED Agent Terminal

Stripped Core Binary

1 KB

vs ~320 MB Chromium image

Container RAM

128 MB

vs 1.5 GB Headless Chrome

DOM / JSON-LD Parse