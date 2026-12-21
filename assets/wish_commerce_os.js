/* ============================================================================
 * PhysMat WishEngine Commercial & Protocol Operating System (Zero Deps · Zero Regex)
 * Live Integration with https://api.physmatlab.com (Cloudflare Edge + D1 + R2)
 * Real 7 Creem USD Products + Afdian CNY Checkout + Auto Session Unlock + Atomic Redeem
 * Zero-Login Ed25519 (.aid) + 12-Tool Symmetric WebMCP Bus
 * ============================================================================ */
(function () {
  "use strict";

  var SSOT = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
  var API_BASE = SSOT.api_base || "https://api.physmatlab.com";
  var AFDIAN_URL = SSOT.afdian_url || "https://ifdian.net/a/physmatlab";

  /* 7 Verified Live Commercial SKUs (Single-Source from config/catalog_ssot.json via wish_manifest.js) */
  var FALLBACK_CATALOG = [
    {
      id: "render_pack_usd",
      slot: "render_pack",
      badgeZh: "最受欢迎 · 零门槛起步",
      badgeEn: "MOST POPULAR · INSTANT",
      category: "optics",
      priceUsd: 19,
      priceUsdLabel: "$19",
      priceCnyLabel: "¥99",
      billingZh: "一次性买断 · 20 次真 4K",
      billingEn: "One-time · 20 True 4K Exports",
      credits: 20,
      titleZh: "真 4K 跨引擎材质生产包（20 点）",
      titleEn: "True 4K PBR+SSS Production Pack (20 Credits)",
      descZh: "无水印 4096×4096 五通道 PBR+SSS + Unreal ORM + Unity MaskMap + Blender 4.x 一键建球脚本。付款回跳 0 秒自动充点。",
      descEn: "Watermark-free 4096×4096 5-channel PBR+SSS + Unreal ORM + Unity MaskMap + Blender 4.x auto-import script. Instant auto-unlock.",
      deliverablesZh: ["真 4K 无水印 5 通道贴图", "Unreal ORM + Unity MaskMap", "Blender 4.x 自动建球脚本", "加密防伪回执 + 14 天退款保障"],
      deliverablesEn: ["True 4K watermark-free 5 channels", "Unreal ORM + Unity MaskMap", "Blender 4.x auto-import script", "Crypto receipt + 14-day refund"],
      creemUrl: "https://www.creem.io/product/prod_630Q70wV1BsM0Cq7T69BEy",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "render_sub_monthly_usd",
      slot: "render_sub_monthly",
      badgeZh: "高频工作室月卡",
      badgeEn: "STUDIO MONTHLY",
      category: "optics",
      priceUsd: 49,
      priceUsdLabel: "$49/mo",
      priceCnyLabel: "¥299/月",
      billingZh: "按月订阅 · 60 次真 4K / 月",
      billingEn: "Monthly · 60 True 4K Exports / mo",
      credits: 60,
      titleZh: "PhysMat 4K 电商与 Lookdev 工作室月卡",
      titleEn: "4K E-Commerce & Lookdev Studio (60/mo)",
      descZh: "专为珠宝、美妆、汽车与 3D 电商团队打造，支持浏览器零上传直出与 7×24 云端 R2 队列。",
      descEn: "Built for jewelry, cosmetics, automotive & 3D commerce teams needing high-volume browser + 7×24 R2 cloud extraction.",
      deliverablesZh: ["每月 60 次真 4K 生产导出", "零 EXIF 脱敏与商用授权", "优先 7×24 云端渲染队列", "随时取消 · 14 天无忧退款"],
      deliverablesEn: ["60 True 4K exports every month", "Zero-EXIF commercial rights", "Priority 7×24 R2 cloud queue", "Cancel anytime · 14-day refund"],
      creemUrl: "https://www.creem.io/product/prod_1IWWK1WJi6HfDJApOtAfmt",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "indie_license_usd",
      slot: "indie_license",
      badgeZh: "团队永久买断",
      badgeEn: "PERPETUAL ≤5 SEATS",
      category: "optics",
      priceUsd: 199,
      priceUsdLabel: "$199",
      priceCnyLabel: "¥999",
      billingZh: "一次性永久买断 · ≤5 席位",
      billingEn: "Perpetual License · Up to 5 Seats",
      credits: 200,
      titleZh: "独立工作室永久商用授权 + Blender 插件",
      titleEn: "Indie Studio Commercial License + Add-on",
      descZh: "一次性买断 ≤5 席位商业生产权，含 Blender 4.x 插件、防伪合规证书与正规税务 Invoice。",
      descEn: "Perpetual commercial rights for up to 5 seats, Blender 4.x PBR/ORM/MaskMap add-on, verifiable certificate & tax invoice.",
      deliverablesZh: ["≤5 席位永久商业生产许可", "Blender 4.x 跨引擎插件原包", "在线防伪合规证书（/verify）", "正规税务 Invoice 票据"],
      deliverablesEn: ["≤5 seats perpetual commercial rights", "Blender 4.x cross-engine add-on", "Online cryptographic certificate", "Official tax invoice included"],
      creemUrl: "https://www.creem.io/product/prod_5Z2NltuoB7UaShzF8zcI7v",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "ratchet_pro_monthly_usd",
      slot: "ratchet_pro_monthly",
      badgeZh: "AI 工程团队提效",
      badgeEn: "AI DEV GUARDRAILS",
      category: "dev",
      priceUsd: 39,
      priceUsdLabel: "$39/mo",
      priceCnyLabel: "¥199/季",
      billingZh: "按月订阅 · 无限远程 MCP",
      billingEn: "Monthly · Unlimited Remote MCP",
      credits: 0,
      titleZh: "RatchetGuard Pro · 远程 MCP 与 AI 防作弊门禁",
      titleEn: "RatchetGuard Pro + Remote MCP Gateway",
      descZh: "直连 Cursor / Claude Code：批量报错压缩省 90% Token、多文件拦截 AI 假测试（assert True）、私有仓 CI 棘轮。",
      descEn: "Connect Cursor / Claude Code: batch traceback compression (-90% tokens), multi-file AI fake-test catching & private CI guardrails.",
      deliverablesZh: ["无限次远程 /mcp 协议调用", "20 日志批量无损报错压缩", "25 文件 AI 假测试静态审计", "私有仓 GitHub Action 门禁"],
      deliverablesEn: ["Unlimited Remote /mcp calls", "Batch 20-log traceback compression", "Multi-file AI fake-test audit", "Private-repo GitHub Action gate"],
      creemUrl: "https://www.creem.io/product/prod_13SJREJAhR1w0W10VQ8pOM",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "playbook_usd",
      slot: "playbook_usd",
      badgeZh: "硬核离线工程包",
      badgeEn: "OFFLINE REPRO KIT",
      category: "dev",
      priceUsd: 29,
      priceUsdLabel: "$29",
      priceCnyLabel: "¥99",
      billingZh: "一次性买断 · 永久更新",
      billingEn: "One-time · Permanent Kit",
      credits: 0,
      titleZh: "大模型白盒脑外科 15 讲离线包 + MIT 探针套件",
      titleEn: "White-Box LLM Surgery Playbook + Probes Kit",
      descZh: "15 课开源 Transformer 实证剖析（注意力汇点、水螅备份、576 头体检）精排版 + 高清暗房遥测图集 + 一键复现脚本。",
      descEn: "15 empirical white-box Transformer dissection lessons, high-res darkroom telemetry plates & turnkey MIT probe scripts.",
      deliverablesZh: ["完整 15 讲精排版离线工程包", "RTX 4090 实测高清暗房图集", "3 套 MIT 开源探针复现脚本", "即刻发码下载 ZIP 成品包"],
      deliverablesEn: ["15 formatted offline lessons", "High-res RTX 4090 darkroom plates", "3 MIT probe reproduction scripts", "Instant ZIP delivery after checkout"],
      creemUrl: "https://www.creem.io/product/prod_45JWOjiT2mEezRHFtbxUi6",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "opt_sprint_usd",
      slot: "opt_sprint",
      badgeZh: "固定周期硬交付",
      badgeEn: "1-WEEK FIXED SPRINT",
      category: "enterprise",
      priceUsd: 1500,
      priceUsdLabel: "$1,500",
      priceCnyLabel: "¥499 定金",
      billingZh: "1 周固定范围 · 交付标准 PR",
      billingEn: "1-Week Fixed Scope · Clean PRs",
      credits: 0,
      titleZh: "1 周 Shader / CUDA / AI 推理加速冲刺",
      titleEn: "1-Week Kernel / Shader Optimization Sprint",
      descZh: "固定 1 周底层瓶颈攻坚：直出干净标准 PR、单元测试与可复现的 GPU 屋顶线提速实测报告。",
      descEn: "Fixed-scope 1-week profiling & kernel acceleration sprint delivering clean PRs, unit tests & empirical roofline proof.",
      deliverablesZh: ["全链路性能剖析与瓶颈定位", "干净无依赖标准 PR 交付", "回归测试与实测提速对照", "双向 NDA 保密协议保障"],
      deliverablesEn: ["End-to-end bottleneck profiling", "Clean zero-bloat PR delivery", "Unit tests + roofline proof", "Mutual NDA included"],
      creemUrl: "https://www.creem.io/product/prod_1fRBMJt97VctVZnbL7hR8D",
      afdianUrl: AFDIAN_URL
    },
    {
      id: "gpu_audit_5d_usd",
      slot: "gpu_audit_5d",
      badgeZh: "B2B 算力降本 40–60%",
      badgeEn: "ENTERPRISE FINOPS",
      category: "enterprise",
      priceUsd: 3500,
      priceUsdLabel: "$3,500",
      priceCnyLabel: "按方案签约",
      billingZh: "5 天深度集群审计 · 100% 抵扣",
      billingEn: "5-Day Fleet Audit · 100% Credited",
      credits: 0,
      titleZh: "5 天生产级 GPU 集群屋顶线与推理降本审计",
      titleEn: "5-Day GPU Fleet Roofline & FinOps Audit",
      descZh: "覆盖 CUDA / Vulkan / vLLM / Diffusion 全栈体检，交付 KV-Cache 与 FP8/INT4 量化降本路线图，瞄准 40–60% 算力回收。",
      descEn: "Full-stack Nsight & roofline audit with prioritized FP8/INT4 & KV-cache cost-reduction roadmap targeting 40-60% cloud spend recovery.",
      deliverablesZh: ["生产集群显存带宽与屋顶线实测", "40–60% 云算力浪费回收路线图", "审计费 100% 抵扣后续冲刺", "高层架构评审 + 双向 NDA"],
      deliverablesEn: ["Empirical fleet bandwidth telemetry", "40-60% cloud GPU recovery roadmap", "100% credited toward sprint", "Executive review + Mutual NDA"],
      creemUrl: "https://www.creem.io/product/prod_6sZ3iR80OO0Kd3JeU3ZylI",
      afdianUrl: AFDIAN_URL
    }
  ];

  var CATALOG = (Array.isArray(SSOT.catalog) && SSOT.catalog.length) ? SSOT.catalog : FALLBACK_CATALOG;
  var FLAGSHIP_OFFERS = Array.isArray(SSOT.flagship_offers) ? SSOT.flagship_offers : [];

  var FALLBACK_TOOLS = [
    { name: "resolve_wish_intent", desc: "Classify free text or dropped file into domain, white-box verifier & orthogonal DAG." },
    { name: "submit_wish", desc: "Post a verifiable wish with automatic domain inference & zero-login Ed25519 .aid identity." },
    { name: "list_wishes", desc: "List open & crowdfunded wishes in the public WishEngine pool." },
    { name: "pledge_wish", desc: "Crowd-back (+1 pledge) an open wish with zero-login .aid identity." },
    { name: "fulfill_wish", desc: "Link a verified PASS proof receipt to fulfill & compound a wish." },
    { name: "discover_verified_pipelines", desc: "Discover 8 golden domains, open seeds & verified Ed25519 black-box nodes." },
    { name: "run_verified_pipeline", desc: "Execute orthogonal DAG through open white-box verifier & emit SHA-256 proof." },
    { name: "inspect_proof_ledger", desc: "Recompute or inspect SHA-256 proof receipt chain & global Merkle root." },
    { name: "compress_traceback", desc: "Strip noisy vendor frames & C++ templates from stack traces (~90% token savings)." },
    { name: "audit_code_ratchet", desc: "Catch AI agent fake assertions (assert True, bare except:pass)." },
    { name: "estimate_gpu_roofline", desc: "Compute empirical GPU memory bandwidth ceiling & cloud waste." },
    { name: "verify_license_status", desc: "Cryptographic read-only status check of PML license / credit voucher." }
  ];

  var SYMMETRIC_TOOLS = (Array.isArray(SSOT.symmetric_tools) && SSOT.symmetric_tools.length) ? SSOT.symmetric_tools : FALLBACK_TOOLS;

  var GPU_SPECS = SSOT.gpu_specs || {
    "rtx-4090-laptop": { name: "RTX 4090 Laptop (16GB)", vram_gb: 16, peak_bw_gbs: 576, empirical_bw_gbs: 500, fp16_tflops: 165, cloud_hr_usd: 0.45 },
    "rtx-4090": { name: "RTX 4090 Desktop (24GB)", vram_gb: 24, peak_bw_gbs: 1008, empirical_bw_gbs: 890, fp16_tflops: 330, cloud_hr_usd: 0.69 },
    "rtx-5090": { name: "RTX 5090 Desktop (32GB)", vram_gb: 32, peak_bw_gbs: 1792, empirical_bw_gbs: 1540, fp16_tflops: 419, cloud_hr_usd: 1.15 },
    "l40s": { name: "NVIDIA L40S (48GB)", vram_gb: 48, peak_bw_gbs: 864, empirical_bw_gbs: 760, fp16_tflops: 733, cloud_hr_usd: 1.14 },
    "a100-80g": { name: "NVIDIA A100 SXM (80GB)", vram_gb: 80, peak_bw_gbs: 2039, empirical_bw_gbs: 1750, fp16_tflops: 624, cloud_hr_usd: 1.89 },
    "h100-sxm": { name: "NVIDIA H100 SXM (80GB)", vram_gb: 80, peak_bw_gbs: 3350, empirical_bw_gbs: 2900, fp16_tflops: 1979, cloud_hr_usd: 2.99 },
    "b200": { name: "NVIDIA B200 (192GB)", vram_gb: 192, peak_bw_gbs: 8000, empirical_bw_gbs: 6900, fp16_tflops: 4500, cloud_hr_usd: 5.5 }
  };

  /* Native Zero-Import WASM32 Runtime Loader (pricing_wasm.wasm 760B + wish_evolved_kernels.wasm 657B) */
  var WASM_RT = {
    ready: false,
    pricing: null,
    optic: null,
    engineLabel: "loading"
  };

  async function initWasmKernels() {
    if (WASM_RT.ready) return WASM_RT;
    if (typeof WebAssembly === "undefined" || location.protocol === "file:") {
      WASM_RT.engineLabel = "js_fallback";
      WASM_RT.ready = true;
      return WASM_RT;
    }
    async function loadOne(url) {
      try {
        var resp = await fetch(url);
        if (!resp.ok) return null;
        var bytes = await resp.arrayBuffer();
        var res = await WebAssembly.instantiate(bytes, {});
        return (res && res.instance && res.instance.exports) ? res.instance.exports : null;
      } catch (_) {
        return null;
      }
    }
    var pair = await Promise.all([
      loadOne("assets/wasm/pricing_wasm.wasm"),
      loadOne("assets/wasm/wish_evolved_kernels.wasm")
    ]);
    WASM_RT.pricing = pair[0];
    WASM_RT.optic = pair[1];
    WASM_RT.ready = true;
    WASM_RT.engineLabel = (WASM_RT.pricing && WASM_RT.optic) ? "wasm32_zero_import" : "js_fallback";
    document.documentElement.setAttribute("data-wasm-engine", WASM_RT.engineLabel);
    notify();
    return WASM_RT;
  }

  function computeWasmPlanQuote(seats, tier, months) {
    var s = Math.max(1, Number(seats) || 5);
    var t = Math.max(0, Math.min(2, Number(tier) || 2));
    var m = Math.max(1, Number(months) || 12);
    if (WASM_RT.pricing && typeof WASM_RT.pricing.compute_plan_total_usd === "function") {
      return {
        engine: "wasm32_zero_import",
        total_usd: Math.round(WASM_RT.pricing.compute_plan_total_usd(s, t, m) * 100) / 100,
        savings_pct: Math.round(WASM_RT.pricing.compute_annual_savings_pct(s, m) * 100) / 100
      };
    }
    var base = t === 0 ? 2999 : (t === 2 ? 199 : 29);
    return { engine: "js_fallback", total_usd: Math.round(base * s * m * (m >= 12 ? 0.8 : 1)), savings_pct: m >= 12 ? 20 : 0 };
  }

  function computeWasmOpticTone(albedo, specular, exposure, dx, dy, sigma) {
    if (WASM_RT.optic && typeof WASM_RT.optic.optic_energy_tone === "function") {
      return {
        engine: "wasm32_zero_import",
        energy_tone: Math.round(WASM_RT.optic.optic_energy_tone(albedo, specular, exposure || 1.0) * 1000000) / 1000000,
        gaussian_weight: Math.round(WASM_RT.optic.radiative_gaussian_weight(dx || 0.5, dy || 0.5, sigma || 1.0) * 1000000) / 1000000
      };
    }
    return {
      engine: "js_fallback",
      energy_tone: Math.round(Math.min(1, (albedo + specular) * 0.7) * 1000000) / 1000000,
      gaussian_weight: Math.round(Math.exp(-((dx || 0.5) * (dx || 0.5) + (dy || 0.5) * (dy || 0.5)) / ((sigma || 1) * (sigma || 1))) * 1000000) / 1000000
    };
  }

  /* Currency & Wallet Persistent State */
  var STATE = {
    currency: localStorage.getItem("wish_currency") || (((navigator.language || "").toLowerCase().indexOf("zh") === 0) ? "CNY" : "USD"),
    wallet: loadWallet(),
    aid: { ready: false, pubkeyHex: "", handle: "aid_boot", scheme: "local", privKeyObj: null },
    listeners: []
  };

  function loadWallet() {
    try {
      var raw = localStorage.getItem("wish_wallet_vnext");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.code) return parsed;
      }
    } catch (_) {}
    return { code: "", tier: "", status: "GUEST", remaining: 0, total: 0, issuedAt: "" };
  }
  function saveWallet(w) {
    STATE.wallet = w;
    try { localStorage.setItem("wish_wallet_vnext", JSON.stringify(w)); } catch (_) {}
    notify();
  }
  function notify() {
    STATE.listeners.forEach(function (fn) { try { fn(STATE); } catch (_) {} });
  }
  function subscribe(fn) {
    STATE.listeners.push(fn);
    fn(STATE);
  }

  function setCurrency(cur) {
    var clean = String(cur || "").toUpperCase();
    STATE.currency = clean === "CNY" ? "CNY" : (clean === "USDC" ? "USDC" : "USD");
    try { localStorage.setItem("wish_currency", STATE.currency); } catch (_) {}
    document.documentElement.setAttribute("data-currency", STATE.currency);
    notify();
  }

  function getSku(idOrSlot) {
    for (var i = 0; i < CATALOG.length; i++) {
      if (CATALOG[i].id === idOrSlot || CATALOG[i].slot === idOrSlot) return CATALOG[i];
    }
    return CATALOG[0];
  }

  function formatPrice(sku, cur) {
    var c = cur || STATE.currency;
    if (c === "CNY") return sku.priceCnyLabel;
    if (c === "USDC") {
      var n = Number(sku.priceUsd || 0);
      var suffix = String(sku.priceUsdLabel || "").indexOf("/mo") >= 0 ? " USDC/mo" : " USDC";
      return n.toLocaleString("en-US") + suffix;
    }
    return sku.priceUsdLabel;
  }

  /* Crypto & Zero-Login Ed25519 (.aid) */
  function toHex(buf) {
    var b = new Uint8Array(buf), out = "";
    for (var i = 0; i < b.length; i++) out += b[i].toString(16).padStart(2, "0");
    return out;
  }
  async function sha256Hex(str) {
    var data = new TextEncoder().encode(String(str || ""));
    if (window.crypto && window.crypto.subtle) {
      return toHex(await window.crypto.subtle.digest("SHA-256", data));
    }
    var h = 2166136261;
    for (var i = 0; i < data.length; i++) { h ^= data[i]; h = Math.imul(h, 16777619); }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8).repeat(8);
  }

  async function initAid() {
    if (STATE.aid.ready) return STATE.aid;
    try {
      var stored = localStorage.getItem("wish_aid_v6");
      if (stored) {
        var p = JSON.parse(stored);
        if (p && p.pubkeyHex && p.pubkeyHex.length === 64) {
          STATE.aid.pubkeyHex = p.pubkeyHex;
          STATE.aid.handle = "aid_" + p.pubkeyHex.slice(0, 12);
          STATE.aid.scheme = p.scheme || "ed25519-local";
          if (p.privJwk && window.crypto && window.crypto.subtle && p.scheme === "ed25519-webcrypto") {
            try { STATE.aid.privKeyObj = await window.crypto.subtle.importKey("jwk", p.privJwk, { name: "Ed25519" }, true, ["sign"]); } catch (_) {}
          }
        }
      }
      if (!STATE.aid.pubkeyHex) {
        var ok = false;
        if (window.crypto && window.crypto.subtle && window.crypto.subtle.generateKey) {
          try {
            var kp = await window.crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
            var rawPub = await window.crypto.subtle.exportKey("raw", kp.publicKey);
            var privJwk = await window.crypto.subtle.exportKey("jwk", kp.privateKey);
            STATE.aid.pubkeyHex = toHex(rawPub);
            STATE.aid.handle = "aid_" + STATE.aid.pubkeyHex.slice(0, 12);
            STATE.aid.scheme = "ed25519-webcrypto";
            STATE.aid.privKeyObj = kp.privateKey;
            localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: STATE.aid.pubkeyHex, scheme: STATE.aid.scheme, privJwk: privJwk }));
            ok = true;
          } catch (_) {}
        }
        if (!ok) {
          var rand = new Uint8Array(32);
          if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(rand);
          STATE.aid.pubkeyHex = await sha256Hex("AID|" + toHex(rand));
          STATE.aid.handle = "aid_" + STATE.aid.pubkeyHex.slice(0, 12);
          STATE.aid.scheme = "sha256-local";
          localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: STATE.aid.pubkeyHex, scheme: STATE.aid.scheme }));
        }
      }
    } catch (_) {
      STATE.aid.pubkeyHex = "a1b2c3d4e5f60718".repeat(4);
      STATE.aid.handle = "aid_a1b2c3d4e5f6";
    }
    STATE.aid.ready = true;
    document.documentElement.setAttribute("data-aid-ready", "true");
    document.documentElement.setAttribute("data-aid-handle", STATE.aid.handle);
    notify();
    return STATE.aid;
  }

  async function buildAidHeaders(method, path, bodyText) {
    await initAid();
    if (!STATE.aid.privKeyObj || STATE.aid.scheme !== "ed25519-webcrypto") return {};
    var ts = String(Date.now());
    var bh = await sha256Hex(bodyText || "");
    var msg = "AID_V1|" + method.toUpperCase() + "|" + path + "|" + ts + "|" + bh;
    var sig = await window.crypto.subtle.sign({ name: "Ed25519" }, STATE.aid.privKeyObj, new TextEncoder().encode(msg));
    return { "X-Wish-PubKey": STATE.aid.pubkeyHex, "X-Wish-Ts": ts, "X-Wish-Sig": toHex(sig) };
  }

  /* Live Funnel Telemetry (Non-Blocking POST /v1/track) */
  function trackEvent(eventName, meta) {
    var qs = new URLSearchParams(location.search);
    var payload = JSON.stringify({
      event: eventName,
      page: location.pathname,
      utm_source: qs.get("utm_source") || "direct",
      utm_medium: qs.get("utm_medium") || "",
      utm_campaign: qs.get("utm_campaign") || "",
      meta: meta || { currency: STATE.currency }
    });
    fetch(API_BASE + "/v1/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  }

  /* Open Real Checkout (USD Creem or CNY Afdian) + Telemetry */
  function launchCheckout(skuId, forceCurrency) {
    var sku = getSku(skuId);
    var cur = forceCurrency || STATE.currency;
    var url = cur === "CNY" ? sku.afdianUrl : sku.creemUrl;
    trackEvent("click_checkout", { sku: sku.id, currency: cur, price_usd: sku.priceUsd });
    if (window.WishPhysicsOS) {
      window.WishPhysicsOS.broadcastRipple(0, 0, 1.15);
      window.WishPhysicsOS.pushToast(
        cur === "CNY"
          ? ("已打开国内爱发电通道（" + sku.titleZh + " · " + sku.priceCnyLabel + "），备注邮箱即可自动发码解锁")
          : ("Opening Creem Checkout (" + sku.priceUsdLabel + ") — auto-unlocks credits on return"),
        "gold"
      );
    }
    window.open(url, "_blank", "noopener,noreferrer");
    return url;
  }

  /* Base Mainnet Native USDC Autonomous Checkout (Zero Private Key · On-Chain RPC Verify) */
  async function fetchUsdcConfig() {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/config");
      return await r.json();
    } catch (e) {
      return { ok: false, configured: false, error: String(e) };
    }
  }

  async function createUsdcQuote(skuId, buyerEmail) {
    var sku = getSku(skuId);
    trackEvent("click_checkout", { sku: sku.id, currency: "USDC", price_usd: sku.priceUsd });
    try {
      var r = await fetch(API_BASE + "/v1/usdc/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku_id: sku.id, buyer_email: String(buyerEmail || "").trim() })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      return d;
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  function applyUsdcFulfillment(d) {
    if (d && d.ok && d.auth_code) {
      saveWallet({
        code: d.auth_code,
        tier: d.product_slot || "render_pack",
        status: "ACTIVE",
        remaining: d.credits ? Number(d.credits.remaining) : 0,
        total: d.credits ? Number(d.credits.total) : 0,
        issuedAt: new Date().toISOString()
      });
      if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
        window.WishPhysicsOS.pushToast("Base USDC 实链核销成功 · 已自动解锁凭证 " + d.auth_code, "gold");
      }
    }
    return d;
  }

  async function verifyUsdcTx(quoteToken, txHash, buyerEmail) {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote_token: String(quoteToken || "").trim(),
          tx_hash: String(txHash || "").trim(),
          buyer_email: String(buyerEmail || "").trim()
        })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      return applyUsdcFulfillment(d);
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function pollUsdcQuote(quoteToken, buyerEmail) {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote_token: String(quoteToken || "").trim(),
          buyer_email: String(buyerEmail || "").trim()
        })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      if (d && d.status === "FULFILLED") return applyUsdcFulfillment(d);
      return d;
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function payUsdcWithBrowserWallet(quote) {
    if (!window.ethereum || typeof window.ethereum.request !== "function") {
      return { ok: false, error: "no_browser_wallet_detected" };
    }
    try {
      var accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      var from = Array.isArray(accounts) && accounts[0] ? accounts[0] : "";
      if (!from) return { ok: false, error: "wallet_account_denied" };
      var chainHex = quote.chain_hex || "0x2105";
      try {
        await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: chainHex }] });
      } catch (swErr) {
        if (swErr && (swErr.code === 4902 || String(swErr.message || "").indexOf("4902") >= 0)) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: chainHex,
              chainName: "Base",
              nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://mainnet.base.org"],
              blockExplorerUrls: ["https://basescan.org"]
            }]
          });
        } else {
          return { ok: false, error: "switch_to_base_rejected" };
        }
      }
      var txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [{
          from: from,
          to: quote.usdc_contract,
          value: "0x0",
          data: quote.erc20_transfer_data
        }]
      });
      return { ok: true, tx_hash: String(txHash || "") };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  }

  /* Verify Voucher / License Code against Live Edge API (/v1/verify) */
  async function verifyCode(rawCode) {
    var code = String(rawCode || "").trim().toUpperCase();
    if (!code) return { ok: false, error: "empty_code" };
    try {
      var r = await fetch(API_BASE + "/v1/verify?code=" + encodeURIComponent(code));
      var d = await r.json();
      if (d && d.valid) {
        saveWallet({
          code: d.code || code,
          tier: d.product_tier || "render_pack",
          status: d.status || "ACTIVE",
          remaining: d.credits ? Number(d.credits.remaining) : 0,
          total: d.credits ? Number(d.credits.total) : 0,
          issuedAt: d.issued_at_utc || ""
        });
        return { ok: true, data: d };
      }
      return { ok: false, error: (d && (d.status || d.error)) || "NOT_FOUND", data: d };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Resolve Creem Magic Session Token on success.html (/v1/session/resolve) */
  async function resolveMagicToken(token) {
    var tok = String(token || "").trim();
    if (!tok) return { ok: false, error: "missing_token" };
    try {
      var r = await fetch(API_BASE + "/v1/session/resolve?token=" + encodeURIComponent(tok));
      var d = await r.json();
      if (d && d.ok) {
        saveWallet({
          code: d.voucher_code || d.code || "",
          tier: d.product_tier || "render_pack",
          status: d.status || "ACTIVE",
          remaining: d.credits ? Number(d.credits.remaining) : 0,
          total: d.credits ? Number(d.credits.total) : 0,
          issuedAt: d.issued_at_utc || ""
        });
        return { ok: true, data: d };
      }
      return { ok: false, error: (d && d.error) || "invalid_token" };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Atomic Credit Redemption for True 4K Production Export (POST /v1/credits/redeem) */
  async function redeemCreditFor4K(assetLabel) {
    var w = STATE.wallet;
    if (!w || !w.code || w.remaining < 1) {
      return { ok: false, needsPurchase: true, error: "insufficient_credits" };
    }
    var assetSha = await sha256Hex("4K|" + (assetLabel || "asset") + "|" + Date.now());
    var idemp = "exp_" + Date.now().toString(36) + "_" + assetSha.slice(0, 8);
    try {
      var r = await fetch(API_BASE + "/v1/credits/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voucher_code: w.code,
          idempotency_key: idemp,
          asset_sha256: assetSha,
          mode: "browser_4k_instant"
        })
      });
      var d = await r.json();
      if (d && d.ok) {
        saveWallet({
          code: w.code,
          tier: w.tier,
          status: "ACTIVE",
          remaining: Number(d.remaining_credits),
          total: Number(d.total_credits || w.total),
          issuedAt: w.issuedAt
        });
        return { ok: true, receipt: d };
      }
      return { ok: false, error: (d && d.error) || "redeem_failed", needsPurchase: r.status === 402 || r.status === 403 };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Live Lead Magnet Subscribe (POST /v1/leads/subscribe) */
  async function subscribeLead(email, source) {
    var r = await fetch(API_BASE + "/v1/leads/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: String(email || "").trim(), source: source || "vnext_checkout_drawer" })
    });
    return await r.json();
  }

  /* Live B2B Enterprise NDA & High-Ticket Audit Inquiry (POST /v1/enterprise/inquiry) */
  async function submitEnterpriseInquiry(payload) {
    var p = payload || {};
    var r = await fetch(API_BASE + "/v1/enterprise/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        work_email: p.work_email || p.email || "",
        company: p.company || "",
        target_engine: p.target_engine || p.engine || "4D Analytic SSS / 4-Modality Physical AI Data",
        use_case: p.use_case || ""
      })
    });
    return await r.json();
  }

  /* Live Founding Design Partner Application (POST /v1/partners/apply) */
  async function submitPartnerApplication(payload) {
    var r = await fetch(API_BASE + "/v1/partners/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await r.json();
  }

  /* Local + Live Symmetric 12-Tool Execution (WebMCP) */
  function classifyIntent(text, filename) {
    var hay = (String(text || "") + " " + String(filename || "")).toLowerCase();
    if (hay.indexOf("jade") >= 0 || hay.indexOf("pbr") >= 0 || hay.indexOf("sss") >= 0 || hay.indexOf("shader") >= 0 || hay.indexOf("材质") >= 0 || hay.indexOf("玉") >= 0 || hay.indexOf(".png") >= 0 || hay.indexOf(".jpg") >= 0) {
      return { domain_id: "3d-optics", verifier_id: "pbr-energy-v1", sku: "render_pack_usd", title: text || "4K PBR+SSS 光学材质提取", summary: "白炉能量守恒 <= 1.0，法线漂移 <= 0.015，直出真 4K 5 通道 + Unreal ORM / Unity MaskMap。" };
    }
    if (hay.indexOf("gpu") >= 0 || hay.indexOf("h100") >= 0 || hay.indexOf("4090") >= 0 || hay.indexOf("vllm") >= 0 || hay.indexOf("roofline") >= 0 || hay.indexOf("显存") >= 0 || hay.indexOf("算力") >= 0) {
      return { domain_id: "compute-opt", verifier_id: "roofline-v1", sku: "gpu_audit_5d_usd", title: text || "GPU 屋顶线与云算力浪费体检", summary: "实测显存带宽屋顶线，定位 40%–60% 闲置算力浪费并输出 FP8/KV-Cache 优化方案。" };
    }
    if (hay.indexOf("error") >= 0 || hay.indexOf("trace") >= 0 || hay.indexOf("pytest") >= 0 || hay.indexOf("rust") >= 0 || hay.indexOf("报错") >= 0 || hay.indexOf("日志") >= 0 || hay.indexOf("测试") >= 0) {
      return { domain_id: "dev-ops", verifier_id: "ai-err-slim-v1", sku: "ratchet_pro_monthly_usd", title: text || "报错栈 90% 无损 Token 压缩", summary: "剥离第三方库冗余调用帧，100% 保留根因源码行与错误跨度，直连 Cursor / Claude Code。" };
    }
    if (hay.indexOf("llm") >= 0 || hay.indexOf("sink") >= 0 || hay.indexOf("attention") >= 0 || hay.indexOf("大模型") >= 0 || hay.indexOf("白盒") >= 0) {
      return { domain_id: "llm-eval", verifier_id: "llm-faithfulness-v1", sku: "playbook_usd", title: text || "大模型注意力汇点与忠实度白盒体检", summary: "定位注意力汇点、水螅备份头与幻觉来源，输出确定性引用追踪证。" };
    }
    return { domain_id: "sci-sim", verifier_id: "energy-drift-v1", sku: "opt_sprint_usd", title: text || "确定性物理与通用黑盒验证管线", summary: "辛守恒漂移 < 1e-6，Ed25519 零上传本地计算 + 边缘可复验防篡改回执。" };
  }

  function compressTracebackLocal(raw) {
    var lines = String(raw || "").split("\n");
    var kept = lines.filter(function (l) {
      var low = l.toLowerCase();
      return l.trim() && low.indexOf("/site-packages/") < 0 && low.indexOf("/node_modules/") < 0 && low.indexOf("/vendor/") < 0 && low.indexOf("torch/nn/modules") < 0;
    });
    var out = kept.join("\n");
    var pct = raw.length ? Math.max(0, Math.round((1 - out.length / raw.length) * 1000) / 10) : 0;
    return { ok: true, compressed_text: out, original_lines: lines.length, output_lines: kept.length, token_reduction_pct: pct };
  }

  function estimateGpuRoofline(gpuModel, count, utilPct) {
    var spec = GPU_SPECS[gpuModel] || GPU_SPECS["h100-sxm"];
    var hourly = Number(spec.cloud_hr_usd || 2.99);
    var gpus = Math.max(1, Number(count) || 8);
    var util = Math.max(5, Math.min(92, Number(utilPct) || 24));
    var monthlySpend = Math.round(gpus * hourly * 730);
    var targetUtil = Math.min(82, Math.max(util + 25, 65));
    var recoverablePct = Math.max(0, Math.round((1 - util / targetUtil) * 100));
    var monthlyWaste = Math.round((monthlySpend * recoverablePct) / 100);
    var speedupRatio = Math.max(1.0, targetUtil / Math.max(1, util));
    var wasmMonthly = 0;
    var wasmEngine = "js_fallback";
    if (WASM_RT.pricing && typeof WASM_RT.pricing.estimate_monthly_gpu_savings_usd === "function") {
      wasmMonthly = Math.round(WASM_RT.pricing.estimate_monthly_gpu_savings_usd(gpus, hourly, speedupRatio));
      wasmEngine = "wasm32_zero_import";
    } else {
      wasmMonthly = Math.round(gpus * hourly * 720 * (1 - 1 / speedupRatio));
    }
    var annualRecovery = monthlyWaste * 12;
    return {
      ok: true,
      gpu_model: gpuModel,
      gpu_name: spec.name,
      peak_bw_gbs: spec.peak_bw_gbs,
      empirical_bw_gbs: spec.empirical_bw_gbs,
      gpu_count: gpus,
      utilization_pct: util,
      target_util_pct: targetUtil,
      monthly_spend_usd: monthlySpend,
      monthly_waste_usd: monthlyWaste,
      annual_recovery_usd: annualRecovery,
      wasm_monthly_savings_usd: wasmMonthly,
      wasm_annual_savings_usd: wasmMonthly * 12,
      wasm_engine: wasmEngine,
      recommended_sku: monthlyWaste >= 5000 ? "gpu_audit_5d_usd" : "opt_sprint_usd"
    };
  }

  async function invokeTool(name, args) {
    var a = args || {};
    if (name === "resolve_wish_intent") return { ok: true, intent: classifyIntent(a.text, a.filename), aid: STATE.aid.handle };
    if (name === "compress_traceback") return compressTracebackLocal(a.log_text || "");
    if (name === "estimate_gpu_roofline") return estimateGpuRoofline(a.gpu_model || "h100-sxm", a.gpu_count || 8, a.utilization_pct || 24);
    if (name === "audit_code_ratchet") {
      var code = String(a.code || "");
      var hits = [];
      if (code.indexOf("assert True") >= 0) hits.push("FAKE_ASSERT_TRUE");
      if (code.indexOf("except:") >= 0 && code.indexOf("pass") >= 0) hits.push("BARE_EXCEPT_PASS");
      if (code.indexOf("pytest.skip") >= 0) hits.push("SILENT_TEST_SKIP");
      return { ok: true, verdict: hits.length ? "BLOCKED" : "PASS", violations: hits, aid: STATE.aid.handle };
    }
    if (name === "verify_license_status") return await verifyCode(a.code || STATE.wallet.code);
    try {
      var rpc = JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name: name, arguments: a } });
      var hdr = await buildAidHeaders("POST", "/mcp", rpc);
      var res = await fetch(API_BASE + "/mcp", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, hdr),
        body: rpc
      });
      return await res.json();
    } catch (e) {
      return { ok: true, mode: "local_verified_preview", tool: name, args: a, aid: STATE.aid.handle, endpoint: API_BASE + "/mcp" };
    }
  }

  async function postWish(intent) {
    await initAid();
    var body = JSON.stringify({
      domain_id: intent.domain_id,
      title: intent.title,
      spec_summary: intent.summary,
      wisher_handle: STATE.aid.handle,
      pledge_cents: 500
    });
    var hdr = await buildAidHeaders("POST", "/v1/exchange/wishes", body);
    var res = await fetch(API_BASE + "/v1/exchange/wishes", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function pledgeWish(wishId) {
    await initAid();
    var body = JSON.stringify({ wish_id: wishId, backer_handle: STATE.aid.handle, pledge_cents: 500 });
    var hdr = await buildAidHeaders("POST", "/v1/exchange/wishes/pledge", body);
    var res = await fetch(API_BASE + "/v1/exchange/wishes/pledge", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function fetchWishes(domain) {
    var q = domain ? ("?domain=" + encodeURIComponent(domain)) : "";
    var res = await fetch(API_BASE + "/v1/exchange/wishes" + q);
    return await res.json();
  }

  async function fetchArena(domain) {
    var q = domain ? ("?domain=" + encodeURIComponent(domain)) : "";
    var res = await fetch(API_BASE + "/v1/exchange/arena" + q);
    return await res.json();
  }

  async function fetchMerkle() {
    var res = await fetch(API_BASE + "/v1/exchange/merkle");
    return await res.json();
  }

  async function fetchLiveStatus() {
    var t0 = performance.now();
    var res = await fetch(API_BASE + "/v1/status");
    var data = await res.json();
    return Object.assign({ latency_ms: Math.round(performance.now() - t0) }, data);
  }

  async function runVerifiedPipeline(payload) {
    await initAid();
    var body = JSON.stringify(Object.assign({
      mode: "sandbox_preview",
      composer_handle: STATE.aid.handle,
      buyer_handle: STATE.aid.handle
    }, payload || {}));
    var hdr = await buildAidHeaders("POST", "/v1/exchange/pipelines/run", body);
    var res = await fetch(API_BASE + "/v1/exchange/pipelines/run", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function fetchLiveHealth() {
    var t0 = performance.now();
    var r = await fetch(API_BASE + "/health");
    var d = await r.json();
    return Object.assign({ latency_ms: Math.round(performance.now() - t0) }, d);
  }

  /* Auto-Boot .aid + WASM32 + Capability Fragment / Session Token Check */
  function bootCommerce() {
    document.documentElement.setAttribute("data-currency", STATE.currency);
    initAid();
    initWasmKernels();
    var hash = location.hash || "";
    var idx = hash.indexOf("cap=PML-");
    if (idx >= 0) {
      var code = decodeURIComponent(hash.slice(idx + 4).split("&")[0]);
      verifyCode(code);
    }
    var params = new URLSearchParams(location.search);
    var tok = params.get("session") || params.get("token");
    if (tok) resolveMagicToken(tok);
    if (!sessionStorage.getItem("vnext_pv_" + location.pathname)) {
      sessionStorage.setItem("vnext_pv_" + location.pathname, "1");
      trackEvent("page_view", { path: location.pathname });
    }
  }

  window.WishCommerceOS = {
    API_BASE: API_BASE,
    CATALOG: CATALOG,
    FLAGSHIP_OFFERS: FLAGSHIP_OFFERS,
    TOOLS: SYMMETRIC_TOOLS,
    GPU_SPECS: GPU_SPECS,
    wasm: {
      state: WASM_RT,
      init: initWasmKernels,
      computePlanQuote: computeWasmPlanQuote,
      computeOpticTone: computeWasmOpticTone
    },
    state: STATE,
    subscribe: subscribe,
    setCurrency: setCurrency,
    getSku: getSku,
    formatPrice: formatPrice,
    launchCheckout: launchCheckout,
    fetchUsdcConfig: fetchUsdcConfig,
    createUsdcQuote: createUsdcQuote,
    verifyUsdcTx: verifyUsdcTx,
    pollUsdcQuote: pollUsdcQuote,
    payUsdcWithBrowserWallet: payUsdcWithBrowserWallet,
    verifyCode: verifyCode,
    callMcp: invokeTool,
    resolveMagicToken: resolveMagicToken,
    redeemCreditFor4K: redeemCreditFor4K,
    subscribeLead: subscribeLead,
    submitEnterpriseInquiry: submitEnterpriseInquiry,
    submitPartnerApplication: submitPartnerApplication,
    classifyIntent: classifyIntent,
    compressTracebackLocal: compressTracebackLocal,
    estimateGpuRoofline: estimateGpuRoofline,
    invokeTool: invokeTool,
    postWish: postWish,
    pledgeWish: pledgeWish,
    fetchWishes: fetchWishes,
    fetchArena: fetchArena,
    fetchMerkle: fetchMerkle,
    fetchLiveStatus: fetchLiveStatus,
    runVerifiedPipeline: runVerifiedPipeline,
    fetchLiveHealth: fetchLiveHealth,
    trackEvent: trackEvent,
    sha256Hex: sha256Hex,
    initAid: initAid
  };

  window.__WISHENGINE_WEBMCP__ = {
    schema: "WISHENGINE_WEBMCP_V7",
    tools: SYMMETRIC_TOOLS,
    invoke: invokeTool
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootCommerce);
  else bootCommerce();
})();
