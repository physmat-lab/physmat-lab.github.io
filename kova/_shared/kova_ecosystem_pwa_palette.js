// Kova Ecosystem Suite Glue: Global Ctrl+K Palette + Encrypted .kova-vault + Offline PWA SW
// Zero dependencies · Zero cloud upload · Zero cold-start DOM bloat (mounts lazily on Ctrl+K / Cmd+K)
import {
  KOVA_WORKBENCH_REGISTRY,
  KOVA_WORKFLOW_SUITES,
  KOVA_COMPLETE_ALL20,
  KovaSharedVault,
  KovaSuiteEntitlements,
  getDownstreamTargets,
  normalizeSlug,
} from "./kova_handoff_bus.js?v=1d5afb8a";
import {
  createKovaQuotaGuard,
  verifyKovaLicenseKey,
  verifyKovaLicenseOnline,
} from "./kova_runtime_core.js?v=993ed6ae";

const AFDIAN_BY_SLUG = Object.freeze({
  pdf: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  cut: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
  paper: "https://ifdian.net/item/f045903a04f211f2b55952540083324c",
  color: "https://ifdian.net/item/609010f204f011f2acdf52540083324c",
  press: "https://ifdian.net/item/62adf70a04f011f293a7525400c8052f",
  invoice: "https://ifdian.net/item/f4c8a33c04f111f297f0525400c8052f",
  sbom: "https://ifdian.net/item/af77d9b604f011f298c852540083324c",
  bill: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
  access: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  astro: "https://ifdian.net/item/f47853be04f111f2aa6d525400c8052f",
  optics: "https://ifdian.net/item/ad5dfb9c04f011f298a252540083324c",
  silicon: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
  can: "https://ifdian.net/item/805c44e404f211f29733525400c8052f",
  menu: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
  risk: "https://ifdian.net/item/8010c5c804f211f2b47f52540083324c",
  sub: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
  diff: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  clean: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  audio: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
  vector: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
});

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

function detectContext() {
  const parts = String(globalThis.location?.pathname || "").split("/").filter(Boolean);
  const kIdx = parts.lastIndexOf("kova");
  const inKova = kIdx >= 0;
  const slug = inKova && parts[kIdx + 1] && !parts[kIdx + 1].endsWith(".html")
    ? normalizeSlug(parts[kIdx + 1])
    : "";
  const depthAfterKova = inKova ? Math.max(0, parts.length - kIdx - 1 - (parts[parts.length - 1]?.includes(".") ? 1 : 0)) : 0;
  const kovaBase = !inKova ? "/kova/" : depthAfterKova === 0 ? "./" : "../".repeat(depthAfterKova);
  return { slug: KOVA_WORKBENCH_REGISTRY[slug] ? slug : "", kovaBase, inKova };
}

async function deriveAesKey(passphrase, saltBytes) {
  const enc = new TextEncoder().encode(String(passphrase));
  const baseKey = await crypto.subtle.importKey("raw", enc, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations: 120000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

const toB64 = (u8) => btoa(String.fromCharCode(...u8));
const fromB64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

export async function exportEncryptedKovaVault(passphrase) {
  if (!passphrase || String(passphrase).length < 6) throw new Error("PASSPHRASE_TOO_SHORT");
  const snapshot = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("kova_")) snapshot[k] = localStorage.getItem(k);
    }
  } catch {}
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const plain = new TextEncoder().encode(JSON.stringify({ schema: "KOVA_ENCRYPTED_VAULT_V1", exportedAt: new Date().toISOString(), keys: snapshot }));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  const envelope = JSON.stringify({
    format: "KOVA-VAULT-AES256-GCM-V1",
    kdf: "PBKDF2-SHA256-120000",
    salt: toB64(salt),
    iv: toB64(iv),
    ciphertext: toB64(cipher),
  }, null, 2);
  return new Blob([envelope], { type: "application/octet-stream" });
}

export async function importEncryptedKovaVault(text, passphrase) {
  const env = JSON.parse(String(text || ""));
  if (env.format !== "KOVA-VAULT-AES256-GCM-V1") throw new Error("UNSUPPORTED_VAULT_FORMAT");
  const key = await deriveAesKey(passphrase, fromB64(env.salt));
  const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(env.iv) }, key, fromB64(env.ciphertext));
  const data = JSON.parse(new TextDecoder().decode(plainBuf));
  if (data.schema !== "KOVA_ENCRYPTED_VAULT_V1" || !data.keys || typeof data.keys !== "object") {
    throw new Error("INVALID_VAULT_PAYLOAD");
  }
  let count = 0;
  for (const [k, v] of Object.entries(data.keys)) {
    if (k.startsWith("kova_") && typeof v === "string") {
      try { localStorage.setItem(k, v); count++; } catch {}
    }
  }
  return { restoredKeys: count, exportedAt: data.exportedAt || null };
}

function createCommandPalette(ctx) {
  let root = null;
  let activeIdx = 0;
  let visibleItems = [];

  const isZh = () => {
    try {
      const saved = localStorage.getItem("kova_lang");
      if (saved === "zh" || saved === "en") return saved === "zh";
    } catch {}
    return String(document.documentElement.lang || navigator.language || "en").toLowerCase().startsWith("zh");
  };

  function ensureMounted() {
    if (root) return root;
    if (!document.getElementById("kova-cmdk-style")) {
      const st = document.createElement("style");
      st.id = "kova-cmdk-style";
      st.textContent = [
        ".kck-backdrop{position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,16,.56);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:10vh 16px 24px;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','HarmonyOS Sans SC','Noto Sans SC','Microsoft YaHei UI',sans-serif}",
        ".kck-backdrop[hidden]{display:none}",
        ".kck-box{width:min(600px,100%);max-height:76vh;display:flex;flex-direction:column;border-radius:14px;background:#111317;color:#f5f6f8;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 64px rgba(0,0,0,.48);overflow:hidden}",
        ".kck-head{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.1)}",
        ".kck-in{flex:1;background:transparent;border:none;outline:none;color:#f5f6f8;font-size:15px;line-height:1.4}",
        ".kck-in::placeholder{color:#9aa2ae}",
        ".kck-kbd{font-size:11px;padding:2px 6px;border-radius:5px;border:1px solid rgba(255,255,255,.18);color:#c2c8d1}",
        ".kck-list{overflow:auto;padding:8px;display:flex;flex-direction:column;gap:2px}",
        ".kck-sec{font-size:11px;letter-spacing:.04em;color:#9aa2ae;padding:8px 10px 4px;text-transform:uppercase}",
        ".kck-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 12px;border-radius:8px;color:#f5f6f8;text-decoration:none;cursor:pointer;border:none;background:transparent;width:100%;text-align:left;font-size:14px}",
        ".kck-item[data-active='1'],.kck-item:hover{background:rgba(255,255,255,.1)}",
        ".kck-sub{font-size:12px;color:#aeb6c2}",
        ".kck-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border-top:1px solid rgba(255,255,255,.1);font-size:12px;color:#aeb6c2}",
        ".kck-btn{background:rgba(255,255,255,.08);color:#f5f6f8;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:5px 10px;font-size:12px;cursor:pointer}",
        ".kck-btn:hover{background:rgba(255,255,255,.16)}",
      ].join("");
      document.head.appendChild(st);
    }
    root = document.createElement("div");
    root.className = "kck-backdrop";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Kova Command Palette");
    root.innerHTML = `
      <div class="kck-box">
        <div class="kck-head">
          <input class="kck-in" id="kck-query" type="search" autocomplete="off" spellcheck="false" aria-label="Search Kova tools"/>
          <span class="kck-kbd">ESC</span>
        </div>
        <div class="kck-list" id="kck-list"></div>
        <div class="kck-foot">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="kck-btn" id="kck-exp-vault"></button>
            <button type="button" class="kck-btn" id="kck-imp-vault"></button>
            <input type="file" id="kck-vault-file" accept=".kova-vault,.json" hidden/>
          </div>
          <span id="kck-status"></span>
        </div>
      </div>
    `;
    root.addEventListener("click", (e) => { if (e.target === root) close(); });
    document.body.appendChild(root);

    const qEl = root.querySelector("#kck-query");
    qEl.addEventListener("input", () => renderList(qEl.value));
    qEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); activeIdx = Math.min(visibleItems.length - 1, activeIdx + 1); syncActive(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); syncActive(); }
      else if (e.key === "Enter" && visibleItems[activeIdx]) { e.preventDefault(); visibleItems[activeIdx].go(); }
    });

    const stEl = root.querySelector("#kck-status");
    root.querySelector("#kck-exp-vault").addEventListener("click", async () => {
      const zh = isZh();
      const pwd = globalThis.prompt?.(zh ? "设置加密口令（至少 6 位，仅用于本机 AES-256 加密 .kova-vault）：" : "Set local encryption passphrase (min 6 chars for AES-256 .kova-vault):");
      if (!pwd) return;
      try {
        const blob = await exportEncryptedKovaVault(pwd);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `kova-settings-${new Date().toISOString().slice(0, 10)}.kova-vault`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        stEl.textContent = zh ? "已导出加密配置包（0 B 上传）" : "Encrypted .kova-vault exported (0 B uploaded)";
      } catch (err) {
        stEl.textContent = zh ? "口令至少需 6 位字符" : `Export error: ${err.message}`;
      }
    });

    const fi = root.querySelector("#kck-vault-file");
    root.querySelector("#kck-imp-vault").addEventListener("click", () => fi.click());
    fi.addEventListener("change", async () => {
      const f = fi.files?.[0];
      fi.value = "";
      if (!f) return;
      const zh = isZh();
      const pwd = globalThis.prompt?.(zh ? "输入该 .kova-vault 的解密口令：" : "Enter passphrase to decrypt .kova-vault:");
      if (!pwd) return;
      try {
        const res = await importEncryptedKovaVault(await f.text(), pwd);
        stEl.textContent = zh ? `已离线恢复 ${res.restoredKeys} 项本机配置` : `Restored ${res.restoredKeys} local setting(s) offline`;
      } catch {
        stEl.textContent = zh ? "解密失败：口令错误或文件已损坏" : "Decryption failed: wrong passphrase or invalid file";
      }
    });
    return root;
  }

  function syncActive() {
    if (!root) return;
    root.querySelectorAll(".kck-item").forEach((el, i) => {
      el.setAttribute("data-active", i === activeIdx ? "1" : "0");
      if (i === activeIdx) el.scrollIntoView({ block: "nearest" });
    });
  }

  function renderList(rawQ = "") {
    const zh = isZh();
    const q = String(rawQ || "").trim().toLowerCase();
    const listEl = root.querySelector("#kck-list");
    visibleItems = [];
    const html = [];

    const addSection = (title, rows) => {
      if (!rows.length) return;
      html.push(`<div class="kck-sec">${esc(title)}</div>`);
      for (const row of rows) {
        const idx = visibleItems.length;
        visibleItems.push(row);
        html.push(
          `<button type="button" class="kck-item" data-idx="${idx}" data-active="${idx === 0 ? "1" : "0"}"><span>${esc(row.label)}</span><span class="kck-sub">${esc(row.sub)}</span></button>`
        );
      }
    };

    const nextTargets = ctx.slug ? getDownstreamTargets(ctx.slug) : [];
    if (!q && nextTargets.length) {
      addSection(
        zh ? "本地文件接力下一步" : "Next Step Local Handoff",
        nextTargets.map((t) => ({
          label: `${t.name} · ${t.zh}`,
          sub: t.sharedMime[0] || "local",
          go: () => { globalThis.location.href = `${ctx.kovaBase}${t.slug}/index.html`; },
        }))
      );
    }

    const allTools = Object.entries(KOVA_WORKBENCH_REGISTRY)
      .filter(([slug, info]) => !q || slug.includes(q) || info.name.toLowerCase().includes(q) || info.zh.includes(q))
      .map(([slug, info]) => ({
        label: zh ? `${info.name} · ${info.zh}` : info.name,
        sub: slug === ctx.slug ? (zh ? "当前打开" : "Current") : `$${info.usd}/yr`,
        go: () => { globalThis.location.href = `${ctx.kovaBase}${slug}/index.html`; },
      }));

    if (!q || "hub".includes(q) || "all".includes(q) || "目录".includes(q)) {
      allTools.unshift({
        label: zh ? "Kova 全部 20 座旗舰目录" : "Kova All 20 Tools Directory",
        sub: `All-20 $${KOVA_COMPLETE_ALL20.yearlyUsd}/yr`,
        go: () => { globalThis.location.href = `${ctx.kovaBase}index.html`; },
      });
    }
    const stationItems = [
      { key: "home physmat 首页", label: zh ? "PhysMat 主官网首页" : "PhysMat Main Home", sub: "/", href: "/index.html" },
      { key: "pricing 定价 价目", label: zh ? "全站统一定价 (Kova + 4 站)" : "Unified Pricing (Kova + 4 Stations)", sub: "/pricing.html", href: "/pricing.html" },
      { key: "stations 生产站 总览", label: zh ? "四大生产站总览 (Faro·Vero·Takt·Pact)" : "Production Stations Hub (26 Modules)", sub: "/stations/", href: "/stations/index.html" },
      { key: "faro shaders 着色器", label: zh ? "Faro 实时着色器库 (7 模块)" : "Faro 0 KB Shaders (7 Modules)", sub: "/stations/shaders/", href: "/stations/shaders/index.html" },
      { key: "vero synthdata 数据集", label: zh ? "Vero 物理合成数据集 (6 套)" : "Vero Synthetic Datasets (6 Sets)", sub: "/stations/synthdata/", href: "/stations/synthdata/index.html" },
      { key: "takt solvers 求解器", label: zh ? "Takt 离线工程求解器 (7 套)" : "Takt Offline Solvers (7 Engines)", sub: "/stations/solvers/", href: "/stations/solvers/index.html" },
      { key: "pact agent mcp x402 cli", label: zh ? "Pact 开发者协议与 MCP (6 轨)" : "Pact Developer & Agent Rails (6)", sub: "/stations/agent-economy/", href: "/stations/agent-economy/index.html" },
    ].filter((s) => !q || s.key.includes(q) || s.label.toLowerCase().includes(q));
    if (stationItems.length) {
      addSection(
        zh ? "PhysMat 官网与四大生产站" : "PhysMat Flagship & Production Stations",
        stationItems.map((s) => ({
          label: s.label,
          sub: s.sub,
          go: () => { globalThis.location.href = s.href; },
        }))
      );
    }
    addSection(zh ? "全部本地工作台" : "All Local Workbenches", allTools);
    listEl.innerHTML = html.join("");
    activeIdx = 0;
    listEl.querySelectorAll(".kck-item").forEach((btn) => {
      btn.addEventListener("click", () => visibleItems[Number(btn.dataset.idx)]?.go());
    });
  }

  function open() {
    const el = ensureMounted();
    const zh = isZh();
    el.querySelector("#kck-query").placeholder = zh ? "搜索全部 20 座 Kova 工具或切换下游…" : "Jump to any of 20 Kova tools…";
    el.querySelector("#kck-exp-vault").textContent = zh ? "导出加密配置 (.kova-vault)" : "Export Encrypted .kova-vault";
    el.querySelector("#kck-imp-vault").textContent = zh ? "导入配置包" : "Import Vault";
    el.querySelector("#kck-status").textContent = zh ? "全程离线 · 0 B 上传" : "100% Local · 0 B Uploaded";
    el.hidden = false;
    renderList("");
    const qEl = el.querySelector("#kck-query");
    qEl.value = "";
    qEl.focus();
  }

  function close() {
    if (root) root.hidden = true;
  }

  return { open, close, toggle: () => (root && !root.hidden ? close() : open()) };
}

function registerOfflinePwa(ctx) {
  if (!ctx.inKova) return;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const proto = String(globalThis.location?.protocol || "");
  if (proto !== "https:" && globalThis.location?.hostname !== "127.0.0.1" && globalThis.location?.hostname !== "localhost") return;
  try {
    navigator.serviceWorker.register(`${ctx.kovaBase}kova_sw.js`, { scope: ctx.kovaBase }).catch(() => {});
  } catch {}
}

function buildQuotaGuardForSlug(rawSlug) {
  const slug = normalizeSlug(rawSlug);
  const info = KOVA_WORKBENCH_REGISTRY[slug];
  if (!slug || !info) return null;
  const appId = `kova_${slug}`;
  const isWave1 = slug === "pdf" || slug === "cut" || slug === "paper";
  const teamSlug = isWave1 ? `${appId}_upper_yearly` : `${info.suite}_individual_yearly`;
  return createKovaQuotaGuard({
    appId,
    productName: `${info.name} Pro`,
    dailyLimit: 5,
    proCheckoutUrl: `https://api.physmatlab.com/v1/pay/${appId}_yearly?src=${appId}&utm_source=kova_app`,
    afdianCheckoutUrl: AFDIAN_BY_SLUG[slug] || "https://ifdian.net/a/physmatlab",
    teamCheckoutUrl: `https://api.physmatlab.com/v1/pay/${teamSlug}?src=${appId}&utm_source=kova_app`,
    priceUsd: Number(info.usd || 99),
    promoCode: "EARLY50",
  });
}

function attachSharedExportQuotaGate(slug) {
  if (!slug || slug === "pdf" || slug === "cut" || slug === "paper") return;
  const guard = buildQuotaGuardForSlug(slug);
  if (!guard) return;
  document.addEventListener("click", (ev) => {
    const target = ev.target && typeof ev.target.closest === "function" ? ev.target.closest("button, a") : null;
    if (!target) return;
    if (target.closest("#kova-quota-paywall-modal, .kck-backdrop, #kova-z3-interactive-lab, #license-activate")) return;
    const id = String(target.id || "").toLowerCase();
    const act = String(target.dataset?.action || "").toLowerCase();
    if (!id && !act) return;
    if (/(lang|drawer|lic|sec|menu|reset|clear|sample|toggle|tab|filter|preset|theme|reseed|close|cancel|back|nav|switch|choose|upload|browse|load)/.test(id)) return;
    const isAction = /^(btn-)?(export|dl|download|generate|run|compile|build|pack|audit|redact|verify|convert|merge|split|sign|render|stamp)/.test(id)
      || /^btn-(export|dl|download|gen|run|compile|apply)/.test(id)
      || /(export|download|generate|run|compile)/.test(act);
    if (!isAction) return;
    const res = guard.consume();
    if (!res.allowed) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  }, true);
}

if (typeof document !== "undefined") {
  const ctx = detectContext();
  if (ctx.slug) KovaSuiteEntitlements.recordWorkbenchVisit(ctx.slug);
  const palette = createCommandPalette(ctx);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "k") {
      e.preventDefault();
      palette.toggle();
    }
  });
  registerOfflinePwa(ctx);
  attachSharedExportQuotaGate(ctx.slug);
  const activeGuard = ctx.slug ? buildQuotaGuardForSlug(ctx.slug) : null;
  globalThis.KovaEcosystem = {
    openPalette: palette.open,
    closePalette: palette.close,
    exportEncryptedKovaVault,
    importEncryptedKovaVault,
    suites: KOVA_WORKFLOW_SUITES,
    readVault: () => KovaSharedVault.read(),
    createQuotaGuard: createKovaQuotaGuard,
    getQuotaGuard: (slug) => buildQuotaGuardForSlug(slug || ctx.slug),
    quotaGuard: activeGuard,
    verifyLicense: verifyKovaLicenseOnline,
    verifyLicenseFormat: verifyKovaLicenseKey,
  };
}
