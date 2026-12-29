/* PhysMat PDF/UA-1 & ADA Title II Local WASM32 Inspector + Cloud veraPDF Auto-Remediator (Zero-Regex) */
(function () {
  "use strict";
  var API_BASE = "https://api.physmatlab.com";
  var wasmExports = null;
  var currentPdfBytes = null;
  var currentFileName = "CS101_University_Course_Syllabus_Untagged.pdf";
  var lastOutPdfB64 = "";
  var lastOutCert = null;

  function $(id) { return document.getElementById(id); }

  function countSubstr(hay, needle) {
    var n = 0, pos = 0;
    while (true) {
      var idx = hay.indexOf(needle, pos);
      if (idx < 0) break;
      n++;
      pos = idx + needle.length;
    }
    return n;
  }

  function hasAny(hay, list) {
    for (var i = 0; i < list.length; i++) {
      if (hay.indexOf(list[i]) >= 0) return true;
    }
    return false;
  }

  function buildUniversitySyllabusSamplePdfBytes() {
    var pageTexts = [
      "BT /F1 18 Tf 50 730 Td (CS 101: Introduction to Computing - Course Syllabus) Tj 0 -28 Td /F1 11 Tf (Department of Computer Science | Canvas / Brightspace 6-Page Handout) Tj 0 -22 Td (Instructor Office Hours: Mon/Wed 2:00 PM | Grading: Labs 40%, Exams 60%) Tj 0 -22 Td (Untagged legacy course PDF requiring DOJ ADA Title II / ISO 14289-1 remediation.) Tj ET",
      "BT /F1 15 Tf 50 730 Td (Page 2: Weekly Lecture Schedule & Required Readings) Tj 0 -24 Td /F1 11 Tf (Weeks 1-7: Algorithms, Data Structures, Memory Models, and Accessibility Basics.) Tj ET",
      "BT /F1 15 Tf 50 730 Td (Page 3: Lab Assignments & Submission Guidelines) Tj 0 -24 Td /F1 11 Tf (All lab reports must be submitted via Canvas LMS prior to Friday 11:59 PM.) Tj ET",
      "BT /F1 15 Tf 50 730 Td (Page 4: Midterm & Final Examination Policies) Tj 0 -24 Td /F1 11 Tf (Exam dates, makeup accommodations, and approved calculator policies.) Tj ET",
      "BT /F1 15 Tf 50 730 Td (Page 5: Academic Integrity & AI Usage Policy) Tj 0 -24 Td /F1 11 Tf (Students must disclose generative tool usage per university honor code.) Tj ET",
      "BT /F1 15 Tf 50 730 Td (Page 6: Campus Disability & Accessibility Resources) Tj 0 -24 Td /F1 11 Tf (Contact the Office of Digital Accessibility for alternate-format course materials.) Tj ET"
    ];
    var n = pageTexts.length;
    var fontObjNum = 3;
    var kidsRefs = [];
    for (var i = 0; i < n; i++) {
      kidsRefs.push((4 + i * 2) + " 0 R");
    }
    var objs = [
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
      "2 0 obj << /Type /Pages /Kids [" + kidsRefs.join(" ") + "] /Count " + n + " >> endobj\n",
      fontObjNum + " 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
    ];
    for (var j = 0; j < n; j++) {
      var pageNum = 4 + j * 2;
      var contentNum = pageNum + 1;
      var st = pageTexts[j];
      objs.push(pageNum + " 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 " + fontObjNum + " 0 R >> >> /Contents " + contentNum + " 0 R >> endobj\n");
      objs.push(contentNum + " 0 obj << /Length " + st.length + " >> stream\n" + st + "\nendstream endobj\n");
    }
    var pad10 = function (v) {
      var s = String(v);
      while (s.length < 10) s = "0" + s;
      return s;
    };
    var out = "%PDF-1.4\n";
    var offs = [];
    for (var k = 0; k < objs.length; k++) {
      offs.push(out.length);
      out += objs[k];
    }
    var xrefPos = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n";
    for (var m = 0; m < offs.length; m++) {
      out += pad10(offs[m]) + " 00000 n \n";
    }
    out += "trailer << /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n";
    return new TextEncoder().encode(out);
  }

  function buildMinimalSamplePdfBytes() {
    var p = "%PDF-1.4\n" +
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n" +
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n" +
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n" +
      "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n" +
      "5 0 obj << /Length 126 >> stream\n" +
      "BT /F1 18 Tf 50 720 Td (Annual Municipal Budget Summary 2026) Tj 0 -30 Td /F1 11 Tf (Legacy untagged PDF requiring ADA Title II PDF/UA-1 remediation.) Tj ET\n" +
      "endstream endobj\n" +
      "xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000309 00000 n \n" +
      "trailer << /Size 6 /Root 1 0 R >>\nstartxref\n486\n%%EOF\n";
    return new TextEncoder().encode(p);
  }

  function scanPdfBinaryLocal(u8) {
    var chunkSize = 65536;
    var maxBytes = Math.min(u8.length, 16 * 1024 * 1024);
    var parts = [];
    for (var i = 0; i < maxBytes; i += chunkSize) {
      var sub = u8.subarray(i, Math.min(maxBytes, i + chunkSize));
      parts.push(String.fromCharCode.apply(null, sub));
    }
    var raw = parts.join("");

    var pagesA = countSubstr(raw, "/Type /Page") - countSubstr(raw, "/Type /Pages");
    var pagesB = countSubstr(raw, "/Type/Page") - countSubstr(raw, "/Type/Pages");
    var pages = Math.max(1, pagesA + pagesB);

    var hasStruct = raw.indexOf("/StructTreeRoot") >= 0;
    var hasMarked = raw.indexOf("/MarkInfo") >= 0 && hasAny(raw, ["/Marked true", "/Marked  true"]);
    var hasLang = hasAny(raw, ["/Lang (", "/Lang(", "/Lang <", "/Lang<"]);
    var hasDisplayTitle = hasAny(raw, ["/DisplayDocTitle true", "/DisplayDocTitle  true"]);
    var hasPdfUaXmp = raw.indexOf("pdfuaid:part") >= 0;
    var hasTitle = hasAny(raw, ["/Title (", "/Title(", "/Title <", "/Title<", "<dc:title"]);
    var imgCount = countSubstr(raw, "/Subtype /Image") + countSubstr(raw, "/Subtype/Image");
    var altCount = countSubstr(raw, "/Alt (") + countSubstr(raw, "/Alt(") + countSubstr(raw, "/Alt <") + countSubstr(raw, "/Alt<");
    var missingAlt = Math.max(0, imgCount - altCount);
    var hasTextLayer = hasAny(raw, ["/Type /Font", "/Type/Font", "/BaseFont", "BT\n", "BT\r", " Tj", " TJ"]);

    var mask = 0;
    if (hasStruct) mask |= 1;
    if (hasMarked) mask |= 2;
    if (hasLang) mask |= 4;
    if (hasDisplayTitle) mask |= 8;
    if (hasPdfUaXmp) mask |= 16;
    if (hasTitle) mask |= 32;
    if (missingAlt === 0) mask |= 64;
    if (hasTextLayer) mask |= 128;

    var isScanned = hasTextLayer ? 0 : 1;
    var score = 0, viols = 0, mktCents = pages * 700, ourCents = 1900, tier = 1, manH = 48, autoS = 20;
    if (wasmExports && typeof wasmExports.pdfua_score_from_mask === "function") {
      score = Number(wasmExports.pdfua_score_from_mask(BigInt(mask), BigInt(missingAlt), 0n));
      viols = Number(wasmExports.pdfua_violation_count(BigInt(mask), BigInt(missingAlt), 0n));
      mktCents = Number(wasmExports.pdfua_market_cost_cents(BigInt(pages), BigInt(imgCount), BigInt(isScanned)));
      ourCents = Number(wasmExports.pdfua_recommended_price_cents(BigInt(pages)));
      tier = Number(wasmExports.pdfua_recommended_tier(BigInt(pages)));
      manH = Number(wasmExports.pdfua_manual_hours(BigInt(pages), BigInt(isScanned)));
      autoS = Number(wasmExports.pdfua_auto_sec(BigInt(pages), BigInt(isScanned)));
    }

    return {
      pages: pages,
      bytes: u8.length,
      imgCount: imgCount,
      missingAlt: missingAlt,
      isScanned: isScanned === 1,
      score: score,
      viols: viols,
      mktUsd: Math.round(mktCents / 100),
      ourUsd: Math.round(ourCents / 100),
      tier: tier,
      manH: manH,
      autoS: autoS,
      checks: [
        { clause: "ISO 14289-1 7.1", label: "Logical /StructTreeRoot", ok: hasStruct },
        { clause: "ISO 14289-1 6.2", label: "/MarkInfo /Marked true", ok: hasMarked },
        { clause: "WCAG 3.1.1", label: "Document /Lang Tag", ok: hasLang },
        { clause: "ISO 14289-1 7.1", label: "/DisplayDocTitle true", ok: hasDisplayTitle },
        { clause: "ISO 14289-1 5", label: "XMP pdfuaid:part=1", ok: hasPdfUaXmp },
        { clause: "WCAG 2.4.2", label: "Document /Title", ok: hasTitle },
        { clause: "WCAG 1.1.1", label: "Images with /Alt (" + altCount + "/" + imgCount + ")", ok: missingAlt === 0 },
        { clause: "WCAG 1.4.5", label: "Selectable Text Layer", ok: hasTextLayer }
      ]
    };
  }

  function renderScan(scan, fileName) {
    if ($("ada-score-num")) $("ada-score-num").textContent = scan.score + " / 100";
    if ($("ada-score-sub")) {
      $("ada-score-sub").textContent = fileName + " · " + scan.pages + " page(s) · " + (scan.bytes / 1024).toFixed(1) + " KB · " + scan.viols + " violation(s) detected locally";
    }
    var pillEl = $("ada-risk-pill");
    if (pillEl) {
      pillEl.textContent = scan.score >= 85 ? "LOW RISK" : (scan.score >= 50 ? "MODERATE RISK" : "HIGH ADA RISK");
      pillEl.style.color = scan.score >= 85 ? "var(--cyan)" : "#f87171";
    }
    var listEl = $("ada-rule-list");
    if (listEl) {
      listEl.innerHTML = scan.checks.map(function (c) {
        return "<div class='ada-rule'><span><b>" + c.label + "</b> <span style='color:var(--muted);font-size:.7rem'>(" + c.clause + ")</span></span><span class='" + (c.ok ? "ada-pass" : "ada-fail") + "'>" + (c.ok ? "PASS" : "FAIL") + "</span></div>";
      }).join("");
    }
    if ($("ada-mkt-price")) $("ada-mkt-price").textContent = "$" + scan.mktUsd + " – $" + Math.round(scan.mktUsd * 2.1);
    if ($("ada-mkt-eta")) $("ada-mkt-eta").textContent = "Turnaround: " + scan.manH + "h (" + Math.round(scan.manH / 24) + "–5 business days)";
    if ($("ada-our-price")) $("ada-our-price").textContent = "$" + scan.ourUsd + (scan.tier === 2 ? "/mo" : "");
    if ($("ada-our-eta")) $("ada-our-eta").textContent = "Turnaround: ~" + scan.autoS + " seconds (24/7 Cloud)";

    document.querySelectorAll(".ada-tier").forEach(function (el) {
      el.classList.toggle("is-rec", Number(el.getAttribute("data-tier") || 0) === scan.tier);
    });
  }

  function hexToRgb(hex) {
    var h = String(hex || "#000000").replace("#", "");
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }

  function updateContrast() {
    if (!wasmExports || typeof wasmExports.pdfua_wcag_contrast !== "function") return;
    var fg = hexToRgb($("ada-fg") ? $("ada-fg").value : "#4b5563");
    var bg = hexToRgb($("ada-bg") ? $("ada-bg").value : "#ffffff");
    var cr = wasmExports.pdfua_wcag_contrast(fg[0], fg[1], fg[2], bg[0], bg[1], bg[2]);
    var okAA = cr >= 4.5;
    var okLarge = cr >= 3.0;
    var out = $("ada-contrast-out");
    if (out) {
      out.textContent = "CR " + cr.toFixed(2) + ":1 · " + (okAA ? "WCAG AA PASS" : (okLarge ? "LARGE TEXT ONLY" : "AA FAIL (<4.5:1)"));
      out.style.color = okAA ? "var(--cyan)" : "#f87171";
    }
  }

  function triggerDownloadBase64(b64, filename, mime) {
    var bin = atob(b64);
    var u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var blob = new Blob([u8], { type: mime });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  async function runCloudRemediation(isFull) {
    if (!currentPdfBytes) {
      currentPdfBytes = buildUniversitySyllabusSamplePdfBytes();
      renderScan(scanPdfBinaryLocal(currentPdfBytes), currentFileName);
    }
    var statusEl = $("ada-status-msg");
    var certEl = $("ada-cert-box");
    var safeTitle = String(currentFileName || "Course Document")
      .split(".pdf").join("")
      .split("_").join(" ")
      .slice(0, 96);
    var headers = {
      "content-type": "application/pdf",
      "x-pdf-ua-lang": "en-US",
      "x-pdf-ua-title": safeTitle
    };
    var endpoint = API_BASE + (isFull ? "/v1/pdf-ada/remediate" : "/v1/pdf-ada/preview");
    if (isFull) {
      var code = String($("ada-voucher-inp") ? $("ada-voucher-inp").value : "").trim();
      if (!code) {
        if (statusEl) statusEl.textContent = "Please paste your paid Order / Voucher Code first (or run Free Page-1 Live Test).";
        return;
      }
      headers["x-voucher-code"] = code;
    }
    if (statusEl) statusEl.textContent = isFull ? "Running full-document cloud PDF/UA-1 remediation + official veraPDF audit…" : "Running live Page-1 cloud remediation + official veraPDF verification…";
    try {
      var t0 = performance.now();
      var resp = await fetch(endpoint, { method: "POST", headers: headers, body: currentPdfBytes });
      var data = await resp.json().catch(function () { return null; });
      if (!resp.ok || !data || !data.ok) {
        if (statusEl) statusEl.textContent = "Cloud engine returned HTTP " + resp.status + ": " + ((data && data.error) || "error");
        return;
      }
      var sec = ((performance.now() - t0) / 1000).toFixed(1);
      lastOutPdfB64 = data.pdf_base64 || "";
      lastOutCert = data.certificate || {};
      var bef = lastOutCert.verapdf_before || {};
      var aft = lastOutCert.verapdf_after || {};
      if (statusEl) {
        statusEl.textContent = "Done in " + sec + "s! veraPDF: " + (aft.compliant ? "100% COMPLIANT PASS · " : "") + "failed rules " + bef.failed_rules + " -> " + aft.failed_rules + " (fixed " + (lastOutCert.rules_fixed_delta || 0) + " rules, " + (lastOutCert.checks_fixed_delta || 0) + " checks).";
      }
      if (certEl) {
        certEl.style.display = "block";
        certEl.textContent = JSON.stringify(lastOutCert, null, 2);
      }
      if ($("ada-dl-pdf-btn")) $("ada-dl-pdf-btn").style.display = "inline-flex";
      if ($("ada-dl-cert-btn")) $("ada-dl-cert-btn").style.display = "inline-flex";
    } catch (e) {
      if (statusEl) statusEl.textContent = "Network error reaching cloud remediation API: " + String(e && e.message || e);
    }
  }

  async function startCheckout(sku) {
    var statusEl = $("ada-status-msg");
    if (statusEl) statusEl.textContent = "Creating instant Creem checkout session for " + sku + "…";
    try {
      var r = await fetch(API_BASE + "/v1/checkout/creem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sku: sku, page: "/pdf-ada.html", utm_source: "pdf_ada_tool" })
      });
      var j = await r.json().catch(function () { return null; });
      var url = j && (j.checkout_url || j.fallback_url);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        if (statusEl) statusEl.textContent = "Unified PhysMat Compute Credits checkout opened in new tab (P-Card / Card / Apple Pay supported). Paste your Order Voucher Code above right after payment to unlock full-document PDF/UA-1 remediation immediately — or email hello@physmatlab.com for a formal campus PO invoice.";
      } else {
        if (statusEl) statusEl.textContent = "Checkout unavailable right now; please check pricing.html.";
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = "Checkout error: " + String(e && e.message || e);
    }
  }

  async function loadPdfFile(file) {
    if (!file) return;
    currentFileName = file.name || "uploaded.pdf";
    var ab = await file.arrayBuffer();
    currentPdfBytes = new Uint8Array(ab);
    var scan = scanPdfBinaryLocal(currentPdfBytes);
    renderScan(scan, currentFileName);
    if ($("ada-file-label")) $("ada-file-label").textContent = "Loaded locally: " + currentFileName + " (" + scan.pages + " pages, 0 bytes uploaded)";
  }

  async function init() {
    try {
      var r = await fetch("assets/wasm/pdf_ua_guard.wasm");
      var buf = await r.arrayBuffer();
      var inst = await WebAssembly.instantiate(buf, {});
      wasmExports = inst.instance.exports;
    } catch (e) {
      console.warn("pdf_ua_guard.wasm fallback:", e);
    }

    updateContrast();
    currentPdfBytes = buildUniversitySyllabusSamplePdfBytes();
    renderScan(scanPdfBinaryLocal(currentPdfBytes), currentFileName);

    var dz = $("ada-dropzone"), fi = $("ada-file-input");
    if (dz && fi) {
      dz.addEventListener("click", function () { fi.click(); });
      fi.addEventListener("change", function () { if (fi.files && fi.files[0]) loadPdfFile(fi.files[0]); });
      dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("is-dragover"); });
      dz.addEventListener("dragleave", function () { dz.classList.remove("is-dragover"); });
      dz.addEventListener("drop", function (e) {
        e.preventDefault();
        dz.classList.remove("is-dragover");
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadPdfFile(e.dataTransfer.files[0]);
      });
    }
    if ($("ada-edu-demo-btn")) {
      $("ada-edu-demo-btn").addEventListener("click", function () {
        currentFileName = "CS101_University_Course_Syllabus_Untagged.pdf";
        currentPdfBytes = buildUniversitySyllabusSamplePdfBytes();
        renderScan(scanPdfBinaryLocal(currentPdfBytes), currentFileName);
        $("ada-edu-demo-btn").classList.add("is-active");
        if ($("ada-demo-btn")) $("ada-demo-btn").classList.remove("is-active");
      });
    }
    if ($("ada-demo-btn")) {
      $("ada-demo-btn").addEventListener("click", function () {
        currentFileName = "sample_municipal_budget_untagged.pdf";
        currentPdfBytes = buildMinimalSamplePdfBytes();
        renderScan(scanPdfBinaryLocal(currentPdfBytes), currentFileName);
        $("ada-demo-btn").classList.add("is-active");
        if ($("ada-edu-demo-btn")) $("ada-edu-demo-btn").classList.remove("is-active");
      });
    }
    if ($("ada-fg")) $("ada-fg").addEventListener("input", updateContrast);
    if ($("ada-bg")) $("ada-bg").addEventListener("input", updateContrast);
    if ($("ada-preview-btn")) $("ada-preview-btn").addEventListener("click", function () { runCloudRemediation(false); });
    if ($("ada-full-btn")) $("ada-full-btn").addEventListener("click", function () { runCloudRemediation(true); });
    if ($("ada-dl-pdf-btn")) {
      $("ada-dl-pdf-btn").addEventListener("click", function () {
        if (lastOutPdfB64) triggerDownloadBase64(lastOutPdfB64, currentFileName.replace(".pdf", "") + "_pdfua1_remediated.pdf", "application/pdf");
      });
    }
    if ($("ada-dl-cert-btn")) {
      $("ada-dl-cert-btn").addEventListener("click", function () {
        if (lastOutCert) triggerDownloadBase64(btoa(unescape(encodeURIComponent(JSON.stringify(lastOutCert, null, 2)))), "verapdf_compliance_certificate.json", "application/json");
      });
    }
    document.querySelectorAll(".ada-buy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { startCheckout(btn.getAttribute("data-sku")); });
    });

    fetch(API_BASE + "/v1/pdf-ada/health").then(function (r) { return r.json(); }).then(function (j) {
      var b = $("ada-cloud-badge");
      if (b) {
        b.textContent = j && j.ok ? "CLOUD VERAPDF 1.30: ONLINE" : "CLOUD VERAPDF: STANDBY";
        b.style.color = j && j.ok ? "var(--cyan)" : "#f87171";
      }
    }).catch(function () {
      var b = $("ada-cloud-badge");
      if (b) b.textContent = "CLOUD VERAPDF: CHECKING";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
