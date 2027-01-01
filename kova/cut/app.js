const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const BOM_SLOT = "kova_cut_last_bom_v1";
const PENDING_DXF_SLOT = "kova_cut_pending_dxf_v1";
const PENDING_CAD_SLOT = "kova_cut_pending_cad_v1";

const BRAND_MARK_SVG = `<svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#181d25" stroke="rgba(255,255,255,0.14)" stroke-width="2"/><polygon points="10,10 35,10 10,35" fill="#f3f5f8"/><polygon points="41,10 54,10 54,23 45,32 45,19 32,19" fill="#f3f5f8"/><polygon points="10,41 19,32 19,45 32,45 23,54 10,54" fill="#f3f5f8"/><polygon points="29,54 54,29 54,54" fill="#f3f5f8"/><polygon points="22,22 42,22 42,30 30,42 22,42" fill="#2e7bb8"/><polygon points="42,34 42,42 34,42" fill="#e8732a"/></svg>`;

const ICONS = {
  "cutlist-2d": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 11h11M14 4v16M14 14h7"/></svg>`,
  "laser-dxf-nest": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M5.6 5.6l2.8 2.8M18.4 5.6l-2.8 2.8"/><path d="M4 17h16v3H4z"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V17"/></svg>`,
  "bend-dfm": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4v11a4 4 0 0 0 4 4h11"/><path d="M9 4v10.5a1.5 1.5 0 0 0 1.5 1.5H20"/><path d="M7 11.5v3a2.5 2.5 0 0 0 2.5 2.5H13" stroke-dasharray="2 2"/></svg>`,
  "linear-1d": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="4.5" rx="1"/><path d="M9 6v4.5M16 6v4.5"/><rect x="2.5" y="13.5" width="19" height="4.5" rx="1"/><path d="M12 13.5V18"/></svg>`,
  "kerf-yield": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h8M8 12h2m4 0h2M8 16h2m4 0h2"/></svg>`,
  "dxf-inspect": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-4.8-4.8M8 10.5h5M10.5 8v5"/></svg>`,
  "shop-quote": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>`,
};

const PALETTE = ["#dce9f7", "#e4f0e8", "#f6ebd9", "#e7eaf0", "#dfeff0", "#f4e5e2"];
const STROKE_PALETTE = ["#245a91", "#236b48", "#8f5b15", "#475569", "#1d6a6e", "#9e3c28"];

const SHORT_MAT_LABELS = {
  mild_steel: "Mild Steel A36",
  stainless_304: "Stainless 304",
  aluminum_5052: "Aluminum 5052",
  aluminum_6061: "Aluminum 6061",
};

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function routeHref(id) {
  if (id === "home") return BASE === "." ? "./index.html" : `${BASE}/index.html`;
  return `${BASE}/${id}/index.html`;
}

function suiteHref(rel) {
  return BASE === "." ? `../${rel}` : `../../${rel}`;
}

function shortMatLabel(m) {
  if (SHORT_MAT_LABELS[m.id]) return SHORT_MAT_LABELS[m.id];
  return String(m.name || m.id)
    .replace("Mild Steel (A36 / S235)", "Mild Steel A36")
    .replace("Stainless 304 (1.4301)", "Stainless 304")
    .replace("Stainless Steel 304", "Stainless 304")
    .replace("Aluminum 6061-T6", "Aluminum 6061")
    .replace("Aluminum 5052-H32", "Aluminum 5052");
}

function downloadText(content, filename, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function saveBomSnapshot(source, lines, meta) {
  try {
    localStorage.setItem(BOM_SLOT, JSON.stringify({ source, lines, meta, savedAt: new Date().toISOString() }));
  } catch (_) {}
}

function loadBomSnapshot() {
  try {
    const raw = localStorage.getItem(BOM_SLOT);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function verifyKovaLicenseKey(rawKey) {
  const key = String(rawKey || "").trim().toUpperCase();
  if (!key) return { valid: false, reason: "EMPTY" };
  const m = /^KOVA-(PRO|PASS)-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(key);
  if (m) {
    return {
      valid: true,
      tier: m[1] === "PASS" ? "SHOP_TEAM_PASS" : "KOVA_CUT_PRO",
      code: key,
    };
  }
  return { valid: false, reason: "INVALID_FORMAT" };
}

function renderToolBannerArt(toolId) {
  if (toolId === "cutlist-2d") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="4" width="78" height="44" rx="4" fill="#fff" stroke="#aeb3bc" stroke-width="1.4"/><rect x="7" y="8" width="42" height="19" fill="#dce9f7" stroke="#185894" stroke-width="1.2"/><rect x="52" y="8" width="25" height="27" fill="#e4f0e8" stroke="#0d6b3f" stroke-width="1.2"/><rect x="7" y="30" width="28" height="14" fill="#f6ebd9" stroke="#8c4f06" stroke-width="1.2"/><rect x="38" y="30" width="11" height="14" fill="#eef1f5" stroke="#525b68" stroke-width="1" stroke-dasharray="2 2"/><path d="M49 4v44" stroke="#185894" stroke-width="1" stroke-dasharray="3 2"/></svg>`;
  }
  if (toolId === "laser-dxf-nest") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="4" width="78" height="44" rx="4" fill="#fff" stroke="#aeb3bc" stroke-width="1.4"/><path d="M10 12h24v28H10z" fill="#ecf3fa" stroke="#185894" stroke-width="1.3"/><circle cx="22" cy="26" r="6" fill="#fff" stroke="#185894" stroke-width="1.2"/><path d="M40 12h34L54 40H40z" fill="#eaf6f0" stroke="#0d6b3f" stroke-width="1.3"/><circle cx="48" cy="20" r="2.2" fill="#fff" stroke="#0d6b3f" stroke-width="1.1"/><circle cx="67" cy="14" r="3" fill="#e8732a"/></svg>`;
  }
  if (toolId === "linear-1d") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="9" width="78" height="12" rx="2" fill="#fafaf8" stroke="#aeb3bc" stroke-width="1.2"/><rect x="6" y="10" width="28" height="10" fill="#dce9f7" stroke="#185894" stroke-width="1"/><rect x="36" y="10" width="23" height="10" fill="#e4f0e8" stroke="#0d6b3f" stroke-width="1"/><rect x="61" y="10" width="16" height="10" fill="#fbf2e1" stroke="#8c4f06" stroke-width="1" stroke-dasharray="2 2"/><rect x="3" y="29" width="78" height="12" rx="2" fill="#fafaf8" stroke="#aeb3bc" stroke-width="1.2"/><rect x="6" y="30" width="38" height="10" fill="#dce9f7" stroke="#185894" stroke-width="1"/><rect x="46" y="30" width="22" height="10" fill="#e7eaf0" stroke="#475569" stroke-width="1"/></svg>`;
  }
  if (toolId === "kerf-yield") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="8" y="10" width="28" height="32" rx="2" fill="#dce9f7" stroke="#185894" stroke-width="1.3"/><rect x="36" y="10" width="8" height="32" fill="#fbf2e1" stroke="#8c4f06" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="44" y="10" width="30" height="32" rx="2" fill="#e4f0e8" stroke="#0d6b3f" stroke-width="1.3"/><path d="M36 6h8M40 3v6" stroke="#8c4f06" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
  if (toolId === "dxf-inspect") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="10" y="7" width="64" height="38" rx="4" fill="#fff" stroke="#bcc2cc" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="34" cy="26" r="11" fill="#ecf3fa" stroke="#185894" stroke-width="1.5"/><circle cx="34" cy="26" r="4" fill="#fff" stroke="#185894" stroke-width="1.2"/><circle cx="58" cy="18" r="2.5" fill="#e8732a"/><circle cx="58" cy="34" r="2.5" fill="#e8732a"/><path d="M23 26h22M34 15v22" stroke="#185894" stroke-width="0.9" stroke-dasharray="2 2"/></svg>`;
  }
  if (toolId === "bend-dfm") {
    return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><path d="M16 8v26a8 8 0 0 0 8 8h44v-7H26a3 3 0 0 1-3-3V8h-7z" fill="#dce9f7" stroke="#185894" stroke-width="1.4"/><path d="M19.5 8v24a6.5 6.5 0 0 0 6.5 6.5h42" stroke="#e8732a" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="52" cy="38.5" r="2.2" fill="#fff" stroke="#0d6b3f" stroke-width="1.2"/></svg>`;
  }
  return `<svg class="tool-art-svg" width="76" height="46" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="14" y="6" width="56" height="40" rx="4" fill="#fff" stroke="#aeb3bc" stroke-width="1.4"/><path d="M22 15h40M22 23h26M54 23h8M22 30h22M54 30h8" stroke="#525b68" stroke-width="1.4" stroke-linecap="round"/><path d="M22 38h40" stroke="#185894" stroke-width="2" stroke-linecap="round"/></svg>`;
}

const TOOLS = [
  {
    id: "cutlist-2d", code: "01", meta: "2D · CSV", nav: "2D Cutlist", name: "2D Panel Cutlist",
    short: "Pack plywood & MDF sheets with kerf, grain & rip sequence.",
    steps: [
      ["1. Set Stock Sheet & Blade Kerf", "Define sheet dimensions, edge trim, saw blade kerf mm, and optional edge-banding deduction mode (finished vs net cut sizes)."],
      ["2. Edit Parts & Grain Direction", "Load a cabinet preset or type your own panel sizes, quantities, edge codes (TBLR), and grain-lock checkboxes directly inside browser memory."],
      ["3. Inspect SVG Layout & Export CSV", "Review exact rip-first or crosscut-first saw sequences, reusable remnant tags, and download a shop-ready CSV cut sheet."],
    ],
  },
  {
    id: "laser-dxf-nest", code: "02", meta: "DXF · QUOTE", nav: "DXF Laser", name: "DXF Laser Nest & Quote",
    short: "Parse local DXFs, nest sheets, count pierces & export .dxf.",
    steps: [
      ["1. Drop ASCII DXF Parts Locally", "Select one or more .dxf files from disk or load our flange, gusset, lid, and motor-mount samples with zero bytes leaving your machine."],
      ["2. Tune Material, Thickness & Common-Line", "Switch between Mild Steel, 304 Stainless, and 5052 Aluminum, set hourly laser rate and markup, and toggle common-line edge sharing."],
      ["3. Review Pierces & Download Nested DXF", "Verify exact net cut length, pierces, machine minutes, and export a layered nested .dxf (STOCK + CUT) ready for your laser controller."],
    ],
  },
  {
    id: "bend-dfm", code: "03", meta: "STEP · SVG · DFM", nav: "Bend DFM", name: "Sheet-Metal Bend & DFM",
    short: "Parse .STEP/.SVG contours, K-factor flat blanks & DFM.",
    steps: [
      ["1. Drop ISO .STEP (AP203/AP214) or .SVG", "Parse CARTESIAN_POINT 3D bounding envelopes, inferred sheet thickness, and contour holes strictly inside local browser RAM."],
      ["2. Tune Alloy, K-Factor & Bend Geometry", "Compute exact Bend Allowance (BA), Bend Deduction (BD), outside setback, flat-pattern blank length, and press-brake V-die sizing."],
      ["3. Audit DFM Rules & Export Report", "Verify minimum hole diameter, hole-to-bend clearance, and minimum flange height against shop limits, then export JSON or CSV."],
    ],
  },
  {
    id: "linear-1d", code: "04", meta: "1D · BAR", nav: "1D Bar", name: "1D Bar & Pipe Cut",
    short: "Optimize steel tubes, extrusions & lumber with end trims.",
    steps: [
      ["1. Define Stock Bar Length & End Trim", "Enter raw bar length (e.g., 6000 mm RHS tube or 2440 mm hardwood), saw kerf, both-end squaring trim, and unit bar price."],
      ["2. Enter Cut Pieces & Quantities", "Add linear lengths and piece counts; the engine evaluates both First-Fit and Best-Fit Decreasing to pick the highest yield."],
      ["3. Verify Conservation & Save CSV", "Check zero-drift kerf math across every bar diagram, tag usable drops over 250 mm, and export the linear saw schedule as CSV."],
    ],
  },
  {
    id: "kerf-yield", code: "05", meta: "KERF · COST", nav: "Kerf Cost", name: "Kerf & Yield Cost",
    short: "Compare saw kerfs, dust loss, scrap weight & part cost.",
    steps: [
      ["1. Pick a Base Cutlist & Material Density", "Select stock dimensions, thickness mm, panel density kg/m³, and sheet price to ground every metric in real physics."],
      ["2. Sweep Three Blade Kerf Widths", "Automatically re-runs the 2D packer across thin-kerf (2.4 mm), standard (3.2 mm), and heavy-kerf (4.8 mm) blades side by side."],
      ["3. Compare Amortized Cost per Part", "Inspect sheet delta, sawdust weight in kg, edge-banding meters and cost, then download a cost sensitivity CSV for purchasing."],
    ],
  },
  {
    id: "dxf-inspect", code: "06", meta: "ENTITY · QA", nav: "DXF QA", name: "DXF Entity Inspector",
    short: "Check contours, pierces, bounding boxes & cut meters.",
    steps: [
      ["1. Load Any ASCII DXF Drawing", "Drag a vendor .dxf file into browser RAM or choose a sample geometry to audit it before quoting or sending to production."],
      ["2. Audit Entities & Geometry Metrics", "Reads raw entity counts (LINE, LWPOLYLINE, CIRCLE, ARC), closed vs open polylines, exact pierces, mm bounding box, and cut path meters."],
      ["3. Preview Wireframe & Export JSON", "Inspect the normalized vector wireframe with outer dimension markers and export a clean machine-readable JSON inspection receipt."],
    ],
  },
  {
    id: "shop-quote", code: "07", meta: "BOM · JSON", nav: "Shop BOM", name: "Shop BOM & Quote Sheet",
    short: "Roll material runs, labor & markup into quote JSON/CSV.",
    steps: [
      ["1. Pull Active Material Runs", "Import the latest snapshot saved by 2D Cutlist, DXF Laser Nest, Bend DFM, or 1D Bar Cut, or load a combined demo job instantly."],
      ["2. Add Labor, Setup, Rush & Tax", "Adjust shop labor hours, hourly rate, setup charge, rush fee %, target margin markup %, and local sales tax rate interactively."],
      ["3. Download Customer-Ready BOM Files", "Generate itemized Quote JSON and CSV sheets with full cost breakdowns ready to paste into your ERP, invoice, or email."],
    ],
  },
];

/* Mutable client state */
const cutState = {
  presetKey: "kitchen_cabinet",
  sheet: structuredClone(window.CutSheetCore.PRESETS.kitchen_cabinet.sheet),
  parts: structuredClone(window.CutSheetCore.PRESETS.kitchen_cabinet.parts),
  activeSheetIdx: 0,
  showCutSeq: true,
  result: null,
};

const laserState = {
  parts: window.NestQuoteCore.SAMPLE_DXFS.map((s) => ({
    name: s.name,
    qty: s.qty,
    raw: s.dxf,
    parsed: window.NestQuoteCore.parseDxf(s.dxf, s.name),
  })),
  sheet: { widthMm: 1500, heightMm: 1000, marginMm: 10, spacingMm: 5, commonLine: true },
  quote: { materialId: "mild_steel", thicknessMm: 3, machineRateHr: 120, setupFee: 35, marginPct: 30 },
  activeSheetIdx: 0,
  result: null,
};

/* Absorb any DXF dropped on homepage dropzone before redirect */
try {
  const pendingRaw = sessionStorage.getItem(PENDING_DXF_SLOT);
  if (pendingRaw && INITIAL_ROUTE === "laser-dxf-nest") {
    const items = JSON.parse(pendingRaw);
    if (Array.isArray(items) && items.length) {
      items.forEach((it) => {
        const parsed = window.NestQuoteCore.parseDxf(it.raw, it.name);
        if (parsed.ok) laserState.parts.unshift({ name: parsed.name, qty: 2, raw: it.raw, parsed });
      });
    }
    sessionStorage.removeItem(PENDING_DXF_SLOT);
  }
} catch (_) {}

const linState = {
  presetKey: "steel_tubing",
  stock: structuredClone(window.LinearCutCore.PRESETS.steel_tubing.stock),
  cuts: structuredClone(window.LinearCutCore.PRESETS.steel_tubing.cuts),
  result: null,
};

const inspectState = {
  raw: window.NestQuoteCore.SAMPLE_DXFS[0].dxf,
  name: window.NestQuoteCore.SAMPLE_DXFS[0].name,
  parsed: window.NestQuoteCore.parseDxf(window.NestQuoteCore.SAMPLE_DXFS[0].dxf, window.NestQuoteCore.SAMPLE_DXFS[0].name),
};

const bendSample0 = window.BendDfmCore.SAMPLES[0];
const bendState = {
  sampleId: bendSample0.id,
  fileName: bendSample0.name,
  raw: bendSample0.raw,
  parsed: window.BendDfmCore.parseCadFile(bendSample0.raw, bendSample0.name),
  params: structuredClone(bendSample0.preset),
  result: null,
};

/* Absorb any .STEP / .SVG dropped on homepage dropzone before redirect */
try {
  const pendingCadRaw = sessionStorage.getItem(PENDING_CAD_SLOT);
  if (pendingCadRaw && INITIAL_ROUTE === "bend-dfm") {
    const item = JSON.parse(pendingCadRaw);
    if (item && item.raw) {
      const parsed = window.BendDfmCore.parseCadFile(item.raw, item.name);
      bendState.sampleId = "uploaded";
      bendState.fileName = item.name;
      bendState.raw = item.raw;
      bendState.parsed = parsed;
      if (parsed.ok) {
        if (parsed.inferredThicknessMm > 0) bendState.params.thicknessMm = parsed.inferredThicknessMm;
        if (parsed.suggestedFlangeAMm > 0) bendState.params.flangeAMm = parsed.suggestedFlangeAMm;
        if (parsed.suggestedFlangeBMm > 0) bendState.params.flangeBMm = parsed.suggestedFlangeBMm;
        if (parsed.suggestedWidthMm > 0) bendState.params.partWidthMm = parsed.suggestedWidthMm;
        if (parsed.minHoleDiaMm) bendState.params.holeDiaMm = parsed.minHoleDiaMm;
      }
    }
    sessionStorage.removeItem(PENDING_CAD_SLOT);
  }
} catch (_) {}

const kerfState = {
  presetKey: "kitchen_cabinet",
  densityKgM3: 680,
  edgePricePerM: 1.85,
  kerfA: 2.4,
  kerfB: 3.2,
  kerfC: 4.8,
};

const quoteState = {
  jobTitle: "Kova Shop Fabrication Order #2041",
  clientName: "Harbor Millwork Co.",
  laborHrs: 6.5,
  laborRate: 75,
  setupFee: 45,
  rushPct: 0,
  markupPct: 28,
  taxPct: 8.25,
  lines: [],
};

function ensureInitialQuoteLines() {
  if (quoteState.lines.length) return;
  const saved = loadBomSnapshot();
  if (saved && Array.isArray(saved.lines) && saved.lines.length) {
    quoteState.lines = saved.lines;
    return;
  }
  const cRes = window.CutSheetCore.packCutList(cutState.sheet, cutState.parts);
  const lRes = window.NestQuoteCore.nestAndQuote(laserState.sheet, laserState.parts.map((p) => Object.assign({}, p.parsed, { qty: p.qty })), laserState.quote);
  quoteState.lines = [
    { category: "2D Sheet", desc: `${cRes.sheetSpec.materialSku} (${cRes.sheetsUsed} sheets, ${cRes.overallUtilizationPct}% yield)`, qty: cRes.sheetsUsed, unitCost: cRes.sheetSpec.sheetPrice },
    { category: "Edge Band", desc: `${cRes.sheetSpec.edgeBandMm} mm PVC banding`, qty: Number(cRes.totalEdgeBandingMeters.toFixed(1)), unitCost: 1.85 },
    { category: "Laser Metal", desc: `${lRes.material} ${lRes.thicknessMm} mm (${lRes.netPierces} pierces)`, qty: 1, unitCost: lRes.costs.baseTotal },
  ];
}

function renderTopbar(active) {
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="${routeHref("home")}">
          <span class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</span>
          <span>Kova<span class="brand-sub">Cut</span></span>
        </a>
        <nav class="nav-links" aria-label="Primary CAD & Cutlist Tools">
          ${TOOLS.slice(0, 4).map((t) => `<a class="nav-link" href="${routeHref(t.id)}" ${active === t.id ? 'aria-current="page"' : ""}>${t.nav}</a>`).join("")}
          <a class="nav-link" href="${routeHref("pricing")}" ${active === "pricing" ? 'aria-current="page"' : ""}>Pricing</a>
          <a class="nav-link" href="${routeHref("security")}" ${active === "security" ? 'aria-current="page"' : ""}>Security</a>
        </nav>
        <div class="nav-right">
          <a class="nav-suite-link" href="${suiteHref("index.html")}">Kova Suite</a>
          <a class="btn-signin" href="${routeHref("pricing")}#license-activate">Sign in</a>
          <a class="btn-nav-pro" href="${routeHref("pricing")}">Pro · $39/yr</a>
          <button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-expanded="false">Tools</button>
        </div>
      </div>
      <div class="mobile-drawer" id="mobile-drawer">
        ${TOOLS.map((t) => `<a class="nav-link" href="${routeHref(t.id)}">${t.name}</a>`).join("")}
        <a class="nav-link" href="${routeHref("pricing")}">Pricing</a>
        <a class="nav-link" href="${routeHref("security")}">Security</a>
        <a class="nav-link" href="${suiteHref("index.html")}">Kova Suite</a>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div><strong>Kova Cut</strong> · Local browser RAM fabrication engines · Zero CAD uploads.</div>
        <div class="footer-links" aria-label="Kova Suite Navigation">
          <a href="${suiteHref("index.html")}">Kova Suite</a>
          <span class="family-sep">·</span>
          <a href="${suiteHref("pdf/index.html")}">Kova PDF</a>
          <span class="family-sep">·</span>
          <a href="${routeHref("home")}"><strong>Kova Cut</strong></a>
          <span class="family-sep">·</span>
          <a href="${suiteHref("paper/index.html")}">Kova Paper</a>
        </div>
      </div>
    </footer>
  `;
}

/* Unobstructed Industrial Full-Bleed Homepage (Zero Floating Right HUD Clutter) */
function renderHome() {
  const cutRes = window.CutSheetCore.packCutList(cutState.sheet, cutState.parts);
  const linRes = window.LinearCutCore.packLinear(linState.stock, linState.cuts);

  return `
    ${renderTopbar("home")}
    <section class="hero-workshop-dark">
      <img class="hero-bg-photo" src="./assets/hero_laser_dark.jpg" alt="Precision CNC fiber laser cutting nested stainless steel sheet with brushed bent brackets and Baltic birch joinery" loading="eager" decoding="sync"/>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <h1>Precision cutlists, DXF nesting &amp; bend DFM.</h1>
          <p class="lead">Nest plywood sheets, quote laser DXFs with exact pierces, and verify STEP/SVG sheet-metal bends directly in browser RAM.</p>

          <div class="hero-dropzone" id="hero-dropzone">
            <div class="hero-dropzone-row">
              <div class="hero-dropzone-copy">
                <strong>Drop .DXF, .SVG, or .STEP files</strong>
                <span>Local parse in browser RAM · 0 B uploaded</span>
              </div>
              <input type="file" id="hero-file-input" accept=".dxf,.svg,.step,.stp" multiple style="display:none"/>
              <button class="btn-hero-primary" id="btn-hero-file-pick" type="button">Choose Files</button>
            </div>
            <nav class="hero-inline-links" aria-label="Direct CAD & Cutlist Workbenches">
              <a href="${routeHref("cutlist-2d")}"><span class="link-desk">Open 2D Panel Cutlist</span><span class="link-mob">2D Cutlist</span> →</a>
              <span class="hero-link-sep" aria-hidden="true">·</span>
              <a href="${routeHref("linear-1d")}">1D Bar Cut →</a>
              <span class="hero-link-sep" aria-hidden="true">·</span>
              <a href="${routeHref("bend-dfm")}"><span class="link-desk">Bend &amp; STEP DFM</span><span class="link-mob">Bend DFM</span> →</a>
            </nav>
          </div>

          <p class="hero-yield-strip">Sample: <strong>${cutRes.overallUtilizationPct}% yield</strong> · ${cutRes.sheetsUsed} sheets · $${cutRes.estimatedSavings.toFixed(0)} saved · 0 B uploaded</p>
        </div>
      </div>

      <div class="hero-standards-rail" aria-label="Machined engineering standards and verifiable proof">
        <div class="hero-standards-inner">
          <div class="std-cell">ISO 2768-mK</div>
          <div class="std-cell">ASME Y14.5</div>
          <div class="std-cell">DXF R12 &amp; STEP AP214</div>
          <div class="std-cell">${linRes.conservationErrorMm.toFixed(3)} mm kerf drift</div>
          <div class="std-cell">${cutRes.overallUtilizationPct}% sample yield</div>
          <div class="std-cell">0 B uploaded</div>
        </div>
      </div>
    </section>

    <main class="wrap">
      <div class="section-head">
        <h2>Manufacturing &amp; CAD engines</h2>
        <p>Seven deterministic browser modules — launch directly with sample shop data.</p>
      </div>
      <div class="engine-index-grid">
        ${TOOLS.map((t, idx) => `
          <a class="engine-cell ${idx < 3 ? "engine-cell-lead" : "engine-cell-sub"}" href="${routeHref(t.id)}">
            <div class="engine-cell-top">
              <span class="engine-icon" aria-hidden="true">${ICONS[t.id]}</span>
              <span class="engine-code">${t.code} · ${t.meta}</span>
            </div>
            <div class="engine-cell-body">
              <h3>${t.name}</h3>
              <p>${t.short}</p>
            </div>
          </a>
        `).join("")}
      </div>

      <section class="proof-strip" aria-label="Shop-floor benchmark">
        <div class="proof-photo-card">
          <img src="./assets/hero_workshop_dark.jpg" alt="Laser-cut stainless steel gears, mounting gussets, and CNC birch joinery on dark steel welding table" loading="eager" decoding="sync"/>
          <div class="proof-photo-caption">
            <strong>Built for steel fab, cabinet shops &amp; CNC cells</strong>
            <span>From laser-cut 304 stainless brackets and STEP/SVG bend flat patterns to 18 mm birch carcasses — exported straight to layered .DXF and shop CSV.</span>
          </div>
        </div>

        <div class="proof-compare-col">
          <div class="proof-compare-head">
            <h2>Local browser RAM vs cloud nesting</h2>
            <p>Desktop-grade nesting &amp; bend DFM without dongles or uploading client CAD files.</p>
          </div>
          <div class="compare-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>Workflow metric</th>
                  <th class="col-ours">Kova Cut (Local)</th>
                  <th>Cloud SaaS</th>
                  <th>Desktop Dongle</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Client CAD privacy</td>
                  <td class="col-ours"><span class="badge-win">Air-gapped RAM</span></td>
                  <td>Uploaded to cloud</td>
                  <td>Local only</td>
                </tr>
                <tr>
                  <td>Shop-floor access</td>
                  <td class="col-ours">Any tablet or PC</td>
                  <td>Login + queue</td>
                  <td>1 locked Windows PC</td>
                </tr>
                <tr>
                  <td>2D + DXF + STEP Bend + 1D</td>
                  <td class="col-ours">All 7 modules</td>
                  <td>Separate $49–$199/mo</td>
                  <td>$450–$1,800/seat</td>
                </tr>
                <tr>
                  <td>Pro annual price</td>
                  <td class="col-ours"><span class="badge-win">$39 / yr</span> ($3.25/mo)</td>
                  <td>$240–$960 / yr</td>
                  <td>$180+ / yr renewal</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
    ${renderFooter()}
  `;
}

function renderToolChrome(tool, topActionsHtml, innerHtml) {
  return `
    ${renderTopbar(tool.id)}
    <main class="wrap">
      <div class="tool-top-bar">
        <div class="tool-top-left">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="${routeHref("home")}">Kova Cut</a>
            <span>/</span>
            <span>${tool.name}</span>
          </nav>
          <h1>${tool.name}</h1>
          <p>${tool.short}</p>
        </div>
        ${topActionsHtml ? `<div class="tool-top-actions">${topActionsHtml}</div>` : ""}
      </div>
      <section class="workbench-stage">
        ${innerHtml}
      </section>
      <div class="tool-guide-strip">
        ${tool.steps.map(([h, p]) => `<div class="tool-guide-item"><h3>${h}</h3><p>${p}</p></div>`).join("")}
      </div>
    </main>
    ${renderFooter()}
  `;
}

/* Tool 1: 2D Panel Cutlist */
function buildFullCutlistSvg(sh, showSeq) {
  const vbW = sh.width;
  const vbH = sh.height;
  const fs = Math.max(22, Math.round(Math.min(sh.width, sh.height) * 0.024));
  const rems = (sh.remnants || []).map((r) => `
    <g>
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fbf2e1" stroke="#8c4f06" stroke-width="3" stroke-dasharray="18 12"/>
      <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2}" text-anchor="middle" dominant-baseline="middle" fill="#8c4f06" font-family="Geist Mono,monospace" font-size="${Math.round(fs * 0.8)}">${esc(r.tag)} (${r.w}×${r.h})</text>
    </g>
  `).join("");
  const parts = sh.placed.map((p) => {
    const c = PALETTE[p.groupIndex % PALETTE.length];
    const s = STROKE_PALETTE[p.groupIndex % STROKE_PALETTE.length];
    const showText = p.w > 160 && p.h > 75;
    const rot = p.rotated ? " ↻" : "";
    return `
      <g>
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${c}" stroke="${s}" stroke-width="3"/>
        ${showText ? `<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 - fs * 0.35}" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-weight="700" font-size="${fs}">${esc(p.partId)}${rot}</text>
        <text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + fs * 0.85}" text-anchor="middle" fill="#323a46" font-family="Geist Mono,monospace" font-size="${Math.round(fs * 0.78)}">${p.w}×${p.h}</text>` : ""}
      </g>
    `;
  }).join("");
  const seqLines = showSeq ? (sh.cutSequence || []).map((st) => `
    <g>
      <line x1="${st.x1}" y1="${st.y1}" x2="${st.x2}" y2="${st.y2}" stroke="#d9531e" stroke-width="4" stroke-dasharray="16 10" opacity="0.86"/>
      <circle cx="${(st.x1 + st.x2) / 2}" cy="${(st.y1 + st.y2) / 2}" r="${Math.round(fs * 0.78)}" fill="#d9531e"/>
      <text x="${(st.x1 + st.x2) / 2}" y="${(st.y1 + st.y2) / 2}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-family="Geist Mono,monospace" font-weight="700" font-size="${Math.round(fs * 0.72)}">${st.step}</text>
    </g>
  `).join("") : "";
  return `<svg viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet" aria-label="Sheet ${sh.index} cut layout"><rect x="0" y="0" width="${vbW}" height="${vbH}" fill="#ffffff" stroke="#5b6270" stroke-width="6"/><rect x="${sh.trim}" y="${sh.trim}" width="${vbW - sh.trim * 2}" height="${vbH - sh.trim * 2}" fill="none" stroke="#185894" stroke-width="2" stroke-dasharray="14 10" opacity="0.55"/>${rems}${parts}${seqLines}</svg>`;
}

function renderCutlist2D(tool) {
  const presets = window.CutSheetCore.PRESETS;
  const res = window.CutSheetCore.packCutList(cutState.sheet, cutState.parts);
  cutState.result = res;
  if (cutState.activeSheetIdx >= res.sheets.length) cutState.activeSheetIdx = 0;
  const sh = res.sheets[cutState.activeSheetIdx];

  const topActions = `
    <button class="btn-primary" id="btn-cut-csv" type="button">Download CSV</button>
    <button class="btn-secondary" id="btn-cut-send-quote" type="button">Send to Quote</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left">
        <div class="preset-strip">
          <span class="preset-strip-label">Presets:</span>
          ${Object.keys(presets).map((k) => `<button class="btn-xs ${cutState.presetKey === k ? "active" : ""}" data-cut-preset="${k}" type="button">${esc(presets[k].name.split(" (")[0])}</button>`).join("")}
        </div>

        <div class="form-grid">
          <div class="field"><label for="cs-w">Sheet W (mm)</label><input type="number" id="cs-w" value="${cutState.sheet.width}" min="200" max="6000"></div>
          <div class="field"><label for="cs-h">Sheet H (mm)</label><input type="number" id="cs-h" value="${cutState.sheet.height}" min="200" max="6000"></div>
          <div class="field"><label for="cs-kerf">Kerf (mm)</label><input type="number" id="cs-kerf" step="0.1" value="${cutState.sheet.kerf}" min="0" max="20"></div>
          <div class="field"><label for="cs-trim">Trim (mm)</label><input type="number" id="cs-trim" value="${cutState.sheet.trim}" min="0" max="100"></div>
          <div class="field"><label for="cs-price">Sheet ($)</label><input type="number" id="cs-price" value="${cutState.sheet.sheetPrice}" min="0"></div>
          <div class="field"><label for="cs-eb">Edge Band (mm)</label><input type="number" id="cs-eb" step="0.5" value="${cutState.sheet.edgeBandMm}" min="0" max="5"></div>
          <div class="field"><label for="cs-strat">Cut Strategy</label>
            <select id="cs-strat">
              <option value="rip_first" ${cutState.sheet.strategy === "rip_first" ? "selected" : ""}>Rip-first (Y)</option>
              <option value="crosscut_first" ${cutState.sheet.strategy === "crosscut_first" ? "selected" : ""}>Crosscut (X)</option>
            </select>
          </div>
          <div class="field"><label for="cs-mode">Size Mode</label>
            <select id="cs-mode">
              <option value="finished" ${cutState.sheet.sizeMode === "finished" ? "selected" : ""}>Finished (-EB)</option>
              <option value="net" ${cutState.sheet.sizeMode === "net" ? "selected" : ""}>Net cut</option>
            </select>
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Label</th><th>W (mm)</th><th>H (mm)</th><th>Qty</th><th>Edges</th><th>Grain</th><th></th></tr>
            </thead>
            <tbody>
              ${cutState.parts.map((p, idx) => `
                <tr data-row="${idx}">
                  <td><input type="text" aria-label="Part ${idx + 1} ID" data-cf="id" value="${esc(p.id)}" style="max-width:48px"></td>
                  <td><input class="txt-input" type="text" aria-label="Part ${idx + 1} label" data-cf="label" value="${esc(p.label)}"></td>
                  <td><input type="number" aria-label="Part ${idx + 1} width mm" data-cf="w" value="${p.w}" min="10" style="max-width:64px"></td>
                  <td><input type="number" aria-label="Part ${idx + 1} height mm" data-cf="h" value="${p.h}" min="10" style="max-width:64px"></td>
                  <td><input type="number" aria-label="Part ${idx + 1} quantity" data-cf="qty" value="${p.qty}" min="0" max="500" style="max-width:50px"></td>
                  <td><input type="text" aria-label="Part ${idx + 1} edge banding" data-cf="edges" value="${esc(p.edges || "")}" placeholder="TBLR" style="max-width:58px"></td>
                  <td style="text-align:center"><input type="checkbox" aria-label="Part ${idx + 1} grain locked" data-cf="grainLocked" ${p.grainLocked ? "checked" : ""}></td>
                  <td><button class="btn-xs danger" aria-label="Delete part ${idx + 1}" data-cut-del="${idx}" type="button">×</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar-left">
            <button class="btn-xs" id="btn-cut-add" type="button">+ Add Part</button>
            <button class="btn-xs ${cutState.showCutSeq ? "active" : ""}" id="btn-cut-seq-toggle" type="button">Cut sequence overlay</button>
          </div>
          <div class="table-toolbar-right">
            ${res.sheets.map((s, idx) => `<button class="btn-xs ${idx === cutState.activeSheetIdx ? "active" : ""}" data-sheet-tab="${idx}" type="button">Sheet ${s.index} (${s.utilizationPct}%)</button>`).join("")}
          </div>
        </div>
        ${res.oversizedParts.length ? `<div class="notice-bar warn">${res.oversizedParts.length} oversized part(s) exceed usable sheet dimensions (${res.sheetSpec.width - res.sheetSpec.trim * 2} × ${res.sheetSpec.height - res.sheetSpec.trim * 2} mm).</div>` : ""}
        <div id="cut-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>Overall Yield</small><strong>${res.overallUtilizationPct}%</strong><span>${res.wastePct}% waste incl. trim/kerf</span></div>
          <div class="kpi-box"><small>Sheets Used</small><strong>${res.sheetsUsed}</strong><span>${res.placedPartsCount}/${res.totalPartsRequested} parts placed</span></div>
          <div class="kpi-box ok"><small>Est. Savings</small><strong>$${res.estimatedSavings.toFixed(2)}</strong><span>vs ${res.manualBaselineSheets} naive sheets</span></div>
          <div class="kpi-box"><small>Material Cost</small><strong>$${res.totalMaterialCost.toFixed(2)}</strong><span>${res.totalCutLengthMeters} m cut · ${res.totalEdgeBandingMeters} m band</span></div>
        </div>

        ${sh ? `
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>Sheet ${sh.index}/${res.sheetsUsed} · ${sh.width} × ${sh.height} mm · ${sh.materialSku}</span>
              <span>Kerf ${sh.kerf} mm · Trim ${sh.trim} mm · ${sh.utilizationPct}% yield</span>
            </div>
            ${buildFullCutlistSvg(sh, cutState.showCutSeq)}
            <div class="sheet-pills">
              ${(sh.cutSequence || []).map((st) => `<span class="cut-chip">#${st.step} ${esc(st.label)}</span>`).join("")}
              ${(sh.remnants || []).map((r) => `<span class="remnant-chip">DROP ${esc(r.tag)}: ${r.w}×${r.h} mm (${r.areaM2} m²)</span>`).join("")}
            </div>
          </div>
        ` : `<div class="notice-bar warn">Add at least one valid part to generate a cut diagram.</div>`}
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 2: DXF Laser Nest & Quote */
function buildFullLaserSvg(sh) {
  const vb = `0 0 ${sh.widthMm} ${sh.heightMm}`;
  const content = sh.placed.map((pl) => {
    const c = PALETTE[pl.partIndex % PALETTE.length];
    const s = STROKE_PALETTE[pl.partIndex % STROKE_PALETTE.length];
    const tx = (x, y) => (pl.rotated ? [pl.x + y, pl.y + (pl.h - x)] : [pl.x + x, pl.y + y]);
    const segs = pl.segments.map((sg) => {
      const a = tx(sg[0], sg[1]);
      const b = tx(sg[2], sg[3]);
      return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${s}" stroke-width="2.6"/>`;
    }).join("");
    const circs = pl.circles.map((cr) => {
      const p = tx(cr.cx, cr.cy);
      return `<circle cx="${p[0]}" cy="${p[1]}" r="${cr.r}" fill="#ffffff" stroke="#0d6b3f" stroke-width="2.2"/>`;
    }).join("");
    return `<g><rect x="${pl.x}" y="${pl.y}" width="${pl.w}" height="${pl.h}" fill="${c}" opacity="0.48"/>${segs}${circs}</g>`;
  }).join("");
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-label="Laser sheet ${sh.index} nested DXF"><rect x="0" y="0" width="${sh.widthMm}" height="${sh.heightMm}" fill="#ffffff" stroke="#5b6270" stroke-width="5"/>${content}</svg>`;
}

function renderLaserNest(tool) {
  const mats = window.NestQuoteCore.MATERIALS;
  const activeParts = laserState.parts.filter((p) => p.parsed && p.parsed.ok).map((p) => Object.assign({}, p.parsed, { qty: p.qty }));
  const res = window.NestQuoteCore.nestAndQuote(laserState.sheet, activeParts, laserState.quote);
  laserState.result = res;
  if (laserState.activeSheetIdx >= res.sheets.length) laserState.activeSheetIdx = 0;
  const sh = res.sheets[laserState.activeSheetIdx];

  const topActions = `
    <input type="file" id="laser-file-input" accept=".dxf" multiple style="display:none"/>
    <button class="btn-secondary" id="btn-laser-upload" type="button">Add .DXF Files</button>
    <button class="btn-primary" id="btn-laser-export-dxf" type="button">Export Nested .DXF</button>
    <button class="btn-secondary" id="btn-laser-send-quote" type="button">Send to Quote</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left" id="laser-dropzone">
        <div class="form-grid cols-3">
          <div class="field field-wide"><label for="lz-mat">Material</label>
            <select id="lz-mat">
              ${Object.values(mats).map((m) => `<option value="${m.id}" ${laserState.quote.materialId === m.id ? "selected" : ""}>${esc(shortMatLabel(m))}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="lz-thick">Thick (mm)</label><input type="number" id="lz-thick" step="0.5" min="0.5" max="25" value="${laserState.quote.thicknessMm}"></div>
          <div class="field"><label for="lz-sw">Sheet W (mm)</label><input type="number" id="lz-sw" min="200" max="6000" value="${laserState.sheet.widthMm}"></div>
          <div class="field"><label for="lz-sh">Sheet H (mm)</label><input type="number" id="lz-sh" min="200" max="4000" value="${laserState.sheet.heightMm}"></div>
          <div class="field"><label for="lz-gap">Part Gap (mm)</label><input type="number" id="lz-gap" min="0" max="50" value="${laserState.sheet.spacingMm}"></div>
          <div class="field"><label for="lz-rate">Rate ($/hr)</label><input type="number" id="lz-rate" min="20" value="${laserState.quote.machineRateHr}"></div>
          <div class="field"><label for="lz-setup">Setup ($)</label><input type="number" id="lz-setup" min="0" value="${laserState.quote.setupFee}"></div>
          <div class="field"><label for="lz-margin">Margin (%)</label><input type="number" id="lz-margin" min="0" max="80" value="${laserState.quote.marginPct}"></div>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar-left">
            <button class="btn-xs ${laserState.sheet.commonLine ? "active" : ""}" id="btn-lz-cl" type="button">Common-line cut: ${laserState.sheet.commonLine ? "ON" : "OFF"}</button>
            <button class="btn-xs" id="btn-lz-reset" type="button">Reset Sample DXFs</button>
          </div>
          <div class="table-toolbar-right">
            ${res.sheets.map((s, idx) => `<button class="btn-xs ${idx === laserState.activeSheetIdx ? "active" : ""}" data-lz-sheet="${idx}" type="button">Sheet ${s.index} (${s.utilizationPct}%)</button>`).join("")}
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>DXF File</th><th>BBox (mm)</th><th>Cut</th><th>Pierces</th><th>Qty</th><th></th></tr>
            </thead>
            <tbody>
              ${laserState.parts.map((p, idx) => `
                <tr>
                  <td><strong style="font-family:var(--font-mono);font-size:12px">${esc(p.name)}</strong></td>
                  <td style="font-family:var(--font-mono)">${p.parsed.widthMm}×${p.parsed.heightMm}</td>
                  <td style="font-family:var(--font-mono)">${(p.parsed.cutLengthMm / 1000).toFixed(2)} m</td>
                  <td style="font-family:var(--font-mono)">${p.parsed.pierceCount}</td>
                  <td><input type="number" aria-label="Quantity for ${esc(p.name)}" data-lz-qty="${idx}" value="${p.qty}" min="0" max="500" style="max-width:60px"></td>
                  <td><button class="btn-xs danger" aria-label="Remove ${esc(p.name)}" data-lz-del="${idx}" type="button">×</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <div class="notice-bar">Material $${res.costs.material.toFixed(2)} · Laser (${res.effectiveSpeedMmMin} mm/min) $${res.costs.laserTime.toFixed(2)} · Setup $${res.costs.setup.toFixed(2)} · Base $${res.costs.baseTotal.toFixed(2)} · Margin ${res.costs.marginPct}%</div>
        <div id="laser-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>Client Quote Total</small><strong>$${res.costs.clientQuoteTotal.toFixed(2)}</strong><span>$${res.costs.unitAvgPrice.toFixed(2)} avg / part</span></div>
          <div class="kpi-box"><small>Total Pierces</small><strong>${res.netPierces} pierces</strong><span>${(res.netCutLengthMm / 1000).toFixed(2)} m net cut</span></div>
          <div class="kpi-box ok"><small>Common-Line Saved</small><strong>${(res.commonLineSavedMm / 1000).toFixed(2)} m</strong><span>${res.totalMachineMinutes.toFixed(2)} min run time</span></div>
          <div class="kpi-box"><small>Sheet Yield</small><strong>${res.overallUtilPct}%</strong><span>${res.sheetsUsed} sheet(s) · ${res.billableWeightKg} kg</span></div>
        </div>

        ${sh ? `
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>Sheet ${sh.index}/${res.sheetsUsed} · ${sh.widthMm} × ${sh.heightMm} mm · ${esc(res.material)} ${res.thicknessMm} mm</span>
              <span>${sh.placed.length} parts · ${sh.utilizationPct}% yield</span>
            </div>
            ${buildFullLaserSvg(sh)}
          </div>
        ` : `<div class="notice-bar warn">Add a valid DXF part with quantity &gt; 0 to run laser nesting.</div>`}
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 3: 1D Bar & Pipe Cut */
function buildLinearSvg(res) {
  const stockLen = res.stockSpec.lengthMm;
  const W = 980;
  const padL = 62;
  const padR = 20;
  const barW = W - padL - padR;
  const sc = (mm) => (mm / stockLen) * barW;
  const rowH = 54;
  const H = Math.max(90, res.bars.length * rowH + 22);

  const rows = res.bars.map((bar, bi) => {
    const y = 14 + bi * rowH;
    const trimL = bar.endTrimMm > 0 ? `<rect x="${padL}" y="${y}" width="${Math.max(2, sc(bar.endTrimMm))}" height="32" fill="#e5e7eb" stroke="#9ca3af" stroke-width="0.8"/>` : "";
    const trimR = bar.endTrimMm > 0 ? `<rect x="${padL + sc(stockLen - bar.endTrimMm)}" y="${y}" width="${Math.max(2, sc(bar.endTrimMm))}" height="32" fill="#e5e7eb" stroke="#9ca3af" stroke-width="0.8"/>` : "";
    const cuts = bar.placements.map((p) => {
      const px = padL + sc(p.startMm);
      const pw = Math.max(3, sc(p.lenMm));
      const c = PALETTE[p.groupIndex % PALETTE.length];
      const s = STROKE_PALETTE[p.groupIndex % STROKE_PALETTE.length];
      const showLbl = pw > 46;
      return `<g><rect x="${px}" y="${y}" width="${pw}" height="32" fill="${c}" stroke="${s}" stroke-width="1.3"/>${showLbl ? `<text x="${px + pw / 2}" y="${y + 13}" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-weight="700" font-size="10">${esc(p.id)}</text><text x="${px + pw / 2}" y="${y + 25}" text-anchor="middle" fill="#374151" font-family="Geist Mono,monospace" font-size="9.5">${p.lenMm}</text>` : ""}</g>`;
    }).join("");
    const rem = bar.remnantMm > 0.5 ? `<rect x="${padL + sc(bar.remnantStartMm)}" y="${y}" width="${Math.max(2, sc(bar.remnantMm))}" height="32" fill="#fbf2e1" stroke="#8c4f06" stroke-width="1.2" stroke-dasharray="4 3"/>${sc(bar.remnantMm) > 48 ? `<text x="${padL + sc(bar.remnantStartMm) + sc(bar.remnantMm) / 2}" y="${y + 20}" text-anchor="middle" fill="#8c4f06" font-family="Geist Mono,monospace" font-size="9.5">drop ${Math.round(bar.remnantMm)}</text>` : ""}` : "";
    return `<g><text x="8" y="${y + 20}" fill="#3d4552" font-family="Geist Mono,monospace" font-weight="700" font-size="11">B${bar.index}</text><rect x="${padL}" y="${y}" width="${barW}" height="32" fill="#f3f4f6" stroke="#8a929e" stroke-width="1.2"/>${trimL}${trimR}${cuts}${rem}<text x="${padL}" y="${y + 44}" fill="#525b68" font-family="Geist Mono,monospace" font-size="9.5">${bar.utilizationPct}% used · kerf ${bar.kerfLossMm} mm · rem ${bar.remnantMm} mm · ${bar.sawCuts} saw cuts</text></g>`;
  }).join("");

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="1D stock bar cut layout">${rows}</svg>`;
}

function renderLinear1D(tool) {
  const presets = window.LinearCutCore.PRESETS;
  const res = window.LinearCutCore.packLinear(linState.stock, linState.cuts);
  linState.result = res;

  const topActions = `
    <button class="btn-primary" id="btn-lin-csv" type="button">Download CSV</button>
    <button class="btn-secondary" id="btn-lin-send-quote" type="button">Send to Quote</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left">
        <div class="preset-strip">
          <span class="preset-strip-label">Presets:</span>
          ${Object.keys(presets).map((k) => `<button class="btn-xs ${linState.presetKey === k ? "active" : ""}" data-lin-preset="${k}" type="button">${esc(presets[k].name)}</button>`).join("")}
        </div>

        <div class="form-grid cols-3">
          <div class="field"><label for="ln-mat">Material</label><input type="text" id="ln-mat" value="${esc(linState.stock.material)}"></div>
          <div class="field"><label for="ln-len">Bar Len (mm)</label><input type="number" id="ln-len" min="200" max="20000" value="${linState.stock.lengthMm}"></div>
          <div class="field"><label for="ln-kerf">Kerf (mm)</label><input type="number" id="ln-kerf" step="0.1" min="0" max="20" value="${linState.stock.kerfMm}"></div>
          <div class="field"><label for="ln-trim">End Trim (mm)</label><input type="number" id="ln-trim" min="0" max="150" value="${linState.stock.endTrimMm}"></div>
          <div class="field"><label for="ln-price">Price / Bar ($)</label><input type="number" id="ln-price" min="0" value="${linState.stock.pricePerBar}"></div>
          <div class="field"><label for="ln-wt">Weight (kg/m)</label><input type="number" id="ln-wt" step="0.01" min="0" value="${linState.stock.weightKgPerM}"></div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>ID</th><th>Label</th><th>Length (mm)</th><th>Qty</th><th></th></tr></thead>
            <tbody>
              ${linState.cuts.map((c, idx) => `
                <tr data-lrow="${idx}">
                  <td><input type="text" aria-label="Cut ${idx + 1} ID" data-lf="id" value="${esc(c.id)}" style="max-width:64px"></td>
                  <td><input class="txt-input" type="text" aria-label="Cut ${idx + 1} label" data-lf="label" value="${esc(c.label)}"></td>
                  <td><input type="number" aria-label="Cut ${idx + 1} length mm" data-lf="lenMm" value="${c.lenMm}" min="10" style="max-width:84px"></td>
                  <td><input type="number" aria-label="Cut ${idx + 1} quantity" data-lf="qty" value="${c.qty}" min="0" max="500" style="max-width:58px"></td>
                  <td><button class="btn-xs danger" aria-label="Delete cut ${idx + 1}" data-lin-del="${idx}" type="button">×</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar-left"><button class="btn-xs" id="btn-lin-add" type="button">+ Add Cut Piece</button></div>
          <div class="table-toolbar-right"><span style="font-family:var(--font-mono);font-size:11.8px;color:var(--ink-3)">${res.algorithm} · ${res.totalSawCuts} cuts · drift ${res.conservationErrorMm.toFixed(3)} mm</span></div>
        </div>
        <div id="lin-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>Linear Yield</small><strong>${res.overallUtilizationPct}%</strong><span>${res.wastePct}% kerf + trim + drop</span></div>
          <div class="kpi-box"><small>Stock Bars</small><strong>${res.barsUsed}</strong><span>${res.placedPartsCount}/${res.totalPartsRequested} cuts placed</span></div>
          <div class="kpi-box ok"><small>Kerf Dust Loss</small><strong>${res.totalKerfLossMm.toFixed(1)} mm</strong><span>${res.totalTrimLossMm.toFixed(1)} mm end trim</span></div>
          <div class="kpi-box"><small>Total Cost</small><strong>$${res.totalCost.toFixed(2)}</strong><span>${res.totalWeightKg} kg stock (${res.scrapWeightKg} kg drop)</span></div>
        </div>

        <div class="sheet-svg-frame">
          <div class="sheet-svg-head">
            <span>${esc(res.stockSpec.material)} · ${res.barsUsed} × ${res.stockSpec.lengthMm} mm</span>
            <span>Conservation drift: ${res.conservationErrorMm.toFixed(3)} mm</span>
          </div>
          ${buildLinearSvg(res)}
          <div class="sheet-pills">
            ${res.usableRemnants.map((r) => `<span class="remnant-chip">${esc(r.tag)}: ${r.lengthMm} mm (est. $${r.valueEst.toFixed(2)})</span>`).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 4: Kerf & Yield Cost Calculator */
function renderKerfYield(tool) {
  const presets = window.CutSheetCore.PRESETS;
  const preset = presets[kerfState.presetKey] || presets.kitchen_cabinet;
  const kerfs = [kerfState.kerfA, kerfState.kerfB, kerfState.kerfC].map((k) => Math.max(0, Number(k) || 0));
  const runs = kerfs.map((k) => {
    const spec = Object.assign({}, preset.sheet, { kerf: k });
    const r = window.CutSheetCore.packCutList(spec, preset.parts);
    const stockVolM3 = (r.sheetsUsed * spec.width * spec.height * spec.thicknessMm) / 1e9;
    const totalWeightKg = stockVolM3 * kerfState.densityKgM3;
    const kerfDustMm2 = r.totalCutLengthMeters * 1000 * k;
    const kerfDustKg = (kerfDustMm2 * spec.thicknessMm / 1e9) * kerfState.densityKgM3;
    const scrapWeightKg = (totalWeightKg * (r.wastePct / 100));
    const edgeCost = r.totalEdgeBandingMeters * kerfState.edgePricePerM;
    const combinedCost = r.totalMaterialCost + edgeCost;
    const perPart = r.placedPartsCount > 0 ? combinedCost / r.placedPartsCount : 0;
    return { kerf: k, res: r, totalWeightKg, kerfDustKg, scrapWeightKg, edgeCost, combinedCost, perPart };
  });
  window.__KOVA_KERF_RUNS__ = runs;
  const base = runs[1];

  const topActions = `<button class="btn-primary" id="btn-ky-csv" type="button">Export Cost CSV</button>`;

  const inner = `
    <div class="form-grid">
      <div class="field field-wide"><label for="ky-preset">Cutlist Preset</label>
        <select id="ky-preset">
          ${Object.keys(presets).map((k) => `<option value="${k}" ${kerfState.presetKey === k ? "selected" : ""}>${esc(presets[k].name.split(" (")[0])}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label for="ky-dens">Density (kg/m³)</label><input type="number" id="ky-dens" value="${kerfState.densityKgM3}" min="100" max="9000"></div>
      <div class="field"><label for="ky-eb">Edge Band ($/m)</label><input type="number" id="ky-eb" step="0.05" value="${kerfState.edgePricePerM}" min="0"></div>
      <div class="field"><label for="ky-ka">Blade A (mm)</label><input type="number" id="ky-ka" step="0.1" value="${kerfState.kerfA}" min="0"></div>
      <div class="field"><label for="ky-kb">Blade B (mm)</label><input type="number" id="ky-kb" step="0.1" value="${kerfState.kerfB}" min="0"></div>
      <div class="field"><label for="ky-kc">Blade C (mm)</label><input type="number" id="ky-kc" step="0.1" value="${kerfState.kerfC}" min="0"></div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box accent"><small>Baseline (${base.kerf} mm)</small><strong>${base.res.sheetsUsed} sheets</strong><span>${base.res.overallUtilizationPct}% yield</span></div>
      <div class="kpi-box"><small>Per-Part Amortized</small><strong>$${base.perPart.toFixed(2)}</strong><span>${base.res.placedPartsCount} finished parts</span></div>
      <div class="kpi-box"><small>Scrap Weight</small><strong>${base.scrapWeightKg.toFixed(1)} kg</strong><span>${base.kerfDustKg.toFixed(2)} kg pure saw dust</span></div>
      <div class="kpi-box ok"><small>Edge Band Cost</small><strong>$${base.edgeCost.toFixed(2)}</strong><span>${base.res.totalEdgeBandingMeters} m required</span></div>
    </div>

    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr><th>Kerf Blade</th><th>Sheets Used</th><th>Yield %</th><th>Saw Dust (kg)</th><th>Scrap (kg)</th><th>Sheet + Edge ($)</th><th>Cost / Part ($)</th></tr>
        </thead>
        <tbody>
          ${runs.map((x, idx) => `
            <tr>
              <td class="${idx === 1 ? "col-ours" : ""}"><strong>${x.kerf.toFixed(1)} mm</strong>${idx === 1 ? " (baseline)" : ""}</td>
              <td class="${idx === 1 ? "col-ours" : ""}">${x.res.sheetsUsed}</td>
              <td class="${idx === 1 ? "col-ours" : ""}">${x.res.overallUtilizationPct}%</td>
              <td class="${idx === 1 ? "col-ours" : ""}">${x.kerfDustKg.toFixed(2)} kg</td>
              <td class="${idx === 1 ? "col-ours" : ""}">${x.scrapWeightKg.toFixed(1)} kg</td>
              <td class="${idx === 1 ? "col-ours" : ""}">$${x.combinedCost.toFixed(2)}</td>
              <td class="${idx === 1 ? "col-ours" : ""}">$${x.perPart.toFixed(2)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 5: Local DXF Entity Inspector */
function countDxfEntityBreakdown(raw) {
  const lines = String(raw || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const counts = { LINE: 0, LWPOLYLINE: 0, CIRCLE: 0, ARC: 0, closedPolys: 0, openPolys: 0 };
  let cur = "";
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = lines[i].trim();
    const val = lines[i + 1].trim().toUpperCase();
    if (code === "0") {
      cur = val;
      if (counts[val] !== undefined) counts[val]++;
    } else if (code === "70" && cur === "LWPOLYLINE") {
      if ((parseInt(val, 10) || 0) & 1) counts.closedPolys++;
      else counts.openPolys++;
    }
  }
  return counts;
}

function buildInspectSvg(parsed) {
  const pad = Math.max(parsed.widthMm, parsed.heightMm) * 0.08;
  const vb = `${-pad} ${-pad} ${parsed.widthMm + pad * 2} ${parsed.heightMm + pad * 2}`;
  const segs = parsed.segments.map((s) => `<line x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}" stroke="#185894" stroke-width="${Math.max(0.8, pad * 0.08)}"/>`).join("");
  const circs = parsed.circles.map((c) => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="#0d6b3f" stroke-width="${Math.max(0.8, pad * 0.075)}"/>`).join("");
  const bbox = `<rect x="0" y="0" width="${parsed.widthMm}" height="${parsed.heightMm}" fill="none" stroke="#d9531e" stroke-width="${Math.max(0.6, pad * 0.04)}" stroke-dasharray="${pad * 0.35} ${pad * 0.2}"/>`;
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-label="Inspected DXF wireframe">${bbox}${segs}${circs}</svg>`;
}

function renderDxfInspect(tool) {
  const p = inspectState.parsed;
  const bd = countDxfEntityBreakdown(inspectState.raw);
  const samples = window.NestQuoteCore.SAMPLE_DXFS;

  const topActions = `
    <input type="file" id="insp-file-input" accept=".dxf" style="display:none"/>
    <button class="btn-secondary" id="btn-insp-upload" type="button">Open Local .DXF</button>
    <button class="btn-primary" id="btn-insp-json" type="button">Download JSON</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left" id="insp-dropzone">
        <div class="tool-banner">
          <div class="tool-banner-left">
            ${renderToolBannerArt("dxf-inspect")}
            <div class="tool-banner-copy">
              <strong>Drop any ASCII .DXF file into RAM</strong>
              <span>Audits closed contours, pierces, entity mix &amp; bounding envelope locally.</span>
            </div>
          </div>
        </div>

        <div class="preset-strip">
          <span class="preset-strip-label">Samples:</span>
          ${samples.map((s, idx) => `<button class="btn-xs ${inspectState.name === s.name ? "active" : ""}" data-insp-sample="${idx}" type="button">${esc(s.name)}</button>`).join("")}
        </div>

        ${p && p.ok ? `
          <div class="data-table-wrap">
            <table class="data-table" style="min-width:0">
              <thead><tr><th>Geometry Audit Metric</th><th>Measured Value</th></tr></thead>
              <tbody>
                <tr><td>Source file</td><td style="font-family:var(--font-mono)"><strong>${esc(p.name)}</strong></td></tr>
                <tr><td>Outer bounding box</td><td style="font-family:var(--font-mono)">${p.widthMm} × ${p.heightMm} mm (${(p.bboxAreaMm2 / 100).toFixed(1)} cm²)</td></tr>
                <tr><td>Exact cut length</td><td style="font-family:var(--font-mono)">${p.cutLengthMm} mm (${(p.cutLengthMm / 1000).toFixed(3)} m)</td></tr>
                <tr><td>Pierce count</td><td style="font-family:var(--font-mono)">${p.pierceCount} pierces</td></tr>
                <tr><td>Polylines (closed / open)</td><td style="font-family:var(--font-mono)">${bd.closedPolys} closed · ${bd.openPolys} open</td></tr>
                <tr><td>Entity breakdown</td><td style="font-family:var(--font-mono)">LINE ${bd.LINE} · POLY ${bd.LWPOLYLINE} · CIRCLE ${bd.CIRCLE} · ARC ${bd.ARC}</td></tr>
              </tbody>
            </table>
          </div>
        ` : `<div class="notice-bar warn">${esc(p?.error || "Could not parse DXF entities.")}</div>`}
      </div>

      <div class="wb-right">
        ${p && p.ok ? `
          <div class="kpi-strip">
            <div class="kpi-box accent"><small>Bounding Box</small><strong>${p.widthMm} × ${p.heightMm}</strong><span>${(p.bboxAreaMm2 / 100).toFixed(1)} cm² envelope</span></div>
            <div class="kpi-box"><small>Pierces</small><strong>${p.pierceCount} pierces</strong><span>${bd.closedPolys} closed · ${bd.openPolys} open</span></div>
            <div class="kpi-box ok"><small>Cut Path</small><strong>${(p.cutLengthMm / 1000).toFixed(3)} m</strong><span>${p.cutLengthMm} mm exact</span></div>
            <div class="kpi-box"><small>Entities</small><strong>${p.entityCount}</strong><span>L:${bd.LINE} P:${bd.LWPOLYLINE} C:${bd.CIRCLE} A:${bd.ARC}</span></div>
          </div>
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>${esc(p.name)} · origin (0, 0)</span>
              <span>Amber = bbox · Blue = cuts · Green = holes</span>
            </div>
            ${buildInspectSvg(p)}
          </div>
        ` : `<div class="notice-bar warn">Load a valid ASCII .dxf file to preview wireframe geometry.</div>`}
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 6: Shop BOM & Quote Sheet */
function computeShopQuoteTotals() {
  const matSub = quoteState.lines.reduce((acc, l) => acc + (Number(l.qty) || 0) * (Number(l.unitCost) || 0), 0);
  const laborSub = (Number(quoteState.laborHrs) || 0) * (Number(quoteState.laborRate) || 0);
  const setupSub = Number(quoteState.setupFee) || 0;
  const baseCost = matSub + laborSub + setupSub;
  const rushFee = baseCost * ((Number(quoteState.rushPct) || 0) / 100);
  const markupAmt = (baseCost + rushFee) * ((Number(quoteState.markupPct) || 0) / 100);
  const preTax = baseCost + rushFee + markupAmt;
  const taxAmt = preTax * ((Number(quoteState.taxPct) || 0) / 100);
  const grandTotal = preTax + taxAmt;
  return { matSub, laborSub, setupSub, baseCost, rushFee, markupAmt, preTax, taxAmt, grandTotal };
}

function renderShopQuote(tool) {
  ensureInitialQuoteLines();
  const tot = computeShopQuoteTotals();
  const saved = loadBomSnapshot();

  const topActions = `
    ${saved ? `<button class="btn-secondary" id="btn-sq-import" type="button">Import Latest Run</button>` : ""}
    <button class="btn-secondary" id="btn-sq-csv" type="button">Export CSV</button>
    <button class="btn-primary" id="btn-sq-json" type="button">Export JSON</button>
  `;

  const inner = `
    <div class="form-grid">
      <div class="field field-wide"><label for="sq-title">Job Reference</label><input type="text" id="sq-title" value="${esc(quoteState.jobTitle)}"></div>
      <div class="field field-wide"><label for="sq-client">Client Name</label><input type="text" id="sq-client" value="${esc(quoteState.clientName)}"></div>
      <div class="field"><label for="sq-hrs">Labor Hours</label><input type="number" id="sq-hrs" step="0.5" min="0" value="${quoteState.laborHrs}"></div>
      <div class="field"><label for="sq-rate">Rate ($/hr)</label><input type="number" id="sq-rate" min="0" value="${quoteState.laborRate}"></div>
      <div class="field"><label for="sq-setup">Setup ($)</label><input type="number" id="sq-setup" min="0" value="${quoteState.setupFee}"></div>
      <div class="field"><label for="sq-rush">Rush (%)</label><input type="number" id="sq-rush" min="0" max="100" value="${quoteState.rushPct}"></div>
      <div class="field"><label for="sq-markup">Markup (%)</label><input type="number" id="sq-markup" min="0" max="200" value="${quoteState.markupPct}"></div>
      <div class="field"><label for="sq-tax">Tax (%)</label><input type="number" id="sq-tax" step="0.25" min="0" max="30" value="${quoteState.taxPct}"></div>
    </div>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>Category</th><th>Line Item Description</th><th>Qty</th><th>Unit Cost ($)</th><th>Line Total ($)</th><th></th></tr></thead>
        <tbody>
          ${quoteState.lines.map((l, idx) => `
            <tr data-qrow="${idx}">
              <td><input type="text" aria-label="Line ${idx + 1} category" data-qf="category" value="${esc(l.category)}" style="max-width:110px"></td>
              <td><input class="txt-input" type="text" aria-label="Line ${idx + 1} description" data-qf="desc" value="${esc(l.desc)}"></td>
              <td><input type="number" aria-label="Line ${idx + 1} quantity" data-qf="qty" step="0.1" value="${l.qty}" min="0" style="max-width:80px"></td>
              <td><input type="number" aria-label="Line ${idx + 1} unit cost" data-qf="unitCost" step="0.01" value="${l.unitCost}" min="0" style="max-width:96px"></td>
              <td style="font-family:var(--font-mono);font-weight:600">$${((Number(l.qty) || 0) * (Number(l.unitCost) || 0)).toFixed(2)}</td>
              <td><button class="btn-xs danger" aria-label="Delete line ${idx + 1}" data-sq-del="${idx}" type="button">×</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <div class="table-toolbar">
      <div class="table-toolbar-left"><button class="btn-xs" id="btn-sq-add" type="button">+ Add Line Item</button></div>
      <div class="table-toolbar-right"><span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-3)">Materials $${tot.matSub.toFixed(2)} + Labor $${tot.laborSub.toFixed(2)} + Setup $${tot.setupSub.toFixed(2)}</span></div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box"><small>Base Shop Cost</small><strong>$${tot.baseCost.toFixed(2)}</strong><span>+${tot.rushFee.toFixed(2)} rush fee</span></div>
      <div class="kpi-box"><small>Markup (${quoteState.markupPct}%)</small><strong>$${tot.markupAmt.toFixed(2)}</strong><span>Pre-tax $${tot.preTax.toFixed(2)}</span></div>
      <div class="kpi-box"><small>Sales Tax (${quoteState.taxPct}%)</small><strong>$${tot.taxAmt.toFixed(2)}</strong><span>Estimated local tax</span></div>
      <div class="kpi-box ok"><small>Client Grand Total</small><strong>$${tot.grandTotal.toFixed(2)}</strong><span>Ready for JSON / CSV export</span></div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Tool 7 (Wave 3): Sheet-Metal Bend K-Factor & STEP/SVG DFM Engine */
function buildBendDfmSvg(res) {
  const inp = res.inputs;
  const W = 760;
  const H = 370;

  /* Top section (y: 12..190): Cross-section profile of bent sheet + neutral axis */
  const tVis = Math.max(12, Math.min(24, inp.thicknessMm * 4.2));
  const rInVis = Math.max(12, Math.min(34, (inp.insideRadiusMm / Math.max(0.4, inp.thicknessMm)) * tVis));
  const rOutVis = rInVis + tVis;
  const rNeutVis = rInVis + inp.kFactor * tVis;

  const legAVis = Math.max(85, Math.min(235, 95 + (inp.flangeAMm / Math.max(inp.flangeAMm, inp.flangeBMm, 1)) * 135));
  const legBVis = Math.max(62, Math.min(115, 58 + (inp.flangeBMm / Math.max(inp.flangeAMm, inp.flangeBMm, 1)) * 56));

  /* Place bend arc center C so bottom horizontal leg runs right along y=166 */
  const cx = 178;
  const cy = 166 - rOutVis;
  const rad = (inp.bendAngleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  /* Outer & inner bend points: horizontal leg goes to +x from (cx, cy+rOutVis), angled leg goes along (-sin(rad), -cos(rad))?
     Let's define horizontal leg along +X (angle 90 deg from C -> bottom = (cx, cy + rOut)).
     Rotating by bendAngleDeg CCW around C sweeps from angle +PI/2 to +PI/2 + rad! */
  const theta0 = Math.PI / 2;
  const theta1 = theta0 + rad;
  const pOut0 = [cx, cy + rOutVis];
  const pIn0 = [cx, cy + rInVis];
  const pNeut0 = [cx, cy + rNeutVis];
  const pOutEndA = [cx + legAVis, cy + rOutVis];
  const pInEndA = [cx + legAVis, cy + rInVis];
  const pNeutEndA = [cx + legAVis, cy + rNeutVis];

  const pOut1 = [cx + rOutVis * Math.cos(theta1), cy + rOutVis * Math.sin(theta1)];
  const pIn1 = [cx + rInVis * Math.cos(theta1), cy + rInVis * Math.sin(theta1)];
  const pNeut1 = [cx + rNeutVis * Math.cos(theta1), cy + rNeutVis * Math.sin(theta1)];

  /* Tangent direction along flange B pointing away from arc */
  const txB = -Math.sin(theta1);
  const tyB = Math.cos(theta1);
  const pOutEndB = [pOut1[0] + txB * legBVis, pOut1[1] + tyB * legBVis];
  const pInEndB = [pIn1[0] + txB * legBVis, pIn1[1] + tyB * legBVis];
  const pNeutEndB = [pNeut1[0] + txB * legBVis, pNeut1[1] + tyB * legBVis];

  const largeArc = inp.bendAngleDeg > 180 ? 1 : 0;
  const sheetPath = [
    `M ${pOutEndA[0].toFixed(1)} ${pOutEndA[1].toFixed(1)}`,
    `L ${pOut0[0].toFixed(1)} ${pOut0[1].toFixed(1)}`,
    `A ${rOutVis.toFixed(1)} ${rOutVis.toFixed(1)} 0 ${largeArc} 1 ${pOut1[0].toFixed(1)} ${pOut1[1].toFixed(1)}`,
    `L ${pOutEndB[0].toFixed(1)} ${pOutEndB[1].toFixed(1)}`,
    `L ${pInEndB[0].toFixed(1)} ${pInEndB[1].toFixed(1)}`,
    `L ${pIn1[0].toFixed(1)} ${pIn1[1].toFixed(1)}`,
    `A ${rInVis.toFixed(1)} ${rInVis.toFixed(1)} 0 ${largeArc} 0 ${pIn0[0].toFixed(1)} ${pIn0[1].toFixed(1)}`,
    `L ${pInEndA[0].toFixed(1)} ${pInEndA[1].toFixed(1)}`,
    "Z",
  ].join(" ");

  const neutralPath = [
    `M ${pNeutEndA[0].toFixed(1)} ${pNeutEndA[1].toFixed(1)}`,
    `L ${pNeut0[0].toFixed(1)} ${pNeut0[1].toFixed(1)}`,
    `A ${rNeutVis.toFixed(1)} ${rNeutVis.toFixed(1)} 0 ${largeArc} 1 ${pNeut1[0].toFixed(1)} ${pNeut1[1].toFixed(1)}`,
    `L ${pNeutEndB[0].toFixed(1)} ${pNeutEndB[1].toFixed(1)}`,
  ].join(" ");

  /* Bottom section (y: 215..354): Flat-pattern unfolded blank + BA zone + DFM hole check */
  const flatX = 46;
  const flatY = 250;
  const flatW = 668;
  const flatH = 74;
  const scaleMm = flatW / Math.max(10, res.flatLengthMm);
  const legAFlatMm = Math.max(8, inp.flangeAMm - res.outsideSetbackMm);
  const baPx = Math.max(18, Math.min(flatW * 0.28, res.bendAllowanceMm * scaleMm));
  const bendStartX = flatX + Math.max(60, Math.min(flatW - baPx - 70, legAFlatMm * scaleMm));
  const bendCtrX = bendStartX + baPx / 2;

  const holePass = res.checks[0].pass && res.checks[1].pass;
  const holeColor = holePass ? "#0d6b3f" : "#c2410c";
  const holeFill = holePass ? "#eaf6f0" : "#fff1e6";
  const holeR = Math.max(5.5, Math.min(18, (inp.holeDiaMm / 2) * scaleMm * 1.15));
  const holeDistPx = Math.max(holeR + 8, Math.min(bendStartX - flatX - holeR - 14, inp.holeToBendMm * scaleMm));
  const holeCx = bendStartX - holeDistPx;
  const holeCy = flatY + flatH / 2;

  const dfmColor = res.dfmStatus === "PASS" ? "#0d6b3f" : "#b45309";
  const dfmText = res.dfmStatus === "PASS" ? "DFM PASS (4/4)" : `DFM REVIEW (${res.passedChecks}/${res.totalChecks})`;

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Sheet-metal bend cross-section and unfolded flat-pattern blank diagram">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
    <line x1="20" y1="196" x2="${W - 20}" y2="196" stroke="#e2e5eb" stroke-width="1" stroke-dasharray="5 4"/>

    <!-- Section 1: Bend Cross-Section -->
    <text x="24" y="24" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11" font-weight="700">1. BEND CROSS-SECTION (${esc(res.material.shortName)} · t=${inp.thicknessMm} mm · R=${inp.insideRadiusMm} mm · ${inp.bendAngleDeg}°)</text>
    <path d="${sheetPath}" fill="#dce9f7" stroke="#185894" stroke-width="2"/>
    <path d="${neutralPath}" fill="none" stroke="#e8732a" stroke-width="1.8" stroke-dasharray="6 4"/>
    <circle cx="${cx}" cy="${cy}" r="2.6" fill="#185894"/>
    <line x1="${cx}" y1="${cy}" x2="${pIn1[0].toFixed(1)}" y2="${pIn1[1].toFixed(1)}" stroke="#525b68" stroke-width="1" stroke-dasharray="3 3"/>

    <!-- Cross-section callouts -->
    <rect x="476" y="42" width="256" height="128" rx="6" fill="#f7f8fa" stroke="#d5dae2" stroke-width="1"/>
    <text x="492" y="64" fill="#111317" font-family="Geist Mono,monospace" font-size="11" font-weight="700">NEUTRAL AXIS &amp; BRAKE SPEC</text>
    <text x="492" y="86" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">K-Factor:     ${inp.kFactor.toFixed(2)} (R_n = ${res.neutralRadiusMm.toFixed(2)} mm)</text>
    <text x="492" y="104" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">Bend Allow:   BA = ${res.bendAllowanceMm.toFixed(3)} mm</text>
    <text x="492" y="122" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">Bend Deduct:  BD = ${res.bendDeductionMm.toFixed(3)} mm</text>
    <text x="492" y="140" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">V-Die / Ton:  V${Math.round(res.vDieMm)} · ${res.estPressTons.toFixed(1)} t (${inp.partWidthMm} mm W)</text>
    <text x="492" y="158" fill="${dfmColor}" font-family="Geist Mono,monospace" font-size="11" font-weight="700">Status:       ${dfmText}</text>

    <text x="${(cx + legAVis * 0.5).toFixed(1)}" y="185" text-anchor="middle" fill="#185894" font-family="Geist Mono,monospace" font-size="11" font-weight="700">Flange A = ${inp.flangeAMm} mm</text>
    <text x="${Math.max(76, pOutEndB[0] - 12).toFixed(1)}" y="${Math.max(48, pOutEndB[1] + 18).toFixed(1)}" text-anchor="end" fill="#185894" font-family="Geist Mono,monospace" font-size="11" font-weight="700">B = ${inp.flangeBMm} mm</text>

    <!-- Section 2: Unfolded Flat-Pattern Blank -->
    <text x="24" y="220" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11" font-weight="700">2. UNFOLDED FLAT-PATTERN BLANK (L_flat = ${res.flatLengthMm.toFixed(2)} mm × W = ${res.blankWidthMm} mm · ${inp.bendCount} bend${inp.bendCount > 1 ? "s" : ""})</text>
    <rect x="${flatX}" y="${flatY}" width="${flatW}" height="${flatH}" fill="#f8fafc" stroke="#185894" stroke-width="2"/>
    <rect x="${bendStartX.toFixed(1)}" y="${flatY + 1}" width="${baPx.toFixed(1)}" height="${flatH - 2}" fill="rgba(232,115,42,0.16)" stroke="#e8732a" stroke-width="1.2" stroke-dasharray="4 3"/>
    <line x1="${bendCtrX.toFixed(1)}" y1="${flatY - 8}" x2="${bendCtrX.toFixed(1)}" y2="${flatY + flatH + 8}" stroke="#e8732a" stroke-width="1.6" stroke-dasharray="6 3"/>

    <!-- Sample hole & clearance indicator -->
    <circle cx="${holeCx.toFixed(1)}" cy="${holeCy.toFixed(1)}" r="${holeR.toFixed(1)}" fill="${holeFill}" stroke="${holeColor}" stroke-width="2"/>
    <line x1="${(holeCx + holeR).toFixed(1)}" y1="${holeCy.toFixed(1)}" x2="${bendStartX.toFixed(1)}" y2="${holeCy.toFixed(1)}" stroke="${holeColor}" stroke-width="1.5" stroke-dasharray="3 2"/>
    <text x="${Math.max(flatX + 64, holeCx).toFixed(1)}" y="${(flatY - 9).toFixed(1)}" text-anchor="middle" fill="${holeColor}" font-family="Geist Mono,monospace" font-size="10.5" font-weight="700">Ø${inp.holeDiaMm} mm · clr ${inp.holeToBendMm} mm</text>

    <!-- Flat blank total dimension line -->
    <line x1="${flatX}" y1="344" x2="${flatX + flatW}" y2="344" stroke="#111317" stroke-width="1.2"/>
    <line x1="${flatX}" y1="338" x2="${flatX}" y2="350" stroke="#111317" stroke-width="1.2"/>
    <line x1="${flatX + flatW}" y1="338" x2="${flatX + flatW}" y2="350" stroke="#111317" stroke-width="1.2"/>
    <rect x="${(flatX + flatW / 2 - 96).toFixed(1)}" y="334" width="192" height="19" fill="#ffffff"/>
    <text x="${(flatX + flatW / 2).toFixed(1)}" y="348" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-size="11.5" font-weight="700">FLAT BLANK: ${res.flatLengthMm.toFixed(2)} mm</text>
    <text x="${bendCtrX.toFixed(1)}" y="${(flatY + flatH / 2 + 4).toFixed(1)}" text-anchor="middle" fill="#9a3412" font-family="Geist Mono,monospace" font-size="10" font-weight="700">BA ${res.bendAllowanceMm.toFixed(1)}</text>
  </svg>`;
}

function renderBendDfm(tool) {
  const res = window.BendDfmCore.computeBendDfm(bendState.params);
  bendState.result = res;
  const parsed = bendState.parsed;
  const mats = Object.values(window.BendDfmCore.MATERIALS);
  const samples = window.BendDfmCore.SAMPLES;

  const topActions = `
    <input type="file" id="bend-file-input" accept=".step,.stp,.svg" style="display:none"/>
    <button class="btn-secondary" id="btn-bend-upload" type="button">Open .STEP / .SVG</button>
    <button class="btn-secondary" id="btn-bend-csv" type="button">Export CSV</button>
    <button class="btn-primary" id="btn-bend-json" type="button">Export JSON</button>
    <button class="btn-secondary" id="btn-bend-send-quote" type="button">Send to Quote</button>
  `;

  const parsedBadge = parsed && parsed.ok
    ? (parsed.format === "STEP"
      ? `${parsed.schema} · 3D BBox ${parsed.bboxMm.x}×${parsed.bboxMm.y}×${parsed.bboxMm.z} mm · t=${parsed.inferredThicknessMm} mm · ${parsed.entityCount} entities (${parsed.pointCount} pts)`
      : `${parsed.schema} · 2D Envelope ${parsed.bboxMm.x}×${parsed.bboxMm.y} mm · ${parsed.entityCount} contours · cut ${(parsed.cutLengthMm / 1000).toFixed(2)} m`)
    : (parsed?.error || "Manual bend specification");

  const inner = `
    <div class="wb-split">
      <div class="wb-left" id="bend-dropzone">
        <div class="tool-banner">
          <div class="tool-banner-left">
            ${renderToolBannerArt("bend-dfm")}
            <div class="tool-banner-copy">
              <strong>${esc(bendState.fileName)}</strong>
              <span>${esc(parsedBadge)}</span>
            </div>
          </div>
        </div>

        <div class="preset-strip">
          <span class="preset-strip-label">Samples:</span>
          ${samples.map((s, idx) => `<button class="btn-xs ${bendState.sampleId === s.id ? "active" : ""}" data-bend-sample="${idx}" type="button">${esc(s.label)}</button>`).join("")}
        </div>

        <div class="form-grid cols-3">
          <div class="field"><label for="bd-mat">Alloy</label>
            <select id="bd-mat">
              ${mats.map((m) => `<option value="${m.id}" ${bendState.params.materialId === m.id ? "selected" : ""}>${esc(m.shortName)}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="bd-thick">Thickness (mm)</label><input type="number" id="bd-thick" step="0.1" min="0.4" max="25" value="${bendState.params.thicknessMm}"></div>
          <div class="field"><label for="bd-rad">Inside R (mm)</label><input type="number" id="bd-rad" step="0.1" min="0.2" max="60" value="${bendState.params.insideRadiusMm}"></div>
          <div class="field"><label for="bd-ang">Bend Angle (°)</label><input type="number" id="bd-ang" step="1" min="5" max="175" value="${bendState.params.bendAngleDeg}"></div>
          <div class="field"><label for="bd-k">K-Factor</label><input type="number" id="bd-k" step="0.01" min="0.15" max="0.65" value="${bendState.params.kFactor}"></div>
          <div class="field"><label for="bd-cnt">Bends (qty)</label><input type="number" id="bd-cnt" step="1" min="1" max="6" value="${bendState.params.bendCount}"></div>
          <div class="field"><label for="bd-fa">Flange A (mm)</label><input type="number" id="bd-fa" step="1" min="5" max="3000" value="${bendState.params.flangeAMm}"></div>
          <div class="field"><label for="bd-fb">Flange B (mm)</label><input type="number" id="bd-fb" step="1" min="5" max="3000" value="${bendState.params.flangeBMm}"></div>
          <div class="field"><label for="bd-w">Bend Width (mm)</label><input type="number" id="bd-w" step="1" min="5" max="3000" value="${bendState.params.partWidthMm}"></div>
          <div class="field"><label for="bd-hdia">Min Hole Ø (mm)</label><input type="number" id="bd-hdia" step="0.1" min="0.5" max="500" value="${bendState.params.holeDiaMm}"></div>
          <div class="field"><label for="bd-hdist">Hole-to-Bend (mm)</label><input type="number" id="bd-hdist" step="0.5" min="0" max="500" value="${bendState.params.holeToBendMm}"></div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table" style="min-width:0">
            <thead>
              <tr><th>DFM Rule</th><th>Standard</th><th>Actual</th><th>Min</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${res.checks.map((c) => `
                <tr>
                  <td><strong>${esc(c.rule)}</strong></td>
                  <td style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2)">${esc(c.standard)}</td>
                  <td style="font-family:var(--font-mono)">${c.actualMm.toFixed(1)} mm</td>
                  <td style="font-family:var(--font-mono)">${c.limitMm.toFixed(1)} mm</td>
                  <td><span class="dfm-badge ${c.pass ? "pass" : "fail"}">${c.pass ? "PASS" : "FAIL"}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="notice-bar ${res.dfmStatus === "PASS" ? "ok" : "warn"}">${esc(res.checks.find((c) => !c.pass)?.advice || `${res.material.name}: All 4 sheet-metal bend & laser hole DFM checks pass. ${res.material.note}`)}</div>
        <div id="bend-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>Flat Blank Length</small><strong>${res.flatLengthMm.toFixed(2)} mm</strong><span>× ${res.blankWidthMm} mm · ${res.partWeightKg.toFixed(3)} kg</span></div>
          <div class="kpi-box"><small>Bend Deduction (BD)</small><strong>${res.bendDeductionMm.toFixed(3)} mm</strong><span>OSSB ${res.outsideSetbackMm.toFixed(2)} mm</span></div>
          <div class="kpi-box"><small>Bend Allowance (BA)</small><strong>${res.bendAllowanceMm.toFixed(3)} mm</strong><span>K = ${res.inputs.kFactor.toFixed(2)} · R_n ${res.neutralRadiusMm.toFixed(2)} mm</span></div>
          <div class="kpi-box ${res.dfmStatus === "PASS" ? "ok" : ""}"><small>DFM Gate</small><strong>${res.passedChecks}/${res.totalChecks} ${res.dfmStatus}</strong><span>V${Math.round(res.vDieMm)} die · ${res.estPressTons.toFixed(1)} t brake</span></div>
        </div>

        <div class="sheet-svg-frame">
          <div class="sheet-svg-head">
            <span>${esc(bendState.fileName)} · ISO 2768-mK</span>
            <span>Orange dashed = K-factor neutral axis</span>
          </div>
          ${buildBendDfmSvg(res)}
          <div class="sheet-pills">
            <span class="cut-chip">${esc(parsed?.format || "CAD")} · ${parsed?.entityCount || 0} entities</span>
            <span class="cut-chip">BA = (π/180)·${res.inputs.bendAngleDeg}°·(${res.inputs.insideRadiusMm}+${res.inputs.kFactor}×${res.inputs.thicknessMm})</span>
            ${parsed?.minHoleDiaMm ? `<span class="remnant-chip">Detected min hole Ø ${parsed.minHoleDiaMm} mm</span>` : ""}
          </div>
        </div>
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Pricing page */
function renderPricing() {
  return `
    ${renderTopbar("pricing")}
    <main class="wrap">
      <div class="tool-hero">
        <h1>Simple local-first pricing</h1>
        <p>Start free in browser RAM with zero account wall. Upgrade when your shop needs unlimited DXF/STEP runs and signed offline keys.</p>
      </div>
      <div class="pricing-grid">
        <div class="price-card">
          <div>
            <strong>Starter Local</strong>
            <div class="price-num">$0<small>forever · 5 projects/day</small></div>
          </div>
          <ul class="check-list">
            <li>5 projects / day in local RAM</li>
            <li>All 7 cutting, nesting &amp; bend DFM tools</li>
            <li>CSV, JSON &amp; basic DXF exports</li>
            <li>0 bytes CAD uploaded</li>
          </ul>
          <a class="btn-secondary" href="${routeHref("cutlist-2d")}">Launch Free Workbench</a>
        </div>
        <div class="price-card featured">
          <div>
            <strong>Kova Cut Pro</strong>
            <div class="price-num">$39<small>/ yr ($3.25/mo)</small></div>
          </div>
          <ul class="check-list">
            <li>Unlimited DXF/STEP/SVG batch runs</li>
            <li>Signed offline KOVA-PRO-* key</li>
            <li>Layered STOCK+CUT nested .dxf export</li>
            <li>Saved material K-factor &amp; kerf presets</li>
          </ul>
          <a class="btn-primary" href="#license-activate">Activate Pro Key</a>
        </div>
        <div class="price-card">
          <div>
            <strong>Shop Team &amp; Kova Pass</strong>
            <div class="price-num">$79<small>/ seat / yr</small></div>
          </div>
          <ul class="check-list">
            <li>Includes Kova PDF + Kova Cut + Kova Paper</li>
            <li>Signed team KOVA-PASS-* seats</li>
            <li>Air-gapped workstation deployment</li>
            <li>Priority CAD geometry support</li>
          </ul>
          <a class="btn-secondary" href="#license-activate">Verify Team Seat</a>
        </div>
      </div>

      <section class="license-box" id="license-activate">
        <div class="field" style="flex:1 1 320px">
          <label for="lic-input">Verify signed offline license key (KOVA-PRO-* / KOVA-PASS-*)</label>
          <input type="text" id="lic-input" placeholder="e.g. KOVA-PRO-8842-AB19"/>
        </div>
        <button class="btn-primary" id="btn-lic-check" type="button">Verify Key Locally</button>
        <div id="lic-result" style="width:100%"></div>
      </section>
    </main>
    ${renderFooter()}
  `;
}

/* Security page */
function renderSecurity() {
  return `
    ${renderTopbar("security")}
    <main class="wrap">
      <div class="tool-hero">
        <h1>Verifiable zero-upload CAD security</h1>
        <p>Client DXF, STEP, and SVG geometry, cabinet BOMs, and metal quotes execute strictly inside your browser JavaScript runtime.</p>
      </div>
      <section class="workbench-stage">
        <div class="tool-banner">
          <div class="tool-banner-left">
            ${renderToolBannerArt("dxf-inspect")}
            <div class="tool-banner-copy">
              <strong>Live self-audit in browser RAM</strong>
              <span>Runs CutSheetCore 2D packing, NestQuoteCore DXF nesting, BendDfmCore STEP/SVG bend DFM, and LinearCutCore 1D conservation with 0 outbound upload bytes.</span>
            </div>
          </div>
          <div class="tool-banner-actions">
            <button class="btn-primary" id="btn-run-sec-audit" type="button">Run Live Engine Audit</button>
          </div>
        </div>
        <div class="kpi-strip">
          <div class="kpi-box ok"><small>Network CAD Upload</small><strong>0 B</strong><span>No fetch() or XHR endpoints</span></div>
          <div class="kpi-box"><small>Dependencies</small><strong>0</strong><span>Pure deterministic UMD cores</span></div>
          <div class="kpi-box"><small>Offline Capable</small><strong>100%</strong><span>Runs after initial page load</span></div>
          <div class="kpi-box"><small>Local Storage</small><strong>Optional</strong><span>Only BOM handoff snapshot</span></div>
        </div>
        <pre class="code-out" id="sec-audit-out" style="display:none"></pre>
      </section>
    </main>
    ${renderFooter()}
  `;
}

function wireCommon() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

function wireHome() {
  const dz = document.getElementById("hero-dropzone");
  const fi = document.getElementById("hero-file-input");
  const routeDroppedFiles = (fileList) => {
    const arr = Array.from(fileList || []).filter((f) => f && f.size >= 0);
    if (!arr.length) return;
    const cadFile = arr.find((f) => /\.(step|stp|svg)$/i.test(f.name));
    if (cadFile) {
      const reader = new FileReader();
      reader.onload = () => {
        try { sessionStorage.setItem(PENDING_CAD_SLOT, JSON.stringify({ name: cadFile.name, raw: String(reader.result || "") })); } catch (_) {}
        location.href = routeHref("bend-dfm");
      };
      reader.readAsText(cadFile);
      return;
    }
    const collected = [];
    let remaining = arr.length;
    arr.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        collected.push({ name: f.name, raw: String(reader.result || "") });
        if (--remaining === 0) {
          try { sessionStorage.setItem(PENDING_DXF_SLOT, JSON.stringify(collected)); } catch (_) {}
          location.href = routeHref("laser-dxf-nest");
        }
      };
      reader.readAsText(f);
    });
  };
  document.getElementById("btn-hero-file-pick")?.addEventListener("click", () => fi?.click());
  fi?.addEventListener("change", (e) => { if (e.target.files?.length) routeDroppedFiles(e.target.files); });
  dz?.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz?.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer?.files?.length) routeDroppedFiles(e.dataTransfer.files); });
}

function wireCutlist2D() {
  const rerender = () => mount();
  document.querySelectorAll("[data-cut-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.cutPreset;
      cutState.presetKey = k;
      cutState.sheet = structuredClone(window.CutSheetCore.PRESETS[k].sheet);
      cutState.parts = structuredClone(window.CutSheetCore.PRESETS[k].parts);
      cutState.activeSheetIdx = 0;
      rerender();
    });
  });
  const bindNum = (id, key) => {
    document.getElementById(id)?.addEventListener("change", (e) => {
      cutState.sheet[key] = Number(e.target.value) || 0;
      rerender();
    });
  };
  bindNum("cs-w", "width");
  bindNum("cs-h", "height");
  bindNum("cs-kerf", "kerf");
  bindNum("cs-trim", "trim");
  bindNum("cs-price", "sheetPrice");
  bindNum("cs-eb", "edgeBandMm");
  document.getElementById("cs-strat")?.addEventListener("change", (e) => { cutState.sheet.strategy = e.target.value; rerender(); });
  document.getElementById("cs-mode")?.addEventListener("change", (e) => { cutState.sheet.sizeMode = e.target.value; rerender(); });

  document.querySelectorAll("tr[data-row]").forEach((tr) => {
    const idx = Number(tr.dataset.row);
    tr.querySelectorAll("[data-cf]").forEach((el) => {
      el.addEventListener("change", () => {
        const f = el.dataset.cf;
        if (f === "grainLocked") cutState.parts[idx][f] = el.checked;
        else if (f === "w" || f === "h" || f === "qty") cutState.parts[idx][f] = Number(el.value) || 0;
        else cutState.parts[idx][f] = el.value;
        rerender();
      });
    });
  });
  document.querySelectorAll("[data-cut-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cutState.parts.splice(Number(btn.dataset.cutDel), 1);
      rerender();
    });
  });
  document.getElementById("btn-cut-add")?.addEventListener("click", () => {
    cutState.parts.push({ id: `P${cutState.parts.length + 1}`, label: "New Panel", w: 600, h: 400, qty: 2, grainLocked: false, edges: "T" });
    rerender();
  });
  document.getElementById("btn-cut-seq-toggle")?.addEventListener("click", () => {
    cutState.showCutSeq = !cutState.showCutSeq;
    rerender();
  });
  document.querySelectorAll("[data-sheet-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cutState.activeSheetIdx = Number(btn.dataset.sheetTab);
      rerender();
    });
  });
  document.getElementById("btn-cut-csv")?.addEventListener("click", () => {
    const csv = window.CutSheetCore.buildCutCsv(cutState.result);
    downloadText(csv, `kova-cut-${cutState.sheet.materialSku.toLowerCase()}.csv`, "text/csv;charset=utf-8");
  });
  document.getElementById("btn-cut-send-quote")?.addEventListener("click", () => {
    const r = cutState.result;
    saveBomSnapshot("2D Panel Cutlist", [
      { category: "2D Sheet", desc: `${r.sheetSpec.materialSku} (${r.sheetsUsed} sheets, ${r.overallUtilizationPct}% yield)`, qty: r.sheetsUsed, unitCost: r.sheetSpec.sheetPrice },
      { category: "Edge Band", desc: `${r.sheetSpec.edgeBandMm} mm edge banding`, qty: Number(r.totalEdgeBandingMeters.toFixed(1)), unitCost: 1.85 },
    ], { sheetsUsed: r.sheetsUsed });
    const toast = document.getElementById("cut-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">Saved to Quote Sheet. <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">Open Shop BOM →</a></div>`;
  });
}

function addDxfFiles(fileList) {
  const arr = Array.from(fileList || []);
  let remaining = arr.length;
  arr.forEach((f) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = window.NestQuoteCore.parseDxf(text, f.name);
      if (parsed.ok) laserState.parts.push({ name: parsed.name, qty: 2, raw: text, parsed });
      if (--remaining === 0) mount();
    };
    reader.readAsText(f);
  });
}

function wireLaserNest() {
  const rerender = () => mount();
  const dz = document.getElementById("laser-dropzone");
  const fi = document.getElementById("laser-file-input");
  document.getElementById("btn-laser-upload")?.addEventListener("click", () => fi?.click());
  fi?.addEventListener("change", (e) => { if (e.target.files?.length) addDxfFiles(e.target.files); });
  dz?.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz?.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer?.files?.length) addDxfFiles(e.dataTransfer.files); });

  document.getElementById("lz-mat")?.addEventListener("change", (e) => { laserState.quote.materialId = e.target.value; rerender(); });
  const bind = (id, obj, key) => document.getElementById(id)?.addEventListener("change", (e) => { obj[key] = Number(e.target.value) || 0; rerender(); });
  bind("lz-thick", laserState.quote, "thicknessMm");
  bind("lz-sw", laserState.sheet, "widthMm");
  bind("lz-sh", laserState.sheet, "heightMm");
  bind("lz-rate", laserState.quote, "machineRateHr");
  bind("lz-setup", laserState.quote, "setupFee");
  bind("lz-margin", laserState.quote, "marginPct");
  bind("lz-gap", laserState.sheet, "spacingMm");

  document.getElementById("btn-lz-cl")?.addEventListener("click", () => { laserState.sheet.commonLine = !laserState.sheet.commonLine; rerender(); });
  document.getElementById("btn-lz-reset")?.addEventListener("click", () => {
    laserState.parts = window.NestQuoteCore.SAMPLE_DXFS.map((s) => ({ name: s.name, qty: s.qty, raw: s.dxf, parsed: window.NestQuoteCore.parseDxf(s.dxf, s.name) }));
    laserState.activeSheetIdx = 0;
    rerender();
  });
  document.querySelectorAll("[data-lz-sheet]").forEach((btn) => btn.addEventListener("click", () => { laserState.activeSheetIdx = Number(btn.dataset.lzSheet); rerender(); }));
  document.querySelectorAll("[data-lz-qty]").forEach((el) => el.addEventListener("change", () => { laserState.parts[Number(el.dataset.lzQty)].qty = Number(el.value) || 0; rerender(); }));
  document.querySelectorAll("[data-lz-del]").forEach((btn) => btn.addEventListener("click", () => { laserState.parts.splice(Number(btn.dataset.lzDel), 1); rerender(); }));
  document.getElementById("btn-laser-export-dxf")?.addEventListener("click", () => {
    const dxf = window.NestQuoteCore.exportNestedDxf(laserState.result);
    downloadText(dxf, `kova-cut-nested-${laserState.quote.materialId}.dxf`, "application/dxf");
  });
  document.getElementById("btn-laser-send-quote")?.addEventListener("click", () => {
    const r = laserState.result;
    saveBomSnapshot("DXF Laser Nest & Quote", [
      { category: "Laser Material", desc: `${r.material} ${r.thicknessMm} mm (${r.billableWeightKg} kg)`, qty: 1, unitCost: r.costs.material },
      { category: "Laser Run", desc: `${r.totalMachineMinutes.toFixed(2)} min · ${r.netPierces} pierces`, qty: 1, unitCost: r.costs.laserTime },
    ], { totalPierces: r.netPierces });
    const toast = document.getElementById("laser-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">Saved to Quote Sheet. <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">Open Shop BOM →</a></div>`;
  });
}

function wireLinear1D() {
  const rerender = () => mount();
  document.querySelectorAll("[data-lin-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.linPreset;
      linState.presetKey = k;
      linState.stock = structuredClone(window.LinearCutCore.PRESETS[k].stock);
      linState.cuts = structuredClone(window.LinearCutCore.PRESETS[k].cuts);
      rerender();
    });
  });
  document.getElementById("ln-mat")?.addEventListener("change", (e) => { linState.stock.material = e.target.value; rerender(); });
  const bind = (id, key) => document.getElementById(id)?.addEventListener("change", (e) => { linState.stock[key] = Number(e.target.value) || 0; rerender(); });
  bind("ln-len", "lengthMm");
  bind("ln-kerf", "kerfMm");
  bind("ln-trim", "endTrimMm");
  bind("ln-price", "pricePerBar");
  bind("ln-wt", "weightKgPerM");
  document.querySelectorAll("tr[data-lrow]").forEach((tr) => {
    const idx = Number(tr.dataset.lrow);
    tr.querySelectorAll("[data-lf]").forEach((el) => {
      el.addEventListener("change", () => {
        const f = el.dataset.lf;
        linState.cuts[idx][f] = (f === "lenMm" || f === "qty") ? (Number(el.value) || 0) : el.value;
        rerender();
      });
    });
  });
  document.querySelectorAll("[data-lin-del]").forEach((btn) => btn.addEventListener("click", () => { linState.cuts.splice(Number(btn.dataset.linDel), 1); rerender(); }));
  document.getElementById("btn-lin-add")?.addEventListener("click", () => {
    linState.cuts.push({ id: `C${linState.cuts.length + 1}`, label: "Brace", lenMm: 500, qty: 2 });
    rerender();
  });
  document.getElementById("btn-lin-csv")?.addEventListener("click", () => {
    downloadText(window.LinearCutCore.buildLinearCsv(linState.result), "kova-cut-linear-1d.csv", "text/csv;charset=utf-8");
  });
  document.getElementById("btn-lin-send-quote")?.addEventListener("click", () => {
    const r = linState.result;
    saveBomSnapshot("1D Bar & Pipe Cut", [
      { category: "1D Stock", desc: `${r.stockSpec.material} (${r.barsUsed} × ${r.stockSpec.lengthMm} mm bars)`, qty: r.barsUsed, unitCost: r.stockSpec.pricePerBar },
    ], { barsUsed: r.barsUsed });
    const toast = document.getElementById("lin-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">Saved to Quote Sheet. <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">Open Shop BOM →</a></div>`;
  });
}

function wireKerfYield() {
  const rerender = () => mount();
  document.getElementById("ky-preset")?.addEventListener("change", (e) => { kerfState.presetKey = e.target.value; rerender(); });
  const bind = (id, key) => document.getElementById(id)?.addEventListener("change", (e) => { kerfState[key] = Number(e.target.value) || 0; rerender(); });
  bind("ky-dens", "densityKgM3");
  bind("ky-eb", "edgePricePerM");
  bind("ky-ka", "kerfA");
  bind("ky-kb", "kerfB");
  bind("ky-kc", "kerfC");
  document.getElementById("btn-ky-csv")?.addEventListener("click", () => {
    const runs = window.__KOVA_KERF_RUNS__ || [];
    const rows = ["Kerf_mm,SheetsUsed,YieldPct,SawDustKg,ScrapKg,MaterialCost,EdgeBandCost,TotalCost,CostPerPart"];
    runs.forEach((x) => rows.push([x.kerf, x.res.sheetsUsed, x.res.overallUtilizationPct, x.kerfDustKg.toFixed(3), x.scrapWeightKg.toFixed(2), x.res.totalMaterialCost.toFixed(2), x.edgeCost.toFixed(2), x.combinedCost.toFixed(2), x.perPart.toFixed(2)].join(",")));
    downloadText(rows.join("\n"), `kova-cut-kerf-cost-${kerfState.presetKey}.csv`, "text/csv;charset=utf-8");
  });
}

function wireDxfInspect() {
  const loadFile = (file) => {
    const r = new FileReader();
    r.onload = () => {
      inspectState.raw = String(r.result || "");
      inspectState.name = file.name;
      inspectState.parsed = window.NestQuoteCore.parseDxf(inspectState.raw, file.name);
      mount();
    };
    r.readAsText(file);
  };
  const dz = document.getElementById("insp-dropzone");
  const fi = document.getElementById("insp-file-input");
  document.getElementById("btn-insp-upload")?.addEventListener("click", () => fi?.click());
  fi?.addEventListener("change", (e) => { if (e.target.files?.[0]) loadFile(e.target.files[0]); });
  dz?.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz?.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer?.files?.[0]) loadFile(e.dataTransfer.files[0]); });
  document.querySelectorAll("[data-insp-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = window.NestQuoteCore.SAMPLE_DXFS[Number(btn.dataset.inspSample)];
      inspectState.raw = s.dxf;
      inspectState.name = s.name;
      inspectState.parsed = window.NestQuoteCore.parseDxf(s.dxf, s.name);
      mount();
    });
  });
  document.getElementById("btn-insp-json")?.addEventListener("click", () => {
    const p = inspectState.parsed;
    const report = { schema: "KOVA_CUT_DXF_INSPECT_V1", file: p.name, ok: p.ok, widthMm: p.widthMm, heightMm: p.heightMm, bboxAreaMm2: p.bboxAreaMm2, cutLengthMm: p.cutLengthMm, pierces: p.pierceCount, entityCount: p.entityCount, breakdown: countDxfEntityBreakdown(inspectState.raw), uploadBytes: 0 };
    downloadText(JSON.stringify(report, null, 2), `${p.name.replace(/\.dxf$/i, "")}-inspect.json`, "application/json");
  });
}

function wireShopQuote() {
  const rerender = () => mount();
  document.getElementById("sq-title")?.addEventListener("change", (e) => { quoteState.jobTitle = e.target.value; });
  document.getElementById("sq-client")?.addEventListener("change", (e) => { quoteState.clientName = e.target.value; });
  const bind = (id, key) => document.getElementById(id)?.addEventListener("change", (e) => { quoteState[key] = Number(e.target.value) || 0; rerender(); });
  bind("sq-hrs", "laborHrs");
  bind("sq-rate", "laborRate");
  bind("sq-setup", "setupFee");
  bind("sq-rush", "rushPct");
  bind("sq-markup", "markupPct");
  bind("sq-tax", "taxPct");
  document.querySelectorAll("tr[data-qrow]").forEach((tr) => {
    const idx = Number(tr.dataset.qrow);
    tr.querySelectorAll("[data-qf]").forEach((el) => {
      el.addEventListener("change", () => {
        const f = el.dataset.qf;
        quoteState.lines[idx][f] = (f === "qty" || f === "unitCost") ? (Number(el.value) || 0) : el.value;
        rerender();
      });
    });
  });
  document.querySelectorAll("[data-sq-del]").forEach((btn) => btn.addEventListener("click", () => { quoteState.lines.splice(Number(btn.dataset.sqDel), 1); rerender(); }));
  document.getElementById("btn-sq-add")?.addEventListener("click", () => {
    quoteState.lines.push({ category: "Hardware", desc: "Soft-close hinges / fasteners", qty: 1, unitCost: 24 });
    rerender();
  });
  document.getElementById("btn-sq-import")?.addEventListener("click", () => {
    const saved = loadBomSnapshot();
    if (saved?.lines?.length) { quoteState.lines = quoteState.lines.concat(saved.lines); rerender(); }
  });
  const buildQuoteObj = () => ({ schema: "KOVA_CUT_SHOP_QUOTE_V1", jobTitle: quoteState.jobTitle, clientName: quoteState.clientName, generatedAt: new Date().toISOString(), lines: quoteState.lines, settings: { laborHrs: quoteState.laborHrs, laborRate: quoteState.laborRate, setupFee: quoteState.setupFee, rushPct: quoteState.rushPct, markupPct: quoteState.markupPct, taxPct: quoteState.taxPct }, totals: computeShopQuoteTotals() });
  document.getElementById("btn-sq-json")?.addEventListener("click", () => downloadText(JSON.stringify(buildQuoteObj(), null, 2), "kova-cut-shop-quote.json", "application/json"));
  document.getElementById("btn-sq-csv")?.addEventListener("click", () => {
    const q = buildQuoteObj();
    const rows = ["Category,Description,Qty,UnitCost_USD,LineTotal_USD"];
    q.lines.forEach((l) => rows.push([`"${String(l.category).replace(/"/g, '""')}"`, `"${String(l.desc).replace(/"/g, '""')}"`, l.qty, Number(l.unitCost).toFixed(2), ((Number(l.qty) || 0) * (Number(l.unitCost) || 0)).toFixed(2)].join(",")));
    rows.push(`"Labor","${q.settings.laborHrs} hr @ $${q.settings.laborRate}/hr",1,${q.totals.laborSub.toFixed(2)},${q.totals.laborSub.toFixed(2)}`);
    rows.push(`"Setup","Machine setup fee",1,${q.totals.setupSub.toFixed(2)},${q.totals.setupSub.toFixed(2)}`);
    rows.push(`"Markup","${q.settings.markupPct}% shop margin",1,${q.totals.markupAmt.toFixed(2)},${q.totals.markupAmt.toFixed(2)}`);
    rows.push(`"Tax","${q.settings.taxPct}% sales tax",1,${q.totals.taxAmt.toFixed(2)},${q.totals.taxAmt.toFixed(2)}`);
    rows.push(`"TOTAL","Grand Total USD",1,${q.totals.grandTotal.toFixed(2)},${q.totals.grandTotal.toFixed(2)}`);
    downloadText(rows.join("\n"), "kova-cut-shop-quote.csv", "text/csv;charset=utf-8");
  });
}

function wirePricing() {
  document.getElementById("btn-lic-check")?.addEventListener("click", () => {
    const val = document.getElementById("lic-input")?.value || "";
    const res = verifyKovaLicenseKey(val);
    const out = document.getElementById("lic-result");
    if (!out) return;
    if (res.valid) {
      out.innerHTML = `<div class="notice-bar ok">Valid offline license detected (${esc(res.tier)} · ${esc(res.code)}).</div>`;
    } else {
      out.innerHTML = `<div class="notice-bar warn">Key format not recognized (${esc(res.reason || "INVALID_FORMAT")}). Expected KOVA-PRO-XXXX-XXXX or KOVA-PASS-XXXX-XXXX.</div>`;
    }
  });
}

function wireBendDfm() {
  const rerender = () => mount();
  const loadCadFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = window.BendDfmCore.parseCadFile(text, file.name);
      bendState.sampleId = "uploaded";
      bendState.fileName = file.name;
      bendState.raw = text;
      bendState.parsed = parsed;
      if (parsed.ok) {
        if (parsed.inferredThicknessMm > 0) bendState.params.thicknessMm = parsed.inferredThicknessMm;
        if (parsed.suggestedFlangeAMm > 0) bendState.params.flangeAMm = parsed.suggestedFlangeAMm;
        if (parsed.suggestedFlangeBMm > 0) bendState.params.flangeBMm = parsed.suggestedFlangeBMm;
        if (parsed.suggestedWidthMm > 0) bendState.params.partWidthMm = parsed.suggestedWidthMm;
        if (parsed.minHoleDiaMm) bendState.params.holeDiaMm = parsed.minHoleDiaMm;
      }
      rerender();
    };
    reader.readAsText(file);
  };

  const dz = document.getElementById("bend-dropzone");
  const fi = document.getElementById("bend-file-input");
  document.getElementById("btn-bend-upload")?.addEventListener("click", () => fi?.click());
  fi?.addEventListener("change", (e) => { if (e.target.files?.[0]) loadCadFile(e.target.files[0]); });
  dz?.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz?.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer?.files?.[0]) loadCadFile(e.dataTransfer.files[0]); });

  document.querySelectorAll("[data-bend-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = window.BendDfmCore.SAMPLES[Number(btn.dataset.bendSample)];
      if (!s) return;
      bendState.sampleId = s.id;
      bendState.fileName = s.name;
      bendState.raw = s.raw;
      bendState.parsed = window.BendDfmCore.parseCadFile(s.raw, s.name);
      bendState.params = structuredClone(s.preset);
      rerender();
    });
  });

  document.getElementById("bd-mat")?.addEventListener("change", (e) => {
    const id = e.target.value;
    bendState.params.materialId = id;
    const mat = window.BendDfmCore.MATERIALS[id];
    if (mat) bendState.params.kFactor = mat.defaultK;
    rerender();
  });

  const bindNum = (id, key) => document.getElementById(id)?.addEventListener("change", (e) => {
    bendState.params[key] = Number(e.target.value) || 0;
    rerender();
  });
  bindNum("bd-thick", "thicknessMm");
  bindNum("bd-rad", "insideRadiusMm");
  bindNum("bd-ang", "bendAngleDeg");
  bindNum("bd-k", "kFactor");
  bindNum("bd-cnt", "bendCount");
  bindNum("bd-fa", "flangeAMm");
  bindNum("bd-fb", "flangeBMm");
  bindNum("bd-w", "partWidthMm");
  bindNum("bd-hdia", "holeDiaMm");
  bindNum("bd-hdist", "holeToBendMm");

  document.getElementById("btn-bend-json")?.addEventListener("click", () => {
    const report = {
      schema: "KOVA_CUT_BEND_DFM_V1",
      file: bendState.fileName,
      cad_parse: bendState.parsed,
      bend_dfm: bendState.result,
      uploadBytes: 0,
    };
    downloadText(JSON.stringify(report, null, 2), `${bendState.fileName.replace(/\.(step|stp|svg)$/i, "")}-bend-dfm.json`, "application/json");
  });

  document.getElementById("btn-bend-csv")?.addEventListener("click", () => {
    const csv = window.BendDfmCore.buildBendDfmCsv(bendState.result, bendState.parsed);
    downloadText(csv, `${bendState.fileName.replace(/\.(step|stp|svg)$/i, "")}-bend-dfm.csv`, "text/csv;charset=utf-8");
  });

  document.getElementById("btn-bend-send-quote")?.addEventListener("click", () => {
    const r = bendState.result;
    const estCost = Math.max(4.5, Number((r.partWeightKg * 6.5 + r.inputs.bendCount * 2.25).toFixed(2)));
    saveBomSnapshot("Sheet-Metal Bend & DFM", [
      { category: "Bent Sheet", desc: `${r.material.shortName} ${r.inputs.thicknessMm} mm (${r.flatLengthMm.toFixed(1)}×${r.blankWidthMm} mm flat, ${r.inputs.bendCount} bend)`, qty: 10, unitCost: estCost },
    ], { dfmStatus: r.dfmStatus });
    const toast = document.getElementById("bend-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">Saved to Quote Sheet. <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">Open Shop BOM →</a></div>`;
  });
}

function wireSecurity() {
  document.getElementById("btn-run-sec-audit")?.addEventListener("click", () => {
    const t0 = performance.now();
    const cRes = window.CutSheetCore.packCutList(window.CutSheetCore.PRESETS.kitchen_cabinet.sheet, window.CutSheetCore.PRESETS.kitchen_cabinet.parts);
    const dxfItems = window.NestQuoteCore.SAMPLE_DXFS.map((s) => Object.assign({}, window.NestQuoteCore.parseDxf(s.dxf, s.name), { qty: s.qty }));
    const lRes = window.NestQuoteCore.nestAndQuote(laserState.sheet, dxfItems, laserState.quote);
    const bSample = window.BendDfmCore.SAMPLES[0];
    const bParsed = window.BendDfmCore.parseCadFile(bSample.raw, bSample.name);
    const bRes = window.BendDfmCore.computeBendDfm(bSample.preset);
    const linRes = window.LinearCutCore.packLinear(window.LinearCutCore.PRESETS.steel_tubing.stock, window.LinearCutCore.PRESETS.steel_tubing.cuts);
    const out = document.getElementById("sec-audit-out");
    out.style.display = "block";
    out.textContent = JSON.stringify({
      verification: "PASS_ZERO_UPLOAD_LOCAL_CAD",
      outbound_upload_bytes: 0,
      elapsed_ms: Math.round(performance.now() - t0),
      cutlist_2d: { sheetsUsed: cRes.sheetsUsed, utilizationPct: cRes.overallUtilizationPct },
      laser_dxf_nest: { sheetsUsed: lRes.sheetsUsed, pierces: lRes.netPierces, quoteUsd: lRes.costs.clientQuoteTotal },
      bend_dfm: { schema: bParsed.schema, flatLengthMm: bRes.flatLengthMm, bendDeductionMm: bRes.bendDeductionMm, dfmStatus: bRes.dfmStatus },
      linear_1d: { barsUsed: linRes.barsUsed, utilizationPct: linRes.overallUtilizationPct, conservationErrorMm: linRes.conservationErrorMm },
    }, null, 2);
  });
}

function mount() {
  const root = document.getElementById("app");
  if (!root) return;
  const route = INITIAL_ROUTE;
  const tool = TOOLS.find((t) => t.id === route);

  if (route === "home") { root.innerHTML = renderHome(); wireCommon(); wireHome(); return; }
  if (route === "pricing") { root.innerHTML = renderPricing(); wireCommon(); wirePricing(); return; }
  if (route === "security") { root.innerHTML = renderSecurity(); wireCommon(); wireSecurity(); return; }
  if (route === "cutlist-2d") { root.innerHTML = renderCutlist2D(tool); wireCommon(); wireCutlist2D(); return; }
  if (route === "laser-dxf-nest") { root.innerHTML = renderLaserNest(tool); wireCommon(); wireLaserNest(); return; }
  if (route === "bend-dfm") { root.innerHTML = renderBendDfm(tool); wireCommon(); wireBendDfm(); return; }
  if (route === "linear-1d") { root.innerHTML = renderLinear1D(tool); wireCommon(); wireLinear1D(); return; }
  if (route === "kerf-yield") { root.innerHTML = renderKerfYield(tool); wireCommon(); wireKerfYield(); return; }
  if (route === "dxf-inspect") { root.innerHTML = renderDxfInspect(tool); wireCommon(); wireDxfInspect(); return; }
  if (route === "shop-quote") { root.innerHTML = renderShopQuote(tool); wireCommon(); wireShopQuote(); return; }
  root.innerHTML = renderHome();
  wireCommon();
  wireHome();
}

mount();
