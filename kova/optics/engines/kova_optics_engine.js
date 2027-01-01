/**
 * Kova Optics — Deterministic 0 KB 4D Analytic Christensen-Burley SSS & PBR Energy Conservation Engine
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

  const PRESETS = Object.freeze({
    jade_hetian: {
      name: "Hetian Nephrite Jade",
      albedo_rgb: [0.46, 0.72, 0.56],
      mfp_mm: [2.4, 5.8, 3.6],
      ior: 1.61,
      roughness: 0.14,
    },
    human_skin_fitz3: {
      name: "Human Skin (Fitzpatrick III)",
      albedo_rgb: [0.82, 0.54, 0.42],
      mfp_mm: [3.67, 1.37, 0.68],
      ior: 1.40,
      roughness: 0.36,
    },
    beeswax_amber: {
      name: "Natural Amber Beeswax",
      albedo_rgb: [0.88, 0.68, 0.24],
      mfp_mm: [6.4, 3.2, 0.85],
      ior: 1.45,
      roughness: 0.26,
    },
    carrara_marble: {
      name: "Carrara White Marble",
      albedo_rgb: [0.84, 0.83, 0.80],
      mfp_mm: [8.5, 5.6, 4.1],
      ior: 1.49,
      roughness: 0.18,
    },
  });

  function resolveMaterial(cfg) {
    const presetKey = String(cfg.preset || "jade_hetian").toLowerCase();
    const base = PRESETS[presetKey] || PRESETS.jade_hetian;
    const albedo = Array.isArray(cfg.albedo_rgb) && cfg.albedo_rgb.length === 3
      ? cfg.albedo_rgb.map((v) => clamp(Number(v), 0.01, 0.99))
      : base.albedo_rgb;
    const mfp = Array.isArray(cfg.mfp_mm) && cfg.mfp_mm.length === 3
      ? cfg.mfp_mm.map((v) => clamp(Number(v), 0.05, 40.0))
      : base.mfp_mm;
    const ior = clamp(Number(cfg.ior ?? base.ior), 1.01, 3.2);
    const roughness = clamp(Number(cfg.roughness ?? base.roughness), 0.02, 1.0);
    return { preset: presetKey, name: base.name, albedo, mfp, ior, roughness };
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

    // Numerical polar integral verification: int_0^inf 2*pi*r*R_d(r) dr === A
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
    const out = {
      model: "Christensen-Burley 2015 Normalized Analytic Subsurface Diffusion (0 KB LUT)",
      preset: mat.preset,
      material_name: mat.name,
      lut_memory_bytes: 0,
      albedo_rgb: mat.albedo.map((v) => roundTo(v, 4)),
      mean_free_path_mm: mat.mfp.map((v) => roundTo(v, 3)),
      burley_shape_d_mm: dVec.map((v) => roundTo(v, 4)),
      dielectric_f0: roundTo(f0, 5),
      roughness: mat.roughness,
      polar_integral_conservation: {
        target_albedo_rgb: mat.albedo.map((v) => roundTo(v, 4)),
        integrated_energy_rgb: integralCheck,
        max_rel_err_pct: roundTo(
          Math.max(...[0, 1, 2].map((c) => (Math.abs(integralCheck[c] - mat.albedo[c]) / mat.albedo[c]) * 100)),
          3
        ),
      },
      radial_profile: profileSamples,
    };

    if (typeof window !== "undefined") window.__KOVA_OPTICS_LAST_MAT__ = mat;
    return out;
  }

  function ggxDirectionalAlbedoFit(roughness, ndotv) {
    // Analytic fit to GGX single-scattering directional albedo E(mu, alpha)
    const a = clamp(roughness * roughness, 0.002, 1.0);
    const mu = clamp(ndotv, 0.05, 1.0);
    const loss = 0.28 * a * (1 - 0.62 * mu) + 0.09 * a * a;
    return clamp(1 - loss, 0.45, 0.999);
  }

  function checkPbrEnergy(payload) {
    const parsed = safeJsonParse(payload);
    let mats = [];
    if (Array.isArray(parsed)) mats = parsed;
    else if (parsed && Array.isArray(parsed.materials)) mats = parsed.materials;
    else if (parsed && parsed.base_color) mats = [parsed];
    else {
      mats = [
        { name: "Overbright Plaster (Violation)", base_color: [0.97, 0.97, 0.96], metallic: 0.0, roughness: 0.65, ior: 1.52 },
        { name: "Calibrated Jade Dielectric", base_color: [0.46, 0.72, 0.56], metallic: 0.0, roughness: 0.14, ior: 1.61 },
        { name: "Rough Brushed Copper", base_color: [0.95, 0.64, 0.54], metallic: 1.0, roughness: 0.48, ior: 1.5 },
      ];
    }

    const audited = mats.map((m, idx) => {
      const bc = Array.isArray(m.base_color) && m.base_color.length === 3
        ? m.base_color.map((v) => clamp(Number(v), 0, 1))
        : [0.5, 0.5, 0.5];
      const metallic = clamp(Number(m.metallic ?? 0), 0, 1);
      const roughness = clamp(Number(m.roughness ?? 0.4), 0.02, 1);
      const ior = clamp(Number(m.ior ?? 1.5), 1.01, 3.0);
      const f0Dielectric = Math.pow((ior - 1) / (ior + 1), 2);
      const f0Rgb = bc.map((c) => f0Dielectric * (1 - metallic) + c * metallic);
      const diffRgb = bc.map((c) => c * (1 - metallic));
      const sumRgb = [0, 1, 2].map((i) => diffRgb[i] + f0Rgb[i]);
      const maxSum = Math.max(...sumRgb);
      const conserved = maxSum <= 1.0001;

      // Turquin (2019) multiscattering compensation factor at grazing/mid view
      const ess = ggxDirectionalAlbedoFit(roughness, 0.5);
      const multiscatterBoost = f0Rgb.map((f) => roundTo(1 + f * (1 / ess - 1), 4));

      // Physically clamped corrected albedo
      const maxAllowedDiff = Math.max(0.01, 1 - f0Dielectric);
      const correctedBase = metallic < 0.5
        ? bc.map((c) => roundTo(Math.min(c, maxAllowedDiff), 4))
        : bc.map((c) => roundTo(clamp(c, 0.52, 0.98), 4));

      const issues = [];
      if (!conserved) issues.push(`Energy violation: diffuse + F0 reaches ${roundTo(maxSum, 4)} > 1.0.`);
      if (metallic < 0.1 && Math.max(...bc) > 0.85) issues.push("Dielectric linear albedo exceeds 0.85 physical snow ceiling.");
      if (metallic > 0.9 && Math.min(...bc) < 0.45) issues.push("Conductor F0 below 0.45; verify metallic reflectance measurement.");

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

  function exportZeroLutShaders(payload) {
    const cfg = safeJsonParse(payload) || {};
    const mat = resolveMaterial(cfg);
    const dVec = [0, 1, 2].map((c) => roundTo(mat.mfp[c] / burleyScaling(mat.albedo[c]), 5));
    const aVec = mat.albedo.map((v) => roundTo(v, 4));
    const f0 = roundTo(Math.pow((mat.ior - 1) / (mat.ior + 1), 2), 5);

    const ue5Hlsl = [
      `// Kova Optics — Zero-LUT Christensen-Burley Analytic SSS (UE5 Custom Node HLSL)`,
      `// Material: ${mat.name} | LUT RAM: 0 KB`,
      `float3 EvalBurleySSS(float r_mm) {`,
      `  const float3 A = float3(${aVec.join(", ")});`,
      `  const float3 d = float3(${dVec.join(", ")});`,
      `  float r = max(r_mm, 1e-4);`,
      `  float3 num = exp(-r / d) + exp(-r / (3.0 * d));`,
      `  return A * num / (25.132741 * d * r);`,
      `}`,
      `float3 EvalSchlickFresnel(float NoV) {`,
      `  const float3 F0 = float3(${f0}, ${f0}, ${f0});`,
      `  return F0 + (1.0 - F0) * pow(saturate(1.0 - NoV), 5.0);`,
      `}`,
    ].join("\n");

    const unityHlsl = [
      `// Kova Optics — Unity URP/HDRP Analytic SSS Include (0 KB LUT)`,
      `#ifndef KOVA_OPTICS_BURLEY_INCLUDED`,
      `#define KOVA_OPTICS_BURLEY_INCLUDED`,
      `half3 KovaBurleyDiffusion_half(half rMm) {`,
      `  const half3 A = half3(${aVec.join(", ")});`,
      `  const half3 d = half3(${dVec.join(", ")});`,
      `  half r = max(rMm, (half)1e-4);`,
      `  return A * (exp(-r / d) + exp(-r / (3.0h * d))) / (25.132741h * d * r);`,
      `}`,
      `#endif`,
    ].join("\n");

    const blenderOsl = [
      `// Kova Optics — Blender Cycles OSL Analytic Burley SSS Shader`,
      `shader kova_burley_sss(`,
      `  float RadiusMM = 1.0,`,
      `  output color OutRd = color(0.0)`,
      `) {`,
      `  color A = color(${aVec.join(", ")});`,
      `  color d = color(${dVec.join(", ")});`,
      `  float r = max(RadiusMM, 1e-4);`,
      `  OutRd = color(`,
      `    A[0] * (exp(-r / d[0]) + exp(-r / (3.0 * d[0]))) / (25.132741 * d[0] * r),`,
      `    A[1] * (exp(-r / d[1]) + exp(-r / (3.0 * d[1]))) / (25.132741 * d[1] * r),`,
      `    A[2] * (exp(-r / d[2]) + exp(-r / (3.0 * d[2]))) / (25.132741 * d[2] * r)`,
      `  );`,
      `}`,
    ].join("\n");

    const out = {
      material: mat.name,
      lut_bytes: 0,
      dielectric_f0: f0,
      burley_d_mm: dVec,
      ue5_hlsl: ue5Hlsl,
      unity_hlsl: unityHlsl,
      blender_osl: blenderOsl,
    };
    if (typeof window !== "undefined") window.__KOVA_OPTICS_LAST_SHADER__ = out;
    return out;
  }

  function computeFresnelLab(payload) {
    const cfg = safeJsonParse(payload) || {};
    const n1 = clamp(Number(cfg.n1 ?? 1.0), 1.0, 3.5);
    const n2 = clamp(Number(cfg.n2 ?? 1.61), 0.05, 5.0);
    const k2 = clamp(Number(cfg.k2 ?? 0.0), 0.0, 12.0);
    const isConductor = k2 > 1e-5;

    // Exact complex Fresnel reflectance for n1 -> (n2 + i*k2)
    const curve = [];
    let maxSchlickErr = 0;
    const f0Exact = ((n1 - n2) * (n1 - n2) + k2 * k2) / ((n1 + n2) * (n1 + n2) + k2 * k2);

    for (let deg = 0; deg <= 90; deg += 10) {
      const th = (deg * Math.PI) / 180;
      const cosI = Math.cos(th);
      const sinI2 = Math.sin(th) * Math.sin(th);

      // (n2 + i k2)^2 - n1^2 sin^2(th) = a + i b
      const a = n2 * n2 - k2 * k2 - n1 * n1 * sinI2;
      const b = 2 * n2 * k2;
      const mag = Math.hypot(a, b);
      const u = Math.sqrt(Math.max(0, 0.5 * (mag + a)));
      const v = Math.sqrt(Math.max(0, 0.5 * (mag - a)));

      const rsNum = (n1 * cosI - u) * (n1 * cosI - u) + v * v;
      const rsDen = (n1 * cosI + u) * (n1 * cosI + u) + v * v;
      const Rs = clamp(rsNum / Math.max(1e-12, rsDen), 0, 1);

      const p1r = (n2 * n2 - k2 * k2) * cosI;
      const p1i = 2 * n2 * k2 * cosI;
      const p2r = n1 * u;
      const p2i = n1 * v;
      const rpNum = (p1r - p2r) * (p1r - p2r) + (p1i - p2i) * (p1i - p2i);
      const rpDen = (p1r + p2r) * (p1r + p2r) + (p1i + p2i) * (p1i + p2i);
      const Rp = clamp(rpNum / Math.max(1e-12, rpDen), 0, 1);

      const Ravg = 0.5 * (Rs + Rp);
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

  const API = {
    PRESETS,
    computeBurleySss,
    checkPbrEnergy,
    exportZeroLutShaders,
    computeFresnelLab,
  };

  root.KovaOpticsEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser real-time Burley SSS sphere canvas + material presets + HLSL/OSL export
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function renderSssSphere(canvas, mat) {
      const size = 200;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(size, size);
      const dVec = [0, 1, 2].map((c) => mat.mfp[c] / burleyScaling(mat.albedo[c]));
      const f0 = Math.pow((mat.ior - 1) / (mat.ior + 1), 2);
      const lx = 0.52, ly = -0.58, lz = 0.625;
      const rough2 = Math.max(0.015, mat.roughness * mat.roughness);

      for (let y = 0; y < size; y++) {
        const ny = (2 * y) / (size - 1) - 1;
        for (let x = 0; x < size; x++) {
          const nx = (2 * x) / (size - 1) - 1;
          const r2 = nx * nx + ny * ny;
          const idx = (y * size + x) * 4;
          if (r2 > 0.86) {
            img.data[idx] = 17;
            img.data[idx + 1] = 18;
            img.data[idx + 2] = 21;
            img.data[idx + 3] = 255;
            continue;
          }
          const nz = Math.sqrt(Math.max(0, 0.86 - r2)) / Math.sqrt(0.86);
          const N = [nx / Math.sqrt(0.86), ny / Math.sqrt(0.86), nz];
          const ndotl = N[0] * lx + N[1] * ly + N[2] * lz;
          const ndotv = clamp(N[2], 0, 1);

          // Analytic Burley wrap-scattering & back-translucency per RGB channel
          const fres = f0 + (1 - f0) * Math.pow(1 - ndotv, 5);
          const hx = lx, hy = ly, hz = lz + 1;
          const hLen = Math.hypot(hx, hy, hz);
          const ndoth = Math.max(0, (N[0] * hx + N[1] * hy + N[2] * hz) / hLen);
          const denom = ndoth * ndoth * (rough2 * rough2 - 1) + 1;
          const spec = clamp((rough2 * rough2) / (Math.PI * denom * denom) * fres * 0.65, 0, 1.4);

          const thicknessMm = 1.6 + 14.0 * nz;
          for (let c = 0; c < 3; c++) {
            const wrap = clamp(dVec[c] * 0.14, 0.08, 0.72);
            const diffTerm = clamp((ndotl + wrap) / (1 + wrap), 0, 1);
            const trans = Math.exp(-thicknessMm / Math.max(0.4, dVec[c] * 2.2)) * (0.25 + 0.75 * Math.pow(1 - ndotv, 1.6));
            const linear = (1 - fres) * mat.albedo[c] * (0.12 + 0.88 * diffTerm + 0.65 * trans) + spec;
            const srgb = Math.pow(clamp(linear / (1 + linear * 0.28), 0, 1), 1 / 2.2);
            img.data[idx + c] = Math.round(srgb * 255);
          }
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function downloadText(name, txt) {
      const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1200);
    }

    function renderOpticsPanel() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      let box = document.getElementById("kova-optics-panel");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-optics-panel";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:1px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }
      const zh = isZh();
      const mat = window.__KOVA_OPTICS_LAST_MAT__ || resolveMaterial({ preset: "jade_hetian" });
      const presetBtns = [
        { k: "jade_hetian", en: "Jade", zh: "和田玉" },
        { k: "human_skin_fitz3", en: "Skin", zh: "皮肤" },
        { k: "beeswax_amber", en: "Beeswax", zh: "蜂蜡" },
        { k: "carrara_marble", en: "Marble", zh: "大理石" },
      ];
      box.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <strong style="font-size:14.5px;">${zh ? "0 KB Christensen-Burley 次表面散射实时光球与着色器导出" : "0 KB Christensen-Burley Analytic SSS Sphere & Shader Export"}</strong>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${presetBtns.map((p) => `<button type="button" class="btn-secondary ko-preset" data-preset="${p.k}" style="min-height:44px;padding:0 12px;cursor:pointer;">${zh ? p.zh : p.en}</button>`).join("")}
            <button type="button" class="btn-secondary" id="ko-dl-hlsl" style="min-height:44px;padding:0 12px;cursor:pointer;">UE5 HLSL</button>
            <button type="button" class="btn-secondary" id="ko-dl-osl" style="min-height:44px;padding:0 12px;cursor:pointer;">Blender OSL</button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;">
          <canvas id="ko-sss-canvas" style="width:200px;height:200px;border-radius:var(--radius-sm);border:1px solid var(--line);display:block;"></canvas>
          <div style="font-size:13.5px;color:var(--ink-2);line-height:1.7;">
            <div><strong>${mat.name}</strong> · IOR ${mat.ior} · Roughness ${mat.roughness}</div>
            <div>${zh ? "散射平均自由程 (mm)：" : "Mean Free Path (mm): "}R=${mat.mfp[0]}, G=${mat.mfp[1]}, B=${mat.mfp[2]}</div>
            <div>${zh ? "线性反照率：" : "Linear Albedo: "}[${mat.albedo.join(", ")}] · LUT = 0 KB</div>
          </div>
        </div>
      `;
      const cv = document.getElementById("ko-sss-canvas");
      if (cv) renderSssSphere(cv, mat);
      box.querySelectorAll(".ko-preset").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pk = btn.getAttribute("data-preset");
          const payloadEl = document.getElementById("tool-payload");
          const next = { preset: pk, ...PRESETS[pk] };
          if (payloadEl) payloadEl.value = JSON.stringify(next, null, 2);
          computeBurleySss(next);
          renderOpticsPanel();
        });
      });
      document.getElementById("ko-dl-hlsl")?.addEventListener("click", () => {
        const s = exportZeroLutShaders(mat);
        downloadText(`kova_optics_${mat.preset}_ue5.hlsl`, s.ue5_hlsl);
      });
      document.getElementById("ko-dl-osl")?.addEventListener("click", () => {
        const s = exportZeroLutShaders(mat);
        downloadText(`kova_optics_${mat.preset}_cycles.osl`, s.blender_osl);
      });
    }

    function wireOpticsDom() {
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaOpticsWired) {
        runBtn.dataset.kovaOpticsWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderOpticsPanel, 40));
      }
      renderOpticsPanel();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireOpticsDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireOpticsDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
