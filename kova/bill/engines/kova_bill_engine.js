/**
 * Kova Bill — Offline Trades & Freelance Billing Ledger + Pure Native PDF 1.4 Vector Engine
 * Zero external dependencies | Runs identically in Browser RAM & Node.js
 * Capabilities:
 *   1) Exact integer-cent labor + material + service + discount (% or fixed) + tax + deposit ledger (0 cent drift)
 *   2) Multi-currency formatting (USD, EUR, GBP, CAD, AUD, CNY)
 *   3) 5 built-in field & freelance presets + reusable trade pricebook
 *   4) Quote -> Invoice -> Paid-in-Full Receipt conversion & auto-incrementing document numbers
 *   5) Pure binary-exact PDF 1.4 vector emitter (Letter/A4, custom brand tint, optional JPEG logo,
 *      embedded vector e-signature strokes, PAID/ESTIMATE stamp, payment instructions, exact byte xref)
 *   6) Accounting CSV exporter & round-trip JSON project bundle serializer + job margin back-solver
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "3.0.0";

  const CURRENCIES = {
    USD: { code: "USD", symbol: "$", pdfPrefix: "$", label: "USD ($)" },
    EUR: { code: "EUR", symbol: "€", pdfPrefix: "EUR ", label: "EUR (€)" },
    GBP: { code: "GBP", symbol: "£", pdfPrefix: "GBP ", label: "GBP (£)" },
    CAD: { code: "CAD", symbol: "CA$", pdfPrefix: "CA$", label: "CAD (CA$)" },
    AUD: { code: "AUD", symbol: "A$", pdfPrefix: "A$", label: "AUD (A$)" },
    CNY: { code: "CNY", symbol: "¥", pdfPrefix: "CNY ", label: "CNY (¥)" },
  };

  const BRAND_SWATCHES = [
    { id: "copper", name: "Copper Rust", hex: "#b84414", rgb: [0.72, 0.27, 0.08] },
    { id: "charcoal", name: "Cast Iron", hex: "#1f2428", rgb: [0.12, 0.14, 0.16] },
    { id: "blueprint", name: "Blueprint Teal", hex: "#155263", rgb: [0.08, 0.32, 0.39] },
    { id: "pine", name: "Field Pine", hex: "#1c5d41", rgb: [0.11, 0.36, 0.25] },
    { id: "ochre", name: "Workshop Ochre", hex: "#8f5412", rgb: [0.56, 0.33, 0.07] },
  ];

  const DEFAULT_PRICEBOOK = [
    { id: "pb_el_1", trade: "electrician", desc: "200A Main Breaker Panel Upgrade (Labor)", kind: "labor", qty: 6.5, unit: "hr", unit_price: 115.0 },
    { id: "pb_el_2", trade: "electrician", desc: "EV Level-2 50A NEMA 14-50 Circuit Install", kind: "labor", qty: 3.5, unit: "hr", unit_price: 120.0 },
    { id: "pb_el_3", trade: "electrician", desc: "AFCI/GFCI Dual-Function 20A Breaker", kind: "material", qty: 1, unit: "ea", unit_price: 58.5 },
    { id: "pb_pl_1", trade: "plumber", desc: "Tankless Gas Water Heater Swap (Labor)", kind: "labor", qty: 5, unit: "hr", unit_price: 125.0 },
    { id: "pb_pl_2", trade: "plumber", desc: "3/4 in PEX-A Expansion Manifold & Valves", kind: "material", qty: 1, unit: "kit", unit_price: 165.0 },
    { id: "pb_pl_3", trade: "plumber", desc: "Emergency Hydro-Jet Main Drain Clearing", kind: "service", qty: 1, unit: "job", unit_price: 340.0 },
    { id: "pb_cp_1", trade: "carpenter", desc: "Custom White Oak Wall Shelving Fabrication", kind: "labor", qty: 8, unit: "hr", unit_price: 92.0 },
    { id: "pb_cp_2", trade: "carpenter", desc: "FAS Kiln-Dried White Oak 4/4 Lumber", kind: "material", qty: 24, unit: "bf", unit_price: 12.75 },
    { id: "pb_wd_1", trade: "welder", desc: "Mobile TIG/MIG Structural Rail Fabrication", kind: "labor", qty: 6, unit: "hr", unit_price: 130.0 },
    { id: "pb_wd_2", trade: "welder", desc: "2x2x3/16 A500 Structural Square Tubing", kind: "material", qty: 20, unit: "ft", unit_price: 9.8 },
    { id: "pb_fr_1", trade: "freelance", desc: "Technical Architecture & Implementation Sprint", kind: "service", qty: 12, unit: "hr", unit_price: 110.0 },
    { id: "pb_fr_2", trade: "freelance", desc: "Production Handoff & QA Verification", kind: "service", qty: 4, unit: "hr", unit_price: 95.0 },
  ];

  const TRADE_PRESETS = {
    electrician: {
      doc_type: "INVOICE",
      trade: "electrician",
      doc_number: "INV-EL-2027-104",
      issue_date: "2027-01-18",
      due_date: "2027-02-02",
      payment_terms: "net15",
      currency: "USD",
      paper_size: "LETTER",
      brand_color: "#b84414",
      contractor: "VoltLine Electrical Services LLC",
      contractor_address: "814 Congress Ave, Suite 210, Austin, TX 78701",
      contractor_phone: "(512) 555-0194",
      contractor_email: "billing@voltline-electric.example",
      contractor_license: "TX Master Elec #ME-48219",
      client: "Oakridge Residential Remodel",
      client_email: "ap@oakridge-build.example",
      client_phone: "(512) 555-0148",
      job_site: "412 Cedar Ave, Austin, TX 78704",
      discount_mode: "pct",
      discount_pct: 0,
      discount_fixed: 0,
      tax_label: "Sales Tax",
      tax_rate_pct: 8.25,
      deposit_usd: 400.0,
      payment_method: "Zelle / ACH",
      payment_link: "pay@voltline-electric.example | Routing 111000614",
      notes: "All work performed to NEC 2026 code. 2-year workmanship warranty included. Please reference invoice number with payment.",
      signer_name: "",
      items: [
        { desc: "200A Main Breaker Panel Upgrade (Labor)", details: "Disconnect, new grounding rod & circuit labeling", kind: "labor", qty: 6.5, unit: "hr", unit_price: 115.0 },
        { desc: "Square D 200A 40-Space Load Center", details: "QO copper bus outdoor/indoor panel", kind: "material", qty: 1, unit: "ea", unit_price: 345.0 },
        { desc: "2/0 AWG Copper Service Entrance Cable", details: "Weatherhead to meter base pull", kind: "material", qty: 35, unit: "ft", unit_price: 7.4 },
        { desc: "AFCI/GFCI Dual-Function 20A Breakers", details: "Kitchen & master bath circuits", kind: "material", qty: 6, unit: "ea", unit_price: 58.5 },
      ],
    },
    carpenter: {
      doc_type: "ESTIMATE",
      trade: "carpenter",
      doc_number: "EST-CP-2027-219",
      issue_date: "2027-01-18",
      due_date: "2027-02-17",
      payment_terms: "net30",
      currency: "USD",
      paper_size: "LETTER",
      brand_color: "#8f5412",
      contractor: "NorthStar Custom Millwork & Trim",
      contractor_address: "215 Commercial St, Portland, ME 04101",
      contractor_phone: "(207) 555-0162",
      contractor_email: "estimates@northstarmillwork.example",
      contractor_license: "ME Contractor #GC-9031",
      client: "Harbor Bistro Kitchen Renovation",
      client_email: "ops@harborbistro.example",
      client_phone: "(207) 555-0183",
      job_site: "88 Wharf St, Portland, ME 04101",
      discount_mode: "pct",
      discount_pct: 5,
      discount_fixed: 0,
      tax_label: "Sales Tax",
      tax_rate_pct: 5.5,
      deposit_usd: 600.0,
      payment_method: "ACH / Check",
      payment_link: "Check payable to NorthStar Custom Millwork LLC",
      notes: "Estimate valid for 30 days. 30% deposit schedules timber milling; balance due upon final site installation.",
      signer_name: "",
      items: [
        { desc: "Custom White Oak Wall Shelving Fabrication", details: "Shop joinery, sanding to 220 grit", kind: "labor", qty: 10, unit: "hr", unit_price: 92.0 },
        { desc: "FAS Kiln-Dried White Oak 4/4 Lumber", details: "Selected straight grain boards", kind: "material", qty: 48, unit: "bf", unit_price: 12.75 },
        { desc: "Concealed Heavy-Duty Steel Brackets", details: "1/2 in solid bar floating mounts", kind: "material", qty: 12, unit: "ea", unit_price: 18.5 },
        { desc: "Site Scribing, Anchoring & Matte Finish", details: "Hardwax oil zero-VOC topcoat", kind: "labor", qty: 4, unit: "hr", unit_price: 92.0 },
      ],
    },
    plumber: {
      doc_type: "RECEIPT",
      trade: "plumber",
      doc_number: "RCP-PL-2027-308",
      issue_date: "2027-01-18",
      due_date: "2027-01-18",
      payment_terms: "due_receipt",
      currency: "USD",
      paper_size: "LETTER",
      brand_color: "#155263",
      contractor: "ClearFlow Plumbing & Heating",
      contractor_address: "1440 Blake St, Denver, CO 80202",
      contractor_phone: "(303) 555-0129",
      contractor_email: "dispatch@clearflow-plumb.example",
      contractor_license: "CO Master Plumber #MP-19402",
      client: "Maple Court Duplex #B",
      client_email: "owner@maplecourt.example",
      client_phone: "(303) 555-0177",
      job_site: "1905 Maple Ct, Denver, CO 80210",
      discount_mode: "pct",
      discount_pct: 0,
      discount_fixed: 0,
      tax_label: "Sales Tax",
      tax_rate_pct: 7.75,
      deposit_usd: 2647.96,
      payment_method: "Stripe / Card",
      payment_link: "Paid via Card ending 4821",
      notes: "Thank you for your prompt payment. Pressure test passed at 65 PSI; manufacturer warranty registered.",
      signer_name: "",
      items: [
        { desc: "Tankless Gas Water Heater Swap (Labor)", details: "Removal of old 50-gal tank + new mount", kind: "labor", qty: 5, unit: "hr", unit_price: 125.0 },
        { desc: "Condensing 199k BTU Tankless Heater Unit", details: "0.96 UEF stainless heat exchanger", kind: "material", qty: 1, unit: "ea", unit_price: 1480.0 },
        { desc: "3/4 in PEX-A Expansion Manifold & Valves", details: "Service isolation valve kit included", kind: "material", qty: 1, unit: "kit", unit_price: 165.0 },
        { desc: "Combustion Venting & Pressure Leak Test", details: "PVC concentric vent + gas line soap check", kind: "labor", qty: 1.5, unit: "hr", unit_price: 125.0 },
      ],
    },
    welder: {
      doc_type: "ESTIMATE",
      trade: "welder",
      doc_number: "EST-WD-2027-412",
      issue_date: "2027-01-18",
      due_date: "2027-02-02",
      payment_terms: "net15",
      currency: "USD",
      paper_size: "LETTER",
      brand_color: "#1f2428",
      contractor: "IronForge Mobile TIG & Fab",
      contractor_address: "920 West Mound St, Columbus, OH 43223",
      contractor_phone: "(614) 555-0155",
      contractor_email: "quotes@ironforge-fab.example",
      contractor_license: "AWS D1.1 Certified Rig",
      client: "Summit Warehouse Loading Bay",
      client_email: "facilities@summit-logistics.example",
      client_phone: "(614) 555-0131",
      job_site: "740 Industrial Pkwy, Columbus, OH 43228",
      discount_mode: "pct",
      discount_pct: 0,
      discount_fixed: 0,
      tax_label: "Sales Tax",
      tax_rate_pct: 7.5,
      deposit_usd: 450.0,
      payment_method: "Wire / ACH",
      payment_link: "ACH Account ending 9034 | PO Required",
      notes: "Includes mobile generator rig & OSHA hot-work watch. Steel pricing held for 15 calendar days.",
      signer_name: "",
      items: [
        { desc: "Mobile TIG/MIG Structural Rail Fabrication", details: "On-site fit-up and continuous fillet welds", kind: "labor", qty: 8, unit: "hr", unit_price: 130.0 },
        { desc: "2x2x3/16 A500 Structural Square Tubing", details: "Cut to length & mitered corners", kind: "material", qty: 60, unit: "ft", unit_price: 9.8 },
        { desc: "3/8 in Laser-Cut Base Plates + Anchor Bolts", details: "Hilti wedge anchors included", kind: "material", qty: 8, unit: "set", unit_price: 34.0 },
        { desc: "Zinc-Rich Epoxy Primer & Weld Grinding", details: "2-coat industrial safety finish", kind: "labor", qty: 2.5, unit: "hr", unit_price: 95.0 },
      ],
    },
    freelance: {
      doc_type: "INVOICE",
      trade: "freelance",
      doc_number: "INV-ST-2027-088",
      issue_date: "2027-01-18",
      due_date: "2027-02-17",
      payment_terms: "net30",
      currency: "EUR",
      paper_size: "A4",
      brand_color: "#1c5d41",
      contractor: "Alder & Pine Independent Studio",
      contractor_address: "Torstrasse 112, 10119 Berlin, Germany",
      contractor_phone: "+49 30 5550 1820",
      contractor_email: "hello@alderpine.example",
      contractor_license: "VAT ID DE319482011",
      client: "Nordic Craft Systems GmbH",
      client_email: "finance@nordiccraft.example",
      client_phone: "+49 40 5550 2291",
      job_site: "Milestone 2 — Product Web Console",
      discount_mode: "fixed",
      discount_pct: 0,
      discount_fixed: 150,
      tax_label: "VAT",
      tax_rate_pct: 19,
      deposit_usd: 1000,
      payment_method: "SEPA Wire / Stripe",
      payment_link: "IBAN DE89 3704 0044 0532 0130 00",
      notes: "Net 30 days. Please include invoice reference INV-ST-2027-088 on SEPA transfer.",
      signer_name: "",
      items: [
        { desc: "Frontend Design System & Component Audit", details: "Responsive layouts & accessibility pass", kind: "service", qty: 18, unit: "hr", unit_price: 115.0 },
        { desc: "Offline-First Checkout & Billing Integration", details: "Client-side validation and PDF invoice flow", kind: "service", qty: 12, unit: "hr", unit_price: 125.0 },
        { desc: "Cross-Browser QA & Performance Profiling", details: "Desktop + mobile verification bundle", kind: "service", qty: 5, unit: "hr", unit_price: 95.0 },
      ],
    },
  };

  const MAX_SAFE_QTY = 1000000;
  const MAX_SAFE_UNIT_AMOUNT = 999999999.99;

  function clampSafeAmount(val, maxAbs) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(maxAbs, n);
  }

  function isSafeRasterDataUrl(raw) {
    const s = String(raw || "").trim();
    return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s);
  }

  function toCents(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 0;
    const clamped = Math.max(-MAX_SAFE_UNIT_AMOUNT, Math.min(MAX_SAFE_UNIT_AMOUNT, n));
    return Math.round(clamped * 100);
  }

  function getCurrencyMeta(code) {
    const c = String(code || "USD").toUpperCase();
    return CURRENCIES[c] || CURRENCIES.USD;
  }

  function formatNumberWithCommas(intPart) {
    return String(intPart).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtMoney(cents, currency, forPdf) {
    const meta = getCurrencyMeta(currency);
    const prefix = forPdf ? meta.pdfPrefix : meta.symbol;
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(Math.round(cents));
    const whole = formatNumberWithCommas(Math.floor(abs / 100));
    const frac = String(abs % 100).padStart(2, "0");
    return sign + prefix + whole + "." + frac;
  }

  function normalizeDocType(raw) {
    const u = String(raw || "INVOICE").toUpperCase();
    if (u.includes("RECEIPT")) return "RECEIPT";
    if (u.includes("ESTIMATE") || u.includes("QUOTE")) return "ESTIMATE";
    return "INVOICE";
  }

  function incrementDocNumber(docNo) {
    const s = String(docNo || "INV-2027-001").trim();
    const m = s.match(/^(.*?)(\d+)$/);
    if (!m) return s + "-2";
    const width = m[2].length;
    const nextNum = String(Number(m[2]) + 1).padStart(width, "0");
    return m[1] + nextNum;
  }

  function addDaysToIsoDate(isoDate, days) {
    const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const dt = m
      ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
      : new Date();
    dt.setUTCDate(dt.getUTCDate() + (Number(days) || 0));
    const y = dt.getUTCFullYear();
    const mo = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return y + "-" + mo + "-" + d;
  }

  function computeDueDateFromTerms(issueDate, terms) {
    if (terms === "due_receipt") return issueDate;
    if (terms === "net7") return addDaysToIsoDate(issueDate, 7);
    if (terms === "net15") return addDaysToIsoDate(issueDate, 15);
    if (terms === "net30") return addDaysToIsoDate(issueDate, 30);
    if (terms === "net45") return addDaysToIsoDate(issueDate, 45);
    return issueDate;
  }

  function convertEstimateToInvoice(doc) {
    const next = Object.assign({}, doc || {});
    next.doc_type = "INVOICE";
    const oldNo = String(next.doc_number || "INV-2027-101");
    if (/^(EST|QTE)/i.test(oldNo)) {
      next.doc_number = oldNo.replace(/^(EST|QTE)/i, "INV");
    } else if (!/^INV/i.test(oldNo)) {
      next.doc_number = "INV-" + oldNo;
    }
    if (!next.payment_terms || next.payment_terms === "custom") {
      next.payment_terms = "net15";
    }
    if (next.issue_date && next.payment_terms !== "custom") {
      next.due_date = computeDueDateFromTerms(next.issue_date, next.payment_terms);
    }
    return next;
  }

  function convertToPaidReceipt(doc) {
    const next = Object.assign({}, doc || {});
    next.doc_type = "RECEIPT";
    const oldNo = String(next.doc_number || "RCP-2027-101");
    if (/^(INV|EST|QTE)/i.test(oldNo)) {
      next.doc_number = oldNo.replace(/^(INV|EST|QTE)/i, "RCP");
    } else if (!/^RCP/i.test(oldNo)) {
      next.doc_number = "RCP-" + oldNo;
    }
    const ledger = calculateJobLedger(next);
    next.deposit_usd = Number((ledger.ledger_cents.grand_total / 100).toFixed(2));
    next.payment_terms = "due_receipt";
    if (next.issue_date) next.due_date = next.issue_date;
    return next;
  }

  function calculateJobLedger(docInput) {
    const base = Object.assign({}, TRADE_PRESETS.electrician, docInput || {});
    const rawItems = Array.isArray(base.items) ? base.items : TRADE_PRESETS.electrician.items;

    let laborCents = 0;
    let materialCents = 0;
    let serviceCents = 0;

    const lines = rawItems.map(function (it, idx) {
      const safeQty = clampSafeAmount(it.qty, MAX_SAFE_QTY);
      const qtyMilli = Math.round(safeQty * 1000);
      const unitCents = Math.max(0, toCents(clampSafeAmount(it.unit_price, MAX_SAFE_UNIT_AMOUNT)));
      const lineCents = Math.min(90000000000000, Math.round((qtyMilli * unitCents) / 1000));
      const rawKind = String(it.kind || "labor").toLowerCase();
      const kind = rawKind === "material" ? "material" : rawKind === "service" ? "service" : "labor";
      if (kind === "labor") laborCents += lineCents;
      else if (kind === "material") materialCents += lineCents;
      else serviceCents += lineCents;
      return {
        index: idx + 1,
        desc: String(it.desc || "Line Item " + (idx + 1)),
        details: String(it.details || ""),
        kind: kind,
        qty: safeQty,
        unit: String(it.unit || "ea"),
        unit_price_cents: unitCents,
        unit_price_formatted: fmtMoney(unitCents, base.currency, false),
        unit_price_pdf: fmtMoney(unitCents, base.currency, true),
        line_total_cents: lineCents,
        line_total_formatted: fmtMoney(lineCents, base.currency, false),
        line_total_pdf: fmtMoney(lineCents, base.currency, true),
      };
    });

    const subtotalCents = laborCents + materialCents + serviceCents;
    const discountMode = String(base.discount_mode || "pct").toLowerCase() === "fixed" ? "fixed" : "pct";
    const discountPct = Math.max(0, Math.min(100, Number(base.discount_pct) || 0));
    const discountFixedCents = Math.max(0, toCents(base.discount_fixed || 0));
    const rawDiscountCents = discountMode === "fixed"
      ? discountFixedCents
      : Math.round((subtotalCents * discountPct) / 100);
    const discountCents = Math.min(subtotalCents, Math.max(0, rawDiscountCents));

    const taxableCents = subtotalCents - discountCents;
    const taxRatePct = Math.max(0, Math.min(50, Number(base.tax_rate_pct) || 0));
    const taxCents = Math.round((taxableCents * taxRatePct) / 100);
    const grandTotalCents = taxableCents + taxCents;
    const depositCents = Math.max(0, toCents(base.deposit_usd || 0));
    const balanceDueCents = grandTotalCents - depositCents;

    const drift =
      (laborCents + materialCents + serviceCents - subtotalCents) +
      (subtotalCents - discountCents - taxableCents) +
      (taxableCents + taxCents - grandTotalCents) +
      (grandTotalCents - depositCents - balanceDueCents);

    return {
      doc: base,
      lines: lines,
      ledger_cents: {
        labor_subtotal: laborCents,
        material_subtotal: materialCents,
        service_subtotal: serviceCents,
        subtotal: subtotalCents,
        discount: discountCents,
        discount_mode: discountMode,
        taxable_base: taxableCents,
        tax: taxCents,
        grand_total: grandTotalCents,
        deposit_paid: depositCents,
        balance_due: balanceDueCents,
        conservation_error_cents: drift,
      },
      formatted: {
        labor_subtotal: fmtMoney(laborCents, base.currency, false),
        material_subtotal: fmtMoney(materialCents, base.currency, false),
        service_subtotal: fmtMoney(serviceCents, base.currency, false),
        subtotal: fmtMoney(subtotalCents, base.currency, false),
        discount: fmtMoney(discountCents, base.currency, false),
        tax: fmtMoney(taxCents, base.currency, false),
        grand_total: fmtMoney(grandTotalCents, base.currency, false),
        deposit_paid: fmtMoney(depositCents, base.currency, false),
        balance_due: fmtMoney(balanceDueCents, base.currency, false),
      },
      pdf_formatted: {
        subtotal: fmtMoney(subtotalCents, base.currency, true),
        discount: fmtMoney(discountCents, base.currency, true),
        tax: fmtMoney(taxCents, base.currency, true),
        grand_total: fmtMoney(grandTotalCents, base.currency, true),
        deposit_paid: fmtMoney(depositCents, base.currency, true),
        balance_due: fmtMoney(balanceDueCents, base.currency, true),
      },
    };
  }

  function hexToPdfRgb(hex) {
    const clean = String(hex || "#b84414").replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0.72, 0.27, 0.08];
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return [Number(r.toFixed(3)), Number(g.toFixed(3)), Number(b.toFixed(3))];
  }

  function pdfSafeAscii(str) {
    const s = String(str ?? "")
      .replace(/€/g, "EUR ")
      .replace(/£/g, "GBP ")
      .replace(/¥/g, "CNY ")
      .replace(/[—–]/g, "-")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/•|·/g, "|")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return s
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function wrapAsciiLines(rawText, maxChars, maxLines) {
    const clean = String(rawText ?? "")
      .replace(/€/g, "EUR ")
      .replace(/£/g, "GBP ")
      .replace(/¥/g, "CNY ")
      .replace(/[—–]/g, "-")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return [];
    const words = clean.split(" ");
    const out = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (!cur) {
        cur = w.length > maxChars ? w.slice(0, maxChars - 2) + ".." : w;
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += " " + w;
      } else {
        out.push(cur);
        cur = w.length > maxChars ? w.slice(0, maxChars - 2) + ".." : w;
        if (out.length >= maxLines) break;
      }
    }
    if (cur && out.length < maxLines) out.push(cur);
    return out;
  }

  function estHelveticaWidth(text, fontSize) {
    let units = 0;
    const s = String(text || "");
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      if (ch === 32 || ch === 46 || ch === 44 || ch === 105 || ch === 108 || ch === 73) units += 0.30;
      else if (ch >= 48 && ch <= 57) units += 0.56;
      else if (ch >= 65 && ch <= 90) units += 0.68;
      else units += 0.53;
    }
    return units * fontSize;
  }

  function strToUint8(str) {
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
    return arr;
  }

  function concatUint8(chunks) {
    let total = 0;
    for (let i = 0; i < chunks.length; i++) total += chunks[i].length;
    const out = new Uint8Array(total);
    let off = 0;
    for (let i = 0; i < chunks.length; i++) {
      out.set(chunks[i], off);
      off += chunks[i].length;
    }
    return out;
  }

  function decodeBase64ToUint8(b64) {
    if (!b64) return null;
    try {
      const clean = String(b64).replace(/^data:image\/jpeg;base64,/i, "").trim();
      if (typeof atob === "function") {
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
        return bytes;
      }
      if (typeof Buffer !== "undefined") {
        return new Uint8Array(Buffer.from(clean, "base64"));
      }
    } catch (_) {}
    return null;
  }

  function parseJpegInfo(bytes) {
    if (!bytes || bytes.length < 16 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) { i++; continue; }
      const marker = bytes[i + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const segLen = (bytes[i + 2] << 8) | bytes[i + 3];
      if (segLen < 2) break;
      if (marker === 0xc0 || marker === 0xc2) {
        const height = (bytes[i + 5] << 8) | bytes[i + 6];
        const width = (bytes[i + 7] << 8) | bytes[i + 8];
        const components = bytes[i + 9];
        if (width > 0 && height > 0) return { width: width, height: height, components: components };
      }
      i += 2 + segLen;
    }
    return null;
  }

  function formatTermsLabel(terms) {
    const map = {
      due_receipt: "Due on Receipt",
      net7: "Net 7 Days",
      net15: "Net 15 Days",
      net30: "Net 30 Days",
      net45: "Net 45 Days",
      custom: "Custom Schedule",
    };
    return map[terms] || "Net 15 Days";
  }

  // Pure Native Binary-Exact PDF 1.4 Vector Invoice/Estimate/Receipt Emitter
  function buildInvoicePdf14(docInput) {
    const calc = calculateJobLedger(docInput);
    const doc = calc.doc;
    const isA4 = String(doc.paper_size || "LETTER").toUpperCase() === "A4";
    const pageW = isA4 ? 595 : 612;
    const pageH = isA4 ? 842 : 792;
    const mL = 40;
    const mR = pageW - 40;
    const contentW = mR - mL;
    const [br, bg, bb] = hexToPdfRgb(doc.brand_color || "#b84414");
    const docType = normalizeDocType(doc.doc_type);
    const docTitle = docType === "RECEIPT" ? "PAYMENT RECEIPT" : docType === "ESTIMATE" ? "ESTIMATE" : "INVOICE";
    const isPaid = docType === "RECEIPT" || (calc.ledger_cents.grand_total > 0 && calc.ledger_cents.balance_due <= 0);

    // Optional embedded JPEG logo
    let logoBytes = null;
    let logoInfo = null;
    if (doc.logo_jpeg_data_url) {
      const candidate = decodeBase64ToUint8(doc.logo_jpeg_data_url);
      const info = parseJpegInfo(candidate);
      if (candidate && info && (info.components === 3 || info.components === 1)) {
        logoBytes = candidate;
        logoInfo = info;
      }
    }

    const cmds = [];
    const textAt = function (font, size, x, y, txt) {
      const safe = pdfSafeAscii(txt);
      if (!safe) return;
      cmds.push("BT /" + font + " " + size + " Tf " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + safe + ") Tj ET");
    };
    const textRight = function (font, size, rightX, y, txt) {
      const safe = pdfSafeAscii(txt);
      if (!safe) return;
      const w = estHelveticaWidth(safe, size);
      const x = Math.max(mL, rightX - w);
      cmds.push("BT /" + font + " " + size + " Tf " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + safe + ") Tj ET");
    };

    // 1. Top accent bar & warm paper header wash
    cmds.push(br + " " + bg + " " + bb + " rg 0 " + (pageH - 10) + " " + pageW + " 10 re f");
    cmds.push("0.985 0.976 0.955 rg 0 " + (pageH - 122) + " " + pageW + " 112 re f");
    cmds.push("0.88 0.85 0.80 RG 0.8 w " + mL + " " + (pageH - 122) + " m " + mR + " " + (pageH - 122) + " l S");

    // 2. Left Header: Optional Logo + Contractor Identity
    let titleStartX = mL;
    if (logoBytes && logoInfo) {
      const maxLogoW = 54;
      const maxLogoH = 54;
      const scale = Math.min(maxLogoW / logoInfo.width, maxLogoH / logoInfo.height);
      const drawW = logoInfo.width * scale;
      const drawH = logoInfo.height * scale;
      const lx = mL;
      const ly = pageH - 32 - drawH;
      cmds.push("q " + drawW.toFixed(2) + " 0 0 " + drawH.toFixed(2) + " " + lx.toFixed(2) + " " + ly.toFixed(2) + " cm /Im1 Do Q");
      titleStartX = mL + drawW + 14;
    } else {
      // Crisp geometric craftsman monogram mark
      cmds.push(br + " " + bg + " " + bb + " rg " + mL + " " + (pageH - 64) + " 8 34 re f");
      titleStartX = mL + 16;
    }

    cmds.push("0.11 0.10 0.09 rg");
    textAt("F2", 14.5, titleStartX, pageH - 44, doc.contractor || "Independent Contractor");
    cmds.push("0.34 0.32 0.29 rg");
    if (doc.contractor_address) textAt("F1", 8.5, titleStartX, pageH - 59, doc.contractor_address);
    const contactBits = [doc.contractor_phone, doc.contractor_email].filter(Boolean).join("  |  ");
    if (contactBits) textAt("F1", 8.5, titleStartX, pageH - 72, contactBits);
    if (doc.contractor_license) textAt("F1", 8, titleStartX, pageH - 85, doc.contractor_license);

    // 3. Right Header: Document Title, Number & Status Stamp
    cmds.push(br + " " + bg + " " + bb + " rg");
    textRight("F2", 21, mR, pageH - 48, docTitle);
    cmds.push("0.16 0.15 0.13 rg");
    textRight("F2", 10.5, mR, pageH - 66, "#" + String(doc.doc_number || "INV-001"));
    cmds.push("0.38 0.35 0.32 rg");
    textRight("F1", 8.5, mR, pageH - 80, "Terms: " + formatTermsLabel(doc.payment_terms) + "  |  Currency: " + getCurrencyMeta(doc.currency).code);

    if (isPaid) {
      cmds.push("0.08 0.39 0.24 RG 1.4 w " + (mR - 108) + " " + (pageH - 110) + " 108 20 re S");
      cmds.push("0.91 0.97 0.93 rg " + (mR - 107) + " " + (pageH - 109) + " 106 18 re f");
      cmds.push("0.08 0.39 0.24 rg");
      textRight("F2", 9.5, mR - 12, pageH - 103, "PAID IN FULL");
    } else if (docType === "ESTIMATE") {
      cmds.push("0.60 0.32 0.04 RG 1 w " + (mR - 118) + " " + (pageH - 110) + " 118 20 re S");
      cmds.push("0.99 0.95 0.87 rg " + (mR - 117) + " " + (pageH - 109) + " 116 18 re f");
      cmds.push("0.60 0.32 0.04 rg");
      textRight("F2", 9, mR - 12, pageH - 103, "ESTIMATE / QUOTE");
    }

    // 4. Client & Dates Metadata Row
    const metaTop = pageH - 144;
    cmds.push("0.45 0.42 0.38 rg");
    textAt("F2", 8.5, mL, metaTop, "BILL TO");
    cmds.push("0.11 0.10 0.09 rg");
    textAt("F2", 11.5, mL, metaTop - 15, doc.client || "Client Name");
    cmds.push("0.28 0.26 0.24 rg");
    if (doc.job_site) textAt("F1", 9, mL, metaTop - 29, doc.job_site);
    const clientContact = [doc.client_email, doc.client_phone].filter(Boolean).join("  |  ");
    if (clientContact) textAt("F1", 8.5, mL, metaTop - 42, clientContact);

    // Date & Balance Box on Right
    const boxW = 202;
    const boxX = mR - boxW;
    cmds.push("0.97 0.96 0.93 rg " + boxX + " " + (metaTop - 46) + " " + boxW + " 56 re f");
    cmds.push("0.84 0.81 0.75 RG 0.7 w " + boxX + " " + (metaTop - 46) + " " + boxW + " 56 re S");
    cmds.push("0.35 0.33 0.30 rg");
    textAt("F1", 8.5, boxX + 10, metaTop - 6, "Issue Date:");
    textAt("F1", 8.5, boxX + 10, metaTop - 21, docType === "ESTIMATE" ? "Valid Until:" : "Due Date:");
    textAt("F2", 9, boxX + 10, metaTop - 37, isPaid ? "Amount Paid:" : "Balance Due:");
    cmds.push("0.11 0.10 0.09 rg");
    textRight("F2", 8.5, mR - 10, metaTop - 6, doc.issue_date || "");
    textRight("F2", 8.5, mR - 10, metaTop - 21, doc.due_date || "");
    cmds.push(br + " " + bg + " " + bb + " rg");
    textRight("F2", 10.5, mR - 10, metaTop - 37, isPaid ? calc.pdf_formatted.deposit_paid : calc.pdf_formatted.balance_due);

    // 5. Line Items Table Header
    let y = metaTop - 72;
    const colNumX = mL + 6;
    const colDescX = mL + 26;
    const colQtyR = mR - 156;
    const colRateR = mR - 80;
    const colAmtR = mR - 8;

    cmds.push("0.14 0.13 0.12 rg " + mL + " " + (y - 6) + " " + contentW + " 22 re f");
    cmds.push("1 1 1 rg");
    textAt("F2", 8.5, colNumX, y + 2, "#");
    textAt("F2", 8.5, colDescX, y + 2, "ITEM & DESCRIPTION");
    textRight("F2", 8.5, colQtyR, y + 2, "QTY");
    textRight("F2", 8.5, colRateR, y + 2, "RATE");
    textRight("F2", 8.5, colAmtR, y + 2, "AMOUNT");

    y -= 24;
    const minTableBottom = 215;
    let renderedCount = 0;

    for (let i = 0; i < calc.lines.length; i++) {
      const ln = calc.lines[i];
      const titleLines = wrapAsciiLines(ln.desc, 48, 2);
      const detailLines = ln.details ? wrapAsciiLines(ln.details, 54, 1) : [];
      const rowH = 14 + (titleLines.length - 1) * 11 + (detailLines.length ? 11 : 0) + 7;
      if (y - rowH < minTableBottom && renderedCount > 0) {
        const remaining = calc.lines.length - i;
        cmds.push("0.45 0.42 0.38 rg");
        textAt("F1", 8.5, colDescX, y - 2, "+ " + remaining + " additional line item(s) included in totals below.");
        y -= 16;
        break;
      }
      if (i % 2 === 1) {
        cmds.push("0.985 0.980 0.968 rg " + mL + " " + (y - rowH + 11) + " " + contentW + " " + rowH + " re f");
      }
      cmds.push("0.42 0.40 0.37 rg");
      textAt("F1", 8.5, colNumX, y, String(ln.index));
      cmds.push("0.11 0.10 0.09 rg");
      for (let t = 0; t < titleLines.length; t++) {
        textAt("F2", 9, colDescX, y - t * 11, titleLines[t]);
      }
      if (detailLines.length) {
        cmds.push("0.44 0.41 0.38 rg");
        textAt("F1", 8, colDescX, y - titleLines.length * 11, detailLines[0]);
      }
      cmds.push("0.22 0.21 0.19 rg");
      textRight("F1", 8.8, colQtyR, y, ln.qty + " " + ln.unit);
      textRight("F1", 8.8, colRateR, y, ln.unit_price_pdf);
      cmds.push("0.11 0.10 0.09 rg");
      textRight("F2", 9, colAmtR, y, ln.line_total_pdf);

      const lineBottom = y - rowH + 11;
      cmds.push("0.88 0.86 0.82 RG 0.5 w " + mL + " " + lineBottom.toFixed(2) + " m " + mR + " " + lineBottom.toFixed(2) + " l S");
      y -= rowH;
      renderedCount++;
    }

    // 6. Totals Summary Card (Right) + Payment Details Card (Left)
    const lowerTop = Math.min(y - 10, 290);
    const leftBoxW = 266;
    const rightBoxW = 236;
    const rightBoxX = mR - rightBoxW;

    // Right Totals Summary
    const totalsBoxH = 114;
    const totalsBottom = Math.max(108, lowerTop - totalsBoxH);
    const ty = totalsBottom + totalsBoxH - 16;

    cmds.push("0.98 0.97 0.95 rg " + rightBoxX + " " + totalsBottom + " " + rightBoxW + " " + totalsBoxH + " re f");
    cmds.push(br + " " + bg + " " + bb + " RG 0.9 w " + rightBoxX + " " + totalsBottom + " " + rightBoxW + " " + totalsBoxH + " re S");

    const discountLabel = calc.ledger_cents.discount_mode === "fixed"
      ? "Discount (Fixed):"
      : "Discount (" + Number(doc.discount_pct || 0) + "%):";
    const taxLabel = (doc.tax_label || "Tax") + " (" + Number(doc.tax_rate_pct || 0) + "%):";

    cmds.push("0.28 0.26 0.24 rg");
    textAt("F1", 9, rightBoxX + 12, ty, "Subtotal:");
    textRight("F1", 9, mR - 12, ty, calc.pdf_formatted.subtotal);

    textAt("F1", 9, rightBoxX + 12, ty - 16, discountLabel);
    textRight("F1", 9, mR - 12, ty - 16, calc.ledger_cents.discount > 0 ? "-" + calc.pdf_formatted.discount : calc.pdf_formatted.discount);

    textAt("F1", 9, rightBoxX + 12, ty - 32, taxLabel);
    textRight("F1", 9, mR - 12, ty - 32, calc.pdf_formatted.tax);

    cmds.push("0.84 0.81 0.76 RG 0.6 w " + (rightBoxX + 10) + " " + (ty - 41) + " m " + (mR - 10) + " " + (ty - 41) + " l S");
    cmds.push("0.11 0.10 0.09 rg");
    textAt("F2", 10, rightBoxX + 12, ty - 55, "Total:");
    textRight("F2", 10, mR - 12, ty - 55, calc.pdf_formatted.grand_total);

    cmds.push("0.32 0.30 0.27 rg");
    textAt("F1", 9, rightBoxX + 12, ty - 71, "Deposit / Paid:");
    textRight("F1", 9, mR - 12, ty - 71, "-" + calc.pdf_formatted.deposit_paid);

    // Highlighted Balance Due bar
    cmds.push(br + " " + bg + " " + bb + " rg " + rightBoxX + " " + totalsBottom + " " + rightBoxW + " 24 re f");
    cmds.push("1 1 1 rg");
    textAt("F2", 10.5, rightBoxX + 12, totalsBottom + 8, isPaid ? "BALANCE DUE (PAID):" : "BALANCE DUE:");
    textRight("F2", 11, mR - 12, totalsBottom + 8, calc.pdf_formatted.balance_due);

    // Left Payment Instructions & Notes
    cmds.push("0.42 0.40 0.36 rg");
    textAt("F2", 8.5, mL, ty + 2, "PAYMENT INSTRUCTIONS");
    cmds.push("0.14 0.13 0.12 rg");
    textAt("F2", 9, mL, ty - 13, "Method: " + (doc.payment_method || "Bank Transfer / Card"));
    if (doc.payment_link) {
      const linkLines = wrapAsciiLines(doc.payment_link, 44, 2);
      cmds.push("0.28 0.26 0.24 rg");
      for (let k = 0; k < linkLines.length; k++) {
        textAt("F1", 8.5, mL, ty - 26 - k * 11, linkLines[k]);
      }
    }
    if (doc.notes) {
      cmds.push("0.42 0.40 0.36 rg");
      textAt("F2", 8.2, mL, ty - 54, "NOTES & TERMS");
      cmds.push("0.30 0.28 0.25 rg");
      const noteLines = wrapAsciiLines(doc.notes, 48, 3);
      for (let n = 0; n < noteLines.length; n++) {
        textAt("F1", 8, mL, ty - 66 - n * 10.5, noteLines[n]);
      }
    }

    // 7. Signature Block (with real vector strokes from HTML5 Canvas signaturePad)
    const sigBaseY = 48;
    const sigX = mR - 236;
    const sigW = 236;
    const sigH = 44;

    cmds.push("0.78 0.75 0.70 RG 0.7 w " + sigX + " " + sigBaseY + " m " + (sigX + sigW) + " " + sigBaseY + " l S");
    cmds.push("0.44 0.41 0.38 rg");
    const sigCaption = doc.signer_name
      ? "Authorized Signature — " + doc.signer_name + " (" + (doc.issue_date || "") + ")"
      : "Client / Contractor Signature & Date";
    textAt("F1", 7.8, sigX, sigBaseY - 11, sigCaption);

    if (Array.isArray(doc.signature_strokes) && doc.signature_strokes.length > 0) {
      cmds.push("0.10 0.14 0.22 RG 1.35 w 1 J 1 j");
      for (let s = 0; s < doc.signature_strokes.length; s++) {
        const stroke = doc.signature_strokes[s];
        if (!Array.isArray(stroke) || stroke.length < 2) continue;
        const p0 = stroke[0];
        const x0 = sigX + 6 + Math.max(0, Math.min(1, Number(p0[0]) || 0)) * (sigW - 12);
        const y0 = sigBaseY + 4 + (1 - Math.max(0, Math.min(1, Number(p0[1]) || 0))) * (sigH - 6);
        let pathCmd = x0.toFixed(2) + " " + y0.toFixed(2) + " m";
        for (let p = 1; p < stroke.length; p++) {
          const pt = stroke[p];
          const px = sigX + 6 + Math.max(0, Math.min(1, Number(pt[0]) || 0)) * (sigW - 12);
          const py = sigBaseY + 4 + (1 - Math.max(0, Math.min(1, Number(pt[1]) || 0))) * (sigH - 6);
          pathCmd += " " + px.toFixed(2) + " " + py.toFixed(2) + " l";
        }
        cmds.push(pathCmd + " S");
      }
    }

    // Subtle bottom paper footer
    cmds.push("0.50 0.48 0.44 rg");
    textAt("F1", 7.5, mL, 24, "Issued with Kova Bill · " + (doc.doc_number || "") + " · Generated locally on device");

    const streamStr = cmds.join("\n") + "\n";
    const streamBytes = strToUint8(streamStr);

    // Assemble PDF objects using exact byte arrays so optional JPEG XObject has zero offset drift
    const headerBytes = new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
      0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a,
    ]);

    const xObjectRef = logoBytes ? " /XObject << /Im1 7 0 R >>" : "";
    const objChunks = [
      strToUint8("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"),
      strToUint8("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"),
      strToUint8(
        "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageW + " " + pageH + "] /Resources << /Font << /F1 4 0 R /F2 5 0 R >>" + xObjectRef + " >> /Contents 6 0 R >>\nendobj\n"
      ),
      strToUint8("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"),
      strToUint8("5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"),
      concatUint8([
        strToUint8("6 0 obj\n<< /Length " + streamBytes.length + " >>\nstream\n"),
        streamBytes,
        strToUint8("endstream\nendobj\n"),
      ]),
    ];

    if (logoBytes && logoInfo) {
      const colorSpace = logoInfo.components === 1 ? "/DeviceGray" : "/DeviceRGB";
      objChunks.push(
        concatUint8([
          strToUint8(
            "7 0 obj\n<< /Type /XObject /Subtype /Image /Width " +
              logoInfo.width +
              " /Height " +
              logoInfo.height +
              " /ColorSpace " +
              colorSpace +
              " /BitsPerComponent 8 /Filter /DCTDecode /Length " +
              logoBytes.length +
              " >>\nstream\n"
          ),
          logoBytes,
          strToUint8("\nendstream\nendobj\n"),
        ])
      );
    }

    const parts = [headerBytes];
    const offsets = [0];
    let cursor = headerBytes.length;
    for (let i = 0; i < objChunks.length; i++) {
      offsets.push(cursor);
      parts.push(objChunks[i]);
      cursor += objChunks[i].length;
    }

    const xrefOffset = cursor;
    let xrefStr = "xref\n0 " + (objChunks.length + 1) + "\n";
    xrefStr += "0000000000 65535 f \n";
    for (let i = 1; i <= objChunks.length; i++) {
      xrefStr += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    xrefStr += "trailer\n<< /Size " + (objChunks.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n";
    parts.push(strToUint8(xrefStr));

    const bytes = concatUint8(parts);
    const filename = String(doc.doc_number || "kova_bill").replace(/[^a-zA-Z0-9._-]/g, "_") + ".pdf";

    return {
      bytes: bytes,
      byteLength: bytes.length,
      pdfHeader: "%PDF-1.4",
      xrefOffset: xrefOffset,
      hasXref: true,
      hasEof: true,
      startxrefMatchesActual: bytes[xrefOffset] === 0x78 && bytes[xrefOffset + 1] === 0x72 && bytes[xrefOffset + 2] === 0x65 && bytes[xrefOffset + 3] === 0x66,
      filename: filename,
      ledger: calc,
    };
  }

  function csvCell(v) {
    const s = String(v ?? "");
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildInvoiceCsv(docInput) {
    const calc = calculateJobLedger(docInput);
    const doc = calc.doc;
    const rows = [
      ["Document Type", "Document Number", "Issue Date", "Due Date", "Currency", "Contractor", "Client", "Line #", "Item", "Details", "Category", "Qty", "Unit", "Unit Price", "Line Total"],
    ];
    for (let i = 0; i < calc.lines.length; i++) {
      const ln = calc.lines[i];
      rows.push([
        normalizeDocType(doc.doc_type),
        doc.doc_number || "",
        doc.issue_date || "",
        doc.due_date || "",
        getCurrencyMeta(doc.currency).code,
        doc.contractor || "",
        doc.client || "",
        ln.index,
        ln.desc,
        ln.details || "",
        ln.kind,
        ln.qty,
        ln.unit,
        (ln.unit_price_cents / 100).toFixed(2),
        (ln.line_total_cents / 100).toFixed(2),
      ]);
    }
    rows.push([]);
    rows.push(["Summary", "Subtotal", "", "", "", "", "", "", "", "", "", "", "", "", (calc.ledger_cents.subtotal / 100).toFixed(2)]);
    rows.push(["Summary", "Discount", "", "", "", "", "", "", "", "", "", "", "", "", (-calc.ledger_cents.discount / 100).toFixed(2)]);
    rows.push(["Summary", (doc.tax_label || "Tax") + " (" + Number(doc.tax_rate_pct || 0) + "%)", "", "", "", "", "", "", "", "", "", "", "", "", (calc.ledger_cents.tax / 100).toFixed(2)]);
    rows.push(["Summary", "Grand Total", "", "", "", "", "", "", "", "", "", "", "", "", (calc.ledger_cents.grand_total / 100).toFixed(2)]);
    rows.push(["Summary", "Deposit Paid", "", "", "", "", "", "", "", "", "", "", "", "", (-calc.ledger_cents.deposit_paid / 100).toFixed(2)]);
    rows.push(["Summary", "Balance Due", "", "", "", "", "", "", "", "", "", "", "", "", (calc.ledger_cents.balance_due / 100).toFixed(2)]);

    const text = rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n";
    const filename = String(doc.doc_number || "kova_bill").replace(/[^a-zA-Z0-9._-]/g, "_") + ".csv";
    return { text: text, filename: filename, rowCount: calc.lines.length };
  }

  function serializeDocumentBundle(docInput) {
    const calc = calculateJobLedger(docInput);
    const payload = {
      schema: "KOVA_BILL_DOCUMENT_V3",
      exported_at: new Date().toISOString(),
      document: calc.doc,
      totals_cents: calc.ledger_cents,
    };
    const filename = String(calc.doc.doc_number || "kova_bill").replace(/[^a-zA-Z0-9._-]/g, "_") + ".json";
    return { text: JSON.stringify(payload, null, 2) + "\n", filename: filename };
  }

  function parseDocumentBundle(rawText) {
    const parsed = JSON.parse(String(rawText || ""));
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid backup file");
    const doc = parsed.document && typeof parsed.document === "object" ? parsed.document : parsed;
    if (!Array.isArray(doc.items)) throw new Error("Backup file is missing line items");
    const merged = Object.assign({}, TRADE_PRESETS.electrician, doc);
    merged.logo_data_url = isSafeRasterDataUrl(merged.logo_data_url) ? merged.logo_data_url : "";
    merged.logo_jpeg_data_url = isSafeRasterDataUrl(merged.logo_jpeg_data_url) ? merged.logo_jpeg_data_url : "";
    merged.signature_data_url = isSafeRasterDataUrl(merged.signature_data_url) ? merged.signature_data_url : "";
    return merged;
  }

  function parseJsonInput(payloadText, fallback) {
    if (payloadText && typeof payloadText === "object") return payloadText;
    try {
      return JSON.parse(String(payloadText || ""));
    } catch (_) {
      return fallback;
    }
  }

  function runInstantInvoice(payloadText) {
    const doc = parseJsonInput(payloadText, TRADE_PRESETS.electrician);
    doc.doc_type = doc.doc_type || "INVOICE";
    const pdf = buildInvoicePdf14(doc);
    return {
      engine: "KovaBillEngine.runInstantInvoice",
      version: ENGINE_VERSION,
      doc_number: doc.doc_number,
      trade: doc.trade || "general",
      ledger_cents: pdf.ledger.ledger_cents,
      formatted: pdf.ledger.formatted,
      pdf_1_4: {
        filename: pdf.filename,
        bytes: pdf.byteLength,
        header: pdf.pdfHeader,
        xref_offset: pdf.xrefOffset,
        has_xref: pdf.hasXref,
        has_eof: pdf.hasEof,
        startxref_verified: pdf.startxrefMatchesActual,
      },
    };
  }

  function runJobQuoteBuilder(payloadText) {
    const doc = parseJsonInput(payloadText, TRADE_PRESETS.carpenter);
    doc.doc_type = "ESTIMATE";
    const pdf = buildInvoicePdf14(doc);
    return {
      engine: "KovaBillEngine.runJobQuoteBuilder",
      version: ENGINE_VERSION,
      doc_number: doc.doc_number,
      trade: doc.trade || "carpenter",
      line_count: pdf.ledger.lines.length,
      ledger_cents: pdf.ledger.ledger_cents,
      formatted: pdf.ledger.formatted,
      pdf_1_4_bytes: pdf.byteLength,
      startxref_verified: pdf.startxrefMatchesActual,
    };
  }

  function runTaxMarginCalc(payloadText) {
    const inp = parseJsonInput(payloadText, {
      material_cost_usd: 820,
      labor_hours: 9,
      burdened_labor_cost_hr: 58,
      overhead_trip_usd: 95,
      target_gross_margin_pct: 38,
      tax_rate_pct: 8.25,
      currency: "USD",
    });
    const cur = inp.currency || "USD";
    const matC = Math.max(0, toCents(clampSafeAmount(inp.material_cost_usd, MAX_SAFE_UNIT_AMOUNT)));
    const safeHours = clampSafeAmount(inp.labor_hours, 100000);
    const labRateC = Math.max(0, toCents(clampSafeAmount(inp.burdened_labor_cost_hr, MAX_SAFE_UNIT_AMOUNT)));
    const labC = Math.min(90000000000000, Math.round(safeHours * labRateC));
    const ovhC = Math.max(0, toCents(clampSafeAmount(inp.overhead_trip_usd, MAX_SAFE_UNIT_AMOUNT)));
    const totalCostC = Math.min(90000000000000, matC + labC + ovhC);
    const margin = Math.max(1, Math.min(85, Number(inp.target_gross_margin_pct) || 35)) / 100;
    const preTaxQuoteC = Math.round(totalCostC / (1 - margin));
    const profitC = preTaxQuoteC - totalCostC;
    const taxRateSafe = Math.max(0, Math.min(50, Number(inp.tax_rate_pct) || 0));
    const taxC = Math.round((preTaxQuoteC * taxRateSafe) / 100);
    const customerTotalC = preTaxQuoteC + taxC;
    const denom = Math.max(1, customerTotalC);
    return {
      engine: "KovaBillEngine.runTaxMarginCalc",
      version: ENGINE_VERSION,
      currency: cur,
      material_cost_cents: matC,
      labor_cost_cents: labC,
      overhead_cost_cents: ovhC,
      total_direct_cost_cents: totalCostC,
      pre_tax_quote_cents: preTaxQuoteC,
      gross_profit_cents: profitC,
      tax_cents: taxC,
      customer_total_cents: customerTotalC,
      realized_margin_pct: preTaxQuoteC > 0 ? Number(((profitC / preTaxQuoteC) * 100).toFixed(2)) : 0,
      markup_pct: totalCostC > 0 ? Number(((profitC / totalCostC) * 100).toFixed(2)) : 0,
      shares_pct: {
        material: Number(((matC / denom) * 100).toFixed(1)),
        labor: Number(((labC / denom) * 100).toFixed(1)),
        overhead: Number(((ovhC / denom) * 100).toFixed(1)),
        profit: Number(((profitC / denom) * 100).toFixed(1)),
        tax: Number(((taxC / denom) * 100).toFixed(1)),
      },
      formatted: {
        material_cost: fmtMoney(matC, cur, false),
        labor_cost: fmtMoney(labC, cur, false),
        overhead_cost: fmtMoney(ovhC, cur, false),
        direct_cost: fmtMoney(totalCostC, cur, false),
        pre_tax_quote: fmtMoney(preTaxQuoteC, cur, false),
        gross_profit: fmtMoney(profitC, cur, false),
        tax: fmtMoney(taxC, cur, false),
        customer_total: fmtMoney(customerTotalC, cur, false),
      },
    };
  }

  function runPaymentReceipt(payloadText) {
    const raw = parseJsonInput(payloadText, TRADE_PRESETS.plumber);
    const doc = convertToPaidReceipt(raw);
    const pdf = buildInvoicePdf14(doc);
    return {
      engine: "KovaBillEngine.runPaymentReceipt",
      version: ENGINE_VERSION,
      receipt_number: doc.doc_number,
      paid_in_full: pdf.ledger.ledger_cents.balance_due === 0,
      amount_paid: pdf.ledger.formatted.deposit_paid,
      balance_due: pdf.ledger.formatted.balance_due,
      pdf_1_4_bytes: pdf.byteLength,
      startxref_verified: pdf.startxrefMatchesActual,
    };
  }

  // Expose both buildInvoicePdf14 and buildPdf14 alias + renderInvoice summary
  function renderInvoice(docInput) {
    return calculateJobLedger(docInput);
  }

  root.KovaBillEngine = {
    version: ENGINE_VERSION,
    CURRENCIES: CURRENCIES,
    BRAND_SWATCHES: BRAND_SWATCHES,
    DEFAULT_PRICEBOOK: DEFAULT_PRICEBOOK,
    TRADE_PRESETS: TRADE_PRESETS,
    toCents: toCents,
    fmtMoney: fmtMoney,
    getCurrencyMeta: getCurrencyMeta,
    normalizeDocType: normalizeDocType,
    incrementDocNumber: incrementDocNumber,
    computeDueDateFromTerms: computeDueDateFromTerms,
    convertEstimateToInvoice: convertEstimateToInvoice,
    convertToPaidReceipt: convertToPaidReceipt,
    calculateJobLedger: calculateJobLedger,
    renderInvoice: renderInvoice,
    buildInvoicePdf14: buildInvoicePdf14,
    buildPdf14: buildInvoicePdf14,
    buildInvoiceCsv: buildInvoiceCsv,
    serializeDocumentBundle: serializeDocumentBundle,
    parseDocumentBundle: parseDocumentBundle,
    runInstantInvoice: runInstantInvoice,
    runJobQuoteBuilder: runJobQuoteBuilder,
    runTaxMarginCalc: runTaxMarginCalc,
    runPaymentReceipt: runPaymentReceipt,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
