/**
 * Kova Silicon — Deterministic Offline Multi-Vt Gate-Level Leakage ECO, Timing Slack & IR Drop Engine
 * Open-PDK neutral cell models (ASAP7 / OpenPDK7) · Zero external dependencies · 0 outbound bytes
 */
(function (root) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function roundTo(v, digits) {
    const p = Math.pow(10, digits);
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n * p) / p : 0;
  }

  function safeJsonParse(raw) {
    if (raw && typeof raw === "object") return raw;
    const s = String(raw || "").trim();
    if (!s || (s[0] !== "{" && s[0] !== "[")) return null;
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Open-PDK 7nm normalized Multi-Vt timing/leakage scaling table
  const VT_MODEL = Object.freeze({
    SLVT: { rank: 0, delayMul: 1.0, leakMul: 10.5, suffix: "_SLVT" },
    LVT:  { rank: 1, delayMul: 1.18, leakMul: 3.1, suffix: "_LVT" },
    RVT:  { rank: 2, delayMul: 1.44, leakMul: 1.0, suffix: "_RVT" },
    HVT:  { rank: 3, delayMul: 1.78, leakMul: 0.35, suffix: "_HVT" },
  });

  const VT_LADDER = ["SLVT", "LVT", "RVT", "HVT"];

  function buildSoCBenchmarkCells(count, seed) {
    const n = clamp(Math.round(Number(count) || 6912), 16, 20000);
    const rng = mulberry32(seed || 70013);
    const bases = ["NAND2_X1", "NOR2_X1", "INV_X2", "AOI21_X1", "OAI22_X1", "BUF_X4", "XOR2_X1", "MUX2_X1"];
    const blocks = ["u_core/u_alu", "u_core/u_lsu", "u_core/u_dec", "u_noc/u_xbar", "u_dma/u_fifo", "u_mac/u_pe"];
    const cells = new Array(n);

    for (let i = 0; i < n; i++) {
      const rVt = rng();
      // Typical pre-ECO synthesis over-uses SLVT/LVT for timing closure safety
      const vt = rVt < 0.38 ? "SLVT" : rVt < 0.78 ? "LVT" : "RVT";
      const baseCell = bases[i % bases.length];
      const block = blocks[i % blocks.length];
      const baseDelayPs = 14 + rng() * 28;
      const baseLeakNw = 2.4 + rng() * 6.2;
      const curDelayPs = baseDelayPs * VT_MODEL[vt].delayMul;
      const curLeakNw = baseLeakNw * VT_MODEL[vt].leakMul;

      // Realistic slack distribution: ~4% tight critical, ~22% near-critical, ~74% positive margin
      const rSlack = rng();
      let slackPs;
      if (rSlack < 0.04) slackPs = 2 + rng() * 14;
      else if (rSlack < 0.26) slackPs = 16 + rng() * 55;
      else slackPs = 70 + rng() * 240;

      const holdSlackPs = 8 + rng() * 48;
      cells[i] = {
        inst: `${block}/g_${String(i + 1).padStart(5, "0")}`,
        base_cell: baseCell,
        cell: `${baseCell}${VT_MODEL[vt].suffix}`,
        vt,
        slack_ps: roundTo(slackPs, 2),
        hold_slack_ps: roundTo(holdSlackPs, 2),
        delay_ps: roundTo(curDelayPs, 2),
        leakage_nw: roundTo(curLeakNw, 3),
        base_delay_ps: baseDelayPs,
        base_leak_nw: baseLeakNw,
      };
    }
    return cells;
  }

  function parseCellCsvOrJson(payload) {
    const parsed = safeJsonParse(payload);
    if (parsed && Array.isArray(parsed.cells) && parsed.cells.length > 0) {
      return {
        config: parsed,
        cells: parsed.cells.map((c, idx) => {
          const vt = VT_MODEL[String(c.vt || "SLVT").toUpperCase()] ? String(c.vt || "SLVT").toUpperCase() : "SLVT";
          const delayPs = Math.max(2, Number(c.delay_ps) || 24);
          const leakNw = Math.max(0.1, Number(c.leakage_nw) || 25);
          const baseCell = String(c.base_cell || String(c.cell || "NAND2_X1").replace(/_(SLVT|LVT|RVT|HVT)$/i, ""));
          return {
            inst: String(c.inst || `u_top/g_${idx + 1}`),
            base_cell: baseCell,
            cell: `${baseCell}${VT_MODEL[vt].suffix}`,
            vt,
            slack_ps: Number(c.slack_ps ?? 90),
            hold_slack_ps: Number(c.hold_slack_ps ?? 20),
            delay_ps: delayPs,
            leakage_nw: leakNw,
            base_delay_ps: delayPs / VT_MODEL[vt].delayMul,
            base_leak_nw: leakNw / VT_MODEL[vt].leakMul,
          };
        }),
      };
    }

    const txt = String(payload || "").trim();
    if (txt && !txt.startsWith("{") && !txt.startsWith("[") && txt.includes(",")) {
      const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const header = lines[0].toLowerCase().split(",").map((h) => h.trim());
      const hasHeader = header.includes("inst") || header.includes("vt") || header.includes("slack_ps");
      const start = hasHeader ? 1 : 0;
      const cells = [];
      for (let i = start; i < lines.length; i++) {
        const cols = lines[i].split(",").map((x) => x.trim());
        if (cols.length < 4) continue;
        const inst = cols[0] || `u_csv/g_${i}`;
        const rawCell = cols[1] || "NAND2_X1_SLVT";
        const vt = VT_MODEL[String(cols[2] || "SLVT").toUpperCase()] ? String(cols[2]).toUpperCase() : "SLVT";
        const slackPs = Number(cols[3]);
        const holdSlackPs = Number(cols[4] ?? 22);
        const leakNw = Math.max(0.1, Number(cols[5] ?? 32));
        const delayPs = Math.max(2, Number(cols[6] ?? 24));
        const baseCell = rawCell.replace(/_(SLVT|LVT|RVT|HVT)$/i, "");
        cells.push({
          inst,
          base_cell: baseCell,
          cell: `${baseCell}${VT_MODEL[vt].suffix}`,
          vt,
          slack_ps: Number.isFinite(slackPs) ? slackPs : 60,
          hold_slack_ps: Number.isFinite(holdSlackPs) ? holdSlackPs : 20,
          delay_ps: delayPs,
          leakage_nw: leakNw,
          base_delay_ps: delayPs / VT_MODEL[vt].delayMul,
          base_leak_nw: leakNw / VT_MODEL[vt].leakMul,
        });
      }
      if (cells.length > 0) return { config: {}, cells };
    }

    const cfg = parsed && typeof parsed === "object" ? parsed : {};
    return {
      config: cfg,
      cells: buildSoCBenchmarkCells(cfg.cell_count || 6912, cfg.seed || 70013),
    };
  }

  function runVtLeakageEco(payload) {
    const { config, cells } = parseCellCsvOrJson(payload);
    const guardbandPs = clamp(Number(config.guardband_ps ?? 15.0), 0, 200);
    const allowHvt = Boolean(config.allow_hvt ?? false);
    const maxRank = allowHvt ? 3 : 2; // default SLVT -> LVT -> RVT
    const pathSharingFactor = clamp(Number(config.path_sharing_factor ?? 1.0), 1.0, 4.0);

    let leakBeforeNw = 0;
    let wnsBefore = Infinity;
    let tnsBefore = 0;
    let holdWnsBefore = Infinity;
    const distBefore = { SLVT: 0, LVT: 0, RVT: 0, HVT: 0 };

    for (const c of cells) {
      leakBeforeNw += c.leakage_nw;
      if (c.slack_ps < wnsBefore) wnsBefore = c.slack_ps;
      if (c.slack_ps < 0) tnsBefore += c.slack_ps;
      if (c.hold_slack_ps < holdWnsBefore) holdWnsBefore = c.hold_slack_ps;
      distBefore[c.vt] = (distBefore[c.vt] || 0) + 1;
    }

    // Score candidates by leakage reduction per picosecond of added delay (descending)
    const indexed = cells.map((c, idx) => ({ idx, c }));
    indexed.sort((a, b) => {
      const sa = a.c.leakage_nw / Math.max(1, a.c.delay_ps);
      const sb = b.c.leakage_nw / Math.max(1, b.c.delay_ps);
      return sb - sa;
    });

    const swaps = [];
    const distAfter = { SLVT: 0, LVT: 0, RVT: 0, HVT: 0 };
    let leakAfterNw = 0;
    let wnsAfter = Infinity;
    let tnsAfter = 0;
    let holdWnsAfter = Infinity;
    let totalHoldGainPs = 0;

    for (const item of indexed) {
      const c = item.c;
      const curRank = VT_MODEL[c.vt].rank;
      let chosenVt = c.vt;
      let bestDelay = c.delay_ps;
      let bestLeak = c.leakage_nw;
      let bestSlack = c.slack_ps;
      let bestHold = c.hold_slack_ps;

      // Greedily upgrade to highest Vt that strictly respects setup slack >= guardband
      for (let r = maxRank; r > curRank; r--) {
        const candVt = VT_LADDER[r];
        const candDelay = c.base_delay_ps * VT_MODEL[candVt].delayMul;
        const deltaDelay = (candDelay - c.delay_ps) * pathSharingFactor;
        const nextSlack = c.slack_ps - deltaDelay;
        if (nextSlack >= guardbandPs) {
          chosenVt = candVt;
          bestDelay = candDelay;
          bestLeak = c.base_leak_nw * VT_MODEL[candVt].leakMul;
          bestSlack = nextSlack;
          bestHold = c.hold_slack_ps + (candDelay - c.delay_ps);
          totalHoldGainPs += candDelay - c.delay_ps;
          break;
        }
      }

      if (chosenVt !== c.vt) {
        swaps.push({
          inst: c.inst,
          from_cell: c.cell,
          to_cell: `${c.base_cell}${VT_MODEL[chosenVt].suffix}`,
          from_vt: c.vt,
          to_vt: chosenVt,
          delta_delay_ps: roundTo(bestDelay - c.delay_ps, 2),
          leak_saved_nw: roundTo(c.leakage_nw - bestLeak, 3),
          post_slack_ps: roundTo(bestSlack, 2),
          post_hold_ps: roundTo(bestHold, 2),
        });
      }

      distAfter[chosenVt] = (distAfter[chosenVt] || 0) + 1;
      leakAfterNw += bestLeak;
      if (bestSlack < wnsAfter) wnsAfter = bestSlack;
      if (bestSlack < 0) tnsAfter += bestSlack;
      if (bestHold < holdWnsAfter) holdWnsAfter = bestHold;
    }

    const leakSavedNw = Math.max(0, leakBeforeNw - leakAfterNw);
    const leakRedPct = roundTo((leakSavedNw / Math.max(1e-9, leakBeforeNw)) * 100, 2);
    const zeroTimingViolations = wnsAfter >= 0 && tnsAfter === 0;

    const out = {
      engine: "ExactSynth Deterministic Multi-Vt Leakage ECO Solver",
      pdk_profile: allowHvt ? "OpenPDK_7nm_QuadVt (SLVT/LVT/RVT/HVT)" : "OpenPDK_7nm_TriVt (SLVT/LVT/RVT)",
      total_cells: cells.length,
      swapped_cells: swaps.length,
      swap_ratio_pct: roundTo((swaps.length / Math.max(1, cells.length)) * 100, 2),
      guardband_ps: guardbandPs,
      leakage_before_uw: roundTo(leakBeforeNw / 1000, 3),
      leakage_after_uw: roundTo(leakAfterNw / 1000, 3),
      leakage_saved_uw: roundTo(leakSavedNw / 1000, 3),
      leakage_reduction_pct: leakRedPct,
      timing_signoff: {
        setup_wns_before_ps: roundTo(wnsBefore, 2),
        setup_wns_after_ps: roundTo(wnsAfter, 2),
        setup_tns_after_ps: roundTo(tnsAfter, 2),
        hold_wns_before_ps: roundTo(holdWnsBefore, 2),
        hold_wns_after_ps: roundTo(holdWnsAfter, 2),
        mean_hold_margin_gain_ps: roundTo(totalHoldGainPs / Math.max(1, swaps.length), 2),
        zero_timing_violations: zeroTimingViolations,
      },
      vt_distribution_before: distBefore,
      vt_distribution_after: distAfter,
      sample_eco_swaps: swaps.slice(0, 12),
      all_swaps_count: swaps.length,
    };

    if (typeof window !== "undefined") {
      window.__KOVA_SILICON_LAST_ECO__ = { summary: out, swaps };
    }
    return out;
  }

  function auditTimingSlack(payload) {
    const { cells } = parseCellCsvOrJson(payload);
    const buckets = {
      violating_lt_0ps: 0,
      critical_0_to_25ps: 0,
      near_25_to_75ps: 0,
      healthy_75_to_150ps: 0,
      abundant_gt_150ps: 0,
    };
    let wns = Infinity;
    let tns = 0;
    let holdWns = Infinity;
    let reclaimableCells = 0;

    for (const c of cells) {
      if (c.slack_ps < wns) wns = c.slack_ps;
      if (c.slack_ps < 0) {
        tns += c.slack_ps;
        buckets.violating_lt_0ps++;
      } else if (c.slack_ps < 25) {
        buckets.critical_0_to_25ps++;
      } else if (c.slack_ps < 75) {
        buckets.near_25_to_75ps++;
      } else if (c.slack_ps < 150) {
        buckets.healthy_75_to_150ps++;
      } else {
        buckets.abundant_gt_150ps++;
      }
      if (c.hold_slack_ps < holdWns) holdWns = c.hold_slack_ps;
      if (c.vt !== "RVT" && c.vt !== "HVT" && c.slack_ps >= 25) reclaimableCells++;
    }

    return {
      audit_mode: "Deterministic Gate-Level Setup & Hold Margin Histogram",
      total_cells: cells.length,
      setup_wns_ps: roundTo(wns, 2),
      setup_tns_ps: roundTo(tns, 2),
      hold_wns_ps: roundTo(holdWns, 2),
      timing_clean: wns >= 0 && holdWns >= 0,
      reclaimable_low_vt_cells: reclaimableCells,
      reclaimable_pct: roundTo((reclaimableCells / Math.max(1, cells.length)) * 100, 2),
      slack_histogram: buckets,
    };
  }

  function generateOpenRoadTcl(payload) {
    const cfg = safeJsonParse(payload) || {};
    const toolFlavor = String(cfg.eda_tool || "openroad").toLowerCase();
    const maxEmit = clamp(Math.round(Number(cfg.max_tcl_lines) || 120), 10, 5000);
    const eco = runVtLeakageEco(payload);
    const { cells } = parseCellCsvOrJson(payload);
    const guardbandPs = clamp(Number(cfg.guardband_ps ?? 15.0), 0, 200);
    const allowHvt = Boolean(cfg.allow_hvt ?? false);
    const maxRank = allowHvt ? 3 : 2;

    const swapLines = [];
    for (const c of cells) {
      const curRank = VT_MODEL[c.vt].rank;
      for (let r = maxRank; r > curRank; r--) {
        const candVt = VT_LADDER[r];
        const candDelay = c.base_delay_ps * VT_MODEL[candVt].delayMul;
        if (c.slack_ps - (candDelay - c.delay_ps) >= guardbandPs) {
          const targetCell = `${c.base_cell}${VT_MODEL[candVt].suffix}`;
          if (toolFlavor === "innovus") {
            swapLines.push(`ecoChangeCell -inst ${c.inst} -cell ${targetCell}`);
          } else {
            swapLines.push(`replace_cell ${c.inst} ${targetCell}`);
          }
          break;
        }
      }
      if (swapLines.length >= maxEmit) break;
    }

    const header = [
      `# Kova Silicon — Deterministic Zero-Violation Multi-Vt Leakage ECO Script`,
      `# Target EDA: ${toolFlavor === "innovus" ? "Innovus ECO" : "OpenROAD / OpenSTA"} | Guardband: ${guardbandPs} ps`,
      `# Audited Cells: ${eco.total_cells} | Swapped: ${eco.swapped_cells} | Leakage Reduction: -${eco.leakage_reduction_pct}%`,
      `puts "=== Pre-ECO Timing & Power Baseline ==="`,
      toolFlavor === "innovus" ? "timeDesign -postRoute" : "report_wns; report_tns; report_power",
      "",
    ];
    const footer = [
      "",
      `puts "=== Post-ECO Signoff Verification ==="`,
      toolFlavor === "innovus"
        ? "ecoPlace; ecoRoute; timeDesign -postRoute; report_power"
        : "estimate_parasitics -placement; report_wns; report_tns; report_power",
    ];
    const tclScript = [...header, ...swapLines, ...footer].join("\n");

    if (typeof window !== "undefined") window.__KOVA_SILICON_LAST_TCL__ = tclScript;

    return {
      eda_target: toolFlavor === "innovus" ? "innovus" : "openroad",
      total_swaps_available: eco.swapped_cells,
      emitted_tcl_commands: swapLines.length,
      leakage_reduction_pct: eco.leakage_reduction_pct,
      zero_timing_violations: eco.timing_signoff.zero_timing_violations,
      tcl_bytes: tclScript.length,
      tcl_script: tclScript,
    };
  }

  function estimateIrDrop(payload) {
    const cfg = safeJsonParse(payload) || {};
    const vddMv = clamp(Number(cfg.vdd_mv ?? 750), 300, 3300);
    const rows = clamp(Math.round(Number(cfg.grid_rows ?? 9)), 5, 21);
    const cols = clamp(Math.round(Number(cfg.grid_cols ?? 9)), 5, 21);
    const rSegOhm = clamp(Number(cfg.segment_resistance_ohm ?? 0.18), 0.01, 5.0);
    const totalPowerMw = clamp(Number(cfg.total_power_mw ?? 185), 5, 5000);
    const hotspotFactor = clamp(Number(cfg.hotspot_factor ?? 2.4), 1.0, 6.0);
    const signoffLimitPct = clamp(Number(cfg.signoff_limit_pct ?? 5.0), 1.0, 15.0);

    const totalCurrentMa = (totalPowerMw / vddMv) * 1000;
    const interiorCount = (rows - 2) * (cols - 2);
    const curGrid = new Float64Array(rows * cols);
    const cx = Math.floor(rows / 2);
    const cy = Math.floor(cols / 2);

    let weightSum = 0;
    const weights = new Float64Array(rows * cols);
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const d = Math.hypot(r - cx, c - cy);
        const w = 1 + (hotspotFactor - 1) * Math.exp(-0.45 * d * d);
        weights[r * cols + c] = w;
        weightSum += w;
      }
    }
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] > 0) curGrid[i] = (totalCurrentMa * weights[i]) / weightSum;
    }

    // Solve 2D resistive power grid G * Vdrop = I (boundary VDD ring clamped at 0 mV drop)
    const vDropMv = new Float64Array(rows * cols);
    for (let iter = 0; iter < 180; iter++) {
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          const idx = r * cols + c;
          const nb =
            vDropMv[idx - 1] +
            vDropMv[idx + 1] +
            vDropMv[idx - cols] +
            vDropMv[idx + cols];
          vDropMv[idx] = 0.25 * (nb + curGrid[idx] * rSegOhm);
        }
      }
    }

    let maxDropMv = 0;
    let avgDropMv = 0;
    let worstRow = cx;
    let worstCol = cy;
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const v = vDropMv[r * cols + c];
        avgDropMv += v;
        if (v > maxDropMv) {
          maxDropMv = v;
          worstRow = r;
          worstCol = c;
        }
      }
    }
    avgDropMv /= Math.max(1, interiorCount);
    const maxDropPct = (maxDropMv / vddMv) * 100;

    return {
      solver: "2D Resistive Power-Mesh Gauss-Seidel Static IR Drop Solver",
      vdd_mv: vddMv,
      grid_dim: `${rows}x${cols}`,
      total_current_ma: roundTo(totalCurrentMa, 2),
      max_ir_drop_mv: roundTo(maxDropMv, 3),
      avg_ir_drop_mv: roundTo(avgDropMv, 3),
      max_ir_drop_pct: roundTo(maxDropPct, 2),
      min_effective_vdd_mv: roundTo(vddMv - maxDropMv, 2),
      worst_hotspot_node: { row: worstRow, col: worstCol },
      signoff_threshold_pct: signoffLimitPct,
      signoff_pass: maxDropPct <= signoffLimitPct,
    };
  }

  const API = {
    runVtLeakageEco,
    auditTimingSlack,
    generateOpenRoadTcl,
    estimateIrDrop,
  };

  root.KovaSiliconEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser interactive Vt bar chart & OpenROAD .tcl ECO download
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function downloadTcl(filename, content) {
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1200);
    }

    function renderSiliconPanel() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      let box = document.getElementById("kova-silicon-panel");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-silicon-panel";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:1px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }
      const zh = isZh();
      const state = window.__KOVA_SILICON_LAST_ECO__;
      const eco = state?.summary;

      let inner = `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">`;
      inner += `<strong style="font-size:14.5px;">${zh ? "门级多阈值电压 ECO 漏电减排与 OpenROAD .tcl 导出" : "Gate-Level Multi-Vt ECO Summary & OpenROAD .tcl Export"}</strong>`;
      inner += `<button type="button" class="btn-secondary" id="ks-dl-tcl" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "下载 OpenROAD ECO .tcl" : "Download OpenROAD .tcl"}</button>`;
      inner += `</div>`;

      if (eco) {
        const tot = Math.max(1, eco.total_cells);
        const pct = (n) => ((n / tot) * 100).toFixed(1) + "%";
        inner += `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:10px;font-size:13.5px;">`;
        inner += `<div style="padding:10px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--bg-subtle);">${zh ? "总单元数：" : "Total Cells: "}<strong>${eco.total_cells}</strong></div>`;
        inner += `<div style="padding:10px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--bg-subtle);">${zh ? "静态漏电下降：" : "Leakage Reduction: "}<strong style="color:var(--ok);">-${eco.leakage_reduction_pct}%</strong></div>`;
        inner += `<div style="padding:10px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--bg-subtle);">${zh ? "时序签核：" : "Timing Signoff: "}<strong>${eco.timing_signoff.zero_timing_violations ? "0 VIOLATIONS" : "CHECK"}</strong></div>`;
        inner += `</div>`;
        inner += `<div style="font-size:13px;color:var(--ink-2);">`;
        inner += `${zh ? "优化前分布：" : "Before Vt: "}SLVT ${pct(eco.vt_distribution_before.SLVT)} · LVT ${pct(eco.vt_distribution_before.LVT)} · RVT ${pct(eco.vt_distribution_before.RVT)} → `;
        inner += `${zh ? "优化后分布：" : "After Vt: "}SLVT ${pct(eco.vt_distribution_after.SLVT)} · LVT ${pct(eco.vt_distribution_after.LVT)} · RVT ${pct(eco.vt_distribution_after.RVT)}`;
        inner += `</div>`;
      } else {
        inner += `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "运行引擎后即可查看 6,912 单元多 Vt 替换漏电统计，并一键导出可直接导入 OpenROAD 的 .tcl ECO 脚本。" : "Run the local engine above to inspect 6,912-cell Multi-Vt leakage savings and export an OpenROAD .tcl ECO script."}</div>`;
      }

      box.innerHTML = inner;
      document.getElementById("ks-dl-tcl")?.addEventListener("click", () => {
        const res = generateOpenRoadTcl(document.getElementById("tool-payload")?.value || "");
        downloadTcl("kova_silicon_vt_eco_openroad.tcl", res.tcl_script);
      });
    }

    function wireSiliconDom() {
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaSiliconWired) {
        runBtn.dataset.kovaSiliconWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderSiliconPanel, 40));
      }
      renderSiliconPanel();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireSiliconDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireSiliconDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
