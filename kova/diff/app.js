/**
 * Kova Diff — Offline Legal Redline Comparison Workbench
 * Zero External Dependencies | 100% Browser RAM | R3 Confidential Legal Desk
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  routeHref,
} from "./runtime_core.js?v=ccf8315c";

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const ENGINE = window.KovaDiffEngine;

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect width="64" height="64" rx="10" fill="#fbfaf6"/><rect x="8" y="10" width="21" height="44" rx="2" stroke="#131a22" stroke-width="2.4" fill="#ffffff"/><rect x="35" y="10" width="21" height="44" rx="2" stroke="#13315c" stroke-width="2.4" fill="#eaf1fa"/><line x1="12" y1="20" x2="25" y2="20" stroke="#a61b1b" stroke-width="2.8" stroke-linecap="round"/><line x1="12" y1="29" x2="23" y2="29" stroke="#596575" stroke-width="2.2" stroke-linecap="round"/><line x1="12" y1="38" x2="22" y2="38" stroke="#596575" stroke-width="2.2" stroke-linecap="round"/><line x1="39" y1="20" x2="52" y2="20" stroke="#0b4da2" stroke-width="2.8" stroke-linecap="round"/><line x1="39" y1="29" x2="50" y2="29" stroke="#13315c" stroke-width="2.2" stroke-linecap="round"/><line x1="39" y1="38" x2="51" y2="38" stroke="#0e6640" stroke-width="2.8" stroke-linecap="round"/><polygon points="32,26 36,32 32,38 28,32" fill="#a61b1b"/></svg>`;

const CHECKOUT = Object.freeze({
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_diff_yearly?src=kova_diff&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_17pHCYmm2w3w1W3HwzeKS4",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_diff&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_1jz5UNKUgP74hv95NLVCse",
  cn_afdian: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
});

const TIERS = [
  {
    id: "starter_free",
    price_usd: 0,
    featured: false,
    name_en: "Starter Local",
    name_zh: "本地免费版",
    unit_en: "forever · unlimited local runs",
    unit_zh: "永久免费 · 不限本机次数",
    tag_en: "Free Locally",
    tag_zh: "免费起步",
    features_en: [
      "Side-by-side & inline redline for .docx, .pdf, .txt, .md",
      "High-risk amount, decimal & liability radar alerts",
      "100% browser RAM execution · 0 bytes uploaded",
    ],
    features_zh: [
      "支持 .docx / .pdf / .txt / .md 双栏与单栏红线比对",
      "金额、小数点暗改、赔偿上限与管辖法律自动预警",
      "100% 浏览器内存离线执行 · 0 字节外传",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 129,
    featured: true,
    name_en: "Kova Diff Pro",
    name_zh: "Kova Diff 专业版",
    unit_en: "/ year · vs $300/yr cloud tools",
    unit_zh: "/ 年 · 较云端竞品节省 57%",
    tag_en: "Counsel Ready",
    tag_zh: "律所主力版",
    features_en: [
      "Cross-verified WebCrypto + Pure-JS SHA-256 provenance",
      "Standalone printable Redline .html, Audit .csv & .diff exports",
      "Offline license activation for air-gapped deal rooms",
    ],
    features_zh: [
      "WebCrypto + 纯 JS 双核交叉 SHA-256 存证校验",
      "一键导出可打印红线报告 .html、审计表 .csv 与补丁 .diff",
      "支持断网合规审阅室离线授权码核验",
    ],
  },
  {
    id: "team_annual",
    price_usd: 229,
    featured: false,
    name_en: "Legal Team & Kova Pass",
    name_zh: "法务团队与 Kova 全家桶",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    tag_en: "Deal-Room Suite",
    tag_zh: "团队通行证",
    features_en: [
      "Multi-counsel seats + Kova PDF, Kova Cut & Kova Paper",
      "Unified offline redline, PDF bundling & evidence archive",
      "Zero third-party SaaS retention or AI model training",
    ],
    features_zh: [
      "法务团队多席位，同步解锁 Kova PDF / Cut / Paper",
      "离线红线审阅、卷宗整理与证据归档一体化",
      "零云端留存，杜绝第三方 AI 训练与合规泄露风险",
    ],
  },
];

const DICT_EN = {
  parent_back: "← Kova",
  nav_desk: "Redline Desk",
  nav_clauses: "Clause Audit",
  nav_inline: "Inline Redline",
  nav_provenance: "SHA-256",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  zero_pill: "RAM ONLY · 0 B UPLOAD",
  desk_h1: "Still checking two contract drafts for hidden liability edits by eye?",
  desk_sub: "Drop two .docx/.pdf drafts for local word-level redlines, risk alerts, and SHA-256 hashes.",
  btn_swap: "Swap v1 / v2",
  btn_edit: "Paste / Edit Text",
  slot_v1_kicker: "Original Draft (v1)",
  slot_v2_kicker: "Revised Markup (v2)",
  slot_choose: "Drop or Load File",
  slot_accept_hint: ".docx · .pdf · .txt · .md · .html · .json",
  mode_sbs: "Side-by-Side",
  mode_inline: "Inline Redline",
  mode_ledger: "Risk Ledger",
  opt_ws: "Ignore Whitespace",
  opt_case: "Ignore Case",
  opt_punct: "Ignore Punctuation",
  opt_sync: "Sync Scroll",
  btn_prev: "Prev",
  btn_next: "Next",
  exp_html: "Redline .html",
  exp_csv: "Audit .csv",
  exp_diff: "Patch .diff",
  exp_print: "Print / PDF",
  radar_risk: "High-Risk Legal Alerts",
  radar_risk_sub: "Amounts · Liability · Law · Renewals",
  radar_del: "Deleted Characters",
  radar_del_sub: "Crimson strikethrough",
  radar_ins: "Inserted Characters",
  radar_ins_sub: "Counsel-blue double underline",
  radar_move: "Moved Paragraphs",
  radar_move_sub: "Relocated clause tracking",
  radar_sim: "Document Similarity",
  radar_sim_sub: "Token-exact LCS ratio",
  rail_title: "Clause Change Outline",
  filt_all: "All",
  filt_risk: "High Risk",
  filt_added: "Added",
  filt_deleted: "Deleted",
  filt_moved: "Moved",
  no_changes_filter: "No changes match the selected filter.",
  empty_slot_lbl: "No corresponding text in this version",
  legend_del: "Deleted",
  legend_ins: "Inserted",
  legend_move: "Moved",
  col_id: "ID",
  col_clause: "Clause",
  col_type: "Change",
  col_risk: "Legal Risk",
  col_orig: "Original Removed",
  col_rev: "Revised Added",
  prov_title: "Cryptographic SHA-256 Provenance Strip",
  prov_verified: "WEBCRYPTO + PURE-JS CROSS-VERIFIED · 0 B SENT",
  prov_v1: "Original (v1) SHA-256",
  prov_v2: "Revised (v2) SHA-256",
  prov_bundle: "Redline Evidence Bundle SHA-256",
  prov_copy: "Copy Provenance Receipt",
  prov_copied: "Copied SHA-256 receipt to clipboard",
  modal_title: "Direct Paste & Edit Contract Drafts (Local RAM Only)",
  modal_v1: "Original Draft (v1) Text",
  modal_v2: "Revised Markup (v2) Text",
  modal_cancel: "Cancel",
  modal_apply: "Apply & Recompute Redline",
  pricing_h1: "Kova Diff Pricing",
  pricing_sub: "Local-first contract redlining without per-seat cloud fees. Direct checkout and offline license verification.",
  tier_free_cta: "Open Redline Workbench",
  sec_h1: "Verifiable Zero-Upload Security Architecture",
  sec_sub: "Every .docx unzip, LCS diff, risk scan, and SHA-256 digest runs strictly inside browser memory with 0 outbound network bytes.",
  sec_run_btn: "Run Live Local Integrity & OOXML Self-Check",
  footer_zero: "100% Local Processing · 0 Bytes Uploaded · Strictly Confidential",
  dl_ok_title: "Saved locally (0 B uploaded)",
  parse_err: "Unable to parse document binary: ",
};

const DICT_ZH = {
  parent_back: "← Kova",
  nav_desk: "红线审阅台",
  nav_clauses: "条款审计",
  nav_inline: "单栏修订",
  nav_provenance: "哈希存证",
  nav_pricing: "定价方案",
  nav_security: "安全验真",
  nav_menu: "菜单",
  zero_pill: "仅限本机内存 · 0 字节外传",
  desk_h1: "还在肉眼核对两版合同改了哪些赔偿与违约条款？",
  desk_sub: "拖入两版 .docx / .pdf 合同，本地逐字标红增删变动、高危赔偿条款与 SHA-256 存证。",
  btn_swap: "对调 v1 / v2",
  btn_edit: "手动粘贴 / 编辑",
  slot_v1_kicker: "原稿版本（Original v1）",
  slot_v2_kicker: "对方回稿（Revised v2）",
  slot_choose: "拖入或选择文件",
  slot_accept_hint: ".docx · .pdf · .txt · .md · .html · .json",
  mode_sbs: "双栏同步对照",
  mode_inline: "单栏红线修订",
  mode_ledger: "高危风险总账",
  opt_ws: "忽略空白",
  opt_case: "忽略大小写",
  opt_punct: "忽略标点",
  opt_sync: "同步滚动",
  btn_prev: "上一处",
  btn_next: "下一处",
  exp_html: "红线报告 .html",
  exp_csv: "变更明细 .csv",
  exp_diff: "标准补丁 .diff",
  exp_print: "打印 / PDF",
  radar_risk: "法务高危预警",
  radar_risk_sub: "金额 · 小数点 · 责任上限 · 管辖法",
  radar_del: "删除字符数",
  radar_del_sub: "红底删除线标注",
  radar_ins: "新增字符数",
  radar_ins_sub: "蓝底双下划线标注",
  radar_move: "段落移动追踪",
  radar_move_sub: "跨条搬迁及内部暗改检测",
  radar_sim: "文档文本相似度",
  radar_sim_sub: "词级精确 LCS 匹配率",
  rail_title: "条款变更导航大纲",
  filt_all: "全部",
  filt_risk: "高危风险",
  filt_added: "新增",
  filt_deleted: "删除",
  filt_moved: "移动",
  no_changes_filter: "当前过滤条件下无变更项。",
  empty_slot_lbl: "该版本中无对应段落",
  legend_del: "原稿删除",
  legend_ins: "回稿新增",
  legend_move: "条款移动",
  col_id: "编号",
  col_clause: "条款位置",
  col_type: "变更类型",
  col_risk: "法务风险雷达",
  col_orig: "原稿删除内容",
  col_rev: "回稿新增内容",
  prov_title: "双稿加密存证栏（SHA-256）",
  prov_verified: "WebCrypto + 纯 JS 双核交叉验真 · 0 字节外发",
  prov_v1: "原稿（v1）SHA-256",
  prov_v2: "回稿（v2）SHA-256",
  prov_bundle: "红线证据包总哈希 SHA-256",
  prov_copy: "复制存证摘要",
  prov_copied: "已复制三联 SHA-256 存证摘要",
  modal_title: "双稿正文直接粘贴与编辑（仅限本机内存）",
  modal_v1: "原稿（Original v1）正文",
  modal_v2: "回稿（Revised v2）正文",
  modal_cancel: "取消",
  modal_apply: "应用并重新比对",
  pricing_h1: "Kova Diff 定价方案",
  pricing_sub: "本地优先架构免除高昂云端席位费，支持一键直跳结账与断网审阅室离线授权核验。",
  tier_free_cta: "打开红线审阅台",
  sec_h1: "可现场核验的零上传安全架构",
  sec_sub: "所有 .docx 二进制解压、词级红线比对、高危条款扫描与 SHA-256 哈希均在浏览器本机内存中完成，外发字节严格为 0。",
  sec_run_btn: "运行本机零上传与 OOXML 二进制自检",
  footer_zero: "100% 本机内存离线运行 · 0 字节外传 · 律所级保密合规",
  dl_ok_title: "已生成并保存至本机（0 字节上传）",
  parse_err: "文件二进制解析失败：",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Diff — 律所级离线合同红线审阅与 SHA-256 存证台", desc: DICT_ZH.desk_sub },
  "clause-redline": { title: "条款红线矩阵审计 — 100% 本地运行 | Kova Diff", desc: DICT_ZH.desk_sub },
  "word-diff-view": { title: "单栏逐字红线修订视图 — 100% 本地运行 | Kova Diff", desc: DICT_ZH.desk_sub },
  "hash-provenance": { title: "双稿 SHA-256 加密存证 — 100% 本地运行 | Kova Diff", desc: DICT_ZH.desk_sub },
  "redline-export": { title: "合伙人审阅报告与审计表导出 — 100% 本地运行 | Kova Diff", desc: DICT_ZH.desk_sub },
  pricing: { title: "定价方案 | Kova Diff", desc: DICT_ZH.pricing_sub },
  security: { title: "零上传安全架构 | Kova Diff", desc: DICT_ZH.sec_sub },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH, observeDom: false });

function initialModeForRoute(route) {
  if (route === "word-diff-view") return "inline";
  if (route === "redline-export") return "ledger";
  return "sbs";
}

function getSample(sampleId) {
  return ENGINE.LEGAL_SAMPLES.find((s) => s.id === sampleId) || ENGINE.LEGAL_SAMPLES[0];
}

const initLangKey = i18n.isZh() ? "zh" : "en";
const initSample = getSample("saas_msa");

const STATE = {
  workspaceActive: INITIAL_ROUTE !== "home",
  heroEditMode: false,
  sampleId: "saas_msa",
  customLoaded: false,
  titleA: initSample[initLangKey].title_a,
  titleB: initSample[initLangKey].title_b,
  formatA: "PRESET DOCX",
  formatB: "PRESET DOCX",
  docA: initSample[initLangKey].doc_a,
  docB: initSample[initLangKey].doc_b,
  viewMode: initialModeForRoute(INITIAL_ROUTE),
  filter: "all",
  ignoreWhitespace: false,
  ignoreCase: false,
  ignorePunctuation: false,
  syncScroll: true,
  activeChangeIdx: 0,
  result: null,
  modalOpen: false,
  menuOpen: false,
  secAudit: null,
  scrollSyncLock: false,
  highlightProvenance: INITIAL_ROUTE === "hash-provenance",
};

function formatBytes(n) {
  const v = Number(n || 0);
  if (v < 1024) return `${v} B`;
  if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
  return `${(v / (1024 * 1024)).toFixed(2)} MB`;
}

function parentSuiteHref() {
  return BASE === "." ? "../" : "../../";
}

function langSwitchButtonHtml() {
  // Strictly 0 CJK glyphs when lang === 'en' to guarantee zero Chinese bleed in EN mode
  if (i18n.isZh()) {
    return `<button type="button" class="kd-lang-btn" id="btn-lang-switch" data-kova-lang-toggle aria-label="切换为英文界面 (EN)">中文 / EN</button>`;
  }
  return `<button type="button" class="kd-lang-btn" id="btn-lang-switch" data-kova-lang-toggle aria-label="Switch interface language to Chinese (ZH)">EN / ZH</button>`;
}

function renderMasthead() {
  const navItems = [
    { id: "home", label: i18n.t("nav_desk") },
    { id: "clause-redline", label: i18n.t("nav_clauses") },
    { id: "word-diff-view", label: i18n.t("nav_inline") },
    { id: "hash-provenance", label: i18n.t("nav_provenance") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  return `<header class="kd-counsel-bar">
    <div class="kd-counsel-inner">
      <div class="kd-bar-left">
        <a class="kd-parent-link" href="${escHtml(parentSuiteHref())}">${escHtml(i18n.t("parent_back"))}</a>
        <a class="kd-brand-seal" href="${escHtml(routeHref("home", BASE))}">
          ${BRAND_SVG}
          <span>Kova <span class="kd-brand-accent">Diff</span></span>
        </a>
      </div>
      <nav class="kd-bar-nav" aria-label="Workspace Navigation">
        ${navItems
          .map(
            (it) =>
              `<a class="kd-nav-tab" href="${escHtml(routeHref(it.id, BASE))}" ${
                INITIAL_ROUTE === it.id ? 'aria-current="page"' : ""
              }>${escHtml(it.label)}</a>`
          )
          .join("")}
      </nav>
      <div class="kd-bar-right">
        <span class="kd-zero-pill"><span class="kd-zero-dot" aria-hidden="true"></span>${escHtml(i18n.t("zero_pill"))}</span>
        ${langSwitchButtonHtml()}
        <button type="button" class="kd-menu-btn" id="kd-menu-toggle" aria-expanded="${STATE.menuOpen ? "true" : "false"}">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="kd-mobile-nav${STATE.menuOpen ? " open" : ""}" id="kd-mobile-nav">
      ${navItems
        .map(
          (it) =>
            `<a class="kd-nav-tab" href="${escHtml(routeHref(it.id, BASE))}" ${
              INITIAL_ROUTE === it.id ? 'aria-current="page"' : ""
            }>${escHtml(it.label)}</a>`
        )
        .join("")}
    </div>
  </header>`;
}

function getFilteredChanges() {
  const all = (STATE.result && STATE.result.changes) || [];
  if (STATE.filter === "risk") return all.filter((c) => c.isHighRisk);
  if (STATE.filter === "added") return all.filter((c) => c.type === "added" || (c.type === "modified" && c.insPreview));
  if (STATE.filter === "deleted") return all.filter((c) => c.type === "deleted" || (c.type === "modified" && c.delPreview));
  if (STATE.filter === "moved") return all.filter((c) => c.type === "moved");
  return all;
}

function renderRiskBadges(risks) {
  const zh = i18n.isZh();
  return (risks || [])
    .slice(0, 3)
    .map((rk) => {
      const cls = rk.severity === "CRITICAL" ? "kd-badge-crit" : rk.severity === "HIGH" ? "kd-badge-high" : "kd-badge-mod";
      return `<span class="kd-badge ${cls}">${escHtml(zh ? rk.label_zh : rk.label_en)}</span>`;
    })
    .join("");
}

function renderTypeBadge(ch) {
  const zh = i18n.isZh();
  if (ch.type === "deleted") return `<span class="kd-badge kd-badge-del">${zh ? "删除" : "DELETED"}</span>`;
  if (ch.type === "added") return `<span class="kd-badge kd-badge-ins">${zh ? "新增" : "ADDED"}</span>`;
  if (ch.type === "moved") return `<span class="kd-badge kd-badge-move">${zh ? "移动" : "MOVED"} ${escHtml(ch.movedMapping)}</span>`;
  return `<span class="kd-badge kd-badge-mod">${zh ? "修改" : "MODIFIED"}</span>`;
}

function renderEntryMain() {
  const zh = i18n.isZh();
  const res = STATE.result;
  if (!res) return `<main class="kd-workspace-canvas"></main>`;

  const sampleButtons = ENGINE.LEGAL_SAMPLES.map((s) => {
    const active = !STATE.customLoaded && STATE.sampleId === s.id;
    return `<button type="button" class="kd-preset-btn${active ? " active" : ""}" data-hero-sample="${escHtml(s.id)}">
      <span class="kd-preset-code kd-mono">${escHtml(s.code)}</span>
      <span>${escHtml(zh ? s.label_zh : s.label_en)}</span>
    </button>`;
  }).join("");

  const totalChars = Math.max(1, res.stats.delChars + res.stats.insChars);
  const delPct = Math.round((res.stats.delChars / totalChars) * 100);
  const insPct = 100 - delPct;

  const changedFirst = res.rows.filter((r) => r.status !== "unchanged");
  const heroRows = (changedFirst.length >= 2 ? changedFirst : res.rows).slice(0, 2);

  const renderCompactRisk = (risks) => {
    if (!risks || !risks.length) return "";
    const first = renderRiskBadges([risks[0]]);
    const more = risks.length > 1 ? `<span class="kd-risk-more">+${risks.length - 1}</span>` : "";
    return first + more;
  };

  const leftRowsHtml = heroRows.map((r) => {
    const empty = !r.leftHtml;
    const mvPill = r.status === "moved_from" && r.movedInfo ? `<span class="kd-moved-pill">→ ¶${r.movedInfo.toIdx}</span>` : "";
    return `<article class="kd-clause-block clause status-${escHtml(r.status)}${empty ? " is-empty" : ""}">
      <div class="kd-para-num kd-mono">${r.indexA != null ? `¶${r.indexA}` : "·"}</div>
      <div class="kd-para-body">
        ${(mvPill || (r.risks && r.risks.length)) && !empty ? `<div class="kd-para-flags">${mvPill}${renderCompactRisk(r.risks)}</div>` : ""}
        <div class="kd-clause-text">${empty ? `<span class="kd-muted-note">${escHtml(i18n.t("empty_slot_lbl"))}</span>` : r.leftHtml}</div>
      </div>
    </article>`;
  }).join("");

  const rightRowsHtml = heroRows.map((r) => {
    const empty = !r.rightHtml;
    const mvPill = r.status === "moved_to" && r.movedInfo ? `<span class="kd-moved-pill">← ¶${r.movedInfo.fromIdx}</span>` : "";
    return `<article class="kd-clause-block clause status-${escHtml(r.status)}${empty ? " is-empty" : ""}">
      <div class="kd-para-num kd-mono">${r.indexB != null ? `¶${r.indexB}` : "·"}</div>
      <div class="kd-para-body">
        ${(mvPill || (r.risks && r.risks.length)) && !empty ? `<div class="kd-para-flags">${mvPill}${renderCompactRisk(r.risks)}</div>` : ""}
        <div class="kd-clause-text">${empty ? `<span class="kd-muted-note">${escHtml(i18n.t("empty_slot_lbl"))}</span>` : r.rightHtml}</div>
      </div>
    </article>`;
  }).join("");

  return `<main class="kd-hero-workbench">
    <section class="kd-hero-header">
      <div class="kd-hero-title-wrap">
        <h1>${escHtml(i18n.t("desk_h1"))}</h1>
        <p class="kd-hero-sub">${escHtml(i18n.t("desk_sub"))}</p>
      </div>
      <div class="kd-hero-presets" role="group" aria-label="${escHtml(zh ? "合同示例与文件载入" : "Contract samples and file loader")}">
        ${sampleButtons}
        <button type="button" class="kd-util-btn" id="kd-hero-load-a">${escHtml(zh ? "载入 v1" : "Load v1")}</button>
        <button type="button" class="kd-util-btn" id="kd-hero-load-b">${escHtml(zh ? "载入 v2" : "Load v2")}</button>
        <input class="kd-hidden-file" type="file" id="kd-hero-file-a" aria-label="${escHtml(zh ? "载入原稿 v1 合同文件" : "Load original v1 contract file")}" accept=".docx,.pdf,.txt,.md,.html,.htm,.json"/>
        <input class="kd-hidden-file" type="file" id="kd-hero-file-b" aria-label="${escHtml(zh ? "载入修订稿 v2 合同文件" : "Load revised v2 contract file")}" accept=".docx,.pdf,.txt,.md,.html,.htm,.json"/>
      </div>
    </section>

    <section class="kd-app-window" aria-label="${escHtml(zh ? "合同红线双栏审阅视窗" : "Contract Redline Dual-Pane App Window")}">
      <div class="kd-hero-telemetry" aria-label="${escHtml(zh ? "红线变动统计与操作栏" : "Live redline telemetry and actions")}">
        <div class="kd-tele-metrics">
          <span class="kd-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="kd-tele-pill risk"><strong>${res.stats.highRiskCount}</strong> ${escHtml(zh ? "高危" : "Risk")}</span>
          <span class="kd-tele-pill del"><strong>-${res.stats.delChars}</strong></span>
          <span class="kd-tele-pill ins"><strong>+${res.stats.insChars}</strong></span>
          <span class="kd-tele-pill move"><strong>${res.stats.movedCount}</strong> ${escHtml(zh ? "移动" : "Mov")}</span>
          <svg class="kd-diff-meter-svg" viewBox="0 0 120 10" aria-label="${escHtml(zh ? "增删比例条" : "Deletion to insertion ratio")}">
            <rect x="0" y="2" width="120" height="6" rx="3" fill="rgba(255,255,255,0.12)"/>
            <rect x="0" y="2" width="${Math.max(4, Math.round(1.2 * delPct))}" height="6" rx="3" fill="#f87171"/>
            <rect x="${Math.max(4, Math.round(1.2 * delPct))}" y="2" width="${Math.max(4, Math.round(1.2 * insPct))}" height="6" rx="3" fill="#60a5fa"/>
          </svg>
        </div>
        <div class="kd-tele-actions">
          <button type="button" class="kd-win-btn" id="kd-hero-toggle-edit">${escHtml(STATE.heroEditMode ? (zh ? "应用标红" : "Apply Redline") : (zh ? "编辑双稿" : "Edit Drafts"))}</button>
          <button type="button" class="kd-win-btn-primary" id="kd-dl-html">${escHtml(zh ? "导出红线" : "Export Redline")}</button>
          <button type="button" class="kd-win-btn" id="kd-btn-open-workbench">${escHtml(zh ? `全部 ${res.rows.length} 条 →` : `All ${res.rows.length} Clauses →`)}</button>
        </div>
      </div>

      <div class="kd-hero-dual-panes" aria-label="${escHtml(zh ? "左右双栏合同红线对比区" : "Side-by-side contract redline panes")}">
        <div class="kd-hero-pane" id="kd-hero-pane-a">
          <div class="kd-pane-hdr">
            <span class="kd-pane-hdr-name"><code class="kd-pane-code">v1</code> ${escHtml(STATE.titleA)}</span>
            <span class="kd-mono kd-hdr-stat del">${res.paragraphsA} ¶</span>
          </div>
          ${STATE.heroEditMode
            ? `<pre class="kd-hero-editable" id="kd-hero-edit-a" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${escHtml(zh ? "编辑原稿 v1 正文" : "Edit original v1 contract text")}">${escHtml(STATE.docA)}</pre>`
            : `<div class="kd-hero-pane-body">${leftRowsHtml}</div>`
          }
        </div>

        <div class="kd-hero-pane kd-hero-pane-right" id="kd-hero-pane-b">
          <div class="kd-pane-hdr">
            <span class="kd-pane-hdr-name"><code class="kd-pane-code">v2</code> ${escHtml(STATE.titleB)}</span>
            <span class="kd-mono kd-hdr-stat ins">${res.stats.similarityPct}% ${escHtml(zh ? "相似" : "match")}</span>
          </div>
          ${STATE.heroEditMode
            ? `<pre class="kd-hero-editable" id="kd-hero-edit-b" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${escHtml(zh ? "编辑修订稿 v2 正文" : "Edit revised v2 contract text")}">${escHtml(STATE.docB)}</pre>`
            : `<div class="kd-hero-pane-body">${rightRowsHtml}</div>`
          }
        </div>
      </div>
    </section>

    <section class="kd-provenance-strip" id="kd-provenance-strip">
      <div class="kd-prov-head">
        <h2 class="kd-prov-title">
          <span>${escHtml(i18n.t("prov_title"))}</span>
          <span class="kd-badge kd-badge-move kd-mono">${escHtml(i18n.t("prov_verified"))}</span>
        </h2>
        <div class="kd-tele-actions">
          <button type="button" class="kd-util-btn" id="kd-dl-csv">${escHtml(i18n.t("exp_csv"))}</button>
          <button type="button" class="kd-util-btn" id="kd-hero-copy-prov">${escHtml(i18n.t("prov_copy"))}</button>
        </div>
      </div>
      <div class="kd-prov-grid">
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_v1"))}</div>
          <div class="kd-hash-val kd-mono">${escHtml(res.hashes.doc_a_sha256)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_v2"))}</div>
          <div class="kd-hash-val kd-mono">${escHtml(res.hashes.doc_b_sha256)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_bundle"))}</div>
          <div class="kd-hash-val kd-mono">${escHtml(res.hashes.bundle_sha256)}</div>
        </div>
      </div>
    </section>

    ${renderLicensingSection(false)}
  </main>`;
}

function renderWorkbenchMain() {
  const zh = i18n.isZh();
  const res = STATE.result;
  if (!res) return `<main class="kd-workspace-canvas"></main>`;

  const filtered = getFilteredChanges();
  if (STATE.activeChangeIdx >= filtered.length) STATE.activeChangeIdx = Math.max(0, filtered.length - 1);
  const activeChange = filtered[STATE.activeChangeIdx] || null;
  const focusedRowIdx = activeChange ? activeChange.rowIndex : -1;

  const sampleButtons = ENGINE.LEGAL_SAMPLES.map((s) => {
    const active = !STATE.customLoaded && STATE.sampleId === s.id;
    return `<button type="button" class="kd-preset-btn${active ? " active" : ""}" data-sample-id="${escHtml(s.id)}" title="${escHtml(zh ? s.summary_zh : s.summary_en)}">
      <span class="kd-preset-code kd-mono">${escHtml(s.code)}</span>
      <span>${escHtml(zh ? s.label_zh : s.label_en)}</span>
    </button>`;
  }).join("");

  const filterPills = [
    { id: "all", label: i18n.t("filt_all"), count: res.changes.length },
    { id: "risk", label: i18n.t("filt_risk"), count: res.stats.highRiskCount, cls: "pill-risk" },
    { id: "added", label: i18n.t("filt_added"), count: res.changes.filter((c) => c.type === "added" || (c.type === "modified" && c.insPreview)).length },
    { id: "deleted", label: i18n.t("filt_deleted"), count: res.changes.filter((c) => c.type === "deleted" || (c.type === "modified" && c.delPreview)).length },
    { id: "moved", label: i18n.t("filt_moved"), count: res.changes.filter((c) => c.type === "moved").length },
  ];

  const changeListHtml = filtered.length
    ? filtered
        .map((ch, idx) => {
          const isActive = idx === STATE.activeChangeIdx;
          return `<button type="button" class="kd-change-card type-${escHtml(ch.type)}${isActive ? " active" : ""}" data-change-idx="${idx}" data-row-index="${ch.rowIndex}" data-change-id="${escHtml(ch.id)}">
            <div class="kd-card-top">
              <span class="kd-card-clause">${escHtml(ch.clauseRef)}</span>
              <span class="kd-card-id kd-mono">${escHtml(ch.id.toUpperCase())}</span>
            </div>
            <div class="kd-card-tags">${renderTypeBadge(ch)}${renderRiskBadges(ch.risks)}</div>
            <div class="kd-card-diff">
              ${ch.delPreview ? `<span class="kd-snip-del">- ${escHtml(ch.delPreview)}</span>` : ""}
              ${ch.insPreview ? `<span class="kd-snip-ins">+ ${escHtml(ch.insPreview)}</span>` : ""}
            </div>
          </button>`;
        })
        .join("")
    : `<div style="padding:18px;font-size:13px;color:var(--kd-ink-3);text-align:center;">${escHtml(i18n.t("no_changes_filter"))}</div>`;

  let stageViewportHtml = "";
  if (STATE.viewMode === "sbs") {
    const leftBlocks = res.rows
      .map((r) => {
        const empty = !r.leftHtml;
        const focused = r.rowIndex === focusedRowIdx;
        const mvPill =
          r.status === "moved_from" && r.movedInfo
            ? `<span class="kd-moved-pill">MOVED → ¶${r.movedInfo.toIdx}</span>`
            : "";
        return `<article class="kd-clause-block status-${escHtml(r.status)}${empty ? " is-empty" : ""}${focused ? " is-focused" : ""}" data-side="left" data-row-index="${r.rowIndex}" ${r.changeId ? `data-change-id="${escHtml(r.changeId)}"` : ""}>
          <div class="kd-para-num kd-mono">${r.indexA != null ? `¶${r.indexA}` : "·"}</div>
          <div class="kd-para-body">
            ${(mvPill || (r.risks && r.risks.length)) && !empty ? `<div class="kd-para-flags">${mvPill}${renderRiskBadges(r.risks)}</div>` : ""}
            <div>${empty ? `<span style="font-family:var(--kd-font-sans);font-size:12px;color:var(--kd-ink-3);">${escHtml(i18n.t("empty_slot_lbl"))}</span>` : r.leftHtml}</div>
          </div>
        </article>`;
      })
      .join("");

    const rightBlocks = res.rows
      .map((r) => {
        const empty = !r.rightHtml;
        const focused = r.rowIndex === focusedRowIdx;
        const mvPill =
          r.status === "moved_to" && r.movedInfo
            ? `<span class="kd-moved-pill">MOVED FROM ¶${r.movedInfo.fromIdx}</span>`
            : "";
        return `<article class="kd-clause-block status-${escHtml(r.status)}${empty ? " is-empty" : ""}${focused ? " is-focused" : ""}" data-side="right" data-row-index="${r.rowIndex}" ${r.changeId ? `data-change-id="${escHtml(r.changeId)}"` : ""}>
          <div class="kd-para-num kd-mono">${r.indexB != null ? `¶${r.indexB}` : "·"}</div>
          <div class="kd-para-body">
            ${(mvPill || (r.risks && r.risks.length)) && !empty ? `<div class="kd-para-flags">${mvPill}${renderRiskBadges(r.risks)}</div>` : ""}
            <div>${empty ? `<span style="font-family:var(--kd-font-sans);font-size:12px;color:var(--kd-ink-3);">${escHtml(i18n.t("empty_slot_lbl"))}</span>` : r.rightHtml}</div>
          </div>
        </article>`;
      })
      .join("");

    stageViewportHtml = `<div class="kd-sbs-headers">
      <div class="kd-pane-hdr">
        <span class="kd-pane-hdr-name">v1 · ${escHtml(STATE.titleA)}</span>
        <span class="kd-mono" style="font-size:11.5px;color:var(--kd-del-ink);">${res.paragraphsA} ¶</span>
      </div>
      <div class="kd-pane-hdr">
        <span class="kd-pane-hdr-name">v2 · ${escHtml(STATE.titleB)}</span>
        <span class="kd-mono" style="font-size:11.5px;color:var(--kd-ins-ink);">${res.paragraphsB} ¶</span>
      </div>
    </div>
    <div class="kd-sbs-scroll-shell">
      <div class="kd-paper-pane" id="kd-pane-left" data-mobile-title="${escHtml("v1 · " + STATE.titleA)}" aria-label="Original Document Pane">${leftBlocks}</div>
      <div class="kd-paper-pane" id="kd-pane-right" data-mobile-title="${escHtml("v2 · " + STATE.titleB)}" aria-label="Revised Document Pane">${rightBlocks}</div>
    </div>`;
  } else if (STATE.viewMode === "inline") {
    const inlineBlocks = res.rows
      .map((r) => {
        const focused = r.rowIndex === focusedRowIdx;
        const numLbl = r.indexB != null ? `¶${r.indexB}` : r.indexA != null ? `¶${r.indexA}` : "·";
        return `<article class="kd-clause-block status-${escHtml(r.status)}${focused ? " is-focused" : ""}" data-side="inline" data-row-index="${r.rowIndex}" ${r.changeId ? `data-change-id="${escHtml(r.changeId)}"` : ""}>
          <div class="kd-para-num kd-mono">${escHtml(numLbl)}</div>
          <div class="kd-para-body">
            ${r.risks && r.risks.length ? `<div class="kd-para-flags">${renderRiskBadges(r.risks)}</div>` : ""}
            <div>${r.inlineHtml}</div>
          </div>
        </article>`;
      })
      .join("");

    stageViewportHtml = `<div class="kd-inline-sheet" id="kd-pane-inline">
      <div class="kd-inline-paper">
        <div class="kd-inline-header">
          <div class="kd-inline-title">${escHtml(STATE.titleA)} → ${escHtml(STATE.titleB)}</div>
          <div class="kd-inline-legend">
            <span class="kd-del">${escHtml(i18n.t("legend_del"))}</span>
            <span class="kd-ins">${escHtml(i18n.t("legend_ins"))}</span>
            <span class="kd-moved-pill">${escHtml(i18n.t("legend_move"))}</span>
          </div>
        </div>
        ${inlineBlocks}
      </div>
    </div>`;
  } else {
    const ledgerRows = res.changes
      .map((ch, idx) => {
        const isFocused = ch.rowIndex === focusedRowIdx;
        return `<tr class="kd-ledger-row${isFocused ? " is-focused" : ""}" data-ledger-row="${ch.rowIndex}" data-change-idx="${idx}">
          <td class="kd-mono">${escHtml(ch.id.toUpperCase())}</td>
          <td><strong>${escHtml(ch.clauseRef)}</strong></td>
          <td>${renderTypeBadge(ch)}</td>
          <td>${renderRiskBadges(ch.risks) || `<span class="kd-badge kd-badge-mod">${escHtml(ch.severity)}</span>`}</td>
          <td>${ch.delPreview ? `<span class="kd-del">${escHtml(ch.delPreview)}</span>` : "—"}</td>
          <td>${ch.insPreview ? `<span class="kd-ins">${escHtml(ch.insPreview)}</span>` : "—"}</td>
        </tr>`;
      })
      .join("");
    stageViewportHtml = `<div class="kd-ledger-wrap" id="kd-pane-ledger">
      <table class="kd-ledger-table">
        <thead><tr>
          <th>${escHtml(i18n.t("col_id"))}</th>
          <th>${escHtml(i18n.t("col_clause"))}</th>
          <th>${escHtml(i18n.t("col_type"))}</th>
          <th>${escHtml(i18n.t("col_risk"))}</th>
          <th>${escHtml(i18n.t("col_orig"))}</th>
          <th>${escHtml(i18n.t("col_rev"))}</th>
        </tr></thead>
        <tbody>${ledgerRows}</tbody>
      </table>
    </div>`;
  }

  return `<main class="kd-workspace-canvas">
    <section class="kd-dossier-header">
      <div class="kd-dossier-title-group">
        <h1>${escHtml(i18n.t("desk_h1"))}</h1>
        <p class="kd-dossier-sub">${escHtml(i18n.t("desk_sub"))}</p>
      </div>
      <div class="kd-sample-strip" role="group" aria-label="Contract Presets">
        ${sampleButtons}
        <button type="button" class="kd-util-btn" id="kd-btn-swap">${escHtml(i18n.t("btn_swap"))}</button>
        <button type="button" class="kd-util-btn" id="kd-btn-open-editor">${escHtml(i18n.t("btn_edit"))}</button>
      </div>
    </section>

    <section class="kd-intake-pair" aria-label="Dual Document File Dropzones">
      <div class="kd-doc-slot slot-v1" id="kd-drop-a" data-slot="a">
        <div class="kd-slot-meta">
          <div class="kd-slot-kicker">
            <span class="kd-slot-v1-dot" aria-hidden="true"></span>
            <span>${escHtml(i18n.t("slot_v1_kicker"))}</span>
            <span class="kd-fmt-chip kd-mono">${escHtml(STATE.formatA)}</span>
          </div>
          <div class="kd-slot-filename" id="kd-name-a">${escHtml(STATE.titleA)}</div>
          <div class="kd-slot-stats kd-mono">
            <span>${escHtml(formatBytes(res.bytesA))}</span>
            <span>${res.paragraphsA} ¶</span>
            <span>SHA ${escHtml(res.hashes.doc_a_sha256.slice(0, 12))}</span>
          </div>
        </div>
        <div class="kd-slot-actions">
          <label class="kd-file-trigger" for="kd-file-a">${escHtml(i18n.t("slot_choose"))}</label>
          <input class="kd-hidden-file" type="file" id="kd-file-a" aria-label="${escHtml(i18n.t("slot_v1_kicker"))}" accept=".docx,.pdf,.txt,.md,.html,.htm,.json"/>
        </div>
      </div>

      <div class="kd-doc-slot slot-v2" id="kd-drop-b" data-slot="b">
        <div class="kd-slot-meta">
          <div class="kd-slot-kicker">
            <span class="kd-slot-v2-dot" aria-hidden="true"></span>
            <span>${escHtml(i18n.t("slot_v2_kicker"))}</span>
            <span class="kd-fmt-chip kd-mono">${escHtml(STATE.formatB)}</span>
          </div>
          <div class="kd-slot-filename" id="kd-name-b">${escHtml(STATE.titleB)}</div>
          <div class="kd-slot-stats kd-mono">
            <span>${escHtml(formatBytes(res.bytesB))}</span>
            <span>${res.paragraphsB} ¶</span>
            <span>SHA ${escHtml(res.hashes.doc_b_sha256.slice(0, 12))}</span>
          </div>
        </div>
        <div class="kd-slot-actions">
          <label class="kd-file-trigger" for="kd-file-b">${escHtml(i18n.t("slot_choose"))}</label>
          <input class="kd-hidden-file" type="file" id="kd-file-b" aria-label="${escHtml(i18n.t("slot_v2_kicker"))}" accept=".docx,.pdf,.txt,.md,.html,.htm,.json"/>
        </div>
      </div>
    </section>

    <section class="kd-control-ribbon" aria-label="Comparison Controls">
      <div class="kd-mode-switch" role="tablist" aria-label="Diff View Mode">
        <button type="button" role="tab" aria-selected="${STATE.viewMode === "sbs"}" class="kd-mode-btn${STATE.viewMode === "sbs" ? " active" : ""}" data-view-mode="sbs">${escHtml(i18n.t("mode_sbs"))}</button>
        <button type="button" role="tab" aria-selected="${STATE.viewMode === "inline"}" class="kd-mode-btn${STATE.viewMode === "inline" ? " active" : ""}" data-view-mode="inline">${escHtml(i18n.t("mode_inline"))}</button>
        <button type="button" role="tab" aria-selected="${STATE.viewMode === "ledger"}" class="kd-mode-btn${STATE.viewMode === "ledger" ? " active" : ""}" data-view-mode="ledger">${escHtml(i18n.t("mode_ledger"))}</button>
      </div>

      <div class="kd-toggle-group">
        <label class="kd-check-pill"><input type="checkbox" id="kd-opt-ws" aria-label="${escHtml(i18n.t("opt_ws"))}" ${STATE.ignoreWhitespace ? "checked" : ""}/><span>${escHtml(i18n.t("opt_ws"))}</span></label>
        <label class="kd-check-pill"><input type="checkbox" id="kd-opt-case" aria-label="${escHtml(i18n.t("opt_case"))}" ${STATE.ignoreCase ? "checked" : ""}/><span>${escHtml(i18n.t("opt_case"))}</span></label>
        <label class="kd-check-pill"><input type="checkbox" id="kd-opt-punct" aria-label="${escHtml(i18n.t("opt_punct"))}" ${STATE.ignorePunctuation ? "checked" : ""}/><span>${escHtml(i18n.t("opt_punct"))}</span></label>
        <label class="kd-check-pill"><input type="checkbox" id="kd-opt-sync" aria-label="${escHtml(i18n.t("opt_sync"))}" ${STATE.syncScroll ? "checked" : ""}/><span>${escHtml(i18n.t("opt_sync"))}</span></label>
      </div>

      <div class="kd-stepper-export">
        <div class="kd-stepper">
          <button type="button" class="kd-step-btn" id="kd-prev-chg" title="Shortcut: K">↑ ${escHtml(i18n.t("btn_prev"))}</button>
          <span class="kd-step-counter kd-mono" id="kd-chg-counter">${filtered.length ? `${STATE.activeChangeIdx + 1} / ${filtered.length}` : "0 / 0"}</span>
          <button type="button" class="kd-step-btn" id="kd-next-chg" title="Shortcut: J">${escHtml(i18n.t("btn_next"))} ↓</button>
        </div>

        <div class="kd-export-group">
          <button type="button" class="kd-btn-primary" id="kd-dl-html">${escHtml(i18n.t("exp_html"))}</button>
          <button type="button" class="kd-btn-secondary" id="kd-dl-csv">${escHtml(i18n.t("exp_csv"))}</button>
          <button type="button" class="kd-btn-secondary" id="kd-dl-diff">${escHtml(i18n.t("exp_diff"))}</button>
          <button type="button" class="kd-btn-secondary" id="kd-btn-print">${escHtml(i18n.t("exp_print"))}</button>
        </div>
      </div>
    </section>

    <section class="kd-radar-band" aria-label="Legal Risk Radar Telemetry">
      <button type="button" class="kd-radar-card${res.stats.highRiskCount > 0 ? " risk-hot" : ""}" data-radar-filter="risk">
        <div>
          <div class="kd-radar-lbl">${escHtml(i18n.t("radar_risk"))}</div>
          <div class="kd-radar-sub">${escHtml(i18n.t("radar_risk_sub"))}</div>
        </div>
        <div class="kd-radar-val kd-mono" id="kd-stat-highrisk">${res.stats.highRiskCount}</div>
      </button>
      <button type="button" class="kd-radar-card del-card" data-radar-filter="deleted">
        <div>
          <div class="kd-radar-lbl">${escHtml(i18n.t("radar_del"))}</div>
          <div class="kd-radar-sub">${escHtml(i18n.t("radar_del_sub"))}</div>
        </div>
        <div class="kd-radar-val kd-mono" id="kd-stat-del">-${res.stats.delChars}</div>
      </button>
      <button type="button" class="kd-radar-card ins-card" data-radar-filter="added">
        <div>
          <div class="kd-radar-lbl">${escHtml(i18n.t("radar_ins"))}</div>
          <div class="kd-radar-sub">${escHtml(i18n.t("radar_ins_sub"))}</div>
        </div>
        <div class="kd-radar-val kd-mono" id="kd-stat-ins">+${res.stats.insChars}</div>
      </button>
      <button type="button" class="kd-radar-card move-card" data-radar-filter="moved">
        <div>
          <div class="kd-radar-lbl">${escHtml(i18n.t("radar_move"))}</div>
          <div class="kd-radar-sub">${escHtml(i18n.t("radar_move_sub"))}</div>
        </div>
        <div class="kd-radar-val kd-mono" id="kd-stat-moved">${res.stats.movedCount}</div>
      </button>
      <button type="button" class="kd-radar-card" data-radar-filter="all">
        <div>
          <div class="kd-radar-lbl">${escHtml(i18n.t("radar_sim"))}</div>
          <div class="kd-radar-sub">${escHtml(i18n.t("radar_sim_sub"))}</div>
        </div>
        <div class="kd-radar-val kd-mono" id="kd-stat-sim">${res.stats.similarityPct}%</div>
      </button>
    </section>

    <section class="kd-redline-stage" aria-label="Contract Redline Review Area">
      <aside class="kd-change-rail" aria-label="Clause Change Navigator">
        <div class="kd-rail-head">
          <div class="kd-rail-title-row">
            <h2 class="kd-rail-title">${escHtml(i18n.t("rail_title"))}</h2>
            <span class="kd-rail-count kd-mono">${filtered.length} / ${res.changes.length}</span>
          </div>
          <div class="kd-filter-pills">
            ${filterPills
              .map(
                (fp) =>
                  `<button type="button" class="kd-filter-pill ${fp.cls || ""}${STATE.filter === fp.id ? " active" : ""}" data-filter="${fp.id}">${escHtml(fp.label)} (${fp.count})</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="kd-change-list" id="kd-change-list">${changeListHtml}</div>
      </aside>

      <div class="kd-paper-viewport" id="kd-paper-viewport">${stageViewportHtml}</div>
    </section>

    <section class="kd-provenance-strip" id="kd-provenance-strip" ${STATE.highlightProvenance ? 'style="box-shadow:0 0 0 2px var(--kd-navy);"' : ""}>
      <div class="kd-prov-head">
        <h2 class="kd-prov-title">
          <span>${escHtml(i18n.t("prov_title"))}</span>
          <span class="kd-badge kd-badge-move kd-mono">${escHtml(i18n.t("prov_verified"))}</span>
        </h2>
        <button type="button" class="kd-util-btn" id="kd-copy-prov">${escHtml(i18n.t("prov_copy"))}</button>
      </div>
      <div class="kd-prov-grid">
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_v1"))}</div>
          <div class="kd-hash-val kd-mono" id="kd-hash-a">${escHtml(res.hashes.doc_a_sha256)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_v2"))}</div>
          <div class="kd-hash-val kd-mono" id="kd-hash-b">${escHtml(res.hashes.doc_b_sha256)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(i18n.t("prov_bundle"))}</div>
          <div class="kd-hash-val kd-mono" id="kd-hash-bundle">${escHtml(res.hashes.bundle_sha256)}</div>
        </div>
      </div>
    </section>

    ${renderLicensingSection(false)}
  </main>`;
}

function renderLicensingSection(isStandalonePricingPage) {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cards = TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isTeam = idx >= 2;
    const name = zh ? tier.name_zh : tier.name_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    const ctaHtml = isFree
      ? `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
      : renderCheckoutCta({
          lang,
          tierRole: isTeam ? "team" : "pro",
          creemUrl: isTeam ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: isTeam  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
          afdianUrl: CHECKOUT.cn_afdian,
          primaryClass: tier.featured ? "btn-primary" : "btn-secondary",
          labelEn: isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
          labelZh: isTeam ? "开通团队通行证（微信 / 支付宝）" : "开通专业版（微信 / 支付宝）",
        });

    return `<article class="kd-tier-card${tier.featured ? " featured" : ""}">
      <div>
        <span class="kd-tier-tag">${escHtml(tag)}</span>
        <h3 class="kd-tier-name">${escHtml(name)}</h3>
        <span class="kd-tier-price">$${escHtml(String(tier.price_usd))}</span>
        <span class="kd-tier-unit">${escHtml(unit)}</span>
      </div>
      <ul class="kd-tier-list">${feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
      ${ctaHtml}
    </article>`;
  }).join("");

  const HeadingTag = isStandalonePricingPage ? "h1" : "h2";
  return `<section class="kd-licensing-band" id="pricing-band">
    <div class="kd-pricing-header">
      <div>
        <${HeadingTag}>${escHtml(i18n.t("pricing_h1"))}</${HeadingTag}>
        <p>${escHtml(i18n.t("pricing_sub"))}</p>
      </div>
      ${!isStandalonePricingPage ? `<a class="kd-util-btn" href="${escHtml(routeHref("pricing", BASE))}">${escHtml(zh ? "离线授权激活与完整对比 →" : "License Activation & Full Pricing →")}</a>` : ""}
    </div>
    <div class="kd-tiers-grid">${cards}</div>
    ${isStandalonePricingPage ? renderLicenseActivatorHtml({ lang, productName: "Kova Diff" }) : ""}
  </section>`;
}

function renderSecurityMain() {
  const zh = i18n.isZh();
  const audit = STATE.secAudit;
  const auditHtml = audit
    ? `<div class="kd-audit-results">
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(zh ? "验证结论" : "Verification Verdict")}</div>
          <div class="kd-hash-val kd-mono" style="color:var(--kd-move-ink);font-weight:700;">${escHtml(audit.verdict)} · 0 B UPLOADED</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(zh ? "耗时与双核 SHA-256 交叉一致" : "Latency & Dual-Core SHA-256 Match")}</div>
          <div class="kd-hash-val kd-mono">${audit.elapsedMs} ms · cross_verified=${String(audit.crossVerified)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">WebCrypto SHA-256 Probe</div>
          <div class="kd-hash-val kd-mono">${escHtml(audit.probeSha256)}</div>
        </div>
        <div class="kd-hash-box">
          <div class="kd-hash-lbl">${escHtml(zh ? "本地 ZIP/OOXML 二进制解析自测" : "Local ZIP/OOXML Binary Parse Probe")}</div>
          <div class="kd-hash-val kd-mono">${escHtml(audit.docxProbeStatus)}</div>
        </div>
      </div>`
    : "";

  return `<main class="kd-workspace-canvas">
    <section class="kd-pricing-header">
      <div>
        <h1>${escHtml(i18n.t("sec_h1"))}</h1>
        <p>${escHtml(i18n.t("sec_sub"))}</p>
      </div>
      <span class="kd-zero-pill"><span class="kd-zero-dot" aria-hidden="true"></span>${escHtml(i18n.t("zero_pill"))}</span>
    </section>

    <section class="kd-sec-grid">
      <article class="kd-sec-card">
        <h3>${escHtml(zh ? "1. 零网络外发沙箱" : "1. Zero-Upload Browser RAM Sandbox")}</h3>
        <p>${escHtml(zh ? "打开 DevTools Network 面板并拖入机密 .docx / .pdf 合同：不会发出任何 XHR、Fetch 或 Beacon 请求。" : "Open DevTools Network tab while dropping confidential .docx or .pdf contracts: zero XHR, Fetch, or Beacon bytes ever leave your machine.")}</p>
      </article>
      <article class="kd-sec-card">
        <h3>${escHtml(zh ? "2. 原生 ArrayBuffer OOXML 解压" : "2. Native ArrayBuffer OOXML Unzip")}</h3>
        <p>${escHtml(zh ? "直接读取二进制 ZIP 中央目录与 DecompressionStream('deflate-raw') 解析 word/document.xml，无任何远程转换服务。" : "Reads ZIP Central Directory and inflates word/document.xml locally via native DecompressionStream('deflate-raw') with zero cloud converters.")}</p>
      </article>
      <article class="kd-sec-card">
        <h3>${escHtml(zh ? "3. 双核 SHA-256 不可抵赖存证" : "3. Cross-Verified SHA-256 Provenance")}</h3>
        <p>${escHtml(zh ? "每份红线报告同步输出 WebCrypto 与纯 JS 交叉核验的原稿、回稿与证据包 SHA-256 指纹，满足律所归档留痕。" : "Every redline report embeds WebCrypto + pure-JS cross-checked SHA-256 hashes for v1, v2, and the unified diff bundle.")}</p>
      </article>
    </section>

    <section class="kd-audit-panel">
      <button type="button" class="kd-btn-primary" id="kd-btn-sec-audit">${escHtml(i18n.t("sec_run_btn"))}</button>
      ${auditHtml}
    </section>
  </main>`;
}

function renderColophon() {
  const zh = i18n.isZh();
  const suiteRoot = parentSuiteHref();
  return `<footer class="kd-colophon">
    <div class="kd-colophon-inner">
      <div class="kd-colophon-links">
        <strong>Kova Diff</strong>
        <span>·</span>
        <a href="${escHtml(suiteRoot)}">${escHtml(zh ? "Kova 全家桶" : "Kova Suite")}</a>
        <a href="${escHtml(suiteRoot + "pdf/index.html")}">Kova PDF</a>
        <a href="${escHtml(suiteRoot + "cut/index.html")}">Kova Cut</a>
        <a href="${escHtml(suiteRoot + "paper/index.html")}">Kova Paper</a>
        <span>·</span>
        <span>${escHtml(i18n.t("footer_zero"))}</span>
      </div>
      <div class="kd-colophon-links">
        <a href="${escHtml(routeHref("home", BASE))}">${escHtml(i18n.t("nav_desk"))}</a>
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
    </div>
  </footer>`;
}

function renderEditModal() {
  if (!STATE.modalOpen) return "";
  return `<div class="kd-modal-backdrop" id="kd-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="kd-modal-title">
    <div class="kd-modal-sheet">
      <div class="kd-modal-hdr">
        <h2 id="kd-modal-title">${escHtml(i18n.t("modal_title"))}</h2>
        <button type="button" class="kd-util-btn" id="kd-modal-close">✕</button>
      </div>
      <div class="kd-modal-body">
        <div class="kd-modal-col">
          <label for="kd-edit-a">${escHtml(i18n.t("modal_v1"))}</label>
          <textarea class="kd-modal-editor" id="kd-edit-a" aria-label="${escHtml(i18n.t("modal_v1"))}">${escHtml(STATE.docA)}</textarea>
        </div>
        <div class="kd-modal-col">
          <label for="kd-edit-b">${escHtml(i18n.t("modal_v2"))}</label>
          <textarea class="kd-modal-editor" id="kd-edit-b" aria-label="${escHtml(i18n.t("modal_v2"))}">${escHtml(STATE.docB)}</textarea>
        </div>
      </div>
      <div class="kd-modal-ftr">
        <button type="button" class="kd-btn-secondary" id="kd-modal-cancel">${escHtml(i18n.t("modal_cancel"))}</button>
        <button type="button" class="kd-btn-primary" id="kd-modal-apply">${escHtml(i18n.t("modal_apply"))}</button>
      </div>
    </div>
  </div>`;
}

// ============================================================================
// Verified Disk Download (DOM-attached <a> + 15,000ms URL.revokeObjectURL + Toast)
// ============================================================================
function showToast(title, detail) {
  const dock = document.getElementById("kd-export-toast");
  if (!dock) return;
  const item = document.createElement("div");
  item.className = "kd-toast-item";
  item.innerHTML = `<div class="kd-toast-title">${escHtml(title)}</div><div class="kd-mono" style="font-size:11.5px;color:var(--kd-ink-2);">${escHtml(detail)}</div>`;
  dock.innerHTML = "";
  dock.appendChild(item);
  setTimeout(() => {
    if (item.parentElement === dock) item.remove();
  }, 6500);
}

function triggerVerifiedDownload(content, mimeType, fileName, hashHex) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.setAttribute("data-kova-download", fileName);
  a.style.position = "fixed";
  a.style.left = "-9999px";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 15000);
  showToast(
    i18n.t("dl_ok_title"),
    `${fileName} · ${formatBytes(blob.size)} · SHA ${String(hashHex || "").slice(0, 12)}`
  );
}

// ============================================================================
// Synchronized Side-by-Side Row Alignment & Scroll Coupling
// ============================================================================
function equalizeSideBySideRows() {
  if (STATE.viewMode !== "sbs") return;
  const leftPane = document.getElementById("kd-pane-left");
  const rightPane = document.getElementById("kd-pane-right");
  if (!leftPane || !rightPane) return;
  const leftRows = leftPane.querySelectorAll(".kd-clause-block");
  const rightRows = rightPane.querySelectorAll(".kd-clause-block");
  const len = Math.min(leftRows.length, rightRows.length);
  for (let i = 0; i < len; i++) {
    leftRows[i].style.minHeight = "";
    rightRows[i].style.minHeight = "";
  }
  if (window.innerWidth <= 960) return;
  for (let i = 0; i < len; i++) {
    const h = Math.max(leftRows[i].offsetHeight, rightRows[i].offsetHeight);
    if (h > 0) {
      leftRows[i].style.minHeight = `${h}px`;
      rightRows[i].style.minHeight = `${h}px`;
    }
  }
}

function scrollToFocusedRow(rowIndex) {
  if (rowIndex < 0) return;
  const targets = document.querySelectorAll(`[data-row-index="${rowIndex}"].kd-clause-block, tr[data-ledger-row="${rowIndex}"]`);
  targets.forEach((el) => {
    if (typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

async function handleFileLoad(slot, file) {
  if (!file) return;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const parsed = await ENGINE.parseDocumentBuffer(arrayBuffer, file.name);
    STATE.customLoaded = true;
    if (parsed.format === "JSON_PAIR" && parsed.pairedRevisionText !== undefined) {
      STATE.titleA = parsed.pairedTitleA || file.name + " (v1)";
      STATE.titleB = parsed.pairedTitleB || file.name + " (v2)";
      STATE.formatA = "JSON PAIR";
      STATE.formatB = "JSON PAIR";
      STATE.docA = parsed.text;
      STATE.docB = parsed.pairedRevisionText;
    } else if (slot === "a") {
      STATE.titleA = file.name;
      STATE.formatA = parsed.format.replace(/_/g, " ");
      STATE.docA = parsed.text || "";
    } else {
      STATE.titleB = file.name;
      STATE.formatB = parsed.format.replace(/_/g, " ");
      STATE.docB = parsed.text || "";
    }
    STATE.activeChangeIdx = 0;
    await recomputeAndRender();
    showToast(
      i18n.isZh() ? "已离线解析本地文档" : "Parsed document locally in RAM",
      `${file.name} · ${parsed.format} · ${formatBytes(parsed.bytes)} · ${parsed.paragraphsCount} ¶`
    );
  } catch (err) {
    showToast(i18n.t("parse_err"), String(err && err.message ? err.message : err));
  }
}

let _recomputeSeq = 0;
async function recomputeAndRender() {
  const seq = ++_recomputeSeq;
  if (INITIAL_ROUTE !== "pricing" && INITIAL_ROUTE !== "security") {
    const res = await ENGINE.compareDocuments(STATE.docA, STATE.docB, {
      titleA: STATE.titleA,
      titleB: STATE.titleB,
      ignoreWhitespace: STATE.ignoreWhitespace,
      ignoreCase: STATE.ignoreCase,
      ignorePunctuation: STATE.ignorePunctuation,
    });
    if (seq !== _recomputeSeq) return;
    STATE.result = res;
  }
  if (seq !== _recomputeSeq) return;
  renderApp();
}

function bindWorkbenchEvents() {
  // Preset contract selector
  document.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const sid = btn.getAttribute("data-sample-id");
      const s = getSample(sid);
      const lk = i18n.isZh() ? "zh" : "en";
      STATE.sampleId = s.id;
      STATE.customLoaded = false;
      STATE.titleA = s[lk].title_a;
      STATE.titleB = s[lk].title_b;
      STATE.formatA = "PRESET DOCX";
      STATE.formatB = "PRESET DOCX";
      STATE.docA = s[lk].doc_a;
      STATE.docB = s[lk].doc_b;
      STATE.filter = "all";
      STATE.activeChangeIdx = 0;
      await recomputeAndRender();
    });
  });

  // Swap v1 <-> v2
  document.getElementById("kd-btn-swap")?.addEventListener("click", async () => {
    [STATE.titleA, STATE.titleB] = [STATE.titleB, STATE.titleA];
    [STATE.formatA, STATE.formatB] = [STATE.formatB, STATE.formatA];
    [STATE.docA, STATE.docB] = [STATE.docB, STATE.docA];
    STATE.activeChangeIdx = 0;
    await recomputeAndRender();
  });

  // On-demand paste/edit modal
  document.getElementById("kd-btn-open-editor")?.addEventListener("click", () => {
    STATE.modalOpen = true;
    renderApp();
  });
  const closeModal = () => {
    STATE.modalOpen = false;
    renderApp();
  };
  document.getElementById("kd-modal-close")?.addEventListener("click", closeModal);
  document.getElementById("kd-modal-cancel")?.addEventListener("click", closeModal);
  document.getElementById("kd-modal-backdrop")?.addEventListener("click", (ev) => {
    if (ev.target && ev.target.id === "kd-modal-backdrop") closeModal();
  });
  document.getElementById("kd-modal-apply")?.addEventListener("click", async () => {
    const aEl = document.getElementById("kd-edit-a");
    const bEl = document.getElementById("kd-edit-b");
    if (aEl && bEl) {
      STATE.customLoaded = true;
      STATE.docA = aEl.value;
      STATE.docB = bEl.value;
      STATE.formatA = "MANUAL TEXT";
      STATE.formatB = "MANUAL TEXT";
      STATE.activeChangeIdx = 0;
    }
    STATE.modalOpen = false;
    await recomputeAndRender();
  });

  // File inputs + drag/drop trays
  document.getElementById("kd-file-a")?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) handleFileLoad("a", f);
  });
  document.getElementById("kd-file-b")?.addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) handleFileLoad("b", f);
  });
  ["kd-drop-a", "kd-drop-b"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const slot = el.getAttribute("data-slot");
    el.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      el.classList.add("drag-over");
    });
    el.addEventListener("dragleave", () => el.classList.remove("drag-over"));
    el.addEventListener("drop", (ev) => {
      ev.preventDefault();
      el.classList.remove("drag-over");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) handleFileLoad(slot, f);
    });
  });

  // View mode tabs
  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.viewMode = btn.getAttribute("data-view-mode") || "sbs";
      renderApp();
    });
  });

  // Filter toggles
  document.getElementById("kd-opt-ws")?.addEventListener("change", async (ev) => {
    STATE.ignoreWhitespace = Boolean(ev.target.checked);
    await recomputeAndRender();
  });
  document.getElementById("kd-opt-case")?.addEventListener("change", async (ev) => {
    STATE.ignoreCase = Boolean(ev.target.checked);
    await recomputeAndRender();
  });
  document.getElementById("kd-opt-punct")?.addEventListener("change", async (ev) => {
    STATE.ignorePunctuation = Boolean(ev.target.checked);
    await recomputeAndRender();
  });
  document.getElementById("kd-opt-sync")?.addEventListener("change", (ev) => {
    STATE.syncScroll = Boolean(ev.target.checked);
  });

  // Radar & Outline filters
  document.querySelectorAll("[data-filter], [data-radar-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.getAttribute("data-filter") || btn.getAttribute("data-radar-filter") || "all";
      STATE.filter = f;
      STATE.activeChangeIdx = 0;
      renderApp();
      const filtered = getFilteredChanges();
      if (filtered[0]) scrollToFocusedRow(filtered[0].rowIndex);
    });
  });

  // Change list jump navigation
  document.querySelectorAll("[data-change-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-change-idx") || 0);
      const rowIdx = Number(btn.getAttribute("data-row-index") ?? btn.getAttribute("data-ledger-row") ?? -1);
      STATE.activeChangeIdx = idx;
      renderApp();
      if (rowIdx >= 0) scrollToFocusedRow(rowIdx);
    });
  });

  const stepChange = (delta) => {
    const filtered = getFilteredChanges();
    if (!filtered.length) return;
    STATE.activeChangeIdx = (STATE.activeChangeIdx + delta + filtered.length) % filtered.length;
    const target = filtered[STATE.activeChangeIdx];
    renderApp();
    if (target) scrollToFocusedRow(target.rowIndex);
  };
  document.getElementById("kd-prev-chg")?.addEventListener("click", () => stepChange(-1));
  document.getElementById("kd-next-chg")?.addEventListener("click", () => stepChange(1));

  // Real disk downloads (15,000ms delayed revokeObjectURL)
  document.getElementById("kd-dl-html")?.addEventListener("click", () => {
    if (!STATE.result) return;
    const html = ENGINE.buildStandaloneHtmlReport(STATE.result, i18n.getLang());
    triggerVerifiedDownload(html, "text/html;charset=utf-8", "kova_diff_redline_report.html", STATE.result.hashes.bundle_sha256);
  });
  document.getElementById("kd-dl-csv")?.addEventListener("click", () => {
    if (!STATE.result) return;
    const csv = ENGINE.buildAuditCsv(STATE.result);
    triggerVerifiedDownload(csv, "text/csv;charset=utf-8", "kova_diff_changes.csv", STATE.result.hashes.diff_patch_sha256);
  });
  document.getElementById("kd-dl-diff")?.addEventListener("click", () => {
    if (!STATE.result) return;
    triggerVerifiedDownload(STATE.result.unifiedDiff, "text/x-diff;charset=utf-8", "kova_diff_redline.diff", STATE.result.hashes.diff_patch_sha256);
  });
  document.getElementById("kd-btn-print")?.addEventListener("click", () => window.print());

  // Copy provenance hashes
  document.getElementById("kd-copy-prov")?.addEventListener("click", async () => {
    if (!STATE.result) return;
    const h = STATE.result.hashes;
    const receipt = `Kova Diff SHA-256 Provenance Receipt\nOriginal (v1): ${STATE.titleA} | ${h.doc_a_sha256}\nRevised  (v2): ${STATE.titleB} | ${h.doc_b_sha256}\nUnified Diff : ${h.diff_patch_sha256}\nBundle Digest: ${h.bundle_sha256}\nCross-Verified: ${h.cross_verified} | Outbound Bytes: 0`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(receipt);
    } catch {}
    showToast(i18n.t("prov_copied"), `Bundle ${h.bundle_sha256.slice(0, 16)}...`);
  });

  // Side-by-side synchronized scrolling
  const paneL = document.getElementById("kd-pane-left");
  const paneR = document.getElementById("kd-pane-right");
  if (paneL && paneR) {
    const couple = (src, dst) => {
      if (!STATE.syncScroll || STATE.scrollSyncLock) return;
      STATE.scrollSyncLock = true;
      dst.scrollTop = src.scrollTop;
      requestAnimationFrame(() => {
        STATE.scrollSyncLock = false;
      });
    };
    paneL.addEventListener("scroll", () => couple(paneL, paneR), { passive: true });
    paneR.addEventListener("scroll", () => couple(paneR, paneL), { passive: true });
    requestAnimationFrame(equalizeSideBySideRows);
  }
}

async function runSecuritySelfAudit() {
  const t0 = performance.now();
  const probeText = "KovaDiff:ZeroUploadVerification:v2";
  const [webHash, syncHash] = [await ENGINE.sha256Async(probeText), ENGINE.sha256Sync(probeText)];
  // Construct a minimal in-memory STORE ZIP containing word/document.xml to self-test binary DOCX parsing
  const xmlStr = '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Verified Local OOXML Clause</w:t></w:r></w:p></w:body></w:document>';
  const nameBytes = new TextEncoder().encode("word/document.xml");
  const dataBytes = new TextEncoder().encode(xmlStr);
  const totalLen = 30 + nameBytes.length + dataBytes.length;
  const zipBuf = new Uint8Array(totalLen);
  const dv = new DataView(zipBuf.buffer);
  dv.setUint32(0, 0x04034b50, true);
  dv.setUint16(4, 20, true);
  dv.setUint16(8, 0, true);
  dv.setUint32(18, dataBytes.length, true);
  dv.setUint32(22, dataBytes.length, true);
  dv.setUint16(26, nameBytes.length, true);
  zipBuf.set(nameBytes, 30);
  zipBuf.set(dataBytes, 30 + nameBytes.length);
  const parsed = await ENGINE.parseDocumentBuffer(zipBuf.buffer, "self_check.docx");

  STATE.secAudit = {
    verdict: parsed.text.includes("Verified Local OOXML Clause") && webHash === syncHash ? "PASS_LOCAL_SANDBOX" : "CHECK_FAILED",
    elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
    crossVerified: webHash === syncHash,
    probeSha256: webHash,
    docxProbeStatus: `${parsed.format} (${parsed.bytes} B -> "${parsed.text}")`,
  };
  renderApp();
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let bodyHtml = "";
  if (INITIAL_ROUTE === "pricing") {
    bodyHtml = `<main class="kd-workspace-canvas">${renderLicensingSection(true)}</main>`;
  } else if (INITIAL_ROUTE === "security") {
    bodyHtml = renderSecurityMain();
  } else if (!STATE.workspaceActive) {
    bodyHtml = renderEntryMain();
  } else {
    bodyHtml = renderWorkbenchMain();
  }

  app.innerHTML = `<div class="kd-app-frame" data-kova-product="kova_diff">
    ${renderMasthead()}
    ${bodyHtml}
    ${renderColophon()}
    ${renderEditModal()}
    <div class="kd-toast-dock" id="kd-export-toast" aria-live="polite"></div>
  </div>`;

  // Language switcher: if still on a preset sample, switch sample language too for 0-bleed purity
  document.getElementById("btn-lang-switch")?.addEventListener("click", async () => {
    i18n.toggleLang();
    if (!STATE.customLoaded) {
      const s = getSample(STATE.sampleId);
      const lk = i18n.isZh() ? "zh" : "en";
      STATE.titleA = s[lk].title_a;
      STATE.titleB = s[lk].title_b;
      STATE.docA = s[lk].doc_a;
      STATE.docB = s[lk].doc_b;
    }
    await recomputeAndRender();
  });

  document.getElementById("kd-menu-toggle")?.addEventListener("click", () => {
    STATE.menuOpen = !STATE.menuOpen;
    renderApp();
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_diff",
      storageKey: "kova_diff_license_v1",
      productName: "Kova Diff",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("kd-btn-sec-audit")?.addEventListener("click", runSecuritySelfAudit);
  } else if (!STATE.workspaceActive) {
    document.querySelectorAll("[data-hero-sample]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const s = getSample(btn.getAttribute("data-hero-sample"));
        const lk = i18n.isZh() ? "zh" : "en";
        STATE.sampleId = s.id;
        STATE.customLoaded = false;
        STATE.heroEditMode = false;
        STATE.titleA = s[lk].title_a;
        STATE.titleB = s[lk].title_b;
        STATE.docA = s[lk].doc_a;
        STATE.docB = s[lk].doc_b;
        await recomputeAndRender();
      });
    });
    document.getElementById("kd-hero-load-a")?.addEventListener("click", () => {
      document.getElementById("kd-hero-file-a")?.click();
    });
    document.getElementById("kd-hero-load-b")?.addEventListener("click", () => {
      document.getElementById("kd-hero-file-b")?.click();
    });
    document.getElementById("kd-hero-file-a")?.addEventListener("change", async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      STATE.heroEditMode = false;
      await handleFileLoad("a", f);
    });
    document.getElementById("kd-hero-file-b")?.addEventListener("change", async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      STATE.heroEditMode = false;
      await handleFileLoad("b", f);
    });
    ["a", "b"].forEach((slot) => {
      const pane = document.getElementById(`kd-hero-pane-${slot}`);
      if (!pane) return;
      pane.addEventListener("dragover", (e) => { e.preventDefault(); pane.classList.add("is-dragover"); });
      pane.addEventListener("dragleave", () => pane.classList.remove("is-dragover"));
      pane.addEventListener("drop", async (e) => {
        e.preventDefault();
        pane.classList.remove("is-dragover");
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) {
          STATE.heroEditMode = false;
          await handleFileLoad(slot, f);
        }
      });
    });
    document.getElementById("kd-hero-toggle-edit")?.addEventListener("click", async () => {
      if (STATE.heroEditMode) {
        const ea = document.getElementById("kd-hero-edit-a");
        const eb = document.getElementById("kd-hero-edit-b");
        if (ea) STATE.docA = ea.innerText || "";
        if (eb) STATE.docB = eb.innerText || "";
        STATE.customLoaded = true;
        STATE.heroEditMode = false;
        await recomputeAndRender();
      } else {
        STATE.heroEditMode = true;
        renderApp();
      }
    });
    document.getElementById("kd-dl-html")?.addEventListener("click", () => {
      if (!STATE.result) return;
      const html = ENGINE.buildStandaloneHtmlReport(STATE.result, i18n.getLang());
      triggerVerifiedDownload(html, "text/html;charset=utf-8", "kova_diff_redline_report.html", STATE.result.hashes.bundle_sha256);
    });
    document.getElementById("kd-dl-csv")?.addEventListener("click", () => {
      if (!STATE.result) return;
      const csv = ENGINE.buildAuditCsv(STATE.result);
      triggerVerifiedDownload(csv, "text/csv;charset=utf-8", "kova_diff_changes.csv", STATE.result.hashes.diff_patch_sha256);
    });
    document.getElementById("kd-btn-open-workbench")?.addEventListener("click", () => {
      STATE.workspaceActive = true;
      recomputeAndRender();
    });
    document.getElementById("kd-hero-copy-prov")?.addEventListener("click", async () => {
      if (!STATE.result) return;
      const h = STATE.result.hashes;
      const txt = `v1: ${h.doc_a_sha256}\nv2: ${h.doc_b_sha256}\nbundle: ${h.bundle_sha256}`;
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
      showToast(i18n.t("prov_copied"), h.bundle_sha256.slice(0, 24) + "…");
    });
  } else {
    bindWorkbenchEvents();
  }
}

// Keyboard shortcuts J / K (Next / Previous Change) when not typing inside an input
window.addEventListener("keydown", (ev) => {
  if (STATE.modalOpen || INITIAL_ROUTE === "pricing" || INITIAL_ROUTE === "security") return;
  const tag = (ev.target && ev.target.tagName) || "";
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
  if (ev.key === "j" || ev.key === "J" || (ev.altKey && ev.key === "ArrowDown")) {
    document.getElementById("kd-next-chg")?.click();
  } else if (ev.key === "k" || ev.key === "K" || (ev.altKey && ev.key === "ArrowUp")) {
    document.getElementById("kd-prev-chg")?.click();
  }
});

window.addEventListener("resize", () => {
  if (STATE.viewMode === "sbs") requestAnimationFrame(equalizeSideBySideRows);
});


attachKovaAutoQuotaGate({
  appId: "kova_diff",
  productName: "Kova Diff",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_diff_yearly?src=kova_diff&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/643102e804f011f29492525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_diff&utm_source=kova_app",
  priceUsd: 129,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
recomputeAndRender();
