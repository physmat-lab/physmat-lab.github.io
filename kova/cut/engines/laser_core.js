/**
 * NestQuote DXF — Deterministic Browser DXF Parser, Common-Line Nesting & Laser Quote Engine
 * Zero external dependencies. Runs identically in Browser and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.NestQuoteCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MATERIALS = {
    mild_steel: {
      id: "mild_steel",
      name: "Mild Steel (A36 / S235)",
      densityKgM3: 7850,
      costPerKg: 1.45,
      baseSpeedAt3mm: 3200, // mm/min
      basePierceSecAt3mm: 0.65
    },
    stainless_304: {
      id: "stainless_304",
      name: "Stainless Steel 304",
      densityKgM3: 8000,
      costPerKg: 4.10,
      baseSpeedAt3mm: 2400,
      basePierceSecAt3mm: 0.90
    },
    aluminum_5052: {
      id: "aluminum_5052",
      name: "Aluminum 5052-H32",
      densityKgM3: 2680,
      costPerKg: 4.85,
      baseSpeedAt3mm: 4200,
      basePierceSecAt3mm: 0.55
    }
  };

  function makeDxfText(entities) {
    const out = ["0", "SECTION", "2", "ENTITIES"];
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      if (e.type === "LINE") {
        out.push("0", "LINE", "8", "0", "10", String(e.x1), "20", String(e.y1), "11", String(e.x2), "21", String(e.y2));
      } else if (e.type === "CIRCLE") {
        out.push("0", "CIRCLE", "8", "0", "10", String(e.cx), "20", String(e.cy), "40", String(e.r));
      } else if (e.type === "LWPOLYLINE") {
        out.push("0", "LWPOLYLINE", "8", "0", "90", String(e.pts.length), "70", e.closed ? "1" : "0");
        for (let k = 0; k < e.pts.length; k++) {
          out.push("10", String(e.pts[k][0]), "20", String(e.pts[k][1]));
        }
      }
    }
    out.push("0", "ENDSEC", "0", "EOF");
    return out.join("\n");
  }

  const SAMPLE_DXFS = [
    {
      name: "flange_180mm.dxf",
      qty: 6,
      dxf: makeDxfText([
        { type: "LWPOLYLINE", closed: true, pts: [[0, 0], [180, 0], [180, 180], [0, 180]] },
        { type: "CIRCLE", cx: 90, cy: 90, r: 38 },
        { type: "CIRCLE", cx: 24, cy: 24, r: 7 },
        { type: "CIRCLE", cx: 156, cy: 24, r: 7 },
        { type: "CIRCLE", cx: 156, cy: 156, r: 7 },
        { type: "CIRCLE", cx: 24, cy: 156, r: 7 }
      ])
    },
    {
      name: "gusset_bracket_220.dxf",
      qty: 8,
      dxf: makeDxfText([
        { type: "LWPOLYLINE", closed: true, pts: [[0, 0], [220, 0], [220, 55], [75, 140], [0, 140]] },
        { type: "CIRCLE", cx: 34, cy: 34, r: 8 },
        { type: "CIRCLE", cx: 34, cy: 106, r: 8 },
        { type: "CIRCLE", cx: 185, cy: 28, r: 8 }
      ])
    },
    {
      name: "enclosure_lid_260.dxf",
      qty: 4,
      dxf: makeDxfText([
        { type: "LWPOLYLINE", closed: true, pts: [[0, 0], [260, 0], [260, 160], [0, 160]] },
        { type: "LWPOLYLINE", closed: true, pts: [[65, 42], [195, 42], [195, 118], [65, 118]] },
        { type: "CIRCLE", cx: 18, cy: 18, r: 4 },
        { type: "CIRCLE", cx: 242, cy: 18, r: 4 },
        { type: "CIRCLE", cx: 242, cy: 142, r: 4 },
        { type: "CIRCLE", cx: 18, cy: 142, r: 4 }
      ])
    },
    {
      name: "nema_motor_mount.dxf",
      qty: 6,
      dxf: makeDxfText([
        { type: "LWPOLYLINE", closed: true, pts: [[0, 0], [150, 0], [150, 150], [0, 150]] },
        { type: "CIRCLE", cx: 75, cy: 75, r: 26 },
        { type: "CIRCLE", cx: 40, cy: 40, r: 5 },
        { type: "CIRCLE", cx: 110, cy: 40, r: 5 },
        { type: "CIRCLE", cx: 110, cy: 110, r: 5 },
        { type: "CIRCLE", cx: 40, cy: 110, r: 5 }
      ])
    }
  ];

  function parseDxf(text, name) {
    const rawLines = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    const pairs = [];
    for (let i = 0; i + 1 < rawLines.length; i += 2) {
      const code = parseInt(rawLines[i].trim(), 10);
      const val = rawLines[i + 1].trim();
      if (!Number.isNaN(code)) pairs.push({ code, val });
    }

    let inEntities = false;
    let current = null;
    const entities = [];

    function flushCurrent() {
      if (current) entities.push(current);
      current = null;
    }

    for (let i = 0; i < pairs.length; i++) {
      const { code, val } = pairs[i];
      if (code === 0 && val === "SECTION") {
        if (i + 1 < pairs.length && pairs[i + 1].code === 2 && pairs[i + 1].val.toUpperCase() === "ENTITIES") {
          inEntities = true;
          i++;
          continue;
        }
      }
      if (code === 0 && val === "ENDSEC") {
        flushCurrent();
        inEntities = false;
        continue;
      }
      if (!inEntities) continue;

      if (code === 0) {
        flushCurrent();
        const t = val.toUpperCase();
        if (t === "LINE" || t === "CIRCLE" || t === "ARC" || t === "LWPOLYLINE") {
          current = { type: t, pts: [], flags: 0 };
        }
        continue;
      }
      if (!current) continue;
      const num = Number(val);
      if (current.type === "LINE") {
        if (code === 10) current.x1 = num;
        else if (code === 20) current.y1 = num;
        else if (code === 11) current.x2 = num;
        else if (code === 21) current.y2 = num;
      } else if (current.type === "CIRCLE" || current.type === "ARC") {
        if (code === 10) current.cx = num;
        else if (code === 20) current.cy = num;
        else if (code === 40) current.r = num;
        else if (code === 50) current.a1 = num;
        else if (code === 51) current.a2 = num;
      } else if (current.type === "LWPOLYLINE") {
        if (code === 70) current.flags = parseInt(val, 10) || 0;
        else if (code === 10) current.pts.push([num, 0]);
        else if (code === 20 && current.pts.length > 0) current.pts[current.pts.length - 1][1] = num;
      }
    }
    flushCurrent();

    // Build normalized geometry segments + circles + exact cut path and pierce counts
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const rawSegs = [];
    const rawCircles = [];
    let cutLengthMm = 0;
    let pierceCount = 0;
    const looseLines = [];

    function touch(x, y) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }

    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      if (e.type === "LINE" && Number.isFinite(e.x1) && Number.isFinite(e.y1) && Number.isFinite(e.x2) && Number.isFinite(e.y2)) {
        touch(e.x1, e.y1);
        touch(e.x2, e.y2);
        const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1);
        cutLengthMm += len;
        rawSegs.push([e.x1, e.y1, e.x2, e.y2]);
        looseLines.push(e);
      } else if (e.type === "CIRCLE" && Number.isFinite(e.cx) && Number.isFinite(e.cy) && Number.isFinite(e.r) && e.r > 0) {
        touch(e.cx - e.r, e.cy - e.r);
        touch(e.cx + e.r, e.cy + e.r);
        cutLengthMm += 2 * Math.PI * e.r;
        pierceCount += 1;
        rawCircles.push({ cx: e.cx, cy: e.cy, r: e.r });
      } else if (e.type === "ARC" && Number.isFinite(e.cx) && Number.isFinite(e.cy) && Number.isFinite(e.r) && e.r > 0) {
        let a1 = Number(e.a1 || 0);
        let a2 = Number(e.a2 || 360);
        let sweep = a2 - a1;
        if (sweep <= 0) sweep += 360;
        const radSweep = (sweep * Math.PI) / 180;
        cutLengthMm += e.r * radSweep;
        const steps = Math.max(8, Math.ceil(sweep / 15));
        let prevX = e.cx + e.r * Math.cos((a1 * Math.PI) / 180);
        let prevY = e.cy + e.r * Math.sin((a1 * Math.PI) / 180);
        touch(prevX, prevY);
        for (let s = 1; s <= steps; s++) {
          const ang = ((a1 + (sweep * s) / steps) * Math.PI) / 180;
          const nx = e.cx + e.r * Math.cos(ang);
          const ny = e.cy + e.r * Math.sin(ang);
          touch(nx, ny);
          rawSegs.push([prevX, prevY, nx, ny]);
          prevX = nx;
          prevY = ny;
        }
        pierceCount += 1;
      } else if (e.type === "LWPOLYLINE" && e.pts.length >= 2) {
        const closed = Boolean(e.flags & 1);
        const count = closed ? e.pts.length : e.pts.length - 1;
        for (let k = 0; k < count; k++) {
          const a = e.pts[k];
          const b = e.pts[(k + 1) % e.pts.length];
          touch(a[0], a[1]);
          touch(b[0], b[1]);
          cutLengthMm += Math.hypot(b[0] - a[0], b[1] - a[1]);
          rawSegs.push([a[0], a[1], b[0], b[1]]);
        }
        pierceCount += 1;
      }
    }

    // Group connected loose LINE entities into continuous contours for accurate pierce counting
    if (looseLines.length > 0) {
      const keyOf = (x, y) => Math.round(x * 10) + ":" + Math.round(y * 10);
      const adj = new Map();
      looseLines.forEach((l, idx) => {
        const k1 = keyOf(l.x1, l.y1);
        const k2 = keyOf(l.x2, l.y2);
        if (!adj.has(k1)) adj.set(k1, []);
        if (!adj.has(k2)) adj.set(k2, []);
        adj.get(k1).push({ idx, other: k2 });
        adj.get(k2).push({ idx, other: k1 });
      });
      const visited = new Set();
      let components = 0;
      for (const [node] of adj) {
        if (visited.has(node)) continue;
        components++;
        const stack = [node];
        visited.add(node);
        while (stack.length) {
          const cur = stack.pop();
          const nbrs = adj.get(cur) || [];
          for (let j = 0; j < nbrs.length; j++) {
            if (!visited.has(nbrs[j].other)) {
              visited.add(nbrs[j].other);
              stack.push(nbrs[j].other);
            }
          }
        }
      }
      pierceCount += components;
    }

    if (!Number.isFinite(minX) || entities.length === 0) {
      return {
        ok: false,
        name: String(name || "invalid.dxf").slice(0, 64),
        widthMm: 0,
        heightMm: 0,
        bboxAreaMm2: 0,
        cutLengthMm: 0,
        pierceCount: 0,
        entityCount: 0,
        segments: [],
        circles: [],
        error: "No valid DXF entities (LINE/LWPOLYLINE/CIRCLE/ARC) found.",
      };
    }

    const widthMm = Number(Math.max(1, maxX - minX).toFixed(2));
    const heightMm = Number(Math.max(1, maxY - minY).toFixed(2));
    const segments = rawSegs.map((s) => [
      Number((s[0] - minX).toFixed(3)),
      Number((s[1] - minY).toFixed(3)),
      Number((s[2] - minX).toFixed(3)),
      Number((s[3] - minY).toFixed(3))
    ]);
    const circles = rawCircles.map((c) => ({
      cx: Number((c.cx - minX).toFixed(3)),
      cy: Number((c.cy - minY).toFixed(3)),
      r: Number(c.r.toFixed(3))
    }));

    return {
      ok: true,
      name: String(name || "part.dxf").slice(0, 48),
      widthMm,
      heightMm,
      bboxAreaMm2: Number((widthMm * heightMm).toFixed(1)),
      cutLengthMm: Number(cutLengthMm.toFixed(1)),
      pierceCount: Math.max(1, pierceCount),
      entityCount: entities.length,
      segments,
      circles
    };
  }

  function nestAndQuote(sheetSpec, partItems, quoteSpec) {
    const sheetW = Math.max(200, Number(sheetSpec.widthMm) || 3000);
    const sheetH = Math.max(200, Number(sheetSpec.heightMm) || 1500);
    const margin = Math.max(0, Number(sheetSpec.marginMm) || 10);
    const commonLine = Boolean(sheetSpec.commonLine);
    const webGap = commonLine ? 0 : Math.max(0, Number(sheetSpec.spacingMm) || 4);

    const usableW = Math.max(50, sheetW - margin * 2);
    const usableH = Math.max(50, sheetH - margin * 2);

    const expanded = [];
    for (let i = 0; i < (partItems || []).length; i++) {
      const p = partItems[i];
      const qty = Math.max(0, Math.min(500, Math.floor(Number(p.qty) || 0)));
      for (let q = 0; q < qty; q++) {
        expanded.push({
          partIndex: i,
          name: p.name,
          w: p.widthMm,
          h: p.heightMm,
          cutLengthMm: p.cutLengthMm,
          pierceCount: p.pierceCount,
          segments: p.segments,
          circles: p.circles
        });
      }
    }
    expanded.sort((a, b) => (b.w * b.h) - (a.w * a.h));

    // Deterministic Shelf + Skyline Hybrid 2D Packing for Sheet Metal
    const sheets = [];
    const oversized = [];

    function createSheet() {
      return {
        index: sheets.length + 1,
        widthMm: sheetW,
        heightMm: sheetH,
        shelves: [],
        placed: []
      };
    }

    for (let i = 0; i < expanded.length; i++) {
      const item = expanded[i];
      const fits0 = item.w <= usableW + 1e-6 && item.h <= usableH + 1e-6;
      const fits90 = item.h <= usableW + 1e-6 && item.w <= usableH + 1e-6;
      if (!fits0 && !fits90) {
        oversized.push(item.name);
        continue;
      }

      let best = null;
      const orients = [];
      if (fits0) orients.push({ w: item.w, h: item.h, rotated: false });
      if (fits90 && item.w !== item.h) orients.push({ w: item.h, h: item.w, rotated: true });

      for (let s = 0; s < sheets.length; s++) {
        const sh = sheets[s];
        for (let k = 0; k < sh.shelves.length; k++) {
          const sf = sh.shelves[k];
          for (let o = 0; o < orients.length; o++) {
            const c = orients[o];
            if (sf.x + c.w <= usableW + 1e-6 && c.h <= sf.h + 1e-6) {
              const wasteH = sf.h - c.h;
              const score = s * 1e7 + wasteH * 1000 + (usableW - (sf.x + c.w));
              if (!best || score < best.score) {
                best = { type: "shelf", sheet: sh, shelf: sf, w: c.w, h: c.h, rotated: c.rotated, score };
              }
            }
          }
        }
        // Check opening a new shelf on existing sheet
        const usedY = sh.shelves.reduce((acc, sf) => acc + sf.h + webGap, 0);
        for (let o = 0; o < orients.length; o++) {
          const c = orients[o];
          if (usedY + c.h <= usableH + 1e-6) {
            const score = s * 1e7 + 500000 + c.h;
            if (!best || score < best.score) {
              best = { type: "new_shelf", sheet: sh, y: usedY, w: c.w, h: c.h, rotated: c.rotated, score };
            }
          }
        }
      }

      if (!best) {
        const sh = createSheet();
        sheets.push(sh);
        const c = orients[0];
        const sf = { y: 0, h: c.h, x: c.w + webGap };
        sh.shelves.push(sf);
        sh.placed.push(buildPlaced(item, margin, margin, c.w, c.h, c.rotated));
      } else if (best.type === "shelf") {
        const px = margin + best.shelf.x;
        const py = margin + best.shelf.y;
        best.shelf.x += best.w + webGap;
        best.sheet.placed.push(buildPlaced(item, px, py, best.w, best.h, best.rotated));
      } else {
        const sf = { y: best.y, h: best.h, x: best.w + webGap };
        best.sheet.shelves.push(sf);
        best.sheet.placed.push(buildPlaced(item, margin, margin + best.y, best.w, best.h, best.rotated));
      }
    }

    function buildPlaced(item, x, y, w, h, rotated) {
      return {
        partIndex: item.partIndex,
        name: item.name,
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        w,
        h,
        rotated,
        cutLengthMm: item.cutLengthMm,
        pierceCount: item.pierceCount,
        segments: item.segments,
        circles: item.circles
      };
    }

    // Calculate Common-Line Cut savings across touching borders
    let rawCutLengthMm = 0;
    let rawPierces = 0;
    let commonLineSavedMm = 0;
    let totalPartBboxArea = 0;

    sheets.forEach((sh) => {
      let shArea = 0;
      for (let i = 0; i < sh.placed.length; i++) {
        const a = sh.placed[i];
        rawCutLengthMm += a.cutLengthMm;
        rawPierces += a.pierceCount;
        shArea += a.w * a.h;
        if (commonLine) {
          for (let j = i + 1; j < sh.placed.length; j++) {
            const b = sh.placed[j];
            // Shared vertical edge
            if (Math.abs((a.x + a.w) - b.x) < 0.05 || Math.abs((b.x + b.w) - a.x) < 0.05) {
              const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
              if (overlapY > 5) commonLineSavedMm += overlapY;
            }
            // Shared horizontal edge
            if (Math.abs((a.y + a.h) - b.y) < 0.05 || Math.abs((b.y + b.h) - a.y) < 0.05) {
              const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
              if (overlapX > 5) commonLineSavedMm += overlapX;
            }
          }
        }
      }
      totalPartBboxArea += shArea;
      sh.utilizationPct = Number(((shArea / (sheetW * sheetH)) * 100).toFixed(1));
    });

    const netCutLengthMm = Math.max(0, rawCutLengthMm - commonLineSavedMm);
    const commonLinePiercesSaved = commonLine ? Math.floor(commonLineSavedMm / 180) : 0;
    const netPierces = Math.max(expanded.length > 0 ? 1 : 0, rawPierces - commonLinePiercesSaved);

    // Laser Cutting Cost Engine
    const mat = MATERIALS[quoteSpec.materialId] || MATERIALS.mild_steel;
    const thicknessMm = Math.max(0.5, Math.min(25, Number(quoteSpec.thicknessMm) || 3));
    const machineRateHr = Math.max(20, Number(quoteSpec.machineRateHr) || 120);
    const setupFee = Math.max(0, Number(quoteSpec.setupFee) || 35);
    const marginPct = Math.max(0, Math.min(85, Number(quoteSpec.marginPct) || 30));

    // Speed scales inversely with thickness relative to 3mm baseline
    const speedFactor = Math.pow(3 / thicknessMm, 0.85);
    const effectiveSpeedMmMin = Math.max(220, mat.baseSpeedAt3mm * speedFactor);
    const effectivePierceSec = mat.basePierceSecAt3mm * Math.pow(thicknessMm / 3, 1.15);

    const cuttingMinutes = netCutLengthMm / effectiveSpeedMmMin;
    const pierceMinutes = (netPierces * effectivePierceSec) / 60;
    const totalMachineMinutes = cuttingMinutes + pierceMinutes;

    const totalStockAreaM2 = (sheets.length * sheetW * sheetH) / 1e6;
    const usedAreaM2 = totalPartBboxArea / 1e6;
    const billableAreaM2 = sheets.length > 0 ? Math.max(usedAreaM2 * 1.15, totalStockAreaM2 * 0.65) : 0;
    const sheetWeightKg = billableAreaM2 * (thicknessMm / 1000) * mat.densityKgM3;
    const materialCost = sheetWeightKg * mat.costPerKg;
    const laserTimeCost = (totalMachineMinutes / 60) * machineRateHr;
    const baseCost = materialCost + laserTimeCost + (expanded.length > 0 ? setupFee : 0);
    const clientQuoteTotal = baseCost / Math.max(0.15, 1 - marginPct / 100);
    const unitAvgPrice = expanded.length > 0 ? clientQuoteTotal / expanded.length : 0;

    const overallUtilPct = sheets.length > 0
      ? Number(((totalPartBboxArea / (sheets.length * sheetW * sheetH)) * 100).toFixed(1))
      : 0;

    return {
      ok: true,
      sheetSpec: { widthMm: sheetW, heightMm: sheetH, marginMm: margin, spacingMm: webGap, commonLine },
      material: mat.name,
      thicknessMm,
      sheetsUsed: sheets.length,
      placedCount: expanded.length - oversized.length,
      oversized,
      overallUtilPct,
      rawCutLengthMm: Number(rawCutLengthMm.toFixed(1)),
      commonLineSavedMm: Number(commonLineSavedMm.toFixed(1)),
      netCutLengthMm: Number(netCutLengthMm.toFixed(1)),
      netPierces,
      effectiveSpeedMmMin: Math.round(effectiveSpeedMmMin),
      totalMachineMinutes: Number(totalMachineMinutes.toFixed(2)),
      billableWeightKg: Number(sheetWeightKg.toFixed(2)),
      costs: {
        material: Number(materialCost.toFixed(2)),
        laserTime: Number(laserTimeCost.toFixed(2)),
        setup: expanded.length > 0 ? Number(setupFee.toFixed(2)) : 0,
        baseTotal: Number(baseCost.toFixed(2)),
        marginPct,
        clientQuoteTotal: Number(clientQuoteTotal.toFixed(2)),
        unitAvgPrice: Number(unitAvgPrice.toFixed(2))
      },
      sheets
    };
  }

  function exportNestedDxf(result) {
    const out = ["0", "SECTION", "2", "ENTITIES"];
    let offsetX = 0;
    const gapBetweenSheets = 250;

    for (let s = 0; s < result.sheets.length; s++) {
      const sh = result.sheets[s];
      // Sheet border on layer STOCK
      const sx1 = offsetX;
      const sx2 = offsetX + sh.widthMm;
      const sy1 = 0;
      const sy2 = sh.heightMm;
      out.push("0", "LWPOLYLINE", "8", "STOCK", "90", "4", "70", "1",
        "10", sx1.toFixed(3), "20", sy1.toFixed(3),
        "10", sx2.toFixed(3), "20", sy1.toFixed(3),
        "10", sx2.toFixed(3), "20", sy2.toFixed(3),
        "10", sx1.toFixed(3), "20", sy2.toFixed(3));

      for (let i = 0; i < sh.placed.length; i++) {
        const pl = sh.placed[i];
        const tx = (x, y) => pl.rotated ? [offsetX + pl.x + y, pl.y + (pl.h - x)] : [offsetX + pl.x + x, pl.y + y];
        for (let k = 0; k < pl.segments.length; k++) {
          const seg = pl.segments[k];
          const p1 = tx(seg[0], seg[1]);
          const p2 = tx(seg[2], seg[3]);
          out.push("0", "LINE", "8", "CUT",
            "10", p1[0].toFixed(3), "20", p1[1].toFixed(3),
            "11", p2[0].toFixed(3), "21", p2[1].toFixed(3));
        }
        for (let k = 0; k < pl.circles.length; k++) {
          const c = pl.circles[k];
          const center = tx(c.cx, c.cy);
          out.push("0", "CIRCLE", "8", "CUT",
            "10", center[0].toFixed(3), "20", center[1].toFixed(3), "40", c.r.toFixed(3));
        }
      }
      offsetX += sh.widthMm + gapBetweenSheets;
    }
    out.push("0", "ENDSEC", "0", "EOF");
    return out.join("\n");
  }

  function verifyLicenseKey(rawKey) {
    const key = String(rawKey || "").trim().toUpperCase();
    if (!key) return { valid: false, reason: "EMPTY" };
    const m = /^KOVA-(PRO|PASS)-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(key);
    if (m) {
      return { valid: true, tier: m[1] === "PASS" ? "SHOP_TEAM_PASS" : "KOVA_CUT_PRO", code: key };
    }
    return { valid: false, reason: "INVALID_FORMAT" };
  }

  return {
    MATERIALS,
    SAMPLE_DXFS,
    parseDxf,
    nestAndQuote,
    exportNestedDxf,
    verifyLicenseKey
  };
});
