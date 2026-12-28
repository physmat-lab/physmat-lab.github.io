# Unity URP & HDRP 0 KB LUT Subsurface Scattering Shader · PhysMat Lab
> Canonical URL: https://physmatlab.com/solutions/unity-hdrp-urp-0kb-sss-shader.html
> Summary: Bring physically grounded 4D Analytic Subsurface Scattering to Unity URP and HDRP with zero LUT texture binds, zero extra fullscreen diffusion pass, and consistent cross-engine lookdev.
Solutions Matrix

返回 20 篇方案矩阵

Real-Time Optics

实时光学 · 0 KB 4D SSS · 英文技术原版

Verified 2026-12-28

Unity URP & HDRP 0 KB LUT Subsurface Scattering Without Screen-Space Artifacts

Bring physically grounded 4D Analytic Subsurface Scattering to Unity URP and HDRP with zero LUT texture binds, zero extra fullscreen diffusion pass, and consistent cross-engine lookdev.

Optical subsurface transport studio plate · UE5.9 4K ProfileGPU (RTX 4090 Laptop): Official SSSS (+64 MB RT, 1.73 ms) vs PhysMat 0 KB 4D Analytic SSS (0.00 ms SSSS pass, 55.9 FPS).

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

Unity URP lacks HDRP's built-in screen-space diffusion pass, while HDRP's diffusion profile adds fullscreen compute/RT memory pressure and differs visually from Unreal and Blender lookdev scenes.

2. Deterministic PhysMat Engineering Approach

2. PhysMat 确定性工程解法

PhysMat delivers identical closed-form HLSL/ShaderGraph subsurface transport across both Unity URP and HDRP. Artists author one physical parameter set (albedo, mean free path, anisotropy) and get identical skin, jade, wax, and marble shading across Unity, UE5, Blender, and WebGL2.

3. Verified Quantitative Comparison

3. 可复现量化对比表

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

HLSL · Unity URP / HDRP Custom Function Integration

Copy

#include "PhysMat4DAnalyticSSS.hlsl"

void EvalPhysMatSSS_float(

float3 NormalWS, float3 LightDirWS, float3 ViewDirWS,

float3 Albedo, float MeanFreePathMM, float ThicknessMM,

out float3 OutRadiance

) {

OutRadiance = PhysMat_EvaluateURP(NormalWS, LightDirWS, ViewDirWS, Albedo, MeanFreePathMM, ThicknessMM);

Verify Locally First — Or Lock 24h/48h Deterministic Delivery

先在本地零上传验真，再按需解锁生产版或定制交付

Test every claim locally with zero uploads (1K browser studio, 50K open dataset, or 17-tool zero-login MCP). Production licensing ships instantly via Creem USD, Afdian CNY, or Base USDC with a 14-day refund guarantee.

支持先本地零上传验真（1K 光学工坊、50K 开源数据集或 17 路零登录 MCP），商用授权支持 Creem USD、爱发电 CNY 与 Base USDC 0 秒交付，全渠道享 14 天退款保障。

Launch Local Browser Studio

Get 5-Engine Pack ($199 · 0% Royalty)

48h Done-For-You Unity Integration

Send Optics Benchmark Kit →

获取光学实测基准包 →

5. Frequently Asked Engineering Questions

5. 常见工程问题

Does one license cover both Unity URP and HDRP?

Yes. The $199 perpetual Studio Pack (up to 5 seats, 0% royalty) ships ready-to-import Unity URP, Unity HDRP, UE5.9, Blender, Vulkan, and WebGL2 modules.

Does it work on mobile and VR headsets?

Yes. Zero LUT fetches and zero fullscreen diffusion buffers keep memory bandwidth minimal on tile-based mobile/VR GPUs.

Is there a refund policy?

Every direct purchase carries a 14-day all-rail refund guarantee.

Related Engineering Guides

延伸工程方案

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