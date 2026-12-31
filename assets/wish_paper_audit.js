/* PhysMat Lab — Zero-Eye Paper Desk-Reject Auditor, WASM32 Freemium Gate & GB/T 7714 Auto-Fixer (Zero Deps · Zero RegExp) */
(function () {
  "use strict";

  var wasmCore = null;
  var lastReport = null;
  var lastRefUnlockedText = "";

  function isEn() {
    return document.documentElement.getAttribute("data-lang") !== "zh";
  }

  function isShareUnlocked() {
    try { return localStorage.getItem("physmat_ze_starter_unlocked") === "1"; } catch (_) { return false; }
  }

  function isProUnlocked() {
    try { return localStorage.getItem("physmat_ze_pro_unlocked") === "1"; } catch (_) { return false; }
  }

  function asciiSlice(u8, maxBytes) {
    var len = Math.min(u8.length, maxBytes || 2000000);
    var chunks = [];
    var step = 32768;
    for (var i = 0; i < len; i += step) {
      var sub = u8.subarray(i, Math.min(len, i + step));
      var s = "";
      for (var j = 0; j < sub.length; j += 1) {
        var b = sub[j];
        s += (b >= 32 && b <= 126) || b === 10 || b === 13 ? String.fromCharCode(b) : " ";
      }
      chunks.push(s);
    }
    return chunks.join("");
  }

  function countNeedles(hay, needle) {
    if (!needle) return 0;
    return hay.split(needle).length - 1;
  }

  function extractPdfParenField(hay, key) {
    var idx = hay.indexOf(key);
    if (idx < 0) return "";
    var p0 = hay.indexOf("(", idx + key.length);
    if (p0 < 0 || p0 - idx > 24) return "";
    var p1 = hay.indexOf(")", p0 + 1);
    if (p1 < 0 || p1 - p0 > 120) return "";
    return hay.slice(p0 + 1, p1).trim();
  }

  function extractMediaBox(hay) {
    var idx = hay.indexOf("/MediaBox");
    if (idx < 0) return null;
    var b0 = hay.indexOf("[", idx);
    var b1 = hay.indexOf("]", b0 + 1);
    if (b0 < 0 || b1 < 0 || b1 - b0 > 64) return null;
    var parts = hay.slice(b0 + 1, b1).trim().split(" ").filter(Boolean);
    if (parts.length < 4) return null;
    var w = parseFloat(parts[2]) - parseFloat(parts[0]);
    var h = parseFloat(parts[3]) - parseFloat(parts[1]);
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return null;
    return { w: Math.round(w), h: Math.round(h) };
  }

  function calcPaperScoreWasm(isPdf, type3, embedded, blindLeak, paperOk, sizeKb, refErr, puncErr, headingGap, marginOk) {
    if (wasmCore && typeof wasmCore.paper_audit_score === "function") {
      try {
        return Number(wasmCore.paper_audit_score(
          BigInt(isPdf ? 1 : 0), BigInt(type3), BigInt(embedded), BigInt(blindLeak ? 1 : 0),
          BigInt(paperOk ? 1 : 0), BigInt(sizeKb), BigInt(refErr), BigInt(puncErr), BigInt(headingGap), BigInt(marginOk ? 1 : 0)
        ));
      } catch (_) {}
    }
    var score = 100;
    if (!isPdf) score -= 45;
    if (type3 > 0) score -= 24 + Math.min(8, type3 * 2);
    if (embedded <= 0) score -= 16;
    if (blindLeak) score -= 18;
    if (!paperOk) score -= 12;
    if (sizeKb > 25000) score -= 8;
    score -= Math.min(18, refErr * 3);
    score -= Math.min(10, puncErr * 2);
    return Math.max(0, Math.min(100, score));
  }

  function calcFixQuotaWasm(total, shared, pro) {
    if (wasmCore && typeof wasmCore.freemium_fix_quota === "function") {
      try {
        return Number(wasmCore.freemium_fix_quota(BigInt(total), BigInt(shared ? 1 : 0), BigInt(pro ? 1 : 0)));
      } catch (_) {}
    }
    if (pro) return total;
    return Math.min(total, shared ? 5 : 2);
  }

  function calcMinutesSavedWasm(issues, refCount, wordsK) {
    if (wasmCore && typeof wasmCore.manual_minutes_saved === "function") {
      try {
        return Number(wasmCore.manual_minutes_saved(BigInt(issues), BigInt(refCount), BigInt(wordsK)));
      } catch (_) {}
    }
    return Math.min(960, issues * 4 + refCount * 3 + wordsK * 6);
  }

  function diagnoseRefMaskWasm(hasYear, hasTag, hasCnMix, hasPages, hasDot) {
    if (wasmCore && typeof wasmCore.gbt7714_line_diagnose === "function") {
      try {
        return Number(wasmCore.gbt7714_line_diagnose(
          BigInt(hasYear ? 1 : 0), BigInt(hasTag ? 1 : 0), BigInt(hasCnMix ? 1 : 0),
          BigInt(hasPages ? 1 : 0), BigInt(hasDot ? 1 : 0)
        ));
      } catch (_) {}
    }
    var m = 0;
    if (!hasYear) m += 1;
    if (!hasTag) m += 2;
    if (hasCnMix) m += 4;
    if (!hasPages) m += 8;
    if (!hasDot) m += 16;
    return m;
  }

  function inspectPdfBytes(u8, fileName, expectedPaper) {
    var text = asciiSlice(u8, 2500000);
    var isPdf = text.indexOf("%PDF-") === 0 || (text.indexOf("%PDF-") >= 0 && text.indexOf("%PDF-") < 32);
    var type3 = countNeedles(text, "/Subtype /Type3") + countNeedles(text, "/Subtype/Type3");
    var embedded = countNeedles(text, "/FontFile") + countNeedles(text, "/FontFile2") + countNeedles(text, "/FontFile3");
    var author = extractPdfParenField(text, "/Author");
    var mbox = extractMediaBox(text);
    var pages = Math.max(1, countNeedles(text, "/Type /Page ") + countNeedles(text, "/Type /Page\n") + countNeedles(text, "/Type/Page"));
    var sizeKb = Math.round(u8.length / 1024);

    var paperKind = "Unknown";
    var paperOk = true;
    if (mbox) {
      if (Math.abs(mbox.w - 595) <= 6 && Math.abs(mbox.h - 842) <= 6) paperKind = "A4 (595x842pt)";
      else if (Math.abs(mbox.w - 612) <= 6 && Math.abs(mbox.h - 792) <= 6) paperKind = "US Letter (612x792pt)";
      else paperKind = mbox.w + "x" + mbox.h + "pt";
      paperOk = expectedPaper === "a4" ? paperKind.indexOf("A4") === 0 : paperKind.indexOf("US Letter") === 0;
    }

    var checks = [
      { id: "pdf_hdr", ok: isPdf, zh: "有效 PDF 二进制头", en: "Valid PDF Binary Header", val: isPdf ? "PASS" : "INVALID" },
      { id: "type3", ok: type3 === 0, zh: "零 Type 3 位图字体（桌拒红线）", en: "Zero Type 3 Bitmap Fonts", val: type3 === 0 ? "0 Type 3" : (type3 + " FOUND!") },
      { id: "embed", ok: embedded > 0, zh: "矢量字体已嵌入 (/FontFile)", en: "Embedded Vector Fonts", val: embedded > 0 ? (embedded + " embedded") : "MISSING!" },
      { id: "blind", ok: author.length === 0, zh: "双盲元数据零作者泄密", en: "Double-Blind /Author Clean", val: author.length === 0 ? "CLEAN" : ("LEAK: " + author.slice(0, 18)) },
      { id: "paper", ok: paperOk, zh: "目标顶刊纸张尺寸对齐", en: "Target Venue Paper Geometry", val: paperKind },
      { id: "size", ok: sizeKb <= 25000, zh: "投稿体积预算 (<=25 MB)", en: "Submission Size Budget", val: sizeKb + " KB / ~" + pages + "p" }
    ];

    var score = calcPaperScoreWasm(isPdf, type3, embedded, author.length > 0, paperOk, sizeKb, 0, 0, 0, true);
    return { fileName: fileName, score: score, checks: checks, type3: type3, author: author, paperKind: paperKind, sizeKb: sizeKb, pages: pages };
  }

  function makeDemoTrapBytes() {
    var raw = "%PDF-1.5\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n" +
      "2 0 obj << /Type /Pages /Count 2 /Kids [3 0 R 4 0 R] >> endobj\n" +
      "3 0 obj << /Type /Page /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> >> endobj\n" +
      "4 0 obj << /Type /Page /MediaBox [0 0 595 842] >> endobj\n" +
      "5 0 obj << /Type /Font /Subtype /Type3 /Name /F125 >> endobj\n" +
      "6 0 obj << /Author (Dr_Alex_Laptop_Lab) /Creator (Manual LaTeX Draft) >> endobj\n%%EOF\n";
    var u8 = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i += 1) u8[i] = raw.charCodeAt(i);
    return u8;
  }

  function renderReport(rep) {
    lastReport = rep;
    var en = isEn();
    var numEl = document.getElementById("ze-score-num");
    var subEl = document.getElementById("ze-score-sub");
    var pillEl = document.getElementById("ze-risk-pill");
    var listEl = document.getElementById("ze-checks");
    if (numEl) {
      numEl.textContent = rep.score + " / 100";
      numEl.style.color = rep.score >= 90 ? "var(--cyan)" : (rep.score >= 70 ? "var(--gold-hi)" : "#f87171");
    }
    if (pillEl) {
      pillEl.textContent = rep.score >= 90 ? "CAMERA-READY SAFE" : "DESK-REJECT RISK";
      pillEl.style.borderColor = rep.score >= 90 ? "var(--cyan)" : "#f87171";
      pillEl.style.color = rep.score >= 90 ? "var(--cyan)" : "#f87171";
    }
    if (subEl) {
      subEl.textContent = rep.fileName + " · " + rep.paperKind + " · " + rep.sizeKb + " KB";
    }
    if (listEl) {
      listEl.innerHTML = rep.checks.map(function (c) {
        return "<div class='ze-chk'><span>" + escapeHtml(en ? c.en : c.zh) + "</span><span class='" + (c.ok ? "ze-pass" : "ze-fail") + "'>" + escapeHtml(c.val) + "</span></div>";
      }).join("");
    }
  }

  function has4DigitYear(s) {
    for (var i = 0; i <= s.length - 4; i += 1) {
      var c0 = s.charCodeAt(i), c1 = s.charCodeAt(i + 1), c2 = s.charCodeAt(i + 2), c3 = s.charCodeAt(i + 3);
      if ((c0 === 49 && c1 === 57) || (c0 === 50 && c1 === 48)) {
        if (c2 >= 48 && c2 <= 57 && c3 >= 48 && c3 <= 57) return s.slice(i, i + 4);
      }
    }
    return "";
  }

  function hasPageRangeToken(s) {
    for (var i = 1; i < s.length - 1; i += 1) {
      if (s[i] === "-" || s[i] === "–" || s[i] === "—") {
        var prev = s.charCodeAt(i - 1);
        var next = s.charCodeAt(i + 1);
        if (prev >= 48 && prev <= 57 && next >= 48 && next <= 57) return true;
      }
    }
    return false;
  }

  function stripLeadingIndex(line) {
    var s = line.trim();
    if (s.indexOf("[") === 0) {
      var rb = s.indexOf("]");
      if (rb > 0 && rb <= 5) return s.slice(rb + 1).trim();
    }
    var dot = s.indexOf(".");
    if (dot > 0 && dot <= 3) {
      var allDigit = true;
      for (var i = 0; i < dot; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 48 || c > 57) allDigit = false;
      }
      if (allDigit) return s.slice(dot + 1).trim();
    }
    return s;
  }

  function normalizeReferenceLine(rawLine, idx, style) {
    var clean = stripLeadingIndex(rawLine);
    var hasCnMix = clean.indexOf("，") >= 0 || clean.indexOf("。") >= 0 || clean.indexOf("：") >= 0 || clean.indexOf("；") >= 0 || clean.indexOf("．") >= 0;
    var hasTag = clean.indexOf("[J]") >= 0 || clean.indexOf("[M]") >= 0 || clean.indexOf("[C]") >= 0 || clean.indexOf("[D]") >= 0 || clean.indexOf("[EB/OL]") >= 0;
    var year = has4DigitYear(clean);
    var hasPages = hasPageRangeToken(clean);
    var hasDot = clean.endsWith(".");

    var mask = diagnoseRefMaskWasm(Boolean(year), hasTag, hasCnMix, hasPages, hasDot);
    var errs = [];
    if (mask & 1) errs.push("缺出版年份");
    if (mask & 2) errs.push("缺文献标识[J/C/M]");
    if (mask & 4) errs.push("中英文全角标点混用");
    if (mask & 8) errs.push("缺规范起止页码");
    if (mask & 16) errs.push("缺标准英文句点结尾");

    // Deterministic punctuation & separator cleanup (zero regex)
    var ascii = clean
      .replaceAll("，", ", ")
      .replaceAll("。", ". ")
      .replaceAll("．", ". ")
      .replaceAll("：", ": ")
      .replaceAll("；", "; ")
      .replaceAll("（", "(")
      .replaceAll("）", ")")
      .replaceAll("—", "-")
      .replaceAll("–", "-");

    var collapsed = "";
    var prevSp = false;
    for (var i = 0; i < ascii.length; i += 1) {
      var ch = ascii[i];
      if (ch === " " || ch === "\t") {
        if (!prevSp) collapsed += " ";
        prevSp = true;
      } else {
        collapsed += ch;
        prevSp = false;
      }
    }
    collapsed = collapsed.trim();
    if (!collapsed.endsWith(".")) collapsed += ".";

    var fixed = collapsed;
    if (style === "gbt7714") {
      if (!hasTag) {
        var firstDot = collapsed.indexOf(". ");
        var secondDot = firstDot > 0 ? collapsed.indexOf(". ", firstDot + 2) : -1;
        var tag = (collapsed.toLowerCase().indexOf("siggraph") >= 0 || collapsed.toLowerCase().indexOf("cvpr") >= 0 || collapsed.toLowerCase().indexOf("neurips") >= 0) ? "[C]" : "[J]";
        if (secondDot > firstDot) {
          fixed = collapsed.slice(0, secondDot) + tag + collapsed.slice(secondDot);
        } else if (firstDot > 0) {
          fixed = collapsed.slice(0, firstDot) + tag + collapsed.slice(firstDot);
        } else {
          fixed = collapsed.slice(0, collapsed.length - 1) + tag + ".";
        }
      }
      fixed = "[" + (idx + 1) + "] " + fixed;
    } else if (style === "ieee") {
      fixed = "[" + (idx + 1) + "] " + collapsed.replaceAll("[J]", "").replaceAll("[C]", "").trim();
    } else {
      fixed = collapsed.replaceAll("[J]", "").replaceAll("[C]", "").trim();
    }

    return { index: idx + 1, raw: rawLine, fixed: fixed, mask: mask, errs: errs };
  }

  function escapeHtml(s) {
    return String(s || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }

  function runReferenceAuditAndFix() {
    var inp = document.getElementById("ze-ref-input");
    var out = document.getElementById("ze-ref-output");
    var sum = document.getElementById("ze-ref-summary");
    var pill = document.getElementById("ze-ref-quota-pill");
    var styleSel = document.getElementById("ze-ref-style");
    if (!inp || !out) return;

    var lines = inp.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    if (!lines.length) {
      out.innerHTML = "<div class='ze-ref-item'>请先粘贴至少 1 条参考文献，或点击右上角“一键载入 7 条典型乱码参考文献”。</div>";
      return;
    }

    var style = styleSel ? styleSel.value : "gbt7714";
    var shared = isShareUnlocked();
    var isOfflinePaid = Boolean(document.body && document.body.getAttribute("data-offline-paid-kit") === "1");
    var pro = isOfflinePaid || isProUnlocked();
    var quota = pro ? lines.length : calcFixQuotaWasm(lines.length, shared, pro);

    var items = lines.map(function (ln, idx) { return normalizeReferenceLine(ln, idx, style); });
    var totalErrs = items.reduce(function (acc, it) { return acc + it.errs.length; }, 0);
    var minsSaved = calcMinutesSavedWasm(totalErrs, lines.length, Math.max(1, Math.round(inp.value.length / 800)));

    var unlockedLines = [];
    var html = items.map(function (it, idx) {
      var permitted = idx < quota;
      var tagsHtml = it.errs.length
        ? it.errs.map(function (e) { return "<span class='ze-tag-err'>" + escapeHtml(e) + "</span>"; }).join("")
        : "<span class='ze-tag-ok'>FORMAT OK</span>";

      if (permitted) {
        unlockedLines.push(it.fixed);
        return "<div class='ze-ref-item'>" +
          "<div><strong>#" + it.index + "</strong> " + tagsHtml + "<span class='ze-tag-ok'>" + (pro ? "PRO UNLOCKED" : "FREE PREVIEW FIXED") + "</span></div>" +
          "<div class='mono' style='margin-top:6px;color:var(--cyan)'>" + escapeHtml(it.fixed) + "</div>" +
          "</div>";
      }

      return "<div class='ze-ref-item is-locked'>" +
        "<div><strong>#" + it.index + "</strong> " + tagsHtml + "</div>" +
        "<div class='mono ze-blur' style='margin-top:6px'>" + escapeHtml(it.fixed) + "</div>" +
        "<div class='ze-lock-overlay'><span>🔒 免费体验额度已用完（仅修前 " + quota + " 条）· 商业版一键解锁全部 " + lines.length + " 条</span>" +
        "<button type='button' class='btn btn-primary btn-sm' data-open-checkout='ratchet_starter_9_usd'>立即解锁全篇</button></div>" +
        "</div>";
    }).join("");

    if (!pro && lines.length > quota) {
      html += "<div class='ze-ref-item' style='border-style:dashed;border-color:var(--cyan)'>" +
        "<strong>免费传播福利：</strong>" +
        (shared
          ? "你已通过转发将免费额度提升至 5 条；如需一次修完本篇全部 <strong>" + lines.length + "</strong> 条并导出无水印稿件，点击右上角 <strong>¥49 / $9</strong> 一键买断即可瞬间解除全部模糊锁！"
          : "点击下方【复制课题组群推荐卡解锁】转发给 1 个同门，免费修复额度立即从 <strong>2 条 → 5 条</strong>；或直接升级商业版无限条数一键导出！") +
        "</div>";
    }

    out.innerHTML = html;
    lastRefUnlockedText = unlockedLines.join("\n") +
      (pro ? "" : "\n\n# 由 PhysMat Lab 零上传纯本地电路体检修复（免费预览前 " + quota + "/" + lines.length + " 条）-> https://physmatlab.com/paper-audit.html");

    if (sum) {
      sum.textContent = "检出 " + totalErrs + " 处格式硬伤 · WASM 估算省时 " + minsSaved + " 分钟 · 已解锁修复 " + quota + "/" + lines.length + " 条";
    }
    if (pill) {
      pill.textContent = pro
        ? ("PRO FULL UNLOCKED: " + lines.length + "/" + lines.length)
        : ((shared ? "SHARE TIER: " : "FREE TIER: ") + quota + " / " + lines.length);
    }
  }

  function exportScoreCardPng() {
    var rep = lastReport || inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", "letter");
    var cv = document.createElement("canvas");
    cv.width = 1200; cv.height = 630;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#090c13"; ctx.fillRect(0, 0, 1200, 630);
    ctx.strokeStyle = rep.score >= 90 ? "#22d3ee" : "#f87171";
    ctx.lineWidth = 4; ctx.strokeRect(26, 26, 1148, 578);
    ctx.fillStyle = "#22d3ee"; ctx.font = "bold 20px monospace";
    ctx.fillText("PHYSMAT LAB · ZERO-EYE DESK-REJECT AUDIT RECEIPT (0 BYTES UPLOADED)", 56, 78);
    ctx.fillStyle = "#f8fafc"; ctx.font = "bold 40px sans-serif";
    ctx.fillText(rep.fileName.slice(0, 44), 56, 136);
    ctx.fillStyle = rep.score >= 90 ? "#22d3ee" : "#f87171";
    ctx.font = "bold 96px monospace";
    ctx.fillText(rep.score + "/100", 820, 165);
    var y = 215;
    rep.checks.forEach(function (c) {
      ctx.fillStyle = "#111827"; ctx.fillRect(56, y, 1088, 52);
      ctx.fillStyle = "#e2e8f0"; ctx.font = "22px sans-serif";
      ctx.fillText(c.en, 78, y + 34);
      ctx.fillStyle = c.ok ? "#34d399" : "#f87171"; ctx.font = "bold 22px monospace";
      ctx.fillText(c.val, 780, y + 34);
      y += 60;
    });
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px monospace";
    ctx.fillText("Free 3s Audit -> https://physmatlab.com/paper-audit.html  |  Full Unlimited Kit: $9 / ¥49", 56, 588);
    var a = document.createElement("a");
    a.download = "zero-eye-paper-audit-" + rep.score + ".png";
    a.href = cv.toDataURL("image/png");
    a.click();
  }

  function unlockStarterKit(source) {
    try { localStorage.setItem("physmat_ze_starter_unlocked", "1"); } catch (_) {}
    var box = document.getElementById("ze-starter-unlocked");
    if (box) box.classList.add("is-open");
    runReferenceAuditAndFix();
    if (window.WishAttribution && window.WishAttribution.recordBehavior) {
      window.WishAttribution.recordBehavior("share_unlock_starter", source || "paper_audit", {});
    }
    if (window.PhysMatToast) {
      window.PhysMatToast(isEn() ? "Share unlocked! Free fix quota upgraded 2 -> 5 + Starter Kit ready." : "转发解锁成功！免费修复额度已从 2 条升级到 5 条，精选入门包已可下载");
    }
  }

  function downloadCuratedStarterKit() {
    var content = [
      "% ==========================================================================",
      "% PhysMat Lab — Zero-Eye 4-Venue Desk-Reject Starter Kit (Curated Edition)",
      "% Upgrade to Full 18-Venue Source Pack + Unlimited Auto-Fixer ($9 / ¥49):",
      "%   https://physmatlab.com/paper-audit.html#unlock-tiers",
      "% ==========================================================================",
      "\\usepackage[T1]{fontenc}",
      "\\usepackage{mathptmx}",
      "\\usepackage[scaled=0.92]{helvet}",
      "\\usepackage{courier}",
      "\\usepackage[hidelinks,pdfauthor={},pdftitle={}]{hyperref}",
      ""
    ].join("\n");
    var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ZeroEye_4Venue_Starter_Kit.tex";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  async function bootWasm() {
    var badge = document.getElementById("ze-wasm-badge");
    try {
      var buf = null;
      if (typeof window.__PM_INLINE_WASM_B64__ === "string" && window.__PM_INLINE_WASM_B64__.length > 32) {
        var binStr = atob(window.__PM_INLINE_WASM_B64__);
        var u8 = new Uint8Array(binStr.length);
        for (var bi = 0; bi < binStr.length; bi += 1) u8[bi] = binStr.charCodeAt(bi);
        buf = u8.buffer;
      } else if (location.protocol !== "file:") {
        var resp = await fetch("assets/wasm/paper_viral_core.wasm");
        if (resp.ok) buf = await resp.arrayBuffer();
      }
      if (buf) {
        var inst = await WebAssembly.instantiate(buf, {});
        wasmCore = inst.instance.exports;
        if (badge) {
          badge.textContent = "WASM32 SILICON KERNEL ACTIVE · " + buf.byteLength + " B · 0 IMPORTS · 0 BYTES UPLOADED";
        }
      } else if (badge) {
        badge.textContent = "LOCAL DETERMINISTIC ENGINE ACTIVE · 0 BYTES UPLOADED";
      }
    } catch (_) {
      if (badge) {
        badge.textContent = "LOCAL DETERMINISTIC ENGINE ACTIVE · 0 BYTES UPLOADED";
      }
    }
  }

  var DEMO_REFS = [
    "[1] 张三，李四。基于深度神经网络的图像去噪方法，计算机学报，2024，47(3)：120-135",
    "[2] Smith J, Doe A. Fast Subsurface Scattering in Real Time, ACM TOG, 2023, 42(4), 1-12",
    "[3] 王五，赵六．量子计算与密码学综述．软件学报，2025，36(1)：1-18",
    "[4] Chen L, Wang Y. Zero-Upload Document Verification, IEEE Access 2025 13 4421-4435",
    "[5] 刘明。高校毕业论文排版规范研究，高等教育研究，2022",
    "[6] Kajiya J T. The rendering equation. SIGGRAPH 1986",
    "[7] 陈浩，孙强。面向边缘设备的轻量化编译优化，电子学报，2024，52(8)：2100-2112"
  ].join("\n");

  async function init() {
    await bootWasm();

    var dz = document.getElementById("ze-dropzone");
    var fi = document.getElementById("ze-file-input");
    var vsel = document.getElementById("ze-venue-sel");

    function getExpected() { return vsel ? vsel.value : "letter"; }

    function handleFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var u8 = new Uint8Array(reader.result);
        renderReport(inspectPdfBytes(u8, file.name, getExpected()));
      };
      reader.readAsArrayBuffer(file);
    }

    if (dz && fi) {
      dz.addEventListener("click", function () { fi.click(); });
      dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("is-dragover"); });
      dz.addEventListener("dragleave", function () { dz.classList.remove("is-dragover"); });
      dz.addEventListener("drop", function (e) {
        e.preventDefault(); dz.classList.remove("is-dragover");
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
      fi.addEventListener("change", function () { if (fi.files && fi.files[0]) handleFile(fi.files[0]); });
    }

    var demoBtn = document.getElementById("ze-demo-trap-btn");
    if (demoBtn) demoBtn.addEventListener("click", function () {
      renderReport(inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", getExpected()));
    });

    var certBtn = document.getElementById("ze-cert-btn");
    if (certBtn) certBtn.addEventListener("click", exportScoreCardPng);

    var copyRepBtn = document.getElementById("ze-copy-report-btn");
    if (copyRepBtn) copyRepBtn.addEventListener("click", function () {
      var rep = lastReport || inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", getExpected());
      var txt = isEn()
        ? ("Just ran a 3s zero-upload desk-reject audit on my paper (" + rep.score + "/100, " + rep.type3 + " Type 3 fonts). Free browser tool for labmates before deadline: https://physmatlab.com/paper-audit.html")
        : ("刚用浏览器 3 秒零上传测了论文的防桌拒与国标参考文献体检（得分 " + rep.score + "/100），赶 DDL 的同门都可以免费自查：https://physmatlab.com/paper-audit.html");
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      unlockStarterKit("copy_summary");
    });

    var sx = document.getElementById("ze-share-x-btn");
    if (sx) sx.addEventListener("click", function () {
      var msg = encodeURIComponent("Caught hidden Type 3 bitmap fonts & messy bibliography traps in 3s locally (0 bytes uploaded). Free paper audit before DDL:");
      var url = encodeURIComponent("https://physmatlab.com/paper-audit.html");
      window.open("https://x.com/intent/tweet?text=" + msg + "&url=" + url, "_blank", "noopener,noreferrer");
      unlockStarterKit("share_x");
    });

    var sc = document.getElementById("ze-share-copy-btn");
    if (sc) sc.addEventListener("click", function () {
      var txt = "【赶 DDL 救命】这个纯本地 0 上传工具 3 秒查出论文 PDF 隐形 Type 3 位图字、双盲露名和 GB/T 7714 参考文献标点错误，免费全检+试修前 2 条（转发解锁 5 条）：https://physmatlab.com/paper-audit.html";
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      unlockStarterKit("share_lab_group");
    });

    var dlBtn = document.getElementById("ze-dl-starter-btn");
    if (dlBtn) dlBtn.addEventListener("click", downloadCuratedStarterKit);

    var refInp = document.getElementById("ze-ref-input");
    var refDemoBtn = document.getElementById("ze-ref-demo-btn");
    var refRunBtn = document.getElementById("ze-ref-run-btn");
    var refCopyBtn = document.getElementById("ze-ref-copy-free-btn");
    var refStyle = document.getElementById("ze-ref-style");
    var proKeyInp = document.getElementById("ze-pro-key-input");
    var proUnlockBtn = document.getElementById("ze-pro-unlock-btn");

    if (refInp && !refInp.value.trim()) refInp.value = DEMO_REFS;
    if (refDemoBtn) refDemoBtn.addEventListener("click", function () {
      if (refInp) refInp.value = DEMO_REFS;
      runReferenceAuditAndFix();
    });
    if (refRunBtn) refRunBtn.addEventListener("click", runReferenceAuditAndFix);
    if (refStyle) refStyle.addEventListener("change", runReferenceAuditAndFix);
    if (refCopyBtn) refCopyBtn.addEventListener("click", function () {
      if (lastRefUnlockedText && navigator.clipboard) {
        navigator.clipboard.writeText(lastRefUnlockedText);
        if (window.PhysMatToast) window.PhysMatToast("已复制当前已解锁修复结果（免费版含官网推荐铭牌）");
      }
    });
    if (proUnlockBtn) proUnlockBtn.addEventListener("click", function () {
      var k = proKeyInp ? proKeyInp.value.trim() : "";
      if (k.indexOf("PML-") === 0 && k.length >= 12) {
        try { localStorage.setItem("physmat_ze_pro_unlocked", "1"); } catch (_) {}
        runReferenceAuditAndFix();
        if (window.PhysMatToast) window.PhysMatToast("商业版已激活！全篇不限条数无损修复与无水印导出已全面开放");
      } else if (window.PhysMatToast) {
        window.PhysMatToast("请输入付款后获得的 PML- 商业激活码，或点击右侧 ¥49 / $9 立即获取");
      }
    });

    if (isShareUnlocked()) {
      var box = document.getElementById("ze-starter-unlocked");
      if (box) box.classList.add("is-open");
    }

    renderReport(inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", getExpected()));
    runReferenceAuditAndFix();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
