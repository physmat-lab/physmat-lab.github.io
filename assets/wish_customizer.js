/* ============================================================================
 * PhysMat Lab — Instant Scoped Customizer Engine (Zero-Latency · URL Deep-Link)
 * Deterministically prices 4 bounded custom tracks, renders Apache ECharts
 * cost breakdown, and connects to both Creem/Base USDC Checkout & D1 Tickets.
 * ============================================================================ */
(function () {
  "use strict";

  var API_BASE = "https://api.physmatlab.com";
  var ECHART_INST = null;
  var STATE = {
    track: "sss",
    sss_engines: ["UE5.4-5.9", "Unity_UPM"],
    sss_presets: 12,
    sss_tier: "studio_5",
    data_mods: ["RGB_4DSSS", "Planck_LWIR", "BeerLambert_Chem", "Fresnel_Stokes"],
    data_frames_k: 25,
    data_regime: "industrial_thermal",
    wasm_domain: "ExactQuant_DD106",
    wasm_target: "wasm32_npm",
    qed_venues: ["Lighter_0bp", "Hyperliquid"],
    qed_tier: "pro_key_39"
  };

  function sumMulti(groupName) {
    var total = 0;
    var labels = [];
    document.querySelectorAll('[data-multi="' + groupName + '"] .cust-chip.is-on').forEach(function (b) {
      total += Number(b.getAttribute("data-add") || 0);
      labels.push(b.getAttribute("data-val") || b.textContent.trim());
    });
    return { total: total, vals: labels };
  }

  function readSingle(groupName) {
    var active = document.querySelector('[data-single="' + groupName + '"] .cust-chip.is-on');
    return {
      val: active ? (active.getAttribute("data-val") || "") : "",
      add: active ? Number(active.getAttribute("data-add") || 0) : 0,
      label: active ? active.textContent.trim() : ""
    };
  }

  function computeQuote() {
    var items = [];
    var total = 0;
    var sla = "24–48h";
    var title = "";
    var billing = "USD one-time · 14-day technical guarantee";
    var checkoutSku = "opt_sprint_usd";
    var payAction = "checkout";
    var spec = { protocol: "PHYSMAT_SCOPED_CUSTOM_V1", track: STATE.track, confidentiality: "STERILE_ARTIFACT_ONLY" };

    if (STATE.track === "sss") {
      title = "Custom 4D Analytic SSS Pack";
      var eng = sumMulti("sss_engines");
      var tier = readSingle("sss_tier");
      var presetAdd = Math.max(0, STATE.sss_presets - 12) * 18;
      items.push({ k: "Core 4D SSS Base (0 KB LUT)", v: 499 });
      if (eng.total > 0) items.push({ k: "Extra Engine Targets (" + eng.vals.length + ")", v: eng.total });
      if (presetAdd > 0) items.push({ k: "Extra Optical Presets (+" + (STATE.sss_presets - 12) + ")", v: presetAdd });
      if (tier.add > 0) items.push({ k: "License / Sprint Upgrade", v: tier.add });
      sla = tier.val === "sprint_integration" ? "5 Days (Sprint)" : "24–48h";
      checkoutSku = tier.val === "sprint_integration" ? "opt_sprint_usd" : "indie_license_usd";
      spec.engines = eng.vals;
      spec.calibrated_presets = STATE.sss_presets;
      spec.license_tier = tier.val;
    } else if (STATE.track === "data") {
      title = "4-Modality Physical AI Dataset";
      var mods = sumMulti("data_mods");
      var reg = readSingle("data_regime");
      var frameCost = Math.round(STATE.data_frames_k * 55);
      items.push({ k: "Conservation-Exact Pipeline Base", v: 1200 });
      if (mods.total > 0) items.push({ k: "Synchronized Modalities (" + mods.vals.length + ")", v: mods.total });
      items.push({ k: STATE.data_frames_k + ",000 Registered Frames", v: frameCost });
      if (reg.add > 0) items.push({ k: "Thermal Regime Calibration", v: reg.add });
      sla = STATE.data_frames_k > 100 ? "4–5 Days" : "48–72h";
      checkoutSku = "gpu_audit_5d_usd";
      spec.modalities = mods.vals;
      spec.frames_count = STATE.data_frames_k * 1000;
      spec.regime = reg.val;
      spec.audit_gate = "physdata_lint_wasm_0_violations";
    } else if (STATE.track === "wasm") {
      title = "Deterministic WASM32 / CUDA Kernel";
      var dom = readSingle("wasm_domain");
      var tgt = readSingle("wasm_target");
      items.push({ k: "Zero-Import Kernel Base + Test Suite", v: 399 });
      if (dom.add > 0) items.push({ k: "Domain Complexity (" + dom.val + ")", v: dom.add });
      if (tgt.add > 0) items.push({ k: "Target Backend (" + tgt.val + ")", v: tgt.add });
      sla = tgt.val === "cuda_sprint" ? "5 Days (CUDA)" : (tgt.val === "native_avx2" ? "48h" : "24h");
      checkoutSku = tgt.val === "cuda_sprint" ? "opt_sprint_usd" : "indie_license_usd";
      spec.operator_family = dom.val;
      spec.delivery_artifact = tgt.val;
    } else {
      title = "QED Orderflow Feed & Guard";
      var ven = sumMulti("qed_venues");
      var qt = readSingle("qed_tier");
      var baseQ = qt.val === "pro_key_39" ? 39 : (qt.val === "dedicated_feed" ? 499 : 1500);
      items.push({ k: "QED Core Access Tier", v: baseQ });
      if (qt.val !== "pro_key_39" && ven.total > 0) items.push({ k: "Additional Venue Feeds", v: ven.total });
      sla = qt.val === "pro_key_39" ? "Instant (<30s)" : "24h Deployment";
      billing = qt.val === "custom_guard_sprint" ? "USD one-time sprint" : "USD / month · Base USDC or Card";
      checkoutSku = qt.val === "pro_key_39" ? "ratchet_pro_monthly_usd" : "opt_sprint_usd";
      if (qt.val === "pro_key_39") payAction = "qed_terminal";
      spec.venues = ven.vals;
      spec.access_tier = qt.val;
    }

    total = items.reduce(function (acc, it) { return acc + it.v; }, 0);
    spec.estimated_total_usd = total;
    spec.delivery_sla = sla;
    return { title: title, items: items, total: total, sla: sla, billing: billing, checkoutSku: checkoutSku, payAction: payAction, spec: spec };
  }

  function renderChart(items) {
    var host = document.getElementById("cust-echart-break");
    if (!host || !window.echarts) return;
    if (!ECHART_INST) ECHART_INST = window.echarts.init(host, null, { renderer: "canvas" });
    var light = document.documentElement.getAttribute("data-theme") === "ivory";
    var palette = ["#5eead4", "#38bdf8", "#e5c185", "#34d399"];
    ECHART_INST.setOption({
      backgroundColor: "transparent",
      animationDuration: 220,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: light ? "rgba(255,255,255,0.96)" : "rgba(10,12,18,0.96)",
        borderColor: light ? "rgba(15,15,16,0.14)" : "rgba(255,255,255,0.14)",
        textStyle: { color: light ? "#18181b" : "#f4f5f8", fontFamily: "Geist Mono, monospace", fontSize: 11 },
        valueFormatter: function (v) { return "$" + Number(v || 0).toLocaleString(); }
      },
      grid: { left: 10, right: 16, top: 10, bottom: 22, containLabel: true },
      xAxis: {
        type: "value",
        splitLine: { lineStyle: { color: light ? "rgba(15,15,16,0.07)" : "rgba(255,255,255,0.06)" } },
        axisLabel: { color: light ? "#66666d" : "#788095", fontSize: 10, fontFamily: "Geist Mono, monospace", formatter: "${value}" }
      },
      yAxis: {
        type: "category",
        data: items.map(function (it) { return it.k.length > 22 ? it.k.slice(0, 21) + "…" : it.k; }),
        axisLine: { lineStyle: { color: light ? "rgba(15,15,16,0.15)" : "rgba(255,255,255,0.12)" } },
        axisLabel: { color: light ? "#18181b" : "#cbd5e1", fontSize: 10, fontFamily: "Geist Mono, monospace" }
      },
      series: [{
        type: "bar",
        barWidth: 14,
        data: items.map(function (it, idx) { return { value: it.v, itemStyle: { color: palette[idx % palette.length], borderRadius: [0, 4, 4, 0] } }; })
      }]
    });
  }

  function syncUrlHash(q) {
    try {
      var params = new URLSearchParams();
      params.set("track", STATE.track);
      params.set("usd", String(q.total));
      if (STATE.track === "sss") params.set("presets", String(STATE.sss_presets));
      if (STATE.track === "data") params.set("frames_k", String(STATE.data_frames_k));
      history.replaceState(null, "", location.pathname + "?" + params.toString());
    } catch (_) {}
  }

  function refresh() {
    var q = computeQuote();
    var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    setT("cust-summary-title", q.title);
    setT("cust-total-usd", "$" + q.total.toLocaleString());
    setT("cust-sla-badge", "SLA: " + q.sla);
    setT("cust-billing-note", q.billing);
    setT("cust-pay-lbl", q.payAction === "qed_terminal" ? "Activate $39/mo Key on QED Terminal ↗" : ("Instant Lock-In Checkout ($" + q.total.toLocaleString() + " · USDC / Card)"));

    var ul = document.getElementById("cust-line-items");
    if (ul) {
      ul.innerHTML = q.items.map(function (it) {
        return "<li><span>" + it.k + "</span><strong class='mono'>$" + it.v.toLocaleString() + "</strong></li>";
      }).join("");
    }

    var pre = document.getElementById("cust-spec-json");
    if (pre) pre.textContent = JSON.stringify(q.spec, null, 2);

    var payBtn = document.getElementById("cust-instant-pay");
    if (payBtn) {
      payBtn.setAttribute("data-active-sku", q.checkoutSku);
      payBtn.setAttribute("data-pay-action", q.payAction);
    }

    renderChart(q.items);
    syncUrlHash(q);
  }

  function selectTrack(trackId) {
    STATE.track = trackId;
    document.querySelectorAll("[data-ctrack]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-ctrack") === trackId);
    });
    document.querySelectorAll("[data-cpanel]").forEach(function (p) {
      p.hidden = p.getAttribute("data-cpanel") !== trackId;
    });
    refresh();
  }

  function boot() {
    var qp = new URLSearchParams(location.search);
    var initTrack = qp.get("track");
    if (initTrack && ["sss", "data", "wasm", "qed"].indexOf(initTrack) >= 0) STATE.track = initTrack;
    var pr = Number(qp.get("presets"));
    if (pr >= 5 && pr <= 40) {
      STATE.sss_presets = pr;
      var inp = document.getElementById("in-sss-presets");
      if (inp) inp.value = String(pr);
    }
    var fk = Number(qp.get("frames_k"));
    if (fk >= 10 && fk <= 250) {
      STATE.data_frames_k = fk;
      var inf = document.getElementById("in-data-frames");
      if (inf) inf.value = String(fk);
    }

    document.querySelectorAll("[data-ctrack]").forEach(function (b) {
      b.addEventListener("click", function () { selectTrack(b.getAttribute("data-ctrack")); });
    });

    document.querySelectorAll("[data-multi] .cust-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var box = btn.parentElement;
        var activeCount = box.querySelectorAll(".cust-chip.is-on").length;
        if (btn.classList.contains("is-on") && activeCount <= 1) return;
        btn.classList.toggle("is-on");
        refresh();
      });
    });

    document.querySelectorAll("[data-single] .cust-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.parentElement.querySelectorAll(".cust-chip").forEach(function (x) { x.classList.remove("is-on"); });
        btn.classList.add("is-on");
        refresh();
      });
    });

    var slSss = document.getElementById("in-sss-presets");
    if (slSss) {
      slSss.addEventListener("input", function () {
        STATE.sss_presets = Number(slSss.value) || 12;
        var l = document.getElementById("lbl-sss-presets");
        if (l) l.textContent = STATE.sss_presets + " Presets";
        refresh();
      });
    }

    var slData = document.getElementById("in-data-frames");
    if (slData) {
      slData.addEventListener("input", function () {
        STATE.data_frames_k = Number(slData.value) || 25;
        var l = document.getElementById("lbl-data-frames");
        if (l) l.textContent = STATE.data_frames_k + ",000 Frames";
        refresh();
      });
    }

    var cpUrl = document.getElementById("cust-copy-url");
    if (cpUrl) {
      cpUrl.addEventListener("click", function () {
        if (navigator.clipboard) navigator.clipboard.writeText(location.href);
        if (window.PhysMatToast) window.PhysMatToast("Copied shareable quote URL");
      });
    }
    var cpJson = document.getElementById("cust-copy-json");
    if (cpJson) {
      cpJson.addEventListener("click", function () {
        var pre = document.getElementById("cust-spec-json");
        if (navigator.clipboard && pre) navigator.clipboard.writeText(pre.textContent || "");
        if (window.PhysMatToast) window.PhysMatToast("Copied scoped specification JSON");
      });
    }

    var payBtn = document.getElementById("cust-instant-pay");
    if (payBtn) {
      payBtn.addEventListener("click", function () {
        var act = payBtn.getAttribute("data-pay-action");
        if (act === "qed_terminal") {
          window.open("https://api.physmatlab.com/qed/#onboarding", "_blank", "noopener,noreferrer");
          return;
        }
        var sku = payBtn.getAttribute("data-active-sku") || "opt_sprint_usd";
        if (typeof window.WishOpenCheckout === "function") {
          window.WishOpenCheckout(sku);
        } else {
          location.href = "pricing.html#sec-pricing";
        }
      });
    }

    var form = document.getElementById("cust-order-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = computeQuote();
        var st = document.getElementById("cust-ticket-status");
        var email = ((document.getElementById("cust-email") || {}).value || "").trim();
        var org = ((document.getElementById("cust-org") || {}).value || "").trim();
        var note = ((document.getElementById("cust-note") || {}).value || "").trim();
        if (st) st.textContent = "Locking scoped specification into PhysMat D1 Fulfillment Queue…";
        fetch(API_BASE + "/v1/enterprise/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            company: org,
            engine: q.title + " ($" + q.total + " · " + q.sla + ")",
            use_case: JSON.stringify(q.spec) + (note ? ("\nBuyer Note: " + note) : "")
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.ok) {
              var tid = d.ticket_id || d.inquiry_id || "LOCKED";
              if (st) st.textContent = "LOCKED · Ticket " + tid + " · Est. $" + q.total + " (" + q.sla + "). Confirmation & Mutual NDA/Invoice dispatched to " + email;
              if (window.PhysMatToast) window.PhysMatToast("Scoped Order Ticket " + tid + " Locked!");
            } else {
              if (st) st.textContent = "Submission notice: " + ((d && d.error) || "please email licensing@physmatlab.com with the copied JSON spec.");
            }
          })
          .catch(function (err) {
            if (st) st.textContent = "Network fallback — email licensing@physmatlab.com with copied spec JSON (" + String(err) + ")";
          });
      });
    }

    selectTrack(STATE.track);
    window.addEventListener("resize", function () { if (ECHART_INST) ECHART_INST.resize(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
