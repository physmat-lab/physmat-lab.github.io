/* PhysMat Lab — Zero-Eye Paper Desk-Reject Local Binary Auditor & Share-1x Unlock (Zero Deps · Zero RegExp) */
(function () {
  "use strict";

  function isEn() {
    return document.documentElement.getAttribute("data-lang") !== "zh";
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

  function inspectPdfBytes(u8, fileName, expectedPaper) {
    var text = asciiSlice(u8, 2500000);
    var isPdf = text.indexOf("%PDF-") === 0 || text.indexOf("%PDF-") >= 0 && text.indexOf("%PDF-") < 32;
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

    var score = 100;
    if (!isPdf) score -= 50;
    if (type3 > 0) score -= 28;
    if (embedded === 0) score -= 18;
    if (author.length > 0) score -= 20;
    if (!paperOk) score -= 14;
    if (sizeKb > 25000) score -= 10;
    score = Math.max(0, Math.min(100, score));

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

  var lastReport = null;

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
        return "<div class='ze-chk'><span>" + (en ? c.en : c.zh) + "</span><span class='" + (c.ok ? "ze-pass" : "ze-fail") + "'>" + c.val + "</span></div>";
      }).join("");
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
    ctx.fillText("Free 3s Audit -> https://physmatlab.com/paper-audit.html  |  Full 18-Venue Kit: $9", 56, 588);
    var a = document.createElement("a");
    a.download = "zero-eye-paper-audit-" + rep.score + ".png";
    a.href = cv.toDataURL("image/png");
    a.click();
  }

  function unlockStarterKit(source) {
    try { localStorage.setItem("physmat_ze_starter_unlocked", "1"); } catch (_) {}
    var box = document.getElementById("ze-starter-unlocked");
    if (box) box.classList.add("is-open");
    if (window.WishAttribution && window.WishAttribution.recordBehavior) {
      window.WishAttribution.recordBehavior("share_unlock_starter", source || "paper_audit", {});
    }
    if (window.PhysMatToast) {
      window.PhysMatToast(isEn() ? "Starter Kit unlocked! Ready to download." : "精选入门包已解锁！点击下方即可下载");
    }
  }

  function downloadCuratedStarterKit() {
    var content = [
      "% ==========================================================================",
      "% PhysMat Lab — Zero-Eye 4-Venue Desk-Reject Starter Kit (Curated Edition)",
      "% Upgrade to Full 18-Venue Source Pack + All 9 Crameri Palettes ($9 / ¥49):",
      "%   https://physmatlab.com/paper-audit.html#unlock-tiers",
      "% ==========================================================================",
      "",
      "% [1] 4-VENUE TRUE-SCALE PHYSICAL MILLIMETER CONSTANTS (ZERO \\resizebox!)",
      "%   Nature / Nature MI : A4 (595x842pt)     | Single 89mm  | Double 183mm | Labels: bold a, b",
      "%   Cell Press / Neuron: US Letter (612x792)| Single 85mm  | Double 174mm | Labels: bold A, B",
      "%   ACM TOG / SIGGRAPH : US Letter (612x792)| Single 84.6mm| Double 174mm | Labels: (a), (b)",
      "%   IEEE DAC / TCAD    : US Letter (612x792)| Single 86mm  | Double 176mm | Labels: (a), (b)",
      "%   (Upgrade to $9 Full Pack for Science, PNAS, Lancet, NeurIPS, ICML, ICLR, CVPR, ACL, JMLR, PLDI, S&P...)",
      "",
      "% [2] PREVENT HIDDEN TYPE 3 BITMAP FONTS IN \\texttt{} (ADD TO PREAMBLE)",
      "\\usepackage[T1]{fontenc}",
      "\\usepackage{mathptmx}",
      "\\usepackage[scaled=0.92]{helvet}",
      "\\usepackage{courier} % Stops Type 3 bitmap fallback on monospace text",
      "\\usepackage[hidelinks,pdfauthor={},pdftitle={}]{hyperref} % Double-blind safe metadata",
      "",
      "% [3] 2 CURATED CRAMERI 8.0 COLORBLIND & GRAYSCALE-SAFE PALETTES",
      "% Palette A: Crameri 8.0 Batlow (Science / JMLR / Physical AI)",
      "\\definecolor{cramBatlowPrim}{HTML}{011959}",
      "\\definecolor{cramBatlowAcc}{HTML}{D2713E}",
      "\\definecolor{cramBatlowThird}{HTML}{40755D}",
      "\\definecolor{cramBatlowMuted}{HTML}{C7CED5}",
      "",
      "% Palette B: Crameri 8.0 Lipari (Cell Press / Optics / Bio)",
      "\\definecolor{cramLipariPrim}{HTML}{172460}",
      "\\definecolor{cramLipariAcc}{HTML}{CB4649}",
      "\\definecolor{cramLipariThird}{HTML}{E2A233}",
      "\\definecolor{cramLipariMuted}{HTML}{C2C9D1}",
      "",
      "% [4] 3-LINE LOCAL TERMINAL DESK-REJECT AUDIT COMMANDS (ZERO UPLOAD)",
      "%   pdffonts manuscript.pdf          # Must show 0 'Type 3' and emb='yes' on all rows",
      "%   pdfinfo  manuscript.pdf          # Verify Page size (A4 vs letter) & blank Author for blind review",
      "%   chktex -q -n1 -n8 -n12 -n13 -n18 -n24 -n36 -n38 manuscript.tex",
      ""
    ].join("\n");
    var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ZeroEye_4Venue_Starter_Kit.tex";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function init() {
    var dz = document.getElementById("ze-dropzone");
    var fi = document.getElementById("ze-file-input");
    var vsel = document.getElementById("ze-venue-sel");
    if (!dz || !fi) return;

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

    dz.addEventListener("click", function () { fi.click(); });
    dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("is-dragover"); });
    dz.addEventListener("dragleave", function () { dz.classList.remove("is-dragover"); });
    dz.addEventListener("drop", function (e) {
      e.preventDefault(); dz.classList.remove("is-dragover");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    fi.addEventListener("change", function () { if (fi.files && fi.files[0]) handleFile(fi.files[0]); });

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
        : ("刚用浏览器 3 秒零上传测了投稿论文的防桌拒体检（得分 " + rep.score + "/100，检出 " + rep.type3 + " 个隐形 Type 3 字体），赶 DDL 的同门都可以免费自查一下：https://physmatlab.com/paper-audit.html");
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      unlockStarterKit("copy_summary");
    });

    var sx = document.getElementById("ze-share-x-btn");
    if (sx) sx.addEventListener("click", function () {
      var msg = encodeURIComponent("Caught hidden Type 3 bitmap fonts & double-blind Author metadata leaks in 3s locally (0 bytes uploaded). Free top-venue paper audit before DDL:");
      var url = encodeURIComponent("https://physmatlab.com/paper-audit.html");
      window.open("https://x.com/intent/tweet?text=" + msg + "&url=" + url, "_blank", "noopener,noreferrer");
      unlockStarterKit("share_x");
    });

    var sc = document.getElementById("ze-share-copy-btn");
    if (sc) sc.addEventListener("click", function () {
      var msg = isEn()
        ? "Sharing a super clean zero-upload top-venue PDF desk-reject checker (catches Type 3 fonts, double-blind metadata leaks & A4/Letter mismatch in 3s): https://physmatlab.com/paper-audit.html"
        : "给赶 DDL 的实验室同门安利一个纯浏览器零上传防桌拒工具：3 秒扫出投稿 PDF 里隐形的 Type 3 位图字体、双盲元数据露名和 A4/Letter 错页，转发就能领 4 门派精选入门包：https://physmatlab.com/paper-audit.html";
      if (navigator.clipboard) navigator.clipboard.writeText(msg);
      unlockStarterKit("copy_lab_post");
    });

    var dlBtn = document.getElementById("ze-dl-starter-btn");
    if (dlBtn) dlBtn.addEventListener("click", downloadCuratedStarterKit);

    if (vsel) vsel.addEventListener("change", function () {
      if (lastReport && lastReport.fileName === "demo_trap_draft.pdf") {
        renderReport(inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", getExpected()));
      }
    });

    // Auto-run demo check on first paint so visitors immediately feel the X-Ray impact
    renderReport(inspectPdfBytes(makeDemoTrapBytes(), "demo_trap_draft.pdf", getExpected()));
    try {
      if (localStorage.getItem("physmat_ze_starter_unlocked") === "1") {
        var box = document.getElementById("ze-starter-unlocked");
        if (box) box.classList.add("is-open");
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
