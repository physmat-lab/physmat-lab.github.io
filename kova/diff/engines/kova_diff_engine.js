/**
 * Kova Diff — Deterministic Offline Contract Clause/Word LCS Diff & SHA-256 Provenance Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(String(str || ""));
    const s = unescape(encodeURIComponent(String(str || "")));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
    return arr;
  }

  function sha256Sync(str) {
    const msg = utf8Bytes(str);
    const bitLen = msg.length * 8;
    const padLen = ((msg.length + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(msg);
    buf[msg.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(padLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, "0")).join("");
  }

  async function sha256Async(str) {
    try {
      if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
        const dig = await crypto.subtle.digest("SHA-256", utf8Bytes(str));
        return Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
      // deterministic pure-JS fallback
    }
    return sha256Sync(str);
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function round2(n) {
    return Number.isFinite(Number(n)) ? Math.round(Number(n) * 100) / 100 : 0;
  }

  function parsePair(payloadText) {
    const raw = String(payloadText || "").trim();
    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        return {
          title_a: String(obj.title_a || "Original Draft (v1)"),
          title_b: String(obj.title_b || "Counterparty Redline (v2)"),
          doc_a: String(obj.doc_a ?? obj.original ?? ""),
          doc_b: String(obj.doc_b ?? obj.revised ?? ""),
        };
      } catch {
        // fallback below
      }
    }
    const sepRe = /\n\s*(?:===REVISED===|---DOC_B---|===V2===)\s*\n/;
    if (sepRe.test(raw)) {
      const parts = raw.split(sepRe);
      return { title_a: "Original Draft (v1)", title_b: "Revised Draft (v2)", doc_a: parts[0], doc_b: parts.slice(1).join("\n") };
    }
    return { title_a: "Original Draft", title_b: "Revised Draft", doc_a: raw, doc_b: raw };
  }

  function tokenizeWords(text) {
    // Splits English words, numbers/currency, CJK characters, whitespace, and punctuation deterministically
    return String(text || "").match(/[\u3400-\u9fff\u3040-\u30ff]|[A-Za-z0-9_$%.,/-]+|\s+|[^\sA-Za-z0-9\u3400-\u9fff]/g) || [];
  }

  function lcsDiff(aSeq, bSeq) {
    const n = aSeq.length;
    const m = bSeq.length;
    // Guard against huge quadratic DP by trimming shared prefix/suffix
    let start = 0;
    while (start < n && start < m && aSeq[start] === bSeq[start]) start++;
    let endA = n - 1, endB = m - 1;
    while (endA >= start && endB >= start && aSeq[endA] === bSeq[endB]) {
      endA--;
      endB--;
    }

    const prefix = aSeq.slice(0, start).map((v) => ({ op: "eq", val: v }));
    const suffix = aSeq.slice(endA + 1).map((v) => ({ op: "eq", val: v }));
    const midA = aSeq.slice(start, endA + 1);
    const midB = bSeq.slice(start, endB + 1);
    const na = midA.length, nb = midB.length;

    const midOps = [];
    if (na * nb <= 400000) {
      const dp = new Int32Array((na + 1) * (nb + 1));
      const stride = nb + 1;
      for (let i = na - 1; i >= 0; i--) {
        for (let j = nb - 1; j >= 0; j--) {
          if (midA[i] === midB[j]) dp[i * stride + j] = dp[(i + 1) * stride + (j + 1)] + 1;
          else dp[i * stride + j] = Math.max(dp[(i + 1) * stride + j], dp[i * stride + (j + 1)]);
        }
      }
      let i = 0, j = 0;
      while (i < na && j < nb) {
        if (midA[i] === midB[j]) {
          midOps.push({ op: "eq", val: midA[i] });
          i++; j++;
        } else if (dp[(i + 1) * stride + j] >= dp[i * stride + (j + 1)]) {
          midOps.push({ op: "del", val: midA[i] });
          i++;
        } else {
          midOps.push({ op: "ins", val: midB[j] });
          j++;
        }
      }
      while (i < na) midOps.push({ op: "del", val: midA[i++] });
      while (j < nb) midOps.push({ op: "ins", val: midB[j++] });
    } else {
      for (const v of midA) midOps.push({ op: "del", val: v });
      for (const v of midB) midOps.push({ op: "ins", val: v });
    }

    const rawOps = [...prefix, ...midOps, ...suffix];
    const coalesced = [];
    for (const op of rawOps) {
      if (coalesced.length && coalesced[coalesced.length - 1].op === op.op) {
        coalesced[coalesced.length - 1].val += op.val;
      } else {
        coalesced.push({ op: op.op, val: op.val });
      }
    }
    return coalesced;
  }

  function detectLegalRiskFlags(ops) {
    const flags = [];
    const moneyRe = /(?:\$|USD|EUR|CNY|RMB)\s?[0-9,]+(?:\.[0-9]+)?|\b\d+(?:\.\d+)?\s*(?:%|days|months|years|日|天|个月|年)\b/gi;
    const modalRe = /\b(shall|must|may|not|never|solely|unlimited|indemnify|arbitration|exclusive|perpetual|irrevocable|违约金|免责|连带|不可撤销|独家)\b/gi;
    for (const seg of ops) {
      if (seg.op === "eq") continue;
      const moneys = seg.val.match(moneyRe);
      if (moneys) flags.push({ severity: "HIGH", category: "NUMERIC_OR_TERM_CHANGE", op: seg.op, matched: moneys.slice(0, 4) });
      const modals = seg.val.match(modalRe);
      if (modals) flags.push({ severity: "HIGH", category: "OBLIGATION_OR_LIABILITY_SHIFT", op: seg.op, matched: modals.slice(0, 4) });
    }
    return flags;
  }

  function opsToInlineHtml(ops) {
    return ops.map((s) => {
      if (s.op === "del") return `<del style="background:#fbecec;color:#992627;text-decoration:line-through;padding:0 2px;border-radius:2px;">${escHtml(s.val)}</del>`;
      if (s.op === "ins") return `<ins style="background:#e8f3ee;color:#155e43;text-decoration:none;font-weight:600;padding:0 2px;border-radius:2px;">${escHtml(s.val)}</ins>`;
      return escHtml(s.val);
    }).join("");
  }

  function buildStandaloneHtml(pair, lineSummary, wordHtml, hashes, riskFlags) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Kova Diff Redline Report — ${escHtml(pair.title_a)} vs ${escHtml(pair.title_b)}</title>
<style>
  body { font-family: Georgia, "PingFang SC", "Microsoft YaHei UI", sans-serif; color: #161816; background: #fbfaf6; max-width: 920px; margin: 28px auto; padding: 0 20px; line-height: 1.65; }
  h1 { font-size: 22px; border-bottom: 2px solid #1a4d3e; padding-bottom: 8px; }
  .meta { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12px; background: #f3f0e7; padding: 12px; border: 1px solid #dfdacf; border-radius: 4px; word-break: break-all; }
  .redline-body { white-space: pre-wrap; background: #fffefb; border: 1px solid #dfdacf; padding: 18px; margin-top: 16px; border-radius: 4px; }
  @media print { body { background: #ffffff; margin: 0; max-width: none; } }
</style>
</head>
<body>
  <h1>Kova Diff — Deterministic Offline Contract Redline Evidence</h1>
  <div class="meta">
    <div><strong>Original:</strong> ${escHtml(pair.title_a)} | SHA-256: ${escHtml(hashes.doc_a_sha256)}</div>
    <div><strong>Revised:</strong> ${escHtml(pair.title_b)} | SHA-256: ${escHtml(hashes.doc_b_sha256)}</div>
    <div><strong>Evidence Bundle SHA-256:</strong> ${escHtml(hashes.bundle_sha256)}</div>
    <div><strong>Summary:</strong> +${lineSummary.added_lines} added / -${lineSummary.removed_lines} removed lines | High-Risk Legal Flags: ${riskFlags.length} | Outbound Upload: 0 B</div>
  </div>
  <div class="redline-body">${wordHtml}</div>
</body>
</html>`;
  }

  function renderDiffEnhancement(wordHtml, standaloneHtml, fileName) {
    if (typeof document === "undefined") return;
    try {
      const outEl = document.getElementById("tool-output");
      if (!outEl || !outEl.parentElement) return;
      let box = document.getElementById("kova-engine-enhance");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-engine-enhance";
        box.style.cssText = "margin-top:14px;padding:14px;border:1px solid var(--line-strong,#c2bba9);border-radius:4px;background:var(--surface,#fffefb);max-width:100%;overflow-x:auto;box-sizing:border-box;";
        outEl.parentElement.appendChild(box);
      }
      box.innerHTML = `<div style="font-size:12.5px;font-weight:600;color:var(--accent,#1a4d3e);margin-bottom:8px;">Visual Redline Preview (Red = Removed · Green = Added)</div>`
        + `<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.65;padding:10px;background:var(--bg,#fbfaf6);border:1px solid var(--line,#dfdacf);max-height:240px;overflow:auto;">${wordHtml}</div>`
        + `<div style="margin-top:10px;"><button type="button" id="kova-diff-dl-html" class="btn-primary" style="font-size:13px;padding:8px 12px;">Download Printable Redline HTML</button></div>`;
      document.getElementById("kova-diff-dl-html")?.addEventListener("click", () => {
        const blob = new Blob([standaloneHtml], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    } catch {
      // non-fatal
    }
  }

  async function computeCore(payloadText) {
    const pair = parsePair(payloadText);
    const linesA = pair.doc_a.replace(/\r\n/g, "\n").split("\n");
    const linesB = pair.doc_b.replace(/\r\n/g, "\n").split("\n");
    const lineOps = lcsDiff(linesA.map((l) => l + "\n"), linesB.map((l) => l + "\n"));
    const wordOps = lcsDiff(tokenizeWords(pair.doc_a), tokenizeWords(pair.doc_b));

    let addedLines = 0, removedLines = 0, unchangedLines = 0;
    for (const seg of lineOps) {
      const count = seg.val.split("\n").length - 1;
      if (seg.op === "ins") addedLines += count;
      else if (seg.op === "del") removedLines += count;
      else unchangedLines += count;
    }

    let eqChars = 0, delChars = 0, insChars = 0;
    for (const seg of wordOps) {
      if (seg.op === "eq") eqChars += seg.val.length;
      else if (seg.op === "del") delChars += seg.val.length;
      else insChars += seg.val.length;
    }
    const denom = Math.max(1, eqChars * 2 + delChars + insChars);
    const similarityPct = round2(((eqChars * 2) / denom) * 100);

    const hashA = await sha256Async(pair.doc_a);
    const hashB = await sha256Async(pair.doc_b);
    const patchDigest = await sha256Async(JSON.stringify(wordOps));
    const bundleHash = await sha256Async(`${hashA}:${hashB}:${patchDigest}`);
    const riskFlags = detectLegalRiskFlags(wordOps);
    const wordHtml = opsToInlineHtml(wordOps);
    const hashes = { doc_a_sha256: hashA, doc_b_sha256: hashB, diff_patch_sha256: patchDigest, bundle_sha256: bundleHash };
    const lineSummary = { added_lines: addedLines, removed_lines: removedLines, unchanged_lines: unchangedLines };
    const standaloneHtml = buildStandaloneHtml(pair, lineSummary, wordHtml, hashes, riskFlags);

    return { pair, lineOps, wordOps, lineSummary, eqChars, delChars, insChars, similarityPct, hashes, riskFlags, wordHtml, standaloneHtml };
  }

  async function compareClauses(payloadText) {
    const c = await computeCore(payloadText);
    const clausesA = c.pair.doc_a.replace(/\r\n/g, "\n").split(/\n{2,}/).filter((x) => x.trim());
    const clausesB = c.pair.doc_b.replace(/\r\n/g, "\n").split(/\n{2,}/).filter((x) => x.trim());
    const maxLen = Math.max(clausesA.length, clausesB.length);
    const clauseMatrix = [];
    for (let i = 0; i < maxLen; i++) {
      const a = clausesA[i] || "";
      const b = clausesB[i] || "";
      const status = a === b ? "UNCHANGED" : (!a ? "ADDED" : (!b ? "REMOVED" : "MODIFIED"));
      clauseMatrix.push({ clause_index: i + 1, status, original_chars: a.length, revised_chars: b.length, char_delta: b.length - a.length });
    }
    renderDiffEnhancement(c.wordHtml, c.standaloneHtml, "kova_diff_clause_redline.html");
    return {
      engine: "KovaDiffEngine.compareClauses",
      title_a: c.pair.title_a,
      title_b: c.pair.title_b,
      similarity_pct: c.similarityPct,
      line_summary: c.lineSummary,
      high_risk_legal_flags: c.riskFlags,
      clause_matrix: clauseMatrix,
      hashes: c.hashes,
    };
  }

  async function wordDiffView(payloadText) {
    const c = await computeCore(payloadText);
    renderDiffEnhancement(c.wordHtml, c.standaloneHtml, "kova_diff_word_redline.html");
    return {
      engine: "KovaDiffEngine.wordDiffView",
      similarity_pct: c.similarityPct,
      stats: { unchanged_chars: c.eqChars, deleted_chars: c.delChars, inserted_chars: c.insChars, net_char_delta: c.insChars - c.delChars },
      diff_segments: c.wordOps.filter((s) => s.op !== "eq").slice(0, 60),
      high_risk_legal_flags: c.riskFlags,
      redline_html_fragment: c.wordHtml,
      hashes: c.hashes,
    };
  }

  async function hashProvenance(payloadText) {
    const c = await computeCore(payloadText);
    const syncVerifyA = sha256Sync(c.pair.doc_a);
    const syncVerifyB = sha256Sync(c.pair.doc_b);
    return {
      engine: "KovaDiffEngine.hashProvenance",
      schema: "KOVA_DIFF_SHA256_PROVENANCE_V1",
      algorithm: "SHA-256 (WebCrypto + Pure-JS Cross-Verified)",
      cross_verify_match: syncVerifyA === c.hashes.doc_a_sha256 && syncVerifyB === c.hashes.doc_b_sha256,
      original: { title: c.pair.title_a, utf8_bytes: utf8Bytes(c.pair.doc_a).length, sha256: c.hashes.doc_a_sha256 },
      revised: { title: c.pair.title_b, utf8_bytes: utf8Bytes(c.pair.doc_b).length, sha256: c.hashes.doc_b_sha256 },
      diff_patch_sha256: c.hashes.diff_patch_sha256,
      evidence_bundle_sha256: c.hashes.bundle_sha256,
      identical_documents: c.hashes.doc_a_sha256 === c.hashes.doc_b_sha256,
    };
  }

  async function exportRedlineReport(payloadText) {
    const c = await computeCore(payloadText);
    renderDiffEnhancement(c.wordHtml, c.standaloneHtml, "kova_diff_printable_report.html");
    return {
      engine: "KovaDiffEngine.exportRedlineReport",
      export_format: "standalone_printable_html",
      html_bytes: utf8Bytes(c.standaloneHtml).length,
      similarity_pct: c.similarityPct,
      line_summary: c.lineSummary,
      high_risk_flag_count: c.riskFlags.length,
      hashes: c.hashes,
      standalone_html: c.standaloneHtml,
    };
  }

  const api = {
    sha256Sync,
    sha256Async,
    lcsDiff,
    tokenizeWords,
    compareClauses,
    wordDiffView,
    hashProvenance,
    exportRedlineReport,
  };

  root.KovaDiffEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
