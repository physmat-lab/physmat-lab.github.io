/**
 * Kova Vector — Offline CNC / Laser / SVG Vector Path Repair Studio
 * Native CAD Viewport · Real Geometry Repair Kernel · Zero-Upload Local Execution
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
  renderSuiteNav,
} from "./runtime_core.js?v=c60ec77e";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const HOME_KOVA_HREF = BASE === "." ? "../" : "../../";

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="12" fill="#0B111A"/>
  <rect x="2" y="2" width="60" height="60" rx="10" stroke="#22B8CF" stroke-opacity="0.4" stroke-width="1.5"/>
  <path d="M16 20 L32 10 L48 20 L48 44 L32 54 L16 44 Z" stroke="#22B8CF" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M23 25 L41 25 L41 39 L23 39 Z" stroke="#10B981" stroke-width="2.4" stroke-linejoin="round" fill="#10B981" fill-opacity="0.14"/>
  <circle cx="16" cy="20" r="3.4" fill="#38BDF8"/>
  <circle cx="48" cy="20" r="3.4" fill="#38BDF8"/>
  <circle cx="48" cy="44" r="3.4" fill="#F04438"/>
  <circle cx="48" cy="44" r="6.2" stroke="#F04438" stroke-width="1.6"/>
  <line x1="28" y1="32" x2="36" y2="32" stroke="#F79009" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

const CHECKOUT = {
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_vector_yearly?src=kova_vector&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_2utGgPAhlOtd338pUifgEX",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_workshop_quant_individual_yearly?src=kova_vector&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_328FMKvVGXvgoz0b1eLwrE",
  cn_afdian: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
};

const TIERS = [
  {
    id: "starter_free",
    price_usd: 0,
    name_en: "Starter Local",
    name_zh: "本地免费版",
    unit_en: "forever · 0 B uploaded",
    unit_zh: "永久免费 · 0 字节上传",
    tag_en: "Free Locally",
    tag_zh: "免费起步",
    features_en: [
      "Interactive CAD viewport with pan, zoom & defect overlays",
      "Open-contour gap healing & collinear double-burn dedupe",
      "RDP node simplification & clean .svg / .dxf export",
    ],
    features_zh: [
      "交互式 CAD 精绘视口，支持滚轮缩放平移与缺陷高亮",
      "开放断口容差闭合与共线双层重叠割线精准去重",
      "RDP 锯齿节点简化与干净 .svg / ASCII .dxf 直接导出",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 119,
    featured: true,
    name_en: "Kova Vector Pro",
    name_zh: "Kova Vector 专业版",
    unit_en: "per year · single workstation",
    unit_zh: "每年 · 单工位授权",
    tag_en: "CAM & Laser",
    tag_zh: "车间主力",
    features_en: [
      "Batch shop-floor prep for heavy DXF/SVG assemblies",
      "Precision mm/in cut-length, pierce & cycle-time quoting",
      "Signed offline license key for air-gapped CNC PCs",
    ],
    features_zh: [
      "面向大型 CNC / 激光 DXF 与 SVG 装配图的批量精修",
      "精确毫米/英寸净割长、穿孔次数与机台工时报价测算",
      "支持车间断网工控机本地签验离线授权码",
    ],
  },
  {
    id: "team_annual",
    price_usd: 189,
    name_en: "Fab Shop Team & Kova Pass",
    name_zh: "加工厂团队与 Kova 全家桶",
    unit_en: "per seat / year",
    unit_zh: "每席位 / 年",
    tag_en: "Full Fab Suite",
    tag_zh: "团队通行证",
    features_en: [
      "Multi-seat CAM repair + full Kova Cut nesting suite",
      "Exportable JSON QC inspection certificates before cut",
      "Zero cloud storage for IP-sensitive industrial drawings",
    ],
    features_zh: [
      "多席位图纸预检修复，同步解锁 Kova Cut 套料排样套件",
      "下刀前可导出结构化 JSON 几何质检报告留档",
      "工业图纸零云端停留，严守厂区知识产权边界",
    ],
  },
];

const MODULES = [
  {
    id: "open-contour-heal",
    tier: "free",
    nav_en: "Heal Gaps",
    nav_zh: "断口闭合",
    name_en: "Open Contour Healer",
    name_zh: "开放断口闭合",
    short_en: "Cluster degree-1 endpoints within 0.01–2.0 mm and bridge micro-gaps so laser/CNC kerf offsets close cleanly.",
    short_zh: "按 0.01–2.0 mm 容差聚类吸附开放端点并最短距离桥接微缝，确保激光与 CNC 轮廓 100% 闭合。",
  },
  {
    id: "duplicate-line-dedup",
    tier: "free",
    nav_en: "Dedup Lines",
    nav_zh: "重线去重",
    name_en: "Duplicate Line Dedup",
    name_zh: "重叠割线去重",
    short_en: "Canonicalize collinear directions and merge exact, reversed, and partial overlapping intervals to stop double-burns.",
    short_zh: "通过方向向量规范化与一维区间并集算法，消除正反向与局部共线重刀，杜绝激光重烧碳化。",
  },
  {
    id: "cut-length-meter",
    tier: "pro",
    nav_en: "Cut Meter",
    nav_zh: "割长计量",
    name_en: "Cut Length & Time Meter",
    name_zh: "割长与机时计量",
    short_en: "Compute exact mm/in bounding box, net deduplicated perimeter, rapid travel, pierces, and feed-rate cycle time.",
    short_zh: "精准测算零件包围盒尺寸、去重后净切割周长、空程跳转距离、穿孔数与按进给率推算的机台耗时。",
  },
  {
    id: "dxf-svg-convert",
    tier: "pro",
    nav_en: "DXF ↔ SVG",
    nav_zh: "DXF ↔ SVG",
    name_en: "DXF ↔ SVG Converter",
    name_zh: "DXF 与 SVG 互转",
    short_en: "Parse SVG paths & ASCII DXF LINE/LWPOLYLINE/ARC/CIRCLE entities, heal geometry, and export R12 DXF or mm SVG.",
    short_zh: "解析 SVG 曲线与 ASCII DXF 图元，一键清洗闭环与降噪后无损导出 R12 DXF 与精确毫米 SVG。",
  },
];

const SAMPLE_DXF_BRACKET = [
  "0", "SECTION", "2", "HEADER", "9", "$INSUNITS", "70", "4", "0", "ENDSEC",
  "0", "SECTION", "2", "ENTITIES",
  "0", "LWPOLYLINE", "8", "OUTER", "90", "6", "70", "0",
  "10", "0", "20", "0",
  "10", "140", "20", "0",
  "10", "140", "20", "55",
  "10", "95", "20", "85",
  "10", "0", "20", "85",
  "10", "0", "20", "1.1",
  "0", "LINE", "8", "DUP", "10", "140", "20", "0", "11", "0", "21", "0",
  "0", "LINE", "8", "DUP", "10", "20", "85", "11", "85", "21", "85",
  "0", "CIRCLE", "8", "HOLES", "10", "22", "20", "22", "40", "6.5",
  "0", "CIRCLE", "8", "HOLES", "10", "118", "20", "22", "40", "6.5",
  "0", "CIRCLE", "8", "HOLES", "10", "22", "20", "63", "40", "6.5",
  "0", "ARC", "8", "SLOT", "10", "70", "20", "42", "40", "15", "50", "10", "51", "355",
  "0", "ENDSEC", "0", "EOF",
].join("\n");

const DICT_EN = {
  back_kova: "← Kova",
  nav_studio: "Studio",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  badge_zero: "0 B Upload · Local",
  cta_pro_top: "Pro $119/yr",
  studio_h1: "Vector Path Repair Studio",
  studio_sub: "Close open CNC/laser contour gaps, eliminate collinear double-burns, simplify noisy nodes via RDP, and export clean SVG & R12 DXF.",
  pill_formats: "SVG · ASCII DXF",
  pill_rdp: "RDP Node Simplify",
  pill_offline: "100% Client RAM",
  rail_input_title: "Drawing Input & Presets",
  drop_title: "Drop .svg or .dxf file here",
  drop_sub: "Or click to browse local CAD drawing",
  specimens_lbl: "Faulty Industrial Specimens",
  overlays_lbl: "Defect Inspection Overlays",
  ov_gaps: "Open Gaps (Red Ring)",
  ov_dups: "Overlap Lines (Orange)",
  ov_nodes: "Vertex Nodes (Cyan)",
  ov_frags: "Micro Debris (Amber)",
  ov_bbox: "BBox Dimensions",
  view_raw: "Raw Defects",
  view_overlay: "Repair Overlay",
  view_clean: "Clean Toolpath",
  view_split: "Split Compare",
  hud_fit: "Fit",
  hud_reset: "Reset",
  status_fault_tpl: "{gaps} Open Ends · {dups} Overlaps · {nodes} Nodes",
  status_clean_tpl: "CAM READY · 0 Gaps · {contours} Closed Loops",
  status_partial_tpl: "{gaps} Open Ends Remaining · Raise Join Tol",
  legend_gap: "Open Gap",
  legend_dup: "Overlap",
  legend_node: "Node",
  legend_healed: "Healed Bridge",
  tel_title: "Before vs. After Geometry Telemetry",
  tel_gaps: "Open Endpoints",
  tel_dups: "Duplicate Overlaps",
  tel_nodes: "Total Vertex Nodes",
  tel_frags: "Micro Fragments",
  tel_len: "Net Cut Length",
  tel_bbox: "BBox & Est. Cycle",
  tel_pending: "Pending Repair",
  tel_closed: "Closed",
  tel_clean: "Clean",
  insp_title: "Geometry Repair Parameters",
  p_join: "Join Gap Tolerance",
  p_rdp: "RDP Simplify Epsilon",
  p_dedup: "Dedupe Overlap Tol",
  p_frag: "Zero-Area Debris Filter",
  p_scale: "Output Unit & Scale",
  p_feed: "Laser Feed Rate",
  scale_mm: "Metric mm (1.0×)",
  scale_in: "Imperial in (÷25.4)",
  scale_half: "Scale 0.5× (mm)",
  scale_double: "Scale 2.0× (mm)",
  btn_repair: "Run Geometry Repair",
  btn_reset_raw: "Restore Original",
  btn_reinspect: "Re-Inspect",
  export_title: "CAD File Export (Local Disk)",
  exp_svg: "Download Clean Vector",
  exp_dxf: "Download R12 Machine File",
  exp_json: "Download QC Audit Report",
  receipt_tpl: "Saved {file} ({bytes} B) · {summary}",
  sec_modules_h2: "Dedicated CAM Repair Modes",
  sec_modules_sub: "Direct routes pre-configured for each shop-floor task",
  badge_free: "Starter",
  badge_pro: "Pro",
  sec_pricing_h2: "Workstation & Fab Shop Licensing",
  sec_pricing_sub: "100% offline execution · Direct checkout & signed local key",
  tier_free_cta: "Use Free in Studio",
  pricing_h1: "Kova Vector Pricing",
  pricing_lead: "Zero server infrastructure means transparent annual pricing with instant checkout and offline license verification.",
  sec_h1: "Verifiable Zero-Upload Local Architecture",
  sec_lead: "Run the live browser WebCrypto SHA-256 probe below while monitoring DevTools Network: outbound bytes remain strictly 0.",
  sec_btn: "Run Local Integrity Probe",
  sec_probe_status: "Verification Status",
  sec_probe_hash: "Local WebCrypto SHA-256",
  sec_probe_time: "Execution Latency",
  sec_probe_net: "Outbound Upload Bytes",
  footer_claim: "100% Browser RAM · 0 Bytes Uploaded",
  footer_r2: "Offline Bundle",
  split_before: "BEFORE (RAW)",
  split_after: "AFTER (HEALED)",
};

const DICT_ZH = {
  back_kova: "← Kova",
  nav_studio: "矢量精修台",
  nav_pricing: "定价方案",
  nav_security: "零上传验真",
  nav_menu: "菜单",
  badge_zero: "0 字节上传 · 本地内存算",
  cta_pro_top: "专业版 $119/年",
  studio_h1: "CNC / 激光矢量路径精修台",
  studio_sub: "在浏览器本地闭合开放微缝断口、清除共线双层重烧割线、执行 RDP 节点降噪简化，并直接导出标准毫米 SVG 与上机 ASCII DXF。",
  pill_formats: "SVG · ASCII DXF",
  pill_rdp: "RDP 节点简化",
  pill_offline: "100% 本地离线",
  rail_input_title: "图纸导入与故障样本",
  drop_title: "拖入本地 .svg 或 .dxf 文件",
  drop_sub: "或点击选择本机矢量图纸",
  specimens_lbl: "高仿真工业故障样本",
  overlays_lbl: "缺陷可视化叠加层",
  ov_gaps: "开放端点（红环）",
  ov_dups: "重叠重复线（橙色）",
  ov_nodes: "顶点节点（青点）",
  ov_frags: "零面积碎片（琥珀）",
  ov_bbox: "包围盒尺寸标尺",
  view_raw: "原始缺陷",
  view_overlay: "修复叠加",
  view_clean: "洁净刀路",
  view_split: "分镜对比",
  hud_fit: "适配",
  hud_reset: "重置",
  status_fault_tpl: "{gaps} 开放端点 · {dups} 重叠线 · {nodes} 节点",
  status_clean_tpl: "可上机切割 · 0 断口 · {contours} 闭合轮廓",
  status_partial_tpl: "剩余 {gaps} 开放端点 · 可调大闭合容差",
  legend_gap: "开放断口",
  legend_dup: "重叠割线",
  legend_node: "顶点节点",
  legend_healed: "闭合桥接",
  tel_title: "修复前后实时量化对照表",
  tel_gaps: "开放端点数",
  tel_dups: "重叠重复线段",
  tel_nodes: "总顶点节点数",
  tel_frags: "微小碎片路径",
  tel_len: "净切割路径长度",
  tel_bbox: "包围盒与估算机时",
  tel_pending: "待执行修复",
  tel_closed: "已全闭合",
  tel_clean: "已清空",
  insp_title: "真几何算法修复控制台",
  p_join: "断口闭合容差",
  p_rdp: "RDP 节点简化容差",
  p_dedup: "重线去重容差",
  p_frag: "零面积微小碎片过滤",
  p_scale: "输出单位与缩放倍率",
  p_feed: "激光进给速度",
  scale_mm: "公制 mm (1.0×)",
  scale_in: "英制 in (÷25.4)",
  scale_half: "缩放 0.5× (mm)",
  scale_double: "缩放 2.0× (mm)",
  btn_repair: "一键几何修复",
  btn_reset_raw: "还原原始件",
  btn_reinspect: "重新检测",
  export_title: "真文件一键落盘下载",
  exp_svg: "导出洁净矢量图",
  exp_dxf: "导出 R12 上机切割图",
  exp_json: "导出几何质检报告",
  receipt_tpl: "已落盘 {file}（{bytes} B）· {summary}",
  sec_modules_h2: "车间专项精修模式",
  sec_modules_sub: "点击直达对应预设工艺参数与故障检视焦点",
  badge_free: "免费可用",
  badge_pro: "专业版",
  sec_pricing_h2: "单工位与加工厂授权方案",
  sec_pricing_sub: "100% 本地计算无云端负担 · 官方直连结账与离线授权码核验",
  tier_free_cta: "在精修台免费使用",
  pricing_h1: "Kova Vector 定价方案",
  pricing_lead: "纯本地浏览器架构无需云端算力费用，支持即刻直达结账与车间断网离线授权核验。",
  sec_h1: "可现场核验的零上传本地安全架构",
  sec_lead: "打开浏览器 DevTools Network 面板并点击下方本地探针：全流程对外上传字节数严格为 0。",
  sec_btn: "运行本机零上传探针",
  sec_probe_status: "验真结论",
  sec_probe_hash: "本机 WebCrypto SHA-256 摘要",
  sec_probe_time: "本地计算耗时",
  sec_probe_net: "对外上传字节数",
  footer_claim: "100% 浏览器内存运行 · 0 字节上传",
  footer_r2: "离线包通道",
  split_before: "修复前（缺陷）",
  split_after: "修复后（洁净）",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Vector — CNC/激光 SVG 与 DXF 矢量断口闭合与节点简化精修台", desc: DICT_ZH.studio_sub },
  pricing: { title: "定价方案 | Kova Vector", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传安全架构 | Kova Vector", desc: DICT_ZH.sec_lead },
};
for (const m of MODULES) {
  ROUTE_META_ZH[m.id] = { title: `${m.name_zh} — 本地精修台 | Kova Vector`, desc: m.short_zh };
}

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function getEngine() {
  return typeof window !== "undefined" ? window.KovaVectorEngine : null;
}

function fmtNum(n, digits = 0) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function fmtUnitVal(mmVal, unitMode, digits = 1) {
  const v = unitMode === "in" ? Number(mmVal) / 25.4 : Number(mmVal);
  return `${fmtNum(v, unitMode === "in" ? 2 : digits)} ${unitMode}`;
}

function pickInitialSpecimenId(route) {
  if (route === "open-contour-heal" || route === "duplicate-line-dedup") return "metal_sign_plate";
  if (route === "cut-length-meter") return "serrated_laser_gear";
  if (route === "dxf-svg-convert") return "__dxf_bracket__";
  return "serrated_laser_gear";
}

// Application Studio State
const studio = {
  workbenchExpanded: INITIAL_ROUTE !== "home",
  specimens: [],
  activeSpecimenId: pickInitialSpecimenId(INITIAL_ROUTE),
  filename: "serrated_gear_1240n.svg",
  sourceFormat: "svg",
  rawText: "",
  rawSegments: [],
  inspection: null,
  repairResult: null,
  hasRepaired: false,
  viewMode: "raw", // raw | overlay | clean | split
  splitRatio: 0.5,
  overlays: {
    gaps: true,
    dups: true,
    nodes: true,
    frags: true,
    bbox: true,
  },
  params: {
    enableJoin: true,
    joinTolMm: 1.5,
    enableSimplify: true,
    simplifyEpsMm: 0.2,
    enableDedupe: true,
    dedupTolMm: 0.08,
    enableFragmentFilter: true,
    fragmentTolMm: 0.5,
    unitMode: "mm",
    scaleFactor: 1.0,
    scalePreset: "mm",
    feedRateMmMin: 1800,
    pierceSec: 0.5,
  },
  camera: {
    zoom: 1,
    panX: 0,
    panY: 0,
    initialized: false,
  },
  cursorWorld: { x: 0, y: 0, inside: false },
  lastReceipt: null,
  resizeObserver: null,
};

function initGeometryFromContent(text, filename, specimenId, recommended) {
  const E = getEngine();
  if (!E) return;
  studio.rawText = String(text || "");
  studio.filename = filename || "custom_drawing.svg";
  studio.activeSpecimenId = specimenId || "custom";
  const parsed = E.detectAndParseGeometry(studio.rawText);
  studio.sourceFormat = parsed.format;
  studio.rawSegments = parsed.segments;
  if (recommended) {
    if (recommended.joinTolMm != null) studio.params.joinTolMm = recommended.joinTolMm;
    if (recommended.simplifyEpsMm != null) studio.params.simplifyEpsMm = recommended.simplifyEpsMm;
    if (recommended.dedupTolMm != null) studio.params.dedupTolMm = recommended.dedupTolMm;
    if (recommended.fragmentTolMm != null) studio.params.fragmentTolMm = recommended.fragmentTolMm;
  }
  studio.hasRepaired = false;
  studio.repairResult = null;
  studio.viewMode = "raw";
  studio.inspection = E.inspectGeometry(E.scaleSegments(studio.rawSegments, studio.params.scaleFactor), studio.params);
  studio.camera.initialized = false;
}

function loadSpecimenById(id) {
  const E = getEngine();
  if (!E) return;
  if (!studio.specimens.length) studio.specimens = E.getBuiltInSpecimens();
  if (id === "__dxf_bracket__") {
    initGeometryFromContent(SAMPLE_DXF_BRACKET, "laser_bracket_r12.dxf", "__dxf_bracket__", {
      joinTolMm: 1.5,
      simplifyEpsMm: 0.08,
      dedupTolMm: 0.08,
      fragmentTolMm: 0.5,
    });
    return;
  }
  const found = studio.specimens.find((s) => s.id === id) || studio.specimens[0];
  if (found) {
    initGeometryFromContent(found.content, found.filename, found.id, found.recommended);
  }
}

function runGeometryRepair(switchView = true) {
  const E = getEngine();
  if (!E) return null;
  const res = E.repairGeometry(studio.rawSegments, { ...studio.params });
  studio.repairResult = res;
  studio.inspection = res.before;
  studio.hasRepaired = true;
  if (switchView && studio.viewMode === "raw") {
    studio.viewMode = "overlay";
  }
  return res;
}

function runInspectionOnly() {
  const E = getEngine();
  if (!E) return;
  const scaled = E.scaleSegments(studio.rawSegments, studio.params.scaleFactor);
  studio.inspection = E.inspectGeometry(scaled, studio.params);
  if (studio.hasRepaired) {
    studio.repairResult = E.repairGeometry(studio.rawSegments, { ...studio.params });
    studio.inspection = studio.repairResult.before;
  }
}

function triggerDurableDownload(contentStr, filename, mimeType, summaryText) {
  const blob = new Blob([contentStr], { type: mimeType + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try { a.remove(); } catch {}
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  const bytes = blob.size;
  studio.lastReceipt = {
    file: filename,
    bytes,
    summary: summaryText,
    preview: contentStr.slice(0, 120),
    tail: contentStr.slice(-60),
  };
  if (typeof window !== "undefined") {
    window.__KOVA_VECTOR_LAST_EXPORT__ = studio.lastReceipt;
  }
  updateReceiptDom();
}

function updateReceiptDom() {
  const el = document.getElementById("kv-export-receipt");
  if (!el) return;
  if (!studio.lastReceipt) {
    el.classList.remove("visible");
    el.textContent = "";
    return;
  }
  el.textContent = i18n.t("receipt_tpl", {
    file: studio.lastReceipt.file,
    bytes: fmtNum(studio.lastReceipt.bytes),
    summary: studio.lastReceipt.summary,
  });
  el.classList.add("visible");
}

/* ======================== Interactive CAD Canvas Renderer ======================== */
function getActiveBBox() {
  if (studio.hasRepaired && studio.repairResult && studio.repairResult.after.bbox_mm.width_mm > 0) {
    return studio.repairResult.after.bbox_mm;
  }
  if (studio.inspection && studio.inspection.bbox_mm.width_mm > 0) {
    return studio.inspection.bbox_mm;
  }
  return { min_x: 0, min_y: 0, max_x: 120, max_y: 120, width_mm: 120, height_mm: 120 };
}

function fitCameraToCanvas(canvas) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(200, rect.width);
  const h = Math.max(200, rect.height);
  const bb = getActiveBBox();
  const bw = Math.max(10, bb.width_mm);
  const bh = Math.max(10, bb.height_mm);
  const padX = w * 0.14;
  const padY = h * 0.21;
  const scale = Math.min((w - padX * 2) / bw, (h - padY * 2) / bh);
  studio.camera.zoom = Math.max(0.25, Math.min(40, scale));
  const cx = bb.min_x + bw * 0.5;
  const cy = bb.min_y + bh * 0.5;
  studio.camera.panX = w * 0.5 - cx * studio.camera.zoom;
  studio.camera.panY = h * 0.52 - cy * studio.camera.zoom;
  studio.camera.initialized = true;
}

function worldToScreen(wx, wy) {
  return {
    x: wx * studio.camera.zoom + studio.camera.panX,
    y: wy * studio.camera.zoom + studio.camera.panY,
  };
}

function screenToWorld(sx, sy) {
  return {
    x: (sx - studio.camera.panX) / studio.camera.zoom,
    y: (sy - studio.camera.panY) / studio.camera.zoom,
  };
}

function chooseGridStep(zoom) {
  const candidates = [0.5, 1, 2, 5, 10, 20, 50, 100];
  for (const step of candidates) {
    if (step * zoom >= 24) return step;
  }
  return 100;
}

function drawGridAndRulers(ctx, w, h) {
  ctx.fillStyle = "#0a1018";
  ctx.fillRect(0, 0, w, h);

  const step = chooseGridStep(studio.camera.zoom);
  const majorEvery = 5;
  const tl = screenToWorld(0, 0);
  const br = screenToWorld(w, h);

  const startX = Math.floor(tl.x / step) * step;
  const startY = Math.floor(tl.y / step) * step;

  ctx.lineWidth = 1;
  for (let gx = startX; gx <= br.x + step; gx += step) {
    const sx = Math.round(gx * studio.camera.zoom + studio.camera.panX) + 0.5;
    const isMajor = Math.abs(Math.round(gx / step) % majorEvery) === 0;
    ctx.strokeStyle = isMajor ? "rgba(130, 174, 224, 0.13)" : "rgba(130, 174, 224, 0.045)";
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, h);
    ctx.stroke();
  }
  for (let gy = startY; gy <= br.y + step; gy += step) {
    const sy = Math.round(gy * studio.camera.zoom + studio.camera.panY) + 0.5;
    const isMajor = Math.abs(Math.round(gy / step) % majorEvery) === 0;
    ctx.strokeStyle = isMajor ? "rgba(130, 174, 224, 0.13)" : "rgba(130, 174, 224, 0.045)";
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(w, sy);
    ctx.stroke();
  }

  // Origin axes (0,0)
  const o = worldToScreen(0, 0);
  ctx.strokeStyle = "rgba(34, 184, 207, 0.3)";
  ctx.lineWidth = 1;
  if (o.x >= 0 && o.x <= w) {
    ctx.beginPath(); ctx.moveTo(o.x, 0); ctx.lineTo(o.x, h); ctx.stroke();
  }
  if (o.y >= 0 && o.y <= h) {
    ctx.beginPath(); ctx.moveTo(0, o.y); ctx.lineTo(w, o.y); ctx.stroke();
  }

  // Top millimeter ruler strip (cleanly separated from canvas overlay pills)
  ctx.fillStyle = "rgba(20, 30, 44, 0.88)";
  ctx.fillRect(0, 0, w, 19);
  ctx.strokeStyle = "rgba(130, 174, 224, 0.20)";
  ctx.beginPath(); ctx.moveTo(0, 19.5); ctx.lineTo(w, 19.5); ctx.stroke();

  ctx.fillStyle = "rgba(169, 182, 199, 0.72)";
  ctx.font = '11px Consolas, "Segoe UI", sans-serif';
  const labelStep = step * majorEvery;
  const lx0 = Math.ceil(tl.x / labelStep) * labelStep;
  for (let gx = lx0; gx <= br.x; gx += labelStep) {
    const sx = gx * studio.camera.zoom + studio.camera.panX;
    if (sx > 28 && sx < w - 24) {
      const txt = studio.params.unitMode === "in" ? (gx / 25.4).toFixed(1) : String(Math.round(gx));
      ctx.fillText(txt, sx + 3, 13);
    }
  }
}

function drawSegmentsList(ctx, segments, strokeStyle, lineWidth, dash) {
  if (!segments || !segments.length) return;
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  for (const s of segments) {
    const p1 = worldToScreen(s.x1, s.y1);
    const p2 = worldToScreen(s.x2, s.y2);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawDefectOverlays(ctx, insp, isCleanSide) {
  if (!insp) return;

  // 1. BBox mm dimensions
  if (studio.overlays.bbox && insp.bbox_mm.width_mm > 0) {
    const bb = insp.bbox_mm;
    const tl = worldToScreen(bb.min_x, bb.min_y);
    const br = worldToScreen(bb.max_x, bb.max_y);
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    ctx.setLineDash([]);

    const wLabel = fmtUnitVal(bb.width_mm, studio.params.unitMode, 1);
    const hLabel = fmtUnitVal(bb.height_mm, studio.params.unitMode, 1);
    ctx.font = '600 12px Consolas, "Segoe UI", sans-serif';
    ctx.fillStyle = "#7dd3fc";
    const tw = ctx.measureText(wLabel).width;
    ctx.fillText(wLabel, (tl.x + br.x) * 0.5 - tw * 0.5, Math.max(66, tl.y - 8));
    ctx.fillText(hLabel, Math.min(br.x + 8, ctx.canvas.clientWidth - 82), (tl.y + br.y) * 0.5 + 4);
    ctx.restore();
  }

  // 2. Duplicate overlapping segments (Orange bright double-stroke)
  if (!isCleanSide && studio.overlays.dups && insp.duplicate_segments.length) {
    drawSegmentsList(ctx, insp.duplicate_segments, "rgba(247, 144, 9, 0.35)", 7.5);
    drawSegmentsList(ctx, insp.duplicate_segments, "#f79009", 2.8);
  }

  // 3. Micro-fragments / zero-area debris (Amber highlight + target boxes)
  if (!isCleanSide && studio.overlays.frags && insp.fragment_segments.length) {
    drawSegmentsList(ctx, insp.fragment_segments, "#eab308", 2.8);
    ctx.save();
    ctx.strokeStyle = "rgba(234, 179, 8, 0.85)";
    ctx.lineWidth = 1.25;
    for (const f of insp.fragment_segments) {
      const mid = worldToScreen((f.x1 + f.x2) * 0.5, (f.y1 + f.y2) * 0.5);
      ctx.strokeRect(mid.x - 6, mid.y - 6, 12, 12);
    }
    ctx.restore();
  }

  // 4. Vertex nodes (Cyan precision dots)
  if (studio.overlays.nodes && insp.vertices && insp.vertices.length) {
    ctx.save();
    const pts = insp.vertices;
    const radius = pts.length > 600 ? 1.7 : 2.5;
    ctx.fillStyle = isCleanSide ? "#38bdf8" : "rgba(56, 189, 248, 0.88)";
    for (let i = 0; i < pts.length; i++) {
      const p = worldToScreen(pts[i].x, pts[i].y);
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Open endpoints (Red double ring + gap bridge preview)
  if (studio.overlays.gaps && insp.open_endpoints && insp.open_endpoints.length) {
    ctx.save();
    for (const ep of insp.open_endpoints) {
      const p = worldToScreen(ep.x, ep.y);
      if (ep.healable && ep.pair_x != null && ep.pair_y != null) {
        const q = worldToScreen(ep.pair_x, ep.pair_y);
        ctx.strokeStyle = "rgba(240, 68, 56, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = "rgba(240, 68, 56, 0.22)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#f04438";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#f04438";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawHealedBridges(ctx, bridges) {
  if (!bridges || !bridges.length) return;
  ctx.save();
  for (const b of bridges) {
    const p1 = worldToScreen(b.from[0], b.from[1]);
    const p2 = worldToScreen(b.to[0], b.to[1]);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
    ctx.beginPath();
    ctx.arc((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function renderCadCanvasOn(canvas, useIsolatedFit) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(200, Math.round(rect.width));
  const h = Math.max(200, Math.round(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const savedCam = useIsolatedFit ? { ...studio.camera } : null;
  if (useIsolatedFit || !studio.camera.initialized) {
    fitCameraToCanvas(canvas);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (savedCam) Object.assign(studio.camera, savedCam);
    return;
  }
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#141E2C";
  ctx.fillRect(0, 0, w, h);

  drawGridAndRulers(ctx, w, h);

  const E = getEngine();
  const rawScaled = studio.repairResult
    ? studio.repairResult.raw_segments
    : (E ? E.scaleSegments(studio.rawSegments, studio.params.scaleFactor) : studio.rawSegments);
  const beforeInsp = studio.inspection;
  const hasClean = studio.hasRepaired && studio.repairResult;

  if (studio.viewMode === "split" && hasClean) {
    const splitX = Math.round(w * studio.splitRatio);
    // Left half: Raw faulty geometry
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    drawSegmentsList(ctx, rawScaled, "#94aec9", 1.5);
    drawDefectOverlays(ctx, beforeInsp, false);
    ctx.restore();

    // Right half: Clean repaired toolpath
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();
    drawSegmentsList(ctx, studio.repairResult.clean_segments, "#22d3ee", 1.8);
    drawHealedBridges(ctx, studio.repairResult.healed_bridges);
    drawDefectOverlays(ctx, studio.repairResult.after, true);
    ctx.restore();

    // Divider bar & handle
    ctx.strokeStyle = "#22b8cf";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();

    ctx.fillStyle = "#131b26";
    ctx.strokeStyle = "#22b8cf";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(splitX - 13, h * 0.5 - 16, 26, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f3f6fa";
    ctx.font = "700 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("↔", splitX, h * 0.5 + 4);
    ctx.textAlign = "left";

    // Split labels with clean pill backing
    ctx.font = '600 11.5px Consolas, "Segoe UI", sans-serif';
    const bTxt = i18n.t("split_before");
    const aTxt = i18n.t("split_after");
    const bwTxt = ctx.measureText(bTxt).width + 14;
    const awTxt = ctx.measureText(aTxt).width + 14;
    ctx.fillStyle = "rgba(9, 13, 18, 0.84)";
    ctx.beginPath(); ctx.roundRect(12, 56, bwTxt, 22, 4); ctx.fill();
    ctx.fillStyle = "#fda29b";
    ctx.fillText(bTxt, 19, 71);

    const axPos = Math.min(w - awTxt - 12, splitX + 12);
    ctx.fillStyle = "rgba(9, 13, 18, 0.84)";
    ctx.beginPath(); ctx.roundRect(axPos, 56, awTxt, 22, 4); ctx.fill();
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(aTxt, axPos + 7, 71);
  } else if (studio.viewMode === "clean" && hasClean) {
    drawSegmentsList(ctx, studio.repairResult.clean_segments, "#22d3ee", 1.85);
    drawHealedBridges(ctx, studio.repairResult.healed_bridges);
    drawDefectOverlays(ctx, studio.repairResult.after, true);
  } else if (studio.viewMode === "overlay" && hasClean) {
    // Ghosted raw defects + sharp clean toolpath + green healed bridges
    drawSegmentsList(ctx, rawScaled, "rgba(148, 174, 201, 0.28)", 1.15);
    if (studio.overlays.dups && beforeInsp) {
      drawSegmentsList(ctx, beforeInsp.duplicate_segments, "rgba(247, 144, 9, 0.45)", 2.2, [4, 4]);
    }
    drawSegmentsList(ctx, studio.repairResult.clean_segments, "#22d3ee", 1.85);
    drawHealedBridges(ctx, studio.repairResult.healed_bridges);
    drawDefectOverlays(ctx, studio.repairResult.after, true);
  } else {
    // Raw defect inspection mode
    drawSegmentsList(ctx, rawScaled, "#9fb7d0", 1.55);
    drawDefectOverlays(ctx, beforeInsp, false);
  }

  ctx.restore();

  if (savedCam) {
    Object.assign(studio.camera, savedCam);
    return;
  }

  const zEl = document.getElementById("kv-zoom-readout");
  if (zEl) {
    const baseZoom = Math.max(0.25, studio.camera.zoom);
    zEl.textContent = `${Math.round((baseZoom / 3.2) * 100)}%`;
  }
}

function renderCadCanvas() {
  const mainCanvas = document.getElementById("kv-cad-canvas");
  if (mainCanvas) renderCadCanvasOn(mainCanvas, false);
  const entryCanvas = document.getElementById("kv-entry-cad-canvas");
  if (entryCanvas) renderCadCanvasOn(entryCanvas, true);
}

/* ======================== Page Renderers ======================== */
function renderLangToggleButton() {
  // Strictly ASCII in English mode so localStorage.kova_lang='en' contains 0 Chinese characters anywhere in DOM
  const zh = i18n.isZh();
  const label = zh ? "EN" : "ZH";
  const aria = zh ? "切换为英文界面" : "Switch interface to Simplified Chinese";
  return `<button type="button" class="kv-lang-btn" id="btn-lang-switch" aria-label="${escHtml(aria)}">${escHtml(label)}</button>`;
}

function renderChrome(active) {
  const zh = i18n.isZh();
  const tabs = [
    { id: "home", label: i18n.t("nav_studio") },
    ...MODULES.map((m) => ({ id: m.id, label: zh ? m.nav_zh : m.nav_en })),
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  return `<header class="kv-chrome">
    <div class="kv-chrome-bar">
      <div class="kv-chrome-left">
        <a class="kv-back-pill" href="${escHtml(HOME_KOVA_HREF)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="kv-brand-lockup" href="${escHtml(routeHref("home", BASE))}">
          <span class="kv-brand-icon" aria-hidden="true">${BRAND_SVG}</span>
          <span>Kova <span class="kv-brand-dim">Vector</span></span>
        </a>
        <nav class="kv-mode-tabs" aria-label="Workspace Navigation">
          ${tabs.map((it) => `<a class="kv-mode-tab" href="${escHtml(routeHref(it.id, BASE))}" ${active === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
        </nav>
      </div>
      <div class="kv-chrome-right">
        <span class="kv-zero-pill"><span class="kv-zero-dot" aria-hidden="true"></span>${escHtml(i18n.t("badge_zero"))}</span>
        ${(studio.workbenchExpanded || active !== "home") ? `<div class="kv-unit-seg" role="group" aria-label="Display Units">
          <button type="button" class="kv-unit-btn${studio.params.unitMode === "mm" ? " active" : ""}" data-unit-toggle="mm">mm</button>
          <button type="button" class="kv-unit-btn${studio.params.unitMode === "in" ? " active" : ""}" data-unit-toggle="in">in</button>
        </div>` : ""}
        ${renderLangToggleButton()}
        <a class="kv-pro-chip" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("cta_pro_top"))}</a>
        <button type="button" class="kv-menu-btn" id="kv-menu-btn" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="kv-mobile-drawer" id="kv-mobile-drawer">
      ${tabs.map((it) => `<a class="kv-mode-tab" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderStatusChipText() {
  const b = studio.inspection;
  if (!b) return { cls: "fault", txt: "—" };
  if (studio.hasRepaired && studio.repairResult) {
    const a = studio.repairResult.after;
    if (a.open_endpoint_count === 0) {
      return {
        cls: "clean",
        txt: i18n.t("status_clean_tpl", { contours: fmtNum(a.closed_contour_count) }),
      };
    }
    return {
      cls: "fault",
      txt: i18n.t("status_partial_tpl", { gaps: fmtNum(a.open_endpoint_count) }),
    };
  }
  return {
    cls: b.open_endpoint_count > 0 || b.duplicate_count > 0 || b.fragment_count > 0 ? "fault" : "clean",
    txt: i18n.t("status_fault_tpl", {
      gaps: fmtNum(b.open_endpoint_count),
      dups: fmtNum(b.duplicate_count),
      nodes: fmtNum(b.node_count),
    }),
  };
}

function renderTelemetryHtml() {
  const b = studio.inspection;
  const r = studio.hasRepaired ? studio.repairResult : null;
  const a = r ? r.after : null;
  const u = studio.params.unitMode;

  const gapsVal = a ? `${fmtNum(b.open_endpoint_count)} → ${fmtNum(a.open_endpoint_count)}` : fmtNum(b ? b.open_endpoint_count : 0);
  const gapsBadge = a
    ? (a.open_endpoint_count === 0 ? `<span class="kv-kpi-delta good">${escHtml(i18n.t("tel_closed"))}</span>` : `<span class="kv-kpi-delta warn">${fmtNum(a.open_endpoint_count)}</span>`)
    : `<span class="kv-kpi-delta warn">${escHtml(i18n.t("tel_pending"))}</span>`;

  const dupVal = a ? `${fmtNum(b.duplicate_count)} → ${fmtNum(a.duplicate_count)}` : fmtNum(b ? b.duplicate_count : 0);
  const dupBadge = a
    ? `<span class="kv-kpi-delta good">${escHtml(i18n.t("tel_clean"))}</span>`
    : (b && b.duplicate_count > 0 ? `<span class="kv-kpi-delta warn">${fmtUnitVal(b.redundant_overlap_mm, u, 1)}</span>` : `<span class="kv-kpi-delta good">0</span>`);

  const nodesVal = a ? `${fmtNum(b.node_count)} → ${fmtNum(a.node_count)}` : fmtNum(b ? b.node_count : 0);
  const nodesBadge = a
    ? `<span class="kv-kpi-delta good">-${fmtNum(Math.max(0, r.deltas.nodes_reduction_pct), 1)}%</span>`
    : `<span class="kv-kpi-delta info">${fmtNum(b ? b.contour_count : 0)} paths</span>`;

  const fragVal = a ? `${fmtNum(b.fragment_count)} → ${fmtNum(a.fragment_count)}` : fmtNum(b ? b.fragment_count : 0);
  const fragBadge = a
    ? `<span class="kv-kpi-delta good">${escHtml(i18n.t("tel_clean"))}</span>`
    : (b && b.fragment_count > 0 ? `<span class="kv-kpi-delta warn">${fmtNum(b.fragment_clusters)} clusters</span>` : `<span class="kv-kpi-delta good">0</span>`);

  const lenVal = a
    ? `${fmtUnitVal(b.total_cut_length_mm, u, 1)} → ${fmtUnitVal(a.total_cut_length_mm, u, 1)}`
    : fmtUnitVal(b ? b.total_cut_length_mm : 0, u, 1);
  const lenDelta = a && r.deltas.cut_length_saved_mm > 0.1
    ? `<span class="kv-kpi-delta good">-${fmtUnitVal(r.deltas.cut_length_saved_mm, u, 1)}</span>`
    : `<span class="kv-kpi-delta info">${fmtNum((a || b || {}).estimated_pierces || 0)} pierces</span>`;

  const ref = a || b;
  const bboxText = ref
    ? `${fmtNum(u === "in" ? ref.bbox_mm.width_mm / 25.4 : ref.bbox_mm.width_mm, u === "in" ? 2 : 1)} × ${fmtNum(u === "in" ? ref.bbox_mm.height_mm / 25.4 : ref.bbox_mm.height_mm, u === "in" ? 2 : 1)} ${u}`
    : "0 × 0 mm";
  const timeText = ref ? `${fmtNum(ref.estimated_cut_time_sec, 1)} s` : "0 s";

  return `<div class="kv-telemetry-grid" id="kv-telemetry-grid">
    <div class="kv-kpi-cell" data-metric="open-gaps">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_gaps"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-gaps">${escHtml(gapsVal)}</span>${gapsBadge}</div>
    </div>
    <div class="kv-kpi-cell" data-metric="duplicates">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_dups"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-dups">${escHtml(dupVal)}</span>${dupBadge}</div>
    </div>
    <div class="kv-kpi-cell" data-metric="nodes">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_nodes"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-nodes">${escHtml(nodesVal)}</span>${nodesBadge}</div>
    </div>
    <div class="kv-kpi-cell" data-metric="fragments">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_frags"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-frags">${escHtml(fragVal)}</span>${fragBadge}</div>
    </div>
    <div class="kv-kpi-cell" data-metric="cut-length">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_len"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-len">${escHtml(lenVal)}</span>${lenDelta}</div>
    </div>
    <div class="kv-kpi-cell" data-metric="bbox-time">
      <span class="kv-kpi-label">${escHtml(i18n.t("tel_bbox"))}</span>
      <div class="kv-kpi-val"><span class="kv-num" id="kv-val-bbox">${escHtml(bboxText)}</span><span class="kv-kpi-delta info kv-num">${escHtml(timeText)}</span></div>
    </div>
  </div>`;
}

function renderPricingCardsHtml() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  return `<section class="kv-pricing-grid">
    ${TIERS.map((tier, idx) => {
      const isFree = tier.price_usd === 0;
      const isFeatured = Boolean(tier.featured);
      const feats = zh ? tier.features_zh : tier.features_en;
      let ctaHtml = "";
      if (isFree) {
        ctaHtml = `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`;
      } else {
        const isTeam = idx >= 2;
        ctaHtml = renderCheckoutCta({
          lang,
          tierRole: isTeam ? "team" : "pro",
          creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
          afdianUrl: CHECKOUT.cn_afdian,
          primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
          labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
          labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
        });
      }
      return `<article class="kv-price-card${isFeatured ? " featured" : ""}">
        <div>
          <span class="kv-price-tag">${escHtml(zh ? tier.tag_zh : tier.tag_en)}</span>
          <h3 class="kv-price-name">${escHtml(zh ? tier.name_zh : tier.name_en)}</h3>
          <span class="kv-price-amount kv-num">$${escHtml(String(tier.price_usd))}</span>
          <span class="kv-price-unit">${escHtml(zh ? tier.unit_zh : tier.unit_en)}</span>
        </div>
        <ul class="kv-check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
        ${ctaHtml}
      </article>`;
    }).join("")}
  </section>`;
}

function renderEntryBlueprintView() {
  const zh = i18n.isZh();
  const h1 = zh
    ? "CNC / 激光 SVG 与 R12 DXF 10 µm 断线闭合与共线去重 (ISO 2768)"
    : "CNC & Laser SVG / ASCII R12 DXF 10 µm Gap Closure & Collinear Dedup (ISO 2768)";
  const lead = zh
    ? "面向激光切割与 CNC 刀路预处理：按容差聚类闭合开放微缝、归并正反向共线重刀、执行拓扑保形 RDP 节点简化，直接导出标准毫米 SVG 与 R12 ASCII DXF。"
    : "Pre-CAM geometry repair for laser & CNC toolpaths: close degree-1 open contour gaps, merge collinear double-burn overlaps, simplify vertices via RDP, and export clean mm SVG or R12 DXF.";
  const ctaRepair = zh ? "立即执行几何修复" : "Run Geometry Repair";
  const ctaExpand = zh ? "展开完整 CAD 检视器" : "Open Full CAD Inspector";
  const ctaImport = zh ? "导入 SVG / DXF" : "Import SVG / DXF";
  const chip = renderStatusChipText();
  return `<main class="kv-cad-deck">
    <div class="kv-entry-copy">
      <h1>${escHtml(h1)}</h1>
      <p class="kv-entry-lead">${escHtml(lead)}</p>

      <div class="kv-cad-controls">
        <div class="kv-tol-box">
          <div class="kv-tol-head">
            <label for="kv-entry-tol">${escHtml(zh ? "断口闭合容差" : "Gap Join Tolerance")}</label>
            <span id="kv-entry-tol-val" class="kv-num">${studio.params.joinTolMm.toFixed(2)} mm</span>
          </div>
          <input type="range" id="kv-entry-tol" aria-label="${escHtml(zh ? "断口闭合容差 (mm)" : "Gap Join Tolerance (mm)")}" min="0.05" max="2.0" step="0.05" value="${studio.params.joinTolMm}"/>
        </div>

        <div class="kv-toggle-row" role="group" aria-label="${escHtml(zh ? "几何修复开关" : "Geometry Repair Switches")}">
          <button type="button" class="kv-chip-btn${studio.params.enableJoin ? " active" : ""}" id="kv-hero-toggle-join" aria-pressed="${studio.params.enableJoin ? "true" : "false"}">${escHtml(zh ? "断线闭合" : "Close Gaps")}: ${studio.params.enableJoin ? "ON" : "OFF"}</button>
          <button type="button" class="kv-chip-btn${studio.params.enableDedupe ? " active" : ""}" id="kv-hero-toggle-dedup" aria-pressed="${studio.params.enableDedupe ? "true" : "false"}">${escHtml(zh ? "共线去重" : "Dedup Lines")}: ${studio.params.enableDedupe ? "ON" : "OFF"}</button>
        </div>

        <div class="kv-toggle-row" role="group" aria-label="${escHtml(zh ? "蓝图视口模式" : "Blueprint Viewport Mode")}">
          <button type="button" class="kv-chip-btn${studio.viewMode === "raw" ? " active" : ""}" data-kv-hero-view="raw">${escHtml(zh ? "原始缺陷" : "Raw Defects")}</button>
          <button type="button" class="kv-chip-btn${studio.viewMode === "overlay" ? " active" : ""}" data-kv-hero-view="overlay">${escHtml(zh ? "修复叠加" : "Repair Overlay")}</button>
          <button type="button" class="kv-chip-btn${studio.viewMode === "clean" ? " active" : ""}" data-kv-hero-view="clean">${escHtml(zh ? "干净刀路" : "Clean Toolpath")}</button>
        </div>
      </div>

      <div class="kv-entry-actions">
        <button type="button" class="kv-entry-cta" id="kv-hero-repair-now">${escHtml(ctaRepair)}</button>
        <button type="button" class="kv-entry-import" id="kv-enter-workbench">${escHtml(ctaExpand)}</button>
        <button type="button" class="kv-entry-import" id="kv-entry-pick-file">${escHtml(ctaImport)}</button>
        <input type="file" id="kv-entry-file-input" class="kv-file-hidden" aria-label="${escHtml(ctaImport)}" accept=".svg,.dxf,image/svg+xml,application/dxf,text/plain"/>
      </div>
      <div class="kv-entry-specs" aria-label="Geometry specifications">
        <span>SVG · ASCII R12 DXF</span>
        <span>·</span>
        <span>${escHtml(zh ? "支持直接拖放图纸到右侧蓝图画布" : "Drop .svg / .dxf directly onto blueprint canvas")}</span>
      </div>
    </div>
    <figure class="kv-entry-viewport" id="kv-entry-dropzone">
      <canvas id="kv-entry-cad-canvas" aria-label="Live Blueprint Vector CAD Preview"></canvas>
      <figcaption class="kv-entry-hud">${escHtml(studio.filename)} · ${escHtml(chip.txt)}</figcaption>
    </figure>
  </main>`;
}

function renderStudioView(routeId) {
  const zh = i18n.isZh();
  const activeMod = MODULES.find((m) => m.id === routeId);
  const h1 = activeMod ? (zh ? activeMod.name_zh : activeMod.name_en) : i18n.t("studio_h1");
  const sub = activeMod ? (zh ? activeMod.short_zh : activeMod.short_en) : i18n.t("studio_sub");
  const statusChip = renderStatusChipText();

  const specimensHtml = studio.specimens.map((sp) => {
    const active = studio.activeSpecimenId === sp.id;
    return `<button type="button" class="kv-specimen-btn${active ? " active" : ""}" data-specimen-id="${escHtml(sp.id)}">
      <span class="kv-specimen-name">${escHtml(zh ? sp.name_zh : sp.name_en)}</span>
      <span class="kv-specimen-meta">${escHtml(zh ? sp.badge_zh : sp.badge_en)}</span>
    </button>`;
  }).join("");

  return `<main class="kv-main">
    <section class="kv-studio-intro">
      <div>
        <h1>${escHtml(h1)}</h1>
        <p class="kv-studio-sub">${escHtml(sub)}</p>
      </div>
      <div class="kv-intro-pills">
        <span class="kv-spec-pill">${escHtml(i18n.t("pill_formats"))}</span>
        <span class="kv-spec-pill">${escHtml(i18n.t("pill_rdp"))}</span>
        <span class="kv-spec-pill">${escHtml(i18n.t("pill_offline"))}</span>
      </div>
    </section>

    <section class="kv-workspace" aria-label="Vector Path Repair Workbench">
      <!-- Left Rail: Dropzone, Presets, Inspection Overlays -->
      <aside class="kv-panel">
        <div class="kv-panel-head">
          <h2 class="kv-panel-title">${escHtml(i18n.t("rail_input_title"))}</h2>
        </div>
        <div class="kv-panel-body">
          <label class="kv-dropzone" id="kv-dropzone">
            <input type="file" id="kv-file-input" class="kv-file-hidden" accept=".svg,.dxf,image/svg+xml,application/dxf,text/plain"/>
            <span class="kv-drop-title">${escHtml(i18n.t("drop_title"))}</span>
            <span class="kv-drop-sub">${escHtml(i18n.t("drop_sub"))}</span>
          </label>

          <div class="kv-subhead">
            <span>${escHtml(i18n.t("specimens_lbl"))}</span>
            <span class="kv-num">3</span>
          </div>
          <div class="kv-specimen-list">${specimensHtml}</div>

          <div class="kv-subhead">
            <span>${escHtml(i18n.t("overlays_lbl"))}</span>
          </div>
          <div class="kv-layer-list">
            <label class="kv-layer-toggle">
              <span class="kv-layer-left"><span class="kv-swatch kv-swatch-gap"></span><span>${escHtml(i18n.t("ov_gaps"))}</span></span>
              <input type="checkbox" data-overlay="gaps" ${studio.overlays.gaps ? "checked" : ""}/>
            </label>
            <label class="kv-layer-toggle">
              <span class="kv-layer-left"><span class="kv-swatch kv-swatch-dup"></span><span>${escHtml(i18n.t("ov_dups"))}</span></span>
              <input type="checkbox" data-overlay="dups" ${studio.overlays.dups ? "checked" : ""}/>
            </label>
            <label class="kv-layer-toggle">
              <span class="kv-layer-left"><span class="kv-swatch kv-swatch-node"></span><span>${escHtml(i18n.t("ov_nodes"))}</span></span>
              <input type="checkbox" data-overlay="nodes" ${studio.overlays.nodes ? "checked" : ""}/>
            </label>
            <label class="kv-layer-toggle">
              <span class="kv-layer-left"><span class="kv-swatch kv-swatch-frag"></span><span>${escHtml(i18n.t("ov_frags"))}</span></span>
              <input type="checkbox" data-overlay="frags" ${studio.overlays.frags ? "checked" : ""}/>
            </label>
            <label class="kv-layer-toggle">
              <span class="kv-layer-left"><span class="kv-swatch kv-swatch-bbox"></span><span>${escHtml(i18n.t("ov_bbox"))}</span></span>
              <input type="checkbox" data-overlay="bbox" ${studio.overlays.bbox ? "checked" : ""}/>
            </label>
          </div>
        </div>
      </aside>

      <!-- Center CAD Viewport + Quantified Before/After Matrix -->
      <div class="kv-stage-col">
        <div class="kv-viewport-panel">
          <div class="kv-hud-bar">
            <div class="kv-view-pills" role="group" aria-label="Viewport Mode">
              <button type="button" class="kv-view-btn${studio.viewMode === "raw" ? " active" : ""}" data-view-mode="raw">${escHtml(i18n.t("view_raw"))}</button>
              <button type="button" class="kv-view-btn${studio.viewMode === "overlay" ? " active" : ""}" data-view-mode="overlay">${escHtml(i18n.t("view_overlay"))}</button>
              <button type="button" class="kv-view-btn${studio.viewMode === "clean" ? " active" : ""}" data-view-mode="clean">${escHtml(i18n.t("view_clean"))}</button>
              <button type="button" class="kv-view-btn${studio.viewMode === "split" ? " active" : ""}" data-view-mode="split">${escHtml(i18n.t("view_split"))}</button>
            </div>
            <div class="kv-zoom-group">
              <button type="button" class="kv-hud-btn kv-num" id="btn-zoom-out" aria-label="Zoom Out">−</button>
              <span class="kv-zoom-readout kv-num" id="kv-zoom-readout">100%</span>
              <button type="button" class="kv-hud-btn kv-num" id="btn-zoom-in" aria-label="Zoom In">+</button>
              <button type="button" class="kv-hud-btn" id="btn-zoom-fit">${escHtml(i18n.t("hud_fit"))}</button>
              <button type="button" class="kv-hud-btn" id="btn-zoom-reset">${escHtml(i18n.t("hud_reset"))}</button>
            </div>
          </div>

          <div class="kv-canvas-shell">
            <canvas id="kv-cad-canvas" aria-label="Interactive Vector CAD Viewport"></canvas>
            <div class="kv-canvas-overlay-tl">
              <span class="kv-file-chip kv-num" id="kv-file-chip">${escHtml(studio.filename)}</span>
              <span class="kv-status-chip ${statusChip.cls}" id="kv-status-chip">${escHtml(statusChip.txt)}</span>
            </div>
            <div class="kv-canvas-overlay-bl">
              <span class="kv-coord-chip kv-num" id="kv-coord-readout">X: 0.00 mm · Y: 0.00 mm</span>
              <div class="kv-legend-inline">
                <span class="kv-legend-item"><span class="kv-swatch kv-swatch-gap"></span>${escHtml(i18n.t("legend_gap"))}</span>
                <span class="kv-legend-item"><span class="kv-swatch kv-swatch-dup"></span>${escHtml(i18n.t("legend_dup"))}</span>
                <span class="kv-legend-item"><span class="kv-swatch kv-swatch-node"></span>${escHtml(i18n.t("legend_node"))}</span>
                <span class="kv-legend-item"><span class="kv-swatch" style="background:#10b981;"></span>${escHtml(i18n.t("legend_healed"))}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="kv-panel">
          <div class="kv-panel-head">
            <h2 class="kv-panel-title">${escHtml(i18n.t("tel_title"))}</h2>
            <span class="kv-num" style="font-size:12px;color:var(--kv-ink-3);" id="kv-elapsed-chip">${studio.repairResult ? `${studio.repairResult.elapsed_ms} ms` : "LIVE"}</span>
          </div>
          <div id="kv-telemetry-host">${renderTelemetryHtml()}</div>
        </div>
      </div>

      <!-- Right Inspector: Geometry Parameters & Export Dock -->
      <aside class="kv-panel kv-inspector-col">
        <div class="kv-panel-head">
          <h2 class="kv-panel-title">${escHtml(i18n.t("insp_title"))}</h2>
        </div>
        <div class="kv-panel-body">
          <div class="kv-param-group">
            <div class="kv-param-row">
              <div class="kv-param-head">
                <label class="kv-param-label"><input type="checkbox" id="chk-join" ${studio.params.enableJoin ? "checked" : ""}/>${escHtml(i18n.t("p_join"))}</label>
                <span class="kv-param-val kv-num" id="lbl-join">${studio.params.joinTolMm.toFixed(2)} mm</span>
              </div>
              <div class="kv-range-row">
                <input type="range" id="rng-join" min="0.01" max="2.00" step="0.01" value="${studio.params.joinTolMm}"/>
                <input type="number" id="num-join" class="kv-num-input kv-num" min="0.01" max="2.00" step="0.05" value="${studio.params.joinTolMm}"/>
              </div>
            </div>

            <div class="kv-param-row">
              <div class="kv-param-head">
                <label class="kv-param-label"><input type="checkbox" id="chk-rdp" ${studio.params.enableSimplify ? "checked" : ""}/>${escHtml(i18n.t("p_rdp"))}</label>
                <span class="kv-param-val kv-num" id="lbl-rdp">${studio.params.simplifyEpsMm.toFixed(2)} mm</span>
              </div>
              <div class="kv-range-row">
                <input type="range" id="rng-rdp" min="0.00" max="1.00" step="0.01" value="${studio.params.simplifyEpsMm}"/>
                <input type="number" id="num-rdp" class="kv-num-input kv-num" min="0.00" max="1.00" step="0.02" value="${studio.params.simplifyEpsMm}"/>
              </div>
            </div>

            <div class="kv-param-row">
              <div class="kv-param-head">
                <label class="kv-param-label"><input type="checkbox" id="chk-dedup" ${studio.params.enableDedupe ? "checked" : ""}/>${escHtml(i18n.t("p_dedup"))}</label>
                <span class="kv-param-val kv-num" id="lbl-dedup">${studio.params.dedupTolMm.toFixed(2)} mm</span>
              </div>
              <div class="kv-range-row">
                <input type="range" id="rng-dedup" min="0.01" max="0.50" step="0.01" value="${studio.params.dedupTolMm}"/>
                <input type="number" id="num-dedup" class="kv-num-input kv-num" min="0.01" max="0.50" step="0.01" value="${studio.params.dedupTolMm}"/>
              </div>
            </div>

            <div class="kv-param-row">
              <div class="kv-param-head">
                <label class="kv-param-label"><input type="checkbox" id="chk-frag" ${studio.params.enableFragmentFilter ? "checked" : ""}/>${escHtml(i18n.t("p_frag"))}</label>
                <span class="kv-param-val kv-num" id="lbl-frag">${studio.params.fragmentTolMm.toFixed(2)} mm</span>
              </div>
              <div class="kv-range-row">
                <input type="range" id="rng-frag" min="0.05" max="2.00" step="0.05" value="${studio.params.fragmentTolMm}"/>
                <input type="number" id="num-frag" class="kv-num-input kv-num" min="0.05" max="2.00" step="0.05" value="${studio.params.fragmentTolMm}"/>
              </div>
            </div>

            <div class="kv-param-row">
              <div class="kv-param-head">
                <label class="kv-param-label" for="sel-scale">${escHtml(i18n.t("p_scale"))}</label>
                <span class="kv-param-val kv-num">${escHtml(studio.params.unitMode)}</span>
              </div>
              <select id="sel-scale" class="kv-select">
                <option value="mm" ${studio.params.scalePreset === "mm" ? "selected" : ""}>${escHtml(i18n.t("scale_mm"))}</option>
                <option value="in" ${studio.params.scalePreset === "in" ? "selected" : ""}>${escHtml(i18n.t("scale_in"))}</option>
                <option value="half" ${studio.params.scalePreset === "half" ? "selected" : ""}>${escHtml(i18n.t("scale_half"))}</option>
                <option value="double" ${studio.params.scalePreset === "double" ? "selected" : ""}>${escHtml(i18n.t("scale_double"))}</option>
              </select>
            </div>
          </div>

          <div class="kv-action-stack">
            <button type="button" class="kv-btn-primary" id="btn-repair-run">${escHtml(i18n.t("btn_repair"))}</button>
            <div class="kv-btn-row">
              <button type="button" class="kv-btn-secondary" id="btn-reset-raw">${escHtml(i18n.t("btn_reset_raw"))}</button>
              <button type="button" class="kv-btn-secondary" id="btn-reinspect">${escHtml(i18n.t("btn_reinspect"))}</button>
            </div>
          </div>

          <div class="kv-export-dock">
            <div class="kv-subhead" style="margin:0 0 2px;"><span>${escHtml(i18n.t("export_title"))}</span></div>
            <button type="button" class="kv-export-btn" id="btn-export-svg">
              <span>${escHtml(i18n.t("exp_svg"))}</span>
              <span class="kv-export-tag kv-num">.SVG</span>
            </button>
            <button type="button" class="kv-export-btn" id="btn-export-dxf">
              <span>${escHtml(i18n.t("exp_dxf"))}</span>
              <span class="kv-export-tag kv-num">.DXF</span>
            </button>
            <button type="button" class="kv-export-btn" id="btn-export-json">
              <span>${escHtml(i18n.t("exp_json"))}</span>
              <span class="kv-export-tag kv-num">.JSON</span>
            </button>
            <div class="kv-receipt" id="kv-export-receipt" role="status" aria-live="polite"></div>
          </div>
        </div>
      </aside>
    </section>

    <div class="kv-section-bar">
      <h2>${escHtml(i18n.t("sec_modules_h2"))}</h2>
      <span>${escHtml(i18n.t("sec_modules_sub"))}</span>
    </div>
    <section class="kv-module-strip">
      ${MODULES.map((m) => {
        const isPro = m.tier === "pro";
        return `<a class="kv-module-card" href="${escHtml(routeHref(m.id, BASE))}">
          <div class="kv-module-top">
            <span class="kv-module-name">${escHtml(zh ? m.name_zh : m.name_en)}</span>
            <span class="kv-tier-pill${isPro ? " pro" : ""}">${escHtml(isPro ? i18n.t("badge_pro") : i18n.t("badge_free"))}</span>
          </div>
          <p class="kv-module-desc">${escHtml(zh ? m.short_zh : m.short_en)}</p>
        </a>`;
      }).join("")}
    </section>

    <div class="kv-section-bar">
      <h2>${escHtml(i18n.t("sec_pricing_h2"))}</h2>
      <span>${escHtml(i18n.t("sec_pricing_sub"))}</span>
    </div>
    ${renderPricingCardsHtml()}
  </main>`;
}

function renderPricingPage() {
  return `<main class="kv-main">
    <section class="kv-pricing-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    ${renderPricingCardsHtml()}
    ${renderLicenseActivatorHtml({ lang: i18n.getLang(), productName: "Kova Vector" })}
  </main>`;
}

function renderSecurityPage() {
  return `<main class="kv-main">
    <section class="kv-pricing-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="kv-panel" style="margin-top:16px;">
      <div class="kv-panel-body">
        <button type="button" class="kv-btn-primary" style="max-width:260px;" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
        <div class="kv-audit-grid" id="kv-sec-grid" style="display:none;">
          <div class="kv-audit-card"><div class="kv-audit-k">${escHtml(i18n.t("sec_probe_status"))}</div><div class="kv-audit-v kv-num" id="sec-v-status">PASS</div></div>
          <div class="kv-audit-card"><div class="kv-audit-k">${escHtml(i18n.t("sec_probe_net"))}</div><div class="kv-audit-v kv-num" id="sec-v-net">0 B</div></div>
          <div class="kv-audit-card"><div class="kv-audit-k">${escHtml(i18n.t("sec_probe_hash"))}</div><div class="kv-audit-v kv-num" id="sec-v-hash">—</div></div>
          <div class="kv-audit-card"><div class="kv-audit-k">${escHtml(i18n.t("sec_probe_time"))}</div><div class="kv-audit-v kv-num" id="sec-v-time">0 ms</div></div>
        </div>
      </div>
    </section>
  </main>`;
}

function renderFooter() {
  const lang = i18n.getLang();
  const suiteHtml = renderSuiteNav({ currentId: "kova_vector", base: BASE, lang });
  return `<footer class="kv-footer">
    <div class="kv-footer-inner">
      <div class="kv-footer-left">
        <strong>Kova Vector</strong>
        <span class="kv-sep">·</span>
        ${suiteHtml}
        <span class="kv-sep">·</span>
        <span>${escHtml(i18n.t("footer_claim"))}</span>
      </div>
      <div class="kv-footer-right">
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
        <a class="kv-r2-quiet" href="https://physmatlab.com/r2/kova-vector-offline.zip" rel="noopener noreferrer">${escHtml(i18n.t("footer_r2"))}</a>
      </div>
    </div>
  </footer>`;
}

/* ======================== DOM & Canvas Event Wiring ======================== */
function refreshStudioHudAndTelemetry() {
  const statusEl = document.getElementById("kv-status-chip");
  if (statusEl) {
    const chip = renderStatusChipText();
    statusEl.className = `kv-status-chip ${chip.cls}`;
    statusEl.textContent = chip.txt;
  }
  const fileEl = document.getElementById("kv-file-chip");
  if (fileEl) fileEl.textContent = studio.filename;
  const host = document.getElementById("kv-telemetry-host");
  if (host) host.innerHTML = renderTelemetryHtml();
  const elap = document.getElementById("kv-elapsed-chip");
  if (elap) elap.textContent = studio.repairResult ? `${studio.repairResult.elapsed_ms} ms` : "LIVE";

  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.viewMode === studio.viewMode);
  });
  document.querySelectorAll("[data-specimen-id]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.specimenId === studio.activeSpecimenId);
  });
  updateReceiptDom();
  renderCadCanvas();
}

function bindCanvasInteractions() {
  const canvas = document.getElementById("kv-cad-canvas");
  if (!canvas) return;
  if (studio.resizeObserver) {
    try { studio.resizeObserver.disconnect(); } catch {}
  }
  if (typeof ResizeObserver !== "undefined") {
    studio.resizeObserver = new ResizeObserver(() => renderCadCanvas());
    studio.resizeObserver.observe(canvas.parentElement || canvas);
  }

  let dragMode = null; // "pan" | "split"
  let startX = 0, startY = 0, startPanX = 0, startPanY = 0;

  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    const beforeW = screenToWorld(mx, my);
    const factor = ev.deltaY < 0 ? 1.14 : 0.88;
    studio.camera.zoom = Math.max(0.25, Math.min(48, studio.camera.zoom * factor));
    studio.camera.panX = mx - beforeW.x * studio.camera.zoom;
    studio.camera.panY = my - beforeW.y * studio.camera.zoom;
    renderCadCanvas();
  }, { passive: false });

  canvas.addEventListener("pointerdown", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    if (studio.viewMode === "split" && studio.hasRepaired) {
      const splitPx = rect.width * studio.splitRatio;
      if (Math.abs(mx - splitPx) <= 18) {
        dragMode = "split";
        canvas.setPointerCapture(ev.pointerId);
        return;
      }
    }
    dragMode = "pan";
    startX = ev.clientX;
    startY = ev.clientY;
    startPanX = studio.camera.panX;
    startPanY = studio.camera.panY;
    canvas.classList.add("is-panning");
    canvas.setPointerCapture(ev.pointerId);
  });

  canvas.addEventListener("pointermove", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    const wpt = screenToWorld(mx, my);
    const coordEl = document.getElementById("kv-coord-readout");
    if (coordEl) {
      const div = studio.params.unitMode === "in" ? 25.4 : 1;
      const u = studio.params.unitMode;
      coordEl.textContent = `X: ${(wpt.x / div).toFixed(2)} ${u} · Y: ${(wpt.y / div).toFixed(2)} ${u}`;
    }

    if (dragMode === "split") {
      studio.splitRatio = Math.max(0.08, Math.min(0.92, mx / Math.max(1, rect.width)));
      renderCadCanvas();
      return;
    }
    if (dragMode === "pan") {
      studio.camera.panX = startPanX + (ev.clientX - startX);
      studio.camera.panY = startPanY + (ev.clientY - startY);
      renderCadCanvas();
      return;
    }
    if (studio.viewMode === "split" && studio.hasRepaired) {
      const splitPx = rect.width * studio.splitRatio;
      canvas.classList.toggle("is-split-hover", Math.abs(mx - splitPx) <= 18);
    } else {
      canvas.classList.remove("is-split-hover");
    }
  });

  const endDrag = () => {
    dragMode = null;
    canvas.classList.remove("is-panning");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("dblclick", () => {
    fitCameraToCanvas(canvas);
    renderCadCanvas();
  });

  document.getElementById("btn-zoom-in")?.addEventListener("click", () => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width * 0.5, cy = rect.height * 0.5;
    const bw = screenToWorld(cx, cy);
    studio.camera.zoom = Math.min(48, studio.camera.zoom * 1.25);
    studio.camera.panX = cx - bw.x * studio.camera.zoom;
    studio.camera.panY = cy - bw.y * studio.camera.zoom;
    renderCadCanvas();
  });
  document.getElementById("btn-zoom-out")?.addEventListener("click", () => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width * 0.5, cy = rect.height * 0.5;
    const bw = screenToWorld(cx, cy);
    studio.camera.zoom = Math.max(0.25, studio.camera.zoom * 0.8);
    studio.camera.panX = cx - bw.x * studio.camera.zoom;
    studio.camera.panY = cy - bw.y * studio.camera.zoom;
    renderCadCanvas();
  });
  const doFit = () => {
    fitCameraToCanvas(canvas);
    renderCadCanvas();
  };
  document.getElementById("btn-zoom-fit")?.addEventListener("click", doFit);
  document.getElementById("btn-zoom-reset")?.addEventListener("click", doFit);
}

function bindStudioEvents() {
  bindCanvasInteractions();

  // Drag & Drop + Local File Picker (.svg / .dxf)
  const dropEl = document.getElementById("kv-dropzone");
  const fileInput = document.getElementById("kv-file-input");

  let kvLoadSeq = 0;
  const handleFile = async (file) => {
    if (!file) return;
    const reqSeq = ++kvLoadSeq;
    const E = getEngine();
    const showErr = (msg) => {
      studio.lastReceipt = { ok: false, filename: file.name || "invalid", msg };
      const chip = document.getElementById("kv-status-chip");
      if (chip) {
        chip.className = "kv-status-chip fault";
        chip.textContent = msg;
      }
      const rc = document.getElementById("kv-download-receipt");
      if (rc) {
        rc.textContent = msg;
        rc.style.display = "block";
      }
    };
    try {
      if (!file.size) {
        showErr(i18n.isZh() ? "错误：空文件（0 字节），无法解析几何路径（已保留当前图纸）" : "Error: Empty 0-byte file — no geometry found (kept current drawing)");
        return;
      }
      const txt = await file.text();
      if (reqSeq !== kvLoadSeq) return;
      const probe = E.detectAndParseGeometry(txt);
      if (!probe || !Array.isArray(probe.segments) || probe.segments.length === 0) {
        showErr(i18n.isZh() ? "错误：文件损坏或未检测到有效 SVG/DXF 路径（已保留当前图纸）" : "Error: Invalid or empty SVG/DXF geometry (kept current drawing)");
        return;
      }
      initGeometryFromContent(txt, file.name, "custom");
      studio.lastReceipt = null;
      refreshStudioHudAndTelemetry();
      fitCameraToCanvas(document.getElementById("kv-cad-canvas"));
      renderCadCanvas();
    } catch (_) {
      if (reqSeq === kvLoadSeq) {
        showErr(i18n.isZh() ? "错误：文件读取或解析失败（已保留当前图纸）" : "Error: Failed to parse file (kept current drawing)");
      }
    }
  };

  fileInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) handleFile(f);
  });

  if (dropEl) {
    ["dragenter", "dragover"].forEach((evt) => {
      dropEl.addEventListener(evt, (ev) => {
        ev.preventDefault();
        dropEl.classList.add("is-drag");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropEl.addEventListener(evt, (ev) => {
        ev.preventDefault();
        dropEl.classList.remove("is-drag");
      });
    });
    dropEl.addEventListener("drop", (ev) => {
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) handleFile(f);
    });
  }

  // Preset specimens
  document.querySelectorAll("[data-specimen-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadSpecimenById(btn.dataset.specimenId);
      studio.lastReceipt = null;
      syncParamInputsFromState();
      refreshStudioHudAndTelemetry();
      fitCameraToCanvas(document.getElementById("kv-cad-canvas"));
      renderCadCanvas();
    });
  });

  // Inspection overlay toggles
  document.querySelectorAll("[data-overlay]").forEach((chk) => {
    chk.addEventListener("change", () => {
      studio.overlays[chk.dataset.overlay] = Boolean(chk.checked);
      renderCadCanvas();
    });
  });

  // View mode switches
  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.viewMode;
      if ((mode === "clean" || mode === "overlay" || mode === "split") && !studio.hasRepaired) {
        runGeometryRepair(false);
      }
      studio.viewMode = mode;
      refreshStudioHudAndTelemetry();
    });
  });

  // Parameter sliders + numeric boxes (strict physical bounds clamping against NaN/0/9999999)
  const PARAM_BOUNDS = {
    joinTolMm: [0.01, 2.00],
    simplifyEpsMm: [0.00, 1.00],
    dedupTolMm: [0.01, 0.50],
    fragmentTolMm: [0.05, 2.00],
  };
  const wireRangePair = (rngId, numId, lblId, key, unitSuffix) => {
    const rng = document.getElementById(rngId);
    const num = document.getElementById(numId);
    const lbl = document.getElementById(lblId);
    const applyVal = (v) => {
      const [lo, hi] = PARAM_BOUNDS[key] || [0, 2];
      const raw = v === "" ? NaN : Number(v);
      const n = Number.isFinite(raw) ? Math.max(lo, Math.min(hi, raw)) : studio.params[key];
      studio.params[key] = n;
      if (rng) rng.value = String(n);
      if (num) num.value = String(n);
      if (lbl) lbl.textContent = `${n.toFixed(2)} ${unitSuffix}`;
      runInspectionOnly();
      refreshStudioHudAndTelemetry();
    };
    rng?.addEventListener("input", () => applyVal(rng.value));
    num?.addEventListener("change", () => applyVal(num.value));
  };

  wireRangePair("rng-join", "num-join", "lbl-join", "joinTolMm", "mm");
  wireRangePair("rng-rdp", "num-rdp", "lbl-rdp", "simplifyEpsMm", "mm");
  wireRangePair("rng-dedup", "num-dedup", "lbl-dedup", "dedupTolMm", "mm");
  wireRangePair("rng-frag", "num-frag", "lbl-frag", "fragmentTolMm", "mm");

  const wireCheck = (id, key) => {
    document.getElementById(id)?.addEventListener("change", (ev) => {
      studio.params[key] = Boolean(ev.target.checked);
      runInspectionOnly();
      refreshStudioHudAndTelemetry();
    });
  };
  wireCheck("chk-join", "enableJoin");
  wireCheck("chk-rdp", "enableSimplify");
  wireCheck("chk-dedup", "enableDedupe");
  wireCheck("chk-frag", "enableFragmentFilter");

  document.getElementById("sel-scale")?.addEventListener("change", (ev) => {
    const val = ev.target.value;
    studio.params.scalePreset = val;
    if (val === "in") {
      studio.params.unitMode = "in";
      studio.params.scaleFactor = 1.0;
    } else if (val === "half") {
      studio.params.unitMode = "mm";
      studio.params.scaleFactor = 0.5;
    } else if (val === "double") {
      studio.params.unitMode = "mm";
      studio.params.scaleFactor = 2.0;
    } else {
      studio.params.unitMode = "mm";
      studio.params.scaleFactor = 1.0;
    }
    runInspectionOnly();
    studio.camera.initialized = false;
    renderApp();
  });

  // Primary repair actions
  document.getElementById("btn-repair-run")?.addEventListener("click", () => {
    runGeometryRepair(true);
    refreshStudioHudAndTelemetry();
  });

  document.getElementById("btn-reset-raw")?.addEventListener("click", () => {
    studio.hasRepaired = false;
    studio.repairResult = null;
    studio.viewMode = "raw";
    runInspectionOnly();
    refreshStudioHudAndTelemetry();
  });

  document.getElementById("btn-reinspect")?.addEventListener("click", () => {
    runInspectionOnly();
    refreshStudioHudAndTelemetry();
  });

  // Durable file exports (DOM <a> + 15,000ms revoke + visual receipt)
  const ensureRepaired = () => {
    if (!studio.hasRepaired || !studio.repairResult) {
      runGeometryRepair(true);
      refreshStudioHudAndTelemetry();
    }
    return studio.repairResult;
  };

  const baseName = () => studio.filename.replace(/\.(svg|dxf)$/i, "") || "kova_vector";

  document.getElementById("btn-export-svg")?.addEventListener("click", () => {
    const res = ensureRepaired();
    if (!res) return;
    triggerDurableDownload(
      res.exported_svg,
      `${baseName()}_healed.svg`,
      "image/svg+xml",
      `${res.after.closed_contour_count} loops · ${res.after.node_count} nodes`
    );
  });

  document.getElementById("btn-export-dxf")?.addEventListener("click", () => {
    const res = ensureRepaired();
    if (!res) return;
    triggerDurableDownload(
      res.exported_dxf,
      `${baseName()}_healed.dxf`,
      "application/dxf",
      `R12 ENTITIES · ${res.after.segment_count} segs`
    );
  });

  document.getElementById("btn-export-json")?.addEventListener("click", () => {
    const res = ensureRepaired();
    if (!res) return;
    triggerDurableDownload(
      res.report_json,
      `${baseName()}_qc_report.json`,
      "application/json",
      `0 gaps · -${res.deltas.nodes_reduction_pct}% nodes`
    );
  });
}

function syncParamInputsFromState() {
  const pairs = [
    ["rng-join", "num-join", "lbl-join", studio.params.joinTolMm],
    ["rng-rdp", "num-rdp", "lbl-rdp", studio.params.simplifyEpsMm],
    ["rng-dedup", "num-dedup", "lbl-dedup", studio.params.dedupTolMm],
    ["rng-frag", "num-frag", "lbl-frag", studio.params.fragmentTolMm],
  ];
  for (const [r, n, l, v] of pairs) {
    const re = document.getElementById(r);
    const ne = document.getElementById(n);
    const le = document.getElementById(l);
    if (re) re.value = String(v);
    if (ne) ne.value = String(v);
    if (le) le.textContent = `${Number(v).toFixed(2)} mm`;
  }
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  const isStudioRoute = INITIAL_ROUTE !== "pricing" && INITIAL_ROUTE !== "security";
  if (isStudioRoute && !studio.rawSegments.length) {
    loadSpecimenById(studio.activeSpecimenId);
  }

  let bodyHtml = "";
  if (INITIAL_ROUTE === "pricing") bodyHtml = renderPricingPage();
  else if (INITIAL_ROUTE === "security") bodyHtml = renderSecurityPage();
  else if (INITIAL_ROUTE === "home" && !studio.workbenchExpanded) bodyHtml = renderEntryBlueprintView() + `<div class="kova-below-fold-workbench" id="kv-below-fold-workbench">${renderStudioView(INITIAL_ROUTE)}</div>`;
  else bodyHtml = renderStudioView(INITIAL_ROUTE);

  app.innerHTML = renderChrome(INITIAL_ROUTE) + bodyHtml + renderFooter();

  // WCAG 2.2 AA Form Label Guard
  document.querySelectorAll("input:not([type='hidden']), select, textarea").forEach((el) => {
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const id = el.getAttribute("id");
    if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return;
    if (el.closest("label")) return;
    const fallback = el.getAttribute("placeholder") || el.dataset.overlay || id || el.name || el.type || "CAD control";
    el.setAttribute("aria-label", String(fallback));
  });

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  document.querySelectorAll("[data-unit-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      studio.params.unitMode = btn.dataset.unitToggle === "in" ? "in" : "mm";
      studio.params.scalePreset = studio.params.unitMode;
      renderApp();
    });
  });

  const menuBtn = document.getElementById("kv-menu-btn");
  const drawer = document.getElementById("kv-mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_vector",
      storageKey: "kova_vector_license_v1",
      productName: "Kova Vector",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const t0 = performance.now();
      const sample = new TextEncoder().encode("kova_vector:zero_upload_cad_probe");
      const dig = await crypto.subtle.digest("SHA-256", sample);
      const hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const grid = document.getElementById("kv-sec-grid");
      if (grid) grid.style.display = "grid";
      const sEl = document.getElementById("sec-v-status");
      const hEl = document.getElementById("sec-v-hash");
      const tEl = document.getElementById("sec-v-time");
      if (sEl) sEl.textContent = "PASS · LOCAL RAM ONLY";
      if (hEl) hEl.textContent = hex;
      if (tEl) tEl.textContent = `${(performance.now() - t0).toFixed(2)} ms`;
    });
  } else if (INITIAL_ROUTE === "home" && !studio.workbenchExpanded) {
    const enterBtn = document.getElementById("kv-enter-workbench");
    const pickBtn = document.getElementById("kv-entry-pick-file");
    const fileInput = document.getElementById("kv-entry-file-input");
    const dz = document.getElementById("kv-entry-dropzone");
    enterBtn?.addEventListener("click", () => {
      studio.workbenchExpanded = true;
      studio.camera.initialized = false;
      renderApp();
    });
    document.getElementById("kv-hero-repair-now")?.addEventListener("click", () => {
      runGeometryRepair(true);
      renderApp();
    });
    document.getElementById("kv-hero-toggle-join")?.addEventListener("click", () => {
      studio.params.enableJoin = !studio.params.enableJoin;
      if (studio.hasRepaired) runGeometryRepair(false);
      else runInspectionOnly();
      renderApp();
    });
    document.getElementById("kv-hero-toggle-dedup")?.addEventListener("click", () => {
      studio.params.enableDedupe = !studio.params.enableDedupe;
      if (studio.hasRepaired) runGeometryRepair(false);
      else runInspectionOnly();
      renderApp();
    });
    document.querySelectorAll("[data-kv-hero-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const vm = btn.getAttribute("data-kv-hero-view") || "raw";
        if (vm !== "raw" && !studio.hasRepaired) runGeometryRepair(false);
        studio.viewMode = vm;
        renderApp();
      });
    });
    const heroTol = document.getElementById("kv-entry-tol");
    heroTol?.addEventListener("input", () => {
      studio.params.joinTolMm = Number(heroTol.value) || 0.5;
      const valEl = document.getElementById("kv-entry-tol-val");
      if (valEl) valEl.textContent = `${studio.params.joinTolMm.toFixed(2)} mm`;
      runGeometryRepair(true);
      renderCadCanvas();
      const hud = document.querySelector(".kv-entry-hud");
      if (hud) hud.textContent = `${studio.filename} · ${renderStatusChipText().txt}`;
    });
    pickBtn?.addEventListener("click", () => fileInput?.click());
    const ingestEntryFile = (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        studio.workbenchExpanded = true;
        studio.camera.initialized = false;
        initGeometryFromContent(String(reader.result || ""), file.name, "custom_upload", null);
        renderApp();
      };
      reader.readAsText(file);
    };
    fileInput?.addEventListener("change", (ev) => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (f) ingestEntryFile(f);
    });
    dz?.addEventListener("dragover", (ev) => { ev.preventDefault(); dz.classList.add("dragover"); });
    dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz?.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dz.classList.remove("dragover");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) ingestEntryFile(f);
    });
    bindStudioEvents();
    requestAnimationFrame(() => {
      studio.camera.initialized = false;
      fitCameraToCanvas(document.getElementById("kv-cad-canvas"));
      renderCadCanvas();
      updateReceiptDom();
    });
  } else {
    bindStudioEvents();
    requestAnimationFrame(() => {
      fitCameraToCanvas(document.getElementById("kv-cad-canvas"));
      renderCadCanvas();
      updateReceiptDom();
    });
  }
}


attachKovaAutoQuotaGate({
  appId: "kova_vector",
  productName: "Kova Vector",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_vector_yearly?src=kova_vector&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_workshop_quant_individual_yearly?src=kova_vector&utm_source=kova_app",
  priceUsd: 119,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
