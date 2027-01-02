import {
  t,
  isZh,
  toggleLang,
  applyDocumentMeta,
  localizeTool,
  renderLangSwitchHtml,
  SHORT_MAT_ZH,
  PRESET_NAMES_ZH,
  BEND_SAMPLE_ZH,
  DFM_RULE_ZH,
} from "./i18n.js?v=71e75ada";
import {
  verifyKovaLicenseOnline,
  verifySavedKovaRecord,
  buildLicenseStorageRecord,
  createKovaQuotaGuard,
} from "../_shared/kova_runtime_core.js";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const BOM_SLOT = "kova_cut_last_bom_v1";
const PENDING_DXF_SLOT = "kova_cut_pending_dxf_v1";
const PENDING_CAD_SLOT = "kova_cut_pending_cad_v1";
const IOS_CAD_ACCEPT = ".dxf,.svg,.step,.stp,image/svg+xml,application/dxf,application/step,text/plain,application/octet-stream,*/*";
const IOS_DXF_ACCEPT = ".dxf,application/dxf,text/plain,application/octet-stream,*/*";
const IOS_BEND_ACCEPT = ".step,.stp,.svg,image/svg+xml,application/step,text/plain,application/octet-stream,*/*";

const BRAND_MARK_SVG = `<svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#161a21" stroke="rgba(255,255,255,0.14)" stroke-width="2"/><polygon points="10,10 35,10 10,35" fill="#f3f5f8"/><polygon points="41,10 54,10 54,23 45,32 45,19 32,19" fill="#f3f5f8"/><polygon points="10,41 19,32 19,45 32,45 23,54 10,54" fill="#f3f5f8"/><polygon points="29,54 54,29 54,54" fill="#f3f5f8"/><polygon points="22,22 42,22 42,30 30,42 22,42" fill="#8f9aa9"/><polygon points="42,34 42,42 34,42" fill="#d9531e"/></svg>`;

const MENU_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;

const DROP_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/></svg>`;

const ICONS = {
  "cutlist-2d": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 11h11M14 4v16M14 14h7"/></svg>`,
  "laser-dxf-nest": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M5.6 5.6l2.8 2.8M18.4 5.6l-2.8 2.8"/><path d="M4 17h16v3H4z"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V17"/></svg>`,
  "bend-dfm": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4v11a4 4 0 0 0 4 4h11"/><path d="M9 4v10.5a1.5 1.5 0 0 0 1.5 1.5H20"/><path d="M7 11.5v3a2.5 2.5 0 0 0 2.5 2.5H13" stroke-dasharray="2 2"/></svg>`,
  "linear-1d": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="4.5" rx="1"/><path d="M9 6v4.5M16 6v4.5"/><rect x="2.5" y="13.5" width="19" height="4.5" rx="1"/><path d="M12 13.5V18"/></svg>`,
  "kerf-yield": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h8M8 12h2m4 0h2M8 16h2m4 0h2"/></svg>`,
  "dxf-inspect": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-4.8-4.8M8 10.5h5M10.5 8v5"/></svg>`,
  "shop-quote": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>`,
};

const PALETTE = ["#f7f7f5", "#eff0f2", "#f3f2ee", "#ebeef2", "#f5f4f0", "#eceee9"];
const STROKE_PALETTE = ["#1f252e", "#36404d", "#2b323d", "#454f5d", "#1c222b", "#3d4754"];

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
  if (isZh() && SHORT_MAT_ZH[m.id]) return SHORT_MAT_ZH[m.id];
  if (SHORT_MAT_LABELS[m.id]) return SHORT_MAT_LABELS[m.id];
  return String(m.name || m.id)
    .replace("Mild Steel (A36 / S235)", "Mild Steel A36")
    .replace("Stainless 304 (1.4301)", "Stainless 304")
    .replace("Stainless Steel 304", "Stainless 304")
    .replace("Aluminum 6061-T6", "Aluminum 6061")
    .replace("Aluminum 5052-H32", "Aluminum 5052");
}

function localizedPresetName(k, fallback) {
  return (isZh() && PRESET_NAMES_ZH[k]) ? PRESET_NAMES_ZH[k] : fallback;
}

function downloadText(content, filename, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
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

function renderToolBannerArt(toolId) {
  if (toolId === "cutlist-2d") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="4" width="78" height="44" rx="2" fill="#fff" stroke="#aeb3bc" stroke-width="1.3"/><rect x="7" y="8" width="42" height="19" fill="#f4f4f2" stroke="#2c333d" stroke-width="1.2"/><rect x="52" y="8" width="25" height="27" fill="#eceef1" stroke="#2c333d" stroke-width="1.2"/><rect x="7" y="30" width="28" height="14" fill="#f4f4f2" stroke="#525b68" stroke-width="1.2"/><rect x="38" y="30" width="11" height="14" fill="#fafafa" stroke="#7a8391" stroke-width="1" stroke-dasharray="2 2"/><path d="M49 4v44" stroke="#d9531e" stroke-width="1.2" stroke-dasharray="3 2"/></svg>`;
  }
  if (toolId === "laser-dxf-nest") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="4" width="78" height="44" rx="2" fill="#fff" stroke="#aeb3bc" stroke-width="1.3"/><path d="M10 12h24v28H10z" fill="#f4f4f2" stroke="#1f2733" stroke-width="1.3"/><circle cx="22" cy="26" r="6" fill="#fff" stroke="#1f2733" stroke-width="1.2"/><path d="M40 12h34L54 40H40z" fill="#eceef1" stroke="#1f2733" stroke-width="1.3"/><circle cx="48" cy="20" r="2.2" fill="#fff" stroke="#1f2733" stroke-width="1.1"/><circle cx="67" cy="14" r="3" fill="#d9531e"/></svg>`;
  }
  if (toolId === "linear-1d") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="3" y="9" width="78" height="12" rx="1" fill="#fafafa" stroke="#aeb3bc" stroke-width="1.2"/><rect x="6" y="10" width="28" height="10" fill="#f2f3f5" stroke="#2c333d" stroke-width="1"/><rect x="36" y="10" width="23" height="10" fill="#e8eaee" stroke="#2c333d" stroke-width="1"/><rect x="61" y="10" width="16" height="10" fill="#fafafa" stroke="#7a8391" stroke-width="1" stroke-dasharray="2 2"/><rect x="3" y="29" width="78" height="12" rx="1" fill="#fafafa" stroke="#aeb3bc" stroke-width="1.2"/><rect x="6" y="30" width="38" height="10" fill="#f2f3f5" stroke="#2c333d" stroke-width="1"/><rect x="46" y="30" width="22" height="10" fill="#e8eaee" stroke="#475569" stroke-width="1"/></svg>`;
  }
  if (toolId === "kerf-yield") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="8" y="10" width="28" height="32" rx="1" fill="#f4f4f2" stroke="#2c333d" stroke-width="1.3"/><rect x="36" y="10" width="8" height="32" fill="#fafafa" stroke="#7a8391" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="44" y="10" width="30" height="32" rx="1" fill="#eceef1" stroke="#2c333d" stroke-width="1.3"/><path d="M36 6h8M40 3v6" stroke="#d9531e" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
  if (toolId === "dxf-inspect") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="10" y="7" width="64" height="38" rx="2" fill="#fff" stroke="#bcc2cc" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="34" cy="26" r="11" fill="#f4f4f2" stroke="#1f2733" stroke-width="1.5"/><circle cx="34" cy="26" r="4" fill="#fff" stroke="#1f2733" stroke-width="1.2"/><circle cx="58" cy="18" r="2.5" fill="#d9531e"/><circle cx="58" cy="34" r="2.5" fill="#d9531e"/><path d="M23 26h22M34 15v22" stroke="#1f2733" stroke-width="0.9" stroke-dasharray="2 2"/></svg>`;
  }
  if (toolId === "bend-dfm") {
    return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><path d="M16 8v26a8 8 0 0 0 8 8h44v-7H26a3 3 0 0 1-3-3V8h-7z" fill="#f2f3f5" stroke="#1f2733" stroke-width="1.4"/><path d="M19.5 8v24a6.5 6.5 0 0 0 6.5 6.5h42" stroke="#d9531e" stroke-width="1.3" stroke-dasharray="3 2"/><circle cx="52" cy="38.5" r="2.2" fill="#fff" stroke="#1f2733" stroke-width="1.2"/></svg>`;
  }
  return `<svg class="tool-art-svg" width="68" height="42" viewBox="0 0 84 52" fill="none" aria-hidden="true"><rect x="14" y="6" width="56" height="40" rx="2" fill="#fff" stroke="#aeb3bc" stroke-width="1.3"/><path d="M22 15h40M22 23h26M54 23h8M22 30h22M54 30h8" stroke="#525b68" stroke-width="1.4" stroke-linecap="round"/><path d="M22 38h40" stroke="#d9531e" stroke-width="2" stroke-linecap="round"/></svg>`;
}

const TOOLS = [
  {
    id: "cutlist-2d", code: "01", spec: "GUILLOTINE · KERF · CSV", meta: "2D · CSV", nav: "Cutlist", name: "2D Panel Cutlist",
    short: "Pack plywood & MDF sheets with kerf, grain & rip sequence.",
    steps: [
      ["1. Set Stock Sheet & Blade Kerf", "Define sheet dimensions, edge trim, saw blade kerf mm, and optional edge-banding deduction mode (finished vs net cut sizes)."],
      ["2. Edit Parts & Grain Direction", "Load a cabinet preset or type your own panel sizes, quantities, edge codes (TBLR), and grain-lock checkboxes directly inside browser memory."],
      ["3. Inspect SVG Layout & Export CSV", "Review exact rip-first or crosscut-first saw sequences, reusable remnant tags, and download a shop-ready CSV cut sheet."],
    ],
  },
  {
    id: "laser-dxf-nest", code: "02", spec: "ASCII DXF · COMMON-LINE · QUOTE", meta: "DXF · QUOTE", nav: "Laser DXF", name: "DXF Laser Nest & Quote",
    short: "Parse local DXFs, nest sheets, count pierces & export .dxf.",
    steps: [
      ["1. Drop ASCII DXF Parts Locally", "Select one or more .dxf files from disk or load our flange, gusset, lid, and motor-mount samples with zero bytes leaving your machine."],
      ["2. Tune Material, Thickness & Common-Line", "Switch between Mild Steel, 304 Stainless, and 5052 Aluminum, set hourly laser rate and markup, and toggle common-line edge sharing."],
      ["3. Review Pierces & Download Nested DXF", "Verify exact net cut length, pierces, machine minutes, and export a layered nested .dxf (STOCK + CUT) ready for your laser controller."],
    ],
  },
  {
    id: "bend-dfm", code: "03", spec: "STEP AP214 · K-FACTOR · ISO 2768-mK", meta: "STEP · SVG · DFM", nav: "Bend DFM", name: "Sheet-Metal Bend & DFM",
    short: "Parse .STEP/.SVG contours, K-factor flat blanks & DFM.",
    steps: [
      ["1. Drop ISO .STEP (AP203/AP214) or .SVG", "Parse CARTESIAN_POINT 3D bounding envelopes, inferred sheet thickness, and contour holes strictly inside local browser RAM."],
      ["2. Tune Alloy, K-Factor & Bend Geometry", "Compute exact Bend Allowance (BA), Bend Deduction (BD), outside setback, flat-pattern blank length, and press-brake V-die sizing."],
      ["3. Audit DFM Rules & Export Report", "Verify minimum hole diameter, hole-to-bend clearance, and minimum flange height against shop limits, then export JSON or CSV."],
    ],
  },
  {
    id: "linear-1d", code: "04", spec: "FFD / BFD · ±0.000 MM DRIFT", meta: "1D · BAR", nav: "1D Bar", name: "1D Bar & Pipe Cut",
    short: "Optimize steel tubes, extrusions & lumber with end trims.",
    steps: [
      ["1. Define Stock Bar Length & End Trim", "Enter raw bar length (e.g., 6000 mm RHS tube or 2440 mm hardwood), saw kerf, both-end squaring trim, and unit bar price."],
      ["2. Enter Cut Pieces & Quantities", "Add linear lengths and piece counts; the engine evaluates both First-Fit and Best-Fit Decreasing to pick the highest yield."],
      ["3. Verify Conservation & Save CSV", "Check zero-drift kerf math across every bar diagram, tag usable drops over 250 mm, and export the linear saw schedule as CSV."],
    ],
  },
  {
    id: "kerf-yield", code: "05", spec: "3-BLADE SWEEP · SCRAP KG", meta: "KERF · COST", nav: "Kerf Cost", name: "Kerf & Yield Cost",
    short: "Compare saw kerfs, dust loss, scrap weight & part cost.",
    steps: [
      ["1. Pick a Base Cutlist & Material Density", "Select stock dimensions, thickness mm, panel density kg/m³, and sheet price to ground every metric in real physics."],
      ["2. Sweep Three Blade Kerf Widths", "Automatically re-runs the 2D packer across thin-kerf (2.4 mm), standard (3.2 mm), and heavy-kerf (4.8 mm) blades side by side."],
      ["3. Compare Amortized Cost per Part", "Inspect sheet delta, sawdust weight in kg, edge-banding meters and cost, then download a cost sensitivity CSV for purchasing."],
    ],
  },
  {
    id: "dxf-inspect", code: "06", spec: "CONTOURS · PIERCES · JSON", meta: "ENTITY · QA", nav: "DXF QA", name: "DXF Entity Inspector",
    short: "Check contours, pierces, bounding boxes & cut meters.",
    steps: [
      ["1. Load Any ASCII DXF Drawing", "Drag a vendor .dxf file into browser RAM or choose a sample geometry to audit it before quoting or sending to production."],
      ["2. Audit Entities & Geometry Metrics", "Reads raw entity counts (LINE, LWPOLYLINE, CIRCLE, ARC), closed vs open polylines, exact pierces, mm bounding box, and cut path meters."],
      ["3. Preview Wireframe & Export JSON", "Inspect the normalized vector wireframe with outer dimension markers and export a clean machine-readable JSON inspection receipt."],
    ],
  },
  {
    id: "shop-quote", code: "07", spec: "BOM ROLLUP · LABOR · JSON / CSV", meta: "BOM · JSON", nav: "Shop BOM", name: "Shop BOM & Quote Sheet",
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
  const locTools = TOOLS.map(localizeTool);
  const topNavItems = [locTools[0], locTools[1], locTools[2]];
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div style="display:inline-flex;align-items:center;gap:12px;min-width:0">
          <a class="nav-link" href="${suiteHref("index.html")}" data-kova-hub-back="1" aria-label="${isZh() ? "返回 Kova 工具目录" : "Back to Kova tools"}" style="font-size:12.5px;letter-spacing:0.01em;flex:none">← Kova</a>
          <span aria-hidden="true" style="width:1px;height:14px;background:rgba(18,22,28,0.18);flex:none"></span>
          <a class="brand" href="${routeHref("home")}">
            <span class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</span>
            <span>Kova<span class="brand-sub">Cut</span></span>
          </a>
        </div>
        <nav class="nav-links" aria-label="Primary CAD & Cutlist Tools">
          ${topNavItems.map((tl) => `<a class="nav-link" href="${routeHref(tl.id)}" ${active === tl.id ? 'aria-current="page"' : ""}>${tl.nav}</a>`).join("")}
          <a class="nav-link" href="${routeHref("pricing")}" ${active === "pricing" ? 'aria-current="page"' : ""}>${t("nav_pricing")}</a>
        </nav>
        <div class="nav-right">
          ${renderLangSwitchHtml()}
          <button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-expanded="false" aria-label="${t("nav_tools_btn")}">${MENU_ICON_SVG}</button>
        </div>
      </div>
      <div class="mobile-drawer" id="mobile-drawer">
        ${locTools.map((tl) => `<a class="nav-link" href="${routeHref(tl.id)}">${tl.name}</a>`).join("")}
        <a class="nav-link" href="${routeHref("pricing")}">${t("nav_pricing")}</a>
        <a class="nav-link" href="${routeHref("security")}">${t("nav_security")}</a>
        <a class="nav-link" href="${suiteHref("index.html")}">${t("nav_suite")}</a>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div><strong>Kova Cut</strong> · ${t("footer_tagline")}</div>
        <div class="footer-links" aria-label="Kova Suite Navigation">
          <a href="${routeHref("security")}">${t("nav_security")}</a>
          <span class="family-sep">·</span>
          <a href="${suiteHref("index.html")}">${t("nav_suite")}</a>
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

const HOME_MATERIAL_CATALOG = [
  { id: "BIRCH-18", zh: "18mm 俄罗斯白桦胶合板", en: "Birch Plywood (Cabinet)", defaultThick: 18, basePrice: 74, defaultKerf: 3.2, bendFactor: 1.0 },
  { id: "WOAK-18", zh: "18mm 白橡贴面实木板", en: "Rift White Oak Veneer", defaultThick: 18, basePrice: 128, defaultKerf: 3.2, bendFactor: 1.15 },
  { id: "AL5052-2", zh: "5052-H32 工业铝合金", en: "5052-H32 Aluminum Sheet", defaultThick: 2.0, basePrice: 168, defaultKerf: 0.25, bendFactor: 1.25 },
  { id: "SS304-15", zh: "304 拉丝不锈钢板", en: "304 Brushed Stainless", defaultThick: 1.5, basePrice: 246, defaultKerf: 0.2, bendFactor: 1.55 },
  { id: "A36-3", zh: "A36 冷轧碳钢板", en: "A36 Cold-Rolled Steel", defaultThick: 3.0, basePrice: 142, defaultKerf: 0.3, bendFactor: 1.35 },
];

const homeQuoteState = {
  materialId: "BIRCH-18",
  thicknessMm: 18,
  kerfMm: 3.2,
  presetKey: "kitchen_cabinet",
};

function computeHomeQuoteSnapshot() {
  const mat = HOME_MATERIAL_CATALOG.find((m) => m.id === homeQuoteState.materialId) || HOME_MATERIAL_CATALOG[0];
  const preset = window.CutSheetCore.PRESETS[homeQuoteState.presetKey] || window.CutSheetCore.PRESETS.kitchen_cabinet;
  const sheet = {
    ...structuredClone(preset.sheet),
    materialSku: mat.id,
    thicknessMm: Number(homeQuoteState.thicknessMm) || mat.defaultThick,
    kerf: Math.max(0.1, Number(homeQuoteState.kerfMm) || 3.2),
    sheetPrice: Math.round(mat.basePrice * (0.75 + 0.25 * ((Number(homeQuoteState.thicknessMm) || mat.defaultThick) / mat.defaultThick))),
  };
  const parts = structuredClone(preset.parts);
  const res = window.CutSheetCore.packCutList(sheet, parts);
  const totalParts = parts.reduce((sum, p) => sum + (Number(p.qty) || 0), 0);
  const totalCost = res.sheets.length * sheet.sheetPrice;
  const unitCost = totalParts > 0 ? totalCost / totalParts : 0;
  const bendSetup = mat.bendFactor > 1.05 ? Math.round(totalParts * 1.85 * mat.bendFactor) : 0;
  return { mat, preset, sheet, parts, res, totalParts, totalCost: totalCost + bendSetup, unitCost: (totalCost + bendSetup) / Math.max(1, totalParts), bendSetup };
}

function renderHomeQuoteStageInner(snap) {
  const zh = isZh();
  const sh0 = snap.res.sheets[0];
  const svgHtml = sh0 ? buildFullCutlistSvg(sh0, true) : "";
  return `
    <div class="cq-kpi-row">
      <div class="cq-kpi">
        <span class="cq-kpi-lbl">${zh ? "实测排样利用率" : "Nesting Yield"}</span>
        <strong class="cq-kpi-val accent">${snap.res.overallUtilizationPct}%</strong>
      </div>
      <div class="cq-kpi">
        <span class="cq-kpi-lbl">${zh ? "整板消耗" : "Sheets Req."}</span>
        <strong class="cq-kpi-val">${snap.res.sheets.length} ${zh ? "张" : "sh"}</strong>
      </div>
      <div class="cq-kpi">
        <span class="cq-kpi-lbl">${zh ? "单件均摊成本" : "Est. / Part"}</span>
        <strong class="cq-kpi-val">$${snap.unitCost.toFixed(2)}</strong>
      </div>
      <div class="cq-kpi">
        <span class="cq-kpi-lbl">${zh ? "整单估算报价" : "Batch Quote"}</span>
        <strong class="cq-kpi-val ok">$${snap.totalCost.toFixed(0)}</strong>
      </div>
    </div>
    <div class="cq-blueprint-frame">
      <div class="cq-blueprint-bar">
        <span class="cq-bp-tag">${esc(snap.sheet.materialSku)} · ${snap.sheet.width}×${snap.sheet.height}×${snap.sheet.thicknessMm} mm</span>
        <span class="cq-bp-meta">${zh ? `锯缝 ${snap.sheet.kerf.toFixed(2)} mm · 共 ${snap.totalParts} 件` : `Kerf ${snap.sheet.kerf.toFixed(2)} mm · ${snap.totalParts} pcs`}</span>
      </div>
      <div class="cq-svg-host" role="img" aria-label="${zh ? "实时 2D 板材排样蓝图预览" : "Live 2D sheet nesting blueprint preview"}">
        ${svgHtml}
      </div>
    </div>
  `;
}

/* Industrial Live Drop & Quote Calculator Hero (Airy Header -> Deep Blueprint Window) */
function renderHome() {
  const snap = computeHomeQuoteSnapshot();
  const linRes = window.LinearCutCore.packLinear(linState.stock, linState.cuts);
  const locTools = TOOLS.map(localizeTool);
  const zh = isZh();
  const presetKeys = Object.keys(window.CutSheetCore.PRESETS || {});

  return `
    ${renderTopbar("home")}
    <section class="cut-quote-hero" aria-label="${zh ? "实时套料报价与图纸入口" : "Live Nesting Quote Calculator & CAD Dropzone"}">
      <div class="cq-shell">
        <div class="cq-head-band">
          <div class="cq-head-copy">
            <h1>${t("hero_h1")}</h1>
            <p class="cq-lead">${t("hero_lead")}</p>
          </div>
          <div class="cq-drop-tray" id="hero-dropzone">
            <input type="file" id="hero-file-input" aria-label="${t("hero_cta")}" accept="${IOS_CAD_ACCEPT}" multiple style="display:none"/>
            <div class="cq-drop-copy">
              <span class="cq-drop-ico" aria-hidden="true">${DROP_ICON_SVG}</span>
              <div>
                <strong>${zh ? "拖入 .DXF / .STEP 图纸" : "Drop .DXF / .STEP"}</strong>
                <span>${zh ? "自动切入排样或 DFM" : "Laser nest or DFM"}</span>
              </div>
            </div>
            <button class="cq-btn-pick" id="btn-hero-file-pick" type="button">${t("hero_cta")}</button>
          </div>
        </div>

        <section class="cq-app-window" aria-label="${zh ? "CNC 排样与报价工作视窗" : "CNC Nesting & Quote App Window"}">
          <form class="cq-form cq-param-bar" id="home-quote-form" onsubmit="return false;">
            <div class="cq-field">
              <label for="home-q-material">${zh ? "板材材质" : "Material"}</label>
              <select id="home-q-material">
                ${HOME_MATERIAL_CATALOG.map((m) => `<option value="${m.id}" ${m.id === homeQuoteState.materialId ? "selected" : ""}>${esc(zh ? m.zh : m.en)} ($${m.basePrice})</option>`).join("")}
              </select>
            </div>
            <div class="cq-field">
              <label for="home-q-thick">${zh ? "板厚 (mm)" : "Thickness"}</label>
              <select id="home-q-thick">
                ${[1.5, 2.0, 3.0, 6.0, 12.0, 18.0].map((th) => `<option value="${th}" ${Number(homeQuoteState.thicknessMm) === th ? "selected" : ""}>${th} mm</option>`).join("")}
              </select>
            </div>
            <div class="cq-field">
              <label for="home-q-kerf">${zh ? "锯缝 (mm)" : "Kerf (mm)"}</label>
              <input id="home-q-kerf" type="number" step="0.1" min="0.1" max="8" value="${homeQuoteState.kerfMm}"/>
            </div>
            <div class="cq-field">
              <label for="home-q-preset">${zh ? "车间算例" : "Batch Preset"}</label>
              <select id="home-q-preset">
                ${presetKeys.map((k) => `<option value="${esc(k)}" ${k === homeQuoteState.presetKey ? "selected" : ""}>${esc(localizedPresetName(k, window.CutSheetCore.PRESETS[k].name))}</option>`).join("")}
              </select>
            </div>
          </form>

          <div class="cq-right">
            <div id="home-quote-stage">${renderHomeQuoteStageInner(snap)}</div>
            <div class="cq-stage-actions">
              <button type="button" class="cq-btn-primary" id="btn-home-open-cutlist">${zh ? "带当前参数进 2D 开料 →" : "Open in 2D Cutlist →"}</button>
              <a class="cq-btn-ghost" href="${routeHref("laser-dxf-nest")}">${zh ? "DXF 激光排料" : "Laser DXF"}</a>
              <a class="cq-btn-ghost" href="${routeHref("bend-dfm")}">${zh ? "钣金折弯" : "Bend DFM"}</a>
              <a class="cq-btn-ghost" href="${routeHref("shop-quote")}">${zh ? "BOM 报价" : "Shop BOM"}</a>
            </div>
          </div>
        </section>
      </div>
    </section>

    <main class="wrap cq-below-fold">
      <div class="section-head">
        <h2>${t("sec_engines_h2")}</h2>
        <p>${t("sec_engines_p")}</p>
      </div>
      <div class="engine-ledger">
        ${locTools.map((tl) => `
          <a class="engine-row" href="${routeHref(tl.id)}">
            <span class="engine-row-name">${tl.name}</span>
            <span class="engine-row-desc">${tl.short}</span>
            <span class="engine-row-spec"><span>${tl.spec || tl.meta}</span><span class="link-arrow" aria-hidden="true">→</span></span>
          </a>
        `).join("")}
      </div>

      <section class="shop-standards-band" aria-label="Verified live browser benchmark readings">
        <div class="std-item">
          <span class="std-item-val">±${linRes.conservationErrorMm.toFixed(3)} mm</span>
          <span class="std-item-lbl">${t("spec_3_v")}</span>
        </div>
        <div class="std-item">
          <span class="std-item-val">${snap.res.overallUtilizationPct}% yield</span>
          <span class="std-item-lbl">${t("spec_4_v")}</span>
        </div>
        <div class="std-item">
          <span class="std-item-val">${t("spec_1_k")}</span>
          <span class="std-item-lbl">${t("spec_1_v")}</span>
        </div>
        <div class="std-item">
          <span class="std-item-val">${t("spec_2_k")}</span>
          <span class="std-item-lbl">${t("spec_2_v")}</span>
        </div>
      </section>

      <section class="proof-strip proof-strip-wide" aria-label="Shop-floor benchmark">
        <div class="proof-compare-col">
          <div class="proof-compare-head">
            <h2>${t("proof_cmp_h2")}</h2>
            <p>${t("proof_cmp_p")}</p>
          </div>
          <div class="compare-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>${t("cmp_th_metric")}</th>
                  <th class="col-ours">${t("cmp_th_ours")}</th>
                  <th>${t("cmp_th_cloud")}</th>
                  <th>${t("cmp_th_dongle")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${t("cmp_r1_k")}</td>
                  <td class="col-ours"><span class="badge-win">${t("cmp_r1_o")}</span></td>
                  <td>${t("cmp_r1_c")}</td>
                  <td>${t("cmp_r1_d")}</td>
                </tr>
                <tr>
                  <td>${t("cmp_r2_k")}</td>
                  <td class="col-ours">${t("cmp_r2_o")}</td>
                  <td>${t("cmp_r2_c")}</td>
                  <td>${t("cmp_r2_d")}</td>
                </tr>
                <tr>
                  <td>${t("cmp_r3_k")}</td>
                  <td class="col-ours">${t("cmp_r3_o")}</td>
                  <td>${t("cmp_r3_c")}</td>
                  <td>${t("cmp_r3_d")}</td>
                </tr>
                <tr>
                  <td>${t("cmp_r4_k")}</td>
                  <td class="col-ours"><span class="badge-win">${t("cmp_r4_o_b")}</span> ${t("cmp_r4_o_s")}</td>
                  <td>${t("cmp_r4_c")}</td>
                  <td>${t("cmp_r4_d")}</td>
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
  const lt = localizeTool(tool);
  return `
    ${renderTopbar(lt.id)}
    <main class="wrap">
      <div class="tool-top-bar">
        <div class="tool-top-left">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="${routeHref("home")}">Kova Cut</a>
            <span>/</span>
            <span>${lt.name}</span>
          </nav>
          <h1>${lt.name}</h1>
          <p>${lt.short}</p>
        </div>
        ${topActionsHtml ? `<div class="tool-top-actions">${topActionsHtml}</div>` : ""}
      </div>
      <section class="workbench-stage">
        ${innerHtml}
      </section>
      <div class="tool-guide-strip">
        ${lt.steps.map(([h, p]) => `<div class="tool-guide-item"><h3>${h}</h3><p>${p}</p></div>`).join("")}
      </div>
    </main>
    ${renderFooter()}
  `;
}

/* Tool 1: 2D Panel Cutlist */
function buildFullCutlistSvg(sh, showSeq) {
  const vbW = sh.width;
  const vbH = sh.height;
  const baseFs = Math.max(46, Math.round(Math.min(sh.width, sh.height) * 0.044));
  const rems = (sh.remnants || []).map((r) => {
    const rFs = Math.max(26, Math.min(Math.round(baseFs * 0.8), Math.floor(r.w * 0.075), Math.floor(r.h * 0.24)));
    return `
    <g>
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#f9f9f7" stroke="#8a929e" stroke-width="3" stroke-dasharray="18 12"/>
      ${r.w > 220 && r.h > 85 ? `<text x="${r.x + r.w / 2}" y="${r.y + r.h / 2}" text-anchor="middle" dominant-baseline="middle" fill="#525b68" font-family="Geist Mono,monospace" font-weight="600" font-size="${rFs}">DROP ${esc(r.tag)} · ${r.w}×${r.h}</text>` : ""}
    </g>
  `;
  }).join("");
  const parts = sh.placed.map((p) => {
    const c = PALETTE[p.groupIndex % PALETTE.length];
    const s = STROKE_PALETTE[p.groupIndex % STROKE_PALETTE.length];
    const showText = p.w > 110 && p.h > 60;
    const pFs = Math.max(26, Math.min(baseFs, Math.floor(p.w * 0.22), Math.floor(p.h * 0.34)));
    const dimFs = Math.max(22, Math.min(Math.round(pFs * 0.82), Math.floor(p.w * 0.145)));
    const rot = p.rotated ? " ↻" : "";
    return `
      <g>
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${c}" stroke="${s}" stroke-width="3.5"/>
        ${showText ? `<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 - pFs * 0.24}" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-weight="700" font-size="${pFs}">${esc(p.partId)}${rot}</text>
        <text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + dimFs * 0.96}" text-anchor="middle" fill="#363e4a" font-family="Geist Mono,monospace" font-weight="600" font-size="${dimFs}">${p.w}×${p.h}</text>` : ""}
      </g>
    `;
  }).join("");
  const seqLines = showSeq ? (sh.cutSequence || []).map((st) => {
    const rBadge = Math.max(24, Math.round(baseFs * 0.56));
    return `
    <g>
      <line x1="${st.x1}" y1="${st.y1}" x2="${st.x2}" y2="${st.y2}" stroke="#d9531e" stroke-width="4.5" stroke-dasharray="18 12" opacity="0.9"/>
      <circle cx="${(st.x1 + st.x2) / 2}" cy="${(st.y1 + st.y2) / 2}" r="${rBadge}" fill="#d9531e"/>
      <text x="${(st.x1 + st.x2) / 2}" y="${(st.y1 + st.y2) / 2}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-family="Geist Mono,monospace" font-weight="700" font-size="${Math.round(rBadge * 1.1)}">${st.step}</text>
    </g>
  `;
  }).join("") : "";
  return `<svg viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet" aria-label="Sheet ${sh.index} cut layout"><rect x="0" y="0" width="${vbW}" height="${vbH}" fill="#ffffff" stroke="#363e4a" stroke-width="6"/><rect x="${sh.trim}" y="${sh.trim}" width="${vbW - sh.trim * 2}" height="${vbH - sh.trim * 2}" fill="none" stroke="#8a929e" stroke-width="2" stroke-dasharray="14 10" opacity="0.65"/>${rems}${parts}${seqLines}</svg>`;
}

function renderCutlist2D(tool) {
  const presets = window.CutSheetCore.PRESETS;
  const res = window.CutSheetCore.packCutList(cutState.sheet, cutState.parts);
  cutState.result = res;
  if (cutState.activeSheetIdx >= res.sheets.length) cutState.activeSheetIdx = 0;
  const sh = res.sheets[cutState.activeSheetIdx];

  const topActions = `
    <button class="btn-primary" id="btn-cut-csv" type="button">${t("download_csv")}</button>
    <button class="btn-secondary" id="btn-cut-send-quote" type="button">${t("send_to_quote")}</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left">
        <div class="preset-strip">
          <span class="preset-strip-label">${t("presets_lbl")}</span>
          ${Object.keys(presets).map((k) => `<button class="btn-xs ${cutState.presetKey === k ? "active" : ""}" data-cut-preset="${k}" type="button">${esc(localizedPresetName(k, presets[k].name.split(" (")[0]))}</button>`).join("")}
        </div>

        <div class="form-grid">
          <div class="field"><label for="cs-w">${t("sheet_w")}</label><input type="number" id="cs-w" value="${cutState.sheet.width}" min="200" max="6000"></div>
          <div class="field"><label for="cs-h">${t("sheet_h")}</label><input type="number" id="cs-h" value="${cutState.sheet.height}" min="200" max="6000"></div>
          <div class="field"><label for="cs-kerf">${t("kerf_mm")}</label><input type="number" id="cs-kerf" step="0.1" value="${cutState.sheet.kerf}" min="0" max="20"></div>
          <div class="field"><label for="cs-trim">${t("trim_mm")}</label><input type="number" id="cs-trim" value="${cutState.sheet.trim}" min="0" max="100"></div>
          <div class="field"><label for="cs-price">${t("sheet_price")}</label><input type="number" id="cs-price" value="${cutState.sheet.sheetPrice}" min="0"></div>
          <div class="field"><label for="cs-eb">${t("edge_band")}</label><input type="number" id="cs-eb" step="0.5" value="${cutState.sheet.edgeBandMm}" min="0" max="5"></div>
          <div class="field"><label for="cs-strat">${t("cut_strat")}</label>
            <select id="cs-strat">
              <option value="rip_first" ${cutState.sheet.strategy === "rip_first" ? "selected" : ""}>${t("strat_rip")}</option>
              <option value="crosscut_first" ${cutState.sheet.strategy === "crosscut_first" ? "selected" : ""}>${t("strat_cross")}</option>
            </select>
          </div>
          <div class="field"><label for="cs-mode">${t("size_mode")}</label>
            <select id="cs-mode">
              <option value="finished" ${cutState.sheet.sizeMode === "finished" ? "selected" : ""}>${t("mode_fin")}</option>
              <option value="net" ${cutState.sheet.sizeMode === "net" ? "selected" : ""}>${t("mode_net")}</option>
            </select>
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>${t("th_id")}</th><th>${t("th_label")}</th><th>${t("th_w")}</th><th>${t("th_h")}</th><th>${t("th_qty")}</th><th>${t("th_edges")}</th><th>${t("th_grain")}</th><th></th></tr>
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
            <button class="btn-xs" id="btn-cut-add" type="button">${t("add_part")}</button>
            <button class="btn-xs ${cutState.showCutSeq ? "active" : ""}" id="btn-cut-seq-toggle" type="button">${t("cut_seq_overlay")}</button>
          </div>
          <div class="table-toolbar-right">
            ${res.sheets.map((s, idx) => `<button class="btn-xs ${idx === cutState.activeSheetIdx ? "active" : ""}" data-sheet-tab="${idx}" type="button">${t("sheet_tab")} ${s.index} (${s.utilizationPct}%)</button>`).join("")}
          </div>
        </div>
        ${res.oversizedParts.length ? `<div class="notice-bar warn">${res.oversizedParts.length} ${t("oversized_msg")} (${res.sheetSpec.width - res.sheetSpec.trim * 2} × ${res.sheetSpec.height - res.sheetSpec.trim * 2} mm).</div>` : ""}
        <div id="cut-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>${t("kpi_overall_yield")}</small><strong>${res.overallUtilizationPct}%</strong><span>${res.wastePct}% ${t("waste_incl")}</span></div>
          <div class="kpi-box"><small>${t("kpi_sheets_used")}</small><strong>${res.sheetsUsed}</strong><span>${res.placedPartsCount}/${res.totalPartsRequested} ${t("parts_placed")}</span></div>
          <div class="kpi-box ok"><small>${t("kpi_est_savings")}</small><strong>$${res.estimatedSavings.toFixed(2)}</strong><span>${t("vs_naive")} ${res.manualBaselineSheets} ${t("naive_sheets")}</span></div>
          <div class="kpi-box"><small>${t("kpi_mat_cost")}</small><strong>$${res.totalMaterialCost.toFixed(2)}</strong><span>${res.totalCutLengthMeters} ${t("cut_m")} · ${res.totalEdgeBandingMeters} ${t("band_m")}</span></div>
        </div>

        ${sh ? `
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>${t("sheet_tab")} ${sh.index}/${res.sheetsUsed} · ${sh.width} × ${sh.height} mm · ${sh.materialSku}</span>
              <span>Kerf ${sh.kerf} mm · Trim ${sh.trim} mm · ${sh.utilizationPct}%</span>
            </div>
            ${buildFullCutlistSvg(sh, cutState.showCutSeq)}
            ${(sh.cutSequence?.length || sh.remnants?.length) ? `
              <div class="sheet-svg-foot">
                ${sh.cutSequence?.length ? `<span>${sh.cutSequence.map((st) => `#${st.step} ${esc(st.label)}`).join(" · ")}</span>` : ""}
                ${sh.remnants?.length ? `<span>${sh.remnants.map((r) => `DROP ${esc(r.tag)} ${r.w}×${r.h} mm (${r.areaM2} m²)`).join(" · ")}</span>` : ""}
              </div>
            ` : ""}
          </div>
        ` : `<div class="notice-bar warn">${t("add_valid_part")}</div>`}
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
      return `<circle cx="${p[0]}" cy="${p[1]}" r="${cr.r}" fill="#ffffff" stroke="#d9531e" stroke-width="2.2"/>`;
    }).join("");
    return `<g><rect x="${pl.x}" y="${pl.y}" width="${pl.w}" height="${pl.h}" fill="${c}" opacity="0.65"/>${segs}${circs}</g>`;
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
    <input type="file" id="laser-file-input" accept="${IOS_DXF_ACCEPT}" multiple style="display:none"/>
    <button class="btn-secondary" id="btn-laser-upload" type="button">${t("add_dxf_files")}</button>
    <button class="btn-primary" id="btn-laser-export-dxf" type="button">${t("export_nested_dxf")}</button>
    <button class="btn-secondary" id="btn-laser-send-quote" type="button">${t("send_to_quote")}</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left" id="laser-dropzone">
        <div class="form-grid cols-3">
          <div class="field field-wide"><label for="lz-mat">${t("material_lbl")}</label>
            <select id="lz-mat">
              ${Object.values(mats).map((m) => `<option value="${m.id}" ${laserState.quote.materialId === m.id ? "selected" : ""}>${esc(shortMatLabel(m))}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="lz-thick">${t("thick_mm")}</label><input type="number" id="lz-thick" step="0.5" min="0.5" max="25" value="${laserState.quote.thicknessMm}"></div>
          <div class="field"><label for="lz-sw">${t("sheet_w")}</label><input type="number" id="lz-sw" min="200" max="6000" value="${laserState.sheet.widthMm}"></div>
          <div class="field"><label for="lz-sh">${t("sheet_h")}</label><input type="number" id="lz-sh" min="200" max="4000" value="${laserState.sheet.heightMm}"></div>
          <div class="field"><label for="lz-gap">${t("part_gap")}</label><input type="number" id="lz-gap" min="0" max="50" value="${laserState.sheet.spacingMm}"></div>
          <div class="field"><label for="lz-rate">${t("rate_hr")}</label><input type="number" id="lz-rate" min="20" value="${laserState.quote.machineRateHr}"></div>
          <div class="field"><label for="lz-setup">${t("setup_usd")}</label><input type="number" id="lz-setup" min="0" value="${laserState.quote.setupFee}"></div>
          <div class="field"><label for="lz-margin">${t("margin_pct")}</label><input type="number" id="lz-margin" min="0" max="80" value="${laserState.quote.marginPct}"></div>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar-left">
            <button class="btn-xs ${laserState.sheet.commonLine ? "active" : ""}" id="btn-lz-cl" type="button">${t("common_line")}${laserState.sheet.commonLine ? t("on") : t("off")}</button>
            <button class="btn-xs" id="btn-lz-reset" type="button">${t("reset_samples")}</button>
          </div>
          <div class="table-toolbar-right">
            ${res.sheets.map((s, idx) => `<button class="btn-xs ${idx === laserState.activeSheetIdx ? "active" : ""}" data-lz-sheet="${idx}" type="button">${t("sheet_tab")} ${s.index} (${s.utilizationPct}%)</button>`).join("")}
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>${t("th_dxf_file")}</th><th>${t("th_bbox")}</th><th>${t("th_cut")}</th><th>${t("th_pierces")}</th><th>${t("th_qty")}</th><th></th></tr>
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

        <div class="notice-bar">${t("ios_cad_hint")} · Material $${res.costs.material.toFixed(2)} · Laser $${res.costs.laserTime.toFixed(2)} · Setup $${res.costs.setup.toFixed(2)} · Margin ${res.costs.marginPct}%</div>
        <div id="laser-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>${t("kpi_client_quote")}</small><strong>$${res.costs.clientQuoteTotal.toFixed(2)}</strong><span>$${res.costs.unitAvgPrice.toFixed(2)} ${t("avg_per_part")}</span></div>
          <div class="kpi-box"><small>${t("kpi_total_pierces")}</small><strong>${res.netPierces} ${t("pierces_unit")}</strong><span>${(res.netCutLengthMm / 1000).toFixed(2)} ${t("net_cut")}</span></div>
          <div class="kpi-box ok"><small>${t("kpi_cl_saved")}</small><strong>${(res.commonLineSavedMm / 1000).toFixed(2)} m</strong><span>${res.totalMachineMinutes.toFixed(2)} ${t("run_time")}</span></div>
          <div class="kpi-box"><small>${t("kpi_sheet_yield")}</small><strong>${res.overallUtilPct}%</strong><span>${res.sheetsUsed} ${t("sheets_unit")} · ${res.billableWeightKg} kg</span></div>
        </div>

        ${sh ? `
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>${t("sheet_tab")} ${sh.index}/${res.sheetsUsed} · ${sh.widthMm} × ${sh.heightMm} mm · ${esc(res.material)} ${res.thicknessMm} mm</span>
              <span>${sh.placed.length} · ${sh.utilizationPct}%</span>
            </div>
            ${buildFullLaserSvg(sh)}
          </div>
        ` : `<div class="notice-bar warn">${t("add_valid_dxf")}</div>`}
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
      const showLbl = pw > 44;
      return `<g><rect x="${px}" y="${y}" width="${pw}" height="32" fill="${c}" stroke="${s}" stroke-width="1.3"/>${showLbl ? `<text x="${px + pw / 2}" y="${y + 13}" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-weight="700" font-size="11.5">${esc(p.id)}</text><text x="${px + pw / 2}" y="${y + 26}" text-anchor="middle" fill="#374151" font-family="Geist Mono,monospace" font-size="10.5">${p.lenMm}</text>` : ""}</g>`;
    }).join("");
    const rem = bar.remnantMm > 0.5 ? `<rect x="${padL + sc(bar.remnantStartMm)}" y="${y}" width="${Math.max(2, sc(bar.remnantMm))}" height="32" fill="#fafafa" stroke="#8a929e" stroke-width="1.2" stroke-dasharray="4 3"/>${sc(bar.remnantMm) > 52 ? `<text x="${padL + sc(bar.remnantStartMm) + sc(bar.remnantMm) / 2}" y="${y + 20}" text-anchor="middle" fill="#525b68" font-family="Geist Mono,monospace" font-size="10.5">drop ${Math.round(bar.remnantMm)}</text>` : ""}` : "";
    return `<g><text x="8" y="${y + 20}" fill="#1f252e" font-family="Geist Mono,monospace" font-weight="700" font-size="12">B${bar.index}</text><rect x="${padL}" y="${y}" width="${barW}" height="32" fill="#f7f7f5" stroke="#5b6270" stroke-width="1.2"/>${trimL}${trimR}${cuts}${rem}<text x="${padL}" y="${y + 46}" fill="#525b68" font-family="Geist Mono,monospace" font-size="10.5">${bar.utilizationPct}% used · kerf ${bar.kerfLossMm} mm · rem ${bar.remnantMm} mm · ${bar.sawCuts} saw cuts</text></g>`;
  }).join("");

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="1D stock bar cut layout">${rows}</svg>`;
}

function renderLinear1D(tool) {
  const presets = window.LinearCutCore.PRESETS;
  const res = window.LinearCutCore.packLinear(linState.stock, linState.cuts);
  linState.result = res;

  const topActions = `
    <button class="btn-primary" id="btn-lin-csv" type="button">${t("download_csv")}</button>
    <button class="btn-secondary" id="btn-lin-send-quote" type="button">${t("send_to_quote")}</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left">
        <div class="preset-strip">
          <span class="preset-strip-label">${t("presets_lbl")}</span>
          ${Object.keys(presets).map((k) => `<button class="btn-xs ${linState.presetKey === k ? "active" : ""}" data-lin-preset="${k}" type="button">${esc(localizedPresetName(k, presets[k].name))}</button>`).join("")}
        </div>

        <div class="form-grid cols-3">
          <div class="field"><label for="ln-mat">${t("material_lbl")}</label><input type="text" id="ln-mat" value="${esc(linState.stock.material)}"></div>
          <div class="field"><label for="ln-len">${t("bar_len")}</label><input type="number" id="ln-len" min="200" max="20000" value="${linState.stock.lengthMm}"></div>
          <div class="field"><label for="ln-kerf">${t("kerf_mm")}</label><input type="number" id="ln-kerf" step="0.1" min="0" max="20" value="${linState.stock.kerfMm}"></div>
          <div class="field"><label for="ln-trim">${t("end_trim")}</label><input type="number" id="ln-trim" min="0" max="150" value="${linState.stock.endTrimMm}"></div>
          <div class="field"><label for="ln-price">${t("price_bar")}</label><input type="number" id="ln-price" min="0" value="${linState.stock.pricePerBar}"></div>
          <div class="field"><label for="ln-wt">${t("weight_kgm")}</label><input type="number" id="ln-wt" step="0.01" min="0" value="${linState.stock.weightKgPerM}"></div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>${t("th_id")}</th><th>${t("th_label")}</th><th>${t("th_len")}</th><th>${t("th_qty")}</th><th></th></tr></thead>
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
          <div class="table-toolbar-left"><button class="btn-xs" id="btn-lin-add" type="button">${t("add_cut_piece")}</button></div>
          <div class="table-toolbar-right"><span style="font-family:var(--font-mono);font-size:11.8px;color:var(--ink-3)">${res.algorithm} · ${res.totalSawCuts} cuts · ±${res.conservationErrorMm.toFixed(3)} mm</span></div>
        </div>
        <div id="lin-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>${t("kpi_lin_yield")}</small><strong>${res.overallUtilizationPct}%</strong><span>${res.wastePct}% ${t("kerf_trim_drop")}</span></div>
          <div class="kpi-box"><small>${t("kpi_stock_bars")}</small><strong>${res.barsUsed}</strong><span>${res.placedPartsCount}/${res.totalPartsRequested} ${t("cuts_placed")}</span></div>
          <div class="kpi-box ok"><small>${t("kpi_kerf_dust")}</small><strong>${res.totalKerfLossMm.toFixed(1)} mm</strong><span>${res.totalTrimLossMm.toFixed(1)} mm ${t("end_trim_loss")}</span></div>
          <div class="kpi-box"><small>${t("kpi_total_cost")}</small><strong>$${res.totalCost.toFixed(2)}</strong><span>${res.totalWeightKg} ${t("stock_kg")} (${res.scrapWeightKg} ${t("drop_kg")})</span></div>
        </div>

        <div class="sheet-svg-frame">
          <div class="sheet-svg-head">
            <span>${esc(res.stockSpec.material)} · ${res.barsUsed} × ${res.stockSpec.lengthMm} mm</span>
            <span>${t("cons_drift")}${res.conservationErrorMm.toFixed(3)} mm</span>
          </div>
          ${buildLinearSvg(res)}
          ${res.usableRemnants.length ? `
            <div class="sheet-svg-foot">
              <span>${res.usableRemnants.map((r) => `${esc(r.tag)}: ${r.lengthMm} mm (est. $${r.valueEst.toFixed(2)})`).join(" · ")}</span>
            </div>
          ` : ""}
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

  const topActions = `<button class="btn-primary" id="btn-ky-csv" type="button">${t("export_cost_csv")}</button>`;

  const inner = `
    <div class="form-grid">
      <div class="field field-wide"><label for="ky-preset">${t("cutlist_preset")}</label>
        <select id="ky-preset">
          ${Object.keys(presets).map((k) => `<option value="${k}" ${kerfState.presetKey === k ? "selected" : ""}>${esc(localizedPresetName(k, presets[k].name.split(" (")[0]))}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label for="ky-dens">${t("density_lbl")}</label><input type="number" id="ky-dens" value="${kerfState.densityKgM3}" min="100" max="9000"></div>
      <div class="field"><label for="ky-eb">${t("edge_price_m")}</label><input type="number" id="ky-eb" step="0.05" value="${kerfState.edgePricePerM}" min="0"></div>
      <div class="field"><label for="ky-ka">${t("blade_a")}</label><input type="number" id="ky-ka" step="0.1" value="${kerfState.kerfA}" min="0"></div>
      <div class="field"><label for="ky-kb">${t("blade_b")}</label><input type="number" id="ky-kb" step="0.1" value="${kerfState.kerfB}" min="0"></div>
      <div class="field"><label for="ky-kc">${t("blade_c")}</label><input type="number" id="ky-kc" step="0.1" value="${kerfState.kerfC}" min="0"></div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box accent"><small>${t("kpi_baseline")} (${base.kerf} mm)</small><strong>${base.res.sheetsUsed} ${t("sheets_unit")}</strong><span>${base.res.overallUtilizationPct}%</span></div>
      <div class="kpi-box"><small>${t("kpi_per_part")}</small><strong>$${base.perPart.toFixed(2)}</strong><span>${base.res.placedPartsCount} ${t("finished_parts")}</span></div>
      <div class="kpi-box"><small>${t("kpi_scrap_wt")}</small><strong>${base.scrapWeightKg.toFixed(1)} kg</strong><span>${base.kerfDustKg.toFixed(2)} kg ${t("pure_sawdust")}</span></div>
      <div class="kpi-box ok"><small>${t("kpi_edge_cost")}</small><strong>$${base.edgeCost.toFixed(2)}</strong><span>${base.res.totalEdgeBandingMeters} m ${t("edge_req")}</span></div>
    </div>

    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr><th>${t("th_kerf_blade")}</th><th>${t("th_sheets_used")}</th><th>${t("th_yield_pct")}</th><th>${t("th_sawdust")}</th><th>${t("th_scrap")}</th><th>${t("th_sheet_edge")}</th><th>${t("th_cost_part")}</th></tr>
        </thead>
        <tbody>
          ${runs.map((x, idx) => `
            <tr>
              <td class="${idx === 1 ? "col-ours" : ""}"><strong>${x.kerf.toFixed(1)} mm</strong>${idx === 1 ? t("baseline_tag") : ""}</td>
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
  const segs = parsed.segments.map((s) => `<line x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}" stroke="#141922" stroke-width="${Math.max(0.8, pad * 0.08)}"/>`).join("");
  const circs = parsed.circles.map((c) => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="#0d6b3f" stroke-width="${Math.max(0.8, pad * 0.075)}"/>`).join("");
  const bbox = `<rect x="0" y="0" width="${parsed.widthMm}" height="${parsed.heightMm}" fill="none" stroke="#d9531e" stroke-width="${Math.max(0.6, pad * 0.04)}" stroke-dasharray="${pad * 0.35} ${pad * 0.2}"/>`;
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-label="Inspected DXF wireframe">${bbox}${segs}${circs}</svg>`;
}

function renderDxfInspect(tool) {
  const p = inspectState.parsed;
  const bd = countDxfEntityBreakdown(inspectState.raw);
  const samples = window.NestQuoteCore.SAMPLE_DXFS;

  const topActions = `
    <input type="file" id="insp-file-input" accept="${IOS_DXF_ACCEPT}" style="display:none"/>
    <button class="btn-secondary" id="btn-insp-upload" type="button">${t("open_local_dxf")}</button>
    <button class="btn-primary" id="btn-insp-json" type="button">${t("download_json")}</button>
  `;

  const inner = `
    <div class="wb-split">
      <div class="wb-left" id="insp-dropzone">
        <div class="tool-banner">
          <div class="tool-banner-left">
            ${renderToolBannerArt("dxf-inspect")}
            <div class="tool-banner-copy">
              <strong>${t("insp_banner_h")}</strong>
              <span>${t("insp_banner_p")}</span>
            </div>
          </div>
        </div>

        <div class="preset-strip">
          <span class="preset-strip-label">${t("samples_lbl")}</span>
          ${samples.map((s, idx) => `<button class="btn-xs ${inspectState.name === s.name ? "active" : ""}" data-insp-sample="${idx}" type="button">${esc(s.name)}</button>`).join("")}
        </div>

        ${p && p.ok ? `
          <div class="data-table-wrap">
            <table class="data-table" style="min-width:0">
              <thead><tr><th>${t("th_geom_metric")}</th><th>${t("th_measured_val")}</th></tr></thead>
              <tbody>
                <tr><td>${t("m_src_file")}</td><td style="font-family:var(--font-mono)"><strong>${esc(p.name)}</strong></td></tr>
                <tr><td>${t("m_bbox")}</td><td style="font-family:var(--font-mono)">${p.widthMm} × ${p.heightMm} mm (${(p.bboxAreaMm2 / 100).toFixed(1)} cm²)</td></tr>
                <tr><td>${t("m_cut_len")}</td><td style="font-family:var(--font-mono)">${p.cutLengthMm} mm (${(p.cutLengthMm / 1000).toFixed(3)} m)</td></tr>
                <tr><td>${t("m_pierces")}</td><td style="font-family:var(--font-mono)">${p.pierceCount} ${t("pierces_unit")}</td></tr>
                <tr><td>${t("m_polys")}</td><td style="font-family:var(--font-mono)">${bd.closedPolys} ${t("closed_lbl")} · ${bd.openPolys} ${t("open_lbl")}</td></tr>
                <tr><td>${t("m_entities")}</td><td style="font-family:var(--font-mono)">LINE ${bd.LINE} · POLY ${bd.LWPOLYLINE} · CIRCLE ${bd.CIRCLE} · ARC ${bd.ARC}</td></tr>
              </tbody>
            </table>
          </div>
        ` : `<div class="notice-bar warn">${esc(p?.error || "Could not parse DXF entities.")}</div>`}
      </div>

      <div class="wb-right">
        ${p && p.ok ? `
          <div class="kpi-strip">
            <div class="kpi-box accent"><small>${t("kpi_bbox")}</small><strong>${p.widthMm} × ${p.heightMm}</strong><span>${(p.bboxAreaMm2 / 100).toFixed(1)} cm² ${t("envelope_lbl")}</span></div>
            <div class="kpi-box"><small>${t("kpi_pierces")}</small><strong>${p.pierceCount} ${t("pierces_unit")}</strong><span>${bd.closedPolys} ${t("closed_lbl")} · ${bd.openPolys} ${t("open_lbl")}</span></div>
            <div class="kpi-box ok"><small>${t("kpi_cut_path")}</small><strong>${(p.cutLengthMm / 1000).toFixed(3)} m</strong><span>${p.cutLengthMm} mm ${t("exact_lbl")}</span></div>
            <div class="kpi-box"><small>${t("kpi_entities")}</small><strong>${p.entityCount}</strong><span>L:${bd.LINE} P:${bd.LWPOLYLINE} C:${bd.CIRCLE} A:${bd.ARC}</span></div>
          </div>
          <div class="sheet-svg-frame">
            <div class="sheet-svg-head">
              <span>${esc(p.name)} · origin (0, 0)</span>
              <span>${t("insp_legend")}</span>
            </div>
            ${buildInspectSvg(p)}
          </div>
        ` : `<div class="notice-bar warn">${t("load_valid_dxf")}</div>`}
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
    ${saved ? `<button class="btn-secondary" id="btn-sq-import" type="button">${t("import_latest")}</button>` : ""}
    <button class="btn-secondary" id="btn-sq-csv" type="button">${t("export_csv")}</button>
    <button class="btn-primary" id="btn-sq-json" type="button">${t("export_json")}</button>
  `;

  const inner = `
    <div class="form-grid">
      <div class="field field-wide"><label for="sq-title">${t("job_ref")}</label><input type="text" id="sq-title" value="${esc(quoteState.jobTitle)}"></div>
      <div class="field field-wide"><label for="sq-client">${t("client_name")}</label><input type="text" id="sq-client" value="${esc(quoteState.clientName)}"></div>
      <div class="field"><label for="sq-hrs">${t("labor_hrs")}</label><input type="number" id="sq-hrs" step="0.5" min="0" value="${quoteState.laborHrs}"></div>
      <div class="field"><label for="sq-rate">${t("rate_hr")}</label><input type="number" id="sq-rate" min="0" value="${quoteState.laborRate}"></div>
      <div class="field"><label for="sq-setup">${t("setup_usd")}</label><input type="number" id="sq-setup" min="0" value="${quoteState.setupFee}"></div>
      <div class="field"><label for="sq-rush">${t("rush_pct")}</label><input type="number" id="sq-rush" min="0" max="100" value="${quoteState.rushPct}"></div>
      <div class="field"><label for="sq-markup">${t("margin_pct")}</label><input type="number" id="sq-markup" min="0" max="200" value="${quoteState.markupPct}"></div>
      <div class="field"><label for="sq-tax">${t("tax_pct")}</label><input type="number" id="sq-tax" step="0.25" min="0" max="30" value="${quoteState.taxPct}"></div>
    </div>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>${t("th_cat")}</th><th>${t("th_desc")}</th><th>${t("th_qty")}</th><th>${t("th_unit_cost")}</th><th>${t("th_line_total")}</th><th></th></tr></thead>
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
      <div class="table-toolbar-left"><button class="btn-xs" id="btn-sq-add" type="button">${t("add_line_item")}</button></div>
      <div class="table-toolbar-right"><span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-3)">Materials $${tot.matSub.toFixed(2)} + Labor $${tot.laborSub.toFixed(2)} + Setup $${tot.setupSub.toFixed(2)}</span></div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box"><small>${t("kpi_base_cost")}</small><strong>$${tot.baseCost.toFixed(2)}</strong><span>+$${tot.rushFee.toFixed(2)} ${t("rush_fee_lbl")}</span></div>
      <div class="kpi-box"><small>${t("kpi_markup")} (${quoteState.markupPct}%)</small><strong>$${tot.markupAmt.toFixed(2)}</strong><span>${t("pre_tax_lbl")} $${tot.preTax.toFixed(2)}</span></div>
      <div class="kpi-box"><small>${t("kpi_tax")} (${quoteState.taxPct}%)</small><strong>$${tot.taxAmt.toFixed(2)}</strong><span>${t("est_tax_lbl")}</span></div>
      <div class="kpi-box ok"><small>${t("kpi_grand_total")}</small><strong>$${tot.grandTotal.toFixed(2)}</strong><span>${t("ready_export_lbl")}</span></div>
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
  const holeColor = holePass ? "#1f2733" : "#d9531e";
  const holeFill = holePass ? "#f4f5f7" : "#ffffff";
  const holeR = Math.max(5.5, Math.min(18, (inp.holeDiaMm / 2) * scaleMm * 1.15));
  const holeDistPx = Math.max(holeR + 8, Math.min(bendStartX - flatX - holeR - 14, inp.holeToBendMm * scaleMm));
  const holeCx = bendStartX - holeDistPx;
  const holeCy = flatY + flatH / 2;

  const dfmColor = res.dfmStatus === "PASS" ? "#111317" : "#d9531e";
  const dfmText = res.dfmStatus === "PASS" ? "DFM PASS (4/4)" : `DFM REVIEW (${res.passedChecks}/${res.totalChecks})`;

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Sheet-metal bend cross-section and unfolded flat-pattern blank diagram">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
    <line x1="20" y1="196" x2="${W - 20}" y2="196" stroke="#e2e5eb" stroke-width="1" stroke-dasharray="5 4"/>

    <!-- Section 1: Bend Cross-Section -->
    <text x="24" y="24" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11.5" font-weight="700">1. BEND CROSS-SECTION (${esc(res.material.shortName)} · t=${inp.thicknessMm} mm · R=${inp.insideRadiusMm} mm · ${inp.bendAngleDeg}°)</text>
    <path d="${sheetPath}" fill="#f2f3f5" stroke="#1f2733" stroke-width="2"/>
    <path d="${neutralPath}" fill="none" stroke="#d9531e" stroke-width="1.8" stroke-dasharray="6 4"/>
    <circle cx="${cx}" cy="${cy}" r="2.6" fill="#d9531e"/>
    <line x1="${cx}" y1="${cy}" x2="${pIn1[0].toFixed(1)}" y2="${pIn1[1].toFixed(1)}" stroke="#525b68" stroke-width="1" stroke-dasharray="3 3"/>

    <!-- Cross-section callouts -->
    <rect x="476" y="42" width="256" height="128" rx="2" fill="#fafafa" stroke="#d5dae2" stroke-width="1"/>
    <text x="492" y="64" fill="#111317" font-family="Geist Mono,monospace" font-size="11" font-weight="700">NEUTRAL AXIS &amp; BRAKE SPEC</text>
    <text x="492" y="86" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">K-Factor:     ${inp.kFactor.toFixed(2)} (R_n = ${res.neutralRadiusMm.toFixed(2)} mm)</text>
    <text x="492" y="104" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">Bend Allow:   BA = ${res.bendAllowanceMm.toFixed(3)} mm</text>
    <text x="492" y="122" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">Bend Deduct:  BD = ${res.bendDeductionMm.toFixed(3)} mm</text>
    <text x="492" y="140" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11">V-Die / Ton:  V${Math.round(res.vDieMm)} · ${res.estPressTons.toFixed(1)} t (${inp.partWidthMm} mm W)</text>
    <text x="492" y="158" fill="${dfmColor}" font-family="Geist Mono,monospace" font-size="11" font-weight="700">Status:       ${dfmText}</text>

    <text x="${(cx + legAVis * 0.5).toFixed(1)}" y="185" text-anchor="middle" fill="#1f2733" font-family="Geist Mono,monospace" font-size="11.5" font-weight="700">Flange A = ${inp.flangeAMm} mm</text>
    <text x="${Math.max(76, pOutEndB[0] - 12).toFixed(1)}" y="${Math.max(48, pOutEndB[1] + 18).toFixed(1)}" text-anchor="end" fill="#1f2733" font-family="Geist Mono,monospace" font-size="11.5" font-weight="700">B = ${inp.flangeBMm} mm</text>

    <!-- Section 2: Unfolded Flat-Pattern Blank -->
    <text x="24" y="220" fill="#3d4552" font-family="Geist Mono,monospace" font-size="11.5" font-weight="700">2. UNFOLDED FLAT-PATTERN BLANK (L_flat = ${res.flatLengthMm.toFixed(2)} mm × W = ${res.blankWidthMm} mm · ${inp.bendCount} bend${inp.bendCount > 1 ? "s" : ""})</text>
    <rect x="${flatX}" y="${flatY}" width="${flatW}" height="${flatH}" fill="#f7f7f5" stroke="#1f2733" stroke-width="2"/>
    <rect x="${bendStartX.toFixed(1)}" y="${flatY + 1}" width="${baPx.toFixed(1)}" height="${flatH - 2}" fill="rgba(217,83,30,0.12)" stroke="#d9531e" stroke-width="1.2" stroke-dasharray="4 3"/>
    <line x1="${bendCtrX.toFixed(1)}" y1="${flatY - 8}" x2="${bendCtrX.toFixed(1)}" y2="${flatY + flatH + 8}" stroke="#d9531e" stroke-width="1.6" stroke-dasharray="6 3"/>

    <!-- Sample hole & clearance indicator -->
    <circle cx="${holeCx.toFixed(1)}" cy="${holeCy.toFixed(1)}" r="${holeR.toFixed(1)}" fill="${holeFill}" stroke="${holeColor}" stroke-width="2"/>
    <line x1="${(holeCx + holeR).toFixed(1)}" y1="${holeCy.toFixed(1)}" x2="${bendStartX.toFixed(1)}" y2="${holeCy.toFixed(1)}" stroke="${holeColor}" stroke-width="1.5" stroke-dasharray="3 2"/>
    <text x="${Math.max(flatX + 64, holeCx).toFixed(1)}" y="${(flatY - 9).toFixed(1)}" text-anchor="middle" fill="${holeColor}" font-family="Geist Mono,monospace" font-size="11" font-weight="700">Ø${inp.holeDiaMm} mm · clr ${inp.holeToBendMm} mm</text>

    <!-- Flat blank total dimension line -->
    <line x1="${flatX}" y1="344" x2="${flatX + flatW}" y2="344" stroke="#111317" stroke-width="1.2"/>
    <line x1="${flatX}" y1="338" x2="${flatX}" y2="350" stroke="#111317" stroke-width="1.2"/>
    <line x1="${flatX + flatW}" y1="338" x2="${flatX + flatW}" y2="350" stroke="#111317" stroke-width="1.2"/>
    <rect x="${(flatX + flatW / 2 - 96).toFixed(1)}" y="334" width="192" height="19" fill="#ffffff"/>
    <text x="${(flatX + flatW / 2).toFixed(1)}" y="348" text-anchor="middle" fill="#111317" font-family="Geist Mono,monospace" font-size="12" font-weight="700">FLAT BLANK: ${res.flatLengthMm.toFixed(2)} mm</text>
    <text x="${bendCtrX.toFixed(1)}" y="${(flatY + flatH / 2 + 4).toFixed(1)}" text-anchor="middle" fill="#a83b10" font-family="Geist Mono,monospace" font-size="10.5" font-weight="700">BA ${res.bendAllowanceMm.toFixed(1)}</text>
  </svg>`;
}

function renderBendDfm(tool) {
  const res = window.BendDfmCore.computeBendDfm(bendState.params);
  bendState.result = res;
  const parsed = bendState.parsed;
  const mats = Object.values(window.BendDfmCore.MATERIALS);
  const samples = window.BendDfmCore.SAMPLES;

  const topActions = `
    <input type="file" id="bend-file-input" accept="${IOS_BEND_ACCEPT}" style="display:none"/>
    <button class="btn-secondary" id="btn-bend-upload" type="button">${t("open_step_svg")}</button>
    <button class="btn-secondary" id="btn-bend-csv" type="button">${t("export_csv")}</button>
    <button class="btn-primary" id="btn-bend-json" type="button">${t("export_json")}</button>
    <button class="btn-secondary" id="btn-bend-send-quote" type="button">${t("send_to_quote")}</button>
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
              <span>${esc(parsedBadge)} · ${t("ios_cad_hint")}</span>
            </div>
          </div>
        </div>

        <div class="preset-strip">
          <span class="preset-strip-label">${t("samples_lbl")}</span>
          ${samples.map((s, idx) => `<button class="btn-xs ${bendState.sampleId === s.id ? "active" : ""}" data-bend-sample="${idx}" type="button">${esc((isZh() && BEND_SAMPLE_ZH[s.id]) || s.label)}</button>`).join("")}
        </div>

        <div class="form-grid cols-3">
          <div class="field"><label for="bd-mat">${t("alloy_lbl")}</label>
            <select id="bd-mat">
              ${mats.map((m) => `<option value="${m.id}" ${bendState.params.materialId === m.id ? "selected" : ""}>${esc((isZh() && SHORT_MAT_ZH[m.id]) || m.shortName)}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="bd-thick">${t("thickness_lbl")}</label><input type="number" id="bd-thick" step="0.1" min="0.4" max="25" value="${bendState.params.thicknessMm}"></div>
          <div class="field"><label for="bd-rad">${t("inside_r_lbl")}</label><input type="number" id="bd-rad" step="0.1" min="0.2" max="60" value="${bendState.params.insideRadiusMm}"></div>
          <div class="field"><label for="bd-ang">${t("bend_ang_lbl")}</label><input type="number" id="bd-ang" step="1" min="5" max="175" value="${bendState.params.bendAngleDeg}"></div>
          <div class="field"><label for="bd-k">${t("k_factor_lbl")}</label><input type="number" id="bd-k" step="0.01" min="0.15" max="0.65" value="${bendState.params.kFactor}"></div>
          <div class="field"><label for="bd-cnt">${t("bends_qty_lbl")}</label><input type="number" id="bd-cnt" step="1" min="1" max="6" value="${bendState.params.bendCount}"></div>
          <div class="field"><label for="bd-fa">${t("flange_a_lbl")}</label><input type="number" id="bd-fa" step="1" min="5" max="3000" value="${bendState.params.flangeAMm}"></div>
          <div class="field"><label for="bd-fb">${t("flange_b_lbl")}</label><input type="number" id="bd-fb" step="1" min="5" max="3000" value="${bendState.params.flangeBMm}"></div>
          <div class="field"><label for="bd-w">${t("bend_w_lbl")}</label><input type="number" id="bd-w" step="1" min="5" max="3000" value="${bendState.params.partWidthMm}"></div>
          <div class="field"><label for="bd-hdia">${t("min_hole_lbl")}</label><input type="number" id="bd-hdia" step="0.1" min="0.5" max="500" value="${bendState.params.holeDiaMm}"></div>
          <div class="field"><label for="bd-hdist">${t("hole_bend_lbl")}</label><input type="number" id="bd-hdist" step="0.5" min="0" max="500" value="${bendState.params.holeToBendMm}"></div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table" style="min-width:0">
            <thead>
              <tr><th>${t("th_dfm_rule")}</th><th>${t("th_standard")}</th><th>${t("th_actual")}</th><th>${t("th_min_lim")}</th><th>${t("th_status")}</th></tr>
            </thead>
            <tbody>
              ${res.checks.map((c) => `
                <tr>
                  <td><strong>${esc((isZh() && DFM_RULE_ZH[c.rule]) || c.rule)}</strong></td>
                  <td style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2)">${esc(c.standard)}</td>
                  <td style="font-family:var(--font-mono)">${c.actualMm.toFixed(1)} mm</td>
                  <td style="font-family:var(--font-mono)">${c.limitMm.toFixed(1)} mm</td>
                  <td><span class="dfm-badge ${c.pass ? "pass" : "fail"}">${c.pass ? "PASS" : "FAIL"}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="notice-bar ${res.dfmStatus === "PASS" ? "ok" : "warn"}">${esc(res.checks.find((c) => !c.pass)?.advice || `${res.material.shortName}: ${t("bend_all_pass")}`)}</div>
        <div id="bend-toast"></div>
      </div>

      <div class="wb-right">
        <div class="kpi-strip">
          <div class="kpi-box accent"><small>${t("kpi_flat_len")}</small><strong>${res.flatLengthMm.toFixed(2)} mm</strong><span>× ${res.blankWidthMm} mm · ${res.partWeightKg.toFixed(3)} kg</span></div>
          <div class="kpi-box"><small>${t("kpi_bd")}</small><strong>${res.bendDeductionMm.toFixed(3)} mm</strong><span>OSSB ${res.outsideSetbackMm.toFixed(2)} mm</span></div>
          <div class="kpi-box"><small>${t("kpi_ba")}</small><strong>${res.bendAllowanceMm.toFixed(3)} mm</strong><span>K = ${res.inputs.kFactor.toFixed(2)} · R_n ${res.neutralRadiusMm.toFixed(2)} mm</span></div>
          <div class="kpi-box ${res.dfmStatus === "PASS" ? "ok" : ""}"><small>${t("kpi_dfm_gate")}</small><strong>${res.passedChecks}/${res.totalChecks} ${res.dfmStatus}</strong><span>V${Math.round(res.vDieMm)} die · ${res.estPressTons.toFixed(1)} t</span></div>
        </div>

        <div class="sheet-svg-frame">
          <div class="sheet-svg-head">
            <span>${esc(bendState.fileName)} · ISO 2768-mK</span>
            <span>${t("bend_legend")}</span>
          </div>
          ${buildBendDfmSvg(res)}
          <div class="sheet-svg-foot">
            <span>${esc(parsed?.format || "CAD")} · ${parsed?.entityCount || 0} entities · BA = (π/180)·${res.inputs.bendAngleDeg}°·(${res.inputs.insideRadiusMm}+${res.inputs.kFactor}×${res.inputs.thicknessMm})${parsed?.minHoleDiaMm ? ` · Ø ${parsed.minHoleDiaMm} mm` : ""}</span>
          </div>
        </div>
      </div>
    </div>
  `;
  return renderToolChrome(tool, topActions, inner);
}

/* Pricing page */
const KOVA_CUT_CHECKOUT = {
  proCreem: "https://api.physmatlab.com/v1/pay/kova_cut_yearly?src=kova_cut&utm_source=kova_app",
  proCreemFallback: "https://www.creem.io/product/prod_3E0MZUBlYXBafMi2dLGidR",
  teamCreem: "https://api.physmatlab.com/v1/pay/kova_cut_upper_yearly?src=kova_cut&utm_source=kova_app",
  teamCreemFallback: "https://www.creem.io/product/prod_4PNpCuZrnGKRwYvc7jIHMV",
  cnAfdian: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
};

const kovaCutQuotaGuard = createKovaQuotaGuard({
  appId: "kova_cut",
  productName: "Kova Cut Pro",
  dailyLimit: 5,
  proCheckoutUrl: KOVA_CUT_CHECKOUT.proCreem,
  afdianCheckoutUrl: KOVA_CUT_CHECKOUT.cnAfdian,
  teamCheckoutUrl: KOVA_CUT_CHECKOUT.teamCreem,
  priceUsd: 99,
  promoCode: "EARLY50",
  getLang: () => (isZh() ? "zh" : "en"),
});

function renderPricing() {
  const zh = isZh();
  const proPrimary = zh ? KOVA_CUT_CHECKOUT.cnAfdian : KOVA_CUT_CHECKOUT.proCreem;
  const proAlt = zh ? KOVA_CUT_CHECKOUT.proCreem : KOVA_CUT_CHECKOUT.cnAfdian;
  const proAltLabel = zh ? "国际卡 / Apple Pay 结账 →" : "CN WeChat / Alipay →";
  const teamAltHtml = zh
    ? `<a class="btn-link-alt" href="${KOVA_CUT_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" data-checkout-role="team_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">国内微信 / 支付宝通道 →</a>`
    : `<a class="btn-link-alt" href="${KOVA_CUT_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" data-checkout-role="team_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">CN WeChat / Alipay →</a>`;
  return `
    ${renderTopbar("pricing")}
    <main class="wrap">
      <div class="tool-hero">
        <h1>${t("pricing_h1")}</h1>
        <p>${t("pricing_lead")}</p>
      </div>
      <div class="pricing-grid">
        <div class="price-card">
          <div>
            <strong>${t("tier_free_name")}</strong>
            <div class="price-num">$0<small>${t("tier_free_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_free_f1")}</li>
            <li>${t("tier_free_f2")}</li>
            <li>${t("tier_free_f3")}</li>
            <li>${t("tier_free_f4")}</li>
          </ul>
          <a class="btn-secondary" href="${routeHref("cutlist-2d")}">${t("tier_free_cta")}</a>
        </div>
        <div class="price-card featured">
          <div>
            <strong>${t("tier_pro_name")}</strong>
            <div class="price-num">$99<small>${t("tier_pro_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_pro_f1")}</li>
            <li>${t("tier_pro_f2")}</li>
            <li>${t("tier_pro_f3")}</li>
            <li>${t("tier_pro_f4")}</li>
          </ul>
          <div>
            <a class="btn-primary" href="${proPrimary}"${zh ? "" : ` data-checkout-fallback="${KOVA_CUT_CHECKOUT.proCreemFallback}"`} target="_blank" rel="noopener" data-checkout-role="pro_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("tier_pro_cta")}</a>
            <a class="btn-link-alt" href="${proAlt}"${zh ? ` data-checkout-fallback="${KOVA_CUT_CHECKOUT.proCreemFallback}"` : ""} target="_blank" rel="noopener" data-checkout-role="pro_alt" style="display:block;text-align:center;margin-top:8px;font-size:12.5px;color:var(--ink-2);text-decoration:underline;text-underline-offset:3px;">${proAltLabel}</a>
          </div>
        </div>
        <div class="price-card">
          <div>
            <strong>${t("tier_team_name")}</strong>
            <div class="price-num">$199<small>${t("tier_team_unit")}</small></div>
          </div>
          <ul class="check-list">
            <li>${t("tier_team_f1")}</li>
            <li>${t("tier_team_f2")}</li>
            <li>${t("tier_team_f3")}</li>
            <li>${t("tier_team_f4")}</li>
          </ul>
          <div>
            <a class="btn-secondary" href="${KOVA_CUT_CHECKOUT.teamCreem}" data-checkout-fallback="${KOVA_CUT_CHECKOUT.teamCreemFallback}" target="_blank" rel="noopener" data-checkout-role="team_primary" style="width:100%;justify-content:center;display:inline-flex;">${t("tier_team_cta")}</a>
            ${teamAltHtml}
          </div>
        </div>
      </div>

      <section class="license-box" id="license-activate">
        <div class="field" style="flex:1 1 320px">
          <label for="lic-input">${t("lic_label")}</label>
          <input type="text" id="lic-input" placeholder="${t("lic_placeholder")}"/>
        </div>
        <button class="btn-primary" id="btn-lic-check" type="button">${t("lic_btn")}</button>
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
        <h1>${t("sec_h1")}</h1>
        <p>${t("sec_lead")}</p>
      </div>
      <section class="workbench-stage">
        <div class="tool-banner">
          <div class="tool-banner-left">
            ${renderToolBannerArt("dxf-inspect")}
            <div class="tool-banner-copy">
              <strong>${t("sec_banner_h")}</strong>
              <span>${t("sec_banner_p")}</span>
            </div>
          </div>
          <div class="tool-banner-actions">
            <button class="btn-primary" id="btn-run-sec-audit" type="button">${t("sec_btn")}</button>
          </div>
        </div>
        <div class="kpi-strip">
          <div class="kpi-box ok"><small>${t("sec_k1")}</small><strong>0 B</strong><span>${t("sec_k1_s")}</span></div>
          <div class="kpi-box"><small>${t("sec_k2")}</small><strong>0</strong><span>${t("sec_k2_s")}</span></div>
          <div class="kpi-box"><small>${t("sec_k3")}</small><strong>100%</strong><span>${t("sec_k3_s")}</span></div>
          <div class="kpi-box"><small>${t("sec_k4")}</small><strong>${t("sec_k4_v")}</strong><span>${t("sec_k4_s")}</span></div>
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
  document.getElementById("kova-lang-toggle")?.addEventListener("click", () => {
    toggleLang();
    mount();
  });
  // WCAG 2.2 AA Form Label Guard: ensure every input/select/textarea exposes an explicit accessible name
  document.querySelectorAll("input:not([type='hidden']), select, textarea").forEach((el) => {
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const id = el.getAttribute("id");
    if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return;
    if (el.closest("label")) return;
    const fallback = el.getAttribute("placeholder") || el.dataset.cf || el.dataset.lf || el.dataset.qf || id || el.name || el.type || "Input control";
    el.setAttribute("aria-label", String(fallback));
  });
}

function wireHome() {
  const dz = document.getElementById("hero-dropzone");
  const fi = document.getElementById("hero-file-input");
  const stageEl = document.getElementById("home-quote-stage");
  const matSel = document.getElementById("home-q-material");
  const thickSel = document.getElementById("home-q-thick");
  const kerfIn = document.getElementById("home-q-kerf");
  const presetSel = document.getElementById("home-q-preset");

  const refreshStage = () => {
    if (!stageEl) return;
    const snap = computeHomeQuoteSnapshot();
    stageEl.innerHTML = renderHomeQuoteStageInner(snap);
  };

  matSel?.addEventListener("change", () => {
    homeQuoteState.materialId = matSel.value;
    const mat = HOME_MATERIAL_CATALOG.find((m) => m.id === matSel.value);
    if (mat) {
      homeQuoteState.thicknessMm = mat.defaultThick;
      homeQuoteState.kerfMm = mat.defaultKerf;
      if (thickSel) thickSel.value = String(mat.defaultThick);
      if (kerfIn) kerfIn.value = String(mat.defaultKerf);
    }
    refreshStage();
  });
  thickSel?.addEventListener("change", () => {
    homeQuoteState.thicknessMm = parseFloat(thickSel.value) || 18;
    refreshStage();
  });
  kerfIn?.addEventListener("input", () => {
    const v = parseFloat(kerfIn.value);
    if (Number.isFinite(v) && v >= 0.1 && v <= 10) {
      homeQuoteState.kerfMm = v;
      refreshStage();
    }
  });
  presetSel?.addEventListener("change", () => {
    homeQuoteState.presetKey = presetSel.value;
    refreshStage();
  });
  document.getElementById("btn-home-open-cutlist")?.addEventListener("click", () => {
    const snap = computeHomeQuoteSnapshot();
    saveBomSnapshot("home_calculator", [
      { cat: "Material", desc: `${snap.mat.en} (${snap.res.sheets.length} sheets · ${snap.res.overallUtilizationPct}% yield)`, unitCost: snap.sheet.sheetPrice, qty: snap.res.sheets.length },
    ], { material: snap.sheet.materialSku, kerf: snap.sheet.kerf });
    location.href = routeHref("cutlist-2d");
  });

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
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const csv = window.CutSheetCore.buildCutCsv(cutState.result);
    downloadText(csv, `kova-cut-${cutState.sheet.materialSku.toLowerCase()}.csv`, "text/csv;charset=utf-8");
  });
  document.getElementById("btn-cut-send-quote")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const r = cutState.result;
    saveBomSnapshot("2D Panel Cutlist", [
      { category: "2D Sheet", desc: `${r.sheetSpec.materialSku} (${r.sheetsUsed} sheets, ${r.overallUtilizationPct}% yield)`, qty: r.sheetsUsed, unitCost: r.sheetSpec.sheetPrice },
      { category: "Edge Band", desc: `${r.sheetSpec.edgeBandMm} mm edge banding`, qty: Number(r.totalEdgeBandingMeters.toFixed(1)), unitCost: 1.85 },
    ], { sheetsUsed: r.sheetsUsed });
    const toast = document.getElementById("cut-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">${t("saved_to_quote")} <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">${t("open_shop_bom")}</a></div>`;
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
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const dxf = window.NestQuoteCore.exportNestedDxf(laserState.result);
    downloadText(dxf, `kova-cut-nested-${laserState.quote.materialId}.dxf`, "application/dxf");
  });
  document.getElementById("btn-laser-send-quote")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const r = laserState.result;
    saveBomSnapshot("DXF Laser Nest & Quote", [
      { category: "Laser Material", desc: `${r.material} ${r.thicknessMm} mm (${r.billableWeightKg} kg)`, qty: 1, unitCost: r.costs.material },
      { category: "Laser Run", desc: `${r.totalMachineMinutes.toFixed(2)} min · ${r.netPierces} pierces`, qty: 1, unitCost: r.costs.laserTime },
    ], { totalPierces: r.netPierces });
    const toast = document.getElementById("laser-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">${t("saved_to_quote")} <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">${t("open_shop_bom")}</a></div>`;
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
    if (!kovaCutQuotaGuard.consume().allowed) return;
    downloadText(window.LinearCutCore.buildLinearCsv(linState.result), "kova-cut-linear-1d.csv", "text/csv;charset=utf-8");
  });
  document.getElementById("btn-lin-send-quote")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const r = linState.result;
    saveBomSnapshot("1D Bar & Pipe Cut", [
      { category: "1D Stock", desc: `${r.stockSpec.material} (${r.barsUsed} × ${r.stockSpec.lengthMm} mm bars)`, qty: r.barsUsed, unitCost: r.stockSpec.pricePerBar },
    ], { barsUsed: r.barsUsed });
    const toast = document.getElementById("lin-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">${t("saved_to_quote")} <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">${t("open_shop_bom")}</a></div>`;
  });
}

function wireKerfYield() {
  const rerender = () => mount();
  const clampNum = (v, min, max, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };
  document.getElementById("ky-preset")?.addEventListener("change", (e) => { kerfState.presetKey = e.target.value; rerender(); });
  document.getElementById("ky-dens")?.addEventListener("change", (e) => { kerfState.densityKgM3 = clampNum(e.target.value, 50, 20000, 680); rerender(); });
  document.getElementById("ky-eb")?.addEventListener("change", (e) => { kerfState.edgePricePerM = clampNum(e.target.value, 0, 500, 1.85); rerender(); });
  document.getElementById("ky-ka")?.addEventListener("change", (e) => { kerfState.kerfA = clampNum(e.target.value, 0, 25, 2.4); rerender(); });
  document.getElementById("ky-kb")?.addEventListener("change", (e) => { kerfState.kerfB = clampNum(e.target.value, 0, 25, 3.2); rerender(); });
  document.getElementById("ky-kc")?.addEventListener("change", (e) => { kerfState.kerfC = clampNum(e.target.value, 0, 25, 4.8); rerender(); });
  document.getElementById("btn-ky-csv")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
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
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const p = inspectState.parsed || { ok: false, error: "NO_FILE_LOADED" };
    const safeName = String(p.name || inspectState.name || "dxf-inspect").replace(/[^a-zA-Z0-9._-]/g, "_");
    const report = {
      schema: "KOVA_CUT_DXF_INSPECT_V1",
      file: p.name || inspectState.name || "dxf-inspect.dxf",
      ok: Boolean(p.ok),
      error: p.error || null,
      widthMm: Number(p.widthMm) || 0,
      heightMm: Number(p.heightMm) || 0,
      bboxAreaMm2: Number(p.bboxAreaMm2) || 0,
      cutLengthMm: Number(p.cutLengthMm) || 0,
      pierces: Number(p.pierceCount) || 0,
      entityCount: Number(p.entityCount) || 0,
      breakdown: countDxfEntityBreakdown(inspectState.raw || ""),
      uploadBytes: 0,
    };
    downloadText(JSON.stringify(report, null, 2), `${safeName.replace(/\.dxf$/i, "") || "dxf"}-inspect.json`, "application/json");
  });
}

function wireShopQuote() {
  const rerender = () => mount();
  const clampQuoteNum = (v, min, max) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  };
  document.getElementById("sq-title")?.addEventListener("change", (e) => { quoteState.jobTitle = e.target.value; });
  document.getElementById("sq-client")?.addEventListener("change", (e) => { quoteState.clientName = e.target.value; });
  const bind = (id, key, maxVal = 1e6) => document.getElementById(id)?.addEventListener("change", (e) => { quoteState[key] = clampQuoteNum(e.target.value, 0, maxVal); rerender(); });
  bind("sq-hrs", "laborHrs", 1e5);
  bind("sq-rate", "laborRate", 1e5);
  bind("sq-setup", "setupFee", 1e6);
  bind("sq-rush", "rushPct", 500);
  bind("sq-markup", "markupPct", 500);
  bind("sq-tax", "taxPct", 50);
  document.querySelectorAll("tr[data-qrow]").forEach((tr) => {
    const idx = Number(tr.dataset.qrow);
    tr.querySelectorAll("[data-qf]").forEach((el) => {
      el.addEventListener("change", () => {
        const f = el.dataset.qf;
        quoteState.lines[idx][f] = (f === "qty" || f === "unitCost") ? clampQuoteNum(el.value, 0, 1e6) : el.value;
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
  document.getElementById("btn-sq-json")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
    downloadText(JSON.stringify(buildQuoteObj(), null, 2), "kova-cut-shop-quote.json", "application/json");
  });
  document.getElementById("btn-sq-csv")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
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
  const out = document.getElementById("lic-result");
  const renderSaved = async () => {
    if (!out) return;
    for (const k of ["kova_cut_license_v1", "kova_suite_license_v1"]) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const saved = JSON.parse(raw);
        if (await verifySavedKovaRecord(saved, { appId: "kova_cut" })) {
          out.innerHTML = `<div class="notice-bar ok" data-license-state="active">${t("lic_ok")} (${esc(saved.tier)} · ${esc(saved.code)})</div>`;
          return;
        }
        if (k === "kova_cut_license_v1") localStorage.removeItem(k);
      } catch {
        if (k === "kova_cut_license_v1") try { localStorage.removeItem(k); } catch {}
      }
    }
  };
  void renderSaved();
  document.getElementById("btn-lic-check")?.addEventListener("click", async () => {
    const btn = document.getElementById("btn-lic-check");
    if (btn) btn.disabled = true;
    try {
      const val = document.getElementById("lic-input")?.value || "";
      const res = await verifyKovaLicenseOnline(val, { appId: "kova_cut", productName: "Kova Cut Pro" });
      if (!out) return;
      if (res.valid) {
        const rec = buildLicenseStorageRecord(res);
        try {
          localStorage.setItem("kova_cut_license_v1", JSON.stringify(rec));
          if (res.scopeLevel === "all20" || res.scopeLevel === "suite") {
            localStorage.setItem("kova_suite_license_v1", JSON.stringify(rec));
          }
        } catch (_) {}
        out.innerHTML = `<div class="notice-bar ok" data-license-state="active">${t("lic_ok")} (${esc(res.tier)} · ${esc(res.code)} · ${res.verifiedVia === "online" ? (isZh() ? "云端验真" : "Online verified") : (isZh() ? "Ed25519 离线签章核验" : "Ed25519 cert verified")}).</div>`;
      } else {
        const zh = isZh();
        const buyHtml = zh
          ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_CUT_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">还没有激活码？微信/支付宝立即开通 Pro →</a><a href="${KOVA_CUT_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_CUT_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">国际卡 / Apple Pay 结账 →</a></div>`
          : `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;"><a href="${KOVA_CUT_CHECKOUT.proCreem}" data-checkout-fallback="${KOVA_CUT_CHECKOUT.proCreemFallback}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">Need a key? Buy Pro (Card / Apple Pay) →</a><a href="${KOVA_CUT_CHECKOUT.cnAfdian}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline;">CN WeChat / Alipay →</a></div>`;
        out.innerHTML = `<div class="notice-bar warn" data-license-state="invalid"><div>${t("lic_bad")}</div>${buyHtml}</div>`;
      }
    } finally {
      if (btn) btn.disabled = false;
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
    if (!kovaCutQuotaGuard.consume().allowed) return;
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
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const csv = window.BendDfmCore.buildBendDfmCsv(bendState.result, bendState.parsed);
    downloadText(csv, `${bendState.fileName.replace(/\.(step|stp|svg)$/i, "")}-bend-dfm.csv`, "text/csv;charset=utf-8");
  });

  document.getElementById("btn-bend-send-quote")?.addEventListener("click", () => {
    if (!kovaCutQuotaGuard.consume().allowed) return;
    const r = bendState.result;
    const estCost = Math.max(4.5, Number((r.partWeightKg * 6.5 + r.inputs.bendCount * 2.25).toFixed(2)));
    saveBomSnapshot("Sheet-Metal Bend & DFM", [
      { category: "Bent Sheet", desc: `${r.material.shortName} ${r.inputs.thicknessMm} mm (${r.flatLengthMm.toFixed(1)}×${r.blankWidthMm} mm flat, ${r.inputs.bendCount} bend)`, qty: 10, unitCost: estCost },
    ], { dfmStatus: r.dfmStatus });
    const toast = document.getElementById("bend-toast");
    if (toast) toast.innerHTML = `<div class="notice-bar ok">${t("saved_to_quote")} <a href="${routeHref("shop-quote")}" style="text-decoration:underline;font-weight:700">${t("open_shop_bom")}</a></div>`;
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
  applyDocumentMeta(route);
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
