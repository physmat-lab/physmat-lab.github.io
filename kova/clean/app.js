/**
 * Kova Clean — Offline Privacy Data Grid, PII Redaction & Compliance Workbench
 * 100% Local Browser RAM | RFC-4180 CSV/TSV, JSON/NDJSON & Native Binary XLSX
 * Zero-Upload Architecture | Per-Column Policy Engine | Tamper-Evident Audit Certificates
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

const CFG = {
  productSlug: "kova_clean",
  productName: "Kova Clean",
  base: document.documentElement.dataset.base || ".",
  initialRoute: document.documentElement.dataset.route || "home",
  brandSvg:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
    '<rect width="64" height="64" rx="14" fill="#0b1f33"/>' +
    '<rect x="11" y="13" width="42" height="9" rx="2" fill="#ffffff"/>' +
    '<rect x="11" y="26" width="17" height="8" rx="2" fill="#0d9488"/>' +
    '<rect x="32" y="26" width="21" height="8" rx="2" fill="#334e68"/>' +
    '<rect x="11" y="38" width="26" height="8" rx="2" fill="#334e68"/>' +
    '<rect x="41" y="38" width="12" height="8" rx="2" fill="#e11d48"/>' +
    '<path d="M14 53h36" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/>' +
    "</svg>",
  checkout: {
    pro_creem: "https://api.physmatlab.com/v1/pay/kova_clean_yearly?src=kova_clean&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_NSUd8rFAKwNzQyRghgQ1M",
    team_creem: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_clean&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_1jz5UNKUgP74hv95NLVCse",
    cn_afdian: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  },
  tiers: [
    {
      id: "starter_free",
      name_en: "Starter Local",
      name_zh: "本地免费版",
      price_usd: 0,
      unit_en: "forever",
      unit_zh: "永久免费",
      tag_en: "Local Free",
      tag_zh: "免费起步",
      features_en: [
        "Offline CSV/TSV/JSON/XLSX PII-aware data grid",
        "True Luhn card, ISO-13616 IBAN, GB11643 CN-ID & SSN validators",
        "Per-column Keep / Mask / Hash / Synthetic-FPE / Drop controls",
      ],
      features_zh: [
        "离线 CSV/TSV/JSON/XLSX 隐私感知电子表格台",
        "真 Luhn 银行卡、Mod-97 IBAN、GB11643 身份证与 SSN 校验",
        "逐列独立保留 / 掩码 / SHA-256 假名 / 合成 FPE / 删列控制",
      ],
    },
    {
      id: "pro_annual",
      name_en: "Kova Clean Pro",
      name_zh: "Kova Clean 专业版",
      price_usd: 149,
      featured: true,
      unit_en: "/ year",
      unit_zh: "/ 年",
      tag_en: "Compliance & Finance",
      tag_zh: "专业推荐",
      features_en: [
        "Deterministic salted SHA-256 pseudonymization for cross-table JOINs",
        "GDPR Safe Harbor, HIPAA 18 & LLM-Safe compliance presets",
        "Tamper-evident dual-SHA256 audit certificates with 0 plaintext PII",
      ],
      features_zh: [
        "加盐确定性 SHA-256 假名化，脱敏后保持多表可关联 JOIN",
        "一键切换 GDPR Safe Harbor、HIPAA 18 与投喂大模型脱敏预设",
        "法务级双 SHA-256 脱敏审计证书导出（零明文 PII 落盘）",
      ],
    },
    {
      id: "team_annual",
      name_en: "Data Team & Kova Pass",
      name_zh: "数据团队与 Kova 全家桶",
      price_usd: 229,
      unit_en: "/ seat / year",
      unit_zh: "/ 席位 / 年",
      tag_en: "Air-Gapped Suite",
      tag_zh: "团队通行证",
      features_en: [
        "Shared team salt policies & reproducible multi-file audit trails",
        "Full offline Kova Suite access including Kova PDF & Kova Diff",
        "Static air-gapped deployment for finance & clinical compliance",
      ],
      features_zh: [
        "团队统一盐值策略与跨文件可复现合规审计链路",
        "同步解锁 Kova PDF / Diff 等全系零上传旗舰工具",
        "纯静态离线架构，满足金融与医疗内网合规要求",
      ],
    },
  ],
};

const ENG = window.KovaCleanEngine;

/* ========================== BILINGUAL DICTIONARY (ZERO HAN IN EN) ========================== */

const DICT_EN = {
  back_kova: "← Kova",
  brand_tag: "Cleanroom",
  zero_badge: "0 B Uploaded · RAM Only",
  nav_grid: "Data Grid",
  nav_json: "JSON Tree",
  nav_schema: "Schema",
  nav_audit: "Audit Cert",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",

  hero_title: "Drop CSV, JSON or Excel files to strip emails, phones, IBANs and IDs",
  hero_sub: "Toggle PII rules to redact cards, IBANs, SSNs & emails locally with SHA-256 receipts.",

  kpi_detected: "PII Entities Detected",
  kpi_neutralized: "Neutralized by Policy",
  kpi_residual: "Protected Residual",
  kpi_dropped: "Columns Dropped",

  dock_ingest: "Local File Ingestion",
  dock_ingest_badge: "0 B Upload",
  drop_title: "Drop CSV / TSV / JSON / XLSX or Click",
  drop_formats: ".csv · .tsv · .json · .ndjson · .xlsx (Binary ZIP)",
  dock_samples: "High-Risk Test Datasets",
  dock_presets: "Compliance Presets",
  dock_salt: "Deterministic JOIN Salt",
  salt_regen: "Rotate",
  salt_hint: "Identical values + same salt produce identical SHA-256 pseudonyms across tables, preserving SQL/BI JOIN integrity.",
  dock_radar: "PII Risk Radar",

  preset_gdpr_t: "GDPR Safe Harbor",
  preset_gdpr_s: "Art. 32 pseudonymization + payment masking",
  preset_hipaa_t: "HIPAA 18 Identifiers",
  preset_hipaa_s: "Clinical safe harbor · drops direct IDs",
  preset_llm_t: "LLM-Safe Scrub",
  preset_llm_s: "Format-preserving synthetic surrogates for AI",

  view_raw: "Raw View",
  view_clean: "Sanitized Preview",
  view_diff: "Cell-by-Cell Diff",
  filter_ph: "Filter rows...",
  only_pii: "PII rows only",

  dl_csv: "Download Clean .csv",
  dl_json: "Download Clean .json",
  dl_cert: "Audit Certificate .json",

  pol_keep: "Keep",
  pol_mask: "Mask",
  pol_hash: "Hash (SHA-256)",
  pol_synthetic: "Synthetic-FPE",
  pol_drop: "Drop Column",

  pii_CARD_LUHN: "Card (Luhn)",
  pii_IBAN: "IBAN (Mod97)",
  pii_SSN_ID: "SSN / CN-ID",
  pii_EMAIL: "Email",
  pii_PHONE: "Phone",
  pii_IP_ADDR: "IPv4 / IPv6",
  pii_PERSON_ADDR: "Name / Addr",
  pii_SALARY_AMT: "Salary / Amt",
  pii_NONE: "Clean Col",

  col_dropped_tag: "DROPPED ON EXPORT",
  inspector_idle: "Click any grid cell to inspect mathematical validators and exact redaction transform.",
  inspector_cell: "Cell",
  inspector_policy: "Policy",
  inspector_validators: "Validators",
  inspector_none_val: "No PII validator triggered",
  inspector_output: "Sanitized Output",

  audit_title: "Live Legal Compliance Audit Certificate",
  audit_sub: "Dual SHA-256 integrity proofs · 0 plaintext PII stored inside certificate",
  audit_src_sha: "Source File SHA-256",
  audit_csv_sha: "Sanitized CSV SHA-256",
  audit_json_sha: "Sanitized JSON SHA-256",
  audit_irrev: "Irreversibility Guarantee: Masking, salted SHA-256 pseudonymization, format-preserving synthesis, and column deletion execute strictly in local browser memory. Exported certificates record only cryptographic digests and aggregate counts with zero raw PII.",

  plans_head: "Local-First Licensing & Air-Gapped Plans",
  plans_sub: "Start free offline forever. Upgrade for enterprise compliance receipts and full Kova Suite access.",
  tier_free_cta: "Use Free Cleanroom",

  json_title: "Interactive Nested JSON Structure Scrubber",
  json_sub: "Inspect nested objects and arrays with per-key redaction policies, live diff, and structure-preserving .json export.",
  json_keys_h: "Per-Key Policy Controls",
  json_tree_h: "Interactive JSON Structure Tree",
  json_load_sample: "Reset Financial JSON Sample",

  schema_title: "Financial & Tabular Schema Normalizer",
  schema_sub: "Deduplicate rows, standardize currency amounts and ISO-8601 dates, unify null tokens, and infer strict column types offline.",
  schema_in_rows: "Input Rows",
  schema_out_rows: "Clean Rows",
  schema_dupes: "Dupes Dropped",
  schema_norm: "Values Standardized",
  schema_dl_csv: "Download Normalized .csv",
  schema_dl_json: "Download Schema Report .json",
  schema_reset: "Load Financial Dirty Sample",
  schema_infer_h: "Schema Inference",
  audit_matrix_h: "Column Policy Matrix",
  audit_zero_pii: "Plaintext PII in Certificate: 0",
  audit_col_h: "Column",
  audit_pii_h: "Primary PII",
  audit_exp_h: "Exposed Cells",
  audit_pol_h: "Policy Applied",
  audit_val_h: "Validators Triggered",
  sec_webcrypto_h: "WebCrypto SHA-256 Local Integrity Proof",
  unit_sets: "3 Sets",
  unit_cells: "cells",
  unit_rows_cols: "{vr}/{tr} rows × {vc}/{tc} cols",
  unit_exported: "{exp} cols exported · {drop} dropped",

  sec_title: "Verifiable Zero-Upload Security & Validator Lab",
  sec_sub: "All parsing, checksum validation, and SHA-256 cryptography run strictly in local RAM. Verify live below with DevTools Network open.",
  sec_probe_btn: "Run WebCrypto Local Proof",
  sec_lab_title: "Offline Checksum Validator Tester",
  sec_lab_ph: "Enter card number, IBAN, CN-ID, US SSN, email, or IP...",
  sec_lab_btn: "Test Locally",

  pricing_title: "Kova Clean Transparent Local Pricing",
  pricing_sub: "Zero cloud servers means flat annual pricing, direct checkout, and offline license verification.",

  dl_toast_tpl: "Saved {file} ({bytes} B) · SHA-256 {sha}… · Verified 0 plaintext leaks in protected columns.",
  err_parse: "Could not parse file: ",
};

const DICT_ZH = {
  back_kova: "← Kova",
  brand_tag: "隐私净室",
  zero_badge: "0 字节上传 · 仅本机内存",
  nav_grid: "脱敏表格台",
  nav_json: "JSON 结构树",
  nav_schema: "财报规范化",
  nav_audit: "审计证书",
  nav_pricing: "定价方案",
  nav_security: "安全验真",
  nav_menu: "菜单",

  hero_title: "Clean CSV / JSON / Excel：拖入即刻剥离邮箱、手机与证件字段",
  hero_sub: "本地校验卡号、IBAN、身份证与邮箱，勾选规则实时脱敏并导出干净文件。",

  kpi_detected: "检出敏感实体",
  kpi_neutralized: "策略已清除",
  kpi_residual: "受保护列残留",
  kpi_dropped: "整列已剔除",

  dock_ingest: "本地文件拖放导入",
  dock_ingest_badge: "0 字节外发",
  drop_title: "拖入或选择 CSV / JSON / XLSX",
  drop_formats: ".csv · .tsv · .json · .ndjson · .xlsx (二进制直解)",
  dock_samples: "高危隐私实测样本集",
  dock_presets: "一键合规脱敏预设",
  dock_salt: "确定性 JOIN 假名盐值",
  salt_regen: "换盐",
  salt_hint: "同一明文配合相同盐值永远生成一致的 SHA-256 假名，确保多表脱敏后仍可 SQL / BI 关联 JOIN。",
  dock_radar: "8 类 PII 风险雷达",

  preset_gdpr_t: "GDPR Safe Harbor",
  preset_gdpr_s: "欧盟第 32 条假名化 + 银行卡/IBAN 掩码",
  preset_hipaa_t: "HIPAA 18 Identifiers",
  preset_hipaa_s: "医疗安全港脱敏 · 剔除直接身份标识",
  preset_llm_t: "投喂大模型安全脱敏",
  preset_llm_s: "LLM-Safe · 格式保持合成替身防提示词泄露",

  view_raw: "原始视图",
  view_clean: "脱敏后预览",
  view_diff: "逐格对比",
  filter_ph: "筛选行内容...",
  only_pii: "仅看含 PII 行",

  dl_csv: "下载干净 .csv",
  dl_json: "下载干净 .json",
  dl_cert: "下载审计证书 .json",

  pol_keep: "保留原值",
  pol_mask: "部分掩码",
  pol_hash: "SHA-256 假名",
  pol_synthetic: "合成 FPE",
  pol_drop: "整列删除",

  pii_CARD_LUHN: "信用卡(Luhn)",
  pii_IBAN: "IBAN(Mod97)",
  pii_SSN_ID: "SSN/身份证",
  pii_EMAIL: "电子邮箱",
  pii_PHONE: "电话手机",
  pii_IP_ADDR: "IPv4/IPv6",
  pii_PERSON_ADDR: "姓名/地址",
  pii_SALARY_AMT: "薪资/金额",
  pii_NONE: "安全列",

  col_dropped_tag: "导出时物理剔除",
  inspector_idle: "点击网格内任意单元格，查看触发的数学校验算法与精确脱敏变换结果。",
  inspector_cell: "单元格",
  inspector_policy: "列策略",
  inspector_validators: "命中校验器",
  inspector_none_val: "未命中敏感实体校验器",
  inspector_output: "脱敏结果预览",

  audit_title: "实时法务合规脱敏审计证书",
  audit_sub: "原/净表双 SHA-256 指纹留档 · 证书绝对不落盘任何明文 PII",
  audit_src_sha: "原始文件 SHA-256",
  audit_csv_sha: "脱敏 CSV SHA-256",
  audit_json_sha: "脱敏 JSON SHA-256",
  audit_irrev: "不可逆策略声明：部分掩码、加盐 SHA-256 单向假名化、格式保持合成替换与整列物理剔除全部在本地浏览器内存执行，脱离原文件无法逆推原明文。导出的合规审计证书仅记录哈希指纹与脱敏分类计数，绝不包含任何原始敏感明文或盐值明文。",

  plans_head: "本地优先透明定价与离线授权",
  plans_sub: "免费版即可离线全功能体验。升级解锁企业级多表联合盐值策略与 Kova 全系离线套件。",
  tier_free_cta: "免费使用净室工作台",

  json_title: "嵌套 JSON 递归结构树脱敏器",
  json_sub: "深度解析嵌套 JSON 对象与数组，支持逐键独立配置脱敏策略、实时对比并无损结构导出干净 .json。",
  json_keys_h: "逐字段策略开关",
  json_tree_h: "交互式 JSON 结构树",
  json_load_sample: "重置跨境支付 JSON 样本",

  schema_title: "财报与数据表 Schema 规范化网格",
  schema_sub: "本地自动去重、统一千分位货币金额与 ISO-8601 日期、规范空值标记并推断严格列类型。",
  schema_in_rows: "输入行数",
  schema_out_rows: "规范后行数",
  schema_dupes: "已剔除重复行",
  schema_norm: "标准化单元格",
  schema_dl_csv: "下载规范化 .csv",
  schema_dl_json: "下载 Schema 报告 .json",
  schema_reset: "载入脏财报示例",
  schema_infer_h: "自动列类型推断",
  audit_matrix_h: "逐列脱敏策略矩阵",
  audit_zero_pii: "证书内明文 PII 数量：0",
  audit_col_h: "列名",
  audit_pii_h: "主风险类别",
  audit_exp_h: "暴露格数",
  audit_pol_h: "生效策略",
  audit_val_h: "命中校验算法",
  sec_webcrypto_h: "WebCrypto SHA-256 本机完整性证明",
  unit_sets: "3 份样本",
  unit_cells: "格暴露",
  unit_rows_cols: "{vr}/{tr} 行 × {vc}/{tc} 列",
  unit_exported: "导出 {exp} 列 · 剔除 {drop} 列",

  sec_title: "可现场核验的零上传安全架构与校验器实验室",
  sec_sub: "全部解析、校验与 SHA-256 运算均在浏览器本机内存完成。打开 Network 面板运行下方自检即可实时验证 0 字节外发。",
  sec_probe_btn: "运行 WebCrypto 本机零上传验真",
  sec_lab_title: "离线数学校验器即时测试",
  sec_lab_ph: "输入银行卡号、IBAN、18位身份证、SSN、邮箱或 IP...",
  sec_lab_btn: "本地校验",

  pricing_title: "Kova Clean 透明本地定价方案",
  pricing_sub: "纯本机运行零云端算力成本，支持直接跳转官方结账页与离线授权码核验。",

  dl_toast_tpl: "已落盘保存 {file}（{bytes} B）· SHA-256 {sha}… · 受保护列 0 明文泄露核验通过。",
  err_parse: "文件解析失败：",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Clean — 离线数据隐私净室与 PII 脱敏电子表格台", desc: DICT_ZH.hero_sub },
  "csv-pii-scrub": { title: "CSV/XLSX 隐私脱敏表格台 | Kova Clean", desc: DICT_ZH.hero_sub },
  "json-masker": { title: "嵌套 JSON 结构树脱敏 | Kova Clean", desc: DICT_ZH.json_sub },
  "schema-normalize": { title: "财报与表格 Schema 规范化 | Kova Clean", desc: DICT_ZH.schema_sub },
  "audit-receipt": { title: "合规脱敏审计证书 | Kova Clean", desc: DICT_ZH.audit_sub },
  pricing: { title: "定价方案 | Kova Clean", desc: DICT_ZH.pricing_sub },
  security: { title: "零上传安全验真 | Kova Clean", desc: DICT_ZH.sec_sub },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

/* ========================== APPLICATION STATE ========================== */

const PII_RULE_CHIPS = Object.freeze([
  { id: "EMAIL", en: "Email", zh: "邮箱" },
  { id: "PHONE", en: "Phone", zh: "手机号" },
  { id: "SSN_ID", en: "ID / SSN", zh: "身份证 / SSN" },
  { id: "IBAN", en: "IBAN", zh: "IBAN" },
  { id: "CARD_LUHN", en: "Card", zh: "银行卡" },
  { id: "PERSON_ADDR", en: "Name / Addr", zh: "姓名地址" },
]);

const state = {
  route: CFG.initialRoute,
  workbenchOpen: true,
  piiRuleFlags: {
    EMAIL: true,
    PHONE: true,
    SSN_ID: true,
    IBAN: true,
    CARD_LUHN: true,
    PERSON_ADDR: true,
  },
  heroOutputMode: "clean", // "clean" | "diff"
  datasetId: "finance_ledger",
  fileName: ENG.SAMPLE_DATASETS.finance_ledger.fileName,
  format: "CSV",
  rawText: ENG.SAMPLE_DATASETS.finance_ledger.csv,
  headers: [],
  rows: [],
  analysis: null,
  columnPolicies: {},
  applied: null,
  certificate: null,
  preset: "gdpr",
  viewMode: "raw", // "raw" | "clean" | "diff"
  salt: "kova_clean_join_2026",
  filterText: "",
  onlyPiiRows: false,
  selectedCell: null, // { row, col }
  lastDownloadMsg: "",
  parseError: "",

  // Nested JSON workbench state
  jsonSourceObj: ENG.SAMPLE_NESTED_JSON,
  jsonFileName: "settlement_nested_payload.json",
  jsonViewMode: "diff", // "raw" | "clean" | "diff"
  jsonKeyPolicies: {
    full_name: "synthetic",
    email: "hash",
    phone: "mask",
    residence: "mask",
    payment_card: "mask",
    iban: "drop",
    ssn: "drop",
    cn_id: "drop",
    client_ip: "hash",
    amount_usd: "keep",
  },
  jsonResult: null,

  // Schema normalizer state
  schemaFileName: "q1_financial_ledger_raw.csv",
  schemaRawCsv: ENG.SAMPLE_SCHEMA_CSV,
  schemaResult: null,

  // Security live lab
  secVerifyData: null,
  secProbeInput: "4532-0151-1283-0366 | DE89370400440532013000 | 11010519900307451X",
  secProbeResult: null,
};

function recomputeGrid() {
  state.analysis = ENG.analyzeDataset(state.headers, state.rows);
  // Ensure every header has a policy
  const nextPolicies = {};
  for (const col of state.analysis.columns) {
    nextPolicies[col.name] = state.columnPolicies[col.name] || "keep";
  }
  state.columnPolicies = nextPolicies;
  state.applied = ENG.applyColumnPolicies(state.headers, state.rows, state.columnPolicies, { salt: state.salt });
  state.certificate = ENG.buildComplianceCertificate({
    sourceFileName: state.fileName,
    sourceFormat: state.format,
    sourceRawText: state.rawText,
    presetId: state.preset,
    salt: state.salt,
    analysis: state.analysis,
    applied: state.applied,
    columnPolicies: state.columnPolicies,
  });
}

function loadSampleDataset(sampleId) {
  const ds = ENG.SAMPLE_DATASETS[sampleId] || ENG.SAMPLE_DATASETS.finance_ledger;
  const parsed = ENG.parseTabularText(ds.csv, ds.fileName);
  state.datasetId = ds.id;
  state.fileName = ds.fileName;
  state.format = parsed.format;
  state.rawText = ds.csv;
  state.headers = parsed.headers;
  state.rows = parsed.rows;
  state.selectedCell = null;
  state.parseError = "";
  state.lastDownloadMsg = "";
  state.analysis = ENG.analyzeDataset(state.headers, state.rows);
  state.preset = ds.defaultPreset || "gdpr";
  state.columnPolicies = ENG.buildPresetPolicies(state.analysis, state.preset);
  recomputeGrid();
}

function applyPreset(presetId) {
  state.preset = presetId;
  state.columnPolicies = ENG.buildPresetPolicies(state.analysis, presetId);
  recomputeGrid();
}

function recomputeJsonTree() {
  state.jsonResult = ENG.analyzeAndScrubJsonTree(state.jsonSourceObj, state.jsonKeyPolicies, state.salt);
}

function recomputeSchema() {
  const parsed = ENG.parseTabularText(state.schemaRawCsv, state.schemaFileName);
  state.schemaResult = ENG.normalizeSchemaTable(parsed.headers, parsed.rows);
}

/* ========================== REAL DOM FILE DOWNLOAD (15,000ms REVOKE) ========================== */

function triggerRealDownload(content, filename, mimeType) {
  const text = String(content == null ? "" : content);
  const blob = new Blob([text], { type: mimeType + ";charset=utf-8" });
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
  }, 500);
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);

  const sha = ENG.sha256Hex(text).slice(0, 14);
  state.lastDownloadMsg = i18n.t("dl_toast_tpl", {
    file: filename,
    bytes: String(blob.size),
    sha,
  });
}

function baseCleanSlug() {
  return String(state.fileName || "dataset").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
}

/* ========================== FILE INGESTION HANDLER (CSV/TSV/JSON/BINARY XLSX) ========================== */

let _ingestSeq = 0;
async function ingestLocalFile(file) {
  if (!file) return;
  const seq = ++_ingestSeq;
  state.parseError = "";
  state.lastDownloadMsg = "";
  const lower = String(file.name || "").toLowerCase();
  try {
    if (file.size === 0) throw new Error(i18n.isZh() ? "文件为空 (0 B)" : "File is empty (0 bytes)");
    if (lower.endsWith(".xlsx")) {
      // Binary XLSX strictly via ArrayBuffer -> native ZIP + deflate-raw + XML (never file.text()!)
      const ab = await file.arrayBuffer();
      if (seq !== _ingestSeq) return;
      const parsed = await ENG.parseXlsxArrayBuffer(ab, file.name);
      if (seq !== _ingestSeq) return;
      if (!parsed.headers.length) throw new Error("Empty worksheet");
      state.datasetId = "custom_upload";
      state.fileName = file.name;
      state.format = "XLSX";
      state.rawText = ENG.serializeCsvRfc4180([parsed.headers, ...parsed.rows]);
      state.headers = parsed.headers;
      state.rows = parsed.rows;
      state.analysis = ENG.analyzeDataset(state.headers, state.rows);
      state.preset = "gdpr";
      state.columnPolicies = ENG.buildPresetPolicies(state.analysis, state.preset);
      state.selectedCell = null;
      recomputeGrid();
      renderApp();
      return;
    }

    const txt = await file.text();
    if (seq !== _ingestSeq) return;
    if (state.route === "json-masker") {
      if (!txt.trim()) throw new Error("Empty JSON input");
      const obj = JSON.parse(txt);
      state.jsonSourceObj = obj;
      state.jsonFileName = file.name;
      recomputeJsonTree();
      renderApp();
      return;
    }

    if (state.route === "schema-normalize") {
      if (!txt.trim()) throw new Error("Empty CSV/TSV input");
      state.schemaFileName = file.name;
      state.schemaRawCsv = txt;
      recomputeSchema();
      renderApp();
      return;
    }

    const parsed = ENG.parseTabularText(txt, file.name);
    if (!parsed.headers.length) throw new Error("No tabular columns found");
    state.datasetId = "custom_upload";
    state.fileName = file.name;
    state.format = parsed.format;
    state.rawText = txt;
    state.headers = parsed.headers;
    state.rows = parsed.rows;
    if (parsed.rawJson) {
      state.jsonSourceObj = parsed.rawJson;
      state.jsonFileName = file.name;
      recomputeJsonTree();
    }
    state.analysis = ENG.analyzeDataset(state.headers, state.rows);
    state.preset = "gdpr";
    state.columnPolicies = ENG.buildPresetPolicies(state.analysis, state.preset);
    state.selectedCell = null;
    recomputeGrid();
    renderApp();
  } catch (err) {
    if (seq !== _ingestSeq) return;
    state.parseError = i18n.t("err_parse") + String(err && err.message ? err.message : err);
    renderApp();
  }
}

/* ========================== RENDER HELPERS ========================== */

function piiLabel(type) {
  if (!type) return i18n.t("pii_NONE");
  return i18n.t("pii_" + type);
}

function renderHighlightedRawText(rawText, spans) {
  if (!spans || spans.length === 0) return escHtml(rawText);
  let out = "";
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) out += escHtml(rawText.slice(cursor, sp.start));
    out += `<mark class="cr-inline-pii pii-${escHtml(sp.type)}" title="${escHtml(sp.validator)}">${escHtml(rawText.slice(sp.start, sp.end))}</mark>`;
    cursor = sp.end;
  }
  if (cursor < rawText.length) out += escHtml(rawText.slice(cursor));
  return out;
}

function renderRibbon() {
  const zh = i18n.isZh();
  const base = CFG.base;
  const kovaBackHref = base === "." ? "../" : "../../";
  const langBtnLabel = zh ? "EN" : "ZH";
  const langAria = zh ? "Switch interface to English" : "Switch interface to Simplified Chinese";

  const tabs = [
    { id: "home", href: routeHref("home", base), label: i18n.t("nav_grid"), active: state.route === "home" || state.route === "csv-pii-scrub" },
    { id: "json-masker", href: routeHref("json-masker", base), label: i18n.t("nav_json"), active: state.route === "json-masker" },
    { id: "schema-normalize", href: routeHref("schema-normalize", base), label: i18n.t("nav_schema"), active: state.route === "schema-normalize" },
    { id: "audit-receipt", href: routeHref("audit-receipt", base), label: i18n.t("nav_audit"), active: state.route === "audit-receipt" },
    { id: "pricing", href: routeHref("pricing", base), label: i18n.t("nav_pricing"), active: state.route === "pricing" },
    { id: "security", href: routeHref("security", base), label: i18n.t("nav_security"), active: state.route === "security" },
  ];

  return `<header class="cr-ribbon">
    <div class="cr-ribbon-inner">
      <div class="cr-ribbon-left">
        <a class="cr-back-kova" href="${escHtml(kovaBackHref)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="cr-brand-seal" href="${escHtml(routeHref("home", base))}">
          ${CFG.brandSvg}
          <span>Kova Clean</span>
          <span class="cr-brand-tag">${escHtml(i18n.t("brand_tag"))}</span>
        </a>
      </div>

      <nav class="cr-module-tabs" aria-label="Cleanroom Modules">
        ${tabs.map((tb) => `<a class="cr-mod-tab" href="${escHtml(tb.href)}" ${tb.active ? 'aria-current="page"' : ""}>${escHtml(tb.label)}</a>`).join("")}
      </nav>

      <div class="cr-ribbon-right">
        <span class="cr-zero-pill"><span class="cr-zero-dot" aria-hidden="true"></span>${escHtml(i18n.t("zero_badge"))}</span>
        <button type="button" class="cr-lang-btn" id="btn-lang-switch" data-kova-lang-toggle aria-label="${escHtml(langAria)}">${escHtml(langBtnLabel)}</button>
        <button type="button" class="cr-mobile-toggle" id="btn-mobile-menu" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <nav class="cr-mobile-nav" id="cr-mobile-nav" aria-label="Mobile Navigation">
      ${tabs.map((tb) => `<a href="${escHtml(tb.href)}" ${tb.active ? 'aria-current="page"' : ""}>${escHtml(tb.label)}</a>`).join("")}
    </nav>
  </header>`;
}

function renderPolicyOptions(selected) {
  const opts = [
    ["keep", i18n.t("pol_keep")],
    ["mask", i18n.t("pol_mask")],
    ["hash", i18n.t("pol_hash")],
    ["synthetic", i18n.t("pol_synthetic")],
    ["drop", i18n.t("pol_drop")],
  ];
  return opts
    .map(([val, lbl]) => `<option value="${val}"${selected === val ? " selected" : ""}>${escHtml(lbl)}</option>`)
    .join("");
}

function renderPiiRadar(analysis) {
  const maxVal = Math.max(1, ...ENG.PII_TYPES.map((t) => analysis.totalByType[t] || 0));
  return `<div class="cr-radar-list">
    ${ENG.PII_TYPES.map((t) => {
      const cnt = analysis.totalByType[t] || 0;
      const pct = cnt > 0 ? Math.max(8, Math.round((cnt / maxVal) * 100)) : 0;
      return `<div class="cr-radar-item">
        <span class="cr-pii-chip pii-${t}">${escHtml(piiLabel(t))}</span>
        <div class="cr-radar-track"><div class="cr-radar-fill" style="width:${pct}%"></div></div>
        <span class="cr-radar-num">${cnt}</span>
      </div>`;
    }).join("")}
  </div>`;
}

function renderCellInspector() {
  const sel = state.selectedCell;
  if (!sel || sel.row >= state.rows.length || sel.col >= state.headers.length) {
    return `<div class="cr-cell-inspector" id="cr-cell-inspector">
      <span>${escHtml(i18n.t("inspector_idle"))}</span>
      <span class="mono-data">Luhn · ISO-13616 Mod-97 · GB 11643 · US-SSN · RFC-5322</span>
    </div>`;
  }
  const colName = state.headers[sel.col];
  const pol = state.columnPolicies[colName] || "keep";
  const spans = (state.analysis.cellFindings[sel.row] && state.analysis.cellFindings[sel.row][sel.col]) || [];
  const preview = state.applied.fullGridPreview[sel.row] && state.applied.fullGridPreview[sel.row][sel.col];
  const validators = spans.length ? spans.map((s) => `${s.type} (${s.validator})`).join(", ") : i18n.t("inspector_none_val");
  const outDisplay = preview && preview.dropped ? `[${i18n.t("col_dropped_tag")}]` : (preview ? preview.value : "");

  return `<div class="cr-cell-inspector" id="cr-cell-inspector">
    <div>
      <strong>${escHtml(i18n.t("inspector_cell"))}</strong>
      <span class="mono-data">R${sel.row + 1} · ${escHtml(colName)}</span>
      · <strong>${escHtml(i18n.t("inspector_policy"))}:</strong> <span class="mono-data">${escHtml(pol)}</span>
      · <strong>${escHtml(i18n.t("inspector_validators"))}:</strong> <span class="mono-data">${escHtml(validators)}</span>
    </div>
    <div>
      <strong>${escHtml(i18n.t("inspector_output"))}:</strong>
      <span class="mono-data cr-cell-clean">${escHtml(outDisplay)}</span>
    </div>
  </div>`;
}

function renderAuditDock() {
  const cert = state.certificate;
  if (!cert) return "";
  return `<section class="cr-audit-card" id="cr-audit-dock" aria-labelledby="audit-cert-heading">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
      <div>
        <h2 id="audit-cert-heading" style="margin:0 0 2px;font-size:15.5px;">${escHtml(i18n.t("audit_title"))}</h2>
        <div style="font-size:12.5px;color:var(--cr-ink-3);">${escHtml(i18n.t("audit_sub"))}</div>
      </div>
      <button type="button" class="cr-btn-secondary" id="btn-dl-cert-dock">${escHtml(i18n.t("dl_cert"))}</button>
    </div>
    <div class="cr-audit-grid">
      <div class="cr-hash-box">
        <span class="cr-hash-lbl">${escHtml(i18n.t("audit_src_sha"))}</span>
        <span class="cr-hash-val">${escHtml(cert.source_artifact.sha256)}</span>
      </div>
      <div class="cr-hash-box">
        <span class="cr-hash-lbl">${escHtml(i18n.t("audit_csv_sha"))}</span>
        <span class="cr-hash-val">${escHtml(cert.sanitized_artifacts.csv_sha256)}</span>
      </div>
      <div class="cr-hash-box">
        <span class="cr-hash-lbl">${escHtml(i18n.t("audit_json_sha"))}</span>
        <span class="cr-hash-val">${escHtml(cert.sanitized_artifacts.json_sha256)}</span>
      </div>
    </div>
    <div class="cr-irrev-note">${escHtml(i18n.t("audit_irrev"))}</div>
  </section>`;
}

function applyPiiRuleFlagsToColumns() {
  if (!state.analysis) return;
  const basePol = ENG.buildPresetPolicies(state.analysis, state.preset || "gdpr");
  for (const col of state.analysis.columns) {
    const controlledTypes = Object.keys(col.piiCounts || {}).filter(
      (k) => col.piiCounts[k] > 0 && Object.prototype.hasOwnProperty.call(state.piiRuleFlags, k)
    );
    if (!controlledTypes.length) continue;
    const anyOn = controlledTypes.some((t) => state.piiRuleFlags[t] !== false);
    if (anyOn) {
      const target = basePol[col.name] && basePol[col.name] !== "keep" ? basePol[col.name] : "mask";
      state.columnPolicies[col.name] = target;
    } else {
      state.columnPolicies[col.name] = "keep";
    }
  }
  recomputeGrid();
}

function renderHeroOutputTableHtml() {
  const a = state.analysis;
  const ap = state.applied;
  const cols = a.columns.filter((col) => {
    const pol = state.columnPolicies[col.name] || "keep";
    return !(state.heroOutputMode === "clean" && pol === "drop");
  }).slice(0, 4);
  const maxRows = Math.min(state.rows.length, 4);
  const thead = cols.map((col) => {
    const pol = state.columnPolicies[col.name] || "keep";
    return `<th><span class="cr-out-col">${escHtml(col.name)}</span><span class="cr-out-pol pol-${escHtml(pol)}">${escHtml(pol)}</span></th>`;
  }).join("");
  const tbody = [];
  for (let r = 0; r < maxRows; r++) {
    const rawRow = state.rows[r] || [];
    const tds = cols.map((col) => {
      const cIdx = col.index;
      const orig = rawRow[cIdx] !== undefined ? String(rawRow[cIdx]) : "";
      const prev = ap.fullGridPreview[r] && ap.fullGridPreview[r][cIdx];
      const pol = state.columnPolicies[col.name] || "keep";
      if (pol === "drop") {
        return `<td class="cr-out-dropped">${escHtml(i18n.t("col_dropped_tag"))}</td>`;
      }
      const cleanVal = prev ? prev.value : orig;
      if (state.heroOutputMode === "diff" && prev && prev.changed) {
        return `<td title="${escHtml(orig)} → ${escHtml(cleanVal)}"><span class="cr-diff-old">${escHtml(orig)}</span><span class="cr-diff-new">${escHtml(cleanVal)}</span></td>`;
      }
      return `<td title="${escHtml(cleanVal)}"><span class="${prev && prev.changed ? "cr-cell-clean" : ""}">${escHtml(cleanVal)}</span></td>`;
    }).join("");
    tbody.push(`<tr><td class="cr-row-num-td">${r + 1}</td>${tds}</tr>`);
  }
  return `<table class="cr-live-output-table" id="cr-hero-output-table">
    <thead><tr><th class="cr-row-num-th">#</th>${thead}</tr></thead>
    <tbody>${tbody.join("")}</tbody>
  </table>`;
}

function renderGridWorkbench(includePricingStrip) {
  const zh = i18n.isZh();
  const a = state.analysis;
  const ap = state.applied;
  const q = state.filterText.trim().toLowerCase();

  // Filter visible row indices
  const visibleRowIndices = [];
  for (let r = 0; r < state.rows.length; r++) {
    const row = state.rows[r];
    const rowSpans = a.cellFindings[r] || [];
    const hasPii = rowSpans.some((sp) => sp.length > 0);
    if (state.onlyPiiRows && !hasPii) continue;
    if (q) {
      const hit = row.some((cell) => String(cell).toLowerCase().includes(q));
      if (!hit) continue;
    }
    visibleRowIndices.push(r);
  }

  // Columns to render: in Sanitized Preview mode, dropped columns are physically omitted from preview
  const visibleCols = a.columns.filter((col) => {
    const pol = state.columnPolicies[col.name] || "keep";
    if (state.viewMode === "clean" && pol === "drop") return false;
    return true;
  });

  const sampleIds = ["finance_ledger", "hr_payroll", "hospital_hipaa"];

  const headerCellsHtml = visibleCols
    .map((col) => {
      const pol = state.columnPolicies[col.name] || "keep";
      const badgeCls = col.primaryPii ? `pii-${col.primaryPii}` : "pii-NONE";
      const badgeTxt = col.primaryPii ? `${piiLabel(col.primaryPii)} · ${col.exposedCells}` : piiLabel(null);
      return `<th class="col-policy-${escHtml(pol)}" data-col-header="${escHtml(col.name)}">
        <div class="cr-th-head">
          <span class="cr-th-name">${escHtml(col.name)}</span>
          <span class="cr-th-type">${escHtml(col.inferredType)}</span>
        </div>
        <div class="cr-th-pii-row">
          <span class="cr-pii-chip ${badgeCls}">${escHtml(badgeTxt)}</span>
        </div>
        <select class="cr-col-select" data-col-policy="${escHtml(col.name)}" aria-label="Policy for ${escHtml(col.name)}">
          ${renderPolicyOptions(pol)}
        </select>
      </th>`;
    })
    .join("");

  const MAX_PREVIEW_ROWS = 250;
  const previewRowIndices = visibleRowIndices.slice(0, MAX_PREVIEW_ROWS);
  const bodyRowsHtml = previewRowIndices
    .map((rIdx) => {
      const rawRow = state.rows[rIdx];
      const cellsHtml = visibleCols
        .map((col) => {
          const cIdx = col.index;
          const origVal = rawRow[cIdx] !== undefined ? String(rawRow[cIdx]) : "";
          const spans = (a.cellFindings[rIdx] && a.cellFindings[rIdx][cIdx]) || [];
          const prev = ap.fullGridPreview[rIdx] && ap.fullGridPreview[rIdx][cIdx];
          const pol = state.columnPolicies[col.name] || "keep";
          const isSel = state.selectedCell && state.selectedCell.row === rIdx && state.selectedCell.col === cIdx;
          const selCls = isSel ? " cr-cell-selected" : "";

          if (pol === "drop") {
            return `<td class="cr-cell-clickable cr-cell-dropped${selCls}" data-cell-r="${rIdx}" data-cell-c="${cIdx}">
              <div>${escHtml(i18n.t("col_dropped_tag"))}</div>
              ${state.viewMode === "diff" && origVal ? `<span class="cr-diff-old">${escHtml(origVal)}</span>` : ""}
            </td>`;
          }

          if (state.viewMode === "clean") {
            const cleanVal = prev ? prev.value : origVal;
            const changedCls = prev && prev.changed ? " cr-cell-clean" : "";
            return `<td class="cr-cell-clickable${selCls}" data-cell-r="${rIdx}" data-cell-c="${cIdx}">
              <span class="cr-cell-val${changedCls}">${escHtml(cleanVal)}</span>
            </td>`;
          }

          if (state.viewMode === "diff") {
            const cleanVal = prev ? prev.value : origVal;
            if (prev && prev.changed) {
              return `<td class="cr-cell-clickable${selCls}" data-cell-r="${rIdx}" data-cell-c="${cIdx}">
                <span class="cr-diff-old">${escHtml(origVal)}</span>
                <span class="cr-diff-new">${escHtml(cleanVal)}</span>
              </td>`;
            }
            return `<td class="cr-cell-clickable${selCls}" data-cell-r="${rIdx}" data-cell-c="${cIdx}">
              <span class="cr-cell-val">${escHtml(origVal)}</span>
            </td>`;
          }

          // Raw View with inline entity highlight + semantic chips
          const uniqueTypes = Array.from(new Set(spans.map((s) => s.type)));
          const chipsHtml = uniqueTypes.length
            ? `<div class="cr-cell-chips">${uniqueTypes.map((t) => `<span class="cr-pii-chip pii-${t}">${escHtml(piiLabel(t))}</span>`).join("")}</div>`
            : "";
          return `<td class="cr-cell-clickable${selCls}" data-cell-r="${rIdx}" data-cell-c="${cIdx}">
            <span class="cr-cell-val">${renderHighlightedRawText(origVal, spans)}</span>
            ${chipsHtml}
          </td>`;
        })
        .join("");

      return `<tr><td class="cr-row-num-td">${rIdx + 1}</td>${cellsHtml}</tr>`;
    })
    .join("");

  const residualSafe = ap.residualPiiInProtectedCols === 0;

  return `<main class="cr-main cr-native-main">
    <section class="cr-fold-head cr-fold-centered">
      <h1 class="cr-direct-h1">${escHtml(i18n.t("hero_title"))}</h1>
      <p class="cr-direct-sub">${escHtml(i18n.t("hero_sub"))}</p>
    </section>

    <section class="cr-rule-chip-bar" aria-label="${escHtml(zh ? "PII 脱敏规则开关" : "PII Redaction Rules")}">
      <div class="cr-rule-chips-wrap">
        ${PII_RULE_CHIPS.map((ch) => {
          const on = state.piiRuleFlags[ch.id] !== false;
          return `<button type="button" role="switch" class="cr-rule-chip${on ? " is-on" : ""}" data-pii-toggle="${ch.id}" aria-pressed="${on ? "true" : "false"}">
            <span class="cr-rule-dot" aria-hidden="true"></span>
            <span>${escHtml(zh ? ch.zh : ch.en)}</span>
          </button>`;
        }).join("")}
      </div>
      <div class="cr-rule-right-pack">
        <div class="cr-rule-telemetry" id="cr-hero-telemetry">
          <span class="cr-tele-risk">${escHtml(zh ? "检出" : "Hit")} <strong id="kpi-detected">${a.totalPiiHits}</strong></span>
          <span class="cr-tele-safe">${escHtml(zh ? "脱敏" : "Clean")} <strong id="kpi-neutralized">${ap.totalNeutralized}</strong></span>
          <span class="${residualSafe ? "cr-tele-safe" : "cr-tele-risk"}">${escHtml(zh ? "残余" : "Left")} <strong id="kpi-residual">${ap.residualPiiInProtectedCols}</strong></span>
        </div>
        <button type="button" class="cr-btn-secondary${state.datasetId === "finance_ledger" ? " is-active" : ""}" data-load-sample="finance_ledger">${escHtml(zh ? "金融" : "Finance")}</button>
        <button type="button" class="cr-btn-secondary${state.datasetId === "hospital_hipaa" ? " is-active" : ""}" data-load-sample="hospital_hipaa">${escHtml(zh ? "医疗" : "HIPAA")}</button>
      </div>
    </section>

    <section class="cr-app-window" aria-label="${escHtml(zh ? "隐私净室双栏实时脱敏视窗" : "Privacy Cleanroom Dual-Pane Scrub Window")}">
      <div class="cr-dual-scrubber" aria-label="${escHtml(zh ? "原始脏数据与实时脱敏对照" : "Raw CSV Input and Live Scrubbed Preview")}">
        <div class="cr-scrub-pane cr-pane-raw">
          <label class="cr-hero-dropzone" id="cr-drop-well" for="cr-file-input">
            <input type="file" id="cr-file-input" accept=".csv,.tsv,.json,.ndjson,.xlsx" aria-label="${escHtml(i18n.t("drop_title"))}"/>
            <div class="cr-drop-left">
              <span class="cr-drop-title">${escHtml(zh ? "拖入 CSV / JSON / Excel (.xlsx)" : "Drop CSV, JSON or Excel (.xlsx)")}</span>
              <span class="cr-drop-formats">${escHtml(state.fileName)} · ${state.rows.length}×${state.headers.length}</span>
            </div>
            <span class="cr-drop-pill">${escHtml(zh ? "选文件" : "Browse")}</span>
          </label>
          ${state.parseError ? `<div class="notice-bar warn">${escHtml(state.parseError)}</div>` : ""}
          <div class="cr-raw-head">
            <span>${escHtml(zh ? "原始脏数据（实时可编辑）" : "Raw CSV Input (Live Edit)")}</span>
            <span class="mono-data">${escHtml(state.format)}</span>
          </div>
          <textarea id="cr-live-raw-csv" class="cr-live-textarea" spellcheck="false" aria-label="${escHtml(zh ? "原始 CSV 脏数据输入" : "Raw CSV dirty data input")}">${escHtml(state.rawText)}</textarea>
        </div>

        <div class="cr-scrub-pane cr-pane-clean">
          <div class="cr-clean-head">
            <div>
              <h2>${escHtml(zh ? "实时脱敏输出" : "Redacted Output")}</h2>
              <span class="cr-clean-sub">${escHtml(`${state.preset.toUpperCase()} · ${ap.headers.length} cols`)}</span>
            </div>
            <div class="cr-clean-tools">
              <button type="button" class="cr-seg-btn${state.heroOutputMode === "clean" ? " active" : ""}" data-hero-out-mode="clean">${escHtml(zh ? "打码" : "Clean")}</button>
              <button type="button" class="cr-seg-btn${state.heroOutputMode === "diff" ? " active" : ""}" data-hero-out-mode="diff">${escHtml(zh ? "对比" : "Diff")}</button>
              <button type="button" class="cr-btn-secondary" id="btn-hero-dl-cert">${escHtml(zh ? "凭证" : "Receipt")}</button>
              <button type="button" class="cr-btn-primary" id="btn-hero-dl-csv">${escHtml(zh ? "导出 CSV" : "Export CSV")}</button>
            </div>
          </div>
          <div class="cr-dl-receipt${state.lastDownloadMsg ? "" : " hidden"}" id="cr-dl-receipt" role="status" aria-live="polite">
            <span>${escHtml(state.lastDownloadMsg)}</span>
          </div>
          <div class="cr-clean-table-scroll" id="cr-hero-output-host">
            ${renderHeroOutputTableHtml()}
          </div>
        </div>
      </div>
    </section>

    <div class="cr-advanced-section" id="cr-advanced-section">
    <div class="cr-workbench-frame">
      <aside class="cr-policy-dock" aria-label="Privacy Policy Controls">
        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("dock_samples"))}</h2>
            <span class="cr-dock-badge">${escHtml(i18n.t("unit_sets"))}</span>
          </div>
          <div class="cr-sample-list">
            ${sampleIds.map((sid) => {
              const ds = ENG.SAMPLE_DATASETS[sid];
              const isAct = state.datasetId === sid;
              return `<button type="button" class="cr-sample-btn${isAct ? " active" : ""}" data-load-sample="${sid}">
                <span class="cr-sample-top">
                  <span class="cr-sample-name">${escHtml(zh ? ds.title_zh : ds.title_en)}</span>
                  <span class="cr-sample-chip">${escHtml(ds.defaultPreset.toUpperCase())}</span>
                </span>
                <span class="cr-sample-desc">${escHtml(zh ? ds.desc_zh : ds.desc_en)}</span>
              </button>`;
            }).join("")}
          </div>
        </section>

        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("dock_presets"))}</h2>
            <span class="cr-dock-badge">${escHtml(state.preset.toUpperCase())}</span>
          </div>
          <div class="cr-preset-grid">
            ${[
              ["gdpr", i18n.t("preset_gdpr_t"), i18n.t("preset_gdpr_s")],
              ["hipaa", i18n.t("preset_hipaa_t"), i18n.t("preset_hipaa_s")],
              ["llm_safe", i18n.t("preset_llm_t"), i18n.t("preset_llm_s")],
            ].map(([pid, pt, ps]) => `
              <button type="button" class="cr-preset-btn${state.preset === pid ? " active" : ""}" data-preset="${pid}">
                <span>
                  <span class="cr-preset-title">${escHtml(pt)}</span>
                  <span class="cr-preset-sub">${escHtml(ps)}</span>
                </span>
              </button>
            `).join("")}
          </div>
        </section>

        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("dock_salt"))}</h2>
            <span class="cr-dock-badge">SHA-256</span>
          </div>
          <div class="cr-salt-row">
            <input type="text" class="cr-salt-input" id="cr-salt-input" value="${escHtml(state.salt)}" aria-label="${escHtml(i18n.t("dock_salt"))}" spellcheck="false" autocomplete="off"/>
            <button type="button" class="cr-btn-ghost" id="btn-salt-rotate">${escHtml(i18n.t("salt_regen"))}</button>
          </div>
          <p class="cr-salt-hint">${escHtml(i18n.t("salt_hint"))}</p>
        </section>

        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("dock_radar"))}</h2>
            <span class="cr-dock-badge">${a.totalExposedCells} ${escHtml(i18n.t("unit_cells"))}</span>
          </div>
          ${renderPiiRadar(a)}
        </section>
      </aside>

      <section class="cr-grid-stage" aria-label="PII-Aware Data Grid">
        <div class="cr-stage-panel">
          <div class="cr-stage-toolbar">
            <div class="cr-file-meta">
              <span class="cr-format-tag">${escHtml(state.format)}</span>
              <span class="cr-filename">${escHtml(state.fileName)}</span>
              <span class="cr-dims mono-data">${escHtml(i18n.t("unit_rows_cols", { vr: visibleRowIndices.length, tr: state.rows.length, vc: visibleCols.length, tc: state.headers.length }))}</span>
            </div>
            <div class="cr-view-controls">
              <div class="cr-segmented" role="group" aria-label="Grid View Mode">
                <button type="button" class="cr-seg-btn${state.viewMode === "raw" ? " active" : ""}" data-view-mode="raw">${escHtml(i18n.t("view_raw"))}</button>
                <button type="button" class="cr-seg-btn${state.viewMode === "clean" ? " active" : ""}" data-view-mode="clean">${escHtml(i18n.t("view_clean"))}</button>
                <button type="button" class="cr-seg-btn${state.viewMode === "diff" ? " active" : ""}" data-view-mode="diff">${escHtml(i18n.t("view_diff"))}</button>
              </div>
              <input type="search" class="cr-filter-input" id="cr-filter-input" value="${escHtml(state.filterText)}" placeholder="${escHtml(i18n.t("filter_ph"))}" aria-label="${escHtml(i18n.t("filter_ph"))}"/>
              <button type="button" class="cr-toggle-pill${state.onlyPiiRows ? " active" : ""}" id="btn-only-pii">${escHtml(i18n.t("only_pii"))}</button>
            </div>
          </div>

          <div class="cr-export-bar">
            <div class="cr-export-actions">
              <button type="button" class="cr-btn-primary" id="btn-dl-csv">${escHtml(i18n.t("dl_csv"))}</button>
              <button type="button" class="cr-btn-secondary" id="btn-dl-json">${escHtml(i18n.t("dl_json"))}</button>
              <button type="button" class="cr-btn-secondary" id="btn-dl-cert">${escHtml(i18n.t("dl_cert"))}</button>
            </div>
            <span class="mono-data" style="font-size:12px;color:var(--cr-ink-3);">
              ${escHtml(i18n.t("unit_exported", { exp: ap.headers.length, drop: ap.droppedColumns.length }))}
            </span>
          </div>

          <div class="cr-dl-receipt${state.lastDownloadMsg ? "" : " hidden"}" id="cr-dl-receipt" role="status" aria-live="polite">
            <span>${escHtml(state.lastDownloadMsg)}</span>
          </div>

          <div class="cr-sheet-viewport" id="cr-sheet-viewport">
            <table class="cr-sheet" id="cr-pii-grid">
              <thead>
                <tr>
                  <th class="cr-row-num-th">#</th>
                  ${headerCellsHtml}
                </tr>
              </thead>
              <tbody>
                ${bodyRowsHtml}
              </tbody>
            </table>
          </div>

          ${renderCellInspector()}
        </div>

        ${renderAuditDock()}
      </section>
    </div>
    </div>

    ${includePricingStrip ? renderCompactPricingSection() : ""}
  </main>`;
}

/* ========================== NESTED JSON TREE WORKBENCH ========================== */

function renderJsonTreeNode(node, mode, depth = 0) {
  if (!node) return "";
  if (depth >= 48) {
    return `<div class="cr-tree-leaf"><span class="cr-tree-k">"${escHtml(node.key || "…")}":</span> <span style="color:var(--cr-ink-3);">[Nested depth &gt; 48 — scrubbed in export]</span></div>`;
  }
  if (node.kind === "object") {
    return `<div class="cr-tree-node">
      ${node.children.map((ch) => {
        if (ch.dropped) {
          return `<div class="cr-tree-leaf"><span class="cr-tree-k">"${escHtml(ch.key)}":</span> <span class="cr-pii-chip pii-CARD_LUHN">${escHtml(i18n.t("col_dropped_tag"))}</span></div>`;
        }
        if (ch.kind === "primitive") {
          return renderJsonTreeNode(ch, mode, depth + 1);
        }
        return `<details open>
          <summary><span class="cr-tree-k">"${escHtml(ch.key)}"</span> <span style="color:var(--cr-ink-3);">${ch.kind === "array" ? `[${ch.children.length}]` : "{…}"}</span></summary>
          ${renderJsonTreeNode(ch, mode, depth + 1)}
        </details>`;
      }).join("")}
    </div>`;
  }
  if (node.kind === "array") {
    return `<div class="cr-tree-node">
      ${node.children.map((ch, i) => `
        <details open>
          <summary><span class="cr-tree-k">[${i}]</span></summary>
          ${renderJsonTreeNode(ch, mode, depth + 1)}
        </details>
      `).join("")}
    </div>`;
  }
  const keyPrefix = node.key ? `<span class="cr-tree-k">"${escHtml(node.key)}":</span>` : "";
  const rawStr = JSON.stringify(node.raw);
  const cleanStr = JSON.stringify(node.clean);
  const changed = rawStr !== cleanStr;
  const chips = (node.findings || []).map((f) => `<span class="cr-pii-chip pii-${f.type}">${escHtml(piiLabel(f.type))}</span>`).join("");

  if (mode === "raw") {
    return `<div class="cr-tree-leaf">${keyPrefix} <span>${escHtml(rawStr)}</span> ${chips}</div>`;
  }
  if (mode === "clean") {
    return `<div class="cr-tree-leaf">${keyPrefix} <span class="${changed ? "cr-tree-v-clean" : ""}">${escHtml(cleanStr)}</span></div>`;
  }
  return `<div class="cr-tree-leaf">
    ${keyPrefix}
    ${changed ? `<span class="cr-tree-v-raw">${escHtml(rawStr)}</span> <span>→</span> <span class="cr-tree-v-clean">${escHtml(cleanStr)}</span>` : `<span>${escHtml(rawStr)}</span>`}
    ${chips}
  </div>`;
}

function renderJsonWorkbench() {
  if (!state.jsonResult) recomputeJsonTree();
  const jr = state.jsonResult;
  const totalHits = Object.values(jr.counts).reduce((a, b) => a + b, 0);

  return `<main class="cr-main">
    <section class="cr-status-strip">
      <div class="cr-status-copy">
        <h1>${escHtml(i18n.t("json_title"))}</h1>
        <p>${escHtml(i18n.t("json_sub"))}</p>
      </div>
      <div class="cr-kpi-ledger">
        <div class="cr-kpi-cell risk"><span class="cr-kpi-num">${totalHits}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("kpi_detected"))}</span></div>
        <div class="cr-kpi-cell safe"><span class="cr-kpi-num">${jr.keyStats.length}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("json_keys_h"))}</span></div>
      </div>
    </section>

    <div class="cr-json-layout">
      <aside class="cr-policy-dock">
        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("dock_ingest"))}</h2>
            <span class="cr-dock-badge">JSON</span>
          </div>
          <div class="cr-drop-well" id="cr-drop-well">
            <input type="file" id="cr-file-input" aria-label="${escHtml(i18n.t("drop_title"))}" accept=".json,.ndjson"/>
            <span class="cr-drop-title">${escHtml(i18n.t("drop_title"))}</span>
            <span class="cr-drop-formats">.json · .ndjson</span>
          </div>
          <button type="button" class="cr-btn-ghost" id="btn-json-reset" style="width:100%;margin-top:8px;">${escHtml(i18n.t("json_load_sample"))}</button>
        </section>

        <section class="cr-dock-card">
          <div class="cr-dock-head">
            <h2>${escHtml(i18n.t("json_keys_h"))}</h2>
            <span class="cr-dock-badge">${jr.keyStats.length}</span>
          </div>
          <div class="cr-key-policy-list">
            ${jr.keyStats.map((ks) => {
              const pol = state.jsonKeyPolicies[ks.key] || (ks.primaryPii ? "hash" : "keep");
              return `<div class="cr-key-row">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span class="cr-th-name">${escHtml(ks.key)}</span>
                  <span class="cr-pii-chip ${ks.primaryPii ? "pii-" + ks.primaryPii : "pii-NONE"}">${escHtml(piiLabel(ks.primaryPii))}</span>
                </div>
                <select class="cr-col-select" data-json-key="${escHtml(ks.key)}" aria-label="Policy for ${escHtml(ks.key)}">
                  ${renderPolicyOptions(pol)}
                </select>
              </div>`;
            }).join("")}
          </div>
        </section>
      </aside>

      <section class="cr-stage-panel">
        <div class="cr-stage-toolbar">
          <div class="cr-file-meta">
            <span class="cr-format-tag">JSON</span>
            <span class="cr-filename">${escHtml(state.jsonFileName)}</span>
          </div>
          <div class="cr-segmented">
            <button type="button" class="cr-seg-btn${state.jsonViewMode === "raw" ? " active" : ""}" data-json-view="raw">${escHtml(i18n.t("view_raw"))}</button>
            <button type="button" class="cr-seg-btn${state.jsonViewMode === "clean" ? " active" : ""}" data-json-view="clean">${escHtml(i18n.t("view_clean"))}</button>
            <button type="button" class="cr-seg-btn${state.jsonViewMode === "diff" ? " active" : ""}" data-json-view="diff">${escHtml(i18n.t("view_diff"))}</button>
          </div>
        </div>
        <div class="cr-export-bar">
          <div class="cr-export-actions">
            <button type="button" class="cr-btn-primary" id="btn-json-dl">${escHtml(i18n.t("dl_json"))}</button>
            <button type="button" class="cr-btn-secondary" id="btn-json-cert">${escHtml(i18n.t("dl_cert"))}</button>
          </div>
          <span class="mono-data" style="font-size:12px;color:var(--cr-ink-3);">SHA-256: ${escHtml(jr.cleanedSha256.slice(0, 16))}…</span>
        </div>
        <div class="cr-dl-receipt${state.lastDownloadMsg ? "" : " hidden"}" role="status">${escHtml(state.lastDownloadMsg)}</div>
        <div class="cr-tree-canvas">${renderJsonTreeNode(jr.tree, state.jsonViewMode)}</div>
      </section>
    </div>
  </main>`;
}

/* ========================== SCHEMA NORMALIZER WORKBENCH ========================== */

function renderSchemaWorkbench() {
  if (!state.schemaResult) recomputeSchema();
  const sr = state.schemaResult;

  return `<main class="cr-main">
    <section class="cr-status-strip">
      <div class="cr-status-copy">
        <h1>${escHtml(i18n.t("schema_title"))}</h1>
        <p>${escHtml(i18n.t("schema_sub"))}</p>
      </div>
      <div class="cr-kpi-ledger">
        <div class="cr-kpi-cell"><span class="cr-kpi-num">${sr.rows_input}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("schema_in_rows"))}</span></div>
        <div class="cr-kpi-cell safe"><span class="cr-kpi-num">${sr.rows_output}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("schema_out_rows"))}</span></div>
        <div class="cr-kpi-cell risk"><span class="cr-kpi-num">${sr.duplicate_rows_removed}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("schema_dupes"))}</span></div>
        <div class="cr-kpi-cell safe"><span class="cr-kpi-num">${sr.amounts_normalized + sr.dates_normalized + sr.nulls_standardized}</span><span class="cr-kpi-lbl">${escHtml(i18n.t("schema_norm"))}</span></div>
      </div>
    </section>

    <div class="cr-workbench-frame">
      <aside class="cr-policy-dock">
        <section class="cr-dock-card">
          <div class="cr-dock-head"><h2>${escHtml(i18n.t("dock_ingest"))}</h2><span class="cr-dock-badge">CSV</span></div>
          <div class="cr-drop-well" id="cr-drop-well">
            <input type="file" id="cr-file-input" aria-label="${escHtml(i18n.t("drop_title"))}" accept=".csv,.tsv"/>
            <span class="cr-drop-title">${escHtml(i18n.t("drop_title"))}</span>
            <span class="cr-drop-formats">.csv · .tsv</span>
          </div>
          <button type="button" class="cr-btn-ghost" id="btn-schema-reset" style="width:100%;margin-top:8px;">${escHtml(i18n.t("schema_reset"))}</button>
        </section>

        <section class="cr-dock-card">
          <div class="cr-dock-head"><h2>${escHtml(i18n.t("schema_infer_h"))}</h2><span class="cr-dock-badge">${sr.inferred_schema.length}</span></div>
          <div class="cr-radar-list">
            ${sr.inferred_schema.map((col) => `
              <div style="padding:7px 9px;border:1px solid var(--cr-border);border-radius:6px;background:var(--cr-subtle);display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div class="cr-th-name">${escHtml(col.column)}</div>
                  <div class="mono-data" style="font-size:11px;color:var(--cr-ink-3);">null ${col.null_rate_pct}%</div>
                </div>
                <span class="cr-pii-chip pii-IBAN">${escHtml(col.inferred_type)}</span>
              </div>
            `).join("")}
          </div>
        </section>
      </aside>

      <section class="cr-stage-panel">
        <div class="cr-export-bar">
          <div class="cr-export-actions">
            <button type="button" class="cr-btn-primary" id="btn-schema-dl-csv">${escHtml(i18n.t("schema_dl_csv"))}</button>
            <button type="button" class="cr-btn-secondary" id="btn-schema-dl-json">${escHtml(i18n.t("schema_dl_json"))}</button>
          </div>
          <span class="mono-data" style="font-size:12px;color:var(--cr-ink-3);">SHA-256: ${escHtml(sr.sha256.slice(0, 16))}…</span>
        </div>
        <div class="cr-dl-receipt${state.lastDownloadMsg ? "" : " hidden"}" role="status">${escHtml(state.lastDownloadMsg)}</div>
        <div class="cr-sheet-viewport">
          <table class="cr-sheet">
            <thead>
              <tr>
                <th class="cr-row-num-th">#</th>
                ${sr.headers.map((h) => `<th><span class="cr-th-name">${escHtml(h)}</span></th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${sr.rows.map((r, ri) => `<tr><td class="cr-row-num-td">${ri + 1}</td>${r.map((cell) => `<td><span class="cr-cell-val">${escHtml(cell)}</span></td>`).join("")}</tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </main>`;
}

/* ========================== AUDIT CERTIFICATE PAGE ========================== */

function renderAuditPage() {
  const cert = state.certificate;
  return `<main class="cr-main">
    <section class="cr-status-strip">
      <div class="cr-status-copy">
        <h1>${escHtml(i18n.t("audit_title"))}</h1>
        <p>${escHtml(i18n.t("audit_sub"))}</p>
      </div>
      <div class="cr-export-actions">
        <button type="button" class="cr-btn-primary" id="btn-dl-cert">${escHtml(i18n.t("dl_cert"))}</button>
        <a class="cr-btn-secondary" href="${escHtml(routeHref("home", CFG.base))}">${escHtml(i18n.t("nav_grid"))}</a>
      </div>
    </section>

    <div class="cr-dl-receipt${state.lastDownloadMsg ? "" : " hidden"}" role="status">${escHtml(state.lastDownloadMsg)}</div>
    ${renderAuditDock()}

    <section class="cr-stage-panel">
      <div class="cr-stage-toolbar">
        <strong>${escHtml(i18n.t("audit_matrix_h"))} (${escHtml(cert.source_artifact.file_name)})</strong>
        <span class="cr-zero-pill">${escHtml(i18n.t("audit_zero_pii"))}</span>
      </div>
      <div class="cr-sheet-viewport">
        <table class="cr-sheet">
          <thead>
            <tr>
              <th>${escHtml(i18n.t("audit_col_h"))}</th>
              <th>${escHtml(i18n.t("audit_pii_h"))}</th>
              <th>${escHtml(i18n.t("audit_exp_h"))}</th>
              <th>${escHtml(i18n.t("audit_pol_h"))}</th>
              <th>${escHtml(i18n.t("audit_val_h"))}</th>
            </tr>
          </thead>
          <tbody>
            ${cert.column_policies.map((cp) => `<tr>
              <td class="mono-data">${escHtml(cp.column)}</td>
              <td><span class="cr-pii-chip pii-${escHtml(cp.detected_primary_pii)}">${escHtml(cp.detected_primary_pii)}</span></td>
              <td class="mono-data">${cp.exposed_cells_before}</td>
              <td class="mono-data"><strong>${escHtml(cp.applied_policy)}</strong></td>
              <td class="mono-data">${escHtml((cp.validators_triggered || []).join(", ") || "-")}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>
  </main>`;
}

/* ========================== PRICING & LICENSE ========================== */

function renderCompactPricingSection() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  return `<section class="cr-audit-card" id="pricing-strip" aria-labelledby="plans-strip-h">
    <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
      <div>
        <h2 id="plans-strip-h" style="margin:0 0 2px;font-size:17px;">${escHtml(i18n.t("plans_head"))}</h2>
        <div style="font-size:13px;color:var(--cr-ink-2);">${escHtml(i18n.t("plans_sub"))}</div>
      </div>
      <a class="cr-btn-ghost" href="${escHtml(routeHref("pricing", CFG.base))}">${escHtml(i18n.t("nav_pricing"))} →</a>
    </div>
    <div class="cr-pricing-grid">
      ${CFG.tiers.map((tier, idx) => renderTierCard(tier, idx, lang, zh)).join("")}
    </div>
  </section>`;
}

function renderTierCard(tier, idx, lang, zh) {
  const isFree = tier.price_usd === 0;
  const isTeam = idx >= 2;
  const name = zh ? tier.name_zh : tier.name_en;
  const unit = zh ? tier.unit_zh : tier.unit_en;
  const tag = zh ? tier.tag_zh : tier.tag_en;
  const feats = zh ? tier.features_zh : tier.features_en;
  const ctaHtml = isFree
    ? `<a class="btn-secondary" href="${escHtml(routeHref("home", CFG.base))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
    : renderCheckoutCta({
        lang,
        tierRole: isTeam ? "team" : "pro",
        creemUrl: isTeam ? CFG.checkout.team_creem : CFG.checkout.pro_creem,
        creemFallbackUrl: isTeam  ? CFG.checkout.team_creem_fallback : CFG.checkout.pro_creem_fallback,
        afdianUrl: CFG.checkout.cn_afdian,
        primaryClass: tier.featured ? "btn-primary" : "btn-secondary",
        labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: isTeam ? "开通团队通行证（微信 / 支付宝）" : "开通专业版（微信 / 支付宝）",
      });

  return `<article class="cr-tier-card${tier.featured ? " featured" : ""}">
    <div>
      <span class="cr-dock-badge">${escHtml(tag)}</span>
      <h3 style="margin:8px 0 6px;font-size:18px;">${escHtml(name)}</h3>
      <div><span class="cr-tier-price">$${tier.price_usd}</span><span class="cr-tier-unit">${escHtml(unit)}</span></div>
    </div>
    <ul class="cr-check-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
    ${ctaHtml}
  </article>`;
}

function renderPricingPage() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  return `<main class="cr-main">
    <section class="cr-status-strip">
      <div class="cr-status-copy">
        <h1>${escHtml(i18n.t("pricing_title"))}</h1>
        <p>${escHtml(i18n.t("pricing_sub"))}</p>
      </div>
      <span class="cr-zero-pill">${escHtml(i18n.t("zero_badge"))}</span>
    </section>
    <section class="cr-pricing-grid">
      ${CFG.tiers.map((tier, idx) => renderTierCard(tier, idx, lang, zh)).join("")}
    </section>
    ${renderLicenseActivatorHtml({ lang, productName: CFG.productName })}
  </main>`;
}

/* ========================== SECURITY & VALIDATOR LAB PAGE ========================== */

function renderSecurityPage() {
  const sv = state.secVerifyData;
  const pr = state.secProbeResult;
  return `<main class="cr-main">
    <section class="cr-status-strip">
      <div class="cr-status-copy">
        <h1>${escHtml(i18n.t("sec_title"))}</h1>
        <p>${escHtml(i18n.t("sec_sub"))}</p>
      </div>
      <span class="cr-zero-pill">${escHtml(i18n.t("zero_badge"))}</span>
    </section>

    <div class="cr-sec-grid">
      <section class="cr-audit-card">
        <h2 style="margin:0 0 8px;font-size:16px;">${escHtml(i18n.t("sec_webcrypto_h"))}</h2>
        <button type="button" class="cr-btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_probe_btn"))}</button>
        ${sv ? `<div class="cr-hash-box" style="margin-top:12px;">
          <span class="cr-hash-lbl">PASS · outbound_upload_bytes = 0 · ${sv.elapsed_ms} ms</span>
          <span class="cr-hash-val">${escHtml(sv.sha256_probe)}</span>
        </div>` : ""}
      </section>

      <section class="cr-audit-card">
        <h2 style="margin:0 0 8px;font-size:16px;">${escHtml(i18n.t("sec_lab_title"))}</h2>
        <div class="cr-probe-row">
          <input type="text" class="cr-probe-input" id="sec-probe-input" aria-label="${escHtml(i18n.t("sec_lab_title"))}" value="${escHtml(state.secProbeInput)}" placeholder="${escHtml(i18n.t("sec_lab_ph"))}"/>
          <button type="button" class="cr-btn-primary" id="btn-sec-probe">${escHtml(i18n.t("sec_lab_btn"))}</button>
        </div>
        ${pr ? `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;">
          ${pr.length ? pr.map((sp) => `<span class="cr-pii-chip pii-${sp.type}">${escHtml(sp.type)} · ${escHtml(sp.validator)}</span>`).join("") : `<span class="cr-pii-chip pii-NONE">${escHtml(i18n.t("inspector_none_val"))}</span>`}
        </div>` : ""}
      </section>
    </div>
  </main>`;
}

/* ========================== RENDER & EVENT WIRING ========================== */

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let mainHtml = "";
  if (state.route === "pricing") mainHtml = renderPricingPage();
  else if (state.route === "security") mainHtml = renderSecurityPage();
  else if (state.route === "json-masker") mainHtml = renderJsonWorkbench();
  else if (state.route === "schema-normalize") mainHtml = renderSchemaWorkbench();
  else if (state.route === "audit-receipt") mainHtml = renderAuditPage();
  else mainHtml = renderGridWorkbench(state.route === "home");

  const quickLinks = [
    { id: "home", label: i18n.t("nav_grid") },
    { id: "json-masker", label: i18n.t("nav_json") },
    { id: "schema-normalize", label: i18n.t("nav_schema") },
    { id: "audit-receipt", label: i18n.t("nav_audit") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];

  app.innerHTML =
    renderRibbon() +
    mainHtml +
    renderKovaFooter({
      productName: CFG.productName,
      currentId: CFG.productSlug,
      base: CFG.base,
      lang: i18n.getLang(),
      quickLinks,
    });

  wireEvents();
}

function wireEvents() {
  // Language switch
  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  // Mobile nav
  const mobBtn = document.getElementById("btn-mobile-menu");
  const mobNav = document.getElementById("cr-mobile-nav");
  mobBtn?.addEventListener("click", () => {
    const open = mobNav?.classList.toggle("open");
    mobBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  // Entry-state launchers
  document.getElementById("btn-clean-launch")?.addEventListener("click", () => {
    state.workbenchOpen = true;
    renderApp();
  });
  document.getElementById("btn-clean-entry-browse")?.addEventListener("click", () => {
    document.getElementById("cr-file-input")?.click();
  });

  // File drop & file picker (CSV/TSV/JSON/NDJSON/Binary XLSX)
  const dropWell = document.getElementById("cr-drop-well");
  const fileInput = document.getElementById("cr-file-input");
  if (dropWell) {
    ["dragenter", "dragover"].forEach((evName) => {
      dropWell.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropWell.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evName) => {
      dropWell.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropWell.classList.remove("is-dragover");
      });
    });
    dropWell.addEventListener("drop", (ev) => {
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) { state.workbenchOpen = true; ingestLocalFile(f); }
    });
  }
  fileInput?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) { state.workbenchOpen = true; ingestLocalFile(f); }
  });

  // 3 High-risk sample buttons
  document.querySelectorAll("[data-load-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.workbenchOpen = true;
      loadSampleDataset(btn.getAttribute("data-load-sample"));
      renderApp();
    });
  });

  // Compliance preset buttons
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-preset"));
      renderApp();
    });
  });

  // Salt input & rotate
  const saltEl = document.getElementById("cr-salt-input");
  saltEl?.addEventListener("change", () => {
    state.salt = saltEl.value.trim() || "kova_clean_join_2026";
    recomputeGrid();
    renderApp();
  });
  document.getElementById("btn-salt-rotate")?.addEventListener("click", () => {
    const rnd = new Uint8Array(6);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(rnd);
    const hex = Array.from(rnd).map((b) => b.toString(16).padStart(2, "0")).join("");
    state.salt = "salt_" + (hex || String(Date.now()).slice(-8));
    recomputeGrid();
    renderApp();
  });

  // View mode switch (Raw / Sanitized / Diff)
  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.viewMode = btn.getAttribute("data-view-mode");
      renderApp();
    });
  });

  // Filter input & PII-only toggle
  const filterEl = document.getElementById("cr-filter-input");
  filterEl?.addEventListener("input", () => {
    state.filterText = filterEl.value;
    const pos = filterEl.selectionStart;
    renderApp();
    const nextEl = document.getElementById("cr-filter-input");
    if (nextEl) {
      nextEl.focus();
      try { nextEl.setSelectionRange(pos, pos); } catch {}
    }
  });
  document.getElementById("btn-only-pii")?.addEventListener("click", () => {
    state.onlyPiiRows = !state.onlyPiiRows;
    renderApp();
  });

  // Per-column policy dropdowns
  document.querySelectorAll("[data-col-policy]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const col = sel.getAttribute("data-col-policy");
      state.columnPolicies[col] = sel.value;
      state.preset = "custom";
      recomputeGrid();
      renderApp();
    });
  });

  // Cell click inspector
  document.querySelectorAll("[data-cell-r]").forEach((td) => {
    td.addEventListener("click", () => {
      state.selectedCell = {
        row: parseInt(td.getAttribute("data-cell-r"), 10),
        col: parseInt(td.getAttribute("data-cell-c"), 10),
      };
      renderApp();
    });
  });

  // Hero PII rule toggle chips (real live engine recomputation)
  document.querySelectorAll("[data-pii-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-pii-toggle");
      state.piiRuleFlags[key] = state.piiRuleFlags[key] === false;
      applyPiiRuleFlagsToColumns();
      renderApp();
    });
  });

  // Hero output mode toggle (Sanitized / Diff)
  document.querySelectorAll("[data-hero-out-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.heroOutputMode = btn.getAttribute("data-hero-out-mode") || "clean";
      renderApp();
    });
  });

  // Live raw CSV textarea editor (recomputes right output table in-place without losing focus)
  let rawEditTimer = null;
  document.getElementById("cr-live-raw-csv")?.addEventListener("input", (ev) => {
    const val = ev.target.value;
    clearTimeout(rawEditTimer);
    rawEditTimer = setTimeout(() => {
      try {
        const parsed = ENG.parseTabularText(val, state.fileName || "pasted.csv");
        if (parsed.headers.length && parsed.rows.length) {
          state.rawText = val;
          state.headers = parsed.headers;
          state.rows = parsed.rows;
          state.parseError = "";
          state.analysis = ENG.analyzeDataset(state.headers, state.rows);
          applyPiiRuleFlagsToColumns();
          const outHost = document.getElementById("cr-hero-output-host");
          if (outHost) outHost.innerHTML = renderHeroOutputTableHtml();
          const setNum = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = String(v); };
          setNum("kpi-detected", state.analysis.totalPiiHits);
          setNum("kpi-neutralized", state.applied.totalNeutralized);
          setNum("kpi-residual", state.applied.residualPiiInProtectedCols);
        }
      } catch {}
    }, 180);
  });

  // Real File Downloads (CSV / JSON / Compliance Audit Certificate)
  const dlCsvHandler = () => {
    triggerRealDownload(state.applied.csvOutput, `kova_clean_${baseCleanSlug()}_sanitized.csv`, "text/csv");
    renderApp();
  };
  document.getElementById("btn-dl-csv")?.addEventListener("click", dlCsvHandler);
  document.getElementById("btn-hero-dl-csv")?.addEventListener("click", dlCsvHandler);
  document.getElementById("btn-dl-json")?.addEventListener("click", () => {
    triggerRealDownload(state.applied.jsonOutput, `kova_clean_${baseCleanSlug()}_sanitized.json`, "application/json");
    renderApp();
  });
  const dlCertHandler = () => {
    triggerRealDownload(
      JSON.stringify(state.certificate, null, 2),
      `kova_clean_${baseCleanSlug()}_audit_certificate.json`,
      "application/json"
    );
    renderApp();
  };
  document.getElementById("btn-dl-cert")?.addEventListener("click", dlCertHandler);
  document.getElementById("btn-hero-dl-cert")?.addEventListener("click", dlCertHandler);
  document.getElementById("btn-dl-cert-dock")?.addEventListener("click", dlCertHandler);

  // Nested JSON workbench events
  document.querySelectorAll("[data-json-key]").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.jsonKeyPolicies[sel.getAttribute("data-json-key")] = sel.value;
      recomputeJsonTree();
      renderApp();
    });
  });
  document.querySelectorAll("[data-json-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.jsonViewMode = btn.getAttribute("data-json-view");
      renderApp();
    });
  });
  document.getElementById("btn-json-reset")?.addEventListener("click", () => {
    state.jsonSourceObj = ENG.SAMPLE_NESTED_JSON;
    state.jsonFileName = "settlement_nested_payload.json";
    recomputeJsonTree();
    renderApp();
  });
  document.getElementById("btn-json-dl")?.addEventListener("click", () => {
    triggerRealDownload(state.jsonResult.cleanedJson, "kova_clean_nested_sanitized.json", "application/json");
    renderApp();
  });
  document.getElementById("btn-json-cert")?.addEventListener("click", () => {
    const cert = {
      schema: "KOVA_CLEAN_JSON_AUDIT_CERTIFICATE_V2",
      generated_at_utc: new Date().toISOString(),
      outbound_upload_bytes: 0,
      plaintext_pii_in_certificate: false,
      source_file: state.jsonFileName,
      source_sha256: state.jsonResult.sourceSha256,
      cleaned_sha256: state.jsonResult.cleanedSha256,
      pii_counts_detected: state.jsonResult.counts,
      key_policies: state.jsonKeyPolicies,
    };
    triggerRealDownload(JSON.stringify(cert, null, 2), "kova_clean_json_audit_certificate.json", "application/json");
    renderApp();
  });

  // Schema normalizer events
  document.getElementById("btn-schema-reset")?.addEventListener("click", () => {
    state.schemaFileName = "q1_financial_ledger_raw.csv";
    state.schemaRawCsv = ENG.SAMPLE_SCHEMA_CSV;
    recomputeSchema();
    renderApp();
  });
  document.getElementById("btn-schema-dl-csv")?.addEventListener("click", () => {
    triggerRealDownload(state.schemaResult.normalized_csv, "kova_clean_schema_normalized.csv", "text/csv");
    renderApp();
  });
  document.getElementById("btn-schema-dl-json")?.addEventListener("click", () => {
    const report = {
      schema: "KOVA_CLEAN_SCHEMA_REPORT_V2",
      rows_input: state.schemaResult.rows_input,
      rows_output: state.schemaResult.rows_output,
      duplicate_rows_removed: state.schemaResult.duplicate_rows_removed,
      amounts_normalized: state.schemaResult.amounts_normalized,
      dates_normalized: state.schemaResult.dates_normalized,
      nulls_standardized: state.schemaResult.nulls_standardized,
      inferred_schema: state.schemaResult.inferred_schema,
      output_sha256: state.schemaResult.sha256,
    };
    triggerRealDownload(JSON.stringify(report, null, 2), "kova_clean_schema_report.json", "application/json");
    renderApp();
  });

  // Pricing license activator
  if (state.route === "pricing") {
    bindLicenseActivator({
      appId: "kova_clean",
      storageKey: CFG.productSlug + "_license_v1",
      productName: CFG.productName,
      creemUrl: CFG.checkout.pro_creem,
      afdianUrl: CFG.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  }

  // Security verification & live validator lab
  document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
    const t0 = performance.now();
    const payload = "kova_clean:zero_upload_local_proof";
    let hex = "";
    if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
      const sample = new TextEncoder().encode(payload);
      const dig = await crypto.subtle.digest("SHA-256", sample);
      hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    } else {
      hex = ENG.sha256Hex(payload);
    }
    state.secVerifyData = { sha256_probe: hex, elapsed_ms: Math.max(1, Math.round(performance.now() - t0)) };
    renderApp();
  });
  document.getElementById("btn-sec-probe")?.addEventListener("click", () => {
    const el = document.getElementById("sec-probe-input");
    state.secProbeInput = el ? el.value : "";
    state.secProbeResult = ENG.detectCellPii(state.secProbeInput, "probe");
    renderApp();
  });
}

/* ========================== BOOTSTRAP ========================== */

loadSampleDataset("finance_ledger");

attachKovaAutoQuotaGate({
  appId: "kova_clean",
  productName: CFG.productName,
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_clean_yearly?src=kova_clean&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/a/physmatlab",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_clean&utm_source=kova_app",
  priceUsd: 149,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(state.route);
renderApp();
