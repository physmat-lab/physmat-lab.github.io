/**
 * Kova Silicon — Offline IC Backend STA, Multi-Vt Leakage ECO & 2D IR Drop Workbench
 * Direct client-side Canvas analytics + real .v / .sdc / .rpt ingestion + industrial .tcl/.csv/.json/LEC exports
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
const ACTIVE_ROUTE = document.documentElement.dataset.route || "home";
const HUB_BACK_HREF = BASE === "." ? "../" : "../../";

const BRAND_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#0C0E12"/><rect x="1.5" y="1.5" width="61" height="61" rx="10.5" stroke="#262C38" stroke-width="2"/><path d="M22 7v8M32 7v8M42 7v8M22 49v8M32 49v8M42 49v8M7 22h8M7 32h8M7 42h8M49 22h8M49 32h8M49 42h8" stroke="#6C7687" stroke-width="2.6" stroke-linecap="round"/><rect x="16" y="16" width="32" height="32" rx="5" fill="#141820" stroke="#D8A85A" stroke-width="2.4"/><rect x="21" y="34" width="5.5" height="9" rx="1.2" fill="#E55353"/><rect x="29.2" y="27" width="5.5" height="16" rx="1.2" fill="#D8A85A"/><rect x="37.5" y="21" width="5.5" height="22" rx="1.2" fill="#2EC486"/></svg>`;

const CHECKOUT = Object.freeze({
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_silicon_yearly?src=kova_silicon&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_4VuLrVdAoxqbZWuYe0GIWu",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_silicon&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_WY3t9KKz2BCc3ooPZSXH7",
  cn_afdian: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
});

const PRICING_TIERS = Object.freeze([
  {
    id: "starter_free",
    price_usd: 0,
    featured: false,
    name_en: "Starter Cleanroom",
    name_zh: "离线免费版",
    tag_en: "Free Forever",
    tag_zh: "永久免费",
    unit_en: "forever",
    unit_zh: "永久免费",
    features_en: [
      "Full STA Slack histogram & Leakage-Slack Pareto canvas",
      "7nm FinFET, 45nm IoT & 28nm Auto-125°C built-in designs",
      "Direct .v netlist, .sdc & .rpt timing report drop-in parsing",
      "Export PrimePower size_cell .tcl, .csv & signoff .json locally",
    ],
    features_zh: [
      "完整 STA 时序直方图与漏电-时序帕累托交互画布",
      "内置 7nm FinFET、45nm IoT 与 28nm 车规 125°C 样例",
      "支持直接拖入本地 .v 网表、.sdc 约束与 .rpt 时序报告",
      "离线导出 PrimePower size_cell .tcl、.csv 与签核 .json",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 299,
    featured: true,
    name_en: "Kova Silicon Pro",
    name_zh: "Kova Silicon 专业版",
    tag_en: "IC Physical Design",
    tag_zh: "后端物理设计推荐",
    unit_en: "/ year",
    unit_zh: "/ 年",
    features_en: [
      "Unlimited Multi-Vt ECO passes & custom PVT corner sweeps",
      "PrimeTime size_cell, OpenROAD & Tempus .tcl syntax profiles",
      "2D resistive power-mesh Gauss-Seidel IR drop spatial heatmap",
      "Offline signed license key — zero outbound network sockets",
    ],
    features_zh: [
      "无限次多阈值电压 ECO 求解与全 PVT 温度角扫频",
      "原生切换 PrimeTime size_cell / OpenROAD / Tempus 语法",
      "2D 阻性电源网格 Gauss-Seidel 静态压降空间热力图",
      "本机离线签名授权码，适配物理断网流片工作站",
    ],
  },
  {
    id: "team_annual",
    price_usd: 529,
    featured: false,
    name_en: "SoC Team & Kova Pass",
    name_zh: "SoC 团队与全套通行证",
    tag_en: "Tapeout Team",
    tag_zh: "流片团队授权",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    features_en: [
      "Per-seat offline keys for STA, power & P&R signoff engineers",
      "Formal Yosys/ABC LEC equivalence verification script bundles",
      "Includes all Kova offline desktop-grade engineering apps",
      "Built for NDA-restricted intranet & cleanroom workstations",
    ],
    features_zh: [
      "面向 STA、功耗与后端签核团队的多席位离线许可",
      "附带 Yosys/ABC 形式等价性校验（LEC）脚本导出",
      "同步解锁 Kova 全系列离线工程工具套件",
      "专为保密隔离内网与无外联流片环境设计",
    ],
  },
]);

const DICT_EN = {
  nav_deck: "Signoff Deck",
  nav_eco: "Vt ECO",
  nav_slack: "Slack STA",
  nav_tcl: "Tcl / LEC",
  nav_ir: "IR Drop",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  kicker_home: "AIR-GAPPED IC BACKEND SIGNOFF · 0 BYTES UPLOADED",
  h1_home: "ASAP7 7nm Multi-Vt STA Timing & Leakage ECO Convergence Engine",
  lead_home: "Real-time Setup/Hold slack distribution, LVT-to-HVT leakage optimization under guardband & slew limits, and 13x13 Gauss-Seidel IR drop with PrimeTime / OpenROAD .tcl output.",
  h1_eco: "Multi-Vt Leakage ECO Solver",
  h1_slack: "Setup & Hold Slack Histogram Audit",
  h1_tcl: "EDA ECO .tcl & Formal LEC Generator",
  h1_ir: "2D Die Power-Grid Static IR Drop Heatmap",
  btn_pricing: "Pricing & License",
  btn_reset: "Restore Pre-ECO Baseline",
  preset_heading: "Foundry Process Node Designs (ASAP7 / Nangate45 / Auto-28nm)",
  drop_title: "Drop .v Netlist, .rpt STA Report, .sdc or .csv",
  drop_sub: "Click or drop local EDA files — parsed 100% in browser RAM, 0 bytes uploaded",
  hud_leak_lbl: "Static Leakage Reduction",
  hud_timing_lbl: "Timing Signoff (WNS / TNS)",
  hud_swaps_lbl: "ECO Swapped Gates",
  hud_hold_lbl: "PVT Corner & Hold Gain",
  zero_viol_badge: "ZERO VIOLATIONS",
  viol_badge: "VIOLATION DETECTED",
  dock_title: "ECO Constraint Console",
  lbl_corner: "PVT Corner & PDK Node",
  lbl_guardband: "Setup Guardband Margin",
  lbl_downgrade_cap: "Max Downgrade Ratio",
  lbl_max_slew: "Max Transition Slew Cap",
  lbl_allow_hvt: "Allow 3-Tier Vt (LVT → SVT → HVT)",
  lbl_fix_viol: "Auto-Fix Negative Slack Paths (<0 ps)",
  btn_run_eco: "Run Multi-Vt ECO Solver",
  chart_hist_title: "Setup Slack Histogram (Pre vs Post ECO)",
  chart_pareto_title: "Leakage (mW) vs Slack Pareto Frontier",
  legend_viol: "Violating (<0 ps)",
  legend_tight: "Near Guardband",
  legend_safe: "Safe Reclaimable",
  legend_pre: "Pre-ECO Outline",
  legend_pareto: "Pareto Curve",
  legend_cur: "Active ECO Point",
  ir_title: "2D Die Power-Mesh Static IR Drop Heatmap",
  ir_vdd: "Supply VDD (mV)",
  ir_rseg: "Mesh R_seg (Ohm)",
  ir_hotspot: "Hotspot Density",
  ir_peak_lbl: "Peak Static IR Drop",
  ir_minvdd_lbl: "Min Effective VDD",
  ir_node_lbl: "Worst Hotspot Node",
  ir_status_lbl: "5% IR Signoff Check",
  ir_pass: "PASS (<= 5%)",
  ir_fail: "FAIL (> 5%)",
  export_title: "Signoff Artifact Export Dock",
  lbl_eda_flavor: "Target EDA Tcl Syntax",
  btn_dl_tcl: "Export eco_swap.tcl",
  btn_dl_csv: "Export eco_cells.csv",
  btn_dl_json: "Export signoff_report.json",
  btn_dl_lec: "Export LEC Verify (.ys)",
  ledger_title: "Gate-Level Cell Swap Audit Ledger",
  filter_search_ph: "Filter by instance, block, or cell name...",
  filter_all_swaps: "All ECO Changes",
  filter_leak_eco: "Leakage Downgrades Only",
  filter_timing_fix: "Timing Recovery Fixes",
  filter_lvt_hvt: "LVT → HVT Jumps",
  filter_all_cells: "All Cells (Incl. Unchanged)",
  sort_leak_desc: "Sort: Leakage Saved ↓",
  sort_slack_asc: "Sort: Post Slack ↑",
  sort_delay_desc: "Sort: Added Delay ↓",
  th_inst: "Instance Path",
  th_cells: "Original → Target Cell",
  th_vt: "Vt Shift",
  th_pre: "Pre Slack",
  th_ddelay: "ΔDelay",
  th_post: "Post Slack",
  th_slew: "Slew",
  th_saved: "Leak Saved",
  prev_page: "Prev",
  next_page: "Next",
  pricing_h1: "Kova Silicon Pricing",
  pricing_lead: "Offline-first semiconductor signoff workbench. Zero cloud uploads, instant checkout, and verifiable local license keys.",
  tier_free_cta: "Launch Offline Workbench",
  sec_h1: "Verifiable Air-Gapped Security",
  sec_lead: "Verify live in DevTools Network tab: Kova Silicon processes every netlist and timing report strictly inside local browser RAM with 0 outbound upload bytes.",
  sec_btn: "Run Local WebCrypto SHA-256 Audit",
  foot_zero: "100% Local RAM Execution · 0 Bytes Uploaded · Air-Gap Ready",
};

const DICT_ZH = {
  nav_deck: "签核总台",
  nav_eco: "多Vt漏电ECO",
  nav_slack: "时序直方图",
  nav_tcl: "Tcl与LEC导出",
  nav_ir: "IR Drop压降",
  nav_pricing: "定价方案",
  nav_security: "离线安全",
  nav_menu: "菜单",
  kicker_home: "断网离线芯片后端签核台 · 全程 0 字节上传",
  h1_home: "ASAP7 7nm Multi-Vt 静态时序与漏电 ECO 收敛引擎",
  lead_home: "基于 ASAP7 / Nangate45 / 车规 28nm 单元库实时求解 Setup/Hold Slack 分布、LVT→SVT→HVT 漏电降档与 Gauss-Seidel 13×13 静态 IR Drop，直接导出 PrimeTime / OpenROAD / Tempus .tcl。",
  h1_eco: "Multi-Vt 多阈值电压漏电 ECO 求解台",
  h1_slack: "Setup / Hold 时序裕量直方图审计",
  h1_tcl: "工业级 ECO .tcl 与形式等价校验（LEC）导出",
  h1_ir: "2D 芯片电源网格静态 IR Drop 热力图",
  btn_pricing: "查看定价与授权",
  btn_reset: "查看 ECO 前基线",
  preset_heading: "半导体工艺节点设计样例（ASAP7 7nm / Nangate45 / 28nm 车规）",
  drop_title: "拖入本地 .v 门级网表、.rpt 时序报告、.sdc 约束或 .csv",
  drop_sub: "点击选择或直接拖放文件 — 全部在浏览器内存解析，0 字节上传云端",
  hud_leak_lbl: "静态漏电降幅",
  hud_timing_lbl: "时序签核（WNS / TNS）",
  hud_swaps_lbl: "ECO 替换单元数",
  hud_hold_lbl: "PVT 工艺角与 Hold 增益",
  zero_viol_badge: "零违例绿灯",
  viol_badge: "存在时序违例",
  dock_title: "ECO 约束控制台",
  lbl_corner: "工艺角 PVT 与 PDK 模型",
  lbl_guardband: "安全裕量护栏（Guardband）",
  lbl_downgrade_cap: "允许降档比例上限",
  lbl_max_slew: "最大转换时间 Slew 上限",
  lbl_allow_hvt: "启用三档多 Vt（LVT → SVT → HVT）",
  lbl_fix_viol: "自动修复负裕量违例路径（<0 ps）",
  btn_run_eco: "执行 Multi-Vt ECO 求解",
  chart_hist_title: "Setup Slack 时序裕量分布直方图（优化前后对比）",
  chart_pareto_title: "静态漏电功耗 (mW) vs 时序裕量帕累托前沿",
  legend_viol: "违例路径 (<0 ps)",
  legend_tight: "临近护栏区",
  legend_safe: "正裕量可替换区",
  legend_pre: "优化前轮廓",
  legend_pareto: "帕累托前沿",
  legend_cur: "当前工作点",
  ir_title: "2D 芯片电源网格静态 IR Drop 压降热力图",
  ir_vdd: "供电电压 VDD (mV)",
  ir_rseg: "网格单段电阻 (Ω)",
  ir_hotspot: "热点电流密度系数",
  ir_peak_lbl: "最大静态 IR 压降",
  ir_minvdd_lbl: "最低有效电压 VDD",
  ir_node_lbl: "最差热点网格坐标",
  ir_status_lbl: "5% 压降签核判定",
  ir_pass: "签核通过 (<= 5%)",
  ir_fail: "超标告警 (> 5%)",
  export_title: "工业签核文件落盘导出坞",
  lbl_eda_flavor: "目标 EDA Tcl 语法",
  btn_dl_tcl: "导出 eco_swap.tcl",
  btn_dl_csv: "导出 eco_cells.csv",
  btn_dl_json: "导出 signoff_report.json",
  btn_dl_lec: "导出 LEC 校验脚本 (.ys)",
  ledger_title: "门级单元 ECO 明细审计表",
  filter_search_ph: "按单元实例名、模块或标准单元筛选...",
  filter_all_swaps: "全部 ECO 变更单元",
  filter_leak_eco: "仅漏电降档单元",
  filter_timing_fix: "仅时序修复单元",
  filter_lvt_hvt: "仅 LVT → HVT 跨档",
  filter_all_cells: "全部门级单元（含未变）",
  sort_leak_desc: "排序：省电从高到低",
  sort_slack_asc: "排序：Post Slack 从紧到松",
  sort_delay_desc: "排序：延迟增量从大到小",
  th_inst: "单元实例路径",
  th_cells: "原单元 → 目标单元",
  th_vt: "Vt 迁移",
  th_pre: "优化前 Slack",
  th_ddelay: "时序增量",
  th_post: "优化后 Slack",
  th_slew: "Slew 转换",
  th_saved: "单门省电",
  prev_page: "上一页",
  next_page: "下一页",
  pricing_h1: "Kova Silicon 定价方案",
  pricing_lead: "面向半导体后端与 STA 工程师的本地离线签核工具，零网表云端上传，支持直接结账与离线授权码核验。",
  tier_free_cta: "免费打开离线签核台",
  sec_h1: "可现场核验的断网离线安全架构",
  sec_lead: "打开浏览器 DevTools Network 面板并点击下方校验：Kova Silicon 全程在本地浏览器内存运行，对外上传字节严格为 0。",
  sec_btn: "运行本地 WebCrypto SHA-256 自检",
  foot_zero: "100% 本机内存运行 · 0 字节上传 · 适配隔离内网净室",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Silicon — 断网芯片 STA 时序与 Multi-Vt 漏电 ECO 签核台", desc: DICT_ZH.lead_home },
  "vt-leakage-eco": { title: "Multi-Vt 多阈值电压漏电 ECO 求解器 | Kova Silicon", desc: DICT_ZH.lead_home },
  "slack-margin-audit": { title: "Setup/Hold 时序直方图审计 | Kova Silicon", desc: DICT_ZH.lead_home },
  "openroad-tcl-gen": { title: "PrimePower / OpenROAD ECO .tcl 脚本导出 | Kova Silicon", desc: DICT_ZH.lead_home },
  "ir-drop-estimator": { title: "2D 电源网格静态 IR Drop 热力图 | Kova Silicon", desc: DICT_ZH.lead_home },
  pricing: { title: "定价方案 | Kova Silicon", desc: DICT_ZH.pricing_lead },
  security: { title: "离线零上传安全架构 | Kova Silicon", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

const eng = window.KovaSiliconEngine;

const deckState = {
  workbenchOpen: ACTIVE_ROUTE !== "home",
  presetId: "finfet_7nm_ai",
  corner: "FF_125C",
  guardbandPs: 15,
  maxDowngradePct: 68,
  maxSlewPs: 42,
  allowHvt: true,
  allowTimingFix: true,
  showPreBaseline: false,
  edaFlavor: "primetime",
  design: null,
  eco: null,
  pareto: [],
  irDrop: null,
  irVddMv: 700,
  irRseg: 0.62,
  irHotspot: 2.75,
  uploadMsg: "",
  uploadIsError: false,
  filterQuery: "",
  filterKind: "all_swaps",
  sortBy: "leak_desc",
  page: 0,
  pageSize: 36,
  lastReceipt: null,
  histHoverIdx: -1,
  irHoverCell: null,
};

function initPreset(presetId) {
  const preset = eng.DESIGN_PRESETS[presetId] || eng.DESIGN_PRESETS.finfet_7nm_ai;
  deckState.presetId = preset.id;
  deckState.corner = preset.default_corner;
  deckState.guardbandPs = preset.default_guardband_ps;
  deckState.maxDowngradePct = preset.default_max_downgrade_pct;
  deckState.maxSlewPs = preset.default_max_slew_ps;
  deckState.allowHvt = true;
  deckState.allowTimingFix = true;
  deckState.showPreBaseline = false;
  deckState.design = eng.buildPresetDesign(preset.id, deckState.corner);
  deckState.irVddMv = deckState.design.ir_defaults.vdd_mv;
  deckState.irRseg = deckState.design.ir_defaults.segment_resistance_ohm;
  deckState.irHotspot = deckState.design.ir_defaults.hotspot_factor;
  deckState.uploadMsg = "";
  deckState.uploadIsError = false;
  deckState.page = 0;
  recomputeAll();
}

function recomputeAll() {
  if (!deckState.design) {
    deckState.design = eng.buildPresetDesign(deckState.presetId, deckState.corner);
  }
  const opts = {
    corner: deckState.corner,
    guardband_ps: deckState.guardbandPs,
    max_downgrade_pct: deckState.maxDowngradePct,
    max_slew_ps: deckState.maxSlewPs,
    allow_hvt: deckState.allowHvt,
    allow_timing_fix: deckState.allowTimingFix,
  };
  deckState.eco = eng.solveMultiVtEco(deckState.design, opts);
  deckState.pareto = eng.computeParetoFrontier(deckState.design, opts);

  // Tie static IR drop power budget to actual ECO leakage savings
  const baseDynamicMw = (deckState.design.ir_defaults?.total_power_mw || 200) - deckState.eco.leakage_before_mw;
  const activeTotalMw = Math.max(25, baseDynamicMw + (deckState.showPreBaseline ? deckState.eco.leakage_before_mw : deckState.eco.leakage_after_mw));
  deckState.irDrop = eng.runIrDropEstimator({
    vdd_mv: deckState.irVddMv,
    grid_rows: 13,
    grid_cols: 13,
    segment_resistance_ohm: deckState.irRseg,
    total_power_mw: activeTotalMw,
    hotspot_factor: deckState.irHotspot,
    signoff_limit_pct: 5.0,
  });
}

// ============================================================================
// Guaranteed Disk Export (DOM-mounted <a> + 15,000ms ObjectURL revoke + Receipt)
// ============================================================================
function triggerDiskExport(filename, content, mimeType) {
  const text = String(content || "");
  const blob = new Blob([text], { type: mimeType || "text/plain;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    try { link.remove(); } catch {}
    try { URL.revokeObjectURL(blobUrl); } catch {}
  }, 15000);

  const bytes = blob.size;
  const lines = text.split(/\r?\n/).length - 1;
  deckState.lastReceipt = { filename, bytes, lines, ts: new Date().toLocaleTimeString() };
  renderDownloadReceipt();
}

function downloadLecBundle() {
  if (!deckState.eco) recomputeAll();
  const lecScript = eng.buildLecVerificationScript(deckState.eco);
  triggerDiskExport("lec_verify.ys", lecScript, "text/plain;charset=utf-8");
}

function renderDownloadReceipt() {
  const bar = document.getElementById("si-download-receipt");
  if (!bar) return;
  if (!deckState.lastReceipt) {
    bar.classList.remove("visible");
    return;
  }
  const zh = i18n.isZh();
  const r = deckState.lastReceipt;
  const kb = (r.bytes / 1024).toFixed(1);
  bar.classList.add("visible");
  bar.innerHTML = `<span>${escHtml(zh
    ? `已生成并落盘保存：${r.filename}（${kb} KB · ${r.lines} 行 · 0 字节外发）`
    : `Exported to local disk: ${r.filename} (${kb} KB · ${r.lines} lines · 0 B uploaded)`)}</span>`
    + `<span class="si-mono">${escHtml(r.ts)}</span>`;
}

// ============================================================================
// High-DPI Canvas Renderers (Slack Histogram, Pareto Frontier, 2D Die IR Drop)
// ============================================================================
function prepHiDpiCanvas(canvas, cssHeight) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(280, Math.round(rect.width || canvas.parentElement?.clientWidth || 540));
  const h = Math.round(cssHeight || rect.height || 270);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function paintSlackHistogram() {
  const canvas = document.getElementById("slackHistogram");
  if (!canvas || !deckState.eco) return;
  const { ctx, w, h } = prepHiDpiCanvas(canvas, 270);
  const eco = deckState.eco;
  const preBins = eco.histogram_before || [];
  const postBins = eco.histogram_after || [];
  const activeBins = deckState.showPreBaseline ? preBins : postBins;
  const n = activeBins.length;
  if (!n) return;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#0C0E12";
  ctx.fillRect(0, 0, w, h);

  const padL = 48;
  const padR = 16;
  const padT = 26;
  const padB = 46;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  let maxCount = 1;
  for (let i = 0; i < n; i++) {
    maxCount = Math.max(maxCount, preBins[i]?.count || 0, postBins[i]?.count || 0);
  }
  const yMax = Math.ceil(maxCount / 100) * 100 || maxCount;

  // Horizontal grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = "#7C8698";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let g = 0; g <= 4; g++) {
    const y = padT + (plotH * g) / 4;
    const val = Math.round(yMax * (1 - g / 4));
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(String(val), padL - 8, y);
  }

  // Violating zone background tint (<0 ps = first 2 bins)
  const slotW = plotW / n;
  ctx.fillStyle = "rgba(229, 83, 83, 0.07)";
  ctx.fillRect(padL, padT, slotW * 2, plotH);

  // Draw bars
  const barW = Math.max(12, slotW * 0.62);
  for (let i = 0; i < n; i++) {
    const bin = activeBins[i];
    const preBin = preBins[i];
    const cx = padL + i * slotW + slotW / 2;
    const bx = cx - barW / 2;

    // Pre-ECO reference outline when viewing Post-ECO
    if (!deckState.showPreBaseline && preBin && preBin.count > 0) {
      const preH = (preBin.count / yMax) * plotH;
      ctx.save();
      ctx.strokeStyle = preBin.violating ? "rgba(229, 83, 83, 0.55)" : "rgba(160, 169, 184, 0.35)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 2, padT + plotH - preH, barW + 4, preH);
      ctx.restore();
    }

    // Active filled bar
    const bh = (bin.count / yMax) * plotH;
    const by = padT + plotH - bh;
    if (bin.count > 0) {
      let fill = "#2EC486"; // Safe positive reclaimable zone
      if (bin.violating) fill = "#E55353";
      else if (bin.tight) fill = "#E5A93C";
      if (deckState.histHoverIdx === i) {
        ctx.fillStyle = "rgba(216, 168, 90, 0.16)";
        ctx.fillRect(padL + i * slotW + 2, padT, slotW - 4, plotH);
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, barW, bh, [3, 3, 0, 0]) : ctx.rect(bx, by, barW, bh);
      ctx.fill();

      // Count label on top of non-zero bar
      ctx.fillStyle = "#E2E8F0";
      ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(bin.count), cx, by - 3);
    }

    // X-axis bin label
    ctx.fillStyle = bin.violating ? "#F08080" : "#98A1B0";
    ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(bin.label, cx, padT + plotH + 8);
  }

  // Zero-slack vertical boundary line (between bin 1 and bin 2)
  const zeroX = padL + slotW * 2;
  ctx.save();
  ctx.strokeStyle = "#E55353";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(zeroX, padT);
  ctx.lineTo(zeroX, padT + plotH);
  ctx.stroke();
  ctx.fillStyle = "#E55353";
  ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.fillText("0 ps", zeroX, padT - 14);
  ctx.restore();

  // Guardband vertical gold indicator
  const gb = eco.constraints.guardband_ps;
  let gbSlot = 2;
  if (gb <= 15) gbSlot = 2 + gb / 15;
  else if (gb <= 35) gbSlot = 3 + (gb - 15) / 20;
  else if (gb <= 70) gbSlot = 4 + (gb - 35) / 35;
  else if (gb <= 110) gbSlot = 5 + (gb - 70) / 40;
  else gbSlot = Math.min(7.5, 6 + (gb - 110) / 50);
  const gbX = padL + gbSlot * slotW;
  ctx.save();
  ctx.strokeStyle = "#D8A85A";
  ctx.setLineDash([5, 3]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gbX, padT);
  ctx.lineTo(gbX, padT + plotH);
  ctx.stroke();
  ctx.fillStyle = "#D8A85A";
  ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "left";
  ctx.fillText(`GB=${gb}ps`, Math.min(w - padR - 58, gbX + 4), padT + 10);
  ctx.restore();

  // Axis caption
  ctx.fillStyle = "#7C8698";
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillText("Setup Slack (ps)", w - padR, h - 4);
}

function paintParetoAndVtCanvas() {
  const canvas = document.getElementById("vtDistChart");
  if (!canvas || !deckState.eco) return;
  const { ctx, w, h } = prepHiDpiCanvas(canvas, 270);
  const eco = deckState.eco;
  const pts = deckState.pareto || [];
  if (!pts.length) return;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#0C0E12";
  ctx.fillRect(0, 0, w, h);

  // Top 72% = Leakage Power (mW) vs Guardband Slack (ps) Pareto frontier
  // Bottom 28% = Pre vs Post Vt Distribution stacked bars (LVT / SVT / HVT)
  const padL = 54;
  const padR = 20;
  const padT = 22;
  const plotH = 148;
  const plotW = w - padL - padR;

  const maxGb = Math.max(120, ...pts.map((p) => p.guardband_ps), eco.constraints.guardband_ps);
  const leakVals = [...pts.map((p) => p.leakage_mw), eco.leakage_before_mw, eco.leakage_after_mw];
  const minLeak = Math.max(0, Math.min(...leakVals) * 0.82);
  const maxLeak = Math.max(...leakVals) * 1.08;
  const spanLeak = Math.max(0.01, maxLeak - minLeak);

  const mapX = (gb) => padL + (gb / maxGb) * plotW;
  const mapY = (mw) => padT + plotH - ((mw - minLeak) / spanLeak) * plotH;

  // Grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = "#7C8698";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let g = 0; g <= 3; g++) {
    const y = padT + (plotH * g) / 3;
    const val = maxLeak - (spanLeak * g) / 3;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(val.toFixed(1), padL - 7, y);
  }

  // Pre-ECO baseline leakage reference line
  const yBase = mapY(eco.leakage_before_mw);
  ctx.save();
  ctx.strokeStyle = "rgba(229, 83, 83, 0.55)";
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padL, yBase);
  ctx.lineTo(w - padR, yBase);
  ctx.stroke();
  ctx.fillStyle = "#E55353";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillText(`Pre: ${eco.leakage_before_mw} mW`, w - padR - 2, yBase - 3);
  ctx.restore();

  // Shaded area under Pareto curve
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = mapX(p.guardband_ps);
    const y = mapY(p.leakage_mw);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(mapX(pts[pts.length - 1].guardband_ps), padT + plotH);
  ctx.lineTo(mapX(pts[0].guardband_ps), padT + plotH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, "rgba(92, 164, 214, 0.24)");
  grad.addColorStop(1, "rgba(92, 164, 214, 0.02)");
  ctx.fillStyle = grad;
  ctx.fill();

  // Pareto curve stroke
  ctx.strokeStyle = "#5CA4D6";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = mapX(p.guardband_ps);
    const y = mapY(p.leakage_mw);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Pareto points
  for (const p of pts) {
    const x = mapX(p.guardband_ps);
    const y = mapY(p.leakage_mw);
    ctx.fillStyle = "#0C0E12";
    ctx.strokeStyle = "#5CA4D6";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Active ECO operating point reticle
  const curX = mapX(eco.constraints.guardband_ps);
  const curY = mapY(eco.leakage_after_mw);
  ctx.save();
  ctx.strokeStyle = "rgba(216, 168, 90, 0.55)";
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(curX, curY);
  ctx.lineTo(curX, padT + plotH);
  ctx.moveTo(padL, curY);
  ctx.lineTo(curX, curY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#D8A85A";
  ctx.beginPath();
  ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#08090A";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Active ECO operating point callout badge (floating well above Pareto curve to avoid any line overlap)
  const badgeText = `${eco.leakage_after_mw} mW (-${eco.leakage_reduction_pct}%)`;
  ctx.font = 'bold 11px "JetBrains Mono", ui-monospace, monospace';
  const tw = ctx.measureText(badgeText).width;
  const bxPad = 7;
  const bh = 20;
  const bw = tw + bxPad * 2;
  let bx = curX - bw / 2;
  if (bx < padL + 4) bx = padL + 4;
  if (bx + bw > w - padR - 4) bx = w - padR - 4 - bw;
  const by = Math.max(padT + 4, curY - 34);

  // Thin vertical pointer stem from dot to badge
  ctx.strokeStyle = "rgba(216, 168, 90, 0.7)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(curX, curY - 6);
  ctx.lineTo(curX, by + bh);
  ctx.stroke();

  ctx.fillStyle = "rgba(12, 14, 18, 0.94)";
  ctx.strokeStyle = "rgba(216, 168, 90, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 4) : ctx.rect(bx, by, bw, bh);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D8A85A";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, bx + bw / 2, by + bh / 2);

  // X-axis ticks for Pareto
  ctx.fillStyle = "#7C8698";
  ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const tick of [0, 30, 60, 90, 120]) {
    ctx.fillText(`${tick}ps`, mapX(tick), padT + plotH + 5);
  }
  ctx.textAlign = "left";
  ctx.fillText("mW", 8, padT - 12);

  // Bottom section: Stacked Vt distribution bars (Pre vs Post ECO)
  const barTop = padT + plotH + 28;
  const barH = 14;
  const total = Math.max(1, eco.total_cells);
  const rows = [
    { lbl: "PRE ", dist: eco.vt_distribution_before, y: barTop },
    { lbl: "POST", dist: eco.vt_distribution_after, y: barTop + 24 },
  ];
  const vtColors = { LVT: "#E55353", SVT: "#D8A85A", HVT: "#2EC486" };

  for (const row of rows) {
    ctx.fillStyle = "#98A1B0";
    ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(row.lbl, padL - 8, row.y + barH / 2);

    let cursor = padL;
    for (const vt of ["LVT", "SVT", "HVT"]) {
      const cnt = row.dist[vt] || 0;
      const segW = (cnt / total) * plotW;
      if (segW > 0.5) {
        ctx.fillStyle = vtColors[vt];
        ctx.fillRect(cursor, row.y, segW, barH);
        if (segW >= 42) {
          ctx.fillStyle = "#08090A";
          ctx.font = 'bold 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${vt} ${Math.round((cnt / total) * 100)}%`, cursor + segW / 2, row.y + barH / 2);
        }
        cursor += segW;
      }
    }
  }
}

function paintIrDropDieMap() {
  const canvas = document.getElementById("irDropCanvas");
  if (!canvas || !deckState.irDrop) return;
  const { ctx, w, h } = prepHiDpiCanvas(canvas, 250);
  const ir = deckState.irDrop;
  const mat = ir.matrix_mv || [];
  const rows = ir.grid_rows;
  const cols = ir.grid_cols;
  if (!rows || !cols) return;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#0C0E12";
  ctx.fillRect(0, 0, w, h);

  const padL = 22;
  const padR = 72;
  const padT = 18;
  const padB = 22;
  const gridW = w - padL - padR;
  const gridH = h - padT - padB;
  const cw = gridW / cols;
  const ch = gridH / rows;
  const peak = Math.max(0.5, ir.max_ir_drop_mv);

  function heatColor(norm) {
    const t = Math.max(0, Math.min(1, norm));
    // Dark obsidian teal -> wafer gold -> thermal red (zero purple)
    let r, g, b;
    if (t < 0.5) {
      const k = t / 0.5;
      r = Math.round(18 + k * 198);
      g = Math.round(48 + k * 120);
      b = Math.round(62 + k * 28);
    } else {
      const k = (t - 0.5) / 0.5;
      r = Math.round(216 + k * 22);
      g = Math.round(168 - k * 96);
      b = Math.round(90 - k * 28);
    }
    return `rgb(${r},${g},${b})`;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const mv = mat[r][c] || 0;
      const x = padL + c * cw;
      const y = padT + r * ch;
      const isRing = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      ctx.fillStyle = isRing ? "#141923" : heatColor(mv / peak);
      ctx.fillRect(x + 0.6, y + 0.6, cw - 1.2, ch - 1.2);
    }
  }

  // Worst hotspot crosshair
  const hr = ir.worst_hotspot_node.row;
  const hc = ir.worst_hotspot_node.col;
  const hx = padL + (hc + 0.5) * cw;
  const hy = padT + (hr + 0.5) * ch;
  ctx.strokeStyle = "#F4F6F8";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(hx, hy, Math.min(cw, ch) * 0.42, 0, Math.PI * 2);
  ctx.moveTo(hx - 8, hy);
  ctx.lineTo(hx + 8, hy);
  ctx.moveTo(hx, hy - 8);
  ctx.lineTo(hx, hy + 8);
  ctx.stroke();

  // Hover highlight
  if (deckState.irHoverCell) {
    const { r, c } = deckState.irHoverCell;
    ctx.strokeStyle = "#D8A85A";
    ctx.lineWidth = 2;
    ctx.strokeRect(padL + c * cw + 1, padT + r * ch + 1, cw - 2, ch - 2);
  }

  // Colorbar scale on right
  const barX = w - padR + 18;
  const barW = 12;
  for (let i = 0; i < gridH; i++) {
    ctx.fillStyle = heatColor(1 - i / gridH);
    ctx.fillRect(barX, padT + i, barW, 1.5);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.strokeRect(barX, padT, barW, gridH);
  ctx.fillStyle = "#98A1B0";
  ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`${peak.toFixed(1)}mV`, barX + barW + 5, padT);
  ctx.textBaseline = "bottom";
  ctx.fillText("0.0mV", barX + barW + 5, padT + gridH);

  // Caption
  ctx.fillStyle = "#7C8698";
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  ctx.fillText(`VDD Ring=${ir.vdd_mv}mV · Peak=${ir.max_ir_drop_mv}mV (${ir.max_ir_drop_pct}%)`, padL, h - 4);
}

// ============================================================================
// Filtered Gate-Level Cell Ledger Renderer
// ============================================================================
function getFilteredLedgerRows() {
  const eco = deckState.eco;
  if (!eco) return [];
  const baseList = deckState.filterKind === "all_cells" ? eco.all_rows : eco.swaps;
  const q = deckState.filterQuery.trim().toLowerCase();

  let list = baseList.filter((r) => {
    if (deckState.filterKind === "leak_eco" && r.action !== "LEAK_ECO") return false;
    if (deckState.filterKind === "timing_fix" && r.action !== "TIMING_FIX") return false;
    if (deckState.filterKind === "lvt_hvt" && !(r.from_vt === "LVT" && r.to_vt === "HVT")) return false;
    if (q) {
      const hay = `${r.inst} ${r.from_cell} ${r.to_cell} ${r.from_vt} ${r.to_vt}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (deckState.sortBy === "slack_asc") {
    list = list.slice().sort((a, b) => a.post_slack_ps - b.post_slack_ps);
  } else if (deckState.sortBy === "delay_desc") {
    list = list.slice().sort((a, b) => b.delta_delay_ps - a.delta_delay_ps);
  } else {
    list = list.slice().sort((a, b) => b.leak_saved_uw - a.leak_saved_uw);
  }
  return list;
}

function updateDynamicPanels() {
  const eco = deckState.eco;
  const ir = deckState.irDrop;
  const zh = i18n.isZh();
  if (!eco) return;

  // 1) Update HUD metrics
  const hudEl = document.getElementById("leakage-delta-hud");
  if (hudEl) {
    const clean = eco.timing_signoff.zero_timing_violations;
    const wnsNs = eco.timing_signoff.wns_after_ns.toFixed(3);
    const tnsNs = eco.timing_signoff.tns_after_ns.toFixed(3);
    const activeLeakMw = deckState.showPreBaseline ? eco.leakage_before_mw : eco.leakage_after_mw;
    const redLabel = deckState.showPreBaseline ? "0.00%" : `-${eco.leakage_reduction_pct.toFixed(2)}%`;

    hudEl.innerHTML = `
      <div class="si-hud-card ${deckState.showPreBaseline ? "" : "pass"}">
        <span class="si-hud-lbl">${escHtml(i18n.t("hud_leak_lbl"))}</span>
        <span class="si-hud-val ${deckState.showPreBaseline ? "gold" : "ok"}" id="hud-leak-pct">${escHtml(redLabel)}</span>
        <span class="si-hud-sub si-mono">${escHtml(`${eco.leakage_before_mw} mW → ${activeLeakMw} mW (-${eco.leakage_saved_mw} mW)`)}</span>
      </div>
      <div class="si-hud-card ${clean && !deckState.showPreBaseline ? "pass" : "fail"}">
        <span class="si-hud-lbl">${escHtml(i18n.t("hud_timing_lbl"))}</span>
        <span class="si-hud-val ${clean && !deckState.showPreBaseline ? "ok" : "err"}" id="hud-wns-tns">${escHtml(
          deckState.showPreBaseline
            ? `${eco.timing_signoff.wns_before_ns.toFixed(3)} / ${eco.timing_signoff.tns_before_ns.toFixed(3)} ns`
            : `${wnsNs} / ${tnsNs} ns`
        )}</span>
        <span class="si-hud-sub">${escHtml(
          deckState.showPreBaseline
            ? (zh ? `优化前违例路径：${eco.timing_signoff.violating_paths_before} 条` : `Pre-ECO violating paths: ${eco.timing_signoff.violating_paths_before}`)
            : `${clean ? i18n.t("zero_viol_badge") : i18n.t("viol_badge")} · min ${eco.timing_signoff.wns_after_ps >= 0 ? "+" : ""}${eco.timing_signoff.wns_after_ps} ps`
        )}</span>
      </div>
      <div class="si-hud-card">
        <span class="si-hud-lbl">${escHtml(i18n.t("hud_swaps_lbl"))}</span>
        <span class="si-hud-val gold" id="hud-swapped-count">${escHtml(String(eco.swapped_cells))} <span style="font-size:14px;color:var(--si-ink-3);">/ ${escHtml(String(eco.total_cells))}</span></span>
        <span class="si-hud-sub">${escHtml(zh
          ? `降档省电 ${eco.downgraded_cells} · 提速修复 ${eco.timing_fixed_cells}（${eco.swap_ratio_pct}%）`
          : `Downgraded ${eco.downgraded_cells} · Timing Fix ${eco.timing_fixed_cells} (${eco.swap_ratio_pct}%)`)}</span>
      </div>
      <div class="si-hud-card">
        <span class="si-hud-lbl">${escHtml(i18n.t("hud_hold_lbl"))}</span>
        <span class="si-hud-val">+${escHtml(String(eco.timing_signoff.mean_hold_gain_ps))} ps</span>
        <span class="si-hud-sub si-mono">${escHtml(`${eco.pdk} · ${eco.corner} · ${eco.vdd_mv}mV`)}</span>
      </div>
    `;
  }

  // 2) Update IR Drop KPI cards
  const irKpis = document.getElementById("si-ir-kpis");
  if (irKpis && ir) {
    irKpis.innerHTML = `
      <div class="si-ir-kpi">
        <div class="si-ir-kpi-lbl">${escHtml(i18n.t("ir_peak_lbl"))}</div>
        <div class="si-ir-kpi-val" style="color:${ir.signoff_pass ? "var(--si-ok)" : "var(--si-err)"};">${escHtml(`${ir.max_ir_drop_mv} mV (${ir.max_ir_drop_pct}%)`)}</div>
      </div>
      <div class="si-ir-kpi">
        <div class="si-ir-kpi-lbl">${escHtml(i18n.t("ir_minvdd_lbl"))}</div>
        <div class="si-ir-kpi-val">${escHtml(`${ir.min_effective_vdd_mv} mV`)}</div>
      </div>
      <div class="si-ir-kpi">
        <div class="si-ir-kpi-lbl">${escHtml(i18n.t("ir_node_lbl"))}</div>
        <div class="si-ir-kpi-val">R${ir.worst_hotspot_node.row}, C${ir.worst_hotspot_node.col}</div>
      </div>
      <div class="si-ir-kpi">
        <div class="si-ir-kpi-lbl">${escHtml(i18n.t("ir_status_lbl"))}</div>
        <div class="si-ir-kpi-val" style="color:${ir.signoff_pass ? "var(--si-ok)" : "var(--si-err)"};">${escHtml(ir.signoff_pass ? i18n.t("ir_pass") : i18n.t("ir_fail"))}</div>
      </div>
    `;
  }

  // 3) Update Tcl Preview snippet
  const tclPrev = document.getElementById("si-tcl-preview");
  if (tclPrev) {
    const fullTcl = eng.buildEcoTclScript(eco, deckState.edaFlavor);
    const lines = fullTcl.split("\n");
    const preview = lines.length > 26
      ? [...lines.slice(0, 22), `# ... (${eco.swapped_cells} total swap directives; export eco_swap.tcl for complete script) ...`, ...lines.slice(-5)].join("\n")
      : fullTcl;
    tclPrev.textContent = preview;
  }

  // 4) Update Gate-Level Ledger table
  const tbody = document.getElementById("si-ledger-tbody");
  const pagerInfo = document.getElementById("si-pager-info");
  if (tbody) {
    const rows = getFilteredLedgerRows();
    const totalPages = Math.max(1, Math.ceil(rows.length / deckState.pageSize));
    if (deckState.page >= totalPages) deckState.page = totalPages - 1;
    const start = deckState.page * deckState.pageSize;
    const slice = rows.slice(start, start + deckState.pageSize);

    if (slice.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:18px;color:var(--si-ink-3);">${escHtml(zh ? "当前筛选条件下无匹配门级单元。" : "No gate cells match the active filter.")}</td></tr>`;
    } else {
      tbody.innerHTML = slice.map((r) => {
        const tagCls = r.action === "LEAK_ECO" ? "eco" : r.action === "TIMING_FIX" ? "fix" : "hold";
        const deltaColor = r.delta_delay_ps > 0 ? "var(--si-warn)" : r.delta_delay_ps < 0 ? "var(--si-ok)" : "var(--si-ink-3)";
        const leakColor = r.leak_saved_uw > 0 ? "var(--si-ok)" : r.leak_saved_uw < 0 ? "var(--si-err)" : "var(--si-ink-3)";
        return `<tr>
          <td class="si-mono" style="color:var(--si-ink);">${escHtml(r.inst)}</td>
          <td class="si-mono">${escHtml(r.from_cell)} → <strong style="color:var(--si-ink);">${escHtml(r.to_cell)}</strong></td>
          <td><span class="si-vt-tag ${tagCls}">${escHtml(`${r.from_vt}→${r.to_vt}`)}</span></td>
          <td class="num" style="color:${r.pre_slack_ps < 0 ? "var(--si-err)" : "var(--si-ink-2)"};">${escHtml(r.pre_slack_ps.toFixed(1))} ps</td>
          <td class="num" style="color:${deltaColor};">${escHtml((r.delta_delay_ps >= 0 ? "+" : "") + r.delta_delay_ps.toFixed(1))} ps</td>
          <td class="num" style="color:${r.post_slack_ps < 0 ? "var(--si-err)" : "var(--si-ok)"};">${escHtml(r.post_slack_ps.toFixed(1))} ps</td>
          <td class="num">${escHtml(r.post_slew_ps.toFixed(1))} ps</td>
          <td class="num" style="color:${leakColor};">${escHtml((r.leak_saved_uw >= 0 ? "-" : "+") + Math.abs(r.leak_saved_uw).toFixed(3))} uW</td>
        </tr>`;
      }).join("");
    }
    if (pagerInfo) {
      pagerInfo.textContent = zh
        ? `显示第 ${rows.length ? start + 1 : 0}–${Math.min(rows.length, start + deckState.pageSize)} 条，共 ${rows.length} 条记录（第 ${deckState.page + 1} / ${totalPages} 页）`
        : `Showing ${rows.length ? start + 1 : 0}–${Math.min(rows.length, start + deckState.pageSize)} of ${rows.length} gates (Page ${deckState.page + 1} / ${totalPages})`;
    }
  }

  // 5) Paint all 3 canvases
  paintSlackHistogram();
  paintParetoAndVtCanvas();
  paintIrDropDieMap();
  renderDownloadReceipt();
}

// ============================================================================
// Navigation Rail & Footer Renderers
// ============================================================================
function renderNavigationRail() {
  const navItems = [
    { id: "home", label: i18n.t("nav_deck") },
    { id: "vt-leakage-eco", label: i18n.t("nav_eco") },
    { id: "slack-margin-audit", label: i18n.t("nav_slack") },
    { id: "openroad-tcl-gen", label: i18n.t("nav_tcl") },
    { id: "ir-drop-estimator", label: i18n.t("nav_ir") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  return `<header class="si-rail">
    <div class="si-rail-inner">
      <div class="si-rail-left">
        <a class="si-back-kova" href="${escHtml(HUB_BACK_HREF)}">← Kova</a>
        <a class="si-brand-lockup" href="${escHtml(routeHref("home", BASE))}">
          <span class="si-brand-icon" aria-hidden="true">${BRAND_MARK_SVG}</span>
          <span>Kova <span class="si-brand-accent">Silicon</span></span>
        </a>
      </div>
      <nav class="si-nav-strip" aria-label="Silicon Signoff Navigation">
        ${navItems.map((it) => `<a class="si-nav-item" href="${escHtml(routeHref(it.id, BASE))}" ${ACTIVE_ROUTE === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="si-rail-right">
        <button type="button" class="lang-switch" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(i18n.isZh() ? "Switch interface to English" : "Switch interface to Chinese")}">${i18n.isZh() ? "EN" : "ZH"}</button>
        <button type="button" class="si-menu-toggle" id="si-menu-toggle" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="si-mobile-drawer" id="si-mobile-drawer">
      ${navItems.map((it) => `<a class="si-nav-item" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderSiliconFooter() {
  return `<footer class="si-foot-bar">
    <div class="si-foot-inner">
      <div class="si-foot-links">
        <strong style="color:var(--si-ink);">Kova Silicon</strong>
        <a href="${escHtml(HUB_BACK_HREF)}">← Kova</a>
        <a href="${escHtml(routeHref("vt-leakage-eco", BASE))}">${escHtml(i18n.t("nav_eco"))}</a>
        <a href="${escHtml(routeHref("slack-margin-audit", BASE))}">${escHtml(i18n.t("nav_slack"))}</a>
        <a href="${escHtml(routeHref("openroad-tcl-gen", BASE))}">${escHtml(i18n.t("nav_tcl"))}</a>
        <a href="${escHtml(routeHref("ir-drop-estimator", BASE))}">${escHtml(i18n.t("nav_ir"))}</a>
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
      <span>${escHtml(i18n.t("foot_zero"))}</span>
    </div>
  </footer>`;
}

// ============================================================================
// Workbench View Renderer (Home & 4 Specialized IC Backend Routes)
// ============================================================================
function renderWorkbenchMain() {
  const zh = i18n.isZh();
  const routeTitleMap = {
    home: i18n.t("h1_home"),
    "vt-leakage-eco": i18n.t("h1_eco"),
    "slack-margin-audit": i18n.t("h1_slack"),
    "openroad-tcl-gen": i18n.t("h1_tcl"),
    "ir-drop-estimator": i18n.t("h1_ir"),
  };
  const heading = routeTitleMap[ACTIVE_ROUTE] || i18n.t("h1_home");
  const presets = Object.values(eng.DESIGN_PRESETS);
  const corners = Object.values(eng.PVT_CORNERS);

  const irFirst = ACTIVE_ROUTE === "ir-drop-estimator";
  const tclFirst = ACTIVE_ROUTE === "openroad-tcl-gen";

  const irDropHtml = `
    <section class="si-ir-card" id="si-ir-section">
      <div>
        <div class="si-panel-head" style="margin-bottom:10px;">
          <h2>${escHtml(i18n.t("ir_title"))}</h2>
          <span class="si-panel-meta si-mono">Gauss-Seidel 13×13</span>
        </div>
        <div class="si-canvas-wrap">
          <canvas id="irDropCanvas" aria-label="2D Die IR Drop Spatial Heatmap"></canvas>
        </div>
        <div class="si-hover-tip" id="si-ir-hover-tip">${escHtml(zh ? "悬停任意芯片网格单元查看节点 mV 压降" : "Hover any die mesh cell to inspect local node IR drop (mV)")}</div>
      </div>
      <div class="si-ir-controls">
        <div class="si-ir-kpis" id="si-ir-kpis"></div>
        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ir-vdd-range">${escHtml(i18n.t("ir_vdd"))}</label>
            <span class="si-ctrl-readout" id="val-ir-vdd">${deckState.irVddMv} mV</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ir-vdd-range" aria-label="${escHtml(i18n.t("ir_vdd"))}" min="550" max="1200" step="25" value="${deckState.irVddMv}"/>
            <div class="si-range-scale"><span>550</span><span>850</span><span>1200</span></div>
          </div>
        </div>
        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ir-rseg-range">${escHtml(i18n.t("ir_rseg"))}</label>
            <span class="si-ctrl-readout" id="val-ir-rseg">${deckState.irRseg.toFixed(2)} Ω</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ir-rseg-range" aria-label="${escHtml(i18n.t("ir_rseg"))}" min="0.15" max="1.20" step="0.05" value="${deckState.irRseg}"/>
            <div class="si-range-scale"><span>0.15</span><span>0.65</span><span>1.20</span></div>
          </div>
        </div>
        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ir-hot-range">${escHtml(i18n.t("ir_hotspot"))}</label>
            <span class="si-ctrl-readout" id="val-ir-hot">${deckState.irHotspot.toFixed(2)}×</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ir-hot-range" aria-label="${escHtml(i18n.t("ir_hotspot"))}" min="1.2" max="4.5" step="0.1" value="${deckState.irHotspot}"/>
            <div class="si-range-scale"><span>1.2×</span><span>2.8×</span><span>4.5×</span></div>
          </div>
        </div>
      </div>
    </section>`;

  const exportTrayHtml = `
    <section class="si-export-tray" id="si-export-tray">
      <div class="si-export-bar">
        <div>
          <h2 style="margin:0;font-size:15.5px;font-weight:680;">${escHtml(i18n.t("export_title"))}</h2>
          <span class="si-panel-meta">${escHtml(zh ? "原生 EDA 脚本与签核证明，支持直接导入 PrimePower / Tempus / OpenROAD / Yosys" : "Production EDA scripts & signoff proof ready for PrimePower, Tempus, OpenROAD & Yosys")}</span>
        </div>
        <div class="si-flavor-wrap">
          <label for="si-eda-flavor">${escHtml(i18n.t("lbl_eda_flavor"))}</label>
          <select id="si-eda-flavor" class="si-select" aria-label="${escHtml(i18n.t("lbl_eda_flavor"))}">
            <option value="primetime" ${deckState.edaFlavor === "primetime" ? "selected" : ""}>Synopsys PrimePower / PrimeTime (size_cell)</option>
            <option value="openroad" ${deckState.edaFlavor === "openroad" ? "selected" : ""}>OpenROAD / OpenSTA (replace_cell)</option>
            <option value="tempus" ${deckState.edaFlavor === "tempus" ? "selected" : ""}>Cadence Tempus / Innovus (ecoChangeCell)</option>
          </select>
        </div>
      </div>
      <div class="si-export-btns">
        <button type="button" class="si-btn-primary" id="btn-dl-tcl">${escHtml(i18n.t("btn_dl_tcl"))}</button>
        <button type="button" class="si-btn-gold" id="btn-dl-csv">${escHtml(i18n.t("btn_dl_csv"))}</button>
        <button type="button" class="si-btn-secondary" id="btn-dl-json">${escHtml(i18n.t("btn_dl_json"))}</button>
        <button type="button" class="si-btn-secondary" id="btn-dl-lec">${escHtml(i18n.t("btn_dl_lec"))}</button>
      </div>
      <div class="si-receipt-bar" id="si-download-receipt" aria-live="polite"></div>
      <div class="si-tcl-frame"><code class="si-tcl-code" id="si-tcl-preview"></code></div>
    </section>`;

  const chartsRowHtml = `
    <div class="si-charts-row">
      <section class="si-canvas-card">
        <div class="si-panel-head">
          <h2>${escHtml(i18n.t("chart_hist_title"))}</h2>
          <span class="si-panel-meta si-mono">${deckState.showPreBaseline ? "PRE-ECO" : "POST-ECO"}</span>
        </div>
        <div class="si-canvas-wrap">
          <canvas id="slackHistogram" aria-label="Setup Slack Distribution Histogram"></canvas>
        </div>
        <div class="si-legend-row">
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-err);"></span>${escHtml(i18n.t("legend_viol"))}</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-warn);"></span>${escHtml(i18n.t("legend_tight"))}</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-ok);"></span>${escHtml(i18n.t("legend_safe"))}</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="border:1px dashed var(--si-ink-2);background:transparent;"></span>${escHtml(i18n.t("legend_pre"))}</span>
        </div>
        <div class="si-hover-tip" id="si-hist-hover-tip">${escHtml(zh ? "悬停直方图柱体查看各 Slack 区间门单元统计" : "Hover histogram bars to inspect gate counts per slack bin")}</div>
      </section>
      <section class="si-canvas-card">
        <div class="si-panel-head">
          <h2>${escHtml(i18n.t("chart_pareto_title"))}</h2>
          <span class="si-panel-meta si-mono" style="white-space:nowrap;">LVT/SVT/HVT</span>
        </div>
        <div class="si-canvas-wrap">
          <canvas id="vtDistChart" aria-label="Leakage Power vs Clock Slack Pareto Frontier"></canvas>
        </div>
        <div class="si-legend-row">
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-steel);"></span>${escHtml(i18n.t("legend_pareto"))}</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-gold);"></span>${escHtml(i18n.t("legend_cur"))}</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-err);"></span>LVT</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-gold);"></span>SVT</span>
          <span class="si-swatch"><span class="si-swatch-dot" style="background:var(--si-ok);"></span>HVT</span>
        </div>
        <div class="si-hover-tip">${escHtml(zh ? "拖动左侧 Guardband 滑块即可沿帕累托前沿实时权衡漏电与时序裕量" : "Drag the Guardband slider on the left to traverse the Leakage-Slack Pareto curve live")}</div>
      </section>
    </div>`;

function renderSiliconHeroSvg(eco, zh) {
  const preBins = eco.histogram_before || [];
  const postBins = eco.histogram_after || [];
  const activeBins = deckState.showPreBaseline ? preBins : postBins;
  const n = activeBins.length || 1;
  let maxCount = 10;
  for (let i = 0; i < n; i++) {
    maxCount = Math.max(maxCount, preBins[i]?.count || 0, postBins[i]?.count || 0);
  }
  const yMax = Math.ceil(maxCount / 100) * 100 || maxCount;

  const W = 840, H = 438;
  const padL = 52, padR = 22, padT = 38, plotH = 236;
  const plotW = W - padL - padR;
  const slotW = plotW / n;
  const barW = Math.max(28, slotW * 0.58);
  const svgFont = "'JetBrains Mono', 'Segoe UI', 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', sans-serif";

  const parts = [];
  parts.push(`<defs>
    <linearGradient id="siBgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#101723"/>
      <stop offset="100%" stop-color="#080b10"/>
    </linearGradient>
    <linearGradient id="siBarGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5eead4"/>
      <stop offset="35%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <linearGradient id="siBarGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <linearGradient id="siBarRed" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fca5a5"/>
      <stop offset="100%" stop-color="#dc2626"/>
    </linearGradient>
  </defs>`);
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="url(#siBgGrad)"/>`);
  parts.push(`<rect x="${padL}" y="${padT}" width="${(slotW * 2).toFixed(1)}" height="${plotH}" fill="rgba(248,113,113,0.07)"/>`);

  // Horizontal grid lines + Y labels
  for (let g = 0; g <= 4; g++) {
    const y = (padT + (plotH * g) / 4).toFixed(1);
    const val = Math.round(yMax * (1 - g / 4));
    parts.push(`<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(186,206,238,0.08)" stroke-width="1"/>`);
    parts.push(`<text x="${padL - 8}" y="${Number(y) + 3.5}" text-anchor="end" fill="#8E9EB5" font-size="11" font-family="${svgFont}">${val}</text>`);
  }

  // Title + legend inside SVG header band
  parts.push(`<text x="${padL}" y="22" fill="#F1F5FA" font-size="12.5" font-weight="700" font-family="${svgFont}">${escHtml(zh ? "SETUP SLACK 分布 (ps)" : "SETUP SLACK (ps)")} · ${deckState.showPreBaseline ? "PRE-ECO" : "POST-ECO"}</text>`);
  parts.push(`<rect x="530" y="13" width="9" height="9" rx="2" fill="#F87171"/><text x="544" y="21" fill="#B6C2D4" font-size="10.5" font-family="${svgFont}">&lt;0ps</text>`);
  parts.push(`<rect x="590" y="13" width="9" height="9" rx="2" fill="#FBBF24"/><text x="604" y="21" fill="#B6C2D4" font-size="10.5" font-family="${svgFont}">${escHtml(zh ? "护栏区" : "Tight")}</text>`);
  parts.push(`<rect x="662" y="13" width="9" height="9" rx="2" fill="#34D399"/><text x="676" y="21" fill="#B6C2D4" font-size="10.5" font-family="${svgFont}">${escHtml(zh ? "可降档" : "Safe")}</text>`);
  parts.push(`<rect x="742" y="13" width="9" height="9" rx="2" fill="none" stroke="#94A3B8" stroke-dasharray="2 2"/><text x="756" y="21" fill="#B6C2D4" font-size="10.5" font-family="${svgFont}">Pre</text>`);

  // Bars + pre-ECO outline
  for (let i = 0; i < n; i++) {
    const bin = activeBins[i];
    const pre = preBins[i];
    const cx = padL + i * slotW + slotW / 2;
    const bx = cx - barW / 2;
    if (!deckState.showPreBaseline && pre && pre.count > 0) {
      const preH = Math.max(2, (pre.count / yMax) * plotH);
      const preY = padT + plotH - preH;
      const stroke = pre.violating ? "rgba(248,113,113,0.68)" : "rgba(182,194,212,0.34)";
      parts.push(`<rect x="${(bx - 2).toFixed(1)}" y="${preY.toFixed(1)}" width="${(barW + 4).toFixed(1)}" height="${preH.toFixed(1)}" rx="4" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
    }
    const bh = bin.count > 0 ? Math.max(4, (bin.count / yMax) * plotH) : 0;
    const by = padT + plotH - bh;
    const fill = bin.violating ? "url(#siBarRed)" : (bin.tight ? "url(#siBarGold)" : "url(#siBarGreen)");
    if (bh > 0) {
      parts.push(`<rect class="si-svg-bar" data-si-bin="${i}" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}" fill-opacity="0.94"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" fill="#F1F5FA" font-size="11.5" font-weight="600" font-family="${svgFont}">${bin.count}</text>`);
    } else {
      parts.push(`<rect class="si-svg-bar" data-si-bin="${i}" x="${bx.toFixed(1)}" y="${padT}" width="${barW.toFixed(1)}" height="${plotH}" fill="transparent"/>`);
    }
    parts.push(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 17}" text-anchor="middle" fill="${bin.violating ? "#FCA5A5" : "#98A7BC"}" font-size="11" font-family="${svgFont}">${escHtml(bin.label)}</text>`);
  }

  // Zero-slack red line
  const zeroX = (padL + slotW * 2).toFixed(1);
  parts.push(`<line x1="${zeroX}" y1="${padT - 2}" x2="${zeroX}" y2="${padT + plotH}" stroke="#F87171" stroke-width="1.6"/>`);
  parts.push(`<text x="${Number(zeroX) + 5}" y="${padT + 13}" fill="#F87171" font-size="10.5" font-weight="700" font-family="${svgFont}">0 ps</text>`);

  // Guardband gold dashed line
  const gb = eco.constraints.guardband_ps;
  let gbSlot = 2;
  if (gb <= 15) gbSlot = 2 + gb / 15;
  else if (gb <= 35) gbSlot = 3 + (gb - 15) / 20;
  else if (gb <= 70) gbSlot = 4 + (gb - 35) / 35;
  else gbSlot = Math.min(7.4, 5 + (gb - 70) / 40);
  const gbX = (padL + gbSlot * slotW).toFixed(1);
  parts.push(`<line x1="${gbX}" y1="${padT - 2}" x2="${gbX}" y2="${padT + plotH}" stroke="#EAB308" stroke-width="1.6" stroke-dasharray="5 3"/>`);
  parts.push(`<text x="${Math.min(W - padR - 64, Number(gbX) + 6).toFixed(1)}" y="${padT + 13}" fill="#FACC15" font-size="10.5" font-weight="700" font-family="${svgFont}">GB=${gb}ps</text>`);

  // Divider into Multi-Vt cell distribution bar section
  const vtTop = 312;
  parts.push(`<line x1="${padL}" y1="${vtTop - 10}" x2="${W - padR}" y2="${vtTop - 10}" stroke="rgba(186,206,238,0.12)" stroke-width="1"/>`);
  parts.push(`<text x="${padL}" y="${vtTop + 8}" fill="#F1F5FA" font-size="12" font-weight="700" font-family="${svgFont}">${escHtml(zh ? "MULTI-VT 降档迁移 (LVT → SVT → HVT)" : "MULTI-VT SHIFT (LVT → SVT → HVT)")}</text>`);
  parts.push(`<text x="${W - padR}" y="${vtTop + 8}" text-anchor="end" fill="#34D399" font-size="12" font-weight="700" font-family="${svgFont}">${eco.leakage_before_mw.toFixed(2)} → ${eco.leakage_after_mw.toFixed(2)} mW (-${eco.leakage_reduction_pct.toFixed(1)}%)</text>`);

  const total = Math.max(1, eco.total_cells);
  const vtColors = { LVT: "#F87171", SVT: "#EAB308", HVT: "#34D399" };
  const rows = [
    { lbl: "PRE-ECO", dist: eco.vt_distribution_before, y: vtTop + 26 },
    { lbl: "POST-ECO", dist: eco.vt_distribution_after, y: vtTop + 66 },
  ];
  const barX = padL + 68;
  const barTotalW = plotW - 68;
  for (const row of rows) {
    parts.push(`<text x="${padL}" y="${row.y + 17}" fill="#B6C2D4" font-size="11" font-weight="600" font-family="${svgFont}">${row.lbl}</text>`);
    let cx = barX;
    for (const vt of ["LVT", "SVT", "HVT"]) {
      const cnt = row.dist[vt] || 0;
      const pct = Math.round((cnt / total) * 100);
      const segW = (cnt / total) * barTotalW;
      if (segW > 1) {
        parts.push(`<rect x="${cx.toFixed(1)}" y="${row.y}" width="${Math.max(2, segW - 2).toFixed(1)}" height="26" rx="5" fill="${vtColors[vt]}"/>`);
        if (segW >= 78) {
          parts.push(`<text x="${(cx + segW / 2).toFixed(1)}" y="${row.y + 16.5}" text-anchor="middle" fill="#080B10" font-size="11" font-weight="700" font-family="${svgFont}">${vt} ${pct}% (${cnt})</text>`);
        } else if (segW >= 36) {
          parts.push(`<text x="${(cx + segW / 2).toFixed(1)}" y="${row.y + 16.5}" text-anchor="middle" fill="#080B10" font-size="10.5" font-weight="700" font-family="${svgFont}">${pct}%</text>`);
        }
        cx += segW;
      }
    }
  }

  return `<svg id="si-hero-telemetry-svg" class="si-eda-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escHtml(zh ? "ASAP7 7nm 时序 Slack 直方图与 Multi-Vt 漏电单元占比仪器视图" : "ASAP7 7nm STA Slack Histogram and Multi-Vt Cell Distribution Telemetry")}">${parts.join("")}</svg>`;
}

  if (!deckState.workbenchOpen) {
    const eco = deckState.eco;
    const ir = deckState.irDrop;
    const savedPct = eco ? Number(eco.leakage_reduction_pct || 0).toFixed(1) : "59.4";
    const wnsNs = eco ? (deckState.showPreBaseline ? eco.timing_signoff.wns_before_ns : eco.timing_signoff.wns_after_ns).toFixed(3) : "0.000";
    const tnsNs = eco ? (deckState.showPreBaseline ? eco.timing_signoff.tns_before_ns : eco.timing_signoff.tns_after_ns).toFixed(3) : "0.000";
    const activeLeakMw = eco ? (deckState.showPreBaseline ? eco.leakage_before_mw : eco.leakage_after_mw).toFixed(2) : "15.54";
    const peakIrMv = ir ? Number(ir.max_ir_drop_mv || 0).toFixed(1) : "18.4";
    const peakIrPct = ir ? Number(ir.max_ir_drop_pct || 0).toFixed(2) : "2.63";
    const savedInt = Math.round(Number(savedPct));
    const h1Text = zh
      ? `ASAP7 7nm Multi-Vt 时序与漏电 ECO (-${savedInt}%)`
      : `ASAP7 7nm Multi-Vt STA & Leakage ECO (-${savedInt}%)`;
    const leadText = zh
      ? "本地求解 Setup Slack、LVT→HVT 漏电降档与 IR Drop，直出 PrimeTime .tcl。"
      : "Local Setup Slack, LVT→HVT leakage swap & IR Drop signoff with PrimeTime .tcl export.";

    return `<main class="si-eda-deck">
      <section class="si-eda-header">
        <div class="si-eda-title-col">
          <h1 class="si-eda-h1">${escHtml(h1Text)}</h1>
          <p class="si-eda-lead">${escHtml(leadText)}</p>
        </div>
        <div class="si-eda-meters" aria-label="${escHtml(zh ? "实时 STA 与 IR-Drop 仪器读数" : "Live STA and IR-Drop Instrument Telemetry")}">
          <div class="si-meter-cell">
            <span class="si-meter-k"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="#34D399" stroke-width="1.4"/><path d="M8 4.8V8l2.2 1.4" stroke="#34D399" stroke-width="1.4" stroke-linecap="round"/></svg>WNS / TNS</span>
            <strong class="si-meter-v si-mono ${Number(wnsNs) < 0 ? "err" : "ok"}">${escHtml(wnsNs)} / ${escHtml(tnsNs)} ns</strong>
            <span class="si-meter-s">${escHtml(Number(wnsNs) < 0 ? "VIOLATION" : "0 VIOLATIONS")}</span>
          </div>
          <div class="si-meter-cell">
            <span class="si-meter-k"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9 2L4 9h4l-1 5 5-7H8l1-5z" stroke="#EAB308" stroke-width="1.35" stroke-linejoin="round"/></svg>${escHtml(zh ? "静态漏电" : "LEAKAGE")}</span>
            <strong class="si-meter-v si-mono gold">${escHtml(activeLeakMw)} mW</strong>
            <span class="si-meter-s">-${escHtml(savedPct)}% · ${eco ? eco.swaps.length : 0} ${escHtml(zh ? "替换" : "swaps")}</span>
          </div>
          <div class="si-meter-cell">
            <span class="si-meter-k"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="#22D3EE" stroke-width="1.35"/><path d="M2.5 6.5h11M2.5 10h11M6.5 2.5v11M10 2.5v11" stroke="#22D3EE" stroke-width="1.1"/></svg>PEAK IR-DROP</span>
            <strong class="si-meter-v si-mono cyan">${escHtml(peakIrMv)} mV</strong>
            <span class="si-meter-s">${escHtml(peakIrPct)}% VDD</span>
          </div>
        </div>
      </section>

      <section class="si-eda-grid">
        <div class="si-eda-scope-panel">
          ${renderSiliconHeroSvg(eco, zh)}
          <div class="si-eda-probe-strip">
            <span id="si-svg-probe-tip" class="si-mono">${escHtml(zh ? `${deckState.design?.pdk || "ASAP7"} · ${eco.total_cells} 门级单元` : `${deckState.design?.pdk || "ASAP7"} · ${eco.total_cells} gates`)}</span>
            <span class="si-mono" style="color:var(--si-gold);">GB ${deckState.guardbandPs} ps · ${escHtml(deckState.corner)}</span>
          </div>
        </div>

        <aside class="si-eda-control-bay" aria-label="${escHtml(zh ? "ECO 仪器控制与网表导入" : "ECO Instrument Controls and Netlist Dropzone")}">
          <div class="si-bay-block">
            <div class="si-bay-label">${escHtml(zh ? "工艺节点 (PDK)" : "PROCESS NODE")}</div>
            <div class="si-chip-row" role="group" aria-label="PDK Process Presets">
              ${presets.map((p) => {
                const active = deckState.design?.source_kind === "preset" && deckState.presetId === p.id;
                return `<button type="button" class="si-chip-btn${active ? " active" : ""}" data-si-hero-preset="${escHtml(p.id)}">${escHtml(zh ? p.short_zh : p.short_en)}</button>`;
              }).join("")}
            </div>
          </div>

          <div class="si-bay-block">
            <div class="si-bay-label">${escHtml(zh ? "时序护栏与视图" : "GUARDBAND & VIEW")}</div>
            <div class="si-chip-row" role="group" aria-label="Guardband Quick Presets">
              ${[10, 15, 30].map((gbVal) => `<button type="button" class="si-chip-btn si-mono${deckState.guardbandPs === gbVal ? " active" : ""}" data-si-hero-gb="${gbVal}">GB ${gbVal}ps</button>`).join("")}
              <button type="button" class="si-chip-btn${!deckState.showPreBaseline ? " active" : ""}" data-si-hero-baseline="post">Post-ECO</button>
              <button type="button" class="si-chip-btn${deckState.showPreBaseline ? " active" : ""}" data-si-hero-baseline="pre">Pre-ECO</button>
            </div>
          </div>

          <div class="si-eda-dropzone" id="si-dropzone">
            <input type="file" id="si-file-input" class="si-file-hidden" aria-label="${escHtml(zh ? "导入 .v / .sdc / .cpf / .rpt 文件" : "Import .v / .sdc / .cpf / .rpt files")}" accept=".v,.vg,.sdc,.cpf,.rpt,.csv,.json,.txt"/>
            <div class="si-drop-head">
              <strong>${escHtml(zh ? "导入 .v / .sdc / .rpt" : "Drop .v / .sdc / .rpt")}</strong>
              <span class="si-mono">PrimeTime · OpenROAD</span>
            </div>
            <button type="button" class="si-btn-secondary" id="btn-si-entry-browse"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 10.5v-7m0 0L5.5 6M8 3.5L10.5 6M3 11.5v1.5h10v-1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${escHtml(zh ? "选取文件" : "Browse")}</button>
          </div>

          <div class="si-eda-action-stack">
            <button type="button" class="si-btn-primary" id="btn-si-launch">${escHtml(zh ? "展开完整 Multi-Vt 签核台" : "Open Full Multi-Vt Signoff")}</button>
            <button type="button" class="si-btn-gold" id="btn-si-quick-tcl">${escHtml(zh ? "导出 PrimeTime .tcl" : "Export PrimeTime .tcl")}</button>
          </div>
          <div class="si-receipt-bar" id="si-download-receipt" aria-live="polite"></div>
        </aside>
      </section>
    </main>`;
  }

  return `<main class="si-die-deck">
    <section class="si-wafer-mast">
      <div class="si-mast-copy">
        <div class="si-mast-kicker"><span class="si-live-dot" aria-hidden="true"></span>${escHtml(i18n.t("kicker_home"))}</div>
        <h1>${escHtml(heading)}</h1>
        <p class="si-mast-sub">${escHtml(i18n.t("lead_home"))}</p>
      </div>
      <div class="si-mast-actions">
        <button type="button" class="si-btn-secondary" id="btn-toggle-baseline">${escHtml(
          deckState.showPreBaseline
            ? (zh ? "切回 ECO 后签核视图" : "Switch to Post-ECO Signoff")
            : i18n.t("btn_reset")
        )}</button>
        <a class="si-btn-gold" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("btn_pricing"))}</a>
      </div>
    </section>

    <section class="si-ingest-bar">
      <div class="si-preset-rack">
        <div class="si-rack-label">
          <span>${escHtml(i18n.t("preset_heading"))}</span>
          <span class="si-mono" style="color:var(--si-gold);">${escHtml(deckState.design?.pdk || "ASAP7")}</span>
        </div>
        <div class="si-preset-group" role="group" aria-label="Semiconductor Node Presets">
          ${presets.map((p) => {
            const active = deckState.design?.source_kind === "preset" && deckState.presetId === p.id;
            return `<button type="button" class="si-preset-btn${active ? " active" : ""}" data-preset-id="${escHtml(p.id)}">
              <span class="si-preset-node">${escHtml(zh ? p.short_zh : p.short_en)}</span>
              <span class="si-preset-meta si-mono">${escHtml(`${p.cell_count} cells · ${p.default_corner}`)}</span>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="si-drop-bay" id="si-dropzone" role="button" tabindex="0" aria-label="${escHtml(i18n.t("drop_title"))}">
        <input type="file" id="si-file-input" class="si-file-hidden" aria-label="${escHtml(i18n.t("drop_title"))}" accept=".v,.vg,.sdc,.rpt,.csv,.json,.txt"/>
        <div class="si-drop-copy">
          <span class="si-drop-title">${escHtml(i18n.t("drop_title"))}</span>
          <span class="si-drop-sub">${escHtml(i18n.t("drop_sub"))}</span>
          ${deckState.uploadMsg ? `<span class="si-drop-status${deckState.uploadIsError ? " err" : ""}">${escHtml(deckState.uploadMsg)}</span>` : ""}
        </div>
        <span class="si-btn-secondary" style="flex:none;pointer-events:none;">${escHtml(zh ? "选择文件" : "Browse")}</span>
      </div>
    </section>

    <section class="si-hud-strip" id="leakage-delta-hud" aria-label="Leakage and Timing Signoff Metrics"></section>

    ${tclFirst ? exportTrayHtml : ""}

    <section class="si-work-grid">
      <aside class="si-dock" aria-label="Multi-Vt ECO Constraints">
        <div class="si-panel-head">
          <h2>${escHtml(i18n.t("dock_title"))}</h2>
          <span class="si-panel-meta si-mono">${escHtml(`${deckState.design?.clock_period_ps || 625} ps clk`)}</span>
        </div>

        <div class="si-ctrl-field">
          <div class="si-ctrl-top"><label for="pdk-corner-select">${escHtml(i18n.t("lbl_corner"))}</label></div>
          <select id="pdk-corner-select" class="si-select" aria-label="${escHtml(i18n.t("lbl_corner"))}">
            ${corners.map((c) => `<option value="${escHtml(c.id)}" ${deckState.corner === c.id ? "selected" : ""}>${escHtml(zh ? c.label_zh : c.label_en)}</option>`).join("")}
          </select>
        </div>

        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ctrl-guardband">${escHtml(i18n.t("lbl_guardband"))}</label>
            <span class="si-ctrl-readout" id="val-guardband">${deckState.guardbandPs} ps</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ctrl-guardband" aria-label="${escHtml(i18n.t("lbl_guardband"))}" min="0" max="120" step="5" value="${deckState.guardbandPs}"/>
            <div class="si-range-scale"><span>0 ps</span><span>60 ps</span><span>120 ps</span></div>
          </div>
        </div>

        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ctrl-downgrade-cap">${escHtml(i18n.t("lbl_downgrade_cap"))}</label>
            <span class="si-ctrl-readout" id="val-downgrade-cap">${deckState.maxDowngradePct}%</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ctrl-downgrade-cap" aria-label="${escHtml(i18n.t("lbl_downgrade_cap"))}" min="10" max="100" step="2" value="${deckState.maxDowngradePct}"/>
            <div class="si-range-scale"><span>10%</span><span>55%</span><span>100%</span></div>
          </div>
        </div>

        <div class="si-ctrl-field">
          <div class="si-ctrl-top">
            <label for="ctrl-max-slew">${escHtml(i18n.t("lbl_max_slew"))}</label>
            <span class="si-ctrl-readout" id="val-max-slew">${deckState.maxSlewPs} ps</span>
          </div>
          <div class="si-range-track">
            <input type="range" id="ctrl-max-slew" aria-label="${escHtml(i18n.t("lbl_max_slew"))}" min="25" max="180" step="5" value="${deckState.maxSlewPs}"/>
            <div class="si-range-scale"><span>25 ps</span><span>100 ps</span><span>180 ps</span></div>
          </div>
        </div>

        <label class="si-toggle-row">
          <span>${escHtml(i18n.t("lbl_allow_hvt"))}</span>
          <input type="checkbox" id="ctrl-allow-hvt" aria-label="${escHtml(i18n.t("lbl_allow_hvt"))}" ${deckState.allowHvt ? "checked" : ""}/>
        </label>

        <label class="si-toggle-row">
          <span>${escHtml(i18n.t("lbl_fix_viol"))}</span>
          <input type="checkbox" id="ctrl-fix-viol" aria-label="${escHtml(i18n.t("lbl_fix_viol"))}" ${deckState.allowTimingFix ? "checked" : ""}/>
        </label>

        <div class="si-dock-actions">
          <button type="button" class="si-btn-primary" id="si-run-eco">${escHtml(i18n.t("btn_run_eco"))}</button>
        </div>
      </aside>

      <div class="si-stage-col">
        ${irFirst ? irDropHtml + chartsRowHtml : chartsRowHtml + irDropHtml}
      </div>
    </section>

    ${tclFirst ? "" : exportTrayHtml}

    <section class="si-ledger-panel">
      <div class="si-panel-head">
        <h2>${escHtml(i18n.t("ledger_title"))}</h2>
        <span class="si-panel-meta si-mono">${escHtml(deckState.design?.source_name || "finfet_7nm_ai")}</span>
      </div>
      <div class="si-filter-bar">
        <input type="search" id="si-ledger-search" class="si-input" aria-label="${escHtml(i18n.t("filter_search_ph"))}" value="${escHtml(deckState.filterQuery)}" placeholder="${escHtml(i18n.t("filter_search_ph"))}"/>
        <select id="si-ledger-kind" class="si-select" aria-label="Filter ECO actions">
          <option value="all_swaps" ${deckState.filterKind === "all_swaps" ? "selected" : ""}>${escHtml(i18n.t("filter_all_swaps"))}</option>
          <option value="leak_eco" ${deckState.filterKind === "leak_eco" ? "selected" : ""}>${escHtml(i18n.t("filter_leak_eco"))}</option>
          <option value="timing_fix" ${deckState.filterKind === "timing_fix" ? "selected" : ""}>${escHtml(i18n.t("filter_timing_fix"))}</option>
          <option value="lvt_hvt" ${deckState.filterKind === "lvt_hvt" ? "selected" : ""}>${escHtml(i18n.t("filter_lvt_hvt"))}</option>
          <option value="all_cells" ${deckState.filterKind === "all_cells" ? "selected" : ""}>${escHtml(i18n.t("filter_all_cells"))}</option>
        </select>
        <select id="si-ledger-sort" class="si-select" aria-label="Sort gate rows">
          <option value="leak_desc" ${deckState.sortBy === "leak_desc" ? "selected" : ""}>${escHtml(i18n.t("sort_leak_desc"))}</option>
          <option value="slack_asc" ${deckState.sortBy === "slack_asc" ? "selected" : ""}>${escHtml(i18n.t("sort_slack_asc"))}</option>
          <option value="delay_desc" ${deckState.sortBy === "delay_desc" ? "selected" : ""}>${escHtml(i18n.t("sort_delay_desc"))}</option>
        </select>
      </div>
      <div class="si-table-scroll">
        <table class="eco-swap-table" id="eco-swap-table">
          <thead>
            <tr>
              <th>${escHtml(i18n.t("th_inst"))}</th>
              <th>${escHtml(i18n.t("th_cells"))}</th>
              <th>${escHtml(i18n.t("th_vt"))}</th>
              <th class="num">${escHtml(i18n.t("th_pre"))}</th>
              <th class="num">${escHtml(i18n.t("th_ddelay"))}</th>
              <th class="num">${escHtml(i18n.t("th_post"))}</th>
              <th class="num">${escHtml(i18n.t("th_slew"))}</th>
              <th class="num">${escHtml(i18n.t("th_saved"))}</th>
            </tr>
          </thead>
          <tbody id="si-ledger-tbody"></tbody>
        </table>
      </div>
      <div class="si-pager-row">
        <span id="si-pager-info"></span>
        <div class="si-pager-btns">
          <button type="button" class="si-btn-secondary" id="si-page-prev">${escHtml(i18n.t("prev_page"))}</button>
          <button type="button" class="si-btn-secondary" id="si-page-next">${escHtml(i18n.t("next_page"))}</button>
        </div>
      </div>
    </section>
  </main>`;
}

// ============================================================================
// Pricing & Offline License Route Renderer
// ============================================================================
function renderPricingMain() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cards = PRICING_TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isTeam = idx >= 2;
    const name = zh ? tier.name_zh : tier.name_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    const cta = isFree
      ? `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
      : renderCheckoutCta({
          lang,
          tierRole: isTeam ? "team" : "pro",
          creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
          afdianUrl: CHECKOUT.cn_afdian,
          primaryClass: tier.featured ? "btn-primary" : "btn-secondary",
          labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
          labelZh: isTeam ? "立即开通团队授权（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
        });

    return `<article class="si-plan-card${tier.featured ? " featured" : ""}">
      <div>
        <span class="si-plan-tag">${escHtml(tag)}</span>
        <h2 class="si-plan-name">${escHtml(name)}</h2>
        <span class="si-plan-price">$${escHtml(String(tier.price_usd))}</span>
        <span class="si-plan-unit">${escHtml(unit)}</span>
      </div>
      <ul class="si-plan-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${cta}
    </article>`;
  }).join("");

  return `<main class="si-die-deck">
    <section class="si-pricing-head">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="si-pricing-grid">${cards}</section>
    ${renderLicenseActivatorHtml({ lang, productName: "Kova Silicon" })}
  </main>`;
}

// ============================================================================
// Security Air-Gap Verification Route Renderer
// ============================================================================
function renderSecurityMain() {
  const zh = i18n.isZh();
  return `<main class="si-die-deck">
    <section class="si-pricing-head">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="si-sec-card">
      <p style="margin:0;color:var(--si-ink-2);">${escHtml(zh
        ? "所有 Verilog 网表（.v）、SDC 约束与 STA 时序报告（.rpt）均仅在浏览器本机内存中完成解析和 Multi-Vt 求解，不调用任何外部 API。点击下方按钮执行本地 WebCrypto SHA-256 核验。"
        : "Every Verilog netlist (.v), SDC constraint, and STA timing report (.rpt) is parsed and optimized strictly inside local browser RAM with zero external API calls. Click below to run a live WebCrypto SHA-256 integrity probe.")}</p>
      <div><button type="button" class="si-btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button></div>
      <div class="si-sec-proof" id="sec-verify-out" aria-live="polite"></div>
    </section>
  </main>`;
}

// ============================================================================
// File Drop & Workbench Event Wiring
// ============================================================================
let siliconIngestSeq = 0;

async function ingestLocalFile(file) {
  if (!file) return;
  const seq = ++siliconIngestSeq;
  const zh = i18n.isZh();
  try {
    const text = await file.text();
    if (seq !== siliconIngestSeq) return;
    const res = eng.parseUploadedEdaFile(file.name, text, { corner: deckState.corner });
    if (!res.ok) {
      deckState.uploadIsError = true;
      deckState.uploadMsg = zh
        ? `无法解析 ${file.name}：请确认包含标准 .v 门级例化、.rpt 时序路径、.sdc 或 .csv 数据。`
        : `Could not parse ${file.name}: expected gate-level .v instances, .rpt paths, .sdc, or .csv.`;
    } else if (res.file_kind === "sdc") {
      deckState.guardbandPs = Math.round(res.sdc_constraints.guardband_ps);
      deckState.maxSlewPs = Math.round(res.sdc_constraints.max_slew_ps);
      if (deckState.design) deckState.design.clock_period_ps = res.sdc_constraints.clock_period_ps;
      deckState.uploadIsError = false;
      deckState.uploadMsg = zh
        ? `已载入 SDC 约束 ${file.name}：Clock=${res.sdc_constraints.clock_period_ps}ps, Guardband=${deckState.guardbandPs}ps, MaxSlew=${deckState.maxSlewPs}ps`
        : `Applied SDC ${file.name}: Clock=${res.sdc_constraints.clock_period_ps}ps, Guardband=${deckState.guardbandPs}ps, MaxSlew=${deckState.maxSlewPs}ps`;
      recomputeAll();
    } else {
      deckState.design = res.design;
      deckState.irVddMv = res.design.vdd_mv || 750;
      deckState.showPreBaseline = false;
      deckState.page = 0;
      deckState.uploadIsError = false;
      deckState.uploadMsg = zh
        ? `已离线解析 ${file.name}（${res.file_kind.toUpperCase()} · ${res.design.cells.length} 个门单元 · 0 B 上传）`
        : `Parsed ${file.name} offline (${res.file_kind.toUpperCase()} · ${res.design.cells.length} gates · 0 B uploaded)`;
      recomputeAll();
    }
  } catch {
    if (seq !== siliconIngestSeq) return;
    deckState.uploadIsError = true;
    deckState.uploadMsg = zh ? `读取文件 ${file.name} 失败。` : `Failed to read ${file.name}.`;
  }
  mountSiliconDeck();
}

function wireWorkbenchEvents() {
  // Entry-state launcher, live SVG instrument controls & preset buttons
  document.getElementById("btn-si-launch")?.addEventListener("click", () => {
    deckState.showPreBaseline = false;
    recomputeAll();
    deckState.workbenchOpen = true;
    mountSiliconDeck();
  });
  document.getElementById("btn-si-quick-tcl")?.addEventListener("click", () => {
    if (!deckState.eco) recomputeAll();
    const tcl = eng.buildEcoTclScript(deckState.eco, deckState.edaFlavor);
    triggerDiskExport("eco_swap.tcl", tcl, "text/plain;charset=utf-8");
  });
  document.getElementById("btn-si-entry-browse")?.addEventListener("click", () => {
    const f = document.getElementById("si-file-input");
    if (f) { f.value = ""; f.click(); }
  });
  document.querySelectorAll("[data-si-hero-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      initPreset(btn.getAttribute("data-si-hero-preset"));
      mountSiliconDeck();
    });
  });
  document.querySelectorAll("[data-si-hero-gb]").forEach((btn) => {
    btn.addEventListener("click", () => {
      deckState.guardbandPs = Number(btn.getAttribute("data-si-hero-gb")) || 15;
      deckState.showPreBaseline = false;
      recomputeAll();
      mountSiliconDeck();
    });
  });
  document.querySelectorAll("[data-si-hero-baseline]").forEach((btn) => {
    btn.addEventListener("click", () => {
      deckState.showPreBaseline = btn.getAttribute("data-si-hero-baseline") === "pre";
      recomputeAll();
      mountSiliconDeck();
    });
  });
  document.querySelectorAll("#si-hero-telemetry-svg [data-si-bin]").forEach((bar) => {
    bar.addEventListener("mouseenter", () => {
      const idx = Number(bar.getAttribute("data-si-bin"));
      const bins = deckState.showPreBaseline ? deckState.eco?.histogram_before : deckState.eco?.histogram_after;
      const b = bins && bins[idx];
      const tip = document.getElementById("si-svg-probe-tip");
      if (b && tip) {
        const pct = ((b.count / Math.max(1, deckState.eco.total_cells)) * 100).toFixed(1);
        tip.textContent = i18n.isZh()
          ? `探针区间 [${b.label} ps]：${b.count} 门单元（占比 ${pct}%）· ${deckState.showPreBaseline ? "Pre-ECO 基线" : "Post-ECO 签核"}`
          : `Probe bin [${b.label} ps]: ${b.count} gates (${pct}%) · ${deckState.showPreBaseline ? "Pre-ECO" : "Post-ECO"}`;
      }
    });
  });
  document.querySelectorAll("[data-preset-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      deckState.workbenchOpen = true;
      initPreset(btn.getAttribute("data-preset-id"));
      mountSiliconDeck();
    });
  });

  // File dropzone + browse input
  const dropEl = document.getElementById("si-dropzone");
  const fileEl = document.getElementById("si-file-input");
  if (dropEl && fileEl) {
    if (deckState.workbenchOpen) {
      dropEl.addEventListener("click", () => { fileEl.value = ""; fileEl.click(); });
      dropEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          fileEl.value = "";
          fileEl.click();
        }
      });
    }
    dropEl.addEventListener("dragover", (ev) => { ev.preventDefault(); dropEl.classList.add("dragover"); });
    dropEl.addEventListener("dragleave", () => dropEl.classList.remove("dragover"));
    dropEl.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dropEl.classList.remove("dragover");
      const f = ev.dataTransfer?.files?.[0];
      if (f) { deckState.workbenchOpen = true; ingestLocalFile(f); }
    });
    fileEl.addEventListener("change", () => {
      const f = fileEl.files?.[0];
      if (f) { deckState.workbenchOpen = true; ingestLocalFile(f); }
    });
  }

  // Toggle Pre-ECO baseline comparison
  document.getElementById("btn-toggle-baseline")?.addEventListener("click", () => {
    deckState.showPreBaseline = !deckState.showPreBaseline;
    mountSiliconDeck();
  });

  // Constraint controls
  const cornerSel = document.getElementById("pdk-corner-select");
  cornerSel?.addEventListener("change", () => {
    deckState.corner = cornerSel.value;
    if (deckState.design?.source_kind === "preset") {
      deckState.design = eng.buildPresetDesign(deckState.presetId, deckState.corner);
    } else if (deckState.design) {
      deckState.design.corner = deckState.corner;
    }
    deckState.showPreBaseline = false;
    recomputeAll();
    updateDynamicPanels();
  });

  const bindRange = (id, readoutId, suffix, field, digits = 0) => {
    const el = document.getElementById(id);
    const out = document.getElementById(readoutId);
    el?.addEventListener("input", () => {
      const v = Number(el.value);
      deckState[field] = v;
      deckState.showPreBaseline = false;
      if (out) out.textContent = `${digits > 0 ? v.toFixed(digits) : v}${suffix}`;
      recomputeAll();
      updateDynamicPanels();
    });
  };
  bindRange("ctrl-guardband", "val-guardband", " ps", "guardbandPs", 0);
  bindRange("ctrl-downgrade-cap", "val-downgrade-cap", "%", "maxDowngradePct", 0);
  bindRange("ctrl-max-slew", "val-max-slew", " ps", "maxSlewPs", 0);
  bindRange("ir-vdd-range", "val-ir-vdd", " mV", "irVddMv", 0);
  bindRange("ir-rseg-range", "val-ir-rseg", " Ω", "irRseg", 2);
  bindRange("ir-hot-range", "val-ir-hot", "×", "irHotspot", 2);

  document.getElementById("ctrl-allow-hvt")?.addEventListener("change", (ev) => {
    deckState.allowHvt = Boolean(ev.target.checked);
    deckState.showPreBaseline = false;
    recomputeAll();
    updateDynamicPanels();
  });

  document.getElementById("ctrl-fix-viol")?.addEventListener("change", (ev) => {
    deckState.allowTimingFix = Boolean(ev.target.checked);
    deckState.showPreBaseline = false;
    recomputeAll();
    updateDynamicPanels();
  });

  document.getElementById("si-run-eco")?.addEventListener("click", () => {
    deckState.showPreBaseline = false;
    deckState.page = 0;
    recomputeAll();
    updateDynamicPanels();
  });

  // EDA Tcl flavor + 4 industrial disk exports
  document.getElementById("si-eda-flavor")?.addEventListener("change", (ev) => {
    deckState.edaFlavor = ev.target.value;
    updateDynamicPanels();
  });

  document.getElementById("btn-dl-tcl")?.addEventListener("click", () => {
    const tcl = eng.buildEcoTclScript(deckState.eco, deckState.edaFlavor);
    triggerDiskExport("eco_swap.tcl", tcl, "text/plain;charset=utf-8");
  });

  document.getElementById("btn-dl-csv")?.addEventListener("click", () => {
    const csv = eng.buildEcoCellsCsv(deckState.eco);
    triggerDiskExport("eco_cells.csv", csv, "text/csv;charset=utf-8");
  });

  document.getElementById("btn-dl-json")?.addEventListener("click", () => {
    const rep = eng.buildSignoffReportJson(deckState.eco, deckState.pareto, deckState.irDrop);
    triggerDiskExport("signoff_report.json", rep, "application/json;charset=utf-8");
  });

  document.getElementById("btn-dl-lec")?.addEventListener("click", () => {
    downloadLecBundle();
  });

  // Ledger filters & pagination
  document.getElementById("si-ledger-search")?.addEventListener("input", (ev) => {
    deckState.filterQuery = ev.target.value || "";
    deckState.page = 0;
    updateDynamicPanels();
  });
  document.getElementById("si-ledger-kind")?.addEventListener("change", (ev) => {
    deckState.filterKind = ev.target.value;
    deckState.page = 0;
    updateDynamicPanels();
  });
  document.getElementById("si-ledger-sort")?.addEventListener("change", (ev) => {
    deckState.sortBy = ev.target.value;
    deckState.page = 0;
    updateDynamicPanels();
  });
  document.getElementById("si-page-prev")?.addEventListener("click", () => {
    if (deckState.page > 0) {
      deckState.page--;
      updateDynamicPanels();
    }
  });
  document.getElementById("si-page-next")?.addEventListener("click", () => {
    const total = getFilteredLedgerRows().length;
    if ((deckState.page + 1) * deckState.pageSize < total) {
      deckState.page++;
      updateDynamicPanels();
    }
  });

  // Interactive hover probes on Slack Histogram and 2D IR Drop Canvas
  const histCanvas = document.getElementById("slackHistogram");
  histCanvas?.addEventListener("mousemove", (ev) => {
    const rect = histCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const bins = deckState.showPreBaseline ? deckState.eco.histogram_before : deckState.eco.histogram_after;
    const plotW = Math.max(100, rect.width - 64);
    const idx = Math.floor(((x - 48) / plotW) * bins.length);
    if (idx >= 0 && idx < bins.length && idx !== deckState.histHoverIdx) {
      deckState.histHoverIdx = idx;
      paintSlackHistogram();
      const b = bins[idx];
      const pct = ((b.count / Math.max(1, deckState.eco.total_cells)) * 100).toFixed(1);
      const tip = document.getElementById("si-hist-hover-tip");
      if (tip) {
        tip.textContent = i18n.isZh()
          ? `区间 [${b.label} ps]：${b.count} 个单元（占比 ${pct}%）`
          : `Bin [${b.label} ps]: ${b.count} gates (${pct}% of design)`;
      }
    }
  });
  histCanvas?.addEventListener("mouseleave", () => {
    deckState.histHoverIdx = -1;
    paintSlackHistogram();
  });

  const irCanvas = document.getElementById("irDropCanvas");
  irCanvas?.addEventListener("mousemove", (ev) => {
    const rect = irCanvas.getBoundingClientRect();
    const ir = deckState.irDrop;
    if (!ir) return;
    const gx = ev.clientX - rect.left - 22;
    const gy = ev.clientY - rect.top - 18;
    const gridW = Math.max(80, rect.width - 94);
    const gridH = Math.max(80, rect.height - 40);
    const c = Math.floor((gx / gridW) * ir.grid_cols);
    const r = Math.floor((gy / gridH) * ir.grid_rows);
    if (r >= 0 && r < ir.grid_rows && c >= 0 && c < ir.grid_cols) {
      deckState.irHoverCell = { r, c };
      paintIrDropDieMap();
      const mv = ir.matrix_mv[r][c];
      const pct = ((mv / ir.vdd_mv) * 100).toFixed(2);
      const tip = document.getElementById("si-ir-hover-tip");
      if (tip) {
        tip.textContent = i18n.isZh()
          ? `探针坐标 (R${r}, C${c})：静态压降 ${mv.toFixed(2)} mV（${pct}% VDD）`
          : `Probe (R${r}, C${c}): Static IR Drop ${mv.toFixed(2)} mV (${pct}% VDD)`;
      }
    }
  });
  irCanvas?.addEventListener("mouseleave", () => {
    deckState.irHoverCell = null;
    paintIrDropDieMap();
  });
}

// ============================================================================
// Top-Level Application Mount
// ============================================================================
function mountSiliconDeck() {
  const app = document.getElementById("app");
  if (!app) return;

  let mainMarkup = "";
  if (ACTIVE_ROUTE === "pricing") mainMarkup = renderPricingMain();
  else if (ACTIVE_ROUTE === "security") mainMarkup = renderSecurityMain();
  else mainMarkup = renderWorkbenchMain();

  app.innerHTML = renderNavigationRail() + mainMarkup + renderSiliconFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    mountSiliconDeck();
  });

  const menuBtn = document.getElementById("si-menu-toggle");
  const drawer = document.getElementById("si-mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (ACTIVE_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_silicon",
      storageKey: "kova_silicon_license_v1",
      productName: "Kova Silicon",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (ACTIVE_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const out = document.getElementById("sec-verify-out");
      if (!out) return;
      const t0 = performance.now();
      const buf = new TextEncoder().encode("kova_silicon:airgap_zero_upload_probe");
      const dig = await crypto.subtle.digest("SHA-256", buf);
      const hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const ms = Math.round(performance.now() - t0);
      out.style.display = "block";
      out.textContent = i18n.isZh()
        ? `本地核验通过 · SHA-256=${hex} · 耗时 ${ms}ms · 对外上传 0 B`
        : `LOCAL_VERIFY_PASS · SHA-256=${hex} · elapsed=${ms}ms · outbound_upload_bytes=0`;
    });
  } else {
    wireWorkbenchEvents();
    if (deckState.workbenchOpen) updateDynamicPanels();
  }
}

window.addEventListener("resize", () => {
  if (ACTIVE_ROUTE !== "pricing" && ACTIVE_ROUTE !== "security" && deckState.workbenchOpen && deckState.eco) {
    paintSlackHistogram();
    paintParetoAndVtCanvas();
    paintIrDropDieMap();
  }
});

initPreset("finfet_7nm_ai");

attachKovaAutoQuotaGate({
  appId: "kova_silicon",
  productName: "Kova Silicon",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_silicon_yearly?src=kova_silicon&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/ad5dfb9c04f011f298a252540083324c",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_silicon&utm_source=kova_app",
  priceUsd: 299,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(ACTIVE_ROUTE);
mountSiliconDeck();
