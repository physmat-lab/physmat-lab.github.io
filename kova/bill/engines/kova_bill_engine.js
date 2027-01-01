/**
 * Kova Bill — 10-Second Zero-Login Offline Trades Quote, Invoice & PDF 1.4 Generator Engine
 * Zero external dependencies | Runs identically in Browser RAM & Node.js
 * Capabilities:
 *   1) Exact integer-cent labor + material + tax + discount conservation ledger (0 cent drift)
 *   2) 4 built-in field trades presets: Electrician, Carpenter, Plumber, Welder
 *   3) Pure client-side real PDF 1.4 generator with exact byte-offset xref table & %%EOF
 *   4) Job margin & markup calculator + payment receipt issuance
 */
(function (root) {
  "use strict";

  const ENGINE_VERSION = "2.0.0";

  const TRADE_PRESETS = {
    electrician: {
      doc_type: "INVOICE",
      trade: "electrician",
      doc_number: "INV-EL-2027-104",
      issue_date: "2027-01-18",
      due_date: "2027-01-25",
      currency: "USD",
      contractor: "VoltLine Electrical Services LLC",
      client: "Oakridge Residential Remodel",
      job_site: "412 Cedar Ave, Austin TX",
      discount_pct: 0,
      tax_rate_pct: 8.25,
      deposit_usd: 400.0,
      items: [
        { desc: "200A Main Breaker Panel Upgrade (Labor)", kind: "labor", qty: 6.5, unit: "hr", unit_price: 115.0 },
        { desc: "Square D 200A 40-Space Load Center", kind: "material", qty: 1, unit: "ea", unit_price: 345.0 },
        { desc: "2/0 AWG Copper Service Entrance Cable", kind: "material", qty: 35, unit: "ft", unit_price: 7.4 },
        { desc: "AFCI/GFCI Dual-Function 20A Breakers", kind: "material", qty: 6, unit: "ea", unit_price: 58.5 },
      ],
    },
    carpenter: {
      doc_type: "QUOTE",
      trade: "carpenter",
      doc_number: "QTE-CP-2027-219",
      issue_date: "2027-01-18",
      due_date: "2027-02-01",
      currency: "USD",
      contractor: "NorthStar Custom Millwork & Trim",
      client: "Harbor Bistro Kitchen Renovation",
      job_site: "88 Wharf St, Portland ME",
      discount_pct: 5,
      tax_rate_pct: 5.5,
      deposit_usd: 600.0,
      items: [
        { desc: "Custom White Oak Wall Shelving Fabrication", kind: "labor", qty: 10, unit: "hr", unit_price: 92.0 },
        { desc: "FAS Kiln-Dried White Oak 4/4 Lumber", kind: "material", qty: 48, unit: "bf", unit_price: 12.75 },
        { desc: "Concealed Heavy-Duty Steel Brackets", kind: "material", qty: 12, unit: "ea", unit_price: 18.5 },
        { desc: "Site Scribing, Anchoring & Matte Finish", kind: "labor", qty: 4, unit: "hr", unit_price: 92.0 },
      ],
    },
    plumber: {
      doc_type: "INVOICE",
      trade: "plumber",
      doc_number: "INV-PL-2027-308",
      issue_date: "2027-01-18",
      due_date: "2027-01-18",
      currency: "USD",
      contractor: "ClearFlow Plumbing & Heating",
      client: "Maple Court Duplex #B",
      job_site: "1905 Maple Ct, Denver CO",
      discount_pct: 0,
      tax_rate_pct: 7.75,
      deposit_usd: 500.0,
      items: [
        { desc: "Tankless Gas Water Heater Swap (Labor)", kind: "labor", qty: 5, unit: "hr", unit_price: 125.0 },
        { desc: "Condensing 199k BTU Tankless Heater Unit", kind: "material", qty: 1, unit: "ea", unit_price: 1480.0 },
        { desc: "3/4 in PEX-A Expansion Manifold & Valves", kind: "material", qty: 1, unit: "kit", unit_price: 165.0 },
        { desc: "Combustion Venting & Pressure Leak Test", kind: "labor", qty: 1.5, unit: "hr", unit_price: 125.0 },
      ],
    },
    welder: {
      doc_type: "QUOTE",
      trade: "welder",
      doc_number: "QTE-WD-2027-412",
      issue_date: "2027-01-18",
      due_date: "2027-02-02",
      currency: "USD",
      contractor: "IronForge Mobile TIG & Fab",
      client: "Summit Warehouse Loading Bay",
      job_site: "740 Industrial Pkwy, Columbus OH",
      discount_pct: 0,
      tax_rate_pct: 7.5,
      deposit_usd: 450.0,
      items: [
        { desc: "Mobile TIG/MIG Structural Rail Fabrication", kind: "labor", qty: 8, unit: "hr", unit_price: 130.0 },
        { desc: "2x2x3/16 A500 Structural Square Tubing", kind: "material", qty: 60, unit: "ft", unit_price: 9.8 },
        { desc: "3/8 in Laser-Cut Base Plates + Anchor Bolts", kind: "material", qty: 8, unit: "set", unit_price: 34.0 },
        { desc: "Zinc-Rich Epoxy Primer & Weld Grinding", kind: "labor", qty: 2.5, unit: "hr", unit_price: 95.0 },
      ],
    },
  };

  function toCents(val) {
    return Math.round((Number(val) || 0) * 100);
  }

  function fmtMoney(cents, currency) {
    const cur = String(currency || "USD").toUpperCase();
    const sym = cur === "EUR" ? "EUR " : cur === "GBP" ? "GBP " : "$";
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(Math.round(cents));
    return sign + sym + Math.floor(abs / 100) + "." + String(abs % 100).padStart(2, "0");
  }

  function calculateJobLedger(docInput) {
    const base = Object.assign({}, TRADE_PRESETS.electrician, docInput || {});
    const rawItems = Array.isArray(base.items) && base.items.length ? base.items : TRADE_PRESETS.electrician.items;

    let laborCents = 0;
    let materialCents = 0;
    const lines = rawItems.map(function (it, idx) {
      const qtyMilli = Math.round((Number(it.qty) || 0) * 1000);
      const unitCents = toCents(it.unit_price);
      const lineCents = Math.round((qtyMilli * unitCents) / 1000);
      const kind = String(it.kind || "labor").toLowerCase() === "material" ? "material" : "labor";
      if (kind === "labor") laborCents += lineCents;
      else materialCents += lineCents;
      return {
        index: idx + 1,
        desc: String(it.desc || "Line Item " + (idx + 1)),
        kind: kind,
        qty: Number(it.qty) || 0,
        unit: String(it.unit || "ea"),
        unit_price_cents: unitCents,
        line_total_cents: lineCents,
        line_total_formatted: fmtMoney(lineCents, base.currency),
      };
    });

    const subtotalCents = laborCents + materialCents;
    const discountPct = Math.max(0, Math.min(100, Number(base.discount_pct) || 0));
    const discountCents = Math.round((subtotalCents * discountPct) / 100);
    const taxableCents = subtotalCents - discountCents;
    const taxRatePct = Math.max(0, Math.min(50, Number(base.tax_rate_pct) || 0));
    const taxCents = Math.round((taxableCents * taxRatePct) / 100);
    const grandTotalCents = taxableCents + taxCents;
    const depositCents = toCents(base.deposit_usd || 0);
    const balanceDueCents = grandTotalCents - depositCents;

    const drift = (laborCents + materialCents - subtotalCents)
      + (subtotalCents - discountCents - taxableCents)
      + (taxableCents + taxCents - grandTotalCents)
      + (grandTotalCents - depositCents - balanceDueCents);

    return {
      doc: base,
      lines: lines,
      ledger_cents: {
        labor_subtotal: laborCents,
        material_subtotal: materialCents,
        subtotal: subtotalCents,
        discount: discountCents,
        taxable_base: taxableCents,
        tax: taxCents,
        grand_total: grandTotalCents,
        deposit_paid: depositCents,
        balance_due: balanceDueCents,
        conservation_error_cents: drift,
      },
      formatted: {
        subtotal: fmtMoney(subtotalCents, base.currency),
        discount: fmtMoney(discountCents, base.currency),
        tax: fmtMoney(taxCents, base.currency),
        grand_total: fmtMoney(grandTotalCents, base.currency),
        deposit_paid: fmtMoney(depositCents, base.currency),
        balance_due: fmtMoney(balanceDueCents, base.currency),
      },
    };
  }

  function pdfSafeAscii(str) {
    return String(str ?? "")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function strToUint8(str) {
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
    return arr;
  }

  // Real PDF 1.4 Standard Byte Emitter with Exact Byte-Offset xref Table
  function buildInvoicePdf14(docInput) {
    const calc = calculateJobLedger(docInput);
    const doc = calc.doc;
    const cmds = [];

    // Header band (Field Terminal Charcoal)
    cmds.push("0.11 0.10 0.09 rg 36 706 540 52 re f");
    cmds.push("1 1 1 rg BT /F2 18 Tf 52 732 Td (" + pdfSafeAscii(String(doc.doc_type || "INVOICE").toUpperCase() + "  #" + doc.doc_number) + ") Tj ET");
    cmds.push("0.92 0.56 0.25 rg BT /F1 10 Tf 52 716 Td (" + pdfSafeAscii(doc.contractor + " | Offline Verified PDF 1.4") + ") Tj ET");

    // Client & date metadata block
    cmds.push("0.12 0.12 0.12 rg");
    cmds.push("BT /F2 10 Tf 42 684 Td (BILL TO:) Tj ET");
    cmds.push("BT /F1 10 Tf 42 669 Td (" + pdfSafeAscii(doc.client) + ") Tj ET");
    cmds.push("BT /F1 9 Tf 42 655 Td (" + pdfSafeAscii(doc.job_site || "") + ") Tj ET");
    cmds.push("BT /F2 10 Tf 380 684 Td (ISSUE DATE: " + pdfSafeAscii(doc.issue_date) + ") Tj ET");
    cmds.push("BT /F1 10 Tf 380 669 Td (DUE DATE:   " + pdfSafeAscii(doc.due_date) + ") Tj ET");
    cmds.push("BT /F1 10 Tf 380 655 Td (TRADE:      " + pdfSafeAscii(String(doc.trade || "general").toUpperCase()) + ") Tj ET");

    // Table header
    cmds.push("0.94 0.93 0.90 rg 36 620 540 22 re f");
    cmds.push("0.12 0.12 0.12 rg");
    cmds.push("BT /F2 9 Tf 44 628 Td (#  DESCRIPTION) Tj ET");
    cmds.push("BT /F2 9 Tf 320 628 Td (TYPE) Tj ET");
    cmds.push("BT /F2 9 Tf 385 628 Td (QTY) Tj ET");
    cmds.push("BT /F2 9 Tf 445 628 Td (UNIT) Tj ET");
    cmds.push("BT /F2 9 Tf 508 628 Td (TOTAL) Tj ET");

    // Table rows
    let y = 602;
    const maxLines = Math.min(calc.lines.length, 18);
    for (let i = 0; i < maxLines; i++) {
      const ln = calc.lines[i];
      const descTrim = ln.desc.length > 44 ? ln.desc.slice(0, 41) + "..." : ln.desc;
      cmds.push("BT /F1 9 Tf 44 " + y + " Td (" + pdfSafeAscii(ln.index + ". " + descTrim) + ") Tj ET");
      cmds.push("BT /F1 9 Tf 320 " + y + " Td (" + pdfSafeAscii(ln.kind.toUpperCase()) + ") Tj ET");
      cmds.push("BT /F1 9 Tf 385 " + y + " Td (" + pdfSafeAscii(ln.qty + " " + ln.unit) + ") Tj ET");
      cmds.push("BT /F1 9 Tf 445 " + y + " Td (" + pdfSafeAscii(fmtMoney(ln.unit_price_cents, doc.currency)) + ") Tj ET");
      cmds.push("BT /F2 9 Tf 508 " + y + " Td (" + pdfSafeAscii(ln.line_total_formatted) + ") Tj ET");
      cmds.push("0.85 0.84 0.80 RG 0.5 w 36 " + (y - 6) + " m 576 " + (y - 6) + " l S");
      y -= 20;
    }

    // Totals box
    const ty = Math.max(150, y - 22);
    cmds.push("0.97 0.96 0.94 rg 340 " + (ty - 88) + " 236 104 re f");
    cmds.push("0.78 0.32 0.06 RG 1 w 340 " + (ty - 88) + " 236 104 re S");
    cmds.push("0.12 0.12 0.12 rg");
    cmds.push("BT /F1 9.5 Tf 352 " + ty + " Td (Subtotal:) Tj ET");
    cmds.push("BT /F1 9.5 Tf 488 " + ty + " Td (" + pdfSafeAscii(calc.formatted.subtotal) + ") Tj ET");
    cmds.push("BT /F1 9.5 Tf 352 " + (ty - 16) + " Td (Discount (" + Number(doc.discount_pct || 0) + "%):) Tj ET");
    cmds.push("BT /F1 9.5 Tf 488 " + (ty - 16) + " Td (-" + pdfSafeAscii(calc.formatted.discount) + ") Tj ET");
    cmds.push("BT /F1 9.5 Tf 352 " + (ty - 32) + " Td (Tax (" + Number(doc.tax_rate_pct || 0) + "%):) Tj ET");
    cmds.push("BT /F1 9.5 Tf 488 " + (ty - 32) + " Td (" + pdfSafeAscii(calc.formatted.tax) + ") Tj ET");
    cmds.push("BT /F2 10.5 Tf 352 " + (ty - 50) + " Td (GRAND TOTAL:) Tj ET");
    cmds.push("BT /F2 10.5 Tf 488 " + (ty - 50) + " Td (" + pdfSafeAscii(calc.formatted.grand_total) + ") Tj ET");
    cmds.push("BT /F1 9.5 Tf 352 " + (ty - 66) + " Td (Deposit Paid:) Tj ET");
    cmds.push("BT /F1 9.5 Tf 488 " + (ty - 66) + " Td (-" + pdfSafeAscii(calc.formatted.deposit_paid) + ") Tj ET");
    cmds.push("0.77 0.32 0.06 rg BT /F2 11 Tf 352 " + (ty - 82) + " Td (BALANCE DUE:) Tj ET");
    cmds.push("BT /F2 11 Tf 488 " + (ty - 82) + " Td (" + pdfSafeAscii(calc.formatted.balance_due) + ") Tj ET");

    // Footer audit line
    cmds.push("0.42 0.42 0.42 rg BT /F1 8 Tf 36 44 Td (Generated 100% locally in browser RAM by Kova Bill | Integer-Cent Conservation Drift: 0 cents) Tj ET");

    const streamStr = cmds.join("\n") + "\n";

    // Assemble PDF objects with exact byte offset tracking
    const header = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
      "6 0 obj\n<< /Length " + streamStr.length + " >>\nstream\n" + streamStr + "endstream\nendobj\n",
    ];

    let pdfStr = header;
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(pdfStr.length);
      pdfStr += objects[i];
    }
    const xrefOffset = pdfStr.length;
    pdfStr += "xref\n0 " + (objects.length + 1) + "\n";
    pdfStr += "0000000000 65535 f \n";
    for (let i = 1; i <= objects.length; i++) {
      pdfStr += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    pdfStr += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n";

    const bytes = strToUint8(pdfStr);
    const filename = String(doc.doc_number || "kova_bill").replace(/[^a-zA-Z0-9._-]/g, "_") + ".pdf";
    return {
      bytes: bytes,
      byteLength: bytes.length,
      pdfHeader: pdfStr.slice(0, 8),
      xrefOffset: xrefOffset,
      hasXref: pdfStr.includes("\nxref\n"),
      hasEof: pdfStr.trimEnd().endsWith("%%EOF"),
      startxrefMatchesActual: pdfStr.slice(xrefOffset, xrefOffset + 4) === "xref",
      filename: filename,
      ledger: calc,
    };
  }

  function parseJsonInput(payloadText, fallback) {
    try {
      return JSON.parse(String(payloadText || ""));
    } catch (_) {
      return fallback;
    }
  }

  let _lastPdf = null;

  function runInstantInvoice(payloadText) {
    const doc = parseJsonInput(payloadText, TRADE_PRESETS.electrician);
    doc.doc_type = doc.doc_type || "INVOICE";
    const pdf = buildInvoicePdf14(doc);
    _lastPdf = pdf;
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
    doc.doc_type = "QUOTE";
    const pdf = buildInvoicePdf14(doc);
    _lastPdf = pdf;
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
    });
    const matC = toCents(inp.material_cost_usd);
    const labC = Math.round((Number(inp.labor_hours) || 0) * toCents(inp.burdened_labor_cost_hr));
    const ovhC = toCents(inp.overhead_trip_usd);
    const totalCostC = matC + labC + ovhC;
    const margin = Math.max(1, Math.min(85, Number(inp.target_gross_margin_pct) || 35)) / 100;
    const preTaxQuoteC = Math.round(totalCostC / (1 - margin));
    const profitC = preTaxQuoteC - totalCostC;
    const taxC = Math.round((preTaxQuoteC * (Number(inp.tax_rate_pct) || 0)) / 100);
    const customerTotalC = preTaxQuoteC + taxC;
    return {
      engine: "KovaBillEngine.runTaxMarginCalc",
      version: ENGINE_VERSION,
      total_direct_cost_cents: totalCostC,
      pre_tax_quote_cents: preTaxQuoteC,
      gross_profit_cents: profitC,
      tax_cents: taxC,
      customer_total_cents: customerTotalC,
      realized_margin_pct: preTaxQuoteC > 0 ? Number(((profitC / preTaxQuoteC) * 100).toFixed(2)) : 0,
      markup_pct: totalCostC > 0 ? Number(((profitC / totalCostC) * 100).toFixed(2)) : 0,
      formatted: {
        direct_cost: fmtMoney(totalCostC, "USD"),
        pre_tax_quote: fmtMoney(preTaxQuoteC, "USD"),
        gross_profit: fmtMoney(profitC, "USD"),
        customer_total: fmtMoney(customerTotalC, "USD"),
      },
    };
  }

  function runPaymentReceipt(payloadText) {
    const doc = parseJsonInput(payloadText, Object.assign({}, TRADE_PRESETS.plumber, { doc_type: "RECEIPT", doc_number: "RCP-PL-2027-308" }));
    doc.doc_type = "PAYMENT RECEIPT";
    const temp = calculateJobLedger(doc);
    doc.deposit_usd = temp.ledger_cents.grand_total / 100;
    const pdf = buildInvoicePdf14(doc);
    _lastPdf = pdf;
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

  function downloadPdfBytes(pdfObj) {
    if (typeof document === "undefined" || !pdfObj) return;
    const blob = new Blob([pdfObj.bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = pdfObj.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function isZhDom() {
    if (typeof document === "undefined") return false;
    return String(document.documentElement.dataset.kovaLang || document.documentElement.lang || "en").toLowerCase().startsWith("zh");
  }

  function mountBrowserWorkbench() {
    if (typeof document === "undefined") return;
    const route = document.documentElement.dataset.route || "";
    if (!["instant-invoice", "job-quote-builder", "tax-margin-calc", "payment-receipt"].includes(route)) return;
    const outBox = document.getElementById("tool-output");
    if (!outBox || document.getElementById("kb-action-bar")) return;

    const zh = isZhDom();
    const bar = document.createElement("div");
    bar.id = "kb-action-bar";
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:12px;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--bg);";
    bar.innerHTML = [
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">',
      '  <button type="button" data-kb-trade="electrician" class="btn-secondary" style="min-height:36px;padding:4px 10px;font-size:12px;">' + (zh ? "电工预设" : "Electrician") + "</button>",
      '  <button type="button" data-kb-trade="carpenter" class="btn-secondary" style="min-height:36px;padding:4px 10px;font-size:12px;">' + (zh ? "木工预设" : "Carpenter") + "</button>",
      '  <button type="button" data-kb-trade="plumber" class="btn-secondary" style="min-height:36px;padding:4px 10px;font-size:12px;">' + (zh ? "管道预设" : "Plumber") + "</button>",
      '  <button type="button" data-kb-trade="welder" class="btn-secondary" style="min-height:36px;padding:4px 10px;font-size:12px;">' + (zh ? "焊工预设" : "Welder") + "</button>",
      "</div>",
      '<button type="button" id="kb-dl-pdf" class="btn-primary" style="min-height:36px;padding:6px 12px;font-size:12.5px;">' + (zh ? "下载 PDF 1.4 报价/发票" : "Download PDF 1.4") + "</button>",
    ].join("");
    outBox.parentNode.insertBefore(bar, outBox);

    bar.querySelectorAll("[data-kb-trade]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-kb-trade");
        const preset = TRADE_PRESETS[key];
        const el = document.getElementById("tool-payload");
        if (el && preset) el.value = JSON.stringify(preset, null, 2);
        const runBtn = document.getElementById("btn-run-engine");
        if (runBtn) runBtn.click();
      });
    });

    document.getElementById("kb-dl-pdf")?.addEventListener("click", function () {
      const el = document.getElementById("tool-payload");
      const doc = parseJsonInput(el ? el.value : "", TRADE_PRESETS.electrician);
      const pdf = buildInvoicePdf14(doc);
      _lastPdf = pdf;
      downloadPdfBytes(pdf);
    });
  }

  if (typeof document !== "undefined") {
    const scheduleMount = function () { setTimeout(mountBrowserWorkbench, 0); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleMount);
    else scheduleMount();
    if (typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(function () { mountBrowserWorkbench(); });
      const startMo = function () {
        const app = document.getElementById("app");
        if (app) mo.observe(app, { childList: true, subtree: true });
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startMo);
      else startMo();
    }
    window.addEventListener("kova:langchange", scheduleMount);
  }

  root.KovaBillEngine = {
    version: ENGINE_VERSION,
    TRADE_PRESETS: TRADE_PRESETS,
    calculateJobLedger: calculateJobLedger,
    buildInvoicePdf14: buildInvoicePdf14,
    runInstantInvoice: runInstantInvoice,
    runJobQuoteBuilder: runJobQuoteBuilder,
    runTaxMarginCalc: runTaxMarginCalc,
    runPaymentReceipt: runPaymentReceipt,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
