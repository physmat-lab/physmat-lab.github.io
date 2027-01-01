/**
 * Kova Risk — Institutional Prop-Firm Quantitative Risk, Monte Carlo & Hard-Lock Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const FIRM_PRESETS = Object.freeze({
    apex: {
      id: "apex",
      name: "Apex Trader Funding",
      default_balance: 50000,
      trailing_dd_pct: 5.0,
      daily_loss_pct: 2.5,
      profit_target_pct: 6.0,
      safety_lock_buffer: 100,
      consistency_cap_pct: 30,
      default_mode: "intraday_hwm",
      max_mini_per_50k: 10,
    },
    topstep: {
      id: "topstep",
      name: "Topstep Trading Combine",
      default_balance: 50000,
      trailing_dd_pct: 4.0,
      daily_loss_pct: 2.0,
      profit_target_pct: 6.0,
      safety_lock_buffer: 0,
      consistency_cap_pct: 30,
      default_mode: "eod_close",
      max_mini_per_50k: 5,
    },
    ftmo: {
      id: "ftmo",
      name: "FTMO Challenge",
      default_balance: 100000,
      trailing_dd_pct: 10.0,
      daily_loss_pct: 5.0,
      profit_target_pct: 10.0,
      safety_lock_buffer: 0,
      consistency_cap_pct: 30,
      default_mode: "eod_close",
      max_mini_per_50k: 10,
    },
    fundednext: {
      id: "fundednext",
      name: "FundedNext Futures",
      default_balance: 100000,
      trailing_dd_pct: 8.0,
      daily_loss_pct: 4.0,
      profit_target_pct: 8.0,
      safety_lock_buffer: 0,
      consistency_cap_pct: 30,
      default_mode: "eod_close",
      max_mini_per_50k: 8,
    },
    // Legacy aliases preserved for backward compatibility
    apex_50k: {
      id: "apex",
      name: "Apex Trader Funding 50K",
      default_balance: 50000,
      trailing_dd_pct: 5.0,
      daily_loss_pct: 2.5,
      profit_target_pct: 6.0,
      safety_lock_buffer: 100,
      consistency_cap_pct: 30,
      default_mode: "intraday_hwm",
      max_mini_per_50k: 10,
    },
    topstep_50k: {
      id: "topstep",
      name: "Topstep 50K Trading Combine",
      default_balance: 50000,
      trailing_dd_pct: 4.0,
      daily_loss_pct: 2.0,
      profit_target_pct: 6.0,
      safety_lock_buffer: 0,
      consistency_cap_pct: 30,
      default_mode: "eod_close",
      max_mini_per_50k: 5,
    },
    ftmo_100k: {
      id: "ftmo",
      name: "FTMO 100K Challenge",
      default_balance: 100000,
      trailing_dd_pct: 10.0,
      daily_loss_pct: 5.0,
      profit_target_pct: 10.0,
      safety_lock_buffer: 0,
      consistency_cap_pct: 30,
      default_mode: "eod_close",
      max_mini_per_50k: 10,
    },
  });

  const FUTURES_SPECS = Object.freeze({
    ES: { name: "E-mini S&P 500", point_value: 50, tick_size: 0.25, tick_value: 12.5, micro: "MES", ratio: 10 },
    MES: { name: "Micro E-mini S&P 500", point_value: 5, tick_size: 0.25, tick_value: 1.25, micro: "MES", ratio: 1 },
    NQ: { name: "E-mini Nasdaq-100", point_value: 20, tick_size: 0.25, tick_value: 5.0, micro: "MNQ", ratio: 10 },
    MNQ: { name: "Micro E-mini Nasdaq-100", point_value: 2, tick_size: 0.25, tick_value: 0.5, micro: "MNQ", ratio: 1 },
    GC: { name: "Gold Futures", point_value: 100, tick_size: 0.1, tick_value: 10.0, micro: "MGC", ratio: 10 },
    MGC: { name: "Micro Gold Futures", point_value: 10, tick_size: 0.1, tick_value: 1.0, micro: "MGC", ratio: 1 },
    CL: { name: "Crude Oil Futures", point_value: 1000, tick_size: 0.01, tick_value: 10.0, micro: "MCL", ratio: 10 },
    MCL: { name: "Micro Crude Oil", point_value: 100, tick_size: 0.01, tick_value: 1.0, micro: "MCL", ratio: 1 },
    YM: { name: "E-mini Dow ($5)", point_value: 5, tick_size: 1.0, tick_value: 5.0, micro: "MYM", ratio: 10 },
    MYM: { name: "Micro E-mini Dow", point_value: 0.5, tick_size: 1.0, tick_value: 0.5, micro: "MYM", ratio: 1 },
    RTY: { name: "E-mini Russell 2000", point_value: 50, tick_size: 0.1, tick_value: 5.0, micro: "M2K", ratio: 10 },
    M2K: { name: "Micro E-mini Russell", point_value: 5, tick_size: 0.1, tick_value: 0.5, micro: "M2K", ratio: 1 },
  });

  const SETUP_TAGS = Object.freeze([
    "ORB Breakout",
    "VWAP Pullback",
    "Trend Continuation",
    "Liquidity Sweep",
    "Mean Reversion",
    "Revenge Fade",
    "FOMO Chase",
  ]);

  const MISTAKE_TAGS = Object.freeze([
    "None",
    "Oversized",
    "Revenge Trade",
    "Moved Stop",
    "Ignored Cooldown",
    "Early Exit",
  ]);

  /**
   * 3 Authentic Built-In Sample Ledgers:
   * 1) red_breach_heavy: Oversized tilt streak breaching daily loss limit & trailing drawdown
   * 2) green_ftmo_trend: Disciplined trend system passing FTMO 10% target with <=30% consistency
   * 3) trap_high_wr_tail: 82% win-rate small-win / fat-tail blowup trap
   */
  const SAMPLE_LEDGERS = Object.freeze({
    red_breach_heavy: {
      id: "red_breach_heavy",
      default_firm: "apex",
      default_balance: 50000,
      default_mode: "intraday_hwm",
      default_risk_cap_pct: 5.0,
      name_en: "Oversized Tilt Breach (Red Alert)",
      name_zh: "重仓连亏击穿熔断（红灯告警）",
      summary_en: "3–4 mini NQ/ES contracts with intraday unrealized givebacks and a 4-loss revenge tilt spiral that breaches both Daily Loss Limit and Intraday HWM Floor.",
      summary_zh: "重仓 3–4 手 NQ/ES 期货，浮盈回吐推高追踪线叠加连亏复仇加仓，直接击穿日内亏损熔断与动态追踪爆仓线。",
      trades: [
        { id: "T01", day: "2026-03-02", time: "09:34", symbol: "NQ", contracts: 3, realized_pnl: 960, peak_unrealized_pnl: 1580, trough_unrealized_pnl: -260, setup: "ORB Breakout", mistake: "None" },
        { id: "T02", day: "2026-03-02", time: "10:15", symbol: "NQ", contracts: 3, realized_pnl: -720, peak_unrealized_pnl: 240, trough_unrealized_pnl: -840, setup: "VWAP Pullback", mistake: "Oversized" },
        { id: "T03", day: "2026-03-02", time: "11:02", symbol: "ES", contracts: 3, realized_pnl: 840, peak_unrealized_pnl: 1120, trough_unrealized_pnl: -210, setup: "Trend Continuation", mistake: "None" },
        { id: "T04", day: "2026-03-03", time: "09:38", symbol: "NQ", contracts: 3, realized_pnl: 740, peak_unrealized_pnl: 1960, trough_unrealized_pnl: -190, setup: "ORB Breakout", mistake: "Early Exit" },
        { id: "T05", day: "2026-03-03", time: "10:22", symbol: "NQ", contracts: 4, realized_pnl: -820, peak_unrealized_pnl: 140, trough_unrealized_pnl: -960, setup: "VWAP Pullback", mistake: "Oversized" },
        { id: "T06", day: "2026-03-03", time: "10:51", symbol: "NQ", contracts: 4, realized_pnl: -760, peak_unrealized_pnl: 90, trough_unrealized_pnl: -890, setup: "Revenge Fade", mistake: "Revenge Trade" },
        { id: "T07", day: "2026-03-03", time: "11:19", symbol: "ES", contracts: 4, realized_pnl: -1080, peak_unrealized_pnl: 60, trough_unrealized_pnl: -1240, setup: "FOMO Chase", mistake: "Ignored Cooldown" },
        { id: "T08", day: "2026-03-04", time: "09:41", symbol: "NQ", contracts: 3, realized_pnl: 1180, peak_unrealized_pnl: 1420, trough_unrealized_pnl: -280, setup: "Trend Continuation", mistake: "None" },
        { id: "T09", day: "2026-03-04", time: "10:48", symbol: "ES", contracts: 3, realized_pnl: 690, peak_unrealized_pnl: 920, trough_unrealized_pnl: -180, setup: "VWAP Pullback", mistake: "None" },
        { id: "T10", day: "2026-03-05", time: "09:36", symbol: "NQ", contracts: 4, realized_pnl: -790, peak_unrealized_pnl: 210, trough_unrealized_pnl: -940, setup: "ORB Breakout", mistake: "Oversized" },
        { id: "T11", day: "2026-03-05", time: "10:04", symbol: "NQ", contracts: 4, realized_pnl: -860, peak_unrealized_pnl: 110, trough_unrealized_pnl: -990, setup: "Revenge Fade", mistake: "Revenge Trade" },
        { id: "T12", day: "2026-03-05", time: "10:33", symbol: "NQ", contracts: 4, realized_pnl: -980, peak_unrealized_pnl: 50, trough_unrealized_pnl: -1180, setup: "FOMO Chase", mistake: "Ignored Cooldown" },
        { id: "T13", day: "2026-03-06", time: "09:45", symbol: "ES", contracts: 3, realized_pnl: 1090, peak_unrealized_pnl: 1320, trough_unrealized_pnl: -240, setup: "Trend Continuation", mistake: "None" },
        { id: "T14", day: "2026-03-06", time: "11:12", symbol: "GC", contracts: 2, realized_pnl: 810, peak_unrealized_pnl: 980, trough_unrealized_pnl: -190, setup: "Liquidity Sweep", mistake: "None" },
        { id: "T15", day: "2026-03-09", time: "09:39", symbol: "NQ", contracts: 3, realized_pnl: 940, peak_unrealized_pnl: 1210, trough_unrealized_pnl: -220, setup: "ORB Breakout", mistake: "None" },
        { id: "T16", day: "2026-03-09", time: "10:27", symbol: "NQ", contracts: 3, realized_pnl: -690, peak_unrealized_pnl: 180, trough_unrealized_pnl: -810, setup: "Mean Reversion", mistake: "Oversized" },
        { id: "T17", day: "2026-03-10", time: "09:50", symbol: "ES", contracts: 3, realized_pnl: 1120, peak_unrealized_pnl: 1340, trough_unrealized_pnl: -210, setup: "Trend Continuation", mistake: "None" },
        { id: "T18", day: "2026-03-10", time: "13:15", symbol: "MNQ", contracts: 8, realized_pnl: 680, peak_unrealized_pnl: 820, trough_unrealized_pnl: -160, setup: "VWAP Pullback", mistake: "None" },
      ],
    },
    green_ftmo_trend: {
      id: "green_ftmo_trend",
      default_firm: "ftmo",
      default_balance: 100000,
      default_mode: "eod_close",
      default_risk_cap_pct: 5.0,
      name_en: "Disciplined Trend System — FTMO 10% Pass",
      name_zh: "稳健趋势策略 — 通过 FTMO 10% 绿灯",
      summary_en: "Controlled ~0.9% per-trade risk, realistic drawdowns across 12 sessions, zero daily breaches, and 22.8% best-day share clearing FTMO $100K 10% target.",
      summary_zh: "单笔风险严控 ~0.9%，历经 12 个交易日真实震荡，0 次日内违规，单日最高占比 <=25%（<=30%），平稳通过 FTMO $100K 10% 目标。",
      trades: [
        { id: "F01", day: "2026-03-02", time: "09:38", symbol: "ES", contracts: 2, realized_pnl: 1620, peak_unrealized_pnl: 1850, trough_unrealized_pnl: -410, setup: "ORB Breakout", mistake: "None" },
        { id: "F02", day: "2026-03-02", time: "10:45", symbol: "NQ", contracts: 2, realized_pnl: -880, peak_unrealized_pnl: 220, trough_unrealized_pnl: -940, setup: "VWAP Pullback", mistake: "None" },
        { id: "F03", day: "2026-03-03", time: "09:42", symbol: "GC", contracts: 2, realized_pnl: 1740, peak_unrealized_pnl: 1960, trough_unrealized_pnl: -420, setup: "Trend Continuation", mistake: "None" },
        { id: "F04", day: "2026-03-03", time: "11:10", symbol: "NQ", contracts: 2, realized_pnl: 620, peak_unrealized_pnl: 810, trough_unrealized_pnl: -290, setup: "Liquidity Sweep", mistake: "None" },
        { id: "F05", day: "2026-03-04", time: "09:35", symbol: "ES", contracts: 2, realized_pnl: -940, peak_unrealized_pnl: 190, trough_unrealized_pnl: -1020, setup: "ORB Breakout", mistake: "None" },
        { id: "F06", day: "2026-03-04", time: "10:55", symbol: "NQ", contracts: 2, realized_pnl: -790, peak_unrealized_pnl: 160, trough_unrealized_pnl: -850, setup: "VWAP Pullback", mistake: "None" },
        { id: "F07", day: "2026-03-05", time: "09:44", symbol: "ES", contracts: 2, realized_pnl: 1840, peak_unrealized_pnl: 2050, trough_unrealized_pnl: -380, setup: "Trend Continuation", mistake: "None" },
        { id: "F08", day: "2026-03-05", time: "11:25", symbol: "NQ", contracts: 1, realized_pnl: 490, peak_unrealized_pnl: 670, trough_unrealized_pnl: -240, setup: "VWAP Pullback", mistake: "None" },
        { id: "F09", day: "2026-03-06", time: "09:36", symbol: "CL", contracts: 2, realized_pnl: -860, peak_unrealized_pnl: 240, trough_unrealized_pnl: -920, setup: "Mean Reversion", mistake: "None" },
        { id: "F10", day: "2026-03-06", time: "11:08", symbol: "ES", contracts: 2, realized_pnl: -620, peak_unrealized_pnl: 180, trough_unrealized_pnl: -690, setup: "VWAP Pullback", mistake: "Early Exit" },
        { id: "F11", day: "2026-03-09", time: "09:40", symbol: "ES", contracts: 2, realized_pnl: 1920, peak_unrealized_pnl: 2180, trough_unrealized_pnl: -350, setup: "Trend Continuation", mistake: "None" },
        { id: "F12", day: "2026-03-09", time: "13:05", symbol: "NQ", contracts: 1, realized_pnl: -710, peak_unrealized_pnl: 190, trough_unrealized_pnl: -780, setup: "ORB Breakout", mistake: "None" },
        { id: "F13", day: "2026-03-10", time: "09:47", symbol: "GC", contracts: 2, realized_pnl: 1680, peak_unrealized_pnl: 1910, trough_unrealized_pnl: -360, setup: "Trend Continuation", mistake: "None" },
        { id: "F14", day: "2026-03-10", time: "11:18", symbol: "ES", contracts: 2, realized_pnl: 580, peak_unrealized_pnl: 760, trough_unrealized_pnl: -220, setup: "VWAP Pullback", mistake: "None" },
        { id: "F15", day: "2026-03-11", time: "09:33", symbol: "NQ", contracts: 2, realized_pnl: -910, peak_unrealized_pnl: 210, trough_unrealized_pnl: -980, setup: "ORB Breakout", mistake: "None" },
        { id: "F16", day: "2026-03-11", time: "10:52", symbol: "ES", contracts: 2, realized_pnl: -680, peak_unrealized_pnl: 150, trough_unrealized_pnl: -740, setup: "Mean Reversion", mistake: "None" },
        { id: "F17", day: "2026-03-12", time: "09:50", symbol: "ES", contracts: 2, realized_pnl: 1790, peak_unrealized_pnl: 2040, trough_unrealized_pnl: -340, setup: "Trend Continuation", mistake: "None" },
        { id: "F18", day: "2026-03-12", time: "11:30", symbol: "GC", contracts: 2, realized_pnl: 640, peak_unrealized_pnl: 820, trough_unrealized_pnl: -210, setup: "Liquidity Sweep", mistake: "None" },
        { id: "F19", day: "2026-03-13", time: "09:38", symbol: "NQ", contracts: 2, realized_pnl: 1480, peak_unrealized_pnl: 1720, trough_unrealized_pnl: -390, setup: "ORB Breakout", mistake: "None" },
        { id: "F20", day: "2026-03-13", time: "10:58", symbol: "ES", contracts: 2, realized_pnl: -760, peak_unrealized_pnl: 180, trough_unrealized_pnl: -820, setup: "VWAP Pullback", mistake: "None" },
        { id: "F21", day: "2026-03-16", time: "09:42", symbol: "ES", contracts: 2, realized_pnl: 1690, peak_unrealized_pnl: 1890, trough_unrealized_pnl: -320, setup: "Trend Continuation", mistake: "None" },
        { id: "F22", day: "2026-03-17", time: "09:55", symbol: "GC", contracts: 2, realized_pnl: 1460, peak_unrealized_pnl: 1650, trough_unrealized_pnl: -290, setup: "Trend Continuation", mistake: "None" },
      ],
    },
    trap_high_wr_tail: {
      id: "trap_high_wr_tail",
      default_firm: "topstep",
      default_balance: 50000,
      default_mode: "eod_close",
      default_risk_cap_pct: 5.0,
      name_en: "82% Win-Rate Fat-Tail Blowup Trap",
      name_zh: "高胜率小赚大亏尾部爆仓陷阱",
      summary_en: "Deceptive 82% win rate harvesting +$210–$340 scalps, destroyed by 3 uncapped stop-widening tail losses (-$1,540 to -$2,060) with negative expectancy and extreme CVaR95 ruin risk.",
      summary_zh: "表面 82% 超高胜率连吃小肉，但 3 笔扛单撤止损的肥尾暴亏（-$1,540 至 -$2,060）直接击穿 Topstep 日内熔断与追踪底线，揭示负偏态爆仓陷阱。",
      trades: [
        { id: "S01", day: "2026-03-02", time: "09:32", symbol: "MES", contracts: 8, realized_pnl: 260, peak_unrealized_pnl: 310, trough_unrealized_pnl: -180, setup: "Mean Reversion", mistake: "None" },
        { id: "S02", day: "2026-03-02", time: "09:58", symbol: "MNQ", contracts: 6, realized_pnl: 290, peak_unrealized_pnl: 340, trough_unrealized_pnl: -210, setup: "Mean Reversion", mistake: "None" },
        { id: "S03", day: "2026-03-02", time: "10:40", symbol: "MES", contracts: 8, realized_pnl: 240, peak_unrealized_pnl: 290, trough_unrealized_pnl: -160, setup: "VWAP Pullback", mistake: "None" },
        { id: "S04", day: "2026-03-03", time: "09:36", symbol: "MNQ", contracts: 8, realized_pnl: 320, peak_unrealized_pnl: 380, trough_unrealized_pnl: -230, setup: "Mean Reversion", mistake: "None" },
        { id: "S05", day: "2026-03-03", time: "10:15", symbol: "MES", contracts: 8, realized_pnl: 270, peak_unrealized_pnl: 330, trough_unrealized_pnl: -190, setup: "VWAP Pullback", mistake: "None" },
        { id: "S06", day: "2026-03-03", time: "11:02", symbol: "NQ", contracts: 2, realized_pnl: -1540, peak_unrealized_pnl: 80, trough_unrealized_pnl: -1820, setup: "Revenge Fade", mistake: "Moved Stop" },
        { id: "S07", day: "2026-03-04", time: "09:40", symbol: "MES", contracts: 8, realized_pnl: 310, peak_unrealized_pnl: 360, trough_unrealized_pnl: -170, setup: "Mean Reversion", mistake: "None" },
        { id: "S08", day: "2026-03-04", time: "10:20", symbol: "MNQ", contracts: 6, realized_pnl: 280, peak_unrealized_pnl: 340, trough_unrealized_pnl: -190, setup: "VWAP Pullback", mistake: "None" },
        { id: "S09", day: "2026-03-04", time: "11:10", symbol: "MES", contracts: 8, realized_pnl: 250, peak_unrealized_pnl: 300, trough_unrealized_pnl: -150, setup: "Mean Reversion", mistake: "None" },
        { id: "S10", day: "2026-03-05", time: "09:35", symbol: "MNQ", contracts: 8, realized_pnl: 340, peak_unrealized_pnl: 410, trough_unrealized_pnl: -220, setup: "Mean Reversion", mistake: "None" },
        { id: "S11", day: "2026-03-05", time: "10:12", symbol: "MES", contracts: 8, realized_pnl: 230, peak_unrealized_pnl: 290, trough_unrealized_pnl: -180, setup: "VWAP Pullback", mistake: "None" },
        { id: "S12", day: "2026-03-05", time: "10:55", symbol: "NQ", contracts: 3, realized_pnl: -1890, peak_unrealized_pnl: 60, trough_unrealized_pnl: -2180, setup: "FOMO Chase", mistake: "Moved Stop" },
        { id: "S13", day: "2026-03-06", time: "09:42", symbol: "MES", contracts: 8, realized_pnl: 290, peak_unrealized_pnl: 350, trough_unrealized_pnl: -160, setup: "Mean Reversion", mistake: "None" },
        { id: "S14", day: "2026-03-06", time: "10:25", symbol: "MNQ", contracts: 6, realized_pnl: 310, peak_unrealized_pnl: 370, trough_unrealized_pnl: -180, setup: "VWAP Pullback", mistake: "None" },
        { id: "S15", day: "2026-03-09", time: "09:38", symbol: "MES", contracts: 8, realized_pnl: 270, peak_unrealized_pnl: 320, trough_unrealized_pnl: -150, setup: "Mean Reversion", mistake: "None" },
        { id: "S16", day: "2026-03-09", time: "10:19", symbol: "MNQ", contracts: 8, realized_pnl: 260, peak_unrealized_pnl: 310, trough_unrealized_pnl: -170, setup: "VWAP Pullback", mistake: "None" },
        { id: "S17", day: "2026-03-10", time: "09:45", symbol: "NQ", contracts: 3, realized_pnl: -2060, peak_unrealized_pnl: 50, trough_unrealized_pnl: -2340, setup: "Revenge Fade", mistake: "Moved Stop" },
      ],
    },
  });

  function round2(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return 0;
    const clamped = Math.max(-1e12, Math.min(1e12, v));
    return Math.round(clamped * 100) / 100;
  }

  function safeNum(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function parseCurrencyNumber(raw) {
    if (typeof raw === "number") return Number.isFinite(raw) ? raw : NaN;
    const s = String(raw ?? "").trim();
    if (!s) return NaN;
    const negParen = /^\((.*)\)$/.exec(s);
    const cleaned = (negParen ? "-" + negParen[1] : s)
      .replace(/[$€£¥,\s]/g, "")
      .replace(/USD|EUR|GBP/gi, "")
      .trim();
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }

  function fnv1aHex(str) {
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x9e3779b9 >>> 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i) & 0xff;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }

  /**
   * Deterministic Mulberry32 PRNG (100% reproducible Monte Carlo trajectories)
   */
  function createPrng(seed) {
    let a = (Number(seed) >>> 0) || 0x13579bdf;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function splitCsvLine(line, sep) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === sep && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function normalizeDateAndTime(rawDate, rawTime, idx) {
    const ds = String(rawDate || "").trim();
    const ts = String(rawTime || "").trim();
    const combined = (ds + " " + ts).trim();
    // Try YYYY-MM-DD or YYYY.MM.DD or MM/DD/YYYY
    let day = "";
    let time = "";
    const isoMatch = combined.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (isoMatch) {
      day = `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
    } else {
      const usMatch = combined.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      if (usMatch) {
        const yr = usMatch[3].length === 2 ? "20" + usMatch[3] : usMatch[3];
        day = `${yr}-${usMatch[1].padStart(2, "0")}-${usMatch[2].padStart(2, "0")}`;
      }
    }
    const timeMatch = combined.match(/(\d{1,2}):(\d{2})(?::\d{2})?/);
    if (timeMatch) {
      time = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
    }
    if (!day) {
      const dayOffset = Math.floor(idx / 3);
      const base = new Date(Date.UTC(2026, 2, 2 + dayOffset));
      day = base.toISOString().slice(0, 10);
    }
    if (!time) {
      const mins = 9 * 60 + 30 + (idx % 6) * 28;
      time = `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
    }
    return { day, time };
  }

  /**
   * Smart Multi-Broker CSV Parser (Tradovate / Rithmic / NT8 / MT4 / MT5 / TradingView / Generic)
   */
  function parseBrokerCsv(rawText) {
    const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return { trades: [], detected_broker: "Unknown", rows_parsed: 0, skipped_rows: 0, headers: [] };
    }
    const headerLine = lines[0];
    const commaCount = (headerLine.match(/,/g) || []).length;
    const semiCount = (headerLine.match(/;/g) || []).length;
    const tabCount = (headerLine.match(/\t/g) || []).length;
    const sep = tabCount > commaCount && tabCount >= semiCount ? "\t" : (semiCount > commaCount ? ";" : ",");

    const rawHeaders = splitCsvLine(headerLine, sep);
    const headers = rawHeaders.map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));

    let broker = "Generic CSV";
    const hJoin = headers.join("|");
    if (hJoin.includes("boughttimestamp") || hJoin.includes("soldtimestamp") || hJoin.includes("buyprice")) {
      broker = "Tradovate";
    } else if (hJoin.includes("run_up") || hJoin.includes("signal") || hJoin.includes("trade_")) {
      broker = "TradingView";
    } else if (hJoin.includes("entry_time") || hJoin.includes("exit_time") || hJoin.includes("instrument")) {
      broker = "Rithmic / NinjaTrader 8";
    } else if (hJoin.includes("ticket") || hJoin.includes("swap") || hJoin.includes("lots") || hJoin.includes("volume")) {
      broker = "MT4 / MT5";
    }

    const pick = (row, keys) => {
      for (const k of keys) {
        if (row[k] !== undefined && row[k] !== "") return row[k];
      }
      return undefined;
    };

    const trades = [];
    let skipped = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i], sep);
      if (cols.length < 2) { skipped++; continue; }
      const row = {};
      headers.forEach((h, idx) => { row[h] = cols[idx] !== undefined ? cols[idx] : ""; });

      // Skip TradingView entry-only rows if Type mentions Entry without exit profit
      const typeStr = String(pick(row, ["type", "action", "order_type"]) || "").toLowerCase();
      const rawPnl = pick(row, [
        "realized_pnl", "net_pnl", "net_p_l_usd", "net_p_l", "pnl", "p_l",
        "profit_usd", "net_profit", "profit", "gross_pnl", "realized",
      ]);
      const pnlVal = parseCurrencyNumber(rawPnl !== undefined ? rawPnl : cols[cols.length - 1]);
      if (!Number.isFinite(pnlVal)) { skipped++; continue; }
      if (typeStr.includes("entry") && pnlVal === 0 && broker === "TradingView") { skipped++; continue; }

      const feeVal = parseCurrencyNumber(pick(row, ["commission", "commissions", "fee", "fees", "swap"]));
      const netPnl = round2(pnlVal + (Number.isFinite(feeVal) && feeVal < 0 && rawPnl === row.profit ? feeVal : 0));

      const rawMfe = parseCurrencyNumber(pick(row, ["peak_unrealized_pnl", "mfe", "mfe_usd", "run_up_usd", "run_up", "peak_pnl", "max_profit"]));
      const rawMae = parseCurrencyNumber(pick(row, ["trough_unrealized_pnl", "mae", "mae_usd", "drawdown_usd", "drawdown", "trough_pnl", "max_loss"]));

      const peak = Number.isFinite(rawMfe)
        ? round2(Math.max(Math.abs(rawMfe), netPnl, 0))
        : round2(netPnl >= 0 ? netPnl * 1.22 : Math.abs(netPnl) * 0.25);
      const trough = Number.isFinite(rawMae)
        ? round2(Math.min(-Math.abs(rawMae), netPnl, 0))
        : round2(netPnl < 0 ? netPnl * 1.15 : -Math.max(80, netPnl * 0.25));

      const dt = normalizeDateAndTime(
        pick(row, ["day", "date", "date_time", "exit_time", "close_time", "soldtimestamp", "time", "entry_time", "open_time", "boughttimestamp"]),
        pick(row, ["time", "exit_time", "close_time"]),
        trades.length
      );

      const symRaw = String(pick(row, ["symbol", "instrument", "contract", "ticker", "market", "pair"]) || "NQ")
        .toUpperCase()
        .replace(/[^A-Z0-9./-]/g, "")
        .slice(0, 12) || "NQ";
      const contractsNum = parseCurrencyNumber(pick(row, ["contracts", "qty", "quantity", "size", "volume", "lots"]));
      const contracts = Number.isFinite(contractsNum) && contractsNum > 0 ? round2(contractsNum) : 1;

      const setupRaw = String(pick(row, ["setup", "playbook", "strategy", "signal", "tag"]) || "").trim();
      const mistakeRaw = String(pick(row, ["mistake", "error", "violation", "note"]) || "").trim();

      trades.push({
        id: String(pick(row, ["id", "trade_id", "ticket", "position", "trade"]) || ("CSV" + String(trades.length + 1).padStart(2, "0"))),
        day: dt.day,
        time: dt.time,
        symbol: symRaw,
        contracts,
        realized_pnl: netPnl,
        peak_unrealized_pnl: peak,
        trough_unrealized_pnl: trough,
        setup: setupRaw || (netPnl >= 0 ? "Trend Continuation" : "VWAP Pullback"),
        mistake: mistakeRaw || (netPnl < -900 ? "Oversized" : "None"),
      });
    }

    return {
      trades,
      detected_broker: broker,
      rows_parsed: trades.length,
      skipped_rows: skipped,
      headers: rawHeaders,
    };
  }

  function normalizeTrade(t, idx) {
    const realized = round2(safeNum(t.realized_pnl ?? t.pnl, 0));
    const peak = round2(Math.max(safeNum(t.peak_unrealized_pnl ?? t.mfe, Math.max(realized, 0)), realized, 0));
    const trough = round2(Math.min(safeNum(t.trough_unrealized_pnl ?? t.mae, Math.min(realized, 0)), realized, 0));
    return {
      id: String(t.id || ("T" + String(idx + 1).padStart(2, "0"))),
      day: String(t.day || t.date || "2026-03-02"),
      time: String(t.time || "09:30"),
      symbol: String(t.symbol || "NQ").toUpperCase(),
      contracts: Math.max(0.01, safeNum(t.contracts, 1)),
      realized_pnl: realized,
      peak_unrealized_pnl: peak,
      trough_unrealized_pnl: trough,
      setup: String(t.setup || "Trend Continuation"),
      mistake: String(t.mistake || "None"),
    };
  }

  function buildFirmRules(firmId, accountBalance, overrides) {
    const key = String(firmId || "apex").toLowerCase();
    const preset = FIRM_PRESETS[key] || FIRM_PRESETS.apex;
    const bal = Math.min(1e9, Math.max(5000, safeNum(accountBalance, preset.default_balance)));
    const scale = bal / 50000;
    const ov = overrides || {};
    return {
      firm_id: preset.id,
      firm_name: preset.name,
      start_balance: round2(bal),
      max_trailing_dd: round2(Math.max(100, safeNum(ov.max_trailing_dd, bal * (preset.trailing_dd_pct / 100)))),
      daily_loss_limit: round2(Math.max(0, safeNum(ov.daily_loss_limit, bal * (preset.daily_loss_pct / 100)))),
      profit_target: round2(Math.max(100, safeNum(ov.profit_target, bal * (preset.profit_target_pct / 100)))),
      safety_lock_buffer: round2(Math.max(0, safeNum(ov.safety_lock_buffer, preset.safety_lock_buffer))),
      consistency_cap_pct: round2(Math.max(10, Math.min(100, safeNum(ov.consistency_cap_pct, preset.consistency_cap_pct)))),
      trailing_mode: ov.trailing_mode === "intraday_hwm" || ov.trailing_mode === "eod_close"
        ? ov.trailing_mode
        : preset.default_mode,
      max_mini_contracts: Math.max(1, Math.round(preset.max_mini_per_50k * scale)),
    };
  }

  /**
   * Estimate empirical single-trade risk baseline of a trade list
   */
  function estimateBaselineUnitRisk(trades, startBalance) {
    const losses = trades
      .map((t) => Math.max(Math.abs(t.trough_unrealized_pnl || 0), t.realized_pnl < 0 ? Math.abs(t.realized_pnl) : 0))
      .filter((v) => v > 0)
      .sort((a, b) => a - b);
    if (!losses.length) return round2(startBalance * 0.01);
    const p80Idx = Math.min(losses.length - 1, Math.floor(losses.length * 0.8));
    return round2(Math.max(100, losses[p80Idx]));
  }

  /**
   * Apply live risk-intervention controls (Max Risk/Trade % Cap + Consecutive-Loss Cooldown + Daily Loss Hard-Lock)
   * Returns transformed trade sequence with exact attribution of prevented losses.
   */
  function applyRiskInterventions(rawTrades, rules, controls) {
    const trades = rawTrades.map(normalizeTrade);
    const ctrl = controls || {};
    const maxRiskPct = safeNum(ctrl.max_risk_per_trade_pct, 5.0);
    const zeroRiskCap = maxRiskPct <= 0;
    const unrestricted = !zeroRiskCap && maxRiskPct >= 4.95;
    const cooldownLosses = Math.max(0, Math.round(safeNum(ctrl.cooldown_after_losses, 0)));
    const enforceDailyLock = Boolean(ctrl.enforce_daily_lock);
    const riskCapUsd = unrestricted ? rules.start_balance : Math.max(0, rules.start_balance * (maxRiskPct / 100));
    const unitRisk = estimateBaselineUnitRisk(trades, rules.start_balance);

    const out = [];
    let preventedTiltLoss = 0;
    let blockedCount = 0;
    let scaledCount = 0;
    let curDay = null;
    let dayPnl = 0;
    let dayConsecLosses = 0;
    let dayLockedReason = null;

    for (let i = 0; i < trades.length; i++) {
      const tr = trades[i];
      if (tr.day !== curDay) {
        curDay = tr.day;
        dayPnl = 0;
        dayConsecLosses = 0;
        dayLockedReason = null;
      }

      if (dayLockedReason) {
        blockedCount++;
        if (tr.realized_pnl < 0) preventedTiltLoss += Math.abs(tr.realized_pnl);
        out.push({
          ...tr,
          original_pnl: tr.realized_pnl,
          scale_factor: 0,
          blocked: true,
          blocked_reason: dayLockedReason,
          realized_pnl: 0,
          peak_unrealized_pnl: 0,
          trough_unrealized_pnl: 0,
        });
        continue;
      }

      // Position scaling when trade's empirical risk exceeds selected Max Risk / Trade cap
      const empiricalRisk = Math.max(unitRisk * 0.85, Math.abs(tr.trough_unrealized_pnl), tr.realized_pnl < 0 ? Math.abs(tr.realized_pnl) : 0);
      let scale = 1.0;
      if (zeroRiskCap) {
        scale = 0;
        scaledCount++;
      } else if (!unrestricted && riskCapUsd > 0 && empiricalRisk > riskCapUsd) {
        scale = Math.max(0.12, Math.min(1.0, riskCapUsd / empiricalRisk));
        scaledCount++;
      }

      let adjRealized = round2(tr.realized_pnl * scale);
      const adjPeak = round2(tr.peak_unrealized_pnl * scale);
      let adjTrough = round2(tr.trough_unrealized_pnl * scale);

      // Hard-stop clamp for fat-tail stop-widening mistakes when tight risk cap is engaged
      if (scale < 0.99 && adjTrough < -riskCapUsd * 1.12) {
        adjTrough = round2(-riskCapUsd * 1.12);
        if (adjRealized < -riskCapUsd) adjRealized = round2(-riskCapUsd);
      }

      // Daily loss hard-lock intraday flatten
      if (enforceDailyLock && rules.daily_loss_limit > 0) {
        const remainingDaily = rules.daily_loss_limit + dayPnl;
        if (remainingDaily <= 0) {
          dayLockedReason = "DAILY_LOSS_HARD_LOCK";
          blockedCount++;
          if (tr.realized_pnl < 0) preventedTiltLoss += Math.abs(tr.realized_pnl);
          out.push({
            ...tr,
            original_pnl: tr.realized_pnl,
            scale_factor: 0,
            blocked: true,
            blocked_reason: dayLockedReason,
            realized_pnl: 0,
            peak_unrealized_pnl: 0,
            trough_unrealized_pnl: 0,
          });
          continue;
        }
        if (adjTrough < -remainingDaily) {
          adjTrough = round2(-remainingDaily);
          if (adjRealized < -remainingDaily) adjRealized = round2(-remainingDaily);
          dayLockedReason = "DAILY_LOSS_HARD_LOCK";
        }
      }

      dayPnl = round2(dayPnl + adjRealized);
      if (adjRealized < 0) {
        dayConsecLosses++;
        if (cooldownLosses > 0 && dayConsecLosses >= cooldownLosses) {
          dayLockedReason = "COOLDOWN_LOCKOUT";
        }
      } else if (adjRealized > 0) {
        dayConsecLosses = 0;
      }

      if (enforceDailyLock && rules.daily_loss_limit > 0 && dayPnl <= -rules.daily_loss_limit) {
        dayLockedReason = "DAILY_LOSS_HARD_LOCK";
      }

      out.push({
        ...tr,
        original_pnl: tr.realized_pnl,
        scale_factor: round2(scale),
        blocked: false,
        blocked_reason: null,
        realized_pnl: adjRealized,
        peak_unrealized_pnl: adjPeak,
        trough_unrealized_pnl: adjTrough,
      });
    }

    return {
      trades: out,
      active_trades: out.filter((t) => !t.blocked),
      blocked_count: blockedCount,
      scaled_count: scaledCount,
      prevented_tilt_loss_usd: round2(preventedTiltLoss),
      risk_cap_usd: round2(riskCapUsd),
      baseline_unit_risk_usd: unitRisk,
    };
  }

  /**
   * Simulate single track (Intraday HWM vs EOD Close) + Daily Loss Limit + Profit Target
   */
  function runSingleTrack(trades, rules, mode) {
    const startBal = rules.start_balance;
    const maxDD = rules.max_trailing_dd;
    const dailyLim = rules.daily_loss_limit || 0;
    const targetEq = startBal + (rules.profit_target || 0);
    const lockCap = startBal + (rules.safety_lock_buffer || 0);

    let equity = startBal;
    let hwm = startBal;
    let floor = startBal - maxDD;
    let breached = false;
    let targetHit = false;
    let firstBreach = null;
    let targetHitTrade = null;
    let minCushion = maxDD;
    let maxUnderwater = 0;

    let curDay = null;
    let dayRunning = 0;
    let dayBreachCount = 0;
    const breachedDays = new Set();

    const curve = [{
      step: 0,
      id: "START",
      day: trades[0] ? trades[0].day : "2026-03-01",
      time: "09:30",
      symbol: "-",
      realized_pnl: 0,
      equity: round2(equity),
      hwm: round2(hwm),
      floor: round2(floor),
      cushion: round2(equity - floor),
      underwater_usd: 0,
      breached: false,
      daily_lockout: false,
      blocked: false,
    }];

    for (let i = 0; i < trades.length; i++) {
      const tr = trades[i];
      if (tr.day !== curDay) {
        curDay = tr.day;
        dayRunning = 0;
      }

      const eqBefore = equity;
      const intradayPeak = eqBefore + tr.peak_unrealized_pnl;
      const intradayTrough = eqBefore + tr.trough_unrealized_pnl;
      const eqAfter = eqBefore + tr.realized_pnl;

      if (mode === "intraday_hwm" && !tr.blocked) {
        if (intradayPeak > hwm) {
          hwm = intradayPeak;
          floor = Math.min(hwm - maxDD, lockCap);
        }
      }

      const worstEq = tr.blocked ? eqBefore : Math.min(intradayTrough, eqAfter);
      const cushion = worstEq - floor;
      if (cushion < minCushion) minCushion = cushion;

      const dayWorst = tr.blocked ? dayRunning : Math.min(dayRunning + tr.trough_unrealized_pnl, dayRunning + tr.realized_pnl);
      const dailyBreachedHere = !tr.blocked && dailyLim > 0 && dayWorst <= -dailyLim;
      if (dailyBreachedHere && !breachedDays.has(tr.day)) {
        breachedDays.add(tr.day);
        dayBreachCount++;
      }

      if (!breached && (worstEq <= floor || dailyBreachedHere)) {
        breached = true;
        firstBreach = {
          trade_index: i + 1,
          trade_id: tr.id,
          day: tr.day,
          time: tr.time,
          symbol: tr.symbol,
          trigger: worstEq <= floor
            ? (intradayTrough <= floor ? "TRAILING_INTRADAY_BREACH" : "TRAILING_CLOSE_BREACH")
            : "DAILY_LOSS_LIMIT_BREACH",
          breach_equity_usd: round2(worstEq),
          trailing_floor_usd: round2(floor),
          daily_pnl_usd: round2(dayWorst),
          margin_shortfall_usd: round2(Math.max(0, floor - worstEq)),
          hwm_at_breach_usd: round2(hwm),
        };
      }

      equity = eqAfter;
      dayRunning = round2(dayRunning + tr.realized_pnl);

      const isDayEnd = i === trades.length - 1 || trades[i + 1].day !== tr.day;
      if (mode === "eod_close" && isDayEnd) {
        if (equity > hwm) {
          hwm = equity;
          floor = Math.min(hwm - maxDD, lockCap);
        }
      }

      if (!breached && !targetHit && rules.profit_target > 0 && equity >= targetEq) {
        targetHit = true;
        targetHitTrade = { trade_index: i + 1, trade_id: tr.id, day: tr.day, equity_usd: round2(equity) };
      }

      const uw = Math.min(0, equity - hwm);
      if (Math.abs(uw) > maxUnderwater) maxUnderwater = Math.abs(uw);

      curve.push({
        step: i + 1,
        id: tr.id,
        day: tr.day,
        time: tr.time,
        symbol: tr.symbol,
        realized_pnl: tr.realized_pnl,
        peak_unrealized_pnl: tr.peak_unrealized_pnl,
        trough_unrealized_pnl: tr.trough_unrealized_pnl,
        equity: round2(equity),
        intraday_peak: round2(intradayPeak),
        intraday_trough: round2(intradayTrough),
        hwm: round2(hwm),
        floor: round2(floor),
        cushion: round2(equity - floor),
        underwater_usd: round2(uw),
        breached: worstEq <= floor,
        daily_lockout: dailyBreachedHere,
        blocked: Boolean(tr.blocked),
        blocked_reason: tr.blocked_reason || null,
      });
    }

    const status = breached
      ? "LIQUIDATED_BREACH"
      : (targetHit ? "PASSED_TARGET" : "ACTIVE_COMPLIANT");

    return {
      mode,
      survived: !breached,
      passed_target: !breached && targetHit,
      status,
      final_equity_usd: round2(equity),
      net_pnl_usd: round2(equity - startBal),
      peak_hwm_usd: round2(hwm),
      final_trailing_floor_usd: round2(floor),
      current_cushion_usd: round2(Math.max(0, equity - floor)),
      cushion_pct: round2(Math.max(0, Math.min(100, ((equity - floor) / maxDD) * 100))),
      floor_locked_at_safety_net: floor >= lockCap - 0.01,
      min_cushion_usd: round2(minCushion),
      max_drawdown_usd: round2(maxUnderwater),
      max_drawdown_pct: round2((maxUnderwater / startBal) * 100),
      daily_breach_days: dayBreachCount,
      first_breach: firstBreach,
      target_hit_trade: targetHitTrade,
      curve,
    };
  }

  /**
   * 1,000-Path Seeded PRNG Monte Carlo Bootstrap Simulator
   * Computes P5 / P25 / P50 / P75 / P95 percentile fan bands, Pass %, Risk of Ruin %, VaR 95%, CVaR 95%
   */
  function runMonteCarlo(trades, rules, opts) {
    const o = opts || {};
    const numPaths = Math.max(100, Math.min(5000, Math.round(safeNum(o.paths, 1000))));
    const seed = safeNum(o.seed, 20260301);
    const rng = createPrng(seed);
    const active = (trades || []).filter((t) => t && !t.blocked);
    const pool = active.length ? active : (trades || []).filter(Boolean);
    const horizon = Math.max(36, Math.min(80, Math.round(safeNum(o.horizon, Math.max(40, (trades || []).length * 2)))));
    if (pool.length === 0) {
      const flatBand = Array.from({ length: horizon + 1 }, () => round2(rules.start_balance));
      return {
        paths: numPaths,
        horizon,
        pass_prob_pct: 0,
        ruin_prob_pct: 0,
        survival_prob_pct: 100,
        median_terminal_pnl_usd: 0,
        var95_usd: 0,
        cvar95_usd: 0,
        median_max_dd_usd: 0,
        avg_steps_to_pass: 0,
        bands: { p5: flatBand, p25: flatBand, p50: flatBand, p75: flatBand, p95: flatBand },
        sample_paths: [flatBand],
      };
    }
    const tradesPerDay = Math.max(2, Math.min(6, Math.round(trades.length / Math.max(1, new Set(trades.map((t) => t.day)).size))));
    const cooldownLosses = Math.max(0, Math.round(safeNum(o.cooldown_after_losses, 0)));
    const enforceDailyLock = Boolean(o.enforce_daily_lock);

    const startBal = rules.start_balance;
    const maxDD = rules.max_trailing_dd;
    const dailyLim = rules.daily_loss_limit || 0;
    const targetEq = startBal + rules.profit_target;
    const lockCap = startBal + (rules.safety_lock_buffer || 0);
    const isIntraday = rules.trailing_mode === "intraday_hwm";

    // Separate severe tilt draws to model real behavioral tilt clustering when cooldown is OFF
    const tiltPool = pool.filter((t) => t.mistake === "Ignored Cooldown" || t.mistake === "Revenge Trade" || t.realized_pnl < 0);

    const stepBuckets = Array.from({ length: horizon + 1 }, () => new Float64Array(numPaths));
    const terminalPnls = new Float64Array(numPaths);
    const maxDDs = new Float64Array(numPaths);
    const samplePaths = [];

    let passedCount = 0;
    let ruinedCount = 0;
    let sumStepsToPass = 0;

    for (let p = 0; p < numPaths; p++) {
      let eq = startBal;
      let hwm = startBal;
      let floor = startBal - maxDD;
      let ruined = false;
      let passed = false;
      let pathMaxDD = 0;
      let dayTradeIdx = 0;
      let dayPnl = 0;
      let consecLosses = 0;
      let lockedToday = false;

      stepBuckets[0][p] = eq;
      const trace = p < 18 ? [round2(eq)] : null;

      for (let s = 1; s <= horizon; s++) {
        if (ruined || passed) {
          stepBuckets[s][p] = eq;
          if (trace) trace.push(round2(eq));
          continue;
        }

        if (dayTradeIdx >= tradesPerDay) {
          if (!isIntraday && eq > hwm) {
            hwm = eq;
            floor = Math.min(hwm - maxDD, lockCap);
          }
          dayTradeIdx = 0;
          dayPnl = 0;
          consecLosses = 0;
          lockedToday = false;
        }

        if (lockedToday) {
          dayTradeIdx++;
          stepBuckets[s][p] = eq;
          if (trace) trace.push(round2(eq));
          continue;
        }

        // Behavioral tilt regime: without cooldown, consecutive losses increase chance of drawing from tilt tail
        let src = pool;
        if (cooldownLosses === 0 && consecLosses >= 2 && tiltPool.length > 0 && rng() < 0.45) {
          src = tiltPool;
        }
        const pick = src[Math.floor(rng() * src.length)];

        let pnl = pick.realized_pnl;
        const mfe = pick.peak_unrealized_pnl;
        let mae = pick.trough_unrealized_pnl;

        if (enforceDailyLock && dailyLim > 0) {
          const remDay = dailyLim + dayPnl;
          if (mae < -remDay) mae = -remDay;
          if (pnl < -remDay) pnl = -remDay;
        }

        const intraPeak = eq + mfe;
        const intraTrough = eq + mae;
        if (isIntraday && intraPeak > hwm) {
          hwm = intraPeak;
          floor = Math.min(hwm - maxDD, lockCap);
        }

        const worstEq = Math.min(intraTrough, eq + pnl);
        const dayWorst = Math.min(dayPnl + mae, dayPnl + pnl);

        const hitTrailing = worstEq <= floor;
        const hitDaily = !enforceDailyLock && dailyLim > 0 && dayWorst <= -dailyLim;

        if (hitTrailing || hitDaily) {
          ruined = true;
          eq = Math.min(eq + pnl, hitTrailing ? floor : eq + pnl);
          ruinedCount++;
        } else {
          eq += pnl;
          dayPnl += pnl;
          dayTradeIdx++;

          if (pnl < 0) {
            consecLosses++;
            if (cooldownLosses > 0 && consecLosses >= cooldownLosses) lockedToday = true;
          } else if (pnl > 0) {
            consecLosses = 0;
          }
          if (enforceDailyLock && dailyLim > 0 && dayPnl <= -dailyLim) lockedToday = true;

          if (!isIntraday && dayTradeIdx >= tradesPerDay && eq > hwm) {
            hwm = eq;
            floor = Math.min(hwm - maxDD, lockCap);
          }

          const dd = Math.max(0, hwm - eq);
          if (dd > pathMaxDD) pathMaxDD = dd;

          if (eq >= targetEq) {
            passed = true;
            passedCount++;
            sumStepsToPass += s;
          }
        }

        stepBuckets[s][p] = eq;
        if (trace) trace.push(round2(eq));
      }

      terminalPnls[p] = eq - startBal;
      maxDDs[p] = pathMaxDD;
      if (trace) samplePaths.push({ ruined, passed, pts: trace });
    }

    const q = (sortedArr, pct) => {
      const idx = Math.max(0, Math.min(sortedArr.length - 1, Math.floor((pct / 100) * (sortedArr.length - 1))));
      return round2(sortedArr[idx]);
    };

    const fan = { p5: [], p25: [], p50: [], p75: [], p95: [] };
    for (let s = 0; s <= horizon; s++) {
      const arr = stepBuckets[s].slice().sort();
      fan.p5.push(q(arr, 5));
      fan.p25.push(q(arr, 25));
      fan.p50.push(q(arr, 50));
      fan.p75.push(q(arr, 75));
      fan.p95.push(q(arr, 95));
    }

    const sortedTerm = terminalPnls.slice().sort();
    const sortedDD = maxDDs.slice().sort();
    const var95Idx = Math.max(0, Math.floor(0.05 * numPaths));
    const var95Pnl = round2(sortedTerm[var95Idx]);
    let cvarSum = 0;
    const cvarCount = Math.max(1, var95Idx + 1);
    for (let i = 0; i < cvarCount; i++) cvarSum += sortedTerm[i];
    const cvar95Pnl = round2(cvarSum / cvarCount);

    return {
      paths: numPaths,
      horizon,
      seed,
      pass_prob_pct: round2((passedCount / numPaths) * 100),
      ruin_prob_pct: round2((ruinedCount / numPaths) * 100),
      survive_open_pct: round2(((numPaths - passedCount - ruinedCount) / numPaths) * 100),
      expected_trades_to_pass: passedCount > 0 ? round2(sumStepsToPass / passedCount) : null,
      median_final_equity_usd: fan.p50[horizon],
      p5_final_equity_usd: fan.p5[horizon],
      p95_final_equity_usd: fan.p95[horizon],
      var_95_usd: var95Pnl,
      var_95_pct: round2((var95Pnl / startBal) * 100),
      cvar_95_usd: cvar95Pnl,
      cvar_95_pct: round2((cvar95Pnl / startBal) * 100),
      median_max_dd_usd: q(sortedDD, 50),
      p95_max_dd_usd: q(sortedDD, 95),
      fan,
      sample_paths: samplePaths,
    };
  }

  /**
   * Institutional Quantitative Metrics, Consistency Score, Daily Calendar, Playbook & Mistake Breakdown
   */
  function computeQuantMetrics(trades, rules) {
    const active = trades.filter((t) => !t.blocked);
    const n = active.length;
    const wins = active.filter((t) => t.realized_pnl > 0);
    const losses = active.filter((t) => t.realized_pnl < 0);

    const grossProfit = wins.reduce((s, t) => s + t.realized_pnl, 0);
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.realized_pnl, 0));
    const netPnl = grossProfit - grossLoss;
    const winRate = n > 0 ? wins.length / n : 0;
    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
    const payoffRatio = avgLoss > 0 ? avgWin / avgLoss : (avgWin > 0 ? 5.0 : 0);
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : (grossProfit > 0 ? 9.99 : 0);
    const expectancyUsd = n > 0 ? netPnl / n : 0;
    const expectancyR = avgLoss > 0 ? expectancyUsd / avgLoss : 0;

    // Group by calendar day
    const dayMap = new Map();
    for (const tr of trades) {
      if (!dayMap.has(tr.day)) dayMap.set(tr.day, []);
      dayMap.get(tr.day).push(tr);
    }

    const dailyCalendar = [];
    const dailyReturns = [];
    let bestDayProfit = 0;
    let bestDayDate = null;
    let worstDayLoss = 0;
    let worstIntradayDay = 0;

    for (const [day, list] of Array.from(dayMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
      let running = 0;
      let worstIntra = 0;
      let consec = 0;
      let maxConsec = 0;
      let dWins = 0;
      let dLosses = 0;
      let blockedInDay = 0;
      for (const tr of list) {
        if (tr.blocked) { blockedInDay++; continue; }
        const low = running + tr.trough_unrealized_pnl;
        if (low < worstIntra) worstIntra = low;
        running += tr.realized_pnl;
        if (tr.realized_pnl > 0) { dWins++; consec = 0; }
        else if (tr.realized_pnl < 0) { dLosses++; consec++; if (consec > maxConsec) maxConsec = consec; }
      }
      if (running > bestDayProfit) { bestDayProfit = running; bestDayDate = day; }
      if (running < worstDayLoss) worstDayLoss = running;
      if (worstIntra < worstIntradayDay) worstIntradayDay = worstIntra;

      const dailyBreach = rules.daily_loss_limit > 0 && (worstIntra <= -rules.daily_loss_limit || running <= -rules.daily_loss_limit);
      dailyReturns.push(running / rules.start_balance);

      dailyCalendar.push({
        day,
        trade_count: list.length,
        active_trades: list.length - blockedInDay,
        blocked_trades: blockedInDay,
        wins: dWins,
        losses: dLosses,
        net_pnl_usd: round2(running),
        worst_intraday_usd: round2(worstIntra),
        max_consecutive_losses: maxConsec,
        daily_breach: dailyBreach,
        cooldown_saved: blockedInDay > 0,
        share_of_profit_pct: 0,
      });
    }

    // Consistency score
    const bestDaySharePct = netPnl > 0 ? round2(Math.min(100, (bestDayProfit / netPnl) * 100)) : 0;
    const rawBestDayRatioPct = netPnl > 0 ? round2((bestDayProfit / netPnl) * 100) : 0;
    const consistencyCap = rules.consistency_cap_pct || 30;
    const consistencyPass = netPnl > 0 && rawBestDayRatioPct <= consistencyCap;
    const extraProfitNeeded = netPnl > 0 && rawBestDayRatioPct > consistencyCap
      ? round2((bestDayProfit / (consistencyCap / 100)) - netPnl)
      : 0;

    dailyCalendar.forEach((d) => {
      d.share_of_profit_pct = netPnl > 0 && d.net_pnl_usd > 0 ? round2((d.net_pnl_usd / netPnl) * 100) : 0;
    });

    // Annualized Sharpe & Sortino (daily return basis)
    const meanRet = dailyReturns.length ? dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length : 0;
    const variance = dailyReturns.length > 1
      ? dailyReturns.reduce((s, r) => s + Math.pow(r - meanRet, 2), 0) / (dailyReturns.length - 1)
      : 0;
    const stdDev = Math.sqrt(variance);
    const downReturns = dailyReturns.filter((r) => r < 0);
    const downVar = downReturns.length > 0
      ? downReturns.reduce((s, r) => s + r * r, 0) / dailyReturns.length
      : 0;
    const downDev = Math.sqrt(downVar);

    const sharpe = stdDev > 1e-9 ? round2((meanRet / stdDev) * Math.sqrt(252)) : 0;
    const sortino = downDev > 1e-9 ? round2((meanRet / downDev) * Math.sqrt(252)) : (meanRet > 0 ? 5.0 : 0);

    // Full & Fractional Kelly (prop-firm survival bounded; strictly 0% when edge <= 0)
    const rawKelly = payoffRatio > 0 ? (winRate - (1 - winRate) / payoffRatio) : 0;
    const fullKellyPct = round2(Math.max(0, Math.min(25, rawKelly * 100)));
    const ddBoundPct = rules.start_balance > 0 ? (rules.max_trailing_dd / rules.start_balance) * 100 * 0.14 : 0;
    const quarterKellyPct = fullKellyPct > 0 ? round2(Math.max(0.25, Math.min(ddBoundPct, fullKellyPct * 0.25))) : 0;
    const halfKellyPct = fullKellyPct > 0 ? round2(Math.max(0.35, Math.min(ddBoundPct * 1.35, fullKellyPct * 0.5))) : 0;

    // Playbook Setup & Mistake Breakdown
    const groupBreakdown = (field) => {
      const m = new Map();
      for (const tr of active) {
        const k = tr[field] || "None";
        if (!m.has(k)) m.set(k, { tag: k, count: 0, wins: 0, gross_win: 0, gross_loss: 0, net_pnl: 0 });
        const b = m.get(k);
        b.count++;
        b.net_pnl += tr.realized_pnl;
        if (tr.realized_pnl > 0) { b.wins++; b.gross_win += tr.realized_pnl; }
        else if (tr.realized_pnl < 0) { b.gross_loss += Math.abs(tr.realized_pnl); }
      }
      return Array.from(m.values())
        .map((b) => ({
          tag: b.tag,
          count: b.count,
          win_rate_pct: b.count > 0 ? round2((b.wins / b.count) * 100) : 0,
          net_pnl_usd: round2(b.net_pnl),
          avg_pnl_usd: b.count > 0 ? round2(b.net_pnl / b.count) : 0,
          profit_factor: b.gross_loss > 0 ? round2(b.gross_win / b.gross_loss) : (b.gross_win > 0 ? 9.99 : 0),
        }))
        .sort((a, b) => b.net_pnl_usd - a.net_pnl_usd);
    };

    return {
      total_trades: trades.length,
      active_trades: n,
      wins: wins.length,
      losses: losses.length,
      win_rate_pct: round2(winRate * 100),
      gross_profit_usd: round2(grossProfit),
      gross_loss_usd: round2(grossLoss),
      net_pnl_usd: round2(netPnl),
      avg_win_usd: round2(avgWin),
      avg_loss_usd: round2(avgLoss),
      payoff_ratio: round2(payoffRatio),
      profit_factor: round2(profitFactor),
      expectancy_usd: round2(expectancyUsd),
      expectancy_r: round2(expectancyR),
      sharpe_ratio: sharpe,
      sortino_ratio: sortino,
      full_kelly_pct: fullKellyPct,
      quarter_kelly_pct: quarterKellyPct,
      quarter_kelly_usd: round2(rules.start_balance * (quarterKellyPct / 100)),
      half_kelly_pct: halfKellyPct,
      half_kelly_usd: round2(rules.start_balance * (halfKellyPct / 100)),
      best_day_date: bestDayDate,
      best_day_profit_usd: round2(bestDayProfit),
      best_day_share_pct: bestDaySharePct,
      consistency_cap_pct: consistencyCap,
      consistency_pass: consistencyPass,
      consistency_extra_profit_needed_usd: extraProfitNeeded,
      worst_day_pnl_usd: round2(worstDayLoss),
      worst_intraday_day_usd: round2(worstIntradayDay),
      daily_calendar: dailyCalendar,
      setup_breakdown: groupBreakdown("setup"),
      mistake_breakdown: groupBreakdown("mistake"),
    };
  }

  /**
   * Full End-to-End Workbench Evaluation (Baseline vs Risk-Controlled + Dual Track + 1,000-Path MC + Metrics)
   */
  function runFullWorkbenchAnalysis(params) {
    const p = params || {};
    const rawTrades = Array.isArray(p.trades) && p.trades.length
      ? p.trades.map(normalizeTrade)
      : SAMPLE_LEDGERS.red_breach_heavy.trades.map(normalizeTrade);
    const rules = buildFirmRules(p.firm_id, p.start_balance, p.rule_overrides);
    const controls = {
      max_risk_per_trade_pct: safeNum(p.max_risk_per_trade_pct, 5.0),
      cooldown_after_losses: Math.max(0, Math.round(safeNum(p.cooldown_after_losses, 0))),
      enforce_daily_lock: Boolean(p.enforce_daily_lock),
    };
    const mcPaths = safeNum(p.mc_paths, 1000);
    const mcSeed = safeNum(p.mc_seed, 20260301);

    // 1) Baseline (raw unfiltered trades, no risk intervention)
    const basePrimary = runSingleTrack(rawTrades, rules, rules.trailing_mode);
    const baseMc = runMonteCarlo(rawTrades, rules, { paths: mcPaths, seed: mcSeed, cooldown_after_losses: 0, enforce_daily_lock: false });

    // 2) Active / Risk-Controlled Simulation
    const intervened = applyRiskInterventions(rawTrades, rules, controls);
    const intraday = runSingleTrack(intervened.trades, rules, "intraday_hwm");
    const eod = runSingleTrack(intervened.trades, rules, "eod_close");
    const primary = rules.trailing_mode === "intraday_hwm" ? intraday : eod;
    const secondary = rules.trailing_mode === "intraday_hwm" ? eod : intraday;
    const mc = runMonteCarlo(intervened.trades, rules, {
      paths: mcPaths,
      seed: mcSeed,
      cooldown_after_losses: controls.cooldown_after_losses,
      enforce_daily_lock: controls.enforce_daily_lock,
    });
    const metrics = computeQuantMetrics(intervened.trades, rules);

    const interventionActive = intervened.blocked_count > 0 || intervened.scaled_count > 0 || controls.cooldown_after_losses > 0 || controls.enforce_daily_lock;

    return {
      engine: "KovaRiskEngine.runFullWorkbenchAnalysis",
      rules,
      controls,
      intervention_active: interventionActive,
      intervention: intervened,
      primary_track: primary,
      secondary_track: secondary,
      intraday_track: intraday,
      eod_track: eod,
      divergence_alert: intraday.survived !== eod.survived,
      baseline_track: basePrimary,
      baseline_mc: {
        pass_prob_pct: baseMc.pass_prob_pct,
        ruin_prob_pct: baseMc.ruin_prob_pct,
        var_95_usd: baseMc.var_95_usd,
        cvar_95_usd: baseMc.cvar_95_usd,
        median_max_dd_usd: baseMc.median_max_dd_usd,
      },
      mc,
      metrics,
      delta: {
        pass_prob_delta_pct: round2(mc.pass_prob_pct - baseMc.pass_prob_pct),
        ruin_prob_delta_pct: round2(mc.ruin_prob_pct - baseMc.ruin_prob_pct),
        max_dd_delta_usd: round2(primary.max_drawdown_usd - basePrimary.max_drawdown_usd),
      },
      checksum: fnv1aHex(JSON.stringify({
        r: rules,
        c: controls,
        n: rawTrades.length,
        p: mc.pass_prob_pct,
        u: mc.ruin_prob_pct,
        e: primary.final_equity_usd,
      })),
    };
  }

  /**
   * Generate Desk-Ready Dynamic Position & Daily Circuit-Breaker Schedule CSV
   */
  function generateDeskScheduleCsv(analysis, sizerInput) {
    const r = analysis.rules;
    const m = analysis.metrics;
    const s = sizerInput || {};
    const stopPts = safeNum(s.stop_points, 12);
    const slipTicks = safeNum(s.slippage_ticks, 2);
    const fee = safeNum(s.roundtrip_fee_usd, 4.4);

    const tiers = [
      { label: "Tier 1 — Full Cushion (100%–75%)", cushion_pct: 1.0, risk_pct: Math.min(m.quarter_kelly_pct, 1.0), daily_lock_mult: 0.75, cooldown: 2 },
      { label: "Tier 2 — Caution Zone (75%–50%)", cushion_pct: 0.70, risk_pct: Math.min(m.quarter_kelly_pct * 0.75, 0.75), daily_lock_mult: 0.55, cooldown: 2 },
      { label: "Tier 3 — Defensive Mode (50%–25%)", cushion_pct: 0.45, risk_pct: Math.min(m.quarter_kelly_pct * 0.5, 0.5), daily_lock_mult: 0.35, cooldown: 1 },
      { label: "Tier 4 — Survival Lock (<25%)", cushion_pct: 0.22, risk_pct: 0.25, daily_lock_mult: 0.20, cooldown: 1 },
    ];

    const headers = [
      "Risk_Tier",
      "Firm_Profile",
      "Account_Balance_USD",
      "Remaining_Cushion_USD",
      "Max_Trade_Risk_USD",
      "Daily_Loss_Hard_Lock_USD",
      "Daily_Profit_Consistency_Cap_USD",
      "Consecutive_Loss_Cooldown",
      "Max_ES_Mini",
      "Max_MES_Micro",
      "Max_NQ_Mini",
      "Max_MNQ_Micro",
      "Max_GC_Mini",
      "Max_MGC_Micro",
    ];

    const sizeFor = (sym, budget) => {
      const sp = FUTURES_SPECS[sym];
      const cost = stopPts * sp.point_value + slipTicks * sp.tick_value + (sp.ratio === 1 ? Math.min(fee, 1.35) : fee);
      return Math.max(0, Math.floor(budget / Math.max(1, cost)));
    };

    const dailyProfitCap = round2(r.profit_target * (r.consistency_cap_pct / 100));
    const lines = [headers.join(",")];

    for (const tier of tiers) {
      const cushionUsd = round2(r.max_trailing_dd * tier.cushion_pct);
      const maxTradeRisk = round2(Math.min(r.start_balance * (tier.risk_pct / 100), cushionUsd * 0.16));
      const dailyLock = round2(Math.max(150, (r.daily_loss_limit || r.max_trailing_dd * 0.4) * tier.daily_lock_mult));
      const row = [
        `"${tier.label}"`,
        `"${r.firm_name}"`,
        r.start_balance,
        cushionUsd,
        maxTradeRisk,
        -dailyLock,
        dailyProfitCap,
        tier.cooldown,
        Math.min(r.max_mini_contracts, sizeFor("ES", maxTradeRisk)),
        Math.min(r.max_mini_contracts * 10, sizeFor("MES", maxTradeRisk)),
        Math.min(r.max_mini_contracts, sizeFor("NQ", maxTradeRisk)),
        Math.min(r.max_mini_contracts * 10, sizeFor("MNQ", maxTradeRisk)),
        Math.min(r.max_mini_contracts, sizeFor("GC", maxTradeRisk)),
        Math.min(r.max_mini_contracts * 10, sizeFor("MGC", maxTradeRisk)),
      ];
      lines.push(row.join(","));
    }

    lines.push("");
    lines.push("Daily_Audit_Date,Active_Trades,Blocked_Trades,Net_PnL_USD,Worst_Intraday_USD,Best_Day_Share_Pct,Breach_Status");
    for (const d of m.daily_calendar) {
      lines.push([
        d.day,
        d.active_trades,
        d.blocked_trades,
        d.net_pnl_usd,
        d.worst_intraday_usd,
        d.share_of_profit_pct,
        d.daily_breach ? "BREACH_LOCKOUT" : (d.cooldown_saved ? "COOLDOWN_PROTECTED" : "OK"),
      ].join(","));
    }

    return lines.join("\r\n");
  }

  /**
   * Generate Self-Contained Printable Institutional Stress-Test Report (.html)
   */
  function generateStressReportHtml(analysis, lang) {
    const zh = String(lang || "en").startsWith("zh");
    const r = analysis.rules;
    const pt = analysis.primary_track;
    const mc = analysis.mc;
    const m = analysis.metrics;
    const fmt = (v) => (v < 0 ? "-$" : "$") + Math.abs(Number(v || 0)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const esc = (s) => String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    const dayRows = m.daily_calendar.map((d) => `<tr>
      <td>${esc(d.day)}</td>
      <td class="num">${d.active_trades}${d.blocked_trades ? ` (+${d.blocked_trades} blocked)` : ""}</td>
      <td class="num ${d.net_pnl_usd >= 0 ? "pos" : "neg"}">${fmt(d.net_pnl_usd)}</td>
      <td class="num neg">${fmt(d.worst_intraday_usd)}</td>
      <td class="num">${d.share_of_profit_pct}%</td>
      <td>${d.daily_breach ? (zh ? "日内熔断违规" : "DAILY BREACH") : (d.cooldown_saved ? (zh ? "冷却拦截" : "COOLDOWN SAVED") : "OK")}</td>
    </tr>`).join("");

    const dailyLockPlan = round2((r.daily_loss_limit || r.max_trailing_dd * 0.4) * 0.75);
    const title = zh ? `Kova Risk 量化风控与蒙特卡洛压力测试报告 — ${r.firm_name}` : `Kova Risk Quant Stress-Test & Prop-Firm Audit Report — ${r.firm_name}`;

    return `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8"/>
<title>${esc(title)}</title>
<style>
  body{margin:0;padding:28px;background:#07090c;color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC","Microsoft YaHei UI",sans-serif;line-height:1.5;}
  .wrap{max-width:980px;margin:0 auto;}
  h1{margin:0 0 6px;font-size:22px;}
  .sub{color:#8b95a5;font-size:13px;margin-bottom:20px;}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px;}
  .card{background:#11161e;border:1px solid rgba(255,255,255,0.09);border-radius:10px;padding:14px;}
  .lbl{font-size:12px;color:#8b95a5;display:block;margin-bottom:4px;}
  .val{font-family:"JetBrains Mono","SF Mono",ui-monospace,Consolas,"PingFang SC","Microsoft YaHei UI",monospace;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;}
  .pos{color:#10b981;} .neg{color:#ef4444;} .gold{color:#d8a85a;}
  table{width:100%;border-collapse:collapse;margin-top:12px;background:#11161e;border:1px solid rgba(255,255,255,0.09);font-size:13px;}
  th,td{padding:9px 11px;border-bottom:1px solid rgba(255,255,255,0.07);text-align:left;}
  th{background:#171d28;color:#c9d1dc;}
  .num{text-align:right;font-family:"JetBrains Mono","SF Mono",ui-monospace,Consolas,"PingFang SC","Microsoft YaHei UI",monospace;font-variant-numeric:tabular-nums;}
  .plan{margin-top:20px;padding:16px;background:#0c0f14;border:1px solid rgba(216,168,90,0.35);border-radius:10px;}
  @media print{body{background:#fff;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style>
</head>
<body>
<div class="wrap">
  <h1>${esc(title)}</h1>
  <div class="sub">${zh ? "离线本地实算生成 · 0 字节云端上传" : "Generated Locally in Browser RAM · 0 Bytes Uploaded"} · Checksum: ${esc(analysis.checksum)} · Seed: #${mc.seed} (${mc.paths} MC Paths)</div>
  <div class="grid">
    <div class="card"><span class="lbl">${zh ? "考核通过率 (MC)" : "Pass Probability (MC)"}</span><span class="val pos">${mc.pass_prob_pct}%</span></div>
    <div class="card"><span class="lbl">${zh ? "爆仓概率 (Risk of Ruin)" : "Risk of Ruin (MC)"}</span><span class="val ${mc.ruin_prob_pct > 25 ? "neg" : "pos"}">${mc.ruin_prob_pct}%</span></div>
    <div class="card"><span class="lbl">${zh ? "95% VaR / CVaR" : "95% VaR / CVaR"}</span><span class="val neg">${fmt(mc.var_95_usd)} / ${fmt(mc.cvar_95_usd)}</span></div>
    <div class="card"><span class="lbl">${zh ? "推荐分数 Kelly 风险" : "0.25x Kelly Risk Cap"}</span><span class="val gold">${m.quarter_kelly_pct}% (${fmt(m.quarter_kelly_usd)})</span></div>
    <div class="card"><span class="lbl">${zh ? "净盈亏 / 最终净值" : "Net PnL / Final Equity"}</span><span class="val ${pt.net_pnl_usd >= 0 ? "pos" : "neg"}">${fmt(pt.net_pnl_usd)}</span></div>
    <div class="card"><span class="lbl">Sharpe / Sortino</span><span class="val">${m.sharpe_ratio} / ${m.sortino_ratio}</span></div>
    <div class="card"><span class="lbl">${zh ? "盈亏因子 / 数学期望" : "Profit Factor / Expectancy"}</span><span class="val">${m.profit_factor} / ${fmt(m.expectancy_usd)}</span></div>
    <div class="card"><span class="lbl">${zh ? "一致性单日最高占比" : "Consistency Best-Day %"}</span><span class="val ${m.consistency_pass ? "pos" : "neg"}">${m.best_day_share_pct}% (<= ${r.consistency_cap_pct}%)</span></div>
  </div>
  <div class="plan">
    <strong>${zh ? "每日硬锁熔断执行计划" : "Daily Hard-Lock Circuit-Breaker Plan"}</strong>
    <p>${zh
      ? `账户本金 ${fmt(r.start_balance)} · 追踪回撤限额 ${fmt(r.max_trailing_dd)} (${r.trailing_mode}) · 建议平台实盘日内硬锁设为 -${fmt(dailyLockPlan)}（留 25% 滑点缓冲）· 单笔风控上限 ${fmt(m.quarter_kelly_usd)} · 连亏 2 笔强制锁机至次日 22:00 UTC 重置。`
      : `Account ${fmt(r.start_balance)} · Trailing DD ${fmt(r.max_trailing_dd)} (${r.trailing_mode}) · Set broker hard daily loss lock to -${fmt(dailyLockPlan)} (25% slippage cushion) · Max risk per trade ${fmt(m.quarter_kelly_usd)} · Auto-lockout after 2 consecutive losses until 22:00 UTC reset.`
    }</p>
  </div>
  <h2>${zh ? "逐日盈亏与违规明细" : "Daily PnL & Breach Audit Ledger"}</h2>
  <table>
    <thead><tr><th>${zh ? "交易日" : "Session Date"}</th><th class="num">${zh ? "笔数" : "Trades"}</th><th class="num">${zh ? "净盈亏" : "Net PnL"}</th><th class="num">${zh ? "日内最深回撤" : "Worst Intraday"}</th><th class="num">${zh ? "盈利占比" : "Profit Share"}</th><th>${zh ? "风控状态" : "Status"}</th></tr></thead>
    <tbody>${dayRows}</tbody>
  </table>
</div>
</body>
</html>`;
  }

  // =========================================================================
  // Backward-compatible legacy API entrypoints
  // =========================================================================
  function parsePayload(raw) {
    if (raw && typeof raw === "object") return raw;
    const text = String(raw || "").trim();
    if (!text) return { profile: "apex", trades: SAMPLE_LEDGERS.red_breach_heavy.trades };
    if (text.startsWith("{") || text.startsWith("[")) {
      try {
        const obj = JSON.parse(text);
        return Array.isArray(obj) ? { profile: "apex", trades: obj } : obj;
      } catch {
        // fall through to CSV
      }
    }
    const parsed = parseBrokerCsv(text);
    return { profile: "apex", trades: parsed.trades.length ? parsed.trades : SAMPLE_LEDGERS.red_breach_heavy.trades };
  }

  function simulateTrailingDrawdown(payloadText) {
    const input = parsePayload(payloadText);
    const rules = buildFirmRules(input.profile || "apex", input.start_balance, {
      max_trailing_dd: input.max_trailing_dd,
      daily_loss_limit: input.daily_loss_limit,
      safety_lock_buffer: input.safety_lock_buffer,
    });
    const trades = (Array.isArray(input.trades) && input.trades.length ? input.trades : SAMPLE_LEDGERS.red_breach_heavy.trades).map(normalizeTrade);
    const intraday = runSingleTrack(trades, rules, "intraday_hwm");
    const eod = runSingleTrack(trades, rules, "eod_close");
    return {
      engine: "KovaRiskEngine.simulateTrailingDrawdown",
      account_profile: rules.firm_name,
      trades_analyzed: trades.length,
      start_balance_usd: rules.start_balance,
      max_trailing_dd_usd: rules.max_trailing_dd,
      intraday_hwm_track: intraday,
      eod_close_track: eod,
      divergence_alert: intraday.survived !== eod.survived,
    };
  }

  function auditDailyLossGuard(payloadText) {
    const input = parsePayload(payloadText);
    const rules = buildFirmRules(input.profile || "topstep", input.start_balance, {
      daily_loss_limit: input.daily_loss_limit,
      consistency_cap_pct: input.consistency_cap_pct,
    });
    const trades = (Array.isArray(input.trades) && input.trades.length ? input.trades : SAMPLE_LEDGERS.red_breach_heavy.trades).map(normalizeTrade);
    const m = computeQuantMetrics(trades, rules);
    const lockouts = m.daily_calendar.filter((d) => d.daily_breach).length;
    return {
      engine: "KovaRiskEngine.auditDailyLossGuard",
      rules,
      days_audited: m.daily_calendar.length,
      lockouts_triggered: lockouts,
      total_net_pnl_usd: m.net_pnl_usd,
      best_day_profit_usd: m.best_day_profit_usd,
      best_day_share_pct: m.best_day_share_pct,
      consistency_rule_pass: m.consistency_pass,
      overall_status: lockouts === 0 && m.consistency_pass ? "PASS_DISCIPLINED" : "ALERT_RULE_LOCKOUT",
      daily_ledger: m.daily_calendar,
    };
  }

  function calculatePositionSizer(payloadText) {
    const input = parsePayload(payloadText);
    const sym = String(input.symbol || "NQ").toUpperCase();
    const spec = FUTURES_SPECS[sym] || FUTURES_SPECS.NQ;
    const microSpec = FUTURES_SPECS[spec.micro] || spec;

    const remainingBuffer = Math.max(50, safeNum(input.remaining_dd_buffer_usd, 2500));
    const riskPct = Math.max(1, Math.min(50, safeNum(input.risk_pct_of_buffer, 12)));
    const stopPoints = input.stop_points !== undefined
      ? Math.max(spec.tick_size, safeNum(input.stop_points, 12))
      : Math.max(1, safeNum(input.stop_ticks, 48)) * spec.tick_size;
    const slippageTicks = Math.max(0, safeNum(input.slippage_ticks, 2));
    const roundtripFee = Math.max(0, safeNum(input.roundtrip_fee_usd, 4.4));
    const firmMaxMini = Math.max(1, Math.round(safeNum(input.firm_max_contracts, 10)));

    const riskBudgetUsd = round2(remainingBuffer * (riskPct / 100));
    const perContractRisk = round2(stopPoints * spec.point_value + slippageTicks * spec.tick_value + roundtripFee);
    const rawContracts = Math.floor(riskBudgetUsd / Math.max(0.01, perContractRisk));
    const safeContracts = Math.min(rawContracts, firmMaxMini);

    const microFee = round2(Math.min(roundtripFee, 1.35));
    const perMicroRisk = round2(stopPoints * microSpec.point_value + slippageTicks * microSpec.tick_value + microFee);
    const microContracts = Math.min(Math.floor(riskBudgetUsd / Math.max(0.01, perMicroRisk)), firmMaxMini * 10);

    const actualRiskUsd = round2(safeContracts > 0 ? safeContracts * perContractRisk : microContracts * perMicroRisk);
    const streakTable = [];
    let rem = remainingBuffer;
    for (let k = 1; k <= 6; k++) {
      rem = round2(rem - actualRiskUsd);
      streakTable.push({
        consecutive_losses: k,
        remaining_buffer_usd: rem,
        buffer_pct_left: round2((Math.max(0, rem) / remainingBuffer) * 100),
        account_alive: rem > 0,
      });
    }

    return {
      engine: "KovaRiskEngine.calculatePositionSizer",
      instrument: { symbol: sym, name: spec.name, point_value_usd: spec.point_value, tick_size: spec.tick_size, tick_value_usd: spec.tick_value },
      inputs: {
        remaining_dd_buffer_usd: remainingBuffer,
        risk_pct_of_buffer: riskPct,
        risk_budget_usd: riskBudgetUsd,
        stop_points: round2(stopPoints),
        stop_ticks: Math.round(stopPoints / spec.tick_size),
        slippage_ticks: slippageTicks,
        roundtrip_fee_usd: roundtripFee,
      },
      sizing: {
        per_contract_all_in_risk_usd: perContractRisk,
        max_safe_contracts: safeContracts,
        clamped_by_firm_limit: rawContracts > firmMaxMini,
        recommended_micro_symbol: spec.micro,
        per_micro_all_in_risk_usd: perMicroRisk,
        max_safe_micro_contracts: microContracts,
        effective_trade_risk_usd: actualRiskUsd,
        max_survivable_loss_streak: actualRiskUsd > 0 ? Math.floor(remainingBuffer / actualRiskUsd) : 0,
      },
      survival_streak_table: streakTable,
    };
  }

  function exportRuleConfig(payloadText) {
    const input = parsePayload(payloadText);
    const rules = buildFirmRules(input.profile || "apex", input.start_balance, {
      max_trailing_dd: input.max_trailing_dd,
      daily_loss_limit: input.daily_loss_limit,
      profit_target: input.profit_target,
      consistency_cap_pct: input.consistency_cap_pct,
      trailing_mode: input.trailing_mode,
    });
    const explicitZeroDaily = input.daily_loss_limit === 0;
    const dailyLoss = explicitZeroDaily ? 0 : Math.max(100, rules.daily_loss_limit || Math.round(rules.max_trailing_dd * 0.4));
    const dailyProfitLock = Math.max(100, safeNum(input.daily_profit_lock_usd, Math.round(rules.profit_target * (rules.consistency_cap_pct / 100))));
    const maxContracts = Math.max(1, Math.round(safeNum(input.max_contracts, Math.min(4, rules.max_mini_contracts))));
    const cooldownLosses = Math.max(1, Math.round(safeNum(input.cooldown_after_losses, 2)));
    const sessionResetUtc = String(input.session_reset_utc || "22:00:00Z");

    const sierraConfig = {
      Format: "SierraChart_TradeAccountRiskConfig_V2",
      AccountProfile: rules.firm_name,
      EnableAccountRiskManagement: true,
      DailyLossLimitUSD: -Math.abs(dailyLoss),
      DailyProfitTargetLockUSD: dailyProfitLock,
      TrailingDrawdownLimitUSD: rules.max_trailing_dd,
      TrailingDrawdownMode: rules.trailing_mode === "intraday_hwm" ? "RealTimeUnrealizedHWM" : "EndOfDaySettled",
      ConsecutiveLossLockoutCount: cooldownLosses,
      FlattenAndCancelAllOnLimitBreach: true,
      PreventNewEntriesUntilSessionResetUTC: sessionResetUtc,
      MaxOpenPositionQuantity: maxContracts,
      SafetyNetBalanceUSD: rules.start_balance + rules.safety_lock_buffer,
    };

    const nt8Config = {
      Schema: "NinjaTrader8_RiskTemplate_V1",
      TemplateName: "KovaRisk_" + rules.firm_id.toUpperCase() + "_HardLock",
      AccountBalanceBaseUSD: rules.start_balance,
      DailyLossLimit: dailyLoss,
      DailyProfitLock: dailyProfitLock,
      ConsecutiveLossCooldown: cooldownLosses,
      AutoLiquidateOnDailyLoss: true,
      BlockOrderEntryWhenLocked: true,
      MaxOrderQuantity: maxContracts,
      MaxTotalPositionQuantity: maxContracts,
      TrailingMaxDrawdown: rules.max_trailing_dd,
      UseIntradayHighWaterMark: rules.trailing_mode === "intraday_hwm",
      ResetTimeUTC: sessionResetUtc,
    };

    const bundle = {
      engine: "KovaRiskEngine.exportRuleConfig",
      schema: "KOVA_PROP_RISK_RULE_COMPILER_V2",
      profile_id: rules.firm_id,
      compiled_for: ["Sierra Chart", "NinjaTrader 8"],
      sierra_chart_risk_settings: sierraConfig,
      ninjatrader8_risk_template: nt8Config,
    };
    bundle.deterministic_checksum = fnv1aHex(JSON.stringify(bundle));
    return bundle;
  }

  const api = {
    FIRM_PRESETS,
    FUTURES_SPECS,
    SETUP_TAGS,
    MISTAKE_TAGS,
    SAMPLE_LEDGERS,
    parseBrokerCsv,
    buildFirmRules,
    applyRiskInterventions,
    runSingleTrack,
    runMonteCarlo,
    computeQuantMetrics,
    runFullWorkbenchAnalysis,
    generateDeskScheduleCsv,
    generateStressReportHtml,
    simulateTrailingDrawdown,
    auditDailyLossGuard,
    calculatePositionSizer,
    exportRuleConfig,
    fnv1aHex,
  };

  root.KovaRiskEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
