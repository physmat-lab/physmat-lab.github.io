/**
 * BendDfmCore — Deterministic Browser ISO 10303-21 (.STEP AP203/AP214) & .SVG Contour Parser
 * + Sheet-Metal Bend K-Factor, Bend Allowance, Bend Deduction & SendCutSend/OSH Cut DFM Engine
 * Zero external dependencies. Runs identically in Browser RAM and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BendDfmCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MATERIALS = {
    stainless_304: {
      id: "stainless_304",
      name: "Stainless 304",
      shortName: "304 Stainless",
      defaultK: 0.44,
      minHoleFactor: 1.2,
      minRadiusFactor: 1.2,
      tensileMpa: 585,
      densityKgM3: 8000,
      note: "High springback; holes require >= 1.2x thickness to prevent punch/laser taper."
    },
    mild_steel: {
      id: "mild_steel",
      name: "Mild Steel A36 / 1008",
      shortName: "Mild Steel A36",
      defaultK: 0.42,
      minHoleFactor: 1.0,
      minRadiusFactor: 1.0,
      tensileMpa: 400,
      densityKgM3: 7850,
      note: "Formable carbon steel; standard 1.0x thickness minimum hole and bend radius."
    },
    aluminum_5052: {
      id: "aluminum_5052",
      name: "Aluminum 5052-H32",
      shortName: "Aluminum 5052",
      defaultK: 0.38,
      minHoleFactor: 1.0,
      minRadiusFactor: 1.0,
      tensileMpa: 228,
      densityKgM3: 2680,
      note: "Preferred forming alloy; bends cleanly at 1.0x thickness inside radius."
    },
    aluminum_6061: {
      id: "aluminum_6061",
      name: "Aluminum 6061-T6",
      shortName: "Aluminum 6061",
      defaultK: 0.45,
      minHoleFactor: 1.2,
      minRadiusFactor: 2.0,
      tensileMpa: 310,
      densityKgM3: 2700,
      note: "Brittle T6 temper; requires >= 2.0x thickness inside radius to avoid outer cracking."
    }
  };

  /* Realistic built-in ISO-10303-21 AP214 L-Bracket (304 Stainless, 3.0 mm, 120 x 55 x 80 mm) */
  const SAMPLE_STEP_BRACKET = [
    "ISO-10303-21;",
    "HEADER;",
    "FILE_DESCRIPTION(('Kova Cut Reference L-Bracket 304SS 3mm'),'2;1');",
    "FILE_NAME('sample_bracket_304.step','2026-01-15T10:00:00',('Kova Fab Lab'),('Kova Cut'),'STEP AP214','Kova Cut CAD','');",
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
    "ENDSEC;",
    "DATA;",
    "#10 = SI_UNIT(.MILLI.,.METRE.);",
    "#11 = CARTESIAN_POINT('Outer_Base_0',(0.0,0.0,0.0));",
    "#12 = CARTESIAN_POINT('Outer_Base_1',(55.0,0.0,0.0));",
    "#13 = CARTESIAN_POINT('Outer_Base_2',(55.0,80.0,0.0));",
    "#14 = CARTESIAN_POINT('Outer_Base_3',(0.0,80.0,0.0));",
    "#15 = CARTESIAN_POINT('Inner_Base_0',(3.0,0.0,3.0));",
    "#16 = CARTESIAN_POINT('Inner_Base_1',(55.0,0.0,3.0));",
    "#17 = CARTESIAN_POINT('Inner_Base_2',(55.0,80.0,3.0));",
    "#18 = CARTESIAN_POINT('Inner_Base_3',(3.0,80.0,3.0));",
    "#19 = CARTESIAN_POINT('Outer_Wall_0',(0.0,0.0,120.0));",
    "#20 = CARTESIAN_POINT('Outer_Wall_1',(0.0,80.0,120.0));",
    "#21 = CARTESIAN_POINT('Inner_Wall_0',(3.0,0.0,120.0));",
    "#22 = CARTESIAN_POINT('Inner_Wall_1',(3.0,80.0,120.0));",
    "#23 = CARTESIAN_POINT('Bend_Arc_Start',(6.2,0.0,3.0));",
    "#24 = CARTESIAN_POINT('Bend_Arc_End',(3.0,0.0,6.2));",
    "#25 = CARTESIAN_POINT('Hole_A1_Ctr',(0.0,22.0,92.0));",
    "#26 = CARTESIAN_POINT('Hole_A2_Ctr',(0.0,58.0,92.0));",
    "#27 = CARTESIAN_POINT('Hole_B1_Ctr',(32.0,40.0,0.0));",
    "#28 = AXIS2_PLACEMENT_3D('Hole_A1_Axis',#25,#40,#41);",
    "#29 = AXIS2_PLACEMENT_3D('Hole_A2_Axis',#26,#40,#41);",
    "#30 = AXIS2_PLACEMENT_3D('Hole_B1_Axis',#27,#42,#41);",
    "#31 = CIRCLE('Mount_Hole_A1',#28,3.25);",
    "#32 = CIRCLE('Mount_Hole_A2',#29,3.25);",
    "#33 = CIRCLE('Clearance_Hole_B1',#30,2.50);",
    "#34 = ADVANCED_FACE('Outer_Flange_A',(#50),#60,.T.);",
    "#35 = ADVANCED_FACE('Outer_Flange_B',(#51),#61,.T.);",
    "#36 = ADVANCED_FACE('Inner_Flange_A',(#52),#62,.T.);",
    "#37 = ADVANCED_FACE('Inner_Flange_B',(#53),#63,.T.);",
    "#38 = CLOSED_SHELL('Bracket_Shell',(#34,#35,#36,#37));",
    "#39 = MANIFOLD_SOLID_BREP('L_Bracket_304SS',#38);",
    "ENDSEC;",
    "END-ISO-10303-21;"
  ].join("\n");

  /* Realistic built-in ISO-10303-21 AP203 Flat Plate (5052 Aluminum, 2.0 mm, 160 x 95 x 2.0 mm) */
  const SAMPLE_STEP_PLATE = [
    "ISO-10303-21;",
    "HEADER;",
    "FILE_DESCRIPTION(('Kova Cut Reference Mounting Plate 5052Al 2mm'),'2;1');",
    "FILE_NAME('sample_plate_5052.step','2026-01-15T10:05:00',('Kova Fab Lab'),('Kova Cut'),'STEP AP203','Kova Cut CAD','');",
    "FILE_SCHEMA(('CONFIG_CONTROL_DESIGN'));",
    "ENDSEC;",
    "DATA;",
    "#10 = SI_UNIT(.MILLI.,.METRE.);",
    "#11 = CARTESIAN_POINT('Bot_0',(0.0,0.0,0.0));",
    "#12 = CARTESIAN_POINT('Bot_1',(160.0,0.0,0.0));",
    "#13 = CARTESIAN_POINT('Bot_2',(160.0,95.0,0.0));",
    "#14 = CARTESIAN_POINT('Bot_3',(0.0,95.0,0.0));",
    "#15 = CARTESIAN_POINT('Top_0',(0.0,0.0,2.0));",
    "#16 = CARTESIAN_POINT('Top_1',(160.0,0.0,2.0));",
    "#17 = CARTESIAN_POINT('Top_2',(160.0,95.0,2.0));",
    "#18 = CARTESIAN_POINT('Top_3',(0.0,95.0,2.0));",
    "#19 = CARTESIAN_POINT('Hole_1',(18.0,18.0,0.0));",
    "#20 = CARTESIAN_POINT('Hole_2',(142.0,18.0,0.0));",
    "#21 = CARTESIAN_POINT('Hole_3',(142.0,77.0,0.0));",
    "#22 = CARTESIAN_POINT('Hole_4',(18.0,77.0,0.0));",
    "#23 = CIRCLE('Corner_Hole_1',#19,2.2);",
    "#24 = CIRCLE('Corner_Hole_2',#20,2.2);",
    "#25 = CIRCLE('Corner_Hole_3',#21,2.2);",
    "#26 = CIRCLE('Corner_Hole_4',#22,2.2);",
    "#27 = ADVANCED_FACE('Top_Face',(#30),#40,.T.);",
    "#28 = ADVANCED_FACE('Bottom_Face',(#31),#41,.T.);",
    "#29 = MANIFOLD_SOLID_BREP('Mount_Plate_5052',#27);",
    "ENDSEC;",
    "END-ISO-10303-21;"
  ].join("\n");

  /* Realistic built-in .SVG Sheet-Metal Faceplate Contour (140 x 86 mm) */
  const SAMPLE_SVG_ENCLOSURE = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="140mm" height="86mm" viewBox="0 0 140 86">`,
    `  <rect x="0" y="0" width="140" height="86" fill="none" stroke="#185894" stroke-width="0.6"/>`,
    `  <rect x="26" y="20" width="54" height="32" fill="none" stroke="#185894" stroke-width="0.6"/>`,
    `  <circle cx="12" cy="12" r="2.2" fill="none" stroke="#0d6b3f" stroke-width="0.6"/>`,
    `  <circle cx="128" cy="12" r="2.2" fill="none" stroke="#0d6b3f" stroke-width="0.6"/>`,
    `  <circle cx="128" cy="74" r="2.2" fill="none" stroke="#0d6b3f" stroke-width="0.6"/>`,
    `  <circle cx="12" cy="74" r="2.2" fill="none" stroke="#0d6b3f" stroke-width="0.6"/>`,
    `  <circle cx="106" cy="43" r="11" fill="none" stroke="#0d6b3f" stroke-width="0.6"/>`,
    `  <path d="M 96 66 L 120 66 L 120 74 L 96 74 Z" fill="none" stroke="#185894" stroke-width="0.6"/>`,
    `</svg>`
  ].join("\n");

  const SAMPLES = [
    {
      id: "bracket_304_step",
      name: "sample_bracket_304.step",
      format: "STEP",
      label: "304SS L-Bracket (.step)",
      raw: SAMPLE_STEP_BRACKET,
      preset: {
        materialId: "stainless_304",
        thicknessMm: 3.0,
        insideRadiusMm: 3.6,
        bendAngleDeg: 90,
        kFactor: 0.44,
        flangeAMm: 120,
        flangeBMm: 55,
        partWidthMm: 80,
        bendCount: 1,
        holeDiaMm: 5.0,
        holeToBendMm: 12.0
      }
    },
    {
      id: "plate_5052_step",
      name: "sample_plate_5052.step",
      format: "STEP",
      label: "5052 Al Plate (.step)",
      raw: SAMPLE_STEP_PLATE,
      preset: {
        materialId: "aluminum_5052",
        thicknessMm: 2.0,
        insideRadiusMm: 2.0,
        bendAngleDeg: 90,
        kFactor: 0.38,
        flangeAMm: 110,
        flangeBMm: 50,
        partWidthMm: 95,
        bendCount: 2,
        holeDiaMm: 4.4,
        holeToBendMm: 8.5
      }
    },
    {
      id: "enclosure_svg",
      name: "sample_enclosure_panel.svg",
      format: "SVG",
      label: "Enclosure Panel (.svg)",
      raw: SAMPLE_SVG_ENCLOSURE,
      preset: {
        materialId: "mild_steel",
        thicknessMm: 2.5,
        insideRadiusMm: 2.5,
        bendAngleDeg: 90,
        kFactor: 0.42,
        flangeAMm: 140,
        flangeBMm: 42,
        partWidthMm: 86,
        bendCount: 1,
        holeDiaMm: 4.4,
        holeToBendMm: 9.5
      }
    }
  ];

  function round3(n) {
    return Math.round((Number(n) || 0) * 1000) / 1000;
  }

  function inferWallThicknessFromPoints(points, dx, dy, dz) {
    const dims = [dx, dy, dz].filter((d) => d > 0.001).sort((a, b) => a - b);
    const bboxMinMm = dims.length ? dims[0] : 0;
    if (bboxMinMm > 0 && bboxMinMm <= 16) {
      return { thicknessMm: round3(bboxMinMm), method: "min_bbox_axis" };
    }
    /* For 3D bent shells (e.g., 55 x 80 x 120 mm L-bracket), detect smallest recurring face offset in [0.5, 16] mm */
    const stepCounts = new Map();
    for (let axis = 0; axis < 3; axis++) {
      const vals = Array.from(new Set(points.map((p) => Math.round(p[axis] * 100) / 100))).sort((a, b) => a - b);
      for (let i = 1; i < vals.length; i++) {
        const delta = Math.round((vals[i] - vals[i - 1]) * 100) / 100;
        if (delta >= 0.4 && delta <= 16) {
          const key = delta.toFixed(2);
          stepCounts.set(key, (stepCounts.get(key) || 0) + 1);
        }
      }
    }
    if (stepCounts.size > 0) {
      let bestDelta = 0;
      let bestScore = -1;
      stepCounts.forEach((cnt, key) => {
        const d = parseFloat(key);
        const score = cnt * 10 - d * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestDelta = d;
        }
      });
      if (bestDelta > 0) {
        return { thicknessMm: round3(bestDelta), method: "planar_wall_step" };
      }
    }
    return { thicknessMm: round3(bboxMinMm > 0 ? Math.min(bboxMinMm, 6) : 3.0), method: "fallback_default" };
  }

  function parseStep(text, filename) {
    const raw = String(text || "");
    const name = filename || "uploaded.step";
    /* Strip block comments without nested backtracking */
    const cleaned = raw.replace(/\/\*[\s\S]*?\*\//g, " ");
    const isInch = /CONVERSION_BASED_UNIT\s*\(\s*'INCH'/i.test(cleaned);
    const scale = isInch ? 25.4 : 1.0;

    let schema = "ISO-10303-21";
    const schemaMatch = /FILE_SCHEMA\s*\(\s*\(\s*'([^']+)'/i.exec(cleaned);
    if (schemaMatch) {
      const s = schemaMatch[1];
      if (/214|AUTOMOTIVE_DESIGN/i.test(s)) schema = "STEP AP214";
      else if (/203|CONFIG_CONTROL_DESIGN/i.test(s)) schema = "STEP AP203";
      else if (/242/i.test(s)) schema = "STEP AP242";
      else schema = s.slice(0, 28);
    }

    /* Count all STEP #N = ENTITY_NAME(...) declarations */
    const entityRe = /#\d+\s*=\s*([A-Z0-9_]+)\s*\(/gi;
    const entityCounts = {};
    let totalEntities = 0;
    let em;
    while ((em = entityRe.exec(cleaned)) !== null) {
      const kind = em[1].toUpperCase();
      entityCounts[kind] = (entityCounts[kind] || 0) + 1;
      totalEntities++;
    }

    /* Extract CARTESIAN_POINT('...', (x, y, z)) */
    const ptRe = /CARTESIAN_POINT\s*\(\s*'[^']*'\s*,\s*\(\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*,\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)(?:\s*,\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?))?\s*\)\s*\)/gi;
    const points = [];
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    let pm;
    while ((pm = ptRe.exec(cleaned)) !== null) {
      const x = parseFloat(pm[1]) * scale;
      const y = parseFloat(pm[2]) * scale;
      const z = (pm[3] !== undefined ? parseFloat(pm[3]) : 0) * scale;
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        points.push([x, y, z]);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }

    /* Extract CIRCLE('...', #axis, radius) */
    const circRe = /CIRCLE\s*\(\s*'[^']*'\s*,\s*#\d+\s*,\s*([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*\)/gi;
    const holeDiametersMm = [];
    let cm;
    while ((cm = circRe.exec(cleaned)) !== null) {
      const r = parseFloat(cm[1]) * scale;
      if (Number.isFinite(r) && r > 0) holeDiametersMm.push(round3(r * 2));
    }

    if (!points.length) {
      return {
        ok: false,
        format: "STEP",
        name,
        schema,
        error: "No CARTESIAN_POINT entities found in STEP file."
      };
    }

    const dx = round3(maxX - minX);
    const dy = round3(maxY - minY);
    const dz = round3(maxZ - minZ);
    const sortedDims = [dx, dy, dz].sort((a, b) => b - a);
    const inferred = inferWallThicknessFromPoints(points, dx, dy, dz);
    const minHoleDiaMm = holeDiametersMm.length ? Math.min.apply(null, holeDiametersMm) : null;

    return {
      ok: true,
      format: "STEP",
      name,
      schema,
      units: isInch ? "in -> mm" : "mm",
      bboxMm: { x: dx, y: dy, z: dz },
      bboxMinMm: round3(Math.min(dx, dy, dz)),
      inferredThicknessMm: inferred.thicknessMm,
      thicknessMethod: inferred.method,
      suggestedFlangeAMm: round3(sortedDims[0] || 100),
      suggestedFlangeBMm: round3(sortedDims[2] > 16 ? sortedDims[2] : Math.max(25, (sortedDims[1] || 60) * 0.5)),
      suggestedWidthMm: round3(sortedDims[1] || 60),
      pointCount: points.length,
      entityCount: totalEntities || points.length,
      faceCount: entityCounts.ADVANCED_FACE || 0,
      circleCount: holeDiametersMm.length,
      holeDiametersMm,
      minHoleDiaMm,
      entityCounts
    };
  }

  function parseSvgUnitScale(svgTag) {
    const wAttr = /\bwidth\s*=\s*["']([^"']+)["']/i.exec(svgTag);
    const vbAttr = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(svgTag);
    if (wAttr && vbAttr) {
      const m = /^([\d.]+)\s*(mm|cm|in|px)?$/i.exec(wAttr[1].trim());
      const vb = vbAttr[1].trim().split(/[\s,]+/).map(Number);
      if (m && vb.length === 4 && vb[2] > 0) {
        const val = parseFloat(m[1]);
        const unit = (m[2] || "px").toLowerCase();
        const factor = unit === "mm" ? 1 : unit === "cm" ? 10 : unit === "in" ? 25.4 : 25.4 / 96;
        return (val * factor) / vb[2];
      }
    }
    if (wAttr && /mm/i.test(wAttr[1])) return 1.0;
    if (wAttr && /in/i.test(wAttr[1])) return 25.4;
    return 1.0;
  }

  function readAttr(tag, attrName) {
    const re = new RegExp("\\b" + attrName + "\\s*=\\s*[\"']([^\"']+)[\"']", "i");
    const m = re.exec(tag);
    return m ? m[1] : null;
  }

  function parsePathVertices(dStr) {
    const tokens = String(dStr || "").match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
    const segs = [];
    let i = 0;
    let cmd = "";
    let cx = 0, cy = 0, sx = 0, sy = 0;
    const nextNum = () => (i < tokens.length ? parseFloat(tokens[i++]) : NaN);

    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) {
        cmd = tokens[i++];
      }
      if (cmd === "M" || cmd === "m") {
        const x = nextNum();
        const y = nextNum();
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        cx = cmd === "m" ? cx + x : x;
        cy = cmd === "m" ? cy + y : y;
        sx = cx;
        sy = cy;
        cmd = cmd === "m" ? "l" : "L";
      } else if (cmd === "L" || cmd === "l") {
        const x = nextNum();
        const y = nextNum();
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        const nx = cmd === "l" ? cx + x : x;
        const ny = cmd === "l" ? cy + y : y;
        segs.push([cx, cy, nx, ny]);
        cx = nx;
        cy = ny;
      } else if (cmd === "H" || cmd === "h") {
        const x = nextNum();
        if (!Number.isFinite(x)) break;
        const nx = cmd === "h" ? cx + x : x;
        segs.push([cx, cy, nx, cy]);
        cx = nx;
      } else if (cmd === "V" || cmd === "v") {
        const y = nextNum();
        if (!Number.isFinite(y)) break;
        const ny = cmd === "v" ? cy + y : y;
        segs.push([cx, cy, cx, ny]);
        cy = ny;
      } else if (cmd === "C" || cmd === "c") {
        const x1 = nextNum(), y1 = nextNum(), x2 = nextNum(), y2 = nextNum(), x = nextNum(), y = nextNum();
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        const nx = cmd === "c" ? cx + x : x;
        const ny = cmd === "c" ? cy + y : y;
        segs.push([cx, cy, nx, ny]);
        cx = nx;
        cy = ny;
      } else if (cmd === "Q" || cmd === "q") {
        const x1 = nextNum(), y1 = nextNum(), x = nextNum(), y = nextNum();
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        const nx = cmd === "q" ? cx + x : x;
        const ny = cmd === "q" ? cy + y : y;
        segs.push([cx, cy, nx, ny]);
        cx = nx;
        cy = ny;
      } else if (cmd === "A" || cmd === "a") {
        nextNum(); nextNum(); nextNum(); nextNum(); nextNum();
        const x = nextNum(), y = nextNum();
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        const nx = cmd === "a" ? cx + x : x;
        const ny = cmd === "a" ? cy + y : y;
        segs.push([cx, cy, nx, ny]);
        cx = nx;
        cy = ny;
      } else if (cmd === "Z" || cmd === "z") {
        if (Math.hypot(cx - sx, cy - sy) > 1e-6) segs.push([cx, cy, sx, sy]);
        cx = sx;
        cy = sy;
      } else {
        i++;
      }
    }
    return segs;
  }

  function parseSvg(text, filename) {
    const raw = String(text || "");
    const name = filename || "uploaded.svg";
    const svgTagMatch = /<svg\b[^>]*>/i.exec(raw);
    const scale = svgTagMatch ? parseSvgUnitScale(svgTagMatch[0]) : 1.0;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const bump = (x, y) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };

    const rects = [];
    const circles = [];
    const segments = [];
    const holeDiametersMm = [];
    let cutLengthMm = 0;
    let entityCount = 0;
    let rectCount = 0, circleCount = 0, pathCount = 0;

    /* <rect> */
    const rectRe = /<rect\b[^>]*>/gi;
    let m;
    while ((m = rectRe.exec(raw)) !== null) {
      const x = (parseFloat(readAttr(m[0], "x")) || 0) * scale;
      const y = (parseFloat(readAttr(m[0], "y")) || 0) * scale;
      const w = (parseFloat(readAttr(m[0], "width")) || 0) * scale;
      const h = (parseFloat(readAttr(m[0], "height")) || 0) * scale;
      if (w > 0 && h > 0) {
        rects.push({ x, y, w, h });
        bump(x, y);
        bump(x + w, y + h);
        cutLengthMm += 2 * (w + h);
        rectCount++;
        entityCount++;
      }
    }

    /* <circle> */
    const circRe = /<circle\b[^>]*>/gi;
    while ((m = circRe.exec(raw)) !== null) {
      const cx = (parseFloat(readAttr(m[0], "cx")) || 0) * scale;
      const cy = (parseFloat(readAttr(m[0], "cy")) || 0) * scale;
      const r = (parseFloat(readAttr(m[0], "r")) || 0) * scale;
      if (r > 0) {
        circles.push({ cx, cy, r });
        bump(cx - r, cy - r);
        bump(cx + r, cy + r);
        holeDiametersMm.push(round3(r * 2));
        cutLengthMm += 2 * Math.PI * r;
        circleCount++;
        entityCount++;
      }
    }

    /* <path> */
    const pathRe = /<path\b[^>]*>/gi;
    while ((m = pathRe.exec(raw)) !== null) {
      const d = readAttr(m[0], "d");
      if (!d) continue;
      const segs = parsePathVertices(d);
      if (segs.length) {
        pathCount++;
        entityCount++;
        for (let k = 0; k < segs.length; k++) {
          const s = segs[k].map((v) => v * scale);
          segments.push(s);
          bump(s[0], s[1]);
          bump(s[2], s[3]);
          cutLengthMm += Math.hypot(s[2] - s[0], s[3] - s[1]);
        }
      }
    }

    if (!entityCount) {
      return {
        ok: false,
        format: "SVG",
        name,
        error: "No <rect>, <circle>, or <path> contours found in SVG file."
      };
    }

    const dx = round3(maxX - minX);
    const dy = round3(maxY - minY);
    const minHoleDiaMm = holeDiametersMm.length ? Math.min.apply(null, holeDiametersMm) : null;

    return {
      ok: true,
      format: "SVG",
      name,
      schema: "SVG 1.1 / 2.0",
      units: "mm",
      bboxMm: { x: dx, y: dy, z: 0 },
      bboxMinMm: 0,
      inferredThicknessMm: 2.5,
      thicknessMethod: "2d_contour_default",
      suggestedFlangeAMm: round3(Math.max(dx, dy)),
      suggestedFlangeBMm: round3(Math.max(25, Math.min(dx, dy) * 0.5)),
      suggestedWidthMm: round3(Math.min(dx, dy)),
      pointCount: rects.length * 4 + circles.length + segments.length * 2,
      entityCount,
      rectCount,
      circleCount,
      pathCount,
      cutLengthMm: round3(cutLengthMm),
      holeDiametersMm,
      minHoleDiaMm,
      preview: { minX, minY, width: dx, height: dy, rects, circles, segments }
    };
  }

  function parseCadFile(text, filename) {
    const lower = String(filename || "").toLowerCase();
    const trimmed = String(text || "").trim();
    if (lower.endsWith(".svg") || trimmed.startsWith("<svg") || /<svg\b/i.test(trimmed.slice(0, 400))) {
      return parseSvg(text, filename);
    }
    return parseStep(text, filename);
  }

  function computeBendDfm(input) {
    const mat = MATERIALS[input.materialId] || MATERIALS.stainless_304;
    const thicknessMm = Math.max(0.4, Math.min(25, Number(input.thicknessMm) || 3.0));
    const insideRadiusMm = Math.max(0.2, Math.min(60, Number(input.insideRadiusMm) || thicknessMm));
    const bendAngleDeg = Math.max(1, Math.min(175, Number(input.bendAngleDeg) || 90));
    const kFactor = Math.max(0.15, Math.min(0.65, Number(input.kFactor) || mat.defaultK));
    const flangeAMm = Math.max(5, Math.min(3000, Number(input.flangeAMm) || 120));
    const flangeBMm = Math.max(5, Math.min(3000, Number(input.flangeBMm) || 55));
    const partWidthMm = Math.max(5, Math.min(3000, Number(input.partWidthMm) || 80));
    const bendCount = Math.max(1, Math.min(6, Math.round(Number(input.bendCount) || 1)));
    const holeDiaMm = Math.max(0.5, Math.min(500, Number(input.holeDiaMm) || 5.0));
    const holeToBendMm = Math.max(0, Math.min(500, Number(input.holeToBendMm) || 12.0));

    const angleRad = (Math.PI / 180) * bendAngleDeg;
    /* Exact Sheet-Metal Bend Equations */
    const bendAllowanceMm = (Math.PI / 180) * bendAngleDeg * (insideRadiusMm + kFactor * thicknessMm);
    const outsideSetbackMm = Math.tan(angleRad / 2) * (insideRadiusMm + thicknessMm);
    const bendDeductionMm = 2 * outsideSetbackMm - bendAllowanceMm;
    const neutralRadiusMm = insideRadiusMm + kFactor * thicknessMm;

    /* Flat-Pattern Blank Length (L-bracket for 1 bend; U/hat channel for n >= 2 bends) */
    const flatLengthMm = Math.max(
      bendAllowanceMm,
      flangeAMm + flangeBMm * bendCount - bendDeductionMm * bendCount
    );

    /* Air-bending press brake estimate: F(kN/m) = (1.42 * UTS_MPa * t^2) / V_mm -> metric tons/m = F / 9.80665 */
    const vDieMm = round3(Math.max(6, thicknessMm * 8));
    const pressTonsPerM = round3((1.42 * mat.tensileMpa * thicknessMm * thicknessMm) / (vDieMm * 9.80665));
    const estPressTons = round3(pressTonsPerM * (partWidthMm / 1000));
    const blankAreaMm2 = flatLengthMm * partWidthMm;
    const partWeightKg = round3((blankAreaMm2 * thicknessMm / 1e9) * mat.densityKgM3);

    /* SendCutSend / OSH Cut DFM Manufacturing Rules */
    const minHoleDiaMm = round3(mat.minHoleFactor * thicknessMm);
    const minHoleToBendMm = round3(2.5 * thicknessMm + insideRadiusMm);
    const minFlangeMm = round3(4.0 * thicknessMm + insideRadiusMm);
    const minInsideRadiusMm = round3(mat.minRadiusFactor * thicknessMm);
    const smallestFlangeMm = Math.min(flangeAMm, flangeBMm);

    const checks = [
      {
        id: "min_hole_dia",
        rule: "Min Hole Diameter",
        standard: `>= ${mat.minHoleFactor.toFixed(1)}×t (${mat.shortName})`,
        actualMm: round3(holeDiaMm),
        limitMm: minHoleDiaMm,
        pass: holeDiaMm + 1e-6 >= minHoleDiaMm,
        advice: holeDiaMm >= minHoleDiaMm
          ? "Safe for fiber-laser pierce without slag blowback."
          : `Increase hole diameter by +${round3(minHoleDiaMm - holeDiaMm)} mm (to >= ${minHoleDiaMm} mm).`
      },
      {
        id: "hole_to_bend",
        rule: "Hole-to-Bend Clearance",
        standard: ">= 2.5×t + R",
        actualMm: round3(holeToBendMm),
        limitMm: minHoleToBendMm,
        pass: holeToBendMm + 1e-6 >= minHoleToBendMm,
        advice: holeToBendMm >= minHoleToBendMm
          ? "Clear of press-brake deformation zone; zero ovaling."
          : `Move hole ${round3(minHoleToBendMm - holeToBendMm)} mm farther from bend line (or add relief slot).`
      },
      {
        id: "min_flange",
        rule: "Min Flange Height",
        standard: ">= 4.0×t + R",
        actualMm: round3(smallestFlangeMm),
        limitMm: minFlangeMm,
        pass: smallestFlangeMm + 1e-6 >= minFlangeMm,
        advice: smallestFlangeMm >= minFlangeMm
          ? `Bridges V${Math.round(vDieMm)} die shoulders cleanly.`
          : `Extend short flange by +${round3(minFlangeMm - smallestFlangeMm)} mm so it sits across V-die.`
      },
      {
        id: "min_radius",
        rule: "Min Inside Bend Radius",
        standard: `>= ${mat.minRadiusFactor.toFixed(1)}×t (${mat.shortName})`,
        actualMm: round3(insideRadiusMm),
        limitMm: minInsideRadiusMm,
        pass: insideRadiusMm + 1e-6 >= minInsideRadiusMm,
        advice: insideRadiusMm >= minInsideRadiusMm
          ? "Outer grain strain within safe ductility envelope."
          : `Increase inside radius to >= ${minInsideRadiusMm} mm to prevent outer bend cracking.`
      }
    ];

    const passedChecks = checks.filter((c) => c.pass).length;
    const allPass = passedChecks === checks.length;

    return {
      ok: true,
      material: mat,
      inputs: {
        materialId: mat.id,
        thicknessMm: round3(thicknessMm),
        insideRadiusMm: round3(insideRadiusMm),
        bendAngleDeg: round3(bendAngleDeg),
        kFactor: round3(kFactor),
        flangeAMm: round3(flangeAMm),
        flangeBMm: round3(flangeBMm),
        partWidthMm: round3(partWidthMm),
        bendCount,
        holeDiaMm: round3(holeDiaMm),
        holeToBendMm: round3(holeToBendMm)
      },
      bendAllowanceMm: round3(bendAllowanceMm),
      outsideSetbackMm: round3(outsideSetbackMm),
      bendDeductionMm: round3(bendDeductionMm),
      neutralRadiusMm: round3(neutralRadiusMm),
      flatLengthMm: round3(flatLengthMm),
      blankWidthMm: round3(partWidthMm),
      blankAreaCm2: round3(blankAreaMm2 / 100),
      partWeightKg,
      vDieMm,
      estPressTons,
      checks,
      passedChecks,
      totalChecks: checks.length,
      dfmStatus: allPass ? "PASS" : "REVIEW"
    };
  }

  function buildBendDfmCsv(result, parsedCad) {
    const rows = [
      "Section,Parameter,Value,Limit,Status,Notes",
      `Geometry,SourceFile,"${String(parsedCad?.name || "manual").replace(/"/g, '""')}",,INFO,"${parsedCad?.format || "MANUAL"} (${parsedCad?.schema || "ISO 2768-mK"})"`,
      `Material,Alloy,"${result.material.name}",,INFO,"K=${result.inputs.kFactor}"`,
      `Bend,Thickness_mm,${result.inputs.thicknessMm},,INFO,"Inside R=${result.inputs.insideRadiusMm} mm"`,
      `Bend,BendAngle_deg,${result.inputs.bendAngleDeg},,INFO,"${result.inputs.bendCount} bend(s)"`,
      `Bend,BendAllowance_BA_mm,${result.bendAllowanceMm},,PASS,"BA=(pi/180)*A*(R+K*t)"`,
      `Bend,BendDeduction_BD_mm,${result.bendDeductionMm},,PASS,"BD=2*(R+t)*tan(A/2)-BA"`,
      `Bend,FlatPatternLength_mm,${result.flatLengthMm},,PASS,"Blank ${result.flatLengthMm} x ${result.blankWidthMm} mm"`
    ];
    for (let i = 0; i < result.checks.length; i++) {
      const c = result.checks[i];
      rows.push([
        "DFM",
        `"${c.rule}"`,
        c.actualMm,
        c.limitMm,
        c.pass ? "PASS" : "FAIL",
        `"${c.advice.replace(/"/g, '""')}"`
      ].join(","));
    }
    return rows.join("\n");
  }

  return {
    MATERIALS,
    SAMPLES,
    parseStep,
    parseSvg,
    parseCadFile,
    computeBendDfm,
    buildBendDfmCsv
  };
});
