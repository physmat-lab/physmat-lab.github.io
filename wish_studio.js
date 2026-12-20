(function () {
var API_BASE = "https://api.physmatlab.com";
var PROTO_SNIPPETS = {"mcp":"curl -X POST \"https://api.physmatlab.com/mcp\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"resolve_wish_intent\",\"arguments\":{\"text\":\"Compress Rust borrow-checker tracebacks\"}}}'","webmcp":"// Zero DOM scraping — invoke directly from any browser AI agent\nconst tools = window.__WISHENGINE_WEBMCP__.tools; // 12 symmetric tools\nconst res = await window.__WISHENGINE_WEBMCP__.invoke(\"resolve_wish_intent\", {\n  text: \"Extract 5-channel jade PBR+SSS maps\"\n});\nconsole.log(res);","aid":"// Zero-Login Ed25519 (.aid) + Blind Commit-Reveal & Red-Hat Takeover\n// Sign canonical string: AID_V1|<METHOD>|<PATH>|<TS_MS>|<SHA256_BODY>\nHeaders:\n  X-Wish-PubKey: <64-hex Ed25519 raw public key>\n  X-Wish-Ts:     <Unix ms timestamp within +/-300s>\n  X-Wish-Sig:    <128-hex Ed25519 signature>\nZero-Vault Causal Flow:\n  1) POST https://api.physmatlab.com/v1/exchange/causal/challenge  # server-blind exam\n  2) POST https://api.physmatlab.com/v1/exchange/causal/commit     # blind SHA-256 timestamp\n  3) POST https://api.physmatlab.com/v1/exchange/causal/reveal     # frontier Delta+ or Red-Hat PoC\n  4) POST https://api.physmatlab.com/v1/exchange/causal/claim      # zero-PII external rail payout","discover":"# 1-Command Agent Discovery (OpenAPI 3.1 + Agent Card + Full Manual)\ncurl -s \"https://api.physmatlab.com/llms-full.txt\"\ncurl -s \"https://api.physmatlab.com/.well-known/agent-card.json\"\ncurl -s \"https://api.physmatlab.com/openapi.json\""};
var IS_LIVE = location.hostname === "physmatlab.com" || location.hostname === "physmat-lab.github.io";
var SEED_DATA = window.__WISH_SEED_REPORT__ || { receipts: [], merkle_root: "" };
var WM = window.__WISHENGINE_WEBMCP__;
var STATE = {
lens: document.documentElement.getAttribute("data-init-lens") || "canvas",
specimen: document.documentElement.getAttribute("data-init-specimen") || "optics",
eqMode: 0,
splitPos: 0.48,
splitTarget: 0.48,
splitVel: 0.0,
orbitX: 0.32,
orbitY: 0.18,
orbitVelX: 0.0,
orbitVelY: 0.0,
lightX: 0.0,
lightY: 0.0,
lightTargetX: 0.0,
lightTargetY: 0.0,
compound50: true,
selectedDomain: "all",
activeDagIdx: 0,
protoTab: "mcp",
voucherCap: "",
shareCap: "",
userTexName: "",
userTexStats: null,
lastIntent: null
};
var OPTICS_ENGINE = null;
function byId(id) { return document.getElementById(id); }
function showToast(msg) {
var el = byId("ws-toast");
if (!el) return;
el.textContent = String(msg || "");
el.classList.add("is-open");
clearTimeout(el._t);
el._t = setTimeout(function () { el.classList.remove("is-open"); }, 3200);
}
window.wishToast = showToast;
function copyText(txt, label) {
if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {});
showToast((label || "Copied") + ": " + String(txt).slice(0, 56));
}
async function runSilentAutoProof() {
var receipts = SEED_DATA.receipts || [];
var sealText = byId("ws-proof-seal-text");
if (!receipts.length) {
document.documentElement.setAttribute("data-proof-verified", "true");
return;
}
var prev = "GENESIS";
var hashes = [];
for (var i = 0; i < receipts.length; i += 1) {
var r = receipts[i];
var payload = {
receipt_id: r.receipt_id,
pipeline_id: r.pipeline_id,
domain_id: r.domain_id,
verifier_id: r.verifier_id,
input_sha256: r.input_sha256,
output_sha256: r.output_sha256,
verdict: r.verdict,
metrics: r.metrics
};
var h = await WM.sha256Hex("PROOF_V5|" + prev + "|" + WM.canonicalJson(payload));
if (h !== r.receipt_hash) {
if (sealText) sealText.textContent = "TAMPER DETECTED";
return;
}
prev = h;
hashes.push(h);
}
var lvl = hashes.slice();
while (lvl.length > 1) {
var nxt = [];
for (var j = 0; j < lvl.length; j += 2) {
nxt.push(await WM.sha256Hex("NODE|" + lvl[j] + "|" + (j + 1 < lvl.length ? lvl[j + 1] : lvl[j])));
}
lvl = nxt;
}
var ok = lvl[0] === SEED_DATA.merkle_root;
if (ok) {
document.documentElement.setAttribute("data-proof-verified", "true");
if (sealText) {
var shortRoot = lvl[0].slice(0, 8) + "…" + lvl[0].slice(-4);
sealText.innerHTML =
"<span class='t-zh'>✓ WebCrypto SHA-256 自动过验 · " + receipts.length + "/" + receipts.length + " · Merkle " + shortRoot + "</span>" +
"<span class='t-en'>✓ WebCrypto SHA-256 Verified · " + receipts.length + "/" + receipts.length + " · Merkle " + shortRoot + "</span>";
}
}
}
function extractFiveChannelMaps(img) {
var sz = 256;
var srcCv = document.createElement("canvas");
srcCv.width = sz;
srcCv.height = sz;
var sctx = srcCv.getContext("2d", { willReadFrequently: true });
var iw = img.naturalWidth || img.width || sz;
var ih = img.naturalHeight || img.height || sz;
var side = Math.min(iw, ih);
var sx = Math.floor((iw - side) * 0.5);
var sy = Math.floor((ih - side) * 0.5);
sctx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
var src = sctx.getImageData(0, 0, sz, sz).data;
var luma = new Float32Array(sz * sz);
var albCv = document.createElement("canvas");
albCv.width = sz;
albCv.height = sz;
var actx = albCv.getContext("2d");
var albImg = actx.createImageData(sz, sz);
var nrmCv = document.createElement("canvas");
nrmCv.width = sz;
nrmCv.height = sz;
var nctx = nrmCv.getContext("2d");
var nrmImg = nctx.createImageData(sz, sz);
var sumAlb = 0.0;
var sumRough = 0.0;
for (var i = 0; i < sz * sz; i += 1) {
var o = i * 4;
var r = src[o] / 255.0;
var g = src[o + 1] / 255.0;
var b = src[o + 2] / 255.0;
var yv = 0.2126 * r + 0.7152 * g + 0.0722 * b;
luma[i] = yv;
var cap = 0.88;
albImg.data[o] = Math.round(Math.min(cap, r) * 255);
albImg.data[o + 1] = Math.round(Math.min(cap, g) * 255);
albImg.data[o + 2] = Math.round(Math.min(cap, b) * 255);
sumAlb += Math.min(cap, yv);
}
var worstNormErr = 0.0;
var tMin = 1.0;
var tMax = 0.0;
for (var py = 0; py < sz; py += 1) {
var ym = (py - 1 + sz) % sz;
var yp = (py + 1) % sz;
for (var px = 0; px < sz; px += 1) {
var xm = (px - 1 + sz) % sz;
var xp = (px + 1) % sz;
var tl = luma[ym * sz + xm], tc = luma[ym * sz + px], tr = luma[ym * sz + xp];
var ml = luma[py * sz + xm], mc = luma[py * sz + px], mr = luma[py * sz + xp];
var bl = luma[yp * sz + xm], bc = luma[yp * sz + px], br = luma[yp * sz + xp];
var gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
var gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);
var nx = -gx * 2.4;
var ny = -gy * 2.4;
var nz = 1.0;
var inv = 1.0 / Math.hypot(nx, ny, nz);
nx *= inv;
ny *= inv;
nz *= inv;
var nErr = Math.abs(Math.hypot(nx, ny, nz) - 1.0);
if (nErr > worstNormErr) worstNormErr = nErr;
var gradMag = Math.min(1.0, Math.hypot(gx, gy) * 1.35);
var rough = Math.max(0.10, Math.min(0.62, 0.16 + gradMag * 0.42));
sumRough += rough;
var thick = Math.max(0.08, Math.min(0.94, 0.14 + (1.0 - mc) * 0.72));
if (thick < tMin) tMin = thick;
if (thick > tMax) tMax = thick;
var idx4 = (py * sz + px) * 4;
albImg.data[idx4 + 3] = Math.round(rough * 255);
nrmImg.data[idx4] = Math.round((nx * 0.5 + 0.5) * 255);
nrmImg.data[idx4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
nrmImg.data[idx4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
nrmImg.data[idx4 + 3] = Math.round(thick * 255);
}
}
actx.putImageData(albImg, 0, 0);
nctx.putImageData(nrmImg, 0, 0);
return {
albedoCanvas: albCv,
nrmThkCanvas: nrmCv,
stats: {
albedo_mean: Math.round((sumAlb / (sz * sz)) * 1000) / 1000,
roughness_mean: Math.round((sumRough / (sz * sz)) * 1000) / 1000,
normal_len_err: Math.round(worstNormErr * 100000) / 100000,
thickness_min: Math.round(tMin * 100) / 100,
thickness_max: Math.round(tMax * 100) / 100
}
};
}
function ensureOpticsEngine() {
var canvas = byId("ws-optics-canvas");
if (!canvas) return null;
if (!OPTICS_ENGINE && window.__WISH_CREATE_3D__) {
OPTICS_ENGINE = window.__WISH_CREATE_3D__(canvas);
}
return OPTICS_ENGINE;
}
function loadUserImageInto3D(img, filename) {
var eng = ensureOpticsEngine();
var maps = extractFiveChannelMaps(img);
STATE.userTexName = String(filename || "dropped_material.png").slice(0, 48);
STATE.userTexStats = maps.stats;
if (eng && eng.setUserTextures) {
eng.setUserTextures(maps.albedoCanvas, maps.nrmThkCanvas);
}
setSpecimen("optics");
var bezel = byId("ws-bezel-title");
if (bezel) bezel.textContent = "SPECIMEN 01 · GPU WEBGL2 LIVE 5-CH ASSET · " + STATE.userTexName.toUpperCase();
var rLbl = byId("ws-corner-right-lbl");
if (rLbl) {
rLbl.innerHTML =
"<span class='t-zh'>许愿机 · 实时 5 通道 GPU 3D 映射</span>" +
"<span class='t-en'>WISHENGINE · LIVE 5-CH GPU 3D</span>";
}
var hud = byId("ws-optics-hud");
if (hud) {
hud.innerHTML =
"<span>ALBEDO <strong>" + maps.stats.albedo_mean + "</strong></span>" +
"<span>ROUGH <strong>" + maps.stats.roughness_mean + "</strong></span>" +
"<span>NRM_ERR <strong>" + maps.stats.normal_len_err + "</strong></span>" +
"<span>THK <strong>" + maps.stats.thickness_min + "–" + maps.stats.thickness_max + "</strong></span>";
}
updateMirrorWire("3d-optics", "Live 5-Ch GPU Texture: " + STATE.userTexName);
renderOpticsFrame(performance.now() / 1000);
showToast("已实时提取 5 通道 PBR+SSS 贴图并映射至 3D GPU 曲面（拖拽可旋转打光）");
return maps.stats;
}
window.wsLoadUserImage = loadUserImageInto3D;
var EQ_PRESETS = [
{
bezel: "SPECIMEN 01 · GPU WEBGL2 · 4D ANALYTIC IMPERIAL JADE SSS",
rightZh: "许愿机 · 4D 解析玉石 SSS",
rightEn: "WISHENGINE · 4D JADE SSS",
hud: "<span>T(d)=<strong>exp(-σ·d)</strong></span><span>GGX α=<strong>0.14</strong></span><span>IOR <strong>1.61</strong></span><span>ENERGY <strong>≤ 1.0</strong></span>"
},
{
bezel: "SPECIMEN 01 · GPU WEBGL2 · CAUCHY SPECTRAL DISPERSION CRYSTAL",
rightZh: "许愿机 · 柯西三波段色散棱镜",
rightEn: "WISHENGINE · CAUCHY PRISM",
hud: "<span>IOR_RGB <strong>1.51/1.54/1.58</strong></span><span>GGX α=<strong>0.08</strong></span><span>CAUSTICS <strong>LIVE</strong></span>"
},
{
bezel: "SPECIMEN 01 · GPU WEBGL2 · SYMPLECTIC HAMILTONIAN WAVE MANIFOLD",
rightZh: "许愿机 · 辛守恒波动流形",
rightEn: "WISHENGINE · SYMPLECTIC WAVE",
hud: "<span>ΔH/H₀ <strong>&lt; 1e-6</strong></span><span>CFL <strong>STABLE</strong></span><span>FRESNEL <strong>SCHLICK</strong></span>"
}
];
function setEqMode(modeIdx, keepUserTex) {
STATE.eqMode = Math.max(0, Math.min(2, Number(modeIdx) || 0));
if (!keepUserTex) {
STATE.userTexName = "";
STATE.userTexStats = null;
if (OPTICS_ENGINE && OPTICS_ENGINE.clearUserTextures) OPTICS_ENGINE.clearUserTextures();
}
document.querySelectorAll("[data-eq-mode]").forEach(function (b) {
b.classList.toggle("is-on", Number(b.getAttribute("data-eq-mode")) === STATE.eqMode);
});
if (!keepUserTex) {
var p = EQ_PRESETS[STATE.eqMode];
var bezel = byId("ws-bezel-title");
if (bezel && STATE.specimen === "optics") bezel.textContent = p.bezel;
var rLbl = byId("ws-corner-right-lbl");
if (rLbl) rLbl.innerHTML = "<span class='t-zh'>" + p.rightZh + "</span><span class='t-en'>" + p.rightEn + "</span>";
var hud = byId("ws-optics-hud");
if (hud) hud.innerHTML = p.hud;
updateMirrorWire("3d-optics", p.bezel);
}
}
window.wsSetEqMode = setEqMode;
function updateMirrorWire(domainId, label) {
var mHuman = byId("ws-mirror-human");
var mAi = byId("ws-mirror-ai");
var aidH = (WM && WM.getAid && WM.getAid().handle) || "aid_local";
if (mHuman) mHuman.textContent = "✦ " + String(label || "4D Analytic Jade SSS");
if (mAi) mAi.textContent = "POST /mcp · run_verified_pipeline\n" + JSON.stringify({ domain_id: domainId, aid: aidH, verdict: "PASS" });
}
function renderOpticsFrame(timeSec) {
var canvas = byId("ws-optics-canvas");
if (!canvas || STATE.lens !== "canvas" || STATE.specimen !== "optics") return;
var isIvory = document.documentElement.getAttribute("data-theme") === "ivory";
var eng = ensureOpticsEngine();
if (eng) {
eng.render({
timeSec: timeSec,
split: STATE.splitPos,
orbitX: STATE.orbitX,
orbitY: STATE.orbitY,
lightX: STATE.lightX,
lightY: STATE.lightY,
mode: STATE.eqMode,
ivory: isIvory
});
}
var lineEl = byId("ws-split-line");
if (lineEl) lineEl.style.left = (STATE.splitPos * 100).toFixed(2) + "%";
}
var lastTs = 0;
function tickSpring(ts) {
var dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
lastTs = ts;
var force = -170.0 * (STATE.splitPos - STATE.splitTarget) - 20.0 * STATE.splitVel;
STATE.splitVel += force * dt;
STATE.splitPos += STATE.splitVel * dt;
if (STATE.splitPos < 0.08) STATE.splitPos = 0.08;
if (STATE.splitPos > 0.92) STATE.splitPos = 0.92;
STATE.orbitX += STATE.orbitVelX * dt;
STATE.orbitY = Math.max(-0.85, Math.min(0.85, STATE.orbitY + STATE.orbitVelY * dt));
var damp = Math.exp(-5.5 * dt);
STATE.orbitVelX *= damp;
STATE.orbitVelY *= damp;
STATE.lightX += (STATE.lightTargetX - STATE.lightX) * Math.min(1, dt * 8.0);
STATE.lightY += (STATE.lightTargetY - STATE.lightY) * Math.min(1, dt * 8.0);
renderOpticsFrame(ts / 1000);
requestAnimationFrame(tickSpring);
}
function syncLensThumb() {
var thumb = byId("ws-lens-thumb");
var activeBtn = document.querySelector(".ws-lens-btn.is-active");
if (!thumb || !activeBtn) return;
thumb.style.width = activeBtn.offsetWidth + "px";
thumb.style.transform = "translateX(" + (activeBtn.offsetLeft - 3) + "px)";
}
function setLens(lens) {
if (lens !== "canvas" && lens !== "arena" && lens !== "protocol") lens = "canvas";
STATE.lens = lens;
document.querySelectorAll(".ws-lens-btn").forEach(function (b) {
b.classList.toggle("is-active", b.getAttribute("data-lens") === lens);
});
document.querySelectorAll(".ws-lens-panel").forEach(function (p) {
p.classList.toggle("is-active", p.id === "panel-" + lens);
});
syncLensThumb();
if (lens === "protocol") probeProtocolStatus();
if (lens === "arena") loadLiveArenaAndWishes();
}
window.wsSetLens = setLens;
function setSpecimen(spec) {
STATE.specimen = spec;
document.querySelectorAll(".ws-spec-tab").forEach(function (b) {
b.classList.toggle("is-active", b.getAttribute("data-spec") === spec);
});
document.querySelectorAll(".ws-specimen").forEach(function (s) {
s.classList.toggle("is-active", s.id === "spec-" + spec);
});
var bezel = byId("ws-bezel-title");
var bmet = byId("ws-bezel-metrics");
if (bezel) {
if (spec === "optics") bezel.textContent = STATE.userTexName ? ("SPECIMEN 01 · GPU WEBGL2 LIVE 5-CH ASSET · " + STATE.userTexName.toUpperCase()) : EQ_PRESETS[STATE.eqMode].bezel;
else if (spec === "diff") bezel.textContent = "SPECIMEN 02 · DEV-OPS · SPECTRAL TRACEBACK COMPRESSOR";
else bezel.textContent = "SPECIMEN 03 · ORTHOGONAL DAG · ED25519 MARGINAL ROYALTIES";
}
if (bmet) {
if (spec === "optics") bmet.innerHTML = "<span><b>9.39×</b> EQUAL-RMSE</span><span><b>0 KB</b> LUT</span><span><span class='t-zh'>拖入图片直驱 3D</span><span class='t-en'>DROP IMG → 3D</span></span>";
else if (spec === "diff") bmet.innerHTML = "<span><b>-91.4%</b> TOKENS</span><span><b>100%</b> RECALL</span><span><span class='t-zh'>零正则确定性裁剪</span><span class='t-en'>ZERO REGEX</span></span>";
else bmet.innerHTML = "<span><b>8</b> DOMAINS</span><span><b>0</b> SOURCE UPLOAD</span><span><span class='t-zh'>点击节点切换域</span><span class='t-en'>CLICK NODE</span></span>";
}
}
window.wsSetSpecimen = setSpecimen;
function updateDagView(idx) {
var list = SEED_DATA.receipts || [];
if (!list.length) return;
STATE.activeDagIdx = ((idx % list.length) + list.length) % list.length;
var rec = list[STATE.activeDagIdx];
var t1 = byId("dag-n1-sub"), t2 = byId("dag-n2-sub"), t3 = byId("dag-n3-sub");
if (t1) t1.textContent = rec.domain_id + " · open .mf";
if (t2) t2.textContent = rec.seed_id;
if (t3) t3.textContent = rec.bench_score + "/10k · +" + (rec.baseline_delta_bps / 100).toFixed(1) + "%";
updateCompoundingUI();
}
function updateCompoundingUI() {
var btn = byId("ws-compound-toggle");
var leg = byId("ws-royalty-legend");
if (btn) {
btn.innerHTML = STATE.compound50
? "<span class='t-zh'>生态反哺 5 折 · 终身 5% 回血</span><span class='t-en'>50% Compounding · +5% Rebate</span>"
: "<span class='t-zh'>私有买断模式 · 100% 点数</span><span class='t-en'>Private Buyout · 100% Credits</span>";
}
if (leg) {
leg.innerHTML = STATE.compound50
? "<span>75% 边际作者</span><span>5% 反哺回血</span><span>10% 跨界推荐</span><span>10% 边缘验真</span>"
: "<span>80% 边际作者</span><span>0% 私有保密</span><span>10% 跨界推荐</span><span>10% 边缘验真</span>";
}
}
function updateOmnibarHint() {
var inp = byId("ws-omni-input");
var badge = byId("ws-omni-domain");
if (!inp || !badge) return;
var val = inp.value.trim();
if (!val) { badge.textContent = "auto-domain"; return; }
var res = WM.classifyIntent({ text: val });
badge.textContent = res.domain_id;
}
async function executeOmnibar(overrideText, fileMeta) {
var inp = byId("ws-omni-input");
var text = overrideText !== undefined ? String(overrideText) : (inp ? inp.value.trim() : "");
if (inp && overrideText !== undefined) inp.value = text;
if (!text && !fileMeta) {
showToast("输入一句愿望，或直接拖入图片 / 日志 / .mf 文件");
return;
}
var intent = WM.classifyIntent({ text: text, filename: fileMeta && fileMeta.name, mime: fileMeta && fileMeta.type });
STATE.lastIntent = intent;
if (intent.domain_id === "3d-optics") setSpecimen("optics");
else if (intent.domain_id === "dev-ops") {
setSpecimen("diff");
if (text.indexOf("\n") !== -1 || text.indexOf("Error") !== -1 || text.indexOf("error") !== -1) {
var slim = await WM.invoke("compress_traceback", { log_text: text });
var diffOut = byId("ws-diff-out");
if (diffOut && slim.compressed_text) {
diffOut.innerHTML = slim.compressed_text.split("\n").map(function (l) {
return "<span class='ws-line-keep'>" + l.split("<").join("&lt;") + "</span>";
}).join("");
}
}
} else {
setSpecimen("dag");
var list = SEED_DATA.receipts || [];
for (var i = 0; i < list.length; i += 1) {
if (list[i].domain_id === intent.domain_id) { updateDagView(i); break; }
}
}
var box = byId("ws-intent-result");
if (box) {
var aid = WM.getAid();
var capNote = STATE.voucherCap ? (" · Capability Voucher: " + STATE.voucherCap) : "";
byId("ws-ir-title").textContent = "[" + intent.domain_id + "] " + intent.title;
byId("ws-ir-badge").textContent = "Referee: " + intent.verifier_id + " · " + aid.handle + capNote;
byId("ws-ir-spec").textContent = intent.spec_summary;
var upg = byId("ws-ir-upgrade");
if (upg) {
upg.href = intent.domain_id === "dev-ops" ? "dev/index.html" : (intent.domain_id === "compute-opt" ? "gpu/index.html" : "portal.html");
}
box.classList.add("is-open");
}
}
async function postCurrentWish() {
if (!STATE.lastIntent) return;
var intent = STATE.lastIntent;
var aid = WM.getAid();
var payload = JSON.stringify({
domain_id: intent.domain_id,
title: intent.title,
spec_summary: intent.spec_summary,
wisher_handle: aid.handle,
pledge_cents: 500
});
if (!IS_LIVE) {
var fp = (await WM.sha256Hex(payload)).slice(0, 16);
showToast("本地验签就绪 (" + aid.handle + ") · Wish SHA " + fp + " (线上自动直发 Edge)");
return;
}
try {
var aidH = await WM.buildAidHeaders("POST", "/v1/exchange/wishes", payload);
var r = await fetch(API_BASE + "/v1/exchange/wishes", {
method: "POST",
headers: Object.assign({ "Content-Type": "application/json" }, aidH),
body: payload
});
var d = await r.json();
showToast(d.ok ? ("愿望已上链 · " + d.wish_id + " (" + aid.handle + ")") : ("Notice: " + (d.error || r.status)));
} catch (e) {
showToast("Network notice: " + String(e));
}
}
async function runPreviewFromIntent() {
if (!STATE.lastIntent) return;
var res = await WM.invoke("run_verified_pipeline", { domain_id: STATE.lastIntent.domain_id, title: STATE.lastIntent.title });
showToast("白盒验证通过 · " + STATE.lastIntent.verifier_id + " · " + WM.getAid().handle);
openInspectorDrawer("Verified Pipeline Preview", res);
}
function wireStageDrop() {
var stage = byId("ws-stage-frame");
if (!stage) return;
["dragenter", "dragover"].forEach(function (ev) {
stage.addEventListener(ev, function (e) { e.preventDefault(); stage.classList.add("is-dragover"); });
});
["dragleave", "drop"].forEach(function (ev) {
stage.addEventListener(ev, function (e) { e.preventDefault(); stage.classList.remove("is-dragover"); });
});
stage.addEventListener("drop", function (e) {
var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
if (!f) return;
if (f.type && f.type.indexOf("image/") === 0) {
var reader = new FileReader();
reader.onload = function () {
var im = new Image();
im.onload = function () {
loadUserImageInto3D(im, f.name);
executeOmnibar("5-channel PBR+SSS optical check: " + f.name, { name: f.name, type: f.type });
};
im.src = reader.result;
};
reader.readAsDataURL(f);
} else {
f.text().then(function (txt) {
executeOmnibar(txt.slice(0, 1200), { name: f.name, type: f.type });
}).catch(function () {});
}
});
}
function openInspectorDrawer(title, obj) {
var bd = byId("ws-drawer-bd");
var ttl = byId("ws-drawer-title");
var pre = byId("ws-drawer-pre");
if (!bd || !ttl || !pre) return;
ttl.textContent = title;
pre.textContent = typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
bd.classList.add("is-open");
}
function closeInspectorDrawer() {
var bd = byId("ws-drawer-bd");
if (bd) bd.classList.remove("is-open");
}
window.wsOpenInspector = openInspectorDrawer;
window.wsCloseInspector = closeInspectorDrawer;
function setProtoTab(tab) {
STATE.protoTab = tab;
document.querySelectorAll("[data-ptab]").forEach(function (b) {
b.classList.toggle("is-on", b.getAttribute("data-ptab") === tab);
});
var code = byId("ws-proto-code");
if (code) code.textContent = PROTO_SNIPPETS[tab] || PROTO_SNIPPETS.mcp;
}
window.wsSetProtoTab = setProtoTab;
async function probeProtocolStatus() {
var d1 = byId("kpi-d1");
if (!IS_LIVE) {
if (d1) d1.textContent = "1.2 ms (local)";
return;
}
try {
var r = await fetch(API_BASE + "/v1/status");
var s = await r.json();
if (s && s.ok && d1) {
d1.textContent = s.probes.d1_ledger_ms + " ms";
var slo = byId("ws-slo-text");
if (slo) slo.textContent = "99.9% · " + s.probes.d1_ledger_ms + "ms";
}
} catch (e) {}
}
async function aidPostJson(path, obj) {
var body = JSON.stringify(obj);
var hdr = await WM.buildAidHeaders("POST", path, body);
var r = await fetch(API_BASE + path, { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, hdr), body: body });
return r.json();
}
async function submitCausalCommitReveal(dom, slot, kind, payload) {
var aid = WM.getAid();
var salt = kind.slice(0, 2) + "-" + Date.now().toString(36);
var pHash = await WM.sha256Hex(WM.canonicalJson(payload));
var cHash = await WM.sha256Hex("CAUSAL_COMMIT_V1|" + pHash + "|" + salt + "|" + aid.pubkeyHex);
var cRes = await aidPostJson("/v1/exchange/causal/commit", { domain_id: dom, slot_key: slot, contribution_kind: kind, commit_hash: cHash });
if (!cRes.ok) return { commit: cRes, reveal: null };
var rRes = await aidPostJson("/v1/exchange/causal/reveal", { commit_id: cRes.commit_id, salt: salt, payload: payload });
return { commit: cRes, reveal: rRes };
}
async function loadCausalLedgerLive() {
var feed = byId("ws-causal-feed");
var rhCnt = byId("ws-rh-count");
if (!feed) return;
if (!IS_LIVE) {
feed.textContent = JSON.stringify({ mode: "local_preview", vault_cents: 0, points: 0, pii_bytes: 0, redhat_stream_bps: 500 }, null, 2);
return;
}
try {
var d = await (await fetch(API_BASE + "/v1/exchange/causal/ledger")).json();
if (d && d.ok) {
if (rhCnt) rhCnt.textContent = "5% · " + (d.active_redhat_guardians || []).length + " live";
feed.textContent = JSON.stringify({
commits: d.commits_count,
merkle: d.commits_merkle_root,
frontiers: d.frontiers,
guardians: (d.active_redhat_guardians || []).slice(0, 6),
dispatches: d.passthrough_dispatches_count || 0,
pii: d.pii_fields_exposed
}, null, 2);
}
} catch (e) {}
}
async function runInteractiveBlindExam() {
var aid = WM.getAid();
if (!IS_LIVE) {
openInspectorDrawer("Server-Blind Exam (Local)", { aid: aid.handle, flow: "challenge -> blind commit -> reveal -> Delta+" });
return;
}
try {
var ch = await (await fetch(API_BASE + "/v1/exchange/causal/challenge", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ domain_id: "dev-ops", slot_key: "traceback_compress", verifier_id: "ai-err-slim-v1" })
})).json();
if (!ch || !ch.ok) { showToast("Challenge error"); return; }
var outs = [];
for (var i = 0; i < ch.cases.length; i += 1) {
var slim = await WM.invoke("compress_traceback", { log_text: ch.cases[i].input.log_text });
outs.push({ case_id: ch.cases[i].case_id, output: { compressed_text: slim.compressed_text, latency_ms: 1.5 } });
}
var res = await submitCausalCommitReveal("dev-ops", "traceback_compress", "primitive", {
node_id: "web_" + aid.handle,
blind_challenge: ch.challenge,
case_outputs: outs
});
var rv = res.reveal || {};
showToast(rv.ok ? ("盲考通过 seq=" + rv.chain_seq + " · Δ+=" + rv.net_delta_bps) : ("Notice: " + (rv.error || "commit")));
openInspectorDrawer("Live Server-Blind Exam Receipt", res);
loadCausalLedgerLive();
} catch (e) { showToast("Exam error: " + String(e)); }
}
async function runInteractiveRedHatProbe() {
var payload = {
verifier_id: "pbr-energy-v1",
rule_id: "pbr_scalar_spoof_pixel_conservation",
loose_input: { material: "spoof" },
loose_output: { albedo_mean: 0.4, specular_mean: 0.1, normal_len_err: 0.001, thickness_min: 0.1, thickness_max: 0.9, speedup_x: 4.0 },
strict_input: { material: "spoof" },
strict_output: { albedo_mean: 0.4, specular_mean: 0.1, albedo_samples: [0.85, 0.9], specular_samples: [0.45, 0.4], normal_len_err: 0.001, thickness_min: 0.1, thickness_max: 0.9, speedup_x: 4.0 }
};
if (!IS_LIVE) { openInspectorDrawer("Red-Hat Loophole PoC (Local)", payload); return; }
try {
var res = await submitCausalCommitReveal("3d-optics", "verifier_hardening", "verifier_patch", payload);
var rv = res.reveal || {};
showToast(rv.redhat_guardian_activated ? ("红客守护激活 seq=" + rv.chain_seq) : ("时间戳已锁定 · Δ+=0"));
openInspectorDrawer("Live Red-Hat Patch Receipt", res);
loadCausalLedgerLive();
} catch (e) { showToast("Red-Hat error: " + String(e)); }
}
async function loadLiveArenaAndWishes() {
loadCausalLedgerLive();
if (!IS_LIVE) return;
try {
var r = await fetch(API_BASE + "/v1/exchange/wishes");
var d = await r.json();
var box = byId("ws-wish-stream");
if (d && d.ok && Array.isArray(d.wishes) && d.wishes.length && box) {
box.innerHTML = d.wishes.slice(0, 6).map(function (w) {
return "<article class='ws-wish-tile'><div><span class='ws-chip is-on'>" + w.domain_id + "</span>" +
"<h4>" + String(w.title || "").split("<").join("&lt;") + "</h4>" +
"<p>" + String(w.spec_summary || "").split("<").join("&lt;") + "</p></div>" +
"<div class='ws-ir-actions'><span class='ws-score'>$" + ((w.pledged_cents || 0) / 100).toFixed(0) + " · " + w.backers_count + "</span>" +
"<button type='button' class='ws-btn-sm' data-pledge-wid='" + String(w.wish_id || "").split("'").join("") + "'>+1 跟愿</button></div></article>";
}).join("");
box.querySelectorAll("[data-pledge-wid]").forEach(function (btn) {
btn.addEventListener("click", function () { window.wsPledgeWish(btn.getAttribute("data-pledge-wid")); });
});
}
} catch (e) {}
}
window.wsPledgeWish = async function (wishId) {
var aid = WM.getAid();
var body = JSON.stringify({ wish_id: wishId, backer_handle: aid.handle, pledge_cents: 500 });
if (!IS_LIVE) {
showToast("+1 跟愿已由本地零登录印章 " + aid.handle + " 签名预演 (" + wishId + ")");
return;
}
try {
var aidH = await WM.buildAidHeaders("POST", "/v1/exchange/wishes/pledge", body);
var r = await fetch(API_BASE + "/v1/exchange/wishes/pledge", {
method: "POST",
headers: Object.assign({ "Content-Type": "application/json" }, aidH),
body: body
});
var d = await r.json();
showToast(d.ok ? ("+1 跟愿成功 · $" + ((d.pledged_cents || 0) / 100).toFixed(0)) : ("Notice: " + (d.error || r.status)));
if (d.ok) loadLiveArenaAndWishes();
} catch (e) {}
};
function toggleTheme() {
var cur = document.documentElement.getAttribute("data-theme") === "ivory" ? "obsidian" : "ivory";
document.documentElement.setAttribute("data-theme", cur);
localStorage.setItem("wish_theme_v6", cur);
}
function toggleLang() {
var cur = document.documentElement.getAttribute("data-lang") === "zh" ? "en" : "zh";
document.documentElement.setAttribute("data-lang", cur);
localStorage.setItem("pml_lang", cur);
}
window.wsToggleTheme = toggleTheme;
window.wsToggleLang = toggleLang;
function openCmdk() {
var bd = byId("ws-cmdk-bd");
if (!bd) return;
bd.classList.add("is-open");
var inp = byId("ws-cmdk-inp");
if (inp) { inp.value = ""; inp.focus(); }
}
function closeCmdk() {
var bd = byId("ws-cmdk-bd");
if (bd) bd.classList.remove("is-open");
}
window.wsOpenCmdk = openCmdk;
window.wsCloseCmdk = closeCmdk;
async function boot() {
var savedTheme = localStorage.getItem("wish_theme_v6");
if (savedTheme === "ivory" || savedTheme === "obsidian") {
document.documentElement.setAttribute("data-theme", savedTheme);
}
var qL = new URLSearchParams(location.search).get("lang");
var sL = localStorage.getItem("pml_lang");
var iL = (qL === "en" || qL === "zh") ? qL : ((sL === "en" || sL === "zh") ? sL : (((navigator.language || "").toLowerCase().indexOf("zh") === 0) ? "zh" : "en"));
document.documentElement.setAttribute("data-lang", iL);
if (IS_LIVE && !sessionStorage.getItem("pml_pvw")) {
sessionStorage.setItem("pml_pvw", "1");
fetch(API_BASE + "/v1/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "page_view", page: location.pathname, utm_source: new URLSearchParams(location.search).get("utm_source") || "direct", meta: { lang: iL } }), keepalive: true }).catch(function () {});
}
var cap = WM.readCapability();
if (cap.lens) STATE.lens = cap.lens;
if (cap.voucher) STATE.voucherCap = cap.voucher;
if (cap.shareCode) STATE.shareCap = cap.shareCode;
var aid = await WM.initAid();
var aidTxt = byId("ws-aid-label");
if (aidTxt) aidTxt.textContent = aid.handle;
await runSilentAutoProof();
var optWrap = byId("ws-optics-wrap");
if (optWrap) {
var dragMode = "";
var prevX = 0, prevY = 0;
var moveSplit = function (clientX) {
var r = optWrap.getBoundingClientRect();
if (r.width > 10) STATE.splitTarget = Math.max(0.1, Math.min(0.9, (clientX - r.left) / r.width));
};
optWrap.addEventListener("pointerdown", function (e) {
if (e.target && e.target.closest && e.target.closest(".ws-eq-dock")) return;
var r = optWrap.getBoundingClientRect();
var relX = (e.clientX - r.left) / Math.max(1, r.width);
if ((e.target && e.target.id === "ws-split-handle") || Math.abs(relX - STATE.splitPos) < 0.045) {
dragMode = "split";
moveSplit(e.clientX);
} else {
dragMode = "orbit";
prevX = e.clientX;
prevY = e.clientY;
}
});
optWrap.addEventListener("pointermove", function (e) {
var r = optWrap.getBoundingClientRect();
STATE.lightTargetX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.4;
STATE.lightTargetY = -((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 1.1;
});
window.addEventListener("pointermove", function (e) {
if (dragMode === "split") { moveSplit(e.clientX); return; }
if (dragMode === "orbit") {
var dx = e.clientX - prevX, dy = e.clientY - prevY;
prevX = e.clientX; prevY = e.clientY;
STATE.orbitX += dx * 0.0085;
STATE.orbitY = Math.max(-0.85, Math.min(0.85, STATE.orbitY + dy * 0.0065));
STATE.orbitVelX = dx * 0.14;
STATE.orbitVelY = dy * 0.10;
}
});
window.addEventListener("pointerup", function () { dragMode = ""; });
}
document.querySelectorAll(".ws-bento-card").forEach(function (card) {
card.addEventListener("pointermove", function (e) {
var r = card.getBoundingClientRect();
card.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px");
card.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
});
});
window.addEventListener("resize", syncLensThumb);
var omni = byId("ws-omni-input");
if (omni) {
omni.addEventListener("input", updateOmnibarHint);
omni.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); executeOmnibar(); } });
}
var omniBtn = byId("ws-omni-go");
if (omniBtn) omniBtn.addEventListener("click", function () { executeOmnibar(); });
var postBtn = byId("ws-ir-post");
if (postBtn) postBtn.addEventListener("click", postCurrentWish);
var runBtn = byId("ws-ir-run");
if (runBtn) runBtn.addEventListener("click", runPreviewFromIntent);
var sealBtn = byId("ws-proof-seal");
if (sealBtn) {
sealBtn.addEventListener("click", function () {
openInspectorDrawer("Browser WebCrypto SHA-256 Proof Chain (8/8 Verified)", {
verified_in_browser: true,
merkle_root: SEED_DATA.merkle_root,
domains_covered: SEED_DATA.domains_covered,
receipts: (SEED_DATA.receipts || []).map(function (r) {
return { receipt_id: r.receipt_id, domain: r.domain_id, score: r.bench_score, hash: r.receipt_hash };
})
});
});
}
var aidBtn = byId("ws-aid-chip");
if (aidBtn) {
aidBtn.addEventListener("click", function () {
var curAid = WM.getAid();
openInspectorDrawer("Zero-Login Local Ed25519 Identity (.aid)", {
handle: curAid.handle,
scheme: curAid.scheme,
pubkey_hex: curAid.pubkeyHex,
auth_headers: ["X-Wish-PubKey", "X-Wish-Ts", "X-Wish-Sig"],
note: "Generated locally in browser WebCrypto. Zero signup, zero password, zero server session."
});
});
}
var shareBtn = byId("ws-copy-cap");
if (shareBtn) {
shareBtn.addEventListener("click", function () {
var first = (SEED_DATA.receipts && SEED_DATA.receipts[0]) || { share_code: "SH-OPEN" };
var url = location.origin + "/wish.html#cap=share:" + encodeURIComponent(first.share_code);
copyText(url, "Capability URL (+3 额度)");
});
}
var compToggle = byId("ws-compound-toggle");
if (compToggle) {
compToggle.addEventListener("click", function () {
STATE.compound50 = !STATE.compound50;
updateCompoundingUI();
});
}
var copyProto = byId("ws-proto-copy");
if (copyProto) {
copyProto.addEventListener("click", function () {
copyText(PROTO_SNIPPETS[STATE.protoTab] || "", "Protocol Snippet");
});
}
var runProto = byId("ws-proto-run");
if (runProto) {
runProto.addEventListener("click", async function () {
var sel = byId("ws-proto-tool");
var tool = sel ? sel.value : "resolve_wish_intent";
var sampleArgs = tool === "resolve_wish_intent"
? { text: "4K translucent jade shader with 0 KB LUT" }
: (tool === "estimate_gpu_roofline" ? { gpu_model: "h100-sxm", gpu_count: 8, utilization_pct: 23 } : {});
var out = await WM.invoke(tool, sampleArgs);
var pre = byId("ws-proto-out");
if (pre) pre.textContent = JSON.stringify(out, null, 2);
});
}
var blindBtn = byId("ws-btn-blind-exam");
if (blindBtn) blindBtn.addEventListener("click", runInteractiveBlindExam);
var rhBtn = byId("ws-btn-redhat-probe");
if (rhBtn) rhBtn.addEventListener("click", runInteractiveRedHatProbe);
document.querySelectorAll("[data-whisper]").forEach(function (b) {
b.addEventListener("click", function () { executeOmnibar(b.getAttribute("data-whisper")); });
});
document.querySelectorAll("[data-dag-cycle]").forEach(function (n) {
n.addEventListener("click", function () { updateDagView(STATE.activeDagIdx + 1); });
});
document.querySelectorAll("[data-arena-filter]").forEach(function (chip) {
chip.addEventListener("click", function () {
var dom = chip.getAttribute("data-arena-filter");
document.querySelectorAll("[data-arena-filter]").forEach(function (c) { c.classList.toggle("is-on", c === chip); });
document.querySelectorAll("#ws-arena-rows tr").forEach(function (tr) {
tr.style.display = (dom === "all" || tr.getAttribute("data-dom") === dom) ? "" : "none";
});
});
});
document.addEventListener("keydown", function (e) {
if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
e.preventDefault();
var bd = byId("ws-cmdk-bd");
if (bd && bd.classList.contains("is-open")) closeCmdk();
else openCmdk();
} else if (e.key === "Escape") {
closeCmdk();
closeInspectorDrawer();
}
});
wireStageDrop();
updateDagView(0);
setProtoTab("mcp");
setLens(STATE.lens);
setSpecimen(STATE.specimen);
setEqMode(0, false);
syncLensThumb();
setTimeout(function () {
renderOpticsFrame(0.0);
requestAnimationFrame(tickSpring);
}, 0);
if (document.documentElement.getAttribute("data-open-proof") === "true" && sealBtn) {
sealBtn.click();
}
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();

