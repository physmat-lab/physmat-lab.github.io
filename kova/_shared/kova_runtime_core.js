/**
 * Kova Shared Runtime Core — Zero-Degradation ESM Kernel (0 External Dependencies)
 * Capabilities:
 *   1) U15 Browser-Adaptive Locale Negotiation + localStorage('kova_lang') + MutationObserver anti-split-brain broadcast
 *   2) Safe HTML escaping (escHtml) + corrupted localStorage chaos-resilient JSON accessors (safeGetJson / safeSetJson)
 *   3) Direct Checkout CTA Renderer (zh -> Afdian primary + Creem alt; en -> Creem primary + Afdian alt; 0 dead '#' anchors)
 *   4) Offline License Key Verifier & Empty/XSS-Safe Activator State Machine (auto-surfaces real Creem + Afdian links)
 *   5) Kova Suite Branded-House Family Navigator + Schema.org JSON-LD & pricing.json SSOT Generators
 */

export const LANG_STORAGE_KEY = "kova_lang";

export const KOVA_SUITE_DEFAULT_MEMBERS = Object.freeze([
  { id: "suite", name: "Kova Suite", rel: "index.html", zhLabel: "Kova 全家桶" },
  { id: "kova_pdf", name: "Kova PDF", rel: "pdf/index.html" },
  { id: "kova_cut", name: "Kova Cut", rel: "cut/index.html" },
  { id: "kova_paper", name: "Kova Paper", rel: "paper/index.html" },
]);

/**
 * Escapes HTML special characters to block XSS across text nodes and double/single-quoted attributes.
 */
export function escHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Validates that a checkout or external URL is a real https:// destination (or loopback http in local QA).
 * Explicitly rejects '#', empty strings, relative dead anchors, 'javascript:', and 'data:'.
 */
export function isSafeHttpUrl(rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s || s === "#" || s.startsWith("#")) return false;
  try {
    const u = new URL(s);
    if (u.protocol === "https:") return Boolean(u.hostname);
    if (u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost")) return true;
    return false;
  } catch {
    return false;
  }
}

function resolveStorage(explicitStorage) {
  if (explicitStorage) return explicitStorage;
  try {
    if (typeof globalThis !== "undefined" && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {}
  return null;
}

/**
 * Chaos-resilient string reader from storage.
 */
export function safeGetStorage(key, fallback = null, explicitStorage = null) {
  const store = resolveStorage(explicitStorage);
  if (!store) return fallback;
  try {
    const val = store.getItem(String(key));
    return val === null || val === undefined ? fallback : String(val);
  } catch {
    return fallback;
  }
}

/**
 * Chaos-resilient string writer to storage.
 */
export function safeSetStorage(key, value, explicitStorage = null) {
  const store = resolveStorage(explicitStorage);
  if (!store) return false;
  try {
    store.setItem(String(key), String(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Chaos-resilient JSON reader. Survives malformed JSON, truncated strings, wrong primitive types,
 * or SecurityError; optionally purges poisoned entries and returns fallback cleanly.
 */
export function safeGetJson(key, fallback = null, opts = {}) {
  const { storage = null, validator = null, purgeCorrupt = true } = opts || {};
  const store = resolveStorage(storage);
  if (!store) return fallback;
  let raw = null;
  try {
    raw = store.getItem(String(key));
  } catch {
    return fallback;
  }
  if (raw === null || raw === undefined || raw === "") return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object") {
      if (purgeCorrupt) {
        try { store.removeItem(String(key)); } catch {}
      }
      return fallback;
    }
    if (typeof validator === "function" && !validator(parsed)) {
      if (purgeCorrupt) {
        try { store.removeItem(String(key)); } catch {}
      }
      return fallback;
    }
    return parsed;
  } catch {
    if (purgeCorrupt) {
      try { store.removeItem(String(key)); } catch {}
    }
    return fallback;
  }
}

/**
 * Chaos-resilient JSON writer.
 */
export function safeSetJson(key, value, explicitStorage = null) {
  const store = resolveStorage(explicitStorage);
  if (!store) return false;
  try {
    store.setItem(String(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * U15 Browser-Adaptive Language Negotiation:
 * 1) Persisted localStorage('kova_lang') if strictly 'zh' or 'en'
 * 2) Browser navigator.language / navigator.languages[0]
 */
export function detectLang(opts = {}) {
  const { storage = null, navigatorObj = null } = opts || {};
  const saved = safeGetStorage(LANG_STORAGE_KEY, "", storage);
  if (saved === "zh" || saved === "en") return saved;
  const navSource = navigatorObj || (typeof navigator !== "undefined" ? navigator : null);
  const rawNav = String(
    (navSource && (navSource.language || (Array.isArray(navSource.languages) && navSource.languages[0]))) || "en"
  ).toLowerCase();
  return rawNav.startsWith("zh") ? "zh" : "en";
}

/**
 * U15 i18n Bus with MutationObserver Anti-Split-Brain Broadcast.
 * Keeps main app, document metadata, dynamically injected widgets, and sibling tabs in strict locale lockstep.
 */
export function createI18nBus(config = {}) {
  const {
    dictEn = {},
    dictZh = {},
    routeMetaEn = {},
    routeMetaZh = {},
    storage = null,
    navigatorObj = null,
    onChange = null,
    observeDom = true,
  } = config;

  let currentLang = detectLang({ storage, navigatorObj });
  const listeners = new Set();
  if (typeof onChange === "function") listeners.add(onChange);

  const capturedEnMeta = { ...routeMetaEn };
  let domObserver = null;
  let docAttrObserver = null;
  let syncingDocLang = false;

  function interpolate(tpl, vars) {
    if (!vars || typeof vars !== "object") return tpl;
    return String(tpl).replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );
  }

  function t(key, vars) {
    const dict = currentLang === "zh" ? dictZh : dictEn;
    const fallbackDict = currentLang === "zh" ? dictEn : dictZh;
    const raw = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : Object.prototype.hasOwnProperty.call(fallbackDict, key)
        ? fallbackDict[key]
        : key;
    return interpolate(raw, vars);
  }

  function syncSubtree(rootNode) {
    if (!rootNode || typeof rootNode.querySelectorAll !== "function") return;
    const targets = [];
    if (rootNode.nodeType === 1 && (rootNode.hasAttribute("data-i18n") || rootNode.hasAttribute("data-i18n-en"))) {
      targets.push(rootNode);
    }
    rootNode.querySelectorAll("[data-i18n],[data-i18n-en],[data-i18n-zh],[data-i18n-placeholder],[data-i18n-aria]").forEach((el) => {
      targets.push(el);
    });
    for (const el of targets) {
      const key = el.getAttribute("data-i18n");
      if (key) {
        el.textContent = t(key);
      } else {
        const inlineTxt = currentLang === "zh" ? el.getAttribute("data-i18n-zh") : el.getAttribute("data-i18n-en");
        if (inlineTxt !== null) el.textContent = inlineTxt;
      }
      const phKey = el.getAttribute("data-i18n-placeholder");
      if (phKey) el.setAttribute("placeholder", t(phKey));
      const ariaKey = el.getAttribute("data-i18n-aria");
      if (ariaKey) el.setAttribute("aria-label", t(ariaKey));
    }
  }

  function applyDocumentMeta(routeId) {
    if (typeof document === "undefined") return;
    const r = routeId || document.documentElement.dataset.route || "home";
    if (!capturedEnMeta[r]) {
      const descEl = document.querySelector('meta[name="description"]');
      capturedEnMeta[r] = { title: document.title, desc: descEl ? descEl.getAttribute("content") || "" : "" };
    }
    syncingDocLang = true;
    try {
      const targetDocLang = currentLang === "zh" ? "zh-CN" : "en";
      if (document.documentElement.lang !== targetDocLang) {
        document.documentElement.lang = targetDocLang;
      }
      document.documentElement.dataset.kovaLang = currentLang;
    } finally {
      syncingDocLang = false;
    }
    const meta = currentLang === "zh" ? routeMetaZh[r] : capturedEnMeta[r];
    if (meta) {
      if (meta.title) document.title = meta.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl && meta.desc) descEl.setAttribute("content", meta.desc);
    }
    syncSubtree(document);
  }

  function emitChange() {
    for (const fn of listeners) {
      try { fn(currentLang); } catch {}
    }
    if (typeof window !== "undefined" && typeof CustomEvent === "function") {
      try {
        window.dispatchEvent(new CustomEvent("kova:langchange", { detail: { lang: currentLang } }));
      } catch {}
    }
  }

  function setLang(nextLang, opts = {}) {
    const normalized = String(nextLang || "").toLowerCase().startsWith("zh") ? "zh" : "en";
    const changed = normalized !== currentLang;
    currentLang = normalized;
    if (opts.persist !== false) safeSetStorage(LANG_STORAGE_KEY, currentLang, storage);
    applyDocumentMeta(opts.routeId);
    if (changed || opts.forceEmit) emitChange();
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === "zh" ? "en" : "zh");
  }

  function subscribe(fn) {
    if (typeof fn === "function") listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function renderLangSwitchHtml(id = "btn-lang-switch") {
    const label = currentLang === "zh" ? "EN" : "中文";
    const aria = currentLang === "zh" ? "Switch interface to English" : "切换界面为简体中文";
    return `<button type="button" class="lang-switch" id="${escHtml(id)}" data-kova-lang-toggle aria-label="${escHtml(aria)}">${escHtml(label)}</button>`;
  }

  function startObserver() {
    if (!observeDom || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
    if (!domObserver && document.body) {
      domObserver = new MutationObserver((mutations) => {
        for (const m of mutations) {
          for (const node of m.addedNodes) {
            if (node && node.nodeType === 1) syncSubtree(node);
          }
        }
      });
      domObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (!docAttrObserver && document.documentElement) {
      docAttrObserver = new MutationObserver(() => {
        if (syncingDocLang) return;
        const ext = String(document.documentElement.dataset.kovaLang || document.documentElement.lang || "").toLowerCase();
        const extNorm = ext.startsWith("zh") ? "zh" : "en";
        if (extNorm !== currentLang) {
          setLang(extNorm, { persist: true });
        }
      });
      docAttrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-kova-lang"] });
    }
    if (typeof window !== "undefined") {
      window.addEventListener("storage", (ev) => {
        if (ev && ev.key === LANG_STORAGE_KEY && (ev.newValue === "zh" || ev.newValue === "en")) {
          if (ev.newValue !== currentLang) setLang(ev.newValue, { persist: false });
        }
      });
    }
  }

  function stopObserver() {
    if (domObserver) { domObserver.disconnect(); domObserver = null; }
    if (docAttrObserver) { docAttrObserver.disconnect(); docAttrObserver = null; }
  }

  applyDocumentMeta();
  startObserver();

  return {
    getLang: () => currentLang,
    isZh: () => currentLang === "zh",
    setLang,
    toggleLang,
    t,
    applyDocumentMeta,
    syncSubtree,
    subscribe,
    renderLangSwitchHtml,
    startObserver,
    stopObserver,
  };
}

/**
 * Direct-Jump Checkout CTA Renderer (Layer-1 Black-Box Checkout State Machine Proof):
 * - zh: Primary CTA jumps directly to Afdian (WeChat / Alipay), secondary offers Creem international card/Apple Pay.
 * - en: Primary CTA jumps directly to Creem (Card / Apple Pay), secondary offers Afdian CN WeChat/Alipay.
 * - Strictly blocks '#' dead anchors and misleading "Activate" wording on primary purchase CTAs.
 */
export function renderCheckoutCta(config = {}) {
  const {
    lang = "en",
    tierRole = "pro",
    creemUrl = "",
    creemFallbackUrl = "",
    afdianUrl = "",
    primaryClass = "btn-primary",
    labelEn = "Buy Pro (Card / Apple Pay)",
    labelZh = "立即开通 Pro（微信 / 支付宝）",
    altLabelEn = "CN WeChat / Alipay Checkout →",
    altLabelZh = "国际卡 / Apple Pay 结账 →",
  } = config;

  if (!isSafeHttpUrl(creemUrl) || !isSafeHttpUrl(afdianUrl)) {
    throw new Error(`INVALID_CHECKOUT_URL: both creemUrl and afdianUrl must be valid https:// URLs (role=${tierRole})`);
  }
  const fbAttr = isSafeHttpUrl(creemFallbackUrl) ? ` data-checkout-fallback="${escHtml(creemFallbackUrl)}"` : "";

  const zh = String(lang).toLowerCase().startsWith("zh");
  const primaryUrl = zh ? afdianUrl : creemUrl;
  const altUrl = zh ? creemUrl : afdianUrl;
  const primaryChannel = zh ? "afdian" : "creem";
  const altChannel = zh ? "creem" : "afdian";
  const primaryLabel = zh ? labelZh : labelEn;
  const altLabel = zh ? altLabelZh : altLabelEn;

  if (/(激活|activate)/i.test(primaryLabel)) {
    throw new Error(`MISLEADING_PRIMARY_CHECKOUT_LABEL: purchase CTA must not use activate wording (${primaryLabel})`);
  }

  return `<div class="checkout-stack" data-checkout-tier="${escHtml(tierRole)}">`
    + `<a class="${escHtml(primaryClass)}" href="${escHtml(primaryUrl)}"${zh ? "" : fbAttr} target="_blank" rel="noopener noreferrer" data-checkout-role="${escHtml(tierRole)}_primary" data-checkout-channel="${primaryChannel}">${escHtml(primaryLabel)}</a>`
    + `<a class="btn-link-alt" href="${escHtml(altUrl)}"${zh ? fbAttr : ""} target="_blank" rel="noopener noreferrer" data-checkout-role="${escHtml(tierRole)}_alt" data-checkout-channel="${altChannel}">${escHtml(altLabel)}</a>`
    + `</div>`;
}

export const LICENSE_VERIFY_ENDPOINT = "https://api.physmatlab.com/v1/license/verify";
export const BACKEND_ISSUED_KEY_RX = /^(KVA|KST|LIC|PML|CSP|NQD|TB1|TMW|LRZ)-[A-Z0-9-]{6,}$/;

/**
 * Deterministic Offline License Key Verifier (0 outbound bytes, XSS-immune).
 * Accepts offline format KOVA-(PRO|PASS|TEAM|LAB)-XXXX-XXXX and backend-issued prefixes
 * ^(KVA|KST|LIC|PML|CSP|NQD|TB1|TMW|LRZ)-[A-Z0-9-]{6,}$.
 */
export function verifyKovaLicenseKey(raw, options = {}) {
  const { productName = "Kova Pro", prefix = "KOVA" } = options || {};
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return { valid: false, code: "", reasonCode: "EMPTY_KEY", reason: "License key is empty." };
  }
  if (trimmed.length > 64 || /[<>'"`&]/.test(trimmed)) {
    return { valid: false, code: "", reasonCode: "INVALID_CHARS", reason: "License key contains disallowed characters." };
  }
  const upper = trimmed.toUpperCase();
  const safePrefix = String(prefix || "KOVA").replace(/[^A-Z0-9]/gi, "").toUpperCase() || "KOVA";
  const rx = new RegExp(`^${safePrefix}-(PRO|PASS|TEAM|LAB)-([A-Z0-9]{4})-([A-Z0-9]{4})$`);
  const m = upper.match(rx);
  if (m) {
    const tierMap = {
      PRO: productName,
      PASS: "Kova Pass (All-Access Suite)",
      TEAM: `${productName} Team`,
      LAB: `${productName} Lab`,
    };
    return { valid: true, tier: tierMap[m[1]] || productName, tierCode: m[1], code: upper, format: "offline_kova" };
  }
  const bm = upper.match(BACKEND_ISSUED_KEY_RX);
  if (bm) {
    const isSuite = bm[1] === "KST" || bm[1] === "PML" || bm[1] === "LIC";
    return {
      valid: true,
      tier: isSuite ? "Kova Suite / Commercial License" : productName,
      tierCode: bm[1],
      code: upper,
      format: "backend_issued",
    };
  }
  return {
    valid: false,
    code: "",
    reasonCode: "FORMAT_MISMATCH",
    reason: `Expected ${safePrefix}-PRO-XXXX-XXXX or KVA-/PML-/LIC- license key`,
  };
}

/**
 * Explicit user-triggered license verification:
 * Calls GET https://api.physmatlab.com/v1/license/verify?code=... first,
 * and gracefully degrades to local format verification if offline or endpoint unreachable.
 * Only called on explicit Activate click — NEVER on page load or file processing.
 */
export async function verifyKovaLicenseOnline(raw, options = {}) {
  const localRes = verifyKovaLicenseKey(raw, options);
  if (!localRes.valid) return localRes;

  const { timeoutMs = 4500, fetchImpl = typeof fetch === "function" ? fetch : null } = options || {};
  if (!fetchImpl) {
    return { ...localRes, verifiedVia: "offline_fallback" };
  }
  const ac = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => { try { ac.abort(); } catch {} }, timeoutMs) : null;
  try {
    const url = `${LICENSE_VERIFY_ENDPOINT}?code=${encodeURIComponent(localRes.code)}`;
    const resp = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: ac ? ac.signal : undefined,
    });
    const data = await resp.json().catch(() => null);
    if (resp.status === 403 || (data && (data.revoked === true || data.error === "license_revoked_refunded" || String(data.status || "").toUpperCase() === "REVOKED"))) {
      return {
        valid: false,
        code: "",
        reasonCode: "LICENSE_REVOKED",
        reason: "License has been revoked or refunded.",
      };
    }
    if (resp.ok && data) {
      if (data.ok === false || data.valid === false) {
        return {
          valid: false,
          code: "",
          reasonCode: "REMOTE_REJECTED",
          reason: String(data.reason || data.error || "License key rejected by server."),
        };
      }
      if (data.ok === true || data.valid === true) {
        return {
          ...localRes,
          tier: String(data.tier || localRes.tier),
          verifiedVia: "online",
        };
      }
    }
    return { ...localRes, verifiedVia: "offline_fallback" };
  } catch {
    return { ...localRes, verifiedVia: "offline_fallback" };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Renders the Offline License Activator section HTML.
 */
export function renderLicenseActivatorHtml(opts = {}) {
  const { lang = "en", productName = "Kova Pro" } = opts || {};
  const zh = String(lang).toLowerCase().startsWith("zh");
  const title = zh ? "已有授权码？立即激活 Pro" : "Already have a license key? Activate Pro";
  const lead = zh
    ? `支持 KOVA-PRO-XXXX-XXXX 或 KVA-/PML-/LIC- 订单激活码；点击激活时在线核验（离线时自动降级本地签章核验并保存），工具处理文件全程 0 字节外发。`
    : `Supports KOVA-PRO-XXXX-XXXX and KVA-/PML-/LIC- keys. Clicking Verify checks online with automatic offline fallback; file processing stays 100% local (0 B uploaded).`;
  const lbl = zh ? "授权激活码" : "License Key";
  const ph = "KVA-... or KOVA-PRO-XXXX-XXXX";
  const btn = zh ? "激活并保存" : "Activate Key";

  return `<section class="license-box" id="license-activate" aria-labelledby="lic-heading">`
    + `<div class="license-box-head"><h2 id="lic-heading">${escHtml(title)}</h2><p>${escHtml(lead)}</p></div>`
    + `<div class="license-box-row">`
    + `<div class="field"><label for="lic-input">${escHtml(lbl)}</label>`
    + `<input type="text" id="lic-input" class="mono-data" placeholder="${escHtml(ph)}" autocomplete="off" spellcheck="false" maxlength="64"/></div>`
    + `<button class="btn-primary" id="btn-lic-check" type="button">${escHtml(btn)}</button>`
    + `</div>`
    + `<div id="lic-result" aria-live="polite"></div>`
    + `</section>`;
}

/**
 * Builds empty/invalid license guidance HTML containing real Creem + Afdian checkout links (0 XSS).
 */
export function buildInvalidLicenseFeedbackHtml({ lang = "en", reasonCode = "FORMAT_MISMATCH", creemUrl = "", afdianUrl = "" }) {
  if (!isSafeHttpUrl(creemUrl) || !isSafeHttpUrl(afdianUrl)) {
    throw new Error("INVALID_CHECKOUT_URL: license fallback requires valid https:// creemUrl and afdianUrl");
  }
  const zh = String(lang).toLowerCase().startsWith("zh");
  const msg = zh
    ? (reasonCode === "EMPTY_KEY"
      ? "请输入 KVA-... 或 KOVA-PRO-XXXX-XXXX 格式授权码，或通过下方直达通道立即获取："
      : reasonCode === "LICENSE_REVOKED" || reasonCode === "REMOTE_REJECTED"
        ? "该授权码已失效或已退款吊销，请核对订单或重新开通："
        : "授权码格式无效（支持 KVA-/PML-/LIC- 或 KOVA-PRO-XXXX-XXXX），请核对或通过下方官方通道购买：")
    : (reasonCode === "EMPTY_KEY"
      ? "Enter a KVA-... or KOVA-PRO-XXXX-XXXX license key, or purchase instantly via official checkout:"
      : reasonCode === "LICENSE_REVOKED" || reasonCode === "REMOTE_REJECTED"
        ? "This license key is revoked or invalid. Purchase an active license below:"
        : "Invalid key format (expected KVA-/PML-/LIC- or KOVA-PRO-XXXX-XXXX). Purchase a real license via official checkout:");
  const links = zh
    ? `<a href="${escHtml(afdianUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="afdian" style="font-weight:700;text-decoration:underline;">立即开通（微信 / 支付宝 · 爱发电）→</a>`
      + `<a href="${escHtml(creemUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="creem" style="font-weight:600;text-decoration:underline;">国际卡 / Apple Pay（Creem）→</a>`
    : `<a href="${escHtml(creemUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="creem" style="font-weight:700;text-decoration:underline;">Buy License (Creem Card / Apple Pay) →</a>`
      + `<a href="${escHtml(afdianUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="afdian" style="font-weight:600;text-decoration:underline;">CN WeChat / Alipay (Afdian) →</a>`;

  return `<div class="notice-bar warn" data-license-state="invalid">`
    + `<div>${escHtml(msg)}</div>`
    + `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:14px;">${links}</div>`
    + `</div>`;
}

/**
 * Binds License Activator DOM state machine with online verify + offline fallback & 0-XSS guarantee.
 */
export function bindLicenseActivator(opts = {}) {
  const {
    storageKey = "kova_license_v1",
    productName = "Kova Pro",
    creemUrl = "",
    afdianUrl = "",
    getLang = () => "en",
    inputId = "lic-input",
    buttonId = "btn-lic-check",
    outputId = "lic-result",
    storage = null,
    onActivated = null,
  } = opts || {};

  if (typeof document === "undefined") return { renderSaved: () => {}, verify: async () => null };
  const inputEl = document.getElementById(inputId);
  const btnEl = document.getElementById(buttonId);
  const outEl = document.getElementById(outputId);

  const renderSaved = () => {
    if (!outEl) return;
    const saved = safeGetJson(storageKey, null, {
      storage,
      validator: (obj) => typeof obj.code === "string" && typeof obj.tier === "string" && verifyKovaLicenseKey(obj.code, { productName }).valid,
    });
    if (!saved) return;
    const zh = String(getLang()).toLowerCase().startsWith("zh");
    const prefix = zh ? "已激活本机授权：" : "Active local license: ";
    const suffix = zh ? "本地已解锁无限制处理" : "Unlocked locally · 0 B file upload";
    outEl.innerHTML = `<div class="notice-bar ok" data-license-state="active">${escHtml(prefix)}<strong>${escHtml(saved.tier)}</strong> (${escHtml(saved.code)}) · ${escHtml(suffix)}</div>`;
  };

  const runVerify = async () => {
    if (!outEl) return null;
    if (btnEl) btnEl.disabled = true;
    try {
      const res = await verifyKovaLicenseOnline(inputEl ? inputEl.value : "", { productName });
      const lang = getLang();
      const zh = String(lang).toLowerCase().startsWith("zh");
      if (res.valid) {
        const record = { tier: res.tier, code: res.code, verifiedVia: res.verifiedVia || "offline", activatedAt: new Date().toISOString() };
        safeSetJson(storageKey, record, storage);
        if (res.tierCode === "PASS" || res.format === "backend_issued") {
          safeSetJson("kova_suite_license_v1", record, storage);
        }
        const prefix = zh ? "已成功激活并写入本机授权：" : "Activated locally: ";
        const suffix = res.verifiedVia === "online"
          ? (zh ? "云端验真通过" : "Verified online")
          : (zh ? "离线格式签章核验通过" : "Offline check passed");
        outEl.innerHTML = `<div class="notice-bar ok" data-license-state="active">${escHtml(prefix)}<strong>${escHtml(res.tier)}</strong> (${escHtml(res.code)}) · ${escHtml(suffix)}</div>`;
        if (typeof onActivated === "function") {
          try { onActivated(record); } catch {}
        }
      } else {
        outEl.innerHTML = buildInvalidLicenseFeedbackHtml({ lang, reasonCode: res.reasonCode, creemUrl, afdianUrl });
      }
      return res;
    } finally {
      if (btnEl) btnEl.disabled = false;
    }
  };

  renderSaved();
  if (btnEl) btnEl.addEventListener("click", () => { void runVerify(); });
  if (inputEl) {
    inputEl.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        void runVerify();
      }
    });
  }
  return { renderSaved, verify: runVerify };
}

/**
 * Local Free-Tier Daily Quota Guard (daily_tasks_limit: 5) + High-Conversion Paywall Modal.
 * Zero outbound network requests during free task execution; activates Pro/Team locally via license key.
 */
export function createKovaQuotaGuard(opts = {}) {
  const {
    appId = "kova_app",
    productName = "Kova Pro",
    dailyLimit = 5,
    proCheckoutUrl = "",
    afdianCheckoutUrl = "https://ifdian.net/a/physmatlab",
    teamCheckoutUrl = "",
    priceUsd = 49,
    promoCode = "EARLY50",
    getLang = () => detectLang(),
    storage = null,
    onUnlocked = null,
  } = opts || {};

  const safeId = String(appId || "kova_app").replace(/[^a-z0-9_]/gi, "_").toLowerCase();
  const quotaKey = `kova_daily_quota_v1_${safeId}`;
  const appLicKey = `${safeId}_license_v1`;
  const MODAL_ID = "kova-quota-paywall-modal";
  const STYLE_ID = "kova-quota-paywall-style";

  const todayKey = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const isLicensed = () => {
    const keys = [appLicKey, "kova_suite_license_v1", "kova_license_v1"];
    for (const k of keys) {
      const saved = safeGetJson(k, null, {
        storage,
        purgeCorrupt: false,
        validator: (o) => o && typeof o.code === "string" && verifyKovaLicenseKey(o.code, { productName }).valid,
      });
      if (saved) return true;
    }
    return false;
  };

  const readUsage = () => {
    const today = todayKey();
    const rec = safeGetJson(quotaKey, null, {
      storage,
      validator: (o) => o && typeof o.date === "string" && Number.isFinite(Number(o.count)),
    });
    if (!rec || rec.date !== today) return { date: today, count: 0 };
    return { date: today, count: Math.max(0, Math.floor(Number(rec.count) || 0)) };
  };

  const getStatus = () => {
    const licensed = isLicensed();
    const usage = readUsage();
    const limit = Math.max(1, Number(dailyLimit) || 5);
    return {
      licensed,
      date: usage.date,
      used: usage.count,
      limit,
      remaining: licensed ? Infinity : Math.max(0, limit - usage.count),
    };
  };

  const closeUpgradeModal = () => {
    if (typeof document === "undefined") return;
    const el = document.getElementById(MODAL_ID);
    if (el) el.remove();
  };

  const openUpgradeModal = () => {
    if (typeof document === "undefined") return;
    closeUpgradeModal();
    if (!document.getElementById(STYLE_ID)) {
      const st = document.createElement("style");
      st.id = STYLE_ID;
      st.textContent = [
        `#${MODAL_ID}{position:fixed;inset:0;z-index:2147483200;background:rgba(15,18,24,.64);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','HarmonyOS Sans SC','Noto Sans SC','Microsoft YaHei UI',sans-serif}`,
        `#${MODAL_ID} .kqg-card{width:min(480px,100%);background:#ffffff;color:#111317;border:1px solid #d9dde4;border-radius:14px;padding:24px;box-shadow:0 24px 64px rgba(0,0,0,.32);position:relative}`,
        `#${MODAL_ID} .kqg-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:8px;border:1px solid #e2e5ec;background:#f8f9fb;color:#475569;font-size:18px;line-height:1;cursor:pointer}`,
        `#${MODAL_ID} .kqg-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:700;margin-bottom:10px}`,
        `#${MODAL_ID} h3{margin:0 0 8px;font-size:20px;line-height:1.3;letter-spacing:-.02em;color:#111317}`,
        `#${MODAL_ID} .kqg-desc{margin:0 0 14px;font-size:14px;line-height:1.55;color:#475569}`,
        `#${MODAL_ID} .kqg-promo{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px dashed #94a3b8;margin-bottom:16px;font-size:13px}`,
        `#${MODAL_ID} .kqg-code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;color:#0f172a;background:#e2e8f0;padding:3px 8px;border-radius:6px}`,
        `#${MODAL_ID} .kqg-actions{display:flex;flex-direction:column;gap:8px;margin-bottom:16px}`,
        `#${MODAL_ID} .kqg-btn-pri{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:9px;background:#111317;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border:none;cursor:pointer}`,
        `#${MODAL_ID} .kqg-btn-sec{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 14px;border-radius:9px;background:#f1f5f9;color:#111317;font-size:13.5px;font-weight:600;text-decoration:none;border:1px solid #cbd5e1;cursor:pointer}`,
        `#${MODAL_ID} .kqg-lic{border-top:1px solid #e2e8f0;padding-top:14px}`,
        `#${MODAL_ID} .kqg-lic-row{display:flex;gap:8px;margin-top:8px}`,
        `#${MODAL_ID} .kqg-in{flex:1;min-width:0;height:40px;padding:0 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}`,
        `#${MODAL_ID} .kqg-msg{margin-top:8px;font-size:12.5px;line-height:1.45}`,
      ].join("");
      document.head.appendChild(st);
    }

    const zh = String(getLang()).toLowerCase().startsWith("zh");
    const limit = Math.max(1, Number(dailyLimit) || 5);
    const fullUsd = Math.max(1, Number(priceUsd) || 49);
    const promoUsd = Math.max(1, Math.round(fullUsd * 0.5));
    const safeProUrl = isSafeHttpUrl(proCheckoutUrl) ? proCheckoutUrl : "https://physmatlab.com/pricing.html";
    const safeAfdUrl = isSafeHttpUrl(afdianCheckoutUrl) ? afdianCheckoutUrl : "https://ifdian.net/a/physmatlab";
    const safeTeamUrl = isSafeHttpUrl(teamCheckoutUrl) ? teamCheckoutUrl : safeProUrl;

    const modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "kqg-title");
    modal.innerHTML = `
      <div class="kqg-card">
        <button type="button" class="kqg-close" id="kqg-close-btn" aria-label="${zh ? "关闭弹窗" : "Close"}">×</button>
        <div class="kqg-badge">${zh ? "7 天免费试用 · 早鸟首单 5 折" : "7-Day Free Trial · 50% Off First Term"}</div>
        <h3 id="kqg-title">${escHtml(zh ? `今日 ${limit} 次免费额度已用完` : `Daily limit of ${limit} free tasks reached`)}</h3>
        <p class="kqg-desc">${escHtml(zh
          ? `升级 ${productName} 解锁每日无限次纯本地高速处理（全程 0 字节文件上传）。`
          : `Upgrade to ${productName} for unlimited local processing with 0 bytes uploaded.`)}</p>
        <div class="kqg-promo">
          <span>${escHtml(zh ? `原价 $${fullUsd}/年 · 首单仅 $${promoUsd}/年` : `Reg. $${fullUsd}/yr · First term $${promoUsd}/yr`)}</span>
          <span class="kqg-code">${escHtml(promoCode)}</span>
        </div>
        <div class="kqg-actions">
          ${zh
            ? `<a class="kqg-btn-pri" href="${escHtml(safeAfdUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="afdian">微信 / 支付宝立即开通 Pro（7 天试用 + 5 折码 ${escHtml(promoCode)}）→</a>`
              + `<a class="kqg-btn-sec" href="${escHtml(safeProUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="creem">国际卡 / Apple Pay 结账（$${fullUsd}/yr）→</a>`
            : `<a class="kqg-btn-pri" href="${escHtml(safeProUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="creem">Unlock Unlimited Pro — 7-Day Trial ($${fullUsd}/yr, 50% off: ${escHtml(promoCode)}) →</a>`
              + `<a class="kqg-btn-sec" href="${escHtml(safeAfdUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="afdian">CN WeChat / Alipay Checkout →</a>`}
          ${isSafeHttpUrl(teamCheckoutUrl)
            ? `<a class="kqg-btn-sec" href="${escHtml(safeTeamUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-channel="creem">${escHtml(zh ? "或开通套装 / 团队版 →" : "Or Upgrade to Suite / Team Pass →")}</a>`
            : ""}
        </div>
        <div class="kqg-lic">
          <div style="font-size:12.5px;font-weight:600;color:#334155;">${escHtml(zh ? "已有激活码？输入立即解锁无限额度" : "Already purchased? Enter license key to unlock")}</div>
          <div class="kqg-lic-row">
            <input type="text" class="kqg-in" id="kqg-lic-input" placeholder="KVA-... / KOVA-PRO-XXXX-XXXX" autocomplete="off" spellcheck="false" maxlength="64"/>
            <button type="button" class="kqg-btn-pri" id="kqg-lic-btn" style="min-height:40px;padding:0 14px;">${escHtml(zh ? "激活" : "Activate")}</button>
          </div>
          <div class="kqg-msg" id="kqg-lic-msg" aria-live="polite"></div>
        </div>
      </div>
    `;
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) closeUpgradeModal();
    });
    document.body.appendChild(modal);
    document.getElementById("kqg-close-btn")?.addEventListener("click", closeUpgradeModal);
    const onEsc = (ev) => {
      if (ev.key === "Escape") {
        closeUpgradeModal();
        document.removeEventListener("keydown", onEsc);
      }
    };
    document.addEventListener("keydown", onEsc);

    const licBtn = document.getElementById("kqg-lic-btn");
    const licIn = document.getElementById("kqg-lic-input");
    const licMsg = document.getElementById("kqg-lic-msg");
    const activateFromModal = async () => {
      if (!licBtn || !licMsg) return;
      licBtn.disabled = true;
      try {
        const res = await verifyKovaLicenseOnline(licIn ? licIn.value : "", { productName });
        if (res.valid) {
          const rec = { tier: res.tier, code: res.code, verifiedVia: res.verifiedVia || "offline", activatedAt: new Date().toISOString() };
          safeSetJson(appLicKey, rec, storage);
          if (res.tierCode === "PASS" || res.format === "backend_issued") {
            safeSetJson("kova_suite_license_v1", rec, storage);
          }
          licMsg.style.color = "#15803d";
          licMsg.textContent = zh ? `已激活 ${res.tier}，可立即继续无限处理！` : `Unlocked ${res.tier}! You can continue right now.`;
          if (typeof onUnlocked === "function") {
            try { onUnlocked(rec); } catch {}
          }
          setTimeout(closeUpgradeModal, 600);
        } else {
          licMsg.style.color = "#b91c1c";
          licMsg.textContent = zh ? "授权码无效或已吊销，请核对或点击上方按钮购买。" : "Invalid or revoked key. Please check or purchase above.";
        }
      } finally {
        licBtn.disabled = false;
      }
    };
    licBtn?.addEventListener("click", () => { void activateFromModal(); });
    licIn?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        void activateFromModal();
      }
    });
  };

  const consume = () => {
    if (isLicensed()) {
      return { allowed: true, licensed: true, used: 0, limit: dailyLimit, remaining: Infinity };
    }
    const usage = readUsage();
    const limit = Math.max(1, Number(dailyLimit) || 5);
    if (usage.count >= limit) {
      openUpgradeModal();
      return { allowed: false, licensed: false, used: usage.count, limit, remaining: 0 };
    }
    const nextCount = usage.count + 1;
    safeSetJson(quotaKey, { date: usage.date, count: nextCount }, storage);
    return {
      allowed: true,
      licensed: false,
      used: nextCount,
      limit,
      remaining: Math.max(0, limit - nextCount),
    };
  };

  return {
    isLicensed,
    getStatus,
    consume,
    openUpgradeModal,
    closeUpgradeModal,
  };
}

/**
 * Relative path helper inside a Kova standalone flagship site.
 */
export function routeHref(routeId, base = ".") {
  if (routeId === "home") return base === "." ? "./index.html" : `${base}/index.html`;
  return `${base}/${routeId}/index.html`;
}

/**
 * Relative sibling link helper to Kova Suite family products.
 */
export function suiteHref(rel, base = ".") {
  return base === "." ? `../${rel}` : `../../${rel}`;
}

/**
 * Renders the minimal Kova Suite Branded-House family navigation links.
 */
export function renderSuiteNav(opts = {}) {
  const { currentId = "", base = ".", lang = "en", members = KOVA_SUITE_DEFAULT_MEMBERS } = opts || {};
  const zh = String(lang).toLowerCase().startsWith("zh");
  return members
    .filter((m) => m.id !== currentId)
    .map((m) => {
      const lbl = zh && m.zhLabel ? m.zhLabel : m.name;
      return `<a href="${escHtml(suiteHref(m.rel, base))}">${escHtml(lbl)}</a>`;
    })
    .join(`<span class="family-sep">·</span>`);
}

/**
 * Renders a consistent Branded-House footer with Kova Suite links and route shortcuts.
 */
export function renderKovaFooter(opts = {}) {
  const {
    productName = "Kova",
    currentId = "",
    base = ".",
    lang = "en",
    quickLinks = [],
    members = KOVA_SUITE_DEFAULT_MEMBERS,
  } = opts || {};
  const zh = String(lang).toLowerCase().startsWith("zh");
  const zeroClaim = zh ? "100% 本地运行 · 0 字节上传" : "100% Local Processing · 0 Bytes Uploaded";
  const suiteHtml = renderSuiteNav({ currentId, base, lang, members });
  const linkHtml = quickLinks
    .map((it) => `<a href="${escHtml(routeHref(it.id, base))}">${escHtml(it.label)}</a>`)
    .join("");

  return `<footer class="site-footer">`
    + `<div class="footer-inner">`
    + `<div class="footer-family"><strong>${escHtml(productName)}</strong><span class="family-sep">·</span>${suiteHtml}<span class="family-sep">·</span><span>${escHtml(zeroClaim)}</span></div>`
    + `<div class="footer-links">${linkHtml}</div>`
    + `</div></footer>`;
}

/**
 * Generates canonical Schema.org SoftwareApplication JSON-LD for any Kova flagship route.
 */
export function buildSoftwareJsonLd(spec, route) {
  const baseDomain = String(spec.domain_base || "").replace(/\/+$/, "");
  const canonical = route.id === "home" ? `${baseDomain}/` : `${baseDomain}/${route.id}/`;
  const offers = (spec.tiers || []).map((tier) => {
    const offer = {
      "@type": "Offer",
      name: tier.name_en || tier.name || tier.id,
      price: String(tier.price_usd ?? 0),
      priceCurrency: "USD",
    };
    if (tier.billing_iso) offer.billingIncrement = tier.billing_iso;
    return offer;
  });
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: spec.product_name,
    brand: { "@type": "Brand", name: "Kova" },
    applicationCategory: spec.application_category || "UtilitiesApplication",
    operatingSystem: "Web Browser (Windows, macOS, Linux, iOS, iPadOS, Android)",
    inLanguage: ["en", "zh-CN"],
    url: canonical,
    description: route.desc_en || spec.tagline_en || "",
    featureList: (spec.tools || []).map((tl) => `${tl.name_en}: ${tl.short_en}`),
    offers,
  };
}

/**
 * Generates canonical KOVA_BRANDED_HOUSE_PRICING_SSOT_V1 pricing.json payload.
 */
export function buildPricingJson(spec) {
  return {
    schema: "KOVA_BRANDED_HOUSE_PRICING_SSOT_V1",
    master_brand: "Kova",
    product: spec.product_name,
    product_slug: spec.product_slug,
    category_id: spec.category_id,
    archetype: spec.archetype,
    sibling_suite: ["Kova PDF", "Kova Cut", "Kova Paper", spec.product_name].filter((v, i, a) => a.indexOf(v) === i),
    tool_count: (spec.tools || []).length,
    industrial_engines: (spec.engines || []).map((e) => e.label || e.name),
    currency: "USD",
    business_model: "freemium_saas_subscription_with_signed_license_entitlement",
    checkout_channels: {
      pro_creem: spec.checkout.pro_creem,
      team_creem: spec.checkout.team_creem,
      cn_afdian: spec.checkout.cn_afdian,
    },
    tiers: (spec.tiers || []).map((tier) => ({
      id: tier.id,
      name: tier.name_en || tier.name,
      price_usd: Number(tier.price_usd ?? 0),
      billing: tier.billing || "annual",
      upload_bytes: 0,
    })),
  };
}

export const DOWNLOAD_REVOKE_DELAY_MS = 15000;

/**
 * Safe Blob Download Primitive (15s Blob URL TTL + DOM-attached hidden anchor).
 * Prevents Chrome/Edge/Windows Defender scan races from prematurely revoking Blob URLs.
 */
export function downloadBlob(blob, filename, revokeDelayMs = DOWNLOAD_REVOKE_DELAY_MS) {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, Math.max(DOWNLOAD_REVOKE_DELAY_MS, Number(revokeDelayMs) || 0));
  return true;
}

export function downloadBytes(bytes, filename, mime = "application/octet-stream", revokeDelayMs = DOWNLOAD_REVOKE_DELAY_MS) {
  return downloadBlob(new Blob([bytes], { type: mime }), filename, revokeDelayMs);
}

export function downloadText(content, filename, mime = "text/plain;charset=utf-8", revokeDelayMs = DOWNLOAD_REVOKE_DELAY_MS) {
  return downloadBlob(new Blob([content], { type: mime }), filename, revokeDelayMs);
}
