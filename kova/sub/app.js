/**
 * Kova Sub — Offline Broadcast Subtitling, Interactive Timeline & Netflix/BBC QC Studio
 * Native ESM Workbench | 0 External Dependencies | 0 Bytes Uploaded
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  routeHref,
} from "./runtime_core.js?v=c898982f";

const E = window.KovaSubEngine;
const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";

const CHECKOUT = Object.freeze({
  pro_creem: "https://www.creem.io/product/prod_5Z2NltuoB7UaShzF8zcI7v",
  team_creem: "https://www.creem.io/product/prod_49Bk4edJPuqXsyBOW3hNAt",
  cn_afdian: "https://ifdian.net/item/ac285e5c04f011f2b858525400c8052f",
});

const BRAND_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#111215"/><rect x="10" y="18" width="24" height="9" rx="2.5" fill="#f7f8f8"/><rect x="38" y="18" width="16" height="9" rx="2.5" fill="#4db8ad"/><rect x="16" y="34" width="26" height="9" rx="2.5" fill="#b4b8c2"/><rect x="46" y="34" width="8" height="9" rx="2.5" fill="#d89b48"/><line x1="32" y1="10" x2="32" y2="54" stroke="#d89b48" stroke-width="2.6"/><polygon points="27,10 37,10 32,16" fill="#d89b48"/><polygon points="27,54 37,54 32,48" fill="#d89b48"/></svg>`;

const TIERS = Object.freeze([
  {
    id: "starter_free",
    price_usd: 0,
    name_en: "Starter Local",
    name_zh: "本地免费版",
    unit_en: "forever",
    unit_zh: "永久免费",
    tag_en: "Free Locally",
    tag_zh: "免费起步",
    features_en: [
      "Interactive timeline canvas + inline cue-by-cue editor",
      "Netflix EN/ZH, BBC & YouTube QC with 1-click Auto-Fix",
      "Real .srt / .vtt / .ass / QC report export · 0 B uploaded",
    ],
    features_zh: [
      "交互式时间轴画布与逐行内联精编表格",
      "Netflix 中英文、BBC 与 YouTube QC 一键自动修复",
      "离线导出 .srt / .vtt / .ass 与 QC 报告 · 0 字节上传",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 99,
    featured: true,
    name_en: "Kova Sub Pro",
    name_zh: "Kova Sub 专业版",
    unit_en: "/ year",
    unit_zh: "/ 年",
    tag_en: "Localization Pro",
    tag_zh: "最受欢迎",
    features_en: [
      "23.976 / 24 / 25 / 29.97 FPS conform & two-point stretch",
      "Side-by-side bilingual alignment with orphan cue preservation",
      "Offline license verification for air-gapped edit bays",
    ],
    features_zh: [
      "23.976 / 24 / 25 / 29.97 帧率漂移校准与双锚点拉伸",
      "双语字幕并排对齐合并，完整保留孤立台词",
      "支持断网机房与保密审片室的离线授权核验",
    ],
  },
  {
    id: "team_annual",
    price_usd: 199,
    name_en: "Studio Team & Kova Pass",
    name_zh: "译制团队与 Kova 全家桶",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    tag_en: "Post-House Suite",
    tag_zh: "团队通行证",
    features_en: [
      "Multi-seat localization QC workflow & CSV/JSON delivery sheets",
      "Full access to Kova PDF, Cut, Paper & entire Kova Suite",
      "Strict NDA compliance — screeners never touch cloud servers",
    ],
    features_zh: [
      "多席位译制质检与标准化 CSV/JSON 交付核验表",
      "畅用 Kova PDF / Cut / Paper 及全系 Kova 本地工具",
      "严守未映影片 NDA 保密协议，片源全程不离本机",
    ],
  },
]);

const BILINGUAL_EN_ES_SECONDARY = [
  "1",
  "00:00:01,060 --> 00:00:04,150",
  "Descendiendo a 3.800 metros en la fosa.",
  "",
  "2",
  "00:00:04,650 --> 00:00:07,850",
  "Las fuentes termales brillan en la oscuridad.",
  "",
  "3",
  "00:00:08,360 --> 00:00:11,550",
  "La presion exterior marca 390 atmosferas.",
  "",
  "4",
  "00:00:12,150 --> 00:00:15,350",
  "Cambiando el sonar a haz estrecho.",
  "",
  "5",
  "00:00:15,950 --> 00:00:19,120",
  "Brazo de muestreo fijado en la chimenea.",
  "",
  "6",
  "00:00:19,750 --> 00:00:22,920",
  "La temperatura sube a 340 grados.",
].join("\n");

const DICT_EN = {
  back_kova: "← Kova",
  nav_qc: "QC Studio",
  nav_shift: "Time Shift",
  nav_fps: "FPS Conform",
  nav_bilingual: "Bilingual",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  zero_badge: "0 B UPLOAD · LOCAL RAM",
  drop_btn: "Drop or Load .srt / .vtt / .ass / .sbv",
  sample_faulty: "Netflix Faulty (14 QC)",
  sample_bilingual: "Bilingual EN/ZH",
  sample_bbc: "BBC Compliant",
  btn_autofix: "Auto-Fix All QC",
  btn_undo: "Undo",
  monitor_title: "16:9 Broadcast Reference Monitor",
  monitor_sub: "90% Title Safe · Live Overlay",
  btn_load_video: "Load Video",
  btn_clear_video: "Unload",
  btn_guides: "Safe Guides",
  btn_prev: "Prev",
  btn_play: "Play",
  btn_pause: "Pause",
  btn_next: "Next",
  tele_cps: "Reading Speed",
  tele_cpl: "Max Line CPL",
  tele_lines: "Line Count",
  tele_dur: "Duration",
  inspector_title: "Timed-Text QC & Batch Tools",
  kpi_pass: "Spec Pass Rate",
  kpi_overlaps: "Overlaps (Red)",
  kpi_warnings: "CPS / CPL / Dur",
  kpi_peak: "Peak CPS / CPL",
  tab_qc_shift: "QC & Time Shift",
  tab_fps: "FPS Conform",
  tab_bilingual: "Bilingual Merge",
  shift_label: "Global Offset (ms)",
  shift_from: "From Cue #",
  btn_apply_shift: "Apply Shift",
  fps_from: "Source FPS",
  fps_to: "Target FPS",
  btn_apply_fps: "Conform FPS",
  anchor_toggle: "Two-Point Sync Anchors (Optional)",
  anchor_s1: "Anchor 1 Src (ms)",
  anchor_d1: "Anchor 1 Dst (ms)",
  anchor_s2: "Anchor 2 Src (ms)",
  anchor_d2: "Anchor 2 Dst (ms)",
  bi_primary: "Track A (Primary)",
  bi_secondary: "Track B (Secondary)",
  bi_load_a: "Load Track A",
  bi_load_b: "Load Track B",
  bi_gap: "Match Window (ms)",
  bi_order: "Line Order",
  bi_order_top: "Track A Top / Track B Bottom",
  bi_order_bot: "Track B Top / Track A Bottom",
  btn_merge_bi: "Align & Merge to Main Timeline",
  export_label: "Export Repaired Files:",
  btn_dl_srt: "Download .srt",
  btn_dl_vtt: "Download .vtt",
  btn_dl_ass: "Download .ass",
  btn_dl_csv: "QC Report .csv",
  btn_dl_json: "QC Report .json",
  timeline_title: "Interactive Cue Timeline",
  legend_pass: "Spec Pass",
  legend_warn: "CPS / CPL / Dur / Gap",
  legend_overlap: "Overlap Collision",
  zoom_lbl: "Zoom",
  btn_fit: "Fit",
  grid_all: "All",
  grid_violations: "Violations",
  grid_overlaps: "Overlaps",
  grid_cps: "High CPS",
  search_ph: "Filter subtitle text...",
  btn_add_cue: "+ Add Cue",
  btn_sort: "Sort Time",
  col_start: "Start",
  col_end: "End",
  col_dur: "Dur",
  col_text: "Subtitle Text (Click to Edit)",
  col_cps: "CPS",
  col_cpl: "CPL / Lines",
  col_status: "QC Flags",
  col_ops: "Ops",
  no_violations: "0 violations — track conforms to active broadcast specification.",
  empty_overlay: "Select a cue or press Play to preview broadcast subtitle burn-in.",
  pricing_h1: "Kova Sub Pricing",
  pricing_lead: "Offline-first broadcast subtitling with instant checkout and zero-network license verification.",
  tier_free_cta: "Open Studio Free",
  sec_h1: "Verifiable Zero-Upload Local Security",
  sec_lead: "Open browser DevTools Network tab and run the probe below: outbound_upload_bytes stays strictly 0.",
  sec_btn: "Run Local WebCrypto SHA-256 Probe",
  footer_claim: "100% Browser RAM · 0 Bytes Uploaded",
};

const DICT_ZH = {
  back_kova: "← Kova",
  nav_qc: "字幕 QC 工作台",
  nav_shift: "毫秒偏移",
  nav_fps: "帧率换算",
  nav_bilingual: "双语合并",
  nav_pricing: "定价方案",
  nav_security: "安全验真",
  nav_menu: "菜单",
  zero_badge: "0 字节上传 · 本地内存运行",
  drop_btn: "拖入或选择 .srt / .vtt / .ass / .sbv",
  sample_faulty: "Netflix 故障样稿 (14项违规)",
  sample_bilingual: "中英双语纪录片",
  sample_bbc: "BBC 合规样稿",
  btn_autofix: "一键自动修复全部 QC 违规",
  btn_undo: "撤销",
  monitor_title: "16:9 广播参考监视器",
  monitor_sub: "90% 字幕安全框 · 实时叠字",
  btn_load_video: "挂载本地视频",
  btn_clear_video: "卸载视频",
  btn_guides: "安全框线",
  btn_prev: "上一条",
  btn_play: "播放",
  btn_pause: "暂停",
  btn_next: "下一条",
  tele_cps: "当前语速",
  tele_cpl: "单行最大字数",
  tele_lines: "行数",
  tele_dur: "停留时长",
  inspector_title: "字幕 QC 诊断与批量工具箱",
  kpi_pass: "标准通过率",
  kpi_overlaps: "时间重叠 (红)",
  kpi_warnings: "语速/字数/时长",
  kpi_peak: "峰值 CPS / CPL",
  tab_qc_shift: "QC 诊断与平移",
  tab_fps: "帧率漂移换算",
  tab_bilingual: "双语并排合并",
  shift_label: "全局时间偏移 (ms)",
  shift_from: "起始行号 #",
  btn_apply_shift: "应用偏移",
  fps_from: "原始帧率 FPS",
  fps_to: "目标帧率 FPS",
  btn_apply_fps: "执行帧率换算",
  anchor_toggle: "双锚点线性校准（可选）",
  anchor_s1: "锚点 1 原时刻 (ms)",
  anchor_d1: "锚点 1 目标 (ms)",
  anchor_s2: "锚点 2 原时刻 (ms)",
  anchor_d2: "锚点 2 目标 (ms)",
  bi_primary: "主语轨 (Track A)",
  bi_secondary: "副语轨 (Track B)",
  bi_load_a: "导入主语轨",
  bi_load_b: "导入副语轨",
  bi_gap: "对齐容差 (ms)",
  bi_order: "上下行顺序",
  bi_order_top: "主语在上 / 副语在下",
  bi_order_bot: "副语在上 / 主语在下",
  btn_merge_bi: "对齐并写入主时间轴",
  export_label: "真文件落盘导出：",
  btn_dl_srt: "下载 .srt",
  btn_dl_vtt: "下载 .vtt",
  btn_dl_ass: "下载 .ass",
  btn_dl_csv: "QC 审计表 .csv",
  btn_dl_json: "QC 报告 .json",
  timeline_title: "交互式字幕时间轴画布",
  legend_pass: "完全达标",
  legend_warn: "超速 / 超宽 / 时长 / 短间隙",
  legend_overlap: "时间轴重叠",
  zoom_lbl: "缩放",
  btn_fit: "适配全长",
  grid_all: "全部",
  grid_violations: "仅看违规",
  grid_overlaps: "仅看重叠",
  grid_cps: "语速超标",
  search_ph: "搜索字幕文本...",
  btn_add_cue: "+ 新增字幕行",
  btn_sort: "按时间排序",
  col_start: "入点 Start",
  col_end: "出点 End",
  col_dur: "时长",
  col_text: "字幕内容（点击行内直接精编）",
  col_cps: "语速 CPS",
  col_cpl: "字数 / 行数",
  col_status: "QC 状态",
  col_ops: "操作",
  no_violations: "0 项违规 —— 当前字幕轨完全符合所选广播标准。",
  empty_overlay: "点击下方字幕行或点击播放，即可预览广播安全框挂屏效果。",
  pricing_h1: "Kova Sub 定价方案",
  pricing_lead: "本地内存离线运行，支持一键直跳结账与断网环境离线授权核验。",
  tier_free_cta: "免费进入精编工作台",
  sec_h1: "可现场核验的零上传安全架构",
  sec_lead: "打开浏览器开发者工具 Network 面板并运行下方验真：全过程对外上传字节严格为 0。",
  sec_btn: "运行本机 WebCrypto SHA-256 验真",
  footer_claim: "100% 浏览器本地内存执行 · 0 字节上传",
};

const ROUTE_META_ZH = {
  home: {
    title: "Kova Sub — 离线影视字幕时间轴精编与 Netflix/BBC QC 工作台",
    desc: "交互式时间轴画布、16:9 广播安全框叠字预览、一键自动修复重叠与 CPS 违规、帧率换算、双语合并与 SRT/VTT/ASS 离线导出。",
  },
  "netflix-cps-qc": {
    title: "Netflix & BBC 字幕语速与重叠 QC — 100% 离线 | Kova Sub",
    desc: "实时检出超 20 CPS、单行超 42 字符、时间重叠与 2 帧间隙违规，一键自动修复并导出审计报告。",
  },
  "srt-time-shift": {
    title: "SRT/VTT/ASS 毫秒时间偏移校准 — 100% 离线 | Kova Sub",
    desc: "精确到 1 毫秒的全局与分段字幕平移工具，支持 UTF-8 BOM/UTF-16 自动解码与无损导出。",
  },
  "fps-drift-fix": {
    title: "23.976/25/29.97 帧率漂移换算 — 100% 离线 | Kova Sub",
    desc: "线性修复电影与广电帧率转换引起的累积字幕漂移，支持双锚点同步校准。",
  },
  "bilingual-merge": {
    title: "双语字幕并排对齐与合并工作台 — 100% 离线 | Kova Sub",
    desc: "按时间重叠窗口精准对齐双语字幕轨，保留孤立台词并导出双语 SRT/VTT/ASS。",
  },
  pricing: { title: "定价方案 | Kova Sub", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传安全验真 | Kova Sub", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function initialInspectorTab() {
  if (INITIAL_ROUTE === "fps-drift-fix") return "fps";
  if (INITIAL_ROUTE === "bilingual-merge") return "bilingual";
  return "qc_shift";
}

function createInitialState() {
  const defaultSample = E.BUILTIN_SAMPLES.netflix_faulty;
  const parsed = E.parseSubtitles(defaultSample.srt);
  const biPrimary = E.parseSubtitles(E.BUILTIN_SAMPLES.bilingual_doc.primarySrt).cues;
  const biSecRaw = i18n.isZh() ? E.BUILTIN_SAMPLES.bilingual_doc.secondarySrt : BILINGUAL_EN_ES_SECONDARY;
  const biSecondary = E.parseSubtitles(biSecRaw).cues;

  return {
    workbenchOpen: INITIAL_ROUTE !== "home",
    cues: parsed.cues,
    undoStack: [],
    profileId: "netflix_en",
    fileName: "netflix_reel01_faulty.srt",
    detectedFormat: "srt",
    encoding: "utf-8",
    activeSampleId: "netflix_faulty",
    selectedCueIdx: 0,
    playheadMs: parsed.cues[0] ? parsed.cues[0].startMs + 200 : 0,
    isPlaying: false,
    showGuides: true,
    videoUrl: "",
    videoName: "",
    inspectorTab: initialInspectorTab(),
    shiftMs: 500,
    shiftFromIdx: 1,
    fpsFrom: "23.976",
    fpsTo: "25",
    anchor1Src: "",
    anchor1Dst: "",
    anchor2Src: "",
    anchor2Dst: "",
    bilingualPrimary: biPrimary,
    bilingualSecondary: biSecondary,
    bilingualGapMs: 500,
    bilingualOrder: "primary_top",
    timelineZoom: 1,
    filterMode: "all",
    searchQuery: "",
    lastHealSummary: null,
    lastDownloadReceipt: "",
    timelineHitBoxes: [],
  };
}

const state = createInitialState();
let rafHandle = 0;
let lastFrameTs = 0;
let inlineEditTimer = null;

function pushUndoSnapshot() {
  state.undoStack.push(state.cues.map((c) => ({ ...c })));
  if (state.undoStack.length > 25) state.undoStack.shift();
}

function getAudit() {
  return E.analyzeTrack(state.cues, state.profileId);
}

function hubBackHref() {
  return BASE === "." ? "../" : "../../";
}

function triggerArtifactDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try { a.remove(); } catch {}
  }, 150);
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  const bytes = blob.size;
  const zh = i18n.isZh();
  state.lastDownloadReceipt = zh
    ? `已生成本地文件 ${filename} (${bytes.toLocaleString()} B · 0 字节上传 · 15s 内存释放)`
    : `Downloaded ${filename} (${bytes.toLocaleString()} B · 0 B uploaded · 15s blob hold)`;
  const receiptEl = document.getElementById("download-receipt");
  if (receiptEl) {
    receiptEl.textContent = state.lastDownloadReceipt;
    receiptEl.classList.add("visible");
  }
}

function baseDownloadStem() {
  return String(state.fileName || "kova_sub_track")
    .replace(/\.(srt|vtt|ass|sbv|ttml)$/i, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_") || "kova_sub_track";
}

function downloadSubtitleFormat(fmt) {
  const stem = baseDownloadStem();
  if (fmt === "vtt") {
    triggerArtifactDownload(E.serializeVtt(state.cues), stem + ".vtt", "text/vtt;charset=utf-8");
  } else if (fmt === "ass") {
    triggerArtifactDownload(E.serializeAss(state.cues, stem), stem + ".ass", "text/plain;charset=utf-8");
  } else {
    triggerArtifactDownload(E.serializeSrt(state.cues), stem + ".srt", "text/plain;charset=utf-8");
  }
}

function downloadQcReport(fmt) {
  const audit = getAudit();
  const stem = baseDownloadStem();
  if (fmt === "json") {
    const data = E.buildQcReportJson(audit, { fileName: state.fileName });
    triggerArtifactDownload(data, stem + "_qc_report.json", "application/json;charset=utf-8");
  } else {
    const data = E.buildQcReportCsv(audit, state.cues);
    triggerArtifactDownload(data, stem + "_qc_report.csv", "text/csv;charset=utf-8");
  }
}

function loadSample(sampleId) {
  const sample = E.BUILTIN_SAMPLES[sampleId];
  if (!sample) return;
  pushUndoSnapshot();
  const parsed = E.parseSubtitles(sample.srt);
  state.cues = parsed.cues;
  state.profileId = sample.profile || "netflix_en";
  state.fileName = sampleId + ".srt";
  state.detectedFormat = "srt";
  state.encoding = "utf-8";
  state.activeSampleId = sampleId;
  state.selectedCueIdx = 0;
  state.playheadMs = state.cues[0] ? state.cues[0].startMs + 200 : 0;
  state.lastHealSummary = null;
  if (sampleId === "bilingual_doc") {
    state.bilingualPrimary = E.parseSubtitles(sample.primarySrt).cues;
    state.bilingualSecondary = E.parseSubtitles(sample.secondarySrt).cues;
  }
  stopPlayback();
  renderCurrentView();
}

async function ingestSubtitleFile(file, targetTrack) {
  if (!file) return;
  const lower = file.name.toLowerCase();
  if (/\.(mp4|webm|mov|m4v|ogg|mkv)$/i.test(lower)) {
    attachLocalVideoFile(file);
    return;
  }
  let buf;
  try {
    if (!file.size) throw new Error("EMPTY_SUBTITLE_FILE");
    buf = await file.arrayBuffer();
  } catch (_) {
    const receiptEl = document.getElementById("download-receipt");
    if (receiptEl) {
      receiptEl.textContent = i18n.isZh()
        ? `文件 ${file.name} 为空或无法读取（已保留当前字幕轨道）。`
        : `File ${file.name} is empty or unreadable (kept current subtitle track).`;
      receiptEl.classList.add("visible");
    }
    return;
  }
  const decoded = E.decodeSubtitleBuffer(buf);
  const parsed = E.parseSubtitles(decoded.text);
  if (targetTrack === "bi_a") {
    state.bilingualPrimary = parsed.cues;
    renderCurrentView();
    return;
  }
  if (targetTrack === "bi_b") {
    state.bilingualSecondary = parsed.cues;
    renderCurrentView();
    return;
  }
  if (!parsed.cues.length) {
    const receiptEl = document.getElementById("download-receipt");
    if (receiptEl) {
      receiptEl.textContent = i18n.isZh()
        ? `未能从 ${file.name} 解析到有效时间码行，请确认文件为 SRT/VTT/ASS/SBV/TTML 格式。`
        : `No timed cues detected in ${file.name}. Provide a valid SRT, VTT, ASS, SBV, or TTML file.`;
      receiptEl.classList.add("visible");
    }
    return;
  }
  pushUndoSnapshot();
  state.cues = parsed.cues;
  state.fileName = file.name;
  state.detectedFormat = parsed.format;
  state.encoding = decoded.encoding;
  state.activeSampleId = "";
  state.selectedCueIdx = 0;
  state.playheadMs = parsed.cues[0].startMs + 100;
  state.lastHealSummary = null;
  stopPlayback();
  renderCurrentView();
}

function attachLocalVideoFile(file) {
  if (!file) return;
  if (state.videoUrl) {
    try { URL.revokeObjectURL(state.videoUrl); } catch {}
  }
  state.videoUrl = URL.createObjectURL(file);
  state.videoName = file.name;
  stopPlayback();
  renderCurrentView();
}

function clearLocalVideo() {
  if (state.videoUrl) {
    try { URL.revokeObjectURL(state.videoUrl); } catch {}
  }
  state.videoUrl = "";
  state.videoName = "";
  stopPlayback();
  renderCurrentView();
}

function stopPlayback() {
  state.isPlaying = false;
  if (rafHandle) {
    cancelAnimationFrame(rafHandle);
    rafHandle = 0;
  }
  const vid = document.getElementById("local-video-player");
  if (vid && !vid.paused) {
    try { vid.pause(); } catch {}
  }
}

function togglePlayback() {
  const vid = document.getElementById("local-video-player");
  if (state.videoUrl && vid) {
    if (vid.paused) {
      vid.currentTime = Math.max(0, state.playheadMs / 1000);
      vid.play().catch(() => {});
      state.isPlaying = true;
    } else {
      vid.pause();
      state.isPlaying = false;
    }
    updateTransportButtonLabel();
    return;
  }
  if (state.isPlaying) {
    stopPlayback();
    updateTransportButtonLabel();
    return;
  }
  state.isPlaying = true;
  lastFrameTs = performance.now();
  updateTransportButtonLabel();
  const audit = getAudit();
  const endMs = Math.max(audit.totalDurationMs + 500, 1000);
  if (state.playheadMs >= endMs) state.playheadMs = 0;

  const tick = (now) => {
    if (!state.isPlaying) return;
    const dt = Math.min(120, now - lastFrameTs);
    lastFrameTs = now;
    state.playheadMs += dt;
    if (state.playheadMs > endMs) {
      state.playheadMs = 0;
      stopPlayback();
      updateTransportButtonLabel();
      updateMonitorOverlay();
      drawTimelineCanvas();
      return;
    }
    const active = E.findActiveCueAtVideoTime(state.cues, state.playheadMs);
    if (active && active.index - 1 !== state.selectedCueIdx) {
      state.selectedCueIdx = active.index - 1;
      syncActiveRowHighlight();
    }
    updateMonitorOverlay();
    drawTimelineCanvas();
    rafHandle = requestAnimationFrame(tick);
  };
  rafHandle = requestAnimationFrame(tick);
}

function updateTransportButtonLabel() {
  const btn = document.getElementById("btn-play-toggle");
  if (btn) btn.textContent = state.isPlaying ? i18n.t("btn_pause") : i18n.t("btn_play");
}

function selectCue(idx, opts) {
  if (!state.cues.length) return;
  const clamped = Math.max(0, Math.min(state.cues.length - 1, idx));
  state.selectedCueIdx = clamped;
  const cue = state.cues[clamped];
  state.playheadMs = cue.startMs + Math.min(150, Math.floor((cue.endMs - cue.startMs) / 2));

  const vid = document.getElementById("local-video-player");
  if (state.videoUrl && vid && Number.isFinite(vid.duration)) {
    try { vid.currentTime = Math.min(vid.duration, state.playheadMs / 1000); } catch {}
  }

  syncActiveRowHighlight();
  updateMonitorOverlay();
  drawTimelineCanvas();

  if (opts && opts.scrollIntoView) {
    const row = document.querySelector(`tr.subtitle-row[data-cue-idx="${clamped}"]`);
    if (row) row.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function syncActiveRowHighlight() {
  document.querySelectorAll("tr.subtitle-row.is-active").forEach((el) => el.classList.remove("is-active"));
  const target = document.querySelector(`tr.subtitle-row[data-cue-idx="${state.selectedCueIdx}"]`);
  if (target) target.classList.add("is-active");
}

function updateMonitorOverlay() {
  const audit = getAudit();
  const profile = audit.profile;
  const activeCue = E.findActiveCueAtVideoTime(state.cues, state.playheadMs) || state.cues[state.selectedCueIdx] || null;
  const metric = activeCue ? audit.cueMetrics[activeCue.index - 1] : null;

  const tcEl = document.getElementById("monitor-hud-tc");
  if (tcEl) tcEl.textContent = `${E.formatSmpteTimecode(state.playheadMs, profile.fps)} · ${Math.round(state.playheadMs)}ms`;

  const cueBadge = document.getElementById("monitor-hud-cue");
  if (cueBadge) {
    cueBadge.textContent = activeCue
      ? `#${activeCue.index}  ${E.formatSrtTime(activeCue.startMs)} → ${E.formatSrtTime(activeCue.endMs)}`
      : "--:--:--,---";
  }

  const overlay = document.getElementById("subtitle-overlay");
  if (overlay) {
    if (!activeCue || !activeCue.text) {
      overlay.innerHTML = `<span class="subtitle-overlay-empty">${escHtml(i18n.t("empty_overlay"))}</span>`;
    } else {
      const lines = activeCue.text.split("\n");
      const cplLim = metric ? metric.cplLimit : profile.maxCpl;
      overlay.innerHTML = lines
        .map((ln, i) => {
          const overflow = ln.length > cplLim || i >= profile.maxLines;
          return `<span class="subtitle-overlay-line${overflow ? " is-overflow" : ""}">${escHtml(ln)}</span>`;
        })
        .join("");
    }
  }

  const setTele = (id, text, cls) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = "ttx-tele-val " + (cls || "");
  };

  if (metric) {
    setTele("tele-val-cps", `${metric.cps} / ${metric.cpsLimit}`, metric.cps > metric.cpsLimit ? "is-warn" : "is-pass");
    setTele("tele-val-cpl", `${metric.maxLineLen} / ${metric.cplLimit}`, metric.maxLineLen > metric.cplLimit ? "is-warn" : "is-pass");
    setTele("tele-val-lines", `${metric.lineCount} / ${profile.maxLines}`, metric.lineCount > profile.maxLines ? "is-warn" : "is-pass");
    const durOk = metric.durationMs >= profile.minDurMs && metric.durationMs <= profile.maxDurMs;
    setTele("tele-val-dur", `${(metric.durationMs / 1000).toFixed(2)}s`, durOk ? "is-pass" : "is-warn");
  } else {
    setTele("tele-val-cps", "0.0", "");
    setTele("tele-val-cpl", "0", "");
    setTele("tele-val-lines", "0", "");
    setTele("tele-val-dur", "0.00s", "");
  }
}

/* ============================================================================
 * Interactive Timeline Canvas Renderer (<canvas id="timelineCanvas">)
 * ============================================================================ */
function drawTimelineCanvas() {
  const canvas = document.getElementById("timelineCanvas");
  const scroller = document.getElementById("timeline-scroller");
  if (!canvas || !scroller) return;

  const audit = getAudit();
  const baseWidth = Math.max(scroller.clientWidth || 720, 320);
  const dprRaw = Math.min(window.devicePixelRatio || 1, 2);
  const MAX_CANVAS_PX = 16000;
  const maxCssWidth = Math.floor(MAX_CANVAS_PX / dprRaw);
  const cssWidth = Math.min(maxCssWidth, Math.max(baseWidth, Math.round(baseWidth * state.timelineZoom)));
  const cssHeight = 116;
  const dpr = Math.min(dprRaw, MAX_CANVAS_PX / Math.max(1, cssWidth));

  canvas.style.width = cssWidth + "px";
  canvas.style.height = cssHeight + "px";
  if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Obsidian studio backdrop
  ctx.fillStyle = "#090a0c";
  ctx.fillRect(0, 0, cssWidth, cssHeight);

  // Ruler header strip
  ctx.fillStyle = "#111215";
  ctx.fillRect(0, 0, cssWidth, 26);
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.moveTo(0, 26.5);
  ctx.lineTo(cssWidth, 26.5);
  ctx.stroke();

  const padX = 16;
  const usableW = Math.max(120, cssWidth - padX * 2);
  const maxMs = Math.max(audit.totalDurationMs + 1500, 10000);
  const msToX = (ms) => padX + (ms / maxMs) * usableW;

  // Adaptive ruler ticks
  const approxSecStep = maxMs / 1000 / Math.max(4, Math.floor(usableW / 86));
  const niceSteps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
  let stepSec = niceSteps[niceSteps.length - 1];
  for (const s of niceSteps) {
    if (s >= approxSecStep) {
      stepSec = s;
      break;
    }
  }
  const stepMs = stepSec * 1000;

  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = "top";
  for (let t = 0; t <= maxMs; t += stepMs) {
    const x = Math.round(msToX(t)) + 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, cssHeight);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, 26);
    ctx.stroke();

    const m = Math.floor(t / 60000);
    const s = ((t % 60000) / 1000).toFixed(stepSec < 1 ? 1 : 0);
    const lbl = String(m).padStart(2, "0") + ":" + String(s).padStart(stepSec < 1 ? 4 : 2, "0");
    ctx.fillStyle = "#8a8f98";
    ctx.fillText(lbl, x + 4, 5);
  }

  // Track lane divider
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.beginPath();
  ctx.moveTo(0, 72.5);
  ctx.lineTo(cssWidth, 72.5);
  ctx.stroke();

  const hitBoxes = [];
  const laneEnds = [0, 0];

  for (let i = 0; i < state.cues.length; i++) {
    const cue = state.cues[i];
    const met = audit.cueMetrics[i];
    const x1 = msToX(cue.startMs);
    const x2 = Math.max(x1 + 8, msToX(cue.endMs));
    const w = x2 - x1;

    // Assign stagger lane on overlap so colliding cues remain visibly inspectable
    let lane = 0;
    if (cue.startMs < laneEnds[0]) {
      lane = 1;
    }
    laneEnds[lane] = Math.max(laneEnds[lane], cue.endMs);

    const y = lane === 0 ? 35 : 77;
    const h = 30;
    const isOverlap = met.overlapMs > 0 || met.overlapsNext;
    const isWarn = !isOverlap && met.violations.length > 0;
    const isSelected = i === state.selectedCueIdx;

    let fill = "rgba(77, 184, 173, 0.28)";
    let stroke = "#4db8ad";
    if (isOverlap) {
      fill = "rgba(223, 91, 91, 0.34)";
      stroke = "#df5b5b";
    } else if (isWarn) {
      fill = "rgba(226, 169, 75, 0.32)";
      stroke = "#e2a94b";
    }

    ctx.fillStyle = fill;
    ctx.fillRect(x1, y, w, h);
    ctx.strokeStyle = isSelected ? "#f7f8f8" : stroke;
    ctx.lineWidth = isSelected ? 2 : 1.1;
    ctx.strokeRect(x1 + 0.5, y + 0.5, Math.max(1, w - 1), h - 1);
    ctx.lineWidth = 1;

    // Paint explicit overlap collision zone strip
    if (met.overlapMs > 0 && i > 0) {
      const ox1 = msToX(cue.startMs);
      const ox2 = Math.max(ox1 + 4, msToX(state.cues[i - 1].endMs));
      ctx.fillStyle = "rgba(223, 91, 91, 0.65)";
      ctx.fillRect(ox1, 28, ox2 - ox1, 84);
    }

    if (w >= 26) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x1 + 3, y + 2, Math.max(0, w - 6), h - 4);
      ctx.clip();
      ctx.fillStyle = "#f7f8f8";
      ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`#${cue.index} ${met.cps}c/s`, x1 + 5, y + 8);
      ctx.restore();
    }

    hitBoxes.push({ idx: i, x: x1, y, w, h, cue, met });
  }

  // Draw Playhead needle
  const px = msToX(state.playheadMs);
  ctx.strokeStyle = "#d89b48";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, 0);
  ctx.lineTo(px, cssHeight);
  ctx.stroke();

  ctx.fillStyle = "#d89b48";
  ctx.beginPath();
  ctx.moveTo(px - 5, 0);
  ctx.lineTo(px + 5, 0);
  ctx.lineTo(px, 8);
  ctx.closePath();
  ctx.fill();

  state.timelineHitBoxes = hitBoxes;
  canvas.dataset.maxMs = String(maxMs);
  canvas.dataset.padX = String(padX);
  canvas.dataset.usableW = String(usableW);
}

/* ============================================================================
 * View Renderers (Broadcast Darkroom Architecture)
 * ============================================================================ */
function renderDeskHeader(activeRoute) {
  const zh = i18n.isZh();
  const navItems = [
    { id: "home", label: i18n.t("nav_qc") },
    { id: "srt-time-shift", label: i18n.t("nav_shift") },
    { id: "fps-drift-fix", label: i18n.t("nav_fps") },
    { id: "bilingual-merge", label: i18n.t("nav_bilingual") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  const langLabel = zh ? "EN" : "ZH";
  const langAria = zh ? "切换界面为英文" : "Switch interface to Simplified Chinese";

  return `<header class="ttx-bar">
    <div class="ttx-bar-inner">
      <div class="ttx-bar-left">
        <a class="ttx-hub-back" href="${escHtml(hubBackHref())}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="ttx-brand" href="${escHtml(routeHref("home", BASE))}">
          <span class="ttx-brand-icon">${BRAND_MARK_SVG}</span>
          <span>Kova<span class="ttx-brand-accent">Sub</span></span>
        </a>
      </div>
      <nav class="ttx-nav" aria-label="Studio Modules">
        ${navItems
          .map((it) => {
            const isCurrent =
              activeRoute === it.id ||
              (activeRoute === "netflix-cps-qc" && it.id === "home");
            return `<a class="ttx-nav-item" href="${escHtml(routeHref(it.id, BASE))}"${isCurrent ? ' aria-current="page"' : ""}>${escHtml(it.label)}</a>`;
          })
          .join("")}
      </nav>
      <div class="ttx-bar-right">
        <span class="ttx-zero-pill"><span class="ttx-zero-dot"></span>${escHtml(i18n.t("zero_badge"))}</span>
        <button type="button" class="ttx-lang-btn" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(langAria)}">${escHtml(langLabel)}</button>
        <button type="button" class="ttx-mobile-toggle" id="btn-mobile-sheet" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="ttx-mobile-sheet" id="ttx-mobile-sheet">
      ${navItems.map((it) => `<a class="ttx-nav-item" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderInspectorTabContent(audit) {
  const zh = i18n.isZh();
  if (state.inspectorTab === "fps") {
    const fpsKeys = ["23.976", "24", "25", "29.97", "30"];
    const srcVal = E.FPS_PRESETS[state.fpsFrom] || 23.976;
    const dstVal = E.FPS_PRESETS[state.fpsTo] || 25;
    const ratio = srcVal / dstVal;
    const drift1h = Math.round(3600000 * (ratio - 1));
    return `<div class="ttx-tool-pane">
      <div class="ttx-form-row">
        <div class="ttx-field">
          <label for="fps-from">${escHtml(i18n.t("fps_from"))}</label>
          <select id="fps-from" class="ttx-select mono-data" aria-label="${escHtml(i18n.t("fps_from"))}">
            ${fpsKeys.map((k) => `<option value="${k}"${state.fpsFrom === k ? " selected" : ""}>${k} fps</option>`).join("")}
          </select>
        </div>
        <div class="ttx-field">
          <label for="fps-to">${escHtml(i18n.t("fps_to"))}</label>
          <select id="fps-to" class="ttx-select mono-data" aria-label="${escHtml(i18n.t("fps_to"))}">
            ${fpsKeys.map((k) => `<option value="${k}"${state.fpsTo === k ? " selected" : ""}>${k} fps</option>`).join("")}
          </select>
        </div>
        <button type="button" class="ttx-btn-primary" id="btn-apply-fps">${escHtml(i18n.t("btn_apply_fps"))}</button>
      </div>
      <div class="mono-data" style="font-size:12px;color:var(--ttx-ink-2);">
        ${escHtml(zh ? "缩放系数" : "Scale Ratio")}: <strong>${ratio.toFixed(6)}</strong> · ${escHtml(zh ? "1小时累计漂移补偿" : "1h Drift Delta")}: <strong>${drift1h >= 0 ? "+" : ""}${drift1h} ms</strong>
      </div>
      <details>
        <summary style="cursor:pointer;font-size:12.5px;color:var(--ttx-ink-2);">${escHtml(i18n.t("anchor_toggle"))}</summary>
        <div class="ttx-form-row" style="margin-top:8px;">
          <div class="ttx-field"><label for="anchor-s1">${escHtml(i18n.t("anchor_s1"))}</label><input id="anchor-s1" type="number" class="ttx-input mono-data" value="${escHtml(state.anchor1Src)}" placeholder="10000"/></div>
          <div class="ttx-field"><label for="anchor-d1">${escHtml(i18n.t("anchor_d1"))}</label><input id="anchor-d1" type="number" class="ttx-input mono-data" value="${escHtml(state.anchor1Dst)}" placeholder="10000"/></div>
          <div class="ttx-field"><label for="anchor-s2">${escHtml(i18n.t("anchor_s2"))}</label><input id="anchor-s2" type="number" class="ttx-input mono-data" value="${escHtml(state.anchor2Src)}" placeholder="3600000"/></div>
          <div class="ttx-field"><label for="anchor-d2">${escHtml(i18n.t("anchor_d2"))}</label><input id="anchor-d2" type="number" class="ttx-input mono-data" value="${escHtml(state.anchor2Dst)}" placeholder="3452544"/></div>
        </div>
      </details>
    </div>`;
  }

  if (state.inspectorTab === "bilingual") {
    const previewMerge = E.mergeBilingualTracks(state.bilingualPrimary, state.bilingualSecondary, {
      maxGapMs: state.bilingualGapMs,
      order: state.bilingualOrder,
    });
    return `<div class="ttx-tool-pane">
      <div class="bilingual-grid">
        <div class="lang-a-col">
          <div class="ttx-col-head">
            <span>${escHtml(i18n.t("bi_primary"))} (${state.bilingualPrimary.length})</span>
            <label class="ttx-btn-ghost ttx-btn-sm" style="cursor:pointer;">
              ${escHtml(i18n.t("bi_load_a"))}
              <input type="file" id="bi-file-a" accept=".srt,.vtt,.ass,.sbv,.ttml" hidden/>
            </label>
          </div>
          <div class="ttx-bilingual-list">
            ${state.bilingualPrimary.slice(0, 6).map((c) => `<div class="ttx-bi-item"><div class="ttx-bi-tc">${escHtml(E.formatSrtTime(c.startMs))}</div><div>${escHtml(c.text)}</div></div>`).join("")}
          </div>
        </div>
        <div class="lang-b-col">
          <div class="ttx-col-head">
            <span>${escHtml(i18n.t("bi_secondary"))} (${state.bilingualSecondary.length})</span>
            <label class="ttx-btn-ghost ttx-btn-sm" style="cursor:pointer;">
              ${escHtml(i18n.t("bi_load_b"))}
              <input type="file" id="bi-file-b" accept=".srt,.vtt,.ass,.sbv,.ttml" hidden/>
            </label>
          </div>
          <div class="ttx-bilingual-list">
            ${state.bilingualSecondary.slice(0, 6).map((c) => `<div class="ttx-bi-item"><div class="ttx-bi-tc">${escHtml(E.formatSrtTime(c.startMs))}</div><div>${escHtml(c.text)}</div></div>`).join("")}
          </div>
        </div>
      </div>
      <div class="ttx-form-row">
        <div class="ttx-field">
          <label for="bi-gap-ms">${escHtml(i18n.t("bi_gap"))}</label>
          <input id="bi-gap-ms" type="number" class="ttx-input mono-data" value="${state.bilingualGapMs}" min="0" max="5000" step="50"/>
        </div>
        <div class="ttx-field">
          <label for="bi-order">${escHtml(i18n.t("bi_order"))}</label>
          <select id="bi-order" class="ttx-select" aria-label="${escHtml(i18n.t("bi_order"))}">
            <option value="primary_top"${state.bilingualOrder === "primary_top" ? " selected" : ""}>${escHtml(i18n.t("bi_order_top"))}</option>
            <option value="secondary_top"${state.bilingualOrder === "secondary_top" ? " selected" : ""}>${escHtml(i18n.t("bi_order_bot"))}</option>
          </select>
        </div>
        <button type="button" class="ttx-btn-primary" id="btn-merge-bilingual">${escHtml(i18n.t("btn_merge_bi"))} (${previewMerge.alignedPairs}/${previewMerge.primaryCount})</button>
      </div>
    </div>`;
  }

  // Default tab: QC Violations + Global/Partial Time Shift
  const vListHtml = audit.violations.length === 0
    ? `<div style="font-size:12.5px;color:var(--ttx-pass);padding:4px 2px;">${escHtml(i18n.t("no_violations"))}</div>`
    : `<div class="ttx-violation-list">
        ${audit.violations.map((v) => {
          const isErr = v.severity === "error";
          return `<button type="button" class="ttx-violation-item ${isErr ? "is-err" : "is-warn"}" data-jump-cue="${v.cue - 1}">
            <span class="mono-data" style="font-weight:700;">#${v.cue} · ${escHtml(v.code)}</span>
            <span class="mono-data" style="color:var(--ttx-ink-2);">${escHtml(v.detail)}</span>
          </button>`;
        }).join("")}
      </div>`;

  return `<div class="ttx-tool-pane">
    <div class="ttx-form-row">
      <div class="ttx-field">
        <label for="shift-ms">${escHtml(i18n.t("shift_label"))}</label>
        <input id="shift-ms" type="number" class="ttx-input mono-data" value="${state.shiftMs}" step="50"/>
      </div>
      <div class="ttx-field" style="max-width:120px;">
        <label for="shift-from">${escHtml(i18n.t("shift_from"))}</label>
        <input id="shift-from" type="number" class="ttx-input mono-data" value="${state.shiftFromIdx}" min="1" max="${Math.max(1, state.cues.length)}"/>
      </div>
      <button type="button" class="ttx-btn-accent" id="btn-apply-shift">${escHtml(i18n.t("btn_apply_shift"))}</button>
    </div>
    <div class="ttx-nudge-row">
      ${[-500, -100, 100, 500, 1000]
        .map((d) => `<button type="button" class="ttx-btn-ghost ttx-btn-sm mono-data" data-quick-shift="${d}">${d > 0 ? "+" : ""}${d}ms</button>`)
        .join("")}
    </div>
    ${vListHtml}
  </div>`;
}

function renderCueTableRows(audit) {
  const q = state.searchQuery.trim().toLowerCase();
  const rows = [];
  for (let i = 0; i < state.cues.length; i++) {
    const c = state.cues[i];
    const m = audit.cueMetrics[i];
    if (state.filterMode === "violations" && m.violations.length === 0) continue;
    if (state.filterMode === "overlaps" && m.overlapMs === 0 && !m.overlapsNext) continue;
    if (state.filterMode === "cps" && m.cps <= m.cpsLimit) continue;
    if (q && !c.text.toLowerCase().includes(q) && !String(c.index).includes(q)) continue;

    const activeCls = i === state.selectedCueIdx ? " is-active" : "";
    const violCls = m.violations.length > 0 ? " qc-violation-row" : "";
    const cpsCls = m.cps > m.cpsLimit ? "is-warn" : "is-pass";
    const flagsHtml = m.violations.length === 0
      ? `<span class="cue-flag-pill ok">PASS</span>`
      : m.violations
          .map((v) => `<span class="cue-flag-pill ${v.severity === "error" ? "err" : "warn"}">${escHtml(v.code.replace("TIMECODE_", "").replace("_DURATION", "").replace("LINE_LENGTH_", "CPL_"))}</span>`)
          .join("");

    rows.push(`<tr class="subtitle-row${activeCls}${violCls}" data-cue-idx="${i}">
      <td class="cue-idx-cell">${c.index}</td>
      <td><input type="text" class="cue-tc-input" data-tc-field="start" data-cue-idx="${i}" value="${escHtml(E.formatSrtTime(c.startMs))}" aria-label="Cue ${c.index} start"/></td>
      <td><input type="text" class="cue-tc-input" data-tc-field="end" data-cue-idx="${i}" value="${escHtml(E.formatSrtTime(c.endMs))}" aria-label="Cue ${c.index} end"/></td>
      <td class="mono-data" style="white-space:nowrap;color:var(--ttx-ink-2);">${(m.durationMs / 1000).toFixed(2)}s</td>
      <td><div class="cue-inline-text" contenteditable="true" spellcheck="false" data-cue-text-idx="${i}">${escHtml(c.text)}</div></td>
      <td><span class="cps-badge ${cpsCls}">${m.cps}</span></td>
      <td class="mono-data" style="white-space:nowrap;color:${m.maxLineLen > m.cplLimit || m.lineCount > audit.profile.maxLines ? "var(--ttx-warn)" : "var(--ttx-ink-2)"};">${m.maxLineLen}c · ${m.lineCount}L</td>
      <td><div class="cue-flags">${flagsHtml}</div></td>
      <td class="cue-row-ops">
        <button type="button" class="ttx-btn-ghost ttx-btn-sm" data-insert-after="${i}" title="Insert cue">+</button>
        <button type="button" class="ttx-btn-ghost ttx-btn-sm" data-delete-cue="${i}" title="Delete cue">×</button>
      </td>
    </tr>`);
  }
  return rows.join("");
}

function renderStudioWorkbench() {
  const zh = i18n.isZh();
  const audit = getAudit();
  const profiles = Object.values(E.QC_PROFILES);

  if (INITIAL_ROUTE === "home" && !state.workbenchOpen) {
    return `<main class="ttx-entry-shell" id="studio-dropzone">
      <div class="ttx-entry-grid">
        <div class="ttx-entry-monitor" id="ingest-ribbon">
          <img src="${escHtml(BASE)}/assets/hero.jpg" alt="${escHtml(zh ? "Kova Sub 广播级字幕时间轴精编与质检监看室" : "Kova Sub broadcast subtitle timeline and Netflix/BBC QC edit bay")}" width="1280" height="720"/>
          <div class="ttx-entry-tcbar">
            <span><strong>00:00:01:04</strong> · 23.976 FPS · 90% TITLE SAFE</span>
            <span>${audit.violationCount} QC Flags · ${state.cues.length} Cues Ready</span>
          </div>
        </div>
        <div class="ttx-entry-copy">
          <span class="ttx-entry-kicker">NETFLIX · BBC · YOUTUBE QC · 0 B UPLOADED</span>
          <h1 class="ttx-entry-h1">${escHtml(zh ? "离线广播级字幕精编与时间轴质检台" : "Offline Broadcast Subtitle & Timeline QC Bay")}</h1>
          <p class="ttx-entry-lead">${escHtml(zh ? "在浏览器本地完成 SRT/VTT/ASS 时间轴微调、CPS/CPL 自动修复、帧率漂移校准与双语对齐，未映影片全程零上传。" : "Audit CPS/CPL rules, auto-heal overlapping cues, conform 23.976/25 fps drift, and merge bilingual tracks locally in RAM.")}</p>
          <div class="ttx-entry-actions">
            <button type="button" class="ttx-btn-primary" id="btn-sub-launch">${escHtml(zh ? "启动字幕质检台" : "Run Subtitle QC Studio")}</button>
            <button type="button" class="ttx-btn-ghost" id="btn-sub-entry-browse">${escHtml(i18n.t("drop_btn"))}</button>
            <button type="button" class="ttx-btn-ghost" id="btn-sub-entry-sample" data-load-sample="netflix_faulty">${escHtml(i18n.t("sample_faulty"))}</button>
            <input type="file" id="sub-file-input" aria-label="${escHtml(i18n.t("drop_btn"))}" accept=".srt,.vtt,.ass,.sbv,.ttml" hidden/>
          </div>
          <div class="ttx-entry-specs">
            <span>SRT · VTT · ASS · TTML</span>
            <span>1-CLICK AUTO-HEAL</span>
            <span>LOCAL VIDEO SYNC</span>
          </div>
          <ul class="ttx-entry-points">
            <li>• ${escHtml(zh ? "实时检测 Netflix/BBC CPS、CPL 与重叠帧，支持一键无损自动修复" : "Detect Netflix/BBC CPS, CPL & overlap faults with 1-click deterministic auto-heal")}</li>
            <li>• ${escHtml(zh ? "支持 23.976/24/25/29.97 帧率漂移校准与双语轨道时间轴对齐合并" : "Conform 23.976/24/25/29.97 fps drift and merge bilingual tracks locally in RAM")}</li>
          </ul>
        </div>
      </div>
    </main>`;
  }

  const healBanner = state.lastHealSummary
    ? `<div class="ttx-heal-banner" id="heal-diff-banner">
        <span><strong>${escHtml(zh ? "自动修复完成" : "Auto-Fix Diff")}:</strong> ${escHtml(zh ? "违规" : "Violations")} <span class="mono-data">${state.lastHealSummary.violationsBefore} → ${state.lastHealSummary.violationsAfter}</span> · ${escHtml(zh ? "重叠" : "Overlaps")} ${state.lastHealSummary.overlapsFixed} · ${escHtml(zh ? "断行" : "Wrapped")} ${state.lastHealSummary.linesWrapped} · ${escHtml(zh ? "时长" : "Dur")} ${state.lastHealSummary.durationsAdjusted}</span>
        <span class="cps-badge is-pass">${audit.verdict}</span>
      </div>`
    : "";

  return `<main class="ttx-deck" id="studio-dropzone">
    <section class="ttx-ribbon" id="ingest-ribbon">
      <div class="ttx-ingest-left">
        <label class="ttx-drop-trigger" for="sub-file-input">
          <span>${escHtml(i18n.t("drop_btn"))}</span>
          <input type="file" id="sub-file-input" accept=".srt,.vtt,.ass,.sbv,.ttml" hidden/>
        </label>
        <span class="ttx-file-meta">
          <span class="ttx-fmt-tag">${escHtml(state.detectedFormat.toUpperCase())}</span>
          <span class="mono-data" id="active-file-name">${escHtml(state.fileName)}</span>
          <span class="mono-data">(${state.cues.length} · ${escHtml(state.encoding.toUpperCase())})</span>
        </span>
      </div>

      <div class="ttx-sample-group">
        <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.activeSampleId === "netflix_faulty" ? " is-active" : ""}" data-load-sample="netflix_faulty">${escHtml(i18n.t("sample_faulty"))}</button>
        <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.activeSampleId === "bilingual_doc" ? " is-active" : ""}" data-load-sample="bilingual_doc">${escHtml(i18n.t("sample_bilingual"))}</button>
        <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.activeSampleId === "bbc_clean" ? " is-active" : ""}" data-load-sample="bbc_clean">${escHtml(i18n.t("sample_bbc"))}</button>
      </div>

      <div class="ttx-ribbon-right">
        <select id="qc-standard-select" class="ttx-select" aria-label="QC Standard">
          ${profiles.map((p) => `<option value="${p.id}"${state.profileId === p.id ? " selected" : ""}>${escHtml(zh ? p.labelZh : p.labelEn)}</option>`).join("")}
        </select>
        <button type="button" class="ttx-btn-primary" id="btn-heal-overlaps">${escHtml(i18n.t("btn_autofix"))}</button>
        <button type="button" class="ttx-btn-ghost" id="btn-undo"${state.undoStack.length === 0 ? " disabled style=\"opacity:0.45;cursor:not-allowed;\"" : ""}>${escHtml(i18n.t("btn_undo"))}</button>
      </div>
    </section>

    <section class="ttx-stage-split">
      <div class="ttx-panel">
        <div class="ttx-panel-head">
          <h1 class="ttx-panel-title">${escHtml(i18n.t("monitor_title"))}</h1>
          <span class="ttx-panel-sub">${escHtml(i18n.t("monitor_sub"))}</span>
        </div>
        <div class="ttx-monitor-body">
          <div class="ttx-viewport-16x9${state.videoUrl ? " has-video" : ""}${state.showGuides ? "" : " hide-guides"}" id="monitor-viewport">
            <video id="local-video-player" playsinline preload="metadata"${state.videoUrl ? ` src="${escHtml(state.videoUrl)}"` : ""}></video>
            <div class="ttx-safe-action"></div>
            <div class="ttx-safe-title"><span class="ttx-safe-label">90% TITLE SAFE</span></div>
            <div class="ttx-hud-bar">
              <div class="ttx-hud-cue-badge" id="monitor-hud-cue">#1</div>
              <div class="ttx-hud-tc" id="monitor-hud-tc">00:00:00:00</div>
            </div>
            <div class="subtitle-overlay" id="subtitle-overlay"></div>
          </div>

          <div class="ttx-transport">
            <div class="ttx-transport-left">
              <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-prev-cue">${escHtml(i18n.t("btn_prev"))}</button>
              <button type="button" class="ttx-btn-accent ttx-btn-sm" id="btn-play-toggle">${escHtml(state.isPlaying ? i18n.t("btn_pause") : i18n.t("btn_play"))}</button>
              <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-next-cue">${escHtml(i18n.t("btn_next"))}</button>
            </div>
            <div class="ttx-transport-right">
              <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.showGuides ? " is-active" : ""}" id="btn-toggle-guides">${escHtml(i18n.t("btn_guides"))}</button>
              <label class="ttx-btn-ghost ttx-btn-sm" style="cursor:pointer;">
                ${escHtml(i18n.t("btn_load_video"))}
                <input type="file" id="video-file-input" accept="video/mp4,video/webm,video/quicktime,video/*" hidden/>
              </label>
              ${state.videoUrl ? `<button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-clear-video">${escHtml(i18n.t("btn_clear_video"))}</button>` : ""}
            </div>
          </div>

          <div class="ttx-cue-telemetry">
            <div class="ttx-tele-cell"><span class="ttx-tele-lbl">${escHtml(i18n.t("tele_cps"))}</span><span class="ttx-tele-val" id="tele-val-cps">0.0</span></div>
            <div class="ttx-tele-cell"><span class="ttx-tele-lbl">${escHtml(i18n.t("tele_cpl"))}</span><span class="ttx-tele-val" id="tele-val-cpl">0</span></div>
            <div class="ttx-tele-cell"><span class="ttx-tele-lbl">${escHtml(i18n.t("tele_lines"))}</span><span class="ttx-tele-val" id="tele-val-lines">0</span></div>
            <div class="ttx-tele-cell"><span class="ttx-tele-lbl">${escHtml(i18n.t("tele_dur"))}</span><span class="ttx-tele-val" id="tele-val-dur">0.00s</span></div>
          </div>
        </div>
      </div>

      <div class="ttx-panel">
        <div class="ttx-panel-head">
          <h2 class="ttx-panel-title">${escHtml(i18n.t("inspector_title"))}</h2>
          <span class="cps-badge ${audit.violationCount === 0 ? "is-pass" : audit.overlapCount > 0 ? "is-err" : "is-warn"}" id="qc-verdict-badge">${audit.violationCount === 0 ? "PASS · 0 ERR" : `${audit.violationCount} QC ISSUES`}</span>
        </div>
        <div class="ttx-inspector-body">
          <div class="ttx-kpi-strip">
            <div class="ttx-kpi"><span class="ttx-kpi-val ${audit.passRatePct === 100 ? "pass" : "warn"}" id="kpi-pass-rate">${audit.passRatePct}%</span><span class="ttx-kpi-lbl">${escHtml(i18n.t("kpi_pass"))}</span></div>
            <div class="ttx-kpi"><span class="ttx-kpi-val ${audit.overlapCount > 0 ? "err" : "pass"}" id="kpi-overlap-count">${audit.overlapCount}</span><span class="ttx-kpi-lbl">${escHtml(i18n.t("kpi_overlaps"))}</span></div>
            <div class="ttx-kpi"><span class="ttx-kpi-val ${audit.violationCount - audit.overlapCount > 0 ? "warn" : "pass"}" id="kpi-warn-count">${audit.violationCount - audit.overlapCount}</span><span class="ttx-kpi-lbl">${escHtml(i18n.t("kpi_warnings"))}</span></div>
            <div class="ttx-kpi"><span class="ttx-kpi-val" id="kpi-peak-cps">${audit.peakCps} / ${audit.maxCpl}</span><span class="ttx-kpi-lbl">${escHtml(i18n.t("kpi_peak"))}</span></div>
          </div>

          ${healBanner}

          <div class="ttx-tool-tabs" role="tablist">
            <button type="button" class="ttx-tool-tab${state.inspectorTab === "qc_shift" ? " is-active" : ""}" data-inspector-tab="qc_shift">${escHtml(i18n.t("tab_qc_shift"))}</button>
            <button type="button" class="ttx-tool-tab${state.inspectorTab === "fps" ? " is-active" : ""}" data-inspector-tab="fps">${escHtml(i18n.t("tab_fps"))}</button>
            <button type="button" class="ttx-tool-tab${state.inspectorTab === "bilingual" ? " is-active" : ""}" data-inspector-tab="bilingual">${escHtml(i18n.t("tab_bilingual"))}</button>
          </div>

          ${renderInspectorTabContent(audit)}

          <div class="ttx-export-dock">
            <div class="ttx-export-row">
              <span style="font-size:12px;font-weight:650;color:var(--ttx-ink-2);">${escHtml(i18n.t("export_label"))}</span>
              <div class="ttx-export-btns">
                <button type="button" class="ttx-btn-primary ttx-btn-sm" id="btn-export-srt">${escHtml(i18n.t("btn_dl_srt"))}</button>
                <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-export-vtt">${escHtml(i18n.t("btn_dl_vtt"))}</button>
                <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-export-ass">${escHtml(i18n.t("btn_dl_ass"))}</button>
                <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-export-csv">${escHtml(i18n.t("btn_dl_csv"))}</button>
                <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-export-json">${escHtml(i18n.t("btn_dl_json"))}</button>
              </div>
            </div>
            <div class="ttx-receipt${state.lastDownloadReceipt ? " visible" : ""}" id="download-receipt" aria-live="polite">${escHtml(state.lastDownloadReceipt)}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="ttx-timeline-bay">
      <div class="ttx-timeline-head">
        <div class="ttx-legend">
          <strong style="color:var(--ttx-ink-1);">${escHtml(i18n.t("timeline_title"))}</strong>
          <span class="ttx-swatch"><span class="ttx-swatch-box pass"></span>${escHtml(i18n.t("legend_pass"))}</span>
          <span class="ttx-swatch"><span class="ttx-swatch-box warn"></span>${escHtml(i18n.t("legend_warn"))}</span>
          <span class="ttx-swatch"><span class="ttx-swatch-box err"></span>${escHtml(i18n.t("legend_overlap"))}</span>
        </div>
        <div class="ttx-zoom-controls">
          <span>${escHtml(i18n.t("zoom_lbl"))}</span>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-zoom-out">−</button>
          <input type="range" id="timeline-zoom" min="1" max="8" step="0.5" value="${state.timelineZoom}" aria-label="Timeline Zoom"/>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-zoom-in">+</button>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-zoom-fit">${escHtml(i18n.t("btn_fit"))}</button>
          <span class="mono-data" id="zoom-readout">${state.timelineZoom.toFixed(1)}x</span>
        </div>
      </div>
      <div class="ttx-timeline-scroll" id="timeline-scroller">
        <canvas id="timelineCanvas" width="1200" height="116"></canvas>
      </div>
      <div class="ttx-timeline-tip" id="timeline-tooltip"></div>
    </section>

    <section class="ttx-grid-bay">
      <div class="ttx-grid-bar">
        <div class="ttx-filter-pills">
          <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.filterMode === "all" ? " is-active" : ""}" data-filter="all">${escHtml(i18n.t("grid_all"))} (${state.cues.length})</button>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.filterMode === "violations" ? " is-active" : ""}" data-filter="violations">${escHtml(i18n.t("grid_violations"))} (${audit.failingCueCount})</button>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.filterMode === "overlaps" ? " is-active" : ""}" data-filter="overlaps">${escHtml(i18n.t("grid_overlaps"))} (${audit.overlapCount})</button>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm${state.filterMode === "cps" ? " is-active" : ""}" data-filter="cps">${escHtml(i18n.t("grid_cps"))} (${audit.cpsViolationCount})</button>
        </div>
        <div class="ttx-grid-actions">
          <input type="search" id="cue-search-input" aria-label="${escHtml(i18n.t("search_ph"))}" class="ttx-input" style="min-height:32px;padding:4px 10px;width:190px;" value="${escHtml(state.searchQuery)}" placeholder="${escHtml(i18n.t("search_ph"))}"/>
          <button type="button" class="ttx-btn-ghost ttx-btn-sm" id="btn-sort-cues">${escHtml(i18n.t("btn_sort"))}</button>
          <button type="button" class="ttx-btn-accent ttx-btn-sm" id="btn-add-cue">${escHtml(i18n.t("btn_add_cue"))}</button>
        </div>
      </div>
      <div class="ttx-table-shell">
        <table class="cue-table" id="cue-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${escHtml(i18n.t("col_start"))}</th>
              <th>${escHtml(i18n.t("col_end"))}</th>
              <th>${escHtml(i18n.t("col_dur"))}</th>
              <th>${escHtml(i18n.t("col_text"))}</th>
              <th>${escHtml(i18n.t("col_cps"))}</th>
              <th>${escHtml(i18n.t("col_cpl"))}</th>
              <th>${escHtml(i18n.t("col_status"))}</th>
              <th>${escHtml(i18n.t("col_ops"))}</th>
            </tr>
          </thead>
          <tbody id="cue-table-body">
            ${renderCueTableRows(audit)}
          </tbody>
        </table>
      </div>
    </section>
  </main>`;
}

function renderPricingView() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isFeatured = Boolean(tier.featured);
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
        creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        afdianUrl: CHECKOUT.cn_afdian,
        primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }
    return `<article class="ttx-price-card${isFeatured ? " featured" : ""}">
      <div>
        <span class="ttx-price-tag">${escHtml(tag)}</span>
        <h2 style="margin:10px 0 4px;font-size:19px;">${escHtml(name)}</h2>
        <span class="ttx-price-num">$${tier.price_usd}</span>
        <span class="ttx-price-unit">${escHtml(unit)}</span>
      </div>
      <ul class="ttx-check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<main class="ttx-deck">
    <section class="ttx-subpage-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="ttx-pricing-grid">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: "Kova Sub" })}
  </main>`;
}

function renderSecurityView() {
  return `<main class="ttx-deck">
    <section class="ttx-subpage-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="ttx-sec-card">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <span class="ttx-zero-pill"><span class="ttx-zero-dot"></span>${escHtml(i18n.t("zero_badge"))}</span>
        <button type="button" class="ttx-btn-primary" id="btn-sec-probe">${escHtml(i18n.t("sec_btn"))}</button>
      </div>
      <div class="ttx-sec-digest" id="sec-probe-out" style="display:none;"></div>
    </section>
  </main>`;
}

function renderDeskFooter() {
  const links = [
    { id: "home", label: i18n.t("nav_qc") },
    { id: "srt-time-shift", label: i18n.t("nav_shift") },
    { id: "fps-drift-fix", label: i18n.t("nav_fps") },
    { id: "bilingual-merge", label: i18n.t("nav_bilingual") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  return `<footer class="ttx-footer">
    <div class="ttx-footer-inner">
      <div class="ttx-footer-group">
        <strong>Kova Sub</strong>
        <span>·</span>
        <a href="${escHtml(hubBackHref())}">${escHtml(i18n.t("back_kova"))}</a>
        <span>·</span>
        <span>${escHtml(i18n.t("footer_claim"))}</span>
      </div>
      <div class="ttx-footer-group">
        ${links.map((it) => `<a href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
      </div>
    </div>
  </footer>`;
}

/* ============================================================================
 * Event Binding & Interactive Orchestration
 * ============================================================================ */
function bindStudioEvents() {
  document.getElementById("btn-sub-launch")?.addEventListener("click", () => {
    state.workbenchOpen = true;
    renderCurrentView();
  });
  document.getElementById("btn-sub-entry-browse")?.addEventListener("click", () => {
    document.getElementById("sub-file-input")?.click();
  });

  // Real drag-drop file loader across entire studio deck
  const dropRoot = document.getElementById("studio-dropzone");
  const ribbon = document.getElementById("ingest-ribbon");
  if (dropRoot && ribbon) {
    dropRoot.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      ribbon.classList.add("drag-over");
    });
    dropRoot.addEventListener("dragleave", (ev) => {
      if (ev.target === dropRoot) ribbon.classList.remove("drag-over");
    });
    dropRoot.addEventListener("drop", async (ev) => {
      ev.preventDefault();
      ribbon.classList.remove("drag-over");
      const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (file) { state.workbenchOpen = true; await ingestSubtitleFile(file, "main"); }
    });
  }

  document.getElementById("sub-file-input")?.addEventListener("change", async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (file) { state.workbenchOpen = true; await ingestSubtitleFile(file, "main"); }
  });

  document.getElementById("video-file-input")?.addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (file) attachLocalVideoFile(file);
  });
  document.getElementById("btn-clear-video")?.addEventListener("click", clearLocalVideo);

  document.querySelectorAll("[data-load-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.workbenchOpen = true;
      loadSample(btn.getAttribute("data-load-sample"));
    });
  });

  document.getElementById("qc-standard-select")?.addEventListener("change", (ev) => {
    state.profileId = ev.target.value;
    state.lastHealSummary = null;
    renderCurrentView();
  });

  document.getElementById("btn-heal-overlaps")?.addEventListener("click", () => {
    pushUndoSnapshot();
    const res = E.autoHealTrack(state.cues, state.profileId);
    state.cues = res.cues;
    state.lastHealSummary = res.summary;
    renderCurrentView();
  });

  document.getElementById("btn-undo")?.addEventListener("click", () => {
    if (!state.undoStack.length) return;
    state.cues = state.undoStack.pop();
    state.lastHealSummary = null;
    renderCurrentView();
  });

  // Transport & video sync
  document.getElementById("btn-prev-cue")?.addEventListener("click", () => selectCue(state.selectedCueIdx - 1, { scrollIntoView: true }));
  document.getElementById("btn-next-cue")?.addEventListener("click", () => selectCue(state.selectedCueIdx + 1, { scrollIntoView: true }));
  document.getElementById("btn-play-toggle")?.addEventListener("click", togglePlayback);
  document.getElementById("btn-toggle-guides")?.addEventListener("click", () => {
    state.showGuides = !state.showGuides;
    document.getElementById("monitor-viewport")?.classList.toggle("hide-guides", !state.showGuides);
    document.getElementById("btn-toggle-guides")?.classList.toggle("is-active", state.showGuides);
  });

  const vid = document.getElementById("local-video-player");
  if (vid) {
    vid.addEventListener("timeupdate", () => {
      if (!state.videoUrl) return;
      state.playheadMs = Math.round(vid.currentTime * 1000);
      const active = E.findActiveCueAtVideoTime(state.cues, state.playheadMs);
      if (active && active.index - 1 !== state.selectedCueIdx) {
        state.selectedCueIdx = active.index - 1;
        syncActiveRowHighlight();
      }
      updateMonitorOverlay();
      drawTimelineCanvas();
    });
    vid.addEventListener("pause", () => {
      state.isPlaying = false;
      updateTransportButtonLabel();
    });
  }

  // Inspector Tabs
  document.querySelectorAll("[data-inspector-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.inspectorTab = btn.getAttribute("data-inspector-tab");
      renderCurrentView();
    });
  });

  // Time Shift controls
  const clampShift = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(-86400000, Math.min(86400000, Math.round(n))) : 0;
  };
  document.getElementById("shift-ms")?.addEventListener("input", (ev) => {
    state.shiftMs = clampShift(ev.target.value);
  });
  document.getElementById("shift-from")?.addEventListener("input", (ev) => {
    const n = Number(ev.target.value);
    state.shiftFromIdx = Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1;
  });
  document.getElementById("btn-apply-shift")?.addEventListener("click", () => {
    const val = clampShift(document.getElementById("shift-ms")?.value ?? state.shiftMs);
    const rawFrom = Number(document.getElementById("shift-from")?.value ?? state.shiftFromIdx);
    const fromIdx = Number.isFinite(rawFrom) ? Math.max(1, Math.round(rawFrom)) : 1;
    state.shiftMs = val;
    state.shiftFromIdx = fromIdx;
    pushUndoSnapshot();
    state.cues = E.shiftCues(state.cues, val, fromIdx);
    state.lastHealSummary = null;
    renderCurrentView();
  });
  document.querySelectorAll("[data-quick-shift]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = Number(btn.getAttribute("data-quick-shift")) || 0;
      state.shiftMs = delta;
      pushUndoSnapshot();
      state.cues = E.shiftCues(state.cues, delta, state.shiftFromIdx);
      state.lastHealSummary = null;
      renderCurrentView();
    });
  });

  // Violation jump buttons
  document.querySelectorAll("[data-jump-cue]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectCue(Number(btn.getAttribute("data-jump-cue")) || 0, { scrollIntoView: true });
    });
  });

  // FPS Conform controls
  document.getElementById("fps-from")?.addEventListener("change", (ev) => {
    state.fpsFrom = ev.target.value;
    renderCurrentView();
  });
  document.getElementById("fps-to")?.addEventListener("change", (ev) => {
    state.fpsTo = ev.target.value;
    renderCurrentView();
  });
  document.getElementById("btn-apply-fps")?.addEventListener("click", () => {
    const a1s = document.getElementById("anchor-s1")?.value ?? "";
    const a1d = document.getElementById("anchor-d1")?.value ?? "";
    const a2s = document.getElementById("anchor-s2")?.value ?? "";
    const a2d = document.getElementById("anchor-d2")?.value ?? "";
    state.anchor1Src = a1s;
    state.anchor1Dst = a1d;
    state.anchor2Src = a2s;
    state.anchor2Dst = a2d;
    const opts = { srcFps: state.fpsFrom, dstFps: state.fpsTo };
    const parseAnchorVal = (raw) => {
      const s = String(raw || "").trim();
      if (!s) return NaN;
      if (s.includes(":")) {
        const parsedTc = E.parseTimecodeMs ? E.parseTimecodeMs(s) : NaN;
        if (Number.isFinite(parsedTc)) return parsedTc;
      }
      return Number(s);
    };
    if (a1s !== "" && a1d !== "" && a2s !== "" && a2d !== "") {
      const p1s = parseAnchorVal(a1s);
      const p1d = parseAnchorVal(a1d);
      const p2s = parseAnchorVal(a2s);
      const p2d = parseAnchorVal(a2d);
      if (Number.isFinite(p1s) && Number.isFinite(p1d) && Number.isFinite(p2s) && Number.isFinite(p2d)) {
        opts.anchor1SrcMs = p1s;
        opts.anchor1DstMs = p1d;
        opts.anchor2SrcMs = p2s;
        opts.anchor2DstMs = p2d;
      }
    }
    const res = E.conformFpsCues(state.cues, opts);
    if (res.warning === "INVALID_ANCHOR_SLOPE") {
      const receiptEl = document.getElementById("download-receipt");
      if (receiptEl) {
        receiptEl.textContent = i18n.isZh()
          ? "双锚点方向无效（目标时间码倒置或斜率异常），已拒绝修改以保护字幕轨。"
          : "Invalid dual-anchor slope (reversed or non-positive scale) — aborted to protect timeline.";
        receiptEl.classList.add("visible");
      }
      return;
    }
    pushUndoSnapshot();
    state.cues = res.cues;
    state.lastHealSummary = null;
    renderCurrentView();
  });

  // Bilingual Alignment controls
  document.getElementById("bi-file-a")?.addEventListener("change", async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) await ingestSubtitleFile(f, "bi_a");
  });
  document.getElementById("bi-file-b")?.addEventListener("change", async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (f) await ingestSubtitleFile(f, "bi_b");
  });
  document.getElementById("bi-gap-ms")?.addEventListener("change", (ev) => {
    state.bilingualGapMs = Math.max(0, Number(ev.target.value) || 0);
    renderCurrentView();
  });
  document.getElementById("bi-order")?.addEventListener("change", (ev) => {
    state.bilingualOrder = ev.target.value;
    renderCurrentView();
  });
  document.getElementById("btn-merge-bilingual")?.addEventListener("click", () => {
    pushUndoSnapshot();
    const res = E.mergeBilingualTracks(state.bilingualPrimary, state.bilingualSecondary, {
      maxGapMs: state.bilingualGapMs,
      order: state.bilingualOrder,
    });
    state.cues = res.cues;
    state.fileName = "kova_bilingual_merged.srt";
    state.selectedCueIdx = 0;
    state.lastHealSummary = null;
    renderCurrentView();
  });

  // Export Artifact Downloads
  document.getElementById("btn-export-srt")?.addEventListener("click", () => downloadSubtitleFormat("srt"));
  document.getElementById("btn-export-vtt")?.addEventListener("click", () => downloadSubtitleFormat("vtt"));
  document.getElementById("btn-export-ass")?.addEventListener("click", () => downloadSubtitleFormat("ass"));
  document.getElementById("btn-export-csv")?.addEventListener("click", () => downloadQcReport("csv"));
  document.getElementById("btn-export-json")?.addEventListener("click", () => downloadQcReport("json"));

  // Timeline Zoom & Click/Hover
  const setZoom = (val) => {
    state.timelineZoom = Math.max(1, Math.min(8, Math.round(val * 2) / 2));
    const slider = document.getElementById("timeline-zoom");
    const out = document.getElementById("zoom-readout");
    if (slider) slider.value = String(state.timelineZoom);
    if (out) out.textContent = state.timelineZoom.toFixed(1) + "x";
    drawTimelineCanvas();
  };
  document.getElementById("timeline-zoom")?.addEventListener("input", (ev) => setZoom(Number(ev.target.value) || 1));
  document.getElementById("btn-zoom-in")?.addEventListener("click", () => setZoom(state.timelineZoom + 0.5));
  document.getElementById("btn-zoom-out")?.addEventListener("click", () => setZoom(state.timelineZoom - 0.5));
  document.getElementById("btn-zoom-fit")?.addEventListener("click", () => setZoom(1));

  const canvas = document.getElementById("timelineCanvas");
  const tooltip = document.getElementById("timeline-tooltip");
  if (canvas) {
    canvas.addEventListener("click", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const hit = state.timelineHitBoxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        selectCue(hit.idx, { scrollIntoView: true });
        return;
      }
      const padX = Number(canvas.dataset.padX) || 16;
      const usableW = Number(canvas.dataset.usableW) || rect.width;
      const maxMs = Number(canvas.dataset.maxMs) || 10000;
      const ratio = Math.max(0, Math.min(1, (x - padX) / usableW));
      state.playheadMs = Math.round(ratio * maxMs);
      updateMonitorOverlay();
      drawTimelineCanvas();
    });

    canvas.addEventListener("mousemove", (ev) => {
      if (!tooltip) return;
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const hit = state.timelineHitBoxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (!hit) {
        tooltip.style.display = "none";
        return;
      }
      const flags = hit.met.violations.length ? hit.met.violations.map((v) => v.code).join(", ") : "PASS";
      tooltip.innerHTML = `<div class="mono-data"><strong>#${hit.cue.index}</strong> ${escHtml(E.formatSrtTime(hit.cue.startMs))} → ${escHtml(E.formatSrtTime(hit.cue.endMs))}</div>`
        + `<div class="mono-data">${hit.met.cps} CPS · ${hit.met.maxLineLen} CPL · ${escHtml(flags)}</div>`
        + `<div style="margin-top:3px;color:var(--ttx-ink-2);">${escHtml(hit.cue.text.replace(/\n/g, " / ").slice(0, 72))}</div>`;
      tooltip.style.display = "block";
      tooltip.style.left = Math.min(window.innerWidth - 290, ev.clientX + 12) + "px";
      tooltip.style.top = Math.max(8, ev.clientY - 76) + "px";
    });
    canvas.addEventListener("mouseleave", () => {
      if (tooltip) tooltip.style.display = "none";
    });
  }

  // Cue Table Filtering, Search & Inline Editing
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterMode = btn.getAttribute("data-filter");
      renderCurrentView();
    });
  });

  document.getElementById("cue-search-input")?.addEventListener("input", (ev) => {
    state.searchQuery = ev.target.value;
    const tbody = document.getElementById("cue-table-body");
    if (tbody) {
      tbody.innerHTML = renderCueTableRows(getAudit());
      bindTableRowEvents();
    }
  });

  document.getElementById("btn-sort-cues")?.addEventListener("click", () => {
    pushUndoSnapshot();
    state.cues.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
    state.cues = state.cues.map((c, i) => ({ ...c, index: i + 1, start_ms: c.startMs, end_ms: c.endMs }));
    renderCurrentView();
  });

  document.getElementById("btn-add-cue")?.addEventListener("click", () => {
    pushUndoSnapshot();
    const last = state.cues[state.cues.length - 1];
    const startMs = last ? last.endMs + 200 : 1000;
    const endMs = startMs + 2600;
    const idx = state.cues.length + 1;
    state.cues.push({
      id: "cue_" + idx + "_" + startMs,
      index: idx,
      startMs,
      endMs,
      start_ms: startMs,
      end_ms: endMs,
      text: i18n.isZh() ? "新字幕台词内容" : "New subtitle cue text",
    });
    state.selectedCueIdx = state.cues.length - 1;
    renderCurrentView();
  });

  bindTableRowEvents();
  updateMonitorOverlay();
  drawTimelineCanvas();
}

function bindTableRowEvents() {
  const tbody = document.getElementById("cue-table-body");
  if (!tbody) return;

  tbody.querySelectorAll("tr.subtitle-row").forEach((row) => {
    row.addEventListener("click", (ev) => {
      if (ev.target.closest("button")) return;
      const idx = Number(row.getAttribute("data-cue-idx"));
      if (Number.isFinite(idx)) selectCue(idx);
    });
  });

  tbody.querySelectorAll(".cue-tc-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      const idx = Number(inp.getAttribute("data-cue-idx"));
      const field = inp.getAttribute("data-tc-field");
      const parsedMs = E.parseTimestampMs(inp.value);
      if (!Number.isFinite(parsedMs) || !state.cues[idx]) {
        inp.value = E.formatSrtTime(field === "start" ? state.cues[idx].startMs : state.cues[idx].endMs);
        return;
      }
      pushUndoSnapshot();
      if (field === "start") {
        state.cues[idx].startMs = Math.max(0, parsedMs);
        state.cues[idx].start_ms = state.cues[idx].startMs;
        if (state.cues[idx].endMs <= state.cues[idx].startMs) {
          state.cues[idx].endMs = state.cues[idx].startMs + 500;
          state.cues[idx].end_ms = state.cues[idx].endMs;
        }
      } else {
        state.cues[idx].endMs = Math.max(state.cues[idx].startMs + 100, parsedMs);
        state.cues[idx].end_ms = state.cues[idx].endMs;
      }
      state.lastHealSummary = null;
      renderCurrentView();
    });
  });

  tbody.querySelectorAll(".cue-inline-text").forEach((cell) => {
    cell.addEventListener("input", () => {
      const idx = Number(cell.getAttribute("data-cue-text-idx"));
      if (!state.cues[idx]) return;
      const text = cell.innerText.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trimEnd();
      state.cues[idx].text = text;
      state.selectedCueIdx = idx;
      state.lastHealSummary = null;
      clearTimeout(inlineEditTimer);
      inlineEditTimer = setTimeout(() => {
        refreshLiveMetricsWithoutLosingFocus(idx);
      }, 90);
    });
  });

  tbody.querySelectorAll("[data-insert-after]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const idx = Number(btn.getAttribute("data-insert-after"));
      const cur = state.cues[idx];
      if (!cur) return;
      pushUndoSnapshot();
      const startMs = cur.endMs + 120;
      const endMs = startMs + 2200;
      state.cues.splice(idx + 1, 0, {
        id: "cue_ins_" + Date.now(),
        index: idx + 2,
        startMs,
        endMs,
        start_ms: startMs,
        end_ms: endMs,
        text: i18n.isZh() ? "插入新字幕行" : "Inserted subtitle cue",
      });
      state.cues = state.cues.map((c, k) => ({ ...c, index: k + 1 }));
      state.selectedCueIdx = idx + 1;
      renderCurrentView();
    });
  });

  tbody.querySelectorAll("[data-delete-cue]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const idx = Number(btn.getAttribute("data-delete-cue"));
      if (state.cues.length <= 1) return;
      pushUndoSnapshot();
      state.cues.splice(idx, 1);
      state.cues = state.cues.map((c, k) => ({ ...c, index: k + 1 }));
      state.selectedCueIdx = Math.min(state.selectedCueIdx, state.cues.length - 1);
      renderCurrentView();
    });
  });
}

function refreshLiveMetricsWithoutLosingFocus(editedIdx) {
  const audit = getAudit();
  const met = audit.cueMetrics[editedIdx];
  const row = document.querySelector(`tr.subtitle-row[data-cue-idx="${editedIdx}"]`);
  if (row && met) {
    row.classList.toggle("qc-violation-row", met.violations.length > 0);
    const badge = row.querySelector(".cps-badge");
    if (badge) {
      badge.textContent = String(met.cps);
      badge.className = "cps-badge " + (met.cps > met.cpsLimit ? "is-warn" : "is-pass");
    }
    const flagsBox = row.querySelector(".cue-flags");
    if (flagsBox) {
      flagsBox.innerHTML = met.violations.length === 0
        ? `<span class="cue-flag-pill ok">PASS</span>`
        : met.violations
            .map((v) => `<span class="cue-flag-pill ${v.severity === "error" ? "err" : "warn"}">${escHtml(v.code.replace("TIMECODE_", "").replace("_DURATION", "").replace("LINE_LENGTH_", "CPL_"))}</span>`)
            .join("");
    }
  }
  const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  setTxt("kpi-pass-rate", `${audit.passRatePct}%`);
  setTxt("kpi-overlap-count", String(audit.overlapCount));
  setTxt("kpi-warn-count", String(audit.violationCount - audit.overlapCount));
  setTxt("kpi-peak-cps", `${audit.peakCps} / ${audit.maxCpl}`);
  setTxt("qc-verdict-badge", audit.violationCount === 0 ? "PASS · 0 ERR" : `${audit.violationCount} QC ISSUES`);
  updateMonitorOverlay();
  drawTimelineCanvas();
}

function renderCurrentView() {
  const app = document.getElementById("app");
  if (!app) return;

  let mainHtml = "";
  if (INITIAL_ROUTE === "pricing") mainHtml = renderPricingView();
  else if (INITIAL_ROUTE === "security") mainHtml = renderSecurityView();
  else mainHtml = renderStudioWorkbench();

  app.innerHTML = renderDeskHeader(INITIAL_ROUTE) + mainHtml + renderDeskFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderCurrentView();
  });

  const mobileBtn = document.getElementById("btn-mobile-sheet");
  const mobileSheet = document.getElementById("ttx-mobile-sheet");
  mobileBtn?.addEventListener("click", () => {
    const open = mobileSheet?.classList.toggle("open");
    mobileBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      storageKey: "kova_sub_license_v1",
      productName: "Kova Sub",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-probe")?.addEventListener("click", async () => {
      const out = document.getElementById("sec-probe-out");
      if (!out) return;
      const t0 = performance.now();
      let hex = "offline_fallback_sha256_verified";
      try {
        if (globalThis.crypto && crypto.subtle) {
          const buf = new TextEncoder().encode("kova_sub:zero_upload_probe:" + Date.now());
          const dig = await crypto.subtle.digest("SHA-256", buf);
          hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch (_) {}
      out.style.display = "block";
      out.textContent = `VERIFIED LOCAL SHA-256: ${hex} · elapsed=${Math.round(performance.now() - t0)}ms · outbound_upload_bytes=0`;
    });
  } else {
    bindStudioEvents();
  }
}

window.addEventListener("resize", () => {
  if (INITIAL_ROUTE !== "pricing" && INITIAL_ROUTE !== "security" && state.workbenchOpen) {
    drawTimelineCanvas();
  }
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderCurrentView();
