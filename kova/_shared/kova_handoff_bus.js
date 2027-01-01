// Kova Local Handoff Bus & Shared Kit (0 deps, 0 bytes uploaded)
export const HANDOFF_DB_NAME = "kova_local_handoff_v1";
export const HANDOFF_TTL_MS = 1800000;
const ST = "artifacts";
const VK = "kova_shared_vault_v1";
const UK = "kova_used_workbenches_v1";
const LK = "kova_lang";
const IMG_RE = /^data:image\/(?:png|jpeg|webp|svg\+xml);(?:base64|utf8|charset=utf-8),/i;
const R3C = new Set(["sbom", "can", "silicon"]);
const UP = new Set(["pdf", "sbom", "can"]);
const PF = { a: "application/", i: "image/", t: "text/", u: "audio/" };
const M = Object.fromEntries(
  "p:apdf,n:ipng,j:ijpeg,t:itiff,s:isvg+xml,d:adxf,c:tcsv,o:ajson,x:axml,l:tplain,e:tx-tex,f:ifits,w:uwav,m:umpeg,a:uflac,v:tvtt,b:aoctet-stream"
    .split(",").map((e) => [e[0], PF[e[2]] + e.slice(3)])
);
const SDEF = [
  ["kova_docs_business", "Docs & Business", "文档商办", 229, 549],
  ["kova_media_optics", "Media & Optics", "影视光学", 329, 790],
  ["kova_workshop_quant", "Workshop & Quant", "切割量化", 189, 449],
  ["kova_enterprise_compliance_silicon", "Compliance & Silicon", "合规芯片", 529, 1290],
];
const RAW = `pdf|PDF|01|49|pnjl|pnc|press,access
paper|论文|03|49|pel|pl|access,pdf,diff
bill|报价|01|79|co|pxo|pdf,invoice
menu|菜单|01|89|con|p|pdf,press
diff|比对|03|129|ploc|pl|pdf,access
clean|脱敏|02|149|pnjl|pnl|pdf,diff
astro|天文|11|89|ftn|tnp|color,optics
sub|字幕|11|99|wmvl|vlp|pdf
audio|音频|11|119|wma|wm|sub
color|调色|11|119|tnjl|tnp|press,pdf
optics|光学|12|169|tnl|tnl|color
press|印前|12|179|pt|p|access
cut|切割|21|99|sdc|pco|bill,pdf
vector|矢量|21|119|sdn|sdp|cut,press
risk|风控|21|129|co|pco|pdf
invoice|发票|33|149|xop|px|pdf,access
access|无障碍|33|199|p|p|
sbom|SBOM|33|199|oxl|op|diff,access
can|车规|33|199|lcb|cp|diff,access
silicon|芯片|33|299|lo|lp|diff,access`.split("\n");

const R = {};
const E = {};
const sm = SDEF.map(() => []);
for (const row of RAW) {
  const [slug, zh, st, usd, imp, exp, nxt] = row.split("|");
  const si = +st[0];
  sm[si].push(slug);
  R[slug] = {
    name: `Kova ${UP.has(slug) ? slug.toUpperCase() : slug[0].toUpperCase() + slug.slice(1)}`,
    zh, suite: SDEF[si][0], tier: `R${st[1]}`, usd: +usd,
    importMime: [...imp].map((k) => M[k]),
    exportMime: [...exp].map((k) => M[k]),
  };
  E[slug] = nxt ? nxt.split(",") : [];
}
export const KOVA_WORKBENCH_REGISTRY = R;
export const WORKFLOW_DAG_EDGES = E;
export const KOVA_WORKFLOW_SUITES = SDEF.map(([id, nameEn, nameZh, yearlyUsd, team5SeatUsd], i) => ({
  id, nameEn, nameZh, yearlyUsd, team5SeatUsd, members: sm[i],
}));
export const KOVA_COMPLETE_ALL20 = {
  id: "kova_complete_all20", nameEn: "Kova Complete (All 20)", nameZh: "Kova 全栈 20 站",
  yearlyUsd: 749, team5SeatUsd: 1990, singleSumUsd: 2710,
};
export const normalizeSlug = (v) => String(v || "").trim().toLowerCase().replace(/^kova_/, "");
const EM = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const eh = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => EM[c]);
const asS = (v) => (typeof v === "string" ? v.trim() : "");
export const getSharedMimeTypes = (a, b) => {
  const f = R[normalizeSlug(a)];
  const t = R[normalizeSlug(b)];
  return f && t ? f.exportMime.filter((m) => t.importMime.includes(m)) : [];
};
export const getDownstreamTargets = (raw) => {
  const s = normalizeSlug(raw);
  return R[s] ? E[s].map((to) => ({
    slug: to, name: R[to].name, zh: R[to].zh,
    sharedMime: getSharedMimeTypes(s, to),
    r3Isolated: R[s].tier === "R3" || R[to].tier === "R3",
  })) : [];
};
export function validateWorkflowDag() {
  const ns = Object.keys(R);
  const d = Object.fromEntries(ns.map((n) => [n, 0]));
  const err = [];
  let ec = 0;
  for (const u of ns) {
    if (E[u].length > 3) err.push(u);
    for (const v of E[u]) {
      ec++;
      if (!R[v] || u === v || !getSharedMimeTypes(u, v).length || (R3C.has(u) && R[v].tier !== "R3")) err.push(`${u}>${v}`);
      else d[v]++;
    }
  }
  const q = ns.filter((n) => !d[n]);
  let n = 0;
  while (q.length) {
    n++;
    for (const x of E[q.shift()]) if (--d[x] === 0) q.push(x);
  }
  if (n !== ns.length) err.push("CYC");
  return { ok: !err.length, nodeCount: ns.length, edgeCount: ec, acyclic: n === ns.length, errors: err };
}

const gS = (s) => s || globalThis?.localStorage || null;
const rJ = (k, fb, s) => { try { return JSON.parse(gS(s)?.getItem(k) || "null") ?? fb; } catch { return fb; } };
const wJ = (k, v, s) => { try { gS(s)?.setItem(k, JSON.stringify(v)); return !!gS(s); } catch { return false; } };
const rP = (r) => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error || new Error("IDB")); });

async function withStore(o, fn) {
  const idb = o?.idbFactory || globalThis?.indexedDB;
  if (!idb?.open) throw new Error("NO_IDB");
  const now = typeof o?.now === "function" ? o.now() : Date.now();
  const db = await new Promise((a, b) => {
    const q = idb.open(HANDOFF_DB_NAME, 1);
    q.onupgradeneeded = () => !q.result.objectStoreNames.contains(ST) && q.result.createObjectStore(ST, { keyPath: "id" });
    q.onsuccess = () => a(q.result);
    q.onerror = () => b(q.error || new Error("IDB"));
  });
  try {
    const st = db.transaction(ST, "readwrite").objectStore(ST);
    const ac = [];
    let pg = 0;
    for (const r of (await rP(st.getAll())) || []) {
      if (!r || +(r.expiresAt || 0) <= now) {
        if (r?.id) await rP(st.delete(r.id));
        pg++;
      } else ac.push(r);
    }
    return await fn(st, ac, now, pg);
  } finally {
    db.close?.();
  }
}

export const KovaHandoffBus = {
  purgeExpired: (o = {}) => withStore(o, (_s, _a, _n, pg) => pg),
  async sendArtifact(p, o = {}) {
    const f = normalizeSlug(p?.fromSlug);
    const t = normalizeSlug(p?.toSlug);
    if (!R[f] || !R[t] || !E[f].includes(t)) throw new Error(`DISALLOWED_HANDOFF_EDGE:${f}->${t}`);
    const sh = getSharedMimeTypes(f, t);
    const mime = asS(p?.mime || sh[0]).toLowerCase();
    if (!sh.includes(mime)) throw new Error(`INCOMPATIBLE_MIME:${f}->${t}:${mime}`);
    const b = p.bytes;
    const bytes = ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength)
      : b instanceof ArrayBuffer ? new Uint8Array(b)
      : typeof Blob !== "undefined" && b instanceof Blob ? new Uint8Array(await b.arrayBuffer()) : null;
    if (!bytes) throw new Error("BAD_BYTES");
    const r3 = R[f].tier === "R3" || R[t].tier === "R3";
    return withStore(o, async (st, _a, now) => {
      const id = `kh_${now.toString(36)}_${(globalThis.crypto?.randomUUID?.().replace(/-/g, "") || Math.random().toString(16).slice(2)).slice(0, 12)}`;
      const fn = String(p.filename || `handoff_${f}`);
      const ex = now + (+o.ttlMs > 0 ? +o.ttlMs : HANDOFF_TTL_MS);
      await rP(st.put({ id, fromSlug: f, toSlug: t, filename: fn, mime, bytes, meta: p.meta && typeof p.meta === "object" ? { ...p.meta } : {}, createdAt: now, expiresAt: ex, r3Isolated: r3 }));
      return { id, url: `../${t}/?handoff=${encodeURIComponent(id)}`, fromSlug: f, toSlug: t, filename: fn, mime, byteLength: bytes.byteLength, expiresAt: ex, r3Isolated: r3 };
    });
  },
  async consumeIncomingArtifact(exp, o = {}) {
    const to = normalizeSlug(exp);
    const id = R[to] ? (o.handoffId || new URLSearchParams(o.search ?? globalThis.location?.search ?? "").get("handoff") || "") : "";
    const hit = id ? await withStore(o, async (st, ac) => {
      const r = ac.find((x) => x.id === id && x.toSlug === to);
      if (r) await rP(st.delete(r.id));
      return r || null;
    }) : null;
    if (!hit) return null;
    if (o.cleanUrl !== false && globalThis.history && globalThis.location) {
      try {
        const u = new URL(location.href);
        u.searchParams.delete("handoff");
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch {}
    }
    return { ...hit, bytes: hit.bytes instanceof Uint8Array ? hit.bytes : new Uint8Array(hit.bytes), meta: hit.meta || {}, r3Isolated: Boolean(hit.r3Isolated || R[to].tier === "R3") };
  },
};

const sImg = (v) => (IMG_RE.test(asS(v)) && asS(v).length <= 524288 ? asS(v) : "");
const nV = (v, rl) => ({
  companyName: asS(v.companyName).slice(0, 160), logoDataUrl: sImg(v.logoDataUrl), signatureDataUrl: sImg(v.signatureDataUrl),
  taxId: asS(v.taxId).slice(0, 64), currency: /^[A-Z]{3}$/i.test(asS(v.currency)) ? asS(v.currency).toUpperCase() : "USD",
  lang: rl === "zh" || rl === "en" ? rl : (v.lang === "zh" ? "zh" : "en"),
});
export const KovaSharedVault = {
  read: (st = null) => nV(rJ(VK, {}, st), gS(st)?.getItem(LK)),
  write(p = {}, st = null) {
    const s = gS(st);
    const c = this.read(s);
    const m = { ...c, ...p };
    for (const k of ["logoDataUrl", "signatureDataUrl"]) if (typeof p[k] === "string") m[k] = asS(p[k]) ? sImg(p[k]) || c[k] : "";
    const isL = p.lang === "zh" || p.lang === "en";
    const nxt = nV(m, isL ? p.lang : s?.getItem(LK));
    if (isL) try { s?.setItem(LK, p.lang); } catch {}
    wJ(VK, nxt, s);
    return nxt;
  },
  clear: (st = null) => { try { gS(st)?.removeItem(VK); return !!gS(st); } catch { return false; } },
};

const CS = { DOCS: SDEF[0][0], MEDIA: SDEF[1][0], WORK: SDEF[2][0], COMP: SDEF[3][0] };
const uOf = (s) => [...new Set((Array.isArray(rJ(UK, [], s)) ? rJ(UK, [], s) : []).map(normalizeSlug).filter((x) => !!R[x]))];
const mSug = (st, slugs, r3, ex = {}) => ({
  suiteId: st.id, nameEn: st.nameEn, nameZh: st.nameZh, yearlyUsd: st.yearlyUsd, team5SeatUsd: st.team5SeatUsd,
  matchedSlugs: slugs, matchedSinglesSumUsd: slugs.reduce((a, u) => a + R[u].usd, 0), quietOnly: true, noModal: true, r3Isolated: r3, ...ex,
});
export const KovaSuiteEntitlements = {
  readLocalPassState(st = null) {
    const un = new Set();
    let hasAll20 = false;
    for (const k of ["kova_license_v1", "kova_pass_v1", "kova_suite_licenses_v1"]) {
      const v = rJ(k, null, st);
      for (const it of Array.isArray(v) ? v : (v ? [v] : [])) {
        const m = String(it.code || it).trim().toUpperCase().match(/^KOVA-([A-Z0-9_]{2,16})-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
        if (!m) continue;
        if (m[1] === "PASS" || m[1] === "ALL20" || it.suiteId === KOVA_COMPLETE_ALL20.id) hasAll20 = true;
        if (CS[m[1]]) un.add(CS[m[1]]);
        if (KOVA_WORKFLOW_SUITES.some((x) => x.id === it.suiteId)) un.add(it.suiteId);
      }
    }
    return { hasAll20, unlockedSuites: [...un] };
  },
  recordWorkbenchVisit(raw, st = null) {
    const s = normalizeSlug(raw);
    if (!R[s]) return [];
    const out = [...new Set([...uOf(st), s])];
    wJ(UK, out, st);
    return out;
  },
  getPassiveBundleSuggestion(raw, st = null) {
    const cur = normalizeSlug(raw);
    const used = uOf(st);
    const ent = used.length >= 2 ? this.readLocalPassState(st) : null;
    if (!ent || ent.hasAll20) return null;
    const un = new Set(ent.unlockedSuites);
    const by = new Map();
    for (const u of used) by.set(R[u].suite, [...(by.get(R[u].suite) || []), u]);
    const r3 = Boolean(R[cur]?.tier === "R3") || used.some((u) => R[u].tier === "R3");
    if (by.size >= 2 && used.length >= 3) return mSug(KOVA_COMPLETE_ALL20, used, r3);
    const best = KOVA_WORKFLOW_SUITES.filter((s) => !un.has(s.id) && (by.get(s.id)?.length || 0) >= 2)
      .sort((a, b) => by.get(b.id).length - by.get(a.id).length)[0];
    if (!best) return null;
    const sum = best.members.reduce((a, m) => a + R[m].usd, 0);
    return mSug(best, by.get(best.id), r3, { suiteSinglesSumUsd: sum, savingsVsFullSuiteUsd: sum - best.yearlyUsd });
  },
};

const CSS = ".kl{position:relative;display:inline-block}.kb{width:28px;height:28px;border:1px solid;border-radius:5px;background:0;color:inherit;cursor:pointer;opacity:.8}.kp{position:absolute;right:0;top:34px;width:210px;max-height:70vh;overflow:auto;z-index:99;border:1px solid #8884;border-radius:6px;background:Canvas;color:CanvasText;font-size:12px}.kp>*{border-bottom:1px solid #8883;padding:5px 7px}.kp summary{cursor:pointer;font-weight:600}.kp a{display:block;padding:2px;text-decoration:none;color:inherit}.kn a{display:inline-block;margin-right:6px;font-weight:600}.on{font-weight:700;text-decoration:underline}";

export function mountQuietAppLauncher(el, o = {}) {
  if (!el || typeof document === "undefined") return null;
  if (!document.getElementById("kh-css") && document.head) {
    const s = document.createElement("style");
    s.id = "kh-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  const cur = normalizeSlug(o.currentSlug || "");
  const zh = o.lang === "zh" || KovaSharedVault.read(o.storage).lang === "zh";
  const cs = R[cur]?.suite || "";
  const nxt = cur ? getDownstreamTargets(cur) : [];
  const nH = nxt.length ? `<div class="kn">${zh ? "下游" : "Next"}<br>${nxt.map((d) => `<a href="../${eh(d.slug)}/">${eh(zh ? d.zh : d.name)}→</a>`).join("")}</div>` : "";
  const gH = KOVA_WORKFLOW_SUITES.map((s) => `<details${s.id === cs ? " open" : ""}><summary>${eh(zh ? s.nameZh : s.nameEn)} $${s.yearlyUsd}/yr</summary>${s.members.map((m) => `<a${m === cur ? ' class="on"' : ""} href="../${eh(m)}/">${eh(zh ? `${R[m].name}·${R[m].zh}` : R[m].name)}</a>`).join("")}</details>`).join("");
  el.innerHTML = `<div class="kl"><button type="button" class="kb" data-kh-btn aria-expanded="false" aria-label="Kova">⊞</button><div class="kp" data-kh-panel hidden>${nH}${gH}</div></div>`;
  const btn = el.querySelector("[data-kh-btn]");
  const pnl = el.querySelector("[data-kh-panel]");
  const setO = (v) => {
    if (!btn || !pnl) return;
    pnl.hidden = !v;
    btn.setAttribute("aria-expanded", String(v));
  };
  btn?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setO(pnl.hidden);
  });
  const onD = (ev) => !pnl?.hidden && !el.contains(ev.target) && setO(false);
  document.addEventListener("click", onD);
  return { open: () => setO(true), close: () => setO(false), destroy: () => document.removeEventListener("click", onD) };
}

if (typeof globalThis !== "undefined") {
  globalThis.KovaHandoff = { HANDOFF_DB_NAME, HANDOFF_TTL_MS, KOVA_WORKFLOW_SUITES, KOVA_COMPLETE_ALL20, KOVA_WORKBENCH_REGISTRY, WORKFLOW_DAG_EDGES, normalizeSlug, getSharedMimeTypes, getDownstreamTargets, validateWorkflowDag, KovaHandoffBus, KovaSharedVault, KovaSuiteEntitlements, mountQuietAppLauncher };
}
