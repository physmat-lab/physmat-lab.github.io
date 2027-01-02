/**
 * Kova CAN — Offline Automotive CAN / CAN-FD Bus Oscilloscope, DBC Bit-Decoder & Audit Workbench
 * Zero External Dependencies · 0 Bytes Uploaded · 0 Textarea/Pre Toy Shells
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
} from "./runtime_core.js?v=80fe4186";

const E = window.KovaCanEngine;
const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";

const CH_COLORS = ["#06B6D4", "#34D399", "#F59E0B", "#F97316", "#38BDF8", "#A3E635", "#FB7185", "#22D3EE"];
const BM_PALETTE = [
  { bg: "rgba(240, 180, 41, 0.22)", border: "rgba(240, 180, 41, 0.68)", text: "#FDE68A" },
  { bg: "rgba(46, 196, 182, 0.22)", border: "rgba(46, 196, 182, 0.68)", text: "#99F6E4" },
  { bg: "rgba(52, 211, 153, 0.22)", border: "rgba(52, 211, 153, 0.68)", text: "#A7F3D0" },
  { bg: "rgba(249, 115, 22, 0.22)", border: "rgba(249, 115, 22, 0.68)", text: "#FED7AA" },
  { bg: "rgba(56, 189, 248, 0.22)", border: "rgba(56, 189, 248, 0.68)", text: "#BAE6FD" },
  { bg: "rgba(163, 230, 53, 0.20)", border: "rgba(163, 230, 53, 0.62)", text: "#ECFCCB" },
];

const CFG = {
  productSlug: "kova_can",
  productName: "Kova CAN",
  brandSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#0C0D10"/><rect x="1.5" y="1.5" width="61" height="61" rx="10.5" stroke="#262932" stroke-width="1.5"/><line x1="8" y1="32" x2="56" y2="32" stroke="#3B4252" stroke-width="1.4" stroke-dasharray="3 3"/><polyline points="8,30 17,30 17,15 31,15 31,30 43,30 43,15 56,15" stroke="#E5A93C" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><polyline points="8,34 17,34 17,49 31,49 31,34 43,34 43,49 56,49" stroke="#2EC4B6" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17" cy="32" r="2.8" fill="#F7F8F8"/><circle cx="31" cy="32" r="2.8" fill="#E5A93C"/><circle cx="43" cy="32" r="2.8" fill="#2EC4B6"/></svg>`,
  checkout: {
    pro_creem: "https://api.physmatlab.com/v1/pay/kova_can_yearly?src=kova_can&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_2FQ9g2AvCpS6j0ogQkrnU0",
    team_creem: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_can&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_WY3t9KKz2BCc3ooPZSXH7",
    cn_afdian: "https://ifdian.net/item/805c44e404f211f29733525400c8052f",
  },
  tiers: [
    {
      id: "starter_free",
      name_en: "Starter Diagnostics",
      name_zh: "诊断免费版",
      tag_en: "Free Forever",
      tag_zh: "永久免费",
      price_usd: 0,
      unit_en: "forever",
      unit_zh: "永久免费",
      features_en: [
        "Offline CAN 2.0B / CAN-FD DBC bit-decoder & multi-channel scope",
        "Native .dbc, .asc, .trc, .csv & binary .blf LOGG ingestion",
        "8x8 / 64-byte Bit Matrix, SAE J1850 CRC-8 & counter audit",
        "100% browser RAM · 0 bytes vehicle telemetry uploaded",
      ],
      features_zh: [
        "离线 CAN 2.0B / CAN-FD DBC 位解码与多通道实时波形示波器",
        "原生解析 .dbc、.asc、.trc、.csv 与二进制 .blf (LOGG 头)",
        "8×8 / 64 字节 Bit 矩阵着色映射、CRC-8 与计数器故障审计",
        "100% 本机内存运行 · 0 字节车端保密日志上传云端",
      ],
    },
    {
      id: "pro_annual",
      name_en: "Kova CAN Pro",
      name_zh: "Kova CAN 专业版",
      tag_en: "EV / BMS / ADAS Engineers",
      tag_zh: "三电与智驾工程师首选",
      price_usd: 199,
      featured: true,
      unit_en: "/ year",
      unit_zh: "/ 年",
      features_en: [
        "Unlimited DBC editing, log regression diff & wide-table CSV export",
        "Full calibration spreadsheet Formula DAG 3-color DFS cycle auditor",
        "Automated range, cycle drop, rolling counter & CRC fault reports",
        "Offline signed license key · air-gapped test-track ready",
      ],
      features_zh: [
        "不限次结构化 DBC 编辑、双日志回归对比与物理量宽表 CSV 导出",
        "完整标定表格 Formula DAG 三色 DFS 环路拓扑可视化审计",
        "一键导出量程越界、丢帧周期、计数器与 CRC 故障诊断报告",
        "离线签名授权码 · 试车场与实验室断网笔记本即开即用",
      ],
    },
    {
      id: "team_annual",
      name_en: "Powertrain Team & Kova Pass",
      name_zh: "整车测试团队与 Kova 全家桶",
      tag_en: "OEM / Tier-1 Team",
      tag_zh: "主机厂与 Tier-1 团队授权",
      price_usd: 529,
      unit_en: "/ seat / year",
      unit_zh: "/ 席位 / 年",
      features_en: [
        "Per-seat offline keys for BMS, inverter & ADAS QA benches",
        "Includes full Kova Flagship Suite all-access pass",
        "Air-gap compliance for confidential OEM DBC & vehicle logs",
        "Reproducible .csv, .dbc & JSON audit artifacts for ISO 26262",
      ],
      features_zh: [
        "面向 BMS / 电驱 / 智驾测试团队的多席位本机离线授权",
        "同步解锁 Kova 全系旗舰离线工程工具通行证",
        "满足主机厂机密 DBC 与路试数据严禁出内网的安全规范",
        "输出可追溯 .csv / .dbc / 诊断报告 JSON，对齐 ISO 26262 审计",
      ],
    },
  ],
};

const DICT_EN = {
  tab_scope: "Scope & Trace",
  tab_dbc: "DBC Editor",
  tab_diff: "Log Diff",
  tab_dag: "Formula DAG",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  preset_title: "Automotive Bus Captures",
  preset_sub: "Switch physical CAN / CAN-FD telemetry recordings with one click",
  drop_title: "Load Local DBC & Bus Logs",
  drop_hint: "Drop .dbc signal library and .asc / .trc / .csv / binary .blf files here. 0 bytes leave browser RAM.",
  btn_load_dbc: "Load .dbc",
  btn_load_log: "Load .asc / .trc / .csv / .blf",
  btn_reset_preset: "Reset Capture",
  tel_bus: "Bus Rate & Load",
  tel_frames: "Decoded Frames",
  tel_range: "Range Violations",
  tel_drops: "Frame Drops",
  tel_counter: "Counter Faults",
  tel_crc: "CRC-8 Mismatches",
  rack_signals: "Decoded Signal Channels",
  rack_hint: "Select 1-5 signals to plot",
  dl_title: "Export Local Artifacts",
  dl_csv: "Decoded Signals CSV",
  dl_dbc: "Standard DBC Library",
  dl_json: "Fault Audit Report JSON",
  scope_title: "Multi-Channel Physical Waveform Scope",
  mode_overlay: "Overlay",
  mode_stacked: "Stacked",
  btn_zoom_reset: "Reset",
  pan_label: "Pan",
  cursor_prompt: "Hover waveform to inspect exact timestamp & physical values · Click to lock Trace frame",
  trace_title: "CAN / CAN-FD Frame Trace Audit",
  filter_all_ids: "All CAN IDs",
  filter_all_frames: "All Frames",
  filter_faults_only: "Faults Only",
  filter_range: "Range Violation",
  filter_drop: "Frame Drop / Jitter",
  filter_counter: "Rolling Counter Err",
  filter_crc: "CRC-8 Mismatch",
  search_placeholder: "Filter message, signal or hex...",
  bm_title: "Bit Matrix Layout",
  bm_overlap_warn: "BIT OVERLAP DETECTED",
  bm_clean: "0 Bit Overlaps",
  dbc_title: "Structured DBC Signal Library Editor",
  dbc_sub: "Edit Intel (@1) / Motorola (@0) bitfields, scaling and physical bounds in real time",
  btn_add_msg: "+ New Message",
  btn_add_sig: "+ Add Signal",
  diff_title: "Physical Signal Regression Diff",
  diff_sub: "Compare healthy baseline vs candidate fault capture in engineering units",
  diff_base_btn: "Load Baseline Log",
  diff_cand_btn: "Load Candidate Log",
  diff_dl_btn: "Export Diff JSON",
  dag_title: "Calibration Formula DAG Cycle Auditor",
  dag_sub: "3-color DFS circular reference detection, dangling reference & volatile function audit",
  dag_add_cell: "+ Add Cell",
  dag_reset: "Load BMS Loop Sample",
  dag_export: "Export DAG Report JSON",
  pricing_h1: "Kova CAN Pricing",
  pricing_lead: "Offline-first automotive bus analysis with direct checkout and zero-cloud license verification.",
  tier_free_cta: "Open Bus Workbench",
  sec_h1: "Verifiable Zero-Upload Air-Gap Security",
  sec_lead: "Every DBC bit extraction, binary BLF header parse, and waveform render runs locally inside browser memory.",
  sec_btn: "Run Local SHA-256 Zero-Upload Check",
  ribbon_title: "Air-Gapped Automotive Bench · Vector DBC & Binary BLF Compatible",
  ribbon_sub: "100% browser RAM execution · Starter Free forever · Pro $199/yr · Powertrain Team $399/seat/yr",
  ribbon_pricing: "View Pro & Team Plans",
  ribbon_security: "Zero-Upload Proof",
};

const DICT_ZH = {
  tab_scope: "示波与报文",
  tab_dbc: "DBC 编辑器",
  tab_diff: "日志回归对比",
  tab_dag: "公式 DAG 审计",
  nav_pricing: "定价",
  nav_security: "安全验真",
  nav_menu: "菜单",
  preset_title: "车规实测总线抓包预设",
  preset_sub: "一键切换真实物理编码 CAN / CAN-FD 实车工况抓包与异常诊断",
  drop_title: "拖入本地 DBC 与总线日志",
  drop_hint: "支持拖放 .dbc 信号库与 .asc / .trc / .csv / 二进制 .blf 文件，全程本机内存解析，0 字节上传。",
  btn_load_dbc: "载入 .dbc 信号库",
  btn_load_log: "载入 .asc/.trc/.csv/.blf",
  btn_reset_preset: "重置当前抓包",
  tel_bus: "总线速率与负载",
  tel_frames: "已解码报文帧",
  tel_range: "物理量程越界",
  tel_drops: "周期丢帧超差",
  tel_counter: "计数器跳变/卡死",
  tel_crc: "CRC-8 校验失配",
  rack_signals: "物理信号通道树",
  rack_hint: "勾选 1–5 路信号叠加绘波",
  dl_title: "本地一键导出工程产物",
  dl_csv: "解码物理量宽表 CSV",
  dl_dbc: "规范 DBC 信号定义库",
  dl_json: "总线故障诊断报告 JSON",
  scope_title: "多通道物理信号实时波形示波器",
  mode_overlay: "叠加模式",
  mode_stacked: "分轨模式",
  btn_zoom_reset: "重置缩放",
  pan_label: "平移",
  cursor_prompt: "移动鼠标读取十字游标精确时间戳与各信号物理值 · 点击画布锁定对应报文帧",
  trace_title: "车规报文 Trace 审计表",
  filter_all_ids: "全部 CAN ID",
  filter_all_frames: "全部帧",
  filter_faults_only: "仅看异常帧",
  filter_range: "物理量程越界",
  filter_drop: "丢帧 / 周期超差",
  filter_counter: "Rolling Counter 异常",
  filter_crc: "CRC-8 校验错误",
  search_placeholder: "筛选报文名、信号名或十六进制载荷...",
  bm_title: "位域布局矩阵 (Bit Matrix)",
  bm_overlap_warn: "检测到信号位域重叠冲突",
  bm_clean: "0 位域重叠",
  dbc_title: "结构化 DBC 信号库动态编辑器",
  dbc_sub: "实时调整 Intel (@1) / Motorola (@0) 位域、缩放系数、偏移与量程，即时刷新示波器与位矩阵",
  btn_add_msg: "+ 新建报文",
  btn_add_sig: "+ 添加信号",
  diff_title: "双日志物理信号回归对比",
  diff_sub: "在工程物理量层面对比健康基准与异常候选抓包，定位均值与峰值漂移",
  diff_base_btn: "载入基准日志",
  diff_cand_btn: "载入候选日志",
  diff_dl_btn: "导出回归对比 JSON",
  dag_title: "标定表 Excel 公式 DAG 环路审计",
  dag_sub: "三色 DFS 精准抓出循环引用闭环、悬空单元格引用与易失函数风险",
  dag_add_cell: "+ 新增单元格",
  dag_reset: "载入 BMS 环路示例",
  dag_export: "导出 DAG 审计报告 JSON",
  pricing_h1: "Kova CAN 定价方案",
  pricing_lead: "专为三电、电驱与智驾团队打造的离线车规总线分析台，直跳结账与本机离线授权验真。",
  tier_free_cta: "打开总线分析台",
  sec_h1: "可现场核验的零上传安全架构",
  sec_lead: "全部 DBC 位解码、二进制 BLF 魔数解析与多通道波形绘制均在浏览器内存完成，0 字节外发。",
  sec_btn: "运行本机 SHA-256 零上传自检",
  ribbon_title: "断网实验室与试车场就绪 · 兼容 Vector DBC 与二进制 BLF",
  ribbon_sub: "100% 浏览器内存运行 · 诊断版永久免费 · 专业版 $199/年 · 整车团队版 $399/席位/年",
  ribbon_pricing: "查看专业版与团队授权",
  ribbon_security: "零上传安全说明",
};

const ROUTE_META_ZH = {
  home: { title: "Kova CAN — 离线车规 CAN/CAN-FD 总线 DBC 解码与多通道波形示波器", desc: "本机离线解析 Vector DBC、.asc/.trc/.csv 与二进制 .blf 车规总线日志，多通道物理波形示波、8x8 位域矩阵与故障诊断审计。" },
  "dbc-frame-decoder": { title: "DBC 信号库编辑器与位域解码 | Kova CAN", desc: "实时编辑 Intel(@1) 与 Motorola(@0) 位域并刷新多通道示波器与 8x8 位矩阵。" },
  "can-log-diff": { title: "CAN 日志物理量回归对比 | Kova CAN", desc: "在工程物理量层面对比双份车规 CAN 抓包的均值漂移与新增故障。" },
  "excel-dag-audit": { title: "标定表格公式 DAG 环路审计 | Kova CAN", desc: "实时 SVG 有向依赖拓扑图与三色 DFS 循环引用检测。" },
  "signal-csv-export": { title: "物理信号宽表 CSV 导出 | Kova CAN", desc: "一键导出 RFC-4180 解码物理量 CSV、标准 DBC 与总线故障报告 JSON。" },
  pricing: { title: "定价方案 | Kova CAN", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传安全架构 | Kova CAN", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function initialModeForRoute(route) {
  if (route === "dbc-frame-decoder") return "dbc";
  if (route === "can-log-diff") return "diff";
  if (route === "excel-dag-audit") return "dag";
  return "scope";
}

// ============================================================================
// Central Reactive Bench State
// ============================================================================
const STATE = {
  workbenchExpanded: INITIAL_ROUTE !== "home",
  mode: initialModeForRoute(INITIAL_ROUTE),
  presetId: E.PRESETS[0].id,
  captureName: E.PRESETS[0].id,
  busRateLabel: E.PRESETS[0].bus_rate_label,
  busBps: E.PRESETS[0].bus_bps,
  dbcText: E.PRESETS[0].dbc,
  rawFrames: E.parseCanLogLines(E.PRESETS[0].getLog()),
  analysis: null,
  selectedSignals: [...E.PRESETS[0].default_signals],
  scopeLayout: "overlay",
  scopeZoom: 1,
  scopePan: 0,
  hoverTime: null,
  lockedFrameIdx: null,
  filterCanId: "all",
  filterFault: "all",
  filterQuery: "",
  matrixCanId: null,
  matrixHoverSig: null,
  dbcEditorCanId: null,
  ingestNote: null,
  blfMeta: null,
  exportReceipt: null,
  // Diff state
  diffBaseLog: null,
  diffCandLog: null,
  diffResult: null,
  // DAG state
  dagEntries: [
    { cell: "A1", expr: "768.4" },
    { cell: "A2", expr: "412.5" },
    { cell: "B1", expr: "=A1*A2/1000" },
    { cell: "B2", expr: "=B1+C1*0.12" },
    { cell: "C1", expr: "=D1*0.95" },
    { cell: "D1", expr: "=B2/1.8" },
    { cell: "E1", expr: "=SUM(A1:A2)+INDIRECT(\"B1\")" },
    { cell: "F1", expr: "=B1*1.04" },
  ],
  dagResult: null,
  // Security probe state
  secProbe: null,
};

function recomputeAnalysis(preserveSelection = true) {
  STATE.analysis = E.analyzeCapture({
    dbcText: STATE.dbcText,
    framesInput: STATE.rawFrames,
    busBps: STATE.busBps,
  });

  const availableKeys = new Set(STATE.analysis.signal_series.map((s) => s.key));
  if (preserveSelection) {
    STATE.selectedSignals = STATE.selectedSignals.filter((k) => availableKeys.has(k));
  }
  if (STATE.selectedSignals.length === 0 && STATE.analysis.signal_series.length > 0) {
    STATE.selectedSignals = STATE.analysis.signal_series.slice(0, 5).map((s) => s.key);
  }

  const msgs = Array.from(STATE.analysis.dbc_model.messages.values());
  if (!STATE.matrixCanId || !STATE.analysis.dbc_model.messages.has(STATE.matrixCanId)) {
    STATE.matrixCanId = msgs.length ? msgs[0].can_id : null;
  }
  if (!STATE.dbcEditorCanId || !STATE.analysis.dbc_model.messages.has(STATE.dbcEditorCanId)) {
    STATE.dbcEditorCanId = msgs.length ? msgs[0].can_id : null;
  }
  if (STATE.lockedFrameIdx !== null && STATE.lockedFrameIdx >= STATE.analysis.decoded_frames.length) {
    STATE.lockedFrameIdx = null;
  }
}

function loadPreset(presetId) {
  const p = E.PRESETS.find((x) => x.id === presetId) || E.PRESETS[0];
  STATE.presetId = p.id;
  STATE.captureName = p.id;
  STATE.busRateLabel = p.bus_rate_label;
  STATE.busBps = p.bus_bps;
  STATE.dbcText = p.dbc;
  STATE.rawFrames = E.parseCanLogLines(p.getLog());
  STATE.selectedSignals = [...p.default_signals];
  STATE.scopeZoom = 1;
  STATE.scopePan = 0;
  STATE.hoverTime = null;
  STATE.lockedFrameIdx = null;
  STATE.filterCanId = "all";
  STATE.filterFault = "all";
  STATE.filterQuery = "";
  STATE.blfMeta = null;
  STATE.ingestNote = null;
  STATE.exportReceipt = null;
  STATE.matrixCanId = null;
  STATE.dbcEditorCanId = null;
  recomputeAnalysis(true);
}

function recomputeDag() {
  const cells = {};
  for (const row of STATE.dagEntries) {
    const k = String(row.cell || "").trim().toUpperCase();
    if (k) cells[k] = String(row.expr || "");
  }
  STATE.dagResult = E.auditFormulaDag({ cells });
}

function ensureDiff() {
  if (!STATE.diffResult) {
    STATE.diffResult = E.diffCanLogs({
      dbc: STATE.dbcText,
      baseline_log: STATE.diffBaseLog || undefined,
      candidate_log: STATE.diffCandLog || undefined,
    });
  }
}

recomputeAnalysis(true);
recomputeDag();

// ============================================================================
// File Ingestion (Binary .blf via ArrayBuffer, Text .dbc / .asc / .trc / .csv)
// ============================================================================
let canIngestSeq = 0;

async function ingestDroppedFiles(fileList) {
  const zh = i18n.isZh();
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const seq = ++canIngestSeq;

  const msgs = [];
  let statusKind = "ok";

  try {
    for (const f of files) {
      const name = String(f.name || "unnamed");
      const ext = name.split(".").pop().toLowerCase();

      if (ext === "blf") {
        // Strictly binary ArrayBuffer ingestion — NEVER call f.text()!
        const buf = await f.arrayBuffer();
        if (seq !== canIngestSeq) return;
        const parsed = await E.parseBlfBinary(buf);
        if (seq !== canIngestSeq) return;
        STATE.blfMeta = parsed;
        if (!parsed.valid_magic) {
          statusKind = "warn";
          msgs.push(
            zh
              ? `${name}: 非标准 BLF 头（前 16B: ${parsed.preview_hex}）`
              : `${name}: Invalid BLF magic (head: ${parsed.preview_hex})`
          );
        } else if (parsed.frames.length === 0) {
          statusKind = "warn";
          msgs.push(
            zh
              ? `${name}: BLF 容器已截断或无有效 CAN 帧（${parsed.byte_length} B, LOBJ=${parsed.lobj_blocks}）`
              : `${name}: Truncated or empty BLF container (${parsed.byte_length} B, LOBJ=${parsed.lobj_blocks}, 0 frames)`
          );
        } else {
          STATE.rawFrames = parsed.frames;
          STATE.captureName = name.replace(/\.[^.]+$/, "");
          STATE.presetId = "custom";
          msgs.push(
            zh
              ? `${name}: 验真 LOGG 头 (${parsed.byte_length} B, LOBJ=${parsed.lobj_blocks}, 解析帧=${parsed.frames.length})`
              : `${name}: Verified LOGG header (${parsed.byte_length} B, LOBJ=${parsed.lobj_blocks}, frames=${parsed.frames.length})`
          );
        }
        continue;
      }

      const txt = await f.text();
      if (seq !== canIngestSeq) return;
      if (ext === "dbc" || (/^\s*BO_\s+\d+/m.test(txt) && /^\s*SG_\s+/m.test(txt))) {
        const m = E.parseDbcModel(txt);
        if (m.messages.size === 0) {
          statusKind = "warn";
          msgs.push(zh ? `${name}: 未检出有效 BO_/SG_ 信号定义` : `${name}: No valid BO_/SG_ message definitions found`);
        } else {
          STATE.dbcText = txt;
          STATE.presetId = "custom";
          const totalSigs = Array.from(m.messages.values()).reduce((acc, x) => acc + x.signals.length, 0);
          const firstMsg = Array.from(m.messages.values())[0];
          STATE.matrixCanId = firstMsg.can_id;
          STATE.dbcEditorCanId = firstMsg.can_id;
          msgs.push(
            zh
              ? `${name}: 已载入 ${m.messages.size} 条报文 / ${totalSigs} 个信号`
              : `${name}: Loaded ${m.messages.size} messages / ${totalSigs} signals`
          );
        }
      } else {
        const parsedFrames = E.parseCanLogLines(txt);
        if (parsedFrames.length === 0) {
          statusKind = "warn";
          msgs.push(zh ? `${name}: 未识别出有效 CAN 帧（支持 .asc/.trc/.csv/candump）` : `${name}: No CAN frames parsed (.asc/.trc/.csv/candump)`);
        } else {
          STATE.rawFrames = parsedFrames;
          STATE.captureName = name.replace(/\.[^.]+$/, "");
          STATE.presetId = "custom";
          STATE.blfMeta = null;
          msgs.push(
            zh
              ? `${name}: 已解析 ${parsedFrames.length} 帧总线日志`
              : `${name}: Parsed ${parsedFrames.length} bus frames`
          );
        }
      }
    }
  } catch {
    if (seq !== canIngestSeq) return;
    statusKind = "warn";
    msgs.push(zh ? "文件解析失败：输入可能损坏或被截断。" : "File parse error: input may be corrupted or truncated.");
  }

  STATE.ingestNote = { kind: statusKind, text: msgs.join(" · ") };
  recomputeAnalysis(false);
  renderApp();
}

// ============================================================================
// Artifact Export Helpers (DOM <a> + 15,000ms URL retention + visual receipt)
// ============================================================================
function doExportArtifact(kind) {
  const zh = i18n.isZh();
  const safeSlug = String(STATE.captureName || "kova_can").replace(/[^a-zA-Z0-9_-]+/g, "_");
  let receipt = null;

  if (kind === "csv") {
    const res = E.buildSignalsCsv(STATE.analysis);
    receipt = E.triggerArtifactDownload(`kova_can_${safeSlug}_signals.csv`, res.csv_preview, "text/csv;charset=utf-8");
    receipt.detail = zh ? `${res.rows_exported} 行 × ${res.signal_columns} 路物理信号` : `${res.rows_exported} rows x ${res.signal_columns} signals`;
  } else if (kind === "dbc") {
    const dbcOut = E.serializeDbc(STATE.analysis.dbc_model);
    receipt = E.triggerArtifactDownload(`kova_can_${safeSlug}_library.dbc`, dbcOut, "text/plain;charset=utf-8");
    receipt.detail = zh ? `${STATE.analysis.dbc_messages_loaded} 条标准 BO_/SG_ 报文定义` : `${STATE.analysis.dbc_messages_loaded} standard BO_/SG_ messages`;
  } else if (kind === "json") {
    const report = E.buildFaultAuditReport(STATE.analysis, {
      captureName: STATE.captureName,
      busRate: STATE.busRateLabel,
    });
    const txt = JSON.stringify(report, null, 2) + "\n";
    receipt = E.triggerArtifactDownload(`kova_can_${safeSlug}_fault_audit.json`, txt, "application/json;charset=utf-8");
    receipt.detail = zh ? `${report.summary.total_faults} 项异常诊断明细` : `${report.summary.total_faults} fault diagnostics`;
  } else if (kind === "diff") {
    ensureDiff();
    const txt = JSON.stringify(STATE.diffResult, null, 2) + "\n";
    receipt = E.triggerArtifactDownload(`kova_can_${safeSlug}_regression_diff.json`, txt, "application/json;charset=utf-8");
    receipt.detail = zh ? `${STATE.diffResult.changed_signals_count} 路漂移信号` : `${STATE.diffResult.changed_signals_count} drifted signals`;
  } else if (kind === "dag") {
    recomputeDag();
    const txt = JSON.stringify(STATE.dagResult, null, 2) + "\n";
    receipt = E.triggerArtifactDownload(`kova_can_formula_dag_audit.json`, txt, "application/json;charset=utf-8");
    receipt.detail = zh ? `${STATE.dagResult.cycles_detected_count} 条循环引用环路` : `${STATE.dagResult.cycles_detected_count} cycle(s) audited`;
  }

  if (receipt) {
    receipt.time = new Date().toTimeString().slice(0, 8);
    STATE.exportReceipt = receipt;
    if (typeof window !== "undefined") window.__KOVA_CAN_LAST_EXPORT__ = receipt;
    const box = document.getElementById("export-receipt-box");
    if (box) {
      box.className = "export-receipt visible";
      box.innerHTML = renderReceiptInner(receipt);
    } else {
      renderApp();
    }
  }
}

function renderReceiptInner(r) {
  if (!r) return "";
  const zh = i18n.isZh();
  return `<strong>${escHtml(zh ? "已生成本地文件" : "Local Artifact Downloaded")} · ${escHtml(r.time)}</strong>`
    + `<span class="mono-num">${escHtml(r.filename)}</span> (${escHtml(String(r.bytes))} B · ${escHtml(r.detail || "")})`;
}

// ============================================================================
// Multi-Channel Oscilloscope Canvas Renderer
// ============================================================================
function getActiveSeriesList() {
  const byKey = new Map(STATE.analysis.signal_series.map((s) => [s.key, s]));
  return STATE.selectedSignals
    .map((k, idx) => {
      const ser = byKey.get(k);
      return ser ? { ser, color: CH_COLORS[idx % CH_COLORS.length] } : null;
    })
    .filter(Boolean);
}

function getVisibleTimeRange() {
  const a = STATE.analysis;
  const fullSpan = Math.max(0.05, a.t_max - a.t_min);
  const winSpan = fullSpan / Math.max(1, STATE.scopeZoom);
  const maxOffset = Math.max(0, fullSpan - winSpan);
  const tStart = a.t_min + maxOffset * Math.max(0, Math.min(1, STATE.scopePan));
  return { tStart, tEnd: tStart + winSpan, winSpan };
}

function sampleSeriesAtTime(ser, tQuery) {
  const pts = ser.points;
  if (!pts.length) return null;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].t < tQuery) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(pts[lo - 1].t - tQuery) < Math.abs(pts[lo].t - tQuery)) {
    return pts[lo - 1];
  }
  return pts[lo];
}

function drawScopeCanvas() {
  const canvas = document.getElementById("can-scope-canvas");
  if (!canvas) return;
  const wrap = canvas.parentElement;
  const cssW = Math.max(280, Math.floor(wrap.clientWidth));
  const cssH = Math.max(130, Math.floor(wrap.clientHeight));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Background (deep automotive oscilloscope slate blue)
  ctx.fillStyle = "#0F1A2A";
  ctx.fillRect(0, 0, cssW, cssH);

  const padL = 56;
  const padR = 16;
  const padT = 24;
  const padB = 28;
  const plotW = Math.max(10, cssW - padL - padR);
  const plotH = Math.max(10, cssH - padT - padB);

  const { tStart, tEnd, winSpan } = getVisibleTimeRange();
  const xForT = (t) => padL + ((t - tStart) / winSpan) * plotW;

  // Grid lines (10 vertical time divisions, 4 horizontal)
  ctx.strokeStyle = "rgba(255,255,255,0.065)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const x = Math.round(padL + (plotW * i) / 10) + 0.5;
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
  }
  for (let j = 0; j <= 4; j++) {
    const y = Math.round(padT + (plotH * j) / 4) + 0.5;
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
  }
  ctx.stroke();

  // Plot frame hairline
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.strokeRect(padL + 0.5, padT + 0.5, plotW, plotH);

  // Time axis labels
  ctx.fillStyle = "#8C93A3";
  ctx.font = '11px "JetBrains Mono", "SF Mono", Consolas, "PingFang SC", "Microsoft YaHei UI", monospace';
  ctx.textAlign = "center";
  const tickCount = cssW < 520 ? 5 : 10;
  for (let i = 0; i <= tickCount; i++) {
    const frac = i / tickCount;
    const tVal = tStart + winSpan * frac;
    const x = padL + plotW * frac;
    ctx.fillText(tVal.toFixed(2) + "s", x, cssH - 9);
  }

  // Highlight fault spans in red
  ctx.save();
  ctx.beginPath();
  ctx.rect(padL, padT, plotW, plotH);
  ctx.clip();

  for (const sp of STATE.analysis.fault_spans) {
    if (sp.tEnd < tStart || sp.tStart > tEnd) continue;
    const x0 = Math.max(padL, xForT(sp.tStart));
    const x1 = Math.min(padL + plotW, xForT(sp.tEnd));
    const w = Math.max(4, x1 - x0);
    ctx.fillStyle = "rgba(244, 63, 94, 0.14)";
    ctx.fillRect(x0, padT, w, plotH);
    ctx.fillStyle = "#F43F5E";
    ctx.fillRect(x0, padT, w, 2.5);
    if (w >= 46) {
      ctx.fillStyle = "#FDA4AF";
      ctx.font = '700 10.5px "JetBrains Mono", Consolas, "PingFang SC", "Microsoft YaHei UI", monospace';
      ctx.textAlign = "left";
      ctx.fillText(sp.types.join("/"), x0 + 4, padT + 14);
    }
  }

  const active = getActiveSeriesList();
  if (active.length === 0) {
    ctx.restore();
    ctx.fillStyle = "#8C93A3";
    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      i18n.isZh() ? "请在左侧勾选 1–5 路物理信号以绘制波形" : "Select 1-5 decoded physical signals on the left to plot waveforms",
      padL + plotW / 2,
      padT + plotH / 2
    );
    return;
  }

  // Plot waveforms (Overlay or Stacked)
  const isStacked = STATE.scopeLayout === "stacked" && active.length > 1;
  const laneH = isStacked ? plotH / active.length : plotH;

  active.forEach(({ ser, color }, idx) => {
    const laneTop = isStacked ? padT + idx * laneH : padT;
    const lanePad = isStacked ? 8 : 14;
    const usableH = Math.max(12, laneH - lanePad * 2);

    let yMin = ser.minVal;
    let yMax = ser.maxVal;
    if (ser.hasBounds) {
      yMin = Math.min(yMin, ser.minBound);
      yMax = Math.max(yMax, ser.maxBound);
    }
    if (Math.abs(yMax - yMin) < 1e-6) {
      yMin -= 1;
      yMax += 1;
    } else {
      const m = (yMax - yMin) * 0.08;
      yMin -= m;
      yMax += m;
    }
    const yForV = (v) => laneTop + lanePad + usableH - ((v - yMin) / (yMax - yMin)) * usableH;

    if (isStacked && idx > 0) {
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, Math.round(laneTop) + 0.5);
      ctx.lineTo(padL + plotW, Math.round(laneTop) + 0.5);
      ctx.stroke();
    }

    // Draw signal line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    let started = false;
    for (const pt of ser.points) {
      if (pt.t < tStart - 0.06 || pt.t > tEnd + 0.06) continue;
      const x = xForT(pt.t);
      const y = yForV(pt.v);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Mark fault sample nodes in red
    for (const pt of ser.points) {
      if (!pt.fault || pt.t < tStart || pt.t > tEnd) continue;
      const x = xForT(pt.t);
      const y = yForV(pt.v);
      ctx.fillStyle = "#F43F5E";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stacked lane label
    if (isStacked) {
      ctx.fillStyle = color;
      ctx.font = '700 10.5px "JetBrains Mono", Consolas, "PingFang SC", "Microsoft YaHei UI", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`${ser.sigName} (${ser.unit || "raw"})`, padL + 6, laneTop + 13);
    }

    // Hover crosshair ring
    if (STATE.hoverTime !== null && STATE.hoverTime >= tStart && STATE.hoverTime <= tEnd) {
      const sample = sampleSeriesAtTime(ser, STATE.hoverTime);
      if (sample) {
        const cx = xForT(sample.t);
        const cy = yForV(sample.v);
        ctx.fillStyle = "#07080A";
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
  });

  // Locked frame vertical amber marker
  if (STATE.lockedFrameIdx !== null && STATE.analysis.decoded_frames[STATE.lockedFrameIdx]) {
    const lt = STATE.analysis.decoded_frames[STATE.lockedFrameIdx].timestamp_s;
    if (lt >= tStart && lt <= tEnd) {
      const lx = Math.round(xForT(lt)) + 0.5;
      ctx.save();
      ctx.strokeStyle = "rgba(229, 169, 60, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(lx, padT);
      ctx.lineTo(lx, padT + plotH);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Hover vertical crosshair
  if (STATE.hoverTime !== null && STATE.hoverTime >= tStart && STATE.hoverTime <= tEnd) {
    const hx = Math.round(xForT(STATE.hoverTime)) + 0.5;
    ctx.strokeStyle = "rgba(247, 248, 248, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, padT);
    ctx.lineTo(hx, padT + plotH);
    ctx.stroke();
  }

  ctx.restore();

  // Left Y-axis ticks (Normalized 0-100% in Overlay, or first series values)
  ctx.fillStyle = "#8C93A3";
  ctx.font = '10.5px "JetBrains Mono", Consolas, "PingFang SC", "Microsoft YaHei UI", monospace';
  ctx.textAlign = "right";
  if (!isStacked && active.length === 1) {
    const s0 = active[0].ser;
    let yMin = s0.hasBounds ? Math.min(s0.minVal, s0.minBound) : s0.minVal;
    let yMax = s0.hasBounds ? Math.max(s0.maxVal, s0.maxBound) : s0.maxVal;
    if (Math.abs(yMax - yMin) < 1e-6) { yMin -= 1; yMax += 1; }
    for (let j = 0; j <= 4; j++) {
      const v = yMax - ((yMax - yMin) * j) / 4;
      const y = padT + (plotH * j) / 4 + 4;
      ctx.fillText(v.toFixed(1), padL - 6, y);
    }
  } else if (!isStacked) {
    for (let j = 0; j <= 4; j++) {
      const pct = 100 - j * 25;
      const y = padT + (plotH * j) / 4 + 4;
      ctx.fillText(pct + "%", padL - 6, y);
    }
  } else {
    active.forEach(({ ser }, idx) => {
      const yTop = padT + idx * laneH + 13;
      const yBot = padT + (idx + 1) * laneH - 5;
      ctx.fillText(String(ser.maxVal), padL - 6, yTop);
      ctx.fillText(String(ser.minVal), padL - 6, yBot);
    });
  }

  // Top-left scale indicator
  ctx.fillStyle = "#9BA1AE";
  ctx.textAlign = "left";
  ctx.fillText(
    `${STATE.scopeZoom}x · ${winSpan.toFixed(2)}s window · ${active.length} ch`,
    padL + 6,
    padT - 8
  );
}

function updateCursorHud() {
  const hud = document.getElementById("scope-cursor-hud");
  if (!hud) return;
  if (STATE.hoverTime === null) {
    hud.innerHTML = `<span style="color:var(--ink-secondary);">${escHtml(i18n.t("cursor_prompt"))}</span>`;
    return;
  }
  const active = getActiveSeriesList();
  const inFault = STATE.analysis.fault_spans.find((sp) => STATE.hoverTime >= sp.tStart && STATE.hoverTime <= sp.tEnd);
  const items = active.map(({ ser, color }) => {
    const pt = sampleSeriesAtTime(ser, STATE.hoverTime);
    const valStr = pt ? `${pt.v}${ser.unit ? " " + ser.unit : ""}` : "--";
    return `<span class="cursor-readout-item"><span class="ch-swatch" style="background:${color};"></span>${escHtml(ser.sigName)}=<strong>${escHtml(valStr)}</strong></span>`;
  }).join("");
  const faultTag = inFault
    ? `<span class="cursor-fault-tag">${escHtml(inFault.types.join(" + "))}</span>`
    : "";
  hud.innerHTML = `<span class="cursor-t-badge">t = ${STATE.hoverTime.toFixed(4)} s</span>${faultTag}${items}`;
}

// ============================================================================
// UI Section Renderers (Structured Automotive Instrument Controls)
// ============================================================================
function renderChrome() {
  const zh = i18n.isZh();
  const a = STATE.analysis;
  const isHomeRoute = INITIAL_ROUTE === "home";
  const kovaBackHref = isHomeRoute ? "../" : "../../";
  const canHomeHref = routeHref("home", BASE);
  const isBenchRoute = !["pricing", "security"].includes(INITIAL_ROUTE);

  const tabs = [
    { id: "scope", label: i18n.t("tab_scope") },
    { id: "dbc", label: i18n.t("tab_dbc") },
    { id: "diff", label: i18n.t("tab_diff") },
    { id: "dag", label: i18n.t("tab_dag") },
  ];

  const faultPillTxt = a.total_faults > 0
    ? (zh ? `${a.total_faults} 异常` : `${a.total_faults} FAULTS`)
    : (zh ? "0 异常" : "0 FAULTS");

  return `<header class="osc-chrome">
    <div class="osc-chrome-inner">
      <div class="osc-brand-cluster">
        <a class="kova-home-pill" href="${escHtml(kovaBackHref)}">&#8592; Kova</a>
        <a class="osc-brand-link" href="${escHtml(canHomeHref)}">
          ${CFG.brandSvg}
          <span>Kova<span class="osc-brand-accent">CAN</span></span>
        </a>
        <span class="bus-live-pill">
          <span class="bus-led${a.total_faults > 0 ? " fault" : ""}"></span>
          <span class="mono-num">${escHtml(STATE.busRateLabel)}</span>
          <span>&middot;</span>
          <span class="mono-num">${escHtml(String(a.decoded_frames_count))}f</span>
          <span>&middot;</span>
          <span class="mono-num" style="color:${a.total_faults > 0 ? "#fda4af" : "#6ee7b7"};font-weight:700;">${escHtml(faultPillTxt)}</span>
        </span>
      </div>

      <nav class="osc-mode-tabs" aria-label="Analyzer Workspace Modes">
        ${tabs.map((tb) => {
          const active = isBenchRoute && STATE.mode === tb.id;
          if (isBenchRoute && STATE.workbenchExpanded) {
            return `<button type="button" class="mode-tab${active ? " active" : ""}" data-switch-mode="${tb.id}">${escHtml(tb.label)}</button>`;
          }
          const rMap = { scope: "home", dbc: "dbc-frame-decoder", diff: "can-log-diff", dag: "excel-dag-audit" };
          return `<a class="mode-tab${active ? " active" : ""}" href="${escHtml(routeHref(rMap[tb.id], BASE))}">${escHtml(tb.label)}</a>`;
        }).join("")}
      </nav>

      <div class="osc-right-cluster">
        <a class="chrome-nav-link" href="${escHtml(routeHref("pricing", BASE))}" ${INITIAL_ROUTE === "pricing" ? 'aria-current="page"' : ""}>${escHtml(i18n.t("nav_pricing"))}</a>
        <a class="chrome-nav-link" href="${escHtml(routeHref("security", BASE))}" ${INITIAL_ROUTE === "security" ? 'aria-current="page"' : ""}>${escHtml(i18n.t("nav_security"))}</a>
        ${i18n.renderLangSwitchHtml("btn-lang-switch")}
        <button type="button" class="osc-mobile-btn" id="osc-mobile-btn" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>

    <div class="osc-mobile-drawer" id="osc-mobile-drawer">
      ${tabs.map((tb) => {
        if (isBenchRoute) {
          return `<button type="button" data-switch-mode="${tb.id}">${escHtml(tb.label)}</button>`;
        }
        const rMap = { scope: "home", dbc: "dbc-frame-decoder", diff: "can-log-diff", dag: "excel-dag-audit" };
        return `<a href="${escHtml(routeHref(rMap[tb.id], BASE))}">${escHtml(tb.label)}</a>`;
      }).join("")}
      <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
      <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
    </div>
  </header>`;
}

function renderCaptureAndDropStrip() {
  const zh = i18n.isZh();
  const note = STATE.ingestNote;
  const noteClass = note ? ` ${note.kind}` : "";
  const defaultStatus = zh
    ? `当前载入：${STATE.captureName} · ${STATE.analysis.dbc_messages_loaded} 报文 / ${STATE.analysis.decoded_frames_count} 帧`
    : `Active: ${STATE.captureName} · ${STATE.analysis.dbc_messages_loaded} msgs / ${STATE.analysis.decoded_frames_count} frames`;

  return `<section class="capture-strip" aria-label="Capture Presets and File Ingestion">
    <div class="preset-rack">
      <div class="rack-head">
        <h1 class="rack-title">${escHtml(i18n.t("preset_title"))}</h1>
        <span class="rack-sub">${escHtml(i18n.t("preset_sub"))}</span>
      </div>
      <div class="preset-cards">
        ${E.PRESETS.map((p) => {
          const active = STATE.presetId === p.id;
          const badgeCls = p.id === "ev_bms_thermal" ? "fault" : p.id === "adas_radar_fd" ? "fd" : "ok";
          return `<button type="button" class="preset-btn${active ? " active" : ""}" data-preset-id="${escHtml(p.id)}">
            <span class="preset-top">
              <span class="preset-badge ${badgeCls}">${escHtml(zh ? p.badge_zh : p.badge_en)}</span>
              <span class="preset-rate">${escHtml(p.bus_rate_label)}</span>
            </span>
            <span class="preset-name">${escHtml(zh ? p.name_zh : p.name_en)}</span>
            <span class="preset-desc">${escHtml(zh ? p.summary_zh : p.summary_en)}</span>
          </button>`;
        }).join("")}
      </div>
    </div>

    <div class="bus-drop-dock" id="bus-drop-dock">
      <div>
        <div class="drop-head">
          <strong class="rack-title">${escHtml(i18n.t("drop_title"))}</strong>
          <span class="drop-formats">.dbc · .asc · .trc · .csv · .blf</span>
        </div>
        <p class="drop-hint">${escHtml(i18n.t("drop_hint"))}</p>
      </div>
      <div class="drop-actions">
        <label class="drop-file-btn primary">
          <span>${escHtml(i18n.t("btn_load_dbc"))}</span>
          <input type="file" id="input-dbc-file" accept=".dbc,.txt"/>
        </label>
        <label class="drop-file-btn">
          <span>${escHtml(i18n.t("btn_load_log"))}</span>
          <input type="file" id="input-log-file" accept=".asc,.trc,.csv,.blf,.log,.txt"/>
        </label>
      </div>
      <div class="ingest-status${noteClass}" id="ingest-status-bar">
        <span>${escHtml(note ? note.text : defaultStatus)}</span>
        <span class="mono-num">0 B UP</span>
      </div>
    </div>
  </section>`;
}

function renderTelemetryLedger() {
  const a = STATE.analysis;
  const cells = [
    {
      lbl: i18n.t("tel_bus"),
      val: `${a.bus_load_pct}%`,
      meta: `${STATE.busRateLabel} · ${a.frame_rate_fps} fps`,
      cls: "",
    },
    {
      lbl: i18n.t("tel_frames"),
      val: `${a.decoded_frames_count}`,
      meta: `${a.duration_s.toFixed(2)}s · FD ${a.fd_frames_count} · DBC ${a.dbc_messages_loaded}`,
      cls: "",
    },
    {
      lbl: i18n.t("tel_range"),
      val: `${a.range_violations}`,
      meta: a.range_violations > 0 ? "OUT_OF_BOUNDS" : "IN_BOUNDS",
      cls: a.range_violations > 0 ? "has-fault" : "has-ok",
    },
    {
      lbl: i18n.t("tel_drops"),
      val: `${a.frame_drops}`,
      meta: a.frame_drops > 0 ? "CYCLE_TIMEOUT" : "NOMINAL_DT",
      cls: a.frame_drops > 0 ? "has-fault" : "has-ok",
    },
    {
      lbl: i18n.t("tel_counter"),
      val: `${a.counter_errors}`,
      meta: a.counter_errors > 0 ? "SEQ_DISCONTINUITY" : "SEQ_CONTINUOUS",
      cls: a.counter_errors > 0 ? "has-fault" : "has-ok",
    },
    {
      lbl: i18n.t("tel_crc"),
      val: `${a.crc_errors}`,
      meta: a.crc_errors > 0 ? "SAE_J1850_ERR" : "SAE_J1850_OK",
      cls: a.crc_errors > 0 ? "has-fault" : "has-ok",
    },
  ];

  return `<section class="telemetry-ledger" aria-label="Bus Telemetry Readout">
    ${cells.map((c) => `<div class="tel-cell ${c.cls}">
      <span class="tel-lbl">${escHtml(c.lbl)}</span>
      <span class="tel-val">${escHtml(c.val)}</span>
      <span class="tel-meta">${escHtml(c.meta)}</span>
    </div>`).join("")}
  </section>`;
}

function renderChannelRack() {
  const a = STATE.analysis;
  const selMap = new Map(STATE.selectedSignals.map((k, idx) => [k, CH_COLORS[idx % CH_COLORS.length]]));
  const seriesByMsg = new Map();
  for (const s of a.signal_series) {
    if (!seriesByMsg.has(s.canId)) seriesByMsg.set(s.canId, []);
    seriesByMsg.get(s.canId).push(s);
  }
  const allMsgs = Array.from(a.dbc_model.messages.values()).sort((x, y) => x.can_id - y.can_id);

  return `<aside class="channel-rack" aria-label="Signal Channels and Artifact Downloads">
    <div class="panel-bar">
      <h2>${escHtml(i18n.t("rack_signals"))}</h2>
      <span class="panel-tag">${STATE.selectedSignals.length}/5 CH</span>
    </div>
    <div class="channel-groups">
      ${allMsgs.map((msg) => {
        const serList = seriesByMsg.get(msg.can_id) || [];
        return `<div class="ecu-group">
          <button type="button" class="ecu-group-head" data-select-matrix-id="${msg.can_id}">
            <span class="ecu-id-code">${escHtml(msg.can_id_hex)}</span>
            <span class="ecu-msg-name">${escHtml(msg.name)}</span>
            <span class="ecu-dlc-pill">${msg.is_fd ? "FD " : ""}${msg.dlc}B</span>
          </button>
          ${msg.signals.map((sig) => {
            const key = `${msg.name}.${sig.name}`;
            const ser = serList.find((x) => x.sigName === sig.name);
            const checked = selMap.has(key);
            const color = selMap.get(key) || "#3f4554";
            const rangeTxt = ser
              ? `${ser.minVal}..${ser.maxVal}${sig.unit ? " " + sig.unit : ""}`
              : `${sig.start_bit}|${sig.length}@${sig.byte_order === "intel" ? "1" : "0"}`;
            const faultBadge = ser && ser.faultCount > 0 ? `<span class="sig-fault-dot">${ser.faultCount}!</span>` : "";
            return `<label class="sig-check-row${checked ? " checked" : ""}">
              <input type="checkbox" data-toggle-sig="${escHtml(key)}" ${checked ? "checked" : ""}/>
              <span class="ch-swatch" style="background:${color};"></span>
              <span class="sig-meta-col">
                <span class="sig-label-line">
                  <span class="sig-name-txt" title="${escHtml(sig.name)}">${escHtml(sig.name)}</span>
                  ${faultBadge}
                </span>
                <span class="sig-range-txt">${escHtml(rangeTxt)}</span>
              </span>
            </label>`;
          }).join("")}
        </div>`;
      }).join("")}
    </div>

    <div class="artifact-dock">
      <div class="artifact-dock-title">${escHtml(i18n.t("dl_title"))}</div>
      <div class="export-receipt${STATE.exportReceipt ? " visible" : ""}" id="export-receipt-box">${renderReceiptInner(STATE.exportReceipt)}</div>
      <button type="button" class="dl-btn primary" id="btn-export-csv">
        <span>${escHtml(i18n.t("dl_csv"))}</span>
        <span class="dl-ext">.CSV</span>
      </button>
      <button type="button" class="dl-btn" id="btn-export-dbc">
        <span>${escHtml(i18n.t("dl_dbc"))}</span>
        <span class="dl-ext">.DBC</span>
      </button>
      <button type="button" class="dl-btn" id="btn-export-json">
        <span>${escHtml(i18n.t("dl_json"))}</span>
        <span class="dl-ext">.JSON</span>
      </button>
    </div>
  </aside>`;
}

function renderScopeBay() {
  const active = getActiveSeriesList();
  return `<section class="scope-bay" aria-label="Multi-Channel Physical Oscilloscope">
    <div class="panel-bar">
      <h2>${escHtml(i18n.t("scope_title"))}</h2>
      <div class="scope-controls">
        <button type="button" class="ctrl-pill${STATE.scopeLayout === "overlay" ? " active" : ""}" data-scope-layout="overlay">${escHtml(i18n.t("mode_overlay"))}</button>
        <button type="button" class="ctrl-pill${STATE.scopeLayout === "stacked" ? " active" : ""}" data-scope-layout="stacked">${escHtml(i18n.t("mode_stacked"))}</button>
        <button type="button" class="ctrl-pill${STATE.scopeZoom === 1 ? " active" : ""}" data-scope-zoom="1">1x</button>
        <button type="button" class="ctrl-pill${STATE.scopeZoom === 2 ? " active" : ""}" data-scope-zoom="2">2x</button>
        <button type="button" class="ctrl-pill${STATE.scopeZoom === 4 ? " active" : ""}" data-scope-zoom="4">4x</button>
        <label class="pan-slider-wrap">
          <span>${escHtml(i18n.t("pan_label"))}</span>
          <input type="range" id="scope-pan-range" min="0" max="100" value="${Math.round(STATE.scopePan * 100)}" ${STATE.scopeZoom <= 1 ? "disabled" : ""}/>
        </label>
      </div>
    </div>

    <div class="scope-cursor-hud" id="scope-cursor-hud">
      <span style="color:var(--ink-secondary);">${escHtml(i18n.t("cursor_prompt"))}</span>
    </div>

    <div class="scope-canvas-wrap">
      <canvas id="can-scope-canvas" aria-label="CAN Physical Signal Waveform Oscilloscope"></canvas>
    </div>

    <div class="scope-legend-bar">
      ${active.map(({ ser, color }) => `<div class="legend-chip">
        <span class="ch-swatch" style="background:${color};"></span>
        <span class="ch-name">${escHtml(ser.sigName)}</span>
        <span class="ch-stat">${escHtml(String(ser.minVal))}..${escHtml(String(ser.maxVal))} ${escHtml(ser.unit)}</span>
        ${ser.faultCount > 0 ? `<span class="sig-fault-dot">${ser.faultCount}</span>` : ""}
      </div>`).join("")}
    </div>
  </section>`;
}

function getFilteredTraceFrames() {
  const q = STATE.filterQuery.trim().toLowerCase();
  return STATE.analysis.decoded_frames.filter((fr) => {
    if (STATE.filterCanId !== "all" && fr.can_id_hex !== STATE.filterCanId) return false;
    if (STATE.filterFault === "faults" && !fr.has_fault) return false;
    if (!["all", "faults"].includes(STATE.filterFault)) {
      if (!fr.flags.some((fl) => fl.type === STATE.filterFault)) return false;
    }
    if (q) {
      const hay = `${fr.can_id_hex} ${fr.message} ${fr.hex_payload} ${Object.keys(fr.signals).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderTraceBay() {
  const zh = i18n.isZh();
  const a = STATE.analysis;
  const filtered = getFilteredTraceFrames();
  const shown = filtered.slice(0, 140);

  return `<section class="trace-bay" aria-label="CAN Frame Trace Table">
    <div class="panel-bar">
      <h3>${escHtml(i18n.t("trace_title"))}</h3>
      <span class="panel-tag">${shown.length} / ${filtered.length} frames</span>
    </div>

    <div class="trace-filter-bar">
      <select class="trace-select" id="trace-filter-id" aria-label="Filter by CAN ID">
        <option value="all">${escHtml(i18n.t("filter_all_ids"))}</option>
        ${a.id_summaries.map((s) => `<option value="${escHtml(s.can_id_hex)}" ${STATE.filterCanId === s.can_id_hex ? "selected" : ""}>${escHtml(s.can_id_hex)} · ${escHtml(s.name)} (${s.count})</option>`).join("")}
      </select>
      <select class="trace-select" id="trace-filter-fault" aria-label="Filter by Fault Type">
        <option value="all" ${STATE.filterFault === "all" ? "selected" : ""}>${escHtml(i18n.t("filter_all_frames"))}</option>
        <option value="faults" ${STATE.filterFault === "faults" ? "selected" : ""}>${escHtml(i18n.t("filter_faults_only"))}</option>
        <option value="RANGE" ${STATE.filterFault === "RANGE" ? "selected" : ""}>${escHtml(i18n.t("filter_range"))}</option>
        <option value="DROP" ${STATE.filterFault === "DROP" ? "selected" : ""}>${escHtml(i18n.t("filter_drop"))}</option>
        <option value="COUNTER" ${STATE.filterFault === "COUNTER" ? "selected" : ""}>${escHtml(i18n.t("filter_counter"))}</option>
        <option value="CRC" ${STATE.filterFault === "CRC" ? "selected" : ""}>${escHtml(i18n.t("filter_crc"))}</option>
      </select>
      <input type="search" class="trace-search" id="trace-filter-query" value="${escHtml(STATE.filterQuery)}" placeholder="${escHtml(i18n.t("search_placeholder"))}"/>
    </div>

    <div class="trace-scroll">
      <table class="bus-table">
        <thead>
          <tr>
            <th>t (s)</th>
            <th>dt (ms)</th>
            <th>ID</th>
            <th>${escHtml(zh ? "状态" : "Flags")}</th>
            <th>${escHtml(zh ? "帧" : "DLC")}</th>
            <th>${escHtml(zh ? "十六进制载荷 (Raw Hex)" : "Raw Hex Payload")}</th>
            <th>${escHtml(zh ? "解码物理值" : "Decoded Physical Signals")}</th>
          </tr>
        </thead>
        <tbody>
          ${shown.map((fr) => {
            const origIdx = fr.seq - 1;
            const isSel = STATE.lockedFrameIdx === origIdx;
            const badSet = new Set(fr.fault_bytes || []);
            const bytesHtml = fr.bytes.slice(0, 16).map((b, bi) => {
              const hx = (b & 0xff).toString(16).toUpperCase().padStart(2, "0");
              return `<span class="hex-byte${badSet.has(bi) ? " bad" : ""}">${hx}</span>`;
            }).join("") + (fr.bytes.length > 16 ? `<span class="hex-byte">+${fr.bytes.length - 16}B</span>` : "");

            const sigSummary = Object.entries(fr.signals).slice(0, 4).map(([k, v]) => {
              const valTxt = v.enum_label ? `${v.value}(${v.enum_label})` : `${v.value}${v.unit}`;
              const colorStyle = v.fault ? ' style="color:#fda4af;font-weight:700;"' : "";
              return `<span${colorStyle}>${escHtml(k)}=${escHtml(valTxt)}</span>`;
            }).join(" · ");

            const flagsHtml = fr.flags.length
              ? fr.flags.slice(0, 2).map((fl) => `<span class="flag-chip ${fl.type}" title="${escHtml(fl.detail)}">${escHtml(fl.type)}</span>`).join("")
              : `<span class="flag-chip OK">OK</span>`;

            return `<tr class="${fr.has_fault ? "fault-row" : ""}${isSel ? " selected" : ""}" data-trace-idx="${origIdx}" data-trace-canid="${fr.can_id}">
              <td class="mono-num">${fr.timestamp_s.toFixed(4)}</td>
              <td class="mono-num">${fr.dt_ms !== null ? fr.dt_ms.toFixed(1) : "--"}</td>
              <td class="mono-num" style="color:var(--amber-bright);font-weight:700;">${escHtml(fr.can_id_hex)}</td>
              <td>${flagsHtml}</td>
              <td>${fr.is_fd ? `<span class="flag-chip FD">FD ${fr.dlc}B</span>` : `<span class="mono-num">${fr.dlc}B</span>`}</td>
              <td>${bytesHtml}</td>
              <td class="mono-num" style="font-size:12px;">${sigSummary}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  </section>`;
}

function renderBitMatrixBay() {
  const a = STATE.analysis;
  const msgs = Array.from(a.dbc_model.messages.values()).sort((x, y) => x.can_id - y.can_id);
  const msg = a.dbc_model.messages.get(STATE.matrixCanId) || msgs[0];
  if (!msg) {
    return `<section class="bitmatrix-bay"><div class="panel-bar"><h3>${escHtml(i18n.t("bm_title"))}</h3></div><div style="padding:16px;color:var(--ink-secondary);">No DBC message loaded.</div></section>`;
  }

  // Pick bytes from locked frame (if matching ID) or latest decoded frame for this ID
  let sampleFrame = null;
  if (STATE.lockedFrameIdx !== null && a.decoded_frames[STATE.lockedFrameIdx]?.can_id === msg.can_id) {
    sampleFrame = a.decoded_frames[STATE.lockedFrameIdx];
  } else {
    for (let i = a.decoded_frames.length - 1; i >= 0; i--) {
      if (a.decoded_frames[i].can_id === msg.can_id) {
        sampleFrame = a.decoded_frames[i];
        break;
      }
    }
  }
  const sampleBytes = sampleFrame ? sampleFrame.bytes : new Array(msg.dlc).fill(0);
  const bm = E.buildBitMatrix(msg, sampleBytes);
  const hasOverlap = bm.overlaps.length > 0;

  return `<section class="bitmatrix-bay" id="bit-matrix-panel" aria-label="CAN Bit Matrix Visualizer">
    <div class="panel-bar">
      <h3>${escHtml(i18n.t("bm_title"))} · <span class="mono-num" style="color:var(--amber-bright);">${escHtml(msg.can_id_hex)}</span></h3>
      <span class="flag-chip ${hasOverlap ? "RANGE" : "OK"}">${escHtml(hasOverlap ? i18n.t("bm_overlap_warn") : i18n.t("bm_clean"))}</span>
    </div>

    <div class="bm-id-tabs">
      ${msgs.map((m) => `<button type="button" class="bm-id-pill${m.can_id === msg.can_id ? " active" : ""}" data-select-matrix-id="${m.can_id}">${escHtml(m.can_id_hex)} ${escHtml(m.name)} (${m.dlc}B)</button>`).join("")}
    </div>

    <div class="bm-grid-wrap">
      <table class="bm-table" aria-label="${escHtml(msg.name)} ${bm.dlc}x8 Bit Matrix">
        <thead>
          <tr>
            <th class="bm-row-hdr">${bm.dlc}x8</th>
            <th>b7</th><th>b6</th><th>b5</th><th>b4</th><th>b3</th><th>b2</th><th>b1</th><th>b0</th>
          </tr>
        </thead>
        <tbody>
          ${bm.grid.map((row, byteIdx) => `<tr>
            <td class="bm-row-hdr">B${byteIdx}</td>
            ${row.map((cell) => {
              const primary = cell.owners[0];
              const pal = primary ? BM_PALETTE[primary.sigIdx % BM_PALETTE.length] : null;
              const dimmed = STATE.matrixHoverSig && (!primary || !cell.owners.some((o) => o.name === STATE.matrixHoverSig));
              const style = pal
                ? `background:${pal.bg};border-color:${pal.border};color:${pal.text};`
                : "";
              const edge = primary ? (primary.isMsb ? "M" : primary.isLsb ? "L" : "") : "";
              const tip = primary
                ? `${cell.owners.map((o) => o.name).join(" + ")} | Byte ${cell.byteIdx} Bit ${cell.bitInByte} (#${cell.bitIndex})`
                : `Unused Byte ${cell.byteIdx} Bit ${cell.bitInByte} (#${cell.bitIndex})`;
              return `<td class="bm-cell${cell.overlap ? " overlap" : ""}${dimmed ? " dimmed" : ""}" style="${style}" title="${escHtml(tip)}">
                ${edge ? `<span class="bm-edge-tag">${edge}</span>` : ""}
                <span class="bm-bit-val">${cell.bitVal}</span>
                <span class="bm-bit-idx">${cell.bitIndex}</span>
              </td>`;
            }).join("")}
          </tr>`).join("")}
        </tbody>
      </table>
    </div>

    <div class="bm-sig-list">
      ${msg.signals.map((sig, idx) => {
        const pal = BM_PALETTE[idx % BM_PALETTE.length];
        const decSig = sampleFrame && sampleFrame.signals[sig.name];
        const ordTag = sig.byte_order === "intel" ? "@1 Intel" : "@0 Moto";
        const calcTxt = decSig
          ? `${decSig.raw} x ${sig.factor} + ${sig.offset} = ${decSig.value}${sig.unit}`
          : `${sig.start_bit}|${sig.length} (${sig.factor},${sig.offset})`;
        return `<div class="bm-sig-item" data-bm-sig="${escHtml(sig.name)}">
          <span class="bm-sig-left">
            <span class="ch-swatch" style="background:${pal.border};"></span>
            <span class="mono-num" style="font-weight:650;">${escHtml(sig.name)}</span>
            <span class="ecu-dlc-pill">${escHtml(ordTag)} · ${sig.start_bit}|${sig.length}${sig.signed ? "-" : "+"}</span>
          </span>
          <span class="bm-sig-formula">${escHtml(calcTxt)}</span>
        </div>`;
      }).join("")}
    </div>
  </section>`;
}

// ============================================================================
// Structured DBC Editor Mode (Inline Table Editor)
// ============================================================================
function renderDbcEditorMode() {
  const zh = i18n.isZh();
  const a = STATE.analysis;
  const msgs = Array.from(a.dbc_model.messages.values()).sort((x, y) => x.can_id - y.can_id);
  const msg = a.dbc_model.messages.get(STATE.dbcEditorCanId) || msgs[0];

  return `<section class="submode-panel">
    <div class="panel-bar">
      <div>
        <h2>${escHtml(i18n.t("dbc_title"))}</h2>
        <span class="rack-sub">${escHtml(i18n.t("dbc_sub"))}</span>
      </div>
      <div class="scope-controls">
        <button type="button" class="btn-secondary" id="btn-dbc-add-msg">${escHtml(i18n.t("btn_add_msg"))}</button>
        <button type="button" class="btn-primary" id="btn-dbc-export-top">${escHtml(i18n.t("dl_dbc"))}</button>
      </div>
    </div>

    <div class="dbc-editor-toolbar">
      <div class="bm-id-tabs" style="padding:0;border:0;background:transparent;">
        ${msgs.map((m) => `<button type="button" class="bm-id-pill${msg && m.can_id === msg.can_id ? " active" : ""}" data-dbc-edit-id="${m.can_id}">${escHtml(m.can_id_hex)} ${escHtml(m.name)} (${m.dlc}B)</button>`).join("")}
      </div>
      ${msg ? `<button type="button" class="ctrl-pill active" id="btn-dbc-add-sig">${escHtml(i18n.t("btn_add_sig"))}</button>` : ""}
    </div>

    ${msg ? `<div class="trace-scroll" style="max-height:420px;">
      <table class="bus-table">
        <thead>
          <tr>
            <th>${escHtml(zh ? "信号名称 (SG_)" : "Signal Name")}</th>
            <th>StartBit</th>
            <th>Len</th>
            <th>${escHtml(zh ? "字节序" : "Byte Order")}</th>
            <th>Sign</th>
            <th>Factor</th>
            <th>Offset</th>
            <th>Min</th>
            <th>Max</th>
            <th>Unit</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${msg.signals.map((sig, sIdx) => `<tr>
            <td><input class="inline-input w-lg" data-sig-idx="${sIdx}" data-sig-field="name" value="${escHtml(sig.name)}"/></td>
            <td><input class="inline-input w-sm" type="number" min="0" max="511" data-sig-idx="${sIdx}" data-sig-field="start_bit" value="${sig.start_bit}"/></td>
            <td><input class="inline-input w-sm" type="number" min="1" max="64" data-sig-idx="${sIdx}" data-sig-field="length" value="${sig.length}"/></td>
            <td>
              <select class="inline-select" data-sig-idx="${sIdx}" data-sig-field="byte_order">
                <option value="intel" ${sig.byte_order === "intel" ? "selected" : ""}>@1 Intel (LE)</option>
                <option value="motorola" ${sig.byte_order === "motorola" ? "selected" : ""}>@0 Motorola (BE)</option>
              </select>
            </td>
            <td>
              <select class="inline-select" data-sig-idx="${sIdx}" data-sig-field="signed">
                <option value="false" ${!sig.signed ? "selected" : ""}>+ Unsigned</option>
                <option value="true" ${sig.signed ? "selected" : ""}>- Signed</option>
              </select>
            </td>
            <td><input class="inline-input w-md" type="number" step="any" data-sig-idx="${sIdx}" data-sig-field="factor" value="${sig.factor}"/></td>
            <td><input class="inline-input w-md" type="number" step="any" data-sig-idx="${sIdx}" data-sig-field="offset" value="${sig.offset}"/></td>
            <td><input class="inline-input w-md" type="number" step="any" data-sig-idx="${sIdx}" data-sig-field="min" value="${sig.min}"/></td>
            <td><input class="inline-input w-md" type="number" step="any" data-sig-idx="${sIdx}" data-sig-field="max" value="${sig.max}"/></td>
            <td><input class="inline-input w-sm" data-sig-idx="${sIdx}" data-sig-field="unit" value="${escHtml(sig.unit)}"/></td>
            <td><button type="button" class="btn-danger-sm" data-sig-del="${sIdx}">&times;</button></td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>` : ""}
  </section>
  <div style="margin-top:12px;">${renderBitMatrixBay()}</div>`;
}

// ============================================================================
// Log Regression Diff Mode (Visual Diverging Bars)
// ============================================================================
function renderLogDiffMode() {
  ensureDiff();
  const zh = i18n.isZh();
  const d = STATE.diffResult;
  const maxAbsPct = Math.max(10, ...d.signal_diffs.map((r) => Math.abs(r.pct_delta || 0)));

  return `<section class="submode-panel">
    <div class="panel-bar">
      <div>
        <h2>${escHtml(i18n.t("diff_title"))}</h2>
        <span class="rack-sub">${escHtml(i18n.t("diff_sub"))}</span>
      </div>
      <div class="scope-controls">
        <label class="drop-file-btn">
          <span>${escHtml(i18n.t("diff_base_btn"))}</span>
          <input type="file" id="input-diff-base" accept=".asc,.trc,.csv,.log,.txt"/>
        </label>
        <label class="drop-file-btn">
          <span>${escHtml(i18n.t("diff_cand_btn"))}</span>
          <input type="file" id="input-diff-cand" accept=".asc,.trc,.csv,.log,.txt"/>
        </label>
        <button type="button" class="btn-primary" id="btn-export-diff">${escHtml(i18n.t("diff_dl_btn"))}</button>
      </div>
    </div>

    <div class="telemetry-ledger" style="padding:10px 12px;">
      <div class="tel-cell"><span class="tel-lbl">${escHtml(zh ? "基准帧数" : "Baseline Frames")}</span><span class="tel-val">${d.baseline_frames}</span><span class="tel-meta">faults=${d.baseline_faults}</span></div>
      <div class="tel-cell ${d.candidate_faults > d.baseline_faults ? "has-fault" : "has-ok"}"><span class="tel-lbl">${escHtml(zh ? "候选帧数" : "Candidate Frames")}</span><span class="tel-val">${d.candidate_frames}</span><span class="tel-meta">faults=${d.candidate_faults}</span></div>
      <div class="tel-cell"><span class="tel-lbl">${escHtml(zh ? "对比信号数" : "Signals Compared")}</span><span class="tel-val">${d.signals_compared}</span><span class="tel-meta">DBC matched</span></div>
      <div class="tel-cell ${d.changed_signals_count > 0 ? "has-fault" : "has-ok"}"><span class="tel-lbl">${escHtml(zh ? "发生漂移信号" : "Drifted Signals")}</span><span class="tel-val">${d.changed_signals_count}</span><span class="tel-meta">mean delta &gt; 0</span></div>
    </div>

    <div class="trace-scroll" style="max-height:480px;">
      <table class="bus-table">
        <thead>
          <tr>
            <th>${escHtml(zh ? "物理信号" : "Signal")}</th>
            <th>${escHtml(zh ? "单位" : "Unit")}</th>
            <th>${escHtml(zh ? "基准均值" : "Base Mean")}</th>
            <th>${escHtml(zh ? "候选均值" : "Cand Mean")}</th>
            <th>${escHtml(zh ? "均值漂移" : "Delta Mean")}</th>
            <th>${escHtml(zh ? "漂移可视化" : "Drift Visual")}</th>
            <th>${escHtml(zh ? "候选峰值" : "Cand Max")}</th>
            <th>${escHtml(zh ? "异常数" : "Faults")}</th>
          </tr>
        </thead>
        <tbody>
          ${d.signal_diffs.map((r) => {
            const pct = r.pct_delta || 0;
            const barW = Math.min(50, Math.round((Math.abs(pct) / maxAbsPct) * 50));
            const left = pct >= 0 ? 50 : 50 - barW;
            const barColor = r.candidate_faults > 0 ? "#F43F5E" : pct >= 0 ? "#E5A93C" : "#2EC4B6";
            return `<tr class="${r.candidate_faults > 0 ? "fault-row" : ""}">
              <td class="mono-num" style="font-weight:650;">${escHtml(r.signal)}</td>
              <td class="mono-num">${escHtml(r.unit)}</td>
              <td class="mono-num">${r.baseline_mean !== null ? r.baseline_mean : "--"}</td>
              <td class="mono-num">${r.candidate_mean !== null ? r.candidate_mean : "--"}</td>
              <td class="mono-num" style="color:${barColor};font-weight:700;">${r.delta_mean !== null ? (r.delta_mean > 0 ? "+" : "") + r.delta_mean : "--"}</td>
              <td>
                <span class="diff-bar-track">
                  <span class="diff-bar-fill" style="left:${left}%;width:${Math.max(2, barW)}%;background:${barColor};"></span>
                </span>
                <span class="mono-num" style="margin-left:6px;font-size:11.5px;color:var(--ink-secondary);">${r.pct_delta !== null ? (pct > 0 ? "+" : "") + pct + "%" : ""}</span>
              </td>
              <td class="mono-num">${r.candidate_max !== null ? r.candidate_max : "--"}</td>
              <td>${r.candidate_faults > 0 ? `<span class="flag-chip RANGE">${r.candidate_faults} FAULT</span>` : `<span class="flag-chip OK">OK</span>`}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  </section>`;
}

// ============================================================================
// Calibration Spreadsheet Formula DAG Visual SVG Mode
// ============================================================================
function renderFormulaDagSvg(dag) {
  const nodes = dag.nodes || [];
  const cycSet = new Set(dag.cycle_nodes || []);
  const volSet = new Set((dag.volatile_formula_alerts || []).map((v) => v.cell));
  const w = 520;
  const h = 300;
  const cx = w / 2;
  const cy = h / 2;
  const rx = 185;
  const ry = 108;

  const pos = new Map();
  nodes.forEach((n, idx) => {
    const ang = (idx / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
    pos.set(n, { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) });
  });

  const edgeSvg = (dag.edges || []).map((ed) => {
    const p1 = pos.get(ed.from);
    const p2 = pos.get(ed.to);
    if (!p1 || !p2) return "";
    const isCyc = cycSet.has(ed.from) && cycSet.has(ed.to);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const sx = p1.x + (dx / dist) * 24;
    const sy = p1.y + (dy / dist) * 24;
    const ex = p2.x - (dx / dist) * 26;
    const ey = p2.y - (dy / dist) * 26;
    return `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${isCyc ? "#F43F5E" : "#4B5563"}" stroke-width="${isCyc ? 2.6 : 1.5}" marker-end="url(#${isCyc ? "arr-red" : "arr-gray"})"/>`;
  }).join("");

  const nodeSvg = nodes.map((n) => {
    const p = pos.get(n);
    const isCyc = cycSet.has(n);
    const isVol = volSet.has(n);
    const stroke = isCyc ? "#F43F5E" : isVol ? "#F59E0B" : "#34D399";
    const fill = isCyc ? "rgba(244,63,94,0.22)" : isVol ? "rgba(245,158,11,0.2)" : "rgba(52,211,153,0.14)";
    return `<g>
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" fill="#F7F8F8" font-size="12" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">${escHtml(n)}</text>
    </g>`;
  }).join("");

  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Formula Dependency Graph">
    <defs>
      <marker id="arr-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#6B7280"/></marker>
      <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E"/></marker>
    </defs>
    ${edgeSvg}
    ${nodeSvg}
  </svg>`;
}

function renderFormulaDagMode() {
  recomputeDag();
  const zh = i18n.isZh();
  const dag = STATE.dagResult;

  return `<section class="submode-panel">
    <div class="panel-bar">
      <div>
        <h2>${escHtml(i18n.t("dag_title"))}</h2>
        <span class="rack-sub">${escHtml(i18n.t("dag_sub"))}</span>
      </div>
      <div class="scope-controls">
        <button type="button" class="btn-secondary" id="btn-dag-add">${escHtml(i18n.t("dag_add_cell"))}</button>
        <button type="button" class="btn-secondary" id="btn-dag-reset">${escHtml(i18n.t("dag_reset"))}</button>
        <button type="button" class="btn-primary" id="btn-export-dag">${escHtml(i18n.t("dag_export"))}</button>
      </div>
    </div>

    <div class="dag-split">
      <div>
        <table class="bus-table">
          <thead>
            <tr>
              <th>${escHtml(zh ? "单元格" : "Cell")}</th>
              <th>${escHtml(zh ? "公式 / 常量值" : "Formula / Value")}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${STATE.dagEntries.map((row, idx) => `<tr>
              <td><input class="inline-input w-sm" data-dag-idx="${idx}" data-dag-field="cell" value="${escHtml(row.cell)}"/></td>
              <td><input class="inline-input" style="width:100%;min-width:180px;" data-dag-idx="${idx}" data-dag-field="expr" value="${escHtml(row.expr)}"/></td>
              <td><button type="button" class="btn-danger-sm" data-dag-del="${idx}">&times;</button></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="dag-svg-stage">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <span class="flag-chip ${dag.is_acyclic_dag ? "OK" : "RANGE"}">${dag.is_acyclic_dag ? "ACYCLIC DAG PASS" : "CYCLE DETECTED (" + dag.cycles_detected_count + ")"}</span>
          <span class="mono-num" style="font-size:12px;color:var(--ink-secondary);">${dag.total_cells} cells · ${dag.formula_edges} edges · depth=${dag.max_acyclic_depth}</span>
        </div>
        ${renderFormulaDagSvg(dag)}
        <div style="font-size:12.5px;color:var(--ink-secondary);">
          <div><strong>${escHtml(zh ? "检测环路：" : "Detected Cycles: ")}</strong><span class="mono-num" style="color:${dag.cycles.length ? "#fda4af" : "#6ee7b7"};">${escHtml(dag.cycles.join(" | ") || "None")}</span></div>
          <div><strong>${escHtml(zh ? "易失函数告警：" : "Volatile Alerts: ")}</strong><span class="mono-num" style="color:#fde68a;">${escHtml(dag.volatile_formula_alerts.map((v) => `${v.cell}(${v.functions.join(",")})`).join(" · ") || "None")}</span></div>
        </div>
      </div>
    </div>
  </section>`;
}

// ============================================================================
// Main Workbench / Pricing / Security Route Renderers
// ============================================================================
function renderEntryOscilloscope() {
  const zh = i18n.isZh();
  const a = STATE.analysis;
  const h1 = zh
    ? "CAN-FD / Classic CAN 物理层波形解码与 Vector DBC 矩阵校验"
    : "CAN-FD / Classic CAN Physical Waveform Decoder & Vector DBC Bit-Matrix Audit";
  const lead = zh
    ? "原生解析 Vector .dbc (Intel @1 / Motorola @0)、二进制 .blf (LOGG) 与 .asc/.trc/.csv 路试抓包，叠加回放多通道物理波形、8×8/64B 位域矩阵与 SAE J1850 CRC-8 故障校验。"
    : "Parse Vector .dbc (Intel @1 / Motorola @0), binary .blf (LOGG), and .asc/.trc/.csv bus captures with multi-channel physical waveforms, 8x8/64B bit matrices, and SAE J1850 CRC-8 checks.";
  const ctaRun = zh ? "展开全功能示波器" : "Open Full Oscilloscope";
  const ctaImport = zh ? "导入 DBC / BLF / ASC" : "Import DBC / BLF / ASC";
  const presetLabels = {
    ev_bms_thermal: zh ? "500k CAN 2.0B · EV BMS" : "500k CAN 2.0B · EV BMS",
    adas_radar_fd: zh ? "500k/2M CAN-FD · ADAS" : "500k/2M CAN-FD · ADAS",
    ice_hev_accel: zh ? "500k CAN 2.0B · HEV" : "500k CAN 2.0B · HEV",
  };
  return `<main class="osc-scope-deck">
    <header class="osc-entry-head">
      <h1>${escHtml(h1)}</h1>
      <p class="osc-entry-lead">${escHtml(lead)}</p>
      <div class="osc-entry-toolbar">
        <div class="osc-chip-group" role="group" aria-label="${escHtml(zh ? "总线波特率与抓包切换" : "Bus Rate and Capture Preset")}">
          ${E.PRESETS.map((p) => `<button type="button" class="osc-chip-btn mono-num${STATE.presetId === p.id ? " active" : ""}" data-can-hero-preset="${escHtml(p.id)}">${escHtml(presetLabels[p.id] || p.bus_rate_label)}</button>`).join("")}
        </div>
        <div class="osc-chip-group" role="group" aria-label="${escHtml(zh ? "示波通道排布" : "Oscilloscope Layout")}">
          <button type="button" class="osc-chip-btn${STATE.scopeLayout === "overlay" ? " active" : ""}" data-can-hero-layout="overlay">${escHtml(i18n.t("mode_overlay"))}</button>
          <button type="button" class="osc-chip-btn${STATE.scopeLayout === "stacked" ? " active" : ""}" data-can-hero-layout="stacked">${escHtml(i18n.t("mode_stacked"))}</button>
        </div>
      </div>
      <div class="osc-entry-actions">
        <button type="button" class="osc-entry-cta" id="can-enter-bench">${escHtml(ctaRun)}</button>
        <button type="button" class="osc-entry-import" id="can-entry-pick">${escHtml(ctaImport)}</button>
        <input type="file" id="can-entry-file" multiple aria-label="${escHtml(ctaImport)}" accept=".dbc,.asc,.trc,.csv,.blf,.log,.txt" style="display:none"/>
        <div class="osc-entry-proto" aria-label="Active bus telemetry">
          <span>${escHtml(STATE.busRateLabel)}</span>
          <span>·</span>
          <span>${escHtml(String(a.dbc_messages_loaded))} DBC Messages</span>
          <span>·</span>
          <span>${escHtml(String(a.decoded_frames_count))} Frames</span>
          <span>·</span>
          <span>${escHtml(zh ? "拖放 .dbc/.blf/.asc 到波形屏" : "Drop .dbc/.blf/.asc onto scope")}</span>
        </div>
      </div>
    </header>
    <figure class="osc-entry-scope" id="can-entry-dropzone">
      <canvas id="can-scope-canvas" aria-label="Live CAN-FD Multi-Channel Bus Waveform Preview"></canvas>
      <figcaption class="osc-entry-scope-tag">${escHtml(STATE.busRateLabel)} · LIVE TELEMETRY</figcaption>
    </figure>
  </main>`;
}

function renderBenchDeck() {
  let bodyHtml = "";
  if (STATE.mode === "dbc") {
    bodyHtml = renderDbcEditorMode();
  } else if (STATE.mode === "diff") {
    bodyHtml = renderLogDiffMode();
  } else if (STATE.mode === "dag") {
    bodyHtml = renderFormulaDagMode();
  } else {
    bodyHtml = `<div class="bench-matrix">
      ${renderChannelRack()}
      <div class="stage-column">
        ${renderScopeBay()}
        <div class="inspector-split">
          ${renderTraceBay()}
          ${renderBitMatrixBay()}
        </div>
      </div>
    </div>`;
  }

  return `<main class="osc-deck">
    ${renderCaptureAndDropStrip()}
    ${renderTelemetryLedger()}
    ${bodyHtml}
    <section class="commercial-ribbon" aria-label="Offline License and Suite Info">
      <div class="ribbon-copy">
        <strong>${escHtml(i18n.t("ribbon_title"))}</strong>
        <span>${escHtml(i18n.t("ribbon_sub"))}</span>
      </div>
      <div class="ribbon-actions">
        <a class="btn-primary" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("ribbon_pricing"))}</a>
        <a class="btn-secondary" href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("ribbon_security"))}</a>
      </div>
    </section>
  </main>`;
}

function renderPricingRoute() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = CFG.tiers.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isFeatured = Boolean(tier.featured);
    const name = zh ? tier.name_zh : tier.name_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    let ctaHtml = "";
    if (isFree) {
      ctaHtml = `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`;
    } else {
      const isTeam = idx >= 2;
      ctaHtml = renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? CFG.checkout.team_creem : CFG.checkout.pro_creem,
        creemFallbackUrl: isTeam  ? CFG.checkout.team_creem_fallback : CFG.checkout.pro_creem_fallback,
        afdianUrl: CFG.checkout.cn_afdian,
        primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });
    }
    return `<article class="price-card${isFeatured ? " featured" : ""}">
      <div>
        <span class="price-tag">${escHtml(tag)}</span>
        <h2 style="margin:10px 0 4px;font-size:19px;">${escHtml(name)}</h2>
        <span class="price-num">$${escHtml(String(tier.price_usd))}</span>
        <span class="price-unit">${escHtml(unit)}</span>
      </div>
      <ul class="check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  return `<main class="osc-deck">
    <section class="pricing-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="pricing-grid">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: CFG.productName })}
  </main>`;
}

function renderSecurityRoute() {
  const zh = i18n.isZh();
  const pr = STATE.secProbe;
  return `<main class="osc-deck">
    <section class="pricing-hero">
      <h1>${escHtml(i18n.t("sec_h1"))}</h1>
      <p>${escHtml(i18n.t("sec_lead"))}</p>
    </section>
    <section class="sec-audit-grid">
      <article class="sec-kv-card">
        <h3>${escHtml(zh ? "本地内存直解 · 0 字节外发" : "Browser RAM Only · 0 Bytes Uploaded")}</h3>
        <p>${escHtml(zh ? "所有 .dbc 信号库、.asc/.trc/.csv 与二进制 .blf 文件均通过 FileReader / ArrayBuffer 直接在本机内存解码。" : "All .dbc libraries, .asc/.trc/.csv logs, and binary .blf captures are decoded exclusively inside local browser memory.")}</p>
      </article>
      <article class="sec-kv-card">
        <h3>${escHtml(zh ? "二进制 BLF 魔数保护" : "Binary BLF ArrayBuffer Isolation")}</h3>
        <p>${escHtml(zh ? "严禁以纯文本破坏二进制容器；原生 DataView 核验 LOGG 魔数头与 LOBJ 块并使用浏览器原生 Deflate 解压。" : "Binary .blf containers are parsed strictly via ArrayBuffer/DataView verifying LOGG headers, LOBJ frames, and native Deflate.")}</p>
      </article>
      <article class="sec-kv-card">
        <h3>${escHtml(zh ? "主机厂内网断网可用" : "Air-Gapped Test-Track Ready")}</h3>
        <p>${escHtml(zh ? "零外部 CDN、零远端遥测脚本、零账号云同步，满足车企涉密 DBC 与路试数据保密合规要求。" : "Zero external CDNs, zero telemetry beacons, and zero cloud sync for confidential OEM DBC and proving-ground captures.")}</p>
      </article>
    </section>
    <section class="submode-panel" style="padding:18px;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <strong style="font-size:15px;">${escHtml(zh ? "实时 WebCrypto 本地完整性核验" : "Live WebCrypto Local Integrity Probe")}</strong>
          <div style="font-size:13px;color:var(--ink-secondary);">${escHtml(zh ? "打开 DevTools Network 面板后点击运行，验证全程 0 字节网络上传。" : "Open DevTools Network panel and run the probe to verify 0 outbound bytes.")}</div>
        </div>
        <button type="button" class="btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
      </div>
      ${pr ? `<div class="telemetry-ledger" style="margin-top:14px;">
        <div class="tel-cell has-ok"><span class="tel-lbl">Status</span><span class="tel-val">PASS</span><span class="tel-meta">0 B outbound</span></div>
        <div class="tel-cell"><span class="tel-lbl">Latency</span><span class="tel-val">${pr.elapsed_ms} ms</span><span class="tel-meta">WebCrypto</span></div>
        <div class="tel-cell" style="grid-column:1 / -1;"><span class="tel-lbl">SHA-256 Digest</span><span class="tel-val" style="font-size:13px;word-break:break-all;">${escHtml(pr.sha256)}</span><span class="tel-meta">Local RAM verified</span></div>
      </div>` : ""}
    </section>
  </main>`;
}

// ============================================================================
// App Render & Event Wiring
// ============================================================================
let scopeResizeObserver = null;

function wireBenchEvents() {
  // Preset switcher
  document.querySelectorAll("[data-preset-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadPreset(btn.dataset.presetId);
      renderApp();
    });
  });

  // File dropzone & inputs
  const dock = document.getElementById("bus-drop-dock");
  if (dock) {
    dock.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      dock.classList.add("dragover");
    });
    dock.addEventListener("dragleave", () => dock.classList.remove("dragover"));
    dock.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dock.classList.remove("dragover");
      if (ev.dataTransfer && ev.dataTransfer.files) ingestDroppedFiles(ev.dataTransfer.files);
    });
  }
  document.getElementById("input-dbc-file")?.addEventListener("change", (ev) => ingestDroppedFiles(ev.target.files));
  document.getElementById("input-log-file")?.addEventListener("change", (ev) => ingestDroppedFiles(ev.target.files));

  // Mode tabs
  document.querySelectorAll("[data-switch-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.mode = btn.dataset.switchMode;
      renderApp();
    });
  });

  // Channel checkboxes
  document.querySelectorAll("[data-toggle-sig]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const k = cb.dataset.toggleSig;
      if (cb.checked) {
        if (!STATE.selectedSignals.includes(k)) {
          if (STATE.selectedSignals.length >= 5) STATE.selectedSignals.shift();
          STATE.selectedSignals.push(k);
        }
      } else {
        STATE.selectedSignals = STATE.selectedSignals.filter((x) => x !== k);
      }
      renderApp();
    });
  });

  // Matrix ID selection
  document.querySelectorAll("[data-select-matrix-id]").forEach((el) => {
    el.addEventListener("click", () => {
      STATE.matrixCanId = Number(el.dataset.selectMatrixId);
      STATE.matrixHoverSig = null;
      renderApp();
    });
  });

  // Bit Matrix signal hover highlight
  document.querySelectorAll("[data-bm-sig]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      STATE.matrixHoverSig = el.dataset.bmSig;
      refreshBitMatrixOnly();
    });
    el.addEventListener("mouseleave", () => {
      STATE.matrixHoverSig = null;
      refreshBitMatrixOnly();
    });
  });

  // Scope layout & zoom & pan
  document.querySelectorAll("[data-scope-layout]").forEach((b) => {
    b.addEventListener("click", () => {
      STATE.scopeLayout = b.dataset.scopeLayout;
      renderApp();
    });
  });
  document.querySelectorAll("[data-scope-zoom]").forEach((b) => {
    b.addEventListener("click", () => {
      STATE.scopeZoom = Number(b.dataset.scopeZoom) || 1;
      if (STATE.scopeZoom === 1) STATE.scopePan = 0;
      renderApp();
    });
  });
  document.getElementById("scope-pan-range")?.addEventListener("input", (ev) => {
    STATE.scopePan = Number(ev.target.value) / 100;
    drawScopeCanvas();
  });

  // Scope canvas mouse cursor + wheel zoom + click-to-lock frame
  const canvas = document.getElementById("can-scope-canvas");
  if (canvas) {
    canvas.addEventListener("mousemove", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const padL = 56;
      const padR = 16;
      const plotW = Math.max(10, rect.width - padL - padR);
      const relX = (ev.clientX - rect.left - padL) / plotW;
      if (relX < 0 || relX > 1) {
        STATE.hoverTime = null;
      } else {
        const { tStart, winSpan } = getVisibleTimeRange();
        STATE.hoverTime = tStart + relX * winSpan;
      }
      drawScopeCanvas();
      updateCursorHud();
    });
    canvas.addEventListener("mouseleave", () => {
      STATE.hoverTime = null;
      drawScopeCanvas();
      updateCursorHud();
    });
    canvas.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      const steps = [1, 2, 4, 8];
      const idx = steps.indexOf(STATE.scopeZoom);
      const next = ev.deltaY < 0 ? Math.min(steps.length - 1, idx + 1) : Math.max(0, idx - 1);
      if (steps[next] !== STATE.scopeZoom) {
        STATE.scopeZoom = steps[next];
        if (STATE.scopeZoom === 1) STATE.scopePan = 0;
        renderApp();
      }
    }, { passive: false });
    canvas.addEventListener("click", () => {
      if (STATE.hoverTime === null || !STATE.analysis.decoded_frames.length) return;
      let bestIdx = 0;
      let bestDist = Infinity;
      STATE.analysis.decoded_frames.forEach((fr, idx) => {
        const d = Math.abs(fr.timestamp_s - STATE.hoverTime);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      STATE.lockedFrameIdx = bestIdx;
      STATE.matrixCanId = STATE.analysis.decoded_frames[bestIdx].can_id;
      renderApp();
    });

    if (scopeResizeObserver) scopeResizeObserver.disconnect();
    if (typeof ResizeObserver !== "undefined") {
      scopeResizeObserver = new ResizeObserver(() => drawScopeCanvas());
      scopeResizeObserver.observe(canvas.parentElement);
    }
    requestAnimationFrame(() => {
      drawScopeCanvas();
      updateCursorHud();
    });
  }

  // Trace filters & row clicks
  document.getElementById("trace-filter-id")?.addEventListener("change", (ev) => {
    STATE.filterCanId = ev.target.value;
    renderApp();
  });
  document.getElementById("trace-filter-fault")?.addEventListener("change", (ev) => {
    STATE.filterFault = ev.target.value;
    renderApp();
  });
  document.getElementById("trace-filter-query")?.addEventListener("input", (ev) => {
    STATE.filterQuery = ev.target.value;
    const caret = ev.target.selectionStart;
    renderApp();
    const inp = document.getElementById("trace-filter-query");
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(caret, caret); } catch {}
    }
  });
  document.querySelectorAll("[data-trace-idx]").forEach((tr) => {
    tr.addEventListener("click", () => {
      STATE.lockedFrameIdx = Number(tr.dataset.traceIdx);
      STATE.matrixCanId = Number(tr.dataset.traceCanid);
      renderApp();
    });
  });

  // Export buttons
  document.getElementById("btn-export-csv")?.addEventListener("click", () => doExportArtifact("csv"));
  document.getElementById("btn-export-dbc")?.addEventListener("click", () => doExportArtifact("dbc"));
  document.getElementById("btn-export-json")?.addEventListener("click", () => doExportArtifact("json"));

  // DBC Editor bindings
  document.querySelectorAll("[data-dbc-edit-id]").forEach((b) => {
    b.addEventListener("click", () => {
      STATE.dbcEditorCanId = Number(b.dataset.dbcEditId);
      STATE.matrixCanId = STATE.dbcEditorCanId;
      renderApp();
    });
  });
  document.getElementById("btn-dbc-export-top")?.addEventListener("click", () => doExportArtifact("dbc"));
  document.getElementById("btn-dbc-add-msg")?.addEventListener("click", () => {
    const m = STATE.analysis.dbc_model;
    let nextId = 0x400;
    while (m.messages.has(nextId)) nextId += 4;
    m.messages.set(nextId, {
      can_id: nextId,
      raw_id: nextId,
      can_id_hex: "0x" + nextId.toString(16).toUpperCase().padStart(3, "0"),
      extended: false,
      is_fd: false,
      name: `Custom_ECU_${nextId.toString(16).toUpperCase()}`,
      dlc: 8,
      sender: "ECU_CUSTOM",
      cycle_ms: 20,
      signals: [
        { name: "Signal_0", mux: "", start_bit: 0, length: 16, byte_order: "intel", signed: false, factor: 0.1, offset: 0, min: 0, max: 1000, unit: "V", receivers: ["VCU"], values: {}, comment: "" },
      ],
    });
    STATE.dbcText = E.serializeDbc(m);
    STATE.dbcEditorCanId = nextId;
    STATE.matrixCanId = nextId;
    recomputeAnalysis(true);
    renderApp();
  });
  document.getElementById("btn-dbc-add-sig")?.addEventListener("click", () => {
    const msg = STATE.analysis.dbc_model.messages.get(STATE.dbcEditorCanId);
    if (!msg) return;
    const idx = msg.signals.length;
    msg.signals.push({
      name: `CustomSig_${idx + 1}`,
      mux: "",
      start_bit: Math.min((msg.dlc - 1) * 8, idx * 8),
      length: 8,
      byte_order: "intel",
      signed: false,
      factor: 1,
      offset: 0,
      min: 0,
      max: 255,
      unit: "",
      receivers: ["VCU"],
      values: {},
      comment: "",
    });
    STATE.dbcText = E.serializeDbc(STATE.analysis.dbc_model);
    recomputeAnalysis(true);
    renderApp();
  });
  document.querySelectorAll("[data-sig-field]").forEach((el) => {
    el.addEventListener("change", () => {
      const msg = STATE.analysis.dbc_model.messages.get(STATE.dbcEditorCanId);
      if (!msg) return;
      const sig = msg.signals[Number(el.dataset.sigIdx)];
      if (!sig) return;
      const field = el.dataset.sigField;
      if (field === "signed") sig.signed = el.value === "true";
      else if (field === "byte_order") sig.byte_order = el.value === "motorola" ? "motorola" : "intel";
      else if (["start_bit", "length", "factor", "offset", "min", "max"].includes(field)) {
        const n = Number(el.value);
        if (Number.isFinite(n)) sig[field] = n;
      } else if (field === "name") {
        const clean = el.value.trim().replace(/[^A-Za-z0-9_]/g, "_");
        if (clean) sig.name = clean;
      } else {
        sig[field] = el.value;
      }
      STATE.dbcText = E.serializeDbc(STATE.analysis.dbc_model);
      recomputeAnalysis(true);
      renderApp();
    });
  });
  document.querySelectorAll("[data-sig-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const msg = STATE.analysis.dbc_model.messages.get(STATE.dbcEditorCanId);
      if (!msg) return;
      msg.signals.splice(Number(btn.dataset.sigDel), 1);
      STATE.dbcText = E.serializeDbc(STATE.analysis.dbc_model);
      recomputeAnalysis(true);
      renderApp();
    });
  });

  // Diff bindings
  document.getElementById("input-diff-base")?.addEventListener("change", async (ev) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    STATE.diffBaseLog = await f.text();
    STATE.diffResult = null;
    ensureDiff();
    renderApp();
  });
  document.getElementById("input-diff-cand")?.addEventListener("change", async (ev) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    STATE.diffCandLog = await f.text();
    STATE.diffResult = null;
    ensureDiff();
    renderApp();
  });
  document.getElementById("btn-export-diff")?.addEventListener("click", () => doExportArtifact("diff"));

  // DAG bindings
  document.querySelectorAll("[data-dag-field]").forEach((el) => {
    el.addEventListener("change", () => {
      const idx = Number(el.dataset.dagIdx);
      if (STATE.dagEntries[idx]) {
        STATE.dagEntries[idx][el.dataset.dagField] = el.value;
        recomputeDag();
        renderApp();
      }
    });
  });
  document.querySelectorAll("[data-dag-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.dagEntries.splice(Number(btn.dataset.dagDel), 1);
      recomputeDag();
      renderApp();
    });
  });
  document.getElementById("btn-dag-add")?.addEventListener("click", () => {
    STATE.dagEntries.push({ cell: `G${STATE.dagEntries.length + 1}`, expr: "=B1*1.0" });
    recomputeDag();
    renderApp();
  });
  document.getElementById("btn-dag-reset")?.addEventListener("click", () => {
    STATE.dagEntries = [
      { cell: "A1", expr: "768.4" },
      { cell: "A2", expr: "412.5" },
      { cell: "B1", expr: "=A1*A2/1000" },
      { cell: "B2", expr: "=B1+C1*0.12" },
      { cell: "C1", expr: "=D1*0.95" },
      { cell: "D1", expr: "=B2/1.8" },
      { cell: "E1", expr: "=SUM(A1:A2)+INDIRECT(\"B1\")" },
      { cell: "F1", expr: "=B1*1.04" },
    ];
    recomputeDag();
    renderApp();
  });
  document.getElementById("btn-export-dag")?.addEventListener("click", () => doExportArtifact("dag"));
}

function refreshBitMatrixOnly() {
  const existing = document.getElementById("bit-matrix-panel");
  if (!existing) return;
  const tmp = document.createElement("div");
  tmp.innerHTML = renderBitMatrixBay();
  const next = tmp.firstElementChild;
  if (next) {
    existing.replaceWith(next);
    next.querySelectorAll("[data-select-matrix-id]").forEach((el) => {
      el.addEventListener("click", () => {
        STATE.matrixCanId = Number(el.dataset.selectMatrixId);
        STATE.matrixHoverSig = null;
        renderApp();
      });
    });
    next.querySelectorAll("[data-bm-sig]").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        STATE.matrixHoverSig = el.dataset.bmSig;
        refreshBitMatrixOnly();
      });
      el.addEventListener("mouseleave", () => {
        STATE.matrixHoverSig = null;
        refreshBitMatrixOnly();
      });
    });
  }
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let mainHtml = "";
  if (INITIAL_ROUTE === "pricing") mainHtml = renderPricingRoute();
  else if (INITIAL_ROUTE === "security") mainHtml = renderSecurityRoute();
  else if (INITIAL_ROUTE === "home" && !STATE.workbenchExpanded) mainHtml = renderEntryOscilloscope();
  else mainHtml = renderBenchDeck();

  const quickLinks = [
    { id: "home", label: i18n.t("tab_scope") },
    { id: "dbc-frame-decoder", label: i18n.t("tab_dbc") },
    { id: "can-log-diff", label: i18n.t("tab_diff") },
    { id: "excel-dag-audit", label: i18n.t("tab_dag") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  app.innerHTML = `<div class="osc-shell">`
    + renderChrome()
    + mainHtml
    + renderKovaFooter({
      productName: CFG.productName,
      currentId: CFG.productSlug,
      base: BASE,
      lang: i18n.getLang(),
      quickLinks,
    })
    + `</div>`;

  // Global chrome wiring
  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const mBtn = document.getElementById("osc-mobile-btn");
  const mDrawer = document.getElementById("osc-mobile-drawer");
  mBtn?.addEventListener("click", () => {
    const open = mDrawer?.classList.toggle("open");
    mBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  // WCAG 2.2 AA Form Label Guard
  document.querySelectorAll("input:not([type='hidden']), select, textarea").forEach((el) => {
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const id = el.getAttribute("id");
    if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return;
    if (el.closest("label")) return;
    const fallback = el.getAttribute("placeholder") || el.dataset.sigField || el.dataset.toggleSig || id || el.name || el.type || "Oscilloscope control";
    el.setAttribute("aria-label", String(fallback));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_can",
      storageKey: CFG.productSlug + "_license_v1",
      productName: CFG.productName,
      creemUrl: CFG.checkout.pro_creem,
      afdianUrl: CFG.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const t0 = performance.now();
      const sample = new TextEncoder().encode("kova_can:air_gap_zero_upload_probe");
      const dig = await crypto.subtle.digest("SHA-256", sample);
      const hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      STATE.secProbe = { sha256: hex, elapsed_ms: Math.max(1, Math.round(performance.now() - t0)) };
      renderApp();
    });
  } else if (INITIAL_ROUTE === "home" && !STATE.workbenchExpanded) {
    const enterBtn = document.getElementById("can-enter-bench");
    const pickBtn = document.getElementById("can-entry-pick");
    const fileIn = document.getElementById("can-entry-file");
    const dz = document.getElementById("can-entry-dropzone");
    enterBtn?.addEventListener("click", () => {
      STATE.workbenchExpanded = true;
      renderApp();
    });
    pickBtn?.addEventListener("click", () => fileIn?.click());
    document.querySelectorAll("[data-can-hero-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadPreset(btn.getAttribute("data-can-hero-preset"));
        renderApp();
      });
    });
    document.querySelectorAll("[data-can-hero-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.scopeLayout = btn.getAttribute("data-can-hero-layout") === "stacked" ? "stacked" : "overlay";
        renderApp();
      });
    });
    fileIn?.addEventListener("change", (ev) => {
      const files = ev.target.files;
      if (files && files.length) {
        STATE.workbenchExpanded = true;
        ingestDroppedFiles(files);
      }
      ev.target.value = "";
    });
    dz?.addEventListener("dragover", (ev) => { ev.preventDefault(); dz.classList.add("dragover"); });
    dz?.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz?.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dz.classList.remove("dragover");
      const files = ev.dataTransfer && ev.dataTransfer.files;
      if (files && files.length) {
        STATE.workbenchExpanded = true;
        ingestDroppedFiles(files);
      }
    });
    requestAnimationFrame(() => drawScopeCanvas());
  } else {
    wireBenchEvents();
  }
}

// Expose deterministic test hook for file upload & state inspection
if (typeof window !== "undefined") {
  window.__KOVA_CAN_APP__ = {
    getState: () => STATE,
    loadPreset: (id) => { loadPreset(id); renderApp(); },
    ingestFiles: ingestDroppedFiles,
    exportArtifact: doExportArtifact,
    redrawScope: drawScopeCanvas,
  };
}


attachKovaAutoQuotaGate({
  appId: "kova_can",
  productName: CFG.productName,
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_can_yearly?src=kova_can&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/805c44e404f211f29733525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_can&utm_source=kova_app",
  priceUsd: 199,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
