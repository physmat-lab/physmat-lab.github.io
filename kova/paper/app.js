import {
  VENUE_SPECS,
  SAMPLE_BIBTEX,
  SAMPLE_LATEX,
  generateSamplePaperPdf,
  generateSampleFigurePng,
  generateSampleArxivBundle,
  runVenuePreflight,
  auditBibtex,
  runBlindAnonymize,
  lintLatex,
  analyzeFigureAndColorblind,
  getChecklistForVenue,
  buildSubmissionManifest,
  runArxivTarballPreflight,
  sha256Hex,
  getPdfJs,
  templateGallery,
  EQUATION_PRESETS,
  EQUATION_SYMBOLS,
  renderMathExpressionHtml,
  buildBooktabsTableLatex,
  compileTexToPdf,
  typstCompiler,
  computeTrackChangesDiff,
  buildLatexdiffTex,
  versionHistoryTimeline,
} from "./paper_engine.js?v=38dd101d";

import { t, isZh, toggleLang, applyDocumentMeta, localizeTool, renderLangSwitchHtml } from "./i18n.js?v=8318c641";
import {
  verifyKovaLicenseOnline,
  verifySavedKovaRecord,
  buildLicenseStorageRecord,
  createKovaQuotaGuard,
} from "../_shared/kova_runtime_core.js";

const BASE = document.documentElement.dataset.base || ".";
const ROUTE = document.documentElement.dataset.route || "home";
const IOS_PDF_ACCEPT = "application/pdf,.pdf,*/*";
const IOS_BIB_ACCEPT = ".bib,.txt,text/plain,application/octet-stream,*/*";
const IOS_TEX_ACCEPT = ".tex,.txt,text/plain,application/x-tex,application/octet-stream,*/*";
const IOS_STUDIO_ACCEPT = ".tex,.typ,.txt,text/plain,application/x-tex,application/octet-stream,*/*";
const IOS_ARXIV_ACCEPT = ".tex,.bib,.bbl,.sty,.cls,.png,.jpg,.jpeg,.pdf,.eps,.txt,text/plain,application/x-tex,application/pdf,image/*,application/octet-stream,*/*";
const IOS_IMG_ACCEPT = "image/png,image/jpeg,.png,.jpg,.jpeg,image/*";

const BRAND_MARK_SVG = `<svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" fill="#14171c"/><rect x="24" y="8" width="32" height="12" fill="#14171c"/><rect x="8" y="24" width="12" height="20" fill="#14171c"/><rect x="8" y="48" width="12" height="8" fill="#14171c"/><rect x="24" y="48" width="16" height="8" fill="#14171c"/><rect x="44" y="24" width="12" height="12" fill="#14171c"/><path d="M24 25 C40 25 53 36.5 53 56 H42 C42 42.5 34.5 35.5 24 35.5 Z" fill="#1a4d3e"/></svg>`;

const TOOLS = [
  {
    id: "venue-preflight",
    num: "01",
    name: "Venue Format Preflight",
    short: "Measure US Letter vs A4 geometry, NeurIPS 1.50 in margins, page caps, and Type-3 bitmap fonts.",
    desc: "Verify US Letter vs A4, NeurIPS 1.5 in margins, IEEE two-column rules, page limits, and Type-3 bitmap font risks.",
    spec: "US Letter · 1.5 in",
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="20" y="5" width="44" height="44" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.5"/><rect x="29" y="12" width="26" height="30" rx="1" fill="#ebf3ef" stroke="#1a4d3e" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M8 27h12M64 27h12" stroke="#1a4d3e" stroke-width="1.8" stroke-linecap="round"/><path d="M10 23v8M74 23v8" stroke="#1a4d3e" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    steps: [
      "Choose your target venue rule set (NeurIPS 1.5 in margins, IEEE 0.75 in two-column, ACM, or Nature).",
      "Drop your compiled PDF or load the built-in multi-page NeurIPS violation specimen locally.",
      "Review measured page geometry, font embedding risks, and export the structured JSON preflight receipt.",
    ],
  },
  {
    id: "bibtex-audit",
    num: "02",
    name: "BibTeX & DOI Auditor",
    short: "Deduplicate citation keys, canonicalize DOIs, brace acronyms, and export a unified .diff patch.",
    desc: "Deterministic brace-aware parser catches duplicate keys, missing years or venues, legacy dx.doi.org links, unclosed braces, and unprotected acronyms, with one-click .diff patch export.",
    spec: "BibTeX · .diff patch",
    dropArt: `<svg class="dropzone-art" width="86" height="54" viewBox="0 0 86 54" fill="none" aria-hidden="true"><rect x="6" y="8" width="32" height="38" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.5"/><text x="22" y="31" text-anchor="middle" fill="#1a4d3e" font-family="ui-monospace,monospace" font-size="11" font-weight="700">.BIB</text><path d="M42 27h10m0 0-3-3m3 3-3 3" stroke="#161816" stroke-width="1.8" stroke-linecap="round"/><rect x="56" y="8" width="24" height="38" rx="2" fill="#ebf3ef" stroke="#1a4d3e" stroke-width="1.5"/><path d="m63 27 3.5 3.5L73 23" stroke="#1a4d3e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Paste raw BibTeX entries, upload a .bib file, or click Load Sample to inspect real citation pitfalls.",
      "Audit every entry for duplicate keys, unclosed braces, missing year/venue/DOI, and unprotected proper nouns.",
      "Download either the cleaned .bib file or the deterministic unified .diff patch for git apply.",
    ],
  },
  {
    id: "arxiv-pack",
    num: "03",
    name: "arXiv Tarball & IEEE eXpress Preflight",
    short: "Verify \\pdfoutput=1, 50 MB cap, relative paths, figure assets, and build a POSIX ustar .tar archive.",
    desc: "Inspect multi-file LaTeX bundles against arXiv and IEEE eXpress submission rules, strip build junk, auto-prepend \\pdfoutput=1, and export a verified POSIX ustar .tar archive.",
    spec: "POSIX ustar .tar",
    dropArt: `<svg class="dropzone-art" width="88" height="54" viewBox="0 0 88 54" fill="none" aria-hidden="true"><rect x="8" y="8" width="30" height="38" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.5"/><text x="23" y="31" text-anchor="middle" fill="#161816" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">.TEX</text><path d="M41 27h8m0 0-3-3m3 3-3 3" stroke="#1a4d3e" stroke-width="1.8" stroke-linecap="round"/><rect x="52" y="8" width="28" height="38" rx="2" fill="#ebf3ef" stroke="#1a4d3e" stroke-width="1.5"/><text x="66" y="31" text-anchor="middle" fill="#1a4d3e" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">.TAR</text></svg>`,
    steps: [
      "Select or drop your .tex, .bib/.bbl, and figure files, or load the built-in multi-file paper bundle.",
      "Verify \\pdfoutput=1, 50 MB cap, forbidden absolute paths, \\includegraphics assets, and \\ref/\\cite coverage.",
      "Download the deterministic, checksum-verified POSIX ustar arxiv_submission_ready.tar directly from RAM.",
    ],
  },
  {
    id: "blind-anonymize",
    num: "04",
    name: "Double-Blind Anonymizer",
    short: "Detect Author metadata, GitHub handles, grants, and ORCIDs, then strip Info fields locally.",
    desc: "Detect author metadata, GitHub handles, grant IDs, ORCIDs, and institutional emails, then export a clean stripped PDF with SHA-256 proof.",
    spec: "PDF Info · XMP scrub",
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="12" y="7" width="30" height="40" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.5"/><path d="M18 17h18M18 24h14M18 31h16" stroke="#8a908b" stroke-width="1.6" stroke-linecap="round"/><rect x="44" y="16" width="28" height="26" rx="2" fill="#ebf3ef" stroke="#1a4d3e" stroke-width="1.6"/><path d="m52 29 4 4 8-8" stroke="#1a4d3e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Load your submission PDF locally so no unpublished draft or reviewer-sensitive content leaves your device.",
      "Inspect both hidden XMP/Info metadata fields and body text leaks (GitHub URLs, grant IDs, emails, ORCIDs).",
      "Strip all metadata fields cleanly in RAM and download the anonymized PDF paired with before/after SHA-256 hashes.",
    ],
  },
  {
    id: "latex-lint",
    num: "05",
    name: "LaTeX Manuscript Lint",
    short: "Catch dangling refs, hardcoded paths, and non-booktabs tables with one-click .diff auto-fix.",
    desc: "Scan .tex sources for overfull \\hbox risks, unused \\label / dangling \\ref, non-booktabs tables, missing \\centering, and absolute paths, and export a ready-to-apply .diff patch.",
    spec: "Booktabs · .diff patch",
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="10" y="8" width="64" height="38" rx="3" fill="#151917"/><text x="20" y="31" fill="#8de0b6" font-family="ui-monospace,monospace" font-size="11" font-weight="700">\\ref{}</text><path d="M56 21l7 6-7 6" stroke="#d9dfe6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Paste your main .tex source file or upload a manuscript snippet directly into the offline code editor.",
      "Run deterministic checks for cross-reference integrity, booktabs compliance, float centering, and long URLs.",
      "Download the unified .diff auto-fix patch or the clean repaired .tex manuscript directly.",
    ],
  },
  {
    id: "figure-check",
    num: "06",
    name: "Figure DPI & Colorblind Check",
    short: "Measure effective print DPI at column width and simulate Deuteranopia and Protanopia.",
    desc: "Inspect PNG/JPEG print resolution and render real Viénot 1999 colorblind simulation matrices side-by-side on local canvas.",
    spec: "Viénot 1999 · 300 DPI",
    dropArt: `<svg class="dropzone-art" width="90" height="54" viewBox="0 0 90 54" fill="none" aria-hidden="true"><rect x="6" y="10" width="24" height="34" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.4"/><circle cx="18" cy="24" r="6" fill="#1e8e3e" opacity="0.8"/><rect x="33" y="10" width="24" height="34" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.4"/><circle cx="45" cy="24" r="6" fill="#a88c28" opacity="0.8"/><rect x="60" y="10" width="24" height="34" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.4"/><circle cx="72" cy="24" r="6" fill="#8b7d42" opacity="0.8"/></svg>`,
    steps: [
      "Upload any PNG or JPEG publication figure (or load our built-in 1800×1200 red/green benchmark plot).",
      "Set the intended print width in inches to verify whether effective resolution meets the >= 300 DPI threshold.",
      "Compare Original, Deuteranopia, and Protanopia renders to ensure curves stay distinguishable without color alone.",
    ],
  },
  {
    id: "citation-pack",
    num: "07",
    name: "Submission Checklist & Manifest",
    short: "Compile venue-specific hard gates into a signed SHA-256 pre-submission receipt.",
    desc: "Compile venue-specific hard requirements (NeurIPS, IEEE, ACM, Nature) into a signed SHA-256 pre-submission manifest.",
    spec: "SHA-256 · JSON",
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="18" y="6" width="48" height="42" rx="2" fill="#fffefb" stroke="#afa898" stroke-width="1.5"/><path d="M27 18h18M27 26h30M27 34h24" stroke="#8a908b" stroke-width="1.6" stroke-linecap="round"/><circle cx="58" cy="39" r="9" fill="#1a4d3e"/><path d="m54 39 2.8 2.8L62 36" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Select the target conference or journal and enter your working manuscript title.",
      "Optionally attach the final PDF to bind its local SHA-256 digest without uploading a single byte.",
      "Check off completed gates and download the reproducible submission manifest JSON for your lab archive.",
    ],
  },
  {
    id: "live-studio",
    num: "08",
    name: "Live LaTeX / Typst Split Studio",
    short: "Split-pane LaTeX & Typst preview, venue templates, visual equation & table builder, review threads, and history.",
    desc: "Author LaTeX or Typst manuscripts locally with live split-pane typeset preview, one-click NeurIPS/IEEE/ACM/Nature templates, visual equation and booktabs table builders, inline review comments, version history, and lazy binary PDF compilation.",
    spec: "LaTeX · Typst · PDF",
    dropArt: `<svg class="dropzone-art" width="90" height="54" viewBox="0 0 90 54" fill="none" aria-hidden="true"><rect x="6" y="7" width="36" height="40" rx="2" fill="#151917"/><path d="M13 17h20M13 24h16M13 31h22M13 38h14" stroke="#8de0b6" stroke-width="1.6" stroke-linecap="round"/><rect x="48" y="7" width="36" height="40" rx="2" fill="#fffefb" stroke="#1a4d3e" stroke-width="1.5"/><path d="M55 17h22M55 24h18M55 31h22M55 38h16" stroke="#3e4440" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    steps: [
      "Load a NeurIPS, IEEE, ACM, Nature, or Typst template from the gallery, or drop a local .tex / .typ file.",
      "Insert equations or booktabs tables visually and track co-author review threads plus SHA-256 snapshots.",
      "Compile a real vector PDF on demand, inspect it on PDF.js canvas or margin preflight, and download .pdf/.tex/.diff.",
    ],
  },
];

function formatDiffHtml(diffText) {
  if (!diffText) return `<span class="diff-line-ctx">(no changes required — source already clean)</span>`;
  return diffText.replace(/\n$/, "").split("\n").map((line) => {
    const cls = line.startsWith("@@")
      ? "diff-line-hunk"
      : (line.startsWith("+") && !line.startsWith("+++")
        ? "diff-line-add"
        : (line.startsWith("-") && !line.startsWith("---") ? "diff-line-del" : "diff-line-ctx"));
    return `<span class="${cls}">${esc(line)}</span>`;
  }).join("");
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function linkTo(id) {
  return id === "home" ? `${BASE}/` : `${BASE}/${id}/`;
}

function suiteHref(rel) {
  return BASE === "." ? `../${rel}` : `../../${rel}`;
}

function downloadBlob(blob, filename) {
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

function renderHeader() {
  const kovaBackHref = BASE === "." ? "../" : "../../";
  const nav = [
    ["live-studio", t("nav_studio"), linkTo("live-studio")],
    ["venue-preflight", t("nav_preflight"), linkTo("venue-preflight")],
    ["bibtex-audit", t("nav_bibtex"), linkTo("bibtex-audit")],
    ["arxiv-pack", t("nav_arxiv"), linkTo("arxiv-pack")],
    ["pricing", t("nav_pricing"), linkTo("pricing")],
    ["security", t("nav_security"), linkTo("security")],
  ];
  const locTools = TOOLS.map(localizeTool);
  return `
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="${linkTo("home")}">
        <span class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</span>
        <span>Kova <span class="brand-sub">Paper</span></span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        ${nav.map(([id, label, href]) => `<a class="nav-link" href="${href}" ${ROUTE === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
      </nav>
      <div class="nav-right">
        ${renderLangSwitchHtml()}
        <a class="nav-suite-link" href="${kovaBackHref}" data-suite-home="../">← Kova</a>
        <a class="btn-signin" href="${linkTo("pricing")}#license-activate">${t("nav_signin")}</a>
        <a class="btn-nav-pro" href="${linkTo("pricing")}">${t("nav_pro")}</a>
        <button class="mobile-menu-btn" id="mobileMenuBtn" type="button" aria-expanded="false">${t("nav_menu_btn")}</button>
      </div>
    </div>
  </header>
  <div class="mobile-drawer" id="mobileDrawer">
    ${locTools.map((tl) => `<a href="${linkTo(tl.id)}">${esc(tl.num)} · ${esc(tl.name)}</a>`).join("")}
    <a href="${linkTo("pricing")}">${t("drawer_pricing")}</a>
    <a href="${linkTo("pricing")}#license-activate">${t("drawer_signin")}</a>
    <a href="${linkTo("security")}">${t("drawer_sec")}</a>
    <a href="${kovaBackHref}">← Kova</a>
    <a href="${suiteHref("pdf/index.html")}">Kova PDF</a>
    <a href="${suiteHref("cut/index.html")}">Kova Cut</a>
  </div>`;
}

function renderFooter() {
  const kovaBackHref = BASE === "." ? "../" : "../../";
  return `
  <footer class="site-foot">
    <div class="foot-inner">
      <div class="foot-family" aria-label="Kova Suite Navigation">
        <a href="${kovaBackHref}" data-suite-home="../">← Kova</a>
        <span>·</span>
        <a href="${suiteHref("pdf/index.html")}">Kova PDF</a>
        <span>·</span>
        <a href="${suiteHref("cut/index.html")}">Kova Cut</a>
        <span>·</span>
        <span class="fam-current">Kova Paper</span>
      </div>
      <div class="foot-links">
        <a href="${linkTo("live-studio")}">${t("nav_studio")}</a>
        <a href="${linkTo("venue-preflight")}">${t("nav_preflight")}</a>
        <a href="${linkTo("bibtex-audit")}">${t("nav_bibtex")}</a>
        <a href="${linkTo("arxiv-pack")}">${t("nav_arxiv")}</a>
        <a href="${linkTo("pricing")}">${t("footer_pricing")}</a>
        <a href="${linkTo("security")}">${t("footer_sec")}</a>
      </div>
    </div>
  </footer>`;
}

const HERO_SAMPLE_LATEX = `\\documentclass{article}
\\usepackage{graphicx, hyperref}
\\begin{document}

\\section{Bayesian GPU Scaling for NeurIPS Benchmarks}\\label{sec:intro}
We evaluate our solver in Table~\\ref{tab:missing_ref} and Fig.~\\ref{fig:curve}.
Baseline protocol: http://dx.doi.org/10.1145/3613904

\\begin{figure}[t]
  \\includegraphics[width=0.92\\linewidth]{/Users/lab/figs/curve.pdf}
  \\caption{Training loss across 100k steps.}\\label{fig:curve}
\\end{figure}
\\end{document}`;

const homePaperState = {
  venue: "neurips",
  tab: "tex",
  texSource: HERO_SAMPLE_LATEX,
  bibSource: SAMPLE_BIBTEX,
  pdfReport: null,
  pdfName: "",
};

function renderVenueSpecSvg(venueKey) {
  const isTwoCol = venueKey === "ieee" || venueKey === "acm";
  const specLabel =
    venueKey === "ieee" ? "IEEE · 0.75 in · 2-Column" :
    venueKey === "acm" ? "ACM · 0.75 in · sigconf" :
    venueKey === "arxiv" ? "arXiv · \\pdfoutput=1 · ustar" :
    "NeurIPS · 1.50 in · 1-Column";
  return `<div class="pp-spec-card">
    <svg class="paper-margin-svg" viewBox="0 0 360 66" fill="none" role="img" aria-label="${esc(specLabel)}">
      <rect x="2" y="3" width="46" height="60" rx="3" fill="#fffefb" stroke="#afa898" stroke-width="1.3"/>
      <rect x="${isTwoCol ? 7 : 10}" y="10" width="${isTwoCol ? 16 : 30}" height="44" rx="1" fill="#e3f1eb" stroke="#146146" stroke-width="1" stroke-dasharray="2.5 2"/>
      ${isTwoCol ? `<rect x="27" y="10" width="16" height="44" rx="1" fill="#e3f1eb" stroke="#146146" stroke-width="1" stroke-dasharray="2.5 2"/>` : ""}
      <text x="60" y="24" fill="#161816" font-family="Geist Mono,monospace" font-size="12" font-weight="700">${esc(specLabel)}</text>
      <text x="60" y="42" fill="#4b534e" font-family="Geist Mono,monospace" font-size="11">US Letter · Type-3 = 0 · Double-Blind</text>
      <rect x="60" y="50" width="112" height="5" rx="2.5" fill="#d8e8e1"/>
      <rect x="60" y="50" width="84" height="5" rx="2.5" fill="#146146"/>
    </svg>
    <div class="pp-spec-badges" aria-hidden="true">
      <span class="pp-mini-chip"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-7" stroke="#146146" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>US Letter</span>
      <span class="pp-mini-chip"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="3" y="2.5" width="10" height="11" rx="1.5" stroke="#146146" stroke-width="1.5"/><path d="M5.5 6h5M5.5 9h3.5" stroke="#146146" stroke-width="1.4" stroke-linecap="round"/></svg>Type-3 = 0</span>
      <span class="pp-mini-chip"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2.5l5 2v4c0 3-2.2 4.8-5 5.5-2.8-.7-5-2.5-5-5.5v-4l5-2z" stroke="#146146" stroke-width="1.4" stroke-linejoin="round"/></svg>0 B RAM</span>
    </div>
  </div>`;
}

function trimFindingMsg(msg) {
  const s = String(msg || "");
  return s.length > 52 ? s.slice(0, 50) + "…" : s;
}

function renderPaperRightPanelInner() {
  const zh = isZh();
  if (homePaperState.pdfReport) {
    const rep = homePaperState.pdfReport;
    const verdictCls = rep.summary.failed === 0 ? "pill-ok" : "pill-bad";
    return `
      <div class="pp-summary-row">
        <strong>${esc(homePaperState.pdfName)}</strong>
        <span class="pill ${verdictCls}">${esc(rep.summary.verdict)} · ${rep.summary.passed}/${rep.summary.passed + rep.summary.failed}</span>
      </div>
      ${renderVenueSpecSvg(homePaperState.venue)}
      <div class="pp-table-wrap">
        <table class="pp-audit-table">
          <thead><tr><th>${zh ? "检查项" : "Check"}</th><th>${zh ? "实测" : "Measured"}</th><th>${zh ? "结果" : "Status"}</th></tr></thead>
          <tbody>
            ${rep.checks.slice(0, 4).map((c) => `
              <tr>
                <td>${esc(c.label)}</td>
                <td class="pp-mono">${esc(c.measured)}</td>
                <td><span class="pp-badge ${c.pass ? "ok" : "bad"}">${c.pass ? "PASS" : "FAIL"}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  if (homePaperState.tab === "bib") {
    const audit = auditBibtex(homePaperState.bibSource);
    const rows = audit.issues.slice(0, 4);
    return `
      <div class="pp-summary-row">
        <strong>${zh ? `BibTeX · ${audit.stats.entries} 条文献` : `BibTeX · ${audit.stats.entries} entries`}</strong>
        <span class="pill ${audit.stats.errors === 0 ? "pill-ok" : "pill-bad"}">${audit.stats.errors} ${zh ? "错误" : "err"} · ${audit.stats.warnings} ${zh ? "警告" : "warn"}</span>
      </div>
      ${renderVenueSpecSvg(homePaperState.venue)}
      <div class="pp-table-wrap">
        <table class="pp-audit-table">
          <thead><tr><th>${zh ? "引用键" : "Key"}</th><th>${zh ? "规则" : "Rule"}</th><th>${zh ? "诊断" : "Finding"}</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((it) => `
              <tr>
                <td class="pp-mono">${esc(it.key)}</td>
                <td><span class="pp-badge ${it.severity === "error" ? "bad" : "warn"}">${esc(it.rule)}</span></td>
                <td class="pp-msg-cell">${esc(trimFindingMsg(it.msg))}</td>
              </tr>
            `).join("") : `<tr><td colspan="3">${zh ? "全部 BibTeX 条目通过校验。" : "All BibTeX entries passed."}</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  const lint = lintLatex(homePaperState.texSource);
  const rows = lint.findings.slice(0, 4);
  return `
    <div class="pp-summary-row">
      <strong>${zh ? `LaTeX 体检 · ${lint.lineCount} 行 · ${lint.labelCount} 标签` : `LaTeX Preflight · ${lint.lineCount} lines`}</strong>
      <span class="pill ${lint.errors === 0 ? "pill-ok" : "pill-bad"}">${lint.errors} ${zh ? "错误" : "err"} · ${lint.warnings} ${zh ? "警告" : "warn"}</span>
    </div>
    ${renderVenueSpecSvg(homePaperState.venue)}
    <div class="pp-table-wrap">
      <table class="pp-audit-table">
        <thead><tr><th>${zh ? "行" : "L"}</th><th>${zh ? "规则" : "Rule"}</th><th>${zh ? "诊断摘要" : "Finding"}</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map((f) => `
            <tr>
              <td class="pp-mono">L${f.line}</td>
              <td><span class="pp-badge ${f.severity === "error" ? "bad" : "warn"}">${esc(f.rule)}</span></td>
              <td class="pp-msg-cell">${esc(trimFindingMsg(f.msg))}</td>
            </tr>
          `).join("") : `<tr><td colspan="3">${zh ? "当前片段零结构违规。" : "Zero violations detected."}</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function renderHome() {
  const locTools = TOOLS.map(localizeTool);
  const zh = isZh();
  const venues = [
    { id: "neurips", label: "NeurIPS" },
    { id: "ieee", label: "IEEE" },
    { id: "acm", label: "ACM" },
    { id: "arxiv", label: "arXiv" },
  ];
  const activeCode = homePaperState.tab === "bib" ? homePaperState.bibSource : homePaperState.texSource;

  return `
  <section class="paper-workbench-hero" aria-label="${zh ? "双栏学术论文实时预检区" : "Dual-Pane Academic Manuscript Preflight"}">
    <div class="pp-hero-inner">
      <div class="pp-hero-top">
        <div class="pp-title-col">
          <h1>${t("hero_h1")}</h1>
          <p class="pp-lead">${t("hero_lead")}</p>
        </div>
        <div class="pp-controls-col">
          <div class="pp-venue-tabs" role="tablist" aria-label="${zh ? "目标学术会议规则" : "Target Venue Rules"}">
            ${venues.map((v) => `<button type="button" role="tab" aria-selected="${homePaperState.venue === v.id}" class="pp-vtab${homePaperState.venue === v.id ? " is-active" : ""}" data-paper-venue="${v.id}">${v.label}</button>`).join("")}
          </div>
          <div class="pp-file-actions">
            <button type="button" class="btn btn-primary" id="heroRunNeuripsBtn">${zh ? "载入 NeurIPS 违规样稿" : "Run NeurIPS Specimen"}</button>
            <button type="button" class="btn btn-outline" id="paperHomeBrowseBtn">${zh ? "载入 .tex / .pdf" : "Load .tex / .pdf"}</button>
            <input id="heroPdfInput" type="file" accept=".tex,.bib,.pdf,application/pdf,text/plain,*/*" aria-label="${zh ? "选择本地论文 .tex、.bib 或 .pdf 文件" : "Select local .tex, .bib, or .pdf file"}" hidden/>
          </div>
        </div>
      </div>

      <div class="pp-app-stage">
        <div class="pp-stage-chrome" aria-hidden="true">
          <div class="pp-stage-dots"><i></i><i></i><i></i></div>
          <span class="pp-stage-caption">Kova Paper Desk · ${homePaperState.venue.toUpperCase()} Preflight · 0 B Uploaded</span>
          <span class="pp-stage-status"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="4" fill="#146146"/></svg>Live</span>
        </div>
        <div class="pp-dual-panes" id="paperDualPanes">
          <div class="pp-pane pp-pane-editor">
            <div class="pp-pane-bar">
              <div class="pp-src-tabs" role="tablist" aria-label="${zh ? "编辑源码类型" : "Source Buffer Type"}">
                <button type="button" role="tab" aria-selected="${homePaperState.tab === "tex"}" class="pp-stab${homePaperState.tab === "tex" ? " is-active" : ""}" data-paper-tab="tex">main.tex</button>
                <button type="button" role="tab" aria-selected="${homePaperState.tab === "bib"}" class="pp-stab${homePaperState.tab === "bib" ? " is-active" : ""}" data-paper-tab="bib">references.bib</button>
              </div>
              <span class="pp-pane-hint">${zh ? "实时编辑 · 拖入文件" : "Live edit · drop file"}</span>
            </div>
            <pre id="home-paper-editor" class="pp-code-surface" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${zh ? "LaTeX 与 BibTeX 实时源码编辑区" : "Live LaTeX and BibTeX source editor"}">${esc(activeCode)}</pre>
          </div>

          <div class="pp-pane pp-pane-report">
            <div class="pp-pane-bar">
              <span class="pp-report-title">${zh ? "合规审稿与边距体检" : "Compliance & Margin Inspector"}</span>
              <span class="pp-pane-hint">US Letter · 0 B</span>
            </div>
            <div id="heroDeskOutput" class="pp-report-body" aria-live="polite">
              ${renderPaperRightPanelInner()}
            </div>
            <div class="pp-report-foot">
              <a class="pp-foot-link" href="${linkTo("live-studio")}">${zh ? "打开双栏排版与 PDF 编译 →" : "Open Live Studio & PDF Build →"}</a>
              <a class="pp-foot-link" href="${linkTo("arxiv-pack")}">${zh ? "arXiv POSIX 打包 →" : "Pack arXiv .tar →"}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
  <main class="wrap" id="tools">
    <div class="section-head">
      <div>
        <div class="section-kicker">${t("sec_kicker")}</div>
        <h2>${t("sec_h2")}</h2>
        <p>${t("sec_p")}</p>
      </div>
    </div>
    <div class="toc-grid">
      ${locTools.map((tl) => `
        <a class="toc-entry" href="${linkTo(tl.id)}">
          <span class="toc-num">${esc(tl.num)}</span>
          <div class="toc-body">
            <h3>${esc(tl.name)}</h3>
            <p>${esc(tl.short)}</p>
            <div class="toc-foot">
              <span class="toc-spec">${esc(tl.spec)}</span>
              <span class="toc-open">${t("toc_open")}</span>
            </div>
          </div>
        </a>
      `).join("")}
      <a class="toc-colophon" href="${linkTo("security")}">
        <span class="toc-num" aria-hidden="true">§</span>
        <div class="toc-body">
          <h3>${t("colophon_h3")}</h3>
          <p>${t("colophon_p")}</p>
          <div class="toc-foot">
            <span class="toc-spec">${t("colophon_spec")}</span>
            <span class="toc-open">${t("colophon_link")}</span>
          </div>
        </div>
      </a>
    </div>
    <section class="proof-strip" aria-label="Editorial guarantees">
      <div class="proof-item">
        <strong>${t("proof_1_h")}</strong>
        <span>${t("proof_1_p")}</span>
      </div>
      <div class="proof-item">
        <strong>${t("proof_2_h")}</strong>
        <span>${t("proof_2_p")}</span>
      </div>
      <div class="proof-item">
        <strong>${t("proof_3_h")}</strong>
        <span>${t("proof_3_p")}</span>
      </div>
      <div class="proof-item">
        <strong>${t("proof_4_h")}</strong>
        <span>${t("proof_4_p")}</span>
      </div>
    </section>
  </main>`;
}

const KOVA_PAPER_CHECKOUT = {
  proCreem: "https://api.physmatlab.com/v1/pay/kova_paper_yearly?src=kova_paper&utm_source=kova_app",
  proCreemFallback: "https://www.creem.io/product/prod_6mbCKzGnR2r7cRxA40EFxq",
  teamCreem: "https://api.physmatlab.com/v1/pay/kova_paper_upper_yearly?src=kova_paper&utm_source=kova_app",
  teamCreemFallback: "https://www.creem.io/product/prod_23HJbCwxWtHLKmo3LIWI5C",
  cnAfdian: "https://ifdian.net/item/f045903a04f211f2b55952540083324c",
};

const kovaPaperQuotaGuard = createKovaQuotaGuard({
  appId: "kova_paper",
  productName: "Kova Paper Pro",
  dailyLimit: 5,
  proCheckoutUrl: KOVA_PAPER_CHECKOUT.proCreem,
  afdianCheckoutUrl: KOVA_PAPER_CHECKOUT.cnAfdian,
  teamCheckoutUrl: KOVA_PAPER_CHECKOUT.teamCreem,
  priceUsd: 49,
  promoCode: "EARLY50",
  getLang: () => (isZh() ? "zh" : "en"),
});

function renderPricing() {
  const zh = isZh();
  const proPrimary = zh ? KOVA_PAPER_CHECKOUT.cnAfdian : KOVA_PAPER_CHECKOUT.proCreem;
  const proAlt = zh ? KOVA_PAPER_CHECKOUT.proCreem : KOVA_PAPER_CHECKOUT.cnAfdian;
  const proAltLabel = zh ? "国际卡 / Apple Pay 结账 →" : "CN WeChat / Alipay →";
  const teamAltLabel = zh ? "国内微信 / 支付宝通道 →" : "CN WeChat / Alipay →";
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / ${t("nav_pricing")}</div>
      <h1>${t("pricing_h1")}</h1>
      <p>${t("pricing_lead")}</p>
    </div>
    <div class="pricing-grid">
      <div class="price-card">
        <div class="price-tier">${t("p_tier_1")}</div>
        <h2>${t("p_name_1")}</h2>
        <div class="price-num">$0 <small>${t("p_unit_1")}</small></div>
        <p class="price-desc">${t("p_desc_1")}</p>
        <ul class="price-list">
          <li>${t("p_1_f1")}</li>
          <li>${t("p_1_f2")}</li>
          <li>${t("p_1_f3")}</li>
          <li>${t("p_1_f4")}</li>
          <li>${t("p_1_f5")}</li>
        </ul>
        <a class="btn btn-outline" href="${linkTo("venue-preflight")}">${t("p_cta_1")}</a>
      </div>
      <div class="price-card featured">
        <div class="price-tier">${t("p_tier_2")}</div>
        <h2>${t("p_name_2")}</h2>
        <div class="price-num">$49 <small>${t("p_unit_2")}</small></div>
        <p class="price-desc">${t("p_desc_2")}</p>
        <ul class="price-list">
          <li>${t("p_2_f1")}</li>
          <li>${t("p_2_f2")}</li>
          <li>${t("p_2_f3")}</li>
          <li>${t("p_2_f4")}</li>
          <li>${t("p_2_f5")}</li>
        </ul>
        <div>
          <a class="btn btn-primary" href="${proPrimary}"${zh ? "" : ` data-checkout-fallback="${KOVA_PAPER_CHECKOUT.proCreemFallback}"`} target="_blank" rel="noopener" data-checkout-role="pro_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("p_cta_2")}</a>
          <a class="btn-link-alt" href="${proAlt}"${zh ? ` data-checkout-fallback="${KOVA_PAPER_CHECKOUT.proCreemFallback}"` : ""} target="_blank" rel="noopener" data-checkout-role="pro_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">${proAltLabel}</a>
        </div>
      </div>
      <div class="price-card">
        <div class="price-tier">${t("p_tier_3")}</div>
        <h2>${t("p_name_3")}</h2>
        <div class="price-num">$119 <small>${t("p_unit_3")}</small></div>
        <p class="price-desc">${t("p_desc_3")}</p>
        <ul class="price-list">
          <li>${t("p_3_f1")}</li>
          <li>${t("p_3_f2")}</li>
          <li>${t("p_3_f3")}</li>
          <li>${t("p_3_f4")}</li>
          <li>${t("p_3_f5")}</li>
        </ul>
        <div>
          <a class="btn btn-dark" href="${KOVA_PAPER_CHECKOUT.teamCreem}" data-checkout-fallback="${KOVA_PAPER_CHECKOUT.teamCreemFallback}" target="_blank" rel="noopener" data-checkout-role="team_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("p_cta_3")}</a>
          <a class="btn-link-alt" href="${KOVA_PAPER_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" data-checkout-role="team_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">${teamAltLabel}</a>
        </div>
      </div>
    </div>

    <section class="license-box" id="license-activate" aria-labelledby="licHeading">
      <div class="license-box-head">
        <h2 id="licHeading">${t("lic_h2")}</h2>
        <p>${t("lic_p")}</p>
      </div>
      <div class="license-box-row">
        <div class="license-field">
          <label class="field-label" for="lic-input">${t("lic_lbl")}</label>
          <input class="field-input" id="lic-input" type="text" aria-label="${t("lic_lbl")}" placeholder="${t("lic_ph")}" autocomplete="off" spellcheck="false"/>
        </div>
        <button class="btn btn-primary" id="btn-lic-check" type="button">${t("lic_btn")}</button>
      </div>
      <div id="lic-result"></div>
    </section>
  </main>`;
}

function renderSecurity() {
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / ${t("nav_security")}</div>
      <h1>${t("sec_h1")}</h1>
      <p>${t("sec_lead")}</p>
    </div>
    <div class="sec-grid">
      <div class="sec-card">
        <h3>${t("sec_c1_h")}</h3>
        <p>${t("sec_c1_p")}</p>
      </div>
      <div class="sec-card">
        <h3>${t("sec_c2_h")}</h3>
        <p>${t("sec_c2_p")}</p>
      </div>
      <div class="sec-card">
        <h3>${t("sec_c3_h")}</h3>
        <p>${t("sec_c3_p")}</p>
      </div>
      <div class="sec-card">
        <h3>${t("sec_c4_h")}</h3>
        <p>${t("sec_c4_p")}</p>
      </div>
    </div>
  </main>`;
}

function renderToolShell(rawTool, mainHtml, asideHtml) {
  const tool = localizeTool(rawTool);
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / ${esc(tool.name)}</div>
      <h1>${esc(tool.name)}</h1>
      <p>${esc(tool.desc)}</p>
    </div>
    <div class="workbench">
      <div>${mainHtml}</div>
      <aside>
        ${asideHtml || ""}
        <div class="panel">
          <h3>${t("aside_steps_h")}</h3>
          <ol class="step-list">
            ${tool.steps.map((s, i) => `<li><span class="step-num">${i + 1}</span><span>${esc(s)}</span></li>`).join("")}
          </ol>
        </div>
        <div class="panel">
          <h3>${t("aside_priv_h")}</h3>
          <p style="margin:0;font-size:13px;color:var(--ink-2);line-height:1.5;">${t("aside_priv_p")}</p>
        </div>
      </aside>
    </div>
  </main>`;
}

function renderLiveStudio(rawTool) {
  const tool = localizeTool(rawTool);
  const zh = isZh();
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / ${esc(tool.name)}</div>
      <h1>${esc(tool.name)}</h1>
      <p>${esc(tool.desc)}</p>
    </div>

    <div class="studio-toolbar" role="toolbar" aria-label="Studio controls">
      <div class="studio-toolbar-group">
        <select class="studio-select" id="studioSyntaxSelect" aria-label="Syntax mode">
          <option value="auto">${zh ? "语法：自动识别 (LaTeX / Typst)" : "Syntax: Auto (LaTeX / Typst)"}</option>
          <option value="latex">LaTeX (.tex)</option>
          <option value="typst">Typst (.typ)</option>
        </select>
        <select class="studio-select" id="studioVenueSelect" aria-label="Venue geometry">
          ${Object.values(VENUE_SPECS).map((v) => `<option value="${v.id}">${esc(v.label)} (${esc(v.paper)}, ${v.minLeftIn} in)</option>`).join("")}
        </select>
        <label class="studio-toggle">
          <input type="checkbox" id="studioMarginToggle" aria-label="${t("st_margin_guides")}" checked/>
          <span>${t("st_margin_guides")}</span>
        </label>
        <label class="btn btn-outline btn-sm">${t("st_upload_src")}<input id="studioFileInput" type="file" accept="${IOS_STUDIO_ACCEPT}" aria-label="${t("st_upload_src")}" hidden/></label>
      </div>
      <div class="studio-toolbar-group">
        <button class="btn btn-primary btn-sm" type="button" id="studioCompilePdfBtn">${t("st_compile_pdf")}</button>
        <button class="btn btn-outline btn-sm" type="button" id="studioDownloadPdfBtn" disabled>${t("st_dl_pdf")}</button>
        <button class="btn btn-outline btn-sm" type="button" id="studioDownloadSrcBtn">${t("st_dl_src")}</button>
        <button class="btn btn-outline btn-sm" type="button" id="studioRunPreflightBtn" disabled>${t("st_run_preflight")}</button>
      </div>
    </div>

    <div class="studio-tabs" role="tablist">
      <button class="studio-tab active" type="button" role="tab" data-studio-tab="templates" aria-selected="true">${t("st_tab_templates")}</button>
      <button class="studio-tab" type="button" role="tab" data-studio-tab="visual" aria-selected="false">${t("st_tab_visual")}</button>
      <button class="studio-tab" type="button" role="tab" data-studio-tab="review" aria-selected="false">${t("st_tab_review")}</button>
    </div>

    <section class="studio-drawer" id="templateGallery" data-studio-panel="templates">
      <div class="tpl-grid">
        ${templateGallery.map((tpl, idx) => `
          <button class="tpl-card ${idx === 0 ? "active" : ""}" type="button" data-tpl-id="${esc(tpl.id)}">
            <span class="tpl-badge">${esc(tpl.badge)}</span>
            <strong>${esc(tpl.name)}</strong>
            <p>${esc(tpl.summary)}</p>
          </button>
        `).join("")}
      </div>
    </section>

    <section class="studio-drawer" id="visualEquationEditor" data-studio-panel="visual" hidden>
      <div class="visual-builder-grid">
        <div class="builder-box">
          <h3>${zh ? "可视化公式编辑器（实时渲染并插入光标）" : "Visual Equation Editor (Live Render & Insert)"}</h3>
          <div class="symbol-bar" id="eqPresetBar">
            ${EQUATION_PRESETS.map((p) => `<button class="sym-btn" type="button" data-eq-preset="${esc(p.id)}">${esc(p.label)}</button>`).join("")}
          </div>
          <div class="symbol-bar" id="eqSymbolBar">
            ${EQUATION_SYMBOLS.map((s) => `<button class="sym-btn" type="button" data-eq-sym="${esc(s.insert)}">${esc(s.label)}</button>`).join("")}
          </div>
          <textarea class="field-textarea" id="eqBuilderInput" aria-label="LaTeX equation source" style="min-height:78px;" spellcheck="false">${esc(EQUATION_PRESETS[0].latex)}</textarea>
          <div class="eq-preview-stage" id="eqPreviewStage"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" type="button" id="insertEqBtn">${zh ? "插入公式块到光标处" : "Insert Equation at Cursor"}</button>
            <button class="btn btn-outline btn-sm" type="button" id="copyEqBtn">${zh ? "复制 LaTeX 公式" : "Copy Equation LaTeX"}</button>
          </div>
        </div>
        <div class="builder-box">
          <h3>${zh ? "可视化 Booktabs 三线表生成器" : "Visual Booktabs Table Builder"}</h3>
          <div class="pack-grid-2">
            <div>
              <label class="field-label" for="tblCaptionInput" style="margin-top:0;">${zh ? "表题 (Caption)" : "Table Caption"}</label>
              <input class="field-input" id="tblCaptionInput" aria-label="Table caption" type="text" value="Ablation across solver tolerances (5 seeds)."/>
            </div>
            <div>
              <label class="field-label" for="tblLabelInput" style="margin-top:0;">${zh ? "引用标签 (Label)" : "Label"}</label>
              <input class="field-input" id="tblLabelInput" aria-label="Table LaTeX label" type="text" value="tab:ablation"/>
            </div>
          </div>
          <table class="tbl-editor-grid" id="tblVisualGrid">
            <thead>
              <tr>
                <th><input type="text" aria-label="Column 1 header" value="Method"/></th>
                <th><input type="text" aria-label="Column 2 header" value="Accuracy (%)"/></th>
                <th><input type="text" aria-label="Column 3 header" value="Latency (ms)"/></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input type="text" aria-label="Row 1 Column 1" value="Baseline"/></td>
                <td><input type="text" aria-label="Row 1 Column 2" value="87.4"/></td>
                <td><input type="text" aria-label="Row 1 Column 3" value="28.6"/></td>
              </tr>
              <tr>
                <td><input type="text" aria-label="Row 2 Column 1" value="Proposed (Ours)"/></td>
                <td><input type="text" aria-label="Row 2 Column 2" value="93.1"/></td>
                <td><input type="text" aria-label="Row 2 Column 3" value="7.9"/></td>
              </tr>
            </tbody>
          </table>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <button class="btn btn-outline btn-sm" type="button" id="tblAddRowBtn">${zh ? "+ 添加一行" : "+ Add Row"}</button>
            <button class="btn btn-outline btn-sm" type="button" id="tblAddColBtn">${zh ? "+ 添加一列" : "+ Add Column"}</button>
            <button class="btn btn-primary btn-sm" type="button" id="insertTblBtn">${zh ? "插入三线表到光标处" : "Insert Booktabs Table"}</button>
          </div>
          <pre class="code-out" id="tblSnippetPreview" style="max-height:140px;font-size:11.2px;"></pre>
        </div>
      </div>
    </section>

    <section class="studio-drawer" id="reviewHistoryPanel" data-studio-panel="review" hidden>
      <div class="review-grid">
        <div class="builder-box" id="reviewCommentThread">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;">${zh ? "行内审稿批注与讨论线程" : "Inline Review Comment Threads"}</h3>
            <select class="studio-select" id="commentFilterSelect" aria-label="Filter review threads" style="min-height:30px;padding:4px 8px;">
              <option value="all">${zh ? "全部批注" : "All threads"}</option>
              <option value="open">${zh ? "仅未解决" : "Open only"}</option>
              <option value="resolved">${zh ? "已解决" : "Resolved"}</option>
            </select>
          </div>
          <div style="display:grid;grid-template-columns:76px 1fr 96px;gap:6px;margin-bottom:6px;">
            <input class="field-input" id="newCommentLine" aria-label="Comment target line number" type="number" min="1" value="16" placeholder="Line"/>
            <select class="field-select" id="newCommentAuthor" aria-label="Comment author role">
              <option value="Reviewer #1">Reviewer #1</option>
              <option value="Reviewer #2">Reviewer #2</option>
              <option value="Area Chair">Area Chair</option>
              <option value="Co-Author">Co-Author</option>
            </select>
            <select class="field-select" id="newCommentSeverity" aria-label="Comment severity">
              <option value="major">Major</option>
              <option value="minor">Minor</option>
              <option value="nit">Nit</option>
            </select>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <input class="field-input" id="newCommentBody" aria-label="Inline review comment text" type="text" placeholder="${zh ? "输入行内修改意见（关联当前行号）…" : "Write inline review comment bound to line…"}"/>
            <button class="btn btn-primary btn-sm" type="button" id="addCommentBtn">${zh ? "添加批注" : "Add"}</button>
          </div>
          <div id="commentThreadList"></div>
        </div>

        <div class="builder-box" id="versionHistoryTimeline">
          <h3>${zh ? "版本历史时间轴与 Track Changes 红蓝修订" : "Version History Timeline & Track Changes"}</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <input class="field-input" id="snapLabelInput" aria-label="Version snapshot label" type="text" style="flex:1;min-width:170px;" placeholder="${zh ? "快照标签，如 v2 · Rebuttal 修订" : "Snapshot label, e.g. v2 · Rebuttal Revision"}"/>
            <button class="btn btn-primary btn-sm" type="button" id="saveSnapshotBtn">${zh ? "保存 SHA-256 快照" : "Save Snapshot"}</button>
          </div>
          <div id="snapshotListHost"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button class="btn btn-outline btn-sm" type="button" id="dlTrackDiffBtn" disabled>${zh ? "下载修订 .diff" : "Download .diff"}</button>
            <button class="btn btn-outline btn-sm" type="button" id="dlLatexdiffBtn" disabled>${zh ? "下载 latexdiff .tex" : "Download latexdiff .tex"}</button>
            <button class="btn btn-outline btn-sm" type="button" id="dlReviewBundleBtn">${zh ? "导出审稿记录包 .json" : "Export Review Bundle .json"}</button>
          </div>
          <div id="tcDiffSummary" style="margin-top:8px;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);"></div>
          <div class="tc-diff-box" id="tcDiffOutput" hidden></div>
        </div>
      </div>
    </section>

    <div id="toolStatus"></div>

    <div class="studio-split">
      <div class="studio-pane">
        <div class="studio-pane-head">
          <strong>${t("st_editor_h")}</strong>
          <span id="studioCursorMeta" style="font-family:var(--font-mono);color:var(--ink-3);">Ln 1 · LaTeX</span>
        </div>
        <textarea class="studio-editor-area" id="studioSourceInput" spellcheck="false" aria-label="LaTeX or Typst manuscript source"></textarea>
        <div class="studio-status-strip">
          <span id="studioStatsMeta">0 words · 0 sections · 0 equations</span>
          <span id="studioDiagMeta">0 lint errors</span>
        </div>
      </div>

      <div class="studio-pane" id="livePdfPreview">
        <div class="studio-pane-head">
          <strong>${t("st_preview_h")}</strong>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" type="button" id="viewTypesetBtn" style="padding:4px 9px;font-size:12px;">${t("st_view_typeset")}</button>
            <button class="btn btn-outline btn-sm" type="button" id="viewCanvasBtn" style="padding:4px 9px;font-size:12px;">${t("st_view_canvas")}</button>
            <span id="studioCompileMeta" style="font-family:var(--font-mono);color:var(--accent);font-size:11.5px;">0 B uploaded</span>
          </div>
        </div>
        <div class="studio-preview-stage" id="studioPreviewStage">
          <div id="liveTypesetHost"></div>
          <div class="pdf-canvas-wrap" id="liveCanvasHost" hidden>
            <div class="pdf-canvas-pager">
              <button class="btn btn-outline btn-sm" type="button" id="pdfPrevPageBtn">← Prev</button>
              <span id="pdfPageIndicator">Page 1 / 1</span>
              <button class="btn btn-outline btn-sm" type="button" id="pdfNextPageBtn">Next →</button>
            </div>
            <canvas id="livePdfCanvas"></canvas>
          </div>
        </div>
        <div class="studio-status-strip">
          <span id="studioPdfShaMeta">${zh ? "按需懒加载 pdf-lib · 首屏 0 KB 阻塞" : "On-demand pdf-lib compilation · 0 KB initial blocking JS"}</span>
          <span>0 B uploaded</span>
        </div>
      </div>
    </div>

    <div id="studioPreflightResult"></div>
  </main>`;
}

function renderToolPage(rawTool) {
  const tool = localizeTool(rawTool);
  if (tool.id === "live-studio") {
    return renderLiveStudio(rawTool);
  }
  if (tool.id === "venue-preflight") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="pdfDropzone">
        ${tool.dropArt}
        <h2>${t("vp_drop_h")}</h2>
        <p>${t("vp_drop_p")}</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">${t("vp_sel_pdf")}<input id="pdfFileInput" type="file" accept="${IOS_PDF_ACCEPT}" aria-label="${t("vp_sel_pdf")}" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadBadSampleBtn">${t("vp_bad_btn")}</button>
          <button class="btn btn-outline" type="button" id="loadGoodSampleBtn">${t("vp_good_btn")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`,
      `<div class="panel">
        <h3>${t("vp_venue_h")}</h3>
        <label class="field-label" for="venueSelect">${t("vp_venue_lbl")}</label>
        <select class="field-select" id="venueSelect" aria-label="${t("vp_venue_lbl")}">
          ${Object.values(VENUE_SPECS).map((v) => `<option value="${v.id}">${esc(v.label)} (${esc(v.paper)}, ${v.minLeftIn} in ${t("vp_margins")})</option>`).join("")}
        </select>
        <p id="venueNote" style="margin:10px 0 0;font-size:12.5px;color:var(--ink-3);">${esc(VENUE_SPECS.neurips.note)}</p>
      </div>`
    );
  }

  if (tool.id === "bibtex-audit") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="bibDropzone" style="text-align:left;padding:20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            ${tool.dropArt}
            <div>
              <h2 style="margin:0;">${t("bib_h")}</h2>
              <p style="margin:2px 0 0;">${t("bib_p")}</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm">${t("bib_upload")}<input id="bibFileInput" type="file" accept="${IOS_BIB_ACCEPT}" aria-label="${t("bib_upload")}" hidden/></label>
            <button class="btn btn-outline btn-sm" type="button" id="loadBibSampleBtn">${t("bib_sample")}</button>
          </div>
        </div>
        <textarea class="field-textarea" id="bibInput" aria-label="${t("bib_h")}" spellcheck="false" placeholder="@inproceedings{key, ...}"></textarea>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" type="button" id="runBibAuditBtn">${t("bib_run")}</button>
          <button class="btn btn-outline" type="button" id="downloadCleanBibBtn" disabled>${t("bib_dl_clean")}</button>
          <button class="btn btn-outline" type="button" id="downloadBibDiffBtn" disabled>${t("bib_dl_diff")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`
    );
  }

  if (tool.id === "arxiv-pack") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="arxivDropzone">
        ${tool.dropArt}
        <h2>${t("arxiv_h")}</h2>
        <p>${t("arxiv_p")}</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">${t("arxiv_sel")}<input id="arxivFileInput" type="file" multiple accept="${IOS_ARXIV_ACCEPT}" aria-label="${t("arxiv_sel")}" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadArxivSampleBtn">${t("arxiv_sample")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`,
      `<div class="panel">
        <h3>${t("arxiv_rules_h")}</h3>
        <ul class="step-list">
          <li><span class="step-num">1</span><span>${t("arxiv_r1")}</span></li>
          <li><span class="step-num">2</span><span>${t("arxiv_r2")}</span></li>
          <li><span class="step-num">3</span><span>${t("arxiv_r3")}</span></li>
          <li><span class="step-num">4</span><span>${t("arxiv_r4")}</span></li>
        </ul>
      </div>`
    );
  }

  if (tool.id === "blind-anonymize") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="blindDropzone">
        ${tool.dropArt}
        <h2>${t("blind_h")}</h2>
        <p>${t("blind_p")}</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">${t("vp_sel_pdf")}<input id="blindFileInput" type="file" accept="${IOS_PDF_ACCEPT}" aria-label="${t("vp_sel_pdf")}" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadBlindSampleBtn">${t("blind_sample")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`
    );
  }

  if (tool.id === "latex-lint") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="texDropzone" style="text-align:left;padding:20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            ${tool.dropArt}
            <div>
              <h2 style="margin:0;">${t("tex_h")}</h2>
              <p style="margin:2px 0 0;">${t("tex_p")}</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm">${t("tex_upload")}<input id="texFileInput" type="file" accept="${IOS_TEX_ACCEPT}" aria-label="${t("tex_upload")}" hidden/></label>
            <button class="btn btn-outline btn-sm" type="button" id="loadTexSampleBtn">${t("bib_sample")}</button>
          </div>
        </div>
        <textarea class="field-textarea" id="texInput" aria-label="${t("tex_h")}" spellcheck="false" placeholder="\\documentclass{article}..."></textarea>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" type="button" id="runTexLintBtn">${t("tex_run")}</button>
          <button class="btn btn-outline" type="button" id="downloadTexDiffBtn" disabled>${t("bib_dl_diff")}</button>
          <button class="btn btn-outline" type="button" id="downloadFixedTexBtn" disabled>${t("tex_dl_fixed")}</button>
          <button class="btn btn-outline" type="button" id="copyFixCmdBtn" disabled>${t("tex_copy")}</button>
          <button class="btn btn-outline" type="button" id="openLintInStudioBtn">${t("st_open_studio_from_lint")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`
    );
  }

  if (tool.id === "figure-check") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="figDropzone">
        ${tool.dropArt}
        <h2>${t("fig_h")}</h2>
        <p>${t("fig_p")}</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">${t("fig_sel")}<input id="figFileInput" type="file" accept="${IOS_IMG_ACCEPT}" aria-label="${t("fig_sel")}" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadHighFigBtn">${t("fig_high")}</button>
          <button class="btn btn-outline" type="button" id="loadLowFigBtn">${t("fig_low")}</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`,
      `<div class="panel">
        <h3>${t("fig_w_h")}</h3>
        <label class="field-label" for="figWidthIn">${t("fig_w_lbl")}</label>
        <input class="field-input" id="figWidthIn" aria-label="${t("fig_w_lbl")}" type="number" min="1" max="12" step="0.25" value="5.5"/>
        <p style="margin:8px 0 0;font-size:12.5px;color:var(--ink-3);">${t("fig_w_note")}</p>
      </div>`
    );
  }

  // citation-pack
  return renderToolShell(
    tool,
    `<div class="panel">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        ${tool.dropArt}
        <div>
          <h3 style="margin:0;">${t("pack_h")}</h3>
          <p style="margin:2px 0 0;font-size:13px;color:var(--ink-2);">${t("pack_p")}</p>
        </div>
      </div>
      <div class="pack-grid-2">
        <div>
          <label class="field-label" for="packVenue">${t("pack_venue_lbl")}</label>
          <select class="field-select" id="packVenue" aria-label="${t("pack_venue_lbl")}">
            ${Object.values(VENUE_SPECS).map((v) => `<option value="${v.id}">${esc(v.label)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="field-label" for="packTitle">${t("pack_title_lbl")}</label>
          <input class="field-input" id="packTitle" aria-label="${t("pack_title_lbl")}" type="text" value="Scalable Spectral Solvers for Stiff Systems"/>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <label class="btn btn-outline btn-sm">${t("pack_attach")}<input id="packPdfInput" type="file" accept="${IOS_PDF_ACCEPT}" aria-label="${t("pack_attach")}" hidden/></label>
        <span id="packShaLabel" style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);">${t("pack_no_pdf")}</span>
      </div>
    </div>
    <div class="panel">
      <h3>${t("pack_chk_h")}</h3>
      <ul class="checklist-ul" id="packChecklist"></ul>
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" type="button" id="genManifestBtn">${t("pack_gen")}</button>
        <button class="btn btn-outline" type="button" id="downloadManifestBtn" disabled>${t("pack_dl")}</button>
      </div>
    </div>
    <div id="toolResult"></div>`
  );
}

function setStatus(msg, isError = false) {
  const el = document.getElementById("toolStatus");
  if (!el) return;
  el.innerHTML = `<div class="toast-bar ${isError ? "error" : ""}">${esc(msg)}</div>`;
}

function wireDropzone(el, onFile) {
  if (!el) return;
  ["dragenter", "dragover"].forEach((ev) => {
    el.addEventListener(ev, (e) => {
      e.preventDefault();
      el.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((ev) => {
    el.addEventListener(ev, (e) => {
      e.preventDefault();
      el.classList.remove("dragover");
    });
  });
  el.addEventListener("drop", (e) => {
    const f = e.dataTransfer?.files?.[0];
    if (f) onFile(f);
  });
}

function bindHome() {
  const panes = document.getElementById("paperDualPanes");
  const editor = document.getElementById("home-paper-editor");
  const fileIn = document.getElementById("heroPdfInput");
  const browseBtn = document.getElementById("paperHomeBrowseBtn");
  const runBtn = document.getElementById("heroRunNeuripsBtn");
  const out = document.getElementById("heroDeskOutput");
  if (!out) return;

  const refreshRight = () => {
    out.innerHTML = renderPaperRightPanelInner();
  };

  async function inspectIncomingFile(f) {
    if (!f) return;
    const nameLow = (f.name || "").toLowerCase();
    if (nameLow.endsWith(".pdf")) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      out.innerHTML = `<div class="pp-summary-row"><span>Measuring ${esc(f.name)}…</span></div>`;
      try {
        const venueKey = homePaperState.venue === "arxiv" ? "neurips" : homePaperState.venue;
        homePaperState.pdfReport = await runVenuePreflight(bytes, venueKey);
        homePaperState.pdfName = f.name;
        refreshRight();
      } catch (err) {
        out.innerHTML = `<div class="toast-bar error">Could not inspect PDF: ${esc(err.message)}</div>`;
      }
      return;
    }
    const text = await f.text();
    homePaperState.pdfReport = null;
    if (nameLow.endsWith(".bib")) {
      homePaperState.tab = "bib";
      homePaperState.bibSource = text;
    } else {
      homePaperState.tab = "tex";
      homePaperState.texSource = text;
    }
    if (editor) editor.textContent = text;
    document.querySelectorAll("[data-paper-tab]").forEach((b) => {
      const active = b.dataset.paperTab === homePaperState.tab;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    refreshRight();
  }

  document.querySelectorAll("[data-paper-venue]").forEach((btn) => {
    btn.addEventListener("click", () => {
      homePaperState.venue = btn.dataset.paperVenue || "neurips";
      homePaperState.pdfReport = null;
      document.querySelectorAll("[data-paper-venue]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      refreshRight();
    });
  });

  document.querySelectorAll("[data-paper-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      homePaperState.tab = btn.dataset.paperTab || "tex";
      homePaperState.pdfReport = null;
      if (editor) editor.textContent = homePaperState.tab === "bib" ? homePaperState.bibSource : homePaperState.texSource;
      document.querySelectorAll("[data-paper-tab]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      refreshRight();
    });
  });

  editor?.addEventListener("input", () => {
    homePaperState.pdfReport = null;
    const val = editor.innerText || "";
    if (homePaperState.tab === "bib") homePaperState.bibSource = val;
    else homePaperState.texSource = val;
    refreshRight();
  });

  browseBtn?.addEventListener("click", () => fileIn?.click());
  fileIn?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) inspectIncomingFile(f);
  });

  if (panes) {
    panes.addEventListener("dragover", (e) => { e.preventDefault(); });
    panes.addEventListener("drop", (e) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) inspectIncomingFile(f);
    });
  }

  runBtn?.addEventListener("click", async () => {
    const sample = await generateSamplePaperPdf("neurips_violation");
    const venueKey = homePaperState.venue === "arxiv" ? "neurips" : homePaperState.venue;
    homePaperState.pdfReport = await runVenuePreflight(sample.bytes, venueKey);
    homePaperState.pdfName = sample.name;
    refreshRight();
  });
}

function bindVenuePreflight() {
  let currentBytes = null;
  let currentName = "";
  const venueSelect = document.getElementById("venueSelect");
  const venueNote = document.getElementById("venueNote");

  async function execute(bytes, name) {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    try {
      currentBytes = bytes;
      currentName = name;
      setStatus(`Scanning ${name} locally with pdf-lib + pdf.js…`);
      const report = await runVenuePreflight(bytes, venueSelect.value);
      const pillCls = report.summary.failed === 0 ? "pill-ok" : "pill-bad";
      setStatus(`Completed in browser RAM (${name}, 0 B uploaded).`);
      document.getElementById("toolResult").innerHTML = `
        <div class="result-box">
          <div class="result-head">
            <strong>${esc(report.venue)} Preflight — ${esc(name)}</strong>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="pill ${pillCls}">${report.summary.verdict} (${report.summary.passed} pass / ${report.summary.failed} fail)</span>
              <button class="btn btn-outline btn-sm" id="dlPreflightJson" type="button">Export JSON</button>
            </div>
          </div>
          <div class="result-body">
            <div class="metric-row">
              <div class="metric-cell"><span>Paper</span><strong>${esc(report.paper.detected)}</strong></div>
              <div class="metric-cell"><span>Pages</span><strong>${report.pageCount}</strong></div>
              <div class="metric-cell"><span>Layout hint</span><strong>${esc(report.layoutHint)}</strong></div>
              <div class="metric-cell"><span>Uploaded</span><strong>0 B</strong></div>
            </div>
            <table class="audit-table">
              <thead><tr><th>Check</th><th>Status</th><th>Measured</th><th>Expected</th></tr></thead>
              <tbody>
                ${report.checks.map((c) => `
                  <tr>
                    <td>${esc(c.label)}</td>
                    <td><span class="pill ${c.status === "pass" ? "pill-ok" : c.status === "warn" ? "pill-warn" : "pill-bad"}">${c.status.toUpperCase()}</span></td>
                    <td><code>${esc(c.measured)}</code></td>
                    <td>${esc(c.expected)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            <div style="margin-top:12px;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);">SHA-256: ${esc(report.sha256)}</div>
          </div>
        </div>`;
      document.getElementById("dlPreflightJson").addEventListener("click", () => {
        downloadBlob(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }), `preflight_${report.venueId}.json`);
      });
    } catch (err) {
      setStatus(`Preflight failed: ${err.message}`, true);
    }
  }

  venueSelect.addEventListener("change", () => {
    venueNote.textContent = VENUE_SPECS[venueSelect.value]?.note || "";
    if (currentBytes) execute(currentBytes, currentName);
  });
  document.getElementById("pdfFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  wireDropzone(document.getElementById("pdfDropzone"), async (f) => {
    execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  document.getElementById("loadBadSampleBtn").addEventListener("click", async () => {
    const s = await generateSamplePaperPdf("neurips_violation");
    execute(s.bytes, s.name);
  });
  document.getElementById("loadGoodSampleBtn").addEventListener("click", async () => {
    venueSelect.value = "ieee";
    venueNote.textContent = VENUE_SPECS.ieee.note;
    const s = await generateSamplePaperPdf("ieee_clean");
    execute(s.bytes, s.name);
  });
}

function bindBibtexAudit() {
  const input = document.getElementById("bibInput");
  const dlBtn = document.getElementById("downloadCleanBibBtn");
  const diffBtn = document.getElementById("downloadBibDiffBtn");
  let lastClean = "";
  let lastDiff = "";

  function run() {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    const res = auditBibtex(input.value);
    lastClean = res.cleanedBib;
    lastDiff = res.unifiedDiff || "";
    dlBtn.disabled = !lastClean;
    if (diffBtn) diffBtn.disabled = !lastDiff;
    setStatus(`Parsed ${res.stats.entries} entries locally (${res.stats.errors} errors, ${res.stats.warnings} warnings, ${res.stats.protectedTerms} proper nouns auto-protected).`);
    document.getElementById("toolResult").innerHTML = `
      <div class="result-box">
        <div class="result-head">
          <strong>BibTeX Audit Report</strong>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="pill ${res.stats.errors === 0 ? "pill-ok" : "pill-bad"}">${res.stats.duplicates} duplicates · ${res.stats.errors} errors</span>
            ${lastDiff ? `<button class="btn btn-primary btn-sm" id="resDlBibDiffBtn" type="button">Download Fix .diff Patch</button>` : ""}
          </div>
        </div>
        <div class="result-body">
          <div class="metric-row">
            <div class="metric-cell"><span>Entries</span><strong>${res.stats.entries}</strong></div>
            <div class="metric-cell"><span>Duplicates</span><strong>${res.stats.duplicates}</strong></div>
            <div class="metric-cell"><span>Warnings</span><strong>${res.stats.warnings}</strong></div>
            <div class="metric-cell"><span>Braced terms</span><strong>${res.stats.protectedTerms}</strong></div>
          </div>
          <table class="audit-table">
            <thead><tr><th>Key</th><th>Severity</th><th>Rule</th><th>Detail</th></tr></thead>
            <tbody>
              ${res.issues.length === 0 ? `<tr><td colspan="4">All entries clean.</td></tr>` : res.issues.map((it) => `
                <tr>
                  <td><code>${esc(it.key)}</code></td>
                  <td><span class="pill ${it.severity === "error" ? "pill-bad" : "pill-warn"}">${it.severity.toUpperCase()}</span></td>
                  <td><code>${esc(it.rule)}</code></td>
                  <td>${esc(it.msg)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Unified Auto-Fix Patch (.diff)</h3>
          <pre class="code-out">${formatDiffHtml(lastDiff)}</pre>
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Cleaned .bib preview</h3>
          <pre class="code-out">${esc(res.cleanedBib || "(empty)")}</pre>
        </div>
      </div>`;
    document.getElementById("resDlBibDiffBtn")?.addEventListener("click", () => {
      if (lastDiff) downloadBlob(new Blob([lastDiff], { type: "text/x-diff;charset=utf-8" }), "references_autofix.diff");
    });
  }

  document.getElementById("loadBibSampleBtn").addEventListener("click", () => {
    input.value = SAMPLE_BIBTEX;
    run();
  });
  document.getElementById("bibFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) {
      input.value = await f.text();
      run();
    }
  });
  document.getElementById("runBibAuditBtn").addEventListener("click", run);
  dlBtn.addEventListener("click", () => {
    if (lastClean) downloadBlob(new Blob([lastClean], { type: "text/plain;charset=utf-8" }), "references_cleaned.bib");
  });
  diffBtn?.addEventListener("click", () => {
    if (lastDiff) downloadBlob(new Blob([lastDiff], { type: "text/x-diff;charset=utf-8" }), "references_autofix.diff");
  });
}

function bindArxivPack() {
  const drop = document.getElementById("arxivDropzone");
  const fileIn = document.getElementById("arxivFileInput");
  const sampleBtn = document.getElementById("loadArxivSampleBtn");

  async function execute(files) {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    try {
      setStatus(`Auditing ${files.length} bundle files and building POSIX ustar .tar in RAM…`);
      const res = await runArxivTarballPreflight(files);
      const pillCls = res.summary.failed === 0 ? "pill-ok" : "pill-bad";
      setStatus(`Packed ${res.packedFiles.length} clean files into ${res.tarTotalBytes.toLocaleString()} B POSIX ustar archive (0 B uploaded).`);
      document.getElementById("toolResult").innerHTML = `
        <div class="result-box">
          <div class="result-head">
            <strong>arXiv &amp; IEEE eXpress Tarball Preflight</strong>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="pill ${pillCls}">${esc(res.summary.verdict)} (${res.summary.passed} pass / ${res.summary.warned} auto-fixed / ${res.summary.failed} fail)</span>
              <button class="btn btn-primary btn-sm" id="downloadArxivTarBtn" type="button">Download Clean .tar</button>
            </div>
          </div>
          <div class="result-body">
            <div class="metric-row">
              <div class="metric-cell"><span>Packed files</span><strong>${res.packedFiles.length}</strong></div>
              <div class="metric-cell"><span>Tarball size</span><strong>${(res.tarTotalBytes / 1024).toFixed(1)} KB</strong></div>
              <div class="metric-cell"><span>POSIX blocks</span><strong>${res.tarBlockCount} × 512 B</strong></div>
              <div class="metric-cell"><span>Uploaded</span><strong>0 B</strong></div>
            </div>
            <table class="audit-table">
              <thead><tr><th>Rule</th><th>Status</th><th>Measured</th><th>Requirement</th></tr></thead>
              <tbody>
                ${res.checks.map((c) => `
                  <tr>
                    <td>${esc(c.label)}</td>
                    <td><span class="pill ${c.status === "pass" ? "pill-ok" : c.status === "warn" ? "pill-warn" : "pill-bad"}">${c.status.toUpperCase()}</span></td>
                    <td><code>${esc(c.measured)}</code></td>
                    <td>${esc(c.expected)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            <h3 style="margin:16px 0 8px;font-size:13.5px;">Verified POSIX ustar archive entries (arxiv_submission_ready.tar)</h3>
            <table class="audit-table">
              <thead><tr><th>Archive Path</th><th>Payload Size</th><th>Header Checksum (Octal)</th></tr></thead>
              <tbody>
                ${res.tarVerify.entries.map((e) => `
                  <tr>
                    <td><code>${esc(e.name)}</code></td>
                    <td><code>${e.size.toLocaleString()} B</code></td>
                    <td><code>0${esc(e.checksumOctal)}</code></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            <div style="margin-top:12px;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);">TAR SHA-256: ${esc(res.tarSha256)}</div>
          </div>
        </div>`;
      document.getElementById("downloadArxivTarBtn").addEventListener("click", () => {
        downloadBlob(new Blob([res.tarBytes], { type: "application/x-tar" }), "arxiv_submission_ready.tar");
      });
    } catch (err) {
      setStatus(`arXiv preflight failed: ${err.message}`, true);
    }
  }

  async function readFileList(fileList) {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    const bundle = [];
    for (const f of arr) {
      bundle.push({ name: f.webkitRelativePath || f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
    }
    execute(bundle);
  }

  fileIn?.addEventListener("change", (e) => readFileList(e.target.files));
  if (drop) {
    ["dragenter", "dragover"].forEach((ev) => {
      drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("dragover"); });
    });
    ["dragleave", "drop"].forEach((ev) => {
      drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("dragover"); });
    });
    drop.addEventListener("drop", (e) => readFileList(e.dataTransfer?.files));
  }
  sampleBtn?.addEventListener("click", async () => {
    const bundle = await generateSampleArxivBundle();
    execute(bundle);
  });
}

function bindBlindAnonymize() {
  async function execute(bytes, name) {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    try {
      setStatus(`Scanning metadata and body text of ${name} locally…`);
      const res = await runBlindAnonymize(bytes, { strip: true });
      const total = res.metadataFindings.length + res.textLeaks.length;
      setStatus(`Stripped ${res.metadataFindings.length} PDF metadata fields in RAM. Found ${res.textLeaks.length} body text cues to review manually.`);
      document.getElementById("toolResult").innerHTML = `
        <div class="result-box">
          <div class="result-head">
            <strong>Double-Blind Report — ${esc(name)}</strong>
            <button class="btn btn-primary btn-sm" id="dlCleanPdfBtn" type="button">Download Stripped PDF</button>
          </div>
          <div class="result-body">
            <div class="metric-row">
              <div class="metric-cell"><span>Metadata leaks</span><strong>${res.metadataFindings.length}</strong></div>
              <div class="metric-cell"><span>Text leaks</span><strong>${res.textLeaks.length}</strong></div>
              <div class="metric-cell"><span>Total flags</span><strong>${total}</strong></div>
              <div class="metric-cell"><span>Pages</span><strong>${res.pageCount}</strong></div>
            </div>
            <table class="audit-table">
              <thead><tr><th>Source</th><th>Type</th><th>Detected value</th></tr></thead>
              <tbody>
                ${res.metadataFindings.map((m) => `<tr><td>Metadata</td><td><span class="pill pill-bad">${esc(m.field)}</span></td><td>${esc(m.value)}</td></tr>`).join("")}
                ${res.textLeaks.map((l) => `<tr><td>Page ${l.page}</td><td><span class="pill pill-warn">${esc(l.kind)}</span></td><td><code>${esc(l.snippet)}</code></td></tr>`).join("")}
                ${total === 0 ? `<tr><td colspan="3">No identifying metadata or body text cues detected.</td></tr>` : ""}
              </tbody>
            </table>
            <div style="margin-top:14px;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2);display:grid;gap:4px;">
              <div>BEFORE SHA-256: ${esc(res.beforeSha)}</div>
              <div>AFTER  SHA-256: ${esc(res.afterSha)}</div>
            </div>
          </div>
        </div>`;
      document.getElementById("dlCleanPdfBtn").addEventListener("click", () => {
        downloadBlob(new Blob([res.cleanBytes], { type: "application/pdf" }), name.replace(/\.pdf$/i, "") + "_blind_clean.pdf");
      });
    } catch (err) {
      setStatus(`Anonymization failed: ${err.message}`, true);
    }
  }

  document.getElementById("blindFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  wireDropzone(document.getElementById("blindDropzone"), async (f) => {
    execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  document.getElementById("loadBlindSampleBtn").addEventListener("click", async () => {
    const s = await generateSamplePaperPdf("neurips_violation");
    execute(s.bytes, s.name);
  });
}

function bindLatexLint() {
  const input = document.getElementById("texInput");
  const copyBtn = document.getElementById("copyFixCmdBtn");
  const diffBtn = document.getElementById("downloadTexDiffBtn");
  const fixedBtn = document.getElementById("downloadFixedTexBtn");
  let lastFixes = "";
  let lastDiff = "";
  let lastFixedTex = "";

  function run() {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    const res = lintLatex(input.value);
    lastFixes = res.fixCommands;
    lastDiff = res.unifiedDiff || "";
    lastFixedTex = res.fixedTex || "";
    copyBtn.disabled = !lastFixes;
    if (diffBtn) diffBtn.disabled = !lastDiff;
    if (fixedBtn) fixedBtn.disabled = !lastFixedTex;
    setStatus(`Scanned ${res.lineCount} lines (${res.errors} errors, ${res.warnings} warnings, ${res.autoFixCount} deterministic auto-fixes staged in .diff patch).`);
    document.getElementById("toolResult").innerHTML = `
      <div class="result-box">
        <div class="result-head">
          <strong>LaTeX Lint &amp; Auto-Fix Patch</strong>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="pill ${res.errors === 0 ? "pill-warn" : "pill-bad"}">${res.findings.length} items · ${res.autoFixCount} auto-fixed</span>
            ${lastDiff ? `<button class="btn btn-primary btn-sm" id="resDlTexDiffBtn" type="button">Download Fix .diff Patch</button>` : ""}
            ${lastFixedTex ? `<button class="btn btn-outline btn-sm" id="resDlFixedTexBtn" type="button">Download Fixed .tex</button>` : ""}
          </div>
        </div>
        <div class="result-body">
          <table class="audit-table">
            <thead><tr><th>Line</th><th>Severity</th><th>Rule</th><th>Message</th></tr></thead>
            <tbody>
              ${res.findings.length === 0 ? `<tr><td colspan="4">Zero issues detected.</td></tr>` : res.findings.map((f) => `
                <tr>
                  <td><code>L${f.line}</code></td>
                  <td><span class="pill ${f.severity === "error" ? "pill-bad" : f.severity === "warn" ? "pill-warn" : "pill-info"}">${f.severity.toUpperCase()}</span></td>
                  <td><code>${esc(f.rule)}</code></td>
                  <td>${esc(f.msg)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Unified Auto-Fix Patch (.diff)</h3>
          <pre class="code-out">${formatDiffHtml(lastDiff)}</pre>
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Copyable fix checklist</h3>
          <pre class="code-out">${esc(res.fixCommands || "No fixes needed.")}</pre>
        </div>
      </div>`;
    document.getElementById("resDlTexDiffBtn")?.addEventListener("click", () => {
      if (lastDiff) downloadBlob(new Blob([lastDiff], { type: "text/x-diff;charset=utf-8" }), "manuscript_autofix.diff");
    });
    document.getElementById("resDlFixedTexBtn")?.addEventListener("click", () => {
      if (lastFixedTex) downloadBlob(new Blob([lastFixedTex], { type: "text/plain;charset=utf-8" }), "main_fixed.tex");
    });
  }

  document.getElementById("loadTexSampleBtn").addEventListener("click", () => {
    input.value = SAMPLE_LATEX;
    run();
  });
  document.getElementById("texFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) {
      input.value = await f.text();
      run();
    }
  });
  document.getElementById("runTexLintBtn").addEventListener("click", run);
  diffBtn?.addEventListener("click", () => {
    if (lastDiff) downloadBlob(new Blob([lastDiff], { type: "text/x-diff;charset=utf-8" }), "manuscript_autofix.diff");
  });
  fixedBtn?.addEventListener("click", () => {
    if (lastFixedTex) downloadBlob(new Blob([lastFixedTex], { type: "text/plain;charset=utf-8" }), "main_fixed.tex");
  });
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastFixes);
      setStatus("Fix commands copied to clipboard.");
    } catch {
      setStatus("Select and copy the fix list below.");
    }
  });
  document.getElementById("openLintInStudioBtn")?.addEventListener("click", () => {
    try {
      sessionStorage.setItem("kova_paper_handoff_tex", input.value || SAMPLE_LATEX);
    } catch {}
    window.location.href = linkTo("live-studio");
  });
}

function bindLiveStudio() {
  const sourceEl = document.getElementById("studioSourceInput");
  const syntaxEl = document.getElementById("studioSyntaxSelect");
  const venueEl = document.getElementById("studioVenueSelect");
  const marginToggleEl = document.getElementById("studioMarginToggle");
  const typesetHost = document.getElementById("liveTypesetHost");
  const canvasHost = document.getElementById("liveCanvasHost");
  const canvasEl = document.getElementById("livePdfCanvas");
  const compileMetaEl = document.getElementById("studioCompileMeta");
  const pdfShaMetaEl = document.getElementById("studioPdfShaMeta");
  const statsMetaEl = document.getElementById("studioStatsMeta");
  const diagMetaEl = document.getElementById("studioDiagMeta");
  const cursorMetaEl = document.getElementById("studioCursorMeta");
  const compileBtn = document.getElementById("studioCompilePdfBtn");
  const dlPdfBtn = document.getElementById("studioDownloadPdfBtn");
  const dlSrcBtn = document.getElementById("studioDownloadSrcBtn");
  const preflightBtn = document.getElementById("studioRunPreflightBtn");
  const preflightHost = document.getElementById("studioPreflightResult");

  if (!sourceEl || !typesetHost) return;

  const COMMENTS_STORAGE_KEY = "kova_paper_studio_comments_v1";
  let activeTemplateId = templateGallery[0].id;
  let lastCompile = null;
  let compiledPdfBytes = null;
  let compiledPdfDoc = null;
  let currentPdfPage = 1;
  let previewMode = "typeset";
  let snapshots = [];
  let activeCompareSnapId = null;
  let lastTrackDiff = null;
  let comments = [];

  try {
    const savedC = localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (savedC) comments = JSON.parse(savedC);
  } catch {}
  if (!Array.isArray(comments) || !comments.length) {
    comments = versionHistoryTimeline.createDefaultComments(activeTemplateId);
  }

  function persistComments() {
    try { localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments)); } catch {}
  }

  function insertAtCursor(snippet) {
    const val = sourceEl.value;
    let start = sourceEl.selectionStart ?? val.length;
    let end = sourceEl.selectionEnd ?? val.length;
    const endDocIdx = val.lastIndexOf("\\end{document}");
    // Keep inserted equations/tables inside the document body if cursor is at/past \end{document}
    if (endDocIdx >= 0 && start >= endDocIdx) {
      start = endDocIdx;
      end = endDocIdx;
    }
    const before = val.slice(0, start);
    const after = val.slice(end);
    sourceEl.value = before + snippet + after;
    const nextPos = start + snippet.length;
    sourceEl.focus();
    sourceEl.setSelectionRange(nextPos, nextPos);
    schedulePreview();
    updateCursorMeta();
  }

  function updateCursorMeta() {
    const pos = sourceEl.selectionStart || 0;
    const lineNum = sourceEl.value.slice(0, pos).split(/\r?\n/).length;
    const synLabel = lastCompile?.syntax === "typst" ? "Typst" : "LaTeX";
    if (cursorMetaEl) cursorMetaEl.textContent = `Ln ${lineNum} · ${synLabel}`;
    const lineInput = document.getElementById("newCommentLine");
    if (lineInput && document.activeElement !== lineInput) lineInput.value = String(lineNum);
  }

  function jumpToLine(lineNo) {
    const lines = sourceEl.value.split(/\r?\n/);
    const idx = Math.max(0, Math.min(lines.length - 1, Number(lineNo) - 1));
    let offset = 0;
    for (let i = 0; i < idx; i++) offset += lines[i].length + 1;
    sourceEl.focus();
    sourceEl.setSelectionRange(offset, offset + (lines[idx]?.length || 0));
    updateCursorMeta();
  }

  async function refreshPreview() {
    const src = sourceEl.value;
    const opts = {
      syntax: syntaxEl.value,
      venueId: venueEl.value,
      showMarginGuides: marginToggleEl.checked,
      emitBinaryPdf: false,
    };
    const res = opts.syntax === "typst"
      ? await compileTexToPdf(src, { ...opts, syntax: "typst" })
      : await compileTexToPdf(src, opts);
    lastCompile = res;
    typesetHost.innerHTML = res.previewHtml;
    const st = res.docIr.stats;
    if (statsMetaEl) {
      statsMetaEl.textContent = `${st.wordCount} words · ${st.sectionCount} sections · ${st.equationCount} eqs · ${st.tableCount} tables · ~${st.estimatedPages}p`;
    }
    const diagCount = res.docIr.diagnostics?.length || 0;
    if (diagMetaEl) {
      const typstIr = res.syntax === "typst" ? typstCompiler(src, opts) : null;
      diagMetaEl.textContent = typstIr
        ? `Typst AST OK (${typstIr.stats.sectionCount} sec) · ${res.compileMs} ms`
        : `${diagCount} lint notice${diagCount === 1 ? "" : "s"} · ${res.compileMs} ms`;
    }
    if (compileMetaEl) {
      compileMetaEl.textContent = `${res.syntax.toUpperCase()} · ${res.compileMs} ms · 0 B uploaded`;
    }
    updateCursorMeta();
  }

  let previewTimer = null;
  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { refreshPreview(); }, 90);
  }

  function setPreviewMode(mode) {
    previewMode = mode;
    typesetHost.hidden = mode !== "typeset";
    canvasHost.hidden = mode !== "canvas";
  }

  async function renderPdfPageOnCanvas(pageNum) {
    if (!compiledPdfDoc || !canvasEl) return;
    const clamped = Math.max(1, Math.min(compiledPdfDoc.numPages, pageNum));
    currentPdfPage = clamped;
    const page = await compiledPdfDoc.getPage(clamped);
    const vp = page.getViewport({ scale: 1.35 });
    canvasEl.width = Math.floor(vp.width);
    canvasEl.height = Math.floor(vp.height);
    const ctx = canvasEl.getContext("2d");
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const ind = document.getElementById("pdfPageIndicator");
    if (ind) ind.textContent = `Page ${clamped} / ${compiledPdfDoc.numPages}`;
  }

  let compileInFlight = false;
  async function compileBinaryPdf({ switchToCanvas = false } = {}) {
    if (compileInFlight) return;
    compileInFlight = true;
    const compileBtn = document.getElementById("studioCompilePdfBtn");
    if (compileBtn) compileBtn.disabled = true;
    try {
      setStatus("Lazy-loading @cantoo/pdf-lib and compiling real vector PDF in browser RAM…");
      const res = await compileTexToPdf(sourceEl.value, {
        syntax: syntaxEl.value,
        venueId: venueEl.value,
        showMarginGuides: marginToggleEl.checked,
        emitBinaryPdf: true,
      });
      lastCompile = res;
      compiledPdfBytes = res.pdfBytes;
      typesetHost.innerHTML = res.previewHtml;
      dlPdfBtn.disabled = false;
      preflightBtn.disabled = false;
      if (pdfShaMetaEl) {
        pdfShaMetaEl.textContent = `PDF ${res.pageCount}p · ${(res.pdfByteLength / 1024).toFixed(1)} KB · SHA-256 ${res.pdfSha256.slice(0, 16)}…`;
      }
      if (compileMetaEl) {
        compileMetaEl.textContent = `Compiled PDF · ${res.compileMs} ms · ${res.pdfByteLength.toLocaleString()} B`;
      }
      setStatus(`Compiled ${res.pageCount}-page binary PDF (${res.pdfByteLength.toLocaleString()} B) in ${res.compileMs} ms. 0 B uploaded.`);

      if (switchToCanvas) {
        const pdfjs = await getPdfJs();
        compiledPdfDoc = await pdfjs.getDocument({ data: compiledPdfBytes.slice() }).promise;
        setPreviewMode("canvas");
        await renderPdfPageOnCanvas(1);
      } else {
        compiledPdfDoc = null;
      }
    } catch (err) {
      setStatus(`Binary PDF compile failed: ${err.message}`, true);
    } finally {
      compileInFlight = false;
      if (compileBtn) compileBtn.disabled = false;
    }
  }

  // --- Tabs ---
  document.querySelectorAll("[data-studio-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.studioTab;
      document.querySelectorAll("[data-studio-tab]").forEach((b) => {
        const on = b.dataset.studioTab === target;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      document.querySelectorAll("[data-studio-panel]").forEach((p) => {
        p.hidden = p.dataset.studioPanel !== target;
      });
    });
  });

  // --- Template Gallery ---
  async function loadTemplate(tplId, pushInitialSnap = true) {
    const tpl = templateGallery.find((x) => x.id === tplId) || templateGallery[0];
    activeTemplateId = tpl.id;
    sourceEl.value = tpl.source;
    syntaxEl.value = tpl.syntax;
    venueEl.value = tpl.venueId;
    document.querySelectorAll("[data-tpl-id]").forEach((c) => c.classList.toggle("active", c.dataset.tplId === tpl.id));
    await refreshPreview();
    if (pushInitialSnap) {
      const snap = await versionHistoryTimeline.createSnapshot(tpl.source, `v${snapshots.length + 1} · ${tpl.name}`, "Author");
      snapshots.unshift(snap);
      renderSnapshots();
    }
    setStatus(`Loaded template: ${tpl.name} (${tpl.badge}) locally.`);
  }

  document.querySelectorAll("[data-tpl-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadTemplate(btn.dataset.tplId, true);
    });
  });

  // --- Visual Equation & Booktabs Table Builder ---
  const eqInput = document.getElementById("eqBuilderInput");
  const eqStage = document.getElementById("eqPreviewStage");
  function updateEqPreview() {
    if (!eqInput || !eqStage) return;
    eqStage.innerHTML = renderMathExpressionHtml(eqInput.value);
  }
  updateEqPreview();
  eqInput?.addEventListener("input", updateEqPreview);

  document.querySelectorAll("[data-eq-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hit = EQUATION_PRESETS.find((p) => p.id === btn.dataset.eqPreset);
      if (hit && eqInput) {
        eqInput.value = hit.latex;
        updateEqPreview();
      }
    });
  });
  document.querySelectorAll("[data-eq-sym]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!eqInput) return;
      const sym = btn.dataset.eqSym || "";
      const s = eqInput.selectionStart ?? eqInput.value.length;
      const e = eqInput.selectionEnd ?? eqInput.value.length;
      eqInput.value = eqInput.value.slice(0, s) + sym + eqInput.value.slice(e);
      eqInput.focus();
      updateEqPreview();
    });
  });
  document.getElementById("insertEqBtn")?.addEventListener("click", () => {
    const rawEq = (eqInput?.value || "").trim();
    if (!rawEq) return;
    const isTypst = lastCompile?.syntax === "typst" || syntaxEl.value === "typst";
    const block = isTypst
      ? `\n$ ${rawEq} $\n`
      : `\n\\begin{equation}\\label{eq:custom_${Date.now().toString(36).slice(-3)}}\n${rawEq}\n\\end{equation}\n`;
    insertAtCursor(block);
    setStatus("Inserted equation block at editor cursor and updated live preview.");
  });
  document.getElementById("copyEqBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(eqInput?.value || "");
      setStatus("Equation LaTeX copied to clipboard.");
    } catch {
      setStatus("Select and copy the equation text directly.");
    }
  });

  // Visual Booktabs Table Editor
  const tblGrid = document.getElementById("tblVisualGrid");
  const tblCapIn = document.getElementById("tblCaptionInput");
  const tblLblIn = document.getElementById("tblLabelInput");
  const tblPreviewEl = document.getElementById("tblSnippetPreview");

  function getTableSnippet() {
    if (!tblGrid) return "";
    const headers = Array.from(tblGrid.querySelectorAll("thead th input")).map((i) => i.value.trim() || "Col");
    const rows = Array.from(tblGrid.querySelectorAll("tbody tr")).map((tr) =>
      Array.from(tr.querySelectorAll("td input")).map((i) => i.value.trim())
    );
    const isTypst = lastCompile?.syntax === "typst" || syntaxEl.value === "typst";
    return buildBooktabsTableLatex({
      caption: tblCapIn?.value.trim() || "Experimental results.",
      label: tblLblIn?.value.trim() || "tab:custom",
      headers,
      rows,
      syntax: isTypst ? "typst" : "latex",
    });
  }
  function updateTableSnippetPreview() {
    if (tblPreviewEl) tblPreviewEl.textContent = getTableSnippet();
  }
  updateTableSnippetPreview();
  tblGrid?.addEventListener("input", updateTableSnippetPreview);
  tblCapIn?.addEventListener("input", updateTableSnippetPreview);
  tblLblIn?.addEventListener("input", updateTableSnippetPreview);
  document.getElementById("tblAddRowBtn")?.addEventListener("click", () => {
    const tbody = tblGrid?.querySelector("tbody");
    const nCols = tblGrid?.querySelectorAll("thead th").length || 3;
    if (!tbody) return;
    const tr = document.createElement("tr");
    for (let i = 0; i < nCols; i++) {
      const td = document.createElement("td");
      td.innerHTML = `<input type="text" aria-label="Table cell value" value="${i === 0 ? "Variant " + (tbody.children.length + 1) : "0.0"}"/>`;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
    updateTableSnippetPreview();
  });
  document.getElementById("tblAddColBtn")?.addEventListener("click", () => {
    const theadRow = tblGrid?.querySelector("thead tr");
    if (!theadRow) return;
    const colIdx = theadRow.children.length + 1;
    const th = document.createElement("th");
    th.innerHTML = `<input type="text" aria-label="Column ${colIdx} header" value="Metric ${colIdx}"/>`;
    theadRow.appendChild(th);
    tblGrid.querySelectorAll("tbody tr").forEach((tr) => {
      const td = document.createElement("td");
      td.innerHTML = `<input type="text" aria-label="Column ${colIdx} value" value="—"/>`;
      tr.appendChild(td);
    });
    updateTableSnippetPreview();
  });
  document.getElementById("insertTblBtn")?.addEventListener("click", () => {
    const snippet = "\n" + getTableSnippet() + "\n";
    insertAtCursor(snippet);
    setStatus("Inserted Booktabs table at editor cursor and updated live preview.");
  });

  // --- Inline Review Comment Threads ---
  const commentListEl = document.getElementById("commentThreadList");
  const commentFilterEl = document.getElementById("commentFilterSelect");

  function renderComments() {
    if (!commentListEl) return;
    const flt = commentFilterEl?.value || "all";
    const visible = comments.filter((c) => flt === "all" || (flt === "open" ? c.status !== "resolved" : c.status === "resolved"));
    if (!visible.length) {
      commentListEl.innerHTML = `<p style="font-size:12.5px;color:var(--ink-3);margin:8px 0;">No comments matching filter.</p>`;
      return;
    }
    commentListEl.innerHTML = visible.map((c) => `
      <div class="comment-card ${c.status === "resolved" ? "resolved" : ""}" data-cid="${esc(c.id)}">
        <div class="comment-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button class="pill pill-info" type="button" data-jump-line="${c.line}" style="border:0;cursor:pointer;">L${c.line}</button>
            <strong>${esc(c.author)}</strong>
            <span class="pill ${c.severity === "major" ? "pill-bad" : c.severity === "minor" ? "pill-warn" : "pill-ok"}">${esc(c.severity.toUpperCase())}</span>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-toggle-resolve="${esc(c.id)}" style="padding:3px 8px;font-size:11.5px;">${c.status === "resolved" ? "Reopen" : "Resolve"}</button>
        </div>
        <p class="comment-body">${esc(c.body)}</p>
        ${c.replies?.length ? `<div class="comment-replies">${c.replies.map((r) => `<div class="comment-reply-item"><strong>${esc(r.author)}:</strong> ${esc(r.body)}</div>`).join("")}</div>` : ""}
        <div class="comment-reply-row">
          <input class="field-input" type="text" aria-label="Reply to review comment" data-reply-input="${esc(c.id)}" placeholder="Reply to thread…" style="padding:5px 8px;font-size:12px;"/>
          <button class="btn btn-outline btn-sm" type="button" data-reply-send="${esc(c.id)}" style="padding:4px 9px;font-size:11.5px;">Reply</button>
        </div>
      </div>
    `).join("");

    commentListEl.querySelectorAll("[data-jump-line]").forEach((b) => {
      b.addEventListener("click", () => jumpToLine(b.dataset.jumpLine));
    });
    commentListEl.querySelectorAll("[data-toggle-resolve]").forEach((b) => {
      b.addEventListener("click", () => {
        const hit = comments.find((x) => x.id === b.dataset.toggleResolve);
        if (hit) {
          hit.status = hit.status === "resolved" ? "open" : "resolved";
          persistComments();
          renderComments();
        }
      });
    });
    commentListEl.querySelectorAll("[data-reply-send]").forEach((b) => {
      b.addEventListener("click", () => {
        const cid = b.dataset.replySend;
        const inp = commentListEl.querySelector(`[data-reply-input="${cid}"]`);
        const text = inp?.value.trim();
        const hit = comments.find((x) => x.id === cid);
        if (hit && text) {
          hit.replies = hit.replies || [];
          hit.replies.push({ author: "Lead Author", body: text, createdAt: new Date().toISOString() });
          persistComments();
          renderComments();
        }
      });
    });
  }
  renderComments();
  commentFilterEl?.addEventListener("change", renderComments);
  document.getElementById("addCommentBtn")?.addEventListener("click", () => {
    const bodyEl = document.getElementById("newCommentBody");
    const text = bodyEl?.value.trim();
    if (!text) return;
    comments.unshift({
      id: `rev_${Date.now().toString(36)}`,
      line: Math.max(1, Number(document.getElementById("newCommentLine")?.value) || 1),
      author: document.getElementById("newCommentAuthor")?.value || "Reviewer #1",
      severity: document.getElementById("newCommentSeverity")?.value || "minor",
      status: "open",
      body: text,
      createdAt: new Date().toISOString(),
      replies: [],
    });
    bodyEl.value = "";
    persistComments();
    renderComments();
    setStatus("Added inline review comment locally.");
  });

  // --- Version History Timeline & Track Changes ---
  const snapListEl = document.getElementById("snapshotListHost");
  const tcDiffSummaryEl = document.getElementById("tcDiffSummary");
  const tcDiffOutEl = document.getElementById("tcDiffOutput");
  const dlTrackDiffBtn = document.getElementById("dlTrackDiffBtn");
  const dlLatexdiffBtn = document.getElementById("dlLatexdiffBtn");

  function runTrackCompare(snapId) {
    const snap = snapshots.find((s) => s.id === snapId);
    if (!snap) return;
    activeCompareSnapId = snapId;
    const diff = versionHistoryTimeline.compareSnapshots(snap, { source: sourceEl.value });
    lastTrackDiff = { snap, diff, latexdiffTex: buildLatexdiffTex(snap.source, sourceEl.value) };
    if (tcDiffSummaryEl) {
      tcDiffSummaryEl.textContent = `Track Changes vs "${snap.label}" (${snap.shortSha}): +${diff.addedWords} words / -${diff.deletedWords} words`;
    }
    if (tcDiffOutEl) {
      tcDiffOutEl.hidden = false;
      tcDiffOutEl.innerHTML = diff.html;
    }
    if (dlTrackDiffBtn) dlTrackDiffBtn.disabled = false;
    if (dlLatexdiffBtn) dlLatexdiffBtn.disabled = false;
  }

  function renderSnapshots() {
    if (!snapListEl) return;
    snapListEl.innerHTML = snapshots.map((s) => `
      <div class="snap-item">
        <div>
          <strong>${esc(s.label)}</strong>
          <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3);">${esc(s.shortSha)} · ${s.lineCount}L · ${s.wordCount}W</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-outline btn-sm" type="button" data-snap-compare="${esc(s.id)}" style="padding:3px 8px;font-size:11.5px;">Track Changes</button>
          <button class="btn btn-outline btn-sm" type="button" data-snap-restore="${esc(s.id)}" style="padding:3px 8px;font-size:11.5px;">Restore</button>
        </div>
      </div>
    `).join("");

    snapListEl.querySelectorAll("[data-snap-compare]").forEach((b) => {
      b.addEventListener("click", () => runTrackCompare(b.dataset.snapCompare));
    });
    snapListEl.querySelectorAll("[data-snap-restore]").forEach((b) => {
      b.addEventListener("click", () => {
        const hit = snapshots.find((x) => x.id === b.dataset.snapRestore);
        if (hit) {
          sourceEl.value = hit.source;
          refreshPreview();
          setStatus(`Restored snapshot "${hit.label}" (${hit.shortSha}).`);
        }
      });
    });
  }

  document.getElementById("saveSnapshotBtn")?.addEventListener("click", async () => {
    const lblIn = document.getElementById("snapLabelInput");
    const label = lblIn?.value.trim() || `v${snapshots.length + 1} · Revision Snapshot`;
    const snap = await versionHistoryTimeline.createSnapshot(sourceEl.value, label, "Lead Author");
    snapshots.unshift(snap);
    if (lblIn) lblIn.value = "";
    renderSnapshots();
    if (snapshots.length >= 2) runTrackCompare(snapshots[1].id);
    setStatus(`Saved SHA-256 snapshot "${snap.label}" (${snap.shortSha}) in browser RAM.`);
  });

  dlTrackDiffBtn?.addEventListener("click", () => {
    if (lastTrackDiff?.diff?.unifiedDiff !== undefined) {
      const payload = lastTrackDiff.diff.unifiedDiff || "% No line-level changes between selected snapshot and current buffer.\n";
      downloadBlob(new Blob([payload], { type: "text/x-diff;charset=utf-8" }), "rebuttal_track_changes.diff");
    }
  });
  dlLatexdiffBtn?.addEventListener("click", () => {
    if (lastTrackDiff?.latexdiffTex) {
      downloadBlob(new Blob([lastTrackDiff.latexdiffTex], { type: "text/plain;charset=utf-8" }), "manuscript_track_changes.tex");
    }
  });
  document.getElementById("dlReviewBundleBtn")?.addEventListener("click", async () => {
    const bundle = await versionHistoryTimeline.buildReviewHistoryBundle({
      manuscriptTitle: lastCompile?.docIr?.title || "Manuscript",
      syntax: lastCompile?.syntax || syntaxEl.value,
      venueId: venueEl.value,
      snapshots,
      comments,
      currentSource: sourceEl.value,
    });
    downloadBlob(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }), "kova_paper_review_history_bundle.json");
  });

  // --- Toolbar, Editor & Binary PDF Actions ---
  sourceEl.addEventListener("input", schedulePreview);
  sourceEl.addEventListener("keyup", updateCursorMeta);
  sourceEl.addEventListener("click", updateCursorMeta);
  syntaxEl.addEventListener("change", () => {
    refreshPreview();
    updateTableSnippetPreview();
  });
  venueEl.addEventListener("change", refreshPreview);
  marginToggleEl.addEventListener("change", refreshPreview);

  document.getElementById("studioFileInput")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    sourceEl.value = await f.text();
    syntaxEl.value = f.name.toLowerCase().endsWith(".typ") ? "typst" : "auto";
    await refreshPreview();
    const snap = await versionHistoryTimeline.createSnapshot(sourceEl.value, `Imported · ${f.name}`, "Author");
    snapshots.unshift(snap);
    renderSnapshots();
    setStatus(`Loaded ${f.name} locally (0 B uploaded).`);
  });

  wireDropzone(sourceEl, async (f) => {
    sourceEl.value = await f.text();
    syntaxEl.value = f.name.toLowerCase().endsWith(".typ") ? "typst" : "auto";
    await refreshPreview();
    const snap = await versionHistoryTimeline.createSnapshot(sourceEl.value, `Dropped · ${f.name}`, "Author");
    snapshots.unshift(snap);
    renderSnapshots();
    setStatus(`Dropped ${f.name} locally (0 B uploaded).`);
  });

  compileBtn?.addEventListener("click", () => {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    compileBinaryPdf({ switchToCanvas: false });
  });
  document.getElementById("viewTypesetBtn")?.addEventListener("click", () => setPreviewMode("typeset"));
  document.getElementById("viewCanvasBtn")?.addEventListener("click", async () => {
    if (!compiledPdfBytes) {
      await compileBinaryPdf({ switchToCanvas: true });
    } else if (!compiledPdfDoc) {
      const pdfjs = await getPdfJs();
      compiledPdfDoc = await pdfjs.getDocument({ data: compiledPdfBytes.slice() }).promise;
      setPreviewMode("canvas");
      await renderPdfPageOnCanvas(1);
    } else {
      setPreviewMode("canvas");
    }
  });
  document.getElementById("pdfPrevPageBtn")?.addEventListener("click", () => renderPdfPageOnCanvas(currentPdfPage - 1));
  document.getElementById("pdfNextPageBtn")?.addEventListener("click", () => renderPdfPageOnCanvas(currentPdfPage + 1));

  dlPdfBtn?.addEventListener("click", () => {
    if (compiledPdfBytes) {
      downloadBlob(new Blob([compiledPdfBytes], { type: "application/pdf" }), `kova_paper_${venueEl.value}_compiled.pdf`);
    }
  });
  dlSrcBtn?.addEventListener("click", () => {
    const ext = (lastCompile?.syntax || syntaxEl.value) === "typst" ? "typ" : "tex";
    downloadBlob(new Blob([sourceEl.value], { type: "text/plain;charset=utf-8" }), `manuscript_${venueEl.value}.${ext}`);
  });
  preflightBtn?.addEventListener("click", async () => {
    if (!compiledPdfBytes || !preflightHost) return;
    try {
      setStatus("Running venue margin & geometry preflight on compiled binary PDF…");
      const report = await runVenuePreflight(compiledPdfBytes, venueEl.value);
      const pillCls = report.summary.failed === 0 ? "pill-ok" : "pill-bad";
      preflightHost.innerHTML = `
        <div class="result-box">
          <div class="result-head">
            <strong>Compiled PDF Preflight — ${esc(report.venue)}</strong>
            <span class="pill ${pillCls}">${esc(report.summary.verdict)} (${report.summary.passed} pass / ${report.summary.failed} fail)</span>
          </div>
          <div class="result-body">
            <table class="audit-table">
              <thead><tr><th>Check</th><th>Status</th><th>Measured</th><th>Expected</th></tr></thead>
              <tbody>
                ${report.checks.map((c) => `
                  <tr>
                    <td>${esc(c.label)}</td>
                    <td><span class="pill ${c.status === "pass" ? "pill-ok" : c.status === "warn" ? "pill-warn" : "pill-bad"}">${c.status.toUpperCase()}</span></td>
                    <td><code>${esc(c.measured)}</code></td>
                    <td>${esc(c.expected)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>`;
      setStatus(`Preflight verified compiled PDF: ${report.summary.verdict} (${report.summary.passed} pass / ${report.summary.failed} fail).`);
    } catch (err) {
      setStatus(`Compiled PDF preflight failed: ${err.message}`, true);
    }
  });

  // Boot initial buffer (from lint handoff if present, else NeurIPS 2026 template)
  let handoff = "";
  try {
    handoff = sessionStorage.getItem("kova_paper_handoff_tex") || "";
    if (handoff) sessionStorage.removeItem("kova_paper_handoff_tex");
  } catch {}
  if (handoff) {
    sourceEl.value = handoff;
    refreshPreview();
    versionHistoryTimeline.createSnapshot(handoff, "v1 · Imported from LaTeX Lint", "Author").then((s) => {
      snapshots.unshift(s);
      renderSnapshots();
    });
  } else {
    loadTemplate(templateGallery[0].id, true);
  }
}

function bindFigureCheck() {
  const widthInput = document.getElementById("figWidthIn");
  let currentBytes = null;
  let currentName = "";

  async function execute(bytes, name) {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    try {
      currentBytes = bytes;
      currentName = name;
      const targetW = parseFloat(widthInput.value) || 5.5;
      setStatus(`Running DPI & Viénot 1999 colorblind simulation on ${name}…`);
      const res = await analyzeFigureAndColorblind(bytes, targetW);
      setStatus(`Measured ${res.widthPx}×${res.heightPx} px → ${res.effectiveDpi} DPI at ${res.targetWidthIn} in print width.`);
      const host = document.getElementById("toolResult");
      host.innerHTML = `
        <div class="result-box">
          <div class="result-head">
            <strong>Figure Audit — ${esc(name)}</strong>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="pill ${res.dpiPass ? "pill-ok" : "pill-bad"}">${res.effectiveDpi} DPI (${res.dpiPass ? "PASS >= 300" : "LOW RES"})</span>
              <span class="pill ${res.hasRedGreenRisk ? "pill-warn" : "pill-ok"}">${res.hasRedGreenRisk ? "RED/GREEN RISK" : "PALETTE OK"}</span>
            </div>
          </div>
          <div class="result-body">
            <div class="metric-row">
              <div class="metric-cell"><span>Format</span><strong>${esc(res.format)}</strong></div>
              <div class="metric-cell"><span>Pixels</span><strong>${res.widthPx}×${res.heightPx}</strong></div>
              <div class="metric-cell"><span>Effective DPI</span><strong>${res.effectiveDpi} DPI</strong></div>
              <div class="metric-cell"><span>Target width</span><strong>${res.targetWidthIn} in</strong></div>
            </div>
            <div class="cb-grid">
              <figure class="cb-card" style="margin:0;"><div id="cvOrig"></div><figcaption><span>Original</span><span>sRGB</span></figcaption></figure>
              <figure class="cb-card" style="margin:0;"><div id="cvDeut"></div><figcaption><span>Deuteranopia</span><span>Green-blind</span></figcaption></figure>
              <figure class="cb-card" style="margin:0;"><div id="cvProt"></div><figcaption><span>Protanopia</span><span>Red-blind</span></figcaption></figure>
            </div>
          </div>
        </div>`;
      host.querySelector("#cvOrig").appendChild(res.canvases.original);
      host.querySelector("#cvDeut").appendChild(res.canvases.deuteranopia);
      host.querySelector("#cvProt").appendChild(res.canvases.protanopia);
    } catch (err) {
      setStatus(`Figure check failed: ${err.message}`, true);
    }
  }

  widthInput.addEventListener("change", () => {
    if (currentBytes) execute(currentBytes, currentName);
  });
  document.getElementById("figFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  wireDropzone(document.getElementById("figDropzone"), async (f) => {
    execute(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  document.getElementById("loadHighFigBtn").addEventListener("click", async () => {
    const s = await generateSampleFigurePng("high_dpi");
    execute(s.bytes, s.name);
  });
  document.getElementById("loadLowFigBtn").addEventListener("click", async () => {
    const s = await generateSampleFigurePng("low_dpi");
    execute(s.bytes, s.name);
  });
}

function bindCitationPack() {
  const venueEl = document.getElementById("packVenue");
  const titleEl = document.getElementById("packTitle");
  const listEl = document.getElementById("packChecklist");
  const dlBtn = document.getElementById("downloadManifestBtn");
  const shaEl = document.getElementById("packShaLabel");
  let pdfSha = null;
  let lastJson = "";

  function renderList() {
    const items = getChecklistForVenue(venueEl.value);
    listEl.innerHTML = items.map((it) => `
      <li>
        <label>
          <input type="checkbox" aria-label="${esc(it.label)}" data-chk="${esc(it.id)}" checked/>
          <span>${esc(it.label)}<span class="chk-meta">${esc(it.req)}</span></span>
        </label>
      </li>
    `).join("");
  }

  renderList();
  venueEl.addEventListener("change", renderList);

  document.getElementById("packPdfInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    pdfSha = await sha256Hex(new Uint8Array(await f.arrayBuffer()));
    shaEl.textContent = `${f.name} · ${pdfSha.slice(0, 16)}…`;
  });

  document.getElementById("genManifestBtn").addEventListener("click", async () => {
    if (!kovaPaperQuotaGuard.consume().allowed) return;
    const checkedIds = Array.from(listEl.querySelectorAll("input:checked")).map((i) => i.dataset.chk);
    const manifest = await buildSubmissionManifest({
      venueKey: venueEl.value,
      manuscriptTitle: titleEl.value.trim(),
      checkedIds,
      fileSha256: pdfSha,
    });
    lastJson = JSON.stringify(manifest, null, 2);
    dlBtn.disabled = false;
    document.getElementById("toolResult").innerHTML = `
      <div class="result-box">
        <div class="result-head">
          <strong>SHA-256 Submission Manifest</strong>
          <span class="pill pill-ok">${manifest.completion.checked}/${manifest.completion.total} gates checked</span>
        </div>
        <div class="result-body">
          <pre class="code-out">${esc(lastJson)}</pre>
        </div>
      </div>`;
  });

  dlBtn.addEventListener("click", () => {
    if (lastJson) downloadBlob(new Blob([lastJson], { type: "application/json" }), `kova_paper_manifest_${venueEl.value}.json`);
  });
}

function bindPricing() {
  const input = document.getElementById("lic-input");
  const out = document.getElementById("lic-result");
  const renderSaved = async () => {
    if (!out) return;
    for (const k of ["kova_paper_license_v1", "kova_suite_license_v1"]) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const saved = JSON.parse(raw);
        if (await verifySavedKovaRecord(saved, { appId: "kova_paper" })) {
          out.innerHTML = `<div class="toast-bar" data-license-state="active">${t("lic_active")}<strong>${esc(saved.tier)}</strong> (${esc(saved.code)}) · ${t("lic_verified")}</div>`;
          return;
        }
        if (k === "kova_paper_license_v1") localStorage.removeItem(k);
      } catch {
        if (k === "kova_paper_license_v1") try { localStorage.removeItem(k); } catch {}
      }
    }
  };
  void renderSaved();
  document.getElementById("btn-lic-check")?.addEventListener("click", async () => {
    const btn = document.getElementById("btn-lic-check");
    if (btn) btn.disabled = true;
    try {
      const res = await verifyKovaLicenseOnline(input?.value || "", { appId: "kova_paper", productName: "Kova Paper Pro" });
      if (!out) return;
      if (res.valid) {
        const rec = buildLicenseStorageRecord(res);
        try {
          localStorage.setItem("kova_paper_license_v1", JSON.stringify(rec));
          if (res.scopeLevel === "all20" || res.scopeLevel === "suite") {
            localStorage.setItem("kova_suite_license_v1", JSON.stringify(rec));
          }
        } catch {}
        out.innerHTML = `<div class="toast-bar" data-license-state="active">${t("lic_activated")}<strong>${esc(res.tier)}</strong> (${esc(res.code)}) · ${res.verifiedVia === "online" ? (isZh() ? "云端验真通过" : "Verified online") : t("lic_zero")}</div>`;
      } else {
        const zh = isZh();
        const buyHtml = zh
          ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_PAPER_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">还没有激活码？微信/支付宝立即开通 Pro →</a><a href="${KOVA_PAPER_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_PAPER_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">国际卡 / Apple Pay 结账 →</a></div>`
          : `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_PAPER_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_PAPER_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">Need a key? Buy Pro (Card / Apple Pay) →</a><a href="${KOVA_PAPER_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">CN WeChat / Alipay →</a></div>`;
        out.innerHTML = `<div class="toast-bar error" data-license-state="invalid"><div>${t("lic_bad")}</div>${buyHtml}</div>`;
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function mount() {
  const app = document.getElementById("app");
  applyDocumentMeta(ROUTE);
  let bodyHtml = "";
  if (ROUTE === "home") bodyHtml = renderHome();
  else if (ROUTE === "pricing") bodyHtml = renderPricing();
  else if (ROUTE === "security") bodyHtml = renderSecurity();
  else {
    const tool = TOOLS.find((tl) => tl.id === ROUTE) || TOOLS[0];
    bodyHtml = renderToolPage(tool);
  }
  app.innerHTML = renderHeader() + bodyHtml + renderFooter();

  document.getElementById("kova-lang-toggle")?.addEventListener("click", () => {
    toggleLang();
    mount();
  });

  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  if (ROUTE === "home") bindHome();
  else if (ROUTE === "pricing") bindPricing();
  else if (ROUTE === "venue-preflight") bindVenuePreflight();
  else if (ROUTE === "bibtex-audit") bindBibtexAudit();
  else if (ROUTE === "arxiv-pack") bindArxivPack();
  else if (ROUTE === "blind-anonymize") bindBlindAnonymize();
  else if (ROUTE === "latex-lint") bindLatexLint();
  else if (ROUTE === "figure-check") bindFigureCheck();
  else if (ROUTE === "citation-pack") bindCitationPack();
  else if (ROUTE === "live-studio") bindLiveStudio();
}

mount();
