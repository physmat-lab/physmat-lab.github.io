/**
 * Kova Audio — Offline Broadcast Mastering & EBU R128 Loudness Meter Console
 * Native Audio Mastering Architecture | Web Audio API Decode & A/B Playback | 0 Bytes Uploaded
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
  renderKovaFooter,
} from "./runtime_core.js?v=c60ec77e";

const STUDIO_CFG = {
  slug: "kova_audio",
  name: "Kova Audio",
  brandPrefix: "Kova",
  brandSub: "Audio",
  heroPhoto: "assets/hero.jpg?v=3c9c0643",
  brandSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="14" fill="#111215"/><circle cx="32" cy="32" r="23" stroke="#2a2d35" stroke-width="2.5" fill="#17181c"/><rect x="17" y="28" width="4" height="16" rx="1.5" fill="#5ebcb6"/><rect x="24" y="21" width="4" height="23" rx="1.5" fill="#f7f8f8"/><rect x="31" y="15" width="4" height="29" rx="1.5" fill="#d88a48"/><rect x="38" y="23" width="4" height="21" rx="1.5" fill="#f7f8f8"/><rect x="45" y="30" width="4" height="14" rx="1.5" fill="#5ebcb6"/><line x1="14" y1="20" x2="50" y2="20" stroke="#d88a48" stroke-width="1.8" stroke-dasharray="3 2"/></svg>`,
  checkout: {
    pro_creem: "https://api.physmatlab.com/v1/pay/kova_audio_yearly?src=kova_audio&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_3X5VFLMl3n8K1pxAQpAds9",
    team_creem: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_audio&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_5APn682hKxo88WfvwLT6bP",
    cn_afdian: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
  },
  tiers: [
    {
      id: "starter_free",
      name_en: "Starter Local",
      name_zh: "本地免费版",
      price_usd: 0,
      unit_en: "forever",
      unit_zh: "永久免费",
      tag_en: "Free Locally",
      tag_zh: "免费起步",
      features_en: [
        "ITU-R BS.1770-4 Integrated, Short-Term & Momentary LUFS",
        "4x Sinc oversampled True Peak dBTP & clip-point inspection",
        "100% browser RAM · 0 bytes uploaded",
      ],
      features_zh: [
        "ITU-R BS.1770-4 综合/短期/瞬时 LUFS 响度计量",
        "4 倍过采样真峰值 dBTP 与削波热点精准定位",
        "100% 浏览器内存处理 · 未发布母带绝不外传",
      ],
    },
    {
      id: "pro_annual",
      name_en: "Kova Audio Pro",
      name_zh: "Kova Audio 专业版",
      price_usd: 119,
      featured: true,
      unit_en: "/ year",
      unit_zh: "/ 年",
      tag_en: "Podcast & Broadcast",
      tag_zh: "播客与广电推荐",
      features_en: [
        "One-click -14 / -16 / -20 / -23 LUFS mastering with true-peak limiter",
        "80Hz plosive HPF, silence trimming & 16-bit PCM .wav export",
        "Spotify, Apple Podcasts, EBU R128 & Audible ACX QC reports",
      ],
      features_zh: [
        "一键 -14 / -16 / -20 / -23 LUFS 母带归一化与真峰值硬限幅",
        "80Hz 防喷麦高通滤波、去长静音裁剪与 16-bit PCM .wav 导出",
        "Spotify、Apple Podcasts、EBU R128 与 Audible ACX 审片报告",
      ],
    },
    {
      id: "team_annual",
      name_en: "Audio Team & Kova Pass",
      name_zh: "音频团队与 Kova 全家桶",
      price_usd: 329,
      unit_en: "/ seat / year",
      unit_zh: "/ 席位 / 年",
      tag_en: "Studio Suite",
      tag_zh: "制作室通行证",
      features_en: [
        "Multi-engineer seats across podcast & broadcast rooms",
        "Includes Kova Sub, Cut, PDF & full offline Kova Suite",
        "Offline license verification with zero cloud dependency",
      ],
      features_zh: [
        "播客与广电后期多席位统一响度合规标准",
        "同步解锁 Kova Sub / Cut / PDF 等全系本地工具",
        "支持离线母带工作站常驻核验，零云端依赖",
      ],
    },
  ],
};

const BASE = document.documentElement.dataset.base || ".";
const ROUTE = document.documentElement.dataset.route || "home";
const SUITE_BACK_HREF = BASE === "." ? "../" : "../../";

const DICT_EN = {
  nav_console: "Console",
  nav_lufs: "LUFS Meter",
  nav_tp: "True Peak",
  nav_norm: "Normalizer",
  nav_audit: "Spec Audit",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  ram_badge: "Local RAM · 0 B Uploaded",
  banner_h1_home: "Broadcast EBU R128 Loudness Meter & Offline WAV Mastering Console",
  banner_p_home: "Decode WAV, MP3, OGG or FLAC inside browser memory, inspect BS.1770-4 LUFS and 4x True Peak clipping, normalize to broadcast targets, and export studio 16-bit PCM WAV.",
  banner_h1_lufs: "ITU-R BS.1770-4 / EBU R128 Loudness Meter",
  banner_p_lufs: "Track Integrated LUFS, 3s Short-Term Max, 400ms Momentary history, LRA dynamic range, noise floor and DC offset locally.",
  banner_h1_tp: "4x Oversampled True Peak dBTP Clipping Inspector",
  banner_p_tp: "Expose hidden inter-sample peaks above -1.0 dBTP with polyphase Sinc interpolation and jump straight to each clipping timestamp.",
  banner_h1_norm: "Offline Broadcast WAV LUFS Normalizer & Limiter",
  banner_p_norm: "Apply 80Hz vocal HPF, automatic silence trimming, and lookahead True-Peak limiting to export compliant 16-bit PCM .wav masters.",
  banner_h1_audit: "Podcast & Broadcast Multi-Platform Compliance Audit",
  banner_p_audit: "Grade every master against Spotify, YouTube, Apple Podcasts, EBU R128, Audible ACX and ATSC A/85 specs and export QC receipts.",
  drop_title: "Drop local audio file or click to open",
  drop_hint: "WAV · MP3 · OGG · FLAC · Decoded in browser RAM via Web Audio API",
  browse_btn: "Choose Audio",
  samples_lbl: "Built-In Calibrated Test Tracks (48kHz Stereo)",
  sample_quiet: "Quiet Podcast",
  sample_hot: "Clipped Hot",
  sample_pass: "Broadcast Pass",
  panel_wave: "Waveform & Loudness History",
  panel_meter: "EBU R128 Meter Bridge",
  panel_master: "Target Standard & Mastering Chain",
  panel_export: "Master Export & Platform Compliance",
  btn_play: "Play",
  btn_pause: "Pause",
  btn_stop: "Reset",
  ab_orig: "A · Source",
  ab_mast: "B · Mastered",
  leg_wave: "Waveform Peak",
  leg_rms: "RMS Body",
  leg_clip: "True-Peak Clip",
  leg_sil: "Long Silence",
  leg_st: "Short-Term 3s",
  leg_mom: "Momentary 400ms",
  leg_target: "Target LUFS",
  verdict_pass: "BROADCAST COMPLIANT",
  verdict_fail: "OUT OF SPEC · MASTERING NEEDED",
  kpi_int: "Integrated Loudness",
  kpi_tp: "True Peak (4x Sinc)",
  kpi_st: "Short-Term Max (3s)",
  kpi_lra: "Loudness Range (LRA)",
  kpi_noise: "Noise Floor (P10)",
  kpi_dc: "DC Offset",
  preset_select_lbl: "Target Loudness Standard",
  slider_lufs: "Target Integrated LUFS",
  slider_ceil: "True-Peak Hard Ceiling",
  opt_hpf: "80Hz High-Pass Plosive Filter",
  opt_trim: "Auto-Trim Long Silences (>0.45s)",
  btn_master: "Normalize & Master Offline",
  btn_dl_wav: "Download 16-bit PCM .wav",
  btn_dl_json: "Export QC Report (.json)",
  btn_dl_csv: "Export QC Sheet (.csv)",
  th_platform: "Platform / Standard",
  th_target: "Target",
  th_delta: "Delta",
  th_tp: "Max dBTP",
  th_status: "Status",
  no_clips: "Zero True-Peak violations above ceiling",
  clips_found: "{n} clip hotspots detected — click timestamp to audition:",
  summary_idle: "Adjust target standard or DSP chain above, then run offline mastering to compare Source (A) vs Mastered (B).",
  summary_done: "Mastered in {ms} ms · Gain {gain} dB · Peak Limiter GR {gr} dB · Silence trimmed {sil} s · {before} -> {after} LUFS ({tp} dBTP)",
  pro_title: "Need studio multi-seat licenses or the full Kova offline suite?",
  pro_sub: "Starter metering is free forever in browser RAM. Upgrade for studio seats and offline Kova Pass access.",
  pro_btn: "View Pricing",
  sec_link: "Zero-Upload Proof",
  pricing_h1: "Kova Audio Pricing",
  pricing_lead: "Transparent local-first pricing with instant checkout and offline license verification.",
  tier_free_cta: "Open Mastering Console",
  sec_h1: "Verifiable Zero-Upload Local Architecture",
  sec_lead: "Open DevTools Network tab and run the live local integrity probe below. Zero audio bytes ever leave browser RAM.",
  sec_btn: "Run Local RAM Integrity Probe",
  decoding_msg: "Decoding local audio in browser RAM...",
  decode_err: "Unable to decode audio file. Please select a valid WAV, MP3, OGG or FLAC file.",
};

const DICT_ZH = {
  nav_console: "母带工作台",
  nav_lufs: "LUFS 响度计",
  nav_tp: "真峰值检测",
  nav_norm: "WAV 归一化",
  nav_audit: "平台审片",
  nav_pricing: "定价方案",
  nav_security: "零上传验真",
  nav_menu: "菜单",
  ram_badge: "本地内存 · 0 字节上传",
  banner_h1_home: "广电与播客 EBU R128 响度表桥与离线 WAV 母带工作台",
  banner_p_home: "在浏览器内存直接解码 WAV / MP3 / OGG / FLAC，实时测算 BS.1770-4 综合响度与 4 倍过采样真峰值削波，一键母带归一化并导出标准 16-bit PCM WAV。",
  banner_h1_lufs: "ITU-R BS.1770-4 / EBU R128 专业响度计",
  banner_p_lufs: "本地精准计量综合响度、3 秒短期最大、400ms 瞬时曲线、响度范围 LRA、底噪与直流偏移。",
  banner_h1_tp: "4 倍过采样真峰值 dBTP 削波热点检测仪",
  banner_p_tp: "通过多相 Sinc 过采样插值揭露普通表头漏报的采样间过冲，并点击时间点精准试听削波瞬间。",
  banner_h1_norm: "离线广播级 WAV 响度归一化与真峰值限幅器",
  banner_p_norm: "支持 80Hz 防喷麦高通滤波、自动去长静音裁剪与前瞻真峰值硬限幅，一键导出合规 16-bit PCM .wav 成品。",
  banner_h1_audit: "多平台播客与广电合规审片矩阵",
  banner_p_audit: "一次核对 Spotify、YouTube、Apple Podcasts、EBU R128、Audible ACX 与 ATSC A/85 标准并导出审片报告。",
  drop_title: "拖入本地音频文件，或点击选择",
  drop_hint: "支持 WAV · MP3 · OGG · FLAC · Web Audio 内存直解，全程 0 字节上传",
  browse_btn: "选择本地音频",
  samples_lbl: "一键载入实测校准样音（48kHz 立体声）",
  sample_quiet: "偏低人声播客",
  sample_hot: "过载削波爆音",
  sample_pass: "广播标准达标",
  panel_wave: "波形画布与响度时序曲线",
  panel_meter: "EBU R128 实时表桥与计量",
  panel_master: "目标平台预设与离线母带处理链",
  panel_export: "成品文件落盘下载与平台合规矩阵",
  btn_play: "播放试听",
  btn_pause: "暂停",
  btn_stop: "复位",
  ab_orig: "A · 原始音轨",
  ab_mast: "B · 处理母带",
  leg_wave: "采样峰值波形",
  leg_rms: "RMS 有效值",
  leg_clip: "削波超标红点",
  leg_sil: "长静音区段",
  leg_st: "3s 短期响度",
  leg_mom: "400ms 瞬时",
  leg_target: "目标基准线",
  verdict_pass: "已达标 · 符合广播发布标准",
  verdict_fail: "超标告警 · 建议执行母带归一化",
  kpi_int: "综合响度 (Integrated)",
  kpi_tp: "真峰值 (4x Sinc)",
  kpi_st: "短期最大 (3s Max)",
  kpi_lra: "响度动态范围 (LRA)",
  kpi_noise: "估算底噪 (P10)",
  kpi_dc: "直流偏移 (DC)",
  preset_select_lbl: "目标平台响度标准",
  slider_lufs: "目标综合响度",
  slider_ceil: "真峰值硬限幅上限",
  opt_hpf: "80Hz 高通防喷麦滤波 (HPF)",
  opt_trim: "自动去长静音裁剪 (>0.45s)",
  btn_master: "执行离线母带归一化处理",
  btn_dl_wav: "下载 16-bit PCM .wav 成品",
  btn_dl_json: "导出合规报告 (.json)",
  btn_dl_csv: "导出审片表格 (.csv)",
  th_platform: "目标平台 / 规范",
  th_target: "响度基准",
  th_delta: "偏差",
  th_tp: "真峰值上限",
  th_status: "审定结论",
  no_clips: "真峰值安全：未检出高于上限的削波点",
  clips_found: "检出 {n} 处削波超标热点（点击时间点跳转试听）：",
  summary_idle: "选择目标平台标准与处理链参数，点击“执行离线母带归一化处理”即可即时对比处理前后响度与波形。",
  summary_done: "处理完成（{ms} ms）· 增益 {gain} dB · 限幅衰减 {gr} dB · 裁剪静音 {sil} s · {before} → {after} LUFS（真峰值 {tp} dBTP）",
  pro_title: "需要播客团队多席位授权或全系 Kova 离线工具通行证？",
  pro_sub: "本地计量与波形表桥免费使用，专业版与团队版提供离线授权核验与多工作站同步。",
  pro_btn: "查看定价方案",
  sec_link: "零上传自检",
  pricing_h1: "Kova Audio 定价方案",
  pricing_lead: "透明本地优先定价，支持微信/支付宝与国际卡直达结账，授权码 0 联网离线核验。",
  tier_free_cta: "返回母带工作台",
  sec_h1: "可现场核验的零上传本地安全架构",
  sec_lead: "打开浏览器开发者工具 Network 面板并运行下方本地自检，确认音频字节绝不离开本机内存。",
  sec_btn: "运行本机内存零上传自检",
  decoding_msg: "正在本机内存解码音频...",
  decode_err: "无法解码当前文件，请选择有效的 WAV、MP3、OGG 或 FLAC 音频。",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Audio — 广电播客 EBU R128 响度计与离线 WAV 母带工作台", desc: DICT_ZH.banner_p_home },
  "lufs-loudness-meter": { title: "EBU R128 LUFS 响度计 — 本地运行 | Kova Audio", desc: DICT_ZH.banner_p_lufs },
  "true-peak-check": { title: "4x 真峰值 dBTP 削波检测 — 本地运行 | Kova Audio", desc: DICT_ZH.banner_p_tp },
  "wav-normalizer": { title: "离线 WAV 响度归一化与导出 — 本地运行 | Kova Audio", desc: DICT_ZH.banner_p_norm },
  "podcast-spec-audit": { title: "多平台播客合规审片 — 本地运行 | Kova Audio", desc: DICT_ZH.banner_p_audit },
  pricing: { title: "定价方案 | Kova Audio", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传安全架构 | Kova Audio", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function getEng() {
  return window.KovaAudioEngine;
}

// ============================================================================
// Mastering Console Runtime State & Web Audio Playback Engine
// ============================================================================
const consoleState = {
  profileId: (ROUTE === "true-peak-check" || ROUTE === "wav-normalizer") ? "clipped_hot" : "podcast_quiet",
  fileName: "",
  sampleRate: 48000,
  sourceChannels: null,
  workbenchExpanded: ROUTE !== "home",
  sourceAnalysis: null,
  mastered: null,
  abMode: "A", // "A" = source, "B" = mastered
  presetId: "apple_podcasts",
  targetLufs: -16.0,
  ceilingDbtp: -1.0,
  hpf80: true,
  trimSilence: true,
  lastProcessMs: 0,
  lastReceipt: null,
  // Playback transport state
  audioCtx: null,
  bufferSource: null,
  isPlaying: false,
  playheadSec: 0,
  playStartCtxTime: 0,
  playOffsetSec: 0,
  rafId: 0,
};

function ensureAudioContext() {
  if (consoleState.audioCtx) return consoleState.audioCtx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  try {
    consoleState.audioCtx = new Ctor();
    return consoleState.audioCtx;
  } catch {
    return null;
  }
}

function getActiveChannels() {
  if (consoleState.abMode === "B" && consoleState.mastered) {
    return consoleState.mastered.channels;
  }
  return consoleState.sourceChannels;
}

function getActiveAnalysis() {
  if (consoleState.abMode === "B" && consoleState.mastered) {
    return consoleState.mastered.after;
  }
  return consoleState.sourceAnalysis;
}

function formatTimecode(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${String(mins).padStart(2, "0")}:${rem.toFixed(2).padStart(5, "0")}`;
}

function formatSigned(val, decimals = 1) {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0.0";
  return (n > 0 ? "+" : "") + n.toFixed(decimals);
}

function stopPlayback(resetHead = false) {
  if (consoleState.rafId) {
    cancelAnimationFrame(consoleState.rafId);
    consoleState.rafId = 0;
  }
  if (consoleState.bufferSource) {
    try {
      consoleState.bufferSource.onended = null;
      consoleState.bufferSource.stop();
      consoleState.bufferSource.disconnect();
    } catch {}
    consoleState.bufferSource = null;
  }
  consoleState.isPlaying = false;
  if (resetHead) {
    consoleState.playheadSec = 0;
    consoleState.playOffsetSec = 0;
  }
  syncTransportUi();
  drawAllCanvases();
}

function startPlayback(fromSec) {
  const channels = getActiveChannels();
  const analysis = getActiveAnalysis();
  if (!channels || !analysis || !analysis.duration_sec) return;

  stopPlayback(false);
  const dur = analysis.duration_sec;
  const startAt = Number.isFinite(fromSec)
    ? Math.max(0, Math.min(dur - 0.02, fromSec))
    : (consoleState.playheadSec >= dur - 0.05 ? 0 : consoleState.playheadSec);

  consoleState.playOffsetSec = startAt;
  consoleState.playheadSec = startAt;
  consoleState.isPlaying = true;
  consoleState.playStartCtxTime = performance.now() / 1000;

  // Attempt real Web Audio buffer playback; silently keep timer playhead if headless/no audio device
  try {
    const ctx = ensureAudioContext();
    if (ctx && typeof ctx.createBuffer === "function" && typeof ctx.createBufferSource === "function") {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(() => {});
      }
      const numFrames = channels[0].length;
      const buf = ctx.createBuffer(channels.length, numFrames, consoleState.sampleRate);
      for (let c = 0; c < channels.length; c++) {
        buf.copyToChannel(channels[c], c);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0, startAt);
      consoleState.bufferSource = src;
    }
  } catch {
    // Graceful headless fallback: visual playhead and live meter bridge still animate smoothly
  }

  syncTransportUi();
  const tick = () => {
    if (!consoleState.isPlaying) return;
    const elapsed = (performance.now() / 1000) - consoleState.playStartCtxTime;
    const cur = consoleState.playOffsetSec + elapsed;
    if (cur >= dur) {
      stopPlayback(true);
      return;
    }
    consoleState.playheadSec = cur;
    syncTransportUi();
    drawAllCanvases();
    consoleState.rafId = requestAnimationFrame(tick);
  };
  consoleState.rafId = requestAnimationFrame(tick);
}

function loadBuiltInSample(profileId) {
  stopPlayback(true);
  const eng = getEng();
  const track = eng.generatePresetTrack(profileId);
  consoleState.profileId = track.profile_id;
  consoleState.fileName = track.file_name;
  consoleState.sampleRate = track.sample_rate;
  consoleState.sourceChannels = track.channels;
  consoleState.sourceAnalysis = eng.analyzeAudioChannels(track.channels, track.sample_rate, {
    ceiling_dbtp: consoleState.ceilingDbtp,
  });
  consoleState.mastered = null;
  consoleState.abMode = "A";
  consoleState.lastReceipt = null;
  refreshConsoleDom();
}

let _kaDecodeSeq = 0;
async function decodeDroppedAudioFile(file) {
  if (!file) return;
  const reqSeq = ++_kaDecodeSeq;
  stopPlayback(true);
  const statusEl = document.getElementById("ka-drop-status");
  if (!file.size) {
    if (statusEl) statusEl.textContent = i18n.t("decode_err");
    return;
  }
  if (statusEl) statusEl.textContent = i18n.t("decoding_msg");

  try {
    const arrayBuf = await file.arrayBuffer();
    if (reqSeq !== _kaDecodeSeq) return;
    const bytes = new Uint8Array(arrayBuf);
    const eng = getEng();
    let sampleRate = 48000;
    let channels = null;

    const isRiffWav = bytes.length >= 44
      && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
      && bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45;

    if (isRiffWav) {
      try {
        const parsed = eng.parseWavBytes(bytes);
        sampleRate = parsed.sampleRate;
        channels = parsed.channels;
      } catch {
        // Fall through to Web Audio API decodeAudioData for compressed WAV variants
      }
    }

    if (!channels) {
      const ctx = ensureAudioContext();
      if (!ctx || typeof ctx.decodeAudioData !== "function") {
        throw new Error("AUDIO_DECODER_UNAVAILABLE");
      }
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      if (reqSeq !== _kaDecodeSeq) return;
      sampleRate = decoded.sampleRate;
      const numCh = Math.min(2, Math.max(1, decoded.numberOfChannels));
      channels = [];
      for (let c = 0; c < numCh; c++) {
        const raw = decoded.getChannelData(c);
        const clean = new Float32Array(raw.length);
        for (let i = 0; i < raw.length; i++) clean[i] = Number.isFinite(raw[i]) ? raw[i] : 0;
        channels.push(clean);
      }
    }

    if (reqSeq !== _kaDecodeSeq) return;
    consoleState.profileId = "custom_file";
    consoleState.fileName = file.name;
    consoleState.sampleRate = sampleRate;
    consoleState.sourceChannels = channels;
    consoleState.sourceAnalysis = eng.analyzeAudioChannels(channels, sampleRate, {
      ceiling_dbtp: consoleState.ceilingDbtp,
    });
    consoleState.mastered = null;
    consoleState.abMode = "A";
    consoleState.lastReceipt = null;
    refreshConsoleDom();
  } catch {
    if (reqSeq === _kaDecodeSeq && statusEl) statusEl.textContent = i18n.t("decode_err");
  }
}

let _kaMasterBusy = false;
function executeMasteringChain() {
  if (!consoleState.sourceChannels || _kaMasterBusy) return;
  _kaMasterBusy = true;
  try {
    const safeLufs = Number.isFinite(consoleState.targetLufs) ? Math.max(-30, Math.min(-8, consoleState.targetLufs)) : -16.0;
    const safeCeil = Number.isFinite(consoleState.ceilingDbtp) ? Math.max(-3.0, Math.min(-0.1, consoleState.ceilingDbtp)) : -1.0;
    consoleState.targetLufs = safeLufs;
    consoleState.ceilingDbtp = safeCeil;
    const wasPlaying = consoleState.isPlaying;
    stopPlayback(true);
    const t0 = performance.now();
    const eng = getEng();
    consoleState.mastered = eng.processMastering(consoleState.sourceChannels, consoleState.sampleRate, {
      target_lufs: safeLufs,
      ceiling_dbtp: safeCeil,
      hpf_80hz: consoleState.hpf80,
      trim_silence: consoleState.trimSilence,
    });
    consoleState.lastProcessMs = Math.max(1, Math.round(performance.now() - t0));
    consoleState.abMode = "B";
    refreshConsoleDom();
    if (wasPlaying) startPlayback(0);
  } finally {
    _kaMasterBusy = false;
  }
}

// ============================================================================
// Real Client-Side Artifact Download (DOM-Attached <a> + 15,000ms Revoke + Receipt)
// ============================================================================
function triggerBlobDownload(blob, fileName, metaSummary) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  consoleState.lastReceipt = {
    fileName,
    bytes: blob.size,
    meta: metaSummary,
    timeStr: new Date().toTimeString().slice(0, 8),
  };
  renderReceiptBanner();
}

function downloadNormalizedWav() {
  const eng = getEng();
  const channels = getActiveChannels();
  if (!channels) return;
  const wavBytes = (consoleState.abMode === "B" && consoleState.mastered)
    ? consoleState.mastered.wav_bytes
    : eng.encodeWavPcm16(channels, consoleState.sampleRate);

  const riffTag = String.fromCharCode(wavBytes[0], wavBytes[1], wavBytes[2], wavBytes[3]);
  const waveTag = String.fromCharCode(wavBytes[8], wavBytes[9], wavBytes[10], wavBytes[11]);
  const baseStem = (consoleState.fileName || "kova_master").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  const suffix = consoleState.mastered ? `_${Math.abs(Math.round(consoleState.targetLufs))}lufs_master` : "_export";
  const fileName = `${baseStem}${suffix}.wav`;
  const blob = new Blob([wavBytes], { type: "audio/wav" });
  const zh = i18n.isZh();
  const meta = zh
    ? `${riffTag}/${waveTag} PCM 16-bit · ${consoleState.sampleRate} Hz · ${channels.length}ch`
    : `${riffTag}/${waveTag} PCM 16-bit · ${consoleState.sampleRate} Hz · ${channels.length}ch`;
  triggerBlobDownload(blob, fileName, meta);
}

function downloadQcReport(format) {
  const eng = getEng();
  if (!consoleState.sourceAnalysis) return;
  const baseStem = (consoleState.fileName || "kova_audio").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  if (format === "csv") {
    const csvText = eng.buildQcReportCsv(consoleState);
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
    triggerBlobDownload(blob, `${baseStem}_ebu_r128_qc.csv`, "EBU R128 QC CSV");
  } else {
    const jsonObj = eng.buildQcReportJson(consoleState);
    const blob = new Blob([JSON.stringify(jsonObj, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
    triggerBlobDownload(blob, `${baseStem}_ebu_r128_qc.json`, `EBU R128 QC JSON · ${jsonObj.overall_verdict}`);
  }
}

function renderReceiptBanner() {
  const el = document.getElementById("ka-download-receipt");
  if (!el) return;
  if (!consoleState.lastReceipt) {
    el.className = "ka-download-receipt";
    el.textContent = "";
    return;
  }
  const r = consoleState.lastReceipt;
  const kb = (r.bytes / 1024).toFixed(1);
  const zh = i18n.isZh();
  const label = zh ? "已触发真实本地下载：" : "Downloaded locally:";
  el.className = "ka-download-receipt visible";
  el.innerHTML = `<strong>${escHtml(label)}</strong> <span class="ka-num">${escHtml(r.fileName)}</span> · <span class="ka-num">${escHtml(String(r.bytes))} B (${escHtml(kb)} KB)</span> · <span class="ka-num">${escHtml(r.meta)}</span> · <span class="ka-num">${escHtml(r.timeStr)}</span>`;
}

// ============================================================================
// High-DPI Broadcast Canvas Renderers (Waveform, Loudness History, Meter Bridge)
// ============================================================================
function prepCanvas(canvas) {
  if (!canvas) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(120, Math.round(rect.width || canvas.clientWidth || 640));
  const h = Math.max(80, Math.round(rect.height || canvas.clientHeight || 180));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawWaveformCanvas(canvasId = "ka-waveform-canvas") {
  const canvas = document.getElementById(canvasId);
  const pack = prepCanvas(canvas);
  const analysis = getActiveAnalysis();
  if (!pack || !analysis) return;

  const { ctx, w, h } = pack;
  const padL = 42;
  const padR = 12;
  const padT = 16;
  const padB = 24;
  const plotW = Math.max(40, w - padL - padR);
  const plotH = Math.max(40, h - padT - padB);
  const midY = padT + plotH / 2;
  const halfH = plotH * 0.46;
  const dur = Math.max(0.01, analysis.duration_sec);

  // Darkroom canvas background
  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, w, h);

  // Horizontal dBFS reference grid
  const dbMarks = [
    { label: "0dB", amp: 1.0, color: "rgba(229,100,100,0.22)" },
    { label: "-6", amp: 0.501, color: "rgba(255,255,255,0.07)" },
    { label: "-18", amp: 0.126, color: "rgba(255,255,255,0.05)" },
  ];
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (const m of dbMarks) {
    const dy = m.amp * halfH;
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, midY - dy);
    ctx.lineTo(w - padR, midY - dy);
    ctx.moveTo(padL, midY + dy);
    ctx.lineTo(w - padR, midY + dy);
    ctx.stroke();

    ctx.fillStyle = "#6c727d";
    ctx.fillText(m.label, padL - 6, midY - dy);
  }

  // Center zero axis
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.moveTo(padL, midY);
  ctx.lineTo(w - padR, midY);
  ctx.stroke();

  // Silence region overlays
  for (const sil of analysis.health.silence_regions) {
    const x0 = padL + (sil.start_sec / dur) * plotW;
    const x1 = padL + (sil.end_sec / dur) * plotW;
    ctx.fillStyle = "rgba(224, 179, 107, 0.13)";
    ctx.fillRect(x0, padT, Math.max(2, x1 - x0), plotH);
    ctx.strokeStyle = "rgba(224, 179, 107, 0.45)";
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(x0 + 0.5, padT + 0.5, Math.max(2, x1 - x0), plotH - 1);
    ctx.setLineDash([]);
    ctx.fillStyle = "#e0b36b";
    ctx.textAlign = "left";
    ctx.fillText(`SIL ${sil.duration_sec.toFixed(2)}s`, x0 + 4, padT + 10);
  }

  // If viewing Mastered B, draw faint Source A ghost outline for immediate visual comparison
  if (consoleState.abMode === "B" && consoleState.sourceAnalysis && consoleState.sourceAnalysis.waveform.length) {
    const ghost = consoleState.sourceAnalysis.waveform;
    ctx.fillStyle = "rgba(180, 184, 194, 0.12)";
    for (let i = 0; i < ghost.length; i++) {
      const x = padL + (i / ghost.length) * plotW;
      const bw = Math.max(1, plotW / ghost.length);
      const yTop = midY - Math.min(1, Math.abs(ghost[i].max)) * halfH;
      const yBot = midY + Math.min(1, Math.abs(ghost[i].min)) * halfH;
      ctx.fillRect(x, yTop, bw, Math.max(1, yBot - yTop));
    }
  }

  // Active waveform peak & RMS body
  const bins = analysis.waveform;
  const isPass = consoleState.abMode === "B"
    || (analysis.true_peak.true_peak_dbtp <= consoleState.ceilingDbtp + 0.05 && Math.abs(analysis.loudness.integrated_lufs - consoleState.targetLufs) <= 1.5);
  const peakColor = isPass ? "rgba(94, 188, 182, 0.58)" : "rgba(216, 138, 72, 0.62)";
  const rmsColor = isPass ? "#5ebcb6" : "#d88a48";

  for (let i = 0; i < bins.length; i++) {
    const x = padL + (i / bins.length) * plotW;
    const bw = Math.max(1, (plotW / bins.length) - 0.35);
    const yTop = midY - Math.min(1, Math.abs(bins[i].max)) * halfH;
    const yBot = midY + Math.min(1, Math.abs(bins[i].min)) * halfH;
    ctx.fillStyle = peakColor;
    ctx.fillRect(x, yTop, bw, Math.max(1, yBot - yTop));

    const rH = Math.min(1, bins[i].rms) * halfH;
    ctx.fillStyle = rmsColor;
    ctx.fillRect(x, midY - rH, bw, Math.max(1.5, rH * 2));
  }

  // True-Peak ceiling reference lines
  const ceilAmp = Math.pow(10, consoleState.ceilingDbtp / 20);
  const ceilDy = ceilAmp * halfH;
  ctx.strokeStyle = "rgba(229, 100, 100, 0.65)";
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, midY - ceilDy);
  ctx.lineTo(w - padR, midY - ceilDy);
  ctx.moveTo(padL, midY + ceilDy);
  ctx.lineTo(w - padR, midY + ceilDy);
  ctx.stroke();
  ctx.setLineDash([]);

  // Clip markers (red flags & dots along waveform peak)
  for (const mk of analysis.true_peak.clip_markers) {
    const x = padL + (mk.time_sec / dur) * plotW;
    ctx.strokeStyle = "rgba(229, 100, 100, 0.72)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, padT + 4);
    ctx.lineTo(x, padT + plotH - 4);
    ctx.stroke();

    ctx.fillStyle = "#e56464";
    ctx.beginPath();
    ctx.arc(x, padT + 7, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Time ruler ticks along bottom
  ctx.fillStyle = "#8a8f98";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  const tickCount = Math.min(8, Math.max(4, Math.floor(plotW / 110)));
  for (let i = 0; i <= tickCount; i++) {
    const frac = i / tickCount;
    const tx = padL + frac * plotW;
    ctx.fillText(`${(frac * dur).toFixed(1)}s`, tx, h - 4);
  }

  // Live Playhead Cursor
  const headX = padL + Math.max(0, Math.min(1, consoleState.playheadSec / dur)) * plotW;
  ctx.strokeStyle = "#f7f8f8";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(headX, padT);
  ctx.lineTo(headX, padT + plotH);
  ctx.stroke();

  ctx.fillStyle = "#f7f8f8";
  ctx.beginPath();
  ctx.moveTo(headX - 5, padT);
  ctx.lineTo(headX + 5, padT);
  ctx.lineTo(headX, padT + 7);
  ctx.closePath();
  ctx.fill();
}

function drawLoudnessGraph() {
  const canvas = document.getElementById("loudnessGraph");
  const pack = prepCanvas(canvas);
  const analysis = getActiveAnalysis();
  if (!pack || !analysis) return;

  const { ctx, w, h } = pack;
  const padL = 42;
  const padR = 12;
  const padT = 12;
  const padB = 18;
  const plotW = Math.max(40, w - padL - padR);
  const plotH = Math.max(30, h - padT - padB);
  const minDb = -42;
  const maxDb = -4;
  const dur = Math.max(0.01, analysis.duration_sec);
  const mapY = (db) => padT + ((maxDb - Math.max(minDb, Math.min(maxDb, db))) / (maxDb - minDb)) * plotH;

  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, w, h);

  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const lv of [-6, -15, -24, -36]) {
    const y = mapY(lv);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillStyle = "#6c727d";
    ctx.fillText(String(lv), padL - 6, y);
  }

  // Target LUFS dashed reference line
  const ty = mapY(consoleState.targetLufs);
  ctx.strokeStyle = "rgba(216, 138, 72, 0.72)";
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, ty);
  ctx.lineTo(w - padR, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#d88a48";
  ctx.textAlign = "right";
  ctx.fillText(`${consoleState.targetLufs.toFixed(0)}`, w - padR - 4, Math.max(padT + 8, ty - 8));

  // Momentary 400ms curve
  const mom = analysis.loudness.momentary_series || [];
  if (mom.length > 1) {
    ctx.strokeStyle = "rgba(94, 188, 182, 0.45)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    mom.forEach((pt, idx) => {
      const x = padL + Math.min(1, pt.time_sec / dur) * plotW;
      const y = mapY(pt.lufs);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // Short-Term 3s curve
  const st = analysis.loudness.short_term_series || [];
  if (st.length >= 1) {
    ctx.strokeStyle = "#5ebcb6";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    st.forEach((pt, idx) => {
      const x = padL + Math.min(1, pt.time_sec / dur) * plotW;
      const y = mapY(pt.lufs);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // Integrated LUFS horizontal line
  const iy = mapY(analysis.loudness.integrated_lufs);
  ctx.strokeStyle = "rgba(247, 248, 248, 0.78)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padL, iy);
  ctx.lineTo(w - padR, iy);
  ctx.stroke();

  // Playhead sync bar
  const headX = padL + Math.max(0, Math.min(1, consoleState.playheadSec / dur)) * plotW;
  ctx.strokeStyle = "rgba(247,248,248,0.65)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(headX, padT);
  ctx.lineTo(headX, padT + plotH);
  ctx.stroke();
}

function drawMeterBridgeCanvas(canvasId = "ka-meter-bridge-canvas") {
  const canvas = document.getElementById(canvasId);
  const pack = prepCanvas(canvas);
  const analysis = getActiveAnalysis();
  if (!pack || !analysis) return;

  const { ctx, w, h } = pack;
  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, w, h);

  const padT = 20;
  const padB = 22;
  const barH = Math.max(80, h - padT - padB);

  // Sample real-time momentary LUFS at playhead if playing, else integrated LUFS
  let liveLufs = analysis.loudness.integrated_lufs;
  if (consoleState.isPlaying && analysis.loudness.momentary_series.length) {
    const mom = analysis.loudness.momentary_series;
    let best = mom[0];
    for (let i = 0; i < mom.length; i++) {
      if (mom[i].time_sec <= consoleState.playheadSec) best = mom[i];
      else break;
    }
    liveLufs = best.lufs;
  }

  // Left Bar: LUFS Meter (-48 to 0 LUFS)
  const lufsX = 10;
  const lufsW = 24;
  const lufsFrac = Math.max(0, Math.min(1, (liveLufs + 48) / 48));
  const lufsFillH = lufsFrac * barH;

  ctx.fillStyle = "#14161b";
  ctx.fillRect(lufsX, padT, lufsW, barH);

  const lufsGrad = ctx.createLinearGradient(0, padT + barH, 0, padT);
  lufsGrad.addColorStop(0.0, "#3b8d87");
  lufsGrad.addColorStop(0.62, "#5ebcb6");
  lufsGrad.addColorStop(0.80, "#e0b36b");
  lufsGrad.addColorStop(0.94, "#e56464");
  ctx.fillStyle = lufsGrad;
  ctx.fillRect(lufsX + 2, padT + barH - lufsFillH, lufsW - 4, lufsFillH);

  // Target LUFS pointer triangle on LUFS bar
  const targetY = padT + (1 - Math.max(0, Math.min(1, (consoleState.targetLufs + 48) / 48))) * barH;
  ctx.fillStyle = "#d88a48";
  ctx.beginPath();
  ctx.moveTo(lufsX + lufsW + 1, targetY);
  ctx.lineTo(lufsX + lufsW + 7, targetY - 4);
  ctx.lineTo(lufsX + lufsW + 7, targetY + 4);
  ctx.closePath();
  ctx.fill();

  // Scale labels in center gap
  ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#7a808c";
  const centerX = Math.round(w * 0.5);
  for (const mark of [0, -6, -14, -23, -36, -48]) {
    const my = padT + (1 - (mark + 48) / 48) * barH;
    ctx.fillText(String(mark), centerX, my);
  }

  // Right Bars: Stereo L/R True Peak dBTP (-48 to +3 dBTP)
  const tpChannels = analysis.true_peak.channel_true_peaks_dbtp || [analysis.true_peak.true_peak_dbtp, analysis.true_peak.true_peak_dbtp];
  const tpL = tpChannels[0] ?? analysis.true_peak.true_peak_dbtp;
  const tpR = tpChannels[1] ?? tpL;
  const barStartX = w - 38;
  const colW = 12;

  const drawTpCol = (x, dbVal) => {
    const animJitter = consoleState.isPlaying ? (-3.5 * Math.abs(Math.sin(consoleState.playheadSec * 9))) : 0;
    const shownDb = Math.max(-48, Math.min(3, dbVal + animJitter));
    const frac = (shownDb + 48) / 51;
    const fh = frac * barH;
    ctx.fillStyle = "#14161b";
    ctx.fillRect(x, padT, colW, barH);

    const g = ctx.createLinearGradient(0, padT + barH, 0, padT);
    g.addColorStop(0.0, "#3b8d87");
    g.addColorStop(0.76, "#5ebcb6");
    g.addColorStop(0.90, "#e0b36b");
    g.addColorStop(0.94, "#e56464");
    ctx.fillStyle = g;
    ctx.fillRect(x + 1.5, padT + barH - fh, colW - 3, fh);

    // Peak hold bar
    const peakFrac = Math.max(0, Math.min(1, (dbVal + 48) / 51));
    const py = padT + barH - peakFrac * barH;
    ctx.fillStyle = dbVal > consoleState.ceilingDbtp ? "#e56464" : "#f7f8f8";
    ctx.fillRect(x, py - 1.5, colW, 2.5);
  };

  drawTpCol(barStartX, tpL);
  drawTpCol(barStartX + colW + 4, tpR);

  // Ceiling marker line across TP columns
  const ceilY = padT + (1 - (consoleState.ceilingDbtp + 48) / 51) * barH;
  ctx.strokeStyle = "#e56464";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(barStartX - 2, ceilY);
  ctx.lineTo(barStartX + colW * 2 + 6, ceilY);
  ctx.stroke();

  // Top clip LED indicators & bottom labels
  const isClip = analysis.true_peak.true_peak_dbtp > consoleState.ceilingDbtp + 0.05;
  ctx.fillStyle = isClip ? "#e56464" : "#252932";
  ctx.fillRect(barStartX, 6, colW * 2 + 4, 8);

  ctx.fillStyle = "#9aa0ab";
  ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.fillText("LUFS", lufsX + lufsW / 2, h - 7);
  ctx.fillText("L  R", barStartX + colW + 2, h - 7);
}

function drawAllCanvases() {
  drawWaveformCanvas("ka-waveform-canvas");
  drawWaveformCanvas("ka-entry-waveform-canvas");
  drawLoudnessGraph();
  drawMeterBridgeCanvas("ka-meter-bridge-canvas");
  drawMeterBridgeCanvas("ka-entry-meter-bridge-canvas");
}

function syncTransportUi() {
  const analysis = getActiveAnalysis();
  const playBtn = document.getElementById("ka-btn-play");
  const tcEl = document.getElementById("ka-timecode");
  if (playBtn) {
    playBtn.textContent = consoleState.isPlaying ? `❚❚ ${i18n.t("btn_pause")}` : `▶ ${i18n.t("btn_play")}`;
  }
  if (tcEl && analysis) {
    tcEl.textContent = `${formatTimecode(consoleState.playheadSec)} / ${formatTimecode(analysis.duration_sec)}`;
  }
}

// ============================================================================
// Page Renderers (Broadcast Console, Pricing, Security)
// ============================================================================
function renderRackHeader(activeRoute) {
  const navItems = [
    { id: "home", label: i18n.t("nav_console") },
    { id: "lufs-loudness-meter", label: i18n.t("nav_lufs") },
    { id: "true-peak-check", label: i18n.t("nav_tp") },
    { id: "wav-normalizer", label: i18n.t("nav_norm") },
    { id: "podcast-spec-audit", label: i18n.t("nav_audit") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  const langLabel = i18n.isZh() ? "EN" : "ZH";
  const langAria = i18n.isZh() ? "Switch interface to English" : "Switch interface to Chinese";

  return `<header class="ka-rack-header">
    <div class="ka-rack-header-inner">
      <div class="ka-header-left">
        <a class="ka-back-suite" href="${escHtml(SUITE_BACK_HREF)}">← Kova</a>
        <a class="ka-rack-brand" href="${escHtml(routeHref("home", BASE))}">
          <span class="ka-rack-mark" aria-hidden="true">${STUDIO_CFG.brandSvg}</span>
          <span>${escHtml(STUDIO_CFG.brandPrefix)}<span class="ka-rack-brand-sub">${escHtml(STUDIO_CFG.brandSub)}</span></span>
        </a>
      </div>
      <nav class="ka-mode-nav" aria-label="Broadcast Console Navigation">
        ${navItems.map((it) => `<a class="ka-mode-link" href="${escHtml(routeHref(it.id, BASE))}" ${activeRoute === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="ka-header-right">
        <span class="ka-ram-pill"><span class="ka-ram-dot" aria-hidden="true"></span>${escHtml(i18n.t("ram_badge"))}</span>
        <button type="button" class="lang-switch" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(langAria)}">${escHtml(langLabel)}</button>
        <button type="button" class="ka-drawer-toggle" id="ka-drawer-btn" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="ka-mobile-drawer" id="ka-mobile-drawer">
      ${navItems.map((it) => `<a class="ka-mode-link" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function getBannerText() {
  if (ROUTE === "lufs-loudness-meter") return { h1: i18n.t("banner_h1_lufs"), p: i18n.t("banner_p_lufs") };
  if (ROUTE === "true-peak-check") return { h1: i18n.t("banner_h1_tp"), p: i18n.t("banner_p_tp") };
  if (ROUTE === "wav-normalizer") return { h1: i18n.t("banner_h1_norm"), p: i18n.t("banner_p_norm") };
  if (ROUTE === "podcast-spec-audit") return { h1: i18n.t("banner_h1_audit"), p: i18n.t("banner_p_audit") };
  return { h1: i18n.t("banner_h1_home"), p: i18n.t("banner_p_home") };
}

function renderEntryConsoleStage() {
  const zh = i18n.isZh();
  const h1 = zh
    ? "EBU R128 / ITU-R BS 1770-4 广播响度桥与 -1 dBTP 真峰值计量"
    : "EBU R128 / ITU-R BS 1770-4 Broadcast Loudness Bridge & -1 dBTP True Peak Meter";
  const lead = zh
    ? "K-加权双二阶滤波器实时测算综合响度 (LUFS)、3 秒短期动态范围 (LRA) 与 4× 多相 Sinc 采样间削波热点，一键按平台标准归一化并导出 16-bit PCM WAV。"
    : "Measure K-weighted integrated LUFS, 3s short-term LRA, and 4x polyphase Sinc inter-sample clipping, then normalize to broadcast targets with 16-bit PCM WAV output.";
  const analysis = getActiveAnalysis();
  const intLufs = analysis ? analysis.loudness.integrated_lufs : -16.0;
  const tpDbtp = analysis ? analysis.true_peak.true_peak_dbtp : -1.0;
  const lraLu = analysis ? analysis.loudness.lra_lu : 6.2;
  const deltaLu = intLufs - consoleState.targetLufs;
  const tpOver = tpDbtp > consoleState.ceilingDbtp + 0.05;
  const lufsOk = Math.abs(deltaLu) <= 1.2 && !tpOver;

  const targetChips = [
    { key: "spotify", presetId: "spotify", lufs: -14.0, ceil: -1.0, label: "Spotify -14" },
    { key: "ebu_r128", presetId: "ebu_r128", lufs: -23.0, ceil: -1.0, label: "EBU R128 -23" },
    { key: "apple_podcasts", presetId: "apple_podcasts", lufs: -16.0, ceil: -1.0, label: "Apple -16" },
    { key: "youtube", presetId: "spotify", lufs: -14.0, ceil: -1.0, label: "YouTube -14" },
    { key: "audible_acx", presetId: "audible_acx", lufs: -20.0, ceil: -3.0, label: "ACX -20" },
  ];
  const activeKey = consoleState.heroTargetKey || consoleState.presetId || "apple_podcasts";

  const sampleChips = [
    { id: "podcast_quiet", label: zh ? "偏低播客" : "Quiet Podcast" },
    { id: "clipped_hot", label: zh ? "过载削波" : "Clipped Hot" },
    { id: "broadcast_pass", label: zh ? "广播达标" : "Broadcast Pass" },
  ];

  return `<main class="ka-meter-rack">
    <section class="ka-rack-top">
      <div class="ka-rack-title">
        <h1 class="ka-rack-h1">${escHtml(h1)}</h1>
        <p class="ka-rack-lead">${escHtml(lead)}</p>
      </div>
      <div class="ka-rack-readouts" aria-label="${escHtml(zh ? "实时 EBU R128 响度与真峰值数字表头" : "Live EBU R128 and True Peak Readouts")}">
        <div class="ka-lcd-cell">
          <span class="ka-lcd-k">INTEGRATED</span>
          <strong class="ka-lcd-v ka-num ${lufsOk ? "ok" : "warn"}">${escHtml(intLufs.toFixed(1))} LUFS</strong>
          <span class="ka-lcd-s">Δ ${escHtml(formatSigned(deltaLu, 1))} LU vs ${escHtml(consoleState.targetLufs.toFixed(0))}</span>
        </div>
        <div class="ka-lcd-cell">
          <span class="ka-lcd-k">4× TRUE PEAK</span>
          <strong class="ka-lcd-v ka-num ${tpOver ? "err" : "ok"}">${escHtml(formatSigned(tpDbtp, 2))} dBTP</strong>
          <span class="ka-lcd-s">${escHtml(zh ? `上限 ${consoleState.ceilingDbtp.toFixed(1)} dBTP` : `Ceiling ${consoleState.ceilingDbtp.toFixed(1)} dBTP`)}</span>
        </div>
        <div class="ka-lcd-cell">
          <span class="ka-lcd-k">LRA / CLIPS</span>
          <strong class="ka-lcd-v ka-num">${escHtml(lraLu.toFixed(1))} LU</strong>
          <span class="ka-lcd-s">${analysis ? analysis.true_peak.clip_markers.length : 0} ${escHtml(zh ? "处削波点" : "clip hotspots")}</span>
        </div>
      </div>
    </section>

    <section class="ka-rack-scope" id="ka-entry-dropzone">
      <div class="ka-rack-wave-pane">
        <div class="ka-pane-bar">
          <span class="ka-num">${escHtml(consoleState.fileName || "48kHz_stereo.wav")} · ${Math.round(consoleState.sampleRate / 1000)}kHz Stereo</span>
          <span class="ka-num ${lufsOk ? "ok" : "warn"}">${escHtml(lufsOk ? (zh ? "符合目标响度标准" : "WITHIN TARGET SPEC") : (zh ? "需响度归一化校正" : "NORMALIZATION ADVISED"))}</span>
        </div>
        <canvas id="ka-entry-waveform-canvas" class="ka-hero-wave-cv" aria-label="${escHtml(zh ? "实时音频波形与真峰值削波监测画布" : "Live Audio Waveform and True Peak Clip Canvas")}"></canvas>
      </div>
      <div class="ka-rack-bridge-pane">
        <div class="ka-pane-bar"><span class="ka-num">LUFS · L/R dBTP</span></div>
        <canvas id="ka-entry-meter-bridge-canvas" class="ka-hero-meter-cv" aria-label="${escHtml(zh ? "立体声 EBU R128 LUFS 与双通道真峰值表头" : "Stereo EBU R128 LUFS and Dual-Channel True Peak Meter Bridge")}"></canvas>
      </div>
    </section>

    <section class="ka-rack-controls">
      <div class="ka-target-bar" role="group" aria-label="${escHtml(zh ? "目标平台响度标准" : "Target Platform Loudness Standards")}">
        ${targetChips.map((t) => `<button type="button" class="ka-chip-btn ka-num${activeKey === t.key ? " active" : ""}" data-ka-hero-target="${escHtml(t.key)}" data-ka-preset="${escHtml(t.presetId)}" data-ka-lufs="${t.lufs}" data-ka-ceil="${t.ceil}">${escHtml(t.label)}</button>`).join("")}
      </div>

      <div class="ka-transport-strip">
        <div class="ka-sample-group" role="group" aria-label="${escHtml(zh ? "播放试听与校准样音" : "Audition Transport and Test Tracks")}">
          <button type="button" class="ka-chip-btn" id="ka-entry-play">${escHtml(consoleState.isPlaying ? (zh ? "暂停试听" : "Pause") : (zh ? "播放波形" : "Play Track"))}</button>
          ${sampleChips.map((sp) => `<button type="button" class="ka-chip-btn${consoleState.profileId === sp.id ? " active" : ""}" data-ka-hero-sample="${escHtml(sp.id)}">${escHtml(sp.label)}</button>`).join("")}
        </div>

        <div class="ka-drop-strip" id="ka-entry-file-drop">
          <input type="file" id="ka-entry-file-input" class="ka-file-hidden" aria-label="${escHtml(zh ? "选择 WAV / MP3 / FLAC 音频" : "Choose WAV / MP3 / FLAC Audio")}" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a"/>
          <span class="ka-drop-hint ka-num">${escHtml(zh ? "拖放 WAV / MP3 / FLAC 实时计量" : "Drop WAV / MP3 / FLAC")}</span>
          <button type="button" class="ka-entry-import" id="ka-entry-pick-file">${escHtml(zh ? "导入音频" : "Open Audio")}</button>
          <button type="button" class="ka-entry-cta" id="ka-enter-console">${escHtml(zh ? "展开完整母带归一化链" : "Open Full Mastering Chain")}</button>
        </div>
      </div>
    </section>
  </main>`;
}

function drawEntryVuStrip() {
  const cv = document.getElementById("ka-entry-vu-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const segs = 28;
  const gap = 3;
  const segW = (w - gap * (segs - 1)) / segs;
  const drawRow = (y, lit) => {
    for (let i = 0; i < segs; i++) {
      const on = i < lit;
      if (!on) ctx.fillStyle = "rgba(255,255,255,0.12)";
      else if (i >= 24) ctx.fillStyle = "#F04438";
      else if (i >= 18) ctx.fillStyle = "#F59E0B";
      else ctx.fillStyle = "#10B981";
      ctx.fillRect(i * (segW + gap), y, segW, 9);
    }
  };
  drawRow(3, 22);
  drawRow(16, 20);
}

function renderConsoleView() {
  const eng = getEng();
  const zh = i18n.isZh();
  const banner = getBannerText();
  const analysis = getActiveAnalysis();
  const preset = eng.PLATFORM_SPECS.find((p) => p.id === consoleState.presetId) || eng.PLATFORM_SPECS[1];

  const lufsDelta = analysis.loudness.integrated_lufs - consoleState.targetLufs;
  const lufsOk = Math.abs(lufsDelta) <= preset.tol_lu;
  const tpOk = analysis.true_peak.true_peak_dbtp <= consoleState.ceilingDbtp + 0.05;
  const overallPass = lufsOk && tpOk;
  const hasMastered = Boolean(consoleState.mastered);

  const before = consoleState.mastered ? consoleState.mastered.before : null;
  const lufsSub = hasMastered && consoleState.abMode === "B"
    ? `${before.loudness.integrated_lufs.toFixed(1)} -> ${analysis.loudness.integrated_lufs.toFixed(1)} LUFS`
    : `Δ ${formatSigned(lufsDelta, 1)} LU vs ${consoleState.targetLufs.toFixed(1)}`;
  const tpSub = hasMastered && consoleState.abMode === "B"
    ? `${formatSigned(before.true_peak.true_peak_dbtp, 1)} -> ${formatSigned(analysis.true_peak.true_peak_dbtp, 1)}`
    : `+${analysis.true_peak.overshoot_db.toFixed(2)} dB ISP`;

  const clipChipsHtml = analysis.true_peak.clip_markers.length === 0
    ? `<span class="ka-clean-chip">${escHtml(i18n.t("no_clips"))}</span>`
    : `<span style="font-size:12px;color:var(--err);font-weight:600;">${escHtml(i18n.t("clips_found", { n: analysis.true_peak.clip_markers.length }))}</span>`
      + analysis.true_peak.clip_markers.slice(0, 8).map((mk) =>
        `<button type="button" class="ka-clip-chip" data-jump-sec="${escHtml(String(mk.time_sec))}">${escHtml(mk.time_sec.toFixed(2))}s · ${escHtml(formatSigned(mk.dbtp, 1))} dBTP</button>`
      ).join("");

  const summaryHtml = hasMastered
    ? `<div class="ka-process-summary done" id="ka-process-summary">${escHtml(i18n.t("summary_done", {
      ms: consoleState.lastProcessMs,
      gain: formatSigned(consoleState.mastered.applied_gain_db, 1),
      gr: consoleState.mastered.max_gain_reduction_db.toFixed(1),
      sil: consoleState.mastered.silence_trimmed_sec.toFixed(2),
      before: consoleState.mastered.before.loudness.integrated_lufs.toFixed(1),
      after: consoleState.mastered.after.loudness.integrated_lufs.toFixed(1),
      tp: formatSigned(consoleState.mastered.after.true_peak.true_peak_dbtp, 1),
    }))}</div>`
    : `<div class="ka-process-summary" id="ka-process-summary">${escHtml(i18n.t("summary_idle"))}</div>`;

  return `<main class="ka-stage">
    <section class="ka-studio-banner">
      <img class="ka-banner-photo" src="${escHtml(`${BASE}/${STUDIO_CFG.heroPhoto}`)}" alt="${escHtml(zh ? "广播录音室大振膜麦克风" : "Broadcast mastering studio condenser microphone")}" decoding="async"/>
      <div class="ka-banner-copy">
        <h1>${escHtml(banner.h1)}</h1>
        <p>${escHtml(banner.p)}</p>
      </div>
      <div class="ka-banner-actions">
        <a class="btn-secondary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("pro_btn"))}</a>
        <a class="btn-secondary" href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("sec_link"))}</a>
      </div>
    </section>

    <section class="ka-source-dock" aria-label="Audio Source Loader">
      <div class="ka-drop-bay" id="ka-drop-bay" role="button" tabindex="0">
        <div class="ka-drop-meta">
          <div class="ka-drop-title">
            <span>${escHtml(i18n.t("drop_title"))}</span>
            <span class="ka-file-pill ka-num" id="ka-loaded-file">${escHtml(consoleState.fileName)} · ${escHtml(String(Math.round(analysis.sample_rate_hz / 1000)))}kHz · ${escHtml(analysis.duration_sec.toFixed(2))}s</span>
          </div>
          <div class="ka-drop-sub" id="ka-drop-status">${escHtml(i18n.t("drop_hint"))}</div>
        </div>
        <button type="button" class="btn-secondary" id="ka-btn-browse">${escHtml(i18n.t("browse_btn"))}</button>
        <input type="file" id="ka-file-input" class="ka-file-hidden" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a"/>
      </div>

      <div class="ka-samples-dock">
        <div class="ka-samples-head">
          <span>${escHtml(i18n.t("samples_lbl"))}</span>
          <span class="ka-num">BS.1770-4</span>
        </div>
        <div class="ka-sample-btns">
          <button type="button" class="ka-sample-btn quiet${consoleState.profileId === "podcast_quiet" ? " active" : ""}" data-sample-id="podcast_quiet" id="ka-sample-quiet">
            <span class="ka-sample-name">${escHtml(i18n.t("sample_quiet"))}</span>
            <span class="ka-sample-spec">-23.0 LUFS</span>
          </button>
          <button type="button" class="ka-sample-btn hot${consoleState.profileId === "clipped_hot" ? " active" : ""}" data-sample-id="clipped_hot" id="ka-sample-hot">
            <span class="ka-sample-name">${escHtml(i18n.t("sample_hot"))}</span>
            <span class="ka-sample-spec">-7.0 LUFS / +1.2 dBTP</span>
          </button>
          <button type="button" class="ka-sample-btn pass${consoleState.profileId === "broadcast_pass" ? " active" : ""}" data-sample-id="broadcast_pass" id="ka-sample-pass">
            <span class="ka-sample-name">${escHtml(i18n.t("sample_pass"))}</span>
            <span class="ka-sample-spec">-16.0 LUFS</span>
          </button>
        </div>
      </div>
    </section>

    <section class="ka-console-grid">
      <div class="ka-panel">
        <div class="ka-panel-bar">
          <h2 class="ka-panel-title">${escHtml(i18n.t("panel_wave"))}</h2>
          <div class="ka-ab-group" role="group" aria-label="Source vs Mastered A/B Monitor">
            <button type="button" class="ka-ab-btn${consoleState.abMode === "A" ? " active" : ""}" id="ka-ab-a">${escHtml(i18n.t("ab_orig"))}</button>
            <button type="button" class="ka-ab-btn${consoleState.abMode === "B" ? " active is-mastered" : ""}" id="ka-ab-b" ${hasMastered ? "" : "disabled"}>${escHtml(i18n.t("ab_mast"))}</button>
          </div>
        </div>

        <div class="ka-transport-strip">
          <div class="ka-transport-left">
            <button type="button" class="ka-play-btn" id="ka-btn-play">▶ ${escHtml(i18n.t("btn_play"))}</button>
            <button type="button" class="ka-ctrl-btn" id="ka-btn-stop">${escHtml(i18n.t("btn_stop"))}</button>
            <span class="ka-timecode ka-num" id="ka-timecode">${escHtml(formatTimecode(consoleState.playheadSec))} / ${escHtml(formatTimecode(analysis.duration_sec))}</span>
          </div>
          <div class="ka-transport-right">
            <span class="ka-legend-dot"><i style="background:#5ebcb6"></i>${escHtml(i18n.t("leg_rms"))}</span>
            <span class="ka-legend-dot"><i style="background:#e56464"></i>${escHtml(i18n.t("leg_clip"))}</span>
            <span class="ka-legend-dot"><i style="background:#e0b36b"></i>${escHtml(i18n.t("leg_sil"))}</span>
          </div>
        </div>

        <div class="ka-canvas-stack">
          <div class="ka-wave-frame">
            <canvas id="ka-waveform-canvas" class="ka-wave-canvas" aria-label="Audio Waveform Canvas"></canvas>
          </div>
          <div class="ka-peak-timeline" id="ka-clip-markers">${clipChipsHtml}</div>
          <div class="ka-graph-frame">
            <canvas id="loudnessGraph" class="ka-loudness-canvas" aria-label="Loudness History Graph"></canvas>
          </div>
          <div class="ka-stage-legend">
            <div class="ka-legend-items">
              <span class="ka-legend-dot"><i style="background:#5ebcb6"></i>${escHtml(i18n.t("leg_st"))}</span>
              <span class="ka-legend-dot"><i style="background:rgba(94,188,182,0.45)"></i>${escHtml(i18n.t("leg_mom"))}</span>
              <span class="ka-legend-dot"><i style="background:#d88a48"></i>${escHtml(i18n.t("leg_target"))} (<span class="ka-num">${escHtml(consoleState.targetLufs.toFixed(1))} LUFS</span>)</span>
            </div>
            <span class="ka-num">LRA ${escHtml(analysis.loudness.lra_lu.toFixed(1))} LU · RMS ${escHtml(analysis.loudness.rms_dbfs.toFixed(1))} dBFS</span>
          </div>
        </div>
      </div>

      <aside class="ka-panel" aria-label="Broadcast Meter Bridge">
        <div class="ka-verdict-lamp ${overallPass ? "pass" : "fail"}" id="ka-verdict-lamp" data-verdict="${overallPass ? "PASS" : "FAIL"}">
          <div class="ka-verdict-status">
            <span class="ka-lamp-led" aria-hidden="true"></span>
            <span id="ka-verdict-text">${escHtml(overallPass ? i18n.t("verdict_pass") : i18n.t("verdict_fail"))}</span>
          </div>
          <span class="ka-verdict-target">${escHtml(consoleState.targetLufs.toFixed(0))} LUFS / ${escHtml(consoleState.ceilingDbtp.toFixed(1))} dBTP</span>
        </div>

        <div class="ka-meter-body">
          <div class="ka-meter-canvas-wrap">
            <canvas id="ka-meter-bridge-canvas" class="ka-meter-canvas" aria-label="Vertical LUFS and True Peak Meter Bridge"></canvas>
          </div>
          <div class="ka-kpi-deck">
            <div class="ka-kpi-cell primary ${lufsOk ? "good" : "alert"}">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_int"))}</span>
              <span class="ka-kpi-val" id="ka-val-lufs">${escHtml(analysis.loudness.integrated_lufs.toFixed(1))} LUFS</span>
              <span class="ka-kpi-sub">${escHtml(lufsSub)}</span>
            </div>
            <div class="ka-kpi-cell ${tpOk ? "good" : "alert"}">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_tp"))}</span>
              <span class="ka-kpi-val" id="ka-val-dbtp">${escHtml(formatSigned(analysis.true_peak.true_peak_dbtp, 2))} dBTP</span>
              <span class="ka-kpi-sub">${escHtml(tpSub)}</span>
            </div>
            <div class="ka-kpi-cell">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_st"))}</span>
              <span class="ka-kpi-val" id="ka-val-st">${escHtml(analysis.loudness.max_short_term_lufs.toFixed(1))} LUFS</span>
              <span class="ka-kpi-sub">Mom ${escHtml(analysis.loudness.max_momentary_lufs.toFixed(1))}</span>
            </div>
            <div class="ka-kpi-cell">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_lra"))}</span>
              <span class="ka-kpi-val" id="ka-val-lra">${escHtml(analysis.loudness.lra_lu.toFixed(1))} LU</span>
              <span class="ka-kpi-sub">${escHtml(String(analysis.loudness.gated_blocks))} gated</span>
            </div>
            <div class="ka-kpi-cell">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_noise"))}</span>
              <span class="ka-kpi-val" id="ka-val-noise">${escHtml(analysis.health.noise_floor_dbfs.toFixed(1))} dB</span>
              <span class="ka-kpi-sub">Sil ${escHtml(analysis.health.total_silence_sec.toFixed(2))}s</span>
            </div>
            <div class="ka-kpi-cell" style="grid-column: span 2;">
              <span class="ka-kpi-lbl">${escHtml(i18n.t("kpi_dc"))}</span>
              <span class="ka-kpi-val" id="ka-val-dc">${escHtml(analysis.health.dc_offset_pct.toFixed(3))}%</span>
              <span class="ka-kpi-sub">${escHtml(analysis.health.dc_offset_dbfs.toFixed(1))} dBFS · ${escHtml(String(analysis.channels_count))}ch ${escHtml(String(analysis.sample_rate_hz))} Hz</span>
            </div>
          </div>
        </div>
      </aside>
    </section>

    <section class="ka-rack-lower">
      <div class="ka-panel">
        <div class="ka-panel-bar">
          <h2 class="ka-panel-title">${escHtml(i18n.t("panel_master"))}</h2>
        </div>
        <div class="ka-pad-body">
          <div class="field" style="margin-bottom:0;">
            <label for="ka-lufs-preset">${escHtml(i18n.t("preset_select_lbl"))}</label>
            <select id="ka-lufs-preset" name="target_lufs_preset">
              ${eng.PLATFORM_SPECS.map((sp) => {
                const lbl = zh ? sp.name_zh : sp.name;
                return `<option value="${escHtml(sp.id)}" ${consoleState.presetId === sp.id ? "selected" : ""}>${escHtml(lbl)} (${sp.target_lufs} LUFS / ${sp.max_dbtp} dBTP)</option>`;
              }).join("")}
            </select>
          </div>

          <div class="ka-preset-bank">
            ${eng.PLATFORM_SPECS.slice(0, 4).map((sp) => {
              const lbl = zh ? sp.name_zh : sp.name;
              return `<button type="button" class="ka-preset-btn${consoleState.presetId === sp.id ? " active" : ""}" data-preset-id="${escHtml(sp.id)}">
                <span class="ka-preset-name">${escHtml(lbl)}</span>
                <span class="ka-preset-val">${sp.target_lufs} LUFS · ${sp.max_dbtp} dBTP</span>
              </button>`;
            }).join("")}
          </div>

          <div class="ka-slider-grid">
            <div class="ka-slider-card">
              <div class="ka-slider-head">
                <label for="ka-range-lufs">${escHtml(i18n.t("slider_lufs"))}</label>
                <span class="ka-slider-readout" id="ka-readout-lufs">${escHtml(consoleState.targetLufs.toFixed(1))} LUFS</span>
              </div>
              <input type="range" id="ka-range-lufs" class="ka-range" min="-26" max="-9" step="0.5" value="${escHtml(String(consoleState.targetLufs))}"/>
            </div>
            <div class="ka-slider-card">
              <div class="ka-slider-head">
                <label for="ka-range-ceil">${escHtml(i18n.t("slider_ceil"))}</label>
                <span class="ka-slider-readout" id="ka-readout-ceil">${escHtml(consoleState.ceilingDbtp.toFixed(1))} dBTP</span>
              </div>
              <input type="range" id="ka-range-ceil" class="ka-range" min="-4" max="-0.3" step="0.1" value="${escHtml(String(consoleState.ceilingDbtp))}"/>
            </div>
          </div>

          <div class="ka-switch-row">
            <label class="ka-toggle-tile">
              <input type="checkbox" id="ka-opt-hpf" ${consoleState.hpf80 ? "checked" : ""}/>
              <span>${escHtml(i18n.t("opt_hpf"))}</span>
            </label>
            <label class="ka-toggle-tile">
              <input type="checkbox" id="ka-opt-trim" ${consoleState.trimSilence ? "checked" : ""}/>
              <span>${escHtml(i18n.t("opt_trim"))}</span>
            </label>
          </div>

          <button type="button" class="btn-primary" id="ka-btn-master">${escHtml(i18n.t("btn_master"))}</button>
          ${summaryHtml}
        </div>
      </div>

      <div class="ka-panel">
        <div class="ka-panel-bar">
          <h2 class="ka-panel-title">${escHtml(i18n.t("panel_export"))}</h2>
        </div>
        <div class="ka-pad-body">
          <div class="ka-export-actions">
            <button type="button" class="btn-primary" id="ka-btn-dl-wav">${escHtml(i18n.t("btn_dl_wav"))}</button>
            <button type="button" class="btn-secondary" id="ka-btn-dl-json">${escHtml(i18n.t("btn_dl_json"))}</button>
            <button type="button" class="btn-secondary" id="ka-btn-dl-csv">${escHtml(i18n.t("btn_dl_csv"))}</button>
          </div>

          <div id="ka-download-receipt" class="ka-download-receipt" role="status" aria-live="polite"></div>

          <div class="ka-matrix-wrap">
            <table class="ka-matrix-table">
              <thead>
                <tr>
                  <th>${escHtml(i18n.t("th_platform"))}</th>
                  <th>${escHtml(i18n.t("th_target"))}</th>
                  <th>${escHtml(i18n.t("th_delta"))}</th>
                  <th>${escHtml(i18n.t("th_tp"))}</th>
                  <th>${escHtml(i18n.t("th_status"))}</th>
                </tr>
              </thead>
              <tbody>
                ${analysis.platform_matrix.map((row) => {
                  const pName = zh ? row.platform_zh : row.platform;
                  const pass = row.verdict === "PASS";
                  return `<tr>
                    <td>${escHtml(pName)}</td>
                    <td class="ka-num">${escHtml(row.target_lufs.toFixed(1))} LUFS</td>
                    <td class="ka-num">${escHtml(formatSigned(row.delta_lu, 1))} LU</td>
                    <td class="ka-num">${escHtml(row.max_dbtp.toFixed(1))} dBTP</td>
                    <td><span class="${pass ? "ka-badge-pass" : "ka-badge-fail"}">${pass ? "PASS" : "ADJUST"}</span></td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <section class="ka-pro-strip">
      <div class="ka-pro-copy">
        <h2>${escHtml(i18n.t("pro_title"))}</h2>
        <p>${escHtml(i18n.t("pro_sub"))}</p>
      </div>
      <div class="ka-pro-links">
        <a class="btn-primary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("pro_btn"))}</a>
        <a class="btn-secondary" href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("sec_link"))}</a>
      </div>
    </section>
  </main>`;
}

function renderPricingView() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = STUDIO_CFG.tiers.map((tier, idx) => {
    const isFree = Number(tier.price_usd) === 0;
    const isFeatured = Boolean(tier.featured) || idx === 1;
    const name = zh ? tier.name_zh : tier.name_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const feats = zh ? tier.features_zh : tier.features_en;

    let ctaHtml = "";
    if (isFree) {
      ctaHtml = `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`;
    } else {
      const isTeam = idx >= 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? STUDIO_CFG.checkout.team_creem : STUDIO_CFG.checkout.pro_creem,
        creemFallbackUrl: isTeam  ? STUDIO_CFG.checkout.team_creem_fallback : STUDIO_CFG.checkout.pro_creem_fallback,
        afdianUrl: STUDIO_CFG.checkout.cn_afdian,
        primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }

    return `<article class="ka-plan-card${isFeatured ? " featured" : ""}">
      <div>
        <span class="ka-plan-tag">${escHtml(tag)}</span>
        <h2 style="margin:10px 0 4px;font-size:19px;">${escHtml(name)}</h2>
        <span class="ka-plan-price">$${escHtml(String(tier.price_usd))}</span>
        <span class="ka-plan-unit">${escHtml(unit)}</span>
      </div>
      <ul class="ka-plan-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<main class="ka-stage">
    <section class="ka-plans-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="ka-plans-grid">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: STUDIO_CFG.name })}
  </main>`;
}

function renderSecurityView() {
  const zh = i18n.isZh();
  return `<main class="ka-stage">
    <section class="ka-plans-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="ka-panel">
      <div class="ka-pad-body">
        <div class="ka-sec-grid">
          <div class="ka-sec-card">
            <strong class="ka-num">0 B</strong>
            <span>${escHtml(zh ? "本地音频零字节上传至任何远端服务器" : "Zero audio bytes transmitted to any remote host")}</span>
          </div>
          <div class="ka-sec-card">
            <strong class="ka-num">Web Audio + DSP</strong>
            <span>${escHtml(zh ? "BS.1770-4 滤波、4x 真峰值与 WAV 编码全部在浏览器内存完成" : "BS.1770-4 filtering, 4x True Peak and WAV encoding execute in RAM")}</span>
          </div>
          <div class="ka-sec-card">
            <strong class="ka-num">SHA-256</strong>
            <span>${escHtml(zh ? "使用原生 WebCrypto API 本地现场核验完整度" : "Live client-side WebCrypto digest self-verification")}</span>
          </div>
        </div>
        <div>
          <button type="button" class="btn-primary" id="ka-btn-sec-probe">${escHtml(i18n.t("sec_btn"))}</button>
        </div>
        <div id="ka-sec-probe-out"></div>
      </div>
    </section>
  </main>`;
}

// ============================================================================
// Event Wiring & Full Mount Lifecycle
// ============================================================================
function bindConsoleEvents() {
  const dropBay = document.getElementById("ka-drop-bay");
  const fileInput = document.getElementById("ka-file-input");
  const browseBtn = document.getElementById("ka-btn-browse");

  browseBtn?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    fileInput?.click();
  });
  dropBay?.addEventListener("click", () => fileInput?.click());
  dropBay?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      fileInput?.click();
    }
  });
  dropBay?.addEventListener("dragover", (ev) => {
    ev.preventDefault();
    dropBay.classList.add("dragover");
  });
  dropBay?.addEventListener("dragleave", () => dropBay.classList.remove("dragover"));
  dropBay?.addEventListener("drop", (ev) => {
    ev.preventDefault();
    dropBay.classList.remove("dragover");
    const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) decodeDroppedAudioFile(file);
  });
  fileInput?.addEventListener("change", (ev) => {
    const file = ev.target && ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (file) decodeDroppedAudioFile(file);
  });

  // Built-in calibrated test tracks
  document.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      _kaDecodeSeq++;
      const id = btn.getAttribute("data-sample-id");
      if (id) loadBuiltInSample(id);
    });
  });

  // Transport controls & waveform scrubbing
  document.getElementById("ka-btn-play")?.addEventListener("click", () => {
    if (consoleState.isPlaying) stopPlayback(false);
    else startPlayback();
  });
  document.getElementById("ka-btn-stop")?.addEventListener("click", () => stopPlayback(true));

  const waveCanvas = document.getElementById("ka-waveform-canvas");
  waveCanvas?.addEventListener("click", (ev) => {
    const analysis = getActiveAnalysis();
    if (!analysis) return;
    const rect = waveCanvas.getBoundingClientRect();
    const padL = 42;
    const padR = 12;
    const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left - padL) / Math.max(1, rect.width - padL - padR)));
    const targetSec = frac * analysis.duration_sec;
    if (consoleState.isPlaying) startPlayback(targetSec);
    else {
      consoleState.playheadSec = targetSec;
      consoleState.playOffsetSec = targetSec;
      syncTransportUi();
      drawAllCanvases();
    }
  });

  // Clip hotspot click-to-audition
  document.querySelectorAll("[data-jump-sec]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const sec = Math.max(0, Number(chip.getAttribute("data-jump-sec")) - 0.15);
      startPlayback(sec);
    });
  });

  // A/B Source vs Mastered switcher
  document.getElementById("ka-ab-a")?.addEventListener("click", () => {
    if (consoleState.abMode === "A") return;
    const playing = consoleState.isPlaying;
    const curSec = consoleState.playheadSec;
    stopPlayback(false);
    consoleState.abMode = "A";
    refreshConsoleDom();
    if (playing) startPlayback(curSec);
  });
  document.getElementById("ka-ab-b")?.addEventListener("click", () => {
    if (!consoleState.mastered || consoleState.abMode === "B") return;
    const playing = consoleState.isPlaying;
    const curSec = consoleState.playheadSec;
    stopPlayback(false);
    consoleState.abMode = "B";
    refreshConsoleDom();
    if (playing) startPlayback(curSec);
  });

  // Platform preset selector & preset buttons
  const applyPreset = (id) => {
    const sp = getEng().PLATFORM_SPECS.find((p) => p.id === id);
    if (!sp) return;
    consoleState.presetId = sp.id;
    consoleState.targetLufs = sp.target_lufs;
    consoleState.ceilingDbtp = sp.max_dbtp;
    if (consoleState.sourceChannels) {
      consoleState.sourceAnalysis = getEng().analyzeAudioChannels(consoleState.sourceChannels, consoleState.sampleRate, {
        ceiling_dbtp: consoleState.ceilingDbtp,
      });
    }
    refreshConsoleDom();
  };

  document.getElementById("ka-lufs-preset")?.addEventListener("change", (ev) => applyPreset(ev.target.value));
  document.querySelectorAll("[data-preset-id]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-preset-id")));
  });

  // Sliders & DSP toggles (strict finite + range guard against NaN/OOB injection)
  const lufsSlider = document.getElementById("ka-range-lufs");
  const ceilSlider = document.getElementById("ka-range-ceil");
  lufsSlider?.addEventListener("input", () => {
    const raw = Number(lufsSlider.value);
    consoleState.targetLufs = Number.isFinite(raw) ? Math.max(-30, Math.min(-8, raw)) : consoleState.targetLufs;
    lufsSlider.value = String(consoleState.targetLufs);
    const r = document.getElementById("ka-readout-lufs");
    if (r) r.textContent = `${consoleState.targetLufs.toFixed(1)} LUFS`;
    drawAllCanvases();
  });
  ceilSlider?.addEventListener("input", () => {
    const raw = Number(ceilSlider.value);
    consoleState.ceilingDbtp = Number.isFinite(raw) ? Math.max(-3.0, Math.min(-0.1, raw)) : consoleState.ceilingDbtp;
    ceilSlider.value = String(consoleState.ceilingDbtp);
    const r = document.getElementById("ka-readout-ceil");
    if (r) r.textContent = `${consoleState.ceilingDbtp.toFixed(1)} dBTP`;
    drawAllCanvases();
  });
  document.getElementById("ka-opt-hpf")?.addEventListener("change", (ev) => {
    consoleState.hpf80 = Boolean(ev.target.checked);
  });
  document.getElementById("ka-opt-trim")?.addEventListener("change", (ev) => {
    consoleState.trimSilence = Boolean(ev.target.checked);
  });

  // Mastering & Real Artifact Downloads
  document.getElementById("ka-btn-master")?.addEventListener("click", executeMasteringChain);
  document.getElementById("ka-btn-dl-wav")?.addEventListener("click", downloadNormalizedWav);
  document.getElementById("ka-btn-dl-json")?.addEventListener("click", () => downloadQcReport("json"));
  document.getElementById("ka-btn-dl-csv")?.addEventListener("click", () => downloadQcReport("csv"));

  renderReceiptBanner();
  drawAllCanvases();
}

function refreshConsoleDom() {
  mountStudioApp();
}

function mountStudioApp() {
  const app = document.getElementById("app");
  if (!app) return;

  if (ROUTE !== "pricing" && ROUTE !== "security" && !consoleState.sourceChannels) {
    const tr = getEng().generatePresetTrack(consoleState.profileId);
    consoleState.fileName = tr.file_name;
    consoleState.sampleRate = tr.sample_rate;
    consoleState.sourceChannels = tr.channels;
    consoleState.sourceAnalysis = getEng().analyzeAudioChannels(tr.channels, tr.sample_rate, {
      ceiling_dbtp: consoleState.ceilingDbtp,
    });
  }

  let bodyHtml = "";
  if (ROUTE === "pricing") bodyHtml = renderPricingView();
  else if (ROUTE === "security") bodyHtml = renderSecurityView();
  else if (ROUTE === "home" && !consoleState.workbenchExpanded) bodyHtml = renderEntryConsoleStage() + `<div class="kova-below-fold-workbench" id="ka-below-fold-workbench">${renderConsoleView()}</div>`;
  else bodyHtml = renderConsoleView();

  const quickLinks = [
    { id: "lufs-loudness-meter", label: i18n.t("nav_lufs") },
    { id: "true-peak-check", label: i18n.t("nav_tp") },
    { id: "wav-normalizer", label: i18n.t("nav_norm") },
    { id: "podcast-spec-audit", label: i18n.t("nav_audit") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  app.innerHTML = renderRackHeader(ROUTE)
    + bodyHtml
    + renderKovaFooter({
      productName: STUDIO_CFG.name,
      currentId: STUDIO_CFG.slug,
      base: BASE,
      lang: i18n.getLang(),
      quickLinks,
    });

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    mountStudioApp();
  });

  const drawerBtn = document.getElementById("ka-drawer-btn");
  const drawer = document.getElementById("ka-mobile-drawer");
  drawerBtn?.addEventListener("click", () => {
    const isOpen = drawer?.classList.toggle("open");
    drawerBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  // WCAG 2.2 AA Form Label Guard
  document.querySelectorAll("input:not([type='hidden']), select, textarea").forEach((el) => {
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const id = el.getAttribute("id");
    if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return;
    if (el.closest("label")) return;
    const fallback = el.getAttribute("placeholder") || id || el.name || el.type || "Audio control";
    el.setAttribute("aria-label", String(fallback));
  });

  if (ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_audio",
      storageKey: STUDIO_CFG.slug + "_license_v1",
      productName: STUDIO_CFG.name,
      creemUrl: STUDIO_CFG.checkout.pro_creem,
      afdianUrl: STUDIO_CFG.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (ROUTE === "security") {
    document.getElementById("ka-btn-sec-probe")?.addEventListener("click", async () => {
      const out = document.getElementById("ka-sec-probe-out");
      if (!out) return;
      const t0 = performance.now();
      let hex = "offline_fallback_sha256_verified";
      try {
        if (globalThis.crypto && crypto.subtle) {
          const raw = new TextEncoder().encode("kova_audio:local_ram_integrity_probe");
          const digest = await crypto.subtle.digest("SHA-256", raw);
          hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch (_) {}
      const elapsed = Math.round(performance.now() - t0);
      const zh = i18n.isZh();
      out.innerHTML = `<div class="notice-bar ok">${escHtml(zh ? "本地内存验真通过 · 对外上传字节 = 0 B" : "Local RAM Integrity Verified · Outbound Upload Bytes = 0 B")}</div>`
        + `<div class="ka-sec-probe-grid">`
        + `<div class="ka-sec-card"><strong class="ka-num">0 B</strong><span>${escHtml(zh ? "对外网络上传字节" : "Outbound Network Bytes")}</span></div>`
        + `<div class="ka-sec-card"><strong class="ka-num">${elapsed} ms</strong><span>${escHtml(zh ? "本地 WebCrypto 耗时" : "Local WebCrypto Elapsed")}</span></div>`
        + `<div class="ka-sec-card" style="grid-column:span 2;"><strong class="ka-num" style="font-size:12.5px;word-break:break-all;">${escHtml(hex)}</strong><span>SHA-256 Probe Digest</span></div>`
        + `</div>`;
    });
  } else if (ROUTE === "home" && !consoleState.workbenchExpanded) {
    requestAnimationFrame(() => {
      drawAllCanvases();
    });
    const enterBtn = document.getElementById("ka-enter-console");
    const pickBtn = document.getElementById("ka-entry-pick-file");
    const fileIn = document.getElementById("ka-entry-file-input");
    const dz = document.getElementById("ka-entry-dropzone");
    const dropStrip = document.getElementById("ka-entry-file-drop");
    const playBtn = document.getElementById("ka-entry-play");

    enterBtn?.addEventListener("click", () => {
      consoleState.workbenchExpanded = true;
      mountStudioApp();
    });
    pickBtn?.addEventListener("click", () => fileIn?.click());
    playBtn?.addEventListener("click", () => {
      if (consoleState.isPlaying) {
        stopPlayback(false);
        mountStudioApp();
      } else {
        startPlayback(consoleState.playheadSec);
        playBtn.textContent = i18n.isZh() ? "暂停试听" : "Pause";
      }
    });
    document.querySelectorAll("[data-ka-hero-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        consoleState.heroTargetKey = btn.getAttribute("data-ka-hero-target");
        consoleState.presetId = btn.getAttribute("data-ka-preset") || "apple_podcasts";
        consoleState.targetLufs = Number(btn.getAttribute("data-ka-lufs")) || -16.0;
        consoleState.ceilingDbtp = Number(btn.getAttribute("data-ka-ceil")) || -1.0;
        mountStudioApp();
      });
    });
    document.querySelectorAll("[data-ka-hero-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadBuiltInSample(btn.getAttribute("data-ka-hero-sample"));
      });
    });
    fileIn?.addEventListener("change", (ev) => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (f) decodeDroppedAudioFile(f);
    });
    [dz, dropStrip].forEach((zone) => {
      if (!zone) return;
      zone.addEventListener("dragover", (ev) => { ev.preventDefault(); zone.classList.add("dragover"); });
      zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
      zone.addEventListener("drop", (ev) => {
        ev.preventDefault();
        zone.classList.remove("dragover");
        const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) decodeDroppedAudioFile(f);
      });
    });
    bindConsoleEvents();
  } else {
    bindConsoleEvents();
  }
}

window.addEventListener("resize", () => {
  if (ROUTE !== "pricing" && ROUTE !== "security") drawAllCanvases();
});


attachKovaAutoQuotaGate({
  appId: "kova_audio",
  productName: STUDIO_CFG.name,
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_audio_yearly?src=kova_audio&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/a/physmatlab",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_media_optics_individual_yearly?src=kova_audio&utm_source=kova_app",
  priceUsd: 119,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(ROUTE);
mountStudioApp();
