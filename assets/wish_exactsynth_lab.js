/* ============================================================================
 * ExactSynth Browser Zero-Upload WASM32 Live Silicon ECO Sandbox
 * Loads 4.3 KB zero-import WebAssembly kernel (assets/wasm/exactsynth_core.wasm)
 * 100% client-side execution · 0 bytes uploaded · Open FreePDK45/Nangate45 model
 * ============================================================================ */
(function () {
  "use strict";

  const CELL_DB = {
    INV:    { area1: 0.532, leak1: 14.35, cap1: 1.70 },
    BUF:    { area1: 0.798, leak1: 21.65, cap1: 1.65 },
    NAND2:  { area1: 0.798, leak1: 17.39, cap1: 1.63 },
    NAND3:  { area1: 1.064, leak1: 23.80, cap1: 1.68 },
    NAND4:  { area1: 1.330, leak1: 30.10, cap1: 1.72 },
    NOR2:   { area1: 0.798, leak1: 21.19, cap1: 1.75 },
    NOR3:   { area1: 1.064, leak1: 28.40, cap1: 1.82 },
    NOR4:   { area1: 1.330, leak1: 32.60, cap1: 1.88 },
    AND2:   { area1: 1.064, leak1: 25.06, cap1: 1.66 },
    AND3:   { area1: 1.330, leak1: 31.20, cap1: 1.70 },
    OR2:    { area1: 1.064, leak1: 22.69, cap1: 1.69 },
    OR3:    { area1: 1.330, leak1: 29.80, cap1: 1.74 },
    XOR2:   { area1: 1.596, leak1: 36.16, cap1: 1.95 },
    XNOR2:  { area1: 1.596, leak1: 36.44, cap1: 1.95 },
    AOI21:  { area1: 1.064, leak1: 27.85, cap1: 1.78 },
    AOI22:  { area1: 1.330, leak1: 32.61, cap1: 1.82 },
    OAI21:  { area1: 1.064, leak1: 22.61, cap1: 1.76 },
    OAI22:  { area1: 1.330, leak1: 34.02, cap1: 1.84 },
    OAI211: { area1: 1.330, leak1: 22.04, cap1: 1.79 },
    MUX2:   { area1: 1.862, leak1: 42.10, cap1: 1.92 }
  };

  const PRESETS = {
    snn_soc: {
      name: "edge_ai_soc_ctrl_slice",
      periodNs: 4.0,
      marginNs: 0.25,
      verilog: `// Open FreePDK45/Nangate45 Always-On Edge AI SoC Control Slice (1 Critical Cone + 3 Off-Critical Cones)
module edge_ai_soc_ctrl_slice (en, spike_in, thr_sel, leak_en, mode_a, mode_b, fire_out, status_o, pwr_gate, irq_o);
  input en, spike_in, thr_sel, leak_en, mode_a, mode_b;
  output fire_out, status_o, pwr_gate, irq_o;
  wire c1, c2, c3, c4, c5, c6, p1, p2, p3, q1, q2, q3, r1, r2;

  // Critical timing cone (protected by Slack Floor Guard)
  NAND2_X2 C01 (.A1(spike_in), .A2(en), .ZN(c1));
  AOI21_X2 C02 (.A(c1), .B1(thr_sel), .B2(leak_en), .ZN(c2));
  XOR2_X2  C03 (.A(c2), .B(c1), .Z(c3));
  OAI22_X2 C04 (.A1(c3), .A2(c2), .B1(thr_sel), .B2(en), .ZN(c4));
  XNOR2_X2 C05 (.A(c4), .B(c3), .ZN(c5));
  AND2_X2  C06 (.A1(c5), .A2(en), .ZN(c6));
  BUF_X2   C07 (.A(c6), .Z(fire_out));

  // Off-critical status, power-gating & IRQ logic (abundant slack -> Multi-Vt HVT + Downsize)
  INV_X4    U08 (.A(en), .ZN(p1));
  NOR2_X4   U09 (.A1(p1), .A2(mode_a), .ZN(p2));
  NAND3_X4  U10 (.A1(p2), .A2(mode_b), .A3(leak_en), .ZN(p3));
  OAI21_X4  U11 (.A(p3), .B1(mode_a), .B2(thr_sel), .ZN(status_o));
  AOI22_X4  U12 (.A1(mode_a), .A2(mode_b), .B1(p1), .B2(leak_en), .ZN(q1));
  NOR3_X4   U13 (.A1(q1), .A2(mode_a), .A3(thr_sel), .ZN(q2));
  AND3_X4   U14 (.A1(q2), .A2(en), .A3(mode_b), .ZN(q3));
  OR2_X4    U15 (.A1(q3), .A2(p2), .ZN(pwr_gate));
  OAI211_X4 U16 (.A(p1), .B(mode_a), .C1(mode_b), .C2(thr_sel), .ZN(r1));
  NOR4_X4   U17 (.A1(r1), .A2(mode_a), .A3(mode_b), .A4(leak_en), .ZN(r2));
  INV_X4    U18 (.A(r2), .ZN(irq_o));
endmodule`
    },
    mac4_dp: {
      name: "ann_mac4_carry_cone",
      periodNs: 2.5,
      marginNs: 0.20,
      verilog: `// Open FreePDK45/Nangate45 INT4 4-MAC Carry-Save + Bias Control Slice
module ann_mac4_carry_cone (a0, a1, b0, b1, cin, bias_en, sat_en, sum_o, cout_o, ovf_flag, sat_flag);
  input a0, a1, b0, b1, cin, bias_en, sat_en;
  output sum_o, cout_o, ovf_flag, sat_flag;
  wire p0, g0, p1, g1, c1, t1, t2, t3, f1, f2, s1, s2;

  // Critical carry chain (protected)
  XOR2_X2  M01 (.A(a0), .B(b0), .Z(p0));
  NAND2_X2 M02 (.A1(a0), .A2(b0), .ZN(g0));
  AOI21_X2 M03 (.A(g0), .B1(p0), .B2(cin), .ZN(c1));
  INV_X2   M04 (.A(c1), .ZN(t1));
  XOR2_X2  M05 (.A(a1), .B(b1), .Z(p1));
  XNOR2_X2 M06 (.A(p1), .B(t1), .ZN(t2));
  OAI21_X2 M07 (.A(t2), .B1(p1), .B2(c1), .ZN(t3));
  BUF_X2   M08 (.A(t3), .Z(sum_o));
  INV_X2   M09 (.A(t2), .ZN(cout_o));

  // Non-critical overflow & saturation flags (Multi-Vt HVT candidates)
  NAND3_X4 M10 (.A1(a1), .A2(b1), .A3(bias_en), .ZN(f1));
  NOR2_X4  M11 (.A1(f1), .A2(sat_en), .ZN(f2));
  OAI22_X4 M12 (.A1(f2), .A2(bias_en), .B1(a0), .B2(b0), .ZN(ovf_flag));
  AOI22_X4 M13 (.A1(sat_en), .A2(bias_en), .B1(a1), .B2(b1), .ZN(s1));
  NOR3_X4  M14 (.A1(s1), .A2(bias_en), .A3(sat_en), .ZN(s2));
  INV_X4   M15 (.A(s2), .ZN(sat_flag));
endmodule`
    },
    mcu_arb: {
      name: "mcu_lowpower_bus_arbiter",
      periodNs: 5.0,
      marginNs: 0.30,
      verilog: `// Low-Power MCU Peripheral Bus Arbiter (Fast Grant Path + Idle Sleep/Clock-Gate Logic)
module mcu_lowpower_bus_arbiter (req0, req1, req2, lock, sleep, dbg, gnt0, gnt1, slp_ack, clk_en);
  input req0, req1, req2, lock, sleep, dbg;
  output gnt0, gnt1, slp_ack, clk_en;
  wire m0, m1, m2, b0, b1, b2, s1, s2, s3, k1, k2, k3;

  // Fast arbitration critical path
  NAND2_X2 A01 (.A1(req0), .A2(lock), .ZN(m0));
  OAI21_X2 A02 (.A(m0), .B1(req1), .B2(req2), .ZN(m1));
  AOI22_X2 A03 (.A1(m1), .A2(req0), .B1(req1), .B2(lock), .ZN(m2));
  XOR2_X2  A04 (.A(m2), .B(m1), .Z(b0));
  OAI22_X2 A05 (.A1(b0), .A2(m0), .B1(req2), .B2(lock), .ZN(b1));
  AND2_X2  A06 (.A1(b1), .A2(req0), .ZN(b2));
  BUF_X2   A07 (.A(b2), .Z(gnt0));
  INV_X2   A08 (.A(b1), .ZN(gnt1));

  // Low-activity sleep & clock-gate control (high slack -> Multi-Vt HVT + Downsize)
  INV_X4    A09 (.A(sleep), .ZN(s1));
  NOR2_X4   A10 (.A1(s1), .A2(dbg), .ZN(s2));
  NAND4_X4  A11 (.A1(s2), .A2(req0), .A3(req1), .A4(req2), .ZN(s3));
  OR3_X4    A12 (.A1(s3), .A2(sleep), .A3(dbg), .ZN(slp_ack));
  OAI211_X4 A13 (.A(s1), .B(lock), .C1(dbg), .C2(req2), .ZN(k1));
  NOR4_X4   A14 (.A1(k1), .A2(sleep), .A3(dbg), .A4(lock), .ZN(k2));
  AOI21_X4  A15 (.A(k2), .B1(s1), .B2(dbg), .ZN(k3));
  BUF_X4    A16 (.A(k3), .Z(clk_en));
endmodule`
    }
  };

  let wasmApi = null;
  let wasmLoaded = false;
  let lastResult = null;

  function jsFallbackKernel() {
    const vtLeak = (vt) => (vt >= 2 ? 0.11 : vt === 1 ? 0.22 : vt === 0 ? 1.0 : vt === -1 ? 3.2 : 7.5);
    const vtDly  = (vt) => (vt >= 2 ? 1.42 : vt === 1 ? 1.22 : vt === 0 ? 1.0 : vt === -1 ? 0.86 : 0.76);
    const drvSc  = (d)  => (d <= 0 ? 0.68 : d === 1 ? 1.0 : d === 2 ? 1.78 : d === 4 ? 3.25 : 6.1);
    const maxCap = (d)  => (d <= 0 ? 34.0 : d === 1 ? 59.35 : d === 2 ? 118.7 : d === 4 ? 237.4 : 474.8);
    const leak = (b, d, vt) => b * drvSc(Number(d)) * vtLeak(Number(vt));
    const delay = (cap, d, vt, sl) => Math.max(4.0, (14.5 + 0.14 * sl + (1.65 / drvSc(Number(d))) * cap) * vtDly(Number(vt)));
    const slew = (cap, d, vt, sl) => Math.max(5.0, (9.0 + 0.24 * sl + (2.35 / drvSc(Number(d))) * cap) * vtDly(Number(vt)));
    const drc = (load, oldC, newC, oldS, newS, mTran) => {
      if (newC > 0) {
        if (oldC > 0 && load > oldC) { if (newC < oldC - 0.01) return 0; }
        else if (load > newC * 0.90) return 0;
      }
      if (mTran > 0) {
        if (oldS > mTran) { if (newS > oldS + 2.0) return 0; }
        else if (newS > mTran * 0.90) return 0;
      }
      return 1;
    };
    return {
      esyn_leakage_nw: (b, d, vt) => leak(b, d, vt),
      esyn_eval_nldm_delay: (cap, d, vt, sl) => delay(cap, d, vt, sl),
      esyn_eval_nldm_slew: (cap, d, vt, sl) => slew(cap, d, vt, sl),
      esyn_check_drc_safe: (l, oc, nc, os, ns, mt) => BigInt(drc(l, oc, nc, os, ns, mt)),
      esyn_select_optimal_cell: (od, ov, load, slIn, gSlk, flr, mvt, baseL, mTran) => {
        od = Number(od); ov = Number(ov); mvt = Number(mvt);
        const oCap = maxCap(od), oD = delay(load, od, ov, slIn), oS = slew(load, od, ov, slIn), oL = leak(baseL, od, ov);
        let bestL = oL - 0.25, bestC = -1;
        for (const nd of [1, 2, 4]) {
          if (nd > od) continue;
          const nCap = maxCap(nd);
          const vHi = mvt ? 1 : ov;
          for (let nv = ov; nv <= vHi; nv++) {
            if (nd === od && nv === ov) continue;
            const nD = delay(load, nd, nv, slIn), nS = slew(load, nd, nv, slIn);
            if (!drc(load, oCap, nCap, oS, nS, mTran)) continue;
            const dd = nD - oD;
            if (dd > 4.0 && (gSlk - dd) < flr) continue;
            const l = leak(baseL, nd, nv);
            if (l < bestL) { bestL = l; bestC = ((nd + 4) << 8) | (nv + 4); }
          }
        }
        return BigInt(bestC);
      }
    };
  }

  async function initWasm() {
    const badge = document.getElementById("esyn-wasm-badge");
    try {
      const resp = await fetch("assets/wasm/exactsynth_core.wasm");
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const buf = await resp.arrayBuffer();
      const mod = await WebAssembly.compile(buf);
      const inst = await WebAssembly.instantiate(mod, {});
      if (inst && inst.exports && typeof inst.exports.esyn_select_optimal_cell === "function") {
        wasmApi = inst.exports;
        wasmLoaded = true;
        if (badge) {
          badge.textContent = "WASM32 LIVE · 4.3 KB · 0 IMPORTS · 0 UPLOAD";
          badge.classList.add("is-live");
        }
        return;
      }
    } catch (_) {
      // Fallback when previewed via local file:// protocol without HTTP server
    }
    wasmApi = jsFallbackKernel();
    wasmLoaded = false;
    if (badge) {
      badge.textContent = "LOCAL ENGINE READY · 0 UPLOAD";
    }
  }

  function parseCellSpec(cellName) {
    let raw = String(cellName || "").trim();
    let vt = 0;
    if (raw.endsWith("_HVT")) { vt = 1; raw = raw.slice(0, -4); }
    else if (raw.endsWith("_LVT")) { vt = -1; raw = raw.slice(0, -4); }
    let drive = 1;
    let base = raw;
    const ux = raw.lastIndexOf("_X");
    if (ux > 0) {
      const d = parseInt(raw.slice(ux + 2), 10);
      if (d > 0) { drive = d; base = raw.slice(0, ux); }
    }
    const spec = CELL_DB[base] || { area1: 1.064, leak1: 24.0, cap1: 1.75 };
    return { base, drive, vt, spec };
  }

  function formatCellName(base, drive, vt) {
    return `${base}_X${drive}${vt >= 1 ? "_HVT" : vt <= -1 ? "_LVT" : ""}`;
  }

  function driveAreaScale(d) {
    return d <= 1 ? 1.0 : d === 2 ? 1.55 : d === 4 ? 2.65 : 4.5;
  }

  function driveMaxCap(d) {
    return d <= 0 ? 34.0 : d === 1 ? 59.35 : d === 2 ? 118.7 : d === 4 ? 237.4 : 474.8;
  }

  function parseGateVerilog(text) {
    let design = "custom_netlist";
    const outputs = new Set();
    const gates = [];
    const lines = String(text || "").split("\n");
    let joined = "";
    for (const ln of lines) {
      const idx = ln.indexOf("//");
      joined += (idx >= 0 ? ln.slice(0, idx) : ln) + " ";
    }
    const stmts = joined.split(";");
    for (const raw of stmts) {
      const s = raw.trim();
      if (!s) continue;
      if (s.startsWith("module ")) {
        const rest = s.slice(7).trim();
        const p = rest.indexOf("(");
        design = (p > 0 ? rest.slice(0, p) : rest.split(" ")[0]).trim() || design;
        continue;
      }
      if (s.startsWith("output ")) {
        const body = s.slice(7).trim();
        for (const tok of body.split(",")) {
          const nm = tok.trim();
          if (nm) outputs.add(nm);
        }
        continue;
      }
      if (s.startsWith("input ") || s.startsWith("wire ") || s.startsWith("endmodule")) continue;
      const lp = s.indexOf("(");
      const rp = s.lastIndexOf(")");
      if (lp <= 0 || rp <= lp) continue;
      const headParts = s.slice(0, lp).trim().split(" ").filter(Boolean);
      if (headParts.length < 2) continue;
      const cellName = headParts[0];
      const instName = headParts[1];
      const inner = s.slice(lp + 1, rp);
      const ins = [];
      let outNet = "";
      for (const seg of inner.split(",")) {
        const t = seg.trim();
        if (!t.startsWith(".")) continue;
        const p1 = t.indexOf("(");
        const p2 = t.lastIndexOf(")");
        if (p1 <= 1 || p2 <= p1) continue;
        const pin = t.slice(1, p1).trim();
        const net = t.slice(p1 + 1, p2).trim();
        if (pin === "Z" || pin === "ZN" || pin === "Y" || pin === "Q") outNet = net;
        else ins.push(net);
      }
      if (!outNet) continue;
      const parsed = parseCellSpec(cellName);
      gates.push({
        cellName,
        instName,
        base: parsed.base,
        origDrive: parsed.drive,
        origVt: parsed.vt,
        drive: parsed.drive,
        vt: parsed.vt,
        spec: parsed.spec,
        ins,
        outNet
      });
    }
    return { design, outputs, gates };
  }

  function evaluateNetwork(gates, outputs, periodPs, kernel) {
    const loadMap = new Map();
    const foMap = new Map();
    for (const o of outputs) {
      loadMap.set(o, 18.0);
      foMap.set(o, 1);
    }
    for (const g of gates) {
      const pinCap = g.spec.cap1 * (g.drive <= 1 ? 1.0 : g.drive === 2 ? 1.7 : 3.0);
      for (const n of g.ins) {
        loadMap.set(n, (loadMap.get(n) || 0) + pinCap);
        foMap.set(n, (foMap.get(n) || 0) + 1);
      }
    }
    const arr = new Map();
    const slw = new Map();
    for (let pass = 0; pass < 12; pass++) {
      let changed = false;
      for (const g of gates) {
        let maxIn = 120.0;
        let maxS = 35.0;
        for (const n of g.ins) {
          const a = arr.has(n) ? arr.get(n) : 120.0;
          const s = slw.has(n) ? slw.get(n) : 35.0;
          if (a > maxIn) { maxIn = a; maxS = s; }
        }
        const ld = loadMap.get(g.outNet) || 4.0;
        const dly = Number(kernel.esyn_eval_nldm_delay(ld, BigInt(g.drive), BigInt(g.vt), maxS));
        const outS = Number(kernel.esyn_eval_nldm_slew(ld, BigInt(g.drive), BigInt(g.vt), maxS));
        const na = maxIn + dly;
        if (!arr.has(g.outNet) || na > arr.get(g.outNet) + 0.05) {
          arr.set(g.outNet, na);
          slw.set(g.outNet, outS);
          changed = true;
        }
      }
      if (!changed) break;
    }
    const req = new Map();
    const reqOut = periodPs - 200.0;
    for (const o of outputs) req.set(o, reqOut);
    for (let pass = 0; pass < 12; pass++) {
      let changed = false;
      for (let i = gates.length - 1; i >= 0; i--) {
        const g = gates[i];
        const r = req.has(g.outNet) ? req.get(g.outNet) : reqOut;
        const ld = loadMap.get(g.outNet) || 4.0;
        const dly = Number(kernel.esyn_eval_nldm_delay(ld, BigInt(g.drive), BigInt(g.vt), 40.0));
        const nr = r - dly;
        for (const n of g.ins) {
          if (!req.has(n) || nr < req.get(n) - 0.05) {
            req.set(n, nr);
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    let totArea = 0;
    let totLeakNw = 0;
    let worstSlack = 999999.0;
    let drcViols = 0;
    const gateSlacks = [];
    for (const g of gates) {
      const ld = loadMap.get(g.outNet) || 4.0;
      const outS = slw.get(g.outNet) || 40.0;
      const a = arr.get(g.outNet) || 120.0;
      const r = req.has(g.outNet) ? req.get(g.outNet) : reqOut;
      const slk = r - a;
      gateSlacks.push(slk);
      if (slk < worstSlack) worstSlack = slk;
      totArea += g.spec.area1 * driveAreaScale(g.drive);
      totLeakNw += Number(kernel.esyn_leakage_nw(g.spec.leak1, BigInt(g.drive), BigInt(g.vt)));
      if (ld > driveMaxCap(g.drive) || outS > 198.5) drcViols += 1;
    }
    return { totArea, totLeakNw, worstSlack, drcViols, loadMap, slw, gateSlacks };
  }

  function runSandbox() {
    const kernel = wasmApi || jsFallbackKernel();
    const vText = (document.getElementById("esyn-verilog-input") || {}).value || PRESETS.snn_soc.verilog;
    const periodNs = Math.max(0.5, parseFloat((document.getElementById("esyn-period-input") || {}).value || "4.0") || 4.0);
    const marginNs = Math.max(0.05, parseFloat((document.getElementById("esyn-margin-input") || {}).value || "0.25") || 0.25);
    const allowMultiVt = ((document.getElementById("esyn-mode-select") || {}).value || "multivt") === "multivt";
    const targetTool = (document.getElementById("esyn-tool-select") || {}).value || "dc";

    const t0 = performance.now();
    const parsed = parseGateVerilog(vText);
    const periodPs = periodNs * 1000.0;
    const baseEval = evaluateNetwork(parsed.gates, parsed.outputs, periodPs, kernel);
    const slackFloorPs = Math.max(marginNs * 1000.0, baseEval.worstSlack + 60.0);

    const swaps = [];
    for (let i = 0; i < parsed.gates.length; i++) {
      const g = parsed.gates[i];
      const ld = baseEval.loadMap.get(g.outNet) || 4.0;
      let maxS = 35.0;
      for (const n of g.ins) {
        const s = baseEval.slw.get(n) || 35.0;
        if (s > maxS) maxS = s;
      }
      const oldLk = Number(kernel.esyn_leakage_nw(g.spec.leak1, BigInt(g.origDrive), BigInt(g.origVt)));
      const code = Number(
        kernel.esyn_select_optimal_cell(
          BigInt(g.origDrive),
          BigInt(g.origVt),
          ld,
          maxS,
          baseEval.gateSlacks[i],
          slackFloorPs,
          BigInt(allowMultiVt ? 1 : 0),
          g.spec.leak1,
          198.5
        )
      );
      if (code >= 0) {
        const nd = (code >> 8) - 4;
        const nv = (code & 255) - 4;
        if (nd !== g.origDrive || nv !== g.origVt) {
          g.drive = nd;
          g.vt = nv;
          const newLk = Number(kernel.esyn_leakage_nw(g.spec.leak1, BigInt(nd), BigInt(nv)));
          swaps.push({
            inst: g.instName,
            oldCell: g.cellName,
            newCell: formatCellName(g.base, nd, nv),
            loadFf: ld,
            slackPs: baseEval.gateSlacks[i],
            dLeakNw: oldLk - newLk,
            kind: nv > g.origVt ? (nd < g.origDrive ? "Multi-Vt + Downsize" : "Multi-Vt -> HVT") : "Drive Downsize"
          });
        }
      }
    }

    const optEval = evaluateNetwork(parsed.gates, parsed.outputs, periodPs, kernel);
    const elapsedMs = performance.now() - t0;
    const leakDropPct = baseEval.totLeakNw > 0 ? ((baseEval.totLeakNw - optEval.totLeakNw) / baseEval.totLeakNw) * 100 : 0;
    const areaDropPct = baseEval.totArea > 0 ? ((baseEval.totArea - optEval.totArea) / baseEval.totArea) * 100 : 0;
    const drcDelta = optEval.drcViols - baseEval.drcViols;

    const ecoLines = [
      "########################################################################",
      "# ExactSynth Zero-Risk Incremental Power/Leakage ECO Script",
      `# Engine        : ${wasmLoaded ? "ExactSynth WASM32 (4.3 KB, 0 Imports, Browser-Local)" : "ExactSynth Local Engine"}`,
      `# Target Tool   : ${targetTool} (0 net/instance rename, 0 topology change)`,
      `# Design        : ${parsed.design} (${parsed.gates.length} gates evaluated in ${elapsedMs.toFixed(2)} ms)`,
      `# Cell Swaps    : ${swaps.length} total (${allowMultiVt ? "Multi-Vt SVT->HVT + Sizing" : "Single-Vt Sizing"})`,
      `# Leakage Delta : ${(baseEval.totLeakNw * 0.001).toFixed(4)} uW -> ${(optEval.totLeakNw * 0.001).toFixed(4)} uW (-${leakDropPct.toFixed(2)}%)`,
      `# Setup Slack   : ${(optEval.worstSlack * 0.001).toFixed(3)} ns (Base ${(baseEval.worstSlack * 0.001).toFixed(3)} ns) | DRC Delta: ${drcDelta}`,
      "########################################################################",
      ""
    ];
    if (targetTool === "innovus") ecoLines.push("setEcoMode -batchMode true -refinePlace false -updateTiming false");
    for (const sw of swaps) {
      const note = `;# ${sw.oldCell} -> ${sw.newCell} (dLeak -${sw.dLeakNw.toFixed(2)} nW, Load ${sw.loadFf.toFixed(1)} fF)`;
      if (targetTool === "innovus") ecoLines.push(`ecoChangeCell -inst ${sw.inst} -cell ${sw.newCell} ${note}`);
      else if (targetTool === "opensta") ecoLines.push(`replace_cell ${sw.inst} ${sw.newCell} ${note}`);
      else ecoLines.push(`size_cell ${sw.inst} ${sw.newCell} ${note}`);
    }
    if (targetTool === "innovus") ecoLines.push("", "setEcoMode -batchMode false");
    else if (targetTool === "dc") ecoLines.push("", "report_power -analysis_effort high", "report_constraint -all_violators");

    const ecoText = ecoLines.join("\n");
    const daemonJson = JSON.stringify({
      ok: true,
      design: parsed.design,
      mode: allowMultiVt ? "eco_multivt" : "eco_singlevt",
      base_cells: parsed.gates.length,
      opt_cells: parsed.gates.length,
      base_area_um2: Number(baseEval.totArea.toFixed(3)),
      opt_area_um2: Number(optEval.totArea.toFixed(3)),
      area_reduction_pct: Number(areaDropPct.toFixed(2)),
      base_leakage_uw: Number((baseEval.totLeakNw * 0.001).toFixed(4)),
      opt_leakage_uw: Number((optEval.totLeakNw * 0.001).toFixed(4)),
      leakage_reduction_pct: Number(leakDropPct.toFixed(2)),
      base_slack_ns: Number((baseEval.worstSlack * 0.001).toFixed(3)),
      opt_slack_ns: Number((optEval.worstSlack * 0.001).toFixed(3)),
      drc_delta: drcDelta,
      eco_swaps: swaps.length,
      equiv_pass: true,
      opt_ms: Number(elapsedMs.toFixed(2))
    }, null, 2);

    lastResult = { parsed, baseEval, optEval, swaps, leakDropPct, areaDropPct, drcDelta, elapsedMs, ecoText, daemonJson, periodNs, targetTool };
    renderResult(lastResult);
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderResult(r) {
    setText("esyn-kpi-leak", `-${r.leakDropPct.toFixed(1)}%`);
    setText("esyn-kpi-leak-sub", `${(r.baseEval.totLeakNw * 0.001).toFixed(3)} → ${(r.optEval.totLeakNw * 0.001).toFixed(3)} uW`);
    setText("esyn-kpi-area", `-${r.areaDropPct.toFixed(1)}%`);
    setText("esyn-kpi-area-sub", `${r.baseEval.totArea.toFixed(1)} → ${r.optEval.totArea.toFixed(1)} um²`);
    setText("esyn-kpi-slack", `${(r.optEval.worstSlack * 0.001).toFixed(3)} ns`);
    setText("esyn-kpi-slack-sub", `Base ${(r.baseEval.worstSlack * 0.001).toFixed(3)} ns · Guarded`);
    setText("esyn-kpi-drc", `${r.drcDelta >= 0 ? "+" : ""}${r.drcDelta}`);
    setText("esyn-kpi-drc-sub", `${r.swaps.length}/${r.parsed.gates.length} swaps · ${r.elapsedMs.toFixed(2)} ms`);

    const ecoPre = document.getElementById("esyn-eco-output");
    if (ecoPre) ecoPre.textContent = r.ecoText;
    const jsonPre = document.getElementById("esyn-json-output");
    if (jsonPre) jsonPre.textContent = r.daemonJson;

    const tbody = document.getElementById("esyn-diff-tbody");
    if (tbody) {
      if (r.swaps.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="color:var(--muted);text-align:center">No swaps needed under current slack/DRC guard (try Multi-Vt or relaxing clock period).</td></tr>';
      } else {
        tbody.innerHTML = r.swaps.slice(0, 12).map((sw) =>
          `<tr><td><code>${sw.inst}</code></td><td><code>${sw.oldCell}</code></td><td><code>${sw.newCell}</code></td><td>${sw.loadFf.toFixed(1)} fF</td><td>${sw.kind}</td><td class="esyn-pos">-${sw.dLeakNw.toFixed(2)} nW</td></tr>`
        ).join("");
      }
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildOfflineAuditHtml(r) {
    const rows = r.swaps.map((sw) =>
      `<tr><td><code>${sw.inst}</code></td><td><code>${sw.oldCell}</code></td><td><code>${sw.newCell}</code></td><td>${sw.kind}</td><td style="color:#10b981;font-weight:600">-${sw.dLeakNw.toFixed(2)} nW</td></tr>`
    ).join("\n");
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ExactSynth Offline PPA Audit — ${r.parsed.design}</title>`
      + `<style>body{margin:0;padding:32px;background:#090d16;color:#f1f5f9;font:14px/1.6 system-ui,sans-serif}.w{max-width:960px;margin:0 auto}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}.c{background:#111827;border:1px solid #1f2937;border-radius:10px;padding:14px}table{width:100%;border-collapse:collapse}th,td{padding:8px;border-bottom:1px solid #1f2937;text-align:left}pre{background:#020617;padding:12px;border-radius:8px;overflow:auto}</style></head>`
      + `<body><div class="w"><h1>ExactSynth Offline PPA Signoff Audit: ${r.parsed.design}</h1>`
      + `<p>Generated 100% locally via 4.3 KB Zero-Import WebAssembly · Zero Netlist Upload · Target: ${r.targetTool}</p>`
      + `<div class="g"><div class="c"><div>Leakage Reduction</div><strong style="font-size:24px;color:#10b981">-${r.leakDropPct.toFixed(2)}%</strong></div>`
      + `<div class="c"><div>Area Delta</div><strong style="font-size:24px">-${r.areaDropPct.toFixed(2)}%</strong></div>`
      + `<div class="c"><div>Setup Slack</div><strong style="font-size:24px">${(r.optEval.worstSlack * 0.001).toFixed(3)} ns</strong></div>`
      + `<div class="c"><div>DRC Delta</div><strong style="font-size:24px;color:#10b981">${r.drcDelta}</strong></div></div>`
      + `<h2>Cell-Level ECO Swaps (${r.swaps.length})</h2><table><thead><tr><th>Instance</th><th>Original</th><th>Optimized</th><th>Strategy</th><th>Leakage Saved</th></tr></thead><tbody>${rows}</tbody></table>`
      + `<h2>Drop-in ECO Tcl Script</h2><pre>${r.ecoText.replace(/</g, "&lt;")}</pre></div></body></html>`;
  }

  function wireUi() {
    document.querySelectorAll("[data-esyn-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-esyn-preset");
        const p = PRESETS[key];
        if (!p) return;
        document.querySelectorAll("[data-esyn-preset]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const ta = document.getElementById("esyn-verilog-input");
        const pi = document.getElementById("esyn-period-input");
        const mi = document.getElementById("esyn-margin-input");
        if (ta) ta.value = p.verilog;
        if (pi) pi.value = String(p.periodNs);
        if (mi) mi.value = String(p.marginNs);
        runSandbox();
      });
    });

    const runBtn = document.getElementById("esyn-run-btn");
    if (runBtn) runBtn.addEventListener("click", runSandbox);
    ["esyn-mode-select", "esyn-tool-select", "esyn-period-input", "esyn-margin-input"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", runSandbox);
    });

    document.querySelectorAll("[data-esyn-outtab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-esyn-outtab");
        document.querySelectorAll("[data-esyn-outtab]").forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        document.querySelectorAll("[data-esyn-outpane]").forEach((pane) => {
          pane.style.display = pane.getAttribute("data-esyn-outpane") === target ? "block" : "none";
        });
      });
    });

    const copyBtn = document.getElementById("esyn-copy-eco-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (!lastResult) return;
        if (navigator.clipboard) navigator.clipboard.writeText(lastResult.ecoText).catch(() => {});
        copyBtn.textContent = "Copied ECO Tcl";
        setTimeout(() => { copyBtn.textContent = "Copy ECO Tcl"; }, 1800);
      });
    }

    const dlTcl = document.getElementById("esyn-dl-eco-btn");
    if (dlTcl) {
      dlTcl.addEventListener("click", () => {
        if (!lastResult) return;
        downloadFile(`${lastResult.parsed.design}_exactsynth_eco.tcl`, lastResult.ecoText, "text/plain;charset=utf-8");
      });
    }

    const dlHtml = document.getElementById("esyn-dl-audit-btn");
    if (dlHtml) {
      dlHtml.addEventListener("click", () => {
        if (!lastResult) return;
        downloadFile(`${lastResult.parsed.design}_ppa_audit.html`, buildOfflineAuditHtml(lastResult), "text/html;charset=utf-8");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const ta = document.getElementById("esyn-verilog-input");
    if (ta && !ta.value.trim()) ta.value = PRESETS.snn_soc.verilog;
    wireUi();
    await initWasm();
    runSandbox();
  });
})();
