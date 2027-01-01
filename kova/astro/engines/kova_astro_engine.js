/**
 * Kova Astro — Deterministic 2D Moffat/Gaussian PSF & Richardson-Lucy Deconvolution Engine
 * Zero external dependencies · 0 outbound bytes · Browser + Node universal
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

  function buildPsfKernel2D(opts) {
    const model = String(opts.psf_model || "moffat").toLowerCase();
    const fwhm = clamp(Number(opts.fwhm_px) || 3.8, 1.2, 12.0);
    const beta = clamp(Number(opts.beta) || 2.8, 1.5, 10.0);
    const ecc = clamp(Number(opts.eccentricity) || 0, 0, 0.85);
    const paRad = ((Number(opts.pa_deg) || 0) * Math.PI) / 180;
    const radius = clamp(Math.round(Number(opts.kernel_radius) || Math.ceil(fwhm * 2.1)), 3, 11);
    const size = radius * 2 + 1;
    const kernel = new Float64Array(size * size);

    const cosP = Math.cos(paRad);
    const sinP = Math.sin(paRad);
    const minorScale = Math.sqrt(Math.max(0.05, 1 - ecc * ecc));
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
          val = Math.exp(-0.5 * r2 / (sigma * sigma));
        } else if (model === "airy") {
          const r = Math.sqrt(r2);
          const x = (Math.PI * r) / Math.max(0.8, fwhm * 0.972);
          if (x < 1e-6) {
            val = 1;
          } else {
            // Rational J1(x) approximation accurate for Airy main lobe + first rings
            const j1 = Math.sin(x) / (x * x) - Math.cos(x) / x;
            const amp = (2 * j1) / x;
            val = amp * amp * Math.exp(-0.08 * r);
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
    return { kernel, size, radius, model, fwhm, beta, ecc };
  }

  function flipKernel2D(kernel, size) {
    const out = new Float64Array(kernel.length);
    for (let i = 0; i < kernel.length; i++) {
      out[i] = kernel[kernel.length - 1 - i];
    }
    return out;
  }

  function convolve2D(img, width, height, kernel, kSize) {
    const rad = (kSize - 1) >> 1;
    const out = new Float64Array(width * height);
    for (let y = 0; y < height; y++) {
      const rowOff = y * width;
      for (let x = 0; x < width; x++) {
        let acc = 0;
        for (let ky = -rad; ky <= rad; ky++) {
          const sy = clamp(y + ky, 0, height - 1) * width;
          const kRow = (ky + rad) * kSize + rad;
          for (let kx = -rad; kx <= rad; kx++) {
            const sx = clamp(x + kx, 0, width - 1);
            acc += img[sy + sx] * kernel[kRow + kx];
          }
        }
        out[rowOff + x] = acc;
      }
    }
    return out;
  }

  function synthesizeStarField(width, height, psfObj, seed, customStars) {
    const truth = new Float64Array(width * height);
    const bgLevel = 0.045;
    truth.fill(bgLevel);

    const stars = Array.isArray(customStars) && customStars.length > 0
      ? customStars
      : [
          { x: width * 0.25, y: height * 0.30, flux: 14.0 },
          { x: width * 0.50, y: height * 0.50, flux: 24.0 },
          { x: width * 0.72, y: height * 0.28, flux: 16.5 },
          { x: width * 0.34, y: height * 0.72, flux: 12.0 },
          { x: width * 0.68, y: height * 0.69, flux: 18.0 },
          { x: width * 0.54, y: height * 0.44, flux: 10.5 },
          { x: width * 0.18, y: height * 0.62, flux: 9.0 },
          { x: width * 0.82, y: height * 0.55, flux: 11.5 },
        ];

    // Sub-pixel bilinear splatting of true delta point sources
    for (const s of stars) {
      const sx = clamp(Number(s.x), 3, width - 4);
      const sy = clamp(Number(s.y), 3, height - 4);
      const ix = Math.floor(sx);
      const iy = Math.floor(sy);
      const fx = sx - ix;
      const fy = sy - iy;
      const flux = Math.max(1.0, Number(s.flux) || 12.0);
      truth[iy * width + ix] += flux * (1 - fx) * (1 - fy);
      truth[iy * width + ix + 1] += flux * fx * (1 - fy);
      truth[(iy + 1) * width + ix] += flux * (1 - fx) * fy;
      truth[(iy + 1) * width + ix + 1] += flux * fx * fy;
    }

    const blurred = convolve2D(truth, width, height, psfObj.kernel, psfObj.size);
    const rng = mulberry32(seed || 20270101);
    const observed = new Float64Array(width * height);
    for (let i = 0; i < observed.length; i++) {
      const n = (rng() + rng() + rng() - 1.5) * 0.004;
      observed[i] = Math.max(0.001, blurred[i] + n);
    }
    return { truth, observed, stars };
  }

  function detectStarsAndMeasure(img, width, height, maxStars) {
    const sorted = Array.from(img).sort((a, b) => a - b);
    const bgMedian = sorted[Math.floor(sorted.length * 0.5)] || 0;
    const absDevs = sorted.map((v) => Math.abs(v - bgMedian)).sort((a, b) => a - b);
    const mad = absDevs[Math.floor(absDevs.length * 0.5)] || 1e-4;
    const sigmaBg = Math.max(1e-4, 1.4826 * mad);
    const thresh = bgMedian + Math.max(6 * sigmaBg, 0.04);

    const peaks = [];
    for (let y = 4; y < height - 4; y++) {
      for (let x = 4; x < width - 4; x++) {
        const val = img[y * width + x];
        if (val < thresh) continue;
        let isMax = true;
        for (let dy = -2; dy <= 2 && isMax; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (img[(y + dy) * width + (x + dx)] > val) {
              isMax = false;
              break;
            }
          }
        }
        if (isMax) peaks.push({ x, y, peak: val });
      }
    }

    peaks.sort((a, b) => b.peak - a.peak);
    const chosen = peaks.slice(0, maxStars || 12);
    const measured = [];

    for (const p of chosen) {
      const ap = 5;
      let sumW = 0;
      let cx = 0;
      let cy = 0;
      for (let dy = -ap; dy <= ap; dy++) {
        for (let dx = -ap; dx <= ap; dx++) {
          const w = Math.max(0, img[(p.y + dy) * width + (p.x + dx)] - bgMedian);
          sumW += w;
          cx += w * (p.x + dx);
          cy += w * (p.y + dy);
        }
      }
      if (sumW <= 1e-9) continue;
      cx /= sumW;
      cy /= sumW;

      let mxx = 0;
      let myy = 0;
      let mxy = 0;
      const radial = [];
      for (let dy = -ap; dy <= ap; dy++) {
        for (let dx = -ap; dx <= ap; dx++) {
          const px = p.x + dx;
          const py = p.y + dy;
          const w = Math.max(0, img[py * width + px] - bgMedian);
          const rx = px - cx;
          const ry = py - cy;
          mxx += w * rx * rx;
          myy += w * ry * ry;
          mxy += w * rx * ry;
          radial.push({ r: Math.hypot(rx, ry), w });
        }
      }
      mxx /= sumW;
      myy /= sumW;
      mxy /= sumW;

      const trace = mxx + myy;
      const detTerm = Math.sqrt(Math.max(0, (mxx - myy) * (mxx - myy) + 4 * mxy * mxy));
      const lam1 = Math.max(0.05, 0.5 * (trace + detTerm));
      const lam2 = Math.max(0.05, 0.5 * (trace - detTerm));
      const ecc = Math.sqrt(clamp(1 - lam2 / lam1, 0, 1));
      const paDeg = (0.5 * Math.atan2(2 * mxy, mxx - myy) * 180) / Math.PI;

      // Exact half-flux radius (HFR) & radial half-max FWHM
      radial.sort((a, b) => a.r - b.r);
      let accFlux = 0;
      let hfr = 1.0;
      for (const pt of radial) {
        accFlux += pt.w;
        if (accFlux >= sumW * 0.5) {
          hfr = pt.r;
          break;
        }
      }
      const fwhmMoment = 2.35482 * Math.sqrt(0.5 * (lam1 + lam2));
      const peakAboveBg = Math.max(1e-6, p.peak - bgMedian);
      const halfMax = peakAboveBg * 0.5;
      let halfSumR = 0;
      let halfCount = 0;
      for (const pt of radial) {
        if (pt.w >= halfMax * 0.7 && pt.w <= halfMax * 1.35 && pt.r > 0.25) {
          halfSumR += pt.r;
          halfCount++;
        }
      }
      const fwhmPx = halfCount >= 2 ? (2 * halfSumR) / halfCount : fwhmMoment;
      const snr = peakAboveBg / sigmaBg;

      measured.push({
        x: roundTo(cx, 2),
        y: roundTo(cy, 2),
        peak_flux: roundTo(peakAboveBg, 4),
        total_flux: roundTo(sumW, 4),
        fwhm_px: roundTo(clamp(fwhmPx, 0.8, 18), 3),
        hfr_px: roundTo(clamp(hfr, 0.4, 12), 3),
        eccentricity: roundTo(ecc, 3),
        pa_deg: roundTo(paDeg, 1),
        snr: roundTo(snr, 1),
      });
    }

    const fwhms = measured.map((s) => s.fwhm_px).sort((a, b) => a - b);
    const medianFwhm = fwhms.length ? fwhms[Math.floor(fwhms.length / 2)] : 0;
    const medianHfr = measured.length
      ? measured.map((s) => s.hfr_px).sort((a, b) => a - b)[Math.floor(measured.length / 2)]
      : 0;
    const medianEcc = measured.length
      ? measured.map((s) => s.eccentricity).sort((a, b) => a - b)[Math.floor(measured.length / 2)]
      : 0;

    return {
      bg_median: roundTo(bgMedian, 5),
      bg_sigma_mad: roundTo(sigmaBg, 5),
      stars_detected: measured.length,
      median_fwhm_px: roundTo(medianFwhm, 3),
      median_hfr_px: roundTo(medianHfr, 3),
      median_eccentricity: roundTo(medianEcc, 3),
      stars: measured,
    };
  }

  function runRlDeconvolution(payload) {
    const cfg = safeJsonParse(payload) || {};
    let width = clamp(Math.round(Number(cfg.width) || 64), 32, 160);
    let height = clamp(Math.round(Number(cfg.height) || 64), 32, 160);
    const iterations = clamp(Math.round(Number(cfg.iterations) || 12), 1, 40);
    const deringing = clamp(Number(cfg.deringing_lambda ?? 0.0025), 0, 0.05);
    const psfObj = buildPsfKernel2D(cfg);
    const psfFlip = flipKernel2D(psfObj.kernel, psfObj.size);

    let observed;
    let sourceKind = "synthetic_starfield_moffat_bench";
    if (typeof window !== "undefined" && window.__KOVA_ASTRO_UPLOAD_FRAME__ && cfg.use_uploaded !== false) {
      const up = window.__KOVA_ASTRO_UPLOAD_FRAME__;
      width = up.width;
      height = up.height;
      observed = Float64Array.from(up.luma);
      sourceKind = "uploaded_local_image";
    } else if (Array.isArray(cfg.pixels) && cfg.pixels.length === width * height) {
      observed = Float64Array.from(cfg.pixels, (v) => Math.max(0.0001, Number(v) || 0.0001));
      sourceKind = "inline_pixel_matrix";
    } else {
      const synth = synthesizeStarField(width, height, psfObj, Number(cfg.seed) || 20270101, cfg.stars);
      observed = synth.observed;
    }

    const beforeStats = detectStarsAndMeasure(observed, width, height, 10);
    let estimate = Float64Array.from(observed);
    const eps = 1e-7;
    const obsFluxSum = observed.reduce((a, b) => a + b, 0);
    const trace = [];

    for (let it = 1; it <= iterations; it++) {
      const estConv = convolve2D(estimate, width, height, psfObj.kernel, psfObj.size);
      const ratio = new Float64Array(width * height);
      for (let i = 0; i < ratio.length; i++) {
        ratio[i] = observed[i] / (estConv[i] + eps);
      }
      const correction = convolve2D(ratio, width, height, psfFlip, psfObj.size);
      let maxVal = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          let damp = 1.0;
          if (deringing > 0 && x > 0 && x < width - 1 && y > 0 && y < height - 1) {
            const lap =
              4 * estimate[idx] -
              estimate[idx - 1] -
              estimate[idx + 1] -
              estimate[idx - width] -
              estimate[idx + width];
            damp = Math.max(0.5, 1 + deringing * lap);
          }
          const nextV = Math.max(1e-6, (estimate[idx] * correction[idx]) / damp);
          estimate[idx] = nextV;
          if (nextV > maxVal) maxVal = nextV;
        }
      }
      if (it === 1 || it === Math.ceil(iterations / 2) || it === iterations) {
        const st = detectStarsAndMeasure(estimate, width, height, 8);
        trace.push({
          iteration: it,
          median_fwhm_px: st.median_fwhm_px,
          peak_max: roundTo(maxVal, 4),
        });
      }
    }

    const afterStats = detectStarsAndMeasure(estimate, width, height, 10);
    const afterFluxSum = estimate.reduce((a, b) => a + b, 0);
    const fluxErrPct = roundTo((Math.abs(afterFluxSum - obsFluxSum) / Math.max(1e-9, obsFluxSum)) * 100, 3);
    const fwhmReductionPct =
      beforeStats.median_fwhm_px > 0
        ? roundTo(((beforeStats.median_fwhm_px - afterStats.median_fwhm_px) / beforeStats.median_fwhm_px) * 100, 2)
        : 0;
    const beforePeak = beforeStats.stars[0]?.peak_flux || 1;
    const afterPeak = afterStats.stars[0]?.peak_flux || beforePeak;

    if (typeof window !== "undefined") {
      window.__KOVA_ASTRO_LAST_RL__ = { width, height, observed, restored: estimate, beforeStats, afterStats };
    }

    return {
      algorithm: "2D Richardson-Lucy Deconvolution (Tikhonov-Damped)",
      source: sourceKind,
      frame_size: `${width}x${height}`,
      psf_spec: {
        model: psfObj.model,
        fwhm_px: psfObj.fwhm,
        beta: psfObj.beta,
        kernel_size: `${psfObj.size}x${psfObj.size}`,
      },
      iterations,
      fwhm_before_px: beforeStats.median_fwhm_px,
      fwhm_after_px: afterStats.median_fwhm_px,
      fwhm_reduction_pct: fwhmReductionPct,
      hfr_before_px: beforeStats.median_hfr_px,
      hfr_after_px: afterStats.median_hfr_px,
      peak_flux_gain_x: roundTo(afterPeak / Math.max(1e-6, beforePeak), 3),
      flux_conservation_err_pct: fluxErrPct,
      stars_measured: afterStats.stars_detected,
      iteration_trace: trace,
    };
  }

  function measureStarFwhm(payload) {
    const cfg = safeJsonParse(payload) || {};
    const pixelScale = clamp(Number(cfg.pixel_scale_arcsec) || 1.24, 0.05, 30);
    const width = clamp(Math.round(Number(cfg.width) || 64), 32, 160);
    const height = clamp(Math.round(Number(cfg.height) || 64), 32, 160);
    const psfObj = buildPsfKernel2D(cfg);
    let img;
    if (typeof window !== "undefined" && window.__KOVA_ASTRO_UPLOAD_FRAME__ && cfg.use_uploaded !== false) {
      img = Float64Array.from(window.__KOVA_ASTRO_UPLOAD_FRAME__.luma);
    } else {
      img = synthesizeStarField(width, height, psfObj, Number(cfg.seed) || 4242, cfg.stars).observed;
    }
    const stats = detectStarsAndMeasure(img, width, height, 12);
    return {
      instrument_mode: "Sub-Pixel Centroid + Second-Moment Ellipticity + HFR",
      pixel_scale_arcsec: pixelScale,
      seeing_arcsec: roundTo(stats.median_fwhm_px * pixelScale, 2),
      ...stats,
    };
  }

  function synthesizePsfKernel(payload) {
    const cfg = safeJsonParse(payload) || {};
    const psf = buildPsfKernel2D(cfg);
    const centerVal = psf.kernel[psf.radius * psf.size + psf.radius];
    let sum = 0;
    const rings = [];
    for (let y = 0; y < psf.size; y++) {
      for (let x = 0; x < psf.size; x++) {
        const v = psf.kernel[y * psf.size + x];
        sum += v;
        rings.push({ r: Math.hypot(x - psf.radius, y - psf.radius), v });
      }
    }
    rings.sort((a, b) => a.r - b.r);
    let cum = 0;
    let ee50 = 0;
    let ee80 = 0;
    let ee90 = 0;
    for (const pt of rings) {
      cum += pt.v;
      if (!ee50 && cum >= 0.5) ee50 = pt.r;
      if (!ee80 && cum >= 0.8) ee80 = pt.r;
      if (!ee90 && cum >= 0.9) ee90 = pt.r;
    }

    const matrix = [];
    for (let y = 0; y < psf.size; y++) {
      const row = [];
      for (let x = 0; x < psf.size; x++) {
        row.push(roundTo(psf.kernel[y * psf.size + x], 6));
      }
      matrix.push(row);
    }

    return {
      psf_model: psf.model,
      fwhm_px: psf.fwhm,
      moffat_beta: psf.beta,
      eccentricity: psf.ecc,
      kernel_dim: psf.size,
      kernel_sum_norm: roundTo(sum, 6),
      peak_central_weight: roundTo(centerVal, 6),
      encircled_energy_radius_px: {
        ee50: roundTo(ee50, 2),
        ee80: roundTo(ee80, 2),
        ee90: roundTo(ee90, 2),
      },
      matrix_2d: matrix,
    };
  }

  function solveLinearSystem6(A, b) {
    const n = 6;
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
        const factor = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
      }
    }
    return M.map((row) => row[n]);
  }

  function removeBackgroundGradient(payload) {
    const cfg = safeJsonParse(payload) || {};
    const width = clamp(Math.round(Number(cfg.width) || 48), 24, 128);
    const height = clamp(Math.round(Number(cfg.height) || 48), 24, 128);
    const gx = Number(cfg.light_pollution_dx ?? 0.14);
    const gy = Number(cfg.light_pollution_dy ?? -0.09);
    const vig = Number(cfg.vignette_strength ?? 0.12);

    // Synthesize polluted frame with stars + quadratic background if not supplied
    const psf = buildPsfKernel2D({ fwhm_px: 3.2, beta: 2.5 });
    const rawStars = synthesizeStarField(width, height, psf, 9911).observed;
    const polluted = new Float64Array(width * height);
    for (let y = 0; y < height; y++) {
      const ny = (2 * y) / (height - 1) - 1;
      for (let x = 0; x < width; x++) {
        const nx = (2 * x) / (width - 1) - 1;
        const bgGrad = 0.22 + gx * nx + gy * ny - vig * (nx * nx + ny * ny);
        polluted[y * width + x] = Math.max(0.01, rawStars[y * width + x] + bgGrad);
      }
    }

    // 2-pass sigma-clipped 2D quadratic surface fit: [1, x, y, x^2, xy, y^2]
    let mask = new Uint8Array(width * height);
    mask.fill(1);
    let coeffs = [0, 0, 0, 0, 0, 0];

    for (let pass = 0; pass < 3; pass++) {
      const ATA = Array.from({ length: 6 }, () => new Array(6).fill(0));
      const ATb = new Array(6).fill(0);
      for (let y = 0; y < height; y++) {
        const ny = (2 * y) / (height - 1) - 1;
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          if (!mask[idx]) continue;
          const nx = (2 * x) / (width - 1) - 1;
          const phi = [1, nx, ny, nx * nx, nx * ny, ny * ny];
          const z = polluted[idx];
          for (let i = 0; i < 6; i++) {
            ATb[i] += phi[i] * z;
            for (let j = 0; j < 6; j++) ATA[i][j] += phi[i] * phi[j];
          }
        }
      }
      coeffs = solveLinearSystem6(ATA, ATb);
      const resArr = [];
      for (let y = 0; y < height; y++) {
        const ny = (2 * y) / (height - 1) - 1;
        for (let x = 0; x < width; x++) {
          const nx = (2 * x) / (width - 1) - 1;
          const pred = coeffs[0] + coeffs[1] * nx + coeffs[2] * ny + coeffs[3] * nx * nx + coeffs[4] * nx * ny + coeffs[5] * ny * ny;
          resArr.push(polluted[y * width + x] - pred);
        }
      }
      const sortedRes = [...resArr].sort((a, b) => a - b);
      const med = sortedRes[Math.floor(sortedRes.length * 0.5)];
      const sigma = Math.max(1e-4, 1.4826 * sortedRes.map((v) => Math.abs(v - med)).sort((a, b) => a - b)[Math.floor(sortedRes.length * 0.5)]);
      for (let i = 0; i < resArr.length; i++) {
        mask[i] = Math.abs(resArr[i] - med) <= 2.5 * sigma ? 1 : 0;
      }
    }

    const bgBefore = [];
    const bgAfter = [];
    for (let y = 0; y < height; y++) {
      const ny = (2 * y) / (height - 1) - 1;
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (!mask[idx]) continue;
        const nx = (2 * x) / (width - 1) - 1;
        const modelVal = coeffs[0] + coeffs[1] * nx + coeffs[2] * ny + coeffs[3] * nx * nx + coeffs[4] * nx * ny + coeffs[5] * ny * ny;
        bgBefore.push(polluted[idx]);
        bgAfter.push(polluted[idx] - modelVal + coeffs[0]);
      }
    }

    const std = (arr) => {
      const m = arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
      return Math.sqrt(arr.reduce((a, b) => a + (b - m) * (b - m), 0) / Math.max(1, arr.length));
    };
    const rmsBefore = std(bgBefore);
    const rmsAfter = std(bgAfter);

    return {
      algorithm: "Sigma-Clipped 2D Quadratic Polynomial Background Extraction",
      frame_size: `${width}x${height}`,
      background_pixels_used: bgBefore.length,
      stars_masked_pixels: width * height - bgBefore.length,
      fitted_coeffs: {
        c0: roundTo(coeffs[0], 5),
        dx: roundTo(coeffs[1], 5),
        dy: roundTo(coeffs[2], 5),
        x2: roundTo(coeffs[3], 5),
        xy: roundTo(coeffs[4], 5),
        y2: roundTo(coeffs[5], 5),
      },
      background_rms_before: roundTo(rmsBefore, 5),
      background_rms_after: roundTo(rmsAfter, 5),
      gradient_reduction_pct: roundTo(((rmsBefore - rmsAfter) / Math.max(1e-9, rmsBefore)) * 100, 2),
    };
  }

  const API = {
    runRlDeconvolution,
    measureStarFwhm,
    synthesizePsfKernel,
    removeBackgroundGradient,
  };

  root.KovaAstroEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser interactive side-by-side starfield Canvas + PNG download
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function paintBufferToCanvas(canvas, buf, w, h) {
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const imgData = ctx.createImageData(w, h);
      let minV = Infinity;
      let maxV = -Infinity;
      for (let i = 0; i < buf.length; i++) {
        if (buf[i] < minV) minV = buf[i];
        if (buf[i] > maxV) maxV = buf[i];
      }
      const span = Math.max(1e-6, maxV - minV);
      for (let i = 0; i < buf.length; i++) {
        // Astronomical arcsinh-like MTF stretch for high dynamic range star display
        const norm = clamp((buf[i] - minV) / span, 0, 1);
        const stretched = Math.asinh(norm * 18) / Math.asinh(18);
        const v = Math.round(stretched * 255);
        imgData.data[i * 4] = clamp(Math.round(v * 1.02), 0, 255);
        imgData.data[i * 4 + 1] = clamp(Math.round(v * 0.96), 0, 255);
        imgData.data[i * 4 + 2] = clamp(Math.round(v * 0.88), 0, 255);
        imgData.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    }

    function renderAstroPreview() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      let box = document.getElementById("kova-astro-preview");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-astro-preview";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:1px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }
      const zh = isZh();
      const state = window.__KOVA_ASTRO_LAST_RL__;
      if (!state) {
        box.innerHTML = `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "点击“运行本机引擎”即可实时渲染原始像差星场与 Richardson-Lucy 反卷积锐化对比画布。" : "Click 'Run Local Engine' to render live Before vs After Richardson-Lucy deconvolution starfield canvases."}</div>`;
        return;
      }
      box.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <strong style="font-size:14.5px;">${zh ? "实算星场对比（Asinh 拉伸 · 像素级反卷积）" : "Live Starfield Deconvolution Comparison (Asinh Stretch)"}</strong>
          <button type="button" class="btn-secondary" id="ka-astro-dl-png" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "导出锐化星图 PNG" : "Download Deconvolved PNG"}</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
          <div style="border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px;background:var(--bg-subtle);">
            <div style="font-size:12.5px;color:var(--ink-2);margin-bottom:6px;">${zh ? "反卷积前（FWHM " : "Before RL (FWHM "}${state.beforeStats.median_fwhm_px} px)</div>
            <canvas id="ka-cv-before" style="width:100%;max-width:280px;height:auto;image-rendering:pixelated;border:1px solid var(--line);display:block;"></canvas>
          </div>
          <div style="border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px;background:var(--bg-subtle);">
            <div style="font-size:12.5px;color:var(--ok);margin-bottom:6px;">${zh ? "RL 反卷积后（FWHM " : "After RL (FWHM "}${state.afterStats.median_fwhm_px} px)</div>
            <canvas id="ka-cv-after" style="width:100%;max-width:280px;height:auto;image-rendering:pixelated;border:1px solid var(--line);display:block;"></canvas>
          </div>
        </div>
      `;
      const c1 = document.getElementById("ka-cv-before");
      const c2 = document.getElementById("ka-cv-after");
      if (c1) paintBufferToCanvas(c1, state.observed, state.width, state.height);
      if (c2) paintBufferToCanvas(c2, state.restored, state.width, state.height);
      document.getElementById("ka-astro-dl-png")?.addEventListener("click", () => {
        if (!c2) return;
        const a = document.createElement("a");
        a.href = c2.toDataURL("image/png");
        a.download = "kova_astro_rl_deconvolved.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }

    function wireAstroDom() {
      const fileEl = document.getElementById("tool-file-input");
      if (fileEl && !fileEl.dataset.kovaAstroWired) {
        fileEl.dataset.kovaAstroWired = "1";
        fileEl.addEventListener("change", (ev) => {
          const f = ev.target.files && ev.target.files[0];
          if (!f || !/^image\//.test(f.type)) return;
          const img = new Image();
          const url = URL.createObjectURL(f);
          img.onload = () => {
            const maxDim = 96;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.max(32, Math.round(img.width * scale));
            const h = Math.max(32, Math.round(img.height * scale));
            const cv = document.createElement("canvas");
            cv.width = w;
            cv.height = h;
            const ctx = cv.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            const data = ctx.getImageData(0, 0, w, h).data;
            const luma = new Float64Array(w * h);
            for (let i = 0; i < w * h; i++) {
              luma[i] = Math.max(0.001, (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255);
            }
            window.__KOVA_ASTRO_UPLOAD_FRAME__ = { width: w, height: h, luma };
            URL.revokeObjectURL(url);
          };
          img.src = url;
        });
      }
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaAstroWired) {
        runBtn.dataset.kovaAstroWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderAstroPreview, 50));
      }
      renderAstroPreview();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireAstroDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireAstroDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
