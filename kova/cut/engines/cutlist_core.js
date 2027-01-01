/**
 * CutSheet Pro — Deterministic 2D Sheet Cutlist & MaxRects Packing Engine
 * Zero external dependencies. Runs identically in Browser and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CutSheetCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PRESETS = {
    kitchen_cabinet: {
      name: "Euro Base Cabinet Run (24 pcs)",
      sheet: { width: 2440, height: 1220, thicknessMm: 18, materialSku: "BIRCH-18", kerf: 3.2, trim: 10, sheetPrice: 74, currency: "$", edgeBandMm: 0.5, sizeMode: "finished", strategy: "rip_first" },
      parts: [
        { id: "P1", label: "Side Panel", w: 720, h: 560, qty: 6, grainLocked: true, edges: "L" },
        { id: "P2", label: "Bottom Deck", w: 764, h: 560, qty: 3, grainLocked: false, edges: "T" },
        { id: "P3", label: "Adjustable Shelf", w: 760, h: 520, qty: 5, grainLocked: false, edges: "T" },
        { id: "P4", label: "Drawer Front", w: 794, h: 210, qty: 4, grainLocked: true, edges: "TBLR" },
        { id: "P5", label: "Top Stretcher", w: 764, h: 110, qty: 4, grainLocked: false, edges: "T" },
        { id: "P6", label: "Toe Kick Rail", w: 1200, h: 100, qty: 2, grainLocked: true, edges: "T" }
      ]
    },
    white_oak_doors: {
      name: "Rift White Oak Doors (2 mm PVC)",
      sheet: { width: 2438, height: 1219, thicknessMm: 17.8, materialSku: "WOAK-18", kerf: 3.2, trim: 10, sheetPrice: 128, currency: "$", edgeBandMm: 2.0, sizeMode: "finished", strategy: "rip_first" },
      parts: [
        { id: "D1", label: "Overlay Door", w: 759, h: 378, qty: 4, grainLocked: true, edges: "TBLR" },
        { id: "D2", label: "Top Drawer Front", w: 759, h: 156, qty: 2, grainLocked: true, edges: "TBLR" },
        { id: "D3", label: "Deep Pot Drawer", w: 759, h: 298, qty: 4, grainLocked: true, edges: "TBLR" }
      ]
    },
    wardrobe_closet: {
      name: "Built-In Wardrobe System (22 pcs)",
      sheet: { width: 2440, height: 1220, thicknessMm: 18, materialSku: "MEL-18", kerf: 3.2, trim: 10, sheetPrice: 82, currency: "$", edgeBandMm: 1.0, sizeMode: "finished", strategy: "rip_first" },
      parts: [
        { id: "W1", label: "Tall Side Upright", w: 2100, h: 580, qty: 4, grainLocked: true, edges: "L" },
        { id: "W2", label: "Full Door Leaf", w: 2090, h: 495, qty: 4, grainLocked: true, edges: "TBLR" },
        { id: "W3", label: "Fixed Shelf", w: 964, h: 560, qty: 6, grainLocked: false, edges: "T" },
        { id: "W4", label: "Drawer Box Side", w: 500, h: 165, qty: 8, grainLocked: false, edges: "T" }
      ]
    },
    baltic_birch_5x5: {
      name: "Drawer Boxes · 5×5 Baltic Birch",
      sheet: { width: 1525, height: 1525, thicknessMm: 12, materialSku: "BBIRCH-12", kerf: 2.4, trim: 6, sheetPrice: 64, currency: "$", edgeBandMm: 0, sizeMode: "net", strategy: "crosscut_first" },
      parts: [
        { id: "B1", label: "Drawer Side", w: 533, h: 203, qty: 12, grainLocked: false, edges: "" },
        { id: "B2", label: "Front / Back Sub", w: 457, h: 203, qty: 12, grainLocked: false, edges: "" },
        { id: "B3", label: "Shallow Utility", w: 533, h: 102, qty: 8, grainLocked: false, edges: "" }
      ]
    },
    shop_bench: {
      name: "Miter Station Workbench (13 pcs)",
      sheet: { width: 2440, height: 1220, thicknessMm: 18, materialSku: "PLY-18", kerf: 3.2, trim: 8, sheetPrice: 68, currency: "$", edgeBandMm: 0, sizeMode: "net", strategy: "rip_first" },
      parts: [
        { id: "S1", label: "Torsion Top Skin", w: 1800, h: 680, qty: 2, grainLocked: false, edges: "" },
        { id: "S2", label: "Internal Web Rib", w: 1760, h: 95, qty: 5, grainLocked: false, edges: "" },
        { id: "S3", label: "Cabinet Divider", w: 780, h: 620, qty: 4, grainLocked: true, edges: "" },
        { id: "S4", label: "Lower Shelf", w: 860, h: 600, qty: 2, grainLocked: false, edges: "" }
      ]
    }
  };

  function normalizeEdges(raw) {
    const s = String(raw || "").toUpperCase();
    return {
      t: s.includes("T"),
      b: s.includes("B"),
      l: s.includes("L"),
      r: s.includes("R")
    };
  }

  function edgesToCode(e) {
    if (!e) return "";
    if (typeof e === "string") return e.toUpperCase().replace(/[^TBLR]/g, "");
    return (e.t ? "T" : "") + (e.b ? "B" : "") + (e.l ? "L" : "") + (e.r ? "R" : "");
  }

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function expandParts(rawParts, edgeBandMm, sizeMode) {
    const list = [];
    const deduct = sizeMode !== "net" && edgeBandMm > 0;
    for (let i = 0; i < rawParts.length; i++) {
      const p = rawParts[i];
      const finW = clampNum(p.w, 1, 10000, 0);
      const finH = clampNum(p.h, 1, 10000, 0);
      const qty = Math.floor(clampNum(p.qty, 0, 500, 0));
      if (finW <= 0 || finH <= 0 || qty <= 0) continue;
      const edgeCode = edgesToCode(p.edges);
      const ef = normalizeEdges(edgeCode);
      const deductW = deduct ? ((ef.l ? edgeBandMm : 0) + (ef.r ? edgeBandMm : 0)) : 0;
      const deductH = deduct ? ((ef.t ? edgeBandMm : 0) + (ef.b ? edgeBandMm : 0)) : 0;
      const w = Math.max(10, Number((finW - deductW).toFixed(2)));
      const h = Math.max(10, Number((finH - deductH).toFixed(2)));
      const bandMmPerPc = (ef.t ? finW : 0) + (ef.b ? finW : 0) + (ef.l ? finH : 0) + (ef.r ? finH : 0);
      for (let q = 0; q < qty; q++) {
        list.push({
          partId: String(p.id || ("P" + (i + 1))),
          label: String(p.label || ("Part " + (i + 1))).slice(0, 40),
          w,
          h,
          finishedW: finW,
          finishedH: finH,
          edges: edgeCode,
          edgeBandMm: edgeBandMm > 0 && edgeCode ? edgeBandMm : 0,
          bandMmPerPc,
          grainLocked: Boolean(p.grainLocked),
          groupIndex: i
        });
      }
    }
    return list;
  }

  function rectsIntersect(a, b) {
    return !(a.x >= b.x + b.w || a.x + a.w <= b.x || a.y >= b.y + b.h || a.y + a.h <= b.y);
  }

  function rectContainedIn(a, b) {
    return a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
  }

  function createBin(usableW, usableH, trim) {
    return {
      usableW,
      usableH,
      trim,
      freeRects: [{ x: 0, y: 0, w: usableW, h: usableH }],
      placed: []
    };
  }

  function findBestPlacement(bin, part, kerf) {
    let best = null;
    const orientations = part.grainLocked
      ? [{ w: part.w, h: part.h, rotated: false }]
      : [
          { w: part.w, h: part.h, rotated: false },
          ...(part.w !== part.h ? [{ w: part.h, h: part.w, rotated: true }] : [])
        ];

    for (let i = 0; i < bin.freeRects.length; i++) {
      const fr = bin.freeRects[i];
      for (let o = 0; o < orientations.length; o++) {
        const cand = orientations[o];
        if (cand.w <= fr.w + 1e-6 && cand.h <= fr.h + 1e-6) {
          const leftoverH = Math.abs(fr.w - cand.w);
          const leftoverV = Math.abs(fr.h - cand.h);
          const shortSide = Math.min(leftoverH, leftoverV);
          const longSide = Math.max(leftoverH, leftoverV);
          const score = shortSide * 100000 + longSide;
          if (!best || score < best.score) {
            best = {
              x: fr.x,
              y: fr.y,
              w: cand.w,
              h: cand.h,
              rotated: cand.rotated,
              kerfW: Math.min(bin.usableW - fr.x, cand.w + kerf),
              kerfH: Math.min(bin.usableH - fr.y, cand.h + kerf),
              score
            };
          }
        }
      }
    }
    return best;
  }

  function placeInBin(bin, placement, part) {
    const used = {
      x: placement.x,
      y: placement.y,
      w: placement.kerfW,
      h: placement.kerfH
    };
    const nextFree = [];
    for (let i = 0; i < bin.freeRects.length; i++) {
      const fr = bin.freeRects[i];
      if (!rectsIntersect(fr, used)) {
        nextFree.push(fr);
        continue;
      }
      if (used.x > fr.x && used.x < fr.x + fr.w) {
        nextFree.push({ x: fr.x, y: fr.y, w: used.x - fr.x, h: fr.h });
      }
      if (used.x + used.w < fr.x + fr.w) {
        nextFree.push({ x: used.x + used.w, y: fr.y, w: fr.x + fr.w - (used.x + used.w), h: fr.h });
      }
      if (used.y > fr.y && used.y < fr.y + fr.h) {
        nextFree.push({ x: fr.x, y: fr.y, w: fr.w, h: used.y - fr.y });
      }
      if (used.y + used.h < fr.y + fr.h) {
        nextFree.push({ x: fr.x, y: used.y + used.h, w: fr.w, h: fr.y + fr.h - (used.y + used.h) });
      }
    }
    // Prune redundant contained free rectangles
    const pruned = [];
    for (let i = 0; i < nextFree.length; i++) {
      const a = nextFree[i];
      if (a.w < 1 || a.h < 1) continue;
      let redundant = false;
      for (let j = 0; j < nextFree.length; j++) {
        if (i !== j && rectContainedIn(a, nextFree[j])) {
          redundant = true;
          break;
        }
      }
      if (!redundant) pruned.push(a);
    }
    bin.freeRects = pruned;
    bin.placed.push({
      partId: part.partId,
      label: part.label,
      groupIndex: part.groupIndex,
      x: Number((placement.x + bin.trim).toFixed(2)),
      y: Number((placement.y + bin.trim).toFixed(2)),
      w: placement.w,
      h: placement.h,
      finishedW: part.finishedW,
      finishedH: part.finishedH,
      edges: part.edges || "",
      edgeBandMm: part.edgeBandMm || 0,
      rotated: placement.rotated,
      grainLocked: part.grainLocked
    });
  }

  function extractUsableRemnants(freeRects, trim, materialSku, sheetIndex) {
    const drops = [];
    const seen = [];
    const candidates = (freeRects || [])
      .filter((r) => Math.max(r.w, r.h) >= 400 && Math.min(r.w, r.h) >= 180)
      .sort((a, b) => (b.w * b.h) - (a.w * a.h));
    for (let i = 0; i < candidates.length && drops.length < 3; i++) {
      const c = candidates[i];
      const overlaps = seen.some((s) => rectsIntersect(s, c));
      if (overlaps) continue;
      seen.push(c);
      drops.push({
        tag: (materialSku || "PLY-18") + "-S" + sheetIndex + "-R" + (drops.length + 1),
        x: Number((c.x + trim).toFixed(1)),
        y: Number((c.y + trim).toFixed(1)),
        w: Math.round(c.w),
        h: Math.round(c.h),
        areaM2: Number(((c.w * c.h) / 1e6).toFixed(2))
      });
    }
    return drops;
  }

  function lineHitsPartInterior(axis, pos, placed) {
    const tol = 0.6;
    for (let i = 0; i < placed.length; i++) {
      const p = placed[i];
      if (axis === "RIP") {
        if (pos > p.y + tol && pos < p.y + p.h - tol) return true;
      } else {
        if (pos > p.x + tol && pos < p.x + p.w - tol) return true;
      }
    }
    return false;
  }

  function buildCutSequence(placed, width, height, trim, strategy) {
    const isCrosscutFirst = strategy === "crosscut_first";
    const maxX = width - trim;
    const maxY = height - trim;
    const xSet = new Set();
    const ySet = new Set();
    for (let i = 0; i < placed.length; i++) {
      const p = placed[i];
      const rx = Number((p.x + p.w).toFixed(1));
      const by = Number((p.y + p.h).toFixed(1));
      if (rx > trim + 20 && rx < maxX - 10) xSet.add(rx);
      if (by > trim + 20 && by < maxY - 10) ySet.add(by);
    }
    const xs = Array.from(xSet).sort((a, b) => a - b);
    const ys = Array.from(ySet).sort((a, b) => a - b);

    // Find clear full-sheet cuts first, excluding outer-edge trims that slice across large bottom remnants
    const isNearOuterBottom = (axis, c) => axis === "RIP" && c >= maxY - 95;
    const isNearOuterRight = (axis, c) => axis === "CROSSCUT" && c >= maxX - 55;
    const candidates = [];
    const addAxisCuts = (axis, coords) => {
      const seenPos = [];
      coords.forEach((c) => {
        if (seenPos.some((s) => Math.abs(s - c) < 12)) return;
        if (isNearOuterBottom(axis, c) || isNearOuterRight(axis, c)) return;
        const fullClear = !lineHitsPartInterior(axis, c, placed);
        if (fullClear) {
          seenPos.push(c);
          candidates.push({
            axis,
            phase: 1,
            x1: axis === "RIP" ? trim : c,
            y1: axis === "RIP" ? c : trim,
            x2: axis === "RIP" ? maxX : c,
            y2: axis === "RIP" ? c : maxY,
            posMm: Math.round(axis === "RIP" ? c - trim : c - trim),
            label: (axis === "RIP" ? "Rip @ " : "X-cut @ ") + Math.round(c - trim) + " mm"
          });
        }
      });
    };

    if (isCrosscutFirst) {
      addAxisCuts("CROSSCUT", xs);
      addAxisCuts("RIP", ys);
    } else {
      addAxisCuts("RIP", ys);
      addAxisCuts("CROSSCUT", xs);
    }

    // Add sub-zone partial cuts clamped to free gap between neighboring parts
    const addPartial = (axis, coords) => {
      const seen = [];
      coords.forEach((c) => {
        if (candidates.length >= 7) return;
        if (candidates.some((k) => k.axis === axis && Math.abs(k.posMm - Math.round(c - trim)) < 16)) return;
        if (seen.some((s) => Math.abs(s - c) < 16)) return;
        // Find contiguous segment not hitting any part interior
        const blockers = [];
        for (let i = 0; i < placed.length; i++) {
          const p = placed[i];
          if (axis === "RIP" && c > p.y + 0.6 && c < p.y + p.h - 0.6) blockers.push([p.x, p.x + p.w]);
          if (axis === "CROSSCUT" && c > p.x + 0.6 && c < p.x + p.w - 0.6) blockers.push([p.y, p.y + p.h]);
        }
        if (!blockers.length) return;
        blockers.sort((a, b) => a[0] - b[0]);
        const segStart = axis === "RIP" ? trim : trim;
        const segEnd = axis === "RIP" ? maxX : maxY;
        const firstGap = blockers[0][0] - segStart;
        const lastGap = segEnd - blockers[blockers.length - 1][1];
        let s = segStart, e = segEnd;
        if (lastGap >= firstGap && lastGap >= 180) {
          s = blockers[blockers.length - 1][1];
          e = segEnd;
        } else if (firstGap >= 180) {
          s = segStart;
          e = blockers[0][0];
        } else {
          return;
        }
        seen.push(c);
        candidates.push({
          axis,
          phase: 2,
          x1: axis === "RIP" ? s : c,
          y1: axis === "RIP" ? c : s,
          x2: axis === "RIP" ? e : c,
          y2: axis === "RIP" ? c : e,
          posMm: Math.round(c - trim),
          label: (axis === "RIP" ? "Sub-rip @ " : "Sub-X @ ") + Math.round(c - trim) + " mm"
        });
      });
    };
    if (isCrosscutFirst) {
      addPartial("RIP", ys);
      addPartial("CROSSCUT", xs);
    } else {
      addPartial("CROSSCUT", xs);
      addPartial("RIP", ys);
    }

    return candidates.slice(0, 7).map((st, idx) => Object.assign({ step: idx + 1 }, st));
  }

  function runStrategy(items, usableW, usableH, trim, kerf, comparator) {
    const sorted = items.slice().sort(comparator);
    const bins = [];
    const oversized = [];

    for (let i = 0; i < sorted.length; i++) {
      const part = sorted[i];
      const fitsNormal = part.w <= usableW + 1e-6 && part.h <= usableH + 1e-6;
      const fitsRot = !part.grainLocked && part.h <= usableW + 1e-6 && part.w <= usableH + 1e-6;
      if (!fitsNormal && !fitsRot) {
        oversized.push(part);
        continue;
      }

      let chosenBin = null;
      let chosenPlacement = null;
      for (let b = 0; b < bins.length; b++) {
        const cand = findBestPlacement(bins[b], part, kerf);
        if (cand && (!chosenPlacement || cand.score < chosenPlacement.score)) {
          chosenBin = bins[b];
          chosenPlacement = cand;
        }
      }
      if (!chosenBin) {
        const nb = createBin(usableW, usableH, trim);
        const cand = findBestPlacement(nb, part, kerf);
        placeInBin(nb, cand, part);
        bins.push(nb);
      } else {
        placeInBin(chosenBin, chosenPlacement, part);
      }
    }
    return { bins, oversized };
  }

  function estimateNaiveSheets(items, usableW, usableH, kerf) {
    // Unoptimized single-row shelf cutting without sorting or rotation
    let sheets = 0;
    let curX = 0;
    let curY = 0;
    let rowH = 0;
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      if (p.w > usableW && (p.grainLocked || p.h > usableW)) continue;
      const w = p.w <= usableW ? p.w : p.h;
      const h = p.w <= usableW ? p.h : p.w;
      if (sheets === 0) sheets = 1;
      if (curX > 0 && curX + w > usableW) {
        curX = 0;
        curY += rowH + kerf;
        rowH = 0;
      }
      if (curY + h > usableH) {
        sheets++;
        curX = 0;
        curY = 0;
        rowH = 0;
      }
      curX += w + kerf;
      if (h > rowH) rowH = h;
    }
    return sheets;
  }

  function packCutList(sheetSpec, rawParts) {
    const width = clampNum(sheetSpec.width, 100, 10000, 2440);
    const height = clampNum(sheetSpec.height, 100, 10000, 1220);
    const thicknessMm = clampNum(sheetSpec.thicknessMm, 2, 60, 18);
    const materialSku = String(sheetSpec.materialSku || "BIRCH-18").slice(0, 20);
    const kerf = clampNum(sheetSpec.kerf, 0, 25, 3.2);
    const trim = clampNum(sheetSpec.trim, 0, 100, 10);
    const sheetPrice = clampNum(sheetSpec.sheetPrice, 0, 10000, 74);
    const currency = String(sheetSpec.currency || "$").slice(0, 4);
    const edgeBandMm = clampNum(sheetSpec.edgeBandMm, 0, 5, 0);
    const sizeMode = sheetSpec.sizeMode === "net" ? "net" : "finished";
    const strategy = sheetSpec.strategy === "crosscut_first" ? "crosscut_first" : "rip_first";

    const usableW = Math.max(10, width - trim * 2);
    const usableH = Math.max(10, height - trim * 2);
    const items = expandParts(rawParts || [], edgeBandMm, sizeMode);

    let totalBandMm = 0;
    for (let i = 0; i < items.length; i++) totalBandMm += items[i].bandMmPerPc || 0;

    const strategies = [
      (a, b) => (b.w * b.h) - (a.w * a.h) || Math.max(b.w, b.h) - Math.max(a.w, a.h),
      (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || (b.w * b.h) - (a.w * a.h),
      (a, b) => (b.w + b.h) - (a.w + a.h)
    ];

    let bestRes = null;
    for (let s = 0; s < strategies.length; s++) {
      const res = runStrategy(items, usableW, usableH, trim, kerf, strategies[s]);
      if (!bestRes || res.bins.length < bestRes.bins.length) {
        bestRes = res;
      }
    }

    const sheetArea = width * height;
    let totalPartArea = 0;
    let totalCutLengthMm = 0;
    let totalUsableDrops = 0;
    const sheets = bestRes.bins.map(function (bin, idx) {
      let usedArea = 0;
      let cutMm = trim > 0 ? 2 * (usableW + usableH) : 0;
      for (let i = 0; i < bin.placed.length; i++) {
        const pl = bin.placed[i];
        usedArea += pl.w * pl.h;
        cutMm += 2 * (pl.w + pl.h);
      }
      totalPartArea += usedArea;
      totalCutLengthMm += cutMm;
      const utilPct = sheetArea > 0 ? Number(((usedArea / sheetArea) * 100).toFixed(1)) : 0;
      const remnants = extractUsableRemnants(bin.freeRects, trim, materialSku, idx + 1);
      totalUsableDrops += remnants.length;
      const cutSequence = buildCutSequence(bin.placed, width, height, trim, strategy);
      return {
        index: idx + 1,
        width,
        height,
        thicknessMm,
        materialSku,
        trim,
        kerf,
        strategy,
        placed: bin.placed,
        remnants,
        cutSequence,
        usedAreaMm2: usedArea,
        wasteAreaMm2: Math.max(0, sheetArea - usedArea),
        utilizationPct: utilPct
      };
    });

    const sheetsUsed = sheets.length;
    const totalStockArea = sheetsUsed * sheetArea;
    const overallUtilizationPct = totalStockArea > 0 ? Number(((totalPartArea / totalStockArea) * 100).toFixed(1)) : 0;
    const wastePct = totalStockArea > 0 ? Number((100 - overallUtilizationPct).toFixed(1)) : 0;

    // Baseline comparison: naive cut without 2D optimizer + typical 18% manual layout over-ordering
    const naiveExact = estimateNaiveSheets(items, usableW, usableH, kerf);
    const manualBaselineSheets = Math.max(naiveExact, sheetsUsed > 0 ? Math.ceil(sheetsUsed * 1.25) : 0);
    const sheetsSaved = Math.max(0, manualBaselineSheets - sheetsUsed);
    const estimatedSavings = Number((sheetsSaved * sheetPrice).toFixed(2));
    const totalMaterialCost = Number((sheetsUsed * sheetPrice).toFixed(2));

    return {
      ok: true,
      sheetSpec: { width, height, thicknessMm, materialSku, kerf, trim, sheetPrice, currency, edgeBandMm, sizeMode, strategy },
      totalPartsRequested: items.length,
      placedPartsCount: items.length - bestRes.oversized.length,
      oversizedParts: bestRes.oversized,
      sheetsUsed,
      manualBaselineSheets,
      sheetsSaved,
      estimatedSavings,
      totalMaterialCost,
      overallUtilizationPct,
      wastePct,
      totalCutLengthMeters: Number((totalCutLengthMm / 1000).toFixed(1)),
      totalEdgeBandingMeters: Number((totalBandMm / 1000).toFixed(1)),
      totalUsableDrops,
      sheets
    };
  }

  function buildCutCsv(result) {
    const rows = ["Sheet,MaterialSKU,Thickness_mm,PartID,Label,NetCutW_mm,NetCutH_mm,FinishedW_mm,FinishedH_mm,EdgeBandCode,EdgeBand_mm,X_mm,Y_mm,Rotated_90,GrainLocked"];
    for (let s = 0; s < result.sheets.length; s++) {
      const sh = result.sheets[s];
      for (let i = 0; i < sh.placed.length; i++) {
        const p = sh.placed[i];
        const safeLabel = '"' + String(p.label).replace(/"/g, '""') + '"';
        rows.push([
          sh.index,
          sh.materialSku || "BIRCH-18",
          sh.thicknessMm || 18,
          p.partId,
          safeLabel,
          p.w,
          p.h,
          p.finishedW || p.w,
          p.finishedH || p.h,
          p.edges || "",
          p.edgeBandMm || 0,
          p.x,
          p.y,
          p.rotated ? "YES" : "NO",
          p.grainLocked ? "YES" : "NO"
        ].join(","));
      }
    }
    return rows.join("\n");
  }

  function verifyLicenseKey(rawKey) {
    const key = String(rawKey || "").trim().toUpperCase();
    if (!key) return { valid: false, reason: "EMPTY" };
    // Accepts backend-issued commercial licenses (PML-CAD-*, PML-PRO-*) or signed brand keys (CSP-PRO-XXXX-XXXX)
    if (/^PML-(CAD|CDP|CDS|PRO)-[A-Z0-9]{4,}(-[A-Z0-9]{4,})?$/.test(key)) {
      return { valid: true, tier: "PRO_LIFETIME", code: key };
    }
    const m = /^CSP-PRO-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(key);
    if (m) {
      let sum = 0;
      const body = m[1] + m[2];
      for (let i = 0; i < body.length; i++) sum += body.charCodeAt(i) * (i + 1);
      if (sum % 7 === 0) return { valid: true, tier: "PRO_LIFETIME", code: key };
    }
    return { valid: false, reason: "INVALID_FORMAT" };
  }

  return {
    PRESETS,
    packCutList,
    buildCutCsv,
    verifyLicenseKey
  };
});
