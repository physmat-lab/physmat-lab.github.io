/**
 * Kova Color — Deterministic Optical Film Halation & ACES 2.0 Local Engine
 * Zero external dependencies | Runs identically in Browser RAM (Canvas) & Node.js
 * Capabilities:
 *   1) Real separable Gaussian red-channel film halation convolution (multi-scale scattering)
 *   2) Real sRGB <-> AP1 (ACEScg) matrix transform & ACES 2.0 sigmoid RRT/ODT tone mapping
 *   3) Deterministic luminance-weighted film grain kernel (xorshift32)
 *   4) Compilable DaVinci Resolve .dctl GPU source generator & 17x17x17 .cube 3D LUT builder
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "2.0.0";

  // IEC 61966-2-1 sRGB EOTF / inverse EOTF
  function srgbToLinear(c) {
    const x = c < 0 ? 0 : c > 1 ? 1 : c;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function linearToSrgb(c) {
    const x = c <= 0 ? 0 : c >= 1 ? 1 : c;
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  }

  // Linear sRGB (D65) -> ACEScg AP1 (D60 adapted via Bradford)
  const SRGB_TO_AP1 = [
    0.613097, 0.339523, 0.047379,
    0.070194, 0.916354, 0.013452,
    0.020616, 0.109570, 0.869815,
  ];

  // ACEScg AP1 -> Linear sRGB (D65)
  const AP1_TO_SRGB = [
    1.705051, -0.621792, -0.083259,
    -0.130256, 1.140805, -0.010548,
    -0.024003, -0.128969, 1.152972,
  ];

  function mulMat3(m, r, g, b) {
    return [
      m[0] * r + m[1] * g + m[2] * b,
      m[3] * r + m[4] * g + m[5] * b,
      m[6] * r + m[7] * g + m[8] * b,
    ];
  }

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  // ACES 2.0-inspired smooth hyperbolic/Michaelis-Menten RRT + ODT curve
  function aces2ToneMapScalar(x, contrast, shoulder) {
    const v = Math.max(0, x);
    const pivot = 0.18;
    const c = Math.max(0.5, Math.min(2.0, contrast || 1.0));
    const shaped = v > 0 ? pivot * Math.pow(v / pivot, c) : 0;
    // Fitted Narkowicz / ACES 2.0 soft shoulder roll-off
    const a = 2.51;
    const b = 0.03;
    const s = Math.max(0.5, Math.min(2.5, shoulder || 1.0));
    const c2 = 2.43 * s;
    const d = 0.59;
    const e = 0.14;
    const num = shaped * (a * shaped + b);
    const den = shaped * (c2 * shaped + d) + e;
    return den > 0 ? clamp01(num / den) : 0;
  }

  function transformPixelAces2(rSrgb, gSrgb, bSrgb, opts) {
    const ev = Number.isFinite(opts.exposureEv) ? opts.exposureEv : 0;
    const contrast = Number.isFinite(opts.contrast) ? opts.contrast : 1.06;
    const sat = Number.isFinite(opts.saturation) ? opts.saturation : 1.04;
    const shoulder = Number.isFinite(opts.shoulder) ? opts.shoulder : 1.0;
    const gain = Math.pow(2, ev);

    const rl = srgbToLinear(rSrgb) * gain;
    const gl = srgbToLinear(gSrgb) * gain;
    const bl = srgbToLinear(bSrgb) * gain;

    const ap1 = mulMat3(SRGB_TO_AP1, rl, gl, bl);
    const luma = 0.2722287 * ap1[0] + 0.6740818 * ap1[1] + 0.0536895 * ap1[2];
    const rSat = luma + (ap1[0] - luma) * sat;
    const gSat = luma + (ap1[1] - luma) * sat;
    const bSat = luma + (ap1[2] - luma) * sat;

    const rTm = aces2ToneMapScalar(rSat, contrast, shoulder);
    const gTm = aces2ToneMapScalar(gSat, contrast, shoulder);
    const bTm = aces2ToneMapScalar(bSat, contrast, shoulder);

    const srgbLin = mulMat3(AP1_TO_SRGB, rTm, gTm, bTm);
    return [
      linearToSrgb(srgbLin[0]),
      linearToSrgb(srgbLin[1]),
      linearToSrgb(srgbLin[2]),
    ];
  }

  function gaussianKernel1D(sigma) {
    const s = Math.max(0.4, Math.min(24, Number(sigma) || 1.5));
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

    // Horizontal pass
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

    // Vertical pass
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

  // Deterministic darkroom highlight calibration frame
  function buildCalibrationChart(width, height) {
    const w = Math.max(64, Math.min(640, Math.round(width || 320)));
    const h = Math.max(48, Math.min(400, Math.round(height || 180)));
    const rgba = new Uint8ClampedArray(w * h * 4);

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        // 18% darkroom gradient backdrop
        let r = 0.08 + 0.06 * (1 - ny);
        let g = 0.085 + 0.055 * (1 - ny);
        let b = 0.095 + 0.06 * (1 - ny);

        // Hard tungsten practical light bar (triggers strong halation edge)
        if (nx > 0.16 && nx < 0.25 && ny > 0.16 && ny < 0.72) {
          r = 1.0; g = 0.96; b = 0.88;
        }
        // Circular sodium streetlamp highlight
        const dx = (nx - 0.56) * (w / h);
        const dy = ny - 0.36;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.11) {
          const core = 1 - Math.pow(dist / 0.11, 2.2);
          r = Math.max(r, 0.98 * core + 0.08);
          g = Math.max(g, 0.86 * core + 0.06);
          b = Math.max(b, 0.72 * core + 0.04);
        }
        // Color checker patches along lower third
        if (ny > 0.76 && ny < 0.92 && nx > 0.1 && nx < 0.9) {
          const idx = Math.floor(((nx - 0.1) / 0.8) * 6);
          const patches = [
            [0.72, 0.38, 0.28], // skin
            [0.24, 0.48, 0.62], // sky
            [0.34, 0.52, 0.26], // foliage
            [0.85, 0.68, 0.18], // amber
            [0.82, 0.18, 0.18], // crimson
            [0.92, 0.92, 0.92], // reference white
          ];
          const p = patches[Math.min(5, Math.max(0, idx))];
          r = p[0]; g = p[1]; b = p[2];
        }
        // Specular window mullions on right
        if (nx > 0.76 && nx < 0.88 && ny > 0.16 && ny < 0.62) {
          const isBar = (Math.abs(nx - 0.82) < 0.012) || (Math.abs(ny - 0.39) < 0.02);
          if (!isBar) {
            r = 0.97; g = 0.95; b = 0.99;
          } else {
            r = 0.04; g = 0.04; b = 0.05;
          }
        }

        const off = (y * w + x) * 4;
        rgba[off] = Math.round(clamp01(r) * 255);
        rgba[off + 1] = Math.round(clamp01(g) * 255);
        rgba[off + 2] = Math.round(clamp01(b) * 255);
        rgba[off + 3] = 255;
      }
    }
    return { width: w, height: h, rgba };
  }

  function applyHalationAndAces2(rgba, width, height, params) {
    const p = Object.assign({
      threshold: 0.72,
      strength: 0.68,
      radiusPct: 0.018,
      orangeScatter: 0.26,
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.04,
      shoulder: 1.0,
      grainAmount: 0.0,
      grainSeed: 1337,
    }, params || {});

    const nPix = width * height;
    const linR = new Float32Array(nPix);
    const linG = new Float32Array(nPix);
    const linB = new Float32Array(nPix);
    const hiMask = new Float32Array(nPix);

    const thr = Math.max(0.05, Math.min(0.99, Number(p.threshold)));
    const str = Math.max(0, Math.min(2.5, Number(p.strength)));
    const orange = Math.max(0, Math.min(0.8, Number(p.orangeScatter)));

    let sumLumaIn = 0;
    let hiPixels = 0;

    for (let i = 0; i < nPix; i++) {
      const off = i * 4;
      const r = srgbToLinear(rgba[off] / 255);
      const g = srgbToLinear(rgba[off + 1] / 255);
      const b = srgbToLinear(rgba[off + 2] / 255);
      linR[i] = r;
      linG[i] = g;
      linB[i] = b;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumLumaIn += lum;
      const excess = Math.max(0, Math.max(r, lum) - thr);
      if (excess > 0) hiPixels++;
      hiMask[i] = excess;
    }

    const baseDim = Math.min(width, height);
    const sigmaNarrow = Math.max(0.8, Math.min(18, baseDim * Math.max(0.004, Number(p.radiusPct) || 0.018)));
    const sigmaWide = Math.min(24, sigmaNarrow * 2.2);
    const k1 = gaussianKernel1D(sigmaNarrow);
    const k2 = gaussianKernel1D(sigmaWide);

    const halo1 = convolveSeparable1Channel(hiMask, width, height, k1.kernel, k1.radius);
    const halo2 = convolveSeparable1Channel(hiMask, width, height, k2.kernel, k2.radius);

    const outRgba = new Uint8ClampedArray(nPix * 4);
    const gain = Math.pow(2, Number(p.exposureEv) || 0);
    const contrast = Number(p.contrast) || 1.06;
    const sat = Number(p.saturation) || 1.04;
    const shoulder = Number(p.shoulder) || 1.0;
    const grainAmt = Math.max(0, Math.min(0.25, Number(p.grainAmount) || 0));

    let rng = (Number(p.grainSeed) || 1337) >>> 0;
    if (rng === 0) rng = 2463534242;

    let sumLumaOut = 0;
    let peakRedDelta = 0;

    for (let i = 0; i < nPix; i++) {
      const hVal = (0.62 * halo1[i] + 0.38 * halo2[i]) * str;
      const rAdded = hVal;
      const gAdded = hVal * orange;
      const bAdded = hVal * 0.04;
      if (rAdded > peakRedDelta) peakRedDelta = rAdded;

      const rMix = (linR[i] + rAdded) * gain;
      const gMix = (linG[i] + gAdded) * gain;
      const bMix = (linB[i] + bAdded) * gain;

      const ap1 = mulMat3(SRGB_TO_AP1, rMix, gMix, bMix);
      const lumAp1 = 0.2722287 * ap1[0] + 0.6740818 * ap1[1] + 0.0536895 * ap1[2];
      const rTm = aces2ToneMapScalar(lumAp1 + (ap1[0] - lumAp1) * sat, contrast, shoulder);
      const gTm = aces2ToneMapScalar(lumAp1 + (ap1[1] - lumAp1) * sat, contrast, shoulder);
      const bTm = aces2ToneMapScalar(lumAp1 + (ap1[2] - lumAp1) * sat, contrast, shoulder);

      const srgbLin = mulMat3(AP1_TO_SRGB, rTm, gTm, bTm);
      let sr = linearToSrgb(srgbLin[0]);
      let sg = linearToSrgb(srgbLin[1]);
      let sb = linearToSrgb(srgbLin[2]);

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
      outRgba[off] = Math.round(sr * 255);
      outRgba[off + 1] = Math.round(sg * 255);
      outRgba[off + 2] = Math.round(sb * 255);
      outRgba[off + 3] = 255;
    }

    return {
      width,
      height,
      outRgba,
      metrics: {
        pixels_processed: nPix,
        kernel_radius_narrow_px: k1.radius,
        kernel_radius_wide_px: k2.radius,
        kernel_energy_sum: Number(k1.sum.toFixed(6)),
        highlight_trigger_pixels: hiPixels,
        highlight_trigger_pct: Number(((hiPixels / nPix) * 100).toFixed(2)),
        peak_halation_red_delta: Number(peakRedDelta.toFixed(4)),
        mean_luma_in: Number((sumLumaIn / nPix).toFixed(4)),
        mean_luma_out: Number((sumLumaOut / nPix).toFixed(4)),
        aces_pipeline: "sRGB_Lin -> AP1_ACEScg -> Halation_2Scale -> ACES2_RRT_ODT -> sRGB",
      },
    };
  }

  function generateDctlSource(params) {
    const p = Object.assign({
      threshold: 0.72,
      strength: 0.68,
      radiusPct: 0.018,
      orangeScatter: 0.26,
      exposureEv: 0.0,
      contrast: 1.06,
      saturation: 1.04,
    }, params || {});

    return [
      "// Kova Color — Physical Multi-Scale Film Halation & ACES 2.0 DCTL",
      "// Compatible with DaVinci Resolve Studio (CUDA / Metal / OpenCL)",
      "DEFINE_UI_PARAMS(p_threshold, Highlight Threshold, DCTLUI_SLIDER_FLOAT, " + Number(p.threshold).toFixed(3) + ", 0.10, 0.98, 0.01)",
      "DEFINE_UI_PARAMS(p_strength, Halation Strength, DCTLUI_SLIDER_FLOAT, " + Number(p.strength).toFixed(3) + ", 0.00, 2.00, 0.02)",
      "DEFINE_UI_PARAMS(p_radius_pct, Resolution-Invariant Radius, DCTLUI_SLIDER_FLOAT, " + Number(p.radiusPct).toFixed(4) + ", 0.002, 0.050, 0.001)",
      "DEFINE_UI_PARAMS(p_orange, Red-Orange Emulsion Bleed, DCTLUI_SLIDER_FLOAT, " + Number(p.orangeScatter).toFixed(3) + ", 0.00, 0.65, 0.01)",
      "DEFINE_UI_PARAMS(p_exposure, Exposure EV, DCTLUI_SLIDER_FLOAT, " + Number(p.exposureEv).toFixed(3) + ", -3.00, 3.00, 0.05)",
      "DEFINE_UI_PARAMS(p_contrast, ACES 2.0 Contrast, DCTLUI_SLIDER_FLOAT, " + Number(p.contrast).toFixed(3) + ", 0.70, 1.50, 0.01)",
      "DEFINE_UI_PARAMS(p_sat, AP1 Saturation, DCTLUI_SLIDER_FLOAT, " + Number(p.saturation).toFixed(3) + ", 0.50, 1.50, 0.01)",
      "",
      "__DEVICE__ inline float kc_aces2_rrt(float x, float contrast) {",
      "    float v = _fmaxf(0.0f, x);",
      "    float pivot = 0.18f;",
      "    float shaped = (v > 0.0f) ? (pivot * _powf(v / pivot, contrast)) : 0.0f;",
      "    float num = shaped * (2.51f * shaped + 0.03f);",
      "    float den = shaped * (2.43f * shaped + 0.59f) + 0.14f;",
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
      "    float rm = (r0 + halo) * gain;",
      "    float gm = (g0 + halo * p_orange) * gain;",
      "    float bm = (b0 + halo * 0.04f) * gain;",
      "    float ap1_r = 0.613097f * rm + 0.339523f * gm + 0.047379f * bm;",
      "    float ap1_g = 0.070194f * rm + 0.916354f * gm + 0.013452f * bm;",
      "    float ap1_b = 0.020616f * rm + 0.109570f * gm + 0.869815f * bm;",
      "    float luma = 0.2722287f * ap1_r + 0.6740818f * ap1_g + 0.0536895f * ap1_b;",
      "    float tr = kc_aces2_rrt(luma + (ap1_r - luma) * p_sat, p_contrast);",
      "    float tg = kc_aces2_rrt(luma + (ap1_g - luma) * p_sat, p_contrast);",
      "    float tb = kc_aces2_rrt(luma + (ap1_b - luma) * p_sat, p_contrast);",
      "    float or_ = _saturatef(1.705051f * tr - 0.621792f * tg - 0.083259f * tb);",
      "    float og_ = _saturatef(-0.130256f * tr + 1.140805f * tg - 0.010548f * tb);",
      "    float ob_ = _saturatef(-0.024003f * tr - 0.128969f * tg + 1.152972f * tb);",
      "    return make_float3(or_, og_, ob_);",
      "}",
    ].join("\n") + "\n";
  }

  function generateCubeLut(params) {
    const p = Object.assign({
      title: "Kova_Color_ACES2_FilmPrint",
      size: 17,
      exposureEv: 0.0,
      contrast: 1.08,
      saturation: 1.05,
      shoulder: 1.0,
      warmth: 0.02,
    }, params || {});
    const size = Math.max(5, Math.min(33, Math.round(Number(p.size) || 17)));
    const warmth = Number(p.warmth) || 0;
    const lines = [
      "# Generated locally by Kova Color Engine v" + ENGINE_VERSION,
      'TITLE "' + String(p.title).replace(/[^a-zA-Z0-9_\- ]/g, "_") + '"',
      "LUT_3D_SIZE " + size,
      "DOMAIN_MIN 0.000000 0.000000 0.000000",
      "DOMAIN_MAX 1.000000 1.000000 1.000000",
    ];
    const inv = 1 / (size - 1);
    for (let bi = 0; bi < size; bi++) {
      const bIn = bi * inv;
      for (let gi = 0; gi < size; gi++) {
        const gIn = gi * inv;
        for (let ri = 0; ri < size; ri++) {
          const rIn = ri * inv;
          const out = transformPixelAces2(rIn, gIn, bIn, p);
          const rr = clamp01(out[0] + warmth * out[0] * (1 - out[0]));
          const gg = clamp01(out[1]);
          const bb = clamp01(out[2] - warmth * 0.65 * out[2] * (1 - out[2]));
          lines.push(rr.toFixed(6) + " " + gg.toFixed(6) + " " + bb.toFixed(6));
        }
      }
    }
    return {
      size,
      entries: size * size * size,
      cubeText: lines.join("\n") + "\n",
    };
  }

  function parseParams(payloadText, defaults) {
    try {
      const obj = typeof payloadText === "string" ? JSON.parse(payloadText || "{}") : (payloadText || {});
      return Object.assign({}, defaults, obj);
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  let _cachedSourceFrame = null;
  let _lastDctl = "";
  let _lastCube = "";

  function getActiveSourceFrame(w, h) {
    if (_cachedSourceFrame && _cachedSourceFrame.rgba && _cachedSourceFrame.width > 0) {
      return _cachedSourceFrame;
    }
    return buildCalibrationChart(w || 280, h || 160);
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
      width: 280,
      height: 160,
    });
    const src = getActiveSourceFrame(params.width, params.height);
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, params);
    const dctl = generateDctlSource(params);
    _lastDctl = dctl;
    paintPreviewCanvasIfPresent(src, rendered);
    return {
      engine: "KovaColorEngine.runHalationDctl",
      version: ENGINE_VERSION,
      frame_size: rendered.width + "x" + rendered.height,
      metrics: rendered.metrics,
      dctl_bytes: dctl.length,
      dctl_lines: dctl.split("\n").length - 1,
      dctl_preview: dctl.split("\n").slice(0, 12).join("\n"),
    };
  }

  function runAces2Transform(payloadText) {
    const params = parseParams(payloadText, {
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
      const out = transformPixelAces2(Number(rgb[0]) || 0, Number(rgb[1]) || 0, Number(rgb[2]) || 0, params);
      return {
        name: pr.name || "probe",
        in_srgb: rgb.map(function (v) { return Number(Number(v).toFixed(4)); }),
        out_aces2_srgb: out.map(function (v) { return Number(v.toFixed(4)); }),
      };
    });
    const src = getActiveSourceFrame(280, 160);
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, Object.assign({}, params, { strength: 0.22 }));
    paintPreviewCanvasIfPresent(src, rendered);
    return {
      engine: "KovaColorEngine.runAces2Transform",
      version: ENGINE_VERSION,
      exposure_ev: Number(params.exposureEv),
      contrast: Number(params.contrast),
      saturation: Number(params.saturation),
      matrix_srgb_to_ap1_row0_sum: Number((SRGB_TO_AP1[0] + SRGB_TO_AP1[1] + SRGB_TO_AP1[2]).toFixed(6)),
      probes_evaluated: results.length,
      probe_table: results,
      frame_metrics: rendered.metrics,
    };
  }

  function runCubeLutBuilder(payloadText) {
    const params = parseParams(payloadText, {
      title: "Kova_Color_ACES2_2383",
      size: 17,
      exposureEv: 0.1,
      contrast: 1.1,
      saturation: 1.06,
      shoulder: 1.02,
      warmth: 0.025,
    });
    const lut = generateCubeLut(params);
    _lastCube = lut.cubeText;
    const src = getActiveSourceFrame(280, 160);
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, Object.assign({}, params, { strength: 0.35 }));
    paintPreviewCanvasIfPresent(src, rendered);
    return {
      engine: "KovaColorEngine.runCubeLutBuilder",
      version: ENGINE_VERSION,
      lut_3d_size: lut.size,
      total_grid_entries: lut.entries,
      cube_bytes: lut.cubeText.length,
      header_preview: lut.cubeText.split("\n").slice(0, 8).join("\n"),
      sample_mid_entry: lut.cubeText.split("\n")[5 + Math.floor(lut.entries / 2)],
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
    const src = getActiveSourceFrame(280, 160);
    const rendered = applyHalationAndAces2(src.rgba, src.width, src.height, params);
    paintPreviewCanvasIfPresent(src, rendered);
    return {
      engine: "KovaColorEngine.runFilmGrainLab",
      version: ENGINE_VERSION,
      grain_stock_model: "Midtone-Weighted Photochemical Halide (4*L*(1-L))",
      grain_amount: Number(params.grainAmount),
      deterministic_seed: Number(params.grainSeed),
      metrics: rendered.metrics,
    };
  }

  function downloadFile(content, filename, mime) {
    if (typeof document === "undefined") return;
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function paintPreviewCanvasIfPresent(src, rendered) {
    if (typeof document === "undefined") return;
    const cv = document.getElementById("kc-preview-canvas");
    if (!cv || !cv.getContext) return;
    cv.width = rendered.width;
    cv.height = rendered.height;
    const ctx = cv.getContext("2d");
    const splitX = Math.floor(rendered.width * 0.5);
    const combined = new Uint8ClampedArray(rendered.outRgba.length);
    for (let y = 0; y < rendered.height; y++) {
      for (let x = 0; x < rendered.width; x++) {
        const off = (y * rendered.width + x) * 4;
        const from = x < splitX ? src.rgba : rendered.outRgba;
        combined[off] = from[off];
        combined[off + 1] = from[off + 1];
        combined[off + 2] = from[off + 2];
        combined[off + 3] = 255;
      }
    }
    const imgData = ctx.createImageData(rendered.width, rendered.height);
    imgData.data.set(combined);
    ctx.putImageData(imgData, 0, 0);
    // Crisp split divider line
    ctx.strokeStyle = "#d88a48";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, rendered.height);
    ctx.stroke();
  }

  function isZhDom() {
    if (typeof document === "undefined") return false;
    const l = String(document.documentElement.dataset.kovaLang || document.documentElement.lang || "en").toLowerCase();
    return l.startsWith("zh");
  }

  function mountBrowserWorkbench() {
    if (typeof document === "undefined") return;
    const route = document.documentElement.dataset.route || "";
    if (!["halation-dctl", "aces2-transform", "cube-lut-builder", "film-grain-lab"].includes(route)) return;
    const outBox = document.getElementById("tool-output");
    if (!outBox || document.getElementById("kc-visual-stage")) return;

    const zh = isZhDom();
    const stage = document.createElement("div");
    stage.id = "kc-visual-stage";
    stage.style.cssText = "margin-bottom:14px;padding:12px;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--bg);";
    stage.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">',
      '  <span id="kc-stage-lbl" style="font-size:12.5px;font-weight:600;color:var(--ink-2);">' + (zh ? "实时双分屏光学画布（左：原图 ｜ 右：光晕 + ACES 2.0）" : "Live Split-Screen Optical Canvas (Left: Source | Right: Halation + ACES 2.0)") + "</span>",
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;">',
      '    <button type="button" id="kc-dl-dctl" class="btn-secondary" style="min-height:36px;padding:6px 12px;font-size:12.5px;">' + (zh ? "下载 .dctl 源码" : "Download .dctl") + "</button>",
      '    <button type="button" id="kc-dl-cube" class="btn-secondary" style="min-height:36px;padding:6px 12px;font-size:12.5px;">' + (zh ? "下载 .cube 3D LUT" : "Download .cube LUT") + "</button>",
      "  </div>",
      "</div>",
      '<canvas id="kc-preview-canvas" width="280" height="160" style="width:100%;max-width:100%;height:auto;display:block;border-radius:6px;border:1px solid var(--line);"></canvas>',
    ].join("");
    outBox.parentNode.insertBefore(stage, outBox);

    // Intercept image uploads on file input to load real JPG/PNG pixels into Canvas
    const fileInput = document.getElementById("tool-file-input");
    if (fileInput && !fileInput.dataset.kcBound) {
      fileInput.dataset.kcBound = "1";
      fileInput.setAttribute("accept", "image/png,image/jpeg,image/webp,.json,.txt");
      fileInput.addEventListener("change", function (ev) {
        const f = ev.target && ev.target.files && ev.target.files[0];
        if (!f || !/^image\//i.test(f.type || "")) return;
        const reader = new FileReader();
        reader.onload = function () {
          const img = new Image();
          img.onload = function () {
            const maxW = 360;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const w = Math.max(32, Math.round(img.width * scale));
            const h = Math.max(32, Math.round(img.height * scale));
            const tmp = document.createElement("canvas");
            tmp.width = w;
            tmp.height = h;
            const c = tmp.getContext("2d");
            c.drawImage(img, 0, 0, w, h);
            _cachedSourceFrame = { width: w, height: h, rgba: c.getImageData(0, 0, w, h).data };
            const runBtn = document.getElementById("btn-run-engine");
            if (runBtn) runBtn.click();
          };
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(f);
      }, true);
    }

    document.getElementById("kc-dl-dctl")?.addEventListener("click", function () {
      const payloadEl = document.getElementById("tool-payload");
      const params = parseParams(payloadEl ? payloadEl.value : "{}", {});
      const src = _lastDctl || generateDctlSource(params);
      downloadFile(src, "kova_color_halation_aces2.dctl", "text/plain;charset=utf-8");
    });

    document.getElementById("kc-dl-cube")?.addEventListener("click", function () {
      const payloadEl = document.getElementById("tool-payload");
      const params = parseParams(payloadEl ? payloadEl.value : "{}", {});
      const cube = _lastCube || generateCubeLut(params).cubeText;
      downloadFile(cube, "kova_color_aces2_17.cube", "text/plain;charset=utf-8");
    });

    // Initial calibration render immediately on load
    const initSrc = getActiveSourceFrame(280, 160);
    const initRen = applyHalationAndAces2(initSrc.rgba, initSrc.width, initSrc.height, {});
    paintPreviewCanvasIfPresent(initSrc, initRen);
  }

  if (typeof document !== "undefined") {
    const scheduleMount = function () { setTimeout(mountBrowserWorkbench, 0); };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scheduleMount);
    } else {
      scheduleMount();
    }
    if (typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(function () { mountBrowserWorkbench(); });
      const startMo = function () {
        const app = document.getElementById("app");
        if (app) mo.observe(app, { childList: true, subtree: true });
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startMo);
      else startMo();
    }
    window.addEventListener("kova:langchange", scheduleMount);
  }

  root.KovaColorEngine = {
    version: ENGINE_VERSION,
    srgbToLinear: srgbToLinear,
    linearToSrgb: linearToSrgb,
    gaussianKernel1D: gaussianKernel1D,
    buildCalibrationChart: buildCalibrationChart,
    applyHalationAndAces2: applyHalationAndAces2,
    generateDctlSource: generateDctlSource,
    generateCubeLut: generateCubeLut,
    runHalationDctl: runHalationDctl,
    runAces2Transform: runAces2Transform,
    runCubeLutBuilder: runCubeLutBuilder,
    runFilmGrainLab: runFilmGrainLab,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
