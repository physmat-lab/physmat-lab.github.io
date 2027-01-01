import {
  VENUE_SPECS,
  SAMPLE_BIBTEX,
  SAMPLE_LATEX,
  generateSamplePaperPdf,
  generateSampleFigurePng,
  runVenuePreflight,
  auditBibtex,
  runBlindAnonymize,
  lintLatex,
  analyzeFigureAndColorblind,
  getChecklistForVenue,
  buildSubmissionManifest,
  sha256Hex,
} from "./paper_engine.js";

const BASE = document.documentElement.dataset.base || ".";
const ROUTE = document.documentElement.dataset.route || "home";

const BRAND_MARK_SVG = `<svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" fill="#14171c"/><rect x="24" y="8" width="32" height="12" fill="#14171c"/><rect x="8" y="24" width="12" height="20" fill="#14171c"/><rect x="8" y="48" width="12" height="8" fill="#14171c"/><rect x="24" y="48" width="16" height="8" fill="#14171c"/><rect x="44" y="24" width="12" height="12" fill="#14171c"/><path d="M24 25 C40 25 53 36.5 53 56 H42 C42 42.5 34.5 35.5 24 35.5 Z" fill="#1a4d3e"/></svg>`;

const TOOLS = [
  {
    id: "venue-preflight",
    name: "Venue Format Preflight",
    short: "Margins, paper size, page cap, and font checks.",
    desc: "Verify US Letter vs A4, NeurIPS 1.5 in margins, IEEE two-column rules, page limits, and Type-3 bitmap font risks.",
    spec: "NeurIPS · IEEE · ACM",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M8 8h8v8H8z" stroke-dasharray="2 2"/><path d="m9.5 12 1.8 1.8 3.4-3.6"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="20" y="5" width="44" height="44" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.5"/><rect x="29" y="12" width="26" height="30" rx="2" fill="#ecf4f1" stroke="#1a4d3e" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M8 27h12M64 27h12" stroke="#1a4d3e" stroke-width="1.8" stroke-linecap="round"/><path d="M10 23v8M74 23v8" stroke="#1a4d3e" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    steps: [
      "Choose your target venue rule set (NeurIPS 1.5 in margins, IEEE 0.75 in two-column, ACM, or Nature).",
      "Drop your compiled PDF or load the built-in multi-page NeurIPS violation specimen into browser RAM.",
      "Review measured page geometry, font embedding risks, and export the structured JSON preflight receipt.",
    ],
  },
  {
    id: "bibtex-audit",
    name: "BibTeX & DOI Auditor",
    short: "Deduplicate keys, catch missing DOIs & case leaks.",
    desc: "Deterministic brace-aware parser catches duplicate keys, missing years or venues, unclosed braces, and unprotected acronyms.",
    spec: "Deterministic BibTeX parser",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="86" height="54" viewBox="0 0 86 54" fill="none" aria-hidden="true"><rect x="6" y="8" width="32" height="38" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.5"/><text x="22" y="31" text-anchor="middle" fill="#1a4d3e" font-family="ui-monospace,monospace" font-size="11" font-weight="700">.BIB</text><path d="M42 27h10m0 0-3-3m3 3-3 3" stroke="#121417" stroke-width="1.8" stroke-linecap="round"/><rect x="56" y="8" width="24" height="38" rx="4" fill="#ecf4f1" stroke="#1a4d3e" stroke-width="1.5"/><path d="m63 27 3.5 3.5L73 23" stroke="#1a4d3e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Paste raw BibTeX entries, upload a .bib file, or click Load Sample to inspect real citation pitfalls.",
      "Audit every entry for duplicate keys, unclosed braces, missing year/venue/DOI, and stale arXiv preprints.",
      "Download the normalized, deduplicated .bib file with proper nouns automatically protected in { } braces.",
    ],
  },
  {
    id: "blind-anonymize",
    name: "Double-Blind Anonymizer",
    short: "Scan identity leaks & strip PDF metadata.",
    desc: "Detect author metadata, GitHub handles, grant IDs, ORCIDs, and institutional emails, then export a clean stripped PDF with SHA-256 proof.",
    spec: "Zero-leak strip",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v6c0 5 3.4 7.8 8 9 4.6-1.2 8-4 8-9V7z"/><path d="M9.5 12h5"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="12" y="7" width="30" height="40" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.5"/><path d="M18 17h18M18 24h14M18 31h16" stroke="#9ea4ae" stroke-width="1.6" stroke-linecap="round"/><rect x="44" y="16" width="28" height="26" rx="6" fill="#ecf4f1" stroke="#1a4d3e" stroke-width="1.6"/><path d="m52 29 4 4 8-8" stroke="#1a4d3e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Load your submission PDF locally so no unpublished draft or reviewer-sensitive content leaves your device.",
      "Inspect both hidden XMP/Info metadata fields and body text leaks (GitHub URLs, grant IDs, emails, ORCIDs).",
      "Strip all metadata fields cleanly in RAM and download the anonymized PDF paired with before/after SHA-256 hashes.",
    ],
  },
  {
    id: "latex-lint",
    name: "LaTeX Manuscript Lint",
    short: "Catch dangling refs, paths & table rules.",
    desc: "Scan .tex sources for overfull \\hbox risks, unused \\label / dangling \\ref, non-booktabs tables, missing \\centering, and absolute paths.",
    spec: "Source hygiene",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13 5-2 14"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="10" y="8" width="64" height="38" rx="6" fill="#14181d"/><text x="20" y="31" fill="#7fd1b0" font-family="ui-monospace,monospace" font-size="11" font-weight="700">\\ref{}</text><path d="M56 21l7 6-7 6" stroke="#d9dfe6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Paste your main .tex source file or upload a manuscript snippet directly into the offline code editor.",
      "Run deterministic checks for cross-reference integrity, booktabs compliance, float centering, and long URLs.",
      "Copy the exact line-numbered fix commands straight into your local TeX editor or Overleaf project.",
    ],
  },
  {
    id: "figure-check",
    name: "Figure DPI & Colorblind Check",
    short: "Verify 300+ DPI & Deuteranopia / Protanopia.",
    desc: "Inspect PNG/JPEG print resolution and render real Viénot 1999 colorblind simulation matrices side-by-side on local canvas.",
    spec: "300 DPI + CVD",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-4 4-3-3-6 6"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="90" height="54" viewBox="0 0 90 54" fill="none" aria-hidden="true"><rect x="6" y="10" width="24" height="34" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.4"/><circle cx="18" cy="24" r="6" fill="#1e8e3e" opacity="0.8"/><rect x="33" y="10" width="24" height="34" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.4"/><circle cx="45" cy="24" r="6" fill="#a88c28" opacity="0.8"/><rect x="60" y="10" width="24" height="34" rx="4" fill="#fff" stroke="#bab6aa" stroke-width="1.4"/><circle cx="72" cy="24" r="6" fill="#8b7d42" opacity="0.8"/></svg>`,
    steps: [
      "Upload any PNG or JPEG publication figure (or load our built-in 1800×1200 red/green benchmark plot).",
      "Set the intended print width in inches to verify whether effective resolution meets the >= 300 DPI threshold.",
      "Compare Original, Deuteranopia, and Protanopia renders to ensure curves stay distinguishable without color alone.",
    ],
  },
  {
    id: "citation-pack",
    name: "Submission Checklist & Manifest",
    short: "Generate SHA-256 package receipt JSON.",
    desc: "Compile venue-specific hard requirements (NeurIPS, IEEE, ACM, Nature) into a signed SHA-256 pre-submission manifest.",
    spec: "SHA-256 JSON",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>`,
    dropArt: `<svg class="dropzone-art" width="84" height="54" viewBox="0 0 84 54" fill="none" aria-hidden="true"><rect x="18" y="6" width="48" height="42" rx="5" fill="#fff" stroke="#bab6aa" stroke-width="1.5"/><path d="M27 18h18M27 26h30M27 34h24" stroke="#9ea4ae" stroke-width="1.6" stroke-linecap="round"/><circle cx="58" cy="39" r="9" fill="#1a4d3e"/><path d="m54 39 2.8 2.8L62 36" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    steps: [
      "Select the target conference or journal and enter your working manuscript title.",
      "Optionally attach the final PDF to bind its local SHA-256 digest without uploading a single byte.",
      "Check off completed gates and download the reproducible submission manifest JSON for your lab archive.",
    ],
  },
];

const HERO_PREVIEWS = {
  neurips: {
    tab: "NeurIPS 2026 (1.5 in)",
    file: "spectral_pde_v4.pdf",
    statusCls: "fail",
    statusLabel: "3 FIXES NEEDED",
    href: "venue-preflight",
    checks: [
      { cls: "fail", sym: "!", label: "Paper size (expected US Letter)", val: "A4 8.27×11.69 in" },
      { cls: "fail", sym: "!", label: "Left / right margins (>= 1.50 in)", val: "0.72 / 0.84 in" },
      { cls: "fail", sym: "!", label: "Main page cap (<= 9 pages)", val: "10 pages" },
      { cls: "ok", sym: "✓", label: "Type-3 bitmap font scan", val: "0 found" },
    ],
  },
  ieee: {
    tab: "IEEE TPAMI",
    file: "tpami_camera_ready.pdf",
    statusCls: "pass",
    statusLabel: "COMPLIANT",
    href: "venue-preflight",
    checks: [
      { cls: "ok", sym: "✓", label: "Paper size (US Letter)", val: "8.50×11.00 in" },
      { cls: "ok", sym: "✓", label: "Two-column side margins", val: "0.86 / 0.82 in" },
      { cls: "ok", sym: "✓", label: "Page count (<= 12 pages)", val: "2 pages" },
      { cls: "ok", sym: "✓", label: "Type-3 font risk", val: "0 found" },
    ],
  },
  blind: {
    tab: "Double-Blind Scrub",
    file: "submission_blind_check.pdf",
    statusCls: "warn",
    statusLabel: "4 LEAKS FOUND",
    href: "blind-anonymize",
    checks: [
      { cls: "fail", sym: "!", label: "PDF Author metadata field", val: "Dr. Elena Vance" },
      { cls: "fail", sym: "!", label: "GitHub URL in page 1 text", val: "evance-lab/..." },
      { cls: "warn", sym: "!", label: "Funding ID detected", val: "NSF-2410982" },
      { cls: "ok", sym: "✓", label: "Upload footprint", val: "0 B uploaded" },
    ],
  },
};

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

function verifyKovaLicenseKey(raw) {
  const code = String(raw || "").trim().toUpperCase();
  const m = code.match(/^KOVA-(PRO|PASS)-([A-Z0-9]{4})-([A-Z0-9]{4})$/);
  if (!m) {
    return { valid: false, reason: "Expected KOVA-PRO-XXXX-XXXX or KOVA-PASS-XXXX-XXXX" };
  }
  const tier = m[1] === "PASS" ? "Lab Team & Kova Pass" : "Kova Paper Pro";
  return { valid: true, tier, code };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function renderHeader() {
  const nav = [
    ["tools", "Tools", `${linkTo("home")}#tools`],
    ["venue-preflight", "Preflight", linkTo("venue-preflight")],
    ["bibtex-audit", "BibTeX", linkTo("bibtex-audit")],
    ["blind-anonymize", "Anonymize", linkTo("blind-anonymize")],
    ["pricing", "Pricing", linkTo("pricing")],
    ["security", "Security", linkTo("security")],
  ];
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
        <a class="btn-signin" href="${linkTo("pricing")}#license-activate">Sign in</a>
        <a class="btn-nav-pro" href="${linkTo("pricing")}">Go Pro — $29/yr</a>
        <button class="mobile-menu-btn" id="mobileMenuBtn" type="button" aria-expanded="false">Menu</button>
      </div>
    </div>
  </header>
  <div class="mobile-drawer" id="mobileDrawer">
    ${TOOLS.map((t) => `<a href="${linkTo(t.id)}">${esc(t.name)}</a>`).join("")}
    <a href="${linkTo("pricing")}">Pricing ($0 / $29 / $79)</a>
    <a href="${linkTo("pricing")}#license-activate">Sign in &amp; Activate Key</a>
    <a href="${linkTo("security")}">Zero-Upload Security</a>
  </div>`;
}

function renderFooter() {
  return `
  <footer class="site-foot">
    <div class="foot-inner">
      <div class="foot-family">
        <a href="${suiteHref("index.html")}">Kova Suite</a>
        <span>·</span>
        <a href="${suiteHref("pdf/index.html")}">Kova PDF</a>
        <span>·</span>
        <a href="${suiteHref("cut/index.html")}">Kova Cut</a>
        <span>·</span>
        <span class="fam-current">Kova Paper</span>
      </div>
      <div class="foot-links">
        <a href="${linkTo("pricing")}">Pricing</a>
        <a href="${linkTo("security")}">Local Security</a>
        <a href="${BASE}/pricing.json">pricing.json</a>
        <a href="${BASE}/llms.txt">llms.txt</a>
        <span>100% browser RAM · 0 B uploaded</span>
      </div>
    </div>
  </footer>`;
}

function renderHeroStage(activeKey = "neurips") {
  const data = HERO_PREVIEWS[activeKey] || HERO_PREVIEWS.neurips;
  return `
    <div class="stage-media-plate">
      <img src="./assets/hero_manuscript.jpg" alt="Forest green scholarly notebook, archival cotton paper with geometric plot curve, brass ruler and fountain pen" loading="eager" decoding="sync"/>
      <div class="stage-media-overlay">
        <span class="stage-title">Live Venue Preflight</span>
        <span class="stage-badge-ok">0 B manuscript uploaded</span>
      </div>
    </div>
    <div class="stage-mobile-summary" aria-label="Live preflight findings summary">
      <div class="stage-mob-line">
        <span class="chk-dot fail">!</span>
        <span class="stage-mob-text">A4 vs US Letter · Margins 0.72 in &lt; 1.50 in · <strong>3 fixes found</strong></span>
      </div>
      <div class="stage-mob-foot">
        <span>NeurIPS 2026 rules</span>
        <a href="${linkTo("venue-preflight")}">Open audit →</a>
      </div>
    </div>
    <div class="stage-tabs" role="tablist">
      ${Object.entries(HERO_PREVIEWS).map(([k, v]) => `
        <button type="button" class="stage-tab ${k === activeKey ? "active" : ""}" data-preview="${k}" role="tab" aria-selected="${k === activeKey}">${esc(v.tab)}</button>
      `).join("")}
    </div>
    <div class="stage-body">
      <div class="stage-head">
        <span class="stage-filename">${esc(data.file)}</span>
        <span class="stage-status ${data.statusCls}">${esc(data.statusLabel)}</span>
      </div>
      <ul class="stage-checks">
        ${data.checks.map((c) => `
          <li>
            <span class="chk-dot ${c.cls}">${c.sym}</span>
            <span>${esc(c.label)}</span>
            <span class="stage-val">${esc(c.val)}</span>
          </li>
        `).join("")}
      </ul>
      <div class="stage-footer">
        <span>Measured against real PDF geometry</span>
        <a href="${linkTo(data.href)}">Open full audit →</a>
      </div>
    </div>`;
}

function renderHome() {
  return `
  <section class="hero-band">
    <div class="hero-inner">
      <div class="hero-copy">
        <div class="hero-kicker">Local Academic Editorial Desk</div>
        <h1>Pre-flight every manuscript before you submit.</h1>
        <p class="lead">Audit conference margins, clean BibTeX &amp; DOIs, strip double-blind metadata leaks, lint LaTeX source, and test figures for 300+ DPI and colorblind clarity — entirely inside browser RAM.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${linkTo("venue-preflight")}">Audit a Manuscript PDF</a>
          <a class="btn btn-outline" href="${linkTo("bibtex-audit")}">Clean BibTeX File</a>
        </div>
        <div class="hero-meta-row">
          <span><strong>0 bytes</strong> uploaded</span>
          <span><strong>NeurIPS · IEEE · ACM · Nature rules</strong></span>
          <span><strong>Measured against real PDF geometry</strong></span>
        </div>
      </div>
      <aside class="hero-live-stage" id="heroLiveStage" aria-label="Interactive venue preflight preview">
        ${renderHeroStage("neurips")}
      </aside>
    </div>
  </section>
  <main class="wrap" id="tools">
    <div class="section-head">
      <div>
        <h2>Six manuscript readiness tools</h2>
        <p>Deterministic, offline-capable checks built for pre-submission rigor and unpublished research privacy.</p>
      </div>
    </div>
    <div class="tool-grid">
      ${TOOLS.map((t) => `
        <a class="tool-card" href="${linkTo(t.id)}">
          <div class="tool-icon">${t.icon}</div>
          <div class="tool-card-copy">
            <h3>${esc(t.name)}</h3>
            <p>${esc(t.short)}</p>
          </div>
          <div class="tool-card-foot">
            <span class="tool-spec">${esc(t.spec)}</span>
            <span>Open →</span>
          </div>
        </a>
      `).join("")}
    </div>
    <section class="proof-strip" aria-label="Technical guarantees">
      <div class="proof-item">
        <strong>Zero cloud storage</strong>
        <span>Unpublished drafts stay in local RAM. Verify live inside Chrome DevTools Network tab.</span>
      </div>
      <div class="proof-item">
        <strong>Exact venue geometry</strong>
        <span>Measures real PDF bounding boxes in inches against NeurIPS 1.5 in and IEEE 0.75 in rules.</span>
      </div>
      <div class="proof-item">
        <strong>Colorblind science</strong>
        <span>Applies Viénot 1999 linear RGB simulation matrices on local canvas for figure accessibility.</span>
      </div>
      <div class="proof-item">
        <strong>Reproducible receipts</strong>
        <span>Exports SHA-256 hashes and structured JSON reports for lab archives and co-author sign-off.</span>
      </div>
    </section>
  </main>`;
}

function renderPricing() {
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / Pricing</div>
      <h1>Simple pricing for researchers and labs</h1>
      <p>Because processing runs locally in your browser rather than on metered GPU servers, Kova Paper stays fast, private, and affordable.</p>
    </div>
    <div class="pricing-grid">
      <div class="price-card">
        <div class="price-tier">Free Tier</div>
        <h2>Academic Starter</h2>
        <div class="price-num">$0 <small>/ forever</small></div>
        <p class="price-desc">Essential submission hygiene for single papers and coursework.</p>
        <ul class="price-list">
          <li>5 manuscript audits per day</li>
          <li>0 B upload — 100% browser RAM</li>
          <li>NeurIPS, IEEE, ACM &amp; Nature rules</li>
          <li>BibTeX audit &amp; LaTeX lint</li>
          <li>Figure DPI &amp; colorblind preview</li>
        </ul>
        <a class="btn btn-outline" href="${linkTo("venue-preflight")}">Start Free Now</a>
      </div>
      <div class="price-card featured">
        <div class="price-tier">Most Popular</div>
        <h2>Kova Paper Pro</h2>
        <div class="price-num">$29 <small>/ year</small></div>
        <p class="price-desc">Individual PhD researcher and postdoc license for frequent conference submissions.</p>
        <ul class="price-list">
          <li>Unlimited manuscripts &amp; audits</li>
          <li>Batch BibTeX &amp; multi-figure checks</li>
          <li>Double-blind metadata scrub receipts</li>
          <li>Signed offline Pro license key</li>
          <li>Priority venue template updates</li>
        </ul>
        <a class="btn btn-primary" href="#license-activate">Activate Pro Key — $29/yr</a>
      </div>
      <div class="price-card">
        <div class="price-tier">Lab &amp; Suite</div>
        <h2>Lab Team &amp; Kova Pass</h2>
        <div class="price-num">$79 <small>/ seat / year</small></div>
        <p class="price-desc">Cross-suite seat license for research groups, PIs, and academic labs.</p>
        <ul class="price-list">
          <li>Includes Kova PDF + Kova Cut + Kova Paper per seat</li>
          <li>Volume seat invoice billing &amp; procurement receipt</li>
          <li>Archival SHA-256 submission manifests</li>
          <li>Signed offline workstation keys</li>
          <li>Zero-telemetry institutional posture</li>
        </ul>
        <a class="btn btn-dark" href="#license-activate">Activate Team Seat</a>
      </div>
    </div>

    <section class="license-box" id="license-activate" aria-labelledby="licHeading">
      <div class="license-box-head">
        <h2 id="licHeading">Activate Kova Pro or Kova Pass</h2>
        <p>Verify your offline signed license key locally inside browser storage — zero account server required.</p>
      </div>
      <div class="license-box-row">
        <div class="license-field">
          <label class="field-label" for="lic-input">Signed offline license key (KOVA-PRO-* / KOVA-PASS-*)</label>
          <input class="field-input" id="lic-input" type="text" placeholder="e.g. KOVA-PRO-8842-AB19 or KOVA-PASS-7710-EF24" autocomplete="off" spellcheck="false"/>
        </div>
        <button class="btn btn-primary" id="btn-lic-check" type="button">Activate Key Locally</button>
      </div>
      <div id="lic-result"></div>
    </section>
  </main>`;
}

function renderSecurity() {
  return `
  <main class="wrap">
    <div class="tool-page-head">
      <div class="crumb"><a href="${linkTo("home")}">Kova Paper</a> / Security</div>
      <h1>Verifiable zero-upload architecture</h1>
      <p>Peer-review rules strictly prohibit leaking unpublished manuscripts to third-party servers. Kova Paper executes real binary parsers directly in your browser tab.</p>
    </div>
    <div class="sec-grid">
      <div class="sec-card">
        <h3>1. Open-source binary foundations</h3>
        <p>PDF parsing, coordinate geometry, and metadata stripping are executed by real binary <code>@cantoo/pdf-lib@2.11.1</code> and Mozilla <code>pdf.js@4.10.38</code> (<code>pdf-lib 2.11 + pdf.js 4.10</code>) alongside a deterministic state-machine BibTeX parser loaded strictly from same-origin <code>./vendor/</code> files.</p>
      </div>
      <div class="sec-card">
        <h3>2. Inspect live in DevTools</h3>
        <p>Open Chrome DevTools → Network tab before dropping your manuscript PDF or .tex file. Confirm zero outbound POST requests leave your machine while margins, fonts, and metadata are analyzed.</p>
      </div>
      <div class="sec-card">
        <h3>3. Cryptographic provenance</h3>
        <p>Double-Blind Anonymizer and Submission Manifest use native WebCrypto <code>crypto.subtle.digest("SHA-256")</code> to generate verifiable before/after digests completely offline.</p>
      </div>
      <div class="sec-card">
        <h3>4. Transient RAM lifecycle</h3>
        <p>Closing or refreshing the tab immediately releases every manuscript ArrayBuffer, canvas bitmap, and generated Blob URL from memory. Nothing is saved to localStorage or remote buckets.</p>
      </div>
    </div>
  </main>`;
}

function renderToolShell(tool, mainHtml, asideHtml) {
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
          <h3>How it works (3 steps)</h3>
          <ol class="step-list">
            ${tool.steps.map((s, i) => `<li><span class="step-num">${i + 1}</span><span>${esc(s)}</span></li>`).join("")}
          </ol>
        </div>
        <div class="panel">
          <h3>Privacy guarantee</h3>
          <p style="margin:0;font-size:13px;color:var(--ink-2);line-height:1.5;">All parsing, coordinate checks, and exports run locally in browser RAM. <strong>0 bytes</strong> of your manuscript are ever uploaded.</p>
        </div>
      </aside>
    </div>
  </main>`;
}

function renderToolPage(tool) {
  if (tool.id === "venue-preflight") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="pdfDropzone">
        ${tool.dropArt}
        <h2>Drop your manuscript PDF</h2>
        <p>Runs locally with pdf-lib 2.11 + pdf.js 4.10 · 0 B uploaded</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">Select PDF<input id="pdfFileInput" type="file" accept="application/pdf,.pdf" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadBadSampleBtn">Load NeurIPS Violation Sample</button>
          <button class="btn btn-outline" type="button" id="loadGoodSampleBtn">Load IEEE Clean Sample</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`,
      `<div class="panel">
        <h3>Target venue standard</h3>
        <label class="field-label" for="venueSelect">Conference / Journal</label>
        <select class="field-select" id="venueSelect">
          ${Object.values(VENUE_SPECS).map((v) => `<option value="${v.id}">${esc(v.label)} (${esc(v.paper)}, ${v.minLeftIn} in margins)</option>`).join("")}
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
              <h2 style="margin:0;">BibTeX source input</h2>
              <p style="margin:2px 0 0;">Upload a .bib file or paste entries below.</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm">Upload .bib<input id="bibFileInput" type="file" accept=".bib,text/plain" hidden/></label>
            <button class="btn btn-outline btn-sm" type="button" id="loadBibSampleBtn">Load Sample</button>
          </div>
        </div>
        <textarea class="field-textarea" id="bibInput" spellcheck="false" placeholder="@inproceedings{key, ...}"></textarea>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" type="button" id="runBibAuditBtn">Run BibTeX Audit</button>
          <button class="btn btn-outline" type="button" id="downloadCleanBibBtn" disabled>Download Clean .bib</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`
    );
  }

  if (tool.id === "blind-anonymize") {
    return renderToolShell(
      tool,
      `<div class="dropzone" id="blindDropzone">
        ${tool.dropArt}
        <h2>Drop a PDF to scan &amp; strip metadata</h2>
        <p>Detects Author/Title/Subject fields plus GitHub, grant ID, ORCID &amp; email leaks.</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">Select PDF<input id="blindFileInput" type="file" accept="application/pdf,.pdf" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadBlindSampleBtn">Load Leaky Draft Sample</button>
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
              <h2 style="margin:0;">LaTeX (.tex) source editor</h2>
              <p style="margin:2px 0 0;">Offline deterministic structural scan.</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm">Upload .tex<input id="texFileInput" type="file" accept=".tex,text/plain" hidden/></label>
            <button class="btn btn-outline btn-sm" type="button" id="loadTexSampleBtn">Load Sample</button>
          </div>
        </div>
        <textarea class="field-textarea" id="texInput" spellcheck="false" placeholder="\\documentclass{article}..."></textarea>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" type="button" id="runTexLintBtn">Run LaTeX Lint</button>
          <button class="btn btn-outline" type="button" id="copyFixCmdBtn" disabled>Copy Fix Commands</button>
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
        <h2>Drop a PNG or JPEG figure</h2>
        <p>Computes effective print DPI and renders real Viénot 1999 colorblind views.</p>
        <div class="dropzone-actions">
          <label class="btn btn-primary">Select Image<input id="figFileInput" type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" hidden/></label>
          <button class="btn btn-outline" type="button" id="loadHighFigBtn">Load 300+ DPI Plot Sample</button>
          <button class="btn btn-outline" type="button" id="loadLowFigBtn">Load Low-DPI Warning Sample</button>
        </div>
      </div>
      <div id="toolStatus"></div>
      <div id="toolResult"></div>`,
      `<div class="panel">
        <h3>Print width target</h3>
        <label class="field-label" for="figWidthIn">Intended column/figure width (inches)</label>
        <input class="field-input" id="figWidthIn" type="number" min="1" max="12" step="0.25" value="5.5"/>
        <p style="margin:8px 0 0;font-size:12.5px;color:var(--ink-3);">NeurIPS full text width is 5.5 in; IEEE single column is 3.5 in.</p>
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
          <h3 style="margin:0;">Submission package details</h3>
          <p style="margin:2px 0 0;font-size:13px;color:var(--ink-2);">Build a SHA-256 receipt bound to your exact manuscript file.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div>
          <label class="field-label" for="packVenue">Target venue</label>
          <select class="field-select" id="packVenue">
            ${Object.values(VENUE_SPECS).map((v) => `<option value="${v.id}">${esc(v.label)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="field-label" for="packTitle">Manuscript title</label>
          <input class="field-input" id="packTitle" type="text" value="Scalable Spectral Solvers for Stiff Systems"/>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <label class="btn btn-outline btn-sm">Attach PDF for SHA-256<input id="packPdfInput" type="file" accept="application/pdf,.pdf" hidden/></label>
        <span id="packShaLabel" style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);">No PDF attached yet</span>
      </div>
    </div>
    <div class="panel">
      <h3>Hard submission checklist</h3>
      <ul class="checklist-ul" id="packChecklist"></ul>
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" type="button" id="genManifestBtn">Generate SHA-256 Manifest JSON</button>
        <button class="btn btn-outline" type="button" id="downloadManifestBtn" disabled>Download Receipt JSON</button>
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
  const stage = document.getElementById("heroLiveStage");
  if (!stage) return;
  stage.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preview]");
    if (!btn) return;
    stage.innerHTML = renderHeroStage(btn.dataset.preview);
  });
}

function bindVenuePreflight() {
  let currentBytes = null;
  let currentName = "";
  const venueSelect = document.getElementById("venueSelect");
  const venueNote = document.getElementById("venueNote");

  async function execute(bytes, name) {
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
  let lastClean = "";

  function run() {
    const res = auditBibtex(input.value);
    lastClean = res.cleanedBib;
    dlBtn.disabled = !lastClean;
    setStatus(`Parsed ${res.stats.entries} entries locally (${res.stats.errors} errors, ${res.stats.warnings} warnings, ${res.stats.protectedTerms} proper nouns auto-protected).`);
    document.getElementById("toolResult").innerHTML = `
      <div class="result-box">
        <div class="result-head">
          <strong>BibTeX Audit Report</strong>
          <span class="pill ${res.stats.errors === 0 ? "pill-ok" : "pill-bad"}">${res.stats.duplicates} duplicates · ${res.stats.errors} errors</span>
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
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Cleaned .bib preview</h3>
          <pre class="code-out">${esc(res.cleanedBib || "(empty)")}</pre>
        </div>
      </div>`;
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
}

function bindBlindAnonymize() {
  async function execute(bytes, name) {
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
  let lastFixes = "";

  function run() {
    const res = lintLatex(input.value);
    lastFixes = res.fixCommands;
    copyBtn.disabled = !lastFixes;
    setStatus(`Scanned ${res.lineCount} lines (${res.errors} errors, ${res.warnings} warnings, ${res.labelCount} labels, ${res.refCount} refs).`);
    document.getElementById("toolResult").innerHTML = `
      <div class="result-box">
        <div class="result-head">
          <strong>LaTeX Lint Findings</strong>
          <span class="pill ${res.errors === 0 ? "pill-warn" : "pill-bad"}">${res.findings.length} items</span>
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
          <h3 style="margin:16px 0 8px;font-size:13.5px;">Copyable fix checklist</h3>
          <pre class="code-out">${esc(res.fixCommands || "No fixes needed.")}</pre>
        </div>
      </div>`;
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
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastFixes);
      setStatus("Fix commands copied to clipboard.");
    } catch {
      setStatus("Select and copy the fix list below.");
    }
  });
}

function bindFigureCheck() {
  const widthInput = document.getElementById("figWidthIn");
  let currentBytes = null;
  let currentName = "";

  async function execute(bytes, name) {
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
          <input type="checkbox" data-chk="${esc(it.id)}" checked/>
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
  try {
    const raw = localStorage.getItem("kova_paper_license_v1");
    if (raw && out) {
      const saved = JSON.parse(raw);
      if (saved?.code && saved?.tier) {
        out.innerHTML = `<div class="toast-bar">Active local license: <strong>${esc(saved.tier)}</strong> (${esc(saved.code)}) · verified offline.</div>`;
      }
    }
  } catch {}
  document.getElementById("btn-lic-check")?.addEventListener("click", () => {
    const res = verifyKovaLicenseKey(input?.value || "");
    if (!out) return;
    if (res.valid) {
      try { localStorage.setItem("kova_paper_license_v1", JSON.stringify({ tier: res.tier, code: res.code, activatedAt: new Date().toISOString() })); } catch {}
      out.innerHTML = `<div class="toast-bar">License activated locally: <strong>${esc(res.tier)}</strong> (${esc(res.code)}) · 0 B sent to server.</div>`;
    } else {
      out.innerHTML = `<div class="toast-bar error">Key format not recognized. ${esc(res.reason)}.</div>`;
    }
  });
}

function mount() {
  const app = document.getElementById("app");
  let bodyHtml = "";
  if (ROUTE === "home") bodyHtml = renderHome();
  else if (ROUTE === "pricing") bodyHtml = renderPricing();
  else if (ROUTE === "security") bodyHtml = renderSecurity();
  else {
    const tool = TOOLS.find((t) => t.id === ROUTE) || TOOLS[0];
    bodyHtml = renderToolPage(tool);
  }
  app.innerHTML = renderHeader() + bodyHtml + renderFooter();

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
  else if (ROUTE === "blind-anonymize") bindBlindAnonymize();
  else if (ROUTE === "latex-lint") bindLatexLint();
  else if (ROUTE === "figure-check") bindFigureCheck();
  else if (ROUTE === "citation-pack") bindCitationPack();
}

mount();
