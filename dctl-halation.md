# HalationLab — Physical Film Halation & ACES 2.0 DCTL for DaVinci Resolve
> Canonical URL: https://physmatlab.com/dctl-halation.html
> Summary: Scene-linear physical film halation and ACES 2.0 DCTL for DaVinci Resolve Studio. Live WebGL2 float shader preview, native CUDA/Metal/OpenCL GPU execution, ACEScct/ACEScg/DWG safe, plain .dctl + encrypted .dctle, zero DRM. $49 once.
HalationLab

ACES 2.0 · v2.1

Pipeline

GPU Benchmarks

Package & License

中文 / EN

Free .dctl Sample

Buy —

$49 once

Physical halation for ACES 2.0

Plain

.dctl

+ encrypted

.dctle

· 2-seat offline Resolve Studio license (CUDA, Metal, OpenCL).

01 Tungsten

02 Neon

03 Asphalt

RAW · ACES 2.0 ODT

Live WebGL2 Float Shader · sRGB→Linear Plate

HALATION DCTL · ON

Split Wipe (drag frame)

Full Halation DCTL

Bypass Raw ACES 2.0

Split + RGB Parade

Split + Vectorscope

Split + CIE xy Gamut

Split + 3× Edge Loupe

ACEScct → Scene-Linear → ACES 2.0 ODT · Split 70%

Inspector

5219 500T

01 Tungsten (Venice 2 S-Log3 → ACEScct):

Single symmetrical 3200K filament (+3.2 stops) blooms cleanly while cheek specular (+1.1 stops) stays neutral.

Drag seam across 3200K bulb for 630–680nm backscatter. Use dropdown for scopes or tap

Inspector

Resolve DCTL Inspector

5219 500T

Close

Inspection Scopes (Live Pixels)

3× Edge Loupe

RGB Parade

Vectorscope

CIE xy Gamut

Non-emitter floor check: measuring…

Expected Node Input Encoding

ACEScct (AP1 Log → Internal Linear)

ACEScg (Scene-Linear AP1 Direct)

DaVinci Intermediate / Wide Gamut

Film Emulsion Calibration

5219 500T

2383 Print

Subtle 250D

Scatter Radius (R-Layer)

18.0 px

PSF decay: R 18.0 px · G 6.0 px · B 1.5 px

Specular Onset (above 18% gray)

+2.0 stops

Cheek specular (+1.1 stops): protected · ΔE < 0.8

Red-Layer Backscatter

1.15

ACES 2.0 CAM Roll-Off

0.74

ACES RGC Gamut Guard (LED anti-magenta)

Copy .dctl Params

Reset Stock

Resolve 4K UHD (32-bit float): RTX 4090 11.4 ms (87 fps) · M2 Max 15.8 ms (63 fps) — clears 60p (16.7 ms) budget.

Color Pipeline & Resolve Node Placement

Explicit signal handoff so you know exactly what encoding the node expects, where scatter is computed, and how it sits ahead of the ACES 2.0 Output Transform.

Internal Scene-Linear Math

Select

ACEScct

ACEScg

, or

DaVinci Intermediate

in the DCTL dropdown—no manual CST sandwich required. Log inputs linearize cleanly around 18% gray (

0.18

) in 32-bit float before spatial PSF scatter, then re-encode cleanly to the exact working space.

Stops-Referenced Soft Knee

Threshold is referenced in scene stops above middle gray (

+1.0

to

+3.5 stops

) with a C1-continuous soft knee. At the default

+2.0 stops

, tungsten filaments and neon tubes bloom into the red-sensitive layer while backlit skin speculars (+0.8 to +1.2 stops) stay neutral.

Pre-ODT Placement & Zero Negative Lobes

Place immediately upstream of the

ACES 2.0 CAM DRT

(or OpenDRT / Rec.709 ODT). Optional ACES RGC pulls extreme narrow-band LEDs inside AP1 to avoid cyan/magenta rings, and non-negative tap clamping prevents black-crush blocks when Lift is pulled.

Measured 4K Resolve GPU Frame Times & Plain Source

Every benchmark lists exact GPU hardware, 32-bit float resolution, and node pass duration against 60p (16.7 ms) and 24p (41.7 ms) real-time budgets.

GPU & Backend

Timeline (32-bit Float)

Node Pass

Sustained

Real-Time Budget

NVIDIA RTX 4090 (CUDA)

3840×2160 UHD

11.4 ms

87 fps

Clears 60p (16.7 ms)

Apple M2 Max 38c (Metal)

3840×2160 UHD

15.8 ms

63 fps

Clears 60p (16.7 ms)

Apple M1 Pro / RTX 3070

4096×2160 DCI

24.6 ms

40 fps

Clears 24p (41.7 ms)

Benchmarked in DaVinci Resolve Studio 19.1 with a single active 16-tap dual-lobe R/G/B PSF

_tex2D

node, render cache OFF, zero Proxy mode. The interactive viewport above runs a live client-side WebGL2 float GLSL shader (with Float32 JS fallback) approximating the scene-linear optical kernel from photographed sRGB plates.

OpticalHalation_ACES2.dctl — Live Parameter Block

Copy Snippet

What Ships & Perpetual Licensing

Plain unencrypted source keeps archived timelines reproducible years later without license servers, dongles, or subscription renewals.

OpticalHalation_ACES2.dctl + .dctle

Plain-text GPU shader source plus matching encrypted

.dctle

build (CUDA, Metal, OpenCL) for offline multi-seat studios.

Stock_Presets_5219_2383.drx

DaVinci Resolve PowerGrade templates pre-wired with 5219 500T, 2383 Print, and Subtle 250D defaults upstream of ACES 2.0 ODT.

ACES2_DWG_Pipeline_Guide.pdf

Node-order checklist covering ACES 2.0 CAM DRT, RGC gamut boundary compression, and Lift black-floor hygiene.

Calibration_Test_Checklist.md

Step-by-step verification procedure for skin-tone delta-E checks and neon LED stress frames.

$49 once

Perpetual · 2 seats · Offline

Plain

.dctl

source + encrypted

.dctle

build for studio multi-seat deployment.

No subscription, no online heartbeat, works on air-gapped DI suites.

Commercial tax/VAT receipt + 14-day full refund via Card or PayPal.

Payment channel:

Creem (Card / PayPal)

爱发电 (微信 / 支付宝)