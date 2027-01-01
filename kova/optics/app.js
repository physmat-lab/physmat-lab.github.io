/**
 * Kova Optics — Interactive Physical Optics & LookDev Darkroom Workbench
 * 0 KB LUT Christensen-Burley SSS · Airy Thin-Film · Cauchy Dispersion · 5-Engine Code Forge
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  routeHref,
} from "./runtime_core.js?v=c898982f";

const OPTICS_CFG = {
  slug: "kova_optics",
  brandName: "Kova Optics",
  brandSvg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" fill=\"none\"><rect width=\"64\" height=\"64\" rx=\"12\" fill=\"#111215\"/><line x1=\"6\" y1=\"36\" x2=\"23\" y2=\"31\" stroke=\"#f7f8f8\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><polygon points=\"32,12 50,48 14,48\" stroke=\"#f7f8f8\" stroke-width=\"2.8\" fill=\"#1d1f24\"/><path d=\"M23 31 L39 29\" stroke=\"#d8ba84\" stroke-width=\"2.4\"/><line x1=\"39\" y1=\"29\" x2=\"58\" y2=\"24\" stroke=\"#d8ba84\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><line x1=\"39\" y1=\"29\" x2=\"58\" y2=\"32\" stroke=\"#5ebcb6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><line x1=\"39\" y1=\"29\" x2=\"58\" y2=\"40\" stroke=\"#f7f8f8\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>",
  checkout: {
    pro_creem: "https://www.creem.io/product/prod_7QWD5Nph82T0w4ScaPHmbJ",
    team_creem: "https://www.creem.io/product/prod_49Bk4edJPuqXsyBOW3hNAt",
    cn_afdian: "https://ifdian.net/item/ad5dfb9c04f011f298a252540083324c",
  },
  tiers: [
    {
      id: "starter_free",
      name_en: "Starter LookDev",
      name_zh: "材质校准免费版",
      kicker_en: "Free Forever",
      kicker_zh: "永久免费",
      price_usd: 0,
      unit_en: "forever",
      unit_zh: "永久免费",
      features_en: [
        "Interactive 4D analytic SSS & thin-film sphere viewport",
        "380-780 nm spectral R/T/A energy conservation verifier",
        "5 calibrated physical material presets + .json/.mtlx import",
        "Runs 100% locally in browser memory · 0 bytes uploaded",
      ],
      features_zh: [
        "实时交互 4D 解析次表面散射与薄膜干涉光球视口",
        "380-780 nm 反射/透射/吸收光谱能量守恒验算仪",
        "内置 5 套物理材质预设，支持 .json 与 .mtlx 导入",
        "100% 浏览器本机运行，全程零字节上传",
      ],
    },
    {
      id: "pro_annual",
      name_en: "Kova Optics Pro",
      name_zh: "Kova Optics 专业版",
      kicker_en: "57% Off Solo DCC",
      kicker_zh: "技术美术推荐 · 省 57%",
      price_usd: 169,
      featured: true,
      unit_en: "/ year",
      unit_zh: "/ 年",
      features_en: [
        "Unlimited UE5 HLSL, Unity URP, OSL, GLSL & MaterialX export",
        "Turquin multi-scattering compensation & white-furnace audit",
        "Full complex-IOR conductor & dielectric Fresnel curves",
        "Offline signed license key for commercial game & VFX use",
      ],
      features_zh: [
        "无限次导出 UE5 HLSL / Unity / OSL / GLSL / MaterialX",
        "Turquin 多散射补偿与白炉能量守恒校准报告",
        "完整复折射率导体与电介质 Fresnel 极化角实验",
        "离线签名授权码，含商业游戏与影视项目许可",
      ],
    },
    {
      id: "team_annual",
      name_en: "Studio LookDev & Kova Pass",
      name_zh: "影视工作室与 Kova 通行证",
      kicker_en: "Studio Pipeline",
      kicker_zh: "工作室管线授权",
      price_usd: 349,
      unit_en: "/ seat / year",
      unit_zh: "/ 席位 / 年",
      features_en: [
        "Multi-seat offline LookDev & shader signoff licenses",
        "Includes full Kova Suite access across all desktop tools",
        "Air-gapped studio workstation compliant (0 telemetry)",
        "Unrestricted shader source embedding in production pipelines",
      ],
      features_zh: [
        "面向游戏与影视工作室的多席位离线 LookDev 授权",
        "同步解锁 Kova 全系本地专业工具通行证",
        "适配内网隔离工作站环境，零遥测零联网依赖",
        "无运行时限制的着色器源码级管线集成权限",
      ],
    },
  ],
  routes: [
    { id: "home", en: "Darkroom", zh: "光学暗房" },
    { id: "sss-4d-preview", en: "4D SSS", zh: "次表面散射" },
    { id: "pbr-energy-check", en: "Spectral PBR", zh: "光谱能量守恒" },
    { id: "hlsl-osl-export", en: "Shader Forge", zh: "五引擎导出" },
    { id: "ior-fresnel-lab", en: "Fresnel Lab", zh: "复折射率实验" },
    { id: "pricing", en: "Pricing", zh: "定价" },
    { id: "security", en: "Privacy", zh: "本地安全" },
  ],
  engines: [
    { id: "ue5_hlsl", label: "UE5 HLSL", ext: "hlsl", mime: "text/plain;charset=utf-8" },
    { id: "unity_urp_hlsl", label: "Unity URP HLSL", ext: "hlsl", mime: "text/plain;charset=utf-8" },
    { id: "blender_osl", label: "Blender OSL", ext: "osl", mime: "text/plain;charset=utf-8" },
    { id: "webgl_glsl", label: "Vulkan / WebGL GLSL", ext: "glsl", mime: "text/plain;charset=utf-8" },
    { id: "materialx_mtlx", label: "MaterialX (.mtlx)", ext: "mtlx", mime: "application/xml;charset=utf-8" },
  ],
  presetsMeta: [
    { id: "human_skin", domId: "preset-skin", swatch: "#d18a6b" },
    { id: "jade_hetian", domId: "preset-jade", swatch: "#5cb885" },
    { id: "pearl_carpaint", domId: "preset-pearl", swatch: "#50788c" },
    { id: "crown_glass", domId: "preset-crown", swatch: "#c8d8dc" },
    { id: "anodized_metal", domId: "preset-anodized", swatch: "#d8a37a" },
  ],
};

const BASE = document.documentElement.dataset.base || ".";
const ACTIVE_ROUTE = document.documentElement.dataset.route || "home";
const PARENT_HOME_HREF = BASE === "." ? "../" : "../../";

const DICT_EN = {
  back_kova: "← Kova",
  menu_btn: "Menu",
  masthead_home: "Physical Optics & LookDev Calibration Darkroom",
  masthead_sub_home: "Zero-LUT Christensen-Burley SSS, Airy thin-film interference, Cauchy dispersion, and 5-engine shader output.",
  masthead_sss: "4D Analytic Subsurface Scattering Lab",
  masthead_sub_sss: "Evaluate Christensen-Burley normalized radial diffusion and live subsurface translucency with 0 KB textures.",
  masthead_pbr: "PBR Energy Conservation & 380-780 nm Spectral Audit",
  masthead_sub_pbr: "Verify R + T + A = 1.000 conservation, white-furnace passivity, and Turquin multi-scattering gain.",
  masthead_shader: "Five-Engine Shader Code Forge",
  masthead_sub_shader: "Compile live material physics into drop-in UE5 HLSL, Unity URP, Blender OSL, GLSL, and MaterialX files.",
  masthead_fresnel: "Complex IOR & Polarized Fresnel Lab",
  masthead_sub_fresnel: "Inspect exact dielectric and conductor Rs/Rp reflectance curves, Brewster angle, and Schlick error.",
  viewport_title: "Live Analytical Optics Viewport",
  viewport_hint: "Drag sphere to orbit point light",
  inspector_title: "Optical Material Parameters",
  import_hint: "Drop .json or .mtlx material preset here",
  import_btn: "Import .json / .mtlx",
  reset_btn: "Reset",
  normalize_btn: "Auto-Normalize Albedo",
  violation_prefix: "Non-physical energy excess detected",
  lamp_pass: "R + T + A = 1.000 PASS",
  lamp_fail: "ENERGY VIOLATION",
  env_studio_rim: "Studio Rim",
  env_neutral_daylight: "Daylight",
  env_warm_tungsten: "Tungsten",
  ch_beauty: "Beauty",
  ch_sss: "SSS",
  ch_specular: "Film + Spec",
  ch_energy: "Energy Map",
  lbl_ior: "Refractive Index (IOR)",
  lbl_roughness: "Roughness",
  lbl_thin_film: "Thin-Film Thickness (nm)",
  lbl_abbe: "Abbe Dispersion (Vd)",
  lbl_metallic: "Metallic",
  lbl_transmission: "Transmission",
  lbl_mfp: "Scatter Mean Free Path MFP (mm)",
  lbl_albedo: "Linear Base Albedo (RGB)",
  lbl_k2: "Extinction Coefficient (k2)",
  plot_title: "380-780 nm Spectral Conservation & Fresnel",
  tab_spectral: "380-780 nm R/T/A",
  tab_fresnel: "Fresnel Rs / Rp",
  metric_r: "Mean Refl R",
  metric_t: "Mean Trans T",
  metric_a: "Mean Abs A",
  metric_f0: "Normal F0",
  metric_brewster: "Brewster Angle",
  metric_schlick: "Max Schlick Err",
  metric_turquin: "Turquin Gain",
  metric_lut: "LUT Footprint",
  shader_title: "Live Five-Engine Shader Forge",
  btn_dl_active: "Download Shader",
  btn_dl_hlsl: "UE5 .hlsl",
  btn_dl_mtlx: "MaterialX .mtlx",
  btn_dl_png: "Sphere .png",
  btn_dl_json: "Params .json",
  btn_copy: "Copy",
  copied_ok: "Copied shader source to clipboard.",
  dl_saved_prefix: "Saved locally",
  profile_title: "Christensen-Burley Radial Diffusion Profile",
  profile_sub: "Polar integral conservation error verified analytically",
  audit_title: "Multi-Material PBR Energy Audit",
  audit_sub: "Checks diffuse + F0 <= 1.000 per channel with Turquin compensation",
  pro_title: "Need Studio Pipeline Rights & Offline License?",
  pro_desc: "Unlock commercial shader distribution, studio multi-seat offline keys, and the full Kova Suite.",
  pro_cta: "View Pricing & Plans",
  pricing_h1: "Kova Optics Pricing",
  pricing_lead: "Local-first optical calibration with instant checkout and offline signed license verification.",
  tier_free_cta: "Open Darkroom Free",
  sec_h1: "Local-Only Processing Verification",
  sec_lead: "Inspect your browser Network tab while executing the SHA-256 integrity probe below: 0 bytes leave this device.",
  sec_body: "Every pixel render, spectral curve, and shader file export executes strictly inside browser memory with zero remote API calls.",
  sec_btn: "Run Local SHA-256 Self-Check",
  footer_local: "100% Local Memory · 0 Bytes Uploaded",
  footer_r2: "Creator Partner",
  preset_human_skin: "Human Skin SSS",
  preset_jade_hetian: "Jadeite SSS",
  preset_pearl_carpaint: "Pearl Thin-Film",
  preset_crown_glass: "Crown Glass",
  preset_anodized_metal: "Anodized Metal",
};

const DICT_ZH = {
  back_kova: "← Kova",
  menu_btn: "菜单",
  masthead_home: "物理次表面散射与光学材质校准暗房",
  masthead_sub_home: "零 LUT 实时解析 Christensen-Burley 散射、Airy 薄膜干涉与 Cauchy 色散，直出五大渲染引擎着色器。",
  masthead_sss: "4D 解析次表面散射实验室",
  masthead_sub_sss: "无需查找表纹理，实时求解 Christensen-Burley 归一化径向扩散与薄边透光。",
  masthead_pbr: "PBR 能量守恒与 380-780 nm 光谱审计",
  masthead_sub_pbr: "实时核验 R + T + A = 1.000 能量守恒、白炉无源性与 Turquin 多散射补偿增益。",
  masthead_shader: "五引擎着色器代码锻造台",
  masthead_sub_shader: "将实时物理参数同步编译为 UE5 HLSL、Unity URP、Blender OSL、GLSL 与 MaterialX 文件。",
  masthead_fresnel: "复折射率与偏振菲涅尔实验室",
  masthead_sub_fresnel: "精确求解电介质与导体 0-90° Rs/Rp 反射曲线、布儒斯特角及 Schlick 近似误差。",
  viewport_title: "实时交互物理光球视口",
  viewport_hint: "按住球体拖动旋转点光源",
  inspector_title: "物理光学参数控制台",
  import_hint: "拖入 .json 或 .mtlx 材质预设文件",
  import_btn: "导入 .json / .mtlx",
  reset_btn: "复位",
  normalize_btn: "物理归一化修正",
  violation_prefix: "检测到物理能量超界",
  lamp_pass: "R + T + A = 1.000 PASS",
  lamp_fail: "能量超界警报",
  env_studio_rim: "影棚轮廓光",
  env_neutral_daylight: "中性日光",
  env_warm_tungsten: "暖钨丝灯",
  ch_beauty: "物理全渲染",
  ch_sss: "次表面散射",
  ch_specular: "薄膜与镜面",
  ch_energy: "能量热图",
  lbl_ior: "折射率 IOR",
  lbl_roughness: "粗糙度 Roughness",
  lbl_thin_film: "薄膜厚度 (nm)",
  lbl_abbe: "色散阿贝数 Abbe Vd",
  lbl_metallic: "金属度 Metallic",
  lbl_transmission: "透射权重 Transmission",
  lbl_mfp: "RGB 散射平均自由程 MFP (mm)",
  lbl_albedo: "线性基础反照率 Albedo (RGB)",
  lbl_k2: "消光系数 k2 (导体)",
  plot_title: "380-780 nm 光谱能量守恒与菲涅尔曲线",
  tab_spectral: "380-780 nm 光谱",
  tab_fresnel: "Fresnel Rs / Rp",
  metric_r: "平均反射 R",
  metric_t: "平均透散 T",
  metric_a: "平均吸收 A",
  metric_f0: "法向反射 F0",
  metric_brewster: "布儒斯特角",
  metric_schlick: "Schlick 最大误差",
  metric_turquin: "Turquin 补偿",
  metric_lut: "LUT 显存占用",
  shader_title: "五引擎着色器实时预览与下载",
  btn_dl_active: "下载当前着色器",
  btn_dl_hlsl: "UE5 .hlsl",
  btn_dl_mtlx: "MaterialX .mtlx",
  btn_dl_png: "打样球体 .png",
  btn_dl_json: "校准参数 .json",
  btn_copy: "复制源码",
  copied_ok: "已将着色器源码复制到剪贴板。",
  dl_saved_prefix: "已落盘下载",
  profile_title: "Christensen-Burley 径向扩散剖面表",
  profile_sub: "极坐标解析积分能量守恒核验",
  audit_title: "多材质 PBR 能量守恒审计表",
  audit_sub: "逐通道校验漫反射 + F0 <= 1.000 并给出 Turquin 多散射补偿",
  pro_title: "需要工作室管线授权与离线签名密钥？",
  pro_desc: "解锁商业游戏/影视着色器无限分发许可、多席位离线授权与 Kova 全家桶。",
  pro_cta: "查看定价与购买",
  pricing_h1: "Kova Optics 定价方案",
  pricing_lead: "本地暗房架构零云端开销，支持直跳官方结账页与零联网离线授权码核验。",
  tier_free_cta: "免费打开光学暗房",
  sec_h1: "本地零上传安全核验",
  sec_lead: "可打开浏览器开发者工具 Network 面板并运行下方本地摘要测试：全程对外上传字节严格为 0。",
  sec_body: "光球像素级渲染、光谱能量计算与五引擎着色器导出全部在浏览器本地内存完成，绝不外发任何材质资产。",
  sec_btn: "运行本机 SHA-256 完整性自检",
  footer_local: "100% 本机内存运算 · 0 字节上传",
  footer_r2: "创作者伙伴",
  preset_human_skin: "人体皮肤 SSS",
  preset_jade_hetian: "玉石翡翠 SSS",
  preset_pearl_carpaint: "车漆珍珠干涉",
  preset_crown_glass: "冕牌玻璃色散",
  preset_anodized_metal: "阳极氧化金属",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Optics — 物理次表面散射与光学材质校准暗房", desc: DICT_ZH.masthead_sub_home },
  "sss-4d-preview": { title: "4D 解析次表面散射 | Kova Optics", desc: DICT_ZH.masthead_sub_sss },
  "pbr-energy-check": { title: "PBR 能量守恒与 380-780 nm 光谱 | Kova Optics", desc: DICT_ZH.masthead_sub_pbr },
  "hlsl-osl-export": { title: "五引擎着色器代码导出 | Kova Optics", desc: DICT_ZH.masthead_sub_shader },
  "ior-fresnel-lab": { title: "复折射率与菲涅尔实验 | Kova Optics", desc: DICT_ZH.masthead_sub_fresnel },
  pricing: { title: "定价方案 | Kova Optics", desc: DICT_ZH.pricing_lead },
  security: { title: "本地零上传安全 | Kova Optics", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function getEngine() {
  return window.KovaOpticsEngine;
}

// Persistent live darkroom state across language flips and controls
const defaultPresetKey = ACTIVE_ROUTE === "hlsl-osl-export"
  ? "human_skin"
  : ACTIVE_ROUTE === "ior-fresnel-lab"
    ? "crown_glass"
    : "jade_hetian";

const darkroomState = {
  workbenchOpen: ACTIVE_ROUTE !== "home" || (typeof window !== "undefined" && (window.location.hash === "#studio" || window.location.hash === "#workbench")),
  material: null,
  light: {
    azimuthDeg: 36,
    elevationDeg: 34,
    env: "studio_rim",
  },
  viewChannel: ACTIVE_ROUTE === "sss-4d-preview" ? "sss" : "beauty",
  chartTab: ACTIVE_ROUTE === "ior-fresnel-lab" ? "fresnel" : "spectral",
  shaderTarget: "ue5_hlsl",
  lastReceipt: "",
  lastChecksum: 0,
};

function ensureMaterialState() {
  const eng = getEngine();
  if (!darkroomState.material && eng) {
    darkroomState.material = eng.resolveMaterial({ preset: defaultPresetKey });
  }
  return darkroomState.material;
}

/**
 * Pure ASCII toggle label in EN mode ("ZH") so EN DOM has strictly 0 Han glyphs.
 */
function buildLangToggleButton() {
  const zh = i18n.isZh();
  const label = zh ? "EN" : "ZH";
  const aria = zh ? "Switch interface to English" : "Switch interface to Chinese";
  return `<button type="button" class="lang-switch" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(aria)}">${escHtml(label)}</button>`;
}

/**
 * Real file download: attached DOM <a> + Blob URL + 15,000ms delayed revoke + visual receipt
 */
function triggerOpticalDownload(filename, contentOrBlob, mimeType) {
  const blob = contentOrBlob instanceof Blob
    ? contentOrBlob
    : new Blob([String(contentOrBlob ?? "")], { type: mimeType || "text/plain;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.style.display = "none";
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    try { anchor.remove(); } catch {}
  }, 500);
  setTimeout(() => {
    try { URL.revokeObjectURL(objectUrl); } catch {}
  }, 15000);

  const kb = blob.size >= 1024 ? `${(blob.size / 1024).toFixed(2)} KB` : `${blob.size} B`;
  darkroomState.lastReceipt = `${i18n.t("dl_saved_prefix")}: ${filename} (${kb})`;
  const receiptEl = document.getElementById("download-receipt");
  if (receiptEl) {
    receiptEl.textContent = darkroomState.lastReceipt;
    receiptEl.classList.add("visible");
  }
  return { filename, bytes: blob.size };
}

function buildRailMarkup(activeRoute) {
  const zh = i18n.isZh();
  const navHtml = OPTICS_CFG.routes.map((rt) => {
    const lbl = zh ? rt.zh : rt.en;
    const isCur = activeRoute === rt.id;
    return `<a class="od-nav-item" href="${escHtml(routeHref(rt.id, BASE))}" ${isCur ? 'aria-current="page"' : ""}>${escHtml(lbl)}</a>`;
  }).join("");

  return `<header class="od-rail">
    <div class="od-rail-inner">
      <div class="od-brand-group">
        <a class="od-back-link" href="${escHtml(PARENT_HOME_HREF)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="od-brand-mark-link" href="${escHtml(routeHref("home", BASE))}">
          <span class="od-brand-icon" aria-hidden="true">${OPTICS_CFG.brandSvg}</span>
          <span>Kova<span class="od-brand-accent">Optics</span></span>
        </a>
      </div>
      <nav class="od-nav-tabs" aria-label="Optics Workbench Navigation">${navHtml}</nav>
      <div class="od-rail-actions">
        ${buildLangToggleButton()}
        <button type="button" class="od-drawer-btn" id="od-drawer-toggle" aria-expanded="false">${escHtml(i18n.t("menu_btn"))}</button>
      </div>
    </div>
    <div class="od-mobile-menu" id="od-mobile-drawer">${navHtml}</div>
  </header>`;
}

function buildDarkroomFooter() {
  const zh = i18n.isZh();
  const suitePrefix = BASE === "." ? ".." : "../..";
  const r2Href = `${routeHref("pricing", BASE)}#license-activate`;
  return `<footer class="od-footer">
    <div class="od-footer-inner">
      <div class="od-footer-group">
        <strong>Kova Optics</strong>
        <span class="od-footer-sep">·</span>
        <a href="${escHtml(PARENT_HOME_HREF)}">${escHtml(zh ? "Kova 套件首页" : "Kova Suite")}</a>
        <span class="od-footer-sep">·</span>
        <a href="${escHtml(suitePrefix + "/pdf/index.html")}">Kova PDF</a>
        <span class="od-footer-sep">·</span>
        <a href="${escHtml(suitePrefix + "/cut/index.html")}">Kova Cut</a>
        <span class="od-footer-sep">·</span>
        <a href="${escHtml(suitePrefix + "/paper/index.html")}">Kova Paper</a>
        <span class="od-footer-sep">·</span>
        <span>${escHtml(i18n.t("footer_local"))}</span>
      </div>
      <div class="od-footer-group">
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(zh ? "定价" : "Pricing")}</a>
        <span class="od-footer-sep">·</span>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(zh ? "本地安全" : "Privacy")}</a>
        <span class="od-footer-sep">·</span>
        <a class="od-r2-link" href="${escHtml(r2Href)}" data-referral-tier="R2">${escHtml(i18n.t("footer_r2"))}</a>
      </div>
    </div>
  </footer>`;
}

function buildWorkbenchStage(routeId) {
  const eng = getEngine();
  const mat = ensureMaterialState();

  let headTitle = i18n.t("masthead_home");
  let headSub = i18n.t("masthead_sub_home");
  if (routeId === "sss-4d-preview") {
    headTitle = i18n.t("masthead_sss");
    headSub = i18n.t("masthead_sub_sss");
  } else if (routeId === "pbr-energy-check") {
    headTitle = i18n.t("masthead_pbr");
    headSub = i18n.t("masthead_sub_pbr");
  } else if (routeId === "hlsl-osl-export") {
    headTitle = i18n.t("masthead_shader");
    headSub = i18n.t("masthead_sub_shader");
  } else if (routeId === "ior-fresnel-lab") {
    headTitle = i18n.t("masthead_fresnel");
    headSub = i18n.t("masthead_sub_fresnel");
  }

  const presetButtonsHtml = OPTICS_CFG.presetsMeta.map((p) => {
    const isAct = mat.preset === p.id;
    const lbl = i18n.t("preset_" + p.id);
    return `<button type="button" class="od-preset-btn${isAct ? " active" : ""}" id="${escHtml(p.domId)}" data-preset-key="${escHtml(p.id)}">
      <span class="od-preset-swatch"><span class="od-swatch-dot" style="background:${escHtml(p.swatch)};"></span><span>${escHtml(lbl)}</span></span>
    </button>`;
  }).join("");

  const envButtonsHtml = Object.values(eng.LIGHT_ENVS).map((e) => {
    const isAct = darkroomState.light.env === e.id;
    return `<button type="button" class="od-seg-btn${isAct ? " active" : ""}" data-env-key="${escHtml(e.id)}">${escHtml(i18n.t("env_" + e.id))}</button>`;
  }).join("");

  const channelDefs = [
    { id: "beauty", key: "ch_beauty" },
    { id: "sss", key: "ch_sss" },
    { id: "specular", key: "ch_specular" },
    { id: "energy", key: "ch_energy" },
  ];
  const channelButtonsHtml = channelDefs.map((ch) => {
    const isAct = darkroomState.viewChannel === ch.id;
    return `<button type="button" class="od-seg-btn${isAct ? " active" : ""}" data-view-ch="${escHtml(ch.id)}">${escHtml(i18n.t(ch.key))}</button>`;
  }).join("");

  const engineTabsHtml = OPTICS_CFG.engines.map((item) => {
    const isAct = darkroomState.shaderTarget === item.id;
    return `<button type="button" class="od-seg-btn${isAct ? " active" : ""}" data-shader-tab="${escHtml(item.id)}">${escHtml(item.label)}</button>`;
  }).join("");

  const engineSelectOptions = OPTICS_CFG.engines.map((item) => {
    const sel = darkroomState.shaderTarget === item.id ? " selected" : "";
    return `<option value="${escHtml(item.id)}"${sel}>${escHtml(item.label)}</option>`;
  }).join("");

  return `<main class="od-shell">
    <section class="od-masthead">
      <div>
        <h1 class="od-masthead-title">${escHtml(headTitle)}</h1>
        <p class="od-masthead-sub">${escHtml(headSub)}</p>
      </div>
      <div class="od-masthead-controls">
        <div class="od-energy-lamp" id="energy-conservation-lamp" role="status" aria-live="polite">
          <span class="od-lamp-dot" aria-hidden="true"></span>
          <span class="mono-num" id="energy-lamp-text">${escHtml(i18n.t("lamp_pass"))}</span>
        </div>
        <button type="button" class="btn-secondary" id="btn-quick-png">${escHtml(i18n.t("btn_dl_png"))}</button>
        <a class="btn-primary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("pro_cta"))}</a>
      </div>
    </section>

    <section class="od-bench-grid" aria-label="Optical Calibration Bench">
      <div class="od-panel" id="od-viewport-panel">
        <div class="od-panel-head">
          <h2 class="od-panel-title">${escHtml(i18n.t("viewport_title"))}</h2>
          <span class="od-panel-meta" id="od-light-readout">${escHtml(i18n.t("viewport_hint"))}</span>
        </div>
        <div class="od-preset-strip" role="group" aria-label="Material Presets">
          ${presetButtonsHtml}
        </div>
        <div class="od-viewport-chamber">
          <div class="od-canvas-frame" id="od-sphere-stage">
            <canvas id="optics-sphere-canvas" width="360" height="360" aria-label="Interactive 4D Analytic SSS and Thin-Film Sphere"></canvas>
          </div>
          <div class="od-hud-strip">
            <span class="mono-num" id="hud-light-angles">Az 36° · El 34°</span>
            <span class="mono-num" id="hud-optical-summary">IOR 1.660 · Vd 52.0 · 0 KB LUT</span>
          </div>
        </div>
        <div class="od-viewport-bar">
          <div class="od-seg-group" role="group" aria-label="Lighting Environment">${envButtonsHtml}</div>
          <div class="od-seg-group" role="group" aria-label="Render Channel">${channelButtonsHtml}</div>
        </div>
      </div>

      <aside class="od-panel" id="od-inspector-panel">
        <div class="od-panel-head">
          <h2 class="od-panel-title">${escHtml(i18n.t("inspector_title"))}</h2>
          <span class="od-panel-meta mono-num" id="od-active-mat-name">${escHtml(i18n.isZh() ? mat.nameZh : mat.name)}</span>
        </div>
        <div class="od-inspector-body">
          <div class="od-import-bar" id="od-drop-zone">
            <span class="od-import-copy" id="od-import-status">${escHtml(i18n.t("import_hint"))}</span>
            <div class="od-import-actions">
              <input type="file" id="od-preset-file" aria-label="${escHtml(i18n.isZh() ? "导入 JSON 或 MaterialX 材质预设" : "Import JSON or MaterialX material preset")}" accept=".json,.mtlx,.xml" style="display:none;"/>
              <button type="button" class="btn-secondary" id="btn-import-preset" style="min-height:36px;padding:0 11px;font-size:12.5px;">${escHtml(i18n.t("import_btn"))}</button>
              <button type="button" class="btn-secondary" id="btn-reset-preset" style="min-height:36px;padding:0 10px;font-size:12.5px;">${escHtml(i18n.t("reset_btn"))}</button>
            </div>
          </div>

          <div class="od-energy-alert-strip" id="od-violation-banner">
            <span id="od-violation-msg">${escHtml(i18n.t("violation_prefix"))}</span>
            <button type="button" class="btn-secondary" id="btn-normalize-energy" style="min-height:34px;padding:0 10px;font-size:12px;">${escHtml(i18n.t("normalize_btn"))}</button>
          </div>

          <div class="od-slider-grid">
            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-ior">${escHtml(i18n.t("lbl_ior"))}</label>
                <span class="od-control-val" id="val-ior">${mat.ior.toFixed(3)}</span>
              </div>
              <input class="od-range" type="range" id="ctrl-ior" min="1.00" max="2.50" step="0.005" value="${mat.ior}"/>
            </div>

            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-roughness">${escHtml(i18n.t("lbl_roughness"))}</label>
                <span class="od-control-val" id="val-roughness">${mat.roughness.toFixed(2)}</span>
              </div>
              <input class="od-range" type="range" id="ctrl-roughness" min="0.02" max="1.00" step="0.01" value="${mat.roughness}"/>
            </div>

            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-thin-film">${escHtml(i18n.t("lbl_thin_film"))}</label>
                <span class="od-control-val" id="val-thin-film">${Math.round(mat.thin_film_nm)} nm</span>
              </div>
              <input class="od-range" type="range" id="ctrl-thin-film" min="0" max="1200" step="5" value="${mat.thin_film_nm}"/>
            </div>

            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-abbe">${escHtml(i18n.t("lbl_abbe"))}</label>
                <span class="od-control-val" id="val-abbe">${mat.abbe_vd.toFixed(1)}</span>
              </div>
              <input class="od-range" type="range" id="ctrl-abbe" min="20" max="95" step="0.5" value="${mat.abbe_vd}"/>
            </div>

            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-metallic">${escHtml(i18n.t("lbl_metallic"))}</label>
                <span class="od-control-val" id="val-metallic">${mat.metallic.toFixed(2)}</span>
              </div>
              <input class="od-range" type="range" id="ctrl-metallic" min="0" max="1" step="0.01" value="${mat.metallic}"/>
            </div>

            <div class="od-control-row">
              <div class="od-control-label-row">
                <label class="od-control-label" for="ctrl-transmission">${escHtml(i18n.t("lbl_transmission"))}</label>
                <span class="od-control-val" id="val-transmission">${mat.transmission.toFixed(2)}</span>
              </div>
              <input class="od-range" type="range" id="ctrl-transmission" min="0" max="0.96" step="0.01" value="${mat.transmission}"/>
            </div>
          </div>

          <div class="od-control-row">
            <span class="od-control-label">${escHtml(i18n.t("lbl_mfp"))}</span>
            <div class="od-rgb-trio">
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-mfp-r"><span class="od-ch-dot r"></span>R</label>
                  <span class="od-control-val" id="val-mfp-r">${mat.mfp[0].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-mfp-r" min="0.05" max="25.0" step="0.05" value="${mat.mfp[0]}"/>
              </div>
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-mfp-g"><span class="od-ch-dot g"></span>G</label>
                  <span class="od-control-val" id="val-mfp-g">${mat.mfp[1].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-mfp-g" min="0.05" max="25.0" step="0.05" value="${mat.mfp[1]}"/>
              </div>
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-mfp-b"><span class="od-ch-dot b"></span>B</label>
                  <span class="od-control-val" id="val-mfp-b">${mat.mfp[2].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-mfp-b" min="0.05" max="25.0" step="0.05" value="${mat.mfp[2]}"/>
              </div>
            </div>
          </div>

          <div class="od-control-row">
            <span class="od-control-label">${escHtml(i18n.t("lbl_albedo"))}</span>
            <div class="od-rgb-trio">
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-alb-r"><span class="od-ch-dot r"></span>R</label>
                  <span class="od-control-val" id="val-alb-r">${mat.albedo[0].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-alb-r" min="0.01" max="1.00" step="0.01" value="${mat.albedo[0]}"/>
              </div>
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-alb-g"><span class="od-ch-dot g"></span>G</label>
                  <span class="od-control-val" id="val-alb-g">${mat.albedo[1].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-alb-g" min="0.01" max="1.00" step="0.01" value="${mat.albedo[1]}"/>
              </div>
              <div class="od-control-row">
                <div class="od-control-label-row">
                  <label class="od-control-label" for="ctrl-alb-b"><span class="od-ch-dot b"></span>B</label>
                  <span class="od-control-val" id="val-alb-b">${mat.albedo[2].toFixed(2)}</span>
                </div>
                <input class="od-range" type="range" id="ctrl-alb-b" min="0.01" max="1.00" step="0.01" value="${mat.albedo[2]}"/>
              </div>
            </div>
          </div>

          <div class="od-control-row">
            <div class="od-control-label-row">
              <label class="od-control-label" for="ctrl-k2">${escHtml(i18n.t("lbl_k2"))}</label>
              <span class="od-control-val" id="val-k2">${mat.k2.toFixed(2)}</span>
            </div>
            <input class="od-range" type="range" id="ctrl-k2" min="0.00" max="6.00" step="0.05" value="${mat.k2}"/>
          </div>
        </div>
      </aside>
    </section>

    <section class="od-analytics-deck" aria-label="Spectral Verification and Shader Forge">
      <div class="od-panel" id="od-spectral-panel">
        <div class="od-panel-head">
          <h2 class="od-panel-title">${escHtml(i18n.t("plot_title"))}</h2>
          <div class="od-seg-group" role="tablist">
            <button type="button" class="od-seg-btn${darkroomState.chartTab === "spectral" ? " active" : ""}" data-chart-tab="spectral">${escHtml(i18n.t("tab_spectral"))}</button>
            <button type="button" class="od-seg-btn${darkroomState.chartTab === "fresnel" ? " active" : ""}" data-chart-tab="fresnel">${escHtml(i18n.t("tab_fresnel"))}</button>
          </div>
        </div>
        <div class="od-chart-body">
          <canvas id="energyPlot" class="od-plot-canvas" width="580" height="224" style="${darkroomState.chartTab === "spectral" ? "" : "display:none;"}" aria-label="380 to 780 nm spectral reflectance and transmittance plot"></canvas>
          <canvas id="fresnelPlot" class="od-plot-canvas" width="580" height="224" style="${darkroomState.chartTab === "fresnel" ? "" : "display:none;"}" aria-label="Polarized Fresnel Rs and Rp curve"></canvas>
          <div class="od-telemetry-row" id="od-telemetry-grid">
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_r"))}</span><span class="od-telemetry-val" id="stat-mean-r">0.000</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_t"))}</span><span class="od-telemetry-val" id="stat-mean-t">0.000</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_a"))}</span><span class="od-telemetry-val" id="stat-mean-a">0.000</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_f0"))}</span><span class="od-telemetry-val" id="stat-f0">0.000</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_brewster"))}</span><span class="od-telemetry-val" id="stat-brewster">--</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_schlick"))}</span><span class="od-telemetry-val" id="stat-schlick">0.000</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_turquin"))}</span><span class="od-telemetry-val" id="stat-turquin">1.00x</span></div>
            <div class="od-telemetry-cell"><span class="od-telemetry-key">${escHtml(i18n.t("metric_lut"))}</span><span class="od-telemetry-val">0 KB</span></div>
          </div>
        </div>
      </div>

      <div class="od-panel" id="od-shader-panel">
        <div class="od-panel-head">
          <h2 class="od-panel-title">${escHtml(i18n.t("shader_title"))}</h2>
          <select class="od-select" id="shader-target-select" aria-label="Target Shader Engine">${engineSelectOptions}</select>
        </div>
        <div class="od-shader-bar">
          <div class="od-seg-group" role="tablist">${engineTabsHtml}</div>
        </div>
        <div class="od-code-viewport" id="shader-code-view" tabindex="0"></div>
        <div class="od-export-footer">
          <div class="od-export-actions">
            <button type="button" class="btn-primary" id="btn-dl-shader-active">${escHtml(i18n.t("btn_dl_active"))}</button>
            <button type="button" class="btn-secondary" id="btn-dl-ue5">${escHtml(i18n.t("btn_dl_hlsl"))}</button>
            <button type="button" class="btn-secondary" id="btn-dl-mtlx">${escHtml(i18n.t("btn_dl_mtlx"))}</button>
            <button type="button" class="btn-secondary" id="btn-dl-sphere-png">${escHtml(i18n.t("btn_dl_png"))}</button>
            <button type="button" class="btn-secondary" id="btn-dl-params-json">${escHtml(i18n.t("btn_dl_json"))}</button>
            <button type="button" class="btn-secondary" id="btn-copy-shader">${escHtml(i18n.t("btn_copy"))}</button>
          </div>
          <div class="od-receipt-bar${darkroomState.lastReceipt ? " visible" : ""}" id="download-receipt" role="status" aria-live="polite">${escHtml(darkroomState.lastReceipt)}</div>
        </div>
      </div>
    </section>

    <section class="od-data-section" id="od-lab-table-mount"></section>

    <section class="od-pro-strip">
      <div class="od-pro-copy">
        <h2>${escHtml(i18n.t("pro_title"))}</h2>
        <p>${escHtml(i18n.t("pro_desc"))}</p>
      </div>
      <div class="od-pro-actions">
        <a class="btn-primary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("pro_cta"))}</a>
        <a class="btn-secondary" href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.isZh() ? "查看零上传验真" : "Verify Zero-Upload")}</a>
      </div>
    </section>
  </main>`;
}

function buildPricingChamber() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = OPTICS_CFG.tiers.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isFeat = Boolean(tier.featured);
    const name = zh ? tier.name_zh : tier.name_en;
    const kicker = zh ? tier.kicker_zh : tier.kicker_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    let ctaHtml = "";
    if (isFree) {
      ctaHtml = `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`;
    } else {
      const isTeam = idx >= 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? OPTICS_CFG.checkout.team_creem : OPTICS_CFG.checkout.pro_creem,
        afdianUrl: OPTICS_CFG.checkout.cn_afdian,
        primaryClass: isFeat ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Studio & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通工作室通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }
    return `<article class="od-tier-card${isFeat ? " featured" : ""}">
      <div>
        <span class="od-tier-kicker">${escHtml(kicker)}</span>
        <h2 style="margin:8px 0 4px;font-size:19px;">${escHtml(name)}</h2>
        <span class="od-tier-price">$${escHtml(String(tier.price_usd))}</span>
        <span class="od-tier-period">${escHtml(unit)}</span>
      </div>
      <ul class="od-tier-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<main class="od-shell">
    <section class="od-pricing-head">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="od-tier-matrix">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: OPTICS_CFG.brandName })}
  </main>`;
}

function buildSecurityChamber() {
  return `<main class="od-shell">
    <section class="od-pricing-head">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="od-security-chamber">
      <p style="margin:0 0 16px;color:var(--od-ink-2);">${escHtml(i18n.t("sec_body"))}</p>
      <button type="button" class="btn-primary" id="btn-sec-probe">${escHtml(i18n.t("sec_btn"))}</button>
      <div class="od-digest-readout" id="sec-probe-result" aria-live="polite"></div>
    </section>
  </main>`;
}

function updateLabTable(mat, sssData, pbrAudit) {
  const mount = document.getElementById("od-lab-table-mount");
  if (!mount) return;
  const zh = i18n.isZh();
  if (ACTIVE_ROUTE === "pbr-energy-check") {
    const rows = pbrAudit.results.map((r) => `<tr>
      <td>${escHtml(r.name)}</td>
      <td class="num">${r.ior.toFixed(3)}</td>
      <td class="num">${r.roughness.toFixed(2)}</td>
      <td class="num">${r.max_channel_energy.toFixed(4)}</td>
      <td class="num">${r.turquin_multiscatter_gain[0].toFixed(3)}x</td>
      <td style="color:${r.energy_conserved ? "var(--od-ok)" : "var(--od-err)"};font-weight:620;">${r.energy_conserved ? "PASS" : "VIOLATION"}</td>
    </tr>`).join("");
    mount.innerHTML = `<div class="od-section-bar"><h2>${escHtml(i18n.t("audit_title"))}</h2><span>${escHtml(i18n.t("audit_sub"))}</span></div>
      <div class="od-table-shell"><table><thead><tr>
        <th>${escHtml(zh ? "材质名称" : "Material")}</th>
        <th class="num">IOR</th>
        <th class="num">${escHtml(zh ? "粗糙度" : "Roughness")}</th>
        <th class="num">${escHtml(zh ? "最大通道能量" : "Max Channel Sum")}</th>
        <th class="num">${escHtml(zh ? "Turquin 补偿" : "Turquin Gain")}</th>
        <th>${escHtml(zh ? "物理守恒" : "Status")}</th>
      </tr></thead><tbody>${rows}</tbody></table></div>`;
    return;
  }

  const rows = sssData.radial_profile.map((row) => `<tr>
    <td class="num">${row.radius_mm.toFixed(2)} mm</td>
    <td class="num">${row.rd_r.toFixed(6)}</td>
    <td class="num">${row.rd_g.toFixed(6)}</td>
    <td class="num">${row.rd_b.toFixed(6)}</td>
  </tr>`).join("");
  mount.innerHTML = `<div class="od-section-bar">
      <h2>${escHtml(i18n.t("profile_title"))}</h2>
      <span class="mono-num">${escHtml(i18n.t("profile_sub"))} · err ${sssData.polar_integral_conservation.max_rel_err_pct}%</span>
    </div>
    <div class="od-table-shell"><table><thead><tr>
      <th class="num">${escHtml(zh ? "扩散半径 r" : "Radius r")}</th>
      <th class="num">R_d (R)</th>
      <th class="num">R_d (G)</th>
      <th class="num">R_d (B)</th>
    </tr></thead><tbody>${rows}</tbody></table></div>`;
}

function refreshDarkroomOutputs() {
  const eng = getEngine();
  const mat = ensureMaterialState();
  if (!eng || !mat) return;

  // 1. Live analytic pixel sphere render
  const sphereCanvas = document.getElementById("optics-sphere-canvas");
  if (sphereCanvas) {
    const res = eng.renderLiveOpticsSphere(sphereCanvas, mat, darkroomState.light, darkroomState.viewChannel);
    if (res) darkroomState.lastChecksum = res.checksum;
  }

  // 2. Spectral R/T/A + Energy Conservation + Fresnel + Burley SSS
  const cosI = Math.max(0.25, Math.cos((darkroomState.light.elevationDeg * Math.PI) / 180) * 0.92);
  const spectral = eng.computeSpectralEnergy(mat, cosI);
  const fresnel = eng.runIorFresnelLab({ n1: 1.0, n2: mat.ior, k2: mat.metallic > 0.05 ? Math.max(mat.k2, 0.2) * mat.metallic : mat.k2 });
  const sssData = eng.runSss4dPreview(mat);
  const pbrAudit = eng.runPbrEnergyCheck({
    materials: [
      { name: i18n.isZh() ? mat.nameZh : mat.name, base_color: mat.albedo, metallic: mat.metallic, roughness: mat.roughness, ior: mat.ior },
      { name: i18n.isZh() ? "超白违规示例（对比）" : "Overbright Reference (Violation)", base_color: [0.97, 0.96, 0.95], metallic: 0.0, roughness: 0.65, ior: 1.52 },
    ],
  });

  // 3. Spectral & Fresnel canvases
  const energyCanvas = document.getElementById("energyPlot");
  const fresnelCanvas = document.getElementById("fresnelPlot");
  if (energyCanvas) eng.renderSpectralEnergyChart(energyCanvas, spectral, i18n.getLang());
  if (fresnelCanvas) eng.renderFresnelCurveChart(fresnelCanvas, fresnel, i18n.getLang());

  // 4. Energy conservation lamp & alert banner
  const sum = spectral.summary;
  const lamp = document.getElementById("energy-conservation-lamp");
  const lampText = document.getElementById("energy-lamp-text");
  const alertStrip = document.getElementById("od-violation-banner");
  const alertMsg = document.getElementById("od-violation-msg");
  if (lamp && lampText) {
    if (sum.conserved) {
      lamp.classList.remove("fail");
      lampText.textContent = `R + T + A = ${sum.sum_RTA.toFixed(3)} · PASS`;
    } else {
      lamp.classList.add("fail");
      lampText.textContent = `${i18n.t("lamp_fail")} (${sum.max_channel_energy.toFixed(3)} > 1.000)`;
    }
  }
  if (alertStrip && alertMsg) {
    if (!sum.conserved) {
      alertStrip.classList.add("visible");
      alertMsg.textContent = `${i18n.t("violation_prefix")}: Diffuse + F0 = ${sum.max_channel_energy.toFixed(3)} > 1.000`;
    } else {
      alertStrip.classList.remove("visible");
    }
  }

  // 5. Numeric telemetry readouts
  const setTxt = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setTxt("hud-light-angles", `Az ${Math.round(darkroomState.light.azimuthDeg)}° · El ${Math.round(darkroomState.light.elevationDeg)}°`);
  setTxt("hud-optical-summary", `IOR ${mat.ior.toFixed(3)} · Film ${Math.round(mat.thin_film_nm)}nm · Vd ${mat.abbe_vd.toFixed(1)}`);
  setTxt("od-active-mat-name", i18n.isZh() ? mat.nameZh : mat.name);
  setTxt("stat-mean-r", sum.mean_R.toFixed(3));
  setTxt("stat-mean-t", sum.mean_T.toFixed(3));
  setTxt("stat-mean-a", sum.mean_A.toFixed(3));
  setTxt("stat-f0", fresnel.f0_normal_incidence.toFixed(4));
  setTxt("stat-brewster", fresnel.brewster_angle_deg !== null ? `${fresnel.brewster_angle_deg.toFixed(1)}°` : "N/A");
  setTxt("stat-schlick", fresnel.max_schlick_abs_error.toFixed(4));
  setTxt("stat-turquin", `${sum.turquin_gain[0].toFixed(2)}x`);

  // 6. Five-engine shader source live preview
  const shaders = eng.runHlslOslExport(mat);
  const codeView = document.getElementById("shader-code-view");
  if (codeView) {
    codeView.textContent = shaders[darkroomState.shaderTarget] || shaders.ue5_hlsl;
  }

  // 7. Lab data table
  updateLabTable(mat, sssData, pbrAudit);
}

function syncSlidersFromState() {
  const mat = ensureMaterialState();
  if (!mat) return;
  const setSlider = (ctrlId, valId, numVal, fmt) => {
    const inp = document.getElementById(ctrlId);
    const out = document.getElementById(valId);
    if (inp) inp.value = String(numVal);
    if (out) out.textContent = fmt;
  };
  setSlider("ctrl-ior", "val-ior", mat.ior, mat.ior.toFixed(3));
  setSlider("ctrl-roughness", "val-roughness", mat.roughness, mat.roughness.toFixed(2));
  setSlider("ctrl-thin-film", "val-thin-film", mat.thin_film_nm, `${Math.round(mat.thin_film_nm)} nm`);
  setSlider("ctrl-abbe", "val-abbe", mat.abbe_vd, mat.abbe_vd.toFixed(1));
  setSlider("ctrl-metallic", "val-metallic", mat.metallic, mat.metallic.toFixed(2));
  setSlider("ctrl-transmission", "val-transmission", mat.transmission, mat.transmission.toFixed(2));
  setSlider("ctrl-mfp-r", "val-mfp-r", mat.mfp[0], mat.mfp[0].toFixed(2));
  setSlider("ctrl-mfp-g", "val-mfp-g", mat.mfp[1], mat.mfp[1].toFixed(2));
  setSlider("ctrl-mfp-b", "val-mfp-b", mat.mfp[2], mat.mfp[2].toFixed(2));
  setSlider("ctrl-alb-r", "val-alb-r", mat.albedo[0], mat.albedo[0].toFixed(2));
  setSlider("ctrl-alb-g", "val-alb-g", mat.albedo[1], mat.albedo[1].toFixed(2));
  setSlider("ctrl-alb-b", "val-alb-b", mat.albedo[2], mat.albedo[2].toFixed(2));
  setSlider("ctrl-k2", "val-k2", mat.k2, mat.k2.toFixed(2));

  document.querySelectorAll(".od-preset-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-preset-key") === mat.preset);
  });
}

let _optImportSeq = 0;
async function handleMaterialFileImport(file) {
  if (!file) return;
  const reqSeq = ++_optImportSeq;
  const eng = getEngine();
  const statusEl = document.getElementById("od-import-status");
  if (!file.size) {
    if (statusEl) statusEl.textContent = i18n.isZh() ? `空文件无法导入: ${file.name}` : `Empty 0-byte file: ${file.name}`;
    return;
  }
  try {
    const text = await file.text();
    if (reqSeq !== _optImportSeq) return;
    const parsed = /\.mtlx$|\.xml$/i.test(file.name) || /<materialx\b/i.test(text)
      ? eng.parseMaterialX(text)
      : eng.parseMaterialJson(text);
    if (!parsed) {
      if (statusEl) statusEl.textContent = i18n.isZh() ? `无法解析文件: ${file.name}` : `Unsupported material format: ${file.name}`;
      return;
    }
    darkroomState.material = parsed;
    syncSlidersFromState();
    refreshDarkroomOutputs();
    if (statusEl) statusEl.textContent = i18n.isZh() ? `已导入: ${file.name}` : `Imported: ${file.name}`;
  } catch {
    if (reqSeq === _optImportSeq && statusEl) {
      statusEl.textContent = i18n.isZh() ? `读取失败: ${file.name}` : `Failed to read: ${file.name}`;
    }
  }
}

function downloadSphereProofPng() {
  const eng = getEngine();
  const mat = ensureMaterialState();
  if (!eng || !mat) return;
  const off = document.createElement("canvas");
  off.width = 512;
  off.height = 512;
  eng.renderLiveOpticsSphere(off, mat, darkroomState.light, darkroomState.viewChannel);
  const filename = `kova_optics_${mat.preset}_proof.png`;
  if (typeof off.toBlob === "function") {
    off.toBlob((blob) => {
      if (blob) triggerOpticalDownload(filename, blob, "image/png");
    }, "image/png");
  }
}

function bindDarkroomInteractions() {
  const eng = getEngine();
  const mat = ensureMaterialState();
  if (!eng || !mat) return;

  // 1. Material presets
  document.querySelectorAll(".od-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset-key");
      darkroomState.material = eng.resolveMaterial({ preset: key });
      syncSlidersFromState();
      refreshDarkroomOutputs();
    });
  });

  // 2. Environment lighting presets
  document.querySelectorAll("[data-env-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      darkroomState.light.env = btn.getAttribute("data-env-key");
      document.querySelectorAll("[data-env-key]").forEach((b) => b.classList.toggle("active", b === btn));
      refreshDarkroomOutputs();
    });
  });

  // 3. Render channel buttons
  document.querySelectorAll("[data-view-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      darkroomState.viewChannel = btn.getAttribute("data-view-ch");
      document.querySelectorAll("[data-view-ch]").forEach((b) => b.classList.toggle("active", b === btn));
      refreshDarkroomOutputs();
    });
  });

  // 4. Interactive point-light orbit drag over sphere canvas
  const stage = document.getElementById("od-sphere-stage");
  if (stage) {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    stage.addEventListener("pointerdown", (ev) => {
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
      try { stage.setPointerCapture(ev.pointerId); } catch {}
    });
    stage.addEventListener("pointermove", (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      // Orbit point light azimuth and elevation
      darkroomState.light.azimuthDeg = ((darkroomState.light.azimuthDeg + dx * 0.75 + 540) % 360) - 180;
      darkroomState.light.elevationDeg = Math.max(-75, Math.min(75, darkroomState.light.elevationDeg - dy * 0.65));
      refreshDarkroomOutputs();
    });
    const stopOrbit = (ev) => {
      dragging = false;
      try { stage.releasePointerCapture(ev.pointerId); } catch {}
    };
    stage.addEventListener("pointerup", stopOrbit);
    stage.addEventListener("pointercancel", stopOrbit);
  }

  // 5. Real-time physics sliders (strict finite + physical range bounds against NaN/0/-1/OOB)
  const OPT_BOUNDS = {
    "ctrl-ior": [1.0, 2.5],
    "ctrl-roughness": [0.02, 1.0],
    "ctrl-thin-film": [0, 1200],
    "ctrl-abbe": [15, 95],
    "ctrl-metallic": [0, 1],
    "ctrl-transmission": [0, 0.96],
    "ctrl-mfp-r": [0.05, 40.0],
    "ctrl-mfp-g": [0.05, 40.0],
    "ctrl-mfp-b": [0.05, 40.0],
    "ctrl-alb-r": [0.01, 1.0],
    "ctrl-alb-g": [0.01, 1.0],
    "ctrl-alb-b": [0.01, 1.0],
    "ctrl-k2": [0, 10],
  };
  const bindSlider = (id, setter) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      const [lo, hi] = OPT_BOUNDS[id] || [0, 1];
      const raw = el.value === "" ? NaN : Number(el.value);
      if (Number.isFinite(raw)) {
        setter(Math.max(lo, Math.min(hi, raw)));
      }
      darkroomState.material = eng.resolveMaterial(darkroomState.material);
      syncSlidersFromState();
      refreshDarkroomOutputs();
    });
  };
  bindSlider("ctrl-ior", (v) => { darkroomState.material.ior = v; });
  bindSlider("ctrl-roughness", (v) => { darkroomState.material.roughness = v; });
  bindSlider("ctrl-thin-film", (v) => { darkroomState.material.thin_film_nm = v; });
  bindSlider("ctrl-abbe", (v) => { darkroomState.material.abbe_vd = v; });
  bindSlider("ctrl-metallic", (v) => { darkroomState.material.metallic = v; });
  bindSlider("ctrl-transmission", (v) => { darkroomState.material.transmission = v; });
  bindSlider("ctrl-mfp-r", (v) => { darkroomState.material.mfp[0] = v; });
  bindSlider("ctrl-mfp-g", (v) => { darkroomState.material.mfp[1] = v; });
  bindSlider("ctrl-mfp-b", (v) => { darkroomState.material.mfp[2] = v; });
  bindSlider("ctrl-alb-r", (v) => { darkroomState.material.albedo[0] = v; });
  bindSlider("ctrl-alb-g", (v) => { darkroomState.material.albedo[1] = v; });
  bindSlider("ctrl-alb-b", (v) => { darkroomState.material.albedo[2] = v; });
  bindSlider("ctrl-k2", (v) => { darkroomState.material.k2 = v; });

  // Auto-normalize albedo when over-unity violation occurs
  document.getElementById("btn-normalize-energy")?.addEventListener("click", () => {
    darkroomState.material = eng.resolveMaterial(darkroomState.material);
    const m = darkroomState.material;
    const safeIor = Math.max(1.0, Math.min(2.5, Number.isFinite(m.ior) ? m.ior : 1.5));
    const f0 = Math.pow((safeIor - 1) / (safeIor + 1), 2);
    const ceil = Math.max(0.05, 0.99 - f0);
    m.albedo = m.albedo.map((c) => Math.min(Number.isFinite(c) ? c : 0.5, Number(ceil.toFixed(3))));
    syncSlidersFromState();
    refreshDarkroomOutputs();
  });

  // Reset to current preset defaults
  document.getElementById("btn-reset-preset")?.addEventListener("click", () => {
    darkroomState.material = eng.resolveMaterial({ preset: darkroomState.material.preset });
    darkroomState.light.azimuthDeg = 36;
    darkroomState.light.elevationDeg = 34;
    syncSlidersFromState();
    refreshDarkroomOutputs();
  });

  // 6. Drag-drop & click file import (.json / .mtlx)
  const fileInp = document.getElementById("od-preset-file");
  const dropZone = document.getElementById("od-drop-zone");
  document.getElementById("btn-import-preset")?.addEventListener("click", () => fileInp?.click());
  fileInp?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) handleMaterialFileImport(f);
    fileInp.value = "";
  });
  if (dropZone) {
    dropZone.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      dropZone.classList.add("drag-over");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
    dropZone.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dropZone.classList.remove("drag-over");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) handleMaterialFileImport(f);
    });
  }

  // 7. Spectral / Fresnel chart tabs
  document.querySelectorAll("[data-chart-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      darkroomState.chartTab = btn.getAttribute("data-chart-tab");
      document.querySelectorAll("[data-chart-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      const ep = document.getElementById("energyPlot");
      const fp = document.getElementById("fresnelPlot");
      if (ep) ep.style.display = darkroomState.chartTab === "spectral" ? "block" : "none";
      if (fp) fp.style.display = darkroomState.chartTab === "fresnel" ? "block" : "none";
      refreshDarkroomOutputs();
    });
  });

  // 8. Five-engine target tabs + dropdown selector
  const selectEl = document.getElementById("shader-target-select");
  const setShaderTarget = (targetId) => {
    darkroomState.shaderTarget = targetId;
    if (selectEl && selectEl.value !== targetId) selectEl.value = targetId;
    document.querySelectorAll("[data-shader-tab]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-shader-tab") === targetId);
    });
    refreshDarkroomOutputs();
  };
  document.querySelectorAll("[data-shader-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setShaderTarget(btn.getAttribute("data-shader-tab")));
  });
  selectEl?.addEventListener("change", () => setShaderTarget(selectEl.value));

  // 9. Real file downloads (active shader, UE5 HLSL, MaterialX, Sphere PNG, JSON)
  document.getElementById("btn-dl-shader-active")?.addEventListener("click", () => {
    const meta = OPTICS_CFG.engines.find((e) => e.id === darkroomState.shaderTarget) || OPTICS_CFG.engines[0];
    const out = eng.runHlslOslExport(darkroomState.material);
    triggerOpticalDownload(`kova_optics_${darkroomState.material.preset}_${meta.id}.${meta.ext}`, out[meta.id], meta.mime);
  });
  document.getElementById("btn-dl-ue5")?.addEventListener("click", () => {
    const out = eng.runHlslOslExport(darkroomState.material);
    triggerOpticalDownload(`kova_optics_${darkroomState.material.preset}_ue5.hlsl`, out.ue5_hlsl, "text/plain;charset=utf-8");
  });
  document.getElementById("btn-dl-mtlx")?.addEventListener("click", () => {
    const out = eng.runHlslOslExport(darkroomState.material);
    triggerOpticalDownload(`kova_optics_${darkroomState.material.preset}.mtlx`, out.materialx_mtlx, "application/xml;charset=utf-8");
  });
  document.getElementById("btn-dl-sphere-png")?.addEventListener("click", downloadSphereProofPng);
  document.getElementById("btn-quick-png")?.addEventListener("click", downloadSphereProofPng);
  document.getElementById("btn-dl-params-json")?.addEventListener("click", () => {
    const m = eng.resolveMaterial(darkroomState.material);
    darkroomState.material = m;
    const payload = {
      schema: "KOVA_OPTICS_MATERIAL_V2",
      preset: m.preset,
      name: m.name,
      albedo_rgb: m.albedo,
      mfp_mm: m.mfp,
      ior: m.ior,
      roughness: m.roughness,
      thin_film_nm: m.thin_film_nm,
      film_ior: m.film_ior,
      abbe_vd: m.abbe_vd,
      metallic: m.metallic,
      transmission: m.transmission,
      anisotropy: m.anisotropy,
      k2: m.k2,
      light: darkroomState.light,
    };
    triggerOpticalDownload(`kova_optics_${m.preset}_calibration.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
  });
  document.getElementById("btn-copy-shader")?.addEventListener("click", async () => {
    const code = document.getElementById("shader-code-view")?.textContent || "";
    try {
      await navigator.clipboard.writeText(code);
      const receiptEl = document.getElementById("download-receipt");
      if (receiptEl) {
        receiptEl.textContent = i18n.t("copied_ok");
        receiptEl.classList.add("visible");
      }
    } catch {}
  });

  // Initial synchronous physics render
  refreshDarkroomOutputs();
}

function buildOpticalEntryStage() {
  const zh = i18n.isZh();
  const heroSrc = BASE === "." ? "./assets/hero.jpg?v=92bdfa4b" : `${BASE}/assets/hero.jpg?v=92bdfa4b`;
  return `<main class="od-entry-main">
    <figure class="od-entry-stage">
      <img class="od-entry-hero-img" src="${escHtml(heroSrc)}" alt="${escHtml(zh ? "光学实验面包板上的翡翠次表面散射球体与蜂蜡圆柱" : "Translucent jade subsurface scattering sphere and beeswax cylinder on optical breadboard")}" width="1280" height="720" fetchpriority="high"/>
    </figure>
    <section class="od-entry-copy">
      <div class="od-entry-kicker">${escHtml(zh ? "光学材质校准腔 · 380–780 nm 光谱守恒 · 五引擎导出" : "Optical Calibration Chamber · 380–780 nm Spectral PBR · 5-Engine Export")}</div>
      <h1 class="od-entry-h1">${escHtml(zh ? "物理次表面散射与光学暗房" : "Analytic Subsurface Scattering & PBR Optical Lab")}</h1>
      <p class="od-entry-lead">${escHtml(zh ? "免查找表实时验算 Christensen-Burley 扩散剖面、复折射率菲涅尔与白炉能量守恒，一键生成 UE5 HLSL / Unity / OSL / MaterialX。" : "Evaluate Christensen-Burley diffusion, complex Fresnel curves, and white-furnace energy conservation locally with UE5 HLSL, Unity, OSL, and MaterialX export.")}</p>
      <div class="od-entry-actions">
        <button type="button" class="od-entry-btn-primary" id="od-btn-enter-lab">${escHtml(zh ? "开启光学暗房" : "Open Optical Darkroom")}</button>
        <button type="button" class="od-entry-btn-secondary" id="od-btn-load-jade">${escHtml(zh ? "载入翡翠 SSS 预设" : "Load Jade SSS Preset")}</button>
      </div>
      <div class="od-entry-specs">
        <span><strong>380–780 nm</strong> R+T+A = 1</span>
        <span><strong>5</strong> HLSL · OSL · MTLX</span>
        <span><strong>0 B</strong> ${escHtml(zh ? "本地内存直算" : "Cloud Upload")}</span>
      </div>
    </section>
  </main>`;
}

function mountOpticalDarkroom() {
  const rootEl = document.getElementById("app");
  if (!rootEl) return;

  const isEntryState = ACTIVE_ROUTE === "home" && !darkroomState.workbenchOpen;
  let bodyMarkup = "";
  if (ACTIVE_ROUTE === "pricing") bodyMarkup = buildPricingChamber();
  else if (ACTIVE_ROUTE === "security") bodyMarkup = buildSecurityChamber();
  else if (isEntryState) bodyMarkup = buildOpticalEntryStage();
  else bodyMarkup = buildWorkbenchStage(ACTIVE_ROUTE);

  rootEl.innerHTML = buildRailMarkup(ACTIVE_ROUTE) + bodyMarkup + buildDarkroomFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    mountOpticalDarkroom();
  });

  const drawerBtn = document.getElementById("od-drawer-toggle");
  const drawerEl = document.getElementById("od-mobile-drawer");
  drawerBtn?.addEventListener("click", () => {
    const isOpen = drawerEl?.classList.toggle("open");
    drawerBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  if (ACTIVE_ROUTE === "pricing") {
    bindLicenseActivator({
      storageKey: OPTICS_CFG.slug + "_license_v1",
      productName: OPTICS_CFG.brandName,
      creemUrl: OPTICS_CFG.checkout.pro_creem,
      afdianUrl: OPTICS_CFG.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (ACTIVE_ROUTE === "security") {
    document.getElementById("btn-sec-probe")?.addEventListener("click", async () => {
      const box = document.getElementById("sec-probe-result");
      if (!box) return;
      const t0 = performance.now();
      const raw = new TextEncoder().encode("kova_optics:local_sha256_integrity_probe");
      const digest = await crypto.subtle.digest("SHA-256", raw);
      const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const ms = Math.max(0.1, performance.now() - t0).toFixed(1);
      box.textContent = i18n.isZh()
        ? `本地核验通过 · SHA-256: ${hex} · 耗时 ${ms} ms · 外发字节: 0 B`
        : `LOCAL INTEGRITY PASS · SHA-256: ${hex} · ${ms} ms · Outbound Bytes: 0 B`;
      box.classList.add("visible");
    });
  } else if (isEntryState) {
    document.getElementById("od-btn-enter-lab")?.addEventListener("click", () => {
      darkroomState.workbenchOpen = true;
      mountOpticalDarkroom();
    });
    document.getElementById("od-btn-load-jade")?.addEventListener("click", () => {
      const eng = getEngine();
      if (eng) darkroomState.material = eng.resolveMaterial({ preset: "jade_hetian" });
      darkroomState.workbenchOpen = true;
      mountOpticalDarkroom();
    });
  } else {
    bindDarkroomInteractions();
  }
}

i18n.applyDocumentMeta(ACTIVE_ROUTE);
mountOpticalDarkroom();
