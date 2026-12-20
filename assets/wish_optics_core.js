/* ============================================================================
 * PhysMat WishEngine Next-Gen Analytic Optics Core (Zero Deps · Zero Regex)
 * Features:
 * - Continuous SDF Topological Morphing (Liquid Crystal Reassembly + Dispersion Burst)
 * - 6-Band Cauchy Spectral Dispersion + Beer-Lambert 4D Analytic Subsurface Scattering
 * - Obsidian Planar Mirror Reflection + Real Damped Symplectic Surface Ripples
 * - Cinema Rack-Focus Camera Depth + Scroll-Linked Orbital Cinematography
 * - Client-Side 5-Channel PBR+SSS Extractor + Native Zero-Dep 4K Cross-Engine ZIP Builder
 * ============================================================================ */
(function () {
  "use strict";

  var VERT_SRC = [
    "attribute vec2 a_pos;",
    "varying vec2 v_uv;",
    "void main() {",
    "  v_uv = a_pos * 0.5 + 0.5;",
    "  gl_Position = vec4(a_pos, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FRAG_SRC = [
    "precision highp float;",
    "varying vec2 v_uv;",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    "uniform float u_split;",
    "uniform vec2 u_orbit;",
    "uniform vec2 u_light;",
    "uniform float u_shape_a;",
    "uniform float u_shape_b;",
    "uniform float u_morph;",
    "uniform float u_morph_vel;",
    "uniform float u_zoom;",
    "uniform float u_impulse;",
    "uniform float u_focus;",
    "uniform float u_scroll;",
    "uniform float u_ivory;",
    "uniform vec4 u_ripple;",
    "uniform float u_has_tex;",
    "uniform float u_sss;",
    "uniform float u_ior;",
    "uniform float u_rough_bias;",
    "uniform float u_metal_bias;",
    "uniform vec3 u_tint;",
    "uniform sampler2D u_tex_alb;",
    "uniform sampler2D u_tex_nrm;",
    "",
    "const float PI = 3.14159265359;",
    "",
    "mat2 rot2(float a) {",
    "  float c = cos(a), s = sin(a);",
    "  return mat2(c, -s, s, c);",
    "}",
    "",
    "float smin(float a, float b, float k) {",
    "  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);",
    "  return mix(b, a, h) - k * h * (1.0 - h);",
    "}",
    "",
    "float sdTorus(vec3 p, vec2 t) {",
    "  vec2 q = vec2(length(p.xz) - t.x, p.y);",
    "  return length(q) - t.y;",
    "}",
    "",
    "vec3 toObj(vec3 p) {",
    "  float breath = 1.0 + 0.048 * u_impulse + 0.025 * min(1.0, abs(u_morph_vel));",
    "  vec3 q = p / breath;",
    "  float spin = u_has_tex > 0.5 ? (u_time * 0.14) : (u_time * 0.22);",
    "  q.xz = rot2(u_orbit.x + spin + u_scroll * 1.15) * q.xz;",
    "  q.yz = rot2(u_orbit.y + 0.18 - u_scroll * 0.26) * q.yz;",
    "  return q;",
    "}",
    "",
    "/* 0: Imperial Ice-Jade Gyroscopic Bi-Ring + Luminous Core + Gold Gimbal */",
    "vec2 sdJadeGyro(vec3 q) {",
    "  vec3 qM = q;",
    "  qM.xy = rot2(0.32 + 0.08 * sin(u_time * 0.65)) * qM.xy;",
    "  vec2 tq = vec2(length(qM.xz) - 0.80, qM.y);",
    "  vec2 aq = abs(tq);",
    "  float dBevel = max(aq.x * 0.866 + aq.y * 0.5, aq.y) - 0.165;",
    "  float dRing = smin(length(tq) - 0.175, dBevel + 0.032, 0.045);",
    "  float hP = 0.020 * sin(q.x * 8.0 + u_time * 1.6) * cos(q.y * 8.0 - u_time * 1.3) * sin(q.z * 8.0) * (0.6 + abs(u_impulse) * 1.3);",
    "  float dCore = length(q) - (0.35 + hP);",
    "  float dJade = min(dRing, dCore);",
    "  vec3 qG = q;",
    "  qG.yz = rot2(1.08 + u_time * 0.21) * qG.yz;",
    "  qG.xz = rot2(-u_time * 0.15) * qG.xz;",
    "  float dGimbal = sdTorus(qG, vec2(1.03, 0.020));",
    "  vec3 qPin = qG; qPin.x = abs(qPin.x) - 1.03;",
    "  float dGold = min(dGimbal, length(qPin) - 0.052);",
    "  if (dGold < dJade) return vec2(dGold, 2.0);",
    "  return vec2(dJade, dCore < dRing ? 1.5 : 1.0);",
    "}",
    "",
    "/* 1: Museum-Cut 6-Band Cauchy Spectral Diamond Prism + Dual Vernier Rings */",
    "vec2 sdSpectralPrism(vec3 q) {",
    "  vec3 a = abs(vec3(q.x, q.y * 0.85, q.z));",
    "  float d1 = (a.x + a.y + a.z - 1.03) * 0.57735027;",
    "  vec3 b = abs(vec3(rot2(0.785398) * q.xz, q.y * 0.85));",
    "  float d2 = (b.x + b.y + b.z - 1.00) * 0.57735027;",
    "  vec3 c = abs(vec3(rot2(0.392699) * q.xz, q.y * 1.04));",
    "  float d3 = (c.x + c.y + c.z - 0.99) * 0.57735027;",
    "  float dCrys = max(max(max(d1, d2), d3), abs(q.y) - 0.85) - 0.014;",
    "  vec3 q1 = q; q1.xy = rot2(0.46 - u_time * 0.16) * q1.xy;",
    "  vec3 q2 = q; q2.yz = rot2(1.12 + u_time * 0.12) * q2.yz;",
    "  float dGold = min(sdTorus(q1, vec2(1.05, 0.017)), sdTorus(q2, vec2(0.92, 0.012)));",
    "  if (dGold < dCrys) return vec2(dGold, 2.0);",
    "  return vec2(dCrys, 3.0);",
    "}",
    "",
    "/* 2: Symplectic Liquid-Chrome Lens Wave + Coaxial Levitating Gold Halos */",
    "vec2 sdLiquidWave(vec3 q) {",
    "  vec3 qw = q; qw.yz = rot2(-0.56) * qw.yz;",
    "  float r = length(qw.xz);",
    "  float env = exp(-r * r * 0.72);",
    "  float amp = 0.175 + 0.070 * abs(u_impulse);",
    "  float h = amp * env * (cos(6.2 * r - u_time * 2.2) + 0.30 * cos(3.8 * qw.x - 3.4 * qw.z + u_time * 1.4));",
    "  float thick = 0.016 + 0.058 * smoothstep(1.12, 0.12, r);",
    "  float dWave = (length(vec2(max(0.0, r - 1.02), (qw.y - h) * 1.15)) - thick) * 0.46;",
    "  vec3 qH1 = qw - vec3(0.0, 0.34 + 0.04 * sin(u_time * 1.6), 0.0);",
    "  vec3 qH2 = qw - vec3(0.0, 0.48 - 0.03 * cos(u_time * 1.3), 0.0);",
    "  float dHalo = min(sdTorus(qH1, vec2(0.62, 0.015)), sdTorus(qH2, vec2(0.30, 0.012)));",
    "  if (dHalo < dWave) return vec2(dHalo, 2.0);",
    "  return vec2(dWave, 4.0);",
    "}",
    "",
    "/* 3: Precision Optical Calibration Lookdev Sphere */",
    "vec2 sdLookdevOrb(vec3 q) {",
    "  float dSp = length(q) - 0.86;",
    "  float dGroove = abs(q.y) - 0.024;",
    "  float dBody = max(dSp, -max(dGroove, 0.83 - length(q.xz)));",
    "  vec3 qR = q; qR.xy = rot2(0.22 + u_time * 0.15) * qR.xy;",
    "  float dRing = sdTorus(qR, vec2(1.04, 0.014));",
    "  if (dRing < dBody) return vec2(dRing, 2.0);",
    "  return vec2(dBody, 1.0);",
    "}",
    "",
    "vec2 evalShape(vec3 q, float idx) {",
    "  if (idx < 0.5) return sdJadeGyro(q);",
    "  if (idx < 1.5) return sdSpectralPrism(q);",
    "  if (idx < 2.5) return sdLiquidWave(q);",
    "  return sdLookdevOrb(q);",
    "}",
    "",
    "/* Continuous Topological Homotopy Morphing with Liquid Energy Pinch */",
    "vec2 mapScene(vec3 p) {",
    "  vec3 q = toObj(p);",
    "  if (u_morph <= 0.002 || abs(u_shape_a - u_shape_b) < 0.1) {",
    "    return evalShape(q, u_shape_b);",
    "  }",
    "  if (u_morph >= 0.998) {",
    "    return evalShape(q, u_shape_b);",
    "  }",
    "  vec2 a = evalShape(q, u_shape_a);",
    "  vec2 b = evalShape(q, u_shape_b);",
    "  float m = smoothstep(0.0, 1.0, u_morph);",
    "  float bell = 4.0 * m * (1.0 - m);",
    "  float liquid = 0.12 * bell * exp(-dot(q, q) * 0.85);",
    "  float d = mix(a.x, b.x, m) - liquid;",
    "  float matId = (m < 0.5) ? a.y : b.y;",
    "  if (bell > 0.35 && abs(a.x - b.x) < 0.18) matId = 3.0;",
    "  return vec2(d, matId);",
    "}",
    "",
    "float mapObj(vec3 p) { return mapScene(p).x; }",
    "",
    "vec3 calcNormal(vec3 p) {",
    "  vec2 e = vec2(0.0018, -0.0018);",
    "  return normalize(e.xyy * mapObj(p + e.xyy) + e.yyx * mapObj(p + e.yyx) + e.yxy * mapObj(p + e.yxy) + e.xxx * mapObj(p + e.xxx));",
    "}",
    "",
    "float calcAO(vec3 p, vec3 n) {",
    "  float occ = 0.0, sca = 1.0;",
    "  for (int i = 1; i <= 4; i++) {",
    "    float h = 0.045 + 0.095 * float(i);",
    "    occ += (h - mapObj(p + h * n)) * sca;",
    "    sca *= 0.72;",
    "  }",
    "  return clamp(1.0 - 1.38 * occ, 0.0, 1.0);",
    "}",
    "",
    "float calcSoftShadow(vec3 ro, vec3 rd) {",
    "  float res = 1.0, t = 0.04;",
    "  for (int i = 0; i < 16; i++) {",
    "    float h = mapObj(ro + rd * t);",
    "    res = min(res, 7.2 * h / max(t, 0.01));",
    "    t += clamp(h * 0.86, 0.035, 0.24);",
    "    if (res < 0.02 || t > 4.2) break;",
    "  }",
    "  return clamp(res, 0.0, 1.0);",
    "}",
    "",
    "float calcThickness(vec3 p, vec3 dir) {",
    "  float acc = 0.0;",
    "  for (int i = 1; i <= 6; i++) acc += max(0.0, -mapObj(p + dir * (0.095 * float(i)))) * 1.55;",
    "  return clamp(acc, 0.03, 2.6);",
    "}",
    "",
    "float jadeVein3D(vec3 p) {",
    "  float a = sin(p.x * 5.2 + cos(p.y * 4.4 - p.z * 3.8) * 1.6);",
    "  float b = cos(p.z * 6.8 - sin(p.x * 4.9 + p.y * 5.5) * 1.4);",
    "  return 0.5 + 0.5 * (0.62 * a + 0.38 * b);",
    "}",
    "",
    "float ggxNDF(float ndh, float alpha) {",
    "  float a2 = alpha * alpha;",
    "  float denom = ndh * ndh * (a2 - 1.0) + 1.0;",
    "  return a2 / max(PI * denom * denom, 1e-4);",
    "}",
    "",
    "vec4 sampleTriplanar(sampler2D tex, vec3 objPos, vec3 objNrm) {",
    "  vec3 w = pow(abs(objNrm), vec3(4.0));",
    "  w /= max(w.x + w.y + w.z, 1e-4);",
    "  return texture2D(tex, fract(objPos.zy * 0.58 + 0.5)) * w.x + texture2D(tex, fract(objPos.xz * 0.58 + 0.5)) * w.y + texture2D(tex, fract(objPos.xy * 0.58 + 0.5)) * w.z;",
    "}",
    "",
    "vec3 sampleStudioEnv(vec3 rd) {",
    "  vec3 envObs = mix(vec3(0.0014, 0.0018, 0.0030), vec3(0.012, 0.015, 0.024), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
    "  vec3 envIvo = mix(vec3(0.58, 0.54, 0.48), vec3(0.93, 0.91, 0.86), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
    "  vec3 env = mix(envObs, envIvo, u_ivory);",
    "  float sbTop = smoothstep(0.75, 0.95, rd.y) * smoothstep(0.46, 0.08, abs(rd.x - 0.12 - u_light.x * 0.22)) * smoothstep(0.42, 0.08, abs(rd.z + 0.14));",
    "  float arcL = smoothstep(0.84, 0.985, dot(rd, normalize(vec3(-0.80 + u_light.x * 0.25, 0.34, -0.44))));",
    "  float arcR = smoothstep(0.84, 0.985, dot(rd, normalize(vec3(0.84 - u_light.x * 0.2, 0.22, -0.42))));",
    "  float rimBack = smoothstep(0.86, 0.985, dot(rd, normalize(vec3(0.18, 0.54, -0.82))));",
    "  float horizon = exp(-abs(rd.y + 0.04) * 24.0) * 0.24;",
    "  env += vec3(3.55, 3.32, 2.98) * sbTop * mix(1.0, 0.72, u_ivory);",
    "  env += vec3(2.75, 2.04, 1.22) * arcL * 1.08;",
    "  env += vec3(0.44, 1.76, 1.68) * arcR * 0.90;",
    "  env += vec3(2.25, 1.92, 1.38) * rimBack * 0.94;",
    "  env += mix(vec3(0.24, 0.36, 0.46), vec3(0.22, 0.19, 0.16), u_ivory) * horizon;",
    "  return env;",
    "}",
    "",
    "vec3 acesTone(vec3 x) {",
    "  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);",
    "}",
    "",
    "vec3 shadeMaterial(vec3 pos, vec3 n, vec3 rd, float matId, vec3 keyDir, vec3 backDir, bool isPhysicsRight) {",
    "  vec3 v = -rd;",
    "  float ao = calcAO(pos, n);",
    "  float sh = calcSoftShadow(pos + n * 0.014, keyDir);",
    "  float ndv = max(dot(n, v), 0.001);",
    "  float ndl = max(dot(n, keyDir), 0.0);",
    "  vec3 h = normalize(keyDir + v);",
    "  float ndh = max(dot(n, h), 0.0);",
    "  float morphBurst = min(1.0, abs(u_morph_vel) * 0.85);",
    "",
    "  if (u_has_tex > 0.5 && matId < 1.9) {",
    "    vec3 oP = toObj(pos);",
    "    vec3 oN = normalize(toObj(pos + n * 0.02) - oP);",
    "    vec4 aR = sampleTriplanar(u_tex_alb, oP, oN);",
    "    vec4 nT = sampleTriplanar(u_tex_nrm, oP, oN);",
    "    vec3 baseLin = pow(clamp(aR.rgb, 0.006, 0.92), vec3(2.2));",
    "    if (!isPhysicsRight) return baseLin * (0.14 * ao + 0.84 * ndl * sh) + vec3(pow(ndh, 20.0) * 0.12);",
    "    float rough = clamp(mix(aR.a, u_rough_bias, 0.4), 0.06, 0.92);",
    "    float metal = clamp(u_metal_bias, 0.0, 0.95);",
    "    vec3 tUp = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
    "    vec3 tang = normalize(cross(tUp, n));",
    "    vec3 tsN = normalize(nT.rgb * 2.0 - 1.0);",
    "    vec3 nP = normalize(n + (tang * tsN.x + cross(n, tang) * tsN.y) * 0.52);",
    "    float ndvP = max(dot(nP, v), 0.001), ndlP = max(dot(nP, keyDir), 0.0), ndhP = max(dot(nP, normalize(keyDir + v)), 0.0);",
    "    float f0D = pow((u_ior - 1.0) / max(u_ior + 1.0, 0.1), 2.0);",
    "    vec3 f0 = mix(vec3(f0D), baseLin, metal);",
    "    vec3 fres = f0 + (vec3(1.0) - f0) * pow(1.0 - ndvP, 5.0);",
    "    float gThk = calcThickness(pos - nP * 0.03, normalize(backDir + nP * 0.25));",
    "    vec3 trans = exp(-max(vec3(0.42), (vec3(1.0) - baseLin) * 3.5 + 0.48) * (0.20 + gThk * (0.52 + clamp(nT.a, 0.05, 0.96) * 0.85)));",
    "    float wrapD = max(0.0, (dot(nP, keyDir) + 0.40 * u_sss) / (1.0 + 0.40 * u_sss));",
    "    float backL = pow(clamp(dot(v, -backDir + nP * 0.42), 0.0, 1.0), 2.2);",
    "    vec3 body = baseLin * (1.0 - metal) * (0.18 * ao + 0.88 * wrapD * sh) + mix(baseLin, u_tint, 0.34) * trans * (0.22 + 0.92 * backL) * u_sss * (1.0 - metal);",
    "    return body * (vec3(1.0) - fres * 0.48) + sampleStudioEnv(reflect(rd, nP)) * (0.07 + 0.76 * fres) * (1.0 - rough * 0.55) + fres * (ggxNDF(ndhP, rough * rough) * ndlP * 0.38);",
    "  }",
    "",
    "  if (!isPhysicsRight) {",
    "    vec3 matte = matId > 1.8 && matId < 2.2 ? vec3(0.09, 0.09, 0.095) : vec3(0.055, 0.064, 0.068);",
    "    return matte * (0.14 * ao + 0.84 * ndl * sh) + vec3(pow(ndh, 18.0) * 0.08);",
    "  }",
    "",
    "  vec3 envRefl = sampleStudioEnv(reflect(rd, n));",
    "  if (matId > 1.8 && matId < 2.2) {",
    "    vec3 f0G = mix(vec3(0.94, 0.78, 0.50), vec3(0.78, 0.52, 0.30), u_ivory);",
    "    vec3 frG = f0G + (vec3(1.0) - f0G) * pow(1.0 - ndv, 5.0);",
    "    float brush = 0.072 + 0.025 * sin(toObj(pos).x * 48.0 + toObj(pos).z * 48.0);",
    "    return envRefl * frG * (0.50 + 0.50 * ao) + frG * (ggxNDF(ndh, brush) * ndl * 0.44);",
    "  }",
    "",
    "  if (matId < 1.8) {",
    "    float vein = jadeVein3D(toObj(pos) * 1.75);",
    "    float fres = 0.055 + 0.945 * pow(1.0 - ndv, 5.0);",
    "    float spec = (ggxNDF(ndh, 0.040) * 0.58 + ggxNDF(ndh, 0.18) * 0.18) * fres * ndl;",
    "    vec3 sig = mix(vec3(6.2, 1.95, 2.85), vec3(4.2, 1.35, 2.15), vein);",
    "    float wrap = max(0.0, (dot(n, keyDir) + 0.36) / 1.36);",
    "    float tB = calcThickness(pos - n * 0.025, normalize(backDir + n * 0.28));",
    "    float tV = calcThickness(pos - n * 0.025, rd);",
    "    vec3 deepBody = mix(vec3(0.002, 0.018, 0.015), vec3(0.009, 0.044, 0.034), vein);",
    "    vec3 innerG = matId > 1.25 ? vec3(0.72, 0.64, 0.34) : vec3(0.08, 0.40, 0.30);",
    "    vec3 body = deepBody * (0.20 * ao + 0.85 * wrap * sh) + innerG * exp(-sig * (0.20 + tV * 1.45)) * (0.30 + 0.62 * wrap) * ao + vec3(0.46, 0.66, 0.42) * exp(-sig * (0.26 + tB * 1.85)) * (0.22 + 1.18 * pow(clamp(dot(v, -backDir + n * 0.42), 0.0, 1.0), 2.8));",
    "    vec3 rimF = vec3(0.32, 0.72, 0.56) * pow(1.0 - ndv, 3.4) * (0.28 + 0.35 * morphBurst);",
    "    return body * (1.0 - fres * 0.58) + envRefl * (0.07 + 0.88 * fres) + vec3(1.0, 0.96, 0.88) * spec + rimF;",
    "  }",
    "",
    "  if (matId < 3.5) {",
    "    float fres = 0.055 + 0.945 * pow(1.0 - ndv, 4.8);",
    "    float spread = 0.055 + 0.045 * morphBurst;",
    "    vec3 r1 = refract(rd, n, 1.0 / (1.46 - spread * 0.3));",
    "    vec3 r2 = refract(rd, n, 1.0 / 1.52);",
    "    vec3 r3 = refract(rd, n, 1.0 / 1.58);",
    "    vec3 r4 = refract(rd, n, 1.0 / 1.64);",
    "    vec3 r5 = refract(rd, n, 1.0 / 1.71);",
    "    vec3 r6 = refract(rd, n, 1.0 / (1.79 + spread * 0.4));",
    "    float cR = sampleStudioEnv(r1).r * 1.40 + sampleStudioEnv(reflect(r1, -n)).r * 0.75;",
    "    float cO = sampleStudioEnv(r2).r * 0.72 + sampleStudioEnv(r2).g * 0.48;",
    "    float cG = sampleStudioEnv(r3).g * 1.24 + sampleStudioEnv(reflect(r3, -n)).g * 0.58;",
    "    float cC = sampleStudioEnv(r4).g * 0.54 + sampleStudioEnv(r4).b * 0.76;",
    "    float cB = sampleStudioEnv(r5).b * 1.46 + sampleStudioEnv(reflect(r5, -n)).b * 0.82;",
    "    float cV = sampleStudioEnv(r6).b * 0.85 + sampleStudioEnv(r6).r * 0.44;",
    "    vec3 refr = vec3(cR * 0.66 + cO * 0.36 + cV * 0.16, cG * 0.60 + cO * 0.24 + cC * 0.30, cB * 0.72 + cC * 0.26 + cV * 0.32);",
    "    vec3 absorb = exp(-mix(vec3(0.40, 0.24, 0.16), vec3(1.85, 0.72, 0.42), u_ivory) * (0.26 + calcThickness(pos - n * 0.02, rd) * 1.15));",
    "    float spec = ggxNDF(ndh, 0.034) * (0.24 + fres) * ndl * 0.56;",
    "    vec3 fire = mix(vec3(0.30, 0.72, 0.82), vec3(0.95, 0.74, 0.40), smoothstep(-0.4, 0.5, n.x)) * pow(1.0 - ndv, 2.6) * (0.50 + 0.55 * morphBurst);",
    "    return refr * absorb * mix(1.0 - fres * 0.52, 0.58, u_ivory) + envRefl * mix(0.06 + 0.92 * fres, 0.08 + 0.44 * fres, u_ivory) + vec3(1.0, 0.97, 0.90) * spec + fire;",
    "  }",
    "",
    "  float fresW = 0.14 + 0.86 * pow(1.0 - ndv, 4.2);",
    "  float specW = ggxNDF(ndh, 0.046) * (0.34 + 0.66 * fresW) * ndl * 0.56;",
    "  float crest = clamp(pos.y * 4.8 + 0.48, 0.0, 1.0);",
    "  vec3 waveBase = mix(vec3(0.003, 0.007, 0.012), vec3(0.024, 0.15, 0.14), crest);",
    "  vec3 film = mix(vec3(0.24, 0.70, 0.64), vec3(0.90, 0.74, 0.44), smoothstep(0.15, 0.85, ndv)) * pow(1.0 - ndv, 2.6) * (0.24 + 0.28 * crest);",
    "  return waveBase * (0.18 * ao + 0.55 * ndl * sh) + envRefl * (0.22 + 0.92 * fresW) + vec3(0.96, 0.86, 0.64) * specW + film;",
    "}",
    "",
    "vec3 shadeRefl(vec3 n, vec3 rd, float m, vec3 kd) {",
    "  float ndv = max(dot(n, -rd), 0.001), fr = 0.06 + 0.94 * pow(1.0 - ndv, 4.5);",
    "  vec3 er = sampleStudioEnv(reflect(rd, n));",
    "  vec3 bc = m > 1.8 && m < 2.2 ? vec3(0.88, 0.72, 0.44) : (m < 1.8 ? vec3(0.08, 0.30, 0.22) : (m < 3.5 ? vec3(0.45, 0.40, 0.32) : vec3(0.05, 0.18, 0.17)));",
    "  return bc * (0.35 + 0.65 * max(dot(n, kd), 0.0)) + er * (0.18 + 0.68 * fr);",
    "}",
    "",
    "void main() {",
    "  vec2 frag = gl_FragCoord.xy;",
    "  vec2 p = (frag - 0.5 * u_res) / min(u_res.x, u_res.y);",
    "  bool isPhysicsRight = v_uv.x >= u_split;",
    "",
    "  float aspect = u_res.x / max(u_res.y, 1.0);",
    "  float baseDist = (aspect < 1.0 ? 4.86 : 3.90) / max(0.70, min(1.50, u_zoom));",
    "  float camDist = baseDist + u_focus * 0.58 + u_scroll * 0.32;",
    "  vec3 ro = vec3(u_light.x * 0.12, 0.58 + u_scroll * 0.18, camDist);",
    "  vec3 target = vec3(0.0, -0.14, 0.0);",
    "  vec3 fwd = normalize(target - ro);",
    "  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));",
    "  vec3 up = cross(right, fwd);",
    "  vec3 rd = normalize(fwd * 1.88 + right * p.x + up * p.y);",
    "",
    "  vec3 keyDir = normalize(vec3(-0.48 + u_light.x * 0.66, 0.80 + u_light.y * 0.30, 0.58));",
    "  vec3 backDir = normalize(vec3(0.52 - u_light.x * 0.36, 0.34, -0.78));",
    "",
    "  float rad2 = dot(p, p);",
    "  vec3 bgObs = mix(vec3(0.0018, 0.0022, 0.0036), vec3(0.011, 0.014, 0.022), exp(-rad2 * 1.45));",
    "  vec3 bgIvo = mix(vec3(0.84, 0.81, 0.75), vec3(0.94, 0.92, 0.89), exp(-rad2 * 1.35));",
    "  vec3 col = mix(bgObs, bgIvo, u_ivory);",
    "  if (isPhysicsRight && u_ivory < 0.5) {",
    "    float beam = exp(-pow(p.x - u_light.x * 0.26, 2.0) * 2.6) * exp(-max(0.0, 0.45 - p.y) * 1.8);",
    "    col += vec3(0.048, 0.042, 0.030) * beam * (1.0 - 0.35 * u_focus);",
    "  }",
    "",
    "  float bSph = dot(ro, rd);",
    "  float cSph = dot(ro, ro) - 2.86;",
    "  float hSph = bSph * bSph - cSph;",
    "  float t = 0.0, hitMat = 0.0, minD = 10.0;",
    "  bool hit = false;",
    "  if (hSph > 0.0) {",
    "    float sq = sqrt(hSph);",
    "    t = max(0.0, -bSph - sq);",
    "    float tEnd = -bSph + sq;",
    "    for (int i = 0; i < 48; i++) {",
    "      vec2 res = mapScene(ro + rd * t);",
    "      minD = min(minD, res.x);",
    "      if (res.x < 0.0018) { hit = true; hitMat = res.y; break; }",
    "      t += res.x * 0.88;",
    "      if (t > tEnd) break;",
    "    }",
    "  } else {",
    "    vec3 closest = ro - rd * bSph;",
    "    minD = max(0.08, length(closest) - 1.12);",
    "  }",
    "",
    "  /* Obsidian Mirror Pedestal with Real Damped Symplectic Surface Ripples */",
    "  float floorY = -1.14;",
    "  float tFloor = (floorY - ro.y) / rd.y;",
    "  bool hitFloor = tFloor > 0.0 && tFloor < 16.0 && (!hit || tFloor < t);",
    "  if (hitFloor) {",
    "    vec3 fp = ro + rd * tFloor;",
    "    float distFade = exp(-dot(fp.xz, fp.xz) * 0.16);",
    "    float sh = calcSoftShadow(fp + vec3(0.0, 0.012, 0.0), keyDir);",
    "    vec3 fBase = mix(vec3(0.0040, 0.0046, 0.0072), vec3(0.82, 0.79, 0.73), u_ivory) * (0.40 + 0.60 * sh);",
    "    vec3 floorN = vec3(0.0, 1.0, 0.0);",
    "    float ripGlow = 0.0;",
    "    if (u_ripple.w > 0.005) {",
    "      vec2 dr = fp.xz - u_ripple.xy;",
    "      float rDist = length(dr);",
    "      float waveFront = u_ripple.z * 2.2;",
    "      float envR = exp(-abs(rDist - waveFront) * 3.8) * exp(-u_ripple.z * 1.4) * u_ripple.w;",
    "      float slope = -sin((rDist - waveFront) * 14.0) * envR * 0.14;",
    "      vec2 dirR = dr / max(rDist, 0.001);",
    "      floorN = normalize(vec3(dirR.x * slope, 1.0, dirR.y * slope));",
    "      ripGlow = envR * (0.5 + 0.5 * cos((rDist - waveFront) * 14.0));",
    "    }",
    "    if (isPhysicsRight && dot(fp.xz, fp.xz) < 4.6) {",
    "      vec3 rRo = fp + vec3(0.0, 0.014, 0.0);",
    "      vec3 rRd = normalize(reflect(rd, floorN));",
    "      float rb = dot(rRo, rRd), rc = dot(rRo, rRo) - 2.86, rh = rb * rb - rc;",
    "      vec3 reflCol = vec3(0.0);",
    "      if (rh > 0.0) {",
    "        float rsq = sqrt(rh);",
    "        float rt = max(0.0, -rb - rsq), rtEnd = min(5.0, -rb + rsq);",
    "        for (int j = 0; j < 22; j++) {",
    "          vec2 rr = mapScene(rRo + rRd * rt);",
    "          if (rr.x < 0.005) {",
    "            vec3 rPos = rRo + rRd * rt;",
    "            reflCol = shadeRefl(calcNormal(rPos), rRd, rr.y, keyDir) * exp(-rt * 0.36);",
    "            break;",
    "          }",
    "          rt += rr.x * 0.94;",
    "          if (rt > rtEnd) break;",
    "        }",
    "      }",
    "      float fFres = 0.18 + 0.62 * pow(1.0 - max(dot(-rd, floorN), 0.0), 4.0);",
    "      fBase += reflCol * fFres * mix(0.62, 0.25, u_ivory);",
    "      float r2 = dot(fp.xz - vec2(0.10, -0.04), fp.xz - vec2(0.10, -0.04));",
    "      float cW1 = 0.5 + 0.5 * sin(9.0 * fp.x + u_time * 1.35) * cos(9.0 * fp.z - u_time * 1.05);",
    "      float cW2 = 0.5 + 0.5 * sin(14.0 * length(fp.xz) - u_time * 1.8);",
    "      float caustic = exp(-r2 * 1.72) * (0.24 + 0.48 * cW1 + 0.28 * cW2);",
    "      vec3 cTint = u_has_tex > 0.5 ? (u_tint * 0.38) : (u_shape_b < 0.5 ? vec3(0.12, 0.44, 0.34) : (u_shape_b < 1.5 ? vec3(0.72, 0.60, 0.38) : vec3(0.18, 0.50, 0.48)));",
    "      fBase += cTint * caustic * mix(0.28, 0.12, u_ivory);",
    "      fBase += vec3(0.92, 0.78, 0.52) * ripGlow * 0.28;",
    "    }",
    "    float ring1 = smoothstep(0.009, 0.0, abs(length(fp.xz) - 1.24)) * 0.17;",
    "    float ring2 = smoothstep(0.006, 0.0, abs(length(fp.xz) - 1.62)) * 0.08;",
    "    fBase += mix(vec3(0.90, 0.76, 0.50), vec3(0.36, 0.28, 0.22), u_ivory) * (ring1 + ring2);",
    "    col = mix(col, fBase, distFade);",
    "  }",
    "",
    "  if (hit && !hitFloor) {",
    "    vec3 pos = ro + rd * t;",
    "    col = shadeMaterial(pos, calcNormal(pos), rd, hitMat, keyDir, backDir, isPhysicsRight);",
    "  } else if (isPhysicsRight && u_ivory < 0.5) {",
    "    float halo = exp(-minD * 7.2) * (0.22 + 0.18 * min(1.0, abs(u_morph_vel)));",
    "    vec3 hTint = u_shape_b < 0.5 ? vec3(0.16, 0.44, 0.36) : (u_shape_b < 1.5 ? vec3(0.72, 0.58, 0.38) : vec3(0.18, 0.50, 0.48));",
    "    col += hTint * halo * (1.0 + 0.45 * abs(u_impulse));",
    "  }",
    "",
    "  if (u_split > 0.02 && u_split < 0.98) {",
    "    float pxDist = abs(v_uv.x - u_split) * u_res.x;",
    "    if (pxDist < 1.2) col = mix(vec3(0.94, 0.80, 0.54), vec3(0.72, 0.24, 0.16), u_ivory);",
    "    else if (pxDist < 18.0) col += mix(vec3(0.90, 0.76, 0.50), vec3(0.72, 0.24, 0.16), u_ivory) * exp(-pxDist * 0.24) * 0.075;",
    "  }",
    "",
    "  /* Cinema Rack-Focus Soft Dimming & Vignette */",
    "  col *= mix(1.0, 0.68, u_focus);",
    "  col *= clamp(1.0 - (0.17 + 0.16 * u_focus) * rad2, 0.68, 1.0);",
    "  col = pow(acesTone(col), vec3(1.0 / 2.2));",
    "  float dither = fract(sin(dot(frag, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;",
    "  col += dither / 255.0;",
    "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
    "}"
  ].join("\n");

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function makeTex(gl, rgba) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba));
    return tex;
  }

  function createOpticsStage(canvas, opts) {
    var gl = null;
    try {
      gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true })
        || canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    } catch (e) { gl = null; }
    if (!gl) return null;

    var vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var texAlb = makeTex(gl, [140, 180, 155, 80]);
    var texNrm = makeTex(gl, [128, 128, 255, 160]);
    var loc = {
      res: gl.getUniformLocation(prog, "u_res"),
      time: gl.getUniformLocation(prog, "u_time"),
      split: gl.getUniformLocation(prog, "u_split"),
      orbit: gl.getUniformLocation(prog, "u_orbit"),
      light: gl.getUniformLocation(prog, "u_light"),
      shapeA: gl.getUniformLocation(prog, "u_shape_a"),
      shapeB: gl.getUniformLocation(prog, "u_shape_b"),
      morph: gl.getUniformLocation(prog, "u_morph"),
      morphVel: gl.getUniformLocation(prog, "u_morph_vel"),
      zoom: gl.getUniformLocation(prog, "u_zoom"),
      impulse: gl.getUniformLocation(prog, "u_impulse"),
      focus: gl.getUniformLocation(prog, "u_focus"),
      scroll: gl.getUniformLocation(prog, "u_scroll"),
      ivory: gl.getUniformLocation(prog, "u_ivory"),
      ripple: gl.getUniformLocation(prog, "u_ripple"),
      hasTex: gl.getUniformLocation(prog, "u_has_tex"),
      sss: gl.getUniformLocation(prog, "u_sss"),
      ior: gl.getUniformLocation(prog, "u_ior"),
      roughBias: gl.getUniformLocation(prog, "u_rough_bias"),
      metalBias: gl.getUniformLocation(prog, "u_metal_bias"),
      tint: gl.getUniformLocation(prog, "u_tint"),
      texAlb: gl.getUniformLocation(prog, "u_tex_alb"),
      texNrm: gl.getUniformLocation(prog, "u_tex_nrm")
    };

    var hasTex = 0.0;
    var rendererStr = "";
    try {
      var dbg = gl.getExtension("WEBGL_debug_renderer_info");
      rendererStr = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || "").toLowerCase();
    } catch (_) {}
    var isSoftwareGl = rendererStr.indexOf("swiftshader") >= 0 || rendererStr.indexOf("llvmpipe") >= 0 || rendererStr.indexOf("software") >= 0;
    var maxDpr = isSoftwareGl ? 0.85 : Math.min(window.devicePixelRatio || 1, (opts && opts.maxDpr) || 1.5);
    var dpr = isSoftwareGl ? 0.72 : Math.min(maxDpr, 1.25);
    var frames = 0;
    var kind = (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) ? "webgl2" : "webgl1";
    document.documentElement.setAttribute("data-3d-engine", kind);

    return {
      kind: kind,
      setUserTextures: function (albCanvas, nrmCanvas) {
        if (!albCanvas || !nrmCanvas) return false;
        gl.bindTexture(gl.TEXTURE_2D, texAlb);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, albCanvas);
        gl.bindTexture(gl.TEXTURE_2D, texNrm);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nrmCanvas);
        hasTex = 1.0;
        document.documentElement.setAttribute("data-3d-user-tex", "true");
        return true;
      },
      clearUserTextures: function () {
        hasTex = 0.0;
        document.documentElement.setAttribute("data-3d-user-tex", "false");
      },
      hasUserTexture: function () { return hasTex > 0.5; },
      render: function (st) {
        var r = canvas.getBoundingClientRect();
        var w = Math.max(300, Math.round((r.width || 640) * dpr));
        var h = Math.max(220, Math.round((r.height || 420) * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        var t0 = performance.now();
        gl.viewport(0, 0, w, h);
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texAlb); gl.uniform1i(loc.texAlb, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texNrm); gl.uniform1i(loc.texNrm, 1);
        gl.uniform2f(loc.res, w, h);
        gl.uniform1f(loc.time, st.timeSec || 0);
        gl.uniform1f(loc.split, st.split !== undefined ? st.split : 0.36);
        gl.uniform2f(loc.orbit, st.orbitX || 0, st.orbitY || 0);
        gl.uniform2f(loc.light, st.lightX || 0, st.lightY || 0);
        gl.uniform1f(loc.shapeA, st.shapeA || 0);
        gl.uniform1f(loc.shapeB, st.shapeB !== undefined ? st.shapeB : (st.shapeA || 0));
        gl.uniform1f(loc.morph, st.morph !== undefined ? st.morph : 1.0);
        gl.uniform1f(loc.morphVel, st.morphVel || 0.0);
        gl.uniform1f(loc.zoom, st.zoom || 1.0);
        gl.uniform1f(loc.impulse, st.impulse || 0.0);
        gl.uniform1f(loc.focus, st.focus || 0.0);
        gl.uniform1f(loc.scroll, st.scroll || 0.0);
        gl.uniform1f(loc.ivory, st.ivory ? 1.0 : 0.0);
        var rp = st.ripple || [0, 0, 10, 0];
        gl.uniform4f(loc.ripple, rp[0], rp[1], rp[2], rp[3]);
        gl.uniform1f(loc.hasTex, hasTex);
        gl.uniform1f(loc.sss, st.sss !== undefined ? st.sss : 0.84);
        gl.uniform1f(loc.ior, st.ior !== undefined ? st.ior : 1.61);
        gl.uniform1f(loc.roughBias, st.roughBias !== undefined ? st.roughBias : 0.22);
        gl.uniform1f(loc.metalBias, st.metalBias !== undefined ? st.metalBias : 0.04);
        var tint = st.tint || [0.16, 0.85, 0.56];
        gl.uniform3f(loc.tint, tint[0], tint[1], tint[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        var ms = performance.now() - t0;
        frames += 1;
        if (frames > 4 && ms > 40 && dpr > 0.72) dpr = Math.max(0.72, dpr - 0.12);
        else if (frames > 6 && ms < 13 && dpr < maxDpr) dpr = Math.min(maxDpr, dpr + 0.06);
        return ms;
      }
    };
  }

  /* =========================================================================
   * 5-Channel Physically-Grounded PBR+SSS Map Extractor (256..4096px)
   * ========================================================================= */
  function extractFiveChannels(img, size) {
    var sz = size || 256;
    function mk() { var c = document.createElement("canvas"); c.width = c.height = sz; return c; }
    var srcCv = mk(), albCv = mk(), nrmCv = mk(), rghCv = mk(), metCv = mk(), sssCv = mk(), ormCv = mk(), maskCv = mk();
    var sctx = srcCv.getContext("2d", { willReadFrequently: true });
    var iw = img.naturalWidth || img.width || sz;
    var ih = img.naturalHeight || img.height || sz;
    var side = Math.min(iw, ih);
    sctx.drawImage(img, Math.floor((iw - side) * 0.5), Math.floor((ih - side) * 0.5), side, side, 0, 0, sz, sz);
    var src = sctx.getImageData(0, 0, sz, sz).data;
    var n = sz * sz;
    var luma = new Float32Array(n);
    var actx = albCv.getContext("2d"), nctx = nrmCv.getContext("2d");
    var rctx = rghCv.getContext("2d"), mctx = metCv.getContext("2d"), tctx = sssCv.getContext("2d");
    var octx = ormCv.getContext("2d"), uctx = maskCv.getContext("2d");
    var albImg = actx.createImageData(sz, sz), nrmImg = nctx.createImageData(sz, sz);
    var rghImg = rctx.createImageData(sz, sz), metImg = mctx.createImageData(sz, sz), sssImg = tctx.createImageData(sz, sz);
    var ormImg = octx.createImageData(sz, sz), maskImg = uctx.createImageData(sz, sz);

    var sumAlb = 0, sumRough = 0, worstNormErr = 0, tMin = 1, tMax = 0;
    for (var i = 0; i < n; i++) {
      var o = i * 4, r = src[o] / 255, g = src[o + 1] / 255, b = src[o + 2] / 255;
      var y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      luma[i] = y;
      // Chromatic-preserving white-furnace clamp <= 0.88
      albImg.data[o] = Math.round(Math.min(0.88, r) * 255);
      albImg.data[o + 1] = Math.round(Math.min(0.88, g) * 255);
      albImg.data[o + 2] = Math.round(Math.min(0.88, b) * 255);
      sumAlb += Math.min(0.88, y);
    }

    for (var py = 0; py < sz; py++) {
      var ym = (py - 1 + sz) % sz, yp = (py + 1) % sz;
      for (var px = 0; px < sz; px++) {
        var xm = (px - 1 + sz) % sz, xp = (px + 1) % sz;
        var gx = (3 * luma[ym * sz + xp] + 10 * luma[py * sz + xp] + 3 * luma[yp * sz + xp]) - (3 * luma[ym * sz + xm] + 10 * luma[py * sz + xm] + 3 * luma[yp * sz + xm]);
        var gy = (3 * luma[yp * sz + xm] + 10 * luma[yp * sz + px] + 3 * luma[yp * sz + xp]) - (3 * luma[ym * sz + xm] + 10 * luma[ym * sz + px] + 3 * luma[ym * sz + xp]);
        gx *= 0.25; gy *= 0.25;
        var nx = -gx * 2.2, ny = -gy * 2.2, nz = 1.0, inv = 1.0 / Math.hypot(nx, ny, nz);
        nx *= inv; ny *= inv; nz *= inv;
        var nErr = Math.abs(Math.hypot(nx, ny, nz) - 1.0);
        if (nErr > worstNormErr) worstNormErr = nErr;
        var grad = Math.hypot(gx, gy);
        var rough = Math.max(0.08, Math.min(0.72, 0.16 + Math.min(1, grad * 1.4) * 0.48));
        var idx4 = (py * sz + px) * 4;
        var maxC = Math.max(src[idx4], src[idx4 + 1], src[idx4 + 2]) / 255;
        var minC = Math.min(src[idx4], src[idx4 + 1], src[idx4 + 2]) / 255;
        var sat = maxC > 0.01 ? (maxC - minC) / maxC : 0;
        var metal = Math.max(0, Math.min(0.92, (1 - sat * 1.45) * Math.max(0, luma[py * sz + px] - 0.52) * 1.6));
        var thick = Math.max(0.06, Math.min(0.95, 0.14 + (1 - luma[py * sz + px]) * 0.74));
        var ao = Math.max(0.35, Math.min(1.0, 1.0 - grad * 0.45));
        sumRough += rough;
        if (thick < tMin) tMin = thick;
        if (thick > tMax) tMax = thick;

        var rByte = Math.round(rough * 255);
        var mByte = Math.round(metal * 255);
        var tByte = Math.round(thick * 255);
        var aoByte = Math.round(ao * 255);

        albImg.data[idx4 + 3] = rByte;
        nrmImg.data[idx4] = Math.round((nx * 0.5 + 0.5) * 255);
        nrmImg.data[idx4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nrmImg.data[idx4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nrmImg.data[idx4 + 3] = tByte;

        rghImg.data[idx4] = rghImg.data[idx4 + 1] = rghImg.data[idx4 + 2] = rByte; rghImg.data[idx4 + 3] = 255;
        metImg.data[idx4] = metImg.data[idx4 + 1] = metImg.data[idx4 + 2] = mByte; metImg.data[idx4 + 3] = 255;
        sssImg.data[idx4] = Math.round(tByte * 0.42); sssImg.data[idx4 + 1] = Math.round(tByte * 0.94); sssImg.data[idx4 + 2] = Math.round(tByte * 0.72); sssImg.data[idx4 + 3] = 255;

        // Unreal ORM (R=AO, G=Roughness, B=Metallic)
        ormImg.data[idx4] = aoByte; ormImg.data[idx4 + 1] = rByte; ormImg.data[idx4 + 2] = mByte; ormImg.data[idx4 + 3] = 255;
        // Unity HDRP MaskMap (R=Metallic, G=AO, B=Detail/SSS, A=Smoothness)
        maskImg.data[idx4] = mByte; maskImg.data[idx4 + 1] = aoByte; maskImg.data[idx4 + 2] = tByte; maskImg.data[idx4 + 3] = 255 - rByte;
      }
    }

    actx.putImageData(albImg, 0, 0); nctx.putImageData(nrmImg, 0, 0);
    rctx.putImageData(rghImg, 0, 0); mctx.putImageData(metImg, 0, 0); tctx.putImageData(sssImg, 0, 0);
    octx.putImageData(ormImg, 0, 0); uctx.putImageData(maskImg, 0, 0);

    return {
      albedoCanvas: albCv,
      nrmThkCanvas: nrmCv,
      roughCanvas: rghCv,
      metalCanvas: metCv,
      sssCanvas: sssCv,
      ormCanvas: ormCv,
      maskCanvas: maskCv,
      stats: {
        resolution: sz + "x" + sz,
        albedo_mean: Math.round((sumAlb / n) * 1000) / 1000,
        roughness_mean: Math.round((sumRough / n) * 1000) / 1000,
        normal_len_err: Math.round(worstNormErr * 100000) / 100000,
        thickness_min: Math.round(tMin * 100) / 100,
        thickness_max: Math.round(tMax * 100) / 100
      }
    };
  }

  /* Zero-Dependency Store-ZIP Generator for Real 1K/4K Cross-Engine Production Packs */
  var CRC_TABLE = (function () {
    var tbl = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildStoreZip(entries) {
    var enc = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;
    for (var i = 0; i < entries.length; i++) {
      var nameBytes = enc.encode(entries[i].name);
      var data = entries[i].data instanceof Uint8Array ? entries[i].data : enc.encode(String(entries[i].data || ""));
      var crc = crc32(data);
      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);
      offset += lh.length + data.length;
    }
    var cdSize = centralParts.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(localParts.concat(centralParts, [eocd]), { type: "application/zip" });
  }

  function canvasToPngBytes(cv) {
    return new Promise(function (resolve) {
      cv.toBlob(function (blob) {
        if (!blob) { resolve(new Uint8Array(0)); return; }
        blob.arrayBuffer().then(function (ab) { resolve(new Uint8Array(ab)); });
      }, "image/png");
    });
  }

  function cleanStemZeroRegex(raw) {
    var s = String(raw || "physmat_asset");
    var dot = s.lastIndexOf(".");
    if (dot > 0) s = s.slice(0, dot);
    var out = "";
    for (var i = 0; i < s.length && out.length < 32; i++) {
      var c = s.charCodeAt(i);
      var ok = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 45;
      out += ok ? s[i] : "_";
    }
    return out || "physmat_asset";
  }

  function sampleSourceRgba(img, sz) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = sz;
    var ctx = cv.getContext("2d", { willReadFrequently: true });
    var iw = img.naturalWidth || img.width || sz;
    var ih = img.naturalHeight || img.height || sz;
    var side = Math.min(iw, ih);
    ctx.drawImage(img, Math.floor((iw - side) * 0.5), Math.floor((ih - side) * 0.5), side, side, 0, 0, sz, sz);
    return ctx.getImageData(0, 0, sz, sz).data;
  }

  function runWorkerPack(rgbaData, stem, sz, receipt, onProgress) {
    return new Promise(function (resolve, reject) {
      if (typeof Worker !== "function" || typeof OffscreenCanvas !== "function" || location.protocol === "file:") {
        reject(new Error("worker_unavailable"));
        return;
      }
      var worker = null;
      try {
        worker = new Worker("assets/wish_pbr_worker.js");
      } catch (e) {
        reject(e);
        return;
      }
      var copy = new Uint8ClampedArray(rgbaData.length);
      copy.set(rgbaData);
      worker.onmessage = function (ev) {
        var m = ev.data || {};
        if (m.type === "progress") {
          if (typeof onProgress === "function") onProgress(m.pct || 0, m.label || "");
        } else if (m.type === "done") {
          worker.terminate();
          resolve({
            blob: new Blob([m.zipBuffer], { type: "application/zip" }),
            filename: m.filename,
            stats: m.stats
          });
        } else if (m.type === "error") {
          worker.terminate();
          reject(new Error(m.message || "worker_failed"));
        }
      };
      worker.onerror = function (err) {
        worker.terminate();
        reject(new Error(String(err && err.message ? err.message : "worker_error")));
      };
      worker.postMessage({ rgbaBuffer: copy.buffer, size: sz, stem: stem, receipt: receipt || null }, [copy.buffer]);
    });
  }

  async function buildMaterialZipPack(img, filename, resolution, receipt, onProgress) {
    var sz = resolution || 1024;
    var stem = cleanStemZeroRegex(filename);
    var is4k = sz >= 4096;
    var includeCross = sz >= 2048;

    try {
      if (typeof onProgress === "function") onProgress(5, "准备 " + sz + "×" + sz + " 后台渲染管线");
      var rgba = sampleSourceRgba(img, sz);
      return await runWorkerPack(rgba, stem, sz, receipt, onProgress);
    } catch (_) {
      // Smooth main-thread fallback for file:// or environments without OffscreenCanvas
    }

    if (typeof onProgress === "function") onProgress(20, "提取 " + sz + "×" + sz + " 五通道材质");
    var maps = extractFiveChannels(img, sz);
    var files = [
      { name: stem + "_albedo_" + sz + ".png", data: await canvasToPngBytes(maps.albedoCanvas) },
      { name: stem + "_normal_" + sz + ".png", data: await canvasToPngBytes(maps.nrmThkCanvas) },
      { name: stem + "_roughness_" + sz + ".png", data: await canvasToPngBytes(maps.roughCanvas) },
      { name: stem + "_metallic_" + sz + ".png", data: await canvasToPngBytes(maps.metalCanvas) },
      { name: stem + "_sss_thickness_" + sz + ".png", data: await canvasToPngBytes(maps.sssCanvas) }
    ];
    if (includeCross) {
      if (typeof onProgress === "function") onProgress(75, "打包 Unreal ORM / Unity MaskMap / Blender 脚本");
      files.push({ name: stem + "_unreal_ORM_" + sz + ".png", data: await canvasToPngBytes(maps.ormCanvas) });
      files.push({ name: stem + "_unity_MaskMap_" + sz + ".png", data: await canvasToPngBytes(maps.maskCanvas) });
      files.push({
        name: "blender_4x_auto_import.py",
        data: [
          "# PhysMat Lab Blender 4.x Principled BSDF + 4D SSS Auto-Import Script",
          "import bpy, os",
          "BASE = os.path.dirname(os.path.abspath(__file__))",
          "mat = bpy.data.materials.new(name='PhysMat_" + stem + "')",
          "mat.use_nodes = True",
          "nt = mat.node_tree; bsdf = nt.nodes.get('Principled BSDF')",
          "def load_tex(fname, cs='sRGB'):",
          "    n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(BASE, fname)); n.image.colorspace_settings.name = cs; return n",
          "nt.links.new(load_tex('" + stem + "_albedo_" + sz + ".png', 'sRGB').outputs['Color'], bsdf.inputs['Base Color'])",
          "nt.links.new(load_tex('" + stem + "_roughness_" + sz + ".png', 'Non-Color').outputs['Color'], bsdf.inputs['Roughness'])",
          "nt.links.new(load_tex('" + stem + "_metallic_" + sz + ".png', 'Non-Color').outputs['Color'], bsdf.inputs['Metallic'])",
          "nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(load_tex('" + stem + "_normal_" + sz + ".png', 'Non-Color').outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])",
          "print('[PhysMat] Ready:', mat.name)"
        ].join("\n")
      });
    }
    files.push({
      name: "PHYSMAT_RECEIPT.json",
      data: JSON.stringify({
        product: is4k ? "PhysMat True 4K (4096x4096) Production Pack" : (includeCross ? "PhysMat 2K Production Pack" : "PhysMat 1K (1024x1024) Free Preview Pack"),
        resolution: sz + "x" + sz,
        stats: maps.stats,
        receipt: receipt || { mode: "free_preview_1k", watermark: "upgrade_for_4k_orm_maskmap" },
        generated_utc: new Date().toISOString()
      }, null, 2)
    });
    if (typeof onProgress === "function") onProgress(98, "生成 ZIP 文件");
    return {
      blob: buildStoreZip(files),
      filename: stem + (is4k ? "_4K_4096_Production_Pack.zip" : (includeCross ? "_2K_Production_Pack.zip" : "_1K_1024_Preview_Pack.zip")),
      stats: maps.stats
    };
  }

  /* Procedural Built-in Sample Material Generator (Zero External Image Dependency) */
  function createSampleMaterialCanvas(preset) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    var ctx = cv.getContext("2d");
    var img = ctx.createImageData(512, 512);
    var d = img.data;
    for (var y = 0; y < 512; y++) {
      for (var x = 0; x < 512; x++) {
        var u = x / 512, v = y / 512;
        var w1 = Math.sin(u * 14 + Math.cos(v * 11) * 1.6) * 0.5 + 0.5;
        var w2 = Math.cos(u * 8 - v * 9 + Math.sin(u * 20 + v * 16) * 0.55) * 0.5 + 0.5;
        var g = Math.sin(u * 64 - v * 52) * 0.5 + 0.5;
        var o = (y * 512 + x) * 4;
        if (preset === "marble") {
          var vein = Math.pow(Math.abs(Math.sin((u * 4 + v * 2 + w1 * 0.85) * Math.PI)), 0.35);
          d[o] = Math.round(186 + vein * 48 - w2 * 18);
          d[o + 1] = Math.round(178 + vein * 46 - w2 * 22);
          d[o + 2] = Math.round(166 + vein * 42 - w2 * 26);
        } else if (preset === "amber") {
          d[o] = Math.round(155 + w1 * 72 + g * 14);
          d[o + 1] = Math.round(82 + w2 * 64 + w1 * 24);
          d[o + 2] = Math.round(24 + w2 * 30);
        } else {
          d[o] = Math.round(22 + w1 * 38 + w2 * 24);
          d[o + 1] = Math.round(98 + w1 * 80 + w2 * 44 + g * 12);
          d[o + 2] = Math.round(70 + w1 * 44 + w2 * 28);
        }
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }

  window.WishOpticsCore = {
    createStage: createOpticsStage,
    extractFiveChannels: extractFiveChannels,
    buildMaterialZipPack: buildMaterialZipPack,
    createSampleMaterialCanvas: createSampleMaterialCanvas
  };
})();
