/**
 * Kova CAN — Deterministic Offline Automotive CAN DBC Bit-Decoder & Spreadsheet Formula DAG Cycle Auditor
 * Supports Intel (little-endian @1) & Motorola (big-endian sawtooth @0), signed/unsigned, .asc / candump / hex
 * Zero external dependencies · 0 outbound bytes · Browser + Node universal
 */
(function (root) {
  "use strict";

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

  const DEFAULT_DBC = [
    'BO_ 496 BMS_Pack_Status: 8 BMS',
    ' SG_ Pack_Voltage : 0|16@1+ (0.1,0) [0|900] "V" VCU',
    ' SG_ Pack_Current : 16|16@1- (0.1,0) [-600|600] "A" VCU',
    ' SG_ Max_Cell_Temp : 39|8@0- (1,-40) [-40|150] "C" VCU',
    ' SG_ Pack_SOC : 48|8@1+ (0.5,0) [0|100] "%" VCU',
    'BO_ 512 Inverter_Telemetry: 8 INV',
    ' SG_ Motor_RPM : 0|16@1- (1,0) [-18000|18000] "rpm" VCU',
    ' SG_ Motor_Torque : 23|16@0- (0.1,0) [-500|500] "Nm" VCU',
  ].join("\n");

  const DEFAULT_LOG = [
    "0.0100 1 1F0 Rx d 8 90 19 F6 FF 55 00 A0 00",
    "0.0200 1 200 Rx d 8 88 13 04 B0 00 00 00 00",
    "0.0300 1 1F0 Rx d 8 86 19 20 03 58 00 9E 00",
    "0.0400 1 200 Rx d 8 10 27 FD A8 00 00 00 00",
  ].join("\n");

  function parseDbc(dbcText) {
    const messages = new Map();
    const lines = String(dbcText || "").split(/\r?\n/);
    let current = null;
    const boRe = /^\s*BO_\s+(\d+)\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(\d+)\s+(\S+)/;
    const sgRe = /^\s*SG_\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:[mM]\d*\s*)?:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*,\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\)\s*\[\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\|\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\]\s*"([^"]*)"/;

    for (const ln of lines) {
      const bm = ln.match(boRe);
      if (bm) {
        const rawId = Number(bm[1]);
        const isExtended = rawId > 0x7ff;
        const canId = rawId & 0x1fffffff;
        current = {
          can_id: canId,
          can_id_hex: "0x" + canId.toString(16).toUpperCase(),
          extended: isExtended,
          name: bm[2],
          dlc: Number(bm[3]),
          sender: bm[4],
          signals: [],
        };
        messages.set(canId, current);
        continue;
      }
      const sm = ln.match(sgRe);
      if (sm && current) {
        current.signals.push({
          name: sm[1],
          start_bit: Number(sm[2]),
          length: Number(sm[3]),
          byte_order: sm[4] === "1" ? "intel" : "motorola",
          signed: sm[5] === "-",
          factor: Number(sm[6]),
          offset: Number(sm[7]),
          min: Number(sm[8]),
          max: Number(sm[9]),
          unit: sm[10] || "",
        });
      }
    }
    return messages;
  }

  /**
   * Exact CAN signal bit extraction:
   * - Intel (@1): start_bit is LSB, advances bitPos += 1 across bytes (LSB first).
   * - Motorola (@0): start_bit is MSB in Vector DBC sawtooth numbering;
   *   steps down inside byte (bitInByte--) and wraps to next byte bit 7 (byteIdx++, bitInByte = 7).
   */
  function extractSignalRaw(bytes, sig) {
    let raw = 0n;
    const len = sig.length;
    if (sig.byte_order === "intel") {
      for (let i = 0; i < len; i++) {
        const bitIdx = sig.start_bit + i;
        const byteIdx = Math.floor(bitIdx / 8);
        const bitInByte = bitIdx % 8;
        const bit = byteIdx < bytes.length ? BigInt((bytes[byteIdx] >> bitInByte) & 1) : 0n;
        raw |= bit << BigInt(i);
      }
    } else {
      let byteIdx = Math.floor(sig.start_bit / 8);
      let bitInByte = sig.start_bit % 8;
      for (let i = 0; i < len; i++) {
        const bit = byteIdx < bytes.length ? BigInt((bytes[byteIdx] >> bitInByte) & 1) : 0n;
        raw = (raw << 1n) | bit;
        if (bitInByte === 0) {
          byteIdx += 1;
          bitInByte = 7;
        } else {
          bitInByte -= 1;
        }
      }
    }

    if (sig.signed && len > 0) {
      const signBit = 1n << BigInt(len - 1);
      if ((raw & signBit) !== 0n) {
        raw -= 1n << BigInt(len);
      }
    }
    return Number(raw);
  }

  function parseCanLogLines(logText) {
    const frames = [];
    const lines = String(logText || "").split(/\r?\n/);
    let seq = 0;
    for (const rawLine of lines) {
      const ln = rawLine.trim();
      if (!ln || ln.startsWith("//") || ln.startsWith("#") || ln.startsWith("date") || ln.startsWith("base")) continue;

      // Format 1: Vector .asc -> "<ts> <ch> <hexID> [Rx|Tx] d <dlc> <b0> <b1> ..."
      let m = ln.match(/^(\d+(?:\.\d+)?)\s+\d+\s+([0-9A-Fa-f]+)x?\s+(?:Rx|Tx)\s+d\s+(\d+)\s+([0-9A-Fa-f\s]+)$/i);
      if (m) {
        const bytes = m[4].trim().split(/\s+/).slice(0, Number(m[3])).map((h) => parseInt(h, 16));
        frames.push({ timestamp_s: Number(m[1]), can_id: parseInt(m[2], 16), dlc: bytes.length, bytes });
        seq++;
        continue;
      }

      // Format 2: Linux candump -> "(1700.01) can0 1F0#9019F6FF..." or "can0 1F0#9019..."
      m = ln.match(/^(?:\((\d+(?:\.\d+)?)\)\s+)?\S+\s+([0-9A-Fa-f]+)#([0-9A-Fa-f]*)$/);
      if (m) {
        const hex = m[3];
        const bytes = [];
        for (let i = 0; i + 1 < hex.length; i += 2) bytes.push(parseInt(hex.slice(i, i + 2), 16));
        frames.push({ timestamp_s: m[1] ? Number(m[1]) : roundTo(seq * 0.01, 4), can_id: parseInt(m[2], 16), dlc: bytes.length, bytes });
        seq++;
        continue;
      }

      // Format 3: Simple "0x1F0: 90 19 F6 FF 55 00 A0 00"
      m = ln.match(/^(?:0x)?([0-9A-Fa-f]+)\s*[:=]\s*([0-9A-Fa-f\s]+)$/);
      if (m) {
        const rawHex = m[2].trim();
        const bytes = rawHex.includes(" ")
          ? rawHex.split(/\s+/).map((h) => parseInt(h, 16))
          : (rawHex.match(/.{1,2}/g) || []).map((h) => parseInt(h, 16));
        frames.push({ timestamp_s: roundTo(seq * 0.01, 4), can_id: parseInt(m[1], 16), dlc: bytes.length, bytes });
        seq++;
      }
    }
    return frames;
  }

  function decodeCanFrames(payload) {
    const parsed = safeJsonParse(payload);
    let dbcText = DEFAULT_DBC;
    let logText = DEFAULT_LOG;

    if (parsed && typeof parsed === "object") {
      if (typeof parsed.dbc === "string" && parsed.dbc.trim()) dbcText = parsed.dbc;
      if (typeof parsed.log === "string" && parsed.log.trim()) logText = parsed.log;
      if (typeof parsed.frames === "string" && parsed.frames.trim()) logText = parsed.frames;
    } else if (typeof payload === "string" && payload.trim()) {
      const txt = payload.trim();
      if (txt.includes("BO_") && txt.includes("SG_")) {
        const parts = txt.split(/\n---+\n/);
        dbcText = parts[0];
        if (parts[1]) logText = parts[1];
      } else {
        logText = txt;
      }
    }

    const dbcMap = parseDbc(dbcText);
    const frames = parseCanLogLines(logText);
    const decodedFrames = [];
    let unknownFrames = 0;
    let rangeViolations = 0;

    for (const fr of frames) {
      const msg = dbcMap.get(fr.can_id);
      if (!msg) {
        unknownFrames++;
        continue;
      }
      const signals = {};
      for (const sig of msg.signals) {
        const raw = extractSignalRaw(fr.bytes, sig);
        const phys = roundTo(raw * sig.factor + sig.offset, 4);
        const hasBounds = sig.min !== 0 || sig.max !== 0;
        const outOfRange = hasBounds && (phys < sig.min || phys > sig.max);
        if (outOfRange) rangeViolations++;
        signals[sig.name] = {
          raw,
          value: phys,
          unit: sig.unit,
          byte_order: sig.byte_order,
          out_of_range: outOfRange,
        };
      }
      decodedFrames.push({
        timestamp_s: fr.timestamp_s,
        can_id_hex: msg.can_id_hex,
        message: msg.name,
        dlc: fr.dlc,
        signals,
      });
    }

    const out = {
      parser: "ISO 11898 / Vector DBC Intel(@1)+Motorola(@0) Bit-Exact Decoder",
      dbc_messages_loaded: dbcMap.size,
      total_frames_parsed: frames.length,
      decoded_frames_count: decodedFrames.length,
      unknown_id_frames: unknownFrames,
      range_violations: rangeViolations,
      decoded_frames: decodedFrames,
    };
    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_DECODE__ = out;
    return out;
  }

  function diffCanLogs(payload) {
    const cfg = safeJsonParse(payload) || {};
    const dbc = cfg.dbc || DEFAULT_DBC;
    const baseLog = cfg.baseline_log || DEFAULT_LOG;
    const candLog =
      cfg.candidate_log ||
      [
        "0.0100 1 1F0 Rx d 8 90 19 F6 FF 5F 00 96 00",
        "0.0200 1 200 Rx d 8 20 1C 05 14 00 00 00 00",
        "0.0300 1 1F0 Rx d 8 86 19 88 04 62 00 94 00",
      ].join("\n");

    const baseRes = decodeCanFrames({ dbc, log: baseLog });
    const candRes = decodeCanFrames({ dbc, log: candLog });

    const summarize = (frames) => {
      const stats = new Map();
      for (const fr of frames) {
        for (const [sName, sObj] of Object.entries(fr.signals)) {
          const key = `${fr.message}.${sName}`;
          if (!stats.has(key)) stats.set(key, { sum: 0, count: 0, min: Infinity, max: -Infinity, unit: sObj.unit });
          const st = stats.get(key);
          st.sum += sObj.value;
          st.count += 1;
          if (sObj.value < st.min) st.min = sObj.value;
          if (sObj.value > st.max) st.max = sObj.value;
        }
      }
      return stats;
    };

    const sBase = summarize(baseRes.decoded_frames);
    const sCand = summarize(candRes.decoded_frames);
    const allKeys = Array.from(new Set([...sBase.keys(), ...sCand.keys()])).sort();
    const drifts = [];
    for (const k of allKeys) {
      const a = sBase.get(k);
      const b = sCand.get(k);
      const baseMean = a ? a.sum / a.count : null;
      const candMean = b ? b.sum / b.count : null;
      const deltaMean = baseMean !== null && candMean !== null ? roundTo(candMean - baseMean, 4) : null;
      drifts.push({
        signal: k,
        unit: (b || a)?.unit || "",
        baseline_mean: baseMean !== null ? roundTo(baseMean, 4) : null,
        candidate_mean: candMean !== null ? roundTo(candMean, 4) : null,
        delta_mean: deltaMean,
        changed: deltaMean !== null ? Math.abs(deltaMean) > 1e-6 : true,
      });
    }

    return {
      mode: "Deterministic CAN Log Physical Signal Regression Diff",
      baseline_frames: baseRes.decoded_frames_count,
      candidate_frames: candRes.decoded_frames_count,
      signals_compared: drifts.length,
      changed_signals_count: drifts.filter((d) => d.changed).length,
      signal_diffs: drifts,
    };
  }

  function colToIndex(colStr) {
    let idx = 0;
    const s = colStr.toUpperCase();
    for (let i = 0; i < s.length; i++) idx = idx * 26 + (s.charCodeAt(i) - 64);
    return idx;
  }

  function indexToCol(idx) {
    let n = idx;
    let out = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function expandRange(sheetPrefix, c1, r1, c2, r2) {
    const colStart = Math.min(colToIndex(c1), colToIndex(c2));
    const colEnd = Math.max(colToIndex(c1), colToIndex(c2));
    const rowStart = Math.min(r1, r2);
    const rowEnd = Math.max(r1, r2);
    const refs = [];
    const maxCells = 256;
    for (let c = colStart; c <= colEnd && refs.length < maxCells; c++) {
      for (let r = rowStart; r <= rowEnd && refs.length < maxCells; r++) {
        refs.push(`${sheetPrefix}${indexToCol(c)}${r}`);
      }
    }
    return refs;
  }

  function parseFormulaRefs(formula) {
    const s = String(formula || "");
    if (!s.trim().startsWith("=")) return { refs: [], volatileFns: [] };
    const refs = new Set();
    const volatileFns = [];
    for (const vf of ["INDIRECT", "OFFSET", "NOW", "TODAY", "RAND", "RANDBETWEEN"]) {
      if (new RegExp(`\\b${vf}\\s*\\(`, "i").test(s)) volatileFns.push(vf);
    }

    // Ranges like Sheet1!A1:B3 or $A$1:$A$4
    const rangeRe = /(?:([A-Za-z0-9_]+)!)?\$?([A-Za-z]{1,3})\$?(\d+)\s*:\s*\$?([A-Za-z]{1,3})\$?(\d+)/g;
    let m;
    const stripped = s.replace(rangeRe, (_, sh, c1, r1, c2, r2) => {
      const pfx = sh ? `${sh}!` : "";
      for (const cell of expandRange(pfx, c1, Number(r1), c2, Number(r2))) refs.add(cell);
      return " ";
    });

    // Single cell refs like Sheet2!$C$4 or B12
    const singleRe = /(?:([A-Za-z0-9_]+)!)?\$?([A-Za-z]{1,3})\$?(\d+)\b(?!\s*\()/g;
    while ((m = singleRe.exec(stripped)) !== null) {
      const pfx = m[1] ? `${m[1]}!` : "";
      refs.add(`${pfx}${m[2].toUpperCase()}${m[3]}`);
    }
    return { refs: Array.from(refs), volatileFns };
  }

  function auditFormulaDag(payload) {
    const parsed = safeJsonParse(payload);
    let cells = null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      cells = parsed.cells && typeof parsed.cells === "object" ? parsed.cells : parsed;
    }
    if (!cells || Object.keys(cells).length === 0) {
      cells = {
        A1: "480",
        A2: "12.5",
        B1: "=A1*A2",
        B2: "=B1+C1",
        C1: "=D1*0.95",
        D1: "=B2/2",
        E1: "=SUM(A1:A2)+INDIRECT(\"B1\")",
      };
    }

    const adj = new Map();
    const volatileAlerts = [];
    const danglingRefs = [];
    const definedKeys = new Set(Object.keys(cells));

    for (const [cellId, expr] of Object.entries(cells)) {
      const { refs, volatileFns } = parseFormulaRefs(expr);
      adj.set(cellId, refs);
      if (volatileFns.length > 0) {
        volatileAlerts.push({ cell: cellId, functions: volatileFns });
      }
      for (const r of refs) {
        if (!definedKeys.has(r)) danglingRefs.push({ from: cellId, missing_target: r });
      }
    }

    // Standard 3-color DFS cycle detection + cycle path extraction
    const state = new Map(); // 0=unvisited, 1=visiting, 2=done
    const stack = [];
    const cycles = [];
    const cycleSet = new Set();

    function dfs(u) {
      state.set(u, 1);
      stack.push(u);
      for (const v of adj.get(u) || []) {
        const st = state.get(v) || 0;
        if (st === 1) {
          const idx = stack.indexOf(v);
          const cyc = [...stack.slice(idx), v];
          const sig = [...cyc.slice(0, -1)].sort().join("->");
          if (!cycleSet.has(sig)) {
            cycleSet.add(sig);
            cycles.push(cyc);
          }
        } else if (st === 0 && adj.has(v)) {
          dfs(v);
        }
      }
      stack.pop();
      state.set(u, 2);
    }

    for (const k of adj.keys()) {
      if (!state.get(k)) dfs(k);
    }

    // Acyclic longest-depth estimate on non-cyclic nodes
    const cycNodes = new Set(cycles.flat());
    const memoDepth = new Map();
    function nodeDepth(u) {
      if (cycNodes.has(u) || !adj.has(u)) return 0;
      if (memoDepth.has(u)) return memoDepth.get(u);
      let d = 0;
      for (const v of adj.get(u) || []) {
        if (!cycNodes.has(v) && adj.has(v)) d = Math.max(d, 1 + nodeDepth(v));
      }
      memoDepth.set(u, d);
      return d;
    }
    let maxDepth = 0;
    for (const k of adj.keys()) maxDepth = Math.max(maxDepth, nodeDepth(k));

    const out = {
      auditor: "Deterministic Spreadsheet Formula Dependency Graph (DFS Cycle & Volatility Auditor)",
      total_cells: definedKeys.size,
      formula_edges: Array.from(adj.values()).reduce((s, a) => s + a.length, 0),
      is_acyclic_dag: cycles.length === 0,
      cycles_detected_count: cycles.length,
      cycles: cycles.map((c) => c.join(" -> ")),
      max_acyclic_depth: maxDepth,
      volatile_formula_alerts: volatileAlerts,
      dangling_references_count: danglingRefs.length,
      dangling_references: danglingRefs.slice(0, 12),
    };
    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_DAG__ = out;
    return out;
  }

  function exportSignalsCsv(payload) {
    const decoded = decodeCanFrames(payload);
    const sigCols = [];
    const seen = new Set();
    for (const fr of decoded.decoded_frames) {
      for (const [sName, sObj] of Object.entries(fr.signals)) {
        const colKey = `${fr.message}.${sName}`;
        if (!seen.has(colKey)) {
          seen.add(colKey);
          sigCols.push({ key: colKey, header: sObj.unit ? `${colKey}(${sObj.unit})` : colKey, msg: fr.message, name: sName });
        }
      }
    }

    const headerLine = ["timestamp_s", "can_id_hex", "message", ...sigCols.map((c) => c.header)].join(",");
    const rows = decoded.decoded_frames.map((fr) => {
      const vals = sigCols.map((c) => (fr.message === c.msg && fr.signals[c.name] !== undefined ? fr.signals[c.name].value : ""));
      return [fr.timestamp_s, fr.can_id_hex, fr.message, ...vals].join(",");
    });
    const csv = [headerLine, ...rows].join("\n") + "\n";

    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_CSV__ = csv;
    return {
      format: "RFC-4180 Wide-Table Physical CAN Signal CSV",
      rows_exported: rows.length,
      signal_columns: sigCols.length,
      csv_bytes: csv.length,
      csv_preview: csv,
    };
  }

  const API = {
    DEFAULT_DBC,
    DEFAULT_LOG,
    decodeCanFrames,
    diffCanLogs,
    auditFormulaDag,
    exportSignalsCsv,
  };

  root.KovaCanEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser interactive signal table + CSV export
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function downloadCsv(name, text) {
      const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1200);
    }

    function renderCanPanel() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      let box = document.getElementById("kova-can-panel");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-can-panel";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:1px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }
      const zh = isZh();
      const dec = window.__KOVA_CAN_LAST_DECODE__;
      const dag = window.__KOVA_CAN_LAST_DAG__;

      let html = `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">`;
      html += `<strong style="font-size:14.5px;">${zh ? "CAN 物理量解码与 DAG 审计即时导出" : "Decoded CAN Physical Signals & DAG Export"}</strong>`;
      html += `<button type="button" class="btn-secondary" id="kc-dl-csv" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "导出物理量宽表 CSV" : "Download Decoded CSV"}</button>`;
      html += `</div>`;

      if (dag && document.documentElement.dataset.route === "excel-dag-audit") {
        html += `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "DAG 状态：" : "DAG Status: "}<strong>${dag.is_acyclic_dag ? "ACYCLIC PASS" : "CYCLE DETECTED (" + dag.cycles_detected_count + ")"}</strong> · ${zh ? "环路路径：" : "Cycles: "}<code>${dag.cycles.join(" | ") || "None"}</code></div>`;
      } else if (dec && dec.decoded_frames.length > 0) {
        html += `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr><th style="text-align:left;padding:6px;border-bottom:1px solid var(--line);">t(s)</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--line);">ID</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--line);">Message</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--line);">${zh ? "物理量解码结果" : "Decoded Signals"}</th></tr></thead><tbody>`;
        for (const fr of dec.decoded_frames.slice(0, 8)) {
          const sigStr = Object.entries(fr.signals).map(([k, v]) => `${k}=${v.value}${v.unit}`).join(" · ");
          html += `<tr><td style="padding:6px;border-bottom:1px solid var(--line);">${fr.timestamp_s}</td><td style="padding:6px;border-bottom:1px solid var(--line);">${fr.can_id_hex}</td><td style="padding:6px;border-bottom:1px solid var(--line);">${fr.message}</td><td style="padding:6px;border-bottom:1px solid var(--line);">${sigStr}</td></tr>`;
        }
        html += `</tbody></table></div>`;
      } else {
        html += `<div style="font-size:13.5px;color:var(--ink-2);">${zh ? "运行引擎即可在此查看解码物理量表格并一键导出标准 CSV。" : "Run the local engine above to inspect decoded physical signals and export RFC-4180 CSV."}</div>`;
      }

      box.innerHTML = html;
      document.getElementById("kc-dl-csv")?.addEventListener("click", () => {
        const res = exportSignalsCsv(document.getElementById("tool-payload")?.value || "");
        downloadCsv("kova_can_decoded_signals.csv", res.csv_preview);
      });
    }

    function wireCanDom() {
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaCanWired) {
        runBtn.dataset.kovaCanWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderCanPanel, 40));
      }
      renderCanPanel();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireCanDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireCanDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
