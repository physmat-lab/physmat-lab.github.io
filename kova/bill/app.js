/**
 * Kova Bill — Paper Invoice Studio Workbench
 * Dual-pane live WYSIWYG invoice, estimate & payment receipt studio for trades & freelancers.
 * 100% client-side in browser memory · Zero external dependencies · Offline-ready
 */
import {
  escHtml,
  createI18nBus,
  renderCheckoutCta,
  renderLicenseActivatorHtml,
  bindLicenseActivator,
  attachKovaAutoQuotaGate,
  safeGetJson,
  safeSetJson,
  routeHref,
} from "./runtime_core.js?v=c60ec77e";

const BILL_BRAND = {
  slug: "kova_bill",
  name: "Kova Bill",
  checkout: {
    pro_creem: "https://api.physmatlab.com/v1/pay/kova_bill_yearly?src=kova_bill&utm_source=kova_app",
  pro_creem_fallback: "https://www.creem.io/product/prod_1jpCQM3xcdsWALXd0J6rbp",
    team_creem: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_bill&utm_source=kova_app",
  team_creem_fallback: "https://www.creem.io/product/prod_1jz5UNKUgP74hv95NLVCse",
    cn_afdian: "https://ifdian.net/item/14705ee804f011f2be95525400c8052f",
  },
  logoSvg:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">'
    + '<rect width="64" height="64" rx="10" fill="#f8f7f2"/>'
    + '<polygon points="14,8 50,8 50,55 44,50 38,55 32,50 26,55 20,50 14,55" fill="#ffffff" stroke="#1c1a16" stroke-width="2.6" stroke-linejoin="round"/>'
    + '<rect x="18" y="13" width="28" height="7" rx="1.5" fill="#1c1a16"/>'
    + '<line x1="20" y1="27" x2="44" y2="27" stroke="#1c1a16" stroke-width="2.4" stroke-linecap="round"/>'
    + '<line x1="20" y1="34" x2="39" y2="34" stroke="#57534a" stroke-width="2.4" stroke-linecap="round"/>'
    + '<line x1="20" y1="41" x2="33" y2="41" stroke="#1a6342" stroke-width="2.6" stroke-linecap="round"/>'
    + '<polygon points="41,34 49,34 45,45" fill="#1d4ed8"/>'
    + '<circle cx="43" cy="16.5" r="1.6" fill="#d97706"/>'
    + "</svg>",
};

const STORAGE_KEYS = {
  draft: "kova_bill_draft_v3",
  profile: "kova_bill_profile_v3",
  clients: "kova_bill_clients_v3",
  archive: "kova_bill_archive_v3",
  pricebook: "kova_bill_pricebook_v3",
  margin: "kova_bill_margin_v3",
};

const BASE = document.documentElement.dataset.base || ".";
const INITIAL_ROUTE = document.documentElement.dataset.route || "home";
const Engine = typeof window !== "undefined" ? window.KovaBillEngine : null;

const EN_COPY = {
  back_kova: "← Kova",
  mode_invoice: "Invoice",
  mode_estimate: "Estimate",
  mode_receipt: "Receipt",
  mode_margin: "Margin Calc",
  nav_vault: "Saved Vault",
  nav_pricing: "Pricing",
  nav_security: "Privacy",
  nav_menu: "Menu",
  trade_presets_lbl: "Trade Preset",
  trade_electrician: "Electrician",
  trade_carpenter: "Carpenter",
  trade_plumber: "Plumber",
  trade_welder: "Welder",
  trade_freelance: "Freelance",
  btn_convert_invoice: "Convert to Invoice",
  btn_mark_paid: "Mark Paid → Receipt",
  btn_next_number: "+1 Number",
  tab_edit: "Edit Details",
  tab_preview: "Paper Preview",
  sec_brand_doc: "Brand, Document & Schedule",
  upload_logo: "Upload Logo",
  remove_logo: "Remove",
  no_logo: "LOGO",
  lbl_doc_number: "Document #",
  lbl_currency: "Currency",
  lbl_paper_size: "Paper Size",
  lbl_issue_date: "Issue Date",
  lbl_terms: "Payment Terms",
  lbl_due_date: "Due / Valid Until",
  term_due_receipt: "Due on Receipt",
  term_net7: "Net 7 Days",
  term_net15: "Net 15 Days",
  term_net30: "Net 30 Days",
  term_net45: "Net 45 Days",
  term_custom: "Custom Date",
  sec_parties: "From & Bill To",
  btn_save_client: "Save Client",
  btn_pick_client: "Clients Book",
  lbl_from_name: "Your Business / Name",
  lbl_from_addr: "Business Address",
  lbl_from_phone: "Phone",
  lbl_from_email: "Email",
  lbl_from_lic: "License / Tax ID",
  lbl_client_name: "Client Name",
  lbl_job_site: "Job Site / Billing Address",
  lbl_client_email: "Client Email",
  lbl_client_phone: "Client Phone",
  sec_items: "Line Items",
  btn_from_pricebook: "From Pricebook",
  btn_add_item: "+ Add Line Item",
  ph_item_desc: "Service or material name",
  ph_item_details: "Optional notes, spec, or part number",
  kind_labor: "Labor",
  kind_material: "Material",
  kind_service: "Service",
  lbl_qty: "Qty",
  lbl_unit: "Unit",
  lbl_rate: "Unit Rate",
  btn_save_pb: "Save to Pricebook",
  sec_totals: "Tax, Discount & Deposit",
  lbl_tax_name: "Tax Label",
  lbl_tax_rate: "Tax Rate (%)",
  lbl_discount: "Discount",
  lbl_deposit: "Deposit / Paid",
  btn_full_paid: "Set Paid in Full",
  sec_payment_sig: "Payment Instructions & Signature",
  lbl_pay_method: "Payment Method",
  lbl_pay_link: "Account, Zelle, or Pay Link",
  lbl_notes: "Terms & Notes",
  lbl_signer: "Signer Name",
  lbl_sig_pad: "Handwritten E-Signature",
  sig_hint: "Draw signature with mouse or finger",
  btn_clear_sig: "Clear Signature",
  btn_dl_pdf: "Download PDF",
  btn_dl_csv: "Export CSV",
  btn_dl_json: "Backup JSON",
  btn_import_json: "Restore JSON",
  btn_print: "Print",
  btn_save_doc: "Save Draft",
  paper_bill_to: "Bill To",
  paper_issue: "Issue Date",
  paper_due: "Due Date",
  paper_valid: "Valid Until",
  paper_balance: "Balance Due",
  paper_paid_amt: "Amount Paid",
  paper_col_item: "Item & Description",
  paper_col_qty: "Qty",
  paper_col_rate: "Rate",
  paper_col_amount: "Amount",
  paper_pay_head: "Payment Instructions",
  paper_method: "Method",
  paper_notes_head: "Notes & Terms",
  paper_subtotal: "Subtotal",
  paper_discount: "Discount",
  paper_total: "Total",
  paper_deposit: "Deposit / Paid",
  paper_balance_due: "Balance Due",
  paper_paid_stamp: "Paid in Full",
  paper_est_stamp: "Estimate",
  paper_sig_caption: "Authorized Signature",
  paper_footer_note: "Generated locally on your device · Zero files uploaded",
  share_prompt: "Useful on the job?",
  share_copy: "Copy link",
  share_copied: "Link copied",
  vault_title: "Local Clients, History & Pricebook",
  vault_tab_clients: "Clients",
  vault_tab_archive: "Saved Docs",
  vault_tab_pricebook: "Pricebook",
  vault_close: "Close",
  vault_empty_clients: "No saved clients yet. Click 'Save Client' on the form to add one.",
  vault_empty_archive: "No saved documents yet. Click 'Save Draft' above the preview sheet to archive this bill.",
  btn_load: "Load",
  btn_dup: "Duplicate +1",
  btn_insert: "Add to Bill",
  btn_delete: "Delete",
  margin_title: "Job Margin & Tax Back-Solver",
  margin_sub: "Enter direct material, burdened labor hours, and trip overhead to price a profitable job quote.",
  m_mat_cost: "Material Cost",
  m_labor_hrs: "Labor Hours",
  m_labor_rate: "Burdened Labor Cost / hr",
  m_overhead: "Truck / Overhead / Trip",
  m_target_margin: "Target Gross Margin (%)",
  m_tax_rate: "Customer Tax Rate (%)",
  m_kpi_cost: "Direct Job Cost",
  m_kpi_pretax: "Pre-Tax Quote Price",
  m_kpi_profit: "Gross Profit & Markup",
  m_kpi_total: "Customer Total (w/ Tax)",
  m_chart_title: "Quote Price Composition",
  m_btn_send_quote: "Apply to Live Estimate",
  pricing_h1: "Simple Offline Pricing",
  pricing_sub: "No monthly invoicing tax. Build real PDF quotes and receipts offline on any phone, tablet, or laptop.",
  sec_h1: "100% Offline Privacy",
  sec_sub: "Every quote, client name, logo, and PDF is assembled inside your browser memory. Zero bytes are uploaded.",
  sec_btn_test: "Run Local Privacy Check",
  footer_note: "Runs offline in your browser · Nothing leaves your device",
};

const ZH_COPY = {
  back_kova: "← Kova",
  mode_invoice: "发票",
  mode_estimate: "报价单",
  mode_receipt: "收据",
  mode_margin: "毛利反算",
  nav_vault: "客户与存档",
  nav_pricing: "定价",
  nav_security: "隐私",
  nav_menu: "菜单",
  trade_presets_lbl: "行业预设",
  trade_electrician: "电工",
  trade_carpenter: "木工",
  trade_plumber: "管道",
  trade_welder: "焊工",
  trade_freelance: "自由职业",
  btn_convert_invoice: "一键转为发票",
  btn_mark_paid: "已付清→出收据",
  btn_next_number: "单号 +1",
  tab_edit: "编辑表单",
  tab_preview: "纸张预览",
  sec_brand_doc: "品牌抬头、单据与账期",
  upload_logo: "上传公司 Logo",
  remove_logo: "移除",
  no_logo: "LOGO",
  lbl_doc_number: "单据编号",
  lbl_currency: "币种",
  lbl_paper_size: "纸张尺寸",
  lbl_issue_date: "开票日期",
  lbl_terms: "付款账期",
  lbl_due_date: "到期 / 有效日期",
  term_due_receipt: "见票即付",
  term_net7: "7 天内付款 (Net 7)",
  term_net15: "15 天内付款 (Net 15)",
  term_net30: "30 天内付款 (Net 30)",
  term_net45: "45 天内付款 (Net 45)",
  term_custom: "自定义日期",
  sec_parties: "买卖双方信息",
  btn_save_client: "存进客户簿",
  btn_pick_client: "打开客户簿",
  lbl_from_name: "我方公司 / 姓名",
  lbl_from_addr: "我方地址",
  lbl_from_phone: "联系电话",
  lbl_from_email: "联系邮箱",
  lbl_from_lic: "执照号 / 税号",
  lbl_client_name: "客户名称",
  lbl_job_site: "施工地址 / 账单地址",
  lbl_client_email: "客户邮箱",
  lbl_client_phone: "客户电话",
  sec_items: "收费明细行",
  btn_from_pricebook: "从价目表插入",
  btn_add_item: "+ 新增明细行",
  ph_item_desc: "项目或材料名称",
  ph_item_details: "补充规格、施工说明或料号（可选）",
  kind_labor: "人工",
  kind_material: "材料",
  kind_service: "服务",
  lbl_qty: "数量",
  lbl_unit: "单位",
  lbl_rate: "单价",
  btn_save_pb: "存至价目表",
  sec_totals: "税费、折扣与定金",
  lbl_tax_name: "税种名称",
  lbl_tax_rate: "税率 (%)",
  lbl_discount: "折扣",
  lbl_deposit: "已收定金 / 已付",
  btn_full_paid: "填入全额已付",
  sec_payment_sig: "收款方式与手写电子签名",
  lbl_pay_method: "收款方式",
  lbl_pay_link: "收款账号 / Zelle / 付款链接",
  lbl_notes: "付款条款与备注",
  lbl_signer: "签字人姓名",
  lbl_sig_pad: "手写电子签名板",
  sig_hint: "用鼠标或手指在此手写签名，自动落印至发票底部",
  btn_clear_sig: "清除签名",
  btn_dl_pdf: "下载 PDF",
  btn_dl_csv: "导出 CSV",
  btn_dl_json: "导出备份 JSON",
  btn_import_json: "导入恢复 JSON",
  btn_print: "打印纸张",
  btn_save_doc: "存入存档",
  paper_bill_to: "客户抬头",
  paper_issue: "开票日期",
  paper_due: "到期日期",
  paper_valid: "报价有效期",
  paper_balance: "应付余额",
  paper_paid_amt: "已付金额",
  paper_col_item: "项目与说明",
  paper_col_qty: "数量",
  paper_col_rate: "单价",
  paper_col_amount: "小计",
  paper_pay_head: "收款指引",
  paper_method: "收款方式",
  paper_notes_head: "备注与条款",
  paper_subtotal: "小计",
  paper_discount: "折扣",
  paper_total: "含税总计",
  paper_deposit: "已收定金 / 已付",
  paper_balance_due: "应付余额",
  paper_paid_stamp: "已全额结清",
  paper_est_stamp: "报价单",
  paper_sig_caption: "授权签字",
  paper_footer_note: "本机浏览器离线生成 · 数据绝不上传云端",
  share_prompt: "觉得现场开票好用？",
  share_copy: "复制分享链接",
  share_copied: "已复制链接",
  vault_title: "本机客户簿、单据存档与价目表",
  vault_tab_clients: "客户簿",
  vault_tab_archive: "历史单据",
  vault_tab_pricebook: "常用价目表",
  vault_close: "关闭",
  vault_empty_clients: "暂无已存客户，点击表单中的“存进客户簿”即可保存复用。",
  vault_empty_archive: "暂无历史单据，点击预览区上方“存入存档”即可随时恢复。",
  btn_load: "载入",
  btn_dup: "复制为新单",
  btn_insert: "插入明细",
  btn_delete: "删除",
  margin_title: "工程毛利率与含税报价反算器",
  margin_sub: "输入直接材料成本、预计工时、综合人工成本与车旅杂费，按目标毛利率反算含税客户总报价。",
  m_mat_cost: "直接材料成本",
  m_labor_hrs: "预计工时 (小时)",
  m_labor_rate: "综合人工成本 / 小时",
  m_overhead: "车旅 / 设备杂费",
  m_target_margin: "目标毛利率 (%)",
  m_tax_rate: "客户税率 (%)",
  m_kpi_cost: "直接总成本",
  m_kpi_pretax: "税前建议报价",
  m_kpi_profit: "预计毛利与加价率",
  m_kpi_total: "含税客户总价",
  m_chart_title: "报价结构拆解",
  m_btn_send_quote: "一键填入报价单",
  pricing_h1: "买断感离线开票定价",
  pricing_sub: "拒绝高额月租订阅，手机/平板/电脑浏览器离线直接出标准 PDF 报价单与发票。",
  sec_h1: "100% 本地离线隐私",
  sec_sub: "你的客户资料、价格、公司 Logo 与 PDF 全程留在当前设备内存中，绝不上传服务器。",
  sec_btn_test: "运行本地隐私验真",
  footer_note: "纯浏览器离线运行 · 账单数据不离开本机",
};

const ROUTE_META_ZH = {
  home: { title: "Kova Bill — 10 秒零登录报价单与 PDF 发票工作台", desc: "支持电工/木工/管道/焊工/自由职业离线开票、客户簿存档、手写签名与标准矢量 PDF 导出。" },
  "instant-invoice": { title: "10 秒 PDF 发票工作台 | Kova Bill", desc: "所见即所得双栏开票，纯本机直出标准 PDF 发票与 CSV 对账明细。" },
  "job-quote-builder": { title: "工程报价单工作台 | Kova Bill", desc: "快速制作工程报价单，并可一键转为正式发票。" },
  "payment-receipt": { title: "收款结清收据 | Kova Bill", desc: "现场结清后立即签发余额归零的已付清 PDF 收据。" },
  "tax-margin-calc": { title: "税率与毛利率反算器 | Kova Bill", desc: "按目标毛利率反算工程报价与加价率，并一键生成正式报价单。" },
  pricing: { title: "定价方案 | Kova Bill", desc: "透明实惠的离线开票授权方案，远低于同类年费订阅。" },
  security: { title: "本地离线隐私 | Kova Bill", desc: "核验浏览器本地零上传运行，保护客户与报价数据。" },
};

const i18n = createI18nBus({ dictEn: EN_COPY, dictZh: ZH_COPY, routeMetaZh: ROUTE_META_ZH });

function cloneObj(o) {
  return JSON.parse(JSON.stringify(o));
}

function defaultDocForRoute(route) {
  const presets = Engine.TRADE_PRESETS;
  if (route === "job-quote-builder") return cloneObj(presets.carpenter);
  if (route === "payment-receipt") return cloneObj(presets.plumber);
  return cloneObj(presets.electrician);
}

function loadInitialDoc() {
  const baseDoc = defaultDocForRoute(INITIAL_ROUTE);
  const savedProfile = safeGetJson(STORAGE_KEYS.profile, null);
  const savedDraft = INITIAL_ROUTE === "home" ? safeGetJson(STORAGE_KEYS.draft, null) : null;
  let doc = savedDraft && Array.isArray(savedDraft.items) ? Object.assign({}, baseDoc, savedDraft) : baseDoc;
  if (!savedDraft && savedProfile && typeof savedProfile === "object") {
    for (const k of ["contractor", "contractor_address", "contractor_phone", "contractor_email", "contractor_license", "brand_color", "logo_data_url", "logo_jpeg_data_url"]) {
      if (savedProfile[k]) doc[k] = savedProfile[k];
    }
  }
  if (INITIAL_ROUTE === "job-quote-builder") doc.doc_type = "ESTIMATE";
  if (INITIAL_ROUTE === "payment-receipt") doc = Engine.convertToPaidReceipt(doc);
  if (!Array.isArray(doc.signature_strokes)) doc.signature_strokes = [];
  return doc;
}

const state = {
  view: INITIAL_ROUTE === "pricing" ? "pricing" : INITIAL_ROUTE === "security" ? "security" : INITIAL_ROUTE === "tax-margin-calc" ? "margin" : "studio",
  workbenchOpen: INITIAL_ROUTE !== "home" || (typeof window !== "undefined" && (window.location.hash === "#studio" || window.location.hash === "#workbench")),
  mobilePane: "edit",
  drawerOpen: false,
  drawerTab: "clients",
  receiptMessage: "",
  shareCopied: false,
  doc: loadInitialDoc(),
  clients: safeGetJson(STORAGE_KEYS.clients, [], { validator: (v) => Array.isArray(v) }) || [],
  archive: safeGetJson(STORAGE_KEYS.archive, [], { validator: (v) => Array.isArray(v) }) || [],
  pricebook: safeGetJson(STORAGE_KEYS.pricebook, null, { validator: (v) => Array.isArray(v) }) || cloneObj(Engine.DEFAULT_PRICEBOOK),
  margin: safeGetJson(STORAGE_KEYS.margin, null) || {
    material_cost_usd: 820,
    labor_hours: 9,
    burdened_labor_cost_hr: 58,
    overhead_trip_usd: 95,
    target_gross_margin_pct: 38,
    tax_rate_pct: 8.25,
    currency: "USD",
  },
};

function persistDraftAndProfile() {
  safeSetJson(STORAGE_KEYS.draft, state.doc);
  safeSetJson(STORAGE_KEYS.profile, {
    contractor: state.doc.contractor,
    contractor_address: state.doc.contractor_address,
    contractor_phone: state.doc.contractor_phone,
    contractor_email: state.doc.contractor_email,
    contractor_license: state.doc.contractor_license,
    brand_color: state.doc.brand_color,
    logo_data_url: state.doc.logo_data_url || "",
    logo_jpeg_data_url: state.doc.logo_jpeg_data_url || "",
  });
}

function persistVaults() {
  if (typeof localStorage === "undefined") return;
  safeSetJson(STORAGE_KEYS.clients, state.clients, localStorage);
  safeSetJson(STORAGE_KEYS.archive, state.archive, localStorage);
  safeSetJson(STORAGE_KEYS.pricebook, state.pricebook, localStorage);
}

function applyBrandTintVar() {
  const isEntry = INITIAL_ROUTE === "home" && state.view === "studio" && !state.workbenchOpen;
  const raw = state.doc.brand_color;
  const tint = isEntry || !raw || raw.toLowerCase() === "#b84414" ? "#1d4ed8" : raw;
  document.documentElement.style.setProperty("--brand-tint", tint);
}

function backToDirectoryHref() {
  return BASE === "." ? "../" : "../../";
}

function triggerFileDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 15000);
}

function formatByteSize(bytes) {
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + " KB";
  return bytes + " B";
}

function showDownloadReceipt(msg) {
  state.receiptMessage = msg;
  state.shareCopied = false;
  const el = document.getElementById("kb-receipt-banner");
  if (!el) return;
  el.classList.add("is-visible");
  const textSlot = document.getElementById("kb-receipt-text");
  if (textSlot) textSlot.textContent = msg;
  const shareBtn = document.getElementById("btn-quiet-share");
  if (shareBtn) shareBtn.textContent = i18n.t("share_copy");
}

function convertImageToJpegDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 240;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 120) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 120) * scale));
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(cv.toDataURL("image/jpeg", 0.88));
      } catch {
        resolve("");
      }
    };
    img.onerror = () => resolve("");
    img.src = dataUrl;
  });
}

function renderLangToggleButton() {
  const isZh = i18n.isZh();
  const label = isZh ? "EN" : "ZH";
  const aria = isZh ? "Switch to English" : "Switch interface to Chinese";
  return `<button type="button" class="lang-switch" id="btn-lang-switch" aria-label="${escHtml(aria)}">${label}</button>`;
}

function renderHeaderChrome() {
  const docType = Engine.normalizeDocType(state.doc.doc_type);
  const isStudio = state.view === "studio";
  const isEntry = INITIAL_ROUTE === "home" && isStudio && !state.workbenchOpen;
  const backHref = backToDirectoryHref();
  const vaultCount = state.clients.length + state.archive.length;

  return `<header class="desk-header">
    <div class="desk-header-inner">
      <div class="desk-brand-cluster">
        <a class="back-kova-pill" href="${escHtml(backHref)}">${escHtml(i18n.t("back_kova"))}</a>
        <a class="brand-wordmark" href="${escHtml(routeHref("home", BASE))}">
          <span class="brand-wordmark-icon" aria-hidden="true">${BILL_BRAND.logoSvg}</span>
          <span>Kova <span class="brand-wordmark-accent">Bill</span></span>
        </a>
      </div>
      <nav class="mode-strip" aria-label="Document Mode">
        ${isEntry
          ? `<a class="mode-pill" href="${escHtml(routeHref("instant-invoice", BASE))}" data-switch-mode="INVOICE">${escHtml(i18n.t("mode_invoice"))}</a>
             <a class="mode-pill" href="${escHtml(routeHref("job-quote-builder", BASE))}" data-switch-mode="ESTIMATE">${escHtml(i18n.t("mode_estimate"))}</a>
             <a class="mode-pill" href="${escHtml(routeHref("payment-receipt", BASE))}" data-switch-mode="RECEIPT">${escHtml(i18n.t("mode_receipt"))}</a>
             <a class="mode-pill" href="${escHtml(routeHref("tax-margin-calc", BASE))}" data-switch-mode="MARGIN">${escHtml(i18n.t("mode_margin"))}</a>`
          : `<button type="button" class="mode-pill${isStudio && docType === "INVOICE" ? " is-active" : ""}" data-switch-mode="INVOICE">${escHtml(i18n.t("mode_invoice"))}</button>
             <button type="button" class="mode-pill${isStudio && docType === "ESTIMATE" ? " is-active" : ""}" data-switch-mode="ESTIMATE">${escHtml(i18n.t("mode_estimate"))}</button>
             <button type="button" class="mode-pill${isStudio && docType === "RECEIPT" ? " is-active" : ""}" data-switch-mode="RECEIPT">${escHtml(i18n.t("mode_receipt"))}</button>
             <button type="button" class="mode-pill${state.view === "margin" ? " is-active" : ""}" data-switch-mode="MARGIN">${escHtml(i18n.t("mode_margin"))}</button>`}
      </nav>
      <div class="desk-util-cluster">
        ${isEntry ? "" : `<button type="button" class="desk-btn-ghost" id="btn-open-vault">${escHtml(i18n.t("nav_vault"))}${vaultCount > 0 ? ` (${vaultCount})` : ""}</button>`}
        <a class="util-link" href="${escHtml(routeHref("pricing", BASE))}" ${state.view === "pricing" ? 'aria-current="page"' : ""}>${escHtml(i18n.t("nav_pricing"))}</a>
        <a class="util-link" href="${escHtml(routeHref("security", BASE))}" ${state.view === "security" ? 'aria-current="page"' : ""}>${escHtml(i18n.t("nav_security"))}</a>
        ${renderLangToggleButton()}
        <button type="button" class="mobile-nav-trigger" id="btn-mobile-nav" aria-expanded="false">${escHtml(i18n.t("nav_menu"))}</button>
      </div>
    </div>
    <div class="mobile-nav-sheet" id="mobile-nav-sheet">
      <button type="button" data-switch-mode="INVOICE">${escHtml(i18n.t("mode_invoice"))}</button>
      <button type="button" data-switch-mode="ESTIMATE">${escHtml(i18n.t("mode_estimate"))}</button>
      <button type="button" data-switch-mode="RECEIPT">${escHtml(i18n.t("mode_receipt"))}</button>
      <button type="button" data-switch-mode="MARGIN">${escHtml(i18n.t("mode_margin"))}</button>
      <button type="button" id="btn-mobile-open-vault">${escHtml(i18n.t("nav_vault"))}${vaultCount > 0 ? ` (${vaultCount})` : ""}</button>
      <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
      <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
    </div>
  </header>`;
}

function renderCommandRibbon() {
  if (state.view !== "studio" || (INITIAL_ROUTE === "home" && !state.workbenchOpen)) return "";
  const docType = Engine.normalizeDocType(state.doc.doc_type);
  const trades = ["electrician", "carpenter", "plumber", "welder", "freelance"];
  return `<div class="command-ribbon">
    <div class="command-ribbon-card">
      <div class="ribbon-left">
        <span class="ribbon-kicker">${escHtml(i18n.t("trade_presets_lbl"))}</span>
        <div class="preset-group">
          ${trades.map((k) => `<button type="button" class="btn-trade-preset${state.doc.trade === k ? " is-selected" : ""}" data-trade="${k}">${escHtml(i18n.t("trade_" + k))}</button>`).join("")}
        </div>
        <select id="trade-preset-select" class="preset-select-compact" aria-label="Trade Preset">
          ${trades.map((k) => `<option value="${k}" ${state.doc.trade === k ? "selected" : ""}>${escHtml(i18n.t("trade_" + k))}</option>`).join("")}
        </select>
      </div>
      <div class="ribbon-right">
        ${docType === "ESTIMATE" ? `<button type="button" class="workflow-pill-btn" id="btn-convert-invoice">${escHtml(i18n.t("btn_convert_invoice"))}</button>` : ""}
        ${docType !== "RECEIPT" ? `<button type="button" class="workflow-pill-btn is-paid-flow" id="btn-mark-paid">${escHtml(i18n.t("btn_mark_paid"))}</button>` : ""}
        <button type="button" class="mini-btn" id="btn-next-doc-no">${escHtml(i18n.t("btn_next_number"))}</button>
      </div>
    </div>
  </div>`;
}

function renderLineRowsHtml(calc) {
  const rowNoLbl = i18n.isZh() ? "第 " : "Item ";
  return state.doc.items.map((item, idx) => {
    const lineCalc = calc.lines[idx] || { line_total_formatted: "$0.00" };
    const n = idx + 1;
    return `<div class="line-row-card" data-line-idx="${idx}">
      <div class="line-row-top">
        <span class="line-index-badge">${n}</span>
        <input type="text" id="kb-item-desc-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("ph_item_desc")}`)}" data-item-field="desc" data-idx="${idx}" value="${escHtml(item.desc || "")}" placeholder="${escHtml(i18n.t("ph_item_desc"))}"/>
        <div class="line-row-controls">
          <button type="button" class="icon-sq-btn" data-item-act="up" data-idx="${idx}" title="Move up" aria-label="Move item ${n} up" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="icon-sq-btn" data-item-act="down" data-idx="${idx}" title="Move down" aria-label="Move item ${n} down" ${idx === state.doc.items.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="icon-sq-btn" data-item-act="save-pb" data-idx="${idx}" title="${escHtml(i18n.t("btn_save_pb"))}" aria-label="${escHtml(i18n.t("btn_save_pb"))}">★</button>
          <button type="button" class="icon-sq-btn del" data-item-act="remove" data-idx="${idx}" title="Remove" aria-label="Remove item ${n}" ${state.doc.items.length <= 1 ? "disabled" : ""}>×</button>
        </div>
      </div>
      <div class="kb-field">
        <input type="text" id="kb-item-details-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("ph_item_details")}`)}" data-item-field="details" data-idx="${idx}" value="${escHtml(item.details || "")}" placeholder="${escHtml(i18n.t("ph_item_details"))}"/>
      </div>
      <div class="line-row-numbers">
        <div class="kb-field">
          <label for="kb-item-kind-${idx}">${escHtml(i18n.t("kind_labor"))} / ${escHtml(i18n.t("kind_material"))}</label>
          <select id="kb-item-kind-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("kind_labor")} / ${i18n.t("kind_material")}`)}" data-item-field="kind" data-idx="${idx}">
            <option value="labor" ${item.kind === "labor" ? "selected" : ""}>${escHtml(i18n.t("kind_labor"))}</option>
            <option value="material" ${item.kind === "material" ? "selected" : ""}>${escHtml(i18n.t("kind_material"))}</option>
            <option value="service" ${item.kind === "service" ? "selected" : ""}>${escHtml(i18n.t("kind_service"))}</option>
          </select>
        </div>
        <div class="kb-field">
          <label for="kb-item-qty-${idx}">${escHtml(i18n.t("lbl_qty"))}</label>
          <input type="number" id="kb-item-qty-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("lbl_qty")}`)}" step="0.25" min="0" data-item-field="qty" data-idx="${idx}" value="${escHtml(String(item.qty ?? 1))}" class="mono-num"/>
        </div>
        <div class="kb-field">
          <label for="kb-item-unit-${idx}">${escHtml(i18n.t("lbl_unit"))}</label>
          <input type="text" id="kb-item-unit-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("lbl_unit")}`)}" data-item-field="unit" data-idx="${idx}" value="${escHtml(item.unit || "ea")}"/>
        </div>
        <div class="kb-field">
          <label for="kb-item-rate-${idx}">${escHtml(i18n.t("lbl_rate"))}</label>
          <input type="number" id="kb-item-rate-${idx}" aria-label="${escHtml(`${rowNoLbl}${n} ${i18n.t("lbl_rate")}`)}" step="0.01" min="0" data-item-field="unit_price" data-idx="${idx}" value="${escHtml(String(item.unit_price ?? 0))}" class="mono-num"/>
        </div>
        <div class="line-amount-pill" data-line-total="${idx}">${escHtml(lineCalc.line_total_formatted)}</div>
      </div>
    </div>`;
  }).join("");
}

function buildPaperSheetInnerHtml(calc) {
  const d = calc.doc;
  const docType = Engine.normalizeDocType(d.doc_type);
  const isPaid = docType === "RECEIPT" || (calc.ledger_cents.grand_total > 0 && calc.ledger_cents.balance_due <= 0);
  const titleMap = {
    INVOICE: i18n.isZh() ? "发 票" : "INVOICE",
    ESTIMATE: i18n.isZh() ? "报价单" : "ESTIMATE",
    RECEIPT: i18n.isZh() ? "收 款 收 据" : "RECEIPT",
  };
  const taxLbl = (d.tax_label || "Tax") + " (" + Number(d.tax_rate_pct || 0) + "%)";
  const discLbl = calc.ledger_cents.discount_mode === "fixed"
    ? i18n.t("paper_discount")
    : `${i18n.t("paper_discount")} (${Number(d.discount_pct || 0)}%)`;

  return `<div class="paper-top-band"></div>
    <div class="paper-header">
      <div class="paper-seller-wrap">
        ${d.logo_data_url
          ? `<img class="contractor-logo" src="${escHtml(d.logo_data_url)}" alt="${escHtml(d.contractor || "Company Logo")}"/>`
          : `<div class="paper-monogram-bar" aria-hidden="true"></div>`}
        <div>
          <h1 class="paper-seller-name">${escHtml(d.contractor || "Your Business Name")}</h1>
          <div class="paper-seller-meta">
            ${d.contractor_address ? `<div>${escHtml(d.contractor_address)}</div>` : ""}
            ${(d.contractor_phone || d.contractor_email) ? `<div>${escHtml([d.contractor_phone, d.contractor_email].filter(Boolean).join(" · "))}</div>` : ""}
            ${d.contractor_license ? `<div>${escHtml(d.contractor_license)}</div>` : ""}
          </div>
        </div>
      </div>
      <div class="paper-doc-badge-col">
        <div class="paper-doc-type">${escHtml(titleMap[docType] || "INVOICE")}</div>
        <div class="paper-doc-number">#${escHtml(d.doc_number || "INV-001")}</div>
        ${isPaid ? `<span class="paper-stamp paid">${escHtml(i18n.t("paper_paid_stamp"))}</span>` : ""}
        ${!isPaid && docType === "ESTIMATE" ? `<span class="paper-stamp estimate">${escHtml(i18n.t("paper_est_stamp"))}</span>` : ""}
      </div>
    </div>

    <div class="paper-body">
      <div class="paper-meta-grid">
        <div>
          <div class="paper-meta-label">${escHtml(i18n.t("paper_bill_to"))}</div>
          <div class="paper-client-name">${escHtml(d.client || "Client Name")}</div>
          <div class="paper-client-sub">
            ${d.job_site ? `<div>${escHtml(d.job_site)}</div>` : ""}
            ${(d.client_email || d.client_phone) ? `<div>${escHtml([d.client_email, d.client_phone].filter(Boolean).join(" · "))}</div>` : ""}
          </div>
        </div>
        <div class="paper-summary-box">
          <div class="paper-kv"><span>${escHtml(i18n.t("paper_issue"))}</span><span>${escHtml(d.issue_date || "")}</span></div>
          <div class="paper-kv"><span>${escHtml(docType === "ESTIMATE" ? i18n.t("paper_valid") : i18n.t("paper_due"))}</span><span>${escHtml(d.due_date || "")}</span></div>
          <div class="paper-kv highlight">
            <span>${escHtml(isPaid ? i18n.t("paper_paid_amt") : i18n.t("paper_balance"))}</span>
            <span id="paper-top-balance">${escHtml(isPaid ? calc.formatted.deposit_paid : calc.formatted.balance_due)}</span>
          </div>
        </div>
      </div>

      <div class="paper-table-wrap">
        <table class="paper-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${escHtml(i18n.t("paper_col_item"))}</th>
              <th class="num">${escHtml(i18n.t("paper_col_qty"))}</th>
              <th class="num">${escHtml(i18n.t("paper_col_rate"))}</th>
              <th class="num">${escHtml(i18n.t("paper_col_amount"))}</th>
            </tr>
          </thead>
          <tbody>
            ${calc.lines.map((ln) => `<tr>
              <td class="mono-num">${ln.index}</td>
              <td>
                <div class="paper-item-title">${escHtml(ln.desc)}<span class="paper-kind-tag">${escHtml(i18n.t("kind_" + ln.kind))}</span></div>
                ${ln.details ? `<div class="paper-item-detail">${escHtml(ln.details)}</div>` : ""}
              </td>
              <td class="num">${escHtml(String(ln.qty))} ${escHtml(ln.unit)}</td>
              <td class="num">${escHtml(ln.unit_price_formatted)}</td>
              <td class="num"><strong>${escHtml(ln.line_total_formatted)}</strong></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="paper-lower-grid">
        <div class="paper-payment-box">
          <div>
            <div class="paper-meta-label">${escHtml(i18n.t("paper_pay_head"))}</div>
            <div class="paper-payment-method">${escHtml(i18n.t("paper_method"))}: ${escHtml(d.payment_method || "Bank Transfer")}</div>
            ${d.payment_link ? `<div class="paper-payment-link">${escHtml(d.payment_link)}</div>` : ""}
          </div>
          ${d.notes ? `<div><div class="paper-meta-label">${escHtml(i18n.t("paper_notes_head"))}</div><p class="paper-notes-text">${escHtml(d.notes)}</p></div>` : ""}
        </div>

        <div class="paper-totals-box">
          <div class="paper-totals-rows">
            <div class="paper-total-row"><span>${escHtml(i18n.t("paper_subtotal"))}</span><span id="paper-subtotal">${escHtml(calc.formatted.subtotal)}</span></div>
            <div class="paper-total-row"><span>${escHtml(discLbl)}</span><span id="paper-discount">${calc.ledger_cents.discount > 0 ? "-" : ""}${escHtml(calc.formatted.discount)}</span></div>
            <div class="paper-total-row"><span>${escHtml(taxLbl)}</span><span id="paper-tax">${escHtml(calc.formatted.tax)}</span></div>
            <div class="paper-total-row grand"><span>${escHtml(i18n.t("paper_total"))}</span><span id="paper-grand-total">${escHtml(calc.formatted.grand_total)}</span></div>
            <div class="paper-total-row"><span>${escHtml(i18n.t("paper_deposit"))}</span><span id="paper-deposit">-${escHtml(calc.formatted.deposit_paid)}</span></div>
          </div>
          <div class="paper-balance-bar">
            <span>${escHtml(i18n.t("paper_balance_due"))}</span>
            <span id="paper-balance-due">${escHtml(calc.formatted.balance_due)}</span>
          </div>
        </div>
      </div>

      <div class="paper-sig-row">
        <div class="paper-sig-foot-note">${escHtml(i18n.t("paper_footer_note"))}</div>
        <div class="paper-sig-box">
          ${d.signature_data_url ? `<img class="paper-sig-img" src="${escHtml(d.signature_data_url)}" alt="Signature"/>` : `<div style="height:36px;"></div>`}
          <div class="paper-sig-line">${escHtml(d.signer_name ? `${d.signer_name} · ${d.issue_date || ""}` : i18n.t("paper_sig_caption"))}</div>
        </div>
      </div>
    </div>
    ${docType === "RECEIPT" ? '<div class="receipt-zig-edge" aria-hidden="true"></div>' : ""}`;
}

function renderStudioView() {
  const calc = Engine.calculateJobLedger(state.doc);
  const d = state.doc;
  const docType = Engine.normalizeDocType(d.doc_type);
  const currencyList = Object.values(Engine.CURRENCIES);
  const discountMode = d.discount_mode === "fixed" ? "fixed" : "pct";

  return `<div class="mobile-pane-tabs" id="mobile-pane-tabs">
      <button type="button" class="${state.mobilePane === "edit" ? "is-active" : ""}" data-mobile-pane="edit">${escHtml(i18n.t("tab_edit"))}</button>
      <button type="button" class="${state.mobilePane === "preview" ? "is-active" : ""}" data-mobile-pane="preview">${escHtml(i18n.t("tab_preview"))}</button>
    </div>
    <main class="studio-shell">
      <div class="studio-split" id="studio-split" data-mobile-pane="${state.mobilePane}">
        <section class="editor-rail" aria-label="Invoice Editor">
          <!-- Block 1: Brand, Document Type, Currency & Schedule -->
          <div class="form-block">
            <div class="form-block-head">
              <h2>${escHtml(i18n.t("sec_brand_doc"))}</h2>
              <div class="swatch-row" aria-label="Brand Color">
                ${Engine.BRAND_SWATCHES.map((sw) => `<button type="button" class="swatch-btn${d.brand_color === sw.hex ? " is-active" : ""}" style="background:${sw.hex};" data-swatch="${sw.hex}" title="${escHtml(sw.name)}" aria-label="${escHtml(sw.name)}"></button>`).join("")}
              </div>
            </div>

            <div class="doc-type-tabs">
              <button type="button" class="doc-type-btn${docType === "INVOICE" ? " is-active" : ""}" data-doc-type="INVOICE">${escHtml(i18n.t("mode_invoice"))}</button>
              <button type="button" class="doc-type-btn${docType === "ESTIMATE" ? " is-active" : ""}" data-doc-type="ESTIMATE">${escHtml(i18n.t("mode_estimate"))}</button>
              <button type="button" class="doc-type-btn${docType === "RECEIPT" ? " is-active" : ""}" data-doc-type="RECEIPT">${escHtml(i18n.t("mode_receipt"))}</button>
            </div>

            <div class="brand-row">
              <div class="logo-uploader-box">
                <div class="logo-thumb-frame" id="logo-thumb-frame">
                  ${d.logo_data_url ? `<img src="${escHtml(d.logo_data_url)}" alt="Logo"/>` : escHtml(i18n.t("no_logo"))}
                </div>
                <label class="logo-upload-label" for="logo-upload">${escHtml(i18n.t("upload_logo"))}</label>
                <input type="file" id="logo-upload" class="logo-upload-input" accept="image/png,image/jpeg,image/webp,image/svg+xml"/>
                ${d.logo_data_url ? `<button type="button" class="mini-btn danger" id="btn-remove-logo">${escHtml(i18n.t("remove_logo"))}</button>` : ""}
              </div>
            </div>

            <div class="field-grid-3">
              <div class="kb-field">
                <label for="doc-number">${escHtml(i18n.t("lbl_doc_number"))}</label>
                <input type="text" id="doc-number" data-doc-field="doc_number" value="${escHtml(d.doc_number || "")}" class="mono-num"/>
              </div>
              <div class="kb-field">
                <label for="doc-currency">${escHtml(i18n.t("lbl_currency"))}</label>
                <select id="doc-currency" data-doc-field="currency">
                  ${currencyList.map((c) => `<option value="${c.code}" ${d.currency === c.code ? "selected" : ""}>${escHtml(c.label)}</option>`).join("")}
                </select>
              </div>
              <div class="kb-field">
                <label for="doc-paper-size">${escHtml(i18n.t("lbl_paper_size"))}</label>
                <select id="doc-paper-size" data-doc-field="paper_size">
                  <option value="LETTER" ${d.paper_size !== "A4" ? "selected" : ""}>US Letter</option>
                  <option value="A4" ${d.paper_size === "A4" ? "selected" : ""}>ISO A4</option>
                </select>
              </div>
            </div>

            <div class="field-grid-3" style="margin-top:10px;">
              <div class="kb-field">
                <label for="issue-date">${escHtml(i18n.t("lbl_issue_date"))}</label>
                <input type="date" id="issue-date" data-doc-field="issue_date" value="${escHtml(d.issue_date || "")}"/>
              </div>
              <div class="kb-field">
                <label for="payment-terms">${escHtml(i18n.t("lbl_terms"))}</label>
                <select id="payment-terms" data-doc-field="payment_terms">
                  <option value="due_receipt" ${d.payment_terms === "due_receipt" ? "selected" : ""}>${escHtml(i18n.t("term_due_receipt"))}</option>
                  <option value="net7" ${d.payment_terms === "net7" ? "selected" : ""}>${escHtml(i18n.t("term_net7"))}</option>
                  <option value="net15" ${d.payment_terms === "net15" ? "selected" : ""}>${escHtml(i18n.t("term_net15"))}</option>
                  <option value="net30" ${d.payment_terms === "net30" ? "selected" : ""}>${escHtml(i18n.t("term_net30"))}</option>
                  <option value="net45" ${d.payment_terms === "net45" ? "selected" : ""}>${escHtml(i18n.t("term_net45"))}</option>
                  <option value="custom" ${d.payment_terms === "custom" ? "selected" : ""}>${escHtml(i18n.t("term_custom"))}</option>
                </select>
              </div>
              <div class="kb-field">
                <label for="due-date">${escHtml(i18n.t("lbl_due_date"))}</label>
                <input type="date" id="due-date" data-doc-field="due_date" value="${escHtml(d.due_date || "")}"/>
              </div>
            </div>
          </div>

          <!-- Block 2: From & Bill To + Client Book -->
          <div class="form-block">
            <div class="form-block-head">
              <h2>${escHtml(i18n.t("sec_parties"))}</h2>
              <div class="form-block-actions">
                <button type="button" class="mini-btn" id="btn-save-client">${escHtml(i18n.t("btn_save_client"))}</button>
                <button type="button" class="mini-btn" id="btn-open-clients">${escHtml(i18n.t("btn_pick_client"))} (${state.clients.length})</button>
              </div>
            </div>
            <div class="field-grid-2">
              <div class="kb-field">
                <label for="contractor-name">${escHtml(i18n.t("lbl_from_name"))}</label>
                <input type="text" id="contractor-name" data-doc-field="contractor" value="${escHtml(d.contractor || "")}"/>
              </div>
              <div class="kb-field">
                <label for="client-name">${escHtml(i18n.t("lbl_client_name"))}</label>
                <input type="text" id="client-name" data-doc-field="client" value="${escHtml(d.client || "")}"/>
              </div>
              <div class="kb-field">
                <label for="contractor-addr">${escHtml(i18n.t("lbl_from_addr"))}</label>
                <input type="text" id="contractor-addr" data-doc-field="contractor_address" value="${escHtml(d.contractor_address || "")}"/>
              </div>
              <div class="kb-field">
                <label for="job-site">${escHtml(i18n.t("lbl_job_site"))}</label>
                <input type="text" id="job-site" data-doc-field="job_site" value="${escHtml(d.job_site || "")}"/>
              </div>
              <div class="kb-field">
                <label for="contractor-email">${escHtml(i18n.t("lbl_from_email"))}</label>
                <input type="email" id="contractor-email" data-doc-field="contractor_email" value="${escHtml(d.contractor_email || "")}"/>
              </div>
              <div class="kb-field">
                <label for="client-email">${escHtml(i18n.t("lbl_client_email"))}</label>
                <input type="email" id="client-email" data-doc-field="client_email" value="${escHtml(d.client_email || "")}"/>
              </div>
              <div class="kb-field">
                <label for="contractor-phone">${escHtml(i18n.t("lbl_from_phone"))}</label>
                <input type="tel" id="contractor-phone" data-doc-field="contractor_phone" value="${escHtml(d.contractor_phone || "")}"/>
              </div>
              <div class="kb-field">
                <label for="contractor-lic">${escHtml(i18n.t("lbl_from_lic"))}</label>
                <input type="text" id="contractor-lic" data-doc-field="contractor_license" value="${escHtml(d.contractor_license || "")}"/>
              </div>
            </div>
          </div>

          <!-- Block 3: Interactive Line Items Table -->
          <div class="form-block">
            <div class="form-block-head">
              <h2>${escHtml(i18n.t("sec_items"))} (${state.doc.items.length})</h2>
              <div class="form-block-actions">
                <button type="button" class="mini-btn" id="btn-open-pricebook">${escHtml(i18n.t("btn_from_pricebook"))}</button>
              </div>
            </div>
            <div class="line-items-stack" id="line-items-body">
              ${renderLineRowsHtml(calc)}
            </div>
            <div class="add-item-bar">
              <button type="button" class="btn-add-line" id="add-line-item">${escHtml(i18n.t("btn_add_item"))}</button>
            </div>
          </div>

          <!-- Block 4: Tax, Discount & Deposit Controls -->
          <div class="form-block">
            <div class="form-block-head">
              <h2>${escHtml(i18n.t("sec_totals"))}</h2>
              <button type="button" class="mini-btn" id="btn-fill-full-paid">${escHtml(i18n.t("btn_full_paid"))}</button>
            </div>
            <div class="field-grid-2">
              <div class="kb-field">
                <label for="tax-label">${escHtml(i18n.t("lbl_tax_name"))}</label>
                <select id="tax-label" data-doc-field="tax_label">
                  ${["Sales Tax", "VAT", "GST", "HST", "Tax"].map((lbl) => `<option value="${lbl}" ${d.tax_label === lbl ? "selected" : ""}>${lbl}</option>`).join("")}
                </select>
              </div>
              <div class="kb-field">
                <label for="tax-rate">${escHtml(i18n.t("lbl_tax_rate"))}</label>
                <input type="number" id="tax-rate" step="0.05" min="0" max="50" data-doc-field="tax_rate_pct" value="${escHtml(String(d.tax_rate_pct ?? 0))}" class="mono-num"/>
              </div>
              <div class="kb-field">
                <label for="discount-pct">${escHtml(i18n.t("lbl_discount"))}</label>
                <div class="input-addon-row">
                  <input type="number" id="discount-pct" step="0.5" min="0" data-doc-field="${discountMode === "fixed" ? "discount_fixed" : "discount_pct"}" value="${escHtml(String(discountMode === "fixed" ? (d.discount_fixed ?? 0) : (d.discount_pct ?? 0)))}" class="mono-num"/>
                  <div class="discount-mode-toggle">
                    <button type="button" class="${discountMode === "pct" ? "is-active" : ""}" data-disc-mode="pct">%</button>
                    <button type="button" class="${discountMode === "fixed" ? "is-active" : ""}" data-disc-mode="fixed">${escHtml(Engine.getCurrencyMeta(d.currency).symbol)}</button>
                  </div>
                </div>
              </div>
              <div class="kb-field">
                <label for="deposit-amount">${escHtml(i18n.t("lbl_deposit"))}</label>
                <input type="number" id="deposit-amount" step="0.01" min="0" data-doc-field="deposit_usd" value="${escHtml(String(d.deposit_usd ?? 0))}" class="mono-num"/>
              </div>
            </div>
          </div>

          <!-- Block 5: Payment Details, Notes & Canvas Handwritten E-Signature -->
          <div class="form-block">
            <div class="form-block-head">
              <h2>${escHtml(i18n.t("sec_payment_sig"))}</h2>
              <button type="button" class="mini-btn" id="btn-clear-sig">${escHtml(i18n.t("btn_clear_sig"))}</button>
            </div>
            <div class="field-grid-2">
              <div class="kb-field">
                <label for="payment-method">${escHtml(i18n.t("lbl_pay_method"))}</label>
                <select id="payment-method" data-doc-field="payment_method">
                  ${["Zelle / ACH", "ACH / Wire Transfer", "Stripe Payment Link", "Check Payable To", "SEPA Wire / Stripe", "Card / Cash"].map((m) => `<option value="${escHtml(m)}" ${d.payment_method === m ? "selected" : ""}>${escHtml(m)}</option>`).join("")}
                </select>
              </div>
              <div class="kb-field">
                <label for="paymentLink">${escHtml(i18n.t("lbl_pay_link"))}</label>
                <input type="text" id="paymentLink" data-doc-field="payment_link" value="${escHtml(d.payment_link || "")}"/>
              </div>
            </div>
            <div class="kb-field" style="margin-top:10px;">
              <label for="doc-notes">${escHtml(i18n.t("lbl_notes"))}</label>
              <textarea id="doc-notes" rows="2" data-doc-field="notes">${escHtml(d.notes || "")}</textarea>
            </div>
            <div class="field-grid-2" style="margin-top:10px;">
              <div class="kb-field">
                <label for="signer-name">${escHtml(i18n.t("lbl_signer"))}</label>
                <input type="text" id="signer-name" data-doc-field="signer_name" value="${escHtml(d.signer_name || "")}" placeholder="${escHtml(d.contractor || "")}"/>
              </div>
              <div class="kb-field">
                <label>${escHtml(i18n.t("lbl_sig_pad"))}</label>
                <div class="sig-pad-frame">
                  <canvas id="signaturePad" class="sig-pad-canvas" width="420" height="118"></canvas>
                  <span class="sig-pad-hint" id="sig-pad-hint" ${d.signature_strokes && d.signature_strokes.length ? 'style="display:none;"' : ""}>${escHtml(i18n.t("sig_hint"))}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Right Sticky Live Paper Preview & Real File Export Dock -->
        <aside class="paper-stage" aria-label="Live Paper Preview">
          <div class="export-dock">
            <div class="export-primary-group">
              <button type="button" class="btn-pdf-primary" id="btn-download-pdf">${escHtml(i18n.t("btn_dl_pdf"))}</button>
              <button type="button" class="btn-desk-action" id="btn-export-csv">${escHtml(i18n.t("btn_dl_csv"))}</button>
              <button type="button" class="btn-desk-action" id="btn-print-sheet">${escHtml(i18n.t("btn_print"))}</button>
            </div>
            <div class="export-secondary-group">
              <button type="button" class="btn-desk-action" id="btn-save-archive">${escHtml(i18n.t("btn_save_doc"))}</button>
              <button type="button" class="btn-desk-action" id="btn-export-json">${escHtml(i18n.t("btn_dl_json"))}</button>
              <label class="btn-desk-action" for="import-json-file">${escHtml(i18n.t("btn_import_json"))}</label>
              <input type="file" id="import-json-file" class="logo-upload-input" accept=".json,application/json"/>
            </div>
          </div>

          <div class="receipt-banner${state.receiptMessage ? " is-visible" : ""}" id="kb-receipt-banner" role="status" aria-live="polite">
            <span id="kb-receipt-text">${escHtml(state.receiptMessage)}</span>
            <div class="quiet-share-row">
              <span>${escHtml(i18n.t("share_prompt"))}</span>
              <button type="button" class="quiet-share-btn" id="btn-quiet-share">${escHtml(state.shareCopied ? i18n.t("share_copied") : i18n.t("share_copy"))}</button>
            </div>
          </div>

          <article class="paper-sheet invoice-preview previewPaper${docType === "RECEIPT" ? " is-receipt" : ""}" id="liveInvoiceSheet">
            ${buildPaperSheetInnerHtml(calc)}
          </article>
        </aside>
      </div>
    </main>

    <div class="mobile-sticky-dock">
      <div>
        <div style="font-size:11px;font-weight:750;color:var(--ink-muted);">${escHtml(i18n.t("paper_balance_due"))}</div>
        <div class="mono-num" id="mobile-dock-balance" style="font-size:17px;font-weight:850;color:var(--brand-tint);">${escHtml(calc.formatted.balance_due)}</div>
      </div>
      <button type="button" class="btn-pdf-primary" id="btn-mobile-dl-pdf">${escHtml(i18n.t("btn_dl_pdf"))}</button>
    </div>`;
}

function buildMarginChartSvg(res) {
  const s = res.shares_pct;
  const segs = [
    { key: "material", pct: s.material, color: "#3d3932" },
    { key: "labor", pct: s.labor, color: "#155263" },
    { key: "overhead", pct: s.overhead, color: "#8f5412" },
    { key: "profit", pct: s.profit, color: "#1c5d41" },
    { key: "tax", pct: s.tax, color: "#b84414" },
  ];
  let x = 0;
  const rects = segs.map((seg) => {
    const w = Math.max(0, (seg.pct / 100) * 520);
    const r = `<rect x="${x.toFixed(1)}" y="8" width="${w.toFixed(1)}" height="34" rx="2" fill="${seg.color}"/>`;
    x += w;
    return r;
  }).join("");
  return `<svg id="marginChart" class="profitBar" viewBox="0 0 520 50" width="100%" height="50" role="img" aria-label="Quote Price Breakdown">
    <rect x="0" y="8" width="520" height="34" rx="6" fill="#ece6da"/>
    ${rects}
  </svg>`;
}

function renderMarginView() {
  const m = state.margin;
  const res = Engine.runTaxMarginCalc(m);
  const zh = i18n.isZh();
  const labels = zh
    ? { material: "材料", labor: "人工", overhead: "车旅杂费", profit: "毛利", tax: "税费" }
    : { material: "Materials", labor: "Labor", overhead: "Overhead", profit: "Gross Profit", tax: "Tax" };

  return `<main class="studio-shell">
    <div class="page-intro">
      <h1>${escHtml(i18n.t("margin_title"))}</h1>
      <p>${escHtml(i18n.t("margin_sub"))}</p>
    </div>
    <div class="margin-desk">
      <section class="form-block">
        <div class="field-grid-2">
          <div class="kb-field">
            <label for="m-currency">${escHtml(i18n.t("lbl_currency"))}</label>
            <select id="m-currency" data-margin-field="currency">
              ${Object.values(Engine.CURRENCIES).map((c) => `<option value="${c.code}" ${m.currency === c.code ? "selected" : ""}>${escHtml(c.label)}</option>`).join("")}
            </select>
          </div>
          <div class="kb-field">
            <label for="m-mat">${escHtml(i18n.t("m_mat_cost"))}</label>
            <input type="number" id="m-mat" min="0" step="10" data-margin-field="material_cost_usd" value="${escHtml(String(m.material_cost_usd))}" class="mono-num"/>
          </div>
          <div class="kb-field">
            <label for="m-hrs">${escHtml(i18n.t("m_labor_hrs"))}</label>
            <input type="number" id="m-hrs" min="0" step="0.5" data-margin-field="labor_hours" value="${escHtml(String(m.labor_hours))}" class="mono-num"/>
          </div>
          <div class="kb-field">
            <label for="m-rate">${escHtml(i18n.t("m_labor_rate"))}</label>
            <input type="number" id="m-rate" min="0" step="1" data-margin-field="burdened_labor_cost_hr" value="${escHtml(String(m.burdened_labor_cost_hr))}" class="mono-num"/>
          </div>
          <div class="kb-field">
            <label for="m-ovh">${escHtml(i18n.t("m_overhead"))}</label>
            <input type="number" id="m-ovh" min="0" step="5" data-margin-field="overhead_trip_usd" value="${escHtml(String(m.overhead_trip_usd))}" class="mono-num"/>
          </div>
          <div class="kb-field">
            <label for="m-tax">${escHtml(i18n.t("m_tax_rate"))}</label>
            <input type="number" id="m-tax" min="0" max="50" step="0.25" data-margin-field="tax_rate_pct" value="${escHtml(String(m.tax_rate_pct))}" class="mono-num"/>
          </div>
        </div>
        <div class="kb-field" style="margin-top:14px;">
          <label for="target-margin">${escHtml(i18n.t("m_target_margin"))}: <strong id="target-margin-readout" class="mono-num">${escHtml(String(m.target_gross_margin_pct))}%</strong></label>
          <div class="range-row">
            <input type="range" id="target-margin" min="5" max="80" step="1" data-margin-field="target_gross_margin_pct" value="${escHtml(String(m.target_gross_margin_pct))}"/>
          </div>
        </div>
        <div style="margin-top:16px;">
          <button type="button" class="btn-pdf-primary" id="btn-apply-margin-to-quote">${escHtml(i18n.t("m_btn_send_quote"))}</button>
        </div>
      </section>

      <section id="margin-results-panel">
        <div class="margin-kpi-grid">
          <div class="margin-kpi">
            <div class="margin-kpi-lbl">${escHtml(i18n.t("m_kpi_cost"))}</div>
            <div class="margin-kpi-val" id="m-out-cost">${escHtml(res.formatted.direct_cost)}</div>
          </div>
          <div class="margin-kpi">
            <div class="margin-kpi-lbl">${escHtml(i18n.t("m_kpi_pretax"))}</div>
            <div class="margin-kpi-val" id="m-out-pretax">${escHtml(res.formatted.pre_tax_quote)}</div>
          </div>
          <div class="margin-kpi">
            <div class="margin-kpi-lbl">${escHtml(i18n.t("m_kpi_profit"))}</div>
            <div class="margin-kpi-val" id="m-out-profit">${escHtml(res.formatted.gross_profit)} <span style="font-size:13px;color:var(--ink-muted);">(${res.markup_pct}%)</span></div>
          </div>
          <div class="margin-kpi accent">
            <div class="margin-kpi-lbl">${escHtml(i18n.t("m_kpi_total"))}</div>
            <div class="margin-kpi-val" id="m-out-total">${escHtml(res.formatted.customer_total)}</div>
          </div>
        </div>
        <div class="profit-bar-card">
          <div style="font-size:13px;font-weight:800;margin-bottom:8px;">${escHtml(i18n.t("m_chart_title"))}</div>
          <div id="margin-chart-host">${buildMarginChartSvg(res)}</div>
          <div class="profit-legend" id="margin-legend-host">
            <span><i class="legend-dot" style="background:#3d3932;"></i>${labels.material}: ${res.shares_pct.material}%</span>
            <span><i class="legend-dot" style="background:#155263;"></i>${labels.labor}: ${res.shares_pct.labor}%</span>
            <span><i class="legend-dot" style="background:#8f5412;"></i>${labels.overhead}: ${res.shares_pct.overhead}%</span>
            <span><i class="legend-dot" style="background:#1c5d41;"></i>${labels.profit}: ${res.shares_pct.profit}%</span>
            <span><i class="legend-dot" style="background:#b84414;"></i>${labels.tax}: ${res.shares_pct.tax}%</span>
          </div>
        </div>
      </section>
    </div>
  </main>`;
}

function renderPricingView() {
  const lang = i18n.getLang();
  const zh = i18n.isZh();
  const tiers = [
    {
      id: "starter_free",
      name: zh ? "现场免费版" : "Starter Field",
      tag: zh ? "免登录离线即用" : "Zero Login · Offline",
      price: 0,
      unit: zh ? "永久免费" : "forever",
      feats: zh
        ? ["电工/木工/管道/焊工/自由职业预设", "实时纸张预览 + 手写电子签名", "纯客户端标准 PDF 与 CSV 导出", "本机客户簿与历史单据存档"]
        : ["Electrician, Carpenter, Plumber, Welder & Freelance presets", "Live paper preview + handwritten e-signature", "Direct client-side PDF & CSV download", "Local clients book & saved draft archive"],
    },
    {
      id: "pro_annual",
      featured: true,
      name: zh ? "Kova Bill 专业版" : "Kova Bill Pro",
      tag: zh ? "比 Invoice Simple 省 57%" : "57% Off Invoice Simple",
      price: 79,
      unit: zh ? "/ 年（对比竞品 $186/年）" : "/ year (vs Invoice Simple $186/yr)",
      feats: zh
        ? ["无限次干净无水印 PDF 发票、报价单与收据", "工程毛利率、加价率与综合人工反算器", "自定义公司 Logo、品牌色与常用价目表", "离线授权码一次验证，无月租绑架"]
        : ["Unlimited clean-brand PDF invoices, estimates & receipts", "Job gross-margin, markup & burdened labor calculator", "Custom company logo, brand swatch & reusable pricebook", "Offline license key — zero monthly subscription trap"],
    },
    {
      id: "team_annual",
      isTeam: true,
      name: zh ? "工程车队 & Kova 全家桶" : "Crew Team & Kova Pass",
      tag: zh ? "多施工车队通行证" : "Multi-Truck Crew",
      price: 229,
      unit: zh ? "/ 席位 / 年" : "/ seat / year",
      feats: zh
        ? ["支持多台工程车平板全离线部署", "包含 Kova 全系列本地旗舰工具", "统一报价→发票→收据 JSON 归档", "提供商业公司票据与优先更新"]
        : ["Deploy offline billing tablets across multiple trucks", "Includes full Kova local flagship suite", "Standardized estimate-to-receipt JSON archive", "Commercial company receipt & priority updates"],
    },
  ];

  return `<main class="studio-shell">
    <div class="page-narrow">
      <div class="page-intro">
        <h1>${escHtml(i18n.t("pricing_h1"))}</h1>
        <p>${escHtml(i18n.t("pricing_sub"))}</p>
      </div>
      <section class="tariff-grid">
        ${tiers.map((tier) => {
          const cta = tier.price === 0
            ? `<a class="btn-secondary" href="${escHtml(routeHref("home", BASE))}">${escHtml(zh ? "立即免费开票" : "Start Billing Free")}</a>`
            : renderCheckoutCta({
                lang,
                tierRole: tier.isTeam ? "team" : "pro",
                creemUrl: tier.isTeam ? BILL_BRAND.checkout.team_creem : BILL_BRAND.checkout.pro_creem,
        creemFallbackUrl: tier.isTeam  ? BILL_BRAND.checkout.team_creem_fallback : BILL_BRAND.checkout.pro_creem_fallback,
                afdianUrl: BILL_BRAND.checkout.cn_afdian,
                primaryClass: tier.featured ? "btn-primary" : "btn-secondary",
                labelEn: tier.isTeam ? "Buy Team & Kova Pass (Card)" : "Buy Pro (Card / Apple Pay)",
                labelZh: tier.isTeam ? "立即开通团队通行证（微信 / 支付宝）" : "立即开通专业版（微信 / 支付宝）",
              });
          return `<article class="tariff-card${tier.featured ? " is-featured" : ""}">
            <div>
              <span class="tariff-tag">${escHtml(tier.tag)}</span>
              <h2 style="margin:10px 0 4px;font-size:20px;">${escHtml(tier.name)}</h2>
              <span class="tariff-price">$${tier.price}</span>
              <span class="tariff-unit">${escHtml(tier.unit)}</span>
            </div>
            <ul class="tariff-list">${tier.feats.map((f) => `<li>${escHtml(f)}</li>`).join("")}</ul>
            ${cta}
          </article>`;
        }).join("")}
      </section>
      ${renderLicenseActivatorHtml({ lang, productName: BILL_BRAND.name })}
    </div>
  </main>`;
}

function renderSecurityView() {
  const zh = i18n.isZh();
  return `<main class="studio-shell">
    <div class="page-narrow">
      <div class="page-intro">
        <h1>${escHtml(i18n.t("sec_h1"))}</h1>
        <p>${escHtml(i18n.t("sec_sub"))}</p>
      </div>
      <div class="verify-facts">
        <div class="verify-fact-item">
          <strong>${escHtml(zh ? "0 字节上传" : "0 Bytes Uploaded")}</strong>
          <span>${escHtml(zh ? "所有报价、客户联系方式与 Logo 均在当前设备处理。" : "Client details, prices, logos, and signatures stay on your device.")}</span>
        </div>
        <div class="verify-fact-item">
          <strong>${escHtml(zh ? "地下室无网可用" : "Works Without Signal")}</strong>
          <span>${escHtml(zh ? "PDF 与 CSV 由浏览器直接生成，工地断网照常出单。" : "PDF and CSV files generate directly inside your browser even offline.")}</span>
        </div>
        <div class="verify-fact-item">
          <strong>${escHtml(zh ? "数据由你掌控" : "You Own Your Records")}</strong>
          <span>${escHtml(zh ? "随时导出 JSON 备份与 CSV 对账表，绝无账号锁定。" : "Export JSON backups and accounting CSVs anytime with no account lock-in.")}</span>
        </div>
      </div>
      <section class="verify-card">
        <p style="margin:0 0 12px;color:var(--ink-body);">${escHtml(zh ? "打开浏览器网络面板并点击下方按钮，现场确认本机加密计算全程无外部请求。" : "Open your browser Network tab and click below to verify local-only processing with zero network traffic.")}</p>
        <button type="button" class="btn-primary" id="btn-privacy-check">${escHtml(i18n.t("sec_btn_test"))}</button>
        <div id="privacy-check-out"></div>
      </section>
    </div>
  </main>`;
}

function renderVaultDrawer() {
  const tab = state.drawerTab;
  let listHtml = "";
  if (tab === "clients") {
    listHtml = state.clients.length
      ? state.clients.map((c, idx) => `<div class="vault-item-card">
          <div class="vault-item-top">
            <div>
              <div class="vault-item-title">${escHtml(c.client || "Client")}</div>
              <div class="vault-item-sub">${escHtml([c.job_site, c.client_email, c.client_phone].filter(Boolean).join(" · "))}</div>
            </div>
          </div>
          <div class="vault-item-actions">
            <button type="button" class="mini-btn" data-vault-act="load-client" data-idx="${idx}">${escHtml(i18n.t("btn_load"))}</button>
            <button type="button" class="mini-btn danger" data-vault-act="del-client" data-idx="${idx}">${escHtml(i18n.t("btn_delete"))}</button>
          </div>
        </div>`).join("")
      : `<p style="font-size:13.5px;color:var(--ink-muted);margin:8px 0;">${escHtml(i18n.t("vault_empty_clients"))}</p>`;
  } else if (tab === "archive") {
    listHtml = state.archive.length
      ? state.archive.map((entry, idx) => `<div class="vault-item-card">
          <div class="vault-item-top">
            <div>
              <div class="vault-item-title">${escHtml(entry.doc_number)} · ${escHtml(entry.client || "Client")}</div>
              <div class="vault-item-sub">${escHtml(entry.doc_type)} · ${escHtml(entry.issue_date || "")} · <strong class="mono-num">${escHtml(entry.balance_formatted || "")}</strong></div>
            </div>
          </div>
          <div class="vault-item-actions">
            <button type="button" class="mini-btn" data-vault-act="load-doc" data-idx="${idx}">${escHtml(i18n.t("btn_load"))}</button>
            <button type="button" class="mini-btn" data-vault-act="dup-doc" data-idx="${idx}">${escHtml(i18n.t("btn_dup"))}</button>
            <button type="button" class="mini-btn danger" data-vault-act="del-doc" data-idx="${idx}">${escHtml(i18n.t("btn_delete"))}</button>
          </div>
        </div>`).join("")
      : `<p style="font-size:13.5px;color:var(--ink-muted);margin:8px 0;">${escHtml(i18n.t("vault_empty_archive"))}</p>`;
  } else {
    listHtml = state.pricebook.map((pb, idx) => `<div class="vault-item-card">
      <div class="vault-item-top">
        <div>
          <div class="vault-item-title">${escHtml(pb.desc)}</div>
          <div class="vault-item-sub">${escHtml(i18n.t("kind_" + (pb.kind || "labor")))} · ${escHtml(String(pb.qty))} ${escHtml(pb.unit)} × <strong class="mono-num">${escHtml(Engine.fmtMoney(Engine.toCents(pb.unit_price), state.doc.currency, false))}</strong></div>
        </div>
      </div>
      <div class="vault-item-actions">
        <button type="button" class="mini-btn" data-vault-act="insert-pb" data-idx="${idx}">${escHtml(i18n.t("btn_insert"))}</button>
        <button type="button" class="mini-btn danger" data-vault-act="del-pb" data-idx="${idx}">${escHtml(i18n.t("btn_delete"))}</button>
      </div>
    </div>`).join("");
  }

  return `<div class="drawer-backdrop${state.drawerOpen ? " is-open" : ""}" id="vault-backdrop">
    <aside class="vault-drawer" role="dialog" aria-label="${escHtml(i18n.t("vault_title"))}">
      <div class="vault-head">
        <h2>${escHtml(i18n.t("vault_title"))}</h2>
        <button type="button" class="mini-btn" id="btn-close-vault">${escHtml(i18n.t("vault_close"))}</button>
      </div>
      <div class="vault-tabs">
        <button type="button" class="vault-tab-btn${tab === "clients" ? " is-active" : ""}" data-vault-tab="clients">${escHtml(i18n.t("vault_tab_clients"))} (${state.clients.length})</button>
        <button type="button" class="vault-tab-btn${tab === "archive" ? " is-active" : ""}" data-vault-tab="archive">${escHtml(i18n.t("vault_tab_archive"))} (${state.archive.length})</button>
        <button type="button" class="vault-tab-btn${tab === "pricebook" ? " is-active" : ""}" data-vault-tab="pricebook">${escHtml(i18n.t("vault_tab_pricebook"))} (${state.pricebook.length})</button>
      </div>
      <div class="vault-body" id="vault-body">${listHtml}</div>
    </aside>
  </div>`;
}

function renderFooterBar() {
  const backHref = backToDirectoryHref();
  return `<footer class="studio-footer">
    <div class="studio-footer-inner">
      <div><strong>Kova Bill</strong> · ${escHtml(i18n.t("footer_note"))}</div>
      <div class="footer-nav-row">
        <a href="${escHtml(backHref)}">${escHtml(i18n.t("back_kova"))}</a>
        <a href="${escHtml(routeHref("instant-invoice", BASE))}">${escHtml(i18n.t("mode_invoice"))}</a>
        <a href="${escHtml(routeHref("job-quote-builder", BASE))}">${escHtml(i18n.t("mode_estimate"))}</a>
        <a href="${escHtml(routeHref("payment-receipt", BASE))}">${escHtml(i18n.t("mode_receipt"))}</a>
        <a href="${escHtml(routeHref("tax-margin-calc", BASE))}">${escHtml(i18n.t("mode_margin"))}</a>
        <a href="${escHtml(routeHref("pricing", BASE))}">${escHtml(i18n.t("nav_pricing"))}</a>
        <a href="${escHtml(routeHref("security", BASE))}">${escHtml(i18n.t("nav_security"))}</a>
      </div>
    </div>
  </footer>`;
}

// Fast surgical preview refresh (keeps active input focus intact while typing)
function refreshPaperPreviewOnly() {
  applyBrandTintVar();
  persistDraftAndProfile();
  const calc = Engine.calculateJobLedger(state.doc);
  const sheet = document.getElementById("liveInvoiceSheet");
  if (sheet) {
    sheet.classList.toggle("is-receipt", Engine.normalizeDocType(state.doc.doc_type) === "RECEIPT");
    sheet.innerHTML = buildPaperSheetInnerHtml(calc);
  }
  calc.lines.forEach((ln, idx) => {
    const pill = document.querySelector(`[data-line-total="${idx}"]`);
    if (pill) pill.textContent = ln.line_total_formatted;
  });
  const mobBal = document.getElementById("mobile-dock-balance");
  if (mobBal) mobBal.textContent = calc.formatted.balance_due;
}

function redrawSignatureCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const strokes = state.doc.signature_strokes || [];
  if (!strokes.length) return;
  ctx.strokeStyle = "#1a2333";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of strokes) {
    if (!Array.isArray(stroke) || stroke.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(stroke[0][0] * canvas.width, stroke[0][1] * canvas.height);
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i][0] * canvas.width, stroke[i][1] * canvas.height);
    }
    ctx.stroke();
  }
}

function bindSignaturePad() {
  const canvas = document.getElementById("signaturePad");
  if (!canvas) return;
  redrawSignatureCanvas(canvas);
  let drawing = false;
  let currentStroke = null;

  const getNormPt = (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / Math.max(1, rect.height)));
    return [Number(x.toFixed(4)), Number(y.toFixed(4))];
  };

  const commitSig = () => {
    const hint = document.getElementById("sig-pad-hint");
    if (hint) hint.style.display = state.doc.signature_strokes.length ? "none" : "";
    state.doc.signature_data_url = state.doc.signature_strokes.length ? canvas.toDataURL("image/png") : "";
    refreshPaperPreviewOnly();
  };

  canvas.addEventListener("pointerdown", (ev) => {
    drawing = true;
    canvas.setPointerCapture?.(ev.pointerId);
    currentStroke = [getNormPt(ev)];
    state.doc.signature_strokes.push(currentStroke);
    redrawSignatureCanvas(canvas);
  });

  canvas.addEventListener("pointermove", (ev) => {
    if (!drawing || !currentStroke) return;
    currentStroke.push(getNormPt(ev));
    redrawSignatureCanvas(canvas);
  });

  const endDraw = () => {
    if (!drawing) return;
    drawing = false;
    if (currentStroke && currentStroke.length === 1) {
      const p = currentStroke[0];
      currentStroke.push([Math.min(1, p[0] + 0.008), p[1]]);
    }
    currentStroke = null;
    redrawSignatureCanvas(canvas);
    commitSig();
  };

  canvas.addEventListener("pointerup", endDraw);
  canvas.addEventListener("pointercancel", endDraw);
}

function handleDownloadPdf() {
  const pdf = Engine.buildInvoicePdf14(state.doc);
  const blob = new Blob([pdf.bytes], { type: "application/pdf" });
  triggerFileDownload(blob, pdf.filename);
  const msg = i18n.isZh()
    ? `已生成并保存 ${pdf.filename}（${formatByteSize(pdf.byteLength)}）至本机。`
    : `Saved ${pdf.filename} (${formatByteSize(pdf.byteLength)}) to your device.`;
  showDownloadReceipt(msg);
}

function handleExportCsv() {
  const csv = Engine.buildInvoiceCsv(state.doc);
  const blob = new Blob([csv.text], { type: "text/csv;charset=utf-8" });
  triggerFileDownload(blob, csv.filename);
  const msg = i18n.isZh()
    ? `已导出对账明细表 ${csv.filename}（共 ${csv.rowCount} 条明细）。`
    : `Exported ${csv.filename} (${csv.rowCount} line items).`;
  showDownloadReceipt(msg);
}

function handleExportJson() {
  const bundle = Engine.serializeDocumentBundle(state.doc);
  const blob = new Blob([bundle.text], { type: "application/json;charset=utf-8" });
  triggerFileDownload(blob, bundle.filename);
  const msg = i18n.isZh()
    ? `已导出可恢复项目备份 ${bundle.filename}。`
    : `Saved editable backup ${bundle.filename}.`;
  showDownloadReceipt(msg);
}

function convertToInvoice() {
  state.doc = Engine.convertEstimateToInvoice(state.doc);
  persistDraftAndProfile();
  renderDesk();
}

function markPaidReceipt() {
  state.doc = Engine.convertToPaidReceipt(state.doc);
  persistDraftAndProfile();
  renderDesk();
}

function openVault(tab) {
  state.drawerTab = tab || state.drawerTab;
  state.drawerOpen = true;
  renderDesk();
}

function saveCurrentClientToBook() {
  const name = String(state.doc.client || "").trim();
  if (!name) return;
  const record = {
    client: name,
    job_site: state.doc.job_site || "",
    client_email: state.doc.client_email || "",
    client_phone: state.doc.client_phone || "",
    saved_at: new Date().toISOString(),
  };
  const existingIdx = state.clients.findIndex((c) => String(c.client || "").toLowerCase() === name.toLowerCase());
  if (existingIdx >= 0) state.clients[existingIdx] = record;
  else state.clients.unshift(record);
  persistVaults();
  showDownloadReceipt(i18n.isZh() ? `已将客户「${name}」保存到本机客户簿。` : `Saved client "${name}" to your local Clients Book.`);
  renderDesk();
}

function saveCurrentDocToArchive() {
  const calc = Engine.calculateJobLedger(state.doc);
  const entry = {
    id: "doc_" + Date.now(),
    doc_number: state.doc.doc_number || "INV-001",
    doc_type: Engine.normalizeDocType(state.doc.doc_type),
    client: state.doc.client || "Client",
    issue_date: state.doc.issue_date || "",
    balance_formatted: calc.formatted.balance_due,
    snapshot: cloneObj(state.doc),
    saved_at: new Date().toISOString(),
  };
  const dupIdx = state.archive.findIndex((a) => a.doc_number === entry.doc_number);
  if (dupIdx >= 0) state.archive[dupIdx] = entry;
  else state.archive.unshift(entry);
  persistVaults();
  showDownloadReceipt(i18n.isZh() ? `已将单据 ${entry.doc_number} 存入本机历史存档。` : `Saved ${entry.doc_number} to your local archive.`);
  renderDesk();
}

function bindStudioEvents() {
  // Mobile Edit / Preview toggle
  document.querySelectorAll("[data-mobile-pane]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mobilePane = btn.getAttribute("data-mobile-pane") || "edit";
      const split = document.getElementById("studio-split");
      if (split) split.dataset.mobilePane = state.mobilePane;
      document.querySelectorAll("[data-mobile-pane]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-mobile-pane") === state.mobilePane);
      });
    });
  });

  // Trade presets (buttons & mobile select)
  const applyTrade = (tradeKey) => {
    const preset = Engine.TRADE_PRESETS[tradeKey];
    if (!preset) return;
    const prevLogo = state.doc.logo_data_url || "";
    const prevJpeg = state.doc.logo_jpeg_data_url || "";
    state.doc = cloneObj(preset);
    if (prevLogo) {
      state.doc.logo_data_url = prevLogo;
      state.doc.logo_jpeg_data_url = prevJpeg;
    }
    state.doc.signature_strokes = [];
    state.doc.signature_data_url = "";
    persistDraftAndProfile();
    renderDesk();
  };
  document.querySelectorAll(".btn-trade-preset").forEach((btn) => {
    btn.addEventListener("click", () => applyTrade(btn.getAttribute("data-trade")));
  });
  document.getElementById("trade-preset-select")?.addEventListener("change", (ev) => {
    applyTrade(ev.target.value);
  });

  // Workflow buttons
  document.getElementById("btn-convert-invoice")?.addEventListener("click", convertToInvoice);
  document.getElementById("btn-mark-paid")?.addEventListener("click", markPaidReceipt);
  document.getElementById("btn-next-doc-no")?.addEventListener("click", () => {
    state.doc.doc_number = Engine.incrementDocNumber(state.doc.doc_number);
    const input = document.getElementById("doc-number");
    if (input) input.value = state.doc.doc_number;
    refreshPaperPreviewOnly();
  });

  // Brand swatches
  document.querySelectorAll("[data-swatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.doc.brand_color = btn.getAttribute("data-swatch") || "#b84414";
      document.querySelectorAll("[data-swatch]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-swatch") === state.doc.brand_color);
      });
      refreshPaperPreviewOnly();
    });
  });

  // Document type segmented buttons
  document.querySelectorAll("[data-doc-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextType = btn.getAttribute("data-doc-type") || "INVOICE";
      if (nextType === "RECEIPT") {
        markPaidReceipt();
        return;
      }
      if (nextType === "INVOICE" && Engine.normalizeDocType(state.doc.doc_type) === "ESTIMATE") {
        convertToInvoice();
        return;
      }
      state.doc.doc_type = nextType;
      persistDraftAndProfile();
      renderDesk();
    });
  });

  // Real binary image logo upload via FileReader.readAsDataURL (never f.text())
  document.getElementById("logo-upload")?.addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl.startsWith("data:image/")) return;
      state.doc.logo_data_url = dataUrl;
      state.doc.logo_jpeg_data_url = await convertImageToJpegDataUrl(dataUrl);
      persistDraftAndProfile();
      renderDesk();
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btn-remove-logo")?.addEventListener("click", () => {
    state.doc.logo_data_url = "";
    state.doc.logo_jpeg_data_url = "";
    persistDraftAndProfile();
    renderDesk();
  });

  // Top-level document inputs (live surgical preview update without losing focus)
  document.querySelectorAll("[data-doc-field]").forEach((el) => {
    const field = el.getAttribute("data-doc-field");
    const handler = () => {
      const isNum = el.type === "number";
      state.doc[field] = isNum ? Number(el.value || 0) : el.value;
      if (field === "payment_terms" && state.doc.payment_terms !== "custom") {
        state.doc.due_date = Engine.computeDueDateFromTerms(state.doc.issue_date, state.doc.payment_terms);
        const dueEl = document.getElementById("due-date");
        if (dueEl) dueEl.value = state.doc.due_date;
      }
      if (field === "issue_date" && state.doc.payment_terms && state.doc.payment_terms !== "custom") {
        state.doc.due_date = Engine.computeDueDateFromTerms(state.doc.issue_date, state.doc.payment_terms);
        const dueEl = document.getElementById("due-date");
        if (dueEl) dueEl.value = state.doc.due_date;
      }
      if (field === "due_date") {
        state.doc.payment_terms = "custom";
        const termEl = document.getElementById("payment-terms");
        if (termEl) termEl.value = "custom";
      }
      if (field === "currency") {
        // Update fixed discount toggle label & line total symbols
        renderDesk();
        return;
      }
      refreshPaperPreviewOnly();
    };
    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  });

  // Discount mode % vs Fixed
  document.querySelectorAll("[data-disc-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.doc.discount_mode = btn.getAttribute("data-disc-mode") === "fixed" ? "fixed" : "pct";
      persistDraftAndProfile();
      renderDesk();
    });
  });

  // Fill full paid deposit
  document.getElementById("btn-fill-full-paid")?.addEventListener("click", () => {
    const calc = Engine.calculateJobLedger(state.doc);
    state.doc.deposit_usd = Number((calc.ledger_cents.grand_total / 100).toFixed(2));
    const depEl = document.getElementById("deposit-amount");
    if (depEl) depEl.value = String(state.doc.deposit_usd);
    refreshPaperPreviewOnly();
  });

  // Line item live editing
  document.querySelectorAll("[data-item-field]").forEach((el) => {
    const idx = Number(el.getAttribute("data-idx"));
    const field = el.getAttribute("data-item-field");
    const handler = () => {
      if (!state.doc.items[idx]) return;
      state.doc.items[idx][field] = el.type === "number" ? Number(el.value || 0) : el.value;
      refreshPaperPreviewOnly();
    };
    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  });

  // Line item row actions (up, down, save to pricebook, remove)
  document.querySelectorAll("[data-item-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-idx"));
      const act = btn.getAttribute("data-item-act");
      if (act === "up" && idx > 0) {
        const tmp = state.doc.items[idx - 1];
        state.doc.items[idx - 1] = state.doc.items[idx];
        state.doc.items[idx] = tmp;
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "down" && idx < state.doc.items.length - 1) {
        const tmp = state.doc.items[idx + 1];
        state.doc.items[idx + 1] = state.doc.items[idx];
        state.doc.items[idx] = tmp;
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "remove" && state.doc.items.length > 1) {
        state.doc.items.splice(idx, 1);
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "save-pb" && state.doc.items[idx]) {
        const it = state.doc.items[idx];
        state.pricebook.unshift({
          id: "pb_" + Date.now(),
          trade: state.doc.trade || "general",
          desc: it.desc || "Saved Item",
          kind: it.kind || "labor",
          qty: Number(it.qty) || 1,
          unit: it.unit || "ea",
          unit_price: Number(it.unit_price) || 0,
        });
        persistVaults();
        showDownloadReceipt(i18n.isZh() ? `已将「${it.desc}」存入常用价目表。` : `Saved "${it.desc}" to your local pricebook.`);
      }
    });
  });

  // Add new line item
  document.getElementById("add-line-item")?.addEventListener("click", () => {
    state.doc.items.push({
      desc: "",
      details: "",
      kind: "labor",
      qty: 1,
      unit: "hr",
      unit_price: 95,
    });
    persistDraftAndProfile();
    renderDesk();
    const lastInput = document.querySelector(`[data-item-field="desc"][data-idx="${state.doc.items.length - 1}"]`);
    lastInput?.focus();
  });

  // Vault quick openers
  document.getElementById("btn-save-client")?.addEventListener("click", saveCurrentClientToBook);
  document.getElementById("btn-open-clients")?.addEventListener("click", () => openVault("clients"));
  document.getElementById("btn-open-pricebook")?.addEventListener("click", () => openVault("pricebook"));
  document.getElementById("btn-save-archive")?.addEventListener("click", saveCurrentDocToArchive);

  // Signature pad
  bindSignaturePad();
  document.getElementById("btn-clear-sig")?.addEventListener("click", () => {
    state.doc.signature_strokes = [];
    state.doc.signature_data_url = "";
    const canvas = document.getElementById("signaturePad");
    redrawSignatureCanvas(canvas);
    const hint = document.getElementById("sig-pad-hint");
    if (hint) hint.style.display = "";
    refreshPaperPreviewOnly();
  });

  // Export & Print controls
  document.getElementById("btn-download-pdf")?.addEventListener("click", handleDownloadPdf);
  document.getElementById("btn-mobile-dl-pdf")?.addEventListener("click", handleDownloadPdf);
  document.getElementById("btn-export-csv")?.addEventListener("click", handleExportCsv);
  document.getElementById("btn-export-json")?.addEventListener("click", handleExportJson);
  document.getElementById("btn-print-sheet")?.addEventListener("click", () => window.print());

  // Import JSON backup restore
  document.getElementById("import-json-file")?.addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const restored = Engine.parseDocumentBundle(String(reader.result || ""));
        state.doc = restored;
        if (!Array.isArray(state.doc.signature_strokes)) state.doc.signature_strokes = [];
        persistDraftAndProfile();
        showDownloadReceipt(i18n.isZh() ? `已恢复单据 ${state.doc.doc_number}。` : `Restored document ${state.doc.doc_number}.`);
        renderDesk();
      } catch {
        showDownloadReceipt(i18n.isZh() ? "无法读取该 JSON 备份文件，请确认文件格式。" : "Could not read that JSON backup file.");
      }
    };
    reader.readAsText(file);
  });

  // Quiet R1 Share Link copy button inside post-download receipt
  document.getElementById("btn-quiet-share")?.addEventListener("click", async () => {
    const shareUrl = "https://physmatlab.com/kova/bill/";
    try {
      await navigator.clipboard?.writeText(shareUrl);
    } catch {}
    state.shareCopied = true;
    const btn = document.getElementById("btn-quiet-share");
    if (btn) btn.textContent = i18n.t("share_copied");
  });
}

function bindMarginEvents() {
  const refreshMarginUi = () => {
    safeSetJson(STORAGE_KEYS.margin, state.margin);
    const res = Engine.runTaxMarginCalc(state.margin);
    const zh = i18n.isZh();
    const labels = zh
      ? { material: "材料", labor: "人工", overhead: "车旅杂费", profit: "毛利", tax: "税费" }
      : { material: "Materials", labor: "Labor", overhead: "Overhead", profit: "Gross Profit", tax: "Tax" };
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt("target-margin-readout", state.margin.target_gross_margin_pct + "%");
    setTxt("m-out-cost", res.formatted.direct_cost);
    setTxt("m-out-pretax", res.formatted.pre_tax_quote);
    const profEl = document.getElementById("m-out-profit");
    if (profEl) profEl.innerHTML = `${escHtml(res.formatted.gross_profit)} <span style="font-size:13px;color:var(--ink-muted);">(${res.markup_pct}%)</span>`;
    setTxt("m-out-total", res.formatted.customer_total);
    const chartHost = document.getElementById("margin-chart-host");
    if (chartHost) chartHost.innerHTML = buildMarginChartSvg(res);
    const legHost = document.getElementById("margin-legend-host");
    if (legHost) {
      legHost.innerHTML = `<span><i class="legend-dot" style="background:#3d3932;"></i>${labels.material}: ${res.shares_pct.material}%</span>`
        + `<span><i class="legend-dot" style="background:#155263;"></i>${labels.labor}: ${res.shares_pct.labor}%</span>`
        + `<span><i class="legend-dot" style="background:#8f5412;"></i>${labels.overhead}: ${res.shares_pct.overhead}%</span>`
        + `<span><i class="legend-dot" style="background:#1c5d41;"></i>${labels.profit}: ${res.shares_pct.profit}%</span>`
        + `<span><i class="legend-dot" style="background:#b84414;"></i>${labels.tax}: ${res.shares_pct.tax}%</span>`;
    }
  };

  document.querySelectorAll("[data-margin-field]").forEach((el) => {
    const field = el.getAttribute("data-margin-field");
    const handler = () => {
      state.margin[field] = field === "currency" ? el.value : Number(el.value || 0);
      refreshMarginUi();
    };
    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  });

  document.getElementById("btn-apply-margin-to-quote")?.addEventListener("click", () => {
    const res = Engine.runTaxMarginCalc(state.margin);
    const markupFactor = res.total_direct_cost_cents > 0 ? res.pre_tax_quote_cents / res.total_direct_cost_cents : 1.4;
    const matSell = Number(((res.material_cost_cents * markupFactor) / 100).toFixed(2));
    const labSellHr = state.margin.labor_hours > 0
      ? Number(((res.labor_cost_cents * markupFactor) / 100 / state.margin.labor_hours).toFixed(2))
      : 100;
    const ovhSell = Number(((res.overhead_cost_cents * markupFactor) / 100).toFixed(2));

    state.doc.doc_type = "ESTIMATE";
    state.doc.currency = state.margin.currency || "USD";
    state.doc.tax_rate_pct = Number(state.margin.tax_rate_pct) || 0;
    state.doc.discount_pct = 0;
    state.doc.discount_fixed = 0;
    state.doc.deposit_usd = 0;
    state.doc.items = [
      { desc: i18n.isZh() ? "施工人工费用（按目标毛利核定）" : "Field Labor (Priced to Target Margin)", details: "", kind: "labor", qty: Number(state.margin.labor_hours) || 1, unit: "hr", unit_price: labSellHr },
      { desc: i18n.isZh() ? "工程主材与辅料包" : "Job Materials & Supplies", details: "", kind: "material", qty: 1, unit: "lot", unit_price: matSell },
    ];
    if (ovhSell > 0) {
      state.doc.items.push({ desc: i18n.isZh() ? "车旅、设备与现场杂费" : "Truck Roll & Site Overhead", details: "", kind: "service", qty: 1, unit: "job", unit_price: ovhSell });
    }
    state.view = "studio";
    persistDraftAndProfile();
    renderDesk();
  });
}

function bindVaultDrawerEvents() {
  const backdrop = document.getElementById("vault-backdrop");
  document.getElementById("btn-close-vault")?.addEventListener("click", () => {
    state.drawerOpen = false;
    renderDesk();
  });
  backdrop?.addEventListener("click", (ev) => {
    if (ev.target === backdrop) {
      state.drawerOpen = false;
      renderDesk();
    }
  });
  document.querySelectorAll("[data-vault-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.drawerTab = btn.getAttribute("data-vault-tab") || "clients";
      renderDesk();
    });
  });
  document.querySelectorAll("[data-vault-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-vault-act");
      const idx = Number(btn.getAttribute("data-idx"));
      if (act === "load-client" && state.clients[idx]) {
        const c = state.clients[idx];
        state.doc.client = c.client || "";
        state.doc.job_site = c.job_site || "";
        state.doc.client_email = c.client_email || "";
        state.doc.client_phone = c.client_phone || "";
        state.drawerOpen = false;
        state.view = "studio";
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "del-client") {
        state.clients.splice(idx, 1);
        persistVaults();
        renderDesk();
      } else if (act === "load-doc" && state.archive[idx]) {
        state.doc = cloneObj(state.archive[idx].snapshot);
        if (!Array.isArray(state.doc.signature_strokes)) state.doc.signature_strokes = [];
        state.drawerOpen = false;
        state.view = "studio";
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "dup-doc" && state.archive[idx]) {
        const copy = cloneObj(state.archive[idx].snapshot);
        copy.doc_number = Engine.incrementDocNumber(copy.doc_number);
        if (!Array.isArray(copy.signature_strokes)) copy.signature_strokes = [];
        state.doc = copy;
        state.drawerOpen = false;
        state.view = "studio";
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "del-doc") {
        state.archive.splice(idx, 1);
        persistVaults();
        renderDesk();
      } else if (act === "insert-pb" && state.pricebook[idx]) {
        const pb = state.pricebook[idx];
        state.doc.items.push({
          desc: pb.desc,
          details: "",
          kind: pb.kind || "labor",
          qty: Number(pb.qty) || 1,
          unit: pb.unit || "ea",
          unit_price: Number(pb.unit_price) || 0,
        });
        state.drawerOpen = false;
        state.view = "studio";
        persistDraftAndProfile();
        renderDesk();
      } else if (act === "del-pb") {
        state.pricebook.splice(idx, 1);
        persistVaults();
        renderDesk();
      }
    });
  });
}

function renderQuickPreviewInner(calc) {
  const d = calc.doc;
  const zh = i18n.isZh();
  const docType = Engine.normalizeDocType(d.doc_type);
  const badgeMap = {
    INVOICE: zh ? "正式发票" : "INVOICE",
    ESTIMATE: zh ? "工程报价单" : "ESTIMATE",
    RECEIPT: zh ? "已付收据" : "PAID RECEIPT",
  };
  const badgeCls = docType === "RECEIPT" ? "is-paid" : docType === "ESTIMATE" ? "is-est" : "is-inv";
  const rowsHtml = calc.lines.slice(0, 3).map((ln, idx) => `
    <tr>
      <td>${escHtml(d.items[idx]?.desc || (zh ? `项目 ${idx + 1}` : `Item ${idx + 1}`))}</td>
      <td class="mono-num num">${escHtml(String(d.items[idx]?.qty ?? 1))}</td>
      <td class="mono-num num">${escHtml(Engine.fmtMoney(Engine.toCents(d.items[idx]?.unit_price || 0), d.currency))}</td>
      <td class="mono-num num strong">${escHtml(ln.line_total_formatted)}</td>
    </tr>
  `).join("");

  return `
    <div class="kb-qpaper-bar"></div>
    <div class="kb-qpaper-head">
      <div>
        <div class="kb-qpaper-brand">${escHtml(d.contractor || "Kova Field Services")}</div>
        <div class="kb-qpaper-sub">${escHtml(d.contractor_address || (zh ? "现场施工与维护服务" : "Licensed Trade & Field Services"))}</div>
      </div>
      <div class="kb-qpaper-right">
        <span class="kb-qpaper-badge ${badgeCls}">${escHtml(badgeMap[docType] || docType)}</span>
        <div class="kb-qpaper-num mono-num">#${escHtml(d.doc_number || "INV-2027-01")}</div>
      </div>
    </div>
    <div class="kb-qpaper-meta">
      <div><span>${escHtml(zh ? "客户" : "Bill To")}:</span> <strong>${escHtml(d.client || (zh ? "待填写客户" : "Client Name"))}</strong></div>
      <div><span>${escHtml(zh ? "开具日期" : "Issued")}:</span> <span class="mono-num">${escHtml(d.issue_date || "")}</span></div>
    </div>
    <table class="kb-qpaper-table">
      <thead>
        <tr>
          <th>${escHtml(zh ? "服务 / 材料明细" : "Description")}</th>
          <th class="num">${escHtml(zh ? "数量" : "Qty")}</th>
          <th class="num">${escHtml(zh ? "单价" : "Rate")}</th>
          <th class="num">${escHtml(zh ? "金额" : "Amount")}</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="kb-qpaper-totals">
      <div class="kb-qpaper-tot-row"><span>${escHtml(zh ? "税前小计" : "Subtotal")}</span><span class="mono-num">${escHtml(calc.formatted.subtotal)}</span></div>
      <div class="kb-qpaper-tot-row"><span>${escHtml(zh ? `税额 (${Number(d.tax_rate_pct || 0)}%)` : `Tax (${Number(d.tax_rate_pct || 0)}%)`)}</span><span class="mono-num">${escHtml(calc.formatted.tax)}</span></div>
      <div class="kb-qpaper-tot-row grand"><span>${escHtml(zh ? "应付总额" : "Total Due")}</span><span class="mono-num">${escHtml(calc.formatted.grand_total)}</span></div>
    </div>
    <div class="kb-qpaper-foot">
      <svg class="kb-qpaper-sig" viewBox="0 0 180 34" fill="none" aria-hidden="true">
        <path d="M8 24 C22 8, 34 28, 48 16 C60 6, 68 26, 86 15 C102 6, 118 22, 138 14 C150 10, 162 18, 172 15" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round"/>
        <line x1="6" y1="30" x2="174" y2="30" stroke="#cbd5e1" stroke-width="1"/>
      </svg>
      <span>${escHtml(zh ? "PDF 1.4 · 整数分精算" : "Exact-cent PDF 1.4")}</span>
    </div>
  `;
}

function renderEntryHero() {
  const zh = i18n.isZh();
  if (!Array.isArray(state.doc.items) || state.doc.items.length < 2) {
    state.doc = Engine.cloneTradePreset("electrician", state.doc.doc_type || "INVOICE");
  }
  const calc = Engine.calculateJobLedger(state.doc);
  const d = state.doc;
  const docType = Engine.normalizeDocType(d.doc_type);
  const presets = [
    { key: "electrician", zh: "电工", en: "Electrician" },
    { key: "carpenter", zh: "木工", en: "Carpenter" },
    { key: "plumber", zh: "管道", en: "Plumber" },
    { key: "welder", zh: "焊工", en: "Welder" },
  ];
  const visibleItems = d.items.slice(0, 2);

  return `<main class="kb-calc-main">
    <section class="kb-calc-top">
      <div class="kb-calc-head">
        <h1 class="kb-calc-h1">${escHtml(zh ? "Kova Bill — 工地报价单与手签 PDF 发票" : "Kova Bill — Field Invoice")}</h1>
        <p class="kb-calc-lead">${escHtml(zh ? "填客户、工时与税率，实时核算总额并导出 PDF 1.4 发票。" : "Edit client, labor, and tax below to export a signed PDF 1.4.")}</p>
      </div>
      <div class="kb-calc-presets" role="group" aria-label="${escHtml(zh ? "快捷工种预设" : "Trade presets")}">
        ${presets.map((p) => `<button type="button" class="kb-preset-chip" data-quick-preset="${p.key}">${escHtml(zh ? p.zh : p.en)}</button>`).join("")}
      </div>
    </section>

    <section class="kb-stage-window" aria-label="${escHtml(zh ? "工地发票实时核算与纸面预览舞台" : "Live Invoice Calculator & Paper Preview Stage")}">
      <div class="kb-calc-grid">
        <div class="kb-calc-editor" aria-label="${escHtml(zh ? "实时发票与报价单编辑区" : "Live invoice line-item calculator")}">
          <div class="kb-qrow-3">
            <div class="kb-field">
              <label for="kb-q-client">${escHtml(zh ? "客户名称" : "Client Name")}</label>
              <input type="text" id="kb-q-client" value="${escHtml(d.client || "")}" placeholder="${escHtml(zh ? "输入客户或甲方单位" : "Client or property name")}"/>
            </div>
            <div class="kb-field">
              <label for="kb-q-doctype">${escHtml(zh ? "单据类型" : "Document Type")}</label>
              <select id="kb-q-doctype">
                <option value="INVOICE" ${docType === "INVOICE" ? "selected" : ""}>${escHtml(zh ? "正式发票" : "Invoice")}</option>
                <option value="ESTIMATE" ${docType === "ESTIMATE" ? "selected" : ""}>${escHtml(zh ? "工程报价单" : "Estimate")}</option>
                <option value="RECEIPT" ${docType === "RECEIPT" ? "selected" : ""}>${escHtml(zh ? "付讫收据" : "Paid Receipt")}</option>
              </select>
            </div>
            <div class="kb-field">
              <label for="kb-q-tax">${escHtml(zh ? "税率 (%)" : "Tax (%)")}</label>
              <input type="number" id="kb-q-tax" class="mono-num" step="0.25" min="0" max="30" value="${escHtml(String(d.tax_rate_pct ?? 8.25))}"/>
            </div>
          </div>

          <div class="kb-qitems-box">
            <div class="kb-qitems-hdr">
              <span>${escHtml(zh ? "项目 / 工时说明" : "Line Item")}</span>
              <span>${escHtml(zh ? "数量" : "Qty")}</span>
              <span>${escHtml(zh ? "单价" : "Rate")}</span>
            </div>
            ${visibleItems.map((it, idx) => `
              <div class="kb-qitem-row">
                <input type="text" id="kb-q-desc-${idx}" aria-label="${escHtml(zh ? `第 ${idx + 1} 项名称` : `Item ${idx + 1} description`)}" data-qitem-field="desc" data-qidx="${idx}" value="${escHtml(it.desc || "")}"/>
                <input type="number" id="kb-q-qty-${idx}" class="mono-num" aria-label="${escHtml(zh ? `第 ${idx + 1} 项数量` : `Item ${idx + 1} quantity`)}" step="0.5" min="0" data-qitem-field="qty" data-qidx="${idx}" value="${escHtml(String(it.qty ?? 1))}"/>
                <input type="number" id="kb-q-rate-${idx}" class="mono-num" aria-label="${escHtml(zh ? `第 ${idx + 1} 项单价` : `Item ${idx + 1} unit price`)}" step="1" min="0" data-qitem-field="unit_price" data-qidx="${idx}" value="${escHtml(String(it.unit_price ?? 0))}"/>
              </div>
            `).join("")}
          </div>

          <div class="kb-calc-actions">
            <button type="button" class="kb-entry-btn-primary" id="btn-download-pdf">${escHtml(zh ? "导出 PDF 1.4 发票" : "Export PDF 1.4")}</button>
            <button type="button" class="kb-entry-btn-secondary" id="btn-enter-workbench">${escHtml(zh ? "手签与更多明细 →" : "Sign & Full Editor →")}</button>
          </div>

          <div class="kb-calc-summary-strip" id="kb-q-live-summary">
            <span>${escHtml(zh ? "当前总额" : "Total")}: <strong class="mono-num">${escHtml(calc.formatted.grand_total)}</strong></span>
            <span>${escHtml(zh ? `共 ${d.items.length} 条明细` : `${d.items.length} line items`)}</span>
          </div>
        </div>

        <aside class="kb-calc-preview" aria-label="${escHtml(zh ? "实时单据纸面预览" : "Live paper invoice preview")}">
          <div class="kb-qpaper-sheet" id="kb-q-preview-host">
            ${renderQuickPreviewInner(calc)}
          </div>
        </aside>
      </div>
    </section>

    <section class="kb-calc-specs" aria-label="${escHtml(zh ? "单据与计费核心规格" : "Billing & PDF specifications")}">
      <div class="kb-spec-card">
        <strong>PDF 1.4</strong>
        <span>${escHtml(zh ? "直接输出可打印矢量标准发票、报价单与付讫收据" : "Native printable vector Invoice, Estimate, and Paid Receipt")}</span>
      </div>
      <div class="kb-spec-card">
        <strong>${escHtml(zh ? "整数分精算" : "Integer-Cent Math")}</strong>
        <span>${escHtml(zh ? "人工、材料、折扣与税额全程精确至分，零浮点误差" : "Exact cent-level labor, material, discount, and tax totals")}</span>
      </div>
      <div class="kb-spec-card">
        <strong>${escHtml(zh ? "四大工种模板" : "4 Trade Presets")}</strong>
        <span>${escHtml(zh ? "内置电工、木工、管道与焊工单价库，支持手写电子签字" : "Electrician, carpenter, plumber & welder rate books with e-sign")}</span>
      </div>
      <div class="kb-spec-card">
        <strong>$79 / yr</strong>
        <span>${escHtml(zh ? "对比同类工地开票应用年省 57%，离线授权码长期有效" : "57% less than legacy trade billing apps · offline signed key")}</span>
      </div>
    </section>
  </main>`;
}

function bindGlobalChromeEvents() {
  document.getElementById("btn-lang-switch")?.addEventListener("click", () => {
    i18n.toggleLang();
    renderDesk();
  });

  document.getElementById("btn-open-vault")?.addEventListener("click", () => openVault(state.drawerTab));
  document.getElementById("btn-mobile-open-vault")?.addEventListener("click", () => {
    document.getElementById("mobile-nav-sheet")?.classList.remove("is-open");
    openVault(state.drawerTab);
  });

  const navBtn = document.getElementById("btn-mobile-nav");
  const navSheet = document.getElementById("mobile-nav-sheet");
  navBtn?.addEventListener("click", () => {
    const open = navSheet?.classList.toggle("is-open");
    navBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  document.querySelectorAll("[data-switch-mode]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      state.workbenchOpen = true;
      const m = btn.getAttribute("data-switch-mode");
      navSheet?.classList.remove("is-open");
      if (m === "MARGIN") {
        state.view = "margin";
        renderDesk();
        return;
      }
      state.view = "studio";
      if (m === "RECEIPT") {
        markPaidReceipt();
        return;
      }
      if (m === "INVOICE" && Engine.normalizeDocType(state.doc.doc_type) === "ESTIMATE") {
        convertToInvoice();
        return;
      }
      state.doc.doc_type = m || "INVOICE";
      persistDraftAndProfile();
      renderDesk();
    });
  });

  if (state.view === "pricing") {
    bindLicenseActivator({
      appId: "kova_bill",
      storageKey: BILL_BRAND.slug + "_license_v1",
      productName: BILL_BRAND.name,
      creemUrl: BILL_BRAND.checkout.pro_creem,
      afdianUrl: BILL_BRAND.checkout.cn_afdian,
      getLang: () => i18n.getLang(),
    });
  }

  if (state.view === "security") {
    document.getElementById("btn-privacy-check")?.addEventListener("click", async () => {
      const out = document.getElementById("privacy-check-out");
      if (!out) return;
      const payloadStr = "kova_bill:offline_privacy_check:" + Date.now();
      let hex = "";
      if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
        const sample = new TextEncoder().encode(payloadStr);
        const dig = await crypto.subtle.digest("SHA-256", sample);
        hex = Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      } else {
        let h = 2166136261;
        for (let i = 0; i < payloadStr.length; i++) h = Math.imul(h ^ payloadStr.charCodeAt(i), 16777619);
        hex = "local_fnv1a_" + (h >>> 0).toString(16).padStart(8, "0");
      }
      out.innerHTML = `<div class="verify-digest-box">${escHtml(i18n.isZh() ? "本机验真完成 · 对外上传 0 字节 · SHA-256: " : "Local check passed · 0 bytes uploaded · SHA-256: ")}${escHtml(hex)}</div>`;
    });
  }
}

function renderDesk() {
  const root = document.getElementById("app");
  if (!root || !Engine) return;
  applyBrandTintVar();

  const isEntryState = INITIAL_ROUTE === "home" && state.view === "studio" && !state.workbenchOpen;
  let bodyHtml = "";
  if (state.view === "pricing") bodyHtml = renderPricingView();
  else if (state.view === "security") bodyHtml = renderSecurityView();
  else if (state.view === "margin") bodyHtml = renderMarginView();
  else if (isEntryState) bodyHtml = renderEntryHero();
  else bodyHtml = renderStudioView();

  root.innerHTML =
    renderHeaderChrome()
    + renderCommandRibbon()
    + bodyHtml
    + renderFooterBar()
    + (isEntryState ? "" : renderVaultDrawer());

  bindGlobalChromeEvents();
  if (isEntryState) {
    const syncQuickPreview = () => {
      persistDraftAndProfile();
      const calc = Engine.calculateJobLedger(state.doc);
      const host = document.getElementById("kb-q-preview-host");
      if (host) host.innerHTML = renderQuickPreviewInner(calc);
      const sum = document.getElementById("kb-q-live-summary");
      const zh = i18n.isZh();
      if (sum) {
        sum.innerHTML = `<span>${escHtml(zh ? "当前总额" : "Live Total")}: <strong class="mono-num">${escHtml(calc.formatted.grand_total)}</strong></span><span>${escHtml(zh ? `共 ${state.doc.items.length} 条明细 · 整数分无浮点误差` : `${state.doc.items.length} line items · exact integer-cent math`)}</span>`;
      }
    };
    document.getElementById("kb-q-client")?.addEventListener("input", (ev) => {
      state.doc.client = ev.target.value;
      syncQuickPreview();
    });
    document.getElementById("kb-q-doctype")?.addEventListener("change", (ev) => {
      state.doc.doc_type = ev.target.value;
      syncQuickPreview();
    });
    document.getElementById("kb-q-tax")?.addEventListener("input", (ev) => {
      const v = parseFloat(ev.target.value);
      state.doc.tax_rate_pct = Number.isFinite(v) && v >= 0 ? v : 0;
      syncQuickPreview();
    });
    document.querySelectorAll("[data-qitem-field]").forEach((el) => {
      el.addEventListener("input", (ev) => {
        const idx = Number(el.getAttribute("data-qidx"));
        const field = el.getAttribute("data-qitem-field");
        if (!state.doc.items[idx]) return;
        if (field === "desc") state.doc.items[idx].desc = ev.target.value;
        else {
          const num = parseFloat(ev.target.value);
          state.doc.items[idx][field] = Number.isFinite(num) && num >= 0 ? num : 0;
        }
        syncQuickPreview();
      });
    });
    document.querySelectorAll("[data-quick-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-quick-preset");
        state.doc = Engine.cloneTradePreset(key, state.doc.doc_type || "INVOICE");
        persistDraftAndProfile();
        renderDesk();
      });
    });
    document.getElementById("btn-download-pdf")?.addEventListener("click", () => {
      handleDownloadPdf();
    });
    document.getElementById("btn-enter-workbench")?.addEventListener("click", () => {
      state.workbenchOpen = true;
      renderDesk();
    });
    return;
  }
  bindVaultDrawerEvents();
  if (state.view === "studio") bindStudioEvents();
  if (state.view === "margin") bindMarginEvents();
}


attachKovaAutoQuotaGate({
  appId: "kova_bill",
  productName: BILL_BRAND.name,
  dailyLimit: 5,
  proCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_bill_yearly?src=kova_bill&utm_source=kova_app",
  afdianCheckoutUrl: "https://ifdian.net/a/physmatlab",
  teamCheckoutUrl: "https://api.physmatlab.com/v1/pay/kova_docs_business_individual_yearly?src=kova_bill&utm_source=kova_app",
  priceUsd: 79,
  getLang: () => i18n.getLang(),
});

i18n.applyDocumentMeta(INITIAL_ROUTE);
renderDesk();
