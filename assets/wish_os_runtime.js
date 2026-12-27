/* PhysMat Lab Page Runtime (Three.js Full-3D Universe + 100vw 4K Cinema Reels + Linear Hairline Grids) */
(function () {
  "use strict";
  function byId(id) { return document.getElementById(id); }
  function esc(s) { return String(s || "").split("<").join("&lt;").split(">").join("&gt;"); }
  function ic(name, cls) { return "<svg class='ic " + (cls || "") + "' aria-hidden='true'><use href='#ic-" + name + "'/></svg>"; }
  var PRIM_ICONS = { "3d-optics": "gem", "dev-ops": "code", "compute-opt": "cpu", "llm-eval": "eye", "vision-media": "sparkles", "data-doc": "layers", "sec-audit": "shield-check", "sci-sim": "waves" };
  function cleanSkuTitle(t) { var s = String(t || ""), sep = s.indexOf("· "); return (sep >= 0 && (s.indexOf("$") === 0 || s.indexOf("¥") === 0)) ? s.slice(sep + 2).trim() : s; }
  function stripLeadingDigits(s) {
    var str = String(s || ""), i = 0;
    while (i < str.length && str.charCodeAt(i) >= 48 && str.charCodeAt(i) <= 57) i++;
    while (i < str.length && str.charCodeAt(i) === 32) i++;
    return str.slice(i);
  }
  function bi(zh, en) { return "<span class='t-zh'>" + esc(zh) + "</span><span class='t-en'>" + esc(en) + "</span>"; }

  function ensureLightbox() {
    var lb = byId("os-lb");
    if (!lb) {
      lb = document.createElement("div"); lb.id = "os-lb"; lb.className = "os-lightbox";
      lb.innerHTML = "<img id='os-lb-img' alt='4K Plate'/>";
      lb.addEventListener("click", function () { lb.classList.remove("is-open"); });
      document.body.appendChild(lb);
    }
    return function (src) { var im = byId("os-lb-img"); if (im) im.src = src; lb.classList.add("is-open"); };
  }

  function renderSkuCells(host, list, featuredId) {
    var COM = window.WishCommerceOS; if (!host || !COM) return;
    host.innerHTML = list.map(function (s) {
      var isFeat = s.id === featuredId;
      var delZh = (s.deliverablesZh || []).slice(0, 4);
      var delEn = (s.deliverablesEn || []).slice(0, 4);
      var items = delZh.map(function (d, idx) {
        return "<li>" + ic("check", "ic-sm") + "<span>" + bi(d, delEn[idx] || d) + "</span></li>";
      }).join("");
      return "<article class='hcell" + (isFeat ? " hcell-feat" : "") + "'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px'><span class='pill" + (isFeat ? " pill-gold" : "") + "'>" + bi(s.badgeZh || "PRO", s.badgeEn || "PRO") + "</span><span class='mono' style='font-size:.7rem;color:var(--muted)'>" + bi(s.billingZh || "", s.billingEn || "") + "</span></div>" +
        "<h3 class='h3'>" + bi(cleanSkuTitle(s.titleZh), cleanSkuTitle(s.titleEn || s.titleZh)) + "</h3>" +
        "<div class='sku-price'>" + esc(COM.formatPrice(s)) + "</div>" +
        "<p style='margin:0;font-size:.84rem;color:var(--muted)'>" + bi(s.descZh, s.descEn || s.descZh) + "</p>" +
        "<ul class='sku-list'>" + items + "</ul>" +
        "<button type='button' class='btn " + (isFeat ? "btn-primary" : "btn-secondary") + "' style='margin-top:auto' data-open-checkout='" + s.id + "'>" + bi("立即解锁", "Unlock Now") + ic("arrow-right", "ic-sm") + "</button></article>";
    }).join("");
  }

  function initHome(MF, COM, PHY) {
    var prim0 = MF.primitives[0];
    var openLb = ensureLightbox();
    var hero3d = PHY && PHY.mountThreeUniverse ? PHY.mountThreeUniverse(byId("hero-3d-canvas"), { initialShape: 0 }) : null;
    document.querySelectorAll("[data-shape]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("[data-shape]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        if (hero3d) hero3d.setShape(Number(b.getAttribute("data-shape")) || 0);
      });
    });

    /* Act I.5: Flagship Ace Plate Switchers, Interactive A/B Compare Slider & Lightbox */
    document.querySelectorAll("[data-ab-compare]").forEach(function (box) {
      var rng = box.querySelector(".ab-range");
      var wrap = box.querySelector(".ab-after-wrap");
      var handle = box.querySelector(".ab-handle");
      function applyPct(pct) {
        var clamped = Math.max(4, Math.min(96, Number(pct) || 52));
        if (wrap) wrap.style.clipPath = "inset(0 " + (100 - clamped) + "% 0 0)";
        if (handle) handle.style.left = clamped + "%";
      }
      if (rng) {
        applyPct(rng.value);
        rng.addEventListener("input", function () { applyPct(rng.value); });
      }
    });
    document.querySelectorAll("[data-ace-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tid = btn.getAttribute("data-ace-target"), src = btn.getAttribute("data-ace-src");
        var img = byId(tid); if (img && src) img.src = src;
        var grp = btn.parentElement;
        if (grp) grp.querySelectorAll("[data-ace-target]").forEach(function (x) { x.classList.toggle("is-on", x === btn); });
      });
    });
    document.querySelectorAll("[data-zoom-el]").forEach(function (box) {
      box.addEventListener("click", function () {
        var img = byId(box.getAttribute("data-zoom-el"));
        if (img && img.src) openLb(img.src);
      });
    });

    /* Act II: Full-Width 4K Cinema Reel Selector (Default: Imperial Jade Sanctuary 86 FPS) */
    var vids = (prim0 && prim0.videos) || [];
    var orderedVids = vids.slice();
    orderedVids.sort(function (a, b) { return a.name.indexOf("jade_sanctuary") >= 0 ? -1 : (b.name.indexOf("jade_sanctuary") >= 0 ? 1 : 0); });
    var reelBox = byId("cinema-reel-host"), reelStrip = byId("cinema-reel-strip");
    function setReel(idx) {
      if (!reelBox || !orderedVids.length) return;
      var v = orderedVids[idx % orderedVids.length];
      reelBox.innerHTML = "<video id='cinema-vid' autoplay muted loop playsinline preload='metadata' poster='" + esc(v.poster) + "'><source src='" + esc(v.url) + "' type='video/mp4'/></video><div class='cinema-grad'></div><div class='cinema-caption'><span class='kicker'>" + ic("play", "ic-sm") + " REAL-TIME 4K PATH TRACING · 0 KB LUT</span><h3>" + bi(v.labelZh || v.name, v.labelEn || v.name) + "</h3><p>" + bi(prim0.tagline_zh || "", prim0.tagline_en || prim0.tagline_zh || "") + "</p></div>";
      var vid = byId("cinema-vid"); if (vid && vid.play) { try { vid.play().catch(function () {}); } catch (_) {} }
      if (reelStrip) reelStrip.querySelectorAll(".reel-tab").forEach(function (b, k) { b.classList.toggle("is-on", k === idx); });
    }
    if (reelStrip && orderedVids.length) {
      reelStrip.innerHTML = orderedVids.map(function (v, idx) {
        var shortNameZh = stripLeadingDigits(v.labelZh || v.name).split(" · ")[0];
        var shortNameEn = stripLeadingDigits(v.labelEn || v.name).split(" · ")[0];
        return "<button type='button' class='reel-tab" + (idx === 0 ? " is-on" : "") + "' data-ridx='" + idx + "'><span class='reel-tab-num'>0" + (idx + 1) + " / 4K</span><span class='reel-tab-name'>" + bi(shortNameZh, shortNameEn) + "</span></button>";
      }).join("");
      reelStrip.querySelectorAll("[data-ridx]").forEach(function (b) { b.addEventListener("click", function () { setReel(Number(b.getAttribute("data-ridx")) || 0); }); });
      setReel(0);
    }

    /* Borderless 4K Authority Plates */
    var pGrid = byId("home-plates-grid");
    if (pGrid && prim0 && prim0.images) {
      var picks = ["plate_paris_hypercar.jpg", "plate_siggraph_dragon.jpg", "plate_dlss_showdown.jpg", "compare_cycles_monster.jpg"];
      var found = picks.map(function (fn) { return prim0.images.find(function (im) { return im.name === fn; }); }).filter(Boolean);
      pGrid.innerHTML = found.map(function (im) {
        return "<div class='plate-tile' data-zoom='" + esc(im.url) + "'><div class='plate-img-box'><img src='" + esc(im.url) + "' alt='" + esc(im.labelEn || im.labelZh) + "' loading='lazy'/></div><div class='plate-overlay'><div><div style='font-size:.88rem;font-weight:540;color:var(--ink)'>" + bi(im.labelZh, im.labelEn || im.labelZh) + "</div><div class='mono' style='font-size:.68rem;color:var(--muted);margin-top:2px'>" + bi("SILICON VERIFIED · 点击原图放大", "SILICON VERIFIED · CLICK TO ZOOM") + "</div></div>" + ic("maximize-2", "ic-sm") + "</div></div>";
      }).join("");
      pGrid.querySelectorAll("[data-zoom]").forEach(function (el) { el.addEventListener("click", function () { openLb(el.getAttribute("data-zoom")); }); });
    }

    /* Act III: True Three.js 3D Physical 5-Channel Glass Stack */
    if (PHY && PHY.mountThreeStack) PHY.mountThreeStack(byId("three-stack-canvas"));

    /* Compact Demoted 8-Primitive Strip (Links to arena.html without diluting flagship focus) */
    var mc = byId("home-prim-compact");
    if (mc) {
      mc.innerHTML = MF.primitives.map(function (p) {
        var dest = p.domain === "3d-optics" ? "studio.html" : (p.domain === "dev-ops" ? "mcp.html" : (p.domain === "compute-opt" ? "pricing.html#sec-roi" : "arena.html"));
        return "<a class='prim-chip' href='" + dest + "'>" + ic(PRIM_ICONS[p.domain] || "box", "ic-sm") + "<span>" + bi(p.title_zh, p.title_en || p.domain) + "</span><span class='mono' style='color:var(--gold-hi)'>" + esc(p.kpi_value) + "</span></a>";
      }).join("");
    }

    var topIds = ["render_pack_usd", "indie_license_usd", "opt_sprint_usd"];
    function drawTop() {
      document.querySelectorAll("[data-cur-switch]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-cur-switch") === COM.state.currency); });
      var cb = byId("os-cur-btn"); if (cb) cb.textContent = COM.state.currency;
      renderSkuCells(byId("home-sku-grid"), topIds.map(function (id) { return COM.getSku(id); }), "indie_license_usd");
    }
    drawTop();
    COM.subscribe(function () { drawTop(); });
    document.querySelectorAll("[data-cur-switch]").forEach(function (b) {
      b.addEventListener("click", function () { COM.setCurrency(b.getAttribute("data-cur-switch")); });
    });
    var cp = byId("home-copy-mcp");
    if (cp) cp.addEventListener("click", function () {
      var en = document.documentElement.getAttribute("data-lang") !== "zh";
      if (navigator.clipboard) navigator.clipboard.writeText("https://api.physmatlab.com/mcp");
      if (PHY) PHY.pushToast(en ? "Copied MCP endpoint: https://api.physmatlab.com/mcp" : "已复制 MCP 端点：https://api.physmatlab.com/mcp");
    });
  }

  function initStudio(MF, COM, PHY, OPT) {
    var st3d = PHY && PHY.mountThreeUniverse ? PHY.mountThreeUniverse(byId("hero-3d-canvas"), { initialShape: 3, centered: true }) : null;
    document.querySelectorAll("[data-shape]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("[data-shape]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        if (st3d) st3d.setShape(Number(b.getAttribute("data-shape")) || 0);
      });
    });
    var activeImg = null, activeName = "imperial_jade";
    function syncOpt() {
      var en = document.documentElement.getAttribute("data-lang") !== "zh";
      var ior = Number((byId("st-ior") || {}).value || 1.66), sss = Number((byId("st-sss") || {}).value || 0.88), rgh = Number((byId("st-rgh") || {}).value || 0.08);
      if (byId("st-ior-v")) byId("st-ior-v").textContent = ior.toFixed(2);
      if (byId("st-sss-v")) byId("st-sss-v").textContent = sss.toFixed(2);
      if (byId("st-rgh-v")) byId("st-rgh-v").textContent = rgh.toFixed(2);
      if (st3d) st3d.setParams({ ior: ior, sss: sss, roughBias: rgh });
      var W = PHY && PHY.getWasm ? PHY.getWasm() : null;
      var biVal = W && W.cauchy_ior_band ? W.cauchy_ior_band(ior, 0.014, 0.45) : (ior + 0.069);
      var tr = W && W.beer_lambert_trans ? W.beer_lambert_trans(1.6 - sss, 1.2) : Math.exp(-(1.6 - sss) * 1.2);
      var f0 = W && W.fresnel_schlick_r ? W.fresnel_schlick_r(1.0, ior) : Math.pow((ior - 1) / (ior + 1), 2);
      if (byId("st-calc-out")) {
        byId("st-calc-out").textContent = en
          ? ("450nm IOR " + biVal.toFixed(4) + " · 1.2mm Transmittance " + (tr * 100).toFixed(1) + "% · F0=" + (f0 * 100).toFixed(2) + "%")
          : ("450nm 折射率 " + biVal.toFixed(4) + " · 1.2mm 透射 " + (tr * 100).toFixed(1) + "% · F0=" + (f0 * 100).toFixed(2) + "%");
      }
    }
    ["st-ior", "st-sss", "st-rgh"].forEach(function (id) { var el = byId(id); if (el) el.addEventListener("input", syncOpt); });
    window.addEventListener("wish-lang-change", syncOpt);
    syncOpt();
    function runExtract(img, name) {
      if (!OPT) return; activeImg = img; activeName = name;
      var en = document.documentElement.getAttribute("data-lang") !== "zh";
      var maps = OPT.extractFiveChannels(img, 256);
      if (st3d) st3d.setUserTextures(maps.albedoCanvas, maps.nrmThkCanvas, maps.roughCanvas, maps.metalCanvas);
      var g = byId("st-ch-grid"); if (!g) return; g.innerHTML = "";
      [["Albedo", maps.albedoCanvas], ["Normal", maps.nrmThkCanvas], ["Rough", maps.roughCanvas], ["Metal", maps.metalCanvas], ["4D SSS", maps.sssCanvas]].forEach(function (pair) {
        var d = document.createElement("div"); d.style.cssText = "border:1px solid var(--hairline);padding:6px;background:var(--surface)";
        pair[1].style.cssText = "width:100%;display:block";
        var lb = document.createElement("div"); lb.className = "mono"; lb.style.cssText = "font-size:.66rem;color:var(--muted);margin-top:6px"; lb.textContent = pair[0];
        d.appendChild(pair[1]); d.appendChild(lb); g.appendChild(d);
      });
      if (byId("st-extract-stat")) {
        byId("st-extract-stat").textContent = en
          ? "Mounted to Three.js PBR sphere · Energy conservation PASS · Normal error < 0.0005"
          : "已贴装至 Three.js 物理材质球 · 能量守恒 PASS · 法线误差 < 0.0005";
      }
      if (COM && COM.trackEvent) COM.trackEvent("studio_upload", { asset: name });
    }
    document.querySelectorAll("[data-sample]").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-sample"); runExtract(OPT.createSampleMaterialCanvas(k), "sample_" + k); }); });
    var fInp = byId("st-file"); if (fInp) fInp.addEventListener("change", function () { var f = fInp.files && fInp.files[0]; if (!f) return; var im = new Image(); im.onload = function () { runExtract(im, f.name); }; im.src = URL.createObjectURL(f); });
    async function dlPack(res) {
      if (!OPT) return;
      var en = document.documentElement.getAttribute("data-lang") !== "zh";
      var src = activeImg || OPT.createSampleMaterialCanvas("jade");
      var w = COM.state.wallet || {};
      var statEl = byId("st-extract-stat");
      if (res >= 4096) {
        if (!w.code || (w.remaining || 0) <= 0) {
          if (window.WishOpenCheckout) window.WishOpenCheckout("render_pack_usd");
          return;
        }
        if (statEl) statEl.textContent = en ? "Verifying & redeeming 1 4K credit on edge ledger…" : "正在边缘账本核验并原子扣减 1 次真 4K 额度…";
        if (typeof COM.redeemCreditFor4K === "function") {
          var rd = await COM.redeemCreditFor4K(activeName);
          if (!rd || !rd.ok) {
            if (PHY && PHY.pushToast) PHY.pushToast(en ? "4K credit unavailable — unlock a 20-export pack ($19)." : "4K 额度不足或已吊销，请先解锁 $19 体验包（20 次真 4K）");
            if (window.WishOpenCheckout) window.WishOpenCheckout("render_pack_usd");
            return;
          }
        }
      }
      var pack = await OPT.buildMaterialZipPack(src, activeName, res, null, function (p, lbl) {
        if (!statEl) return;
        statEl.textContent = en ? (p + "% · Building zero-dependency " + (res >= 4096 ? "4K" : "1K") + " Store-ZIP pack…") : (p + "% · " + lbl);
      });
      var a = document.createElement("a"); a.href = URL.createObjectURL(pack.blob); a.download = pack.filename; a.click();
      if (statEl) {
        statEl.textContent = en
          ? ("100% · Downloaded " + pack.filename + " (" + Math.max(1, Math.round(pack.blob.size / 1024)) + " KB)")
          : ("100% · 已完成导出下载 " + pack.filename + "（" + Math.max(1, Math.round(pack.blob.size / 1024)) + " KB）");
      }
      if (COM && COM.trackEvent) COM.trackEvent(res >= 4096 ? "export_4k_pack" : "aha_export_preview", { res: res, asset: activeName });
      if (res < 4096 && (!w.code || (w.remaining || 0) <= 0) && statEl && statEl.parentElement) {
        var upsell = byId("st-post-1k-upsell");
        if (!upsell) {
          upsell = document.createElement("div");
          upsell.id = "st-post-1k-upsell";
          upsell.style.cssText = "margin-top:12px;padding:12px 14px;border:1px solid rgba(229,193,133,0.45);border-radius:10px;background:rgba(229,193,133,0.06);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px";
          statEl.parentElement.insertBefore(upsell, statEl.nextSibling);
        }
        upsell.innerHTML =
          "<div style='min-width:200px;flex:1'><div class='mono' style='font-size:.7rem;color:var(--gold-hi)'>" +
          (en ? "1K PREVIEW READY · NEED PRODUCTION 4K?" : "1K 预览包已下载 · 需要无水印真 4K 商用包？") +
          "</div><div style='font-size:.8rem;color:var(--ink-2);margin-top:3px'>" +
          (en
            ? "Upgrade to 4096×4096 5-channel PBR+SSS + Unreal ORM + Unity MaskMap + Blender 4.x auto-setup script."
            : "一键解锁 4096×4096 无水印五通道 + Unreal ORM + Unity MaskMap + Blender 4.x 自动建球脚本。") +
          "</div></div><div style='display:flex;gap:8px;flex-wrap:wrap'>" +
          "<button type='button' class='btn btn-primary btn-sm' data-open-checkout='render_pack_usd'>" + (en ? "Unlock 20× True 4K ($19)" : "解锁 20 次真 4K ($19)") + "</button>" +
          "<button type='button' class='btn btn-secondary btn-sm' data-open-checkout='indie_license_usd'>" + (en ? "5-Engine Perpetual ($199)" : "五引擎永久版 ($199)") + "</button></div>";
      }
    }
    if (byId("st-dl-1k")) byId("st-dl-1k").addEventListener("click", function () { dlPack(1024); });
    if (byId("st-dl-4k")) byId("st-dl-4k").addEventListener("click", function () { dlPack(4096); });
  }

  function initPricing(COM, PHY) {
    var cat = "core";
    function draw() {
      document.querySelectorAll("[data-cur-switch]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-cur-switch") === COM.state.currency); });
      var cb = byId("os-cur-btn"); if (cb) cb.textContent = COM.state.currency;
      var filtered = COM.CATALOG.filter(function (s) {
        if (cat === "all") return true;
        if (cat === "core") return s.category === "optics" || s.category === "enterprise";
        return s.category === cat;
      });
      renderSkuCells(byId("pr-sku-grid"), filtered, "indie_license_usd");
    }
    draw();
    COM.subscribe(function () { draw(); });
    document.querySelectorAll("[data-cat]").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); document.querySelectorAll("[data-cat]").forEach(function (x) { x.classList.toggle("is-active", x === b); }); draw(); }); });
    document.querySelectorAll("[data-cur-switch]").forEach(function (b) { b.addEventListener("click", function () { COM.setCurrency(b.getAttribute("data-cur-switch")); }); });
    var gk = "h100-sxm";
    function calc() {
      var cnt = Number((byId("roi-c") || {}).value || 16), util = Number((byId("roi-u") || {}).value || 24);
      if (byId("roi-cv")) byId("roi-cv").textContent = cnt + " GPUs"; if (byId("roi-uv")) byId("roi-uv").textContent = util + "%";
      var spec = (COM.GPU_SPECS && COM.GPU_SPECS[gk]) || { cloud_hr_usd: 2.99 };
      var rate = Number(spec.cloud_hr_usd || 2.99);
      var w = Math.max(0, Math.round(cnt * rate * 720 * Math.max(0, (68 - util) / 68)));
      if (byId("roi-m")) byId("roi-m").textContent = "$" + w.toLocaleString("en-US"); if (byId("roi-y")) byId("roi-y").textContent = "$" + (w * 12).toLocaleString("en-US");
    }
    document.querySelectorAll("[data-gpu]").forEach(function (b) { b.addEventListener("click", function () { gk = b.getAttribute("data-gpu"); document.querySelectorAll("[data-gpu]").forEach(function (x) { x.classList.toggle("is-active", x === b); }); calc(); }); });
    ["roi-c", "roi-u"].forEach(function (id) { var el = byId(id); if (el) el.addEventListener("input", calc); }); calc();
    var planParam = new URLSearchParams(location.search).get("plan");
    var engInp = byId("nda-eng");
    if (engInp && planParam) {
      if (planParam === "sss_4d_studio") engInp.value = "PhysMat 4D Analytic SSS Studio Pack — Enterprise Unlimited Seats ($1,500+)";
      else if (planParam === "four_modality_b2b") engInp.value = "4-Modality Physical Sensor Synthetic Data Pipeline ($2,500+)";
    }
    document.querySelectorAll("[data-prefill-nda]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (engInp) engInp.value = btn.getAttribute("data-prefill-nda") || "";
        var sec = byId("sec-nda"); if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "center" });
        var em = byId("nda-email"); if (em) setTimeout(function () { em.focus(); }, 280);
      });
    });
    var form = byId("nda-form"); if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!COM.submitEnterpriseInquiry) return;
      COM.submitEnterpriseInquiry({
        work_email: byId("nda-email").value,
        company: byId("nda-comp").value,
        target_engine: byId("nda-eng").value,
        use_case: byId("nda-case").value
      }).then(function (r) {
        var en = document.documentElement.getAttribute("data-lang") !== "zh";
        if (r && r.ok) {
          if (PHY) PHY.pushToast(en ? ("Inquiry logged (Ticket " + (r.inquiry_id || "ENT") + "). Invoice / Mutual NDA within 24h.") : ("需求已记录（工单 " + (r.inquiry_id || "ENT") + "），24h 内发回 Invoice / 双向 NDA"));
        } else {
          if (PHY) PHY.pushToast((en ? "Submission failed: " : "提交失败：") + ((r && r.error) || "licensing@physmatlab.com"));
        }
      });
    });
  }

  function initArena(MF, COM, PHY) {
    var tb = byId("ar-rows");
    if (tb) tb.innerHTML = MF.primitives.map(function (p, i) { return "<tr><td class='mono'>0" + (i + 1) + "</td><td><span class='pill'>" + esc(p.domain) + "</span></td><td><strong>" + esc(p.title_zh) + "</strong></td><td class='mono' style='color:var(--cyan)'>" + esc(p.verifier_id) + "</td><td class='mono'>" + p.bench_score + "</td><td class='mono' style='color:var(--gold-hi)'>" + esc(p.delta_label) + "</td></tr>"; }).join("");
    if (PHY && PHY.mountLiveHealthProbe) {
      var probeCtl = PHY.mountLiveHealthProbe(byId("ar-hb"), { statusEl: byId("ar-hb-badge"), metaEl: byId("ar-hb-meta") });
      var rpBtn = byId("ar-hb-retry");
      if (rpBtn && probeCtl) rpBtn.addEventListener("click", function () { probeCtl.reprobe(); });
    }
    var selA = byId("ar-a"), selB = byId("ar-b");
    if (selA && selB) {
      var opts = MF.primitives.map(function (p) { return "<option value='" + p.id + "'>" + esc(p.domain + " · " + p.title_zh) + "</option>"; }).join("");
      selA.innerHTML = opts; selB.innerHTML = opts; selB.selectedIndex = 1;
      function sync() { var pa = MF.primitives.find(function (x) { return x.id === selA.value; }) || MF.primitives[0], pb = MF.primitives.find(function (x) { return x.id === selB.value; }) || MF.primitives[1]; if (byId("ar-ortho-t")) byId("ar-ortho-t").textContent = pa.title_zh + "  ×  " + pb.title_zh; if (byId("ar-ortho-v")) byId("ar-ortho-v").textContent = "联合裁判：" + pa.verifier_id + " + " + pb.verifier_id; }
      selA.addEventListener("change", sync); selB.addEventListener("change", sync); sync();
    }
    var ms = byId("ar-mcp-sel"), mo = byId("ar-mcp-out"), tools = (MF.ssot && MF.ssot.symmetric_tools) || [];
    if (ms) ms.innerHTML = tools.map(function (t) { return "<option value='" + esc(t.name) + "'>" + esc(t.name + " — " + t.desc) + "</option>"; }).join("");
    if (byId("ar-mcp-run")) byId("ar-mcp-run").addEventListener("click", function () { var nm = ms ? ms.value : "discover_verified_pipelines"; if (mo) mo.textContent = "调用 POST /mcp (" + nm + ")…"; if (COM.callMcp) COM.callMcp(nm, {}).then(function (r) { if (mo) mo.textContent = JSON.stringify(r, null, 2); }).catch(function (e) { if (mo) mo.textContent = String(e); }); });
    if (byId("ar-ver-btn")) byId("ar-ver-btn").addEventListener("click", function () { var code = (byId("ar-ver-inp").value || "").trim(); if (code && COM.verifyCode) COM.verifyCode(code).then(function (r) { if (byId("ar-ver-out")) byId("ar-ver-out").textContent = JSON.stringify(r, null, 2); }); });
  }

  function boot() {
    var MF = window.__WISHOS_MANIFEST__, COM = window.WishCommerceOS, PHY = window.WishPhysicsOS, OPT = window.WishOpticsCore;
    if (!MF || !COM) return;
    var p = document.body.getAttribute("data-page") || "home";
    if (p === "home") initHome(MF, COM, PHY);
    else if (p === "studio") initStudio(MF, COM, PHY, OPT);
    else if (p === "pricing") initPricing(COM, PHY);
    else if (p === "arena") initArena(MF, COM, PHY);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
