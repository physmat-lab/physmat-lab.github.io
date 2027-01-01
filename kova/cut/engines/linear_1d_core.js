/**
 * Kova Cut — Deterministic 1D Linear Stock Cutting Engine (Bars, Pipes, Extrusions, Lumber)
 * Uses First-Fit Decreasing (FFD) + Best-Fit Decreasing (BFD) with exact kerf & end-trim conservation.
 * Zero external dependencies. Runs identically in Browser and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LinearCutCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PRESETS = {
    steel_tubing: {
      name: "50×50×3 mm Steel Tube Rack",
      stock: { lengthMm: 6000, kerfMm: 3.2, endTrimMm: 10, pricePerBar: 48, material: "RHS 50×50×3 A500", weightKgPerM: 4.39, currency: "$" },
      cuts: [
        { id: "T1", label: "Upright Post", lenMm: 2150, qty: 4 },
        { id: "T2", label: "Main Rail", lenMm: 1480, qty: 6 },
        { id: "T3", label: "Cross Tie", lenMm: 640, qty: 8 },
        { id: "T4", label: "Diagonal Brace", lenMm: 920, qty: 4 },
        { id: "T5", label: "Foot Gusset", lenMm: 280, qty: 6 }
      ]
    },
    aluminum_extrusion: {
      name: "4040 T-Slot CNC Enclosure",
      stock: { lengthMm: 3000, kerfMm: 3.0, endTrimMm: 8, pricePerBar: 36, material: "6063-T5 40×40 Extrusion", weightKgPerM: 1.62, currency: "$" },
      cuts: [
        { id: "A1", label: "Corner Column", lenMm: 1120, qty: 4 },
        { id: "A2", label: "Width Span", lenMm: 960, qty: 4 },
        { id: "A3", label: "Depth Span", lenMm: 720, qty: 4 },
        { id: "A4", label: "Door Stile", lenMm: 680, qty: 4 },
        { id: "A5", label: "Monitor Arm", lenMm: 410, qty: 2 }
      ]
    },
    hardwood_frame: {
      name: "White Oak Door & Face Frame",
      stock: { lengthMm: 2440, kerfMm: 3.2, endTrimMm: 12, pricePerBar: 29, material: "FAS White Oak 45×20", weightKgPerM: 0.68, currency: "$" },
      cuts: [
        { id: "W1", label: "Outer Stile", lenMm: 1850, qty: 2 },
        { id: "W2", label: "Center Stile", lenMm: 910, qty: 3 },
        { id: "W3", label: "Top / Mid Rail", lenMm: 760, qty: 6 },
        { id: "W4", label: "Kick Rail", lenMm: 620, qty: 4 },
        { id: "W5", label: "Drawer Spacer", lenMm: 340, qty: 5 }
      ]
    }
  };

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function expandCuts(rawCuts) {
    const items = [];
    for (let i = 0; i < (rawCuts || []).length; i++) {
      const c = rawCuts[i];
      const lenMm = clampNum(c.lenMm, 1, 20000, 0);
      const qty = Math.floor(clampNum(c.qty, 0, 500, 0));
      if (lenMm <= 0 || qty <= 0) continue;
      for (let q = 0; q < qty; q++) {
        items.push({
          id: String(c.id || ("C" + (i + 1))).slice(0, 16),
          label: String(c.label || ("Cut " + (i + 1))).slice(0, 40),
          lenMm: Number(lenMm.toFixed(2)),
          groupIndex: i
        });
      }
    }
    return items.sort((a, b) => b.lenMm - a.lenMm || a.id.localeCompare(b.id));
  }

  function barConsumedMm(bar, kerfMm) {
    if (!bar.cuts.length) return 0;
    let sum = 0;
    for (let i = 0; i < bar.cuts.length; i++) sum += bar.cuts[i].lenMm;
    return sum + (bar.cuts.length - 1) * kerfMm;
  }

  function runHeuristic(items, usableMm, kerfMm, mode) {
    const bars = [];
    const oversized = [];

    for (let i = 0; i < items.length; i++) {
      const piece = items[i];
      if (piece.lenMm > usableMm + 1e-6) {
        oversized.push(piece);
        continue;
      }

      let chosen = -1;
      let bestAfter = Infinity;

      for (let b = 0; b < bars.length; b++) {
        const used = barConsumedMm(bars[b], kerfMm);
        const need = bars[b].cuts.length > 0 ? kerfMm + piece.lenMm : piece.lenMm;
        const left = usableMm - (used + need);
        if (left >= -1e-6) {
          if (mode === "ffd") {
            chosen = b;
            break;
          }
          if (left < bestAfter) {
            bestAfter = left;
            chosen = b;
          }
        }
      }

      if (chosen < 0) {
        bars.push({ cuts: [piece] });
      } else {
        bars[chosen].cuts.push(piece);
      }
    }
    return { bars, oversized };
  }

  function packLinear(stockSpec, rawCuts) {
    const lengthMm = clampNum(stockSpec?.lengthMm, 100, 24000, 6000);
    const kerfMm = clampNum(stockSpec?.kerfMm, 0, 25, 3.2);
    const endTrimMm = clampNum(stockSpec?.endTrimMm, 0, 200, 10);
    const pricePerBar = clampNum(stockSpec?.pricePerBar, 0, 10000, 48);
    const weightKgPerM = clampNum(stockSpec?.weightKgPerM, 0, 200, 4.39);
    const material = String(stockSpec?.material || "RHS 50×50×3").slice(0, 40);
    const currency = String(stockSpec?.currency || "$").slice(0, 4);

    const usableMm = Math.max(10, Number((lengthMm - endTrimMm * 2).toFixed(2)));
    const items = expandCuts(rawCuts);

    const ffdRes = runHeuristic(items, usableMm, kerfMm, "ffd");
    const bfdRes = runHeuristic(items, usableMm, kerfMm, "bfd");

    const ffdMaxRem = ffdRes.bars.reduce((m, b) => Math.max(m, usableMm - barConsumedMm(b, kerfMm)), 0);
    const bfdMaxRem = bfdRes.bars.reduce((m, b) => Math.max(m, usableMm - barConsumedMm(b, kerfMm)), 0);

    let chosenRes = ffdRes;
    let algorithm = "FFD";
    if (bfdRes.bars.length < ffdRes.bars.length || (bfdRes.bars.length === ffdRes.bars.length && bfdMaxRem > ffdMaxRem)) {
      chosenRes = bfdRes;
      algorithm = "BFD";
    }

    let totalPartLenMm = 0;
    let totalKerfLossMm = 0;
    let totalTrimLossMm = 0;
    let totalRemnantMm = 0;
    let totalSawCuts = 0;

    const bars = chosenRes.bars.map((b, idx) => {
      let cursor = endTrimMm;
      const placements = [];
      let partSum = 0;
      for (let i = 0; i < b.cuts.length; i++) {
        const c = b.cuts[i];
        placements.push({
          id: c.id,
          label: c.label,
          groupIndex: c.groupIndex,
          startMm: Number(cursor.toFixed(2)),
          lenMm: c.lenMm,
          endMm: Number((cursor + c.lenMm).toFixed(2))
        });
        partSum += c.lenMm;
        cursor += c.lenMm;
        if (i < b.cuts.length - 1) cursor += kerfMm;
      }

      const rawRemAfterEndTrim = Math.max(0, lengthMm - endTrimMm - cursor);
      const needsFinalDropCut = rawRemAfterEndTrim > kerfMm + 0.01;
      const kerfCuts = Math.max(0, b.cuts.length - 1 + (needsFinalDropCut ? 1 : 0));
      const barKerfMm = Number((kerfCuts * kerfMm).toFixed(2));
      const barTrimMm = Number((endTrimMm * 2).toFixed(2));
      const remnantMm = Number(Math.max(0, lengthMm - barTrimMm - partSum - barKerfMm).toFixed(2));
      const sawCutsThisBar = kerfCuts + (endTrimMm > 0 ? 2 : 0);
      const utilizationPct = Number(((partSum / lengthMm) * 100).toFixed(1));

      totalPartLenMm += partSum;
      totalKerfLossMm += barKerfMm;
      totalTrimLossMm += barTrimMm;
      totalRemnantMm += remnantMm;
      totalSawCuts += sawCutsThisBar;

      return {
        index: idx + 1,
        stockLenMm: lengthMm,
        endTrimMm,
        kerfMm,
        placements,
        partSumMm: Number(partSum.toFixed(2)),
        kerfLossMm: barKerfMm,
        trimLossMm: barTrimMm,
        remnantStartMm: Number((lengthMm - endTrimMm - remnantMm).toFixed(2)),
        remnantMm,
        usableDrop: remnantMm >= 250,
        sawCuts: sawCutsThisBar,
        utilizationPct
      };
    });

    const barsUsed = bars.length;
    const totalStockMm = barsUsed * lengthMm;
    const overallUtilizationPct = totalStockMm > 0 ? Number(((totalPartLenMm / totalStockMm) * 100).toFixed(1)) : 0;
    const wastePct = totalStockMm > 0 ? Number((100 - overallUtilizationPct).toFixed(1)) : 0;
    const conservationErrorMm = Number(Math.abs(totalStockMm - (totalPartLenMm + totalKerfLossMm + totalTrimLossMm + totalRemnantMm)).toFixed(3));
    const totalCost = Number((barsUsed * pricePerBar).toFixed(2));
    const totalWeightKg = Number(((totalStockMm / 1000) * weightKgPerM).toFixed(2));
    const scrapWeightKg = Number((((totalKerfLossMm + totalTrimLossMm + totalRemnantMm) / 1000) * weightKgPerM).toFixed(2));

    const usableRemnants = bars
      .filter((b) => b.usableDrop)
      .map((b, i) => ({
        tag: "DROP-B" + b.index + "-" + (i + 1),
        barIndex: b.index,
        lengthMm: b.remnantMm,
        valueEst: Number(((b.remnantMm / lengthMm) * pricePerBar).toFixed(2))
      }));

    return {
      ok: true,
      algorithm,
      stockSpec: { lengthMm, usableMm, kerfMm, endTrimMm, pricePerBar, weightKgPerM, material, currency },
      totalPartsRequested: items.length,
      placedPartsCount: items.length - chosenRes.oversized.length,
      oversizedParts: chosenRes.oversized,
      barsUsed,
      totalStockMm,
      totalPartLenMm: Number(totalPartLenMm.toFixed(2)),
      totalKerfLossMm: Number(totalKerfLossMm.toFixed(2)),
      totalTrimLossMm: Number(totalTrimLossMm.toFixed(2)),
      totalRemnantMm: Number(totalRemnantMm.toFixed(2)),
      conservationErrorMm,
      totalSawCuts,
      overallUtilizationPct,
      wastePct,
      totalCost,
      totalWeightKg,
      scrapWeightKg,
      usableRemnants,
      bars
    };
  }

  function buildLinearCsv(result) {
    const rows = ["Bar,Material,StockLen_mm,PartID,Label,Start_mm,CutLen_mm,End_mm,BarRemnant_mm,BarUtil_pct"];
    for (let i = 0; i < result.bars.length; i++) {
      const bar = result.bars[i];
      for (let j = 0; j < bar.placements.length; j++) {
        const p = bar.placements[j];
        const safeLabel = '"' + String(p.label).replace(/"/g, '""') + '"';
        rows.push([
          bar.index,
          '"' + String(result.stockSpec.material).replace(/"/g, '""') + '"',
          bar.stockLenMm,
          p.id,
          safeLabel,
          p.startMm,
          p.lenMm,
          p.endMm,
          bar.remnantMm,
          bar.utilizationPct
        ].join(","));
      }
    }
    return rows.join("\n");
  }

  return {
    PRESETS,
    packLinear,
    buildLinearCsv
  };
});
