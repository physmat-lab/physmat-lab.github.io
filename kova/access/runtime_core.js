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
    const label = currentLang === "zh" ? "EN" : "ZH";
    const aria = currentLang === "zh" ? "Switch interface to English" : "Switch interface to Simplified Chinese";
    return `<button type="button" class="lang-toggle-btn" id="${escHtml(id)}" data-kova-lang-toggle aria-label="${escHtml(aria)}">${escHtml(label)}</button>`;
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
    + `<a class="${escHtml(primaryClass)}" href="${escHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-role="${escHtml(tierRole)}_primary" data-checkout-channel="${primaryChannel}">${escHtml(primaryLabel)}</a>`
    + `<a class="btn-link-alt" href="${escHtml(altUrl)}" target="_blank" rel="noopener noreferrer" data-checkout-role="${escHtml(tierRole)}_alt" data-checkout-channel="${altChannel}">${escHtml(altLabel)}</a>`
    + `</div>`;
}

/**
 * Deterministic Offline License Key Verifier (0 outbound bytes, XSS-immune).
 * Default format: KOVA-(PRO|PASS|TEAM|LAB)-XXXX-XXXX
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
  if (!m) {
    return {
      valid: false,
      code: "",
      reasonCode: "FORMAT_MISMATCH",
      reason: `Expected ${safePrefix}-PRO-XXXX-XXXX or ${safePrefix}-PASS-XXXX-XXXX`,
    };
  }
  const tierMap = {
    PRO: productName,
    PASS: "Kova Pass (All-Access Suite)",
    TEAM: `${productName} Team`,
    LAB: `${productName} Lab`,
  };
  return { valid: true, tier: tierMap[m[1]] || productName, tierCode: m[1], code: upper };
}

/**
 * Renders the Offline License Activator section HTML.
 */
export function renderLicenseActivatorHtml(opts = {}) {
  const { lang = "en", productName = "Kova Pro" } = opts || {};
  const zh = String(lang).toLowerCase().startsWith("zh");
  const title = zh ? "已有离线授权码？在此本机验证" : "Already have a license key? Verify offline";
  const lead = zh
    ? `授权码仅保存在当前浏览器本地存储，核验过程 0 字节联网外发。尚未购买 ${productName}？直接点击上方卡片一键前往结账页。`
    : `Keys are verified offline and stored locally in this browser with 0 bytes sent to any server. Need ${productName}? Use the direct checkout buttons above.`;
  const lbl = zh ? "离线授权码" : "Offline License Key";
  const ph = "KOVA-PRO-XXXX-XXXX";
  const btn = zh ? "本机核验并保存" : "Verify Locally";

  return `<section class="license-box" id="license-activate" aria-labelledby="lic-heading">`
    + `<div class="license-box-head"><h2 id="lic-heading">${escHtml(title)}</h2><p>${escHtml(lead)}</p></div>`
    + `<div class="license-box-row">`
    + `<div class="field"><label for="lic-input">${escHtml(lbl)}</label>`
    + `<input type="text" id="lic-input" aria-label="${escHtml(lbl)}" class="mono-data" placeholder="${escHtml(ph)}" autocomplete="off" spellcheck="false" maxlength="48"/></div>`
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
      ? "请输入 KOVA-PRO-XXXX-XXXX 格式授权码，或通过下方直达通道立即获取："
      : "授权码格式无效（示例：KOVA-PRO-XXXX-XXXX），请核对或通过下方官方通道购买：")
    : (reasonCode === "EMPTY_KEY"
      ? "Enter a KOVA-PRO-XXXX-XXXX license key, or purchase instantly via official checkout:"
      : "Invalid key format (expected KOVA-PRO-XXXX-XXXX). Purchase a real license via official checkout:");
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
 * Binds Offline License Activator DOM state machine with corrupt-storage tolerance & 0-XSS guarantee.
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
  } = opts || {};

  if (typeof document === "undefined") return { renderSaved: () => {}, verify: () => null };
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
    const suffix = zh ? "0 字节联网外发" : "Verified offline · 0 B sent";
    outEl.innerHTML = `<div class="notice-bar ok" data-license-state="active">${escHtml(prefix)}<strong>${escHtml(saved.tier)}</strong> (${escHtml(saved.code)}) · ${escHtml(suffix)}</div>`;
  };

  const runVerify = () => {
    if (!outEl) return null;
    const res = verifyKovaLicenseKey(inputEl ? inputEl.value : "", { productName });
    const lang = getLang();
    const zh = String(lang).toLowerCase().startsWith("zh");
    if (res.valid) {
      safeSetJson(storageKey, { tier: res.tier, code: res.code, activatedAt: new Date().toISOString() }, storage);
      const prefix = zh ? "已成功写入本机授权：" : "Activated locally: ";
      const suffix = zh ? "离线验真通过" : "Offline check passed";
      outEl.innerHTML = `<div class="notice-bar ok" data-license-state="active">${escHtml(prefix)}<strong>${escHtml(res.tier)}</strong> (${escHtml(res.code)}) · ${escHtml(suffix)}</div>`;
    } else {
      outEl.innerHTML = buildInvalidLicenseFeedbackHtml({ lang, reasonCode: res.reasonCode, creemUrl, afdianUrl });
    }
    return res;
  };

  renderSaved();
  if (btnEl) btnEl.addEventListener("click", runVerify);
  if (inputEl) {
    inputEl.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        runVerify();
      }
    });
  }
  return { renderSaved, verify: runVerify };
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
