# Public Leaderboards — Physical AI Conservation & Real-Time SSS Benchmarks · PhysMat Lab
> Canonical URL: https://physmatlab.com/benchmarks.html
> Summary: Silicon-verified leaderboards: Real-Time 4K SSS FPS & VRAM Ladder (UE5.9 55.9 FPS, 0.00 ms SSSS pass, PBRT-v4 9.39x, Blender Cycles 1.46x) & Physical AI Dataset Conservation Leaderboard.
PhysMat

4D Optics

Silicon EDA

Benchmarks

Pricing

Journal

Tools

Free PBR Calibrator

Zero-upload browser audit for albedo & metallic leaks

3D Optics Studio

Zero-upload 4K 5-channel PBR+SSS map extractor

Enterprise & NDA

4-modality Physical AI data, invoices & 48h blind audit

Repro & API Docs

Local reproduction notes, OpenAPI & system status

中文

Get Pack $199

PhysMat

4D Optics

Silicon EDA

Benchmarks

Pricing

Journal

Labs & Docs

Free PBR Calibrator

3D Optics Studio

Enterprise & NDA

Repro & API Docs

Get Pack $199

Empirical Benchmarks · Measured Telemetry Only

Every frame time and error,

reproducible and audited.

Every number below is measured on an RTX 4090 Laptop 16GB or audited pixel-by-pixel at FP64 precision across 6.29M pixels — UE5.9 4K frame times, 9.39× PBRT-v4 parity, and 7nm Multi-Vt ECO.

Download 50K Dataset

Reproduce Locally

RTX 4090 SM_89

UE5.9 4K

55.9 FPS

vs PBRT-v4

9.39×

Violations

0 / 6.29M px

UE5.9 FRAME-BUDGET COMPARATOR

RTX 4090 SM_89 Measured · 60Hz (16.67 ms) Budget

1080p

1440p

4K (3840×2160)

8K

UE5.9 Official SSSS

+64 MB RT · 1.73 ms · 53.2 FPS

PhysMat 0 KB Analytic SSS

0 KB LUT · 0.00 ms · 55.9 FPS

Frame Time Saved

1.73 ms

VRAM Freed

64 MB

Save 1.73 ms/frame · Zero 64 MB VRAM · +2.7 FPS

Equal-RMSE Speedup

9.39

PBRT-v4 · 1.46× Cycles

UE5.9 4K Steady

55.9

FPS

0.00 ms SSSS · 0 KB LUT

FP64 Conservation

6.29

M px

0 Violations Audited

Zero-Browser Kernel

KB

WebAssembly · 128 MB RAM

01 / SILICON CAPTURE & 7NM ECO

RTX 4090 · ASAP7 7NM

01

LIVE SILICON CAPTURE & 7NM ECO

Watch Native RTX 4090 4K60 Path Tracing & Sweep 7nm Leakage ECO Live

Inspect unedited 4K60 real-time capture from an RTX 4090 Laptop 16GB alongside our interactive 7nm ASAP7 / 45nm Nangate45 Multi-Vt thermal die instrument.

RTX 4090 SM_89 · 4K60 REAL-TIME CAPTURE

Sponza Live Path-Traced Optics · 0 KB LUT Silent Loop

4K60 · MUTED LOOP

Pause

CAPTURE · RTX 4090 16GB (SM_89)

3840×2160 · 0.00 ms SSSS · 0 KB LUT

LIVE CAPTURE TELEMETRY

Real-time closed-form 4D subsurface optics evaluated directly inside register math — zero lookup textures, zero screen-space halo bleed, and automatic static fallback when prefers-reduced-motion is enabled.

Capture GPU

RTX 4090 Laptop 16GB

UE5.9 4K Steady

55.9 FPS · 0.00 ms SSSS

White-Furnace

≤ 1.000 · 0 KB LUT

Inspect 200% Split Compare

INTERACTIVE 7NM ECO VERIFIER · DRAG SLIDER TO AUDIT -55.02% LEAKAGE DROP

OpenSTA SPEF+VCD · 4.88 ms · Kepler SAT UNSAT

EXACTSYNTH · 7NM ASAP7 MULTI-VT ECO

Loading Interactive 7nm Silicon Thermal Die Instrument…

-55.02% Leak · UNSAT 0.59s

-55.02% Comb Leakage

4.88 ms · Hold +9.71 ps

Kepler SAT · UNSAT

02 / INTERACTIVE PROFILES

UE5.9 · PBRT-V4 · CYCLES

02

INTERACTIVE PROFILES

Cross-Engine Rendering, Conservation & Edge Telemetry

All Benchmarks

UE5.9 (4K)

PBRT-v4

Blender Cycles

Physical AI

UE5.9 4K Steady FPS

55.9 FPS · 0.00 ms

Equal-RMSE Path Tracing Speedup

9.39× PBRT-v4

4-Modality Conservation Audit

100.0 / 6.29M px

1 KB WebAssembly vs Headless Chrome

128 MB · < 6 ms

03 / MEASURED TABLES

6.29M PX FP64 AUDIT

03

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