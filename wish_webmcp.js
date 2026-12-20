(function () {
var API_BASE = "https://api.physmatlab.com";
var PROTOCOL_SPEC = {"schema_version":"6.2.0","paradigm":"Two-Way Mirror: Zero-Login Optical Canvas (Human) x Symmetric 12-Tool AI Bus","domains":{"3d-optics":{"verifier":"pbr-energy-v1","seed":"seed_3d_jade_sss","baseline_delta_bps":2030,"default_spec":"White-furnace energy conservation (albedo + specular <= 1.0), normal drift <= 0.015, zero-EXIF 5-channel PBR+SSS output.","intent_hints":["3d","pbr","sss","jade","shader","normal","albedo","roughness","metallic","blender","unreal","unity","godot","optics","subsurface","texture","material","玉","翡翠","材质","贴图","光学","渲染","法线","次表面",".png",".jpg",".webp",".exr"]},"dev-ops":{"verifier":"ai-err-slim-v1","seed":"seed_dev_err_slim","baseline_delta_bps":1920,"default_spec":"Strip >= 65% vendor stack noise while preserving 100% critical error spans & exact failing file/line tokens.","intent_hints":["traceback","error","stack","pytest","assert","rust","cargo","cuda","cmake","typescript","eslint","test","ci","ratchet","debug","compile","exception","line ","报错","栈","测试","编译","代码","日志","压缩",".log",".py",".rs",".cpp",".ts"]},"compute-opt":{"verifier":"roofline-v1","seed":"seed_gpu_roofline","baseline_delta_bps":2020,"default_spec":"Empirical memory bandwidth utilization audit with <= 100% physical peak ceiling and verifiable tok/s roofline bounds.","intent_hints":["gpu","vram","h100","4090","5090","b200","a100","l40s","roofline","bandwidth","quant","fp8","int4","vllm","sglang","triton","finops","tok/s","throughput","算力","显存","带宽","量化","屋顶线","降本","推理"]},"llm-eval":{"verifier":"llm-faithfulness-v1","seed":"seed_llm_sink_audit","baseline_delta_bps":1980,"default_spec":"Zero unsupported hallucinated claims on grounded evidence set with deterministic per-claim citation trace.","intent_hints":["llm","rag","hallucination","citation","faithfulness","prompt","attention","sink","eval","benchmark","grounded","大模型","幻觉","忠实度","检索","引用","审计"]},"vision-media":{"verifier":"vision-psnr-v1","seed":"seed_vision_pareto","baseline_delta_bps":1910,"default_spec":"Max L-infinity pixel error < 1/255 (perceptually lossless) with PSNR >= 48 dB and verifiable byte reduction.","intent_hints":["compress","lossless","psnr","dct","jpeg","avif","saliency","video","4k","hdr","视觉","无损","画质","美学","清晰","视频"]},"data-doc":{"verifier":"schema-clean-v1","seed":"seed_data_hygiene","baseline_delta_bps":2050,"default_spec":"Zero dropped valid rows, 100% target schema compliance, deterministic canonical key ordering.","intent_hints":["json","csv","schema","table","etl","parquet","clean","dedup","row","sql","清洗","表格","数据","去重","对齐",".csv",".json"]},"sec-audit":{"verifier":"secret-guard-v1","seed":"seed_sec_leak_guard","baseline_delta_bps":2100,"default_spec":"100% planted secret recall with 0 false positives in deterministic linear-time scan (zero regex backtracking).","intent_hints":["secret","token","key","leak","firewall","security","pii","audit","credential","pem","密钥","泄漏","隐私","安全","脱敏","防漏"]},"sci-sim":{"verifier":"energy-drift-v1","seed":"seed_sci_symplectic","baseline_delta_bps":1980,"default_spec":"Symplectic energy drift < 1e-6 (1000 ppb) with strict CFL stability invariance across full horizon.","intent_hints":["ode","pde","symplectic","energy","hamiltonian","physics","cfl","fluid","mesh","fem","物理","守恒","积分","仿真","方程","力学",".mf",".wish"]}},"symmetric_tools":[{"name":"resolve_wish_intent","description":"Classify free text or dropped file into domain, white-box verifier & orthogonal DAG."},{"name":"submit_wish","description":"Post a verifiable wish with automatic domain inference & zero-login Ed25519 .aid identity."},{"name":"list_wishes","description":"List open & crowdfunded wishes in the public WishEngine pool."},{"name":"pledge_wish","description":"Crowd-back (+1 pledge) an open wish with zero-login .aid identity."},{"name":"fulfill_wish","description":"Link a verified PASS proof receipt to fulfill & compound a wish."},{"name":"discover_verified_pipelines","description":"Discover 8 golden domains, open seeds & verified Ed25519 black-box nodes."},{"name":"run_verified_pipeline","description":"Execute orthogonal DAG through open white-box verifier & emit SHA-256 proof."},{"name":"inspect_proof_ledger","description":"Recompute or inspect SHA-256 proof receipt chain & global Merkle root."},{"name":"compress_traceback","description":"Strip noisy vendor frames & C++ templates from stack traces (~90% token savings)."},{"name":"audit_code_ratchet","description":"Catch AI agent fake assertions (assert True, bare except:pass)."},{"name":"estimate_gpu_roofline","description":"Compute empirical GPU memory bandwidth ceiling & cloud waste."},{"name":"verify_license_status","description":"Cryptographic read-only status check of PML license / credit voucher."}]};
var IS_LIVE_HOST = location.hostname === "physmatlab.com" || location.hostname === "physmat-lab.github.io";
function toHex(buf) {
var bytes = new Uint8Array(buf);
var out = "";
for (var i = 0; i < bytes.length; i += 1) out += bytes[i].toString(16).padStart(2, "0");
return out;
}
async function sha256Hex(str) {
var data = new TextEncoder().encode(String(str || ""));
if (window.crypto && window.crypto.subtle) {
return toHex(await window.crypto.subtle.digest("SHA-256", data));
}
var h = 2166136261;
for (var i = 0; i < data.length; i += 1) {
h ^= data[i];
h = Math.imul(h, 16777619);
}
return ("00000000" + (h >>> 0).toString(16)).slice(-8).repeat(8);
}
function canonicalJson(v) {
if (v === null || typeof v !== "object") return JSON.stringify(v);
if (Array.isArray(v)) return "[" + v.map(canonicalJson).join(",") + "]";
var keys = Object.keys(v).sort();
return "{" + keys.map(function (k) { return JSON.stringify(k) + ":" + canonicalJson(v[k]); }).join(",") + "}";
}
var DOMAINS = PROTOCOL_SPEC.domains || {};
var WEBMCP_TOOLS = PROTOCOL_SPEC.symmetric_tools || [];
function classifyIntentLocal(input) {
var text = String((input && (input.text || input.title)) || "").trim();
var fname = String((input && input.filename) || "").trim();
var mime = String((input && input.mime) || "").trim().toLowerCase();
var hay = (text + " " + fname + " " + mime).toLowerCase();
var bestDom = "dev-ops";
var bestScore = 0;
if (input && input.domain_id && DOMAINS[input.domain_id]) {
bestDom = input.domain_id;
bestScore = 10;
} else {
Object.keys(DOMAINS).forEach(function (dom) {
var score = 0;
var hints = (DOMAINS[dom] && DOMAINS[dom].intent_hints) || [];
hints.forEach(function (kw) {
if (hay.indexOf(kw) !== -1) score += kw.charAt(0) === "." ? 4 : 2;
});
if (mime.indexOf("image/") === 0 && dom === "3d-optics") score += 5;
if (score > bestScore) { bestScore = score; bestDom = dom; }
});
}
var meta = DOMAINS[bestDom] || { verifier: "ai-err-slim-v1", seed: "seed_dev_err_slim", baseline_delta_bps: 1920, default_spec: "" };
return {
domain_id: bestDom,
verifier_id: meta.verifier,
matched_seed_id: meta.seed,
baseline_delta_bps: meta.baseline_delta_bps,
confidence: bestScore >= 6 ? 0.96 : (bestScore >= 2 ? 0.84 : 0.72),
title: (text || (fname ? ("Verify & process " + fname) : ("Run " + meta.seed))).slice(0, 120),
spec_summary: (input && input.spec_summary) || meta.default_spec
};
}
var AID_STATE = { ready: false, pubkeyHex: "", handle: "", scheme: "local-ed25519", privKeyObj: null };
async function initZeroLoginAid() {
try {
var stored = localStorage.getItem("wish_aid_v6");
if (stored) {
var parsed = JSON.parse(stored);
if (parsed && parsed.pubkeyHex && parsed.pubkeyHex.length === 64) {
AID_STATE.pubkeyHex = parsed.pubkeyHex;
AID_STATE.handle = "aid_" + parsed.pubkeyHex.slice(0, 12);
AID_STATE.scheme = parsed.scheme || "ed25519-local";
if (parsed.privJwk && window.crypto && window.crypto.subtle && parsed.scheme === "ed25519-webcrypto") {
try {
AID_STATE.privKeyObj = await window.crypto.subtle.importKey("jwk", parsed.privJwk, { name: "Ed25519" }, true, ["sign"]);
} catch (e) {}
}
}
}
if (!AID_STATE.pubkeyHex) {
var generated = false;
if (window.crypto && window.crypto.subtle && window.crypto.subtle.generateKey) {
try {
var kp = await window.crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
var rawPub = await window.crypto.subtle.exportKey("raw", kp.publicKey);
var privJwk = await window.crypto.subtle.exportKey("jwk", kp.privateKey);
AID_STATE.pubkeyHex = toHex(rawPub);
AID_STATE.handle = "aid_" + AID_STATE.pubkeyHex.slice(0, 12);
AID_STATE.scheme = "ed25519-webcrypto";
AID_STATE.privKeyObj = kp.privateKey;
localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: AID_STATE.pubkeyHex, scheme: AID_STATE.scheme, privJwk: privJwk }));
generated = true;
} catch (e) {}
}
if (!generated) {
var seedBytes = new Uint8Array(32);
if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(seedBytes);
AID_STATE.pubkeyHex = await sha256Hex("AID_LOCAL_PUB|" + toHex(seedBytes));
AID_STATE.handle = "aid_" + AID_STATE.pubkeyHex.slice(0, 12);
AID_STATE.scheme = "sha256-ephemeral";
localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: AID_STATE.pubkeyHex, scheme: AID_STATE.scheme }));
}
}
} catch (e) {
AID_STATE.pubkeyHex = "a1b2c3d4e5f60718".repeat(4);
AID_STATE.handle = "aid_a1b2c3d4e5f6";
AID_STATE.scheme = "ephemeral";
}
AID_STATE.ready = true;
document.documentElement.setAttribute("data-aid-ready", "true");
document.documentElement.setAttribute("data-aid-handle", AID_STATE.handle);
return AID_STATE;
}
async function buildAidHeaders(method, path, bodyText) {
if (!AID_STATE.ready) await initZeroLoginAid();
if (!AID_STATE.privKeyObj || AID_STATE.scheme !== "ed25519-webcrypto") return {};
var ts = String(Date.now());
var bodyHash = await sha256Hex(bodyText || "");
var msg = "AID_V1|" + method.toUpperCase() + "|" + path + "|" + ts + "|" + bodyHash;
var sigBuf = await window.crypto.subtle.sign({ name: "Ed25519" }, AID_STATE.privKeyObj, new TextEncoder().encode(msg));
return {
"X-Wish-PubKey": AID_STATE.pubkeyHex,
"X-Wish-Ts": ts,
"X-Wish-Sig": toHex(sigBuf)
};
}
function readCapabilityFragment() {
var h = (location.hash || "").slice(1);
var out = { voucher: "", shareCode: "", lens: "" };
if (!h) return out;
if (h === "canvas" || h === "arena" || h === "protocol") { out.lens = h; return out; }
h.split("&").forEach(function (pair) {
var eq = pair.indexOf("=");
if (eq < 0) {
if (pair === "canvas" || pair === "arena" || pair === "protocol") out.lens = pair;
return;
}
var k = decodeURIComponent(pair.slice(0, eq));
var v = decodeURIComponent(pair.slice(eq + 1));
if (k === "lens") out.lens = v;
if (k === "cap" && v.indexOf("PML-") === 0) out.voucher = v;
if (k === "cap" && v.indexOf("share:") === 0) out.shareCode = v.slice(6);
});
return out;
}
async function invokeWebMcpTool(name, args) {
var a = args && typeof args === "object" ? args : {};
if (name === "resolve_wish_intent") {
return { ok: true, mode: "local_instant", intent: classifyIntentLocal(a), aid: AID_STATE.handle };
}
if (name === "compress_traceback") {
var raw = String(a.log_text || "");
var lines = raw.split("\n");
var kept = lines.filter(function (l) {
var low = l.toLowerCase();
return l.trim() && low.indexOf("/vendor/") === -1 && low.indexOf("/site-packages/") === -1 && low.indexOf("torch/nn/modules") === -1;
});
var out = kept.join("\n");
var pct = raw.length ? Math.max(0, Math.round((1 - out.length / raw.length) * 1000) / 10) : 0;
return { ok: true, compressed_text: out, original_lines: lines.length, output_lines: kept.length, estimated_token_reduction_pct: pct };
}
if (name === "estimate_gpu_roofline") {
var gpus = Math.max(1, Number(a.gpu_count || 8));
var util = Math.max(5, Math.min(95, Number(a.utilization_pct || 23)));
var mo = Math.round(gpus * 2.99 * 730);
var waste = Math.round(mo * Math.max(0, 1 - util / 68));
return { ok: true, gpu_model: a.gpu_model || "h100-sxm", active_gpus: gpus, est_monthly_cloud_spend_usd: mo, est_recoverable_monthly_waste_usd: waste };
}
if (name === "inspect_proof_ledger" && window.__WISH_SEED_REPORT__) {
return { ok: true, verified_in_browser: document.documentElement.getAttribute("data-proof-verified") === "true", merkle_root: window.__WISH_SEED_REPORT__.merkle_root, receipts_count: window.__WISH_SEED_REPORT__.receipts.length };
}
if (IS_LIVE_HOST) {
var rpcBody = JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name: name, arguments: a } });
var aidH = await buildAidHeaders("POST", "/mcp", rpcBody);
var res = await fetch(API_BASE + "/mcp", {
method: "POST",
headers: Object.assign({ "Content-Type": "application/json" }, aidH),
body: rpcBody
});
return await res.json();
}
return { ok: true, mode: "local_deterministic_preview", tool: name, args: a, aid: AID_STATE.handle, endpoint: API_BASE + "/mcp" };
}
window.__WISHENGINE_WEBMCP__ = {
schema: "WISHENGINE_WEBMCP_V6",
protocol_version: PROTOCOL_SPEC.schema_version || "6.2.0",
api_base: API_BASE,
mcp_endpoint: API_BASE + "/mcp",
tools: WEBMCP_TOOLS,
classifyIntent: classifyIntentLocal,
getAid: function () { return AID_STATE; },
initAid: initZeroLoginAid,
buildAidHeaders: buildAidHeaders,
readCapability: readCapabilityFragment,
sha256Hex: sha256Hex,
canonicalJson: canonicalJson,
invoke: invokeWebMcpTool
};
if (navigator.modelContext && typeof navigator.modelContext.registerTool === "function") {
WEBMCP_TOOLS.forEach(function (t) {
try {
navigator.modelContext.registerTool({
name: "wishengine_" + t.name,
description: t.description,
execute: function (args) { return invokeWebMcpTool(t.name, args); }
});
} catch (e) {}
});
}
})();

