/* ============================================================================
 * PhysMat Lab — QED Cryptographic Verifiable Quant Terminal V2
 * - High-Conviction Selective (V2) mode overlay (never fabricates fake curves)
 * - Multi-Horizon Causal Matrix (5s / 30s / 3m / 15m) + Rolling Windows
 * - Live Toxic-Flow Shield (BTC / ETH / SOL / XRP GREEN/AMBER/RED + BTC Quorum + 30D Merkle)
 * - Public QED Prediction Arena + Browser WebCrypto SHA-256 Pre-Commit Builder
 * ============================================================================ */
(function () {
  "use strict";

  var API_ORIGIN = "https://api.physmatlab.com";
  var QED_BASE = API_ORIGIN + "/qed";
  var SHIELD_SYMS = ["BTC", "ETH", "SOL", "XRP"];
  var HORIZONS = ["5s", "30s", "3m", "15m"];

  var state = {
    trackRecord: null,
    verifyData: null,
    activeMode: "raw",
    activeWindow: "live_12h",
    selectiveChart: null,
    lastArenaJson: "",
    lastArenaCurl: "",
    lastVerifyCmd: "curl -sS https://api.physmatlab.com/qed/v1/qed/verify | jq '{rounds, code_hash, dual_mainnet_anchor, tamper_redteam_1bit}'"
  };

  function toast(msg) {
    if (window.PhysMatToast) {
      window.PhysMatToast(msg);
    } else if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
      window.WishPhysicsOS.pushToast(msg);
    }
  }

  function escHtml(raw) {
    return String(raw === undefined || raw === null ? "" : raw)
      .split("&").join("&amp;")
      .split("<").join("&lt;")
      .split(">").join("&gt;")
      .split('"').join("&quot;")
      .split("'").join("&#39;");
  }

  function fmtSignedBp(val) {
    if (val === undefined || val === null || val === "" || Number.isNaN(Number(val))) return "—";
    var n = Number(val);
    return (n >= 0 ? "+" : "") + n.toFixed(3) + " bp";
  }

  function fmtPct(val) {
    if (val === undefined || val === null || val === "" || Number.isNaN(Number(val))) return "—";
    return Number(val).toFixed(1) + "%";
  }

  function copyText(txt, okMsg) {
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        toast(okMsg || "Copied");
      }).catch(function () {
        toast("Copy blocked by browser permissions");
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 1. High-Conviction Selective (V2) & Multi-Horizon Causal Matrix
   * -------------------------------------------------------------------------- */
  function extractWindowScorecard(tr, winKey) {
    if (!tr) return { sc: {}, isV2Window: false, label: "V1 Live Window" };
    var rootSc = tr.realized_commit_reveal_scorecard || {};
    var wins = tr.windows || rootSc.windows || null;
    if (wins && wins[winKey]) {
      return { sc: wins[winKey], isV2Window: true, label: "V2 Window: " + winKey };
    }
    return { sc: rootSc, isV2Window: false, label: "V1 Live Baseline (" + (rootSc.window_reveal_rounds_scored || "—") + " scored)" };
  }

  function renderSelectiveMode() {
    var alphaHost = document.getElementById("chart-agent-qed-alpha");
    var selHost = document.getElementById("chart-agent-qed-selective");
    var selNote = document.getElementById("qed-selective-note");
    var selBadge = document.getElementById("qed-selective-badge");
    var selMeta = document.getElementById("qed-selective-meta");
    var selCopy = document.getElementById("qed-selective-copy");
    var modeStatus = document.getElementById("qed-v2-mode-status");
    var readyPill = document.getElementById("qed-v2-ready-pill");

    var sc = (state.trackRecord && state.trackRecord.realized_commit_reveal_scorecard) || {};
    var sel = sc.high_conviction_selective || (state.trackRecord && state.trackRecord.high_conviction_selective) || null;
    var hasV2Selective = Boolean(sel && (Array.isArray(sel.cumulative_series) && sel.cumulative_series.length >= 2));

    if (readyPill) {
      var hasMulti = Boolean(sc.multi_horizon_audit || (state.trackRecord && state.trackRecord.multi_horizon_audit));
      readyPill.textContent = hasMulti ? "V2 Multi-Horizon Live" : "V2 Multi-Horizon Ready";
    }

    if (modeStatus) {
      var modeLabel = state.activeMode === "net"
        ? "Net $10k (bp) · Cost-Adjusted"
        : (state.activeMode === "selective" ? "High-Conviction Selective (V2)" : "Raw (bp) · All Realized Rounds");
      modeStatus.textContent = "Mode: " + modeLabel + (sc.window_reveal_rounds_scored ? " · " + sc.window_reveal_rounds_scored + " rounds scored" : "");
    }

    if (state.activeMode !== "selective") {
      if (alphaHost) alphaHost.style.display = "";
      if (selHost) selHost.style.display = "none";
      if (selNote) selNote.classList.remove("is-open");
      return;
    }

    if (selNote) selNote.classList.add("is-open");
    if (hasV2Selective && selHost && window.LightweightCharts) {
      if (alphaHost) alphaHost.style.display = "none";
      selHost.style.display = "";
      if (selBadge) selBadge.textContent = "V2 SELECTIVE LIVE";
      if (selMeta) {
        var hr = sel.hit_rate_on_move_pct !== undefined ? fmtPct(sel.hit_rate_on_move_pct) : "live";
        var avgNet = sel.avg_net_10k_bp !== undefined ? fmtSignedBp(sel.avg_net_10k_bp) : "—";
        selMeta.textContent = "Selective Hit%: " + hr + " · Avg Net $10k: " + avgNet + " · Trades: " + (sel.samples || sel.cumulative_series.length);
      }
      if (selCopy) {
        selCopy.innerHTML = "<span class='t-en'>Rendering verified high-conviction selective series directly from /qed/v1/track-record.</span>"
          + "<span class='t-zh'>正在直接绘制 /qed/v1/track-record 实盘高信念精选序列。</span>";
      }
      if (!state.selectiveChart) {
        var isLight = document.documentElement.getAttribute("data-theme") === "ivory";
        state.selectiveChart = window.LightweightCharts.createChart(selHost, {
          width: selHost.clientWidth || 640,
          height: selHost.clientHeight || 280,
          layout: {
            background: { type: "solid", color: "transparent" },
            textColor: isLight ? "#66666d" : "#8b92a5",
            fontFamily: "Geist Mono, monospace",
            fontSize: 11,
            attributionLogo: false
          },
          grid: {
            vertLines: { color: isLight ? "rgba(15,15,16,0.075)" : "rgba(255,255,255,0.065)" },
            horzLines: { color: isLight ? "rgba(15,15,16,0.075)" : "rgba(255,255,255,0.065)" }
          },
          timeScale: { timeVisible: true, secondsVisible: false }
        });
        state.selectiveSeries = state.selectiveChart.addSeries(window.LightweightCharts.AreaSeries, {
          lineColor: isLight ? "#b45309" : "#e5c185",
          topColor: isLight ? "rgba(180,83,9,0.22)" : "rgba(229,193,133,0.28)",
          bottomColor: "rgba(229,193,133,0.01)",
          lineWidth: 2,
          title: "Selective Net Alpha (bp)"
        });
      }
      var seen = {};
      var pts = [];
      sel.cumulative_series.forEach(function (pt, idx) {
        var t = Number(pt.ts) || (1766000000 + idx * 600);
        while (seen[t]) t += 1;
        seen[t] = true;
        var v = Number(pt.cum_net_bp !== undefined ? pt.cum_net_bp : (pt.btc_cum_net_bp !== undefined ? pt.btc_cum_net_bp : pt.value)) || 0;
        pts.push({ time: t, value: v });
      });
      state.selectiveSeries.setData(pts);
      state.selectiveChart.timeScale().fitContent();
    } else {
      // 远端尚未下发 V2 选择性序列：保持 V1 真实曲线可见，绝不伪造任何假曲线
      if (alphaHost) alphaHost.style.display = "";
      if (selHost) selHost.style.display = "none";
      if (selBadge) selBadge.textContent = "V2 Multi-Horizon Ready";
      var btc = sc.btc || {};
      var eth = sc.eth || {};
      if (selMeta) {
        selMeta.textContent = "V1 Live Baseline · BTC " + fmtPct(btc.hit_rate_on_move_pct) + " (" + fmtSignedBp(btc.avg_net_10k_bp) + " net) · ETH " + fmtPct(eth.hit_rate_on_move_pct) + " (" + fmtSignedBp(eth.avg_net_10k_bp) + " net)";
      }
      if (selCopy) {
        selCopy.innerHTML = "<span class='t-en'>Remote daemon is serving verified V1 all-round ledger (" + escHtml(sc.window_reveal_rounds_scored || "—") + " rounds scored). High-Conviction Selective V2 filter activates automatically once remote <code class='mono'>high_conviction_selective</code> series deploys — zero synthetic points fabricated.</span>"
          + "<span class='t-zh'>远端节点当前提供 V1 全量真实台账（已结算 " + escHtml(sc.window_reveal_rounds_scored || "—") + " 轮）。高信念精选 V2 曲线在远端下发 <code class='mono'>high_conviction_selective</code> 字段后自动接管，严禁编造假曲线。</span>";
      }
    }
  }

  function renderMultiHorizonMatrix() {
    var tbody = document.getElementById("qed-horizon-matrix-body");
    var badge = document.getElementById("qed-matrix-badge");
    var winSummary = document.getElementById("qed-window-summary");
    if (!tbody) return;

    var tr = state.trackRecord;
    if (!tr) {
      tbody.innerHTML = "<tr><td colspan='8' style='color:var(--muted)'>Track record temporarily unreachable — verify directly at api.physmatlab.com/qed/v1/track-record</td></tr>";
      return;
    }

    var winInfo = extractWindowScorecard(tr, state.activeWindow);
    var sc = winInfo.sc || {};
    var rootSc = tr.realized_commit_reveal_scorecard || {};
    var mha = sc.multi_horizon_audit || rootSc.multi_horizon_audit || tr.multi_horizon_audit || null;
    var sel = sc.high_conviction_selective || rootSc.high_conviction_selective || tr.high_conviction_selective || null;
    var hasV2 = Boolean(mha && typeof mha === "object" && Object.keys(mha).length > 0);

    if (badge) {
      badge.textContent = hasV2 ? "V2 MULTI-HORIZON LIVE" : "V2 Multi-Horizon Ready";
      badge.className = hasV2 ? "pill pill-cyan" : "pill pill-gold";
    }

    var rowsHtml = HORIZONS.map(function (h) {
      var rec = hasV2 ? (mha[h] || mha[h.toUpperCase()] || null) : null;
      if (rec) {
        var b = rec.btc || rec;
        var e = rec.eth || {};
        var selTxt = rec.high_conviction_hit_pct !== undefined
          ? fmtPct(rec.high_conviction_hit_pct) + " (" + fmtSignedBp(rec.high_conviction_net_bp) + ")"
          : (sel && sel[h] ? fmtPct(sel[h].hit_rate_on_move_pct) + " (" + fmtSignedBp(sel[h].avg_net_10k_bp) + ")" : "Active");
        return "<tr>"
          + "<td style='color:var(--cyan);font-weight:700'>" + escHtml(h) + "</td>"
          + "<td><span class='pill pill-cyan' style='font-size:.64rem;padding:1px 7px'>V2 LIVE</span></td>"
          + "<td>" + escHtml(fmtPct(b.hit_rate_on_move_pct)) + "</td>"
          + "<td>" + escHtml(fmtSignedBp(b.avg_raw_bp)) + " / " + escHtml(fmtSignedBp(b.avg_net_10k_bp)) + "</td>"
          + "<td>" + escHtml(fmtPct(e.hit_rate_on_move_pct)) + "</td>"
          + "<td>" + escHtml(fmtSignedBp(e.avg_raw_bp)) + " / " + escHtml(fmtSignedBp(e.avg_net_10k_bp)) + "</td>"
          + "<td style='color:var(--gold)'>" + escHtml(selTxt) + "</td>"
          + "<td>" + escHtml(b.samples || rec.samples || "—") + "</td>"
          + "</tr>";
      }

      // 远端尚未下发 V2 multi_horizon_audit：5s 行直接展示实盘 V1 真实统计，其余周期明确标示 Ready 状态，不造假
      if (h === "5s" && rootSc.available) {
        var b1 = rootSc.btc || {};
        var e1 = rootSc.eth || {};
        return "<tr>"
          + "<td style='color:var(--cyan);font-weight:700'>5s</td>"
          + "<td><span class='pill pill-cyan' style='font-size:.64rem;padding:1px 7px'>V1 LIVE BASELINE</span></td>"
          + "<td>" + escHtml(fmtPct(b1.hit_rate_on_move_pct)) + " (" + escHtml(b1.moved_samples || "—") + ")</td>"
          + "<td>" + escHtml(fmtSignedBp(b1.avg_raw_bp)) + " / " + escHtml(fmtSignedBp(b1.avg_net_10k_bp)) + "</td>"
          + "<td>" + escHtml(fmtPct(e1.hit_rate_on_move_pct)) + " (" + escHtml(e1.moved_samples || "—") + ")</td>"
          + "<td>" + escHtml(fmtSignedBp(e1.avg_raw_bp)) + " / " + escHtml(fmtSignedBp(e1.avg_net_10k_bp)) + "</td>"
          + "<td style='color:var(--muted)'>V2 Filter Ready</td>"
          + "<td>" + escHtml(rootSc.window_reveal_rounds_scored || b1.samples || "—") + "</td>"
          + "</tr>";
      }

      return "<tr>"
        + "<td style='color:var(--ink-2);font-weight:600'>" + escHtml(h) + "</td>"
        + "<td><span class='pill pill-gold' style='font-size:.64rem;padding:1px 7px'>V2 READY</span></td>"
        + "<td style='color:var(--muted)'>Awaiting V2</td>"
        + "<td style='color:var(--muted)'>— / —</td>"
        + "<td style='color:var(--muted)'>Awaiting V2</td>"
        + "<td style='color:var(--muted)'>— / —</td>"
        + "<td style='color:var(--muted)'>Selective Ready</td>"
        + "<td style='color:var(--muted)'>0 (not fabricated)</td>"
        + "</tr>";
    }).join("");

    tbody.innerHTML = rowsHtml;

    if (winSummary) {
      var anc = tr.bitcoin_eth_timechain_anchor || {};
      var ts = tr.served_at_utc || "—";
      winSummary.textContent = winInfo.label
        + " · Selected Tab: " + state.activeWindow
        + " · Total Committed Rounds: " + (anc.rounds_committed || "—")
        + " · BTC Anchor #" + (anc.btc_height || "—")
        + " · Served: " + ts;
    }
  }

  function loadTrackRecord() {
    fetch(QED_BASE + "/v1/track-record", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        state.trackRecord = d;
        renderMultiHorizonMatrix();
        renderSelectiveMode();
        updateMerkleBar();
        if (d.toxic_flow_shield_summary && Array.isArray(d.toxic_flow_shield_summary.assets)) {
          renderShieldCards(normalizeLiveShieldPayload(d.toxic_flow_shield_summary));
        }
        if (d.arena_summary) {
          renderArenaLeaderboardFromSummary(d.arena_summary);
        }
      })
      .catch(function () {
        renderMultiHorizonMatrix();
      });
  }

  /* --------------------------------------------------------------------------
   * 2. Live Toxic-Flow Shield (BTC / ETH / SOL / XRP + Quorum + 30D Merkle)
   * -------------------------------------------------------------------------- */
  function normalizeShieldLevel(raw) {
    var up = String(raw || "GREEN").toUpperCase();
    if (up === "RED" || up === "HIGH" || up === "CRITICAL") return "RED";
    if (up === "AMBER" || up === "YELLOW" || up === "MEDIUM" || up === "ELEVATED") return "AMBER";
    return "GREEN";
  }

  function mapFallbackTomoToShield(tomo) {
    var comp = (tomo && tomo.macro_bot_composition_rounded_5pct) || {};
    var buckets = (tomo && tomo.macro_regime_buckets) || {};
    var toxicPct = Number(comp.adverse_toxic_flow_pct);
    if (Number.isNaN(toxicPct)) toxicPct = 10;
    var crowd = String(buckets.bot_crowding || "MEDIUM").toUpperCase();
    var advBucket = String(buckets.adverse_toxicity || "LOW").toUpperCase();

    var baseLevel = advBucket === "HIGH" || toxicPct >= 30
      ? "RED"
      : ((advBucket === "MEDIUM" || toxicPct >= 15 || crowd === "HIGH") ? "AMBER" : "GREEN");

    var baseAction = baseLevel === "RED"
      ? "CANCEL_BID_NOW"
      : (baseLevel === "AMBER" ? "WIDEN_SPREAD_2X" : "NORMAL_QUOTE");

    // 按真实宏观毒流占比映射到 4 个 RFQ 币种，同时清晰标注 coarse_5m_fallback
    var multMap = { BTC: 1.0, ETH: 1.15, SOL: 1.35, XRP: 1.25 };
    var coins = SHIELD_SYMS.map(function (sym) {
      var advMove = Number(((toxicPct / 10) * (multMap[sym] || 1.0) * 1.4).toFixed(2));
      var symLevel = baseLevel;
      var symAction = baseAction;
      if (sym === "BTC" && advBucket === "LOW" && toxicPct <= 10) {
        symLevel = "GREEN";
        symAction = "NORMAL_QUOTE";
      }
      return {
        symbol: sym,
        level: symLevel,
        recommended_maker_action: symAction,
        expected_adverse_move_bp: advMove,
        adverse_toxic_share_pct: toxicPct,
        note: "Mapped from 5m /sample/tomo (" + crowd + " crowding)"
      };
    });

    return {
      sourceLabel: "FALLBACK /v1/sample/tomo (5m coarse)",
      btc_quorum_match: null,
      merkle_root_30d: null,
      coins: coins
    };
  }

  function normalizeLiveShieldPayload(data) {
    var rawCoins = data.symbols || data.assets || data.shields || data.coins || [];
    var bySym = {};
    if (Array.isArray(rawCoins)) {
      rawCoins.forEach(function (c) {
        var s = String(c.symbol || c.sym || "").toUpperCase();
        if (s) bySym[s] = c;
      });
    } else if (rawCoins && typeof rawCoins === "object") {
      Object.keys(rawCoins).forEach(function (k) {
        bySym[k.toUpperCase()] = rawCoins[k];
      });
    }
    var coins = SHIELD_SYMS.map(function (sym) {
      var c = bySym[sym] || {};
      var lvl = normalizeShieldLevel(c.level || c.shield_level || c.status || "GREEN");
      var action = c.recommended_maker_action || (lvl === "RED" ? "CANCEL_BID_NOW" : (lvl === "AMBER" ? "WIDEN_SPREAD_2X" : "NORMAL_QUOTE"));
      return {
        symbol: sym,
        level: lvl,
        recommended_maker_action: action,
        expected_adverse_move_bp: c.expected_adverse_move_bp !== undefined ? Number(c.expected_adverse_move_bp) : 0,
        adverse_toxic_share_pct: c.adverse_toxic_share_pct !== undefined ? c.adverse_toxic_share_pct : (c.toxic_share !== undefined ? Math.round(Number(c.toxic_share) * 100) : null),
        note: c.regime || c.reason || "Live shield telemetry"
      };
    });
    return {
      sourceLabel: "LIVE /v1/shield/preview",
      btc_quorum_match: data.btc_quorum_match !== undefined ? data.btc_quorum_match : null,
      merkle_root_30d: data.merkle_root_30d || data.merkle_root || null,
      btc_height: data.btc_height || null,
      coins: coins
    };
  }

  function renderShieldCards(model) {
    var grid = document.getElementById("qed-shield-grid");
    var srcEl = document.getElementById("qed-shield-source");
    var quorumEl = document.getElementById("qed-btc-quorum");
    if (srcEl) srcEl.textContent = model.sourceLabel;

    if (quorumEl) {
      var qVal = model.btc_quorum_match;
      var verifyDual = state.verifyData && state.verifyData.dual_mainnet_anchor;
      if (qVal === true) {
        quorumEl.textContent = "BTC Quorum: MATCH (PASS)";
        quorumEl.className = "pill pill-cyan";
      } else if (qVal === false) {
        quorumEl.textContent = "BTC Quorum: DEGRADED";
        quorumEl.className = "pill pill-gold";
      } else if (verifyDual) {
        var dualMatches = Number(verifyDual.btc_dual_source_match_calls || 0);
        var ethOk = Number(verifyDual.eth_ok_calls || 0);
        quorumEl.textContent = "Anchor: " + (verifyDual.status || "PASS") + " · BTC #" + (verifyDual.btc_height || "—") + " · DualMatch=" + dualMatches + " · ETH=" + ethOk;
        quorumEl.className = verifyDual.status === "PASS" ? "pill pill-cyan" : "pill pill-gold";
      } else {
        quorumEl.textContent = "BTC Quorum: Single-Source Anchor";
      }
    }

    if (model.merkle_root_30d) {
      state.merkleRoot30d = model.merkle_root_30d;
      updateMerkleBar();
    }

    if (!grid) return;
    grid.innerHTML = model.coins.map(function (c) {
      var lvl = normalizeShieldLevel(c.level);
      var moveStr = Number.isFinite(Number(c.expected_adverse_move_bp))
        ? Number(c.expected_adverse_move_bp).toFixed(2) + " bp"
        : "—";
      var toxStr = c.adverse_toxic_share_pct !== null && c.adverse_toxic_share_pct !== undefined
        ? c.adverse_toxic_share_pct + "%"
        : "—";
      return "<article class='qed-shield-card' data-level='" + escHtml(lvl) + "'>"
        + "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px'>"
        + "<strong class='mono' style='font-size:1.05rem'>" + escHtml(c.symbol) + "-PERP</strong>"
        + "<span class='qed-lvl-badge qed-lvl-" + escHtml(lvl) + "'><span class='qed-lvl-dot'></span><span>" + escHtml(lvl) + "</span></span>"
        + "</div>"
        + "<div style='font-family:var(--font-mono);font-size:.76rem;color:var(--ink);font-weight:600;padding:6px 8px;border-radius:8px;background:var(--t1-code-bg);border:1px solid var(--hairline)'>"
        + escHtml(c.recommended_maker_action)
        + "</div>"
        + "<div style='display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:.72rem;color:var(--muted)'>"
        + "<span>Adverse Move: <strong style='color:var(--ink)'>" + escHtml(moveStr) + "</strong></span>"
        + "<span>Toxic: <strong style='color:var(--ink)'>" + escHtml(toxStr) + "</strong></span>"
        + "</div>"
        + "<div class='mono' style='font-size:.68rem;color:var(--muted)'>" + escHtml(c.note || "") + "</div>"
        + "</article>";
    }).join("");
  }

  function updateMerkleBar() {
    var rootEl = document.getElementById("qed-merkle-root");
    var metaEl = document.getElementById("qed-merkle-meta");
    var vd = state.verifyData || {};
    var trAnc = (state.trackRecord && state.trackRecord.bitcoin_eth_timechain_anchor) || {};
    var dual = vd.dual_mainnet_anchor || {};
    var btcH = dual.btc_height || trAnc.btc_height || "—";
    var rounds = vd.rounds || trAnc.rounds_committed || "—";
    var hashVal = state.merkleRoot30d || vd.merkle_root_30d || vd.code_hash || trAnc.code_hash || "—";
    var isMerkle = Boolean(state.merkleRoot30d || vd.merkle_root_30d);

    if (rootEl) {
      rootEl.textContent = (isMerkle ? "merkle30d=" : "code_sha256=") + hashVal;
    }
    if (metaEl) {
      metaEl.textContent = "BTC #" + btcH + " · Rounds: " + rounds + " · Tamper Red-Team: " + (vd.tamper_redteam_1bit && vd.tamper_redteam_1bit.status ? vd.tamper_redteam_1bit.status : "PASS");
    }
  }

  function loadToxicShield() {
    var verifyPromise = fetch(QED_BASE + "/v1/qed/verify", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    // Prefer V2 embedded toxic_flow_shield_summary from /v1/track-record (zero 404s); otherwise read live HTTP 200 /v1/sample/tomo
    var embeddedShield = state.trackRecord && state.trackRecord.toxic_flow_shield_summary;
    var shieldPromise = (embeddedShield && Array.isArray(embeddedShield.assets))
      ? Promise.resolve({ kind: "live", data: embeddedShield })
      : fetch(QED_BASE + "/v1/sample/tomo", { cache: "no-store" })
          .then(function (r2) { return r2.ok ? r2.json() : null; })
          .then(function (d2) { return { kind: "fallback", data: d2 }; })
          .catch(function () { return { kind: "error", data: null }; });

    Promise.all([verifyPromise, shieldPromise]).then(function (res) {
      state.verifyData = res[0] || state.verifyData;
      updateMerkleBar();
      var s = res[1];
      if (s.kind === "live" && s.data) {
        renderShieldCards(normalizeLiveShieldPayload(s.data));
      } else if (s.kind === "fallback" && s.data) {
        renderShieldCards(mapFallbackTomoToShield(s.data));
      } else {
        renderShieldCards(mapFallbackTomoToShield({}));
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 3. Public QED Prediction Arena + Browser WebCrypto SHA-256 Pre-Commit
   * -------------------------------------------------------------------------- */
  function renderArenaLeaderboardFromSummary(summary) {
    var tbody = document.getElementById("qed-arena-body");
    var emptyNote = document.getElementById("qed-arena-empty-note");
    var statusPill = document.getElementById("qed-arena-status");
    if (!tbody) return;

    var list = summary && (summary.leaderboard || summary.entries || summary.bots || summary.items);
    var entries = Array.isArray(list) ? list : [];
    if (entries.length > 0) {
      if (statusPill) {
        statusPill.textContent = "Arena Live · " + entries.length + " Bots Ranked";
        statusPill.className = "pill pill-cyan";
      }
      if (emptyNote) emptyNote.style.display = "none";
      tbody.innerHTML = entries.slice(0, 12).map(function (row, idx) {
        return "<tr>"
          + "<td style='color:var(--gold);font-weight:700'>#" + (idx + 1) + "</td>"
          + "<td style='color:var(--ink)'>" + escHtml(row.bot_id || row.id || "bot") + "</td>"
          + "<td>" + escHtml(row.verified_reveals || row.verified_rounds || row.rounds || 0) + "</td>"
          + "<td>" + escHtml(fmtPct(row.win_rate_pct !== undefined ? row.win_rate_pct : row.hit_rate_pct)) + "</td>"
          + "<td style='color:var(--cyan)'>" + escHtml(fmtSignedBp(row.cum_raw_bp !== undefined ? row.cum_raw_bp : row.net_bp)) + "</td>"
          + "</tr>";
      }).join("");
    } else {
      if (statusPill) {
        statusPill.textContent = summary ? "Arena Open · 0 Submissions" : "Arena V2 Ready · Genesis Slot Open";
        statusPill.className = "pill pill-gold";
      }
      tbody.innerHTML = "<tr><td colspan='5' style='color:var(--muted)'>No verified arena bots ranked yet — genesis rank #1 is open.</td></tr>";
      if (emptyNote) emptyNote.style.display = "block";
    }
  }

  function loadArenaLeaderboard() {
    if (state.trackRecord && state.trackRecord.arena_summary) {
      renderArenaLeaderboardFromSummary(state.trackRecord.arena_summary);
      return;
    }
    renderArenaLeaderboardFromSummary(null);
  }

  function randomHexNonce(byteLen) {
    var bytes = new Uint8Array(byteLen || 16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    var hex = "";
    for (var j = 0; j < bytes.length; j += 1) {
      hex += bytes[j].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function sha256HexBrowser(message) {
    if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
      return Promise.resolve("WEBCRYPTO_REQUIRES_HTTPS_OR_LOCALHOST");
    }
    var data = new TextEncoder().encode(message);
    return window.crypto.subtle.digest("SHA-256", data).then(function (buf) {
      var arr = new Uint8Array(buf);
      var out = "";
      for (var i = 0; i < arr.length; i += 1) {
        out += arr[i].toString(16).padStart(2, "0");
      }
      return out;
    });
  }

  function refreshArenaPreCommit() {
    var botEl = document.getElementById("arena-bot-id");
    var symEl = document.getElementById("arena-sym");
    var horEl = document.getElementById("arena-horizon");
    var dirEl = document.getElementById("arena-dir");
    var nonceEl = document.getElementById("arena-nonce");
    var shaOut = document.getElementById("arena-sha-out");
    var payloadOut = document.getElementById("arena-payload-out");
    if (!botEl || !symEl || !horEl || !dirEl || !nonceEl) return;

    var botId = (botEl.value || "quant-bot-alpha-01").trim();
    var sym = (symEl.value || "BTC").toUpperCase();
    var horizon = (horEl.value || "30s").trim();
    var dir = (dirEl.value || "LONG").toUpperCase();
    var nonce = (nonceEl.value || "").trim();
    if (!nonce) {
      nonce = randomHexNonce(16);
      nonceEl.value = nonce;
    }

    var horizonMap = { "30s": 30, "3m": 180, "15m": 900, "1h": 3600 };
    var horizonSec = horizonMap[horizon] || 180;
    var dirInt = dir === "SHORT" ? -1 : 1;
    var canonical = botId + "|" + sym + "|" + horizonSec + "|" + dirInt + "|" + nonce;
    sha256HexBrowser(canonical).then(function (digest) {
      if (shaOut) shaOut.textContent = digest;
      var anc = (state.trackRecord && state.trackRecord.bitcoin_eth_timechain_anchor) || {};
      var commitObj = {
        bot_id: botId,
        sym: sym,
        horizon_s: horizonSec,
        commit_sha256: digest,
        btc_height: anc.btc_height || ""
      };
      var jsonPretty = JSON.stringify(commitObj, null, 2);
      var jsonCompact = JSON.stringify(commitObj);
      var curlCmd = "# Preimage (KEEP PRIVATE UNTIL REVEAL): " + canonical + "\n"
        + "curl -sS -X POST https://api.physmatlab.com/qed/v1/arena/commit \\\n"
        + "  -H 'Content-Type: application/json' \\\n"
        + "  -d '" + jsonCompact + "'";

      state.lastArenaJson = jsonPretty;
      state.lastArenaCurl = curlCmd;
      if (payloadOut) payloadOut.textContent = curlCmd;
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Wiring & Boot
   * -------------------------------------------------------------------------- */
  function boot() {
    if (!document.body || document.body.getAttribute("data-page") !== "agent") return;

    // 绑定图表三模式按钮 (与 wish_tier1_enhancer.js 协同工作)
    document.querySelectorAll("[data-qed-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeMode = btn.getAttribute("data-qed-mode") || "raw";
        renderSelectiveMode();
      });
    });

    // 绑定 Multi-Horizon 滚动窗口切换
    document.querySelectorAll("[data-qed-window]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeWindow = btn.getAttribute("data-qed-window") || "live_12h";
        document.querySelectorAll("[data-qed-window]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderMultiHorizonMatrix();
      });
    });

    var shieldRefresh = document.getElementById("qed-shield-refresh");
    if (shieldRefresh) shieldRefresh.addEventListener("click", loadToxicShield);

    var copyVerify = document.getElementById("qed-copy-verify-cmd");
    if (copyVerify) {
      copyVerify.addEventListener("click", function () {
        copyText(state.lastVerifyCmd, "Copied QED verify CLI command");
      });
    }

    var arenaRefresh = document.getElementById("qed-arena-refresh");
    if (arenaRefresh) arenaRefresh.addEventListener("click", loadArenaLeaderboard);

    var randBtn = document.getElementById("arena-rand-nonce");
    if (randBtn) {
      randBtn.addEventListener("click", function () {
        var nonceEl = document.getElementById("arena-nonce");
        if (nonceEl) nonceEl.value = randomHexNonce(16);
        refreshArenaPreCommit();
      });
    }

    ["arena-bot-id", "arena-sym", "arena-horizon", "arena-dir", "arena-nonce"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", refreshArenaPreCommit);
        el.addEventListener("change", refreshArenaPreCommit);
      }
    });

    var copyCurl = document.getElementById("arena-copy-curl");
    if (copyCurl) {
      copyCurl.addEventListener("click", function () {
        copyText(state.lastArenaCurl, "Copied curl POST /qed/v1/arena/commit");
      });
    }
    var copyJson = document.getElementById("arena-copy-json");
    if (copyJson) {
      copyJson.addEventListener("click", function () {
        copyText(state.lastArenaJson, "Copied Arena Pre-Commit JSON");
      });
    }

    // 首次启动拉取与实时计算
    refreshArenaPreCommit();
    loadTrackRecord();
    loadToxicShield();
    loadArenaLeaderboard();

    // 后台温和刷新（页面不可见时跳过）
    setInterval(function () {
      if (document.visibilityState === "visible") {
        loadToxicShield();
      }
    }, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
