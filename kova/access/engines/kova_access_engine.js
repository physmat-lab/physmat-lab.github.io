/**
 * Kova Access — Deterministic Offline PDF/UA-1 (ISO 14289-1), WCAG 2.2 & APCA Contrast Engine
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

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function decodeBase64ToLatin1(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    if (!clean) return "";
    if (typeof Buffer !== "undefined") {
      return Buffer.from(clean, "base64").toString("latin1");
    }
    if (typeof atob === "function") {
      return atob(clean);
    }
    return "";
  }

  function parseHexOrRgb(input) {
    const s = String(input || "").trim();
    let m = s.match(/^#?([0-9a-f]{3})$/i);
    if (m) {
      const h = m[1];
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16),
      };
    }
    m = s.match(/^#?([0-9a-f]{6})$/i);
    if (m) {
      const h = m[1];
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16),
      };
    }
    m = s.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)/i);
    if (m) {
      return {
        r: clamp(Math.round(Number(m[1])), 0, 255),
        g: clamp(Math.round(Number(m[2])), 0, 255),
        b: clamp(Math.round(Number(m[3])), 0, 255),
      };
    }
    return null;
  }

  function rgbToHex(rgb) {
    const to2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
    return "#" + to2(rgb.r) + to2(rgb.g) + to2(rgb.b);
  }

  function srgbChannelToLinear(c255) {
    const cs = clamp(c255, 0, 255) / 255;
    return cs <= 0.04045 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(rgb) {
    return (
      0.2126 * srgbChannelToLinear(rgb.r) +
      0.7152 * srgbChannelToLinear(rgb.g) +
      0.0722 * srgbChannelToLinear(rgb.b)
    );
  }

  function wcagContrastRatio(fg, bg) {
    const l1 = relativeLuminance(fg);
    const l2 = relativeLuminance(bg);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  /**
   * APCA W3 0.0.98G-4g perceptual lightness contrast (Lc)
   * Positive Lc: dark text on light background; Negative Lc: light text on dark background.
   */
  function computeApcaLc(fg, bg) {
    const rCo = 0.2126729;
    const gCo = 0.7151522;
    const bCo = 0.0721750;
    const blkThrs = 0.022;
    const blkClmp = 1.414;
    const deltaYmin = 0.0005;

    let txtY =
      rCo * Math.pow(fg.r / 255, 2.4) +
      gCo * Math.pow(fg.g / 255, 2.4) +
      bCo * Math.pow(fg.b / 255, 2.4);
    let bgY =
      rCo * Math.pow(bg.r / 255, 2.4) +
      gCo * Math.pow(bg.g / 255, 2.4) +
      bCo * Math.pow(bg.b / 255, 2.4);

    if (txtY < blkThrs) txtY += Math.pow(blkThrs - txtY, blkClmp);
    if (bgY < blkThrs) bgY += Math.pow(blkThrs - bgY, blkClmp);

    if (Math.abs(bgY - txtY) < deltaYmin) return 0;

    let sapc = 0;
    if (bgY > txtY) {
      sapc = (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * 1.14;
      if (sapc < 0.1) return 0;
      return roundTo((sapc - 0.027) * 100, 1);
    } else {
      sapc = (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * 1.14;
      if (sapc > -0.1) return 0;
      return roundTo((sapc + 0.027) * 100, 1);
    }
  }

  function suggestCompliantColor(fg, bg, targetRatio) {
    if (wcagContrastRatio(fg, bg) >= targetRatio) return rgbToHex(fg);
    const bgLum = relativeLuminance(bg);
    const towardDark = bgLum >= 0.179;
    const targetRgb = towardDark ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
    let lo = 0;
    let hi = 1;
    let best = targetRgb;
    for (let step = 0; step < 24; step++) {
      const mid = (lo + hi) * 0.5;
      const cand = {
        r: Math.round(fg.r + (targetRgb.r - fg.r) * mid),
        g: Math.round(fg.g + (targetRgb.g - fg.g) * mid),
        b: Math.round(fg.b + (targetRgb.b - fg.b) * mid),
      };
      if (wcagContrastRatio(cand, bg) >= targetRatio) {
        best = cand;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return rgbToHex(best);
  }

  function decodePdfLiteralString(raw) {
    return String(raw || "")
      .replace(/\\n/g, " ")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\")
      .trim();
  }

  function buildSamplePdfBytes() {
    return [
      "%PDF-1.7",
      "1 0 obj << /Type /Catalog /Pages 2 0 R /MarkInfo << /Marked false >> /ViewerPreferences << /DisplayDocTitle false >> >> endobj",
      "2 0 obj << /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >> endobj",
      "3 0 obj << /Type /Page /Parent 2 0 R /Resources << /XObject << /Im1 5 0 R /Im2 6 0 R >> >> >> endobj",
      "4 0 obj << /Type /Page /Parent 2 0 R /Tabs /S >> endobj",
      "5 0 obj << /Type /XObject /Subtype /Image /Width 800 /Height 420 >> endobj",
      "6 0 obj << /Type /XObject /Subtype /Image /Width 640 /Height 360 >> endobj",
      "7 0 obj << /S /H1 /Title (Annual Accessibility Compliance Summary) >> endobj",
      "8 0 obj << /S /H3 /Title (Skipped Heading Level Example) >> endobj",
      "9 0 obj << /S /Figure /Alt (image_001.png) >> endobj",
      "10 0 obj << /S /Table >> endobj",
      "%%EOF",
    ].join("\n");
  }

  function extractPdfTextSource(payload) {
    if (typeof window !== "undefined" && window.__KOVA_ACCESS_BIN_PDF__ && (!payload || !String(payload).includes("%PDF-"))) {
      const parsedTry = safeJsonParse(payload);
      if (!parsedTry) return window.__KOVA_ACCESS_BIN_PDF__;
    }
    const parsed = safeJsonParse(payload);
    if (parsed && typeof parsed === "object") {
      if (typeof parsed.pdf_base64 === "string" && parsed.pdf_base64.trim()) {
        return decodeBase64ToLatin1(parsed.pdf_base64);
      }
      if (typeof parsed.pdf_raw === "string" && parsed.pdf_raw.trim()) {
        return parsed.pdf_raw;
      }
    }
    const text = String(payload || "").trim();
    if (text.includes("%PDF-") || text.includes("/Type") || text.includes("/StructTreeRoot")) {
      return text;
    }
    return buildSamplePdfBytes();
  }

  function auditPdfUa(payload) {
    const raw = extractPdfTextSource(payload);
    const bytes = raw.length;
    const verMatch = raw.match(/%PDF-(\d+\.\d+)/);
    const pdfVersion = verMatch ? verMatch[1] : "unknown";
    const isPdfHeader = Boolean(verMatch);

    const hasStructTreeRoot = /\/StructTreeRoot\b/.test(raw);
    const hasMarkInfo = /\/MarkInfo\b/.test(raw);
    const isMarkedTrue = /\/Marked\s+true\b/i.test(raw);
    const langMatch = raw.match(/\/Lang\s*\(([^)]{1,32})\)/);
    const docLang = langMatch ? decodePdfLiteralString(langMatch[1]) : "";
    const titleMatch = raw.match(/\/Title\s*\(([^)]{1,200})\)/);
    const docTitle = titleMatch ? decodePdfLiteralString(titleMatch[1]) : "";
    const hasDisplayDocTitle = /\/DisplayDocTitle\s+true\b/i.test(raw);
    const hasToUnicode = /\/ToUnicode\b/.test(raw);

    const pageMatches = raw.match(/\/Type\s*\/Page\b(?!s)/g) || [];
    const pageCount = Math.max(pageMatches.length, (raw.match(/\/Count\s+(\d+)/) || [])[1] ? Number((raw.match(/\/Count\s+(\d+)/) || [])[1]) : 0);
    const tabsStructMatches = raw.match(/\/Tabs\s*\/S\b/g) || [];

    const imageObjs = (raw.match(/\/Subtype\s*\/Image\b/g) || []).length;
    const figureTags = (raw.match(/\/S\s*\/Figure\b/g) || []).length;
    const altMatches = [];
    const altRe = /\/Alt\s*\(([^)]*)\)/g;
    let am;
    while ((am = altRe.exec(raw)) !== null) {
      altMatches.push(decodePdfLiteralString(am[1]));
    }
    const artifactTags = (raw.match(/\/Artifact\b/g) || []).length;

    const headingLevels = [];
    const hRe = /\/S\s*\/H([1-6])\b/g;
    let hm;
    while ((hm = hRe.exec(raw)) !== null) {
      headingLevels.push(Number(hm[1]));
    }
    const headingSkips = [];
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        headingSkips.push({
          from: "H" + headingLevels[i - 1],
          to: "H" + headingLevels[i],
          position: i + 1,
        });
      }
    }

    const tableTags = (raw.match(/\/S\s*\/Table\b/g) || []).length;
    const thTags = (raw.match(/\/S\s*\/TH\b/g) || []).length;
    const hasPdfUaPart = /pdfuaid:part\s*[=>]\s*["']?1/i.test(raw) || /<pdfuaid:part>1<\/pdfuaid:part>/i.test(raw);

    const violations = [];
    const addViolation = (id, severity, clause, summary, fix, penalty) => {
      violations.push({ id, severity, clause, summary, remediation: fix, penalty });
    };

    if (!isPdfHeader) {
      addViolation("PDF_HEADER_MISSING", "CRITICAL", "ISO 32000-1 7.5.2", "Input stream lacks standard %PDF-x.y header.", "Provide an uncompressed or standard PDF binary/structure stream.", 20);
    }
    if (!hasStructTreeRoot) {
      addViolation("MISSING_STRUCT_TREE", "CRITICAL", "ISO 14289-1 7.1", "Document is untagged (/StructTreeRoot absent).", "Run logical structure tagging to emit /StructTreeRoot and role map.", 26);
    }
    if (!hasMarkInfo || !isMarkedTrue) {
      addViolation("MARKINFO_NOT_MARKED", "HIGH", "ISO 14289-1 7.1", "/MarkInfo << /Marked true >> is missing or set to false.", "Set /MarkInfo << /Marked true >> in the Catalog dictionary.", 12);
    }
    if (!docLang) {
      addViolation("MISSING_DOC_LANG", "HIGH", "ISO 14289-1 7.2 / WCAG 3.1.1", "Natural language /Lang entry is missing from Catalog.", "Add /Lang (en-US) or /Lang (zh-CN) to Catalog dictionary.", 12);
    }
    if (!docTitle || !hasDisplayDocTitle) {
      addViolation("TITLE_OR_DISPLAY_FLAG", "MEDIUM", "ISO 14289-1 7.1 / WCAG 2.4.2", "Document title or /DisplayDocTitle true is absent.", "Set metadata /Title and ViewerPreferences /DisplayDocTitle true.", 8);
    }
    if (!hasPdfUaPart) {
      addViolation("MISSING_PDFUA_XMP", "LOW", "ISO 14289-1 5", "XMP metadata lacks pdfuaid:part=1 conformance identifier.", "Embed pdfuaid:part=1 XMP packet after remediation.", 4);
    }
    const missingAltCount = Math.max(0, Math.max(imageObjs, figureTags) - altMatches.filter((t) => t.length >= 4 && !/^img[_-]?\d+|\.(png|jpe?g|gif|bmp)$/i.test(t)).length - artifactTags);
    if (missingAltCount > 0) {
      addViolation("FIGURE_ALT_DEFICIT", "HIGH", "ISO 14289-1 7.3 / WCAG 1.1.1", `${missingAltCount} image/figure object(s) lack meaningful /Alt text or /Artifact tagging.`, "Attach descriptive /Alt text to every informative /Figure or mark decorative visuals as /Artifact.", Math.min(18, missingAltCount * 6));
    }
    if (headingSkips.length > 0) {
      addViolation("HEADING_HIERARCHY_SKIP", "MEDIUM", "ISO 14289-1 7.4.2 / WCAG 1.3.1", `Heading hierarchy skips level(s): ${headingSkips.map((s) => s.from + "->" + s.to).join(", ")}.`, "Normalize heading outline strictly sequentially (H1 -> H2 -> H3) without level jumps.", 10);
    }
    if (tableTags > 0 && thTags === 0) {
      addViolation("TABLE_MISSING_TH", "HIGH", "ISO 14289-1 7.5 / WCAG 1.3.1", `${tableTags} /Table structure(s) contain 0 /TH header cells.`, "Tag column/row headers as /TH with /Scope /Column or /Row.", 10);
    }
    if (pageCount > 0 && tabsStructMatches.length < pageCount) {
      addViolation("TAB_ORDER_UNALIGNED", "LOW", "ISO 14289-1 7.18.3", `${pageCount - tabsStructMatches.length} of ${pageCount} page(s) omit /Tabs /S structure tab order.`, "Set /Tabs /S on every Page dictionary.", 4);
    }

    const totalPenalty = violations.reduce((s, v) => s + v.penalty, 0);
    const score = clamp(100 - totalPenalty, 0, 100);
    const criticalCount = violations.filter((v) => v.severity === "CRITICAL" || v.severity === "HIGH").length;

    const out = {
      standard: "ISO 14289-1 (PDF/UA-1) & ADA Title II / WCAG 2.2 AA",
      scanned_bytes: bytes,
      pdf_version: pdfVersion,
      page_count: pageCount,
      pdfua_score_0_100: score,
      ada_title_ii_ready: criticalCount === 0 && score >= 90,
      structure_telemetry: {
        has_struct_tree_root: hasStructTreeRoot,
        has_mark_info: hasMarkInfo,
        marked_true: isMarkedTrue,
        document_lang: docLang || null,
        document_title: docTitle || null,
        display_doc_title: hasDisplayDocTitle,
        pdfua_xmp_declared: hasPdfUaPart,
        has_tounicode_cmap: hasToUnicode,
        image_xobjects: imageObjs,
        figure_tags: figureTags,
        alt_entries_found: altMatches.length,
        artifact_tags: artifactTags,
        heading_sequence: headingLevels.map((l) => "H" + l),
        heading_skips: headingSkips,
        table_tags: tableTags,
        th_header_tags: thTags,
        pages_with_tabs_struct: tabsStructMatches.length,
      },
      violations_count: violations.length,
      critical_or_high_count: criticalCount,
      violations,
    };
    if (typeof window !== "undefined") window.__KOVA_ACCESS_LAST_AUDIT__ = out;
    return out;
  }

  function analyzeContrast(payload) {
    const parsed = safeJsonParse(payload);
    let pairs = [];
    if (Array.isArray(parsed)) {
      pairs = parsed;
    } else if (parsed && Array.isArray(parsed.pairs)) {
      pairs = parsed.pairs;
    } else if (parsed && parsed.fg && parsed.bg) {
      pairs = [parsed];
    } else {
      const lines = String(payload || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      for (const ln of lines) {
        const parts = ln.split(/[,;\t]+/).map((x) => x.trim());
        if (parts.length >= 2 && parseHexOrRgb(parts[0]) && parseHexOrRgb(parts[1])) {
          pairs.push({
            label: parts[4] || `${parts[0]} on ${parts[1]}`,
            fg: parts[0],
            bg: parts[1],
            font_px: Number(parts[2]) || 16,
            font_weight: Number(parts[3]) || 400,
          });
        }
      }
    }

    if (pairs.length === 0) {
      pairs = [
        { label: "Body copy on warm paper", fg: "#3e4440", bg: "#fbfaf6", font_px: 16, font_weight: 400 },
        { label: "Muted footnote (fail demo)", fg: "#8f9691", bg: "#fbfaf6", font_px: 13, font_weight: 400 },
        { label: "Primary emerald CTA", fg: "#fbfaf6", bg: "#1a4d3e", font_px: 15, font_weight: 600 },
      ];
    }

    const evaluated = pairs.map((item, idx) => {
      const fgRgb = parseHexOrRgb(item.fg) || { r: 22, g: 24, b: 22 };
      const bgRgb = parseHexOrRgb(item.bg) || { r: 251, g: 250, b: 246 };
      const ratio = roundTo(wcagContrastRatio(fgRgb, bgRgb), 2);
      const apcaLc = computeApcaLc(fgRgb, bgRgb);
      const absLc = Math.abs(apcaLc);
      const fontPx = Number(item.font_px) > 0 ? Number(item.font_px) : 16;
      const fontWeight = Number(item.font_weight) > 0 ? Number(item.font_weight) : 400;
      const isLarge = fontPx >= 24 || (fontPx >= 18.66 && fontWeight >= 700);
      const aaPass = isLarge ? ratio >= 3.0 : ratio >= 4.5;
      const aaaPass = isLarge ? ratio >= 4.5 : ratio >= 7.0;
      const apcaBodyPass = absLc >= 75;
      const apcaLargePass = absLc >= 45;

      return {
        index: idx + 1,
        label: String(item.label || `Pair #${idx + 1}`),
        fg_hex: rgbToHex(fgRgb),
        bg_hex: rgbToHex(bgRgb),
        fg_luminance: roundTo(relativeLuminance(fgRgb), 4),
        bg_luminance: roundTo(relativeLuminance(bgRgb), 4),
        wcag_ratio: ratio,
        wcag_aa_normal: ratio >= 4.5,
        wcag_aa_large: ratio >= 3.0,
        wcag_aaa_normal: ratio >= 7.0,
        wcag_pass_for_font: aaPass,
        wcag_aaa_for_font: aaaPass,
        apca_lc: apcaLc,
        apca_tier: absLc >= 90 ? "Body Fluent (>=90)" : absLc >= 75 ? "Body Copy (>=75)" : absLc >= 60 ? "Content Text (>=60)" : absLc >= 45 ? "Large/Headline (>=45)" : "FAIL (<45)",
        apca_pass_body: apcaBodyPass,
        apca_pass_large: apcaLargePass,
        suggested_aa_fg: suggestCompliantColor(fgRgb, bgRgb, isLarge ? 3.0 : 4.5),
        suggested_aaa_fg: suggestCompliantColor(fgRgb, bgRgb, isLarge ? 4.5 : 7.0),
      };
    });

    const passCount = evaluated.filter((e) => e.wcag_pass_for_font).length;
    const out = {
      algorithm: "WCAG 2.2 Relative Luminance + APCA W3 0.0.98G-4g",
      pairs_evaluated: evaluated.length,
      wcag_aa_pass_count: passCount,
      wcag_aa_fail_count: evaluated.length - passCount,
      all_aa_compliant: passCount === evaluated.length,
      results: evaluated,
    };
    if (typeof window !== "undefined") window.__KOVA_ACCESS_LAST_CONTRAST__ = out;
    return out;
  }

  function auditAltTextMatrix(payload) {
    const parsed = safeJsonParse(payload);
    let items = [];
    if (parsed && Array.isArray(parsed.figures)) {
      items = parsed.figures;
    } else if (Array.isArray(parsed)) {
      items = parsed;
    } else {
      const raw = String(payload || "");
      const altRe = /\/Alt\s*\(([^)]*)\)/g;
      let m;
      let idx = 1;
      while ((m = altRe.exec(raw)) !== null) {
        items.push({ id: `FIG-${idx++}`, alt: decodePdfLiteralString(m[1]), decorative: false });
      }
    }

    if (items.length === 0) {
      items = [
        { id: "FIG-01", page: 1, alt: "IMG_2026_chart.png", decorative: false },
        { id: "FIG-02", page: 2, alt: "Image of quarterly compliance trend showing 94% tagged documents.", decorative: false },
        { id: "FIG-03", page: 3, alt: "", decorative: true, artifact_tagged: false },
        { id: "FIG-04", page: 4, alt: "Bar chart comparing WCAG 2.2 AA contrast pass rates across 4 municipal PDF templates from 2024 to 2026.", decorative: false },
      ];
    }

    const filenameRe = /\.(png|jpe?g|gif|webp|tiff?|bmp|svg|pdf)$|^(img|image|pic|figure|screenshot)[_\-\s]?\d+$/i;
    const redundantPrefixRe = /^(image|picture|photo|graphic|chart|diagram)\s+of\s+/i;

    const matrix = items.map((fig, i) => {
      const alt = String(fig.alt ?? "").trim();
      const decorative = Boolean(fig.decorative);
      const artifactTagged = Boolean(fig.artifact_tagged);
      const issues = [];
      let status = "PASS";

      if (decorative) {
        if (!artifactTagged) {
          issues.push("Decorative figure must be marked /Artifact so screen readers skip it.");
          status = "WARN";
        }
      } else {
        if (!alt) {
          issues.push("Missing /Alt text on informative figure (WCAG 1.1.1 / ISO 14289-1 7.3).");
          status = "FAIL";
        } else {
          if (filenameRe.test(alt)) {
            issues.push("Alt text appears to be a raw filename placeholder rather than semantic description.");
            status = "FAIL";
          }
          if (redundantPrefixRe.test(alt)) {
            issues.push("Remove redundant prefix ('image of' / 'picture of'); screen readers announce figure role.");
            if (status === "PASS") status = "WARN";
          }
          if (alt.length < 8) {
            issues.push("Alt text is under 8 characters; verify it conveys equivalent meaning.");
            if (status === "PASS") status = "WARN";
          }
          if (alt.length > 160) {
            issues.push("Alt text exceeds 160 characters; keep concise and move long data tables to body text.");
            if (status === "PASS") status = "WARN";
          }
        }
      }

      const cleanedSuggestion = decorative
        ? "[Mark as /Artifact]"
        : alt && !filenameRe.test(alt)
          ? alt.replace(redundantPrefixRe, "").trim()
          : `Concise description of key data trend or label shown in ${fig.id || "Figure " + (i + 1)}.`;

      return {
        id: String(fig.id || `FIG-${String(i + 1).padStart(2, "0")}`),
        page: Number(fig.page) || 1,
        decorative,
        char_count: alt.length,
        status,
        issues,
        recommended_alt: cleanedSuggestion,
      };
    });

    const pass = matrix.filter((r) => r.status === "PASS").length;
    const fail = matrix.filter((r) => r.status === "FAIL").length;
    return {
      standard: "WCAG 2.2 SC 1.1.1 + PDF/UA-1 Clause 7.3",
      total_figures: matrix.length,
      pass_count: pass,
      warn_count: matrix.length - pass - fail,
      fail_count: fail,
      compliance_pct: roundTo((pass / Math.max(1, matrix.length)) * 100, 1),
      matrix,
    };
  }

  function buildRemediationPack(payload) {
    const parsed = safeJsonParse(payload) || {};
    const docName = String(parsed.document_name || "Municipal_Report_2026.pdf");
    const pdfAudit = auditPdfUa(parsed.pdf_raw ? parsed : payload);
    const contrastAudit = analyzeContrast(parsed.pairs ? parsed : { pairs: parsed.contrast_pairs || [] });
    const altAudit = auditAltTextMatrix(parsed.figures ? parsed : {});

    const estMinutes =
      pdfAudit.violations_count * 12 +
      contrastAudit.wcag_aa_fail_count * 4 +
      altAudit.fail_count * 5;

    const rowsHtml = pdfAudit.violations
      .map(
        (v) =>
          `<tr><td>${escapeHtml(v.severity)}</td><td>${escapeHtml(v.clause)}</td><td>${escapeHtml(v.summary)}</td><td>${escapeHtml(v.remediation)}</td></tr>`
      )
      .join("");

    const reportHtml = [
      "<!doctype html>",
      '<html lang="en"><head><meta charset="utf-8"/>',
      `<title>ADA Title II & PDF/UA-1 Remediation Report — ${escapeHtml(docName)}</title>`,
      "<style>body{font-family:system-ui,sans-serif;max-width:920px;margin:32px auto;padding:0 20px;color:#161816;background:#fbfaf6;line-height:1.55}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #c2bba9;padding:8px 10px;text-align:left}th{background:#f3f0e7}.kpi{display:inline-block;padding:8px 14px;border:1px solid #1a4d3e;margin-right:10px;font-weight:700}</style>",
      "</head><body>",
      `<h1>PDF/UA-1 & ADA Title II Remediation Report</h1>`,
      `<p>Document: <strong>${escapeHtml(docName)}</strong> | Score: <strong>${pdfAudit.pdfua_score_0_100}/100</strong> | Contrast AA Pass: <strong>${contrastAudit.wcag_aa_pass_count}/${contrastAudit.pairs_evaluated}</strong> | Alt Compliance: <strong>${altAudit.compliance_pct}%</strong></p>`,
      "<h2>Detected Structure & Tagging Violations</h2>",
      `<table><thead><tr><th>Severity</th><th>Clause</th><th>Finding</th><th>Remediation Action</th></tr></thead><tbody>${rowsHtml || "<tr><td colspan='4'>0 PDF/UA violations detected.</td></tr>"}</tbody></table>`,
      "</body></html>",
    ].join("\n");

    const pack = {
      schema: "KOVA_ACCESS_ADA_REMEDIATION_PACK_V1",
      document_name: docName,
      pdfua_score_0_100: pdfAudit.pdfua_score_0_100,
      ada_title_ii_ready: pdfAudit.ada_title_ii_ready && contrastAudit.all_aa_compliant && altAudit.fail_count === 0,
      estimated_remediation_minutes: estMinutes,
      pdfua_violations_count: pdfAudit.violations_count,
      contrast_aa_failures: contrastAudit.wcag_aa_fail_count,
      alt_text_failures: altAudit.fail_count,
      checklist: [
        { step: 1, task: "Verify /StructTreeRoot & /MarkInfo /Marked true", done: pdfAudit.structure_telemetry.has_struct_tree_root && pdfAudit.structure_telemetry.marked_true },
        { step: 2, task: "Declare Catalog /Lang & /DisplayDocTitle true", done: Boolean(pdfAudit.structure_telemetry.document_lang) && pdfAudit.structure_telemetry.display_doc_title },
        { step: 3, task: "Resolve all WCAG 2.2 AA contrast ratios (>=4.5:1 normal, >=3.0:1 large)", done: contrastAudit.all_aa_compliant },
        { step: 4, task: "Attach descriptive /Alt text or /Artifact to every figure", done: altAudit.fail_count === 0 },
      ],
      report_html_bytes: reportHtml.length,
      report_html: reportHtml,
    };
    if (typeof window !== "undefined") window.__KOVA_ACCESS_LAST_PACK__ = pack;
    return pack;
  }

  const API = {
    auditPdfUa,
    analyzeContrast,
    auditAltTextMatrix,
    buildRemediationPack,
  };

  root.KovaAccessEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser interactive enhancement: binary PDF reader + contrast swatches + report export
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function triggerDownload(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
    }

    function renderEnhancer() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      const route = document.documentElement.dataset.route || "";
      let box = document.getElementById("kova-access-enhancer");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-access-enhancer";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:1px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }

      const zh = isZh();
      const contrast = window.__KOVA_ACCESS_LAST_CONTRAST__;
      const pack = window.__KOVA_ACCESS_LAST_PACK__;
      const audit = window.__KOVA_ACCESS_LAST_AUDIT__;

      let html = `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">`;
      html += `<strong style="font-size:14.5px;">${zh ? "本机无障碍可视化核验与报告导出" : "Local Accessibility Visual Preview & Report Export"}</strong>`;
      html += `<div style="display:flex;flex-wrap:wrap;gap:8px;">`;
      html += `<button type="button" class="btn-secondary" id="ka-dl-html" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "导出整改报告 HTML" : "Export Remediation HTML"}</button>`;
      html += `<button type="button" class="btn-secondary" id="ka-dl-json" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "导出审计台账 JSON" : "Export Audit JSON"}</button>`;
      html += `</div></div>`;

      if (route === "wcag-contrast-lab" && contrast && Array.isArray(contrast.results)) {
        html += `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">`;
        for (const r of contrast.results) {
          html += `<div style="border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px;background:${escapeHtml(r.bg_hex)};color:${escapeHtml(r.fg_hex)};">`;
          html += `<div style="font-weight:700;font-size:14px;">${escapeHtml(r.label)}</div>`;
          html += `<div style="font-size:12.5px;margin-top:4px;">WCAG ${r.wcag_ratio}:1 · APCA Lc ${r.apca_lc} · ${r.wcag_pass_for_font ? "AA PASS" : "AA FAIL -> " + escapeHtml(r.suggested_aa_fg)}</div>`;
          html += `</div>`;
        }
        html += `</div>`;
      } else if (audit) {
        html += `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "PDF/UA 得分：" : "PDF/UA Score: "}<strong>${audit.pdfua_score_0_100}/100</strong> · ${zh ? "缺陷项：" : "Violations: "}<strong>${audit.violations_count}</strong> · ${zh ? "ADA Title II 就绪：" : "ADA Title II Ready: "}<strong>${audit.ada_title_ii_ready ? "PASS" : "ACTION REQUIRED"}</strong></div>`;
      } else {
        html += `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "运行引擎后可在此预览色板合规状态并一键导出完整离线报告。" : "Run the local engine above to preview swatches and export full offline remediation reports."}</div>`;
      }

      box.innerHTML = html;
      document.getElementById("ka-dl-html")?.addEventListener("click", () => {
        const p = pack || buildRemediationPack(document.getElementById("tool-payload")?.value || "");
        triggerDownload("kova_access_ada_remediation_report.html", p.report_html, "text/html;charset=utf-8");
      });
      document.getElementById("ka-dl-json")?.addEventListener("click", () => {
        const data = pack || audit || contrast || buildRemediationPack(document.getElementById("tool-payload")?.value || "");
        triggerDownload("kova_access_audit.json", JSON.stringify(data, null, 2), "application/json;charset=utf-8");
      });
    }

    function wireDom() {
      const fileEl = document.getElementById("tool-file-input");
      if (fileEl && !fileEl.dataset.kovaAccessWired) {
        fileEl.dataset.kovaAccessWired = "1";
        fileEl.addEventListener("change", (ev) => {
          const f = ev.target.files && ev.target.files[0];
          if (!f) return;
          if (/\.pdf$/i.test(f.name) || f.type === "application/pdf") {
            const reader = new FileReader();
            reader.onload = () => {
              const bytes = new Uint8Array(reader.result);
              let latin = "";
              const limit = Math.min(bytes.length, 2 * 1024 * 1024);
              for (let i = 0; i < limit; i++) latin += String.fromCharCode(bytes[i]);
              window.__KOVA_ACCESS_BIN_PDF__ = latin;
            };
            reader.readAsArrayBuffer(f);
          }
        });
      }
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaAccessWired) {
        runBtn.dataset.kovaAccessWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderEnhancer, 40));
      }
      renderEnhancer();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
