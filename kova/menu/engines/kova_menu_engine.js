/**
 * Kova Menu — Deterministic Zero-Commission WhatsApp Ordering, Integer-Cent Cart, Real ISO/IEC 18004 QR SVG & Offline Menu Exporter
 * Zero external dependencies · 0 outbound bytes · Browser + Node universal
 */
(function (root) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function safeJsonParse(raw) {
    if (raw && typeof raw === "object") return raw;
    const s = String(raw || "").trim();
    if (!s || (s[0] !== "{" && s[0] !== "[")) return null;
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCents(cents, currencySymbol) {
    const sym = currencySymbol || "$";
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(Math.round(Number(cents) || 0));
    const major = Math.floor(abs / 100);
    const minor = String(abs % 100).padStart(2, "0");
    return `${sign}${sym}${major}.${minor}`;
  }

  const DEFAULT_MENU_SPEC = {
    restaurant_name: "Harbor Street Noodle & Grill",
    whatsapp_phone: "+1 415 555 0198",
    currency_symbol: "$",
    tax_bps: 850,
    table_label: "Table 07",
    order_mode: "dine_in",
    items: [
      {
        id: "ramen_tonkotsu",
        category: "Mains",
        name: "Black Garlic Tonkotsu Ramen",
        price_cents: 1650,
        variant: "Large (+200c)",
        variant_delta_cents: 200,
        qty: 2,
      },
      {
        id: "gyoza_6pc",
        category: "Starters",
        name: "Pan-Seared Pork Gyoza (6pc)",
        price_cents: 890,
        variant: "Spicy Chili Oil (+100c)",
        variant_delta_cents: 100,
        qty: 1,
      },
      {
        id: "yuzu_soda",
        category: "Drinks",
        name: "Sparkling Yuzu Craft Soda",
        price_cents: 450,
        variant: "Less Ice",
        variant_delta_cents: 0,
        qty: 2,
      },
    ],
    note: "No scallions on 1 ramen bowl please",
    monthly_orders_estimate: 650,
  };

  function normalizeMenuSpec(payload) {
    const parsed = safeJsonParse(payload);
    const src = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : DEFAULT_MENU_SPEC;
    const rawItems = Array.isArray(src.items) && src.items.length > 0 ? src.items : DEFAULT_MENU_SPEC.items;
    const items = rawItems.map((it, idx) => {
      const priceCents = Number.isFinite(Number(it.price_cents))
        ? Math.max(0, Math.round(Number(it.price_cents)))
        : Math.max(0, Math.round((Number(it.price) || 0) * 100));
      const deltaCents = Number.isFinite(Number(it.variant_delta_cents))
        ? Math.round(Number(it.variant_delta_cents))
        : 0;
      const qty = clamp(Math.round(Number(it.qty ?? 1)), 0, 999);
      return {
        id: String(it.id || `item_${idx + 1}`),
        category: String(it.category || "Menu"),
        name: String(it.name || `Dish ${idx + 1}`),
        variant: String(it.variant || "Standard"),
        price_cents: priceCents,
        variant_delta_cents: deltaCents,
        unit_cents: Math.max(0, priceCents + deltaCents),
        qty,
      };
    });
    return {
      restaurant_name: String(src.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name),
      whatsapp_phone: String(src.whatsapp_phone || DEFAULT_MENU_SPEC.whatsapp_phone),
      currency_symbol: String(src.currency_symbol || "$"),
      tax_bps: clamp(Math.round(Number(src.tax_bps ?? 850)), 0, 3000),
      table_label: String(src.table_label || "Table 07"),
      order_mode: String(src.order_mode || "dine_in"),
      note: String(src.note || ""),
      monthly_orders_estimate: clamp(Math.round(Number(src.monthly_orders_estimate ?? 650)), 1, 100000),
      items,
    };
  }

  function buildMenuSummary(payload) {
    const spec = normalizeMenuSpec(payload);
    let subtotalCents = 0;
    let totalUnits = 0;
    const lines = [];

    for (const it of spec.items) {
      const lineCents = it.unit_cents * it.qty;
      subtotalCents += lineCents;
      totalUnits += it.qty;
      lines.push({
        id: it.id,
        category: it.category,
        name: it.name,
        variant: it.variant,
        qty: it.qty,
        unit_cents: it.unit_cents,
        line_cents: lineCents,
        line_formatted: formatCents(lineCents, spec.currency_symbol),
      });
    }

    const taxCents = Math.round((subtotalCents * spec.tax_bps) / 10000);
    const grandTotalCents = subtotalCents + taxCents;
    // Delivery aggregator commission comparison (30% platform cut saved)
    const savedPerOrderCents = Math.round(subtotalCents * 0.3);
    const savedMonthlyCents = savedPerOrderCents * spec.monthly_orders_estimate;

    const out = {
      engine: "Integer-Cent Zero-Commission Restaurant Cart Calculator",
      restaurant_name: spec.restaurant_name,
      table_label: spec.table_label,
      currency_symbol: spec.currency_symbol,
      item_lines_count: lines.length,
      total_units: totalUnits,
      subtotal_cents: subtotalCents,
      tax_bps: spec.tax_bps,
      tax_cents: taxCents,
      grand_total_cents: grandTotalCents,
      subtotal_formatted: formatCents(subtotalCents, spec.currency_symbol),
      tax_formatted: formatCents(taxCents, spec.currency_symbol),
      grand_total_formatted: formatCents(grandTotalCents, spec.currency_symbol),
      zero_commission_savings: {
        commission_rate_avoided_pct: 30,
        saved_per_order_cents: savedPerOrderCents,
        saved_per_order_formatted: formatCents(savedPerOrderCents, spec.currency_symbol),
        monthly_orders_estimate: spec.monthly_orders_estimate,
        saved_monthly_formatted: formatCents(savedMonthlyCents, spec.currency_symbol),
      },
      lines,
    };
    if (typeof window !== "undefined") window.__KOVA_MENU_LAST_SPEC__ = spec;
    return out;
  }

  function generateWhatsappOrder(payload) {
    const spec = normalizeMenuSpec(payload);
    const summary = buildMenuSummary(spec);
    const digits = spec.whatsapp_phone.replace(/\D+/g, "") || "14155550198";
    const activeLines = summary.lines.filter((l) => l.qty > 0);

    const msgLines = [
      `Order — ${spec.restaurant_name}`,
      `Mode: ${spec.order_mode} | ${spec.table_label}`,
      "---",
      ...activeLines.map(
        (l) => `${l.qty}x ${l.name}${l.variant && l.variant !== "Standard" ? " (" + l.variant + ")" : ""} — ${l.line_formatted}`
      ),
      "---",
      `Subtotal: ${summary.subtotal_formatted}`,
      `Tax (${(spec.tax_bps / 100).toFixed(2)}%): ${summary.tax_formatted}`,
      `Total: ${summary.grand_total_formatted}`,
    ];
    if (spec.note) msgLines.push(`Note: ${spec.note}`);

    const orderText = msgLines.join("\n");
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(orderText)}`;

    const out = {
      protocol: "WhatsApp Click-to-Chat (https://wa.me E.164)",
      e164_phone_digits: digits,
      restaurant_name: spec.restaurant_name,
      grand_total_cents: summary.grand_total_cents,
      grand_total_formatted: summary.grand_total_formatted,
      encoded_url_length: waUrl.length,
      whatsapp_url: waUrl,
      order_message_preview: orderText,
    };
    if (typeof window !== "undefined") window.__KOVA_MENU_LAST_WA__ = out;
    return out;
  }

  // ============================================================================
  // Pure JS ISO/IEC 18004 QR Code Encoder (Versions 1..6, ECC Level M, Byte Mode)
  // ============================================================================
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGf256() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (const byte of data) {
      const factor = byte ^ rem.shift();
      rem.push(0);
      for (let i = 0; i < ecLen; i++) {
        rem[i] ^= gfMul(gen[i + 1], factor);
      }
    }
    return rem;
  }

  // ISO/IEC 18004 Version 1..6, ECC Level M table
  const QR_VER_M = [
    null,
    { ver: 1, size: 21, totalData: 16, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, align: [] },
    { ver: 2, size: 25, totalData: 28, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, align: [6, 18] },
    { ver: 3, size: 29, totalData: 44, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, align: [6, 22] },
    { ver: 4, size: 33, totalData: 64, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, align: [6, 26] },
    { ver: 5, size: 37, totalData: 86, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, align: [6, 30] },
    { ver: 6, size: 41, totalData: 108, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, align: [6, 34] },
  ];

  function encodeQrMatrix(text) {
    const utf8 = typeof TextEncoder !== "undefined"
      ? Array.from(new TextEncoder().encode(String(text || "")))
      : Array.from(String(text || ""), (ch) => ch.charCodeAt(0) & 0xff);

    // Byte mode overhead: 4 bits mode + 8 bits len + 4 bits terminator -> max payload = totalData - 2
    let spec = null;
    for (let v = 1; v <= 6; v++) {
      if (utf8.length <= QR_VER_M[v].totalData - 2) {
        spec = QR_VER_M[v];
        break;
      }
    }
    if (!spec) {
      spec = QR_VER_M[6];
      utf8.length = spec.totalData - 2;
    }

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(utf8.length, 8);
    for (const b of utf8) pushBits(b, 8);
    const maxBits = spec.totalData * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[pIdx++ & 1], 8);
    }

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }

    const dataBlocks = [];
    const ecBlocks = [];
    for (let blk = 0; blk < spec.blocks; blk++) {
      const slice = codewords.slice(blk * spec.dataPerBlock, (blk + 1) * spec.dataPerBlock);
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }

    const finalBytes = [];
    for (let i = 0; i < spec.dataPerBlock; i++) {
      for (let blk = 0; blk < spec.blocks; blk++) finalBytes.push(dataBlocks[blk][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let blk = 0; blk < spec.blocks; blk++) finalBytes.push(ecBlocks[blk][i]);
    }

    const n = spec.size;
    const mod = Array.from({ length: n }, () => new Int8Array(n)); // 0=light, 1=dark
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    function setFunc(r, c, dark) {
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      mod[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    function drawFinder(tr, tc) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr;
          const c = tc + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inBox && (border || core));
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Alignment patterns
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === n - 7) || (ar === n - 7 && ac === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(ar + dr, ac + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Dark module + reserve format areas
    setFunc(n - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, n - 1 - i, false);
      setFunc(n - 1 - i, 8, false);
    }

    // Zig-zag bit placement
    let bitPos = 0;
    const totalBitCount = finalBytes.length * 8;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < n; vert++) {
        const r = upward ? n - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitPos < totalBitCount) {
            bit = (finalBytes[bitPos >> 3] >>> (7 - (bitPos & 7))) & 1;
            bitPos++;
          }
          mod[r][c] = bit;
        }
      }
    }

    // Apply Mask 0: (r + c) % 2 === 0 (deterministic clean pattern) & write BCH(15,5) format bits for ECC-M (00) + Mask 0 (000)
    const maskId = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isFunc[r][c] && (r + c) % 2 === 0) {
          mod[r][c] ^= 1;
        }
      }
    }

    // Format info: 2-bit ECC M = 00, 3-bit mask = 000 -> data5 = 0; BCH remainder = 0; XOR mask = 0x5412
    const data5 = (0b00 << 3) | maskId;
    let rem = data5 << 10;
    for (let i = 4; i >= 0; i--) {
      if ((rem >>> (i + 10)) & 1) rem ^= 0x537 << i;
    }
    const fmt = ((data5 << 10) | rem) ^ 0x5412;

    for (let i = 0; i <= 5; i++) mod[8][i] = (fmt >>> (14 - i)) & 1;
    mod[8][7] = (fmt >>> 8) & 1;
    mod[8][8] = (fmt >>> 7) & 1;
    mod[7][8] = (fmt >>> 6) & 1;
    for (let i = 0; i <= 5; i++) mod[5 - i][8] = (fmt >>> (5 - i)) & 1;
    for (let i = 0; i < 8; i++) mod[8][n - 1 - i] = (fmt >>> i) & 1;
    for (let i = 0; i < 7; i++) mod[n - 1 - i][8] = (fmt >>> (14 - i)) & 1;

    return { version: spec.ver, size: n, ec_codewords: spec.ecPerBlock * spec.blocks, modules: mod };
  }

  function qrMatrixToSvg(qr, labelText) {
    const quiet = 4;
    const cell = 6;
    const dim = (qr.size + quiet * 2) * cell;
    const totalH = labelText ? dim + 34 : dim;
    let pathD = "";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          const x = (c + quiet) * cell;
          const y = (r + quiet) * cell;
          pathD += `M${x} ${y}h${cell}v${cell}h-${cell}z`;
        }
      }
    }
    const footer = labelText
      ? `<rect x="0" y="${dim}" width="${dim}" height="34" fill="#1c2026"/><text x="${dim / 2}" y="${dim + 22}" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="700">${escapeHtml(labelText)}</text>`
      : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${totalH}" width="${dim}" height="${totalH}" style="max-width:100%;height:auto;display:block;"><rect width="${dim}" height="${totalH}" fill="#ffffff"/><path d="${pathD}" fill="#0a0c0e"/>${footer}</svg>`;
  }

  function generateTableQrSvg(payload) {
    const cfg = safeJsonParse(payload) || {};
    const baseUrl = String(cfg.menu_url || "https://physmatlab.com/kova/menu/").trim();
    const restaurant = String(cfg.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name);
    const tables = Array.isArray(cfg.tables) && cfg.tables.length > 0
      ? cfg.tables.slice(0, 12)
      : ["Table 01", "Table 02", "Table 03", "Table 04"];

    const stickers = tables.map((tbl) => {
      const sep = baseUrl.includes("?") ? "&" : "?";
      const targetUrl = `${baseUrl}${sep}t=${encodeURIComponent(String(tbl))}`;
      const qr = encodeQrMatrix(targetUrl);
      const svg = qrMatrixToSvg(qr, `${restaurant.slice(0, 22)} · ${tbl}`);
      return {
        table: String(tbl),
        target_url: targetUrl,
        qr_version: qr.version,
        matrix_dim: `${qr.size}x${qr.size}`,
        ec_level: "M (15% Reed-Solomon GF256)",
        svg_bytes: svg.length,
        svg_markup: svg,
      };
    });

    const out = {
      encoder: "Pure-JS ISO/IEC 18004 QR Code (Byte Mode + GF(256) Reed-Solomon ECC-M)",
      tables_generated: stickers.length,
      primary_svg: stickers[0].svg_markup,
      stickers,
    };
    if (typeof window !== "undefined") window.__KOVA_MENU_LAST_QR__ = out;
    return out;
  }

  function exportOfflineMenuHtml(payload) {
    const spec = normalizeMenuSpec(payload);
    const summary = buildMenuSummary(spec);
    const digits = spec.whatsapp_phone.replace(/\D+/g, "") || "14155550198";
    const menuDataJson = JSON.stringify(spec).replace(/</g, "\\u003c");

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(spec.restaurant_name)} — Direct Zero-Commission Menu</title>
<style>
body{margin:0;background:#f8f7f2;color:#0a0c0e;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.5}
.wrap{max-width:680px;margin:0 auto;padding:20px 16px 96px}
.card{background:#fff;border:2px solid #1c2026;border-radius:12px;padding:14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.btn{min-height:44px;min-width:44px;border:2px solid #1c2026;border-radius:10px;background:#fff;font-weight:700;cursor:pointer}
.cta{position:fixed;left:16px;right:16px;bottom:16px;max-width:648px;margin:0 auto;display:block;text-align:center;padding:14px;border-radius:12px;background:#c84b09;color:#fff;font-weight:700;text-decoration:none;border:2px solid #1c2026}
</style>
</head>
<body>
<div class="wrap">
  <h1>${escapeHtml(spec.restaurant_name)}</h1>
  <p>${escapeHtml(spec.table_label)} · 0% Commission Direct WhatsApp Ordering</p>
  <div id="menu-list"></div>
</div>
<a class="cta" id="wa-cta" href="https://wa.me/${digits}" target="_blank" rel="noopener noreferrer">Send Order via WhatsApp</a>
<script>
const SPEC=${menuDataJson};
const qtyMap={};SPEC.items.forEach(i=>qtyMap[i.id]=i.qty||0);
function fmt(c){return SPEC.currency_symbol+(c/100).toFixed(2);}
function render(){
  const box=document.getElementById("menu-list");
  let sub=0,lines=["Order — "+SPEC.restaurant_name+" ("+SPEC.table_label+")"];
  box.innerHTML=SPEC.items.map(it=>{
    const q=qtyMap[it.id]||0;sub+=it.unit_cents*q;
    if(q>0)lines.push(q+"x "+it.name+" ("+it.variant+") — "+fmt(it.unit_cents*q));
    return '<div class="card"><div><strong>'+it.name+'</strong><div style="font-size:13px;color:#454c54">'+it.variant+' · '+fmt(it.unit_cents)+'</div></div><div style="display:flex;align-items:center;gap:8px"><button class="btn" onclick="adj(\\''+it.id+'\\',-1)">-</button><span>'+q+'</span><button class="btn" onclick="adj(\\''+it.id+'\\',1)">+</button></div></div>';
  }).join("");
  const tax=Math.round(sub*SPEC.tax_bps/10000),tot=sub+tax;
  lines.push("Total: "+fmt(tot));
  const cta=document.getElementById("wa-cta");
  cta.href="https://wa.me/${digits}?text="+encodeURIComponent(lines.join("\\n"));
  cta.textContent="Order on WhatsApp · "+fmt(tot);
}
window.adj=function(id,d){qtyMap[id]=Math.max(0,(qtyMap[id]||0)+d);render();};
render();
</script>
</body>
</html>`;

    if (typeof window !== "undefined") window.__KOVA_MENU_LAST_HTML__ = html;
    return {
      schema: "KOVA_MENU_STANDALONE_OFFLINE_HTML_V1",
      restaurant_name: spec.restaurant_name,
      items_bundled: spec.items.length,
      grand_total_formatted: summary.grand_total_formatted,
      external_dependencies: 0,
      html_bytes: html.length,
      standalone_html: html,
    };
  }

  const API = {
    DEFAULT_MENU_SPEC,
    buildMenuSummary,
    generateWhatsappOrder,
    generateTableQrSvg,
    exportOfflineMenuHtml,
  };

  root.KovaMenuEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;

  // Browser interactive WhatsApp link button + live vector QR sticker preview + offline HTML menu download
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const isZh = () => String(document.documentElement.lang || "").toLowerCase().startsWith("zh");

    function downloadFile(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1200);
    }

    function renderMenuPanel() {
      const wb = document.querySelector(".workbench");
      if (!wb) return;
      let box = document.getElementById("kova-menu-panel");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-menu-panel";
        box.style.cssText = "margin-top:16px;padding:16px;border-top:2px solid var(--line);background:var(--surface);color:var(--ink);";
        wb.appendChild(box);
      }
      const zh = isZh();
      const wa = window.__KOVA_MENU_LAST_WA__ || generateWhatsappOrder(document.getElementById("tool-payload")?.value || "");
      const qr = window.__KOVA_MENU_LAST_QR__ || generateTableQrSvg({ restaurant_name: wa.restaurant_name, tables: ["Table 01"] });

      box.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <strong style="font-size:15px;">${zh ? "零抽成 WhatsApp 实测点单链接 · 矢量桌贴 QR · 离线菜单导出" : "Zero-Commission WhatsApp Order Link · Vector Table QR · Offline Menu Export"}</strong>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <a class="btn-primary" href="${escapeHtml(wa.whatsapp_url)}" target="_blank" rel="noopener noreferrer" style="min-height:44px;display:inline-flex;align-items:center;padding:0 14px;">${zh ? "测试打开 WhatsApp 点单" : "Open WhatsApp Order Link"}</a>
            <button type="button" class="btn-secondary" id="km-dl-qr" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "下载桌贴 SVG" : "Download QR SVG"}</button>
            <button type="button" class="btn-secondary" id="km-dl-html" style="min-height:44px;padding:0 14px;cursor:pointer;">${zh ? "导出单文件离线菜单 HTML" : "Export Offline HTML Menu"}</button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;">
          <div style="width:176px;border:2px solid var(--line);border-radius:var(--radius-sm);overflow:hidden;background:#ffffff;flex-shrink:0;">${qr.primary_svg}</div>
          <div style="font-size:13.5px;color:var(--ink-2);max-width:460px;">
            <div><strong>${escapeHtml(wa.restaurant_name)}</strong> · ${zh ? "合计：" : "Total: "}<strong>${escapeHtml(wa.grand_total_formatted)}</strong></div>
            <div style="margin-top:6px;word-break:break-all;font-size:12.5px;">${escapeHtml(wa.whatsapp_url.slice(0, 128))}...</div>
          </div>
        </div>
      `;
      document.getElementById("km-dl-qr")?.addEventListener("click", () => {
        downloadFile("kova_menu_table_qr.svg", qr.primary_svg, "image/svg+xml;charset=utf-8");
      });
      document.getElementById("km-dl-html")?.addEventListener("click", () => {
        const res = exportOfflineMenuHtml(document.getElementById("tool-payload")?.value || "");
        downloadFile("kova_menu_offline_standalone.html", res.standalone_html, "text/html;charset=utf-8");
      });
    }

    function wireMenuDom() {
      const runBtn = document.getElementById("btn-run-engine");
      if (runBtn && !runBtn.dataset.kovaMenuWired) {
        runBtn.dataset.kovaMenuWired = "1";
        runBtn.addEventListener("click", () => setTimeout(renderMenuPanel, 40));
      }
      renderMenuPanel();
    }

    window.addEventListener("DOMContentLoaded", () => setTimeout(wireMenuDom, 60));
    window.addEventListener("kova:langchange", () => setTimeout(wireMenuDom, 40));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
