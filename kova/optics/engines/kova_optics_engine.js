/**
 * Kova Optics — 0 KB Analytic Subsurface Scattering, Thin-Film Interference,
 * Cauchy Spectral Dispersion & PBR Energy Conservation Physics Engine
 * Zero external dependencies | 0 outbound bytes | Browser + Node universal
 */
(function (root) {
  "use strict";

  const WAVELENGTHS_NM = [];
  for (let wl = 380; wl <= 780; wl += 5) WAVELENGTHS_NM.push(wl);

  function clamp(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return v < lo ? lo : v > hi ? hi : v;
  }

  function safeNumClamp(v, lo, hi, fallback) {
    if (v === null || v === undefined || v === "") return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
  }

  function sanitizeCommentText(raw, isXml) {
    // Take only the first line and strip all shader/XML injection metacharacters via strict allowlist
    const firstLine = String(raw ?? "Calibrated Material").split(/[\r\n]/)[0];
    let s = firstLine.replace(/\*\//g, "").replace(/-->/g, "").replace(/[^a-zA-Z0-9\u4e00-\u9fa5 _().+\-]/g, "");
    if (isXml) {
      s = s.replace(/--+/g, "-");
    }
    return s.replace(/\s+/g, " ").trim().slice(0, 64) || "Calibrated Material";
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

  const LIGHT_ENVS = Object.freeze({
    studio_rim: {
      id: "studio_rim",
      nameEn: "Studio Rim",
      nameZh: "影棚轮廓光",
      keyColor: [1.05, 0.99, 0.93],
      fillColor: [0.22, 0.27, 0.34],
      rimColor: [0.92, 0.74, 0.54],
      rimDir: [-0.66, -0.35, -0.66],
      ambient: [0.06, 0.07, 0.085],
      exposure: 1.08,
    },
    neutral_daylight: {
      id: "neutral_daylight",
      nameEn: "Neutral Daylight",
      nameZh: "中性日光 D65",
      keyColor: [1.0, 1.0, 1.02],
      fillColor: [0.34, 0.38, 0.44],
      rimColor: [0.55, 0.62, 0.70],
      rimDir: [-0.55, -0.48, -0.68],
      ambient: [0.10, 0.11, 0.125],
      exposure: 1.05,
    },
    warm_tungsten: {
      id: "warm_tungsten",
      nameEn: "Warm Tungsten",
      nameZh: "暖钨丝暗房 3200K",
      keyColor: [1.15, 0.86, 0.60],
      fillColor: [0.20, 0.16, 0.15],
      rimColor: [1.02, 0.66, 0.36],
      rimDir: [-0.62, -0.24, -0.75],
      ambient: [0.07, 0.052, 0.042],
      exposure: 1.12,
    },
  });

  const PRESETS = Object.freeze({
    human_skin: {
      id: "human_skin",
      domId: "preset-skin",
      name: "Human Skin (Fitzpatrick III)",
      nameZh: "人体皮肤 SSS",
      category: "sss_organic",
      albedo_rgb: [0.82, 0.54, 0.42],
      mfp_mm: [3.67, 1.37, 0.68],
      ior: 1.40,
      roughness: 0.36,
      thin_film_nm: 0,
      film_ior: 1.38,
      abbe_vd: 55.0,
      metallic: 0.0,
      transmission: 0.0,
      anisotropy: 0.0,
      k2: 0.0,
    },
    jade_hetian: {
      id: "jade_hetian",
      domId: "preset-jade",
      name: "Hetian Nephrite Jade",
      nameZh: "玉石翡翠次表面",
      category: "sss_mineral",
      albedo_rgb: [0.36, 0.72, 0.52],
      mfp_mm: [2.2, 6.4, 3.5],
      ior: 1.66,
      roughness: 0.14,
      thin_film_nm: 0,
      film_ior: 1.50,
      abbe_vd: 52.0,
      metallic: 0.0,
      transmission: 0.14,
      anisotropy: 0.0,
      k2: 0.0,
    },
    pearl_carpaint: {
      id: "pearl_carpaint",
      domId: "preset-pearl",
      name: "Pearlescent Clearcoat Lacquer",
      nameZh: "车漆珍珠薄膜干涉",
      category: "thin_film_coat",
      albedo_rgb: [0.18, 0.31, 0.39],
      mfp_mm: [0.45, 0.60, 0.72],
      ior: 1.54,
      roughness: 0.12,
      thin_film_nm: 480,
      film_ior: 1.72,
      abbe_vd: 48.0,
      metallic: 0.24,
      transmission: 0.0,
      anisotropy: 0.0,
      k2: 0.18,
    },
    crown_glass: {
      id: "crown_glass",
      domId: "preset-crown",
      name: "Optical Crown Glass (N-BK7)",
      nameZh: "光学冕牌玻璃色散",
      category: "dispersive_glass",
      albedo_rgb: [0.89, 0.92, 0.93],
      mfp_mm: [18.0, 22.0, 20.0],
      ior: 1.517,
      roughness: 0.04,
      thin_film_nm: 110,
      film_ior: 1.38,
      abbe_vd: 64.2,
      metallic: 0.0,
      transmission: 0.88,
      anisotropy: 0.0,
      k2: 0.0,
    },
    anodized_metal: {
      id: "anodized_metal",
      domId: "preset-anodized",
      name: "Brushed Anodized Metal",
      nameZh: "拉丝阳极氧化金属",
      category: "anisotropic_metal",
      albedo_rgb: [0.86, 0.64, 0.48],
      mfp_mm: [0.05, 0.05, 0.05],
      ior: 2.15,
      roughness: 0.26,
      thin_film_nm: 250,
      film_ior: 1.65,
      abbe_vd: 34.0,
      metallic: 0.95,
      transmission: 0.0,
      anisotropy: 0.68,
      k2: 2.95,
    },
  });

  // Back-compat aliases for legacy preset keys
  const PRESET_ALIASES = Object.freeze({
    human_skin_fitz3: "human_skin",
    skin: "human_skin",
    jade: "jade_hetian",
    marble: "jade_hetian",
    carrara_marble: "jade_hetian",
    beeswax_amber: "human_skin",
    pearl: "pearl_carpaint",
    glass: "crown_glass",
    metal: "anodized_metal",
  });

  function resolveMaterial(cfg) {
    const raw = cfg && typeof cfg === "object" ? cfg : {};
    const rawKey = String(raw.preset || raw.id || "jade_hetian").toLowerCase();
    const mappedKey = PRESETS[rawKey] ? rawKey : (PRESET_ALIASES[rawKey] || "jade_hetian");
    const base = PRESETS[mappedKey];

    const albedoSrc = Array.isArray(raw.albedo_rgb) ? raw.albedo_rgb
      : Array.isArray(raw.albedo) ? raw.albedo
      : Array.isArray(raw.base_color) ? raw.base_color
      : base.albedo_rgb;
    const albedo = albedoSrc.length === 3
      ? albedoSrc.map((v, idx) => safeNumClamp(v, 0.01, 1.0, base.albedo_rgb[idx]))
      : [...base.albedo_rgb];

    const mfpSrc = Array.isArray(raw.mfp_mm) ? raw.mfp_mm
      : Array.isArray(raw.mfp) ? raw.mfp
      : Array.isArray(raw.scatter_radius) ? raw.scatter_radius
      : base.mfp_mm;
    const mfp = mfpSrc.length === 3
      ? mfpSrc.map((v, idx) => safeNumClamp(v, 0.05, 40.0, base.mfp_mm[idx]))
      : [...base.mfp_mm];

    const ior = safeNumClamp(raw.ior, 1.0, 2.5, base.ior);
    const roughness = safeNumClamp(raw.roughness, 0.02, 1.0, base.roughness);
    const thin_film_nm = safeNumClamp(raw.thin_film_nm, 0, 1200, base.thin_film_nm);
    const film_ior = safeNumClamp(raw.film_ior, 1.1, 2.6, base.film_ior);
    const abbe_vd = safeNumClamp(raw.abbe_vd, 15, 95, base.abbe_vd);
    const metallic = safeNumClamp(raw.metallic, 0, 1, base.metallic);
    const transmission = safeNumClamp(raw.transmission, 0, 0.96, base.transmission);
    const anisotropy = safeNumClamp(raw.anisotropy, 0, 1, base.anisotropy);
    const k2 = safeNumClamp(raw.k2, 0, 10, base.k2);

    return {
      preset: mappedKey,
      name: String(raw.name || base.name),
      nameZh: String(raw.nameZh || base.nameZh),
      albedo,
      mfp,
      ior,
      roughness,
      thin_film_nm,
      film_ior,
      abbe_vd,
      metallic,
      transmission,
      anisotropy,
      k2,
    };
  }

  /**
   * Christensen-Burley (Pixar 2015) normalized diffusion profile:
   *   s(A) = 1.9 - A + 3.5 * (A - 0.8)^2
   *   d    = l / s(A)
   *   R(r) = A * (exp(-r/d) + exp(-r/(3d))) / (8 * pi * d * r)
   */
  function burleyScaling(A) {
    return 1.9 - A + 3.5 * (A - 0.8) * (A - 0.8);
  }

  function burleyRd(r, A, d) {
    const rr = Math.max(1e-5, r);
    const dd = Math.max(1e-5, d);
    return (A * (Math.exp(-rr / dd) + Math.exp(-rr / (3 * dd)))) / (8 * Math.PI * dd * rr);
  }

  /**
   * Cauchy dispersion law anchored at Fraunhofer d (587.56 nm), F (486.13 nm), C (656.27 nm)
   * using Abbe number Vd = (nd - 1) / (nF - nC).
   */
  function cauchyIorAtWavelength(nd, abbeVd, wavelengthNm) {
    const vd = clamp(abbeVd, 15, 120);
    const invF2 = 1 / (486.13 * 486.13);
    const invC2 = 1 / (656.27 * 656.27);
    const invD2 = 1 / (587.56 * 587.56);
    const B = (Math.max(0.001, nd - 1)) / (vd * (invF2 - invC2));
    const A = nd - B * invD2;
    return clamp(A + B / (wavelengthNm * wavelengthNm), 1.001, 3.2);
  }

  /**
   * Exact complex Fresnel reflectance (unpolarized) for n1 -> (n2 + i*k2) at cosThetaI.
   */
  function complexFresnelExact(n1, n2, k2, cosI) {
    const c = clamp(cosI, 0.0, 1.0);
    const sinI2 = Math.max(0, 1 - c * c);
    const a = n2 * n2 - k2 * k2 - n1 * n1 * sinI2;
    const b = 2 * n2 * k2;
    const mag = Math.hypot(a, b);
    const u = Math.sqrt(Math.max(0, 0.5 * (mag + a)));
    const v = Math.sqrt(Math.max(0, 0.5 * (mag - a)));

    const rsNum = (n1 * c - u) * (n1 * c - u) + v * v;
    const rsDen = (n1 * c + u) * (n1 * c + u) + v * v;
    const Rs = clamp(rsNum / Math.max(1e-12, rsDen), 0, 1);

    const p1r = (n2 * n2 - k2 * k2) * c;
    const p1i = 2 * n2 * k2 * c;
    const p2r = n1 * u;
    const p2i = n1 * v;
    const rpNum = (p1r - p2r) * (p1r - p2r) + (p1i - p2i) * (p1i - p2i);
    const rpDen = (p1r + p2r) * (p1r + p2r) + (p1i + p2i) * (p1i + p2i);
    const Rp = clamp(rpNum / Math.max(1e-12, rpDen), 0, 1);

    return { Rs, Rp, Ravg: 0.5 * (Rs + Rp) };
  }

  /**
   * Airy single-layer dielectric thin-film interference reflectance at wavelengthNm & cosI.
   */
  function airyThinFilmReflectance(wavelengthNm, cosI, n1, nFilm, nSub, kSub, thicknessNm) {
    if (thicknessNm <= 1e-3) {
      return complexFresnelExact(n1, nSub, kSub, cosI).Ravg;
    }
    const sinI2 = Math.max(0, 1 - cosI * cosI);
    const sinT2 = (n1 / nFilm) * (n1 / nFilm) * sinI2;
    const cosT = Math.sqrt(Math.max(1e-5, 1 - sinT2));

    const r01 = Math.sqrt(complexFresnelExact(n1, nFilm, 0, cosI).Ravg);
    const r12 = Math.sqrt(complexFresnelExact(nFilm, nSub, kSub, cosT).Ravg);

    // Phase shift from half-wave reflections
    const phi01 = nFilm > n1 ? Math.PI : 0;
    const phi12 = (nSub > nFilm || kSub > 0.2) ? Math.PI : 0;
    const opd = 4 * Math.PI * nFilm * thicknessNm * cosT / Math.max(200, wavelengthNm);
    const delta = opd + phi12 - phi01;

    const num = r01 * r01 + r12 * r12 + 2 * r01 * r12 * Math.cos(delta);
    const den = 1 + r01 * r01 * r12 * r12 + 2 * r01 * r12 * Math.cos(delta);
    return clamp(num / Math.max(1e-8, den), 0, 1);
  }

  function ggxDirectionalAlbedoFit(roughness, ndotv) {
    const a = clamp(roughness * roughness, 0.002, 1.0);
    const mu = clamp(ndotv, 0.05, 1.0);
    const loss = 0.28 * a * (1 - 0.62 * mu) + 0.09 * a * a;
    return clamp(1 - loss, 0.45, 0.999);
  }

  /**
   * Smooth spectral interpolation from RGB channels across 380-780 nm
   */
  function sampleSpectralChannel(rgb, wl) {
    // Smooth Gaussian basis anchored at B=455nm, G=545nm, R=635nm
    const wB = Math.exp(-0.5 * Math.pow((wl - 455) / 56, 2));
    const wG = Math.exp(-0.5 * Math.pow((wl - 545) / 58, 2));
    const wR = Math.exp(-0.5 * Math.pow((wl - 635) / 68, 2));
    const sum = wB + wG + wR + 1e-6;
    return (rgb[2] * wB + rgb[1] * wG + rgb[0] * wR) / sum;
  }

  /**
   * Computes full 380-780 nm spectral R(lambda), T(lambda), A(lambda) and exact energy budget.
   */
  function computeSpectralEnergy(matInput, cosI = 0.88) {
    const mat = resolveMaterial(matInput);
    const f0Dielectric = Math.pow((mat.ior - 1) / (mat.ior + 1), 2);
    const f0Rgb = mat.albedo.map((c) => f0Dielectric * (1 - mat.metallic) + c * mat.metallic);
    const diffRgb = mat.albedo.map((c) => c * (1 - mat.metallic));
    const pbrSumRgb = [0, 1, 2].map((i) => diffRgb[i] + f0Rgb[i]);
    const maxPbrEnergy = Math.max(...pbrSumRgb);
    const pbrViolation = maxPbrEnergy > 1.0005;

    const samples = [];
    let avgR = 0;
    let avgT = 0;
    let avgA = 0;
    let maxTotal = 0;

    for (let i = 0; i < WAVELENGTHS_NM.length; i++) {
      const wl = WAVELENGTHS_NM[i];
      const nWl = cauchyIorAtWavelength(mat.ior, mat.abbe_vd, wl);
      const kWl = mat.metallic > 0.05 ? Math.max(mat.k2, 0.2) * mat.metallic : mat.k2;
      const albWl = sampleSpectralChannel(mat.albedo, wl);
      const mfpWl = sampleSpectralChannel(mat.mfp, wl);

      const rSpec = airyThinFilmReflectance(wl, cosI, 1.0, mat.film_ior, nWl, kWl, mat.thin_film_nm);
      // Conductor tinting on specular reflection
      const rSpecTinted = rSpec * (1 - mat.metallic) + clamp(rSpec * (0.45 + 0.65 * albWl), 0, 0.99) * mat.metallic;

      // Diffuse + Subsurface scattering bounce energy (if material violates Albedo + F0 > 1, expose exact excess!)
      const rawDiffuse = albWl * (1 - mat.metallic) * (1 - mat.transmission * 0.85);
      const rDiff = pbrViolation
        ? rawDiffuse
        : Math.min(1 - rSpecTinted, rawDiffuse * (1 - rSpecTinted));

      const R = rSpecTinted + rDiff;
      const remaining = Math.max(0, 1 - R);
      // Transmittance / deep subsurface exitance via Beer-Lambert attenuation
      const transFrac = clamp(mat.transmission + (1 - mat.metallic) * (1 - Math.exp(-mfpWl / 14.0)) * 0.35, 0, 0.96);
      const T = remaining * transFrac * (1 - mat.metallic);
      const A = Math.max(0, 1 - R - T);
      const total = R + T + A;

      avgR += R;
      avgT += T;
      avgA += A;
      if (total > maxTotal) maxTotal = total;

      samples.push({
        wl,
        ior: roundTo(nWl, 4),
        R: roundTo(R, 4),
        T: roundTo(T, 4),
        A: roundTo(A, 4),
        total: roundTo(total, 4),
      });
    }

    const nPts = samples.length;
    const meanR = avgR / nPts;
    const meanT = avgT / nPts;
    const meanA = avgA / nPts;
    const ess = ggxDirectionalAlbedoFit(mat.roughness, 0.5);
    const turquinGain = f0Rgb.map((f) => roundTo(1 + f * (1 / ess - 1), 4));
    const totalSum = pbrViolation ? maxPbrEnergy : (meanR + meanT + meanA);
    const conserved = !pbrViolation && maxTotal <= 1.001;

    return {
      wavelengths_nm: WAVELENGTHS_NM,
      samples,
      summary: {
        mean_R: roundTo(meanR, 4),
        mean_T: roundTo(meanT, 4),
        mean_A: roundTo(meanA, 4),
        sum_RTA: roundTo(totalSum, 4),
        max_channel_energy: roundTo(maxPbrEnergy, 4),
        f0_dielectric: roundTo(f0Dielectric, 5),
        f0_rgb: f0Rgb.map((v) => roundTo(v, 4)),
        single_scatter_ess: roundTo(ess, 4),
        turquin_gain: turquinGain,
        conserved,
        excess_energy: roundTo(Math.max(0, totalSum - 1.0), 4),
      },
    };
  }

  function computeBurleySss(payload) {
    const cfg = safeJsonParse(payload) || {};
    const mat = resolveMaterial(cfg);
    const dVec = [0, 1, 2].map((c) => mat.mfp[c] / burleyScaling(mat.albedo[c]));

    const radiiMm = [0.05, 0.15, 0.35, 0.75, 1.5, 3.0, 6.0, 12.0];
    const profileSamples = radiiMm.map((r) => ({
      radius_mm: r,
      rd_r: roundTo(burleyRd(r, mat.albedo[0], dVec[0]), 6),
      rd_g: roundTo(burleyRd(r, mat.albedo[1], dVec[1]), 6),
      rd_b: roundTo(burleyRd(r, mat.albedo[2], dVec[2]), 6),
    }));

    const integralCheck = [0, 1, 2].map((c) => {
      const d = dVec[c];
      const rMax = d * 36;
      const steps = 400;
      const dr = rMax / steps;
      let acc = 0;
      for (let i = 0; i < steps; i++) {
        const r = (i + 0.5) * dr;
        acc += 2 * Math.PI * r * burleyRd(r, mat.albedo[c], d) * dr;
      }
      return roundTo(acc, 5);
    });

    const f0 = Math.pow((mat.ior - 1) / (mat.ior + 1), 2);
    return {
      model: "Christensen-Burley 2015 Normalized Analytic Subsurface Diffusion (0 KB LUT)",
      preset: mat.preset,
      material_name: mat.name,
      lut_memory_bytes: 0,
      albedo_rgb: mat.albedo.map((v) => roundTo(v, 4)),
      mean_free_path_mm: mat.mfp.map((v) => roundTo(v, 3)),
      burley_shape_d_mm: dVec.map((v) => roundTo(v, 4)),
      dielectric_f0: roundTo(f0, 5),
      roughness: mat.roughness,
      thin_film_nm: mat.thin_film_nm,
      abbe_vd: mat.abbe_vd,
      polar_integral_conservation: {
        target_albedo_rgb: mat.albedo.map((v) => roundTo(v, 4)),
        integrated_energy_rgb: integralCheck,
        max_rel_err_pct: roundTo(
          Math.max(...[0, 1, 2].map((c) => (Math.abs(integralCheck[c] - mat.albedo[c]) / Math.max(0.01, mat.albedo[c])) * 100)),
          3
        ),
      },
      radial_profile: profileSamples,
    };
  }

  function checkPbrEnergy(payload) {
    const parsed = safeJsonParse(payload);
    let mats = [];
    if (Array.isArray(parsed)) mats = parsed;
    else if (parsed && Array.isArray(parsed.materials)) mats = parsed.materials;
    else if (parsed && (parsed.base_color || parsed.albedo || parsed.albedo_rgb)) mats = [parsed];
    else {
      mats = [
        { name: "Overbright Chalk (Violation)", base_color: [0.97, 0.96, 0.95], metallic: 0.0, roughness: 0.65, ior: 1.52 },
        { name: "Hetian Nephrite Jade", base_color: [0.36, 0.72, 0.52], metallic: 0.0, roughness: 0.14, ior: 1.66 },
        { name: "Brushed Anodized Copper", base_color: [0.86, 0.64, 0.48], metallic: 0.95, roughness: 0.26, ior: 2.15 },
      ];
    }

    const audited = mats.map((m, idx) => {
      const bc = Array.isArray(m.base_color) ? m.base_color
        : Array.isArray(m.albedo) ? m.albedo
        : Array.isArray(m.albedo_rgb) ? m.albedo_rgb
        : [0.5, 0.5, 0.5];
      const cleanBc = bc.map((v) => clamp(Number(v), 0, 1));
      const metallic = clamp(Number(m.metallic ?? 0), 0, 1);
      const roughness = clamp(Number(m.roughness ?? 0.4), 0.02, 1);
      const ior = clamp(Number(m.ior ?? 1.5), 1.0, 2.5);
      const f0Dielectric = Math.pow((ior - 1) / (ior + 1), 2);
      const f0Rgb = cleanBc.map((c) => f0Dielectric * (1 - metallic) + c * metallic);
      const diffRgb = cleanBc.map((c) => c * (1 - metallic));
      const sumRgb = [0, 1, 2].map((i) => diffRgb[i] + f0Rgb[i]);
      const maxSum = Math.max(...sumRgb);
      const conserved = maxSum <= 1.0005;

      const ess = ggxDirectionalAlbedoFit(roughness, 0.5);
      const multiscatterBoost = f0Rgb.map((f) => roundTo(1 + f * (1 / ess - 1), 4));
      const maxAllowedDiff = Math.max(0.01, 1 - f0Dielectric);
      const correctedBase = metallic < 0.5
        ? cleanBc.map((c) => roundTo(Math.min(c, maxAllowedDiff), 4))
        : cleanBc.map((c) => roundTo(clamp(c, 0.52, 0.98), 4));

      const issues = [];
      if (!conserved) issues.push(`Energy violation: diffuse + F0 = ${roundTo(maxSum, 4)} > 1.0`);
      if (metallic < 0.1 && Math.max(...cleanBc) > 0.85) issues.push("Dielectric linear albedo exceeds 0.85 physical snow ceiling");
      if (metallic > 0.9 && Math.min(...cleanBc) < 0.45) issues.push("Conductor F0 below 0.45; verify metallic measurement");

      return {
        index: idx + 1,
        name: String(m.name || `Material_${idx + 1}`),
        metallic,
        roughness,
        ior,
        f0_rgb: f0Rgb.map((v) => roundTo(v, 4)),
        max_channel_energy: roundTo(maxSum, 4),
        energy_conserved: conserved,
        single_scatter_albedo_ess: roundTo(ess, 4),
        turquin_multiscatter_gain: multiscatterBoost,
        corrected_base_color: correctedBase,
        issues,
      };
    });

    return {
      standard: "PBR Albedo + F0 <= 1.0 Conservation & Turquin Multi-Scattering Audit",
      materials_audited: audited.length,
      all_energy_conserved: audited.every((x) => x.energy_conserved),
      results: audited,
    };
  }

  function computeFresnelLab(payload) {
    const cfg = safeJsonParse(payload) || {};
    const n1 = clamp(Number(cfg.n1 ?? 1.0), 1.0, 3.0);
    const n2 = clamp(Number(cfg.n2 ?? cfg.ior ?? 1.66), 1.0, 4.0);
    const k2 = clamp(Number(cfg.k2 ?? 0.0), 0.0, 10.0);
    const isConductor = k2 > 1e-4;

    const curve = [];
    let maxSchlickErr = 0;
    const f0Exact = ((n1 - n2) * (n1 - n2) + k2 * k2) / ((n1 + n2) * (n1 + n2) + k2 * k2);

    for (let deg = 0; deg <= 90; deg += 2) {
      const th = (deg * Math.PI) / 180;
      const cosI = Math.cos(th);
      const { Rs, Rp, Ravg } = complexFresnelExact(n1, n2, k2, cosI);
      const Rschlick = f0Exact + (1 - f0Exact) * Math.pow(1 - cosI, 5);
      maxSchlickErr = Math.max(maxSchlickErr, Math.abs(Ravg - Rschlick));

      curve.push({
        angle_deg: deg,
        rs: roundTo(Rs, 5),
        rp: roundTo(Rp, 5),
        unpolarized_r: roundTo(Ravg, 5),
        schlick_approx: roundTo(Rschlick, 5),
      });
    }

    const brewsterDeg = !isConductor ? roundTo((Math.atan(n2 / n1) * 180) / Math.PI, 2) : null;
    const criticalDeg = !isConductor && n1 > n2 ? roundTo((Math.asin(n2 / n1) * 180) / Math.PI, 2) : null;

    return {
      medium_type: isConductor ? "conductor_complex_ior" : "dielectric",
      n1,
      n2,
      k2,
      f0_normal_incidence: roundTo(f0Exact, 5),
      brewster_angle_deg: brewsterDeg,
      critical_tir_angle_deg: criticalDeg,
      max_schlick_abs_error: roundTo(maxSchlickErr, 5),
      angular_curve: curve,
    };
  }

  function exportZeroLutShaders(payload) {
    const cfg = safeJsonParse(payload) || {};
    const mat = resolveMaterial(cfg);
    const dVec = [0, 1, 2].map((c) => roundTo(mat.mfp[c] / burleyScaling(mat.albedo[c]), 5));
    const aVec = mat.albedo.map((v) => roundTo(v, 4));
    const mfpVec = mat.mfp.map((v) => roundTo(v, 3));
    const f0 = roundTo(Math.pow((mat.ior - 1) / (mat.ior + 1), 2), 5);
    const rough = roundTo(mat.roughness, 4);
    const filmNm = roundTo(mat.thin_film_nm, 1);
    const filmIor = roundTo(mat.film_ior, 3);
    const abbe = roundTo(mat.abbe_vd, 2);
    const metal = roundTo(mat.metallic, 4);
    const trans = roundTo(mat.transmission, 4);
    const safeId = mat.preset.replace(/[^a-z0-9_]/gi, "_");
    const safeShaderName = sanitizeCommentText(mat.name, false);
    const safeXmlName = sanitizeCommentText(mat.name, true);

    const ue5_hlsl = [
      `// Kova Optics — Unreal Engine 5 Custom HLSL (0 KB LUT Analytic SSS + Airy Thin-Film)`,
      `// Material: ${safeShaderName} | IOR=${mat.ior} | Roughness=${rough} | Film=${filmNm}nm | Abbe Vd=${abbe}`,
      `static const float3 KOVA_ALBEDO = float3(${aVec.join(", ")});`,
      `static const float3 KOVA_BURLEY_D = float3(${dVec.join(", ")});`,
      `static const float  KOVA_IOR = ${mat.ior.toFixed(4)};`,
      `static const float  KOVA_ROUGHNESS = ${rough};`,
      `static const float  KOVA_METALLIC = ${metal};`,
      `static const float  KOVA_FILM_NM = ${filmNm};`,
      `static const float  KOVA_FILM_IOR = ${filmIor};`,
      `static const float  KOVA_ABBE_VD = ${abbe};`,
      ``,
      `float3 EvalBurleySSS(float r_mm) {`,
      `  float r = max(r_mm, 1e-4);`,
      `  float3 num = exp(-r / KOVA_BURLEY_D) + exp(-r / (3.0 * KOVA_BURLEY_D));`,
      `  return KOVA_ALBEDO * num / (25.132741 * KOVA_BURLEY_D * r);`,
      `}`,
      ``,
      `float3 EvalAiryThinFilm(float NoV) {`,
      `  float cosI = saturate(NoV);`,
      `  float3 F0 = lerp(float3(${f0}, ${f0}, ${f0}), KOVA_ALBEDO, KOVA_METALLIC);`,
      `  float3 baseF = F0 + (1.0 - F0) * pow(1.0 - cosI, 5.0);`,
      `  if (KOVA_FILM_NM <= 0.5) return baseF;`,
      `  float cosT = sqrt(max(1e-4, 1.0 - (1.0 - cosI * cosI) / (KOVA_FILM_IOR * KOVA_FILM_IOR)));`,
      `  float3 wl = float3(650.0, 550.0, 450.0);`,
      `  float3 phase = 12.5663706 * KOVA_FILM_IOR * KOVA_FILM_NM * cosT / wl;`,
      `  float3 airy = 0.5 + 0.5 * cos(phase);`,
      `  return saturate(lerp(baseF, baseF + (1.0 - baseF) * airy * 0.42, 0.72));`,
      `}`,
      ``,
      `float EvalGGX_NDF(float NoH, float roughness) {`,
      `  float a = max(0.002, roughness * roughness);`,
      `  float a2 = a * a;`,
      `  float d = NoH * NoH * (a2 - 1.0) + 1.0;`,
      `  return a2 / max(1e-6, 3.14159265 * d * d);`,
      `}`,
    ].join("\n");

    const unity_urp_hlsl = [
      `// Kova Optics — Unity URP / HDRP Analytic Optics Include (0 KB LUT)`,
      `// Material: ${safeShaderName} | IOR=${mat.ior} | Film=${filmNm}nm | Abbe Vd=${abbe}`,
      `#ifndef KOVA_OPTICS_${safeId.toUpperCase()}_INCLUDED`,
      `#define KOVA_OPTICS_${safeId.toUpperCase()}_INCLUDED`,
      ``,
      `half3 KovaBurleyDiffusion_half(half rMm) {`,
      `  const half3 A = half3(${aVec.join("h, ")}h);`,
      `  const half3 d = half3(${dVec.join("h, ")}h);`,
      `  half r = max(rMm, (half)1e-4);`,
      `  return A * (exp(-r / d) + exp(-r / (3.0h * d))) / (25.132741h * d * r);`,
      `}`,
      ``,
      `half3 KovaAiryFresnel_half(half NoV) {`,
      `  half3 f0 = lerp(half3(${f0}h, ${f0}h, ${f0}h), half3(${aVec.join("h, ")}h), (half)${metal});`,
      `  half3 schlick = f0 + (1.0h - f0) * pow(saturate(1.0h - NoV), 5.0h);`,
      `  half filmNm = (half)${filmNm};`,
      `  if (filmNm <= 0.5h) return schlick;`,
      `  half cosT = sqrt(max((half)1e-4, 1.0h - (1.0h - NoV * NoV) / (half)(${(filmIor * filmIor).toFixed(4)})));`,
      `  half3 phase = (half)(12.5663706 * ${filmIor}) * filmNm * cosT / half3(650.0h, 550.0h, 450.0h);`,
      `  return saturate(schlick + (1.0h - schlick) * (0.21h + 0.21h * cos(phase)));`,
      `}`,
      ``,
      `half3 KovaEnergyClamp_half(half3 diffuseAlbedo, half3 specularF0) {`,
      `  return min(diffuseAlbedo, max(half3(0.0h, 0.0h, 0.0h), 1.0h - specularF0));`,
      `}`,
      `#endif`,
    ].join("\n");

    const blender_osl = [
      `// Kova Optics — Blender Cycles OSL Analytic Burley SSS & Thin-Film Shader`,
      `// Material: ${safeShaderName} | IOR=${mat.ior} | Film=${filmNm}nm | Abbe Vd=${abbe}`,
      `shader kova_optics_${safeId}(`,
      `  float RadiusMM = 1.0,`,
      `  float IOR = ${mat.ior.toFixed(4)},`,
      `  float Roughness = ${rough},`,
      `  float ThinFilmNM = ${filmNm},`,
      `  float FilmIOR = ${filmIor},`,
      `  output color OutRd = color(0.0),`,
      `  output color OutFresnel = color(0.0),`,
      `  output float OutF0 = ${f0}`,
      `) {`,
      `  color A = color(${aVec.join(", ")});`,
      `  color d = color(${dVec.join(", ")});`,
      `  float r = max(RadiusMM, 1e-4);`,
      `  OutRd = color(`,
      `    A[0] * (exp(-r / d[0]) + exp(-r / (3.0 * d[0]))) / (25.132741 * d[0] * r),`,
      `    A[1] * (exp(-r / d[1]) + exp(-r / (3.0 * d[1]))) / (25.132741 * d[1] * r),`,
      `    A[2] * (exp(-r / d[2]) + exp(-r / (3.0 * d[2]))) / (25.132741 * d[2] * r)`,
      `  );`,
      `  float NoV = clamp(abs(dot(N, I)), 0.0, 1.0);`,
      `  float f0 = pow((IOR - 1.0) / (IOR + 1.0), 2.0);`,
      `  OutF0 = f0;`,
      `  float baseF = f0 + (1.0 - f0) * pow(1.0 - NoV, 5.0);`,
      `  if (ThinFilmNM > 0.5) {`,
      `    float cosT = sqrt(max(1e-4, 1.0 - (1.0 - NoV * NoV) / (FilmIOR * FilmIOR)));`,
      `    OutFresnel = color(`,
      `      clamp(baseF + (1.0 - baseF) * (0.2 + 0.2 * cos(12.56637 * FilmIOR * ThinFilmNM * cosT / 650.0)), 0.0, 1.0),`,
      `      clamp(baseF + (1.0 - baseF) * (0.2 + 0.2 * cos(12.56637 * FilmIOR * ThinFilmNM * cosT / 550.0)), 0.0, 1.0),`,
      `      clamp(baseF + (1.0 - baseF) * (0.2 + 0.2 * cos(12.56637 * FilmIOR * ThinFilmNM * cosT / 450.0)), 0.0, 1.0)`,
      `    );`,
      `  } else {`,
      `    OutFresnel = color(baseF);`,
      `  }`,
      `}`,
    ].join("\n");

    const webgl_glsl = [
      `// Kova Optics — Vulkan / WebGL2 GLSL 300 es Analytic PBR + SSS + Airy Film`,
      `// Material: ${safeShaderName} | IOR=${mat.ior} | Roughness=${rough} | Film=${filmNm}nm`,
      `#version 300 es`,
      `precision highp float;`,
      ``,
      `const vec3 KOVA_ALBEDO = vec3(${aVec.join(", ")});`,
      `const vec3 KOVA_BURLEY_D = vec3(${dVec.join(", ")});`,
      `const float KOVA_IOR = ${mat.ior.toFixed(4)};`,
      `const float KOVA_ROUGHNESS = ${rough};`,
      `const float KOVA_METALLIC = ${metal};`,
      `const float KOVA_FILM_NM = ${filmNm};`,
      `const float KOVA_FILM_IOR = ${filmIor};`,
      `const float KOVA_ABBE_VD = ${abbe};`,
      ``,
      `vec3 evalBurleySSS(float r_mm) {`,
      `  float r = max(r_mm, 1e-4);`,
      `  vec3 num = exp(-r / KOVA_BURLEY_D) + exp(-r / (3.0 * KOVA_BURLEY_D));`,
      `  return KOVA_ALBEDO * num / (25.132741 * KOVA_BURLEY_D * r);`,
      `}`,
      ``,
      `vec3 evalAiryFresnel(float NoV) {`,
      `  float c = clamp(NoV, 0.0, 1.0);`,
      `  vec3 f0 = mix(vec3(${f0}), KOVA_ALBEDO, KOVA_METALLIC);`,
      `  vec3 fres = f0 + (1.0 - f0) * pow(1.0 - c, 5.0);`,
      `  if (KOVA_FILM_NM <= 0.5) return fres;`,
      `  float cosT = sqrt(max(1e-4, 1.0 - (1.0 - c * c) / (KOVA_FILM_IOR * KOVA_FILM_IOR)));`,
      `  vec3 phase = 12.5663706 * KOVA_FILM_IOR * KOVA_FILM_NM * cosT / vec3(650.0, 550.0, 450.0);`,
      `  return clamp(fres + (1.0 - fres) * (0.21 + 0.21 * cos(phase)), 0.0, 1.0);`,
      `}`,
      ``,
      `float evalGGX(float NoH, float rough) {`,
      `  float a = max(0.002, rough * rough);`,
      `  float a2 = a * a;`,
      `  float d = NoH * NoH * (a2 - 1.0) + 1.0;`,
      `  return a2 / max(1e-6, 3.14159265 * d * d);`,
      `}`,
    ].join("\n");

    const sssWeight = mat.metallic < 0.5 && Math.max(...mat.mfp) > 0.2 ? (mat.transmission > 0.5 ? 0.15 : 0.85) : 0.0;
    const materialx_mtlx = [
      `<?xml version="1.0"?>`,
      `<materialx version="1.38" colorspace="lin_rec709">`,
      `  <!-- Kova Optics Calibrated Physical Material (${safeXmlName}) -->`,
      `  <standard_surface name="SR_${safeId}" type="surfaceshader">`,
      `    <input name="base" type="float" value="1.0" />`,
      `    <input name="base_color" type="color3" value="${aVec.join(", ")}" />`,
      `    <input name="metalness" type="float" value="${metal}" />`,
      `    <input name="specular" type="float" value="1.0" />`,
      `    <input name="specular_roughness" type="float" value="${rough}" />`,
      `    <input name="specular_IOR" type="float" value="${mat.ior.toFixed(4)}" />`,
      `    <input name="specular_anisotropy" type="float" value="${roundTo(mat.anisotropy, 3)}" />`,
      `    <input name="transmission" type="float" value="${trans}" />`,
      `    <input name="transmission_dispersion" type="float" value="${abbe}" />`,
      `    <input name="subsurface" type="float" value="${sssWeight}" />`,
      `    <input name="subsurface_color" type="color3" value="${aVec.join(", ")}" />`,
      `    <input name="subsurface_radius" type="vector3" value="${mfpVec.join(", ")}" />`,
      `    <input name="subsurface_scale" type="float" value="0.001" />`,
      `    <input name="thin_film_thickness" type="float" value="${filmNm}" />`,
      `    <input name="thin_film_IOR" type="float" value="${filmIor}" />`,
      `  </standard_surface>`,
      `  <surfacematerial name="MAT_${safeId}" type="material">`,
      `    <input name="surfaceshader" type="surfaceshader" nodename="SR_${safeId}" />`,
      `  </surfacematerial>`,
      `</materialx>`,
    ].join("\n");

    return {
      material: mat.name,
      preset: mat.preset,
      lut_bytes: 0,
      dielectric_f0: f0,
      burley_d_mm: dVec,
      ue5_hlsl,
      unity_urp_hlsl,
      unity_hlsl: unity_urp_hlsl,
      blender_osl,
      webgl_glsl,
      materialx_mtlx,
    };
  }

  /**
   * Parse MaterialX (.mtlx) XML into standard material state
   */
  function parseMaterialX(xmlText) {
    const s = String(xmlText || "");
    if (!/<materialx\b/i.test(s)) return null;
    const grabVal = (attrName) => {
      const rx = new RegExp(`<input[^>]+name=["']${attrName}["'][^>]+value=["']([^"']+)["']`, "i");
      const m = s.match(rx);
      if (m) return m[1];
      const rx2 = new RegExp(`<input[^>]+value=["']([^"']+)["'][^>]+name=["']${attrName}["']`, "i");
      const m2 = s.match(rx2);
      return m2 ? m2[1] : null;
    };
    const parseVec3 = (raw) => {
      if (!raw) return null;
      const parts = raw.split(/[,\s]+/).map(Number).filter(Number.isFinite);
      return parts.length >= 3 ? parts.slice(0, 3) : null;
    };
    const nameM = s.match(/<(?:surfacematerial|standard_surface|open_pbr_surface)[^>]+name=["']([^"']+)["']/i);
    const baseColor = parseVec3(grabVal("base_color"));
    const sssRadius = parseVec3(grabVal("subsurface_radius"));
    const iorVal = Number(grabVal("specular_IOR") ?? grabVal("specular_ior"));
    const roughVal = Number(grabVal("specular_roughness"));
    const metalVal = Number(grabVal("metalness") ?? grabVal("base_metalness"));
    const filmNmVal = Number(grabVal("thin_film_thickness"));
    const filmIorVal = Number(grabVal("thin_film_IOR") ?? grabVal("thin_film_ior"));
    const abbeVal = Number(grabVal("transmission_dispersion") ?? grabVal("transmission_dispersion_abbe_number"));
    const transVal = Number(grabVal("transmission") ?? grabVal("transmission_weight"));
    const anisoVal = Number(grabVal("specular_anisotropy"));

    return resolveMaterial({
      preset: "jade_hetian",
      name: nameM ? nameM[1].replace(/^(MAT_|SR_)/, "") : "Imported MaterialX",
      nameZh: nameM ? nameM[1].replace(/^(MAT_|SR_)/, "") : "导入的 MaterialX 材质",
      albedo_rgb: baseColor || [0.55, 0.65, 0.62],
      mfp_mm: sssRadius || [2.0, 2.5, 2.2],
      ior: Number.isFinite(iorVal) ? iorVal : 1.52,
      roughness: Number.isFinite(roughVal) ? roughVal : 0.22,
      metallic: Number.isFinite(metalVal) ? metalVal : 0.0,
      thin_film_nm: Number.isFinite(filmNmVal) ? filmNmVal : 0,
      film_ior: Number.isFinite(filmIorVal) ? filmIorVal : 1.5,
      abbe_vd: Number.isFinite(abbeVal) && abbeVal >= 15 ? abbeVal : 55.0,
      transmission: Number.isFinite(transVal) ? transVal : 0.0,
      anisotropy: Number.isFinite(anisoVal) ? anisoVal : 0.0,
    });
  }

  function parseMaterialJson(jsonText) {
    const obj = safeJsonParse(jsonText);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    const src = obj.material && typeof obj.material === "object" ? obj.material : obj;
    const knownKeys = ["ior", "roughness", "albedo", "albedo_rgb", "base_color", "mfp", "mfp_mm", "scatter_radius", "thin_film_nm", "metallic", "transmission", "preset", "name"];
    if (!knownKeys.some((k) => Object.prototype.hasOwnProperty.call(src, k))) return null;
    return resolveMaterial(src);
  }

  /**
   * Live Pixel-Exact Analytic Optics Sphere Renderer (Zero LUTs)
   * Evaluates Fresnel Schlick + Complex Conductor + Energy-Conserving GGX +
   * Christensen-Burley 3-Channel SSS + Airy Thin-Film Interference + Cauchy Dispersion
   */
  function renderLiveOpticsSphere(canvas, matInput, lightOpts, viewMode = "beauty") {
    if (!canvas || typeof canvas.getContext !== "function") return null;
    const mat = resolveMaterial(matInput);
    const size = canvas.width || 360;
    const height = canvas.height || size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const img = ctx.createImageData(size, height);
    const data = img.data;

    const envKey = (lightOpts && lightOpts.env && LIGHT_ENVS[lightOpts.env]) ? lightOpts.env : "studio_rim";
    const env = LIGHT_ENVS[envKey];
    const azDeg = Number.isFinite(Number(lightOpts && lightOpts.azimuthDeg)) ? Number(lightOpts.azimuthDeg) : 36;
    const elDeg = Number.isFinite(Number(lightOpts && lightOpts.elevationDeg)) ? Number(lightOpts.elevationDeg) : 34;
    const az = (azDeg * Math.PI) / 180;
    const el = (elDeg * Math.PI) / 180;

    // Light vector in view space (x right, y down on screen, z toward camera)
    const lx = Math.cos(el) * Math.sin(az);
    const ly = -Math.sin(el);
    const lz = Math.cos(el) * Math.cos(az);

    const rx = env.rimDir[0];
    const ry = env.rimDir[1];
    const rz = env.rimDir[2];

    const dVec = [0, 1, 2].map((c) => mat.mfp[c] / burleyScaling(mat.albedo[c]));
    const f0Dielectric = Math.pow((mat.ior - 1) / (mat.ior + 1), 2);
    const alpha = Math.max(0.012, mat.roughness * mat.roughness);
    const alphaX = alpha * (1 + mat.anisotropy * 1.45);
    const alphaY = Math.max(0.008, alpha * (1 - mat.anisotropy * 0.72));
    const ess = ggxDirectionalAlbedoFit(mat.roughness, 0.55);

    // Precompute Cauchy R/G/B refractive indices for dispersion
    const nRGB = [
      cauchyIorAtWavelength(mat.ior, mat.abbe_vd, 650),
      cauchyIorAtWavelength(mat.ior, mat.abbe_vd, 550),
      cauchyIorAtWavelength(mat.ior, mat.abbe_vd, 450),
    ];
    const dispStrength = clamp((nRGB[2] - nRGB[0]) * 26.0, 0, 1.4);

    // Precompute violation flag for energy heatmap
    const pbrMax = Math.max(...[0, 1, 2].map((c) => mat.albedo[c] * (1 - mat.metallic) + (f0Dielectric * (1 - mat.metallic) + mat.albedo[c] * mat.metallic)));

    // Darkroom shadow & volumetric depth calibration
    const halfW = size * 0.5;
    const halfH = height * 0.5;
    const sphereR = Math.min(size, height) * 0.415;
    const invR = 1 / sphereR;

    // Halfway vector for primary key light (V = [0,0,1])
    let hx = lx;
    let hy = ly;
    let hz = lz + 1.0;
    const hLen = Math.hypot(hx, hy, hz) || 1;
    hx /= hLen;
    hy /= hLen;
    hz /= hLen;

    const wls = [650, 550, 450];
    let checksum = 0;

    for (let py = 0; py < height; py++) {
      const sy = (py - halfH) * invR;
      for (let px = 0; px < size; px++) {
        const sx = (px - halfW) * invR;
        const r2 = sx * sx + sy * sy;
        const idx = (py * size + px) * 4;

        if (r2 > 1.0) {
          // Deep obsidian darkroom vignette + grounded ambient contact shadow
          const distEdge = Math.sqrt(r2) - 1.0;
          const halo = Math.exp(-distEdge * 6.2) * 0.032;
          const floorDist = Math.hypot(sx * 0.82, (sy - 1.02) * 3.0);
          const shadow = sy > 0.72 ? Math.exp(-floorDist * floorDist * 3.4) * 0.62 : 0;
          const bgR = clamp(9 + halo * env.keyColor[0] * 145 - shadow * 7, 5, 26);
          const bgG = clamp(10 + halo * env.keyColor[1] * 145 - shadow * 7, 6, 26);
          const bgB = clamp(13 + halo * env.keyColor[2] * 155 - shadow * 8, 8, 30);
          data[idx] = bgR;
          data[idx + 1] = bgG;
          data[idx + 2] = bgB;
          data[idx + 3] = 255;
          continue;
        }

        const sz = Math.sqrt(Math.max(0, 1.0 - r2));
        const ndotv = sz;
        const ndotlRaw = sx * lx + sy * ly + sz * lz;
        const ndotl = Math.max(0, ndotlRaw);
        const ndoth = Math.max(0, sx * hx + sy * hy + sz * hz);
        const vdoth = clamp(hz, 0, 1);
        const rimNdotL = Math.max(0, sx * rx + sy * ry + sz * rz);

        // Anisotropic tangent frame for brushed metal
        let specD;
        if (mat.anisotropy > 0.05) {
          const tLen = Math.hypot(-sy, sx) || 1;
          const tx = -sy / tLen;
          const ty = sx / tLen;
          const bx = -sz * ty;
          const by = sz * tx;
          const bz = sx * ty - sy * tx;
          const ht = hx * tx + hy * ty;
          const hb = hx * bx + hy * by + hz * bz;
          const anisoDen = (ht * ht) / (alphaX * alphaX) + (hb * hb) / (alphaY * alphaY) + ndoth * ndoth;
          specD = 1.0 / (Math.PI * alphaX * alphaY * anisoDen * anisoDen + 1e-6);
        } else {
          const a2 = alpha * alpha;
          const dDen = ndoth * ndoth * (a2 - 1.0) + 1.0;
          specD = a2 / (Math.PI * dDen * dDen + 1e-6);
        }

        // Smith GGX visibility
        const kVis = (mat.roughness + 1) * (mat.roughness + 1) * 0.125;
        const gV = ndotv / (ndotv * (1 - kVis) + kVis + 1e-5);
        const gL = ndotl / (ndotl * (1 - kVis) + kVis + 1e-5);
        const geom = gV * gL;

        // Crisp darkroom studio softbox reflections (overhead strip + cool horizon)
        const refX = 2 * ndotv * sx;
        const refY = 2 * ndotv * sy;
        const refZ = 2 * ndotv * sz - 1;
        const softboxTop = Math.pow(clamp(-refY * 0.78 + refZ * 0.28 + 0.18, 0, 1), 10.0 / (mat.roughness + 0.22));
        const softboxSide = Math.pow(clamp(refX * 0.84 - refY * 0.15, 0, 1), 12.0 / (mat.roughness + 0.24));
        const envSpecStrength = (0.08 + 0.68 * softboxTop + 0.34 * softboxSide) * (1.0 - 0.58 * mat.roughness);

        // Micro-brush groove modulation for anodized metal
        const brushNoise = mat.anisotropy > 0.1
          ? 1.0 + 0.065 * Math.sin(Math.atan2(sy, sx) * 96 + Math.sqrt(r2) * 20) * mat.anisotropy
          : 1.0;

        // Optical path length through sphere in mm for Beer-Lambert / Burley translucency
        const thicknessMm = 0.8 + 16.0 * sz;
        const terminatorGlow = Math.exp(-Math.pow((ndotlRaw + 0.12) * 2.8, 2));
        const backLit = clamp(-ndotlRaw * 0.72 + 0.28, 0, 1);

        let outR = 0;
        let outG = 0;
        let outB = 0;

        if (viewMode === "energy") {
          const totalLocal = pbrMax;
          if (totalLocal > 1.0005) {
            const sev = clamp((totalLocal - 1.0) * 6.0, 0.2, 1.0);
            outR = 0.65 + 0.35 * sev;
            outG = 0.18 * (1 - sev);
            outB = 0.18 * (1 - sev);
          } else {
            const margin = clamp(totalLocal, 0.05, 1.0);
            outR = 0.08 + 0.12 * margin;
            outG = 0.36 + 0.42 * margin * (0.4 + 0.6 * ndotv);
            outB = 0.34 + 0.38 * margin * (0.4 + 0.6 * ndotv);
          }
        } else {
          for (let c = 0; c < 3; c++) {
            const f0c = f0Dielectric * (1 - mat.metallic) + mat.albedo[c] * mat.metallic;
            let fresC;
            if (mat.thin_film_nm > 1) {
              const airyR = airyThinFilmReflectance(
                wls[c],
                ndotv,
                1.0,
                mat.film_ior,
                nRGB[c],
                mat.metallic > 0.05 ? Math.max(mat.k2, 0.3) * mat.metallic : mat.k2,
                mat.thin_film_nm
              );
              const schlickC = f0c + (1 - f0c) * Math.pow(1 - vdoth, 5);
              fresC = clamp(airyR * 0.82 + schlickC * 0.18, 0, 1);
            } else {
              fresC = f0c + (1 - f0c) * Math.pow(1 - vdoth, 5);
            }

            const specTint = mat.metallic > 0.01
              ? (1 - mat.metallic) + mat.metallic * (0.24 + 0.94 * mat.albedo[c])
              : 1.0;

            const multiBoost = 1 + f0c * (1 / ess - 1);
            const directSpec = clamp((specD * geom * fresC) / Math.max(0.08, 4 * ndotv * ndotl + 0.12), 0, 6.2) * ndotl * multiBoost * specTint * env.keyColor[c] * brushNoise;
            const envSpec = envSpecStrength * fresC * specTint * (0.70 * env.keyColor[c] + 0.30 * env.fillColor[c]) * brushNoise;
            const rimSpec = Math.pow(1 - ndotv, 3.4) * (0.15 + 0.85 * rimNdotL) * fresC * env.rimColor[c] * 0.95;

            // Christensen-Burley 3-channel wrap diffusion & deep chromatic subsurface scattering
            const wrap = clamp(dVec[c] * 0.10, 0.02, 0.56);
            const diffWrap = clamp((ndotlRaw + wrap) / (1 + wrap), 0, 1);
            const sssDepth = Math.exp(-thicknessMm / Math.max(0.35, dVec[c] * 2.1));
            const sssBack = sssDepth
              * (0.16 + 0.84 * Math.pow(1 - ndotv, 1.8))
              * (0.28 + 0.72 * backLit + 0.52 * terminatorGlow)
              * (1 - mat.metallic);

            // Dispersive glass refraction + Cauchy chromatic caustic
            let glassTrans = 0;
            if (mat.transmission > 0.02 && mat.metallic < 0.5) {
              const refrOffset = (1 - ndotv) * (nRGB[c] - 1.0) * 0.45;
              const caustic = Math.pow(clamp(1 - Math.abs(sx + lx * 0.55 - (c - 1) * dispStrength * 0.10) - Math.abs(sy + ly * 0.55) * 0.62, 0, 1), 3.4);
              const edgePrismatic = Math.pow(1 - ndotv, 2.5) * (0.42 + 0.58 * clamp(1 - Math.abs(c - 1) * 0.15 + (c - 1) * dispStrength * 0.42, 0.1, 1.65));
              const beer = Math.exp(-(1 - mat.albedo[c]) * thicknessMm * 0.18);
              glassTrans = mat.transmission * (1 - fresC) * beer * (0.12 + 0.74 * caustic * env.keyColor[c] + 0.58 * edgePrismatic * (env.rimColor[c] + refrOffset));
            }

            const kd = (1 - fresC) * (1 - mat.metallic) * (1 - mat.transmission * 0.86);
            const diffComp = kd * mat.albedo[c] * (
              env.ambient[c] * 0.55
              + 0.76 * Math.pow(diffWrap, 1.15) * env.keyColor[c]
              + 0.16 * (0.4 + 0.6 * (-sy)) * env.fillColor[c]
              + 0.18 * rimNdotL * env.rimColor[c]
            );
            // Deeper subsurface saturation tint (albedo^1.35 models multiple internal bounces)
            const sssTint = Math.pow(clamp(mat.albedo[c], 0.02, 1), 1.35);
            const sssComp = (1 - fresC) * sssTint * sssBack * (0.82 * env.keyColor[c] + 0.55 * env.rimColor[c]);

            let linearVal;
            if (viewMode === "sss") {
              linearVal = (sssComp * 1.6 + diffComp * 0.35 + glassTrans * 0.85) * env.exposure;
            } else if (viewMode === "specular") {
              linearVal = (directSpec + envSpec + rimSpec) * env.exposure;
            } else {
              linearVal = (diffComp + sssComp + glassTrans + directSpec + envSpec + rimSpec) * env.exposure;
            }

            // ACES Filmic tone mapping
            const x = Math.max(0, linearVal);
            const mapped = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);
            const srgb = Math.pow(mapped, 1 / 2.2);
            if (c === 0) outR = srgb;
            else if (c === 1) outG = srgb;
            else outB = srgb;
          }
        }

        const rByte = Math.round(clamp(outR, 0, 1) * 255);
        const gByte = Math.round(clamp(outG, 0, 1) * 255);
        const bByte = Math.round(clamp(outB, 0, 1) * 255);
        data[idx] = rByte;
        data[idx + 1] = gByte;
        data[idx + 2] = bByte;
        data[idx + 3] = 255;
        if (((px + py) & 15) === 0) checksum = (checksum + rByte * 3 + gByte * 5 + bByte * 7) % 1000000007;
      }
    }

    ctx.putImageData(img, 0, 0);

    // Subtle precision optical calibration ring strictly outside sphere perimeter
    const ringR = sphereR + 9;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.075)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(halfW, halfH, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Project key-light azimuth onto the outer calibration ring (never overlaps sphere body)
    const dirLen = Math.hypot(lx, ly) || 1;
    const ux = lx / dirLen;
    const uy = ly / dirLen;
    const dotX = halfW + ux * ringR;
    const dotY = halfH + uy * ringR;
    ctx.strokeStyle = "rgba(216, 186, 132, 0.55)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(halfW + ux * (ringR - 4), halfH + uy * (ringR - 4));
    ctx.lineTo(halfW + ux * (ringR + 4), halfH + uy * (ringR + 4));
    ctx.stroke();
    ctx.fillStyle = "#d8ba84";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    return {
      width: size,
      height,
      checksum,
      light: { azimuthDeg: azDeg, elevationDeg: elDeg, env: envKey },
    };
  }

  /**
   * Draws 380-780 nm spectral Reflectance R(lambda), Transmittance T(lambda), Absorption A(lambda)
   */
  function renderSpectralEnergyChart(canvas, spectralData, lang) {
    if (!canvas || typeof canvas.getContext !== "function" || !spectralData) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const zh = String(lang || "en").toLowerCase().startsWith("zh");

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0b0c0f";
    ctx.fillRect(0, 0, w, h);

    const padL = 44;
    const padR = 16;
    const padT = 24;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Subtle grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 1;
    ctx.font = '11px "JetBrains Mono", "SF Mono", ui-monospace, "PingFang SC", "Microsoft YaHei UI", monospace';
    ctx.fillStyle = "#8f949d";

    const yTicks = [0, 0.25, 0.5, 0.75, 1.0];
    for (const yv of yTicks) {
      const y = padT + plotH * (1 - yv);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(yv.toFixed(2), 6, y + 4);
    }

    // Unity conservation reference line at y = 1.0
    ctx.strokeStyle = spectralData.summary.conserved ? "rgba(94, 188, 182, 0.35)" : "rgba(224, 109, 109, 0.75)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(w - padR, padT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Visible spectrum bar along bottom axis (380-780 nm)
    const barY = h - padB + 4;
    const barH = 5;
    const grad = ctx.createLinearGradient(padL, 0, w - padR, 0);
    grad.addColorStop(0.0, "#3b4cca");
    grad.addColorStop(0.18, "#2b7de9");
    grad.addColorStop(0.36, "#2eb8a6");
    grad.addColorStop(0.52, "#62c370");
    grad.addColorStop(0.68, "#d8ba60");
    grad.addColorStop(0.84, "#d87a48");
    grad.addColorStop(1.0, "#a83838");
    ctx.fillStyle = grad;
    ctx.fillRect(padL, barY, plotW, barH);

    const xTicks = [380, 480, 580, 680, 780];
    ctx.fillStyle = "#8f949d";
    for (const wl of xTicks) {
      const x = padL + ((wl - 380) / 400) * plotW;
      ctx.fillText(`${wl}nm`, x - 16, h - 8);
    }

    const pts = spectralData.samples;
    const drawCurve = (key, stroke, fillAlpha) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = padL + ((pts[i].wl - 380) / 400) * plotW;
        const val = clamp(pts[i][key], 0, 1.15);
        const y = padT + plotH * (1 - clamp(val, 0, 1.0));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (fillAlpha > 0) {
        ctx.lineTo(padL + plotW, padT + plotH);
        ctx.lineTo(padL, padT + plotH);
        ctx.closePath();
        ctx.fillStyle = stroke.replace(")", `, ${fillAlpha})`).replace("rgb(", "rgba(");
        ctx.fill();
      }
    };

    drawCurve("A", "rgb(143, 148, 157)", 0.08);
    drawCurve("T", "rgb(94, 188, 182)", 0.14);
    drawCurve("R", "rgb(216, 186, 132)", 0.18);

    // Legend top right (compact mono)
    const legend = [
      { lbl: zh ? "R(λ) 反射" : "R(λ) Refl", col: "#d8ba84" },
      { lbl: zh ? "T(λ) 透散" : "T(λ) Trans", col: "#5ebcb6" },
      { lbl: zh ? "A(λ) 吸收" : "A(λ) Abs", col: "#8f949d" },
    ];
    let lx = padL + 6;
    ctx.font = '11px -apple-system, "PingFang SC", "Microsoft YaHei UI", sans-serif';
    for (const item of legend) {
      ctx.fillStyle = item.col;
      ctx.fillRect(lx, 8, 8, 8);
      ctx.fillStyle = "#d5d8de";
      ctx.fillText(item.lbl, lx + 12, 16);
      lx += zh ? 78 : 82;
    }
  }

  /**
   * Draws 0-90 deg Fresnel Rs / Rp / Unpolarized / Schlick angular reflectance curve
   */
  function renderFresnelCurveChart(canvas, fresnelData, lang) {
    if (!canvas || typeof canvas.getContext !== "function" || !fresnelData) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const zh = String(lang || "en").toLowerCase().startsWith("zh");

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0b0c0f";
    ctx.fillRect(0, 0, w, h);

    const padL = 44;
    const padR = 16;
    const padT = 24;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 1;
    ctx.font = '11px "JetBrains Mono", "SF Mono", ui-monospace, "PingFang SC", "Microsoft YaHei UI", monospace';
    ctx.fillStyle = "#8f949d";

    for (const yv of [0, 0.25, 0.5, 0.75, 1.0]) {
      const y = padT + plotH * (1 - yv);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(yv.toFixed(2), 6, y + 4);
    }

    for (const deg of [0, 30, 60, 90]) {
      const x = padL + (deg / 90) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillText(`${deg}°`, x - 8, h - 10);
    }

    // Brewster angle vertical marker if dielectric
    if (fresnelData.brewster_angle_deg !== null) {
      const bx = padL + (fresnelData.brewster_angle_deg / 90) * plotW;
      ctx.strokeStyle = "rgba(94, 188, 182, 0.55)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(bx, padT);
      ctx.lineTo(bx, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#5ebcb6";
      ctx.fillText(`θB ${fresnelData.brewster_angle_deg}°`, clamp(bx - 24, padL + 4, w - 88), padT + 14);
    }

    const pts = fresnelData.angular_curve || [];
    const drawLine = (field, color, dashed) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 1.5 : 2;
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = padL + (pts[i].angle_deg / 90) * plotW;
        const y = padT + plotH * (1 - clamp(pts[i][field], 0, 1));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    drawLine("rs", "#d8ba84", false);
    drawLine("rp", "#5ebcb6", false);
    drawLine("schlick_approx", "#b4b8c2", true);

    const legend = [
      { lbl: zh ? "Rs (s偏振)" : "Rs (s-pol)", col: "#d8ba84" },
      { lbl: zh ? "Rp (p偏振)" : "Rp (p-pol)", col: "#5ebcb6" },
      { lbl: "Schlick", col: "#b4b8c2" },
    ];
    let lx = padL + 6;
    ctx.font = '11px -apple-system, "PingFang SC", "Microsoft YaHei UI", sans-serif';
    for (const item of legend) {
      ctx.fillStyle = item.col;
      ctx.fillRect(lx, 8, 8, 8);
      ctx.fillStyle = "#d5d8de";
      ctx.fillText(item.lbl, lx + 12, 16);
      lx += zh ? 76 : 74;
    }
  }

  const API = {
    PRESETS,
    LIGHT_ENVS,
    WAVELENGTHS_NM,
    resolveMaterial,
    burleyScaling,
    burleyRd,
    cauchyIorAtWavelength,
    airyThinFilmReflectance,
    computeSpectralEnergy,
    computeBurleySss,
    runSss4dPreview: computeBurleySss,
    checkPbrEnergy,
    runPbrEnergyCheck: checkPbrEnergy,
    exportZeroLutShaders,
    runHlslOslExport: exportZeroLutShaders,
    computeFresnelLab,
    runIorFresnelLab: computeFresnelLab,
    parseMaterialX,
    parseMaterialJson,
    renderLiveOpticsSphere,
    renderSpectralEnergyChart,
    renderFresnelCurveChart,
  };

  root.KovaOpticsEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : window);
