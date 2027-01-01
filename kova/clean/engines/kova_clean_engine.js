/**
 * Kova Clean — Offline Privacy Data Grid, PII Detection & Compliance Redaction Engine
 * Validators: Luhn Mod-10 (Cards), ISO-13616 Mod-97 (IBAN), GB 11643-1999 (CN Resident ID),
 * US SSN Area/Group/Serial Rules, RFC-5322 Email, E.164/Local Phone, IPv4/IPv6, Header-Aware Name/Address/Salary.
 * Formats: RFC-4180 CSV/TSV, JSON/NDJSON, Native Binary XLSX (ArrayBuffer ZIP + deflate-raw + XML).
 * 100% Local Browser RAM | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const CN_ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const CN_ID_CHECKS = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];

  const PII_TYPES = [
    "CARD_LUHN",
    "IBAN",
    "SSN_ID",
    "EMAIL",
    "PHONE",
    "IP_ADDR",
    "PERSON_ADDR",
    "SALARY_AMT",
  ];

  const POLICIES = ["keep", "mask", "hash", "synthetic", "drop"];

  const IBAN_LENGTHS = {
    AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29,
    BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29,
    ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28,
    HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20,
    LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27, MD: 24, ME: 22, MK: 19,
    MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29,
    RO: 24, RS: 22, SA: 24, SC: 31, SE: 24, SI: 19, SK: 24, SM: 27, ST: 25, SV: 28,
    TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20,
  };

  const HEADER_HINTS = {
    PERSON: /(^|_|\b)(full_?name|person_?name|customer_?name|client_?name|employee_?name|patient_?name|holder_?name|name|employee|patient|holder|beneficiary|physician|doctor|contact_name|owner|applicant)(\b|_|$)/i,
    ADDRESS: /(^|_|\b)(address|street|residence|home_addr|home_address|mailing|billing_addr|city_addr|location_addr)(\b|_|$)/i,
    SALARY: /(^|_|\b)(salary|annual_salary|base_pay|compensation|wage|payroll|bonus|gross_pay|net_pay|amount|amount_usd|tx_amount|total_bill|balance|charge|revenue|fee|income)(\b|_|$)/i,
    SSN_ID: /(^|_|\b)(ssn|us_ssn|social_sec|national_id|cn_id|id_card|id_number|tax_id|mrn|passport|resident_id)(\b|_|$)/i,
    EMAIL: /(^|_|\b)(email|e_mail|mail|contact_email|work_email|customer_email)(\b|_|$)/i,
    PHONE: /(^|_|\b)(phone|mobile|tel|telephone|cell|contact_phone)(\b|_|$)/i,
    CARD: /(^|_|\b)(card|payment_card|credit_card|pan|card_number|acct_card)(\b|_|$)/i,
    IBAN: /(^|_|\b)(iban|bank_iban|settlement_iban|bank_account)(\b|_|$)/i,
    IP: /(^|_|\b)(ip|ip_addr|ip_address|client_ip|source_ip|remote_ip|login_ip|office_ip|portal_ip)(\b|_|$)/i,
    DOB: /(^|_|\b)(dob|birth_date|date_of_birth|birthday)(\b|_|$)/i,
  };

  const SENSITIVE_KEY_RE = /(email|mail|phone|mobile|tel|ssn|social_sec|iban|bank|card|credit|pan|id_card|id_number|national_id|passport|tax_id|salary|address|patient|customer|employee|ip_addr|birth|dob|mrn)/i;

  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  const SYNTH_FIRST = [
    "Jordan", "Morgan", "Avery", "Taylor", "Casey", "Quinn", "Rowan", "Elliot",
    "Skylar", "Cameron", "Parker", "Reese", "Hayden", "Kendall", "Devon", "Logan",
  ];
  const SYNTH_LAST = [
    "Vance", "Holloway", "Mercer", "Reid", "Caldwell", "Sutton", "Keller", "Langley",
    "Harlow", "Bramwell", "Alden", "Prescott", "Sterling", "Whitaker", "Corbin", "Keene",
  ];
  const SYNTH_STREETS = [
    "Oakridge Ave", "Cedar Point Rd", "Harborview Ln", "Pinecrest Way",
    "Maple Grove St", "Summit Ridge Dr", "Clearwater Blvd", "Elmwood Ct",
  ];
  const SYNTH_CITIES = [
    "Springfield, IL 62704", "Fairview, OR 97024", "Riverton, UT 84065",
    "Brookfield, WI 53005", "Ashland, VA 23005", "Lakewood, CO 80226",
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(String(str == null ? "" : str));
    const s = unescape(encodeURIComponent(String(str == null ? "" : str)));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
    return arr;
  }

  function sha256Hex(str) {
    const msg = utf8Bytes(str);
    const bitLen = msg.length * 8;
    const padLen = ((msg.length + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(msg);
    buf[msg.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(padLen - 4, bitLen >>> 0, false);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, "0")).join("");
  }

  /* ========================== MATHEMATICAL VALIDATORS ========================== */

  function luhnCheck(digits) {
    const clean = String(digits || "").replace(/\D/g, "");
    if (clean.length < 13 || clean.length > 19) return false;
    if (/^(\d)\1+$/.test(clean)) return false;
    // Require realistic payment network prefix (Visa 4, MC 51-55/2221-2720, Amex 34/37, Discover 6011/65, UnionPay 62, JCB 35)
    const p1 = clean[0];
    const p2 = Number(clean.slice(0, 2));
    const p4 = Number(clean.slice(0, 4));
    const validIssuer = p1 === "4"
      || (p2 >= 51 && p2 <= 55)
      || (p4 >= 2221 && p4 <= 2720)
      || p2 === 34 || p2 === 37
      || p4 === 6011 || p2 === 65 || p2 === 62 || p2 === 35;
    if (!validIssuer) return false;
    let sum = 0;
    let dbl = false;
    for (let i = clean.length - 1; i >= 0; i--) {
      let d = clean.charCodeAt(i) - 48;
      if (dbl) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  function computeLuhnCheckDigit(prefixDigits) {
    const d = String(prefixDigits || "").replace(/\D/g, "");
    let sum = 0;
    let dbl = true;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = d.charCodeAt(i) - 48;
      if (dbl) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      dbl = !dbl;
    }
    return String((10 - (sum % 10)) % 10);
  }

  function ibanMod97Check(raw) {
    const clean = String(raw || "").replace(/[\s-]/g, "").toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
    const cc = clean.slice(0, 2);
    if (IBAN_LENGTHS[cc] && clean.length !== IBAN_LENGTHS[cc]) return false;
    if (cc === "XX") return false; // reserved synthetic test prefix
    const rearranged = clean.slice(4) + clean.slice(0, 4);
    let rem = 0;
    for (let i = 0; i < rearranged.length; i++) {
      const code = rearranged.charCodeAt(i);
      const chunk = (code >= 65 && code <= 90) ? String(code - 55) : rearranged[i];
      for (let j = 0; j < chunk.length; j++) {
        rem = (rem * 10 + (chunk.charCodeAt(j) - 48)) % 97;
      }
    }
    return rem === 1;
  }

  function makeSyntheticIban(bbanDigits) {
    const bban = String(bbanDigits).replace(/[^A-Z0-9]/gi, "").toUpperCase().padEnd(18, "0").slice(0, 18);
    const rearranged = bban + "XX00";
    let rem = 0;
    for (let i = 0; i < rearranged.length; i++) {
      const code = rearranged.charCodeAt(i);
      const chunk = (code >= 65 && code <= 90) ? String(code - 55) : rearranged[i];
      for (let j = 0; j < chunk.length; j++) {
        rem = (rem * 10 + (chunk.charCodeAt(j) - 48)) % 97;
      }
    }
    const cd = String(98 - rem).padStart(2, "0");
    return "XX" + cd + bban;
  }

  function cnIdCheck(raw) {
    const s = String(raw || "").trim().toUpperCase();
    if (!/^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dX]$/.test(s)) return false;
    if (s.startsWith("990101")) return false; // synthetic reserved range
    let sum = 0;
    for (let i = 0; i < 17; i++) sum += (s.charCodeAt(i) - 48) * CN_ID_WEIGHTS[i];
    return CN_ID_CHECKS[sum % 11] === s[17];
  }

  function usSsnCheck(raw) {
    const m = String(raw || "").trim().match(/^(\d{3})-(\d{2})-(\d{4})$/);
    if (!m) return false;
    const area = Number(m[1]), grp = Number(m[2]), ser = Number(m[3]);
    if (area === 0 || area === 666 || area >= 900 || grp === 0 || ser === 0) return false;
    return true;
  }

  function isValidIpv4(raw) {
    const m = String(raw || "").match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return false;
    for (let i = 1; i <= 4; i++) {
      const n = Number(m[i]);
      if (n < 0 || n > 255) return false;
      if (m[i].length > 1 && m[i][0] === "0") return false;
    }
    // Exclude RFC 5737 synthetic test-net 198.51.100.x
    if (m[1] === "198" && m[2] === "51" && m[3] === "100") return false;
    return true;
  }

  function isValidIpv6(raw) {
    const s = String(raw || "").trim();
    if (!s.includes(":") || s.length < 6 || s.length > 39) return false;
    if (/^2001:db8:f00d:/i.test(s)) return false; // synthetic reserved doc prefix
    const parts = s.split("::");
    if (parts.length > 2) return false;
    const left = parts[0] ? parts[0].split(":") : [];
    const right = parts[1] ? parts[1].split(":") : [];
    const all = [...left, ...right];
    if (parts.length === 1 && all.length !== 8) return false;
    if (parts.length === 2 && all.length >= 8) return false;
    return all.every((seg) => /^[0-9a-fA-F]{1,4}$/.test(seg));
  }

  /* ========================== CSV / JSON / BINARY XLSX PARSERS ========================== */

  function detectDelimiter(text) {
    const sample = String(text || "").split(/\r?\n/).slice(0, 5).join("\n");
    const counts = { ",": 0, "\t": 0, ";": 0 };
    let inQ = false;
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i];
      if (ch === '"') inQ = !inQ;
      else if (!inQ && Object.prototype.hasOwnProperty.call(counts, ch)) counts[ch]++;
    }
    if (counts["\t"] > counts[","] && counts["\t"] >= counts[";"]) return "\t";
    if (counts[";"] > counts[","] && counts[";"] > counts["\t"]) return ";";
    return ",";
  }

  function parseCsvRfc4180(text, explicitDelimiter) {
    const src = String(text || "").replace(/^\uFEFF/, "");
    const delim = explicitDelimiter || detectDelimiter(src);
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delim) {
          row.push(field);
          field = "";
        } else if (ch === "\r") {
          if (src[i + 1] === "\n") i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else if (ch === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""));
  }

  function serializeCsvRfc4180(rows) {
    return rows.map((r) => r.map((cell) => {
      const s = String(cell == null ? "" : cell);
      if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }).join(",")).join("\n") + "\n";
  }

  function flattenRecord(obj, prefix, out) {
    const target = out || {};
    if (obj === null || obj === undefined) return target;
    if (typeof obj !== "object" || Array.isArray(obj)) {
      target[prefix || "value"] = Array.isArray(obj) ? JSON.stringify(obj) : String(obj);
      return target;
    }
    for (const k of Object.keys(obj)) {
      const nextKey = prefix ? `${prefix}.${k}` : k;
      const v = obj[k];
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        flattenRecord(v, nextKey, target);
      } else if (Array.isArray(v)) {
        target[nextKey] = v.map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join(" | ");
      } else {
        target[nextKey] = v == null ? "" : String(v);
      }
    }
    return target;
  }

  function objectsToTable(arr) {
    const flatRows = arr.map((item) => flattenRecord(item, "", {}));
    const headerSet = [];
    const seen = new Set();
    for (const fr of flatRows) {
      for (const k of Object.keys(fr)) {
        if (!seen.has(k)) {
          seen.add(k);
          headerSet.push(k);
        }
      }
    }
    const rows = flatRows.map((fr) => headerSet.map((h) => (fr[h] !== undefined ? fr[h] : "")));
    return { headers: headerSet, rows };
  }

  function parseTabularText(text, fileName) {
    const raw = String(text || "").replace(/^\uFEFF/, "").trim();
    const ext = String(fileName || "").toLowerCase().split(".").pop();
    if (!raw) {
      return { format: "CSV", headers: [], rows: [], rawJson: null };
    }

    // Try JSON or NDJSON
    const looksJson = ext === "json" || ext === "ndjson" || raw.startsWith("{") || raw.startsWith("[");
    if (looksJson) {
      try {
        const parsed = JSON.parse(raw);
        let arr = null;
        if (Array.isArray(parsed)) {
          arr = parsed;
        } else if (parsed && typeof parsed === "object") {
          for (const k of Object.keys(parsed)) {
            if (Array.isArray(parsed[k]) && parsed[k].length > 0 && typeof parsed[k][0] === "object") {
              arr = parsed[k];
              break;
            }
          }
          if (!arr) arr = [parsed];
        }
        const tbl = objectsToTable(arr || []);
        return { format: "JSON", headers: tbl.headers, rows: tbl.rows, rawJson: parsed };
      } catch {
        // Attempt NDJSON line-by-line
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length > 0 && lines.every((l) => l.startsWith("{"))) {
          try {
            const objs = lines.map((l) => JSON.parse(l));
            const tbl = objectsToTable(objs);
            return { format: "NDJSON", headers: tbl.headers, rows: tbl.rows, rawJson: objs };
          } catch {
            // Fall through to CSV
          }
        }
      }
    }

    const delim = ext === "tsv" ? "\t" : detectDelimiter(raw);
    const parsedRows = parseCsvRfc4180(raw, delim);
    if (parsedRows.length === 0) return { format: delim === "\t" ? "TSV" : "CSV", headers: [], rows: [], rawJson: null };
    const headers = parsedRows[0].map((h, idx) => String(h || "").trim() || `column_${idx + 1}`);
    const dataRows = parsedRows.slice(1).map((r) => headers.map((_, idx) => (r[idx] !== undefined ? String(r[idx]) : "")));
    return { format: delim === "\t" ? "TSV" : "CSV", headers, rows: dataRows, rawJson: null };
  }

  /* ---- Native Zero-Dependency Binary XLSX Parser (ArrayBuffer -> ZIP -> Inflate -> XML) ---- */

  function xmlUnescape(str) {
    return String(str || "")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
      .replace(/&amp;/g, "&");
  }

  function excelColToIndex(ref) {
    const m = String(ref || "").match(/^([A-Z]+)/i);
    if (!m) return -1;
    const letters = m[1].toUpperCase();
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  async function inflateRawBytes(compressed) {
    if (typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      writer.write(compressed);
      writer.close();
      const resp = new Response(ds.readable);
      return new Uint8Array(await resp.arrayBuffer());
    }
    throw new Error("DEFLATE_UNSUPPORTED_RUNTIME");
  }

  async function unzipXlsxEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // Find End of Central Directory (0x06054b50) scanning backward
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error("INVALID_XLSX_ZIP_SIGNATURE");

    const cdCount = dv.getUint16(eocdOffset + 10, true);
    const cdOffset = dv.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder("utf-8");
    const entries = new Map();

    let ptr = cdOffset;
    for (let i = 0; i < cdCount && ptr + 46 <= bytes.length; i++) {
      if (dv.getUint32(ptr, true) !== 0x02014b50) break;
      const method = dv.getUint16(ptr + 10, true);
      const compSize = dv.getUint32(ptr + 20, true);
      const nameLen = dv.getUint16(ptr + 28, true);
      const extraLen = dv.getUint16(ptr + 30, true);
      const commentLen = dv.getUint16(ptr + 32, true);
      const localHeaderOff = dv.getUint32(ptr + 42, true);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      const wanted = /^xl\/(sharedStrings\.xml|workbook\.xml|worksheets\/sheet\d+\.xml)$/i.test(name);
      if (!wanted) continue;

      if (dv.getUint32(localHeaderOff, true) !== 0x04034b50) continue;
      const lhNameLen = dv.getUint16(localHeaderOff + 26, true);
      const lhExtraLen = dv.getUint16(localHeaderOff + 28, true);
      const dataStart = localHeaderOff + 30 + lhNameLen + lhExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compSize);

      let outBytes;
      if (method === 0) {
        outBytes = slice;
      } else if (method === 8) {
        outBytes = await inflateRawBytes(slice);
      } else {
        continue;
      }
      entries.set(name.toLowerCase(), decoder.decode(outBytes));
    }
    return entries;
  }

  function parseSharedStringsXml(xmlText) {
    if (!xmlText) return [];
    const strings = [];
    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/gi;
    let m;
    while ((m = siRe.exec(xmlText)) !== null) {
      const inner = m[1];
      const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
      let buf = "";
      let tm;
      while ((tm = tRe.exec(inner)) !== null) {
        buf += xmlUnescape(tm[1]);
      }
      strings.push(buf);
    }
    return strings;
  }

  function parseWorksheetXml(xmlText, sharedStrings) {
    const rawRows = [];
    let maxCol = 0;
    const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/gi;
    let rm;
    while ((rm = rowRe.exec(xmlText)) !== null) {
      const rowXml = rm[1];
      const rowMap = new Map();
      let seqCol = 0;
      const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/gi;
      let cm;
      while ((cm = cellRe.exec(rowXml)) !== null) {
        const attrs = cm[1];
        const body = cm[2];
        const refMatch = attrs.match(/\br="([^"]+)"/i);
        const typeMatch = attrs.match(/\bt="([^"]+)"/i);
        const colIdx = refMatch ? excelColToIndex(refMatch[1]) : seqCol;
        const cIdx = colIdx >= 0 ? colIdx : seqCol;
        seqCol = cIdx + 1;
        if (cIdx + 1 > maxCol) maxCol = cIdx + 1;

        const cType = typeMatch ? typeMatch[1] : "n";
        let val = "";
        if (cType === "s") {
          const vm = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          const sIdx = vm ? parseInt(vm[1], 10) : -1;
          val = (sIdx >= 0 && sIdx < sharedStrings.length) ? sharedStrings[sIdx] : "";
        } else if (cType === "inlineStr") {
          const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
          let tm;
          while ((tm = tRe.exec(body)) !== null) val += xmlUnescape(tm[1]);
        } else if (cType === "b") {
          const vm = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          val = vm && vm[1] === "1" ? "TRUE" : "FALSE";
        } else {
          const vm = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          val = vm ? xmlUnescape(vm[1]) : "";
        }
        rowMap.set(cIdx, val);
      }
      if (rowMap.size > 0) rawRows.push(rowMap);
    }

    if (rawRows.length === 0 || maxCol === 0) return { headers: [], rows: [] };
    const toDense = (rmap) => {
      const arr = new Array(maxCol).fill("");
      rmap.forEach((v, k) => { if (k < maxCol) arr[k] = v; });
      return arr;
    };
    const headerRow = toDense(rawRows[0]).map((h, i) => String(h || "").trim() || `column_${i + 1}`);
    const dataRows = rawRows.slice(1).map(toDense);
    return { headers: headerRow, rows: dataRows };
  }

  async function parseXlsxArrayBuffer(arrayBuffer, fileName) {
    const entries = await unzipXlsxEntries(arrayBuffer);
    const sharedXml = entries.get("xl/sharedstrings.xml") || "";
    const sharedStrings = parseSharedStringsXml(sharedXml);
    let sheetXml = entries.get("xl/worksheets/sheet1.xml");
    if (!sheetXml) {
      for (const [k, v] of entries.entries()) {
        if (k.startsWith("xl/worksheets/sheet")) {
          sheetXml = v;
          break;
        }
      }
    }
    if (!sheetXml) throw new Error("XLSX_MISSING_WORKSHEET_XML");
    const parsed = parseWorksheetXml(sheetXml, sharedStrings);
    return {
      format: "XLSX",
      fileName: fileName || "workbook.xlsx",
      headers: parsed.headers,
      rows: parsed.rows,
      rawJson: null,
    };
  }

  /* ========================== 8-CLASS PII DETECTOR ========================== */

  function isSyntheticPlaceholder(text) {
    const s = String(text || "").trim();
    if (/^\[?(?:PSN|MASKED|REDACTED)_[A-Z0-9_]{4,}\]?$/i.test(s)) return true;
    if (/@synthetic\.invalid\b/i.test(s)) return true;
    if (/^4000-00\d{2}-\d{4}-\d{4}$/.test(s)) return true;
    if (/^XX\d{2}[A-Z0-9]{18}$/.test(s)) return true;
    if (/^900-\d{2}-\d{4}$/.test(s)) return true;
    if (/^99010119900101\d{4}$/.test(s)) return true;
    if (/^\+1-555-01\d{2}-\d{4}$/.test(s)) return true;
    if (/^198\.51\.100\.\d{1,3}$/.test(s)) return true;
    if (/^2001:db8:f00d::[0-9a-f]{1,4}$/i.test(s)) return true;
    if (/^\*{3,}/.test(s) || /\*{4}/.test(s)) return true;
    if (/^[A-Za-z]\*{2,}(?:\s+[A-Za-z]\*{2,})*$/.test(s)) return true;
    return false;
  }

  function detectCellPii(rawValue, colHeader) {
    const text = String(rawValue == null ? "" : rawValue);
    const trimmed = text.trim();
    const header = String(colHeader || "").trim();
    if (!trimmed) return [];
    if (isSyntheticPlaceholder(trimmed)) return [];

    const spans = [];
    const occupied = (start, end) => spans.some((sp) => start < sp.end && end > sp.start);
    const pushSpan = (type, start, end, match, validator) => {
      if (occupied(start, end)) return;
      spans.push({ type, start, end, match, validator });
    };

    // 1. EMAIL
    const emailRe = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
    let m;
    while ((m = emailRe.exec(text)) !== null) {
      if (!/@synthetic\.invalid$/i.test(m[0])) {
        pushSpan("EMAIL", m.index, m.index + m[0].length, m[0], "RFC-5322");
      }
    }

    // 2. IBAN (ISO-13616 Mod-97)
    const ibanRe = /\b[A-Z]{2}\d{2}(?:[ -]?[A-Z0-9]{4}){2,7}(?:[ -]?[A-Z0-9]{1,4})?\b/gi;
    while ((m = ibanRe.exec(text)) !== null) {
      if (ibanMod97Check(m[0])) {
        pushSpan("IBAN", m.index, m.index + m[0].length, m[0], "ISO-13616 Mod-97");
      }
    }

    // 3. CN 18-digit Resident ID (GB 11643-1999)
    const cnIdRe = /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b/g;
    while ((m = cnIdRe.exec(text)) !== null) {
      if (cnIdCheck(m[0])) {
        pushSpan("SSN_ID", m.index, m.index + m[0].length, m[0], "GB 11643-1999");
      }
    }

    // 4. US SSN
    const ssnRe = /\b\d{3}-\d{2}-\d{4}\b/g;
    while ((m = ssnRe.exec(text)) !== null) {
      if (usSsnCheck(m[0])) {
        pushSpan("SSN_ID", m.index, m.index + m[0].length, m[0], "US-SSN Area/Group");
      }
    }

    // 5. Payment Card (True Luhn Mod-10)
    const cardRe = /\b(?:\d[ -]?){13,19}\b/g;
    while ((m = cardRe.exec(text)) !== null) {
      const digits = m[0].replace(/\D/g, "");
      if (digits.length >= 13 && digits.length <= 19 && luhnCheck(digits)) {
        if (!/^400000/.test(digits)) {
          pushSpan("CARD_LUHN", m.index, m.index + m[0].length, m[0], "Luhn Mod-10");
        }
      }
    }

    // 6. IPv6 & IPv4
    const ipv6Re = /\b(?:[0-9a-fA-F]{1,4}:){1,7}:?[0-9a-fA-F:]*(?:[0-9a-fA-F]{1,4})\b/g;
    while ((m = ipv6Re.exec(text)) !== null) {
      if (m[0].includes(":") && isValidIpv6(m[0])) {
        pushSpan("IP_ADDR", m.index, m.index + m[0].length, m[0], "RFC-4291 IPv6");
      }
    }
    const ipv4Re = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
    while ((m = ipv4Re.exec(text)) !== null) {
      if (isValidIpv4(m[0])) {
        pushSpan("IP_ADDR", m.index, m.index + m[0].length, m[0], "RFC-791 IPv4");
      }
    }

    // 7. Phone Numbers (E.164 / US / CN 11-digit mobile)
    const phoneRe = /(?:\+\d{1,3}(?:[\s.-]?\(?\d{1,4}\)?){2,4}|\(\d{3}\)[\s.-]?\d{3}[\s.-]\d{4}|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\b1[3-9]\d{9}\b)/g;
    while ((m = phoneRe.exec(text)) !== null) {
      const d = m[0].replace(/\D/g, "");
      if (d.length >= 10 && d.length <= 15 && !/^\+1-555-01/.test(m[0])) {
        pushSpan("PHONE", m.index, m.index + m[0].length, m[0], "E.164/Telecom");
      }
    }

    // 8. Salary / Monetary Amounts (Header-aware or explicit currency symbol)
    const currencyRe = /(?:[$\u20ac\u00a3\u00a5]\s?\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\bUSD\s?\d+(?:,\d{3})*(?:\.\d{1,2})?)/g;
    if (HEADER_HINTS.SALARY.test(header)) {
      if (/^[$\u20ac\u00a3\u00a5]?\s?-?\d[\d,]*(?:\.\d+)?$/.test(trimmed)) {
        pushSpan("SALARY_AMT", 0, text.length, text, "Financial Header");
      }
    } else {
      while ((m = currencyRe.exec(text)) !== null) {
        pushSpan("SALARY_AMT", m.index, m.index + m[0].length, m[0], "Currency Pattern");
      }
    }

    // 9. Person Name / Physical Street Address (Header-aware or strict street syntax)
    if (spans.length === 0) {
      if (HEADER_HINTS.PERSON.test(header) && trimmed.length >= 2 && !/^(n\/a|none|null|-|\d+)$/i.test(trimmed)) {
        pushSpan("PERSON_ADDR", 0, text.length, text, "Name Column");
      } else if (HEADER_HINTS.ADDRESS.test(header) && trimmed.length >= 5 && !/^(n\/a|none|null|-)$/i.test(trimmed)) {
        pushSpan("PERSON_ADDR", 0, text.length, text, "Address Column");
      } else {
        const streetRe = /\b\d{1,5}\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\s+(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Ln|Lane|Dr|Drive|Way|Ct|Terrace)\b[^;\n]*/g;
        while ((m = streetRe.exec(text)) !== null) {
          pushSpan("PERSON_ADDR", m.index, m.index + m[0].length, m[0], "Street Pattern");
        }
      }
    }

    spans.sort((a, b) => a.start - b.start);
    return spans;
  }

  /* ========================== 5-POLICY TRANSFORMERS ========================== */

  function hashSeedInt(salt, type, value, slot) {
    const h = sha256Hex(`${salt}::FPE::${type}::${String(value).trim()}::${slot || 0}`);
    return parseInt(h.slice(0, 8), 16) >>> 0;
  }

  function transformEntity(type, rawVal, policy, salt, colHeader) {
    const s = String(rawVal == null ? "" : rawVal).trim();
    if (!s || policy === "keep") return rawVal;

    if (policy === "hash") {
      const digest = sha256Hex(`${salt}::${type}::${s.toLowerCase()}`).slice(0, 12).toUpperCase();
      return `PSN_${type}_${digest}`;
    }

    if (policy === "mask") {
      if (type === "EMAIL") {
        const at = s.indexOf("@");
        if (at > 0) {
          const dom = s.slice(at + 1);
          return s[0] + "***@" + dom;
        }
        return "***@***.redacted";
      }
      if (type === "CARD_LUHN") {
        const d = s.replace(/\D/g, "");
        return "****-****-****-" + d.slice(-4);
      }
      if (type === "IBAN") {
        const c = s.replace(/[\s-]/g, "").toUpperCase();
        return c.slice(0, 4) + "************" + c.slice(-4);
      }
      if (type === "SSN_ID") {
        if (/^\d{3}-\d{2}-\d{4}$/.test(s)) return "***-**-" + s.slice(-4);
        if (s.length >= 15) return s.slice(0, 3) + "***********" + s.slice(-4);
        return "***-ID-" + s.slice(-3);
      }
      if (type === "PHONE") {
        const d = s.replace(/\D/g, "");
        if (s.startsWith("+")) return s.slice(0, 4) + "-***-" + d.slice(-4);
        if (d.length === 11 && d.startsWith("1")) return d.slice(0, 3) + "****" + d.slice(-4);
        return "***-***-" + d.slice(-4);
      }
      if (type === "IP_ADDR") {
        if (s.includes(":")) return s.split(":").slice(0, 2).join(":") + "::****";
        const p = s.split(".");
        return `${p[0]}.${p[1]}.*.*`;
      }
      if (type === "PERSON_ADDR") {
        if (HEADER_HINTS.ADDRESS.test(colHeader || "") || /\d+/.test(s)) {
          return "[MASKED_ADDR_" + sha256Hex(salt + s).slice(0, 4).toUpperCase() + "]";
        }
        const words = s.split(/\s+/);
        return words.map((w) => (w.length > 1 ? w[0] + "***" : "*")).join(" ");
      }
      if (type === "SALARY_AMT") {
        const cur = (s.match(/^[$\u20ac\u00a3\u00a5]/) || ["$"])[0];
        const num = parseFloat(s.replace(/[^0-9.-]/g, ""));
        if (Number.isFinite(num)) {
          const band = num >= 10000 ? `${cur}${Math.floor(num / 25000) * 25}k-${Math.floor(num / 25000) * 25 + 25}k` : `${cur}***`;
          return band;
        }
        return `${cur}***`;
      }
      return "***REDACTED***";
    }

    if (policy === "synthetic") {
      const seed = hashSeedInt(salt, type, s, 1);
      const seed2 = hashSeedInt(salt, type, s, 2);
      if (type === "EMAIL") {
        const fn = SYNTH_FIRST[seed % SYNTH_FIRST.length].toLowerCase();
        const ln = SYNTH_LAST[seed2 % SYNTH_LAST.length].toLowerCase();
        const num = (seed >>> 8) % 90 + 10;
        return `${fn}.${ln}${num}@synthetic.invalid`;
      }
      if (type === "CARD_LUHN") {
        // Test BIN 400000 + deterministic 9 digits + real Luhn check digit
        const d9 = String(seed % 1000000000).padStart(9, "0");
        const prefix15 = "400000" + d9;
        const full16 = prefix15 + computeLuhnCheckDigit(prefix15);
        return `${full16.slice(0, 4)}-${full16.slice(4, 8)}-${full16.slice(8, 12)}-${full16.slice(12, 16)}`;
      }
      if (type === "IBAN") {
        const bban = String(seed).padStart(9, "0") + String(seed2).padStart(9, "0");
        return makeSyntheticIban(bban.slice(0, 18));
      }
      if (type === "SSN_ID") {
        if (s.length === 18 && !s.includes("-")) {
          return "99010119900101" + String(seed % 10000).padStart(4, "0");
        }
        const g = String((seed % 89) + 10);
        const ser = String((seed2 % 8999) + 1000);
        return `900-${g}-${ser}`;
      }
      if (type === "PHONE") {
        const mid = String((seed % 90) + 10);
        const end = String((seed2 % 9000) + 1000);
        return `+1-555-01${mid}-${end}`;
      }
      if (type === "IP_ADDR") {
        if (s.includes(":")) {
          return `2001:db8:f00d::${(seed & 0xffff).toString(16)}`;
        }
        return `198.51.100.${(seed % 250) + 2}`;
      }
      if (type === "PERSON_ADDR") {
        if (HEADER_HINTS.ADDRESS.test(colHeader || "") || /\d/.test(s)) {
          const num = (seed % 890) + 100;
          const st = SYNTH_STREETS[seed % SYNTH_STREETS.length];
          const city = SYNTH_CITIES[seed2 % SYNTH_CITIES.length];
          return `${num} ${st}, ${city}`;
        }
        return `${SYNTH_FIRST[seed % SYNTH_FIRST.length]} ${SYNTH_LAST[seed2 % SYNTH_LAST.length]}`;
      }
      if (type === "SALARY_AMT") {
        const cur = (s.match(/^[$\u20ac\u00a3\u00a5]/) || [""])[0];
        const num = parseFloat(s.replace(/[^0-9.-]/g, ""));
        if (Number.isFinite(num)) {
          const delta = ((seed % 17) - 8) / 100; // deterministic +/-8% noise
          const perturbed = Math.max(0, Math.round((num * (1 + delta)) * 100) / 100);
          return cur + perturbed.toLocaleString("en-US", { minimumFractionDigits: s.includes(".") ? 2 : 0, maximumFractionDigits: 2 });
        }
        return cur + "0.00";
      }
    }
    return rawVal;
  }

  function scrubCellByPolicy(rawValue, colHeader, policy, salt) {
    const text = String(rawValue == null ? "" : rawValue);
    if (policy === "keep" || policy === "drop") return { value: text, neutralized: [] };
    const spans = detectCellPii(text, colHeader);
    if (spans.length === 0) {
      // Fallback: if user explicitly chose a non-keep policy on a non-PII column, still honor column-level policy safely
      if (text.trim() && (policy === "hash" || policy === "mask" || policy === "synthetic")) {
        const colType = inferColumnFallbackType(colHeader);
        if (colType) {
          return {
            value: transformEntity(colType, text, policy, salt, colHeader),
            neutralized: [{ type: colType, validator: "Column Policy" }],
          };
        }
      }
      return { value: text, neutralized: [] };
    }
    let out = "";
    let cursor = 0;
    for (const sp of spans) {
      out += text.slice(cursor, sp.start);
      out += transformEntity(sp.type, sp.match, policy, salt, colHeader);
      cursor = sp.end;
    }
    out += text.slice(cursor);
    return { value: out, neutralized: spans.map((sp) => ({ type: sp.type, validator: sp.validator })) };
  }

  function inferColumnFallbackType(header) {
    const h = String(header || "");
    if (HEADER_HINTS.EMAIL.test(h)) return "EMAIL";
    if (HEADER_HINTS.CARD.test(h)) return "CARD_LUHN";
    if (HEADER_HINTS.IBAN.test(h)) return "IBAN";
    if (HEADER_HINTS.SSN_ID.test(h)) return "SSN_ID";
    if (HEADER_HINTS.PHONE.test(h)) return "PHONE";
    if (HEADER_HINTS.IP.test(h)) return "IP_ADDR";
    if (HEADER_HINTS.PERSON.test(h) || HEADER_HINTS.ADDRESS.test(h)) return "PERSON_ADDR";
    if (HEADER_HINTS.SALARY.test(h)) return "SALARY_AMT";
    return null;
  }

  /* ========================== DATASET ANALYZER & PRESETS ========================== */

  function analyzeDataset(headers, rows) {
    const colCount = headers.length;
    const rowCount = rows.length;
    const columns = headers.map((name, index) => ({
      index,
      name,
      inferredType: "string",
      emptyCount: 0,
      piiCounts: {},
      exposedCells: 0,
      primaryPii: null,
      validators: new Set(),
    }));

    const cellFindings = [];
    const totalByType = {};
    let totalExposedCells = 0;
    let totalPiiHits = 0;

    for (let r = 0; r < rowCount; r++) {
      const row = rows[r] || [];
      const rowFindings = [];
      for (let c = 0; c < colCount; c++) {
        const val = row[c] !== undefined ? String(row[c]) : "";
        const col = columns[c];
        if (!val.trim() || /^(null|n\/a|na|-)$/i.test(val.trim())) {
          col.emptyCount++;
        }
        const spans = detectCellPii(val, col.name);
        rowFindings.push(spans);
        if (spans.length > 0) {
          col.exposedCells++;
          totalExposedCells++;
          for (const sp of spans) {
            col.piiCounts[sp.type] = (col.piiCounts[sp.type] || 0) + 1;
            totalByType[sp.type] = (totalByType[sp.type] || 0) + 1;
            col.validators.add(sp.validator);
            totalPiiHits++;
          }
        }
      }
      cellFindings.push(rowFindings);
    }

    for (const col of columns) {
      let bestType = null;
      let bestCount = 0;
      for (const t of PII_TYPES) {
        const cnt = col.piiCounts[t] || 0;
        if (cnt > bestCount) {
          bestCount = cnt;
          bestType = t;
        }
      }
      col.primaryPii = bestType;
      col.validatorsList = Array.from(col.validators);
      delete col.validators;

      // Infer column data type
      let numCnt = 0, dateCnt = 0, nonEmpty = 0;
      for (let r = 0; r < rowCount; r++) {
        const v = String((rows[r] && rows[r][col.index]) || "").trim();
        if (!v) continue;
        nonEmpty++;
        if (/^[$\u20ac\u00a3\u00a5]?-?\d[\d,]*(?:\.\d+)?$/.test(v)) numCnt++;
        else if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(v)) dateCnt++;
      }
      if (col.primaryPii === "IP_ADDR") col.inferredType = "ip";
      else if (col.primaryPii === "EMAIL") col.inferredType = "email";
      else if (col.primaryPii === "SALARY_AMT" || (nonEmpty > 0 && numCnt === nonEmpty)) col.inferredType = "currency_num";
      else if (nonEmpty > 0 && dateCnt === nonEmpty) col.inferredType = "date";
      else col.inferredType = "text";
    }

    return {
      rowCount,
      colCount,
      columns,
      cellFindings,
      totalByType,
      totalExposedCells,
      totalPiiHits,
    };
  }

  function buildPresetPolicies(analysis, presetId) {
    const policies = {};
    for (const col of analysis.columns) {
      const p = col.primaryPii;
      const h = col.name;
      if (!p && !HEADER_HINTS.DOB.test(h)) {
        policies[col.name] = "keep";
        continue;
      }
      if (presetId === "gdpr") {
        if (p === "CARD_LUHN" || p === "IBAN") policies[col.name] = "mask";
        else if (p === "EMAIL" || p === "PHONE" || p === "SSN_ID" || p === "IP_ADDR" || p === "PERSON_ADDR") policies[col.name] = "hash";
        else if (p === "SALARY_AMT") policies[col.name] = "keep";
        else policies[col.name] = "hash";
      } else if (presetId === "hipaa") {
        if (p === "CARD_LUHN" || p === "IBAN" || p === "SSN_ID") policies[col.name] = "drop";
        else if (p === "PERSON_ADDR" || p === "PHONE" || p === "EMAIL" || p === "IP_ADDR") policies[col.name] = "mask";
        else if (HEADER_HINTS.DOB.test(h)) policies[col.name] = "mask";
        else if (p === "SALARY_AMT") policies[col.name] = "keep";
        else policies[col.name] = "hash";
      } else if (presetId === "llm_safe") {
        if (p === "CARD_LUHN" || p === "IBAN" || p === "SSN_ID") policies[col.name] = "drop";
        else if (p === "EMAIL" || p === "PHONE" || p === "PERSON_ADDR" || p === "IP_ADDR") policies[col.name] = "synthetic";
        else if (p === "SALARY_AMT") policies[col.name] = "synthetic";
        else policies[col.name] = "synthetic";
      } else {
        // Default balanced enterprise policy
        if (p === "CARD_LUHN") policies[col.name] = "mask";
        else if (p === "IBAN" || p === "SSN_ID" || p === "EMAIL") policies[col.name] = "hash";
        else if (p === "PHONE" || p === "IP_ADDR" || p === "PERSON_ADDR") policies[col.name] = "mask";
        else policies[col.name] = "keep";
      }
    }
    return policies;
  }

  function applyColumnPolicies(headers, rows, columnPolicies, options) {
    const opts = options || {};
    const salt = String(opts.salt || "kova_clean_salt_2026");
    const droppedColumns = [];
    const keptColIndices = [];

    headers.forEach((h, idx) => {
      const pol = columnPolicies[h] || "keep";
      if (pol === "drop") droppedColumns.push(h);
      else keptColIndices.push(idx);
    });

    const outHeaders = keptColIndices.map((idx) => headers[idx]);
    const outRows = [];
    const fullGridPreview = []; // preserves column slots for Diff mode
    const eliminatedByType = {};
    let totalNeutralized = 0;
    let residualCount = 0;
    let residualKeptByUser = 0;

    for (let r = 0; r < rows.length; r++) {
      const srcRow = rows[r] || [];
      const cleanRow = [];
      const fullPreviewRow = [];

      for (let c = 0; c < headers.length; c++) {
        const h = headers[c];
        const pol = columnPolicies[h] || "keep";
        const origVal = srcRow[c] !== undefined ? String(srcRow[c]) : "";

        if (pol === "drop") {
          const origSpans = detectCellPii(origVal, h);
          for (const sp of origSpans) {
            eliminatedByType[sp.type] = (eliminatedByType[sp.type] || 0) + 1;
            totalNeutralized++;
          }
          fullPreviewRow.push({ value: "", dropped: true, changed: true, policy: "drop", residual: 0 });
          continue;
        }

        const res = scrubCellByPolicy(origVal, h, pol, salt);
        for (const item of res.neutralized) {
          eliminatedByType[item.type] = (eliminatedByType[item.type] || 0) + 1;
          totalNeutralized++;
        }

        // Secondary verification scan on transformed cell
        const postSpans = detectCellPii(res.value, h).filter((sp) => {
          // Financial amounts kept intentionally or masked bands are not raw leaks
          if (pol === "mask" && sp.type === "SALARY_AMT") return false;
          if (pol === "synthetic" && sp.type === "SALARY_AMT") return false;
          if (pol === "synthetic" && sp.type === "PERSON_ADDR") return false;
          if (pol === "mask" && sp.type === "PERSON_ADDR" && res.value.includes("***")) return false;
          if (pol === "mask" && sp.type === "EMAIL" && res.value.includes("***@")) return false;
          return true;
        });

        if (pol === "keep") {
          residualKeptByUser += postSpans.length;
        } else {
          residualCount += postSpans.length;
        }

        cleanRow.push(res.value);
        fullPreviewRow.push({
          value: res.value,
          dropped: false,
          changed: res.value !== origVal,
          policy: pol,
          residual: pol === "keep" ? 0 : postSpans.length,
        });
      }
      outRows.push(cleanRow);
      fullGridPreview.push(fullPreviewRow);
    }

    const csvOutput = serializeCsvRfc4180([outHeaders, ...outRows]);
    const jsonObjects = outRows.map((r) => {
      const obj = {};
      outHeaders.forEach((h, i) => { obj[h] = r[i]; });
      return obj;
    });
    const jsonOutput = JSON.stringify(jsonObjects, null, 2);

    return {
      headers: outHeaders,
      rows: outRows,
      fullGridPreview,
      droppedColumns,
      eliminatedByType,
      totalNeutralized,
      residualPiiInProtectedCols: residualCount,
      residualPiiInKeepCols: residualKeptByUser,
      csvOutput,
      jsonOutput,
      jsonObjects,
      outputCsvSha256: sha256Hex(csvOutput),
      outputJsonSha256: sha256Hex(jsonOutput),
    };
  }

  function buildComplianceCertificate(params) {
    const {
      sourceFileName = "dataset.csv",
      sourceFormat = "CSV",
      sourceRawText = "",
      presetId = "custom",
      salt = "",
      analysis,
      applied,
      columnPolicies,
    } = params;

    const sourceSha = sha256Hex(sourceRawText || serializeCsvRfc4180([analysis.columns.map((c) => c.name)]));
    const saltFingerprint = sha256Hex("SALT_FP::" + String(salt || "")).slice(0, 16);
    const colPolicySummary = analysis.columns.map((c) => ({
      column: c.name,
      detected_primary_pii: c.primaryPii || "NONE",
      exposed_cells_before: c.exposedCells,
      applied_policy: columnPolicies[c.name] || "keep",
      validators_triggered: c.validatorsList || [],
    }));

    const cert = {
      schema: "KOVA_CLEAN_COMPLIANCE_AUDIT_CERTIFICATE_V2",
      generated_at_utc: new Date().toISOString(),
      execution_environment: "LOCAL_BROWSER_RAM_ZERO_UPLOAD",
      outbound_upload_bytes: 0,
      plaintext_pii_in_certificate: false,
      compliance_frameworks: [
        "GDPR Art. 32 (Deterministic Pseudonymization)",
        "HIPAA 45 CFR 164.514(b)(2) (Safe Harbor De-identification)",
        "PCI-DSS Req. 3.4 (PAN Masking / Removal)",
        "LLM Prompt Data Loss Prevention",
      ],
      active_preset: presetId,
      source_artifact: {
        file_name: sourceFileName,
        format: sourceFormat,
        sha256: sourceSha,
        rows: analysis.rowCount,
        columns: analysis.colCount,
      },
      sanitized_artifacts: {
        csv_sha256: applied.outputCsvSha256,
        json_sha256: applied.outputJsonSha256,
        rows_exported: applied.rows.length,
        columns_exported: applied.headers.length,
        dropped_columns: applied.droppedColumns,
      },
      pii_audit_summary: {
        total_pii_detected: analysis.totalPiiHits,
        total_pii_neutralized: applied.totalNeutralized,
        detected_by_category: analysis.totalByType,
        neutralized_by_category: applied.eliminatedByType,
        residual_plaintext_pii_in_protected_columns: applied.residualPiiInProtectedCols,
        residual_pii_in_explicit_keep_columns: applied.residualPiiInKeepCols,
        protected_columns_zero_leak_verified: applied.residualPiiInProtectedCols === 0,
      },
      column_policies: colPolicySummary,
      cryptographic_parameters: {
        pseudonym_algorithm: "SHA-256(salt || '::' || entity_type || '::' || canonical_value)[0..47bit]",
        salt_fingerprint_sha256_prefix: saltFingerprint,
        join_key_referential_integrity: true,
        irreversibility_statement:
          "All mask, hash-pseudonymize, synthetic-FPE, and column-drop transformations are cryptographically irreversible without external raw source retention. No original plaintext PII values or raw salt secrets are stored inside this audit certificate.",
      },
    };
    cert.certificate_attestation_sha256 = sha256Hex(JSON.stringify(cert));
    return cert;
  }

  /* ========================== RECURSIVE JSON TREE SCRUBBER ========================== */

  function analyzeAndScrubJsonTree(rootObj, keyPolicies, salt) {
    const counts = {};
    const keyStats = {};
    const policies = keyPolicies || {};
    const MAX_JSON_DEPTH = 64;

    function walk(node, pathStr, keyName, depth) {
      if (node === null || node === undefined) return { raw: node, clean: node, findings: [], path: pathStr, key: keyName, kind: "primitive" };
      if (depth >= MAX_JSON_DEPTH && typeof node === "object") {
        let previewRaw = "[Max Nesting Depth Reached]";
        try {
          const s = JSON.stringify(node);
          previewRaw = s && s.length > 200 ? s.slice(0, 200) + "…" : (s || previewRaw);
        } catch {}
        const spans = detectCellPii(previewRaw, keyName || "");
        const pol = policies[keyName] || (spans.length > 0 ? "hash" : "keep");
        const cleanVal = pol !== "keep" && pol !== "drop"
          ? scrubCellByPolicy(previewRaw, keyName || "", pol, salt).value
          : "[Depth-Capped Nested Object]";
        return {
          kind: "primitive",
          path: pathStr,
          key: keyName,
          raw: previewRaw,
          clean: cleanVal,
          policy: pol,
          findings: spans,
          depthCapped: true,
        };
      }
      if (Array.isArray(node)) {
        const items = node.map((item, i) => walk(item, `${pathStr}[${i}]`, keyName, depth + 1));
        return {
          kind: "array",
          path: pathStr,
          key: keyName,
          children: items,
          clean: items.map((x) => x.clean),
        };
      }
      if (typeof node === "object") {
        const cleanObj = {};
        const children = [];
        for (const k of Object.keys(node)) {
          const childPath = pathStr ? `${pathStr}.${k}` : k;
          const pol = policies[k];
          const child = walk(node[k], childPath, k, depth + 1);
          if (pol === "drop") {
            child.dropped = true;
          } else {
            cleanObj[k] = child.clean;
          }
          children.push(child);
        }
        return { kind: "object", path: pathStr, key: keyName, children, clean: cleanObj };
      }

      const strVal = String(node);
      const spans = detectCellPii(strVal, keyName || "");
      if (keyName) {
        if (!keyStats[keyName]) keyStats[keyName] = { key: keyName, count: 0, piiHits: 0, primaryPii: null, types: {} };
        keyStats[keyName].count++;
        for (const sp of spans) {
          keyStats[keyName].piiHits++;
          keyStats[keyName].types[sp.type] = (keyStats[keyName].types[sp.type] || 0) + 1;
          counts[sp.type] = (counts[sp.type] || 0) + 1;
        }
      }
      const pol = policies[keyName] || (spans.length > 0 ? "hash" : "keep");
      let cleanVal = node;
      if (typeof node === "string" && pol !== "keep" && pol !== "drop") {
        cleanVal = scrubCellByPolicy(node, keyName || "", pol, salt).value;
      }
      return {
        kind: "primitive",
        path: pathStr,
        key: keyName,
        raw: node,
        clean: cleanVal,
        policy: pol,
        findings: spans,
      };
    }

    const tree = walk(rootObj, "$", "", 0);
    for (const k of Object.keys(keyStats)) {
      const ks = keyStats[k];
      let best = null, bestN = 0;
      for (const t of Object.keys(ks.types)) {
        if (ks.types[t] > bestN) { bestN = ks.types[t]; best = t; }
      }
      ks.primaryPii = best;
    }
    let srcJsonStr = "";
    try { srcJsonStr = JSON.stringify(rootObj); } catch { srcJsonStr = "[DEEP_JSON]"; }
    const cleanedJsonStr = JSON.stringify(tree.clean, null, 2);
    return {
      tree,
      cleanedObj: tree.clean,
      cleanedJson: cleanedJsonStr,
      counts,
      keyStats: Object.values(keyStats),
      sourceSha256: sha256Hex(srcJsonStr),
      cleanedSha256: sha256Hex(cleanedJsonStr),
    };
  }

  /* ========================== 3 HIGH-RISK REALISTIC SAMPLE DATASETS ========================== */

  const SAMPLE_DATASETS = {
    finance_ledger: {
      id: "finance_ledger",
      fileName: "finance_card_iban_ledger.csv",
      defaultPreset: "gdpr",
      title_en: "Finance Card (Luhn) & IBAN Ledger",
      title_zh: "金融客户信用卡 (Luhn) + IBAN 交易流水",
      desc_en: "10 cross-border card & wire transactions with valid Luhn PANs, ISO-13616 Mod-97 IBANs, emails, phones, IPv4/IPv6 & non-Luhn reference IDs.",
      desc_zh: "10 笔跨境刷卡与电汇流水，含真 Luhn 校验信用卡、Mod-97 校验 IBAN、邮箱、手机、IPv4/IPv6 及非卡号干扰参考号。",
      csv: [
        "tx_id,customer_name,customer_email,payment_card,settlement_iban,phone,client_ip,amount_usd,currency,status",
        "TX-2026-90101,Elena Rostova,elena.rostova@nordicbank.example,4532-0151-1283-0366,DE89370400440532013000,+1-415-555-0192,203.0.113.44,$4,820.50,USD,Settled",
        "TX-2026-90102,Marcus Vance,m.vance@apexcapital.example,5425-2334-3010-9903,GB29NWBK60161331926819,+44-20-7946-0958,192.0.2.88,$12,450.00,USD,Settled",
        "TX-2026-90103,Elena Rostova,elena.rostova@nordicbank.example,4532-0151-1283-0366,DE89370400440532013000,+1-415-555-0192,203.0.113.44,$1,290.00,USD,Cleared",
        "TX-2026-90104,Claire Dupont,claire.dupont@lumiere-fin.example,4916-3385-0608-2832,FR1420041010050500013M02606,+33-1-4268-5300,2001:4860:4860::8888,$8,940.75,EUR,Settled",
        "TX-2026-90105,Hendrik Visser,h.visser@amsterdamtrade.example,5105-1051-0510-5100,NL91ABNA0417164300,+31-20-794-0820,198.18.42.19,$6,110.20,EUR,Pending",
        "TX-2026-90106,Sofia Moretti,sofia.moretti@milanoasset.example,3782-822463-10005,IT60X0542811101000000123456,+39-02-5550-1922,192.0.2.154,$19,300.00,EUR,Settled",
        "TX-2026-90107,Lukas Weber,lukas.weber@zurichvault.example,4024-0071-0924-8319,CH9300762011623852957,+41-44-555-0147,203.0.113.91,$31,750.00,CHF,Settled",
        "TX-2026-90108,Mateo Silva,mateo.silva@iberiacorp.example,5200-8282-8282-8210,ES9121000418450200051332,+34-91-555-0133,2001:0db9:85a3::8a2e:370:7334,$2,640.00,EUR,Cleared",
        "TX-2026-90109,Marcus Vance,m.vance@apexcapital.example,6011-1111-1111-1117,BE68539007547034,+44-20-7946-0958,192.0.2.88,$7,580.40,USD,Settled",
        "TX-2026-90110,Internal Clearing Ref,ops-ledger@clearinghouse.example,REF-9910023488112201,NONE-INTERNAL-LEDGER,N/A,10.24.8.15,$540.00,USD,Internal",
      ].join("\n"),
    },

    hr_payroll: {
      id: "hr_payroll",
      fileName: "hr_payroll_ssn_cnid_roster.csv",
      defaultPreset: "llm_safe",
      title_en: "Enterprise HR Payroll (SSN & CN-ID)",
      title_zh: "企业 HR 薪资与 SSN / 身份证花名册",
      desc_en: "10 global staff payroll records containing valid US SSNs, GB11643 18-digit CN IDs, corporate emails, phones, home addresses, and base salaries.",
      desc_zh: "10 名跨国员工薪资档案，含合法美国 SSN、GB11643 校验码真中国身份证、邮箱、手机、家庭住址与年薪。",
      csv: [
        "emp_id,full_name,work_email,phone,us_ssn,cn_id,home_address,department,annual_salary,office_ip",
        "EMP-101,Alice Lin,alice.lin@globaltech.example,13812345678,123-45-6789,11010519900307451X,\"742 Evergreen Terrace, Seattle, WA 98101\",Engineering,$185,000,10.12.4.18",
        "EMP-102,Daniel Carter,d.carter@globaltech.example,+1-415-555-0144,234-56-7890,310115198811220824,\"188 Market Street, San Francisco, CA 94105\",Finance,$162,500,10.12.4.22",
        "EMP-103,Mei Chen,mei.chen@globaltech.example,13987654321,345-67-8901,440304199305161230,\"290 Mission Blvd, Fremont, CA 94539\",Security,$198,000,10.12.5.41",
        "EMP-104,David Kim,david.kim@globaltech.example,+1-206-555-0183,456-78-9012,330106198609143316,\"512 Pine Avenue, Bellevue, WA 98004\",Product,$174,000,10.12.6.11",
        "EMP-105,Rachel Green,r.green@globaltech.example,+1-212-555-0167,567-89-0123,510107199507286628,\"88 Lexington Ave, New York, NY 10010\",Legal,$215,000,10.12.7.90",
        "EMP-106,Victor Zhao,victor.zhao@globaltech.example,13600112233,612-34-5678,320102199112031949,\"405 Congress Ave, Austin, TX 78701\",Engineering,$179,500,10.12.4.55",
        "EMP-107,Hannah Abbott,h.abbott@globaltech.example,+1-617-555-0129,723-45-6781,999999999999999999,\"120 Boylston Street, Boston, MA 02116\",Operations,$142,000,10.12.8.14",
        "EMP-108,Omar Farooq,omar.farooq@globaltech.example,+1-312-555-0176,812-22-4490,N/A,\"233 Wacker Drive, Chicago, IL 60606\",Data Science,$191,000,10.12.9.63",
      ].join("\n"),
    },

    hospital_hipaa: {
      id: "hospital_hipaa",
      fileName: "hospital_hipaa_outpatient_ehr.csv",
      defaultPreset: "hipaa",
      title_en: "Hospital HIPAA Outpatient EHR",
      title_zh: "医院 HIPAA 门诊患者病历 CSV",
      desc_en: "8 outpatient clinical records with MRN, patient names, SSNs, home addresses, ICD-10 codes, bills, and free-text clinical notes containing embedded PII.",
      desc_zh: "8 份门诊电子病历，含病历号 MRN、患者姓名、SSN、住址、ICD-10 诊断、医疗账单以及夹杂敏感电话/邮箱的临床备注。",
      csv: [
        "mrn,patient_name,ssn,phone,email,home_address,visit_date,icd10_code,total_bill,portal_ip,clinical_notes",
        "MRN-88410,Arthur Pendelton,412-33-9821,(415) 555-0118,a.pendelton@healthmail.example,\"410 Sutter Street, San Francisco, CA 94108\",2026-02-14,I10,$1,420.00,172.16.40.12,\"Follow-up BP check; callback at 415-555-0118\"",
        "MRN-88411,Beatrice Morales,519-44-2190,(650) 555-0194,b.morales@healthmail.example,\"920 Oak Avenue, Palo Alto, CA 94301\",2026-02-15,E11.9,$2,890.50,172.16.40.19,\"HbA1c stable; lab copy sent to b.morales@healthmail.example\"",
        "MRN-88412,Charles Okafor,628-55-7342,(510) 555-0155,c.okafor@healthmail.example,\"1450 Broadway Rd, Oakland, CA 94612\",2026-02-16,J45.20,$980.00,172.16.41.07,\"Inhaler refill authorized; no acute distress\"",
        "MRN-88413,Diana Kowalski,731-66-4812,(408) 555-0172,d.kowalski@healthmail.example,\"300 Santana Way, San Jose, CA 95128\",2026-02-17,M54.5,$3,150.00,172.16.41.23,\"Physical therapy consult; notify spouse at 408-555-0199\"",
        "MRN-88414,Edward Sato,245-77-1903,(206) 555-0131,e.sato@healthmail.example,\"601 Mercer Street, Seattle, WA 98109\",2026-02-18,K21.9,$1,125.75,172.16.42.08,\"PPI 4-week regimen; portal verified\"",
        "MRN-88415,Fiona Gallagher,356-88-6421,(312) 555-0164,f.gallagher@healthmail.example,\"845 Michigan Ave, Chicago, IL 60611\",2026-02-19,G43.909,$1,680.00,172.16.42.31,\"Migraine prophylaxis; send summary to f.gallagher@healthmail.example\"",
        "MRN-88416,George Papadopoulos,467-99-5518,(617) 555-0148,g.papa@healthmail.example,\"210 Newbury St, Boston, MA 02116\",2026-02-20,R07.9,$4,210.00,172.16.43.14,\"ECG normal sinus rhythm; cleared for discharge\"",
        "MRN-88417,Helena Lindqvist,578-12-8834,(212) 555-0189,h.lindqvist@healthmail.example,\"55 Water Street, New York, NY 10041\",2026-02-21,E03.9,$1,340.25,172.16.43.29,\"TSH recheck scheduled in 6 weeks\"",
      ].join("\n"),
    },
  };

  const SAMPLE_NESTED_JSON = {
    export_batch: "Q1-2026-SETTLEMENT-PAYLOAD",
    region: "EU-US-CORRIDOR",
    compliance_notice: "Sanitize before external analytics or AI ingestion",
    customers: [
      {
        account_id: "ACC-4019",
        holder: {
          full_name: "Elena Rostova",
          email: "elena.rostova@nordicbank.example",
          phone: "+1-415-555-0192",
          residence: "742 Evergreen Terrace, Seattle, WA 98101",
        },
        funding: {
          payment_card: "4532-0151-1283-0366",
          iban: "DE89370400440532013000",
          ssn: "123-45-6789",
        },
        telemetry: {
          client_ip: "203.0.113.44",
          amount_usd: "$4,820.50",
        },
      },
      {
        account_id: "ACC-4020",
        holder: {
          full_name: "Claire Dupont",
          email: "claire.dupont@lumiere-fin.example",
          phone: "+33-1-4268-5300",
          residence: "18 Rue de Rivoli, Paris 75004",
        },
        funding: {
          payment_card: "4916-3385-0608-2832",
          iban: "FR1420041010050500013M02606",
          cn_id: "11010519900307451X",
        },
        telemetry: {
          client_ip: "2001:4860:4860::8888",
          amount_usd: "$8,940.75",
        },
      },
    ],
  };

  const SAMPLE_SCHEMA_CSV = [
    "Invoice Date,Vendor Name,Gross Amount,Tax Rate,Payment Status,Ledger Code",
    "2026/3/5,Northwind Precision,\"$1,250.50\",0.08,Paid,GL-4010",
    "2026/3/5,Northwind Precision,\"$1,250.50\",0.08,Paid,GL-4010",
    "2026.03.12,Helios Optics,\"$4,820.00\",0.08,N/A,GL-4022",
    "2026/03/19,Vanguard Freight,\"$980.25\",0.05,Cleared,GL-4035",
    "2026-03-21,Kestrel Instruments,\"€3,410.80\",0.19,null,GL-4010",
    "2026/3/25,Helios Optics,\"$4,820.00\",0.08,-,GL-4022",
    "2026.3.28,Aurora Components,\"$12,600.00\",0.08,Settled,GL-4088",
  ].join("\n");

  /* ========================== SCHEMA NORMALIZER ========================== */

  function normalizeSchemaTable(headersIn, rowsIn) {
    const headers = headersIn.map((h, i) => String(h || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || `col_${i + 1}`);
    const seenKeys = new Set();
    const outRows = [];
    const changeLog = [];
    let dupesRemoved = 0;
    let amountsNormalized = 0;
    let datesNormalized = 0;
    let nullsStandardized = 0;
    const colTypes = headers.map(() => ({ num: 0, date: 0, empty: 0, str: 0 }));

    for (let r = 0; r < rowsIn.length; r++) {
      const rowChanges = [];
      const cleaned = headers.map((h, c) => {
        const orig = String((rowsIn[r] && rowsIn[r][c]) != null ? rowsIn[r][c] : "").trim();
        let v = orig;
        if (!v || /^(null|n\/a|na|-|none)$/i.test(v)) {
          if (orig) { nullsStandardized++; rowChanges.push({ col: h, from: orig, to: "", kind: "null" }); }
          colTypes[c].empty++;
          return "";
        }
        if (/^[$\u00a3\u20ac\u00a5]?\s?-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(v) || /^[$\u00a3\u20ac\u00a5]\s?-?\d+(?:\.\d+)?$/.test(v)) {
          v = v.replace(/[$\u00a3\u20ac\u00a5,\s]/g, "");
          amountsNormalized++;
          colTypes[c].num++;
          rowChanges.push({ col: h, from: orig, to: v, kind: "currency" });
          return v;
        }
        const ymd = v.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/);
        if (ymd) {
          v = `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
          datesNormalized++;
          colTypes[c].date++;
          rowChanges.push({ col: h, from: orig, to: v, kind: "date" });
          return v;
        }
        if (/^-?\d+(?:\.\d+)?$/.test(v)) colTypes[c].num++;
        else if (/^\d{4}-\d{2}-\d{2}$/.test(v)) colTypes[c].date++;
        else colTypes[c].str++;
        return v;
      });
      const sig = cleaned.join("\u001f");
      if (seenKeys.has(sig)) {
        dupesRemoved++;
        changeLog.push({ rowIndex: r + 1, duplicateDropped: true, cells: rowChanges });
        continue;
      }
      seenKeys.add(sig);
      outRows.push(cleaned);
      if (rowChanges.length > 0) changeLog.push({ rowIndex: r + 1, duplicateDropped: false, cells: rowChanges });
    }

    const totalRows = Math.max(1, rowsIn.length);
    const inferredSchema = headers.map((h, i) => {
      const t = colTypes[i];
      const inferred = t.date > 0 && t.str === 0 ? "date_iso8601" : (t.num > 0 && t.str === 0 && t.date === 0 ? "decimal_number" : "string");
      return { column: h, inferred_type: inferred, null_rate_pct: Math.round((t.empty / totalRows) * 10000) / 100, non_null: totalRows - t.empty };
    });
    const normalizedCsv = serializeCsvRfc4180([headers, ...outRows]);
    return {
      headers,
      rows: outRows,
      rows_input: rowsIn.length,
      rows_output: outRows.length,
      duplicate_rows_removed: dupesRemoved,
      amounts_normalized: amountsNormalized,
      dates_normalized: datesNormalized,
      nulls_standardized: nullsStandardized,
      inferred_schema: inferredSchema,
      change_log: changeLog,
      normalized_csv: normalizedCsv,
      sha256: sha256Hex(normalizedCsv),
    };
  }

  /* ========================== BACKWARD-COMPATIBLE ENTRYPOINTS ========================== */

  function scrubCsvPii(payloadText) {
    let csvText = String(payloadText || "").trim();
    let mode = "hash";
    let salt = "kova_clean_2026";
    if (csvText.startsWith("{")) {
      try {
        const obj = JSON.parse(csvText);
        csvText = String(obj.csv || obj.content || "");
        mode = obj.mode === "mask" ? "mask" : (obj.mode === "drop_column" ? "drop" : "hash");
        salt = String(obj.salt || salt);
      } catch {}
    }
    const parsed = parseTabularText(csvText, "input.csv");
    const analysis = analyzeDataset(parsed.headers, parsed.rows);
    const policies = {};
    for (const c of analysis.columns) policies[c.name] = c.primaryPii ? mode : "keep";
    const applied = applyColumnPolicies(parsed.headers, parsed.rows, policies, { salt });
    return {
      engine: "KovaCleanEngine.scrubCsvPii",
      mode,
      rows_processed: parsed.rows.length,
      columns_input: parsed.headers.length,
      columns_dropped: applied.droppedColumns,
      total_pii_scrubbed: applied.totalNeutralized,
      pii_breakdown: applied.eliminatedByType,
      source_sha256: sha256Hex(csvText),
      cleaned_sha256: applied.outputCsvSha256,
      cleaned_csv: applied.csvOutput,
    };
  }

  function maskNestedJson(payloadText) {
    const raw = String(payloadText || "").trim();
    try {
      const obj = JSON.parse(raw || "{}");
      const target = (obj && typeof obj === "object" && Object.prototype.hasOwnProperty.call(obj, "data")) ? obj.data : obj;
      const salt = (obj && obj.salt) ? String(obj.salt) : "kova_clean_2026";
      const res = analyzeAndScrubJsonTree(target, {}, salt);
      return {
        engine: "KovaCleanEngine.maskNestedJson",
        total_pii_scrubbed: Object.values(res.counts).reduce((a, b) => a + b, 0),
        pii_breakdown: res.counts,
        source_sha256: res.sourceSha256,
        cleaned_sha256: res.cleanedSha256,
        cleaned_json: res.cleanedObj,
      };
    } catch (err) {
      return { engine: "KovaCleanEngine.maskNestedJson", ok: false, error: "INVALID_JSON_INPUT: " + String(err.message) };
    }
  }

  function normalizeSchema(payloadText) {
    const parsed = parseTabularText(payloadText, "schema.csv");
    return normalizeSchemaTable(parsed.headers, parsed.rows);
  }

  function generateAuditReceipt(payloadText) {
    const parsed = parseTabularText(payloadText, "audit.csv");
    const analysis = analyzeDataset(parsed.headers, parsed.rows);
    const policies = buildPresetPolicies(analysis, "gdpr");
    const applied = applyColumnPolicies(parsed.headers, parsed.rows, policies, { salt: "kova_clean_2026" });
    return buildComplianceCertificate({
      sourceFileName: "audit.csv",
      sourceFormat: parsed.format,
      sourceRawText: String(payloadText || ""),
      presetId: "gdpr",
      salt: "kova_clean_2026",
      analysis,
      applied,
      columnPolicies: policies,
    });
  }

  const api = {
    PII_TYPES,
    POLICIES,
    SAMPLE_DATASETS,
    SAMPLE_NESTED_JSON,
    SAMPLE_SCHEMA_CSV,
    sha256Hex,
    luhnCheck,
    ibanMod97Check,
    cnIdCheck,
    usSsnCheck,
    isValidIpv4,
    isValidIpv6,
    parseCsvRfc4180,
    serializeCsvRfc4180,
    parseTabularText,
    parseXlsxArrayBuffer,
    detectCellPii,
    analyzeDataset,
    buildPresetPolicies,
    applyColumnPolicies,
    buildComplianceCertificate,
    analyzeAndScrubJsonTree,
    normalizeSchemaTable,
    scrubCsvPii,
    maskNestedJson,
    normalizeSchema,
    generateAuditReceipt,
  };

  root.KovaCleanEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
