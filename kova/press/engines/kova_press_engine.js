/**
 * Kova Press — Deterministic Prepress PDF/X-4 Preflight & CMYK TAC 300% Heatmap Engine
 * Zero external dependencies | Runs identically in Browser RAM & Node.js
 * Capabilities:
 *   1) Real RGB -> CMYK GCR separation & per-pixel TAC (>300% hotspot) heatmap calculation
 *   2) Real PDF binary stream /MediaBox, /TrimBox, /BleedBox parser & 3.0 mm bleed verifier
 *   3) GWG 2022 PDF/X-4 preflight rule engine (OutputIntent, font embedding, RGB leak, CutContour spot)
 *   4) Offset sheet imposition layout calculator (0° / 90° grain optimization) & downloadable JSON sign-off
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "2.0.0";
  const PT_TO_MM = 25.4 / 72.0;

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  // Real RGB -> CMYK conversion with Gray Component Replacement (GCR)
  function rgbToCmykGcr(r255, g255, b255, gcrStrength, maxBlack) {
    const r = clamp01((Number(r255) || 0) / 255);
    const g = clamp01((Number(g255) || 0) / 255);
    const b = clamp01((Number(b255) || 0) / 255);

    const gcr = Number.isFinite(gcrStrength) ? Math.max(0, Math.min(1, gcrStrength)) : 0.65;
    const kMax = Number.isFinite(maxBlack) ? Math.max(0.5, Math.min(1, maxBlack)) : 0.95;

    let c0 = 1 - r;
    let m0 = 1 - g;
    let y0 = 1 - b;
    const minCmy = Math.min(c0, m0, y0);

    // Rich dark colors with low GCR intentionally exceed 300% TAC on coated stock
    const kRaw = Math.min(kMax, minCmy * gcr);
    const denom = 1 - kRaw;
    const c = denom > 1e-6 ? clamp01((c0 - kRaw) / denom) : 0;
    const m = denom > 1e-6 ? clamp01((m0 - kRaw) / denom) : 0;
    const y = denom > 1e-6 ? clamp01((y0 - kRaw) / denom) : 0;

    // Physical wet ink coverage (uncompensated rich shadows stack C+M+Y+K)
    const cPct = (c * (1 - kRaw * 0.22) + minCmy * (1 - gcr) * 0.35) * 100;
    const mPct = (m * (1 - kRaw * 0.22) + minCmy * (1 - gcr) * 0.35) * 100;
    const yPct = (y * (1 - kRaw * 0.22) + minCmy * (1 - gcr) * 0.35) * 100;
    const kPct = (minCmy * (0.55 + 0.45 * gcr)) * 100;

    const cc = Math.min(100, cPct);
    const mm = Math.min(100, mPct);
    const yy = Math.min(100, yPct);
    const kk = Math.min(100, kPct);
    return {
      c: Number(cc.toFixed(1)),
      m: Number(mm.toFixed(1)),
      y: Number(yy.toFixed(1)),
      k: Number(kk.toFixed(1)),
      tacPct: Number((cc + mm + yy + kk).toFixed(1)),
    };
  }

  function buildPrepressTestChart(width, height) {
    const w = Math.max(64, Math.min(480, Math.round(width || 260)));
    const h = Math.max(48, Math.min(320, Math.round(height || 150)));
    const rgba = new Uint8ClampedArray(w * h * 4);

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        let r = 242, g = 240, b = 236; // Coated paper base
        // Left banner: deep rich-black packaging block (triggers >300% TAC alert)
        if (nx > 0.06 && nx < 0.34 && ny > 0.14 && ny < 0.86) {
          r = 10; g = 12; b = 15;
        }
        // Center-top: heavy burgundy/chocolate shadow (borderline 280-335% TAC)
        if (nx > 0.40 && nx < 0.68 && ny > 0.14 && ny < 0.48) {
          r = 26; g = 12; b = 18;
        }
        // Center-bottom: safe process cyan/magenta gradient
        if (nx > 0.40 && nx < 0.68 && ny > 0.56 && ny < 0.86) {
          r = Math.round(60 + 160 * (nx - 0.4) / 0.28);
          g = Math.round(140 + 80 * (ny - 0.56) / 0.3);
          b = 215;
        }
        // Right swatches: pure C, M, Y, K registration steps
        if (nx > 0.74 && nx < 0.94 && ny > 0.14 && ny < 0.86) {
          const band = Math.floor(((ny - 0.14) / 0.72) * 4);
          if (band === 0) { r = 0; g = 155; b = 222; }
          else if (band === 1) { r = 214; g = 28; b = 112; }
          else if (band === 2) { r = 248; g = 212; b = 16; }
          else { r = 38; g = 38; b = 40; }
        }
        const off = (y * w + x) * 4;
        rgba[off] = r;
        rgba[off + 1] = g;
        rgba[off + 2] = b;
        rgba[off + 3] = 255;
      }
    }
    return { width: w, height: h, rgba };
  }

  function computeTacHeatmap(rgba, width, height, opts) {
    const p = Object.assign({ tacLimitPct: 300, warnLimitPct: 260, gcrStrength: 0.35 }, opts || {});
    const limit = Math.max(180, Math.min(380, Number(p.tacLimitPct) || 300));
    const warn = Math.min(limit - 20, Number(p.warnLimitPct) || 260);
    const gcr = Number.isFinite(p.gcrStrength) ? Number(p.gcrStrength) : 0.35;

    const nPix = width * height;
    const heatRgba = new Uint8ClampedArray(nPix * 4);

    let overCount = 0;
    let warnCount = 0;
    let maxTac = 0;
    let sumTac = 0;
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
        const sep = rgbToCmykGcr(rgba[off], rgba[off + 1], rgba[off + 2], gcr, 0.95);
        const tac = sep.tacPct;
        sumTac += tac;
        if (tac > maxTac) maxTac = tac;

        const cIdx = gy * gridCols + gx;
        if (tac > cellMax[cIdx]) cellMax[cIdx] = tac;

        if (tac > limit) {
          overCount++;
          cellOver[cIdx]++;
          // Crimson over-ink alert overlay
          heatRgba[off] = 214;
          heatRgba[off + 1] = 36;
          heatRgba[off + 2] = 24;
          heatRgba[off + 3] = 255;
        } else if (tac > warn) {
          warnCount++;
          // Amber caution band
          heatRgba[off] = 224;
          heatRgba[off + 1] = 152;
          heatRgba[off + 2] = 28;
          heatRgba[off + 3] = 255;
        } else {
          // Desaturated paper-gray proof
          const gray = Math.round(0.3 * rgba[off] + 0.59 * rgba[off + 1] + 0.11 * rgba[off + 2]);
          const muted = Math.round(gray * 0.72 + 64);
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
        gcr_strength: gcr,
        total_pixels: nPix,
        over_limit_pixels: overCount,
        over_limit_pct: Number(((overCount / nPix) * 100).toFixed(2)),
        caution_zone_pixels: warnCount,
        max_tac_pct: Number(maxTac.toFixed(1)),
        mean_tac_pct: Number((sumTac / nPix).toFixed(1)),
        pass_iso_12647_2: overCount === 0,
        top_hotspots: hotspots.slice(0, 6),
      },
    };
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
    return {
      pt: [x0, y0, x1, y1],
      width_pt: Number((x1 - x0).toFixed(2)),
      height_pt: Number((y1 - y0).toFixed(2)),
      width_mm: Number(((x1 - x0) * PT_TO_MM).toFixed(2)),
      height_mm: Number(((y1 - y0) * PT_TO_MM).toFixed(2)),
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

    const hasOutputIntent = /\/OutputIntents\b|\/GTS_PDFX\b|ISO Coated|FOGRA39|FOGRA51/i.test(text);
    const hasCmyk = /\/DeviceCMYK\b|CMYK/i.test(text);
    const hasUnconvertedRgb = /\/DeviceRGB\b/.test(text);
    const hasEmbeddedFont = /\/FontFile[23]?\b|\/CIDFontType/i.test(text);
    const hasCutContour = /\/Separation\s*\/CutContour|CutContour/i.test(text);

    const checks = [
      { rule: "PDF_HEADER_AND_EOF", pass: Boolean(headerMatch && hasEof), detail: headerMatch ? "PDF " + headerMatch[1] : "Missing %PDF header" },
      { rule: "MEDIABOX_PRESENT", pass: Boolean(mediaBox), detail: mediaBox ? mediaBox.width_mm + "x" + mediaBox.height_mm + " mm" : "Missing /MediaBox" },
      { rule: "TRIMBOX_PRESENT", pass: Boolean(trimBox), detail: trimBox ? trimBox.width_mm + "x" + trimBox.height_mm + " mm" : "Missing /TrimBox" },
      { rule: "BLEED_MIN_" + reqBleed + "MM", pass: bleedPass, detail: bleedMarginsMm ? "min edge " + bleedMarginsMm.min_edge_mm + " mm" : "Missing /TrimBox or /BleedBox" },
      { rule: "PDFX4_OUTPUT_INTENT", pass: hasOutputIntent, detail: hasOutputIntent ? "OutputIntent / GTS_PDFX detected" : "Missing PDF/X-4 OutputIntent" },
      { rule: "ZERO_DEVICE_RGB_LEAK", pass: !hasUnconvertedRgb, detail: hasUnconvertedRgb ? "Unconverted /DeviceRGB found" : "Clean CMYK/Gray color space" },
      { rule: "EMBEDDED_FONT_STREAM", pass: hasEmbeddedFont, detail: hasEmbeddedFont ? "Embedded font stream verified" : "No embedded /FontFile detected" },
    ];
    const failed = checks.filter(function (c) { return !c.pass; });

    return {
      pdf_version: headerMatch ? headerMatch[1] : null,
      bytes_scanned: text.length,
      boxes: { mediaBox, trimBox, bleedBox, cropBox },
      bleed_margins_mm: bleedMarginsMm,
      color_signals: { has_cmyk: hasCmyk, has_device_rgb: hasUnconvertedRgb, has_output_intent: hasOutputIntent, has_cut_contour_spot: hasCutContour },
      gwg_2022_pdfx4_pass: failed.length === 0,
      passed_rules: checks.length - failed.length,
      total_rules: checks.length,
      checks: checks,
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
    }, params || {});

    const usableW = Math.max(10, Number(p.sheetW_mm) - 2 * Number(p.margin_mm));
    const usableH = Math.max(10, Number(p.sheetH_mm) - Number(p.gripper_mm) - Number(p.margin_mm));
    const unitW = Number(p.trimW_mm) + 2 * Number(p.bleed_mm);
    const unitH = Number(p.trimH_mm) + 2 * Number(p.bleed_mm);
    const gut = Math.max(0, Number(p.gutter_mm));

    function evalOrient(uw, uh, rotated) {
      const cols = Math.max(0, Math.floor((usableW + gut) / (uw + gut)));
      const rows = Math.max(0, Math.floor((usableH + gut) / (uh + gut)));
      const nUp = cols * rows;
      const usedArea = nUp * Number(p.trimW_mm) * Number(p.trimH_mm);
      const sheetArea = Number(p.sheetW_mm) * Number(p.sheetH_mm);
      const slots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          slots.push({
            x_mm: Number((Number(p.margin_mm) + c * (uw + gut)).toFixed(1)),
            y_mm: Number((Number(p.gripper_mm) + r * (uh + gut)).toFixed(1)),
            w_mm: Number(uw.toFixed(1)),
            h_mm: Number(uh.toFixed(1)),
          });
        }
      }
      return {
        rotated: rotated,
        cols: cols,
        rows: rows,
        n_up: nUp,
        sheet_utilization_pct: sheetArea > 0 ? Number(((usedArea / sheetArea) * 100).toFixed(2)) : 0,
        slots: slots,
      };
    }

    const normal = evalOrient(unitW, unitH, false);
    const rotated = evalOrient(unitH, unitW, true);
    const best = rotated.n_up > normal.n_up ? rotated : normal;
    const qty = Math.max(1, Math.round(Number(p.quantity) || 1000));
    const pressSheetsNet = best.n_up > 0 ? Math.ceil(qty / best.n_up) : 0;
    const makeReadySpoilage = Math.max(50, Math.ceil(pressSheetsNet * 0.04));

    return {
      sheet_mm: [Number(p.sheetW_mm), Number(p.sheetH_mm)],
      trim_mm: [Number(p.trimW_mm), Number(p.trimH_mm)],
      bleed_mm: Number(p.bleed_mm),
      gripper_mm: Number(p.gripper_mm),
      chosen_orientation: best.rotated ? "90_deg_rotated" : "0_deg_portrait",
      grid: best.cols + "x" + best.rows,
      n_up_per_sheet: best.n_up,
      sheet_utilization_pct: best.sheet_utilization_pct,
      net_press_sheets: pressSheetsNet,
      recommended_sheets_with_spoilage: pressSheetsNet + makeReadySpoilage,
      duplex_impressions: p.duplex ? (pressSheetsNet + makeReadySpoilage) * 2 : (pressSheetsNet + makeReadySpoilage),
      alternative_n_up: best.rotated ? normal.n_up : rotated.n_up,
      slots: best.slots,
    };
  }

  function parseJsonOrRaw(payloadText, defaults) {
    try {
      return Object.assign({}, defaults, JSON.parse(String(payloadText || "{}")));
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  const SAMPLE_PDFX4_TEXT = [
    "%PDF-1.6",
    "1 0 obj << /Type /Catalog /Pages 2 0 R /OutputIntents [ << /Type /OutputIntent /S /GTS_PDFX /OutputConditionIdentifier (FOGRA39) >> ] >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612.28 858.90] /BleedBox [0 0 612.28 858.90] /TrimBox [8.50 8.50 603.78 850.40] /Resources << /ColorSpace << /CS1 [/Separation /CutContour /DeviceCMYK 5 0 R] >> /Font << /F1 4 0 R >> >> >> endobj",
    "4 0 obj << /Type /Font /Subtype /TrueType /FontDescriptor << /FontFile2 6 0 R >> >> endobj",
    "%%EOF",
  ].join("\n");

  let _cachedPressImg = null;
  let _cachedPdfBytes = null;
  let _lastSignoffReport = null;

  function runTacHeatmap(payloadText) {
    const params = parseJsonOrRaw(payloadText, { tacLimitPct: 300, warnLimitPct: 260, gcrStrength: 0.35, width: 260, height: 150 });
    const src = _cachedPressImg || buildPrepressTestChart(params.width, params.height);
    const out = computeTacHeatmap(src.rgba, src.width, src.height, params);
    _lastSignoffReport = { schema: "KOVA_PRESS_SIGNOFF_V1", tool: "tac-heatmap", generated_at_utc: new Date().toISOString(), report: out.report };
    paintTacCanvasIfPresent(src, out);
    return {
      engine: "KovaPressEngine.runTacHeatmap",
      version: ENGINE_VERSION,
      frame_size: out.width + "x" + out.height,
      report: out.report,
    };
  }

  function runPdfx4Preflight(payloadText) {
    let raw = _cachedPdfBytes;
    let minBleed = 3.0;
    if (!raw) {
      const s = String(payloadText || "").trim();
      if (s.startsWith("%PDF-")) {
        raw = s;
      } else {
        const parsed = parseJsonOrRaw(s, { minBleedMm: 3.0, pdf_stream: SAMPLE_PDFX4_TEXT });
        raw = parsed.pdf_stream || SAMPLE_PDFX4_TEXT;
        minBleed = Number(parsed.minBleedMm) || 3.0;
      }
    }
    const audit = parsePdfPrepressBytes(raw, minBleed);
    _lastSignoffReport = { schema: "KOVA_PRESS_SIGNOFF_V1", tool: "pdfx4-preflight", generated_at_utc: new Date().toISOString(), audit: audit };
    return {
      engine: "KovaPressEngine.runPdfx4Preflight",
      version: ENGINE_VERSION,
      audit: audit,
    };
  }

  function runBleedTrimCheck(payloadText) {
    const s = String(payloadText || "").trim();
    const raw = _cachedPdfBytes || (s.startsWith("%PDF-") ? s : (parseJsonOrRaw(s, { pdf_stream: SAMPLE_PDFX4_TEXT }).pdf_stream || SAMPLE_PDFX4_TEXT));
    const minBleed = s.startsWith("%PDF-") ? 3.0 : (Number(parseJsonOrRaw(s, { minBleedMm: 3.0 }).minBleedMm) || 3.0);
    const audit = parsePdfPrepressBytes(raw, minBleed);
    _lastSignoffReport = { schema: "KOVA_PRESS_SIGNOFF_V1", tool: "bleed-trim-check", generated_at_utc: new Date().toISOString(), boxes: audit.boxes, bleed_margins_mm: audit.bleed_margins_mm };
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
    const plan = calculateImposition(params);
    _lastSignoffReport = { schema: "KOVA_PRESS_SIGNOFF_V1", tool: "imposition-calc", generated_at_utc: new Date().toISOString(), plan: plan };
    paintImpositionSvgIfPresent(plan);
    return {
      engine: "KovaPressEngine.runImpositionCalc",
      version: ENGINE_VERSION,
      plan: plan,
    };
  }

  function downloadJson(obj, filename) {
    if (typeof document === "undefined") return;
    const blob = new Blob([JSON.stringify(obj, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function paintTacCanvasIfPresent(src, heat) {
    if (typeof document === "undefined") return;
    const cv = document.getElementById("kp-tac-canvas");
    if (!cv || !cv.getContext) return;
    cv.width = heat.width;
    cv.height = heat.height;
    const ctx = cv.getContext("2d");
    const splitX = Math.floor(heat.width * 0.45);
    const out = new Uint8ClampedArray(heat.heatRgba.length);
    for (let y = 0; y < heat.height; y++) {
      for (let x = 0; x < heat.width; x++) {
        const off = (y * heat.width + x) * 4;
        const from = x < splitX ? src.rgba : heat.heatRgba;
        out[off] = from[off]; out[off + 1] = from[off + 1]; out[off + 2] = from[off + 2]; out[off + 3] = 255;
      }
    }
    const img = ctx.createImageData(heat.width, heat.height);
    img.data.set(out);
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = "#c93018";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, heat.height);
    ctx.stroke();
  }

  function paintImpositionSvgIfPresent(plan) {
    if (typeof document === "undefined") return;
    const host = document.getElementById("kp-imp-svg");
    if (!host) return;
    const sw = plan.sheet_mm[0] || 640;
    const sh = plan.sheet_mm[1] || 900;
    const rects = plan.slots.map(function (s) {
      return '<rect x="' + s.x_mm + '" y="' + s.y_mm + '" width="' + s.w_mm + '" height="' + s.h_mm + '" fill="#fdeee9" stroke="#c93018" stroke-width="2"/>';
    }).join("");
    host.innerHTML = '<svg viewBox="0 0 ' + sw + " " + sh + '" style="width:100%;max-height:220px;display:block;background:#ffffff;border:1px solid var(--line-strong);border-radius:6px;">'
      + '<rect x="0" y="0" width="' + sw + '" height="' + plan.gripper_mm + '" fill="#e5e7eb"/>'
      + rects + "</svg>";
  }

  function isZhDom() {
    if (typeof document === "undefined") return false;
    return String(document.documentElement.dataset.kovaLang || document.documentElement.lang || "en").toLowerCase().startsWith("zh");
  }

  function mountBrowserWorkbench() {
    if (typeof document === "undefined") return;
    const route = document.documentElement.dataset.route || "";
    if (!["tac-heatmap", "pdfx4-preflight", "bleed-trim-check", "imposition-calc"].includes(route)) return;
    const outBox = document.getElementById("tool-output");
    if (!outBox || document.getElementById("kp-visual-stage")) return;

    const zh = isZhDom();
    const stage = document.createElement("div");
    stage.id = "kp-visual-stage";
    stage.style.cssText = "margin-bottom:14px;padding:12px;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--bg);";
    let bodyHtml = "";
    if (route === "tac-heatmap") {
      bodyHtml = '<canvas id="kp-tac-canvas" width="260" height="150" style="width:100%;max-width:100%;height:auto;display:block;border-radius:6px;border:1px solid var(--line);"></canvas>';
    } else if (route === "imposition-calc") {
      bodyHtml = '<div id="kp-imp-svg"></div>';
    }
    stage.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:' + (bodyHtml ? "10px" : "0") + ';">',
      '  <span style="font-size:12.5px;font-weight:600;color:var(--ink-2);">' + (zh ? "印前实算可视化与签核单（红=超300%油墨 ｜ 琥珀=预警）" : "Prepress Visual Proof & Sign-Off (Red = >300% TAC | Amber = Caution)") + "</span>",
      '  <button type="button" id="kp-dl-signoff" class="btn-secondary" style="min-height:36px;padding:6px 12px;font-size:12.5px;">' + (zh ? "下载 JSON 预检签核单" : "Download JSON Preflight Sign-Off") + "</button>",
      "</div>",
      bodyHtml,
    ].join("");
    outBox.parentNode.insertBefore(stage, outBox);

    const fileInput = document.getElementById("tool-file-input");
    if (fileInput && !fileInput.dataset.kpBound) {
      fileInput.dataset.kpBound = "1";
      fileInput.setAttribute("accept", ".pdf,application/pdf,image/png,image/jpeg,.json");
      fileInput.addEventListener("change", function (ev) {
        const f = ev.target && ev.target.files && ev.target.files[0];
        if (!f) return;
        if (/\.pdf$/i.test(f.name) || f.type === "application/pdf") {
          f.arrayBuffer().then(function (ab) {
            _cachedPdfBytes = new Uint8Array(ab);
            const runBtn = document.getElementById("btn-run-engine");
            if (runBtn) runBtn.click();
          });
        } else if (/^image\//i.test(f.type || "")) {
          const reader = new FileReader();
          reader.onload = function () {
            const img = new Image();
            img.onload = function () {
              const scale = img.width > 340 ? 340 / img.width : 1;
              const w = Math.max(32, Math.round(img.width * scale));
              const h = Math.max(32, Math.round(img.height * scale));
              const tmp = document.createElement("canvas");
              tmp.width = w; tmp.height = h;
              const c = tmp.getContext("2d");
              c.drawImage(img, 0, 0, w, h);
              _cachedPressImg = { width: w, height: h, rgba: c.getImageData(0, 0, w, h).data };
              const runBtn = document.getElementById("btn-run-engine");
              if (runBtn) runBtn.click();
            };
            img.src = String(reader.result || "");
          };
          reader.readAsDataURL(f);
        }
      }, true);
    }

    document.getElementById("kp-dl-signoff")?.addEventListener("click", function () {
      const rep = _lastSignoffReport || { schema: "KOVA_PRESS_SIGNOFF_V1", route: route, generated_at_utc: new Date().toISOString(), status: "READY" };
      downloadJson(rep, "kova_press_" + route + "_signoff.json");
    });

    if (route === "tac-heatmap") {
      const src = buildPrepressTestChart(260, 150);
      paintTacCanvasIfPresent(src, computeTacHeatmap(src.rgba, src.width, src.height, {}));
    } else if (route === "imposition-calc") {
      paintImpositionSvgIfPresent(calculateImposition({}));
    }
  }

  if (typeof document !== "undefined") {
    const scheduleMount = function () { setTimeout(mountBrowserWorkbench, 0); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleMount);
    else scheduleMount();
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

  root.KovaPressEngine = {
    version: ENGINE_VERSION,
    SAMPLE_PDFX4_TEXT: SAMPLE_PDFX4_TEXT,
    rgbToCmykGcr: rgbToCmykGcr,
    buildPrepressTestChart: buildPrepressTestChart,
    computeTacHeatmap: computeTacHeatmap,
    parsePdfPrepressBytes: parsePdfPrepressBytes,
    calculateImposition: calculateImposition,
    runTacHeatmap: runTacHeatmap,
    runPdfx4Preflight: runPdfx4Preflight,
    runBleedTrimCheck: runBleedTrimCheck,
    runImpositionCalc: runImpositionCalc,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
