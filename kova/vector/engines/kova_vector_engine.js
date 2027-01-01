/**
 * Kova Vector — Deterministic CNC & Prepress SVG / ASCII DXF Contour Healing & Collinear Dedup Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  function round3(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
  }

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  }

  function segLen(s) {
    return Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function parsePointsList(str) {
    const nums = (String(str || "").match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      if (Number.isFinite(nums[i]) && Number.isFinite(nums[i + 1])) pts.push({ x: nums[i], y: nums[i + 1] });
    }
    return pts;
  }

  function parseSvgPathD(dStr) {
    const tokens = String(dStr || "").match(/[MmLlHhVvZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
    const segs = [];
    let cmd = "";
    let cx = 0, cy = 0, sx = 0, sy = 0;
    let i = 0;
    const nextNum = () => Number(tokens[i++]);

    while (i < tokens.length) {
      if (/^[MmLlHhVvZz]$/.test(tokens[i])) {
        cmd = tokens[i++];
        if (cmd === "Z" || cmd === "z") {
          if (Math.hypot(sx - cx, sy - cy) > 1e-6) {
            segs.push({ x1: cx, y1: cy, x2: sx, y2: sy, layer: "0" });
          }
          cx = sx; cy = sy;
          continue;
        }
      }
      if (!cmd) { i++; continue; }
      if (cmd === "M" || cmd === "m") {
        const nx = nextNum(), ny = nextNum();
        if (!Number.isFinite(nx) || !Number.isFinite(ny)) break;
        cx = cmd === "m" ? cx + nx : nx;
        cy = cmd === "m" ? cy + ny : ny;
        sx = cx; sy = cy;
        cmd = cmd === "m" ? "l" : "L";
      } else if (cmd === "L" || cmd === "l") {
        const nx = nextNum(), ny = nextNum();
        if (!Number.isFinite(nx) || !Number.isFinite(ny)) break;
        const tx = cmd === "l" ? cx + nx : nx;
        const ty = cmd === "l" ? cy + ny : ny;
        segs.push({ x1: cx, y1: cy, x2: tx, y2: ty, layer: "0" });
        cx = tx; cy = ty;
      } else if (cmd === "H" || cmd === "h") {
        const nx = nextNum();
        if (!Number.isFinite(nx)) break;
        const tx = cmd === "h" ? cx + nx : nx;
        segs.push({ x1: cx, y1: cy, x2: tx, y2: cy, layer: "0" });
        cx = tx;
      } else if (cmd === "V" || cmd === "v") {
        const ny = nextNum();
        if (!Number.isFinite(ny)) break;
        const ty = cmd === "v" ? cy + ny : ny;
        segs.push({ x1: cx, y1: cy, x2: cx, y2: ty, layer: "0" });
        cy = ty;
      } else {
        i++;
      }
    }
    return segs;
  }

  function parseSvgSegments(svgText) {
    const src = String(svgText || "");
    const segs = [];
    const getAttr = (attrs, name) => {
      const m = attrs.match(new RegExp("\\b" + name + "\\s*=\\s*[\"']([^\"']+)[\"']", "i"));
      return m ? m[1] : null;
    };

    // <line>
    for (const m of src.matchAll(/<line\b([^>]*)\/?>/gi)) {
      const a = m[1];
      const x1 = Number(getAttr(a, "x1")), y1 = Number(getAttr(a, "y1"));
      const x2 = Number(getAttr(a, "x2")), y2 = Number(getAttr(a, "y2"));
      if ([x1, y1, x2, y2].every(Number.isFinite)) segs.push({ x1, y1, x2, y2, layer: "0" });
    }
    // <polyline> & <polygon>
    for (const m of src.matchAll(/<(polyline|polygon)\b([^>]*)\/?>/gi)) {
      const tag = m[1].toLowerCase();
      const pts = parsePointsList(getAttr(m[2], "points"));
      for (let i = 0; i + 1 < pts.length; i++) {
        segs.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[i + 1].x, y2: pts[i + 1].y, layer: "0" });
      }
      if (tag === "polygon" && pts.length >= 3) {
        segs.push({ x1: pts[pts.length - 1].x, y1: pts[pts.length - 1].y, x2: pts[0].x, y2: pts[0].y, layer: "0" });
      }
    }
    // <rect>
    for (const m of src.matchAll(/<rect\b([^>]*)\/?>/gi)) {
      const a = m[1];
      const x = Number(getAttr(a, "x") || 0), y = Number(getAttr(a, "y") || 0);
      const w = Number(getAttr(a, "width")), h = Number(getAttr(a, "height"));
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        segs.push(
          { x1: x, y1: y, x2: x + w, y2: y, layer: "0" },
          { x1: x + w, y1: y, x2: x + w, y2: y + h, layer: "0" },
          { x1: x + w, y1: y + h, x2: x, y2: y + h, layer: "0" },
          { x1: x, y1: y + h, x2: x, y2: y, layer: "0" }
        );
      }
    }
    // <path>
    for (const m of src.matchAll(/<path\b([^>]*)\/?>/gi)) {
      const d = getAttr(m[1], "d");
      if (d) segs.push(...parseSvgPathD(d));
    }
    return segs.filter((s) => segLen(s) > 1e-6);
  }

  function parseDxfSegments(dxfText) {
    const lines = String(dxfText || "").replace(/\r\n/g, "\n").split("\n").map((l) => l.trim());
    const pairs = [];
    for (let i = 0; i + 1 < lines.length; i += 2) {
      const code = Number(lines[i]);
      if (Number.isFinite(code)) pairs.push({ code, val: lines[i + 1] });
    }

    const segs = [];
    let inEntities = false;
    let i = 0;
    while (i < pairs.length) {
      const p = pairs[i];
      if (p.code === 2 && p.val.toUpperCase() === "ENTITIES") {
        inEntities = true;
        i++;
        continue;
      }
      if (inEntities && p.code === 0 && p.val.toUpperCase() === "ENDSEC") {
        inEntities = false;
        i++;
        continue;
      }
      if (!inEntities && p.code === 0 && (p.val === "LINE" || p.val === "LWPOLYLINE")) {
        inEntities = true;
      }
      if (inEntities && p.code === 0 && p.val.toUpperCase() === "LINE") {
        let x1 = 0, y1 = 0, x2 = 0, y2 = 0, layer = "0";
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          const c = pairs[i].code, v = pairs[i].val;
          if (c === 8) layer = v;
          else if (c === 10) x1 = Number(v);
          else if (c === 20) y1 = Number(v);
          else if (c === 11) x2 = Number(v);
          else if (c === 21) y2 = Number(v);
          i++;
        }
        if ([x1, y1, x2, y2].every(Number.isFinite) && Math.hypot(x2 - x1, y2 - y1) > 1e-6) {
          segs.push({ x1, y1, x2, y2, layer });
        }
        continue;
      }
      if (inEntities && p.code === 0 && p.val.toUpperCase() === "LWPOLYLINE") {
        const pts = [];
        let closed = false, layer = "0", curX = null;
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          const c = pairs[i].code, v = pairs[i].val;
          if (c === 8) layer = v;
          else if (c === 70) closed = (Number(v) & 1) === 1;
          else if (c === 10) curX = Number(v);
          else if (c === 20 && curX !== null) {
            pts.push({ x: curX, y: Number(v) });
            curX = null;
          }
          i++;
        }
        for (let k = 0; k + 1 < pts.length; k++) {
          segs.push({ x1: pts[k].x, y1: pts[k].y, x2: pts[k + 1].x, y2: pts[k + 1].y, layer });
        }
        if (closed && pts.length >= 3) {
          segs.push({ x1: pts[pts.length - 1].x, y1: pts[pts.length - 1].y, x2: pts[0].x, y2: pts[0].y, layer });
        }
        continue;
      }
      i++;
    }
    return segs.filter((s) => segLen(s) > 1e-6);
  }

  function detectAndParseGeometry(payloadText) {
    let raw = String(payloadText || "").trim();
    let cfg = { snap_tol_mm: 0.5, close_tol_mm: 2.5, dedup_tol_mm: 0.05, feed_rate_mm_min: 1800, pierce_sec: 0.6 };

    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        cfg = { ...cfg, ...obj };
        raw = String(obj.content || obj.svg || obj.dxf || "");
      } catch {
        // treat as raw geometry
      }
    }

    const isSvg = /<svg\b|<(?:line|path|polyline|polygon|rect)\b/i.test(raw);
    const segments = isSvg ? parseSvgSegments(raw) : parseDxfSegments(raw);
    return { format: isSvg ? "svg" : "dxf", cfg, segments };
  }

  function computeBBox(segments) {
    if (!segments.length) return { min_x: 0, min_y: 0, max_x: 0, max_y: 0, width_mm: 0, height_mm: 0 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const s of segments) {
      if (s.x1 < minX) minX = s.x1;
      if (s.x2 < minX) minX = s.x2;
      if (s.y1 < minY) minY = s.y1;
      if (s.y2 < minY) minY = s.y2;
      if (s.x1 > maxX) maxX = s.x1;
      if (s.x2 > maxX) maxX = s.x2;
      if (s.y1 > maxY) maxY = s.y1;
      if (s.y2 > maxY) maxY = s.y2;
    }
    return {
      min_x: round3(minX),
      min_y: round3(minY),
      max_x: round3(maxX),
      max_y: round3(maxY),
      width_mm: round3(maxX - minX),
      height_mm: round3(maxY - minY),
    };
  }

  /**
   * Deduplicates exact & partially overlapping collinear segments via canonical direction + 1D interval union.
   */
  function deduplicateCollinear(segments, tol) {
    const eps = Math.max(1e-4, Number(tol) || 0.05);
    const angleTol = 1e-3;
    const groups = [];
    let rawLength = 0;

    for (const s of segments) {
      const len = segLen(s);
      if (len <= eps) continue;
      rawLength += len;
      let ux = (s.x2 - s.x1) / len;
      let uy = (s.y2 - s.y1) / len;
      // Canonicalize unit direction into upper half-plane
      if (ux < -1e-6 || (Math.abs(ux) <= 1e-6 && uy < 0)) {
        ux = -ux;
        uy = -uy;
      }
      const nx = -uy, ny = ux;
      const dist = nx * s.x1 + ny * s.y1;
      const t1 = ux * s.x1 + uy * s.y1;
      const t2 = ux * s.x2 + uy * s.y2;
      const a = Math.min(t1, t2), b = Math.max(t1, t2);

      let placed = false;
      for (const g of groups) {
        const dot = g.ux * ux + g.uy * uy;
        if (Math.abs(dot) >= 1 - angleTol && Math.abs(g.dist - dist) <= eps) {
          g.intervals.push([a, b]);
          placed = true;
          break;
        }
      }
      if (!placed) {
        groups.push({ ux, uy, nx, ny, dist, layer: s.layer || "0", intervals: [[a, b]] });
      }
    }

    const deduped = [];
    let cleanLength = 0;
    for (const g of groups) {
      g.intervals.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const merged = [];
      for (const iv of g.intervals) {
        if (!merged.length || iv[0] > merged[merged.length - 1][1] + eps) {
          merged.push([iv[0], iv[1]]);
        } else {
          merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], iv[1]);
        }
      }
      for (const [ta, tb] of merged) {
        const x1 = g.ux * ta + g.nx * g.dist;
        const y1 = g.uy * ta + g.ny * g.dist;
        const x2 = g.ux * tb + g.nx * g.dist;
        const y2 = g.uy * tb + g.ny * g.dist;
        const seg = { x1: round3(x1), y1: round3(y1), x2: round3(x2), y2: round3(y2), layer: g.layer };
        const l = segLen(seg);
        if (l > eps) {
          deduped.push(seg);
          cleanLength += l;
        }
      }
    }

    return {
      segments: deduped,
      input_segments: segments.length,
      output_segments: deduped.length,
      duplicates_or_overlaps_removed: Math.max(0, segments.length - deduped.length),
      raw_cut_length_mm: round3(rawLength),
      clean_cut_length_mm: round3(cleanLength),
      saved_redundant_mm: round3(Math.max(0, rawLength - cleanLength)),
    };
  }

  /**
   * Clusters endpoints within snapTol, detects open degree-1 vertices, and heals micro-gaps <= closeTol.
   */
  function healOpenEndpoints(segments, snapTol, closeTol) {
    const sTol = Math.max(0.001, Number(snapTol) || 0.5);
    const cTol = Math.max(sTol, Number(closeTol) || 2.5);
    const nodes = [];

    function findOrCreateNode(x, y) {
      for (let i = 0; i < nodes.length; i++) {
        if (Math.hypot(nodes[i].x - x, nodes[i].y - y) <= sTol) {
          nodes[i].sumX += x;
          nodes[i].sumY += y;
          nodes[i].count++;
          nodes[i].x = nodes[i].sumX / nodes[i].count;
          nodes[i].y = nodes[i].sumY / nodes[i].count;
          return i;
        }
      }
      nodes.push({ x, y, sumX: x, sumY: y, count: 1, deg: 0 });
      return nodes.length - 1;
    }

    const edges = segments.map((s) => {
      const u = findOrCreateNode(s.x1, s.y1);
      const v = findOrCreateNode(s.x2, s.y2);
      return { u, v, layer: s.layer || "0" };
    }).filter((e) => e.u !== e.v);

    for (const e of edges) {
      nodes[e.u].deg++;
      nodes[e.v].deg++;
    }

    const openNodesBefore = [];
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].deg === 1) openNodesBefore.push(i);
    }

    const healedBridges = [];
    const paired = new Set();
    for (let i = 0; i < openNodesBefore.length; i++) {
      const a = openNodesBefore[i];
      if (paired.has(a)) continue;
      let bestIdx = -1, bestDist = Infinity;
      for (let j = i + 1; j < openNodesBefore.length; j++) {
        const b = openNodesBefore[j];
        if (paired.has(b)) continue;
        const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
        if (d <= cTol && d < bestDist) {
          bestDist = d;
          bestIdx = b;
        }
      }
      if (bestIdx !== -1) {
        paired.add(a);
        paired.add(bestIdx);
        edges.push({ u: a, v: bestIdx, layer: "HEALED" });
        nodes[a].deg++;
        nodes[bestIdx].deg++;
        healedBridges.push({
          gap_mm: round3(bestDist),
          from: [round3(nodes[a].x), round3(nodes[a].y)],
          to: [round3(nodes[bestIdx].x), round3(nodes[bestIdx].y)],
        });
      }
    }

    const healedSegments = edges.map((e) => ({
      x1: round3(nodes[e.u].x),
      y1: round3(nodes[e.u].y),
      x2: round3(nodes[e.v].x),
      y2: round3(nodes[e.v].y),
      layer: e.layer,
    }));

    const openNodesAfter = nodes.filter((n) => n.deg === 1).length;
    return {
      healed_segments: healedSegments,
      open_endpoints_before: openNodesBefore.length,
      open_endpoints_after: openNodesAfter,
      gaps_healed_count: healedBridges.length,
      all_contours_closed: openNodesAfter === 0 && healedSegments.length >= 3,
      healed_bridges: healedBridges,
    };
  }

  function exportSvg(segments, strokeColor) {
    const bb = computeBBox(segments);
    const pad = Math.max(4, Math.max(bb.width_mm, bb.height_mm) * 0.08);
    const vx = round3(bb.min_x - pad);
    const vy = round3(bb.min_y - pad);
    const vw = round3(Math.max(10, bb.width_mm + pad * 2));
    const vh = round3(Math.max(10, bb.height_mm + pad * 2));
    const sw = round3(Math.max(0.4, Math.max(vw, vh) * 0.008));
    const lines = segments.map((s) => {
      const col = s.layer === "HEALED" ? "#0c6b3f" : (strokeColor || "#14171c");
      return `  <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }).join("\n");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}mm" height="${vh}mm" fill="none">\n${lines}\n</svg>\n`;
  }

  function exportDxf(segments) {
    const out = ["0", "SECTION", "2", "HEADER", "9", "$INSUNITS", "70", "4", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES"];
    for (const s of segments) {
      out.push(
        "0", "LINE",
        "8", String(s.layer || "0"),
        "10", String(round3(s.x1)),
        "20", String(round3(s.y1)),
        "30", "0.0",
        "11", String(round3(s.x2)),
        "21", String(round3(s.y2)),
        "31", "0.0"
      );
    }
    out.push("0", "ENDSEC", "0", "EOF", "");
    return out.join("\n");
  }

  function renderVectorComparison(rawSegs, cleanSegs, summaryText) {
    if (typeof document === "undefined") return;
    try {
      const outEl = document.getElementById("tool-output");
      if (!outEl || !outEl.parentElement) return;
      let box = document.getElementById("kova-engine-enhance");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-engine-enhance";
        box.style.cssText = "margin-top:14px;padding:14px;border:1px solid var(--line-strong,#c8c5bc);border-radius:4px;background:var(--surface-tint,#f4f3ef);max-width:100%;overflow-x:auto;box-sizing:border-box;";
        outEl.parentElement.appendChild(box);
      }
      const rawSvg = exportSvg(rawSegs, "#c93018").replace(/width="[^"]*"\s*height="[^"]*"/, 'style="width:100%;height:140px;display:block;background:#ffffff;border:1px solid #e4e3de;"');
      const cleanSvg = exportSvg(cleanSegs, "#14171c").replace(/width="[^"]*"\s*height="[^"]*"/, 'style="width:100%;height:140px;display:block;background:#ffffff;border:1px solid #e4e3de;"');
      const outSvgFile = exportSvg(cleanSegs, "#14171c");
      const outDxfFile = exportDxf(cleanSegs);

      box.innerHTML = `<div style="font-size:13px;color:var(--ink-2,#434a54);margin-bottom:10px;">${escHtml(summaryText)}</div>`
        + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:10px;">`
        + `<div><div style="font-size:11.5px;color:#c93018;margin-bottom:4px;">Before (Input Paths)</div>${rawSvg}</div>`
        + `<div><div style="font-size:11.5px;color:#0c6b3f;margin-bottom:4px;">After (Healed &amp; Deduped)</div>${cleanSvg}</div>`
        + `</div>`
        + `<div style="display:flex;flex-wrap:wrap;gap:8px;">`
        + `<button type="button" id="kova-vec-dl-svg" class="btn-primary" style="font-size:13px;padding:8px 12px;">Download Healed .svg</button>`
        + `<button type="button" id="kova-vec-dl-dxf" class="btn-secondary" style="font-size:13px;padding:8px 12px;">Download Clean .dxf</button>`
        + `</div>`;

      const dl = (txt, name, mime) => {
        const blob = new Blob([txt], { type: mime + ";charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
      document.getElementById("kova-vec-dl-svg")?.addEventListener("click", () => dl(outSvgFile, "kova_vector_healed.svg", "image/svg+xml"));
      document.getElementById("kova-vec-dl-dxf")?.addEventListener("click", () => dl(outDxfFile, "kova_vector_healed.dxf", "application/dxf"));
    } catch {
      // non-fatal
    }
  }

  function healOpenContours(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const dedup = deduplicateCollinear(parsed.segments, parsed.cfg.dedup_tol_mm);
    const healed = healOpenEndpoints(dedup.segments, parsed.cfg.snap_tol_mm, parsed.cfg.close_tol_mm);
    const bb = computeBBox(healed.healed_segments);
    const totalLen = round3(healed.healed_segments.reduce((acc, s) => acc + segLen(s), 0));
    const outSvg = exportSvg(healed.healed_segments, "#14171c");
    const outDxf = exportDxf(healed.healed_segments);

    renderVectorComparison(parsed.segments, healed.healed_segments, `Healed ${healed.gaps_healed_count} open gaps; open endpoints ${healed.open_endpoints_before} -> ${healed.open_endpoints_after}.`);
    return {
      engine: "KovaVectorEngine.healOpenContours",
      input_format: parsed.format,
      input_segments: parsed.segments.length,
      output_segments: healed.healed_segments.length,
      open_endpoints_before: healed.open_endpoints_before,
      open_endpoints_after: healed.open_endpoints_after,
      gaps_healed_count: healed.gaps_healed_count,
      all_contours_closed: healed.all_contours_closed,
      healed_bridges: healed.healed_bridges,
      bbox_mm: bb,
      total_cut_length_mm: totalLen,
      exported_svg: outSvg,
      exported_dxf: outDxf,
    };
  }

  function dedupCollinearLines(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const dedup = deduplicateCollinear(parsed.segments, parsed.cfg.dedup_tol_mm);
    const bb = computeBBox(dedup.segments);
    const outSvg = exportSvg(dedup.segments, "#14171c");
    const outDxf = exportDxf(dedup.segments);

    renderVectorComparison(parsed.segments, dedup.segments, `Removed ${dedup.duplicates_or_overlaps_removed} overlapping segments, saving ${dedup.saved_redundant_mm} mm of double-burn path.`);
    return {
      engine: "KovaVectorEngine.dedupCollinearLines",
      input_format: parsed.format,
      input_segments: dedup.input_segments,
      output_segments: dedup.output_segments,
      duplicates_removed: dedup.duplicates_or_overlaps_removed,
      raw_cut_length_mm: dedup.raw_cut_length_mm,
      clean_cut_length_mm: dedup.clean_cut_length_mm,
      saved_redundant_mm: dedup.saved_redundant_mm,
      bbox_mm: bb,
      exported_svg: outSvg,
      exported_dxf: outDxf,
    };
  }

  function measureCutLength(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const dedup = deduplicateCollinear(parsed.segments, parsed.cfg.dedup_tol_mm);
    const bb = computeBBox(dedup.segments);
    const feed = Math.max(10, Number(parsed.cfg.feed_rate_mm_min) || 1800);
    const pierceSec = Math.max(0, Number(parsed.cfg.pierce_sec) || 0.6);

    // Estimate connected contour count via union-find on snapped endpoints
    let rapidMm = 0;
    let pierces = dedup.segments.length ? 1 : 0;
    for (let i = 1; i < dedup.segments.length; i++) {
      const prev = dedup.segments[i - 1], cur = dedup.segments[i];
      const jump = Math.hypot(cur.x1 - prev.x2, cur.y1 - prev.y2);
      if (jump > 0.5) {
        rapidMm += jump;
        pierces++;
      }
    }
    const cutTimeSec = round2((dedup.clean_cut_length_mm / feed) * 60 + pierces * pierceSec);

    renderVectorComparison(parsed.segments, dedup.segments, `BBox ${bb.width_mm} x ${bb.height_mm} mm | Cut Length ${dedup.clean_cut_length_mm} mm | Est. Machine Time ${cutTimeSec}s.`);
    return {
      engine: "KovaVectorEngine.measureCutLength",
      input_format: parsed.format,
      segment_count: dedup.output_segments,
      bbox_mm: bb,
      bounding_area_cm2: round2((bb.width_mm * bb.height_mm) / 100),
      total_cut_length_mm: dedup.clean_cut_length_mm,
      redundant_overlap_mm: dedup.saved_redundant_mm,
      estimated_rapid_travel_mm: round3(rapidMm),
      estimated_pierces: pierces,
      feed_rate_mm_min: feed,
      estimated_cut_time_sec: cutTimeSec,
    };
  }

  function convertDxfSvg(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const dedup = deduplicateCollinear(parsed.segments, parsed.cfg.dedup_tol_mm);
    const healed = healOpenEndpoints(dedup.segments, parsed.cfg.snap_tol_mm, parsed.cfg.close_tol_mm);
    const targetFormat = parsed.format === "svg" ? "dxf" : "svg";
    const outSvg = exportSvg(healed.healed_segments, "#14171c");
    const outDxf = exportDxf(healed.healed_segments);
    const bb = computeBBox(healed.healed_segments);

    renderVectorComparison(parsed.segments, healed.healed_segments, `Converted ${parsed.format.toUpperCase()} -> ${targetFormat.toUpperCase()} (${healed.healed_segments.length} clean segments).`);
    return {
      engine: "KovaVectorEngine.convertDxfSvg",
      source_format: parsed.format,
      target_format: targetFormat,
      segments_converted: healed.healed_segments.length,
      all_contours_closed: healed.all_contours_closed,
      bbox_mm: bb,
      exported_svg: outSvg,
      exported_dxf: outDxf,
    };
  }

  const api = {
    parseSvgSegments,
    parseDxfSegments,
    deduplicateCollinear,
    healOpenEndpoints,
    exportSvg,
    exportDxf,
    healOpenContours,
    dedupCollinearLines,
    measureCutLength,
    convertDxfSvg,
  };

  root.KovaVectorEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
