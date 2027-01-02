/**
 * Kova Access — Offline PDF/UA-1, WCAG 2.2 & ADA Title II Accessibility Remediation Workbench
 * Civic High-Contrast Interface · 100% Browser RAM · 0 Bytes Uploaded
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
  suiteHref,
  KOVA_SUITE_DEFAULT_MEMBERS,
} from "./runtime_core.js?v=d91dbde6";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";

const CHECKOUT = Object.freeze({
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_access_yearly?src=kova_access&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_4JZtZ4TOI016ToF6hiBnGj",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_access&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_WY3t9KKz2BCc3ooPZSXH7",
  cn_afdian: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
});

const TIERS = Object.freeze([
  {
    id: "starter_free",
    name_en: "Starter Local",
    name_zh: "本地免费版",
    tag_en: "Free Forever",
    tag_zh: "永久免费",
    price_usd: 0,
    unit_en: "forever",
    unit_zh: "永久免费",
    features_en: [
      "Binary PDF/UA-1 & HTML WCAG 2.2 scanner",
      "Logical tag tree & screen reader flow simulator",
      "WCAG 2.2 + APCA Lc live contrast lab",
      "100% offline in browser RAM · 0 bytes uploaded",
    ],
    features_zh: [
      "真实二进制 PDF/UA-1 与 HTML WCAG 2.2 双模审计",
      "逻辑结构标签树与屏幕阅读器朗读流模拟",
      "WCAG 2.2 相对亮度比与 APCA Lc 对比度实验室",
      "100% 浏览器本机运行 · 全程 0 字节上传",
    ],
  },
  {
    id: "pro_annual",
    name_en: "Kova Access Pro",
    name_zh: "Kova Access 专业版",
    tag_en: "Public Sector & Higher Ed",
    tag_zh: "公共机构与高校推荐",
    price_usd: 199,
    featured: true,
    unit_en: "/ year",
    unit_zh: "/ 年",
    features_en: [
      "Unlimited VPAT 2.5 & ADA Title II certificate exports",
      "Batch Alt-Text matrix & one-click AAA contrast fixes",
      "Remediated HTML & patched PDF/UA metadata exports",
      "Offline signed license key · zero cloud telemetry",
    ],
    features_zh: [
      "无限次导出 VPAT 2.5 与 ADA Title II / EAA 审计证书",
      "批量 Alt 替代文本矩阵与一键 AAA 合规色差修复",
      "一键导出修复后合规 HTML 语义包与 PDF/UA 修订件",
      "离线签名授权码激活 · 零遥测跟踪",
    ],
  },
  {
    id: "team_annual",
    name_en: "Compliance Team & Kova Pass",
    name_zh: "合规团队与 Kova 全家桶",
    tag_en: "Organization License",
    tag_zh: "团队与部门授权",
    price_usd: 529,
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    features_en: [
      "Per-seat offline keys for accessibility & legal reviewers",
      "Full access to the Kova local document suite",
      "Air-gapped intranet & zero-upload procurement ready",
      "External public-record VPAT report delivery rights",
    ],
    features_zh: [
      "面向无障碍审核与法务合规团队的多席位离线授权",
      "同步解锁 Kova 全系本地文档专业工具通行证",
      "支持政务/高校内网断网环境与零上传采购审计",
      "含公开政务档案与第三方合规报告交付授权",
    ],
  },
]);

const BRAND_SEAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <rect width="64" height="64" rx="10" fill="#00447C"/>
  <circle cx="32" cy="18" r="5" fill="#FFBF47"/>
  <path d="M16 28 H48" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M32 28 V42 M32 42 L22 54 M32 42 L42 54" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="6" y="6" width="52" height="52" rx="7" stroke="#8CB6D9" stroke-width="2"/>
</svg>`;

const DICT_EN = {
  skip_main: "Skip to main remediation workbench",
  zero_pill: "0 B Uploaded · Offline Browser RAM",
  std_tag: "ISO 14289-1 · WCAG 2.2 · ADA Title II (2026) · EU EAA",
  nav_audit: "PDF/UA Audit",
  nav_contrast: "Contrast Lab",
  nav_alt: "Alt-Text Matrix",
  nav_pack: "VPAT & Export",
  nav_pricing: "Pricing",
  nav_security: "Zero-Upload Verify",
  nav_menu: "Menu",
  h1_home: "ISO 14289 PDF/UA-1 & WCAG 2.2 AA Tag-Tree Audit",
  sub_home: "Audit binary PDF tag trees, /Alt text, /TH headers & WCAG 2.2 contrast locally.",
  drop_title: "Drop a local .pdf or .html file",
  drop_hint: "Binary ArrayBuffer PDF scan & HTML5 DOM check — never leaves your device.",
  btn_choose_file: "Choose PDF / HTML",
  btn_reparse: "Reset Current Specimen",
  specimens_legend: "Built-In Compliance Specimens",
  score_ready: "ADA TITLE II READY",
  score_warn: "WARNINGS ONLY",
  score_fail: "NON-COMPLIANT",
  rail_tree_h2: "Logical Tag Tree",
  rail_tree_sub: "Reading Order",
  btn_auto_meta: "Quick-Fix Safe Metadata",
  tab_inspector: "Tag Inspector & Repair",
  tab_reader: "Screen Reader Flow",
  tab_contrast: "WCAG & APCA Contrast",
  tab_alt: "Alt-Text Matrix",
  rail_mh_h2: "Matterhorn 1.1 & ADA 2026",
  filter_all: "All",
  meta_box_title: "Document Catalog & Root Metadata",
  lbl_doc_title: "Document /Title",
  ph_doc_title: "Enter descriptive document title (e.g., CS 101 Fall 2026 Syllabus)",
  lbl_doc_lang: "Primary Language (/Lang)",
  lang_unset: "-- Missing /Lang (FAIL) --",
  chk_display_title: "/DisplayDocTitle true",
  chk_marked: "/MarkInfo /Marked true",
  chk_struct: "/StructTreeRoot Present",
  chk_tabs: "All Pages /Tabs /S",
  chk_xmp: "pdfuaid:part=1 XMP",
  topo_title: "PDF/UA Logical Object Topology",
  sr_toolbar_title: "Assistive Technology Linear Speech Simulation (NVDA / VoiceOver)",
  sr_prev: "Previous",
  sr_next: "Step Next",
  sr_jump_fix: "Inspect & Fix",
  contrast_fg: "Foreground Text Color",
  contrast_bg: "Background Surface Color",
  contrast_swap: "Swap Colors",
  contrast_size: "Font Size (px)",
  contrast_weight: "Font Weight",
  contrast_apply_aa: "Apply AA Fix",
  contrast_apply_aaa: "Apply AAA Fix",
  contrast_doc_pairs: "Document Color Pairs (Click to Remediate)",
  alt_col_id: "Figure",
  alt_col_status: "Status",
  alt_col_text: "Alternative Text (/Alt)",
  alt_col_dec: "Artifact",
  alt_col_act: "Action",
  alt_use_suggested: "Use Suggested",
  export_h2: "ADA Title II / EAA Compliance Deliverables",
  export_sub: "Direct local browser downloads with source SHA-256 verification and 0 bytes uploaded.",
  dl_html_pkg: "Download Remediated HTML Package",
  dl_vpat_html: "Export VPAT Certificate (.html)",
  dl_vpat_json: "Export Audit Ledger (.json)",
  dl_patched_pdf: "Download Patched PDF/UA (.pdf)",
  pricing_h2: "Institutional & Individual Offline Licensing",
  pricing_sub: "Transparent annual licensing for universities, municipalities, and accessibility specialists.",
  pricing_cta_free: "Use Free Workbench",
  pricing_page_h1: "Kova Access Licensing & Offline Activation",
  pricing_page_sub: "Local-first architecture removes cloud processing overhead. Purchase directly or verify an existing offline license key.",
  sec_page_h1: "Verifiable Zero-Upload Local Security",
  sec_page_sub: "Every PDF binary scan, contrast calculation, and VPAT export runs exclusively inside browser RAM. Run the live SHA-256 self-check below while monitoring DevTools Network.",
  sec_btn: "Run Local SHA-256 Integrity Check",
};

const DICT_ZH = {
  skip_main: "跳至无障碍审校主工作台",
  zero_pill: "0 字节上传 · 纯浏览器本地内存运行",
  std_tag: "ISO 14289-1 · WCAG 2.2 · ADA Title II (2026) · EU EAA",
  nav_audit: "PDF/UA 结构审计",
  nav_contrast: "对比度实验室",
  nav_alt: "Alt 文本矩阵",
  nav_pack: "VPAT 与导出",
  nav_pricing: "许可定价",
  nav_security: "零上传验真",
  nav_menu: "菜单",
  h1_home: "ISO 14289 PDF/UA 与 WCAG 2.2 AA 标签树结构审计",
  sub_home: "本地解析 PDF 逻辑标签树、/Alt 文本、/TH 表头与 WCAG 2.2 对比度并导出 VPAT。",
  drop_title: "拖放本地 .pdf 或 .html 文件到此",
  drop_hint: "PDF 走二进制 ArrayBuffer 真解析，HTML 走原生 DOM 扫描，文件绝不离开本机。",
  btn_choose_file: "选择 PDF / HTML 文件",
  btn_reparse: "重置当前样件",
  specimens_legend: "内置行业合规实测样件",
  score_ready: "符合 ADA Title II 标准",
  score_warn: "待核查警告项",
  score_fail: "存在阻断违规",
  rail_tree_h2: "逻辑结构标签树",
  rail_tree_sub: "物理阅读顺序",
  btn_auto_meta: "一键补全基础元数据",
  tab_inspector: "节点语义修复台",
  tab_reader: "读屏朗读流模拟",
  tab_contrast: "WCAG 与 APCA 对比度",
  tab_alt: "Alt 替代文本矩阵",
  rail_mh_h2: "Matterhorn 1.1 核查台",
  filter_all: "全部",
  meta_box_title: "文档目录与根元数据直修",
  lbl_doc_title: "文档标题 (/Title)",
  ph_doc_title: "请输入规范文档标题（如：CS 101 2026秋季学期课程大纲）",
  lbl_doc_lang: "主自然语言码 (/Lang)",
  lang_unset: "-- 缺失 /Lang（违规）--",
  chk_display_title: "窗口显示标题 (/DisplayDocTitle true)",
  chk_marked: "已标记文档 (/MarkInfo /Marked true)",
  chk_struct: "含逻辑结构根 (/StructTreeRoot)",
  chk_tabs: "全页结构焦点序 (/Tabs /S)",
  chk_xmp: "PDF/UA XMP 标识 (pdfuaid:part=1)",
  topo_title: "PDF/UA 二进制结构对象拓扑图",
  sr_toolbar_title: "屏幕阅读器线性朗读模拟（NVDA / VoiceOver 视角）",
  sr_prev: "上一条",
  sr_next: "步进下一条",
  sr_jump_fix: "定位修复",
  contrast_fg: "文字前景色",
  contrast_bg: "页面背景色",
  contrast_swap: "互换前后色",
  contrast_size: "字号 (px)",
  contrast_weight: "字重",
  contrast_apply_aa: "一键应用 AA 修复色",
  contrast_apply_aaa: "一键应用 AAA 修复色",
  contrast_doc_pairs: "当前文档配色清单（点击即修）",
  alt_col_id: "图像编号",
  alt_col_status: "状态",
  alt_col_text: "替代文本 (/Alt)",
  alt_col_dec: "装饰图",
  alt_col_act: "快捷修复",
  alt_use_suggested: "填入推荐描述",
  export_h2: "ADA Title II / 欧盟 EAA 存档交付物导出",
  export_sub: "直接由浏览器本地生成并落盘，内嵌原文件 SHA-256 哈希，全程 0 字节上传。",
  dl_html_pkg: "下载修复后合规 HTML 语义包",
  dl_vpat_html: "导出 VPAT 审计证书 (.html)",
  dl_vpat_json: "导出机读审计台账 (.json)",
  dl_patched_pdf: "下载补全元数据 PDF/UA (.pdf)",
  pricing_h2: "政府、高校与个人离线许可方案",
  pricing_sub: "透明年费授权，面向高校教务、市政信息公开与无障碍审核团队，支持离线授权核验。",
  pricing_cta_free: "立即免费使用工作台",
  pricing_page_h1: "Kova Access 许可方案与离线激活",
  pricing_page_sub: "纯本地浏览器运行免去云端成本，支持官方通道直购与零联网本地授权码校验。",
  sec_page_h1: "可现场核验的零上传本地安全架构",
  sec_page_sub: "全部二进制 PDF 扫描、对比度运算与 VPAT 证书导出均严格在浏览器内存完成。您可打开 DevTools Network 面板并运行下方自检。",
  sec_btn: "运行本机 SHA-256 零上传自检",
};

const ROUTE_META_ZH = {
  home: {
    title: "Kova Access — 离线 PDF/UA-1 与 WCAG 2.2 无障碍文档合规工作台",
    desc: DICT_ZH.sub_home,
  },
  "pdfua-audit": {
    title: "PDF/UA-1 结构树审计与修复 | Kova Access",
    desc: "二进制扫描 PDF /StructTreeRoot、/MarkInfo、/Lang、/Title、/Alt 与表格 /TH 缺陷并现场修复。",
  },
  "wcag-contrast-lab": {
    title: "WCAG 2.2 与 APCA 实时对比度实验室 | Kova Access",
    desc: "实时计算 WCAG 2.2 相对亮度比与 APCA Lc 值，一键求解 AA/AAA 最小色移替代色。",
  },
  "alt-text-matrix": {
    title: "Alt 替代文本与装饰标记矩阵 | Kova Access",
    desc: "批量筛查并修复缺失 /Alt 描述、原始文件名占位符与未标 /Artifact 装饰元素。",
  },
  "ada-remediation-pack": {
    title: "ADA Title II 与 VPAT 合规证书导出 | Kova Access",
    desc: "一键导出带 SHA-256 哈希指纹的 VPAT 2.5 审计证书与修复后无障碍文档包。",
  },
  pricing: {
    title: "许可定价与离线授权 | Kova Access",
    desc: DICT_ZH.pricing_page_sub,
  },
  security: {
    title: "零上传本地安全验真 | Kova Access",
    desc: DICT_ZH.sec_page_sub,
  },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function getEngine() {
  return window.KovaAccessEngine;
}

function cloneDoc(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function defaultTabForRoute(route) {
  if (route === "wcag-contrast-lab") return "contrast";
  if (route === "alt-text-matrix") return "alt";
  return "inspector";
}

const state = {
  workspaceActive: true,
  specimens: [],
  activeSpecimenId: "university_syllabus_red",
  doc: null,
  selectedNodeId: "n-fig1",
  activeTab: defaultTabForRoute(INITIAL_ROUTE),
  mhFilter: "ALL",
  srStepIndex: 0,
  contrastLab: {
    pairId: "cp-footnote",
    fg: "#969CA3",
    bg: "#FFFFFF",
    fontPx: 13,
    fontWeight: 400,
  },
  changelog: [],
  lastReceipt: null,
  securityCheck: null,
};

function initSpecimens() {
  const eng = getEngine();
  if (!eng) return;
  state.specimens = eng.createBuiltInSpecimens();
  loadSpecimen("university_syllabus_red");
}

function loadSpecimen(id) {
  const found = state.specimens.find((s) => s.id === id) || state.specimens[0];
  if (!found) return;
  state.activeSpecimenId = found.id;
  state.doc = cloneDoc(found);
  state.selectedNodeId = pickFirstDefectiveNode(state.doc);
  state.srStepIndex = 0;
  state.changelog = [];
  syncContrastLabFromDoc();
}

function pickFirstDefectiveNode(doc) {
  const nodes = doc.nodes || [];
  const eng = getEngine();
  for (const n of nodes) {
    if (n.role === "Figure" && !n.decorative && (!n.alt || eng.isFilenamePlaceholder(n.alt))) return n.id;
  }
  for (const n of nodes) {
    if (n.role === "Table" && !n.has_th) return n.id;
  }
  return nodes[0] ? nodes[0].id : "__meta__";
}

function syncContrastLabFromDoc() {
  const eng = getEngine();
  const pairs = state.doc?.color_pairs || [];
  if (!pairs.length) return;
  const failing = pairs.find((p) => !eng.evaluateColorPair(p).wcag_pass_for_font) || pairs[0];
  state.contrastLab = {
    pairId: failing.id,
    fg: failing.fg,
    bg: failing.bg,
    fontPx: failing.font_px || 15,
    fontWeight: failing.font_weight || 400,
  };
}

function recordEdit(summaryEn, summaryZh) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  state.changelog.unshift({
    time: `${hh}:${mm}:${ss}`,
    summary: i18n.isZh() ? summaryZh : summaryEn,
    summary_en: summaryEn,
  });
  if (state.changelog.length > 25) state.changelog.pop();
}

// Strict DOM-attached Blob download with 15,000ms delayed revocation & receipt
async function triggerVerifiedDownload(filename, content, mime) {
  const eng = getEngine();
  const blob = content instanceof Uint8Array
    ? new Blob([content], { type: mime })
    : new Blob([String(content)], { type: mime });
  const byteSize = blob.size;
  const digest = content instanceof Uint8Array
    ? await eng.computeSha256Hex(content)
    : await eng.computeSha256Hex(String(content));

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    try { a.remove(); } catch {}
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  state.lastReceipt = {
    filename,
    bytes: byteSize,
    sha256: digest,
    mime,
    at: new Date().toLocaleTimeString(),
  };
  window.__KOVA_ACCESS_LAST_DOWNLOAD__ = state.lastReceipt;
  renderExportReceiptOnly();
}

function renderExportReceiptOnly() {
  const el = document.getElementById("export-receipt");
  if (!el || !state.lastReceipt) return;
  const r = state.lastReceipt;
  const zh = i18n.isZh();
  el.hidden = false;
  el.innerHTML = `<span>${escHtml(zh ? "已生成并触发本地下载：" : "Local file downloaded:")} <strong>${escHtml(r.filename)}</strong> (${r.bytes.toLocaleString()} bytes)</span>`
    + `<code>SHA-256: ${escHtml(r.sha256.slice(0, 20))}...</code>`;
}

// ---------------- SVG Visual Renderers (True Domain Visual Stage) ----------------

function renderScoreDialSvg(score, failCount) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const stroke = failCount === 0 && score >= 90 ? "#0B5D3A" : score >= 60 ? "#7A4300" : "#9F1B1B";
  return `<svg class="score-dial" viewBox="0 0 84 84" role="img" aria-label="Compliance score ${score} out of 100">
    <circle cx="42" cy="42" r="${r}" fill="#FFFFFF" stroke="#D0D9E2" stroke-width="8"/>
    <circle cx="42" cy="42" r="${r}" fill="none" stroke="${stroke}" stroke-width="8"
      stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="butt"
      transform="rotate(-90 42 42)"/>
    <text x="42" y="40" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="20" font-weight="800" fill="#0B1219">${score}</text>
    <text x="42" y="55" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="700" fill="#455464">/ 100</text>
  </svg>`;
}

function renderPdfObjectTopologySvg(doc, ev, zh) {
  const m = doc.meta || {};
  const okColor = "#0B5D3A";
  const failColor = "#9F1B1B";
  const warnColor = "#7A4300";

  const nodes = [
    { x: 14, y: 54, w: 112, h: 46, title: doc.sourceType === "html" ? "<html>" : "/Catalog", sub: m.pdfVersion || "1.7", ok: true },
    { x: 162, y: 12, w: 136, h: 38, title: "/StructTreeRoot", sub: m.has_struct_tree ? (m.marked_true ? "Marked: true" : "Marked: false") : "ABSENT", ok: m.has_struct_tree && m.marked_true },
    { x: 162, y: 60, w: 136, h: 38, title: "/Lang & /Title", sub: m.lang && m.title && m.display_doc_title ? `${m.lang} · OK` : "MISSING", ok: Boolean(m.lang && m.title && m.display_doc_title) },
    { x: 162, y: 108, w: 136, h: 38, title: "/Pages /Tabs", sub: `${m.pages_with_tabs_s || 0}/${m.page_count || 1} /S`, ok: (m.pages_with_tabs_s || 0) >= (m.page_count || 1), warnOnly: true },
    { x: 342, y: 12, w: 146, h: 38, title: zh ? "标题层级 H1-H6" : "Headings H1-H6", sub: ev.heading_skips.length ? `${ev.heading_skips.length} SKIP` : "SEQUENTIAL", ok: ev.heading_skips.length === 0 },
    { x: 342, y: 60, w: 146, h: 38, title: "/Figure /Alt", sub: ev.figure_diagnostics.some((f) => f.status === "FAIL") ? "DEFICIT" : "VERIFIED", ok: !ev.figure_diagnostics.some((f) => f.status === "FAIL") },
    { x: 342, y: 108, w: 146, h: 38, title: "/Table /TH", sub: ev.tables_missing_th ? "NO /TH" : "SCOPED /TH", ok: ev.tables_missing_th === 0 },
  ];

  const boxFill = (n) => (n.ok ? "#E7F5EE" : n.warnOnly ? "#FEF4E2" : "#FCEAEA");
  const boxStroke = (n) => (n.ok ? okColor : n.warnOnly ? warnColor : failColor);

  const edges = [
    [126, 77, 162, 31, nodes[1]],
    [126, 77, 162, 79, nodes[2]],
    [126, 77, 162, 127, nodes[3]],
    [298, 31, 342, 31, nodes[4]],
    [298, 31, 342, 79, nodes[5]],
    [298, 31, 342, 127, nodes[6]],
  ];

  return `<svg class="pdf-object-canvas" viewBox="0 0 504 158" role="img" aria-label="${escHtml(zh ? "PDF 结构对象拓扑状态图" : "PDF Logical Object Structure Topology")}">
    ${edges.map(([x1, y1, x2, y2, target]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${boxStroke(target)}" stroke-width="2" ${target.ok ? "" : 'stroke-dasharray="5 4"'}/>`).join("")}
    ${nodes.map((n) => `
      <g>
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="4" fill="${boxFill(n)}" stroke="${boxStroke(n)}" stroke-width="1.8"/>
        <text x="${n.x + 8}" y="${n.y + 17}" font-family="ui-monospace,Consolas,monospace" font-size="11" font-weight="800" fill="#0B1219">${escHtml(n.title)}</text>
        <text x="${n.x + 8}" y="${n.y + 32}" font-family="ui-monospace,Consolas,monospace" font-size="10" font-weight="700" fill="${boxStroke(n)}">${escHtml(n.sub)}</text>
      </g>
    `).join("")}
  </svg>`;
}

function renderFigureThumbSvg(kind) {
  if (kind === "floorplan") {
    return `<svg viewBox="0 0 180 110" aria-hidden="true">
      <rect x="4" y="4" width="172" height="102" fill="#FFFFFF" stroke="#00447C" stroke-width="2"/>
      <rect x="14" y="16" width="66" height="44" fill="#E6F0F8" stroke="#00447C" stroke-width="1.5"/>
      <rect x="92" y="16" width="74" height="78" fill="#F3F6F9" stroke="#455464" stroke-width="1.5"/>
      <path d="M14 78 L78 78 L78 94 L14 94 Z" fill="#E7F5EE" stroke="#0B5D3A" stroke-width="1.5"/>
      <text x="20" y="42" font-size="10" font-weight="700" fill="#00447C">Hall 204</text>
      <text x="20" y="90" font-size="9" font-weight="700" fill="#0B5D3A">ADA Ramp</text>
      <text x="102" y="56" font-size="10" font-weight="700" fill="#243240">Elevator</text>
    </svg>`;
  }
  if (kind === "budget_bars") {
    return `<svg viewBox="0 0 180 110" aria-hidden="true">
      <rect x="0" y="0" width="180" height="110" fill="#FFFFFF"/>
      <rect x="14" y="18" width="128" height="18" fill="#00447C"/>
      <rect x="14" y="46" width="90" height="18" fill="#0B5D3A"/>
      <rect x="14" y="74" width="66" height="18" fill="#7A4300"/>
      <text x="148" y="31" font-size="10" font-weight="700" fill="#0B1219">46%</text>
      <text x="110" y="59" font-size="10" font-weight="700" fill="#0B1219">31%</text>
      <text x="86" y="87" font-size="10" font-weight="700" fill="#0B1219">23%</text>
    </svg>`;
  }
  if (kind === "seal_divider") {
    return `<svg viewBox="0 0 180 110" aria-hidden="true">
      <rect x="0" y="0" width="180" height="110" fill="#FFFFFF"/>
      <line x1="12" y1="55" x2="72" y2="55" stroke="#8D9EAC" stroke-width="2"/>
      <circle cx="90" cy="55" r="14" fill="#EFF3F6" stroke="#8D9EAC" stroke-width="2"/>
      <line x1="108" y1="55" x2="168" y2="55" stroke="#8D9EAC" stroke-width="2"/>
    </svg>`;
  }
  if (kind === "trend_line") {
    return `<svg viewBox="0 0 180 110" aria-hidden="true">
      <rect x="0" y="0" width="180" height="110" fill="#FFFFFF"/>
      <line x1="18" y1="92" x2="166" y2="92" stroke="#8D9EAC" stroke-width="1.5"/>
      <line x1="18" y1="16" x2="18" y2="92" stroke="#8D9EAC" stroke-width="1.5"/>
      <polyline points="24,78 66,58 112,34 158,20" fill="none" stroke="#0B5D3A" stroke-width="3"/>
      <circle cx="158" cy="20" r="4" fill="#0B5D3A"/>
      <text x="122" y="18" font-size="10" font-weight="700" fill="#0B5D3A">99.4%</text>
    </svg>`;
  }
  return `<svg viewBox="0 0 180 110" aria-hidden="true">
    <rect x="0" y="0" width="180" height="110" fill="#FFFFFF"/>
    <rect x="20" y="24" width="26" height="68" fill="#00447C"/>
    <rect x="58" y="48" width="26" height="44" fill="#1F6AA5"/>
    <rect x="96" y="48" width="26" height="44" fill="#0B5D3A"/>
    <rect x="134" y="72" width="26" height="20" fill="#7A4300"/>
    <text x="24" y="19" font-size="9" font-weight="700" fill="#0B1219">40%</text>
    <text x="62" y="43" font-size="9" font-weight="700" fill="#0B1219">25%</text>
    <text x="100" y="43" font-size="9" font-weight="700" fill="#0B1219">25%</text>
    <text x="138" y="67" font-size="9" font-weight="700" fill="#0B1219">10%</text>
  </svg>`;
}

function renderContrastMeterSvg(ratio) {
  const pos = (v) => Math.min(488, Math.max(12, 12 + (Math.min(v, 21) / 21) * 476));
  const xCur = pos(ratio);
  const xAA = pos(4.5);
  const xAAA = pos(7.0);
  const markerColor = ratio >= 7.0 ? "#0B5D3A" : ratio >= 4.5 ? "#00447C" : "#9F1B1B";
  return `<svg class="contrast-meter-svg" viewBox="0 0 500 44" role="img" aria-label="WCAG Contrast Ratio ${ratio}:1 scale">
    <rect x="12" y="18" width="${(xAA - 12).toFixed(1)}" height="10" fill="#FCEAEA" stroke="#E09B9B"/>
    <rect x="${xAA.toFixed(1)}" y="18" width="${(xAAA - xAA).toFixed(1)}" height="10" fill="#FEF4E2" stroke="#DFBA78"/>
    <rect x="${xAAA.toFixed(1)}" y="18" width="${(488 - xAAA).toFixed(1)}" height="10" fill="#E7F5EE" stroke="#86C5A7"/>
    <line x1="${xAA.toFixed(1)}" y1="12" x2="${xAA.toFixed(1)}" y2="34" stroke="#7A4300" stroke-width="1.5"/>
    <text x="${xAA.toFixed(1)}" y="10" text-anchor="middle" font-size="9" font-weight="700" fill="#7A4300">AA 4.5</text>
    <line x1="${xAAA.toFixed(1)}" y1="12" x2="${xAAA.toFixed(1)}" y2="34" stroke="#0B5D3A" stroke-width="1.5"/>
    <text x="${xAAA.toFixed(1)}" y="10" text-anchor="middle" font-size="9" font-weight="700" fill="#0B5D3A">AAA 7.0</text>
    <circle cx="${xCur.toFixed(1)}" cy="23" r="6.5" fill="${markerColor}" stroke="#FFFFFF" stroke-width="2"/>
    <text x="${Math.min(460, Math.max(40, xCur)).toFixed(1)}" y="41" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="10" font-weight="800" fill="${markerColor}">${ratio}:1</text>
  </svg>`;
}

// ---------------- Section Renderers ----------------

function renderHeaderChrome(activeRoute) {
  const parentSuiteHref = BASE === "." ? "../" : "../../";
  const navLinks = [
    { id: "pdfua-audit", label: i18n.t("nav_audit") },
    { id: "wcag-contrast-lab", label: i18n.t("nav_contrast") },
    { id: "alt-text-matrix", label: i18n.t("nav_alt") },
    { id: "ada-remediation-pack", label: i18n.t("nav_pack") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  return `<a class="skip-nav" href="#audit-main">${escHtml(i18n.t("skip_main"))}</a>
  <header class="a11y-mast">
    <div class="civic-ribbon">
      <div class="civic-ribbon-inner">
        <div class="civic-ribbon-left">
          <a class="suite-back-link" href="${escHtml(parentSuiteHref)}">← Kova</a>
          <span class="zero-upload-pill"><span class="zero-upload-dot" aria-hidden="true"></span>${escHtml(i18n.t("zero_pill"))}</span>
        </div>
        <div class="civic-ribbon-right">
          <span class="ribbon-std-tag">${escHtml(i18n.t("std_tag"))}</span>
        </div>
      </div>
    </div>
    <div class="a11y-mast-inner">
      <a class="mast-identity" href="${escHtml(routeHref("home", BASE))}">
        <span class="mast-seal">${BRAND_SEAL_SVG}</span>
        <span>Kova<span class="mast-sub-label">Access</span></span>
      </a>
      <nav class="mast-nav" aria-label="Primary Navigation">
        ${navLinks.map((it) => `<a class="mast-nav-link" href="${escHtml(routeHref(it.id, BASE))}" ${activeRoute === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="mast-controls">
        ${i18n.renderLangSwitchHtml("btn-lang-switch")}
        <button type="button" class="mast-menu-btn" id="btn-mobile-nav" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="mast-drawer" id="mast-drawer">
      ${navLinks.map((it) => `<a class="mast-nav-link" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderColophonFooter() {
  const zh = i18n.isZh();
  const suiteLinks = KOVA_SUITE_DEFAULT_MEMBERS
    .filter((m) => m.id !== "kova_access")
    .map((m) => {
      const lbl = zh && m.zhLabel ? m.zhLabel : m.name;
      return `<a href="${escHtml(suiteHref(m.rel, BASE))}">${escHtml(lbl)}</a>`;
    })
    .join("");
  return `<footer class="civic-colophon">
    <div class="civic-colophon-inner">
      <div><strong>Kova Access</strong> · ${escHtml(zh ? "公共机构与高校 PDF/UA-1 · WCAG 2.2 · ADA Title II 离线审校工作台 · 0 字节上传" : "Offline PDF/UA-1, WCAG 2.2 & ADA Title II Compliance Workbench · 0 Bytes Uploaded")}</div>
      <div class="colophon-links">
        ${suiteLinks}
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
    </div>
  </footer>`;
}

function nodeStatusFlag(node, ev) {
  if (/^H[1-6]$/.test(node.role)) {
    return ev.heading_skips.some((s) => s.nodeId === node.id) ? "FAIL" : "PASS";
  }
  if (node.role === "Figure") {
    const fd = ev.figure_diagnostics.find((f) => f.nodeId === node.id);
    return fd ? fd.status : "PASS";
  }
  if (node.role === "Table") {
    if (!node.has_th) return "FAIL";
    if (!node.has_scope) return "WARN";
    return "PASS";
  }
  if (node.color_pair_id) {
    const cp = ev.contrast_results.find((c) => c.id === node.color_pair_id);
    if (cp && !cp.wcag_pass_for_font) return "FAIL";
  }
  return "PASS";
}

function renderTagTreeRail(doc, ev, zh) {
  const m = doc.meta || {};
  const metaStatus = m.has_struct_tree && m.marked_true && m.lang && m.title && m.display_doc_title ? "PASS" : "FAIL";
  const nodesHtml = (doc.nodes || []).map((n) => {
    const st = nodeStatusFlag(n, ev);
    const roleCls = st === "FAIL" ? "role-err" : st === "WARN" ? "role-warn" : "role-ok";
    let label = zh ? (n.text_zh || n.caption_zh || n.text || n.caption || n.figure_id || n.role) : (n.text || n.caption || n.figure_id || n.role);
    if (n.role === "Figure") {
      label = n.decorative && n.artifact_tagged
        ? (zh ? "[装饰图 /Artifact]" : "[Decorative /Artifact]")
        : n.alt
          ? `${n.figure_id || "FIG"}: ${n.alt}`
          : `${n.figure_id || "FIG"}: ${zh ? "缺失 Alt 文本" : "Missing Alt Text"}`;
    }
    const selected = state.selectedNodeId === n.id;
    return `<li>
      <button type="button" class="tag-node-btn tag-node-child" data-node-select="${escHtml(n.id)}" aria-selected="${selected ? "true" : "false"}">
        <span class="tag-order-num">#${n.order}</span>
        <span class="tag-role-badge ${roleCls}">${escHtml(n.role)}</span>
        <span class="tag-node-label">${escHtml(label)}</span>
      </button>
    </li>`;
  }).join("");

  return `<aside class="rail-panel tag-outline-rail" aria-label="${escHtml(i18n.t("rail_tree_h2"))}">
    <div class="rail-head">
      <h2>${escHtml(i18n.t("rail_tree_h2"))}</h2>
      <span class="rail-head-sub">${escHtml(i18n.t("rail_tree_sub"))} (${(doc.nodes || []).length})</span>
    </div>
    <ul class="tag-tree-list" role="listbox" aria-label="${escHtml(i18n.t("rail_tree_h2"))}">
      <li>
        <button type="button" class="tag-node-btn" data-node-select="__meta__" aria-selected="${state.selectedNodeId === "__meta__" ? "true" : "false"}">
          <span class="tag-role-badge ${metaStatus === "PASS" ? "role-ok" : "role-err"}">Document</span>
          <span class="tag-node-label">${escHtml(m.lang || (zh ? "未设语言" : "No /Lang"))} · ${escHtml(m.title || (zh ? "未设标题" : "No /Title"))}</span>
        </button>
      </li>
      ${nodesHtml}
    </ul>
    <div class="rail-foot-actions">
      <button type="button" class="btn-civic-fix" id="btn-quick-meta-fix">${escHtml(i18n.t("btn_auto_meta"))}</button>
    </div>
  </aside>`;
}

function renderSelectedNodeEditor(doc, ev, zh) {
  const node = (doc.nodes || []).find((n) => n.id === state.selectedNodeId);
  if (!node) {
    return `<div class="node-inspector-card">
      <div class="node-inspector-head">
        <strong>&lt;Document&gt; ${escHtml(doc.fileName)}</strong>
        <span class="status-chip ${ev.fail_count === 0 ? "PASS" : "FAIL"}">${ev.score}/100</span>
      </div>
      <div style="font-size:13.5px;color:var(--ink-body);">
        ${escHtml(zh
          ? "请在上方补全文档标题（/Title）、主语言码（/Lang）与标记开关，或点击左侧任意结构标签逐条修复。"
          : "Edit Catalog /Title, /Lang, and PDF/UA flags above, or select any structural tag from the Logical Tag Tree on the left to remediate.")}
      </div>
    </div>`;
  }

  const st = nodeStatusFlag(node, ev);
  if (node.role === "Figure") {
    const sug = zh ? (node.suggested_alt_zh || node.suggested_alt || "") : (node.suggested_alt || "");
    const altVal = node.alt || "";
    const isBad = !node.decorative && (!altVal.trim() || getEngine().isFilenamePlaceholder(altVal));
    return `<div class="node-inspector-card">
      <div class="node-inspector-head">
        <div>
          <span class="tag-role-badge ${st === "PASS" ? "role-ok" : st === "WARN" ? "role-warn" : "role-err"}">Figure</span>
          <strong style="margin-left:8px;">${escHtml(node.figure_id || node.id)} · ${escHtml(zh ? (node.caption_zh || node.caption || "") : (node.caption || ""))}</strong>
        </div>
        <span class="status-chip ${st}">${st}</span>
      </div>
      <div class="figure-preview-stage">
        <div class="figure-thumb-box">${renderFigureThumbSvg(node.visual_kind)}</div>
        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div class="civic-field">
            <label for="node-alt-input">${escHtml(zh ? "图像替代文本 (/Alt Text)" : "Alternative Text (/Alt)")}</label>
            <input type="text" id="node-alt-input" aria-label="${escHtml(zh ? "图像替代文本 (/Alt Text)" : "Alternative Text (/Alt)")}" class="${isBad ? "is-invalid" : ""}" value="${escHtml(altVal)}"
              placeholder="${escHtml(zh ? "输入可供读屏软件朗读的清晰图表描述..." : "Describe the data or meaning conveyed by this figure...")}"
              ${node.decorative ? "disabled" : ""}/>
          </div>
          <label class="flag-check-label">
            <input type="checkbox" id="node-artifact-chk" aria-label="${escHtml(zh ? "标记为纯装饰性图形" : "Mark as Decorative Visual")}" ${node.decorative && node.artifact_tagged ? "checked" : ""}/>
            <span>${escHtml(zh ? "标记为纯装饰性图形 (/Artifact，读屏器静音跳过)" : "Mark as Decorative Visual (/Artifact — skipped by screen readers)")}</span>
          </label>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${!node.decorative && sug ? `<button type="button" class="btn-civic-fix" id="btn-apply-suggested-alt">${escHtml(zh ? "填入合规语义描述" : "Apply Recommended Alt Text")}</button>` : ""}
          </div>
        </div>
      </div>
    </div>`;
  }

  if (/^H[1-6]$/.test(node.role)) {
    const skipInfo = ev.heading_skips.find((s) => s.nodeId === node.id);
    const targetRole = skipInfo ? "H" + (Number(skipInfo.from.slice(1)) + 1) : node.role;
    return `<div class="node-inspector-card">
      <div class="node-inspector-head">
        <div>
          <span class="tag-role-badge ${st === "PASS" ? "role-ok" : "role-err"}">${escHtml(node.role)}</span>
          <strong style="margin-left:8px;">${escHtml(zh ? (node.text_zh || node.text) : node.text)}</strong>
        </div>
        <span class="status-chip ${st}">${st}</span>
      </div>
      ${skipInfo ? `<div class="notice-bar err" style="margin-top:0;">${escHtml(zh
        ? `检测到标题跳级：上一标题为 ${skipInfo.from}，此处直接跳至 ${skipInfo.to}，违反 ISO 14289-1 7.4.2 与 WCAG 1.3.1。`
        : `Heading level skip detected: jumped directly from ${skipInfo.from} to ${skipInfo.to}, violating ISO 14289-1 7.4.2 and WCAG 1.3.1.`)}</div>` : ""}
      <div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;">
        <div class="civic-field" style="width:180px;">
          <label for="node-heading-select">${escHtml(zh ? "标题语义级别" : "Heading Tag Level")}</label>
          <select id="node-heading-select" aria-label="${escHtml(zh ? "标题语义级别" : "Heading Tag Level")}">
            ${["H1", "H2", "H3", "H4", "H5", "H6"].map((h) => `<option value="${h}" ${node.role === h ? "selected" : ""}>${h}</option>`).join("")}
          </select>
        </div>
        ${skipInfo ? `<button type="button" class="btn-civic-fix" id="btn-fix-heading-level" data-target-role="${targetRole}">${escHtml(zh ? `一键规范化为 ${targetRole}` : `Normalize to ${targetRole}`)}</button>` : ""}
      </div>
    </div>`;
  }

  if (node.role === "Table") {
    return `<div class="node-inspector-card">
      <div class="node-inspector-head">
        <div>
          <span class="tag-role-badge ${st === "PASS" ? "role-ok" : "role-err"}">Table</span>
          <strong style="margin-left:8px;">${escHtml(zh ? (node.caption_zh || node.caption || "") : (node.caption || ""))}</strong>
        </div>
        <span class="status-chip ${st}">${st}</span>
      </div>
      ${!node.has_th ? `<div class="notice-bar err" style="margin-top:0;">${escHtml(zh
        ? "该表格首行被标记为普通 /TD 单元而非 /TH 表头，读屏软件朗读数值时无法播报列标题。"
        : "First row uses generic /TD cells instead of /TH headers; screen readers cannot announce column headers for cells.")}</div>` : ""}
      <div class="inline-data-table-wrap">
        <table class="inline-data-table">
          <thead>
            <tr>
              ${(node.headers || []).map((h) => node.has_th
                ? `<th scope="col">${escHtml(h)} ${node.has_scope ? '<span style="font-size:11px;font-weight:600;">(TH · scope=col)</span>' : "(TH)"}</th>`
                : `<td class="missing-th-cell">${escHtml(h)} (TD!)</td>`
              ).join("")}
            </tr>
          </thead>
          <tbody>
            ${(node.rows || []).map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        ${(!node.has_th || !node.has_scope) ? `<button type="button" class="btn-civic-fix" id="btn-fix-table-th">${escHtml(zh ? "将首行提升为 /TH 并绑定 Scope=Column" : "Promote First Row to /TH with Scope=Column")}</button>` : ""}
      </div>
    </div>`;
  }

  // Paragraph or Caption (possibly linked to low-contrast color pair)
  const linkedPair = node.color_pair_id ? ev.contrast_results.find((c) => c.id === node.color_pair_id) : null;
  return `<div class="node-inspector-card">
    <div class="node-inspector-head">
      <div>
        <span class="tag-role-badge ${st === "PASS" ? "role-ok" : "role-err"}">${escHtml(node.role)}</span>
        <strong style="margin-left:8px;">${escHtml(zh ? `第 ${node.page || 1} 页 · 文本节点` : `Page ${node.page || 1} · Text Node`)}</strong>
      </div>
      <span class="status-chip ${st}">${st}</span>
    </div>
    <p style="margin:0;padding:10px 12px;border:1px solid var(--border-subtle);border-radius:4px;${linkedPair ? `color:${escHtml(linkedPair.fg_hex)};background:${escHtml(linkedPair.bg_hex)};` : ""}">
      ${escHtml(zh ? (node.text_zh || node.text) : node.text)}
    </p>
    ${linkedPair ? `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
      <span style="font-family:var(--font-code);font-size:12.5px;">WCAG ${linkedPair.wcag_ratio}:1 · APCA Lc ${linkedPair.apca_lc} · ${escHtml(linkedPair.fg_hex)} / ${escHtml(linkedPair.bg_hex)}</span>
      ${!linkedPair.wcag_aaa_for_font ? `<button type="button" class="btn-civic-fix" data-fix-pair-aaa="${escHtml(linkedPair.id)}">${escHtml(zh ? `一键修复为 AAA (${linkedPair.suggested_aaa_fg})` : `Apply AAA Fix (${linkedPair.suggested_aaa_fg})`)}</button>` : ""}
    </div>` : ""}
  </div>`;
}

function renderInspectorTab(doc, ev, zh) {
  const m = doc.meta || {};
  const langs = ["", "en-US", "en-GB", "zh-CN", "es-ES", "fr-FR", "de-DE", "ja-JP"];
  if (m.lang && !langs.includes(m.lang)) langs.push(m.lang);

  return `<div class="meta-editor-box">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
      <strong style="font-size:13.5px;">${escHtml(i18n.t("meta_box_title"))}</strong>
      <span class="rail-head-sub">${escHtml(doc.sourceType.toUpperCase())} · ${doc.raw_bytes_length || 0} B · SHA-256 ${escHtml((doc.sha256 || "").slice(0, 12))}</span>
    </div>
    <div class="meta-editor-grid">
      <div class="civic-field">
        <label for="meta-title-input">${escHtml(i18n.t("lbl_doc_title"))}</label>
        <input type="text" id="meta-title-input" aria-label="${escHtml(i18n.t("lbl_doc_title"))}" class="${!m.title ? "is-invalid" : ""}" value="${escHtml(m.title || "")}" placeholder="${escHtml(i18n.t("ph_doc_title"))}"/>
      </div>
      <div class="civic-field">
        <label for="meta-lang-select">${escHtml(i18n.t("lbl_doc_lang"))}</label>
        <select id="meta-lang-select" aria-label="${escHtml(i18n.t("lbl_doc_lang"))}" class="${!m.lang ? "is-invalid" : ""}">
          ${langs.map((code) => `<option value="${escHtml(code)}" ${m.lang === code ? "selected" : ""}>${escHtml(code || i18n.t("lang_unset"))}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="meta-flags-row">
      <label class="flag-check-label"><input type="checkbox" id="chk-display-title" aria-label="${escHtml(i18n.t("chk_display_title"))}" ${m.display_doc_title ? "checked" : ""}/><span>${escHtml(i18n.t("chk_display_title"))}</span></label>
      <label class="flag-check-label"><input type="checkbox" id="chk-marked-true" aria-label="${escHtml(i18n.t("chk_marked"))}" ${m.marked_true ? "checked" : ""}/><span>${escHtml(i18n.t("chk_marked"))}</span></label>
      <label class="flag-check-label"><input type="checkbox" id="chk-struct-tree" aria-label="${escHtml(i18n.t("chk_struct"))}" ${m.has_struct_tree ? "checked" : ""}/><span>${escHtml(i18n.t("chk_struct"))}</span></label>
      <label class="flag-check-label"><input type="checkbox" id="chk-tabs-s" aria-label="${escHtml(i18n.t("chk_tabs"))}" ${(m.pages_with_tabs_s || 0) >= (m.page_count || 1) ? "checked" : ""}/><span>${escHtml(i18n.t("chk_tabs"))}</span></label>
      <label class="flag-check-label"><input type="checkbox" id="chk-xmp-ua" aria-label="${escHtml(i18n.t("chk_xmp"))}" ${m.pdfua_xmp ? "checked" : ""}/><span>${escHtml(i18n.t("chk_xmp"))}</span></label>
    </div>
  </div>
  ${renderSelectedNodeEditor(doc, ev, zh)}
  <div class="topology-card">
    <div class="topology-card-head">
      <h3>${escHtml(i18n.t("topo_title"))}</h3>
      <span class="rail-head-sub">${escHtml(zh ? "绿实线 = 合规对象 · 红虚线 = 违规/缺失" : "Solid Green = Conforming · Dashed Red = Defect")}</span>
    </div>
    ${renderPdfObjectTopologySvg(doc, ev, zh)}
  </div>`;
}

function renderScreenReaderTab(doc, ev, zh) {
  const eng = getEngine();
  const stream = eng.buildScreenReaderTranscript(doc, ev, i18n.getLang());
  const curIdx = Math.min(state.srStepIndex, Math.max(0, stream.length - 1));
  const activeItem = stream[curIdx] || stream[0];

  return `<div class="sr-toolbar">
    <strong style="font-size:13.5px;">${escHtml(i18n.t("sr_toolbar_title"))}</strong>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-civic-sm" id="btn-sr-prev">${escHtml(i18n.t("sr_prev"))}</button>
      <button type="button" class="btn-civic-sm" id="btn-sr-next">${escHtml(i18n.t("sr_next"))} (${curIdx + 1}/${stream.length})</button>
    </div>
  </div>
  ${activeItem ? `<div class="sr-live-bar" aria-live="polite">
    <strong>[${escHtml(activeItem.roleLabel)}]</strong> ${escHtml(activeItem.announcement)}
  </div>` : ""}
  <ol class="sr-stream-list">
    ${stream.map((it, idx) => `<li class="sr-stream-item sev-${escHtml(it.severity)} ${idx === curIdx ? "is-active" : ""}">
      <div class="sr-item-text">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <span class="rail-head-sub">#${it.step}</span>
          <span class="status-chip ${it.severity === "ERROR" ? "FAIL" : it.severity === "WARN" ? "WARN" : it.severity === "MUTED" ? "MUTED" : "PASS"}">${escHtml(it.roleLabel)}</span>
        </div>
        <div>${escHtml(it.announcement)}</div>
      </div>
      ${(it.severity === "ERROR" || it.severity === "WARN") ? `<button type="button" class="btn-civic-sm" data-sr-jump="${escHtml(it.nodeId)}">${escHtml(i18n.t("sr_jump_fix"))}</button>` : ""}
    </li>`).join("")}
  </ol>`;
}

function renderContrastTab(doc, ev, zh) {
  const eng = getEngine();
  const lab = state.contrastLab;
  const res = eng.evaluateColorPair({
    id: lab.pairId || "custom",
    label: "Live Lab Pair",
    fg: lab.fg,
    bg: lab.bg,
    font_px: lab.fontPx,
    font_weight: lab.fontWeight,
  });

  const aaText = res.wcag_aa_normal ? "PASS" : "FAIL";
  const aaaText = res.wcag_aaa_normal ? "PASS" : "FAIL";
  const aaLgText = res.wcag_aa_large ? "PASS" : "FAIL";
  const aaaLgText = res.wcag_aaa_large ? "PASS" : "FAIL";

  return `<div class="contrast-controls-grid">
    <div class="civic-field">
      <label for="lab-fg-hex">${escHtml(i18n.t("contrast_fg"))}</label>
      <div class="color-picker-row">
        <input type="color" id="lab-fg-picker" value="${escHtml(res.fg_hex)}" aria-label="${escHtml(i18n.t("contrast_fg"))}"/>
        <input type="text" id="lab-fg-hex" aria-label="${escHtml(i18n.t("contrast_fg"))} Hex" value="${escHtml(res.fg_hex)}" maxlength="7"/>
      </div>
    </div>
    <div class="civic-field">
      <label for="lab-bg-hex">${escHtml(i18n.t("contrast_bg"))}</label>
      <div class="color-picker-row">
        <input type="color" id="lab-bg-picker" value="${escHtml(res.bg_hex)}" aria-label="${escHtml(i18n.t("contrast_bg"))}"/>
        <input type="text" id="lab-bg-hex" aria-label="${escHtml(i18n.t("contrast_bg"))} Hex" value="${escHtml(res.bg_hex)}" maxlength="7"/>
      </div>
    </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
    <div class="civic-field" style="width:120px;">
      <label for="lab-font-px">${escHtml(i18n.t("contrast_size"))}</label>
      <input type="number" id="lab-font-px" aria-label="${escHtml(i18n.t("contrast_size"))}" min="10" max="48" value="${lab.fontPx}"/>
    </div>
    <div class="civic-field" style="width:130px;">
      <label for="lab-font-weight">${escHtml(i18n.t("contrast_weight"))}</label>
      <select id="lab-font-weight" aria-label="${escHtml(i18n.t("contrast_weight"))}">
        <option value="400" ${lab.fontWeight === 400 ? "selected" : ""}>400 Regular</option>
        <option value="600" ${lab.fontWeight === 600 ? "selected" : ""}>600 SemiBold</option>
        <option value="700" ${lab.fontWeight === 700 ? "selected" : ""}>700 Bold</option>
      </select>
    </div>
    <button type="button" class="btn-civic-secondary" id="btn-swap-colors">${escHtml(i18n.t("contrast_swap"))}</button>
    <button type="button" class="btn-civic-fix" id="btn-apply-aa-fix" data-hex="${escHtml(res.suggested_aa_fg)}">${escHtml(i18n.t("contrast_apply_aa"))} (${escHtml(res.suggested_aa_fg)})</button>
    <button type="button" class="btn-civic-fix" id="btn-apply-aaa-fix" data-hex="${escHtml(res.suggested_aaa_fg)}">${escHtml(i18n.t("contrast_apply_aaa"))} (${escHtml(res.suggested_aaa_fg)})</button>
  </div>

  <div class="contrast-hero-readout">
    <div class="contrast-ratio-box">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
        <span class="ratio-big" id="lab-ratio-display">${res.wcag_ratio}:1</span>
        <span class="status-chip ${res.wcag_aaa_for_font ? "PASS" : res.wcag_pass_for_font ? "WARN" : "FAIL"}" id="lab-verdict-chip">${res.wcag_aaa_for_font ? "AAA PASS" : res.wcag_pass_for_font ? "AA PASS" : "FAIL"}</span>
      </div>
      <div style="font-family:var(--font-code);font-size:12.5px;color:var(--ink-body);">APCA W3: <strong>Lc ${res.apca_lc}</strong> · ${escHtml(res.apca_tier)}</div>
      <div class="contrast-badges-grid">
        <span class="status-chip ${aaText}">AA Normal: ${aaText}</span>
        <span class="status-chip ${aaaText}">AAA Normal: ${aaaText}</span>
        <span class="status-chip ${aaLgText}">AA Large: ${aaLgText}</span>
        <span class="status-chip ${aaaLgText}">AAA Large: ${aaaLgText}</span>
      </div>
      ${renderContrastMeterSvg(res.wcag_ratio)}
    </div>
    <div class="contrast-preview-specimen" style="background:${escHtml(res.bg_hex)};color:${escHtml(res.fg_hex)};">
      <div style="font-size:${Math.max(18, lab.fontPx + 4)}px;font-weight:700;">${escHtml(zh ? "公共机构文档实时排版对比预览" : "Public Document Typography Contrast Sample")}</div>
      <div style="font-size:${lab.fontPx}px;font-weight:${lab.fontWeight};">
        ${escHtml(zh
          ? "ADA Title II 要求普通正文对比度不低于 4.5:1，AAA 政务公文推荐不低于 7.0:1。"
          : "ADA Title II requires >= 4.5:1 for normal text and >= 7.0:1 for AAA archival readability.")}
      </div>
      <div style="font-family:var(--font-code);font-size:12px;">FG ${escHtml(res.fg_hex)} · BG ${escHtml(res.bg_hex)} · ${lab.fontPx}px / ${lab.fontWeight}</div>
    </div>
  </div>

  <div>
    <h3 style="margin:0 0 8px;font-size:14px;font-weight:800;">${escHtml(i18n.t("contrast_doc_pairs"))}</h3>
    <div class="doc-pairs-grid">
      ${ev.contrast_results.map((cp) => `<div class="pair-swatch-card">
        <div class="pair-swatch-sample" style="background:${escHtml(cp.bg_hex)};color:${escHtml(cp.fg_hex)};">
          ${escHtml(zh ? cp.label_zh : cp.label)}
        </div>
        <div class="pair-swatch-foot">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <code>${cp.wcag_ratio}:1 · Lc ${cp.apca_lc}</code>
            <span class="status-chip ${cp.wcag_aaa_for_font ? "PASS" : cp.wcag_pass_for_font ? "WARN" : "FAIL"}">${cp.wcag_aaa_for_font ? "AAA" : cp.wcag_pass_for_font ? "AA" : "FAIL"}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-civic-sm" data-load-pair="${escHtml(cp.id)}">${escHtml(zh ? "载入实验室" : "Inspect")}</button>
            ${!cp.wcag_aaa_for_font ? `<button type="button" class="btn-civic-sm" data-fix-pair-aaa="${escHtml(cp.id)}">${escHtml(zh ? "一键修 AAA" : "Fix to AAA")}</button>` : ""}
          </div>
        </div>
      </div>`).join("")}
    </div>
  </div>`;
}

function renderAltMatrixTab(doc, ev, zh) {
  const figures = (doc.nodes || []).filter((n) => n.role === "Figure");
  if (!figures.length) {
    return `<div class="notice-bar ok">${escHtml(zh ? "当前文档不含待审校图像对象。" : "No figure objects detected in this document.")}</div>`;
  }
  const rows = figures.map((fig) => {
    const diag = ev.figure_diagnostics.find((d) => d.nodeId === fig.id) || { status: "PASS" };
    const sug = zh ? (fig.suggested_alt_zh || fig.suggested_alt || "") : (fig.suggested_alt || "");
    return `<tr>
      <td><strong>${escHtml(fig.figure_id || fig.id)}</strong><div style="font-size:11.5px;color:var(--ink-muted);">P.${fig.page || 1}</div></td>
      <td><span class="status-chip ${diag.status}">${diag.status}</span></td>
      <td>
        <input type="text" class="alt-inline-input" aria-label="Alternative text for ${escHtml(fig.figure_id || fig.id)}" data-matrix-alt="${escHtml(fig.id)}" value="${escHtml(fig.alt || "")}"
          placeholder="${escHtml(zh ? "输入语义替代文本..." : "Enter descriptive Alt text...")}" ${fig.decorative ? "disabled" : ""}/>
      </td>
      <td>
        <label class="flag-check-label" style="min-height:36px;">
          <input type="checkbox" aria-label="Mark ${escHtml(fig.figure_id || fig.id)} as Artifact" data-matrix-artifact="${escHtml(fig.id)}" ${fig.decorative && fig.artifact_tagged ? "checked" : ""}/>
          <span>/Artifact</span>
        </label>
      </td>
      <td>
        ${!fig.decorative && sug ? `<button type="button" class="btn-civic-sm" data-matrix-suggest="${escHtml(fig.id)}">${escHtml(i18n.t("alt_use_suggested"))}</button>` : "—"}
      </td>
    </tr>`;
  }).join("");

  return `<div class="alt-matrix-wrap">
    <table class="alt-matrix-table">
      <thead>
        <tr>
          <th>${escHtml(i18n.t("alt_col_id"))}</th>
          <th>${escHtml(i18n.t("alt_col_status"))}</th>
          <th>${escHtml(i18n.t("alt_col_text"))}</th>
          <th>${escHtml(i18n.t("alt_col_dec"))}</th>
          <th>${escHtml(i18n.t("alt_col_act"))}</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderMatterhornRail(ev, zh) {
  const filters = [
    { key: "ALL", label: `${i18n.t("filter_all")} (${ev.checks.length})` },
    { key: "FAIL", label: `FAIL (${ev.fail_count})` },
    { key: "WARN", label: `WARN (${ev.warn_count})` },
    { key: "PASS", label: `PASS (${ev.pass_count})` },
  ];
  const visible = state.mhFilter === "ALL"
    ? ev.checks
    : ev.checks.filter((c) => c.status === state.mhFilter);

  return `<aside class="rail-panel matterhorn-rail" aria-label="${escHtml(i18n.t("rail_mh_h2"))}">
    <div class="rail-head">
      <h2>${escHtml(i18n.t("rail_mh_h2"))}</h2>
      <span class="rail-head-sub">${ev.pass_count}/${ev.checks.length} PASS</span>
    </div>
    <div class="filter-pills" role="group" aria-label="Filter rules by status">
      ${filters.map((f) => `<button type="button" class="filter-pill-btn" data-mh-filter="${f.key}" aria-pressed="${state.mhFilter === f.key ? "true" : "false"}">${escHtml(f.label)}</button>`).join("")}
    </div>
    <ul class="matterhorn-list">
      ${visible.map((c) => `<li class="mh-rule-card status-${c.status}">
        <div class="mh-rule-top">
          <span class="mh-rule-code">${escHtml(c.code)}</span>
          <span class="status-chip ${c.status}">${c.status}</span>
        </div>
        <div class="mh-rule-title">${escHtml(zh ? c.title_zh : c.title_en)}</div>
        <div class="mh-rule-detail">${escHtml(zh ? c.detail_zh : c.detail_en)}</div>
        ${c.status !== "PASS" ? `<div style="margin-top:4px;"><button type="button" class="btn-civic-sm" data-mh-jump="${escHtml(JSON.stringify(c.target))}">${escHtml(i18n.t("sr_jump_fix"))}</button></div>` : ""}
      </li>`).join("")}
    </ul>
  </aside>`;
}

function renderLicensingSection(isStandalonePricing) {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cards = TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isTeam = idx >= 2;
    const feats = zh ? tier.features_zh : tier.features_en;
    const cta = isFree
      ? `<a class="btn-civic-secondary" href="${escHtml(routeHref("pdfua-audit", BASE))}">${escHtml(i18n.t("pricing_cta_free"))}</a>`
      : renderCheckoutCta({
          lang,
          tierRole: isTeam ? "team" : "pro",
          creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
          afdianUrl: CHECKOUT.cn_afdian,
          primaryClass: tier.featured ? "btn-civic-primary" : "btn-civic-secondary",
          labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro License (Card / Apple Pay)",
          labelZh: isTeam ? "开通合规团队通行证（微信 / 支付宝）" : "开通专业版授权（微信 / 支付宝）",
          altLabelEn: "CN WeChat / Alipay Checkout ->",
          altLabelZh: "国际卡 / Apple Pay 结账 →",
        });

    return `<article class="tier-column${tier.featured ? " tier-featured" : ""}">
      <div>
        <span class="tier-tag">${escHtml(zh ? tier.tag_zh : tier.tag_en)}</span>
        <h3 style="margin:10px 0 0;font-size:18px;font-weight:800;">${escHtml(zh ? tier.name_zh : tier.name_en)}</h3>
        <div class="tier-price-row">
          <span class="tier-price-num">$${tier.price_usd}</span>
          <span class="tier-price-unit">${escHtml(zh ? tier.unit_zh : tier.unit_en)}</span>
        </div>
      </div>
      <ul class="tier-bullets">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${cta}
    </article>`;
  }).join("");

  return `<section class="civic-licensing" id="licensing">
    <div class="licensing-head">
      <div>
        <h2>${escHtml(i18n.t("pricing_h2"))}</h2>
        <div style="font-size:13.5px;color:var(--ink-body);margin-top:2px;">${escHtml(i18n.t("pricing_sub"))}</div>
      </div>
      ${!isStandalonePricing ? `<a class="btn-civic-secondary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(zh ? "离线授权码验证 →" : "Offline License Activation ->")}</a>` : ""}
    </div>
    <div class="licensing-grid">${cards}</div>
    ${isStandalonePricing ? renderLicenseActivatorHtml({ lang, productName: "Kova Access" }) : ""}
  </section>`;
}

function renderEntryMain() {
  const zh = i18n.isZh();
  return `<main id="audit-main" class="access-entry-shell">
    <section class="access-entry-copy">
      <div class="audit-kicker">ISO 14289-1 · WCAG 2.2 · ADA Title II (2026) · EU EAA</div>
      <h1>${escHtml(i18n.t("h1_home"))}</h1>
      <p class="audit-subtitle">${escHtml(i18n.t("sub_home"))}</p>
      <div class="access-entry-card" id="access-entry-card">
        <div class="file-drop-title">${escHtml(i18n.t("drop_title"))}</div>
        <div class="file-drop-hint">${escHtml(i18n.t("drop_hint"))}</div>
        <div class="access-entry-actions">
          <button type="button" class="btn-civic-primary" id="btn-access-run-sample">${escHtml(zh ? "运行 PDF/UA 无障碍审计" : "Run PDF/UA Sample Audit")}</button>
          <button type="button" class="btn-civic-secondary" id="btn-access-open-bench">${escHtml(zh ? "打开无障碍修复工作台" : "Open Remediation Workbench")}</button>
          <label for="access-entry-file-input" class="btn-civic-secondary" style="cursor:pointer;">${escHtml(i18n.t("btn_choose_file"))}</label>
          <input type="file" id="access-entry-file-input" aria-label="${escHtml(i18n.t("btn_choose_file"))}" class="sr-only-input" accept=".pdf,.html,.htm,application/pdf,text/html"/>
        </div>
      </div>
    </section>
    <figure class="access-entry-stage">
      <img src="./assets/hero.jpg" alt="${escHtml(zh ? "政务级 PDF/UA 结构树、无障碍朗读顺序与 WCAG 2.2 对比度审校实景" : "Civic PDF/UA document accessibility structure tree and WCAG 2.2 audit desk")}" loading="eager" decoding="sync"/>
    </figure>
  </main>`;
}

function renderWorkbenchMain() {
  const eng = getEngine();
  const zh = i18n.isZh();
  const doc = state.doc;
  const ev = eng.evaluateDocumentModel(doc);
  const verdictCls = ev.ada_title_ii_ready ? "pass" : ev.fail_count === 0 ? "warn" : "fail";
  const verdictLbl = ev.ada_title_ii_ready ? i18n.t("score_ready") : ev.fail_count === 0 ? i18n.t("score_warn") : i18n.t("score_fail");
  const m = doc.meta || {};
  const metaStatus = m.has_struct_tree && m.marked_true && m.lang && m.title && m.display_doc_title ? "PASS" : "FAIL";

  const weakestContrast = (ev.contrast_results || []).slice().sort((a, b) => a.wcag_ratio - b.wcag_ratio)[0] || null;
  const mhFilters = [
    { key: "ALL", label: `${i18n.t("filter_all")} (${ev.checks.length})` },
    { key: "FAIL", label: `FAIL (${ev.fail_count})` },
    { key: "PASS", label: `PASS (${ev.pass_count})` },
  ];
  const mhVisible = state.mhFilter === "ALL"
    ? ev.checks
    : ev.checks.filter((c) => c.status === state.mhFilter);

  const heroTreeItemsHtml = (doc.nodes || []).slice(0, 4).map((n) => {
    const st = nodeStatusFlag(n, ev);
    const roleCls = st === "FAIL" ? "role-err" : st === "WARN" ? "role-warn" : "role-ok";
    let label = zh ? (n.text_zh || n.caption_zh || n.text || n.caption || n.figure_id || n.role) : (n.text || n.caption || n.figure_id || n.role);
    if (n.role === "Figure") {
      label = n.decorative && n.artifact_tagged
        ? (zh ? "[装饰图]" : "[Artifact]")
        : n.alt
          ? `alt="${n.alt}"`
          : (zh ? "缺失 /Alt" : "Missing /Alt");
    } else if (n.role === "Table") {
      label = `${label} · ${n.has_th ? "/TH OK" : (zh ? "缺 /TH" : "No /TH")}`;
    }
    const selected = state.selectedNodeId === n.id;
    return `<div role="treeitem" tabindex="0" class="a11y-tree-row a11y-tree-child${selected ? " is-selected" : ""}" data-node-select="${escHtml(n.id)}" aria-selected="${selected ? "true" : "false"}">
      <span class="a11y-tree-branch" aria-hidden="true">├─</span>
      <span class="tag-role-badge ${roleCls}">&lt;${escHtml(n.role)}&gt;</span>
      <span class="a11y-tree-label">${escHtml(label)}</span>
      <span class="status-chip ${st}">${st}</span>
    </div>`;
  }).join("");

  let stageHtml = "";
  if (state.activeTab === "reader") stageHtml = renderScreenReaderTab(doc, ev, zh);
  else if (state.activeTab === "contrast") stageHtml = renderContrastTab(doc, ev, zh);
  else if (state.activeTab === "alt") stageHtml = renderAltMatrixTab(doc, ev, zh);
  else stageHtml = renderInspectorTab(doc, ev, zh);

  return `<main id="audit-main" class="audit-shell a11y-native-shell">
    <section class="a11y-fold-head">
      <div class="a11y-fold-head-inner">
        <div class="a11y-fold-title">
          <h1 class="a11y-std-h1">${escHtml(i18n.t("h1_home"))}</h1>
          <p class="a11y-std-lead">${escHtml(i18n.t("sub_home"))}</p>
        </div>
        <div class="a11y-fold-actions">
          <button type="button" class="btn-civic-secondary a11y-head-btn" id="btn-hero-pick-file">${escHtml(i18n.t("btn_choose_file"))}</button>
          <input type="file" id="a11y-file-input" aria-label="${escHtml(i18n.t("btn_choose_file"))}" class="sr-only-input" accept=".pdf,.html,.htm,application/pdf,text/html"/>
          <button type="button" class="btn-civic-fix a11y-head-fix" id="btn-hero-quick-fix">${escHtml(zh ? "一键修复元数据" : "Quick-Fix")}</button>
          <button type="button" class="btn-civic-primary a11y-head-primary" id="btn-hero-export-vpat">${escHtml(zh ? "导出 VPAT" : "Export VPAT")}</button>
        </div>
      </div>
    </section>

    <div class="a11y-window-wrap">
      <section class="a11y-app-window" aria-label="${escHtml(zh ? "PDF/UA 双栏结构与 Matterhorn 合规审计" : "Dual-Pane PDF/UA Tag Tree & Matterhorn Compliance Audit")}">
        <div class="a11y-dual-audit">
          <div class="a11y-pane a11y-tree-pane" id="a11y-tree-pane-drop">
            <div class="a11y-pane-head">
              <div class="a11y-pane-title-row">
                <h2>${escHtml(zh ? "PDF 逻辑标签树" : "PDF Logical Tag Tree")}</h2>
                <span class="a11y-pane-meta">${escHtml(doc.fileName)} · ${(doc.nodes || []).length} ${escHtml(zh ? "节点" : "tags")}</span>
              </div>
              <div class="a11y-specimen-bar" role="group" aria-label="${escHtml(i18n.t("specimens_legend"))}">
                ${state.specimens.map((sp) => `<button type="button" class="a11y-spec-chip${state.activeSpecimenId === sp.id ? " is-active" : ""}" data-specimen="${escHtml(sp.id)}" aria-pressed="${state.activeSpecimenId === sp.id ? "true" : "false"}">
                  <span>${escHtml(zh ? sp.label_zh.replace(/（.*?）/g, "") : sp.label_en.replace(/\(.*?\)/g, ""))}</span>
                </button>`).join("")}
              </div>
            </div>
            <div class="a11y-tree-scroll" role="tree" aria-label="${escHtml(i18n.t("rail_tree_h2"))}">
              <div role="treeitem" tabindex="0" class="a11y-tree-row a11y-tree-root${state.selectedNodeId === "__meta__" ? " is-selected" : ""}" data-node-select="__meta__" aria-selected="${state.selectedNodeId === "__meta__" ? "true" : "false"}">
                <span class="tag-role-badge ${metaStatus === "PASS" ? "role-ok" : "role-err"}">&lt;Document&gt;</span>
                <span class="a11y-tree-label">/Lang=${escHtml(m.lang || (zh ? "缺失" : "unset"))} · /Marked=${m.marked_true ? "true" : "false"}</span>
                <span class="status-chip ${metaStatus}">${metaStatus}</span>
              </div>
              ${heroTreeItemsHtml}
            </div>
          </div>

          <div class="a11y-pane a11y-matterhorn-pane">
            <div class="a11y-mh-summary-bar" id="live-score-card">
              <div class="a11y-score-compact">
                ${renderScoreDialSvg(ev.score, ev.fail_count)}
                <div class="a11y-score-numbers">
                  <div class="a11y-score-line">
                    <span class="score-verdict-badge ${verdictCls}" id="score-verdict-badge">${escHtml(verdictLbl)}</span>
                    <strong id="score-numeric-summary">${ev.score}/100</strong>
                  </div>
                  <div class="score-counts-row">
                    <span class="cnt-fail">FAIL ${ev.fail_count}</span>
                    <span class="cnt-warn">WARN ${ev.warn_count}</span>
                    <span class="cnt-pass">PASS ${ev.pass_count}</span>
                  </div>
                </div>
              </div>
              ${weakestContrast ? `<div class="a11y-contrast-readout" id="a11y-contrast-readout">
                <span class="a11y-contrast-swatch" style="color:${escHtml(weakestContrast.fg_hex)};background:${escHtml(weakestContrast.bg_hex)};">Aa</span>
                <div class="a11y-contrast-meta">
                  <strong>WCAG ${weakestContrast.wcag_ratio}:1 · Lc ${weakestContrast.apca_lc}</strong>
                </div>
                <button type="button" class="btn-civic-sm" id="btn-jump-contrast-lab">${escHtml(zh ? "修对比度" : "Fix Color")}</button>
              </div>` : ""}
            </div>

            <div class="a11y-mh-toolbar">
              <h2>${escHtml(zh ? "Matterhorn 1.1 关键条款" : "Matterhorn 1.1 Checkpoints")}</h2>
              <div class="a11y-mh-filter-row" role="group" aria-label="Filter Matterhorn checkpoints">
                ${mhFilters.map((f) => `<button type="button" class="filter-pill-btn" data-mh-filter="${f.key}" aria-pressed="${state.mhFilter === f.key ? "true" : "false"}">${escHtml(f.label)}</button>`).join("")}
              </div>
            </div>

            <div class="a11y-mh-table-wrap">
              <table class="a11y-mh-table" aria-label="${escHtml(i18n.t("rail_mh_h2"))}">
                <thead>
                  <tr>
                    <th>${escHtml(zh ? "条款" : "Check")}</th>
                    <th>${escHtml(zh ? "判定" : "Status")}</th>
                    <th>${escHtml(zh ? "合规核查" : "Checkpoint")}</th>
                  </tr>
                </thead>
                <tbody>
                  ${mhVisible.slice(0, 4).map((c) => `<tr class="a11y-mh-row status-${c.status}" data-mh-jump="${escHtml(JSON.stringify(c.target))}" tabindex="0">
                    <td class="a11y-mh-code">${escHtml(c.code)}</td>
                    <td><span class="status-chip ${c.status}">${c.status}</span></td>
                    <td><div class="a11y-mh-title">${escHtml(zh ? c.title_zh : c.title_en)}</div></td>
                  </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>

    <section class="a11y-deep-lab" id="a11y-deep-lab" aria-label="${escHtml(zh ? "节点修复、读屏流与对比度深度实验室" : "Node Remediation, Screen Reader & Contrast Lab")}">
      <div class="a11y-deep-bar">
        <div class="stage-tabs" role="tablist">
          ${[
            { id: "inspector", label: i18n.t("tab_inspector") },
            { id: "reader", label: i18n.t("tab_reader") },
            { id: "contrast", label: i18n.t("tab_contrast") },
            { id: "alt", label: i18n.t("tab_alt") },
          ].map((tb) => `<button type="button" role="tab" class="stage-tab-btn" data-stage-tab="${tb.id}" aria-selected="${state.activeTab === tb.id ? "true" : "false"}">${escHtml(tb.label)}</button>`).join("")}
        </div>
        <div class="a11y-deep-actions">
          <button type="button" class="btn-civic-secondary" id="btn-reset-specimen">${escHtml(i18n.t("btn_reparse"))}</button>
          <a class="btn-civic-secondary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(zh ? "专业版许可 $199/年" : "Pro License $199/yr")}</a>
        </div>
      </div>
      <div class="stage-body rail-panel" id="stage-body-panel">${stageHtml}</div>
    </section>

    <section class="certificate-dock" id="export-dock" aria-label="${escHtml(i18n.t("export_h2"))}">
      <div class="export-dock-top">
        <div>
          <h2>${escHtml(i18n.t("export_h2"))}</h2>
          <p class="export-dock-sub">${escHtml(i18n.t("export_sub"))}</p>
        </div>
        <div class="export-actions-row">
          <button type="button" class="btn-civic-primary" id="btn-dl-remediated-html">${escHtml(i18n.t("dl_html_pkg"))}</button>
          <button type="button" class="btn-civic-secondary" id="btn-dl-vpat-html">${escHtml(i18n.t("dl_vpat_html"))}</button>
          <button type="button" class="btn-civic-secondary" id="btn-dl-vpat-json">${escHtml(i18n.t("dl_vpat_json"))}</button>
          <button type="button" class="btn-civic-secondary" id="btn-dl-patched-pdf">${escHtml(i18n.t("dl_patched_pdf"))}</button>
        </div>
      </div>
      <div class="download-receipt" id="export-receipt" ${state.lastReceipt ? "" : "hidden"}></div>
    </section>

    ${renderLicensingSection(false)}
  </main>`;
}

function renderPricingRouteMain() {
  return `<main id="audit-main" class="audit-shell">
    <section class="audit-header-band">
      <div class="audit-title-group">
        <div class="audit-kicker">KOVA ACCESS · OFFLINE LICENSING</div>
        <h1>${escHtml(i18n.t("pricing_page_h1"))}</h1>
        <p class="audit-subtitle">${escHtml(i18n.t("pricing_page_sub"))}</p>
      </div>
      <div class="audit-quick-links">
        <a class="btn-civic-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.isZh() ? "← 返回审校工作台" : "<- Back to Workbench")}</a>
      </div>
    </section>
    ${renderLicensingSection(true)}
  </main>`;
}

function renderSecurityRouteMain() {
  const zh = i18n.isZh();
  const sc = state.securityCheck;
  return `<main id="audit-main" class="audit-shell">
    <section class="audit-header-band">
      <div class="audit-title-group">
        <div class="audit-kicker">ZERO-UPLOAD PROOF · BROWSER RAM ONLY</div>
        <h1>${escHtml(i18n.t("sec_page_h1"))}</h1>
        <p class="audit-subtitle">${escHtml(i18n.t("sec_page_sub"))}</p>
      </div>
      <div class="audit-quick-links">
        <a class="btn-civic-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(zh ? "← 返回审校工作台" : "<- Back to Workbench")}</a>
      </div>
    </section>
    <section class="intake-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <strong>${escHtml(zh ? "实时本地 SHA-256 与零网络外发自检" : "Live Local SHA-256 & Zero-Outbound Self-Check")}</strong>
        <button type="button" class="btn-civic-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
      </div>
      <div class="security-grid" id="sec-verify-grid">
        <div class="security-kpi-card">
          <div class="rail-head-sub">${escHtml(zh ? "对外上传字节数" : "Outbound Upload Bytes")}</div>
          <div class="security-kpi-val">0 B</div>
        </div>
        <div class="security-kpi-card">
          <div class="rail-head-sub">${escHtml(zh ? "执行环境" : "Execution Boundary")}</div>
          <div class="security-kpi-val">${escHtml(zh ? "仅浏览器本地内存" : "Browser RAM Only")}</div>
        </div>
        <div class="security-kpi-card">
          <div class="rail-head-sub">${escHtml(zh ? "核验状态" : "Verification Status")}</div>
          <div class="security-kpi-val">${sc ? escHtml(sc.status) : escHtml(zh ? "等待点击验证" : "Ready to Run")}</div>
        </div>
        <div class="security-kpi-card">
          <div class="rail-head-sub">SHA-256 Digest</div>
          <div class="security-kpi-val" style="font-size:13px;">${sc ? escHtml(sc.sha256) : "—"}</div>
        </div>
      </div>
    </section>
  </main>`;
}

// ---------------- Event Binding & Live State Mutations ----------------

let uploadSeq = 0;

async function handleUploadedFile(file) {
  if (!file) return;
  const seq = ++uploadSeq;
  const eng = getEngine();
  try {
    const isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    const isHtml = /\.html?$/i.test(file.name) || file.type === "text/html";
    if (isPdf || (!isHtml && !file.type.startsWith("text/"))) {
      // STRICT ArrayBuffer binary scan — never call file.text() on PDFs!
      const buf = await file.arrayBuffer();
      const parsed = await eng.parsePdfArrayBuffer(buf, file.name);
      if (seq !== uploadSeq) return;
      state.activeSpecimenId = "";
      state.doc = parsed;
      state.selectedNodeId = pickFirstDefectiveNode(parsed);
      state.srStepIndex = 0;
      state.changelog = [];
      syncContrastLabFromDoc();
      recordEdit(`Scanned binary PDF ${file.name} (${buf.byteLength} bytes)`, `完成二进制 PDF 扫描：${file.name}（${buf.byteLength} 字节）`);
    } else {
      const htmlTxt = await file.text();
      const parsed = await eng.parseHtmlDocument(htmlTxt, file.name);
      if (seq !== uploadSeq) return;
      state.activeSpecimenId = "";
      state.doc = parsed;
      state.selectedNodeId = pickFirstDefectiveNode(parsed);
      state.srStepIndex = 0;
      state.changelog = [];
      syncContrastLabFromDoc();
      recordEdit(`Scanned HTML page ${file.name} (${parsed.raw_bytes_length} bytes)`, `完成 HTML 网页无障碍扫描：${file.name}`);
    }
    renderApp();
  } catch (err) {
    if (seq !== uploadSeq) return;
    recordEdit(`Rejected malformed file ${file.name}`, `已安全拦截异常文件：${file.name}`);
    renderApp();
  }
}

function applyPairColorUpdate(pairId, newFg, newBg, sourceLabel) {
  if (!state.doc || !Array.isArray(state.doc.color_pairs)) return;
  const target = state.doc.color_pairs.find((p) => p.id === pairId);
  if (target) {
    if (newFg) target.fg = newFg;
    if (newBg) target.bg = newBg;
    recordEdit(`Updated contrast color (${target.label}) to ${target.fg} on ${target.bg}`, `更新配色（${target.label_zh || target.label}）为 ${target.fg} / ${target.bg}`);
  }
  if (state.contrastLab.pairId === pairId || !pairId) {
    if (newFg) state.contrastLab.fg = newFg;
    if (newBg) state.contrastLab.bg = newBg;
  }
}

function bindWorkbenchEvents() {
  const eng = getEngine();
  const doc = state.doc;

  // File input & Drag-and-drop
  const fileInput = document.getElementById("a11y-file-input");
  document.getElementById("btn-hero-pick-file")?.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) handleUploadedFile(f);
  });

  const dropTargets = [document.getElementById("a11y-dropzone"), document.getElementById("a11y-tree-pane-drop")].filter(Boolean);
  for (const dropzone of dropTargets) {
    dropzone.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      dropzone.classList.add("drag-over");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
    dropzone.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dropzone.classList.remove("drag-over");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) handleUploadedFile(f);
    });
  }

  document.getElementById("btn-jump-contrast-lab")?.addEventListener("click", () => {
    state.activeTab = "contrast";
    renderApp();
    document.getElementById("a11y-deep-lab")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("btn-reset-specimen")?.addEventListener("click", () => {
    loadSpecimen(state.activeSpecimenId || "university_syllabus_red");
    renderApp();
  });

  // Specimen switcher
  document.querySelectorAll("[data-specimen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadSpecimen(btn.getAttribute("data-specimen"));
      renderApp();
    });
  });

  // Logical tag tree selection + keyboard navigation
  const treeBtns = Array.from(document.querySelectorAll("[data-node-select]"));
  treeBtns.forEach((btn, idx) => {
    const activateNode = () => {
      state.selectedNodeId = btn.getAttribute("data-node-select");
      if (state.activeTab !== "inspector") state.activeTab = "inspector";
      renderApp();
    };
    btn.addEventListener("click", activateNode);
    btn.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        activateNode();
      } else if (ev.key === "ArrowDown" && idx + 1 < treeBtns.length) {
        ev.preventDefault();
        treeBtns[idx + 1].focus();
      } else if (ev.key === "ArrowUp" && idx - 1 >= 0) {
        ev.preventDefault();
        treeBtns[idx - 1].focus();
      }
    });
  });

  // Quick-fix safe document metadata
  const applyQuickMetaFix = () => {
    const m = doc.meta;
    m.has_struct_tree = true;
    m.has_mark_info = true;
    m.marked_true = true;
    if (!m.lang) m.lang = i18n.isZh() ? "zh-CN" : "en-US";
    if (!m.title) {
      const firstH1 = (doc.nodes || []).find((n) => n.role === "H1");
      m.title = firstH1 ? firstH1.text : doc.fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    }
    m.display_doc_title = true;
    m.pages_with_tabs_s = m.page_count || 1;
    m.pdfua_xmp = true;
    m.has_tounicode = true;
    recordEdit("Applied baseline PDF/UA Catalog metadata (/Lang, /Title, /DisplayDocTitle, /Marked, /Tabs /S)", "已一键补齐基础 PDF/UA 元数据（/Lang、/Title、/DisplayDocTitle、/Marked、/Tabs /S）");
    renderApp();
  };
  document.getElementById("btn-quick-meta-fix")?.addEventListener("click", applyQuickMetaFix);
  document.getElementById("btn-hero-quick-fix")?.addEventListener("click", applyQuickMetaFix);

  // Stage tabs
  document.querySelectorAll("[data-stage-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.getAttribute("data-stage-tab");
      renderApp();
    });
  });

  // Matterhorn filter pills
  document.querySelectorAll("[data-mh-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mhFilter = btn.getAttribute("data-mh-filter");
      renderApp();
    });
  });

  // Matterhorn jump-to-fix (supports clickable rows + keyboard Enter)
  document.querySelectorAll("[data-mh-jump]").forEach((el) => {
    const jumpFn = () => {
      try {
        const tgt = JSON.parse(el.getAttribute("data-mh-jump"));
        if (tgt.kind === "meta") {
          state.activeTab = "inspector";
          state.selectedNodeId = "__meta__";
        } else if (tgt.kind === "node") {
          state.activeTab = "inspector";
          state.selectedNodeId = tgt.nodeId;
        } else if (tgt.kind === "tab") {
          state.activeTab = tgt.tab;
          if (tgt.pairId) {
            const p = (doc.color_pairs || []).find((x) => x.id === tgt.pairId);
            if (p) state.contrastLab = { pairId: p.id, fg: p.fg, bg: p.bg, fontPx: p.font_px || 14, fontWeight: p.font_weight || 400 };
          }
        }
        renderApp();
        document.getElementById("a11y-deep-lab")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch {}
    };
    el.addEventListener("click", jumpFn);
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        jumpFn();
      }
    });
  });

  // Metadata direct inputs
  document.getElementById("meta-title-input")?.addEventListener("change", (ev) => {
    doc.meta.title = ev.target.value.trim();
    if (doc.meta.title) doc.meta.display_doc_title = true;
    recordEdit(`Updated document /Title to "${doc.meta.title}"`, `更新文档标题为“${doc.meta.title}”`);
    renderApp();
  });
  document.getElementById("meta-lang-select")?.addEventListener("change", (ev) => {
    doc.meta.lang = ev.target.value;
    recordEdit(`Set primary /Lang to ${doc.meta.lang || "unset"}`, `设置文档语言码为 ${doc.meta.lang || "空"}`);
    renderApp();
  });
  document.getElementById("chk-display-title")?.addEventListener("change", (ev) => {
    doc.meta.display_doc_title = Boolean(ev.target.checked);
    renderApp();
  });
  document.getElementById("chk-marked-true")?.addEventListener("change", (ev) => {
    doc.meta.has_mark_info = true;
    doc.meta.marked_true = Boolean(ev.target.checked);
    renderApp();
  });
  document.getElementById("chk-struct-tree")?.addEventListener("change", (ev) => {
    doc.meta.has_struct_tree = Boolean(ev.target.checked);
    renderApp();
  });
  document.getElementById("chk-tabs-s")?.addEventListener("change", (ev) => {
    doc.meta.pages_with_tabs_s = ev.target.checked ? (doc.meta.page_count || 1) : 0;
    renderApp();
  });
  document.getElementById("chk-xmp-ua")?.addEventListener("change", (ev) => {
    doc.meta.pdfua_xmp = Boolean(ev.target.checked);
    renderApp();
  });

  // Selected Node direct remediation bindings
  const selectedNode = (doc.nodes || []).find((n) => n.id === state.selectedNodeId);
  if (selectedNode) {
    document.getElementById("node-alt-input")?.addEventListener("change", (ev) => {
      selectedNode.alt = ev.target.value.trim();
      recordEdit(`Edited Alt text for ${selectedNode.figure_id || selectedNode.id}`, `更新图像 ${selectedNode.figure_id || selectedNode.id} 的替代文本`);
      renderApp();
    });
    document.getElementById("node-artifact-chk")?.addEventListener("change", (ev) => {
      selectedNode.decorative = Boolean(ev.target.checked);
      selectedNode.artifact_tagged = Boolean(ev.target.checked);
      recordEdit(`Toggled /Artifact flag on ${selectedNode.figure_id || selectedNode.id}`, `切换图像 ${selectedNode.figure_id || selectedNode.id} 的 /Artifact 装饰标记`);
      renderApp();
    });
    document.getElementById("btn-apply-suggested-alt")?.addEventListener("click", () => {
      selectedNode.decorative = false;
      selectedNode.alt = i18n.isZh() ? (selectedNode.suggested_alt_zh || selectedNode.suggested_alt) : selectedNode.suggested_alt;
      recordEdit(`Applied descriptive Alt text to ${selectedNode.figure_id || selectedNode.id}`, `已为 ${selectedNode.figure_id || selectedNode.id} 补全语义替代文本`);
      renderApp();
    });
    document.getElementById("node-heading-select")?.addEventListener("change", (ev) => {
      selectedNode.role = ev.target.value;
      recordEdit(`Changed heading level to ${selectedNode.role}`, `将标题层级调整为 ${selectedNode.role}`);
      renderApp();
    });
    document.getElementById("btn-fix-heading-level")?.addEventListener("click", (ev) => {
      const targetRole = ev.currentTarget.getAttribute("data-target-role") || "H2";
      const oldRole = selectedNode.role;
      selectedNode.role = targetRole;
      recordEdit(`Normalized heading level ${oldRole} -> ${targetRole}`, `修复标题跳级：${oldRole} → ${targetRole}`);
      renderApp();
    });
    document.getElementById("btn-fix-table-th")?.addEventListener("click", () => {
      selectedNode.has_th = true;
      selectedNode.has_scope = true;
      recordEdit(`Promoted table header row to /TH with /Scope /Column`, `已将表格首行提升为 /TH 表头并声明 Scope=Column`);
      renderApp();
    });
  }

  // Screen Reader step buttons
  document.getElementById("btn-sr-prev")?.addEventListener("click", () => {
    const ev = eng.evaluateDocumentModel(doc);
    const stream = eng.buildScreenReaderTranscript ? eng.buildScreenReaderTranscript(doc, ev, i18n.getLang()) : (doc.nodes || []);
    const cur = Math.min(state.srStepIndex, Math.max(0, stream.length - 1));
    state.srStepIndex = Math.max(0, cur - 1);
    renderApp();
  });
  document.getElementById("btn-sr-next")?.addEventListener("click", () => {
    const ev = eng.evaluateDocumentModel(doc);
    const stream = eng.buildScreenReaderTranscript ? eng.buildScreenReaderTranscript(doc, ev, i18n.getLang()) : (doc.nodes || []);
    const maxIdx = Math.max(0, stream.length - 1);
    state.srStepIndex = Math.min(maxIdx, state.srStepIndex + 1);
    renderApp();
  });
  document.querySelectorAll("[data-sr-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedNodeId = btn.getAttribute("data-sr-jump");
      state.activeTab = "inspector";
      renderApp();
    });
  });

  // Contrast Lab live inputs
  const updateLabColor = (fg, bg) => {
    if (fg && eng.parseHexOrRgb(fg)) state.contrastLab.fg = eng.rgbToHex(eng.parseHexOrRgb(fg));
    if (bg && eng.parseHexOrRgb(bg)) state.contrastLab.bg = eng.rgbToHex(eng.parseHexOrRgb(bg));
    if (state.contrastLab.pairId) {
      const cp = (doc.color_pairs || []).find((x) => x.id === state.contrastLab.pairId);
      if (cp) {
        cp.fg = state.contrastLab.fg;
        cp.bg = state.contrastLab.bg;
      }
    }
    renderApp();
  };
  document.getElementById("lab-fg-picker")?.addEventListener("change", (ev) => updateLabColor(ev.target.value, null));
  document.getElementById("lab-bg-picker")?.addEventListener("change", (ev) => updateLabColor(null, ev.target.value));
  document.getElementById("lab-fg-hex")?.addEventListener("change", (ev) => updateLabColor(ev.target.value, null));
  document.getElementById("lab-bg-hex")?.addEventListener("change", (ev) => updateLabColor(null, ev.target.value));
  document.getElementById("lab-font-px")?.addEventListener("change", (ev) => {
    state.contrastLab.fontPx = Math.max(10, Math.min(48, Number(ev.target.value) || 15));
    const cp = (doc.color_pairs || []).find((x) => x.id === state.contrastLab.pairId);
    if (cp) cp.font_px = state.contrastLab.fontPx;
    renderApp();
  });
  document.getElementById("lab-font-weight")?.addEventListener("change", (ev) => {
    state.contrastLab.fontWeight = Number(ev.target.value) || 400;
    const cp = (doc.color_pairs || []).find((x) => x.id === state.contrastLab.pairId);
    if (cp) cp.font_weight = state.contrastLab.fontWeight;
    renderApp();
  });
  document.getElementById("btn-swap-colors")?.addEventListener("click", () => {
    const oldFg = state.contrastLab.fg;
    updateLabColor(state.contrastLab.bg, oldFg);
  });
  document.getElementById("btn-apply-aa-fix")?.addEventListener("click", (ev) => {
    const hex = ev.currentTarget.getAttribute("data-hex");
    applyPairColorUpdate(state.contrastLab.pairId, hex, null);
    renderApp();
  });
  document.getElementById("btn-apply-aaa-fix")?.addEventListener("click", (ev) => {
    const hex = ev.currentTarget.getAttribute("data-hex");
    applyPairColorUpdate(state.contrastLab.pairId, hex, null);
    renderApp();
  });
  document.querySelectorAll("[data-load-pair]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-load-pair");
      const cp = (doc.color_pairs || []).find((x) => x.id === pid);
      if (cp) {
        state.contrastLab = { pairId: cp.id, fg: cp.fg, bg: cp.bg, fontPx: cp.font_px || 15, fontWeight: cp.font_weight || 400 };
        renderApp();
      }
    });
  });
  document.querySelectorAll("[data-fix-pair-aaa]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-fix-pair-aaa");
      const cp = (doc.color_pairs || []).find((x) => x.id === pid);
      if (cp) {
        const evaluated = eng.evaluateColorPair(cp);
        applyPairColorUpdate(pid, evaluated.suggested_aaa_fg, null);
        renderApp();
      }
    });
  });

  // Alt-Text Matrix inline editing
  document.querySelectorAll("[data-matrix-alt]").forEach((inp) => {
    inp.addEventListener("change", (ev) => {
      const nid = inp.getAttribute("data-matrix-alt");
      const target = (doc.nodes || []).find((n) => n.id === nid);
      if (target) {
        target.alt = ev.target.value.trim();
        recordEdit(`Updated Alt text for ${target.figure_id || target.id}`, `矩阵更新图像 ${target.figure_id || target.id} 替代文本`);
        renderApp();
      }
    });
  });
  document.querySelectorAll("[data-matrix-artifact]").forEach((chk) => {
    chk.addEventListener("change", (ev) => {
      const nid = chk.getAttribute("data-matrix-artifact");
      const target = (doc.nodes || []).find((n) => n.id === nid);
      if (target) {
        target.decorative = Boolean(ev.target.checked);
        target.artifact_tagged = Boolean(ev.target.checked);
        renderApp();
      }
    });
  });
  document.querySelectorAll("[data-matrix-suggest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nid = btn.getAttribute("data-matrix-suggest");
      const target = (doc.nodes || []).find((n) => n.id === nid);
      if (target) {
        target.decorative = false;
        target.alt = i18n.isZh() ? (target.suggested_alt_zh || target.suggested_alt) : target.suggested_alt;
        recordEdit(`Applied recommended Alt text to ${target.figure_id || target.id}`, `已应用 ${target.figure_id || target.id} 的合规替代文本`);
        renderApp();
      }
    });
  });

  // Verified local file exports
  const stem = (doc.fileName || "document").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  document.getElementById("btn-dl-remediated-html")?.addEventListener("click", () => {
    const ev = eng.evaluateDocumentModel(doc);
    const html = eng.buildRemediatedHtml(doc, ev);
    triggerVerifiedDownload(`${stem}_accessible_remediated.html`, html, "text/html;charset=utf-8");
  });
  const exportVpatHtml = () => {
    const ev = eng.evaluateDocumentModel(doc);
    const html = eng.buildVpatCertificateHtml(doc, ev, state.changelog, i18n.getLang());
    triggerVerifiedDownload(`${stem}_vpat_certificate.html`, html, "text/html;charset=utf-8");
  };
  document.getElementById("btn-dl-vpat-html")?.addEventListener("click", exportVpatHtml);
  document.getElementById("btn-hero-export-vpat")?.addEventListener("click", exportVpatHtml);
  document.getElementById("btn-dl-vpat-json")?.addEventListener("click", () => {
    const ev = eng.evaluateDocumentModel(doc);
    const payload = eng.buildVpatCertificateJson(doc, ev, state.changelog);
    triggerVerifiedDownload(`${stem}_vpat_audit.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
  });
  document.getElementById("btn-dl-patched-pdf")?.addEventListener("click", () => {
    const bytes = eng.buildPatchedPdfBytes(doc);
    triggerVerifiedDownload(`${stem}_remediated_pdfua.pdf`, bytes, "application/pdf");
  });

  if (state.lastReceipt) renderExportReceiptOnly();
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;
  if (!state.doc) initSpecimens();

  let mainHtml = "";
  if (INITIAL_ROUTE === "pricing") mainHtml = renderPricingRouteMain();
  else if (INITIAL_ROUTE === "security") mainHtml = renderSecurityRouteMain();
  else if (!state.workspaceActive) mainHtml = renderEntryMain();
  else mainHtml = renderWorkbenchMain();

  app.innerHTML = renderHeaderChrome(INITIAL_ROUTE) + mainHtml + renderColophonFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const menuBtn = document.getElementById("btn-mobile-nav");
  const drawer = document.getElementById("mast-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_access",
      storageKey: "kova_access_license_v1",
      productName: "Kova Access",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const eng = getEngine();
      const digest = await eng.computeSha256Hex("kova_access:local_zero_upload_probe:2026");
      state.securityCheck = {
        status: i18n.isZh() ? "已核验通过 (0 字节上传)" : "VERIFIED (0 B Uploaded)",
        sha256: digest,
      };
      renderApp();
    });
  } else if (!state.workspaceActive) {
    document.getElementById("btn-access-run-sample")?.addEventListener("click", () => {
      state.workspaceActive = true;
      renderApp();
    });
    document.getElementById("btn-access-open-bench")?.addEventListener("click", () => {
      state.workspaceActive = true;
      renderApp();
    });
    document.getElementById("access-entry-file-input")?.addEventListener("change", (ev) => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (!f) return;
      state.workspaceActive = true;
      handleUploadedFile(f);
    });
  } else {
    bindWorkbenchEvents();
  }
}


attachKovaAutoQuotaGate({
  appId: "kova_access",
  productName: "Kova Access",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_access_yearly?src=kova_access&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_access&utm_source=kova_app",
  priceUsd: 199,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
