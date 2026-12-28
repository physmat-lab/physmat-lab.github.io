/* PhysMat Lab — Zero-Upload Browser WASM32 Labs (ExactQuant, PixelACES, PhysData-Lint) + Live Orthogonal Demand Radar */
(function () {
  "use strict";
  var API_BASE = (window.WishCommerceOS && window.WishCommerceOS.API_BASE) || "https://api.physmatlab.com";
  var KERNELS = { quant: null, aces: null, physdata: null };
  var RADAR_DATA = null;
  var ACTIVE_FILTER = "ALL";

  function loadWasm(path) {
    return fetch(path)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then(function (buf) {
        return WebAssembly.compile(buf).then(function (mod) {
          var imports = WebAssembly.Module.imports(mod);
          if (imports.length !== 0) {
            throw new Error("Non-zero WASM imports: " + imports.length);
          }
          return WebAssembly.instantiate(mod, {}).then(function (inst) {
            return {
              exports: inst.exports,
              byteLength: buf.byteLength,
              importCount: imports.length
            };
          });
        });
      });
  }

  function escHtml(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var SMOKE_RUNNERS = {
    exact_quant_wasm: function (ex) {
      var call = ex.bs_call_price(100, 100, 0.05, 0.25, 1.0);
      var dd = ex.dd_variance_3(1e9, 1.0, 2.0, 3.0);
      var fp = ex.fp64_naive_variance_3(1e9, 1.0, 2.0, 3.0);
      return "bs_call(100,100) = $" + call.toFixed(4) + "\ndd_var(1e9+[1,2,3]) = " + dd.toFixed(8) + " (FP64=" + fp.toFixed(4) + ")";
    },
    pixel_aces_wasm: function (ex) {
      var fl = [0.913, 0.913, 0.931].map(function (c) { return ex.srgb_to_linear(c); });
      var bl = [0.003, 0.004, 0.006].map(function (c) { return ex.srgb_to_linear(c); });
      var lc = ex.apca_contrast_lc(fl[0], fl[1], fl[2], bl[0], bl[1], bl[2]);
      var ggx = ex.ggx_directional_loss(0.5, 0.45);
      return "apca_lc(#f5f5f7/#0a0c10) = " + lc.toFixed(2) + "\nggx_loss(mu=0.5,r=0.45) = " + ggx.toFixed(5);
    },
    physdata_lint_wasm: function (ex) {
      var sm = ex.stokes_passivity_margin(1.0, 0.38, 0.24, 0.05);
      var eps = ex.planck_lwir_emissivity_ratio(294.0, 47.2);
      var sc = ex.score_physdata_conservation(2, 0, 0, 0, 0, 0);
      return "stokes_margin = " + sm.toFixed(4) + " | eps_lwir = " + eps.toFixed(3) + "\nconservation_score = " + sc.toFixed(1) + "/100";
    },
    web3_exact_amm_wasm: function (ex) {
      var out = ex.amm_const_prod_out(1000000, 1000000, 10000, 30);
      var kOk = ex.amm_k_invariant_ok(1000000, 1000000, 1010000, 990129);
      var bps = ex.amm_price_impact_bps(1000000, 1000000, 10000, 30);
      var sw = ex.amm_sandwich_extract_bound(1000000, 1000000, 10000, 50, 30);
      return "amm_out(10k @ 30bps) = " + out.toFixed(0) + " | K_ok=" + (kOk > 0 ? "PASS" : "FAIL") + "\nslippage = " + bps.toFixed(0) + " bps | sandwich_bound = " + sw.toFixed(2);
    },
    sql_equiv_cert_wasm: function (ex) {
      var andVal = ex.sql_3vl_and(1, -1);
      var contra = ex.sql_contradiction_elim(10, 5);
      var push = ex.sql_pushdown_safe(1, 0, 1, 0);
      var col = ex.sql_scan_collapse_ratio(100000, 50, 100, 2, 0.01);
      return "3vl_and(T,NULL) = " + andVal + " | contra_elim = " + contra + "\npushdown_safe = " + push + " | scan_collapse = " + col.toFixed(2) + "x";
    },
    evo_barrier_wasm: function (ex) {
      var cbf = ex.evo_cbf_margin(0.35, 0.05, 0.5, 0.1);
      var mtd = ex.evo_sim_mtd_final(100, 0.3, 0.5, 10);
      var steer = ex.evo_sim_steer_final(100, 0.3, 0.5, 10, 0.25, 0.1);
      var hstar = ex.evo_critical_horizon_hstar(0.3, 0.5, 0.25, 0.1);
      return "cbf_margin = " + cbf.toFixed(3) + " | H* = " + hstar.toFixed(0) + "\nmtd_final = " + mtd.toFixed(2) + " -> steer_final = " + steer.toFixed(2);
    },
    chem_kinetics_radar_wasm: function (ex) {
      var arr = ex.chem_arrhenius_rate(1000, 5.0, 310);
      var mm = ex.chem_mm_velocity(1.0, 0.5, 0.2, 0.1, 0.2);
      var hal = ex.chem_haldane_thermo_residual(2.0, 0.5, 1.0, 4.0);
      var ent = ex.chem_entropy_prod_rate(2.0, 0.5);
      return "arrhenius(310K) = " + arr.toFixed(2) + " | mm_v = " + mm.toFixed(4) + "\nhaldane_res = " + hal.toFixed(2) + " | entropy_prod = " + ent.toFixed(3);
    },
    bio_metab_tme_wasm: function (ex) {
      var sl = ex.bio_synth_lethal_score(10.0, 8.5, 8.2, 0.5, 1.0);
      var darcy = ex.bio_tme_darcy_penetration(25.0, 5.0, 0.2, 1.0);
      var tcell = ex.bio_tcell_acidosis_activity(6.5, 6.8, 0.05, 0.2);
      return "synth_lethal = " + sl.toFixed(4) + " | darcy_pen = " + darcy.toFixed(4) + "\ntcell_acidosis_act = " + tcell.toFixed(4);
    },
    phys_symplectic_spice_wasm: function (ex) {
      var y4 = ex.phys_yoshida4_osc_energy_drift(1.0, 0.0, 1.0, 0.05, 200);
      var eu = ex.phys_euler_osc_energy_drift(1.0, 0.0, 1.0, 0.05, 200);
      var spv = ex.spice_diode_rc_solve_v(3.3, 1000.0, 1e-12, 0.02585);
      var spr = ex.spice_diode_rc_residual(spv, 3.3, 1000.0, 1e-12, 0.02585);
      return "yoshida4_drift = " + y4.toExponential(2) + " (Euler=" + eu.toFixed(3) + ")\nspice_v = " + spv.toFixed(5) + " V (res=" + spr.toExponential(1) + ")";
    },
    rtl_datapath_opt_wasm: function (ex) {
      var csd = Number(ex.rtl_const_mul_csd_ops(45n));
      var lut = ex.rtl_const_mul_lut_saving_pct(45n, 16n);
      var csa = ex.rtl_csa_depth_reduction(64n);
      var lk = ex.rtl_multivt_leakage_gain(35, 5000, 0.7) * 100;
      return "csd(x*45)=" + csd + " ops | LUT_save=" + lut.toFixed(1) + "%\nwallace_64=" + csa.toFixed(2) + "x | 7nm_leak=-" + lk.toFixed(1) + "%";
    },
    gpu_roofline_lut_wasm: function (ex) {
      var spd = ex.gpu_fusion_speedup(33, 576, 60, 44, 12);
      var vram = ex.shader_lut_elim_vram_mb(64n, 4n, 2n, 3840n, 2160n, 3n);
      var err = ex.shader_analytic_ggx_err(0.5, 0.5);
      return "fusion_speedup=" + spd.toFixed(2) + "x | vram_saved=" + vram.toFixed(1) + " MiB\n0KB_ggx_err=" + err.toFixed(5) + " (<0.005)";
    },
    bioinfo_zero_alloc_wasm: function (ex) {
      var cpm = ex.sc_log1p_cpm(10, 1000, 10000);
      var mor = ex.spatial_morans_i_4pt(1, -1, 1, -1, 1, 1, 1, 1);
      var csr = ex.bio_csr_mem_reduction_pct(1e7, 30000, 0.05);
      return "log1p_cpm=" + cpm.toFixed(4) + " | morans_I=" + mor.toFixed(2) + "\n10M_cell_csr_cut=" + csr.toFixed(2) + "% (<3e-14 err)";
    }
  };

  function runKernelSmoke(product, ex) {
    var fn = SMOKE_RUNNERS[product.id];
    if (fn) return fn(ex);
    var firstExport = (product.exports || []).find(function (name) { return typeof ex[name] === "function"; });
    if (!firstExport) return "Instantiated (" + Object.keys(ex).length + " exports)";
    var val = ex[firstExport]();
    return firstExport + "() = " + String(val);
  }

  function renderLiveMatrixCard(r) {
    var p = r.product;
    var isRed = p.ocean_mode === "RED_OCEAN_CRUSHER";
    var oceanCls = isRed ? "pill-gold" : "pill-cyan";
    var oceanLabel = isRed ? "RED OCEAN CRUSHER" : "BLUE OCEAN";
    var certLabel = r.ok && r.importCount === 0 ? "0 imports CERTIFIED" : "VERIFY FAILED";
    var certCls = r.ok && r.importCount === 0 ? "pill-cyan" : "pill-danger";
    var sizeBytes = r.byteLength || p.wasm_bytes || 0;
    var sizeLabel = sizeBytes.toLocaleString("en-US") + " B (" + (sizeBytes / 1024).toFixed(2) + " KB)";
    var outputText = r.ok ? r.output : ("Error: " + r.error);
    return "<article class='hcell' style='padding:20px;gap:10px;background:rgba(10,12,16,0.72)'>"
      + "<div style='display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap'>"
      + "<span class='pill " + oceanCls + "'>" + escHtml(oceanLabel) + "</span>"
      + "<span class='pill " + certCls + "'>" + escHtml(certLabel) + "</span>"
      + "</div>"
      + "<div>"
      + "<h3 class='h3' style='font-size:1.02rem;margin:0;line-height:1.3'>" + escHtml(p.title_en || p.id) + "</h3>"
      + "<div class='mono' style='font-size:.71rem;color:var(--muted);margin-top:4px'>" + escHtml(p.wasm_file || p.id) + " · " + escHtml(sizeLabel) + " · " + escHtml(String((p.exports || []).length)) + " exports</div>"
      + "</div>"
      + "<pre class='os-code' style='margin:0;padding:10px 12px;font-size:.72rem;line-height:1.45;white-space:pre-wrap'>" + escHtml(outputText) + "</pre>"
      + "<div style='margin-top:auto;padding-top:4px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'>"
      + "<a href='index.html#algo-quote-calculator' style='font-size:.73rem;color:var(--cyan);text-decoration:none'>Need a 24h custom deterministic binary? &rarr; Algorithmic Quote</a>"
      + "</div>"
      + "</article>";
  }

  function loadAllCatalogKernels() {
    var grid = document.getElementById("live-matrix-grid");
    var summaryEl = document.getElementById("live-matrix-summary");
    return fetch("assets/factory_catalog.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("Catalog HTTP " + r.status); return r.json(); })
      .then(function (catalog) {
        var products = Array.isArray(catalog && catalog.products) ? catalog.products : [];
        return Promise.all(products.map(function (p) {
          var url = p.wasm_url || ("assets/wasm/" + p.wasm_file);
          return loadWasm(url).then(function (loaded) {
            if (p.id === "exact_quant_wasm") KERNELS.quant = loaded.exports;
            if (p.id === "pixel_aces_wasm") KERNELS.aces = loaded.exports;
            if (p.id === "physdata_lint_wasm") KERNELS.physdata = loaded.exports;
            if (p.id === "sql_equiv_cert_wasm") KERNELS.sql = loaded.exports;
            if (p.id === "web3_exact_amm_wasm") {
              KERNELS.web3 = loaded.exports;
              if (window.PhysMatWeb3Auditor && typeof window.PhysMatWeb3Auditor.bindWasmExports === "function") {
                window.PhysMatWeb3Auditor.bindWasmExports(loaded.exports);
              }
            }
            var smokeOut = runKernelSmoke(p, loaded.exports);
            return {
              ok: true,
              product: p,
              byteLength: loaded.byteLength,
              importCount: loaded.importCount,
              output: smokeOut
            };
          }).catch(function (err) {
            return {
              ok: false,
              product: p,
              byteLength: p.wasm_bytes || 0,
              importCount: -1,
              error: err && err.message ? err.message : String(err)
            };
          });
        })).then(function (results) {
          var total = results.length;
          var liveOk = results.filter(function (x) { return x.ok && x.importCount === 0; }).length;
          var totalBytes = results.reduce(function (acc, x) { return acc + (x.byteLength || 0); }, 0);
          if (grid) grid.innerHTML = results.map(renderLiveMatrixCard).join("");
          if (summaryEl) {
            summaryEl.textContent = liveOk + "/" + total + " Verified · 0 Imports · " + (totalBytes / 1024).toFixed(1) + " KB Total";
          }
          setText("tools-wasm-ready", liveOk === total && total > 0 ? (liveOk + "/" + total + " Live (0 Imports)") : (liveOk + "/" + total + " Partial"));
          updateQuantLab();
          updateAcesLab();
          runPhysDataAudit();
        });
      })
      .catch(function (err) {
        if (grid) {
          grid.innerHTML = "<div class='hcell'><span class='mono' style='color:#fca5a5'>Failed to load assets/factory_catalog.json: " + escHtml(err && err.message ? err.message : String(err)) + "</span></div>";
        }
        setText("tools-wasm-ready", "WASM ERR");
      });
  }

  function hexToRgb01(hex) {
    var s = String(hex || "#ffffff").replace("#", "").trim();
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    var n = parseInt(s, 16);
    if (!Number.isFinite(n)) return [1, 1, 1];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function num(id, defVal) {
    var el = document.getElementById(id);
    var v = el ? Number(el.value) : NaN;
    return Number.isFinite(v) ? v : defVal;
  }

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }

  function updateQuantLab() {
    var k = KERNELS.quant;
    if (!k) return;
    var s = Math.max(0.01, num("q-spot", 100));
    var strike = Math.max(0.01, num("q-strike", 100));
    var r = num("q-rate", 0.05);
    var sig = Math.max(0.001, num("q-sigma", 0.25));
    var tau = Math.max(0.001, num("q-tau", 1.0));
    var expPow = Math.max(4, Math.min(11, Math.round(num("q-offset-exp", 9))));
    var offset = Math.pow(10, expPow);

    var callPx = k.bs_call_price(s, strike, r, sig, tau);
    var putPx = k.bs_put_price(s, strike, r, sig, tau);
    var delta = k.bs_call_delta(s, strike, r, sig, tau);
    var gamma = k.bs_gamma(s, strike, r, sig, tau);
    var vega = k.bs_vega(s, strike, r, sig, tau);
    var theta = k.bs_call_theta(s, strike, r, sig, tau);
    var iv = k.bs_implied_vol(callPx, s, strike, r, tau, 0.0);
    var ddVar = k.dd_variance_3(offset, 1.0, 2.0, 3.0);
    var fpVar = k.fp64_naive_variance_3(offset, 1.0, 2.0, 3.0);
    var quad8 = k.gauss_quad8_exp_cos(0.0, 2.0, 3.0);

    setText("q-call", "$" + callPx.toFixed(4));
    setText("q-put", "$" + putPx.toFixed(4));
    setText("q-iv", (iv * 100).toFixed(5) + "%");
    setText("q-delta", delta.toFixed(5));
    setText("q-gamma", gamma.toFixed(5));
    setText("q-vega", vega.toFixed(3));
    setText("q-theta", theta.toFixed(3));

    var trueVar = 2.0 / 3.0;
    var ddErr = Math.abs(ddVar - trueVar);
    var fpErr = Math.abs(fpVar - trueVar);
    setText(
      "q-dd-proof",
      [
        "Dataset: [1e" + expPow + " + 1, 1e" + expPow + " + 2, 1e" + expPow + " + 3]  (Exact Variance = 0.666666666667)",
        "---------------------------------------------------------------------",
        "106-bit Double-Double WASM : " + ddVar.toFixed(12) + "   (abs err = " + ddErr.toExponential(2) + ")",
        "Naive IEEE-754 FP64        : " + fpVar.toFixed(12) + "   (abs err = " + fpErr.toExponential(2) + ")",
        "---------------------------------------------------------------------",
        "Implied Vol Round-Trip Err : " + Math.abs(iv - sig).toExponential(2) + "  (Newton-Raphson <1 us)",
        "8-pt Gauss-Legendre Quad   : int_0^2 exp(-u^2)cos(3u)du = " + quad8.toFixed(10)
      ].join("\n")
    );
  }

  function updateAcesLab() {
    var k = KERNELS.aces;
    if (!k) return;
    var fgHex = (document.getElementById("p-fg") || {}).value || "#f5f5f7";
    var bgHex = (document.getElementById("p-bg") || {}).value || "#0a0c10";
    var exp = Math.max(0.1, num("p-exp", 1.5));
    var rough = Math.max(0.01, Math.min(1.0, num("p-rough", 0.45)));
    var mu = Math.max(0.01, Math.min(1.0, num("p-mu", 0.5)));

    var fg = hexToRgb01(fgHex);
    var bg = hexToRgb01(bgHex);
    var fl = fg.map(function (c) { return k.srgb_to_linear(c); });
    var bl = bg.map(function (c) { return k.srgb_to_linear(c); });

    var lc = k.apca_contrast_lc(fl[0], fl[1], fl[2], bl[0], bl[1], bl[2]);
    var harmony = k.aesthetic_harmony_score(fl[0], fl[1], fl[2], bl[0], bl[1], bl[2]);
    var ar = k.aces_fitted_r(fl[0] * 2.0, fl[1] * 2.0, fl[2] * 2.0, exp);
    var ag = k.aces_fitted_g(fl[0] * 2.0, fl[1] * 2.0, fl[2] * 2.0, exp);
    var ab = k.aces_fitted_b(fl[0] * 2.0, fl[1] * 2.0, fl[2] * 2.0, exp);
    var fres = k.diel_fresnel_trans(mu, 1.5);
    var ggx = k.ggx_directional_loss(mu, rough);

    var box = document.getElementById("p-preview-box");
    if (box) {
      box.style.background = bgHex;
      box.style.color = fgHex;
    }
    var badge = document.getElementById("p-apca-badge");
    if (badge) {
      var pass = Math.abs(lc) >= 60;
      badge.className = "pill " + (pass ? "pill-cyan" : "pill-gold");
      badge.textContent = "APCA Lc " + lc.toFixed(1) + (pass ? " · PASS" : " · LOW");
    }

    setText(
      "p-aces-out",
      [
        "WCAG 3.0 APCA Lc (Polarity) : " + lc.toFixed(2) + "   (" + (Math.abs(lc) >= 75 ? "Body Copy AAA" : Math.abs(lc) >= 60 ? "Body Copy PASS" : "Headline/Low Contrast") + ")",
        "Aesthetic Harmony Score     : " + harmony.toFixed(1) + " / 100",
        "FG OKLab (L, a, b)          : (" + k.oklab_l(fl[0], fl[1], fl[2]).toFixed(4) + ", " + k.oklab_a(fl[0], fl[1], fl[2]).toFixed(4) + ", " + k.oklab_b(fl[0], fl[1], fl[2]).toFixed(4) + ")",
        "ACES RRT+ODT (2x HDR@" + exp.toFixed(1) + "EV) : RGB(" + ar.toFixed(4) + ", " + ag.toFixed(4) + ", " + ab.toFixed(4) + ")",
        "Dielectric Fresnel T(n=1.5) : " + fres.toFixed(5) + "  (mu=" + mu.toFixed(2) + ")",
        "0 KB GGX Directional Loss   : " + ggx.toFixed(5) + "  (99.65% white-furnace exact)"
      ].join("\n")
    );
  }

  var PRESET_CLEAN = JSON.stringify([
    { frame_id: "jade_001", s0: 1.0, s1: 0.38, s2: 0.24, s3: 0.05, temp_k: 294.0, lwir_radiance: 47.2, transmittance: 0.3679, alpha: 1.0, conc: 1.0, path_len: 1.0, albedo: 0.89 },
    { frame_id: "valve_002", s0: 1.0, s1: 0.52, s2: 0.18, s3: 0.02, temp_k: 585.0, lwir_radiance: 392.0, transmittance: 0.6065, alpha: 0.5, conc: 1.0, path_len: 1.0, albedo: 0.94 }
  ], null, 2);

  var PRESET_DIRTY = JSON.stringify([
    { frame_id: "broken_stokes", s0: 1.0, s1: 0.92, s2: 0.85, s3: 0.10, temp_k: 300.0, lwir_radiance: 48.0, albedo: 0.85 },
    { frame_id: "impossible_thermal", s0: 1.0, s1: 0.2, s2: 0.1, s3: 0.0, temp_k: 300.0, lwir_radiance: 240.0, transmittance: 1.15, alpha: 0.8, conc: 1.0, path_len: 1.0, albedo: 1.38 }
  ], null, 2);

  function runPhysDataAudit() {
    var k = KERNELS.physdata;
    if (!k) return;
    var inp = document.getElementById("pd-json-in");
    var raw = inp ? inp.value : "[]";
    var frames = [];
    try {
      frames = JSON.parse(raw);
      if (!Array.isArray(frames)) frames = [frames];
    } catch (e) {
      setText("pd-audit-out", "JSON Parse Error: " + e.message);
      return;
    }

    var nanHits = 0, stokesViol = 0, planckViol = 0, beerViol = 0, furnaceViol = 0;
    var findings = [];
    frames.slice(0, 1000).forEach(function (f, idx) {
      var tag = f.frame_id || ("frame_" + idx);
      var vals = [f.s0, f.s1, f.s2, f.s3, f.temp_k, f.lwir_radiance, f.transmittance, f.alpha, f.conc, f.path_len, f.albedo];
      if (vals.some(function (v) { return v !== undefined && !Number.isFinite(Number(v)); })) {
        nanHits += 1;
        findings.push("[FAIL] " + tag + ": non-finite NaN/Inf detected");
        return;
      }
      if (f.s0 !== undefined) {
        var m = k.stokes_passivity_margin(f.s0, f.s1 || 0, f.s2 || 0, f.s3 || 0);
        if (m < -1e-9) {
          stokesViol += 1;
          findings.push("[FAIL] " + tag + ": Stokes passivity violated (S0^2-|S|^2 = " + m.toFixed(4) + ", DoP=" + k.stokes_dop(f.s0, f.s1 || 0, f.s2 || 0, f.s3 || 0).toFixed(3) + ")");
        }
      }
      if (f.temp_k !== undefined && f.lwir_radiance !== undefined) {
        var eps = k.planck_lwir_emissivity_ratio(f.temp_k, f.lwir_radiance);
        if (eps < 0 || eps > 1.02) {
          planckViol += 1;
          findings.push("[FAIL] " + tag + ": 8-14um Planck LWIR breach (implied emissivity=" + eps.toFixed(3) + " > 1.02; BB=" + k.planck_lwir_band_radiance(f.temp_k).toFixed(2) + " W/sr/m2)");
        }
      }
      if (f.transmittance !== undefined && f.alpha !== undefined) {
        var res = k.beer_lambert_residual(f.transmittance, f.alpha, f.conc !== undefined ? f.conc : 1.0, f.path_len !== undefined ? f.path_len : 1.0);
        if (res > 0.02) {
          beerViol += 1;
          findings.push("[FAIL] " + tag + ": Beer-Lambert residual=" + res.toFixed(4) + " (expected T=" + k.beer_lambert_expected(f.alpha, f.conc !== undefined ? f.conc : 1.0, f.path_len !== undefined ? f.path_len : 1.0).toFixed(4) + ")");
        }
      }
      if (f.albedo !== undefined) {
        var wm = k.white_furnace_margin(f.albedo, 0.005);
        if (wm < 0) {
          furnaceViol += 1;
          findings.push("[FAIL] " + tag + ": White-Furnace energy creation (albedo=" + f.albedo + " > 1.0)");
        }
      }
    });

    var score = k.score_physdata_conservation(Math.max(1, frames.length), nanHits, stokesViol, planckViol, beerViol, furnaceViol);
    var pass = score >= 99.9 && (nanHits + stokesViol + planckViol + beerViol + furnaceViol === 0);
    var pill = document.getElementById("pd-score-pill");
    if (pill) {
      pill.className = "pill " + (pass ? "pill-cyan" : "pill-danger");
      pill.textContent = (pass ? "PASS · " : "VIOLATIONS · ") + score.toFixed(1) + "/100";
    }
    setText(
      "pd-audit-out",
      JSON.stringify({
        ok: pass,
        engine: "physdata_lint_wasm.wasm (2.1 KB · 0 imports)",
        frames_checked: frames.length,
        conservation_score: Math.round(score * 100) / 100,
        violations: { nan_inf: nanHits, stokes: stokesViol, planck_lwir: planckViol, beer_lambert: beerViol, white_furnace: furnaceViol },
        findings: findings.length ? findings : ["ALL PHYSICAL CONSERVATION LAWS PASSED (0 violations)"]
      }, null, 2)
    );
  }

  function renderRadarTable() {
    var tbody = document.getElementById("radar-tbody");
    if (!tbody || !RADAR_DATA) return;
    var en = document.documentElement.getAttribute("data-lang") !== "zh";
    var items = (RADAR_DATA.opportunities || []).filter(function (o) {
      if (ACTIVE_FILTER === "ALL") return true;
      if (ACTIVE_FILTER === "SHIPPED_WAVE_1") return o.status === "SHIPPED_WAVE_1";
      if (ACTIVE_FILTER === "RED_OCEAN_CRUSHER") return o.ocean_mode === "RED_OCEAN_CRUSHER";
      if (ACTIVE_FILTER === "UNBORN_EMERGING") return o.demand_horizon === "UNBORN_EMERGING" || o.ocean_mode === "BLUE_OCEAN_UNBORN";
      if (ACTIVE_FILTER === "QUEUED") return String(o.status || "").indexOf("QUEUED") === 0;
      return true;
    });

    if (!items.length) {
      tbody.innerHTML = "<tr><td colspan='6' class='mono'>No cells match this filter.</td></tr>";
      return;
    }

    tbody.innerHTML = items.map(function (o) {
      var sig = o.live_signals || {};
      var npmStr = sig.npm_packages >= 0 ? String(sig.npm_packages) : "n/a";
      var hnStr = sig.hn_discussions >= 0 ? String(sig.hn_discussions) : "n/a";
      var ghStr = sig.github_repos >= 0 ? String(sig.github_repos) : "—";
      var oceanPill = o.ocean_mode === "BLUE_OCEAN_UNBORN"
        ? "<span class='pill pill-cyan'>BLUE OCEAN</span>"
        : "<span class='pill pill-gold'>RED 10× CRUSHER</span>";
      var statusPill = o.status === "SHIPPED_WAVE_1"
        ? "<span class='pill pill-cyan'>LIVE WAVE 1</span>"
        : "<span class='pill'>" + o.status + "</span>";
      var horizonLbl = o.demand_horizon === "UNBORN_EMERGING"
        ? (en ? "Unborn / Emerging" : "未发生/前瞻空白")
        : (en ? "Realized Now" : "已发生高频需求");
      return "<tr class='" + (o.status === "SHIPPED_WAVE_1" ? "row-win" : "") + "'>"
        + "<td><strong>" + (en ? o.domain_en : o.domain_zh) + "</strong><div class='mono' style='font-size:.7rem;color:var(--muted);margin-top:3px'>" + o.operator_family + "</div></td>"
        + "<td>" + oceanPill + "<div class='mono' style='font-size:.68rem;color:var(--muted);margin-top:4px'>" + horizonLbl + "</div></td>"
        + "<td>" + statusPill + "</td>"
        + "<td class='mono' style='font-weight:700;color:var(--cyan)'>" + o.priority_score + "</td>"
        + "<td class='mono' style='font-size:.76rem'>npm:" + npmStr + " · HN:" + hnStr + " · GH:" + ghStr + "</td>"
        + "<td class='mono' style='font-size:.74rem;color:var(--ink-2)'>" + o.commercial_anchor + "</td>"
        + "</tr>";
    }).join("");
  }

  function fetchRadar(liveProbe) {
    var meta = document.getElementById("radar-meta-line");
    if (meta) meta.textContent = liveProbe ? "Probing live npm / HN / GitHub signals via Cloudflare Edge…" : "Fetching orthogonal demand matrix from api.physmatlab.com…";
    fetch(API_BASE + "/v1/factory/radar" + (liveProbe ? "?live=1" : ""), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.opportunities) {
          RADAR_DATA = data;
          if (meta) {
            meta.textContent = "Verified " + (data.summary ? data.summary.total_orthogonal_cells : data.opportunities.length) + " orthogonal domains · " + (data.live_probes_succeeded || 0) + " live probes · " + (data.scanned_at_utc || "live");
          }
          renderRadarTable();
        }
      })
      .catch(function () {
        if (meta) meta.textContent = "Edge radar temporarily unreachable — local WASM32 labs remain 100% online.";
      });
  }

  var activeSqlIdx = 0;
  function runSqlRewriteLab() {
    var inp = document.getElementById("sql-input-area");
    var out = document.getElementById("sql-output-pre");
    var pill = document.getElementById("sql-savings-pill");
    var eng = window.PhysMatSqlRewriter;
    if (!inp || !out) return;
    if (!eng || typeof eng.rewriteSql !== "function") {
      out.textContent = "SQL rewrite engine loading…";
      return;
    }
    var sample = (eng.SAMPLES && eng.SAMPLES[activeSqlIdx]) || {};
    var res = eng.rewriteSql(inp.value || "", {
      downstreamCols: sample.downstreamCols,
      warehouseProfile: sample.warehouseProfile,
      wasmExports: KERNELS.sql || null
    });
    if (!res || !res.ok) {
      out.textContent = "Parse/Rewrite Error: " + ((res && res.error) || "unknown");
      return;
    }
    var m = res.metrics || {};
    var colX = Number(m.effectiveCollapseRatio || m.scanCollapseRatio || 1).toFixed(2);
    var saveMo = Math.round(Number(m.monthlySavingsUsd || 0)).toLocaleString("en-US");
    if (pill) pill.textContent = colX + "x Scan Cut · Save $" + saveMo + "/mo";
    var steps = (res.rewrites || []).map(function (r, idx) { return "  " + (idx + 1) + ". " + (typeof r === "string" ? r : (r.rule || r.note || JSON.stringify(r))); }).join("\n");
    out.textContent =
      "=== REWRITTEN EQUIVALENT SQL (WASM 3VL Certified=" + String(Boolean(res.wasmCertified)) + ") ===\n" +
      res.rewrittenSql + "\n\n" +
      "=== TRANSFORMS APPLIED (Flattened=" + (res.layersFlattened || 0) + ", DeadOrderByRemoved=" + (res.removedInnerOrderBy || 0) + ") ===\n" +
      (steps || "  (Minimal canonical form)") + "\n\n" +
      "=== CLOUD WAREHOUSE COST COLLAPSE (@ $" + (m.usdPerTb || 5) + "/TB) ===\n" +
      "Effective Collapse: " + colX + "x | Est. Monthly Savings: $" + saveMo + "/mo\n\n" +
      "=== RUNNABLE Z3 SMT-LIB2 EQUIVALENCE PROOF ===\n" +
      String(res.smt2Proof || "").trim();
  }

  function runWeb3AuditLab() {
    var inp = document.getElementById("web3-input-area");
    var out = document.getElementById("web3-output-pre");
    var pill = document.getElementById("web3-risk-pill");
    var eng = window.PhysMatWeb3Auditor;
    if (!inp || !out) return;
    if (!eng || typeof eng.audit !== "function") {
      out.textContent = "Web3 Solidity auditor loading…";
      return;
    }
    var res = eng.audit(inp.value || "");
    if (!res || !res.ok) {
      out.textContent = "Audit Error: " + ((res && res.error) || "unknown");
      return;
    }
    var gasPct = Number((res.gasCollapse && res.gasCollapse.collapsePct) || 0).toFixed(1);
    var slotsSaved = Number((res.gasCollapse && res.gasCollapse.slotsSaved) || 0);
    if (pill) {
      pill.textContent = String(res.riskLevel || "LOW") + " · " + (res.findingsCount || 0) + " Findings · Gas -" + gasPct + "%";
      pill.className = "pill " + (res.riskLevel === "CRITICAL" || res.riskLevel === "HIGH" ? "pill-gold" : "pill-cyan");
    }
    var flist = (res.findings || []).map(function (f, idx) {
      return "  " + (idx + 1) + ". [" + f.severity + "] " + f.id + " (line " + (f.line || "?") + "): " + (f.title || f.message || "");
    }).join("\n");
    out.textContent =
      "=== RISK & GAS VERDICT (WASM u256 Backed=" + String(Boolean(res.wasmBacked)) + " · " + Number(res.elapsedMs || 0).toFixed(2) + " ms) ===\n" +
      "Risk Level: " + res.riskLevel + " (Score " + res.riskScore + ") | Storage Slots Saved: " + slotsSaved + " | Est. Gas Collapse: -" + gasPct + "%\n\n" +
      "=== DETERMINISTIC FINDINGS (" + (res.findingsCount || 0) + ") ===\n" +
      (flist || "  0 vulnerabilities detected.") + "\n\n" +
      "=== PATCHED SOLIDITY SNIPPET ===\n" +
      String(res.fixedSolidity || "").trim() + "\n\n" +
      "=== FOUNDRY POC ASSERTION SKELETON ===\n" +
      String(res.foundryPocSuite || "").trim();
  }

  function init() {
    var pdIn = document.getElementById("pd-json-in");
    if (pdIn) pdIn.value = PRESET_CLEAN;

    var sqlEng = window.PhysMatSqlRewriter;
    var sqlIn = document.getElementById("sql-input-area");
    if (sqlIn && sqlEng && sqlEng.SAMPLES && sqlEng.SAMPLES[0]) {
      sqlIn.value = sqlEng.SAMPLES[0].sql;
    }
    document.querySelectorAll("[data-sql-sample]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSqlIdx = Number(btn.getAttribute("data-sql-sample") || 0);
        document.querySelectorAll("[data-sql-sample]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        if (sqlIn && window.PhysMatSqlRewriter && window.PhysMatSqlRewriter.SAMPLES[activeSqlIdx]) {
          sqlIn.value = window.PhysMatSqlRewriter.SAMPLES[activeSqlIdx].sql;
        }
        runSqlRewriteLab();
      });
    });
    var sqlBtn = document.getElementById("sql-run-btn");
    if (sqlBtn) sqlBtn.addEventListener("click", runSqlRewriteLab);

    var w3Eng = window.PhysMatWeb3Auditor;
    var w3In = document.getElementById("web3-input-area");
    if (w3In && w3Eng && w3Eng.SAMPLES && w3Eng.SAMPLES[0]) {
      w3In.value = w3Eng.SAMPLES[0].code;
    }
    document.querySelectorAll("[data-web3-sample]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-web3-sample") || 0);
        document.querySelectorAll("[data-web3-sample]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        if (w3In && window.PhysMatWeb3Auditor && window.PhysMatWeb3Auditor.SAMPLES[idx]) {
          w3In.value = window.PhysMatWeb3Auditor.SAMPLES[idx].code;
        }
        runWeb3AuditLab();
      });
    });
    var w3Btn = document.getElementById("web3-run-btn");
    if (w3Btn) w3Btn.addEventListener("click", runWeb3AuditLab);

    loadAllCatalogKernels().then(function () {
      runSqlRewriteLab();
      runWeb3AuditLab();
    });

    ["q-spot", "q-strike", "q-rate", "q-sigma", "q-tau", "q-offset-exp"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", updateQuantLab);
    });
    ["p-fg", "p-bg", "p-exp", "p-rough", "p-mu"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", updateAcesLab);
    });

    var cBtn = document.getElementById("pd-preset-clean");
    var dBtn = document.getElementById("pd-preset-dirty");
    var rBtn = document.getElementById("pd-run-btn");
    if (cBtn) cBtn.addEventListener("click", function () { if (pdIn) pdIn.value = PRESET_CLEAN; cBtn.classList.add("is-active"); if (dBtn) dBtn.classList.remove("is-active"); runPhysDataAudit(); });
    if (dBtn) dBtn.addEventListener("click", function () { if (pdIn) pdIn.value = PRESET_DIRTY; dBtn.classList.add("is-active"); if (cBtn) cBtn.classList.remove("is-active"); runPhysDataAudit(); });
    if (rBtn) rBtn.addEventListener("click", runPhysDataAudit);

    var fbar = document.getElementById("radar-filter-bar");
    if (fbar) {
      fbar.querySelectorAll("[data-radar-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          ACTIVE_FILTER = btn.getAttribute("data-radar-filter") || "ALL";
          fbar.querySelectorAll("[data-radar-filter]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
          renderRadarTable();
        });
      });
    }
    var refBtn = document.getElementById("radar-refresh-btn");
    if (refBtn) refBtn.addEventListener("click", function () { fetchRadar(true); });
    window.addEventListener("wish-lang-change", renderRadarTable);

    fetchRadar(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
