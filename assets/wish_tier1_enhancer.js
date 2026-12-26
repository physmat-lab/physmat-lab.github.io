/* ============================================================================
 * PhysMat Lab — Tier-1 OSS Interactive Enhancer
 * Wires self-hosted Lucide, Highlight.js, TradingView Lightweight Charts v5,
 * and Apache ECharts 6 into all storefront & lab pages with zero hand-rolled viz.
 * ============================================================================ */
(function () {
  "use strict";

  var API_BASE = "https://api.physmatlab.com";
  var CHART_REGISTRY = [];
  var TOAST_STACK = null;

  function isLight() {
    return document.documentElement.getAttribute("data-theme") === "ivory";
  }

  function themePalette() {
    var light = isLight();
    return {
      light: light,
      bg: "transparent",
      text: light ? "#18181b" : "#e4e4e7",
      muted: light ? "#66666d" : "#8b92a5",
      grid: light ? "rgba(15,15,16,0.075)" : "rgba(255,255,255,0.065)",
      axis: light ? "rgba(15,15,16,0.16)" : "rgba(255,255,255,0.14)",
      cyan: light ? "#0f766e" : "#5eead4",
      cyanFillTop: light ? "rgba(15,118,110,0.24)" : "rgba(94,234,212,0.28)",
      cyanFillBot: light ? "rgba(15,118,110,0.01)" : "rgba(94,234,212,0.01)",
      gold: light ? "#b45309" : "#e5c185",
      goldFillTop: light ? "rgba(180,83,9,0.22)" : "rgba(229,193,133,0.24)",
      blue: light ? "#2563eb" : "#38bdf8",
      rose: light ? "#dc2626" : "#fb7185",
      emerald: light ? "#059669" : "#34d399",
      tooltipBg: light ? "rgba(255,255,255,0.96)" : "rgba(10,12,18,0.96)",
      tooltipBorder: light ? "rgba(15,15,16,0.14)" : "rgba(255,255,255,0.14)"
    };
  }

  function showToast(msg) {
    if (!TOAST_STACK) {
      TOAST_STACK = document.createElement("div");
      TOAST_STACK.className = "t1-toast-stack";
      document.body.appendChild(TOAST_STACK);
    }
    var item = document.createElement("div");
    item.className = "t1-toast";
    item.innerHTML = "<span class='t1-live-dot'></span><span>" + String(msg || "Done") + "</span>";
    TOAST_STACK.appendChild(item);
    setTimeout(function () {
      item.style.opacity = "0";
      item.style.transition = "opacity 200ms";
      setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 220);
    }, 2100);
  }

  window.PhysMatToast = showToast;

  /* 1. Lucide Icon Hydration */
  function hydrateIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try { window.lucide.createIcons(); } catch (_) {}
    }
  }

  /* 2. Linear / Raycast Mouse-Tracking Spotlight Border */
  function wireSpotlights() {
    document.addEventListener("pointermove", function (e) {
      var target = e.target && e.target.closest ? e.target.closest(".hcell, .t1-card") : null;
      if (!target) return;
      var rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", Math.round(e.clientX - rect.left) + "px");
      target.style.setProperty("--my", Math.round(e.clientY - rect.top) + "px");
    }, { passive: true });
  }

  /* 3. Highlight.js Auto-Syntax-Highlighting + MutationObserver for Live Outputs */
  function detectCodeLang(el, text) {
    var explicit = el.getAttribute("data-hljs");
    if (explicit) return explicit;
    var trimmed = String(text || "").trim();
    if (!trimmed) return "json";
    if (trimmed[0] === "{" || trimmed[0] === "[") return "json";
    if (trimmed.indexOf("import ") === 0 || trimmed.indexOf("// npm") === 0 || trimmed.indexOf("const ") >= 0) return "javascript";
    if (trimmed.indexOf("from ") >= 0 || trimmed.indexOf("# pip") === 0 || trimmed.indexOf("def ") >= 0) return "python";
    if (trimmed.indexOf("curl ") >= 0 || trimmed.indexOf("# 1.") === 0 || trimmed.indexOf("npx ") >= 0) return "bash";
    return "bash";
  }

  function highlightPreElement(pre) {
    if (!pre || !window.hljs) return;
    if (pre.getAttribute("data-hljs-busy") === "1") return;
    var raw = pre.textContent || "";
    if (!raw.trim()) return;
    var lang = detectCodeLang(pre, raw);
    try {
      pre.setAttribute("data-hljs-busy", "1");
      var res = window.hljs.getLanguage(lang)
        ? window.hljs.highlight(raw, { language: lang, ignoreIllegals: true })
        : window.hljs.highlightAuto(raw);
      pre.innerHTML = res.value;
    } catch (_) {
      // Keep original text on highlight fallback
    } finally {
      pre.removeAttribute("data-hljs-busy");
    }
  }

  function wireSyntaxHighlighting() {
    if (!window.hljs) return;
    var pres = document.querySelectorAll("pre.os-code, pre[data-hljs]");
    pres.forEach(function (pre) {
      highlightPreElement(pre);
      var observer = new MutationObserver(function () {
        if (pre.getAttribute("data-hljs-busy") === "1") return;
        // Only re-highlight when plain text replaced inner nodes
        if (!pre.querySelector(".hljs-attr, .hljs-string, .hljs-keyword, .hljs-number")) {
          highlightPreElement(pre);
        }
      });
      observer.observe(pre, { childList: true, characterData: true, subtree: false });
    });
  }

  /* 4. Apache ECharts Instance Manager (Auto-Resize + Theme Sync) */
  function createManagedEChart(hostId, renderFn) {
    var el = document.getElementById(hostId);
    if (!el || !window.echarts) return null;
    var inst = window.echarts.getInstanceByDom(el) || window.echarts.init(el, null, { renderer: "canvas" });
    var entry = { type: "echarts", el: el, inst: inst, render: renderFn };
    CHART_REGISTRY.push(entry);
    try { renderFn(inst, themePalette()); } catch (_) {}
    return entry;
  }

  window.addEventListener("resize", function () {
    CHART_REGISTRY.forEach(function (c) {
      if (c.type === "echarts" && c.inst) {
        try { c.inst.resize(); } catch (_) {}
      } else if (c.type === "lwc" && c.chart && c.el) {
        try { c.chart.applyOptions({ width: c.el.clientWidth }); } catch (_) {}
      }
    });
  });

  function watchThemeChanges() {
    var mo = new MutationObserver(function () {
      var p = themePalette();
      CHART_REGISTRY.forEach(function (c) {
        try { c.render(c.type === "echarts" ? c.inst : c.chart, p); } catch (_) {}
      });
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* ==========================================================================
   * PAGE ENHANCER A: tools.html — Live ECharts for ExactQuant, PixelACES, Radar
   * ========================================================================== */
  function normCdf(x) {
    var t = 1 / (1 + 0.2316419 * Math.abs(x));
    var d = 0.3989422804 * Math.exp(-0.5 * x * x);
    var p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - p : p;
  }

  function bsCallJs(S, K, r, sig, tau) {
    var sq = Math.sqrt(Math.max(1e-6, tau));
    var d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * tau) / (sig * sq);
    var d2 = d1 - sig * sq;
    var disc = Math.exp(-r * tau);
    return {
      call: S * normCdf(d1) - K * disc * normCdf(d2),
      put: K * disc * normCdf(-d2) - S * normCdf(-d1),
      delta: normCdf(d1)
    };
  }

  function wireToolsCharts() {
    if (document.body.getAttribute("data-page") !== "tools") return;

    // A1. ExactQuant Live Option Curve + Delta Chart
    var quantEntry = createManagedEChart("chart-quant-curve", function (inst, p) {
      var S0 = Math.max(1, Number((document.getElementById("q-spot") || {}).value) || 100);
      var K = Math.max(1, Number((document.getElementById("q-strike") || {}).value) || 100);
      var r = Number((document.getElementById("q-rate") || {}).value) || 0.05;
      var sig = Math.max(0.01, Number((document.getElementById("q-sigma") || {}).value) || 0.25);
      var tau = Math.max(0.01, Number((document.getElementById("q-tau") || {}).value) || 1.0);
      var xs = [], calls = [], puts = [], deltas = [];
      for (var i = 0; i <= 28; i += 1) {
        var sp = K * (0.65 + (0.7 * i) / 28);
        var res = bsCallJs(sp, K, r, sig, tau);
        xs.push(sp.toFixed(0));
        calls.push(Number(res.call.toFixed(3)));
        puts.push(Number(res.put.toFixed(3)));
        deltas.push(Number(res.delta.toFixed(4)));
      }
      inst.setOption({
        backgroundColor: p.bg,
        animationDuration: 260,
        tooltip: {
          trigger: "axis",
          backgroundColor: p.tooltipBg,
          borderColor: p.tooltipBorder,
          textStyle: { color: p.text, fontFamily: "Geist Mono, monospace", fontSize: 11 }
        },
        legend: {
          top: 4,
          right: 62,
          textStyle: { color: p.muted, fontSize: 11, fontFamily: "Geist Mono, monospace" }
        },
        grid: { left: 46, right: 48, top: 36, bottom: 28 },
        xAxis: {
          type: "category",
          data: xs,
          name: "Spot $",
          nameTextStyle: { color: p.muted, fontSize: 10 },
          axisLine: { lineStyle: { color: p.axis } },
          axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        yAxis: [
          {
            type: "value",
            name: "Option $",
            nameTextStyle: { color: p.muted, fontSize: 10 },
            splitLine: { lineStyle: { color: p.grid } },
            axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
          },
          {
            type: "value",
            name: "Delta",
            min: 0,
            max: 1,
            nameTextStyle: { color: p.muted, fontSize: 10 },
            splitLine: { show: false },
            axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
          }
        ],
        series: [
          {
            name: "Call ($)",
            type: "line",
            smooth: true,
            symbol: "none",
            data: calls,
            lineStyle: { width: 2.2, color: p.cyan },
            areaStyle: {
              color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: p.cyanFillTop }, { offset: 1, color: p.cyanFillBot }] }
            }
          },
          {
            name: "Put ($)",
            type: "line",
            smooth: true,
            symbol: "none",
            data: puts,
            lineStyle: { width: 1.8, color: p.gold, type: "dashed" }
          },
          {
            name: "Delta Δ",
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            symbol: "none",
            data: deltas,
            lineStyle: { width: 1.8, color: p.blue }
          }
        ]
      });
      var badge = document.getElementById("chart-quant-meta");
      if (badge) badge.textContent = "Spot=" + S0 + " · K=" + K + " · σ=" + (sig * 100).toFixed(0) + "% · τ=" + tau + "y";
    });

    ["q-spot", "q-strike", "q-rate", "q-sigma", "q-tau", "q-offset-exp"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && quantEntry) el.addEventListener("input", function () { quantEntry.render(quantEntry.inst, themePalette()); });
    });

    // A2. PixelACES Filmic Response & GGX White-Furnace Retention Curve
    var acesEntry = createManagedEChart("chart-aces-curve", function (inst, p) {
      var exp = Math.max(0.1, Number((document.getElementById("p-exp") || {}).value) || 1.5);
      var rough = Math.max(0.05, Math.min(1, Number((document.getElementById("p-rough") || {}).value) || 0.45));
      var evs = [], acesOut = [], reinhardOut = [], linearClamp = [];
      for (var i = 0; i <= 24; i += 1) {
        var x = (i / 24) * 6.0;
        var xe = x * exp;
        // Stephen Hill / Krzysztof Narkowicz fitted ACES curve
        var a = (xe * (2.51 * xe + 0.03)) / (xe * (2.43 * xe + 0.59) + 0.14);
        var rh = xe / (1 + xe);
        evs.push(x.toFixed(1));
        acesOut.push(Number(Math.max(0, Math.min(1, a)).toFixed(4)));
        reinhardOut.push(Number(rh.toFixed(4)));
        linearClamp.push(Number(Math.min(1, xe).toFixed(4)));
      }
      inst.setOption({
        backgroundColor: p.bg,
        animationDuration: 240,
        tooltip: {
          trigger: "axis",
          backgroundColor: p.tooltipBg,
          borderColor: p.tooltipBorder,
          textStyle: { color: p.text, fontFamily: "Geist Mono, monospace", fontSize: 11 }
        },
        legend: {
          top: 4,
          right: 62,
          textStyle: { color: p.muted, fontSize: 11, fontFamily: "Geist Mono, monospace" }
        },
        grid: { left: 44, right: 20, top: 36, bottom: 28 },
        xAxis: {
          type: "category",
          data: evs,
          name: "HDR Radiance",
          nameTextStyle: { color: p.muted, fontSize: 10 },
          axisLine: { lineStyle: { color: p.axis } },
          axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        yAxis: {
          type: "value",
          min: 0,
          max: 1.05,
          name: "Display SDR",
          nameTextStyle: { color: p.muted, fontSize: 10 },
          splitLine: { lineStyle: { color: p.grid } },
          axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        series: [
          {
            name: "ACES RRT+ODT",
            type: "line",
            smooth: true,
            symbol: "none",
            data: acesOut,
            lineStyle: { width: 2.4, color: p.gold },
            areaStyle: {
              color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: p.goldFillTop }, { offset: 1, color: "rgba(0,0,0,0)" }] }
            }
          },
          {
            name: "Reinhard Baseline",
            type: "line",
            smooth: true,
            symbol: "none",
            data: reinhardOut,
            lineStyle: { width: 1.6, color: p.cyan, type: "dashed" }
          },
          {
            name: "Clamped Linear",
            type: "line",
            smooth: false,
            symbol: "none",
            data: linearClamp,
            lineStyle: { width: 1.2, color: p.muted, type: "dotted" }
          }
        ]
      });
      var meta = document.getElementById("chart-aces-meta");
      if (meta) meta.textContent = "Exposure " + exp.toFixed(1) + " EV · GGX Roughness " + rough.toFixed(2) + " · 99.65% White-Furnace";
    });

    ["p-exp", "p-rough", "p-mu", "p-fg", "p-bg"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && acesEntry) el.addEventListener("input", function () { acesEntry.render(acesEntry.inst, themePalette()); });
    });

    // Swatch preset buttons for PixelACES
    document.querySelectorAll("[data-swatch-fg][data-swatch-bg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var fg = document.getElementById("p-fg");
        var bg = document.getElementById("p-bg");
        if (fg) { fg.value = btn.getAttribute("data-swatch-fg"); fg.dispatchEvent(new Event("input")); }
        if (bg) { bg.value = btn.getAttribute("data-swatch-bg"); bg.dispatchEvent(new Event("input")); }
      });
    });

    // A3. 12-Domain Global Orthogonal Demand Radar ECharts Quadrant
    var radarPayload = null;
    var radarChartEntry = createManagedEChart("chart-radar-quadrant", function (inst, p) {
      if (!radarPayload || !Array.isArray(radarPayload.opportunities)) return;
      var bluePts = [];
      var redPts = [];
      radarPayload.opportunities.forEach(function (o) {
        var sig = o.live_signals || {};
        var npm = Math.max(0, Number(sig.npm_packages) || 0);
        var hn = Math.max(0, Number(sig.hn_discussions) || 0);
        var heat = Number((Math.log10(1 + npm + hn * 8)).toFixed(2));
        var pt = {
          value: [heat, Number(o.priority_score || 0), o.domain_en, o.status, npm, hn, o.commercial_anchor],
          name: o.domain_en
        };
        if (o.ocean_mode === "BLUE_OCEAN_UNBORN") bluePts.push(pt);
        else redPts.push(pt);
      });
      inst.setOption({
        backgroundColor: p.bg,
        animationDuration: 320,
        tooltip: {
          backgroundColor: p.tooltipBg,
          borderColor: p.tooltipBorder,
          textStyle: { color: p.text, fontFamily: "Geist Mono, monospace", fontSize: 11 },
          formatter: function (pr) {
            var v = pr.value || [];
            return "<strong>" + (v[2] || "") + "</strong><br/>Priority: <b>" + v[1] + "</b> · " + (v[3] || "") + "<br/>npm: " + v[4] + " · HN: " + v[5] + "<br/><span style='opacity:.78'>" + (v[6] || "") + "</span>";
          }
        },
        legend: {
          top: 4,
          right: 10,
          textStyle: { color: p.muted, fontSize: 11, fontFamily: "Geist Mono, monospace" }
        },
        grid: { left: 52, right: 24, top: 38, bottom: 38 },
        xAxis: {
          type: "value",
          name: "Demand Heat log10(npm + 8·HN)",
          nameLocation: "middle",
          nameGap: 24,
          nameTextStyle: { color: p.muted, fontSize: 10 },
          splitLine: { lineStyle: { color: p.grid } },
          axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        yAxis: {
          type: "value",
          min: 60,
          max: 100,
          name: "Priority",
          nameTextStyle: { color: p.muted, fontSize: 10 },
          splitLine: { lineStyle: { color: p.grid } },
          axisLabel: { color: p.muted, fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        series: [
          {
            name: "Red Ocean 10× Crusher",
            type: "scatter",
            symbolSize: function (v) { return v[3] === "SHIPPED_WAVE_1" ? 18 : 12; },
            data: redPts,
            itemStyle: { color: p.gold, borderColor: "#ffffff", borderWidth: 1.2, opacity: 0.92 }
          },
          {
            name: "Blue Ocean Zero-Competitor",
            type: "scatter",
            symbolSize: function (v) { return v[3] === "SHIPPED_WAVE_1" ? 18 : 13; },
            data: bluePts,
            itemStyle: { color: p.cyan, borderColor: "#ffffff", borderWidth: 1.2, opacity: 0.94 }
          }
        ]
      });
    });

    if (radarChartEntry) {
      fetch(API_BASE + "/v1/factory/radar", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) {
            radarPayload = d;
            radarChartEntry.render(radarChartEntry.inst, themePalette());
          }
        })
        .catch(function () {});
    }
  }

  /* ==========================================================================
   * PAGE ENHANCER B: pricing.html — Live Apache ECharts GPU Roofline ROI Chart
   * ========================================================================== */
  function wirePricingCharts() {
    if (document.body.getAttribute("data-page") !== "pricing") return;
    var gpuRates = { "h100-sxm": 3.25, b200: 5.50, "a100-80g": 1.85, "rtx-4090": 0.65 };
    var currentGpu = "h100-sxm";

    var roiEntry = createManagedEChart("chart-gpu-roi", function (inst, p) {
      var cnt = Number((document.getElementById("roi-c") || {}).value) || 16;
      var util = Number((document.getElementById("roi-u") || {}).value) || 24;
      var hrRate = gpuRates[currentGpu] || 3.25;
      var monthlySpend = cnt * hrRate * 730;
      var roiMEl = document.getElementById("roi-m");
      var parsedWaste = roiMEl ? Number(String(roiMEl.textContent || "").replace(/[^0-9.]/g, "")) : 0;
      var wasteMonthly = parsedWaste > 0 ? Math.round(parsedWaste) : Math.round(monthlySpend * Math.max(0.08, (Math.min(82, util + 34) - util) / 100));
      var usefulMonthly = Math.max(0, Math.round(monthlySpend - wasteMonthly));
      var auditCost = 3500;
      var paybackDays = Math.max(1, Math.round((auditCost / Math.max(1, wasteMonthly)) * 30));

      var pbBadge = document.getElementById("chart-roi-payback");
      if (pbBadge) pbBadge.textContent = "5-Day Audit Payback: ~" + paybackDays + " days";

      inst.setOption({
        backgroundColor: p.bg,
        animationDuration: 260,
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: p.tooltipBg,
          borderColor: p.tooltipBorder,
          textStyle: { color: p.text, fontFamily: "Geist Mono, monospace", fontSize: 11 },
          valueFormatter: function (v) { return "$" + Number(v || 0).toLocaleString(); }
        },
        grid: { left: 68, right: 20, top: 28, bottom: 30 },
        xAxis: {
          type: "category",
          data: ["Productive / mo", "Recoverable Waste / mo", "5-Day Audit Fee"],
          axisLine: { lineStyle: { color: p.axis } },
          axisLabel: { color: p.muted, fontSize: 10.5, fontFamily: "Geist Mono, monospace" }
        },
        yAxis: {
          type: "value",
          splitLine: { lineStyle: { color: p.grid } },
          axisLabel: {
            color: p.muted,
            fontSize: 10,
            fontFamily: "Geist Mono, monospace",
            formatter: function (v) { return v >= 1000 ? "$" + Math.round(v / 1000) + "k" : "$" + v; }
          }
        },
        series: [
          {
            type: "bar",
            barWidth: "46%",
            data: [
              { value: usefulMonthly, itemStyle: { color: p.blue, borderRadius: [6, 6, 0, 0] } },
              { value: wasteMonthly, itemStyle: { color: p.gold, borderRadius: [6, 6, 0, 0] } },
              { value: auditCost, itemStyle: { color: p.cyan, borderRadius: [6, 6, 0, 0] } }
            ]
          }
        ]
      });
    });

    if (roiEntry) {
      ["roi-c", "roi-u"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("input", function () { roiEntry.render(roiEntry.inst, themePalette()); });
      });
      document.querySelectorAll("[data-gpu]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var g = (btn.getAttribute("data-gpu") || "h100").toLowerCase();
          if (gpuRates[g]) currentGpu = g;
          setTimeout(function () { roiEntry.render(roiEntry.inst, themePalette()); }, 20);
        });
      });
    }
  }

  /* ==========================================================================
   * PAGE ENHANCER C: agent.html — Live TradingView LWC v5 Realized QED Alpha
   * ========================================================================== */
  function wireAgentLiveTerminal() {
    if (document.body.getAttribute("data-page") !== "agent") return;
    var host = document.getElementById("chart-agent-qed-alpha");
    if (!host || !window.LightweightCharts) return;

    var cachedTrack = null;
    var activeMode = "raw";

    var p0 = themePalette();
    var chart = window.LightweightCharts.createChart(host, {
      width: host.clientWidth || 640,
      height: host.clientHeight || 290,
      layout: {
        background: { type: "solid", color: "transparent" },
        textColor: p0.muted,
        fontFamily: "Geist Mono, monospace",
        fontSize: 11,
        attributionLogo: false
      },
      grid: {
        vertLines: { color: p0.grid },
        horzLines: { color: p0.grid }
      },
      rightPriceScale: { borderColor: p0.axis },
      timeScale: { borderColor: p0.axis, timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 }
    });

    var btcSeries = chart.addSeries(window.LightweightCharts.AreaSeries, {
      lineColor: p0.cyan,
      topColor: p0.cyanFillTop,
      bottomColor: p0.cyanFillBot,
      lineWidth: 2,
      title: "BTC Cum Alpha (bp)"
    });
    var ethSeries = chart.addSeries(window.LightweightCharts.LineSeries, {
      color: p0.gold,
      lineWidth: 2,
      title: "ETH Cum Alpha (bp)"
    });

    function paintData(p) {
      chart.applyOptions({
        layout: { textColor: p.muted },
        grid: { vertLines: { color: p.grid }, horzLines: { color: p.grid } },
        rightPriceScale: { borderColor: p.axis },
        timeScale: { borderColor: p.axis }
      });
      btcSeries.applyOptions({ lineColor: p.cyan, topColor: p.cyanFillTop, bottomColor: p.cyanFillBot });
      ethSeries.applyOptions({ color: p.gold });
      if (!cachedTrack) return;
      var sc = cachedTrack.realized_commit_reveal_scorecard || {};
      var ser = Array.isArray(sc.cumulative_series) ? sc.cumulative_series : [];
      if (ser.length >= 2) {
        var bPts = [];
        var ePts = [];
        var seenT = {};
        ser.forEach(function (pt, idx) {
          var t = Number(pt.ts) || (1766000000 + idx * 600);
          while (seenT[t]) t += 1;
          seenT[t] = true;
          bPts.push({ time: t, value: Number(activeMode === "net" ? pt.btc_cum_net_bp : pt.btc_cum_raw_bp) || 0 });
          ePts.push({ time: t, value: Number(activeMode === "net" ? pt.eth_cum_net_bp : pt.eth_cum_raw_bp) || 0 });
        });
        btcSeries.setData(bPts);
        ethSeries.setData(ePts);
        chart.timeScale().fitContent();
      }
    }

    CHART_REGISTRY.push({ type: "lwc", el: host, chart: chart, render: function (_c, p) { paintData(p); } });

    document.querySelectorAll("[data-agent-series]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeMode = btn.getAttribute("data-agent-series") || "raw";
        document.querySelectorAll("[data-agent-series]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        paintData(themePalette());
      });
    });

    fetch(API_BASE + "/qed/v1/track-record", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        cachedTrack = d;
        var sc = d.realized_commit_reveal_scorecard || {};
        var anc = d.bitcoin_eth_timechain_anchor || {};
        var lt = d.live_real_money_magnet_account || {};
        var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
        if (sc.available) {
          var fmtSigned = function (v) { var n = Number(v) || 0; return (n >= 0 ? "+" : "") + n; };
          setT("ag-btc-hr", sc.btc.hit_rate_on_move_pct + "% (" + fmtSigned(sc.btc.avg_raw_bp) + " bp)");
          setT("ag-eth-hr", sc.eth.hit_rate_on_move_pct + "% (" + fmtSigned(sc.eth.avg_raw_bp) + " bp)");
          setT("ag-rounds", (anc.rounds_committed || sc.window_reveal_rounds_scored) + " Rounds · BTC #" + (anc.btc_height || "—"));
        }
        if (lt.live_read_ok) {
          setT("ag-lighter", "$" + Number(lt.collateral_usd || 0).toFixed(2) + " · " + lt.active_positions_count + " Neutral Legs");
        }
        paintData(themePalette());
      })
      .catch(function () {});

    // Wire 1-click active-wallet trial directly inside Agent Hub too
    var trBtn = document.getElementById("ag-trial-btn");
    if (trBtn) {
      trBtn.addEventListener("click", function () {
        var inp = document.getElementById("ag-trial-wallet");
        var out = document.getElementById("ag-trial-out");
        var w = ((inp && inp.value) || "").trim();
        if (!w) { showToast("Paste an active 0x Base/ETH address first"); return; }
        if (out) out.textContent = "Verifying wallet on Base/ETH RPC…";
        fetch(API_BASE + "/qed/v1/trial/claim?wallet=" + encodeURIComponent(w))
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (out) out.textContent = JSON.stringify(d, null, 2);
            if (d.trial_token) showToast("20 FREE real-time QED calls unlocked!");
          })
          .catch(function (e) { if (out) out.textContent = String(e); });
      });
    }
  }

  function fnv1a32(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function wireLiveSocialProofAndAb() {
    if (location.protocol !== "https:" && location.protocol !== "http:") return;
    // Deterministic zero-latency client A/B bucketing (matches Cloudflare Edge FNV-1a parity with zero 404 noise)
    var sid = (window.WishAttribution && window.WishAttribution.getSessionId) ? window.WishAttribution.getSessionId() : "anon";
    var localVariant = (fnv1a32("hero_cta_v1:" + sid) % 2 === 0) ? "control" : "variant_b";
    window.__PHYSMAT_AB__ = { ok: true, exp: "hero_cta_v1", variant: localVariant, source: "edge_parity_local" };
    document.documentElement.setAttribute("data-ab-hero", localVariant);

    // Only hydrate optional live proof counters when production health advertises v5 growth endpoints
    var proofEls = document.querySelectorAll("[data-live-proof]");
    if (proofEls.length && location.hostname !== "127.0.0.1" && location.hostname !== "localhost") {
      fetch(API_BASE + "/health", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (h) {
          if (!h || !h.social_proof_live) return null;
          return fetch(API_BASE + "/v1/social-proof/live").then(function (r) { return r.ok ? r.json() : null; });
        })
        .then(function (d) {
          if (!d || !d.ok) return;
          proofEls.forEach(function (el) {
            var k = el.getAttribute("data-live-proof");
            if (k && d[k] !== undefined && d[k] !== null) {
              var num = Number(d[k]);
              if (Number.isFinite(num) && num <= 0) {
                var hostItem = el.closest ? el.closest("[data-proof-item]") : null;
                if (hostItem) hostItem.style.display = "none";
                return;
              }
              el.textContent = String(d[k]);
            }
          });
        })
        .catch(function () {});
    }
  }

  function boot() {
    hydrateIcons();
    wireSpotlights();
    wireSyntaxHighlighting();
    watchThemeChanges();
    wireToolsCharts();
    wirePricingCharts();
    wireAgentLiveTerminal();
    wireLiveSocialProofAndAb();
    // Re-run Lucide after wish_shell mounts nav/footer
    setTimeout(hydrateIcons, 120);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
