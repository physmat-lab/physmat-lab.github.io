/**
 * Kova Vector — Deterministic CNC / Laser / Prepress Geometry Repair Engine
 * Capabilities:
 *   - Full SVG (<path M/L/H/V/C/S/Q/T/A/Z>, <line>, <polyline>, <polygon>, <rect>, <circle>, <ellipse>, transforms)
 *   - Full ASCII DXF (LINE, LWPOLYLINE w/ bulge arcs, POLYLINE/VERTEX, CIRCLE, ARC, SPLINE, $INSUNITS)
 *   - Collinear Exact / Reversed / Partial Overlap Detection & 1D Interval Union Deduplication
 *   - Micro-Fragment & Zero-Area Degenerate Spike Detection & Filtering
 *   - Endpoint Clustering & Minimum-Distance Open-Gap Healing (0.01–2.0 mm tolerance)
 *   - Topological Chain Reconstruction & Closed-Safe Ramer-Douglas-Peucker (RDP) Node Simplification
 *   - Precision mm/in SVG Path Exporter, ASCII DXF R12 (ENTITIES/LWPOLYLINE/EOF) Exporter & QC JSON Report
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

  function round1(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 10) / 10 : 0;
  }

  function segLen(s) {
    return Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  }

  function ptDist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function parseLengthToMm(valStr) {
    if (!valStr) return null;
    const m = String(valStr).trim().match(/^(-?(?:\d+\.?\d*|\.\d+))\s*([a-z%]*)$/i);
    if (!m) return null;
    const v = Number(m[1]);
    if (!Number.isFinite(v)) return null;
    const unit = (m[2] || "").toLowerCase();
    if (unit === "mm") return { val: v, unit: "mm" };
    if (unit === "cm") return { val: v * 10, unit: "cm" };
    if (unit === "in") return { val: v * 25.4, unit: "in" };
    if (unit === "pt") return { val: (v * 25.4) / 72, unit: "pt" };
    if (unit === "pc") return { val: (v * 25.4) / 6, unit: "pc" };
    if (unit === "px" || unit === "") return { val: v, unit: unit || "unit" };
    return { val: v, unit };
  }

  function parsePointsList(str) {
    const nums = (String(str || "").match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      if (Number.isFinite(nums[i]) && Number.isFinite(nums[i + 1])) {
        pts.push({ x: nums[i], y: nums[i + 1] });
      }
    }
    return pts;
  }

  function applyTransformStr(pts, transformStr) {
    if (!transformStr) return pts;
    const ops = [];
    const rx = /(translate|scale|rotate|matrix)\s*\(([^)]+)\)/gi;
    let m;
    while ((m = rx.exec(transformStr)) !== null) {
      const fn = m[1].toLowerCase();
      const args = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
      ops.push({ fn, args });
    }
    if (!ops.length) return pts;
    return pts.map((p) => {
      let x = p.x;
      let y = p.y;
      for (let k = ops.length - 1; k >= 0; k--) {
        const { fn, args } = ops[k];
        if (fn === "translate") {
          x += args[0] || 0;
          y += args[1] || 0;
        } else if (fn === "scale") {
          const sx = args[0] !== undefined ? args[0] : 1;
          const sy = args[1] !== undefined ? args[1] : sx;
          x *= sx;
          y *= sy;
        } else if (fn === "rotate") {
          const deg = args[0] || 0;
          const cx = args[1] || 0;
          const cy = args[2] || 0;
          const rad = (deg * Math.PI) / 180;
          const c = Math.cos(rad);
          const s = Math.sin(rad);
          const dx = x - cx;
          const dy = y - cy;
          x = cx + dx * c - dy * s;
          y = cy + dx * s + dy * c;
        } else if (fn === "matrix" && args.length >= 6) {
          const nx = args[0] * x + args[2] * y + args[4];
          const ny = args[1] * x + args[3] * y + args[5];
          x = nx;
          y = ny;
        }
      }
      return { x, y };
    });
  }

  function sampleCubicBezier(x0, y0, x1, y1, x2, y2, x3, y3, steps) {
    const n = steps || 12;
    const out = [];
    let px = x0, py = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const mt = 1 - t;
      const nx = mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3;
      const ny = mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3;
      out.push({ x1: px, y1: py, x2: nx, y2: ny });
      px = nx; py = ny;
    }
    return out;
  }

  function sampleQuadBezier(x0, y0, x1, y1, x2, y2, steps) {
    const n = steps || 10;
    const out = [];
    let px = x0, py = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const mt = 1 - t;
      const nx = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
      const ny = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
      out.push({ x1: px, y1: py, x2: nx, y2: ny });
      px = nx; py = ny;
    }
    return out;
  }

  function sampleSvgArc(x1, y1, rxIn, ryIn, phiDeg, largeArcFlag, sweepFlag, x2, y2) {
    let rx = Math.abs(rxIn);
    let ry = Math.abs(ryIn);
    if (rx < 1e-6 || ry < 1e-6 || ptDist(x1, y1, x2, y2) < 1e-6) {
      return [{ x1, y1, x2, y2 }];
    }
    const phi = (phiDeg * Math.PI) / 180;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const dx2 = (x1 - x2) / 2;
    const dy2 = (y1 - y2) / 2;
    const x1p = cosPhi * dx2 + sinPhi * dy2;
    const y1p = -sinPhi * dx2 + cosPhi * dy2;
    let rxSq = rx * rx;
    let rySq = ry * ry;
    const x1pSq = x1p * x1p;
    const y1pSq = y1p * y1p;
    const lambda = x1pSq / rxSq + y1pSq / rySq;
    if (lambda > 1) {
      const s = Math.sqrt(lambda);
      rx *= s; ry *= s;
      rxSq = rx * rx; rySq = ry * ry;
    }
    const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
    const den = rxSq * y1pSq + rySq * x1pSq;
    const coef = (largeArcFlag === sweepFlag ? -1 : 1) * Math.sqrt(den > 1e-12 ? num / den : 0);
    const cxp = coef * ((rx * y1p) / ry);
    const cyp = coef * (-(ry * x1p) / rx);
    const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
    const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

    const vecAngle = (ux, uy, vx, vy) => {
      const dot = ux * vx + uy * vy;
      const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
      const ratio = clamp(len > 1e-12 ? dot / len : 1, -1, 1);
      const sign = ux * vy - uy * vx < 0 ? -1 : 1;
      return sign * Math.acos(ratio);
    };

    const ux = (x1p - cxp) / rx;
    const uy = (y1p - cyp) / ry;
    const vx = (-x1p - cxp) / rx;
    const vy = (-y1p - cyp) / ry;
    const theta1 = vecAngle(1, 0, ux, uy);
    let dTheta = vecAngle(ux, uy, vx, vy);
    if (!sweepFlag && dTheta > 0) dTheta -= Math.PI * 2;
    else if (sweepFlag && dTheta < 0) dTheta += Math.PI * 2;

    const steps = Math.max(8, Math.min(48, Math.ceil(Math.abs(dTheta) / (Math.PI / 14))));
    const segs = [];
    let px = x1, py = y1;
    for (let i = 1; i <= steps; i++) {
      const a = theta1 + (dTheta * i) / steps;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const nx = cx + cosPhi * rx * ca - sinPhi * ry * sa;
      const ny = cy + sinPhi * rx * ca + cosPhi * ry * sa;
      segs.push({ x1: px, y1: py, x2: nx, y2: ny });
      px = nx; py = ny;
    }
    return segs;
  }

  function parseSvgPathD(dStr, layer, transformStr) {
    const tokens = String(dStr || "").match(/[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
    const rawSegs = [];
    let cmd = "";
    let cx = 0, cy = 0, sx = 0, sy = 0;
    let lastCtrlX = 0, lastCtrlY = 0, lastCmd = "";
    let i = 0;
    const nextNum = () => Number(tokens[i++]);
    const isCmd = (tok) => /^[MmLlHhVvCcSsQqTtAaZz]$/.test(tok);

    while (i < tokens.length) {
      if (isCmd(tokens[i])) {
        cmd = tokens[i++];
        if (cmd === "Z" || cmd === "z") {
          if (ptDist(cx, cy, sx, sy) > 1e-6) {
            rawSegs.push({ x1: cx, y1: cy, x2: sx, y2: sy });
          }
          cx = sx; cy = sy;
          lastCmd = cmd;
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
        lastCmd = cmd;
        cmd = cmd === "m" ? "l" : "L";
      } else if (cmd === "L" || cmd === "l") {
        const nx = nextNum(), ny = nextNum();
        if (!Number.isFinite(nx) || !Number.isFinite(ny)) break;
        const tx = cmd === "l" ? cx + nx : nx;
        const ty = cmd === "l" ? cy + ny : ny;
        rawSegs.push({ x1: cx, y1: cy, x2: tx, y2: ty });
        cx = tx; cy = ty; lastCmd = cmd;
      } else if (cmd === "H" || cmd === "h") {
        const nx = nextNum();
        if (!Number.isFinite(nx)) break;
        const tx = cmd === "h" ? cx + nx : nx;
        rawSegs.push({ x1: cx, y1: cy, x2: tx, y2: cy });
        cx = tx; lastCmd = cmd;
      } else if (cmd === "V" || cmd === "v") {
        const ny = nextNum();
        if (!Number.isFinite(ny)) break;
        const ty = cmd === "v" ? cy + ny : ny;
        rawSegs.push({ x1: cx, y1: cy, x2: cx, y2: ty });
        cy = ty; lastCmd = cmd;
      } else if (cmd === "C" || cmd === "c") {
        const x1 = nextNum(), y1 = nextNum(), x2 = nextNum(), y2 = nextNum(), x3 = nextNum(), y3 = nextNum();
        if (![x1, y1, x2, y2, x3, y3].every(Number.isFinite)) break;
        const rel = cmd === "c";
        const ax1 = rel ? cx + x1 : x1, ay1 = rel ? cy + y1 : y1;
        const ax2 = rel ? cx + x2 : x2, ay2 = rel ? cy + y2 : y2;
        const ax3 = rel ? cx + x3 : x3, ay3 = rel ? cy + y3 : y3;
        rawSegs.push(...sampleCubicBezier(cx, cy, ax1, ay1, ax2, ay2, ax3, ay3, 12));
        lastCtrlX = ax2; lastCtrlY = ay2;
        cx = ax3; cy = ay3; lastCmd = cmd;
      } else if (cmd === "S" || cmd === "s") {
        const x2 = nextNum(), y2 = nextNum(), x3 = nextNum(), y3 = nextNum();
        if (![x2, y2, x3, y3].every(Number.isFinite)) break;
        const rel = cmd === "s";
        const hasPrev = /^[CcSs]$/.test(lastCmd);
        const ax1 = hasPrev ? 2 * cx - lastCtrlX : cx;
        const ay1 = hasPrev ? 2 * cy - lastCtrlY : cy;
        const ax2 = rel ? cx + x2 : x2, ay2 = rel ? cy + y2 : y2;
        const ax3 = rel ? cx + x3 : x3, ay3 = rel ? cy + y3 : y3;
        rawSegs.push(...sampleCubicBezier(cx, cy, ax1, ay1, ax2, ay2, ax3, ay3, 12));
        lastCtrlX = ax2; lastCtrlY = ay2;
        cx = ax3; cy = ay3; lastCmd = cmd;
      } else if (cmd === "Q" || cmd === "q") {
        const x1 = nextNum(), y1 = nextNum(), x2 = nextNum(), y2 = nextNum();
        if (![x1, y1, x2, y2].every(Number.isFinite)) break;
        const rel = cmd === "q";
        const ax1 = rel ? cx + x1 : x1, ay1 = rel ? cy + y1 : y1;
        const ax2 = rel ? cx + x2 : x2, ay2 = rel ? cy + y2 : y2;
        rawSegs.push(...sampleQuadBezier(cx, cy, ax1, ay1, ax2, ay2, 10));
        lastCtrlX = ax1; lastCtrlY = ay1;
        cx = ax2; cy = ay2; lastCmd = cmd;
      } else if (cmd === "T" || cmd === "t") {
        const x2 = nextNum(), y2 = nextNum();
        if (![x2, y2].every(Number.isFinite)) break;
        const rel = cmd === "t";
        const hasPrev = /^[QqTt]$/.test(lastCmd);
        const ax1 = hasPrev ? 2 * cx - lastCtrlX : cx;
        const ay1 = hasPrev ? 2 * cy - lastCtrlY : cy;
        const ax2 = rel ? cx + x2 : x2, ay2 = rel ? cy + y2 : y2;
        rawSegs.push(...sampleQuadBezier(cx, cy, ax1, ay1, ax2, ay2, 10));
        lastCtrlX = ax1; lastCtrlY = ay1;
        cx = ax2; cy = ay2; lastCmd = cmd;
      } else if (cmd === "A" || cmd === "a") {
        const rx = nextNum(), ry = nextNum(), rot = nextNum(), laf = nextNum(), sf = nextNum(), ex = nextNum(), ey = nextNum();
        if (![rx, ry, rot, laf, sf, ex, ey].every(Number.isFinite)) break;
        const rel = cmd === "a";
        const tx = rel ? cx + ex : ex;
        const ty = rel ? cy + ey : ey;
        rawSegs.push(...sampleSvgArc(cx, cy, rx, ry, rot, laf ? 1 : 0, sf ? 1 : 0, tx, ty));
        cx = tx; cy = ty; lastCmd = cmd;
      } else {
        i++;
      }
    }

    return rawSegs.map((s) => {
      const [p1, p2] = applyTransformStr([{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }], transformStr);
      return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, layer: layer || "0" };
    });
  }

  function parseSvgSegments(svgText) {
    const src = String(svgText || "");
    const segs = [];
    const getAttr = (attrs, name) => {
      const m = attrs.match(new RegExp("\\b" + name + "\\s*=\\s*[\"']([^\"']+)[\"']", "i"));
      return m ? m[1] : null;
    };

    // Detect SVG root physical scale when width is mm/in/cm and viewBox differs
    let unitScale = 1;
    const svgTagMatch = src.match(/<svg\b([^>]*)>/i);
    if (svgTagMatch) {
      const svgAttrs = svgTagMatch[1];
      const wAttr = parseLengthToMm(getAttr(svgAttrs, "width"));
      const vbAttr = getAttr(svgAttrs, "viewBox");
      if (wAttr && (wAttr.unit === "mm" || wAttr.unit === "in" || wAttr.unit === "cm") && vbAttr) {
        const vbNums = (vbAttr.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
        if (vbNums.length === 4 && vbNums[2] > 1e-6) {
          const ratio = wAttr.val / vbNums[2];
          if (Number.isFinite(ratio) && ratio > 1e-4 && ratio < 1e4) unitScale = ratio;
        }
      }
    }

    const pushSeg = (x1, y1, x2, y2, layer, transformStr) => {
      const [p1, p2] = applyTransformStr([{ x: x1, y: y1 }, { x: x2, y: y2 }], transformStr);
      segs.push({
        x1: p1.x * unitScale,
        y1: p1.y * unitScale,
        x2: p2.x * unitScale,
        y2: p2.y * unitScale,
        layer: layer || "0",
      });
    };

    for (const m of src.matchAll(/<line\b([^>]*)\/?>/gi)) {
      const a = m[1];
      const x1 = Number(getAttr(a, "x1")), y1 = Number(getAttr(a, "y1"));
      const x2 = Number(getAttr(a, "x2")), y2 = Number(getAttr(a, "y2"));
      const layer = getAttr(a, "data-layer") || "0";
      const tf = getAttr(a, "transform");
      if ([x1, y1, x2, y2].every(Number.isFinite)) pushSeg(x1, y1, x2, y2, layer, tf);
    }

    for (const m of src.matchAll(/<(polyline|polygon)\b([^>]*)\/?>/gi)) {
      const tag = m[1].toLowerCase();
      const a = m[2];
      const layer = getAttr(a, "data-layer") || "0";
      const tf = getAttr(a, "transform");
      const pts = parsePointsList(getAttr(a, "points"));
      for (let i = 0; i + 1 < pts.length; i++) {
        pushSeg(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, layer, tf);
      }
      if (tag === "polygon" && pts.length >= 3) {
        pushSeg(pts[pts.length - 1].x, pts[pts.length - 1].y, pts[0].x, pts[0].y, layer, tf);
      }
    }

    for (const m of src.matchAll(/<rect\b([^>]*)\/?>/gi)) {
      const a = m[1];
      const x = Number(getAttr(a, "x") || 0), y = Number(getAttr(a, "y") || 0);
      const w = Number(getAttr(a, "width")), h = Number(getAttr(a, "height"));
      const layer = getAttr(a, "data-layer") || "0";
      const tf = getAttr(a, "transform");
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        pushSeg(x, y, x + w, y, layer, tf);
        pushSeg(x + w, y, x + w, y + h, layer, tf);
        pushSeg(x + w, y + h, x, y + h, layer, tf);
        pushSeg(x, y + h, x, y, layer, tf);
      }
    }

    for (const m of src.matchAll(/<(circle|ellipse)\b([^>]*)\/?>/gi)) {
      const tag = m[1].toLowerCase();
      const a = m[2];
      const cx = Number(getAttr(a, "cx") || 0), cy = Number(getAttr(a, "cy") || 0);
      const rx = tag === "circle" ? Number(getAttr(a, "r")) : Number(getAttr(a, "rx"));
      const ry = tag === "circle" ? rx : Number(getAttr(a, "ry"));
      const layer = getAttr(a, "data-layer") || "0";
      const tf = getAttr(a, "transform");
      if (Number.isFinite(rx) && Number.isFinite(ry) && rx > 0 && ry > 0) {
        const steps = 36;
        for (let i = 0; i < steps; i++) {
          const a1 = (i / steps) * Math.PI * 2;
          const a2 = ((i + 1) / steps) * Math.PI * 2;
          pushSeg(cx + rx * Math.cos(a1), cy + ry * Math.sin(a1), cx + rx * Math.cos(a2), cy + ry * Math.sin(a2), layer, tf);
        }
      }
    }

    for (const m of src.matchAll(/<path\b([^>]*)\/?>/gi)) {
      const a = m[1];
      const d = getAttr(a, "d");
      const layer = getAttr(a, "data-layer") || "0";
      const tf = getAttr(a, "transform");
      if (d) {
        const pSegs = parseSvgPathD(d, layer, tf);
        for (const s of pSegs) {
          segs.push({
            x1: s.x1 * unitScale,
            y1: s.y1 * unitScale,
            x2: s.x2 * unitScale,
            y2: s.y2 * unitScale,
            layer: s.layer,
          });
        }
      }
    }

    return segs.filter((s) =>
      Number.isFinite(s.x1) && Number.isFinite(s.y1) && Number.isFinite(s.x2) && Number.isFinite(s.y2) && segLen(s) > 1e-6
    );
  }

  function sampleBulgeArc(p1, p2, bulge) {
    if (!Number.isFinite(p1.x) || !Number.isFinite(p1.y) || !Number.isFinite(p2.x) || !Number.isFinite(p2.y)) return [];
    if (!Number.isFinite(bulge) || Math.abs(bulge) < 1e-6) {
      return [{ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }];
    }
    const safeBulge = Math.max(-50, Math.min(50, bulge));
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const chord = Math.hypot(dx, dy);
    if (!Number.isFinite(chord) || chord < 1e-6) return [];
    const theta = 4 * Math.atan(safeBulge);
    const sinHalf = Math.sin(Math.abs(theta) / 2);
    const tanHalf = Math.tan(theta / 2);
    if (Math.abs(sinHalf) < 1e-4 || Math.abs(tanHalf) < 1e-4) {
      return [{ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }];
    }
    const radius = chord / (2 * sinHalf);
    const sagittaDist = (chord / 2) / tanHalf;
    if (!Number.isFinite(radius) || !Number.isFinite(sagittaDist) || radius > 1e6 || Math.abs(sagittaDist) > 1e6) {
      return [{ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }];
    }
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const nx = -dy / chord;
    const ny = dx / chord;
    const cx = mx + nx * sagittaDist;
    const cy = my + ny * sagittaDist;
    const a1 = Math.atan2(p1.y - cy, p1.x - cx);
    const steps = Math.max(6, Math.min(24, Math.ceil(Math.abs(theta) / (Math.PI / 12))));
    const out = [];
    let px = p1.x, py = p1.y;
    for (let i = 1; i <= steps; i++) {
      const ang = a1 + (theta * i) / steps;
      const qx = cx + radius * Math.cos(ang);
      const qy = cy + radius * Math.sin(ang);
      if (Number.isFinite(qx) && Number.isFinite(qy)) {
        out.push({ x1: px, y1: py, x2: qx, y2: qy });
        px = qx; py = qy;
      }
    }
    return out;
  }

  function parseDxfSegments(dxfText) {
    const lines = String(dxfText || "").replace(/\r\n/g, "\n").split("\n").map((l) => l.trim());
    const pairs = [];
    for (let i = 0; i + 1 < lines.length; i += 2) {
      const code = Number(lines[i]);
      if (Number.isFinite(code)) pairs.push({ code, val: lines[i + 1] });
    }

    let unitScale = 1;
    for (let i = 0; i + 1 < pairs.length; i++) {
      if (pairs[i].code === 9 && pairs[i].val === "$INSUNITS" && pairs[i + 1].code === 70) {
        const u = Number(pairs[i + 1].val);
        if (u === 1) unitScale = 25.4; // inches -> mm
        else if (u === 5) unitScale = 10; // cm -> mm
        else if (u === 6) unitScale = 1000; // m -> mm
        break;
      }
    }

    const segs = [];
    let inEntities = false;
    let i = 0;
    while (i < pairs.length) {
      const p = pairs[i];
      if (p.code === 2 && p.val.toUpperCase() === "ENTITIES") {
        inEntities = true; i++; continue;
      }
      if (inEntities && p.code === 0 && p.val.toUpperCase() === "ENDSEC") {
        inEntities = false; i++; continue;
      }
      const etype = p.code === 0 ? p.val.toUpperCase() : "";
      if (!inEntities && /^(LINE|LWPOLYLINE|POLYLINE|CIRCLE|ARC|SPLINE)$/.test(etype)) {
        inEntities = true;
      }
      if (inEntities && etype === "LINE") {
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
        if ([x1, y1, x2, y2].every(Number.isFinite) && ptDist(x1, y1, x2, y2) > 1e-6) {
          segs.push({ x1: x1 * unitScale, y1: y1 * unitScale, x2: x2 * unitScale, y2: y2 * unitScale, layer });
        }
        continue;
      }
      if (inEntities && etype === "LWPOLYLINE") {
        const pts = [];
        let closed = false, layer = "0", cur = null;
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          const c = pairs[i].code, v = pairs[i].val;
          if (c === 8) layer = v;
          else if (c === 70) closed = (Number(v) & 1) === 1;
          else if (c === 10) {
            if (cur && Number.isFinite(cur.x) && Number.isFinite(cur.y)) pts.push(cur);
            cur = { x: Number(v), y: NaN, bulge: 0 };
          } else if (c === 20 && cur) {
            cur.y = Number(v);
          } else if (c === 42 && cur) {
            const bv = Number(v);
            cur.bulge = Number.isFinite(bv) ? bv : 0;
          }
          i++;
        }
        if (cur && Number.isFinite(cur.x) && Number.isFinite(cur.y)) pts.push(cur);
        for (let k = 0; k + 1 < pts.length; k++) {
          for (const bs of sampleBulgeArc(pts[k], pts[k + 1], pts[k].bulge)) {
            segs.push({ x1: bs.x1 * unitScale, y1: bs.y1 * unitScale, x2: bs.x2 * unitScale, y2: bs.y2 * unitScale, layer });
          }
        }
        if (closed && pts.length >= 3) {
          for (const bs of sampleBulgeArc(pts[pts.length - 1], pts[0], pts[pts.length - 1].bulge)) {
            segs.push({ x1: bs.x1 * unitScale, y1: bs.y1 * unitScale, x2: bs.x2 * unitScale, y2: bs.y2 * unitScale, layer });
          }
        }
        continue;
      }
      if (inEntities && etype === "POLYLINE") {
        let closed = false, layer = "0";
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          if (pairs[i].code === 8) layer = pairs[i].val;
          else if (pairs[i].code === 70) closed = (Number(pairs[i].val) & 1) === 1;
          i++;
        }
        const pts = [];
        while (i < pairs.length && !(pairs[i].code === 0 && pairs[i].val.toUpperCase() === "SEQEND")) {
          if (pairs[i].code === 0 && pairs[i].val.toUpperCase() === "VERTEX") {
            let vx = null, vy = null, bulge = 0;
            i++;
            while (i < pairs.length && pairs[i].code !== 0) {
              if (pairs[i].code === 10) vx = Number(pairs[i].val);
              else if (pairs[i].code === 20) vy = Number(pairs[i].val);
              else if (pairs[i].code === 42) bulge = Number(pairs[i].val) || 0;
              i++;
            }
            if (Number.isFinite(vx) && Number.isFinite(vy)) pts.push({ x: vx, y: vy, bulge: Number.isFinite(bulge) ? bulge : 0 });
            continue;
          }
          i++;
        }
        for (let k = 0; k + 1 < pts.length; k++) {
          for (const bs of sampleBulgeArc(pts[k], pts[k + 1], pts[k].bulge)) {
            segs.push({ x1: bs.x1 * unitScale, y1: bs.y1 * unitScale, x2: bs.x2 * unitScale, y2: bs.y2 * unitScale, layer });
          }
        }
        if (closed && pts.length >= 3) {
          for (const bs of sampleBulgeArc(pts[pts.length - 1], pts[0], pts[pts.length - 1].bulge)) {
            segs.push({ x1: bs.x1 * unitScale, y1: bs.y1 * unitScale, x2: bs.x2 * unitScale, y2: bs.y2 * unitScale, layer });
          }
        }
        continue;
      }
      if (inEntities && (etype === "CIRCLE" || etype === "ARC")) {
        let cx = 0, cy = 0, r = 0, sa = 0, ea = 360, layer = "0";
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          const c = pairs[i].code, v = pairs[i].val;
          if (c === 8) layer = v;
          else if (c === 10) cx = Number(v);
          else if (c === 20) cy = Number(v);
          else if (c === 40) r = Number(v);
          else if (c === 50) sa = Number(v);
          else if (c === 51) ea = Number(v);
          i++;
        }
        if (Number.isFinite(cx) && Number.isFinite(cy) && Number.isFinite(r) && r > 1e-6 && r < 1e7) {
          let sweep = etype === "CIRCLE" ? 360 : (ea - sa);
          if (etype === "ARC" && sweep <= 0) sweep += 360;
          const steps = Math.max(8, Math.min(48, Math.ceil(sweep / 10)));
          for (let k = 0; k < steps; k++) {
            const a1 = ((sa + (sweep * k) / steps) * Math.PI) / 180;
            const a2 = ((sa + (sweep * (k + 1)) / steps) * Math.PI) / 180;
            segs.push({
              x1: (cx + r * Math.cos(a1)) * unitScale,
              y1: (cy + r * Math.sin(a1)) * unitScale,
              x2: (cx + r * Math.cos(a2)) * unitScale,
              y2: (cy + r * Math.sin(a2)) * unitScale,
              layer,
            });
          }
        }
        continue;
      }
      if (inEntities && etype === "SPLINE") {
        const fitPts = [];
        const ctrlPts = [];
        let layer = "0", fx = null, cx = null;
        i++;
        while (i < pairs.length && pairs[i].code !== 0) {
          const c = pairs[i].code, v = pairs[i].val;
          if (c === 8) layer = v;
          else if (c === 11) fx = Number(v);
          else if (c === 21 && fx !== null) { const fy = Number(v); if (Number.isFinite(fx) && Number.isFinite(fy)) fitPts.push({ x: fx, y: fy }); fx = null; }
          else if (c === 10) cx = Number(v);
          else if (c === 20 && cx !== null) { const cy = Number(v); if (Number.isFinite(cx) && Number.isFinite(cy)) ctrlPts.push({ x: cx, y: cy }); cx = null; }
          i++;
        }
        const pts = fitPts.length >= 2 ? fitPts : ctrlPts;
        for (let k = 0; k + 1 < pts.length; k++) {
          segs.push({
            x1: pts[k].x * unitScale,
            y1: pts[k].y * unitScale,
            x2: pts[k + 1].x * unitScale,
            y2: pts[k + 1].y * unitScale,
            layer,
          });
        }
        continue;
      }
      i++;
    }
    return segs.filter((s) =>
      Number.isFinite(s.x1) && Number.isFinite(s.y1) && Number.isFinite(s.x2) && Number.isFinite(s.y2) && segLen(s) > 1e-6
    );
  }

  function detectAndParseGeometry(payloadText) {
    let raw = String(payloadText || "").trim();
    let cfg = {
      snap_tol_mm: 0.25,
      close_tol_mm: 1.5,
      join_tol_mm: 1.5,
      dedup_tol_mm: 0.08,
      simplify_eps_mm: 0.16,
      fragment_tol_mm: 0.5,
      feed_rate_mm_min: 1800,
      pierce_sec: 0.5,
    };

    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        cfg = { ...cfg, ...obj };
        raw = String(obj.content || obj.svg || obj.dxf || "");
      } catch {
        // treat as raw geometry
      }
    }

    const isSvg = /<svg\b|<(?:line|path|polyline|polygon|rect|circle|ellipse)\b/i.test(raw);
    const segments = isSvg ? parseSvgSegments(raw) : parseDxfSegments(raw);
    return { format: isSvg ? "svg" : "dxf", cfg, segments };
  }

  function computeBBox(segments) {
    if (!segments || !segments.length) {
      return { min_x: 0, min_y: 0, max_x: 0, max_y: 0, width_mm: 0, height_mm: 0 };
    }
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
   * Collinear interval analysis with angle+offset spatial hashing (O(N) average instead of O(N^2)).
   */
  function analyzeCollinearOverlaps(segments, tol) {
    const rawTol = Number(tol);
    const eps = Number.isFinite(rawTol) ? Math.max(1e-4, Math.min(2.0, rawTol)) : 0.08;
    const angleTol = 5e-4;
    const groups = [];
    const buckets = new Map();
    const angCell = 0.005;
    const distCell = Math.max(eps * 2, 0.05);
    let rawLength = 0;

    for (let idx = 0; idx < segments.length; idx++) {
      const s = segments[idx];
      const len = segLen(s);
      if (!Number.isFinite(len) || len <= 1e-6) continue;
      rawLength += len;
      let ux = (s.x2 - s.x1) / len;
      let uy = (s.y2 - s.y1) / len;
      if (ux < -1e-6 || (Math.abs(ux) <= 1e-6 && uy < 0)) {
        ux = -ux; uy = -uy;
      }
      const nx = -uy, ny = ux;
      const dist = nx * s.x1 + ny * s.y1;
      const t1 = ux * s.x1 + uy * s.y1;
      const t2 = ux * s.x2 + uy * s.y2;
      const a = Math.min(t1, t2), b = Math.max(t1, t2);
      const ang = Math.atan2(uy, ux);
      const aBin = Math.floor(ang / angCell);
      const dBin = Math.floor(dist / distCell);

      let placed = false;
      for (let da = -1; da <= 1 && !placed; da++) {
        for (let dd = -1; dd <= 1 && !placed; dd++) {
          const list = buckets.get(`${aBin + da}:${dBin + dd}`);
          if (!list) continue;
          for (const g of list) {
            const dot = g.ux * ux + g.uy * uy;
            if (Math.abs(dot) >= 1 - angleTol && Math.abs(g.dist - dist) <= eps) {
              g.items.push({ a, b, idx, seg: s });
              placed = true;
              break;
            }
          }
        }
      }
      if (!placed) {
        const g = { ux, uy, nx, ny, dist, layer: s.layer || "0", items: [{ a, b, idx, seg: s }] };
        groups.push(g);
        const key = `${aBin}:${dBin}`;
        let list = buckets.get(key);
        if (!list) { list = []; buckets.set(key, list); }
        list.push(g);
      }
    }

    const deduped = [];
    const overlapSegments = [];
    const overlapSourceIndices = new Set();
    let cleanLength = 0;
    let overlapCount = 0;

    for (const g of groups) {
      // Preserve singletons verbatim with zero coordinate projection drift
      if (g.items.length === 1) {
        const orig = g.items[0].seg;
        deduped.push({ x1: orig.x1, y1: orig.y1, x2: orig.x2, y2: orig.y2, layer: orig.layer || "0" });
        cleanLength += segLen(orig);
        continue;
      }

      g.items.sort((p, q) => p.a - q.a || p.b - q.b);
      // Partition into truly overlapping clusters (guard against sequential zig-zag micro-segments touching at endpoints)
      const clusters = [];
      let curCluster = { a: g.items[0].a, b: g.items[0].b, items: [g.items[0]] };
      for (let k = 1; k < g.items.length; k++) {
        const it = g.items[k];
        const overlapLen = Math.min(it.b, curCluster.b) - it.a;
        const minSegLen = Math.min(it.b - it.a, curCluster.b - curCluster.a);
        const minOverlapReq = Math.max(eps * 2.5, Math.min(0.4, minSegLen * 0.35));
        if (overlapLen > minOverlapReq) {
          const oa = it.a;
          const ob = Math.min(it.b, curCluster.b);
          overlapCount++;
          overlapSourceIndices.add(it.idx);
          overlapSegments.push({
            x1: round3(g.ux * oa + g.nx * g.dist),
            y1: round3(g.uy * oa + g.ny * g.dist),
            x2: round3(g.ux * ob + g.nx * g.dist),
            y2: round3(g.uy * ob + g.ny * g.dist),
            layer: "OVERLAP",
          });
          curCluster.b = Math.max(curCluster.b, it.b);
          curCluster.items.push(it);
        } else {
          clusters.push(curCluster);
          curCluster = { a: it.a, b: it.b, items: [it] };
        }
      }
      clusters.push(curCluster);

      for (const cl of clusters) {
        if (cl.items.length === 1) {
          // Non-overlapping member in same infinite line: keep exact original endpoints intact
          const orig = cl.items[0].seg;
          deduped.push({ x1: orig.x1, y1: orig.y1, x2: orig.x2, y2: orig.y2, layer: orig.layer || "0" });
          cleanLength += segLen(orig);
        } else {
          const x1 = g.ux * cl.a + g.nx * g.dist;
          const y1 = g.uy * cl.a + g.ny * g.dist;
          const x2 = g.ux * cl.b + g.nx * g.dist;
          const y2 = g.uy * cl.b + g.ny * g.dist;
          const seg = { x1: round3(x1), y1: round3(y1), x2: round3(x2), y2: round3(y2), layer: g.layer };
          const l = segLen(seg);
          if (l > 1e-5) {
            deduped.push(seg);
            cleanLength += l;
          }
        }
      }
    }

    return {
      segments: deduped,
      overlap_segments: overlapSegments,
      overlap_count: overlapCount,
      overlap_indices: Array.from(overlapSourceIndices),
      input_segments: segments.length,
      output_segments: deduped.length,
      duplicates_or_overlaps_removed: Math.max(overlapCount, Math.max(0, segments.length - deduped.length)),
      raw_cut_length_mm: round3(rawLength),
      clean_cut_length_mm: round3(cleanLength),
      saved_redundant_mm: round3(Math.max(0, rawLength - cleanLength)),
    };
  }

  function deduplicateCollinear(segments, tol) {
    return analyzeCollinearOverlaps(segments, tol);
  }

  /**
   * Builds topological graph with spatial-hash vertex clustering (O(N) fast even for 5,000+ nodes).
   */
  function buildTopologyGraph(segments, snapTol) {
    const tol = Math.max(1e-4, Number(snapTol) || 0.05);
    const cellSize = Math.max(tol * 2, 0.05);
    const grid = new Map();
    const nodes = [];

    function cellKey(cx, cy) {
      return cx + "," + cy;
    }

    function findOrCreateNode(x, y) {
      const gx = Math.floor(x / cellSize);
      const gy = Math.floor(y / cellSize);
      let best = -1;
      let bestD = tol + 1e-9;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const bucket = grid.get(cellKey(gx + dx, gy + dy));
          if (!bucket) continue;
          for (const idx of bucket) {
            const d = ptDist(nodes[idx].x, nodes[idx].y, x, y);
            if (d <= tol && d < bestD) {
              bestD = d;
              best = idx;
            }
          }
        }
      }
      if (best !== -1) {
        const n = nodes[best];
        n.sumX += x; n.sumY += y; n.count++;
        n.x = n.sumX / n.count;
        n.y = n.sumY / n.count;
        return best;
      }
      const id = nodes.length;
      nodes.push({ id, x, y, sumX: x, sumY: y, count: 1, adj: [] });
      const k = cellKey(gx, gy);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(id);
      return id;
    }

    const edges = [];
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      const u = findOrCreateNode(s.x1, s.y1);
      const v = findOrCreateNode(s.x2, s.y2);
      if (u === v) continue;
      const eid = edges.length;
      const e = { id: eid, u, v, layer: s.layer || "0", origIndex: i, seg: s };
      edges.push(e);
      nodes[u].adj.push({ to: v, eid });
      nodes[v].adj.push({ to: u, eid });
    }

    return { nodes, edges };
  }

  /**
   * Reconstructs ordered polylines / closed loops from segments via graph walk.
   */
  function reconstructChains(segments, snapTol) {
    const { nodes, edges } = buildTopologyGraph(segments, snapTol || 0.05);
    const used = new Uint8Array(edges.length);
    const chains = [];

    function walkFrom(startNode, firstEdge) {
      const pts = [{ x: nodes[startNode].x, y: nodes[startNode].y }];
      const eids = [];
      let cur = startNode;
      let nextStep = firstEdge;
      let layer = edges[firstEdge.eid].layer || "0";

      while (nextStep) {
        if (used[nextStep.eid]) break;
        used[nextStep.eid] = 1;
        eids.push(nextStep.eid);
        const target = nextStep.to;
        pts.push({ x: nodes[target].x, y: nodes[target].y });
        cur = target;
        if (cur === startNode) break;
        const cand = nodes[cur].adj.filter((a) => !used[a.eid]);
        if (cand.length === 1) {
          nextStep = cand[0];
        } else if (cand.length > 1) {
          // Pick smoothest continuation angle for junctions
          const prev = pts[pts.length - 2];
          const inDx = nodes[cur].x - prev.x;
          const inDy = nodes[cur].y - prev.y;
          const inLen = Math.hypot(inDx, inDy) || 1;
          let bestCand = cand[0];
          let bestDot = -2;
          for (const c of cand) {
            const outDx = nodes[c.to].x - nodes[cur].x;
            const outDy = nodes[c.to].y - nodes[cur].y;
            const outLen = Math.hypot(outDx, outDy) || 1;
            const dot = (inDx * outDx + inDy * outDy) / (inLen * outLen);
            if (dot > bestDot) {
              bestDot = dot;
              bestCand = c;
            }
          }
          nextStep = bestCand;
        } else {
          nextStep = null;
        }
      }

      const closed = pts.length >= 4 && ptDist(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y) <= Math.max(snapTol || 0.05, 0.05) * 1.5;
      if (closed) pts.pop();
      let length = 0;
      for (let k = 0; k + 1 < pts.length; k++) length += ptDist(pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y);
      if (closed && pts.length >= 3) length += ptDist(pts[pts.length - 1].x, pts[pts.length - 1].y, pts[0].x, pts[0].y);
      const area = closed ? polygonArea(pts) : 0;
      chains.push({ points: pts, closed, length, area, layer, eids });
    }

    // 1. Walk open chains starting from non-degree-2 vertices first
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].adj.length !== 2) {
        for (const a of nodes[i].adj) {
          if (!used[a.eid]) walkFrom(i, a);
        }
      }
    }
    // 2. Walk pure closed loops
    for (let i = 0; i < nodes.length; i++) {
      for (const a of nodes[i].adj) {
        if (!used[a.eid]) walkFrom(i, a);
      }
    }

    return { chains, nodes, edges };
  }

  function polygonArea(pts) {
    if (!pts || pts.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      sum += a.x * b.y - b.x * a.y;
    }
    return Math.abs(sum) * 0.5;
  }

  function segsIntersectStrict(a, b) {
    // Reject shared endpoints
    const eps = 1e-4;
    if (ptDist(a.x1, a.y1, b.x1, b.y1) < eps || ptDist(a.x1, a.y1, b.x2, b.y2) < eps
      || ptDist(a.x2, a.y2, b.x1, b.y1) < eps || ptDist(a.x2, a.y2, b.x2, b.y2) < eps) {
      return false;
    }
    const ccw = (ax, ay, bx, by, cx, cy) => (cy - ay) * (bx - ax) - (by - ay) * (cx - ax);
    const d1 = ccw(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1);
    const d2 = ccw(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2);
    const d3 = ccw(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1);
    const d4 = ccw(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }

  /**
   * Detects micro-fragments, zero-area collapsed loops, and tiny self-intersecting debris.
   */
  function filterMicroFragments(segments, fragmentTolMm) {
    const rawTol = Number(fragmentTolMm);
    const fTol = Number.isFinite(rawTol) ? Math.max(0.02, Math.min(2.0, rawTol)) : 0.5;
    const minArea = fTol * fTol * 0.35;
    const { chains, edges } = reconstructChains(segments, Math.min(0.04, fTol * 0.25));
    const droppedEdgeIds = new Set();
    const fragmentSegs = [];
    let fragmentClusters = 0;

    for (const ch of chains) {
      const isTinyOpen = !ch.closed && ch.length <= fTol * 3.2 && ch.eids.length <= 3;
      const isZeroAreaClosed = ch.closed && (ch.area <= minArea || ch.length <= fTol * 3.2);
      // Also flag tiny bowtie / self-intersecting debris clusters (short total length with strict intersection)
      let isTinySelfIntersect = false;
      if (!isTinyOpen && !isZeroAreaClosed && ch.eids.length <= 8 && ch.length <= fTol * 16) {
        const cSegs = ch.eids.map((eid) => edges[eid].seg);
        for (let i = 0; i < cSegs.length && !isTinySelfIntersect; i++) {
          for (let j = i + 2; j < cSegs.length; j++) {
            if (segsIntersectStrict(cSegs[i], cSegs[j])) {
              isTinySelfIntersect = true;
              break;
            }
          }
        }
      }

      if (isTinyOpen || isZeroAreaClosed || isTinySelfIntersect) {
        fragmentClusters++;
        for (const eid of ch.eids) {
          droppedEdgeIds.add(edges[eid].origIndex);
          fragmentSegs.push({ ...edges[eid].seg, layer: "FRAGMENT" });
        }
      }
    }

    const kept = [];
    for (let i = 0; i < segments.length; i++) {
      if (segLen(segments[i]) < Math.min(0.02, fTol * 0.08)) {
        fragmentSegs.push({ ...segments[i], layer: "FRAGMENT" });
        continue;
      }
      if (!droppedEdgeIds.has(i)) kept.push(segments[i]);
    }

    return {
      kept_segments: kept,
      fragment_segments: fragmentSegs,
      fragment_count: fragmentSegs.length,
      fragment_clusters: fragmentClusters,
    };
  }

  /**
   * Clusters endpoints within snapTol, detects open degree-1 vertices, and heals micro-gaps <= closeTol.
   */
  function healOpenEndpoints(segments, snapTol, closeTol) {
    const cTol = Math.max(0.01, Number(closeTol) || 1.5);
    const sTol = Math.min(Math.max(0.005, Number(snapTol) || Math.min(0.15, cTol * 0.2)), cTol);
    const { nodes, edges: rawEdges } = buildTopologyGraph(segments, sTol);

    const edges = rawEdges.map((e) => ({ u: e.u, v: e.v, layer: e.layer }));
    const deg = new Int32Array(nodes.length);
    for (const e of edges) {
      deg[e.u]++;
      deg[e.v]++;
    }

    const openNodesBefore = [];
    for (let i = 0; i < nodes.length; i++) {
      if (deg[i] === 1) openNodesBefore.push(i);
    }

    // Build all candidate gap pairs <= cTol and sort globally by ascending distance (optimal greedy matching)
    const candidatePairs = [];
    for (let i = 0; i < openNodesBefore.length; i++) {
      const a = openNodesBefore[i];
      for (let j = i + 1; j < openNodesBefore.length; j++) {
        const b = openNodesBefore[j];
        const d = ptDist(nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y);
        if (d <= cTol) {
          candidatePairs.push({ a, b, d });
        }
      }
    }
    candidatePairs.sort((p, q) => p.d - q.d);

    const healedBridges = [];
    const paired = new Set();
    const mergeThreshold = Math.min(0.18, cTol * 0.22);

    for (const pair of candidatePairs) {
      if (paired.has(pair.a) || paired.has(pair.b)) continue;
      paired.add(pair.a);
      paired.add(pair.b);
      if (pair.d <= mergeThreshold) {
        // Snap-merge both vertices to their midpoint
        const mx = (nodes[pair.a].x + nodes[pair.b].x) * 0.5;
        const my = (nodes[pair.a].y + nodes[pair.b].y) * 0.5;
        nodes[pair.a].x = mx;
        nodes[pair.a].y = my;
        for (const e of edges) {
          if (e.u === pair.b) e.u = pair.a;
          if (e.v === pair.b) e.v = pair.a;
        }
        deg[pair.a] += deg[pair.b];
        deg[pair.b] = 0;
        healedBridges.push({
          mode: "snap",
          gap_mm: round3(pair.d),
          from: [round3(mx), round3(my)],
          to: [round3(mx), round3(my)],
        });
      } else {
        edges.push({ u: pair.a, v: pair.b, layer: "HEALED" });
        deg[pair.a]++;
        deg[pair.b]++;
        healedBridges.push({
          mode: "bridge",
          gap_mm: round3(pair.d),
          from: [round3(nodes[pair.a].x), round3(nodes[pair.a].y)],
          to: [round3(nodes[pair.b].x), round3(nodes[pair.b].y)],
        });
      }
    }

    const healedSegments = [];
    for (const e of edges) {
      if (e.u === e.v) continue;
      const seg = {
        x1: round3(nodes[e.u].x),
        y1: round3(nodes[e.u].y),
        x2: round3(nodes[e.v].x),
        y2: round3(nodes[e.v].y),
        layer: e.layer,
      };
      if (segLen(seg) > 1e-5) healedSegments.push(seg);
    }

    let openNodesAfter = 0;
    for (let i = 0; i < nodes.length; i++) {
      if (deg[i] === 1) openNodesAfter++;
    }

    return {
      healed_segments: healedSegments,
      open_endpoints_before: openNodesBefore.length,
      open_endpoints_after: openNodesAfter,
      gaps_healed_count: healedBridges.length,
      all_contours_closed: openNodesAfter === 0 && healedSegments.length >= 3,
      healed_bridges: healedBridges,
    };
  }

  /**
   * Standard Ramer-Douglas-Peucker polyline simplification (iterative stack-safe implementation).
   */
  function perpDistance(pt, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-12) return ptDist(pt.x, pt.y, a.x, a.y);
    const t = clamp(((pt.x - a.x) * dx + (pt.y - a.y) * dy) / lenSq, 0, 1);
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    return ptDist(pt.x, pt.y, px, py);
  }

  function rdpOpen(pts, eps) {
    if (pts.length <= 2 || eps <= 0) return pts.slice();
    const keep = new Uint8Array(pts.length);
    keep[0] = 1;
    keep[pts.length - 1] = 1;
    const stack = [[0, pts.length - 1]];
    while (stack.length) {
      const [lo, hi] = stack.pop();
      let maxD = -1;
      let idx = -1;
      for (let i = lo + 1; i < hi; i++) {
        const d = perpDistance(pts[i], pts[lo], pts[hi]);
        if (d > maxD) {
          maxD = d;
          idx = i;
        }
      }
      if (maxD > eps && idx !== -1) {
        keep[idx] = 1;
        stack.push([lo, idx], [idx, hi]);
      }
    }
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      if (keep[i]) out.push(pts[i]);
    }
    return out;
  }

  function rdpClosed(pts, eps) {
    if (pts.length <= 3 || eps <= 0) return pts.slice();
    // Choose antipodal anchor pair (highest curvature / farthest from centroid then farthest from anchor)
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p.x; cy += p.y; }
    cx /= pts.length; cy /= pts.length;
    let aIdx = 0, bestA = -1;
    for (let i = 0; i < pts.length; i++) {
      const d = ptDist(pts[i].x, pts[i].y, cx, cy);
      if (d > bestA) { bestA = d; aIdx = i; }
    }
    let bIdx = (aIdx + Math.floor(pts.length / 2)) % pts.length;
    let bestB = -1;
    for (let i = 0; i < pts.length; i++) {
      const d = ptDist(pts[i].x, pts[i].y, pts[aIdx].x, pts[aIdx].y);
      if (d > bestB) { bestB = d; bIdx = i; }
    }
    const rotated = [];
    for (let k = 0; k < pts.length; k++) rotated.push(pts[(aIdx + k) % pts.length]);
    const splitPos = (bIdx - aIdx + pts.length) % pts.length;
    if (splitPos <= 1 || splitPos >= pts.length - 1) return pts.slice();

    const half1 = rdpOpen(rotated.slice(0, splitPos + 1), eps);
    const half2 = rdpOpen(rotated.slice(splitPos).concat([rotated[0]]), eps);
    const merged = half1.slice(0, -1).concat(half2.slice(0, -1));
    if (merged.length < 3) return pts.slice(0, 3);
    // Optional final check on anchor collinearity
    if (merged.length > 3 && perpDistance(merged[0], merged[merged.length - 1], merged[1]) <= eps) {
      merged.shift();
    }
    return merged;
  }

  function simplifyChainsRdp(segments, epsMm, snapTol) {
    const eps = Math.max(0, Number(epsMm) || 0);
    const { chains } = reconstructChains(segments, snapTol || 0.05);
    const simplifiedChains = [];
    const simplifiedSegments = [];

    for (const ch of chains) {
      const nextPts = eps > 0
        ? (ch.closed ? rdpClosed(ch.points, eps) : rdpOpen(ch.points, eps))
        : ch.points.slice();
      simplifiedChains.push({ points: nextPts, closed: ch.closed, layer: ch.layer });
      for (let i = 0; i + 1 < nextPts.length; i++) {
        simplifiedSegments.push({
          x1: round3(nextPts[i].x),
          y1: round3(nextPts[i].y),
          x2: round3(nextPts[i + 1].x),
          y2: round3(nextPts[i + 1].y),
          layer: ch.layer,
        });
      }
      if (ch.closed && nextPts.length >= 3) {
        simplifiedSegments.push({
          x1: round3(nextPts[nextPts.length - 1].x),
          y1: round3(nextPts[nextPts.length - 1].y),
          x2: round3(nextPts[0].x),
          y2: round3(nextPts[0].y),
          layer: ch.layer,
        });
      }
    }

    return { chains: simplifiedChains, segments: simplifiedSegments };
  }

  /**
   * Full non-destructive diagnostic inspection of a vector geometry set.
   */
  function inspectGeometry(segments, opts) {
    const cfg = {
      joinTolMm: 1.5,
      dedupTolMm: 0.08,
      fragmentTolMm: 0.5,
      feedRateMmMin: 1800,
      pierceSec: 0.5,
      ...(opts || {}),
    };
    const segs = Array.isArray(segments) ? segments : [];
    const bbox = computeBBox(segs);
    const overlap = analyzeCollinearOverlaps(segs, cfg.dedupTolMm);
    const frag = filterMicroFragments(overlap.segments, cfg.fragmentTolMm);

    // Build topology on deduplicated non-fragment segments to pinpoint open endpoints
    const snapTol = Math.min(0.05, cfg.joinTolMm * 0.25);
    const { nodes, edges } = buildTopologyGraph(overlap.segments, snapTol);
    const openIndices = [];
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].adj.length === 1) openIndices.push(i);
    }

    const openEndpoints = openIndices.map((idx) => {
      let bestDist = Infinity;
      let pair = null;
      for (const other of openIndices) {
        if (other === idx) continue;
        const d = ptDist(nodes[idx].x, nodes[idx].y, nodes[other].x, nodes[other].y);
        if (d < bestDist) {
          bestDist = d;
          pair = nodes[other];
        }
      }
      return {
        x: round3(nodes[idx].x),
        y: round3(nodes[idx].y),
        nearest_gap_mm: Number.isFinite(bestDist) ? round3(bestDist) : null,
        healable: Number.isFinite(bestDist) && bestDist <= cfg.joinTolMm,
        pair_x: pair ? round3(pair.x) : null,
        pair_y: pair ? round3(pair.y) : null,
      };
    });

    const { chains } = reconstructChains(segs, 0.03);
    let nodeCount = 0;
    let closedContours = 0;
    let openContours = 0;
    const vertices = [];
    for (const ch of chains) {
      nodeCount += ch.points.length;
      if (ch.closed) closedContours++;
      else openContours++;
      for (const p of ch.points) vertices.push({ x: round3(p.x), y: round3(p.y) });
    }

    // Cut length & machine cycle time
    const totalCutMm = round3(segs.reduce((acc, s) => acc + segLen(s), 0));
    let rapidMm = 0;
    for (let i = 1; i < chains.length; i++) {
      const prev = chains[i - 1].points;
      const cur = chains[i].points;
      if (prev.length && cur.length) {
        const last = prev[prev.length - 1];
        rapidMm += ptDist(last.x, last.y, cur[0].x, cur[0].y);
      }
    }
    const pierces = chains.length;
    const feed = Math.max(10, Number(cfg.feedRateMmMin) || 1800);
    const pSec = Math.max(0, Number(cfg.pierceSec) || 0.5);
    const estCutSec = round2((totalCutMm / feed) * 60 + pierces * pSec);

    return {
      bbox_mm: bbox,
      segment_count: segs.length,
      node_count: nodeCount,
      vertices,
      chains,
      contour_count: chains.length,
      closed_contour_count: closedContours,
      open_contour_count: openContours,
      open_endpoints: openEndpoints,
      open_endpoint_count: openEndpoints.length,
      duplicate_segments: overlap.overlap_segments,
      duplicate_count: overlap.overlap_count,
      redundant_overlap_mm: overlap.saved_redundant_mm,
      fragment_segments: frag.fragment_segments,
      fragment_count: frag.fragment_count,
      fragment_clusters: frag.fragment_clusters,
      total_cut_length_mm: totalCutMm,
      estimated_rapid_mm: round3(rapidMm),
      estimated_pierces: pierces,
      estimated_cut_time_sec: estCutSec,
      all_contours_closed: openEndpoints.length === 0 && segs.length >= 3,
    };
  }

  /**
   * Scales all segment coordinates by factor (e.g., metric/imperial conversion).
   */
  function scaleSegments(segments, factor) {
    const f = Number(factor);
    if (!Number.isFinite(f) || f <= 0 || Math.abs(f - 1) < 1e-6) return segments.map((s) => ({ ...s }));
    return segments.map((s) => ({
      x1: round3(s.x1 * f),
      y1: round3(s.y1 * f),
      x2: round3(s.x2 * f),
      y2: round3(s.y2 * f),
      layer: s.layer || "0",
    }));
  }

  /**
   * Exports clean SVG with true mm/in physical dimensions and closed <path> elements for LightBurn/Illustrator.
   */
  function exportSvg(segments, optsOrColor) {
    const opts = typeof optsOrColor === "string" ? { strokeColor: optsOrColor } : (optsOrColor || {});
    const strokeColor = opts.strokeColor || "#111827";
    const unit = opts.unit === "in" ? "in" : "mm";
    const div = unit === "in" ? 25.4 : 1;
    const bb = computeBBox(segments);
    const pad = Math.max(2, Math.max(bb.width_mm, bb.height_mm) * 0.04);
    const vx = round3((bb.min_x - pad) / div);
    const vy = round3((bb.min_y - pad) / div);
    const vw = round3(Math.max(1, (bb.width_mm + pad * 2) / div));
    const vh = round3(Math.max(1, (bb.height_mm + pad * 2) / div));
    const sw = round3(Math.max(0.15 / div, Math.max(vw, vh) * 0.0025));

    const sanitizeLayerAttr = (val) => String(val ?? "CUT")
      .replace(/[^a-zA-Z0-9\u4e00-\u9fa5 _.\-]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 48) || "CUT";

    const { chains } = reconstructChains(segments, 0.05);
    const pathLines = chains.map((ch, idx) => {
      if (!ch.points.length) return "";
      const cmds = ch.points.map((p, k) => `${k === 0 ? "M" : "L"}${round3(p.x / div)} ${round3(p.y / div)}`).join(" ");
      const d = ch.closed ? `${cmds} Z` : cmds;
      const col = ch.layer === "HEALED" ? "#10b981" : strokeColor;
      return `  <path id="contour_${idx + 1}" data-layer="${sanitizeLayerAttr(ch.layer || "CUT")}" data-closed="${ch.closed ? "true" : "false"}" d="${d}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).filter(Boolean).join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>\n`
      + `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}${unit}" height="${vh}${unit}" fill="none">\n`
      + `  <!-- Exported by Kova Vector Path Repair Studio (${chains.length} contours, ${segments.length} segments) -->\n`
      + `${pathLines}\n</svg>\n`;
  }

  /**
   * Exports clean ASCII DXF (R12/R2000 compatible SECTION/HEADER/ENTITIES/LWPOLYLINE/EOF).
   */
  function exportDxf(segments, opts) {
    const unit = opts && opts.unit === "in" ? "in" : "mm";
    const div = unit === "in" ? 25.4 : 1;
    const insunits = unit === "in" ? "1" : "4";
    const { chains } = reconstructChains(segments, 0.05);
    const out = [
      "0", "SECTION",
      "2", "HEADER",
      "9", "$ACADVER", "1", "AC1009",
      "9", "$INSUNITS", "70", insunits,
      "0", "ENDSEC",
      "0", "SECTION",
      "2", "ENTITIES",
    ];

    for (const ch of chains) {
      if (ch.points.length < 2) continue;
      if (ch.points.length === 2 && !ch.closed) {
        out.push(
          "0", "LINE",
          "8", String(ch.layer || "CUT"),
          "10", String(round3(ch.points[0].x / div)),
          "20", String(round3(ch.points[0].y / div)),
          "30", "0.0",
          "11", String(round3(ch.points[1].x / div)),
          "21", String(round3(ch.points[1].y / div)),
          "31", "0.0"
        );
      } else {
        out.push(
          "0", "LWPOLYLINE",
          "8", String(ch.layer || "CUT"),
          "90", String(ch.points.length),
          "70", ch.closed ? "1" : "0"
        );
        for (const p of ch.points) {
          out.push(
            "10", String(round3(p.x / div)),
            "20", String(round3(p.y / div))
          );
        }
      }
    }

    out.push("0", "ENDSEC", "0", "EOF", "");
    return out.join("\n");
  }

  /**
   * Full CAD Geometry Repair Pipeline (Inspect -> Scale -> Dedupe -> Filter Fragments -> Heal Gaps -> RDP Simplify -> Re-Inspect -> Export).
   */
  function repairGeometry(inputOrSegments, options) {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    let format = "svg";
    let baseSegments = [];
    if (Array.isArray(inputOrSegments)) {
      baseSegments = inputOrSegments;
    } else {
      const parsed = detectAndParseGeometry(inputOrSegments);
      format = parsed.format;
      baseSegments = parsed.segments;
    }

    const opts = {
      joinTolMm: 1.5,
      simplifyEpsMm: 0.16,
      dedupTolMm: 0.08,
      fragmentTolMm: 0.5,
      enableJoin: true,
      enableSimplify: true,
      enableDedupe: true,
      enableFragmentFilter: true,
      unitMode: "mm",
      scaleFactor: 1.0,
      feedRateMmMin: 1800,
      pierceSec: 0.5,
      ...(options || {}),
    };

    const scaledRaw = scaleSegments(baseSegments, opts.scaleFactor);
    const before = inspectGeometry(scaledRaw, opts);

    let work = scaledRaw.map((s) => ({ ...s }));
    let duplicatesRemoved = 0;
    let fragmentsRemoved = 0;
    let healedBridges = [];

    // 1. Collinear overlap & duplicate removal
    if (opts.enableDedupe) {
      const ded = analyzeCollinearOverlaps(work, opts.dedupTolMm);
      work = ded.segments;
      duplicatesRemoved = ded.duplicates_or_overlaps_removed;
    }

    // 2. Micro-fragment & zero-area degenerate filtering
    if (opts.enableFragmentFilter) {
      const frag = filterMicroFragments(work, opts.fragmentTolMm);
      work = frag.kept_segments;
      fragmentsRemoved = frag.fragment_count;
    }

    // 3. Open contour gap clustering & bridge healing
    if (opts.enableJoin && opts.joinTolMm > 0) {
      const heal = healOpenEndpoints(work, Math.min(0.05, opts.joinTolMm * 0.15), opts.joinTolMm);
      work = heal.healed_segments;
      healedBridges = heal.healed_bridges;
    }

    // 4. Ramer-Douglas-Peucker node simplification (topology-preserving on closed loops)
    if (opts.enableSimplify && opts.simplifyEpsMm > 0) {
      const simp = simplifyChainsRdp(work, opts.simplifyEpsMm, Math.min(0.05, opts.joinTolMm * 0.15));
      work = simp.segments;
    }

    const after = inspectGeometry(work, opts);
    const elapsedMs = round1((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);
    const nodeDelta = before.node_count - after.node_count;
    const nodeReductionPct = before.node_count > 0 ? round1((nodeDelta / before.node_count) * 100) : 0;
    const cutSavedMm = round3(Math.max(0, before.total_cut_length_mm - after.total_cut_length_mm));

    const exportedSvg = exportSvg(work, { strokeColor: "#14171c", unit: opts.unitMode });
    const exportedDxf = exportDxf(work, { unit: opts.unitMode });

    const reportObj = {
      schema: "KOVA_VECTOR_QC_REPORT_V2",
      generated_at_utc: new Date().toISOString(),
      source_format: format,
      unit_mode: opts.unitMode,
      elapsed_ms: elapsedMs,
      outbound_upload_bytes: 0,
      parameters: {
        join_tolerance_mm: opts.joinTolMm,
        simplify_epsilon_mm: opts.simplifyEpsMm,
        dedupe_tolerance_mm: opts.dedupTolMm,
        fragment_filter_mm: opts.fragmentTolMm,
        scale_factor: opts.scaleFactor,
        feed_rate_mm_min: opts.feedRateMmMin,
      },
      before: {
        segments: before.segment_count,
        nodes: before.node_count,
        open_endpoints: before.open_endpoint_count,
        duplicate_segments: before.duplicate_count,
        fragment_segments: before.fragment_count,
        total_cut_length_mm: before.total_cut_length_mm,
        bbox_mm: before.bbox_mm,
        estimated_cut_time_sec: before.estimated_cut_time_sec,
      },
      after: {
        segments: after.segment_count,
        nodes: after.node_count,
        open_endpoints: after.open_endpoint_count,
        duplicate_segments: after.duplicate_count,
        fragment_segments: after.fragment_count,
        closed_contours: after.closed_contour_count,
        total_cut_length_mm: after.total_cut_length_mm,
        bbox_mm: after.bbox_mm,
        estimated_cut_time_sec: after.estimated_cut_time_sec,
        all_contours_closed: after.all_contours_closed,
      },
      deltas: {
        open_endpoints_closed: before.open_endpoint_count - after.open_endpoint_count,
        duplicates_eliminated: Math.max(duplicatesRemoved, before.duplicate_count - after.duplicate_count),
        fragments_purged: Math.max(fragmentsRemoved, before.fragment_count - after.fragment_count),
        nodes_reduced: nodeDelta,
        nodes_reduction_pct: nodeReductionPct,
        cut_length_saved_mm: cutSavedMm,
      },
      healed_bridges: healedBridges,
    };

    return {
      format,
      elapsed_ms: elapsedMs,
      raw_segments: scaledRaw,
      clean_segments: work,
      before,
      after,
      healed_bridges: healedBridges,
      deltas: reportObj.deltas,
      exported_svg: exportedSvg,
      exported_dxf: exportedDxf,
      report_obj: reportObj,
      report_json: JSON.stringify(reportObj, null, 2),
    };
  }

  /**
   * 3 High-Fidelity Built-In Faulty Industrial Vector Specimens (Deterministic)
   */
  function buildMetalSignPlateSpecimen() {
    const lines = [];
    // Chamfered outer nameplate 180 x 100 mm with 3 micro open gaps (0.8–1.2 mm)
    lines.push('<line x1="12" y1="0" x2="168" y2="0"/>');
    lines.push('<line x1="168" y1="0" x2="180" y2="12"/>');
    lines.push('<line x1="180" y1="12" x2="180" y2="87.1"/>'); // Gap 1 (0.9mm at 180,87.1 -> 180,88)
    lines.push('<line x1="180" y1="88" x2="168" y2="100"/>');
    lines.push('<line x1="168" y1="100" x2="12" y2="100"/>');
    lines.push('<line x1="12" y1="100" x2="0" y2="88"/>');
    lines.push('<line x1="0" y1="88" x2="0" y2="12"/>');
    lines.push('<line x1="0" y1="12" x2="11.1" y2="0.9"/>'); // Gap 2 (1.27mm to 12,0)

    // 14 overlapping / reversed / partial double-burn duplicate segments on outer frame & internal cutouts
    lines.push('<line x1="168" y1="0" x2="12" y2="0"/>');     // dup 1 (exact reversed top)
    lines.push('<line x1="30" y1="0" x2="150" y2="0"/>');     // dup 2 (partial top)
    lines.push('<line x1="180" y1="18" x2="180" y2="80"/>');  // dup 3 (partial right)
    lines.push('<line x1="12" y1="100" x2="168" y2="100"/>'); // dup 4 (exact reversed bottom)
    lines.push('<line x1="40" y1="100" x2="140" y2="100"/>'); // dup 5 (partial bottom)
    lines.push('<line x1="0" y1="12" x2="0" y2="88"/>');      // dup 6 (exact left)

    // Inner display window 26..154 x 22..78 with 1 open corner gap + 6 double-burn overlaps
    lines.push('<line x1="26" y1="22" x2="154" y2="22"/>');
    lines.push('<line x1="154" y1="22" x2="154" y2="78"/>');
    lines.push('<line x1="154" y1="78" x2="26.9" y2="78"/>'); // Gap 3 (0.9mm to 26,78)
    lines.push('<line x1="26" y1="78" x2="26" y2="22"/>');
    lines.push('<line x1="154" y1="22" x2="26" y2="22"/>');   // dup 7
    lines.push('<line x1="154" y1="30" x2="154" y2="70"/>');  // dup 8
    lines.push('<line x1="140" y1="78" x2="40" y2="78"/>');   // dup 9
    lines.push('<line x1="26" y1="28" x2="26" y2="72"/>');    // dup 10

    // Center diamond logo emblem + 4 overlapping rib edges
    lines.push('<line x1="90" y1="30" x2="122" y2="50"/>');
    lines.push('<line x1="122" y1="50" x2="90" y2="70"/>');
    lines.push('<line x1="90" y1="70" x2="58" y2="50"/>');
    lines.push('<line x1="58" y1="50" x2="90" y2="30"/>');
    lines.push('<line x1="90" y1="30" x2="122" y2="50"/>');   // dup 11
    lines.push('<line x1="90" y1="70" x2="122" y2="50"/>');   // dup 12
    lines.push('<line x1="58" y1="50" x2="90" y2="70"/>');    // dup 13
    lines.push('<line x1="90" y1="30" x2="58" y2="50"/>');    // dup 14

    // 4 corner bolt holes (2 clean, 2 with 0.65mm open micro-gap)
    const holes = [
      { cx: 14, cy: 14, r: 4.5, gap: false },
      { cx: 166, cy: 14, r: 4.5, gap: true },
      { cx: 166, cy: 86, r: 4.5, gap: false },
      { cx: 14, cy: 86, r: 4.5, gap: true },
    ];
    for (const h of holes) {
      const steps = 20;
      const maxK = h.gap ? steps - 1 : steps;
      for (let k = 0; k < maxK; k++) {
        const a1 = (k / steps) * Math.PI * 2;
        const a2 = ((k + 1) / steps) * Math.PI * 2;
        lines.push(`<line x1="${round3(h.cx + h.r * Math.cos(a1))}" y1="${round3(h.cy + h.r * Math.sin(a1))}" x2="${round3(h.cx + h.r * Math.cos(a2))}" y2="${round3(h.cy + h.r * Math.sin(a2))}"/>`);
      }
      if (h.gap) {
        // Bring last segment close enough (gap ~ 0.65 mm)
        const aLast = ((steps - 1) / steps) * Math.PI * 2;
        const aEnd = ((steps - 0.55) / steps) * Math.PI * 2;
        lines.push(`<line x1="${round3(h.cx + h.r * Math.cos(aLast))}" y1="${round3(h.cy + h.r * Math.sin(aLast))}" x2="${round3(h.cx + h.r * Math.cos(aEnd))}" y2="${round3(h.cy + h.r * Math.sin(aEnd))}"/>`);
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 200 120" width="200mm" height="120mm" fill="none">\n${lines.join("\n")}\n</svg>`;
  }

  function buildSerratedLaserGearSpecimen() {
    const cx = 65, cy = 65;
    const teeth = 24;
    const rRoot = 46;
    const rTip = 56;
    const lines = [];

    // Helper: subdivide a straight segment with high-density noisy scan vertices (simulating 1,200+ node explosion)
    function pushNoisyEdge(x1, y1, x2, y2, subSteps, jitterAmp) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      let px = x1, py = y1;
      for (let i = 1; i <= subSteps; i++) {
        const t = i / subSteps;
        const jit = i === subSteps ? 0 : Math.sin(i * 2.7 + x1 * 0.31 + y1 * 0.19) * jitterAmp;
        const qx = round3(x1 + dx * t + nx * jit);
        const qy = round3(y1 + dy * t + ny * jit);
        lines.push(`<line x1="${px}" y1="${py}" x2="${qx}" y2="${qy}"/>`);
        px = qx; py = qy;
      }
    }

    // Build 24 gear teeth (4 edges per tooth * 12 noisy subdivisions = 1,152 outer nodes)
    const gearPts = [];
    for (let t = 0; t < teeth; t++) {
      const a0 = (t / teeth) * Math.PI * 2;
      const step = (Math.PI * 2) / teeth;
      const p0 = { x: round3(cx + rRoot * Math.cos(a0)), y: round3(cy + rRoot * Math.sin(a0)) };
      const p1 = { x: round3(cx + rTip * Math.cos(a0 + step * 0.22)), y: round3(cy + rTip * Math.sin(a0 + step * 0.22)) };
      const p2 = { x: round3(cx + rTip * Math.cos(a0 + step * 0.50)), y: round3(cy + rTip * Math.sin(a0 + step * 0.50)) };
      const p3 = { x: round3(cx + rRoot * Math.cos(a0 + step * 0.72)), y: round3(cy + rRoot * Math.sin(a0 + step * 0.72)) };
      gearPts.push(p0, p1, p2, p3);
    }

    for (let i = 0; i < gearPts.length; i++) {
      const a = gearPts[i];
      const b = gearPts[(i + 1) % gearPts.length];
      // Introduce 1 subtle 0.9mm open gap at the very last closing edge
      if (i === gearPts.length - 1) {
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
        const stopX = round3(b.x - (dx / l) * 0.9);
        const stopY = round3(b.y - (dy / l) * 0.9);
        pushNoisyEdge(a.x, a.y, stopX, stopY, 10, 0.045);
      } else {
        pushNoisyEdge(a.x, a.y, b.x, b.y, 12, 0.045);
      }
    }

    // Center keyed bore (square keyway at top) with 1 open micro-gap + 4 double-burn lines
    const boreR = 14;
    const borePts = [];
    const boreSteps = 28;
    for (let i = 0; i <= boreSteps; i++) {
      const ang = -Math.PI * 0.42 + (i / boreSteps) * (Math.PI * 1.84);
      borePts.push({ x: round3(cx + boreR * Math.cos(ang)), y: round3(cy + boreR * Math.sin(ang)) });
    }
    // Keyway notch
    const kwTopY = round3(cy - boreR - 4.5);
    const kwR = borePts[0];
    const kwL = borePts[borePts.length - 1];
    borePts.push({ x: kwL.x, y: kwTopY });
    borePts.push({ x: kwR.x, y: kwTopY });
    for (let i = 0; i < borePts.length; i++) {
      const a = borePts[i];
      const b = borePts[(i + 1) % borePts.length];
      if (i === borePts.length - 1) {
        // 0.8mm open gap on keyway right wall
        lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${round3(b.y - 0.8)}"/>`);
      } else {
        lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`);
      }
    }
    // 4 overlapping duplicate lines on keyway walls
    lines.push(`<line x1="${kwL.x}" y1="${kwTopY}" x2="${kwR.x}" y2="${kwTopY}"/>`);
    lines.push(`<line x1="${kwR.x}" y1="${kwTopY}" x2="${kwL.x}" y2="${kwTopY}"/>`);
    lines.push(`<line x1="${kwL.x}" y1="${kwL.y}" x2="${kwL.x}" y2="${kwTopY}"/>`);
    lines.push(`<line x1="${kwR.x}" y1="${kwTopY}" x2="${kwR.x}" y2="${round3(kwR.y - 0.8)}"/>`);

    // 6 radial lightening holes (18 noisy segments each -> +108 nodes; 1 hole with 0.7mm open gap + 4 overlaps)
    for (let h = 0; h < 6; h++) {
      const ang = (h / 6) * Math.PI * 2;
      const hx = cx + 30 * Math.cos(ang);
      const hy = cy + 30 * Math.sin(ang);
      const hr = 6.8;
      const n = 18;
      const hasGap = h === 2;
      for (let k = 0; k < n; k++) {
        const a1 = (k / n) * Math.PI * 2;
        const a2 = ((k + 1) / n) * Math.PI * 2;
        const x1 = round3(hx + hr * Math.cos(a1)), y1 = round3(hy + hr * Math.sin(a1));
        const x2 = round3(hx + hr * Math.cos(a2)), y2 = round3(hy + hr * Math.sin(a2));
        if (hasGap && k === n - 1) {
          lines.push(`<line x1="${x1}" y1="${y1}" x2="${round3(x1 + (x2 - x1) * 0.68)}" y2="${round3(y1 + (y2 - y1) * 0.68)}"/>`);
        } else {
          lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
          if (h === 0 && k < 4) {
            // Double-burn overlap on hole 0
            lines.push(`<line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}"/>`);
          }
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="130mm" height="130mm" fill="none">\n${lines.join("\n")}\n</svg>`;
  }

  function buildFacadePanelFragmentsSpecimen() {
    const lines = [];
    // Outer architectural aluminum panel 200 x 140 mm with 2 micro-gaps + 6 overlapping edges
    lines.push('<line x1="0" y1="0" x2="200" y2="0"/>');
    lines.push('<line x1="200" y1="0" x2="200" y2="138.9"/>'); // Gap 1 (1.1mm)
    lines.push('<line x1="200" y1="140" x2="0" y2="140"/>');
    lines.push('<line x1="0" y1="140" x2="0" y2="1.0"/>');     // Gap 2 (1.0mm)
    lines.push('<line x1="200" y1="0" x2="0" y2="0"/>');      // dup 1
    lines.push('<line x1="25" y1="0" x2="175" y2="0"/>');     // dup 2
    lines.push('<line x1="0" y1="140" x2="200" y2="140"/>');  // dup 3
    lines.push('<line x1="0" y1="20" x2="0" y2="120"/>');     // dup 4

    // 6 hexagonal louver cutouts (2 rows x 3 cols)
    const centers = [
      [42, 42], [100, 42], [158, 42],
      [42, 98], [100, 98], [158, 98],
    ];
    centers.forEach(([hx, hy], idx) => {
      const r = 21;
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        pts.push({ x: round3(hx + r * Math.cos(a)), y: round3(hy + r * Math.sin(a)) });
      }
      for (let k = 0; k < 6; k++) {
        const a = pts[k], b = pts[(k + 1) % 6];
        if ((idx === 1 || idx === 4) && k === 5) {
          // 0.85mm open gap on two hex cells
          const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
          lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${round3(b.x - (dx / l) * 0.85)}" y2="${round3(b.y - (dy / l) * 0.85)}"/>`);
        } else {
          lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`);
        }
      }
      if (idx === 0 || idx === 3) {
        // Overlapping hex edge
        lines.push(`<line x1="${pts[1].x}" y1="${pts[1].y}" x2="${pts[0].x}" y2="${pts[0].y}"/>`);
      }
    });

    // 8 floating micro-fragments (<0.4mm), zero-area degenerate triangles, and tiny self-intersecting bowtie debris
    lines.push('<line x1="71" y1="22" x2="71.32" y2="22.15"/>');
    lines.push('<line x1="129" y1="24" x2="129.28" y2="24.22"/>');
    lines.push('<line x1="16" y1="70" x2="16.35" y2="70.1"/>');
    lines.push('<line x1="184" y1="70" x2="184.3" y2="70.25"/>');
    // Zero-area collapsed triangular sliver
    lines.push('<line x1="70" y1="70" x2="71.2" y2="70"/>');
    lines.push('<line x1="71.2" y1="70" x2="70.6" y2="70.03"/>');
    lines.push('<line x1="70.6" y1="70.03" x2="70" y2="70"/>');
    // Self-intersecting micro bowtie debris (width ~1.4mm)
    lines.push('<line x1="128" y1="69" x2="129.4" y2="70.4"/>');
    lines.push('<line x1="129.4" y1="70.4" x2="129.4" y2="69"/>');
    lines.push('<line x1="129.4" y1="69" x2="128" y2="70.4"/>');
    lines.push('<line x1="128" y1="70.4" x2="128" y2="69"/>');
    // Stray 0.35mm burr near bottom center
    lines.push('<line x1="100" y1="127" x2="100.34" y2="127.08"/>');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 216 156" width="216mm" height="156mm" fill="none">\n${lines.join("\n")}\n</svg>`;
  }

  function getBuiltInSpecimens() {
    return [
      {
        id: "serrated_laser_gear",
        filename: "serrated_gear_1240n.svg",
        format: "svg",
        name_en: "Serrated Laser Gear (1,200+ Nodes)",
        name_zh: "锯齿激光雕刻齿轮（1,200+ 节点爆炸件）",
        badge_en: "1,280+ Nodes · 6 Open · 8 Overlaps",
        badge_zh: "1,280+ 节点 · 6 断口 · 8 重线",
        desc_en: "24-tooth involute gear with noisy scan-exploded vertices, open keyway & bore gaps, and double-burn lines.",
        desc_zh: "24 齿激光切割齿轮，含矢量化高频抖动锯齿节点、键槽与减重孔开放断口及双层重烧割线。",
        recommended: { joinTolMm: 1.5, simplifyEpsMm: 0.18, dedupTolMm: 0.08, fragmentTolMm: 0.5 },
        content: buildSerratedLaserGearSpecimen(),
      },
      {
        id: "metal_sign_plate",
        filename: "metal_sign_plate_faulty.svg",
        format: "svg",
        name_en: "Laser Metal Nameplate",
        name_zh: "金属激光标牌（断口 + 双层重线）",
        badge_en: "10 Open Ends · 14 Double-Burns",
        badge_zh: "10 开放端点 · 14 条重叠割线",
        desc_en: "180×100 mm chamfered steel sign with micro open-contour breaks and 14 exact/partial double-burn segments.",
        desc_zh: "180×100 mm 倒角金属标牌，含多处 0.6–1.3 mm 微缝断口与 14 条正反/局部重叠共线割线。",
        recommended: { joinTolMm: 1.5, simplifyEpsMm: 0.05, dedupTolMm: 0.08, fragmentTolMm: 0.5 },
        content: buildMetalSignPlateSpecimen(),
      },
      {
        id: "facade_panel_fragments",
        filename: "arch_facade_louver_panel.svg",
        format: "svg",
        name_en: "Architectural Facade Panel",
        name_zh: "建筑穿孔面板（碎片 + 自交残片）",
        badge_en: "Micro Debris · Zero-Area · Gaps",
        badge_zh: "微小碎片 · 零面积尖刺 · 断口",
        desc_en: "200×140 mm perforated aluminum facade panel contaminated with floating burrs, zero-area slivers, bowtie debris, and open edges.",
        desc_zh: "200×140 mm 建筑铝板镂空件，含悬浮微小残片、零面积塌缩尖刺、自交蝴蝶结碎片及外框微断口。",
        recommended: { joinTolMm: 1.5, simplifyEpsMm: 0.05, dedupTolMm: 0.08, fragmentTolMm: 0.6 },
        content: buildFacadePanelFragmentsSpecimen(),
      },
    ];
  }

  // Legacy-compatible wrappers (preserved for backwards API compatibility)
  function healOpenContours(payloadText) {
    const res = repairGeometry(payloadText, { enableJoin: true, enableDedupe: true, enableSimplify: false, enableFragmentFilter: true });
    return {
      engine: "KovaVectorEngine.healOpenContours",
      input_format: res.format,
      input_segments: res.before.segment_count,
      output_segments: res.after.segment_count,
      open_endpoints_before: res.before.open_endpoint_count,
      open_endpoints_after: res.after.open_endpoint_count,
      gaps_healed_count: res.healed_bridges.length,
      all_contours_closed: res.after.all_contours_closed,
      healed_bridges: res.healed_bridges,
      bbox_mm: res.after.bbox_mm,
      total_cut_length_mm: res.after.total_cut_length_mm,
      exported_svg: res.exported_svg,
      exported_dxf: res.exported_dxf,
    };
  }

  function dedupCollinearLines(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const dedup = analyzeCollinearOverlaps(parsed.segments, parsed.cfg.dedup_tol_mm);
    const bb = computeBBox(dedup.segments);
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
      exported_svg: exportSvg(dedup.segments),
      exported_dxf: exportDxf(dedup.segments),
    };
  }

  function measureCutLength(payloadText) {
    const parsed = detectAndParseGeometry(payloadText);
    const insp = inspectGeometry(parsed.segments, {
      dedupTolMm: parsed.cfg.dedup_tol_mm,
      feedRateMmMin: parsed.cfg.feed_rate_mm_min,
      pierceSec: parsed.cfg.pierce_sec,
    });
    return {
      engine: "KovaVectorEngine.measureCutLength",
      input_format: parsed.format,
      segment_count: insp.segment_count,
      node_count: insp.node_count,
      bbox_mm: insp.bbox_mm,
      bounding_area_cm2: round2((insp.bbox_mm.width_mm * insp.bbox_mm.height_mm) / 100),
      total_cut_length_mm: insp.total_cut_length_mm,
      redundant_overlap_mm: insp.redundant_overlap_mm,
      estimated_rapid_travel_mm: insp.estimated_rapid_mm,
      estimated_pierces: insp.estimated_pierces,
      feed_rate_mm_min: parsed.cfg.feed_rate_mm_min,
      estimated_cut_time_sec: insp.estimated_cut_time_sec,
    };
  }

  function convertDxfSvg(payloadText) {
    const res = repairGeometry(payloadText, { enableJoin: true, enableDedupe: true, enableSimplify: false, enableFragmentFilter: true });
    return {
      engine: "KovaVectorEngine.convertDxfSvg",
      source_format: res.format,
      target_format: res.format === "svg" ? "dxf" : "svg",
      segments_converted: res.after.segment_count,
      all_contours_closed: res.after.all_contours_closed,
      bbox_mm: res.after.bbox_mm,
      exported_svg: res.exported_svg,
      exported_dxf: res.exported_dxf,
    };
  }

  const api = {
    parseSvgSegments,
    parseDxfSegments,
    detectAndParseGeometry,
    computeBBox,
    analyzeCollinearOverlaps,
    deduplicateCollinear,
    filterMicroFragments,
    healOpenEndpoints,
    reconstructChains,
    simplifyChainsRdp,
    inspectGeometry,
    repairGeometry,
    scaleSegments,
    exportSvg,
    exportDxf,
    getBuiltInSpecimens,
    healOpenContours,
    dedupCollinearLines,
    measureCutLength,
    convertDxfSvg,
  };

  root.KovaVectorEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
