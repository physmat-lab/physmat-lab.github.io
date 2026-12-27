# Unity URP & HDRP 0 KB LUT Subsurface Scattering Shader · PhysMat Lab
> Canonical URL: https://physmatlab.com/solutions/unity-hdrp-urp-0kb-sss-shader.html
> Summary: Bring physically grounded 4D Analytic Subsurface Scattering to Unity URP and HDRP with zero LUT texture binds, zero extra fullscreen diffusion pass, and consistent cross-engine lookdev.
PHYSMAT LAB

· SOLUTIONS

All 20 Guides

Optics Studio

Benchmarks

16-Tool MCP

Pricing

48h B2B Sprint →

← SOLUTIONS MATRIX

· REAL-TIME OPTICS · VERIFIED 2026-12-27

Unity URP & HDRP 0 KB LUT Subsurface Scattering Without Screen-Space Artifacts

Bring physically grounded 4D Analytic Subsurface Scattering to Unity URP and HDRP with zero LUT texture binds, zero extra fullscreen diffusion pass, and consistent cross-engine lookdev.

1. The Production Bottleneck

Unity URP lacks HDRP's built-in screen-space diffusion pass, while HDRP's diffusion profile adds fullscreen compute/RT memory pressure and differs visually from Unreal and Blender lookdev scenes.

2. Deterministic PhysMat Engineering Approach

PhysMat delivers identical closed-form HLSL/ShaderGraph subsurface transport across both Unity URP and HDRP. Artists author one physical parameter set (albedo, mean free path, anisotropy) and get identical skin, jade, wax, and marble shading across Unity, UE5, Blender, and WebGL2.

3. Verified Quantitative Comparison

Approach

Footprint

Latency / Speed

Production Tradeoff

Unity URP Built-in

No native SSS pass

Custom hack

No cross-engine parity

Unity HDRP Diffusion Profile

Extra RT + Profile LUT

Post-pass cost

Screen-space halo risk

PhysMat 4D Analytic SSS (URP/HDRP)

0 KB LUT / 0 extra RT

Single-pass ALU

Identical across 5 engines

4. Unity URP / HDRP Custom Function Integration

#include "PhysMat4DAnalyticSSS.hlsl"

void EvalPhysMatSSS_float(

float3 NormalWS, float3 LightDirWS, float3 ViewDirWS,

float3 Albedo, float MeanFreePathMM, float ThicknessMM,

out float3 OutRadiance

) {

OutRadiance = PhysMat_EvaluateURP(NormalWS, LightDirWS, ViewDirWS, Albedo, MeanFreePathMM, ThicknessMM);

Start Free Today — Or Ship in 48 Hours with Done-For-You Engineering

Verify the benchmarks yourself at $0 cost first (1K browser studio, 50K open calibration dataset, or 20 free QED/MCP calls). Ready for production? Choose instant self-serve checkout or our fixed-scope 48-hour Done-For-You B2B integration sprint (14-day refund on direct checkout · Fab.com · Creem Card · Base USDC x402 · Enterprise NDA).

Test Live in Browser Studio ($0)

Get 5-Engine Pack ($199 · 0% Royalty)

48h Done-For-You Unity Integration

Send Free Kit →

Frequently Asked Engineering Questions

Does one license cover both Unity URP and HDRP?

Yes. The $199 perpetual Studio Pack (up to 5 seats, 0% royalty) ships ready-to-import Unity URP, Unity HDRP, UE5.9, Blender, Vulkan, and WebGL2 modules.

Does it work on mobile and VR headsets?

Yes. Zero LUT fetches and zero fullscreen diffusion buffers keep memory bandwidth minimal on tile-based mobile/VR GPUs.

Is there a refund policy?

Every direct purchase carries a 14-day all-rail refund guarantee.

Related Engineering Guides

Real-Time Optics

Fix UE5.9 SSSS Silhouette Bleeding & Free +64 MB 4K VRAM →

Real-Time Optics

UE5.9 4K Subsurface Scattering Benchmark: SSSS vs Random-Walk vs Analytic →

Real-Time Optics

Speed Up Blender Cycles Subsurface Scattering by 1.46x (0 KB LUT) →

Physical AI Data

4-Modality Conservation-Verified Synthetic Sensor Data (RGB + LWIR + Chemical + Stokes) →

Physical AI Data

Fixing LWIR Thermal & Polarization Sim-to-Real Conservation Drift →

© 2026 PhysMat Lab · 0 KB Analytic 4D SSS · 4-Modality Physical AI Data · Deterministic WASM32 MCP

Solutions Hub

llms.txt

Enterprise / NDA

licensing@physmatlab.com