/**
 * Kova CAN — Automotive CAN 2.0B / CAN-FD Bus Analyzer, DBC Bit-Decoder & Fault Diagnostics Engine
 * Supports:
 *   - Vector DBC (BO_/SG_/BU_/VAL_/BA_ GenMsgCycleTime) Intel (@1) & Motorola (@0) 64-bit BigInt bitfields
 *   - Vector .asc (CAN 2.0 + CANFD), PEAK .trc (v1.1/v2.1), Linux candump, .csv, and binary Vector .blf (LOGG/LOBJ + zlib)
 *   - 3 built-in physical automotive captures (EV BMS thermal/cell-delta fault, ADAS Radar CAN-FD drop/counter/CRC fault, HEV acceleration)
 *   - SAE J1850 CRC-8 check, Rolling Counter continuity audit, cycle jitter/drop audit, range violation & fault span extraction
 *   - 8x8 / 64-byte CAN-FD Bit Matrix mapper with overlap detection
 *   - Log Regression Diff & Calibration Spreadsheet Formula DAG 3-color DFS Cycle Auditor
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

  // Standard SAE J1850 CRC-8 (poly 0x1D, init 0xFF, xorout 0xFF)
  function calcCrc8SaeJ1850(bytes, length) {
    let crc = 0xff;
    const lim = Math.min(bytes.length, length);
    for (let i = 0; i < lim; i++) {
      crc ^= bytes[i] & 0xff;
      for (let b = 0; b < 8; b++) {
        crc = (crc & 0x80) ? (((crc << 1) ^ 0x1d) & 0xff) : ((crc << 1) & 0xff);
      }
    }
    return (crc ^ 0xff) & 0xff;
  }

  // CAN-FD DLC code (0..15) to byte length (0..64)
  const CANFD_DLC_TO_LEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64];

  function canFdLenFromCode(code) {
    const n = Number(code);
    if (!Number.isFinite(n) || n < 0) return 8;
    if (n < CANFD_DLC_TO_LEN.length) return CANFD_DLC_TO_LEN[n];
    return Math.min(64, n);
  }

  function fmtHexId(canId, extended) {
    const width = extended ? 8 : 3;
    return "0x" + (canId >>> 0).toString(16).toUpperCase().padStart(width, "0");
  }

  function fmtByteHex(b) {
    return (b & 0xff).toString(16).toUpperCase().padStart(2, "0");
  }

  /**
   * Exact CAN signal bit extraction (64-bit BigInt):
   * - Intel (@1): start_bit is LSB, advances bitIdx += 1 across bytes.
   * - Motorola (@0): start_bit is MSB in Vector DBC sawtooth numbering;
   *   steps down inside byte (bitInByte--) and wraps to next byte bit 7 (byteIdx++, bitInByte = 7).
   */
  function getSignalBitPositions(sig) {
    const positions = [];
    const len = Math.max(0, Math.min(64, Number(sig.length) || 0));
    const startBit = Math.max(0, Number(sig.start_bit) || 0);
    if (sig.byte_order === "intel") {
      for (let i = 0; i < len; i++) {
        const bitIdx = startBit + i;
        positions.push({
          byteIdx: Math.floor(bitIdx / 8),
          bitInByte: bitIdx % 8,
          bitIndex: bitIdx,
          isLsb: i === 0,
          isMsb: i === len - 1,
          orderPos: i,
        });
      }
    } else {
      let byteIdx = Math.floor(startBit / 8);
      let bitInByte = startBit % 8;
      for (let i = 0; i < len; i++) {
        positions.push({
          byteIdx,
          bitInByte,
          bitIndex: byteIdx * 8 + bitInByte,
          isMsb: i === 0,
          isLsb: i === len - 1,
          orderPos: len - 1 - i,
        });
        if (bitInByte === 0) {
          byteIdx += 1;
          bitInByte = 7;
        } else {
          bitInByte -= 1;
        }
      }
    }
    return positions;
  }

  function extractSignalRaw(bytes, sig) {
    let raw = 0n;
    const len = Math.max(0, Math.min(64, Number(sig.length) || 0));
    const startBit = Math.max(0, Number(sig.start_bit) || 0);
    if (len === 0) return 0;

    if (sig.byte_order === "intel") {
      for (let i = 0; i < len; i++) {
        const bitIdx = startBit + i;
        const byteIdx = Math.floor(bitIdx / 8);
        const bitInByte = bitIdx % 8;
        const bit = byteIdx < bytes.length ? BigInt((bytes[byteIdx] >> bitInByte) & 1) : 0n;
        raw |= bit << BigInt(i);
      }
    } else {
      let byteIdx = Math.floor(startBit / 8);
      let bitInByte = startBit % 8;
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

  function encodeSignalIntoBytes(bytes, sig, physVal) {
    const len = Math.max(0, Math.min(64, Number(sig.length) || 0));
    if (len === 0) return;
    const factor = Number(sig.factor) || 1;
    const offset = Number(sig.offset) || 0;
    const pVal = Number(physVal);
    if (!Number.isFinite(pVal) || !Number.isFinite(factor) || factor === 0 || !Number.isFinite(offset)) return;
    let rawNum = Math.round((pVal - offset) / factor);
    if (!Number.isFinite(rawNum)) return;
    const mask = (1n << BigInt(len)) - 1n;
    let rawBig = BigInt(rawNum);
    if (sig.signed) {
      const minSigned = -(1n << BigInt(len - 1));
      const maxSigned = (1n << BigInt(len - 1)) - 1n;
      if (rawBig < minSigned) rawBig = minSigned;
      if (rawBig > maxSigned) rawBig = maxSigned;
      if (rawBig < 0n) rawBig = (1n << BigInt(len)) + rawBig;
    } else {
      if (rawBig < 0n) rawBig = 0n;
      if (rawBig > mask) rawBig = mask;
    }
    rawBig &= mask;

    const startBit = Math.max(0, Number(sig.start_bit) || 0);
    if (sig.byte_order === "intel") {
      for (let i = 0; i < len; i++) {
        const bit = Number((rawBig >> BigInt(i)) & 1n);
        const bitIdx = startBit + i;
        const byteIdx = Math.floor(bitIdx / 8);
        const bitInByte = bitIdx % 8;
        if (byteIdx < bytes.length) {
          if (bit) bytes[byteIdx] |= 1 << bitInByte;
          else bytes[byteIdx] &= ~(1 << bitInByte);
        }
      }
    } else {
      let byteIdx = Math.floor(startBit / 8);
      let bitInByte = startBit % 8;
      for (let i = 0; i < len; i++) {
        const bit = Number((rawBig >> BigInt(len - 1 - i)) & 1n);
        if (byteIdx < bytes.length) {
          if (bit) bytes[byteIdx] |= 1 << bitInByte;
          else bytes[byteIdx] &= ~(1 << bitInByte);
        }
        if (bitInByte === 0) {
          byteIdx += 1;
          bitInByte = 7;
        } else {
          bitInByte -= 1;
        }
      }
    }
  }

  /**
   * Full Vector DBC Parser: BO_, SG_, BU_, VAL_, BA_ GenMsgCycleTime, CM_
   */
  function parseDbcModel(dbcText) {
    const messages = new Map();
    const nodes = new Set();
    const lines = String(dbcText || "").split(/\r?\n/);
    let current = null;

    const buRe = /^\s*BU_\s*:\s*(.*)$/;
    const boRe = /^\s*BO_\s+(\d+)\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(\d+)\s+(\S+)/;
    const sgRe = /^\s*SG_\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:([mM]\d*)\s*)?:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*,\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\)\s*\[\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\|\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\]\s*"([^"]*)"\s*(.*)$/;
    const valRe = /^\s*VAL_\s+(\d+)\s+([A-Za-z_][A-Za-z0-9_]*)\s+(.+);/;
    const baCycleRe = /^\s*BA_\s+"GenMsgCycleTime"\s+BO_\s+(\d+)\s+(\d+(?:\.\d+)?)\s*;/;
    const baFdRe = /^\s*BA_\s+"VFrameFormat"\s+BO_\s+(\d+)\s+(\d+)\s*;/;
    const cmSigRe = /^\s*CM_\s+SG_\s+(\d+)\s+([A-Za-z_][A-Za-z0-9_]*)\s+"([^"]*)"\s*;/;

    for (const ln of lines) {
      const bum = ln.match(buRe);
      if (bum && bum[1]) {
        for (const n of bum[1].trim().split(/\s+/)) {
          if (n) nodes.add(n);
        }
        continue;
      }

      const bm = ln.match(boRe);
      if (bm) {
        const rawId = Number(bm[1]);
        const isExtended = (rawId & 0x80000000) !== 0 || rawId > 0x7ff;
        const canId = rawId & 0x1fffffff;
        const dlc = Math.max(0, Math.min(64, Number(bm[3])));
        if (bm[4] && bm[4] !== "Vector__XXX") nodes.add(bm[4]);
        current = {
          can_id: canId,
          raw_id: rawId,
          can_id_hex: fmtHexId(canId, isExtended),
          extended: isExtended,
          is_fd: dlc > 8,
          name: bm[2],
          dlc,
          sender: bm[4],
          cycle_ms: 0,
          signals: [],
        };
        messages.set(canId, current);
        continue;
      }

      const sm = ln.match(sgRe);
      if (sm && current) {
        const receivers = (sm[12] || "Vector__XXX").trim().split(/[,\s]+/).filter(Boolean);
        for (const r of receivers) {
          if (r && r !== "Vector__XXX") nodes.add(r);
        }
        current.signals.push({
          name: sm[1],
          mux: sm[2] || "",
          start_bit: Number(sm[3]),
          length: Number(sm[4]),
          byte_order: sm[5] === "1" ? "intel" : "motorola",
          signed: sm[6] === "-",
          factor: Number(sm[7]),
          offset: Number(sm[8]),
          min: Number(sm[9]),
          max: Number(sm[10]),
          unit: sm[11] || "",
          receivers: receivers.length ? receivers : ["Vector__XXX"],
          values: {},
          comment: "",
        });
        continue;
      }

      const vm = ln.match(valRe);
      if (vm) {
        const cid = Number(vm[1]) & 0x1fffffff;
        const msg = messages.get(cid);
        const sig = msg && msg.signals.find((s) => s.name === vm[2]);
        if (sig) {
          const pairRe = /(-?\d+)\s+"([^"]*)"/g;
          let pm;
          while ((pm = pairRe.exec(vm[3])) !== null) {
            sig.values[pm[1]] = pm[2];
          }
        }
        continue;
      }

      const bcm = ln.match(baCycleRe);
      if (bcm) {
        const cid = Number(bcm[1]) & 0x1fffffff;
        const msg = messages.get(cid);
        if (msg) msg.cycle_ms = Number(bcm[2]);
        continue;
      }

      const bfm = ln.match(baFdRe);
      if (bfm) {
        const cid = Number(bfm[1]) & 0x1fffffff;
        const msg = messages.get(cid);
        if (msg && Number(bfm[2]) >= 14) msg.is_fd = true;
        continue;
      }

      const cmm = ln.match(cmSigRe);
      if (cmm) {
        const cid = Number(cmm[1]) & 0x1fffffff;
        const msg = messages.get(cid);
        const sig = msg && msg.signals.find((s) => s.name === cmm[2]);
        if (sig) sig.comment = cmm[3];
      }
    }

    return {
      nodes: Array.from(nodes),
      messages,
    };
  }

  function parseDbc(dbcText) {
    return parseDbcModel(dbcText).messages;
  }

  function serializeDbc(modelOrMap) {
    const messages = modelOrMap instanceof Map
      ? Array.from(modelOrMap.values())
      : Array.from((modelOrMap && modelOrMap.messages instanceof Map ? modelOrMap.messages.values() : []));
    const nodeSet = new Set(modelOrMap && Array.isArray(modelOrMap.nodes) ? modelOrMap.nodes : []);
    for (const m of messages) {
      if (m.sender && m.sender !== "Vector__XXX") nodeSet.add(m.sender);
      for (const s of m.signals || []) {
        for (const r of s.receivers || []) {
          if (r && r !== "Vector__XXX") nodeSet.add(r);
        }
      }
    }

    const lines = [
      'VERSION "KOVA_CAN_DBC_1.0"',
      "",
      "NS_ :",
      "\tBA_DEF_",
      "\tBA_",
      "\tVAL_",
      "\tCM_",
      "",
      "BS_:",
      "",
      "BU_: " + (nodeSet.size ? Array.from(nodeSet).join(" ") : "BMS VCU INV ADAS"),
      "",
    ];

    const valLines = [];
    const baLines = [
      'BA_DEF_ BO_ "GenMsgCycleTime" INT 0 65535;',
      'BA_DEF_ BO_ "VFrameFormat" ENUM "StandardCAN","ExtendedCAN","reserved","J1939PG","StandardCAN_FD","ExtendedCAN_FD";',
      'BA_DEF_DEF_ "GenMsgCycleTime" 0;',
      'BA_DEF_DEF_ "VFrameFormat" "StandardCAN";',
    ];
    const cmLines = [];

    const cleanDbcStr = (v) => String(v ?? "").replace(/[\r\n\x00-\x1f"]+/g, " ").trim().slice(0, 128);
    const cleanDbcId = (v, fb) => String(v ?? fb).replace(/[^A-Za-z0-9_]/g, "_").slice(0, 64) || fb;
    const sorted = messages.slice().sort((a, b) => a.can_id - b.can_id);
    for (const msg of sorted) {
      const rawId = msg.extended ? ((msg.can_id | 0x80000000) >>> 0) : msg.can_id;
      const msgName = cleanDbcId(msg.name, "MSG_" + msg.can_id);
      const sender = cleanDbcId(msg.sender || "Vector__XXX", "Vector__XXX");
      lines.push(`BO_ ${rawId} ${msgName}: ${msg.dlc} ${sender}`);
      for (const sig of msg.signals || []) {
        const sigName = cleanDbcId(sig.name, "Sig");
        const boCode = sig.byte_order === "motorola" ? "0" : "1";
        const signCode = sig.signed ? "-" : "+";
        const muxPart = sig.mux ? ` ${cleanDbcId(sig.mux, "")}` : "";
        const recvs = (sig.receivers && sig.receivers.length ? sig.receivers.map((r) => cleanDbcId(r, "Vector__XXX")).join(",") : "Vector__XXX");
        const safeUnit = cleanDbcStr(sig.unit || "");
        lines.push(
          ` SG_ ${sigName}${muxPart} : ${sig.start_bit}|${sig.length}@${boCode}${signCode} (${sig.factor},${sig.offset}) [${sig.min}|${sig.max}] "${safeUnit}" ${recvs}`
        );
        if (sig.values && Object.keys(sig.values).length > 0) {
          const pairs = Object.entries(sig.values).map(([k, v]) => `${Number(k) || 0} "${cleanDbcStr(v)}"`).join(" ");
          valLines.push(`VAL_ ${rawId} ${sigName} ${pairs} ;`);
        }
        if (sig.comment) {
          cmLines.push(`CM_ SG_ ${rawId} ${sigName} "${cleanDbcStr(sig.comment).replace(/'/g, " ")}";`);
        }
      }
      lines.push("");
      if (msg.cycle_ms > 0) {
        baLines.push(`BA_ "GenMsgCycleTime" BO_ ${rawId} ${msg.cycle_ms};`);
      }
      if (msg.is_fd || msg.dlc > 8) {
        baLines.push(`BA_ "VFrameFormat" BO_ ${rawId} 14;`);
      }
    }

    if (cmLines.length) lines.push(...cmLines, "");
    if (baLines.length) lines.push(...baLines, "");
    if (valLines.length) lines.push(...valLines, "");
    return lines.join("\n").trim() + "\n";
  }

  /**
   * Bit Matrix builder for a single DBC message (8 bytes for CAN 2.0B, up to 64 bytes for CAN-FD).
   * Detects bit-overlap conflicts between signals.
   */
  function buildBitMatrix(msg, sampleBytes) {
    const dlc = Math.max(8, Math.min(64, Number(msg && msg.dlc) || 8));
    const grid = [];
    for (let byteIdx = 0; byteIdx < dlc; byteIdx++) {
      const row = [];
      const byteVal = Array.isArray(sampleBytes) && byteIdx < sampleBytes.length ? (sampleBytes[byteIdx] & 0xff) : 0;
      for (let bitInByte = 7; bitInByte >= 0; bitInByte--) {
        row.push({
          byteIdx,
          bitInByte,
          bitIndex: byteIdx * 8 + bitInByte,
          bitVal: (byteVal >> bitInByte) & 1,
          owners: [],
          overlap: false,
        });
      }
      grid.push(row);
    }

    const overlaps = [];
    const signals = (msg && msg.signals) || [];
    signals.forEach((sig, sigIdx) => {
      const positions = getSignalBitPositions(sig);
      for (const p of positions) {
        if (p.byteIdx >= 0 && p.byteIdx < dlc) {
          const colIdx = 7 - p.bitInByte;
          const cell = grid[p.byteIdx][colIdx];
          cell.owners.push({
            sigIdx,
            name: sig.name,
            byte_order: sig.byte_order,
            isMsb: p.isMsb,
            isLsb: p.isLsb,
          });
          if (cell.owners.length > 1) {
            cell.overlap = true;
            overlaps.push({ byteIdx: p.byteIdx, bitInByte: p.bitInByte, signals: cell.owners.map((o) => o.name) });
          }
        }
      }
    });

    return { dlc, grid, overlaps };
  }

  /**
   * Parse text CAN log lines: Vector .asc (CAN 2.0 + CANFD), PEAK .trc (v1.1/v2.1), Linux candump, .csv, simple hex
   */
  function parseCanLogLines(logText) {
    const frames = [];
    const lines = String(logText || "").split(/\r?\n/);
    let seq = 0;
    let csvSchema = null;

    for (const rawLine of lines) {
      const ln = rawLine.trim();
      if (!ln) continue;
      if (
        ln.startsWith("//") ||
        ln.startsWith("#") ||
        ln.startsWith(";") ||
        /^date\s+/i.test(ln) ||
        /^base\s+/i.test(ln) ||
        /^internal\s+events/i.test(ln) ||
        /^Begin\s+Triggerblock/i.test(ln) ||
        /^End\s+Triggerblock/i.test(ln)
      ) {
        continue;
      }

      // Format 1A: Vector .asc CAN-FD -> "<ts> CANFD <ch> <dir> <hexID> <brs> <esi> <dlcCode> <dataLen> <bytes...>"
      let m = ln.match(
        /^(\d+(?:\.\d+)?)\s+CANFD\s+(\d+)\s+(Rx|Tx)\s+([0-9A-Fa-f]+)x?\s+(?:[01]\s+[01]\s+)?([0-9A-Fa-f]+)\s+(\d+)\s+([0-9A-Fa-f\s]+)$/i
      );
      if (m) {
        const expectedLen = Math.min(64, Number(m[6]));
        const bytes = m[7].trim().split(/\s+/).slice(0, expectedLen).map((h) => parseInt(h, 16) & 0xff);
        frames.push({
          timestamp_s: roundTo(Number(m[1]), 6),
          channel: Number(m[2]),
          dir: m[3],
          can_id: parseInt(m[4], 16) & 0x1fffffff,
          is_fd: true,
          dlc: bytes.length,
          bytes,
        });
        seq++;
        continue;
      }

      // Format 1B: Vector .asc Classic -> "<ts> <ch> <hexID>[x] [Rx|Tx] d <dlc> <bytes...>"
      m = ln.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s+([0-9A-Fa-f]+)x?\s+(Rx|Tx)\s+d\s+(\d+)\s+([0-9A-Fa-f\s]+)$/i);
      if (m) {
        const expectedLen = Math.min(64, Number(m[5]));
        const bytes = m[6].trim().split(/\s+/).slice(0, expectedLen).map((h) => parseInt(h, 16) & 0xff);
        frames.push({
          timestamp_s: roundTo(Number(m[1]), 6),
          channel: Number(m[2]),
          dir: m[4],
          can_id: parseInt(m[3], 16) & 0x1fffffff,
          is_fd: expectedLen > 8,
          dlc: bytes.length,
          bytes,
        });
        seq++;
        continue;
      }

      // Format 2: PEAK PCAN-View .trc v1.1 / v2.1
      // v1.1: "1) 12.4 Rx 0100 8 10 20 ..."
      // v2.1: "1 12.400 FD 1 0320 Rx 16 10 20 ..."
      m = ln.match(/^\d+\)\s+(\d+(?:\.\d+)?)\s+(Rx|Tx|DT|FD|FB)\s+([0-9A-Fa-f]+)\s+(\d+)\s+([0-9A-Fa-f\s]+)$/i);
      if (m) {
        const expectedLen = Math.min(64, Number(m[4]));
        const bytes = m[5].trim().split(/\s+/).slice(0, expectedLen).map((h) => parseInt(h, 16) & 0xff);
        frames.push({
          timestamp_s: roundTo(Number(m[1]) / 1000, 6),
          channel: 1,
          dir: /tx/i.test(m[2]) ? "Tx" : "Rx",
          can_id: parseInt(m[3], 16) & 0x1fffffff,
          is_fd: /fd|fb/i.test(m[2]) || expectedLen > 8,
          dlc: bytes.length,
          bytes,
        });
        seq++;
        continue;
      }
      m = ln.match(/^\d+\s+(\d+(?:\.\d+)?)\s+(DT|FD|FB|FE)\s+(\d+)\s+([0-9A-Fa-f]+)\s+(Rx|Tx)\s+(\d+)\s+([0-9A-Fa-f\s]+)$/i);
      if (m) {
        const expectedLen = Math.min(64, Number(m[6]));
        const bytes = m[7].trim().split(/\s+/).slice(0, expectedLen).map((h) => parseInt(h, 16) & 0xff);
        frames.push({
          timestamp_s: roundTo(Number(m[1]) / 1000, 6),
          channel: Number(m[3]),
          dir: m[5],
          can_id: parseInt(m[4], 16) & 0x1fffffff,
          is_fd: m[2].toUpperCase() !== "DT" || expectedLen > 8,
          dlc: bytes.length,
          bytes,
        });
        seq++;
        continue;
      }

      // Format 3: Linux candump -> "(1700.010) can0 1F0#9019F6FF..." or "can0 320##11020..." (CAN-FD)
      m = ln.match(/^(?:\((\d+(?:\.\d+)?)\)\s+)?\S+\s+([0-9A-Fa-f]+)(##[0-9A-Fa-f]|#)([0-9A-Fa-f]*)$/);
      if (m) {
        const hex = m[4];
        const bytes = [];
        for (let i = 0; i + 1 < hex.length; i += 2) bytes.push(parseInt(hex.slice(i, i + 2), 16) & 0xff);
        frames.push({
          timestamp_s: m[1] ? roundTo(Number(m[1]), 6) : roundTo(seq * 0.02, 6),
          channel: 1,
          dir: "Rx",
          can_id: parseInt(m[2], 16) & 0x1fffffff,
          is_fd: m[3].startsWith("##") || bytes.length > 8,
          dlc: bytes.length,
          bytes,
        });
        seq++;
        continue;
      }

      // Format 4: CSV header detection & row parsing (SavvyCAN / CSS Electronics / generic)
      if (ln.includes(",")) {
        const cols = ln.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        if (!csvSchema && cols.some((c) => /time|ts/i.test(c)) && cols.some((c) => /id|arbitration/i.test(c))) {
          const tsIdx = cols.findIndex((c) => /time|ts/i.test(c));
          const idIdx = cols.findIndex((c) => /^(can_?id|id|arbitration_?id)$/i.test(c) || /id/i.test(c));
          const dlcIdx = cols.findIndex((c) => /^(dlc|len|length)$/i.test(c));
          const dataIdx = cols.findIndex((c) => /^(data|payload|bytes|hex)$/i.test(c));
          const dByteIdxs = [];
          cols.forEach((c, idx) => {
            if (/^(d|b|byte_?)\d+$/i.test(c)) dByteIdxs.push(idx);
          });
          csvSchema = { tsIdx, idIdx, dlcIdx, dataIdx, dByteIdxs };
          continue;
        }
        if (csvSchema && cols.length >= 2) {
          const tsRaw = Number(cols[csvSchema.tsIdx]);
          const idStr = (cols[csvSchema.idIdx] || "").replace(/^0x/i, "");
          const canId = parseInt(idStr, 16);
          if (Number.isFinite(canId)) {
            let bytes = [];
            if (csvSchema.dByteIdxs.length > 0) {
              const dlc = csvSchema.dlcIdx >= 0 ? Number(cols[csvSchema.dlcIdx]) : csvSchema.dByteIdxs.length;
              for (let i = 0; i < Math.min(dlc, csvSchema.dByteIdxs.length); i++) {
                const cell = cols[csvSchema.dByteIdxs[i]];
                if (cell !== undefined && cell !== "") bytes.push(parseInt(cell.replace(/^0x/i, ""), 16) & 0xff);
              }
            } else if (csvSchema.dataIdx >= 0) {
              const rawHex = (cols[csvSchema.dataIdx] || "").replace(/[^0-9A-Fa-f]/g, "");
              for (let i = 0; i + 1 < rawHex.length; i += 2) bytes.push(parseInt(rawHex.slice(i, i + 2), 16) & 0xff);
            }
            const tsVal = Number.isFinite(tsRaw) ? (tsRaw > 1e8 ? roundTo(tsRaw / 1e6, 6) : roundTo(tsRaw, 6)) : roundTo(seq * 0.02, 6);
            frames.push({
              timestamp_s: tsVal,
              channel: 1,
              dir: "Rx",
              can_id: canId & 0x1fffffff,
              is_fd: bytes.length > 8,
              dlc: bytes.length,
              bytes,
            });
            seq++;
            continue;
          }
        }
      }

      // Format 5: Simple "0x1F0: 90 19 F6 FF 55 00 A0 00"
      m = ln.match(/^(?:0x)?([0-9A-Fa-f]+)\s*[:=]\s*([0-9A-Fa-f\s]+)$/);
      if (m) {
        const rawHex = m[2].trim();
        const bytes = rawHex.includes(" ")
          ? rawHex.split(/\s+/).map((h) => parseInt(h, 16) & 0xff)
          : (rawHex.match(/.{1,2}/g) || []).map((h) => parseInt(h, 16) & 0xff);
        frames.push({
          timestamp_s: roundTo(seq * 0.02, 6),
          channel: 1,
          dir: "Rx",
          can_id: parseInt(m[1], 16) & 0x1fffffff,
          is_fd: bytes.length > 8,
          dlc: bytes.length,
          bytes,
        });
        seq++;
      }
    }

    // Normalize relative timestamps if epoch-like
    if (frames.length > 0 && frames[0].timestamp_s > 1e6) {
      const t0 = frames[0].timestamp_s;
      for (const fr of frames) fr.timestamp_s = roundTo(fr.timestamp_s - t0, 6);
    }
    return frames;
  }

  /**
   * Native Binary Vector .blf Parser (ArrayBuffer / Uint8Array — NEVER .text()!)
   * Verifies 'LOGG' header magic, walks 'LOBJ' containers, supports uncompressed CAN_MESSAGE (1),
   * CAN_MESSAGE2 (86), CAN_FD_MESSAGE (100), CAN_FD_MESSAGE_64 (101) & zlib-compressed LOG_CONTAINER (10).
   */
  async function inflateZlibChunk(u8) {
    if (typeof DecompressionStream === "undefined") return null;
    try {
      const ds = new DecompressionStream("deflate");
      const writer = ds.writable.getWriter();
      const readP = new Response(ds.readable).arrayBuffer().catch(() => null);
      const writeP = writer.write(u8).then(() => writer.close()).catch(() => null);
      const [out] = await Promise.all([readP, writeP]);
      return out ? new Uint8Array(out) : null;
    } catch {
      return null;
    }
  }

  function parseLobjStream(u8, framesOut, statsOut) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let pos = 0;
    while (pos + 16 <= u8.byteLength) {
      // Search for 'LOBJ' (0x4C 0x4F 0x42 0x4A)
      if (u8[pos] !== 0x4c || u8[pos + 1] !== 0x4f || u8[pos + 2] !== 0x42 || u8[pos + 3] !== 0x4a) {
        pos += 1;
        continue;
      }
      const headerSize = dv.getUint16(pos + 4, true);
      const headerVer = dv.getUint16(pos + 6, true);
      const objectSize = dv.getUint32(pos + 8, true);
      const objectType = dv.getUint32(pos + 12, true);
      if (objectSize < 16 || pos + objectSize > u8.byteLength) {
        break;
      }
      statsOut.lobj_blocks += 1;

      if (objectType === 10) {
        // LOG_CONTAINER: headerSize + 16 bytes metadata (compressionMethod uint16 at +headerSize)
        const compPos = pos + headerSize;
        if (compPos + 16 <= pos + objectSize) {
          const method = dv.getUint16(compPos, true);
          const payloadStart = compPos + 16;
          const payloadSlice = u8.subarray(payloadStart, pos + objectSize);
          statsOut.containers.push({ method, payload: payloadSlice });
        }
      } else if ((objectType === 1 || objectType === 86) && headerSize >= 24 && pos + headerSize + 16 <= pos + objectSize) {
        // CAN_MESSAGE (1) / CAN_MESSAGE2 (86)
        const flags = dv.getUint32(pos + 16, true);
        const tsLow = headerSize >= 32 ? dv.getUint32(pos + 24, true) : 0;
        const tsHigh = headerSize >= 32 ? dv.getUint32(pos + 28, true) : 0;
        const tsRaw = tsHigh * 4294967296 + tsLow;
        const tsSec = (flags & 0x01) ? tsRaw / 1e5 : tsRaw / 1e9;
        const body = pos + headerSize;
        const channel = dv.getUint16(body, true);
        const msgFlags = u8[body + 2];
        const dlc = Math.min(8, u8[body + 3]);
        const canId = dv.getUint32(body + 4, true) & 0x1fffffff;
        const bytes = Array.from(u8.subarray(body + 8, Math.min(body + 8 + dlc, pos + objectSize)));
        framesOut.push({
          timestamp_s: roundTo(tsSec, 6),
          channel: channel || 1,
          dir: (msgFlags & 0x01) ? "Tx" : "Rx",
          can_id: canId,
          is_fd: false,
          dlc: bytes.length,
          bytes,
        });
      } else if ((objectType === 100 || objectType === 101) && headerSize >= 24 && pos + headerSize + 16 <= pos + objectSize) {
        // CAN_FD_MESSAGE (100) / CAN_FD_MESSAGE_64 (101)
        const flags = dv.getUint32(pos + 16, true);
        const tsLow = headerSize >= 32 ? dv.getUint32(pos + 24, true) : 0;
        const tsHigh = headerSize >= 32 ? dv.getUint32(pos + 28, true) : 0;
        const tsRaw = tsHigh * 4294967296 + tsLow;
        const tsSec = (flags & 0x01) ? tsRaw / 1e5 : tsRaw / 1e9;
        const body = pos + headerSize;
        let channel = 1;
        let canId = 0;
        let dataLen = 8;
        let dataOffset = body + 16;
        if (objectType === 100) {
          channel = dv.getUint16(body, true) || 1;
          const dlcCode = u8[body + 3];
          canId = dv.getUint32(body + 4, true) & 0x1fffffff;
          dataLen = Math.min(64, u8[body + 15] || canFdLenFromCode(dlcCode));
          dataOffset = body + 16;
        } else {
          channel = u8[body] || 1;
          const dlcCode = u8[body + 1];
          dataLen = Math.min(64, u8[body + 2] || canFdLenFromCode(dlcCode));
          canId = dv.getUint32(body + 4, true) & 0x1fffffff;
          dataOffset = body + 40;
        }
        if (dataOffset < pos + objectSize) {
          const bytes = Array.from(u8.subarray(dataOffset, Math.min(dataOffset + dataLen, pos + objectSize)));
          framesOut.push({
            timestamp_s: roundTo(tsSec, 6),
            channel,
            dir: "Rx",
            can_id: canId,
            is_fd: true,
            dlc: bytes.length,
            bytes,
          });
        }
      }

      // LOBJ objects are padded to 4-byte boundary
      const step = objectSize + ((4 - (objectSize % 4)) % 4);
      pos += Math.max(4, step);
    }
  }

  async function parseBlfBinary(arrayBufferOrU8) {
    const u8 = arrayBufferOrU8 instanceof Uint8Array
      ? arrayBufferOrU8
      : new Uint8Array(arrayBufferOrU8 || 0);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const magic = u8.byteLength >= 4
      ? String.fromCharCode(u8[0], u8[1], u8[2], u8[3])
      : "";
    const validMagic = magic === "LOGG";
    const previewHex = Array.from(u8.subarray(0, Math.min(16, u8.byteLength))).map(fmtByteHex).join(" ");

    if (!validMagic) {
      return {
        format: "Vector BLF (Binary Logging Format)",
        valid_magic: false,
        magic,
        byte_length: u8.byteLength,
        header_size: 0,
        object_count_header: 0,
        lobj_blocks: 0,
        frames: [],
        preview_hex: previewHex,
        warning: "Header magic mismatch: expected ASCII 'LOGG' (4C 4F 47 47).",
      };
    }

    const headerSize = u8.byteLength >= 8 ? dv.getUint32(4, true) : u8.byteLength;
    const apiNumber = u8.byteLength >= 12 ? dv.getUint32(8, true) : 0;
    const fileSizeHeader = u8.byteLength >= 24 ? dv.getUint32(16, true) : u8.byteLength;
    const objectCountHeader = u8.byteLength >= 36 ? dv.getUint32(32, true) : 0;

    const frames = [];
    const stats = { lobj_blocks: 0, containers: [], inflated_containers: 0 };
    const startOffset = headerSize >= 16 && headerSize <= u8.byteLength ? headerSize : Math.min(u8.byteLength, 144);
    if (startOffset < u8.byteLength) {
      parseLobjStream(u8.subarray(startOffset), frames, stats);
    }

    for (const c of stats.containers) {
      if (c.method === 0) {
        parseLobjStream(c.payload, frames, { lobj_blocks: 0, containers: [] });
      } else if (c.method === 2) {
        const inflated = await inflateZlibChunk(c.payload);
        if (inflated && inflated.byteLength > 0) {
          stats.inflated_containers += 1;
          parseLobjStream(inflated, frames, { lobj_blocks: 0, containers: [] });
        }
      }
    }

    frames.sort((a, b) => a.timestamp_s - b.timestamp_s);
    return {
      format: "Vector BLF (Binary Logging Format)",
      valid_magic: true,
      magic,
      byte_length: u8.byteLength,
      header_size: headerSize,
      api_number: apiNumber,
      file_size_header: fileSizeHeader,
      object_count_header: objectCountHeader,
      lobj_blocks: stats.lobj_blocks,
      inflated_containers: stats.inflated_containers,
      frames,
      preview_hex: previewHex,
      warning: null,
    };
  }

  /**
   * Build 3 Authentic Automotive Telemetry Presets (encoded bit-accurately from real physics curves!)
   */
  const PRESET_DBC_EV_BMS = [
    'VERSION "KOVA_EV_BMS_800V_V2"',
    "",
    "BU_: BMS INV VCU",
    "",
    "BO_ 256 BMS_Pack_Telemetry: 8 BMS",
    ' SG_ PackVoltage_V : 0|16@1+ (0.1,0) [650|840] "V" VCU,INV',
    ' SG_ PackCurrent_A : 16|16@1- (0.1,0) [-450|500] "A" VCU,INV',
    ' SG_ SoC_Pct : 32|8@1+ (0.5,0) [0|100] "%" VCU',
    ' SG_ CellDelta_mV : 47|12@0+ (1,0) [0|80] "mV" VCU',
    ' SG_ AliveCounter : 56|4@1+ (1,0) [0|15] "" VCU',
    "",
    "BO_ 260 BMS_Thermal_Matrix: 8 BMS",
    ' SG_ CellMaxTemp_C : 7|8@0+ (1,-40) [-20|58] "C" VCU',
    ' SG_ CellMinTemp_C : 8|8@1+ (1,-40) [-20|55] "C" VCU',
    ' SG_ CoolantFlow_Lpm : 16|8@1+ (0.2,0) [0|30] "L/m" VCU',
    ' SG_ ThermalState : 24|8@1+ (1,0) [0|3] "" VCU',
    ' SG_ AliveCounter_Th : 48|4@1+ (1,0) [0|15] "" VCU',
    ' SG_ CRC8_Thermal : 56|8@1+ (1,0) [0|255] "" VCU',
    "",
    "BO_ 532 Inverter_Drive_State: 8 INV",
    ' SG_ MotorRPM : 0|16@1- (1,0) [-18000|18000] "rpm" VCU',
    ' SG_ TorqueNm : 23|16@0- (0.1,0) [-450|450] "Nm" VCU',
    ' SG_ InverterTemp_C : 32|8@1+ (1,-40) [-30|120] "C" VCU',
    ' SG_ DCBusRipple_V : 40|8@1+ (0.2,0) [0|25] "V" VCU',
    "",
    'BA_ "GenMsgCycleTime" BO_ 256 20;',
    'BA_ "GenMsgCycleTime" BO_ 260 40;',
    'BA_ "GenMsgCycleTime" BO_ 532 20;',
    'VAL_ 260 ThermalState 0 "NOMINAL" 1 "DERATE_WARN" 2 "OVERTEMP_CRITICAL" 3 "EMERGENCY_OPEN" ;',
  ].join("\n");

  const PRESET_DBC_ADAS_FD = [
    'VERSION "KOVA_ADAS_RADAR_FD_V2"',
    "",
    "BU_: RADAR_F ADAS_DCU ESP",
    "",
    "BO_ 800 ADAS_Radar_Obj0: 16 RADAR_F",
    ' SG_ TargetDist_m : 0|12@1+ (0.1,0) [1.5|200] "m" ADAS_DCU',
    ' SG_ RelSpeed_kph : 19|12@0- (0.1,0) [-120|120] "km/h" ADAS_DCU',
    ' SG_ TargetAccel_mps2 : 32|12@1- (0.01,0) [-12|8] "m/s2" ADAS_DCU',
    ' SG_ AEB_BrakeReq_bar : 48|8@1+ (0.5,0) [0|120] "bar" ESP',
    ' SG_ ObjConfidence_Pct : 56|8@1+ (1,0) [0|100] "%" ADAS_DCU',
    ' SG_ LateralOff_m : 64|12@1- (0.05,0) [-15|15] "m" ADAS_DCU',
    ' SG_ RadarTemp_C : 80|8@1+ (1,-40) [-40|95] "C" ADAS_DCU',
    ' SG_ RollingCounter : 112|4@1+ (1,0) [0|15] "" ADAS_DCU',
    ' SG_ CRC8_Radar : 120|8@1+ (1,0) [0|255] "" ADAS_DCU',
    "",
    "BO_ 804 ADAS_Ego_Dynamics: 8 ESP",
    ' SG_ VehicleSpeed_kph : 7|16@0+ (0.01,0) [0|260] "km/h" ADAS_DCU',
    ' SG_ YawRate_dps : 16|16@1- (0.01,0) [-100|100] "deg/s" ADAS_DCU',
    ' SG_ SteerAngle_deg : 32|16@1- (0.1,0) [-540|540] "deg" ADAS_DCU',
    ' SG_ BrakePressure_bar : 48|8@1+ (0.5,0) [0|125] "bar" ADAS_DCU',
    "",
    'BA_ "GenMsgCycleTime" BO_ 800 20;',
    'BA_ "VFrameFormat" BO_ 800 14;',
    'BA_ "GenMsgCycleTime" BO_ 804 20;',
  ].join("\n");

  const PRESET_DBC_HEV_ACCEL = [
    'VERSION "KOVA_HEV_POWERTRAIN_V2"',
    "",
    "BU_: ECM TCU BMS",
    "",
    "BO_ 200 ECM_Engine_Status: 8 ECM",
    ' SG_ EngineRPM : 0|16@1+ (0.25,0) [0|7500] "rpm" TCU',
    ' SG_ ThrottlePos_Pct : 16|8@1+ (0.4,0) [0|100] "%" TCU',
    ' SG_ BoostPress_kPa : 31|12@0+ (0.1,0) [80|260] "kPa" TCU',
    ' SG_ CoolantTemp_C : 40|8@1+ (1,-40) [-30|110] "C" TCU',
    ' SG_ FuelRate_Lph : 48|12@1+ (0.05,0) [0|90] "L/h" TCU',
    "",
    "BO_ 320 TCU_Driveline: 8 TCU",
    ' SG_ VehicleSpeed_kph : 0|16@1+ (0.01,0) [0|240] "km/h" ECM',
    ' SG_ TorqueNm : 23|16@0- (0.5,0) [-300|650] "Nm" ECM',
    ' SG_ GearActual : 32|4@1+ (1,0) [0|8] "" ECM',
    ' SG_ SoC_Pct : 40|8@1+ (0.5,0) [0|100] "%" ECM',
    "",
    'BA_ "GenMsgCycleTime" BO_ 200 20;',
    'BA_ "GenMsgCycleTime" BO_ 320 20;',
  ].join("\n");

  function generatePresetLog(presetId) {
    const lines = [];
    if (presetId === "ev_bms_thermal") {
      const dbc = parseDbcModel(PRESET_DBC_EV_BMS).messages;
      const mPack = dbc.get(0x100);
      const mTh = dbc.get(0x104);
      const mInv = dbc.get(0x214);
      const sigBy = (msg, name) => msg.signals.find((s) => s.name === name);

      for (let i = 0; i < 90; i++) {
        const t = roundTo(i * 0.02, 4);
        const phase = i / 89;
        // High-load acceleration then thermal derating after t=0.80s
        const thermalSpike = i >= 34 && i <= 76 ? Math.sin(((i - 34) / 42) * Math.PI) : 0;
        const volt = roundTo(784.0 - 28.0 * Math.sin(phase * Math.PI) - 18.0 * thermalSpike + Math.sin(i * 0.7) * 0.8, 1);
        const curr = roundTo(95 + 310 * Math.sin(Math.min(1, phase * 1.4) * Math.PI) - 90 * Math.max(0, phase - 0.65), 1);
        const soc = roundTo(76.5 - phase * 2.5, 1);
        // CellDelta climbs past 80 mV limit between i=36 (0.72s) and i=72 (1.44s), peak 136 mV
        const cellDelta = Math.round(22 + 18 * phase + 104 * thermalSpike);
        const alive = i % 16;

        const bPack = new Array(8).fill(0);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "PackVoltage_V"), volt);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "PackCurrent_A"), curr);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "SoC_Pct"), soc);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "CellDelta_mV"), cellDelta);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "AliveCounter"), alive);
        lines.push(`${t.toFixed(4)} 1 100 Rx d 8 ${bPack.map(fmtByteHex).join(" ")}`);

        // Inverter every 20ms (+0.004s offset)
        const rpm = Math.round(2600 + 6200 * Math.sin(Math.min(1, phase * 1.25) * Math.PI) - 1600 * thermalSpike);
        const trq = roundTo(140 + 255 * Math.sin(Math.min(1, phase * 1.35) * Math.PI) - 145 * thermalSpike, 1);
        const invT = Math.round(52 + 26 * phase + 18 * thermalSpike);
        const ripple = roundTo(3.2 + 4.8 * thermalSpike + Math.abs(Math.sin(i)) * 1.2, 1);
        const bInv = new Array(8).fill(0);
        encodeSignalIntoBytes(bInv, sigBy(mInv, "MotorRPM"), rpm);
        encodeSignalIntoBytes(bInv, sigBy(mInv, "TorqueNm"), trq);
        encodeSignalIntoBytes(bInv, sigBy(mInv, "InverterTemp_C"), invT);
        encodeSignalIntoBytes(bInv, sigBy(mInv, "DCBusRipple_V"), ripple);
        lines.push(`${(t + 0.004).toFixed(4)} 1 214 Rx d 8 ${bInv.map(fmtByteHex).join(" ")}`);

        // Thermal matrix every 40ms (even i)
        if (i % 2 === 0) {
          const thIdx = i / 2;
          // CellMaxTemp climbs from 38C past 58C limit up to 74C
          const maxT = Math.round(38 + 8 * phase + 31 * thermalSpike);
          const minT = Math.round(31 + 4 * phase + 5 * thermalSpike);
          const flow = roundTo(8.4 + 10.6 * thermalSpike, 1);
          const thState = maxT > 64 ? 2 : maxT > 55 ? 1 : 0;
          const bTh = new Array(8).fill(0);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CellMaxTemp_C"), maxT);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CellMinTemp_C"), minT);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CoolantFlow_Lpm"), flow);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "ThermalState"), thState);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "AliveCounter_Th"), thIdx % 16);
          let crc = calcCrc8SaeJ1850(bTh, 7);
          if (thIdx === 24) crc ^= 0x5a; // Single EMI CRC error at t=0.968s
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CRC8_Thermal"), crc);
          lines.push(`${(t + 0.008).toFixed(4)} 1 104 Rx d 8 ${bTh.map(fmtByteHex).join(" ")}`);
        }
      }
      return lines.join("\n");
    }

    if (presetId === "adas_radar_fd") {
      const dbc = parseDbcModel(PRESET_DBC_ADAS_FD).messages;
      const mRad = dbc.get(0x320);
      const mEgo = dbc.get(0x324);
      const sigBy = (msg, name) => msg.signals.find((s) => s.name === name);
      let rc = 0;

      for (let i = 0; i < 80; i++) {
        const t = roundTo(i * 0.02, 4);
        const phase = i / 79;

        // Ego dynamics every 20ms
        const vEgo = roundTo(108.0 - 44.0 * Math.pow(Math.max(0, phase - 0.35) / 0.65, 1.3), 2);
        const yaw = roundTo(0.8 * Math.sin(phase * 4.5), 2);
        const steer = roundTo(3.6 * Math.sin(phase * 4.5), 1);
        const brakeP = roundTo(phase > 0.38 ? Math.min(82, (phase - 0.38) * 145) : 0, 1);
        const bEgo = new Array(8).fill(0);
        encodeSignalIntoBytes(bEgo, sigBy(mEgo, "VehicleSpeed_kph"), vEgo);
        encodeSignalIntoBytes(bEgo, sigBy(mEgo, "YawRate_dps"), yaw);
        encodeSignalIntoBytes(bEgo, sigBy(mEgo, "SteerAngle_deg"), steer);
        encodeSignalIntoBytes(bEgo, sigBy(mEgo, "BrakePressure_bar"), brakeP);
        lines.push(`${(t + 0.003).toFixed(4)} 1 324 Rx d 8 ${bEgo.map(fmtByteHex).join(" ")}`);

        // Radar CAN-FD 16B: drop frames i=28,29 (gap 60ms) and i=56 (gap 40ms)
        if (i === 28 || i === 29 || i === 56) {
          rc = (rc + 1) % 16;
          continue;
        }
        // Inject Rolling Counter jump at i=46 and stuck counter at i=63
        if (i === 46) rc = (rc + 4) % 16;
        const usedRc = i === 63 ? ((rc + 15) % 16) : rc;

        const dist = roundTo(54.0 - 34.5 * Math.sin(Math.min(1, phase * 1.1) * (Math.PI / 2)), 1);
        const relSpd = roundTo(-38.0 * (1 - phase * 0.72), 1);
        const accel = roundTo(phase > 0.35 ? -6.8 * Math.sin(((phase - 0.35) / 0.65) * Math.PI) : -0.4, 2);
        const aebBar = roundTo(phase > 0.36 ? Math.min(95, (phase - 0.36) * 165) : 0, 1);
        const conf = Math.round(98 - (i >= 44 && i <= 50 ? 22 : 0));
        const latOff = roundTo(0.15 * Math.cos(phase * 3.2), 2);
        const radTemp = Math.round(47 + 4 * phase);

        const bRad = new Array(16).fill(0);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "TargetDist_m"), dist);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "RelSpeed_kph"), relSpd);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "TargetAccel_mps2"), accel);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "AEB_BrakeReq_bar"), aebBar);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "ObjConfidence_Pct"), conf);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "LateralOff_m"), latOff);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "RadarTemp_C"), radTemp);
        encodeSignalIntoBytes(bRad, sigBy(mRad, "RollingCounter"), usedRc);
        let crc = calcCrc8SaeJ1850(bRad, 15);
        if (i === 52 || i === 68) crc ^= 0xa5; // Inject 2 CRC faults
        encodeSignalIntoBytes(bRad, sigBy(mRad, "CRC8_Radar"), crc);
        lines.push(`${t.toFixed(4)} CANFD 1 Rx 320 1 0 a 16 ${bRad.map(fmtByteHex).join(" ")}`);
        rc = (usedRc + 1) % 16;
      }
      return lines.join("\n");
    }

    // Preset 3: ice_hev_accel (0 faults, crisp WOT gear shifts)
    const dbc = parseDbcModel(PRESET_DBC_HEV_ACCEL).messages;
    const mEcm = dbc.get(0x0c8);
    const mTcu = dbc.get(0x140);
    const sigBy = (msg, name) => msg.signals.find((s) => s.name === name);

    for (let i = 0; i < 80; i++) {
      const t = roundTo(i * 0.02, 4);
      const phase = i / 79;
      const gear = phase < 0.28 ? 1 : phase < 0.56 ? 2 : phase < 0.82 ? 3 : 4;
      const gearLocal = gear === 1 ? phase / 0.28 : gear === 2 ? (phase - 0.28) / 0.28 : gear === 3 ? (phase - 0.56) / 0.26 : (phase - 0.82) / 0.18;
      const rpm = roundTo(1800 + (gear === 1 ? 4300 : 3400) * gearLocal + gear * 260, 2);
      const throttle = roundTo(phase < 0.08 ? 14 + phase * 950 : 96.0, 1);
      const boost = roundTo(104 + 128 * Math.min(1, phase * 2.2) - (gearLocal < 0.08 && gear > 1 ? 18 : 0), 1);
      const coolT = Math.round(88 + 4.5 * phase);
      const fuel = roundTo(4.2 + 34.5 * Math.min(1, phase * 1.6), 2);
      const speed = roundTo(4.0 + 102.0 * Math.pow(phase, 0.92), 2);
      const torque = roundTo(420 - gear * 46 + 38 * Math.sin(gearLocal * Math.PI), 1);
      const soc = roundTo(64.5 - phase * 1.5, 1);

      const bEcm = new Array(8).fill(0);
      encodeSignalIntoBytes(bEcm, sigBy(mEcm, "EngineRPM"), rpm);
      encodeSignalIntoBytes(bEcm, sigBy(mEcm, "ThrottlePos_Pct"), throttle);
      encodeSignalIntoBytes(bEcm, sigBy(mEcm, "BoostPress_kPa"), boost);
      encodeSignalIntoBytes(bEcm, sigBy(mEcm, "CoolantTemp_C"), coolT);
      encodeSignalIntoBytes(bEcm, sigBy(mEcm, "FuelRate_Lph"), fuel);
      lines.push(`${t.toFixed(4)} 1 0C8 Rx d 8 ${bEcm.map(fmtByteHex).join(" ")}`);

      const bTcu = new Array(8).fill(0);
      encodeSignalIntoBytes(bTcu, sigBy(mTcu, "VehicleSpeed_kph"), speed);
      encodeSignalIntoBytes(bTcu, sigBy(mTcu, "TorqueNm"), torque);
      encodeSignalIntoBytes(bTcu, sigBy(mTcu, "GearActual"), gear);
      encodeSignalIntoBytes(bTcu, sigBy(mTcu, "SoC_Pct"), soc);
      lines.push(`${(t + 0.005).toFixed(4)} 1 140 Rx d 8 ${bTcu.map(fmtByteHex).join(" ")}`);
    }
    return lines.join("\n");
  }

  const PRESETS = [
    {
      id: "ev_bms_thermal",
      bus_rate_label: "500 kbps CAN 2.0B",
      bus_bps: 500000,
      name_en: "EV BMS Overtemp & Cell Delta Fault",
      name_zh: "EV BMS 电池组过温 + 单节压差告警",
      badge_en: "FAULT CAPTURE",
      badge_zh: "热失控预警抓包",
      summary_en: "800V pack high-C discharge with CellMaxTemp_C > 58 C, CellDelta_mV > 80 mV & 1 EMI CRC fault",
      summary_zh: "800V 平台大倍率放电工况：检出单体过温(>58°C)、单节压差越界(>80mV)与 1 次 EMI CRC 校验错",
      dbc: PRESET_DBC_EV_BMS,
      default_signals: [
        "BMS_Pack_Telemetry.PackVoltage_V",
        "BMS_Thermal_Matrix.CellMaxTemp_C",
        "BMS_Pack_Telemetry.CellDelta_mV",
        "Inverter_Drive_State.MotorRPM",
        "Inverter_Drive_State.TorqueNm",
      ],
      getLog: () => generatePresetLog("ev_bms_thermal"),
    },
    {
      id: "adas_radar_fd",
      bus_rate_label: "500k / 2M CAN-FD",
      bus_bps: 2000000,
      name_en: "ADAS Radar CAN-FD Drop & Counter Fault",
      name_zh: "ADAS 前雷达 CAN-FD 丢帧与计数器错",
      badge_en: "CAN-FD 16B",
      badge_zh: "CAN-FD 丢帧审计",
      summary_en: "16-byte CAN-FD AEB approach with dropped frames (60ms gap), RollingCounter jump/stuck & CRC-8 mismatch",
      summary_zh: "16 字节 CAN-FD 紧急制动跟车：检出周期超差丢帧(60ms)、RollingCounter 跳变/卡死与 CRC-8 失配",
      dbc: PRESET_DBC_ADAS_FD,
      default_signals: [
        "ADAS_Radar_Obj0.TargetDist_m",
        "ADAS_Radar_Obj0.AEB_BrakeReq_bar",
        "ADAS_Ego_Dynamics.VehicleSpeed_kph",
        "ADAS_Radar_Obj0.RelSpeed_kph",
        "ADAS_Radar_Obj0.RollingCounter",
      ],
      getLog: () => generatePresetLog("adas_radar_fd"),
    },
    {
      id: "ice_hev_accel",
      bus_rate_label: "500 kbps CAN 2.0B",
      bus_bps: 500000,
      name_en: "HEV Powertrain WOT Acceleration (Clean)",
      name_zh: "混动动力总成全油门急加速（正常基线）",
      badge_en: "NOMINAL 0 FAULT",
      badge_zh: "全绿健康基线",
      summary_en: "2.0T DHT 0-100 km/h full-throttle acceleration with 4-speed shift steps and 0 bus errors",
      summary_zh: "2.0T 混动全油门弹射加速：4 挡换挡阶梯清晰、增压与扭矩耦合正常，全帧 0 故障基线",
      dbc: PRESET_DBC_HEV_ACCEL,
      default_signals: [
        "ECM_Engine_Status.EngineRPM",
        "TCU_Driveline.VehicleSpeed_kph",
        "TCU_Driveline.TorqueNm",
        "ECM_Engine_Status.BoostPress_kPa",
        "ECM_Engine_Status.ThrottlePos_Pct",
      ],
      getLog: () => generatePresetLog("ice_hev_accel"),
    },
  ];

  const DEFAULT_DBC = PRESET_DBC_EV_BMS;
  const DEFAULT_LOG = generatePresetLog("ev_bms_thermal");

  /**
   * Full Bus Decode + Timing/Counter/CRC/Range Fault Audit + Signal Time-Series Indexing
   */
  function analyzeCapture({ dbcText, logText, framesInput, busBps = 500000 }) {
    const model = parseDbcModel(dbcText || DEFAULT_DBC);
    const dbcMap = model.messages;
    const rawFrames = Array.isArray(framesInput) ? framesInput : parseCanLogLines(logText || DEFAULT_LOG);

    const decodedFrames = [];
    const signalSeries = new Map(); // key = "Msg.Sig" -> { key, msgName, canId, canIdHex, sigName, unit, min, max, byte_order, points: [{t, v, raw, fault, frameIdx}], stats }
    const lastTsById = new Map();
    const lastCounterByKey = new Map();
    const idSummary = new Map();

    let unknownFrames = 0;
    let rangeViolations = 0;
    let frameDrops = 0;
    let counterErrors = 0;
    let crcErrors = 0;
    let totalBitsOnWire = 0;
    let fdFramesCount = 0;

    const faultEvents = [];
    const rawFaultTimes = [];

    for (let idx = 0; idx < rawFrames.length; idx++) {
      const fr = rawFrames[idx];
      const isFd = Boolean(fr.is_fd) || fr.dlc > 8;
      if (isFd) fdFramesCount++;
      totalBitsOnWire += (isFd ? 62 : 47) + fr.dlc * 8;

      const msg = dbcMap.get(fr.can_id);
      const prevTs = lastTsById.get(fr.can_id);
      const dtMs = prevTs !== undefined ? roundTo((fr.timestamp_s - prevTs) * 1000, 2) : null;
      lastTsById.set(fr.can_id, fr.timestamp_s);

      if (!msg) {
        unknownFrames++;
        continue;
      }

      if (!idSummary.has(fr.can_id)) {
        idSummary.set(fr.can_id, {
          can_id: fr.can_id,
          can_id_hex: msg.can_id_hex,
          name: msg.name,
          dlc: msg.dlc,
          is_fd: msg.is_fd || isFd,
          cycle_ms: msg.cycle_ms,
          sender: msg.sender,
          count: 0,
          fault_count: 0,
          last_bytes: fr.bytes,
        });
      }
      const idStat = idSummary.get(fr.can_id);
      idStat.count++;
      idStat.last_bytes = fr.bytes;

      const frameFlags = [];
      const faultBytes = new Set();

      // 1. Cycle timeout / dropped frame audit
      if (msg.cycle_ms > 0 && dtMs !== null && dtMs > msg.cycle_ms * 1.65) {
        frameDrops++;
        frameFlags.push({ type: "DROP", detail: `dt=${dtMs}ms > ${roundTo(msg.cycle_ms * 1.65, 1)}ms` });
        faultEvents.push({
          frame_index: idx,
          timestamp_s: fr.timestamp_s,
          can_id_hex: msg.can_id_hex,
          message: msg.name,
          fault_type: "FRAME_DROP",
          detail: `Cycle gap ${dtMs} ms (nominal ${msg.cycle_ms} ms)`,
        });
        rawFaultTimes.push({ t: fr.timestamp_s, type: "DROP" });
      }

      // 2. Decode all signals + check range, rolling counter, and CRC-8
      const signalsOut = {};
      for (const sig of msg.signals) {
        const raw = extractSignalRaw(fr.bytes, sig);
        const phys = roundTo(raw * sig.factor + sig.offset, 4);
        const hasBounds = sig.min !== 0 || sig.max !== 0;
        const outOfRange = hasBounds && (phys < sig.min || phys > sig.max);
        let sigFault = null;

        if (outOfRange) {
          rangeViolations++;
          sigFault = "RANGE";
          frameFlags.push({ type: "RANGE", signal: sig.name, detail: `${sig.name}=${phys}${sig.unit} [${sig.min}|${sig.max}]` });
          faultEvents.push({
            frame_index: idx,
            timestamp_s: fr.timestamp_s,
            can_id_hex: msg.can_id_hex,
            message: msg.name,
            signal: sig.name,
            fault_type: "RANGE_VIOLATION",
            detail: `${phys}${sig.unit} outside [${sig.min}, ${sig.max}]`,
          });
          rawFaultTimes.push({ t: fr.timestamp_s, type: "RANGE" });
          for (const bp of getSignalBitPositions(sig)) faultBytes.add(bp.byteIdx);
        }

        // Rolling Counter / Alive Counter check
        if (/(rolling|alive).*counter|counter/i.test(sig.name) && sig.length <= 8) {
          const cKey = `${msg.can_id}:${sig.name}`;
          const mod = 1 << sig.length;
          const prevC = lastCounterByKey.get(cKey);
          if (prevC !== undefined) {
            const expected = (prevC + 1) % mod;
            if (raw !== expected) {
              counterErrors++;
              sigFault = "COUNTER";
              frameFlags.push({ type: "COUNTER", signal: sig.name, detail: `${sig.name} ${prevC}->${raw} (exp ${expected})` });
              faultEvents.push({
                frame_index: idx,
                timestamp_s: fr.timestamp_s,
                can_id_hex: msg.can_id_hex,
                message: msg.name,
                signal: sig.name,
                fault_type: "COUNTER_ERROR",
                detail: `Sequence discontinuity ${prevC} -> ${raw} (expected ${expected})`,
              });
              rawFaultTimes.push({ t: fr.timestamp_s, type: "COUNTER" });
              for (const bp of getSignalBitPositions(sig)) faultBytes.add(bp.byteIdx);
            }
          }
          lastCounterByKey.set(cKey, raw);
        }

        // CRC-8 SAE J1850 check (assumes CRC byte is the last byte of payload)
        if (/^crc8|crc_?8|checksum/i.test(sig.name) && sig.length === 8 && fr.bytes.length >= 2) {
          const crcByteIdx = Math.floor(sig.start_bit / 8);
          if (crcByteIdx === fr.bytes.length - 1) {
            const expectedCrc = calcCrc8SaeJ1850(fr.bytes, fr.bytes.length - 1);
            if ((raw & 0xff) !== expectedCrc) {
              crcErrors++;
              sigFault = "CRC";
              frameFlags.push({ type: "CRC", signal: sig.name, detail: `CRC 0x${fmtByteHex(raw)} != exp 0x${fmtByteHex(expectedCrc)}` });
              faultEvents.push({
                frame_index: idx,
                timestamp_s: fr.timestamp_s,
                can_id_hex: msg.can_id_hex,
                message: msg.name,
                signal: sig.name,
                fault_type: "CRC_MISMATCH",
                detail: `Received 0x${fmtByteHex(raw)}, SAE-J1850 expected 0x${fmtByteHex(expectedCrc)}`,
              });
              rawFaultTimes.push({ t: fr.timestamp_s, type: "CRC" });
              faultBytes.add(crcByteIdx);
            }
          }
        }

        const enumText = sig.values && sig.values[String(raw)] ? sig.values[String(raw)] : null;
        signalsOut[sig.name] = {
          raw,
          value: phys,
          unit: sig.unit,
          enum_label: enumText,
          byte_order: sig.byte_order,
          out_of_range: outOfRange,
          fault: sigFault,
        };

        // Append to time series
        const sKey = `${msg.name}.${sig.name}`;
        if (!signalSeries.has(sKey)) {
          signalSeries.set(sKey, {
            key: sKey,
            msgName: msg.name,
            canId: msg.can_id,
            canIdHex: msg.can_id_hex,
            sigName: sig.name,
            unit: sig.unit,
            minBound: sig.min,
            maxBound: sig.max,
            hasBounds,
            byte_order: sig.byte_order,
            points: [],
            minVal: Infinity,
            maxVal: -Infinity,
            sumVal: 0,
            faultCount: 0,
          });
        }
        const ser = signalSeries.get(sKey);
        ser.points.push({
          t: fr.timestamp_s,
          v: phys,
          raw,
          fault: sigFault,
          frameIdx: decodedFrames.length,
        });
        if (phys < ser.minVal) ser.minVal = phys;
        if (phys > ser.maxVal) ser.maxVal = phys;
        ser.sumVal += phys;
        if (sigFault) ser.faultCount++;
      }

      if (frameFlags.length > 0) idStat.fault_count++;

      decodedFrames.push({
        seq: decodedFrames.length + 1,
        timestamp_s: fr.timestamp_s,
        dt_ms: dtMs,
        channel: fr.channel || 1,
        dir: fr.dir || "Rx",
        can_id: fr.can_id,
        can_id_hex: msg.can_id_hex,
        message: msg.name,
        is_fd: isFd,
        dlc: fr.dlc,
        bytes: fr.bytes,
        hex_payload: fr.bytes.map(fmtByteHex).join(" "),
        signals: signalsOut,
        flags: frameFlags,
        has_fault: frameFlags.length > 0,
        fault_bytes: Array.from(faultBytes),
      });
    }

    // Merge nearby fault timestamps into continuous highlight spans for oscilloscope overlay
    rawFaultTimes.sort((a, b) => a.t - b.t);
    const faultSpans = [];
    for (const ft of rawFaultTimes) {
      const last = faultSpans[faultSpans.length - 1];
      if (last && ft.t - last.tEnd <= 0.085) {
        last.tEnd = Math.max(last.tEnd, ft.t + 0.02);
        if (!last.types.includes(ft.type)) last.types.push(ft.type);
      } else {
        faultSpans.push({
          tStart: Math.max(0, roundTo(ft.t - 0.015, 4)),
          tEnd: roundTo(ft.t + 0.025, 4),
          types: [ft.type],
        });
      }
    }

    const tMin = decodedFrames.length ? decodedFrames.reduce((m, f) => Math.min(m, f.timestamp_s), Infinity) : 0;
    const tMax = decodedFrames.length ? decodedFrames.reduce((m, f) => Math.max(m, f.timestamp_s), -Infinity) : 0;
    const spanS = Number.isFinite(tMax - tMin) ? (tMax - tMin) : 0;
    const durationS = spanS > 0.0001 ? spanS : Math.max(0.05, rawFrames.length * 0.01);
    const fps = roundTo(rawFrames.length / durationS, 1);
    const busLoadPct = roundTo(Math.min(100, (totalBitsOnWire / (durationS * busBps)) * 100), 2);

    const seriesList = Array.from(signalSeries.values()).map((s) => ({
      ...s,
      avgVal: s.points.length ? roundTo(s.sumVal / s.points.length, 3) : 0,
      minVal: s.points.length ? roundTo(s.minVal, 3) : 0,
      maxVal: s.points.length ? roundTo(s.maxVal, 3) : 0,
    }));

    const out = {
      parser: "ISO 11898-1/2 CAN & CAN-FD Bit-Exact Decoder + Diagnostics",
      dbc_model: model,
      dbc_messages_loaded: dbcMap.size,
      total_frames_parsed: rawFrames.length,
      decoded_frames_count: decodedFrames.length,
      fd_frames_count: fdFramesCount,
      unknown_id_frames: unknownFrames,
      duration_s: roundTo(durationS, 4),
      t_min: tMin,
      t_max: tMax,
      frame_rate_fps: fps,
      bus_load_pct: busLoadPct,
      range_violations: rangeViolations,
      frame_drops: frameDrops,
      counter_errors: counterErrors,
      crc_errors: crcErrors,
      total_faults: rangeViolations + frameDrops + counterErrors + crcErrors,
      fault_spans: faultSpans,
      fault_events: faultEvents,
      id_summaries: Array.from(idSummary.values()).sort((a, b) => a.can_id - b.can_id),
      signal_series: seriesList,
      decoded_frames: decodedFrames,
    };
    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_DECODE__ = out;
    return out;
  }

  // Backward-compatible wrapper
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
    return analyzeCapture({ dbcText, logText });
  }

  function diffCanLogs(payload) {
    const cfg = safeJsonParse(payload) || {};
    const dbc = cfg.dbc || PRESET_DBC_EV_BMS;
    const baseLog = cfg.baseline_log || (() => {
      // Synthesize healthy EV baseline for comparison against fault capture
      const m = parseDbcModel(dbc).messages;
      const mPack = m.get(0x100);
      const mTh = m.get(0x104);
      const mInv = m.get(0x214);
      const sigBy = (msg, name) => msg.signals.find((s) => s.name === name);
      const ls = [];
      for (let i = 0; i < 45; i++) {
        const t = roundTo(i * 0.02, 4);
        const p = i / 44;
        const bPack = new Array(8).fill(0);
        encodeSignalIntoBytes(bPack, sigBy(mPack, "PackVoltage_V"), roundTo(784 - 16 * Math.sin(p * Math.PI), 1));
        encodeSignalIntoBytes(bPack, sigBy(mPack, "PackCurrent_A"), roundTo(90 + 210 * Math.sin(p * Math.PI), 1));
        encodeSignalIntoBytes(bPack, sigBy(mPack, "SoC_Pct"), roundTo(76.5 - p * 1.5, 1));
        encodeSignalIntoBytes(bPack, sigBy(mPack, "CellDelta_mV"), Math.round(20 + 12 * p));
        encodeSignalIntoBytes(bPack, sigBy(mPack, "AliveCounter"), i % 16);
        ls.push(`${t.toFixed(4)} 1 100 Rx d 8 ${bPack.map(fmtByteHex).join(" ")}`);
        const bInv = new Array(8).fill(0);
        encodeSignalIntoBytes(bInv, sigBy(mInv, "MotorRPM"), Math.round(2600 + 5200 * Math.sin(p * Math.PI)));
        encodeSignalIntoBytes(bInv, sigBy(mInv, "TorqueNm"), roundTo(140 + 220 * Math.sin(p * Math.PI), 1));
        encodeSignalIntoBytes(bInv, sigBy(mInv, "InverterTemp_C"), Math.round(50 + 14 * p));
        encodeSignalIntoBytes(bInv, sigBy(mInv, "DCBusRipple_V"), roundTo(3.0 + 1.1 * p, 1));
        ls.push(`${(t + 0.004).toFixed(4)} 1 214 Rx d 8 ${bInv.map(fmtByteHex).join(" ")}`);
        if (i % 2 === 0) {
          const bTh = new Array(8).fill(0);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CellMaxTemp_C"), Math.round(37 + 7 * p));
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CellMinTemp_C"), Math.round(31 + 4 * p));
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CoolantFlow_Lpm"), 8.6);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "ThermalState"), 0);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "AliveCounter_Th"), (i / 2) % 16);
          encodeSignalIntoBytes(bTh, sigBy(mTh, "CRC8_Thermal"), calcCrc8SaeJ1850(bTh, 7));
          ls.push(`${(t + 0.008).toFixed(4)} 1 104 Rx d 8 ${bTh.map(fmtByteHex).join(" ")}`);
        }
      }
      return ls.join("\n");
    })();
    const candLog = cfg.candidate_log || DEFAULT_LOG;

    const baseRes = analyzeCapture({ dbcText: dbc, logText: baseLog });
    const candRes = analyzeCapture({ dbcText: dbc, logText: candLog });

    const sBase = new Map(baseRes.signal_series.map((s) => [s.key, s]));
    const sCand = new Map(candRes.signal_series.map((s) => [s.key, s]));
    const allKeys = Array.from(new Set([...sBase.keys(), ...sCand.keys()])).sort();
    const drifts = [];
    for (const k of allKeys) {
      const a = sBase.get(k);
      const b = sCand.get(k);
      const baseMean = a ? a.avgVal : null;
      const candMean = b ? b.avgVal : null;
      const deltaMean = baseMean !== null && candMean !== null ? roundTo(candMean - baseMean, 4) : null;
      const pctDelta = baseMean !== null && Math.abs(baseMean) > 1e-6 && deltaMean !== null
        ? roundTo((deltaMean / Math.abs(baseMean)) * 100, 1)
        : null;
      drifts.push({
        signal: k,
        unit: (b || a)?.unit || "",
        baseline_mean: baseMean,
        candidate_mean: candMean,
        baseline_max: a ? a.maxVal : null,
        candidate_max: b ? b.maxVal : null,
        delta_mean: deltaMean,
        pct_delta: pctDelta,
        candidate_faults: b ? b.faultCount : 0,
        changed: deltaMean !== null ? Math.abs(deltaMean) > 1e-4 : true,
      });
    }

    return {
      mode: "Deterministic CAN Log Physical Signal Regression Diff",
      baseline_frames: baseRes.decoded_frames_count,
      candidate_frames: candRes.decoded_frames_count,
      baseline_faults: baseRes.total_faults,
      candidate_faults: candRes.total_faults,
      signals_compared: drifts.length,
      changed_signals_count: drifts.filter((d) => d.changed).length,
      signal_diffs: drifts,
    };
  }

  // Calibration Spreadsheet Formula DAG Auditor (3-color DFS)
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

    const rangeRe = /(?:([A-Za-z0-9_]+)!)?\$?([A-Za-z]{1,3})\$?(\d+)\s*:\s*\$?([A-Za-z]{1,3})\$?(\d+)/g;
    let m;
    const stripped = s.replace(rangeRe, (_, sh, c1, r1, c2, r2) => {
      const pfx = sh ? `${sh}!` : "";
      for (const cell of expandRange(pfx, c1, Number(r1), c2, Number(r2))) refs.add(cell);
      return " ";
    });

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
    if (Array.isArray(payload)) {
      cells = {};
      for (const item of payload) {
        if (item && item.cell) cells[String(item.cell).trim().toUpperCase()] = String(item.formula ?? item.expr ?? "");
      }
    }
    if (!cells || Object.keys(cells).length === 0) {
      cells = {
        A1: "768.4",
        A2: "412.5",
        B1: "=A1*A2/1000",
        B2: "=B1+C1*0.12",
        C1: "=D1*0.95",
        D1: "=B2/1.8",
        E1: "=SUM(A1:A2)+INDIRECT(\"B1\")",
        F1: "=B1*1.04",
      };
    }

    const adj = new Map();
    const edges = [];
    const volatileAlerts = [];
    const danglingRefs = [];
    const definedKeys = new Set(Object.keys(cells));

    for (const [cellId, expr] of Object.entries(cells)) {
      const { refs, volatileFns } = parseFormulaRefs(expr);
      adj.set(cellId, refs);
      for (const r of refs) {
        edges.push({ from: cellId, to: r });
        if (!definedKeys.has(r)) danglingRefs.push({ from: cellId, missing_target: r });
      }
      if (volatileFns.length > 0) {
        volatileAlerts.push({ cell: cellId, functions: volatileFns });
      }
    }

    // Tarjan Strongly Connected Components to catch EVERY node in shared / intersecting cycles
    const indexMap = new Map();
    const lowlinkMap = new Map();
    const onStack = new Set();
    const tarjanStack = [];
    let nextIdx = 0;
    const sccs = [];

    function strongConnect(v) {
      indexMap.set(v, nextIdx);
      lowlinkMap.set(v, nextIdx);
      nextIdx++;
      tarjanStack.push(v);
      onStack.add(v);
      for (const w of adj.get(v) || []) {
        if (!adj.has(w)) continue;
        if (!indexMap.has(w)) {
          strongConnect(w);
          lowlinkMap.set(v, Math.min(lowlinkMap.get(v), lowlinkMap.get(w)));
        } else if (onStack.has(w)) {
          lowlinkMap.set(v, Math.min(lowlinkMap.get(v), indexMap.get(w)));
        }
      }
      if (lowlinkMap.get(v) === indexMap.get(v)) {
        const comp = [];
        let w;
        do {
          w = tarjanStack.pop();
          onStack.delete(w);
          comp.push(w);
        } while (w !== v);
        if (comp.length > 1 || (comp.length === 1 && (adj.get(comp[0]) || []).includes(comp[0]))) {
          sccs.push(comp.reverse());
        }
      }
    }

    for (const k of adj.keys()) {
      if (!indexMap.has(k)) strongConnect(k);
    }

    const cycles = sccs.map((comp) => [...comp, comp[0]]);
    const cycNodes = new Set(sccs.flat());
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
      auditor: "Deterministic Calibration Formula DAG Auditor (3-Color DFS)",
      total_cells: definedKeys.size,
      formula_edges: edges.length,
      is_acyclic_dag: cycles.length === 0,
      cycles_detected_count: cycles.length,
      cycles: cycles.map((c) => c.join(" -> ")),
      cycle_nodes: Array.from(cycNodes),
      edges,
      nodes: Array.from(definedKeys),
      max_acyclic_depth: maxDepth,
      volatile_formula_alerts: volatileAlerts,
      dangling_references_count: danglingRefs.length,
      dangling_references: danglingRefs.slice(0, 12),
    };
    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_DAG__ = out;
    return out;
  }

  /**
   * Build RFC-4180 Wide-Table Physical Signal CSV directly from analysis object or payload
   */
  function buildSignalsCsv(analysis) {
    const decoded = analysis && Array.isArray(analysis.decoded_frames) ? analysis : decodeCanFrames(analysis);
    const sigCols = [];
    const seen = new Set();
    for (const fr of decoded.decoded_frames) {
      for (const [sName, sObj] of Object.entries(fr.signals)) {
        const colKey = `${fr.message}.${sName}`;
        if (!seen.has(colKey)) {
          seen.add(colKey);
          sigCols.push({ key: colKey, header: sObj.unit ? `${colKey}[${sObj.unit}]` : colKey, msg: fr.message, name: sName });
        }
      }
    }

    const escCsv = (val) => {
      const s = String(val ?? "");
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const headerLine = ["timestamp_s", "can_id_hex", "frame_type", "message", "audit_flags", ...sigCols.map((c) => escCsv(c.header))].join(",");
    const rows = decoded.decoded_frames.map((fr) => {
      const flagStr = (fr.flags || []).map((f) => f.type).join("|") || "OK";
      const vals = sigCols.map((c) => (fr.message === c.msg && fr.signals[c.name] !== undefined ? fr.signals[c.name].value : ""));
      return [fr.timestamp_s, fr.can_id_hex, fr.is_fd ? "CANFD" : "CAN", escCsv(fr.message), flagStr, ...vals].join(",");
    });
    const csv = [headerLine, ...rows].join("\n") + "\n";

    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_CSV__ = csv;
    return {
      format: "RFC-4180 Wide-Table Physical CAN Signal CSV",
      rows_exported: rows.length,
      signal_columns: sigCols.length,
      csv_bytes: new TextEncoder().encode(csv).length,
      csv_preview: csv,
    };
  }

  function exportSignalsCsv(payload) {
    return buildSignalsCsv(payload);
  }

  /**
   * Build structured Bus Fault Diagnostics Audit JSON Report
   */
  function buildFaultAuditReport(analysis, meta = {}) {
    const a = analysis || analyzeCapture({});
    return {
      schema: "KOVA_CAN_BUS_FAULT_AUDIT_V2",
      generated_at_utc: new Date().toISOString(),
      source_capture: meta.captureName || "local_capture",
      bus_rate_label: meta.busRate || "500 kbps CAN 2.0B",
      summary: {
        dbc_messages: a.dbc_messages_loaded,
        total_frames: a.total_frames_parsed,
        decoded_frames: a.decoded_frames_count,
        can_fd_frames: a.fd_frames_count,
        unknown_id_frames: a.unknown_id_frames,
        duration_s: a.duration_s,
        frame_rate_fps: a.frame_rate_fps,
        bus_load_pct: a.bus_load_pct,
        total_faults: a.total_faults,
        range_violations: a.range_violations,
        frame_drops: a.frame_drops,
        counter_errors: a.counter_errors,
        crc_errors: a.crc_errors,
      },
      fault_spans: a.fault_spans,
      fault_events: a.fault_events,
      signal_statistics: a.signal_series.map((s) => ({
        signal: s.key,
        can_id_hex: s.canIdHex,
        unit: s.unit,
        byte_order: s.byte_order,
        samples: s.points.length,
        min: s.minVal,
        max: s.maxVal,
        avg: s.avgVal,
        bounds: s.hasBounds ? [s.minBound, s.maxBound] : null,
        fault_count: s.faultCount,
      })),
      outbound_upload_bytes: 0,
    };
  }

  /**
   * Safe client-side file download with DOM-attached <a> and 15,000ms ObjectURL retention
   */
  function triggerArtifactDownload(filename, textOrBytes, mimeType = "application/octet-stream") {
    if (typeof document === "undefined" || typeof URL === "undefined") {
      return { filename, bytes: 0, ok: false };
    }
    const payload = textOrBytes instanceof Uint8Array ? textOrBytes : String(textOrBytes ?? "");
    const blob = new Blob([payload], { type: mimeType });
    const bytes = blob.size;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.position = "fixed";
    a.style.left = "-9999px";
    a.style.top = "-9999px";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try { a.remove(); } catch {}
    }, 250);
    setTimeout(() => {
      try { URL.revokeObjectURL(url); } catch {}
    }, 15000);
    return { filename, bytes, mimeType, ok: true };
  }

  const API = {
    DEFAULT_DBC,
    DEFAULT_LOG,
    PRESETS,
    calcCrc8SaeJ1850,
    getSignalBitPositions,
    extractSignalRaw,
    encodeSignalIntoBytes,
    parseDbc,
    parseDbcModel,
    serializeDbc,
    buildBitMatrix,
    parseCanLogLines,
    parseBlfBinary,
    analyzeCapture,
    decodeCanFrames,
    diffCanLogs,
    auditFormulaDag,
    buildSignalsCsv,
    exportSignalsCsv,
    buildFaultAuditReport,
    triggerArtifactDownload,
  };

  root.KovaCanEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : window);
