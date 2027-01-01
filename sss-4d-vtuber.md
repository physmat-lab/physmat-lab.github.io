# Skin4D — 4D Analytic Skin SSS Shader for VRChat, VTuber & UE5.5 ($29 Once)
> Canonical URL: https://physmatlab.com/sss-4d-vtuber.html
> Summary: Real-time 4D Analytic Subsurface Scattering skin shader for Unity 2022.3.22f1 Built-in RP (VRChat), URP 14 (Warudo/VNyan), UE5.4/5.5 & Blender 4.x. Warm backlit ears, sculpted cheeks, 0.42 ms @ 1440p (RTX 3060 · Frame Debugger), 0 KB runtime LUT (opt. 256×256). $29 once.
Skip to shader viewport

4D

Skin4D

v1.2.4

Viewport

Inspector

Buffers

Lighting

Benchmarks

HLSL

Changelog

中文 / EN

Light Docs

4D SSS · 3200K Rim

SSS OFF · Lambert

&#8596;

0.42 ms

@ 1440p · RTX 3060 · Unity Frame Debugger

Single-Pass Instanced Stereo · 3–4 samplers · 12 variants

3200K Rim

Dark Club

5600K Key

Sunset

Twin A/B

Drag Wipe

01 Albedo

02 Thickness

03 Curvature

04 Dual Spec

05 Final SSS

Unity 2022.3.22f1 · Built-in RP & URP 14

4D Analytic Skin SSS

Closed-form subsurface scattering for VRChat and VTuber avatars. Warm backlit ears, sculpted cheeks, zero blur halos.

lilToon & Poiyomi

Light Volumes

LTCGI

AudioLink

Quest Fallback

$29 once

Perpetual HLSL source · No Patreon

Personal & Commercial

&middot;

v1.2.4

(Dec 2026) · PhysMat Lab

&middot;

Docs

Changelog

Creem

爱发电

Tier 2 Sky Outline - Tier 3 Quiet Neutral) --

Get Pack · $29

+ Add to VCC

+ ALCOM

Free Lite

Inspect shader sliders, ear macro & 5-pass buffers

&#8595;

Material Inspector & 200% Ear Macro Proof

Switch diagnostic specimens, inspect the hair-cleared ear helix at 200%, and tune each optical lobe independently. Every change updates the live viewport above immediately.

Independent Sliders · ΔE 23.4 Ear Rim Delta

3D Specimen

VTuber Bust

UE5.5 Ear 200%

3D Skin Sphere

Diagnostic Buffer Pass

A/B Wipe

Final SSS

SSS OFF

Thickness (Inv AO)

Curvature

Dual Spec

= 220px Unoccluded Ear Macro ROI Comparison --

Unoccluded Ear Helix · 200% Macro ROI

Ear · SSS OFF

Lambert

Ear · 4D SSS

ΔE 23.4

UNITY MATERIAL INSPECTOR

PhysMat4DSSS_Avatar_BuiltIn.shader

Kawaii-Soft

VRChat Built-in

Photoreal 2-Lobe

URP 14 Warudo

Quest Fallback

XR2 est. <0.25 ms

Mean Free Path R (Hemoglobin)

1.80 mm

Thickness Rim Boost (Inv AO)

1.40&times;

Curvature Bias (dN/dPos)

0.65

Micro-Pore Roughness (F0 = 0.028)

0.28

Epidermal Oil Sheen Roughness

0.58

Stylized Toon Blend (lilToon Match)

0.35

Fragment Pass

0.42 ms

RTX 3060 · 1440p

SSSS Post-Pass

0.00 ms

Frame Debugger

Runtime LUT

0 KB

Opt. 256×256 LUT

Tex Samplers

3–4 / 16

Locked Variants

12 locked

VR Stereo

SPI OK

5-Pass Analytic Buffer Breakdown

Computed analytically inside the forward fragment pass from channel-packed inputs — zero 64 MB screen-space blur targets and zero baked albedo glow. Click any pass to inspect full-size in the viewport.

Channel-Packed BC7 / DXT5 · 3 Core + 1 Opt. LUT

PASS 01 · BASE

Flat Diffuse (SSS OFF)

Opaque Lambert diffuse & gray cheek shadow with zero ear light bleed.

PASS 02 · VOLUMETRIC

Thickness (Inv AO)

Smooth 3D volume: bright thin ears/nostrils, dark dense cheeks, zero outline rings.

PASS 03 · ANALYTIC

Curvature (dN/dPos)

Normal derivative scales scatter radius per facial ridge cleanly.

PASS 04 · DIELECTRIC

Dual-Lobe GGX Spec

Micro-pore (0.28) + oil sheen (0.58) at physical skin F0 = 0.028.

PASS 05 · COMPOSITE

Final 4D Analytic SSS

Hemoglobin ear transmission + warm shadow shift, White-Furnace &le; 1.000.

4-Environment Lighting Stress Test

Driven strictly by Spherical Harmonics, Light Volumes, and LTCGI probes — zero radioactive emissive glow inside dark VRChat club worlds.

Same Avatar Mesh · Energy Conserved &le; 1.000

DARK CLUB · LIGHT VOLUMES

Zero Radioactive Glow

Face settles into cool club SH probes while only thin ear cartilage transmits the backstage rim.

5600K KEY + 3200K RIM

Backlit Ear, Solid Cheek

Thickness mask isolates coral hemoglobin scatter to thin cartilage while keeping cheeks firm.

THICKNESS BAKE · INVERTED AO

Smooth 3D Thickness Bake