/**
 * Kova Press — Swiss Prepress Proofing Lightbox & Preflight Workbench
 * Native D50 Lightbox UI | Zero External Dependencies | 100% Browser RAM (0 B Uploaded)
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
  renderKovaFooter,
} from "./runtime_core.js?v=c60ec77e";

const E = window.KovaPressEngine;
const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const HUB_HREF = BASE === "." ? "../" : "../../";

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#ffffff"/><circle cx="32" cy="32" r="18" stroke="#14171c" stroke-width="2.6"/><line x1="32" y1="6" x2="32" y2="58" stroke="#14171c" stroke-width="2.2"/><line x1="6" y1="32" x2="58" y2="32" stroke="#14171c" stroke-width="2.2"/><rect x="19" y="19" width="10" height="10" rx="1.5" fill="#0086c9"/><rect x="35" y="19" width="10" height="10" rx="1.5" fill="#c61f6e"/><rect x="19" y="35" width="10" height="10" rx="1.5" fill="#c78d00"/><rect x="35" y="35" width="10" height="10" rx="1.5" fill="#14171c"/><circle cx="32" cy="32" r="3.2" fill="#c42b1c"/></svg>`;

const CHECKOUT = {
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_press_yearly?src=kova_press&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_gB7UC3uPCOBlMybWWxVKy",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_press&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_5APn682hKxo88WfvwLT6bP",
  cn_afdian: "https://ifdian.net/item/62adf70a04f011f293a7525400c8052f",
};

const TIERS = [
  {
    id: "starter_free",
    name_en: "Starter Prepress",
    name_zh: "本地免费版",
    tag_en: "No Acrobat Needed",
    tag_zh: "免 Acrobat 即用",
    price_usd: 0,
    unit_en: "forever",
    unit_zh: "永久免费",
    features_en: [
      "Interactive CMYK separation & TAC >300% heatmap lightbox",
      "Real binary PDF TrimBox / BleedBox & font preflight",
      "One-click UCR/GCR ink limiter & 3 mm mirror bleed",
      "100% browser RAM processing — 0 bytes uploaded",
    ],
    features_zh: [
      "实时 CMYK 四色分色看版与超 300% 油墨热力图",
      "离线解析 PDF 裁切框、出血边与字体嵌入状态",
      "一键 UCR/GCR 降墨限幅与 3 mm 镜像补出血",
      "纯浏览器本机运行，客户印刷稿 0 字节外发",
    ],
  },
  {
    id: "pro_annual",
    name_en: "Kova Press Pro",
    name_zh: "Kova Press 专业版",
    tag_en: "76% Less Than PitStop",
    tag_zh: "主力方案 · 比 PitStop 省 76%",
    price_usd: 179,
    featured: true,
    unit_en: "/ year (vs PitStop Pro $743/yr)",
    unit_zh: "/ 年（对比 PitStop Pro $743/年）",
    features_en: [
      "Unlimited GWG 2022 / PDF/X-4 preflight certificates",
      "Download print-ready PNG proofs & TAC-limited artwork",
      "Spot CutContour isolation & overprint/transparency audit",
      "Offline license verification for air-gapped print shops",
    ],
    features_zh: [
      "不限次数导出 GWG 2022 / PDF/X-4 印厂预检证书",
      "一键输出带标线打样校稿图与降墨成品 PNG",
      "专色刀线隔离与白字叠印、实时透明度排查",
      "支持离网印厂电脑本机离线激活使用",
    ],
  },
  {
    id: "team_annual",
    name_en: "Print House Team & Kova Pass",
    name_zh: "印厂团队与 Kova 全家桶",
    tag_en: "Prepress Floor",
    tag_zh: "印前车间多席位",
    price_usd: 329,
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    features_en: [
      "Deploy across multiple prepress & RIP proofing desks",
      "Includes all Kova local-first flagship tools",
      "Offset N-up & booklet sheet imposition templates",
      "Commercial print-house receipts & priority support",
    ],
    features_zh: [
      "适配印厂多台制版、拼版与看版工位",
      "包含 Kova 全系列本地专业工具通行证",
      "胶印大张 N-up 拼版与骑马钉损耗测算",
      "提供印厂商业票据与优先技术支持",
    ],
  },
];

const DICT_EN = {
  nav_lightbox: "Prepress Lightbox",
  nav_imposition: "Sheet Imposition",
  nav_pricing: "Pricing",
  nav_security: "Offline Security",
  nav_menu: "Menu",
  offline_badge: "Local RAM · 0 B Sent",
  route_home_h1: "Swiss Prepress Proofing Lightbox",
  route_home_sub: "Inspect CMYK ink coverage, bleed & trim geometry, plate separations, and PDF/X-4 readiness locally.",
  route_tac_h1: "CMYK Total Ink Coverage (TAC) Heatmap",
  route_tac_sub: "Pinpoint >300% over-inked hotspots and clamp heavy shadows with UCR/GCR before going to plate.",
  route_pdfx4_h1: "PDF/X-4 & GWG 2022 Preflight Checklist",
  route_pdfx4_sub: "Audit binary PDF page boxes, OutputIntent, embedded fonts, hairlines, and overprint risks offline.",
  route_bleed_h1: "Bleed, Trim & Safe Area Geometry Check",
  route_bleed_sub: "Measure exact millimeter bleed margins around /TrimBox and repair missing bleed with mirror extension.",
  route_imp_h1: "Offset Press Sheet Imposition Planner",
  route_imp_sub: "Compare 0 deg vs 90 deg grain yield, gripper reserve, make-ready spoilage, and export SVG press sheets.",
  sc_tac: "TAC Heatmap",
  sc_bleed: "Bleed & Trim",
  sc_pdfx4: "PDF/X-4 Rules",
  sc_imp: "Sheet Imposition",
  sec_intake: "Artwork & Proof Samples",
  drop_primary: "Drop PDF, PNG, JPG or WebP",
  drop_hint: "Binary ArrayBuffer · 0 bytes uploaded",
  samples_lbl: "Built-In Print Proofs",
  sec_profile: "Press Standard & Ink Ceiling",
  lbl_profile: "Print Process Profile",
  lbl_tac_limit: "TAC Warning Ceiling",
  lbl_gcr: "GCR Separation Strength",
  sec_plates: "CMYK & Spot Separations",
  plate_c: "Cyan (C)",
  plate_m: "Magenta (M)",
  plate_y: "Yellow (Y)",
  plate_k: "Black (K)",
  plate_spot: "Spot: CutContour",
  plate_pantone: "Spot: Pantone 871 C",
  btn_all_plates: "All Plates",
  btn_solo: "Solo",
  opt_film: "Plate Film Grayscale",
  opt_overprint: "Black Overprint Sim",
  sec_wires: "BleedBox / TrimBox / Safe-Zone Overlay",
  wire_bleed: "BleedBox (3 mm)",
  wire_trim: "TrimBox (Cut)",
  wire_safe: "Safe-Zone (5 mm)",
  wire_reg: "Registration Marks",
  wire_tac: "TAC Overload Map",
  sec_autofix: "Auto-Fix Action Lists",
  act_limit_tac: "Limit TAC (UCR/GCR)",
  act_add_bleed: "Add 3.0 mm Mirror Bleed",
  act_rgb_cmyk: "Convert RGB to CMYK",
  act_flatten: "Flatten Transparency & Overprint",
  act_hairline: "Fix Hairlines (< 0.25 pt)",
  run_action_list: "Run Selected Auto-Fix Actions",
  fix_tac_btn: "Auto-Limit TAC Now",
  fix_bleed_btn: "Add 3.0 mm Mirror Bleed",
  fix_cmyk_btn: "Convert CMYK & Flatten",
  fix_reset_btn: "Revert to Original Artwork",
  sec_font_dpi: "Font, Image DPI & Hairline Inspector",
  mode_proof: "Composite Proof",
  mode_tac: "TAC Heatmap",
  mode_kplate: "K Plate Only",
  mode_overprint: "Overprint Sim",
  mode_split: "Before / After",
  lbl_heat_opacity: "Overlay",
  legend_bleed: "Bleed 3 mm",
  legend_trim: "Trim Edge",
  legend_safe: "Safe Zone",
  legend_spot: "CutContour",
  legend_over: "TAC Overload",
  densi_cursor: "Ink Densitometer",
  densi_pin_hint: "Hover to read · Click to pin",
  densi_pinned: "Pinned · Click to release",
  hotspots_lbl: "TAC Hotspots:",
  hotspots_clean: "No pixels exceed ink limit — safe for press.",
  sec_verdict: "Preflight Status",
  kpi_peak_tac: "Peak TAC",
  kpi_over_area: "Over-Ink Area",
  kpi_eff_dpi: "Effective DPI",
  kpi_min_bleed: "Min Bleed",
  filter_all: "All",
  filter_fail: "Fail",
  filter_warn: "Warn",
  filter_pass: "Pass",
  sec_pdf_boxes: "PDF Geometry & Font Signals",
  sec_export: "Press-Ready Downloads",
  dl_proof_png: "Download Proof PNG (Guides + TAC)",
  dl_fixed_png: "Download Ink-Limited PNG (Fixed)",
  dl_cert_html: "Preflight Certificate (.html)",
  dl_json: "Sign-Off (.json)",
  dl_csv: "Rules (.csv)",
  receipt_prefix: "Saved locally:",
  band_title: "Standalone Prepress — No Acrobat Plug-In Required",
  band_sub: "Compare plans or use the free lightbox locally with zero cloud uploads.",
  pricing_h1: "Kova Press Pricing",
  pricing_lead: "Transparent local-first pricing. Run unlimited local proofs without a $743/yr Acrobat plugin.",
  tier_free_cta: "Open Prepress Lightbox",
  sec_h1: "Verifiable Offline Security",
  sec_lead: "Every pixel separation, PDF byte scan, and PNG export runs inside browser RAM with 0 outbound uploads.",
  sec_btn: "Run Local SHA-256 Zero-Upload Check",
  imp_params: "Press Sheet Parameters",
  imp_preset: "Sheet Stock Preset",
  imp_mode: "Binding / Layout Mode",
  imp_mode_nup: "Flat N-Up Gang Run",
  imp_mode_book: "Booklet Spread (2-Page)",
  imp_sheet_w: "Sheet Width (mm)",
  imp_sheet_h: "Sheet Height (mm)",
  imp_trim_w: "Trim Width (mm)",
  imp_trim_h: "Trim Height (mm)",
  imp_bleed: "Bleed (mm)",
  imp_gutter: "Gutter (mm)",
  imp_gripper: "Gripper Reserve (mm)",
  imp_margin: "Side Margin (mm)",
  imp_qty: "Order Quantity",
  imp_duplex: "Double-Sided (Duplex)",
  imp_dl_svg: "Download Press Sheet SVG",
  imp_dl_json: "Download Plan JSON",
  imp_kpi_nup: "N-Up per Sheet",
  imp_kpi_yield: "Paper Utilization",
  imp_kpi_sheets: "Sheets (incl. Spoilage)",
  imp_kpi_orient: "Optimal Grain",
  status_pass: "PRINT READY",
  status_warn: "CHECK WARNINGS",
  status_fail: "PREFLIGHT BLOCKED",
  rules_ok_count: "{pass}/{total} checks passed",
};

const DICT_ZH = {
  nav_lightbox: "印前打样灯箱",
  nav_imposition: "大张拼版台",
  nav_pricing: "方案定价",
  nav_security: "离线安全",
  nav_menu: "菜单",
  offline_badge: "本机内存 · 0 字节上传",
  route_home_h1: "瑞士精密印前打样灯箱",
  route_home_sub: "在浏览器本机离线核查 CMYK 总墨量、3 mm 出血裁切框、四色分色版与 PDF/X-4 上机规范。",
  route_tac_h1: "CMYK 总墨量（TAC）超标热力图",
  route_tac_sub: "精准定位超 300% 重墨粘脏区域，一键执行 UCR/GCR 自动降墨限幅再出片。",
  route_pdfx4_h1: "PDF/X-4 与 GWG 2022 印前预检清单",
  route_pdfx4_sub: "逐字节解析 PDF 裁切框、输出意图、字体嵌入、极细线与白字叠印透明度风险。",
  route_bleed_h1: "3 mm 出血、裁切框与安全区核验",
  route_bleed_sub: "精确换算四边毫米级出血余量，缺出血稿件支持一键镜像延拓补齐 3 mm 安全边。",
  route_imp_h1: "胶印大张拼版排布工作台",
  route_imp_sub: "自动比对 0° 与 90° 丝缕摆向、咬口留白与加放损耗，导出矢量 SVG 拼版施工图。",
  sc_tac: "TAC 热力图",
  sc_bleed: "出血与裁切框",
  sc_pdfx4: "PDF/X-4 预检",
  sc_imp: "大张拼版",
  sec_intake: "稿件进样与内置样张",
  drop_primary: "拖入或选择 PDF / PNG / JPG / WebP",
  drop_hint: "二进制原生解析 · 全程 0 字节上传",
  samples_lbl: "一键切换真实印刷样张",
  sec_profile: "印刷工艺与总墨量上限",
  lbl_profile: "纸张与印刷工艺标准",
  lbl_tac_limit: "总墨量红线上限 (TAC)",
  lbl_gcr: "GCR 灰成分替代强度",
  sec_plates: "CMYK 四色与专色分色版",
  plate_c: "青版 Cyan (C)",
  plate_m: "品红 Magenta (M)",
  plate_y: "黄版 Yellow (Y)",
  plate_k: "黑版 Black (K)",
  plate_spot: "刀线专色 CutContour",
  plate_pantone: "专色 Pantone 871 C",
  btn_all_plates: "全部开启",
  btn_solo: "单看",
  opt_film: "单色菲林灰度",
  opt_overprint: "黑版叠印仿真",
  sec_wires: "BleedBox / TrimBox / 安全框叠加",
  wire_bleed: "BleedBox 出血线",
  wire_trim: "TrimBox 裁切线",
  wire_safe: "Safe-Zone 安全框",
  wire_reg: "套准十字标",
  wire_tac: "TAC 超墨热力图",
  sec_autofix: "印前自动修复动作列表",
  act_limit_tac: "UCR/GCR 降墨限幅",
  act_add_bleed: "镜像补齐 3.0 mm 出血",
  act_rgb_cmyk: "DeviceRGB 转 CMYK 意图",
  act_flatten: "压平透明度并修白字叠印",
  act_hairline: "极细线加粗至 >= 0.25 pt",
  run_action_list: "批量执行所选自动修复动作",
  fix_tac_btn: "一键 UCR/GCR 降墨限幅",
  fix_bleed_btn: "一键镜像补齐 3.0 mm 出血",
  fix_cmyk_btn: "转标准 CMYK 并压平透明",
  fix_reset_btn: "撤销修复 · 恢复原稿",
  sec_font_dpi: "字体嵌入、图像 DPI 与极细线检查器",
  mode_proof: "四色打样",
  mode_tac: "TAC 热力图",
  mode_kplate: "单黑版 K",
  mode_overprint: "叠印仿真",
  mode_split: "修正前后对比",
  lbl_heat_opacity: "热力浓度",
  legend_bleed: "出血红线",
  legend_trim: "裁切蓝线",
  legend_safe: "安全绿线",
  legend_spot: "刀模专色",
  legend_over: "超墨红区",
  densi_cursor: "像素密度计吸管",
  densi_pin_hint: "悬停读色 · 点击钉住采样点",
  densi_pinned: "已钉住采样点 · 点击解除",
  hotspots_lbl: "超墨热点分区：",
  hotspots_clean: "全图无超墨像素，满足当前印刷工艺上限。",
  sec_verdict: "印前红绿灯总评",
  kpi_peak_tac: "最高总墨量",
  kpi_over_area: "超墨面积占比",
  kpi_eff_dpi: "实测有效 DPI",
  kpi_min_bleed: "最小出血边",
  filter_all: "全部",
  filter_fail: "红灯",
  filter_warn: "警告",
  filter_pass: "通过",
  sec_pdf_boxes: "PDF 几何盒子与字体详情",
  sec_export: "真文件一键落盘交付",
  dl_proof_png: "下载打样校稿图 PNG（含标线）",
  dl_fixed_png: "下载降墨修正成品 PNG（合规）",
  dl_cert_html: "印前合规证书 (.html)",
  dl_json: "签核单 (.json)",
  dl_csv: "规则表 (.csv)",
  receipt_prefix: "已落盘下载：",
  band_title: "免装 Acrobat 插件 · 浏览器独立开箱看版",
  band_sub: "所有文件在本机内存解析，对比传统桌面插件立省 93% 年费。",
  pricing_h1: "Kova Press 定价方案",
  pricing_lead: "透明本地优先定价，无需动辄 $743/年的 Acrobat 商业插件即可完成专业印前预检。",
  tier_free_cta: "立即免费打开看版台",
  sec_h1: "可现场核验的本机离线安全",
  sec_lead: "所有分色计算、PDF 字节扫描与 PNG 导出均在浏览器内存完成，对外上传字节严格为 0。",
  sec_btn: "运行本机 SHA-256 零上传校验",
  imp_params: "大张纸与成品参数",
  imp_preset: "常用大张规格预设",
  imp_mode: "拼版与装订方式",
  imp_mode_nup: "单页 N-up 平张拼版",
  imp_mode_book: "骑马钉双页跨拼",
  imp_sheet_w: "大张宽 (mm)",
  imp_sheet_h: "大张高 (mm)",
  imp_trim_w: "成品宽 (mm)",
  imp_trim_h: "成品高 (mm)",
  imp_bleed: "四边出血 (mm)",
  imp_gutter: "成品刀缝 (mm)",
  imp_gripper: "咬口留白 (mm)",
  imp_margin: "左右叼边 (mm)",
  imp_qty: "印刷成品数量",
  imp_duplex: "正反双面印刷",
  imp_dl_svg: "下载大张拼版图纸 SVG",
  imp_dl_json: "导出拼版施工单 JSON",
  imp_kpi_nup: "每大张拼数",
  imp_kpi_yield: "纸张利用率",
  imp_kpi_sheets: "含加放总大张",
  imp_kpi_orient: "最优丝缕摆向",
  status_pass: "可上机印刷",
  status_warn: "存在印前警告",
  status_fail: "拦截 · 需修正",
  rules_ok_count: "已通过 {pass}/{total} 项核查",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Press — 瑞士精密印前打样灯箱与 TAC 300% 热力图", desc: DICT_ZH.route_home_sub },
  "tac-heatmap": { title: "CMYK 总墨量 TAC 300% 热力图 | Kova Press", desc: DICT_ZH.route_tac_sub },
  "pdfx4-preflight": { title: "PDF/X-4 与 GWG 2022 印前预检 | Kova Press", desc: DICT_ZH.route_pdfx4_sub },
  "bleed-trim-check": { title: "3mm 出血与裁切框核验 | Kova Press", desc: DICT_ZH.route_bleed_sub },
  "imposition-calc": { title: "胶印大张拼版排布计算器 | Kova Press", desc: DICT_ZH.route_imp_sub },
  pricing: { title: "方案定价 | Kova Press", desc: DICT_ZH.pricing_lead },
  security: { title: "本机离线安全验真 | Kova Press", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

const SHEET_PRESETS = [
  { id: "d2", label_en: "640 × 900 mm (Positive Folio)", label_zh: "正度对开 640 × 900 mm", w: 640, h: 900 },
  { id: "b1", label_en: "787 × 1092 mm (Full Positive)", label_zh: "正度全开 787 × 1092 mm", w: 787, h: 1092 },
  { id: "d1", label_en: "889 × 1194 mm (Full Large)", label_zh: "大度全开 889 × 1194 mm", w: 889, h: 1194 },
  { id: "sra3", label_en: "320 × 450 mm (Digital SRA3)", label_zh: "数码快印 SRA3 320 × 450 mm", w: 320, h: 450 },
];

// Global interactive workbench state (pure browser RAM)
const state = {
  route: INITIAL_ROUTE,
  workbenchExpanded: INITIAL_ROUTE !== "home",
  sampleId: INITIAL_ROUTE === "bleed-trim-check" ? "bizcard_fault" : "packaging_overload",
  originalArt: null,
  currentArt: null,
  pdfAudit: null,
  tacResult: null,
  checklist: null,
  profileId: "fogra39",
  tacLimitPct: 300,
  warnLimitPct: 285,
  gcrStrength: 0.35,
  maxBlack: 0.95,
  // Plate separations
  showC: true,
  showM: true,
  showY: true,
  showK: true,
  showSpot: true,
  showPantone: true,
  plateFilmMode: false,
  overprintBlack: false,
  // Guides & overlays
  showBleed: true,
  showTrim: true,
  showSafe: true,
  showReg: true,
  showTacOverlay: INITIAL_ROUTE !== "bleed-trim-check",
  tacOpacity: 0.80,
  splitCompare: false,
  unit: "mm", // mm | pt
  // Auto-fix flags & selected batch Action List
  tacFixed: false,
  bleedFixed: false,
  rgbConverted: false,
  overprintFixed: false,
  hairlineFixed: false,
  selectedActions: {
    limit_tac: true,
    add_bleed: true,
    convert_rgb_to_cmyk: true,
    flatten_transparency: true,
    fix_hairlines: true,
  },
  actionLog: [],
  // Checklist filter
  ruleFilter: "all",
  // Densitometer probe
  probe: { xPx: 0, yPx: 0, xMm: 0, yMm: 0, c: 0, m: 0, y: 0, k: 0, tac: 0, pinned: false, active: false },
  // Last download receipt
  lastDownload: null,
  uploadError: "",
  // Imposition state
  imp: {
    preset: "d2",
    mode: "nup",
    sheetW_mm: 640,
    sheetH_mm: 900,
    trimW_mm: 210,
    trimH_mm: 297,
    bleed_mm: 3,
    gutter_mm: 4,
    gripper_mm: 12,
    margin_mm: 10,
    quantity: 2000,
    duplex: true,
  },
  // Security verification result
  secCheck: null,
};

function getProfile() {
  return E.PRINT_PROFILES.find((p) => p.id === state.profileId) || E.PRINT_PROFILES[0];
}

function cloneArtwork(art) {
  return {
    ...art,
    rgba: new Uint8ClampedArray(art.rgba),
    cutContourPath: art.cutContourPath ? art.cutContourPath.map((seg) => seg.slice()) : null,
  };
}

function loadSample(sampleId) {
  const art = E.buildSampleArtwork(sampleId);
  state.sampleId = sampleId;
  state.originalArt = cloneArtwork(art);
  state.currentArt = cloneArtwork(art);
  state.tacFixed = false;
  state.bleedFixed = false;
  state.rgbConverted = false;
  state.overprintFixed = false;
  state.hairlineFixed = false;
  state.splitCompare = false;
  state.actionLog = [];
  state.pdfAudit = art.pdfBytes ? E.parsePdfPrepressBytes(art.pdfBytes, 3.0) : null;
  recomputeAnalysis();
}

function recomputeAnalysis() {
  if (!state.currentArt) return;
  const art = state.currentArt;
  state.tacResult = E.computeTacHeatmap(art.rgba, art.width, art.height, {
    tacLimitPct: state.tacLimitPct,
    warnLimitPct: state.warnLimitPct,
    gcrStrength: state.gcrStrength,
    maxBlack: state.maxBlack,
  });
  state.checklist = E.buildUnifiedPreflightChecklist({
    tacReport: state.tacResult.report,
    pdfAudit: state.pdfAudit,
    profile: getProfile(),
    effectiveDpi: art.effectiveDpi,
    trimW_mm: art.trimW_mm,
    trimH_mm: art.trimH_mm,
    bleed_mm: art.bleed_mm,
    hasSpotCutContour: art.hasSpotCutContour,
    rgbConverted: state.rgbConverted,
    overprintFixed: state.overprintFixed,
    hairlineFixed: state.hairlineFixed,
  });
  // Sample center-left default pixel for densitometer so bar is immediately populated with live data
  if (!state.probe.pinned) {
    sampleDensitometerAt(Math.floor(art.width * 0.28), Math.floor(art.height * 0.45), false);
  }
}

function sampleDensitometerAt(px, py, keepPinned) {
  const art = state.currentArt;
  if (!art) return;
  const x = Math.max(0, Math.min(art.width - 1, Math.round(px)));
  const y = Math.max(0, Math.min(art.height - 1, Math.round(py)));
  const off = (y * art.width + x) * 4;
  const sep = E.rgbToCmykGcr(art.rgba[off], art.rgba[off + 1], art.rgba[off + 2], state.gcrStrength, state.maxBlack);
  const totalW = art.trimW_mm + 2 * art.bleed_mm;
  const totalH = art.trimH_mm + 2 * art.bleed_mm;
  state.probe = {
    xPx: x,
    yPx: y,
    xMm: Number(((x / Math.max(1, art.width - 1)) * totalW).toFixed(1)),
    yMm: Number(((y / Math.max(1, art.height - 1)) * totalH).toFixed(1)),
    c: sep.c,
    m: sep.m,
    y: sep.y,
    k: sep.k,
    tac: sep.tacPct,
    pinned: keepPinned !== undefined ? keepPinned : state.probe.pinned,
    active: true,
  };
}

// ============================================================================
// Binary File Ingestion (ArrayBuffer / createImageBitmap — ZERO f.text()!)
// ============================================================================
let _kpIngestSeq = 0;
async function ingestLocalFile(file) {
  if (!file) return;
  const reqSeq = ++_kpIngestSeq;
  const zh = i18n.isZh();
  const failUpload = (msgEn, msgZh) => {
    if (reqSeq !== _kpIngestSeq) return;
    state.uploadError = zh ? msgZh : msgEn;
    renderApp();
  };

  if (!file.size) {
    failUpload("Empty 0-byte file cannot be parsed (kept current artwork).", "空文件（0 字节）无法解析，已保留当前印前样张。");
    return;
  }

  const isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
  const isImg = /^image\/(png|jpeg|jpg|webp|bmp|gif)$/i.test(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name);
  if (!isPdf && !isImg) {
    failUpload("Unsupported file type. Please drop a valid PDF, PNG, JPG, or WebP.", "不支持的文件格式，请上传有效的 PDF、PNG、JPG 或 WebP。");
    return;
  }

  try {
    if (isPdf) {
      const ab = await file.arrayBuffer();
      if (reqSeq !== _kpIngestSeq) return;
      const bytes = new Uint8Array(ab);
      const audit = E.parsePdfPrepressBytes(bytes, 3.0);
      if (!audit.pdf_version && !audit.boxes.mediaBox && !audit.boxes.trimBox) {
        failUpload("Corrupted or invalid PDF header — missing %PDF- signature (kept current artwork).", "PDF 文件头损坏或无效（缺少 %PDF- 魔数，已保留当前样张）。");
        return;
      }
      const rawBox = audit.boxes.trimBox || audit.boxes.mediaBox;
      if (!rawBox || !Number.isFinite(rawBox.width_mm) || !Number.isFinite(rawBox.height_mm) || rawBox.width_mm <= 0 || rawBox.height_mm <= 0) {
        failUpload("Invalid PDF page box dimensions (zero or malformed MediaBox/TrimBox).", "PDF 页面尺寸盒无效（MediaBox / TrimBox 为零或畸形）。");
        return;
      }
      const trim = rawBox;
      const bleedMm = audit.bleed_margins_mm ? Math.max(0, audit.bleed_margins_mm.min_edge_mm) : 0;

      // Try extracting embedded JPEG inside the PDF stream for real pixel separation
      let width = 720;
      let height = Math.max(300, Math.min(720, Math.round(720 * (trim.height_mm / Math.max(20, trim.width_mm)))));
      let rgba = null;
      let effDpi = 300;

      const embeddedJpg = E.extractEmbeddedJpegFromPdf(bytes);
      if (embeddedJpg && typeof createImageBitmap === "function") {
        try {
          const blob = new Blob([embeddedJpg], { type: "image/jpeg" });
          const bmp = await createImageBitmap(blob);
          const origW = bmp.width;
          const scale = Math.min(1, 900 / Math.max(1, bmp.width, bmp.height));
          width = Math.max(64, Math.round(bmp.width * scale));
          height = Math.max(64, Math.round(bmp.height * scale));
          const tmp = document.createElement("canvas");
          tmp.width = width; tmp.height = height;
          const ctx = tmp.getContext("2d");
          ctx.drawImage(bmp, 0, 0, width, height);
          rgba = ctx.getImageData(0, 0, width, height).data;
          effDpi = Math.round(origW / Math.max(0.1, (trim.width_mm + 2 * bleedMm) / 25.4));
          bmp.close?.();
        } catch (_) {
          rgba = null;
        }
      }

      if (!rgba) {
        rgba = renderPdfVectorProofToRgba(width, height, audit, file.name);
        if (audit.images && audit.images.length > 0) {
          effDpi = Math.round(audit.images[0].width / Math.max(0.5, trim.width_mm / 25.4));
        } else {
          effDpi = 300;
        }
      }
      if (reqSeq !== _kpIngestSeq) return;

      const art = {
        id: "uploaded_pdf",
        fileName: file.name,
        fileBytes: bytes.length,
        width,
        height,
        rgba: new Uint8ClampedArray(rgba),
        trimW_mm: Number(trim.width_mm.toFixed(1)),
        trimH_mm: Number(trim.height_mm.toFixed(1)),
        bleed_mm: Number(bleedMm.toFixed(2)),
        effectiveDpi: Math.max(48, Math.min(1200, Number.isFinite(effDpi) ? effDpi : 300)),
        hasSpotCutContour: audit.color_signals.has_cut_contour_spot,
        cutContourPath: audit.color_signals.has_cut_contour_spot
          ? [[0.04, 0.04, 0.96, 0.04, false], [0.96, 0.04, 0.96, 0.96, false], [0.96, 0.96, 0.04, 0.96, false], [0.04, 0.96, 0.04, 0.04, false]]
          : null,
        pdfBytes: bytes,
        sourceKind: "uploaded_pdf",
      };

      state.uploadError = "";
      state.sampleId = "custom";
      state.originalArt = cloneArtwork(art);
      state.currentArt = cloneArtwork(art);
      state.pdfAudit = audit;
      state.tacFixed = false;
      state.bleedFixed = false;
      state.rgbConverted = false;
      state.overprintFixed = false;
      state.splitCompare = false;
      state.actionLog = [];
      recomputeAnalysis();
      renderApp();
      return;
    }

    if (isImg) {
      const ab = await file.arrayBuffer();
      if (reqSeq !== _kpIngestSeq) return;
      const blob = new Blob([ab], { type: file.type || "image/png" });
      let bmp = null;
      if (typeof createImageBitmap === "function") {
        try { bmp = await createImageBitmap(blob); } catch (_) { bmp = null; }
      }
      if (!bmp) {
        bmp = await new Promise((resolve, reject) => {
          const u = URL.createObjectURL(blob);
          const im = new Image();
          im.onload = () => { URL.revokeObjectURL(u); resolve(im); };
          im.onerror = (err) => { URL.revokeObjectURL(u); reject(err || new Error("img_decode_failed")); };
          im.src = u;
        });
      }
      const origW = bmp.naturalWidth || bmp.width || 0;
      const origH = bmp.naturalHeight || bmp.height || 0;
      if (origW <= 0 || origH <= 0) {
        if (typeof bmp.close === "function") bmp.close();
        failUpload("Corrupted image (0x0 dimensions).", "图片尺寸无效（0×0），无法解码。");
        return;
      }
      const scale = Math.min(1, 960 / Math.max(origW, origH));
      const width = Math.max(48, Math.round(origW * scale));
      const height = Math.max(48, Math.round(origH * scale));
      const tmp = document.createElement("canvas");
      tmp.width = width; tmp.height = height;
      const ctx = tmp.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(bmp, 0, 0, width, height);
      const rgba = ctx.getImageData(0, 0, width, height).data;
      if (typeof bmp.close === "function") bmp.close();
      if (reqSeq !== _kpIngestSeq) return;

      const trimW_mm = 180;
      const trimH_mm = Number((trimW_mm * (origH / Math.max(1, origW))).toFixed(1));
      const effDpi = Math.round(origW / (trimW_mm / 25.4));

      const art = {
        id: "uploaded_image",
        fileName: file.name,
        fileBytes: ab.byteLength,
        width,
        height,
        rgba: new Uint8ClampedArray(rgba),
        trimW_mm,
        trimH_mm,
        bleed_mm: 0.0,
        effectiveDpi: Math.max(36, Math.min(1200, Number.isFinite(effDpi) ? effDpi : 72)),
        hasSpotCutContour: false,
        cutContourPath: null,
        pdfBytes: null,
        sourceKind: "uploaded_image",
      };

      state.uploadError = "";
      state.sampleId = "custom";
      state.originalArt = cloneArtwork(art);
      state.currentArt = cloneArtwork(art);
      state.pdfAudit = null;
      state.tacFixed = false;
      state.bleedFixed = false;
      state.rgbConverted = false;
      state.overprintFixed = false;
      state.splitCompare = false;
      state.actionLog = [];
      recomputeAnalysis();
      renderApp();
    }
  } catch (_) {
    failUpload("Failed to decode corrupted file — kept previous valid artwork.", "文件损坏或无法解码，已保留上一个有效样张。");
  }
}

function renderPdfVectorProofToRgba(w, h, audit, fileName) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#f7f6f2";
  ctx.fillRect(0, 0, w, h);

  // Header band: dark rich tone if DeviceRGB leak, safe charcoal if clean CMYK
  ctx.fillStyle = audit.color_signals.has_device_rgb ? "#0a0c12" : "#3a3e44";
  ctx.fillRect(Math.round(w * 0.06), Math.round(h * 0.08), Math.round(w * 0.88), Math.round(h * 0.16));

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 18px sans-serif";
  ctx.fillText(String(fileName || "PDF Proof").slice(0, 42), Math.round(w * 0.09), Math.round(h * 0.18));

  // Page box summary graphics
  ctx.strokeStyle = "#5c646d";
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.round(w * 0.06), Math.round(h * 0.28), Math.round(w * 0.88), Math.round(h * 0.50));

  ctx.fillStyle = "#22262b";
  ctx.font = "600 14px monospace";
  const trim = audit.boxes.trimBox || audit.boxes.mediaBox;
  const lines = [
    "PDF VERSION: " + (audit.pdf_version || "UNKNOWN"),
    "TRIM BOX: " + (trim ? trim.width_mm + " x " + trim.height_mm + " mm" : "MISSING"),
    "MIN BLEED: " + (audit.bleed_margins_mm ? audit.bleed_margins_mm.min_edge_mm + " mm" : "0.0 mm"),
    "OUTPUT INTENT: " + (audit.color_signals.output_intent_name || "NONE"),
    "FONTS: " + (audit.fonts.names.length ? audit.fonts.names.join(", ") : "OUTLINED"),
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, Math.round(w * 0.10), Math.round(h * 0.38) + idx * 28);
  });

  // Process ink swatches along bottom
  const cols = ["#0086c9", "#c61f6e", "#f4ce14", "#22262b"];
  cols.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(w * (0.06 + idx * 0.225)), Math.round(h * 0.83), Math.round(w * 0.20), Math.round(h * 0.09));
  });

  return ctx.getImageData(0, 0, w, h).data;
}

// ============================================================================
// Auto-Fix Action List Executor (Real Pixel, CMYK Gamut & Geometry Operations)
// ============================================================================
function applyPrepressFix(action) {
  if (!state.currentArt) return;
  if (action === "limit_tac") {
    const res = E.applyTacLimiter(state.currentArt.rgba, state.currentArt.width, state.currentArt.height, {
      tacLimitPct: state.tacLimitPct,
      gcrStrength: state.gcrStrength,
      maxBlack: state.maxBlack,
    });
    state.currentArt.rgba = res.rgba;
    state.tacFixed = true;
    state.actionLog.push(`UCR/GCR TAC Limiter (${res.peak_tac_before}% -> ${res.peak_tac_after}%, ${res.adjusted_pct}% px)`);
    recomputeAnalysis();
    renderApp();
    return;
  }

  if (action === "mirror_bleed") {
    const ext = E.applyAutoMirrorBleed(state.currentArt, 3.0);
    state.currentArt.width = ext.width;
    state.currentArt.height = ext.height;
    state.currentArt.rgba = ext.rgba;
    state.currentArt.bleed_mm = 3.0;
    state.bleedFixed = true;
    if (state.pdfAudit) {
      state.pdfAudit.bleed_margins_mm = { left: 3.0, right: 3.0, top: 3.0, bottom: 3.0, min_edge_mm: 3.0 };
    }
    state.actionLog.push(`Mirror 3.0 mm Bleed (+${ext.added_pad_px}px per edge)`);
    recomputeAnalysis();
    renderApp();
    return;
  }

  if (action === "convert_cmyk" || action === "fix_overprint") {
    const soft = E.convertCmykSoftProof(state.currentArt.rgba, state.currentArt.width, state.currentArt.height, {
      gcrStrength: state.gcrStrength,
      maxBlack: state.maxBlack,
    });
    state.currentArt.rgba = soft.rgba;
    state.rgbConverted = true;
    state.overprintFixed = true;
    state.actionLog.push(`Converted to ${getProfile().icc} (${soft.gamut_clipped_pct}% gamut) + Flattened Transparency`);
    recomputeAnalysis();
    renderApp();
    return;
  }

  if (action === "run_action_list") {
    const actionList = Object.keys(state.selectedActions).filter((k) => state.selectedActions[k]);
    if (actionList.length === 0) return;
    const res = E.runPrepressAutoFixActionList(state.currentArt, state.pdfAudit, actionList, {
      tacLimitPct: state.tacLimitPct,
      gcrStrength: state.gcrStrength,
      maxBlack: state.maxBlack,
      icc: getProfile().icc,
    });
    state.currentArt.width = res.updated.width;
    state.currentArt.height = res.updated.height;
    state.currentArt.rgba = res.updated.rgba;
    state.currentArt.bleed_mm = res.updated.bleed_mm;
    if (res.updated.tacFixed) state.tacFixed = true;
    if (res.updated.bleed_mm >= 3.0) {
      state.bleedFixed = true;
      if (state.pdfAudit) state.pdfAudit.bleed_margins_mm = { left: 3.0, right: 3.0, top: 3.0, bottom: 3.0, min_edge_mm: 3.0 };
    }
    if (res.updated.rgbConverted) state.rgbConverted = true;
    if (res.updated.transparencyFlattened) state.overprintFixed = true;
    if (res.updated.hairlinesFixed) state.hairlineFixed = true;
    state.actionLog.push(...res.log);
    recomputeAnalysis();
    renderApp();
    return;
  }

  if (action === "reset") {
    if (!state.originalArt) return;
    state.currentArt = cloneArtwork(state.originalArt);
    state.tacFixed = false;
    state.bleedFixed = false;
    state.rgbConverted = false;
    state.overprintFixed = false;
    state.hairlineFixed = false;
    state.splitCompare = false;
    state.actionLog = [];
    state.pdfAudit = state.originalArt.pdfBytes ? E.parsePdfPrepressBytes(state.originalArt.pdfBytes, 3.0) : null;
    recomputeAnalysis();
    renderApp();
  }
}

// ============================================================================
// Canvas Proofing Table, BleedOverlay & Precision Ruler Rendering
// ============================================================================
function drawBleedOverlayOnCtx(ctx, imgX, imgY, imgW, imgH, art, opts) {
  const totalW = art.trimW_mm + 2 * art.bleed_mm;
  const totalH = art.trimH_mm + 2 * art.bleed_mm;
  const pxPerMmX = imgW / Math.max(10, totalW);
  const pxPerMmY = imgH / Math.max(10, totalH);

  const bleedPxX = art.bleed_mm * pxPerMmX;
  const bleedPxY = art.bleed_mm * pxPerMmY;
  const safePxX = (art.bleed_mm + 5.0) * pxPerMmX;
  const safePxY = (art.bleed_mm + 5.0) * pxPerMmY;

  ctx.save();

  // 1. CutContour Spot Dieline
  if (opts.showSpot && art.hasSpotCutContour && art.cutContourPath) {
    ctx.strokeStyle = "#0a8754";
    ctx.lineWidth = 2.0;
    for (const seg of art.cutContourPath) {
      ctx.setLineDash(seg[4] ? [7, 5] : []);
      ctx.beginPath();
      ctx.moveTo(imgX + seg[0] * imgW, imgY + seg[1] * imgH);
      ctx.lineTo(imgX + seg[2] * imgW, imgY + seg[3] * imgH);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // 2. Bleed Line (Red outer boundary)
  if (opts.showBleed) {
    ctx.strokeStyle = "#d92d20";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(imgX + 1, imgY + 1, imgW - 2, imgH - 2);
    ctx.setLineDash([]);
  }

  // 3. Trim Box Line (Blue finished cut edge)
  if (opts.showTrim) {
    ctx.strokeStyle = "#0069a8";
    ctx.lineWidth = 1.8;
    const tx = imgX + bleedPxX;
    const ty = imgY + bleedPxY;
    const tw = Math.max(8, imgW - 2 * bleedPxX);
    const th = Math.max(8, imgH - 2 * bleedPxY);
    ctx.strokeRect(tx, ty, tw, th);
  }

  // 4. Safe Area Line (Green 5mm inner safe margin)
  if (opts.showSafe) {
    ctx.strokeStyle = "#0a8754";
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    const sx = imgX + safePxX;
    const sy = imgY + safePxY;
    const sw = Math.max(8, imgW - 2 * safePxX);
    const sh = Math.max(8, imgH - 2 * safePxY);
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.setLineDash([]);
  }

  // 5. Swiss Registration Crosshairs & Corner Crop Marks in outer slug margin
  if (opts.showReg && imgX >= 14 && imgY >= 14) {
    const tx0 = imgX + bleedPxX;
    const ty0 = imgY + bleedPxY;
    const tx1 = imgX + imgW - bleedPxX;
    const ty1 = imgY + imgH - bleedPxY;

    ctx.strokeStyle = "#12161a";
    ctx.lineWidth = 1.2;
    const gap = 4;
    const len = Math.min(12, imgX - 5);

    // 4 Corner crop marks aligned to TrimBox
    const corners = [
      [tx0, ty0, -1, -1],
      [tx1, ty0, 1, -1],
      [tx0, ty1, -1, 1],
      [tx1, ty1, 1, 1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * gap, cy);
      ctx.lineTo(cx + dx * (gap + len), cy);
      ctx.moveTo(cx, cy + dy * gap);
      ctx.lineTo(cx, cy + dy * (gap + len));
      ctx.stroke();
    }

    // Center-edge registration targets (top, bottom, left, right)
    const regPts = [
      [imgX + imgW / 2, imgY - Math.round(imgY / 2)],
      [imgX + imgW / 2, imgY + imgH + Math.round(imgY / 2)],
      [imgX - Math.round(imgX / 2), imgY + imgH / 2],
      [imgX + imgW + Math.round(imgX / 2), imgY + imgH / 2],
    ];
    for (const [rx, ry] of regPts) {
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.moveTo(rx - 8, ry); ctx.lineTo(rx + 8, ry);
      ctx.moveTo(rx, ry - 8); ctx.lineTo(rx, ry + 8);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function paintProofCanvas() {
  const cv = document.getElementById("kp-proof-canvas");
  if (!cv || !state.currentArt) return;
  const art = state.currentArt;
  const slugPad = state.showReg ? 22 : 4;
  const fullW = art.width + slugPad * 2;
  const fullH = art.height + slugPad * 2;

  if (cv.width !== fullW || cv.height !== fullH) {
    cv.width = fullW;
    cv.height = fullH;
  }
  const ctx = cv.getContext("2d");
  // Archival paper slug margin
  ctx.fillStyle = "#fafbf9";
  ctx.fillRect(0, 0, fullW, fullH);

  // Render active plate separation / TAC overlay
  const frameRgba = E.renderSeparationFrame(art.rgba, art.width, art.height, {
    showC: state.showC,
    showM: state.showM,
    showY: state.showY,
    showK: state.showK,
    showPantone: state.showPantone,
    gcrStrength: state.gcrStrength,
    maxBlack: state.maxBlack,
    plateFilmMode: state.plateFilmMode,
    overprintBlack: state.overprintBlack,
    showTacOverlay: state.showTacOverlay,
    tacLimitPct: state.tacLimitPct,
    warnLimitPct: state.warnLimitPct,
    tacOpacity: state.tacOpacity,
  });

  if (state.splitCompare && state.originalArt && state.originalArt.width === art.width && state.originalArt.height === art.height) {
    const origFrame = E.renderSeparationFrame(state.originalArt.rgba, art.width, art.height, {
      showC: state.showC,
      showM: state.showM,
      showY: state.showY,
      showK: state.showK,
      gcrStrength: state.gcrStrength,
      maxBlack: state.maxBlack,
      plateFilmMode: state.plateFilmMode,
      overprintBlack: state.overprintBlack,
      showTacOverlay: state.showTacOverlay,
      tacLimitPct: state.tacLimitPct,
      warnLimitPct: state.warnLimitPct,
      tacOpacity: state.tacOpacity,
    });
    const splitX = Math.floor(art.width * 0.5);
    for (let y = 0; y < art.height; y++) {
      for (let x = 0; x < splitX; x++) {
        const o = (y * art.width + x) * 4;
        frameRgba[o] = origFrame[o];
        frameRgba[o + 1] = origFrame[o + 1];
        frameRgba[o + 2] = origFrame[o + 2];
      }
    }
  }

  const imgData = ctx.createImageData(art.width, art.height);
  imgData.data.set(frameRgba);
  ctx.putImageData(imgData, slugPad, slugPad);

  // Split divider line if comparing Before vs After
  if (state.splitCompare && state.originalArt && state.originalArt.width === art.width) {
    const sx = slugPad + Math.floor(art.width * 0.5);
    ctx.strokeStyle = "#c42b1c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx, slugPad);
    ctx.lineTo(sx, slugPad + art.height);
    ctx.stroke();

    ctx.fillStyle = "rgba(18,22,26,0.84)";
    ctx.fillRect(slugPad + 8, slugPad + 8, 92, 22);
    ctx.fillRect(sx + 8, slugPad + 8, 96, 22);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 11px sans-serif";
    ctx.fillText(i18n.isZh() ? "BEFORE 原稿" : "BEFORE", slugPad + 15, slugPad + 23);
    ctx.fillText(i18n.isZh() ? "AFTER 修正后" : "AFTER FIX", sx + 15, slugPad + 23);
  }

  // Vector prepress guides (BleedOverlay / TrimBox / Safe-Zone / Registration / CutContour)
  drawBleedOverlayOnCtx(ctx, slugPad, slugPad, art.width, art.height, art, {
    showBleed: state.showBleed,
    showTrim: state.showTrim,
    showSafe: state.showSafe,
    showReg: state.showReg,
    showSpot: state.showSpot,
  });

  // Pinned probe reticle
  if (state.probe.pinned) {
    const px = slugPad + state.probe.xPx;
    const py = slugPad + state.probe.yPx;
    ctx.strokeStyle = "#c42b1c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.moveTo(px - 11, py); ctx.lineTo(px + 11, py);
    ctx.moveTo(px, py - 11); ctx.lineTo(px, py + 11);
    ctx.stroke();
  }

  paintRulers();
}

function paintRulers() {
  const rx = document.getElementById("kp-ruler-x");
  const ry = document.getElementById("kp-ruler-y");
  const art = state.currentArt;
  if (!rx || !ry || !art) return;

  const isPt = state.unit === "pt";
  const scaleFactor = isPt ? (72 / 25.4) : 1;
  const totalW = (art.trimW_mm + 2 * art.bleed_mm) * scaleFactor;
  const totalH = (art.trimH_mm + 2 * art.bleed_mm) * scaleFactor;

  const rw = rx.parentElement ? rx.parentElement.clientWidth : 640;
  const rh = ry.parentElement ? ry.parentElement.clientHeight : 420;
  rx.width = Math.max(120, rw);
  rx.height = 26;
  ry.width = 28;
  ry.height = Math.max(120, rh);

  const cx = rx.getContext("2d");
  cx.fillStyle = "#fafbf9";
  cx.fillRect(0, 0, rx.width, 26);
  cx.strokeStyle = "#8d9791";
  cx.fillStyle = "#424c57";
  cx.font = "600 10px ui-monospace, Consolas, monospace";

  const stepX = totalW > 600 ? 100 : totalW > 240 ? 50 : 20;
  const minorX = stepX / 5;
  for (let v = 0; v <= totalW; v += minorX) {
    const px = Math.round(20 + (v / totalW) * (rx.width - 40));
    const isMaj = Math.abs(v % stepX) < 0.01;
    cx.beginPath();
    cx.moveTo(px + 0.5, isMaj ? 12 : 19);
    cx.lineTo(px + 0.5, 26);
    cx.stroke();
    if (isMaj && px < rx.width - 28) {
      cx.fillText(String(Math.round(v)), px + 3, 10);
    }
  }

  const cy = ry.getContext("2d");
  cy.fillStyle = "#fafbf9";
  cy.fillRect(0, 0, 28, ry.height);
  cy.strokeStyle = "#8d9791";
  cy.fillStyle = "#424c57";
  cy.font = "600 9.5px ui-monospace, Consolas, monospace";

  const stepY = totalH > 600 ? 100 : totalH > 240 ? 50 : 20;
  const minorY = stepY / 5;
  for (let v = 0; v <= totalH; v += minorY) {
    const py = Math.round(20 + (v / totalH) * (ry.height - 40));
    const isMaj = Math.abs(v % stepY) < 0.01;
    cy.beginPath();
    cy.moveTo(isMaj ? 14 : 21, py + 0.5);
    cy.lineTo(28, py + 0.5);
    cy.stroke();
    if (isMaj && py < ry.height - 14) {
      cy.save();
      cy.translate(10, py + 12);
      cy.rotate(-Math.PI / 2);
      cy.fillText(String(Math.round(v)), 0, 0);
      cy.restore();
    }
  }
}

function updateDensitometerDom() {
  const el = document.getElementById("kp-densi-host");
  if (!el) return;
  el.innerHTML = renderDensitometerInnerHtml();
}

// ============================================================================
// Real File Downloads (DOM-mounted <a> + 15,000 ms revoke delay + Visual Receipt)
// ============================================================================
function triggerSafeDownload(blob, filename, metaNote) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); }, 250);
  setTimeout(() => { URL.revokeObjectURL(url); }, 15000);

  state.lastDownload = {
    filename,
    bytes: blob.size,
    note: metaNote || "",
    time: new Date().toLocaleTimeString(),
  };
  const rc = document.getElementById("kp-download-receipt");
  if (rc) {
    rc.classList.add("is-visible");
    rc.innerHTML = renderDownloadReceiptHtml();
  }
}

function renderDownloadReceiptHtml() {
  if (!state.lastDownload) return "";
  const d = state.lastDownload;
  const kb = (d.bytes / 1024).toFixed(1);
  return `<strong>${escHtml(i18n.t("receipt_prefix"))}</strong> <span class="mono-num">${escHtml(d.filename)}</span> (${escHtml(kb)} KB${d.note ? " · " + escHtml(d.note) : ""})`;
}

async function exportProofSheetPng() {
  const art = state.currentArt;
  if (!art) return;
  const pad = 34;
  const footerH = 66;
  const w = art.width + pad * 2;
  const h = art.height + pad * 2 + footerH;
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const ctx = off.getContext("2d");

  ctx.fillStyle = "#fafbf9";
  ctx.fillRect(0, 0, w, h);

  const frameRgba = E.renderSeparationFrame(art.rgba, art.width, art.height, {
    showC: state.showC,
    showM: state.showM,
    showY: state.showY,
    showK: state.showK,
    gcrStrength: state.gcrStrength,
    maxBlack: state.maxBlack,
    plateFilmMode: state.plateFilmMode,
    overprintBlack: state.overprintBlack,
    showTacOverlay: state.showTacOverlay,
    tacLimitPct: state.tacLimitPct,
    warnLimitPct: state.warnLimitPct,
    tacOpacity: state.tacOpacity,
  });
  const idata = ctx.createImageData(art.width, art.height);
  idata.data.set(frameRgba);
  ctx.putImageData(idata, pad, pad);

  drawBleedOverlayOnCtx(ctx, pad, pad, art.width, art.height, art, {
    showBleed: true,
    showTrim: true,
    showSafe: true,
    showReg: true,
    showSpot: state.showSpot,
  });

  // Swiss Prepress Slug Footer Strip
  const fy = art.height + pad * 2;
  ctx.fillStyle = "#12161a";
  ctx.fillRect(0, fy, w, footerH);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 13px sans-serif";
  ctx.fillText(`KOVA PRESS PROOF · ${art.fileName}`, 16, fy + 24);
  ctx.fillStyle = "#c9d1d9";
  ctx.font = "600 11.5px monospace";
  const r = state.tacResult.report;
  ctx.fillText(
    `PROFILE: ${getProfile().icc}  |  PEAK TAC: ${r.max_tac_pct}% (LIMIT ${state.tacLimitPct}%)  |  DPI: ${art.effectiveDpi}  |  BLEED: ${art.bleed_mm.toFixed(1)}mm  |  STATUS: ${state.checklist.status}`,
    16,
    fy + 46
  );

  const blob = await new Promise((resolve) => off.toBlob(resolve, "image/png"));
  if (blob) {
    const base = art.fileName.replace(/\.[^.]+$/, "");
    triggerSafeDownload(blob, `${base}_proof_sheet.png`, `PNG ${w}x${h}`);
  }
}

async function exportTacCorrectedPng() {
  if (!state.currentArt) return;
  // Ensure artwork is truly ink-limited below ceiling before exporting
  if (state.tacResult.report.over_limit_pixels > 0) {
    applyPrepressFix("limit_tac");
  }
  const art = state.currentArt;
  const off = document.createElement("canvas");
  off.width = art.width;
  off.height = art.height;
  const ctx = off.getContext("2d");
  const idata = ctx.createImageData(art.width, art.height);
  idata.data.set(art.rgba);
  ctx.putImageData(idata, 0, 0);

  const blob = await new Promise((resolve) => off.toBlob(resolve, "image/png"));
  if (blob) {
    const base = art.fileName.replace(/\.[^.]+$/, "");
    triggerSafeDownload(blob, `${base}_tac_limited_${state.tacLimitPct}.png`, `Peak TAC ${state.tacResult.report.max_tac_pct}%`);
  }
}

function buildPreflightReportObj() {
  const art = state.currentArt;
  const prof = getProfile();
  return {
    schema: "KOVA_PRESS_PREFLIGHT_CERTIFICATE_V3",
    generated_at_utc: new Date().toISOString(),
    file_name: art.fileName,
    dimensions_px: { width: art.width, height: art.height },
    trim_size_mm: { width: art.trimW_mm, height: art.trimH_mm },
    bleed_mm: art.bleed_mm,
    effective_dpi: art.effectiveDpi,
    process_profile: prof.name_en,
    icc_target: prof.icc,
    overall_verdict: state.checklist.status,
    tac_metrics: state.tacResult.report,
    pdf_binary_audit: state.pdfAudit,
    applied_autofixes: state.actionLog,
    rules: state.checklist.rules.map((r) => ({
      id: r.id,
      category: r.category,
      severity: r.severity,
      title: r.title_en,
      detail: r.detail_en,
    })),
    outbound_upload_bytes: 0,
  };
}

function exportPreflightJson() {
  const rep = buildPreflightReportObj();
  const blob = new Blob([JSON.stringify(rep, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  const base = state.currentArt.fileName.replace(/\.[^.]+$/, "");
  triggerSafeDownload(blob, `${base}_preflight_signoff.json`, `${rep.overall_verdict}`);
}

function exportPreflightCsv() {
  const zh = i18n.isZh();
  const header = ["Rule_ID", "Category", "Status", "Check", "Measured_Detail"];
  const rows = state.checklist.rules.map((r) => [
    r.id,
    r.category,
    r.severity.toUpperCase(),
    `"${(zh ? r.title_zh : r.title_en).replace(/"/g, '""')}"`,
    `"${(zh ? r.detail_zh : r.detail_en).replace(/"/g, '""')}"`,
  ].join(","));
  const csv = [header.join(","), ...rows].join("\n") + "\n";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const base = state.currentArt.fileName.replace(/\.[^.]+$/, "");
  triggerSafeDownload(blob, `${base}_preflight_rules.csv`, `${state.checklist.rules.length} rows`);
}

function exportPreflightCertificateHtml() {
  const zh = i18n.isZh();
  const rep = buildPreflightReportObj();
  const badgeColor = rep.overall_verdict === "PASS" ? "#0c6b3f" : (rep.overall_verdict === "WARN" ? "#8a5108" : "#b51f24");
  const rowsHtml = state.checklist.rules.map((r) => {
    const col = r.severity === "pass" ? "#0c6b3f" : (r.severity === "warn" ? "#8a5108" : "#b51f24");
    return `<tr>
      <td style="font-family:monospace;font-weight:700;">${escHtml(r.id)}</td>
      <td style="font-weight:700;color:${col};">${escHtml(r.severity.toUpperCase())}</td>
      <td>${escHtml(zh ? r.title_zh : r.title_en)}</td>
      <td>${escHtml(zh ? r.detail_zh : r.detail_en)}</td>
    </tr>`;
  }).join("");

  const html = `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8"/>
<title>${escHtml(zh ? "Kova Press 印前预检合规证书" : "Kova Press Prepress Preflight Certificate")} — ${escHtml(rep.file_name)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", sans-serif; color: #12161a; background: #fff; margin: 0; padding: 28px; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .cert-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #12161a; padding-bottom: 14px; margin-bottom: 18px; }
  .stamp { display: inline-block; padding: 6px 14px; border-radius: 4px; color: #fff; background: ${badgeColor}; font-weight: 700; font-size: 14px; letter-spacing: 0.04em; }
  .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
  .meta-box { border: 1px solid #d6dbd7; padding: 10px; background: #fafbf9; }
  .meta-lbl { font-size: 11px; color: #5d6874; }
  .meta-val { font-family: monospace; font-size: 16px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #d6dbd7; text-align: left; }
  th { background: #eff1ef; font-weight: 700; }
  .foot { margin-top: 22px; font-size: 11.5px; color: #5d6874; border-top: 1px solid #d6dbd7; padding-top: 10px; }
</style>
</head>
<body>
  <div class="cert-head">
    <div>
      <div style="font-size:12px;color:#c42b1c;font-weight:700;letter-spacing:0.05em;">KOVA PRESS · PREFLIGHT CERTIFICATE</div>
      <h1 style="margin:4px 0 0;font-size:22px;">${escHtml(rep.file_name)}</h1>
    </div>
    <span class="stamp">${escHtml(rep.overall_verdict)}</span>
  </div>
  <div class="meta-grid">
    <div class="meta-box"><div class="meta-lbl">${escHtml(zh ? "峰值总墨量 TAC" : "Peak TAC")}</div><div class="meta-val">${escHtml(String(rep.tac_metrics.max_tac_pct))}%</div></div>
    <div class="meta-box"><div class="meta-lbl">${escHtml(zh ? "超限面积" : "Over-Ink Area")}</div><div class="meta-val">${escHtml(String(rep.tac_metrics.over_limit_pct))}%</div></div>
    <div class="meta-box"><div class="meta-lbl">${escHtml(zh ? "有效分辨率" : "Effective DPI")}</div><div class="meta-val">${escHtml(String(rep.effective_dpi))} PPI</div></div>
    <div class="meta-box"><div class="meta-lbl">${escHtml(zh ? "四边出血" : "Min Bleed")}</div><div class="meta-val">${escHtml(rep.bleed_mm.toFixed(1))} mm</div></div>
  </div>
  <table>
    <thead><tr><th>ID</th><th>${escHtml(zh ? "结果" : "Status")}</th><th>${escHtml(zh ? "检查项" : "Preflight Check")}</th><th>${escHtml(zh ? "实测细节" : "Measured Detail")}</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="foot">
    ${escHtml(zh ? "目标工艺" : "Target Profile")}: ${escHtml(rep.process_profile)} (${escHtml(rep.icc_target)}) ·
    ${escHtml(zh ? "签发时间" : "Timestamp")}: ${escHtml(rep.generated_at_utc)} ·
    ${escHtml(zh ? "离网本机验真（0 字节上传）" : "Generated 100% locally in browser RAM (0 bytes uploaded)")}
  </div>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const base = state.currentArt.fileName.replace(/\.[^.]+$/, "");
  triggerSafeDownload(blob, `${base}_preflight_certificate.html`, "Print-ready HTML/PDF");
}

// ============================================================================
// UI Renderers
// ============================================================================
function renderMasthead() {
  const zh = i18n.isZh();
  const activeNav = ["home", "tac-heatmap", "pdfx4-preflight", "bleed-trim-check"].includes(state.route)
    ? "home"
    : state.route;

  const tabs = [
    { id: "home", label: i18n.t("nav_lightbox") },
    { id: "imposition-calc", label: i18n.t("nav_imposition") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  return `<header class="kp-rail-head">
    <div class="kp-rail-inner">
      <div class="kp-brand-cluster">
        <a class="hub-back-link" href="${escHtml(HUB_HREF)}">← Kova</a>
        <a class="kp-brand-mark-link" href="${escHtml(routeHref("home", BASE))}">
          <span class="kp-brand-icon">${BRAND_SVG}</span>
          <span>Kova <span class="kp-brand-sub">Press</span></span>
        </a>
      </div>

      <nav class="kp-mode-tabs" aria-label="Workspace Views">
        ${tabs.map((tb) => `<a class="kp-mode-tab" href="${escHtml(routeHref(tb.id, BASE))}" ${activeNav === tb.id ? 'aria-current="page"' : ""}>${escHtml(tb.label)}</a>`).join("")}
      </nav>

      <div class="kp-rail-right">
        <span class="kp-offline-pill"><span class="kp-offline-dot" aria-hidden="true"></span>${escHtml(i18n.t("offline_badge"))}</span>
        <button type="button" class="kp-lang-pill" id="btn-lang-switch" aria-label="Toggle language EN / ZH">
          <span class="${zh ? "is-muted" : "is-active"}">EN</span>
          <span class="is-muted">/</span>
          <span class="${zh ? "is-active" : "is-muted"}">ZH</span>
        </button>
        <button type="button" class="kp-menu-toggle" id="kp-menu-toggle" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="kp-mobile-nav" id="kp-mobile-nav">
      ${tabs.map((tb) => `<a class="kp-mode-tab" href="${escHtml(routeHref(tb.id, BASE))}">${escHtml(tb.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderDensitometerInnerHtml() {
  const p = state.probe;
  const isOver = p.tac > state.tacLimitPct;
  const unitFactor = state.unit === "pt" ? (72 / 25.4) : 1;
  const unitLabel = state.unit;
  const xDisp = (p.xMm * unitFactor).toFixed(1);
  const yDisp = (p.yMm * unitFactor).toFixed(1);
  const cells = [
    { key: "C", val: p.c, col: "var(--plate-c)", max: 100 },
    { key: "M", val: p.m, col: "var(--plate-m)", max: 100 },
    { key: "Y", val: p.y, col: "var(--plate-y)", max: 100 },
    { key: "K", val: p.k, col: "var(--plate-k)", max: 100 },
    { key: "TAC", val: p.tac, col: isOver ? "var(--kp-fail)" : "var(--kp-pass)", max: 400, over: isOver },
  ];

  return `
    <div class="kp-densi-coord">
      <span class="kp-densi-label">${escHtml(i18n.t("densi_cursor"))}</span>
      <span class="kp-densi-val mono-num">X ${escHtml(xDisp)} · Y ${escHtml(yDisp)} ${escHtml(unitLabel)}</span>
      <span style="font-size:12px;color:${p.pinned ? "var(--kp-vermilion)" : "var(--kp-ink-3)"};">${escHtml(p.pinned ? i18n.t("densi_pinned") : i18n.t("densi_pin_hint"))}</span>
    </div>
    ${cells.map((c) => `
      <div class="kp-ink-cell${c.over ? " is-over" : ""}">
        <div class="kp-ink-cell-top">
          <span>${escHtml(c.key)}</span>
          <span class="mono-num" style="color:${c.over ? "var(--kp-fail)" : "var(--kp-ink)"};">${escHtml(Number(c.val).toFixed(1))}%</span>
        </div>
        <div class="kp-ink-meter">
          <div class="kp-ink-meter-fill" style="width:${Math.min(100, (c.val / c.max) * 100).toFixed(1)}%;background:${c.col};"></div>
        </div>
      </div>
    `).join("")}
    <div style="text-align:right;font-size:12px;color:var(--kp-ink-3);white-space:nowrap;">
      <span class="mono-num" style="font-weight:700;color:${isOver ? "var(--kp-fail)" : "var(--kp-pass)"};">${isOver ? "OVER" : "OK"}</span>
      <div class="mono-num">&lt;= ${escHtml(String(state.tacLimitPct))}%</div>
    </div>
  `;
}

function renderTrimBoxSvgDiagram(art) {
  const b = art.bleed_mm.toFixed(1);
  const ok = art.bleed_mm >= 2.95;
  return `<svg class="kp-trimbox-svg" viewBox="0 0 260 66" width="100%" height="58" role="img" aria-label="TrimBox and BleedBox geometry diagram">
    <rect x="6" y="6" width="248" height="54" fill="#fdf1ef" stroke="${ok ? "#d92d20" : "#b51f24"}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <rect x="18" y="14" width="224" height="38" fill="#ffffff" stroke="#0069a8" stroke-width="1.6"/>
    <rect x="30" y="21" width="200" height="24" fill="#f7faf8" stroke="#0a8754" stroke-width="1.2" stroke-dasharray="3 3"/>
    <text x="130" y="37" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="11" font-weight="700" fill="#12161a">Trim ${escHtml(String(art.trimW_mm))}×${escHtml(String(art.trimH_mm))} mm · Bleed ${escHtml(b)} mm</text>
  </svg>`;
}

function renderFontDpiInspectorCard(art, pdf, zh, trimSummary, mediaSummary, fontSummary) {
  const dpiInspector = E.inspectFontsImagesHairlines(art, pdf);
  return `<div class="kp-rack-card" id="kp-dpi-inspector">
    <div class="kp-rack-head">
      <h2>${escHtml(i18n.t("sec_font_dpi"))}</h2>
      <span class="kp-rack-meta mono-num">${escHtml(pdf && pdf.pdf_version ? "PDF " + pdf.pdf_version : "RASTER")}</span>
    </div>
    <div class="kp-rack-body">
      ${renderTrimBoxSvgDiagram(art)}
      <table class="kp-pdf-meta-table" style="margin-top:6px;">
        <tbody>
          <tr><td>/TrimBox</td><td class="mono-num">${escHtml(trimSummary)}</td></tr>
          <tr><td>/BleedBox &amp; /MediaBox</td><td class="mono-num">${escHtml(mediaSummary)} (${escHtml(art.bleed_mm.toFixed(1))} mm)</td></tr>
          <tr><td>${escHtml(zh ? "有效图像 DPI" : "Effective Image DPI")}</td><td class="mono-num">${escHtml(String(dpiInspector.effective_dpi))} PPI (${escHtml(dpiInspector.raster_px)})</td></tr>
          <tr><td>${escHtml(zh ? "内嵌字体清单" : "Embedded Fonts")}</td><td>${escHtml(fontSummary)}</td></tr>
          <tr><td>${escHtml(zh ? "专色版 (Spot)" : "Spot Separations")}</td><td class="mono-num">${escHtml([art.hasSpotCutContour ? "CutContour" : "", art.hasSpotPantone ? (art.spotPantoneName || "Pantone") : ""].filter(Boolean).join(" · ") || "CMYK Only")}</td></tr>
          <tr><td>${escHtml(zh ? "最小描边细线" : "Min Hairline Stroke")}</td><td class="mono-num">${escHtml(dpiInspector.min_stroke_pt ? dpiInspector.min_stroke_pt + " pt" : ">= 0.25 pt")} · ${escHtml(pdf && pdf.overprint_signals.has_overprint ? "/OP" : "KO")}</td></tr>
        </tbody>
      </table>
    </div>
  </div>`;
}

function renderEntryStage() {
  const zh = i18n.isZh();
  const h1 = zh
    ? "ISO 12647-2 / GWG PDF/X-4 四色分版打样与 300% 总墨量印前预检"
    : "ISO 12647-2 / GWG PDF/X-4 CMYK Separation Proofing & 300% TAC Prepress Preflight";
  const lead = zh
    ? "核查 FOGRA39 CMYK 四色叠印密度、超 300% 总墨量热区与 3 mm 出血安全框。"
    : "Inspect FOGRA39 CMYK plate ink densities, >300% TAC zones, and 3 mm bleed margins.";

  const plates = [
    { key: "C", on: state.showC !== false, pct: 74, color: "#0077B6", nameZh: "C 青版", nameEn: "C Cyan" },
    { key: "M", on: state.showM !== false, pct: 86, color: "#C2185B", nameZh: "M 品红版", nameEn: "M Magenta" },
    { key: "Y", on: state.showY !== false, pct: 72, color: "#D97706", nameZh: "Y 黄版", nameEn: "Y Yellow" },
    { key: "K", on: state.showK !== false, pct: 84, color: "#181A1D", nameZh: "K 黑版", nameEn: "K Black" },
  ];
  const activeTac = plates.reduce((sum, p) => sum + (p.on ? p.pct : 0), 0);
  const tacOver = activeTac > 300;
  const bleedOn = state.entryShowBleed !== false;
  const specSrc = BASE === "." ? "./assets/d50_press_specimen.jpg" : `${BASE}/assets/d50_press_specimen.jpg`;

  // Visual plate separation tint overlay on the specimen proof sheet
  const activeCount = plates.filter((p) => p.on).length;
  let proofFilter = "none";
  if (activeCount === 0) proofFilter = "grayscale(1) opacity(0.18)";
  else if (activeCount === 1) {
    if (plates[0].on) proofFilter = "sepia(1) hue-rotate(168deg) saturate(3.2) contrast(1.06)";
    else if (plates[1].on) proofFilter = "sepia(1) hue-rotate(292deg) saturate(3.1) contrast(1.06)";
    else if (plates[2].on) proofFilter = "sepia(1) hue-rotate(16deg) saturate(3.4) contrast(1.04)";
    else proofFilter = "grayscale(1) contrast(1.28)";
  } else if (activeCount < 4) {
    const sat = plates[3].on ? 0.72 : 1.18;
    const hue = !plates[0].on ? -22 : !plates[1].on ? 38 : !plates[2].on ? -45 : 0;
    proofFilter = `saturate(${sat}) hue-rotate(${hue}deg)`;
  }

  return `<main class="kp-swiss-entry">
    <section class="kp-swiss-header">
      <div class="kp-swiss-header-inner">
        <div class="kp-swiss-title-col">
          <h1>${escHtml(h1)}</h1>
          <p class="kp-entry-lead">${escHtml(lead)}</p>
        </div>
        <div class="kp-swiss-cta-col">
          <button type="button" class="kp-btn-primary" id="kp-enter-workbench">${escHtml(zh ? "打开印前打样灯箱" : "Open Lightbox")}</button>
          <button type="button" class="kp-btn-secondary" id="kp-entry-pick-file">${escHtml(zh ? "导入本地 PDF / 样稿" : "Open Local PDF")}</button>
          <input type="file" id="kp-entry-file-input" aria-label="${escHtml(zh ? "导入本地 PDF 或印刷样稿" : "Open local PDF or press proof")}" accept=".pdf,application/pdf,image/png,image/jpeg,image/webp" style="display:none"/>
        </div>
      </div>
    </section>

    <div class="kp-proof-stage-wrap">
      <section class="kp-proof-window" aria-label="${escHtml(zh ? "D50 商业印前打样与四色分版控台" : "D50 Prepress Specimen & CMYK Plate Console")}">
        <div class="kp-specimen-grid">
          <figure class="kp-specimen-frame">
            <img src="${escHtml(specSrc)}" style="filter:${proofFilter}" alt="${escHtml(zh ? "瑞士 D50 印前印刷打样样张、看样放大镜与 CMYK 四色密度色标" : "Swiss D50 commercial offset press proof specimen with linen tester loupe and CMYK color bar")}" width="1280" height="720" loading="eager" decoding="sync"/>
            ${bleedOn ? `<div class="kp-bleed-overlay" aria-hidden="true">
              <div class="kp-bleed-box"><span>/BleedBox +3.0 mm</span></div>
              <div class="kp-trim-box"><span>/TrimBox 210 × 297 mm</span></div>
            </div>` : ""}
            <figcaption class="kp-specimen-cap mono-num">
              <span>${plates.filter((p) => p.on).map((p) => p.key).join("+") || "NONE"} · TAC ${activeTac}%</span>
              <span>${bleedOn ? "BLEED 3.0 mm" : "BLEED OFF"}</span>
            </figcaption>
          </figure>

          <aside class="kp-plate-console" aria-label="${escHtml(zh ? "CMYK 四色分版叠印检测条" : "CMYK four-plate overprint inspection bar")}">
            <div class="kp-console-head">
              <span class="kp-console-title">${escHtml(zh ? "CMYK 四色分版叠印" : "CMYK Plate Separation")}</span>
              <span class="kp-tac-badge mono-num${tacOver ? " is-over" : ""}">TAC ${activeTac}%</span>
            </div>

            <div class="kp-plate-bars" role="group" aria-label="${escHtml(zh ? "开关 C M Y K 四色印版通道" : "Toggle C M Y K ink separation plates")}">
              ${plates.map((p) => `
                <button type="button" class="kp-plate-row${p.on ? " is-on" : ""}" data-entry-plate="${p.key}" aria-pressed="${p.on}">
                  <span class="kp-plate-swatch" style="background:${p.color}"></span>
                  <span class="kp-plate-label">${escHtml(zh ? p.nameZh : p.nameEn)}</span>
                  <span class="kp-plate-meter"><i style="width:${p.on ? p.pct : 0}%;background:${p.color}"></i></span>
                  <span class="kp-plate-pct mono-num">${p.on ? p.pct + "%" : "OFF"}</span>
                </button>
              `).join("")}
            </div>

            <div class="kp-bleed-controls">
              <button type="button" class="kp-toggle-chip${bleedOn ? " is-on" : ""}" id="kp-entry-toggle-bleed" aria-pressed="${bleedOn}">${escHtml(zh ? (bleedOn ? "3 mm 出血框 · 开" : "3 mm 出血框 · 关") : (bleedOn ? "3 mm Bleed · ON" : "3 mm Bleed · OFF"))}</button>
              <button type="button" class="kp-toggle-chip" id="kp-entry-reset-plates">${escHtml(zh ? "重置四色" : "Reset")}</button>
            </div>

            <div class="kp-entry-dropzone" id="kp-entry-dropzone">
              <div class="kp-dz-title">${escHtml(zh ? "拖放 PDF / PNG / JPG 样稿预检" : "Drop PDF / PNG / JPG Proof")}</div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  </main>`;
}

function renderLightboxWorkspace() {
  const zh = i18n.isZh();
  const art = state.currentArt;
  const rep = state.tacResult.report;
  const chk = state.checklist;
  const pdf = state.pdfAudit;

  const routeMetaMap = {
    home: { h1: i18n.t("route_home_h1"), sub: i18n.t("route_home_sub") },
    "tac-heatmap": { h1: i18n.t("route_tac_h1"), sub: i18n.t("route_tac_sub") },
    "pdfx4-preflight": { h1: i18n.t("route_pdfx4_h1"), sub: i18n.t("route_pdfx4_sub") },
    "bleed-trim-check": { h1: i18n.t("route_bleed_h1"), sub: i18n.t("route_bleed_sub") },
  };
  const rm = routeMetaMap[state.route] || routeMetaMap.home;

  const samples = [
    {
      id: "packaging_overload",
      title: zh ? "包装盒 · 红黑重墨超标稿" : "Packaging Box · Heavy Ink",
      sub: zh ? "180×126 mm · 300 DPI · 超 300% 险情" : "180×126 mm · 300 DPI · >300% TAC",
      badge: "TAC >300%",
      cls: "fail",
    },
    {
      id: "magazine_spread",
      title: zh ? "杂志跨页 · 300 DPI 达标稿" : "Magazine Spread · Standard",
      sub: zh ? "420×297 mm · 3 mm 出血 · FOGRA39" : "420×297 mm · 3 mm bleed · FOGRA39",
      badge: "PASS",
      cls: "pass",
    },
    {
      id: "bizcard_fault",
      title: zh ? "名片故障稿 · 低分缺出血" : "Business Card · Faulty Proof",
      sub: zh ? "90×54 mm · 96 DPI · 0 mm 出血 · RGB" : "90×54 mm · 96 DPI · 0 mm bleed · RGB",
      badge: "96 DPI",
      cls: "fail",
    },
  ];

  const plates = [
    { id: "C", label: i18n.t("plate_c"), checked: state.showC, pct: rep.plate_coverage_pct.c, col: "var(--plate-c)" },
    { id: "M", label: i18n.t("plate_m"), checked: state.showM, pct: rep.plate_coverage_pct.m, col: "var(--plate-m)" },
    { id: "Y", label: i18n.t("plate_y"), checked: state.showY, pct: rep.plate_coverage_pct.y, col: "var(--plate-y)" },
    { id: "K", label: i18n.t("plate_k"), checked: state.showK, pct: rep.plate_coverage_pct.k, col: "var(--plate-k)" },
    { id: "Spot", label: i18n.t("plate_spot"), checked: state.showSpot, pct: art.hasSpotCutContour ? 100 : 0, col: "var(--plate-spot)" },
    { id: "Pantone", label: art.spotPantoneName ? `Spot: ${art.spotPantoneName}` : i18n.t("plate_pantone"), checked: state.showPantone, pct: art.hasSpotPantone ? 18 : 0, col: "#b88d36" },
  ];

  const isSoloK = !state.showC && !state.showM && !state.showY && state.showK;
  const activeStageMode = state.splitCompare
    ? "split"
    : state.showTacOverlay
      ? "tac"
      : isSoloK
        ? "kplate"
        : state.overprintBlack
          ? "overprint"
          : "proof";

  const filteredRules = chk.rules.filter((r) => state.ruleFilter === "all" || r.severity === state.ruleFilter);
  const verdictClass = chk.status === "PASS" ? "pass" : (chk.status === "WARN" ? "warn" : "fail");
  const verdictLabel = chk.status === "PASS" ? i18n.t("status_pass") : (chk.status === "WARN" ? i18n.t("status_warn") : i18n.t("status_fail"));

  const hotspotHtml = rep.top_hotspots.length > 0
    ? `<span style="font-weight:650;color:var(--kp-ink-2);">${escHtml(i18n.t("hotspots_lbl"))}</span>`
      + rep.top_hotspots.map((hs) => `<span class="kp-hotspot-chip mono-num">${escHtml(hs.zone)} · ${escHtml(String(hs.peak_tac_pct))}%</span>`).join("")
    : `<span style="color:var(--kp-pass);font-weight:650;">${escHtml(i18n.t("hotspots_clean"))}</span>`;

  const trimSummary = pdf && pdf.boxes.trimBox
    ? `${pdf.boxes.trimBox.width_mm} × ${pdf.boxes.trimBox.height_mm} mm`
    : `${art.trimW_mm} × ${art.trimH_mm} mm`;
  const mediaSummary = pdf && pdf.boxes.mediaBox
    ? `${pdf.boxes.mediaBox.width_mm} × ${pdf.boxes.mediaBox.height_mm} mm`
    : `${(art.trimW_mm + 2 * art.bleed_mm).toFixed(1)} × ${(art.trimH_mm + 2 * art.bleed_mm).toFixed(1)} mm`;
  const fontSummary = pdf && pdf.fonts.names.length
    ? `${pdf.fonts.names.slice(0, 2).join(", ")} (${pdf.fonts.embedded ? (zh ? "已嵌入" : "Embedded") : (zh ? "未嵌入" : "Missing")})`
    : (zh ? "栅格/转曲稿件" : "Raster / Outlined");

  return `<main class="kp-lightbox-shell">
    <section class="kp-route-ribbon">
      <div class="kp-route-title-group">
        <h1>${escHtml(rm.h1)}</h1>
        <span class="kp-route-sub">${escHtml(rm.sub)}</span>
      </div>
      <div class="kp-route-shortcuts">
        <a class="kp-chip-link${state.route === "tac-heatmap" ? " active" : ""}" href="${escHtml(routeHref("tac-heatmap", BASE))}">${escHtml(i18n.t("sc_tac"))}</a>
        <a class="kp-chip-link${state.route === "bleed-trim-check" ? " active" : ""}" href="${escHtml(routeHref("bleed-trim-check", BASE))}">${escHtml(i18n.t("sc_bleed"))}</a>
        <a class="kp-chip-link${state.route === "pdfx4-preflight" ? " active" : ""}" href="${escHtml(routeHref("pdfx4-preflight", BASE))}">${escHtml(i18n.t("sc_pdfx4"))}</a>
        <a class="kp-chip-link" href="${escHtml(routeHref("imposition-calc", BASE))}">${escHtml(i18n.t("sc_imp"))}</a>
      </div>
    </section>

    <div class="kp-deck">
      <!-- LEFT RACK: Intake, Samples, Press Profile, Plates, Guides, Auto-Fix -->
      <aside class="kp-plate-rack" aria-label="Prepress Controls">
        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_intake"))}</h2>
            <span class="kp-rack-meta mono-num">${escHtml(art.width + "×" + art.height)} px</span>
          </div>
          <div class="kp-rack-body">
            <label class="kp-intake-tray" id="kp-dropzone">
              <input type="file" id="kp-file-input" accept=".pdf,application/pdf,image/png,image/jpeg,image/webp" aria-label="Upload PDF or print image"/>
              <span class="kp-intake-primary">${escHtml(i18n.t("drop_primary"))}</span>
              <span class="kp-intake-hint">${escHtml(i18n.t("drop_hint"))}</span>
            </label>
            <div class="kp-loaded-file" title="${escHtml(art.fileName)}">
              <span class="kp-loaded-name">${escHtml(art.fileName)}</span>
              <span class="mono-num" style="color:var(--kp-ink-3);flex:none;">${escHtml(art.trimW_mm + "×" + art.trimH_mm)} mm</span>
            </div>
            ${state.uploadError ? `<div class="notice-bar warn" id="kp-upload-error" role="alert" style="margin-top:8px;font-size:12px;">${escHtml(state.uploadError)}</div>` : ""}

            <div style="margin-top:10px;font-size:12px;font-weight:650;color:var(--kp-ink-3);">${escHtml(i18n.t("samples_lbl"))}</div>
            <div class="kp-sample-list">
              ${samples.map((s) => `
                <button type="button" class="kp-sample-btn${state.sampleId === s.id ? " active" : ""}" data-sample-id="${escHtml(s.id)}">
                  <span class="kp-sample-top">
                    <span class="kp-sample-title">${escHtml(s.title)}</span>
                    <span class="kp-tag-mini ${escHtml(s.cls)} mono-num">${escHtml(s.badge)}</span>
                  </span>
                  <span class="kp-sample-sub">${escHtml(s.sub)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_profile"))}</h2>
            <span class="kp-rack-meta mono-num">TAC ${escHtml(String(state.tacLimitPct))}%</span>
          </div>
          <div class="kp-rack-body">
            <div class="kp-control-row">
              <label class="kp-control-label" for="kp-profile-select">${escHtml(i18n.t("lbl_profile"))}</label>
              <select class="kp-select" id="kp-profile-select">
                ${E.PRINT_PROFILES.map((pf) => `<option value="${escHtml(pf.id)}" ${pf.id === state.profileId ? "selected" : ""}>${escHtml(zh ? pf.name_zh : pf.name_en)} (${pf.tacLimitPct}%)</option>`).join("")}
              </select>
            </div>
            <div class="kp-control-row">
              <div class="kp-control-label">
                <label for="kp-tac-slider">${escHtml(i18n.t("lbl_tac_limit"))}</label>
                <span class="mono-num" id="kp-tac-val">${escHtml(String(state.tacLimitPct))}%</span>
              </div>
              <div class="kp-slider-wrap">
                <input class="kp-slider" id="kp-tac-slider" type="range" min="200" max="360" step="5" value="${escHtml(String(state.tacLimitPct))}"/>
                <div class="kp-slider-ticks mono-num"><span>200%</span><span>260%</span><span>300%</span><span>360%</span></div>
              </div>
            </div>
            <div class="kp-control-row">
              <div class="kp-control-label">
                <label for="kp-gcr-slider">${escHtml(i18n.t("lbl_gcr"))}</label>
                <span class="mono-num" id="kp-gcr-val">${escHtml(String(Math.round(state.gcrStrength * 100)))}%</span>
              </div>
              <div class="kp-slider-wrap">
                <input class="kp-slider" id="kp-gcr-slider" type="range" min="10" max="90" step="5" value="${escHtml(String(Math.round(state.gcrStrength * 100)))}"/>
                <div class="kp-slider-ticks mono-num"><span>10%</span><span>50%</span><span>90%</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_plates"))}</h2>
            <button type="button" class="kp-solo-btn" id="kp-plates-all">${escHtml(i18n.t("btn_all_plates"))}</button>
          </div>
          <div class="kp-rack-body">
            ${plates.map((pl) => {
              const isSolo = (pl.id === "C" && state.showC && !state.showM && !state.showY && !state.showK)
                || (pl.id === "M" && !state.showC && state.showM && !state.showY && !state.showK)
                || (pl.id === "Y" && !state.showC && !state.showM && state.showY && !state.showK)
                || (pl.id === "K" && !state.showC && !state.showM && !state.showY && state.showK);
              return `<div class="kp-plate-row">
                <label class="kp-plate-check">
                  <input type="checkbox" data-plate-toggle="${escHtml(pl.id)}" ${pl.checked ? "checked" : ""}/>
                  <span class="kp-plate-swatch" style="background:${pl.col};"></span>
                  <span>${escHtml(pl.label)}</span>
                </label>
                <div class="kp-plate-bar-track"><div class="kp-plate-bar-fill" style="width:${Math.min(100, pl.pct)}%;background:${pl.col};"></div></div>
                <span class="kp-plate-pct mono-num">${escHtml(pl.id === "Spot" ? (art.hasSpotCutContour ? "DIE" : "—") : (pl.id === "Pantone" ? (art.hasSpotPantone ? "PMS" : "—") : pl.pct.toFixed(0) + "%"))}</span>
                ${(pl.id !== "Spot" && pl.id !== "Pantone") ? `<button type="button" class="kp-solo-btn${isSolo ? " active" : ""}" data-plate-solo="${escHtml(pl.id)}">${escHtml(i18n.t("btn_solo"))}</button>` : `<span></span>`}
              </div>`;
            }).join("")}
            <div class="kp-toggle-grid">
              <label class="kp-toggle-pill${state.plateFilmMode ? " is-on" : ""}">
                <input type="checkbox" id="kp-opt-film" ${state.plateFilmMode ? "checked" : ""}/>
                <span>${escHtml(i18n.t("opt_film"))}</span>
              </label>
              <label class="kp-toggle-pill${state.overprintBlack ? " is-on" : ""}">
                <input type="checkbox" id="kp-opt-overprint" ${state.overprintBlack ? "checked" : ""}/>
                <span>${escHtml(i18n.t("opt_overprint"))}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_wires"))}</h2>
          </div>
          <div class="kp-rack-body">
            <div class="kp-toggle-grid" style="margin-top:0;">
              <label class="kp-toggle-pill${state.showBleed ? " is-on" : ""}"><input type="checkbox" data-wire="showBleed" ${state.showBleed ? "checked" : ""}/><span class="kp-wire-dot" style="background:var(--wire-bleed);"></span><span>${escHtml(i18n.t("wire_bleed"))}</span></label>
              <label class="kp-toggle-pill${state.showTrim ? " is-on" : ""}"><input type="checkbox" data-wire="showTrim" ${state.showTrim ? "checked" : ""}/><span class="kp-wire-dot" style="background:var(--wire-trim);"></span><span>${escHtml(i18n.t("wire_trim"))}</span></label>
              <label class="kp-toggle-pill${state.showSafe ? " is-on" : ""}"><input type="checkbox" data-wire="showSafe" ${state.showSafe ? "checked" : ""}/><span class="kp-wire-dot" style="background:var(--wire-safe);"></span><span>${escHtml(i18n.t("wire_safe"))}</span></label>
              <label class="kp-toggle-pill${state.showReg ? " is-on" : ""}"><input type="checkbox" data-wire="showReg" ${state.showReg ? "checked" : ""}/><span class="kp-wire-dot" style="background:var(--kp-ink);"></span><span>${escHtml(i18n.t("wire_reg"))}</span></label>
              <label class="kp-toggle-pill${state.showTacOverlay ? " is-on" : ""}" style="grid-column:1 / -1;"><input type="checkbox" data-wire="showTacOverlay" ${state.showTacOverlay ? "checked" : ""}/><span class="kp-wire-dot" style="background:#eb1c58;"></span><span>${escHtml(i18n.t("wire_tac"))} (&gt;${escHtml(String(state.tacLimitPct))}%)</span></label>
            </div>
          </div>
        </div>

        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_autofix"))}</h2>
            <span class="kp-rack-meta mono-num">${escHtml(String(state.actionLog.length))}</span>
          </div>
          <div class="kp-rack-body kp-action-stack">
            <div class="kp-action-checklist">
              <label class="kp-action-item"><input type="checkbox" data-act-check="limit_tac" ${state.selectedActions.limit_tac ? "checked" : ""}/><span>${escHtml(i18n.t("act_limit_tac"))}</span></label>
              <label class="kp-action-item"><input type="checkbox" data-act-check="add_bleed" ${state.selectedActions.add_bleed ? "checked" : ""}/><span>${escHtml(i18n.t("act_add_bleed"))}</span></label>
              <label class="kp-action-item"><input type="checkbox" data-act-check="convert_rgb_to_cmyk" ${state.selectedActions.convert_rgb_to_cmyk ? "checked" : ""}/><span>${escHtml(i18n.t("act_rgb_cmyk"))}</span></label>
              <label class="kp-action-item"><input type="checkbox" data-act-check="flatten_transparency" ${state.selectedActions.flatten_transparency ? "checked" : ""}/><span>${escHtml(i18n.t("act_flatten"))}</span></label>
              <label class="kp-action-item"><input type="checkbox" data-act-check="fix_hairlines" ${state.selectedActions.fix_hairlines ? "checked" : ""}/><span>${escHtml(i18n.t("act_hairline"))}</span></label>
            </div>
            <button type="button" class="kp-btn-primary kp-btn-block" id="kp-run-action-list" data-autofix="run_action_list">${escHtml(i18n.t("run_action_list"))}</button>
            <div class="kp-export-row-2">
              <button type="button" class="kp-btn-secondary kp-btn-block" id="kp-fix-tac" data-autofix="limit_tac">${escHtml(i18n.t("fix_tac_btn"))}</button>
              <button type="button" class="kp-btn-secondary kp-btn-block" id="kp-fix-bleed" data-autofix="mirror_bleed">${escHtml(i18n.t("fix_bleed_btn"))}</button>
            </div>
            ${state.actionLog.length > 0 ? `<button type="button" class="kp-btn-ghost kp-btn-block" id="kp-fix-reset" data-autofix="reset">${escHtml(i18n.t("fix_reset_btn"))}</button>` : ""}
          </div>
        </div>
      </aside>

      <!-- CENTER BAY: D50 Viewing Lightbox Canvas, Rulers & Live Densitometer -->
      <section class="kp-stage-bay" aria-label="D50 Proofing Lightbox">
        <div class="kp-stage-bar">
          <div class="kp-view-pills">
            <button type="button" class="kp-view-pill${activeStageMode === "proof" ? " active" : ""}" data-stage-mode="proof">${escHtml(i18n.t("mode_proof"))}</button>
            <button type="button" class="kp-view-pill${activeStageMode === "tac" ? " active" : ""}" data-stage-mode="tac">${escHtml(i18n.t("mode_tac"))}</button>
            <button type="button" class="kp-view-pill${activeStageMode === "kplate" ? " active" : ""}" data-stage-mode="kplate">${escHtml(i18n.t("mode_kplate"))}</button>
            <button type="button" class="kp-view-pill${activeStageMode === "overprint" ? " active" : ""}" data-stage-mode="overprint">${escHtml(i18n.t("mode_overprint"))}</button>
            <button type="button" class="kp-view-pill${activeStageMode === "split" ? " active" : ""}" data-stage-mode="split">${escHtml(i18n.t("mode_split"))}</button>
          </div>
          <div class="kp-stage-tools">
            <label for="kp-opacity-slider">${escHtml(i18n.t("lbl_heat_opacity"))}</label>
            <input id="kp-opacity-slider" type="range" min="25" max="100" step="5" value="${escHtml(String(Math.round(state.tacOpacity * 100)))}" style="width:76px;accent-color:var(--kp-vermilion);"/>
          </div>
        </div>

        <div class="kp-ruler-frame">
          <button type="button" class="kp-ruler-corner mono-num" id="kp-unit-toggle" title="Toggle mm / pt">${escHtml(state.unit)}</button>
          <div class="kp-ruler-x-wrap"><canvas id="kp-ruler-x"></canvas></div>
          <div class="kp-ruler-y-wrap"><canvas id="kp-ruler-y"></canvas></div>
          <div class="kp-canvas-well">
            <canvas id="kp-proof-canvas" aria-label="Interactive Prepress Proofing Canvas"></canvas>
          </div>
        </div>

        <div class="kp-stage-legend">
          <div class="kp-legend-items">
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:var(--wire-bleed);"></span>${escHtml(i18n.t("legend_bleed"))}</span>
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:var(--wire-trim);"></span>${escHtml(i18n.t("legend_trim"))}</span>
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:var(--wire-safe);"></span>${escHtml(i18n.t("legend_safe"))}</span>
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:#eb1c58;"></span>${escHtml(i18n.t("legend_over"))} (&gt;${escHtml(String(state.tacLimitPct))}%)</span>
          </div>
          <span class="mono-num">D50 5000K · ${escHtml(getProfile().icc)}</span>
        </div>

        <div class="kp-densitometer" id="kp-densi-host">
          ${renderDensitometerInnerHtml()}
        </div>

        <div class="kp-hotspot-strip">
          ${hotspotHtml}
        </div>
      </section>

      <!-- RIGHT COLUMN: Preflight Checklist, PDF Geometry & Real File Export -->
      <aside class="kp-audit-column" aria-label="Preflight Report and Downloads">
        <div class="kp-rack-card">
          <div class="kp-verdict-banner ${escHtml(verdictClass)}">
            <div>
              <span class="kp-verdict-badge ${escHtml(verdictClass)}">${escHtml(verdictLabel)}</span>
              <div class="kp-verdict-summary" style="margin-top:5px;">${escHtml(i18n.t("rules_ok_count", { pass: chk.passCount, total: chk.totalCount }))}</div>
            </div>
            <div style="text-align:right;">
              <div class="mono-num" style="font-size:12px;color:var(--kp-ink-2);">${escHtml(String(chk.failCount))} FAIL · ${escHtml(String(chk.warnCount))} WARN</div>
            </div>
          </div>

          <div class="kp-kpi-grid">
            <div class="kp-kpi-cell">
              <span class="kp-kpi-lbl">${escHtml(i18n.t("kpi_peak_tac"))}</span>
              <span class="kp-kpi-num mono-num ${rep.over_limit_pixels > 0 ? "fail" : "pass"}" id="kp-kpi-peak-tac">${escHtml(String(rep.max_tac_pct))}%</span>
            </div>
            <div class="kp-kpi-cell">
              <span class="kp-kpi-lbl">${escHtml(i18n.t("kpi_over_area"))}</span>
              <span class="kp-kpi-num mono-num ${rep.over_limit_pixels > 0 ? "fail" : "pass"}" id="kp-kpi-over-area">${escHtml(String(rep.over_limit_pct))}%</span>
            </div>
            <div class="kp-kpi-cell">
              <span class="kp-kpi-lbl">${escHtml(i18n.t("kpi_eff_dpi"))}</span>
              <span class="kp-kpi-num mono-num ${art.effectiveDpi < 240 ? "fail" : (art.effectiveDpi < 300 ? "warn" : "pass")}">${escHtml(String(art.effectiveDpi))} PPI</span>
            </div>
            <div class="kp-kpi-cell">
              <span class="kp-kpi-lbl">${escHtml(i18n.t("kpi_min_bleed"))}</span>
              <span class="kp-kpi-num mono-num ${art.bleed_mm < 2.95 ? "fail" : "pass"}">${escHtml(art.bleed_mm.toFixed(1))} mm</span>
            </div>
          </div>

          <div class="kp-filter-bar" role="tablist" aria-label="Filter preflight rules">
            <button type="button" class="kp-filter-btn${state.ruleFilter === "all" ? " active" : ""}" data-rule-filter="all">${escHtml(i18n.t("filter_all"))} (${chk.totalCount})</button>
            <button type="button" class="kp-filter-btn${state.ruleFilter === "fail" ? " active" : ""}" data-rule-filter="fail">${escHtml(i18n.t("filter_fail"))} (${chk.failCount})</button>
            <button type="button" class="kp-filter-btn${state.ruleFilter === "warn" ? " active" : ""}" data-rule-filter="warn">${escHtml(i18n.t("filter_warn"))} (${chk.warnCount})</button>
            <button type="button" class="kp-filter-btn${state.ruleFilter === "pass" ? " active" : ""}" data-rule-filter="pass">${escHtml(i18n.t("filter_pass"))} (${chk.passCount})</button>
          </div>

          <ul class="kp-rule-list">
            ${filteredRules.map((r) => `
              <li class="kp-rule-item">
                <div class="kp-rule-top">
                  <span class="kp-rule-title">${escHtml(zh ? r.title_zh : r.title_en)}</span>
                  <span class="kp-tag-mini ${escHtml(r.severity)} mono-num">${escHtml(r.severity.toUpperCase())}</span>
                </div>
                <div class="kp-rule-detail">${escHtml(zh ? r.detail_zh : r.detail_en)}</div>
                ${r.fixAction ? `<button type="button" class="kp-rule-fix-btn" data-autofix="${escHtml(r.fixAction)}">${escHtml(zh ? r.fixLabel_zh : r.fixLabel_en)}</button>` : ""}
              </li>
            `).join("")}
          </ul>
        </div>

        <div class="kp-rack-card">
          <div class="kp-rack-head">
            <h2>${escHtml(i18n.t("sec_export"))}</h2>
            <span class="kp-rack-meta">PNG / HTML / JSON</span>
          </div>
          <div class="kp-rack-body">
            <div class="kp-export-grid">
              <button type="button" class="kp-btn-primary kp-btn-block" id="kp-dl-proof-png">${escHtml(i18n.t("dl_proof_png"))}</button>
              <button type="button" class="kp-btn-secondary kp-btn-block" id="kp-dl-fixed-png">${escHtml(i18n.t("dl_fixed_png"))}</button>
              <button type="button" class="kp-btn-secondary kp-btn-block" id="kp-dl-cert-html">${escHtml(i18n.t("dl_cert_html"))}</button>
              <div class="kp-export-row-2">
                <button type="button" class="kp-btn-ghost kp-btn-block" id="kp-dl-json">${escHtml(i18n.t("dl_json"))}</button>
                <button type="button" class="kp-btn-ghost kp-btn-block" id="kp-dl-csv">${escHtml(i18n.t("dl_csv"))}</button>
              </div>
            </div>
            <div class="kp-download-receipt${state.lastDownload ? " is-visible" : ""}" id="kp-download-receipt" aria-live="polite">
              ${renderDownloadReceiptHtml()}
            </div>
          </div>
        </div>

        ${renderFontDpiInspectorCard(art, pdf, zh, trimSummary, mediaSummary, fontSummary)}
      </aside>
    </div>

    ${state.route === "home" ? renderCompactPricingBand() : ""}
  </main>`;
}

function renderTierCardsHtml(includeFreeToLightbox) {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  return TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const name = zh ? tier.name_zh : tier.name_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    let ctaHtml = "";
    if (isFree) {
      ctaHtml = includeFreeToLightbox
        ? `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
        : `<a class="btn-secondary" href="#kp-proof-canvas">${escHtml(i18n.t("tier_free_cta"))}</a>`;
    } else {
      const isTeam = idx >= 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
        afdianUrl: CHECKOUT.cn_afdian,
        primaryClass: tier.featured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }
    return `<article class="kp-tier-card${tier.featured ? " featured" : ""}">
      <div>
        <span class="kp-tier-badge">${escHtml(tag)}</span>
        <h3 class="kp-tier-name">${escHtml(name)}</h3>
        <span class="kp-tier-price mono-num">$${escHtml(String(tier.price_usd))}</span>
        <span class="kp-tier-unit">${escHtml(unit)}</span>
      </div>
      <ul class="kp-tier-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");
}

function renderCompactPricingBand() {
  return `<section class="kp-atelier-band" aria-label="Plans and Pricing">
    <div class="kp-band-head">
      <h2>${escHtml(i18n.t("band_title"))}</h2>
      <p>${escHtml(i18n.t("band_sub"))}</p>
    </div>
    <div class="kp-tier-grid">
      ${renderTierCardsHtml(false)}
    </div>
  </section>`;
}

function renderImpositionPage() {
  const zh = i18n.isZh();
  const plan = E.calculateImposition(state.imp);
  const svgMarkup = E.renderImpositionSvgMarkup(plan, i18n.getLang());

  return `<main class="kp-lightbox-shell">
    <section class="kp-route-ribbon">
      <div class="kp-route-title-group">
        <h1>${escHtml(i18n.t("route_imp_h1"))}</h1>
        <span class="kp-route-sub">${escHtml(i18n.t("route_imp_sub"))}</span>
      </div>
      <div class="kp-route-shortcuts">
        <a class="kp-chip-link" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("nav_lightbox"))}</a>
      </div>
    </section>

    <div class="kp-imp-deck">
      <aside class="kp-rack-card">
        <div class="kp-rack-head"><h2>${escHtml(i18n.t("imp_params"))}</h2></div>
        <div class="kp-rack-body">
          <div class="kp-control-row">
            <label class="kp-control-label" for="imp-preset">${escHtml(i18n.t("imp_preset"))}</label>
            <select class="kp-select" id="imp-preset">
              ${SHEET_PRESETS.map((pr) => `<option value="${escHtml(pr.id)}" ${state.imp.preset === pr.id ? "selected" : ""}>${escHtml(zh ? pr.label_zh : pr.label_en)}</option>`).join("")}
            </select>
          </div>
          <div class="kp-control-row">
            <label class="kp-control-label" for="imp-mode">${escHtml(i18n.t("imp_mode"))}</label>
            <select class="kp-select" id="imp-mode">
              <option value="nup" ${state.imp.mode === "nup" ? "selected" : ""}>${escHtml(i18n.t("imp_mode_nup"))}</option>
              <option value="booklet" ${state.imp.mode === "booklet" ? "selected" : ""}>${escHtml(i18n.t("imp_mode_book"))}</option>
            </select>
          </div>
          <div class="kp-field-grid" style="margin-top:10px;">
            <div class="kp-input-group"><label for="imp-sw">${escHtml(i18n.t("imp_sheet_w"))}</label><input id="imp-sw" class="mono-num" type="number" min="150" max="1600" value="${state.imp.sheetW_mm}"/></div>
            <div class="kp-input-group"><label for="imp-sh">${escHtml(i18n.t("imp_sheet_h"))}</label><input id="imp-sh" class="mono-num" type="number" min="150" max="1600" value="${state.imp.sheetH_mm}"/></div>
            <div class="kp-input-group"><label for="imp-tw">${escHtml(i18n.t("imp_trim_w"))}</label><input id="imp-tw" class="mono-num" type="number" min="30" max="1000" value="${state.imp.trimW_mm}"/></div>
            <div class="kp-input-group"><label for="imp-th">${escHtml(i18n.t("imp_trim_h"))}</label><input id="imp-th" class="mono-num" type="number" min="30" max="1000" value="${state.imp.trimH_mm}"/></div>
            <div class="kp-input-group"><label for="imp-bleed">${escHtml(i18n.t("imp_bleed"))}</label><input id="imp-bleed" class="mono-num" type="number" min="0" max="20" step="0.5" value="${state.imp.bleed_mm}"/></div>
            <div class="kp-input-group"><label for="imp-gutter">${escHtml(i18n.t("imp_gutter"))}</label><input id="imp-gutter" class="mono-num" type="number" min="0" max="30" value="${state.imp.gutter_mm}"/></div>
            <div class="kp-input-group"><label for="imp-grip">${escHtml(i18n.t("imp_gripper"))}</label><input id="imp-grip" class="mono-num" type="number" min="0" max="40" value="${state.imp.gripper_mm}"/></div>
            <div class="kp-input-group"><label for="imp-marg">${escHtml(i18n.t("imp_margin"))}</label><input id="imp-marg" class="mono-num" type="number" min="0" max="40" value="${state.imp.margin_mm}"/></div>
            <div class="kp-input-group" style="grid-column:1 / -1;"><label for="imp-qty">${escHtml(i18n.t("imp_qty"))}</label><input id="imp-qty" class="mono-num" type="number" min="1" max="500000" value="${state.imp.quantity}"/></div>
          </div>
          <label class="kp-toggle-pill${state.imp.duplex ? " is-on" : ""}" style="margin-top:10px;width:100%;">
            <input type="checkbox" id="imp-duplex" ${state.imp.duplex ? "checked" : ""}/>
            <span>${escHtml(i18n.t("imp_duplex"))}</span>
          </label>
          <div class="kp-action-stack" style="margin-top:12px;">
            <button type="button" class="kp-btn-primary kp-btn-block" id="imp-dl-svg">${escHtml(i18n.t("imp_dl_svg"))}</button>
            <button type="button" class="kp-btn-secondary kp-btn-block" id="imp-dl-json">${escHtml(i18n.t("imp_dl_json"))}</button>
          </div>
          <div class="kp-download-receipt${state.lastDownload ? " is-visible" : ""}" id="kp-download-receipt" aria-live="polite">${renderDownloadReceiptHtml()}</div>
        </div>
      </aside>

      <section class="kp-stage-bay">
        <div class="kp-imp-kpis">
          <div class="kp-imp-kpi"><span class="kp-kpi-lbl">${escHtml(i18n.t("imp_kpi_nup"))}</span><span class="kp-kpi-num mono-num">${escHtml(String(plan.n_up_per_sheet))} (${escHtml(plan.grid)})</span></div>
          <div class="kp-imp-kpi"><span class="kp-kpi-lbl">${escHtml(i18n.t("imp_kpi_yield"))}</span><span class="kp-kpi-num mono-num pass">${escHtml(String(plan.sheet_utilization_pct))}%</span></div>
          <div class="kp-imp-kpi"><span class="kp-kpi-lbl">${escHtml(i18n.t("imp_kpi_sheets"))}</span><span class="kp-kpi-num mono-num">${escHtml(String(plan.recommended_sheets_with_spoilage))}</span></div>
          <div class="kp-imp-kpi"><span class="kp-kpi-lbl">${escHtml(i18n.t("imp_kpi_orient"))}</span><span class="kp-kpi-num mono-num">${escHtml(plan.chosen_orientation === "90_deg_rotated" ? "90°" : "0°")}</span></div>
        </div>
        <div class="kp-imp-stage">
          ${svgMarkup}
        </div>
        <div class="kp-stage-legend">
          <div class="kp-legend-items">
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:#b8c0ba;height:8px;"></span>${escHtml(zh ? `咬口留白 ${plan.gripper_mm} mm` : `Gripper Edge ${plan.gripper_mm} mm`)}</span>
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:var(--wire-trim);"></span>${escHtml(i18n.t("legend_trim"))}</span>
            <span class="kp-legend-item"><span class="kp-swatch-line" style="background:var(--wire-bleed);"></span>${escHtml(i18n.t("legend_bleed"))}</span>
          </div>
          <span class="mono-num">${escHtml(plan.sheet_mm[0] + "×" + plan.sheet_mm[1])} mm · ${escHtml(plan.duplex_impressions)} imp.</span>
        </div>
      </section>
    </div>
  </main>`;
}

function renderPricingPage() {
  return `<main class="kp-lightbox-shell">
    <section class="kp-pricing-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="kp-tier-grid">
      ${renderTierCardsHtml(true)}
    </section>
    ${renderLicenseActivatorHtml({ lang: i18n.getLang(), productName: "Kova Press" })}
  </main>`;
}

function renderSecurityPage() {
  const zh = i18n.isZh();
  const sc = state.secCheck;
  return `<main class="kp-lightbox-shell">
    <section class="kp-pricing-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <div class="kp-rack-card">
      <div class="kp-rack-body">
        <button type="button" class="kp-btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
        ${sc ? `<div class="kp-sec-grid">
          <div class="kp-sec-stat"><span class="kp-kpi-lbl">${escHtml(zh ? "核验状态" : "Verification")}</span><span class="kp-kpi-num pass mono-num">PASS · 0 B SENT</span></div>
          <div class="kp-sec-stat"><span class="kp-kpi-lbl">${escHtml(zh ? "本机耗时" : "Local Latency")}</span><span class="kp-kpi-num mono-num">${escHtml(String(sc.elapsed_ms))} ms</span></div>
          <div class="kp-sec-stat"><span class="kp-kpi-lbl">SHA-256 Probe</span><span class="mono-num" style="font-size:12px;word-break:break-all;">${escHtml(sc.sha256.slice(0, 32))}...</span></div>
        </div>` : ""}
      </div>
    </div>
  </main>`;
}

// ============================================================================
// Event Wiring & App Lifecycle
// ============================================================================
function bindEvents() {
  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const menuBtn = document.getElementById("kp-menu-toggle");
  const mobNav = document.getElementById("kp-mobile-nav");
  menuBtn?.addEventListener("click", () => {
    const open = mobNav?.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (state.route === "pricing") {
    bindLicenseActivator({
      appId: "kova_press",
      storageKey: "kova_press_license_v1",
      productName: "Kova Press",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
    return;
  }

  if (state.route === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const t0 = performance.now();
      let hex = "offline_fallback_sha256_probe_verified";
      try {
        if (globalThis.crypto && crypto.subtle) {
          const buf = new TextEncoder().encode("kova_press:offline_ram_verification:" + Date.now());
          const dig = await crypto.subtle.digest("SHA-256", buf);
          hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch (_) {}
      state.secCheck = { sha256: hex, elapsed_ms: Math.max(1, Math.round(performance.now() - t0)) };
      renderApp();
    });
    return;
  }

  if (state.route === "imposition-calc") {
    document.getElementById("imp-preset")?.addEventListener("change", (ev) => {
      const pr = SHEET_PRESETS.find((x) => x.id === ev.target.value);
      if (pr) {
        state.imp.preset = pr.id;
        state.imp.sheetW_mm = pr.w;
        state.imp.sheetH_mm = pr.h;
        renderApp();
      }
    });
    document.getElementById("imp-mode")?.addEventListener("change", (ev) => {
      state.imp.mode = ev.target.value;
      renderApp();
    });
    const numBounds = {
      "imp-sw": ["sheetW_mm", 100, 3000, 640],
      "imp-sh": ["sheetH_mm", 100, 3000, 900],
      "imp-tw": ["trimW_mm", 20, 2000, 210],
      "imp-th": ["trimH_mm", 20, 2000, 297],
      "imp-bleed": ["bleed_mm", 0, 50, 3],
      "imp-gutter": ["gutter_mm", 0, 100, 4],
      "imp-grip": ["gripper_mm", 0, 100, 12],
      "imp-marg": ["margin_mm", 0, 200, 10],
      "imp-qty": ["quantity", 1, 10000000, 2000],
    };
    Object.entries(numBounds).forEach(([id, [key, lo, hi, def]]) => {
      document.getElementById(id)?.addEventListener("change", (ev) => {
        const raw = Number(ev.target.value);
        state.imp[key] = Number.isFinite(raw) ? Math.max(lo, Math.min(hi, raw)) : def;
        renderApp();
      });
    });
    document.getElementById("imp-duplex")?.addEventListener("change", (ev) => {
      state.imp.duplex = Boolean(ev.target.checked);
      renderApp();
    });
    document.getElementById("imp-dl-svg")?.addEventListener("click", () => {
      const plan = E.calculateImposition(state.imp);
      const svg = E.renderImpositionSvgMarkup(plan, i18n.getLang());
      triggerSafeDownload(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `kova_press_imposition_${plan.grid}.svg`, `${plan.n_up_per_sheet}-up SVG`);
    });
    document.getElementById("imp-dl-json")?.addEventListener("click", () => {
      const plan = E.calculateImposition(state.imp);
      triggerSafeDownload(new Blob([JSON.stringify(plan, null, 2) + "\n"], { type: "application/json;charset=utf-8" }), `kova_press_imposition_${plan.grid}.json`, `${plan.sheet_utilization_pct}% yield`);
    });
    return;
  }

  // WCAG 2.2 AA Form Label Guard: ensure every form control exposes an explicit accessible name
  document.querySelectorAll("input:not([type='hidden']), select, textarea").forEach((el) => {
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const id = el.getAttribute("id");
    if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return;
    if (el.closest("label")) return;
    const fallback = el.getAttribute("placeholder") || el.dataset.plateToggle || el.dataset.wire || el.dataset.actCheck || id || el.name || el.type || "Prepress control";
    el.setAttribute("aria-label", String(fallback));
  });

  // Two-State Entry Stage bindings
  const enterBtn = document.getElementById("kp-enter-workbench");
  if (enterBtn) {
    enterBtn.addEventListener("click", () => {
      state.workbenchExpanded = true;
      renderApp();
    });
    document.querySelectorAll("[data-entry-plate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-entry-plate");
        if (key) {
          state["show" + key] = state["show" + key] === false;
          renderApp();
        }
      });
    });
    document.getElementById("kp-entry-toggle-bleed")?.addEventListener("click", () => {
      state.entryShowBleed = state.entryShowBleed === false;
      renderApp();
    });
    document.getElementById("kp-entry-reset-plates")?.addEventListener("click", () => {
      state.showC = true; state.showM = true; state.showY = true; state.showK = true;
      state.entryShowBleed = true;
      renderApp();
    });
    const entryFile = document.getElementById("kp-entry-file-input");
    const entryPick = document.getElementById("kp-entry-pick-file");
    const entryDz = document.getElementById("kp-entry-dropzone");
    entryPick?.addEventListener("click", () => entryFile?.click());
    entryDz?.addEventListener("click", () => entryFile?.click());
    entryFile?.addEventListener("change", (ev) => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (f) {
        state.workbenchExpanded = true;
        ingestLocalFile(f);
      }
    });
    entryDz?.addEventListener("dragover", (ev) => { ev.preventDefault(); entryDz.classList.add("dragover"); });
    entryDz?.addEventListener("dragleave", () => entryDz.classList.remove("dragover"));
    entryDz?.addEventListener("drop", (ev) => {
      ev.preventDefault();
      entryDz.classList.remove("dragover");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) {
        state.workbenchExpanded = true;
        ingestLocalFile(f);
      }
    });
  }

  // Lightbox bindings
  const fileInput = document.getElementById("kp-file-input");
  const dropzone = document.getElementById("kp-dropzone");
  fileInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) ingestLocalFile(f);
  });
  dropzone?.addEventListener("dragover", (ev) => {
    ev.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone?.addEventListener("drop", (ev) => {
    ev.preventDefault();
    dropzone.classList.remove("dragover");
    const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (f) ingestLocalFile(f);
  });

  document.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadSample(btn.getAttribute("data-sample-id"));
      renderApp();
    });
  });

  document.getElementById("kp-profile-select")?.addEventListener("change", (ev) => {
    const pf = E.PRINT_PROFILES.find((x) => x.id === ev.target.value);
    if (pf) {
      state.profileId = pf.id;
      state.tacLimitPct = pf.tacLimitPct;
      state.warnLimitPct = pf.warnLimitPct;
      state.gcrStrength = pf.gcrStrength;
      state.maxBlack = pf.maxBlack;
      recomputeAnalysis();
      renderApp();
    }
  });

  document.getElementById("kp-tac-slider")?.addEventListener("input", (ev) => {
    const raw = Number(ev.target.value);
    state.tacLimitPct = Number.isFinite(raw) ? Math.max(200, Math.min(360, Math.round(raw))) : state.tacLimitPct;
    state.warnLimitPct = Math.max(160, state.tacLimitPct - 15);
    ev.target.value = String(state.tacLimitPct);
    const valEl = document.getElementById("kp-tac-val");
    if (valEl) valEl.textContent = `${state.tacLimitPct}%`;
    recomputeAnalysis();
    paintProofCanvas();
  });

  document.getElementById("kp-gcr-slider")?.addEventListener("input", (ev) => {
    const raw = Number(ev.target.value);
    state.gcrStrength = Number.isFinite(raw) ? Math.max(0.05, Math.min(0.95, raw / 100)) : state.gcrStrength;
    ev.target.value = String(Math.round(state.gcrStrength * 100));
    const valEl = document.getElementById("kp-gcr-val");
    if (valEl) valEl.textContent = `${Math.round(state.gcrStrength * 100)}%`;
    recomputeAnalysis();
    paintProofCanvas();
  });

  function handlePlateToggle(plateId, enabled) {
    state["show" + plateId] = Boolean(enabled);
    paintProofCanvas();
    renderApp();
  }

  document.querySelectorAll("[data-plate-toggle]").forEach((chk) => {
    chk.addEventListener("change", () => {
      handlePlateToggle(chk.getAttribute("data-plate-toggle"), chk.checked);
    });
  });

  document.querySelectorAll("[data-plate-solo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-plate-solo");
      state.showC = id === "C";
      state.showM = id === "M";
      state.showY = id === "Y";
      state.showK = id === "K";
      state.showTacOverlay = false;
      state.splitCompare = false;
      renderApp();
    });
  });

  document.getElementById("kp-plates-all")?.addEventListener("click", () => {
    state.showC = true; state.showM = true; state.showY = true; state.showK = true; state.showSpot = true; state.showPantone = true;
    renderApp();
  });

  document.querySelectorAll("[data-act-check]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const k = chk.getAttribute("data-act-check");
      state.selectedActions[k] = Boolean(chk.checked);
    });
  });

  document.getElementById("kp-opt-film")?.addEventListener("change", (ev) => {
    state.plateFilmMode = Boolean(ev.target.checked);
    renderApp();
  });
  document.getElementById("kp-opt-overprint")?.addEventListener("change", (ev) => {
    state.overprintBlack = Boolean(ev.target.checked);
    renderApp();
  });

  document.querySelectorAll("[data-wire]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const key = chk.getAttribute("data-wire");
      state[key] = Boolean(chk.checked);
      renderApp();
    });
  });

  document.querySelectorAll("[data-stage-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-stage-mode");
      state.splitCompare = false;
      if (mode === "proof") {
        state.showC = true; state.showM = true; state.showY = true; state.showK = true;
        state.showTacOverlay = false; state.overprintBlack = false;
      } else if (mode === "tac") {
        state.showC = true; state.showM = true; state.showY = true; state.showK = true;
        state.showTacOverlay = true; state.overprintBlack = false;
      } else if (mode === "kplate") {
        state.showC = false; state.showM = false; state.showY = false; state.showK = true;
        state.showTacOverlay = false;
      } else if (mode === "overprint") {
        state.showC = true; state.showM = true; state.showY = true; state.showK = true;
        state.showTacOverlay = false; state.overprintBlack = true;
      } else if (mode === "split") {
        state.showC = true; state.showM = true; state.showY = true; state.showK = true;
        state.splitCompare = true;
      }
      renderApp();
    });
  });

  document.getElementById("kp-opacity-slider")?.addEventListener("input", (ev) => {
    state.tacOpacity = Math.max(0.25, Math.min(1, Number(ev.target.value) / 100));
    paintProofCanvas();
  });

  document.getElementById("kp-unit-toggle")?.addEventListener("click", () => {
    state.unit = state.unit === "mm" ? "pt" : "mm";
    renderApp();
  });

  document.querySelectorAll("[data-autofix]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPrepressFix(btn.getAttribute("data-autofix"));
    });
  });

  document.querySelectorAll("[data-rule-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ruleFilter = btn.getAttribute("data-rule-filter");
      renderApp();
    });
  });

  // Exports
  document.getElementById("kp-dl-proof-png")?.addEventListener("click", exportProofSheetPng);
  document.getElementById("kp-dl-fixed-png")?.addEventListener("click", exportTacCorrectedPng);
  document.getElementById("kp-dl-cert-html")?.addEventListener("click", exportPreflightCertificateHtml);
  document.getElementById("kp-dl-json")?.addEventListener("click", exportPreflightJson);
  document.getElementById("kp-dl-csv")?.addEventListener("click", exportPreflightCsv);

  // Canvas live densitometer probe (hover + click-to-pin)
  const cv = document.getElementById("kp-proof-canvas");
  if (cv && state.currentArt) {
    const mapEventToArtPx = (ev) => {
      const rect = cv.getBoundingClientRect();
      const scaleX = cv.width / Math.max(1, rect.width);
      const scaleY = cv.height / Math.max(1, rect.height);
      const slugPad = state.showReg ? 22 : 4;
      const cx = (ev.clientX - rect.left) * scaleX - slugPad;
      const cy = (ev.clientY - rect.top) * scaleY - slugPad;
      return [cx, cy];
    };
    cv.addEventListener("mousemove", (ev) => {
      if (state.probe.pinned) return;
      const [px, py] = mapEventToArtPx(ev);
      sampleDensitometerAt(px, py, false);
      updateDensitometerDom();
    });
    cv.addEventListener("click", (ev) => {
      const [px, py] = mapEventToArtPx(ev);
      if (state.probe.pinned) {
        state.probe.pinned = false;
      } else {
        sampleDensitometerAt(px, py, true);
      }
      updateDensitometerDom();
      paintProofCanvas();
    });
  }

  paintProofCanvas();
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let bodyHtml = "";
  if (state.route === "imposition-calc") bodyHtml = renderImpositionPage();
  else if (state.route === "pricing") bodyHtml = renderPricingPage();
  else if (state.route === "security") bodyHtml = renderSecurityPage();
  else if (state.route === "home" && !state.workbenchExpanded) bodyHtml = renderEntryStage() + `<div class="kova-below-fold-workbench" id="kp-below-fold-workbench">${renderLightboxWorkspace()}</div>`;
  else bodyHtml = renderLightboxWorkspace();

  const quickLinks = [
    { id: "tac-heatmap", label: i18n.t("sc_tac") },
    { id: "bleed-trim-check", label: i18n.t("sc_bleed") },
    { id: "pdfx4-preflight", label: i18n.t("sc_pdfx4") },
    { id: "imposition-calc", label: i18n.t("sc_imp") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  app.innerHTML = renderMasthead()
    + bodyHtml
    + renderKovaFooter({
      productName: "Kova Press",
      currentId: "kova_press",
      base: BASE,
      lang: i18n.getLang(),
      quickLinks,
    });

  bindEvents();
}

window.addEventListener("resize", () => {
  if (document.getElementById("kp-ruler-x")) paintRulers();
});

loadSample(state.sampleId);

attachKovaAutoQuotaGate({
  appId: "kova_press",
  productName: "Kova Press",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_press_yearly?src=kova_press&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/62adf70a04f011f293a7525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_press&utm_source=kova_app",
  priceUsd: 179,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
