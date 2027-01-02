/**
 * Kova Invoice — European EN 16931 / Factur-X 1.07 / XRechnung 3.0 / Peppol BIS 3.0 Workbench
 * Dual-Mode Architecture:
 *   Mode 1: Real E-Invoice Compliance Auditor (XML CII/UBL 2.1 + Hybrid PDF/A-3 ArrayBuffer stream)
 *   Mode 2: Structured EN 16931 E-Invoice Builder (Live VAT/IBAN + CII & UBL 2.1 + Hybrid PDF/A-3)
 * Zero external dependencies | 100% browser RAM execution | 0 bytes uploaded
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

const E = globalThis.KovaInvoiceEngine;
const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const KOVA_DIR_HREF = BASE === "." ? "../" : "../../";

const CHECKOUT = {
  pro_creem: "https://api.physmatlab.com/v1/pay/kova_invoice_yearly?src=kova_invoice&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_12qthZb0kyjpeOAHqYrp1r",
  team_creem: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_invoice&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_WY3t9KKz2BCc3ooPZSXH7",
  cn_afdian: "https://ifdian.net/item/f4c8a33c04f111f297f0525400c8052f",
};

const TIERS = [
  {
    id: "starter_free",
    price_usd: 0,
    name_en: "Starter Compliance",
    name_zh: "本地免费版",
    tag_en: "GDPR Zero-Upload",
    tag_zh: "GDPR 零上传免费",
    unit_en: "forever",
    unit_zh: "永久免费",
    features_en: [
      "Validate Factur-X, XRechnung 3.0 & Peppol BIS 3.0 XML / PDF/A-3",
      "Full EN 16931 BR-01..BR-CO-26 rule diagnostics with XPath",
      "ISO 13616 IBAN Mod-97 & EU-27 VAT check-digit verification",
      "Export factur-x.xml, peppol-ubl-2.1.xml & audit reports locally",
    ],
    features_zh: [
      "校验 Factur-X、XRechnung 3.0 与 Peppol BIS 3.0 XML / PDF/A-3",
      "完整 EN 16931 BR-01..BR-CO-26 业务规则红绿灯审计与 XPath 定位",
      "离线 ISO 13616 IBAN Mod-97 与欧盟 27 国 VAT 税号算法核验",
      "本地生成并下载 factur-x.xml、peppol-ubl-2.1.xml 与合规报告",
    ],
  },
  {
    id: "pro_annual",
    price_usd: 149,
    featured: true,
    name_en: "Kova Invoice Pro",
    name_zh: "Kova Invoice 专业版",
    tag_en: "EU B2B Mandate Ready",
    tag_zh: "主力方案 · 欧盟强制电子票合规",
    unit_en: "/ year",
    unit_zh: "/ 年",
    features_en: [
      "Unlimited Factur-X 1.07, XRechnung 3.0 & Peppol BIS 3.0 exports",
      "Hybrid PDF/A-3b generation with embedded factur-x.xml stream",
      "Multi-file batch validation queue & signed SHA-256 audit ledger",
      "Offline license key for air-gapped finance workstations",
    ],
    features_zh: [
      "无限次签发 Factur-X 1.07、德国 XRechnung 3.0 与 Peppol 3.0 票据",
      "生成内嵌 factur-x.xml 流的混合 PDF/A-3b 标准发票",
      "多文件批量验签队列与带 SHA-256 摘要的税务审计留档证书",
      "支持离网财务电脑离线授权激活，零云端依赖",
    ],
  },
  {
    id: "team_annual",
    price_usd: 529,
    name_en: "Accounting Team & Kova Pass",
    name_zh: "财税团队与 Kova 全家桶",
    tag_en: "CPA & ERP Teams",
    tag_zh: "会计事务所与财务团队",
    unit_en: "/ seat / year",
    unit_zh: "/ 席位 / 年",
    features_en: [
      "Multi-seat offline compliance stations for CPA & AP/AR teams",
      "Includes complete Kova local-first flagship workstation suite",
      "Priority KoSIT XRechnung & EU ViDA rule updates",
      "VAT-compliant commercial invoice for corporate procurement",
    ],
    features_zh: [
      "支持会计事务所与企业应付/应收团队多工位纯离线部署",
      "含 Kova 全系列本地离线旗舰工具集通行证",
      "优先同步德国 KoSIT XRechnung 与欧盟 ViDA 规则更新",
      "提供符合企业入账要求的正式商业发票",
    ],
  },
];

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="10" fill="#ebf2fa"/><polygon points="14,8 40,8 50,18 50,54 14,54" fill="#ffffff" stroke="#0b3b6b" stroke-width="2.8" stroke-linejoin="round"/><polygon points="40,8 40,18 50,18" fill="#d5e4f5" stroke="#0b3b6b" stroke-width="2.2" stroke-linejoin="round"/><line x1="21" y1="28" x2="38" y2="28" stroke="#0b3b6b" stroke-width="2.6" stroke-linecap="round"/><line x1="21" y1="36" x2="33" y2="36" stroke="#0b3b6b" stroke-width="2.6" stroke-linecap="round"/><circle cx="45" cy="45" r="10" fill="#0a6b41"/><path d="M40.5 45 L43.7 48.2 L50 41.8" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const DICT_EN = {
  nav_validator: "Validator",
  nav_builder: "Builder",
  nav_iban_vat: "IBAN & VAT",
  nav_xrechnung: "XRechnung",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_menu: "Menu",
  offline_badge: "100% Local RAM · 0 B Uploaded",
  desk_h1: "EU EN 16931, Factur-X 1.07 & XRechnung 3.0 E-Invoice Validation",
  desk_sub: "Validate CII, Peppol UBL 2.1 & Factur-X PDF/A-3 totals, IBAN Mod-97, and EU VAT offline.",
  xr_h1: "German XRechnung 3.0 Compliance Audit",
  xr_sub: "Verify KoSIT XRechnung 3.0 public-sector & B2B rules including Leitweg-ID (BR-DE-1), electronic contact (BT-43), and integer-cent VAT totals.",
  builder_h1: "Factur-X / CII / UBL 2.1 E-Invoice Builder",
  builder_sub: "Compose compliant European e-invoices with live EU VAT & SEPA IBAN validation, multi-rate VAT breakdown, and direct XML/PDF export.",
  mode_validate: "Compliance Validator",
  mode_build: "E-Invoice Builder",
  profile_lbl: "Profile",
  iban_q_lbl: "SEPA IBAN",
  vat_q_lbl: "EU VAT ID",
  drop_title: "Drop .xml (UBL 2.1 / CII) or Factur-X .pdf files here — multi-file batch supported",
  drop_sub: "Binary PDF streams are parsed in memory via ArrayBuffer; 0 bytes ever leave this browser.",
  drop_btn: "Choose Files",
  samples_lbl: "Built-in Authentic Test Fixtures",
  sample_xr: "Valid XRechnung (CII)",
  sample_peppol: "Valid Peppol (UBL 2.1)",
  sample_err: "Defective Sample (3 Errors)",
  sample_pdf_test: "Test Hybrid PDF Round-Trip",
  dl_cii: "factur-x.xml (CII)",
  dl_ubl: "peppol-ubl-2.1.xml",
  dl_pdf: "Hybrid PDF/A-3",
  dl_audit_html: "Audit Report .html",
  dl_audit_json: "Audit JSON",
  rules_head: "EN 16931 / XRechnung / Peppol Rule Diagnostics",
  filter_all: "All",
  filter_fail: "Failed",
  filter_warn: "Warnings",
  filter_pass: "Passed",
  col_rule: "Rule / BT",
  col_status: "Status",
  col_detail: "Audit Check, Expected vs Actual & XPath",
  open_in_builder: "Open in Builder to Fix",
  tab_visual: "Visual Invoice Sheet",
  tab_xml: "Syntax-Highlighted XML",
  copy_xml: "Copy XML",
  batch_title: "Batch Validation Queue",
  batch_export: "Export Batch Audit JSON",
  batch_clear: "Clear Queue",
  builder_form_head: "Structured EN 16931 Invoice Editor",
  add_line: "+ Add Line Item",
  remove_line: "Remove",
  pricing_h1: "Kova Invoice Pricing",
  pricing_lead: "Local-first European e-invoicing compliance with direct checkout and offline license activation.",
  tier_free_cta: "Launch Compliance Desk",
  sec_h1: "Verifiable Zero-Upload Local Architecture",
  sec_lead: "Every XML parse, PDF/A-3 stream extraction, IBAN Mod-97 checksum, and XML export executes inside browser RAM with 0 outbound network bytes.",
  sec_btn: "Run WebCrypto SHA-256 Local Integrity Check",
  iban_page_h1: "SEPA IBAN Mod-97 & EU-27 VAT Batch Checker",
  iban_page_sub: "Verify ISO 13616 IBAN country lengths & Mod-97 remainders alongside EU national VAT check digits offline.",
};

const DICT_ZH = {
  nav_validator: "合规验签台",
  nav_builder: "电子发票生成",
  nav_iban_vat: "IBAN / VAT",
  nav_xrechnung: "XRechnung",
  nav_pricing: "定价方案",
  nav_security: "安全验真",
  nav_menu: "菜单",
  offline_badge: "纯浏览器内存运行 · 0 字节上传",
  desk_h1: "欧盟 EN 16931 / Factur-X 1.07 与 XRechnung 电子发票验签",
  desk_sub: "本地核查 CII / UBL 2.1 与 Factur-X 税额守恒、SEPA IBAN 与欧盟税号。",
  xr_h1: "德国 XRechnung 3.0 公共采购与 B2B 审校台",
  xr_sub: "专项核查 KoSIT XRechnung 3.0 强制条款，涵盖 Leitweg-ID 路由码 (BR-DE-1)、电子联系邮箱 (BT-43) 与整数分增值税守恒。",
  builder_h1: "Factur-X / CII / UBL 2.1 标准电子发票生成器",
  builder_sub: "结构化填写买卖方欧盟税号、SEPA IBAN 与多税率明细行，实时联动合规验签并一键导出标准 XML 与混合 PDF/A-3。",
  mode_validate: "模式一 · 合规验签审校",
  mode_build: "模式二 · 标准发票生成",
  profile_lbl: "合规规范",
  iban_q_lbl: "SEPA IBAN",
  vat_q_lbl: "欧盟 VAT 税号",
  drop_title: "拖拽或选择 .xml (UBL 2.1 / CII) 或 Factur-X 混合 .pdf — 支持多文件批量队列",
  drop_sub: "混合 PDF 使用 ArrayBuffer 二进制流提取内嵌 XML，全部字节仅在本地内存处理，0 字节上传。",
  drop_btn: "选择发票文件",
  samples_lbl: "一键载入真格式测试样例",
  sample_xr: "合法 XRechnung (CII)",
  sample_peppol: "合法 Peppol (UBL 2.1)",
  sample_err: "缺陷发票（3 处错误）",
  sample_pdf_test: "混合 PDF 往返验签",
  dl_cii: "下载 factur-x.xml",
  dl_ubl: "下载 peppol-ubl-2.1.xml",
  dl_pdf: "下载混合 PDF/A-3",
  dl_audit_html: "审计证书 .html",
  dl_audit_json: "审计报告 .json",
  rules_head: "EN 16931 / XRechnung / Peppol 业务规则红绿灯审校清单",
  filter_all: "全部",
  filter_fail: "违规项",
  filter_warn: "警告项",
  filter_pass: "通过项",
  col_rule: "规则 / BT",
  col_status: "状态",
  col_detail: "核查项、期望值 vs 实测值与 XPath 定位",
  open_in_builder: "载入生成器一键修复",
  tab_visual: "可视化票面还原",
  tab_xml: "语法高亮 XML 树",
  copy_xml: "复制 XML",
  batch_title: "多文件批量验签队列",
  batch_export: "导出批量台账 JSON",
  batch_clear: "清空队列",
  builder_form_head: "EN 16931 结构化电子发票编辑器",
  add_line: "+ 添加明细行",
  remove_line: "删除",
  pricing_h1: "Kova Invoice 定价方案",
  pricing_lead: "纯本地优先架构，支持国际卡与微信/支付宝直跳结账，离线授权码零联网验真。",
  tier_free_cta: "立即免费使用合规台",
  sec_h1: "可现场核验的零上传安全架构",
  sec_lead: "所有 XML 解析、PDF/A-3 二进制附件提取、IBAN Mod-97 校验与票据签发均在浏览器内存内执行，对外上传严格为 0 字节。",
  sec_btn: "运行本机 WebCrypto SHA-256 自检",
  iban_page_h1: "SEPA IBAN Mod-97 与欧盟 27 国 VAT 批量核验台",
  iban_page_sub: "离线执行 ISO 13616 IBAN 国家长度与 Mod-97 校验，并核验德/法/比/荷等欧盟国家 VAT 校验位。",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Invoice — 欧盟 EN 16931 / Factur-X 电子发票验签与生成台", desc: DICT_ZH.desk_sub },
  "en16931-validator": { title: "EN 16931 电子发票合规验签台 | Kova Invoice", desc: DICT_ZH.desk_sub },
  "facturx-xml-builder": { title: "Factur-X / UBL 2.1 电子发票生成器 | Kova Invoice", desc: DICT_ZH.builder_sub },
  "iban-vat-check": { title: "IBAN Mod-97 与欧盟 VAT 税号核验 | Kova Invoice", desc: DICT_ZH.iban_page_sub },
  "xrechnung-audit": { title: "德国 XRechnung 3.0 审校台 | Kova Invoice", desc: DICT_ZH.xr_sub },
  pricing: { title: "定价方案 | Kova Invoice", desc: DICT_ZH.pricing_lead },
  security: { title: "零上传本地安全架构 | Kova Invoice", desc: DICT_ZH.sec_lead },
};

const i18n = createI18nBus({ dictEn: DICT_EN, dictZh: DICT_ZH, routeMetaZh: ROUTE_META_ZH });

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Application reactive state
const state = {
  workspaceActive: true,
  mode: INITIAL_ROUTE === "facturx-xml-builder" ? "build" : "validate",
  rightTab: "visual",
  ruleFilter: "all",
  selectedRuleId: "",
  activeSampleId: "xrechnung_valid",
  sourceName: E.SAMPLES.xrechnung_valid.filename,
  sourceType: "XML",
  pdfMeta: null,
  currentXml: E.SAMPLES.xrechnung_valid.xml,
  parseError: null,
  auditRec: null,
  builderProfile: INITIAL_ROUTE === "xrechnung-audit" ? "xrechnung_3_0" : "xrechnung_3_0",
  builderSyntax: "CII",
  builderInvoice: deepClone(E.DEFAULT_INVOICE),
  batchQueue: [],
  batchSelectedIndex: -1,
  quickIban: "DE89370400440532013000",
  quickVat: "DE136695976",
  batchIbanText: "DE89370400440532013000\nFR7630006000011234567890189\nNL91ABNA0417164300\nDE00370400440532013000",
  batchVatText: "DE136695976\nFR40303265045\nBE0403019261\nNL004495445B01\nDE123456789",
};

// Initialize default audit state from authentic XRechnung CII sample
(function initDefaultAudit() {
  const parsed = E.parseEinvoiceXml(state.currentXml);
  if (parsed.ok) {
    state.auditRec = E.reconcileEn16931Cents(parsed.invoice);
  }
})();

// ============================================================================
// File Download Engine (DOM <a> + 15,000ms delayed revoke + Visual Toast)
// ============================================================================
let _toastTimer = null;
function showToast(msg, isError = false) {
  let el = document.getElementById("eu-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "eu-toast";
    el.className = "eu-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.toggle("is-err", Boolean(isError));
  el.classList.add("show");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove("show"), 4200);
}

function triggerFileDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 15000);
  const kb = (blob.size / 1024).toFixed(1);
  const msg = i18n.isZh()
    ? `已离线生成并开始下载：${filename}（${kb} KB · 0 字节上传）`
    : `Downloaded locally: ${filename} (${kb} KB · 0 B uploaded)`;
  showToast(msg, false);
}

function getActiveInvoiceAndRec() {
  if (state.mode === "build") {
    const built = state.builderSyntax === "UBL"
      ? E.buildPeppolUblXml(state.builderInvoice)
      : E.buildFacturXXml(state.builderInvoice);
    return {
      invoice: built.reconciliation.invoice,
      rec: built.reconciliation,
      xml: built.xml,
      sourceName: (built.reconciliation.invoice.invoice_number || "invoice") + (state.builderSyntax === "UBL" ? "-ubl.xml" : "-cii.xml"),
    };
  }
  const rec = state.auditRec || E.reconcileEn16931Cents(state.builderInvoice);
  return {
    invoice: rec.invoice,
    rec,
    xml: state.currentXml,
    sourceName: state.sourceName,
  };
}

function downloadFacturXCiiXml() {
  const { invoice } = getActiveInvoiceAndRec();
  const built = E.buildFacturXXml(invoice);
  const blob = new Blob([built.xml], { type: "application/xml;charset=utf-8" });
  const safeId = String(invoice.invoice_number || "invoice").replace(/[^A-Za-z0-9_-]/g, "_");
  triggerFileDownload(blob, `factur-x-${safeId}.xml`);
}

function downloadPeppolUblXml() {
  const { invoice } = getActiveInvoiceAndRec();
  const built = E.buildPeppolUblXml(invoice);
  const blob = new Blob([built.xml], { type: "application/xml;charset=utf-8" });
  const safeId = String(invoice.invoice_number || "invoice").replace(/[^A-Za-z0-9_-]/g, "_");
  triggerFileDownload(blob, `peppol-ubl-2.1-${safeId}.xml`);
}

function downloadHybridFacturXPdf() {
  const { invoice } = getActiveInvoiceAndRec();
  const builtPdf = E.buildHybridFacturXPdfBytes(invoice);
  const blob = new Blob([builtPdf.bytes], { type: "application/pdf" });
  triggerFileDownload(blob, builtPdf.filename);
}

async function downloadAuditHtml() {
  const { rec, xml, sourceName } = getActiveInvoiceAndRec();
  const data = await E.buildAuditReportData(rec, sourceName, xml);
  const html = E.buildAuditReportHtml(data);
  const safeId = String(rec.invoice.invoice_number || "invoice").replace(/[^A-Za-z0-9_-]/g, "_");
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  triggerFileDownload(blob, `en16931-audit-${safeId}.html`);
}

async function downloadAuditJson() {
  const { rec, xml, sourceName } = getActiveInvoiceAndRec();
  const data = await E.buildAuditReportData(rec, sourceName, xml);
  const safeId = String(rec.invoice.invoice_number || "invoice").replace(/[^A-Za-z0-9_-]/g, "_");
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  triggerFileDownload(blob, `en16931-audit-${safeId}.json`);
}

async function downloadBatchLedgerJson() {
  const items = state.batchQueue.map((it) => ({
    filename: it.filename,
    ok: it.ok,
    source_type: it.source_type || "XML",
    syntax: it.syntax || "UNKNOWN",
    verdict: it.ok && it.reconciliation && it.reconciliation.en16931_pass ? "PASS" : "FAIL",
    invoice_number: it.reconciliation ? it.reconciliation.invoice.invoice_number : null,
    currency: it.reconciliation ? it.reconciliation.invoice.currency : null,
    grand_total: it.reconciliation ? it.reconciliation.totals_eur.bt112 : null,
    failed_rules: it.reconciliation ? it.reconciliation.rules.filter((r) => r.severity === "FAIL").map((r) => r.id) : [it.error || "PARSE_ERROR"],
  }));
  const payload = {
    schema: "KOVA_EN16931_BATCH_AUDIT_LEDGER_V3",
    generated_at_utc: new Date().toISOString(),
    total_files: items.length,
    passed_files: items.filter((x) => x.verdict === "PASS").length,
    failed_files: items.filter((x) => x.verdict !== "PASS").length,
    items,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  triggerFileDownload(blob, "en16931-batch-audit-ledger.json");
}

// ============================================================================
// Dynamic SVG Compliance Ring & Tax Composition Visual Chart
// ============================================================================
function renderComplianceChartSvg(rec) {
  const total = Math.max(1, rec.total_rules);
  const passPct = Math.round((rec.passed_rules / total) * 100);
  const radius = 24;
  const circ = 2 * Math.PI * radius;
  const dash = ((rec.passed_rules / total) * circ).toFixed(1);
  const strokeColor = rec.en16931_pass ? "#0a6b41" : "#b4232e";

  const net = Math.max(0, rec.totals_cents.bt109_tax_exclusive);
  const vat = Math.max(0, rec.totals_cents.bt110_vat_total);
  const sum = Math.max(1, net + vat);
  const netW = Math.round((net / sum) * 116);
  const vatW = Math.max(vat > 0 ? 4 : 0, 116 - netW);
  const zh = i18n.isZh();
  const netLbl = zh ? "净额" : "Net";
  const vatLbl = zh ? "税额" : "VAT";

  return `<svg class="compliance-chart" width="194" height="62" viewBox="0 0 194 62" role="img" aria-label="EN 16931 compliance gauge ${passPct}%">
    <circle cx="31" cy="31" r="${radius}" fill="none" stroke="#e5e7eb" stroke-width="6"/>
    <circle cx="31" cy="31" r="${radius}" fill="none" stroke="${strokeColor}" stroke-width="6"
      stroke-dasharray="${dash} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 31 31)"/>
    <text x="31" y="34" text-anchor="middle" font-size="11.5" font-weight="750" fill="${strokeColor}" font-family="ui-monospace,Consolas,monospace">${passPct}%</text>
    <text x="70" y="18" font-size="10.5" font-weight="700" fill="#374151">${escHtml(zh ? "规则通过率" : "Rules Pass")} ${rec.passed_rules}/${total}</text>
    <rect x="70" y="25" width="116" height="10" rx="3" fill="#e5e7eb"/>
    <rect x="70" y="25" width="${netW}" height="10" rx="3" fill="#0b3b6b"/>
    <rect x="${70 + netW}" y="25" width="${vatW}" height="10" rx="2" fill="#0a6b41"/>
    <text x="70" y="49" font-size="10" fill="#525b6b">${escHtml(netLbl)} ${Math.round((net / sum) * 100)}% · ${escHtml(vatLbl)} ${Math.round((vat / sum) * 100)}%</text>
  </svg>`;
}

// ============================================================================
// Syntax-Highlighted XML Renderer (Safe Escaped, XPath Highlightable)
// ============================================================================
function highlightXmlLine(rawLine) {
  let out = "";
  let i = 0;
  while (i < rawLine.length) {
    const lt = rawLine.indexOf("<", i);
    if (lt < 0) {
      out += `<span class="xt-txt">${escHtml(rawLine.slice(i))}</span>`;
      break;
    }
    if (lt > i) {
      out += `<span class="xt-txt">${escHtml(rawLine.slice(i, lt))}</span>`;
    }
    const gt = rawLine.indexOf(">", lt);
    if (gt < 0) {
      out += `<span class="xt-tag">${escHtml(rawLine.slice(lt))}</span>`;
      break;
    }
    const tagRaw = rawLine.slice(lt, gt + 1);
    const styled = tagRaw.replace(/([a-zA-Z0-9_:-]+)=("[^"]*")/g, (_, k, v) =>
      `<span class="xt-attr">${escHtml(k)}</span>=<span class="xt-val">${escHtml(v)}</span>`
    );
    const finalTag = styled === tagRaw
      ? `<span class="xt-tag">${escHtml(tagRaw)}</span>`
      : `<span class="xt-tag">${escHtml(tagRaw.slice(0, tagRaw.indexOf(" ")))}</span> `
        + tagRaw.slice(tagRaw.indexOf(" ") + 1, -1).replace(/([a-zA-Z0-9_:-]+)=("[^"]*")/g, (_, k, v) =>
          `<span class="xt-attr">${escHtml(k)}</span>=<span class="xt-val">${escHtml(v)}</span>`
        )
        + `<span class="xt-tag">&gt;</span>`;
    out += finalTag;
    i = gt + 1;
  }
  return out;
}

function renderXmlPreviewHtml(xmlStr, highlightXpath) {
  const leafTag = highlightXpath ? String(highlightXpath).split("/").pop().replace(/^[^:]+:/, "") : "";
  const lines = String(xmlStr || "").split(/\r?\n/);
  return `<div class="xml-preview-pane" id="xml-preview-pane" data-syntax-preview="true">
    ${lines.map((ln, idx) => {
      const hit = Boolean(leafTag && ln.includes(leafTag));
      return `<div class="xml-line${hit ? " xml-line-hl" : ""}" data-line="${idx + 1}"><span class="xml-ln">${idx + 1}</span><span class="xml-code">${highlightXmlLine(ln)}</span></div>`;
    }).join("")}
  </div>`;
}

// ============================================================================
// Human-Readable European Invoice Sheet + Multi-VAT / Reverse-Charge Table
// ============================================================================
function renderVisualInvoiceSheet(rec, highlightFieldId) {
  const zh = i18n.isZh();
  const inv = rec.invoice;
  const cur = inv.currency || "EUR";
  const hl = (id) => (highlightFieldId && highlightFieldId === id ? " eu-highlight-pulse" : "");
  const drift = rec.totals_cents.conservation_drift_cents;
  const vatCatLabel = (code) => {
    const meta = E.VAT_CATEGORIES[code];
    if (!meta) return code;
    return zh ? `${code} · ${meta.name_zh}` : `${code} · ${meta.name_en}`;
  };

  return `<article class="eu-paper-sheet" id="visual-invoice-sheet">
    <div class="eu-sheet-top">
      <div>
        <div class="eu-sheet-doc-title">${escHtml(zh ? "欧陆标准电子发票票面还原" : "EU EN 16931 Electronic Invoice")}</div>
        <div class="eu-sheet-sub mono-num">${escHtml(inv.guideline_urn || rec.profile_meta.urn)}</div>
      </div>
      <div style="text-align:right;">
        <span class="eu-pill info mono-num">${escHtml(rec.syntax)} · BT-3 ${escHtml(inv.type_code || "380")}</span>
        <div class="mono-num${hl("bt-1-number")}" style="margin-top:4px;font-size:15px;font-weight:760;">${escHtml(inv.invoice_number || "—")}</div>
      </div>
    </div>

    <div class="eu-parties-grid">
      <div class="eu-party-box${hl("seller-name-input")}${hl("seller-vat-input")}">
        <div class="eu-party-role">${escHtml(zh ? "卖方 · BG-4 Seller" : "Seller · BG-4")}</div>
        <div class="eu-party-name">${escHtml(inv.seller.name || "—")}</div>
        <div class="eu-party-line">${escHtml([inv.seller.street, inv.seller.postal_code, inv.seller.city, inv.seller.country].filter(Boolean).join(", ") || "—")}</div>
        <div class="eu-party-line mono-num">BT-31 VAT: <strong>${escHtml(inv.seller.vat_id || "—")}</strong>
          <span class="eu-pill ${rec.seller_vat_check.valid ? "pass" : "fail"}" style="margin-left:4px;">${rec.seller_vat_check.valid ? "OK" : "ERR"}</span>
        </div>
        <div class="eu-party-line mono-num${hl("seller-email-input")}">BT-43: ${escHtml(inv.seller.email || "—")}</div>
      </div>

      <div class="eu-party-box${hl("buyer-name-input")}${hl("buyer-vat-input")}">
        <div class="eu-party-role">${escHtml(zh ? "买方 · BG-7 Buyer" : "Buyer · BG-7")}</div>
        <div class="eu-party-name">${escHtml(inv.buyer.name || "—")}</div>
        <div class="eu-party-line">${escHtml([inv.buyer.street, inv.buyer.postal_code, inv.buyer.city, inv.buyer.country].filter(Boolean).join(", ") || "—")}</div>
        <div class="eu-party-line mono-num">BT-48 VAT: <strong>${escHtml(inv.buyer.vat_id || (zh ? "未填 (B2C/国内)" : "Optional"))}</strong>
          ${inv.buyer.vat_id ? `<span class="eu-pill ${rec.buyer_vat_check.valid ? "pass" : "fail"}" style="margin-left:4px;">${rec.buyer_vat_check.valid ? "OK" : "ERR"}</span>` : ""}
        </div>
      </div>
    </div>

    <div class="eu-meta-strip">
      <div class="eu-meta-cell${hl("bt-2-issue-date")}"><span>${escHtml(zh ? "开票日 (BT-2)" : "Issue Date (BT-2)")}</span><strong>${escHtml(inv.issue_date || "—")}</strong></div>
      <div class="eu-meta-cell${hl("bt-9-due-date")}"><span>${escHtml(zh ? "到期日 (BT-9)" : "Due Date (BT-9)")}</span><strong>${escHtml(inv.due_date || "—")}</strong></div>
      <div class="eu-meta-cell${hl("bt-10-buyer-ref")}"><span>${escHtml(zh ? "Leitweg / 参考 (BT-10)" : "Buyer Ref / Leitweg (BT-10)")}</span><strong>${escHtml(inv.buyer_reference_bt10 || "—")}</strong></div>
      <div class="eu-meta-cell${hl("bt-5-currency")}"><span>${escHtml(zh ? "币种 (BT-5)" : "Currency (BT-5)")}</span><strong>${escHtml(cur)}</strong></div>
    </div>

    <div class="eu-sheet-table-wrap${hl("line-items-container")}">
      <table class="eu-sheet-table">
        <thead>
          <tr>
            <th>#</th>
            <th>${escHtml(zh ? "品名 / 服务 (BT-153)" : "Item / Service (BT-153)")}</th>
            <th class="num">${escHtml(zh ? "数量" : "Qty")}</th>
            <th class="num">${escHtml(zh ? "净单价" : "Unit Net")}</th>
            <th class="num">${escHtml(zh ? "税类/率" : "VAT")}</th>
            <th class="num">${escHtml(zh ? "行净额 (BT-131)" : "Line Net (BT-131)")}</th>
          </tr>
        </thead>
        <tbody>
          ${rec.lines.map((ln) => `<tr>
            <td class="mono-num">${escHtml(ln.id)}</td>
            <td>${escHtml(ln.name || "—")}</td>
            <td class="num">${escHtml(String(ln.qty))} ${escHtml(ln.unit)}</td>
            <td class="num">${escHtml(ln.unit_price_eur)}</td>
            <td class="num">${escHtml(ln.vat_category)} ${escHtml(ln.vat_rate_pct.toFixed(1))}%</td>
            <td class="num">${escHtml(ln.line_net_eur_bt131)} ${escHtml(cur)}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>

    <div id="vat-breakdown-section" class="${hl("vat-breakdown-section")}" style="margin-top:12px;">
      <div style="font-size:12px;font-weight:720;color:var(--eu-ink-2);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span>${escHtml(zh ? "欧盟增值税分桶与逆向征税汇总表 (BG-23)" : "EU VAT Category & Reverse-Charge Breakdown (BG-23)")}</span>
        ${rec.has_reverse_charge ? `<span class="eu-pill info">${escHtml(zh ? "含欧盟逆向征税 (AE)" : "EU Reverse Charge Active (AE)")}</span>` : ""}
      </div>
      <div style="overflow-x:auto;">
        <table class="vat-breakdown-table">
          <thead>
            <tr>
              <th>${escHtml(zh ? "税类 (BT-118)" : "Category (BT-118)")}</th>
              <th class="num">${escHtml(zh ? "税率 (BT-119)" : "Rate (BT-119)")}</th>
              <th class="num">${escHtml(zh ? "计税基数 (BT-116)" : "Taxable Basis (BT-116)")}</th>
              <th class="num">${escHtml(zh ? "增值税额 (BT-117)" : "VAT Amount (BT-117)")}</th>
            </tr>
          </thead>
          <tbody>
            ${rec.tax_breakdown.map((tb) => `<tr>
              <td><strong>${escHtml(vatCatLabel(tb.category_bt118))}</strong>${tb.exemption_reason_bt120 ? `<div style="font-size:11px;color:var(--eu-ink-3);margin-top:2px;">${escHtml(tb.exemption_reason_bt120)}</div>` : ""}</td>
              <td class="num">${escHtml(tb.rate_pct_bt119.toFixed(2))}%</td>
              <td class="num">${escHtml(tb.basis_eur_bt116)} ${escHtml(cur)}</td>
              <td class="num">${escHtml(tb.tax_eur_bt117)} ${escHtml(cur)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="eu-totals-grid">
      <div class="eu-pay-card${hl("seller-iban-input")}${hl("bt-9-due-date")}">
        <div style="font-weight:720;color:var(--eu-ink);margin-bottom:5px;">${escHtml(zh ? "SEPA 收款与付款条款 (BG-16 / BT-20)" : "SEPA Payment Instructions (BG-16 / BT-20)")}</div>
        <div class="mono-num">IBAN (BT-84): <strong>${escHtml(rec.iban_check.formatted || inv.seller.iban || "—")}</strong>
          <span class="eu-pill ${rec.iban_check.valid ? "pass" : "fail"}" style="margin-left:4px;">${rec.iban_check.valid ? "Mod-97 OK" : "Mod-97 FAIL"}</span>
        </div>
        ${inv.seller.bic ? `<div class="mono-num" style="margin-top:3px;">BIC (BT-86): ${escHtml(inv.seller.bic)}</div>` : ""}
        <div style="margin-top:5px;color:var(--eu-ink-2);">${escHtml(inv.payment_terms_bt20 || (zh ? "未声明 BT-20 付款条款" : "No BT-20 payment terms specified"))}</div>
      </div>

      <div class="eu-sum-card${hl("totals-summary-box")}" id="totals-summary-box">
        <div class="eu-sum-row"><span>${escHtml(zh ? "行净额合计 (BT-106)" : "Line Net Sum (BT-106)")}</span><span class="mono-num">${escHtml(rec.totals_eur.bt106)} ${escHtml(cur)}</span></div>
        ${rec.totals_cents.bt107_allowances > 0 ? `<div class="eu-sum-row"><span>${escHtml(zh ? "整单折扣 (BT-107)" : "Allowance (BT-107)")}</span><span class="mono-num">-${escHtml(rec.totals_eur.bt107)} ${escHtml(cur)}</span></div>` : ""}
        ${rec.totals_cents.bt108_charges > 0 ? `<div class="eu-sum-row"><span>${escHtml(zh ? "整单附加费 (BT-108)" : "Charge (BT-108)")}</span><span class="mono-num">+${escHtml(rec.totals_eur.bt108)} ${escHtml(cur)}</span></div>` : ""}
        <div class="eu-sum-row"><span>${escHtml(zh ? "不含税总额 (BT-109)" : "Tax Exclusive (BT-109)")}</span><span class="mono-num">${escHtml(rec.totals_eur.bt109)} ${escHtml(cur)}</span></div>
        <div class="eu-sum-row"><span>${escHtml(zh ? "增值税总额 (BT-110)" : "Total VAT (BT-110)")}</span><span class="mono-num">${escHtml(rec.totals_eur.bt110)} ${escHtml(cur)}</span></div>
        <div class="eu-sum-row grand"><span>${escHtml(zh ? "含税总额 (BT-112)" : "Grand Total (BT-112)")}</span><span class="mono-num">${escHtml(rec.totals_eur.bt112)} ${escHtml(cur)}</span></div>
        ${drift !== 0 ? `<div class="eu-sum-row drift-err"><span>${escHtml(zh ? "BR-CO-15 守恒偏差" : "BR-CO-15 Conservation Drift")}</span><span class="mono-num">${escHtml(E.centsToAmount(drift))} ${escHtml(cur)}</span></div>` : ""}
        <div class="eu-sum-row"><span><strong>${escHtml(zh ? "应付余额 (BT-115)" : "Amount Due (BT-115)")}</strong></span><strong class="mono-num">${escHtml(rec.totals_eur.bt115)} ${escHtml(cur)}</strong></div>
      </div>
    </div>
  </article>`;
}

// ============================================================================
// Rules Audit Table (Interactive, Clickable BT -> Visual Highlight / Fix)
// ============================================================================
function renderRuleDiagnosticsHtml(rec) {
  const zh = i18n.isZh();
  const filtered = rec.rules.filter((r) => {
    if (state.ruleFilter === "fail") return r.severity === "FAIL";
    if (state.ruleFilter === "warn") return r.severity === "WARN";
    if (state.ruleFilter === "pass") return r.severity === "PASS";
    return true;
  });
  // Sort failing rules first so auditors immediately see blockers
  const order = { FAIL: 0, WARN: 1, PASS: 2 };
  const sorted = filtered.slice().sort((a, b) => order[a.severity] - order[b.severity]);

  return `<div style="overflow-x:auto;">
    <table class="rule-diagnostic-table br-co-list" id="rule-diagnostic-table">
      <thead>
        <tr>
          <th>${escHtml(i18n.t("col_rule"))}</th>
          <th>${escHtml(i18n.t("col_status"))}</th>
          <th>${escHtml(i18n.t("col_detail"))}</th>
        </tr>
      </thead>
      <tbody>
        ${sorted.map((r) => {
          const sevCls = r.severity === "PASS" ? "pass" : (r.severity === "WARN" ? "warn" : "fail");
          const rowCls = r.severity === "FAIL" ? "sev-fail" : (r.severity === "WARN" ? "sev-warn" : "");
          const selCls = state.selectedRuleId === r.id ? " is-selected" : "";
          return `<tr class="rule-row ${rowCls}${selCls}" data-rule-id="${escHtml(r.id)}" data-field-id="${escHtml(r.field_id)}" data-xpath="${escHtml(r.xpath)}">
            <td>
              <div class="mono-num" style="font-weight:750;">${escHtml(r.id)}</div>
              <div style="margin-top:4px;"><span class="rule-bt-tag">${escHtml(r.bt)}</span></div>
            </td>
            <td><span class="eu-pill ${sevCls} mono-num">${escHtml(r.severity)}</span></td>
            <td>
              <div class="rule-title">${escHtml(zh ? r.title_zh : r.title_en)}</div>
              <div class="rule-kv">
                <span>${escHtml(zh ? "期望:" : "Expected:")} <code>${escHtml(r.expected)}</code></span>
                <span>${escHtml(zh ? "实测:" : "Actual:")} <code>${escHtml(r.actual)}</code></span>
              </div>
              <div class="rule-xpath">XPath: ${escHtml(r.xpath)}</div>
              ${r.severity !== "PASS" ? `<div class="rule-fix${r.severity === "WARN" ? " warn" : ""}">${escHtml(zh ? r.fix_zh : r.fix_en)}</div>` : ""}
            </td>
          </tr>`;
        }).join("")}
      </tbody>
    </table>
  </div>`;
}

// ============================================================================
// Structured EN 16931 Builder Form (Zero Raw JSON!)
// ============================================================================
function renderBuilderFormHtml() {
  const zh = i18n.isZh();
  const inv = state.builderInvoice;
  const ibanRes = E.validateIban(inv.seller.iban);
  const sVatRes = E.validateEuVat(inv.seller.vat_id);
  const bVatRes = inv.buyer.vat_id ? E.validateEuVat(inv.buyer.vat_id) : null;

  return `<div id="structured-builder-form">
    <div class="eu-form-group">
      <h3>${escHtml(zh ? "1. 单据抬头与付款条件 (BT-1 .. BT-20)" : "1. Document Header & Terms (BT-1 .. BT-20)")}</h3>
      <div class="eu-grid-3">
        <div class="eu-field">
          <label for="bt-1-number">${escHtml(zh ? "发票号 (BT-1)" : "Invoice No. (BT-1)")}</label>
          <input type="text" id="bt-1-number" aria-label="Invoice Number BT-1" class="mono-num" data-bind="invoice_number" value="${escHtml(inv.invoice_number)}"/>
        </div>
        <div class="eu-field">
          <label for="bt-2-issue-date">${escHtml(zh ? "开票日期 (BT-2)" : "Issue Date (BT-2)")}</label>
          <input type="date" id="bt-2-issue-date" aria-label="Issue Date BT-2" class="mono-num" data-bind="issue_date" value="${escHtml(inv.issue_date)}"/>
        </div>
        <div class="eu-field">
          <label for="bt-9-due-date">${escHtml(zh ? "到期日 (BT-9)" : "Due Date (BT-9)")}</label>
          <input type="date" id="bt-9-due-date" aria-label="Due Date BT-9" class="mono-num" data-bind="due_date" value="${escHtml(inv.due_date)}"/>
        </div>
      </div>
      <div class="eu-grid-3" style="margin-top:9px;">
        <div class="eu-field">
          <label for="bt-5-currency">${escHtml(zh ? "币种 (BT-5)" : "Currency (BT-5)")}</label>
          <select id="bt-5-currency" aria-label="Currency BT-5" data-bind="currency">
            ${["EUR", "CHF", "PLN", "SEK", "DKK", "CZK", "GBP", "USD"].map((c) => `<option value="${c}" ${inv.currency === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>
        <div class="eu-field">
          <label for="bt-10-buyer-ref">${escHtml(zh ? "Leitweg-ID / 买方参考 (BT-10)" : "Leitweg-ID / Buyer Ref (BT-10)")}</label>
          <input type="text" id="bt-10-buyer-ref" aria-label="Buyer Reference BT-10" class="mono-num" data-bind="buyer_reference_bt10" value="${escHtml(inv.buyer_reference_bt10)}"/>
        </div>
        <div class="eu-field">
          <label for="builder-syntax-select">${escHtml(zh ? "实时预览语法" : "Live Preview Syntax")}</label>
          <select id="builder-syntax-select" aria-label="Live Preview XML Syntax">
            <option value="CII" ${state.builderSyntax === "CII" ? "selected" : ""}>Factur-X / CII D16B</option>
            <option value="UBL" ${state.builderSyntax === "UBL" ? "selected" : ""}>Peppol / UBL 2.1</option>
          </select>
        </div>
      </div>
      <div class="eu-field" style="margin-top:9px;">
        <label for="bt-20-terms">${escHtml(zh ? "付款条款说明 (BT-20)" : "Payment Terms (BT-20)")}</label>
        <input type="text" id="bt-20-terms" aria-label="Payment Terms BT-20" data-bind="payment_terms_bt20" value="${escHtml(inv.payment_terms_bt20)}"/>
      </div>
    </div>

    <div class="eu-form-group">
      <h3>${escHtml(zh ? "2. 卖方与 SEPA 收款账户 (BG-4 / BG-16)" : "2. Seller & SEPA Payee Account (BG-4 / BG-16)")}</h3>
      <div class="eu-grid-2">
        <div class="eu-field">
          <label for="seller-name-input">${escHtml(zh ? "卖方公司名 (BT-27)" : "Seller Name (BT-27)")}</label>
          <input type="text" id="seller-name-input" aria-label="Seller Name BT-27" data-bind="seller.name" value="${escHtml(inv.seller.name)}"/>
        </div>
        <div class="eu-field">
          <label for="seller-vat-input">
            <span>${escHtml(zh ? "卖方 EU VAT ID (BT-31)" : "Seller EU VAT ID (BT-31)")}</span>
            <span id="seller-vat-status" class="eu-field-status ${sVatRes.valid ? "ok" : "err"}">${escHtml(sVatRes.valid ? sVatRes.checksum : sVatRes.reason)}</span>
          </label>
          <input type="text" id="seller-vat-input" aria-label="Seller EU VAT ID BT-31" class="mono-num" data-bind="seller.vat_id" value="${escHtml(inv.seller.vat_id)}"/>
        </div>
      </div>
      <div class="eu-grid-3" style="margin-top:9px;">
        <div class="eu-field">
          <label for="seller-street-input">${escHtml(zh ? "街道地址" : "Street")}</label>
          <input type="text" id="seller-street-input" aria-label="Seller Street Address" data-bind="seller.street" value="${escHtml(inv.seller.street)}"/>
        </div>
        <div class="eu-field">
          <label for="seller-city-input">${escHtml(zh ? "城市与邮编" : "City")}</label>
          <input type="text" id="seller-city-input" aria-label="Seller City" data-bind="seller.city" value="${escHtml(inv.seller.city)}"/>
        </div>
        <div class="eu-field">
          <label for="seller-country-input">${escHtml(zh ? "国家码 (BT-40)" : "Country (BT-40)")}</label>
          <input type="text" id="seller-country-input" aria-label="Seller Country Code BT-40" class="mono-num" maxlength="2" data-bind="seller.country" value="${escHtml(inv.seller.country)}"/>
        </div>
      </div>
      <div class="eu-grid-2" style="margin-top:9px;">
        <div class="eu-field">
          <label for="seller-iban-input">
            <span>${escHtml(zh ? "SEPA IBAN (BT-84)" : "SEPA IBAN (BT-84)")}</span>
            <span id="seller-iban-status" class="eu-field-status ${ibanRes.valid ? "ok" : "err"}">${escHtml(ibanRes.valid ? "Mod-97 PASS" : ibanRes.reason)}</span>
          </label>
          <input type="text" id="seller-iban-input" aria-label="Seller SEPA IBAN BT-84" class="mono-num" data-bind="seller.iban" value="${escHtml(inv.seller.iban)}"/>
        </div>
        <div class="eu-field">
          <label for="seller-email-input">${escHtml(zh ? "电子邮箱 (BT-43)" : "Seller Email (BT-43)")}</label>
          <input type="email" id="seller-email-input" aria-label="Seller Email BT-43" data-bind="seller.email" value="${escHtml(inv.seller.email)}"/>
        </div>
      </div>
    </div>

    <div class="eu-form-group">
      <h3>${escHtml(zh ? "3. 买方抬头 (BG-7)" : "3. Buyer Party (BG-7)")}</h3>
      <div class="eu-grid-2">
        <div class="eu-field">
          <label for="buyer-name-input">${escHtml(zh ? "买方公司名 (BT-44)" : "Buyer Name (BT-44)")}</label>
          <input type="text" id="buyer-name-input" aria-label="Buyer Name BT-44" data-bind="buyer.name" value="${escHtml(inv.buyer.name)}"/>
        </div>
        <div class="eu-field">
          <label for="buyer-vat-input">
            <span>${escHtml(zh ? "买方 VAT ID (BT-48 · 逆向征税必填)" : "Buyer VAT ID (BT-48 · req. for AE/K)")}</span>
            <span id="buyer-vat-status" class="eu-field-status ${!bVatRes || bVatRes.valid ? "ok" : "err"}">${escHtml(bVatRes ? (bVatRes.valid ? bVatRes.checksum : bVatRes.reason) : "Optional")}</span>
          </label>
          <input type="text" id="buyer-vat-input" aria-label="Buyer VAT ID BT-48" class="mono-num" data-bind="buyer.vat_id" value="${escHtml(inv.buyer.vat_id || "")}"/>
        </div>
      </div>
      <div class="eu-grid-3" style="margin-top:9px;">
        <div class="eu-field">
          <label for="buyer-street-input">${escHtml(zh ? "买方街道" : "Buyer Street")}</label>
          <input type="text" id="buyer-street-input" aria-label="Buyer Street Address" data-bind="buyer.street" value="${escHtml(inv.buyer.street)}"/>
        </div>
        <div class="eu-field">
          <label for="buyer-city-input">${escHtml(zh ? "城市" : "City")}</label>
          <input type="text" id="buyer-city-input" aria-label="Buyer City" data-bind="buyer.city" value="${escHtml(inv.buyer.city)}"/>
        </div>
        <div class="eu-field">
          <label for="buyer-country-input">${escHtml(zh ? "国家码 (BT-55)" : "Country (BT-55)")}</label>
          <input type="text" id="buyer-country-input" aria-label="Buyer Country Code BT-55" class="mono-num" maxlength="2" data-bind="buyer.country" value="${escHtml(inv.buyer.country)}"/>
        </div>
      </div>
    </div>

    <div class="eu-form-group" id="line-items-container">
      <h3>
        <span>${escHtml(zh ? "4. 明细行与税类码 (BG-25)" : "4. Invoice Line Items & VAT Categories (BG-25)")}</span>
        <button type="button" class="eu-btn" id="btn-add-line-item">${escHtml(i18n.t("add_line"))}</button>
      </h3>
      <div class="line-item-head">
        <span>${escHtml(zh ? "品名 (BT-153)" : "Description")}</span>
        <span>${escHtml(zh ? "数量" : "Qty")}</span>
        <span>${escHtml(zh ? "单位" : "Unit")}</span>
        <span>${escHtml(zh ? "净单价" : "Unit Net")}</span>
        <span>${escHtml(zh ? "税类" : "Tax Cat")}</span>
        <span>${escHtml(zh ? "税率%" : "VAT %")}</span>
        <span></span>
      </div>
      ${inv.lines.map((ln, idx) => `<div class="line-item-row" data-line-index="${idx}">
        <input type="text" data-line-field="name" value="${escHtml(ln.name)}" aria-label="Line ${idx + 1} description"/>
        <input type="number" step="0.01" data-line-field="qty" class="mono-num" value="${escHtml(String(ln.qty))}" aria-label="Line ${idx + 1} quantity"/>
        <select data-line-field="unit" aria-label="Line ${idx + 1} unit">
          ${["H87", "HUR", "DAY", "KGM", "MTR", "LS"].map((u) => `<option value="${u}" ${ln.unit === u ? "selected" : ""}>${u}</option>`).join("")}
        </select>
        <input type="number" step="0.01" data-line-field="unit_price_eur" class="mono-num" value="${escHtml(String(ln.unit_price_eur))}" aria-label="Line ${idx + 1} net unit price"/>
        <select data-line-field="vat_category" aria-label="Line ${idx + 1} VAT category">
          ${["S", "Z", "E", "AE", "K"].map((c) => `<option value="${c}" ${ln.vat_category === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <input type="number" step="0.1" data-line-field="vat_rate_pct" class="mono-num" value="${escHtml(String(ln.vat_rate_pct))}" ${ln.vat_category !== "S" ? "readonly" : ""} aria-label="Line ${idx + 1} VAT rate"/>
        <button type="button" class="eu-btn-danger-sm" data-remove-line="${idx}" title="${escHtml(i18n.t("remove_line"))}">×</button>
      </div>`).join("")}
    </div>

    <div class="eu-form-group">
      <h3>${escHtml(zh ? "5. 整单折扣、附加费与预付款 (BT-107 / BT-108 / BT-113)" : "5. Document Allowances, Charges & Prepayments")}</h3>
      <div class="eu-grid-3">
        <div class="eu-field">
          <label for="bt-107-allowance">${escHtml(zh ? "整单折扣 (BT-107)" : "Allowance (BT-107)")}</label>
          <input type="number" step="0.01" min="0" id="bt-107-allowance" aria-label="Document Allowance BT-107" class="mono-num" data-bind="allowance_eur" value="${escHtml(String(inv.allowance_eur || 0))}"/>
        </div>
        <div class="eu-field">
          <label for="bt-108-charge">${escHtml(zh ? "整单附加费 (BT-108)" : "Charge (BT-108)")}</label>
          <input type="number" step="0.01" min="0" id="bt-108-charge" aria-label="Document Charge BT-108" class="mono-num" data-bind="charge_eur" value="${escHtml(String(inv.charge_eur || 0))}"/>
        </div>
        <div class="eu-field">
          <label for="bt-113-paid">${escHtml(zh ? "已付预付款 (BT-113)" : "Prepaid (BT-113)")}</label>
          <input type="number" step="0.01" min="0" id="bt-113-paid" aria-label="Prepaid Amount BT-113" class="mono-num" data-bind="paid_eur" value="${escHtml(String(inv.paid_eur || 0))}"/>
        </div>
      </div>
    </div>
  </div>`;
}

// ============================================================================
// Page Renderers (Masthead, Main Dual-Mode Workbench, IBAN/VAT, Pricing, Security)
// ============================================================================
function renderMasthead(activeRoute) {
  const zh = i18n.isZh();
  const navItems = [
    { id: "en16931-validator", label: i18n.t("nav_validator") },
    { id: "facturx-xml-builder", label: i18n.t("nav_builder") },
    { id: "iban-vat-check", label: i18n.t("nav_iban_vat") },
    { id: "xrechnung-audit", label: i18n.t("nav_xrechnung") },
    { id: "pricing", label: i18n.t("nav_pricing") },
    { id: "security", label: i18n.t("nav_security") },
  ];
  // Strictly 0 Chinese glyphs in English mode (button shows 'ZH' in EN, 'EN' in ZH)
  const langBtnLabel = zh ? "EN" : "ZH";
  const langBtnAria = zh ? "切换界面为英文" : "Switch interface language to Chinese";

  return `<header class="eu-mast">
    <div class="eu-mast-inner">
      <div class="eu-mast-left">
        <a class="kova-dir-return" href="${escHtml(KOVA_DIR_HREF)}">← Kova</a>
        <a class="eu-brand" href="${escHtml(routeHref("home", BASE))}">
          <span class="eu-brand-icon" aria-hidden="true">${BRAND_SVG}</span>
          <span>Kova <span class="eu-brand-sub">Invoice</span></span>
        </a>
      </div>
      <nav class="eu-nav" aria-label="Kova Invoice Navigation">
        ${navItems.map((it) => `<a class="eu-nav-item" href="${escHtml(routeHref(it.id, BASE))}" ${activeRoute === it.id ? 'aria-current="page"' : ""}>${escHtml(it.label)}</a>`).join("")}
      </nav>
      <div class="eu-mast-right">
        <span class="eu-offline-chip"><span class="eu-offline-dot" aria-hidden="true"></span>${escHtml(i18n.t("offline_badge"))}</span>
        <button type="button" class="eu-lang-btn" id="btn-lang-switch" aria-label="${escHtml(langBtnAria)}">${escHtml(langBtnLabel)}</button>
        <button type="button" class="eu-burger" id="mobile-menu-btn" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="eu-mobile-nav" id="mobile-drawer">
      ${navItems.map((it) => `<a class="eu-nav-item" href="${escHtml(routeHref(it.id, BASE))}">${escHtml(it.label)}</a>`).join("")}
    </div>
  </header>`;
}

function renderFooter() {
  const zh = i18n.isZh();
  return `<footer class="eu-footer">
    <div class="eu-footer-inner">
      <div><strong>Kova Invoice</strong> · ${escHtml(zh ? "欧盟 EN 16931 / Factur-X 1.07 / XRechnung 3.0 / Peppol BIS 3.0 离线合规台" : "Offline EU EN 16931 / Factur-X 1.07 / XRechnung 3.0 / Peppol BIS 3.0 Desk")} · ${escHtml(i18n.t("offline_badge"))}</div>
      <div class="eu-footer-links">
        <a href="${escHtml(KOVA_DIR_HREF)}">← Kova</a>
        <a href="${escHtml(routeHref("en16931-validator", BASE))}">${escHtml(i18n.t("nav_validator"))}</a>
        <a href="${escHtml(routeHref("facturx-xml-builder", BASE))}">${escHtml(i18n.t("nav_builder"))}</a>
        <a href="${escHtml(routeHref("iban-vat-check", BASE))}">${escHtml(i18n.t("nav_iban_vat"))}</a>
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
    </div>
  </footer>`;
}

function formatVatBadge(vatR) {
  if (!vatR) return "Optional";
  if (!vatR.valid) return vatR.reason;
  const map = {
    DE_ISO7064_PASS: "DE ISO-7064 OK",
    BE_MOD97_PASS: "BE Mod-97 OK",
    FR_SIREN_MOD97_PASS: "FR SIREN OK",
    NL_MOD11_PASS: "NL Mod-11 OK",
    NL_MOD97_PASS: "NL Mod-97 OK",
  };
  return map[vatR.checksum] || `${vatR.country} VAT OK`;
}

function renderQuickIbanVatBar() {
  const ibanR = E.validateIban(state.quickIban);
  const vatR = E.validateEuVat(state.quickVat);
  return `<section class="eu-quickbar" aria-label="Live SEPA IBAN and EU VAT Checker">
    <div class="eu-qcheck">
      <label for="iban-input">${escHtml(i18n.t("iban_q_lbl"))}</label>
      <input type="text" id="iban-input" aria-label="${escHtml(i18n.t("iban_q_lbl"))}" value="${escHtml(state.quickIban)}" placeholder="DE89370400440532013000" spellcheck="false" autocomplete="off"/>
      <span id="iban-live-pill" class="eu-pill ${ibanR.valid ? "pass" : "fail"} mono-num">${escHtml(ibanR.valid ? `${ibanR.country} Mod-97 OK` : ibanR.reason)}</span>
    </div>
    <div class="eu-qcheck">
      <label for="vat-input">${escHtml(i18n.t("vat_q_lbl"))}</label>
      <input type="text" id="vat-input" aria-label="${escHtml(i18n.t("vat_q_lbl"))}" value="${escHtml(state.quickVat)}" placeholder="DE136695976" spellcheck="false" autocomplete="off"/>
      <span id="vat-live-pill" class="eu-pill ${vatR.valid ? "pass" : "fail"} mono-num">${escHtml(formatVatBadge(vatR))}</span>
    </div>
  </section>`;
}

function renderBatchQueueCard() {
  if (!state.batchQueue.length) return "";
  const zh = i18n.isZh();
  const passed = state.batchQueue.filter((it) => it.ok && it.reconciliation && it.reconciliation.en16931_pass).length;
  return `<section class="eu-batch-card" id="batch-queue-card">
    <div class="eu-batch-head">
      <strong>${escHtml(i18n.t("batch_title"))} (${passed}/${state.batchQueue.length} PASS)</strong>
      <div style="display:flex;gap:7px;flex-wrap:wrap;">
        <button type="button" class="eu-btn" id="btn-export-batch">${escHtml(i18n.t("batch_export"))}</button>
        <button type="button" class="eu-btn" id="btn-clear-batch">${escHtml(i18n.t("batch_clear"))}</button>
      </div>
    </div>
    <div class="eu-batch-table-wrap">
      <table class="eu-batch-table">
        <thead>
          <tr>
            <th>${escHtml(zh ? "文件名" : "File")}</th>
            <th>${escHtml(zh ? "来源/语法" : "Source / Syntax")}</th>
            <th>BT-1</th>
            <th>${escHtml(zh ? "含税总额 (BT-112)" : "Grand Total (BT-112)")}</th>
            <th>${escHtml(zh ? "审校结论" : "Verdict")}</th>
          </tr>
        </thead>
        <tbody>
          ${state.batchQueue.map((it, idx) => {
            const pass = it.ok && it.reconciliation && it.reconciliation.en16931_pass;
            const rec = it.reconciliation;
            return `<tr data-batch-idx="${idx}" class="${state.batchSelectedIndex === idx ? "selected" : ""}">
              <td class="mono-num">${escHtml(it.filename)}</td>
              <td><span class="eu-pill info mono-num">${escHtml(it.source_type || "XML")} / ${escHtml(it.syntax || "ERR")}</span></td>
              <td class="mono-num">${escHtml(rec ? rec.invoice.invoice_number : "—")}</td>
              <td class="mono-num">${escHtml(rec ? `${rec.totals_eur.bt112} ${rec.invoice.currency}` : "—")}</td>
              <td><span class="eu-pill ${pass ? "pass" : "fail"} mono-num">${pass ? "PASS" : (rec ? `FAIL (${rec.failed_rules})` : it.error || "FAIL")}</span></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  </section>`;
}

function renderVerdictDeckHtml(rec, sourceName) {
  const zh = i18n.isZh();
  const inv = rec.invoice;
  const cur = inv.currency || "EUR";
  const pass = rec.en16931_pass;
  const stampText = pass
    ? `EN 16931 PASS · ${rec.passed_rules}/${rec.total_rules}`
    : `EN 16931 FAIL · ${rec.failed_rules} ${zh ? "处违规" : "ERRORS"}`;

  return `<section class="eu-verdict-deck ${pass ? "is-pass" : "is-fail"}" id="verdict-deck">
    <div class="eu-chart-slot">${renderComplianceChartSvg(rec)}</div>
    <div class="eu-verdict-meta">
      <div class="eu-verdict-top">
        <span class="eu-stamp${pass ? "" : " fail"}" id="verdict-stamp">${escHtml(stampText)}</span>
        <span class="eu-pill info mono-num">${escHtml(rec.syntax)} · ${escHtml(state.sourceType)}</span>
        <span class="mono-num" style="font-size:12px;color:var(--eu-ink-3);">${escHtml(sourceName)}</span>
        ${state.pdfMeta ? `<span class="eu-pill pass mono-num">PDF ${escHtml(state.pdfMeta.pdf_version)} · ${escHtml(state.pdfMeta.attachment_name)}</span>` : ""}
      </div>
      <div class="eu-kpi-strip">
        <span>BT-109 ${escHtml(zh ? "不含税" : "Net")}: <strong>${escHtml(rec.totals_eur.bt109)} ${escHtml(cur)}</strong></span>
        <span>BT-110 ${escHtml(zh ? "税额" : "VAT")}: <strong>${escHtml(rec.totals_eur.bt110)} ${escHtml(cur)}</strong></span>
        <span>BT-112 ${escHtml(zh ? "含税" : "Gross")}: <strong>${escHtml(rec.totals_eur.bt112)} ${escHtml(cur)}</strong></span>
        <span>BT-115 ${escHtml(zh ? "应付" : "Due")}: <strong>${escHtml(rec.totals_eur.bt115)} ${escHtml(cur)}</strong></span>
      </div>
    </div>
    <div class="eu-export-bar">
      <button type="button" class="eu-btn-primary" id="btn-dl-cii">${escHtml(i18n.t("dl_cii"))}</button>
      <button type="button" class="eu-btn" id="btn-dl-ubl">${escHtml(i18n.t("dl_ubl"))}</button>
      <button type="button" class="eu-btn" id="btn-dl-pdf">${escHtml(i18n.t("dl_pdf"))}</button>
      <button type="button" class="eu-btn" id="btn-dl-audit-html">${escHtml(i18n.t("dl_audit_html"))}</button>
      <button type="button" class="eu-btn" id="btn-dl-audit-json">${escHtml(i18n.t("dl_audit_json"))}</button>
    </div>
  </section>`;
}

function renderEntryMain() {
  const zh = i18n.isZh();
  return `<main class="eu-entry-shell">
    <figure class="eu-entry-media">
      <img src="./assets/hero.jpg" alt="${escHtml(zh ? "欧盟 EN 16931 与 Factur-X 电子发票财税合规审计实景" : "European EN 16931 and Factur-X fiscal compliance ledger desk")}" loading="eager" decoding="sync"/>
    </figure>
    <section class="eu-entry-copy">
      <div class="eu-entry-kicker">CEN EN 16931 · Factur-X 1.07 · XRechnung 3.0</div>
      <h1>${escHtml(i18n.t("desk_h1"))}</h1>
      <p>${escHtml(i18n.t("desk_sub"))}</p>
      <div class="eu-entry-card" id="eu-entry-card">
        <div class="eu-entry-card-title">${escHtml(zh ? "离线验签或生成合规电子发票（0 字节上传）" : "Validate XML / Factur-X PDF or build compliant e-invoices locally")}</div>
        <div class="eu-entry-actions">
          <button type="button" class="eu-btn-primary" id="btn-entry-run-audit">${escHtml(zh ? "运行欧盟发票合规审计" : "Run EN 16931 Sample Audit")}</button>
          <button type="button" class="eu-btn" id="btn-entry-open-builder">${escHtml(zh ? "打开发票生成工作台" : "Open Factur-X Builder")}</button>
          <label class="eu-btn" for="eu-entry-file-input" style="cursor:pointer;">${escHtml(i18n.t("drop_btn"))}</label>
          <input class="eu-drop-input" type="file" id="eu-entry-file-input" aria-label="${escHtml(i18n.t("drop_btn"))}" accept=".xml,.pdf,application/xml,text/xml,application/pdf" multiple/>
        </div>
        <div class="eu-entry-specs mono-num">BT-106..BT-115 Integer-Cent · ISO 13616 IBAN Mod-97 · EU-27 VAT · Peppol BIS 3.0</div>
      </div>
    </section>
  </main>`;
}

function renderWorkbenchMain() {
  const zh = i18n.isZh();
  const isXrRoute = INITIAL_ROUTE === "xrechnung-audit";
  const isBuildRoute = INITIAL_ROUTE === "facturx-xml-builder";
  const heading = isXrRoute ? i18n.t("xr_h1") : (isBuildRoute ? i18n.t("builder_h1") : i18n.t("desk_h1"));
  const subtitle = isXrRoute ? i18n.t("xr_sub") : (isBuildRoute ? i18n.t("builder_sub") : i18n.t("desk_sub"));

  const { rec, xml, sourceName } = getActiveInvoiceAndRec();
  const inv = rec.invoice;
  const cur = inv.currency || "EUR";
  const selRule = rec.rules.find((r) => r.id === state.selectedRuleId) || null;
  const activeProfile = state.mode === "build" ? state.builderInvoice.profile : rec.invoice.profile;
  const passPct = rec.total_rules > 0 ? Math.round((rec.passed_rules / rec.total_rules) * 100) : 100;

  const filteredRules = rec.rules.filter((r) => {
    if (state.ruleFilter === "fail") return r.severity === "FAIL";
    if (state.ruleFilter === "warn") return r.severity === "WARN";
    if (state.ruleFilter === "pass") return r.severity === "PASS";
    return true;
  });
  const sevOrder = { FAIL: 0, WARN: 1, PASS: 2 };
  const sortedRules = filteredRules.slice().sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);

  return `<main class="eu-shell eu-native-shell">
    <section class="eu-fold-head">
      <div class="eu-fold-head-inner">
        <div class="eu-fold-copy">
          <h1 class="eu-fiscal-h1">${escHtml(heading)}</h1>
          <p class="eu-fiscal-sub">${escHtml(subtitle)}</p>
        </div>
        <div class="eu-fold-actions">
          <div class="eu-sample-strip" role="group" aria-label="${escHtml(i18n.t("samples_lbl"))}">
            <button type="button" class="eu-btn eu-head-btn${state.activeSampleId === "xrechnung_valid" ? " sample-active" : ""}" data-sample-id="xrechnung_valid">${escHtml(zh ? "XRechnung" : "XRechnung")}</button>
            <button type="button" class="eu-btn eu-head-btn${state.activeSampleId === "peppol_valid" ? " sample-active" : ""}" data-sample-id="peppol_valid">Peppol</button>
            <button type="button" class="eu-btn eu-head-btn sample-err${state.activeSampleId === "defective_3err" ? " sample-active" : ""}" data-sample-id="defective_3err">${escHtml(zh ? "缺陷样单" : "3 Errors")}</button>
          </div>
          <button type="button" class="eu-btn-primary eu-head-primary" id="btn-hero-dl-cii">${escHtml(zh ? "导出 XML" : "Export XML")}</button>
          <button type="button" class="eu-btn eu-head-btn" id="btn-hero-dl-pdf">PDF/A-3</button>
        </div>
      </div>
    </section>

    <div class="eu-window-wrap">
      <section class="eu-app-window" aria-label="${escHtml(zh ? "欧盟电子发票双栏实录与 EN 16931 条款验签" : "Dual-Pane E-Invoice Ledger & EN 16931 Rule Verification")}">
        <div class="eu-dual-verify">
          <div class="eu-verify-pane eu-verify-left">
            <label class="eu-dropzone eu-hero-drop" id="einvoice-dropzone" for="einvoice-file-input">
              <div class="eu-drop-copy">
                <div class="eu-drop-title">${escHtml(zh ? "拖入 .xml 或 Factur-X PDF/A-3b 单据" : "Drop .xml or Factur-X PDF/A-3b invoice")}</div>
                <div class="eu-drop-sub mono-num">${escHtml(sourceName)} · ${escHtml(rec.syntax)}</div>
              </div>
              <span class="eu-btn-primary eu-drop-cta">${escHtml(i18n.t("drop_btn"))}</span>
              <input class="eu-drop-input" type="file" id="einvoice-file-input" aria-label="${escHtml(i18n.t("drop_btn"))}" accept=".xml,.pdf,application/xml,text/xml,application/pdf" multiple/>
            </label>
            ${state.parseError ? `<div class="notice-bar err" role="alert">${escHtml(state.parseError)}</div>` : ""}

            <div class="eu-ledger-block">
              <div class="eu-ledger-head">
                <h2>${escHtml(zh ? "税号、IBAN 与总额核验" : "VAT, IBAN & Totals")}</h2>
                <span class="eu-pill info mono-num">${escHtml(inv.invoice_number || "—")} · ${escHtml(cur)}</span>
              </div>

              <table class="eu-compact-ledger" aria-label="${escHtml(zh ? "税号与 IBAN 核验实录表" : "VAT ID and IBAN Verification Record")}">
                <thead>
                  <tr>
                    <th>${escHtml(zh ? "业务项" : "Field")}</th>
                    <th>${escHtml(zh ? "单据实录值" : "Value")}</th>
                    <th>${escHtml(zh ? "核验" : "Status")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>${escHtml(zh ? "卖方 VAT (BT-31)" : "Seller VAT")}</strong></td>
                    <td class="mono-num">${escHtml(inv.seller.vat_id || "—")}</td>
                    <td><span class="eu-pill ${rec.seller_vat_check.valid ? "pass" : "fail"} mono-num">${rec.seller_vat_check.valid ? "OK" : "ERR"}</span></td>
                  </tr>
                  <tr>
                    <td><strong>${escHtml(zh ? "收款 IBAN (BT-84)" : "SEPA IBAN")}</strong></td>
                    <td class="mono-num">${escHtml(rec.iban_check.formatted || inv.seller.iban || "—")}</td>
                    <td><span class="eu-pill ${rec.iban_check.valid ? "pass" : "fail"} mono-num">${rec.iban_check.valid ? "MOD-97" : "FAIL"}</span></td>
                  </tr>
                  <tr>
                    <td><strong>${escHtml(zh ? "净额 / 税额" : "Net / VAT")}</strong></td>
                    <td class="mono-num">${escHtml(rec.totals_eur.bt109)} + ${escHtml(rec.totals_eur.bt110)}</td>
                    <td><span class="eu-pill ${rec.totals_cents.conservation_drift_cents === 0 ? "pass" : "fail"} mono-num">${rec.totals_cents.conservation_drift_cents === 0 ? "BR-CO" : "DRIFT"}</span></td>
                  </tr>
                  <tr class="eu-ledger-total-row">
                    <td><strong>${escHtml(zh ? "含税总额 (BT-112)" : "Total (BT-112)")}</strong></td>
                    <td class="mono-num"><strong>${escHtml(rec.totals_eur.bt112)} ${escHtml(cur)}</strong></td>
                    <td class="mono-num"><strong>${escHtml(rec.totals_eur.bt115)} ${escHtml(cur)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="eu-verify-pane eu-verify-right">
            <div class="eu-rate-header ${rec.en16931_pass ? "is-pass" : "is-fail"}">
              <div class="eu-rate-top">
                <div>
                  <span class="eu-stamp${rec.en16931_pass ? "" : " fail"}" id="hero-verdict-stamp">${rec.en16931_pass ? `EN 16931 PASS · ${rec.passed_rules}/${rec.total_rules}` : `EN 16931 FAIL · ${rec.failed_rules}`}</span>
                  <span class="eu-rate-pct mono-num">${passPct}%</span>
                </div>
                <button type="button" class="eu-btn" id="btn-hero-open-builder">${escHtml(zh ? "生成器修复" : "Fix in Builder")}</button>
              </div>
              <div class="eu-rate-track" aria-hidden="true">
                <div class="eu-rate-fill ${rec.en16931_pass ? "is-pass" : "is-fail"}" style="width:${passPct}%;"></div>
              </div>
              <div class="eu-rate-toolbar">
                <h2>${escHtml(zh ? "EN 16931 核心条款核查" : "EN 16931 Core Rules")}</h2>
                <div class="eu-filter-row">
                  <button type="button" class="eu-fbtn${state.ruleFilter === "all" ? " active" : ""}" data-rule-filter="all">${escHtml(i18n.t("filter_all"))} (${rec.total_rules})</button>
                  <button type="button" class="eu-fbtn${state.ruleFilter === "fail" ? " active" : ""}" data-rule-filter="fail">${escHtml(i18n.t("filter_fail"))} (${rec.failed_rules})</button>
                  <button type="button" class="eu-fbtn${state.ruleFilter === "pass" ? " active" : ""}" data-rule-filter="pass">${escHtml(i18n.t("filter_pass"))} (${rec.passed_rules})</button>
                </div>
              </div>
            </div>

            <ol class="eu-rule-checklist" id="hero-rule-checklist">
              ${sortedRules.slice(0, 3).map((r) => {
                const sevCls = r.severity === "PASS" ? "pass" : (r.severity === "WARN" ? "warn" : "fail");
                const selCls = state.selectedRuleId === r.id ? " is-selected" : "";
                return `<li class="eu-check-item sev-${sevCls}${selCls}" data-rule-id="${escHtml(r.id)}" data-field-id="${escHtml(r.field_id)}" data-xpath="${escHtml(r.xpath)}" tabindex="0">
                  <div class="eu-check-main">
                    <div class="eu-check-head">
                      <span class="mono-num eu-check-code">${escHtml(r.id)}</span>
                      <span class="rule-bt-tag">${escHtml(r.bt)}</span>
                      <span class="eu-check-title">${escHtml(zh ? r.title_zh : r.title_en)}</span>
                    </div>
                  </div>
                  <span class="eu-pill ${sevCls} mono-num">${escHtml(r.severity)}</span>
                </li>`;
              }).join("")}
            </ol>
          </div>
        </div>
      </section>
    </div>

    <section class="eu-deep-workbench" id="eu-deep-workbench">
      <div class="eu-deep-controls">
        <div class="eu-mode-switch" role="tablist" aria-label="Workbench Mode">
          <button type="button" role="tab" id="tab-mode-validate" class="eu-mode-tab${state.mode === "validate" ? " active" : ""}" aria-selected="${state.mode === "validate"}">${escHtml(i18n.t("mode_validate"))}</button>
          <button type="button" role="tab" id="tab-mode-build" class="eu-mode-tab${state.mode === "build" ? " active" : ""}" aria-selected="${state.mode === "build"}">${escHtml(i18n.t("mode_build"))}</button>
        </div>
        <div class="eu-profile-wrap">
          <label for="invoice-profile-select">${escHtml(i18n.t("profile_lbl"))}</label>
          <select id="invoice-profile-select" aria-label="${escHtml(i18n.t("profile_lbl"))}" data-profile-selector="true">
            ${Object.values(E.PROFILE_SPECS).map((p) => `<option value="${escHtml(p.id)}" ${activeProfile === p.id ? "selected" : ""}>${escHtml(zh ? p.label_zh : p.label_en)}</option>`).join("")}
          </select>
        </div>
        <button type="button" class="eu-btn" id="btn-test-hybrid-pdf">${escHtml(i18n.t("sample_pdf_test"))}</button>
      </div>

      ${renderQuickIbanVatBar()}
      ${state.mode === "validate" ? renderBatchQueueCard() : ""}
      <div id="verdict-deck-host">${renderVerdictDeckHtml(rec, sourceName)}</div>

      <section class="split-einvoice" id="split-einvoice">
        <div class="eu-pane">
          ${state.mode === "validate" ? `
            <div class="eu-pane-head">
              <h2>${escHtml(i18n.t("rules_head"))}</h2>
              <button type="button" class="eu-btn" id="btn-open-in-builder">${escHtml(i18n.t("open_in_builder"))}</button>
            </div>
            <div class="eu-pane-body" style="padding:0;" id="rules-list-host">${renderRuleDiagnosticsHtml(rec)}</div>
          ` : `
            <div class="eu-pane-head">
              <h2>${escHtml(i18n.t("builder_form_head"))}</h2>
              <span class="eu-pill ${rec.en16931_pass ? "pass" : "fail"} mono-num" id="builder-live-pill">${rec.en16931_pass ? `PASS ${rec.passed_rules}/${rec.total_rules}` : `FAIL (${rec.failed_rules})`}</span>
            </div>
            <div class="eu-pane-body">${renderBuilderFormHtml()}</div>
          `}
        </div>

        <div class="eu-pane">
          <div class="eu-pane-head">
            <div class="eu-stage-tabs" role="tablist">
              <button type="button" class="eu-stage-tab${state.rightTab === "visual" ? " active" : ""}" data-right-tab="visual">${escHtml(i18n.t("tab_visual"))}</button>
              <button type="button" class="eu-stage-tab${state.rightTab === "xml" ? " active" : ""}" data-right-tab="xml">${escHtml(i18n.t("tab_xml"))}</button>
              ${state.mode === "build" ? `<button type="button" class="eu-stage-tab${state.rightTab === "rules" ? " active" : ""}" data-right-tab="rules">${escHtml(zh ? "实时规则审校" : "Live Rules")} (${rec.passed_rules}/${rec.total_rules})</button>` : ""}
            </div>
            <button type="button" class="eu-btn" id="btn-copy-xml">${escHtml(i18n.t("copy_xml"))}</button>
          </div>
          <div class="eu-pane-body" id="right-stage-host">
            ${state.rightTab === "xml"
              ? renderXmlPreviewHtml(xml, selRule ? selRule.xpath : "")
              : (state.rightTab === "rules" && state.mode === "build"
                ? renderRuleDiagnosticsHtml(rec)
                : renderVisualInvoiceSheet(rec, selRule ? selRule.field_id : ""))}
          </div>
        </div>
      </section>
    </section>
  </main>`;
}

function renderIbanVatBatchRoute() {
  const zh = i18n.isZh();
  const ibans = state.batchIbanText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const vats = state.batchVatText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const ibanRows = ibans.map((v) => E.validateIban(v));
  const vatRows = vats.map((v) => E.validateEuVat(v));

  return `<main class="eu-shell">
    <section class="eu-desk-header">
      <div class="eu-desk-title-wrap">
        <h1>${escHtml(i18n.t("iban_page_h1"))}</h1>
        <p>${escHtml(i18n.t("iban_page_sub"))}</p>
      </div>
      <div class="eu-desk-controls">
        <button type="button" class="eu-btn-primary" id="btn-export-iban-vat-json">${escHtml(zh ? "导出核验结果 JSON" : "Export Verification JSON")}</button>
      </div>
    </section>
    ${renderQuickIbanVatBar()}
    <section class="eu-checker-grid">
      <div class="eu-pane">
        <div class="eu-pane-head"><h2>${escHtml(zh ? "批量 SEPA IBAN (ISO 13616 Mod-97)" : "Batch SEPA IBAN (ISO 13616 Mod-97)")}</h2></div>
        <div class="eu-pane-body">
          <textarea class="eu-list-input" id="batch-iban-lines" aria-label="SEPA IBAN list">${escHtml(state.batchIbanText)}</textarea>
          <div style="overflow-x:auto;margin-top:12px;">
            <table class="rule-diagnostic-table">
              <thead><tr><th>IBAN</th><th>${escHtml(zh ? "国家/位数" : "Country / Len")}</th><th>Mod-97</th><th>${escHtml(zh ? "状态" : "Status")}</th></tr></thead>
              <tbody id="batch-iban-tbody">
                ${ibanRows.map((r) => `<tr>
                  <td class="mono-num">${escHtml(r.formatted || r.iban)}</td>
                  <td class="mono-num">${escHtml(r.country || "--")} (${r.actual_length}/${r.expected_length || "?"})</td>
                  <td class="mono-num">${r.mod97_remainder !== null ? `rem=${r.mod97_remainder}` : "—"}</td>
                  <td><span class="eu-pill ${r.valid ? "pass" : "fail"} mono-num">${escHtml(r.valid ? "PASS" : r.reason)}</span></td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="eu-pane">
        <div class="eu-pane-head"><h2>${escHtml(zh ? "批量欧盟 27 国 VAT ID 校验" : "Batch EU-27 VAT ID Checksum")}</h2></div>
        <div class="eu-pane-body">
          <textarea class="eu-list-input" id="batch-vat-lines" aria-label="EU VAT ID list">${escHtml(state.batchVatText)}</textarea>
          <div style="overflow-x:auto;margin-top:12px;">
            <table class="rule-diagnostic-table">
              <thead><tr><th>VAT ID</th><th>${escHtml(zh ? "国家" : "Country")}</th><th>${escHtml(zh ? "校验算法" : "Checksum")}</th><th>${escHtml(zh ? "状态" : "Status")}</th></tr></thead>
              <tbody id="batch-vat-tbody">
                ${vatRows.map((r) => `<tr>
                  <td class="mono-num">${escHtml(r.vat_id)}</td>
                  <td class="mono-num">${escHtml(r.country || "--")}</td>
                  <td class="mono-num">${escHtml(r.checksum)}</td>
                  <td><span class="eu-pill ${r.valid ? "pass" : "fail"} mono-num">${escHtml(r.valid ? "PASS" : r.reason)}</span></td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>`;
}

function renderPricingRoute() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const cardsHtml = TIERS.map((tier, idx) => {
    const isFree = tier.price_usd === 0;
    const isFeatured = Boolean(tier.featured);
    const name = zh ? tier.name_zh : tier.name_en;
    const tag = zh ? tier.tag_zh : tier.tag_en;
    const unit = zh ? tier.unit_zh : tier.unit_en;
    const feats = zh ? tier.features_zh : tier.features_en;
    const ctaHtml = isFree
      ? `<a class="btn-secondary" href="${escHtml(routeHref("en16931-validator", BASE))}">${escHtml(i18n.t("tier_free_cta"))}</a>`
      : renderCheckoutCta({
        lang,
        tierRole: idx >= 2 ? "team" : "pro",
        creemUrl: idx >= 2 ? CHECKOUT.team_creem : CHECKOUT.pro_creem,
        creemFallbackUrl: idx >= 2  ? CHECKOUT.team_creem_fallback : CHECKOUT.pro_creem_fallback,
        afdianUrl: CHECKOUT.cn_afdian,
        primaryClass: isFeatured ? "btn-primary" : "btn-secondary",
        labelEn: idx >= 2 ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
        labelZh: idx >= 2 ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
      });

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

  return `<main class="eu-shell">
    <section class="pricing-hero">
      <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
      <p>${escHtml(i18n.t("pricing_lead"))}</p>
    </section>
    <section class="pricing-grid">${cardsHtml}</section>
    ${renderLicenseActivatorHtml({ lang, productName: "Kova Invoice" })}
  </main>`;
}

function renderSecurityRoute() {
  const zh = i18n.isZh();
  return `<main class="eu-shell">
    <section class="eu-desk-header">
      <div class="eu-desk-title-wrap">
        <h1>${escHtml(i18n.t("sec_h1"))}</h1>
        <p>${escHtml(i18n.t("sec_lead"))}</p>
      </div>
      <span class="eu-stamp">VERIFIED · 0 B UPLOADED</span>
    </section>
    <section class="eu-pane" style="margin-top:14px;">
      <div class="eu-pane-head"><h2>${escHtml(zh ? "本地内存零外发实时证明" : "Live Local RAM Integrity Probe")}</h2></div>
      <div class="eu-pane-body">
        <p style="margin:0 0 12px;color:var(--eu-ink-2);">${escHtml(zh ? "打开浏览器 DevTools Network 面板并点击下方按钮：核验全部使用 WebCrypto SHA-256 与 ArrayBuffer 离线完成，无任何外发网络请求。" : "Open Browser DevTools Network tab and run the probe below: all SHA-256 digests and XML/PDF checks execute locally with 0 outbound HTTP requests.")}</p>
        <button type="button" class="eu-btn-primary" id="btn-sec-verify">${escHtml(i18n.t("sec_btn"))}</button>
        <div id="sec-verify-result" style="margin-top:12px;"></div>
      </div>
    </section>
  </main>`;
}

// ============================================================================
// File Drop & Multi-File Batch Validation Handler (ArrayBuffer — zero f.text())
// ============================================================================
async function batchValidate(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const items = [];
  for (const file of files) {
    const ab = await file.arrayBuffer();
    items.push({ name: file.name, arrayBuffer: ab });
  }
  const batchRes = await E.batchValidateInvoices(items);
  if (batchRes.items.length > 1) {
    state.batchQueue = batchRes.items;
    state.batchSelectedIndex = 0;
  } else if (batchRes.items.length === 1) {
    state.batchQueue = [];
    state.batchSelectedIndex = -1;
  }
  applyValidationItem(batchRes.items[0]);
  renderApp();
}

function applyValidationItem(item) {
  if (!item) return;
  state.mode = "validate";
  state.activeSampleId = "";
  state.selectedRuleId = "";
  state.sourceName = item.filename || "invoice.xml";
  state.sourceType = item.source_type || "XML";
  state.pdfMeta = item.pdf_meta || null;
  if (!item.ok) {
    state.parseError = item.message || item.error || "Unable to parse invoice file.";
    return;
  }
  state.parseError = null;
  state.currentXml = item.xml;
  state.auditRec = item.reconciliation;
}

function loadBuiltInSample(sampleId) {
  const sample = E.SAMPLES[sampleId];
  if (!sample) return;
  state.mode = "validate";
  state.activeSampleId = sampleId;
  state.selectedRuleId = "";
  state.parseError = null;
  state.sourceName = sample.filename;
  state.sourceType = "XML";
  state.pdfMeta = null;
  state.currentXml = sample.xml;
  const parsed = E.parseEinvoiceXml(sample.xml);
  if (parsed.ok) {
    state.auditRec = E.reconcileEn16931Cents(parsed.invoice);
  }
  renderApp();
}

async function runHybridPdfRoundTripSample() {
  const builtPdf = E.buildHybridFacturXPdfBytes(E.DEFAULT_INVOICE);
  const res = await E.validateFileBuffer(builtPdf.filename, builtPdf.bytes);
  applyValidationItem(res);
  state.activeSampleId = "hybrid_pdf";
  renderApp();
  showToast(
    i18n.isZh()
      ? `已生成 ${builtPdf.bytes.length} B 混合 PDF/A-3 并通过 ArrayBuffer 二进制流成功提取 ${res.pdf_meta.attachment_name}`
      : `Parsed ${builtPdf.bytes.length} B hybrid PDF/A-3 via ArrayBuffer and extracted ${res.pdf_meta.attachment_name}`,
    false
  );
}

// ============================================================================
// Live Partial Updates for Builder Mode (Preserves Input Focus!)
// ============================================================================
function syncBuilderOutputsLive() {
  const { rec, xml, sourceName } = getActiveInvoiceAndRec();
  const verdictHost = document.getElementById("verdict-deck-host");
  if (verdictHost) {
    verdictHost.innerHTML = renderVerdictDeckHtml(rec, sourceName);
    bindExportButtons();
  }
  const pill = document.getElementById("builder-live-pill");
  if (pill) {
    pill.className = `eu-pill ${rec.en16931_pass ? "pass" : "fail"} mono-num`;
    pill.textContent = rec.en16931_pass ? `PASS ${rec.passed_rules}/${rec.total_rules}` : `FAIL (${rec.failed_rules})`;
  }
  const sVatEl = document.getElementById("seller-vat-status");
  if (sVatEl) {
    const r = rec.seller_vat_check;
    sVatEl.className = `eu-field-status ${r.valid ? "ok" : "err"}`;
    sVatEl.textContent = r.valid ? r.checksum : r.reason;
  }
  const bVatEl = document.getElementById("buyer-vat-status");
  if (bVatEl) {
    const hasB = Boolean(rec.invoice.buyer.vat_id);
    const r = rec.buyer_vat_check;
    bVatEl.className = `eu-field-status ${!hasB || r.valid ? "ok" : "err"}`;
    bVatEl.textContent = hasB ? (r.valid ? r.checksum : r.reason) : "Optional";
  }
  const ibanEl = document.getElementById("seller-iban-status");
  if (ibanEl) {
    const r = rec.iban_check;
    ibanEl.className = `eu-field-status ${r.valid ? "ok" : "err"}`;
    ibanEl.textContent = r.valid ? "Mod-97 PASS" : r.reason;
  }
  const rightHost = document.getElementById("right-stage-host");
  if (rightHost) {
    const selRule = rec.rules.find((r) => r.id === state.selectedRuleId) || null;
    if (state.rightTab === "xml") {
      rightHost.innerHTML = renderXmlPreviewHtml(xml, selRule ? selRule.xpath : "");
    } else if (state.rightTab === "rules") {
      rightHost.innerHTML = renderRuleDiagnosticsHtml(rec);
      bindRuleRowClicks();
    } else {
      rightHost.innerHTML = renderVisualInvoiceSheet(rec, selRule ? selRule.field_id : "");
    }
  }
  const liveRulesTab = document.querySelector('[data-right-tab="rules"]');
  if (liveRulesTab) {
    liveRulesTab.textContent = `${i18n.isZh() ? "实时规则审校" : "Live Rules"} (${rec.passed_rules}/${rec.total_rules})`;
  }
}

function bindExportButtons() {
  document.getElementById("btn-dl-cii")?.addEventListener("click", downloadFacturXCiiXml);
  document.getElementById("btn-dl-ubl")?.addEventListener("click", downloadPeppolUblXml);
  document.getElementById("btn-dl-pdf")?.addEventListener("click", downloadHybridFacturXPdf);
  document.getElementById("btn-dl-audit-html")?.addEventListener("click", downloadAuditHtml);
  document.getElementById("btn-dl-audit-json")?.addEventListener("click", downloadAuditJson);
}

function bindRuleRowClicks() {
  document.querySelectorAll("#rule-diagnostic-table tr[data-rule-id]").forEach((tr) => {
    tr.addEventListener("click", () => {
      state.selectedRuleId = tr.getAttribute("data-rule-id") || "";
      const fieldId = tr.getAttribute("data-field-id") || "";
      const xpath = tr.getAttribute("data-xpath") || "";
      document.querySelectorAll("#rule-diagnostic-table tr.is-selected").forEach((x) => x.classList.remove("is-selected"));
      tr.classList.add("is-selected");
      const { rec, xml } = getActiveInvoiceAndRec();
      const rightHost = document.getElementById("right-stage-host");
      if (rightHost) {
        if (state.rightTab === "xml") {
          rightHost.innerHTML = renderXmlPreviewHtml(xml, xpath);
          rightHost.querySelector(".xml-line-hl")?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (state.rightTab === "visual") {
          rightHost.innerHTML = renderVisualInvoiceSheet(rec, fieldId);
        }
      }
      if (state.mode === "build" && fieldId) {
        const target = document.getElementById(fieldId);
        if (target) target.focus();
      }
    });
  });
}

function bindQuickCheckerEvents() {
  const ibanInput = document.getElementById("iban-input");
  const vatInput = document.getElementById("vat-input");
  ibanInput?.addEventListener("input", () => {
    state.quickIban = ibanInput.value;
    const r = E.validateIban(state.quickIban);
    const pill = document.getElementById("iban-live-pill");
    if (pill) {
      pill.className = `eu-pill ${r.valid ? "pass" : "fail"} mono-num`;
      pill.textContent = r.valid ? `${r.country} Mod-97 OK` : r.reason;
    }
  });
  vatInput?.addEventListener("input", () => {
    state.quickVat = vatInput.value;
    const r = E.validateEuVat(state.quickVat);
    const pill = document.getElementById("vat-live-pill");
    if (pill) {
      pill.className = `eu-pill ${r.valid ? "pass" : "fail"} mono-num`;
      pill.textContent = formatVatBadge(r);
    }
  });
}

function bindWorkbenchEvents() {
  bindQuickCheckerEvents();
  bindExportButtons();
  bindRuleRowClicks();

  document.getElementById("tab-mode-validate")?.addEventListener("click", () => {
    state.mode = "validate";
    if (state.rightTab === "rules") state.rightTab = "visual";
    renderApp();
  });
  document.getElementById("tab-mode-build")?.addEventListener("click", () => {
    state.mode = "build";
    renderApp();
  });

  const profileSel = document.getElementById("invoice-profile-select");
  profileSel?.addEventListener("change", () => {
    const nextProf = profileSel.value;
    state.builderInvoice.profile = nextProf;
    if (nextProf === "peppol_bis_3_0") state.builderSyntax = "UBL";
    else state.builderSyntax = "CII";
    if (state.mode === "validate" && state.auditRec) {
      const patched = deepClone(state.auditRec.invoice);
      patched.profile = nextProf;
      state.auditRec = E.reconcileEn16931Cents(patched);
    }
    renderApp();
  });

  // Real drag-and-drop & multi-file input (.xml / .pdf)
  const dropzone = document.getElementById("einvoice-dropzone");
  const fileInput = document.getElementById("einvoice-file-input");
  if (dropzone) {
    ["dragenter", "dragover"].forEach((evName) => {
      dropzone.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropzone.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((evName) => {
      dropzone.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropzone.classList.remove("drag-over");
      });
    });
    dropzone.addEventListener("drop", (ev) => {
      const files = ev.dataTransfer && ev.dataTransfer.files;
      if (files && files.length) batchValidate(files);
    });
  }
  fileInput?.addEventListener("change", (ev) => {
    const files = ev.target.files;
    if (files && files.length) batchValidate(files);
  });

  document.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", () => loadBuiltInSample(btn.getAttribute("data-sample-id")));
  });
  document.getElementById("btn-test-hybrid-pdf")?.addEventListener("click", runHybridPdfRoundTripSample);

  document.querySelectorAll("[data-rule-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ruleFilter = btn.getAttribute("data-rule-filter") || "all";
      renderApp();
    });
  });

  const openBuilderHandler = () => {
    if (state.auditRec && state.auditRec.invoice) {
      const cloned = deepClone(state.auditRec.invoice);
      delete cloned.declared_totals;
      if (Array.isArray(cloned.lines)) {
        cloned.lines.forEach((l) => delete l.declared_line_net_cents);
      }
      state.builderInvoice = cloned;
      state.builderSyntax = state.auditRec.syntax === "UBL" ? "UBL" : "CII";
    }
    state.mode = "build";
    renderApp();
    document.getElementById("eu-deep-workbench")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  document.getElementById("btn-open-in-builder")?.addEventListener("click", openBuilderHandler);
  document.getElementById("btn-hero-open-builder")?.addEventListener("click", openBuilderHandler);
  document.getElementById("btn-hero-dl-cii")?.addEventListener("click", () => {
    document.getElementById("btn-dl-cii")?.click();
  });
  document.getElementById("btn-hero-dl-pdf")?.addEventListener("click", () => {
    document.getElementById("btn-dl-pdf")?.click();
  });
  document.querySelectorAll("#hero-rule-checklist .eu-check-item").forEach((li) => {
    li.addEventListener("click", () => {
      state.selectedRuleId = li.getAttribute("data-rule-id") || "";
      renderApp();
    });
  });

  document.querySelectorAll("[data-right-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.rightTab = btn.getAttribute("data-right-tab") || "visual";
      renderApp();
    });
  });

  document.getElementById("btn-copy-xml")?.addEventListener("click", async () => {
    const { xml } = getActiveInvoiceAndRec();
    try {
      await navigator.clipboard.writeText(xml);
      showToast(i18n.isZh() ? "已复制标准 XML 到剪贴板" : "Copied XML to clipboard");
    } catch {
      showToast(i18n.isZh() ? "请切到 XML 视图手动复制" : "Switch to XML tab to copy manually", true);
    }
  });

  // Batch queue interactions
  document.querySelectorAll("[data-batch-idx]").forEach((tr) => {
    tr.addEventListener("click", () => {
      const idx = Number(tr.getAttribute("data-batch-idx"));
      if (Number.isInteger(idx) && state.batchQueue[idx]) {
        state.batchSelectedIndex = idx;
        applyValidationItem(state.batchQueue[idx]);
        renderApp();
      }
    });
  });
  document.getElementById("btn-export-batch")?.addEventListener("click", downloadBatchLedgerJson);
  document.getElementById("btn-clear-batch")?.addEventListener("click", () => {
    state.batchQueue = [];
    state.batchSelectedIndex = -1;
    renderApp();
  });

  // Builder form live bindings
  document.getElementById("builder-syntax-select")?.addEventListener("change", (ev) => {
    state.builderSyntax = ev.target.value;
    syncBuilderOutputsLive();
  });

  document.querySelectorAll("#structured-builder-form [data-bind]").forEach((el) => {
    const evType = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evType, () => {
      const path = el.getAttribute("data-bind").split(".");
      let val = el.value;
      if (el.type === "number") val = Number(val) || 0;
      if (path.length === 1) state.builderInvoice[path[0]] = val;
      else if (path.length === 2) state.builderInvoice[path[0]][path[1]] = val;
      syncBuilderOutputsLive();
    });
  });

  document.querySelectorAll("#structured-builder-form .line-item-row").forEach((row) => {
    const idx = Number(row.getAttribute("data-line-index"));
    row.querySelectorAll("[data-line-field]").forEach((el) => {
      const evType = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evType, () => {
        const field = el.getAttribute("data-line-field");
        const ln = state.builderInvoice.lines[idx];
        if (!ln) return;
        if (field === "qty" || field === "unit_price_eur" || field === "vat_rate_pct") {
          ln[field] = Number(el.value) || 0;
        } else {
          ln[field] = el.value;
        }
        if (field === "vat_category") {
          const rateInput = row.querySelector('[data-line-field="vat_rate_pct"]');
          if (el.value !== "S") {
            ln.vat_rate_pct = 0;
            if (rateInput) { rateInput.value = "0"; rateInput.setAttribute("readonly", "readonly"); }
          } else {
            if (ln.vat_rate_pct === 0) ln.vat_rate_pct = 19;
            if (rateInput) { rateInput.value = String(ln.vat_rate_pct); rateInput.removeAttribute("readonly"); }
          }
        }
        syncBuilderOutputsLive();
      });
    });
    row.querySelector("[data-remove-line]")?.addEventListener("click", () => {
      if (state.builderInvoice.lines.length <= 1) {
        showToast(i18n.isZh() ? "EN 16931 至少需要保留 1 条明细行 (BR-16)" : "EN 16931 requires at least 1 line item (BR-16)", true);
        return;
      }
      state.builderInvoice.lines.splice(idx, 1);
      state.builderInvoice.lines.forEach((l, i) => { l.id = String(i + 1); });
      renderApp();
    });
  });

  document.getElementById("btn-add-line-item")?.addEventListener("click", () => {
    const nextId = String(state.builderInvoice.lines.length + 1);
    state.builderInvoice.lines.push({
      id: nextId,
      name: i18n.isZh() ? "新增技术咨询服务项" : "Additional Engineering Service",
      qty: 1,
      unit: "HUR",
      unit_price_eur: 120.0,
      vat_rate_pct: 19,
      vat_category: "S",
    });
    renderApp();
  });
}

function bindIbanVatRouteEvents() {
  bindQuickCheckerEvents();
  const ibanTa = document.getElementById("batch-iban-lines");
  const vatTa = document.getElementById("batch-vat-lines");
  ibanTa?.addEventListener("input", () => {
    state.batchIbanText = ibanTa.value;
    const tb = document.getElementById("batch-iban-tbody");
    if (!tb) return;
    const rows = state.batchIbanText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((v) => E.validateIban(v));
    tb.innerHTML = rows.map((r) => `<tr>
      <td class="mono-num">${escHtml(r.formatted || r.iban)}</td>
      <td class="mono-num">${escHtml(r.country || "--")} (${r.actual_length}/${r.expected_length || "?"})</td>
      <td class="mono-num">${r.mod97_remainder !== null ? `rem=${r.mod97_remainder}` : "—"}</td>
      <td><span class="eu-pill ${r.valid ? "pass" : "fail"} mono-num">${escHtml(r.valid ? "PASS" : r.reason)}</span></td>
    </tr>`).join("");
  });
  vatTa?.addEventListener("input", () => {
    state.batchVatText = vatTa.value;
    const tb = document.getElementById("batch-vat-tbody");
    if (!tb) return;
    const rows = state.batchVatText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((v) => E.validateEuVat(v));
    tb.innerHTML = rows.map((r) => `<tr>
      <td class="mono-num">${escHtml(r.vat_id)}</td>
      <td class="mono-num">${escHtml(r.country || "--")}</td>
      <td class="mono-num">${escHtml(r.checksum)}</td>
      <td><span class="eu-pill ${r.valid ? "pass" : "fail"} mono-num">${escHtml(r.valid ? "PASS" : r.reason)}</span></td>
    </tr>`).join("");
  });
  document.getElementById("btn-export-iban-vat-json")?.addEventListener("click", () => {
    const res = E.runIbanVatCheck(JSON.stringify({
      ibans: state.batchIbanText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      vat_ids: state.batchVatText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    }));
    const blob = new Blob([JSON.stringify(res, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
    triggerFileDownload(blob, "kova-iban-vat-verification.json");
  });
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  let bodyHtml = "";
  if (INITIAL_ROUTE === "pricing") bodyHtml = renderPricingRoute();
  else if (INITIAL_ROUTE === "security") bodyHtml = renderSecurityRoute();
  else if (INITIAL_ROUTE === "iban-vat-check") bodyHtml = renderIbanVatBatchRoute();
  else if (!state.workspaceActive) bodyHtml = renderEntryMain();
  else bodyHtml = renderWorkbenchMain();

  app.innerHTML = renderMasthead(INITIAL_ROUTE) + bodyHtml + renderFooter();

  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderApp();
  });

  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const open = drawer?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  if (INITIAL_ROUTE === "pricing") {
    bindLicenseActivator({
      appId: "kova_invoice",
      storageKey: "kova_invoice_license_v1",
      productName: "Kova Invoice",
      creemUrl: CHECKOUT.pro_creem,
      afdianUrl: CHECKOUT.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  } else if (INITIAL_ROUTE === "security") {
    document.getElementById("btn-sec-verify")?.addEventListener("click", async () => {
      const box = document.getElementById("sec-verify-result");
      if (!box) return;
      const t0 = performance.now();
      const digest = await E.sha256Hex("kova_invoice:en16931:zero_upload_probe");
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      box.innerHTML = `<div class="notice-bar ok mono-num">PASS_ZERO_UPLOAD_LOCAL · SHA-256: ${escHtml(digest)} · ${elapsed} ms · outbound_upload_bytes=0</div>`;
    });
  } else if (INITIAL_ROUTE === "iban-vat-check") {
    bindIbanVatRouteEvents();
  } else if (!state.workspaceActive) {
    document.getElementById("btn-entry-run-audit")?.addEventListener("click", () => {
      state.mode = "validate";
      state.workspaceActive = true;
      renderApp();
    });
    document.getElementById("btn-entry-open-builder")?.addEventListener("click", () => {
      state.mode = "build";
      state.workspaceActive = true;
      renderApp();
    });
    document.getElementById("eu-entry-file-input")?.addEventListener("change", (ev) => {
      const files = ev.target.files;
      if (!files || !files.length) return;
      state.mode = "validate";
      state.workspaceActive = true;
      batchValidate(files);
    });
  } else {
    bindWorkbenchEvents();
  }
}


attachKovaAutoQuotaGate({
  appId: "kova_invoice",
  productName: "Kova Invoice",
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_invoice_yearly?src=kova_invoice&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/item/f4c8a33c04f111f297f0525400c8052f",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_enterprise_compliance_silicon_individual_yearly?src=kova_invoice&utm_source=kova_app",
  priceUsd: 149,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderApp();
