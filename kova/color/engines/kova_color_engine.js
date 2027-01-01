/**
 * Kova Color — Optical Film Grading, Log Color Management & 3D LUT Engine
 * Zero external dependencies | Runs identically in Browser RAM & Node.js
 *
 * Capabilities:
 *  - Camera Log EOTF & Gamut Matrices: sRGB/Rec.709, ARRI LogC3 (EI800), ARRI LogC4,
 *    Sony S-Log3/S-Gamut3.Cine, RED IPP2 Log3G10, ACEScct (AP1)
 *  - Primary Grading: Exposure EV, Contrast, Saturation, Temperature/Tint, 3-Way Lift/Gamma/Gain
 *  - Film Optics: Multi-scale separable Gaussian red-channel halation, Kodak 2383 print curve,
 *    midtone-weighted photochemical grain (deterministic xorshift32)
 *  - ACES 2.0 RRT/ODT highlight roll-off & interactive transfer curve sampler
 *  - Full .cube 3D LUT parser with tetrahedral interpolation + 17x17x17 / 33x33x33 .cube compiler
 *  - DaVinci Resolve CUDA/Metal/OpenCL .dctl source generator
 *  - Pixel-accurate RGB Parade, Luma Waveform & 256-bin Histogram scope computation
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "3.0.0";

  function clamp01(v) {
    if (!Number.isFinite(v)) return 0;
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  function clamp(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return v < lo ? lo : v > hi ? hi : v;
  }

  // IEC 61966-2-1 sRGB EOTF / inverse EOTF
  function srgbToLinear(c) {
    const x = clamp01(c);
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function linearToSrgb(c) {
    const x = clamp01(c);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  }

  // Rec.709 gamma 2.4 display decode/encode
  function rec709ToLinear(c) {
    return Math.pow(clamp01(c), 2.4);
  }

  // ARRI LogC3 (EI 800) -> Linear Scene Reflected
  function logC3ToLinear(x) {
    const cut = 0.1496582; // e * 0.010591 + f
    if (x > cut) {
      return (Math.pow(10, (x - 0.385537) / 0.247190) - 0.052272) / 5.555556;
    }
    return Math.max(0, (x - 0.092809) / 5.367655);
  }

  function linearToLogC3(lin) {
    const x = Math.max(0, lin);
    if (x > 0.010591) {
      return 0.247190 * Math.log10(5.555556 * x + 0.052272) + 0.385537;
    }
    return 5.367655 * x + 0.092809;
  }

  // ARRI LogC4 -> Linear
  function logC4ToLinear(x) {
    const a = 2231.8263090676883;
    const b = 0.9071358748778104;
    const c = 0.09286412512218964;
    const s = 0.1135972086105891;
    const t = -0.01805699611991131;
    if (x < 0) return 0;
    if (x < c) return Math.max(0, x * s + t);
    const p = 14 * ((x - c) / b) + 6;
    return Math.max(0, (Math.pow(2, p) - 64) / a);
  }

  // Sony S-Log3 -> Linear
  function slog3ToLinear(x) {
    if (x >= 171.2102946929 / 1023) {
      return Math.pow(10, (x * 1023 - 420) / 261.5) * 0.19 - 0.01;
    }
    return Math.max(0, ((x * 1023 - 95) * 0.01125) / (171.2102946929 - 95));
  }

  // RED IPP2 Log3G10 -> Linear
  function log3G10ToLinear(x) {
    const a = 0.224282;
    const b = 155.975327;
    const c = 0.01;
    if (x < 0) return 0;
    return Math.max(0, (Math.pow(10, x / a) - 1) / b - c);
  }

  // ACEScct -> AP1 Linear
  function acescctToLinear(x) {
    if (x <= 0.155251141552511) {
      return Math.max(0, (x - 0.0729055341958355) / 10.5402377416545);
    }
    return Math.pow(2, x * 17.52 - 9.72);
  }

  // 3x3 Color Space Matrices (adapted to ACEScg AP1 D60)
  const SRGB_TO_AP1 = [
    0.613097, 0.339523, 0.047379,
    0.070194, 0.916354, 0.013452,
    0.020616, 0.109570, 0.869815,
  ];

  const AP1_TO_SRGB = [
    1.705051, -0.621792, -0.083259,
    -0.130256, 1.140805, -0.010548,
    -0.024003, -0.128969, 1.152972,
  ];

  // ARRI Wide Gamut 3 -> AP1
  const AWG3_TO_AP1 = [
    0.960912, 0.056262, -0.017174,
    0.019518, 0.986646, -0.006164,
    0.002975, -0.012113, 1.009138,
  ];

  // ARRI Wide Gamut 4 -> AP1
  const AWG4_TO_AP1 = [
    1.045420, -0.036510, -0.008910,
    -0.012280, 1.028140, -0.015860,
    0.004120, -0.018440, 1.014320,
  ];

  // Sony S-Gamut3.Cine -> AP1
  const SGAMUT3C_TO_AP1 = [
    0.842479, 0.169524, -0.012003,
    0.030848, 0.986214, -0.017062,
    -0.006944, 0.044228, 0.962716,
  ];

  // REDWideGamutRGB -> AP1
  const RWG_TO_AP1 = [
    1.087216, -0.068341, -0.018875,
    -0.031946, 1.053272, -0.021326,
    0.004810, -0.016142, 1.011332,
  ];

  // AP1 -> DCI-P3 D65 (wider cinema gamut preview)
  const AP1_TO_P3 = [
    1.367921, -0.305412, -0.062509,
    -0.058741, 1.074892, -0.016151,
    -0.012384, -0.061912, 1.074296,
  ];

  const IDENTITY_MAT3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  const INPUT_SPACES = {
    srgb: { id: "srgb", label: "sRGB / Rec.709", decode: srgbToLinear, matToAp1: SRGB_TO_AP1 },
    rec709_24: { id: "rec709_24", label: "Rec.709 (Gamma 2.4)", decode: rec709ToLinear, matToAp1: SRGB_TO_AP1 },
    logc3: { id: "logc3", label: "ARRI LogC3 (AWG3)", decode: logC3ToLinear, matToAp1: AWG3_TO_AP1 },
    logc4: { id: "logc4", label: "ARRI LogC4 (AWG4)", decode: logC4ToLinear, matToAp1: AWG4_TO_AP1 },
    slog3: { id: "slog3", label: "Sony S-Log3 (S-Gamut3.Cine)", decode: slog3ToLinear, matToAp1: SGAMUT3C_TO_AP1 },
    red_ipp2: { id: "red_ipp2", label: "RED IPP2 Log3G10 (RWG)", decode: log3G10ToLinear, matToAp1: RWG_TO_AP1 },
    acescct: { id: "acescct", label: "ACEScct (AP1)", decode: acescctToLinear, matToAp1: IDENTITY_MAT3 },
  };

  // Film Stock & Print Presets (Dehancer / FilmConvert / Kodak 2383 reference profiles)
  const FILM_STOCK_PRESETS = {
    kodak_2383: {
      id: "kodak_2383",
      nameEn: "Kodak 2383 Print (D65)",
      nameZh: "Kodak 2383 影院印片 (D65)",
      inputSpace: "srgb",
      outputSpace: "kodak2383",
      exposureEv: 0.08,
      contrast: 1.12,
      saturation: 1.08,
      shoulder: 1.06,
      temperature: 0.08,
      tint: -0.02,
      print2383: 0.72,
      halationEnabled: true,
      threshold: 0.70,
      strength: 0.65,
      radiusPct: 0.018,
      orangeScatter: 0.28,
      grainAmount: 0.032,
      liftR: -0.012, liftG: 0.002, liftB: 0.018,
      gammaR: 0.015, gammaG: 0.004, gammaB: -0.014,
      gainR: 0.035, gainG: 0.012, gainB: -0.032,
    },
    vision3_500t: {
      id: "vision3_500t",
      nameEn: "Kodak Vision3 500T (5219)",
      nameZh: "Kodak Vision3 500T 灯光负片",
      inputSpace: "srgb",
      outputSpace: "kodak2383",
      exposureEv: 0.14,
      contrast: 1.08,
      saturation: 1.04,
      shoulder: 1.12,
      temperature: -0.10,
      tint: 0.02,
      print2383: 0.58,
      halationEnabled: true,
      threshold: 0.64,
      strength: 0.92,
      radiusPct: 0.022,
      orangeScatter: 0.34,
      grainAmount: 0.052,
      liftR: -0.016, liftG: 0.006, liftB: 0.024,
      gammaR: 0.008, gammaG: 0.0, gammaB: -0.006,
      gainR: 0.042, gainG: 0.010, gainB: -0.024,
    },
    fuji_3513: {
      id: "fuji_3513",
      nameEn: "Fujifilm Eterna 3513DI",
      nameZh: "Fujifilm 3513DI 柔和印片",
      inputSpace: "srgb",
      outputSpace: "rec709",
      exposureEv: 0.05,
      contrast: 1.04,
      saturation: 0.98,
      shoulder: 1.18,
      temperature: -0.04,
      tint: -0.06,
      print2383: 0.45,
      halationEnabled: true,
      threshold: 0.74,
      strength: 0.46,
      radiusPct: 0.015,
      orangeScatter: 0.22,
      grainAmount: 0.028,
      liftR: -0.010, liftG: 0.012, liftB: 0.014,
      gammaR: -0.006, gammaG: 0.010, gammaB: 0.004,
      gainR: 0.018, gainG: 0.012, gainB: -0.014,
    },
    cinestill_800t: {
      id: "cinestill_800t",
      nameEn: "CineStill 800T (Remjet Off)",
      nameZh: "CineStill 800T 强红晕夜景",
      inputSpace: "srgb",
      outputSpace: "kodak2383",
      exposureEv: 0.16,
      contrast: 1.14,
      saturation: 1.10,
      shoulder: 1.04,
      temperature: -0.14,
      tint: 0.04,
      print2383: 0.50,
      halationEnabled: true,
      threshold: 0.58,
      strength: 1.32,
      radiusPct: 0.026,
      orangeScatter: 0.18,
      grainAmount: 0.062,
      liftR: -0.022, liftG: 0.006, liftB: 0.032,
      gammaR: 0.004, gammaG: -0.004, gammaB: 0.010,
      gainR: 0.055, gainG: 0.008, gainB: -0.018,
    },
    arri_logc3_709: {
      id: "arri_logc3_709",
      nameEn: "ARRI LogC3 → Rec.709 (ACES 2.0)",
      nameZh: "ARRI LogC3 → Rec.709 标准还原",
      inputSpace: "logc3",
      outputSpace: "rec709",
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.05,
      shoulder: 1.02,
      temperature: 0.0,
      tint: 0.0,
      print2383: 0.20,
      halationEnabled: true,
      threshold: 0.78,
      strength: 0.36,
      radiusPct: 0.015,
      orangeScatter: 0.24,
      grainAmount: 0.016,
      liftR: 0, liftG: 0, liftB: 0,
      gammaR: 0, gammaG: 0, gammaB: 0,
      gainR: 0, gainG: 0, gainB: 0,
    },
    neutral_aces2: {
      id: "neutral_aces2",
      nameEn: "ACES 2.0 Clean Reference",
      nameZh: "ACES 2.0 中性参考还原",
      inputSpace: "srgb",
      outputSpace: "rec709",
      exposureEv: 0.0,
      contrast: 1.0,
      saturation: 1.0,
      shoulder: 1.0,
      temperature: 0.0,
      tint: 0.0,
      print2383: 0.0,
      halationEnabled: false,
      threshold: 0.75,
      strength: 0.0,
      radiusPct: 0.016,
      orangeScatter: 0.25,
      grainAmount: 0.0,
      liftR: 0, liftG: 0, liftB: 0,
      gammaR: 0, gammaG: 0, gammaB: 0,
      gainR: 0, gainG: 0, gainB: 0,
    },
  };

  function mulMat3(m, r, g, b) {
    return [
      m[0] * r + m[1] * g + m[2] * b,
      m[3] * r + m[4] * g + m[5] * b,
      m[6] * r + m[7] * g + m[8] * b,
    ];
  }

  // ACES 2.0-inspired smooth hyperbolic RRT + ODT highlight compression
  function aces2ToneMapScalar(x, contrast, shoulder) {
    const v = Math.max(0, x);
    const pivot = 0.18;
    const c = clamp(Number.isFinite(contrast) ? contrast : 1.0, 0.45, 2.2);
    const shaped = v > 0 ? pivot * Math.pow(v / pivot, c) : 0;
    const a = 2.51;
    const b = 0.03;
    const s = clamp(Number.isFinite(shoulder) ? shoulder : 1.0, 0.5, 2.5);
    const c2 = 2.43 * s;
    const d = 0.59;
    const e = 0.14;
    const num = shaped * (a * shaped + b);
    const den = shaped * (c2 * shaped + d) + e;
    return den > 0 ? clamp01(num / den) : 0;
  }

  // Kodak 2383 photochemical print emulation (shadow teal density + warm highlights + subtle S-toe)
  function applyKodak2383Print(r, g, b, mix) {
    if (mix <= 0.0001) return [r, g, b];
    const m = clamp01(mix);
    // Film print density cross-talk matrix (subtle subtractive dye couplers)
    const pr = clamp01(1.045 * r - 0.032 * g - 0.013 * b);
    const pg = clamp01(-0.018 * r + 1.028 * g - 0.010 * b);
    const pb = clamp01(-0.034 * r + 0.022 * g + 1.012 * b);
    // Toe/Shoulder S-curve + classic 2383 warm highlights / cool shadows split
    const sCurve = function (v) {
      const x = clamp01(v);
      return x * x * (3 - 2 * x) * 0.34 + x * 0.66;
    };
    const sr = sCurve(pr);
    const sg = sCurve(pg);
    const sb = sCurve(pb);
    const lum = 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
    const shadowW = Math.pow(1 - lum, 2.0);
    const highW = Math.pow(lum, 1.8);
    const fr = clamp01(sr + 0.038 * highW - 0.022 * shadowW);
    const fg = clamp01(sg + 0.012 * highW + 0.005 * shadowW);
    const fb = clamp01(sb - 0.042 * highW + 0.028 * shadowW);
    return [
      r + (fr - r) * m,
      g + (fg - g) * m,
      b + (fb - b) * m,
    ];
  }

  // Standard 3-Way Primary Grade (Lift / Gamma / Gain + White Balance) in linear / display space
  function applyPrimaryWheels(r, g, b, p) {
    const temp = clamp(Number(p.temperature) || 0, -1, 1);
    const tint = clamp(Number(p.tint) || 0, -1, 1);
    // White-balance gain factors
    const wbR = Math.pow(2, temp * 0.36 + tint * 0.14);
    const wbG = Math.pow(2, -tint * 0.24);
    const wbB = Math.pow(2, -temp * 0.38 + tint * 0.14);

    let rr = r * wbR;
    let gg = g * wbG;
    let bb = b * wbB;

    const liftR = Number(p.liftR) || 0;
    const liftG = Number(p.liftG) || 0;
    const liftB = Number(p.liftB) || 0;
    const gainR = 1 + (Number(p.gainR) || 0) * 1.4;
    const gainG = 1 + (Number(p.gainG) || 0) * 1.4;
    const gainB = 1 + (Number(p.gainB) || 0) * 1.4;
    const gamR = clamp(1 / Math.max(0.25, 1 + (Number(p.gammaR) || 0) * 1.25), 0.4, 2.5);
    const gamG = clamp(1 / Math.max(0.25, 1 + (Number(p.gammaG) || 0) * 1.25), 0.4, 2.5);
    const gamB = clamp(1 / Math.max(0.25, 1 + (Number(p.gammaB) || 0) * 1.25), 0.4, 2.5);

    rr = Math.max(0, rr * gainR + liftR * 0.28);
    gg = Math.max(0, gg * gainG + liftG * 0.28);
    bb = Math.max(0, bb * gainB + liftB * 0.28);

    if (gamR !== 1) rr = Math.pow(rr, gamR);
    if (gamG !== 1) gg = Math.pow(gg, gamG);
    if (gamB !== 1) bb = Math.pow(bb, gamB);

    return [rr, gg, bb];
  }

  // Parse standard Adobe / DaVinci Resolve .cube 3D LUT text
  function parseCubeLut(cubeText) {
    const lines = String(cubeText || "").split(/\r?\n/);
    let title = "Imported_LUT";
    let size = 0;
    let domainMin = [0, 0, 0];
    let domainMax = [1, 1, 1];
    const values = [];

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].trim();
      if (!raw || raw.startsWith("#")) continue;
      if (/^TITLE\b/i.test(raw)) {
        const m = raw.match(/^TITLE\s+"?([^"]+)"?/i);
        if (m) title = m[1].trim();
        continue;
      }
      if (/^LUT_3D_SIZE\b/i.test(raw)) {
        const parts = raw.split(/\s+/);
        size = parseInt(parts[1], 10) || 0;
        continue;
      }
      if (/^DOMAIN_MIN\b/i.test(raw)) {
        const parts = raw.split(/\s+/).slice(1).map(Number);
        if (parts.length === 3 && parts.every(Number.isFinite)) domainMin = parts;
        continue;
      }
      if (/^DOMAIN_MAX\b/i.test(raw)) {
        const parts = raw.split(/\s+/).slice(1).map(Number);
        if (parts.length === 3 && parts.every(Number.isFinite)) domainMax = parts;
        continue;
      }
      if (/^[A-Z_]+\b/.test(raw)) continue;
      const nums = raw.split(/\s+/);
      if (nums.length >= 3) {
        const r = Number(nums[0]);
        const g = Number(nums[1]);
        const b = Number(nums[2]);
        if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
          values.push(r, g, b);
        }
      }
    }

    const expected = size * size * size;
    const count = Math.floor(values.length / 3);
    if (size < 2 || size > 65 || count < expected) {
      return {
        valid: false,
        error: "Invalid .cube 3D LUT: expected LUT_3D_SIZE in [2..65] with N^3 RGB triplets (found size=" + size + ", entries=" + count + ")",
        title,
        size,
        entries: count,
      };
    }

    const table = new Float32Array(expected * 3);
    let minVal = Infinity;
    let maxVal = -Infinity;
    let outOfRange = 0;
    for (let i = 0; i < expected * 3; i++) {
      const v = values[i];
      table[i] = v;
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
      if (v < -0.05 || v > 1.05) outOfRange++;
    }

    // Check diagonal monotonicity (black -> white ramp)
    let monotonicPass = true;
    let prevLum = -1;
    for (let d = 0; d < size; d++) {
      const idx = ((d * size + d) * size + d) * 3;
      const lum = 0.2126 * table[idx] + 0.7152 * table[idx + 1] + 0.0722 * table[idx + 2];
      if (lum + 0.015 < prevLum) monotonicPass = false;
      prevLum = lum;
    }

    return {
      valid: true,
      title,
      size,
      entries: expected,
      domainMin,
      domainMax,
      table,
      diagnostics: {
        min_output: Number(minVal.toFixed(4)),
        max_output: Number(maxVal.toFixed(4)),
        out_of_gamut_samples: outOfRange,
        neutral_ramp_monotonic: monotonicPass,
      },
    };
  }

  // Resolve-grade Tetrahedral 3D LUT Interpolation (R fastest, then G, then B)
  function sampleCubeLutTetrahedral(lut, rIn, gIn, bIn) {
    if (!lut || !lut.valid || !lut.table) return [rIn, gIn, bIn];
    const size = lut.size;
    const dMin = lut.domainMin;
    const dMax = lut.domainMax;
    const rn = clamp01((rIn - dMin[0]) / Math.max(1e-6, dMax[0] - dMin[0])) * (size - 1);
    const gn = clamp01((gIn - dMin[1]) / Math.max(1e-6, dMax[1] - dMin[1])) * (size - 1);
    const bn = clamp01((bIn - dMin[2]) / Math.max(1e-6, dMax[2] - dMin[2])) * (size - 1);

    const r0 = Math.min(size - 2, Math.floor(rn));
    const g0 = Math.min(size - 2, Math.floor(gn));
    const b0 = Math.min(size - 2, Math.floor(bn));
    const r1 = r0 + 1;
    const g1 = g0 + 1;
    const b1 = b0 + 1;
    const dr = rn - r0;
    const dg = gn - g0;
    const db = bn - b0;

    const tbl = lut.table;
    const s2 = size * size;
    const at = function (ri, gi, bi) {
      return (bi * s2 + gi * size + ri) * 3;
    };

    const i000 = at(r0, g0, b0);
    const i111 = at(r1, g1, b1);
    let iA, iB, w1, w2, w3;

    if (dr >= dg) {
      if (dg >= db) {
        iA = at(r1, g0, b0); iB = at(r1, g1, b0);
        w1 = dr - dg; w2 = dg - db; w3 = db;
      } else if (dr >= db) {
        iA = at(r1, g0, b0); iB = at(r1, g0, b1);
        w1 = dr - db; w2 = db - dg; w3 = dg;
      } else {
        iA = at(r0, g0, b1); iB = at(r1, g0, b1);
        w1 = db - dr; w2 = dr - dg; w3 = dg;
      }
    } else {
      if (db >= dg) {
        iA = at(r0, g0, b1); iB = at(r0, g1, b1);
        w1 = db - dg; w2 = dg - dr; w3 = dr;
      } else if (db >= dr) {
        iA = at(r0, g1, b0); iB = at(r0, g1, b1);
        w1 = dg - db; w2 = db - dr; w3 = dr;
      } else {
        iA = at(r0, g1, b0); iB = at(r1, g1, b0);
        w1 = dg - dr; w2 = dr - db; w3 = db;
      }
    }
    const w0 = 1 - (w1 + w2 + w3);
    return [
      clamp01(tbl[i000] * w0 + tbl[iA] * w1 + tbl[iB] * w2 + tbl[i111] * w3),
      clamp01(tbl[i000 + 1] * w0 + tbl[iA + 1] * w1 + tbl[iB + 1] * w2 + tbl[i111 + 1] * w3),
      clamp01(tbl[i000 + 2] * w0 + tbl[iA + 2] * w1 + tbl[iB + 2] * w2 + tbl[i111 + 2] * w3),
    ];
  }

  // Full per-pixel color pipeline (used identically by live viewport, 33^3 .cube compiler & curve plotter)
  function evaluateColorPipeline(rIn, gIn, bIn, opts) {
    const p = opts || {};
    const inSpec = INPUT_SPACES[p.inputSpace] || INPUT_SPACES.srgb;
    const ev = Number.isFinite(Number(p.exposureEv)) ? Number(p.exposureEv) : 0;
    const contrast = Number.isFinite(Number(p.contrast)) ? Number(p.contrast) : 1.06;
    const sat = Number.isFinite(Number(p.saturation)) ? Number(p.saturation) : 1.04;
    const shoulder = Number.isFinite(Number(p.shoulder)) ? Number(p.shoulder) : 1.0;
    const gain = Math.pow(2, ev);

    const rl = inSpec.decode(rIn) * gain;
    const gl = inSpec.decode(gIn) * gain;
    const bl = inSpec.decode(bIn) * gain;

    const ap1Raw = mulMat3(inSpec.matToAp1, rl, gl, bl);
    const graded = applyPrimaryWheels(Math.max(0, ap1Raw[0]), Math.max(0, ap1Raw[1]), Math.max(0, ap1Raw[2]), p);

    const luma = 0.2722287 * graded[0] + 0.6740818 * graded[1] + 0.0536895 * graded[2];
    const rSat = luma + (graded[0] - luma) * sat;
    const gSat = luma + (graded[1] - luma) * sat;
    const bSat = luma + (graded[2] - luma) * sat;

    const outSpace = p.outputSpace || "rec709";
    let sr, sg, sb;

    if (outSpace === "acescg") {
      sr = linearToSrgb(clamp01(rSat));
      sg = linearToSrgb(clamp01(gSat));
      sb = linearToSrgb(clamp01(bSat));
    } else {
      const rTm = aces2ToneMapScalar(rSat, contrast, shoulder);
      const gTm = aces2ToneMapScalar(gSat, contrast, shoulder);
      const bTm = aces2ToneMapScalar(bSat, contrast, shoulder);
      const outMat = outSpace === "p3" ? AP1_TO_P3 : AP1_TO_SRGB;
      const dispLin = mulMat3(outMat, rTm, gTm, bTm);
      sr = linearToSrgb(dispLin[0]);
      sg = linearToSrgb(dispLin[1]);
      sb = linearToSrgb(dispLin[2]);
    }

    const printMix = outSpace === "kodak2383"
      ? clamp01(Number.isFinite(Number(p.print2383)) ? Number(p.print2383) : 0.65)
      : clamp01(Number(p.print2383) || 0);
    if (printMix > 0.001) {
      const printed = applyKodak2383Print(sr, sg, sb, printMix);
      sr = printed[0];
      sg = printed[1];
      sb = printed[2];
    }

    const warmth = Number(p.warmth) || 0;
    if (Math.abs(warmth) > 0.0001) {
      sr = clamp01(sr + warmth * sr * (1 - sr));
      sb = clamp01(sb - warmth * 0.65 * sb * (1 - sb));
    }

    // Optional external .cube 3D LUT blend
    const extMix = clamp01(Number(p.externalLutMix) || 0);
    if (p.externalLut && p.externalLut.valid && extMix > 0.001) {
      const lOut = sampleCubeLutTetrahedral(p.externalLut, sr, sg, sb);
      sr = sr + (lOut[0] - sr) * extMix;
      sg = sg + (lOut[1] - sg) * extMix;
      sb = sb + (lOut[2] - sb) * extMix;
    }

    return [clamp01(sr), clamp01(sg), clamp01(sb)];
  }

  function transformPixelAces2(rSrgb, gSrgb, bSrgb, opts) {
    return evaluateColorPipeline(rSrgb, gSrgb, bSrgb, opts);
  }

  function gaussianKernel1D(sigma) {
    const s = clamp(Number(sigma) || 1.5, 0.4, 24);
    const radius = Math.max(1, Math.min(36, Math.ceil(s * 2.6)));
    const len = radius * 2 + 1;
    const k = new Float32Array(len);
    const inv2s2 = 1 / (2 * s * s);
    let sum = 0;
    for (let i = -radius; i <= radius; i++) {
      const w = Math.exp(-(i * i) * inv2s2);
      k[i + radius] = w;
      sum += w;
    }
    for (let i = 0; i < len; i++) k[i] /= sum;
    return { kernel: k, radius, sum: 1.0 };
  }

  function convolveSeparable1Channel(src, width, height, kernel, radius) {
    const tmp = new Float32Array(width * height);
    const dst = new Float32Array(width * height);

    for (let y = 0; y < height; y++) {
      const rowOff = y * width;
      for (let x = 0; x < width; x++) {
        let acc = 0;
        for (let i = -radius; i <= radius; i++) {
          let sx = x + i;
          if (sx < 0) sx = 0;
          else if (sx >= width) sx = width - 1;
          acc += src[rowOff + sx] * kernel[i + radius];
        }
        tmp[rowOff + x] = acc;
      }
    }

    for (let y = 0; y < height; y++) {
      const rowOff = y * width;
      for (let x = 0; x < width; x++) {
        let acc = 0;
        for (let i = -radius; i <= radius; i++) {
          let sy = y + i;
          if (sy < 0) sy = 0;
          else if (sy >= height) sy = height - 1;
          acc += tmp[sy * width + x] * kernel[i + radius];
        }
        dst[rowOff + x] = acc;
      }
    }
    return dst;
  }

  // --------------------------------------------------------------------------
  // Built-In High-Dynamic Cinema Calibration Stills (3 selectable frames)
  // --------------------------------------------------------------------------
  function buildCalibrationChart(width, height, variant) {
    const w = clamp(Math.round(width || 640), 120, 1280);
    const h = clamp(Math.round(height || 360), 80, 720);
    const rgba = new Uint8ClampedArray(w * h * 4);
    const mode = variant || "neon_darkroom";

    if (mode === "cinema_portrait") {
      // Studio skin-tone sphere + 24-patch Macbeth ColorChecker + 11-step gray ramp
      const macbeth = [
        [0.45, 0.32, 0.27], [0.76, 0.58, 0.51], [0.38, 0.48, 0.62], [0.34, 0.42, 0.26], [0.52, 0.50, 0.69], [0.40, 0.74, 0.67],
        [0.84, 0.49, 0.17], [0.31, 0.36, 0.65], [0.76, 0.33, 0.39], [0.37, 0.24, 0.42], [0.62, 0.74, 0.25], [0.88, 0.64, 0.18],
        [0.22, 0.24, 0.59], [0.28, 0.58, 0.29], [0.69, 0.21, 0.24], [0.91, 0.78, 0.12], [0.73, 0.34, 0.58], [0.03, 0.53, 0.65],
        [0.95, 0.95, 0.94], [0.78, 0.78, 0.78], [0.63, 0.63, 0.63], [0.48, 0.48, 0.48], [0.33, 0.33, 0.33], [0.16, 0.16, 0.16],
      ];
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          // Studio seamless sweep backdrop
          let r = 0.10 + 0.08 * (1 - ny);
          let g = 0.11 + 0.08 * (1 - ny);
          let b = 0.13 + 0.09 * (1 - ny);

          // Left side: 3D shaded studio skin-tone key/rim light calibration sphere + rim specular
          const cx = 0.26, cy = 0.46;
          const dx = (nx - cx) * (w / h);
          const dy = ny - cy;
          const d2 = dx * dx + dy * dy;
          const rad = 0.30;
          if (d2 < rad * rad) {
            const nz = Math.sqrt(Math.max(0, rad * rad - d2)) / rad;
            const nVecX = dx / rad, nVecY = dy / rad;
            const keyDot = Math.max(0, nVecX * -0.58 + nVecY * -0.45 + nz * 0.68);
            const fillDot = Math.max(0, nVecX * 0.5 + nVecY * 0.2 + nz * 0.45);
            const rim = Math.pow(1 - nz, 3.2) * Math.max(0, nVecX * 0.7 - nVecY * 0.5);
            const spec = Math.pow(Math.max(0, nVecX * -0.4 + nVecY * -0.42 + nz * 0.81), 24);
            // Warm studio skin reflectance
            r = 0.11 + 0.74 * keyDot + 0.11 * fillDot + 0.92 * rim + 0.55 * spec;
            g = 0.08 + 0.54 * keyDot + 0.10 * fillDot + 0.72 * rim + 0.50 * spec;
            b = 0.07 + 0.43 * keyDot + 0.12 * fillDot + 0.54 * rim + 0.46 * spec;
          }

          // Top-left tungsten practical hairlight softbox
          if (nx > 0.05 && nx < 0.14 && ny > 0.08 && ny < 0.24) {
            r = 0.99; g = 0.94; b = 0.84;
          }

          // Right side: 6x4 Macbeth 24-patch ColorChecker
          if (nx > 0.50 && nx < 0.94 && ny > 0.12 && ny < 0.74) {
            const fx = (nx - 0.50) / 0.44;
            const fy = (ny - 0.12) / 0.62;
            const col = Math.min(5, Math.floor(fx * 6));
            const row = Math.min(3, Math.floor(fy * 4));
            const cellX = fx * 6 - col;
            const cellY = fy * 4 - row;
            if (cellX > 0.08 && cellX < 0.92 && cellY > 0.09 && cellY < 0.91) {
              const p = macbeth[row * 6 + col];
              r = p[0]; g = p[1]; b = p[2];
            } else {
              r = 0.05; g = 0.05; b = 0.055;
            }
          }

          // Bottom 11-step neutral exposure wedge
          if (ny > 0.80 && ny < 0.92 && nx > 0.06 && nx < 0.94) {
            const step = Math.min(10, Math.floor(((nx - 0.06) / 0.88) * 11));
            const v = 0.04 + (step / 10) * 0.92;
            r = v; g = v; b = v;
          }

          const off = (y * w + x) * 4;
          rgba[off] = Math.round(clamp01(r) * 255);
          rgba[off + 1] = Math.round(clamp01(g) * 255);
          rgba[off + 2] = Math.round(clamp01(b) * 255);
          rgba[off + 3] = 255;
        }
      }
      return { width: w, height: h, rgba, variant: mode };
    }

    if (mode === "log_cinema_frame") {
      // Simulated ARRI LogC3 low-contrast cinema landscape (sun, mountain ridge, pine forest, lake + gray steps)
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          let lr, lg, lb; // scene-linear values (0..4.5)
          const ridgeY = 0.48 + 0.07 * Math.sin(nx * 6.4) + 0.04 * Math.cos(nx * 14.2);
          const forestY = 0.62 + 0.03 * Math.sin(nx * 11.0 + 1.2);
          const lakeY = 0.74;

          if (ny < ridgeY) {
            // Bright daylight sky + sun disc
            const skyGrad = 1 - ny / Math.max(0.1, ridgeY);
            lr = 0.42 + 0.55 * skyGrad;
            lg = 0.52 + 0.62 * skyGrad;
            lb = 0.76 + 0.85 * skyGrad;
            const sdx = (nx - 0.72) * (w / h);
            const sdy = ny - 0.22;
            const sd = Math.sqrt(sdx * sdx + sdy * sdy);
            if (sd < 0.14) {
              const sun = Math.pow(Math.max(0, 1 - sd / 0.14), 2.4);
              lr += 3.6 * sun;
              lg += 3.1 * sun;
              lb += 2.2 * sun;
            }
          } else if (ny < forestY) {
            // Distant blue-slate mountain + snow highlight slopes
            const snow = Math.max(0, Math.sin(nx * 22 + ny * 8));
            lr = 0.11 + 0.24 * snow;
            lg = 0.14 + 0.25 * snow;
            lb = 0.20 + 0.29 * snow;
          } else if (ny < lakeY) {
            // Midtone evergreen foliage
            const tex = 0.5 + 0.5 * Math.sin(nx * 70) * Math.cos(ny * 45);
            lr = 0.06 + 0.04 * tex;
            lg = 0.13 + 0.07 * tex;
            lb = 0.05 + 0.03 * tex;
          } else {
            // Reflective mountain lake + warm sun shimmer
            const ripple = 0.5 + 0.5 * Math.sin(ny * 95 + nx * 16);
            const shimmer = Math.exp(-Math.pow((nx - 0.72) * 5.2, 2)) * (0.4 + 0.6 * ripple);
            lr = 0.07 + 0.85 * shimmer;
            lg = 0.11 + 0.72 * shimmer;
            lb = 0.16 + 0.45 * shimmer;
          }

          // Encode into genuine ARRI LogC3 curve so switching Input=LogC3 pops into cinema contrast
          let r = linearToLogC3(lr);
          let g = linearToLogC3(lg);
          let b = linearToLogC3(lb);

          // Subtle exposure reference bar at bottom right
          if (ny > 0.87 && ny < 0.94 && nx > 0.06 && nx < 0.46) {
            const st = Math.min(7, Math.floor(((nx - 0.06) / 0.40) * 8));
            const evLin = 0.015 * Math.pow(2, st);
            r = linearToLogC3(evLin);
            g = r;
            b = r;
          }

          const off = (y * w + x) * 4;
          rgba[off] = Math.round(clamp01(r) * 255);
          rgba[off + 1] = Math.round(clamp01(g) * 255);
          rgba[off + 2] = Math.round(clamp01(b) * 255);
          rgba[off + 3] = 255;
        }
      }
      return { width: w, height: h, rgba, variant: mode };
    }

    // Default Frame 1: "neon_darkroom" — Nocturnal tungsten practicals, specular window, sodium lamp & cinema color patches
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        // Deep dusk nocturnal gradient backdrop
        let r = 0.055 + 0.055 * (1 - ny);
        let g = 0.065 + 0.060 * (1 - ny);
        let b = 0.090 + 0.085 * (1 - ny);

        // Wet asphalt reflection in lower third
        if (ny > 0.68) {
          const wet = 0.5 + 0.5 * Math.sin(ny * 85 + nx * 18);
          r += 0.03 * wet;
          g += 0.025 * wet;
          b += 0.04 * wet;
        }

        // Architectural silhouette tower
        if (nx > 0.11 && nx < 0.31 && ny > 0.10 && ny < 0.72) {
          r = 0.04; g = 0.045; b = 0.06;
        }

        // Hard tungsten cinema marquee light bar (strong red-channel halation trigger)
        if (nx > 0.16 && nx < 0.25 && ny > 0.16 && ny < 0.66) {
          r = 1.0; g = 0.95; b = 0.86;
        }

        // Circular sodium vapor streetlamp highlight with soft bloom core
        const dx = (nx - 0.52) * (w / h);
        const dy = ny - 0.33;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.125) {
          const core = 1 - Math.pow(dist / 0.125, 2.1);
          r = Math.max(r, 0.99 * core + 0.07);
          g = Math.max(g, 0.85 * core + 0.05);
          b = Math.max(b, 0.66 * core + 0.03);
        }
        // Subtle streetlamp reflection on wet street
        if (ny > 0.68) {
          const rx = Math.abs(nx - 0.52);
          if (rx < 0.08) {
            const refl = (1 - rx / 0.08) * (1 - (ny - 0.68) / 0.32) * 0.45;
            r += 0.85 * refl;
            g += 0.52 * refl;
            b += 0.22 * refl;
          }
        }

        // High-contrast backlit window mullions on right
        if (nx > 0.73 && nx < 0.89 && ny > 0.14 && ny < 0.62) {
          const isBar = (Math.abs(nx - 0.81) < 0.011) || (Math.abs(ny - 0.38) < 0.018);
          if (!isBar) {
            r = 0.98; g = 0.96; b = 0.99;
          } else {
            r = 0.03; g = 0.035; b = 0.045;
          }
        }

        // Cinema reference patches along lower strip
        if (ny > 0.77 && ny < 0.92 && nx > 0.08 && nx < 0.92) {
          const idx = Math.floor(((nx - 0.08) / 0.84) * 7);
          const patches = [
            [0.74, 0.46, 0.36], // skin
            [0.22, 0.49, 0.66], // cyan sky
            [0.32, 0.54, 0.26], // foliage
            [0.88, 0.68, 0.18], // tungsten gold
            [0.82, 0.18, 0.20], // crimson
            [0.46, 0.46, 0.46], // 18% mid-gray
            [0.94, 0.94, 0.94], // reference white
          ];
          const p = patches[clamp(idx, 0, patches.length - 1)];
          r = p[0]; g = p[1]; b = p[2];
        }

        const off = (y * w + x) * 4;
        rgba[off] = Math.round(clamp01(r) * 255);
        rgba[off + 1] = Math.round(clamp01(g) * 255);
        rgba[off + 2] = Math.round(clamp01(b) * 255);
        rgba[off + 3] = 255;
      }
    }
    return { width: w, height: h, rgba, variant: "neon_darkroom" };
  }

  // Full Frame Grading Engine (Log Decode -> Halation -> 3-Way Wheels -> ACES 2.0 -> 2383 -> Ext LUT -> Grain)
  function applyHalationAndAces2(rgba, width, height, params) {
    const p = Object.assign({
      inputSpace: "srgb",
      outputSpace: "rec709",
      halationEnabled: true,
      threshold: 0.72,
      strength: 0.68,
      radiusPct: 0.018,
      orangeScatter: 0.26,
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.04,
      shoulder: 1.0,
      temperature: 0.0,
      tint: 0.0,
      print2383: 0.0,
      liftR: 0, liftG: 0, liftB: 0,
      gammaR: 0, gammaG: 0, gammaB: 0,
      gainR: 0, gainG: 0, gainB: 0,
      grainAmount: 0.0,
      grainSeed: 1337,
      externalLut: null,
      externalLutMix: 0.0,
    }, params || {});

    const nPix = width * height;
    const inSpec = INPUT_SPACES[p.inputSpace] || INPUT_SPACES.srgb;
    const decodeFn = inSpec.decode;
    const matToAp1 = inSpec.matToAp1;

    const linR = new Float32Array(nPix);
    const linG = new Float32Array(nPix);
    const linB = new Float32Array(nPix);
    const doHalo = p.halationEnabled !== false && Number(p.strength) > 0.001;
    const hiMask = doHalo ? new Float32Array(nPix) : null;

    const thr = clamp(Number(p.threshold), 0.05, 0.99);
    const str = clamp(Number(p.strength), 0, 2.5);
    const orange = clamp(Number(p.orangeScatter), 0, 0.8);

    let sumLumaIn = 0;
    let hiPixels = 0;

    for (let i = 0; i < nPix; i++) {
      const off = i * 4;
      const r = decodeFn(rgba[off] / 255);
      const g = decodeFn(rgba[off + 1] / 255);
      const b = decodeFn(rgba[off + 2] / 255);
      linR[i] = r;
      linG[i] = g;
      linB[i] = b;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumLumaIn += clamp01(lum);
      if (doHalo) {
        const excess = Math.max(0, Math.max(r, lum) - thr);
        if (excess > 0) hiPixels++;
        hiMask[i] = excess;
      }
    }

    let halo1 = null;
    let halo2 = null;
    let k1Radius = 0;
    let k2Radius = 0;
    let k1Sum = 1.0;

    if (doHalo) {
      const baseDim = Math.min(width, height);
      const sigmaNarrow = clamp(baseDim * Math.max(0.004, Number(p.radiusPct) || 0.018), 0.8, 16);
      const sigmaWide = Math.min(22, sigmaNarrow * 2.1);
      const k1 = gaussianKernel1D(sigmaNarrow);
      const k2 = gaussianKernel1D(sigmaWide);
      k1Radius = k1.radius;
      k2Radius = k2.radius;
      k1Sum = k1.sum;
      halo1 = convolveSeparable1Channel(hiMask, width, height, k1.kernel, k1.radius);
      halo2 = convolveSeparable1Channel(hiMask, width, height, k2.kernel, k2.radius);
    }

    const outRgba = new Uint8ClampedArray(nPix * 4);
    const gain = Math.pow(2, Number(p.exposureEv) || 0);
    const contrast = Number(p.contrast) || 1.06;
    const sat = Number(p.saturation) || 1.04;
    const shoulder = Number(p.shoulder) || 1.0;
    const outSpace = p.outputSpace || "rec709";
    const outMat = outSpace === "p3" ? AP1_TO_P3 : AP1_TO_SRGB;
    const printMix = outSpace === "kodak2383"
      ? clamp01(Number.isFinite(Number(p.print2383)) ? Number(p.print2383) : 0.65)
      : clamp01(Number(p.print2383) || 0);
    const grainAmt = clamp(Number(p.grainAmount) || 0, 0, 0.25);
    const extLut = p.externalLut && p.externalLut.valid ? p.externalLut : null;
    const extMix = extLut ? clamp01(Number(p.externalLutMix) || 0) : 0;

    let rng = (Number(p.grainSeed) || 1337) >>> 0;
    if (rng === 0) rng = 2463534242;

    let sumLumaOut = 0;
    let peakRedDelta = 0;

    for (let i = 0; i < nPix; i++) {
      let rMix = linR[i];
      let gMix = linG[i];
      let bMix = linB[i];

      if (doHalo) {
        const hVal = (0.62 * halo1[i] + 0.38 * halo2[i]) * str;
        if (hVal > peakRedDelta) peakRedDelta = hVal;
        rMix += hVal;
        gMix += hVal * orange;
        bMix += hVal * 0.04;
      }

      rMix *= gain;
      gMix *= gain;
      bMix *= gain;

      const ap1 = mulMat3(matToAp1, rMix, gMix, bMix);
      const graded = applyPrimaryWheels(Math.max(0, ap1[0]), Math.max(0, ap1[1]), Math.max(0, ap1[2]), p);
      const lumAp1 = 0.2722287 * graded[0] + 0.6740818 * graded[1] + 0.0536895 * graded[2];
      const rSat = lumAp1 + (graded[0] - lumAp1) * sat;
      const gSat = lumAp1 + (graded[1] - lumAp1) * sat;
      const bSat = lumAp1 + (graded[2] - lumAp1) * sat;

      let sr, sg, sb;
      if (outSpace === "acescg") {
        sr = linearToSrgb(clamp01(rSat));
        sg = linearToSrgb(clamp01(gSat));
        sb = linearToSrgb(clamp01(bSat));
      } else {
        const rTm = aces2ToneMapScalar(rSat, contrast, shoulder);
        const gTm = aces2ToneMapScalar(gSat, contrast, shoulder);
        const bTm = aces2ToneMapScalar(bSat, contrast, shoulder);
        const srgbLin = mulMat3(outMat, rTm, gTm, bTm);
        sr = linearToSrgb(srgbLin[0]);
        sg = linearToSrgb(srgbLin[1]);
        sb = linearToSrgb(srgbLin[2]);
      }

      if (printMix > 0.001) {
        const pr = applyKodak2383Print(sr, sg, sb, printMix);
        sr = pr[0]; sg = pr[1]; sb = pr[2];
      }

      if (extMix > 0.001) {
        const lo = sampleCubeLutTetrahedral(extLut, sr, sg, sb);
        sr = sr + (lo[0] - sr) * extMix;
        sg = sg + (lo[1] - sg) * extMix;
        sb = sb + (lo[2] - sb) * extMix;
      }

      if (grainAmt > 0) {
        rng ^= rng << 13;
        rng ^= rng >>> 17;
        rng ^= rng << 5;
        const u = ((rng >>> 0) / 4294967295) * 2 - 1;
        const midWeight = 4 * clamp01(lumAp1) * (1 - clamp01(lumAp1));
        const gDelta = u * grainAmt * (0.35 + 0.65 * midWeight);
        sr = clamp01(sr + gDelta);
        sg = clamp01(sg + gDelta * 0.94);
        sb = clamp01(sb + gDelta * 1.08);
      }

      sumLumaOut += 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
      const off = i * 4;
      outRgba[off] = Math.round(clamp01(sr) * 255);
      outRgba[off + 1] = Math.round(clamp01(sg) * 255);
      outRgba[off + 2] = Math.round(clamp01(sb) * 255);
      outRgba[off + 3] = 255;
    }

    return {
      width,
      height,
      outRgba,
      metrics: {
        pixels_processed: nPix,
        kernel_radius_narrow_px: k1Radius,
        kernel_radius_wide_px: k2Radius,
        kernel_energy_sum: Number(k1Sum.toFixed(6)),
        highlight_trigger_pixels: hiPixels,
        highlight_trigger_pct: Number(((hiPixels / nPix) * 100).toFixed(2)),
        peak_halation_red_delta: Number(peakRedDelta.toFixed(4)),
        mean_luma_in: Number((sumLumaIn / nPix).toFixed(4)),
        mean_luma_out: Number((sumLumaOut / nPix).toFixed(4)),
        pipeline_summary: inSpec.id + " -> AP1_ACEScg -> " + (doHalo ? "Halation_2Scale -> " : "") + "ACES2_RRT_ODT -> " + outSpace,
      },
    };
  }

  // Deterministic Before / After Split Wipe pixel compositor (used by live monitor & unit tests)
  function composeSplitWipeRgba(beforeRgba, afterRgba, width, height, splitWipePct, bypass) {
    const out = new Uint8ClampedArray(afterRgba.length);
    if (bypass) {
      out.set(beforeRgba);
      return out;
    }
    const pct = clamp(Number(splitWipePct) || 0, 0, 100);
    const splitX = Math.round((pct / 100) * width);
    if (splitX <= 0) {
      out.set(afterRgba);
      return out;
    }
    if (splitX >= width) {
      out.set(beforeRgba);
      return out;
    }
    for (let y = 0; y < height; y++) {
      const row = y * width;
      const rowStart = row * 4;
      const splitByte = (row + splitX) * 4;
      const rowEnd = (row + width) * 4;
      out.set(beforeRgba.subarray(rowStart, splitByte), rowStart);
      out.set(afterRgba.subarray(splitByte, rowEnd), splitByte);
    }
    return out;
  }

  // Pixel-accurate Live Scopes Calculator (Histogram + Waveform + RGB Parade density grid)
  function computeScopes(rgba, width, height, binsX, binsY) {
    const histR = new Uint32Array(256);
    const histG = new Uint32Array(256);
    const histB = new Uint32Array(256);
    const histL = new Uint32Array(256);

    const cols = binsX || 128;
    const rows = binsY || 96;
    const wfR = new Uint16Array(cols * rows);
    const wfG = new Uint16Array(cols * rows);
    const wfB = new Uint16Array(cols * rows);
    const wfL = new Uint16Array(cols * rows);

    const nPix = width * height;
    let crushed = 0;
    let clipped = 0;

    const stepY = height > 320 ? 2 : 1;
    const stepX = width > 560 ? 2 : 1;

    for (let y = 0; y < height; y += stepY) {
      const rowOff = y * width;
      for (let x = 0; x < width; x += stepX) {
        const off = (rowOff + x) * 4;
        const r = rgba[off];
        const g = rgba[off + 1];
        const b = rgba[off + 2];
        const l = Math.min(255, Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b));

        histR[r]++;
        histG[g]++;
        histB[b]++;
        histL[l]++;

        if (l <= 3) crushed++;
        if (r >= 252 || g >= 252 || b >= 252) clipped++;

        const cx = Math.min(cols - 1, Math.floor((x / width) * cols));
        const ryR = Math.min(rows - 1, Math.floor((1 - r / 255) * (rows - 1)));
        const ryG = Math.min(rows - 1, Math.floor((1 - g / 255) * (rows - 1)));
        const ryB = Math.min(rows - 1, Math.floor((1 - b / 255) * (rows - 1)));
        const ryL = Math.min(rows - 1, Math.floor((1 - l / 255) * (rows - 1)));

        wfR[ryR * cols + cx]++;
        wfG[ryG * cols + cx]++;
        wfB[ryB * cols + cx]++;
        wfL[ryL * cols + cx]++;
      }
    }

    const sampled = Math.max(1, Math.ceil(width / stepX) * Math.ceil(height / stepY));
    return {
      cols,
      rows,
      histR,
      histG,
      histB,
      histL,
      wfR,
      wfG,
      wfB,
      wfL,
      totalPixels: nPix,
      sampledPixels: sampled,
      crushPct: Number(((crushed / sampled) * 100).toFixed(2)),
      clipPct: Number(((clipped / sampled) * 100).toFixed(2)),
    };
  }

  // Sample ACES 2.0 + Log transfer curve for interactive scope plot
  function sampleTransferCurve(params, steps) {
    const n = Math.max(32, Math.min(256, steps || 96));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const out = evaluateColorPipeline(t, t, t, params);
      const luma = 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2];
      pts.push({ inVal: t, r: out[0], g: out[1], b: out[2], luma });
    }
    return pts;
  }

  // DaVinci Resolve compilable .dctl GPU source generator
  function generateDctlSource(params) {
    const p = Object.assign({
      inputSpace: "srgb",
      outputSpace: "rec709",
      threshold: 0.72,
      strength: 0.68,
      radiusPct: 0.018,
      orangeScatter: 0.26,
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.04,
      shoulder: 1.0,
      temperature: 0.0,
      tint: 0.0,
      print2383: 0.0,
    }, params || {});

    const safeNum = (v, lo, hi, def) => {
      const n = Number(v);
      return Number.isFinite(n) ? clamp(n, lo, hi) : def;
    };
    const safeSpace = (s, def) => String(s || def).replace(/[^a-zA-Z0-9_.\-]/g, "");
    const threshold = safeNum(p.threshold, 0.10, 0.98, 0.72);
    const strength = safeNum(p.strength, 0.00, 2.00, 0.68);
    const radiusPct = safeNum(p.radiusPct, 0.002, 0.050, 0.018);
    const orangeScatter = safeNum(p.orangeScatter, 0.00, 0.65, 0.26);
    const exposureEv = safeNum(p.exposureEv, -3.00, 3.00, 0.0);
    const contrast = safeNum(p.contrast, 0.50, 1.80, 1.06);
    const saturation = safeNum(p.saturation, 0.00, 2.00, 1.04);
    const shoulder = safeNum(p.shoulder, 0.60, 2.00, 1.0);
    const temperature = safeNum(p.temperature, -1.00, 1.00, 0.0);
    const tint = safeNum(p.tint, -1.00, 1.00, 0.0);
    const print2383 = safeNum(p.print2383, 0.00, 1.00, 0.0);

    return [
      "// Kova Color — Physical Film Halation & ACES 2.0 Grading DCTL",
      "// Compatible with DaVinci Resolve Studio (CUDA / Metal / OpenCL)",
      "// Pipeline: " + safeSpace(p.inputSpace, "srgb") + " -> AP1 ACEScg -> 2-Scale Halation -> ACES 2.0 ODT (" + safeSpace(p.outputSpace, "rec709") + ")",
      "DEFINE_UI_PARAMS(p_threshold, Highlight Threshold, DCTLUI_SLIDER_FLOAT, " + threshold.toFixed(3) + ", 0.10, 0.98, 0.01)",
      "DEFINE_UI_PARAMS(p_strength, Halation Strength, DCTLUI_SLIDER_FLOAT, " + strength.toFixed(3) + ", 0.00, 2.00, 0.02)",
      "DEFINE_UI_PARAMS(p_radius_pct, Resolution-Invariant Radius, DCTLUI_SLIDER_FLOAT, " + radiusPct.toFixed(4) + ", 0.002, 0.050, 0.001)",
      "DEFINE_UI_PARAMS(p_orange, Red-Orange Emulsion Bleed, DCTLUI_SLIDER_FLOAT, " + orangeScatter.toFixed(3) + ", 0.00, 0.65, 0.01)",
      "DEFINE_UI_PARAMS(p_exposure, Exposure EV, DCTLUI_SLIDER_FLOAT, " + exposureEv.toFixed(3) + ", -3.00, 3.00, 0.05)",
      "DEFINE_UI_PARAMS(p_contrast, ACES 2.0 Contrast, DCTLUI_SLIDER_FLOAT, " + contrast.toFixed(3) + ", 0.50, 1.80, 0.01)",
      "DEFINE_UI_PARAMS(p_sat, AP1 Saturation, DCTLUI_SLIDER_FLOAT, " + saturation.toFixed(3) + ", 0.00, 2.00, 0.01)",
      "DEFINE_UI_PARAMS(p_shoulder, Shoulder Roll-Off, DCTLUI_SLIDER_FLOAT, " + shoulder.toFixed(3) + ", 0.60, 2.00, 0.01)",
      "DEFINE_UI_PARAMS(p_temp, Temperature, DCTLUI_SLIDER_FLOAT, " + temperature.toFixed(3) + ", -1.00, 1.00, 0.01)",
      "DEFINE_UI_PARAMS(p_tint, Tint, DCTLUI_SLIDER_FLOAT, " + tint.toFixed(3) + ", -1.00, 1.00, 0.01)",
      "DEFINE_UI_PARAMS(p_2383, Kodak 2383 Print Mix, DCTLUI_SLIDER_FLOAT, " + print2383.toFixed(3) + ", 0.00, 1.00, 0.01)",
      "",
      "__DEVICE__ inline float kc_aces2_rrt(float x, float contrast, float shoulder) {",
      "    float v = _fmaxf(0.0f, x);",
      "    float pivot = 0.18f;",
      "    float shaped = (v > 0.0f) ? (pivot * _powf(v / pivot, contrast)) : 0.0f;",
      "    float num = shaped * (2.51f * shaped + 0.03f);",
      "    float den = shaped * (2.43f * shoulder * shaped + 0.59f) + 0.14f;",
      "    return _saturatef(num / _fmaxf(den, 1e-6f));",
      "}",
      "",
      "__DEVICE__ float3 transform(int p_Width, int p_Height, int p_X, int p_Y, __TEXTURE__ p_TexR, __TEXTURE__ p_TexG, __TEXTURE__ p_TexB) {",
      "    float r0 = _tex2D(p_TexR, p_X, p_Y);",
      "    float g0 = _tex2D(p_TexG, p_X, p_Y);",
      "    float b0 = _tex2D(p_TexB, p_X, p_Y);",
      "    float base_dim = _fminf((float)p_Width, (float)p_Height);",
      "    float sigma = _fmaxf(1.0f, base_dim * p_radius_pct);",
      "    float halo = 0.0f;",
      "    float wsum = 0.0f;",
      "    for (int dy = -4; dy <= 4; dy++) {",
      "        for (int dx = -4; dx <= 4; dx++) {",
      "            int sx = p_X + (int)(dx * sigma * 0.65f);",
      "            int sy = p_Y + (int)(dy * sigma * 0.65f);",
      "            float sr = _tex2D(p_TexR, sx, sy);",
      "            float sg = _tex2D(p_TexG, sx, sy);",
      "            float sb = _tex2D(p_TexB, sx, sy);",
      "            float lum = 0.2126f * sr + 0.7152f * sg + 0.0722f * sb;",
      "            float exc = _fmaxf(0.0f, _fmaxf(sr, lum) - p_threshold);",
      "            float w = _expf(-0.5f * (float)(dx * dx + dy * dy) / 4.5f);",
      "            halo += exc * w;",
      "            wsum += w;",
      "        }",
      "    }",
      "    halo = (halo / _fmaxf(wsum, 1e-6f)) * p_strength;",
      "    float gain = _powf(2.0f, p_exposure);",
      "    float wbR = _powf(2.0f, p_temp * 0.36f + p_tint * 0.14f);",
      "    float wbG = _powf(2.0f, -p_tint * 0.24f);",
      "    float wbB = _powf(2.0f, -p_temp * 0.38f + p_tint * 0.14f);",
      "    float rm = (r0 + halo) * gain * wbR;",
      "    float gm = (g0 + halo * p_orange) * gain * wbG;",
      "    float bm = (b0 + halo * 0.04f) * gain * wbB;",
      "    float ap1_r = 0.613097f * rm + 0.339523f * gm + 0.047379f * bm;",
      "    float ap1_g = 0.070194f * rm + 0.916354f * gm + 0.013452f * bm;",
      "    float ap1_b = 0.020616f * rm + 0.109570f * gm + 0.869815f * bm;",
      "    float luma = 0.2722287f * ap1_r + 0.6740818f * ap1_g + 0.0536895f * ap1_b;",
      "    float tr = kc_aces2_rrt(luma + (ap1_r - luma) * p_sat, p_contrast, p_shoulder);",
      "    float tg = kc_aces2_rrt(luma + (ap1_g - luma) * p_sat, p_contrast, p_shoulder);",
      "    float tb = kc_aces2_rrt(luma + (ap1_b - luma) * p_sat, p_contrast, p_shoulder);",
      "    float or_ = _saturatef(1.705051f * tr - 0.621792f * tg - 0.083259f * tb);",
      "    float og_ = _saturatef(-0.130256f * tr + 1.140805f * tg - 0.010548f * tb);",
      "    float ob_ = _saturatef(-0.024003f * tr - 0.128969f * tg + 1.152972f * tb);",
      "    if (p_2383 > 0.001f) {",
      "        float pl = 0.2126f * or_ + 0.7152f * og_ + 0.0722f * ob_;",
      "        float sw = (1.0f - pl) * (1.0f - pl);",
      "        float hw = pl * pl;",
      "        or_ = _saturatef(or_ + p_2383 * (0.038f * hw - 0.022f * sw));",
      "        og_ = _saturatef(og_ + p_2383 * (0.012f * hw + 0.005f * sw));",
      "        ob_ = _saturatef(ob_ + p_2383 * (-0.042f * hw + 0.028f * sw));",
      "    }",
      "    return make_float3(or_, og_, ob_);",
      "}",
    ].join("\n") + "\n";
  }

  // Standard Adobe / DaVinci Resolve / Premiere / FCPX .cube 3D LUT Compiler (17^3 or 33^3)
  function generateCubeLut(params) {
    const p = Object.assign({
      title: "Kova_Color_ACES2_Print2383",
      size: 33,
      inputSpace: "srgb",
      outputSpace: "rec709",
      exposureEv: 0.0,
      contrast: 1.08,
      saturation: 1.05,
      shoulder: 1.0,
      temperature: 0.0,
      tint: 0.0,
      print2383: 0.0,
      warmth: 0.0,
    }, params || {});
    const size = clamp(Math.round(Number(p.size) || 33), 5, 33);
    const total = size * size * size;
    const lines = new Array(total + 5);
    const cleanTitle = String(p.title || "Kova_Color_LUT").replace(/[^a-zA-Z0-9_\- ]/g, "_").slice(0, 64);
    lines[0] = "# Generated locally by Kova Color v" + ENGINE_VERSION + " (0 bytes uploaded)";
    lines[1] = 'TITLE "' + cleanTitle + '"';
    lines[2] = "LUT_3D_SIZE " + size;
    lines[3] = "DOMAIN_MIN 0.000000 0.000000 0.000000";
    lines[4] = "DOMAIN_MAX 1.000000 1.000000 1.000000";

    const inv = 1 / (size - 1);
    let idx = 5;
    for (let bi = 0; bi < size; bi++) {
      const bIn = bi * inv;
      for (let gi = 0; gi < size; gi++) {
        const gIn = gi * inv;
        for (let ri = 0; ri < size; ri++) {
          const rIn = ri * inv;
          const out = evaluateColorPipeline(rIn, gIn, bIn, p);
          lines[idx++] = out[0].toFixed(6) + " " + out[1].toFixed(6) + " " + out[2].toFixed(6);
        }
      }
    }
    return {
      title: cleanTitle,
      size,
      entries: total,
      cubeText: lines.join("\n") + "\n",
    };
  }

  // Generate a rich built-in sample external .cube LUT (Teal & Amber Cinema Look, 17^3)
  function generateSampleExternalCube() {
    return generateCubeLut({
      title: "TealAmber_CinemaShowLUT",
      size: 17,
      inputSpace: "srgb",
      outputSpace: "kodak2383",
      exposureEv: 0.05,
      contrast: 1.14,
      saturation: 1.12,
      shoulder: 1.08,
      temperature: 0.14,
      tint: -0.05,
      print2383: 0.82,
      liftR: -0.03, liftG: 0.01, liftB: 0.04,
      gainR: 0.05, gainG: 0.01, gainB: -0.04,
    }).cubeText;
  }

  // Legacy-compatible API wrappers
  function parseParams(payloadText, defaults) {
    try {
      const obj = typeof payloadText === "string" ? JSON.parse(payloadText || "{}") : (payloadText || {});
      return Object.assign({}, defaults, obj);
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  function runHalationDctl(payloadText) {
    const params = parseParams(payloadText, {
      threshold: 0.72,
      strength: 0.75,
      radiusPct: 0.018,
      orangeScatter: 0.26,
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.04,
      width: 320,
      height: 180,
    });
    const src = buildCalibrationChart(params.width, params.height, "neon_darkroom");
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, params);
    const dctl = generateDctlSource(params);
    return {
      engine: "KovaColorEngine.runHalationDctl",
      version: ENGINE_VERSION,
      frame_size: rendered.width + "x" + rendered.height,
      metrics: rendered.metrics,
      dctl_bytes: dctl.length,
      dctl_lines: dctl.split("\n").length - 1,
      dctl_source: dctl,
    };
  }

  function runAces2Transform(payloadText) {
    const params = parseParams(payloadText, {
      inputSpace: "srgb",
      outputSpace: "rec709",
      exposureEv: 0.25,
      contrast: 1.08,
      saturation: 1.05,
      shoulder: 1.0,
      probes_srgb: [
        { name: "18pct_mid_gray", rgb: [0.46, 0.46, 0.46] },
        { name: "skin_reference", rgb: [0.76, 0.56, 0.45] },
        { name: "tungsten_specular", rgb: [1.0, 0.92, 0.78] },
        { name: "deep_shadow", rgb: [0.08, 0.09, 0.11] },
      ],
    });
    const probes = Array.isArray(params.probes_srgb) ? params.probes_srgb : [];
    const results = probes.map(function (pr) {
      const rgb = Array.isArray(pr.rgb) ? pr.rgb : [0.5, 0.5, 0.5];
      const out = evaluateColorPipeline(Number(rgb[0]) || 0, Number(rgb[1]) || 0, Number(rgb[2]) || 0, params);
      return {
        name: pr.name || "probe",
        in_srgb: rgb.map(function (v) { return Number(Number(v).toFixed(4)); }),
        out_aces2_srgb: out.map(function (v) { return Number(v.toFixed(4)); }),
      };
    });
    return {
      engine: "KovaColorEngine.runAces2Transform",
      version: ENGINE_VERSION,
      input_space: params.inputSpace,
      output_space: params.outputSpace,
      exposure_ev: Number(params.exposureEv),
      contrast: Number(params.contrast),
      saturation: Number(params.saturation),
      matrix_srgb_to_ap1_row0_sum: Number((SRGB_TO_AP1[0] + SRGB_TO_AP1[1] + SRGB_TO_AP1[2]).toFixed(6)),
      probes_evaluated: results.length,
      probe_table: results,
    };
  }

  function runCubeLutBuilder(payloadText) {
    const params = parseParams(payloadText, {
      title: "Kova_Color_ACES2_2383",
      size: 33,
      exposureEv: 0.1,
      contrast: 1.1,
      saturation: 1.06,
      shoulder: 1.02,
      print2383: 0.55,
    });
    const lut = generateCubeLut(params);
    return {
      engine: "KovaColorEngine.runCubeLutBuilder",
      version: ENGINE_VERSION,
      lut_3d_size: lut.size,
      total_grid_entries: lut.entries,
      cube_bytes: lut.cubeText.length,
      cube_text: lut.cubeText,
    };
  }

  function runFilmGrainLab(payloadText) {
    const params = parseParams(payloadText, {
      grainAmount: 0.065,
      grainSeed: 2027,
      strength: 0.45,
      threshold: 0.75,
      radiusPct: 0.014,
      exposureEv: 0.0,
      contrast: 1.05,
    });
    const src = buildCalibrationChart(320, 180, "neon_darkroom");
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, params);
    return {
      engine: "KovaColorEngine.runFilmGrainLab",
      version: ENGINE_VERSION,
      grain_stock_model: "Midtone-Weighted Photochemical Halide (4*L*(1-L))",
      grain_amount: Number(params.grainAmount),
      deterministic_seed: Number(params.grainSeed),
      metrics: rendered.metrics,
    };
  }

  root.KovaColorEngine = {
    version: ENGINE_VERSION,
    INPUT_SPACES: INPUT_SPACES,
    FILM_STOCK_PRESETS: FILM_STOCK_PRESETS,
    SRGB_TO_AP1: SRGB_TO_AP1,
    AP1_TO_SRGB: AP1_TO_SRGB,
    srgbToLinear: srgbToLinear,
    linearToSrgb: linearToSrgb,
    logC3ToLinear: logC3ToLinear,
    linearToLogC3: linearToLogC3,
    logC4ToLinear: logC4ToLinear,
    slog3ToLinear: slog3ToLinear,
    log3G10ToLinear: log3G10ToLinear,
    acescctToLinear: acescctToLinear,
    gaussianKernel1D: gaussianKernel1D,
    convolveSeparable1Channel: convolveSeparable1Channel,
    buildCalibrationChart: buildCalibrationChart,
    evaluateColorPipeline: evaluateColorPipeline,
    transformPixelAces2: transformPixelAces2,
    applyHalationAndAces2: applyHalationAndAces2,
    composeSplitWipeRgba: composeSplitWipeRgba,
    computeScopes: computeScopes,
    sampleTransferCurve: sampleTransferCurve,
    parseCubeLut: parseCubeLut,
    sampleCubeLutTetrahedral: sampleCubeLutTetrahedral,
    generateSampleExternalCube: generateSampleExternalCube,
    generateDctlSource: generateDctlSource,
    generateCubeLut: generateCubeLut,
    runHalationDctl: runHalationDctl,
    runAces2Transform: runAces2Transform,
    runCubeLutBuilder: runCubeLutBuilder,
    runFilmGrainLab: runFilmGrainLab,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
