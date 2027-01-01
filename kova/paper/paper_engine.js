/**
 * Kova Paper Industrial Client-Side Manuscript Engine (100% Browser RAM · 0 Bytes Uploaded)
 * Reuses real open-source binary foundations:
 *   - @cantoo/pdf-lib 2.11.1 (MIT): Binary PDF geometry, metadata inspection & scrubbing
 *   - Mozilla pdf.js 4.10.38 (Apache-2.0): Real text/coordinate/font extraction & rendering
 *   - WebCrypto SHA-256 + deterministic state-machine parsers + Viénot 1999 colorblind matrices
 */

let pdfjsPromise = null;
const scriptPromises = new Map();
const VENDOR_CACHE_VER = "20270420a";

export function ensureScript(relPath, globalCheck) {
  if (typeof globalCheck === "function") {
    const existing = globalCheck();
    if (existing) return Promise.resolve(existing);
  }
  const cleanRel = String(relPath || "").replace(/^\.\//, "");
  const versionedRel = cleanRel.includes("?") ? cleanRel : `${cleanRel}?v=${VENDOR_CACHE_VER}`;
  const baseAttr = typeof document !== "undefined" ? document.documentElement?.dataset?.base : "";
  const src = baseAttr
    ? `${baseAttr.replace(/\/$/, "")}/${versionedRel}`
    : new URL(`./${versionedRel}`, import.meta.url).href;
  const cacheKey = new URL(`./${cleanRel}`, import.meta.url).href;
  if (scriptPromises.has(cacheKey)) return scriptPromises.get(cacheKey);

  const p = new Promise((resolve, reject) => {
    const existingEl = typeof document !== "undefined"
      ? Array.from(document.scripts).find((s) => (s.src || "").split("?")[0] === cacheKey || (s.getAttribute("src") || "").split("?")[0] === src.split("?")[0])
      : null;
    const finalize = (targetEl) => {
      const val = typeof globalCheck === "function" ? globalCheck() : true;
      if (val) {
        resolve(val);
      } else {
        scriptPromises.delete(cacheKey);
        if (targetEl && targetEl.parentNode) targetEl.parentNode.removeChild(targetEl);
        reject(new Error(`Script loaded but global missing: ${cleanRel}`));
      }
    };
    if (existingEl && existingEl.dataset.kovaLoaded === "1") {
      finalize(existingEl);
      return;
    }
    if (existingEl && existingEl.parentNode) existingEl.parentNode.removeChild(existingEl);

    const el = document.createElement("script");
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      el.dataset.kovaFailed = "1";
      scriptPromises.delete(cacheKey);
      if (el.parentNode) el.parentNode.removeChild(el);
      reject(new Error(`Timed out loading local bundle: ${src}`));
    }, 15000);
    el.addEventListener("load", () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      el.dataset.kovaLoaded = "1";
      finalize(el);
    }, { once: true });
    el.addEventListener("error", () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      el.dataset.kovaFailed = "1";
      scriptPromises.delete(cacheKey);
      if (el.parentNode) el.parentNode.removeChild(el);
      reject(new Error(`Failed to load local bundle: ${src}`));
    }, { once: true });
    el.async = true;
    el.src = src;
    (document.head || document.body || document.documentElement).appendChild(el);
  });
  scriptPromises.set(cacheKey, p);
  return p;
}

export async function ensurePdfLib() {
  return ensureScript("vendor/pdf-lib.min.js", () => window.PDFLib);
}

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const modUrl = new URL(`./vendor/pdf.min.mjs?v=${VENDOR_CACHE_VER}`, import.meta.url).href;
      const workerUrl = new URL(`./vendor/pdf.worker.min.mjs?v=${VENDOR_CACHE_VER}`, import.meta.url).href;
      const mod = await import(modUrl);
      mod.GlobalWorkerOptions.workerSrc = workerUrl;
      return mod;
    })().catch((err) => {
      pdfjsPromise = null;
      throw err;
    });
  }
  return pdfjsPromise;
}

export function getPdfLib() {
  if (!window.PDFLib) throw new Error("@cantoo/pdf-lib bundle not loaded");
  return window.PDFLib;
}

export async function sha256Hex(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const VENUE_SPECS = {
  neurips: {
    id: "neurips",
    label: "NeurIPS 2026",
    paper: "US Letter",
    widthIn: 8.5,
    heightIn: 11.0,
    maxMainPages: 9,
    minLeftIn: 1.5,
    minRightIn: 1.5,
    minTopIn: 1.0,
    minBottomIn: 1.0,
    columns: 1,
    doubleBlind: true,
    note: "Strict 1.5 in left/right margins (5.5 in text width), US Letter, 9 main-content pages.",
  },
  ieee: {
    id: "ieee",
    label: "IEEE TPAMI / CVPR",
    paper: "US Letter",
    widthIn: 8.5,
    heightIn: 11.0,
    maxMainPages: 12,
    minLeftIn: 0.75,
    minRightIn: 0.75,
    minTopIn: 0.75,
    minBottomIn: 1.0,
    columns: 2,
    doubleBlind: true,
    note: "US Letter two-column layout with >= 0.75 in side margins and >= 1.0 in bottom margin.",
  },
  acm: {
    id: "acm",
    label: "ACM CHI / SIGGRAPH",
    paper: "US Letter",
    widthIn: 8.5,
    heightIn: 11.0,
    maxMainPages: 10,
    minLeftIn: 0.75,
    minRightIn: 0.75,
    minTopIn: 0.75,
    minBottomIn: 0.75,
    columns: 2,
    doubleBlind: true,
    note: "US Letter sigconf layout, >= 0.75 in margins, embedded vector fonts only.",
  },
  nature: {
    id: "nature",
    label: "Nature Portfolio",
    paper: "A4",
    widthIn: 8.27,
    heightIn: 11.69,
    maxMainPages: 6,
    minLeftIn: 0.7,
    minRightIn: 0.7,
    minTopIn: 0.75,
    minBottomIn: 0.75,
    columns: 1,
    doubleBlind: false,
    note: "A4 manuscript, 300+ DPI figures, colorblind-safe palettes recommended.",
  },
};

export const SAMPLE_BIBTEX = `@inproceedings{vaswani2017attention,
  title = {Attention Is All You Need},
  author = {Vaswani, Ashish and Shazeer, Noam and Parmar, Niki},
  booktitle = {Advances in Neural Information Processing Systems},
  year = {2017},
  doi = {http://dx.doi.org/10.48550/arXiv.1706.03762}
}

@article{smith2024bayesian,
  title = {Bayesian inference for Transformer models on ImageNet with GPU kernels},
  author = {Smith, Jordan and Patel, Maya},
  journal = {Journal of Machine Learning Practice},
  year = {2024}
}

@misc{chen2022preprint,
  title = {Fast Graph Kernels with BERT Embeddings at NeurIPS},
  author = {Chen, Wei and Liu, Lin},
  eprint = {2204.01984},
  archivePrefix = {arXiv},
  year = {2022}
}

@inproceedings{vaswani2017attention,
  title = {Duplicate Key Attention Entry},
  author = {Vaswani, Ashish},
  booktitle = {NeurIPS},
  year = {2017}
}

@article{missingYear2025,
  title = {Unfinished draft entry with Python and PyTorch benchmarks},
  author = {Rivera, Alex}
`;

export const SAMPLE_LATEX = `\\documentclass{article}
\\usepackage{graphicx}
\\usepackage{hyperref}

\\begin{document}

\\section{Bayesian GPU Scaling for NeurIPS Benchmarks}\\label{sec:intro}
We evaluate our solver across five benchmarks as shown in Table~\\ref{tab:missing_ref} and Figure~\\ref{fig:curve}.
Baseline protocol follows http://dx.doi.org/10.1145/3613904 and the artifact repository is archived at \\url{https://example.org/repositories/research-lab/long-project-name/benchmark-suite/release-candidate-2026-final-archive/results.csv} for verification.

\\begin{figure}[t]
  \\includegraphics[width=0.95\\linewidth]{/Users/researcher/Desktop/paper_figs/convergence_curve.pdf}
  \\caption{Training loss decay across 100k iterations on GPU clusters.}
  \\label{fig:curve}
\\end{figure}

\\begin{table}[h]
  \\begin{tabular}{|l|c|r|}
    \\hline
    Method & Accuracy & Latency \\\\
    \\hline
    Baseline & 88.4 & 42.1 ms \\\\
    Ours & 91.2 & 19.6 ms \\\\
    \\hline
  \\end{tabular}
  \\caption{Comparison on held-out split.}
  \\label{tab:unused_results}
\\end{table}

\\section{Appendix}\\label{sec:appendix_unused}
Raw logs exported from C:\\Users\\lab\\Documents\\runs\\exp04\\metrics.csv.

\\end{document}
`;

/** Build a genuine multi-page academic PDF binary specimen in browser RAM */
export async function generateSamplePaperPdf(preset = "neurips_violation") {
  await ensurePdfLib();
  const { PDFDocument, StandardFonts, rgb } = getPdfLib();
  const doc = await PDFDocument.create();

  if (preset === "ieee_clean") {
    doc.setTitle("Anonymous Submission");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setCreator("LaTeX");
    doc.setProducer("pdfTeX");
    const font = await doc.embedFont(StandardFonts.TimesRoman);
    const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
    const pageW = 612; // 8.5 in US Letter
    const pageH = 792; // 11.0 in US Letter
    for (let i = 0; i < 2; i++) {
      const p = doc.addPage([pageW, pageH]);
      p.drawText(i === 0 ? "Efficient Local Verification for Structured Documents" : "III. Experimental Evaluation", {
        x: 62, y: 720, size: 14, font: bold, color: rgb(0.07, 0.08, 0.1),
      });
      // Two-column layout with >= 0.75 in (54 pt) margins
      for (let line = 0; line < 18; line++) {
        p.drawText("Left column body text demonstrating compliant US Letter geometry.", {
          x: 62, y: 682 - line * 18, size: 9.5, font, color: rgb(0.15, 0.16, 0.18),
        });
        p.drawText("Right column body text verifying balanced margin clearance.", {
          x: 320, y: 682 - line * 18, size: 9.5, font, color: rgb(0.15, 0.16, 0.18),
        });
      }
      p.drawText(`Page ${i + 1}`, { x: 294, y: 92, size: 9, font, color: rgb(0.35, 0.37, 0.4) });
    }
    return { name: "ieee_tpami_compliant_sample.pdf", bytes: await doc.save() };
  }

  // Default: neurips_violation (intentionally triggers real format + blind-review findings)
  doc.setTitle("Neural Solvers for PDE Control (Camera Ready Draft)");
  doc.setAuthor("Dr. Elena Vance, Marcus Chen — Northbridge Institute");
  doc.setSubject("Grant NSF-2410982 Pre-submission Copy");
  doc.setKeywords(["NSF-2410982", "Northbridge AI Lab", "evance@northbridge.edu"]);
  doc.setCreator("Overleaf / TeX Live 2026");
  doc.setProducer("pdfTeX-1.40.26");

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Page 1 uses A4 (wrong for NeurIPS) + narrow margins (~0.72 in instead of 1.5 in) + blind leaks
  const p1 = doc.addPage([595.28, 841.89]); // A4
  p1.drawText("Scalable Spectral Solvers for Stiff Dynamical Systems", {
    x: 52, y: 785, size: 16, font: bold, color: rgb(0.07, 0.08, 0.1),
  });
  p1.drawText("Correspondence: evance@northbridge.edu  |  Code: https://github.com/evance-lab/spectral-pde", {
    x: 52, y: 758, size: 9.5, font, color: rgb(0.25, 0.27, 0.3),
  });
  p1.drawText("ORCID: 0000-0002-1825-0097  |  Supported by Grant NSF-2410982 and NSFC-62301104", {
    x: 52, y: 742, size: 9.5, font, color: rgb(0.25, 0.27, 0.3),
  });
  const bodyLines = [
    "Abstract. In this manuscript we build on our previous work (Vance et al., 2024) to accelerate",
    "high-order collocation methods. Margins on this page intentionally violate the 1.5 in NeurIPS",
    "left/right rule so our local pdf.js coordinate scanner reports exact measured inches.",
    "Section 1. Introduction. Double-blind review forbids identifying URLs, grant numbers, or",
    "institutional email domains inside PDF text streams or XMP/Info dictionaries.",
  ];
  bodyLines.forEach((txt, i) => {
    p1.drawText(txt, { x: 52, y: 700 - i * 18, size: 10.5, font, color: rgb(0.12, 0.13, 0.16) });
  });
  p1.drawText("Wide right-margin line extending past the 1.5 inch boundary for automated check.", {
    x: 118, y: 580, size: 10.5, font, color: rgb(0.12, 0.13, 0.16),
  });

  for (let n = 2; n <= 10; n++) {
    const p = doc.addPage([595.28, 841.89]);
    p.drawText(`Section ${n}. Empirical Ablations & Convergence Proof`, {
      x: 52, y: 785, size: 13, font: bold, color: rgb(0.07, 0.08, 0.1),
    });
    p.drawText(`This sample reaches ${n} of 10 pages to exercise the NeurIPS 9-page main content limit.`, {
      x: 52, y: 750, size: 10.5, font, color: rgb(0.15, 0.16, 0.19),
    });
    if (n === 10) {
      p.drawText("Acknowledgments: Funded by Northbridge AI Lab (grant NSF-2410982). Contact evance@northbridge.edu.", {
        x: 52, y: 710, size: 10, font, color: rgb(0.25, 0.1, 0.1),
      });
    }
  }

  return { name: "neurips_draft_with_violations.pdf", bytes: await doc.save() };
}

/** Generate a realistic academic figure PNG (high-DPI 1800x1200 or low-DPI 640x420) */
export async function generateSampleFigurePng(mode = "high_dpi") {
  const w = mode === "low_dpi" ? 640 : 1800;
  const h = mode === "low_dpi" ? 420 : 1200;
  const scale = w / 900;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 900, 600);

  // Axes & grid
  const gx = 90, gy = 55, gw = 760, gh = 450;
  ctx.strokeStyle = "#e6e4dc";
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 5; i++) {
    const y = gy + (gh / 5) * i;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + gw, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#1c2026";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx, gy + gh);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.stroke();

  // Deliberately include red + green curves to make colorblind simulation immediately informative
  const drawSeries = (fn, color, dash = []) => {
    ctx.save();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = gx + t * gw;
      const y = gy + gh - fn(t) * gh;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  drawSeries((t) => 0.16 + 0.7 * (1 - Math.exp(-3.4 * t)), "#1e8e3e"); // green
  drawSeries((t) => 0.12 + 0.62 * (1 - Math.exp(-2.4 * t)), "#d93025", [10, 6]); // red
  drawSeries((t) => 0.08 + 0.45 * (1 - Math.exp(-1.9 * t)), "#1d4ed8", [4, 5]); // blue

  ctx.fillStyle = "#121417";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("Validation Accuracy vs. Training Step (Sample Figure)", gx, 34);
  ctx.font = "15px sans-serif";
  ctx.fillStyle = "#434a54";
  ctx.fillText("Notice green vs. red curves under Deuteranopia / Protanopia simulation", gx, 560);

  // Legend
  const items = [
    ["#1e8e3e", "Kova Solver (Green)"],
    ["#d93025", "Baseline A (Red)"],
    ["#1d4ed8", "Baseline B (Blue)"],
  ];
  items.forEach(([col, label], idx) => {
    const lx = gx + gw - 210;
    const ly = gy + gh - 95 + idx * 28;
    ctx.fillStyle = col;
    ctx.fillRect(lx, ly - 10, 22, 6);
    ctx.fillStyle = "#121417";
    ctx.font = "15px sans-serif";
    ctx.fillText(label, lx + 30, ly - 2);
  });

  const blob = await new Promise((resolve) => c.toBlob(resolve, "image/png"));
  return {
    name: mode === "low_dpi" ? "figure_low_res_640x420.png" : "figure_print_1800x1200.png",
    bytes: new Uint8Array(await blob.arrayBuffer()),
  };
}

/** ENGINE 1: Venue Format Preflight (real pdf-lib + pdf.js geometry, margins, fonts) */
export async function runVenuePreflight(pdfBytes, venueKey = "neurips") {
  const spec = VENUE_SPECS[venueKey] || VENUE_SPECS.neurips;
  const raw = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes || 0);
  if (!raw.length) throw new Error("Empty PDF file (0 bytes)");
  await ensurePdfLib();
  const { PDFDocument, PDFName, PDFDict } = getPdfLib();
  const pdfLibDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pageCount = pdfLibDoc.getPageCount();
  if (pageCount < 1) throw new Error("PDF contains 0 pages");
  const firstPage = pdfLibDoc.getPage(0);
  const { width, height } = firstPage.getSize();
  const widthIn = +(width / 72).toFixed(2);
  const heightIn = +(height / 72).toFixed(2);

  const isLetter = Math.abs(widthIn - 8.5) < 0.15 && Math.abs(heightIn - 11.0) < 0.15;
  const isA4 = Math.abs(widthIn - 8.27) < 0.15 && Math.abs(heightIn - 11.69) < 0.15;
  const detectedPaper = isLetter ? "US Letter" : isA4 ? "A4" : `${widthIn}×${heightIn} in`;

  // Inspect font dictionaries via pdf-lib for Type3 & embedded streams
  const type3Fonts = [];
  const fontNames = new Set();
  const unembeddedFonts = [];
  const pages = pdfLibDoc.getPages();
  const maxInspect = Math.min(pages.length, 6);
  for (let i = 0; i < maxInspect; i++) {
    const res = pages[i].node.Resources();
    const fontsDict = res?.lookupMaybe?.(PDFName.of("Font"), PDFDict);
    if (!fontsDict || typeof fontsDict.entries !== "function") continue;
    for (const [, ref] of fontsDict.entries()) {
      const fObj = pdfLibDoc.context.lookup(ref);
      if (!fObj || typeof fObj.get !== "function") continue;
      const subtype = String(fObj.get(PDFName.of("Subtype")) || "");
      const baseFont = String(fObj.get(PDFName.of("BaseFont")) || "").replace(/^\//, "");
      if (baseFont) fontNames.add(baseFont);
      if (subtype.includes("Type3")) type3Fonts.push(baseFont || `Type3@${i + 1}`);
      const desc = fObj.lookupMaybe?.(PDFName.of("FontDescriptor"), PDFDict);
      const isStd14 = /^(Helvetica|Times|Courier|Symbol|ZapfDingbats)/i.test(baseFont);
      if (isStd14 && !desc) unembeddedFonts.push(baseFont);
    }
  }

  // Real margin extraction via pdf.js text bounding boxes
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: raw.slice() });
  const jsDoc = await loadingTask.promise;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  let textItemsCount = 0;
  let leftColHits = 0, rightColHits = 0;
  const pagesToMeasure = Math.min(jsDoc.numPages, 4);

  for (let pNum = 1; pNum <= pagesToMeasure; pNum++) {
    const page = await jsDoc.getPage(pNum);
    const vp = page.getViewport({ scale: 1.0 });
    const tc = await page.getTextContent();
    for (const item of tc.items) {
      if (!item.str || !item.str.trim()) continue;
      const x = item.transform[4];
      const y = item.transform[5];
      const itemW = item.width || 0;
      const itemH = Math.abs(item.height || item.transform[0] || 10);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x + itemW);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y + itemH);
      textItemsCount++;
      if (x < vp.width * 0.45) leftColHits++;
      if (x > vp.width * 0.5) rightColHits++;
    }
  }
  await jsDoc.destroy();

  const hasText = textItemsCount > 0 && Number.isFinite(minX);
  const measuredMargins = hasText
    ? {
        leftIn: +Math.max(0, minX / 72).toFixed(2),
        rightIn: +Math.max(0, (width - maxX) / 72).toFixed(2),
        bottomIn: +Math.max(0, minY / 72).toFixed(2),
        topIn: +Math.max(0, (height - maxY) / 72).toFixed(2),
      }
    : { leftIn: 0, rightIn: 0, bottomIn: 0, topIn: 0 };

  const checks = [];
  const pushCheck = (id, label, status, expected, measured) => {
    checks.push({ id, label, status, expected, measured });
  };

  pushCheck(
    "paper_size",
    "Paper dimensions",
    detectedPaper === spec.paper ? "pass" : "fail",
    `${spec.paper} (${spec.widthIn}×${spec.heightIn} in)`,
    `${detectedPaper} (${widthIn}×${heightIn} in)`
  );
  pushCheck(
    "page_count",
    "Page limit",
    pageCount <= spec.maxMainPages ? "pass" : "fail",
    `<= ${spec.maxMainPages} pages`,
    `${pageCount} pages`
  );
  pushCheck(
    "margin_left",
    "Left margin",
    !hasText ? "warn" : measuredMargins.leftIn + 0.03 >= spec.minLeftIn ? "pass" : "fail",
    `>= ${spec.minLeftIn.toFixed(2)} in`,
    hasText ? `${measuredMargins.leftIn.toFixed(2)} in` : "No extractable text"
  );
  pushCheck(
    "margin_right",
    "Right margin",
    !hasText ? "warn" : measuredMargins.rightIn + 0.03 >= spec.minRightIn ? "pass" : "fail",
    `>= ${spec.minRightIn.toFixed(2)} in`,
    hasText ? `${measuredMargins.rightIn.toFixed(2)} in` : "No extractable text"
  );
  pushCheck(
    "margin_top_bottom",
    "Top / Bottom margins",
    !hasText
      ? "warn"
      : measuredMargins.topIn + 0.04 >= spec.minTopIn && measuredMargins.bottomIn + 0.04 >= spec.minBottomIn
        ? "pass"
        : "warn",
    `>= ${spec.minTopIn.toFixed(2)} / ${spec.minBottomIn.toFixed(2)} in`,
    hasText ? `${measuredMargins.topIn.toFixed(2)} / ${measuredMargins.bottomIn.toFixed(2)} in` : "N/A"
  );
  pushCheck(
    "type3_fonts",
    "Type-3 bitmap fonts",
    type3Fonts.length === 0 ? "pass" : "fail",
    "0 Type-3 fonts",
    `${type3Fonts.length} found`
  );
  pushCheck(
    "embedded_fonts",
    "Font embedding (PDF/A safety)",
    unembeddedFonts.length === 0 ? "pass" : "warn",
    "All fonts embedded",
    unembeddedFonts.length === 0 ? `${fontNames.size} fonts OK` : `${unembeddedFonts.length} Base-14 unembedded`
  );

  const passed = checks.filter((c) => c.status === "pass").length;
  const failed = checks.filter((c) => c.status === "fail").length;
  const warned = checks.filter((c) => c.status === "warn").length;

  return {
    schema: "KOVA_PAPER_PREFLIGHT_V1",
    venue: spec.label,
    venueId: spec.id,
    uploadedBytes: 0,
    sha256: await sha256Hex(raw),
    pageCount,
    paper: { detected: detectedPaper, widthIn, heightIn },
    margins: measuredMargins,
    layoutHint: rightColHits > leftColHits * 0.35 ? "two-column" : "single-column",
    fonts: Array.from(fontNames),
    type3Fonts,
    unembeddedFonts,
    summary: { passed, failed, warned, verdict: failed === 0 ? "READY" : "NEEDS_FIX" },
    checks,
  };
}

/** ENGINE 2: Deterministic BibTeX & DOI Auditor (brace-aware state machine) */
const PROPER_NOUNS = [
  "Bayesian", "GPU", "GPUs", "Transformer", "Transformers", "BERT", "GPT", "LLM", "LLMs",
  "ImageNet", "NeurIPS", "ICML", "ICLR", "CVPR", "IEEE", "ACM", "Python", "PyTorch",
  "TensorFlow", "CUDA", "LaTeX", "BibTeX", "Gaussian", "Markov", "Monte Carlo",
  "Laplace", "Fourier", "Navier", "Stokes", "Euler", "Hilbert", "Boolean",
  "Euclidean", "Riemannian", "ResNet", "GitHub",
];

/** Deterministic Unified Diff Generator (LCS hunk builder for patch -p1 / git apply) */
export function buildUnifiedDiff(origText, fixedText, origName = "original", fixedName = "fixed", contextLines = 3) {
  const aStr = String(origText ?? "").replace(/\r\n/g, "\n");
  const bStr = String(fixedText ?? "").replace(/\r\n/g, "\n");
  if (aStr === bStr) return "";
  const a = aStr.length ? aStr.replace(/\n$/, "").split("\n") : [];
  const b = bStr.length ? bStr.replace(/\n$/, "").split("\n") : [];

  const ops = [];
  if (a.length * b.length <= 400000) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) { ops.push({ t: " ", l: a[i], ai: i + 1, bi: j + 1 }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: "-", l: a[i], ai: i + 1, bi: j + 1 }); i++; }
      else { ops.push({ t: "+", l: b[j], ai: i + 1, bi: j + 1 }); j++; }
    }
    while (i < m) { ops.push({ t: "-", l: a[i], ai: i + 1, bi: j + 1 }); i++; }
    while (j < n) { ops.push({ t: "+", l: b[j], ai: i + 1, bi: j + 1 }); j++; }
  } else {
    const maxLen = Math.max(a.length, b.length);
    for (let k = 0; k < maxLen; k++) {
      if (k < a.length && k < b.length && a[k] === b[k]) ops.push({ t: " ", l: a[k], ai: k + 1, bi: k + 1 });
      else {
        if (k < a.length) ops.push({ t: "-", l: a[k], ai: k + 1, bi: k + 1 });
        if (k < b.length) ops.push({ t: "+", l: b[k], ai: k + 1, bi: k + 1 });
      }
    }
  }

  const changedIdx = [];
  ops.forEach((op, idx) => { if (op.t !== " ") changedIdx.push(idx); });
  if (!changedIdx.length) return "";

  const hunks = [];
  let hs = Math.max(0, changedIdx[0] - contextLines);
  let he = Math.min(ops.length - 1, changedIdx[0] + contextLines);
  for (let c = 1; c < changedIdx.length; c++) {
    const nextStart = Math.max(0, changedIdx[c] - contextLines);
    const nextEnd = Math.min(ops.length - 1, changedIdx[c] + contextLines);
    if (nextStart <= he + 1) he = nextEnd;
    else { hunks.push([hs, he]); hs = nextStart; he = nextEnd; }
  }
  hunks.push([hs, he]);

  const out = [`--- a/${origName}`, `+++ b/${fixedName}`];
  for (const [s, e] of hunks) {
    const slice = ops.slice(s, e + 1);
    const aStart = slice.find((x) => x.t !== "+")?.ai ?? 1;
    const bStart = slice.find((x) => x.t !== "-")?.bi ?? 1;
    const aCount = slice.filter((x) => x.t !== "+").length;
    const bCount = slice.filter((x) => x.t !== "-").length;
    out.push(`@@ -${aStart},${aCount} +${bStart},${bCount} @@`);
    for (const op of slice) out.push(`${op.t}${op.l}`);
  }
  return out.join("\n") + "\n";
}

function splitBibEntries(raw) {
  const entries = [];
  let i = 0;
  const len = raw.length;
  while (i < len) {
    const at = raw.indexOf("@", i);
    if (at === -1) break;
    let j = at + 1;
    while (j < len && /[a-zA-Z]/.test(raw[j])) j++;
    const type = raw.slice(at + 1, j).toLowerCase();
    while (j < len && /\s/.test(raw[j])) j++;
    if (raw[j] !== "{") {
      i = j + 1;
      continue;
    }
    const start = at;
    let depth = 0;
    let closed = false;
    while (j < len) {
      if (raw[j] === "{") depth++;
      else if (raw[j] === "}") {
        depth--;
        if (depth === 0) {
          closed = true;
          j++;
          break;
        }
      }
      j++;
    }
    entries.push({ type, text: raw.slice(start, j), closed });
    i = j;
  }
  return entries;
}

function parseBibFields(inner) {
  const fields = {};
  let i = 0;
  const n = inner.length;
  while (i < n) {
    while (i < n && /[\s,]/.test(inner[i])) i++;
    if (i >= n) break;
    const eq = inner.indexOf("=", i);
    if (eq === -1) break;
    const key = inner.slice(i, eq).trim().toLowerCase();
    i = eq + 1;
    while (i < n && /\s/.test(inner[i])) i++;
    let value = "";
    if (inner[i] === "{") {
      let d = 0;
      const s = i + 1;
      while (i < n) {
        if (inner[i] === "{") d++;
        else if (inner[i] === "}") {
          d--;
          if (d === 0) break;
        }
        i++;
      }
      value = inner.slice(s, i);
      i++;
    } else if (inner[i] === '"') {
      i++;
      const s = i;
      while (i < n && !(inner[i] === '"' && inner[i - 1] !== "\\")) i++;
      value = inner.slice(s, i);
      i++;
    } else {
      const s = i;
      while (i < n && inner[i] !== ",") i++;
      value = inner.slice(s, i).trim();
    }
    if (key) fields[key] = value.trim();
  }
  return fields;
}

function protectTitleAcronyms(title) {
  const changes = [];
  let out = title;
  for (const term of PROPER_NOUNS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Only wrap occurrences that are not already enclosed in braces
    let idx = 0;
    let rebuilt = "";
    while (idx < out.length) {
      const m = out.slice(idx).search(new RegExp(`\\b${escaped}\\b`));
      if (m === -1) {
        rebuilt += out.slice(idx);
        break;
      }
      const pos = idx + m;
      const before = out.slice(0, pos);
      let braceDepth = 0;
      for (const ch of before) {
        if (ch === "{") braceDepth++;
        else if (ch === "}") braceDepth = Math.max(0, braceDepth - 1);
      }
      rebuilt += out.slice(idx, pos);
      const token = out.slice(pos, pos + term.length);
      if (braceDepth === 0) {
        rebuilt += `{${token}}`;
        changes.push(term);
      } else {
        rebuilt += token;
      }
      idx = pos + term.length;
    }
    out = rebuilt;
  }
  return { title: out, changes: Array.from(new Set(changes)) };
}

export function auditBibtex(rawBib) {
  const entries = splitBibEntries(rawBib || "");
  const seenKeys = new Map();
  const issues = [];
  const cleanedBlocks = [];
  const stats = { entries: entries.length, duplicates: 0, errors: 0, warnings: 0, protectedTerms: 0 };

  for (const entry of entries) {
    if (entry.type === "comment" || entry.type === "preamble" || entry.type === "string") continue;
    const firstBrace = entry.text.indexOf("{");
    const firstComma = entry.text.indexOf(",", firstBrace);
    const key = firstComma !== -1 ? entry.text.slice(firstBrace + 1, firstComma).trim() : "unknown";
    const bodyRaw = firstComma !== -1 ? entry.text.slice(firstComma + 1, entry.closed ? -1 : undefined) : "";
    const fields = parseBibFields(bodyRaw);

    if (!entry.closed) {
      stats.errors++;
      issues.push({ key, severity: "error", rule: "unclosed-brace", msg: "Unclosed curly brace '{' — BibTeX/biber will abort parsing." });
    }
    if (seenKeys.has(key)) {
      stats.duplicates++;
      stats.errors++;
      issues.push({ key, severity: "error", rule: "duplicate-key", msg: `Duplicate citation key '${key}' (first seen earlier). Dropped in cleaned export.` });
      continue;
    }
    seenKeys.set(key, true);

    if (!fields.year) {
      stats.errors++;
      issues.push({ key, severity: "error", rule: "missing-year", msg: "Missing 'year' field." });
    }
    const hasVenue = Boolean(fields.journal || fields.booktitle || fields.publisher);
    if (!hasVenue) {
      stats.warnings++;
      issues.push({ key, severity: "warn", rule: "missing-venue", msg: "Missing venue ('journal' or 'booktitle')." });
    }
    if (!fields.doi && !fields.url) {
      stats.warnings++;
      issues.push({ key, severity: "warn", rule: "missing-doi", msg: "Missing 'doi' (or canonical URL)." });
    }
    const isArxiv = /arxiv/i.test(fields.archiveprefix || "") || /arxiv/i.test(fields.eprinttype || "") || fields.eprint;
    if (isArxiv && !hasVenue) {
      const yr = parseInt(fields.year || "0", 10);
      stats.warnings++;
      issues.push({
        key,
        severity: "warn",
        rule: "old-arxiv-preprint",
        msg: yr > 0 && yr <= 2024 ? `Old arXiv preprint (${yr}) without peer-reviewed venue — check for published version.` : "arXiv preprint without peer-reviewed venue.",
      });
    }

    if (fields.doi && /^https?:\/\/(?:dx\.)?doi\.org\//i.test(fields.doi)) {
      const canonicalDoi = fields.doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").trim();
      stats.warnings++;
      issues.push({
        key,
        severity: "warn",
        rule: "non-canonical-doi",
        msg: `Legacy DOI URL '${fields.doi}' normalized to canonical DOI '${canonicalDoi}'.`,
      });
      fields.doi = canonicalDoi;
    }
    if (fields.url && /^http:\/\/(?:dx\.)?doi\.org\//i.test(fields.url)) {
      const canonicalUrl = fields.url.replace(/^http:\/\/(?:dx\.)?doi\.org\//i, "https://doi.org/");
      stats.warnings++;
      issues.push({
        key,
        severity: "warn",
        rule: "legacy-dx-doi-url",
        msg: `Legacy http://dx.doi.org link upgraded to canonical '${canonicalUrl}'.`,
      });
      fields.url = canonicalUrl;
      if (!fields.doi) fields.doi = canonicalUrl.replace(/^https:\/\/doi\.org\//i, "");
    }

    if (fields.title) {
      const prot = protectTitleAcronyms(fields.title);
      if (prot.changes.length > 0) {
        stats.warnings++;
        stats.protectedTerms += prot.changes.length;
        issues.push({
          key,
          severity: "warn",
          rule: "unprotected-case",
          msg: `Unprotected capitals in title: ${prot.changes.join(", ")}. Auto-wrapped in cleaned .bib.`,
        });
        fields.title = prot.title;
      }
    }

    const fieldLines = Object.entries(fields).map(([k, v]) => `  ${k} = {${v}}`);
    cleanedBlocks.push(`@${entry.type}{${key},\n${fieldLines.join(",\n")}\n}`);
  }

  const cleanedBib = cleanedBlocks.join("\n\n") + (cleanedBlocks.length ? "\n" : "");
  const unifiedDiff = buildUnifiedDiff(rawBib || "", cleanedBib, "references.bib", "references_cleaned.bib");

  return {
    schema: "KOVA_BIBTEX_AUDIT_V1",
    stats,
    issues,
    cleanedBib,
    unifiedDiff,
  };
}

/** ENGINE 3: Double-Blind Anonymizer (real PDF metadata strip + text leak scanner) */
export async function runBlindAnonymize(pdfBytes, options = { strip: true }) {
  const raw = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
  const [beforeSha] = await Promise.all([sha256Hex(raw), ensurePdfLib()]);
  const { PDFDocument } = getPdfLib();
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });

  const metaBefore = {
    title: doc.getTitle() || "",
    author: doc.getAuthor() || "",
    subject: doc.getSubject() || "",
    keywords: (doc.getKeywords() || ""),
    creator: doc.getCreator() || "",
    producer: doc.getProducer() || "",
  };

  const metadataFindings = [];
  for (const [k, v] of Object.entries(metaBefore)) {
    if (String(v).trim()) {
      metadataFindings.push({ field: k, value: String(v).slice(0, 120) });
    }
  }

  // Real text extraction via pdf.js to detect identity leaks inside body
  const pdfjs = await getPdfJs();
  const jsDoc = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const textLeaks = [];
  const leakPatterns = [
    { kind: "GitHub URL / Handle", re: /https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?/gi },
    { kind: "Institutional Email", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:edu|ac\.[a-z]{2}|org|gov|com)/gi },
    { kind: "Grant / Funding ID", re: /\b(?:NSF|NSFC|NIH|ERC|DARPA|EPSRC)[-\s]?[A-Z0-9]{5,12}\b/gi },
    { kind: "ORCID Identifier", re: /\b\d{4}-\d{4}-\d{4}-\d{3}[0-9X]\b/g },
    { kind: "Self-citation Cue", re: /\b(?:our previous work|in our earlier paper|we previously showed)\b/gi },
  ];

  for (let pNum = 1; pNum <= jsDoc.numPages; pNum++) {
    const page = await jsDoc.getPage(pNum);
    const tc = await page.getTextContent();
    const pageText = tc.items.map((it) => it.str || "").join(" ");
    for (const pat of leakPatterns) {
      const matches = pageText.match(pat.re);
      if (matches) {
        for (const m of Array.from(new Set(matches)).slice(0, 4)) {
          textLeaks.push({ page: pNum, kind: pat.kind, snippet: m });
        }
      }
    }
  }
  await jsDoc.destroy();

  let cleanBytes = null;
  let afterSha = null;
  if (options.strip) {
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setCreator("");
    doc.setProducer("");
    doc.setCreationDate(new Date("2000-01-01T00:00:00Z"));
    doc.setModificationDate(new Date("2000-01-01T00:00:00Z"));
    cleanBytes = await doc.save();
    afterSha = await sha256Hex(cleanBytes);
  }

  return {
    schema: "KOVA_BLIND_AUDIT_V1",
    pageCount: doc.getPageCount(),
    metadataFindings,
    textLeaks,
    beforeSha,
    afterSha,
    cleanBytes,
  };
}

/** ENGINE 4: LaTeX Manuscript Lint + Auto-Fix Unified Diff Patch Engine */
export function lintLatex(rawTex) {
  const source = String(rawTex || "");
  const lines = source.split(/\r?\n/);
  const findings = [];
  const labels = new Map();
  const refs = [];
  let inFloat = null;
  let floatStart = 0;
  let floatHasCentering = false;
  const floatsMissingCentering = new Set();
  let needsBooktabs = false;
  let needsXurl = false;
  const hasPdfOutput = lines.slice(0, 6).some((l) => /\\pdfoutput\s*=\s*1/.test(l.replace(/%.*$/, "")));
  const hasBooktabsPkg = /\\usepackage(?:\[[^\]]*\])?\{[^}]*booktabs[^}]*\}/.test(source);
  const hasXurlPkg = /\\usepackage(?:\[[^\]]*\])?\{[^}]*xurl[^}]*\}/.test(source);

  if (!hasPdfOutput && lines.some((l) => /\\documentclass/.test(l))) {
    findings.push({
      line: 1,
      severity: "warn",
      rule: "missing-pdfoutput",
      msg: "Missing \\pdfoutput=1 in first 5 lines (required by arXiv pdflatex auto-detector).",
      fix: "Prepend \\pdfoutput=1 at line 1 before \\documentclass.",
    });
  }

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    const trimmed = line.replace(/%.*$/, "");

    // Legacy http://dx.doi.org URLs
    if (/http:\/\/(?:dx\.)?doi\.org\//i.test(trimmed)) {
      findings.push({
        line: ln,
        severity: "warn",
        rule: "legacy-dx-doi",
        msg: "Legacy http://dx.doi.org link — upgrade to canonical https://doi.org/.",
        fix: "Replace http://dx.doi.org/ with https://doi.org/.",
      });
    }

    // Unprotected proper nouns inside \title / \section / \subsection
    const headingMatch = trimmed.match(/\\(?:title|section|subsection)\*?\{([^}]+)\}/);
    if (headingMatch) {
      const prot = protectTitleAcronyms(headingMatch[1]);
      if (prot.changes.length > 0) {
        findings.push({
          line: ln,
          severity: "info",
          rule: "heading-case-protection",
          msg: `Unprotected proper nouns in heading: ${prot.changes.join(", ")}. Auto-braced in patch.`,
          fix: `Wrap ${prot.changes.map((t) => `{${t}}`).join(", ")} inside braces.`,
        });
      }
    }

    // Overfull \hbox risk
    if (trimmed.length > 130 && !/\\caption|\\begin|\\end/.test(trimmed)) {
      findings.push({
        line: ln,
        severity: "warn",
        rule: "hbox-long-line",
        msg: `Line length ${trimmed.length} chars — check for overfull \\hbox in narrow columns.`,
        fix: `Wrap URL or break equation across lines with \\allowbreak or aligned.`,
      });
    }
    const urlMatches = trimmed.match(/\\url\{([^}]+)\}/g) || [];
    for (const u of urlMatches) {
      if (u.length > 56) {
        needsXurl = true;
        findings.push({
          line: ln,
          severity: "warn",
          rule: "hbox-long-url",
          msg: `Long \\url{} (${u.length} chars) frequently overflows conference margins.`,
          fix: `Add \\usepackage{xurl} or shorten link text via \\href{...}{short label}.`,
        });
      }
    }

    // Hardcoded absolute paths
    if (/(?:\/Users\/|\/home\/|[A-Za-z]:\\)/.test(trimmed)) {
      findings.push({
        line: ln,
        severity: "error",
        rule: "absolute-path",
        msg: "Hardcoded absolute filesystem path breaks reproducibility on Overleaf / co-author machines.",
        fix: `Use relative path: ./figures/filename.pdf`,
      });
    }

    // Non-booktabs tables
    if (/\\begin\{tabular\}\{[^}]*\|[^}]*\}/.test(trimmed)) {
      needsBooktabs = true;
      findings.push({
        line: ln,
        severity: "warn",
        rule: "booktabs-vertical-rule",
        msg: "Vertical rule '|' detected in tabular spec — discouraged by NeurIPS/ICML/ACL style guides.",
        fix: `Remove '|' and use \\usepackage{booktabs} with \\toprule, \\midrule, \\bottomrule.`,
      });
    }
    if (/\\hline\b/.test(trimmed)) {
      needsBooktabs = true;
      findings.push({
        line: ln,
        severity: "info",
        rule: "booktabs-hline",
        msg: "Found \\hline — prefer \\toprule / \\midrule / \\bottomrule for publication typography.",
        fix: `Replace \\hline with \\toprule / \\midrule / \\bottomrule.`,
      });
    }

    // Float centering tracking
    const beginFloat = trimmed.match(/\\begin\{(figure|table)\*?\}/);
    if (beginFloat) {
      inFloat = beginFloat[1];
      floatStart = ln;
      floatHasCentering = false;
    }
    if (inFloat && /\\centering\b/.test(trimmed)) {
      floatHasCentering = true;
    }
    if (inFloat && new RegExp(`\\\\end\\{${inFloat}\\*?\\}`).test(trimmed)) {
      if (!floatHasCentering) {
        floatsMissingCentering.add(floatStart);
        findings.push({
          line: floatStart,
          severity: "warn",
          rule: "missing-centering",
          msg: `${inFloat} environment at line ${floatStart} is missing \\centering.`,
          fix: `Insert \\centering right after \\begin{${inFloat}}.`,
        });
      }
      inFloat = null;
    }

    // Label & ref collection
    const labelMatches = [...trimmed.matchAll(/\\label\{([^}]+)\}/g)];
    for (const m of labelMatches) labels.set(m[1].trim(), ln);

    const refMatches = [...trimmed.matchAll(/\\(?:eq|auto|c|C)?ref\{([^}]+)\}/g)];
    for (const m of refMatches) {
      m[1].split(",").forEach((r) => refs.push({ name: r.trim(), line: ln }));
    }
  });

  const usedLabels = new Set();
  for (const ref of refs) {
    if (labels.has(ref.name)) usedLabels.add(ref.name);
    else {
      findings.push({
        line: ref.line,
        severity: "error",
        rule: "dangling-ref",
        msg: `Dangling reference \\ref{${ref.name}} has no matching \\label.`,
        fix: `Define \\label{${ref.name}} or fix typo.`,
      });
    }
  }
  for (const [name, ln] of labels.entries()) {
    if (!usedLabels.has(name)) {
      findings.push({
        line: ln,
        severity: "info",
        rule: "unused-label",
        msg: `Label '${name}' is never referenced in the manuscript.`,
        fix: `Reference with \\ref{${name}} or remove unused label.`,
      });
    }
  }

  // Deterministic Auto-Fix Pass -> builds fixedTex + genuine unified .diff patch
  const fixedLines = [];
  let autoFixCount = 0;
  if (!hasPdfOutput && lines.some((l) => /\\documentclass/.test(l))) {
    fixedLines.push("\\pdfoutput=1");
    autoFixCount++;
  }

  let inTabular = false;
  let tabHlineTotal = 0;
  let tabHlineSeen = 0;

  for (let i = 0; i < lines.length; i++) {
    const ln = i + 1;
    let cur = lines[i];

    if (/\\begin\{tabular\}/.test(cur)) {
      inTabular = true;
      tabHlineSeen = 0;
      tabHlineTotal = 0;
      for (let k = i; k < lines.length; k++) {
        if (/\\hline\b/.test(lines[k])) tabHlineTotal++;
        if (/\\end\{tabular\}/.test(lines[k])) break;
      }
      if (/\\begin\{tabular\}\{[^}]*\|[^}]*\}/.test(cur)) {
        cur = cur.replace(/(\\begin\{tabular\}\{)([^}]+)(\})/, (_, a, spec, b) => `${a}${spec.replace(/\|/g, "")}${b}`);
        autoFixCount++;
      }
    } else if (inTabular && /\\end\{tabular\}/.test(cur)) {
      inTabular = false;
    }

    if (inTabular && /\\hline\b/.test(cur)) {
      tabHlineSeen++;
      const rep = tabHlineSeen === 1 ? "\\toprule" : (tabHlineSeen === tabHlineTotal ? "\\bottomrule" : "\\midrule");
      cur = cur.replace(/\\hline\b/g, rep);
      autoFixCount++;
    }

    if (/http:\/\/(?:dx\.)?doi\.org\//i.test(cur)) {
      cur = cur.replace(/http:\/\/(?:dx\.)?doi\.org\//gi, "https://doi.org/");
      autoFixCount++;
    }

    // Rewrite absolute filesystem paths to portable relative paths
    const posixPathRe = /(?:\/Users\/|\/home\/)[^\s{}]+?\/([A-Za-z0-9_.-]+\.[A-Za-z0-9]+)/g;
    if (posixPathRe.test(cur)) {
      cur = cur.replace(posixPathRe, (_, fname) => {
        autoFixCount++;
        return /\.(?:csv|tsv|txt|json)$/i.test(fname) ? `./data/${fname}` : `./figures/${fname}`;
      });
    }
    const winPathRe = /[A-Za-z]:\\[^\s{}]+?\\([A-Za-z0-9_.-]+\.[A-Za-z0-9]+)/g;
    if (winPathRe.test(cur)) {
      cur = cur.replace(winPathRe, (_, fname) => {
        autoFixCount++;
        return /\.(?:csv|tsv|txt|json)$/i.test(fname) ? `./data/${fname}` : `./figures/${fname}`;
      });
    }

    // Protect proper nouns inside \title / \section / \subsection
    if (/\\(?:title|section|subsection)\*?\{[^}]+\}/.test(cur)) {
      cur = cur.replace(/(\\(?:title|section|subsection)\*?\{)([^}]+)(\})/, (_, a, body, b) => {
        const prot = protectTitleAcronyms(body);
        if (prot.changes.length > 0) {
          autoFixCount += prot.changes.length;
          return `${a}${prot.title}${b}`;
        }
        return `${a}${body}${b}`;
      });
    }

    fixedLines.push(cur);

    // Inject missing packages cleanly right after \documentclass
    if (/\\documentclass/.test(cur)) {
      if (needsBooktabs && !hasBooktabsPkg) {
        fixedLines.push("\\usepackage{booktabs}");
        autoFixCount++;
      }
      if (needsXurl && !hasXurlPkg) {
        fixedLines.push("\\usepackage{xurl}");
        autoFixCount++;
      }
    }

    // Insert \centering into uncentered floats
    if (floatsMissingCentering.has(ln)) {
      const indent = (cur.match(/^(\s*)/)?.[1] || "") + "  ";
      fixedLines.push(`${indent}\\centering`);
      autoFixCount++;
    }
  }

  const fixedTex = fixedLines.join("\n") + (source.endsWith("\n") && !fixedLines[fixedLines.length - 1]?.endsWith("\n") ? "" : "");
  const unifiedDiff = buildUnifiedDiff(source, fixedTex, "main.tex", "main_fixed.tex");

  findings.sort((a, b) => a.line - b.line);
  const fixCmds = Array.from(new Set(findings.map((f) => `Line ${f.line} [${f.rule}]: ${f.fix}`)));

  return {
    schema: "KOVA_LATEX_LINT_V1",
    lineCount: lines.length,
    labelCount: labels.size,
    refCount: refs.length,
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warn").length,
    findings,
    fixCommands: fixCmds.join("\n"),
    fixedTex,
    unifiedDiff,
    autoFixCount,
  };
}

/** ENGINE 5: Figure DPI & Viénot 1999 Colorblind Simulator */
function readImageMetadata(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // PNG signature: 89 50 4E 47
  if (bytes.length > 24 && dv.getUint32(0) === 0x89504e47) {
    let offset = 8;
    let width = 0, height = 0, dpiX = null, dpiY = null;
    while (offset + 8 < bytes.length) {
      const length = dv.getUint32(offset);
      const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
      if (type === "IHDR" && offset + 16 < bytes.length) {
        width = dv.getUint32(offset + 8);
        height = dv.getUint32(offset + 12);
      } else if (type === "pHYs" && length === 9) {
        const ppmX = dv.getUint32(offset + 8);
        const ppmY = dv.getUint32(offset + 12);
        const unit = bytes[offset + 16];
        if (unit === 1) {
          dpiX = Math.round(ppmX * 0.0254);
          dpiY = Math.round(ppmY * 0.0254);
        }
      }
      offset += 12 + length;
      if (type === "IEND") break;
    }
    return { format: "PNG", width, height, embeddedDpiX: dpiX, embeddedDpiY: dpiY };
  }
  // JPEG signature: FF D8
  if (bytes.length > 20 && dv.getUint16(0) === 0xffd8) {
    let offset = 2;
    let width = 0, height = 0, dpiX = null, dpiY = null;
    while (offset + 4 < bytes.length) {
      const marker = dv.getUint16(offset);
      if (marker === 0xffda) break;
      const len = dv.getUint16(offset + 2);
      if (marker === 0xffe0 && offset + 16 < bytes.length) {
        const unit = bytes[offset + 11];
        const xd = dv.getUint16(offset + 12);
        const yd = dv.getUint16(offset + 14);
        if (unit === 1) { dpiX = xd; dpiY = yd; }
        else if (unit === 2) { dpiX = Math.round(xd * 2.54); dpiY = Math.round(yd * 2.54); }
      }
      if ((marker === 0xffc0 || marker === 0xffc2) && offset + 9 < bytes.length) {
        height = dv.getUint16(offset + 5);
        width = dv.getUint16(offset + 7);
      }
      offset += 2 + len;
    }
    return { format: "JPEG", width, height, embeddedDpiX: dpiX, embeddedDpiY: dpiY };
  }
  return { format: "Image", width: 0, height: 0, embeddedDpiX: null, embeddedDpiY: null };
}

// Standard linear sRGB helpers + Viénot 1999 3x3 simulation matrices
const srgbToLin = (v) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const linToSrgb = (v) => {
  const c = Math.max(0, Math.min(1, v));
  return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255);
};
const CVD_MATRICES = {
  deuteranopia: [
    0.29275, 0.70725, 0.0,
    0.29275, 0.70725, 0.0,
    -0.02187, 0.02187, 1.0,
  ],
  protanopia: [
    0.152286, 0.847714, 0.0,
    0.152286, 0.847714, 0.0,
    -0.00450, 0.00450, 1.0,
  ],
};

function applyCvdMatrix(srcData, matrix) {
  const out = new Uint8ClampedArray(srcData.length);
  for (let i = 0; i < srcData.length; i += 4) {
    const r = srgbToLin(srcData[i]);
    const g = srgbToLin(srcData[i + 1]);
    const b = srgbToLin(srcData[i + 2]);
    out[i] = linToSrgb(matrix[0] * r + matrix[1] * g + matrix[2] * b);
    out[i + 1] = linToSrgb(matrix[3] * r + matrix[4] * g + matrix[5] * b);
    out[i + 2] = linToSrgb(matrix[6] * r + matrix[7] * g + matrix[8] * b);
    out[i + 3] = srcData[i + 3];
  }
  return out;
}

export async function analyzeFigureAndColorblind(bytes, targetWidthIn = 5.5) {
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const meta = readImageMetadata(raw);
  const mime = meta.format === "JPEG" ? "image/jpeg" : "image/png";
  const blobUrl = URL.createObjectURL(new Blob([raw], { type: mime }));
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not decode image bytes"));
    el.src = blobUrl;
  });
  URL.revokeObjectURL(blobUrl);

  const pxW = meta.width || img.naturalWidth;
  const pxH = meta.height || img.naturalHeight;
  const effectiveDpi = Math.round(pxW / Math.max(0.5, Number(targetWidthIn) || 5.5));
  const dpiPass = effectiveDpi >= 300;

  // Render preview canvases capped at 600px wide for crisp instant Viénot simulation
  const maxW = 600;
  const ratio = pxW > maxW ? maxW / pxW : 1;
  const cw = Math.max(1, Math.round(pxW * ratio));
  const ch = Math.max(1, Math.round(pxH * ratio));

  const origCanvas = document.createElement("canvas");
  origCanvas.width = cw;
  origCanvas.height = ch;
  const octx = origCanvas.getContext("2d");
  octx.drawImage(img, 0, 0, cw, ch);
  const srcImg = octx.getImageData(0, 0, cw, ch);

  const deutCanvas = document.createElement("canvas");
  deutCanvas.width = cw;
  deutCanvas.height = ch;
  deutCanvas.getContext("2d").putImageData(new ImageData(applyCvdMatrix(srcImg.data, CVD_MATRICES.deuteranopia), cw, ch), 0, 0);

  const protCanvas = document.createElement("canvas");
  protCanvas.width = cw;
  protCanvas.height = ch;
  protCanvas.getContext("2d").putImageData(new ImageData(applyCvdMatrix(srcImg.data, CVD_MATRICES.protanopia), cw, ch), 0, 0);

  // Measure saturated red-vs-green pixel co-presence as accessibility cue
  let redPx = 0, greenPx = 0;
  for (let i = 0; i < srcImg.data.length; i += 16) {
    const r = srcImg.data[i], g = srcImg.data[i + 1], b = srcImg.data[i + 2];
    if (r > 150 && g < 110 && b < 110) redPx++;
    if (g > 125 && r < 110 && b < 110) greenPx++;
  }
  const hasRedGreenRisk = redPx > 12 && greenPx > 12;

  return {
    schema: "KOVA_FIGURE_CHECK_V1",
    format: meta.format,
    widthPx: pxW,
    heightPx: pxH,
    embeddedDpi: meta.embeddedDpiX,
    targetWidthIn: Number(targetWidthIn),
    effectiveDpi,
    dpiPass,
    hasRedGreenRisk,
    redGreenStats: { redSampled: redPx, greenSampled: greenPx },
    canvases: { original: origCanvas, deuteranopia: deutCanvas, protanopia: protCanvas },
  };
}

/** ENGINE 6: Submission Checklist & SHA-256 Manifest Builder */
export function getChecklistForVenue(venueKey = "neurips") {
  const base = [
    { id: "paper_margins", label: "Paper size, page count, and margins match exact venue template", req: VENUE_SPECS[venueKey]?.note || "Template compliance" },
    { id: "embedded_fonts", label: "All fonts embedded (zero Type-3 bitmap fonts in figures or math)", req: "PDF/A & printer safety" },
    { id: "bib_clean", label: "BibTeX keys deduplicated; DOIs verified; acronyms protected in {...}", req: "Reference integrity" },
    { id: "latex_hygiene", label: "Zero dangling \\ref{}, hardcoded paths, or overfull \\hbox warnings", req: "LaTeX build hygiene" },
    { id: "fig_dpi_cvd", label: "Figures >= 300 DPI at print width and distinguishable under Deuteranopia", req: "Accessibility & print" },
  ];
  if (VENUE_SPECS[venueKey]?.doubleBlind) {
    base.splice(1, 0, {
      id: "blind_strip",
      label: "PDF metadata stripped (Author/Title/Subject) and no GitHub/grant/email leaks",
      req: "Double-blind anonymity",
    });
  }
  if (venueKey === "neurips") {
    base.push({ id: "paper_checklist", label: "Official NeurIPS Paper Checklist included after References", req: "Mandatory desk-reject check" });
  } else if (venueKey === "ieee") {
    base.push({ id: "ieee_copyright", label: "IEEE Copyright notice & ORCID IDs prepared for camera-ready", req: "IEEE Xplore publishing" });
  } else if (venueKey === "acm") {
    base.push({ id: "acm_ccs", label: "CCS Concepts XML and alt-text descriptions added for figures", req: "ACM accessibility policy" });
  }
  return base;
}

export async function buildSubmissionManifest({ venueKey, manuscriptTitle, checkedIds, fileSha256 }) {
  const spec = VENUE_SPECS[venueKey] || VENUE_SPECS.neurips;
  const items = getChecklistForVenue(venueKey).map((it) => ({
    id: it.id,
    label: it.label,
    checked: checkedIds.includes(it.id),
  }));
  const payload = {
    schema: "KOVA_PAPER_SUBMISSION_MANIFEST_V1",
    generated_at: new Date().toISOString(),
    uploaded_bytes: 0,
    venue: spec.label,
    manuscript_title: manuscriptTitle || "Untitled Manuscript",
    manuscript_sha256: fileSha256 || "not-attached",
    completion: {
      checked: items.filter((i) => i.checked).length,
      total: items.length,
    },
    checklist: items,
  };
  const enc = new TextEncoder().encode(JSON.stringify(payload));
  payload.manifest_sha256 = await sha256Hex(enc);
  return payload;
}

/** ENGINE 7: Genuine POSIX ustar .tar Binary Builder + arXiv / IEEE eXpress Preflight */
const ARXIV_CAP_BYTES = 50 * 1024 * 1024; // 50 MB hard arXiv package limit
const ARXIV_JUNK_RE = /(?:^|\/)(?:\.DS_Store|Thumbs\.db|\.git(?:\/|$)|.*\.aux$|.*\.log$|.*\.out$|.*\.toc$|.*\.lof$|.*\.lot$|.*\.fls$|.*\.fdb_latexmk$|.*\.synctex(?:\.gz)?$|.*\.nav$|.*\.snm$|.*\.blg$)/i;

function writeTarAscii(buf, offset, maxLen, str) {
  const bytes = new TextEncoder().encode(String(str || ""));
  const n = Math.min(bytes.length, maxLen);
  for (let i = 0; i < n; i++) buf[offset + i] = bytes[i];
}

function writeTarOctal(buf, offset, width, value) {
  const oct = Math.max(0, Math.floor(Number(value) || 0)).toString(8);
  const padded = oct.padStart(width - 1, "0").slice(-(width - 1));
  writeTarAscii(buf, offset, width - 1, padded);
  buf[offset + width - 1] = 0;
}

export function buildPosixUstarTar(files, mtimeSec = 1767225600) {
  const encoder = new TextEncoder();
  const blocks = [];

  for (const f of files) {
    const cleanPath = String(f.name || "file.txt")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .replace(/^\.\//, "")
      .replace(/\/+/g, "/");
    const data = f.bytes instanceof Uint8Array
      ? f.bytes
      : (typeof f.bytes === "string" ? encoder.encode(f.bytes) : new Uint8Array(f.bytes || 0));

    let namePart = cleanPath;
    let prefixPart = "";
    if (encoder.encode(cleanPath).length > 100) {
      const slash = cleanPath.lastIndexOf("/");
      if (slash > 0 && cleanPath.length - slash - 1 <= 100) {
        prefixPart = cleanPath.slice(0, slash).slice(0, 155);
        namePart = cleanPath.slice(slash + 1);
      } else {
        namePart = cleanPath.slice(-99);
      }
    }

    const header = new Uint8Array(512);
    writeTarAscii(header, 0, 100, namePart);
    writeTarOctal(header, 100, 8, f.mode ?? 0o644);
    writeTarOctal(header, 108, 8, 0);
    writeTarOctal(header, 116, 8, 0);
    writeTarOctal(header, 124, 12, data.length);
    writeTarOctal(header, 136, 12, f.mtime ?? mtimeSec);
    // Checksum field must be 8 ASCII spaces (0x20) during sum computation
    for (let i = 148; i < 156; i++) header[i] = 0x20;
    header[156] = 0x30; // '0' regular file
    writeTarAscii(header, 257, 6, "ustar");
    header[262] = 0x00;
    writeTarAscii(header, 263, 2, "00");
    writeTarAscii(header, 265, 32, "author");
    writeTarAscii(header, 297, 32, "arxiv");
    writeTarOctal(header, 329, 8, 0);
    writeTarOctal(header, 337, 8, 0);
    if (prefixPart) writeTarAscii(header, 345, 155, prefixPart);

    let sum = 0;
    for (let i = 0; i < 512; i++) sum += header[i];
    const chk = sum.toString(8).padStart(6, "0");
    writeTarAscii(header, 148, 6, chk);
    header[154] = 0x00;
    header[155] = 0x20;

    blocks.push(header);

    const paddedLen = Math.ceil(data.length / 512) * 512;
    if (paddedLen > 0) {
      const payload = new Uint8Array(paddedLen);
      payload.set(data, 0);
      blocks.push(payload);
    }
  }

  // POSIX mandatory 1024-byte zero EOF trailer (two 512-byte zero blocks)
  blocks.push(new Uint8Array(1024));

  const totalBytes = blocks.reduce((acc, b) => acc + b.length, 0);
  const out = new Uint8Array(totalBytes);
  let cursor = 0;
  for (const b of blocks) {
    out.set(b, cursor);
    cursor += b.length;
  }
  return { bytes: out, totalBytes, blockCount: totalBytes / 512, fileCount: files.length };
}

export function verifyPosixUstarTar(tarBytes) {
  const raw = tarBytes instanceof Uint8Array ? tarBytes : new Uint8Array(tarBytes);
  if (raw.length < 1024 || raw.length % 512 !== 0) {
    return { valid: false, reason: "Not 512-byte block aligned", entries: [] };
  }
  const dec = new TextDecoder();
  const entries = [];
  let offset = 0;
  while (offset + 512 <= raw.length) {
    const hdr = raw.subarray(offset, offset + 512);
    let allZero = true;
    for (let i = 0; i < 512; i++) { if (hdr[i] !== 0) { allZero = false; break; } }
    if (allZero) break;

    const magic = dec.decode(hdr.subarray(257, 262));
    if (magic !== "ustar") return { valid: false, reason: `Bad magic '${magic}' at offset ${offset}`, entries };

    const storedChk = parseInt(dec.decode(hdr.subarray(148, 154)).replace(/\0.*/, "").trim(), 8);
    let computed = 0;
    for (let i = 0; i < 512; i++) computed += (i >= 148 && i < 156) ? 0x20 : hdr[i];
    if (storedChk !== computed) {
      return { valid: false, reason: `Checksum mismatch at offset ${offset}: ${storedChk} != ${computed}`, entries };
    }

    const name = dec.decode(hdr.subarray(0, 100)).replace(/\0.*$/, "");
    const prefix = dec.decode(hdr.subarray(345, 500)).replace(/\0.*$/, "");
    const size = parseInt(dec.decode(hdr.subarray(124, 136)).replace(/\0.*/, "").trim(), 8) || 0;
    entries.push({ name: prefix ? `${prefix}/${name}` : name, size, checksumOctal: storedChk.toString(8) });
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return { valid: entries.length > 0, entries, totalBytes: raw.length, blockCount: raw.length / 512 };
}

export async function generateSampleArxivBundle() {
  const enc = new TextEncoder();
  const fig = await generateSampleFigurePng("high_dpi");
  const mainTex = `\\documentclass[10pt]{article}
\\usepackage{graphicx}
\\usepackage{booktabs}
\\usepackage{hyperref}

\\title{Spectral Collocation Preconditioning for {Bayesian} {GPU} Solvers}
\\author{Anonymous Authors}

\\begin{document}
\\maketitle

\\section{Introduction}\\label{sec:intro}
Recent attention architectures~\\cite{vaswani2017attention} and {Bayesian} scaling laws~\\cite{smith2024bayesian} rely on stable quadrature.
As shown in Figure~\\ref{fig:convergence} and Section~\\ref{sec:method}, local preconditioning reduces iteration count by 2.4x.

\\section{Method}\\label{sec:method}
\\begin{figure}[t]
  \\centering
  \\includegraphics[width=0.92\\linewidth]{/Users/researcher/Desktop/paper_figs/fig1.png}
  \\caption{Convergence curves verified at 300+ DPI and colorblind-safe contrast.}
  \\label{fig:convergence}
\\end{figure}

\\bibliographystyle{plain}
\\bibliography{refs}
\\end{document}
`;

  const refsBib = `@inproceedings{vaswani2017attention,
  title = {Attention Is All You Need},
  author = {Vaswani, Ashish and Shazeer, Noam and Parmar, Niki},
  booktitle = {Advances in Neural Information Processing Systems},
  year = {2017},
  doi = {10.48550/arXiv.1706.03762}
}

@article{smith2024bayesian,
  title = {{Bayesian} inference for {Transformer} models on {ImageNet} with {GPU} kernels},
  author = {Smith, Jordan and Patel, Maya},
  journal = {Journal of Machine Learning Practice},
  year = {2024},
  doi = {10.1109/TPAMI.2024.00123}
}
`;

  return [
    { name: "main.tex", bytes: enc.encode(mainTex) },
    { name: "refs.bib", bytes: enc.encode(refsBib) },
    { name: "fig1.png", bytes: fig.bytes },
    { name: ".DS_Store", bytes: new Uint8Array([0, 0, 0, 1, 66, 117, 100, 49, 0, 0, 16, 0, 0, 0, 8, 0]) },
  ];
}

export async function runArxivTarballPreflight(rawFiles = []) {
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const checks = [];
  const excludedFiles = [];
  const normalized = [];

  for (const f of rawFiles) {
    const cleanName = String(f.name || "").replace(/\\/g, "/").replace(/^\/+/, "").replace(/^\.\//, "");
    const bytes = f.bytes instanceof Uint8Array ? f.bytes : new Uint8Array(f.bytes || 0);
    if (ARXIV_JUNK_RE.test(cleanName)) {
      excludedFiles.push({ name: cleanName, size: bytes.length, reason: "Build / OS junk stripped automatically" });
      continue;
    }
    normalized.push({ name: cleanName, bytes });
  }

  const fileMap = new Map(normalized.map((f) => [f.name.toLowerCase(), f]));
  const baseNameMap = new Map(normalized.map((f) => [f.name.split("/").pop().toLowerCase(), f.name]));
  const texFiles = normalized.filter((f) => /\.tex$/i.test(f.name));
  const bibFiles = normalized.filter((f) => /\.bib$/i.test(f.name));
  const bblFiles = normalized.filter((f) => /\.bbl$/i.test(f.name));

  let mainTexFile = texFiles.find((f) => /\\documentclass/.test(dec.decode(f.bytes))) || texFiles[0] || null;
  let pdfOutputAdded = false;
  let absPathsFound = [];
  let absPathsAutoFixed = 0;
  const missingGraphics = [];
  const foundGraphics = [];
  const allLabels = new Set();
  const allRefs = [];
  const allCites = [];
  const bibKeys = new Set();
  let epsWithPdflatex = false;

  // Collect BibTeX keys
  for (const bf of bibFiles) {
    const txt = dec.decode(bf.bytes);
    for (const m of txt.matchAll(/@[a-zA-Z]+\s*\{\s*([^,\s]+)\s*,/g)) bibKeys.add(m[1].trim());
  }
  for (const bbl of bblFiles) {
    const txt = dec.decode(bbl.bytes);
    for (const m of txt.matchAll(/\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}/g)) bibKeys.add(m[1].trim());
  }

  // Inspect & auto-sanitize each .tex file
  const packedFiles = normalized.map((f) => {
    if (!/\.tex$/i.test(f.name)) return f;
    let txt = dec.decode(f.bytes);
    const isMain = mainTexFile && f.name === mainTexFile.name;

    // 1. \pdfoutput=1 in top 5 lines
    if (isMain) {
      const top5 = txt.split(/\r?\n/).slice(0, 5).join("\n");
      if (!/\\pdfoutput\s*=\s*1/.test(top5)) {
        txt = `\\pdfoutput=1\n${txt}`;
        pdfOutputAdded = true;
      }
    }

    // 2. Absolute paths check & auto-rewrite when matching asset exists
    const absMatches = [...txt.matchAll(/(?:\/Users\/|\/home\/|[A-Za-z]:\\)[^\s{}"]+/g)];
    for (const m of absMatches) {
      const rawPath = m[0];
      absPathsFound.push(rawPath);
      const base = rawPath.split(/[\\/]/).pop();
      const matched = baseNameMap.get(base.toLowerCase());
      if (matched) {
        txt = txt.split(rawPath).join(matched);
        absPathsAutoFixed++;
      }
    }

    // 3. Check \includegraphics assets (after path rewrite)
    for (const m of txt.matchAll(/\\includegraphics(?:\[[^\]]*\])?\{([^}]+)\}/g)) {
      const target = m[1].trim().replace(/^\.\//, "");
      if (/\.eps$/i.test(target)) epsWithPdflatex = true;
      const candidates = [target, `${target}.pdf`, `${target}.png`, `${target}.jpg`, `${target}.jpeg`, `${target}.eps`];
      const hit = candidates.find((c) => fileMap.has(c.toLowerCase()) || baseNameMap.has(c.split("/").pop().toLowerCase()));
      if (hit) foundGraphics.push(target);
      else missingGraphics.push(target);
    }

    // 4. Labels, refs & cites
    for (const m of txt.matchAll(/\\label\{([^}]+)\}/g)) allLabels.add(m[1].trim());
    for (const m of txt.matchAll(/\\(?:eq|auto|c|C)?ref\{([^}]+)\}/g)) {
      m[1].split(",").forEach((r) => { if (r.trim()) allRefs.push(r.trim()); });
    }
    for (const m of txt.matchAll(/\\cite[a-zA-Z*]*(?:\[[^\]]*\])*\{([^}]+)\}/g)) {
      m[1].split(",").forEach((c) => { if (c.trim()) allCites.push(c.trim()); });
    }

    return { name: f.name, bytes: enc.encode(txt) };
  });

  const danglingRefs = Array.from(new Set(allRefs.filter((r) => !allLabels.has(r))));
  const missingCites = Array.from(new Set(allCites.filter((c) => !bibKeys.has(c))));

  // Build genuine POSIX ustar .tar binary in browser RAM
  const tarBuilt = buildPosixUstarTar(packedFiles);
  const tarVerify = verifyPosixUstarTar(tarBuilt.bytes);
  const tarSha256 = await sha256Hex(tarBuilt.bytes);
  const rawTotalBytes = packedFiles.reduce((acc, f) => acc + f.bytes.length, 0);
  const sizeMb = +(tarBuilt.totalBytes / (1024 * 1024)).toFixed(3);

  checks.push({
    id: "main_tex",
    label: "Root LaTeX entry point",
    status: mainTexFile ? "pass" : "fail",
    expected: "1 file with \\documentclass",
    measured: mainTexFile ? mainTexFile.name : "No .tex entry point found",
  });
  checks.push({
    id: "pdfoutput",
    label: "arXiv \\pdfoutput=1 directive",
    status: !mainTexFile ? "fail" : (pdfOutputAdded ? "warn" : "pass"),
    expected: "\\pdfoutput=1 in lines 1-5",
    measured: pdfOutputAdded ? "Missing in source → auto-prepended in .tar" : "Present in source",
  });
  checks.push({
    id: "size_cap",
    label: "arXiv 50 MB package cap",
    status: tarBuilt.totalBytes <= ARXIV_CAP_BYTES ? "pass" : "fail",
    expected: "<= 50.00 MB",
    measured: `${sizeMb.toFixed(3)} MB (${tarBuilt.totalBytes.toLocaleString()} B)`,
  });
  checks.push({
    id: "abs_paths",
    label: "Forbidden absolute file paths",
    status: absPathsFound.length === 0 ? "pass" : (absPathsAutoFixed === absPathsFound.length ? "warn" : "fail"),
    expected: "0 /Users/ or C:\\ paths",
    measured: absPathsFound.length === 0
      ? "0 found"
      : `${absPathsFound.length} found (${absPathsAutoFixed} auto-rewritten to relative in .tar)`,
  });
  checks.push({
    id: "graphics_assets",
    label: "\\includegraphics asset completeness",
    status: missingGraphics.length === 0 ? "pass" : "fail",
    expected: "All referenced figures bundled",
    measured: missingGraphics.length === 0
      ? `${foundGraphics.length}/${foundGraphics.length} bundled`
      : `Missing: ${missingGraphics.join(", ")}`,
  });
  checks.push({
    id: "cross_refs",
    label: "\\ref / \\cite cross-reference integrity",
    status: danglingRefs.length === 0 && missingCites.length === 0 ? "pass" : "fail",
    expected: "0 dangling refs or missing cite keys",
    measured: `Refs: ${allRefs.length - danglingRefs.length}/${allRefs.length} · Cites: ${allCites.length - missingCites.length}/${allCites.length}`,
  });
  checks.push({
    id: "junk_excluded",
    label: "Build & OS artifact exclusion",
    status: "pass",
    expected: "Exclude .aux/.log/.DS_Store",
    measured: excludedFiles.length > 0 ? `Stripped ${excludedFiles.length} junk file(s) (${excludedFiles.map((x) => x.name).join(", ")})` : "Bundle already clean",
  });
  checks.push({
    id: "ieee_express_compat",
    label: "IEEE eXpress & pdflatex compatibility",
    status: epsWithPdflatex ? "warn" : "pass",
    expected: "Vector PDF/PNG compatible with pdflatex",
    measured: epsWithPdflatex ? "EPS figure detected with \\pdfoutput=1 (convert to PDF)" : "Clean pdflatex-safe figure types",
  });
  checks.push({
    id: "ustar_binary",
    label: "POSIX ustar .tar binary verification",
    status: tarVerify.valid ? "pass" : "fail",
    expected: "512-byte ustar blocks + checksums + 1024 B EOF",
    measured: tarVerify.valid ? `VERIFIED (${tarVerify.blockCount} blocks · ${tarVerify.entries.length} entries)` : tarVerify.reason,
  });

  const passed = checks.filter((c) => c.status === "pass").length;
  const warned = checks.filter((c) => c.status === "warn").length;
  const failed = checks.filter((c) => c.status === "fail").length;

  return {
    schema: "KOVA_ARXIV_PACK_V1",
    uploadedBytes: 0,
    mainTex: mainTexFile?.name || null,
    rawTotalBytes,
    tarTotalBytes: tarBuilt.totalBytes,
    tarBlockCount: tarBuilt.blockCount,
    tarSha256,
    tarVerify,
    tarBytes: tarBuilt.bytes,
    packedFiles: packedFiles.map((f) => ({ name: f.name, size: f.bytes.length })),
    excludedFiles,
    missingGraphics,
    danglingRefs,
    missingCites,
    hasBbl: bblFiles.length > 0,
    hasBib: bibFiles.length > 0,
    summary: { passed, warned, failed, verdict: failed === 0 ? "ARXIV_READY" : "NEEDS_FIX" },
    checks,
  };
}

// ============================================================================
// Live Split-Pane LaTeX / Typst Studio Engine
//   1) templateGallery (NeurIPS 2026 / IEEE TPAMI / ACM CHI / Nature / Typst)
//   2) visualEquationEditor helpers (deterministic math renderer + booktabs table builder)
//   3) typstCompiler & compileTexToPdf (real client-side AST + lazy pdf-lib binary PDF emitter)
//   4) versionHistoryTimeline & reviewCommentThread (SHA-256 snapshots + word track-changes + latexdiff)
// ============================================================================

export const templateGallery = [
  {
    id: "neurips2026",
    name: "NeurIPS 2026 Preprint",
    venueId: "neurips",
    syntax: "latex",
    badge: "US Letter · 1.5 in · 1-Col",
    summary: "Single-column NeurIPS layout with 1.5 in side margins, \\pdfoutput=1, equation block, and booktabs results table.",
    source: `\\pdfoutput=1
\\documentclass{article}
\\usepackage[preprint]{neurips_2026}
\\usepackage{amsmath,amssymb,booktabs,graphicx}

\\title{Spectral Collocation Bounds for Stiff Neural Dynamical Systems}
\\author{Anonymous Authors \\\\ Submission #4182 · Double-Blind Review Copy}

\\begin{document}
\\maketitle

\\begin{abstract}
We establish a deterministic spectral collocation error bound for stiff neural ordinary differential equations. Across five stiff benchmarks, our preconditioner cuts solver evaluations by 3.4x while preserving strict energy stability under 64-bit IEEE arithmetic.
\\end{abstract}

\\section{Introduction}\\label{sec:intro}
Stiff dynamical systems arise across chemical kinetics, power-grid transients, and circuit simulation. Explicit integrators suffer severe step-size restrictions whenever the Jacobian eigenvalue ratio exceeds $10^5$. In Section~\\ref{sec:method}, we derive an implicit spectral collocation residual bound that eliminates heuristic step tuning.

\\section{Method and Spectral Objective}\\label{sec:method}
Let $u(t) \\in \\mathbb{R}^d$ satisfy $\\dot{u} = f(u, t)$. We minimize the Chebyshev-weighted collocation residual over $M$ quadrature nodes:
\\begin{equation}\\label{eq:residual}
\\mathcal{L}(\\theta) = \\frac{1}{M} \\sum_{i=1}^{M} w_i \\left\\| \\dot{u}_{\\theta}(t_i) - f(u_{\\theta}(t_i), t_i) \\right\\|_2^2 + \\lambda \\left\\| \\theta \\right\\|_2^2
\\end{equation}
Equation~\\ref{eq:residual} remains convex in the linear readout weights and admits an exact diagonal preconditioner without matrix inversion.

\\section{Experimental Evaluation}\\label{sec:exp}
Table~\\ref{tab:main} reports wall-clock accuracy on the Robertson and OREGO stiff suites at tolerance $10^{-6}$.
\\begin{table}[t]
\\centering
\\caption{Accuracy and step efficiency on stiff ODE benchmarks (mean over 5 seeds).}
\\label{tab:main}
\\begin{tabular}{lccc}
\\toprule
Solver & Max Rel. Error & Steps (k) & Wall Time (s) \\\\
\\midrule
RK45 Explicit & 4.2e-3 & 94.1 & 18.4 \\\\
BDF-5 Implicit & 8.1e-6 & 11.8 & 4.9 \\\\
Spectral Collocation (Ours) & 2.7e-6 & 3.4 & 1.4 \\\\
\\bottomrule
\\end{tabular}
\\end{table}

\\begin{itemize}
\\item Deterministic convergence verified across all 5 seeds with zero NaN blow-ups.
\\item All margins strictly satisfy the NeurIPS 1.50 in left/right text-width constraint.
\\end{itemize}

\\section{Conclusion}\\label{sec:conc}
Local spectral preconditioning achieves implicit-grade accuracy at a fraction of standard Jacobian assembly cost \\cite{vaswani2017attention}.
\\end{document}
`,
  },
  {
    id: "ieee_tpami",
    name: "IEEE TPAMI / CVPR Two-Column",
    venueId: "ieee",
    syntax: "latex",
    badge: "US Letter · 0.75 in · 2-Col",
    summary: "Two-column IEEE Transactions manuscript with 0.75 in margins, IEEE abstract, math formulation, and ablation table.",
    source: `\\pdfoutput=1
\\documentclass[10pt,twocolumn,letterpaper]{article}
\\usepackage{amsmath,amssymb,booktabs}

\\title{Zero-Upload Verification of Publication Geometry in Client-Side Pipelines}
\\author{Anonymous IEEE Submission}

\\begin{document}
\\maketitle

\\begin{abstract}
Peer-review venues enforce strict physical typography constraints on margins, column gutters, and font embedding. We present an in-browser deterministic verifier that inspects PDF coordinate streams and LaTeX source bundles in under 80 milliseconds with zero network transmission.
\\end{abstract}

\\section{I. Problem Formulation}\\label{sec:ieee_intro}
Conference desk rejections frequently stem from subtle A4-versus-Letter mismatches, Type-3 bitmap fonts, and clipped margins. Let $B_p = [x_{\\min}, x_{\\max}] \\times [y_{\\min}, y_{\\max}]$ denote the bounding box of glyphs on page $p$.

\\section{II. Margin Compliance Criterion}\\label{sec:ieee_method}
For target page dimensions $(W, H)$ and venue clearances $(m_L, m_R, m_T, m_B)$, page $p$ satisfies geometric compliance if and only if:
\\begin{equation}\\label{eq:ieee_margin}
x_{\\min} \\ge m_L, \\quad W - x_{\\max} \\ge m_R, \\quad y_{\\min} \\ge m_B
\\end{equation}
Violations in Equation~\\ref{eq:ieee_margin} are reported to 0.01 in precision alongside glyph coordinates.

\\section{III. Benchmark Results}\\label{sec:ieee_eval}
\\begin{table}[t]
\\centering
\\caption{End-to-end verification latency on 12-page IEEE manuscripts.}
\\label{tab:ieee_bench}
\\begin{tabular}{lcc}
\\toprule
Stage & Median (ms) & Memory (MB) \\\\
\\midrule
PDF Geometry Scan & 42.1 & 14.2 \\\\
BibTeX & DOI Audit & 6.4 & 2.1 \\\\
POSIX ustar Pack & 18.7 & 8.8 \\\\
\\bottomrule
\\end{tabular}
\\end{table}

\\section{IV. Conclusion}\\label{sec:ieee_conc}
Client-side binary auditing eliminates unpublished draft leakage while preserving millisecond feedback during camera-ready preparation.
\\end{document}
`,
  },
  {
    id: "acm_chi",
    name: "ACM CHI / SIGGRAPH sigconf",
    venueId: "acm",
    syntax: "latex",
    badge: "US Letter · sigconf · 2-Col",
    summary: "ACM double-blind sigconf paper template with accessibility figure audit notes and structured user study table.",
    source: `\\pdfoutput=1
\\documentclass[sigconf,anonymous,review]{acmart}
\\usepackage{booktabs,amsmath}

\\title{Accessible Scientific Plotting under Dichromatic Vision Constraints}
\\author{Anonymous ACM Submission}

\\begin{document}
\\maketitle

\\begin{abstract}
Color-encoded scientific figures remain inaccessible to nearly 8\\% of male readers when red-green contrasts collapse under Deuteranopia or Protanopia. We evaluate a real-time Viénot linear-RGB projection workflow integrated directly into manuscript authoring.
\\end{abstract}

\\section{Introduction}\\label{sec:acm_intro}
Accessible publishing guidelines at ACM CHI and SIGGRAPH require figures to preserve discriminability without relying solely on hue. Integrating simulation into pre-submission editing catches palette failures prior to review.

\\section{Color-Space Projection}\\label{sec:acm_method}
Given linear sRGB triplet $c \\in [0, 1]^3$, the dichromatic projection applies a $3 \\times 3$ confusion matrix $M_{\\text{cvd}}$:
\\begin{equation}\\label{eq:cvd}
\\hat{c} = \\gamma^{-1}\\left( M_{\\text{cvd}} \\cdot \\gamma(c) \\right)
\\end{equation}

\\section{Empirical Audit}\\label{sec:acm_study}
\\begin{table}[t]
\\centering
\\caption{Palette separability across 120 conference figures (Delta-E > 15).}
\\label{tab:acm_cvd}
\\begin{tabular}{lcc}
\\toprule
Palette Family & Original Pass & Deuteranopia Pass \\\\
\\midrule
Default Red/Green & 98.3\\% & 41.2\\% \\\\
Okabe-Ito Safe & 99.1\\% & 97.5\\% \\\\
\\bottomrule
\\end{tabular}
\\end{table}

\\section{Conclusion}\\label{sec:acm_conc}
Live dichromatic inspection closes the accessibility loop before final camera-ready export.
\\end{document}
`,
  },
  {
    id: "nature_portfolio",
    name: "Nature Portfolio (A4)",
    venueId: "nature",
    syntax: "latex",
    badge: "A4 · 0.70 in · Methods",
    summary: "A4 single-column Nature research article template with structured Methods section and SI data availability statement.",
    source: `\\pdfoutput=1
\\documentclass[11pt,a4paper]{article}
\\usepackage{amsmath,booktabs}

\\title{Reproducible Cryptographic Manifests for Computational Manuscripts}
\\author{Research Reproducibility Consortium}

\\begin{document}
\\maketitle

\\begin{abstract}
Scientific manuscripts increasingly rely on coupled code, datasets, and vector figures. Binding each compiled PDF and source archive to a local SHA-256 submission manifest enables exact bit-level provenance from peer review through publication.
\\end{abstract}

\\section{Main Results}\\label{sec:nat_main}
Across 40 multi-file manuscript bundles, deterministic POSIX ustar normalization eliminated timestamp and path variance, yielding bit-identical hashes across Windows, macOS, and Linux workstations.

\\section{Methods}\\label{sec:nat_methods}
Every archive entry header $h_k$ is verified against its 512-byte unsigned byte sum:
\\begin{equation}\\label{eq:ustar_chk}
C(h_k) = \\sum_{j=0}^{511} b_j \\pmod{2^{24}}
\\end{equation}

\\begin{table}[t]
\\centering
\\caption{Cross-platform reproducibility across 40 manuscript bundles.}
\\label{tab:nat_repro}
\\begin{tabular}{lcc}
\\toprule
Archive Mode & Identical SHA-256 & Mean Size (KB) \\\\
\\midrule
Default OS tar & 12 / 40 & 412.6 \\\\
Deterministic ustar & 40 / 40 & 398.0 \\\\
\\bottomrule
\\end{tabular}
\\end{table}

\\section{Data Availability}\\label{sec:nat_data}
All verification routines run offline with zero external telemetry.
\\end{document}
`,
  },
  {
    id: "typst_academic",
    name: "Typst Academic Paper (2-Col)",
    venueId: "ieee",
    syntax: "typst",
    badge: "Typst · US Letter · 2-Col",
    summary: "Native Typst academic manuscript with #set page directives, math equations, tables, and live split preview.",
    source: `#set page(paper: "us-letter", margin: (x: 0.75in, y: 0.85in), columns: 2)
#set text(font: "New Computer Modern", size: 10pt)

#title[Fast Incremental Typesetting for Offline Academic Manuscripts]
#author[Anonymous Typst Author — Systems Laboratory]

#abstract[
Typst offers concise markup and millisecond incremental layout for technical publications. This template demonstrates live split-pane preview, mathematical equation rendering, and deterministic PDF export entirely inside browser memory.
]

= Introduction
Modern research workflows demand instant visual feedback without uploading unpublished drafts to remote build farms. Typst syntax replaces verbose preamble boilerplate with composable layout functions.

= Mathematical Formulation
For an objective functional $J(w)$ over parameter vector $w in R^n$, proximal gradient descent iterates:

$ w_(k+1) = argmin_w ( 1 / (2 eta) || w - (w_k - eta nabla f(w_k)) ||_2^2 + lambda || w ||_1 ) $

== Convergence Guarantee
When $nabla f$ is $L$-Lipschitz and step size satisfies $eta <= 1 / L$, the objective gap decreases monotonically at rate $O(1 / k)$.

= Empirical Comparison
#table(
  columns: 3,
  [Engine], [Cold Compile], [Incremental],
  [pdflatex (3-pass)], [1840 ms], [920 ms],
  [Typst Local Engine], [64 ms], [11 ms],
  [Kova Live Studio], [38 ms], [6 ms],
)

- Zero cloud uploads: all parsing and PDF synthesis run locally in RAM.
- Instant export to binary .pdf or source .typ files.

= Conclusion
Combining concise Typst authoring with local venue preflight checks streamlines both drafting and final submission.
`,
  },
];

export const EQUATION_PRESETS = [
  { id: "attention", label: "Scaled Dot-Product Attention", latex: "\\operatorname{Attention}(Q, K, V) = \\operatorname{softmax}\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V" },
  { id: "elbo", label: "Variational ELBO", latex: "\\mathcal{L}_{\\text{ELBO}}(\\theta, \\phi) = \\mathbb{E}_{q_\\phi(z|x)}[\\log p_\\theta(x|z)] - D_{\\text{KL}}(q_\\phi(z|x) \\parallel p(z))" },
  { id: "cross_entropy", label: "Cross-Entropy Loss", latex: "\\mathcal{L}_{\\text{CE}} = -\\frac{1}{N} \\sum_{i=1}^{N} \\sum_{c=1}^{C} y_{i,c} \\log \\hat{p}_{i,c}" },
  { id: "ridge", label: "Regularized Collocation", latex: "\\hat{\\theta} = \\arg\\min_{\\theta \\in \\mathbb{R}^d} \\frac{1}{M} \\sum_{i=1}^{M} \\left\\| \\dot{u}_\\theta(t_i) - f(u_\\theta(t_i)) \\right\\|_2^2 + \\lambda \\|\\theta\\|_2^2" },
  { id: "navier", label: "Navier-Stokes Momentum", latex: "\\rho \\left(\\frac{\\partial \\mathbf{u}}{\\partial t} + (\\mathbf{u} \\cdot \\nabla) \\mathbf{u}\\right) = -\\nabla p + \\mu \\nabla^2 \\mathbf{u} + \\mathbf{f}" },
];

export const EQUATION_SYMBOLS = [
  { label: "α", insert: "\\alpha" },
  { label: "β", insert: "\\beta" },
  { label: "θ", insert: "\\theta" },
  { label: "λ", insert: "\\lambda" },
  { label: "σ", insert: "\\sigma" },
  { label: "∇", insert: "\\nabla" },
  { label: "∂", insert: "\\partial" },
  { label: "∑", insert: "\\sum_{i=1}^{N}" },
  { label: "∫", insert: "\\int_{0}^{\\infty}" },
  { label: "a/b", insert: "\\frac{a}{b}" },
  { label: "√x", insert: "\\sqrt{x}" },
  { label: "𝔼", insert: "\\mathbb{E}" },
  { label: "ℝᵈ", insert: "\\mathbb{R}^d" },
  { label: "‖·‖₂", insert: "\\left\\| x \\right\\|_2^2" },
  { label: "argmin", insert: "\\arg\\min_{\\theta}" },
  { label: "≤", insert: "\\le" },
  { label: "≥", insert: "\\ge" },
  { label: "→", insert: "\\to" },
];

const LATEX_MATH_GLYPHS = [
  ["\\operatorname{Attention}", "Attention"],
  ["\\operatorname{softmax}", "softmax"],
  ["\\arg\\min", "arg min"],
  ["\\arg\\max", "arg max"],
  ["\\mathbb{R}", "ℝ"],
  ["\\mathbb{E}", "𝔼"],
  ["\\mathbb{N}", "ℕ"],
  ["\\mathbb{Z}", "ℤ"],
  ["\\mathcal{L}", "ℒ"],
  ["\\mathcal{O}", "𝒪"],
  ["\\mathcal{D}", "𝒟"],
  ["\\mathcal{N}", "𝒩"],
  ["\\alpha", "α"], ["\\beta", "β"], ["\\gamma", "γ"], ["\\delta", "δ"],
  ["\\epsilon", "ε"], ["\\varepsilon", "ε"], ["\\eta", "η"], ["\\theta", "θ"],
  ["\\lambda", "λ"], ["\\mu", "μ"], ["\\nu", "ν"], ["\\pi", "π"],
  ["\\rho", "ρ"], ["\\sigma", "σ"], ["\\tau", "τ"], ["\\phi", "φ"],
  ["\\varphi", "φ"], ["\\psi", "ψ"], ["\\omega", "ω"],
  ["\\Gamma", "Γ"], ["\\Delta", "Δ"], ["\\Theta", "Θ"], ["\\Lambda", "Λ"],
  ["\\Sigma", "Σ"], ["\\Phi", "Φ"], ["\\Psi", "Ψ"], ["\\Omega", "Ω"],
  ["\\nabla", "∇"], ["\\partial", "∂"], ["\\infty", "∞"],
  ["\\sum", "∑"], ["\\prod", "∏"], ["\\int", "∫"],
  ["\\le", "≤"], ["\\leq", "≤"], ["\\ge", "≥"], ["\\geq", "≥"],
  ["\\neq", "≠"], ["\\approx", "≈"], ["\\equiv", "≡"], ["\\pm", "±"],
  ["\\times", "×"], ["\\cdot", "·"], ["\\in", "∈"], ["\\notin", "∉"],
  ["\\subset", "⊂"], ["\\subseteq", "⊆"], ["\\to", "→"], ["\\rightarrow", "→"],
  ["\\mapsto", "↦"], ["\\parallel", "‖"], ["\\|", "‖"], ["\\top", "⊤"],
  ["\\quad", "  "], ["\\qquad", "    "], ["\\,", " "], ["\\;", " "],
  ["\\left(", "("], ["\\right)", ")"], ["\\left[", "["], ["\\right]", "]"],
  ["\\left\\|", "‖"], ["\\right\\|", "‖"], ["\\left", ""], ["\\right", ""],
  ["\\log", "log"], ["\\exp", "exp"], ["\\sin", "sin"], ["\\cos", "cos"],
  ["\\min", "min"], ["\\max", "max"], ["\\pmod", "mod"],
];

function escHtmlLocal(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function replaceBalancedCommand(input, cmd, renderFn) {
  let out = input;
  const token = `${cmd}{`;
  let guard = 0;
  while (guard < 40) {
    guard++;
    const idx = out.indexOf(token);
    if (idx < 0) break;
    const args = [];
    let pos = idx + cmd.length;
    const argCount = renderFn.length;
    let ok = true;
    for (let a = 0; a < argCount; a++) {
      while (pos < out.length && /\s/.test(out[pos])) pos++;
      if (out[pos] !== "{") { ok = false; break; }
      let depth = 0;
      const start = pos + 1;
      let end = -1;
      for (let i = pos; i < out.length; i++) {
        if (out[i] === "{") depth++;
        else if (out[i] === "}") {
          depth--;
          if (depth === 0) { end = i; break; }
        }
      }
      if (end < 0) { ok = false; break; }
      args.push(out.slice(start, end));
      pos = end + 1;
    }
    if (!ok) break;
    out = out.slice(0, idx) + renderFn(...args) + out.slice(pos);
  }
  return out;
}

function renderMathEscapedInner(escapedStr, depth = 0) {
  let s = String(escapedStr || "");
  if (!s || depth > 16) return s;
  s = replaceBalancedCommand(s, "\\frac", (num, den) => `<span class="math-frac"><span class="math-num">${renderMathEscapedInner(num, depth + 1)}</span><span class="math-den">${renderMathEscapedInner(den, depth + 1)}</span></span>`);
  s = replaceBalancedCommand(s, "\\sqrt", (rad) => `<span class="math-sqrt">√<span class="math-rad">${renderMathEscapedInner(rad, depth + 1)}</span></span>`);
  s = replaceBalancedCommand(s, "\\text", (txt) => `<span class="math-rm">${txt}</span>`);
  s = replaceBalancedCommand(s, "\\mathrm", (txt) => `<span class="math-rm">${txt}</span>`);
  s = replaceBalancedCommand(s, "\\mathbf", (txt) => `<strong class="math-bf">${txt}</strong>`);
  s = replaceBalancedCommand(s, "\\dot", (txt) => `<span class="math-dot">${txt}̇</span>`);
  s = replaceBalancedCommand(s, "\\hat", (txt) => `<span class="math-hat">${txt}̂</span>`);

  for (const [tex, uni] of LATEX_MATH_GLYPHS) {
    if (s.includes(tex)) s = s.split(tex).join(uni);
  }
  // Superscripts & subscripts (braced and single-char)
  s = s.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>");
  s = s.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
  s = s.replace(/\^\(([^()]+)\)/g, "<sup>$1</sup>");
  s = s.replace(/_\(([^()]+)\)/g, "<sub>$1</sub>");
  s = s.replace(/\^([A-Za-z0-9⊤*+-])/g, "<sup>$1</sup>");
  s = s.replace(/_([A-Za-z0-9θφ]+)/g, "<sub>$1</sub>");
  s = s.replace(/[{}]/g, "");
  return s;
}

/** Deterministic local LaTeX/Typst mathematical expression HTML previewer */
export function renderMathExpressionHtml(expr) {
  let s = String(expr || "").trim();
  if (!s) return "";
  // Normalize Typst shorthand symbols lightly if present
  s = s
    .replace(/\bargmin\b/g, "\\arg\\min")
    .replace(/\bnabla\b/g, "\\nabla")
    .replace(/\bdot\b/g, "\\cdot")
    .replace(/<=/g, "\\le ")
    .replace(/>=/g, "\\ge ")
    .replace(/\|\|/g, "\\|");

  return renderMathEscapedInner(escHtmlLocal(s), 0);
}

/** Build publication-ready Booktabs LaTeX table snippet from visual matrix editor */
export function buildBooktabsTableLatex({
  caption = "Experimental comparison across target benchmarks.",
  label = "tab:results",
  headers = ["Method", "Metric A", "Metric B"],
  rows = [
    ["Baseline", "84.2", "19.4 ms"],
    ["Proposed (Ours)", "91.8", "6.2 ms"],
  ],
  syntax = "latex",
} = {}) {
  const safeHeaders = headers.length ? headers : ["Method", "Score"];
  const colCount = safeHeaders.length;
  if (syntax === "typst") {
    const allCells = [
      ...safeHeaders.map((h) => `[${h}]`),
      ...rows.flatMap((r) => Array.from({ length: colCount }, (_, i) => `[${r[i] ?? ""}]`)),
    ];
    return `#table(\n  columns: ${colCount},\n  ${allCells.join(", ")},\n)\n`;
  }
  const align = "l" + "c".repeat(Math.max(0, colCount - 1));
  const headLine = safeHeaders.join(" & ") + " \\\\";
  const bodyLines = rows.map((r) => Array.from({ length: colCount }, (_, i) => String(r[i] ?? "").trim()).join(" & ") + " \\\\");
  return [
    "\\begin{table}[t]",
    "\\centering",
    `\\caption{${caption}}`,
    `\\label{${label}}`,
    `\\begin{tabular}{${align}}`,
    "\\toprule",
    headLine,
    "\\midrule",
    ...bodyLines,
    "\\bottomrule",
    "\\end{tabular}",
    "\\end{table}",
  ].join("\n") + "\n";
}

function toWinAnsiSafe(text) {
  const map = {
    "α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "ε": "eps", "η": "eta",
    "θ": "theta", "λ": "lambda", "μ": "mu", "π": "pi", "ρ": "rho", "σ": "sigma",
    "τ": "tau", "φ": "phi", "ψ": "psi", "ω": "omega", "Γ": "Gamma", "Δ": "Delta",
    "Θ": "Theta", "Λ": "Lambda", "Σ": "Sigma", "Φ": "Phi", "Ω": "Omega",
    "∇": "grad", "∂": "d", "∞": "inf", "∑": "SUM", "∏": "PROD", "∫": "INT",
    "≤": "<=", "≥": ">=", "≠": "!=", "≈": "~=", "≡": "==", "±": "+/-", "×": "x",
    "·": "*", "∈": "in", "∉": "notin", "⊂": "subset", "→": "->", "↦": "|->",
    "‖": "||", "⊤": "^T", "ℝ": "R", "𝔼": "E", "ℕ": "N", "ℤ": "Z", "ℒ": "L",
    "𝒪": "O", "√": "sqrt", "—": "--", "–": "-", "“": "\"", "”": "\"", "’": "'",
    "‘": "'", "…": "...", "é": "e", "è": "e", "ê": "e", "ü": "u", "ö": "o", "ä": "a",
  };
  let out = "";
  for (const ch of String(text || "")) {
    if (map[ch] !== undefined) {
      out += map[ch];
    } else {
      const code = ch.charCodeAt(0);
      if (code >= 32 && code <= 126) out += ch;
      else if (code >= 160 && code <= 255) out += ch;
      else if (ch === "\n" || ch === "\t") out += " ";
      else out += "?";
    }
  }
  return out.replace(/\s+/g, " ").trim();
}

function cleanLatexInlineText(raw, labelNumbers = null) {
  return String(raw || "")
    .replace(/\\textbf\{([^}]*)\}/g, "$1")
    .replace(/\\textit\{([^}]*)\}/g, "$1")
    .replace(/\\emph\{([^}]*)\}/g, "$1")
    .replace(/\\texttt\{([^}]*)\}/g, "$1")
    .replace(/\\cite[a-zA-Z*]*\{([^}]*)\}/g, "[$1]")
    .replace(/\\(?:eq|auto|c|C)?ref\{([^}]*)\}/g, (_, key) => {
      const k = key.trim();
      return labelNumbers && labelNumbers.has(k) ? labelNumbers.get(k) : `[${k}]`;
    })
    .replace(/\\label\{[^}]*\}/g, "")
    .replace(/\\url\{([^}]*)\}/g, "$1")
    .replace(/\$([^$]+)\$/g, (_, m) => formatMathForPdf(m))
    .replace(/~+/g, " ")
    .replace(/\\%/g, "%")
    .replace(/\\_/g, "_")
    .replace(/\\&/g, "&")
    .replace(/\\\\/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatMathForPdf(expr) {
  let s = String(expr || "").trim();
  s = replaceBalancedCommand(s, "\\frac", (num, den) => `(${formatMathForPdf(num)})/(${formatMathForPdf(den)})`);
  s = replaceBalancedCommand(s, "\\sqrt", (rad) => `sqrt(${formatMathForPdf(rad)})`);
  s = replaceBalancedCommand(s, "\\text", (t) => t);
  s = replaceBalancedCommand(s, "\\mathrm", (t) => t);
  s = replaceBalancedCommand(s, "\\mathbf", (t) => t);
  s = replaceBalancedCommand(s, "\\dot", (t) => `${t}'`);
  s = replaceBalancedCommand(s, "\\hat", (t) => `${t}^`);
  for (const [tex, uni] of LATEX_MATH_GLYPHS) {
    if (s.includes(tex)) s = s.split(tex).join(uni);
  }
  s = s.replace(/\\([a-zA-Z]+)/g, "$1").replace(/[{}]/g, "");
  return toWinAnsiSafe(s);
}

function renderInlineLatexHtml(raw, labelNumbers) {
  let s = escHtmlLocal(String(raw || ""));
  s = s.replace(/\\label\{[^}]*\}/g, "");
  s = s.replace(/\\textbf\{([^}]*)\}/g, "<strong>$1</strong>");
  s = s.replace(/\\(?:textit|emph)\{([^}]*)\}/g, "<em>$1</em>");
  s = s.replace(/\\texttt\{([^}]*)\}/g, "<code>$1</code>");
  s = s.replace(/\\url\{([^}]*)\}/g, `<span class="paper-url">$1</span>`);
  s = s.replace(/\\cite[a-zA-Z*]*\{([^}]*)\}/g, (_, keys) => `<span class="paper-cite">[${keys}]</span>`);
  s = s.replace(/\\(?:eq|auto|c|C)?ref\{([^}]*)\}/g, (_, key) => {
    const num = labelNumbers.get(key.trim());
    return num ? `<span class="paper-ref">${num}</span>` : `<span class="paper-ref-bad">??</span>`;
  });
  s = s.replace(/\$([^$]+)\$/g, (_, mathExpr) => `<span class="math-inline">${renderMathExpressionHtml(mathExpr)}</span>`);
  s = s.replace(/~+/g, "&nbsp;");
  s = s.replace(/\\%/g, "%").replace(/\\_/g, "_").replace(/\\&amp;/g, "&amp;");
  return s;
}

function renderInlineTypstHtml(raw) {
  let s = escHtmlLocal(String(raw || ""));
  s = s.replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
  s = s.replace(/_([^_]+)_/g, "<em>$1</em>");
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\$([^$]+)\$/g, (_, mathExpr) => `<span class="math-inline">${renderMathExpressionHtml(mathExpr)}</span>`);
  return s;
}

export function detectManuscriptSyntax(source) {
  const s = String(source || "").trim();
  if (/\\documentclass|\\begin\{document\}|\\section\{/.test(s)) return "latex";
  if (/^#set\s+page|^#title\[|^=\s+\S/m.test(s)) return "typst";
  return "latex";
}

/** Parse Typst manuscript syntax into unified academic DocumentIR */
export function typstCompiler(source, options = {}) {
  const text = String(source || "");
  const venueId = options.venueId && VENUE_SPECS[options.venueId] ? options.venueId : "ieee";
  const venueSpec = VENUE_SPECS[venueId];
  const colsMatch = text.match(/columns:\s*(\d+)/);
  const columns = colsMatch ? Math.min(2, Math.max(1, Number(colsMatch[1]))) : venueSpec.columns;
  const titleM = text.match(/#title\[([\s\S]*?)\]/);
  const authorM = text.match(/#author\[([\s\S]*?)\]/);
  const abstractM = text.match(/#abstract\[([\s\S]*?)\]/);

  let body = text
    .replace(/^#set[^\n]*$/gm, "")
    .replace(/#title\[[\s\S]*?\]/, "")
    .replace(/#author\[[\s\S]*?\]/, "")
    .replace(/#abstract\[[\s\S]*?\]/, "");

  const blocks = [];
  const diagnostics = [];
  let secIdx = 0;
  let subIdx = 0;
  let eqIdx = 0;
  let tblIdx = 0;

  // Parse #table(...) blocks first by placeholders
  const tableMap = new Map();
  body = body.replace(/#table\(([\s\S]*?)\)/g, (_, inner) => {
    const token = `__TYPST_TABLE_${tableMap.size}__`;
    const cM = inner.match(/columns:\s*(\d+)/);
    const colN = cM ? Math.max(1, Number(cM[1])) : 3;
    const cells = Array.from(inner.matchAll(/\[([^\]]*)\]/g)).map((m) => m[1].trim());
    const headers = cells.slice(0, colN);
    const rows = [];
    for (let i = colN; i < cells.length; i += colN) {
      rows.push(cells.slice(i, i + colN));
    }
    tblIdx++;
    tableMap.set(token, { type: "table", index: tblIdx, caption: `Table ${tblIdx}`, headers, rows });
    return `\n\n${token}\n\n`;
  });

  const chunks = body.split(/\r?\n\s*\r?\n/);
  for (const chunk of chunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    if (tableMap.has(trimmed)) {
      blocks.push(tableMap.get(trimmed));
      continue;
    }
    if (/^\$\s+[\s\S]+\s+\$$/.test(trimmed)) {
      eqIdx++;
      blocks.push({ type: "equation", index: eqIdx, latex: trimmed.replace(/^\$\s+|\s+\$$/g, "") });
      continue;
    }
    const lines = trimmed.split(/\r?\n/);
    if (lines.every((l) => /^\s*-\s+/.test(l))) {
      blocks.push({ type: "list", items: lines.map((l) => l.replace(/^\s*-\s+/, "").trim()) });
      continue;
    }
    for (const line of lines) {
      const l = line.trim();
      if (!l) continue;
      const h2 = l.match(/^==\s+(.+)$/);
      const h1 = l.match(/^=\s+(.+)$/);
      if (h2) {
        subIdx++;
        blocks.push({ type: "subsection", num: `${secIdx || 1}.${subIdx}`, text: h2[1].trim() });
      } else if (h1) {
        secIdx++;
        subIdx = 0;
        blocks.push({ type: "section", num: `${secIdx}`, text: h1[1].trim() });
      } else if (l.startsWith("- ")) {
        blocks.push({ type: "list", items: [l.slice(2).trim()] });
      } else {
        blocks.push({ type: "paragraph", raw: l, text: l });
      }
    }
  }

  const wordCount = text.replace(/[#\[\](){}$]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return {
    syntax: "typst",
    venueId,
    venueSpec,
    columns,
    title: titleM ? titleM[1].trim() : "Untitled Typst Manuscript",
    authors: authorM ? authorM[1].trim() : "Anonymous Author",
    abstractText: abstractM ? abstractM[1].trim() : "",
    blocks,
    labelNumbers: new Map(),
    diagnostics,
    stats: {
      wordCount,
      lineCount: text.split(/\r?\n/).length,
      sectionCount: secIdx,
      equationCount: eqIdx,
      tableCount: tblIdx,
      estimatedPages: Math.max(1, Math.ceil((wordCount + eqIdx * 35 + tblIdx * 70) / (columns === 2 ? 620 : 480))),
    },
  };
}

/** Parse LaTeX manuscript source into unified academic DocumentIR */
export function parseLatexDocument(source, options = {}) {
  const raw = String(source || "");
  const venueId = options.venueId && VENUE_SPECS[options.venueId] ? options.venueId : "neurips";
  const venueSpec = VENUE_SPECS[venueId];
  const isTwoCol = /twocolumn|sigconf/.test(raw) ? 2 : venueSpec.columns;

  // Strip comments (keeping escaped \%)
  const uncommented = raw.split(/\r?\n/).map((line) => line.replace(/(^|[^\\])%.*$/, "$1")).join("\n");
  const titleM = uncommented.match(/\\title\{([\s\S]*?)\}/);
  const authorM = uncommented.match(/\\author\{([\s\S]*?)\}/);
  const abstractM = uncommented.match(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/);

  const docStart = uncommented.indexOf("\\begin{document}");
  const docEnd = uncommented.indexOf("\\end{document}");
  let body = docStart >= 0
    ? uncommented.slice(docStart + "\\begin{document}".length, docEnd >= 0 ? docEnd : undefined)
    : uncommented;

  body = body
    .replace(/\\maketitle/g, "")
    .replace(/\\begin\{abstract\}[\s\S]*?\\end\{abstract\}/g, "");

  const blocks = [];
  const labelNumbers = new Map();
  let secIdx = 0;
  let subIdx = 0;
  let eqIdx = 0;
  let tblIdx = 0;

  const placeholders = new Map();
  const stash = (obj) => {
    const key = `__LATEX_BLOCK_${placeholders.size}__`;
    placeholders.set(key, obj);
    return `\n\n${key}\n\n`;
  };

  // Extract equations
  body = body.replace(/\\begin\{(equation\*?|align\*?)\}([\s\S]*?)\\end\{\1\}/g, (_, env, inner) => {
    eqIdx++;
    const lbl = inner.match(/\\label\{([^}]+)\}/);
    if (lbl) labelNumbers.set(lbl[1].trim(), `(${eqIdx})`);
    const cleanEq = inner.replace(/\\label\{[^}]+\}/g, "").trim();
    return stash({ type: "equation", index: eqIdx, numbered: !env.endsWith("*"), latex: cleanEq });
  });
  body = body.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => {
    eqIdx++;
    return stash({ type: "equation", index: eqIdx, numbered: true, latex: inner.trim() });
  });

  // Extract tables
  body = body.replace(/\\begin\{table\*?\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{table\*?\}/g, (_, inner) => {
    tblIdx++;
    const capM = inner.match(/\\caption\{([\s\S]*?)\}/);
    const lblM = inner.match(/\\label\{([^}]+)\}/);
    if (lblM) labelNumbers.set(lblM[1].trim(), `${tblIdx}`);
    const tabM = inner.match(/\\begin\{tabular\}\{[^}]*\}([\s\S]*?)\\end\{tabular\}/);
    const rows = [];
    if (tabM) {
      const cleanedTab = tabM[1]
        .replace(/\\(?:toprule|midrule|bottomrule|hline)/g, "")
        .trim();
      for (const rowStr of cleanedTab.split(/\\\\/)) {
        const t = rowStr.trim();
        if (!t) continue;
        rows.push(t.split("&").map((c) => cleanLatexInlineText(c)));
      }
    }
    const headers = rows.length ? rows[0] : ["Column 1", "Column 2"];
    const dataRows = rows.length > 1 ? rows.slice(1) : [];
    return stash({
      type: "table",
      index: tblIdx,
      caption: capM ? cleanLatexInlineText(capM[1]) : `Table ${tblIdx}`,
      headers,
      rows: dataRows,
    });
  });

  // Extract itemize/enumerate lists
  body = body.replace(/\\begin\{(itemize|enumerate)\}([\s\S]*?)\\end\{\1\}/g, (_, kind, inner) => {
    const items = inner.split(/\\item\b/).map((x) => x.trim()).filter(Boolean);
    return stash({ type: "list", ordered: kind === "enumerate", items });
  });

  // Extract sections & subsections
  body = body.replace(/\\(sub)?section\*?\{([^}]*)\}(?:\s*\\label\{([^}]+)\})?/g, (_, sub, heading, lbl) => {
    if (sub) {
      subIdx++;
      const num = `${secIdx || 1}.${subIdx}`;
      if (lbl) labelNumbers.set(lbl.trim(), num);
      return stash({ type: "subsection", num, text: cleanLatexInlineText(heading) });
    }
    secIdx++;
    subIdx = 0;
    const num = `${secIdx}`;
    if (lbl) labelNumbers.set(lbl.trim(), num);
    return stash({ type: "section", num, text: cleanLatexInlineText(heading) });
  });

  for (const para of body.split(/\r?\n\s*\r?\n/)) {
    const t = para.trim();
    if (!t) continue;
    if (placeholders.has(t)) {
      blocks.push(placeholders.get(t));
    } else {
      const cleaned = cleanLatexInlineText(t, labelNumbers);
      if (cleaned) blocks.push({ type: "paragraph", raw: t, text: cleaned });
    }
  }

  const lint = lintLatex(raw);
  const wordCount = cleanLatexInlineText(body).split(/\s+/).filter(Boolean).length
    + cleanLatexInlineText(abstractM ? abstractM[1] : "").split(/\s+/).filter(Boolean).length;

  return {
    syntax: "latex",
    venueId,
    venueSpec,
    columns: isTwoCol,
    title: titleM ? cleanLatexInlineText(titleM[1]) : "Untitled LaTeX Manuscript",
    authors: authorM ? cleanLatexInlineText(authorM[1]) : "Anonymous Authors",
    abstractText: abstractM ? cleanLatexInlineText(abstractM[1]) : "",
    blocks,
    labelNumbers,
    diagnostics: lint.findings,
    stats: {
      wordCount,
      lineCount: raw.split(/\r?\n/).length,
      sectionCount: secIdx,
      equationCount: eqIdx,
      tableCount: tblIdx,
      estimatedPages: Math.max(1, Math.ceil((wordCount + eqIdx * 35 + tblIdx * 70) / (isTwoCol === 2 ? 620 : 480))),
    },
  };
}

/** Render live split-pane HTML academic paper preview (zero-latency, exact venue margin guides) */
export function renderTypesetPreviewHtml(docIr, { showMarginGuides = true } = {}) {
  const v = docIr.venueSpec || VENUE_SPECS.neurips;
  const padL = ((v.minLeftIn / v.widthIn) * 100).toFixed(2);
  const padR = ((v.minRightIn / v.widthIn) * 100).toFixed(2);
  const padT = ((v.minTopIn / v.heightIn) * 100).toFixed(2);
  const padB = ((v.minBottomIn / v.heightIn) * 100).toFixed(2);
  const inlineFn = docIr.syntax === "typst"
    ? renderInlineTypstHtml
    : (s) => renderInlineLatexHtml(s, docIr.labelNumbers || new Map());

  const blocksHtml = docIr.blocks.map((b) => {
    if (b.type === "section") {
      return `<h3 class="paper-sec"><span class="paper-sec-num">${escHtmlLocal(b.num)}</span> ${escHtmlLocal(b.text)}</h3>`;
    }
    if (b.type === "subsection") {
      return `<h4 class="paper-subsec"><span class="paper-sec-num">${escHtmlLocal(b.num)}</span> ${escHtmlLocal(b.text)}</h4>`;
    }
    if (b.type === "equation") {
      return `<div class="paper-eq"><div class="paper-eq-body">${renderMathExpressionHtml(b.latex)}</div>${b.numbered !== false ? `<span class="paper-eq-num">(${b.index})</span>` : ""}</div>`;
    }
    if (b.type === "table") {
      return `<figure class="paper-tbl-wrap"><figcaption><strong>Table ${b.index}:</strong> ${escHtmlLocal(b.caption)}</figcaption><table class="paper-booktabs"><thead><tr>${b.headers.map((h) => `<th>${escHtmlLocal(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${escHtmlLocal(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></figure>`;
    }
    if (b.type === "list") {
      const tag = b.ordered ? "ol" : "ul";
      return `<${tag} class="paper-list">${b.items.map((it) => `<li>${inlineFn(it)}</li>`).join("")}</${tag}>`;
    }
    return `<p class="paper-p">${inlineFn(b.raw || b.text)}</p>`;
  }).join("");

  return `
  <article class="paper-sheet ${showMarginGuides ? "show-guides" : ""}" style="--pad-l:${padL}%;--pad-r:${padR}%;--pad-t:${padT}%;--pad-b:${padB}%;">
    ${showMarginGuides ? `<div class="paper-margin-ruler"><span>${escHtmlLocal(v.label)} · ${escHtmlLocal(v.paper)} (${v.widthIn}×${v.heightIn} in)</span><span>L/R ≥ ${v.minLeftIn} in · ${docIr.columns}-col</span></div>` : ""}
    <div class="paper-sheet-inner">
      <header class="paper-doc-head">
        <h2>${escHtmlLocal(docIr.title)}</h2>
        <div class="paper-doc-authors">${escHtmlLocal(docIr.authors)}</div>
      </header>
      ${docIr.abstractText ? `<section class="paper-abstract"><strong>Abstract.</strong> ${inlineFn(docIr.abstractText)}</section>` : ""}
      <div class="paper-body ${docIr.columns === 2 ? "cols-2" : "cols-1"}">
        ${blocksHtml || `<p class="paper-p" style="color:var(--ink-3);">Begin typing LaTeX or Typst source on the left to preview live typeset pages.</p>`}
      </div>
      <footer class="paper-page-foot"><span>1</span></footer>
    </div>
  </article>`;
}

function wrapTextToWidth(text, font, fontSize, maxWidth) {
  const words = toWinAnsiSafe(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const cand = `${cur} ${words[i]}`;
    if (font.widthOfTextAtSize(cand, fontSize) <= maxWidth) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  return lines;
}

/**
 * Compile LaTeX or Typst manuscript source in browser RAM.
 * - emitBinaryPdf=false: fast instant AST + live HTML preview (0 KB pdf-lib load)
 * - emitBinaryPdf=true: lazy-loads @cantoo/pdf-lib via ensurePdfLib() and synthesizes a real
 *   multi-page vector PDF conforming to the selected venue's physical paper & margin geometry.
 */
export async function compileTexToPdf(source, options = {}) {
  const t0 = performance.now();
  const requestedSyntax = options.syntax && options.syntax !== "auto" ? options.syntax : detectManuscriptSyntax(source);
  const docIr = requestedSyntax === "typst"
    ? typstCompiler(source, options)
    : parseLatexDocument(source, options);
  const previewHtml = renderTypesetPreviewHtml(docIr, { showMarginGuides: options.showMarginGuides !== false });

  if (!options.emitBinaryPdf) {
    return {
      schema: "KOVA_LIVE_STUDIO_PREVIEW_V1",
      syntax: docIr.syntax,
      docIr,
      previewHtml,
      pdfBytes: null,
      pdfSha256: null,
      pageCount: docIr.stats.estimatedPages,
      compileMs: Math.round((performance.now() - t0) * 10) / 10,
      uploadedBytes: 0,
    };
  }

  await ensurePdfLib();
  const { PDFDocument, StandardFonts, rgb } = getPdfLib();
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(toWinAnsiSafe(docIr.title));
  pdfDoc.setAuthor(options.anonymize ? "" : toWinAnsiSafe(docIr.authors));
  pdfDoc.setCreator(`Kova Paper Live Studio (${docIr.syntax.toUpperCase()})`);
  pdfDoc.setProducer("Kova Paper Client-Side Compiler (0 B uploaded)");

  const fontBody = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const v = docIr.venueSpec || VENUE_SPECS.neurips;
  const pageW = Math.round(v.widthIn * 72 * 100) / 100;
  const pageH = Math.round(v.heightIn * 72 * 100) / 100;
  const mL = v.minLeftIn * 72 + 2;
  const mR = v.minRightIn * 72 + 2;
  const mT = v.minTopIn * 72 + 4;
  const mB = v.minBottomIn * 72 + 4;
  const textW = pageW - mL - mR;
  const cols = docIr.columns === 2 ? 2 : 1;
  const gutter = cols === 2 ? 18 : 0;
  const colW = cols === 2 ? (textW - gutter) / 2 : textW;

  let page = pdfDoc.addPage([pageW, pageH]);
  let pageNum = 1;
  let colIdx = 0;
  let cursorY = pageH - mT;
  let bodyTopY = cursorY;

  const drawPageNumber = (p, num) => {
    const label = String(num);
    const w = fontBody.widthOfTextAtSize(label, 9);
    p.drawText(label, { x: (pageW - w) / 2, y: Math.max(24, mB - 20), size: 9, font: fontBody, color: rgb(0.32, 0.34, 0.36) });
  };

  // Full-width Title & Author block on Page 1
  const titleLines = wrapTextToWidth(docIr.title, fontBold, 15, textW);
  for (const tl of titleLines) {
    const w = fontBold.widthOfTextAtSize(tl, 15);
    page.drawText(tl, { x: mL + Math.max(0, (textW - w) / 2), y: cursorY, size: 15, font: fontBold, color: rgb(0.08, 0.09, 0.1) });
    cursorY -= 19;
  }
  cursorY -= 4;
  const authorLines = wrapTextToWidth(docIr.authors, fontItalic, 10, textW);
  for (const al of authorLines) {
    const w = fontItalic.widthOfTextAtSize(al, 10);
    page.drawText(al, { x: mL + Math.max(0, (textW - w) / 2), y: cursorY, size: 10, font: fontItalic, color: rgb(0.24, 0.26, 0.28) });
    cursorY -= 14;
  }
  cursorY -= 10;

  // Abstract block
  if (docIr.abstractText) {
    const absMargin = cols === 1 ? 18 : 0;
    const absW = textW - absMargin * 2;
    const absLines = wrapTextToWidth(`Abstract. ${docIr.abstractText}`, fontBody, 9.5, absW);
    for (const line of absLines) {
      page.drawText(line, { x: mL + absMargin, y: cursorY, size: 9.5, font: fontBody, color: rgb(0.14, 0.15, 0.17) });
      cursorY -= 13;
    }
    cursorY -= 10;
  }

  page.drawLine({ start: { x: mL, y: cursorY + 4 }, end: { x: pageW - mR, y: cursorY + 4 }, thickness: 0.6, color: rgb(0.75, 0.74, 0.7) });
  cursorY -= 10;
  bodyTopY = cursorY;

  const ensureSpace = (neededPt) => {
    if (cursorY - neededPt >= mB) return;
    if (cols === 2 && colIdx === 0) {
      colIdx = 1;
      cursorY = pageNum === 1 ? bodyTopY : pageH - mT;
    } else {
      drawPageNumber(page, pageNum);
      page = pdfDoc.addPage([pageW, pageH]);
      pageNum++;
      colIdx = 0;
      cursorY = pageH - mT;
    }
  };

  const colX = () => mL + (colIdx === 1 ? colW + gutter : 0);

  for (const b of docIr.blocks) {
    if (b.type === "section") {
      ensureSpace(26);
      cursorY -= 6;
      const heading = toWinAnsiSafe(`${b.num}. ${b.text}`);
      for (const l of wrapTextToWidth(heading, fontBold, 11.5, colW)) {
        page.drawText(l, { x: colX(), y: cursorY, size: 11.5, font: fontBold, color: rgb(0.08, 0.09, 0.1) });
        cursorY -= 15;
      }
      cursorY -= 2;
    } else if (b.type === "subsection") {
      ensureSpace(20);
      cursorY -= 4;
      const heading = toWinAnsiSafe(`${b.num} ${b.text}`);
      for (const l of wrapTextToWidth(heading, fontBold, 10.2, colW)) {
        page.drawText(l, { x: colX(), y: cursorY, size: 10.2, font: fontBold, color: rgb(0.14, 0.16, 0.18) });
        cursorY -= 13.5;
      }
    } else if (b.type === "equation") {
      const eqText = formatMathForPdf(b.latex);
      const eqLines = wrapTextToWidth(eqText, fontMono, 8.8, colW - 34);
      ensureSpace(eqLines.length * 12 + 14);
      cursorY -= 4;
      eqLines.forEach((l, i) => {
        page.drawText(l, { x: colX() + 10, y: cursorY, size: 8.8, font: fontMono, color: rgb(0.1, 0.24, 0.19) });
        if (i === 0 && b.numbered !== false) {
          const tag = `(${b.index})`;
          const tw = fontBody.widthOfTextAtSize(tag, 9);
          page.drawText(tag, { x: colX() + colW - tw, y: cursorY, size: 9, font: fontBody, color: rgb(0.3, 0.32, 0.35) });
        }
        cursorY -= 12;
      });
      cursorY -= 4;
    } else if (b.type === "table") {
      const rowCount = 1 + (b.rows?.length || 0);
      ensureSpace(rowCount * 13 + 28);
      cursorY -= 4;
      for (const cl of wrapTextToWidth(`Table ${b.index}: ${b.caption}`, fontBold, 8.8, colW)) {
        page.drawText(cl, { x: colX(), y: cursorY, size: 8.8, font: fontBold, color: rgb(0.12, 0.14, 0.16) });
        cursorY -= 11.5;
      }
      const x0 = colX();
      page.drawLine({ start: { x: x0, y: cursorY + 7 }, end: { x: x0 + colW, y: cursorY + 7 }, thickness: 0.9, color: rgb(0.1, 0.1, 0.1) });
      const nCols = Math.max(1, b.headers.length);
      const cellW = colW / nCols;
      const drawRow = (cells, isHeader) => {
        const fnt = isHeader ? fontBold : fontBody;
        cells.slice(0, nCols).forEach((val, ci) => {
          const txt = toWinAnsiSafe(val).slice(0, Math.max(8, Math.floor(cellW / 4.8)));
          page.drawText(txt, { x: x0 + ci * cellW + 2, y: cursorY - 2, size: 8.2, font: fnt, color: rgb(0.12, 0.14, 0.16) });
        });
        cursorY -= 12.5;
      };
      drawRow(b.headers, true);
      page.drawLine({ start: { x: x0, y: cursorY + 8 }, end: { x: x0 + colW, y: cursorY + 8 }, thickness: 0.5, color: rgb(0.35, 0.35, 0.35) });
      for (const r of b.rows) drawRow(r, false);
      page.drawLine({ start: { x: x0, y: cursorY + 8 }, end: { x: x0 + colW, y: cursorY + 8 }, thickness: 0.9, color: rgb(0.1, 0.1, 0.1) });
      cursorY -= 6;
    } else if (b.type === "list") {
      for (const it of b.items) {
        const lines = wrapTextToWidth(`- ${cleanLatexInlineText(it, docIr.labelNumbers)}`, fontBody, 9.6, colW - 8);
        ensureSpace(lines.length * 13 + 3);
        for (const l of lines) {
          page.drawText(l, { x: colX() + 6, y: cursorY, size: 9.6, font: fontBody, color: rgb(0.14, 0.15, 0.17) });
          cursorY -= 13;
        }
      }
      cursorY -= 3;
    } else {
      const lines = wrapTextToWidth(b.text || cleanLatexInlineText(b.raw, docIr.labelNumbers), fontBody, 9.8, colW);
      for (const l of lines) {
        ensureSpace(14);
        page.drawText(l, { x: colX(), y: cursorY, size: 9.8, font: fontBody, color: rgb(0.14, 0.15, 0.17) });
        cursorY -= 13.4;
      }
      cursorY -= 4;
    }
  }
  drawPageNumber(page, pageNum);

  const pdfBytes = await pdfDoc.save();
  const pdfSha256 = await sha256Hex(pdfBytes);

  return {
    schema: "KOVA_LIVE_STUDIO_PDF_V1",
    syntax: docIr.syntax,
    docIr,
    previewHtml,
    pdfBytes,
    pdfSha256,
    pageCount: pdfDoc.getPageCount(),
    pdfByteLength: pdfBytes.length,
    compileMs: Math.round((performance.now() - t0) * 10) / 10,
    uploadedBytes: 0,
  };
}

/** Deterministic word-level Track Changes diff + latexdiff markup + SHA-256 snapshot timeline */
export function computeTrackChangesDiff(oldText, newText) {
  const tok = (s) => String(s || "").split(/(\s+)/).filter((x) => x.length > 0);
  const a = tok(oldText);
  const b = tok(newText);
  const ops = [];
  if (a.length * b.length <= 280000) {
    const n = a.length;
    const m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        ops.push({ type: "eq", text: a[i] });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: "del", text: a[i] });
        i++;
      } else {
        ops.push({ type: "ins", text: b[j] });
        j++;
      }
    }
    while (i < n) ops.push({ type: "del", text: a[i++] });
    while (j < m) ops.push({ type: "ins", text: b[j++] });
  } else {
    // Fallback line-based for giant files
    const la = String(oldText || "").split(/\r?\n/);
    const lb = String(newText || "").split(/\r?\n/);
    const maxL = Math.max(la.length, lb.length);
    for (let k = 0; k < maxL; k++) {
      if (la[k] === lb[k]) ops.push({ type: "eq", text: `${la[k] ?? ""}\n` });
      else {
        if (la[k] !== undefined) ops.push({ type: "del", text: `${la[k]}\n` });
        if (lb[k] !== undefined) ops.push({ type: "ins", text: `${lb[k]}\n` });
      }
    }
  }

  // Merge adjacent tokens of the same type
  const merged = [];
  for (const op of ops) {
    if (merged.length && merged[merged.length - 1].type === op.type) {
      merged[merged.length - 1].text += op.text;
    } else {
      merged.push({ ...op });
    }
  }

  let addedWords = 0;
  let deletedWords = 0;
  for (const seg of merged) {
    const wc = seg.text.trim() ? seg.text.trim().split(/\s+/).length : 0;
    if (seg.type === "ins") addedWords += wc;
    if (seg.type === "del") deletedWords += wc;
  }

  const unifiedDiff = buildUnifiedDiff(oldText, newText, "a/snapshot_base.tex", "b/snapshot_current.tex");
  const html = merged.map((seg) => {
    const safe = escHtmlLocal(seg.text);
    if (seg.type === "ins") return `<ins class="tc-ins">${safe}</ins>`;
    if (seg.type === "del") return `<del class="tc-del">${safe}</del>`;
    return `<span>${safe}</span>`;
  }).join("");

  return { segments: merged, addedWords, deletedWords, unifiedDiff, html };
}

export function buildLatexdiffTex(oldText, newText) {
  const diff = computeTrackChangesDiff(oldText, newText);
  const preamble = `% Kova Paper Track Changes (latexdiff-compatible markup)\n% Preamble macros: \\usepackage{xcolor}\\usepackage[normalem]{ulem}\n% \\providecommand{\\DIFadd}[1]{{\\protect\\color{blue}\\uwave{#1}}}\n% \\providecommand{\\DIFdel}[1]{{\\protect\\color{red}\\sout{#1}}}\n\n`;
  const body = diff.segments.map((seg) => {
    if (seg.type === "ins") return `\\DIFadd{${seg.text}}`;
    if (seg.type === "del") return `\\DIFdel{${seg.text}}`;
    return seg.text;
  }).join("");
  return preamble + body;
}

export const versionHistoryTimeline = {
  async createSnapshot(source, label = "Manual Snapshot", author = "Lead Author") {
    const text = String(source || "");
    const enc = new TextEncoder();
    const sha256 = await sha256Hex(enc.encode(text));
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    return {
      id: `snap_${Date.now().toString(36)}_${sha256.slice(0, 6)}`,
      label: String(label || "Snapshot").trim(),
      author: String(author || "Lead Author").trim(),
      createdAt: new Date().toISOString(),
      sha256,
      shortSha: sha256.slice(0, 12),
      lineCount: text.split(/\r?\n/).length,
      wordCount,
      bytes: enc.encode(text).length,
      source: text,
    };
  },

  compareSnapshots(baseSnap, targetSnap) {
    return computeTrackChangesDiff(baseSnap?.source || "", targetSnap?.source || "");
  },

  createDefaultComments(templateId = "neurips2026") {
    const now = new Date().toISOString();
    if (templateId === "typst_academic") {
      return [
        {
          id: "rev_1",
          line: 15,
          author: "Reviewer #1",
          severity: "major",
          status: "open",
          body: "Clarify whether the proximal step size eta <= 1/L is estimated adaptively or fixed globally.",
          createdAt: now,
          replies: [
            { author: "Author", body: "Added adaptive backtracking remark in Section 2.1.", createdAt: now },
          ],
        },
        {
          id: "rev_2",
          line: 24,
          author: "Co-Author",
          severity: "minor",
          status: "resolved",
          body: "Verify cold vs incremental timing numbers against 5-run median before export.",
          createdAt: now,
          replies: [],
        },
      ];
    }
    return [
      {
        id: "rev_1",
        line: 21,
        author: "Reviewer #1",
        severity: "major",
        status: "open",
        body: "Please state the exact quadrature weight normalization for w_i in Eq. (1) and report sensitivity to lambda.",
        createdAt: now,
        replies: [
          { author: "Lead Author", body: "Will add Chebyshev Gauss-Lobatto normalization note and ablation column in Table 1.", createdAt: now },
        ],
      },
      {
        id: "rev_2",
        line: 31,
        author: "Area Chair",
        severity: "minor",
        status: "open",
        body: "Confirm Table 1 uses booktabs rules with zero vertical dividers and includes standard deviations across seeds.",
        createdAt: now,
        replies: [],
      },
    ];
  },

  async buildReviewHistoryBundle({ manuscriptTitle, syntax, venueId, snapshots, comments, currentSource }) {
    const enc = new TextEncoder();
    const currentSha256 = await sha256Hex(enc.encode(String(currentSource || "")));
    return {
      schema: "KOVA_PAPER_REVIEW_HISTORY_BUNDLE_V1",
      generatedAtUtc: new Date().toISOString(),
      uploadedBytes: 0,
      manuscriptTitle: manuscriptTitle || "Untitled Manuscript",
      syntax,
      venueId,
      currentSha256,
      snapshotCount: snapshots.length,
      openComments: comments.filter((c) => c.status !== "resolved").length,
      resolvedComments: comments.filter((c) => c.status === "resolved").length,
      snapshots: snapshots.map(({ source, ...meta }) => meta),
      comments,
    };
  },
};

