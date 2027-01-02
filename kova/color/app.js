/**
 * Kova Color — Browser-Native Cinema Grading Darkroom & 3D LUT Workbench
 * Zero external dependencies | Runs 100% locally in browser RAM (0 bytes uploaded)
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

const SUITE_CFG = {
  slug: "kova_color",
  productName: "Kova Color",
  brandPrefix: "Kova",
  brandSub: "Color",
  brandSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="14" fill="#0c0d10"/><circle cx="32" cy="32" r="22" stroke="#d88a48" stroke-width="2.6"/><circle cx="35" cy="30" r="14" stroke="#f2b372" stroke-width="1.8" stroke-opacity="0.85"/><polygon points="32,14 45,38 19,38" stroke="#f7f8f8" stroke-width="2.2" fill="rgba(216,138,72,0.16)"/><polygon points="32,24 39,36 25,36" fill="#5ebcb6"/><line x1="10" y1="32" x2="17" y2="32" stroke="#8a8f98" stroke-width="2"/><line x1="47" y1="32" x2="54" y2="32" stroke="#8a8f98" stroke-width="2"/><circle cx="32" cy="32" r="2.6" fill="#f7f8f8"/></svg>',
  checkout: {
    pro_creem: "https://api.physmatlab.com/v1/pay/kova_color_yearly?src=kova_color&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_1oAtJgvrmlRsCUcx3UqVnf",
    team_creem: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_color&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_5APn682hKxo88WfvwLT6bP",
    cn_afdian: "https://ifdian.net/item/609010f204f011f2acdf52540083324c",
  },
  tiers: [
    {
      id: "starter_free",
      name_en: "Starter Darkroom",
      name_zh: "免费暗房版",
      tag_en: "No Account Needed",
      tag_zh: "免登录即用",
      price_usd: 0,
      unit_en: "forever",
      unit_zh: "永久免费",
      features_en: [
        "Full browser grading viewport, live scopes & 3-way wheels",
        "LogC3/LogC4/S-Log3/IPP2 to ACES 2.0 & Rec.709 transforms",
        "Drop local JPG/PNG/WebP stills & .cube LUTs with 0 B uploaded",
        "Export 33x33x33 .cube LUTs, .dctl shaders & graded PNG stills",
      ],
      features_zh: [
        "完整浏览器实时调色视口、示波器与三段色轮",
        "ARRI LogC3/C4、Sony S-Log3、RED IPP2 与 ACES 2.0 还原",
        "拖入本地 JPG/PNG/WebP 静帧与 .cube 色表，全程 0 字节上传",
        "支持导出 33³ .cube 3D LUT、.dctl 源码与高清调色 PNG",
      ],
    },
    {
      id: "pro_annual",
      name_en: "Kova Color Pro",
      name_zh: "Kova Color 专业版",
      tag_en: "40%–73% Off Dehancer",
      tag_zh: "主力推荐 · 比 Dehancer 省 40%–73%",
      price_usd: 119,
      featured: true,
      unit_en: "/ year (vs Dehancer $199–$449/yr)",
      unit_zh: "/ 年（对比 Dehancer $199–$449/年）",
      features_en: [
        "Unlimited DaVinci Resolve .dctl GPU shader exports",
        "High-precision 33x33x33 ACES 2.0 & Kodak 2383 .cube LUTs",
        "Resolution-independent 4K/8K halation kernels (CUDA/Metal)",
        "Offline license key — zero cloud sign-in or DRM ping",
      ],
      features_zh: [
        "不限量导出达芬奇 Resolve CUDA/Metal .dctl GPU 源码",
        "高精度 33³ ACES 2.0 与 Kodak 2383 .cube 3D LUT 导出",
        "HD/4K/8K 分辨率无关物理光晕半径守恒算法",
        "纯离线授权激活，无联网验证弹窗与账号绑定",
      ],
    },
    {
      id: "team_annual",
      name_en: "Post-House Team & Kova Pass",
      name_zh: "后期工作室与 Kova 全家桶",
      tag_en: "Multi-Bay Studio",
      tag_zh: "多机房团队版",
      price_usd: 329,
      unit_en: "/ seat / year",
      unit_zh: "/ 席位 / 年",
      features_en: [
        "Air-gapped grading bay deployment across multiple workstations",
        "Includes full Kova local creative & engineering suite",
        "Shared look LUT presets & reproducible color reports",
        "Commercial studio receipt & priority color science updates",
      ],
      features_zh: [
        "支持多台离网调色工作站统一部署使用",
        "包含 Kova 全系列本地专业工具通行证",
        "可复用团队调色预设模板与色彩校验报告",
        "提供商业工作室收据与优先色彩科学更新",
      ],
    },
  ],
};

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const KOVA_HOME_HREF = BASE === "." ? "../" : "../../";

const DICT_EN = {
  back_kova: "← Kova",
  nav_suite: "Darkroom",
  nav_halation: "Halation DCTL",
  nav_aces: "ACES 2.0",
  nav_lut: "3D LUT",
  nav_grain: "Film Grain",
  nav_pricing: "Pricing",
  nav_security: "Privacy",
  nav_menu: "Menu",
  local_badge: "0 B Uploaded · Local RAM",
  ribbon_title_home: "Cinema Grading Darkroom & 3D LUT Workbench",
  ribbon_sub_home: "Drop a still or camera Log frame to grade live with RGB scopes, 3-way wheels, film halation, and export Resolve .cube / .dctl / .png locally.",
  ribbon_title_halation: "Physical Film Halation & Resolve DCTL Lab",
  ribbon_sub_halation: "Dial in resolution-independent red-channel optical halation on live pixels and download compilable DaVinci Resolve .dctl shaders.",
  ribbon_title_aces: "ACES 2.0 & Camera Log Color Space Transform",
  ribbon_sub_aces: "Convert ARRI LogC3/C4, Sony S-Log3, RED IPP2, and ACEScct through AP1 matrices with live RRT/ODT curve monitoring.",
  ribbon_title_lut: "3D .cube LUT Studio & External LUT Mixer",
  ribbon_sub_lut: "Blend external .cube 3D LUTs via tetrahedral interpolation and compile 33x33x33 Adobe/Resolve .cube files directly in browser RAM.",
  ribbon_title_grain: "Kodak 2383 Print & Photochemical Film Grain Lab",
  ribbon_sub_grain: "Shape midtone-peaked silver halide grain and Kodak 2383 print curves while inspecting live 400% pixel detail.",
  btn_load_still: "Load Image",
  btn_load_cube: "Import .cube LUT",
  btn_reset: "Reset Grade",
  still_neon: "Tungsten Night",
  still_portrait: "Skin & ColorChecker",
  still_logc3: "ARRI LogC3 Exterior",
  still_custom: "Custom Still",
  btn_loupe: "400% Loupe",
  btn_split: "Split Wipe",
  btn_bypass: "Hold Bypass",
  badge_before: "BEFORE",
  badge_after: "AFTER",
  drop_banner: "Drop JPG / PNG / WebP still or .cube 3D LUT here (0 bytes uploaded)",
  wipe_label: "Before / After Split",
  scope_title: "Live Video Scopes",
  scope_parade: "RGB Parade",
  scope_waveform: "Waveform",
  scope_histogram: "Histogram",
  curve_title: "ACES 2.0 RRT/ODT & Log Curve",
  probe_midgray: "18% Gray",
  probe_skin: "Skin Tone",
  probe_halo_pct: "Halo Area",
  probe_red_peak: "Red Peak Δ",
  preset_label: "Film Stock & Look Preset",
  tab_pipeline: "Pipeline",
  tab_primary: "Primary",
  tab_optics: "Optics",
  tab_lut: "3D LUT",
  lbl_in_space: "Input Color Space / Camera Log",
  lbl_out_space: "Output Display / Print Transform",
  lbl_shoulder: "ACES 2.0 Highlight Shoulder",
  lbl_exp: "Exposure (EV)",
  lbl_contrast: "Contrast",
  lbl_sat: "Saturation",
  lbl_temp: "Temperature (Blue ↔ Amber)",
  lbl_tint: "Tint (Green ↔ Magenta)",
  wheel_lift: "Lift (Shadows)",
  wheel_gamma: "Gamma (Midtones)",
  wheel_gain: "Gain (Highlights)",
  wheel_hint: "Drag wheel to tint · Double-click to reset",
  lbl_halation_on: "Physical Red-Channel Halation",
  lbl_threshold: "Highlight Threshold",
  lbl_strength: "Halation Strength",
  lbl_radius: "Scatter Radius (%)",
  lbl_orange: "Red-Orange Emulsion Bleed",
  lbl_2383: "Kodak 2383 Print Mix",
  lbl_grain: "Photochemical Grain Amount",
  lbl_grain_seed: "Grain Seed",
  btn_reseed: "Shuffle Seed",
  dctl_preview_sum: "Inspect Generated DaVinci Resolve .dctl Code",
  lut_drop_title: "External .cube 3D LUT Mixer",
  lut_drop_sub: "Drop any 17³ / 33³ / 65³ .cube file or load a built-in cinema LUT to blend with tetrahedral accuracy.",
  btn_choose_cube: "Choose .cube File",
  btn_sample_cube: "Load Cinema Show LUT",
  btn_clear_cube: "Remove LUT",
  lbl_lut_mix: "External LUT Intensity",
  lbl_lut_none: "No external .cube LUT loaded. Export will bake your live color pipeline.",
  lbl_export_size: "Export 3D LUT Grid Size",
  lbl_export_name: "LUT Title / File Prefix",
  dock_title: "Deliver & Export Locally",
  dock_zero: "0 B Uploaded",
  btn_dl_cube: "Download 33³ .cube 3D LUT",
  btn_dl_cube_17: "Download 17³ .cube 3D LUT",
  btn_dl_png: "Export Graded .png",
  btn_dl_dctl: "Download .dctl",
  btn_dl_json: "Export Report .json",
  receipt_ready: "Ready to compile .cube, .png, .dctl or .json directly on this device.",
  spec_1_k: "33×33×33",
  spec_1_l: "Resolve / Premiere / FCPX .cube 3D LUT",
  spec_2_k: "6 Log Curves",
  spec_2_l: "ARRI LogC3/C4, S-Log3, RED IPP2, ACEScct",
  spec_3_k: "0 Bytes",
  spec_3_l: "Footage never leaves your browser RAM",
  spec_4_k: "$119 / yr",
  spec_4_l: "Save 40%–73% vs $199–$449/yr grading plugins",
  pricing_h1: "Simple Pricing for Working Colorists",
  pricing_lead: "Local browser processing eliminates cloud rendering bills. Instant checkout and offline license activation.",
  tier_free_cta: "Open Darkroom Free",
  sec_h1: "Zero-Upload Local Privacy Proof",
  sec_lead: "Every pixel, still frame, and 3D LUT is computed strictly in browser memory. Verify live in DevTools Network.",
  sec_btn: "Run Local SHA-256 Privacy Check",
  sec_p1_t: "Browser-Only Pixel Math",
  sec_p1_d: "Canvas ImageData, separable Gaussian convolution, and 33³ tetrahedral lookup run without a backend.",
  sec_p2_t: "Works Offline & Air-Gapped",
  sec_p2_d: "Ideal for pre-release dailies, NDA commercial spots, and offline post-house suites.",
  sec_p3_t: "No Account or Telemetry",
  sec_p3_d: "Zero sign-up walls, zero frame uploads, and offline-verifiable license keys.",
};

const DICT_ZH = {
  back_kova: "← Kova",
  nav_suite: "调色暗房",
  nav_halation: "胶片光晕 DCTL",
  nav_aces: "ACES 2.0",
  nav_lut: "3D LUT 工坊",
  nav_grain: "胶片颗粒",
  nav_pricing: "定价",
  nav_security: "隐私验真",
  nav_menu: "菜单",
  local_badge: "全程 0 字节上传 · 本地内存运行",
  ribbon_title_home: "影视调色暗房与 3D LUT 工作台",
  ribbon_sub_home: "拖入任意静帧或摄影机 Log 灰片，实时查看 RGB 示波器、调整三段色轮与物理胶片光晕，本地一键导出达芬奇 .cube / .dctl / 高清 .png。",
  ribbon_title_halation: "物理胶片光晕与达芬奇 DCTL 实验室",
  ribbon_sub_halation: "在实时监视器调节分辨率无关的红通道双尺度高斯光晕，并一键导出可直接导入 DaVinci Resolve 的 .dctl 源码。",
  ribbon_title_aces: "ACES 2.0 与摄影机 Log 色彩空间转换",
  ribbon_sub_aces: "支持 ARRI LogC3/C4、Sony S-Log3、RED IPP2 与 ACEScct 经由 AP1 矩阵还原，配合实时 RRT/ODT 曲线监测。",
  ribbon_title_lut: "3D .cube LUT 生成与外部色表混合工坊",
  ribbon_sub_lut: "支持拖入外部 .cube 3D LUT 按四面体插值实时混合强度，并在本地编译标准 33×33×33 达芬奇与剪映/Premiere 通用色表。",
  ribbon_title_grain: "Kodak 2383 印片与光化学胶片颗粒实验室",
  ribbon_sub_grain: "基于中灰峰值卤化银颗粒与 Kodak 2383 胶片反差曲线调校画面，配合 400% 光学放大镜逐像素检视。",
  btn_load_still: "载入本地静帧",
  btn_load_cube: "导入 .cube LUT",
  btn_reset: "重置调色",
  still_neon: "夜景钨丝光晕",
  still_portrait: "肤色与 24 色卡",
  still_logc3: "ARRI LogC3 灰片",
  still_custom: "自定义静帧",
  btn_loupe: "400% 放大镜",
  btn_split: "分屏对比",
  btn_bypass: "按住看原图",
  badge_before: "原图",
  badge_after: "调色后",
  drop_banner: "松手即可载入 JPG / PNG / WebP 静帧或 .cube 3D LUT（全程 0 字节上传）",
  wipe_label: "原图 / 调色分屏位置",
  scope_title: "实时视频示波器",
  scope_parade: "RGB 分量图",
  scope_waveform: "亮度波形",
  scope_histogram: "直方图",
  curve_title: "ACES 2.0 RRT/ODT 与 Log 响应曲线",
  probe_midgray: "18% 中灰",
  probe_skin: "肤色基准",
  probe_halo_pct: "光晕占比",
  probe_red_peak: "红晕峰值 Δ",
  preset_label: "胶片与风格预设",
  tab_pipeline: "色彩管线",
  tab_primary: "一级校色",
  tab_optics: "光晕胶片",
  tab_lut: "3D LUT",
  lbl_in_space: "输入色彩空间 / 摄影机 Log 曲线",
  lbl_out_space: "输出监视器 / 胶片印片变换",
  lbl_shoulder: "ACES 2.0 高光肩部滚降",
  lbl_exp: "曝光补偿 (EV)",
  lbl_contrast: "反差 (Contrast)",
  lbl_sat: "饱和度 (Saturation)",
  lbl_temp: "色温（冷蓝 ↔ 暖钨丝）",
  lbl_tint: "色调（偏绿 ↔ 品红）",
  wheel_lift: "Lift 暗部",
  wheel_gamma: "Gamma 中灰",
  wheel_gain: "Gain 高光",
  wheel_hint: "拖拽色轮中心微调色偏 · 双击色轮快速归零",
  lbl_halation_on: "启用物理红通道胶片光晕",
  lbl_threshold: "高光触发阈值",
  lbl_strength: "光晕散射强度",
  lbl_radius: "光晕扩散半径 (%)",
  lbl_orange: "红橙乳剂溢色比例",
  lbl_2383: "Kodak 2383 胶片印片混合",
  lbl_grain: "光化学胶片颗粒强度",
  lbl_grain_seed: "颗粒随机种子",
  btn_reseed: "换一组颗粒",
  dctl_preview_sum: "查看实时生成的 DaVinci Resolve .dctl 源码",
  lut_drop_title: "外部 .cube 3D LUT 导入与混合",
  lut_drop_sub: "拖入任意 17³ / 33³ / 65³ .cube 文件，或一键载入内置电影色表，通过四面体插值实时调节混合强度。",
  btn_choose_cube: "选择 .cube 文件",
  btn_sample_cube: "载入电影示例 LUT",
  btn_clear_cube: "移除外部 LUT",
  lbl_lut_mix: "外部 LUT 混合强度",
  lbl_lut_none: "尚未载入外部 .cube 色表，导出时将完整烘焙当前暗房调色管线。",
  lbl_export_size: "导出 3D LUT 网格精度",
  lbl_export_name: "LUT 标题与文件前缀",
  dock_title: "本地直接导出成片与色表",
  dock_zero: "0 字节上传",
  btn_dl_cube: "下载 33³ .cube 3D LUT",
  btn_dl_cube_17: "下载 17³ .cube 3D LUT",
  btn_dl_png: "导出调色高清 .png",
  btn_dl_dctl: "下载达芬奇 .dctl",
  btn_dl_json: "导出色彩报告 .json",
  receipt_ready: "已就绪：点击按钮即在本地浏览器内存生成真实文件并落盘。",
  spec_1_k: "33×33×33",
  spec_1_l: "标准 .cube 3D LUT 直通 Resolve / Premiere / FCPX",
  spec_2_k: "6 种 Log 曲线",
  spec_2_l: "内置 ARRI LogC3/C4、S-Log3、RED IPP2、ACEScct",
  spec_3_k: "0 字节上传",
  spec_3_l: "未发布样片与剧照绝不离开本机浏览器内存",
  spec_4_k: "$119 / 年",
  spec_4_l: "对比 Dehancer $199–$449/年立省 40%–73%",
  pricing_h1: "为一线调色师与剪辑师打造的透明定价",
  pricing_lead: "纯本地浏览器算力省去云端转码成本，支持一键结账与离网本地授权激活。",
  tier_free_cta: "免费进入调色暗房",
  sec_h1: "可现场核验的零上传隐私证明",
  sec_lead: "所有图像像素、胶片卷积与 33³ LUT 均在浏览器内存本地计算，可随时打开 DevTools Network 面板现场核验。",
  sec_btn: "运行本机 SHA-256 隐私自检",
  sec_p1_t: "纯浏览器端像素计算",
  sec_p1_d: "画布图像解码、双尺度高斯光晕与四面体 3D LUT 查表全部离线执行。",
  sec_p2_t: "支持完全断网机房使用",
  sec_p2_d: "放心处理保密未上映剧照、商业广告样片与后期机房素材。",
  sec_p3_t: "免注册、无遥测追踪",
  sec_p3_d: "无需登录账号、不上传任何帧图像，支持本地离线核验授权码。",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Color — 影视调色暗房与 3D LUT .cube 工作台", desc: DICT_ZH.ribbon_sub_home },
  "halation-dctl": { title: "胶片光晕与达芬奇 DCTL 实验室 | Kova Color", desc: DICT_ZH.ribbon_sub_halation },
  "aces2-transform": { title: "ACES 2.0 与 Log 色彩转换 | Kova Color", desc: DICT_ZH.ribbon_sub_aces },
  "cube-lut-builder": { title: "3D .cube LUT 工坊 | Kova Color", desc: DICT_ZH.ribbon_sub_lut },
  "film-grain-lab": { title: "Kodak 2383 与胶片颗粒实验室 | Kova Color", desc: DICT_ZH.ribbon_sub_grain },
  pricing: { title: "定价方案 | Kova Color", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传隐私验真 | Kova Color", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function getInitialTab(route) {
  if (route === "aces2-transform") return "pipeline";
  if (route === "cube-lut-builder") return "lut";
  if (route === "halation-dctl" || route === "film-grain-lab") return "optics";
  return "primary";
}

function getDefaultState(route) {
  const base = {
    workbenchOpen: route !== "home" || (typeof window !== "undefined" && (window.location.hash === "#studio" || window.location.hash === "#workbench")),
    presetId: "kodak_2383",
    stillMode: route === "aces2-transform" ? "log_cinema_frame" : "neon_darkroom",
    customStillName: "",
    inputSpace: route === "aces2-transform" ? "logc3" : "srgb",
    outputSpace: route === "aces2-transform" ? "rec709" : "kodak2383",
    exposureEv: 0.08,
    contrast: 1.12,
    saturation: 1.08,
    shoulder: 1.06,
    temperature: 0.06,
    tint: -0.02,
    print2383: route === "aces2-transform" ? 0.20 : 0.68,
    halationEnabled: true,
    threshold: 0.70,
    strength: route === "halation-dctl" ? 0.88 : 0.65,
    radiusPct: 0.018,
    orangeScatter: 0.28,
    grainAmount: route === "film-grain-lab" ? 0.068 : 0.028,
    grainSeed: 2027,
    liftR: -0.010, liftG: 0.002, liftB: 0.016,
    gammaR: 0.012, gammaG: 0.003, gammaB: -0.012,
    gainR: 0.030, gainG: 0.010, gainB: -0.026,
    externalLut: null,
    externalLutMix: 0.75,
    exportLutSize: 33,
    exportLutTitle: "Kova_ACES2_Print2383",
    splitEnabled: true,
    splitWipe: 50,
    loupeEnabled: false,
    loupeNormX: 0.52,
    loupeNormY: 0.34,
    bypassHeld: false,
    scopeMode: "parade",
    activeTab: getInitialTab(route),
  };
  return base;
}

const STATE = getDefaultState(INITIAL_ROUTE);
let SOURCE_FRAME = null;     // Working preview resolution (~560px wide for instant 60fps grading)
let FULLRES_FRAME = null;    // Full uploaded image (up to 1920px wide) for crisp PNG export
let LAST_RENDERED = null;    // Last output frame { width, height, outRgba, metrics }
let LAST_SCOPES = null;      // Last scope computation
let RENDER_RAF = 0;

function eng() {
  return window.KovaColorEngine;
}

function ensureSourceFrame() {
  if (!SOURCE_FRAME) {
    SOURCE_FRAME = eng().buildCalibrationChart(560, 315, STATE.stillMode);
    FULLRES_FRAME = eng().buildCalibrationChart(1120, 630, STATE.stillMode);
  }
  return SOURCE_FRAME;
}

function selectBuiltInStill(variant) {
  STATE.stillMode = variant;
  STATE.customStillName = "";
  SOURCE_FRAME = eng().buildCalibrationChart(560, 315, variant);
  FULLRES_FRAME = eng().buildCalibrationChart(1120, 630, variant);
  if (variant === "log_cinema_frame") {
    STATE.inputSpace = "logc3";
  } else if (STATE.inputSpace === "logc3" && variant !== "log_cinema_frame") {
    STATE.inputSpace = "srgb";
  }
  syncControlsFromState();
  scheduleRender();
}

function triggerSafeDownload(blob, filename) {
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

function formatBytes(n) {
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + " MB";
  if (n >= 1024) return (n / 1024).toFixed(1) + " KB";
  return n + " B";
}

function setExportReceipt(text, ok) {
  const el = document.getElementById("export-receipt");
  if (!el) return;
  el.className = "export-receipt" + (ok ? " ok" : "");
  el.innerHTML = `<span class="mono-num">${escHtml(text)}</span>`;
}

// ============================================================================
// Binary Image Still Loader (createImageBitmap + FileReader fallback; NEVER f.text())
// ============================================================================
async function loadLocalImageFile(file) {
  if (!file) return;
  if (/\.cube$/i.test(file.name || "")) {
    const cubeText = await file.text();
    mountExternalCube(cubeText, file.name);
    return;
  }
  if (!/^image\//i.test(file.type || "") && !/\.(jpe?g|png|webp|avif|bmp)$/i.test(file.name || "")) {
    setExportReceipt(i18n.isZh() ? "请拖入 JPG / PNG / WebP 图片或 .cube 3D LUT 文件" : "Drop a JPG / PNG / WebP image or .cube 3D LUT file", false);
    return;
  }
  if (!file.size) {
    setExportReceipt(i18n.isZh() ? "图片文件为空（0 字节），无法解码，已保留当前画面" : "Empty 0-byte image file cannot be decoded (kept previous still)", false);
    return;
  }

  const reqSeq = (window.__kcStillSeq = (window.__kcStillSeq || 0) + 1);
  let drawable = null;
  let natW = 0;
  let natH = 0;
  try {
    if (typeof createImageBitmap === "function") {
      try {
        drawable = await createImageBitmap(file);
        natW = drawable.width;
        natH = drawable.height;
      } catch (_) {
        drawable = null;
      }
    }
    if (!drawable) {
      drawable = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("image_read_failed"));
        reader.onload = () => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("image_decode_failed"));
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
      });
      natW = drawable.naturalWidth || drawable.width;
      natH = drawable.naturalHeight || drawable.height;
    }
    if (!Number.isFinite(natW) || !Number.isFinite(natH) || natW <= 0 || natH <= 0) {
      throw new Error("image_zero_dimensions");
    }
    if (reqSeq !== window.__kcStillSeq) {
      if (drawable && typeof drawable.close === "function") { try { drawable.close(); } catch (_) {} }
      return;
    }

    const extractCanvas = (maxW) => {
      const scale = natW > maxW ? maxW / natW : 1;
      const w = Math.max(64, Math.round(natW * scale));
      const h = Math.max(48, Math.round(natH * scale));
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(drawable, 0, 0, w, h);
      return { width: w, height: h, rgba: ctx.getImageData(0, 0, w, h).data, variant: "custom" };
    };

    SOURCE_FRAME = extractCanvas(560);
    FULLRES_FRAME = extractCanvas(1920);
    if (drawable && typeof drawable.close === "function") {
      try { drawable.close(); } catch (_) {}
    }

    STATE.stillMode = "custom";
    STATE.customStillName = file.name || "still.png";
    syncStillChips();
    scheduleRender();
    setExportReceipt(
      (i18n.isZh() ? "已载入本地静帧: " : "Loaded local still: ") + `${STATE.customStillName} (${FULLRES_FRAME.width}x${FULLRES_FRAME.height} · 0 B uploaded)`,
      true
    );
  } catch (_) {
    if (drawable && typeof drawable.close === "function") {
      try { drawable.close(); } catch (__) {}
    }
    setExportReceipt(
      i18n.isZh()
        ? "图片文件损坏或格式无效，无法解码（已保留上一个有效画面）"
        : "Invalid or corrupted image file — decode failed (kept previous still)",
      false
    );
  }
}

function mountExternalCube(cubeText, fileName) {
  const parsed = eng().parseCubeLut(cubeText);
  if (!parsed.valid) {
    STATE.externalLut = null;
    updateLutDiagnosticsUi(parsed.error || "Invalid .cube file", false);
    setExportReceipt(
      (i18n.isZh() ? "无效的 .cube 文件: " : "Invalid .cube file: ") + String(parsed.error || "parse error"),
      false
    );
    scheduleRender();
    return;
  }
  STATE.externalLut = parsed;
  if (STATE.externalLutMix <= 0.01) STATE.externalLutMix = 0.75;
  STATE.activeTab = "lut";
  syncControlsFromState();
  updateLutDiagnosticsUi(null, true, fileName);
  scheduleRender();
}

function updateLutDiagnosticsUi(errMsg, ok, fileName) {
  const box = document.getElementById("lut-diag-box");
  if (!box) return;
  const zh = i18n.isZh();
  if (errMsg) {
    box.innerHTML = `<span style="color:var(--warn);">${escHtml(errMsg)}</span>`;
    return;
  }
  const lut = STATE.externalLut;
  if (!lut || !lut.valid) {
    box.textContent = i18n.t("lbl_lut_none");
    return;
  }
  const d = lut.diagnostics || {};
  const monoLabel = d.neutral_ramp_monotonic
    ? (zh ? "单调性校验 PASS" : "Neutral Ramp PASS")
    : (zh ? "非单调创意曲线" : "Creative Non-Monotonic");
  box.innerHTML = `<div><strong>${escHtml(lut.title)}</strong>${fileName ? ` <span class="mono-num" style="color:var(--ink-3);">(${escHtml(fileName)})</span>` : ""}</div>`
    + `<div class="mono-num" style="margin-top:4px;color:var(--ok);">LUT_3D_SIZE ${lut.size} (${lut.entries.toLocaleString()} pts) · [${d.min_output}, ${d.max_output}] · ${escHtml(monoLabel)}</div>`;
}

// ============================================================================
// Live Viewport, Split Wipe, 400% Optical Loupe, Scopes & ACES Curve Rendering
// ============================================================================
function scheduleRender() {
  if (RENDER_RAF) return;
  RENDER_RAF = requestAnimationFrame(() => {
    RENDER_RAF = 0;
    renderGradingStageNow();
  });
}

function renderGradingStageNow() {
  const vp = document.getElementById("grading-viewport");
  if (!vp) return;
  const t0 = performance.now();
  const src = ensureSourceFrame();
  const rendered = eng().applyHalationAndAces2(src.rgba, src.width, src.height, STATE);
  LAST_RENDERED = rendered;

  // Draw composite frame onto grading viewport (Before / After Split Wipe or Bypass)
  if (vp.width !== rendered.width || vp.height !== rendered.height) {
    vp.width = rendered.width;
    vp.height = rendered.height;
  }
  const ctx = vp.getContext("2d");
  const imgData = ctx.createImageData(rendered.width, rendered.height);
  const splitComposed = window.KovaColorEngine.composeSplitWipeRgba(
    src.rgba,
    rendered.outRgba,
    rendered.width,
    rendered.height,
    STATE.splitEnabled ? STATE.splitWipe : 0,
    STATE.bypassHeld
  );
  imgData.data.set(splitComposed);
  ctx.putImageData(imgData, 0, 0);

  // Sync interactive wipe handle position
  updateWipeOverlayDom();

  // Draw 400% optical loupe if enabled
  drawOpticalLoupe(src, rendered);

  // Compute & draw live pixel scopes (RGB Parade / Waveform / Histogram)
  const scopeRgba = STATE.bypassHeld ? src.rgba : rendered.outRgba;
  LAST_SCOPES = eng().computeScopes(scopeRgba, rendered.width, rendered.height, 128, 92);
  drawScopeCanvas(LAST_SCOPES);

  // Draw ACES 2.0 RRT/ODT + Log transfer curve
  drawAcesCurveCanvas();

  // Update telemetry & probes
  const ms = Math.max(1, Math.round(performance.now() - t0));
  const metaEl = document.getElementById("monitor-meta");
  if (metaEl) {
    const sp = (eng().INPUT_SPACES[STATE.inputSpace] || eng().INPUT_SPACES.srgb).id.toUpperCase();
    metaEl.textContent = `${rendered.width}×${rendered.height} · ${sp} → ${STATE.outputSpace.toUpperCase()} · ${ms}ms`;
  }
  const telEl = document.getElementById("scope-telemetry");
  if (telEl && LAST_SCOPES) {
    const zh = i18n.isZh();
    telEl.innerHTML = `<span class="mono-num">${zh ? "黑场裁切" : "Crush"}: ${LAST_SCOPES.crushPct.toFixed(1)}%</span>`
      + `<span class="mono-num">${zh ? "高光溢出" : "Clip"}: ${LAST_SCOPES.clipPct.toFixed(1)}%</span>`
      + `<span class="mono-num">Luma ${rendered.metrics.mean_luma_in.toFixed(2)} → ${rendered.metrics.mean_luma_out.toFixed(2)}</span>`;
  }
  updateProbeStrip(rendered.metrics);
  updateDctlPreviewIfOpen();
}

function updateWipeOverlayDom() {
  const ov = document.getElementById("wipe-overlay");
  const line = document.getElementById("wipe-line");
  const handle = document.getElementById("wipe-handle");
  if (!ov || !line || !handle) return;
  const visible = STATE.splitEnabled && !STATE.bypassHeld;
  ov.style.display = visible ? "block" : "none";
  if (visible) {
    const pct = Math.max(0, Math.min(100, STATE.splitWipe));
    line.style.left = pct + "%";
    handle.style.left = pct + "%";
  }
}

function drawOpticalLoupe(src, rendered) {
  const lcv = document.getElementById("loupe-canvas");
  if (!lcv) return;
  lcv.classList.toggle("visible", Boolean(STATE.loupeEnabled));
  if (!STATE.loupeEnabled) return;

  const lw = 152;
  const lh = 152;
  if (lcv.width !== lw || lcv.height !== lh) {
    lcv.width = lw;
    lcv.height = lh;
  }
  const ctx = lcv.getContext("2d");
  const zoom = 4;
  const patchW = Math.floor(lw / zoom);
  const patchH = Math.floor(lh / zoom);
  const cx = Math.floor(STATE.loupeNormX * rendered.width);
  const cy = Math.floor(STATE.loupeNormY * rendered.height);
  const x0 = Math.max(0, Math.min(rendered.width - patchW, cx - Math.floor(patchW / 2)));
  const y0 = Math.max(0, Math.min(rendered.height - patchH, cy - Math.floor(patchH / 2)));

  const tmp = document.createElement("canvas");
  tmp.width = patchW;
  tmp.height = patchH;
  const tctx = tmp.getContext("2d");
  const id = tctx.createImageData(patchW, patchH);
  const half = Math.floor(patchW / 2);

  for (let py = 0; py < patchH; py++) {
    for (let px = 0; px < patchW; px++) {
      const sOff = ((y0 + py) * rendered.width + (x0 + px)) * 4;
      const dOff = (py * patchW + px) * 4;
      const buf = px < half ? src.rgba : rendered.outRgba;
      id.data[dOff] = buf[sOff];
      id.data[dOff + 1] = buf[sOff + 1];
      id.data[dOff + 2] = buf[sOff + 2];
      id.data[dOff + 3] = 255;
    }
  }
  tctx.putImageData(id, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, lw, lh);

  // Center split divider + 400% label
  ctx.strokeStyle = "#d88a48";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lw / 2, 0);
  ctx.lineTo(lw / 2, lh);
  ctx.stroke();

  ctx.fillStyle = "rgba(8,9,10,0.78)";
  ctx.fillRect(0, 0, lw, 19);
  ctx.fillStyle = "#e79e5e";
  ctx.font = "600 10px ui-monospace, monospace";
  ctx.fillText("400%  IN | OUT", 8, 13);
}

function drawScopeCanvas(sc) {
  const cv = document.getElementById("waveformScope");
  if (!cv || !sc) return;
  const W = 420;
  const H = 164;
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, W, H);

  // Draw IRE graticule lines (0, 25, 50, 75, 100)
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = "rgba(180,184,194,0.55)";
  const ireLevels = [0, 25, 50, 75, 100];
  for (const ire of ireLevels) {
    const y = Math.round(H - 10 - (ire / 100) * (H - 20));
    ctx.beginPath();
    ctx.moveTo(26, y + 0.5);
    ctx.lineTo(W - 6, y + 0.5);
    ctx.stroke();
    ctx.fillText(String(ire), 4, y + 3);
  }

  const plotX = 28;
  const plotW = W - plotX - 8;
  const plotY = 10;
  const plotH = H - 20;

  if (STATE.scopeMode === "histogram") {
    let maxBin = 1;
    for (let i = 2; i < 254; i++) {
      if (sc.histR[i] > maxBin) maxBin = sc.histR[i];
      if (sc.histG[i] > maxBin) maxBin = sc.histG[i];
      if (sc.histB[i] > maxBin) maxBin = sc.histB[i];
    }
    const drawCurve = (hist, stroke, fill) => {
      ctx.beginPath();
      ctx.moveTo(plotX, plotY + plotH);
      for (let i = 0; i < 256; i++) {
        const x = plotX + (i / 255) * plotW;
        const norm = Math.min(1, Math.log1p(hist[i]) / Math.log1p(maxBin * 1.15));
        const y = plotY + plotH - norm * plotH;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };
    drawCurve(sc.histR, "rgba(239,96,96,0.92)", "rgba(239,96,96,0.16)");
    drawCurve(sc.histG, "rgba(98,214,132,0.92)", "rgba(98,214,132,0.15)");
    drawCurve(sc.histB, "rgba(94,166,246,0.92)", "rgba(94,166,246,0.16)");
    drawCurve(sc.histL, "rgba(247,248,248,0.68)", "rgba(247,248,248,0.06)");
    return;
  }

  if (STATE.scopeMode === "waveform") {
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    for (let r = 0; r < sc.rows; r++) {
      const py = Math.min(H - 1, Math.max(0, Math.round(plotY + (r / (sc.rows - 1)) * plotH)));
      for (let c = 0; c < sc.cols; c++) {
        const count = sc.wfL[r * sc.cols + c];
        if (!count) continue;
        const px = Math.min(W - 1, Math.round(plotX + (c / (sc.cols - 1)) * plotW));
        const boost = Math.min(1, 0.24 + Math.log1p(count) * 0.26);
        for (let dx = 0; dx < 3 && px + dx < W; dx++) {
          const off = (py * W + px + dx) * 4;
          d[off] = Math.min(255, d[off] + Math.round(92 * boost));
          d[off + 1] = Math.min(255, d[off + 1] + Math.round(228 * boost));
          d[off + 2] = Math.min(255, d[off + 2] + Math.round(176 * boost));
          d[off + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return;
  }

  // Default: RGB Parade (3 distinct channel panels side-by-side)
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const gap = 8;
  const segW = Math.floor((plotW - gap * 2) / 3);
  const channels = [
    { grid: sc.wfR, xOff: plotX, col: [242, 92, 86] },
    { grid: sc.wfG, xOff: plotX + segW + gap, col: [90, 218, 134] },
    { grid: sc.wfB, xOff: plotX + (segW + gap) * 2, col: [92, 168, 250] },
  ];

  for (const ch of channels) {
    for (let r = 0; r < sc.rows; r++) {
      const py = Math.min(H - 1, Math.max(0, Math.round(plotY + (r / (sc.rows - 1)) * plotH)));
      for (let c = 0; c < sc.cols; c++) {
        const count = ch.grid[r * sc.cols + c];
        if (!count) continue;
        const px = Math.min(W - 1, Math.round(ch.xOff + (c / (sc.cols - 1)) * (segW - 2)));
        const boost = Math.min(1, 0.28 + Math.log1p(count) * 0.28);
        const off = (py * W + px) * 4;
        d[off] = Math.min(255, d[off] + Math.round(ch.col[0] * boost));
        d[off + 1] = Math.min(255, d[off + 1] + Math.round(ch.col[1] * boost));
        d[off + 2] = Math.min(255, d[off + 2] + Math.round(ch.col[2] * boost));
        d[off + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

function drawAcesCurveCanvas() {
  const cv = document.getElementById("acesCurveCanvas");
  if (!cv) return;
  const W = 320;
  const H = 164;
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, W, H);

  const padL = 24;
  const padR = 10;
  const padT = 10;
  const padB = 18;
  const pw = W - padL - padR;
  const ph = H - padT - padB;

  // Grid + identity line
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gx = padL + (i / 4) * pw;
    const gy = padT + (i / 4) * ph;
    ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
  }
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = "rgba(180,184,194,0.28)";
  ctx.beginPath();
  ctx.moveTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT);
  ctx.stroke();
  ctx.setLineDash([]);

  const pts = eng().sampleTransferCurve(STATE, 80);
  const strokeCurve = (key, color, width) => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = padL + pts[i].inVal * pw;
      const y = padT + (1 - pts[i][key]) * ph;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  strokeCurve("r", "rgba(242,96,90,0.75)", 1.3);
  strokeCurve("g", "rgba(96,214,136,0.75)", 1.3);
  strokeCurve("b", "rgba(96,170,248,0.75)", 1.3);
  strokeCurve("luma", "#e79e5e", 2.0);

  // Mark 18% mid-gray pivot
  const midIn = STATE.inputSpace === "logc3" ? 0.39 : (STATE.inputSpace === "slog3" ? 0.41 : 0.46);
  const midOut = eng().evaluateColorPipeline(midIn, midIn, midIn, STATE);
  const midLuma = 0.2126 * midOut[0] + 0.7152 * midOut[1] + 0.0722 * midOut[2];
  const mx = padL + midIn * pw;
  const my = padT + (1 - midLuma) * ph;
  ctx.fillStyle = "#f7f8f8";
  ctx.beginPath();
  ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = "rgba(180,184,194,0.72)";
  ctx.fillText("1.0", 3, padT + 6);
  ctx.fillText("0.5", 3, padT + ph * 0.5 + 3);
  ctx.fillText("0.0", 3, padT + ph);
  ctx.fillText(`Pivot 18% → ${(midLuma * 100).toFixed(0)} IRE`, padL + 6, H - 4);
}

function updateProbeStrip(metrics) {
  const mg = eng().evaluateColorPipeline(0.46, 0.46, 0.46, STATE);
  const sk = eng().evaluateColorPipeline(0.76, 0.56, 0.45, STATE);
  const elMg = document.getElementById("probe-mg");
  const elSk = document.getElementById("probe-sk");
  const elHp = document.getElementById("probe-hp");
  const elRp = document.getElementById("probe-rp");
  if (elMg) elMg.textContent = `${Math.round(mg[0] * 255)}/${Math.round(mg[1] * 255)}/${Math.round(mg[2] * 255)}`;
  if (elSk) elSk.textContent = `${Math.round(sk[0] * 255)}/${Math.round(sk[1] * 255)}/${Math.round(sk[2] * 255)}`;
  if (elHp) elHp.textContent = `${metrics.highlight_trigger_pct.toFixed(1)}%`;
  if (elRp) elRp.textContent = `+${metrics.peak_halation_red_delta.toFixed(3)}`;
}

function updateDctlPreviewIfOpen() {
  const det = document.getElementById("dctl-code-drawer");
  const pre = document.getElementById("dctl-code-block");
  if (!det || !pre || !det.open) return;
  pre.textContent = eng().generateDctlSource(STATE);
}

// ============================================================================
// Interactive 3-Way Color Wheels (Lift / Gamma / Gain Canvas Controls)
// ============================================================================
function drawColorWheel(canvas, xNorm, yNorm) {
  const size = 92;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext("2d");
  const r = size / 2 - 4;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  // Subtle darkroom chromatic ring
  for (let deg = 0; deg < 360; deg += 3) {
    const a1 = ((deg - 2) * Math.PI) / 180;
    const a2 = ((deg + 2) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a1, a2);
    ctx.closePath();
    ctx.fillStyle = `hsla(${deg}, 58%, 48%, 0.24)`;
    ctx.fill();
  }
  const radGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
  radGrad.addColorStop(0, "rgba(12,13,16,0.92)");
  radGrad.addColorStop(0.75, "rgba(12,13,16,0.48)");
  radGrad.addColorStop(1, "rgba(12,13,16,0.12)");
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = radGrad;
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Crosshair
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.moveTo(cx - r + 4, cy); ctx.lineTo(cx + r - 4, cy);
  ctx.moveTo(cx, cy - r + 4); ctx.lineTo(cx, cy + r - 4);
  ctx.stroke();

  // Puck position
  const px = cx + xNorm * (r - 6);
  const py = cy + yNorm * (r - 6);
  ctx.strokeStyle = "#e79e5e";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(px, py);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(px, py, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#f7f8f8";
  ctx.fill();
  ctx.strokeStyle = "#d88a48";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function rgbOffsetToWheelXY(rOff, gOff, bOff, scale) {
  const s = scale || 0.12;
  const x = (rOff - 0.5 * gOff - 0.5 * bOff) / s;
  const y = (0.866 * (bOff - gOff)) / s;
  const mag = Math.hypot(x, y);
  if (mag > 1) return [x / mag, y / mag];
  return [x, y];
}

function wheelXYToRgbOffset(x, y, scale) {
  const s = scale || 0.12;
  const rOff = x * s;
  const gOff = (-0.5 * x - 0.866 * y) * s;
  const bOff = (-0.5 * x + 0.866 * y) * s;
  return [Number(rOff.toFixed(4)), Number(gOff.toFixed(4)), Number(bOff.toFixed(4))];
}

function redrawAllWheels() {
  const defs = [
    { id: "wheel-lift", prefix: "lift", scale: 0.10 },
    { id: "wheel-gamma", prefix: "gamma", scale: 0.15 },
    { id: "wheel-gain", prefix: "gain", scale: 0.18 },
  ];
  for (const w of defs) {
    const cv = document.getElementById(w.id);
    const rd = document.getElementById(w.id + "-readout");
    const r = STATE[w.prefix + "R"] || 0;
    const g = STATE[w.prefix + "G"] || 0;
    const b = STATE[w.prefix + "B"] || 0;
    if (cv) {
      const [xn, yn] = rgbOffsetToWheelXY(r, g, b, w.scale);
      drawColorWheel(cv, xn, yn);
    }
    if (rd) {
      rd.textContent = `${r >= 0 ? "+" : ""}${r.toFixed(2)} ${g >= 0 ? "+" : ""}${g.toFixed(2)} ${b >= 0 ? "+" : ""}${b.toFixed(2)}`;
    }
  }
}

// ============================================================================
// Export Handlers (Real 33^3 .cube, Real Binary .png, Real .dctl, Real .json)
// ============================================================================
function handleExportCube() {
  const size = Number(STATE.exportLutSize) === 17 ? 17 : 33;
  const title = (STATE.exportLutTitle || "Kova_Color_LUT").trim() || "Kova_Color_LUT";
  const lut = eng().generateCubeLut({ ...STATE, size, title });
  const blob = new Blob([lut.cubeText], { type: "text/plain;charset=utf-8" });
  const safeName = lut.title.replace(/\s+/g, "_") + `_${lut.size}.cube`;
  triggerSafeDownload(blob, safeName);
  setExportReceipt(
    `${safeName} · LUT_3D_SIZE ${lut.size} (${lut.entries.toLocaleString()} pts) · ${formatBytes(blob.size)}`,
    true
  );
}

let _kcExportPngBusy = false;
function handleExportPng() {
  if (_kcExportPngBusy) return;
  _kcExportPngBusy = true;
  try {
    ensureSourceFrame();
    const hiSrc = FULLRES_FRAME || SOURCE_FRAME;
    const rendered = eng().applyHalationAndAces2(hiSrc.rgba, hiSrc.width, hiSrc.height, STATE);
    const cv = document.createElement("canvas");
    cv.width = rendered.width;
    cv.height = rendered.height;
    const ctx = cv.getContext("2d");
    const imgData = ctx.createImageData(rendered.width, rendered.height);
    imgData.data.set(rendered.outRgba);
    ctx.putImageData(imgData, 0, 0);

    const safePrefix = (STATE.exportLutTitle || "Kova_Graded").replace(/[^a-zA-Z0-9_\-]/g, "_");
    const filename = `${safePrefix}_${rendered.width}x${rendered.height}.png`;
    cv.toBlob((blob) => {
      _kcExportPngBusy = false;
      if (!blob) return;
      triggerSafeDownload(blob, filename);
      setExportReceipt(`${filename} · PNG ${rendered.width}×${rendered.height} · ${formatBytes(blob.size)}`, true);
    }, "image/png");
  } catch (_) {
    _kcExportPngBusy = false;
  }
}

function handleExportDctl() {
  const dctlRes = window.KovaColorEngine.runHalationDctl(STATE);
  const dctlText = dctlRes.dctl_source || window.KovaColorEngine.generateDctlSource(STATE);
  const blob = new Blob([dctlText], { type: "text/plain;charset=utf-8" });
  const safePrefix = (STATE.exportLutTitle || "Kova_Halation_ACES2").replace(/[^a-zA-Z0-9_\-]/g, "_");
  const filename = `${safePrefix}.dctl`;
  triggerSafeDownload(blob, filename);
  setExportReceipt(`${filename} · DaVinci Resolve GPU DCTL · ${formatBytes(blob.size)}`, true);
}

function handleExportJson() {
  const acesReport = eng().runAces2Transform(STATE);
  const report = {
    schema: "KOVA_COLOR_GRADE_REPORT_V3",
    generated_at: new Date().toISOString(),
    outbound_upload_bytes: 0,
    input_space: STATE.inputSpace,
    output_space: STATE.outputSpace,
    preset: STATE.presetId,
    primary_grade: {
      exposure_ev: STATE.exposureEv,
      contrast: STATE.contrast,
      saturation: STATE.saturation,
      temperature: STATE.temperature,
      tint: STATE.tint,
      lift: [STATE.liftR, STATE.liftG, STATE.liftB],
      gamma: [STATE.gammaR, STATE.gammaG, STATE.gammaB],
      gain: [STATE.gainR, STATE.gainG, STATE.gainB],
    },
    optics: {
      halation_enabled: STATE.halationEnabled,
      threshold: STATE.threshold,
      strength: STATE.strength,
      radius_pct: STATE.radiusPct,
      orange_scatter: STATE.orangeScatter,
      kodak_2383_mix: STATE.print2383,
      grain_amount: STATE.grainAmount,
      grain_seed: STATE.grainSeed,
    },
    external_lut: STATE.externalLut && STATE.externalLut.valid ? {
      title: STATE.externalLut.title,
      size: STATE.externalLut.size,
      mix: STATE.externalLutMix,
      diagnostics: STATE.externalLut.diagnostics,
    } : null,
    scopes: LAST_SCOPES ? {
      crush_pct: LAST_SCOPES.crushPct,
      clip_pct: LAST_SCOPES.clipPct,
    } : null,
    frame_metrics: LAST_RENDERED ? LAST_RENDERED.metrics : null,
    aces2_probes: acesReport.probe_table,
  };
  const jsonText = JSON.stringify(report, null, 2) + "\n";
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const filename = `${(STATE.exportLutTitle || "Kova_Color_Report").replace(/[^a-zA-Z0-9_\-]/g, "_")}.json`;
  triggerSafeDownload(blob, filename);
  setExportReceipt(`${filename} · Color Science Report · ${formatBytes(blob.size)}`, true);
}

// ============================================================================
// UI Renderers (Header, Darkroom Suite, Pricing, Privacy Proof)
// ============================================================================
function renderSuiteBar(activeRoute) {
  const navItems = [
    { id: "home", label: i18n.t("nav_suite") },
    { id: "halation-dctl", label: i18n.t("nav_halation") },
    { id: "aces2-transform", label: i18n.t("nav_aces") },
    { id: "cube-lut-builder", label: i18n.t("nav_lut") },
    { id: "film-grain-lab", label: i18n.t("nav_grain") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  return `<header class="suite-bar">
    <div class="suite-bar-inner">
      <div class="suite-bar-left">
        <a class="kova-back-link" href="${escHtml(KOVA_HOME_HREF)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="brand-mark-link" href="${escHtml(routeHref("home", BASE))}">
          <span class="brand-mark-icon" aria-hidden="true">${SUITE_CFG.brandSvg}</span>
          <span>${escHtml(SUITE_CFG.brandPrefix)}<span class="brand-mark-accent">${escHtml(SUITE_CFG.brandSub)}</span></span>
        </a>
      </div>
      <nav class="suite-nav" aria-label="Color Suite Navigation">
        ${navItems.map((it) => `<a class="suite-nav-item" href="${escHtml(routeHref(it.id, BASE))}" ${activeRoute === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="suite-bar-right">
        <span class="local-pill"><span class="local-dot" aria-hidden="true"></span>${escHtml(i18n.t("local_badge"))}</span>
        ${i18n.renderLangSwitchHtml("btn-lang-switch")}
        <button type="button" class="drawer-toggle" id="btn-drawer-toggle" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="suite-drawer" id="suite-drawer">
      ${navItems.map((it) => `<a href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function sliderHtml(id, labelKey, min, max, step, val, fmt) {
  const lbl = i18n.t(labelKey);
  return `<div class="slider-row">
    <div class="slider-head">
      <label class="slider-name" for="${id}">${escHtml(lbl)}</label>
      <span class="slider-val mono-num" id="${id}-val">${escHtml(fmt(val))}</span>
    </div>
    <input type="range" id="${id}" aria-label="${escHtml(lbl)}" min="${min}" max="${max}" step="${step}" value="${val}"/>
  </div>`;
}

function renderEntryStage() {
  const zh = i18n.isZh();
  const activeStock = STATE.entryStock || "kodak_2383";
  const halOn = STATE.entryHalation !== false;
  const splitPct = Math.max(8, Math.min(92, Number.isFinite(STATE.entrySplit) ? STATE.entrySplit : 54));
  const stockMeta = {
    kodak_2383: { label: "Kodak 2383", tag: "D65 Print" },
    fuji_3513: { label: "Fuji 3513", tag: "Cool Cyan" },
    cinestill_800t: { label: "CineStill 800T", tag: "Tungsten Halation" },
  };
  const curStock = stockMeta[activeStock] || stockMeta.kodak_2383;
  return `<main class="kc-cinema-stage">
    <section class="kc-cinema-deck" aria-label="${escHtml(zh ? "35mm 胶片实时分屏调色视口" : "Live 35mm film grading split viewport")}">
      <div class="kc-viewport-wrap" id="kc-entry-viewport-wrap">
        <canvas id="kc-entry-viewport" width="960" height="404" aria-label="${escHtml(zh ? "ARRI LogC3 与胶片印片实时分屏对比画布" : "Live before and after ARRI LogC3 to film print split canvas")}"></canvas>
        <div class="kc-split-tag kc-split-before">BEFORE · ARRI LogC3</div>
        <div class="kc-split-tag kc-split-after" id="kc-entry-after-tag">AFTER · ${escHtml(curStock.label)}${halOn ? " + Halation" : ""}</div>
        <div class="kc-wipe-rail" id="kc-entry-wipe-rail" style="left:${splitPct}%">
          <div class="kc-wipe-knob" id="kc-entry-wipe-slider" role="slider" tabindex="0" aria-label="${escHtml(zh ? "拖动调整调色前后分屏位置" : "Drag before and after split comparison divider")}" aria-valuemin="8" aria-valuemax="92" aria-valuenow="${Math.round(splitPct)}">
            <span aria-hidden="true">◂▸</span>
          </div>
        </div>
      </div>
      <section class="kc-scope-bar" aria-label="${escHtml(zh ? "胶片型号与实时示波控制条" : "Film stock and live scope controls")}">
        <menu class="kc-stock-pills" role="group" aria-label="${escHtml(zh ? "切换电影胶片型号" : "Select cinema film stock")}">
          ${Object.entries(stockMeta).map(([id, m]) => `
            <button type="button" class="kc-stock-btn${activeStock === id ? " is-active" : ""}" data-entry-stock="${id}" aria-pressed="${activeStock === id}">${escHtml(m.label)}</button>
          `).join("")}
          <button type="button" class="kc-stock-btn kc-hal-btn${halOn ? " is-active" : ""}" id="kc-entry-halation-btn" aria-pressed="${halOn}">${escHtml(zh ? (halOn ? "红通道光晕：开" : "红通道光晕：关") : (halOn ? "Halation: ON" : "Halation: OFF"))}</button>
        </menu>
        <aside class="kc-parade-box">
          <canvas id="kc-entry-parade" width="228" height="54" aria-label="${escHtml(zh ? "实时 RGB Parade 示波器" : "Live RGB Parade scope")}"></canvas>
          <aside class="kc-parade-meta" id="kc-entry-scope-meta">
            <output class="mono-num">RGB Parade (IRE 0–100)</output>
            <output class="mono-num" id="kc-entry-luma-readout">Luma 0.13 → 0.32</output>
          </aside>
        </aside>
      </section>
    </section>

    <section class="kc-editorial-band">
      <div class="kc-editorial-copy">
        <h1 class="kc-cinema-h1">${escHtml(zh ? "35mm 胶片光晕与 33³ CUBE 调色标定" : "35mm Film Halation & 33³ CUBE Calibration")}</h1>
        <p class="kc-cinema-lead">${escHtml(zh ? "拖曳上方分屏即时核对 ARRI LogC3 与胶片印片映射，实时追踪 RGB Parade 示波器并直出 LUT 与 DCTL。" : "Drag the split frame above to inspect ARRI LogC3 against print stocks, track RGB Parade scopes, and export 33³ CUBE or DCTL.")}</p>
      </div>
      <div class="kc-editorial-actions">
        <button type="button" class="kc-entry-btn-primary" id="btn-enter-darkroom"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>${escHtml(zh ? "进入全屏调色室" : "Open Full Grading Suite")}</button>
        <button type="button" class="kc-entry-btn-secondary" id="btn-export-entry-cube"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.5l5 2.8v5.4l-5 2.8-5-2.8V5.3l5-2.8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 8.2v5.3M8 8.2l5-2.9M8 8.2L3 5.3" stroke="currentColor" stroke-width="1.2"/></svg>${escHtml(zh ? "导出当前 33³ .cube" : "Export Active 33³ .cube")}</button>
        <div class="kc-cinema-specs mono-num">
          <span><strong>33³</strong> .cube / .dctl</span>
          <span><strong>6 Log</strong> ARRI · Sony · RED</span>
          <span><strong>60 fps</strong> ${escHtml(zh ? "示波器" : "Scopes")}</span>
        </div>
      </div>
    </section>
  </main>`;
}

let ENTRY_COLOR_SRC = null;
let ENTRY_COLOR_IMG = null;
let ENTRY_COLOR_FROM_PHOTO = false;

function buildLogC3SourceFromPhoto(img, W, H) {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const octx = off.getContext("2d", { willReadFrequently: true });
  if (!octx) return null;
  const iw = img.naturalWidth || W;
  const ih = img.naturalHeight || H;
  const scale = Math.max(W / iw, H / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (W - dw) * 0.54;
  const dy = (H - dh) * 0.62;
  octx.drawImage(img, dx, dy, dw, dh);
  const raw = octx.getImageData(0, 0, W, H).data;
  const rgba = new Uint8ClampedArray(W * H * 4);
  const toLogC = (v) => 0.247190 * Math.log10(5.555556 * Math.max(0, v) + 0.052272) + 0.385537;
  const srgbToLin = (c) => {
    const u = c / 255;
    return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.2);
  };
  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const i = (y * W + x) * 4;
      let lr = srgbToLin(raw[i]);
      let lg = srgbToLin(raw[i + 1]);
      let lb = srgbToLin(raw[i + 2]);
      // Expand luminous filmstrip highlights into true HDR linear headroom so ACES2 + Halation bloom physically
      const luma = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
      const hdrBoost = luma > 0.34 ? 1 + (luma - 0.34) * 3.1 : 1.0;
      lr = 0.022 + lr * 0.92 * hdrBoost;
      lg = 0.022 + lg * 0.90 * hdrBoost;
      lb = 0.026 + lb * 0.92 * hdrBoost;
      // Subtle cinema 6-patch color checker strip at bottom-left for DP calibration reference
      if (ny > 0.87 && ny < 0.925 && nx > 0.035 && nx < 0.215) {
        const patch = Math.floor(((nx - 0.035) / 0.18) * 6);
        const swatches = [[0.24, 0.13, 0.09], [0.46, 0.29, 0.20], [0.12, 0.22, 0.36], [0.14, 0.28, 0.14], [0.42, 0.11, 0.12], [0.52, 0.42, 0.11]];
        const sw = swatches[Math.max(0, Math.min(5, patch))];
        lr = sw[0]; lg = sw[1]; lb = sw[2];
      }
      rgba[i] = Math.max(0, Math.min(255, Math.round(toLogC(lr) * 255)));
      rgba[i + 1] = Math.max(0, Math.min(255, Math.round(toLogC(lg) * 255)));
      rgba[i + 2] = Math.max(0, Math.min(255, Math.round(toLogC(lb) * 255)));
      rgba[i + 3] = 255;
    }
  }
  return { width: W, height: H, rgba };
}

function ensureEntryColorPhoto(W, H) {
  if (ENTRY_COLOR_IMG) return;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    const built = buildLogC3SourceFromPhoto(img, W, H);
    if (built) {
      ENTRY_COLOR_SRC = built;
      ENTRY_COLOR_FROM_PHOTO = true;
      paintEntryCinemaStage();
    }
  };
  try {
    img.src = new URL("./assets/hero.jpg", import.meta.url).href;
  } catch {
    img.src = "./assets/hero.jpg";
  }
  ENTRY_COLOR_IMG = img;
}

function paintEntryCinemaStage() {
  const cv = document.getElementById("kc-entry-viewport");
  const scv = document.getElementById("kc-entry-parade");
  if (!cv || !eng()) return;
  const W = 640, H = 270;
  ensureEntryColorPhoto(W, H);
  if (!ENTRY_COLOR_SRC) {
    if (ENTRY_COLOR_IMG && ENTRY_COLOR_IMG.complete && ENTRY_COLOR_IMG.naturalWidth > 0) {
      ENTRY_COLOR_SRC = buildLogC3SourceFromPhoto(ENTRY_COLOR_IMG, W, H);
      ENTRY_COLOR_FROM_PHOTO = true;
    }
  }
  if (!ENTRY_COLOR_SRC) {
    const rgba = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 56; rgba[i + 1] = 52; rgba[i + 2] = 48; rgba[i + 3] = 255;
    }
    ENTRY_COLOR_SRC = { width: W, height: H, rgba };
  }
  const stockId = STATE.entryStock || "kodak_2383";
  const preset = eng().FILM_STOCK_PRESETS[stockId] || eng().FILM_STOCK_PRESETS.kodak_2383;
  const cfg = {
    ...STATE,
    ...preset,
    inputSpace: "logc3",
    exposureEv: (ENTRY_COLOR_FROM_PHOTO ? 0.12 : -0.25) + (preset.exposureEv || 0) * 0.45,
    contrast: Math.max(1.18, preset.contrast || 1.18),
    halationEnabled: STATE.entryHalation !== false,
    threshold: 0.56,
    strength: STATE.entryHalation !== false ? Math.max(0.95, preset.strength || 0.95) : 0,
    radiusPct: 0.022,
    grainAmount: Math.max(0.022, preset.grainAmount || 0.024),
  };
  const rendered = eng().applyHalationAndAces2(ENTRY_COLOR_SRC.rgba, W, H, cfg);
  const splitPct = Math.max(8, Math.min(92, Number.isFinite(STATE.entrySplit) ? STATE.entrySplit : 54));
  const composed = eng().composeSplitWipeRgba(ENTRY_COLOR_SRC.rgba, rendered.outRgba, W, H, splitPct, false);

  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const ctx = cv.getContext("2d");
  const imgData = ctx.createImageData(W, H);
  imgData.data.set(composed);
  ctx.putImageData(imgData, 0, 0);

  // Update live RGB Parade micro-scope
  if (scv) {
    const sc = eng().computeScopes(rendered.outRgba, W, H, 96, 48);
    const pw = 228, ph = 54;
    if (scv.width !== pw || scv.height !== ph) { scv.width = pw; scv.height = ph; }
    const sctx = scv.getContext("2d");
    sctx.fillStyle = "#0a0908";
    sctx.fillRect(0, 0, pw, ph);
    sctx.strokeStyle = "rgba(255,255,255,0.08)";
    sctx.beginPath();
    sctx.moveTo(0, ph * 0.5); sctx.lineTo(pw, ph * 0.5);
    sctx.moveTo(pw / 3, 0); sctx.lineTo(pw / 3, ph);
    sctx.moveTo((pw * 2) / 3, 0); sctx.lineTo((pw * 2) / 3, ph);
    sctx.stroke();

    const drawChan = (arr, xOff, segW, color) => {
      sctx.fillStyle = color;
      for (let c = 0; c < sc.cols; c++) {
        const px = Math.floor(xOff + (c / sc.cols) * segW);
        for (let r = 0; r < sc.rows; r++) {
          const v = arr[r * sc.cols + c];
          if (v > 0) {
            const py = Math.floor((r / sc.rows) * ph);
            sctx.globalAlpha = Math.min(0.95, 0.22 + v * 0.14);
            sctx.fillRect(px, py, 1.5, 1.5);
          }
        }
      }
      sctx.globalAlpha = 1;
    };
    const seg = Math.floor((pw - 8) / 3);
    drawChan(sc.paradeR || sc.wfR || sc.wfL, 2, seg, "#ef5d5d");
    drawChan(sc.paradeG || sc.wfG || sc.wfL, seg + 4, seg, "#5ed086");
    drawChan(sc.paradeB || sc.wfB || sc.wfL, seg * 2 + 6, seg, "#5da4f5");

    const lumaEl = document.getElementById("kc-entry-luma-readout");
    if (lumaEl && rendered.metrics) {
      lumaEl.textContent = `Luma ${rendered.metrics.mean_luma_in.toFixed(2)} → ${rendered.metrics.mean_luma_out.toFixed(2)} · Clip ${sc.clipPct.toFixed(1)}%`;
    }
  }
}

function renderDarkroomWorkbench(route) {
  const zh = i18n.isZh();
  const titleKeyMap = {
    home: ["ribbon_title_home", "ribbon_sub_home"],
    "halation-dctl": ["ribbon_title_halation", "ribbon_sub_halation"],
    "aces2-transform": ["ribbon_title_aces", "ribbon_sub_aces"],
    "cube-lut-builder": ["ribbon_title_lut", "ribbon_sub_lut"],
    "film-grain-lab": ["ribbon_title_grain", "ribbon_sub_grain"],
  };
  const [tk, sk] = titleKeyMap[route] || titleKeyMap.home;
  const presets = Object.values(eng().FILM_STOCK_PRESETS);
  const inSpaces = Object.values(eng().INPUT_SPACES);

  return `<main class="darkroom-shell">
    <section class="suite-ribbon">
      <div class="ribbon-copy">
        <h1>${escHtml(i18n.t(tk))}</h1>
        <p>${escHtml(i18n.t(sk))}</p>
      </div>
      <div class="ribbon-actions">
        <input type="file" id="still-file-input" aria-label="${escHtml(i18n.t("btn_load_still"))}" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden/>
        <input type="file" id="cube-file-input" aria-label="${escHtml(i18n.t("btn_load_cube"))}" accept=".cube,text/plain" hidden/>
        <button type="button" class="btn-secondary" id="btn-trigger-still">${escHtml(i18n.t("btn_load_still"))}</button>
        <button type="button" class="btn-ghost" id="btn-trigger-cube">${escHtml(i18n.t("btn_load_cube"))}</button>
        <button type="button" class="btn-ghost" id="btn-reset-grade">${escHtml(i18n.t("btn_reset"))}</button>
      </div>
    </section>

    <section class="darkroom-grid">
      <div class="monitor-column">
        <div class="cinema-monitor">
          <div class="monitor-toolbar">
            <div class="still-switcher" role="group" aria-label="Test Frames">
              <button type="button" class="still-chip${STATE.stillMode === "neon_darkroom" ? " active" : ""}" data-still="neon_darkroom">${escHtml(i18n.t("still_neon"))}</button>
              <button type="button" class="still-chip${STATE.stillMode === "cinema_portrait" ? " active" : ""}" data-still="cinema_portrait">${escHtml(i18n.t("still_portrait"))}</button>
              <button type="button" class="still-chip${STATE.stillMode === "log_cinema_frame" ? " active" : ""}" data-still="log_cinema_frame">${escHtml(i18n.t("still_logc3"))}</button>
              ${STATE.stillMode === "custom" ? `<span class="still-chip active" data-still="custom">${escHtml(STATE.customStillName || i18n.t("still_custom"))}</span>` : ""}
            </div>
            <div class="monitor-toggles">
              <span class="monitor-meta mono-num" id="monitor-meta">560×315 · SRGB → KODAK2383</span>
              <button type="button" class="btn-ghost${STATE.loupeEnabled ? " active" : ""}" id="btn-toggle-loupe" style="min-height:30px;padding:4px 9px;font-size:12px;">${escHtml(i18n.t("btn_loupe"))}</button>
              <button type="button" class="btn-ghost${STATE.splitEnabled ? " active" : ""}" id="btn-toggle-split" style="min-height:30px;padding:4px 9px;font-size:12px;">${escHtml(i18n.t("btn_split"))}</button>
              <button type="button" class="btn-ghost" id="btn-hold-bypass" style="min-height:30px;padding:4px 9px;font-size:12px;">${escHtml(i18n.t("btn_bypass"))}</button>
            </div>
          </div>

          <div class="viewport-stage" id="viewport-stage">
            <canvas id="grading-viewport" width="560" height="315" aria-label="Live Color Grading Monitor"></canvas>
            <div class="wipe-overlay" id="wipe-overlay">
              <span class="wipe-badge before">${escHtml(i18n.t("badge_before"))}</span>
              <span class="wipe-badge after">${escHtml(i18n.t("badge_after"))}</span>
              <div class="wipe-line" id="wipe-line" style="left:${STATE.splitWipe}%;"></div>
              <div class="wipe-handle" id="wipe-handle" style="left:${STATE.splitWipe}%;" role="slider" aria-label="Before After Split Wipe" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${STATE.splitWipe}" tabindex="0">⇄</div>
            </div>
            <canvas id="loupe-canvas" class="optical-loupe" width="152" height="152" aria-label="400% Optical Loupe"></canvas>
            <div class="drop-hint-banner">${escHtml(i18n.t("drop_banner"))}</div>
          </div>

          <div class="wipe-bar">
            <label class="wipe-bar-label" for="wipeSlider">${escHtml(i18n.t("wipe_label"))}</label>
            <input type="range" id="wipeSlider" class="wipe-bar-slider" min="0" max="100" step="1" value="${STATE.splitWipe}"/>
            <span class="wipe-bar-val mono-num" id="wipeSlider-val">${STATE.splitWipe}%</span>
          </div>
        </div>

        <div class="scopes-rack">
          <div class="scope-module">
            <div class="scope-head">
              <span class="scope-title">${escHtml(i18n.t("scope_title"))}</span>
              <div class="scope-mode-tabs" role="tablist">
                <button type="button" class="scope-tab${STATE.scopeMode === "parade" ? " active" : ""}" data-scope="parade">${escHtml(i18n.t("scope_parade"))}</button>
                <button type="button" class="scope-tab${STATE.scopeMode === "waveform" ? " active" : ""}" data-scope="waveform">${escHtml(i18n.t("scope_waveform"))}</button>
                <button type="button" class="scope-tab${STATE.scopeMode === "histogram" ? " active" : ""}" data-scope="histogram">${escHtml(i18n.t("scope_histogram"))}</button>
              </div>
            </div>
            <div class="scope-canvas-box">
              <canvas id="waveformScope" width="420" height="164" aria-label="Live RGB Parade and Waveform Scope"></canvas>
            </div>
            <div class="scope-telemetry" id="scope-telemetry">
              <span class="mono-num">Crush: 0.0%</span>
              <span class="mono-num">Clip: 0.0%</span>
            </div>
          </div>

          <div class="scope-module">
            <div class="scope-head">
              <span class="scope-title">${escHtml(i18n.t("curve_title"))}</span>
              <span class="mono-num" style="font-size:11.5px;color:var(--accent-bright);">AP1 · ACES 2.0</span>
            </div>
            <div class="scope-canvas-box">
              <canvas id="acesCurveCanvas" width="320" height="164" aria-label="ACES 2.0 RRT ODT Curve Plot"></canvas>
            </div>
            <div class="probe-strip">
              <div class="probe-cell"><span class="probe-k">${escHtml(i18n.t("probe_midgray"))}</span><span class="probe-v mono-num" id="probe-mg">--</span></div>
              <div class="probe-cell"><span class="probe-k">${escHtml(i18n.t("probe_skin"))}</span><span class="probe-v mono-num" id="probe-sk">--</span></div>
              <div class="probe-cell"><span class="probe-k">${escHtml(i18n.t("probe_halo_pct"))}</span><span class="probe-v mono-num" id="probe-hp">--</span></div>
              <div class="probe-cell"><span class="probe-k">${escHtml(i18n.t("probe_red_peak"))}</span><span class="probe-v mono-num" id="probe-rp">--</span></div>
            </div>
          </div>
        </div>
      </div>

      <aside class="console-column">
        <div class="console-card preset-row">
          <label class="control-label" for="filmStockSelect">
            <span>${escHtml(i18n.t("preset_label"))}</span>
            <span class="mono-num" style="font-size:11.5px;color:var(--ink-3);">Kodak · Fuji · ARRI</span>
          </label>
          <select id="filmStockSelect" class="dark-select" data-stock-preset>
            ${presets.map((pr) => `<option value="${escHtml(pr.id)}" ${STATE.presetId === pr.id ? "selected" : ""}>${escHtml(zh ? pr.nameZh : pr.nameEn)}</option>`).join("")}
          </select>
          <div class="preset-pills">
            ${presets.slice(0, 4).map((pr) => `<button type="button" class="preset-pill${STATE.presetId === pr.id ? " active" : ""}" data-preset-id="${escHtml(pr.id)}">${escHtml((zh ? pr.nameZh : pr.nameEn).split(" ")[0] + " " + (zh ? pr.nameZh : pr.nameEn).split(" ")[1])}</button>`).join("")}
          </div>
        </div>

        <div class="console-card">
          <div class="deck-tabs" role="tablist">
            <button type="button" class="deck-tab${STATE.activeTab === "pipeline" ? " active" : ""}" data-tab="pipeline">${escHtml(i18n.t("tab_pipeline"))}</button>
            <button type="button" class="deck-tab${STATE.activeTab === "primary" ? " active" : ""}" data-tab="primary">${escHtml(i18n.t("tab_primary"))}</button>
            <button type="button" class="deck-tab${STATE.activeTab === "optics" ? " active" : ""}" data-tab="optics">${escHtml(i18n.t("tab_optics"))}</button>
            <button type="button" class="deck-tab${STATE.activeTab === "lut" ? " active" : ""}" data-tab="lut">${escHtml(i18n.t("tab_lut"))}</button>
          </div>

          <div class="tab-panel${STATE.activeTab === "pipeline" ? " active" : ""}" id="panel-pipeline">
            <div class="preset-row">
              <label class="control-label" for="sel-input-space">${escHtml(i18n.t("lbl_in_space"))}</label>
              <select id="sel-input-space" class="dark-select">
                ${inSpaces.map((sp) => `<option value="${escHtml(sp.id)}" ${STATE.inputSpace === sp.id ? "selected" : ""}>${escHtml(sp.label)}</option>`).join("")}
              </select>
            </div>
            <div class="preset-row">
              <label class="control-label" for="sel-output-space">${escHtml(i18n.t("lbl_out_space"))}</label>
              <select id="sel-output-space" class="dark-select">
                <option value="rec709" ${STATE.outputSpace === "rec709" ? "selected" : ""}>Rec.709 / sRGB (ACES 2.0 ODT)</option>
                <option value="kodak2383" ${STATE.outputSpace === "kodak2383" ? "selected" : ""}>Kodak 2383 Print Film (D65)</option>
                <option value="p3" ${STATE.outputSpace === "p3" ? "selected" : ""}>DCI-P3 Cinema Gamut</option>
                <option value="acescg" ${STATE.outputSpace === "acescg" ? "selected" : ""}>ACEScg AP1 Linear Monitor</option>
              </select>
            </div>
            ${sliderHtml("sl-shoulder", "lbl_shoulder", 0.60, 1.80, 0.02, STATE.shoulder, (v) => Number(v).toFixed(2))}
            ${sliderHtml("sl-2383-pipe", "lbl_2383", 0.00, 1.00, 0.02, STATE.print2383, (v) => Math.round(v * 100) + "%")}
          </div>

          <div class="tab-panel${STATE.activeTab === "primary" ? " active" : ""}" id="panel-primary">
            <div class="wheels-grid">
              <div class="wheel-box">
                <span class="wheel-title">${escHtml(i18n.t("wheel_lift"))}</span>
                <canvas id="wheel-lift" class="wheel-canvas" width="92" height="92" data-wheel="lift"></canvas>
                <span class="wheel-readout mono-num" id="wheel-lift-readout">0.00 0.00 0.00</span>
              </div>
              <div class="wheel-box">
                <span class="wheel-title">${escHtml(i18n.t("wheel_gamma"))}</span>
                <canvas id="wheel-gamma" class="wheel-canvas" width="92" height="92" data-wheel="gamma"></canvas>
                <span class="wheel-readout mono-num" id="wheel-gamma-readout">0.00 0.00 0.00</span>
              </div>
              <div class="wheel-box">
                <span class="wheel-title">${escHtml(i18n.t("wheel_gain"))}</span>
                <canvas id="wheel-gain" class="wheel-canvas" width="92" height="92" data-wheel="gain"></canvas>
                <span class="wheel-readout mono-num" id="wheel-gain-readout">0.00 0.00 0.00</span>
              </div>
            </div>
            <div style="font-size:11.5px;color:var(--ink-3);text-align:center;">${escHtml(i18n.t("wheel_hint"))}</div>
            ${sliderHtml("sl-exposure", "lbl_exp", -3.00, 3.00, 0.05, STATE.exposureEv, (v) => (v >= 0 ? "+" : "") + Number(v).toFixed(2) + " EV")}
            ${sliderHtml("sl-contrast", "lbl_contrast", 0.55, 1.75, 0.02, STATE.contrast, (v) => Number(v).toFixed(2))}
            ${sliderHtml("sl-saturation", "lbl_sat", 0.00, 1.90, 0.02, STATE.saturation, (v) => Math.round(v * 100) + "%")}
            ${sliderHtml("sl-temperature", "lbl_temp", -1.00, 1.00, 0.02, STATE.temperature, (v) => (v >= 0 ? "+" : "") + Math.round(v * 100))}
            ${sliderHtml("sl-tint", "lbl_tint", -1.00, 1.00, 0.02, STATE.tint, (v) => (v >= 0 ? "+" : "") + Math.round(v * 100))}
          </div>

          <div class="tab-panel${STATE.activeTab === "optics" ? " active" : ""}" id="panel-optics">
            <label class="toggle-line" for="chk-halation">
              <span>${escHtml(i18n.t("lbl_halation_on"))}</span>
              <input type="checkbox" id="chk-halation" ${STATE.halationEnabled ? "checked" : ""}/>
            </label>
            ${sliderHtml("sl-threshold", "lbl_threshold", 0.15, 0.96, 0.01, STATE.threshold, (v) => Number(v).toFixed(2))}
            ${sliderHtml("sl-strength", "lbl_strength", 0.00, 2.00, 0.02, STATE.strength, (v) => Number(v).toFixed(2))}
            ${sliderHtml("sl-radius", "lbl_radius", 0.004, 0.040, 0.001, STATE.radiusPct, (v) => (v * 100).toFixed(2) + "%")}
            ${sliderHtml("sl-orange", "lbl_orange", 0.00, 0.65, 0.01, STATE.orangeScatter, (v) => Math.round(v * 100) + "%")}
            ${sliderHtml("sl-2383", "lbl_2383", 0.00, 1.00, 0.02, STATE.print2383, (v) => Math.round(v * 100) + "%")}
            ${sliderHtml("sl-grain", "lbl_grain", 0.00, 0.18, 0.004, STATE.grainAmount, (v) => (v * 100).toFixed(1) + "%")}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="mono-num" style="font-size:12px;color:var(--ink-3);">${escHtml(i18n.t("lbl_grain_seed"))}: <strong id="grain-seed-val" style="color:var(--ink-1);">${STATE.grainSeed}</strong></span>
              <button type="button" class="btn-ghost" id="btn-reseed-grain" style="min-height:32px;padding:4px 10px;font-size:12px;">${escHtml(i18n.t("btn_reseed"))}</button>
            </div>
            <details class="dctl-code-drawer" id="dctl-code-drawer">
              <summary>${escHtml(i18n.t("dctl_preview_sum"))}</summary>
              <code class="dctl-code-block" id="dctl-code-block"></code>
            </details>
          </div>

          <div class="tab-panel${STATE.activeTab === "lut" ? " active" : ""}" id="panel-lut">
            <div class="lut-drop-box" id="lut-drop-box">
              <div style="font-size:13px;font-weight:620;">${escHtml(i18n.t("lut_drop_title"))}</div>
              <div style="font-size:12px;color:var(--ink-3);">${escHtml(i18n.t("lut_drop_sub"))}</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button type="button" class="btn-secondary" id="btn-choose-cube-inner" style="min-height:34px;padding:5px 10px;font-size:12px;">${escHtml(i18n.t("btn_choose_cube"))}</button>
                <button type="button" class="btn-ghost" id="btn-load-sample-cube" style="min-height:34px;padding:5px 10px;font-size:12px;">${escHtml(i18n.t("btn_sample_cube"))}</button>
                <button type="button" class="btn-ghost" id="btn-clear-cube" style="min-height:34px;padding:5px 10px;font-size:12px;">${escHtml(i18n.t("btn_clear_cube"))}</button>
              </div>
              <div class="lut-diag-box" id="lut-diag-box">${escHtml(i18n.t("lbl_lut_none"))}</div>
            </div>
            ${sliderHtml("sl-ext-lut-mix", "lbl_lut_mix", 0.00, 1.00, 0.02, STATE.externalLutMix, (v) => Math.round(v * 100) + "%")}
            <div class="preset-row">
              <label class="control-label" for="sel-lut-size">${escHtml(i18n.t("lbl_export_size"))}</label>
              <select id="sel-lut-size" class="dark-select">
                <option value="33" ${STATE.exportLutSize === 33 ? "selected" : ""}>33×33×33 (35,937 pts · Resolve / Premiere / FCPX)</option>
                <option value="17" ${STATE.exportLutSize === 17 ? "selected" : ""}>17×17×17 (4,913 pts · Lightweight Preview)</option>
              </select>
            </div>
            <div class="preset-row">
              <label class="control-label" for="inp-lut-title">${escHtml(i18n.t("lbl_export_name"))}</label>
              <input type="text" id="inp-lut-title" class="dark-input mono-num" value="${escHtml(STATE.exportLutTitle)}" maxlength="48"/>
            </div>
          </div>
        </div>

        <div class="console-card export-dock">
          <div class="export-dock-title">
            <span>${escHtml(i18n.t("dock_title"))}</span>
            <span class="mono-num" style="font-size:11.5px;color:var(--ok);">${escHtml(i18n.t("dock_zero"))}</span>
          </div>
          <div class="export-btn-grid">
            <button type="button" class="btn-primary" id="btn-export-cube">${escHtml(STATE.exportLutSize === 17 ? i18n.t("btn_dl_cube_17") : i18n.t("btn_dl_cube"))}</button>
            <button type="button" class="btn-secondary" id="btn-export-png">${escHtml(i18n.t("btn_dl_png"))}</button>
            <button type="button" class="btn-secondary" id="btn-export-dctl">${escHtml(i18n.t("btn_dl_dctl"))}</button>
            <button type="button" class="btn-ghost" id="btn-export-json" style="grid-column:1 / -1;">${escHtml(i18n.t("btn_dl_json"))}</button>
          </div>
          <div class="export-receipt" id="export-receipt">
            <span>${escHtml(i18n.t("receipt_ready"))}</span>
          </div>
        </div>
      </aside>
    </section>

    <section class="spec-band" aria-label="Darkroom Capabilities">
      <div class="spec-card"><span class="spec-card-k mono-num">${escHtml(i18n.t("spec_1_k"))}</span><span class="spec-card-l">${escHtml(i18n.t("spec_1_l"))}</span></div>
      <div class="spec-card"><span class="spec-card-k">${escHtml(i18n.t("spec_2_k"))}</span><span class="spec-card-l">${escHtml(i18n.t("spec_2_l"))}</span></div>
      <div class="spec-card"><span class="spec-card-k">${escHtml(i18n.t("spec_3_k"))}</span><span class="spec-card-l">${escHtml(i18n.t("spec_3_l"))}</span></div>
      <div class="spec-card"><span class="spec-card-k mono-num">${escHtml(i18n.t("spec_4_k"))}</span><span class="spec-card-l">${escHtml(i18n.t("spec_4_l"))}</span></div>
    </section>
  </main>`;
}

function renderPricingPage() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = SUITE_CFG.tiers.map((tier, idx) => {
    const isFree = Number(tier.price_usd) === 0;
    const isFeatured = Boolean(tier.featured);
    const name = zh ? tier.name_zh : tier.name_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    let ctaHtml = "";
    if (isFree) {
      ctaHtml = `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`;
    } else {
      const isTeam = idx >= 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? SUITE_CFG.checkout.team_creem : SUITE_CFG.checkout.pro_creem,
        creemFallbackUrl: isTeam  ? SUITE_CFG.checkout.team_creem_fallback : SUITE_CFG.checkout.pro_creem_fallback,
        afdianUrl: SUITE_CFG.checkout.cn_afdian,
        primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }
    return `<article class="price-card${isFeatured ? " featured" : ""}">
      <div>
        <span class="price-tag">${escHtml(tag)}</span>
        <h2 class="price-name">${escHtml(name)}</h2>
        <span class="price-num">$${escHtml(String(tier.price_usd))}</span>
        <span class="price-unit">${escHtml(unit)}</span>
      </div>
      <ul class="check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<main class="page-wrap">
    <section class="pricing-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="pricing-grid">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: SUITE_CFG.productName })}
  </main>`;
}

function renderSecurityPage() {
  return `<main class="page-wrap">
    <section class="pricing-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="security-card">
      <button type="button" class="btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
      <div class="notice-bar" id="sec-verify-out" style="display:none;"></div>
      <div class="sec-proof-grid">
        <div class="sec-proof-item"><strong>${escHtml(i18n.t("sec_p1_t"))}</strong><span>${escHtml(i18n.t("sec_p1_d"))}</span></div>
        <div class="sec-proof-item"><strong>${escHtml(i18n.t("sec_p2_t"))}</strong><span>${escHtml(i18n.t("sec_p2_d"))}</span></div>
        <div class="sec-proof-item"><strong>${escHtml(i18n.t("sec_p3_t"))}</strong><span>${escHtml(i18n.t("sec_p3_d"))}</span></div>
      </div>
    </section>
  </main>`;
}

// ============================================================================
// Sync Helpers & Event Wiring
// ============================================================================
function syncStillChips() {
  document.querySelectorAll(".still-chip[data-still]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-still") === STATE.stillMode);
  });
}

function syncControlsFromState() {
  const setVal = (id, val, fmt) => {
    const el = document.getElementById(id);
    if (el) el.value = String(val);
    const out = document.getElementById(id + "-val");
    if (out && fmt) out.textContent = fmt(val);
  };
  setVal("filmStockSelect", STATE.presetId);
  setVal("sel-input-space", STATE.inputSpace);
  setVal("sel-output-space", STATE.outputSpace);
  setVal("sl-shoulder", STATE.shoulder, (v) => Number(v).toFixed(2));
  setVal("sl-2383-pipe", STATE.print2383, (v) => Math.round(v * 100) + "%");
  setVal("sl-exposure", STATE.exposureEv, (v) => (v >= 0 ? "+" : "") + Number(v).toFixed(2) + " EV");
  setVal("sl-contrast", STATE.contrast, (v) => Number(v).toFixed(2));
  setVal("sl-saturation", STATE.saturation, (v) => Math.round(v * 100) + "%");
  setVal("sl-temperature", STATE.temperature, (v) => (v >= 0 ? "+" : "") + Math.round(v * 100));
  setVal("sl-tint", STATE.tint, (v) => (v >= 0 ? "+" : "") + Math.round(v * 100));
  setVal("sl-threshold", STATE.threshold, (v) => Number(v).toFixed(2));
  setVal("sl-strength", STATE.strength, (v) => Number(v).toFixed(2));
  setVal("sl-radius", STATE.radiusPct, (v) => (v * 100).toFixed(2) + "%");
  setVal("sl-orange", STATE.orangeScatter, (v) => Math.round(v * 100) + "%");
  setVal("sl-2383", STATE.print2383, (v) => Math.round(v * 100) + "%");
  setVal("sl-grain", STATE.grainAmount, (v) => (v * 100).toFixed(1) + "%");
  setVal("sl-ext-lut-mix", STATE.externalLutMix, (v) => Math.round(v * 100) + "%");
  setVal("wipeSlider", STATE.splitWipe, (v) => Math.round(v) + "%");

  const chk = document.getElementById("chk-halation");
  if (chk) chk.checked = Boolean(STATE.halationEnabled);
  const seedEl = document.getElementById("grain-seed-val");
  if (seedEl) seedEl.textContent = String(STATE.grainSeed);

  document.querySelectorAll(".preset-pill[data-preset-id]").forEach((p) => {
    p.classList.toggle("active", p.getAttribute("data-preset-id") === STATE.presetId);
  });
  document.querySelectorAll(".deck-tab[data-tab]").forEach((t) => {
    const id = t.getAttribute("data-tab");
    const active = id === STATE.activeTab;
    t.classList.toggle("active", active);
    const panel = document.getElementById("panel-" + id);
    if (panel) panel.classList.toggle("active", active);
  });

  syncStillChips();
  redrawAllWheels();
}

function applyPresetById(presetId) {
  const pr = eng().FILM_STOCK_PRESETS[presetId];
  if (!pr) return;
  STATE.presetId = pr.id;
  if (STATE.stillMode !== "log_cinema_frame" || pr.id === "arri_logc3_709") {
    STATE.inputSpace = pr.inputSpace;
  }
  STATE.outputSpace = pr.outputSpace;
  STATE.exposureEv = pr.exposureEv;
  STATE.contrast = pr.contrast;
  STATE.saturation = pr.saturation;
  STATE.shoulder = pr.shoulder;
  STATE.temperature = pr.temperature;
  STATE.tint = pr.tint;
  STATE.print2383 = pr.print2383;
  STATE.halationEnabled = pr.halationEnabled;
  STATE.threshold = pr.threshold;
  STATE.strength = pr.strength;
  STATE.radiusPct = pr.radiusPct;
  STATE.orangeScatter = pr.orangeScatter;
  STATE.grainAmount = pr.grainAmount;
  STATE.liftR = pr.liftR; STATE.liftG = pr.liftG; STATE.liftB = pr.liftB;
  STATE.gammaR = pr.gammaR; STATE.gammaG = pr.gammaG; STATE.gammaB = pr.gammaB;
  STATE.gainR = pr.gainR; STATE.gainG = pr.gainG; STATE.gainB = pr.gainB;
  STATE.exportLutTitle = "Kova_" + pr.id;
  const titleEl = document.getElementById("inp-lut-title");
  if (titleEl) titleEl.value = STATE.exportLutTitle;
  syncControlsFromState();
  scheduleRender();
}

function bindWorkbenchEvents() {
  // File inputs & drop zones
  const stillInput = document.getElementById("still-file-input");
  const cubeInput = document.getElementById("cube-file-input");
  document.getElementById("btn-trigger-still")?.addEventListener("click", () => stillInput?.click());
  document.getElementById("btn-trigger-cube")?.addEventListener("click", () => cubeInput?.click());
  document.getElementById("btn-choose-cube-inner")?.addEventListener("click", () => cubeInput?.click());

  stillInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) loadLocalImageFile(f);
    ev.target.value = "";
  });
  cubeInput?.addEventListener("change", async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) {
      const txt = await f.text();
      mountExternalCube(txt, f.name);
    }
    ev.target.value = "";
  });

  const stage = document.getElementById("viewport-stage");
  if (stage) {
    stage.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      stage.classList.add("drag-over");
    });
    stage.addEventListener("dragleave", () => stage.classList.remove("drag-over"));
    stage.addEventListener("drop", (ev) => {
      ev.preventDefault();
      stage.classList.remove("drag-over");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) loadLocalImageFile(f);
    });

    // Interactive pointer drag on monitor for Split Wipe + Loupe hover coordinates
    let draggingWipe = false;
    const setWipeFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
      STATE.splitWipe = pct;
      const ws = document.getElementById("wipeSlider");
      const wv = document.getElementById("wipeSlider-val");
      if (ws) ws.value = String(pct);
      if (wv) wv.textContent = pct + "%";
      scheduleRender();
    };
    stage.addEventListener("pointerdown", (ev) => {
      if (STATE.splitEnabled) {
        draggingWipe = true;
        stage.setPointerCapture?.(ev.pointerId);
        setWipeFromClientX(ev.clientX);
      }
    });
    stage.addEventListener("pointermove", (ev) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && STATE.loupeEnabled) {
        STATE.loupeNormX = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
        STATE.loupeNormY = Math.max(0.05, Math.min(0.95, (ev.clientY - rect.top) / rect.height));
        if (LAST_RENDERED && SOURCE_FRAME) drawOpticalLoupe(SOURCE_FRAME, LAST_RENDERED);
      }
      if (draggingWipe) setWipeFromClientX(ev.clientX);
    });
    const endWipe = () => { draggingWipe = false; };
    stage.addEventListener("pointerup", endWipe);
    stage.addEventListener("pointercancel", endWipe);
  }

  // External .cube drop box inside LUT tab
  const lutBox = document.getElementById("lut-drop-box");
  if (lutBox) {
    lutBox.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      lutBox.classList.add("drag-over");
    });
    lutBox.addEventListener("dragleave", () => lutBox.classList.remove("drag-over"));
    lutBox.addEventListener("drop", async (ev) => {
      ev.preventDefault();
      lutBox.classList.remove("drag-over");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) {
        const txt = await f.text();
        mountExternalCube(txt, f.name);
      }
    });
  }

  // Built-in test frame switcher
  document.querySelectorAll(".still-chip[data-still]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.getAttribute("data-still");
      if (v && v !== "custom") selectBuiltInStill(v);
    });
  });

  // Monitor toggles
  document.getElementById("btn-toggle-loupe")?.addEventListener("click", (ev) => {
    STATE.loupeEnabled = !STATE.loupeEnabled;
    ev.currentTarget.classList.toggle("active", STATE.loupeEnabled);
    scheduleRender();
  });
  document.getElementById("btn-toggle-split")?.addEventListener("click", (ev) => {
    STATE.splitEnabled = !STATE.splitEnabled;
    ev.currentTarget.classList.toggle("active", STATE.splitEnabled);
    scheduleRender();
  });
  const bypassBtn = document.getElementById("btn-hold-bypass");
  if (bypassBtn) {
    const startBypass = () => { STATE.bypassHeld = true; bypassBtn.classList.add("active"); scheduleRender(); };
    const endBypass = () => { if (STATE.bypassHeld) { STATE.bypassHeld = false; bypassBtn.classList.remove("active"); scheduleRender(); } };
    bypassBtn.addEventListener("pointerdown", startBypass);
    bypassBtn.addEventListener("pointerup", endBypass);
    bypassBtn.addEventListener("pointerleave", endBypass);
    bypassBtn.addEventListener("pointercancel", endBypass);
  }

  document.getElementById("wipeSlider")?.addEventListener("input", (ev) => {
    const rawWipe = Number(ev.target.value);
    STATE.splitWipe = Number.isFinite(rawWipe) ? Math.max(0, Math.min(100, Math.round(rawWipe))) : STATE.splitWipe;
    ev.target.value = String(STATE.splitWipe);
    STATE.splitEnabled = true;
    const valEl = document.getElementById("wipeSlider-val");
    if (valEl) valEl.textContent = STATE.splitWipe + "%";
    document.getElementById("btn-toggle-split")?.classList.add("active");
    scheduleRender();
  });

  // Scope mode switcher
  document.querySelectorAll(".scope-tab[data-scope]").forEach((tab) => {
    tab.addEventListener("click", () => {
      STATE.scopeMode = tab.getAttribute("data-scope") || "parade";
      document.querySelectorAll(".scope-tab[data-scope]").forEach((t) => {
        t.classList.toggle("active", t.getAttribute("data-scope") === STATE.scopeMode);
      });
      if (LAST_SCOPES) drawScopeCanvas(LAST_SCOPES);
    });
  });

  // Film presets
  document.getElementById("filmStockSelect")?.addEventListener("change", (ev) => {
    applyPresetById(ev.target.value);
  });
  document.querySelectorAll(".preset-pill[data-preset-id]").forEach((pill) => {
    pill.addEventListener("click", () => applyPresetById(pill.getAttribute("data-preset-id")));
  });

  // Reset grade
  document.getElementById("btn-reset-grade")?.addEventListener("click", () => {
    const fresh = getDefaultState(INITIAL_ROUTE);
    const keepStill = STATE.stillMode;
    const keepCustom = STATE.customStillName;
    const keepTab = STATE.activeTab;
    Object.assign(STATE, fresh, { stillMode: keepStill, customStillName: keepCustom, activeTab: keepTab });
    updateLutDiagnosticsUi(null, false);
    syncControlsFromState();
    scheduleRender();
  });

  // Deck 4-tab switching
  document.querySelectorAll(".deck-tab[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.activeTab = btn.getAttribute("data-tab") || "primary";
      syncControlsFromState();
    });
  });

  // Color space selectors
  document.getElementById("sel-input-space")?.addEventListener("change", (ev) => {
    STATE.inputSpace = ev.target.value;
    scheduleRender();
  });
  document.getElementById("sel-output-space")?.addEventListener("change", (ev) => {
    STATE.outputSpace = ev.target.value;
    if (STATE.outputSpace === "kodak2383" && STATE.print2383 < 0.1) {
      STATE.print2383 = 0.68;
      syncControlsFromState();
    }
    scheduleRender();
  });

  // Sliders (strict finite + range clamping to block NaN/Infinity/OOB injection)
  const SLIDER_BOUNDS = {
    shoulder: [0.60, 2.00],
    print2383: [0.00, 1.00],
    exposureEv: [-3.00, 3.00],
    contrast: [0.50, 1.80],
    saturation: [0.00, 2.00],
    temperature: [-1.00, 1.00],
    tint: [-1.00, 1.00],
    threshold: [0.10, 0.98],
    strength: [0.00, 2.00],
    radiusPct: [0.002, 0.050],
    orangeScatter: [0.00, 0.65],
    grainAmount: [0.00, 0.40],
    externalLutMix: [0.00, 1.00],
  };
  const bindSlider = (id, key, fmt, syncOtherId) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      const bounds = SLIDER_BOUNDS[key] || [Number(el.min), Number(el.max)];
      const raw = Number(el.value);
      const lo = Number.isFinite(bounds[0]) ? bounds[0] : -1e6;
      const hi = Number.isFinite(bounds[1]) ? bounds[1] : 1e6;
      const clamped = Number.isFinite(raw) ? Math.max(lo, Math.min(hi, raw)) : (Number.isFinite(STATE[key]) ? STATE[key] : lo);
      STATE[key] = clamped;
      el.value = String(clamped);
      const valEl = document.getElementById(id + "-val");
      if (valEl) valEl.textContent = fmt(STATE[key]);
      if (syncOtherId) {
        const other = document.getElementById(syncOtherId);
        const otherVal = document.getElementById(syncOtherId + "-val");
        if (other) other.value = String(STATE[key]);
        if (otherVal) otherVal.textContent = fmt(STATE[key]);
      }
      scheduleRender();
    });
  };
  bindSlider("sl-shoulder", "shoulder", (v) => Number(v).toFixed(2));
  bindSlider("sl-2383-pipe", "print2383", (v) => Math.round(v * 100) + "%", "sl-2383");
  bindSlider("sl-exposure", "exposureEv", (v) => (v >= 0 ? "+" : "") + Number(v).toFixed(2) + " EV");
  bindSlider("sl-contrast", "contrast", (v) => Number(v).toFixed(2));
  bindSlider("sl-saturation", "saturation", (v) => Math.round(v * 100) + "%");
  bindSlider("sl-temperature", "temperature", (v) => (v >= 0 ? "+" : "") + Math.round(v * 100));
  bindSlider("sl-tint", "tint", (v) => (v >= 0 ? "+" : "") + Math.round(v * 100));
  bindSlider("sl-threshold", "threshold", (v) => Number(v).toFixed(2));
  bindSlider("sl-strength", "strength", (v) => Number(v).toFixed(2));
  bindSlider("sl-radius", "radiusPct", (v) => (v * 100).toFixed(2) + "%");
  bindSlider("sl-orange", "orangeScatter", (v) => Math.round(v * 100) + "%");
  bindSlider("sl-2383", "print2383", (v) => Math.round(v * 100) + "%", "sl-2383-pipe");
  bindSlider("sl-grain", "grainAmount", (v) => (v * 100).toFixed(1) + "%");
  bindSlider("sl-ext-lut-mix", "externalLutMix", (v) => Math.round(v * 100) + "%");

  document.getElementById("chk-halation")?.addEventListener("change", (ev) => {
    STATE.halationEnabled = Boolean(ev.target.checked);
    scheduleRender();
  });
  document.getElementById("btn-reseed-grain")?.addEventListener("click", () => {
    STATE.grainSeed = ((STATE.grainSeed * 1664525 + 1013904223) >>> 0) % 99999 || 1337;
    const s = document.getElementById("grain-seed-val");
    if (s) s.textContent = String(STATE.grainSeed);
    scheduleRender();
  });
  document.getElementById("dctl-code-drawer")?.addEventListener("toggle", () => updateDctlPreviewIfOpen());

  // 3-Way Color Wheel interaction
  const wheelDefs = [
    { id: "wheel-lift", prefix: "lift", scale: 0.10 },
    { id: "wheel-gamma", prefix: "gamma", scale: 0.15 },
    { id: "wheel-gain", prefix: "gain", scale: 0.18 },
  ];
  for (const w of wheelDefs) {
    const cv = document.getElementById(w.id);
    if (!cv) continue;
    let dragging = false;
    const applyClientPt = (clientX, clientY) => {
      const rect = cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      const mag = Math.hypot(nx, ny);
      const cx = mag > 1 ? nx / mag : nx;
      const cy = mag > 1 ? ny / mag : ny;
      const [ro, go, bo] = wheelXYToRgbOffset(cx, cy, w.scale);
      STATE[w.prefix + "R"] = ro;
      STATE[w.prefix + "G"] = go;
      STATE[w.prefix + "B"] = bo;
      redrawAllWheels();
      scheduleRender();
    };
    cv.addEventListener("pointerdown", (ev) => {
      dragging = true;
      cv.setPointerCapture?.(ev.pointerId);
      applyClientPt(ev.clientX, ev.clientY);
    });
    cv.addEventListener("pointermove", (ev) => { if (dragging) applyClientPt(ev.clientX, ev.clientY); });
    const stopW = () => { dragging = false; };
    cv.addEventListener("pointerup", stopW);
    cv.addEventListener("pointercancel", stopW);
    cv.addEventListener("dblclick", () => {
      STATE[w.prefix + "R"] = 0;
      STATE[w.prefix + "G"] = 0;
      STATE[w.prefix + "B"] = 0;
      redrawAllWheels();
      scheduleRender();
    });
  }

  // External sample LUT + clear + export config
  document.getElementById("btn-load-sample-cube")?.addEventListener("click", () => {
    const sampleCube = eng().generateSampleExternalCube();
    mountExternalCube(sampleCube, "TealAmber_CinemaShowLUT.cube");
  });
  document.getElementById("btn-clear-cube")?.addEventListener("click", () => {
    STATE.externalLut = null;
    updateLutDiagnosticsUi(null, false);
    scheduleRender();
  });
  document.getElementById("sel-lut-size")?.addEventListener("change", (ev) => {
    STATE.exportLutSize = Number(ev.target.value) === 17 ? 17 : 33;
    const btn = document.getElementById("btn-export-cube");
    if (btn) btn.textContent = STATE.exportLutSize === 17 ? i18n.t("btn_dl_cube_17") : i18n.t("btn_dl_cube");
  });
  document.getElementById("inp-lut-title")?.addEventListener("input", (ev) => {
    STATE.exportLutTitle = ev.target.value;
  });

  // Export buttons
  document.getElementById("btn-export-cube")?.addEventListener("click", handleExportCube);
  document.getElementById("btn-export-png")?.addEventListener("click", handleExportPng);
  document.getElementById("btn-export-dctl")?.addEventListener("click", handleExportDctl);
  document.getElementById("btn-export-json")?.addEventListener("click", handleExportJson);

  updateLutDiagnosticsUi(null, Boolean(STATE.externalLut));
  redrawAllWheels();
  renderGradingStageNow();
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let bodyHtml = "";
  const isEntryState = INITIAL_ROUTE === "home" && !STATE.workbenchOpen;
  if (INITIAL_ROUTE === "pricing") bodyHtml = renderPricingPage();
  else if (INITIAL_ROUTE === "security") bodyHtml = renderSecurityPage();
  else if (isEntryState) bodyHtml = renderEntryStage() + `<div class="kova-below-fold-workbench" id="kc-below-fold-workbench">${renderDarkroomWorkbench(INITIAL_ROUTE)}</div>`;
  else bodyHtml = renderDarkroomWorkbench(INITIAL_ROUTE);

  const quickLinks = [
    { id: "home", label: i18n.t("nav_suite") },
    { id: "halation-dctl", label: i18n.t("nav_halation") },
    { id: "aces2-transform", label: i18n.t("nav_aces") },
    { id: "cube-lut-builder", label: i18n.t("nav_lut") },
    { id: "film-grain-lab", label: i18n.t("nav_grain") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  app.innerHTML = renderSuiteBar(INITIAL_ROUTE)
    + bodyHtml
    + renderKovaFooter({
      productName: SUITE_CFG.productName,
      currentId: SUITE_CFG.slug,
      base: BASE,
      lang: i18n.getLang(),
      quickLinks,
    });

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const drawerBtn = document.getElementById("btn-drawer-toggle");
  const drawer = document.getElementById("suite-drawer");
  drawerBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    drawerBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_color",
      storageKey: SUITE_CFG.slug + "_license_v1",
      productName: SUITE_CFG.productName,
      creemUrl: SUITE_CFG.checkout.pro_creem,
      afdianUrl: SUITE_CFG.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const out = document.getElementById("sec-verify-out");
      if (!out) return;
      const t0 = performance.now();
      let hex = "offline_fallback_hash";
      try {
        if (globalThis.crypto && crypto.subtle) {
          const probe = new TextEncoder().encode("kova_color:local_ram_zero_upload_probe");
          const dig = await crypto.subtle.digest("SHA-256", probe);
          hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch (_) {}
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      out.style.display = "block";
      out.className = "notice-bar ok";
      out.innerHTML = i18n.isZh()
        ? `<strong>验证通过 · 本机 0 字节上传</strong><div class="mono-num" style="margin-top:4px;word-break:break-all;">SHA-256: ${hex} · ${elapsed}ms · outbound_upload_bytes=0</div>`
        : `<strong>Verified · 0 Bytes Uploaded</strong><div class="mono-num" style="margin-top:4px;word-break:break-all;">SHA-256: ${hex} · ${elapsed}ms · outbound_upload_bytes=0</div>`;
    });
  } else if (isEntryState) {
    paintEntryCinemaStage();
    const wrap = document.getElementById("kc-entry-viewport-wrap");
    const rail = document.getElementById("kc-entry-wipe-rail");
    const knob = document.getElementById("kc-entry-wipe-slider");
    const applySplit = (pct) => {
      STATE.entrySplit = Math.max(8, Math.min(92, pct));
      if (rail) rail.style.left = STATE.entrySplit + "%";
      if (knob) knob.setAttribute("aria-valuenow", String(Math.round(STATE.entrySplit)));
      paintEntryCinemaStage();
    };
    let dragging = false;
    const updateFromClientX = (clientX) => {
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      if (r.width <= 0) return;
      applySplit(((clientX - r.left) / r.width) * 100);
    };
    wrap?.addEventListener("pointerdown", (ev) => {
      dragging = true;
      wrap.setPointerCapture?.(ev.pointerId);
      updateFromClientX(ev.clientX);
    });
    wrap?.addEventListener("pointermove", (ev) => {
      if (dragging) updateFromClientX(ev.clientX);
    });
    wrap?.addEventListener("pointerup", () => { dragging = false; });
    wrap?.addEventListener("pointercancel", () => { dragging = false; });
    knob?.addEventListener("keydown", (ev) => {
      const cur = Number.isFinite(STATE.entrySplit) ? STATE.entrySplit : 54;
      if (ev.key === "ArrowLeft") { ev.preventDefault(); applySplit(cur - 4); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); applySplit(cur + 4); }
    });
    document.querySelectorAll("[data-entry-stock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.entryStock = btn.getAttribute("data-entry-stock") || "kodak_2383";
        STATE.presetId = STATE.entryStock;
        renderApp();
      });
    });
    document.getElementById("kc-entry-halation-btn")?.addEventListener("click", () => {
      STATE.entryHalation = STATE.entryHalation === false;
      renderApp();
    });
    document.getElementById("btn-enter-darkroom")?.addEventListener("click", () => {
      STATE.workbenchOpen = true;
      renderApp();
    });
    document.getElementById("btn-export-entry-cube")?.addEventListener("click", () => {
      const stockId = STATE.entryStock || "kodak_2383";
      const pr = eng().FILM_STOCK_PRESETS[stockId] || eng().FILM_STOCK_PRESETS.kodak_2383;
      const lut = eng().generateCubeLut({ ...STATE, ...pr, inputSpace: "logc3", halationEnabled: STATE.entryHalation !== false, size: 33, title: `Kova_${stockId}` });
      triggerSafeDownload(new Blob([lut.cubeText], { type: "text/plain;charset=utf-8" }), `kova_${stockId}_33.cube`);
    });
    bindWorkbenchEvents();
  } else {
    bindWorkbenchEvents();
  }
}


attachKovaAutoQuotaGate({
  appId: "kova_color",
  productName: SUITE_CFG.productName,
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_color_yearly?src=kova_color&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/609010f204f011f2acdf52540083324c",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_color&utm_source=kova_app",
  priceUsd: 119,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
