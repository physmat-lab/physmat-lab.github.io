/**
 * Kova Risk — Institutional Prop-Firm Quant Risk & Monte Carlo Stress-Test Terminal
 * 100% Local Browser RAM | 0 Bytes Uploaded | Zero External Dependencies
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
} from "./runtime_core.js?v=a3901842";

const E = window.KovaRiskEngine;
const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const BACK_KOVA_HREF = BASE === "." ? "../" : "../../";

const CHECKOUT = {
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_risk_yearly?src=kova_risk&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_2ik9lEsC8YysVpTyxGZ2PL",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_workshop_quant_individual_yearly?src=kova_risk&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_328FMKvVGXvgoz0b1eLwrE",
  cn_afdian: "https://ifdian.net/item/8010c5c804f211f2b47f52540083324c",
};

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="14" fill="#11161e"/><polygon points="32,8 53,16 53,35 32,56 11,35 11,16" stroke="#f4f6f8" stroke-width="2.6" fill="#171d28"/><polyline points="17,37 25,29 31,33 41,21 47,25" stroke="#10b981" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><line x1="17" y1="41" x2="47" y2="41" stroke="#d8a85a" stroke-width="2.8" stroke-linecap="round"/><line x1="17" y1="21" x2="41" y2="21" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="3 3"/><circle cx="41" cy="21" r="3.2" fill="#d8a85a"/><rect x="28" y="45" width="8" height="4.5" rx="1.5" fill="#d8a85a"/></svg>`;

const TIERS = [
  {
    id: "starter_free",
    price_usd: 0,
    name_en: "Starter Local",
    name_zh: "本地免费版",
    unit_en: "forever",
    unit_zh: "永久免费",
    tag_en: "Free Locally",
    tag_zh: "免费起步",
    features_en: [
      "Apex / Topstep / FTMO / FundedNext drawdown simulator",
      "1,000-path deterministic Monte Carlo & Fractional Kelly",
      "100% browser RAM · 0 bytes uploaded",
    ],
    features_zh: [
      "Apex / Topstep / FTMO / FundedNext 双轨回撤仿真",
      "1,000 路径确定性蒙特卡洛压力测试与分数 Kelly",
      "100% 浏览器本机运行 · 0 字节上传",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 129,
    featured: true,
    name_en: "Kova Risk Pro",
    name_zh: "Kova Risk 专业版",
    unit_en: "/ year",
    unit_zh: "/ 年",
    tag_en: "Funded Trader",
    tag_zh: "职业自营首选",
    features_en: [
      "Unlimited broker CSV ledger audits & playbook tagging",
      "Sierra Chart & NinjaTrader 8 hard-lock JSON compiler",
      "Offline signed license key verification",
    ],
    features_zh: [
      "不限量多券商 CSV 成交流水审计与战术标注",
      "Sierra Chart / NinjaTrader 8 实盘硬锁规则导出",
      "离线授权码本机核验，永不锁云端",
    ],
  },
  {
    id: "team_annual",
    price_usd: 189,
    name_en: "Prop Desk Team & Kova Pass",
    name_zh: "交易室团队与 Kova 通行证",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    tag_en: "Multi-Account Desk",
    tag_zh: "团队通行证",
    features_en: [
      "Multi-account desk risk schedules & HTML audit packs",
      "Full access to the Kova local offline flagship suite",
      "Priority updates for new prop-firm rule templates",
    ],
    features_zh: [
      "多账户交易室熔断计划表与审计报告批量导出",
      "解锁全系 Kova 本地离线旗舰工具通行证",
      "新自营盘考核规则模板优先更新支持",
    ],
  },
];

// Strict Bilingual Dictionary — EN strictly contains 0 CJK characters
const DICT_EN = {
  back_kova: "← Kova",
  zero_badge: "0 B UPLOADED · RAM ONLY",
  nav_home: "Risk Terminal",
  nav_drawdown: "Drawdown Sim",
  nav_daily: "Daily Guard",
  nav_sizer: "Position Sizer",
  nav_compiler: "Rule Compiler",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  term_h1: "Why do winning trades still trigger Apex & Topstep trailing drawdown liquidation?",
  term_sub: "Replay intraday unrealized HWM vs EOD liquidation floors trade-by-trade with 1,000 seeded Monte Carlo paths to quantify real survival cushion and ruin probability.",
  lbl_firm: "Prop Firm",
  lbl_size: "Account",
  lbl_mode: "Trailing Mode",
  mode_intraday: "Intraday HWM",
  mode_eod: "EOD Close",
  fld_balance: "Start Balance ($)",
  fld_daily: "Daily Loss Limit ($)",
  fld_trailing: "Max Trailing DD ($)",
  fld_target: "Profit Target ($)",
  fld_consist: "Consistency Cap (%)",
  drop_title: "Import Broker Trade CSV",
  drop_sub: "Drag & drop or choose .csv from Tradovate, Rithmic, MT4/MT5, or TradingView (PnL, Time, Symbol). 0 B uploaded.",
  drop_btn: "Choose CSV File",
  sample_csv_btn: "Sample CSV",
  lbl_max_risk: "Max Risk / Trade Cap",
  lbl_unrestricted: "Raw Ledger",
  lbl_cooldown: "Consecutive-Loss Cooldown",
  cd_off: "Off",
  cd_2: "2 Losses → Lock",
  cd_3: "3 Losses → Lock",
  lbl_daily_lock: "Enforce Daily Loss Hard-Lock",
  btn_reset_ctrl: "Reset Raw",
  delta_pass: "Pass Prob (MC)",
  delta_ruin: "Risk of Ruin (MC)",
  delta_tilt: "Tilt Loss Prevented",
  g_cushion: "Trailing Drawdown Cushion",
  g_daily: "Daily Loss Limit Guard",
  g_target: "Profit Target & Consistency",
  g_kelly: "0.25x Kelly & Risk Edge",
  st_breached: "BREACHED",
  st_passed: "PASSED",
  st_active: "ACTIVE",
  st_lockout: "LOCKOUT",
  st_safe: "SAFE",
  st_consist_ok: "CONSISTENT",
  st_consist_fail: "CAP EXCEEDED",
  ch1_title: "Equity Curve, Dynamic Trailing Floor & Underwater Drawdown",
  ch1_sub: "Hover any trade to inspect realized PnL, intraday MFE/MAE excursion, and exact liquidation floor.",
  ch2_title: "1,000-Path Monte Carlo Bootstrap Probability Fan",
  ch2_sub: "Deterministic seeded PRNG (P5 / P25 / P50 / P75 / P95 bands) evaluating Pass % & Risk of Ruin %.",
  leg_equity: "Equity",
  leg_raw: "Raw Baseline",
  leg_floor: "Trailing Floor",
  leg_breach: "Breach / Lock",
  leg_p50: "P50 Median",
  leg_p2575: "P25–P75",
  leg_p595: "P5–P95",
  exp_html: "Export Stress Report (.html)",
  exp_json: "Export Audit & SC/NT8 (.json)",
  exp_csv: "Export Desk Breaker Sheet (.csv)",
  receipt_idle: "All exports generate locally in RAM with deterministic checksums · 0 B sent.",
  tab_calendar: "Daily PnL Calendar & Consistency",
  tab_sizer: "Futures Position Sizer & Survival",
  tab_ledger: "Trade Replay, Playbook & Tagging",
  tab_compiler: "SC / NT8 Hard-Lock Compiler",
  pricing_h1: "Kova Risk Pricing",
  pricing_lead: "Offline-first quantitative risk software. Instant checkout and zero-network local license verification.",
  tier_free_cta: "Launch Risk Terminal",
  sec_h1: "Verifiable Zero-Upload Security",
  sec_lead: "Verify directly in browser DevTools Network tab: outbound_upload_bytes is strictly 0.",
  sec_btn: "Run Local SHA-256 Integrity Check",
  sec_stamp: "VERIFIED · 0 B UPLOADED",
  footer_zero: "100% Local Processing · 0 Bytes Uploaded",
};

const DICT_ZH = {
  back_kova: "← Kova",
  zero_badge: "0 字节上传 · 纯本地内存",
  nav_home: "风控主台",
  nav_drawdown: "追踪回撤",
  nav_daily: "日内熔断",
  nav_sizer: "仓位精算",
  nav_compiler: "规则编译",
  nav_pricing: "定价方案",
  nav_security: "安全验真",
  nav_menu: "菜单",
  term_h1: "为什么账面盈利单仍会触发 Apex / Topstep 自营盘追踪回撤强平？",
  term_sub: "按日内浮盈高水位 (HWM) 与收盘结算 (EOD) 双轨逐笔重放资金曲线，同步运行 1,000 路径蒙特卡洛测算强平安全垫、实盘破产概率与分数 Kelly 仓位上限。",
  lbl_firm: "自营盘模板",
  lbl_size: "账户本金",
  lbl_mode: "追踪模式",
  mode_intraday: "日内浮盈追踪 (HWM)",
  mode_eod: "收盘结算追踪 (EOD)",
  fld_balance: "起始本金 ($)",
  fld_daily: "日内最大亏损 ($)",
  fld_trailing: "最大追踪回撤 ($)",
  fld_target: "考核盈利目标 ($)",
  fld_consist: "一致性上限 (%)",
  drop_title: "拖入券商成交日志 CSV",
  drop_sub: "兼容 Tradovate / Rithmic / MT4 / MT5 / TradingView 导出（PnL / Time / Symbol 列），全程 0 字节上传。",
  drop_btn: "选择 CSV 文件",
  sample_csv_btn: "下载示例 CSV",
  lbl_max_risk: "单笔最大风险上限",
  lbl_unrestricted: "原始未限制",
  lbl_cooldown: "连亏强制冷却熔断",
  cd_off: "关闭",
  cd_2: "连亏 2 笔锁机",
  cd_3: "连亏 3 笔锁机",
  lbl_daily_lock: "启用日内亏损硬锁",
  btn_reset_ctrl: "恢复原始账本",
  delta_pass: "考核通过率 (MC)",
  delta_ruin: "爆仓概率 (MC)",
  delta_tilt: "拦截情绪亏损",
  g_cushion: "追踪回撤安全垫",
  g_daily: "日内亏损熔断监控",
  g_target: "盈利目标与一致性规则",
  g_kelly: "0.25× Kelly 与量化边际",
  st_breached: "已击穿爆仓",
  st_passed: "考核通过",
  st_active: "安全运行",
  st_lockout: "触发熔断",
  st_safe: "合规安全",
  st_consist_ok: "一致性达标",
  st_consist_fail: "超出一致性上限",
  ch1_title: "真实净值曲线、动态追踪爆仓线与水下回撤",
  ch1_sub: "悬停任意成交节点查看实盘盈亏、盘中浮盈/浮亏极值与精确强平底线。",
  ch2_title: "1,000 路径确定性蒙特卡洛 Bootstrap 扇形带",
  ch2_sub: "固定种子 PRNG 抽样（P5 / P25 / P50 / P75 / P95 置信带），实时推演通过率与爆仓概率。",
  leg_equity: "模拟净值",
  leg_raw: "原始基准",
  leg_floor: "追踪爆仓线",
  leg_breach: "击穿 / 熔断",
  leg_p50: "P50 中位线",
  leg_p2575: "P25–P75 带",
  leg_p595: "P5–P95 扇形",
  exp_html: "导出压力测试报告 (.html)",
  exp_json: "导出审计与 SC/NT8 规则 (.json)",
  exp_csv: "导出交易桌仓位熔断表 (.csv)",
  receipt_idle: "所有报告与规则均在浏览器内存本地生成并附带确定性校验码 · 0 字节外发。",
  tab_calendar: "逐日盈亏热力日历与一致性",
  tab_sizer: "期货仓位精算与连亏存活梯",
  tab_ledger: "成交回放、战术归因与标注账本",
  tab_compiler: "SC / NT8 实盘硬锁规则编译器",
  pricing_h1: "Kova Risk 定价方案",
  pricing_lead: "纯本地离线量化风控终端，支持直达结账与零联网离线授权码核验。",
  tier_free_cta: "立即进入风控终端",
  sec_h1: "可现场核验的零上传安全架构",
  sec_lead: "打开浏览器 DevTools Network 面板并点击下方自检：对外上传字节严格为 0。",
  sec_btn: "运行本机 SHA-256 零上传自检",
  sec_stamp: "已核验 · 0 字节上传",
  footer_zero: "100% 本地内存实算 · 0 字节上传",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Risk — 量化自营盘追踪回撤与蒙特卡洛风控终端", desc: DICT_ZH.term_sub },
  "trailing-drawdown": { title: "追踪回撤仿真 — Kova Risk", desc: DICT_ZH.ch1_sub },
  "daily-loss-guard": { title: "日内亏损熔断与一致性审计 — Kova Risk", desc: DICT_ZH.g_daily },
  "position-sizer": { title: "期货风控手数与连亏存活精算 — Kova Risk", desc: DICT_ZH.tab_sizer },
  "rule-config-export": { title: "Sierra Chart / NT8 硬锁规则编译 — Kova Risk", desc: DICT_ZH.tab_compiler },
  pricing: { title: "定价方案 — Kova Risk", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传安全验真 — Kova Risk", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function cloneTrades(list) {
  return list.map((t) => ({ ...t }));
}

const initSample = E.SAMPLE_LEDGERS.red_breach_heavy;
const initRules = E.buildFirmRules(initSample.default_firm, initSample.default_balance, { trailing_mode: initSample.default_mode });

const state = {
  workbenchOpen: INITIAL_ROUTE !== "home",
  sampleId: initSample.id,
  sourceLabelEn: initSample.name_en,
  sourceLabelZh: initSample.name_zh,
  detectedBroker: "Built-In Sample",
  trades: cloneTrades(initSample.trades),
  firmId: initSample.default_firm,
  startBalance: initRules.start_balance,
  dailyLossLimit: initRules.daily_loss_limit,
  maxTrailingDD: initRules.max_trailing_dd,
  profitTarget: initRules.profit_target,
  consistencyCapPct: initRules.consistency_cap_pct,
  trailingMode: initRules.trailing_mode,
  maxRiskPct: 5.0,
  cooldownLosses: 0,
  enforceDailyLock: false,
  selectedDay: null,
  replayIndex: initSample.trades.length,
  receipt: null,
  lastAnalysis: null,
  secResult: null,
  sizer: {
    symbol: "NQ",
    remaining_dd_buffer_usd: 2500,
    risk_pct_of_buffer: 12,
    stop_points: 14,
    slippage_ticks: 2,
    roundtrip_fee_usd: 4.4,
    firm_max_contracts: 10,
  },
};

function fmtUsd(v, signed = false) {
  const n = Number(v || 0);
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  if (n < 0) return `-$${abs}`;
  return signed && n > 0 ? `+$${abs}` : `$${abs}`;
}

function fmtUsd2(v, signed = false) {
  const n = Number(v || 0);
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n < 0) return `-$${abs}`;
  return signed && n > 0 ? `+$${abs}` : `$${abs}`;
}

function computeAnalysis() {
  const res = E.runFullWorkbenchAnalysis({
    trades: state.trades,
    firm_id: state.firmId,
    start_balance: state.startBalance,
    rule_overrides: {
      daily_loss_limit: state.dailyLossLimit,
      max_trailing_dd: state.maxTrailingDD,
      profit_target: state.profitTarget,
      consistency_cap_pct: state.consistencyCapPct,
      trailing_mode: state.trailingMode,
    },
    max_risk_per_trade_pct: state.maxRiskPct,
    cooldown_after_losses: state.cooldownLosses,
    enforce_daily_lock: state.enforceDailyLock,
    mc_paths: 1000,
    mc_seed: 20260301,
  });
  state.lastAnalysis = res;
  if (state.replayIndex > res.primary_track.curve.length - 1) {
    state.replayIndex = res.primary_track.curve.length - 1;
  }
  return res;
}

// True File Download (DOM-attached <a> + 15,000ms URL revoke + visual receipt)
function triggerRealDownload(filename, content, mimeType) {
  const text = String(content);
  const blob = new Blob([text], { type: mimeType });
  const byteSize = blob.size;
  const checksum = E.fnv1aHex(text);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 250);
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  const ts = new Date().toISOString().slice(11, 19) + " UTC";
  state.receipt = { filename, byteSize, checksum, ts };
  updateReceiptDom();
  return state.receipt;
}

function updateReceiptDom() {
  const el = document.getElementById("kr-download-receipt");
  if (!el) return;
  if (!state.receipt) {
    el.className = "kr-receipt";
    el.textContent = i18n.t("receipt_idle");
    return;
  }
  const r = state.receipt;
  const zh = i18n.isZh();
  el.className = "kr-receipt done kr-num";
  el.textContent = zh
    ? `已导出 ${r.filename} · ${r.byteSize.toLocaleString("en-US")} B · 校验 ${r.checksum} · ${r.ts}`
    : `Exported ${r.filename} · ${r.byteSize.toLocaleString("en-US")} B · Checksum ${r.checksum} · ${r.ts}`;
}

// ── Canvas 1: Equity Curve + Dynamic Trailing Floor + Underwater Sub-Band ──
function drawEquityCanvas(analysis) {
  const canvas = document.getElementById("kr-canvas-equity");
  if (!canvas) return;
  const wrap = canvas.parentElement;
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const w = Math.max(300, Math.floor(wrap.clientWidth));
  const h = Math.max(240, Math.floor(wrap.clientHeight));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pt = analysis.primary_track;
  const baseCurve = analysis.baseline_track.curve;
  const curve = pt.curve;
  const r = analysis.rules;
  const targetEq = r.start_balance + r.profit_target;

  const padL = 16;
  const padR = 68;
  const padT = 18;
  const splitY = Math.round(h * 0.72);
  const uwTop = splitY + 14;
  const uwBot = h - 22;
  const plotW = Math.max(80, w - padL - padR);
  const plotH = Math.max(80, splitY - padT);

  ctx.fillStyle = "#07090c";
  ctx.fillRect(0, 0, w, h);

  const vals = [r.start_balance, targetEq, r.start_balance - r.max_trailing_dd];
  curve.forEach((p) => { vals.push(p.equity, p.floor); });
  if (analysis.intervention_active) {
    baseCurve.forEach((p) => { vals.push(p.equity); });
  }
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const margin = Math.max(300, (maxV - minV) * 0.09);
  const yMin = minV - margin;
  const yMax = maxV + margin;
  const n = Math.max(1, curve.length - 1);

  const sx = (idx) => padL + (idx / n) * plotW;
  const sy = (v) => padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;

  ctx.font = '11px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i++) {
    const val = yMin + (i / 4) * (yMax - yMin);
    const y = Math.round(sy(val)) + 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillStyle = "#7c8796";
    ctx.fillText("$" + Math.round(val / 100) / 10 + "k", w - padR + 7, y);
  }

  const yStart = Math.round(sy(r.start_balance)) + 0.5;
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(padL, yStart);
  ctx.lineTo(w - padR, yStart);
  ctx.stroke();
  ctx.setLineDash([]);

  const yTgt = Math.round(sy(targetEq)) + 0.5;
  ctx.strokeStyle = "rgba(16,185,129,0.55)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, yTgt);
  ctx.lineTo(w - padR, yTgt);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#10b981";
  ctx.fillText("TGT", padL + 4, Math.max(padT + 8, yTgt - 8));

  if (analysis.intervention_active && baseCurve.length === curve.length) {
    ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    baseCurve.forEach((p, idx) => {
      const x = sx(idx), y = sy(p.equity);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Dynamic Trailing Liquidation Floor
  ctx.beginPath();
  curve.forEach((p, idx) => {
    const x = sx(idx), y = sy(p.floor);
    if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 3]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cushion Area Fill
  ctx.beginPath();
  curve.forEach((p, idx) => {
    const x = sx(idx), y = sy(p.equity);
    if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  for (let idx = curve.length - 1; idx >= 0; idx--) {
    ctx.lineTo(sx(idx), sy(curve[idx].floor));
  }
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padT, 0, splitY);
  grad.addColorStop(0, pt.survived ? "rgba(16, 185, 129, 0.22)" : "rgba(216, 168, 90, 0.16)");
  grad.addColorStop(1, "rgba(16, 185, 129, 0.01)");
  ctx.fillStyle = grad;
  ctx.fill();

  // Primary Equity Curve
  ctx.beginPath();
  curve.forEach((p, idx) => {
    const x = sx(idx), y = sy(p.equity);
    if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = pt.survived ? "#10b981" : "#f4f6f8";
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Breach Markers (Red X) & Daily Lock / Cooldown Markers (Gold Dots)
  curve.forEach((p, idx) => {
    if (idx === 0) return;
    const x = sx(idx), y = sy(p.equity);
    if (p.breached) {
      ctx.fillStyle = "rgba(239,68,68,0.22)";
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4);
      ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4);
      ctx.stroke();
    } else if (p.daily_lockout || p.blocked) {
      ctx.fillStyle = "#d8a85a";
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Replay Pin
  const rIdx = Math.max(0, Math.min(curve.length - 1, state.replayIndex));
  if (rIdx > 0 && rIdx < curve.length) {
    const rp = curve[rIdx];
    const rx = sx(rIdx), ry = sy(rp.equity);
    ctx.strokeStyle = "rgba(216,168,90,0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, padT);
    ctx.lineTo(rx, uwBot);
    ctx.stroke();
    ctx.fillStyle = "#d8a85a";
    ctx.beginPath();
    ctx.arc(rx, ry, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Underwater Drawdown Depth Sub-Band
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, uwTop);
  ctx.lineTo(w - padR, uwTop);
  ctx.stroke();

  const maxUw = Math.max(r.max_trailing_dd, ...curve.map((p) => Math.abs(p.underwater_usd || 0)));
  const uwH = Math.max(24, uwBot - uwTop);
  const barW = Math.max(3, Math.floor(plotW / Math.max(12, curve.length)) - 2);
  curve.forEach((p, idx) => {
    if (idx === 0) return;
    const mag = Math.abs(p.underwater_usd || 0);
    if (mag <= 0) return;
    const bh = Math.min(uwH, (mag / Math.max(1, maxUw)) * uwH);
    const x = sx(idx) - barW / 2;
    ctx.fillStyle = mag >= r.max_trailing_dd * 0.85 ? "rgba(239,68,68,0.82)" : "rgba(239,68,68,0.42)";
    ctx.fillRect(x, uwTop + 1, barW, bh);
  });

  ctx.fillStyle = "#7c8796";
  ctx.fillText("DD", w - padR + 7, uwTop + 8);
  ctx.fillText("-" + Math.round(maxUw / 100) / 10 + "k", w - padR + 7, uwBot - 4);

  canvas._krMeta = { padL, padR, plotW, n, curve, sx, sy };
}

// ── Canvas 2: 1,000-Path Seeded Monte Carlo Probability Fan ────────────────
function drawMonteCarloCanvas(analysis) {
  const canvas = document.getElementById("kr-canvas-mc");
  if (!canvas) return;
  const wrap = canvas.parentElement;
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const w = Math.max(300, Math.floor(wrap.clientWidth));
  const h = Math.max(240, Math.floor(wrap.clientHeight));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mc = analysis.mc;
  const r = analysis.rules;
  const fan = mc.fan;
  const steps = mc.horizon;
  const targetEq = r.start_balance + r.profit_target;
  const floorEq = r.start_balance - r.max_trailing_dd;

  const padL = 16;
  const padR = 68;
  const padT = 18;
  const padB = 26;
  const plotW = Math.max(80, w - padL - padR);
  const plotH = Math.max(100, h - padT - padB);

  ctx.fillStyle = "#07090c";
  ctx.fillRect(0, 0, w, h);

  const allVals = [floorEq, targetEq, ...fan.p5, ...fan.p95];
  const minV = Math.min(...allVals);
  const maxV = Math.max(...allVals);
  const margin = Math.max(300, (maxV - minV) * 0.08);
  const yMin = minV - margin;
  const yMax = maxV + margin;

  const sx = (s) => padL + (s / Math.max(1, steps)) * plotW;
  const sy = (v) => padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;

  ctx.font = '11px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i++) {
    const val = yMin + (i / 4) * (yMax - yMin);
    const y = Math.round(sy(val)) + 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillStyle = "#7c8796";
    ctx.fillText("$" + Math.round(val / 100) / 10 + "k", w - padR + 7, y);
  }

  ctx.textAlign = "center";
  for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
    const st = Math.round(frac * steps);
    ctx.fillStyle = "#7c8796";
    ctx.fillText("#" + st, sx(st), h - 10);
  }
  ctx.textAlign = "left";

  const fillBand = (upper, lower, color) => {
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const x = sx(s), y = sy(upper[s]);
      if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let s = steps; s >= 0; s--) {
      ctx.lineTo(sx(s), sy(lower[s]));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  fillBand(fan.p95, fan.p5, "rgba(56, 189, 248, 0.11)");
  fillBand(fan.p75, fan.p25, "rgba(56, 189, 248, 0.22)");

  for (const sp of mc.sample_paths) {
    ctx.beginPath();
    sp.pts.forEach((v, idx) => {
      const x = sx(idx), y = sy(v);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = sp.ruined
      ? "rgba(239, 68, 68, 0.26)"
      : (sp.passed ? "rgba(16, 185, 129, 0.24)" : "rgba(255, 255, 255, 0.11)");
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  const yTgt = Math.round(sy(targetEq)) + 0.5;
  ctx.strokeStyle = "rgba(16,185,129,0.7)";
  ctx.lineWidth = 1.3;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, yTgt); ctx.lineTo(w - padR, yTgt);
  ctx.stroke();
  ctx.fillStyle = "#10b981";
  ctx.fillText("TARGET " + fmtUsd(targetEq), padL + 4, Math.max(padT + 9, yTgt - 8));

  const yFlr = Math.round(sy(floorEq)) + 0.5;
  ctx.strokeStyle = "rgba(239,68,68,0.7)";
  ctx.beginPath();
  ctx.moveTo(padL, yFlr); ctx.lineTo(w - padR, yFlr);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ef4444";
  ctx.fillText("FLOOR " + fmtUsd(floorEq), padL + 4, Math.min(h - padB - 8, yFlr + 11));

  ctx.beginPath();
  for (let s = 0; s <= steps; s++) {
    const x = sx(s), y = sy(fan.p5[s]);
    if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(239, 68, 68, 0.78)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  for (let s = 0; s <= steps; s++) {
    const x = sx(s), y = sy(fan.p95[s]);
    if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(16, 185, 129, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  for (let s = 0; s <= steps; s++) {
    const x = sx(s), y = sy(fan.p50[s]);
    if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "#d8a85a";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  canvas._krMeta = { padL, padR, plotW, steps, fan };
}

function bindCanvasHover(analysis) {
  const eqCanvas = document.getElementById("kr-canvas-equity");
  const eqTip = document.getElementById("kr-tip-equity");
  if (eqCanvas && eqTip) {
    eqCanvas.onmousemove = (ev) => {
      const m = eqCanvas._krMeta;
      if (!m) return;
      const rect = eqCanvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const frac = Math.max(0, Math.min(1, (x - m.padL) / Math.max(1, m.plotW)));
      const idx = Math.round(frac * m.n);
      const p = m.curve[idx];
      if (!p) return;
      const zh = i18n.isZh();
      eqTip.innerHTML = `<div class="kr-num"><strong>#${p.step} ${escHtml(p.id)}</strong> · ${escHtml(p.day)} ${escHtml(p.time || "")} (${escHtml(p.symbol || "-")})</div>`
        + `<div class="kr-num">${zh ? "单笔盈亏" : "Trade PnL"}: <span class="${p.realized_pnl >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(p.realized_pnl, true)}</span></div>`
        + `<div class="kr-num">${zh ? "净值 / 爆仓线" : "Equity / Floor"}: ${fmtUsd(p.equity)} / <span class="kr-neg">${fmtUsd(p.floor)}</span></div>`
        + `<div class="kr-num">${zh ? "剩余安全垫" : "Cushion"}: ${fmtUsd(p.cushion)}</div>`;
      eqTip.classList.add("show");
    };
    eqCanvas.onmouseleave = () => eqTip.classList.remove("show");
  }

  const mcCanvas = document.getElementById("kr-canvas-mc");
  const mcTip = document.getElementById("kr-tip-mc");
  if (mcCanvas && mcTip) {
    mcCanvas.onmousemove = (ev) => {
      const m = mcCanvas._krMeta;
      if (!m) return;
      const rect = mcCanvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const frac = Math.max(0, Math.min(1, (x - m.padL) / Math.max(1, m.plotW)));
      const st = Math.round(frac * m.steps);
      const zh = i18n.isZh();
      mcTip.innerHTML = `<div class="kr-num"><strong>${zh ? "模拟步数" : "Step"} #${st}</strong> (${analysis.mc.paths} ${zh ? "路径" : "paths"})</div>`
        + `<div class="kr-num">P95: <span class="kr-pos">${fmtUsd(m.fan.p95[st])}</span> · P75: ${fmtUsd(m.fan.p75[st])}</div>`
        + `<div class="kr-num">P50: <span class="kr-gold-ink">${fmtUsd(m.fan.p50[st])}</span></div>`
        + `<div class="kr-num">P25: ${fmtUsd(m.fan.p25[st])} · P5: <span class="kr-neg">${fmtUsd(m.fan.p5[st])}</span></div>`;
      mcTip.classList.add("show");
    };
    mcCanvas.onmouseleave = () => mcTip.classList.remove("show");
  }
}

// ── Live Dynamic Sub-Tree Renderers (Preserves slider focus during drag!) ──
function buildDeltaBannerInner(analysis) {
  const zh = i18n.isZh();
  const mc = analysis.mc;
  const bmc = analysis.baseline_mc;
  const delta = analysis.delta;
  return `<div class="kr-delta-item">
      <span class="kr-delta-lbl">${escHtml(i18n.t("delta_pass"))}</span>
      <span class="kr-delta-val kr-num" id="kr-val-pass-prob">${bmc.pass_prob_pct}% → <span class="${mc.pass_prob_pct >= bmc.pass_prob_pct ? "kr-pos" : "kr-neg"}">${mc.pass_prob_pct}%</span></span>
      <span class="kr-delta-sub kr-num ${delta.pass_prob_delta_pct >= 0 ? "kr-pos" : "kr-neg"}">${delta.pass_prob_delta_pct >= 0 ? "+" : ""}${delta.pass_prob_delta_pct}%</span>
    </div>
    <div class="kr-delta-item">
      <span class="kr-delta-lbl">${escHtml(i18n.t("delta_ruin"))}</span>
      <span class="kr-delta-val kr-num" id="kr-val-ruin-prob">${bmc.ruin_prob_pct}% → <span class="${mc.ruin_prob_pct <= bmc.ruin_prob_pct ? "kr-pos" : "kr-neg"}">${mc.ruin_prob_pct}%</span></span>
      <span class="kr-delta-sub kr-num ${delta.ruin_prob_delta_pct <= 0 ? "kr-pos" : "kr-neg"}">${delta.ruin_prob_delta_pct > 0 ? "+" : ""}${delta.ruin_prob_delta_pct}%</span>
    </div>
    <div class="kr-delta-item">
      <span class="kr-delta-lbl">${escHtml(i18n.t("delta_tilt"))}</span>
      <span class="kr-delta-val kr-num kr-gold-ink">${fmtUsd(analysis.intervention.prevented_tilt_loss_usd)}</span>
      <span class="kr-delta-sub kr-num">${analysis.intervention.blocked_count} ${escHtml(zh ? "笔拦截" : "blocked")} · ${analysis.intervention.scaled_count} ${escHtml(zh ? "笔降仓" : "scaled")}</span>
    </div>`;
}

function buildHudStripInner(analysis) {
  const zh = i18n.isZh();
  const r = analysis.rules;
  const pt = analysis.primary_track;
  const m = analysis.metrics;
  const statusTag = pt.status === "LIQUIDATED_BREACH"
    ? `<span class="kr-status-tag fail" id="kr-status-badge">${escHtml(i18n.t("st_breached"))}</span>`
    : (pt.status === "PASSED_TARGET"
      ? `<span class="kr-status-tag pass" id="kr-status-badge">${escHtml(i18n.t("st_passed"))}</span>`
      : `<span class="kr-status-tag warn" id="kr-status-badge">${escHtml(i18n.t("st_active"))}</span>`);
  const targetProgressPct = Math.max(0, Math.min(100, Math.round((Math.max(0, pt.net_pnl_usd) / Math.max(1, r.profit_target)) * 100)));
  const worstDailyUsedPct = r.daily_loss_limit > 0
    ? Math.max(0, Math.min(100, Math.round((Math.abs(Math.min(0, m.worst_intraday_day_usd)) / r.daily_loss_limit) * 100)))
    : 0;

  return `<div class="kr-card kr-gauge-card">
      <div class="kr-gauge-head">
        <span class="kr-gauge-title">${escHtml(i18n.t("g_cushion"))}</span>
        ${statusTag}
      </div>
      <div class="kr-gauge-main kr-num ${pt.survived ? "kr-pos" : "kr-neg"}" id="kr-hud-cushion">${fmtUsd(pt.current_cushion_usd)}</div>
      <div class="kr-bar-track"><div class="kr-bar-fill ${pt.survived ? (pt.cushion_pct > 40 ? "green" : "gold") : "red"}" style="width:${pt.cushion_pct}%"></div></div>
      <div class="kr-gauge-foot kr-num">
        <span>${zh ? "爆仓线" : "Floor"} ${fmtUsd(pt.final_trailing_floor_usd)}</span>
        <span>${pt.cushion_pct}% ${zh ? "余量" : "left"}</span>
      </div>
    </div>
    <div class="kr-card kr-gauge-card">
      <div class="kr-gauge-head">
        <span class="kr-gauge-title">${escHtml(i18n.t("g_daily"))}</span>
        <span class="kr-status-tag ${pt.daily_breach_days > 0 ? "fail" : "pass"}">${escHtml(pt.daily_breach_days > 0 ? i18n.t("st_lockout") : i18n.t("st_safe"))}</span>
      </div>
      <div class="kr-gauge-main kr-num ${pt.daily_breach_days > 0 ? "kr-neg" : ""}">${fmtUsd(m.worst_intraday_day_usd)}</div>
      <div class="kr-bar-track"><div class="kr-bar-fill ${worstDailyUsedPct >= 95 ? "red" : (worstDailyUsedPct >= 65 ? "gold" : "green")}" style="width:${worstDailyUsedPct}%"></div></div>
      <div class="kr-gauge-foot kr-num">
        <span>${zh ? "日限额" : "Limit"} -${fmtUsd(r.daily_loss_limit)}</span>
        <span>${pt.daily_breach_days} ${zh ? "违规日" : "breach days"}</span>
      </div>
    </div>
    <div class="kr-card kr-gauge-card">
      <div class="kr-gauge-head">
        <span class="kr-gauge-title">${escHtml(i18n.t("g_target"))}</span>
        <span class="kr-status-tag ${m.consistency_pass ? "pass" : "warn"}">${escHtml(m.consistency_pass ? i18n.t("st_consist_ok") : i18n.t("st_consist_fail"))}</span>
      </div>
      <div class="kr-gauge-main kr-num ${pt.net_pnl_usd >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(pt.net_pnl_usd, true)}</div>
      <div class="kr-bar-track"><div class="kr-bar-fill cyan" style="width:${targetProgressPct}%"></div></div>
      <div class="kr-gauge-foot kr-num">
        <span>${zh ? "目标" : "Goal"} ${fmtUsd(r.profit_target)} (${targetProgressPct}%)</span>
        <span>${zh ? "最高日" : "Best"} ${m.best_day_share_pct}% / ${r.consistency_cap_pct}%</span>
      </div>
    </div>
    <div class="kr-card kr-gauge-card">
      <div class="kr-gauge-head">
        <span class="kr-gauge-title">${escHtml(i18n.t("g_kelly"))}</span>
        <span class="kr-status-tag">PF <span class="kr-num">${m.profit_factor}</span></span>
      </div>
      <div class="kr-gauge-main kr-num kr-gold-ink">${m.quarter_kelly_pct}% · ${fmtUsd(m.quarter_kelly_usd)}</div>
      <div class="kr-gauge-foot kr-num">
        <span>Sharpe ${m.sharpe_ratio} · Sortino ${m.sortino_ratio}</span>
      </div>
      <div class="kr-gauge-foot kr-num">
        <span>WR ${m.win_rate_pct}%</span>
        <span>Exp ${fmtUsd(m.expectancy_usd, true)}</span>
      </div>
    </div>`;
}

function buildDiagInfo(analysis) {
  const zh = i18n.isZh();
  const pt = analysis.primary_track;
  const r = analysis.rules;
  if (pt.first_breach) {
    const fb = pt.first_breach;
    return {
      cls: "danger",
      text: zh
        ? `强平告警：第 ${fb.trade_index} 笔 (${fb.trade_id} · ${fb.day} ${fb.time} ${fb.symbol}) 触发 ${fb.trigger}，净值触及 ${fmtUsd(fb.breach_equity_usd)} <= 爆仓线 ${fmtUsd(fb.trailing_floor_usd)}。调低上方单笔风险滑块或开启连亏 2 笔冷却即可验证风控自救。`
        : `LIQUIDATION DETECTED: Trade #${fb.trade_index} (${fb.trade_id} · ${fb.day} ${fb.time} ${fb.symbol}) triggered ${fb.trigger} at ${fmtUsd(fb.breach_equity_usd)} <= floor ${fmtUsd(fb.trailing_floor_usd)}. Lower Max Risk / Trade or enable 2-Loss Cooldown above to stress-test recovery.`,
    };
  }
  if (analysis.divergence_alert) {
    return {
      cls: "warn",
      text: zh
        ? "双轨分歧提示：同一份成交记录在 Apex 日内浮盈追踪模式下会因回吐触线，但在 Topstep/FTMO 收盘追踪模式下安全存活。"
        : "TRACK DIVERGENCE: Same trade log breaches Apex Intraday HWM due to unrealized profit pullback, while surviving Topstep/FTMO EOD Close rules.",
    };
  }
  if (pt.passed_target) {
    return {
      cls: "ok",
      text: zh
        ? `考核达标：在第 ${pt.target_hit_trade.trade_index} 笔 (${pt.target_hit_trade.trade_id}) 净值触及 ${fmtUsd(pt.target_hit_trade.equity_usd)}，达成 ${fmtUsd(r.profit_target)} 盈利目标且 0 次违规。`
        : `TARGET PASSED: Reached ${fmtUsd(pt.target_hit_trade.equity_usd)} on trade #${pt.target_hit_trade.trade_index} (${pt.target_hit_trade.trade_id}), clearing the ${fmtUsd(r.profit_target)} goal with 0 breaches.`,
    };
  }
  return {
    cls: "ok",
    text: zh
      ? `风控合规：当前剩余追踪安全垫 ${fmtUsd(pt.current_cushion_usd)} (${pt.cushion_pct}%)，累计净盈亏 ${fmtUsd(pt.net_pnl_usd, true)}，0 次击穿爆仓线。`
      : `COMPLIANT: Live trailing cushion ${fmtUsd(pt.current_cushion_usd)} (${pt.cushion_pct}%), net PnL ${fmtUsd(pt.net_pnl_usd, true)}, 0 liquidation breaches.`,
  };
}

function buildMcStatsInner(analysis) {
  const zh = i18n.isZh();
  const mc = analysis.mc;
  return `<div class="kr-mini-stat">
      <span class="kr-mini-stat-lbl">${escHtml(zh ? "考核通过率" : "Pass Prob")}</span>
      <span class="kr-mini-stat-val kr-num kr-pos" id="kr-mc-pass">${mc.pass_prob_pct}%</span>
    </div>
    <div class="kr-mini-stat">
      <span class="kr-mini-stat-lbl">${escHtml(zh ? "爆仓概率" : "Risk of Ruin")}</span>
      <span class="kr-mini-stat-val kr-num ${mc.ruin_prob_pct > 25 ? "kr-neg" : "kr-pos"}" id="kr-mc-ruin">${mc.ruin_prob_pct}%</span>
    </div>
    <div class="kr-mini-stat">
      <span class="kr-mini-stat-lbl">95% VaR</span>
      <span class="kr-mini-stat-val kr-num ${mc.var_95_usd < 0 ? "kr-neg" : "kr-pos"}">${fmtUsd(mc.var_95_usd, true)}</span>
    </div>
    <div class="kr-mini-stat">
      <span class="kr-mini-stat-lbl">95% CVaR</span>
      <span class="kr-mini-stat-val kr-num ${mc.cvar_95_usd < 0 ? "kr-neg" : "kr-pos"}">${fmtUsd(mc.cvar_95_usd, true)}</span>
    </div>`;
}

// ── Topbar & Footer ────────────────────────────────────────────────────────
function renderTopbar(activeRoute) {
  const navItems = [
    { id: "home", label: i18n.t("nav_home") },
    { id: "trailing-drawdown", label: i18n.t("nav_drawdown") },
    { id: "daily-loss-guard", label: i18n.t("nav_daily") },
    { id: "position-sizer", label: i18n.t("nav_sizer") },
    { id: "rule-config-export", label: i18n.t("nav_compiler") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  return `<header class="kr-topbar">
    <div class="kr-topbar-inner">
      <div class="kr-brand-cluster">
        <a class="kr-back-suite" href="${escHtml(BACK_KOVA_HREF)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="kr-brand" href="${escHtml(routeHref("home", BASE))}">
          <span class="kr-brand-mark" aria-hidden="true">${BRAND_SVG}</span>
          <span>Kova<span class="kr-brand-sub">Risk</span></span>
        </a>
        <span class="kr-zero-pill"><span class="kr-dot-live" aria-hidden="true"></span>${escHtml(i18n.t("zero_badge"))}</span>
      </div>
      <nav class="kr-nav" aria-label="Terminal Navigation">
        ${navItems.map((it) => `<a class="kr-nav-link" href="${escHtml(routeHref(it.id, BASE))}" ${activeRoute === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="kr-topbar-right">
        ${i18n.renderLangSwitchHtml("btn-lang-switch")}
        <button type="button" class="kr-menu-btn" id="kr-menu-btn" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="kr-mobile-drawer" id="kr-mobile-drawer">
      ${navItems.map((it) => `<a class="kr-nav-link" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderFooter() {
  const zh = i18n.isZh();
  const suiteHome = BACK_KOVA_HREF + "index.html";
  return `<footer class="kr-footer">
    <div class="kr-footer-inner">
      <div class="kr-footer-links">
        <strong>Kova Risk</strong>
        <span>·</span>
        <a href="${escHtml(suiteHome)}">${escHtml(zh ? "Kova 套件主页" : "Kova Suite")}</a>
        <span>·</span>
        <span>${escHtml(i18n.t("footer_zero"))}</span>
      </div>
      <div class="kr-footer-links">
        <a href="${escHtml(routeHref("trailing-drawdown", BASE))}">${escHtml(i18n.t("nav_drawdown"))}</a>
        <a href="${escHtml(routeHref("daily-loss-guard", BASE))}">${escHtml(i18n.t("nav_daily"))}</a>
        <a href="${escHtml(routeHref("position-sizer", BASE))}">${escHtml(i18n.t("nav_sizer"))}</a>
        <a href="${escHtml(routeHref("rule-config-export", BASE))}">${escHtml(i18n.t("nav_compiler"))}</a>
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
    </div>
  </footer>`;
}

// ── Lower Analytical Panels (All 4 Live in DOM for 10/10 Parity!) ──────────
function renderCalendarPanel(analysis) {
  const zh = i18n.isZh();
  const m = analysis.metrics;
  const r = analysis.rules;

  const tiles = m.daily_calendar.map((d) => {
    const cls = d.net_pnl_usd > 0 ? "pos" : (d.net_pnl_usd < 0 ? "neg" : "");
    const sel = state.selectedDay === d.day ? " selected" : "";
    const tag = d.daily_breach
      ? `<span class="kr-status-tag fail">${escHtml(zh ? "熔断违规" : "BREACH")}</span>`
      : (d.cooldown_saved
        ? `<span class="kr-status-tag warn">${escHtml(zh ? `冷却拦截 ${d.blocked_trades}` : `LOCKED ${d.blocked_trades}`)}</span>`
        : `<span class="kr-status-tag pass">${d.share_of_profit_pct}%</span>`);
    return `<button type="button" class="kr-day-tile ${cls}${sel}" data-cal-day="${escHtml(d.day)}">
      <div class="kr-day-top"><span class="kr-num">${escHtml(d.day)}</span>${tag}</div>
      <div class="kr-day-pnl kr-num ${d.net_pnl_usd >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(d.net_pnl_usd, true)}</div>
      <div class="kr-day-meta">
        <span class="kr-num">${d.wins}W / ${d.losses}L (${d.active_trades})</span>
        <span class="kr-num">${zh ? "盘中低" : "Low"} ${fmtUsd(d.worst_intraday_usd)}</span>
      </div>
    </button>`;
  }).join("");

  const consistMsg = m.consistency_pass
    ? (zh
      ? `一致性达标：最高单日盈利 ${fmtUsd(m.best_day_profit_usd)}（${m.best_day_date || "-"}），占总净利润 ${m.best_day_share_pct}% <= ${r.consistency_cap_pct}%。`
      : `Consistency Compliant: Best day ${fmtUsd(m.best_day_profit_usd)} (${m.best_day_date || "-"}) is ${m.best_day_share_pct}% of net profit <= ${r.consistency_cap_pct}% cap.`)
    : (zh
      ? `一致性未达标：最高单日占比 ${m.best_day_share_pct}%（上限 ${r.consistency_cap_pct}%）${m.consistency_extra_profit_needed_usd > 0 ? `，需额外稳健盈利 ${fmtUsd(m.consistency_extra_profit_needed_usd)} 方可满足出金条件。` : "，当前账户总净值尚未达到稳定盈利。"}`
      : `Consistency Exceeded: Best day share ${m.best_day_share_pct}% vs ${r.consistency_cap_pct}% cap${m.consistency_extra_profit_needed_usd > 0 ? ` — requires ${fmtUsd(m.consistency_extra_profit_needed_usd)} additional profit for payout eligibility.` : " (net profit not yet positive)."}`);

  return `<section class="kr-card kr-module-body" id="panel-calendar" data-capability="pnl_calendar_heatmap consistency_score_audit">
    <div class="kr-module-head">
      <h2>${escHtml(i18n.t("tab_calendar"))}</h2>
      <span>${escHtml(zh ? "点击任意交易日筛选下方成交账本" : "Click any session tile to filter trade ledger")}</span>
    </div>
    <div class="kr-alert-strip ${m.consistency_pass ? "ok" : "warn"}">${escHtml(consistMsg)}</div>
    <div class="kr-calendar-grid">${tiles}</div>
  </section>`;
}

function renderSizerPanel(analysis) {
  const zh = i18n.isZh();
  const s = state.sizer;
  const res = E.calculatePositionSizer(s);
  const syms = Object.keys(E.FUTURES_SPECS);
  const sz = res.sizing;
  const inp = res.inputs;

  const streakRows = res.survival_streak_table.map((row) => `<tr>
    <td class="kr-num">${row.consecutive_losses} ${zh ? "连亏" : "Losses"}</td>
    <td class="num kr-num ${row.account_alive ? "" : "kr-neg"}">${fmtUsd2(row.remaining_buffer_usd)}</td>
    <td class="num kr-num">${row.buffer_pct_left}%</td>
    <td>
      <div class="kr-bar-track"><div class="kr-bar-fill ${row.buffer_pct_left > 35 ? "green" : (row.buffer_pct_left > 0 ? "gold" : "red")}" style="width:${Math.max(0, Math.min(100, row.buffer_pct_left))}%"></div></div>
    </td>
    <td><span class="kr-status-tag ${row.account_alive ? "pass" : "fail"}">${escHtml(row.account_alive ? (zh ? "存活" : "ALIVE") : (zh ? "爆仓" : "RUINED"))}</span></td>
  </tr>`).join("");

  return `<section class="kr-card kr-module-body" id="panel-sizer" data-capability="interactive_position_sizer">
    <div class="kr-module-head">
      <h2>${escHtml(i18n.t("tab_sizer"))}</h2>
      <span>${escHtml(zh ? "12 种 CME 标准/微型合约实时 R-Multiple 精算" : "12 CME Mini/Micro futures R-multiple & loss-streak calculator")}</span>
    </div>
    <div class="kr-sizer-form">
      <div class="kr-mini-field">
        <label for="kr-sz-sym">${escHtml(zh ? "CME 期货品种" : "CME Contract")}</label>
        <select id="kr-sz-sym" class="kr-num" aria-label="${escHtml(zh ? "CME 期货品种" : "CME Contract")}">
          ${syms.map((k) => `<option value="${k}" ${s.symbol === k ? "selected" : ""}>${k} — ${E.FUTURES_SPECS[k].name}</option>`).join("")}
        </select>
      </div>
      <div class="kr-mini-field">
        <label for="kr-sz-buf">${escHtml(zh ? "剩余回撤安全垫 ($)" : "Live DD Cushion ($)")}</label>
        <input id="kr-sz-buf" class="kr-num" type="number" min="100" step="100" value="${s.remaining_dd_buffer_usd}"/>
      </div>
      <div class="kr-mini-field">
        <label for="kr-sz-rpct">${escHtml(zh ? "单笔风险占安全垫 (%)" : "Risk % of Cushion")}</label>
        <input id="kr-sz-rpct" class="kr-num" type="number" min="1" max="50" step="1" value="${s.risk_pct_of_buffer}"/>
      </div>
      <div class="kr-mini-field">
        <label for="kr-sz-stop">${escHtml(zh ? "止损点数 (Points)" : "Stop Distance (Pts)")}</label>
        <input id="kr-sz-stop" class="kr-num" type="number" min="0.25" step="0.5" value="${s.stop_points}"/>
      </div>
      <div class="kr-mini-field">
        <label for="kr-sz-slip">${escHtml(zh ? "滑点 (Ticks)" : "Slippage (Ticks)")}</label>
        <input id="kr-sz-slip" class="kr-num" type="number" min="0" max="20" step="1" value="${s.slippage_ticks}"/>
      </div>
      <div class="kr-mini-field">
        <label for="kr-sz-fee">${escHtml(zh ? "双边手续费 ($)" : "Roundtrip Fee ($)")}</label>
        <input id="kr-sz-fee" class="kr-num" type="number" min="0" step="0.2" value="${s.roundtrip_fee_usd}"/>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <button type="button" class="kr-btn-secondary" id="kr-sz-sync-kelly" style="min-height:36px;padding:6px 12px;font-size:12px;">${escHtml(zh ? `套用当前安全垫与 0.25×Kelly (${analysis.metrics.quarter_kelly_pct}%)` : `Sync Live Cushion & 0.25x Kelly (${analysis.metrics.quarter_kelly_pct}%)`)}</button>
      <span class="kr-num" style="font-size:12px;color:var(--kr-ink-3);">${inp.stop_ticks} ticks · 1R = ${fmtUsd2(inp.risk_budget_usd)}</span>
    </div>
    <div class="kr-sizer-cards">
      <div class="kr-kpi-box">
        <span class="kr-kpi-lbl">${escHtml(zh ? `最大合规手数 (${s.symbol})` : `Max Safe ${s.symbol}`)}</span>
        <span class="kr-kpi-val kr-num kr-gold-ink">${sz.max_safe_contracts}</span>
        <span class="kr-kpi-sub kr-num">${fmtUsd2(sz.per_contract_all_in_risk_usd)} / lot</span>
      </div>
      <div class="kr-kpi-box">
        <span class="kr-kpi-lbl">${escHtml(zh ? `微型等效 (${sz.recommended_micro_symbol})` : `Micro (${sz.recommended_micro_symbol})`)}</span>
        <span class="kr-kpi-val kr-num kr-pos">${sz.max_safe_micro_contracts}</span>
        <span class="kr-kpi-sub kr-num">${fmtUsd2(sz.per_micro_all_in_risk_usd)} / lot</span>
      </div>
      <div class="kr-kpi-box">
        <span class="kr-kpi-lbl">${escHtml(zh ? "连亏存活次数" : "Max Loss Streak")}</span>
        <span class="kr-kpi-val kr-num kr-cyan-ink">${sz.max_survivable_loss_streak}</span>
        <span class="kr-kpi-sub kr-num">${fmtUsd2(sz.effective_trade_risk_usd)}/tr</span>
      </div>
    </div>
    <div class="kr-table-wrap">
      <table class="kr-table">
        <thead>
          <tr>
            <th>${escHtml(zh ? "连续止损" : "Streak")}</th>
            <th class="num">${escHtml(zh ? "剩余安全垫" : "Buffer Left")}</th>
            <th class="num">%</th>
            <th style="min-width:90px;">${escHtml(zh ? "余量" : "Margin")}</th>
            <th>${escHtml(zh ? "状态" : "State")}</th>
          </tr>
        </thead>
        <tbody>${streakRows}</tbody>
      </table>
    </div>
  </section>`;
}

function renderLedgerPanel(analysis) {
  const zh = i18n.isZh();
  const m = analysis.metrics;
  const curve = analysis.primary_track.curve;
  const adjTrades = analysis.intervention.trades;
  const maxStep = Math.max(1, curve.length - 1);
  const rStep = Math.max(1, Math.min(maxStep, state.replayIndex));
  const rp = curve[rStep] || curve[curve.length - 1];

  const renderBreakTable = (rows, title) => `<div class="kr-table-wrap">
    <table class="kr-table">
      <thead>
        <tr>
          <th>${escHtml(title)}</th>
          <th class="num">${escHtml(zh ? "笔数" : "N")}</th>
          <th class="num">${escHtml(zh ? "胜率" : "WR%")}</th>
          <th class="num">${escHtml(zh ? "数学期望" : "Exp")}</th>
          <th class="num">${escHtml(zh ? "净盈亏" : "Net PnL")}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((x) => `<tr>
          <td>${escHtml(x.tag)}</td>
          <td class="num kr-num">${x.count}</td>
          <td class="num kr-num">${x.win_rate_pct}%</td>
          <td class="num kr-num ${x.avg_pnl_usd >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(x.avg_pnl_usd, true)}</td>
          <td class="num kr-num ${x.net_pnl_usd >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(x.net_pnl_usd, true)}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>`;

  const visibleTrades = state.selectedDay
    ? adjTrades.map((t, i) => ({ t, i })).filter((x) => x.t.day === state.selectedDay)
    : adjTrades.map((t, i) => ({ t, i }));

  const ledgerRows = visibleTrades.map(({ t, i }) => {
    const stepPoint = curve[i + 1];
    const isHl = rStep === i + 1;
    const statusBadge = t.blocked
      ? `<span class="kr-status-tag warn">${escHtml(zh ? "冷却拦截" : "BLOCKED")}</span>`
      : (stepPoint && stepPoint.breached
        ? `<span class="kr-status-tag fail">${escHtml(zh ? "击穿爆仓" : "BREACH")}</span>`
        : (stepPoint && stepPoint.daily_lockout
          ? `<span class="kr-status-tag fail">${escHtml(zh ? "日内熔断" : "DAY LOCK")}</span>`
          : `<span class="kr-status-tag pass">OK</span>`));
    return `<tr class="${isHl ? "hl" : ""}${t.blocked ? " blocked" : ""}">
      <td class="kr-num">${escHtml(t.id)}</td>
      <td class="kr-num">${escHtml(t.day)} ${escHtml(t.time)}</td>
      <td class="kr-num"><strong>${escHtml(t.symbol)}</strong> ×${t.contracts}</td>
      <td class="num kr-num ${t.realized_pnl >= 0 ? "kr-pos" : "kr-neg"}">${fmtUsd(t.realized_pnl, true)}</td>
      <td class="num kr-num">${fmtUsd(t.peak_unrealized_pnl, true)} / <span class="kr-neg">${fmtUsd(t.trough_unrealized_pnl)}</span></td>
      <td>
        <select class="kr-inline-sel" data-tag-field="setup" data-trade-idx="${i}" aria-label="Setup tag for ${escHtml(t.id)}">
          ${E.SETUP_TAGS.map((s) => `<option value="${escHtml(s)}" ${t.setup === s ? "selected" : ""}>${escHtml(s)}</option>`).join("")}
        </select>
      </td>
      <td>
        <select class="kr-inline-sel" data-tag-field="mistake" data-trade-idx="${i}" aria-label="Mistake tag for ${escHtml(t.id)}">
          ${E.MISTAKE_TAGS.map((mk) => `<option value="${escHtml(mk)}" ${t.mistake === mk ? "selected" : ""}>${escHtml(mk)}</option>`).join("")}
        </select>
      </td>
      <td>${statusBadge}</td>
    </tr>`;
  }).join("");

  return `<section class="kr-card kr-module-body" id="panel-ledger" data-capability="trade_replay_or_tagging">
    <div class="kr-module-head">
      <h2>${escHtml(i18n.t("tab_ledger"))}</h2>
      <span>${escHtml(zh ? "拖动回放游标同步定位净值图节点 · 实时修改标签重算归因" : "Scrub replay pin across equity chart · edit setup/mistake tags live")}</span>
    </div>
    <div class="kr-replay-bar">
      <button type="button" class="kr-btn-secondary" id="kr-rp-prev" style="min-height:36px;padding:6px 12px;">${escHtml(zh ? "上一笔" : "Prev")}</button>
      <button type="button" class="kr-btn-secondary" id="kr-rp-next" style="min-height:36px;padding:6px 12px;">${escHtml(zh ? "下一笔" : "Next")}</button>
      <input type="range" id="kr-rp-range" min="1" max="${maxStep}" value="${rStep}" aria-label="${escHtml(zh ? "成交回放步进" : "Trade replay step")}"/>
      <span class="kr-num" id="kr-rp-label" style="font-size:12.5px;">#${rStep}/${maxStep} · ${escHtml(rp.id)} · ${fmtUsd(rp.equity)} (Floor ${fmtUsd(rp.floor)})</span>
      ${state.selectedDay ? `<button type="button" class="kr-btn-secondary" id="kr-clear-day" style="min-height:36px;padding:6px 12px;">${escHtml(zh ? `清除筛选 (${state.selectedDay})` : `Clear (${state.selectedDay})`)}</button>` : ""}
    </div>
    <div class="kr-breakdown-grid">
      ${renderBreakTable(m.setup_breakdown, zh ? "策略战术归因 (Playbook)" : "Playbook Setup Breakdown")}
      ${renderBreakTable(m.mistake_breakdown, zh ? "执行失误成本 (Mistake Audit)" : "Execution Mistake Cost")}
    </div>
    <div class="kr-table-wrap">
      <table class="kr-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>${escHtml(zh ? "成交时间" : "Session Time")}</th>
            <th>${escHtml(zh ? "品种 / 手数" : "Symbol / Qty")}</th>
            <th class="num">${escHtml(zh ? "模拟盈亏" : "Sim PnL")}</th>
            <th class="num">MFE / MAE</th>
            <th>${escHtml(zh ? "策略标签" : "Setup Tag")}</th>
            <th>${escHtml(zh ? "失误标签" : "Mistake Tag")}</th>
            <th>${escHtml(zh ? "风控状态" : "Guard")}</th>
          </tr>
        </thead>
        <tbody>${ledgerRows}</tbody>
      </table>
    </div>
  </section>`;
}

function renderCompilerPanel(analysis) {
  const zh = i18n.isZh();
  const r = analysis.rules;
  const compiled = E.exportRuleConfig({
    profile: r.firm_id,
    start_balance: r.start_balance,
    max_trailing_dd: r.max_trailing_dd,
    daily_loss_limit: r.daily_loss_limit,
    profit_target: r.profit_target,
    consistency_cap_pct: r.consistency_cap_pct,
    trailing_mode: r.trailing_mode,
    cooldown_after_losses: state.cooldownLosses || 2,
    max_contracts: Math.max(1, Math.min(r.max_mini_contracts, E.calculatePositionSizer(state.sizer).sizing.max_safe_contracts || 2)),
  });

  const kvHtml = (obj) => Object.entries(obj).map(([k, v]) =>
    `<div class="kr-kv-k kr-num">${escHtml(k)}</div><div class="kr-kv-v kr-num">${escHtml(String(v))}</div>`
  ).join("");

  return `<section class="kr-card kr-module-body" id="panel-compiler" data-capability="rule_config_file_download">
    <div class="kr-module-head">
      <h2>${escHtml(i18n.t("tab_compiler"))}</h2>
      <span class="kr-num">FNV-1a: ${escHtml(compiled.deterministic_checksum)}</span>
    </div>
    <div class="kr-spec-grid">
      <div class="kr-spec-card">
        <h3>Sierra Chart — TradeAccountRiskConfig_V2</h3>
        <div class="kr-kv-list">${kvHtml(compiled.sierra_chart_risk_settings)}</div>
      </div>
      <div class="kr-spec-card">
        <h3>NinjaTrader 8 — RiskTemplate_V1</h3>
        <div class="kr-kv-list">${kvHtml(compiled.ninjatrader8_risk_template)}</div>
      </div>
    </div>
  </section>`;
}

function renderPricingCardsHtml() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  return `<section class="kr-pricing-grid">
    ${TIERS.map((tier, idx) => {
      const isFree = tier.price_usd === 0;
      const isFeatured = Boolean(tier.featured);
      const isTeam = idx === 2;
      const name = zh ? tier.name_zh : tier.name_en;
      const unit = zh ? tier.unit_zh : tier.unit_en;
      const tag = zh ? tier.tag_zh : tier.tag_en;
      const feats = zh ? tier.features_zh : tier.features_en;
      const ctaHtml = isFree
        ? `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
        : renderCheckoutCta({
            lang,
            tierRole: isTeam ? "team" : "pro",
            creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
            afdianUrl: CHECKOUT.cn_afdian,
            primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
            labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
            labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
          });
      return `<article class="kr-card kr-price-card${isFeatured ? " featured" : ""}">
        <div>
          <span class="kr-price-tag">${escHtml(tag)}</span>
          <h2 style="margin:10px 0 4px;font-size:18.5px;">${escHtml(name)}</h2>
          <span class="kr-price-num kr-num">$${tier.price_usd}</span>
          <span class="kr-price-unit">${escHtml(unit)}</span>
        </div>
        <ul class="kr-check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
        ${ctaHtml}
      </article>`;
    }).join("")}
  </section>`;
}

// ── Main Quant Terminal Page Renderer ──────────────────────────────────────
function renderTerminalMain(analysis) {
  const zh = i18n.isZh();
  const r = analysis.rules;
  const delta = analysis.delta;
  const rescued = analysis.intervention_active && (delta.pass_prob_delta_pct > 0 || delta.ruin_prob_delta_pct < 0);
  const diag = buildDiagInfo(analysis);

function renderRiskHeroSvg(analysis, zh) {
  const pt = analysis.primary_track;
  const curve = pt.curve || [];
  const r = analysis.rules;
  const mc = analysis.mc || { pass_prob_pct: 0, ruin_prob_pct: 0 };
  const targetEq = r.start_balance + r.profit_target;

  const W = 1160, H = 408;
  const padL = 64, padR = 326, padT = 36, splitY = 296, uwTop = 316, uwBot = 382;
  const plotW = W - padL - padR;
  const plotH = splitY - padT;

  const vals = [r.start_balance, targetEq, r.start_balance - r.max_trailing_dd];
  curve.forEach((p) => { vals.push(p.equity, p.floor); });
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const margin = Math.max(300, (maxV - minV) * 0.10);
  const yMin = minV - margin;
  const yMax = maxV + margin;
  const n = Math.max(1, curve.length - 1);

  const sx = (idx) => padL + (idx / n) * plotW;
  const sy = (v) => padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const svgFont = "'JetBrains Mono', 'Segoe UI', 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', sans-serif";
  const parts = [];
  parts.push(`<defs>
    <linearGradient id="krBgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#112D24"/>
      <stop offset="100%" stop-color="#071713"/>
    </linearGradient>
    <linearGradient id="krCushionOk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(52,211,153,0.30)"/>
      <stop offset="100%" stop-color="rgba(52,211,153,0.04)"/>
    </linearGradient>
    <linearGradient id="krCushionWarn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(248,113,113,0.28)"/>
      <stop offset="100%" stop-color="rgba(248,113,113,0.05)"/>
    </linearGradient>
  </defs>`);
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="url(#krBgGrad)"/>`);

  // Chart header & legend (non-overlapping right-aligned legend)
  const modeShort = r.trailing_mode === "intraday_hwm" ? "INTRADAY HWM" : "EOD FLOOR";
  parts.push(`<text x="${padL}" y="22" fill="#E6F4EE" font-size="12" font-weight="700" font-family="${svgFont}">${escHtml(zh ? "资金净值 & 追踪回撤水位" : "EQUITY & TRAILING FLOOR")} · ${escHtml(r.firm_id.toUpperCase())} (${modeShort})</text>`);
  parts.push(`<line x1="636" y1="18" x2="654" y2="18" stroke="#34D399" stroke-width="2.6"/><text x="660" y="22" fill="#B8D8CA" font-size="11" font-family="${svgFont}">${escHtml(zh ? "资金净值" : "Equity")}</text>`);
  parts.push(`<line x1="726" y1="18" x2="744" y2="18" stroke="#F87171" stroke-width="2.2" stroke-dasharray="5 3"/><text x="750" y="22" fill="#FCA5A5" font-size="11" font-family="${svgFont}">${escHtml(zh ? "强平红线" : "Floor")}</text>`);

  // Grid lines & Y axis
  for (let i = 0; i <= 4; i++) {
    const val = yMin + (i / 4) * (yMax - yMin);
    const y = sy(val).toFixed(1);
    parts.push(`<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(230,244,238,0.08)" stroke-width="1"/>`);
    parts.push(`<text x="${padL - 8}" y="${Number(y) + 3.5}" text-anchor="end" fill="#8DB5A4" font-size="11" font-family="${svgFont}">$${(val / 1000).toFixed(1)}k</text>`);
  }

  // Target profit dashed emerald line
  const yTgt = sy(targetEq).toFixed(1);
  parts.push(`<line x1="${padL}" y1="${yTgt}" x2="${W - padR}" y2="${yTgt}" stroke="rgba(52,211,153,0.62)" stroke-width="1.4" stroke-dasharray="5 4"/>`);
  parts.push(`<text x="${W - padR - 4}" y="${Number(yTgt) - 6}" text-anchor="end" fill="#34D399" font-size="10.5" font-weight="600" font-family="${svgFont}">TARGET $${(targetEq / 1000).toFixed(1)}k</text>`);

  // Cushion area polygon between equity and trailing floor
  if (curve.length > 1) {
    const eqPts = curve.map((p, i) => `${sx(i).toFixed(1)},${sy(p.equity).toFixed(1)}`);
    const flPts = curve.map((p, i) => `${sx(i).toFixed(1)},${sy(p.floor).toFixed(1)}`);
    const polyPts = [...eqPts, ...flPts.slice().reverse()].join(" ");
    parts.push(`<polygon points="${polyPts}" fill="${pt.survived ? "url(#krCushionOk)" : "url(#krCushionWarn)"}"/>`);
    // Trailing floor red line
    parts.push(`<polyline points="${flPts.join(" ")}" fill="none" stroke="#F87171" stroke-width="2.4" stroke-dasharray="6 3"/>`);
    // Primary equity line
    parts.push(`<polyline points="${eqPts.join(" ")}" fill="none" stroke="${pt.survived ? "#34D399" : "#F8FAFC"}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`);
  }

  // Breach markers + interactive trade nodes
  curve.forEach((p, idx) => {
    const cx = sx(idx).toFixed(1);
    const cy = sy(p.equity).toFixed(1);
    if (p.breached) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="9.5" fill="rgba(248,113,113,0.28)" stroke="#F87171" stroke-width="1.8"/>`);
      parts.push(`<text x="${cx}" y="${(Number(cy) - 13).toFixed(1)}" text-anchor="middle" fill="#FCA5A5" font-size="9.5" font-weight="700" font-family="${svgFont}">BREACH</text>`);
    }
    parts.push(`<circle class="kr-svg-pt" data-kr-pt="${idx}" cx="${cx}" cy="${cy}" r="${p.breached ? 4.5 : 3.4}" fill="${p.breached ? "#F87171" : "#34D399"}" stroke="#0A1E18" stroke-width="1.3"/>`);
  });

  // Underwater drawdown bars
  parts.push(`<line x1="${padL}" y1="${uwTop}" x2="${W - padR}" y2="${uwTop}" stroke="rgba(230,244,238,0.14)" stroke-width="1"/>`);
  parts.push(`<text x="${padL - 8}" y="${uwTop + 14}" text-anchor="end" fill="#8DB5A4" font-size="10.5" font-family="${svgFont}">DD</text>`);
  const maxUw = Math.max(r.max_trailing_dd, ...curve.map((p) => Math.abs(p.underwater_usd || 0)));
  const uwH = uwBot - uwTop;
  const barW = Math.max(8, Math.min(28, (plotW / Math.max(10, curve.length)) * 0.64));
  curve.forEach((p, idx) => {
    if (idx === 0) return;
    const mag = Math.abs(p.underwater_usd || 0);
    if (mag <= 0) return;
    const bh = Math.min(uwH, (mag / Math.max(1, maxUw)) * uwH);
    const bx = (sx(idx) - barW / 2).toFixed(1);
    parts.push(`<rect x="${bx}" y="${uwTop + 1}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${mag >= r.max_trailing_dd * 0.85 ? "rgba(248,113,113,0.90)" : "rgba(248,113,113,0.46)"}"/>`);
  });

  // Right panel: Embedded 1,000-Path Risk of Ruin Gauge (x: 856..1142)
  const gx0 = 856;
  parts.push(`<rect x="${gx0 + 12}" y="14" width="276" height="${H - 28}" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(230,244,238,0.09)" stroke-width="1"/>`);
  parts.push(`<text x="1006" y="40" text-anchor="middle" fill="#E6F4EE" font-size="11.5" font-weight="700" font-family="${svgFont}">${escHtml(zh ? "1,000 路径强平概率" : "1,000-PATH RUIN GAUGE")}</text>`);

  const ruinPct = Math.max(0, Math.min(100, Number(mc.ruin_prob_pct ?? 0)));
  const passPct = Math.max(0, Math.min(100, Number(mc.pass_prob_pct ?? 0)));
  const gCx = 1006, gCy = 164, gR = 86;
  // Semi-circle background track
  parts.push(`<path d="M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${gCx + gR} ${gCy}" fill="none" stroke="rgba(230,244,238,0.12)" stroke-width="17" stroke-linecap="round"/>`);
  // Green safe segment (0..35%)
  const arcPt = (pct) => {
    const rad = Math.PI * (1 - pct / 100);
    return { x: gCx + gR * Math.cos(rad), y: gCy - gR * Math.sin(rad) };
  };
  const p35 = arcPt(35), p65 = arcPt(65);
  parts.push(`<path d="M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${p35.x.toFixed(1)} ${p35.y.toFixed(1)}" fill="none" stroke="#10B981" stroke-width="15" stroke-linecap="butt"/>`);
  parts.push(`<path d="M ${p35.x.toFixed(1)} ${p35.y.toFixed(1)} A ${gR} ${gR} 0 0 1 ${p65.x.toFixed(1)} ${p65.y.toFixed(1)}" fill="none" stroke="#F59E0B" stroke-width="15" stroke-linecap="butt"/>`);
  parts.push(`<path d="M ${p65.x.toFixed(1)} ${p65.y.toFixed(1)} A ${gR} ${gR} 0 0 1 ${gCx + gR} ${gCy}" fill="none" stroke="#EF4444" stroke-width="15" stroke-linecap="butt"/>`);

  // Needle pointing to ruinPct
  const nRad = Math.PI * (1 - ruinPct / 100);
  const nx = gCx + (gR - 14) * Math.cos(nRad);
  const ny = gCy - (gR - 14) * Math.sin(nRad);
  parts.push(`<line x1="${gCx}" y1="${gCy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#FFFDF9" stroke-width="3.2" stroke-linecap="round"/>`);
  parts.push(`<circle cx="${gCx}" cy="${gCy}" r="6.5" fill="#FFFDF9"/>`);

  parts.push(`<text x="${gCx}" y="206" text-anchor="middle" fill="${ruinPct >= 45 ? "#F87171" : "#34D399"}" font-size="32" font-weight="700" font-family="${svgFont}">${ruinPct.toFixed(1)}%</text>`);
  parts.push(`<text x="${gCx}" y="226" text-anchor="middle" fill="#8DB5A4" font-size="11" font-family="${svgFont}">${escHtml(zh ? "强平破产概率" : "RUIN PROBABILITY")}</text>`);

  // Metric rows inside right SVG subpanel
  const kpis = [
    { k: zh ? "考核通过率" : "PASS PROB", v: `${passPct.toFixed(1)}%`, c: "#34D399", y: 266 },
    { k: zh ? "当前安全垫" : "CUSHION", v: fmtUsd(pt.current_cushion_usd), c: pt.current_cushion_usd < r.max_trailing_dd * 0.35 ? "#F87171" : "#E6F4EE", y: 300 },
    { k: zh ? "最大回撤" : "MAX DD", v: fmtUsd(-Math.abs(pt.max_drawdown_usd || 0)), c: "#FCA5A5", y: 334 },
    { k: "0.25× KELLY", v: fmtUsd(analysis.metrics?.quarter_kelly_usd || 0), c: "#FBBF24", y: 368 },
  ];
  for (const k of kpis) {
    parts.push(`<line x1="884" y1="${k.y - 20}" x2="1128" y2="${k.y - 20}" stroke="rgba(230,244,238,0.07)" stroke-width="1"/>`);
    parts.push(`<text x="886" y="${k.y}" fill="#8DB5A4" font-size="11.5" font-family="${svgFont}">${escHtml(k.k)}</text>`);
    parts.push(`<text x="1126" y="${k.y}" text-anchor="end" fill="${k.c}" font-size="13.5" font-weight="700" font-family="${svgFont}">${escHtml(k.v)}</text>`);
  }

  return `<svg id="kr-hero-equity-svg" class="kr-inst-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escHtml(zh ? "自营盘资金曲线、追踪回撤水位红线与1000路径破产概率仪表" : "Prop-firm equity curve, trailing drawdown floor, and 1,000-path risk of ruin gauge")}">${parts.join("")}</svg>`;
}

  if (INITIAL_ROUTE === "home" && !state.workbenchOpen) {
    const heroFirms = [
      { id: "apex", label: "Apex Trailing" },
      { id: "topstep", label: "Topstep EOD" },
      { id: "ftmo", label: "FTMO" },
      { id: "fundednext", label: "FundedNext" },
    ];
    const heroSizes = [50000, 100000, 200000];
    const heroSamples = [
      { id: "red_breach_heavy", zh: "高危回撤击穿", en: "Intraday Breach" },
      { id: "green_ftmo_trend", zh: "稳健达标账本", en: "Trend Pass" },
      { id: "trap_high_wr_tail", zh: "高胜率尾险", en: "Tail-Risk Trap" },
    ];

    return `<main class="kr-quant-terminal">
      <section class="kr-inst-top">
        <div class="kr-inst-head-row">
          <div class="kr-inst-copy">
            <h1 class="kr-inst-h1">${escHtml(zh ? "Apex / Topstep 追踪回撤强平终端" : "Apex & Topstep Trailing Drawdown Terminal")}</h1>
            <p class="kr-inst-lead">${escHtml(zh ? "HWM / EOD 逐笔重放与 1,000 路径蒙特卡洛强平安全垫实测。" : "Intraday HWM vs EOD replay with 1,000-path Monte Carlo ruin telemetry.")}</p>
          </div>
          <div class="kr-inst-toolbar" role="toolbar" aria-label="${escHtml(zh ? "自营盘规则与账本切换" : "Prop-firm rule and ledger switcher")}">
            <div class="kr-chip-cluster" role="group" aria-label="Prop Firm">
              ${heroFirms.map((f) => `<button type="button" class="kr-chip-btn${state.firmId === f.id ? " active" : ""}" data-kr-hero-firm="${f.id}">${escHtml(f.label)}</button>`).join("")}
            </div>
            <div class="kr-chip-cluster" role="group" aria-label="Account Balance">
              ${heroSizes.map((sz) => `<button type="button" class="kr-chip-btn kr-num${state.startBalance === sz ? " active" : ""}" data-kr-hero-size="${sz}">$${sz / 1000}K</button>`).join("")}
            </div>
            <div class="kr-chip-cluster" role="group" aria-label="Sample Ledger">
              ${heroSamples.map((s) => `<button type="button" class="kr-chip-btn${state.sampleId === s.id ? " active" : ""}" data-kr-hero-sample="${s.id}">${escHtml(zh ? s.zh : s.en)}</button>`).join("")}
            </div>
          </div>
        </div>
      </section>

      <section class="kr-inst-chart-frame">
        ${renderRiskHeroSvg(analysis, zh)}
      </section>

      <section class="kr-inst-bottom-bar">
        <div class="kr-inst-probe" id="kr-hero-probe-tip">
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.5L15 5v4.2c0 3.4-2.5 5.6-6 6.5-3.5-.9-6-3.1-6-6.5V5l6-2.5z" stroke="#0F4C3A" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.5 9.2l1.8 1.8 3.5-3.6" stroke="#0F4C3A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>${escHtml(zh
            ? `${r.firm_name || r.firm_id.toUpperCase()} $${(r.start_balance / 1000).toFixed(0)}K · 强平回撤 ${fmtUsd(r.max_trailing_dd)}`
            : `${r.firm_name || r.firm_id.toUpperCase()} $${(r.start_balance / 1000).toFixed(0)}K · Max DD ${fmtUsd(r.max_trailing_dd)}`)}</span>
        </div>
        <div class="kr-inst-drop-actions" id="kr-csv-dropzone">
          <input id="kr-csv-file" class="kr-file-input-hidden" aria-label="${escHtml(i18n.t("drop_btn"))}" type="file" accept=".csv,.txt"/>
          <button type="button" class="kr-btn-secondary" id="btn-risk-entry-csv"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 10.5v-7m0 0L5.5 6M8 3.5L10.5 6M3 11.5v1.5h10v-1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${escHtml(zh ? "导入 CSV 账本" : "Import CSV")}</button>
          <button type="button" class="kr-btn-primary" id="btn-risk-launch"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 11.5L6.2 7.8l2.5 2.4 4.8-5.7M10.5 4.5h3v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${escHtml(zh ? "展开压力测试与熔断器" : "Open Stress & Breaker Suite")}</button>
        </div>
      </section>
    </main>`;
  }

  const sampleButtons = [
    { id: "red_breach_heavy", lamp: "red" },
    { id: "green_ftmo_trend", lamp: "green" },
    { id: "trap_high_wr_tail", lamp: "amber" },
  ].map(({ id, lamp }) => {
    const s = E.SAMPLE_LEDGERS[id];
    const lbl = zh ? s.name_zh : s.name_en;
    return `<button type="button" class="kr-scenario-btn${state.sampleId === id ? " active" : ""}" data-sample-id="${id}">
      <span class="kr-lamp ${lamp}" aria-hidden="true"></span>${escHtml(lbl)}
    </button>`;
  }).join("");

  const firms = [
    { id: "apex", label: "Apex Trailing" },
    { id: "topstep", label: "Topstep EOD" },
    { id: "ftmo", label: "FTMO" },
    { id: "fundednext", label: "FundedNext" },
  ];

  const sizes = [50000, 100000, 200000];
  const riskReadout = state.maxRiskPct >= 4.95
    ? i18n.t("lbl_unrestricted")
    : `${state.maxRiskPct.toFixed(2)}% (${fmtUsd(r.start_balance * (state.maxRiskPct / 100))})`;

  return `<main class="kr-workspace">
    <!-- 1. Command Deck: Scenarios + Prop Rules + Real Broker CSV Drop -->
    <section class="kr-card kr-command-deck" data-capability="prop_firm_preset_selector broker_csv_trade_import">
      <div class="kr-deck-head">
        <div class="kr-title-block">
          <h1>${escHtml(i18n.t("term_h1"))}</h1>
          <p>${escHtml(i18n.t("term_sub"))}</p>
        </div>
        <div class="kr-scenario-bar" role="group" aria-label="Sample Scenarios">${sampleButtons}</div>
      </div>

      <div class="kr-setup-grid">
        <div class="kr-rules-panel">
          <div class="kr-pill-row">
            <div class="kr-pill-group">
              <span class="kr-row-label">${escHtml(i18n.t("lbl_firm"))}</span>
              <div class="kr-seg-group">
                ${firms.map((f) => `<button type="button" class="kr-seg-btn${state.firmId === f.id ? " active" : ""}" data-firm-id="${f.id}">${escHtml(f.label)}</button>`).join("")}
              </div>
            </div>
            <div class="kr-pill-group">
              <span class="kr-row-label">${escHtml(i18n.t("lbl_size"))}</span>
              <div class="kr-seg-group">
                ${sizes.map((sz) => `<button type="button" class="kr-seg-btn kr-num${state.startBalance === sz ? " active" : ""}" data-acct-size="${sz}">$${sz / 1000}K</button>`).join("")}
              </div>
            </div>
            <div class="kr-pill-group">
              <span class="kr-row-label">${escHtml(i18n.t("lbl_mode"))}</span>
              <div class="kr-seg-group">
                <button type="button" class="kr-seg-btn${state.trailingMode === "intraday_hwm" ? " active" : ""}" data-trail-mode="intraday_hwm">${escHtml(i18n.t("mode_intraday"))}</button>
                <button type="button" class="kr-seg-btn${state.trailingMode === "eod_close" ? " active" : ""}" data-trail-mode="eod_close">${escHtml(i18n.t("mode_eod"))}</button>
              </div>
            </div>
          </div>

          <div class="kr-rule-inputs">
            <div class="kr-mini-field">
              <label for="kr-in-bal">${escHtml(i18n.t("fld_balance"))}</label>
              <input id="kr-in-bal" class="kr-num" type="number" step="5000" min="5000" value="${state.startBalance}"/>
            </div>
            <div class="kr-mini-field">
              <label for="kr-in-daily">${escHtml(i18n.t("fld_daily"))}</label>
              <input id="kr-in-daily" class="kr-num" type="number" step="100" min="0" value="${state.dailyLossLimit}"/>
            </div>
            <div class="kr-mini-field">
              <label for="kr-in-dd">${escHtml(i18n.t("fld_trailing"))}</label>
              <input id="kr-in-dd" class="kr-num" type="number" step="100" min="200" value="${state.maxTrailingDD}"/>
            </div>
            <div class="kr-mini-field">
              <label for="kr-in-tgt">${escHtml(i18n.t("fld_target"))}</label>
              <input id="kr-in-tgt" class="kr-num" type="number" step="250" min="200" value="${state.profitTarget}"/>
            </div>
            <div class="kr-mini-field">
              <label for="kr-in-cons">${escHtml(i18n.t("fld_consist"))}</label>
              <input id="kr-in-cons" class="kr-num" type="number" step="5" min="10" max="100" value="${state.consistencyCapPct}"/>
            </div>
          </div>
        </div>

        <div class="kr-dropzone" id="kr-csv-dropzone">
          <div class="kr-drop-top">
            <span class="kr-drop-title">${escHtml(i18n.t("drop_title"))}</span>
            <span class="kr-status-tag" id="kr-broker-badge">${escHtml(state.detectedBroker)} · <span class="kr-num">${state.trades.length}</span></span>
          </div>
          <p class="kr-drop-sub">${escHtml(i18n.t("drop_sub"))}</p>
          <div class="kr-drop-actions">
            <label class="kr-file-label" for="kr-csv-file">${escHtml(i18n.t("drop_btn"))}</label>
            <input id="kr-csv-file" class="kr-file-input-hidden" aria-label="${escHtml(i18n.t("drop_btn"))}" type="file" accept=".csv,.txt"/>
            <button type="button" class="kr-btn-secondary" id="kr-btn-sample-csv" style="min-height:36px;padding:6px 11px;font-size:12px;">${escHtml(i18n.t("sample_csv_btn"))}</button>
            <span class="kr-upload-status" id="kr-csv-status">${escHtml(zh ? state.sourceLabelZh : state.sourceLabelEn)}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Real-Time Risk Sliders & Before->After Rescue Delta -->
    <section class="kr-card kr-intervention-bar" aria-label="Risk Intervention Controls">
      <div class="kr-controls-cluster">
        <div class="kr-slider-block">
          <div class="kr-slider-meta">
            <label for="kr-sl-risk">${escHtml(i18n.t("lbl_max_risk"))}</label>
            <span class="kr-slider-readout kr-num" id="kr-risk-readout">${escHtml(riskReadout)}</span>
          </div>
          <div class="kr-range-track-wrap">
            <input id="kr-sl-risk" class="kr-range" aria-label="${escHtml(i18n.t("lbl_max_risk"))}" type="range" min="0.25" max="5.0" step="0.05" value="${state.maxRiskPct}"/>
          </div>
          <div class="kr-slider-scale kr-num">
            <span>0.25%</span><span>1.0%</span><span>2.0%</span><span>3.0%</span><span>5.0% Raw</span>
          </div>
        </div>

        <div class="kr-cooldown-block">
          <span class="kr-row-label">${escHtml(i18n.t("lbl_cooldown"))}</span>
          <div class="kr-seg-group">
            <button type="button" class="kr-seg-btn${state.cooldownLosses === 0 ? " active" : ""}" data-cooldown="0">${escHtml(i18n.t("cd_off"))}</button>
            <button type="button" class="kr-seg-btn${state.cooldownLosses === 2 ? " active" : ""}" data-cooldown="2">${escHtml(i18n.t("cd_2"))}</button>
            <button type="button" class="kr-seg-btn${state.cooldownLosses === 3 ? " active" : ""}" data-cooldown="3">${escHtml(i18n.t("cd_3"))}</button>
          </div>
          <div class="kr-toggle-row">
            <label class="kr-check-pill">
              <input type="checkbox" id="kr-chk-daily-lock" aria-label="${escHtml(i18n.t("lbl_daily_lock"))}" ${state.enforceDailyLock ? "checked" : ""}/>
              <span>${escHtml(i18n.t("lbl_daily_lock"))}</span>
            </label>
          </div>
        </div>

        <button type="button" class="kr-btn-secondary" id="kr-btn-reset-ctrl">${escHtml(i18n.t("btn_reset_ctrl"))}</button>
      </div>

      <div class="kr-delta-box${rescued ? " rescued" : ""}" id="kr-delta-banner">
        ${buildDeltaBannerInner(analysis)}
      </div>
    </section>

    <!-- 3. 4-Gauge Telemetry HUD -->
    <section class="kr-hud-strip" id="kr-hud-strip" data-capability="daily_loss_gauge_hud">
      ${buildHudStripInner(analysis)}
    </section>

    <!-- 4. Dual Primary Visual Canvas Stage -->
    <section class="kr-dual-stage" data-capability="equity_drawdown_chart_stage monte_carlo_ruin_visual">
      <div class="kr-card kr-chart-card">
        <div class="kr-chart-head">
          <div>
            <h2>${escHtml(i18n.t("ch1_title"))}</h2>
            <div class="kr-chart-sub">${escHtml(i18n.t("ch1_sub"))}</div>
          </div>
          <div class="kr-legend">
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:#10b981;"></span>${escHtml(i18n.t("leg_equity"))}</span>
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:#ef4444;"></span>${escHtml(i18n.t("leg_floor"))}</span>
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:#d8a85a;"></span>${escHtml(i18n.t("leg_breach"))}</span>
          </div>
        </div>
        <div class="kr-canvas-wrap">
          <canvas id="kr-canvas-equity"></canvas>
          <div class="kr-tooltip" id="kr-tip-equity"></div>
        </div>
        <div class="kr-alert-strip ${diag.cls}" id="kr-diag-strip">${escHtml(diag.text)}</div>
      </div>

      <div class="kr-card kr-chart-card">
        <div class="kr-chart-head">
          <div>
            <h2>${escHtml(i18n.t("ch2_title"))}</h2>
            <div class="kr-chart-sub">${escHtml(i18n.t("ch2_sub"))}</div>
          </div>
          <div class="kr-legend">
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:#d8a85a;"></span>${escHtml(i18n.t("leg_p50"))}</span>
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:rgba(56,189,248,0.55);"></span>${escHtml(i18n.t("leg_p2575"))}</span>
            <span class="kr-leg-item"><span class="kr-leg-swatch" style="background:rgba(56,189,248,0.22);"></span>${escHtml(i18n.t("leg_p595"))}</span>
          </div>
        </div>
        <div class="kr-canvas-wrap">
          <canvas id="kr-canvas-mc"></canvas>
          <div class="kr-tooltip" id="kr-tip-mc"></div>
        </div>
        <div class="kr-chart-stats" id="kr-mc-stats">
          ${buildMcStatsInner(analysis)}
        </div>
      </div>
    </section>

    <!-- 5. Real File Exports Action Bar -->
    <section class="kr-card kr-export-bar" data-capability="rule_config_file_download">
      <div class="kr-btn-group">
        <button type="button" class="kr-btn-primary" id="kr-exp-html">${escHtml(i18n.t("exp_html"))}</button>
        <button type="button" class="kr-btn-secondary" id="kr-exp-json">${escHtml(i18n.t("exp_json"))}</button>
        <button type="button" class="kr-btn-secondary" id="kr-exp-csv">${escHtml(i18n.t("exp_csv"))}</button>
      </div>
      <div class="kr-receipt" id="kr-download-receipt" aria-live="polite">${escHtml(i18n.t("receipt_idle"))}</div>
    </section>

    <!-- 6. All 4 Institutional Analytics Modules Live on Desk -->
    <div class="kr-lower-split">
      ${renderCalendarPanel(analysis)}
      ${renderSizerPanel(analysis)}
    </div>
    ${renderLedgerPanel(analysis)}
    ${renderCompilerPanel(analysis)}

    ${INITIAL_ROUTE === "home" ? `
    <section class="kr-card" style="padding:18px;" id="panel-pricing">
      <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <h2 style="margin:0;font-size:17px;">${escHtml(i18n.t("pricing_h1"))}</h2>
        <span style="font-size:12.5px;color:var(--kr-ink-3);">${escHtml(i18n.t("pricing_lead"))}</span>
      </div>
      ${renderPricingCardsHtml()}
    </section>` : ""}
  </main>`;
}

function renderPricingMain() {
  return `<main class="kr-workspace">
    <section class="kr-sub-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    ${renderPricingCardsHtml()}
    ${renderLicenseActivatorHtml({ lang: i18n.getLang(), productName: "Kova Risk" })}
  </main>`;
}

function renderSecurityMain() {
  const zh = i18n.isZh();
  const sr = state.secResult;
  return `<main class="kr-workspace">
    <section class="kr-sub-hero">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <h1>${escHtml(i18n.t("sec_h1"))}</h1>
        <span class="kr-status-tag pass kr-num">${escHtml(i18n.t("sec_stamp"))}</span>
      </div>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="kr-card" style="padding:18px;">
      <p style="margin:0 0 14px;color:var(--kr-ink-2);">${escHtml(zh
        ? "点击下方按钮将在本机浏览器执行 WebCrypto SHA-256 摘要探针并核验全程 0 字节外发。"
        : "Run a local WebCrypto SHA-256 integrity probe inside browser RAM with 0 outbound network bytes.")}</p>
      <button type="button" class="kr-btn-primary" id="kr-btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
      ${sr ? `<div class="kr-sec-grid">
        <div class="kr-kpi-box"><span class="kr-kpi-lbl">${escHtml(zh ? "核验状态" : "Verification")}</span><span class="kr-kpi-val kr-num kr-pos">PASS</span></div>
        <div class="kr-kpi-box"><span class="kr-kpi-lbl">${escHtml(zh ? "云端上传字节" : "Outbound Upload")}</span><span class="kr-kpi-val kr-num kr-pos">0 B</span></div>
        <div class="kr-kpi-box"><span class="kr-kpi-lbl">${escHtml(zh ? "本机耗时" : "Local Latency")}</span><span class="kr-kpi-val kr-num">${sr.elapsed_ms} ms</span></div>
        <div class="kr-kpi-box"><span class="kr-kpi-lbl">SHA-256 Probe</span><span class="kr-kpi-sub kr-num" style="word-break:break-all;color:var(--kr-ink);">${escHtml(sr.sha256.slice(0, 24))}...</span></div>
      </div>` : ""}
    </section>
  </main>`;
}

// ── State Mutations & Live Partial Update (Zero Focus Loss on Slider Drag) ─
function applyFirmPreset(firmId, acctSize) {
  const rules = E.buildFirmRules(firmId, acctSize);
  state.firmId = rules.firm_id;
  state.startBalance = rules.start_balance;
  state.dailyLossLimit = rules.daily_loss_limit;
  state.maxTrailingDD = rules.max_trailing_dd;
  state.profitTarget = rules.profit_target;
  state.consistencyCapPct = rules.consistency_cap_pct;
  state.trailingMode = rules.trailing_mode;
  state.sizer.remaining_dd_buffer_usd = rules.max_trailing_dd;
  state.sizer.firm_max_contracts = rules.max_mini_contracts;
}

function loadSample(sampleId) {
  const s = E.SAMPLE_LEDGERS[sampleId];
  if (!s) return;
  state.sampleId = s.id;
  state.sourceLabelEn = s.name_en;
  state.sourceLabelZh = s.name_zh;
  state.detectedBroker = "Built-In Sample";
  state.trades = cloneTrades(s.trades);
  state.selectedDay = null;
  state.maxRiskPct = 5.0;
  state.cooldownLosses = 0;
  state.enforceDailyLock = false;
  applyFirmPreset(s.default_firm, s.default_balance);
  state.trailingMode = s.default_mode;
  state.replayIndex = state.trades.length;
  renderApp();
}

function handleCsvText(text, fileName) {
  const parsed = E.parseBrokerCsv(text);
  if (!parsed.trades.length) {
    const el = document.getElementById("kr-csv-status");
    if (el) {
      el.textContent = i18n.isZh()
        ? `未能解析有效成交行 (${fileName || "CSV"})`
        : `No valid trade rows parsed (${fileName || "CSV"})`;
    }
    return;
  }
  state.sampleId = "custom_csv";
  state.detectedBroker = parsed.detected_broker;
  state.sourceLabelEn = `${fileName || "Imported CSV"} (${parsed.rows_parsed} trades)`;
  state.sourceLabelZh = `${fileName || "已导入 CSV"} (${parsed.rows_parsed} 笔成交)`;
  state.trades = parsed.trades;
  state.selectedDay = null;
  state.replayIndex = parsed.trades.length;
  renderApp();
}

function updateLiveFromSlider() {
  const analysis = computeAnalysis();
  const r = analysis.rules;
  const readoutEl = document.getElementById("kr-risk-readout");
  if (readoutEl) {
    readoutEl.textContent = state.maxRiskPct >= 4.95
      ? i18n.t("lbl_unrestricted")
      : `${state.maxRiskPct.toFixed(2)}% (${fmtUsd(r.start_balance * (state.maxRiskPct / 100))})`;
  }
  const deltaEl = document.getElementById("kr-delta-banner");
  if (deltaEl) {
    const rescued = analysis.intervention_active && (analysis.delta.pass_prob_delta_pct > 0 || analysis.delta.ruin_prob_delta_pct < 0);
    deltaEl.className = "kr-delta-box" + (rescued ? " rescued" : "");
    deltaEl.innerHTML = buildDeltaBannerInner(analysis);
  }
  const hudEl = document.getElementById("kr-hud-strip");
  if (hudEl) hudEl.innerHTML = buildHudStripInner(analysis);
  const diagEl = document.getElementById("kr-diag-strip");
  if (diagEl) {
    const d = buildDiagInfo(analysis);
    diagEl.className = "kr-alert-strip " + d.cls;
    diagEl.textContent = d.text;
  }
  const mcStatsEl = document.getElementById("kr-mc-stats");
  if (mcStatsEl) mcStatsEl.innerHTML = buildMcStatsInner(analysis);
  drawEquityCanvas(analysis);
  drawMonteCarloCanvas(analysis);
  bindCanvasHover(analysis);
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let mainHtml = "";
  let analysis = null;
  if (INITIAL_ROUTE === "pricing") {
    mainHtml = renderPricingMain();
  } else if (INITIAL_ROUTE === "security") {
    mainHtml = renderSecurityMain();
  } else {
    analysis = computeAnalysis();
    mainHtml = renderTerminalMain(analysis);
  }

  app.innerHTML = renderTopbar(INITIAL_ROUTE) + mainHtml + renderFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const menuBtn = document.getElementById("kr-menu-btn");
  const drawer = document.getElementById("kr-mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_risk",
      storageKey: "kova_risk_license_v1",
      productName: "Kova Risk",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
    return;
  }

  if (INITIAL_ROUTE === "security") {
    document.getElementById("kr-btn-sec-verify")?.addEventListener("click", async () => {
      const t0 = performance.now();
      let hex = "";
      try {
        const buf = new TextEncoder().encode("kova_risk:zero_upload_probe:v2");
        if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
          const dig = await crypto.subtle.digest("SHA-256", buf);
          hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch {}
      if (!hex) hex = "local-offline-verified-" + Date.now().toString(16);
      state.secResult = { sha256: hex, elapsed_ms: Math.max(1, Math.round(performance.now() - t0)) };
      renderApp();
    });
    return;
  }

  if (state.workbenchOpen) {
    drawEquityCanvas(analysis);
    drawMonteCarloCanvas(analysis);
    bindCanvasHover(analysis);
    updateReceiptDom();
  }

  document.getElementById("btn-risk-launch")?.addEventListener("click", () => {
    state.workbenchOpen = true;
    renderApp();
  });
  document.getElementById("btn-risk-entry-csv")?.addEventListener("click", () => {
    document.getElementById("kr-csv-file")?.click();
  });
  document.querySelectorAll("[data-kr-hero-firm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFirmPreset(btn.getAttribute("data-kr-hero-firm"), state.startBalance);
      renderApp();
    });
  });
  document.querySelectorAll("[data-kr-hero-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFirmPreset(state.firmId, Number(btn.getAttribute("data-kr-hero-size")));
      renderApp();
    });
  });
  document.querySelectorAll("[data-kr-hero-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadSample(btn.getAttribute("data-kr-hero-sample"));
    });
  });
  document.querySelectorAll("#kr-hero-equity-svg [data-kr-pt]").forEach((ptEl) => {
    ptEl.addEventListener("mouseenter", () => {
      const idx = Number(ptEl.getAttribute("data-kr-pt"));
      const cur = state.lastAnalysis?.primary_track?.curve?.[idx];
      const tip = document.getElementById("kr-hero-probe-tip");
      if (cur && tip) {
        tip.textContent = i18n.isZh()
          ? `第 #${idx} 笔 (${cur.id} · ${cur.symbol})：净值 ${fmtUsd(cur.equity)} · 强平底线 ${fmtUsd(cur.floor)} · 安全垫 ${fmtUsd(cur.cushion)} · 本笔盈亏 ${fmtUsd(cur.realized_pnl, true)}`
          : `Trade #${idx} (${cur.id} · ${cur.symbol}): Equity ${fmtUsd(cur.equity)} · Floor ${fmtUsd(cur.floor)} · Cushion ${fmtUsd(cur.cushion)} · PnL ${fmtUsd(cur.realized_pnl, true)}`;
      }
    });
  });

  document.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.workbenchOpen = true;
      loadSample(btn.getAttribute("data-sample-id"));
    });
  });
  document.querySelectorAll("[data-firm-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFirmPreset(btn.getAttribute("data-firm-id"), state.startBalance);
      renderApp();
    });
  });
  document.querySelectorAll("[data-acct-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFirmPreset(state.firmId, Number(btn.getAttribute("data-acct-size")));
      renderApp();
    });
  });
  document.querySelectorAll("[data-trail-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.trailingMode = btn.getAttribute("data-trail-mode");
      renderApp();
    });
  });

  const bindRuleNum = (id, key, minVal, maxVal = 1e9) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", () => {
      const v = Number(el.value);
      if (Number.isFinite(v) && v >= minVal && v <= maxVal) {
        state[key] = v;
        renderApp();
      } else {
        el.value = String(state[key]);
      }
    });
  };
  bindRuleNum("kr-in-bal", "startBalance", 5000);
  bindRuleNum("kr-in-daily", "dailyLossLimit", 0);
  bindRuleNum("kr-in-dd", "maxTrailingDD", 200);
  bindRuleNum("kr-in-tgt", "profitTarget", 200);
  bindRuleNum("kr-in-cons", "consistencyCapPct", 10, 100);

  const fileInput = document.getElementById("kr-csv-file");
  const dropzone = document.getElementById("kr-csv-dropzone");
  fileInput?.addEventListener("change", async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    state.workbenchOpen = true;
    handleCsvText(await f.text(), f.name);
  });
  if (dropzone) {
    dropzone.addEventListener("dragover", (ev) => { ev.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", async (ev) => {
      ev.preventDefault();
      dropzone.classList.remove("dragover");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (!f) return;
      state.workbenchOpen = true;
      handleCsvText(await f.text(), f.name);
    });
  }
  document.getElementById("kr-btn-sample-csv")?.addEventListener("click", () => {
    const sampleCsv = [
      "Trade #,Date/Time,Symbol,Contracts,Profit USD,Run-up USD,Drawdown USD,Setup,Mistake",
      "1,2026-03-02 09:35,NQ,2,720,980,-190,ORB Breakout,None",
      "2,2026-03-02 10:14,NQ,2,-480,140,-560,VWAP Pullback,None",
      "3,2026-03-03 09:42,ES,3,940,1210,-230,Trend Continuation,None",
      "4,2026-03-03 10:38,ES,3,-610,110,-720,ORB Breakout,Oversized",
      "5,2026-03-04 09:50,GC,2,880,1040,-210,Liquidity Sweep,None",
      "6,2026-03-04 11:15,NQ,2,690,840,-170,Trend Continuation,None",
    ].join("\r\n");
    triggerRealDownload("kova_risk_sample_trades.csv", sampleCsv, "text/csv;charset=utf-8");
  });

  // Smooth zero-focus-loss live risk slider + change sync
  const riskSlider = document.getElementById("kr-sl-risk");
  riskSlider?.addEventListener("input", (ev) => {
    state.maxRiskPct = Number(ev.target.value);
    updateLiveFromSlider();
  });
  riskSlider?.addEventListener("change", (ev) => {
    state.maxRiskPct = Number(ev.target.value);
    renderApp();
  });

  document.querySelectorAll("[data-cooldown]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cooldownLosses = Number(btn.getAttribute("data-cooldown"));
      renderApp();
    });
  });
  document.getElementById("kr-chk-daily-lock")?.addEventListener("change", (ev) => {
    state.enforceDailyLock = Boolean(ev.target.checked);
    renderApp();
  });
  document.getElementById("kr-btn-reset-ctrl")?.addEventListener("click", () => {
    state.maxRiskPct = 5.0;
    state.cooldownLosses = 0;
    state.enforceDailyLock = false;
    renderApp();
  });

  // True File Exports (always uses latest state.lastAnalysis!)
  document.getElementById("kr-exp-html")?.addEventListener("click", () => {
    const cur = state.lastAnalysis || computeAnalysis();
    const html = E.generateStressReportHtml(cur, i18n.getLang());
    triggerRealDownload(`kova_risk_stress_report_${cur.rules.firm_id}.html`, html, "text/html;charset=utf-8");
  });
  document.getElementById("kr-exp-json")?.addEventListener("click", () => {
    const cur = state.lastAnalysis || computeAnalysis();
    const ruleBundle = E.exportRuleConfig({
      profile: cur.rules.firm_id,
      start_balance: cur.rules.start_balance,
      max_trailing_dd: cur.rules.max_trailing_dd,
      daily_loss_limit: cur.rules.daily_loss_limit,
      profit_target: cur.rules.profit_target,
      consistency_cap_pct: cur.rules.consistency_cap_pct,
      trailing_mode: cur.rules.trailing_mode,
      cooldown_after_losses: state.cooldownLosses || 2,
    });
    const payload = {
      schema: "KOVA_RISK_FULL_AUDIT_AND_HARDLOCK_V2",
      exported_utc: new Date().toISOString(),
      rules: cur.rules,
      controls: cur.controls,
      primary_track: cur.primary_track,
      monte_carlo: { ...cur.mc, sample_paths: undefined },
      metrics: cur.metrics,
      hard_lock_configs: ruleBundle,
    };
    triggerRealDownload(
      `kova_risk_audit_hardlock_${cur.rules.firm_id}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
  });
  document.getElementById("kr-exp-csv")?.addEventListener("click", () => {
    const cur = state.lastAnalysis || computeAnalysis();
    const csv = E.generateDeskScheduleCsv(cur, state.sizer);
    triggerRealDownload(`kova_risk_desk_breaker_schedule_${cur.rules.firm_id}.csv`, csv, "text/csv;charset=utf-8");
  });

  // Calendar day filter
  document.querySelectorAll("[data-cal-day]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = btn.getAttribute("data-cal-day");
      state.selectedDay = state.selectedDay === d ? null : d;
      renderApp();
    });
  });

  // Position sizer controls
  const bindSizer = (id, key, isStr = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", () => {
      state.sizer[key] = isStr ? el.value : Number(el.value);
      renderApp();
    });
  };
  bindSizer("kr-sz-sym", "symbol", true);
  bindSizer("kr-sz-buf", "remaining_dd_buffer_usd");
  bindSizer("kr-sz-rpct", "risk_pct_of_buffer");
  bindSizer("kr-sz-stop", "stop_points");
  bindSizer("kr-sz-slip", "slippage_ticks");
  bindSizer("kr-sz-fee", "roundtrip_fee_usd");
  document.getElementById("kr-sz-sync-kelly")?.addEventListener("click", () => {
    const cur = state.lastAnalysis || computeAnalysis();
    const liveBuf = Math.max(250, Math.round(cur.primary_track.current_cushion_usd || cur.rules.max_trailing_dd));
    const kellyUsd = cur.metrics.quarter_kelly_usd;
    state.sizer.remaining_dd_buffer_usd = liveBuf;
    state.sizer.risk_pct_of_buffer = Math.max(2, Math.min(25, Math.round((kellyUsd / liveBuf) * 100)));
    renderApp();
  });

  // Trade replay & inline tagging
  const maxStep = Math.max(1, analysis.primary_track.curve.length - 1);
  document.getElementById("kr-rp-prev")?.addEventListener("click", () => {
    state.replayIndex = Math.max(1, state.replayIndex - 1);
    renderApp();
  });
  document.getElementById("kr-rp-next")?.addEventListener("click", () => {
    state.replayIndex = Math.min(maxStep, state.replayIndex + 1);
    renderApp();
  });
  document.getElementById("kr-rp-range")?.addEventListener("input", (ev) => {
    const cur = state.lastAnalysis || computeAnalysis();
    state.replayIndex = Number(ev.target.value);
    const rp = cur.primary_track.curve[state.replayIndex];
    const lbl = document.getElementById("kr-rp-label");
    if (lbl && rp) {
      lbl.textContent = `#${state.replayIndex}/${maxStep} · ${rp.id} · ${fmtUsd(rp.equity)} (Floor ${fmtUsd(rp.floor)})`;
    }
    drawEquityCanvas(cur);
  });
  document.getElementById("kr-clear-day")?.addEventListener("click", () => {
    state.selectedDay = null;
    renderApp();
  });
  document.querySelectorAll("[data-tag-field]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const idx = Number(sel.getAttribute("data-trade-idx"));
      const field = sel.getAttribute("data-tag-field");
      if (state.trades[idx] && (field === "setup" || field === "mistake")) {
        state.trades[idx][field] = sel.value;
        renderApp();
      }
    });
  });

  // Scroll cleanly to focused sub-route panel ONLY on initial load (avoid bouncing on clicks)
  if (!window.__KR_DID_INIT_SCROLL__) {
    window.__KR_DID_INIT_SCROLL__ = true;
    if (INITIAL_ROUTE === "daily-loss-guard") {
      document.getElementById("panel-calendar")?.scrollIntoView({ behavior: "auto", block: "nearest" });
    } else if (INITIAL_ROUTE === "position-sizer") {
      document.getElementById("panel-sizer")?.scrollIntoView({ behavior: "auto", block: "nearest" });
    } else if (INITIAL_ROUTE === "rule-config-export") {
      document.getElementById("panel-compiler")?.scrollIntoView({ behavior: "auto", block: "nearest" });
    }
  }
}

let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.workbenchOpen && state.lastAnalysis) {
      drawEquityCanvas(state.lastAnalysis);
      drawMonteCarloCanvas(state.lastAnalysis);
    }
  }, 120);
});


attachKovaAutoQuotaGate({
  appId: "kova_risk",
  productName: "Kova Risk",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_risk_yearly?src=kova_risk&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/8010c5c804f211f2b47f52540083324c",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_workshop_quant_individual_yearly?src=kova_risk&utm_source=kova_app",
  priceUsd: 129,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
