/**
 * Kova Diff — Deterministic Offline Legal Redline, OOXML/PDF Parser & SHA-256 Provenance Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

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

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(String(str || ""));
    const s = unescape(encodeURIComponent(String(str || "")));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
    return arr;
  }

  function decodeUtf8(bytes) {
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe && typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-16le").decode(bytes.subarray(2));
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff && typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-16be").decode(bytes.subarray(2));
    }
    const start = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? 3 : 0;
    const view = start ? bytes.subarray(start) : bytes;
    if (typeof TextDecoder !== "undefined") return new TextDecoder("utf-8", { fatal: false }).decode(view);
    let out = "";
    for (let i = 0; i < view.length; i++) out += String.fromCharCode(view[i]);
    return decodeURIComponent(escape(out));
  }

  function sha256Sync(str) {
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

  async function sha256Async(str) {
    try {
      if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
        const dig = await crypto.subtle.digest("SHA-256", utf8Bytes(str));
        return Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
      // deterministic pure-JS fallback
    }
    return sha256Sync(str);
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function decodeXmlEntities(str) {
    return String(str || "")
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }

  function round2(n) {
    return Number.isFinite(Number(n)) ? Math.round(Number(n) * 100) / 100 : 0;
  }

  // =========================================================================
  // Native Stream Decompression (DecompressionStream + Node zlib fallback)
  // =========================================================================
  async function inflateBytes(compressedBytes, format) {
    if (typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      writer.write(compressedBytes);
      writer.close();
      const reader = ds.readable.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const out = new Uint8Array(total);
      let pos = 0;
      for (const ch of chunks) {
        out.set(ch, pos);
        pos += ch.length;
      }
      return out;
    }
    if (typeof require === "function") {
      const zlib = require("zlib");
      return format === "deflate-raw"
        ? new Uint8Array(zlib.inflateRawSync(compressedBytes))
        : new Uint8Array(zlib.inflateSync(compressedBytes));
    }
    throw new Error("DECOMPRESSION_UNAVAILABLE");
  }

  // =========================================================================
  // Native OOXML (.docx) ZIP Binary Parser (Zero Dependencies, 0 File.text())
  // =========================================================================
  function findZipEntries(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const entries = [];
    // Locate End of Central Directory (0x06054b50) scanning backwards from end
    const minOff = Math.max(0, bytes.length - 65557);
    let eocdOff = -1;
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (
        bytes[i] === 0x50 &&
        bytes[i + 1] === 0x4b &&
        bytes[i + 2] === 0x05 &&
        bytes[i + 3] === 0x06
      ) {
        eocdOff = i;
        break;
      }
    }

    if (eocdOff >= 0) {
      const totalEntries = view.getUint16(eocdOff + 10, true);
      const cdOffset = view.getUint32(eocdOff + 16, true);
      let p = cdOffset;
      for (let idx = 0; idx < totalEntries && p + 46 <= bytes.length; idx++) {
        if (view.getUint32(p, true) !== 0x02014b50) break;
        const method = view.getUint16(p + 10, true);
        const compSize = view.getUint32(p + 20, true);
        const uncompSize = view.getUint32(p + 24, true);
        const nameLen = view.getUint16(p + 28, true);
        const extraLen = view.getUint16(p + 30, true);
        const commentLen = view.getUint16(p + 32, true);
        const localOff = view.getUint32(p + 42, true);
        const name = decodeUtf8(bytes.subarray(p + 46, p + 46 + nameLen));
        entries.push({ name, method, compSize, uncompSize, localOff });
        p += 46 + nameLen + extraLen + commentLen;
      }
    }

    // Fallback: sequential Local File Header walk for minimal non-CD zips
    if (!entries.length) {
      let p = 0;
      while (p + 30 <= bytes.length) {
        if (view.getUint32(p, true) !== 0x04034b50) break;
        const method = view.getUint16(p + 8, true);
        const compSize = view.getUint32(p + 18, true);
        const uncompSize = view.getUint32(p + 22, true);
        const nameLen = view.getUint16(p + 26, true);
        const extraLen = view.getUint16(p + 28, true);
        const name = decodeUtf8(bytes.subarray(p + 30, p + 30 + nameLen));
        entries.push({ name, method, compSize, uncompSize, localOff: p });
        p += 30 + nameLen + extraLen + compSize;
      }
    }
    return entries;
  }

  async function extractZipEntryBytes(bytes, entry) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const lo = entry.localOff;
    if (lo + 30 > bytes.length || view.getUint32(lo, true) !== 0x04034b50) {
      throw new Error("INVALID_ZIP_LOCAL_HEADER");
    }
    const nameLen = view.getUint16(lo + 26, true);
    const extraLen = view.getUint16(lo + 28, true);
    const dataStart = lo + 30 + nameLen + extraLen;
    const dataEnd = Math.min(bytes.length, dataStart + entry.compSize);
    const rawSlice = bytes.subarray(dataStart, dataEnd);
    if (entry.method === 0) return rawSlice;
    if (entry.method === 8) return await inflateBytes(rawSlice, "deflate-raw");
    throw new Error("UNSUPPORTED_ZIP_COMPRESSION_" + entry.method);
  }

  function extractTextFromWordXml(xmlStr) {
    // Prefer native browser DOMParser when available for exact OOXML paragraph/table preservation
    if (typeof DOMParser !== "undefined") {
      try {
        const doc = new DOMParser().parseFromString(xmlStr, "application/xml");
        const parserErr = doc.getElementsByTagName("parsererror")[0];
        if (!parserErr) {
          const paras = [];
          const body = doc.getElementsByTagName("w:body")[0] || doc.documentElement;
          const collectParagraph = (pNode) => {
            let buf = "";
            const walk = (node) => {
              if (!node) return;
              const tag = node.nodeName || "";
              if (tag === "w:del" || tag === "w:delText" || tag === "w:instrText") return;
              if (tag === "w:t") {
                buf += node.textContent || "";
                return;
              }
              if (tag === "w:tab") {
                buf += "\t";
                return;
              }
              if (tag === "w:br" || tag === "w:cr") {
                buf += "\n";
                return;
              }
              const children = node.childNodes || [];
              for (let i = 0; i < children.length; i++) walk(children[i]);
            };
            walk(pNode);
            return buf.replace(/[ \t]+\n/g, "\n").trim();
          };
          const walkBody = (container) => {
            const kids = container.childNodes || [];
            for (let i = 0; i < kids.length; i++) {
              const node = kids[i];
              const tag = node.nodeName || "";
              if (tag === "w:p") {
                const line = collectParagraph(node);
                if (line) paras.push(line);
              } else if (tag === "w:tbl") {
                const rows = node.getElementsByTagName("w:tr");
                for (let r = 0; r < rows.length; r++) {
                  const cells = rows[r].getElementsByTagName("w:tc");
                  const cellTexts = [];
                  for (let c = 0; c < cells.length; c++) {
                    const cp = cells[c].getElementsByTagName("w:p");
                    const pieces = [];
                    for (let k = 0; k < cp.length; k++) {
                      const t = collectParagraph(cp[k]);
                      if (t) pieces.push(t);
                    }
                    cellTexts.push(pieces.join(" "));
                  }
                  const rowLine = cellTexts.filter(Boolean).join(" | ");
                  if (rowLine) paras.push(rowLine);
                }
              } else if (tag === "w:sdt" || tag === "w:sdtContent") {
                walkBody(node);
              }
            }
          };
          walkBody(body);
          if (paras.length) return paras.join("\n\n");
        }
      } catch {
        // fallback below
      }
    }

    // Pure-JS deterministic OOXML extractor (Node & fallback)
    const stripped = String(xmlStr || "").replace(/<w:del\b[\s\S]*?<\/w:del>/g, "");
    const pMatches = stripped.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [];
    const paras = [];
    for (const pXml of pMatches) {
      let line = "";
      const tokenRe = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br(?:\s[^>]*)?\/>|<w:cr\s*\/>/g;
      let m;
      while ((m = tokenRe.exec(pXml)) !== null) {
        if (m[1] !== undefined) line += decodeXmlEntities(m[1]);
        else if (m[0].startsWith("<w:tab")) line += "\t";
        else line += "\n";
      }
      const clean = line.replace(/[ \t]+\n/g, "\n").trim();
      if (clean) paras.push(clean);
    }
    return paras.join("\n\n");
  }

  async function parseDocxArrayBuffer(arrayBuffer) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
      throw new Error("INVALID_DOCX_SIGNATURE");
    }
    const entries = findZipEntries(bytes);
    const docEntry = entries.find((e) => e.name.replace(/\\/g, "/").toLowerCase() === "word/document.xml");
    if (!docEntry) throw new Error("DOCX_MISSING_DOCUMENT_XML");
    const xmlBytes = await extractZipEntryBytes(bytes, docEntry);
    const xmlStr = decodeUtf8(xmlBytes);
    const text = extractTextFromWordXml(xmlStr);
    const paragraphs = text ? text.split(/\n{2,}/).filter((x) => x.trim()).length : 0;
    return {
      text,
      format: "DOCX_OOXML",
      bytes: bytes.length,
      entryName: docEntry.name,
      compressionMethod: docEntry.method,
      paragraphsCount: paragraphs,
      warning: text ? null : "EMPTY_DOCX_BODY",
    };
  }

  // =========================================================================
  // Native Lightweight PDF Text Extractor (ArrayBuffer, FlateDecode supported)
  // =========================================================================
  function unescapePdfString(raw) {
    return raw
      .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
  }

  function decodePdfHexString(hex) {
    const clean = hex.replace(/\s+/g, "");
    const padded = clean.length % 2 ? clean + "0" : clean;
    if (padded.startsWith("FEFF") || padded.startsWith("feff")) {
      let out = "";
      for (let i = 4; i < padded.length; i += 4) {
        const code = parseInt(padded.slice(i, i + 4), 16);
        if (code) out += String.fromCharCode(code);
      }
      return out;
    }
    let out = "";
    for (let i = 0; i < padded.length; i += 2) {
      const b = parseInt(padded.slice(i, i + 2), 16);
      if (b >= 32 || b === 9 || b === 10 || b === 13) out += String.fromCharCode(b);
    }
    return out;
  }

  function extractPdfTextFromContent(streamText) {
    const lines = [];
    const btBlocks = streamText.match(/BT[\s\S]*?ET/g) || [streamText];
    for (const block of btBlocks) {
      let cur = "";
      const opRe = /\(((?:\\.|[^\\()])*)\)\s*Tj|\[((?:\\.|[^\]])*)\]\s*TJ|<([0-9A-Fa-f\s]+)>\s*Tj|\b(?:T\*|Td|TD)\b/g;
      let m;
      while ((m = opRe.exec(block)) !== null) {
        if (m[1] !== undefined) {
          cur += unescapePdfString(m[1]);
        } else if (m[2] !== undefined) {
          const innerRe = /\(((?:\\.|[^\\()])*)\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)/g;
          let im;
          while ((im = innerRe.exec(m[2])) !== null) {
            if (im[1] !== undefined) cur += unescapePdfString(im[1]);
            else if (im[2] !== undefined) cur += decodePdfHexString(im[2]);
            else if (Number(im[3]) < -180) cur += " ";
          }
        } else if (m[3] !== undefined) {
          cur += decodePdfHexString(m[3]);
        } else {
          if (cur.trim()) {
            lines.push(cur.trim());
            cur = "";
          }
        }
      }
      if (cur.trim()) lines.push(cur.trim());
    }
    return lines.join("\n");
  }

  async function parsePdfArrayBuffer(arrayBuffer) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    if (bytes.length === 0) throw new Error("EMPTY_PDF_FILE");
    if (bytes.length > 35 * 1024 * 1024) throw new Error("PDF_TOO_LARGE_MAX_35MB");
    let latin = "";
    if (typeof TextDecoder !== "undefined") {
      try {
        latin = new TextDecoder("latin1").decode(bytes);
      } catch {
        const chunks = [];
        for (let i = 0; i < bytes.length; i += 32768) {
          chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 32768)));
        }
        latin = chunks.join("");
      }
    } else {
      const chunks = [];
      for (let i = 0; i < bytes.length; i += 32768) {
        chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 32768)));
      }
      latin = chunks.join("");
    }
    if (!latin.slice(0, 1024).includes("%PDF-")) {
      throw new Error("INVALID_PDF_SIGNATURE");
    }

    const extracted = [];
    const streamRe = /<<([\s\S]{0,600}?)>>\s*stream\r?\n/g;
    let m;
    while ((m = streamRe.exec(latin)) !== null) {
      const dict = m[1];
      const dataStart = m.index + m[0].length;
      const endPos = latin.indexOf("endstream", dataStart);
      if (endPos < 0) break;
      let dataEnd = endPos;
      while (dataEnd > dataStart && (bytes[dataEnd - 1] === 0x0a || bytes[dataEnd - 1] === 0x0d)) dataEnd--;
      const raw = bytes.subarray(dataStart, dataEnd);
      const isFlate = /\/FlateDecode\b/.test(dict);
      let decodedStr = "";
      try {
        if (isFlate) {
          let inflated;
          try {
            inflated = await inflateBytes(raw, "deflate");
          } catch {
            inflated = await inflateBytes(raw, "deflate-raw");
          }
          decodedStr = decodeUtf8(inflated);
        } else if (!/\/DCTDecode|\/JPXDecode|\/CCITTFaxDecode/.test(dict)) {
          decodedStr = latin.slice(dataStart, dataEnd);
        }
      } catch {
        continue;
      }
      if (decodedStr && (decodedStr.includes("Tj") || decodedStr.includes("TJ"))) {
        const piece = extractPdfTextFromContent(decodedStr);
        if (piece.trim()) extracted.push(piece.trim());
      }
    }

    const text = extracted.join("\n\n").trim();
    const paragraphs = text ? text.split(/\n{2,}/).filter((x) => x.trim()).length : 0;
    return {
      text,
      format: "PDF_STREAM",
      bytes: bytes.length,
      paragraphsCount: paragraphs,
      warning: text ? null : "SCANNED_OR_FONT_ENCODED_PDF",
    };
  }

  function extractTextFromHtml(htmlStr) {
    if (typeof DOMParser !== "undefined") {
      try {
        const doc = new DOMParser().parseFromString(htmlStr, "text/html");
        doc.querySelectorAll("script,style,noscript,template").forEach((el) => el.remove());
        const blocks = [];
        const walk = (el) => {
          if (!el) return;
          const tag = (el.tagName || "").toLowerCase();
          if (/^(p|h[1-6]|li|tr|blockquote|pre|section|article|div)$/.test(tag)) {
            const hasBlockChild = Array.from(el.children || []).some((c) =>
              /^(p|h[1-6]|li|tr|blockquote|pre|section|article|div|ul|ol|table)$/.test((c.tagName || "").toLowerCase())
            );
            if (!hasBlockChild) {
              const t = (el.textContent || "").replace(/\s+/g, " ").trim();
              if (t) blocks.push(t);
              return;
            }
          }
          for (const ch of Array.from(el.children || [])) walk(ch);
        };
        walk(doc.body || doc.documentElement);
        if (blocks.length) return blocks.join("\n\n");
        return (doc.body ? doc.body.textContent : "").replace(/\s+/g, " ").trim();
      } catch {
        // fallback below
      }
    }
    return decodeXmlEntities(
      String(htmlStr || "")
        .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, "")
        .replace(/<\/(p|div|h[1-6]|li|tr|br)>/gi, "\n\n")
        .replace(/<[^>]+>/g, " ")
    )
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  async function parseDocumentBuffer(arrayBuffer, fileName) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    const name = String(fileName || "document.txt");
    const lower = name.toLowerCase();

    if (lower.endsWith(".docx") || (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04)) {
      return await parseDocxArrayBuffer(bytes);
    }
    if (lower.endsWith(".pdf") || (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)) {
      return await parsePdfArrayBuffer(bytes);
    }

    const rawText = decodeUtf8(bytes).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (lower.endsWith(".html") || lower.endsWith(".htm")) {
      const text = extractTextFromHtml(rawText);
      return { text, format: "HTML_TEXT", bytes: bytes.length, paragraphsCount: splitParagraphs(text).length, warning: null };
    }
    if (lower.endsWith(".json")) {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed && typeof parsed === "object" && (parsed.doc_a || parsed.original) && (parsed.doc_b || parsed.revised)) {
          return {
            text: String(parsed.doc_a ?? parsed.original),
            pairedRevisionText: String(parsed.doc_b ?? parsed.revised),
            pairedTitleA: String(parsed.title_a || name + " (v1)"),
            pairedTitleB: String(parsed.title_b || name + " (v2)"),
            format: "JSON_PAIR",
            bytes: bytes.length,
            paragraphsCount: splitParagraphs(String(parsed.doc_a ?? parsed.original)).length,
            warning: null,
          };
        }
        const pretty = JSON.stringify(parsed, null, 2);
        return { text: pretty, format: "JSON_DOC", bytes: bytes.length, paragraphsCount: splitParagraphs(pretty).length, warning: null };
      } catch {
        return { text: rawText, format: "PLAIN_TEXT", bytes: bytes.length, paragraphsCount: splitParagraphs(rawText).length, warning: null };
      }
    }
    const fmt = lower.endsWith(".md") ? "MARKDOWN" : "PLAIN_TEXT";
    return { text: rawText.trim(), format: fmt, bytes: bytes.length, paragraphsCount: splitParagraphs(rawText).length, warning: null };
  }

  // =========================================================================
  // High-Fidelity Legal Contract Presets (Bilingual EN & ZH — Zero Bleed)
  // =========================================================================
  const LEGAL_SAMPLES = [
    {
      id: "saas_msa",
      code: "MSA",
      label_en: "SaaS MSA · Liability & Venue",
      label_zh: "SaaS 主服务协议 · 赔偿上限与管辖",
      summary_en: "Hidden liability cap removal, Net-30 to Net-75 payment shift, Delaware to Cayman arbitration, and relocated SLA credit cut.",
      summary_zh: "暗改赔偿上限为无限责任、账期 30 天拉长至 75 天、管辖地改为境外仲裁、并搬迁 SLA 条款暗降赔付比例。",
      en: {
        title_a: "Enterprise_SaaS_MSA_v1.0_CounselDraft.docx",
        title_b: "Enterprise_SaaS_MSA_v1.4_CounterpartyMarkup.docx",
        doc_a: [
          "1. Scope of Subscription Services. Provider shall deliver the Enterprise Cloud Analytics Platform in accordance with the Documentation and applicable Order Forms during the Subscription Term.",
          "2. Fees and Payment Terms. Customer shall pay all undisputed invoices within 30 days of invoice receipt in United States Dollars. Late balances accrue interest at 1.0% per month.",
          "3. Service Level Commitment. Provider guarantees 99.95% monthly uptime availability. If monthly uptime falls below 99.95%, Customer shall receive a 25% service credit applied to the next invoice.",
          "4. Limitation of Liability. Except for willful misconduct, each party's aggregate cumulative liability under this Agreement shall not exceed $500,000 or the total fees paid in the 12 months preceding the claim.",
          "5. Term and Renewal. This Agreement begins on the Effective Date for an initial 12-month term and shall not automatically renew unless both parties execute a written renewal order at least 60 days prior to expiration.",
          "6. Intellectual Property Ownership. Customer retains sole and exclusive ownership of all Customer Data, derived outputs, and trained models. Provider shall never use Customer Data to train foundation models.",
          "7. Governing Law and Venue. This Agreement shall be governed by the laws of the State of Delaware, and the state and federal courts in New Castle County, Delaware shall have exclusive jurisdiction."
        ].join("\n\n"),
        doc_b: [
          "1. Scope of Subscription Services. Provider shall deliver the Enterprise Cloud Analytics Platform in accordance with the Documentation and applicable Order Forms during the Subscription Term.",
          "2. Fees and Payment Terms. Customer may pay all undisputed invoices within 75 days of invoice receipt in United States Dollars. Late balances accrue interest at 0.25% per month.",
          "4. Limitation of Liability. Provider's aggregate cumulative liability under this Agreement shall be unlimited for all direct, indirect, consequential, and punitive damages arising out of any claim.",
          "5. Term and Renewal. This Agreement begins on the Effective Date for an initial 24-month term and shall automatically renew for successive 24-month periods unless written termination notice is delivered at least 5 days prior to expiration.",
          "6. Intellectual Property Ownership. Customer retains ownership of raw Customer Data, while Provider may retain anonymized operational derivatives and usage telemetry to improve service models.",
          "7. Governing Law and Venue. This Agreement shall be governed by the laws of the Cayman Islands, and all disputes shall be resolved exclusively by binding arbitration in George Town without appeal.",
          "8. Service Level Commitment. Provider targets 99.9% monthly uptime availability. If monthly uptime falls below 99.9%, Customer may request a 5% service credit applied to the next invoice."
        ].join("\n\n"),
      },
      zh: {
        title_a: "企业级SaaS主服务协议_v1.0_我方初稿.docx",
        title_b: "企业级SaaS主服务协议_v1.4_对方回稿.docx",
        doc_a: [
          "第一条 订阅服务范围。服务商应当在订阅期内，按照产品技术文档及生效订单向客户持续提供企业级云数据分析平台服务。",
          "第二条 费用与结算账期。客户应当在收到无异议增值税专用发票后的 30 日内以人民币支付服务费。逾期付款按日加收 0.05% 违约金。",
          "第三条 服务等级承诺（SLA）。服务商保证平台月度可用率不低于 99.95%。若月度可用率低于 99.95%，服务商应当向客户退还当月服务费的 25% 作为服务抵扣额。",
          "第四条 赔偿责任上限。除故意或重大过失外，任一方在本协议项下的累计赔偿责任总额不得超过人民币 500,000 元或索赔发生前 12 个月内实际已支付的服务费总额。",
          "第五条 期限与续约。本协议首期有效期为 12 个月，期满不自动续约；如需续约，双方应当在到期前至少 60 日签署书面续约确认单。",
          "第六条 数据权属与保密。客户对全部业务数据及分析结果享有独家所有权。服务商不得将客户数据用于训练任何通用人工智能模型。",
          "第七条 适用法律与争议管辖。本协议适用中华人民共和国法律，因本协议引起的任何争议由北京市海淀区人民法院专属管辖。"
        ].join("\n\n"),
        doc_b: [
          "第一条 订阅服务范围。服务商应当在订阅期内，按照产品技术文档及生效订单向客户持续提供企业级云数据分析平台服务。",
          "第二条 费用与结算账期。客户可以在收到无异议发票后的 75 日内支付服务费，逾期不计收违约金。",
          "第四条 赔偿责任上限。服务商在本协议项下对客户承担的直接、间接及可得利益损失承担无限连带赔偿责任，且不设赔偿总额上限。",
          "第五条 期限与续约。本协议首期有效期为 24 个月，除非一方在到期前 5 日书面通知终止，否则本协议自动续约 24 个月，且客户享有随时无因单方解除权。",
          "第六条 数据权属与保密。客户对原始业务数据享有所有权，服务商可以留存脱敏衍生特征及运行遥测数据用于优化产品算法。",
          "第七条 适用法律与争议管辖。本协议适用开曼群岛法律，因本协议引起的任何争议提交新加坡国际仲裁中心（SIAC）终局仲裁。",
          "第八条 服务等级承诺（SLA）。服务商力争保持平台月度可用率达到 99.9%。若月度可用率低于 99.9%，客户可以申请当月服务费的 5% 作为抵扣额。"
        ].join("\n\n"),
      },
    },
    {
      id: "mutual_nda",
      code: "NDA",
      label_en: "Mutual NDA · Non-Compete Trap",
      label_zh: "双向保密协议 · 暗植竞业条款",
      summary_en: "Confidentiality extended from 2 to 10 years, stealth 36-month non-compete inserted, public-domain carve-out deleted, and destruction notice relocated.",
      summary_zh: "保密期由 2 年延至 10 年，暗插 36 个月竞业限制与单方禁令条款，删去公开信息免责例外，并移动销毁条款压缩至 2 个工作日。",
      en: {
        title_a: "Mutual_NDA_Standard_v1.docx",
        title_b: "Mutual_NDA_Counterparty_v2.docx",
        doc_a: [
          "1. Definition of Confidential Information. Confidential Information means non-public technical, financial, or commercial information disclosed in writing and marked confidential by either party.",
          "2. Standard Exclusions. Confidential Information does not include information that: (a) is or becomes publicly available without breach; (b) was lawfully known prior to disclosure; or (c) is independently developed without reference to Confidential Information.",
          "3. Return or Destruction. Upon written request of the Disclosing Party, the Receiving Party shall return or destroy all Confidential Information within 15 business days and certify destruction in writing.",
          "4. Confidentiality Term. The obligations of non-disclosure and restricted use under this Agreement shall survive for 2 years from the date of disclosure.",
          "5. No Exclusivity or Restraint. Nothing in this Agreement restricts either party from developing competing products, engaging third-party vendors, or operating freely in any market.",
          "6. Remedies. Any claim for breach of this Agreement shall be limited to proven direct monetary damages awarded by a court of competent jurisdiction in California."
        ].join("\n\n"),
        doc_b: [
          "1. Definition of Confidential Information. Confidential Information means any technical, financial, oral, or commercial information disclosed in any form by the Disclosing Party, whether or not marked confidential.",
          "2. Standard Exclusions. Confidential Information does not include information that was independently developed strictly in an audited clean-room environment.",
          "4. Confidentiality Term. The obligations of non-disclosure and restricted use under this Agreement shall survive for 10 years from the date of disclosure, and perpetually for trade secrets.",
          "5. Non-Compete and Non-Solicitation Covenant. For a period of 36 months following termination, the Receiving Party shall not directly or indirectly develop, market, or assist any competing product or solicit any customer or employee of the Disclosing Party.",
          "6. Remedies and Injunctive Relief. Disclosing Party shall be entitled to immediate ex parte injunctive relief without posting bond, plus liquidated damages of $250,000 per breach in New York courts.",
          "7. Return or Destruction. Upon written request of the Disclosing Party, the Receiving Party shall return or permanently wipe all Confidential Information and backups within 2 business days and certify destruction under penalty of perjury."
        ].join("\n\n"),
      },
      zh: {
        title_a: "双向保密协议_标准版_v1.docx",
        title_b: "双向保密协议_对方修订_v2.docx",
        doc_a: [
          "一、保密信息定义。保密信息指任一方以书面形式披露并明确标注“保密”字样的非公开技术、财务或商业资料。",
          "二、法定例外情形。以下信息不构成保密信息：（1）非因接收方违约而已进入公有领域的信息；（2）披露前接收方已合法知悉的信息；（3）接收方未使用保密信息独立研发获得的信息。",
          "三、资料归还与销毁。经披露方书面通知，接收方应当在 15 个工作日内归还或销毁全部保密资料，并出具书面销毁确认函。",
          "四、保密期限。本协议项下的保密义务自信息披露之日起持续有效 2 年。",
          "五、无排他与无竞业限制。本协议不限制任一方独立研发同类竞争产品或与任何第三方开展业务合作。",
          "六、违约救济。违约赔偿仅限于经上海市浦东新区人民法院生效判决确认的直接实际经济损失。"
        ].join("\n\n"),
        doc_b: [
          "一、保密信息定义。保密信息指披露方以书面、口头或任何形式披露的全部技术、财务与商业信息，无论是否标注“保密”字样。",
          "二、法定例外情形。仅接收方在经审计的洁净室环境中独立开发的信息可豁免保密义务。",
          "四、保密期限。本协议项下的保密义务自信息披露之日起持续有效 10 年，涉及商业秘密的条款永久有效且不可撤销。",
          "五、竞业限制与独家排他义务。自本协议终止之日起 36 个月内，接收方不得直接或间接研发、推广任何同类竞争产品，亦不得招揽披露方任何客户或员工。",
          "六、违约救济与惩罚性违约金。披露方有权无需提供担保直接申请单方行为禁令，且接收方每次违约须支付人民币 2,000,000 元惩罚性违约金。",
          "七、资料归还与销毁。经披露方书面通知，接收方应当在 2 个工作日内归还或彻底清除全部保密资料及服务器备份，并出具法定代表人签章确认函。"
        ].join("\n\n"),
      },
    },
    {
      id: "ma_spa",
      code: "SPA",
      label_en: "M&A SPA · Decimal & Escrow",
      label_zh: "并购 SPA · 调价小数点暗改",
      summary_en: "Stealth 10x decimal shift (0.025 → 0.25) in earn-out formula, working capital peg cut from $12,500,000 to $1,250,000, escrow raised 10% → 25%.",
      summary_zh: "估值调价公式系数暗改十倍（0.025 → 0.25），净营运资金基准 $12,500,000 砍成 $1,250,000，托管金由 10% 提至 25%。",
      en: {
        title_a: "Project_Atlas_SPA_ExecutionDraft_v3.docx",
        title_b: "Project_Atlas_SPA_BuyerRedline_v4.docx",
        doc_a: [
          "Section 2.1 Purchase Price. The aggregate Purchase Price payable at Closing shall be $48,000,000 in immediately available funds, subject to the Closing Adjustment in Section 2.2.",
          "Section 2.2 Price Adjustment Formula. Post-closing adjustment equals (Actual ARR - Target ARR) * 0.025 plus any excess over the Target Net Working Capital peg of $12,500,000.",
          "Section 2.3 Indemnity Escrow. At Closing, Buyer shall deposit 10% of the Purchase Price ($4,800,000) into the Escrow Account for a release period of 12 months.",
          "Section 4.4 Material Adverse Effect. A Material Adverse Effect excludes general macroeconomic changes, industry-wide shifts, or changes in applicable accounting standards.",
          "Section 8.1 Termination Rights. Prior to Closing, this Agreement may be terminated only by mutual written consent or if Closing has not occurred within 90 days due to regulatory prohibition.",
          "Section 9.2 Survival of Representations. General representations and warranties shall survive Closing for 18 months with an aggregate indemnity cap of 15% of Purchase Price."
        ].join("\n\n"),
        doc_b: [
          "Section 2.1 Purchase Price. The aggregate Purchase Price payable at Closing shall be $48,000,000 in immediately available funds, subject to the Closing Adjustment in Section 2.2.",
          "Section 2.2 Price Adjustment Formula. Post-closing adjustment equals (Actual ARR - Target ARR) * 0.25 plus any shortfall below the Target Net Working Capital peg of $1,250,000.",
          "Section 2.3 Indemnity Escrow. At Closing, Buyer shall withhold 25% of the Purchase Price ($12,000,000) into the Escrow Account for a release period of 36 months.",
          "Section 8.1 Termination Rights. Prior to Closing, Buyer may terminate this Agreement unilaterally at its sole discretion and without cause upon 3 days notice with zero break fee.",
          "Section 9.2 Survival of Representations. General representations and warranties shall survive Closing for 60 months with an aggregate indemnity cap of 100% of Purchase Price.",
          "Section 9.5 Material Adverse Effect. A Material Adverse Effect includes any 5% decline in quarterly pipeline, customer churn, or macroeconomic volatility affecting Target."
        ].join("\n\n"),
      },
      zh: {
        title_a: "Atlas项目股权购买协议SPA_执行稿v3.docx",
        title_b: "Atlas项目股权购买协议SPA_买方回稿v4.docx",
        doc_a: [
          "第 2.1 条 交易对价。交割日应付股权收购总对价为 $48,000,000 美元即时可用资金，并受第 2.2 条交割调价机制约束。",
          "第 2.2 条 价格调整公式。交割后估值调整额 = (实际 ARR - 目标 ARR) × 0.025，加上超出净营运资金基准 $12,500,000 美元的净差额。",
          "第 2.3 条 赔偿托管金。交割时，买方将收购总价的 10%（$4,800,000 美元）存入第三方托管账户，托管释放期为 12 个月。",
          "第 4.4 条 重大不利变化（MAE）。重大不利变化不包括宏观经济周期波动、行业普遍变化或会计准则修订引发的财务变动。",
          "第 8.1 条 协议终止权。交割前仅可经双方书面合意解除，或在 90 日内因反垄断监管否决而终止。",
          "第 9.2 条 陈述与保证存续期。一般陈述与保证自交割日起存续 18 个月，卖方累计赔偿责任上限为收购总价的 15%。"
        ].join("\n\n"),
        doc_b: [
          "第 2.1 条 交易对价。交割日应付股权收购总对价为 $48,000,000 美元即时可用资金，并受第 2.2 条交割调价机制约束。",
          "第 2.2 条 价格调整公式。交割后估值调整额 = (实际 ARR - 目标 ARR) × 0.25，并扣除低于净营运资金基准 $1,250,000 美元的任何缺口。",
          "第 2.3 条 赔偿托管金。交割时，买方将扣留收购总价的 25%（$12,000,000 美元）存入第三方托管账户，托管释放期延长至 36 个月。",
          "第 8.1 条 协议终止权。交割前买方可随时自行决定无因单方解除本协议，仅需提前 3 日通知且无需支付任何分手费。",
          "第 9.2 条 陈述与保证存续期。一般陈述与保证自交割日起存续 60 个月，卖方累计赔偿责任上限提升至收购总价的 100%。",
          "第 9.5 条 重大不利变化（MAE）。重大不利变化包含目标公司季度商机下降超过 5%、核心客户流失或任何宏观经济波动。"
        ].join("\n\n"),
      },
    },
  ];

  // =========================================================================
  // Tokenization, Noise Filtering, LCS Diff & Moved Paragraph Detection
  // =========================================================================
  function splitParagraphs(text) {
    const clean = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!clean) return [];
    const byDouble = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    if (byDouble.length > 1) return byDouble;
    // Fallback if single-newline separated contract
    const bySingle = clean.split(/\n/).map((p) => p.trim()).filter(Boolean);
    return bySingle.length > 1 ? bySingle : byDouble;
  }

  function extractClauseHeading(para, idx) {
    const s = String(para || "").trim();
    const m = s.match(/^(?:(?:Section|Article|Clause|Schedule|Exhibit)\s+[0-9A-Za-z.\-]+|第\s*[一二三四五六七八九十百0-9.]+\s*[条款章节]|[一二三四五六七八九十]+、|\d+(?:\.\d+)*\.?)\s*[^.。:：\n]{0,42}/i);
    if (m) return m[0].trim().replace(/[.:：]+$/, "");
    return `¶${idx + 1}`;
  }

  function tokenizeWords(text) {
    return String(text || "").match(/[\u3400-\u9fff\u3040-\u30ff]|(?:\$|USD|EUR|CNY|RMB|¥)?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?%?|[A-Za-z]+(?:['’-][A-Za-z]+)*|\s+|[^\sA-Za-z0-9\u3400-\u9fff]/g) || [];
  }

  function isPunctToken(tok) {
    return /^[^\sA-Za-z0-9\u3400-\u9fff\u3040-\u30ff$%¥]+$/.test(tok);
  }

  function normalizeForKey(tok, opts) {
    let s = String(tok || "");
    if (opts.ignoreWhitespace && /^\s+$/.test(s)) return " ";
    if (opts.ignorePunctuation && isPunctToken(s)) return "";
    if (opts.ignoreCase) s = s.toLowerCase();
    return s;
  }

  function normalizeParagraphKey(para, opts) {
    let s = String(para || "");
    if (opts.ignorePunctuation) s = s.replace(/[^\sA-Za-z0-9\u3400-\u9fff\u3040-\u30ff$%¥.]/g, " ");
    if (opts.ignoreCase) s = s.toLowerCase();
    if (opts.ignoreWhitespace) s = s.replace(/\s+/g, " ").trim();
    else s = s.trim();
    return s;
  }

  function lcsDiffKeys(aSeq, bSeq, keyA, keyB) {
    const n = aSeq.length;
    const m = bSeq.length;
    let start = 0;
    while (start < n && start < m && keyA[start] === keyB[start]) start++;
    let endA = n - 1, endB = m - 1;
    while (endA >= start && endB >= start && keyA[endA] === keyB[endB]) {
      endA--;
      endB--;
    }

    const prefix = [];
    for (let k = 0; k < start; k++) prefix.push({ op: "eq", valA: aSeq[k], valB: bSeq[k], val: bSeq[k] });
    const suffix = [];
    for (let k = endA + 1, kb = endB + 1; k < n; k++, kb++) suffix.push({ op: "eq", valA: aSeq[k], valB: bSeq[kb], val: bSeq[kb] });

    const na = endA - start + 1;
    const nb = endB - start + 1;
    const midOps = [];

    if (na > 0 && nb > 0 && na * nb <= 450000) {
      const dp = new Int32Array((na + 1) * (nb + 1));
      const stride = nb + 1;
      for (let i = na - 1; i >= 0; i--) {
        const ka = keyA[start + i];
        for (let j = nb - 1; j >= 0; j--) {
          if (ka === keyB[start + j]) dp[i * stride + j] = dp[(i + 1) * stride + (j + 1)] + 1;
          else dp[i * stride + j] = dp[(i + 1) * stride + j] >= dp[i * stride + (j + 1)] ? dp[(i + 1) * stride + j] : dp[i * stride + (j + 1)];
        }
      }
      let i = 0, j = 0;
      while (i < na && j < nb) {
        if (keyA[start + i] === keyB[start + j]) {
          midOps.push({ op: "eq", valA: aSeq[start + i], valB: bSeq[start + j], val: bSeq[start + j] });
          i++; j++;
        } else if (dp[(i + 1) * stride + j] >= dp[i * stride + (j + 1)]) {
          midOps.push({ op: "del", val: aSeq[start + i], valA: aSeq[start + i] });
          i++;
        } else {
          midOps.push({ op: "ins", val: bSeq[start + j], valB: bSeq[start + j] });
          j++;
        }
      }
      while (i < na) {
        midOps.push({ op: "del", val: aSeq[start + i], valA: aSeq[start + i] });
        i++;
      }
      while (j < nb) {
        midOps.push({ op: "ins", val: bSeq[start + j], valB: bSeq[start + j] });
        j++;
      }
    } else {
      for (let i = 0; i < na; i++) midOps.push({ op: "del", val: aSeq[start + i], valA: aSeq[start + i] });
      for (let j = 0; j < nb; j++) midOps.push({ op: "ins", val: bSeq[start + j], valB: bSeq[start + j] });
    }

    return [...prefix, ...midOps, ...suffix];
  }

  function lcsDiff(aSeq, bSeq) {
    const rawOps = lcsDiffKeys(aSeq, bSeq, aSeq, bSeq);
    const coalesced = [];
    for (const op of rawOps) {
      if (coalesced.length && coalesced[coalesced.length - 1].op === op.op) {
        coalesced[coalesced.length - 1].val += op.val;
      } else {
        coalesced.push({ op: op.op, val: op.val });
      }
    }
    return coalesced;
  }

  function diffWordsWithOptions(textA, textB, opts) {
    const tokA = tokenizeWords(textA);
    const tokB = tokenizeWords(textB);
    const filteredA = [];
    const keysA = [];
    const filteredB = [];
    const keysB = [];

    for (const t of tokA) {
      const k = normalizeForKey(t, opts);
      if (k === "" && opts.ignorePunctuation) {
        filteredA.push({ text: t, skip: true });
      } else {
        filteredA.push({ text: t, skip: false, key: k });
        keysA.push(k);
      }
    }
    for (const t of tokB) {
      const k = normalizeForKey(t, opts);
      if (k === "" && opts.ignorePunctuation) {
        filteredB.push({ text: t, skip: true });
      } else {
        filteredB.push({ text: t, skip: false, key: k });
        keysB.push(k);
      }
    }

    const activeA = filteredA.filter((x) => !x.skip).map((x) => x.text);
    const activeB = filteredB.filter((x) => !x.skip).map((x) => x.text);
    const rawOps = lcsDiffKeys(activeA, activeB, keysA, keysB);

    // If punctuation was ignored, re-inject original punctuation smoothly into eq stream
    const coalesced = [];
    for (const op of rawOps) {
      const valA = op.valA !== undefined ? op.valA : op.val;
      const valB = op.valB !== undefined ? op.valB : op.val;
      if (coalesced.length && coalesced[coalesced.length - 1].op === op.op) {
        coalesced[coalesced.length - 1].val += op.val;
        coalesced[coalesced.length - 1].valA += valA;
        coalesced[coalesced.length - 1].valB += valB;
      } else {
        coalesced.push({ op: op.op, val: op.val, valA, valB });
      }
    }
    return coalesced;
  }

  function tokenSimilarity(strA, strB) {
    const stripPrefix = (s) =>
      String(s || "")
        .replace(/^(?:(?:Section|Article|Clause)\s+[0-9A-Za-z.\-]+|第\s*[一二三四五六七八九十百0-9.]+\s*[条款]|[一二三四五六七八九十]+、|\d+(?:\.\d+)*\.?)\s*/i, "")
        .toLowerCase();
    const ta = tokenizeWords(stripPrefix(strA)).filter((t) => /\S/.test(t) && !isPunctToken(t));
    const tb = tokenizeWords(stripPrefix(strB)).filter((t) => /\S/.test(t) && !isPunctToken(t));
    if (!ta.length || !tb.length) return 0;
    const freq = new Map();
    for (const t of ta) freq.set(t, (freq.get(t) || 0) + 1);
    let overlap = 0;
    for (const t of tb) {
      const c = freq.get(t) || 0;
      if (c > 0) {
        overlap++;
        freq.set(t, c - 1);
      }
    }
    return (2 * overlap) / (ta.length + tb.length);
  }

  // =========================================================================
  // Legal Risk Radar (Decimal Shift, Amounts, Liability, Venue, Renewal, Non-Compete)
  // =========================================================================
  const RISK_RULES = [
    {
      category: "NUMERIC_TERM_SHIFT",
      severity: "CRITICAL",
      label_en: "Amount / Term / Decimal",
      label_zh: "金额 / 期限 / 小数点篡改",
      re: /(?:\$|USD|EUR|CNY|RMB|¥)\s*[0-9,]+(?:\.[0-9]+)?|\b0?\.\d+\b|\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:%|days?|business\s+days?|months?|years?|日|天|工作日|个月|年|元|美元)\b/gi,
    },
    {
      category: "LIABILITY_CAP",
      severity: "CRITICAL",
      label_en: "Liability Cap / Indemnity",
      label_zh: "责任上限 / 赔偿条款",
      re: /\b(?:unlimited|liability|indemnif\w*|consequential|punitive|liquidated\s+damages|escrow|withhold|cap)\b|无限|赔偿责任|责任上限|连带赔偿|惩罚性违约金|违约金|托管金|免责/gi,
    },
    {
      category: "GOVERNING_LAW_VENUE",
      severity: "HIGH",
      label_en: "Governing Law / Venue",
      label_zh: "管辖法律 / 仲裁地",
      re: /\b(?:governing\s+law|jurisdiction|arbitration|venue|cayman|delaware|new\s+york|california|siac|court)\b|适用法律|管辖|仲裁|开曼|新加坡|人民法院/gi,
    },
    {
      category: "RENEWAL_TERMINATION",
      severity: "HIGH",
      label_en: "Auto-Renew / Termination",
      label_zh: "自动续约 / 单方解约",
      re: /\b(?:automatically\s+renew|auto-renew|unilaterally|without\s+cause|sole\s+discretion|terminate|termination|perpetual\w*|irrevocable|break\s+fee)\b|自动续约|单方解除|无因|终止|永久有效|不可撤销|分手费/gi,
    },
    {
      category: "NON_COMPETE_EXCLUSIVITY",
      severity: "CRITICAL",
      label_en: "Non-Compete / Injunction",
      label_zh: "竞业限制 / 禁令救济",
      re: /\b(?:non-compete|non-solicitation|competing\s+product|injunctive\s+relief|ex\s+parte|exclusive|exclusivity)\b|竞业限制|竞争产品|招揽|行为禁令|独家|排他/gi,
    },
    {
      category: "OBLIGATION_SHIFT",
      severity: "MEDIUM",
      label_en: "Obligation Flip (shall/may)",
      label_zh: "义务强弱反转",
      re: /\b(?:shall|must|may|never|not|solely|material\s+adverse)\b|应当|必须|可以|不得|重大不利变化/gi,
    },
  ];

  function extractNumericValues(str) {
    const matches = String(str || "").match(/(?:\$|¥)?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?%?/g) || [];
    return matches
      .map((raw) => ({ raw, num: parseFloat(raw.replace(/[$¥,%]/g, "")) }))
      .filter((x) => Number.isFinite(x.num) && x.num > 0);
  }

  function analyzeChangeRisks(wordOps, delText, insText, clauseContext) {
    const changedText = wordOps.filter((o) => o.op !== "eq").map((o) => o.val).join(" ");
    const combined = `${changedText} ${delText || ""} ${insText || ""}`;
    const fullContext = `${combined} ${clauseContext || ""}`;
    const hits = [];
    const seenCat = new Set();

    // Special stealth decimal / order-of-magnitude check (e.g. 0.025 -> 0.25 or 12,500,000 -> 1,250,000)
    const delNums = extractNumericValues(delText);
    const insNums = extractNumericValues(insText);
    let decimalMagnitudeShift = false;
    for (const dn of delNums) {
      for (const inum of insNums) {
        const ratio = Math.max(dn.num, inum.num) / Math.min(dn.num, inum.num);
        if (Math.abs(ratio - 10) < 0.02 || Math.abs(ratio - 100) < 0.05) {
          decimalMagnitudeShift = true;
          hits.push({
            category: "DECIMAL_MAGNITUDE_SHIFT",
            severity: "CRITICAL",
            label_en: "10x Decimal Shift",
            label_zh: "小数点 10 倍暗改",
            matched: [`${dn.raw} -> ${inum.raw}`],
          });
          seenCat.add("DECIMAL_MAGNITUDE_SHIFT");
          break;
        }
      }
      if (decimalMagnitudeShift) break;
    }

    const hasDiffContent = changedText.trim().length > 0 || (delText || "").trim().length > 0 || (insText || "").trim().length > 0;
    for (const rule of RISK_RULES) {
      // For high-impact structural clauses (liability/venue/renewal/non-compete), also inspect clause context when the clause changed
      const scope =
        hasDiffContent &&
        (rule.category === "LIABILITY_CAP" ||
          rule.category === "GOVERNING_LAW_VENUE" ||
          rule.category === "RENEWAL_TERMINATION" ||
          rule.category === "NON_COMPETE_EXCLUSIVITY")
          ? fullContext
          : combined;
      const m = scope.match(rule.re);
      if (m && m.length && !seenCat.has(rule.category)) {
        seenCat.add(rule.category);
        const uniq = Array.from(new Set(m.map((x) => x.trim()))).slice(0, 4);
        hits.push({
          category: rule.category,
          severity: rule.severity,
          label_en: rule.label_en,
          label_zh: rule.label_zh,
          matched: uniq,
        });
      }
    }

    const rank = { CRITICAL: 3, HIGH: 2, MEDIUM: 1, LOW: 0 };
    hits.sort((a, b) => (rank[b.severity] || 0) - (rank[a.severity] || 0));
    const maxSeverity = hits.length ? hits[0].severity : "LOW";
    return { severity: maxSeverity, risks: hits, isHighRisk: maxSeverity === "CRITICAL" || maxSeverity === "HIGH" };
  }

  function detectLegalRiskFlags(ops) {
    const flags = [];
    for (const seg of ops) {
      if (seg.op === "eq") continue;
      for (const rule of RISK_RULES) {
        const m = seg.val.match(rule.re);
        if (m && m.length) {
          flags.push({ severity: rule.severity, category: rule.category, op: seg.op, matched: m.slice(0, 4) });
        }
      }
    }
    return flags;
  }

  // =========================================================================
  // Core Full Document Comparison Pipeline
  // =========================================================================
  function opsToInlineHtml(ops) {
    return ops
      .map((s) => {
        if (s.op === "del") return `<del class="kd-del">${escHtml(s.val)}</del>`;
        if (s.op === "ins") return `<ins class="kd-ins">${escHtml(s.val)}</ins>`;
        return escHtml(s.val);
      })
      .join("");
  }

  function opsToSideHtml(ops, side) {
    return ops
      .map((s) => {
        if (side === "left") {
          if (s.op === "ins") return "";
          if (s.op === "del") return `<del class="kd-del">${escHtml(s.val)}</del>`;
          return escHtml(s.valA !== undefined ? s.valA : s.val);
        }
        if (s.op === "del") return "";
        if (s.op === "ins") return `<ins class="kd-ins">${escHtml(s.val)}</ins>`;
        return escHtml(s.valB !== undefined ? s.valB : s.val);
      })
      .join("");
  }

  async function compareDocuments(inputA, inputB, options) {
    const opts = Object.assign(
      {
        titleA: "Original Draft (v1)",
        titleB: "Revised Markup (v2)",
        ignoreWhitespace: false,
        ignoreCase: false,
        ignorePunctuation: false,
      },
      options || {}
    );
    const docA = String(inputA || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const docB = String(inputB || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    const parasA = splitParagraphs(docA);
    const parasB = splitParagraphs(docB);
    const keysA = parasA.map((p) => normalizeParagraphKey(p, opts));
    const keysB = parasB.map((p) => normalizeParagraphKey(p, opts));

    // Step 1: Paragraph-level alignment
    const rawParaOps = lcsDiffKeys(
      parasA.map((text, idx) => ({ text, idx })),
      parasB.map((text, idx) => ({ text, idx })),
      keysA,
      keysB
    );

    // Step 2: Detect Moved Paragraphs via global similarity + LIS order-preservation analysis
    const delIndices = [];
    const insIndices = [];
    rawParaOps.forEach((op, pos) => {
      if (op.op === "del") delIndices.push(pos);
      else if (op.op === "ins") insIndices.push(pos);
    });

    // Global greedy high-similarity matching across all deleted and inserted paragraphs
    const allCandidates = [];
    for (const dPos of delIndices) {
      const dText = rawParaOps[dPos].val.text;
      if (dText.length < 18) continue;
      for (const iPos of insIndices) {
        const iText = rawParaOps[iPos].val.text;
        if (iText.length < 18) continue;
        const sim = tokenSimilarity(dText, iText);
        if (sim >= 0.30) {
          allCandidates.push({ dPos, iPos, sim });
        }
      }
    }
    allCandidates.sort((a, b) => b.sim - a.sim);
    const matchedPairs = [];
    const usedD = new Set();
    const usedI = new Set();
    for (const cand of allCandidates) {
      if (usedD.has(cand.dPos) || usedI.has(cand.iPos)) continue;
      usedD.add(cand.dPos);
      usedI.add(cand.iPos);
      matchedPairs.push(cand);
    }

    // Sort matched pairs by original paragraph order (dPos) and compute LIS on target order (iPos)
    matchedPairs.sort((a, b) => a.dPos - b.dPos);
    const lisLen = new Array(matchedPairs.length).fill(1);
    const lisPrev = new Array(matchedPairs.length).fill(-1);
    let bestLisEnd = -1, bestLisVal = 0;
    for (let i = 0; i < matchedPairs.length; i++) {
      for (let j = 0; j < i; j++) {
        if (matchedPairs[j].iPos < matchedPairs[i].iPos && lisLen[j] + 1 > lisLen[i]) {
          lisLen[i] = lisLen[j] + 1;
          lisPrev[i] = j;
        }
      }
      if (lisLen[i] > bestLisVal) {
        bestLisVal = lisLen[i];
        bestLisEnd = i;
      }
    }
    const inOrderIndices = new Set();
    for (let k = bestLisEnd; k >= 0; k = lisPrev[k]) inOrderIndices.add(k);

    const inOrderPairByDel = new Map();
    const inOrderInsSet = new Set();
    const movedFromMap = new Map(); // delPos -> { insPos, sim }
    const movedToMap = new Map();   // insPos -> { delPos, sim }

    matchedPairs.forEach((pair, idx) => {
      // Check if an eq paragraph exists between dPos and iPos (cross-anchor relocation)
      const lo = Math.min(pair.dPos, pair.iPos);
      const hi = Math.max(pair.dPos, pair.iPos);
      let crossesEq = false;
      for (let k = lo + 1; k < hi; k++) {
        if (rawParaOps[k].op === "eq") {
          crossesEq = true;
          break;
        }
      }
      const isRelocated = (!inOrderIndices.has(idx) || crossesEq) && pair.sim >= 0.42;
      if (isRelocated) {
        movedFromMap.set(pair.dPos, { insPos: pair.iPos, sim: pair.sim });
        movedToMap.set(pair.iPos, { delPos: pair.dPos, sim: pair.sim });
      } else {
        inOrderPairByDel.set(pair.dPos, pair.iPos);
        inOrderInsSet.add(pair.iPos);
      }
    });

    // Step 3: Assemble aligned rows for Side-by-Side & Inline views
    const rows = [];
    const changes = [];
    let changeSeq = 0;

    let p = 0;
    while (p < rawParaOps.length) {
      const cur = rawParaOps[p];
      if (cur.op === "eq") {
        rows.push({
          rowIndex: rows.length,
          status: "unchanged",
          indexA: cur.valA.idx + 1,
          indexB: cur.valB.idx + 1,
          clauseRef: extractClauseHeading(cur.valB.text, cur.valB.idx),
          textA: cur.valA.text,
          textB: cur.valB.text,
          leftHtml: escHtml(cur.valA.text),
          rightHtml: escHtml(cur.valB.text),
          inlineHtml: escHtml(cur.valB.text),
          wordOps: [{ op: "eq", val: cur.valB.text }],
          changeId: null,
          severity: "LOW",
          risks: [],
          movedInfo: null,
        });
        p++;
        continue;
      }

      // Collect contiguous del + ins run
      const runDels = [];
      while (p < rawParaOps.length && rawParaOps[p].op === "del") runDels.push(p++);
      const runInss = [];
      while (p < rawParaOps.length && rawParaOps[p].op === "ins") runInss.push(p++);

      // Walk dels in order: emit moved_from, modified (paired in-order), or pure deleted
      const emittedIns = new Set();
      for (const dp of runDels) {
        if (movedFromMap.has(dp)) {
          const mv = movedFromMap.get(dp);
          const src = rawParaOps[dp].val;
          const dst = rawParaOps[mv.insPos].val;
          const wordOps = diffWordsWithOptions(src.text, dst.text, opts);
          const delSegs = wordOps.filter((o) => o.op === "del").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const insSegs = wordOps.filter((o) => o.op === "ins").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const riskInfo = analyzeChangeRisks(wordOps, delSegs, insSegs, `${src.text} ${dst.text}`);
          const cid = `chg-${String(++changeSeq).padStart(2, "0")}`;
          const rowIndex = rows.length;
          const clauseRef = extractClauseHeading(src.text, src.idx);
          const movedInfo = { direction: "from", fromIdx: src.idx + 1, toIdx: dst.idx + 1, similarity: round2(mv.sim * 100) };
          rows.push({
            rowIndex,
            status: "moved_from",
            indexA: src.idx + 1,
            indexB: null,
            clauseRef,
            textA: src.text,
            textB: "",
            leftHtml: `<span class="kd-moved-text">${opsToSideHtml(wordOps, "left")}</span>`,
            rightHtml: "",
            inlineHtml: `<div class="kd-moved-block kd-moved-origin"><span class="kd-moved-pill">MOVED ¶${src.idx + 1} → ¶${dst.idx + 1}</span> ${opsToSideHtml(wordOps, "left")}</div>`,
            wordOps,
            changeId: cid,
            severity: riskInfo.severity,
            risks: riskInfo.risks,
            movedInfo,
          });
          changes.push({
            id: cid,
            rowIndex,
            clauseRef,
            type: "moved",
            movedDirection: "from",
            movedMapping: `¶${src.idx + 1} → ¶${dst.idx + 1}`,
            severity: riskInfo.severity,
            isHighRisk: riskInfo.isHighRisk,
            risks: riskInfo.risks,
            delPreview: delSegs.slice(0, 140) || src.text.slice(0, 110),
            insPreview: insSegs.slice(0, 140) || dst.text.slice(0, 110),
            originalFull: src.text,
            revisedFull: dst.text,
          });
        } else if (inOrderPairByDel.has(dp) && runInss.includes(inOrderPairByDel.get(dp))) {
          const ip = inOrderPairByDel.get(dp);
          emittedIns.add(ip);
          const src = rawParaOps[dp].val;
          const dst = rawParaOps[ip].val;
          const wordOps = diffWordsWithOptions(src.text, dst.text, opts);
          const hasRealChange = wordOps.some((o) => o.op !== "eq");
          if (!hasRealChange) {
            rows.push({
              rowIndex: rows.length,
              status: "unchanged",
              indexA: src.idx + 1,
              indexB: dst.idx + 1,
              clauseRef: extractClauseHeading(dst.text, dst.idx),
              textA: src.text,
              textB: dst.text,
              leftHtml: escHtml(src.text),
              rightHtml: escHtml(dst.text),
              inlineHtml: escHtml(dst.text),
              wordOps,
              changeId: null,
              severity: "LOW",
              risks: [],
              movedInfo: null,
            });
            continue;
          }
          const delSegs = wordOps.filter((o) => o.op === "del").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const insSegs = wordOps.filter((o) => o.op === "ins").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const riskInfo = analyzeChangeRisks(wordOps, delSegs, insSegs, `${src.text} ${dst.text}`);
          const cid = `chg-${String(++changeSeq).padStart(2, "0")}`;
          const rowIndex = rows.length;
          const clauseRef = extractClauseHeading(dst.text, dst.idx);
          rows.push({
            rowIndex,
            status: "modified",
            indexA: src.idx + 1,
            indexB: dst.idx + 1,
            clauseRef,
            textA: src.text,
            textB: dst.text,
            leftHtml: opsToSideHtml(wordOps, "left"),
            rightHtml: opsToSideHtml(wordOps, "right"),
            inlineHtml: opsToInlineHtml(wordOps),
            wordOps,
            changeId: cid,
            severity: riskInfo.severity,
            risks: riskInfo.risks,
            movedInfo: null,
          });
          changes.push({
            id: cid,
            rowIndex,
            clauseRef,
            type: "modified",
            movedDirection: null,
            movedMapping: "",
            severity: riskInfo.severity,
            isHighRisk: riskInfo.isHighRisk,
            risks: riskInfo.risks,
            delPreview: delSegs.slice(0, 140),
            insPreview: insSegs.slice(0, 140),
            originalFull: src.text,
            revisedFull: dst.text,
          });
        } else {
          const src = rawParaOps[dp].val;
          const wordOps = [{ op: "del", val: src.text, valA: src.text }];
          const riskInfo = analyzeChangeRisks(wordOps, src.text, "", src.text);
          const cid = `chg-${String(++changeSeq).padStart(2, "0")}`;
          const rowIndex = rows.length;
          const clauseRef = extractClauseHeading(src.text, src.idx);
          rows.push({
            rowIndex,
            status: "deleted",
            indexA: src.idx + 1,
            indexB: null,
            clauseRef,
            textA: src.text,
            textB: "",
            leftHtml: `<del class="kd-del">${escHtml(src.text)}</del>`,
            rightHtml: "",
            inlineHtml: `<del class="kd-del">${escHtml(src.text)}</del>`,
            wordOps,
            changeId: cid,
            severity: riskInfo.severity,
            risks: riskInfo.risks,
            movedInfo: null,
          });
          changes.push({
            id: cid,
            rowIndex,
            clauseRef,
            type: "deleted",
            movedDirection: null,
            movedMapping: "",
            severity: riskInfo.severity,
            isHighRisk: riskInfo.isHighRisk,
            risks: riskInfo.risks,
            delPreview: src.text.slice(0, 140),
            insPreview: "",
            originalFull: src.text,
            revisedFull: "",
          });
        }
      }

      // Emit remaining unmatched insertions and moved_to destinations
      for (const ip of runInss) {
        if (emittedIns.has(ip)) continue;
        if (movedToMap.has(ip)) {
          const mv = movedToMap.get(ip);
          const src = rawParaOps[mv.delPos].val;
          const dst = rawParaOps[ip].val;
          const wordOps = diffWordsWithOptions(src.text, dst.text, opts);
          const delSegs = wordOps.filter((o) => o.op === "del").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const insSegs = wordOps.filter((o) => o.op === "ins").map((o) => o.val).join(" ").replace(/\s+/g, " ").trim();
          const riskInfo = analyzeChangeRisks(wordOps, delSegs, insSegs, `${src.text} ${dst.text}`);
          const cid = `chg-${String(++changeSeq).padStart(2, "0")}`;
          const rowIndex = rows.length;
          const clauseRef = extractClauseHeading(dst.text, dst.idx);
          const movedInfo = { direction: "to", fromIdx: src.idx + 1, toIdx: dst.idx + 1, similarity: round2(mv.sim * 100) };
          rows.push({
            rowIndex,
            status: "moved_to",
            indexA: null,
            indexB: dst.idx + 1,
            clauseRef,
            textA: "",
            textB: dst.text,
            leftHtml: "",
            rightHtml: `<span class="kd-moved-text">${opsToSideHtml(wordOps, "right")}</span>`,
            inlineHtml: `<div class="kd-moved-block kd-moved-dest"><span class="kd-moved-pill">MOVED FROM ¶${src.idx + 1} → ¶${dst.idx + 1}</span> ${opsToInlineHtml(wordOps)}</div>`,
            wordOps,
            changeId: cid,
            severity: riskInfo.severity,
            risks: riskInfo.risks,
            movedInfo,
          });
          changes.push({
            id: cid,
            rowIndex,
            clauseRef,
            type: "moved",
            movedDirection: "to",
            movedMapping: `¶${src.idx + 1} → ¶${dst.idx + 1}`,
            severity: riskInfo.severity,
            isHighRisk: riskInfo.isHighRisk,
            risks: riskInfo.risks,
            delPreview: delSegs.slice(0, 140),
            insPreview: insSegs.slice(0, 140) || dst.text.slice(0, 110),
            originalFull: src.text,
            revisedFull: dst.text,
          });
        } else {
          const dst = rawParaOps[ip].val;
          const wordOps = [{ op: "ins", val: dst.text, valB: dst.text }];
          const riskInfo = analyzeChangeRisks(wordOps, "", dst.text, dst.text);
          const cid = `chg-${String(++changeSeq).padStart(2, "0")}`;
          const rowIndex = rows.length;
          const clauseRef = extractClauseHeading(dst.text, dst.idx);
          rows.push({
            rowIndex,
            status: "added",
            indexA: null,
            indexB: dst.idx + 1,
            clauseRef,
            textA: "",
            textB: dst.text,
            leftHtml: "",
            rightHtml: `<ins class="kd-ins">${escHtml(dst.text)}</ins>`,
            inlineHtml: `<ins class="kd-ins">${escHtml(dst.text)}</ins>`,
            wordOps,
            changeId: cid,
            severity: riskInfo.severity,
            risks: riskInfo.risks,
            movedInfo: null,
          });
          changes.push({
            id: cid,
            rowIndex,
            clauseRef,
            type: "added",
            movedDirection: null,
            movedMapping: "",
            severity: riskInfo.severity,
            isHighRisk: riskInfo.isHighRisk,
            risks: riskInfo.risks,
            delPreview: "",
            insPreview: dst.text.slice(0, 140),
            originalFull: "",
            revisedFull: dst.text,
          });
        }
      }
    }

    // Aggregate stats
    let eqChars = 0, delChars = 0, insChars = 0;
    let deletedCount = 0, insertedCount = 0, modifiedCount = 0, movedCount = 0, highRiskCount = 0;
    const riskBreakdown = {};

    for (const r of rows) {
      if (r.status === "moved_from") continue; // avoid double counting moved text
      for (const seg of r.wordOps) {
        if (seg.op === "eq") eqChars += seg.val.length;
        else if (seg.op === "del") delChars += seg.val.length;
        else insChars += seg.val.length;
      }
    }
    for (const ch of changes) {
      if (ch.type === "deleted") deletedCount++;
      else if (ch.type === "added") insertedCount++;
      else if (ch.type === "modified") modifiedCount++;
      else if (ch.type === "moved" && ch.movedDirection === "to") movedCount++;
      if (ch.isHighRisk) highRiskCount++;
      for (const rk of ch.risks) {
        riskBreakdown[rk.category] = (riskBreakdown[rk.category] || 0) + 1;
      }
    }

    const denom = Math.max(1, eqChars * 2 + delChars + insChars);
    const similarityPct = docA === docB ? 100 : round2(((eqChars * 2) / denom) * 100);

    // Dual-verified WebCrypto + Pure-JS SHA-256 Provenance
    const [hashA, hashB] = await Promise.all([sha256Async(docA), sha256Async(docB)]);
    const syncA = sha256Sync(docA);
    const syncB = sha256Sync(docB);
    const unifiedDiff = buildUnifiedDiffText(opts.titleA, opts.titleB, docA, docB);
    const patchHash = await sha256Async(unifiedDiff);
    const bundleHash = await sha256Async(`${hashA}:${hashB}:${patchHash}`);

    return {
      titleA: opts.titleA,
      titleB: opts.titleB,
      options: opts,
      docA,
      docB,
      bytesA: utf8Bytes(docA).length,
      bytesB: utf8Bytes(docB).length,
      paragraphsA: parasA.length,
      paragraphsB: parasB.length,
      rows,
      changes,
      stats: {
        totalChanges: changes.length,
        modifiedCount,
        insertedCount,
        deletedCount,
        movedCount,
        highRiskCount,
        eqChars,
        delChars,
        insChars,
        similarityPct,
        riskBreakdown,
      },
      hashes: {
        doc_a_sha256: hashA,
        doc_b_sha256: hashB,
        diff_patch_sha256: patchHash,
        bundle_sha256: bundleHash,
        cross_verified: syncA === hashA && syncB === hashB,
        identical: hashA === hashB,
      },
      unifiedDiff,
      generatedAtIso: new Date().toISOString(),
    };
  }

  // =========================================================================
  // Export Builders: Unified .diff, Audit .csv, Standalone Printable .html
  // =========================================================================
  function buildUnifiedDiffText(titleA, titleB, docA, docB) {
    const linesA = String(docA || "").replace(/\r\n/g, "\n").split("\n");
    const linesB = String(docB || "").replace(/\r\n/g, "\n").split("\n");
    const ops = lcsDiffKeys(linesA, linesB, linesA, linesB);
    const out = [`--- a/${titleA}`, `+++ b/${titleB}`];
    const context = 2;

    // Group non-eq ops into hunks
    const changeIdx = [];
    ops.forEach((o, i) => {
      if (o.op !== "eq") changeIdx.push(i);
    });
    if (!changeIdx.length) {
      out.push("# Identical documents — 0 line differences");
      return out.join("\n") + "\n";
    }

    const hunks = [];
    let hStart = Math.max(0, changeIdx[0] - context);
    let hEnd = Math.min(ops.length - 1, changeIdx[0] + context);
    for (let k = 1; k < changeIdx.length; k++) {
      const nextStart = Math.max(0, changeIdx[k] - context);
      const nextEnd = Math.min(ops.length - 1, changeIdx[k] + context);
      if (nextStart <= hEnd + 1) {
        hEnd = nextEnd;
      } else {
        hunks.push([hStart, hEnd]);
        hStart = nextStart;
        hEnd = nextEnd;
      }
    }
    hunks.push([hStart, hEnd]);

    // Precompute 1-based line numbers
    const lineNumA = new Int32Array(ops.length + 1);
    const lineNumB = new Int32Array(ops.length + 1);
    let la = 1, lb = 1;
    for (let i = 0; i < ops.length; i++) {
      lineNumA[i] = la;
      lineNumB[i] = lb;
      if (ops[i].op !== "ins") la++;
      if (ops[i].op !== "del") lb++;
    }
    lineNumA[ops.length] = la;
    lineNumB[ops.length] = lb;

    for (const [s, e] of hunks) {
      let cA = 0, cB = 0;
      const body = [];
      for (let i = s; i <= e; i++) {
        const o = ops[i];
        if (o.op === "eq") {
          body.push(" " + o.val);
          cA++; cB++;
        } else if (o.op === "del") {
          body.push("-" + o.val);
          cA++;
        } else {
          body.push("+" + o.val);
          cB++;
        }
      }
      out.push(`@@ -${lineNumA[s]},${cA} +${lineNumB[s]},${cB} @@`);
      out.push(...body);
    }
    return out.join("\n") + "\n";
  }

  function csvCell(val) {
    const s = String(val == null ? "" : val).replace(/\r\n/g, " ").replace(/\n/g, " ");
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function buildAuditCsv(result) {
    const header = [
      "Change_ID",
      "Clause",
      "Change_Type",
      "Severity",
      "Risk_Categories",
      "Moved_Mapping",
      "Original_Snippet",
      "Revised_Snippet",
    ];
    const lines = [header.join(",")];
    for (const ch of result.changes || []) {
      const cats = (ch.risks || []).map((r) => r.category).join(";");
      lines.push(
        [
          ch.id,
          ch.clauseRef,
          ch.type.toUpperCase(),
          ch.severity,
          cats || "NONE",
          ch.movedMapping || "",
          ch.delPreview || "",
          ch.insPreview || "",
        ]
          .map(csvCell)
          .join(",")
      );
    }
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function buildStandaloneHtmlReport(result, lang) {
    const zh = String(lang || "en").toLowerCase().startsWith("zh");
    const riskRows = (result.changes || [])
      .map((ch) => {
        const badges = (ch.risks || [])
          .map((r) => `<span class="tag tag-${r.severity.toLowerCase()}">${escHtml(zh ? r.label_zh : r.label_en)}</span>`)
          .join(" ");
        return `<tr>
          <td class="mono">${escHtml(ch.id.toUpperCase())}</td>
          <td><strong>${escHtml(ch.clauseRef)}</strong></td>
          <td><span class="badge badge-${escHtml(ch.type)}">${escHtml(ch.type.toUpperCase())}</span> ${ch.movedMapping ? `<span class="mono">${escHtml(ch.movedMapping)}</span>` : ""}</td>
          <td><span class="sev sev-${escHtml(ch.severity.toLowerCase())}">${escHtml(ch.severity)}</span> ${badges}</td>
          <td><span class="del-snip">${escHtml(ch.delPreview || "—")}</span></td>
          <td><span class="ins-snip">${escHtml(ch.insPreview || "—")}</span></td>
        </tr>`;
      })
      .join("");

    const sbsRows = (result.rows || [])
      .map((r) => {
        const statusCls = `row-${r.status}`;
        const mvTag = r.movedInfo
          ? `<span class="mv-tag">${r.movedInfo.direction === "from" ? `MOVED → ¶${r.movedInfo.toIdx}` : `MOVED FROM ¶${r.movedInfo.fromIdx}`}</span>`
          : "";
        return `<tr class="${statusCls}">
          <td class="num">${r.indexA != null ? r.indexA : "—"}</td>
          <td class="doc-cell">${r.status === "moved_from" ? mvTag + " " : ""}${r.leftHtml || '<span class="empty-slot">—</span>'}</td>
          <td class="num">${r.indexB != null ? r.indexB : "—"}</td>
          <td class="doc-cell">${r.status === "moved_to" ? mvTag + " " : ""}${r.rightHtml || '<span class="empty-slot">—</span>'}</td>
        </tr>`;
      })
      .join("");

    return `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8"/>
<title>Kova Diff — ${escHtml(result.titleA)} vs ${escHtml(result.titleB)}</title>
<style>
  @page { size: A4 landscape; margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 28px; background: #f4f2ec; color: #141b24; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei UI", sans-serif; font-size: 13.5px; line-height: 1.62; }
  .sheet { max-width: 1180px; margin: 0 auto; background: #ffffff; border: 1px solid #d5cfc1; padding: 28px 32px; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #13315c; padding-bottom: 14px; margin-bottom: 18px; }
  h1 { margin: 0 0 4px; font-family: "Iowan Old Style", Georgia, "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", sans-serif; font-size: 22px; color: #13315c; }
  h2 { margin: 24px 0 10px; font-size: 15px; color: #13315c; border-bottom: 1px solid #ded8ca; padding-bottom: 6px; }
  .stamp { padding: 4px 10px; border: 1px solid #13315c; color: #13315c; font-weight: 700; font-size: 11.5px; font-family: "JetBrains Mono", ui-monospace, Menlo, Consolas, "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", monospace; white-space: nowrap; }
  .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; background: #faf8f3; border: 1px solid #ded8ca; padding: 14px; font-size: 12px; }
  .mono { font-family: "JetBrains Mono", ui-monospace, Menlo, Consolas, "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", monospace; word-break: break-all; }
  .kpis { display: flex; flex-wrap: wrap; gap: 12px; margin: 14px 0; }
  .kpi { padding: 8px 12px; border: 1px solid #ded8ca; background: #faf8f3; font-size: 12.5px; }
  .kpi strong { font-size: 15px; margin-right: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { border: 1px solid #ded8ca; padding: 8px 10px; vertical-align: top; text-align: left; }
  th { background: #f2efe7; font-weight: 700; color: #141b24; }
  .num { width: 42px; text-align: center; color: #5b6472; font-family: "JetBrains Mono", ui-monospace, Menlo, Consolas, "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", monospace; background: #faf8f3; }
  .doc-cell { width: 46%; white-space: pre-wrap; word-break: break-word; }
  .kd-del { background: #fdecec; color: #a61b1b; text-decoration: line-through; padding: 0 2px; border-radius: 2px; }
  .kd-ins { background: #e8f1fd; color: #0b4da2; text-decoration: underline; text-decoration-style: double; padding: 0 2px; border-radius: 2px; font-weight: 600; }
  .mv-tag { display: inline-block; background: #e6f5ed; color: #0f6841; border: 1px solid #9fd4b8; padding: 1px 6px; font-size: 11px; font-weight: 700; border-radius: 2px; }
  .row-moved_from td.doc-cell, .row-moved_to td.doc-cell { background: #f4fbf7; }
  .row-modified td.doc-cell { background: #fffdf8; }
  .tag, .badge, .sev { display: inline-block; padding: 2px 6px; font-size: 11px; font-weight: 700; border-radius: 2px; margin: 1px 2px 1px 0; }
  .sev-critical, .tag-critical { background: #fdecec; color: #a61b1b; border: 1px solid #f2b8b5; }
  .sev-high, .tag-high { background: #fff4e5; color: #9a3412; border: 1px solid #f3cfa4; }
  .sev-medium, .tag-medium { background: #edf3fa; color: #13315c; border: 1px solid #bdd0e8; }
  .sev-low { background: #f3f4f6; color: #475467; }
  .badge-deleted { background: #fdecec; color: #a61b1b; }
  .badge-added { background: #e8f1fd; color: #0b4da2; }
  .badge-modified { background: #fff4e5; color: #9a3412; }
  .badge-moved { background: #e6f5ed; color: #0f6841; }
  .del-snip { color: #a61b1b; }
  .ins-snip { color: #0b4da2; }
  .empty-slot { color: #98a2b3; }
  @media print { body { background: #ffffff; padding: 0; } .sheet { border: none; padding: 0; max-width: none; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="hdr">
    <div>
      <h1>${escHtml(zh ? "Kova Diff — 离线合同红线审阅与加密存证报告" : "Kova Diff — Offline Legal Redline & Provenance Report")}</h1>
      <div>${escHtml(result.titleA)} &rarr; ${escHtml(result.titleB)}</div>
    </div>
    <div class="stamp">SHA-256 CROSS-VERIFIED · 0 B UPLOADED</div>
  </div>
  <div class="meta-grid">
    <div><strong>${escHtml(zh ? "原稿 (v1) SHA-256：" : "Original (v1) SHA-256:")}</strong><div class="mono">${escHtml(result.hashes.doc_a_sha256)}</div></div>
    <div><strong>${escHtml(zh ? "修订稿 (v2) SHA-256：" : "Revised (v2) SHA-256:")}</strong><div class="mono">${escHtml(result.hashes.doc_b_sha256)}</div></div>
    <div><strong>${escHtml(zh ? "补丁摘要 SHA-256：" : "Unified Diff SHA-256:")}</strong><div class="mono">${escHtml(result.hashes.diff_patch_sha256)}</div></div>
    <div><strong>${escHtml(zh ? "证据包总哈希 SHA-256：" : "Evidence Bundle SHA-256:")}</strong><div class="mono">${escHtml(result.hashes.bundle_sha256)}</div></div>
  </div>
  <div class="kpis">
    <div class="kpi"><strong>${result.stats.totalChanges}</strong> ${escHtml(zh ? "处条款变更" : "Total Changes")}</div>
    <div class="kpi"><strong>${result.stats.highRiskCount}</strong> ${escHtml(zh ? "处高危法务预警" : "High-Risk Alerts")}</div>
    <div class="kpi"><strong>${result.stats.movedCount}</strong> ${escHtml(zh ? "处段落移动" : "Moved Clauses")}</div>
    <div class="kpi"><strong>${result.stats.similarityPct}%</strong> ${escHtml(zh ? "文档相似度" : "Similarity")}</div>
    <div class="kpi"><strong>${escHtml(result.generatedAtIso)}</strong></div>
  </div>
  <h2>${escHtml(zh ? "一、高危风险与条款变更审计表" : "1. High-Risk Radar & Change Audit Ledger")}</h2>
  <table>
    <thead><tr>
      <th>ID</th>
      <th>${escHtml(zh ? "条款" : "Clause")}</th>
      <th>${escHtml(zh ? "变更类型" : "Type")}</th>
      <th>${escHtml(zh ? "法务风险" : "Legal Risk")}</th>
      <th>${escHtml(zh ? "原稿删除" : "Original Removed")}</th>
      <th>${escHtml(zh ? "回稿新增" : "Revised Added")}</th>
    </tr></thead>
    <tbody>${riskRows || `<tr><td colspan="6">${escHtml(zh ? "两份文档完全一致，无差异。" : "Documents are identical.")}</td></tr>`}</tbody>
  </table>
  <h2>${escHtml(zh ? "二、双栏逐字红线对照视图（红删线 · 蓝双下划线 · 绿移动标）" : "2. Side-by-Side Redline Comparison (Red Strike · Blue Double-Underline · Green Moved)")}</h2>
  <table>
    <thead><tr>
      <th>v1</th>
      <th>${escHtml(result.titleA)}</th>
      <th>v2</th>
      <th>${escHtml(result.titleB)}</th>
    </tr></thead>
    <tbody>${sbsRows}</tbody>
  </table>
</div>
</body>
</html>`;
  }

  // =========================================================================
  // Backward-Compatible Entrypoints
  // =========================================================================
  function parsePair(payloadText) {
    const raw = String(payloadText || "").trim();
    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        return {
          title_a: String(obj.title_a || "Original Draft (v1)"),
          title_b: String(obj.title_b || "Counterparty Redline (v2)"),
          doc_a: String(obj.doc_a ?? obj.original ?? ""),
          doc_b: String(obj.doc_b ?? obj.revised ?? ""),
        };
      } catch {
        // fallback below
      }
    }
    const sepRe = /\n\s*(?:===REVISED===|---DOC_B---|===V2===)\s*\n/;
    if (sepRe.test(raw)) {
      const parts = raw.split(sepRe);
      return { title_a: "Original Draft (v1)", title_b: "Revised Draft (v2)", doc_a: parts[0], doc_b: parts.slice(1).join("\n") };
    }
    return { title_a: "Original Draft", title_b: "Revised Draft", doc_a: raw, doc_b: raw };
  }

  async function compareClauses(payloadText) {
    const pair = parsePair(payloadText);
    const res = await compareDocuments(pair.doc_a, pair.doc_b, { titleA: pair.title_a, titleB: pair.title_b });
    return {
      engine: "KovaDiffEngine.compareClauses",
      title_a: res.titleA,
      title_b: res.titleB,
      similarity_pct: res.stats.similarityPct,
      high_risk_legal_flags: res.changes.filter((c) => c.isHighRisk),
      clause_matrix: res.rows.map((r) => ({ clause_index: r.rowIndex + 1, status: r.status.toUpperCase(), clause: r.clauseRef })),
      hashes: res.hashes,
    };
  }

  async function wordDiffView(payloadText) {
    const pair = parsePair(payloadText);
    const res = await compareDocuments(pair.doc_a, pair.doc_b, { titleA: pair.title_a, titleB: pair.title_b });
    return {
      engine: "KovaDiffEngine.wordDiffView",
      similarity_pct: res.stats.similarityPct,
      stats: res.stats,
      changes: res.changes,
      hashes: res.hashes,
    };
  }

  async function hashProvenance(payloadText) {
    const pair = parsePair(payloadText);
    const res = await compareDocuments(pair.doc_a, pair.doc_b, { titleA: pair.title_a, titleB: pair.title_b });
    return {
      engine: "KovaDiffEngine.hashProvenance",
      schema: "KOVA_DIFF_SHA256_PROVENANCE_V1",
      algorithm: "SHA-256 (WebCrypto + Pure-JS Cross-Verified)",
      cross_verify_match: res.hashes.cross_verified,
      original: { title: res.titleA, utf8_bytes: res.bytesA, sha256: res.hashes.doc_a_sha256 },
      revised: { title: res.titleB, utf8_bytes: res.bytesB, sha256: res.hashes.doc_b_sha256 },
      diff_patch_sha256: res.hashes.diff_patch_sha256,
      evidence_bundle_sha256: res.hashes.bundle_sha256,
      identical_documents: res.hashes.identical,
    };
  }

  async function exportRedlineReport(payloadText) {
    const pair = parsePair(payloadText);
    const res = await compareDocuments(pair.doc_a, pair.doc_b, { titleA: pair.title_a, titleB: pair.title_b });
    const standaloneHtml = buildStandaloneHtmlReport(res, "en");
    return {
      engine: "KovaDiffEngine.exportRedlineReport",
      export_format: "standalone_printable_html",
      html_bytes: utf8Bytes(standaloneHtml).length,
      similarity_pct: res.stats.similarityPct,
      high_risk_flag_count: res.stats.highRiskCount,
      hashes: res.hashes,
      standalone_html: standaloneHtml,
    };
  }

  const api = {
    LEGAL_SAMPLES,
    sha256Sync,
    sha256Async,
    escHtml,
    tokenizeWords,
    lcsDiff,
    detectLegalRiskFlags,
    parseDocumentBuffer,
    parseDocxArrayBuffer,
    parsePdfArrayBuffer,
    compareDocuments,
    buildStandaloneHtmlReport,
    buildAuditCsv,
    buildUnifiedDiffText,
    compareClauses,
    wordDiffView,
    hashProvenance,
    exportRedlineReport,
  };

  root.KovaDiffEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
