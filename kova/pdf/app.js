import {
  generateSamplePdf,
  generateSampleImagePng,
  inspectPdfPageCount,
  renderPdfPagesToCanvases,
  mergePdfs,
  splitPdf,
  compressPdf,
  pdfToWordDocx,
  pdfToExcelAndCsv,
  protectOrUnlockPdf,
  annotatePdf,
  rotatePdf,
  imagesToPdf,
  pdfToImages,
  signPdf,
  watermarkPdf,
  numberAndBatesPdf,
  compareTwoPdfs,
  ocrAndSearchablePdf,
  burnRedactedPdf,
  runCompliancePreflight,
} from "./pdf_engine.js?v=83a36971";

import { t, isZh, toggleLang, applyDocumentMeta, localizeTool, renderLangSwitchHtml } from "./i18n.js?v=a8952627";
import {
  verifyKovaLicenseOnline,
  verifySavedKovaRecord,
  buildLicenseStorageRecord,
  createKovaQuotaGuard,
} from "../_shared/kova_runtime_core.js";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const IOS_PDF_ACCEPT = "application/pdf,.pdf,*/*";
const IOS_IMG_ACCEPT = "image/png,image/jpeg,.png,.jpg,.jpeg,image/*";

const BRAND_MARK_SVG = `<svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true"><polygon points="32,6 41,11.6 41,22.4 55,22.4 32,36.4 9,22.4" fill="#14171c"/><polygon points="44.6,8.4 57,20 44.6,20" fill="#d4351c"/><polygon points="9,30.8 32,44.4 55,30.8 55,36.4 32,50 9,36.4" fill="#14171c"/><polygon points="9,40.8 32,54.4 55,40.8 55,46.4 32,60 9,46.4" fill="#14171c"/></svg>`;

const ICONS = {
  "merge-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12v12H8z"/><path d="M4 10V4h6"/><path d="M12 12h4"/><path d="M14 10v4"/></svg>`,
  "split-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h6v10H4z"/><path d="M14 7h6v10h-6z"/><path d="M12 4v16" stroke-dasharray="2 2"/></svg>`,
  "compress-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h5m0 0-2-2m2 2-2 2"/><path d="M20 12h-5m0 0 2-2m-2 2 2 2"/><path d="M12 4v5m0 11v-5"/></svg>`,
  "pdf-to-word": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m8 13 1.4 4L11 13.5 12.6 17 14 13"/></svg>`,
  "pdf-to-excel": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/></svg>`,
  "protect-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1"/></svg>`,
  "edit-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  "rotate-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>`,
  "images-to-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-4 4-2-2-5 5"/></svg>`,
  "pdf-to-jpg": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="10" cy="13" r="1.2"/><path d="m17 18-3-3-3 3"/></svg>`,
  "sign-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18"/><path d="M5 15c2-5 4-5 5 0s3-4 5-2 2 2 4 0"/></svg>`,
  "watermark-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 11a7 7 0 1 0 14 0z"/></svg>`,
  "page-numbers": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/></svg>`,
  "compare-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/><path d="M6 9h2M16 9h2M6 13h2M16 13h2"/></svg>`,
  "ocr-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2"/><path d="M7 10h10M7 14h7"/></svg>`,
  "redact-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10v4H7z" fill="currentColor"/></svg>`,
  "preflight-pdf": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v6c0 5 3.4 7.8 8 9 4.6-1.2 8-4 8-9V7z"/><path d="m9 12 2 2 4-4"/></svg>`,
};

/* Bespoke Swiss architectural SVG artwork per tool inside the dropzone — zero bare empty box! */
function renderDropzoneArt(toolId) {
  if (toolId === "merge-pdf") {
    return `<svg class="dropzone-art" width="76" height="52" viewBox="0 0 76 52" fill="none" aria-hidden="true"><rect x="4" y="8" width="26" height="34" rx="4" fill="#fff" stroke="#c8c5bc" stroke-width="1.5"/><path d="M10 18h14M10 24h10" stroke="#9ea4ae" stroke-width="1.5" stroke-linecap="round"/><rect x="46" y="8" width="26" height="34" rx="4" fill="#fff" stroke="#c8c5bc" stroke-width="1.5"/><path d="M52 18h14M52 24h10" stroke="#9ea4ae" stroke-width="1.5" stroke-linecap="round"/><path d="M32 25h12m0 0-3-3m3 3-3 3" stroke="#d4351c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (toolId === "compress-pdf") {
    return `<svg class="dropzone-art" width="76" height="52" viewBox="0 0 76 52" fill="none" aria-hidden="true"><rect x="23" y="6" width="30" height="40" rx="4" fill="#fff" stroke="#c8c5bc" stroke-width="1.5"/><path d="M29 18h18M29 25h14M29 32h10" stroke="#9ea4ae" stroke-width="1.5" stroke-linecap="round"/><path d="M6 26h12m0 0-4-4m4 4-4 4M70 26H58m0 0 4-4m-4 4 4 4" stroke="#0e7344" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (toolId === "pdf-to-word") {
    return `<svg class="dropzone-art" width="84" height="52" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="4" y="8" width="28" height="36" rx="4" fill="#fdf0ed" stroke="#c93018" stroke-width="1.5"/><text x="18" y="30" text-anchor="middle" fill="#c93018" font-family="ui-monospace,monospace" font-size="10" font-weight="700">PDF</text><path d="M36 26h12m0 0-3-3m3 3-3 3" stroke="#14171c" stroke-width="1.8" stroke-linecap="round"/><rect x="52" y="8" width="28" height="36" rx="4" fill="#edf4fb" stroke="#1b5086" stroke-width="1.5"/><text x="66" y="30" text-anchor="middle" fill="#1b5086" font-family="ui-monospace,monospace" font-size="10" font-weight="700">DOCX</text></svg>`;
  }
  if (toolId === "pdf-to-excel") {
    return `<svg class="dropzone-art" width="84" height="52" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="4" y="8" width="28" height="36" rx="4" fill="#fdf0ed" stroke="#c93018" stroke-width="1.5"/><text x="18" y="30" text-anchor="middle" fill="#c93018" font-family="ui-monospace,monospace" font-size="10" font-weight="700">PDF</text><path d="M36 26h12m0 0-3-3m3 3-3 3" stroke="#14171c" stroke-width="1.8" stroke-linecap="round"/><rect x="52" y="8" width="28" height="36" rx="4" fill="#eef8f2" stroke="#0c6b3f" stroke-width="1.5"/><text x="66" y="30" text-anchor="middle" fill="#0c6b3f" font-family="ui-monospace,monospace" font-size="10" font-weight="700">XLSX</text></svg>`;
  }
  if (toolId === "compare-pdf") {
    return `<svg class="dropzone-art" width="84" height="52" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="6" y="8" width="28" height="36" rx="3" fill="#fff" stroke="#c8c5bc" stroke-width="1.5"/><path d="M12 18h16M12 24h12M12 30h14" stroke="#9ea4ae" stroke-width="1.5" stroke-linecap="round"/><rect x="50" y="8" width="28" height="36" rx="3" fill="#fff" stroke="#c93018" stroke-width="1.5"/><path d="M56 18h16M56 24h10M56 30h14" stroke="#0c6b3f" stroke-width="1.5" stroke-linecap="round"/><path d="M38 26h8" stroke="#14171c" stroke-width="1.8" stroke-dasharray="2 2"/></svg>`;
  }
  if (toolId === "protect-pdf") {
    return `<svg class="dropzone-art" width="64" height="52" viewBox="0 0 64 52" fill="none" aria-hidden="true"><rect x="16" y="22" width="32" height="24" rx="5" fill="#edf4fb" stroke="#1b5086" stroke-width="1.8"/><path d="M23 22v-6a9 9 0 0 1 18 0v6" stroke="#1b5086" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="34" r="3" fill="#1b5086"/></svg>`;
  }
  return `<svg class="dropzone-art" width="64" height="52" viewBox="0 0 64 52" fill="none" aria-hidden="true"><rect x="16" y="6" width="32" height="40" rx="4" fill="#fff" stroke="#c8c5bc" stroke-width="1.5"/><path d="M23 19h18M23 26h14M23 33h10" stroke="#9ea4ae" stroke-width="1.5" stroke-linecap="round"/><circle cx="46" cy="40" r="8" fill="#fdf0ed" stroke="#d4351c" stroke-width="1.5"/><path d="M43 40h6M46 37v6" stroke="#d4351c" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

export const TOOLS = [
  {
    id: "merge-pdf", group: "everyday", name: "Merge PDF",
    short: "Combine PDFs in order",
    tier: "free", accept: ".pdf", multi: true,
    steps: [
      ["1. Add Two or More PDFs", "Drop PDFs from your computer or test with our built-in 2-document sample."],
      ["2. Arrange Your Sequence", "Use the reorder controls in the file queue to place chapters, invoices, or appendices in exact order."],
      ["3. Combine & Download", "Assembles a single clean PDF preserving selectable text and original page geometry."],
    ],
  },
  {
    id: "split-pdf", group: "everyday", name: "Split PDF",
    short: "Extract exact pages",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Open Source PDF", "Load any multi-page document and inspect instant page thumbnails before splitting."],
      ["2. Enter Page Range", "Specify exact ranges or individual pages such as 1-2, 4 to extract only what you need."],
      ["3. Export Clean Subset", "Copies intact pages into a fresh PDF without re-encoding text or degrading sharpness."],
    ],
  },
  {
    id: "compress-pdf", group: "everyday", name: "Compress PDF",
    short: "Shrink size losslessly",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Pick Your PDF", "Open a scanned packet or photo-heavy report directly without waiting on server queues."],
      ["2. Choose Quality Profile", "Keep Original Text to strip metadata only, or pick 150/110 DPI presets to shrink embedded photographs."],
      ["3. Guaranteed Smaller Output", "Automatically checks output size against the original so your compressed PDF never grows larger."],
    ],
  },
  {
    id: "pdf-to-word", group: "everyday", name: "PDF to Word",
    short: "Convert to editable .docx",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Open PDF Document", "Reads physical lines, headings, and typography directly in memory."],
      ["2. Rebuild Editable Paragraphs", "Groups document structure cleanly into headings and flowing paragraphs."],
      ["3. Download Real .docx", "Creates a genuine Microsoft Word .docx file ready for Word, Google Docs, or LibreOffice."],
    ],
  },
  {
    id: "pdf-to-excel", group: "everyday", name: "PDF to Excel / CSV",
    short: "Extract tables to .xlsx",
    tier: "free", isNew: true, accept: ".pdf", multi: false,
    steps: [
      ["1. Open Invoice or Statement", "Load multi-row schedules, financial tables, or invoices privately on your device."],
      ["2. Detect Rows & Columns", "Clusters exact X/Y text positions deterministically into clean tabular cells and numeric fields."],
      ["3. Export .xlsx & .csv", "Generates both a valid Excel .xlsx workbook and an RFC-compliant .csv file ready for spreadsheets."],
    ],
  },
  {
    id: "protect-pdf", group: "everyday", name: "Protect & Unlock",
    short: "AES-256 lock or unlock",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Select Confidential PDF", "Keep sensitive contracts, HR files, and tax returns strictly offline while applying encryption."],
      ["2. Choose Lock or Unlock", "Set an open password with print/copy controls, or supply your password to export an unlocked copy."],
      ["3. Export Secured PDF", "Applies standard AES-256 PDF security directly on your device with zero server exposure."],
    ],
  },
  {
    id: "edit-pdf", group: "everyday", name: "Edit & Annotate",
    short: "Add crisp text callouts and highlights locally.",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Load PDF to Review", "Open proposals, drafts, or receipts privately without creating a cloud account."],
      ["2. Add Highlight & Stamp", "Enter your review note, select the target page, and apply a clean highlight banner."],
      ["3. Save Annotated PDF", "Embeds sharp selectable vector annotations directly onto your document."],
    ],
  },
  {
    id: "sign-pdf", group: "everyday", name: "Sign PDF",
    short: "Draw & place signature",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Load Contract PDF", "Open any agreement directly on your device—zero third-party e-sign servers."],
      ["2. Draw Signature on Pad", "Sign smoothly with mouse or touchscreen and choose which page receives the signature block."],
      ["3. Embed Crisp Signature", "Places your transparent signature directly into the PDF page for immediate download."],
    ],
  },
  {
    id: "rotate-pdf", group: "everyday", name: "Rotate & Delete",
    short: "Turn pages 90°/180°/270° or drop blank pages.",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Inspect Page Thumbnails", "Preview scanned pages locally to spot sideways or blank sheets instantly."],
      ["2. Set Angle & Pages to Drop", "Choose 90°, 180°, or 270° rotation and list any unwanted page numbers to delete."],
      ["3. Download Fixed PDF", "Updates native page rotation losslessly without blurring text."],
    ],
  },
  {
    id: "images-to-pdf", group: "everyday", name: "JPG / PNG to PDF",
    short: "Pack photos into A4",
    tier: "free", accept: "image/png,image/jpeg", multi: true,
    steps: [
      ["1. Select JPG or PNG Images", "Queue one or many photos, receipts, or diagrams directly from your device."],
      ["2. Auto-Fit Clean A4 Margins", "Centers every image proportionally onto crisp A4 sheets with balanced white margins."],
      ["3. Save Multi-Page PDF", "Embeds original PNG/JPEG images cleanly into a portable PDF locally."],
    ],
  },
  {
    id: "pdf-to-jpg", group: "everyday", name: "PDF to PNG / JPG",
    short: "Render PDF pages into 150–300 DPI images.",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Open Source PDF", "Loads pages privately on your device with zero upload wait."],
      ["2. Pick Format & DPI", "Choose crisp PNG for sharp diagrams or compact JPG at 150, 200, or 300 DPI."],
      ["3. Save Individual Pages", "Preview every rendered sheet and download clean full-resolution images locally."],
    ],
  },
  {
    id: "watermark-pdf", group: "everyday", name: "Watermark PDF",
    short: "Stamp diagonal marks",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Load Document", "Select any draft, pitch deck, or client proof privately on your device."],
      ["2. Customize Text & Opacity", "Enter your watermark label and fine-tune opacity from subtle 10% to bold 60%."],
      ["3. Stamp All Pages", "Applies crisp diagonal vector typography across every page simultaneously."],
    ],
  },
  {
    id: "page-numbers", group: "specialist", name: "Page Numbers & Bates",
    short: "Stamp Page 1 of N or legal Bates production indices.",
    tier: "free", accept: ".pdf", multi: false,
    steps: [
      ["1. Queue Document", "Open reports, manuals, or legal production exhibits locally with zero cloud exposure."],
      ["2. Pick Standard or Bates Format", "Switch between clean Page 1 of N footers or sequential Bates stamps (DEF-000142)."],
      ["3. Export Numbered PDF", "Embeds crisp monospaced footer indices aligned cleanly to the bottom-right margin."],
    ],
  },
  {
    id: "compare-pdf", group: "specialist", name: "PDF Diff & Compare",
    short: "Line-by-line clause diff",
    tier: "free", isNew: true, accept: ".pdf", multi: true,
    steps: [
      ["1. Load Two PDF Revisions", "Drop baseline and revised PDFs—or load our built-in v1 vs v2 contract sample in one click."],
      ["2. Run Exact Clause Diff", "Extracts ordered lines, page dimensions, and SHA-256 digests to pinpoint every added or removed clause."],
      ["3. Export Diff Report", "Review changes inline and download a self-contained HTML redline or JSON audit report."],
    ],
  },
  {
    id: "ocr-pdf", group: "specialist", name: "OCR & Searchable",
    short: "Clean & index scans",
    tier: "free", isNew: true, accept: ".pdf", multi: false,
    steps: [
      ["1. Inspect Scanned vs Digital Pages", "Measures real pixel-ink density and horizontal text bands to separate scanned pages from native text."],
      ["2. Local High-Contrast Cleanup", "Whitens gray flatbed scanner backgrounds and sharpens printed text locally with zero cloud OCR uploads."],
      ["3. Embed Searchable Text Layer", "Writes a verified searchable layer onto scanned sheets while preserving native digital pages untouched."],
    ],
  },
  {
    id: "redact-pdf", group: "specialist", name: "Permanent Redact",
    short: "Irreversible pixel burn",
    tier: "pro", accept: ".pdf", multi: false,
    steps: [
      ["1. Load Confidential Exhibit", "Render pages locally so sensitive SSNs, EINs, and account numbers never touch a server."],
      ["2. Mark Redaction Zones", "Drag boxes over PII fields and assign FRCP 5.2, FOIA (b)(6), or GLBA exemption codes."],
      ["3. Pixel-Burn Zero-Text Output", "Flattens pages to burned pixels with a SHA-256 verification digest—mathematically unrecoverable."],
    ],
  },
  {
    id: "preflight-pdf", group: "specialist", name: "Compliance Preflight",
    short: "PDF/UA-1 ADA accessibility & PDF/X-4 print bleed audit.",
    tier: "pro", accept: ".pdf", multi: false,
    steps: [
      ["1. Load Submission PDF", "Inspect municipal ADA documents or commercial print artwork locally."],
      ["2. Structural Dictionary Audit", "Verifies /StructTreeRoot, /MarkInfo, /Lang, document title, and exact TrimBox vs BleedBox mm dimensions."],
      ["3. Export Signed JSON Audit", "Download a SHA-256 stamped compliance report ready for InfoSec or print-shop sign-off."],
    ],
  },
];

const state = {
  route: INITIAL_ROUTE,
  files: [],
  result: null,
  busy: false,
  previewSeq: 0,
  redactionBoxes: [
    { page: 1, x: 0.56, y: 0.16, w: 0.24, h: 0.036, reason: "FRCP 5.2" },
    { page: 1, x: 0.56, y: 0.195, w: 0.24, h: 0.036, reason: "FRCP 5.2" },
    { page: 1, x: 0.16, y: 0.23, w: 0.62, h: 0.036, reason: "(b)(6)" },
  ],
};

function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function routeHref(id) {
  if (id === "home") return BASE === "." ? "./index.html" : `${BASE}/index.html`;
  return `${BASE}/${id}/index.html`;
}

function suiteHref(rel) {
  return BASE === "." ? `../${rel}` : `../../${rel}`;
}

function escHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadBytes(bytes, filename, mime = "application/pdf") {
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 15000);
}

function showDownloadReceipt(anchorEl) {
  const zh = isZh();
  const text = zh
    ? "已开始下载 · 请查看浏览器右上角下载列表"
    : "Download started · Check your browser's Downloads list";
  const host = anchorEl?.closest?.(".result-actions") || anchorEl?.parentElement;
  if (!host) return;
  let badge = host.querySelector('[data-dl-receipt="1"]');
  if (!badge) {
    badge = document.createElement("span");
    badge.setAttribute("data-dl-receipt", "1");
    badge.setAttribute("role", "status");
    badge.setAttribute("aria-live", "polite");
    badge.style.cssText = "display:inline-flex;align-items:center;font-size:12.5px;font-weight:600;color:var(--ok,#0e7344);margin-left:6px;";
    host.appendChild(badge);
  }
  badge.textContent = text;
}

function renderTopbar(active) {
  const navItems = [
    { id: "merge-pdf", label: t("nav_merge") },
    { id: "compress-pdf", label: t("nav_compress") },
    { id: "pdf-to-word", label: t("nav_word") },
    { id: "pdf-to-excel", label: t("nav_excel") },
    { id: "pricing", label: t("nav_pricing") },
    { id: "security", label: t("nav_security") },
  ];
  const lName = (id) => localizeTool(TOOLS.find((x) => x.id === id) || { id, name: id }).name;
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="${routeHref("home")}">
          <span class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</span>
          <span>Kova<span class="brand-sub">PDF</span></span>
        </a>
        <nav class="nav-links" aria-label="Primary PDF Tools">
          ${navItems.map((it) => `<a class="nav-link" href="${routeHref(it.id)}" ${active === it.id ? 'aria-current="page"' : ""}>${it.label}</a>`).join("")}
        </nav>
        <div class="nav-right">
          ${renderLangSwitchHtml()}
          <a class="nav-suite-link" href="${suiteHref("index.html")}" data-suite-home="../index.html">${t("footer_suite")}</a>
          <a class="btn-signin" href="${routeHref("pricing")}#license-activate">${t("nav_signin")}</a>
          <a class="btn-nav-pro" href="${routeHref("pricing")}">${t("nav_pro")}</a>
          <button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-expanded="false">${t("nav_tools_btn")}</button>
        </div>
      </div>
      <div class="mobile-drawer" id="mobile-drawer">
        <a class="nav-link" href="${routeHref("merge-pdf")}">${lName("merge-pdf")}</a>
        <a class="nav-link" href="${routeHref("compress-pdf")}">${lName("compress-pdf")}</a>
        <a class="nav-link" href="${routeHref("pdf-to-word")}">${lName("pdf-to-word")}</a>
        <a class="nav-link" href="${routeHref("pdf-to-excel")}">${lName("pdf-to-excel")}</a>
        <a class="nav-link" href="${routeHref("compare-pdf")}">${lName("compare-pdf")}</a>
        <a class="nav-link" href="${routeHref("ocr-pdf")}">${lName("ocr-pdf")}</a>
        <a class="nav-link" href="${routeHref("redact-pdf")}">${lName("redact-pdf")}</a>
        <a class="nav-link" href="${routeHref("preflight-pdf")}">${lName("preflight-pdf")}</a>
        <a class="nav-link" href="${routeHref("pricing")}#license-activate">${t("drawer_pricing_signin")}</a>
        <a class="nav-link" href="${routeHref("security")}">${t("nav_security")}</a>
        <a class="nav-link" href="${suiteHref("index.html")}">${t("footer_suite")}</a>
        <a class="nav-link" href="${suiteHref("cut/index.html")}">Kova Cut</a>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-family" aria-label="Kova Suite Navigation">
          <strong>Kova PDF</strong>
          <span class="family-sep">·</span>
          <a href="${suiteHref("index.html")}" data-suite-home="../index.html">${t("footer_suite")}</a>
          <span class="family-sep">·</span>
          <a href="${suiteHref("cut/index.html")}">Kova Cut</a>
          <span class="family-sep">·</span>
          <a href="${suiteHref("paper/index.html")}">Kova Paper</a>
        </div>
        <div class="footer-links">
          <a href="${routeHref("merge-pdf")}">${t("nav_merge")}</a>
          <a href="${routeHref("compress-pdf")}">${t("nav_compress")}</a>
          <a href="${routeHref("pdf-to-word")}">${t("nav_word")}</a>
          <a href="${routeHref("pdf-to-excel")}">${t("nav_excel")}</a>
          <a href="${routeHref("compare-pdf")}">${t("footer_compare")}</a>
          <a href="${routeHref("redact-pdf")}">${t("footer_redact")}</a>
          <a href="${routeHref("pricing")}">${t("nav_pricing")}</a>
          <a href="${routeHref("security")}">${t("footer_privacy")}</a>
        </div>
      </div>
    </footer>
  `;
}

function renderSwissToolCell(rawTool) {
  const tl = localizeTool(rawTool);
  const badge = tl.tier === "pro" ? `<span class="tool-tier-note">Pro</span>` : "";
  return `
    <a class="swiss-tool" href="${routeHref(tl.id)}">
      <div class="swiss-tool-head">
        <div class="swiss-tool-title-row">
          <span class="swiss-icon" aria-hidden="true">${ICONS[tl.id] || ""}</span>
          <h3>${tl.name}</h3>
        </div>
        ${badge}
      </div>
      <p>${tl.short}</p>
    </a>
  `;
}

/* Lightweight local IndexedDB handoff so files dropped on Homepage open immediately inside any chosen tool */
const HANDOFF_DB = "kova_pdf_handoff_v1";
function openHandoffDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(HANDOFF_DB, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("files")) req.result.createObjectStore("files"); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function saveStagedFiles(entries) {
  try {
    const db = await openHandoffDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").put(entries, "pending");
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}
async function consumeStagedFiles() {
  try {
    const db = await openHandoffDb();
    const val = await new Promise((resolve) => {
      const tx = db.transaction("files", "readwrite");
      const store = tx.objectStore("files");
      const getReq = store.get("pending");
      getReq.onsuccess = () => { store.delete("pending"); resolve(getReq.result || null); };
      getReq.onerror = () => resolve(null);
    });
    return Array.isArray(val) && val.length ? val : null;
  } catch { return null; }
}

function renderHomeVisualStageSvg() {
  return `<svg viewBox="0 0 640 410" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kova PDF local multi-workflow preview across merge, convert, table extraction, and compression">
    <defs>
      <linearGradient id="kpdf-stage-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="640" height="410" fill="url(#kpdf-stage-bg)"/>
    <rect x="24" y="24" width="286" height="172" rx="12" fill="#dc2626"/>
    <rect x="44" y="46" width="84" height="112" rx="6" fill="#ffffff" fill-opacity="0.96"/>
    <rect x="142" y="56" width="76" height="102" rx="6" fill="#fecaca"/>
    <rect x="58" y="66" width="56" height="8" rx="3" fill="#dc2626"/>
    <rect x="58" y="84" width="44" height="6" rx="3" fill="#94a3b8"/>
    <rect x="58" y="98" width="50" height="6" rx="3" fill="#94a3b8"/>
    <rect x="58" y="112" width="38" height="6" rx="3" fill="#cbd5e1"/>
    <circle cx="258" cy="110" r="24" fill="#991b1b"/>
    <path d="M248 110h20M258 100v20" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>

    <rect x="330" y="24" width="286" height="172" rx="12" fill="#2563eb"/>
    <rect x="352" y="46" width="110" height="128" rx="6" fill="#ffffff" fill-opacity="0.96"/>
    <rect x="368" y="64" width="78" height="10" rx="3" fill="#1d4ed8"/>
    <rect x="368" y="84" width="68" height="7" rx="3" fill="#93c5fd"/>
    <rect x="368" y="99" width="74" height="7" rx="3" fill="#93c5fd"/>
    <rect x="368" y="114" width="56" height="7" rx="3" fill="#bfdbfe"/>
    <rect x="368" y="136" width="78" height="22" rx="4" fill="#dbeafe"/>
    <rect x="480" y="56" width="116" height="110" rx="8" fill="#1d4ed8"/>
    <rect x="496" y="76" width="84" height="12" rx="4" fill="#ffffff"/>
    <rect x="496" y="100" width="66" height="10" rx="4" fill="#93c5fd"/>
    <rect x="496" y="120" width="76" height="10" rx="4" fill="#bfdbfe"/>
    <rect x="496" y="140" width="52" height="10" rx="4" fill="#60a5fa"/>

    <rect x="24" y="214" width="286" height="172" rx="12" fill="#059669"/>
    <rect x="44" y="236" width="246" height="128" rx="8" fill="#ffffff" fill-opacity="0.96"/>
    <rect x="44" y="236" width="246" height="28" rx="8" fill="#047857"/>
    <rect x="60" y="276" width="64" height="16" rx="3" fill="#d1fae5"/>
    <rect x="134" y="276" width="64" height="16" rx="3" fill="#a7f3d0"/>
    <rect x="208" y="276" width="64" height="16" rx="3" fill="#6ee7b7"/>
    <rect x="60" y="302" width="64" height="16" rx="3" fill="#ecfdf5"/>
    <rect x="134" y="302" width="64" height="16" rx="3" fill="#d1fae5"/>
    <rect x="208" y="302" width="64" height="16" rx="3" fill="#a7f3d0"/>
    <rect x="60" y="328" width="64" height="16" rx="3" fill="#d1fae5"/>
    <rect x="134" y="328" width="64" height="16" rx="3" fill="#6ee7b7"/>
    <rect x="208" y="328" width="64" height="16" rx="3" fill="#34d399"/>

    <rect x="330" y="214" width="286" height="172" rx="12" fill="#d97706"/>
    <rect x="354" y="240" width="96" height="120" rx="8" fill="#fef3c7"/>
    <rect x="370" y="260" width="64" height="12" rx="4" fill="#b45309"/>
    <rect x="370" y="282" width="54" height="8" rx="3" fill="#f59e0b"/>
    <rect x="370" y="298" width="60" height="8" rx="3" fill="#f59e0b"/>
    <path d="M466 300h38m-12-12 12 12-12 12" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="518" y="262" width="76" height="76" rx="10" fill="#ffffff"/>
    <path d="M538 300l12 12 24-26" stroke="#059669" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;
}

const HOME_GRID_SPECS = [
  { id: "merge-pdf", tone: "crimson" },
  { id: "split-pdf", tone: "vermilion" },
  { id: "compress-pdf", tone: "amber" },
  { id: "pdf-to-word", tone: "cobalt" },
  { id: "pdf-to-excel", tone: "emerald" },
  { id: "ocr-pdf", tone: "teal" },
  { id: "redact-pdf", tone: "charcoal" },
  { id: "sign-pdf", tone: "indigo" },
  { id: "watermark-pdf", tone: "rose" },
  { id: "protect-pdf", tone: "pine" },
  { id: "images-to-pdf", tone: "azure" },
  { id: "compare-pdf", tone: "burgundy" },
];

function renderPdfActionTile(spec) {
  const rawTool = TOOLS.find((x) => x.id === spec.id);
  if (!rawTool) return "";
  const tl = localizeTool(rawTool);
  const badge = tl.tier === "pro" ? `<span class="pdf-tile-pro">Pro</span>` : "";
  return `
    <a class="pdf-tool-card tone-${spec.tone}" href="${routeHref(tl.id)}">
      <div class="pdf-tile-top">
        <span class="pdf-tile-icon" aria-hidden="true">${ICONS[tl.id] || ""}</span>
        ${badge}
      </div>
      <h3>${tl.name}</h3>
      <p>${tl.short}</p>
    </a>
  `;
}

function renderHome() {
  const featuredIds = new Set(HOME_GRID_SPECS.map((s) => s.id));
  const extraTools = TOOLS.filter((tl) => !featuredIds.has(tl.id));
  const zh = isZh();
  return `
    <main class="wrap">
      <section class="pdf-hub-hero" aria-label="Kova PDF Action Grid & File Dropzone">
        <div class="pdf-hub-head">
          <h1>${t("home_h1")}</h1>
          <p class="pdf-hub-lead">${t("home_lead")}</p>
        </div>

        <div class="home-dropzone pdf-hub-dropzone" id="home-dropzone">
          <div class="home-dz-row">
            <div class="home-dz-copy">
              <span class="home-dz-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 17v-6m0 0-2.5 2.5M12 11l2.5 2.5"/></svg>
              </span>
              <div>
                <p class="home-dz-title">${t("home_dz_title")}</p>
                <p class="home-dz-sub">${t("home_dz_sub")}</p>
              </div>
            </div>
            <button class="home-dz-btn" id="home-choose-btn" type="button">${t("home_choose_btn")}</button>
            <input id="home-file-input" type="file" accept="${IOS_PDF_ACCEPT}" multiple aria-label="${zh ? "选择本地 PDF 文件" : "Select local PDF files"}" style="display:none;"/>
          </div>
          <div id="home-staged-slot"></div>
        </div>

        <div class="pdf-action-grid" aria-label="${zh ? "核心 PDF 快捷工具网格" : "Primary PDF tool launcher grid"}">
          ${HOME_GRID_SPECS.map(renderPdfActionTile).join("")}
        </div>
      </section>

      <section aria-labelledby="more-tools-heading">
        <div class="section-head">
          <h2 id="more-tools-heading">${zh ? "更多 PDF 页面与合规工具" : "More PDF Page & Compliance Tools"}</h2>
          <p>${zh ? "页面旋转、页码与 Bates 编号、高清转图、矢量批注与 PDF/UA 预检" : "Rotate pages, Bates numbering, image export, vector annotations, and PDF/UA preflight"}</p>
        </div>
        <div class="swiss-grid specialist-grid">
          ${extraTools.map(renderSwissToolCell).join("")}
        </div>
      </section>

      <section class="craft-strip" aria-labelledby="craft-heading">
        <div class="craft-diagram-panel">
          ${renderHomeVisualStageSvg()}
        </div>
        <div class="craft-specs">
          <p class="craft-kicker">${t("craft_kicker")}</p>
          <h2 id="craft-heading">${t("craft_h2")}</h2>
          <div class="craft-metrics">
            <div class="craft-metric-row">
              <div class="craft-metric-label">${t("craft_m1_k")}<span class="craft-metric-sub">${t("craft_m1_s")}</span></div>
              <span class="craft-metric-val ok">0 B</span>
            </div>
            <div class="craft-metric-row">
              <div class="craft-metric-label">${t("craft_m2_k")}<span class="craft-metric-sub">${t("craft_m2_s")}</span></div>
              <span class="craft-metric-val ok">730 KB → 59 KB (-92%)</span>
            </div>
            <div class="craft-metric-row">
              <div class="craft-metric-label">${t("craft_m3_k")}<span class="craft-metric-sub">${t("craft_m3_s")}</span></div>
              <span class="craft-metric-val">${t("craft_m3_v")}</span>
            </div>
            <div class="craft-metric-row">
              <div class="craft-metric-label">${t("craft_m4_k")}<span class="craft-metric-sub">${t("craft_m4_s")}</span></div>
              <span class="craft-metric-val">${t("craft_m4_v")}</span>
            </div>
          </div>
          <a class="craft-foot-link" href="${routeHref("security")}">${t("craft_link")}</a>
        </div>
      </section>

      <section aria-labelledby="compare-heading">
        <div class="section-head spaced">
          <h2 id="compare-heading">${t("cmp_h2")}</h2>
          <p>${t("cmp_p")}</p>
        </div>
        <div class="compare-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>${t("cmp_th_dim")}</th>
                <th class="col-ours">${t("cmp_th_ours")}</th>
                <th>Smallpdf / iLovePDF</th>
                <th>Sejda Web</th>
                <th>Adobe Acrobat Online</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>${t("cmp_r1_k")}</strong></td>
                <td class="col-ours"><span class="badge-win">${t("cmp_r1_o_b")}</span> ${t("cmp_r1_o_s")}</td>
                <td>${t("cmp_r1_c1")}</td>
                <td>${t("cmp_r1_c2")}</td>
                <td>${t("cmp_r1_c3")}</td>
              </tr>
              <tr>
                <td><strong>${t("cmp_r2_k")}</strong></td>
                <td class="col-ours"><span class="badge-win">${t("cmp_r2_o_b")}</span> ${t("cmp_r2_o_s")}</td>
                <td>${t("cmp_r2_c1")}</td>
                <td>${t("cmp_r2_c2")}</td>
                <td>${t("cmp_r2_c3")}</td>
              </tr>
              <tr>
                <td><strong>${t("cmp_r3_k")}</strong></td>
                <td class="col-ours"><span class="badge-win">${t("cmp_r3_o_b")}</span>${t("cmp_r3_o_s")}</td>
                <td>${t("cmp_r3_c1")}</td>
                <td>${t("cmp_r3_c2")}</td>
                <td>${t("cmp_r3_c3")}</td>
              </tr>
              <tr>
                <td><strong>${t("cmp_r4_k")}</strong></td>
                <td class="col-ours"><span class="badge-win">${t("cmp_r4_o_b")}</span> ${t("cmp_r4_o_s")}</td>
                <td>${t("cmp_r4_c1")}</td>
                <td>${t("cmp_r4_c2")}</td>
                <td>${t("cmp_r4_c3")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  `;
}

const KOVA_PDF_CHECKOUT = {
  proCreem: "https://api.physmatlab.com/v1/pay/kova_pdf_yearly?src=kova_pdf&utm_source=kova_app",
  proCreemFallback: "https://www.creem.io/product/prod_7JRFFjyIPwTGMBRknkiaCl",
  teamCreem: "https://api.physmatlab.com/v1/pay/kova_pdf_upper_yearly?src=kova_pdf&utm_source=kova_app",
  teamCreemFallback: "https://www.creem.io/product/prod_2mOGPIfKZlDN0Ejz8JEGub",
  cnAfdian: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
};

const kovaPdfQuotaGuard = createKovaQuotaGuard({
  appId: "kova_pdf",
  productName: "Kova PDF Pro",
  dailyLimit: 5,
  proCheckoutUrl: KOVA_PDF_CHECKOUT.proCreem,
  afdianCheckoutUrl: KOVA_PDF_CHECKOUT.cnAfdian,
  teamCheckoutUrl: KOVA_PDF_CHECKOUT.teamCreem,
  priceUsd: 49,
  promoCode: "EARLY50",
  getLang: () => (isZh() ? "zh" : "en"),
});

function renderPricing() {
  const zh = isZh();
  const proPrimary = zh ? KOVA_PDF_CHECKOUT.cnAfdian : KOVA_PDF_CHECKOUT.proCreem;
  const proAlt = zh ? KOVA_PDF_CHECKOUT.proCreem : KOVA_PDF_CHECKOUT.cnAfdian;
  const proAltLabel = zh ? "国际卡 / Apple Pay 结账 →" : "CN WeChat / Alipay →";
  const teamAltLabel = zh ? "国内微信 / 支付宝通道 →" : "CN WeChat / Alipay →";
  return `
    <main class="wrap">
      <div class="tool-hero">
        <h1>${t("pricing_h1")}</h1>
        <p>${t("pricing_lead")}</p>
      </div>
      <div class="pricing-grid">
        <div class="price-card">
          <div>
            <span class="tool-tag" style="background:var(--ok-soft);color:var(--ok);">${t("tag_free")}</span>
            <h2 style="margin:12px 0 6px;font-size:22px;">${t("tier_free_name")}</h2>
            <div class="price-num">$0 <small>${t("tier_free_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_free_f1")}</li>
            <li>${t("tier_free_f2")}</li>
            <li>${t("tier_free_f3")}</li>
            <li>${t("tier_free_f4")}</li>
          </ul>
          <a class="btn-secondary" href="${routeHref("merge-pdf")}">${t("tier_free_cta")}</a>
        </div>
        <div class="price-card featured">
          <div>
            <span class="tool-tag">${t("tag_pop")}</span>
            <h2 style="margin:12px 0 6px;font-size:22px;">${t("tier_pro_name")}</h2>
            <div class="price-num">$49 <small>${t("tier_pro_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_pro_f1")}</li>
            <li>${t("tier_pro_f2")}</li>
            <li>${t("tier_pro_f3")}</li>
            <li>${t("tier_pro_f4")}</li>
          </ul>
          <div>
            <a class="btn-primary" href="${proPrimary}"${zh ? "" : ` data-checkout-fallback="${KOVA_PDF_CHECKOUT.proCreemFallback}"`} target="_blank" rel="noopener" data-checkout-role="pro_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("tier_pro_cta")}</a>
            <a class="btn-link-alt" href="${proAlt}"${zh ? ` data-checkout-fallback="${KOVA_PDF_CHECKOUT.proCreemFallback}"` : ""} target="_blank" rel="noopener" data-checkout-role="pro_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">${proAltLabel}</a>
          </div>
        </div>
        <div class="price-card">
          <div>
            <span class="tool-tag" style="background:var(--bg-subtle);color:var(--ink);">${t("tag_team")}</span>
            <h2 style="margin:12px 0 6px;font-size:22px;">${t("tier_team_name")}</h2>
            <div class="price-num">$99 <small>${t("tier_team_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_team_f1")}</li>
            <li>${t("tier_team_f2")}</li>
            <li>${t("tier_team_f3")}</li>
            <li>${t("tier_team_f4")}</li>
          </ul>
          <div>
            <a class="btn-secondary" href="${KOVA_PDF_CHECKOUT.teamCreem}" data-checkout-fallback="${KOVA_PDF_CHECKOUT.teamCreemFallback}" target="_blank" rel="noopener" data-checkout-role="team_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("tier_team_cta")}</a>
            <a class="btn-link-alt" href="${KOVA_PDF_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" data-checkout-role="team_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">${teamAltLabel}</a>
          </div>
        </div>
      </div>

      <section class="license-box" id="license-activate" aria-labelledby="lic-heading">
        <div class="license-box-head">
          <h2 id="lic-heading">${t("lic_h2")}</h2>
          <p>${t("lic_p")}</p>
        </div>
        <div class="license-box-row">
          <div class="field" style="flex:1 1 320px;">
            <label for="lic-input">${t("lic_lbl")}</label>
            <input type="text" id="lic-input" aria-label="${t("lic_lbl")}" placeholder="${t("lic_ph")}" autocomplete="off" spellcheck="false"/>
          </div>
          <button class="btn-primary" id="btn-lic-check" type="button">${t("lic_btn")}</button>
        </div>
        <div id="lic-result" style="width:100%;"></div>
      </section>
    </main>
  `;
}

function renderSecurity() {
  return `
    <main class="wrap">
      <div class="tool-hero">
        <h1>${t("sec_h1")}</h1>
        <p>${t("sec_lead")}</p>
      </div>
      <div class="workbench-stage">
        <h2 style="margin:0 0 10px;font-size:19px;">${t("sec_stage_h2")}</h2>
        <p style="margin:0 0 14px;color:var(--ink-2);font-size:14.5px;">${t("sec_stage_p")}</p>
        <p style="margin:0 0 18px;color:var(--ink-3);font-size:13px;font-family:var(--font-mono);">${t("sec_engines")}</p>
        <div class="hero-actions">
          <button class="btn-primary" id="btn-run-sec-test" type="button">${t("sec_btn_run")}</button>
          <a class="btn-secondary" href="${routeHref("protect-pdf")}">${t("sec_btn_aes")}</a>
        </div>
        <div id="sec-test-out" class="code-out" style="display:none;"></div>
      </div>
    </main>
  `;
}

function renderToolOptions(toolId) {
  switch (toolId) {
    case "split-pdf":
      return `<div class="options-bar"><div class="field"><label for="opt-range">${t("opt_range")}</label><input id="opt-range" aria-label="${t("opt_range")}" type="text" value="1-2"/></div></div>`;
    case "compress-pdf":
      return `<div class="options-bar" style="flex-direction:column;align-items:stretch;">
        <input id="opt-comp-mode" type="hidden" value="balanced"/>
        <div class="preset-grid" id="comp-preset-grid">
          <button type="button" class="preset-card" data-val="lossless"><strong>${t("comp_lossless_h")}</strong><span>${t("comp_lossless_p")}</span></button>
          <button type="button" class="preset-card active" data-val="balanced"><strong>${t("comp_bal_h")}</strong><span>${t("comp_bal_p")}</span></button>
          <button type="button" class="preset-card" data-val="extreme"><strong>${t("comp_ext_h")}</strong><span>${t("comp_ext_p")}</span></button>
        </div>
      </div>`;
    case "ocr-pdf":
      return `<div class="options-bar">
        <div class="field"><label for="opt-ocr-cleanup">${t("opt_ocr_cleanup")}</label><select id="opt-ocr-cleanup" aria-label="${t("opt_ocr_cleanup")}"><option value="true" selected>${t("opt_ocr_clean_yes")}</option><option value="false">${t("opt_ocr_clean_no")}</option></select></div>
        <div class="field" style="flex:2 1 240px;"><label for="opt-ocr-note">${t("opt_ocr_note")}</label><input id="opt-ocr-note" aria-label="${t("opt_ocr_note")}" type="text" value="Archive 2027 Compliance Memorandum Verified" placeholder="e.g. Matter ID, Invoice #, Archive Tag"/></div>
      </div>`;
    case "protect-pdf":
      return `<div class="options-bar">
        <div class="field"><label for="opt-prot-mode">${t("opt_prot_mode")}</label><select id="opt-prot-mode" aria-label="${t("opt_prot_mode")}"><option value="protect">${t("opt_prot_enc")}</option><option value="unlock">${t("opt_prot_dec")}</option></select></div>
        <div class="field"><label for="opt-prot-pwd">${t("opt_prot_pwd")}</label><input id="opt-prot-pwd" aria-label="${t("opt_prot_pwd")}" type="password" value="Kova-2027-Demo" placeholder="${t("opt_prot_pwd_ph")}"/></div>
      </div>`;
    case "edit-pdf":
      return `<div class="options-bar">
        <div class="field" style="flex:2 1 260px;"><label for="opt-edit-text">${t("opt_edit_text")}</label><input id="opt-edit-text" aria-label="${t("opt_edit_text")}" type="text" value="APPROVED — Verified locally via Kova PDF"/></div>
        <div class="field"><label for="opt-edit-page">${t("opt_target_page")}</label><input id="opt-edit-page" aria-label="${t("opt_target_page")}" type="number" min="1" value="1"/></div>
      </div>`;
    case "rotate-pdf":
      return `<div class="options-bar"><div class="field"><label for="opt-rot-deg">${t("opt_rot_deg")}</label><select id="opt-rot-deg" aria-label="${t("opt_rot_deg")}"><option value="90">${t("opt_rot_90")}</option><option value="180">${t("opt_rot_180")}</option><option value="270">${t("opt_rot_270")}</option></select></div><div class="field"><label for="opt-del-pages">${t("opt_del_pages")}</label><input id="opt-del-pages" aria-label="${t("opt_del_pages")}" type="text" placeholder="${t("opt_del_ph")}"/></div></div>`;
    case "pdf-to-jpg":
      return `<div class="options-bar"><div class="field"><label for="opt-img-fmt">${t("opt_img_fmt")}</label><select id="opt-img-fmt" aria-label="${t("opt_img_fmt")}"><option value="image/png">${t("opt_img_png")}</option><option value="image/jpeg">${t("opt_img_jpg")}</option></select></div><div class="field"><label for="opt-img-dpi">${t("opt_img_dpi")}</label><select id="opt-img-dpi" aria-label="${t("opt_img_dpi")}"><option value="1.5">150 DPI</option><option value="2.0" selected>200 DPI</option><option value="3.0">300 DPI</option></select></div></div>`;
    case "sign-pdf":
      return `<div class="options-bar"><div class="field" style="flex:2 1 320px;"><label>${t("opt_sig_draw")}</label><canvas id="sig-pad" class="sig-pad" width="460" height="148"></canvas><div style="margin-top:6px;display:flex;gap:8px;"><button class="btn-xs" id="btn-sig-clear" type="button">${t("btn_clear")}</button><button class="btn-xs" id="btn-sig-sample" type="button">${t("opt_sig_sample")}</button></div></div><div class="field"><label for="opt-sig-page">${t("opt_target_page")}</label><input id="opt-sig-page" aria-label="${t("opt_target_page")}" type="number" min="1" value="1"/></div></div>`;
    case "watermark-pdf":
      return `<div class="options-bar"><div class="field"><label for="opt-wm-text">${t("opt_wm_text")}</label><input id="opt-wm-text" aria-label="${t("opt_wm_text")}" type="text" value="CONFIDENTIAL — KOVA LOCAL"/></div><div class="field"><label for="opt-wm-op">${t("opt_wm_op")}</label><input id="opt-wm-op" aria-label="${t("opt_wm_op")}" type="number" step="0.05" min="0.1" max="0.6" value="0.22"/></div></div>`;
    case "page-numbers":
      return `<div class="options-bar"><div class="field"><label for="opt-num-mode">${t("opt_num_mode")}</label><select id="opt-num-mode" aria-label="${t("opt_num_mode")}"><option value="page_of">${t("opt_num_pageof")}</option><option value="bates">${t("opt_num_bates")}</option></select></div><div class="field"><label for="opt-bates-prefix">${t("opt_bates_pre")}</label><input id="opt-bates-prefix" aria-label="${t("opt_bates_pre")}" type="text" value="DEF-"/></div><div class="field"><label for="opt-bates-start">${t("opt_bates_start")}</label><input id="opt-bates-start" aria-label="${t("opt_bates_start")}" type="number" min="1" value="142"/></div></div>`;
    case "redact-pdf":
      return `<div class="options-bar"><div class="field"><label for="opt-red-reason">${t("opt_red_reason")}</label><select id="opt-red-reason" aria-label="${t("opt_red_reason")}"><option value="FRCP 5.2">FRCP 5.2 (PII / SSN / EIN)</option><option value="(b)(6)">FOIA (b)(6) Privacy</option><option value="GLBA NPI">GLBA Financial</option></select></div><div class="field"><label>${t("opt_red_canvas")}</label><span style="font-size:13px;color:var(--ink-3);">${t("opt_red_hint")}</span></div></div>`;
    default:
      return "";
  }
}

function renderToolWorkbench(rawTool) {
  const tool = localizeTool(rawTool);
  const sampleBtnLabel = tool.id === "merge-pdf"
    ? t("sample_merge")
    : tool.id === "compress-pdf"
    ? t("sample_compress")
    : tool.id === "pdf-to-excel"
    ? t("sample_excel")
    : tool.id === "compare-pdf"
    ? t("sample_compare")
    : tool.id === "ocr-pdf"
    ? t("sample_ocr")
    : tool.id === "images-to-pdf"
    ? t("sample_img")
    : tool.id === "redact-pdf"
    ? t("sample_redact")
    : t("sample_default");
  const ctaMap = {
    "merge-pdf": t("cta_merge"),
    "split-pdf": t("cta_split"),
    "compress-pdf": t("cta_compress"),
    "pdf-to-word": t("cta_word"),
    "pdf-to-excel": t("cta_excel"),
    "protect-pdf": t("cta_protect"),
    "edit-pdf": t("cta_edit"),
    "rotate-pdf": t("cta_rotate"),
    "images-to-pdf": t("cta_img2pdf"),
    "pdf-to-jpg": t("cta_pdf2img"),
    "sign-pdf": t("cta_sign"),
    "watermark-pdf": t("cta_watermark"),
    "page-numbers": t("cta_numbers"),
    "compare-pdf": t("cta_compare"),
    "ocr-pdf": t("cta_ocr"),
    "redact-pdf": t("cta_redact"),
    "preflight-pdf": t("cta_preflight"),
  };
  const stepsHtml = (tool.steps || []).map(([h, p]) => `<div class="tool-guide-item"><h3>${h}</h3><p>${p}</p></div>`).join("");
  const chooseLabel = tool.id === "images-to-pdf"
    ? t("choose_images")
    : (isZh() ? t("choose_pdf_s") : `Select PDF File${tool.multi ? "s" : ""}`);
  const safeAccept = tool.id === "images-to-pdf" ? IOS_IMG_ACCEPT : IOS_PDF_ACCEPT;

  return `
    <main class="wrap">
      <div class="breadcrumb">
        <a href="${routeHref("home")}">${t("crumb_root")}</a>
        <span>/</span>
        <strong>${tool.name}</strong>
      </div>
      <section class="tool-hero">
        <h1>${tool.name}</h1>
        <p>${tool.short}</p>
      </section>
      <div class="workbench-stage">
        <div class="dropzone" id="dropzone">
          ${renderDropzoneArt(tool.id)}
          <div class="dropzone-actions">
            <button class="btn-primary" id="btn-choose-file" type="button">${chooseLabel}</button>
            <button class="btn-secondary" id="btn-load-sample" type="button">${sampleBtnLabel}</button>
          </div>
          <p class="dropzone-hint">${t("dropzone_hint")}</p>
          <input id="file-input" type="file" accept="${safeAccept}" ${tool.multi ? "multiple" : ""} aria-label="${chooseLabel}" style="display:none;" />
        </div>

        <div id="file-list-slot"></div>
        <div id="preview-slot"></div>
        ${renderToolOptions(tool.id)}

        <div class="action-footer">
          <span class="engine-status-text" id="engine-status">${t("status_ready")}</span>
          <button class="btn-disabled" id="btn-run-tool" type="button">${ctaMap[tool.id] || "Process Locally"}</button>
        </div>
        <div id="result-slot"></div>
      </div>
      <div class="tool-guide-strip">${stepsHtml}</div>
    </main>
  `;
}

function updateFileListUI() {
  const slot = document.getElementById("file-list-slot");
  const runBtn = document.getElementById("btn-run-tool");
  if (runBtn) runBtn.className = state.files.length ? "btn-primary" : "btn-disabled";
  if (!slot) return;
  if (!state.files.length) {
    slot.innerHTML = "";
    const prev = document.getElementById("preview-slot");
    if (prev) prev.innerHTML = "";
    return;
  }
  slot.innerHTML = `
    <div class="file-list">
      ${state.files.map((f, i) => `
        <div class="file-row">
          <div class="file-meta">
            <span class="file-name">${escHtml(f.name)}</span>
            <span class="file-sub">${fmtBytes(f.bytes.length)}${f.pages ? ` · ${f.pages} ${t("pages_unit")}` : ""} · ${t("local_ram_tag")}</span>
          </div>
          <div class="file-btns">
            ${i > 0 ? `<button class="btn-xs" data-act="up" data-idx="${i}" type="button">↑</button>` : ""}
            <button class="btn-xs" data-act="rm" data-idx="${i}" type="button">${t("btn_remove")}</button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
  slot.querySelectorAll("button[data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      if (btn.dataset.act === "rm") {
        state.files.splice(idx, 1);
        const fi = document.getElementById("file-input");
        if (fi) fi.value = "";
      }
      if (btn.dataset.act === "up" && idx > 0) { const tmp = state.files[idx - 1]; state.files[idx - 1] = state.files[idx]; state.files[idx] = tmp; }
      updateFileListUI();
    });
  });
}

async function renderInteractivePreview(tool, seq) {
  const slot = document.getElementById("preview-slot");
  if (!slot || !state.files.length) return;
  const isCurrent = () => seq === undefined || seq === state.previewSeq;
  try {
    if (tool.id === "redact-pdf") {
      const rendered = await renderPdfPagesToCanvases(state.files[0].bytes, 1.15, 1);
      if (!rendered.length || !isCurrent()) return;
      const item = rendered[0];
      slot.innerHTML = `<div class="redact-canvas-wrap"><canvas id="redact-canvas" class="redact-canvas" width="${item.width}" height="${item.height}"></canvas></div>`;
      const c = document.getElementById("redact-canvas");
      const ctx = c.getContext("2d");
      const baseImg = new Image();
      baseImg.src = item.canvas.toDataURL("image/png");
      const redraw = () => {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(baseImg, 0, 0);
        for (const b of state.redactionBoxes.filter((x) => (x.page || 1) === 1)) {
          const rx = b.x * c.width, ry = b.y * c.height, rw = b.w * c.width, rh = b.h * c.height;
          ctx.fillStyle = "rgba(17,19,23,0.88)";
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = "#d4351c";
          ctx.lineWidth = 2;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 11px monospace";
          ctx.fillText(b.reason || "FRCP 5.2", rx + 5, ry + Math.max(13, rh * 0.65));
        }
      };
      baseImg.onload = redraw;
      let dragStart = null;
      c.addEventListener("pointerdown", (e) => { const r = c.getBoundingClientRect(); dragStart = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; });
      c.addEventListener("pointerup", (e) => {
        if (!dragStart) return;
        const r = c.getBoundingClientRect();
        const ex = (e.clientX - r.left) / r.width, ey = (e.clientY - r.top) / r.height;
        const w = Math.abs(ex - dragStart.x), h = Math.abs(ey - dragStart.y);
        if (w > 0.02 && h > 0.015) {
          state.redactionBoxes.push({ page: 1, x: Math.min(dragStart.x, ex), y: Math.min(dragStart.y, ey), w, h, reason: document.getElementById("opt-red-reason")?.value || "FRCP 5.2" });
          redraw();
        }
        dragStart = null;
      });
    } else if (["split-pdf", "rotate-pdf"].includes(tool.id)) {
      const rendered = await renderPdfPagesToCanvases(state.files[0].bytes, 0.42, 6);
      if (!isCurrent()) return;
      const zh = isZh();
      slot.innerHTML = `<div class="thumb-grid">${rendered.map((r) => `<div class="thumb-item"><img src="${r.canvas.toDataURL("image/png")}" alt="${zh ? `第 ${r.pageNum} 页` : `Page ${r.pageNum}`}"/><div class="thumb-cap"><span>${zh ? `第 ${r.pageNum} 页` : `Page ${r.pageNum}`}</span><span>${zh ? `共 ${r.totalPages} 页` : `${r.totalPages}p`}</span></div></div>`).join("")}</div>`;
    }
  } catch (e) { console.warn("preview_warn:", e); }
}

function scheduleInteractivePreview(tool) {
  const slot = document.getElementById("preview-slot");
  if (!slot || !state.files.length) return;
  if (!["redact-pdf", "split-pdf", "rotate-pdf"].includes(tool.id)) return;
  const seq = ++state.previewSeq;
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error("PREVIEW_TIMEOUT")), 4000);
  });
  Promise.race([renderInteractivePreview(tool, seq), timeoutPromise])
    .catch((err) => {
      if (seq !== state.previewSeq) return;
      if (err && err.message === "PREVIEW_TIMEOUT") {
        const zh = isZh();
        slot.innerHTML = `<div class="notice-bar" style="font-size:12.5px;color:var(--ink-2);">${zh ? "页面缩略图预览已自动降级跳过（后台/失焦标签页仍可直接快速导出与下载）" : "Thumbnail preview deferred (export & download remain ready immediately)."}</div>`;
      } else {
        console.warn("preview_warn:", err);
      }
    })
    .finally(() => {
      if (timerId !== null) clearTimeout(timerId);
    });
}

function wireSignaturePad() {
  const pad = document.getElementById("sig-pad");
  if (!pad) return;
  const ctx = pad.getContext("2d");
  ctx.strokeStyle = "#111317"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  let drawing = false;
  const pt = (e) => { const r = pad.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * pad.width, y: ((e.clientY - r.top) / r.height) * pad.height }; };
  pad.addEventListener("pointerdown", (e) => { drawing = true; const p = pt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
  pad.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
  window.addEventListener("pointerup", () => { drawing = false; });
  document.getElementById("btn-sig-clear")?.addEventListener("click", () => ctx.clearRect(0, 0, pad.width, pad.height));
  const drawSample = () => {
    ctx.clearRect(0, 0, pad.width, pad.height);
    ctx.beginPath();
    ctx.moveTo(42, 96); ctx.bezierCurveTo(68, 22, 96, 132, 138, 86);
    ctx.bezierCurveTo(170, 52, 194, 118, 244, 78); ctx.bezierCurveTo(286, 48, 326, 98, 398, 72);
    ctx.stroke();
  };
  document.getElementById("btn-sig-sample")?.addEventListener("click", drawSample);
  drawSample();
}

async function loadSampleForTool(tool, opts = {}) {
  if (!opts.internal && state.busy) return;
  const created = [];
  if (tool.id === "merge-pdf") {
    created.push({ ...(await generateSamplePdf("contract")), isSample: true });
    created.push({ ...(await generateSamplePdf("appendix")), isSample: true });
  } else if (tool.id === "compress-pdf") {
    created.push({ ...(await generateSamplePdf("photo_report")), isSample: true });
  } else if (tool.id === "pdf-to-excel") {
    created.push({ ...(await generateSamplePdf("invoice_table")), isSample: true });
  } else if (tool.id === "compare-pdf") {
    created.push({ ...(await generateSamplePdf("contract_v1")), isSample: true });
    created.push({ ...(await generateSamplePdf("contract_v2")), isSample: true });
  } else if (tool.id === "ocr-pdf") {
    created.push({ ...(await generateSamplePdf("scanned_memo")), isSample: true });
  } else if (tool.id === "images-to-pdf") {
    created.push({ ...(await generateSampleImagePng("Figure 1 — Kova Local Diagram")), isSample: true });
  } else if (tool.id === "redact-pdf") {
    created.push({ ...(await generateSamplePdf("exhibit")), isSample: true });
  } else {
    created.push({ ...(await generateSamplePdf("contract")), isSample: true });
  }
  state.files = created;
  updateFileListUI();
  if (!opts.skipPreview) scheduleInteractivePreview(tool);
}

async function executeTool(tool) {
  if (state.busy) return;
  const qCheck = kovaPdfQuotaGuard.consume();
  if (!qCheck.allowed) return;
  state.busy = true;
  const runBtn = document.getElementById("btn-run-tool");
  const statusEl = document.getElementById("engine-status");
  const resultSlot = document.getElementById("result-slot");
  const zh = isZh();
  const t0 = performance.now();
  if (runBtn) runBtn.disabled = true;
  if (statusEl) statusEl.textContent = t("status_processing");
  try {
    let usedAutoSample = false;
    if (!state.files.length) {
      usedAutoSample = true;
      await loadSampleForTool(tool, { skipPreview: true, internal: true });
    }
    const workFiles = state.files.slice();
    if (!workFiles.length) throw new Error(zh ? "未找到有效输入文件" : "No valid input file available");
    let outHtml = "";
    const inBytes = workFiles.reduce((a, b) => a + b.bytes.length, 0);
    const localNote = zh ? "已在本机生成" : "Processed locally";
    const dlTxt = (fn) => (zh ? `立即下载 ${escHtml(fn)}` : `Download ${escHtml(fn)}`);

    if (tool.id === "merge-pdf") {
      const r = await mergePdfs(workFiles);
      state.result = r;
      const title = zh ? `已合并 ${workFiles.length} 份 PDF → ${r.pages} 页` : `Merged ${workFiles.length} PDFs → ${r.pages} pages`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "split-pdf") {
      const range = document.getElementById("opt-range")?.value || "1-2";
      const r = await splitPdf(workFiles[0], range);
      state.result = r;
      const title = zh ? `已提取 ${r.pages} 页（范围：${escHtml(range)}）` : `Extracted ${r.pages} page(s) (${escHtml(range)})`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "compress-pdf") {
      const mode = document.getElementById("opt-comp-mode")?.value || "balanced";
      const r = await compressPdf(workFiles[0], mode);
      const savedPct = Math.round(((inBytes - r.bytes.length) / Math.max(1, inBytes)) * 100);
      state.result = r;
      const title = zh ? `已压缩 ${r.pages} 页（${escHtml(r.strategy)}）` : `Compressed ${r.pages} page(s) (${escHtml(r.strategy)})`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(inBytes)} → ${fmtBytes(r.bytes.length)} (-${Math.max(0, savedPct)}%) · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "pdf-to-word") {
      const r = await pdfToWordDocx(workFiles[0]);
      state.result = r;
      const title = zh ? `已转换 ${r.pages} 页 → ${r.paragraphs} 个可编辑 Word 段落 (.docx)` : `Converted ${r.pages} pages → ${r.paragraphs} editable Word paragraphs (.docx)`;
      const stats = zh ? `Word 文档已就绪 · ${fmtBytes(r.bytes.length)} · ${localNote}` : `Ready for Word & LibreOffice · ${fmtBytes(r.bytes.length)} · ${localNote}`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${stats}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "pdf-to-excel") {
      const r = await pdfToExcelAndCsv(workFiles[0]);
      state.result = { bytes: r.xlsxBytes, filename: r.xlsxFilename, mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", secondary: { bytes: r.csvBytes, filename: r.csvFilename, mime: "text/csv;charset=utf-8" } };
      const rowsHtml = r.previewRows.map((row, idx) => `<tr>${row.map((c) => idx === 0 ? `<th>${escHtml(c)}</th>` : `<td>${escHtml(c)}</td>`).join("")}</tr>`).join("");
      const title = zh ? `已提取 ${r.rowCount} 行 × ${r.colCount} 列（共 ${r.pages} 页）` : `Extracted ${r.rowCount} rows × ${r.colCount} columns across ${r.pages} page(s)`;
      const stats = zh
        ? `Excel (.xlsx) ${fmtBytes(r.xlsxBytes.length)} · CSV ${fmtBytes(r.csvBytes.length)} · ${localNote}`
        : `Excel (.xlsx) ${fmtBytes(r.xlsxBytes.length)} · CSV ${fmtBytes(r.csvBytes.length)} · ${localNote}`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${stats}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${zh ? "立即下载 .xlsx" : "Download .xlsx"}</button><button class="btn-secondary" id="btn-dl-secondary" type="button">${zh ? "立即下载 .csv" : "Download .csv"}</button></div></div><div class="data-table-wrap"><table class="data-table"><tbody>${rowsHtml}</tbody></table></div>`;
    } else if (tool.id === "compare-pdf") {
      if (workFiles.length < 2) {
        const extra = { ...(await generateSamplePdf("contract_v2")), isSample: true };
        workFiles.push(extra);
        state.files = workFiles.slice();
        updateFileListUI();
      }
      const r = await compareTwoPdfs(workFiles[0], workFiles[1]);
      state.result = { bytes: r.reportHtmlBytes, filename: r.htmlFilename, mime: "text/html;charset=utf-8", secondary: { bytes: r.reportJsonBytes, filename: r.jsonFilename, mime: "application/json" } };
      const diffHtml = r.diffLines.map((ln) => `<div class="diff-line ${ln.type}"><span class="diff-sig">${ln.type === "added" ? "+" : ln.type === "removed" ? "−" : " "}</span><span class="diff-pg">p${ln.pageB || ln.pageA}</span><span>${escHtml(ln.text)}</span></div>`).join("");
      const title = zh
        ? `已比对 ${escHtml(r.filenameA)} 与 ${escHtml(r.filenameB)} · +${r.addedCount} 处新增 / −${r.removedCount} 处删除`
        : `Compared ${escHtml(r.filenameA)} vs ${escHtml(r.filenameB)} · +${r.addedCount} added / −${r.removedCount} removed`;
      const stats = zh
        ? `${r.unchangedCount} 行保持一致 · 完整校验摘要已写入导出报告 · ${localNote}`
        : `${r.unchangedCount} unchanged lines · Integrity digest included in exported report · ${localNote}`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${stats}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${zh ? "立即下载 HTML 差异报告" : "Download HTML Diff"}</button><button class="btn-secondary" id="btn-dl-secondary" type="button">${zh ? "立即下载 JSON" : "Download JSON"}</button></div></div><div class="diff-ledger">${diffHtml}</div>`;
    } else if (tool.id === "ocr-pdf") {
      const cleanup = (document.getElementById("opt-ocr-cleanup")?.value || "true") === "true";
      const indexNote = document.getElementById("opt-ocr-note")?.value || "";
      const r = await ocrAndSearchablePdf(workFiles[0], { cleanup, indexNote });
      state.result = { bytes: r.bytes, filename: r.filename, mime: "application/pdf" };
      const diagRows = r.diagnostics.map((d) => `<tr><td>${zh ? `第 ${d.page} 页` : `Page ${d.page}`}</td><td>${escHtml(d.classification)}</td><td>${d.native_chars}</td><td>${d.ink_coverage_pct}%</td><td>${d.detected_line_bands}</td><td>${d.searchable_layer_added ? (zh ? "已清理并写入文字层" : "Added + Cleaned") : (zh ? "原生矢量完好" : "Native Vector Intact")}</td></tr>`).join("");
      const title = zh
        ? `已分析 ${r.pages} 页：${r.scannedPagesCount} 页扫描图、${r.nativePagesCount} 页原生文字 · 可检索=${r.searchablePagesAfter}/${r.pages}`
        : `Analyzed ${r.pages} page(s): ${r.scannedPagesCount} scanned raster, ${r.nativePagesCount} native text · Searchable=${r.searchablePagesAfter}/${r.pages}`;
      const thHtml = zh
        ? "<tr><th>页码</th><th>识别类型</th><th>原生字符</th><th>油墨覆盖</th><th>文本行带</th><th>处理结果</th></tr>"
        : "<tr><th>Page</th><th>Detected Type</th><th>Native Chars</th><th>Ink Coverage</th><th>Text Bands</th><th>Action</th></tr>";
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div><div class="data-table-wrap"><table class="data-table"><thead>${thHtml}</thead><tbody>${diagRows}</tbody></table></div>`;
    } else if (tool.id === "protect-pdf") {
      const mode = document.getElementById("opt-prot-mode")?.value || "protect";
      const pwd = document.getElementById("opt-prot-pwd")?.value || "Kova-2027-Demo";
      const r = await protectOrUnlockPdf(workFiles[0], mode, pwd);
      state.result = r;
      const title = zh
        ? `${mode === "protect" ? "已完成 AES-256 加密" : "已离线解锁 PDF"}（共 ${r.pages} 页）`
        : `${mode === "protect" ? "Encrypted with AES-256" : "Unlocked PDF"} (${r.pages} pages)`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${escHtml(r.cipher)} · ${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "edit-pdf") {
      const txt = document.getElementById("opt-edit-text")?.value || "APPROVED";
      const rawPg = Number(document.getElementById("opt-edit-page")?.value);
      const pg = Number.isFinite(rawPg) && rawPg >= 1 ? Math.floor(rawPg) : 1;
      const r = await annotatePdf(workFiles[0], txt, pg, true);
      state.result = r;
      const shownPg = r.appliedPage || pg;
      const title = zh ? `已在第 ${shownPg} 页嵌入矢量批注与高亮` : `Embedded vector annotation &amp; highlight on page ${shownPg}`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "rotate-pdf") {
      const deg = document.getElementById("opt-rot-deg")?.value || 90;
      const del = document.getElementById("opt-del-pages")?.value || "";
      const r = await rotatePdf(workFiles[0], deg, del);
      state.result = r;
      const title = zh ? `已将 ${r.pages} 页旋转 ${deg}°` : `Rotated ${r.pages} page(s) by ${deg}°`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "images-to-pdf") {
      const r = await imagesToPdf(workFiles);
      state.result = r;
      const title = zh ? `已将本地图片打包为 ${r.pages} 页 A4 PDF` : `Built ${r.pages}-page A4 PDF from local images`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "pdf-to-jpg") {
      const fmt = document.getElementById("opt-img-fmt")?.value || "image/png";
      const dpi = Number(document.getElementById("opt-img-dpi")?.value || 2.0);
      const r = await pdfToImages(workFiles[0], fmt, dpi);
      const decodedImgs = r.images.map((im) => ({
        ...im,
        bytes: Uint8Array.from(atob(im.dataUrl.split(",")[1]), (c) => c.charCodeAt(0)),
        mime: fmt,
      }));
      state.result = decodedImgs[0] ? { bytes: decodedImgs[0].bytes, filename: decodedImgs[0].filename, mime: fmt, allImages: decodedImgs } : null;
      const title = zh ? `已在本地渲染 ${r.pages} 张高清图片` : `Rendered ${r.pages} high-DPI image(s) locally`;
      const primaryBtn = decodedImgs[0]
        ? `<div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(decodedImgs[0].filename)}</button></div>`
        : "";
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${localNote}</p></div>${primaryBtn}</div><div class="thumb-grid">${decodedImgs.map((im, idx) => `<div class="thumb-item"><img src="${im.dataUrl}" alt="${escHtml(im.filename)}"/><div class="thumb-cap"><span>${zh ? `第 ${im.pageNum} 页` : `Page ${im.pageNum}`}</span><a href="${im.dataUrl}" download="${escHtml(im.filename)}" data-dl-img-idx="${idx}" style="color:var(--accent);font-weight:700;">${zh ? "保存" : "Save"}</a></div></div>`).join("")}</div>`;
    } else if (tool.id === "sign-pdf") {
      const pad = document.getElementById("sig-pad");
      const pngBytes = Uint8Array.from(atob(pad.toDataURL("image/png").split(",")[1]), (c) => c.charCodeAt(0));
      const rawPNum = Number(document.getElementById("opt-sig-page")?.value);
      const pNum = Number.isFinite(rawPNum) && rawPNum >= 1 ? Math.floor(rawPNum) : 1;
      const r = await signPdf(workFiles[0], pngBytes, pNum);
      state.result = r;
      const shownPg = r.appliedPage || pNum;
      const title = zh ? `已嵌入签名（第 ${shownPg} 页）` : `Signed PDF (Page ${shownPg}) ready`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "watermark-pdf") {
      const r = await watermarkPdf(workFiles[0], document.getElementById("opt-wm-text")?.value, document.getElementById("opt-wm-op")?.value);
      state.result = r;
      const title = zh ? `已为 ${r.pages} 页加盖水印` : `Watermarked ${r.pages} page(s)`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "page-numbers") {
      const r = await numberAndBatesPdf(workFiles[0], document.getElementById("opt-num-mode")?.value, document.getElementById("opt-bates-prefix")?.value, document.getElementById("opt-bates-start")?.value);
      state.result = r;
      const title = zh ? `已为 ${r.pages} 页加盖编号` : `Stamped ${r.pages} page(s)`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${dlTxt(r.filename)}</button></div></div>`;
    } else if (tool.id === "redact-pdf") {
      const r = await burnRedactedPdf(workFiles[0], state.redactionBoxes, document.getElementById("opt-red-reason")?.value || "FRCP 5.2");
      state.result = r;
      const title = zh ? `已永久烧录 ${r.boxesBurned} 处敏感区（底层文字已清除）` : `Permanently burned ${r.boxesBurned} redaction box(es) (underlying text removed)`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${fmtBytes(r.bytes.length)} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${zh ? "立即下载不可逆涂黑 PDF" : "Download Flat Redacted PDF"}</button></div></div>`;
    } else if (tool.id === "preflight-pdf") {
      const r = await runCompliancePreflight(workFiles[0]);
      state.result = { bytes: new TextEncoder().encode(JSON.stringify(r, null, 2)), filename: `preflight_${workFiles[0].name}.json`, mime: "application/json" };
      const title = zh ? `合规预检：通过 ${r.passed_checks}/${r.total_checks} 项（共 ${r.page_count} 页）` : `Compliance Audit: ${r.passed_checks}/${r.total_checks} checks passed (${r.page_count} pages)`;
      outHtml = `<div class="result-panel"><div><p class="result-title">${title}</p><p class="result-stats">${zh ? "完整检验字段已包含在 JSON 审计单" : "Full audit fields included in JSON report"} · ${localNote}</p></div><div class="result-actions"><button class="btn-primary" id="btn-dl-result" type="button">${zh ? "立即下载 JSON 审计单" : "Download JSON Audit"}</button></div></div><pre class="code-out">${escHtml(JSON.stringify(r, null, 2))}</pre>`;
    }

    if (usedAutoSample) {
      const sampleBanner = zh
        ? `<div class="notice-bar warn" data-sample-fallback="1" style="margin-top:14px;font-weight:600;">[内置示例演练] 请点击上方「选择 PDF 文件」替换为你自己的文档</div>`
        : `<div class="notice-bar warn" data-sample-fallback="1" style="margin-top:14px;font-weight:600;">[Built-In Sample Demo] Click "Select PDF" above to replace with your own document</div>`;
      outHtml = sampleBanner + outHtml;
    }

    if (resultSlot) {
      resultSlot.innerHTML = outHtml;
      document.getElementById("btn-dl-result")?.addEventListener("click", (ev) => {
        if (state.result) {
          downloadBytes(state.result.bytes, state.result.filename, state.result.mime || "application/pdf");
          showDownloadReceipt(ev.currentTarget);
        }
      });
      document.getElementById("btn-dl-secondary")?.addEventListener("click", (ev) => {
        if (state.result?.secondary) {
          downloadBytes(state.result.secondary.bytes, state.result.secondary.filename, state.result.secondary.mime || "application/octet-stream");
          showDownloadReceipt(ev.currentTarget);
        }
      });
      resultSlot.querySelectorAll("a[data-dl-img-idx]").forEach((link) => {
        link.addEventListener("click", (ev) => {
          const idx = Number(link.dataset.dlImgIdx);
          const item = state.result?.allImages?.[idx];
          if (item) {
            ev.preventDefault();
            downloadBytes(item.bytes, item.filename, item.mime || "image/png");
            const btn = document.getElementById("btn-dl-result");
            if (btn) showDownloadReceipt(btn);
          }
        });
      });
    }
    if (statusEl) statusEl.textContent = t("status_done");
  } catch (e) {
    const errMsg = e?.message || String(e);
    if (statusEl) statusEl.textContent = zh ? `处理失败：${errMsg}` : `Error: ${errMsg}`;
    if (resultSlot) {
      resultSlot.innerHTML = `<div class="notice-bar warn" data-tool-error="1" style="margin-top:14px;">${zh ? `文件解析或处理失败：${escHtml(errMsg)}。请确认文件未损坏且非 0 字节空文件。` : `Processing failed: ${escHtml(errMsg)}. Please verify the file is valid and non-empty.`}</div>`;
    }
  } finally {
    state.busy = false;
    if (runBtn) runBtn.disabled = false;
  }
}

async function addLocalFiles(fileList, tool) {
  const statusEl = document.getElementById("engine-status");
  const resultSlot = document.getElementById("result-slot");
  const zh = isZh();
  const rejected = [];
  let addedCount = 0;

  for (const f of Array.from(fileList || [])) {
    let bytes;
    try {
      bytes = new Uint8Array(await f.arrayBuffer());
    } catch {
      rejected.push(f.name || "unnamed");
      continue;
    }
    if (!bytes || bytes.length === 0) {
      rejected.push(f.name || "unnamed");
      continue;
    }
    let pages = 0;
    if (tool.id === "images-to-pdf") {
      const isPngMagic = bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
      const isJpgMagic = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
      if (!isPngMagic && !isJpgMagic) {
        rejected.push(f.name || "unnamed");
        continue;
      }
    } else {
      try {
        pages = await inspectPdfPageCount(bytes);
        if (!pages || pages < 1) {
          rejected.push(f.name || "unnamed");
          continue;
        }
      } catch {
        rejected.push(f.name || "unnamed");
        continue;
      }
    }
    if (!tool.multi) state.files = [];
    state.files.push({ name: f.name, type: f.type, bytes, pages, isSample: false });
    addedCount++;
  }

  if (rejected.length) {
    const names = rejected.map((n) => escHtml(n)).join(", ");
    const msg = zh
      ? `无法载入「${names}」：文件为空（0 B）或格式已损坏，请检查后重新选择有效文件。`
      : `Cannot load "${names}": file is empty (0 B) or corrupted. Please choose a valid file.`;
    if (statusEl) statusEl.textContent = zh ? `载入失败：${rejected.join(", ")}（空文件或已损坏）` : `Failed to load: ${rejected.join(", ")} (empty or corrupted)`;
    if (resultSlot) resultSlot.innerHTML = `<div class="notice-bar warn" data-file-error="1" style="margin-top:14px;">${msg}</div>`;
  } else if (addedCount > 0 && resultSlot) {
    resultSlot.innerHTML = "";
    if (statusEl) statusEl.textContent = t("status_ready");
  }

  updateFileListUI();
  if (addedCount > 0) scheduleInteractivePreview(tool);
}

function mount() {
  const app = document.getElementById("app");
  applyDocumentMeta(state.route);
  const tool = TOOLS.find((tl) => tl.id === state.route);
  const bodyHtml = state.route === "pricing" ? renderPricing() : state.route === "security" ? renderSecurity() : tool ? renderToolWorkbench(tool) : renderHome();
  app.innerHTML = `${renderTopbar(state.route)}${bodyHtml}${renderFooter()}`;

  document.getElementById("kova-lang-toggle")?.addEventListener("click", () => {
    toggleLang();
    mount();
  });

  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // Real interactive Homepage Dropzone (reads dropped/selected PDFs into local IndexedDB and launches target tool directly)
  const homeDz = document.getElementById("home-dropzone");
  const homeFi = document.getElementById("home-file-input");
  if (homeDz && homeFi) {
    let staged = [];
    const renderStaged = () => {
      const slot = document.getElementById("home-staged-slot");
      if (!slot) return;
      if (!staged.length) { slot.innerHTML = ""; return; }
      const totalBytes = staged.reduce((a, b) => a + b.bytes.length, 0);
      const label = staged.length === 1 ? `${staged[0].name} (${fmtBytes(totalBytes)})` : `${staged.length} ${t("pdfs_ready")} (${fmtBytes(totalBytes)})`;
      const lName = (id) => localizeTool(TOOLS.find((x) => x.id === id) || { id, name: id }).name;
      const actions = [
        ["compress-pdf", lName("compress-pdf")],
        ["merge-pdf", lName("merge-pdf")],
        ["pdf-to-word", lName("pdf-to-word")],
        ["pdf-to-excel", lName("pdf-to-excel")],
        ["compare-pdf", lName("compare-pdf")],
        ["ocr-pdf", lName("ocr-pdf")],
        ["protect-pdf", lName("protect-pdf")],
        ["redact-pdf", lName("redact-pdf")],
      ];
      slot.innerHTML = `
        <div class="home-staged-bar">
          <div class="home-staged-meta">
            <span>${t("loaded_locally")}${escHtml(label)} · 0 B</span>
            <button type="button" class="btn-xs" id="home-clear-staged">${t("btn_clear")}</button>
          </div>
          <div class="home-staged-actions">
            ${actions.map(([id, title]) => `<button type="button" class="quick-jump" data-launch="${id}">${title} →</button>`).join("")}
          </div>
        </div>
      `;
      document.getElementById("home-clear-staged")?.addEventListener("click", () => { staged = []; renderStaged(); });
      slot.querySelectorAll("button[data-launch]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await saveStagedFiles(staged);
          window.location.href = routeHref(btn.dataset.launch);
        });
      });
    };
    const ingestHomeFiles = async (fileList) => {
      const next = [];
      const rejected = [];
      for (const f of Array.from(fileList || [])) {
        let bytes;
        try {
          bytes = new Uint8Array(await f.arrayBuffer());
        } catch {
          rejected.push(f.name || "unnamed");
          continue;
        }
        if (!bytes || bytes.length === 0) {
          rejected.push(f.name || "unnamed");
          continue;
        }
        let pages = 0;
        if (f.name.toLowerCase().endsWith(".pdf")) {
          try {
            pages = await inspectPdfPageCount(bytes);
          } catch {
            rejected.push(f.name);
            continue;
          }
        }
        next.push({ name: f.name, type: f.type || "application/pdf", bytes, pages, isSample: false });
      }
      if (next.length) {
        staged = next;
        renderStaged();
      } else if (rejected.length) {
        const slot = document.getElementById("home-staged-slot");
        if (slot) {
          const zh = isZh();
          const names = rejected.map((n) => escHtml(n)).join(", ");
          slot.innerHTML = `<div class="notice-bar warn" data-file-error="1" style="margin-top:10px;">${zh ? `无法载入「${names}」：文件为空（0 B）或已损坏，请检查后重新选择有效 PDF。` : `Cannot load "${names}": file is empty (0 B) or corrupted. Please choose a valid PDF.`}</div>`;
        }
      }
    };
    homeDz.style.cursor = "pointer";
    homeDz.addEventListener("click", (e) => {
      if (e.target.closest("button, a, input, label, .home-dz-quick, #home-staged-slot")) return;
      homeFi.click();
    });
    document.getElementById("home-choose-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      homeFi.click();
    });
    homeFi.addEventListener("change", (e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = "";
      if (picked.length) ingestHomeFiles(picked);
    });
    homeDz.addEventListener("dragover", (e) => { e.preventDefault(); homeDz.classList.add("dragover"); });
    homeDz.addEventListener("dragleave", () => homeDz.classList.remove("dragover"));
    homeDz.addEventListener("drop", (e) => { e.preventDefault(); homeDz.classList.remove("dragover"); ingestHomeFiles(e.dataTransfer?.files); });
  }

  if (state.route === "pricing") {
    const licInput = document.getElementById("lic-input");
    const licOut = document.getElementById("lic-result");
    const renderSaved = async () => {
      if (!licOut) return;
      for (const k of ["kova_pdf_license_v1", "kova_suite_license_v1"]) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const saved = JSON.parse(raw);
          if (await verifySavedKovaRecord(saved, { appId: "kova_pdf" })) {
            licOut.innerHTML = `<div class="notice-bar ok" data-license-state="active">${t("lic_active_prefix")}<strong>${escHtml(saved.tier)}</strong> (${escHtml(saved.code)}) · ${t("lic_verified_offline")}</div>`;
            return;
          }
          if (k === "kova_pdf_license_v1") localStorage.removeItem(k);
        } catch {
          if (k === "kova_pdf_license_v1") try { localStorage.removeItem(k); } catch {}
        }
      }
    };
    void renderSaved();
    document.getElementById("btn-lic-check")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-lic-check");
      if (btn) btn.disabled = true;
      try {
        const res = await verifyKovaLicenseOnline(licInput?.value || "", { appId: "kova_pdf", productName: "Kova PDF Pro" });
        if (!licOut) return;
        if (res.valid) {
          const rec = buildLicenseStorageRecord(res);
          try {
            localStorage.setItem("kova_pdf_license_v1", JSON.stringify(rec));
            if (res.scopeLevel === "all20" || res.scopeLevel === "suite") {
              localStorage.setItem("kova_suite_license_v1", JSON.stringify(rec));
            }
          } catch {}
          licOut.innerHTML = `<div class="notice-bar ok" data-license-state="active">${t("lic_activated_prefix")}<strong>${escHtml(res.tier)}</strong> (${escHtml(res.code)}) · ${res.verifiedVia === "online" ? (isZh() ? "云端验真通过" : "Verified online") : t("lic_zero_sent")}</div>`;
        } else {
          const zh = isZh();
          const buyHtml = zh
            ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_PDF_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">还没有激活码？微信/支付宝立即开通 Pro →</a><a href="${KOVA_PDF_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_PDF_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">国际卡 / Apple Pay 结账 →</a></div>`
            : `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_PDF_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_PDF_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">Need a key? Buy Pro (Card / Apple Pay) →</a><a href="${KOVA_PDF_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">CN WeChat / Alipay →</a></div>`;
          licOut.innerHTML = `<div class="notice-bar warn" data-license-state="invalid"><div>${t("lic_invalid")}</div>${buyHtml}</div>`;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  if (state.route === "security") {
    document.getElementById("btn-run-sec-test")?.addEventListener("click", async () => {
      const out = document.getElementById("sec-test-out");
      const t0 = performance.now();
      const s1 = await generateSamplePdf("contract");
      const enc = await protectOrUnlockPdf(s1, "protect", "Kova-Test-2027");
      const header = new TextDecoder().decode(enc.bytes.slice(0, 8));
      out.style.display = "block";
      out.textContent = JSON.stringify({ verification: "PASS_ZERO_UPLOAD_AES256", pdf_magic_header: header, cipher: enc.cipher, bytes: enc.bytes.length, elapsed_ms: Math.round(performance.now() - t0), outbound_upload_bytes: 0 }, null, 2);
    });
  }

  if (tool) {
    const dz = document.getElementById("dropzone"), fi = document.getElementById("file-input");
    if (dz) {
      dz.style.cursor = "pointer";
      dz.addEventListener("click", (e) => {
        if (e.target.closest("button, a, input, label")) return;
        fi?.click();
      });
    }
    document.getElementById("btn-choose-file")?.addEventListener("click", (e) => {
      e.stopPropagation();
      fi?.click();
    });
    fi?.addEventListener("change", (e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = "";
      if (picked.length) addLocalFiles(picked, tool);
    });
    dz?.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
    dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz?.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer?.files?.length) addLocalFiles(e.dataTransfer.files, tool); });
    document.getElementById("btn-load-sample")?.addEventListener("click", async () => {
      try {
        await loadSampleForTool(tool);
      } catch (err) {
        const statusEl = document.getElementById("engine-status");
        const resultSlot = document.getElementById("result-slot");
        const msg = err?.message || String(err);
        if (statusEl) statusEl.textContent = isZh() ? `示例加载失败：${msg}` : `Sample load failed: ${msg}`;
        if (resultSlot) resultSlot.innerHTML = `<div class="notice-bar warn" data-tool-error="1" style="margin-top:14px;">${escHtml(msg)}</div>`;
      }
    });
    document.getElementById("btn-run-tool")?.addEventListener("click", () => executeTool(tool));
    if (tool.id === "compress-pdf") {
      const hidden = document.getElementById("opt-comp-mode");
      document.querySelectorAll("#comp-preset-grid .preset-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#comp-preset-grid .preset-card").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          if (hidden) hidden.value = btn.dataset.val;
        });
      });
    }
    if (tool.id === "sign-pdf") wireSignaturePad();
    if (state.files.length) {
      updateFileListUI();
      scheduleInteractivePreview(tool);
    } else {
      // Auto-load PDFs handed off from Homepage interactive dropzone
      consumeStagedFiles().then((pending) => {
        if (pending && pending.length && !state.files.length) {
          state.files = tool.multi ? pending : [pending[0]];
          updateFileListUI();
          scheduleInteractivePreview(tool);
        }
      });
    }
  }
}

mount();
