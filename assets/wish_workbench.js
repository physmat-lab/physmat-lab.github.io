/* PhysMat Lab — Zero-Upload 4-Kernel WASM32 Workbench & Self-Serve Pro Checkout (Zero Regex) */
(function () {
  "use strict";
  var API_BASE = "https://api.physmatlab.com";
  var kernels = { guard: null, quant: null, aces: null, phys: null };
  var proUnlocked = false;
  var proVoucher = "";
  var lastResults = { guard: null, quant: null, aces: null, phys: null };

  function $(id) { return document.getElementById(id); }

  function setMsg(text, isErr) {
    var el = $("wb-global-msg");
    if (!el) return;
    el.textContent = text;
    el.style.color = isErr ? "#f87171" : "#38bdf8";
  }

  function hexToRgb01(hex) {
    var h = String(hex || "#000000").trim();
    if (h.startsWith("#")) h = h.slice(1);
    if (h.length !== 6) return [0, 0, 0];
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  }

  function countSubstring(hay, needle) {
    var low = String(hay || "").toLowerCase();
    var n = String(needle || "").toLowerCase();
    if (!n) return 0;
    var count = 0;
    var pos = 0;
    while (true) {
      var idx = low.indexOf(n, pos);
      if (idx < 0) break;
      count += 1;
      pos = idx + n.length;
    }
    return count;
  }

  function downloadText(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
  }

  async function loadAllKernels() {
    var specs = [
      ["guard", "assets/wasm/mirror_guard_wasm.wasm"],
      ["quant", "assets/wasm/exact_quant_wasm.wasm"],
      ["aces", "assets/wasm/pixel_aces_wasm.wasm"],
      ["phys", "assets/wasm/physdata_lint_wasm.wasm"],
    ];
    var loaded = 0;
    for (var i = 0; i < specs.length; i += 1) {
      try {
        var r = await fetch(specs[i][1]);
        var buf = await r.arrayBuffer();
        var inst = await WebAssembly.instantiate(buf, {});
        kernels[specs[i][0]] = inst.instance.exports;
        loaded += 1;
      } catch (e) {
        console.warn("WASM load failed:", specs[i][0], e);
      }
    }
    var badge = $("wb-wasm-badge");
    if (badge) badge.textContent = loaded + "/4 WASM32 KERNELS ACTIVE (0 BYTES UPLOADED)";
  }

  function runGuardAudit() {
    var code = String($("g-code") ? $("g-code").value : "");
    var fakeAsserts = countSubstring(code, "assert true") + countSubstring(code, "assert 1 == 1");
    var silentExcept = countSubstring(code, "except:") + countSubstring(code, "except exception: pass");
    var skips = countSubstring(code, "@pytest.mark.skip") + countSubstring(code, ".skip(");
    var divBeforeMul = countSubstring(code, ") *") + countSubstring(code, "/ 10000) *");
    var txOrigin = countSubstring(code, "tx.origin");
    var rawCall = countSubstring(code, ".call{value:");

    var codeScore = kernels.guard && kernels.guard.score_code_integrity
      ? kernels.guard.score_code_integrity(fakeAsserts, silentExcept, skips, 0)
      : Math.max(0, 100 - (fakeAsserts * 25 + silentExcept * 20 + skips * 15));
    var solScore = kernels.guard && kernels.guard.score_solidity_math_guard
      ? kernels.guard.score_solidity_math_guard(divBeforeMul, txOrigin, rawCall, 0)
      : Math.max(0, 100 - (divBeforeMul * 30 + txOrigin * 35 + rawCall * 20));

    var res = {
      tool: "mirror_guard_wasm",
      code_integrity_score: Number(codeScore),
      solidity_math_guard_score: Number(solScore),
      findings: {
        fake_asserts: fakeAsserts,
        silent_exception_swallows: silentExcept,
        skipped_tests: skips,
        div_before_mul_hazards: divBeforeMul,
        tx_origin_auth_hazards: txOrigin,
        unchecked_low_level_calls: rawCall,
      },
      verdict: (codeScore >= 85 && solScore >= 85) ? "PASS" : "BLOCK_BEFORE_MERGE",
    };
    lastResults.guard = res;
    if ($("g-out")) $("g-out").textContent = JSON.stringify(res, null, 2);
  }

  function runQuantSolver() {
    var S = Number($("q-s").value || 100);
    var K = Number($("q-k").value || 100);
    var T = Number($("q-t").value || 0.25);
    var r = Number($("q-r").value || 0.04);
    var v = Number($("q-v").value || 0.5);
    var mkt = Number($("q-mkt").value || 0);
    var q = kernels.quant;
    if (!q) {
      if ($("q-out")) $("q-out").textContent = "exact_quant_wasm.wasm is still loading...";
      return;
    }
    var callPx = q.bs_call_price(S, K, T, r, v);
    var putPx = q.bs_put_price(S, K, T, r, v);
    var deltaC = q.bs_call_delta(S, K, T, r, v);
    var deltaP = q.bs_put_delta(S, K, T, r, v);
    var gamma = q.bs_gamma(S, K, T, r, v);
    var vega = q.bs_vega(S, K, T, r, v);
    var theta = q.bs_call_theta(S, K, T, r, v);
    var rho = q.bs_call_rho(S, K, T, r, v);
    var iv = mkt > 0 && q.bs_implied_vol ? q.bs_implied_vol(mkt, S, K, T, r) : v;
    var res = {
      tool: "exact_quant_wasm",
      inputs: { S: S, K: K, T_years: T, r: r, sigma: v, market_call_px: mkt },
      outputs: {
        call_price: Number(callPx.toFixed(6)),
        put_price: Number(putPx.toFixed(6)),
        call_delta: Number(deltaC.toFixed(6)),
        put_delta: Number(deltaP.toFixed(6)),
        gamma: Number(gamma.toFixed(8)),
        vega: Number(vega.toFixed(4)),
        call_theta_annual: Number(theta.toFixed(4)),
        call_rho: Number(rho.toFixed(4)),
        solved_implied_vol: Number(iv.toFixed(6)),
        mispricing_vs_model: Number((mkt - callPx).toFixed(4)),
      },
    };
    lastResults.quant = res;
    if ($("q-out")) $("q-out").textContent = JSON.stringify(res, null, 2);
  }

  function runAcesAuditor() {
    var fg = hexToRgb01($("a-fg").value);
    var bg = hexToRgb01($("a-bg").value);
    var hr = Number($("a-hr").value || 1.0);
    var hg = Number($("a-hg").value || 1.0);
    var hb = Number($("a-hb").value || 1.0);
    var a = kernels.aces;
    if (!a) {
      if ($("a-out")) $("a-out").textContent = "pixel_aces_wasm.wasm is still loading...";
      return;
    }
    var fgLin = [a.srgb_to_linear(fg[0]), a.srgb_to_linear(fg[1]), a.srgb_to_linear(fg[2])];
    var bgLin = [a.srgb_to_linear(bg[0]), a.srgb_to_linear(bg[1]), a.srgb_to_linear(bg[2])];
    var fgY = 0.2126 * fgLin[0] + 0.7152 * fgLin[1] + 0.0722 * fgLin[2];
    var bgY = 0.2126 * bgLin[0] + 0.7152 * bgLin[1] + 0.0722 * bgLin[2];
    var lc = a.apca_contrast_lc(fgY, bgY);
    var acesR = a.aces_fitted_r(hr, hg, hb);
    var acesG = a.aces_fitted_g(hr, hg, hb);
    var acesB = a.aces_fitted_b(hr, hg, hb);
    var okL = a.oklab_l(fgLin[0], fgLin[1], fgLin[2]);
    var okA = a.oklab_a(fgLin[0], fgLin[1], fgLin[2]);
    var okB = a.oklab_b(fgLin[0], fgLin[1], fgLin[2]);
    var res = {
      tool: "pixel_aces_wasm",
      apca_contrast_lc: Number(lc.toFixed(2)),
      apca_body_text_pass: Math.abs(lc) >= 60,
      fg_oklab: { L: Number(okL.toFixed(4)), a: Number(okA.toFixed(4)), b: Number(okB.toFixed(4)) },
      hdr_input: [hr, hg, hb],
      aces_rrt_odt_srgb: [
        Number(a.linear_to_srgb(Math.max(0, Math.min(1, acesR))).toFixed(4)),
        Number(a.linear_to_srgb(Math.max(0, Math.min(1, acesG))).toFixed(4)),
        Number(a.linear_to_srgb(Math.max(0, Math.min(1, acesB))).toFixed(4)),
      ],
    };
    lastResults.aces = res;
    if ($("a-out")) $("a-out").textContent = JSON.stringify(res, null, 2);
  }

  function runPhysicsLinter() {
    var s0 = Number($("p-s0").value || 1);
    var s1 = Number($("p-s1").value || 0);
    var s2 = Number($("p-s2").value || 0);
    var s3 = Number($("p-s3").value || 0);
    var temp = Number($("p-temp").value || 300);
    var p = kernels.phys;
    if (!p) {
      if ($("p-out")) $("p-out").textContent = "physdata_lint_wasm.wasm is still loading...";
      return;
    }
    var margin = p.stokes_passivity_margin(s0, s1, s2, s3);
    var dop = p.stokes_dop(s0, s1, s2, s3);
    var lwir = p.planck_lwir_band_radiance(temp);
    var res = {
      tool: "physdata_lint_wasm",
      stokes_input: [s0, s1, s2, s3],
      stokes_passivity_margin: Number(margin.toFixed(6)),
      stokes_physical_valid: margin >= 0,
      degree_of_polarization: Number(dop.toFixed(6)),
      lwir_8_14um_radiance_w_sr_m2: Number(lwir.toFixed(4)),
      temperature_kelvin: temp,
    };
    lastResults.phys = res;
    if ($("p-out")) $("p-out").textContent = JSON.stringify(res, null, 2);
  }

  async function verifyAndUnlockVoucher() {
    var code = String($("wb-voucher-inp") ? $("wb-voucher-inp").value : "").trim();
    if (!code) {
      setMsg("Please enter your PML-... voucher code from your Creem receipt email.", true);
      return;
    }
    setMsg("Verifying voucher code against Cloudflare D1 ledger…", false);
    try {
      var r = await fetch(API_BASE + "/v1/workbench/unlock", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ voucher_code: code }),
      });
      var j = await r.json().catch(function () { return null; });
      if (r.ok && j && j.ok) {
        proUnlocked = true;
        proVoucher = code;
        try { localStorage.setItem("physmat_wb_voucher", code); } catch {}
        if ($("wb-tier-badge")) {
          $("wb-tier-badge").textContent = "PRO UNLOCKED · " + String(j.product_slot || "ACTIVE").toUpperCase();
          $("wb-tier-badge").style.background = "rgba(34,197,94,0.18)";
          $("wb-tier-badge").style.color = "#4ade80";
        }
        setMsg("Verified active Pro license (" + (j.product_slot || "active") + "). Unlimited JSON/CSV audit certificate exports unlocked!", false);
      } else {
        proUnlocked = false;
        setMsg("Voucher not active (" + ((j && j.error) || ("HTTP " + r.status)) + "). Purchase an instant $9 or $39 voucher below.", true);
      }
    } catch (e) {
      setMsg("Could not reach verification API: " + String(e && e.message || e), true);
    }
  }

  function handleProExport(kind, filename) {
    if (!proUnlocked) {
      setMsg("Pro Export requires an active $9 Starter or $39/mo Pro voucher. Click any checkout button below — your code arrives by email in 3 seconds.", true);
      var el = document.querySelector(".wb-pricing");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }
    var payload = lastResults[kind];
    if (!payload) {
      setMsg("Run the tool first so there is a verified result to export.", true);
      return;
    }
    var signed = {
      schema: "PHYSMAT_WORKBENCH_PRO_REPORT_V1",
      generated_at_utc: new Date().toISOString(),
      license_voucher_tail: proVoucher.slice(-6),
      result: payload,
    };
    downloadText(filename, JSON.stringify(signed, null, 2), "application/json");
    setMsg("Exported " + filename + " cleanly.", false);
  }

  async function startCheckout(sku) {
    setMsg("Opening instant Creem checkout for " + sku + "…", false);
    try {
      var r = await fetch(API_BASE + "/v1/checkout/creem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sku: sku, page: "/workbench.html", utm_source: "workbench_tool" }),
      });
      var j = await r.json().catch(function () { return null; });
      var url = j && (j.checkout_url || j.fallback_url);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        setMsg("Checkout opened in new tab. Paste the PML-... code emailed to you into the Unlock bar above immediately after payment.", false);
      } else {
        setMsg("Checkout temporarily unavailable; please retry.", true);
      }
    } catch (e) {
      setMsg("Checkout error: " + String(e && e.message || e), true);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadAllKernels().then(function () {
      runGuardAudit();
      runQuantSolver();
      runAcesAuditor();
      runPhysicsLinter();
    });

    document.querySelectorAll(".wb-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        document.querySelectorAll(".wb-tab").forEach(function (b) { b.classList.remove("is-active"); });
        document.querySelectorAll(".wb-panel").forEach(function (p) { p.classList.remove("is-active"); });
        btn.classList.add("is-active");
        var panel = $("tab-" + target);
        if (panel) panel.classList.add("is-active");
      });
    });

    if ($("g-run-btn")) $("g-run-btn").addEventListener("click", runGuardAudit);
    if ($("q-run-btn")) $("q-run-btn").addEventListener("click", runQuantSolver);
    if ($("a-run-btn")) $("a-run-btn").addEventListener("click", runAcesAuditor);
    if ($("p-run-btn")) $("p-run-btn").addEventListener("click", runPhysicsLinter);
    if ($("g-export-btn")) $("g-export-btn").addEventListener("click", function () { handleProExport("guard", "physmat_security_guard_report.json"); });
    if ($("q-export-btn")) $("q-export-btn").addEventListener("click", function () { handleProExport("quant", "physmat_quant_greeks_report.json"); });
    if ($("a-export-btn")) $("a-export-btn").addEventListener("click", function () { handleProExport("aces", "physmat_aces_apca_report.json"); });
    if ($("p-export-btn")) $("p-export-btn").addEventListener("click", function () { handleProExport("phys", "physmat_sensor_conservation_report.json"); });
    if ($("wb-unlock-btn")) $("wb-unlock-btn").addEventListener("click", verifyAndUnlockVoucher);
    document.querySelectorAll(".wb-buy-btn").forEach(function (b) {
      b.addEventListener("click", function () { startCheckout(b.getAttribute("data-sku")); });
    });

    try {
      var saved = localStorage.getItem("physmat_wb_voucher");
      if (saved && $("wb-voucher-inp")) {
        $("wb-voucher-inp").value = saved;
        verifyAndUnlockVoucher();
      }
    } catch {}
  });
})();
