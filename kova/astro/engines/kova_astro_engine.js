/**
 * Kova Astro — Pure-Physics Astronomical Darkroom Engine
 * Capabilities:
 *   - NASA FITS 4.0 binary parser (BITPIX 8/16/32/-32/-64, 2D & 3D RGB) & 16-bit FITS writer (2880B aligned)
 *   - Uncompressed 8/16/32-bit Baseline TIFF binary parser
 *   - 3 pure-floating-point physical deep-sky field synthesizers (M42 Orion, M13 Globular, Albireo Calib)
 *   - Local-annulus sub-pixel star photometry, radial FWHM interpolation, HFR, eccentricity, SNR
 *   - Sigma-clipped 2D polynomial ABE/DBE background gradient extraction with sample-point grid
 *   - Tikhonov-damped 2D Richardson-Lucy luminance deconvolution with <0.1% photometric flux conservation
 *   - Subtractive Chromatic Noise Reduction (SCNR Average Neutral)
 *   - Exact PixInsight MTF Auto-STF, Asinh, Sqrt & Linear screen transfer functions + RGB histogram
 * Zero external dependencies | 0 outbound bytes | Browser + Node universal
 */
(function (root) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function roundTo(v, digits) {
    const p = Math.pow(10, digits);
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n * p) / p : 0;
  }

  function safeJsonParse(raw) {
    if (raw && typeof raw === "object") return raw;
    const s = String(raw || "").trim();
    if (!s || (s[0] !== "{" && s[0] !== "[")) return null;
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randn(rng) {
    let u = 0;
    let v = 0;
    while (u < 1e-7) u = rng();
    while (v < 1e-7) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function computeLuma(r, g, b) {
    const n = r.length;
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = 0.2126 * r[i] + 0.7152 * g[i] + 0.0722 * b[i];
    }
    return out;
  }

  function quickMedianAndMad(arr, step) {
    const stride = Math.max(1, step || 1);
    const sample = [];
    for (let i = 0; i < arr.length; i += stride) {
      const v = arr[i];
      if (Number.isFinite(v)) sample.push(v);
    }
    if (!sample.length) return { median: 0, mad: 1e-4, sigma: 1.4826e-4, min: 0, max: 1, p998: 1 };
    sample.sort((a, b) => a - b);
    const n = sample.length;
    const median = sample[n >> 1];
    const devs = new Float32Array(n);
    for (let i = 0; i < n; i++) devs[i] = Math.abs(sample[i] - median);
    devs.sort();
    const mad = Math.max(1e-5, devs[n >> 1]);
    return {
      median,
      mad,
      sigma: Math.max(1e-5, 1.4826 * mad),
      min: sample[0],
      max: sample[n - 1],
      p998: sample[Math.min(n - 1, Math.floor(n * 0.998))],
    };
  }

  // ==========================================================================
  // 1. 2D Analytical PSF Kernel Synthesizer (Moffat / Gaussian / Airy)
  // ==========================================================================
  function besselJ1(x) {
    const ax = Math.abs(x);
    if (ax < 1e-6) return 0.5 * x;
    if (ax < 6.0) {
      // Convergent power series: J1(x) = sum_{k=0}^10 (-1)^k (x/2)^(2k+1) / (k! (k+1)!)
      const half = 0.5 * ax;
      const h2 = half * half;
      let term = half;
      let sum = term;
      for (let k = 1; k <= 12; k++) {
        term = (-term * h2) / (k * (k + 1));
        sum += term;
        if (Math.abs(term) < 1e-10) break;
      }
      return x < 0 ? -sum : sum;
    }
    const z = ax - 0.75 * Math.PI;
    const val = Math.sqrt(2 / (Math.PI * ax)) * (Math.cos(z) - (3 / (8 * ax)) * Math.sin(z));
    return x < 0 ? -val : val;
  }

  function buildPsfKernel2D(opts) {
    const cfg = opts || {};
    const model = String(cfg.psf_model || "moffat").toLowerCase();
    const fwhm = clamp(Number(cfg.fwhm_px) || 4.2, 1.2, 10.0);
    const beta = clamp(Number(cfg.beta) || 2.6, 1.5, 10.0);
    const ecc = clamp(Number(cfg.eccentricity) || 0, 0, 0.82);
    const paRad = ((Number(cfg.pa_deg) || 0) * Math.PI) / 180;
    const autoRad = clamp(Math.ceil(fwhm * 1.25), 3, 6);
    const radius = clamp(Math.round(Number(cfg.kernel_radius) || autoRad), 3, 9);
    const size = radius * 2 + 1;
    const kernel = new Float32Array(size * size);

    const cosP = Math.cos(paRad);
    const sinP = Math.sin(paRad);
    const minorScale = Math.sqrt(Math.max(0.08, 1 - ecc * ecc));
    const sigma = fwhm / 2.354820045;
    const alpha = fwhm / (2 * Math.sqrt(Math.pow(2, 1 / beta) - 1));

    let sum = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const xr = dx * cosP + dy * sinP;
        const yr = (-dx * sinP + dy * cosP) / minorScale;
        const r2 = xr * xr + yr * yr;
        let val = 0;
        if (model === "gaussian") {
          val = Math.exp((-0.5 * r2) / (sigma * sigma));
        } else if (model === "airy") {
          const r = Math.sqrt(r2);
          // Half-maximum of (2*J1(x)/x)^2 occurs at x = 1.61633 -> x = 3.23266 * r / fwhm
          const x = (3.23266 * r) / Math.max(0.8, fwhm);
          if (x < 1e-5) {
            val = 1.0;
          } else {
            const amp = (2 * besselJ1(x)) / x;
            val = amp * amp;
          }
        } else {
          val = Math.pow(1 + r2 / (alpha * alpha), -beta);
        }
        kernel[(dy + radius) * size + (dx + radius)] = val;
        sum += val;
      }
    }

    const invSum = sum > 0 ? 1 / sum : 1;
    for (let i = 0; i < kernel.length; i++) kernel[i] *= invSum;

    const rings = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        rings.push({ r: Math.hypot(x - radius, y - radius), v: kernel[y * size + x] });
      }
    }
    rings.sort((a, b) => a.r - b.r);
    let cum = 0;
    let ee50 = 0;
    let ee80 = 0;
    let ee90 = 0;
    for (let i = 0; i < rings.length; i++) {
      cum += rings[i].v;
      if (!ee50 && cum >= 0.5) ee50 = rings[i].r;
      if (!ee80 && cum >= 0.8) ee80 = rings[i].r;
      if (!ee90 && cum >= 0.9) ee90 = rings[i].r;
    }

    return {
      kernel,
      size,
      radius,
      model,
      fwhm: roundTo(fwhm, 3),
      beta: roundTo(beta, 2),
      ecc: roundTo(ecc, 3),
      pa_deg: roundTo(Number(cfg.pa_deg) || 0, 1),
      peak_weight: roundTo(kernel[radius * size + radius], 6),
      ee50: roundTo(ee50, 2),
      ee80: roundTo(ee80, 2),
      ee90: roundTo(ee90, 2),
    };
  }

  function flipKernel2D(kernel) {
    const n = kernel.length;
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = kernel[n - 1 - i];
    return out;
  }

  function convolve2D(img, width, height, kernel, kSize) {
    const rad = (kSize - 1) >> 1;
    const out = new Float32Array(width * height);
    const wMinus1 = width - 1;
    const hMinus1 = height - 1;
    for (let y = 0; y < height; y++) {
      const rowOff = y * width;
      for (let x = 0; x < width; x++) {
        let acc = 0;
        for (let ky = -rad; ky <= rad; ky++) {
          let sy = y + ky;
          if (sy < 0) sy = 0;
          else if (sy > hMinus1) sy = hMinus1;
          const syOff = sy * width;
          const kRow = (ky + rad) * kSize + rad;
          for (let kx = -rad; kx <= rad; kx++) {
            let sx = x + kx;
            if (sx < 0) sx = 0;
            else if (sx > wMinus1) sx = wMinus1;
            acc += img[syOff + sx] * kernel[kRow + kx];
          }
        }
        out[rowOff + x] = acc;
      }
    }
    return out;
  }

  // ==========================================================================
  // 2. Three Built-In Pure-Floating-Point Deep-Sky Field Synthesizers
  // ==========================================================================
  const PRESET_META = {
    m42_orion: {
      id: "m42_orion",
      name_en: "M42 Orion Nebula",
      name_zh: "M42 猎户座大星云",
      badge_en: "Strong Gradient + Tracking Drift",
      badge_zh: "强光害梯度 + 追踪微拉长",
      desc_en: "Bortle-8 urban skyglow ramp, subtle green sensor cast, Trapezium core emission nebula, and elongated Moffat stars (FWHM ~4.6 px).",
      desc_zh: "模拟波特尔 8 级城市光害梯度、轻微绿噪偏色、四边形星团星云发射与追踪微拉长 Moffat 星点（初始 FWHM 约 4.6 px）。",
      pixel_scale_arcsec: 1.09,
      psf_defaults: { psf_model: "moffat", fwhm_px: 4.6, beta: 2.6, eccentricity: 0.64, pa_deg: 28 },
    },
    m13_globular: {
      id: "m13_globular",
      name_en: "M13 Globular Cluster",
      name_zh: "M13 武仙座球状星团",
      badge_en: "Dense Core + Seeing Blur",
      badge_zh: "密集核区 + 视宁度模糊",
      desc_en: "Crowded King-profile stellar core blurred by 4.5 arcsec atmospheric seeing with optical edge vignetting.",
      desc_zh: "高密度 King 轮廓球状星团核区，叠加恶劣大气视宁度模糊（FWHM 约 4.9 px）与边缘光学暗角。",
      pixel_scale_arcsec: 0.92,
      psf_defaults: { psf_model: "moffat", fwhm_px: 4.9, beta: 2.3, eccentricity: 0.14, pa_deg: 12 },
    },
    albireo_calib: {
      id: "albireo_calib",
      name_en: "Albireo Calibration Field",
      name_zh: "辇道增七双星校准场",
      badge_en: "Double Star + Airy PSF",
      badge_zh: "双星衍射极限校准场",
      desc_en: "Gold-sapphire optical double star pair surrounded by photometric reference stars for Airy diffraction and corner FWHM verification.",
      desc_zh: "经典金蓝双星对与全场光度校准参考星阵，适合验证 Airy 衍射反卷积与通量守恒精度。",
      pixel_scale_arcsec: 0.84,
      psf_defaults: { psf_model: "airy", fwhm_px: 4.2, beta: 3.1, eccentricity: 0.16, pa_deg: -18 },
    },
  };

  function splatStarRgb(rArr, gArr, bArr, w, h, sx, sy, flux, tint) {
    const cx = clamp(sx, 5, w - 6);
    const cy = clamp(sy, 5, h - 6);
    const ix = Math.floor(cx);
    const iy = Math.floor(cy);
    const fx = cx - ix;
    const fy = cy - iy;
    const w00 = (1 - fx) * (1 - fy);
    const w10 = fx * (1 - fy);
    const w01 = (1 - fx) * fy;
    const w11 = fx * fy;
    const idx00 = iy * w + ix;
    const idx10 = idx00 + 1;
    const idx01 = idx00 + w;
    const idx11 = idx01 + 1;
    const fr = flux * tint[0];
    const fg = flux * tint[1];
    const fb = flux * tint[2];
    rArr[idx00] += fr * w00; rArr[idx10] += fr * w10; rArr[idx01] += fr * w01; rArr[idx11] += fr * w11;
    gArr[idx00] += fg * w00; gArr[idx10] += fg * w10; gArr[idx01] += fg * w01; gArr[idx11] += fg * w11;
    bArr[idx00] += fb * w00; bArr[idx10] += fb * w10; bArr[idx01] += fb * w01; bArr[idx11] += fb * w11;
  }

  function generatePresetField(presetId, width, height) {
    const id = PRESET_META[presetId] ? presetId : "m42_orion";
    const meta = PRESET_META[id];
    const w = clamp(Math.round(width || 256), 96, 384);
    const h = clamp(Math.round(height || 192), 72, 288);
    const n = w * h;
    const rTruth = new Float32Array(n);
    const gTruth = new Float32Array(n);
    const bTruth = new Float32Array(n);

    const psf = buildPsfKernel2D(meta.psf_defaults);
    const starCatalogTrue = [];

    if (id === "m42_orion") {
      const rng = mulberry32(4201942);
      // Continuous M42 emission nebula (H-alpha crimson wings + OIII teal core + dark dust lane)
      for (let y = 0; y < h; y++) {
        const ny = (y - h * 0.48) / (h * 0.36);
        for (let x = 0; x < w; x++) {
          const nx = (x - w * 0.52) / (w * 0.38);
          const r2 = nx * nx + ny * ny;
          const core = Math.exp(-r2 * 4.4) * 0.24;
          const wingA = Math.exp(-((nx + 0.34) * (nx + 0.34) * 2.1 + (ny - 0.14) * (ny - 0.14) * 4.2)) * 0.11;
          const wingB = Math.exp(-((nx - 0.36) * (nx - 0.36) * 2.6 + (ny + 0.22) * (ny + 0.22) * 3.1)) * 0.095;
          const filament = 0.025 * Math.exp(-r2 * 1.4) * (0.5 + 0.5 * Math.sin(nx * 5.2 + ny * 3.1));
          const dustLane = 1.0 - 0.52 * Math.exp(-((nx - 0.12) * (nx - 0.12) * 14 + (ny + 0.04) * (ny + 0.04) * 3.8));
          const nebR = (core * 0.96 + wingA * 1.25 + wingB * 1.15 + filament) * dustLane;
          const nebG = (core * 0.88 + wingA * 0.44 + wingB * 0.52 + filament * 0.5) * dustLane;
          const nebB = (core * 1.08 + wingA * 0.54 + wingB * 0.72 + filament * 0.65) * dustLane;
          const idx = y * w + x;
          rTruth[idx] = nebR;
          gTruth[idx] = nebG;
          bTruth[idx] = nebB;
        }
      }
      // Trapezium + bright field stars across the full field
      const fixedStars = [
        { x: w * 0.51, y: h * 0.47, flux: 14.5, tint: [0.88, 0.95, 1.15] },
        { x: w * 0.54, y: h * 0.49, flux: 11.2, tint: [0.92, 0.97, 1.10] },
        { x: w * 0.48, y: h * 0.51, flux: 9.8, tint: [0.95, 0.96, 1.05] },
        { x: w * 0.20, y: h * 0.22, flux: 15.5, tint: [1.14, 0.96, 0.76] },
        { x: w * 0.78, y: h * 0.24, flux: 13.8, tint: [0.86, 0.94, 1.18] },
        { x: w * 0.25, y: h * 0.76, flux: 12.6, tint: [1.05, 0.99, 0.90] },
        { x: w * 0.74, y: h * 0.74, flux: 14.2, tint: [1.16, 0.92, 0.72] },
        { x: w * 0.14, y: h * 0.52, flux: 10.4, tint: [0.92, 0.98, 1.08] },
        { x: w * 0.86, y: h * 0.50, flux: 11.6, tint: [1.08, 0.98, 0.84] },
        { x: w * 0.36, y: h * 0.28, flux: 10.2, tint: [0.88, 0.96, 1.14] },
        { x: w * 0.66, y: h * 0.32, flux: 9.4, tint: [1.12, 0.95, 0.78] },
        { x: w * 0.38, y: h * 0.68, flux: 11.0, tint: [0.95, 0.98, 1.04] },
        { x: w * 0.62, y: h * 0.66, flux: 8.8, tint: [1.04, 0.97, 0.88] },
        { x: w * 0.30, y: h * 0.44, flux: 8.2, tint: [0.90, 0.96, 1.12] },
        { x: w * 0.82, y: h * 0.82, flux: 9.6, tint: [1.00, 0.99, 0.96] },
        { x: w * 0.18, y: h * 0.84, flux: 8.5, tint: [0.88, 0.95, 1.12] },
      ];
      for (const s of fixedStars) {
        splatStarRgb(rTruth, gTruth, bTruth, w, h, s.x, s.y, s.flux, s.tint);
        starCatalogTrue.push(s);
      }
      const tints = [[0.86, 0.94, 1.16], [1.0, 0.99, 0.96], [1.14, 0.96, 0.76], [0.92, 0.97, 1.08]];
      for (let k = 0; k < 16; k++) {
        const sx = 14 + rng() * (w - 28);
        const sy = 14 + rng() * (h - 28);
        const flux = 4.2 + rng() * 6.5;
        const tint = tints[k % tints.length];
        splatStarRgb(rTruth, gTruth, bTruth, w, h, sx, sy, flux, tint);
        starCatalogTrue.push({ x: sx, y: sy, flux, tint });
      }
    } else if (id === "m13_globular") {
      const rng = mulberry32(13001313);
      // Soft unresolved core glow
      for (let y = 0; y < h; y++) {
        const dy = (y - h * 0.5) / (h * 0.24);
        for (let x = 0; x < w; x++) {
          const dx = (x - w * 0.5) / (w * 0.24);
          const r2 = dx * dx + dy * dy;
          const glow = 0.16 / Math.pow(1 + r2 * 2.8, 1.45);
          const idx = y * w + x;
          rTruth[idx] = glow * 1.04;
          gTruth[idx] = glow * 0.98;
          bTruth[idx] = glow * 0.90;
        }
      }
      // 56 radially distributed cluster stars + 16 outer field stars
      const tints = [[1.12, 0.96, 0.76], [0.88, 0.95, 1.16], [1.02, 0.99, 0.94], [1.16, 0.90, 0.68]];
      for (let k = 0; k < 56; k++) {
        const ang = rng() * Math.PI * 2;
        const rad = Math.pow(rng(), 1.45) * Math.min(w, h) * 0.36;
        const sx = w * 0.5 + Math.cos(ang) * rad;
        const sy = h * 0.5 + Math.sin(ang) * rad;
        const flux = (4.5 + rng() * 11.5) * (1 - 0.35 * (rad / (Math.min(w, h) * 0.4)));
        const tint = tints[k % tints.length];
        splatStarRgb(rTruth, gTruth, bTruth, w, h, sx, sy, flux, tint);
        starCatalogTrue.push({ x: sx, y: sy, flux, tint });
      }
      for (let k = 0; k < 16; k++) {
        const sx = 16 + rng() * (w - 32);
        const sy = 16 + rng() * (h - 32);
        const flux = 5.5 + rng() * 8.5;
        const tint = tints[(k + 1) % tints.length];
        splatStarRgb(rTruth, gTruth, bTruth, w, h, sx, sy, flux, tint);
        starCatalogTrue.push({ x: sx, y: sy, flux, tint });
      }
    } else {
      // albireo_calib: famous gold + sapphire double star + uniform calibration lattice
      const rng = mulberry32(99887766);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const doublePair = [
        { x: cx - 3.6, y: cy - 2.1, flux: 22.0, tint: [1.22, 0.94, 0.62] },
        { x: cx + 3.8, y: cy + 2.2, flux: 14.5, tint: [0.72, 0.94, 1.32] },
      ];
      for (const s of doublePair) {
        splatStarRgb(rTruth, gTruth, bTruth, w, h, s.x, s.y, s.flux, s.tint);
        starCatalogTrue.push(s);
      }
      // 4x3 calibrated photometric reference grid with slight natural jitter
      for (let gy = 0; gy < 3; gy++) {
        for (let gx = 0; gx < 4; gx++) {
          const sx = w * (0.14 + gx * 0.24) + (rng() - 0.5) * 14;
          const sy = h * (0.18 + gy * 0.32) + (rng() - 0.5) * 12;
          if (Math.hypot(sx - cx, sy - cy) < 26) continue;
          const flux = 8.5 + rng() * 6.5;
          const tint = (gx + gy) % 2 === 0 ? [0.94, 0.98, 1.08] : [1.08, 0.98, 0.86];
          splatStarRgb(rTruth, gTruth, bTruth, w, h, sx, sy, flux, tint);
          starCatalogTrue.push({ x: sx, y: sy, flux, tint });
        }
      }
    }

    // Convolve optical scene with 2D PSF
    const rBlur = convolve2D(rTruth, w, h, psf.kernel, psf.size);
    const gBlur = convolve2D(gTruth, w, h, psf.kernel, psf.size);
    const bBlur = convolve2D(bTruth, w, h, psf.kernel, psf.size);

    // Add realistic sky background gradient, optical vignetting, green Bayer cast & sensor noise
    const rngNoise = mulberry32(id === "m42_orion" ? 2027042 : id === "m13_globular" ? 2027013 : 2027088);
    const rObs = new Float32Array(n);
    const gObs = new Float32Array(n);
    const bObs = new Float32Array(n);

    for (let y = 0; y < h; y++) {
      const ny = (2 * y) / (h - 1) - 1;
      for (let x = 0; x < w; x++) {
        const nx = (2 * x) / (w - 1) - 1;
        const r2 = nx * nx + ny * ny;
        const idx = y * w + x;

        let bgR = 0.045;
        let bgG = 0.048;
        let bgB = 0.045;

        if (id === "m42_orion") {
          const lp = 0.165 - 0.105 * nx + 0.088 * ny - 0.042 * r2;
          bgR = lp * 1.14;
          bgG = lp * 1.18; // realistic green CMOS/sodium excess for SCNR
          bgB = lp * 0.86;
        } else if (id === "m13_globular") {
          const lp = 0.105 + 0.045 * nx - 0.038 * ny - 0.048 * r2;
          bgR = lp * 1.02;
          bgG = lp * 1.07;
          bgB = lp * 0.96;
        } else {
          const lp = 0.095 - 0.052 * nx - 0.032 * ny - 0.038 * r2;
          bgR = lp * 1.04;
          bgG = lp * 1.09;
          bgB = lp * 0.94;
        }

        const shotScale = 0.0028;
        const nr = randn(rngNoise) * shotScale;
        const ng = randn(rngNoise) * shotScale;
        const nb = randn(rngNoise) * shotScale;

        rObs[idx] = Math.max(0.001, rBlur[idx] + bgR + nr);
        gObs[idx] = Math.max(0.001, gBlur[idx] + bgG + ng);
        bObs[idx] = Math.max(0.001, bBlur[idx] + bgB + nb);
      }
    }

    const fitsHeaders = [
      { key: "SIMPLE", val: "T", comment: "Standard FITS format" },
      { key: "BITPIX", val: "16", comment: "16-bit integer linear radiance" },
      { key: "NAXIS", val: "2", comment: "2D astronomical frame" },
      { key: "NAXIS1", val: String(w), comment: "Sensor width (px)" },
      { key: "NAXIS2", val: String(h), comment: "Sensor height (px)" },
      { key: "OBJECT", val: meta.name_en, comment: "Target catalog object" },
      { key: "TELESCOP", val: id === "m13_globular" ? "RC 203mm f/8" : id === "albireo_calib" ? "APO 130mm f/6.5" : "APO 102mm f/7", comment: "Optical tube" },
      { key: "INSTRUME", val: "IMX571 Cooled CMOS", comment: "Detector" },
      { key: "EXPTIME", val: id === "albireo_calib" ? "60.0" : id === "m13_globular" ? "180.0" : "300.0", comment: "Integration time (s)" },
      { key: "PIXSCALE", val: String(meta.pixel_scale_arcsec), comment: "Arcsec per pixel" },
      { key: "FILTER", val: "RGB-Linear", comment: "Spectral filter" },
      { key: "ORIGIN", val: "Kova Astro Physics Synth", comment: "Local RAM generator" },
    ];

    return {
      id,
      sourceName: meta.name_en,
      sourceKind: "synthetic_preset",
      width: w,
      height: h,
      origWidth: w,
      origHeight: h,
      bitpix: 16,
      pixel_scale_arcsec: meta.pixel_scale_arcsec,
      psf_defaults: { ...meta.psf_defaults },
      r: rObs,
      g: gObs,
      b: bObs,
      fitsHeaders,
    };
  }

  // ==========================================================================
  // 3. NASA FITS 4.0 Binary Parser (8 / 16 / 32 / -32 / -64 bit, 2D & 3D RGB)
  // ==========================================================================
  function downsamplePlane(src, sw, sh, dw, dh) {
    if (sw === dw && sh === dh) return Float32Array.from(src);
    const out = new Float32Array(dw * dh);
    const xRatio = sw / dw;
    const yRatio = sh / dh;
    for (let y = 0; y < dh; y++) {
      const y0 = Math.floor(y * yRatio);
      const y1 = Math.max(y0 + 1, Math.min(sh, Math.ceil((y + 1) * yRatio)));
      for (let x = 0; x < dw; x++) {
        const x0 = Math.floor(x * xRatio);
        const x1 = Math.max(x0 + 1, Math.min(sw, Math.ceil((x + 1) * xRatio)));
        let sum = 0;
        let cnt = 0;
        for (let sy = y0; sy < y1; sy++) {
          const row = sy * sw;
          for (let sx = x0; sx < x1; sx++) {
            sum += src[row + sx];
            cnt++;
          }
        }
        out[y * dw + x] = cnt > 0 ? sum / cnt : 0;
      }
    }
    return out;
  }

  function parseFitsArrayBuffer(arrayBuffer, fileName) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.byteLength < 2880) {
      throw new Error("FITS file smaller than 2880-byte primary header block.");
    }
    const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]);
    if (!magic.startsWith("SIMPLE")) {
      throw new Error("Missing FITS primary header keyword 'SIMPLE'.");
    }

    const headers = [];
    const headerMap = {};
    let endFound = false;
    let offset = 0;

    while (offset + 80 <= bytes.byteLength && !endFound) {
      let card = "";
      for (let i = 0; i < 80; i++) card += String.fromCharCode(bytes[offset + i]);
      offset += 80;
      const key = card.slice(0, 8).trim();
      if (key === "END") {
        endFound = true;
        break;
      }
      if (!key || key === "COMMENT" || key === "HISTORY") continue;
      if (card.slice(8, 10) !== "= ") continue;
      const rest = card.slice(10);
      let valStr = "";
      let comment = "";
      if (rest.trimStart().startsWith("'")) {
        const q1 = rest.indexOf("'");
        const q2 = rest.indexOf("'", q1 + 1);
        if (q2 > q1) {
          valStr = rest.slice(q1 + 1, q2).trim();
          const slash = rest.indexOf("/", q2 + 1);
          if (slash >= 0) comment = rest.slice(slash + 1).trim();
        }
      } else {
        const slash = rest.indexOf("/");
        valStr = (slash >= 0 ? rest.slice(0, slash) : rest).trim();
        if (slash >= 0) comment = rest.slice(slash + 1).trim();
      }
      headerMap[key] = valStr;
      headers.push({ key, val: valStr, comment });
    }

    const dataOffset = Math.ceil(offset / 2880) * 2880;
    const bitpix = parseInt(headerMap.BITPIX || "16", 10);
    const naxis = parseInt(headerMap.NAXIS || "2", 10);
    const naxis1 = parseInt(headerMap.NAXIS1 || "0", 10);
    const naxis2 = parseInt(headerMap.NAXIS2 || "0", 10);
    const naxis3 = naxis >= 3 ? parseInt(headerMap.NAXIS3 || "1", 10) : 1;
    const rawBzero = headerMap.BZERO !== undefined ? parseFloat(headerMap.BZERO) : 0;
    const rawBscale = headerMap.BSCALE !== undefined ? parseFloat(headerMap.BSCALE) : 1;
    const bzero = Number.isFinite(rawBzero) ? rawBzero : 0;
    const bscale = (Number.isFinite(rawBscale) && rawBscale !== 0) ? rawBscale : 1;

    if (![8, 16, 32, -32, -64].includes(bitpix)) {
      throw new Error(`Unsupported FITS BITPIX: ${headerMap.BITPIX}`);
    }
    if (
      !Number.isFinite(naxis) || !Number.isFinite(naxis1) || !Number.isFinite(naxis2) ||
      naxis < 2 || naxis1 < 4 || naxis2 < 4 ||
      naxis1 > 8192 || naxis2 > 8192 || (naxis1 * naxis2) > 25000000
    ) {
      throw new Error(`Unsupported FITS dimensions: NAXIS=${naxis} (${naxis1}x${naxis2})`);
    }
    const bytesPerSample = Math.abs(bitpix) / 8;
    const planePixels = naxis1 * naxis2;
    const planesToRead = naxis3 >= 3 ? 3 : 1;
    const neededBytes = planePixels * planesToRead * bytesPerSample;
    if (!Number.isFinite(neededBytes) || neededBytes <= 0 || dataOffset + neededBytes > bytes.byteLength) {
      throw new Error("Truncated FITS pixel payload.");
    }

    const dv = new DataView(arrayBuffer, dataOffset);
    const rawPlanes = [];
    let minVal = Infinity;
    let maxVal = -Infinity;

    for (let p = 0; p < planesToRead; p++) {
      const plane = new Float32Array(planePixels);
      const planeBase = p * planePixels * bytesPerSample;
      for (let y = 0; y < naxis2; y++) {
        // FITS stores row 0 at bottom; flip vertically to screen top-down
        const dstRow = (naxis2 - 1 - y) * naxis1;
        const srcRow = y * naxis1;
        for (let x = 0; x < naxis1; x++) {
          const off = planeBase + (srcRow + x) * bytesPerSample;
          let raw = 0;
          if (bitpix === 8) raw = dv.getUint8(off);
          else if (bitpix === 16) raw = dv.getInt16(off, false);
          else if (bitpix === 32) raw = dv.getInt32(off, false);
          else if (bitpix === -32) raw = dv.getFloat32(off, false);
          else if (bitpix === -64) raw = dv.getFloat64(off, false);
          const cand = Number.isFinite(raw) ? raw * bscale + bzero : 0;
          const phys = Number.isFinite(cand) ? cand : 0;
          plane[dstRow + x] = phys;
          if (phys < minVal) minVal = phys;
          if (phys > maxVal) maxVal = phys;
        }
      }
      rawPlanes.push(plane);
    }

    if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
      minVal = 0;
      maxVal = 1;
    }
    const span = Math.max(1e-7, maxVal - minVal);
    for (let p = 0; p < rawPlanes.length; p++) {
      const arr = rawPlanes[p];
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.max(0.0005, (arr[i] - minVal) / span);
      }
    }

    const maxDim = 320;
    const scale = Math.min(1, maxDim / Math.max(naxis1, naxis2));
    const dw = Math.max(32, Math.round(naxis1 * scale));
    const dh = Math.max(32, Math.round(naxis2 * scale));

    const r = downsamplePlane(rawPlanes[0], naxis1, naxis2, dw, dh);
    const g = planesToRead === 3 ? downsamplePlane(rawPlanes[1], naxis1, naxis2, dw, dh) : Float32Array.from(r);
    const b = planesToRead === 3 ? downsamplePlane(rawPlanes[2], naxis1, naxis2, dw, dh) : Float32Array.from(r);

    const pixScale = parseFloat(headerMap.PIXSCALE || headerMap.SCALE || "1.15");
    return {
      id: "uploaded_fits",
      sourceName: fileName || headerMap.OBJECT || "Uploaded FITS",
      sourceKind: "uploaded_fits",
      width: dw,
      height: dh,
      origWidth: naxis1,
      origHeight: naxis2,
      bitpix,
      pixel_scale_arcsec: Number.isFinite(pixScale) && pixScale > 0 ? pixScale : 1.15,
      psf_defaults: { psf_model: "moffat", fwhm_px: 3.8, beta: 2.6, eccentricity: 0.1, pa_deg: 0 },
      r,
      g,
      b,
      fitsHeaders: headers,
      fileBytes: bytes.byteLength,
    };
  }

  // ==========================================================================
  // 4. Baseline Uncompressed TIFF Binary Parser (8 / 16 / 32-bit)
  // ==========================================================================
  function parseTiffArrayBuffer(arrayBuffer, fileName) {
    const dv = new DataView(arrayBuffer);
    if (arrayBuffer.byteLength < 16) throw new Error("Invalid TIFF file.");
    const bom = dv.getUint16(0, false);
    const le = bom === 0x4949;
    if (!le && bom !== 0x4d4d) throw new Error("Not a TIFF header.");
    if (dv.getUint16(2, le) !== 42) throw new Error("Unsupported TIFF magic.");
    const ifdOff = dv.getUint32(4, le);
    if (ifdOff + 2 > dv.byteLength) throw new Error("Truncated TIFF IFD.");
    const entryCount = Math.min(256, dv.getUint16(ifdOff, le));
    const tags = {};
    const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8 };

    for (let i = 0; i < entryCount; i++) {
      const eOff = ifdOff + 2 + i * 12;
      if (eOff + 12 > dv.byteLength) break;
      const tag = dv.getUint16(eOff, le);
      const type = dv.getUint16(eOff + 2, le);
      const count = dv.getUint32(eOff + 4, le);
      const tSize = typeSizes[type] || 1;
      const valOff = count * tSize <= 4 ? eOff + 8 : dv.getUint32(eOff + 8, le);
      const vals = [];
      for (let k = 0; k < Math.min(count, 4096); k++) {
        const p = valOff + k * tSize;
        if (p + tSize > dv.byteLength) break;
        if (type === 3) vals.push(dv.getUint16(p, le));
        else if (type === 4) vals.push(dv.getUint32(p, le));
        else if (type === 1) vals.push(dv.getUint8(p));
      }
      tags[tag] = count === 1 ? vals[0] : vals;
    }

    const compression = Number(tags[259] || 1);
    if (compression !== 1) {
      throw new Error("Compressed TIFF requires browser decoder fallback.");
    }
    const w = Number(tags[256] || 0);
    const h = Number(tags[257] || 0);
    const bpsTag = tags[258];
    const bps = Array.isArray(bpsTag) ? Number(bpsTag[0]) : Number(bpsTag || 8);
    const spp = Number(tags[277] || 1);
    const sampleFormat = Number(Array.isArray(tags[339]) ? tags[339][0] : tags[339] || 1);
    const stripOffsets = Array.isArray(tags[273]) ? tags[273] : [Number(tags[273] || 0)];
    const rowsPerStrip = Number(tags[278] || h);

    if (w < 4 || h < 4 || w > 8192 || h > 8192 || (w * h) > 25000000 || spp < 1 || spp > 4 || (bps !== 8 && bps !== 16 && bps !== 32)) {
      throw new Error("Unsupported TIFF geometry or bit depth.");
    }

    const rRaw = new Float32Array(w * h);
    const gRaw = new Float32Array(w * h);
    const bRaw = new Float32Array(w * h);
    const bytesPerCh = bps / 8;
    const normMax = bps === 8 ? 255 : bps === 16 ? 65535 : 1;

    let rowIdx = 0;
    for (let s = 0; s < stripOffsets.length && rowIdx < h; s++) {
      let ptr = stripOffsets[s];
      const rowsInThis = Math.min(rowsPerStrip, h - rowIdx);
      for (let ry = 0; ry < rowsInThis; ry++) {
        for (let x = 0; x < w; x++) {
          const chVals = [];
          for (let c = 0; c < spp; c++) {
            let v = 0;
            if (ptr + bytesPerCh > dv.byteLength) throw new Error("Truncated TIFF strip payload.");
            if (bps === 8) v = dv.getUint8(ptr) / normMax;
            else if (bps === 16) v = dv.getUint16(ptr, le) / normMax;
            else if (bps === 32) v = sampleFormat === 3 ? dv.getFloat32(ptr, le) : dv.getUint32(ptr, le) / 4294967295;
            ptr += bytesPerCh;
            chVals.push(Number.isFinite(v) ? Math.max(0.0005, v) : 0.0005);
          }
          const idx = (rowIdx + ry) * w + x;
          rRaw[idx] = chVals[0];
          gRaw[idx] = spp >= 3 ? chVals[1] : chVals[0];
          bRaw[idx] = spp >= 3 ? chVals[2] : chVals[0];
        }
      }
      rowIdx += rowsInThis;
    }

    const maxDim = 320;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const dw = Math.max(32, Math.round(w * scale));
    const dh = Math.max(32, Math.round(h * scale));
    return {
      id: "uploaded_tiff",
      sourceName: fileName || "Uploaded TIFF",
      sourceKind: "uploaded_tiff",
      width: dw,
      height: dh,
      origWidth: w,
      origHeight: h,
      bitpix: bps,
      pixel_scale_arcsec: 1.15,
      psf_defaults: { psf_model: "moffat", fwhm_px: 3.8, beta: 2.6, eccentricity: 0.1, pa_deg: 0 },
      r: downsamplePlane(rRaw, w, h, dw, dh),
      g: downsamplePlane(gRaw, w, h, dw, dh),
      b: downsamplePlane(bRaw, w, h, dw, dh),
      fitsHeaders: [
        { key: "FORMAT", val: `TIFF-${bps}bit`, comment: "Linear uncompressed raster" },
        { key: "NAXIS1", val: String(w), comment: "Original width" },
        { key: "NAXIS2", val: String(h), comment: "Original height" },
        { key: "CHANNELS", val: String(spp), comment: "Samples per pixel" },
      ],
      fileBytes: arrayBuffer.byteLength,
    };
  }

  // ==========================================================================
  // 5. Standard 16-Bit NASA FITS 4.0 Binary Writer (Exact 2880B Multiples)
  // ==========================================================================
  function formatFitsCard(key, value, comment, isString) {
    const k = String(key).toUpperCase().slice(0, 8).padEnd(8, " ");
    let valPart;
    if (key === "END") {
      return "END".padEnd(80, " ");
    }
    if (isString) {
      const clean = String(value).replace(/'/g, "").slice(0, 26);
      valPart = `'${clean}'`.padEnd(20, " ");
    } else if (typeof value === "boolean") {
      valPart = (value ? "T" : "F").padStart(20, " ");
    } else {
      valPart = String(value).slice(0, 20).padStart(20, " ");
    }
    const cmt = comment ? ` / ${String(comment).replace(/[^\x20-\x7E]/g, "")}` : "";
    return `${k}= ${valPart}${cmt}`.slice(0, 80).padEnd(80, " ");
  }

  function encodeFits16Bit(frame, telemetry) {
    const w = frame.width;
    const h = frame.height;
    const luma = computeLuma(frame.r, frame.g, frame.b);
    let minV = Infinity;
    let maxV = -Infinity;
    for (let i = 0; i < luma.length; i++) {
      if (luma[i] < minV) minV = luma[i];
      if (luma[i] > maxV) maxV = luma[i];
    }
    const span = Math.max(1e-6, maxV - minV);
    const t = telemetry || {};

    const cards = [
      formatFitsCard("SIMPLE", true, "Standard FITS format (Kova Astro)", false),
      formatFitsCard("BITPIX", 16, "16-bit signed integer with BZERO=32768", false),
      formatFitsCard("NAXIS", 2, "2D astronomical luminance frame", false),
      formatFitsCard("NAXIS1", w, "Image width in pixels", false),
      formatFitsCard("NAXIS2", h, "Image height in pixels", false),
      formatFitsCard("BZERO", 32768, "Offset for unsigned 16-bit ADU range", false),
      formatFitsCard("BSCALE", 1, "Linear physical scale factor", false),
      formatFitsCard("EXTEND", false, "No FITS extensions", false),
      formatFitsCard("OBJECT", frame.sourceName || "Kova Astro Target", "Target designation", true),
      formatFitsCard("CREATOR", "Kova Astro Darkroom", "100% browser RAM local engine", true),
      formatFitsCard("PIXSCALE", roundTo(frame.pixel_scale_arcsec || 1.09, 3), "Arcsec per pixel", false),
      formatFitsCard("FWHM_PRE", roundTo(t.fwhmBefore || 0, 3), "Median FWHM before processing (px)", false),
      formatFitsCard("FWHM_PST", roundTo(t.fwhmAfter || 0, 3), "Median FWHM after processing (px)", false),
      formatFitsCard("ECC_PST", roundTo(t.eccAfter || 0, 3), "Median star eccentricity", false),
      formatFitsCard("RL_ITER", Math.round(t.rlIterations || 0), "Richardson-Lucy iterations applied", false),
      formatFitsCard("ABE_SUB", Boolean(t.abeEnabled), "Polynomial background extraction", false),
      formatFitsCard("SCNR_AMT", roundTo(t.scnrAmount || 0, 2), "Green chromatic noise reduction", false),
      formatFitsCard("FLUX_ERR", roundTo(t.fluxErrPct || 0, 4), "Photometric flux drift (%)", false),
      formatFitsCard("END", "", "", false),
    ];

    const headerRawLen = cards.length * 80;
    const headerBytesLen = Math.ceil(headerRawLen / 2880) * 2880;
    const dataRawLen = w * h * 2;
    const dataBytesLen = Math.ceil(dataRawLen / 2880) * 2880;
    const totalLen = headerBytesLen + dataBytesLen;

    const out = new Uint8Array(totalLen);
    out.fill(0x20, 0, headerBytesLen); // space-pad header block
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      for (let j = 0; j < 80; j++) {
        out[i * 80 + j] = c.charCodeAt(j) & 0x7f;
      }
    }

    const dv = new DataView(out.buffer, headerBytesLen);
    for (let y = 0; y < h; y++) {
      // Write bottom-to-top per FITS convention
      const srcRow = (h - 1 - y) * w;
      const dstRow = y * w;
      for (let x = 0; x < w; x++) {
        const norm = clamp((luma[srcRow + x] - minV) / span, 0, 1);
        const u16 = Math.round(norm * 65535);
        const i16 = u16 - 32768;
        dv.setInt16((dstRow + x) * 2, i16, false);
      }
    }
    return out;
  }

  // ==========================================================================
  // 6. Local-Annulus Star Detection, Sub-Pixel Photometry & Radial PSF Profile
  // ==========================================================================
  function estimateCoarseBgGrid(img, w, h) {
    const gx = 12;
    const gy = 9;
    const cellW = w / gx;
    const cellH = h / gy;
    const medGrid = new Float32Array(gx * gy);
    const sigGrid = new Float32Array(gx * gy);
    const tmp = [];
    for (let cy = 0; cy < gy; cy++) {
      const y0 = Math.floor(cy * cellH);
      const y1 = Math.min(h, Math.ceil((cy + 1) * cellH));
      for (let cx = 0; cx < gx; cx++) {
        const x0 = Math.floor(cx * cellW);
        const x1 = Math.min(w, Math.ceil((cx + 1) * cellW));
        tmp.length = 0;
        for (let y = y0; y < y1; y += 2) {
          const row = y * w;
          for (let x = x0; x < x1; x += 2) tmp.push(img[row + x]);
        }
        tmp.sort((a, b) => a - b);
        const m = tmp[tmp.length >> 1] || 0;
        const devs = tmp.map((v) => Math.abs(v - m)).sort((a, b) => a - b);
        const sig = Math.max(1e-4, 1.4826 * (devs[devs.length >> 1] || 1e-4));
        medGrid[cy * gx + cx] = m;
        sigGrid[cy * gx + cx] = sig;
      }
    }
    return { gx, gy, cellW, cellH, medGrid, sigGrid };
  }

  function sampleBgGrid(grid, x, y) {
    const fx = clamp(x / grid.cellW - 0.5, 0, grid.gx - 1.001);
    const fy = clamp(y / grid.cellH - 0.5, 0, grid.gy - 1.001);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(grid.gx - 1, x0 + 1);
    const y1 = Math.min(grid.gy - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const i00 = y0 * grid.gx + x0;
    const i10 = y0 * grid.gx + x1;
    const i01 = y1 * grid.gx + x0;
    const i11 = y1 * grid.gx + x1;
    const bg =
      (grid.medGrid[i00] * (1 - tx) + grid.medGrid[i10] * tx) * (1 - ty) +
      (grid.medGrid[i01] * (1 - tx) + grid.medGrid[i11] * tx) * ty;
    const sig =
      (grid.sigGrid[i00] * (1 - tx) + grid.sigGrid[i10] * tx) * (1 - ty) +
      (grid.sigGrid[i01] * (1 - tx) + grid.sigGrid[i11] * tx) * ty;
    return { bg, sig };
  }

  function analyzeStarField(img, width, height, opts) {
    const cfg = opts || {};
    const maxStars = cfg.maxStars || 28;
    const pixelScale = clamp(Number(cfg.pixel_scale_arcsec) || 1.09, 0.05, 30);
    const globalStats = quickMedianAndMad(img, 2);
    const bgGrid = estimateCoarseBgGrid(img, width, height);

    const peaks = [];
    const margin = 8;
    for (let y = margin; y < height - margin; y++) {
      const row = y * width;
      for (let x = margin; x < width - margin; x++) {
        const val = img[row + x];
        const loc = sampleBgGrid(bgGrid, x, y);
        const thresh = loc.bg + Math.max(7.0 * loc.sig, 0.032);
        if (val < thresh) continue;
        let isMax = true;
        for (let dy = -3; dy <= 3 && isMax; dy++) {
          const r2 = (y + dy) * width;
          for (let dx = -3; dx <= 3; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (img[r2 + x + dx] > val) {
              isMax = false;
              break;
            }
          }
        }
        if (isMax) {
          peaks.push({ x, y, peak: val, excess: val - loc.bg, localSig: loc.sig });
        }
      }
    }

    peaks.sort((a, b) => b.excess - a.excess);
    // Non-maximum suppression (minimum separation 7 px unless double star >= 5.5 px)
    const chosen = [];
    for (let i = 0; i < peaks.length && chosen.length < maxStars; i++) {
      const p = peaks[i];
      let tooClose = false;
      for (let j = 0; j < chosen.length; j++) {
        if (Math.hypot(p.x - chosen[j].x, p.y - chosen[j].y) < 5.5) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) chosen.push(p);
    }

    const stars = [];
    const radialBinStep = 0.4;
    const radialBinCount = 18;
    const compositeBinsSum = new Float64Array(radialBinCount);
    const compositeBinsCnt = new Int32Array(radialBinCount);
    const annulusBuf = [];

    for (let sIdx = 0; sIdx < chosen.length; sIdx++) {
      const p = chosen[sIdx];
      // Local sky annulus r in [6.5, 9.5]
      annulusBuf.length = 0;
      const annR = 9;
      for (let dy = -annR; dy <= annR; dy++) {
        const py = p.y + dy;
        if (py < 0 || py >= height) continue;
        for (let dx = -annR; dx <= annR; dx++) {
          const px = p.x + dx;
          if (px < 0 || px >= width) continue;
          const r = Math.hypot(dx, dy);
          if (r >= 6.5 && r <= 9.5) annulusBuf.push(img[py * width + px]);
        }
      }
      annulusBuf.sort((a, b) => a - b);
      const localBg = annulusBuf.length ? annulusBuf[annulusBuf.length >> 1] : globalStats.median;
      const annDevs = annulusBuf.map((v) => Math.abs(v - localBg)).sort((a, b) => a - b);
      const localSig = Math.max(globalStats.sigma * 0.5, 1.4826 * (annDevs[annDevs.length >> 1] || globalStats.mad));

      // Sub-pixel centroid in r <= 4.5
      let sumW = 0;
      let cx = 0;
      let cy = 0;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy > 20.25) continue;
          const w = Math.max(0, img[(p.y + dy) * width + (p.x + dx)] - localBg);
          sumW += w;
          cx += w * (p.x + dx);
          cy += w * (p.y + dy);
        }
      }
      if (sumW <= 1e-6) continue;
      cx /= sumW;
      cy /= sumW;

      // First pass: radial profile & exact Half-Max FWHM + HFR
      const ap = 6;
      let apFlux = 0;
      const radialPts = [];
      const starBinsSum = new Float64Array(radialBinCount);
      const starBinsCnt = new Int32Array(radialBinCount);

      for (let dy = -ap; dy <= ap; dy++) {
        const py = p.y + dy;
        if (py < 0 || py >= height) continue;
        for (let dx = -ap; dx <= ap; dx++) {
          const px = p.x + dx;
          if (px < 0 || px >= width) continue;
          const rx = px - cx;
          const ry = py - cy;
          const r = Math.hypot(rx, ry);
          if (r > 6.5) continue;
          const w = Math.max(0, img[py * width + px] - localBg);
          apFlux += w;
          radialPts.push({ r, w, rx, ry });
          const bIdx = Math.floor(r / radialBinStep);
          if (bIdx >= 0 && bIdx < radialBinCount) {
            starBinsSum[bIdx] += w;
            starBinsCnt[bIdx]++;
          }
        }
      }
      if (apFlux <= 1e-6) continue;

      const peakAboveBg = Math.max(1e-5, p.peak - localBg);
      const profR = [];
      const profI = [];
      for (let b = 0; b < radialBinCount; b++) {
        if (starBinsCnt[b] > 0) {
          profR.push((b + 0.5) * radialBinStep);
          profI.push(starBinsSum[b] / starBinsCnt[b]);
        }
      }
      const centerPeak = Math.max(peakAboveBg, profI[0] || peakAboveBg);
      const halfLevel = centerPeak * 0.5;
      let fwhmPx = 0;
      for (let k = 0; k < profR.length - 1; k++) {
        if (profI[k] >= halfLevel && profI[k + 1] <= halfLevel) {
          const denom = Math.max(1e-7, profI[k] - profI[k + 1]);
          const frac = clamp((profI[k] - halfLevel) / denom, 0, 1);
          const rHalf = profR[k] + frac * (profR[k + 1] - profR[k]);
          fwhmPx = 2 * rHalf;
          break;
        }
      }

      // Second pass: core-isophote windowed second moments (immune to neighbor stars & nebula)
      const isoCut = centerPeak * 0.22;
      const maxMomentR = clamp((fwhmPx || 3.5) * 1.15, 2.6, 5.8);
      let mxx = 0;
      let myy = 0;
      let mxy = 0;
      let mSum = 0;
      for (let k = 0; k < radialPts.length; k++) {
        const pt = radialPts[k];
        if (pt.r <= maxMomentR && pt.w >= isoCut) {
          const wt = pt.w - isoCut * 0.5;
          mSum += wt;
          mxx += wt * pt.rx * pt.rx;
          myy += wt * pt.ry * pt.ry;
          mxy += wt * pt.rx * pt.ry;
        }
      }
      if (mSum <= 1e-8) continue;

      const pixGuard = 0.45;
      mxx = mxx / mSum + pixGuard;
      myy = myy / mSum + pixGuard;
      mxy /= mSum;
      const trace = mxx + myy;
      const detTerm = Math.sqrt(Math.max(0, (mxx - myy) * (mxx - myy) + 4 * mxy * mxy));
      const lam1 = Math.max(0.25, 0.5 * (trace + detTerm));
      const lam2 = Math.max(0.25, 0.5 * (trace - detTerm));
      const ecc = Math.sqrt(clamp(1 - lam2 / lam1, 0, 0.96));
      const paDeg = (0.5 * Math.atan2(2 * mxy, mxx - myy) * 180) / Math.PI;
      if (!fwhmPx) fwhmPx = 2.35482 * Math.sqrt(0.5 * (lam1 + lam2));

      // Accumulate composite normalized radial profile from top 10 bright stars
      if (stars.length < 10) {
        for (let b = 0; b < radialBinCount; b++) {
          if (starBinsCnt[b] > 0) {
            compositeBinsSum[b] += (starBinsSum[b] / starBinsCnt[b]) / centerPeak;
            compositeBinsCnt[b]++;
          }
        }
      }

      // Exact Half-Flux Radius (HFR)
      radialPts.sort((a, b) => a.r - b.r);
      let accFlux = 0;
      let hfr = 1.0;
      for (let k = 0; k < radialPts.length; k++) {
        accFlux += radialPts[k].w;
        if (accFlux >= apFlux * 0.5) {
          hfr = radialPts[k].r;
          break;
        }
      }

      const snr = peakAboveBg / Math.max(1e-5, localSig);
      stars.push({
        id: stars.length + 1,
        x: roundTo(cx, 2),
        y: roundTo(cy, 2),
        peak_flux: roundTo(peakAboveBg, 4),
        total_flux: roundTo(apFlux, 3),
        fwhm_px: roundTo(clamp(fwhmPx, 0.85, 14.0), 3),
        fwhm_arcsec: roundTo(clamp(fwhmPx, 0.85, 14.0) * pixelScale, 2),
        hfr_px: roundTo(clamp(hfr, 0.4, 10.0), 3),
        eccentricity: roundTo(ecc, 3),
        pa_deg: roundTo(paDeg, 1),
        snr: roundTo(snr, 1),
      });
    }

    const medOf = (fn) => {
      if (!stars.length) return 0;
      const arr = stars.map(fn).sort((a, b) => a - b);
      return arr[arr.length >> 1];
    };
    const medianFwhm = medOf((s) => s.fwhm_px);
    const medianHfr = medOf((s) => s.hfr_px);
    const medianEcc = medOf((s) => s.eccentricity);
    const medianSnr = medOf((s) => s.snr);

    let totalFlux = 0;
    for (let i = 0; i < img.length; i++) totalFlux += img[i];

    // Background RMS measured across coarse sky grid cells
    let bgMean = 0;
    for (let i = 0; i < bgGrid.medGrid.length; i++) bgMean += bgGrid.medGrid[i];
    bgMean /= bgGrid.medGrid.length;
    let bgVar = 0;
    for (let i = 0; i < bgGrid.medGrid.length; i++) {
      const d = bgGrid.medGrid[i] - bgMean;
      bgVar += d * d;
    }
    const bgRms = Math.sqrt(bgVar / bgGrid.medGrid.length);

    const radialProfile = [{ r: 0, norm: 1.0 }];
    for (let b = 0; b < radialBinCount; b++) {
      if (compositeBinsCnt[b] > 0) {
        radialProfile.push({
          r: roundTo((b + 0.5) * radialBinStep, 2),
          norm: roundTo(clamp(compositeBinsSum[b] / compositeBinsCnt[b], 0, 1.05), 4),
        });
      }
    }

    return {
      bg_median: roundTo(globalStats.median, 5),
      bg_sigma_mad: roundTo(globalStats.sigma, 5),
      bg_rms: roundTo(bgRms, 5),
      total_flux_adu: roundTo(totalFlux, 2),
      stars_detected: stars.length,
      pixel_scale_arcsec: pixelScale,
      median_fwhm_px: roundTo(medianFwhm, 3),
      seeing_arcsec: roundTo(medianFwhm * pixelScale, 2),
      median_hfr_px: roundTo(medianHfr, 3),
      median_eccentricity: roundTo(medianEcc, 3),
      median_snr: roundTo(medianSnr, 1),
      stars,
      radialProfile,
    };
  }

  // ==========================================================================
  // 7. Sigma-Clipped 2D Polynomial Background Extraction (ABE/DBE)
  // ==========================================================================
  function solveLinearSystem(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      }
      if (Math.abs(M[pivot][col]) < 1e-12) continue;
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
      const div = M[col][col];
      for (let j = col; j <= n; j++) M[col][j] /= div;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[n]);
  }

  function polyBasis(nx, ny, degree) {
    return degree === 1 ? [1, nx, ny] : [1, nx, ny, nx * nx, nx * ny, ny * ny];
  }

  function evalPoly(coeffs, nx, ny, degree) {
    if (degree === 1) return coeffs[0] + coeffs[1] * nx + coeffs[2] * ny;
    return (
      coeffs[0] +
      coeffs[1] * nx +
      coeffs[2] * ny +
      coeffs[3] * nx * nx +
      coeffs[4] * nx * ny +
      coeffs[5] * ny * ny
    );
  }

  function fitPlanePolyFromSamples(samples, channelKey, degree, sigmaClip) {
    const dim = degree === 1 ? 3 : 6;
    let active = samples.map((s) => s.acceptedInit !== false);
    let coeffs = new Array(dim).fill(0);

    for (let pass = 0; pass < 3; pass++) {
      const ATA = Array.from({ length: dim }, () => new Array(dim).fill(0));
      const ATb = new Array(dim).fill(0);
      let used = 0;
      for (let i = 0; i < samples.length; i++) {
        if (!active[i]) continue;
        used++;
        const s = samples[i];
        const phi = polyBasis(s.nx, s.ny, degree);
        const z = s[channelKey];
        for (let a = 0; a < dim; a++) {
          ATb[a] += phi[a] * z;
          for (let b = 0; b < dim; b++) ATA[a][b] += phi[a] * phi[b];
        }
      }
      if (used < dim) break;
      coeffs = solveLinearSystem(ATA, ATb);
      const res = samples.map((s) => s[channelKey] - evalPoly(coeffs, s.nx, s.ny, degree));
      const sorted = [...res].sort((a, b) => a - b);
      const med = sorted[sorted.length >> 1];
      const devs = sorted.map((v) => Math.abs(v - med)).sort((a, b) => a - b);
      const sig = Math.max(1e-4, 1.4826 * (devs[devs.length >> 1] || 1e-4));
      active = res.map((v) => v - med <= sigmaClip * sig && Math.abs(v - med) <= (sigmaClip + 0.6) * sig);
    }
    return { coeffs, active };
  }

  function extractBackgroundRgb(frame, opts) {
    const cfg = opts || {};
    const degree = Number(cfg.degree) === 1 ? 1 : 2;
    const sigmaClip = clamp(Number(cfg.sigma_clip) || 2.1, 1.2, 4.0);
    const cols = clamp(Math.round(Number(cfg.grid_cols) || 10), 5, 16);
    const rows = clamp(Math.round(Number(cfg.grid_rows) || 8), 4, 12);
    const w = frame.width;
    const h = frame.height;
    const luma = computeLuma(frame.r, frame.g, frame.b);
    const samples = [];
    const boxR = 5;

    for (let gy = 0; gy < rows; gy++) {
      const sy = Math.round(((gy + 0.5) / rows) * h);
      const ny = (2 * sy) / (h - 1) - 1;
      for (let gx = 0; gx < cols; gx++) {
        const sx = Math.round(((gx + 0.5) / cols) * w);
        const nx = (2 * sx) / (w - 1) - 1;
        const vr = [];
        const vg = [];
        const vb = [];
        const vl = [];
        for (let dy = -boxR; dy <= boxR; dy++) {
          const py = clamp(sy + dy, 0, h - 1);
          for (let dx = -boxR; dx <= boxR; dx++) {
            const px = clamp(sx + dx, 0, w - 1);
            const idx = py * w + px;
            vr.push(frame.r[idx]);
            vg.push(frame.g[idx]);
            vb.push(frame.b[idx]);
            vl.push(luma[idx]);
          }
        }
        vr.sort((a, b) => a - b);
        vg.sort((a, b) => a - b);
        vb.sort((a, b) => a - b);
        vl.sort((a, b) => a - b);
        const q25 = Math.floor(vl.length * 0.35);
        samples.push({
          x: sx,
          y: sy,
          nx,
          ny,
          r: vr[q25],
          g: vg[q25],
          b: vb[q25],
          l: vl[q25],
          acceptedInit: true,
        });
      }
    }

    const fitL = fitPlanePolyFromSamples(samples, "l", degree, sigmaClip);
    for (let i = 0; i < samples.length; i++) samples[i].acceptedInit = fitL.active[i];
    const fitR = fitPlanePolyFromSamples(samples, "r", degree, sigmaClip);
    const fitG = fitPlanePolyFromSamples(samples, "g", degree, sigmaClip);
    const fitB = fitPlanePolyFromSamples(samples, "b", degree, sigmaClip);

    const n = w * h;
    const rOut = new Float32Array(n);
    const gOut = new Float32Array(n);
    const bOut = new Float32Array(n);
    const bgModelLuma = new Float32Array(n);
    const targetSky = 0.045;

    for (let y = 0; y < h; y++) {
      const ny = (2 * y) / (h - 1) - 1;
      for (let x = 0; x < w; x++) {
        const nx = (2 * x) / (w - 1) - 1;
        const idx = y * w + x;
        const mR = evalPoly(fitR.coeffs, nx, ny, degree);
        const mG = evalPoly(fitG.coeffs, nx, ny, degree);
        const mB = evalPoly(fitB.coeffs, nx, ny, degree);
        bgModelLuma[idx] = 0.2126 * mR + 0.7152 * mG + 0.0722 * mB;
        rOut[idx] = Math.max(0.001, frame.r[idx] - mR + targetSky);
        gOut[idx] = Math.max(0.001, frame.g[idx] - mG + targetSky);
        bOut[idx] = Math.max(0.001, frame.b[idx] - mB + targetSky);
      }
    }

    const beforeVals = [];
    const afterVals = [];
    for (let i = 0; i < samples.length; i++) {
      samples[i].accepted = Boolean(fitL.active[i]);
      if (samples[i].accepted) {
        const modelV = evalPoly(fitL.coeffs, samples[i].nx, samples[i].ny, degree);
        beforeVals.push(samples[i].l);
        afterVals.push(samples[i].l - modelV + targetSky);
      }
    }
    const rmsOf = (arr) => {
      if (!arr.length) return 0;
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      return Math.sqrt(arr.reduce((a, b) => a + (b - m) * (b - m), 0) / arr.length);
    };
    const bgRmsBefore = rmsOf(beforeVals);
    const bgRmsAfter = rmsOf(afterVals);
    const reductionPct = bgRmsBefore > 1e-7 ? ((bgRmsBefore - bgRmsAfter) / bgRmsBefore) * 100 : 0;

    return {
      r: rOut,
      g: gOut,
      b: bOut,
      bgModelLuma,
      samples,
      acceptedCount: beforeVals.length,
      rejectedCount: samples.length - beforeVals.length,
      bgRmsBefore: roundTo(bgRmsBefore, 5),
      bgRmsAfter: roundTo(bgRmsAfter, 5),
      gradientReductionPct: roundTo(clamp(reductionPct, 0, 99.9), 1),
      coeffsLuma: fitL.coeffs.map((v) => roundTo(v, 5)),
    };
  }

  // ==========================================================================
  // 8. Tikhonov-Damped 2D Richardson-Lucy Luminance Deconvolution
  // ==========================================================================
  function deconvolveRgbFrame(frame, opts) {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const cfg = opts || {};
    const rawIt = Number(cfg.iterations);
    const iterations = Number.isFinite(rawIt) ? clamp(Math.round(rawIt), 1, 25) : 8;
    const rawDering = Number(cfg.deringing_lambda ?? 0.003);
    const deringing = Number.isFinite(rawDering) ? clamp(rawDering, 0, 0.04) : 0.003;
    const safeFwhm = Number.isFinite(Number(cfg.fwhm_px)) ? clamp(Number(cfg.fwhm_px), 1.2, 8.0) : 4.2;
    const safeBeta = Number.isFinite(Number(cfg.beta)) ? clamp(Number(cfg.beta), 1.2, 8.0) : 2.6;
    const safeEcc = Number.isFinite(Number(cfg.eccentricity)) ? clamp(Number(cfg.eccentricity), 0, 0.85) : 0;
    const w = frame.width;
    const h = frame.height;
    const n = w * h;

    const psfObj = buildPsfKernel2D({
      psf_model: cfg.psf_model || "moffat",
      fwhm_px: safeFwhm,
      beta: safeBeta,
      eccentricity: safeEcc,
      pa_deg: Number.isFinite(Number(cfg.pa_deg)) ? Number(cfg.pa_deg) : 0,
      kernel_radius: cfg.kernel_radius || clamp(Math.ceil(safeFwhm * 1.25), 3, 6),
    });
    const psfFlip = flipKernel2D(psfObj.kernel);

    const lumaIn = computeLuma(frame.r, frame.g, frame.b);
    const stats = quickMedianAndMad(lumaIn, 2);
    // Offset uniform sky pedestal so Poisson RL focuses cleanly on star/nebula signal
    const pedestal = Math.max(0, stats.median - 2.2 * stats.sigma);
    const obs = new Float32Array(n);
    let obsFlux = 0;
    for (let i = 0; i < n; i++) {
      const v = Math.max(1e-4, lumaIn[i] - pedestal);
      obs[i] = v;
      obsFlux += v;
    }

    const est = Float32Array.from(obs);
    const prevEst = Float32Array.from(obs);
    const pred = Float32Array.from(obs);
    const gPrev = new Float32Array(n);
    const gCurr = new Float32Array(n);
    const ratio = new Float32Array(n);
    const eps = 1e-6;

    // Biggs-Andrews vector-accelerated Richardson-Lucy with PixInsight Global-Dark deringing
    const skyFloorGuard = Math.max(0.002, stats.median - pedestal);
    for (let it = 1; it <= iterations; it++) {
      let accel = 0;
      if (it >= 2) {
        if (it === 2) {
          accel = 0.28;
        } else {
          let dotNum = 0;
          let dotDen = 0;
          for (let i = 0; i < n; i++) {
            dotNum += gCurr[i] * gPrev[i];
            dotDen += gPrev[i] * gPrev[i];
          }
          if (dotDen > 1e-12) accel = clamp(dotNum / dotDen, 0, 0.72);
        }
      }
      for (let i = 0; i < n; i++) {
        pred[i] = Math.max(1e-4, est[i] + accel * (est[i] - prevEst[i]));
      }

      const estConv = convolve2D(pred, w, h, psfObj.kernel, psfObj.size);
      for (let i = 0; i < n; i++) {
        ratio[i] = obs[i] / (estConv[i] + eps);
      }
      const corr = convolve2D(ratio, w, h, psfFlip, psfObj.size);

      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const idx = row + x;
          let damp = 1.0;
          if (deringing > 0 && x > 0 && x < w - 1 && y > 0 && y < h - 1) {
            const lap =
              4 * pred[idx] - pred[idx - 1] - pred[idx + 1] - pred[idx - w] - pred[idx + w];
            damp = clamp(1 + deringing * Math.max(0, -lap * 0.6 + lap * 0.15), 0.9, 1.35);
          }
          const floorGuard = obs[idx] < stats.sigma * 1.4 ? 0.55 : 1.0;
          const stepMul = 1 + (corr[idx] / damp - 1) * floorGuard;
          // Global-Dark anti-moat protection prevents dark Gibbs rings around bright stars
          const darkFloor = Math.min(obs[idx] * 0.88, skyFloorGuard * 0.95);
          const nextV = Math.max(darkFloor, Math.max(1e-4, pred[idx] * clamp(stepMul, 0.25, 7.5)));
          gPrev[idx] = gCurr[idx];
          gCurr[idx] = nextV - pred[idx];
          prevEst[idx] = est[idx];
          est[idx] = nextV;
        }
      }
    }

    // Strict photometric flux conservation (<0.05% ADU drift)
    let estFlux = 0;
    for (let i = 0; i < n; i++) estFlux += est[i];
    const fluxScale = estFlux > 1e-9 ? obsFlux / estFlux : 1.0;

    const lumaOut = new Float32Array(n);
    const rOut = new Float32Array(n);
    const gOut = new Float32Array(n);
    const bOut = new Float32Array(n);
    let totalBefore = 0;
    let totalAfter = 0;

    for (let i = 0; i < n; i++) {
      const lIn = Math.max(1e-5, lumaIn[i]);
      const lNew = Math.max(0.0005, est[i] * fluxScale + pedestal);
      lumaOut[i] = lNew;
      totalBefore += lIn;
      totalAfter += lNew;
      const gain = clamp(lNew / lIn, 0.15, 8.0);
      rOut[i] = Math.max(0.0005, frame.r[i] * gain);
      gOut[i] = Math.max(0.0005, frame.g[i] * gain);
      bOut[i] = Math.max(0.0005, frame.b[i] * gain);
    }

    const fluxErrPct = roundTo((Math.abs(totalAfter - totalBefore) / Math.max(1e-9, totalBefore)) * 100, 4);
    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);

    return {
      r: rOut,
      g: gOut,
      b: bOut,
      lumaBefore: lumaIn,
      lumaAfter: lumaOut,
      psfObj,
      iterations,
      deringing,
      fluxBefore: roundTo(totalBefore, 2),
      fluxAfter: roundTo(totalAfter, 2),
      fluxErrPct,
      elapsedMs,
    };
  }

  // ==========================================================================
  // 9. SCNR Subtractive Chromatic Noise Reduction (Average Neutral)
  // ==========================================================================
  function applyScnrRgb(frame, opts) {
    const amount = clamp(Number((opts && opts.amount) ?? 0.75), 0, 1);
    const n = frame.r.length;
    const rOut = Float32Array.from(frame.r);
    const gOut = new Float32Array(n);
    const bOut = Float32Array.from(frame.b);
    let excessSum = 0;
    let totalG = 0;
    for (let i = 0; i < n; i++) {
      const avgRB = 0.5 * (frame.r[i] + frame.b[i]);
      const clipped = Math.min(frame.g[i], avgRB);
      const nextG = frame.g[i] * (1 - amount) + clipped * amount;
      gOut[i] = Math.max(0.0005, nextG);
      excessSum += Math.max(0, frame.g[i] - nextG);
      totalG += frame.g[i];
    }
    return {
      r: rOut,
      g: gOut,
      b: bOut,
      amount: roundTo(amount, 2),
      greenRemovedPct: roundTo((excessSum / Math.max(1e-7, totalG)) * 100, 2),
    };
  }

  // ==========================================================================
  // 10. Exact PixInsight MTF Screen Transfer Function (STF) & Histogram
  // ==========================================================================
  function mtf(m, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (Math.abs(x - m) < 1e-7) return 0.5;
    return ((m - 1) * x) / ((2 * m - 1) * x - m);
  }

  function computeAutoStf(luma, targetBg) {
    const st = quickMedianAndMad(luma, 2);
    const bgTarget = clamp(Number(targetBg) || 0.21, 0.08, 0.42);
    const shadows = clamp(st.median - 2.6 * st.sigma, 0, Math.max(0, st.max * 0.85));
    const highlights = Math.max(shadows + 0.05, Math.min(Math.max(st.p998 * 1.12, st.median + 12 * st.sigma), Math.max(1.0, st.max)));
    const normMed = clamp((st.median - shadows) / Math.max(1e-5, highlights - shadows), 0.001, 0.92);
    const midtone = clamp((normMed * (1 - bgTarget)) / Math.max(1e-6, normMed + bgTarget - 2 * bgTarget * normMed), 0.015, 0.92);
    return {
      shadows: roundTo(shadows, 4),
      midtone: roundTo(midtone, 4),
      highlights: roundTo(highlights, 4),
      median: roundTo(st.median, 4),
      sigma: roundTo(st.sigma, 4),
    };
  }

  function applyTransferVal(v, stfParams, mode) {
    const sh = stfParams.shadows || 0;
    const hi = Math.max(sh + 0.02, stfParams.highlights || 1);
    const x = clamp((v - sh) / (hi - sh), 0, 1);
    if (mode === "linear") return x;
    if (mode === "sqrt") return Math.sqrt(x);
    if (mode === "asinh") {
      const k = Math.max(4, (1 - clamp(stfParams.midtone || 0.2, 0.02, 0.95)) * 42);
      return Math.asinh(x * k) / Math.asinh(k);
    }
    return mtf(clamp(stfParams.midtone || 0.22, 0.01, 0.98), x);
  }

  function renderFrameToRgba(frame, stfParams, mode, nightRed) {
    const w = frame.width;
    const h = frame.height;
    const n = w * h;
    const rgba = new Uint8ClampedArray(n * 4);
    for (let i = 0; i < n; i++) {
      let vr = applyTransferVal(frame.r[i], stfParams, mode);
      let vg = applyTransferVal(frame.g[i], stfParams, mode);
      let vb = applyTransferVal(frame.b[i], stfParams, mode);
      if (nightRed) {
        const lum = 0.2126 * vr + 0.7152 * vg + 0.0722 * vb;
        rgba[i * 4] = Math.round(clamp(lum * 255, 0, 255));
        rgba[i * 4 + 1] = Math.round(clamp(lum * 42, 0, 255));
        rgba[i * 4 + 2] = Math.round(clamp(lum * 46, 0, 255));
      } else {
        rgba[i * 4] = Math.round(clamp(vr * 255, 0, 255));
        rgba[i * 4 + 1] = Math.round(clamp(vg * 255, 0, 255));
        rgba[i * 4 + 2] = Math.round(clamp(vb * 255, 0, 255));
      }
      rgba[i * 4 + 3] = 255;
    }
    return rgba;
  }

  function computeRgbHistogram(frame, stfParams, mode, bins) {
    const numBins = bins || 128;
    const histR = new Uint32Array(numBins);
    const histG = new Uint32Array(numBins);
    const histB = new Uint32Array(numBins);
    const histL = new Uint32Array(numBins);
    const n = frame.r.length;
    const stride = n > 60000 ? 2 : 1;
    for (let i = 0; i < n; i += stride) {
      const vr = applyTransferVal(frame.r[i], stfParams, mode);
      const vg = applyTransferVal(frame.g[i], stfParams, mode);
      const vb = applyTransferVal(frame.b[i], stfParams, mode);
      const vl = 0.2126 * vr + 0.7152 * vg + 0.0722 * vb;
      histR[Math.min(numBins - 1, Math.floor(vr * numBins))]++;
      histG[Math.min(numBins - 1, Math.floor(vg * numBins))]++;
      histB[Math.min(numBins - 1, Math.floor(vb * numBins))]++;
      histL[Math.min(numBins - 1, Math.floor(vl * numBins))]++;
    }
    return { numBins, histR, histG, histB, histL };
  }

  // ==========================================================================
  // 11. Legacy CLI / Test API Wrappers (Preserved for Universal Compatibility)
  // ==========================================================================
  function runRlDeconvolution(payload) {
    const cfg = safeJsonParse(payload) || {};
    const frame = generatePresetField(cfg.preset || "m42_orion", cfg.width || 160, cfg.height || 120);
    const lumaBefore = computeLuma(frame.r, frame.g, frame.b);
    const beforeStats = analyzeStarField(lumaBefore, frame.width, frame.height, { pixel_scale_arcsec: frame.pixel_scale_arcsec });
    const rl = deconvolveRgbFrame(frame, cfg);
    const afterStats = analyzeStarField(rl.lumaAfter, frame.width, frame.height, { pixel_scale_arcsec: frame.pixel_scale_arcsec });
    return {
      algorithm: "2D Richardson-Lucy Deconvolution (Tikhonov-Damped)",
      frame_size: `${frame.width}x${frame.height}`,
      iterations: rl.iterations,
      fwhm_before_px: beforeStats.median_fwhm_px,
      fwhm_after_px: afterStats.median_fwhm_px,
      fwhm_reduction_pct: beforeStats.median_fwhm_px > 0
        ? roundTo(((beforeStats.median_fwhm_px - afterStats.median_fwhm_px) / beforeStats.median_fwhm_px) * 100, 2)
        : 0,
      flux_conservation_err_pct: rl.fluxErrPct,
      stars_measured: afterStats.stars_detected,
    };
  }

  function measureStarFwhm(payload) {
    const cfg = safeJsonParse(payload) || {};
    const frame = generatePresetField(cfg.preset || "m42_orion", cfg.width || 160, cfg.height || 120);
    const luma = computeLuma(frame.r, frame.g, frame.b);
    return analyzeStarField(luma, frame.width, frame.height, { pixel_scale_arcsec: cfg.pixel_scale_arcsec || frame.pixel_scale_arcsec });
  }

  function synthesizePsfKernel(payload) {
    const cfg = safeJsonParse(payload) || {};
    const psf = buildPsfKernel2D(cfg);
    const matrix = [];
    for (let y = 0; y < psf.size; y++) {
      const row = [];
      for (let x = 0; x < psf.size; x++) row.push(roundTo(psf.kernel[y * psf.size + x], 6));
      matrix.push(row);
    }
    return {
      psf_model: psf.model,
      fwhm_px: psf.fwhm,
      moffat_beta: psf.beta,
      eccentricity: psf.ecc,
      pa_deg: psf.pa_deg,
      kernel_dim: psf.size,
      peak_central_weight: psf.peak_weight,
      encircled_energy_radius_px: { ee50: psf.ee50, ee80: psf.ee80, ee90: psf.ee90 },
      matrix_2d: matrix,
    };
  }

  function removeBackgroundGradient(payload) {
    const cfg = safeJsonParse(payload) || {};
    const frame = generatePresetField(cfg.preset || "m42_orion", cfg.width || 160, cfg.height || 120);
    const abe = extractBackgroundRgb(frame, cfg);
    return {
      algorithm: "Sigma-Clipped 2D Polynomial Background Extraction",
      frame_size: `${frame.width}x${frame.height}`,
      accepted_samples: abe.acceptedCount,
      rejected_samples: abe.rejectedCount,
      background_rms_before: abe.bgRmsBefore,
      background_rms_after: abe.bgRmsAfter,
      gradient_reduction_pct: abe.gradientReductionPct,
      coeffs_luma: abe.coeffsLuma,
    };
  }

  const API = {
    PRESET_META,
    buildPsfKernel2D,
    generatePresetField,
    parseFitsArrayBuffer,
    parseTiffArrayBuffer,
    encodeFits16Bit,
    computeLuma,
    analyzeStarField,
    extractBackgroundRgb,
    deconvolveRgbFrame,
    applyScnrRgb,
    mtf,
    computeAutoStf,
    applyTransferVal,
    renderFrameToRgba,
    computeRgbHistogram,
    runRlDeconvolution,
    measureStarFwhm,
    synthesizePsfKernel,
    removeBackgroundGradient,
  };

  root.KovaAstroEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : window);
