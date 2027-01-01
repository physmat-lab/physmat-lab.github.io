/**
 * Kova Paper Industrial Client-Side Manuscript Engine (100% Browser RAM · 0 Bytes Uploaded)
 * Reuses real open-source binary foundations:
 *   - @cantoo/pdf-lib 2.11.1 (MIT): Binary PDF geometry, metadata inspection & scrubbing
 *   - Mozilla pdf.js 4.10.38 (Apache-2.0): Real text/coordinate/font extraction & rendering
 *   - WebCrypto SHA-256 + deterministic state-machine parsers + Viénot 1999 colorblind matrices
 */

let pdfjsPromise = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const modUrl = new URL("./vendor/pdf.min.mjs", import.meta.url).href;
      const workerUrl = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
      const mod = await import(modUrl);
      mod.GlobalWorkerOptions.workerSrc = workerUrl;
      return mod;
    })();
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
  doi = {10.48550/arXiv.1706.03762}
}

@article{smith2024bayesian,
  title = {Bayesian inference for Transformer models on ImageNet benchmarks},
  author = {Smith, Jordan and Patel, Maya},
  journal = {Journal of Machine Learning Practice},
  year = {2024}
}

@misc{chen2022preprint,
  title = {Fast Graph Kernels with BERT Embeddings},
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

\\section{Introduction}\\label{sec:intro}
We evaluate our solver across five benchmarks as shown in Table~\\ref{tab:missing_ref} and Figure~\\ref{fig:curve}.
The full artifact repository is archived at \\url{https://example.org/repositories/research-lab/long-project-name/benchmark-suite/release-candidate-2026-final-archive/results.csv} for verification.

\\begin{figure}[t]
  \\includegraphics[width=0.95\\linewidth]{/Users/researcher/Desktop/paper_figs/convergence_curve.pdf}
  \\caption{Training loss decay across 100k iterations.}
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
  const raw = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
  const { PDFDocument, PDFName, PDFDict } = getPdfLib();
  const pdfLibDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pageCount = pdfLibDoc.getPageCount();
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
  "Bayesian", "Transformer", "Transformers", "BERT", "GPT", "ImageNet", "NeurIPS",
  "ICML", "ICLR", "CVPR", "IEEE", "ACM", "Python", "PyTorch", "TensorFlow", "CUDA",
  "Gaussian", "Markov", "Monte Carlo", "Laplace", "Fourier", "Navier", "Stokes",
  "Euler", "Hilbert", "Boolean", "Euclidean", "Riemannian", "ResNet", "GitHub",
];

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

  return {
    schema: "KOVA_BIBTEX_AUDIT_V1",
    stats,
    issues,
    cleanedBib: cleanedBlocks.join("\n\n") + (cleanedBlocks.length ? "\n" : ""),
  };
}

/** ENGINE 3: Double-Blind Anonymizer (real PDF metadata strip + text leak scanner) */
export async function runBlindAnonymize(pdfBytes, options = { strip: true }) {
  const raw = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
  const beforeSha = await sha256Hex(raw);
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

/** ENGINE 4: LaTeX Manuscript Lint (deterministic structural checks) */
export function lintLatex(rawTex) {
  const lines = String(rawTex || "").split(/\r?\n/);
  const findings = [];
  const labels = new Map();
  const refs = [];
  let inFloat = null;
  let floatStart = 0;
  let floatHasCentering = false;

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    const trimmed = line.replace(/%.*$/, "");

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
      findings.push({
        line: ln,
        severity: "warn",
        rule: "booktabs-vertical-rule",
        msg: "Vertical rule '|' detected in tabular spec — discouraged by NeurIPS/ICML/ACL style guides.",
        fix: `Remove '|' and use \\usepackage{booktabs} with \\toprule, \\midrule, \\bottomrule.`,
      });
    }
    if (/\\hline\b/.test(trimmed)) {
      findings.push({
        line: ln,
        severity: "info",
        rule: "booktabs-hline",
        msg: "Found \\hline — prefer \\toprule / \\midrule / \\bottomrule for publication typography.",
        fix: `sed -i 's/\\\\hline/\\\\midrule/g' main.tex`,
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
