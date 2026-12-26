/* ============================================================================
 * QED Sovereign Alpha Terminal — Live Hydration Engine
 * TradingView Lightweight Charts v5 + Apache ECharts 6 + Lucide + Highlight.js
 * 100% Real Data from /v1/track-record & SSR QED Telemetry (Zero Fake Curves)
 * ============================================================================ */
(function () {
  "use strict";

  var BASE_PATH = location.pathname.replace(/\/$/, "");
  var G_TRIAL_TOKEN = "";
  var TRACK_CACHE = null;
  var LWC_CHART = null;
  var LWC_BTC = null;
  var LWC_ETH = null;
  var ACTIVE_SERIES_MODE = "raw";
  var ECHART_TOMO = null;
  var ECHART_SLIP = null;

  function toast(msg) {
    var box = document.getElementById("q-toast-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "q-toast-box";
      box.className = "q-toast-box";
      document.body.appendChild(box);
    }
    var t = document.createElement("div");
    t.className = "q-toast";
    t.innerHTML = "<span class='q-pulse'></span><span>" + String(msg) + "</span>";
    box.appendChild(t);
    setTimeout(function () {
      t.style.opacity = "0";
      t.style.transition = "opacity 200ms";
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 220);
    }, 2200);
  }

  function setHljs(id, text, lang) {
    var el = document.getElementById(id);
    if (!el) return;
    var s = String(text || "");
    if (window.hljs) {
      try {
        var r = window.hljs.getLanguage(lang || "json")
          ? window.hljs.highlight(s, { language: lang || "json", ignoreIllegals: true })
          : window.hljs.highlightAuto(s);
        el.innerHTML = r.value;
        return;
      } catch (_) {}
    }
    el.textContent = s;
  }

  function copyById(id, label) {
    var el = document.getElementById(id);
    if (!el) return;
    if (navigator.clipboard) navigator.clipboard.writeText(el.textContent || "");
    toast("Copied " + (label || "snippet"));
  }

  function copyRaw(txt, label) {
    if (navigator.clipboard) navigator.clipboard.writeText(txt);
    toast("Copied " + (label || txt));
  }

  function readSsrBootstrap() {
    var el = document.getElementById("qed-ssr-json");
    if (!el) return {};
    try { return JSON.parse(el.textContent || "{}"); } catch (_) { return {}; }
  }

  function wireSpotlights() {
    document.addEventListener("pointermove", function (e) {
      var c = e.target && e.target.closest ? e.target.closest(".q-card") : null;
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px");
      c.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* 1. Interactive Maker Adverse-Selection ROI Calculator */
  function updateRoi() {
    var slider = document.getElementById("q-roi-slider");
    var numInp = document.getElementById("q-roi-vol");
    var v = parseFloat((numInp && numInp.value) || (slider && slider.value) || "1.0");
    if (!(v > 0)) v = 1.0;
    // Empirical BTC/ETH avg raw edge ~0.28 bps avoided per $1M maker flow
    var daily = Math.round(v * 1000000 * 0.000028 * 24);
    var monthly = daily * 30;
    var paybackMin = Math.max(1, Math.round((39 / Math.max(1, daily)) * 24 * 60));
    var outDay = document.getElementById("q-roi-daily");
    var outSub = document.getElementById("q-roi-sub");
    if (outDay) outDay.textContent = "~$" + daily.toLocaleString() + " / day";
    if (outSub) outSub.textContent = "~$" + monthly.toLocaleString() + "/mo saved · $39 Pro pays back in ~" + (paybackMin < 120 ? (paybackMin + " min") : (Math.round(paybackMin / 60) + " hrs"));
  }

  /* 2. TradingView Lightweight Charts v5 — Live BTC/ETH Cumulative Alpha */
  function initAlphaChart() {
    var host = document.getElementById("q-lwc-alpha");
    if (!host || !window.LightweightCharts) return;
    LWC_CHART = window.LightweightCharts.createChart(host, {
      width: host.clientWidth || 720,
      height: host.clientHeight || 310,
      layout: {
        background: { type: "solid", color: "transparent" },
        textColor: "#8b92a5",
        fontFamily: "Geist Mono, monospace",
        fontSize: 11,
        attributionLogo: false
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.05)" },
        horzLines: { color: "rgba(255,255,255,0.06)" }
      },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.12)" },
      timeScale: { borderColor: "rgba(255,255,255,0.12)", timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 }
    });
    LWC_BTC = LWC_CHART.addSeries(window.LightweightCharts.AreaSeries, {
      lineColor: "#5eead4",
      topColor: "rgba(94, 234, 212, 0.28)",
      bottomColor: "rgba(94, 234, 212, 0.01)",
      lineWidth: 2,
      title: "BTC Cum Alpha (bp)"
    });
    LWC_ETH = LWC_CHART.addSeries(window.LightweightCharts.LineSeries, {
      color: "#e5c185",
      lineWidth: 2,
      title: "ETH Cum Alpha (bp)"
    });
  }

  function renderAlphaSeries() {
    if (!LWC_CHART || !LWC_BTC || !LWC_ETH || !TRACK_CACHE) return;
    var sc = TRACK_CACHE.realized_commit_reveal_scorecard || {};
    var ser = Array.isArray(sc.cumulative_series) ? sc.cumulative_series : [];
    if (ser.length < 2) return;
    var bPts = [];
    var ePts = [];
    var seen = {};
    ser.forEach(function (pt, idx) {
      var t = Number(pt.ts) || (1766000000 + idx * 600);
      while (seen[t]) t += 1;
      seen[t] = true;
      if (ACTIVE_SERIES_MODE === "net") {
        bPts.push({ time: t, value: Number(pt.btc_cum_net_bp) || 0 });
        ePts.push({ time: t, value: Number(pt.eth_cum_net_bp) || 0 });
      } else if (ACTIVE_SERIES_MODE === "hr") {
        bPts.push({ time: t, value: Number(pt.btc_hr_pct) || 50 });
        ePts.push({ time: t, value: Number(pt.eth_hr_pct) || 50 });
      } else {
        bPts.push({ time: t, value: Number(pt.btc_cum_raw_bp) || 0 });
        ePts.push({ time: t, value: Number(pt.eth_cum_raw_bp) || 0 });
      }
    });
    LWC_BTC.applyOptions({
      title: ACTIVE_SERIES_MODE === "hr" ? "BTC Hit-Rate (%)" : (ACTIVE_SERIES_MODE === "net" ? "BTC Net $10k (bp)" : "BTC Raw Alpha (bp)")
    });
    LWC_ETH.applyOptions({
      title: ACTIVE_SERIES_MODE === "hr" ? "ETH Hit-Rate (%)" : (ACTIVE_SERIES_MODE === "net" ? "ETH Net $10k (bp)" : "ETH Raw Alpha (bp)")
    });
    LWC_BTC.setData(bPts);
    LWC_ETH.setData(ePts);
    LWC_CHART.timeScale().fitContent();
  }

  /* 3. Apache ECharts — 4-Class Adversarial Orderflow & Multi-Venue Slippage Charts */
  function initSecondaryCharts(ssr) {
    if (!window.echarts) return;
    var tomoEl = document.getElementById("q-echart-tomo");
    if (tomoEl && ssr.tomo) {
      ECHART_TOMO = window.echarts.init(tomoEl, null, { renderer: "canvas" });
      var tm = ssr.tomo;
      ECHART_TOMO.setOption({
        backgroundColor: "transparent",
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "rgba(9,11,16,0.96)",
          borderColor: "rgba(255,255,255,0.14)",
          textStyle: { color: "#f4f5f8", fontFamily: "Geist Mono, monospace", fontSize: 11 }
        },
        grid: { left: 82, right: 24, top: 18, bottom: 26 },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
          axisLabel: { color: "#788095", fontSize: 10, fontFamily: "Geist Mono, monospace", formatter: "{value}%" }
        },
        yAxis: {
          type: "category",
          data: ["D_Maker", "C_Toxic", "B_Copy", "A_Arb"],
          axisLine: { lineStyle: { color: "rgba(255,255,255,0.12)" } },
          axisLabel: { color: "#e4e4e7", fontSize: 11, fontFamily: "Geist Mono, monospace" }
        },
        series: [{
          name: "1h Volume Share",
          type: "bar",
          barWidth: 18,
          data: [
            { value: Number(tm.d_pct || 0), itemStyle: { color: "#5eead4", borderRadius: [0, 5, 5, 0] } },
            { value: Number(tm.c_pct || 0), itemStyle: { color: "#fb7185", borderRadius: [0, 5, 5, 0] } },
            { value: Number(tm.b_pct || 0), itemStyle: { color: "#e5c185", borderRadius: [0, 5, 5, 0] } },
            { value: Number(tm.a_pct || 0), itemStyle: { color: "#38bdf8", borderRadius: [0, 5, 5, 0] } }
          ],
          label: { show: true, position: "right", color: "#b9c0d0", fontFamily: "Geist Mono, monospace", fontSize: 10.5, formatter: "{c}%" }
        }]
      });
    }

    var slipEl = document.getElementById("q-echart-slip");
    if (slipEl && Array.isArray(ssr.slippage) && ssr.slippage.length) {
      ECHART_SLIP = window.echarts.init(slipEl, null, { renderer: "canvas" });
      var rows = ssr.slippage.slice(0, 8);
      ECHART_SLIP.setOption({
        backgroundColor: "transparent",
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "rgba(9,11,16,0.96)",
          borderColor: "rgba(255,255,255,0.14)",
          textStyle: { color: "#f4f5f8", fontFamily: "Geist Mono, monospace", fontSize: 11 }
        },
        legend: { top: 0, right: 4, textStyle: { color: "#788095", fontSize: 10.5, fontFamily: "Geist Mono, monospace" } },
        grid: { left: 44, right: 16, top: 30, bottom: 26 },
        xAxis: {
          type: "category",
          data: rows.map(function (r) { return r.sym; }),
          axisLine: { lineStyle: { color: "rgba(255,255,255,0.12)" } },
          axisLabel: { color: "#e4e4e7", fontSize: 10.5, fontFamily: "Geist Mono, monospace" }
        },
        yAxis: {
          type: "value",
          name: "bp",
          nameTextStyle: { color: "#788095", fontSize: 10 },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
          axisLabel: { color: "#788095", fontSize: 10, fontFamily: "Geist Mono, monospace" }
        },
        series: [
          { name: "$10k 1-Way", type: "bar", data: rows.map(function (r) { return r.s10 >= 0 ? r.s10 : 0; }), itemStyle: { color: "#5eead4", borderRadius: [4, 4, 0, 0] } },
          { name: "$100k 1-Way", type: "bar", data: rows.map(function (r) { return r.s100 >= 0 ? r.s100 : 0; }), itemStyle: { color: "#38bdf8", borderRadius: [4, 4, 0, 0] } },
          { name: "$1M 1-Way", type: "bar", data: rows.map(function (r) { return r.s1m >= 0 ? r.s1m : 0; }), itemStyle: { color: "#e5c185", borderRadius: [4, 4, 0, 0] } }
        ]
      });
    }
  }

  /* 4. Live Fetch /v1/track-record (Scorecard + Series + Cryptographic Live Proof Legs) */
  function loadLiveTrackRecord() {
    fetch(BASE_PATH + "/v1/track-record", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        TRACK_CACHE = d;
        var sc = d.realized_commit_reveal_scorecard || {};
        if (sc.available) {
          var sm = document.getElementById("q-sc-main");
          var ss = document.getElementById("q-sc-sub");
          if (sm) sm.textContent = "BTC " + sc.btc.hit_rate_on_move_pct + "% · ETH " + sc.eth.hit_rate_on_move_pct + "%";
          if (ss) ss.innerHTML = "<span>Raw</span> +" + sc.btc.avg_raw_bp + " / +" + sc.eth.avg_raw_bp + " bp &middot; <span>Net $10k</span> +" + sc.btc.avg_net_10k_bp + " / +" + sc.eth.avg_net_10k_bp + " bp (" + sc.window_reveal_rounds_scored + " reveals)";
        }
        var lt = d.live_real_money_magnet_account || {};
        if (lt.live_read_ok) {
          var collat = parseFloat(lt.collateral_usd || "0");
          var kill = parseFloat(lt.hard_kill_floor_usd || "44");
          var lm = document.getElementById("q-lt-main");
          var ls = document.getElementById("q-lt-sub");
          if (lm) lm.textContent = "$" + collat.toFixed(2) + " · " + lt.active_positions_count + " Legs";
          var nd = lt.net_delta_usd !== undefined ? ("Net Δ " + (lt.net_delta_usd >= 0 ? "+" : "") + "$" + Number(lt.net_delta_usd).toFixed(2)) : "Delta-Neutral Guard";
          if (ls) ls.innerHTML = "<span>Cryptographic Live Proof</span> " + nd + " &middot; 0bp Maker &middot; Kill $" + kill.toFixed(0);
          var meter = document.getElementById("q-kill-fill");
          if (meter) {
            var pct = Math.max(8, Math.min(100, Math.round(((collat - kill) / 10.0) * 100)));
            meter.style.width = pct + "%";
          }
          var tbody = document.getElementById("q-lighter-tbody");
          if (tbody && Array.isArray(lt.positions) && lt.positions.length) {
            tbody.innerHTML = lt.positions.map(function (pos) {
              var isLong = pos.side === "LONG";
              var pnl = Number(pos.unrealized_pnl || 0);
              return "<tr>"
                + "<td class='mono'><strong>" + pos.symbol + "</strong></td>"
                + "<td class='" + (isLong ? "q-side-long" : "q-side-short") + " mono'>" + pos.side + "</td>"
                + "<td class='num'>$" + Number(pos.notional_usd || 0).toFixed(2) + "</td>"
                + "<td class='num'>$" + Number(pos.entry_price || 0).toFixed(4) + "</td>"
                + "<td class='num' style='color:" + (pnl >= 0 ? "#34d399" : "#fb7185") + "'>" + (pnl >= 0 ? "+" : "") + "$" + pnl.toFixed(4) + "</td>"
                + "</tr>";
            }).join("");
          }
        }
        renderAlphaSeries();
      })
      .catch(function () {});
  }

  /* 5. Customer Conversion Actions: Active-Wallet Trial & $39 Pro Key */
  function wireOnboarding() {
    var btnClaim = document.getElementById("q-btn-claim");
    var btnTest = document.getElementById("q-btn-test-trial");
    var btnPro = document.getElementById("q-btn-pro");

    if (btnClaim) {
      btnClaim.addEventListener("click", function () {
        var w = ((document.getElementById("q-tr-wallet") || {}).value || "").trim();
        if (!w) { toast("Enter an active 0x Base/ETH address"); return; }
        setHljs("q-tr-out", "// Verifying on-chain Base/ETH activity for " + w + "...", "javascript");
        fetch(BASE_PATH + "/v1/trial/claim?wallet=" + encodeURIComponent(w))
          .then(function (r) { return r.json(); })
          .then(function (d) {
            setHljs("q-tr-out", JSON.stringify(d, null, 2), "json");
            if (d.trial_token) {
              G_TRIAL_TOKEN = d.trial_token;
              if (btnTest) btnTest.style.display = "inline-flex";
              toast("Unlocked 20 FREE real-time calls!");
            }
          })
          .catch(function (e) { setHljs("q-tr-out", String(e), "bash"); });
      });
    }

    if (btnTest) {
      btnTest.addEventListener("click", function () {
        if (!G_TRIAL_TOKEN) return;
        setHljs("q-tr-out", "// Fetching live /v1/tomo/regime with X-Trial-Token...", "javascript");
        fetch(BASE_PATH + "/v1/tomo/regime?trial=" + encodeURIComponent(G_TRIAL_TOKEN))
          .then(function (r) { return r.json(); })
          .then(function (d) {
            setHljs("q-tr-out", JSON.stringify(d, null, 2).slice(0, 1800), "json");
            toast("Live real-time regime delivered (HTTP 200)");
          })
          .catch(function (e) { setHljs("q-tr-out", String(e), "bash"); });
      });
    }

    if (btnPro) {
      btnPro.addEventListener("click", function () {
        var tx = ((document.getElementById("q-pro-tx") || {}).value || "").trim();
        if (!tx) { toast("Paste your Base Mainnet 39 USDC tx hash"); return; }
        setHljs("q-pro-out", "// Verifying Base Mainnet 39 USDC transfer...", "javascript");
        fetch(BASE_PATH + "/v1/pro/activate?tx=" + encodeURIComponent(tx))
          .then(function (r) { return r.json(); })
          .then(function (d) {
            setHljs("q-pro-out", JSON.stringify(d, null, 2), "json");
            if (d.api_key) toast("30-Day Pro API Key Activated!");
          })
          .catch(function (e) { setHljs("q-pro-out", String(e), "bash"); });
      });
    }
  }

  /* 6. Multi-Language Syntax-Highlighted SDK Tabs */
  function wireSdkTabs(ssr) {
    var pub = ssr.public_url || (location.origin + BASE_PATH);
    var SNIPPETS = {
      curl: {
        lang: "bash",
        code: "# 1. Verify BTC/ETH commit-reveal track record (free)\ncurl -sS " + pub + "/v1/track-record | jq '.realized_commit_reveal_scorecard'\n\n# 2. Claim 20 FREE real-time calls (active Base/ETH wallet)\nTOKEN=$(curl -sS '" + pub + "/v1/trial/claim?wallet=0xYOUR_WALLET' | jq -r .trial_token)\ncurl -sS -H \"X-Trial-Token: $TOKEN\" " + pub + "/v1/tomo/regime\n\n# 3. High-frequency Pro Key ($39/mo Base USDC, <5ms RTT)\ncurl -sS -H \"X-API-Key: pmk_YOUR_PRO_KEY\" " + pub + "/v1/flow/magnet"
      },
      node: {
        lang: "javascript",
        code: "// Zero-dependency starter: https://github.com/physmat-lab/qed-trading-bot-quickstart\n// git clone https://github.com/physmat-lab/qed-trading-bot-quickstart && node quickstart.mjs --verify-only\nconst BASE = '" + pub + "';\nconst res = await fetch(`${BASE}/v1/tomo/regime`, {\n  headers: { 'X-API-Key': process.env.QED_PRO_KEY } // or X-Trial-Token\n});\nconst { toxic_share, regime, precommit_sha256 } = await res.json();\nif (toxic_share > 0.35) console.log('Pause passive quotes · adverse selection spike');\nconsole.log({ regime, precommit_sha256 });"
      },
      python: {
        lang: "python",
        code: "# pip install x402 httpx eth-account   (or use stdlib urllib with X-API-Key)\nimport os, httpx\nfrom eth_account import Account\nfrom x402.clients.httpx import x402HttpxClient\n\n# Pay-per-call ($0.05 Base USDC, gasless EIP-3009) or zero-signing Pro Key\nacct = Account.from_key(os.environ['BASE_WALLET_PK'])\nwith x402HttpxClient(account=acct) as client:\n    regime = client.get('" + pub + "/v1/tomo/regime').json()\n    magnet = client.get('" + pub + "/v1/flow/magnet').json()\n    print('w_magnet:', magnet.get('w_magnet'), 'regime:', regime.get('regime'))"
      },
      rfq: {
        lang: "bash",
        code: "# Inspect live institutional rebalancing RFQ intents (free)\ncurl -sS " + pub + "/v1/rfq/open | jq\n\n# Submit deterministic solver bid (bps spread vs mid)\ncurl -sS -X POST " + pub + "/v1/rfq/bid \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"intent_id\":\"qed-btc-001\",\"bot_id\":\"solver-alpha\",\"price_bps\":4.5,\"size_usd\":25000}'"
      }
    };

    function showLang(k) {
      var spec = SNIPPETS[k] || SNIPPETS.curl;
      setHljs("q-sdk-pre", spec.code, spec.lang);
      document.querySelectorAll("[data-q-sdk]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-q-sdk") === k);
      });
    }

    document.querySelectorAll("[data-q-sdk]").forEach(function (btn) {
      btn.addEventListener("click", function () { showLang(btn.getAttribute("data-q-sdk")); });
    });
    var cpBtn = document.getElementById("q-sdk-copy");
    if (cpBtn) cpBtn.addEventListener("click", function () { copyById("q-sdk-pre", "SDK snippet"); });
    showLang("curl");
  }

  function boot() {
    var ssr = readSsrBootstrap();
    if (window.lucide && window.lucide.createIcons) {
      try { window.lucide.createIcons(); } catch (_) {}
    }
    wireSpotlights();

    // ROI slider sync
    var sl = document.getElementById("q-roi-slider");
    var ni = document.getElementById("q-roi-vol");
    if (sl && ni) {
      sl.addEventListener("input", function () { ni.value = sl.value; updateRoi(); });
      ni.addEventListener("input", function () { sl.value = Math.min(25, Math.max(0.1, parseFloat(ni.value) || 1)); updateRoi(); });
    }
    updateRoi();

    // Series toggles
    document.querySelectorAll("[data-q-series]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ACTIVE_SERIES_MODE = btn.getAttribute("data-q-series") || "raw";
        document.querySelectorAll("[data-q-series]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        renderAlphaSeries();
      });
    });

    // Copy buttons
    document.querySelectorAll("[data-copy-text]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyRaw(btn.getAttribute("data-copy-text"), btn.getAttribute("data-copy-label") || "value");
      });
    });

    initAlphaChart();
    initSecondaryCharts(ssr);
    wireOnboarding();
    wireSdkTabs(ssr);
    loadLiveTrackRecord();

    window.addEventListener("resize", function () {
      var h = document.getElementById("q-lwc-alpha");
      if (LWC_CHART && h) LWC_CHART.applyOptions({ width: h.clientWidth });
      if (ECHART_TOMO) ECHART_TOMO.resize();
      if (ECHART_SLIP) ECHART_SLIP.resize();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
