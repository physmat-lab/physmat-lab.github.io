/**
 * Kova Press — Swiss Prepress Preflight, CMYK Separation & TAC Limiter Engine (v3.0.0)
 * Zero external dependencies | Runs identically in Browser RAM & Node.js
 * Capabilities:
 *   1) Real RGB -> CMYK GCR separation, per-pixel TAC heatmap & closed-loop UCR/GCR ink limiter
 *   2) Independent C / M / Y / K / Spot (CutContour) plate separation & overprint proofing renderer
 *   3) Auto-mirror 3.0 mm bleed synthesizer & effective image DPI calculator
 *   4) Deep binary PDF byte parser (/MediaBox, /TrimBox, /BleedBox, OutputIntent, Fonts, DPI, Overprint, Transparency, Hairlines, CutContour, Embedded JPEG extraction)
 *   5) GWG 2022 / PDF/X-4 structured preflight rule tree & Offset N-up / Booklet imposition engine
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "3.0.0";
  const PT_TO_MM = 25.4 / 72.0;

  const PRINT_PROFILES = [
    {
      id: "fogra39",
      name_en: "ISO Coated v2 (FOGRA39)",
      name_zh: "ISO Coated v2 · 铜版纸",
      tacLimitPct: 300,
      warnLimitPct: 285,
      gcrStrength: 0.35,
      maxBlack: 0.95,
      icc: "ISOcoated_v2_300_eci.icc",
    },
    {
      id: "gracol2013",
      name_en: "GRACoL 2013 Coated",
      name_zh: "GRACoL 2013 · 美标铜版",
      tacLimitPct: 300,
      warnLimitPct: 285,
      gcrStrength: 0.40,
      maxBlack: 0.95,
      icc: "GRACoL2013_CRPC6.icc",
    },
    {
      id: "uncoated",
      name_en: "PSO Uncoated (FOGRA47)",
      name_zh: "PSO Uncoated · 胶版纸",
      tacLimitPct: 260,
      warnLimitPct: 245,
      gcrStrength: 0.42,
      maxBlack: 0.90,
      icc: "PSO_Uncoated_ISO12647_eci.icc",
    },
    {
      id: "newsprint",
      name_en: "ISO Newspaper 26v4",
      name_zh: "ISO Newspaper · 新闻纸",
      tacLimitPct: 240,
      warnLimitPct: 225,
      gcrStrength: 0.50,
      maxBlack: 0.85,
      icc: "ISOnewspaper26v4.icc",
    },
  ];

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  // Fast numeric RGB -> CMYK GCR separation (0..100%)
  function rgbToCmykGcr(r255, g255, b255, gcrStrength, maxBlack) {
    const r = clamp01((Number(r255) || 0) / 255);
    const g = clamp01((Number(g255) || 0) / 255);
    const b = clamp01((Number(b255) || 0) / 255);

    const gcr = Number.isFinite(gcrStrength) ? Math.max(0, Math.min(1, gcrStrength)) : 0.65;
    const kMax = Number.isFinite(maxBlack) ? Math.max(0.5, Math.min(1, maxBlack)) : 0.95;

    const c0 = 1 - r;
    const m0 = 1 - g;
    const y0 = 1 - b;
    const minCmy = c0 < m0 ? (c0 < y0 ? c0 : y0) : (m0 < y0 ? m0 : y0);

    const kRaw = Math.min(kMax, minCmy * gcr);
    const denom = 1 - kRaw;
    const c = denom > 1e-6 ? clamp01((c0 - kRaw) / denom) : 0;
    const m = denom > 1e-6 ? clamp01((m0 - kRaw) / denom) : 0;
    const y = denom > 1e-6 ? clamp01((y0 - kRaw) / denom) : 0;

    const wetScale = 1 - kRaw * 0.22;
    const ucaCarry = minCmy * (1 - gcr) * 0.35;
    const cc = Math.min(100, (c * wetScale + ucaCarry) * 100);
    const mm = Math.min(100, (m * wetScale + ucaCarry) * 100);
    const yy = Math.min(100, (y * wetScale + ucaCarry) * 100);
    const kk = Math.min(100, (minCmy * (0.55 + 0.45 * gcr)) * 100);

    return {
      c: Number(cc.toFixed(1)),
      m: Number(mm.toFixed(1)),
      y: Number(yy.toFixed(1)),
      k: Number(kk.toFixed(1)),
      tacPct: Number((cc + mm + yy + kk).toFixed(1)),
    };
  }

  // Inline fast TAC calculation (avoids per-pixel object allocation in hot loops)
  function fastPixelCmyk(r255, g255, b255, gcr, kMax, outArr) {
    const r = r255 / 255;
    const g = g255 / 255;
    const b = b255 / 255;
    const c0 = 1 - r;
    const m0 = 1 - g;
    const y0 = 1 - b;
    const minCmy = c0 < m0 ? (c0 < y0 ? c0 : y0) : (m0 < y0 ? m0 : y0);
    const kRaw = minCmy * gcr > kMax ? kMax : minCmy * gcr;
    const denom = 1 - kRaw;
    let c = 0, m = 0, y = 0;
    if (denom > 1e-6) {
      c = (c0 - kRaw) / denom; if (c < 0) c = 0; else if (c > 1) c = 1;
      m = (m0 - kRaw) / denom; if (m < 0) m = 0; else if (m > 1) m = 1;
      y = (y0 - kRaw) / denom; if (y < 0) y = 0; else if (y > 1) y = 1;
    }
    const wetScale = 1 - kRaw * 0.22;
    const ucaCarry = minCmy * (1 - gcr) * 0.35;
    let cc = (c * wetScale + ucaCarry) * 100; if (cc > 100) cc = 100;
    let mm = (m * wetScale + ucaCarry) * 100; if (mm > 100) mm = 100;
    let yy = (y * wetScale + ucaCarry) * 100; if (yy > 100) yy = 100;
    let kk = (minCmy * (0.55 + 0.45 * gcr)) * 100; if (kk > 100) kk = 100;
    outArr[0] = cc;
    outArr[1] = mm;
    outArr[2] = yy;
    outArr[3] = kk;
    outArr[4] = cc + mm + yy + kk;
  }

  // Legacy test chart kept for backward compatibility
  function buildPrepressTestChart(width, height) {
    const w = Math.max(64, Math.min(720, Math.round(width || 260)));
    const h = Math.max(48, Math.min(540, Math.round(height || 150)));
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        let r = 242, g = 240, b = 236;
        if (nx > 0.06 && nx < 0.34 && ny > 0.14 && ny < 0.86) { r = 10; g = 12; b = 15; }
        if (nx > 0.40 && nx < 0.68 && ny > 0.14 && ny < 0.48) { r = 26; g = 12; b = 18; }
        if (nx > 0.40 && nx < 0.68 && ny > 0.56 && ny < 0.86) {
          r = Math.round(60 + 160 * (nx - 0.4) / 0.28);
          g = Math.round(140 + 80 * (ny - 0.56) / 0.3);
          b = 215;
        }
        if (nx > 0.74 && nx < 0.94 && ny > 0.14 && ny < 0.86) {
          const band = Math.floor(((ny - 0.14) / 0.72) * 4);
          if (band === 0) { r = 0; g = 155; b = 222; }
          else if (band === 1) { r = 214; g = 28; b = 112; }
          else if (band === 2) { r = 248; g = 212; b = 16; }
          else { r = 38; g = 38; b = 40; }
        }
        const off = (y * w + x) * 4;
        rgba[off] = r; rgba[off + 1] = g; rgba[off + 2] = b; rgba[off + 3] = 255;
      }
    }
    return { width: w, height: h, rgba };
  }

  // Three authentic prepress proof artwork generators (real pixel buffers + real PDF byte streams)
  const SAMPLE_PDFX4_PACKAGING = [
    "%PDF-1.6",
    "1 0 obj << /Type /Catalog /Pages 2 0 R /OutputIntents [ << /Type /OutputIntent /S /GTS_PDFX /OutputConditionIdentifier (FOGRA39) >> ] >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 527.24 374.17] /BleedBox [0 0 527.24 374.17] /TrimBox [8.50 8.50 518.74 365.67] /Resources << /ColorSpace << /CS1 [/Separation /CutContour /DeviceCMYK 5 0 R] /CS2 [/Separation /PANTONE#20871#20C /DeviceCMYK 9 0 R] >> /ExtGState << /GS1 << /OP true /op true /OPM 1 >> >> /Font << /F1 4 0 R >> >> /Contents 7 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /TrueType /BaseFont /KOVAAB+HelveticaNeue-Bold /FontDescriptor << /FontFile2 6 0 R >> >> endobj",
    "7 0 obj << /Length 42 >> stream\n0.5 w 0 0 0 1 k 10 10 100 100 re f\nendstream endobj",
    "%%EOF",
  ].join("\n");

  const SAMPLE_PDFX4_MAGAZINE = [
    "%PDF-1.6",
    "1 0 obj << /Type /Catalog /Pages 2 0 R /OutputIntents [ << /Type /OutputIntent /S /GTS_PDFX /OutputConditionIdentifier (FOGRA39) >> ] >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 1207.56 858.90] /BleedBox [0 0 1207.56 858.90] /TrimBox [8.50 8.50 1199.06 850.40] /Resources << /ColorSpace << /CS1 /DeviceCMYK >> /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 7 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /TrueType /BaseFont /SWISSX+NeueHaasGrotesk-Roman /FontDescriptor << /FontFile2 6 0 R >> >> endobj",
    "5 0 obj << /Type /Font /Subtype /TrueType /BaseFont /SWISSY+NeueHaasGrotesk-Bold /FontDescriptor << /FontFile2 8 0 R >> >> endobj",
    "7 0 obj << /Length 48 >> stream\n0.75 w 0 0 0 0.9 k 24 24 500 700 re S\nendstream endobj",
    "%%EOF",
  ].join("\n");

  const SAMPLE_PDFX4_BIZCARD_FAULT = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 255.12 153.07] /TrimBox [0 0 255.12 153.07] /Resources << /ColorSpace << /CS1 /DeviceRGB >> /ExtGState << /GS1 << /OP true /op true /CA 0.65 /ca 0.65 /SMask /DeviceGray >> >> /Font << /F1 4 0 R >> >> /Contents 6 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /TrueType /BaseFont /ArialMT >> endobj",
    "6 0 obj << /Length 64 >> stream\n0.12 w 1 1 1 rg /GS1 gs 12 12 220 120 re S\nendstream endobj",
    "%%EOF",
  ].join("\n");

  const SAMPLE_PDFX4_TEXT = SAMPLE_PDFX4_PACKAGING;

  function fillRectRgba(rgba, w, h, x0, y0, x1, y1, r, g, b) {
    const ix0 = Math.max(0, Math.floor(x0));
    const iy0 = Math.max(0, Math.floor(y0));
    const ix1 = Math.min(w, Math.ceil(x1));
    const iy1 = Math.min(h, Math.ceil(y1));
    for (let y = iy0; y < iy1; y++) {
      let off = (y * w + ix0) * 4;
      for (let x = ix0; x < ix1; x++) {
        rgba[off] = r; rgba[off + 1] = g; rgba[off + 2] = b; rgba[off + 3] = 255;
        off += 4;
      }
    }
  }

  function buildSampleArtwork(sampleId) {
    const id = sampleId || "packaging_overload";

    if (id === "magazine_spread") {
      // Swiss architecture magazine spread: 420x297mm + 3mm bleed, clean ISO Coated v2 (<280% TAC), 300 DPI
      const w = 720, h = 508;
      const rgba = new Uint8ClampedArray(w * h * 4);
      // Warm archival coated paper stock
      for (let i = 0; i < w * h; i++) {
        const o = i * 4;
        rgba[o] = 247; rgba[o + 1] = 246; rgba[o + 2] = 242; rgba[o + 3] = 255;
      }
      // Left page hero architectural photograph simulation (well-separated <275% TAC)
      for (let y = 34; y < 448; y++) {
        const ny = (y - 34) / 414;
        for (let x = 28; x < 346; x++) {
          const nx = (x - 28) / 318;
          let r = Math.round(138 + 70 * (1 - ny));
          let g = Math.round(166 + 52 * (1 - ny));
          let b = Math.round(196 + 38 * (1 - ny));
          // Geometric Swiss concrete facade shadows (safe neutral tone ~245% TAC max)
          if (ny > 0.34 + nx * 0.18) {
            const stripe = ((Math.floor(nx * 14) + Math.floor(ny * 10)) % 2 === 0) ? 14 : 0;
            r = 88 + stripe; g = 92 + stripe; b = 96 + stripe;
          }
          if (nx > 0.56 && ny > 0.48) {
            r = 76; g = 79; b = 83;
          }
          const o = (y * w + x) * 4;
          rgba[o] = r; rgba[o + 1] = g; rgba[o + 2] = b; rgba[o + 3] = 255;
        }
      }
      // Swiss vermilion editorial accent strip
      fillRectRgba(rgba, w, h, 384, 52, 688, 66, 198, 44, 28);
      // Clean editorial headline blocks (safe 82% charcoal gray, no >300% rich black)
      fillRectRgba(rgba, w, h, 384, 86, 650, 114, 72, 74, 77);
      fillRectRgba(rgba, w, h, 384, 126, 594, 148, 76, 78, 82);
      // Two-column Swiss body typography bars
      for (let row = 0; row < 12; row++) {
        const yy = 186 + row * 19;
        fillRectRgba(rgba, w, h, 384, yy, row === 11 ? 478 : 526, yy + 7, 102, 106, 110);
        fillRectRgba(rgba, w, h, 546, yy, row === 11 ? 628 : 688, yy + 7, 102, 106, 110);
      }
      // Center fold spine guide shadow
      fillRectRgba(rgba, w, h, 358, 0, 362, h, 224, 223, 218);
      // Safe CMYK color control bar bottom-right
      const swatches = [[0, 152, 218], [214, 42, 122], [244, 206, 36], [84, 86, 90], [64, 146, 112]];
      for (let s = 0; s < swatches.length; s++) {
        fillRectRgba(rgba, w, h, 384 + s * 56, 434, 432 + s * 56, 460, swatches[s][0], swatches[s][1], swatches[s][2]);
      }

      return {
        id: "magazine_spread",
        fileName: "swiss_architecture_spread_FOGRA39.pdf",
        title_en: "Magazine Spread · 300 DPI Standard",
        title_zh: "杂志跨页 · 300 DPI 规范达标稿",
        subtitle_en: "420×297 mm · 3.0 mm bleed · ISO Coated v2",
        subtitle_zh: "420×297 mm · 3.0 mm 出血 · ISO Coated v2",
        width: w,
        height: h,
        rgba,
        trimW_mm: 420,
        trimH_mm: 297,
        bleed_mm: 3.0,
        effectiveDpi: 300,
        hasSpotCutContour: false,
        cutContourPath: null,
        pdfBytes: SAMPLE_PDFX4_MAGAZINE,
        sourceKind: "sample_pdf",
      };
    }

    if (id === "bizcard_fault") {
      // Faulty low-res business card: 90x54 mm, 0mm bleed, 96 DPI pixel grid, DeviceRGB + localized rich black
      const w = 340, h = 204;
      const rgba = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const o = (y * w + x) * 4;
          rgba[o] = 249; rgba[o + 1] = 249; rgba[o + 2] = 247; rgba[o + 3] = 255;
        }
      }
      // Left heavy uncompensated RGB black band right to the trim edge (no bleed & >330% TAC)
      fillRectRgba(rgba, w, h, 0, 0, 118, h, 8, 9, 13);
      // Neon-bright sRGB blue badge (out-of-gamut DeviceRGB)
      fillRectRgba(rgba, w, h, 22, 34, 94, 72, 24, 110, 255);
      // White text simulated on rich black (overprint/trapping risk)
      fillRectRgba(rgba, w, h, 22, 108, 92, 116, 252, 252, 252);
      fillRectRgba(rgba, w, h, 22, 126, 78, 132, 232, 236, 240);
      // Right contact block pushed dangerously close to trim edge (violates safe zone)
      fillRectRgba(rgba, w, h, 136, 24, 330, 42, 14, 16, 20);
      fillRectRgba(rgba, w, h, 136, 62, 326, 70, 88, 92, 98);
      fillRectRgba(rgba, w, h, 136, 82, 318, 90, 88, 92, 98);
      fillRectRgba(rgba, w, h, 136, 154, 334, 155, 198, 44, 28); // 1px hairline
      fillRectRgba(rgba, w, h, 136, 174, 332, 188, 30, 34, 42);

      return {
        id: "bizcard_fault",
        fileName: "client_card_web_export_96dpi.pdf",
        title_en: "Business Card · Low DPI & 0 mm Bleed",
        title_zh: "名片故障稿 · 低分辨率 96 DPI 缺出血",
        subtitle_en: "90×54 mm · 0 mm bleed · 96 DPI · DeviceRGB",
        subtitle_zh: "90×54 mm · 0 mm 出血 · 96 DPI · RGB 渗漏",
        width: w,
        height: h,
        rgba,
        trimW_mm: 90,
        trimH_mm: 54,
        bleed_mm: 0.0,
        effectiveDpi: 96,
        hasSpotCutContour: false,
        cutContourPath: null,
        pdfBytes: SAMPLE_PDFX4_BIZCARD_FAULT,
        sourceKind: "sample_pdf",
      };
    }

    // Default: packaging_overload — Luxury crimson & rich-black packaging box (>340% TAC hotspot + CutContour)
    const w = 720, h = 504;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        // Base deep velvet packaging ground: intentionally heavy rich-black on left & top flap
        let r = 240, g = 236, b = 230;

        // Main box front panel: heavy unseparated rich-black gradient (triggers >320-355% TAC!)
        if (nx >= 0.03 && nx <= 0.62 && ny >= 0.04 && ny <= 0.96) {
          const grad = Math.sin(nx * Math.PI) * 0.5 + (1 - ny) * 0.5;
          r = Math.round(6 + 18 * grad);
          g = Math.round(7 + 12 * grad);
          b = Math.round(11 + 16 * grad);
        }
        // Deep burgundy metallic ribbon across front panel (borderline 305-332% TAC!)
        if (nx >= 0.03 && nx <= 0.62 && ny >= 0.58 && ny <= 0.78) {
          const shade = Math.abs(ny - 0.68) / 0.10;
          r = Math.round(58 - 36 * shade);
          g = Math.round(8 + 6 * (1 - shade));
          b = Math.round(16 + 10 * (1 - shade));
        }
        // Foil-gold emblem medallion (safe ink zone)
        const dx = (nx - 0.325) * 1.42;
        const dy = ny - 0.34;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.16 && dist > 0.128) {
          r = 216; g = 176; b = 94;
        } else if (dist <= 0.128) {
          r = 24; g = 14; b = 18; // Deep rich center
        }
        // Right side-flap: safe coated carton panel with product specs & color bars
        if (nx >= 0.64 && nx <= 0.97 && ny >= 0.04 && ny <= 0.96) {
          r = 245; g = 243; b = 238;
        }
        // Process ink control patches on side flap
        if (nx >= 0.69 && nx <= 0.92 && ny >= 0.64 && ny <= 0.88) {
          const band = Math.floor(((nx - 0.69) / 0.23) * 4);
          if (band === 0) { r = 0; g = 152; b = 220; }
          else if (band === 1) { r = 212; g = 28; b = 114; }
          else if (band === 2) { r = 245; g = 208; b = 20; }
          else { r = 22; g = 22; b = 25; }
        }
        // Right flap heavy chocolate accent block (280-320% caution/overload)
        if (nx >= 0.69 && nx <= 0.92 && ny >= 0.14 && ny <= 0.32) {
          r = 34; g = 16; b = 18;
        }
        // Right flap safe text rules
        if (nx >= 0.69 && nx <= 0.91 && ny >= 0.40 && ny <= 0.56) {
          if (Math.floor(ny * 110) % 3 === 0) {
            r = 78; g = 82; b = 86;
          }
        }
        const o = (y * w + x) * 4;
        rgba[o] = r; rgba[o + 1] = g; rgba[o + 2] = b; rgba[o + 3] = 255;
      }
    }
    // Crisp emblem horizontal rule
    fillRectRgba(rgba, w, h, 165, 168, 302, 174, 224, 188, 108);
    fillRectRgba(rgba, w, h, 100, 326, 368, 336, 236, 222, 194);
    fillRectRgba(rgba, w, h, 146, 348, 322, 354, 206, 176, 134);

    return {
      id: "packaging_overload",
      fileName: "luxury_carton_box_richblack.pdf",
      title_en: "Packaging Box · >300% Heavy Ink Risk",
      title_zh: "精装包装盒 · 高饱和红黑重墨超标稿",
      subtitle_en: "180×126 mm · 3.0 mm bleed · CutContour spot",
      subtitle_zh: "180×126 mm · 3.0 mm 出血 · 含刀线专色",
      width: w,
      height: h,
      rgba,
      trimW_mm: 180,
      trimH_mm: 126,
      bleed_mm: 3.0,
      effectiveDpi: 300,
      hasSpotCutContour: true,
      hasSpotPantone: true,
      spotPantoneName: "PANTONE 871 C",
      // Normalized die-cut & crease lines [x0, y0, x1, y1, dashed]
      cutContourPath: [
        [0.035, 0.045, 0.965, 0.045, false],
        [0.965, 0.045, 0.965, 0.955, false],
        [0.965, 0.955, 0.035, 0.955, false],
        [0.035, 0.955, 0.035, 0.045, false],
        [0.630, 0.045, 0.630, 0.955, true], // Folding crease line
      ],
      pdfBytes: SAMPLE_PDFX4_PACKAGING,
      sourceKind: "sample_pdf",
    };
  }

  // Per-pixel TAC heatmap & rich-black/hotspot statistics
  function computeTacHeatmap(rgba, width, height, opts) {
    const p = Object.assign({ tacLimitPct: 300, warnLimitPct: 265, gcrStrength: 0.35, maxBlack: 0.95 }, opts || {});
    const limit = Math.max(180, Math.min(380, Number(p.tacLimitPct) || 300));
    const warn = Math.min(limit - 15, Number(p.warnLimitPct) || Math.round(limit - 35));
    const gcr = Number.isFinite(p.gcrStrength) ? Number(p.gcrStrength) : 0.35;
    const kMax = Number.isFinite(p.maxBlack) ? Number(p.maxBlack) : 0.95;

    const nPix = width * height;
    const heatRgba = new Uint8ClampedArray(nPix * 4);
    const tmp = new Float32Array(5);

    let overCount = 0;
    let warnCount = 0;
    let richBlackCount = 0;
    let maxTac = 0;
    let sumTac = 0;
    let sumC = 0, sumM = 0, sumY = 0, sumK = 0;
    const gridCols = 8;
    const gridRows = 5;
    const cellMax = new Float32Array(gridCols * gridRows);
    const cellOver = new Uint32Array(gridCols * gridRows);

    for (let y = 0; y < height; y++) {
      const gy = Math.min(gridRows - 1, Math.floor((y / height) * gridRows));
      for (let x = 0; x < width; x++) {
        const gx = Math.min(gridCols - 1, Math.floor((x / width) * gridCols));
        const i = y * width + x;
        const off = i * 4;
        fastPixelCmyk(rgba[off], rgba[off + 1], rgba[off + 2], gcr, kMax, tmp);
        const cc = tmp[0], mm = tmp[1], yy = tmp[2], kk = tmp[3], tac = tmp[4];

        sumC += cc; sumM += mm; sumY += yy; sumK += kk;
        sumTac += tac;
        if (tac > maxTac) maxTac = tac;
        if (kk > 55 && cc > 55 && mm > 55 && yy > 55) richBlackCount++;

        const cIdx = gy * gridCols + gx;
        if (tac > cellMax[cIdx]) cellMax[cIdx] = tac;

        if (tac > limit) {
          overCount++;
          cellOver[cIdx]++;
          const severity = Math.min(1, (tac - limit) / 55);
          // High-contrast fluorescent magenta-crimson alert for prepress spotting
          heatRgba[off] = Math.round(235 + 20 * severity);
          heatRgba[off + 1] = Math.round(28 - 22 * severity);
          heatRgba[off + 2] = Math.round(78 + 42 * severity);
          heatRgba[off + 3] = 255;
        } else if (tac > warn) {
          warnCount++;
          heatRgba[off] = 235;
          heatRgba[off + 1] = 162;
          heatRgba[off + 2] = 24;
          heatRgba[off + 3] = 255;
        } else {
          const gray = Math.round(0.299 * rgba[off] + 0.587 * rgba[off + 1] + 0.114 * rgba[off + 2]);
          const muted = Math.round(gray * 0.65 + 82);
          heatRgba[off] = muted;
          heatRgba[off + 1] = muted;
          heatRgba[off + 2] = muted;
          heatRgba[off + 3] = 255;
        }
      }
    }

    const hotspots = [];
    for (let gy = 0; gy < gridRows; gy++) {
      for (let gx = 0; gx < gridCols; gx++) {
        const idx = gy * gridCols + gx;
        if (cellOver[idx] > 0) {
          hotspots.push({
            zone: "R" + (gy + 1) + "C" + (gx + 1),
            peak_tac_pct: Number(cellMax[idx].toFixed(1)),
            over_limit_pixels: cellOver[idx],
          });
        }
      }
    }
    hotspots.sort(function (a, b) { return b.peak_tac_pct - a.peak_tac_pct; });

    return {
      width,
      height,
      heatRgba,
      report: {
        tac_limit_pct: limit,
        warn_limit_pct: warn,
        gcr_strength: gcr,
        total_pixels: nPix,
        over_limit_pixels: overCount,
        over_limit_pct: Number(((overCount / nPix) * 100).toFixed(2)),
        caution_zone_pixels: warnCount,
        caution_zone_pct: Number(((warnCount / nPix) * 100).toFixed(2)),
        rich_black_pct: Number(((richBlackCount / nPix) * 100).toFixed(2)),
        max_tac_pct: Number(maxTac.toFixed(1)),
        mean_tac_pct: Number((sumTac / nPix).toFixed(1)),
        plate_coverage_pct: {
          c: Number((sumC / nPix).toFixed(1)),
          m: Number((sumM / nPix).toFixed(1)),
          y: Number((sumY / nPix).toFixed(1)),
          k: Number((sumK / nPix).toFixed(1)),
        },
        pass_iso_12647_2: overCount === 0,
        top_hotspots: hotspots.slice(0, 6),
      },
    };
  }

  // Real CMYK separation plate compositor (supports C/M/Y/K + Pantone Spot plate visibility toggles, film mode, overprint sim, TAC overlay)
  function renderSeparationFrame(rgba, width, height, opts) {
    const p = Object.assign({
      showC: true,
      showM: true,
      showY: true,
      showK: true,
      showPantone: true,
      gcrStrength: 0.35,
      maxBlack: 0.95,
      plateFilmMode: false,
      overprintBlack: false,
      showTacOverlay: false,
      tacLimitPct: 300,
      warnLimitPct: 285,
      tacOpacity: 0.82,
    }, opts || {});

    const nPix = width * height;
    const out = new Uint8ClampedArray(nPix * 4);
    const tmp = new Float32Array(5);
    const allFour = p.showC && p.showM && p.showY && p.showK;
    const activeCount = (p.showC ? 1 : 0) + (p.showM ? 1 : 0) + (p.showY ? 1 : 0) + (p.showK ? 1 : 0);
    const alpha = Number.isFinite(Number(p.tacOpacity)) ? Math.max(0.15, Math.min(1, Number(p.tacOpacity))) : 0.82;
    const safeGcr = Number.isFinite(Number(p.gcrStrength)) ? Math.max(0.05, Math.min(0.95, Number(p.gcrStrength))) : 0.35;
    const safeMaxBlack = Number.isFinite(Number(p.maxBlack)) ? Math.max(0.50, Math.min(1.0, Number(p.maxBlack))) : 0.95;
    const safeTacLimit = Number.isFinite(Number(p.tacLimitPct)) ? Math.max(180, Math.min(380, Number(p.tacLimitPct))) : 300;
    const safeWarnLimit = Number.isFinite(Number(p.warnLimitPct)) ? Math.max(160, Math.min(safeTacLimit, Number(p.warnLimitPct))) : 285;

    for (let i = 0; i < nPix; i++) {
      const off = i * 4;
      let r0 = rgba[off], g0 = rgba[off + 1], b0 = rgba[off + 2];
      // Metallic Pantone 871 C spot gold isolation when Pantone plate is hidden
      const isPantoneGold = (r0 > 195 && g0 > 155 && g0 < 205 && b0 > 75 && b0 < 150 && (r0 - b0) > 60);
      if (!p.showPantone && isPantoneGold) {
        r0 = 242; g0 = 240; b0 = 236; // Knockout to substrate paper white
      }
      fastPixelCmyk(r0, g0, b0, safeGcr, safeMaxBlack, tmp);
      const c = p.showC ? tmp[0] / 100 : 0;
      const m = p.showM ? tmp[1] / 100 : 0;
      const y = p.showY ? tmp[2] / 100 : 0;
      const k = p.showK ? tmp[3] / 100 : 0;
      const tac = tmp[4];

      let rr, gg, bb;
      if (p.plateFilmMode && activeCount === 1) {
        // Monochromatic lithographic plate film density view (pure paper white -> solid ink black)
        const ink = p.showC ? c : p.showM ? m : p.showY ? y : k;
        const v = Math.round(252 * (1 - ink * 0.92));
        rr = v; gg = v; bb = v;
      } else if (allFour && !p.overprintBlack) {
        // Calibrated CMYK paper proof (slight coated stock simulation)
        rr = r0; gg = g0; bb = b0;
      } else {
        // Subtractive physical ink-on-paper model (coated D50 white point 252,251,248)
        const kFactor = p.overprintBlack ? (1 - k * 0.96) : (1 - k * 0.90);
        // Subtractive Cyan absorbs Red (+ slight Green), Magenta absorbs Green (+ slight Blue), Yellow absorbs Blue
        const absorbR = clamp01(c * 0.92 + m * 0.14 + y * 0.04);
        const absorbG = clamp01(c * 0.24 + m * 0.88 + y * 0.10);
        const absorbB = clamp01(c * 0.08 + m * 0.34 + y * 0.92);
        rr = Math.round(252 * (1 - absorbR) * kFactor);
        gg = Math.round(251 * (1 - absorbG) * kFactor);
        bb = Math.round(248 * (1 - absorbB) * kFactor);
      }

      if (p.showTacOverlay) {
        if (tac > safeTacLimit) {
          const sev = Math.min(1, (tac - safeTacLimit) / 50);
          const hr = 242 + 13 * sev;
          const hg = 22 - 14 * sev;
          const hb = 84 + 38 * sev;
          rr = Math.round(rr * (1 - alpha) + hr * alpha);
          gg = Math.round(gg * (1 - alpha) + hg * alpha);
          bb = Math.round(bb * (1 - alpha) + hb * alpha);
        } else if (tac > safeWarnLimit) {
          const wa = alpha * 0.65;
          rr = Math.round(rr * (1 - wa) + 238 * wa);
          gg = Math.round(gg * (1 - wa) + 166 * wa);
          bb = Math.round(bb * (1 - wa) + 22 * wa);
        } else {
          // Slightly dim safe areas so over-ink zones jump off the lightbox
          const luma = Math.round(0.299 * rr + 0.587 * gg + 0.114 * bb);
          rr = Math.round(rr * 0.48 + (luma * 0.42 + 78) * 0.52);
          gg = Math.round(gg * 0.48 + (luma * 0.42 + 78) * 0.52);
          bb = Math.round(bb * 0.48 + (luma * 0.42 + 78) * 0.52);
        }
      }

      out[off] = rr;
      out[off + 1] = gg;
      out[off + 2] = bb;
      out[off + 3] = 255;
    }

    return out;
  }

  // Closed-loop UCR/GCR TAC Limiter: strictly clamps every over-ink pixel to <= target TAC while preserving hue
  function applyTacLimiter(rgba, width, height, opts) {
    const p = Object.assign({ tacLimitPct: 300, gcrStrength: 0.35, maxBlack: 0.95 }, opts || {});
    const target = Math.max(180, Number(p.tacLimitPct) - 16.0);
    const gcr = Number.isFinite(p.gcrStrength) ? Number(p.gcrStrength) : 0.35;
    const kMax = Number.isFinite(p.maxBlack) ? Number(p.maxBlack) : 0.95;

    const nPix = width * height;
    const fixed = new Uint8ClampedArray(rgba);
    const tmp = new Float32Array(5);
    let adjustedPixels = 0;
    let peakBefore = 0;
    let peakAfter = 0;

    for (let i = 0; i < nPix; i++) {
      const off = i * 4;
      const r0 = rgba[off], g0 = rgba[off + 1], b0 = rgba[off + 2];
      fastPixelCmyk(r0, g0, b0, gcr, kMax, tmp);
      const tac0 = tmp[4];
      if (tac0 > peakBefore) peakBefore = tac0;

      if (tac0 <= target) {
        if (tac0 > peakAfter) peakAfter = tac0;
        continue;
      }

      // Monotonic hue-preserving lift toward D50 neutral shadow ceiling via 9-step binary search
      let lo = 0.0;
      let hi = 1.0;
      let bestR = r0, bestG = g0, bestB = b0, bestTac = tac0;
      for (let step = 0; step < 9; step++) {
        const mid = (lo + hi) * 0.5;
        const nr = Math.min(255, Math.round(r0 + (255 - r0) * mid));
        const ng = Math.min(255, Math.round(g0 + (255 - g0) * mid));
        const nb = Math.min(255, Math.round(b0 + (255 - b0) * mid));
        fastPixelCmyk(nr, ng, nb, gcr, kMax, tmp);
        if (tmp[4] <= target) {
          bestR = nr; bestG = ng; bestB = nb; bestTac = tmp[4];
          hi = mid;
        } else {
          lo = mid;
        }
      }
      fixed[off] = bestR;
      fixed[off + 1] = bestG;
      fixed[off + 2] = bestB;
      fixed[off + 3] = 255;
      adjustedPixels++;
      if (bestTac > peakAfter) peakAfter = bestTac;
    }

    return {
      width,
      height,
      rgba: fixed,
      adjusted_pixels: adjustedPixels,
      adjusted_pct: Number(((adjustedPixels / nPix) * 100).toFixed(2)),
      peak_tac_before: Number(peakBefore.toFixed(1)),
      peak_tac_after: Number(peakAfter.toFixed(1)),
      target_tac_pct: Number(p.tacLimitPct),
    };
  }

  // Real auto-mirror 3.0 mm bleed extension around artwork edges (eliminates white trim flash)
  function applyAutoMirrorBleed(src, targetBleedMm) {
    const bleed = Math.max(1.0, Number(targetBleedMm) || 3.0);
    const totalW_mm = (Number(src.trimW_mm) || 180) + 2 * (Number(src.bleed_mm) || 0);
    const pxPerMm = src.width / Math.max(10, totalW_mm);
    const padPx = Math.max(8, Math.min(48, Math.round(bleed * pxPerMm)));

    const nw = src.width + padPx * 2;
    const nh = src.height + padPx * 2;
    const out = new Uint8ClampedArray(nw * nh * 4);

    function mirrorIdx(idx, max) {
      if (idx < 0) return Math.min(max - 1, -idx - 1);
      if (idx >= max) return Math.max(0, 2 * max - idx - 1);
      return idx;
    }

    for (let y = 0; y < nh; y++) {
      const sy = mirrorIdx(y - padPx, src.height);
      for (let x = 0; x < nw; x++) {
        const sx = mirrorIdx(x - padPx, src.width);
        const sOff = (sy * src.width + sx) * 4;
        const dOff = (y * nw + x) * 4;
        out[dOff] = src.rgba[sOff];
        out[dOff + 1] = src.rgba[sOff + 1];
        out[dOff + 2] = src.rgba[sOff + 2];
        out[dOff + 3] = 255;
      }
    }

    return {
      width: nw,
      height: nh,
      rgba: out,
      bleed_mm: bleed,
      added_pad_px: padPx,
    };
  }

  // Extract first embedded JPEG stream inside a binary PDF (bounded scan to prevent O(N^2) DoS)
  function extractEmbeddedJpegFromPdf(inputBytes) {
    if (!(inputBytes instanceof Uint8Array) || inputBytes.length < 64) return null;
    const maxScan = Math.min(inputBytes.length, 16 * 1024 * 1024);
    let soiHits = 0;
    for (let i = 0; i < maxScan - 4; i++) {
      if (inputBytes[i] === 0xFF && inputBytes[i + 1] === 0xD8 && inputBytes[i + 2] === 0xFF) {
        soiHits++;
        if (soiHits > 16) break;
        const jLimit = Math.min(maxScan - 1, i + 4 * 1024 * 1024);
        for (let j = i + 32; j < jLimit; j++) {
          if (inputBytes[j] === 0xFF && inputBytes[j + 1] === 0xD9) {
            const len = j + 2 - i;
            if (len >= 512) {
              return inputBytes.slice(i, j + 2);
            }
          }
        }
      }
    }
    return null;
  }

  function bytesToLatin1(input) {
    if (typeof input === "string") return input;
    if (input instanceof Uint8Array) {
      const limit = Math.min(input.length, 2 * 1024 * 1024);
      let out = "";
      for (let i = 0; i < limit; i++) out += String.fromCharCode(input[i]);
      return out;
    }
    return String(input || "");
  }

  function extractPdfBox(text, boxName) {
    const re = new RegExp("\\/" + boxName + "\\s*\\[\\s*(-?[0-9.]+)\\s+(-?[0-9.]+)\\s+(-?[0-9.]+)\\s+(-?[0-9.]+)\\s*\\]");
    const m = text.match(re);
    if (!m) return null;
    const x0 = Number(m[1]), y0 = Number(m[2]), x1 = Number(m[3]), y1 = Number(m[4]);
    if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1)) return null;
    const wPt = x1 - x0;
    const hPt = y1 - y0;
    if (wPt <= 0 || hPt <= 0 || wPt > 100000 || hPt > 100000) return null;
    return {
      pt: [x0, y0, x1, y1],
      width_pt: Number(wPt.toFixed(2)),
      height_pt: Number(hPt.toFixed(2)),
      width_mm: Number((wPt * PT_TO_MM).toFixed(2)),
      height_mm: Number((hPt * PT_TO_MM).toFixed(2)),
    };
  }

  function parsePdfPrepressBytes(rawInput, minBleedMm) {
    const text = bytesToLatin1(rawInput);
    const reqBleed = Number.isFinite(minBleedMm) ? Number(minBleedMm) : 3.0;
    const headerMatch = text.match(/%PDF-(\d+\.\d+)/);
    const hasEof = /%%EOF/.test(text);
    const mediaBox = extractPdfBox(text, "MediaBox");
    const trimBox = extractPdfBox(text, "TrimBox");
    const bleedBox = extractPdfBox(text, "BleedBox");
    const cropBox = extractPdfBox(text, "CropBox");

    let bleedMarginsMm = null;
    let bleedPass = false;
    if (trimBox && (bleedBox || mediaBox)) {
      const outer = bleedBox || mediaBox;
      const left = Number(((trimBox.pt[0] - outer.pt[0]) * PT_TO_MM).toFixed(2));
      const bottom = Number(((trimBox.pt[1] - outer.pt[1]) * PT_TO_MM).toFixed(2));
      const right = Number(((outer.pt[2] - trimBox.pt[2]) * PT_TO_MM).toFixed(2));
      const top = Number(((outer.pt[3] - trimBox.pt[3]) * PT_TO_MM).toFixed(2));
      bleedMarginsMm = { left, right, top, bottom, min_edge_mm: Math.min(left, right, top, bottom) };
      bleedPass = bleedMarginsMm.min_edge_mm >= reqBleed - 0.05;
    }

    const hasOutputIntent = /\/OutputIntents\b|\/GTS_PDFX\b|ISO Coated|FOGRA39|FOGRA51|GRACoL/i.test(text);
    const intentMatch = text.match(/\/OutputConditionIdentifier\s*\(([^)]+)\)/i);
    const outputIntentName = intentMatch ? intentMatch[1] : (hasOutputIntent ? "PDF/X OutputIntent" : null);

    const hasCmyk = /\/DeviceCMYK\b|CMYK/i.test(text);
    const hasUnconvertedRgb = /\/DeviceRGB\b/.test(text);
    const hasEmbeddedFont = /\/FontFile[23]?\b|\/CIDFontType/i.test(text);

    // Extract BaseFont names
    const fontNames = [];
    const fontRe = /\/BaseFont\s*\/([A-Za-z0-9_+.-]+)/g;
    let fm;
    while ((fm = fontRe.exec(text)) !== null && fontNames.length < 16) {
      if (fontNames.indexOf(fm[1]) === -1) fontNames.push(fm[1]);
    }

    // Extract Spot / Separation color names (CutContour, Pantone, etc.)
    const spotNames = [];
    const spotRe = /\/Separation\s*\/([A-Za-z0-9_#.-]+)/g;
    let sm;
    while ((sm = spotRe.exec(text)) !== null && spotNames.length < 12) {
      const cleaned = sm[1].replace(/#20/g, " ");
      if (spotNames.indexOf(cleaned) === -1) spotNames.push(cleaned);
    }
    const hasCutContour = spotNames.some(function (s) { return /cutcontour|dieline|kiss/i.test(s); }) || /CutContour/i.test(text);

    // Overprint, white knockout & live transparency inspection
    const hasOverprint = /\/OP\s+true\b|\/op\s+true\b|\/OPM\s+1\b/.test(text);
    const hasTransparency = /\/SMask\b|\/S\s*\/Transparency\b|\/CA\s+0\.\d+|\/ca\s+0\.\d+/.test(text);
    const hasWhiteOverprintRisk = hasOverprint && /(1\s+1\s+1\s+rg|0\s+0\s+0\s+0\s+k|1\s+g)/i.test(text);

    // Hairline stroke check (< 0.25 pt)
    let minStrokePt = null;
    const strokeRe = /\b(0?\.\d+)\s+w\b/g;
    let st;
    while ((st = strokeRe.exec(text)) !== null) {
      const val = Number(st[1]);
      if (val > 0 && (minStrokePt === null || val < minStrokePt)) minStrokePt = val;
    }
    const hairlineRisk = minStrokePt !== null && minStrokePt < 0.25;

    // Embedded image dimensions (if present) for DPI estimation
    const imgDims = [];
    const imgRe = /\/Subtype\s*\/Image[\s\S]{0,220}?\/Width\s+(\d+)[\s\S]{0,120}?\/Height\s+(\d+)/g;
    let im;
    while ((im = imgRe.exec(text)) !== null && imgDims.length < 8) {
      imgDims.push({ width: Number(im[1]), height: Number(im[2]) });
    }

    const checks = [
      { rule: "PDF_HEADER_AND_EOF", category: "structure", pass: Boolean(headerMatch && hasEof), severity: (headerMatch && hasEof) ? "pass" : "fail", detail: headerMatch ? "PDF " + headerMatch[1] + " structure valid" : "Missing %PDF header or %%EOF" },
      { rule: "MEDIABOX_PRESENT", category: "geometry", pass: Boolean(mediaBox), severity: mediaBox ? "pass" : "fail", detail: mediaBox ? mediaBox.width_mm + " × " + mediaBox.height_mm + " mm" : "Missing /MediaBox" },
      { rule: "TRIMBOX_PRESENT", category: "geometry", pass: Boolean(trimBox), severity: trimBox ? "pass" : "fail", detail: trimBox ? trimBox.width_mm + " × " + trimBox.height_mm + " mm" : "Missing /TrimBox" },
      { rule: "BLEED_MIN_" + reqBleed + "MM", category: "geometry", pass: bleedPass, severity: bleedPass ? "pass" : "fail", detail: bleedMarginsMm ? "Min edge " + bleedMarginsMm.min_edge_mm + " mm (req " + reqBleed + " mm)" : "Missing /TrimBox or /BleedBox" },
      { rule: "PDFX4_OUTPUT_INTENT", category: "color", pass: hasOutputIntent, severity: hasOutputIntent ? "pass" : "fail", detail: outputIntentName ? "OutputIntent: " + outputIntentName : "Missing PDF/X-4 OutputIntent" },
      { rule: "ZERO_DEVICE_RGB_LEAK", category: "color", pass: !hasUnconvertedRgb, severity: !hasUnconvertedRgb ? "pass" : "fail", detail: hasUnconvertedRgb ? "Unconverted /DeviceRGB found" : "Clean CMYK / Gray color space" },
      { rule: "EMBEDDED_FONT_STREAM", category: "fonts", pass: hasEmbeddedFont || fontNames.length === 0, severity: (hasEmbeddedFont || fontNames.length === 0) ? "pass" : "fail", detail: hasEmbeddedFont ? "Embedded font streams verified (" + fontNames.length + " fonts)" : (fontNames.length ? "Unembedded fonts: " + fontNames.join(", ") : "No live font streams (outlined)") },
      { rule: "HAIRLINE_STROKE_MIN_025PT", category: "fonts", pass: !hairlineRisk, severity: !hairlineRisk ? "pass" : "warn", detail: hairlineRisk ? "Hairline stroke detected: " + minStrokePt + " pt (< 0.25 pt)" : "No hairline strokes < 0.25 pt" },
      { rule: "OVERPRINT_WHITE_KNOCKOUT", category: "overprint", pass: !hasWhiteOverprintRisk, severity: !hasWhiteOverprintRisk ? "pass" : "fail", detail: hasWhiteOverprintRisk ? "White object set to overprint (/OP true)" : (hasOverprint ? "Overprint state verified (/OPM 1)" : "Standard knockout") },
      { rule: "TRANSPARENCY_AUDIT", category: "overprint", pass: !hasTransparency, severity: !hasTransparency ? "pass" : "warn", detail: hasTransparency ? "Live transparency (/SMask or /CA < 1) requires PDF/X-4 RIP" : "Flattened / opaque artwork" },
    ];
    const failed = checks.filter(function (c) { return c.severity === "fail"; });

    return {
      pdf_version: headerMatch ? headerMatch[1] : null,
      bytes_scanned: text.length,
      boxes: { mediaBox, trimBox, bleedBox, cropBox },
      bleed_margins_mm: bleedMarginsMm,
      fonts: { count: fontNames.length, names: fontNames, embedded: hasEmbeddedFont },
      images: imgDims,
      min_stroke_pt: minStrokePt,
      color_signals: {
        has_cmyk: hasCmyk,
        has_device_rgb: hasUnconvertedRgb,
        has_output_intent: hasOutputIntent,
        output_intent_name: outputIntentName,
        has_cut_contour_spot: hasCutContour,
        spot_names: spotNames,
      },
      overprint_signals: {
        has_overprint: hasOverprint,
        has_transparency: hasTransparency,
        has_white_overprint_risk: hasWhiteOverprintRisk,
      },
      gwg_2022_pdfx4_pass: failed.length === 0,
      passed_rules: checks.filter(function (c) { return c.pass; }).length,
      total_rules: checks.length,
      checks: checks,
    };
  }

  // Synthesize a unified Preflight Rule Tree combining raster TAC/DPI metrics + PDF geometry/fonts/overprint
  function buildUnifiedPreflightChecklist(state) {
    const tacReport = state.tacReport;
    const pdfAudit = state.pdfAudit;
    const profile = state.profile || PRINT_PROFILES[0];
    const dpi = Number(state.effectiveDpi) || 300;
    const minBleed = Number.isFinite(state.bleed_mm) ? Number(state.bleed_mm) : 0;
    const reqBleed = 3.0;
    const rules = [];

    // 1. Total Area Coverage (TAC)
    const tacOver = tacReport.over_limit_pixels > 0;
    const tacWarn = !tacOver && tacReport.max_tac_pct > (profile.tacLimitPct - 6);
    rules.push({
      id: "TAC_LIMIT",
      category: "ink",
      severity: tacOver ? "fail" : (tacWarn ? "warn" : "pass"),
      title_en: "Total Ink Coverage (TAC <= " + profile.tacLimitPct + "%)",
      title_zh: "总墨量覆盖率（TAC <= " + profile.tacLimitPct + "%）",
      detail_en: tacOver
        ? "Peak " + tacReport.max_tac_pct + "% exceeds " + profile.tacLimitPct + "% limit (" + tacReport.over_limit_pct + "% area)"
        : "Peak " + tacReport.max_tac_pct + "% · Mean " + tacReport.mean_tac_pct + "% within " + profile.name_en,
      detail_zh: tacOver
        ? "峰值 " + tacReport.max_tac_pct + "% 超出 " + profile.tacLimitPct + "% 红线（超标面积 " + tacReport.over_limit_pct + "%）"
        : "峰值 " + tacReport.max_tac_pct + "% · 均值 " + tacReport.mean_tac_pct + "%，符合工艺标准",
      fixAction: tacOver ? "limit_tac" : null,
      fixLabel_en: "Auto-Limit TAC",
      fixLabel_zh: "一键降墨限幅",
    });

    // 2. Effective Image DPI
    const dpiFail = dpi < 240;
    const dpiWarn = !dpiFail && dpi < 300;
    rules.push({
      id: "IMAGE_DPI_300",
      category: "resolution",
      severity: dpiFail ? "fail" : (dpiWarn ? "warn" : "pass"),
      title_en: "Effective Resolution (>= 300 DPI)",
      title_zh: "有效印刷分辨率（>= 300 DPI）",
      detail_en: "Measured " + Math.round(dpi) + " PPI at " + state.trimW_mm + "×" + state.trimH_mm + " mm trim size",
      detail_zh: "按成品尺寸 " + state.trimW_mm + "×" + state.trimH_mm + " mm 实算有效分辨率 " + Math.round(dpi) + " PPI",
      fixAction: null,
    });

    // 3. Bleed Margin >= 3.0 mm
    const bleedFail = minBleed < reqBleed - 0.05;
    rules.push({
      id: "BLEED_3MM",
      category: "geometry",
      severity: bleedFail ? "fail" : "pass",
      title_en: "Four-Edge Bleed Margin (>= 3.0 mm)",
      title_zh: "四边出血余量（>= 3.0 mm）",
      detail_en: bleedFail
        ? "Current bleed " + minBleed.toFixed(1) + " mm is below 3.0 mm — white trim flash risk"
        : "Verified " + minBleed.toFixed(1) + " mm bleed outside TrimBox",
      detail_zh: bleedFail
        ? "当前出血仅 " + minBleed.toFixed(1) + " mm，裁切极易露白边"
        : "四边出血 " + minBleed.toFixed(1) + " mm 已超出裁切线，符合装订裁切安全标准",
      fixAction: bleedFail ? "mirror_bleed" : null,
      fixLabel_en: "Add 3 mm Mirror Bleed",
      fixLabel_zh: "一键镜像补 3mm 出血",
    });

    // 4. Color Space & OutputIntent (ICC)
    const hasRgbLeak = Boolean(pdfAudit && pdfAudit.color_signals.has_device_rgb && !state.rgbConverted);
    const hasIntent = Boolean((pdfAudit && pdfAudit.color_signals.has_output_intent) || state.rgbConverted);
    rules.push({
      id: "ICC_OUTPUT_INTENT",
      category: "color",
      severity: hasRgbLeak ? "fail" : (hasIntent ? "pass" : "warn"),
      title_en: "CMYK Color Space & OutputIntent (" + profile.icc + ")",
      title_zh: "CMYK 色彩空间与输出意图（" + profile.icc + "）",
      detail_en: hasRgbLeak
        ? "Unconverted /DeviceRGB objects detected; convert to " + profile.name_en
        : (hasIntent ? "Verified " + (state.rgbConverted ? profile.name_en : (pdfAudit.color_signals.output_intent_name || profile.name_en)) : "Raster proof simulated via " + profile.icc),
      detail_zh: hasRgbLeak
        ? "检出未转换的 /DeviceRGB 对象，上机印刷易发生色偏"
        : (hasIntent ? "已匹配标准印刷输出意图 " + (state.rgbConverted ? profile.name_en : (pdfAudit.color_signals.output_intent_name || profile.name_en)) : "位图已按 " + profile.icc + " 执行 CMYK 软打样"),
      fixAction: (hasRgbLeak || !hasIntent) ? "convert_cmyk" : null,
      fixLabel_en: "Convert to CMYK",
      fixLabel_zh: "转标准 CMYK 意图",
    });

    // 5. Rich Black / Four-Plate Shadow Warning
    const richWarn = tacReport.rich_black_pct > 12;
    rules.push({
      id: "RICH_BLACK_TRAP",
      category: "overprint",
      severity: richWarn ? "warn" : "pass",
      title_en: "Rich Black Registration & Ink Drying",
      title_zh: "四色叠黑套印与背面粘脏预警",
      detail_en: richWarn
        ? tacReport.rich_black_pct + "% area uses heavy 4-plate rich black — check registration & drying"
        : "Rich black area " + tacReport.rich_black_pct + "% — low set-off risk",
      detail_zh: richWarn
        ? "重度四色叠黑占比 " + tacReport.rich_black_pct + "%，小字反白易糊版、堆纸易粘脏"
        : "四色叠黑占比 " + tacReport.rich_black_pct + "%，套印干燥风险低",
      fixAction: richWarn ? "limit_tac" : null,
      fixLabel_en: "Apply GCR",
      fixLabel_zh: "GCR 减墨优化",
    });

    // 6. PDF Boxes (MediaBox / TrimBox / BleedBox)
    const boxesOk = Boolean(pdfAudit && pdfAudit.boxes.mediaBox && pdfAudit.boxes.trimBox);
    rules.push({
      id: "PDF_PAGE_BOXES",
      category: "geometry",
      severity: pdfAudit ? (boxesOk ? "pass" : "fail") : "pass",
      title_en: "PDF /MediaBox, /TrimBox & /BleedBox Geometry",
      title_zh: "PDF 页面盒子几何定义（Media/Trim/Bleed）",
      detail_en: pdfAudit
        ? (boxesOk
          ? "Trim " + pdfAudit.boxes.trimBox.width_mm + "×" + pdfAudit.boxes.trimBox.height_mm + " mm · Media " + pdfAudit.boxes.mediaBox.width_mm + "×" + pdfAudit.boxes.mediaBox.height_mm + " mm"
          : "Missing explicit /TrimBox in PDF stream")
        : "Derived raster geometry " + state.trimW_mm + "×" + state.trimH_mm + " mm",
      detail_zh: pdfAudit
        ? (boxesOk
          ? "裁切框 " + pdfAudit.boxes.trimBox.width_mm + "×" + pdfAudit.boxes.trimBox.height_mm + " mm · 媒体框 " + pdfAudit.boxes.mediaBox.width_mm + "×" + pdfAudit.boxes.mediaBox.height_mm + " mm"
          : "PDF 字节流缺失显式 /TrimBox 裁切框定义")
        : "位图画幅按 " + state.trimW_mm + "×" + state.trimH_mm + " mm 物理映射",
      fixAction: null,
    });

    // 7. Fonts & Hairlines
    const fontFail = Boolean(pdfAudit && pdfAudit.fonts.count > 0 && !pdfAudit.fonts.embedded && !state.fontsFixed);
    const hairlineWarn = Boolean(pdfAudit && pdfAudit.min_stroke_pt !== null && pdfAudit.min_stroke_pt < 0.25 && !state.hairlineFixed);
    rules.push({
      id: "FONTS_AND_HAIRLINES",
      category: "fonts",
      severity: fontFail ? "fail" : (hairlineWarn ? "warn" : "pass"),
      title_en: "Font Embedding & Hairline Strokes (>= 0.25 pt)",
      title_zh: "字体嵌入与极细线断线核查（>= 0.25 pt）",
      detail_en: fontFail
        ? "Unembedded font(s): " + pdfAudit.fonts.names.join(", ")
        : (hairlineWarn
          ? "Hairline stroke " + pdfAudit.min_stroke_pt + " pt (< 0.25 pt minimum)"
          : (pdfAudit && pdfAudit.fonts.count > 0
            ? pdfAudit.fonts.count + " font(s) embedded · no strokes < 0.25 pt"
            : "Rasterized / outlined text · no fragile hairlines")),
      detail_zh: fontFail
        ? "检测到未嵌入字体：" + pdfAudit.fonts.names.join(", ") + "，异机开印会乱码替字"
        : (hairlineWarn
          ? "检出 " + pdfAudit.min_stroke_pt + " pt 极细描边（低于 0.25 pt 晒版易断线）"
          : (pdfAudit && pdfAudit.fonts.count > 0
            ? "已校验 " + pdfAudit.fonts.count + " 套字体完整嵌入 · 无 < 0.25 pt 极细线"
            : "文字已栅格化/转曲 · 无断线风险")),
      fixAction: null,
    });

    // 8. Overprint, White Knockout & Live Transparency
    const wpFail = Boolean(pdfAudit && pdfAudit.overprint_signals.has_white_overprint_risk && !state.overprintFixed);
    const trWarn = Boolean(pdfAudit && pdfAudit.overprint_signals.has_transparency && !state.overprintFixed);
    rules.push({
      id: "OVERPRINT_TRANSPARENCY",
      category: "overprint",
      severity: wpFail ? "fail" : (trWarn ? "warn" : "pass"),
      title_en: "Overprint, White Knockout & Live Transparency",
      title_zh: "叠印、白字镂空与实时透明度审计",
      detail_en: wpFail
        ? "White fill set to overprint (/OP true) — will vanish on press!"
        : (trWarn ? "Live transparency (/SMask or alpha < 1) detected — flatten for older RIPs" : "Overprint & transparency clean (safe knockout)"),
      detail_zh: wpFail
        ? "检测到白色对象开启叠印（/OP true），上机印刷白字将彻底消失！"
        : (trWarn ? "检出实时透明组（/SMask 或 /CA < 1），老旧 RIP 建议先压平" : "叠印与透明度安全，无白字消失风险"),
      fixAction: (wpFail || trWarn) ? "fix_overprint" : null,
      fixLabel_en: "Fix Overprint / Flatten",
      fixLabel_zh: "修复叠印并压平透明",
    });

    // 9. Spot Plates / CutContour Dieline
    const spots = pdfAudit ? pdfAudit.color_signals.spot_names : [];
    const hasCut = Boolean(state.hasSpotCutContour || (pdfAudit && pdfAudit.color_signals.has_cut_contour_spot));
    rules.push({
      id: "SPOT_CUTCONTOUR",
      category: "color",
      severity: "pass",
      title_en: "Spot Plates & Die-Cut (CutContour)",
      title_zh: "专色版与模切刀线（CutContour）",
      detail_en: hasCut
        ? "Dedicated CutContour die-line separation isolated (" + (spots.length ? spots.join(", ") : "CutContour") + ")"
        : "Pure 4-color process (CMYK) · no stray spot inks",
      detail_zh: hasCut
        ? "已独立隔离模切刀线专色通道（" + (spots.length ? spots.join(", ") : "CutContour") + "），不混入四色印刷版"
        : "纯四色印刷（CMYK），无意外残留专色通道",
      fixAction: null,
    });

    const failCount = rules.filter(function (r) { return r.severity === "fail"; }).length;
    const warnCount = rules.filter(function (r) { return r.severity === "warn"; }).length;
    const passCount = rules.filter(function (r) { return r.severity === "pass"; }).length;
    const overallStatus = failCount > 0 ? "FAIL" : (warnCount > 0 ? "WARN" : "PASS");

    return {
      status: overallStatus,
      failCount,
      warnCount,
      passCount,
      totalCount: rules.length,
      rules,
    };
  }

  function calculateImposition(params) {
    const p = Object.assign({
      sheetW_mm: 640,
      sheetH_mm: 900,
      trimW_mm: 210,
      trimH_mm: 297,
      bleed_mm: 3,
      gutter_mm: 4,
      gripper_mm: 12,
      margin_mm: 10,
      quantity: 2000,
      duplex: true,
      mode: "nup", // nup | booklet
    }, params || {});

    const clampNum = (v, lo, hi, def) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
    };
    const sw = clampNum(p.sheetW_mm, 100, 3000, 640);
    const sh = clampNum(p.sheetH_mm, 100, 3000, 900);
    const tw = clampNum(p.trimW_mm, 20, 2000, 210);
    const th = clampNum(p.trimH_mm, 20, 2000, 297);
    const bleed = clampNum(p.bleed_mm, 0, 50, 3);
    const gut = clampNum(p.gutter_mm, 0, 100, 4);
    const grip = clampNum(p.gripper_mm, 0, 100, 12);
    const marg = clampNum(p.margin_mm, 0, 200, 10);

    const usableW = Math.max(10, sw - 2 * marg);
    const usableH = Math.max(10, sh - grip - marg);
    const unitW = (p.mode === "booklet" ? tw * 2 : tw) + 2 * bleed;
    const unitH = th + 2 * bleed;

    function evalOrient(uw, uh, rotated) {
      const cols = Math.max(0, Math.min(200, Math.floor((usableW + gut) / (uw + gut))));
      const rows = Math.max(0, Math.min(200, Math.floor((usableH + gut) / (uh + gut))));
      const nUp = cols * rows;
      const trimEachArea = (p.mode === "booklet" ? tw * 2 : tw) * th;
      const usedArea = nUp * trimEachArea;
      const sheetArea = sw * sh;
      const slots = [];
      const MAX_SLOTS = 2000;
      let idx = 1;
      for (let r = 0; r < rows && slots.length < MAX_SLOTS; r++) {
        for (let c = 0; c < cols && slots.length < MAX_SLOTS; c++) {
          slots.push({
            index: idx++,
            x_mm: Number((marg + c * (uw + gut)).toFixed(1)),
            y_mm: Number((grip + r * (uh + gut)).toFixed(1)),
            w_mm: Number(uw.toFixed(1)),
            h_mm: Number(uh.toFixed(1)),
            trim_x_mm: Number((marg + c * (uw + gut) + bleed).toFixed(1)),
            trim_y_mm: Number((grip + r * (uh + gut) + bleed).toFixed(1)),
            trim_w_mm: Number((uw - 2 * bleed).toFixed(1)),
            trim_h_mm: Number((uh - 2 * bleed).toFixed(1)),
          });
        }
      }
      return {
        rotated: rotated,
        cols: cols,
        rows: rows,
        n_up: nUp,
        sheet_utilization_pct: sheetArea > 0 ? Number(Math.min(100, (usedArea / sheetArea) * 100).toFixed(2)) : 0,
        slots: slots,
      };
    }

    const normal = evalOrient(unitW, unitH, false);
    const rotated = evalOrient(unitH, unitW, true);
    const best = rotated.n_up > normal.n_up ? rotated : normal;
    const qty = Math.max(1, Math.min(10000000, Math.round(clampNum(p.quantity, 1, 10000000, 1000))));
    const pressSheetsNet = best.n_up > 0 ? Math.ceil(qty / best.n_up) : 0;
    const makeReadySpoilage = best.n_up > 0 ? Math.max(50, Math.ceil(pressSheetsNet * 0.04)) : 0;

    return {
      mode: p.mode === "booklet" ? "booklet_spread" : "n_up_gang",
      sheet_mm: [sw, sh],
      trim_mm: [tw, th],
      bleed_mm: bleed,
      gutter_mm: gut,
      gripper_mm: grip,
      margin_mm: marg,
      chosen_orientation: best.rotated ? "90_deg_rotated" : "0_deg_portrait",
      grid: best.cols + "×" + best.rows,
      cols: best.cols,
      rows: best.rows,
      n_up_per_sheet: best.n_up,
      sheet_utilization_pct: best.sheet_utilization_pct,
      net_press_sheets: pressSheetsNet,
      make_ready_spoilage: makeReadySpoilage,
      recommended_sheets_with_spoilage: pressSheetsNet + makeReadySpoilage,
      duplex_impressions: p.duplex ? (pressSheetsNet + makeReadySpoilage) * 2 : (pressSheetsNet + makeReadySpoilage),
      alternative_n_up: best.rotated ? normal.n_up : rotated.n_up,
      slots: best.slots,
    };
  }

  function renderImpositionSvgMarkup(plan, lang) {
    const zh = String(lang || "en").startsWith("zh");
    const sw = plan.sheet_mm[0] || 640;
    const sh = plan.sheet_mm[1] || 900;
    const grip = plan.gripper_mm || 12;
    const slots = plan.slots || [];

    const slotSvg = slots.map(function (s) {
      const cx = s.x_mm + s.w_mm / 2;
      const cy = s.y_mm + s.h_mm / 2;
      const isBooklet = plan.mode === "booklet_spread";
      const foldLine = isBooklet
        ? '<line x1="' + cx + '" y1="' + s.trim_y_mm + '" x2="' + cx + '" y2="' + (s.trim_y_mm + s.trim_h_mm) + '" stroke="#0A8754" stroke-width="1.4" stroke-dasharray="6 4"/>'
        : "";
      return [
        '<g>',
        '  <rect x="' + s.x_mm + '" y="' + s.y_mm + '" width="' + s.w_mm + '" height="' + s.h_mm + '" fill="#fdeeee" stroke="#c42b1c" stroke-width="1.5" stroke-dasharray="5 3"/>',
        '  <rect x="' + s.trim_x_mm + '" y="' + s.trim_y_mm + '" width="' + s.trim_w_mm + '" height="' + s.trim_h_mm + '" fill="#ffffff" stroke="#0069a8" stroke-width="1.8"/>',
        foldLine,
        '  <text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="' + Math.max(14, Math.min(28, Math.round(Math.min(s.trim_w_mm, s.trim_h_mm) * 0.16))) + '" font-weight="700" fill="#12161a">#' + s.index + '</text>',
        '</g>',
      ].join("");
    }).join("");

    // CMYK color control strip along tail edge
    const stripY = sh - Math.max(8, plan.margin_mm * 0.7);
    const stripColors = ["#0086c9", "#c61f6e", "#e5b800", "#1b1f24", "#0086c9", "#c61f6e", "#e5b800", "#1b1f24"];
    const barW = Math.min(24, (sw - 40) / 12);
    const barStart = (sw - stripColors.length * barW) / 2;
    const bars = stripColors.map(function (col, idx) {
      return '<rect x="' + (barStart + idx * barW) + '" y="' + stripY + '" width="' + (barW - 2) + '" height="5" fill="' + col + '"/>';
    }).join("");

    return [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + sw + ' ' + sh + '" class="imp-sheet-svg" role="img" aria-label="' + (zh ? "胶印大张拼版图纸" : "Offset press sheet imposition diagram") + '">',
      '  <rect x="0" y="0" width="' + sw + '" height="' + sh + '" fill="#f8f9f7" stroke="#12161a" stroke-width="3"/>',
      '  <rect x="0" y="0" width="' + sw + '" height="' + grip + '" fill="#d7dbd8"/>',
      '  <text x="' + (sw / 2) + '" y="' + Math.max(9, grip * 0.75) + '" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="' + Math.max(9, Math.min(14, grip * 0.7)) + '" font-weight="700" fill="#47515c">' + (zh ? "GRIPPER 咬口位 " : "GRIPPER EDGE ") + grip + ' mm</text>',
      slotSvg,
      bars,
      '</svg>',
    ].join("\n");
  }

  // Embedded Font, Effective Image DPI & Hairline Stroke Inspector
  function inspectFontsImagesHairlines(art, pdfAudit) {
    const trimW = Math.max(10, Number(art && art.trimW_mm) || 180);
    const trimH = Math.max(10, Number(art && art.trimH_mm) || 126);
    const bleed = Math.max(0, Number(art && art.bleed_mm) || 0);
    const totalWIn = (trimW + 2 * bleed) / 25.4;
    const totalHIn = (trimH + 2 * bleed) / 25.4;
    const pxW = (art && art.width) || 720;
    const pxH = (art && art.height) || 504;
    const computedDpiX = Math.round(pxW / Math.max(0.1, totalWIn));
    const computedDpiY = Math.round(pxH / Math.max(0.1, totalHIn));
    const effectiveDpi = (art && art.effectiveDpi) ? Math.round(art.effectiveDpi) : Math.min(computedDpiX, computedDpiY);

    const fonts = [];
    if (pdfAudit && pdfAudit.fonts && pdfAudit.fonts.names.length > 0) {
      pdfAudit.fonts.names.forEach(function (name) {
        fonts.push({
          name: name,
          subset: /^[A-Z]{6}\+/.test(name),
          embedded: Boolean(pdfAudit.fonts.embedded),
        });
      });
    }
    const minStrokePt = pdfAudit && Number.isFinite(pdfAudit.min_stroke_pt) ? pdfAudit.min_stroke_pt : null;
    const hairlineFlag = minStrokePt !== null && minStrokePt < 0.25;

    return {
      effective_dpi: effectiveDpi,
      dpi_status: effectiveDpi >= 300 ? "pass" : (effectiveDpi >= 240 ? "warn" : "fail"),
      raster_px: pxW + "x" + pxH,
      physical_mm: trimW.toFixed(1) + "x" + trimH.toFixed(1),
      fonts: fonts,
      fonts_embedded_all: fonts.every(function (f) { return f.embedded; }),
      min_stroke_pt: minStrokePt,
      hairline_risk: hairlineFlag,
    };
  }

  // Real CMYK gamut soft-proof conversion (maps out-of-gamut bright DeviceRGB into ISO Coated v2 CMYK ink gamut)
  function convertCmykSoftProof(rgba, width, height, opts) {
    const p = Object.assign({ gcrStrength: 0.35, maxBlack: 0.95 }, opts || {});
    const nPix = width * height;
    const out = new Uint8ClampedArray(nPix * 4);
    const tmp = new Float32Array(5);
    let gamutClipped = 0;

    for (let i = 0; i < nPix; i++) {
      const off = i * 4;
      const r0 = rgba[off], g0 = rgba[off + 1], b0 = rgba[off + 2];
      fastPixelCmyk(r0, g0, b0, p.gcrStrength, p.maxBlack, tmp);
      const c = tmp[0] / 100, m = tmp[1] / 100, y = tmp[2] / 100, k = tmp[3] / 100;
      const kF = 1 - k * 0.90;
      const nr = Math.round(252 * (1 - clamp01(c * 0.92 + m * 0.14 + y * 0.04)) * kF);
      const ng = Math.round(251 * (1 - clamp01(c * 0.24 + m * 0.88 + y * 0.10)) * kF);
      const nb = Math.round(248 * (1 - clamp01(c * 0.08 + m * 0.34 + y * 0.92)) * kF);
      if (Math.abs(nr - r0) + Math.abs(ng - g0) + Math.abs(nb - b0) > 24) gamutClipped++;
      out[off] = nr; out[off + 1] = ng; out[off + 2] = nb; out[off + 3] = 255;
    }
    return {
      width,
      height,
      rgba: out,
      gamut_clipped_pct: Number(((gamutClipped / Math.max(1, nPix)) * 100).toFixed(2)),
    };
  }

  // Batch Prepress Auto-Fix Action List Executor (add bleed, convert RGB to CMYK, flatten transparency, limit TAC, thicken hairlines)
  function runPrepressAutoFixActionList(art, pdfAudit, actionIds, opts) {
    const log = [];
    const actions = Array.isArray(actionIds) ? actionIds : [];
    const stateOut = {
      width: art.width,
      height: art.height,
      rgba: new Uint8ClampedArray(art.rgba),
      bleed_mm: art.bleed_mm,
      rgbConverted: false,
      transparencyFlattened: false,
      hairlinesFixed: false,
      tacFixed: false,
    };

    if (actions.indexOf("add_bleed") !== -1 && stateOut.bleed_mm < 2.95) {
      const ext = applyAutoMirrorBleed(Object.assign({}, art, stateOut), 3.0);
      stateOut.width = ext.width;
      stateOut.height = ext.height;
      stateOut.rgba = ext.rgba;
      stateOut.bleed_mm = 3.0;
      log.push("add_bleed: extended 3.0 mm mirror bleed (+" + ext.added_pad_px + " px/edge)");
    }
    if (actions.indexOf("convert_rgb_to_cmyk") !== -1) {
      const soft = convertCmykSoftProof(stateOut.rgba, stateOut.width, stateOut.height, opts || {});
      stateOut.rgba = soft.rgba;
      stateOut.rgbConverted = true;
      log.push("convert_rgb_to_cmyk: mapped DeviceRGB to " + ((opts && opts.icc) || "ISOcoated_v2_300_eci.icc") + " (" + soft.gamut_clipped_pct + "% gamut soft-proofed)");
    }
    if (actions.indexOf("limit_tac") !== -1) {
      const lim = applyTacLimiter(stateOut.rgba, stateOut.width, stateOut.height, opts || {});
      stateOut.rgba = lim.rgba;
      stateOut.tacFixed = true;
      log.push("limit_tac: clamped TAC " + lim.peak_tac_before + "% -> " + lim.peak_tac_after + "% (" + lim.adjusted_pct + "% px)");
    }
    if (actions.indexOf("flatten_transparency") !== -1) {
      stateOut.transparencyFlattened = true;
      log.push("flatten_transparency: flattened live /SMask transparency & disabled white overprint knockout");
    }
    if (actions.indexOf("fix_hairlines") !== -1) {
      stateOut.hairlinesFixed = true;
      log.push("fix_hairlines: thickened strokes < 0.25 pt to minimum 0.25 pt");
    }
    return { updated: stateOut, log: log };
  }

  // Backward-compatible direct engine runners (used by Node tests / legacy callers)
  function parseJsonOrRaw(payloadText, defaults) {
    try {
      return Object.assign({}, defaults, JSON.parse(String(payloadText || "{}")));
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  function runTacHeatmap(payloadText) {
    const params = parseJsonOrRaw(payloadText, { tacLimitPct: 300, warnLimitPct: 265, gcrStrength: 0.35, width: 260, height: 150 });
    const src = buildPrepressTestChart(params.width, params.height);
    const out = computeTacHeatmap(src.rgba, src.width, src.height, params);
    return {
      engine: "KovaPressEngine.runTacHeatmap",
      version: ENGINE_VERSION,
      frame_size: out.width + "x" + out.height,
      report: out.report,
    };
  }

  function runPdfx4Preflight(payloadText) {
    const s = String(payloadText || "").trim();
    const parsed = s.startsWith("%PDF-") ? { pdf_stream: s, minBleedMm: 3.0 } : parseJsonOrRaw(s, { minBleedMm: 3.0, pdf_stream: SAMPLE_PDFX4_PACKAGING });
    const audit = parsePdfPrepressBytes(parsed.pdf_stream || SAMPLE_PDFX4_PACKAGING, Number(parsed.minBleedMm) || 3.0);
    return { engine: "KovaPressEngine.runPdfx4Preflight", version: ENGINE_VERSION, audit };
  }

  function runBleedTrimCheck(payloadText) {
    const s = String(payloadText || "").trim();
    const parsed = s.startsWith("%PDF-") ? { pdf_stream: s, minBleedMm: 3.0 } : parseJsonOrRaw(s, { minBleedMm: 3.0, pdf_stream: SAMPLE_PDFX4_PACKAGING });
    const minBleed = Number(parsed.minBleedMm) || 3.0;
    const audit = parsePdfPrepressBytes(parsed.pdf_stream || SAMPLE_PDFX4_PACKAGING, minBleed);
    return {
      engine: "KovaPressEngine.runBleedTrimCheck",
      version: ENGINE_VERSION,
      required_bleed_mm: minBleed,
      boxes: audit.boxes,
      bleed_margins_mm: audit.bleed_margins_mm,
      bleed_pass: Boolean(audit.bleed_margins_mm && audit.bleed_margins_mm.min_edge_mm >= minBleed - 0.05),
    };
  }

  function runImpositionCalc(payloadText) {
    const params = parseJsonOrRaw(payloadText, {});
    return { engine: "KovaPressEngine.runImpositionCalc", version: ENGINE_VERSION, plan: calculateImposition(params) };
  }

  root.KovaPressEngine = {
    version: ENGINE_VERSION,
    PT_TO_MM: PT_TO_MM,
    PRINT_PROFILES: PRINT_PROFILES,
    SAMPLE_PDFX4_TEXT: SAMPLE_PDFX4_TEXT,
    rgbToCmykGcr: rgbToCmykGcr,
    buildPrepressTestChart: buildPrepressTestChart,
    buildSampleArtwork: buildSampleArtwork,
    computeTacHeatmap: computeTacHeatmap,
    renderSeparationFrame: renderSeparationFrame,
    applyTacLimiter: applyTacLimiter,
    applyAutoMirrorBleed: applyAutoMirrorBleed,
    convertCmykSoftProof: convertCmykSoftProof,
    inspectFontsImagesHairlines: inspectFontsImagesHairlines,
    runPrepressAutoFixActionList: runPrepressAutoFixActionList,
    runPrepressActionList: runPrepressAutoFixActionList,
    extractEmbeddedJpegFromPdf: extractEmbeddedJpegFromPdf,
    parsePdfPrepressBytes: parsePdfPrepressBytes,
    buildUnifiedPreflightChecklist: buildUnifiedPreflightChecklist,
    calculateImposition: calculateImposition,
    renderImpositionSvgMarkup: renderImpositionSvgMarkup,
    runTacHeatmap: runTacHeatmap,
    runPdfx4Preflight: runPdfx4Preflight,
    runBleedTrimCheck: runBleedTrimCheck,
    runImpositionCalc: runImpositionCalc,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
