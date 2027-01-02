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
export const LEGACY_KOVA_KEY_RX = /^KOVA-(PRO|PASS|TEAM|LAB)-([A-Z0-9]{4})-([A-Z0-9]{4})$/;

export const KOVA_ED25519_PUBKEY_HEX = "bc227ca2ad9e6d955812e01a7383dcf69caf93cf963ce1ecaabcae5843921f94";

export const KOVA_ROLE_SUITE_MEMBERS = Object.freeze({
  kova_docs_business: Object.freeze(["kova_pdf", "kova_paper", "kova_bill", "kova_menu", "kova_diff", "kova_clean"]),
  kova_media_optics: Object.freeze(["kova_color", "kova_press", "kova_astro", "kova_optics", "kova_sub", "kova_audio"]),
  kova_workshop_quant: Object.freeze(["kova_cut", "kova_risk", "kova_vector"]),
  kova_enterprise_compliance_silicon: Object.freeze(["kova_invoice", "kova_sbom", "kova_access", "kova_silicon", "kova_can"]),
});

const _verifiedCertMemo = new Map();

function normalizeKovaAppId(rawAppId) {
  const s = String(rawAppId ?? "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (!s || s === "kova_app" || s === "kova") return "";
  return s.startsWith("kova_") ? s : `kova_${s}`;
}

export function isScopeAuthorizedForApp(scope, appId) {
  if (!Array.isArray(scope) || scope.length === 0) return false;
  const list = scope.map((s) => String(s ?? "").trim().toLowerCase()).filter(Boolean);
  if (list.includes("kova_all20")) return true;
  const target = normalizeKovaAppId(appId);
  if (!target) return false;
  if (list.includes(target)) return true;
  for (const item of list) {
    const members = KOVA_ROLE_SUITE_MEMBERS[item];
    if (Array.isArray(members) && members.includes(target)) return true;
  }
  return false;
}

function computeScopeLevel(scope) {
  const list = Array.isArray(scope) ? scope.map((s) => String(s ?? "").trim().toLowerCase()).filter(Boolean) : [];
  if (list.includes("kova_all20")) return "all20";
  if (list.some((s) => s.startsWith("kova_") && Object.prototype.hasOwnProperty.call(KOVA_ROLE_SUITE_MEMBERS, s))) {
    return "suite";
  }
  return "single";
}

function hexToBytes(hex) {
  const clean = String(hex ?? "").trim();
  if (!/^[0-9a-fA-F]{64}$/.test(clean)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function decodeBase64Url(b64u) {
  if (typeof b64u !== "string" || !b64u || !/^[A-Za-z0-9_-]+={0,2}$/.test(b64u)) {
    throw new Error("INVALID_BASE64URL");
  }
  const padLen = (4 - (b64u.length % 4)) % 4;
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function parseUnverifiedKva1Payload(rawCert) {
  const clean = String(rawCert ?? "").trim();
  if (!clean.startsWith("KVA1.") || clean.length > 4096) return null;
  const parts = clean.split(".");
  if (parts.length !== 3 || parts[0] !== "KVA1" || !parts[1] || !parts[2]) return null;
  try {
    const payloadBytes = decodeBase64Url(parts[1]);
    const sigBytes = decodeBase64Url(parts[2]);
    if (sigBytes.length !== 64) return null;
    const payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(payloadBytes));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
    return { cleanCert: clean, payloadBytes, sigBytes, payload };
  } catch {
    return null;
  }
}

/**
 * Cryptographic Ed25519 offline certificate verifier (0 external dependencies).
 * Accepts KVA1.<base64url(canonical_json_payload)>.<base64url(64B_ed25519_sig)>.
 */
export async function verifySignedKovaCert(rawCert, options = {}) {
  const {
    appId = "",
    pubkeyHex = KOVA_ED25519_PUBKEY_HEX,
    nowMs = Date.now(),
  } = options || {};

  const cleanCert = String(rawCert ?? "").trim();
  if (!cleanCert) {
    return { valid: false, code: "", reasonCode: "EMPTY_KEY", reason: "License certificate is empty." };
  }
  if (cleanCert.length > 4096 || /[<>'"`&]/.test(cleanCert)) {
    return { valid: false, code: "", reasonCode: "INVALID_CHARS", reason: "License certificate contains disallowed characters." };
  }
  const parts = cleanCert.split(".");
  if (parts.length !== 3 || parts[0] !== "KVA1" || !parts[1] || !parts[2]) {
    return { valid: false, code: "", reasonCode: "FORMAT_MISMATCH", reason: "Expected KVA1.<payload>.<sig> certificate." };
  }

  const parsed = parseUnverifiedKva1Payload(cleanCert);
  if (!parsed) {
    return { valid: false, code: "", reasonCode: "INVALID_CERT_ENCODING", reason: "Malformed KVA1 certificate encoding or signature length." };
  }
  const { payloadBytes, sigBytes, payload } = parsed;

  let nonZero = 0;
  for (let i = 0; i < sigBytes.length; i++) {
    if (sigBytes[i] !== 0) nonZero++;
  }
  if (nonZero < 16) {
    return { valid: false, code: "", reasonCode: "INVALID_SIGNATURE", reason: "Degenerate Ed25519 signature." };
  }

  const pubBytes = hexToBytes(pubkeyHex);
  if (!pubBytes) {
    return { valid: false, code: "", reasonCode: "INVALID_PUBKEY", reason: "Invalid Ed25519 public key." };
  }

  const subtle = typeof globalThis !== "undefined" ? globalThis.crypto?.subtle : null;
  if (!subtle || typeof subtle.importKey !== "function" || typeof subtle.verify !== "function") {
    return { valid: false, code: "", reasonCode: "CRYPTO_UNAVAILABLE", reason: "WebCrypto Ed25519 is unavailable." };
  }

  let sigOk = false;
  try {
    const key = await subtle.importKey("raw", pubBytes, { name: "Ed25519" }, false, ["verify"]);
    sigOk = await subtle.verify("Ed25519", key, sigBytes, payloadBytes);
  } catch {
    sigOk = false;
  }
  if (!sigOk) {
    return { valid: false, code: "", reasonCode: "INVALID_SIGNATURE", reason: "Ed25519 signature verification failed." };
  }

  if (payload.exp !== undefined && payload.exp !== null) {
    const expNum = Number(payload.exp);
    if (!Number.isFinite(expNum) || expNum < 0) {
      return { valid: false, code: "", reasonCode: "INVALID_CERT_PAYLOAD", reason: "Invalid expiry timestamp." };
    }
    if (expNum > 0 && expNum * 1000 <= nowMs) {
      return { valid: false, code: "", reasonCode: "LICENSE_EXPIRED", reason: "License certificate has expired." };
    }
  }

  const scope = Array.isArray(payload.scope)
    ? payload.scope.map((s) => String(s ?? "").trim()).filter(Boolean)
    : [];
  if (!isScopeAuthorizedForApp(scope, appId)) {
    return {
      valid: false,
      code: "",
      reasonCode: "SCOPE_MISMATCH",
      reason: `Certificate scope [${scope.join(", ")}] does not authorize ${appId || "this app"}.`,
    };
  }

  const code = String(payload.code || "").trim();
  if (!code) {
    return { valid: false, code: "", reasonCode: "INVALID_CERT_PAYLOAD", reason: "Certificate payload missing license code." };
  }

  const expVal = Number(payload.exp || 0);
  const scopeLevel = computeScopeLevel(scope);
  _verifiedCertMemo.set(`${cleanCert}|${String(pubkeyHex).toLowerCase()}`, true);

  return {
    valid: true,
    code,
    tier: String(payload.tier || "Kova Pro"),
    scope,
    scopeLevel,
    expiresAtUtc: expVal > 0 ? new Date(expVal * 1000).toISOString() : null,
    kind: String(payload.kind || "paid"),
    signedCert: cleanCert,
    format: "ed25519_cert",
  };
}

/**
 * Legacy synchronous license regex helper — STRICTLY HARDENED.
 * Rejects empty, XSS, and deprecated regex-only KOVA-PRO-... keys with valid: false.
 * Always use verifySignedKovaCert() or verifyKovaLicenseOnline() for real entitlement checks.
 */
export function verifyKovaLicenseKey(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return { valid: false, code: "", reasonCode: "EMPTY_KEY", reason: "License key is empty." };
  }
  if (trimmed.length > 4096 || /[<>'"`&]/.test(trimmed)) {
    return { valid: false, code: "", reasonCode: "INVALID_CHARS", reason: "License key contains disallowed characters." };
  }
  if (trimmed.startsWith("KVA1.")) {
    return {
      valid: false,
      code: "",
      reasonCode: "CRYPTO_VERIFY_REQUIRED",
      reason: "Signed KVA1 certificate requires async Ed25519 verification.",
    };
  }
  return {
    valid: false,
    code: "",
    reasonCode: "ONLINE_VERIFICATION_REQUIRED",
    reason: "Order keys require online verification; offline activation requires a signed KVA1. certificate.",
  };
}

/**
 * Explicit user-triggered license verification:
 * - KVA1.* certificates: strictly verified offline via Ed25519 WebCrypto + expiry + SKU scope;
 *   when online, opportunistically checks /v1/license/verify for revocation (403 REVOKED blocks,
 *   while offline network failure or 404 still honors a valid Ed25519 signed gift/offline cert).
 * - Bare order keys (KVA-/KST-/LIC-/PML-... or legacy KOVA-...): NEVER accepted locally!
 *   Must pass GET /v1/license/verify?code=...&app=<appId> with allowed_apps covering appId.
 */
export async function verifyKovaLicenseOnline(raw, options = {}) {
  const {
    appId = "",
    productName = "Kova Pro",
    pubkeyHex = KOVA_ED25519_PUBKEY_HEX,
    timeoutMs = 4500,
    nowMs = Date.now(),
    fetchImpl = typeof fetch === "function" ? fetch : null,
  } = options || {};

  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return { valid: false, code: "", reasonCode: "EMPTY_KEY", reason: "License key is empty." };
  }
  if (trimmed.length > 4096 || /[<>'"`&]/.test(trimmed)) {
    return { valid: false, code: "", reasonCode: "INVALID_CHARS", reason: "License key contains disallowed characters." };
  }

  const normAppId = normalizeKovaAppId(appId);

  if (trimmed.startsWith("KVA1.")) {
    const certRes = await verifySignedKovaCert(trimmed, { appId: normAppId || appId, pubkeyHex, nowMs });
    if (!certRes.valid) return certRes;

    if (!fetchImpl) {
      return { ...certRes, verifiedVia: "offline_cert" };
    }
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ac ? setTimeout(() => { try { ac.abort(); } catch {} }, timeoutMs) : null;
    try {
      const qs = new URLSearchParams({ code: certRes.code });
      if (normAppId) qs.set("app", normAppId);
      const resp = await fetchImpl(`${LICENSE_VERIFY_ENDPOINT}?${qs.toString()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: ac ? ac.signal : undefined,
      });
      const data = await resp.json().catch(() => null);
      if (resp.status === 403) {
        const r = String(data?.reason || data?.error || "").toLowerCase();
        if (r === "scope_mismatch") {
          return { valid: false, code: "", reasonCode: "SCOPE_MISMATCH", reason: "License scope mismatch." };
        }
        return { valid: false, code: "", reasonCode: "LICENSE_REVOKED", reason: "License has been revoked or refunded." };
      }
      if (resp.ok && data) {
        if (data.valid === false || data.ok === false) {
          const r = String(data.reason || data.status || "").toLowerCase();
          if (r === "revoked" || String(data.status || "").toUpperCase() === "REVOKED") {
            return { valid: false, code: "", reasonCode: "LICENSE_REVOKED", reason: "License has been revoked or refunded." };
          }
          if (r === "expired" || String(data.status || "").toUpperCase() === "EXPIRED") {
            return { valid: false, code: "", reasonCode: "LICENSE_EXPIRED", reason: "License has expired." };
          }
          return { valid: false, code: "", reasonCode: "REMOTE_REJECTED", reason: String(data.reason || data.error || "License rejected.") };
        }
        if (data.valid === true || data.ok === true) {
          if (Array.isArray(data.allowed_apps) && !isScopeAuthorizedForApp(data.allowed_apps, normAppId || appId)) {
            return { valid: false, code: "", reasonCode: "SCOPE_MISMATCH", reason: "License scope does not cover this app." };
          }
          return { ...certRes, verifiedVia: "online" };
        }
      }
      return { ...certRes, verifiedVia: "offline_cert" };
    } catch {
      return { ...certRes, verifiedVia: "offline_cert" };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  if (trimmed.length > 128) {
    return { valid: false, code: "", reasonCode: "FORMAT_MISMATCH", reason: "Unrecognized license key length." };
  }
  const upper = trimmed.toUpperCase();
  if (!BACKEND_ISSUED_KEY_RX.test(upper) && !LEGACY_KOVA_KEY_RX.test(upper)) {
    return {
      valid: false,
      code: "",
      reasonCode: "FORMAT_MISMATCH",
      reason: "Expected KVA1. offline certificate or KVA-/KST-/LIC-/PML- order key.",
    };
  }

  if (!fetchImpl) {
    return {
      valid: false,
      code: "",
      reasonCode: "OFFLINE_REQUIRES_SIGNED_CERT",
      reason: "Online verification required for order keys; paste a signed KVA1. certificate when offline.",
    };
  }

  const ac = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ac ? setTimeout(() => { try { ac.abort(); } catch {} }, timeoutMs) : null;
  try {
    const qs = new URLSearchParams({ code: upper });
    if (normAppId) qs.set("app", normAppId);
    const resp = await fetchImpl(`${LICENSE_VERIFY_ENDPOINT}?${qs.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: ac ? ac.signal : undefined,
    });
    const data = await resp.json().catch(() => null);

    if (resp.status === 404) {
      return { valid: false, code: "", reasonCode: "NOT_FOUND", reason: "License key not found." };
    }
    if (resp.status === 403) {
      const r = String(data?.reason || data?.error || "").toLowerCase();
      if (r === "scope_mismatch") {
        return { valid: false, code: "", reasonCode: "SCOPE_MISMATCH", reason: "License does not authorize this application." };
      }
      return { valid: false, code: "", reasonCode: "LICENSE_REVOKED", reason: "License has been revoked or refunded." };
    }
    if (resp.status === 200 && data) {
      if (data.valid === false || data.ok === false) {
        return {
          valid: false,
          code: "",
          reasonCode: "REMOTE_REJECTED",
          remoteReason: String(data.reason || data.status || ""),
          reason: String(data.reason || data.error || "License key rejected by server."),
        };
      }
      if (data.valid === true || data.ok === true) {
        const allowedApps = Array.isArray(data.allowed_apps)
          ? data.allowed_apps.map((x) => String(x ?? "").trim()).filter(Boolean)
          : (Array.isArray(data.scope) ? data.scope.map((x) => String(x ?? "").trim()).filter(Boolean) : []);
        if (!isScopeAuthorizedForApp(allowedApps, normAppId || appId)) {
          return {
            valid: false,
            code: "",
            reasonCode: "SCOPE_MISMATCH",
            reason: "License allowed_apps does not authorize this application.",
          };
        }
        const expiresAtUtc = data.expires_at_utc || null;
        if (expiresAtUtc) {
          const expMs = Date.parse(expiresAtUtc);
          if (Number.isFinite(expMs) && expMs <= nowMs) {
            return { valid: false, code: "", reasonCode: "LICENSE_EXPIRED", reason: "License has expired." };
          }
        }
        const signedCert = typeof data.signed_cert === "string" ? data.signed_cert.trim() : "";
        if (signedCert) {
          const certCheck = await verifySignedKovaCert(signedCert, { appId: normAppId || appId, pubkeyHex, nowMs });
          if (!certCheck.valid) return certCheck;
        }
        return {
          valid: true,
          code: String(data.code || upper),
          tier: String(data.tier || productName),
          scope: allowedApps,
          scopeLevel: String(data.scope_level || computeScopeLevel(allowedApps)),
          expiresAtUtc,
          signedCert,
          verifiedVia: "online",
        };
      }
    }
    if (resp.status >= 500) {
      return {
        valid: false,
        code: "",
        reasonCode: "OFFLINE_REQUIRES_SIGNED_CERT",
        reason: "License verification server unavailable; paste a signed KVA1. certificate when offline.",
      };
    }
    return {
      valid: false,
      code: "",
      reasonCode: "REMOTE_REJECTED",
      reason: String(data?.reason || data?.error || `Verification failed (HTTP ${resp.status}).`),
    };
  } catch {
    return {
      valid: false,
      code: "",
      reasonCode: "OFFLINE_REQUIRES_SIGNED_CERT",
      reason: "Network unreachable; connect once to verify order key or paste a signed KVA1. offline certificate.",
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function buildLicenseStorageRecord(res) {
  return {
    tier: String(res.tier || "Kova Pro"),
    code: String(res.code || ""),
    scope: Array.isArray(res.scope) ? res.scope : [],
    scopeLevel: String(res.scopeLevel || computeScopeLevel(res.scope)),
    expiresAtUtc: res.expiresAtUtc || null,
    signedCert: typeof res.signedCert === "string" ? res.signedCert : "",
    verifiedVia: res.verifiedVia || (res.signedCert ? "offline_cert" : "online"),
    activatedAt: new Date().toISOString(),
  };
}

function isOnlineRecordStructurallyUnlocked(obj, appId, nowMs) {
  if (!obj || typeof obj !== "object") return false;
  if (typeof obj.code !== "string" || !obj.code.trim() || typeof obj.tier !== "string" || !obj.tier.trim()) return false;
  if (obj.verifiedVia !== "online") return false;
  if (!Array.isArray(obj.scope) || !isScopeAuthorizedForApp(obj.scope, appId)) return false;
  if (obj.expiresAtUtc) {
    const expMs = Date.parse(obj.expiresAtUtc);
    if (!Number.isFinite(expMs) || expMs <= nowMs) return false;
  }
  return true;
}

export async function verifySavedKovaRecord(obj, options = {}) {
  const {
    appId = "",
    pubkeyHex = KOVA_ED25519_PUBKEY_HEX,
    nowMs = Date.now(),
  } = options || {};
  if (!obj || typeof obj !== "object" || typeof obj.code !== "string" || typeof obj.tier !== "string") return false;
  if (obj.expiresAtUtc) {
    const expMs = Date.parse(obj.expiresAtUtc);
    if (!Number.isFinite(expMs) || expMs <= nowMs) return false;
  }
  if (typeof obj.signedCert === "string" && obj.signedCert.trim().startsWith("KVA1.")) {
    const certRes = await verifySignedKovaCert(obj.signedCert, { appId, pubkeyHex, nowMs });
    return certRes.valid;
  }
  return isOnlineRecordStructurallyUnlocked(obj, appId, nowMs);
}

/**
 * Renders the Offline License Activator section HTML.
 */
export function renderLicenseActivatorHtml(opts = {}) {
  const { lang = "en" } = opts || {};
  const zh = String(lang).toLowerCase().startsWith("zh");
  const title = zh ? "已有授权码？立即激活 Pro" : "Already have a license key? Activate Pro";
  const lead = zh
    ? `支持 KVA-/PML-/LIC- 订单激活码（在线验真）或 KVA1. Ed25519 签章离线签证（纯断网可用），工具处理文件全程 0 字节外发。`
    : `Supports KVA-/PML-/LIC- order keys (verified online) and signed KVA1. Ed25519 offline certificates. File processing stays 100% local (0 B uploaded).`;
  const lbl = zh ? "授权激活码 / 离线签证" : "License Key or KVA1. Certificate";
  const ph = "KVA-... or KVA1.<signed-cert>";
  const btn = zh ? "激活并保存" : "Activate Key";

  return `<section class="license-box" id="license-activate" aria-labelledby="lic-heading">`
    + `<div class="license-box-head"><h2 id="lic-heading">${escHtml(title)}</h2><p>${escHtml(lead)}</p></div>`
    + `<div class="license-box-row">`
    + `<div class="field"><label for="lic-input">${escHtml(lbl)}</label>`
    + `<input type="text" id="lic-input" aria-label="${escHtml(lbl)}" class="mono-data" placeholder="${escHtml(ph)}" autocomplete="off" spellcheck="false" maxlength="2048"/></div>`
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
      ? "请输入 KVA-... 订单码或 KVA1. 签章离线签证，或通过下方直达通道立即获取："
      : reasonCode === "LICENSE_REVOKED" || reasonCode === "REMOTE_REJECTED"
        ? "该授权码已失效、过期或已退款吊销，请核对订单或重新开通："
        : reasonCode === "NOT_FOUND"
          ? "未查询到该授权订单码，请核对输入或通过下方官方通道购买："
          : reasonCode === "SCOPE_MISMATCH"
            ? "该授权签证未覆盖当前工具应用（请核对套装或单品作用域）："
            : reasonCode === "LICENSE_EXPIRED"
              ? "该授权签证已过期，请续期或重新开通："
              : reasonCode === "OFFLINE_REQUIRES_SIGNED_CERT"
                ? "当前处于离线或无法连接校验服务器，普通订单码需联网激活一次，或直接粘贴 KVA1. 离线签章签证："
                : "授权码或 Ed25519 签章校验未通过，请核对输入或通过下方官方通道购买：")
    : (reasonCode === "EMPTY_KEY"
      ? "Enter a KVA-... order key or KVA1. signed offline certificate, or purchase via official checkout:"
      : reasonCode === "LICENSE_REVOKED" || reasonCode === "REMOTE_REJECTED"
        ? "This license key is revoked, expired, or invalid. Purchase an active license below:"
        : reasonCode === "NOT_FOUND"
          ? "License key was not found. Please check your key or purchase via official checkout:"
          : reasonCode === "SCOPE_MISMATCH"
            ? "This license does not cover the current application. Check your suite scope or upgrade below:"
            : reasonCode === "LICENSE_EXPIRED"
              ? "This license certificate has expired. Renew or purchase below:"
              : reasonCode === "OFFLINE_REQUIRES_SIGNED_CERT"
                ? "Offline mode: order keys require one-time online activation, or paste a signed KVA1. offline certificate:"
                : "Invalid license key or Ed25519 signature check failed. Purchase a real license via official checkout:");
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
 * Binds License Activator DOM state machine with Ed25519 offline cert verification + strict online check & 0-XSS guarantee.
 */
export function bindLicenseActivator(opts = {}) {
  const {
    appId = "",
    storageKey = "kova_license_v1",
    productName = "Kova Pro",
    pubkeyHex = KOVA_ED25519_PUBKEY_HEX,
    creemUrl = "",
    afdianUrl = "",
    getLang = () => "en",
    inputId = "lic-input",
    buttonId = "btn-lic-check",
    outputId = "lic-result",
    storage = null,
    onActivated = null,
  } = opts || {};

  const resolvedAppId = normalizeKovaAppId(appId || String(storageKey || "").replace(/_license_v1$/i, ""));

  if (typeof document === "undefined") return { renderSaved: async () => {}, verify: async () => null };
  const inputEl = document.getElementById(inputId);
  const btnEl = document.getElementById(buttonId);
  const outEl = document.getElementById(outputId);

  const renderSaved = async () => {
    if (!outEl) return;
    const candidateKeys = [storageKey, "kova_suite_license_v1"];
    let validSaved = null;
    for (const k of candidateKeys) {
      const candidate = safeGetJson(k, null, { storage, purgeCorrupt: true });
      if (!candidate) continue;
      if (await verifySavedKovaRecord(candidate, { appId: resolvedAppId, pubkeyHex })) {
        validSaved = candidate;
        break;
      }
      if (k === storageKey) {
        try { (storage || globalThis.localStorage)?.removeItem(k); } catch {}
      }
    }
    if (!validSaved) return;
    const zh = String(getLang()).toLowerCase().startsWith("zh");
    const prefix = zh ? "已激活本机授权：" : "Active local license: ";
    const suffix = zh ? "本地已解锁无限制处理" : "Unlocked locally · 0 B file upload";
    outEl.innerHTML = `<div class="notice-bar ok" data-license-state="active">${escHtml(prefix)}<strong>${escHtml(validSaved.tier)}</strong> (${escHtml(validSaved.code)}) · ${escHtml(suffix)}</div>`;
  };

  const runVerify = async () => {
    if (!outEl) return null;
    if (btnEl) btnEl.disabled = true;
    try {
      const res = await verifyKovaLicenseOnline(inputEl ? inputEl.value : "", {
        appId: resolvedAppId,
        productName,
        pubkeyHex,
      });
      const lang = getLang();
      const zh = String(lang).toLowerCase().startsWith("zh");
      if (res.valid) {
        const record = buildLicenseStorageRecord(res);
        safeSetJson(storageKey, record, storage);
        if (res.scopeLevel === "all20" || res.scopeLevel === "suite") {
          safeSetJson("kova_suite_license_v1", record, storage);
        }
        const prefix = zh ? "已成功激活并写入本机授权：" : "Activated locally: ";
        const suffix = res.verifiedVia === "online"
          ? (zh ? "云端验真通过" : "Verified online")
          : (zh ? "Ed25519 离线签章核验通过" : "Ed25519 offline cert verified");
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

  void renderSaved();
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
 * Zero outbound network requests during free task execution; activates Pro/Team locally via verified license.
 */
export function createKovaQuotaGuard(opts = {}) {
  const {
    appId = "kova_app",
    productName = "Kova Pro",
    pubkeyHex = KOVA_ED25519_PUBKEY_HEX,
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

  const safeId = normalizeKovaAppId(appId) || String(appId || "kova_app").replace(/[^a-z0-9_]/gi, "_").toLowerCase();
  const quotaKey = `kova_daily_quota_v1_${safeId}`;
  const appLicKey = `${safeId}_license_v1`;
  const MODAL_ID = "kova-quota-paywall-modal";
  const STYLE_ID = "kova-quota-paywall-style";
  const normalizedPub = String(pubkeyHex || KOVA_ED25519_PUBKEY_HEX).toLowerCase();

  const todayKey = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const isRecordValidSync = (obj, nowMs) => {
    if (!obj || typeof obj !== "object" || typeof obj.code !== "string" || typeof obj.tier !== "string") return false;
    if (obj.expiresAtUtc) {
      const expMs = Date.parse(obj.expiresAtUtc);
      if (!Number.isFinite(expMs) || expMs <= nowMs) return false;
    }
    if (typeof obj.signedCert === "string" && obj.signedCert.trim().startsWith("KVA1.")) {
      const clean = obj.signedCert.trim();
      const memoKey = `${clean}|${normalizedPub}`;
      if (_verifiedCertMemo.get(memoKey) !== true) return false;
      const parsed = parseUnverifiedKva1Payload(clean);
      if (!parsed) return false;
      const p = parsed.payload;
      if (p.exp !== undefined && p.exp !== null && Number(p.exp) > 0 && Number(p.exp) * 1000 <= nowMs) return false;
      return isScopeAuthorizedForApp(p.scope, safeId);
    }
    return isOnlineRecordStructurallyUnlocked(obj, safeId, nowMs);
  };

  const refreshStoredCertsAsync = async () => {
    const nowMs = Date.now();
    const keys = [appLicKey, "kova_suite_license_v1", "kova_license_v1"];
    let anyValid = false;
    for (const k of keys) {
      const saved = safeGetJson(k, null, { storage, purgeCorrupt: false });
      if (!saved) continue;
      if (typeof saved.signedCert === "string" && saved.signedCert.trim().startsWith("KVA1.")) {
        const res = await verifySignedKovaCert(saved.signedCert, { appId: safeId, pubkeyHex, nowMs });
        if (res.valid) {
          anyValid = true;
        } else if (k === appLicKey || res.reasonCode === "INVALID_SIGNATURE" || res.reasonCode === "LICENSE_EXPIRED") {
          try { (storage || globalThis.localStorage)?.removeItem(k); } catch {}
        }
      } else if (isOnlineRecordStructurallyUnlocked(saved, safeId, nowMs)) {
        anyValid = true;
      } else if (k === appLicKey) {
        try { (storage || globalThis.localStorage)?.removeItem(k); } catch {}
      }
    }
    return anyValid;
  };

  void refreshStoredCertsAsync();

  const isLicensed = () => {
    const nowMs = Date.now();
    const keys = [appLicKey, "kova_suite_license_v1", "kova_license_v1"];
    for (const k of keys) {
      const saved = safeGetJson(k, null, { storage, purgeCorrupt: false });
      if (saved && isRecordValidSync(saved, nowMs)) return true;
    }
    return false;
  };

  const isUnlocked = async () => {
    await refreshStoredCertsAsync();
    return isLicensed();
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
          <div style="font-size:12.5px;font-weight:600;color:#334155;">${escHtml(zh ? "已有激活码？输入立即解锁无限额度" : "Already purchased? Enter license key or KVA1. cert to unlock")}</div>
          <div class="kqg-lic-row">
            <input type="text" class="kqg-in" id="kqg-lic-input" placeholder="KVA-... or KVA1.<signed-cert>" autocomplete="off" spellcheck="false" maxlength="2048"/>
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
        const res = await verifyKovaLicenseOnline(licIn ? licIn.value : "", {
          appId: safeId,
          productName,
          pubkeyHex,
        });
        if (res.valid) {
          const rec = buildLicenseStorageRecord(res);
          safeSetJson(appLicKey, rec, storage);
          if (res.scopeLevel === "all20" || res.scopeLevel === "suite") {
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
          licMsg.textContent = zh
            ? (res.reasonCode === "SCOPE_MISMATCH"
              ? "该授权未包含当前工具作用域，请核对套装或购买对应版本。"
              : res.reasonCode === "OFFLINE_REQUIRES_SIGNED_CERT"
                ? "离线状态请粘贴 KVA1. 签章签证，或联网核验订单码。"
                : "授权码无效、已过期或已吊销，请核对或点击上方按钮购买。")
            : (res.reasonCode === "SCOPE_MISMATCH"
              ? "This license scope does not cover the current app."
              : res.reasonCode === "OFFLINE_REQUIRES_SIGNED_CERT"
                ? "Offline mode requires a signed KVA1. certificate, or go online to verify an order key."
                : "Invalid, expired, or revoked key. Please check or purchase above.");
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
    isUnlocked,
    getStatus,
    consume,
    openUpgradeModal,
    closeUpgradeModal,
  };
}

const QUOTA_GATE_EXCLUDE_RX = /(?:^|[-_])(lang|drawer|lic|sec-verify|sec-probe|privacy-check|menu|reset|clear|sample|toggle|tab|filter|preset|theme|reseed|close|cancel|back|nav|switch|choose|upload|browse|load|pick|enter|open|launch|zoom|prev|next|undo|redo|swap|page|sort|play|stop|pause|ab|night-red|copy-prov|copy-share|jump|hold-bypass|plates-all|only-pii|set-baseline|upload-baseline|hero-load)(?:$|[-_])/i;
const QUOTA_GATE_ACTION_RX = /(?:^|[-_])(dl|exp|export|generate|gen|run|compile|build|pack|audit|redact|convert|merge|split|sign|render|stamp|repair|master|eco|rl|autofit|apply|fix|print|hybrid|quick-tcl|quick-png|quick-meta|mark-paid|save-archive|normalize-energy|copy-xml|copy-shader|hero-dl|hero-export)(?:$|[-_])/i;

/**
 * Installs automatic capture-phase quota enforcement on Wave 2-4 Kova workbenches.
 * Deduplicated via document.__kovaAutoQuotaGateAppId so app.js + shared PWA palette never double-count.
 */
export function attachKovaAutoQuotaGate(opts = {}) {
  const guard = createKovaQuotaGuard(opts);
  if (typeof document === "undefined") return guard;
  const tag = normalizeKovaAppId(opts.appId) || "kova_app";
  if (document.__kovaAutoQuotaGateAppId) return document.__kovaAutoQuotaGateGuard || guard;
  document.__kovaAutoQuotaGateAppId = tag;
  document.__kovaAutoQuotaGateGuard = guard;

  document.addEventListener("click", (ev) => {
    const target = ev.target && typeof ev.target.closest === "function"
      ? ev.target.closest("button, a, [data-run-tool]")
      : null;
    if (!target) return;
    if (target.closest("#kova-quota-paywall-modal, .kck-backdrop, #kova-z3-interactive-lab, #license-activate, header, nav, footer, .mobile-drawer")) return;
    if (target.hasAttribute("data-kova-lang-toggle") || target.hasAttribute("data-checkout-channel") || target.hasAttribute("data-checkout-role")) return;

    const id = String(target.id || "");
    const act = String(target.dataset?.action || "");
    if (QUOTA_GATE_EXCLUDE_RX.test(id)) return;

    const isAnchorNav = target.tagName === "A" && !target.hasAttribute("download") && !target.hasAttribute("data-run-tool") && !QUOTA_GATE_ACTION_RX.test(id);
    if (isAnchorNav) return;

    const isPrimaryBtn = target.tagName === "BUTTON" && /\bbtn-primary\b/.test(String(target.className || ""));
    const isAction = target.hasAttribute("data-run-tool")
      || id === "run-btn"
      || id === "btn-run-engine"
      || id === "btn-run-tool"
      || QUOTA_GATE_ACTION_RX.test(id)
      || /(export|download|generate|run|compile|repair|apply|fix|master)/i.test(act)
      || isPrimaryBtn;

    if (!isAction) return;
    const res = guard.consume();
    if (!res.allowed) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener("submit", (ev) => {
    const form = ev.target;
    if (!form || typeof form.closest !== "function") return;
    if (form.closest("#kova-quota-paywall-modal, .kck-backdrop, #kova-z3-interactive-lab, #license-activate")) return;
    const res = guard.consume();
    if (!res.allowed) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  }, true);

  return guard;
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

/**
 * Zero-network-call T1 UTM attribution pass-through.
 * Captures incoming utm_source/utm_medium/utm_campaign/ref into sessionStorage on load,
 * and propagates them onto /v1/pay/ checkout links on click so D1 attributes every T1 channel.
 */
const KOVA_UTM_STORE_KEY = "kova_utm_attrib_v1";

export function readCapturedKovaUtm() {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search || "");
    const fresh = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "ref"]) {
      const v = String(params.get(k) || "").trim().replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 64);
      if (v) fresh[k] = v;
    }
    if (Object.keys(fresh).length > 0) {
      try { window.sessionStorage?.setItem(KOVA_UTM_STORE_KEY, JSON.stringify(fresh)); } catch {}
      return fresh;
    }
    const raw = window.sessionStorage?.getItem(KOVA_UTM_STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function applyKovaUtmToCheckoutHref(rawHref) {
  const attrib = readCapturedKovaUtm();
  if (!attrib || !rawHref) return rawHref;
  try {
    const u = new URL(rawHref, typeof window !== "undefined" ? window.location.origin : "https://physmatlab.com");
    if (!/\/v1\/pay\//i.test(u.pathname)) return rawHref;
    const curSrc = String(u.searchParams.get("utm_source") || "").trim().toLowerCase();
    if (attrib.utm_source && (!curSrc || curSrc === "kova_app" || curSrc === "direct")) {
      u.searchParams.set("utm_source", attrib.utm_source);
    }
    if (attrib.utm_medium && !u.searchParams.get("utm_medium")) u.searchParams.set("utm_medium", attrib.utm_medium);
    if (attrib.utm_campaign && !u.searchParams.get("utm_campaign")) u.searchParams.set("utm_campaign", attrib.utm_campaign);
    if (attrib.ref && !u.searchParams.get("ref")) u.searchParams.set("ref", attrib.ref);
    return u.toString();
  } catch {
    return rawHref;
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined" && !window.__KOVA_UTM_WIRED__) {
  window.__KOVA_UTM_WIRED__ = true;
  readCapturedKovaUtm();
  document.addEventListener("click", (ev) => {
    const a = ev.target && typeof ev.target.closest === "function" ? ev.target.closest("a[href]") : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!/\/v1\/pay\//i.test(href)) return;
    const updated = applyKovaUtmToCheckoutHref(href);
    if (updated && updated !== href) a.setAttribute("href", updated);
  }, true);
}
