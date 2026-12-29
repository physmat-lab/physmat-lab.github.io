"use strict";

const __escJson = (s) => JSON.stringify(String(s)).slice(1, -1);
const __escHtml = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const __padLeft = (s, n, ch) => String(s).padStart(Number(n), String(ch));
const __u256 = (x) => BigInt(x) & ((1n << 256n) - 1n);
const __u256MulDiv = (a, b, c) => (c === 0n ? 0n : ((__u256(a) * __u256(b)) / __u256(c)) & ((1n << 256n) - 1n));
const __u256MulDivUp = (a, b, c) => { if (c === 0n) return 0n; const p = __u256(a) * __u256(b); const d = __u256(c); return ((p + d - 1n) / d) & ((1n << 256n) - 1n); };
const __reactiveMount = (root, initState, renderFn, handlers = {}) => {
  let state = { ...initState };
  const paint = () => { if (root) root.innerHTML = renderFn(state); };
  const onEv = (ev) => {
    const attr = ev.type === "click" ? "data-on-click" : "data-on-input";
    const el = ev.target && ev.target.closest ? ev.target.closest(`[${attr}]`) : null;
    if (!el) return;
    const fn = handlers[el.getAttribute(attr)];
    if (typeof fn === "function") { const nxt = fn(state, ev, el); if (nxt && typeof nxt === "object") { state = { ...state, ...nxt }; paint(); } }
  };
  if (root && root.addEventListener) { root.addEventListener("click", onEv); root.addEventListener("input", onEv); }
  paint();
  return { getState: () => ({ ...state }), setState: (p) => { state = { ...state, ...p }; paint(); }, update: (f) => { state = { ...state, ...(f(state) || {}) }; paint(); }, render: () => renderFn(state), destroy: () => { if (root && root.removeEventListener) { root.removeEventListener("click", onEv); root.removeEventListener("input", onEv); } } };
};

function chip_g01_ior_to_f0(ior) {
  const safe_ior = Math.max(ior, 1);
  const r = ((safe_ior - 1) / (safe_ior + 1));
  return (r * r);
}

function chip_g01_fresnel_schlick(cos_theta, f0) {
  const c = Math.clamp(cos_theta, 0, 1);
  const m = (1 - c);
  const m2 = (m * m);
  const m5 = ((m2 * m2) * m);
  return Math.fma((1 - f0), m5, f0);
}

function chip_g11_cubic_bezier_solve(x1, y1, x2, y2, x) {
  const tx = Math.clamp(x, 0, 1);
  if ((tx <= 0)) {
    return 0;
  }
  if ((tx >= 1)) {
    return 1;
  }
  let lo = 0;
  let hi = 1;
  let t = tx;
  let i = 0;
  while ((i < 8)) {
    const err = (chip_g11_cubic_bezier_sample(x1, x2, t) - tx);
    if ((Math.abs(err) < 1e-07)) {
      return chip_g11_cubic_bezier_sample(y1, y2, t);
    }
    if ((err < 0)) {
      lo = t;
    } else {
      hi = t;
    }
    const d = chip_g11_cubic_bezier_deriv(x1, x2, t);
    if ((Math.abs(d) > 1e-06)) {
      const next_t = (t - (err / d));
      t = (((next_t > lo) && (next_t < hi)) ? next_t : (0.5 * (lo + hi)));
    } else {
      t = (0.5 * (lo + hi));
    }
    i += 1;
  }
  let j = 0;
  while ((j < 12)) {
    const err = (chip_g11_cubic_bezier_sample(x1, x2, t) - tx);
    if ((Math.abs(err) < 1e-07)) {
      break;
    }
    if ((err < 0)) {
      lo = t;
    } else {
      hi = t;
    }
    t = (0.5 * (lo + hi));
    j += 1;
  }
  return chip_g11_cubic_bezier_sample(y1, y2, t);
}

function chip_g11_cubic_bezier_sample(p1, p2, t) {
  const c = (3 * p1);
  const b = ((3 * (p2 - p1)) - c);
  const a = ((1 - c) - b);
  return (t * Math.fma(t, Math.fma(a, t, b), c));
}

function chip_g11_cubic_bezier_deriv(p1, p2, t) {
  const c = (3 * p1);
  const b = ((3 * (p2 - p1)) - c);
  const a = ((1 - c) - b);
  return Math.fma(t, Math.fma((3 * a), t, (2 * b)), c);
}

export function ulbf_web_fresnel(ior, scroll_t) {
  const f0 = chip_g01_ior_to_f0(ior);
  return chip_g01_fresnel_schlick((1 - Math.clamp(scroll_t, 0, 0.95)), f0);
}

export function ulbf_web_apple_ease(scroll_t) {
  return chip_g11_cubic_bezier_solve(0.22, 1, 0.36, 1, scroll_t);
}

export function ulbf_web_wcag_ratio(l1, l2) {
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return ((hi + 0.05) / (lo + 0.05));
}

export function ulbf_web_heal_luma(bg_luma, fg_luma) {
  const cr = ulbf_web_wcag_ratio(bg_luma, fg_luma);
  if ((cr >= 4.5)) {
    return fg_luma;
  }
  return ((bg_luma < 0.5) ? Math.min(1, (((bg_luma + 0.05) * 7) - 0.05)) : Math.max(0, (((bg_luma + 0.05) / 7) - 0.05)));
}

function ulbf_ui_fsm_code(st, ev) {
  if ((ev === 9)) {
    return 0;
  }
  if ((st === 0)) {
    return ((ev === 1) ? 1 : 0);
  }
  if ((st === 1)) {
    return ((ev === 2) ? 2 : ((ev === 3) ? 3 : 1));
  }
  if ((st === 2)) {
    return ((ev === 3) ? 3 : 2);
  }
  if ((st === 3)) {
    return ((ev === 4) ? 0 : ((ev === 1) ? 1 : 3));
  }
  return 0;
}

export function super_chip_web_wasm_tick(ior, scroll_t, bg_luma, fg_luma, ui_state, ui_event, tok_a, tok_b) {
  if (((tok_a ^ tok_b) !== 0)) {
    return (-1);
  }
  const cr = ulbf_web_wcag_ratio(bg_luma, fg_luma);
  const heal_flag = ((cr < 4.5) ? 1 : 0);
  const next_ui = ulbf_ui_fsm_code(ui_state, ui_event);
  const fres_q = Math.trunc(Number((Math.clamp(ulbf_web_fresnel(ior, scroll_t), 0, 1) * 1000)));
  const ease_q = Math.trunc(Number((Math.clamp(ulbf_web_apple_ease(scroll_t), 0, 1) * 1000)));
  return ((((heal_flag << 28) | ((next_ui & 3) << 24)) | ((fres_q & 4095) << 12)) | (ease_q & 4095));
}

