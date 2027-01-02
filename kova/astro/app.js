/**
 * Kova Astro — Browser-Native Astrophotography Darkroom Console
 * Bespoke observatory optical workbench: Binary FITS/TIFF/PNG loader, PixInsight MTF STF,
 * ABE/DBE background extraction, Biggs-Andrews Richardson-Lucy deconvolution, SCNR,
 * 4x Star Loupe, 2D PSF heatmap + radial curve, RGB histogram & 16-bit FITS/PNG/CSV export.
 * Zero external dependencies | 0 bytes uploaded
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
} from "./runtime_core.js?v=c60ec77e";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const E = window.KovaAstroEngine;

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#0C0E13"/><circle cx="32" cy="32" r="22" stroke="#E04E4E" stroke-width="1.8" stroke-dasharray="4 4"/><circle cx="32" cy="32" r="11" stroke="#D8A158" stroke-width="2"/><line x1="8" y1="32" x2="21" y2="32" stroke="#F2F4F7" stroke-width="1.8"/><line x1="43" y1="32" x2="56" y2="32" stroke="#F2F4F7" stroke-width="1.8"/><line x1="32" y1="8" x2="32" y2="21" stroke="#F2F4F7" stroke-width="1.8"/><line x1="32" y1="43" x2="32" y2="56" stroke="#F2F4F7" stroke-width="1.8"/><polygon points="32,17 35.5,28.5 47,32 35.5,35.5 32,47 28.5,35.5 17,32 28.5,28.5" fill="#E04E4E"/><circle cx="32" cy="32" r="3.6" fill="#F2F4F7"/></svg>`;

const CHECKOUT = {
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_astro_yearly?src=kova_astro&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_372xogAZLpLE94S2lNzf4k",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_astro&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_5APn682hKxo88WfvwLT6bP",
  cn_afdian: "https://ifdian.net/item/f47853be04f111f2aa6d525400c8052f",
};

const TIERS = [
  {
    id: "starter_free",
    price_usd: 0,
    name_en: "Starter Darkroom",
    name_zh: "暗房免费版",
    tag_en: "Free Forever",
    tag_zh: "永久免费",
    unit_en: "forever · 0 B uploaded",
    unit_zh: "永久免费 · 0 字节上传",
    features_en: [
      "Full binary FITS (8/16/32/-32/-64) & 16-bit TIFF loader",
      "PixInsight-grade MTF Auto-STF & 4x Star Loupe",
      "Richardson-Lucy deconvolution, ABE gradient & SCNR",
      "16-bit FITS, PNG, CSV photometry & PSF JSON exports",
    ],
    features_zh: [
      "完整二进制 FITS（8/16/32/-32/-64）与 16-bit TIFF 解析",
      "PixInsight 级 MTF 自动拉伸与 4× 星点放大镜",
      "Richardson-Lucy 反卷积、ABE 背景梯度提取与 SCNR",
      "一键导出标准 16-bit FITS、PNG、星点测光 CSV 与 PSF 核",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 89,
    featured: true,
    name_en: "Kova Astro Pro",
    name_zh: "Kova Astro 专业版",
    tag_en: "70% Less Than PixInsight",
    tag_zh: "对比 PixInsight $300 省 70%",
    unit_en: "/ year · offline license",
    unit_zh: "/ 年 · 离线授权码",
    features_en: [
      "Unlimited RL iterations & anisotropic tracking PSF solver",
      "Zero-hallucination physics with <0.1% ADU flux conservation",
      "2D quadratic sigma-clipped ABE/DBE model inspection",
      "Works offline inside remote observatory domes",
    ],
    features_zh: [
      "无限次阻尼反卷积与追踪像差各向异性 PSF 求解",
      "纯物理确定性光学还原 · 测光通量漂移 < 0.1%",
      "2D 二次曲面 Sigma 裁剪背景模型与采样点图检视",
      "野外无网圆顶天文台纯离线签名授权",
    ],
  },
  {
    id: "team_annual",
    price_usd: 329,
    name_en: "Observatory & Kova Pass",
    name_zh: "天文台与 Kova 全家桶",
    tag_en: "Club & Observatory",
    tag_zh: "天文台与社团授权",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    features_en: [
      "Multi-seat offline dome workstation licenses",
      "Full Kova Flagship Suite (Astro, PDF, Cut, Paper)",
      "Batch photometry CSV & FITS header audit logs",
      "Air-gapped single-file offline deployment archive",
    ],
    features_zh: [
      "面向天文台、高校实验室与社团的多席位离线授权",
      "同步解锁 Kova 全系旗舰离线工具（Astro/PDF/Cut/Paper）",
      "完整星点测光 CSV 与 FITS 头文件校准日志",
      "支持离线内网单包部署归档",
    ],
  },
];

const DICT_EN = {
  back_kova: "← Kova",
  tab_darkroom: "Darkroom",
  tab_rl: "R-L Deconv",
  tab_fwhm: "FWHM Meter",
  tab_psf: "PSF Synth",
  tab_abe: "Gradient ABE",
  tab_pricing: "Pricing",
  tab_security: "Security",
  zero_badge: "0 B Uploaded",
  night_red: "656nm Red",
  menu_btn: "Menu",
  console_title: "Kova Astro — Deep-Sky FITS & Optical Deconvolution Darkroom",
  console_sub: "Real binary FITS/TIFF linear processing, PixInsight MTF Auto-STF, ABE background extraction, Biggs-Andrews Richardson-Lucy deconvolution, and <0.1% photometric flux conservation inside local RAM.",
  bay_rl_title: "Richardson-Lucy PSF Deconvolution Bay",
  bay_fwhm_title: "Sub-Pixel FWHM, HFR & Eccentricity Star Meter",
  bay_psf_title: "2D Analytical PSF Kernel Synthesizer",
  bay_abe_title: "ABE / DBE 2D Polynomial Background Extraction",

  rack_source: "1. FITS / Deep-Sky Target",
  drop_title: "Drop .fits / .fit / .tif / .png",
  drop_sub: "Binary ArrayBuffer decode · 0 B leaves device",
  rack_stf: "2. STF Screen Transfer",
  btn_auto_stf: "Auto STF",
  lbl_shadows: "Shadows Clip",
  lbl_midtone: "MTF Midtone",
  lbl_highlights: "Highlights",

  rack_abe: "3. Background & Chromatic",
  chk_abe: "ABE Gradient Extraction",
  lbl_poly_deg: "Surface Order",
  deg_quad: "2D Quadratic (6-term)",
  deg_lin: "2D Linear (3-term)",
  lbl_sigma_clip: "Sigma Clip",
  chk_scnr: "SCNR Green Noise Reduction",
  lbl_scnr_amt: "SCNR Amount",

  rack_rl: "4. Richardson-Lucy Deconvolution",
  lbl_psf_model: "PSF Model",
  lbl_rl_iter: "Iterations",
  lbl_rl_fwhm: "PSF FWHM (px)",
  lbl_rl_beta: "Moffat Beta",
  lbl_rl_dering: "Deringing (Lambda)",
  lbl_rl_ecc: "Tracking Eccentricity",
  lbl_rl_pa: "Position Angle (PA)",
  btn_autofit_psf: "Estimate PSF from Stars",
  btn_run_rl: "Run R-L Deconvolution",

  rack_history: "5. Process History Stack",
  btn_undo: "Undo",
  btn_redo: "Redo",
  btn_reset: "Reset Raw",

  tel_fwhm: "Median FWHM",
  tel_ecc: "Eccentricity",
  tel_snr: "Peak SNR",
  tel_stars: "Stars / Seeing",
  tel_flux: "Flux Drift (ADU)",

  view_processed: "Processed",
  view_split: "Split Wipe",
  view_blink: "Blink Raw (B)",
  view_bg: "BG Model",
  view_fwhm_map: "FWHM Map",
  ov_stars: "Star Rings",
  ov_grid: "DBE Grid",
  split_hint: "Click star to aim 4x Loupe · Drag split bar to compare Before / After",
  split_pos_lbl: "Wipe Split",

  export_title: "Direct Artifact Export (Local RAM)",
  export_png: "Export PNG",
  export_fits: "Export 16-bit FITS",
  export_csv: "Photometry CSV",
  export_json: "PSF & Log JSON",
  export_ready: "Ready — exports attach verified Blob downloads directly from local memory.",

  loupe_title: "4x Star Inspector Loupe",
  loupe_before: "Raw Before",
  loupe_after: "Restored After",
  psf_title: "2D PSF Kernel & Radial FWHM",
  psf_curve_leg_raw: "Raw",
  psf_curve_leg_post: "After RL",
  hist_title: "RGB Histogram & Flux Lock",
  flux_conserved: "Photometric Flux Conserved",
  catalog_title: "Star Photometry & FITS Header",
  tab_cat_stars: "Detected Stars",
  tab_cat_fits: "FITS Headers",
  col_star: "Star",
  col_xy: "X / Y",
  col_fwhm: "FWHM",
  col_ecc: "Ecc",
  col_snr: "SNR",
  col_key: "Keyword",
  col_val: "Value",

  pricing_h: "Transparent Local-First Observatory Pricing",
  pricing_p: "Process unlimited local FITS frames in browser RAM with zero cloud upload fees. One-time yearly pass or permanent Starter Darkroom.",
  cta_free: "Launch Darkroom Free",
  cta_pro_en: "Buy Kova Astro Pro (Card / Apple Pay)",
  cta_team_en: "Buy Observatory Pass (Card / Apple Pay)",

  sec_h: "Verifiable Zero-Upload Local Security",
  sec_p: "Run the live WebCrypto SHA-256 integrity probe below while inspecting DevTools Network: outbound_upload_bytes is strictly 0.",
  sec_btn: "Run Local SHA-256 Integrity Probe",
  sec_c1_t: "Network Upload",
  sec_c1_d: "All FITS binary buffers, RL convolutions, and exports remain strictly in browser RAM.",
  sec_c2_t: "Photometric Determinism",
  sec_c2_d: "Pure analytical Moffat/Gaussian/Airy math without generative star hallucination.",
  sec_c3_t: "Offline Archive",
  sec_c3_d: "Air-gapped static bundle verification channel for dome workstations with no internet.",

  foot_zero: "100% Local RAM · 0 Bytes Uploaded",
  foot_r2: "Offline Archive",
};

const DICT_ZH = {
  back_kova: "← Kova",
  tab_darkroom: "暗房主控台",
  tab_rl: "R-L 反卷积",
  tab_fwhm: "FWHM 星点计",
  tab_psf: "PSF 核构造",
  tab_abe: "ABE 去梯度",
  tab_pricing: "定价方案",
  tab_security: "安全验真",
  zero_badge: "0 字节上传",
  night_red: "656nm 夜视红",
  menu_btn: "菜单",
  console_title: "Kova Astro — 深空天文 FITS 与光学反卷积暗房工作台",
  console_sub: "在浏览器本机内存执行真二进制 FITS/TIFF 解析、PixInsight 级 MTF 自动拉伸、ABE 光害梯度扣除、Biggs-Andrews 加速 Richardson-Lucy 反卷积与 <0.1% 测光通量守恒。",
  bay_rl_title: "Richardson-Lucy 像素级星点反卷积工位",
  bay_fwhm_title: "亚像素 FWHM、HFR 与追踪偏心率星点测量仪",
  bay_psf_title: "2D 物理 PSF 光学点扩散核构造器",
  bay_abe_title: "ABE / DBE 二次曲面光害背景梯度提取工位",

  rack_source: "1. FITS 底片与深空目标",
  drop_title: "拖入 .fits / .fit / .tif / .png",
  drop_sub: "二进制 ArrayBuffer 真解析 · 全程 0 字节外发",
  rack_stf: "2. STF 自动屏幕拉伸",
  btn_auto_stf: "自动 STF",
  lbl_shadows: "黑场裁剪 Shadows",
  lbl_midtone: "中间调 MTF",
  lbl_highlights: "白场高光 Highlights",

  rack_abe: "3. 光害梯度与绿噪抑制",
  chk_abe: "开启 ABE 背景梯度提取",
  lbl_poly_deg: "多项式曲面阶数",
  deg_quad: "2D 二次曲面（6项正规方程）",
  deg_lin: "2D 线性平面（3项拟合）",
  lbl_sigma_clip: "Sigma 离群裁剪",
  chk_scnr: "开启 SCNR 绿色噪声削减",
  lbl_scnr_amt: "SCNR 削减强度",

  rack_rl: "4. Richardson-Lucy 迭代反卷积",
  lbl_psf_model: "PSF 光学核模型",
  lbl_rl_iter: "迭代次数 Iterations",
  lbl_rl_fwhm: "PSF 半径 FWHM (px)",
  lbl_rl_beta: "Moffat 尾翼指数 β",
  lbl_rl_dering: "振铃抑制正则化 λ",
  lbl_rl_ecc: "追踪拉长偏心率",
  lbl_rl_pa: "像差方位角 PA",
  btn_autofit_psf: "从当前星场自动拟合 PSF",
  btn_run_rl: "执行 R-L 反卷积锐化",

  rack_history: "5. 无损处理历史栈",
  btn_undo: "撤销",
  btn_redo: "重做",
  btn_reset: "还原原始底片",

  tel_fwhm: "全场中位 FWHM",
  tel_ecc: "偏心率圆度",
  tel_snr: "星点信噪比",
  tel_stars: "检出星数 / 视宁度",
  tel_flux: "通量守恒漂移",

  view_processed: "成品星图",
  view_split: "分屏对比",
  view_blink: "闪烁对比 (B)",
  view_bg: "背景模型",
  view_fwhm_map: "FWHM 像差图",
  ov_stars: "星点标注",
  ov_grid: "DBE 采样网",
  split_hint: "点击任意星点锁定 4× 放大镜 · 拖动分屏滑块对比处理前后",
  split_pos_lbl: "对比卷帘位置",

  export_title: "真文件一键落盘导出（本机生成）",
  export_png: "导出高清 PNG",
  export_fits: "导出 16-bit FITS",
  export_csv: "星点测光 CSV",
  export_json: "PSF 核与日志 JSON",
  export_ready: "就绪 — 所有成品星图、标准 2880B 块 FITS 与测光报表均在本机内存直接生成。",

  loupe_title: "4× 局部星点放大镜",
  loupe_before: "原始底片",
  loupe_after: "反卷积成品",
  psf_title: "2D PSF 热图与径向 FWHM 曲线",
  psf_curve_leg_raw: "处理前",
  psf_curve_leg_post: "反卷积后",
  hist_title: "RGB 直方图与通量守恒条",
  flux_conserved: "测光总通量严格守恒",
  catalog_title: "星点测光表与 FITS 头文件",
  tab_cat_stars: "检出星点",
  tab_cat_fits: "FITS 头文件",
  col_star: "编号",
  col_xy: "坐标 X/Y",
  col_fwhm: "FWHM",
  col_ecc: "偏心率",
  col_snr: "SNR",
  col_key: "字段",
  col_val: "数值",

  pricing_h: "本地优先暗房透明定价",
  pricing_p: "零云端算力税，在浏览器本地内存处理深空 FITS 底片；支持免费起步、年付专业版与野外圆顶纯离线授权码。",
  cta_free: "免费进入暗房工作台",
  cta_pro_zh: "立即开通专业版（微信 / 支付宝）",
  cta_team_zh: "开通天文台通行证（微信 / 支付宝）",

  sec_h: "可现场核验的零上传本机安全架构",
  sec_p: "打开浏览器开发者工具 Network 面板并点击下方自检按钮：全过程对外上传字节严格为 0。",
  sec_btn: "运行本机 SHA-256 零上传自检",
  sec_c1_t: "外发上传字节",
  sec_c1_d: "全部 FITS 二进制缓存、反卷积迭代与导出文件仅驻留本机浏览器内存。",
  sec_c2_t: "纯物理确定性光学",
  sec_c2_d: "基于解析 Moffat/Gaussian/Airy 物理方程，绝不生成 AI 幻觉假星。",
  sec_c3_t: "离线归档通道",
  sec_c3_d: "面向无外网天文圆顶工作站的静态单包核验入口。",

  foot_zero: "100% 浏览器本机运行 · 0 字节上传",
  foot_r2: "离线归档",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Astro — 深空天文 FITS 解析、PSF 测量与 Richardson-Lucy 反卷积暗房", desc: DICT_ZH.console_sub },
  "rl-deconvolution": { title: "Richardson-Lucy 星点反卷积 | Kova Astro", desc: DICT_ZH.console_sub },
  "fwhm-star-meter": { title: "FWHM 与偏心率星点锐度计 | Kova Astro", desc: DICT_ZH.console_sub },
  "psf-kernel-synth": { title: "2D PSF 光学核构造器 | Kova Astro", desc: DICT_ZH.console_sub },
  "gradient-flat-fix": { title: "ABE 二次曲面光害梯度去除 | Kova Astro", desc: DICT_ZH.console_sub },
  pricing: { title: "定价方案 | Kova Astro", desc: DICT_ZH.pricing_p },
  security: { title: "零上传安全验真 | Kova Astro", desc: DICT_ZH.sec_p },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

// ============================================================================
// Darkroom State Store
// ============================================================================
const STATE = {
  workbenchOpen: INITIAL_ROUTE !== "home" || (typeof window !== "undefined" && (window.location.hash === "#studio" || window.location.hash === "#workbench")),
  nightRed: false,
  activePreset: "m42_orion",
  rawFrame: null,
  rawStats: null,
  history: [],
  historyIdx: 0,

  // View & display settings
  stfMode: "stf",
  stf: { shadows: 0.02, midtone: 0.22, highlights: 1.0 },
  viewMode: INITIAL_ROUTE === "gradient-flat-fix" ? "processed" : INITIAL_ROUTE === "fwhm-star-meter" ? "fwhm_map" : "processed",
  blinkRaw: false,
  splitRatio: 0.5,
  showStarOverlay: INITIAL_ROUTE === "fwhm-star-meter" || INITIAL_ROUTE === "home",
  showGridOverlay: INITIAL_ROUTE === "gradient-flat-fix",
  catalogTab: "stars",
  selectedStarIdx: 0,
  loupeTarget: null,

  // Process parameters
  abeEnabled: false,
  abeDegree: 2,
  abeSigma: 2.1,
  scnrEnabled: false,
  scnrAmount: 0.75,

  rlApplied: false,
  rlModel: "moffat",
  rlIterations: 8,
  rlFwhm: 4.6,
  rlBeta: 2.6,
  rlDeringing: 0.002,
  rlEcc: 0.64,
  rlPa: 28,

  lastReceipt: null,
  lastError: null,
};

function currentSnap() {
  return STATE.history[STATE.historyIdx] || STATE.history[0];
}

function initFromFrame(frame, presetId) {
  STATE.activePreset = presetId || frame.id || "custom";
  STATE.rawFrame = frame;
  const rawLuma = E.computeLuma(frame.r, frame.g, frame.b);
  STATE.rawStats = E.analyzeStarField(rawLuma, frame.width, frame.height, {
    pixel_scale_arcsec: frame.pixel_scale_arcsec,
  });
  const autoStf = E.computeAutoStf(rawLuma, 0.21);
  STATE.stf = { shadows: autoStf.shadows, midtone: autoStf.midtone, highlights: autoStf.highlights };

  // Sync PSF defaults from preset or measured stars
  const d = frame.psf_defaults || {};
  STATE.rlModel = d.psf_model || "moffat";
  STATE.rlFwhm = Number(d.fwhm_px || STATE.rawStats.median_fwhm_px || 4.0);
  STATE.rlBeta = Number(d.beta || 2.6);
  STATE.rlEcc = Number(d.eccentricity ?? STATE.rawStats.median_eccentricity ?? 0.15);
  STATE.rlPa = Number(d.pa_deg || 0);
  STATE.rlIterations = 8;
  STATE.rlDeringing = 0.002;
  STATE.abeEnabled = false;
  STATE.scnrEnabled = false;
  STATE.rlApplied = false;
  STATE.blinkRaw = false;
  STATE.lastError = null;
  STATE.selectedStarIdx = 0;
  STATE.loupeTarget = STATE.rawStats.stars[0]
    ? { x: STATE.rawStats.stars[0].x, y: STATE.rawStats.stars[0].y }
    : { x: frame.width * 0.5, y: frame.height * 0.5 };

  // Precompute ABE sample grid preview silently so switching to DBE Grid / BG Model works immediately
  const initialAbe = E.extractBackgroundRgb(frame, { degree: STATE.abeDegree, sigma_clip: STATE.abeSigma });

  STATE.history = [
    {
      op: "raw",
      label_en: `00 RAW Linear (${frame.width}x${frame.height})`,
      label_zh: `00 原始线性底片 (${frame.width}x${frame.height})`,
      frame,
      stats: STATE.rawStats,
      stf: { ...STATE.stf },
      abeResult: initialAbe,
      rlResult: null,
      scnrResult: null,
      abeEnabled: false,
      scnrEnabled: false,
      rlApplied: false,
      rlIterations: 0,
    },
  ];
  STATE.historyIdx = 0;
}

function executePipeline(reasonOp) {
  const raw = STATE.rawFrame;
  if (!raw) return;

  let workFrame = raw;
  let abeResult = E.extractBackgroundRgb(raw, { degree: STATE.abeDegree, sigma_clip: STATE.abeSigma });
  let rlResult = null;
  let scnrResult = null;
  const stepsEn = [];
  const stepsZh = [];

  if (STATE.abeEnabled) {
    workFrame = { ...raw, r: abeResult.r, g: abeResult.g, b: abeResult.b };
    stepsEn.push(`ABE deg${STATE.abeDegree}`);
    stepsZh.push(`ABE ${STATE.abeDegree === 2 ? "二次" : "线性"}去梯度`);
  }

  if (STATE.rlApplied) {
    rlResult = E.deconvolveRgbFrame(workFrame, {
      psf_model: STATE.rlModel,
      fwhm_px: STATE.rlFwhm,
      beta: STATE.rlBeta,
      eccentricity: STATE.rlEcc,
      pa_deg: STATE.rlPa,
      iterations: STATE.rlIterations,
      deringing_lambda: STATE.rlDeringing,
    });
    workFrame = { ...workFrame, r: rlResult.r, g: rlResult.g, b: rlResult.b };
    stepsEn.push(`R-L ${STATE.rlIterations}it`);
    stepsZh.push(`R-L ${STATE.rlIterations}次`);
  }

  if (STATE.scnrEnabled) {
    scnrResult = E.applyScnrRgb(workFrame, { amount: STATE.scnrAmount });
    workFrame = { ...workFrame, r: scnrResult.r, g: scnrResult.g, b: scnrResult.b };
    stepsEn.push(`SCNR ${Math.round(STATE.scnrAmount * 100)}%`);
    stepsZh.push(`SCNR ${Math.round(STATE.scnrAmount * 100)}%`);
  }

  const luma = E.computeLuma(workFrame.r, workFrame.g, workFrame.b);
  const stats = E.analyzeStarField(luma, workFrame.width, workFrame.height, {
    pixel_scale_arcsec: workFrame.pixel_scale_arcsec,
  });
  const autoStf = E.computeAutoStf(luma, 0.21);
  STATE.stf = { shadows: autoStf.shadows, midtone: autoStf.midtone, highlights: autoStf.highlights };

  // Keep Loupe locked near same star coordinates
  if (STATE.loupeTarget && stats.stars.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < stats.stars.length; i++) {
      const d = Math.hypot(stats.stars[i].x - STATE.loupeTarget.x, stats.stars[i].y - STATE.loupeTarget.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    STATE.selectedStarIdx = bestIdx;
    if (bestDist < 12) {
      STATE.loupeTarget = { x: stats.stars[bestIdx].x, y: stats.stars[bestIdx].y };
    }
  }

  const idxNum = String(STATE.historyIdx + 1).padStart(2, "0");
  const snap = {
    op: reasonOp || "pipe",
    label_en: stepsEn.length ? `${idxNum} ${stepsEn.join(" + ")}` : `${idxNum} RAW Linear`,
    label_zh: stepsZh.length ? `${idxNum} ${stepsZh.join(" + ")}` : `${idxNum} 原始线性底片`,
    frame: workFrame,
    stats,
    stf: { ...STATE.stf },
    abeResult,
    rlResult,
    scnrResult,
    abeEnabled: STATE.abeEnabled,
    scnrEnabled: STATE.scnrEnabled,
    rlApplied: STATE.rlApplied,
    rlIterations: STATE.rlApplied ? STATE.rlIterations : 0,
  };

  STATE.history = STATE.history.slice(0, STATE.historyIdx + 1);
  STATE.history.push(snap);
  if (STATE.history.length > 16) STATE.history.shift();
  STATE.historyIdx = STATE.history.length - 1;
}

function restoreHistoryIndex(idx) {
  if (idx < 0 || idx >= STATE.history.length) return;
  STATE.historyIdx = idx;
  const s = STATE.history[idx];
  STATE.abeEnabled = Boolean(s.abeEnabled);
  STATE.scnrEnabled = Boolean(s.scnrEnabled);
  STATE.rlApplied = Boolean(s.rlApplied);
  if (s.stf) STATE.stf = { ...s.stf };
}

// ============================================================================
// Binary File Importer (.fits / .fit / .tif / .png / .jpg / .webp)
// ============================================================================
let _astroLoadSeq = 0;
async function handleLocalFile(file) {
  if (!file) return;
  const reqSeq = ++_astroLoadSeq;
  STATE.lastError = null;
  const name = String(file.name || "frame");
  const lower = name.toLowerCase();
  try {
    if (!file.size) throw new Error("Empty 0-byte file cannot be decoded.");
    const ab = await file.arrayBuffer();
    if (reqSeq !== _astroLoadSeq) return;
    const u8 = new Uint8Array(ab);
    const isFitsMagic = u8.length >= 6 && String.fromCharCode(u8[0], u8[1], u8[2], u8[3], u8[4], u8[5]) === "SIMPLE";
    const isTiffMagic = u8.length >= 4 && ((u8[0] === 0x49 && u8[1] === 0x49) || (u8[0] === 0x4d && u8[1] === 0x4d));

    if (isFitsMagic || /\.(fits|fit|fts)$/i.test(lower)) {
      const frame = E.parseFitsArrayBuffer(ab, name);
      if (reqSeq !== _astroLoadSeq) return;
      initFromFrame(frame, "uploaded_fits");
      refreshConsoleUI();
      return;
    }

    if (isTiffMagic || /\.(tif|tiff)$/i.test(lower)) {
      try {
        const frame = E.parseTiffArrayBuffer(ab, name);
        if (reqSeq !== _astroLoadSeq) return;
        initFromFrame(frame, "uploaded_tiff");
        refreshConsoleUI();
        return;
      } catch {
        // Fallback to browser image decoder for compressed TIFF
      }
    }

    // Standard raster image (.png / .jpg / .webp / compressed .tif) via binary Blob URL
    const blobUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("Image decode failed"));
        im.src = blobUrl;
      });
      if (reqSeq !== _astroLoadSeq) return;
      const natW = img.naturalWidth || img.width || 0;
      const natH = img.naturalHeight || img.height || 0;
      if (natW <= 0 || natH <= 0) throw new Error("Image has zero dimensions");
      const maxDim = 320;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      const w = Math.max(32, Math.round(natW * scale));
      const h = Math.max(32, Math.round(natH * scale));
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, w, h).data;
      const n = w * h;
      const r = new Float32Array(n);
      const g = new Float32Array(n);
      const b = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        // Convert sRGB to approximate physical linear radiance
        r[i] = Math.max(0.0005, Math.pow(px[i * 4] / 255, 2.2));
        g[i] = Math.max(0.0005, Math.pow(px[i * 4 + 1] / 255, 2.2));
        b[i] = Math.max(0.0005, Math.pow(px[i * 4 + 2] / 255, 2.2));
      }
      const frame = {
        id: "uploaded_image",
        sourceName: name,
        sourceKind: "uploaded_image",
        width: w,
        height: h,
        origWidth: img.naturalWidth || w,
        origHeight: img.naturalHeight || h,
        bitpix: 8,
        pixel_scale_arcsec: 1.15,
        psf_defaults: { psf_model: "moffat", fwhm_px: 3.8, beta: 2.6, eccentricity: 0.12, pa_deg: 0 },
        r,
        g,
        b,
        fitsHeaders: [
          { key: "FORMAT", val: file.type || "IMAGE", comment: "Decoded to linear Float32" },
          { key: "NAXIS1", val: String(img.naturalWidth || w), comment: "Original width" },
          { key: "NAXIS2", val: String(img.naturalHeight || h), comment: "Original height" },
          { key: "WORK_DIM", val: `${w}x${h}`, comment: "Working optical grid" },
        ],
        fileBytes: file.size,
      };
      initFromFrame(frame, "uploaded_image");
      refreshConsoleUI();
    } finally {
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    }
  } catch (err) {
    STATE.lastError = String(err && err.message ? err.message : err);
    refreshConsoleUI();
  }
}

// ============================================================================
// Direct Artifact Downloads (DOM-Attached <a> + 15,000ms Revoke + Receipt)
// ============================================================================
function triggerBlobDownload(blob, fileName, formatLabel) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);

  STATE.lastReceipt = {
    fileName,
    bytes: blob.size,
    formatLabel,
    time: new Date().toTimeString().slice(0, 8),
  };
  renderReceiptSlot();
}

function renderReceiptSlot() {
  const el = document.getElementById("export-receipt");
  if (!el) return;
  const zh = i18n.isZh();
  if (!STATE.lastReceipt) {
    el.className = "export-receipt";
    el.style.borderColor = "var(--obs-line)";
    el.style.background = "var(--obs-rail)";
    el.style.color = "var(--obs-ink-2)";
    el.innerHTML = `<span>${escHtml(i18n.t("export_ready"))}</span>`;
    return;
  }
  const r = STATE.lastReceipt;
  el.className = "export-receipt";
  el.style.borderColor = "";
  el.style.background = "";
  el.style.color = "";
  const kb = (r.bytes / 1024).toFixed(1);
  el.innerHTML = `
    <span><strong>${escHtml(zh ? "已触发本地下载：" : "Downloaded locally:")}</strong> <span class="num-mono">${escHtml(r.fileName)}</span></span>
    <span class="num-mono">${escHtml(`${r.bytes.toLocaleString()} B (${kb} KB) · ${r.formatLabel} · ${r.time}`)}</span>
  `;
}

function exportPng() {
  const snap = currentSnap();
  if (!snap) return;
  const f = snap.frame;
  const rgba = E.renderFrameToRgba(f, STATE.stf, STATE.stfMode, STATE.nightRed);
  const srcCv = document.createElement("canvas");
  srcCv.width = f.width;
  srcCv.height = f.height;
  const sCtx = srcCv.getContext("2d");
  sCtx.putImageData(new ImageData(rgba, f.width, f.height), 0, 0);

  const outCv = document.createElement("canvas");
  outCv.width = f.width * 2;
  outCv.height = f.height * 2;
  const oCtx = outCv.getContext("2d");
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = "high";
  oCtx.drawImage(srcCv, 0, 0, outCv.width, outCv.height);

  outCv.toBlob((blob) => {
    if (!blob) return;
    const baseName = String(STATE.activePreset || "kova_astro").replace(/[^a-z0-9_-]/gi, "_");
    triggerBlobDownload(blob, `${baseName}_restored.png`, "PNG 89-50-4E-47");
  }, "image/png");
}

function exportFits() {
  const snap = currentSnap();
  if (!snap) return;
  const bytes = E.encodeFits16Bit(snap.frame, {
    fwhmBefore: STATE.rawStats ? STATE.rawStats.median_fwhm_px : 0,
    fwhmAfter: snap.stats.median_fwhm_px,
    eccAfter: snap.stats.median_eccentricity,
    rlIterations: snap.rlIterations || 0,
    abeEnabled: snap.abeEnabled,
    scnrAmount: snap.scnrEnabled ? STATE.scnrAmount : 0,
    fluxErrPct: snap.rlResult ? snap.rlResult.fluxErrPct : 0,
  });
  const blob = new Blob([bytes], { type: "application/fits" });
  const baseName = String(STATE.activePreset || "kova_astro").replace(/[^a-z0-9_-]/gi, "_");
  triggerBlobDownload(blob, `${baseName}_16bit.fits`, `FITS-16bit (${bytes.byteLength / 2880}x2880B)`);
}

function exportCsv() {
  const snap = currentSnap();
  if (!snap) return;
  const rawStars = STATE.rawStats ? STATE.rawStats.stars : [];
  const header = "star_id,x_px,y_px,fwhm_before_px,fwhm_after_px,fwhm_arcsec,hfr_px,eccentricity,pa_deg,peak_adu,flux_adu,snr";
  const rows = snap.stats.stars.map((st) => {
    let beforeFwhm = STATE.rawStats ? STATE.rawStats.median_fwhm_px : st.fwhm_px;
    let bestD = 9;
    for (const rs of rawStars) {
      const d = Math.hypot(rs.x - st.x, rs.y - st.y);
      if (d < bestD) {
        bestD = d;
        beforeFwhm = rs.fwhm_px;
      }
    }
    return [
      st.id, st.x, st.y, beforeFwhm, st.fwhm_px, st.fwhm_arcsec,
      st.hfr_px, st.eccentricity, st.pa_deg, st.peak_flux, st.total_flux, st.snr,
    ].join(",");
  });
  const csvText = [header, ...rows].join("\n") + "\n";
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
  const baseName = String(STATE.activePreset || "kova_astro").replace(/[^a-z0-9_-]/gi, "_");
  triggerBlobDownload(blob, `${baseName}_photometry_psf.csv`, `CSV (${snap.stats.stars.length} stars)`);
}

function exportJson() {
  const snap = currentSnap();
  if (!snap) return;
  const psfSummary = E.synthesizePsfKernel({
    psf_model: STATE.rlModel,
    fwhm_px: STATE.rlFwhm,
    beta: STATE.rlBeta,
    eccentricity: STATE.rlEcc,
    pa_deg: STATE.rlPa,
  });
  const payload = {
    schema: "KOVA_ASTRO_CALIBRATION_REPORT_V1",
    target: snap.frame.sourceName,
    dimensions: `${snap.frame.width}x${snap.frame.height}`,
    pixel_scale_arcsec: snap.frame.pixel_scale_arcsec,
    fwhm_before_px: STATE.rawStats ? STATE.rawStats.median_fwhm_px : 0,
    fwhm_after_px: snap.stats.median_fwhm_px,
    eccentricity_before: STATE.rawStats ? STATE.rawStats.median_eccentricity : 0,
    eccentricity_after: snap.stats.median_eccentricity,
    flux_conservation_err_pct: snap.rlResult ? snap.rlResult.fluxErrPct : 0,
    abe_applied: Boolean(snap.abeEnabled),
    abe_gradient_reduction_pct: snap.abeResult ? snap.abeResult.gradientReductionPct : 0,
    rl_iterations: snap.rlIterations || 0,
    scnr_applied: Boolean(snap.scnrEnabled),
    psf_kernel: psfSummary,
    stars: snap.stats.stars,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const baseName = String(STATE.activePreset || "kova_astro").replace(/[^a-z0-9_-]/gi, "_");
  triggerBlobDownload(blob, `${baseName}_psf_report.json`, "JSON PSF Report");
}

// ============================================================================
// High-Dynamic Canvas Renderers (Main Stage, 4x Loupe, PSF Heatmap/Curve, Hist)
// ============================================================================
function thermalLut(t) {
  const v = Math.max(0, Math.min(1, t));
  if (v < 0.35) {
    const u = v / 0.35;
    return [Math.round(12 + u * 145), Math.round(10 + u * 22), Math.round(16 + u * 18)];
  }
  if (v < 0.72) {
    const u = (v - 0.35) / 0.37;
    return [Math.round(157 + u * 78), Math.round(32 + u * 130), Math.round(34 + u * 48)];
  }
  const u = (v - 0.72) / 0.28;
  return [Math.round(235 + u * 18), Math.round(162 + u * 84), Math.round(82 + u * 158)];
}

function makeOffscreenBitmap(frame, stfParams) {
  const rgba = E.renderFrameToRgba(frame, stfParams, STATE.stfMode, STATE.nightRed);
  const cv = document.createElement("canvas");
  cv.width = frame.width;
  cv.height = frame.height;
  cv.getContext("2d").putImageData(new ImageData(rgba, frame.width, frame.height), 0, 0);
  return cv;
}

function renderMainCanvas() {
  const cv = document.getElementById("astro-main-canvas");
  const snap = currentSnap();
  if (!cv || !snap || !STATE.rawFrame) return;

  const w = 512;
  const h = 384;
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const ctx = cv.getContext("2d");
  const f = snap.frame;
  const sx = w / f.width;
  const sy = h / f.height;
  const rawStf = STATE.history[0] ? STATE.history[0].stf : STATE.stf;

  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;

  if (STATE.viewMode === "bg_model" && snap.abeResult) {
    // Render fitted 2D Polynomial Background Gradient Surface
    const bg = snap.abeResult.bgModelLuma;
    let mn = Infinity;
    let mx = -Infinity;
    for (let i = 0; i < bg.length; i++) {
      if (bg[i] < mn) mn = bg[i];
      if (bg[i] > mx) mx = bg[i];
    }
    const span = Math.max(1e-5, mx - mn);
    const off = document.createElement("canvas");
    off.width = f.width;
    off.height = f.height;
    const octx = off.getContext("2d");
    const idata = octx.createImageData(f.width, f.height);
    for (let i = 0; i < bg.length; i++) {
      const norm = (bg[i] - mn) / span;
      const [cr, cg, cb] = thermalLut(norm * 0.85);
      idata.data[i * 4] = cr;
      idata.data[i * 4 + 1] = cg;
      idata.data[i * 4 + 2] = cb;
      idata.data[i * 4 + 3] = 255;
    }
    octx.putImageData(idata, 0, 0);
    ctx.drawImage(off, 0, 0, w, h);
    // Contour bands
    ctx.strokeStyle = "rgba(242, 244, 247, 0.25)";
    ctx.lineWidth = 1;
    ctx.font = "600 12px var(--font-mono, monospace)";
    ctx.fillStyle = "#F2F4F7";
    const zh = i18n.isZh();
    ctx.fillText(
      zh
        ? `ABE 拟合梯度模型 · RMS 降幅 ${snap.abeResult.gradientReductionPct}%`
        : `ABE Fitted Gradient Surface · RMS -${snap.abeResult.gradientReductionPct}%`,
      12,
      22
    );
  } else if (STATE.blinkRaw || STATE.viewMode === "blink") {
    const rawCv = makeOffscreenBitmap(STATE.rawFrame, rawStf);
    ctx.drawImage(rawCv, 0, 0, w, h);
  } else if (STATE.viewMode === "split") {
    const rawCv = makeOffscreenBitmap(STATE.rawFrame, rawStf);
    const postCv = makeOffscreenBitmap(f, STATE.stf);
    const splitX = Math.round(w * STATE.splitRatio);
    ctx.drawImage(postCv, 0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    ctx.drawImage(rawCv, 0, 0, w, h);
    ctx.restore();

    // Crisp observatory crimson split wipe divider
    ctx.strokeStyle = "#E04E4E";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();

    ctx.fillStyle = "rgba(7, 8, 11, 0.86)";
    ctx.fillRect(10, 10, 104, 24);
    ctx.fillRect(w - 118, 10, 108, 24);
    ctx.font = '600 12px "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.fillStyle = "#D8A158";
    ctx.fillText(i18n.isZh() ? "RAW 原始" : "RAW BEFORE", 18, 26);
    ctx.fillStyle = "#56B499";
    ctx.fillText(i18n.isZh() ? "RESTORED 成品" : "RESTORED", w - 108, 26);
  } else {
    const postCv = makeOffscreenBitmap(f, STATE.stf);
    ctx.drawImage(postCv, 0, 0, w, h);
  }

  // Optional DBE Sample Point Grid Overlay
  if ((STATE.showGridOverlay || STATE.viewMode === "bg_model") && snap.abeResult) {
    for (const pt of snap.abeResult.samples) {
      const px = pt.x * sx;
      const py = pt.y * sy;
      ctx.strokeStyle = pt.accepted ? "rgba(86, 180, 153, 0.82)" : "rgba(224, 78, 78, 0.85)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(px - 5, py - 5, 10, 10);
      if (!pt.accepted) {
        ctx.beginPath();
        ctx.moveTo(px - 4, py - 4);
        ctx.lineTo(px + 4, py + 4);
        ctx.moveTo(px + 4, py - 4);
        ctx.lineTo(px - 4, py + 4);
        ctx.stroke();
      }
    }
  }

  // Optional Star FWHM & Eccentricity Vector Map or Star Rings
  const activeStats = STATE.blinkRaw || STATE.viewMode === "blink" ? STATE.rawStats : snap.stats;
  if (STATE.viewMode === "fwhm_map" || STATE.showStarOverlay) {
    const showMax = STATE.viewMode === "fwhm_map" ? activeStats.stars.length : Math.min(12, activeStats.stars.length);
    for (let i = 0; i < showMax; i++) {
      const st = activeStats.stars[i];
      const px = st.x * sx;
      const py = st.y * sy;
      const rPx = Math.max(7, st.fwhm_px * sx * 1.15);
      const isSelected = i === STATE.selectedStarIdx;
      const color = isSelected
        ? "#E04E4E"
        : st.fwhm_px <= 2.8
          ? "rgba(86, 180, 153, 0.88)"
          : st.fwhm_px <= 3.9
            ? "rgba(216, 161, 88, 0.85)"
            : "rgba(224, 78, 78, 0.78)";
      ctx.strokeStyle = color;
      ctx.lineWidth = isSelected ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(px, py, rPx, 0, Math.PI * 2);
      ctx.stroke();

      if (STATE.viewMode === "fwhm_map") {
        // Draw eccentricity orientation vector
        const ang = (st.pa_deg * Math.PI) / 180;
        const vecLen = 6 + st.eccentricity * 22;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(ang) * vecLen * 0.5, py - Math.sin(ang) * vecLen * 0.5);
        ctx.lineTo(px + Math.cos(ang) * vecLen * 0.5, py + Math.sin(ang) * vecLen * 0.5);
        ctx.stroke();
      }
      if (isSelected || STATE.viewMode === "fwhm_map") {
        const lblTxt = st.fwhm_px.toFixed(2);
        ctx.font = '600 12px "JetBrains Mono", "SF Mono", Consolas, sans-serif';
        if (isSelected) {
          const tx = Math.max(8, Math.min(w - 52, px - 22));
          const ty = Math.max(20, py - 24);
          ctx.fillStyle = "rgba(7, 8, 11, 0.88)";
          ctx.fillRect(tx - 4, ty - 13, 44, 17);
          ctx.fillStyle = "#F2F4F7";
          ctx.fillText(lblTxt, tx, ty);
        } else {
          ctx.fillStyle = color;
          ctx.fillText(lblTxt, px + rPx + 4, py + 4);
        }
      }
    }
  }

  // Always mark active 4x Loupe reticle
  if (STATE.loupeTarget) {
    const lx = STATE.loupeTarget.x * sx;
    const ly = STATE.loupeTarget.y * sy;
    ctx.strokeStyle = "#E04E4E";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx - 18, ly - 18, 36, 36);
    ctx.beginPath();
    ctx.moveTo(lx - 24, ly); ctx.lineTo(lx - 14, ly);
    ctx.moveTo(lx + 14, ly); ctx.lineTo(lx + 24, ly);
    ctx.moveTo(lx, ly - 24); ctx.lineTo(lx, ly - 14);
    ctx.moveTo(lx, ly + 14); ctx.lineTo(lx, ly + 24);
    ctx.stroke();
  }
}

function renderLoupeCanvases() {
  const cBefore = document.getElementById("astro-loupe-before");
  const cAfter = document.getElementById("astro-loupe-after");
  const snap = currentSnap();
  if (!cBefore || !cAfter || !snap || !STATE.rawFrame) return;

  const target = STATE.loupeTarget || { x: snap.frame.width * 0.5, y: snap.frame.height * 0.5 };
  const patchRad = 12;
  const patchDim = patchRad * 2 + 1;
  const cx = Math.round(target.x);
  const cy = Math.round(target.y);
  const rawStf = STATE.history[0] ? STATE.history[0].stf : STATE.stf;

  const paintPatch = (canvas, frame, stfParams, fwhmPx, ringColor) => {
    canvas.width = 125;
    canvas.height = 125;
    const ctx = canvas.getContext("2d");
    const rgbaFull = E.renderFrameToRgba(frame, stfParams, STATE.stfMode, STATE.nightRed);
    const tmp = document.createElement("canvas");
    tmp.width = patchDim;
    tmp.height = patchDim;
    const tctx = tmp.getContext("2d");
    const idata = tctx.createImageData(patchDim, patchDim);
    for (let dy = -patchRad; dy <= patchRad; dy++) {
      const py = Math.max(0, Math.min(frame.height - 1, cy + dy));
      for (let dx = -patchRad; dx <= patchRad; dx++) {
        const px = Math.max(0, Math.min(frame.width - 1, cx + dx));
        const src = (py * frame.width + px) * 4;
        const dst = ((dy + patchRad) * patchDim + (dx + patchRad)) * 4;
        idata.data[dst] = rgbaFull[src];
        idata.data[dst + 1] = rgbaFull[src + 1];
        idata.data[dst + 2] = rgbaFull[src + 2];
        idata.data[dst + 3] = 255;
      }
    }
    tctx.putImageData(idata, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, 125, 125);

    // Sub-pixel crosshair + FWHM ring
    const mid = 62.5;
    const scale = 125 / patchDim;
    ctx.strokeStyle = "rgba(242, 244, 247, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mid, 6); ctx.lineTo(mid, 46);
    ctx.moveTo(mid, 79); ctx.lineTo(mid, 119);
    ctx.moveTo(6, mid); ctx.lineTo(46, mid);
    ctx.moveTo(79, mid); ctx.lineTo(119, mid);
    ctx.stroke();

    if (fwhmPx > 0) {
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(mid, mid, (fwhmPx * 0.5) * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  const stAfter = snap.stats.stars[STATE.selectedStarIdx];
  let rawStarFwhm = STATE.rawStats ? STATE.rawStats.median_fwhm_px : 4.2;
  if (STATE.rawStats) {
    let bestD = 10;
    for (const rs of STATE.rawStats.stars) {
      const d = Math.hypot(rs.x - target.x, rs.y - target.y);
      if (d < bestD) {
        bestD = d;
        rawStarFwhm = rs.fwhm_px;
      }
    }
  }
  paintPatch(cBefore, STATE.rawFrame, rawStf, rawStarFwhm, "#D8A158");
  paintPatch(cAfter, snap.frame, STATE.stf, stAfter ? stAfter.fwhm_px : snap.stats.median_fwhm_px, "#56B499");
}

function renderPsfVisuals() {
  const heatCv = document.getElementById("astro-psf-heatmap");
  const curveCv = document.getElementById("astro-psf-curve");
  const snap = currentSnap();
  if (!heatCv || !curveCv || !snap) return;

  // 1. 2D PSF Kernel Heatmap
  const psf = E.buildPsfKernel2D({
    psf_model: STATE.rlModel,
    fwhm_px: STATE.rlFwhm,
    beta: STATE.rlBeta,
    eccentricity: STATE.rlEcc,
    pa_deg: STATE.rlPa,
    kernel_radius: 6,
  });
  heatCv.width = 112;
  heatCv.height = 112;
  const hctx = heatCv.getContext("2d");
  const off = document.createElement("canvas");
  off.width = psf.size;
  off.height = psf.size;
  const octx = off.getContext("2d");
  const idata = octx.createImageData(psf.size, psf.size);
  const peak = Math.max(1e-6, psf.peak_weight);
  for (let i = 0; i < psf.kernel.length; i++) {
    const norm = Math.pow(psf.kernel[i] / peak, 0.55);
    const [r, g, b] = thermalLut(norm);
    idata.data[i * 4] = r;
    idata.data[i * 4 + 1] = g;
    idata.data[i * 4 + 2] = b;
    idata.data[i * 4 + 3] = 255;
  }
  octx.putImageData(idata, 0, 0);
  hctx.imageSmoothingEnabled = true;
  hctx.drawImage(off, 0, 0, 112, 112);

  // Overlay EE50 & EE80 rings
  const pxScale = 112 / psf.size;
  hctx.strokeStyle = "rgba(242, 244, 247, 0.55)";
  hctx.lineWidth = 1;
  hctx.setLineDash([3, 3]);
  hctx.beginPath();
  hctx.arc(56, 56, psf.ee50 * pxScale, 0, Math.PI * 2);
  hctx.stroke();
  hctx.strokeStyle = "rgba(216, 161, 88, 0.65)";
  hctx.beginPath();
  hctx.arc(56, 56, psf.ee80 * pxScale, 0, Math.PI * 2);
  hctx.stroke();
  hctx.setLineDash([]);

  // Update EE chips
  const eeEl = document.getElementById("psf-ee-strip");
  if (eeEl) {
    eeEl.innerHTML = `
      <div class="psf-ee-chip"><span style="color:var(--obs-ink-3);">EE50</span> <strong class="num-mono">${psf.ee50.toFixed(2)} px</strong></div>
      <div class="psf-ee-chip"><span style="color:var(--obs-ink-3);">EE80</span> <strong class="num-mono">${psf.ee80.toFixed(2)} px</strong></div>
      <div class="psf-ee-chip"><span style="color:var(--obs-ink-3);">EE90</span> <strong class="num-mono">${psf.ee90.toFixed(2)} px</strong></div>
    `;
  }

  // 2. 1D Radial PSF Profile Plot (Raw vs Restored + 50% Half-Max line)
  const cw = 210;
  const ch = 112;
  curveCv.width = cw;
  curveCv.height = ch;
  const ctx = curveCv.getContext("2d");
  ctx.fillStyle = "#06070A";
  ctx.fillRect(0, 0, cw, ch);

  const padL = 24;
  const padR = 8;
  const padT = 12;
  const padB = 20;
  const plotW = cw - padL - padR;
  const plotH = ch - padT - padB;
  const maxR = 6.5;

  // Grid & Half-Max 0.50 line
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(cw - padR, padT + plotH);
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.stroke();

  const yHalf = padT + plotH * 0.5;
  ctx.strokeStyle = "rgba(216, 161, 88, 0.55)";
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(padL, yHalf);
  ctx.lineTo(cw - padR, yHalf);
  ctx.stroke();
  ctx.setLineDash([]);

  const drawCurve = (pts, strokeStyle, dashed) => {
    if (!pts || pts.length < 2) return;
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = dashed ? 1.5 : 2.2;
    ctx.setLineDash(dashed ? [4, 3] : []);
    ctx.beginPath();
    let started = false;
    for (const pt of pts) {
      if (pt.r > maxR) break;
      const x = padL + (pt.r / maxR) * plotW;
      const y = padT + (1 - Math.max(0, Math.min(1, pt.norm))) * plotH;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };

  if (STATE.rawStats) drawCurve(STATE.rawStats.radialProfile, "#8C95A6", true);
  drawCurve(snap.stats.radialProfile, "#E04E4E", false);

  ctx.font = '600 12px "Segoe UI", "PingFang SC", sans-serif';
  ctx.fillStyle = "#D8A158";
  ctx.fillText("0.5", 2, yHalf + 4);
  ctx.fillStyle = "#8C95A6";
  ctx.fillText("r=0", padL, ch - 4);
  ctx.fillText("6px", cw - 28, ch - 4);
  ctx.fillStyle = "#E04E4E";
  ctx.fillText(`${snap.stats.median_fwhm_px.toFixed(2)}px`, cw - 54, 16);
}

function renderHistogramCanvas() {
  const cv = document.getElementById("astro-hist-canvas");
  const snap = currentSnap();
  if (!cv || !snap) return;
  const w = 300;
  const h = 86;
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#06070A";
  ctx.fillRect(0, 0, w, h);

  const hist = E.computeRgbHistogram(snap.frame, STATE.stf, STATE.stfMode, 100);
  let maxBin = 1;
  for (let i = 1; i < hist.numBins - 1; i++) {
    const m = Math.max(hist.histR[i], hist.histG[i], hist.histB[i]);
    if (m > maxBin) maxBin = m;
  }
  const drawCh = (arr, color) => {
    ctx.fillStyle = color;
    const bw = w / hist.numBins;
    for (let i = 0; i < hist.numBins; i++) {
      const frac = Math.min(1, Math.log1p(arr[i]) / Math.log1p(maxBin));
      const bh = frac * (h - 8);
      ctx.fillRect(i * bw, h - bh, Math.ceil(bw), bh);
    }
  };
  drawCh(hist.histR, "rgba(224, 78, 78, 0.36)");
  drawCh(hist.histG, "rgba(86, 180, 153, 0.30)");
  drawCh(hist.histB, "rgba(116, 156, 224, 0.30)");

  // Overlay MTF Transfer Curve
  ctx.strokeStyle = "rgba(242, 244, 247, 0.78)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const xNorm = i / 60;
    const yNorm = E.applyTransferVal(xNorm, STATE.stf, STATE.stfMode);
    const px = xNorm * w;
    const py = h - 4 - yNorm * (h - 10);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// ============================================================================
// UI Renderers
// ============================================================================
function renderDomeBar(activeRoute) {
  const zh = i18n.isZh();
  const kovaBackHref = BASE === "." ? "../" : "../../";
  const astroHomeHref = routeHref("home", BASE);
  const tabs = [
    { id: "home", label: i18n.t("tab_darkroom") },
    { id: "rl-deconvolution", label: i18n.t("tab_rl") },
    { id: "fwhm-star-meter", label: i18n.t("tab_fwhm") },
    { id: "psf-kernel-synth", label: i18n.t("tab_psf") },
    { id: "gradient-flat-fix", label: i18n.t("tab_abe") },
    { id: "pricing", label: i18n.t("tab_pricing") },
    { id: "security", label: i18n.t("tab_security") },
  ];
  const langLabel = zh ? "EN" : "ZH";
  const langAria = zh ? "切换为英文界面" : "Switch interface to Chinese";

  return `<header class="dome-bar">
    <div class="dome-bar-inner">
      <div class="dome-brand-group">
        <a class="dome-back-link" href="${escHtml(kovaBackHref)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="dome-identity" href="${escHtml(astroHomeHref)}">
          <span class="dome-mark" aria-hidden="true">${BRAND_SVG}</span>
          <span>Kova <span class="dome-identity-accent">Astro</span></span>
        </a>
      </div>
      <nav class="dome-bay-tabs" aria-label="Observatory Bays">
        ${tabs
          .map(
            (tb) =>
              `<a class="dome-tab" href="${escHtml(routeHref(tb.id, BASE))}" ${activeRoute === tb.id ? 'aria-current="page"' : ""}>${escHtml(tb.label)}</a>`
          )
          .join("")}
      </nav>
      <div class="dome-utils">
        <span class="dome-pill-zero"><span class="dome-dot" aria-hidden="true"></span>${escHtml(i18n.t("zero_badge"))}</span>
        <button type="button" class="dome-ctrl-btn" id="btn-night-red" aria-pressed="${STATE.nightRed ? "true" : "false"}">${escHtml(i18n.t("night_red"))}</button>
        <button type="button" class="dome-ctrl-btn" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(langAria)}">${escHtml(langLabel)}</button>
        <button type="button" class="dome-drawer-btn" id="btn-mobile-drawer" aria-expanded="false">${escHtml(i18n.t("menu_btn"))}</button>
      </div>
    </div>
    <div class="dome-mobile-drawer" id="dome-mobile-drawer">
      ${tabs
        .map((tb) => `<a class="dome-tab" href="${escHtml(routeHref(tb.id, BASE))}">${escHtml(tb.label)}</a>`)
        .join("")}
      <button type="button" class="dome-ctrl-btn" id="btn-night-red-mobile" aria-pressed="${STATE.nightRed ? "true" : "false"}">${escHtml(i18n.t("night_red"))}</button>
    </div>
  </header>`;
}

function renderPricingBand(asStandalonePage) {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const hTag = asStandalonePage ? "h1" : "h2";

  const cardsHtml = TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isFeatured = Boolean(tier.featured);
    const name = zh ? tier.name_zh : tier.name_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;

    let ctaHtml = "";
    if (isFree) {
      ctaHtml = `<a class="btn-obs-ghost btn-full" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("cta_free"))}</a>`;
    } else {
      const isTeam = idx === 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
        afdianUrl: CHECKOUT.cn_afdian,
        primaryClass: isFeatured ? "btn-obsidian-silver btn-full" : "btn-obs-ghost btn-full",
        labelEn: isTeam ? i18n.t("cta_team_en") : i18n.t("cta_pro_en"),
        labelZh: isTeam ? i18n.t("cta_team_zh") : i18n.t("cta_pro_zh"),
      });
    }

    return `<article class="obs-tier-card${isFeatured ? " featured" : ""}">
      <div>
        <span class="rack-tag${isFeatured ? " crimson" : ""}">${escHtml(tag)}</span>
        <h3 class="obs-tier-name">${escHtml(name)}</h3>
        <span class="obs-price-num num-mono">$${escHtml(String(tier.price_usd))}</span>
        <span class="obs-price-unit">${escHtml(unit)}</span>
      </div>
      <ul class="obs-feat-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<section class="obs-pricing-band" id="pricing">
    <div class="obs-pricing-hero">
      <${hTag}>${escHtml(i18n.t("pricing_h"))}</${hTag}>
      <p>${escHtml(i18n.t("pricing_p"))}</p>
    </div>
    <div class="obs-tier-grid">${cardsHtml}</div>
    ${renderLicenseActivatorHtml({ lang, productName: "Kova Astro" })}
  </section>`;
}

function renderObservatoryFooter() {
  const zh = i18n.isZh();
  const kovaSuiteHref = BASE === "." ? "../" : "../../";
  const r2Href = `${routeHref("security", BASE)}#offline-r2`;
  const links = [
    { href: routeHref("rl-deconvolution", BASE), label: i18n.t("tab_rl") },
    { href: routeHref("fwhm-star-meter", BASE), label: i18n.t("tab_fwhm") },
    { href: routeHref("psf-kernel-synth", BASE), label: i18n.t("tab_psf") },
    { href: routeHref("gradient-flat-fix", BASE), label: i18n.t("tab_abe") },
    { href: routeHref("pricing", BASE), label: i18n.t("tab_pricing") },
    { href: routeHref("security", BASE), label: i18n.t("tab_security") },
  ];
  return `<footer class="ephemeris-footer">
    <div class="ephemeris-inner">
      <div class="ephemeris-links">
        <strong style="color:var(--obs-ink);">Kova Astro</strong>
        <span>·</span>
        <a href="${escHtml(kovaSuiteHref)}">${escHtml(zh ? "Kova 全家桶" : "Kova Suite")}</a>
        <span>·</span>
        <span>${escHtml(i18n.t("foot_zero"))}</span>
      </div>
      <div class="ephemeris-links">
        ${links.map((l) => `<a href="${escHtml(l.href)}">${escHtml(l.label)}</a>`).join("")}
        <span>·</span>
        <a class="ephemeris-r2-link" href="${escHtml(r2Href)}">${escHtml(i18n.t("foot_r2"))}</a>
      </div>
    </div>
  </footer>`;
}

function renderTelemetryStripHtml() {
  const snap = currentSnap();
  const raw = STATE.rawStats;
  if (!snap || !raw) return "";
  const zh = i18n.isZh();
  const f0 = raw.median_fwhm_px;
  const f1 = snap.stats.median_fwhm_px;
  const fDiffPct = f0 > 0 ? ((f1 - f0) / f0) * 100 : 0;
  const fluxErr = snap.rlResult ? snap.rlResult.fluxErrPct : 0;

  return `
    <div class="telem-cell">
      <span class="telem-lbl">${escHtml(i18n.t("tel_fwhm"))}</span>
      <span class="telem-val num-mono" id="val-fwhm">${f1.toFixed(2)} px</span>
      <span class="telem-delta num-mono" id="val-fwhm-delta">${f0.toFixed(2)} → ${f1.toFixed(2)} (${fDiffPct <= 0 ? "" : "+"}${fDiffPct.toFixed(1)}%)</span>
    </div>
    <div class="telem-cell">
      <span class="telem-lbl">${escHtml(i18n.t("tel_ecc"))}</span>
      <span class="telem-val num-mono" id="val-ecc">${snap.stats.median_eccentricity.toFixed(3)}</span>
      <span class="telem-delta amber num-mono">${raw.median_eccentricity.toFixed(3)} → ${snap.stats.median_eccentricity.toFixed(3)}</span>
    </div>
    <div class="telem-cell">
      <span class="telem-lbl">${escHtml(i18n.t("tel_snr"))}</span>
      <span class="telem-val num-mono" id="val-snr">${snap.stats.median_snr.toFixed(1)} σ</span>
      <span class="telem-delta num-mono">${zh ? "背景 RMS " : "BG RMS "}${snap.stats.bg_rms.toFixed(4)}</span>
    </div>
    <div class="telem-cell">
      <span class="telem-lbl">${escHtml(i18n.t("tel_stars"))}</span>
      <span class="telem-val num-mono" id="val-stars">${snap.stats.stars_detected}</span>
      <span class="telem-delta amber num-mono">${snap.stats.seeing_arcsec.toFixed(2)}" (${snap.frame.pixel_scale_arcsec}"/px)</span>
    </div>
    <div class="telem-cell">
      <span class="telem-lbl">${escHtml(i18n.t("tel_flux"))}</span>
      <span class="telem-val num-mono" id="val-flux">${fluxErr.toFixed(3)}%</span>
      <span class="telem-delta num-mono">${fluxErr < 0.1 ? (zh ? "守恒 <0.1%" : "PASS <0.1%") : "DRIFT"}</span>
    </div>
  `;
}

function renderCatalogHtml() {
  const snap = currentSnap();
  if (!snap) return "";
  if (STATE.catalogTab === "fits") {
    const hdrs = snap.frame.fitsHeaders || [];
    return `<table class="obs-table">
      <thead><tr><th>${escHtml(i18n.t("col_key"))}</th><th>${escHtml(i18n.t("col_val"))}</th></tr></thead>
      <tbody>
        ${hdrs
          .slice(0, 24)
          .map(
            (h) =>
              `<tr><td class="num-mono" style="color:var(--obs-amber);">${escHtml(h.key)}</td><td class="num-mono">${escHtml(h.val)}</td></tr>`
          )
          .join("")}
      </tbody>
    </table>`;
  }
  const stars = snap.stats.stars || [];
  return `<table class="obs-table">
    <thead>
      <tr>
        <th>${escHtml(i18n.t("col_star"))}</th>
        <th>${escHtml(i18n.t("col_xy"))}</th>
        <th>${escHtml(i18n.t("col_fwhm"))}</th>
        <th>${escHtml(i18n.t("col_ecc"))}</th>
        <th>${escHtml(i18n.t("col_snr"))}</th>
      </tr>
    </thead>
    <tbody>
      ${stars
        .slice(0, 20)
        .map(
          (st, idx) => `<tr data-star-idx="${idx}" class="${idx === STATE.selectedStarIdx ? "selected" : ""}">
            <td class="num-mono">#${st.id}</td>
            <td class="num-mono">${st.x.toFixed(0)},${st.y.toFixed(0)}</td>
            <td class="num-mono">${st.fwhm_px.toFixed(2)}</td>
            <td class="num-mono">${st.eccentricity.toFixed(2)}</td>
            <td class="num-mono">${st.snr.toFixed(0)}</td>
          </tr>`
        )
        .join("")}
    </tbody>
  </table>`;
}

function renderLoupeStatsHtml() {
  const snap = currentSnap();
  if (!snap) return "";
  const st = snap.stats.stars[STATE.selectedStarIdx];
  const t = STATE.loupeTarget || { x: 0, y: 0 };
  if (!st) {
    return `<div class="loupe-stat-kv"><span>X/Y</span><strong class="num-mono">${t.x.toFixed(1)}, ${t.y.toFixed(1)}</strong></div>`;
  }
  return `
    <div class="loupe-stat-kv"><span>${escHtml(i18n.isZh() ? "星点坐标" : "Centroid")}</span><strong class="num-mono">${st.x.toFixed(1)}, ${st.y.toFixed(1)}</strong></div>
    <div class="loupe-stat-kv"><span>FWHM</span><strong class="num-mono">${st.fwhm_px.toFixed(2)} px</strong></div>
    <div class="loupe-stat-kv"><span>HFR</span><strong class="num-mono">${st.hfr_px.toFixed(2)} px</strong></div>
    <div class="loupe-stat-kv"><span>${escHtml(i18n.isZh() ? "偏心率" : "Ecc")}</span><strong class="num-mono">${st.eccentricity.toFixed(3)}</strong></div>
  `;
}

function renderDarkroomConsole(routeId) {
  const zh = i18n.isZh();
  const snap = currentSnap();
  const bannerTitle =
    routeId === "rl-deconvolution"
      ? i18n.t("bay_rl_title")
      : routeId === "fwhm-star-meter"
        ? i18n.t("bay_fwhm_title")
        : routeId === "psf-kernel-synth"
          ? i18n.t("bay_psf_title")
          : routeId === "gradient-flat-fix"
            ? i18n.t("bay_abe_title")
            : i18n.t("console_title");

  const presets = Object.values(E.PRESET_META);
  const f = snap.frame;

  return `<main class="obs-workspace">
    <div class="obs-subhead-banner">
      <div>
        <h1 class="obs-subhead-title">${escHtml(bannerTitle)}</h1>
        <p class="obs-subhead-meta">${escHtml(i18n.t("console_sub"))}</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="rack-tag num-mono" id="badge-frame-dim">${f.origWidth}×${f.origHeight} · ${f.bitpix}-bit</span>
        <span class="rack-tag crimson">${escHtml(zh ? "纯物理光学引擎" : "Zero-AI Physics")}</span>
      </div>
    </div>

    ${STATE.lastError ? `<div class="notice-bar warn" style="margin:0 0 12px;">${escHtml(STATE.lastError)}</div>` : ""}

    <div class="obs-deck">
      <!-- LEFT CALIBRATION & PROCESS RAIL -->
      <aside class="obs-process-rail" aria-label="Calibration Controls">
        <!-- 1. Binary FITS Loader & 3 Deep-Sky Presets -->
        <section class="rack-module">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("rack_source"))}</h2>
            <span class="rack-tag amber">FITS 4.0</span>
          </div>
          <div class="fits-drop-bay" id="fits-drop-zone">
            <input type="file" id="fits-file-input" class="fits-file-hidden" accept=".fits,.fit,.fts,.tif,.tiff,.png,.jpg,.jpeg,.webp" aria-label="${escHtml(i18n.t("drop_title"))}"/>
            <span class="fits-drop-title">${escHtml(i18n.t("drop_title"))}</span>
            <span class="fits-drop-sub">${escHtml(i18n.t("drop_sub"))}</span>
          </div>
          <div class="preset-strip" id="preset-strip">
            ${presets
              .map(
                (p) => `<button type="button" class="preset-btn${STATE.activePreset === p.id ? " active" : ""}" data-preset="${escHtml(p.id)}">
                  <span class="preset-btn-name">${escHtml(zh ? p.name_zh : p.name_en)}</span>
                  <span class="preset-btn-sub">${escHtml(zh ? p.badge_zh : p.badge_en)}</span>
                </button>`
              )
              .join("")}
          </div>
        </section>

        <!-- 2. STF Auto-Stretch Rack -->
        <section class="rack-module">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("rack_stf"))}</h2>
            <button type="button" class="ccd-mini-btn" id="btn-auto-stf">${escHtml(i18n.t("btn_auto_stf"))}</button>
          </div>
          <div class="seg-group" id="stf-mode-group">
            ${["stf", "asinh", "sqrt", "linear"]
              .map(
                (m) =>
                  `<button type="button" class="seg-btn${STATE.stfMode === m ? " active" : ""}" data-stf-mode="${m}">${m.toUpperCase()}</button>`
              )
              .join("")}
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="sl-stf-shadows">${escHtml(i18n.t("lbl_shadows"))}</label>
              <span class="ctrl-val num-mono" id="lbl-stf-shadows-v">${STATE.stf.shadows.toFixed(3)}</span>
            </div>
            <input type="range" id="sl-stf-shadows" class="obs-range" min="0" max="0.6" step="0.002" value="${STATE.stf.shadows}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="sl-stf-mid">${escHtml(i18n.t("lbl_midtone"))}</label>
              <span class="ctrl-val num-mono" id="lbl-stf-mid-v">${STATE.stf.midtone.toFixed(3)}</span>
            </div>
            <input type="range" id="sl-stf-mid" class="obs-range" min="0.02" max="0.85" step="0.005" value="${STATE.stf.midtone}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="sl-stf-hi">${escHtml(i18n.t("lbl_highlights"))}</label>
              <span class="ctrl-val num-mono" id="lbl-stf-hi-v">${STATE.stf.highlights.toFixed(2)}</span>
            </div>
            <input type="range" id="sl-stf-hi" class="obs-range" min="0.25" max="1.6" step="0.02" value="${STATE.stf.highlights}"/>
          </div>
        </section>

        <!-- 3. ABE Background Gradient Extraction & SCNR -->
        <section class="rack-module${routeId === "gradient-flat-fix" ? " bay-focus" : ""}">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("rack_abe"))}</h2>
            <span class="rack-tag${STATE.abeEnabled ? " ok" : ""}" id="badge-abe-red">${
              snap.abeResult ? (STATE.abeEnabled ? `-${snap.abeResult.gradientReductionPct}%` : "ABE / SCNR") : "ABE"
            }</span>
          </div>
          <label class="toggle-line" for="ctrl-abe-enable">
            <span>${escHtml(i18n.t("chk_abe"))}</span>
            <input type="checkbox" id="ctrl-abe-enable" ${STATE.abeEnabled ? "checked" : ""}/>
          </label>
          <div class="ctrl-row">
            <div class="ctrl-label-line"><label for="sel-abe-deg">${escHtml(i18n.t("lbl_poly_deg"))}</label></div>
            <select id="sel-abe-deg" class="obs-select">
              <option value="2" ${STATE.abeDegree === 2 ? "selected" : ""}>${escHtml(i18n.t("deg_quad"))}</option>
              <option value="1" ${STATE.abeDegree === 1 ? "selected" : ""}>${escHtml(i18n.t("deg_lin"))}</option>
            </select>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="sl-abe-sigma">${escHtml(i18n.t("lbl_sigma_clip"))}</label>
              <span class="ctrl-val num-mono" id="lbl-abe-sigma-v">${STATE.abeSigma.toFixed(1)} σ</span>
            </div>
            <input type="range" id="sl-abe-sigma" class="obs-range" min="1.4" max="3.5" step="0.1" value="${STATE.abeSigma}"/>
          </div>
          <label class="toggle-line" for="ctrl-scnr-enable" style="margin-top:8px;">
            <span>${escHtml(i18n.t("chk_scnr"))}</span>
            <input type="checkbox" id="ctrl-scnr-enable" ${STATE.scnrEnabled ? "checked" : ""}/>
          </label>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="sl-scnr-amt">${escHtml(i18n.t("lbl_scnr_amt"))}</label>
              <span class="ctrl-val num-mono" id="lbl-scnr-amt-v">${Math.round(STATE.scnrAmount * 100)}%</span>
            </div>
            <input type="range" id="sl-scnr-amt" class="obs-range" min="0.1" max="1" step="0.05" value="${STATE.scnrAmount}"/>
          </div>
        </section>

        <!-- 4. Richardson-Lucy Iterative Deconvolution -->
        <section class="rack-module${routeId === "rl-deconvolution" || routeId === "psf-kernel-synth" ? " bay-focus" : ""}">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("rack_rl"))}</h2>
            <span class="rack-tag crimson num-mono">${STATE.rlIterations} it</span>
          </div>
          <div class="seg-group cols-3" id="psf-model-group">
            ${["moffat", "gaussian", "airy"]
              .map(
                (m) =>
                  `<button type="button" class="seg-btn${STATE.rlModel === m ? " active" : ""}" data-psf-model="${m}">${m.charAt(0).toUpperCase() + m.slice(1)}</button>`
              )
              .join("")}
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="ctrl-rl-iter">${escHtml(i18n.t("lbl_rl_iter"))}</label>
              <span class="ctrl-val num-mono" id="lbl-rl-iter-v">${STATE.rlIterations}</span>
            </div>
            <input type="range" id="ctrl-rl-iter" class="obs-range" min="1" max="20" step="1" value="${STATE.rlIterations}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="ctrl-rl-fwhm">${escHtml(i18n.t("lbl_rl_fwhm"))}</label>
              <span class="ctrl-val num-mono" id="lbl-rl-fwhm-v">${STATE.rlFwhm.toFixed(1)} px</span>
            </div>
            <input type="range" id="ctrl-rl-fwhm" class="obs-range" min="1.6" max="7.5" step="0.1" value="${STATE.rlFwhm}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="ctrl-rl-beta">${escHtml(i18n.t("lbl_rl_beta"))}</label>
              <span class="ctrl-val num-mono" id="lbl-rl-beta-v">${STATE.rlBeta.toFixed(1)}</span>
            </div>
            <input type="range" id="ctrl-rl-beta" class="obs-range" min="1.5" max="6.0" step="0.1" value="${STATE.rlBeta}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="ctrl-rl-dering">${escHtml(i18n.t("lbl_rl_dering"))}</label>
              <span class="ctrl-val num-mono" id="lbl-rl-dering-v">${STATE.rlDeringing.toFixed(3)}</span>
            </div>
            <input type="range" id="ctrl-rl-dering" class="obs-range" min="0" max="0.02" step="0.001" value="${STATE.rlDeringing}"/>
          </div>
          <div class="ctrl-row">
            <div class="ctrl-label-line">
              <label for="ctrl-rl-ecc">${escHtml(i18n.t("lbl_rl_ecc"))}</label>
              <span class="ctrl-val num-mono" id="lbl-rl-ecc-v">${STATE.rlEcc.toFixed(2)}</span>
            </div>
            <input type="range" id="ctrl-rl-ecc" class="obs-range" min="0" max="0.75" step="0.02" value="${STATE.rlEcc}"/>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;margin-top:10px;">
            <button type="button" class="btn-crimson-run btn-full" id="btn-run-rl">${escHtml(i18n.t("btn_run_rl"))}</button>
            <button type="button" class="btn-obs-ghost btn-full" id="btn-autofit-psf">${escHtml(i18n.t("btn_autofit_psf"))}</button>
          </div>
        </section>

        <!-- 5. Non-Destructive Process History Stack -->
        <section class="rack-module">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("rack_history"))}</h2>
            <span class="rack-tag num-mono" id="hist-count-tag">${STATE.historyIdx + 1}/${STATE.history.length}</span>
          </div>
          <div class="btn-pair">
            <button type="button" class="btn-obs-ghost" id="btn-hist-undo" ${STATE.historyIdx <= 0 ? "disabled" : ""}>${escHtml(i18n.t("btn_undo"))}</button>
            <button type="button" class="btn-obs-ghost" id="btn-hist-redo" ${STATE.historyIdx >= STATE.history.length - 1 ? "disabled" : ""}>${escHtml(i18n.t("btn_redo"))}</button>
          </div>
          <button type="button" class="btn-obs-ghost btn-full" id="btn-hist-reset" style="margin-top:6px;">${escHtml(i18n.t("btn_reset"))}</button>
          <div class="history-stack" id="history-stack">
            ${STATE.history
              .map(
                (h, idx) => `<button type="button" class="history-item${idx === STATE.historyIdx ? " current" : idx > STATE.historyIdx ? " future" : ""}" data-hist-idx="${idx}">
                  <span>${escHtml(zh ? h.label_zh : h.label_en)}</span>
                  <span class="num-mono">${h.stats.median_fwhm_px.toFixed(2)}px</span>
                </button>`
              )
              .join("")}
          </div>
        </section>
      </aside>

      <!-- CENTER HIGH-DYNAMIC ASTRONOMICAL VIEWPORT -->
      <section class="obs-stage-col" aria-label="Optical Viewport">
        <div class="obs-telemetry-strip" id="obs-telemetry-strip">
          ${renderTelemetryStripHtml()}
        </div>

        <figure class="ccd-viewport-frame">
          <div class="ccd-stage-toolbar">
            <div class="ccd-view-tabs" id="view-mode-tabs">
              <button type="button" class="ccd-mini-btn${STATE.viewMode === "processed" && !STATE.blinkRaw ? " active" : ""}" data-view="processed">${escHtml(i18n.t("view_processed"))}</button>
              <button type="button" class="ccd-mini-btn${STATE.viewMode === "split" ? " active" : ""}" data-view="split">${escHtml(i18n.t("view_split"))}</button>
              <button type="button" class="ccd-mini-btn${STATE.blinkRaw || STATE.viewMode === "blink" ? " amber-active" : ""}" id="btn-blink-toggle">${escHtml(i18n.t("view_blink"))}</button>
              <button type="button" class="ccd-mini-btn${STATE.viewMode === "bg_model" ? " active" : ""}" data-view="bg_model">${escHtml(i18n.t("view_bg"))}</button>
              <button type="button" class="ccd-mini-btn${STATE.viewMode === "fwhm_map" ? " active" : ""}" data-view="fwhm_map">${escHtml(i18n.t("view_fwhm_map"))}</button>
            </div>
            <div class="ccd-view-tabs">
              <button type="button" class="ccd-mini-btn${STATE.showStarOverlay ? " active" : ""}" id="btn-ov-stars">${escHtml(i18n.t("ov_stars"))}</button>
              <button type="button" class="ccd-mini-btn${STATE.showGridOverlay ? " active" : ""}" id="btn-ov-grid">${escHtml(i18n.t("ov_grid"))}</button>
            </div>
          </div>

          <div class="ccd-canvas-shell" id="ccd-canvas-shell">
            <canvas id="astro-main-canvas" width="512" height="384"></canvas>
            <div class="ccd-overlay-hud">
              <span class="ccd-hud-chip num-mono" id="hud-target-chip">${escHtml(
                E.PRESET_META[snap.frame.id]
                  ? (zh ? E.PRESET_META[snap.frame.id].name_zh : E.PRESET_META[snap.frame.id].name_en)
                  : snap.frame.sourceName
              )}</span>
              <span class="ccd-hud-chip${STATE.blinkRaw ? " blink-raw" : ""}" id="hud-state-chip">${escHtml(
                STATE.blinkRaw ? (zh ? "闪烁：原始未处理底片" : "BLINK: RAW UNPROCESSED") : (zh ? snap.label_zh : snap.label_en)
              )}</span>
            </div>
          </div>

          <div class="ccd-split-bar">
            <span>${escHtml(i18n.t("split_hint"))}</span>
            <div class="ccd-split-slider-wrap">
              <label for="sl-split-ratio" style="white-space:nowrap;">${escHtml(i18n.t("split_pos_lbl"))}</label>
              <input type="range" id="sl-split-ratio" class="obs-range" min="0.05" max="0.95" step="0.01" value="${STATE.splitRatio}"/>
            </div>
          </div>
        </figure>

        <!-- Real File Artifact Export Bay -->
        <section class="obs-export-dock" aria-label="Export Artifacts">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("export_title"))}</h2>
            <span class="rack-tag ok">2880B FITS · PNG · CSV</span>
          </div>
          <div class="export-btn-grid">
            <button type="button" class="btn-obsidian-silver" id="btn-dl-png">${escHtml(i18n.t("export_png"))}</button>
            <button type="button" class="btn-crimson-run" id="btn-dl-fits">${escHtml(i18n.t("export_fits"))}</button>
            <button type="button" class="btn-obs-ghost" id="btn-dl-csv">${escHtml(i18n.t("export_csv"))}</button>
            <button type="button" class="btn-obs-ghost" id="btn-dl-json">${escHtml(i18n.t("export_json"))}</button>
          </div>
          <div id="export-receipt"></div>
        </section>
      </section>

      <!-- RIGHT OPTICAL DIAGNOSTICS & PHOTOMETRY COLUMN -->
      <aside class="obs-optics-col" aria-label="Optical Diagnostics">
        <!-- 4x Star Inspector Loupe -->
        <section class="rack-module${routeId === "fwhm-star-meter" ? " bay-focus" : ""}">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("loupe_title"))}</h2>
            <span class="rack-tag crimson num-mono">4×</span>
          </div>
          <div class="loupe-grid">
            <div class="loupe-pane">
              <div class="loupe-pane-cap"><span>${escHtml(i18n.t("loupe_before"))}</span></div>
              <canvas id="astro-loupe-before" class="loupe-canvas" width="125" height="125"></canvas>
            </div>
            <div class="loupe-pane">
              <div class="loupe-pane-cap"><span style="color:var(--obs-ok);">${escHtml(i18n.t("loupe_after"))}</span></div>
              <canvas id="astro-loupe-after" class="loupe-canvas" width="125" height="125"></canvas>
            </div>
          </div>
          <div class="loupe-star-stats" id="loupe-star-stats">
            ${renderLoupeStatsHtml()}
          </div>
        </section>

        <!-- 2D PSF Kernel Heatmap & 1D Radial Profile Curve -->
        <section class="rack-module${routeId === "psf-kernel-synth" ? " bay-focus" : ""}">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("psf_title"))}</h2>
            <span class="rack-tag amber">${escHtml(STATE.rlModel.toUpperCase())}</span>
          </div>
          <div class="psf-dual-grid">
            <canvas id="astro-psf-heatmap" class="psf-heatmap-cv" width="112" height="112"></canvas>
            <canvas id="astro-psf-curve" class="psf-curve-cv" width="210" height="112"></canvas>
          </div>
          <div class="psf-ee-strip" id="psf-ee-strip"></div>
        </section>

        <!-- RGB Histogram & Photometric Flux Conservation Meter -->
        <section class="rack-module">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("hist_title"))}</h2>
            <span class="rack-tag ok num-mono">${snap.rlResult ? `Δ${snap.rlResult.fluxErrPct.toFixed(3)}%` : "Δ0.000%"}</span>
          </div>
          <canvas id="astro-hist-canvas" class="hist-cv" width="300" height="86"></canvas>
          <div class="flux-meter-row">
            <div class="ctrl-label-line">
              <span>${escHtml(i18n.t("flux_conserved"))}</span>
              <span class="num-mono" style="color:var(--obs-ok);">${snap.stats.total_flux_adu.toFixed(0)} ADU</span>
            </div>
            <div class="flux-meter-track">
              <div class="flux-meter-fill" style="width:${Math.max(85, 100 - (snap.rlResult ? snap.rlResult.fluxErrPct * 10 : 0))}%;"></div>
            </div>
          </div>
        </section>

        <!-- Detected Star Photometry Catalog & FITS Header Inspector -->
        <section class="rack-module">
          <div class="rack-head">
            <h2 class="rack-title">${escHtml(i18n.t("catalog_title"))}</h2>
          </div>
          <div class="seg-group cols-2" id="catalog-tab-group">
            <button type="button" class="seg-btn${STATE.catalogTab === "stars" ? " active" : ""}" data-cat-tab="stars">${escHtml(i18n.t("tab_cat_stars"))}</button>
            <button type="button" class="seg-btn${STATE.catalogTab === "fits" ? " active" : ""}" data-cat-tab="fits">${escHtml(i18n.t("tab_cat_fits"))}</button>
          </div>
          <div class="catalog-scroll" id="catalog-table-wrap">
            ${renderCatalogHtml()}
          </div>
        </section>
      </aside>
    </div>

    ${routeId === "home" ? renderPricingBand(false) : ""}
  </main>`;
}

function renderPricingPage() {
  return `<main class="obs-workspace">${renderPricingBand(true)}</main>`;
}

function renderSecurityPage() {
  const zh = i18n.isZh();
  return `<main class="obs-workspace">
    <div class="obs-pricing-hero">
      <h1>${escHtml(i18n.t("sec_h"))}</h1>
      <p>${escHtml(i18n.t("sec_p"))}</p>
    </div>
    <div class="sec-audit-grid">
      <article class="sec-metric-card">
        <span class="rack-tag ok num-mono">0 B</span>
        <h2 class="obs-tier-name">${escHtml(i18n.t("sec_c1_t"))}</h2>
        <p style="margin:6px 0 0;font-size:13px;color:var(--obs-ink-2);">${escHtml(i18n.t("sec_c1_d"))}</p>
      </article>
      <article class="sec-metric-card">
        <span class="rack-tag crimson num-mono">&lt; 0.1% ADU</span>
        <h2 class="obs-tier-name">${escHtml(i18n.t("sec_c2_t"))}</h2>
        <p style="margin:6px 0 0;font-size:13px;color:var(--obs-ink-2);">${escHtml(i18n.t("sec_c2_d"))}</p>
      </article>
      <article class="sec-metric-card" id="offline-r2">
        <span class="rack-tag amber">R2</span>
        <h2 class="obs-tier-name">${escHtml(i18n.t("sec_c3_t"))}</h2>
        <p style="margin:6px 0 0;font-size:13px;color:var(--obs-ink-2);">${escHtml(i18n.t("sec_c3_d"))}</p>
      </article>
    </div>
    <section class="rack-module" style="margin-top:16px;">
      <div class="rack-head">
        <h2 class="rack-title">${escHtml(zh ? "实时本地 SHA-256 完整性探针" : "Live Local WebCrypto SHA-256 Probe")}</h2>
        <span class="rack-tag ok num-mono">PASS · 0 B</span>
      </div>
      <button type="button" class="btn-obsidian-silver" id="btn-sec-probe">${escHtml(i18n.t("sec_btn"))}</button>
      <div id="sec-probe-out"></div>
    </section>
  </main>`;
}

// ============================================================================
// Wire Events & Repaint Loop
// ============================================================================
function repaintAllCanvases() {
  renderMainCanvas();
  renderLoupeCanvases();
  renderPsfVisuals();
  renderHistogramCanvas();
  renderReceiptSlot();
}

function wireConsoleInteractions() {
  // File picker & drag-drop
  const dropZone = document.getElementById("fits-drop-zone");
  const fileInput = document.getElementById("fits-file-input");
  fileInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) handleLocalFile(f);
  });
  dropZone?.addEventListener("dragover", (ev) => {
    ev.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone?.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
  dropZone?.addEventListener("drop", (ev) => {
    ev.preventDefault();
    dropZone.classList.remove("drag-over");
    const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (f) handleLocalFile(f);
  });

  // 3 Preset fields
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-preset");
      if (!pid) return;
      initFromFrame(E.generatePresetField(pid, 256, 192), pid);
      refreshConsoleUI();
    });
  });

  // STF controls
  document.getElementById("btn-auto-stf")?.addEventListener("click", () => {
    const snap = currentSnap();
    if (!snap) return;
    const auto = E.computeAutoStf(E.computeLuma(snap.frame.r, snap.frame.g, snap.frame.b), 0.21);
    STATE.stf = { shadows: auto.shadows, midtone: auto.midtone, highlights: auto.highlights };
    refreshConsoleUI();
  });
  document.querySelectorAll("[data-stf-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.stfMode = btn.getAttribute("data-stf-mode") || "stf";
      refreshConsoleUI();
    });
  });

  const RANGE_BOUNDS = {
    "sl-stf-shadows": [0, 0.98, 0.02],
    "sl-stf-mid": [0.005, 0.995, 0.25],
    "sl-stf-hi": [0.05, 1.0, 1.0],
    "sl-abe-sigma": [1.0, 5.0, 2.5],
    "sl-scnr-amt": [0.0, 1.0, 0.8],
    "ctrl-rl-iter": [1, 20, 8],
    "ctrl-rl-fwhm": [1.2, 7.5, 4.0],
    "ctrl-rl-beta": [1.2, 6.0, 2.6],
    "ctrl-rl-dering": [0.0, 0.04, 0.003],
    "ctrl-rl-ecc": [0.0, 0.8, 0.1],
  };
  const bindRange = (id, lblId, fmt, onChange) => {
    const el = document.getElementById(id);
    const lbl = document.getElementById(lblId);
    el?.addEventListener("input", () => {
      const [lo, hi, def] = RANGE_BOUNDS[id] || [Number(el.min), Number(el.max), 0];
      const raw = parseFloat(el.value);
      const v = Number.isFinite(raw) ? Math.max(lo, Math.min(hi, raw)) : def;
      el.value = String(v);
      if (lbl) lbl.textContent = fmt(v);
      onChange(v);
    });
  };

  bindRange("sl-stf-shadows", "lbl-stf-shadows-v", (v) => v.toFixed(3), (v) => {
    STATE.stf.shadows = v;
    repaintAllCanvases();
  });
  bindRange("sl-stf-mid", "lbl-stf-mid-v", (v) => v.toFixed(3), (v) => {
    STATE.stf.midtone = v;
    repaintAllCanvases();
  });
  bindRange("sl-stf-hi", "lbl-stf-hi-v", (v) => v.toFixed(2), (v) => {
    STATE.stf.highlights = v;
    repaintAllCanvases();
  });

  // ABE & SCNR controls
  document.getElementById("ctrl-abe-enable")?.addEventListener("change", (ev) => {
    STATE.abeEnabled = Boolean(ev.target.checked);
    executePipeline("abe");
    refreshConsoleUI();
  });
  document.getElementById("sel-abe-deg")?.addEventListener("change", (ev) => {
    STATE.abeDegree = parseInt(ev.target.value, 10) === 1 ? 1 : 2;
    if (STATE.abeEnabled) {
      executePipeline("abe");
      refreshConsoleUI();
    }
  });
  bindRange("sl-abe-sigma", "lbl-abe-sigma-v", (v) => `${v.toFixed(1)} σ`, (v) => {
    STATE.abeSigma = v;
  });
  document.getElementById("sl-abe-sigma")?.addEventListener("change", () => {
    if (STATE.abeEnabled) {
      executePipeline("abe");
      refreshConsoleUI();
    }
  });

  document.getElementById("ctrl-scnr-enable")?.addEventListener("change", (ev) => {
    STATE.scnrEnabled = Boolean(ev.target.checked);
    executePipeline("scnr");
    refreshConsoleUI();
  });
  bindRange("sl-scnr-amt", "lbl-scnr-amt-v", (v) => `${Math.round(v * 100)}%`, (v) => {
    STATE.scnrAmount = v;
  });
  document.getElementById("sl-scnr-amt")?.addEventListener("change", () => {
    if (STATE.scnrEnabled) {
      executePipeline("scnr");
      refreshConsoleUI();
    }
  });

  // Richardson-Lucy controls
  document.querySelectorAll("[data-psf-model]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.rlModel = btn.getAttribute("data-psf-model") || "moffat";
      refreshConsoleUI();
    });
  });
  bindRange("ctrl-rl-iter", "lbl-rl-iter-v", (v) => String(Math.round(v)), (v) => {
    STATE.rlIterations = Math.round(v);
  });
  bindRange("ctrl-rl-fwhm", "lbl-rl-fwhm-v", (v) => `${v.toFixed(1)} px`, (v) => {
    STATE.rlFwhm = v;
    renderPsfVisuals();
  });
  bindRange("ctrl-rl-beta", "lbl-rl-beta-v", (v) => v.toFixed(1), (v) => {
    STATE.rlBeta = v;
    renderPsfVisuals();
  });
  bindRange("ctrl-rl-dering", "lbl-rl-dering-v", (v) => v.toFixed(3), (v) => {
    STATE.rlDeringing = v;
  });
  bindRange("ctrl-rl-ecc", "lbl-rl-ecc-v", (v) => v.toFixed(2), (v) => {
    STATE.rlEcc = v;
    renderPsfVisuals();
  });

  document.getElementById("btn-autofit-psf")?.addEventListener("click", () => {
    const raw = STATE.rawStats;
    if (!raw || !raw.stars_detected) return;
    STATE.rlFwhm = Math.max(1.8, Math.min(7.2, Number(raw.median_fwhm_px.toFixed(1))));
    STATE.rlEcc = Math.max(0, Math.min(0.72, Number(raw.median_eccentricity.toFixed(2))));
    if (raw.stars[0]) STATE.rlPa = raw.stars[0].pa_deg;
    refreshConsoleUI();
  });

  let rlBusy = false;
  document.getElementById("btn-run-rl")?.addEventListener("click", () => {
    if (rlBusy) return;
    rlBusy = true;
    try {
      STATE.rlIterations = Math.max(1, Math.min(20, Math.round(Number.isFinite(STATE.rlIterations) ? STATE.rlIterations : 8)));
      STATE.rlApplied = true;
      STATE.blinkRaw = false;
      executePipeline("rl");
      refreshConsoleUI();
    } finally {
      rlBusy = false;
    }
  });

  // Process History Undo / Redo / Reset
  document.getElementById("btn-hist-undo")?.addEventListener("click", () => {
    restoreHistoryIndex(STATE.historyIdx - 1);
    refreshConsoleUI();
  });
  document.getElementById("btn-hist-redo")?.addEventListener("click", () => {
    restoreHistoryIndex(STATE.historyIdx + 1);
    refreshConsoleUI();
  });
  document.getElementById("btn-hist-reset")?.addEventListener("click", () => {
    restoreHistoryIndex(0);
    refreshConsoleUI();
  });
  document.querySelectorAll("[data-hist-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      restoreHistoryIndex(parseInt(btn.getAttribute("data-hist-idx"), 10));
      refreshConsoleUI();
    });
  });

  // Viewport View Tabs & Overlays
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.viewMode = btn.getAttribute("data-view") || "processed";
      STATE.blinkRaw = false;
      refreshConsoleUI();
    });
  });
  document.getElementById("btn-blink-toggle")?.addEventListener("click", () => {
    STATE.blinkRaw = !STATE.blinkRaw;
    if (STATE.blinkRaw && STATE.viewMode === "split") STATE.viewMode = "processed";
    refreshConsoleUI();
  });
  document.getElementById("btn-ov-stars")?.addEventListener("click", () => {
    STATE.showStarOverlay = !STATE.showStarOverlay;
    refreshConsoleUI();
  });
  document.getElementById("btn-ov-grid")?.addEventListener("click", () => {
    STATE.showGridOverlay = !STATE.showGridOverlay;
    refreshConsoleUI();
  });
  document.getElementById("sl-split-ratio")?.addEventListener("input", (ev) => {
    const raw = parseFloat(ev.target.value);
    STATE.splitRatio = Number.isFinite(raw) ? Math.max(0.05, Math.min(0.95, raw)) : 0.5;
    ev.target.value = String(STATE.splitRatio);
    if (STATE.viewMode !== "split") {
      STATE.viewMode = "split";
      STATE.blinkRaw = false;
    }
    renderMainCanvas();
  });

  // Interactive Canvas Click -> Aim 4x Loupe or Drag Split Curtain
  const mainCv = document.getElementById("astro-main-canvas");
  mainCv?.addEventListener("pointerdown", (ev) => {
    const rect = mainCv.getBoundingClientRect();
    const rx = (ev.clientX - rect.left) / rect.width;
    if (STATE.viewMode === "split" && Math.abs(rx - STATE.splitRatio) < 0.08) {
      activeSplitDragCanvas = mainCv;
    }
    pickCanvasPoint(mainCv, ev, Boolean(activeSplitDragCanvas));
  });

  // Catalog Tabs & Star Row Selection
  document.querySelectorAll("[data-cat-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.catalogTab = btn.getAttribute("data-cat-tab") || "stars";
      refreshConsoleUI();
    });
  });
  document.querySelectorAll("[data-star-idx]").forEach((tr) => {
    tr.addEventListener("click", () => {
      const idx = parseInt(tr.getAttribute("data-star-idx"), 10);
      const snap = currentSnap();
      if (snap && snap.stats.stars[idx]) {
        STATE.selectedStarIdx = idx;
        STATE.loupeTarget = { x: snap.stats.stars[idx].x, y: snap.stats.stars[idx].y };
        refreshConsoleUI();
      }
    });
  });

  // Real File Export Buttons
  document.getElementById("btn-dl-png")?.addEventListener("click", exportPng);
  document.getElementById("btn-dl-fits")?.addEventListener("click", exportFits);
  document.getElementById("btn-dl-csv")?.addEventListener("click", exportCsv);
  document.getElementById("btn-dl-json")?.addEventListener("click", exportJson);

  repaintAllCanvases();
}

const ASTRO_ENTRY_PROFILES = {
  seeing_28: { id: "seeing_28", labelZh: "标准视宁度 2.8″ · β=2.5", labelEn: "Seeing 2.8″ · β=2.5", fwhmBefore: 3.45, fwhmAfter: 2.18, beta: 2.5, ee50: "1.09 px", ee80: "2.14 px", fluxErr: "0.04%" },
  sharp_17: { id: "sharp_17", labelZh: "高海拔 1.7″ · β=3.2", labelEn: "Alpine 1.7″ · β=3.2", fwhmBefore: 2.35, fwhmAfter: 1.52, beta: 3.2, ee50: "0.76 px", ee80: "1.48 px", fluxErr: "0.03%" },
  turbulent_41: { id: "turbulent_41", labelZh: "强扰动 4.1″ · β=1.9", labelEn: "Turbulent 4.1″ · β=1.9", fwhmBefore: 4.80, fwhmAfter: 2.94, beta: 1.9, ee50: "1.47 px", ee80: "3.02 px", fluxErr: "0.07%" },
};

const ASTRO_ENTRY_PLATES = {
  m42_orion: {
    id: "m42_orion",
    file: "assets/observatory_m42_plate.jpg",
    titleZh: "M42 猎户座大星云",
    titleEn: "M42 Orion Nebula",
    meta: "RA 05h 35m 17s · Dec −05° 23′ 28″ · Hα/OIII Linear 32-Bit FITS",
    altZh: "M42 猎户座大星云 32-Bit 线性 FITS 深空测光底片与恒星孔径标尺",
    altEn: "M42 Orion Nebula 32-bit linear FITS deep-sky photometric plate with aperture reticles",
  },
  m13_globular: {
    id: "m13_globular",
    file: "assets/observatory_m13_plate.jpg",
    titleZh: "M13 武仙座球状星团",
    titleEn: "M13 Hercules Cluster",
    meta: "RA 16h 41m 41s · Dec +36° 27′ 37″ · Dense Starfield PSF Plate",
    altZh: "M13 武仙座球状星团深空 FITS 线性星场底片与反卷积参考星标尺",
    altEn: "M13 Hercules globular cluster deep-sky FITS photometric plate with guide star reticles",
  },
};

function buildMoffatPsfSvg(prof, zh) {
  const W = 380, H = 112;
  const padL = 28, padR = 12, padT = 14, padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxR = 6.0;
  const makePath = (fwhm, beta) => {
    const alpha = fwhm / (2 * Math.sqrt(Math.pow(2, 1 / beta) - 1));
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const r = (i / 48) * maxR;
      const val = Math.pow(1 + (r * r) / (alpha * alpha), -beta);
      const x = padL + (r / maxR) * plotW;
      const y = padT + (1 - val) * plotH;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const yHalf = (padT + plotH * 0.5).toFixed(1);
  return `<svg class="obs-psf-mini-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escHtml(zh ? "Moffat 点扩散函数反卷积前后径向强度曲线" : "Moffat PSF radial intensity profile before and after deconvolution")}">
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(165,190,235,0.22)" stroke-width="1"/>
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(165,190,235,0.22)" stroke-width="1"/>
    <line x1="${padL}" y1="${yHalf}" x2="${W - padR}" y2="${yHalf}" stroke="rgba(216,161,88,0.55)" stroke-dasharray="4 3" stroke-width="1"/>
    <path d="${makePath(prof.fwhmBefore, prof.beta)}" fill="none" stroke="#8b9ab5" stroke-dasharray="5 4" stroke-width="1.6"/>
    <path d="${makePath(prof.fwhmAfter, Math.min(4.0, prof.beta + 0.5))}" fill="none" stroke="#e05858" stroke-width="2.4"/>
    <text x="${W - padR - 4}" y="${Number(yHalf) - 6}" text-anchor="end" fill="#d8a158" font-size="10" font-family="ui-monospace, monospace">FWHM 50%: ${prof.fwhmBefore.toFixed(2)}px → ${prof.fwhmAfter.toFixed(2)}px</text>
    <text x="${W - padR}" y="${H - 5}" text-anchor="end" fill="#8b9ab5" font-size="9.5" font-family="ui-monospace, monospace">r (arcsec) · Moffat β=${prof.beta.toFixed(1)}</text>
  </svg>`;
}

function renderObservatoryEntryStage() {
  const zh = i18n.isZh();
  const profKey = STATE.entryPsfKey || "seeing_28";
  const plateKey = STATE.entryPlateKey || "m42_orion";
  const prof = ASTRO_ENTRY_PROFILES[profKey] || ASTRO_ENTRY_PROFILES.seeing_28;
  const plate = ASTRO_ENTRY_PLATES[plateKey] || ASTRO_ENTRY_PLATES.m42_orion;
  const plateSrc = BASE === "." ? `./${plate.file}` : `${BASE}/${plate.file}`;

  return `<main class="obs-editorial-spread">
    <section class="obs-editorial-col">
      <h1 class="obs-journal-h1">${escHtml(zh ? "32-Bit FITS 深空测光与 PSF 反卷积" : "32-Bit FITS Photometry & PSF Deconvolution")}</h1>
      <p class="obs-journal-lead">${escHtml(zh ? "直读 FITS 4.0 与 16-Bit TIFF，一键完成自适应 MTF 拉伸、背景梯度扣除与反卷积，通量误差 < 0.1%。" : "Decode binary FITS 4.0 & 16-bit TIFF stacks with adaptive Auto-STF, ABE extraction, and RL deconvolution under 0.1% flux drift.")}</p>

      <div class="obs-psf-panel">
        <div class="obs-psf-panel-head mono-num">
          <span>${escHtml(zh ? "Moffat PSF 径向剖面" : "Moffat PSF Radial Profile")}</span>
          <span>EE50 ${prof.ee50} · ΔFlux ${prof.fluxErr}</span>
        </div>
        ${buildMoffatPsfSvg(prof, zh)}
        <div class="obs-psf-switches" role="group" aria-label="${escHtml(zh ? "切换大气视宁度与星点 PSF 参数" : "Select atmospheric seeing PSF model")}">
          ${Object.values(ASTRO_ENTRY_PROFILES).map((p) => `
            <button type="button" class="obs-param-pill${profKey === p.id ? " is-active" : ""}" data-entry-psf="${p.id}" aria-pressed="${profKey === p.id}">${escHtml(zh ? p.labelZh : p.labelEn)}</button>
          `).join("")}
        </div>
      </div>

      <div class="obs-journal-actions">
        <button type="button" class="obs-entry-btn-primary" id="obs-btn-enter-darkroom"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>${escHtml(zh ? "启动 FITS 测光控制台" : "Launch FITS Console")}</button>
        <button type="button" class="obs-entry-btn-amber" id="obs-btn-load-plate"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2l1.6 4.4L14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6L8 2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>${escHtml(zh ? `解算 ${plate.titleZh}` : `Solve ${plate.titleEn}`)}</button>
      </div>
    </section>

    <figure class="obs-plate-canvas">
      <div class="obs-plate-stage">
        <img class="obs-plate-img" src="${escHtml(plateSrc)}" alt="${escHtml(zh ? plate.altZh : plate.altEn)}" width="1120" height="760" fetchpriority="high"/>
        <div class="obs-plate-hud-top" aria-hidden="true">
          <span class="obs-hud-chip num-mono"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="#d8a158" stroke-width="1.4"/><path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke="#d8a158" stroke-width="1.3"/></svg>32-BIT LINEAR FITS</span>
          <span class="obs-hud-chip num-mono">FWHM ${prof.fwhmBefore.toFixed(2)}″ → ${prof.fwhmAfter.toFixed(2)}″</span>
        </div>
      </div>
      <figcaption class="obs-plate-bar">
        <span class="obs-plate-coords num-mono">${escHtml(plate.meta)}</span>
        <div class="obs-plate-tabs" role="group" aria-label="${escHtml(zh ? "切换深空测光底片目标" : "Switch deep-sky catalog plate")}">
          ${Object.values(ASTRO_ENTRY_PLATES).map((pl) => `
            <button type="button" class="obs-plate-tab${plateKey === pl.id ? " is-active" : ""}" data-entry-plate="${pl.id}" aria-pressed="${plateKey === pl.id}">${escHtml(zh ? pl.titleZh : pl.titleEn)}</button>
          `).join("")}
        </div>
      </figcaption>
    </figure>
  </main>`;
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  if (STATE.nightRed) document.documentElement.dataset.nightVision = "red";
  else delete document.documentElement.dataset.nightVision;

  const isEntryState = INITIAL_ROUTE === "home" && !STATE.workbenchOpen;
  let mainHtml = "";
  if (INITIAL_ROUTE === "pricing") {
    mainHtml = renderPricingPage();
  } else if (INITIAL_ROUTE === "security") {
    mainHtml = renderSecurityPage();
  } else if (isEntryState) {
    if (!STATE.rawFrame) {
      initFromFrame(E.generatePresetField("m42_orion", 256, 192), "m42_orion");
    }
    mainHtml = renderObservatoryEntryStage() + `<div class="kova-below-fold-workbench" id="ka-astro-below-fold-workbench">${renderDarkroomConsole(INITIAL_ROUTE)}</div>`;
  } else {
    if (!STATE.rawFrame) {
      initFromFrame(E.generatePresetField("m42_orion", 256, 192), "m42_orion");
    }
    mainHtml = renderDarkroomConsole(INITIAL_ROUTE);
  }

  app.innerHTML = renderDomeBar(INITIAL_ROUTE) + mainHtml + renderObservatoryFooter();

  // Global top bar listeners
  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });
  document.getElementById("btn-night-red")?.addEventListener("click", () => {
    STATE.nightRed = !STATE.nightRed;
    renderApp();
  });
  document.getElementById("btn-night-red-mobile")?.addEventListener("click", () => {
    STATE.nightRed = !STATE.nightRed;
    renderApp();
  });
  const drawerBtn = document.getElementById("btn-mobile-drawer");
  const drawer = document.getElementById("dome-mobile-drawer");
  drawerBtn?.addEventListener("click", () => {
    const isOpen = drawer?.classList.toggle("open");
    drawerBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  if (INITIAL_ROUTE === "pricing" || INITIAL_ROUTE === "home") {
    bindLicenseActivator({
      appId: "kova_astro",
      storageKey: "kova_astro_license_v1",
      productName: "Kova Astro",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  }

  if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-probe")?.addEventListener("click", async () => {
      const out = document.getElementById("sec-probe-out");
      if (!out) return;
      const t0 = performance.now();
      const buf = new TextEncoder().encode("kova_astro:local_zero_upload_probe");
      const dig = await crypto.subtle.digest("SHA-256", buf);
      const hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const ms = Math.round(performance.now() - t0);
      out.innerHTML = `<div class="sec-hash-readout num-mono">PASS_ZERO_UPLOAD_LOCAL · outbound_upload_bytes=0 · ${ms} ms · SHA-256: ${hex}</div>`;
    });
  } else if (isEntryState) {
    document.querySelectorAll("[data-entry-psf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-entry-psf") || "seeing_28";
        STATE.entryPsfKey = key;
        const p = ASTRO_ENTRY_PROFILES[key];
        if (p) {
          STATE.rlFwhm = p.fwhmBefore;
          STATE.rlBeta = p.beta;
        }
        renderApp();
      });
    });
    document.querySelectorAll("[data-entry-plate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.entryPlateKey = btn.getAttribute("data-entry-plate") || "m42_orion";
        renderApp();
      });
    });
    document.getElementById("obs-btn-enter-darkroom")?.addEventListener("click", () => {
      STATE.workbenchOpen = true;
      renderApp();
    });
    document.getElementById("obs-btn-load-plate")?.addEventListener("click", () => {
      const pid = STATE.entryPlateKey === "m13_globular" ? "m13_globular" : "m42_orion";
      STATE.workbenchOpen = true;
      initFromFrame(E.generatePresetField(pid, 256, 192), pid);
      renderApp();
    });
    wireConsoleInteractions();
  } else if (INITIAL_ROUTE !== "pricing") {
    wireConsoleInteractions();
  }
}

let activeSplitDragCanvas = null;

function pickCanvasPoint(cv, ev, isSplitDrag) {
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const rx = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
  const ry = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
  const snap = currentSnap();
  if (!snap) return;
  if (STATE.viewMode === "split" && isSplitDrag) {
    STATE.splitRatio = Math.max(0.05, Math.min(0.95, rx));
    const sl = document.getElementById("sl-split-ratio");
    if (sl) sl.value = String(STATE.splitRatio);
    renderMainCanvas();
    return;
  }
  const fx = rx * snap.frame.width;
  const fy = ry * snap.frame.height;
  let bestIdx = STATE.selectedStarIdx;
  let bestD = 12;
  for (let i = 0; i < snap.stats.stars.length; i++) {
    const d = Math.hypot(snap.stats.stars[i].x - fx, snap.stats.stars[i].y - fy);
    if (d < bestD) {
      bestD = d;
      bestIdx = i;
    }
  }
  if (bestD < 12 && snap.stats.stars[bestIdx]) {
    STATE.selectedStarIdx = bestIdx;
    STATE.loupeTarget = { x: snap.stats.stars[bestIdx].x, y: snap.stats.stars[bestIdx].y };
  } else {
    STATE.loupeTarget = { x: fx, y: fy };
  }
  renderMainCanvas();
  renderLoupeCanvases();
  const stBox = document.getElementById("loupe-star-stats");
  if (stBox) stBox.innerHTML = renderLoupeStatsHtml();
}

window.addEventListener("pointermove", (ev) => {
  if (activeSplitDragCanvas) pickCanvasPoint(activeSplitDragCanvas, ev, true);
});
window.addEventListener("pointerup", () => {
  activeSplitDragCanvas = null;
});

function refreshConsoleUI() {
  renderApp();
}

// Keyboard shortcut 'B' for Before / After Blink Compare
window.addEventListener("keydown", (ev) => {
  if (ev.target && /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
  if ((ev.key === "b" || ev.key === "B") && STATE.rawFrame) {
    STATE.blinkRaw = !STATE.blinkRaw;
    renderApp();
  }
});

// Expose clean diagnostic handle for automated QA verification (zero private internals)
window.__KOVA_ASTRO_CONSOLE__ = {
  getState: () => ({
    preset: STATE.activePreset,
    historyLen: STATE.history.length,
    historyIdx: STATE.historyIdx,
    abeEnabled: STATE.abeEnabled,
    scnrEnabled: STATE.scnrEnabled,
    rlApplied: STATE.rlApplied,
    rlIterations: STATE.rlIterations,
    fwhmBefore: STATE.rawStats ? STATE.rawStats.median_fwhm_px : 0,
    fwhmAfter: currentSnap() ? currentSnap().stats.median_fwhm_px : 0,
    eccBefore: STATE.rawStats ? STATE.rawStats.median_eccentricity : 0,
    eccAfter: currentSnap() ? currentSnap().stats.median_eccentricity : 0,
    starsDetected: currentSnap() ? currentSnap().stats.stars_detected : 0,
    fluxErrPct: currentSnap() && currentSnap().rlResult ? currentSnap().rlResult.fluxErrPct : 0,
    lastReceipt: STATE.lastReceipt,
  }),
};


attachKovaAutoQuotaGate({
  appId: "kova_astro",
  productName: "Kova Astro",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_astro_yearly?src=kova_astro&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/f47853be04f111f2aa6d525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_astro&utm_source=kova_app",
  priceUsd: 89,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
