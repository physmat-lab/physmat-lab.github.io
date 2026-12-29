/* ============================================================================
 * PhysMat Lab — Free Browser PBR Energy-Conservation & Metallic Calibrator
 * 100% Local Canvas Pixel Audit · Zero Upload · Zero External Deps · Zero Regex
 * Checks UE5.9 / Blender 4.x / OpenUSD Albedo sRGB->Linear & Metallic Passivity
 * ============================================================================ */
(function () {
  "use strict";

  var MAX_AUDIT_DIM = 512;

  /* IEC 61966-2-1 exact sRGB -> Linear lookup table (256 entries) */
  var SRGB_TO_LIN = new Float32Array(256);
  for (var idx = 0; idx < 256; idx += 1) {
    var s = idx / 255;
    SRGB_TO_LIN[idx] = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }

  /* Real-World Physical Reference Benchmarks (8 canonical materials) */
  var PHYSICAL_REFS = [
    {
      id: "charcoal",
      zh: "煤 / 炭黑 (Charcoal)",
      en: "Charcoal / Coal",
      srgbRange: "42 – 55",
      srgbMin: 42,
      srgbMax: 55,
      linRange: "0.023 – 0.038",
      ior: "1.70 (F0 6.7%)",
      metal: "0.0",
      swatch: "#323234",
      noteZh: "自然界最暗的非特制吸光绝缘体，不应低于 sRGB 30",
      noteEn: "Darkest common natural dielectric; avoid crushing below sRGB 30",
    },
    {
      id: "asphalt",
      zh: "沥青 (Fresh Asphalt)",
      en: "Fresh Asphalt",
      srgbRange: "45 – 60",
      srgbMin: 45,
      srgbMax: 60,
      linRange: "0.026 – 0.045",
      ior: "1.63 (F0 5.7%)",
      metal: "0.0",
      swatch: "#383a3e",
      noteZh: "风化沥青可升至 sRGB 85–105，粗糙度 0.72–0.92",
      noteEn: "Weathered asphalt rises to sRGB 85–105, roughness 0.72–0.92",
    },
    {
      id: "skin",
      zh: "人皮 (Human Skin)",
      en: "Human Skin (Melanin)",
      srgbRange: "115 – 218",
      srgbMin: 115,
      srgbMax: 218,
      linRange: "0.17 – 0.70",
      ior: "1.40 (F0 2.8%)",
      metal: "0.0",
      swatch: "#d49b7c",
      noteZh: "强次表面散射材质，建议配合 0 KB LUT 4D Analytic SSS",
      noteEn: "Strong subsurface medium; pair with 0 KB LUT 4D Analytic SSS",
    },
    {
      id: "soil",
      zh: "干泥 / 土壤 (Dry Soil)",
      en: "Dry Soil / Mud",
      srgbRange: "85 – 125",
      srgbMin: 85,
      srgbMax: 125,
      linRange: "0.09 – 0.21",
      ior: "1.52 (F0 4.3%)",
      metal: "0.0",
      swatch: "#765d48",
      noteZh: "湿润土壤受内部全反射变暗 35–50%，粗糙度骤降",
      noteEn: "Wet soil darkens 35–50% via internal reflection, lowering roughness",
    },
    {
      id: "snow",
      zh: "新雪 (Fresh Snow)",
      en: "Fresh Snow",
      srgbRange: "224 – 238",
      srgbMin: 224,
      srgbMax: 238,
      linRange: "0.75 – 0.85",
      ior: "1.31 (F0 1.8%)",
      metal: "0.0",
      swatch: "#e5ecf2",
      noteZh: "绝缘体物理反射率天花板，超过 sRGB 240 将引发 Lumen 光爆",
      noteEn: "Dielectric ceiling; exceeding sRGB 240 causes Lumen/GI energy blowup",
    },
    {
      id: "copper",
      zh: "纯铜 (Polished Copper)",
      en: "Copper (Conductor)",
      srgbRange: "250, 208, 192",
      srgbMin: 192,
      srgbMax: 250,
      linRange: "0.955 / 0.638 / 0.538",
      ior: "Conductor (F0 95.5%)",
      metal: "1.0",
      swatch: "#fad0c0",
      noteZh: "金属度必须为 1.0，BaseColor 表示复折射率 F0 反射率",
      noteEn: "Metallic must be 1.0; BaseColor encodes conductor F0 reflectance",
    },
    {
      id: "gold",
      zh: "纯金 (Polished Gold)",
      en: "Gold (Conductor)",
      srgbRange: "255, 226, 155",
      srgbMin: 155,
      srgbMax: 255,
      linRange: "1.000 / 0.766 / 0.336",
      ior: "Conductor (F0 100%)",
      metal: "1.0",
      swatch: "#ffe29b",
      noteZh: "纯金高通道允许达 255 仅当 Metallic >= 0.90（导体特例）",
      noteEn: "High R channel up to 255 is valid only when Metallic >= 0.90",
    },
    {
      id: "titanium",
      zh: "钛合金 (Titanium)",
      en: "Titanium (Ti-6Al-4V)",
      srgbRange: "195, 186, 177",
      srgbMin: 177,
      srgbMax: 195,
      linRange: "0.542 / 0.497 / 0.449",
      ior: "Conductor (F0 54.2%)",
      metal: "1.0",
      swatch: "#c3bab1",
      noteZh: "工业航天高频金属，微暖灰反射率，粗糙度 0.20–0.45",
      noteEn: "Aerospace conductor with warm-grey F0, typical roughness 0.20–0.45",
    },
  ];

  var state = {
    sampleName: "overbright_albedo",
    viewMode: "heatmap",
    overlayAlpha: 0.72,
    selectedRefId: "snow",
    sourceW: 512,
    sourceH: 512,
    auditW: 512,
    auditH: 512,
    albedoImg: null,
    metalImg: null,
    roughImg: null,
    albedoData: null,
    metalData: null,
    roughData: null,
    metrics: null,
    reportMd: "",
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function isEn() {
    return document.documentElement.getAttribute("data-lang") !== "zh";
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function pct(part, total) {
    if (!total) return 0;
    return (part / total) * 100;
  }

  /* Deterministic procedural noise helper (zero external assets) */
  function hash2(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function createCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  /* Smooth multi-octave value noise for photographic studio PBR textures */
  function smoothNoise(x, y) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var u = xf * xf * (3 - 2 * xf);
    var v = yf * yf * (3 - 2 * yf);
    var a = hash2(xi, yi);
    var b = hash2(xi + 1, yi);
    var c = hash2(xi, yi + 1);
    var d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y) {
    return (
      smoothNoise(x, y) * 0.52 +
      smoothNoise(x * 2.03 + 11.7, y * 2.03 + 5.3) * 0.28 +
      smoothNoise(x * 4.11 + 23.1, y * 4.11 + 17.9) * 0.14 +
      smoothNoise(x * 8.27 + 41.3, y * 8.27 + 31.7) * 0.06
    );
  }

  /* 3 Built-in 1-Click Studio PBR Samples (512x512 photographic procedural triplets) */
  function buildDemoPreset(presetId) {
    var sz = 512;
    var cAlb = createCanvas(sz, sz);
    var cMet = createCanvas(sz, sz);
    var cRgh = createCanvas(sz, sz);
    var xAlb = cAlb.getContext("2d");
    var xMet = cMet.getContext("2d");
    var xRgh = cRgh.getContext("2d");
    var iAlb = xAlb.createImageData(sz, sz);
    var iMet = xMet.createImageData(sz, sz);
    var iRgh = xRgh.createImageData(sz, sz);
    var dA = iAlb.data;
    var dM = iMet.data;
    var dR = iRgh.data;

    for (var y = 0; y < sz; y += 1) {
      for (var x = 0; x < sz; x += 1) {
        var u = x / sz;
        var v = y / sz;
        var o = (y * sz + x) * 4;
        var microBrush = smoothNoise(u * 6.0, v * 140.0) * 0.65 + smoothNoise(u * 28.0, v * 280.0) * 0.35;
        var grain = hash2(x, y);
        var f1 = fbm(u * 5.0, v * 5.0);
        var f2 = fbm(u * 10.0 + f1 * 2.4, v * 10.0 - f1 * 1.9);

        if (presetId === "calibrated_metal") {
          /* Physically valid CNC-machined anodized titanium & champagne-copper architectural plate */
          var bevel = Math.abs(v - 0.5) < 0.008 || Math.abs(u - 0.5) < 0.008;
          var isCopperInlay = v > 0.42 && v < 0.58 && !bevel;
          if (bevel) {
            var gVal = Math.round(52 + f1 * 12 + grain * 4);
            dA[o] = gVal; dA[o + 1] = gVal; dA[o + 2] = gVal + 3;
            dM[o] = dM[o + 1] = dM[o + 2] = 0;
            var rS = Math.round(182 + f2 * 22);
            dR[o] = dR[o + 1] = dR[o + 2] = rS;
          } else if (isCopperInlay) {
            var kC = (microBrush - 0.5) * 16 + (f1 - 0.5) * 10;
            dA[o] = clamp(Math.round(234 + kC), 214, 246);
            dA[o + 1] = clamp(Math.round(198 + kC * 0.85), 178, 214);
            dA[o + 2] = clamp(Math.round(176 + kC * 0.72), 160, 194);
            dM[o] = dM[o + 1] = dM[o + 2] = 255;
            var rC = clamp(Math.round(60 + microBrush * 34 + grain * 8), 46, 112);
            dR[o] = dR[o + 1] = dR[o + 2] = rC;
          } else {
            var kT = (microBrush - 0.5) * 18 + (f1 - 0.5) * 12;
            dA[o] = clamp(Math.round(196 + kT), 176, 212);
            dA[o + 1] = clamp(Math.round(188 + kT), 169, 204);
            dA[o + 2] = clamp(Math.round(180 + kT), 162, 198);
            dM[o] = dM[o + 1] = dM[o + 2] = 255;
            var rT = clamp(Math.round(74 + microBrush * 40 + grain * 10), 54, 134);
            dR[o] = dR[o + 1] = dR[o + 2] = rT;
          }
        } else if (presetId === "overbright_albedo") {
          /* Architectural Carrara marble & uncalibrated studio glaze: natural mineral veining with clipped >240 dielectric highlights + deep <30 basalt fissures */
          var veinPhase = Math.sin((u * 4.2 + v * 2.1 + f1 * 2.6 + f2 * 0.9) * Math.PI);
          var veinSharp = Math.pow(Math.abs(veinPhase), 0.35);
          var fissure = veinSharp < 0.30;
          var blownGlaze = !fissure && (f1 * 0.55 + veinSharp * 0.45) > 0.72;
          if (fissure) {
            /* Crushed basalt mineral fissure (<30 sRGB) */
            var blk = clamp(Math.round(14 + veinSharp * 32 + grain * 5), 10, 27);
            dA[o] = blk; dA[o + 1] = blk + 1; dA[o + 2] = blk + 3;
            dM[o] = dM[o + 1] = dM[o + 2] = 0;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(175 + f2 * 45), 150, 225);
          } else if (blownGlaze) {
            /* Uncalibrated over-bright white porcelain / snow highlight (>240 sRGB dielectric violation) */
            var hi = clamp(Math.round(243 + f2 * 12 + grain * 3), 241, 255);
            dA[o] = hi; dA[o + 1] = clamp(hi - 1, 241, 255); dA[o + 2] = clamp(hi - 2, 240, 255);
            dM[o] = dM[o + 1] = dM[o + 2] = 0;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(78 + f1 * 48), 58, 145);
          } else {
            /* Physically valid warm alabaster stone (sRGB 196..234) */
            var base = clamp(Math.round(196 + veinSharp * 28 + (f2 - 0.5) * 16), 178, 234);
            dA[o] = base; dA[o + 1] = base - 2; dA[o + 2] = base - 5;
            dM[o] = dM[o + 1] = dM[o + 2] = 0;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(108 + f2 * 52), 84, 178);
          }
        } else {
          /* metallic_leak: Woven architectural carbon-titanium composite with erroneous semi-metallic mask transition (0.15 - 0.85) */
          var weaveCell = ((Math.floor(x / 6) + Math.floor(y / 6)) & 1) === 0;
          var weaveFiber = weaveCell ? Math.sin((x % 6) * 0.52) : Math.sin((y % 6) * 0.52);
          var diag = u * 0.65 + v * 0.35 + (f1 - 0.5) * 0.28;
          if (diag > 0.36 && diag < 0.66) {
            /* Non-physical feathered metallic mask gradient (0.15..0.85) */
            var tGrad = (diag - 0.36) / 0.30;
            var mGrey = clamp(Math.round(44 + tGrad * 170 + (f2 - 0.5) * 20), 34, 224);
            dM[o] = dM[o + 1] = dM[o + 2] = mGrey;
            var cMid = clamp(Math.round(126 + weaveFiber * 24 + f2 * 22), 96, 178);
            dA[o] = cMid; dA[o + 1] = cMid + 2; dA[o + 2] = cMid + 6;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(88 + f1 * 38), 64, 140);
          } else if (diag >= 0.66) {
            /* Clean brushed titanium conductor */
            dM[o] = dM[o + 1] = dM[o + 2] = 255;
            var tVal = clamp(Math.round(190 + (microBrush - 0.5) * 18), 174, 206);
            dA[o] = tVal; dA[o + 1] = tVal - 4; dA[o + 2] = tVal - 8;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(68 + microBrush * 30), 52, 114);
          } else {
            /* Matte carbon dielectric weave */
            dM[o] = dM[o + 1] = dM[o + 2] = 0;
            var cDark = clamp(Math.round(46 + weaveFiber * 18 + f2 * 14), 34, 78);
            dA[o] = cDark; dA[o + 1] = cDark + 1; dA[o + 2] = cDark + 3;
            dR[o] = dR[o + 1] = dR[o + 2] = clamp(Math.round(142 + weaveFiber * 22), 118, 186);
          }
        }
        dA[o + 3] = 255;
        dM[o + 3] = 255;
        dR[o + 3] = 255;
      }
    }
    xAlb.putImageData(iAlb, 0, 0);
    xMet.putImageData(iMet, 0, 0);
    xRgh.putImageData(iRgh, 0, 0);
    return {
      albedo: cAlb,
      metallic: cMet,
      roughness: cRgh,
      label:
        presetId === "calibrated_metal"
          ? "sample_calibrated_titanium_copper"
          : presetId === "overbright_albedo"
            ? "sample_carrara_marble_overbright"
            : "sample_carbon_titanium_metallic_leak",
      refId:
        presetId === "calibrated_metal"
          ? "titanium"
          : presetId === "overbright_albedo"
            ? "snow"
            : "asphalt",
    };
  }

  function rasterizeToSize(source, w, h, fillVal) {
    var cv = createCanvas(w, h);
    var ctx = cv.getContext("2d", { willReadFrequently: true });
    if (source) {
      ctx.drawImage(source, 0, 0, w, h);
    } else {
      var fv = typeof fillVal === "number" ? fillVal : 0;
      ctx.fillStyle = "rgb(" + fv + "," + fv + "," + fv + ")";
      ctx.fillRect(0, 0, w, h);
    }
    return ctx.getImageData(0, 0, w, h).data;
  }

  function updateSlotThumbs() {
    var pairs = [
      ["cal-thumb-albedo", state.albedoImg],
      ["cal-thumb-metal", state.metalImg],
      ["cal-thumb-rough", state.roughImg],
    ];
    for (var i = 0; i < pairs.length; i += 1) {
      var cv = byId(pairs[i][0]);
      var src = pairs[i][1];
      if (!cv) continue;
      var ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (src) {
        ctx.drawImage(src, 0, 0, cv.width, cv.height);
      } else {
        ctx.fillStyle = "#111319";
        ctx.fillRect(0, 0, cv.width, cv.height);
      }
    }
  }

  /* Core Pixel-Level Physical Audit Engine (100% Local Canvas) */
  function runPhysicalAudit() {
    if (!state.albedoImg) return;
    var sw = state.albedoImg.naturalWidth || state.albedoImg.width || 512;
    var sh = state.albedoImg.naturalHeight || state.albedoImg.height || 512;
    state.sourceW = sw;
    state.sourceH = sh;
    var scale = Math.min(1, MAX_AUDIT_DIM / Math.max(sw, sh));
    var aw = Math.max(32, Math.round(sw * scale));
    var ah = Math.max(32, Math.round(sh * scale));
    state.auditW = aw;
    state.auditH = ah;

    var alb = rasterizeToSize(state.albedoImg, aw, ah, 128);
    var met = rasterizeToSize(state.metalImg, aw, ah, 0);
    var rgh = rasterizeToSize(state.roughImg, aw, ah, 128);
    state.albedoData = alb;
    state.metalData = met;
    state.roughData = rgh;

    var total = aw * ah;
    var overBrightCount = 0;
    var crushedBlackCount = 0;
    var metalLeakCount = 0;
    var extremeRoughCount = 0;
    var pureMetalCount = 0;
    var pureDielectricCount = 0;

    var sumSrgbLum = 0;
    var sumLinLum = 0;
    var sumRough = 0;
    var sumMetal = 0;
    var maxSrgb = 0;
    var minSrgb = 255;

    var histLum = new Uint32Array(256);

    for (var p = 0; p < total; p += 1) {
      var o = p * 4;
      var r = alb[o];
      var g = alb[o + 1];
      var b = alb[o + 2];
      var maxCh = r > g ? (r > b ? r : b) : g > b ? g : b;
      var minCh = r < g ? (r < b ? r : b) : g < b ? g : b;
      var lumSrgb = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
      var linR = SRGB_TO_LIN[r];
      var linG = SRGB_TO_LIN[g];
      var linB = SRGB_TO_LIN[b];
      var lumLin = 0.2126 * linR + 0.7152 * linG + 0.0722 * linB;

      var mVal = met[o] / 255;
      var rVal = rgh[o] / 255;

      histLum[clamp(lumSrgb, 0, 255)] += 1;
      sumSrgbLum += lumSrgb;
      sumLinLum += lumLin;
      sumRough += rVal;
      sumMetal += mVal;
      if (maxCh > maxSrgb) maxSrgb = maxCh;
      if (minCh < minSrgb) minSrgb = minCh;

      /* Energy conservation: non-metal sRGB > 240 violates dielectric energy limit */
      var isConductor = mVal >= 0.9;
      if (!isConductor && (lumSrgb > 240 || maxCh > 240)) {
        overBrightCount += 1;
      }
      /* Crushed black: sRGB < 30 absorbs light below real charcoal/asphalt */
      if (lumSrgb < 30) {
        crushedBlackCount += 1;
      }
      /* Non-physical semi-metallic leak: Metallic in [0.10, 0.90] */
      if (mVal >= 0.1 && mVal <= 0.9) {
        metalLeakCount += 1;
      } else if (mVal > 0.9) {
        pureMetalCount += 1;
      } else {
        pureDielectricCount += 1;
      }
      /* Roughness extreme guard (zero mirror division or dead 1.0) */
      if (state.roughImg && (rVal < 0.02 || rVal > 0.98)) {
        extremeRoughCount += 1;
      }
    }

    var overPct = pct(overBrightCount, total);
    var blackPct = pct(crushedBlackCount, total);
    var leakPct = pct(metalLeakCount, total);
    var roughExtPct = pct(extremeRoughCount, total);

    /* Transparent Physical Compliance Score (0-100) */
    var penOver = Math.min(48, overPct * 1.45 + (overPct > 0.5 ? 6 : 0));
    var penBlack = Math.min(28, blackPct * 1.15 + (blackPct > 1.0 ? 4 : 0));
    var penLeak = Math.min(45, leakPct * 1.35 + (leakPct > 1.0 ? 5 : 0));
    var penRough = Math.min(10, roughExtPct * 0.4);
    var score = Math.round(clamp(100 - penOver - penBlack - penLeak - penRough, 0, 100));

    var grade = "A";
    var statusEn = "PASS · Physically Calibrated";
    var statusZh = "通过 · 符合物理能量守恒";
    if (score < 60) {
      grade = "F";
      statusEn = "FAIL · Energy / Metallic Violation";
      statusZh = "告警 · 严重能量守恒或漏电违背";
    } else if (score < 80) {
      grade = "C";
      statusEn = "WARN · Calibration Recommended";
      statusZh = "警告 · 建议校准后再入引擎";
    } else if (score < 92) {
      grade = "B";
      statusEn = "GOOD · Minor Outlier Pixels";
      statusZh = "良好 · 仅含少量边缘异常像素";
    }

    state.metrics = {
      total: total,
      score: score,
      grade: grade,
      statusEn: statusEn,
      statusZh: statusZh,
      overBrightCount: overBrightCount,
      overPct: overPct,
      crushedBlackCount: crushedBlackCount,
      blackPct: blackPct,
      metalLeakCount: metalLeakCount,
      leakPct: leakPct,
      pureMetalPct: pct(pureMetalCount, total),
      pureDielectricPct: pct(pureDielectricCount, total),
      extremeRoughPct: roughExtPct,
      meanSrgb: sumSrgbLum / total,
      meanLin: sumLinLum / total,
      meanRough: sumRough / total,
      meanMetal: sumMetal / total,
      minSrgb: minSrgb,
      maxSrgb: maxSrgb,
      histLum: histLum,
    };

    updateSlotThumbs();
    renderMainViewport();
    renderHistogram();
    renderMetricsPanel();
    renderReferenceTable();
    buildMarkdownReport();
  }

  /* Render Main Canvas Viewport (Heatmap Overlay / Raw / sRGB->Linear / Metallic / Roughness) */
  function renderMainViewport() {
    var cv = byId("cal-main-canvas");
    if (!cv || !state.albedoData) return;
    var w = state.auditW;
    var h = state.auditH;
    cv.width = w;
    cv.height = h;
    var ctx = cv.getContext("2d");
    var outImg = ctx.createImageData(w, h);
    var dst = outImg.data;
    var alb = state.albedoData;
    var met = state.metalData;
    var rgh = state.roughData;
    var mode = state.viewMode;
    var alpha = state.overlayAlpha;
    var total = w * h;

    for (var p = 0; p < total; p += 1) {
      var o = p * 4;
      var r = alb[o];
      var g = alb[o + 1];
      var b = alb[o + 2];
      var mByte = met[o];
      var rByte = rgh[o];

      if (mode === "raw") {
        dst[o] = r; dst[o + 1] = g; dst[o + 2] = b; dst[o + 3] = 255;
      } else if (mode === "linear") {
        /* Exact sRGB -> Linear display preview */
        dst[o] = Math.round(SRGB_TO_LIN[r] * 255);
        dst[o + 1] = Math.round(SRGB_TO_LIN[g] * 255);
        dst[o + 2] = Math.round(SRGB_TO_LIN[b] * 255);
        dst[o + 3] = 255;
      } else if (mode === "metallic") {
        var mF = mByte / 255;
        if (mF >= 0.1 && mF <= 0.9) {
          dst[o] = Math.round(mByte * 0.4 + 192 * 0.6);
          dst[o + 1] = Math.round(mByte * 0.3 + 80 * 0.3);
          dst[o + 2] = Math.round(mByte * 0.4 + 252 * 0.6);
        } else {
          dst[o] = mByte; dst[o + 1] = mByte; dst[o + 2] = mByte;
        }
        dst[o + 3] = 255;
      } else if (mode === "roughness") {
        dst[o] = rByte; dst[o + 1] = rByte; dst[o + 2] = rByte; dst[o + 3] = 255;
      } else {
        /* Heatmap Overlay: Red (>240 dielectric), Blue (<30 crushed black), Purple (0.1-0.9 metallic leak) */
        var maxCh = r > g ? (r > b ? r : b) : g > b ? g : b;
        var lum = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
        var mVal = mByte / 255;
        var isLeak = mVal >= 0.1 && mVal <= 0.9;
        var isOver = mVal < 0.9 && (lum > 240 || maxCh > 240);
        var isBlack = lum < 30;

        /* Desaturate healthy pixels slightly so violation colors pop unmistakably */
        var baseR = Math.round(r * 0.72 + lum * 0.28);
        var baseG = Math.round(g * 0.72 + lum * 0.28);
        var baseB = Math.round(b * 0.72 + lum * 0.28);

        if (isLeak) {
          dst[o] = Math.round(baseR * (1 - alpha) + 192 * alpha);
          dst[o + 1] = Math.round(baseG * (1 - alpha) + 132 * alpha);
          dst[o + 2] = Math.round(baseB * (1 - alpha) + 252 * alpha);
        } else if (isOver) {
          dst[o] = Math.round(baseR * (1 - alpha) + 239 * alpha);
          dst[o + 1] = Math.round(baseG * (1 - alpha) + 68 * alpha);
          dst[o + 2] = Math.round(baseB * (1 - alpha) + 68 * alpha);
        } else if (isBlack) {
          dst[o] = Math.round(baseR * (1 - alpha) + 56 * alpha);
          dst[o + 1] = Math.round(baseG * (1 - alpha) + 189 * alpha);
          dst[o + 2] = Math.round(baseB * (1 - alpha) + 248 * alpha);
        } else {
          dst[o] = baseR;
          dst[o + 1] = baseG;
          dst[o + 2] = baseB;
        }
        dst[o + 3] = 255;
      }
    }
    ctx.putImageData(outImg, 0, 0);
  }

  /* Render 256-bin Luminance Histogram with Danger Zones (<30 Blue, >240 Red) */
  function renderHistogram() {
    var cv = byId("cal-hist-canvas");
    var m = state.metrics;
    if (!cv || !m) return;
    var w = cv.width;
    var h = cv.height;
    var ctx = cv.getContext("2d");
    var isIvory = document.documentElement.getAttribute("data-theme") === "ivory";

    ctx.fillStyle = isIvory ? "#f4f3ee" : "#07080c";
    ctx.fillRect(0, 0, w, h);

    /* Shaded warning zones */
    var x30 = (30 / 255) * w;
    var x240 = (240 / 255) * w;
    ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
    ctx.fillRect(0, 0, x30, h);
    ctx.fillStyle = "rgba(239, 68, 68, 0.16)";
    ctx.fillRect(x240, 0, w - x240, h);

    /* Threshold vertical markers */
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.beginPath(); ctx.moveTo(x30, 0); ctx.lineTo(x30, h); ctx.stroke();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.75)";
    ctx.beginPath(); ctx.moveTo(x240, 0); ctx.lineTo(x240, h); ctx.stroke();

    var maxBin = 1;
    for (var i = 0; i < 256; i += 1) {
      if (m.histLum[i] > maxBin) maxBin = m.histLum[i];
    }
    var logMax = Math.log(1 + maxBin);
    var barW = w / 256;

    for (var b = 0; b < 256; b += 1) {
      var cnt = m.histLum[b];
      if (!cnt) continue;
      var normH = (Math.log(1 + cnt) / logMax) * (h - 22);
      if (b < 30) {
        ctx.fillStyle = "#38bdf8";
      } else if (b > 240) {
        ctx.fillStyle = "#ef4444";
      } else {
        ctx.fillStyle = isIvory ? "#0f766e" : "#5eead4";
      }
      ctx.fillRect(b * barW, h - 16 - normH, Math.max(1.2, barW), normH);
    }

    /* Mean sRGB marker */
    var meanX = (m.meanSrgb / 255) * w;
    ctx.strokeStyle = "#e5c185";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(meanX, 2); ctx.lineTo(meanX, h - 16); ctx.stroke();
    ctx.lineWidth = 1;

    /* Axis labels */
    ctx.fillStyle = isIvory ? "#52525b" : "#9ca3af";
    ctx.font = "10px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("0", 4, h - 4);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("<30", Math.max(20, x30 - 14), h - 4);
    ctx.fillStyle = isIvory ? "#52525b" : "#9ca3af";
    ctx.fillText("128 (mid)", w * 0.46, h - 4);
    ctx.fillStyle = "#ef4444";
    ctx.fillText(">240", x240 - 24, h - 4);
  }

  function renderMetricsPanel() {
    var m = state.metrics;
    if (!m) return;
    var en = isEn();

    var scoreEl = byId("cal-score-val");
    var gradeEl = byId("cal-score-grade");
    var badgeEl = byId("cal-status-pill");
    if (scoreEl) scoreEl.textContent = String(m.score);
    if (gradeEl) gradeEl.textContent = m.grade;
    if (badgeEl) {
      badgeEl.textContent = en ? m.statusEn : m.statusZh;
      badgeEl.className = "pill " + (m.score >= 85 ? "pill-cyan" : m.score >= 60 ? "pill-gold" : "cal-pill-danger");
    }

    var setTxt = function (id, val) {
      var el = byId(id);
      if (el) el.textContent = val;
    };
    setTxt("cal-stat-over", m.overPct.toFixed(2) + "%");
    setTxt("cal-stat-over-px", m.overBrightCount.toLocaleString() + " px");
    setTxt("cal-stat-black", m.blackPct.toFixed(2) + "%");
    setTxt("cal-stat-black-px", m.crushedBlackCount.toLocaleString() + " px");
    setTxt("cal-stat-leak", m.leakPct.toFixed(2) + "%");
    setTxt("cal-stat-leak-px", m.metalLeakCount.toLocaleString() + " px");
    setTxt("cal-stat-mean-srgb", m.meanSrgb.toFixed(1) + " / 255");
    setTxt("cal-stat-mean-lin", m.meanLin.toFixed(3));
    setTxt("cal-stat-res", state.sourceW + "x" + state.sourceH + " (" + state.sampleName + ")");
    setTxt("cal-stat-metal-split", m.pureMetalPct.toFixed(1) + "% M / " + m.pureDielectricPct.toFixed(1) + "% D");

    var barOver = byId("cal-bar-over");
    var barBlack = byId("cal-bar-black");
    var barLeak = byId("cal-bar-leak");
    if (barOver) barOver.style.width = Math.min(100, m.overPct).toFixed(1) + "%";
    if (barBlack) barBlack.style.width = Math.min(100, m.blackPct).toFixed(1) + "%";
    if (barLeak) barLeak.style.width = Math.min(100, m.leakPct).toFixed(1) + "%";
  }

  function renderReferenceTable() {
    var tbody = byId("cal-ref-tbody");
    var m = state.metrics;
    if (!tbody) return;
    var en = isEn();
    var curSrgb = m ? m.meanSrgb : -1;

    tbody.innerHTML = PHYSICAL_REFS.map(function (ref) {
      var isSel = state.selectedRefId === ref.id;
      var deltaStr = "—";
      var matchCls = "mono";
      if (curSrgb >= 0) {
        if (curSrgb >= ref.srgbMin && curSrgb <= ref.srgbMax) {
          deltaStr = en ? "IN RANGE" : "区间吻合";
          matchCls = "mono cal-ok-txt";
        } else if (curSrgb > ref.srgbMax) {
          deltaStr = "+" + (curSrgb - ref.srgbMax).toFixed(0) + " sRGB";
          matchCls = "mono cal-warn-txt";
        } else {
          deltaStr = "-" + (ref.srgbMin - curSrgb).toFixed(0) + " sRGB";
          matchCls = "mono cal-info-txt";
        }
      }
      return (
        "<tr class='" + (isSel ? "cal-ref-active" : "") + "' data-ref-id='" + ref.id + "' style='cursor:pointer'>" +
        "<td><span class='cal-swatch' style='background:" + ref.swatch + "'></span><strong>" + (en ? ref.en : ref.zh) + "</strong></td>" +
        "<td class='mono'>" + ref.srgbRange + "</td>" +
        "<td class='mono'>" + ref.linRange + "</td>" +
        "<td class='mono'>" + ref.ior + "</td>" +
        "<td class='mono'>" + ref.metal + "</td>" +
        "<td class='" + matchCls + "'>" + deltaStr + "</td>" +
        "<td style='font-size:.76rem;color:var(--muted)'>" + (en ? ref.noteEn : ref.noteZh) + "</td>" +
        "</tr>"
      );
    }).join("");

    tbody.querySelectorAll("tr[data-ref-id]").forEach(function (tr) {
      tr.addEventListener("click", function () {
        state.selectedRefId = tr.getAttribute("data-ref-id") || "snow";
        renderReferenceTable();
        buildMarkdownReport();
      });
    });
  }

  function buildMarkdownReport() {
    var m = state.metrics;
    if (!m) return;
    var ref = PHYSICAL_REFS[0];
    for (var i = 0; i < PHYSICAL_REFS.length; i += 1) {
      if (PHYSICAL_REFS[i].id === state.selectedRefId) {
        ref = PHYSICAL_REFS[i];
        break;
      }
    }
    var fixes = [];
    if (m.overPct > 0.5) {
      fixes.push("- **Energy Conservation (UE5 Lumen / Cycles)**: Clamp dielectric BaseColor below sRGB 240 (Linear 0.871). In Blender, add a `RGB Curves` or `Map Range` (Max 0.85 Linear); in UE5, clamp Albedo before BaseColor input.");
    }
    if (m.blackPct > 1.0) {
      fixes.push("- **Crushed Blacks (<30 sRGB)**: Lift lowest dielectric albedo floor to sRGB 38-50 (Linear 0.02-0.03) so GI bounces remain physically plausible.");
    }
    if (m.leakPct > 1.0) {
      fixes.push("- **Semi-Metallic Leak (0.10-0.90)**: Binarize the Metallic map toward `0.0` (dielectric) or `1.0` (conductor). Keep transitions razor-sharp (<2 px anti-aliasing band) and avoid painting rust/dust as mid-grey metallic.");
    }
    if (fixes.length === 0) {
      fixes.push("- **All Checks Passed**: Albedo energy envelope and Metallic binary separation are ready for UE5.9, Blender 4.x Cycles, Unity HDRP, and OpenUSD.");
    }

    var lines = [
      "# PBR Physical Compliance Audit Report",
      "",
      "- **Asset**: `" + state.sampleName + "` (" + state.sourceW + "x" + state.sourceH + " audited locally at " + state.auditW + "x" + state.auditH + ")",
      "- **Compliance Score**: **" + m.score + " / 100** (Grade **" + m.grade + "** — " + m.statusEn + ")",
      "- **Selected Physical Benchmark**: " + ref.en + " (sRGB `" + ref.srgbRange + "`, Linear `" + ref.linRange + "`, IOR `" + ref.ior + "`)",
      "",
      "## Quantitative Pixel Audit (IEC 61966-2-1 sRGB -> Linear)",
      "",
      "| Metric | Value | Pixels | Physical Threshold |",
      "|---|---:|---:|---|",
      "| Over-Bright Dielectric (>240 sRGB) | **" + m.overPct.toFixed(2) + "%** | " + m.overBrightCount + " | <= 0.50% (Red Heatmap) |",
      "| Crushed Black (<30 sRGB) | **" + m.blackPct.toFixed(2) + "%** | " + m.crushedBlackCount + " | <= 1.00% (Blue Heatmap) |",
      "| Semi-Metallic Leak (0.10-0.90) | **" + m.leakPct.toFixed(2) + "%** | " + m.metalLeakCount + " | <= 1.00% (Purple Heatmap) |",
      "| Mean Luminance (sRGB / Linear) | `" + m.meanSrgb.toFixed(1) + "` / `" + m.meanLin.toFixed(3) + "` | " + m.total + " | Reference-dependent |",
      "| Metallic Distribution | " + m.pureMetalPct.toFixed(1) + "% Metal / " + m.pureDielectricPct.toFixed(1) + "% Dielectric | " + m.total + " | Binary 0.0 / 1.0 |",
      "",
      "## Recommended Fixes (UE5 / Blender / OpenUSD)",
      "",
      fixes.join("\n"),
      "",
      "> Audited 100% locally in-browser with **PhysMat Lab Free PBR Calibrator**: https://physmatlab.com/calibrator.html",
    ];
    state.reportMd = lines.join("\n");
    var ta = byId("cal-md-out");
    if (ta) ta.value = state.reportMd;
  }

  function loadDemoPreset(presetId) {
    var bundle = buildDemoPreset(presetId);
    state.sampleName = bundle.label;
    state.selectedRefId = bundle.refId;
    state.albedoImg = bundle.albedo;
    state.metalImg = bundle.metallic;
    state.roughImg = bundle.roughness;
    document.querySelectorAll("[data-cal-preset]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-cal-preset") === presetId);
    });
    runPhysicalAudit();
  }

  function loadUploadedFile(slot, file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () {
      if (slot === "albedo") {
        state.albedoImg = im;
        state.sampleName = file.name || "uploaded_albedo";
      } else if (slot === "metallic") {
        state.metalImg = im;
      } else if (slot === "roughness") {
        state.roughImg = im;
      }
      document.querySelectorAll("[data-cal-preset]").forEach(function (btn) {
        btn.classList.remove("is-active");
      });
      runPhysicalAudit();
      URL.revokeObjectURL(url);
      if (window.WishCommerceOS && window.WishCommerceOS.trackEvent) {
        window.WishCommerceOS.trackEvent("calibrator_upload", { slot: slot });
      }
    };
    im.src = url;
  }

  /* CRC32 + Minimal Store-ZIP for 3x 1K Free Calibrated Material Pack (Zero Server Load) */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var i = 0; i < 256; i += 1) {
      var c = i;
      for (var k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32Bytes(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function packStoreZip(entries) {
    var enc = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;
    for (var i = 0; i < entries.length; i += 1) {
      var nameBytes = enc.encode(entries[i].name);
      var data = entries[i].data instanceof Uint8Array ? entries[i].data : enc.encode(String(entries[i].data || ""));
      var crc = crc32Bytes(data);
      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);
      offset += lh.length + data.length;
    }
    var cdSize = 0;
    for (var j = 0; j < centralParts.length; j += 1) cdSize += centralParts[j].length;
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(localParts.concat(centralParts, [eocd]), { type: "application/zip" });
  }

  function canvasPngUint8(cv) {
    return new Promise(function (resolve) {
      cv.toBlob(function (blob) {
        if (!blob) { resolve(new Uint8Array(0)); return; }
        blob.arrayBuffer().then(function (ab) { resolve(new Uint8Array(ab)); });
      }, "image/png");
    });
  }

  async function downloadThreeCalibrated1KKit() {
    var btn = byId("cal-dl-3kit");
    var stat = byId("cal-dl-3kit-stat");
    var emailInput = byId("cal-lead-email");
    var en = isEn();
    var OPT = window.WishOpticsCore;
    if (!OPT) return;
    if (btn) btn.disabled = true;
    var leadEmail = emailInput ? String(emailInput.value || "").trim() : "";
    if (leadEmail && leadEmail.indexOf("@") > 0 && leadEmail.indexOf(".") > leadEmail.indexOf("@")) {
      try {
        var qs = new URLSearchParams(window.location.search || "");
        fetch("https://api.physmatlab.com/v1/leads/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: leadEmail,
            source: "calibrator_3x_1k_kit",
            utm_source: qs.get("utm_source") || "direct",
            utm_campaign: qs.get("utm_campaign") || "calibrator_lead_magnet",
          }),
        }).catch(function () {});
      } catch (_e) {}
    }
    if (stat) stat.textContent = en ? "Synthesizing 3 calibrated 1K (1024x1024) PBR+SSS sets locally…" : "正在浏览器本地生成 3 套 1K (1024x1024) 实测校准材质包…";

    try {
      var sets = [
        { key: "jade", dir: "01_Calibrated_Imperial_Jade_1K", ior: 1.66, linearRange: "0.08-0.46" },
        { key: "marble", dir: "02_Calibrated_Carrara_Marble_1K", ior: 1.49, linearRange: "0.42-0.78" },
        { key: "amber", dir: "03_Calibrated_Baltic_Amber_1K", ior: 1.54, linearRange: "0.14-0.62" },
      ];
      var entries = [];
      for (var i = 0; i < sets.length; i += 1) {
        var s = sets[i];
        if (stat) {
          stat.textContent = en
            ? ("Packing " + (i + 1) + "/3: " + s.dir + " (1024x1024)…")
            : ("正在打包第 " + (i + 1) + "/3 套：" + s.dir + " (1024x1024)…");
        }
        var srcCanvas = OPT.createSampleMaterialCanvas(s.key);
        var maps = OPT.extractFiveChannels(srcCanvas, 1024);
        entries.push({ name: s.dir + "/albedo_1024_srgb.png", data: await canvasPngUint8(maps.albedoCanvas) });
        entries.push({ name: s.dir + "/normal_1024_linear.png", data: await canvasPngUint8(maps.nrmThkCanvas) });
        entries.push({ name: s.dir + "/roughness_1024_linear.png", data: await canvasPngUint8(maps.roughCanvas) });
        entries.push({ name: s.dir + "/metallic_1024_linear.png", data: await canvasPngUint8(maps.metalCanvas) });
        entries.push({ name: s.dir + "/sss_thickness_1024_linear.png", data: await canvasPngUint8(maps.sssCanvas) });
      }
      entries.push({
        name: "PHYSMAT_3X_CALIBRATION_README.md",
        data: [
          "# PhysMat Lab — 3x Calibrated 1K PBR+SSS Reference Material Kit (Free)",
          "",
          "Included 1024x1024 energy-conservation-verified sets (0 pixels >240 sRGB, binary Metallic):",
          "1. `01_Calibrated_Imperial_Jade_1K` (IOR 1.66)",
          "2. `02_Calibrated_Carrara_Marble_1K` (IOR 1.49)",
          "3. `03_Calibrated_Baltic_Amber_1K` (IOR 1.54)",
          "",
          "Need True 4K (4096x4096) Unreal ORM + Unity MaskMap + 5-Engine 0 KB LUT 4D Analytic SSS?",
          "Upgrade at https://physmatlab.com/pricing.html or test online at https://physmatlab.com/calibrator.html",
        ].join("\n"),
      });

      var zipBlob = packStoreZip(entries);
      var a = document.createElement("a");
      a.href = URL.createObjectURL(zipBlob);
      a.download = "PhysMat_3x_1K_Calibrated_Materials_Kit.zip";
      a.click();
      if (stat) {
        stat.textContent = en
          ? ("Downloaded PhysMat_3x_1K_Calibrated_Materials_Kit.zip (" + Math.max(1, Math.round(zipBlob.size / 1024)) + " KB · 15 PNG maps)")
          : ("已下载 PhysMat_3x_1K_Calibrated_Materials_Kit.zip（" + Math.max(1, Math.round(zipBlob.size / 1024)) + " KB · 15 张 1K 贴图）");
      }
      if (window.WishCommerceOS && window.WishCommerceOS.trackEvent) {
        window.WishCommerceOS.trackEvent("calibrator_download_3x_1k", { size_kb: Math.round(zipBlob.size / 1024) });
      }
    } catch (err) {
      if (stat) stat.textContent = "Pack error: " + String(err && err.message ? err.message : err);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function wireDropZone(zoneId, inputId, slot) {
    var zone = byId(zoneId);
    var inp = byId(inputId);
    if (inp) {
      inp.addEventListener("change", function () {
        if (inp.files && inp.files[0]) loadUploadedFile(slot, inp.files[0]);
      });
    }
    if (!zone) return;
    zone.addEventListener("dragover", function (ev) {
      ev.preventDefault();
      zone.classList.add("is-dragover");
    });
    zone.addEventListener("dragleave", function () {
      zone.classList.remove("is-dragover");
    });
    zone.addEventListener("drop", function (ev) {
      ev.preventDefault();
      zone.classList.remove("is-dragover");
      var files = ev.dataTransfer && ev.dataTransfer.files;
      if (files && files[0]) loadUploadedFile(slot, files[0]);
    });
  }

  function activeShareRefCode() {
    try {
      if (window.WishAttribution && typeof window.WishAttribution.get === "function") {
        var a = window.WishAttribution.get();
        if (a && a.ref) return String(a.ref).trim();
      }
      var qs = new URLSearchParams(window.location.search || "");
      return String(qs.get("ref") || "").trim();
    } catch (_) {
      return "";
    }
  }

  function buildShareBadgeMarkdown() {
    var m = state.metrics;
    if (!m) return "";
    var ref = activeShareRefCode();
    var targetUrl = ref
      ? ("https://api.physmatlab.com/go/calibrator?ref=" + encodeURIComponent(ref))
      : "https://physmatlab.com/calibrator.html";
    var badgeColor = m.score >= 90 ? "14b8a6" : (m.score >= 75 ? "eab308" : "ef4444");
    var label = encodeURIComponent(m.score + "/100 Grade " + m.grade);
    var imgUrl = "https://img.shields.io/badge/PBR_Energy_Audit-" + label + "-" + badgeColor + "?style=flat-square";
    return "[![PBR Physical Audit " + m.score + "/100](" + imgUrl + ")](" + targetUrl + ")";
  }

  function exportSocialAuditCardPng() {
    var m = state.metrics;
    var mainCv = byId("cal-main-canvas");
    if (!m || !state.albedoImg || !mainCv) return;
    var W = 1200;
    var H = 630;
    var cv = createCanvas(W, H);
    var ctx = cv.getContext("2d");

    ctx.fillStyle = "#06080d";
    ctx.fillRect(0, 0, W, H);

    var grad = ctx.createRadialGradient(940, 120, 40, 940, 120, 620);
    grad.addColorStop(0, m.score >= 85 ? "rgba(94,234,212,0.18)" : "rgba(239,68,68,0.18)");
    grad.addColorStop(1, "rgba(6,8,13,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(229,193,133,0.34)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    ctx.fillStyle = "#e5c185";
    ctx.font = "700 15px Consolas, ui-monospace, monospace";
    ctx.fillText("PHYSMAT LAB · ZERO-UPLOAD IEC 61966-2-1 PBR AUDIT CARD", 48, 60);

    ctx.fillStyle = "#f5f5f7";
    ctx.font = "700 30px Segoe UI, system-ui, sans-serif";
    ctx.fillText("Physical Energy & Metallic Conservation Proof", 48, 102);

    var badgeBg = m.score >= 85 ? "rgba(94,234,212,0.14)" : (m.score >= 70 ? "rgba(234,179,8,0.15)" : "rgba(239,68,68,0.16)");
    var badgeFg = m.score >= 85 ? "#5eead4" : (m.score >= 70 ? "#facc15" : "#fca5a5");
    ctx.fillStyle = badgeBg;
    ctx.fillRect(885, 42, 267, 86);
    ctx.strokeStyle = badgeFg;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(885, 42, 267, 86);

    ctx.fillStyle = badgeFg;
    ctx.font = "700 42px Consolas, ui-monospace, monospace";
    ctx.fillText(String(m.score) + "/100", 904, 93);
    ctx.font = "700 15px Consolas, ui-monospace, monospace";
    ctx.fillText("GRADE " + m.grade + " · " + (m.score >= 85 ? "PASS" : "CHECK"), 904, 118);

    // Side-by-side raw albedo vs heatmap comparison
    var boxY = 148;
    var boxSize = 336;
    ctx.fillStyle = "#0d111a";
    ctx.fillRect(48, boxY, boxSize, boxSize);
    ctx.fillRect(410, boxY, boxSize, boxSize);
    ctx.drawImage(state.albedoImg, 48, boxY, boxSize, boxSize);
    ctx.drawImage(mainCv, 410, boxY, boxSize, boxSize);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(48, boxY, boxSize, boxSize);
    ctx.strokeRect(410, boxY, boxSize, boxSize);

    ctx.fillStyle = "rgba(6,8,13,0.78)";
    ctx.fillRect(58, boxY + 10, 178, 28);
    ctx.fillRect(420, boxY + 10, 224, 28);
    ctx.fillStyle = "#e4e4e7";
    ctx.font = "700 13px Consolas, ui-monospace, monospace";
    ctx.fillText("INPUT BASECOLOR", 70, boxY + 29);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("DEFECT HEATMAP OVERLAY", 432, boxY + 29);

    // Right metrics breakdown column
    var rx = 776;
    ctx.fillStyle = "#0c1018";
    ctx.fillRect(rx, boxY, 376, boxSize);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.strokeRect(rx, boxY, 376, boxSize);

    var lines = [
      ["OVER-BRIGHT (>240 sRGB)", m.overPct.toFixed(2) + "%", "#f87171"],
      ["CRUSHED BLACK (<30 sRGB)", m.blackPct.toFixed(2) + "%", "#38bdf8"],
      ["METALLIC LEAK (0.1-0.9)", m.leakPct.toFixed(2) + "%", "#c084fc"],
      ["MEAN sRGB / LINEAR", m.meanSrgb.toFixed(1) + " / " + m.meanLin.toFixed(3), "#e5c185"],
      ["RESOLUTION", state.sourceW + "x" + state.sourceH + " px", "#e4e4e7"],
    ];
    for (var i = 0; i < lines.length; i += 1) {
      var ly = boxY + 42 + i * 58;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 12px Consolas, ui-monospace, monospace";
      ctx.fillText(lines[i][0], rx + 20, ly);
      ctx.fillStyle = lines[i][2];
      ctx.font = "700 22px Consolas, ui-monospace, monospace";
      ctx.fillText(lines[i][1], rx + 20, ly + 26);
    }

    // Bottom zero-friction viral footer
    ctx.strokeStyle = "rgba(229,193,133,0.24)";
    ctx.beginPath();
    ctx.moveTo(48, 534);
    ctx.lineTo(1152, 534);
    ctx.stroke();

    var ref = activeShareRefCode();
    var footerUrl = ref
      ? ("api.physmatlab.com/go/calibrator?ref=" + ref)
      : "physmatlab.com/calibrator.html";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 16px Consolas, ui-monospace, monospace";
    ctx.fillText("Test your UE5 / Blender / USD textures locally (0 upload): " + footerUrl, 48, 576);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("100% LOCAL CANVAS", 974, 576);

    var a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = "physmat_pbr_audit_" + m.score + "_" + m.grade + ".png";
    a.click();
    if (window.WishCommerceOS && window.WishCommerceOS.trackEvent) {
      window.WishCommerceOS.trackEvent("calibrator_export_social_card", { score: m.score, grade: m.grade, has_ref: Boolean(ref) });
    }
  }

  function initCalibrator() {
    wireDropZone("cal-drop-albedo", "cal-file-albedo", "albedo");
    wireDropZone("cal-drop-metal", "cal-file-metal", "metallic");
    wireDropZone("cal-drop-rough", "cal-file-rough", "roughness");

    /* Global stage drag-and-drop defaults to BaseColor/Albedo */
    var stage = byId("cal-stage-drop");
    if (stage) {
      stage.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        stage.classList.add("is-dragover");
      });
      stage.addEventListener("dragleave", function () {
        stage.classList.remove("is-dragover");
      });
      stage.addEventListener("drop", function (ev) {
        ev.preventDefault();
        stage.classList.remove("is-dragover");
        var files = ev.dataTransfer && ev.dataTransfer.files;
        if (files && files[0]) loadUploadedFile("albedo", files[0]);
      });
    }

    document.querySelectorAll("[data-cal-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadDemoPreset(btn.getAttribute("data-cal-preset"));
      });
    });

    document.querySelectorAll("[data-cal-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.viewMode = btn.getAttribute("data-cal-view") || "heatmap";
        document.querySelectorAll("[data-cal-view]").forEach(function (x) {
          x.classList.toggle("is-active", x === btn);
        });
        renderMainViewport();
      });
    });

    var alphaInp = byId("cal-overlay-alpha");
    var alphaLbl = byId("cal-overlay-alpha-val");
    if (alphaInp) {
      alphaInp.addEventListener("input", function () {
        state.overlayAlpha = clamp(Number(alphaInp.value) / 100, 0, 1);
        if (alphaLbl) alphaLbl.textContent = Math.round(state.overlayAlpha * 100) + "%";
        renderMainViewport();
      });
    }

    var cardBtn = byId("cal-export-card");
    if (cardBtn) {
      cardBtn.addEventListener("click", function () {
        exportSocialAuditCardPng();
        var old = cardBtn.innerHTML;
        cardBtn.textContent = isEn() ? "Saved Card PNG ✓" : "已保存晒图卡 ✓";
        setTimeout(function () { cardBtn.innerHTML = old; }, 1600);
      });
    }

    var badgeBtn = byId("cal-copy-badge");
    if (badgeBtn) {
      badgeBtn.addEventListener("click", function () {
        var md = buildShareBadgeMarkdown();
        if (!md) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(md).catch(function () {});
        }
        var old = badgeBtn.innerHTML;
        badgeBtn.textContent = isEn() ? "Copied Badge ✓" : "已复制徽章 ✓";
        setTimeout(function () { badgeBtn.innerHTML = old; }, 1600);
      });
    }

    var cpBtn = byId("cal-copy-md");
    if (cpBtn) {
      cpBtn.addEventListener("click", function () {
        if (!state.reportMd) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(state.reportMd).catch(function () {});
        }
        var old = cpBtn.innerHTML;
        cpBtn.textContent = isEn() ? "Copied Markdown ✓" : "已复制 Markdown ✓";
        setTimeout(function () { cpBtn.innerHTML = old; }, 1600);
      });
    }

    var dlMdBtn = byId("cal-dl-md");
    if (dlMdBtn) {
      dlMdBtn.addEventListener("click", function () {
        if (!state.reportMd) return;
        var blob = new Blob([state.reportMd], { type: "text/markdown;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "pbr_physical_audit_report.md";
        a.click();
      });
    }

    var dl3Btn = byId("cal-dl-3kit");
    if (dl3Btn) {
      dl3Btn.addEventListener("click", function () {
        downloadThreeCalibrated1KKit();
      });
    }

    window.addEventListener("wish-lang-change", function () {
      renderMetricsPanel();
      renderReferenceTable();
    });

    /* Instant 1-second aha moment on first load: run balanced carbon-titanium semi-metallic leak demo */
    loadDemoPreset("metallic_leak");
  }

  window.PhysMatCalibrator = {
    loadDemoPreset: loadDemoPreset,
    getState: function () { return state; },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCalibrator);
  } else {
    initCalibrator();
  }
})();
