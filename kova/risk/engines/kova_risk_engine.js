/**
 * Kova Risk — Deterministic Prop-Firm Trailing Drawdown, Daily Loss & Position Sizer Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const FIRM_PRESETS = Object.freeze({
    apex_50k: {
      name: "Apex Trader Funding 50K",
      start_balance: 50000,
      max_trailing_dd: 2500,
      safety_lock_buffer: 100,
      daily_loss_limit: 0,
      profit_target: 3000,
      max_mini_contracts: 10,
      max_micro_contracts: 100,
      consistency_cap_pct: 30,
      default_mode: "intraday_hwm",
    },
    topstep_50k: {
      name: "Topstep 50K Trading Combine",
      start_balance: 50000,
      max_trailing_dd: 2000,
      safety_lock_buffer: 0,
      daily_loss_limit: 1000,
      profit_target: 3000,
      max_mini_contracts: 5,
      max_micro_contracts: 50,
      consistency_cap_pct: 50,
      default_mode: "eod_close",
    },
    ftmo_100k: {
      name: "FTMO 100K Challenge",
      start_balance: 100000,
      max_trailing_dd: 10000,
      safety_lock_buffer: 0,
      daily_loss_limit: 5000,
      profit_target: 10000,
      max_mini_contracts: 20,
      max_micro_contracts: 200,
      consistency_cap_pct: 40,
      default_mode: "eod_close",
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

  const DEFAULT_TRADES = [
    { id: "T01", day: "2026-03-02", time: "09:35", symbol: "NQ", contracts: 2, realized_pnl: 620, peak_unrealized_pnl: 1350, trough_unrealized_pnl: -180 },
    { id: "T02", day: "2026-03-02", time: "10:12", symbol: "NQ", contracts: 2, realized_pnl: -540, peak_unrealized_pnl: 240, trough_unrealized_pnl: -710 },
    { id: "T03", day: "2026-03-03", time: "09:42", symbol: "ES", contracts: 3, realized_pnl: 980, peak_unrealized_pnl: 1920, trough_unrealized_pnl: -260 },
    { id: "T04", day: "2026-03-03", time: "11:05", symbol: "ES", contracts: 3, realized_pnl: -1150, peak_unrealized_pnl: 120, trough_unrealized_pnl: -1420 },
    { id: "T05", day: "2026-03-04", time: "09:50", symbol: "NQ", contracts: 2, realized_pnl: -780, peak_unrealized_pnl: 90, trough_unrealized_pnl: -940 },
    { id: "T06", day: "2026-03-04", time: "13:18", symbol: "MNQ", contracts: 5, realized_pnl: 460, peak_unrealized_pnl: 580, trough_unrealized_pnl: -110 },
  ];

  function round2(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return 0;
    return Math.round(v * 100) / 100;
  }

  function safeNum(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  function parseCsvTrades(raw) {
    const lines = String(raw || "").trim().split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_"));
    const trades = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      if (cols.length < 2) continue;
      const row = {};
      headers.forEach((h, idx) => { row[h] = cols[idx] !== undefined ? cols[idx] : ""; });
      const realized = safeNum(row.realized_pnl ?? row.pnl ?? row.net_pnl ?? row.profit ?? cols[cols.length - 1], 0);
      const peak = safeNum(row.peak_unrealized_pnl ?? row.mfe ?? row.peak_pnl, Math.max(realized, 0));
      const trough = safeNum(row.trough_unrealized_pnl ?? row.mae ?? row.trough_pnl, Math.min(realized, 0));
      trades.push({
        id: String(row.id || row.trade_id || ("T" + String(i).padStart(2, "0"))),
        day: String(row.day || row.date || "2026-03-02"),
        time: String(row.time || "09:30"),
        symbol: String(row.symbol || row.instrument || "NQ").toUpperCase(),
        contracts: Math.max(1, Math.round(safeNum(row.contracts ?? row.qty ?? row.size, 1))),
        realized_pnl: round2(realized),
        peak_unrealized_pnl: round2(Math.max(peak, realized, 0)),
        trough_unrealized_pnl: round2(Math.min(trough, realized, 0)),
      });
    }
    return trades;
  }

  function parsePayload(raw) {
    const text = String(raw || "").trim();
    if (!text) return { profile: "apex_50k", trades: DEFAULT_TRADES };
    if (text.startsWith("{") || text.startsWith("[")) {
      try {
        const obj = JSON.parse(text);
        if (Array.isArray(obj)) return { profile: "apex_50k", trades: obj };
        return obj;
      } catch {
        // fallback to CSV parser
      }
    }
    const csvTrades = parseCsvTrades(text);
    return { profile: "apex_50k", trades: csvTrades.length ? csvTrades : DEFAULT_TRADES };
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
      contracts: Math.max(1, Math.round(safeNum(t.contracts, 1))),
      realized_pnl: realized,
      peak_unrealized_pnl: peak,
      trough_unrealized_pnl: trough,
    };
  }

  function runSingleTrack(trades, cfg, mode) {
    const startBal = cfg.start_balance;
    const maxDD = cfg.max_trailing_dd;
    const lockCap = startBal + cfg.safety_lock_buffer;

    let equity = startBal;
    let hwm = startBal;
    let floor = startBal - maxDD;
    let breached = false;
    let firstBreach = null;
    let minCushion = maxDD;
    const curve = [{ step: 0, id: "START", day: trades[0] ? trades[0].day : "DAY0", equity: round2(equity), hwm: round2(hwm), floor: round2(floor), cushion: round2(equity - floor), breached: false }];

    for (let i = 0; i < trades.length; i++) {
      const tr = trades[i];
      const eqBefore = equity;
      const intradayPeak = eqBefore + tr.peak_unrealized_pnl;
      const intradayTrough = eqBefore + tr.trough_unrealized_pnl;
      const eqAfter = eqBefore + tr.realized_pnl;

      if (mode === "intraday_hwm") {
        if (intradayPeak > hwm) {
          hwm = intradayPeak;
          floor = Math.min(hwm - maxDD, lockCap);
        }
      }

      const worstEq = Math.min(intradayTrough, eqAfter);
      const cushion = worstEq - floor;
      if (cushion < minCushion) minCushion = cushion;

      if (!breached && worstEq <= floor) {
        breached = true;
        firstBreach = {
          trade_index: i + 1,
          trade_id: tr.id,
          day: tr.day,
          time: tr.time,
          symbol: tr.symbol,
          trigger: intradayTrough <= floor ? "INTRADAY_UNREALIZED_LIQUIDATION" : "REALIZED_CLOSE_LIQUIDATION",
          breach_equity_usd: round2(worstEq),
          trailing_floor_usd: round2(floor),
          margin_shortfall_usd: round2(floor - worstEq),
          hwm_at_breach_usd: round2(hwm),
        };
      }

      equity = eqAfter;

      // EOD mode updates HWM only at the last trade of each calendar day
      const isDayEnd = i === trades.length - 1 || trades[i + 1].day !== tr.day;
      if (mode === "eod_close" && isDayEnd) {
        if (equity > hwm) {
          hwm = equity;
          floor = Math.min(hwm - maxDD, lockCap);
        }
      }

      curve.push({
        step: i + 1,
        id: tr.id,
        day: tr.day,
        equity: round2(equity),
        intraday_peak: round2(intradayPeak),
        intraday_trough: round2(intradayTrough),
        hwm: round2(hwm),
        floor: round2(floor),
        cushion: round2(equity - floor),
        breached,
      });
    }

    return {
      mode,
      survived: !breached,
      status: breached ? "LIQUIDATED_BREACH" : "SURVIVED_COMPLIANT",
      final_equity_usd: round2(equity),
      net_pnl_usd: round2(equity - startBal),
      peak_hwm_usd: round2(hwm),
      final_trailing_floor_usd: round2(floor),
      floor_locked_at_safety_net: floor >= lockCap - 0.01,
      min_cushion_usd: round2(minCushion),
      first_breach: firstBreach,
      curve,
    };
  }

  function renderRiskEnhancement(title, curve, downloadObj, downloadName) {
    if (typeof document === "undefined") return;
    try {
      const outEl = document.getElementById("tool-output");
      if (!outEl || !outEl.parentElement) return;
      let box = document.getElementById("kova-engine-enhance");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-engine-enhance";
        box.style.cssText = "margin-top:14px;padding:14px;border:1px solid var(--line-strong,rgba(255,255,255,0.14));border-radius:10px;background:var(--surface-elevated,rgba(255,255,255,0.03));max-width:100%;overflow-x:auto;box-sizing:border-box;";
        outEl.parentElement.appendChild(box);
      }
      let chartSvg = "";
      if (Array.isArray(curve) && curve.length >= 2) {
        const w = 520, h = 150, pad = 22;
        const vals = [];
        curve.forEach((p) => { vals.push(p.equity, p.floor); });
        const minV = Math.min(...vals);
        const maxV = Math.max(...vals);
        const span = Math.max(1, maxV - minV);
        const sx = (idx) => pad + (idx / (curve.length - 1)) * (w - pad * 2);
        const sy = (v) => h - pad - ((v - minV) / span) * (h - pad * 2);
        const eqPts = curve.map((p, i) => sx(i).toFixed(1) + "," + sy(p.equity).toFixed(1)).join(" ");
        const flPts = curve.map((p, i) => sx(i).toFixed(1) + "," + sy(p.floor).toFixed(1)).join(" ");
        chartSvg = `<div style="margin-bottom:10px;font-size:12px;color:var(--ink-2,#b4b8c2);">${escHtml(title)} (Equity #5ebcb6 vs Trailing Floor #e06d6d)</div>`
          + `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:520px;height:auto;display:block;background:var(--bg,#08090a);border-radius:6px;border:1px solid var(--line,rgba(255,255,255,0.08));">`
          + `<polyline points="${flPts}" fill="none" stroke="#e06d6d" stroke-width="2" stroke-dasharray="5 3"/>`
          + `<polyline points="${eqPts}" fill="none" stroke="#5ebcb6" stroke-width="2.4"/>`
          + `</svg>`;
      }
      box.innerHTML = chartSvg
        + `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;">`
        + `<button type="button" id="kova-risk-dl-btn" class="btn-secondary" style="font-size:13px;padding:8px 12px;">Download ${escHtml(downloadName)}</button>`
        + `</div>`;
      const btn = document.getElementById("kova-risk-dl-btn");
      if (btn && downloadObj) {
        btn.addEventListener("click", () => {
          const blob = new Blob([JSON.stringify(downloadObj, null, 2)], { type: "application/json;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = downloadName;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
      }
    } catch {
      // non-fatal DOM enhancement guard
    }
  }

  function simulateTrailingDrawdown(payloadText) {
    const input = parsePayload(payloadText);
    const presetKey = String(input.profile || "apex_50k").toLowerCase();
    const preset = FIRM_PRESETS[presetKey] || FIRM_PRESETS.apex_50k;
    const cfg = {
      profile_name: input.profile_name || preset.name,
      start_balance: Math.max(1000, safeNum(input.start_balance, preset.start_balance)),
      max_trailing_dd: Math.max(100, safeNum(input.max_trailing_dd, preset.max_trailing_dd)),
      safety_lock_buffer: Math.max(0, safeNum(input.safety_lock_buffer, preset.safety_lock_buffer)),
    };
    const rawTrades = Array.isArray(input.trades) && input.trades.length ? input.trades : DEFAULT_TRADES;
    const trades = rawTrades.map(normalizeTrade);

    const intraday = runSingleTrack(trades, cfg, "intraday_hwm");
    const eod = runSingleTrack(trades, cfg, "eod_close");
    const divergence = intraday.survived !== eod.survived;

    const report = {
      engine: "KovaRiskEngine.simulateTrailingDrawdown",
      account_profile: cfg.profile_name,
      trades_analyzed: trades.length,
      start_balance_usd: cfg.start_balance,
      max_trailing_dd_usd: cfg.max_trailing_dd,
      safety_lock_level_usd: round2(cfg.start_balance + cfg.safety_lock_buffer),
      intraday_hwm_track: intraday,
      eod_close_track: eod,
      divergence_alert: divergence,
      divergence_explanation: divergence
        ? "CRITICAL: Unrealized intraday profit pullback liquidated the Apex-style Intraday HWM account while the Topstep/FTMO EOD account survived."
        : (intraday.survived ? "Both Intraday HWM and EOD tracks survived within drawdown limits." : "Both Intraday HWM and EOD tracks breached trailing drawdown."),
    };
    renderRiskEnhancement("Intraday HWM Equity vs Liquidation Floor", intraday.curve, report, "kova_risk_drawdown_report.json");
    return report;
  }

  function auditDailyLossGuard(payloadText) {
    const input = parsePayload(payloadText);
    const preset = FIRM_PRESETS[String(input.profile || "topstep_50k").toLowerCase()] || FIRM_PRESETS.topstep_50k;
    const dailyLimit = Math.max(50, safeNum(input.daily_loss_limit, preset.daily_loss_limit || 1000));
    const maxConsecLosses = Math.max(1, Math.round(safeNum(input.max_consecutive_losses, 3)));
    const maxDailyTrades = Math.max(1, Math.round(safeNum(input.max_daily_trades, 6)));
    const consistencyCapPct = Math.max(10, Math.min(100, safeNum(input.consistency_cap_pct, preset.consistency_cap_pct || 30)));
    const trades = (Array.isArray(input.trades) && input.trades.length ? input.trades : DEFAULT_TRADES).map(normalizeTrade);

    const byDay = new Map();
    for (const tr of trades) {
      if (!byDay.has(tr.day)) byDay.set(tr.day, []);
      byDay.get(tr.day).push(tr);
    }

    const daySummaries = [];
    let totalNetPnl = 0;
    let bestDayProfit = 0;
    let lockoutsTriggered = 0;

    for (const [day, list] of byDay.entries()) {
      let running = 0;
      let worstIntraday = 0;
      let consecLosses = 0;
      let maxConsec = 0;
      let breachReason = null;
      let breachTradeId = null;

      for (let i = 0; i < list.length; i++) {
        const tr = list[i];
        const low = running + tr.trough_unrealized_pnl;
        if (low < worstIntraday) worstIntraday = low;
        running += tr.realized_pnl;
        if (tr.realized_pnl < 0) {
          consecLosses++;
          if (consecLosses > maxConsec) maxConsec = consecLosses;
        } else {
          consecLosses = 0;
        }
        if (!breachReason && (low <= -dailyLimit || running <= -dailyLimit)) {
          breachReason = "DAILY_LOSS_LIMIT_BREACHED";
          breachTradeId = tr.id;
        } else if (!breachReason && consecLosses >= maxConsecLosses) {
          breachReason = "CONSECUTIVE_LOSS_LOCKOUT";
          breachTradeId = tr.id;
        } else if (!breachReason && i + 1 > maxDailyTrades) {
          breachReason = "OVERTRADING_COUNT_LOCKOUT";
          breachTradeId = tr.id;
        }
      }

      if (breachReason) lockoutsTriggered++;
      totalNetPnl += running;
      if (running > bestDayProfit) bestDayProfit = running;
      daySummaries.push({
        day,
        trade_count: list.length,
        realized_day_pnl_usd: round2(running),
        worst_intraday_pnl_usd: round2(worstIntraday),
        remaining_daily_budget_usd: round2(Math.max(0, dailyLimit + Math.min(0, running))),
        max_consecutive_losses: maxConsec,
        lockout_triggered: Boolean(breachReason),
        lockout_reason: breachReason || "NONE",
        trigger_trade_id: breachTradeId,
      });
    }

    const bestDaySharePct = totalNetPnl > 0 ? round2((bestDayProfit / totalNetPnl) * 100) : 0;
    const consistencyOk = totalNetPnl <= 0 || bestDaySharePct <= consistencyCapPct;

    const report = {
      engine: "KovaRiskEngine.auditDailyLossGuard",
      rules: {
        daily_loss_limit_usd: dailyLimit,
        max_consecutive_losses: maxConsecLosses,
        max_daily_trades: maxDailyTrades,
        consistency_cap_pct: consistencyCapPct,
      },
      days_audited: daySummaries.length,
      lockouts_triggered: lockoutsTriggered,
      total_net_pnl_usd: round2(totalNetPnl),
      best_day_profit_usd: round2(bestDayProfit),
      best_day_share_pct: bestDaySharePct,
      consistency_rule_pass: consistencyOk,
      overall_status: lockoutsTriggered === 0 && consistencyOk ? "PASS_DISCIPLINED" : "ALERT_RULE_LOCKOUT",
      daily_ledger: daySummaries,
    };
    renderRiskEnhancement("Daily Loss Guard Audit", null, report, "kova_risk_daily_guard.json");
    return report;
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

    const actualRiskUsd = round2((safeContracts > 0 ? safeContracts * perContractRisk : microContracts * perMicroRisk));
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

    const report = {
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
    renderRiskEnhancement("Position Sizer Output", null, report, "kova_risk_position_size.json");
    return report;
  }

  function exportRuleConfig(payloadText) {
    const input = parsePayload(payloadText);
    const presetKey = String(input.profile || "apex_50k").toLowerCase();
    const preset = FIRM_PRESETS[presetKey] || FIRM_PRESETS.apex_50k;

    const accountSize = Math.max(5000, safeNum(input.start_balance, preset.start_balance));
    const maxDD = Math.max(250, safeNum(input.max_trailing_dd, preset.max_trailing_dd));
    const dailyLoss = Math.max(100, safeNum(input.daily_loss_limit, preset.daily_loss_limit || Math.round(maxDD * 0.4)));
    const dailyProfitLock = Math.max(100, safeNum(input.daily_profit_lock_usd, Math.round(preset.profit_target * 0.3)));
    const maxContracts = Math.max(1, Math.round(safeNum(input.max_contracts, Math.min(4, preset.max_mini_contracts))));
    const sessionResetUtc = String(input.session_reset_utc || "22:00:00Z");

    const sierraConfig = {
      Format: "SierraChart_TradeAccountRiskConfig_V2",
      AccountProfile: preset.name,
      EnableAccountRiskManagement: true,
      DailyLossLimitUSD: -Math.abs(dailyLoss),
      DailyProfitTargetLockUSD: dailyProfitLock,
      TrailingDrawdownLimitUSD: maxDD,
      TrailingDrawdownMode: preset.default_mode === "intraday_hwm" ? "RealTimeUnrealizedHWM" : "EndOfDaySettled",
      FlattenAndCancelAllOnLimitBreach: true,
      PreventNewEntriesUntilSessionResetUTC: sessionResetUtc,
      MaxOpenPositionQuantity: maxContracts,
      SafetyNetBalanceUSD: accountSize + preset.safety_lock_buffer,
    };

    const nt8Config = {
      Schema: "NinjaTrader8_RiskTemplate_V1",
      TemplateName: "KovaRisk_" + presetKey.toUpperCase() + "_HardLock",
      AccountBalanceBaseUSD: accountSize,
      DailyLossLimit: dailyLoss,
      DailyProfitLock: dailyProfitLock,
      AutoLiquidateOnDailyLoss: true,
      BlockOrderEntryWhenLocked: true,
      MaxOrderQuantity: maxContracts,
      MaxTotalPositionQuantity: maxContracts,
      TrailingMaxDrawdown: maxDD,
      UseIntradayHighWaterMark: preset.default_mode === "intraday_hwm",
      ResetTimeUTC: sessionResetUtc,
    };

    const bundle = {
      engine: "KovaRiskEngine.exportRuleConfig",
      schema: "KOVA_PROP_RISK_RULE_COMPILER_V1",
      profile_id: presetKey,
      compiled_for: ["Sierra Chart", "NinjaTrader 8"],
      sierra_chart_risk_settings: sierraConfig,
      ninjatrader8_risk_template: nt8Config,
    };
    bundle.deterministic_checksum = fnv1aHex(JSON.stringify(bundle));
    renderRiskEnhancement("Sierra Chart & NinjaTrader 8 Hard-Lock Config", null, bundle, "kova_risk_" + presetKey + "_hardlock.json");
    return bundle;
  }

  const api = {
    FIRM_PRESETS,
    FUTURES_SPECS,
    simulateTrailingDrawdown,
    auditDailyLossGuard,
    calculatePositionSizer,
    exportRuleConfig,
  };

  root.KovaRiskEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
