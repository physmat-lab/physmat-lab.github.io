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
"uniform float u_shape;",
"uniform float u_zoom;",
"uniform float u_impulse;",
"uniform float u_has_tex;",
"uniform float u_sss;",
"uniform float u_ior;",
"uniform float u_rough_bias;",
"uniform float u_nrm_str;",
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
"float sdRoundedCylinder(vec3 p, float ra, float rb, float h) {",
"  vec2 d = vec2(length(p.xz) - 2.0 * ra + rb, abs(p.y) - h);",
"  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rb;",
"}",
"",
"vec3 toObj(vec3 p) {",
"  vec3 q = p;",
"  float breath = 1.0 + 0.045 * u_impulse;",
"  q /= breath;",
"  float spin = u_has_tex > 0.5 ? (u_time * 0.14) : (u_time * 0.24);",
"  q.xz = rot2(u_orbit.x + spin) * q.xz;",
"  float pitch = u_shape > 1.5 && u_shape < 2.5 ? -0.44 : 0.20;",
"  q.yz = rot2(u_orbit.y + pitch) * q.yz;",
"  return q;",
"}",
"",
"/* Sculpture 0: Precision Imperial Jade Gyroscopic Bi-Ring + Suspended Luminous Core + Gimbal Halo */",
"vec2 sdJadeRingMat(vec3 p) {",
"  vec3 q = toObj(p);",
"  /* Precision chamfered main jade torus (strictly Lipschitz <= 1, zero overstep artifacts) */",
"  vec3 qMain = q;",
"  qMain.xy = rot2(0.32 + 0.08 * sin(u_time * 0.65)) * qMain.xy;",
"  vec2 tq = vec2(length(qMain.xz) - 0.80, qMain.y);",
"  vec2 aq = abs(tq);",
"  float dBevel = max(aq.x * 0.866 + aq.y * 0.5, aq.y) - 0.165;",
"  float dJadeOuter = smin(length(tq) - 0.175, dBevel + 0.032, 0.045);",
"  /* Sculpted inner translucent jade orb with harmonic micro-facets */",
"  float hPulse = 0.018 * sin(q.x * 8.0 + u_time * 1.6) * cos(q.y * 8.0 - u_time * 1.3) * sin(q.z * 8.0) * (0.55 + abs(u_impulse) * 1.2);",
"  float dCore = length(q) - (0.34 + hPulse);",
"  float dJade = min(dJadeOuter, dCore);",
"  /* Precision brushed champagne-gold gimbal ring & micro-prisms */",
"  vec3 qGold = q;",
"  qGold.yz = rot2(1.08 + u_time * 0.19) * qGold.yz;",
"  qGold.xz = rot2(-u_time * 0.14) * qGold.xz;",
"  float dGimbal = sdTorus(qGold, vec2(1.02, 0.020));",
"  vec3 qPin = qGold;",
"  qPin.x = abs(qPin.x) - 1.02;",
"  float dPins = length(qPin) - 0.052;",
"  float dGold = min(dGimbal, dPins);",
"  if (dGold < dJade) return vec2(dGold, 2.0);",
"  return vec2(dJade, dCore < dJadeOuter ? 1.5 : 1.0);",
"}",
"",
"float sdJadeRing(vec3 p) {",
"  return sdJadeRingMat(p).x;",
"}",
"",
"/* Sculpture 1: Museum-Cut Brilliant Spectral Diamond Prism + Dual Precision Gold Vernier Rings */",
"vec2 sdPrismMat(vec3 p) {",
"  vec3 q = toObj(p);",
"  vec3 a = abs(vec3(q.x, q.y * 0.86, q.z));",
"  float dOct1 = (a.x + a.y + a.z - 1.02) * 0.57735027;",
"  vec3 r1 = vec3(rot2(0.785398) * q.xz, q.y * 0.86);",
"  vec3 b = abs(r1);",
"  float dOct2 = (b.x + b.y + b.z - 0.99) * 0.57735027;",
"  vec3 r2 = vec3(rot2(0.392699) * q.xz, q.y * 1.05);",
"  vec3 c = abs(r2);",
"  float dOct3 = (c.x + c.y + c.z - 0.98) * 0.57735027;",
"  float crown = abs(q.y) - 0.84;",
"  float dCrystal = max(max(max(dOct1, dOct2), dOct3), crown) - 0.015;",
"  vec3 qRing1 = q;",
"  qRing1.xy = rot2(0.46 - u_time * 0.14) * qRing1.xy;",
"  vec3 qRing2 = q;",
"  qRing2.yz = rot2(1.12 + u_time * 0.11) * qRing2.yz;",
"  float dGold = min(sdTorus(qRing1, vec2(1.04, 0.017)), sdTorus(qRing2, vec2(0.92, 0.012)));",
"  if (dGold < dCrystal) return vec2(dGold, 2.0);",
"  return vec2(dCrystal, 3.0);",
"}",
"",
"float sdPrism(vec3 p) {",
"  return sdPrismMat(p).x;",
"}",
"",
"/* Sculpture 2: Symplectic Hamiltonian Liquid-Chrome Lens Wave + Coaxial Levitating Gold Halos */",
"vec2 sdWaveMat(vec3 p) {",
"  vec3 q = toObj(p);",
"  float r = length(q.xz);",
"  float env = exp(-r * r * 0.72);",
"  float amp = 0.165 + 0.065 * abs(u_impulse);",
"  float h = amp * env * (cos(6.0 * r - u_time * 2.1) + 0.30 * cos(3.8 * q.x - 3.4 * q.z + u_time * 1.4));",
"  float thick = 0.015 + 0.056 * smoothstep(1.12, 0.12, r);",
"  float dWave = (length(vec2(max(0.0, r - 1.02), (q.y - h) * 1.15)) - thick) * 0.46;",
"  vec3 qH1 = q - vec3(0.0, 0.34 + 0.04 * sin(u_time * 1.6), 0.0);",
"  vec3 qH2 = q - vec3(0.0, 0.48 - 0.03 * cos(u_time * 1.3), 0.0);",
"  float dHalo = min(sdTorus(qH1, vec2(0.62, 0.015)), sdTorus(qH2, vec2(0.29, 0.012)));",
"  if (dHalo < dWave) return vec2(dHalo, 2.0);",
"  return vec2(dWave, 4.0);",
"}",
"",
"float sdWave(vec3 p) {",
"  return sdWaveMat(p).x;",
"}",
"",
"float sdLookdevSphere(vec3 p) {",
"  vec3 q = toObj(p);",
"  float dSp = length(q) - 0.84;",
"  float dGroove = abs(q.y) - 0.025;",
"  return max(dSp, -max(dGroove, 0.81 - length(q.xz)));",
"}",
"",
"float sdDrapedCloth(vec3 p) {",
"  vec3 q = toObj(p);",
"  float fold = 0.14 * sin(q.x * 3.1 + 0.6) * cos(q.z * 2.4) + 0.055 * cos(q.x * 5.6 - q.z * 4.0);",
"  float slab = (abs(q.y - fold) - 0.068) * 0.72;",
"  float box = max(abs(q.x) - 1.02, abs(q.z) - 0.90);",
"  return max(slab, box) - 0.028;",
"}",
"",
"vec2 mapScene(vec3 p) {",
"  if (u_shape < 0.5) return sdJadeRingMat(p);",
"  if (u_shape < 1.5) return sdPrismMat(p);",
"  if (u_shape < 2.5) return sdWaveMat(p);",
"  if (u_shape < 3.5) return vec2(sdLookdevSphere(p), 1.0);",
"  return vec2(sdDrapedCloth(p), 1.0);",
"}",
"",
"float mapObj(vec3 p) {",
"  return mapScene(p).x;",
"}",
"",
"vec3 calcNormal(vec3 p) {",
"  vec2 e = vec2(0.0018, -0.0018);",
"  return normalize(",
"    e.xyy * mapObj(p + e.xyy) +",
"    e.yyx * mapObj(p + e.yyx) +",
"    e.yxy * mapObj(p + e.yxy) +",
"    e.xxx * mapObj(p + e.xxx)",
"  );",
"}",
"",
"float calcAO(vec3 p, vec3 n) {",
"  float occ = 0.0;",
"  float sca = 1.0;",
"  for (int i = 1; i <= 4; i++) {",
"    float h = 0.045 + 0.095 * float(i);",
"    float d = mapObj(p + h * n);",
"    occ += (h - d) * sca;",
"    sca *= 0.72;",
"  }",
"  return clamp(1.0 - 1.38 * occ, 0.0, 1.0);",
"}",
"",
"float calcSoftShadow(vec3 ro, vec3 rd) {",
"  float res = 1.0;",
"  float t = 0.04;",
"  for (int i = 0; i < 18; i++) {",
"    float h = mapObj(ro + rd * t);",
"    res = min(res, 7.2 * h / max(t, 0.01));",
"    t += clamp(h * 0.85, 0.035, 0.24);",
"    if (res < 0.02 || t > 4.4) break;",
"  }",
"  return clamp(res, 0.0, 1.0);",
"}",
"",
"float calcThickness(vec3 p, vec3 dir) {",
"  float acc = 0.0;",
"  for (int i = 1; i <= 6; i++) {",
"    float s = 0.095 * float(i);",
"    float d = mapObj(p + dir * s);",
"    acc += max(0.0, -d) * 1.55;",
"  }",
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
"  vec2 uvX = fract(objPos.zy * 0.54 + 0.5);",
"  vec2 uvY = fract(objPos.xz * 0.54 + 0.5);",
"  vec2 uvZ = fract(objPos.xy * 0.54 + 0.5);",
"  return texture2D(tex, uvX) * w.x + texture2D(tex, uvY) * w.y + texture2D(tex, uvZ) * w.z;",
"}",
"",
"/* Leica/Apple Darkroom Razor-Edge Light Strips with Dramatic Contrast */",
"vec3 sampleStudioEnv(vec3 rd) {",
"  vec3 env = mix(vec3(0.0014, 0.0018, 0.0030), vec3(0.011, 0.014, 0.022), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
"  float sbTop = smoothstep(0.76, 0.95, rd.y) * smoothstep(0.46, 0.08, abs(rd.x - 0.12)) * smoothstep(0.42, 0.08, abs(rd.z + 0.14));",
"  float arcL = smoothstep(0.84, 0.985, dot(rd, normalize(vec3(-0.80, 0.32, -0.44))));",
"  float arcR = smoothstep(0.84, 0.985, dot(rd, normalize(vec3(0.84, 0.20, -0.42))));",
"  float rimBack = smoothstep(0.86, 0.985, dot(rd, normalize(vec3(0.18, 0.54, -0.82))));",
"  float horizon = exp(-abs(rd.y + 0.04) * 24.0) * 0.22;",
"  env += vec3(3.40, 3.22, 2.94) * sbTop;",
"  env += vec3(2.60, 1.98, 1.18) * arcL * 1.05;",
"  env += vec3(0.44, 1.68, 1.62) * arcR * 0.88;",
"  env += vec3(2.15, 1.84, 1.32) * rimBack * 0.92;",
"  env += vec3(0.24, 0.34, 0.44) * horizon;",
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
"",
"  if (u_has_tex > 0.5 && matId < 1.9) {",
"    vec3 objPos = toObj(pos);",
"    vec3 objNrm = normalize(toObj(pos + n * 0.02) - objPos);",
"    vec4 albRough = sampleTriplanar(u_tex_alb, objPos, objNrm);",
"    vec4 nrmThk = sampleTriplanar(u_tex_nrm, objPos, objNrm);",
"    vec3 baseLin = pow(clamp(albRough.rgb, 0.006, 0.92), vec3(2.2));",
"    float rough = clamp(mix(albRough.a, u_rough_bias, 0.45), 0.06, 0.92);",
"    float texThick = clamp(nrmThk.a, 0.05, 0.96);",
"    float metal = clamp(u_metal_bias, 0.0, 0.95);",
"    if (!isPhysicsRight) {",
"      float spF = pow(ndh, 22.0) * 0.14;",
"      return baseLin * (0.14 * ao + 0.84 * ndl * sh) + vec3(spF);",
"    }",
"    vec3 tUp = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
"    vec3 tang = normalize(cross(tUp, n));",
"    vec3 bitang = cross(n, tang);",
"    vec3 tsN = normalize(nrmThk.rgb * 2.0 - 1.0);",
"    vec3 nPert = normalize(n + (tang * tsN.x + bitang * tsN.y) * clamp(u_nrm_str * 0.34, 0.1, 0.85));",
"    float ndvP = max(dot(nPert, v), 0.001);",
"    float ndlP = max(dot(nPert, keyDir), 0.0);",
"    float ndhP = max(dot(nPert, normalize(keyDir + v)), 0.0);",
"    float f0D = pow((u_ior - 1.0) / max(u_ior + 1.0, 0.1), 2.0);",
"    vec3 f0 = mix(vec3(f0D), baseLin, metal);",
"    vec3 fres = f0 + (vec3(1.0) - f0) * pow(1.0 - ndvP, 5.0);",
"    float specD = ggxNDF(ndhP, rough * rough) * ndlP * 0.36;",
"    vec3 envRefl = sampleStudioEnv(reflect(rd, nPert));",
"    float geomThick = calcThickness(pos - nPert * 0.03, normalize(backDir + nPert * 0.25));",
"    vec3 sigmaU = max(vec3(0.42), (vec3(1.0) - baseLin) * 3.4 + 0.48);",
"    vec3 transSSS = exp(-sigmaU * (0.20 + geomThick * (0.52 + texThick * 0.85)));",
"    float wrapDiff = max(0.0, (dot(nPert, keyDir) + 0.40 * u_sss) / (1.0 + 0.40 * u_sss));",
"    float backLobe = pow(clamp(dot(v, -backDir + nPert * 0.42), 0.0, 1.0), 2.2);",
"    vec3 scatterCol = mix(baseLin, u_tint, 0.38) * transSSS * (0.22 + 0.92 * backLobe) * u_sss * (1.0 - metal);",
"    vec3 bodyCol = baseLin * (1.0 - metal) * (0.18 * ao + 0.88 * wrapDiff * sh) + scatterCol;",
"    return bodyCol * (vec3(1.0) - fres * 0.48) + envRefl * (0.06 + 0.74 * fres) * (1.0 - rough * 0.56) + fres * specD;",
"  }",
"",
"  if (!isPhysicsRight) {",
"    float sp = pow(ndh, 18.0) * 0.08;",
"    vec3 matte = matId > 1.8 && matId < 2.2 ? vec3(0.09, 0.09, 0.095) : vec3(0.055, 0.064, 0.068);",
"    return matte * (0.14 * ao + 0.84 * ndl * sh) + vec3(sp);",
"  }",
"",
"  vec3 envRefl = sampleStudioEnv(reflect(rd, n));",
"  /* Material 2.0: Precision Brushed Champagne-Gold Optical Gimbal */",
"  if (matId > 1.8 && matId < 2.2) {",
"    vec3 f0Gold = vec3(0.92, 0.76, 0.48);",
"    vec3 fresG = f0Gold + (vec3(1.0) - f0Gold) * pow(1.0 - ndv, 5.0);",
"    float brush = 0.075 + 0.025 * sin(toObj(pos).x * 48.0 + toObj(pos).z * 48.0);",
"    float specG = ggxNDF(ndh, brush) * ndl * 0.42;",
"    return envRefl * fresG * (0.48 + 0.52 * ao) + fresG * specG;",
"  }",
"",
"  /* Material 1.0 & 1.5: Deep Imperial Ice-Jade with Razor Clearcoat & Luminous Veins */",
"  if (matId < 1.8) {",
"    vec3 objPos = toObj(pos);",
"    float vein = jadeVein3D(objPos * 1.75);",
"    float f0 = 0.055;",
"    float fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);",
"    float specCoat = ggxNDF(ndh, 0.042) * fres * ndl * 0.56;",
"    float specSub = ggxNDF(ndh, 0.18) * fres * ndl * 0.18;",
"    float thickBack = calcThickness(pos - n * 0.025, normalize(backDir + n * 0.28));",
"    float thickView = calcThickness(pos - n * 0.025, rd);",
"    vec3 sigmaJade = mix(vec3(6.2, 1.95, 2.85), vec3(4.2, 1.35, 2.15), vein);",
"    vec3 transBack = exp(-sigmaJade * (0.26 + thickBack * 1.85));",
"    vec3 transFront = exp(-sigmaJade * (0.20 + thickView * 1.45));",
"    float wrapDiff = max(0.0, (dot(n, keyDir) + 0.36) / 1.36);",
"    float backLobe = pow(clamp(dot(v, -backDir + n * 0.42), 0.0, 1.0), 2.8);",
"    vec3 deepBody = mix(vec3(0.002, 0.018, 0.015), vec3(0.009, 0.044, 0.034), vein);",
"    vec3 innerGlow = matId > 1.25 ? vec3(0.68, 0.62, 0.32) : vec3(0.08, 0.38, 0.28);",
"    vec3 rimGlow = vec3(0.46, 0.64, 0.40);",
"    vec3 bodyCol = deepBody * (0.20 * ao + 0.85 * wrapDiff * sh)",
"      + innerGlow * transFront * (0.30 + 0.62 * wrapDiff) * ao",
"      + rimGlow * transBack * (0.22 + 1.15 * backLobe);",
"    vec3 rimF = vec3(0.32, 0.68, 0.54) * pow(1.0 - ndv, 3.6) * 0.28;",
"    return bodyCol * (1.0 - fres * 0.58) + envRefl * (0.07 + 0.88 * fres) + vec3(1.0, 0.96, 0.88) * (specCoat + specSub) + rimF;",
"  }",
"",
"  /* Material 3.0: Obsidian-Cut 6-Band Cauchy Spectral Dispersion Crystal Prism */",
"  if (matId < 3.5) {",
"    float fres = 0.055 + 0.945 * pow(1.0 - ndv, 4.8);",
"    vec3 r1 = refract(rd, n, 1.0 / 1.46);",
"    vec3 r2 = refract(rd, n, 1.0 / 1.52);",
"    vec3 r3 = refract(rd, n, 1.0 / 1.58);",
"    vec3 r4 = refract(rd, n, 1.0 / 1.64);",
"    vec3 r5 = refract(rd, n, 1.0 / 1.71);",
"    vec3 r6 = refract(rd, n, 1.0 / 1.79);",
"    float cR = sampleStudioEnv(r1).r * 1.35 + sampleStudioEnv(reflect(r1, -n)).r * 0.72;",
"    float cO = sampleStudioEnv(r2).r * 0.70 + sampleStudioEnv(r2).g * 0.46;",
"    float cG = sampleStudioEnv(r3).g * 1.22 + sampleStudioEnv(reflect(r3, -n)).g * 0.58;",
"    float cC = sampleStudioEnv(r4).g * 0.52 + sampleStudioEnv(r4).b * 0.74;",
"    float cB = sampleStudioEnv(r5).b * 1.42 + sampleStudioEnv(reflect(r5, -n)).b * 0.80;",
"    float cV = sampleStudioEnv(r6).b * 0.82 + sampleStudioEnv(r6).r * 0.42;",
"    vec3 refr = vec3(cR * 0.66 + cO * 0.36 + cV * 0.16, cG * 0.60 + cO * 0.24 + cC * 0.30, cB * 0.72 + cC * 0.26 + cV * 0.32);",
"    float thick = calcThickness(pos - n * 0.02, rd);",
"    vec3 absorb = exp(-vec3(0.42, 0.24, 0.16) * (0.28 + thick * 1.15));",
"    float spec = ggxNDF(ndh, 0.036) * (0.24 + fres) * ndl * 0.52;",
"    vec3 facetFire = mix(vec3(0.28, 0.68, 0.78), vec3(0.92, 0.72, 0.38), smoothstep(-0.4, 0.5, n.x)) * pow(1.0 - ndv, 2.8) * 0.48;",
"    return refr * absorb * (1.0 - fres * 0.52) + envRefl * (0.06 + 0.92 * fres) + vec3(1.0, 0.97, 0.90) * spec + facetFire;",
"  }",
"",
"  /* Material 4.0: Symplectic Liquid-Chrome & Thin-Film Teal-Gold Interference Wave */",
"  float fresW = 0.14 + 0.86 * pow(1.0 - ndv, 4.2);",
"  float specW = ggxNDF(ndh, 0.048) * (0.34 + 0.66 * fresW) * ndl * 0.54;",
"  float crest = clamp(pos.y * 4.8 + 0.48, 0.0, 1.0);",
"  vec3 waveBase = mix(vec3(0.003, 0.007, 0.012), vec3(0.022, 0.14, 0.13), crest);",
"  vec3 film = mix(vec3(0.24, 0.68, 0.62), vec3(0.88, 0.72, 0.42), smoothstep(0.15, 0.85, ndv)) * pow(1.0 - ndv, 2.6) * (0.22 + 0.26 * crest);",
"  return waveBase * (0.18 * ao + 0.55 * ndl * sh) + envRefl * (0.22 + 0.92 * fresW) + vec3(0.96, 0.86, 0.64) * specW + film;",
"}",
"",
"vec3 shadeReflectionFast(vec3 pos, vec3 n, vec3 rd, float matId, vec3 keyDir) {",
"  vec3 v = -rd;",
"  float ndv = max(dot(n, v), 0.001);",
"  float ndl = max(dot(n, keyDir), 0.0);",
"  vec3 envRefl = sampleStudioEnv(reflect(rd, n));",
"  float fres = 0.06 + 0.94 * pow(1.0 - ndv, 4.5);",
"  if (matId > 1.8 && matId < 2.2) return envRefl * vec3(0.92, 0.76, 0.48) * 0.85;",
"  if (matId < 1.8) {",
"    vec3 body = matId > 1.25 ? vec3(0.24, 0.42, 0.28) : vec3(0.05, 0.24, 0.18);",
"    return body * (0.35 + 0.75 * ndl) + envRefl * (0.12 + 0.65 * fres);",
"  }",
"  if (matId < 3.5) return envRefl * (0.35 + 0.85 * fres) + vec3(0.55, 0.48, 0.36) * pow(1.0 - ndv, 2.5) * 0.35;",
"  return vec3(0.04, 0.16, 0.15) * (0.3 + 0.7 * ndl) + envRefl * (0.28 + 0.72 * fres);",
"}",
"",
"void main() {",
"  vec2 frag = gl_FragCoord.xy;",
"  vec2 p = (frag - 0.5 * u_res) / min(u_res.x, u_res.y);",
"  bool isPhysicsRight = v_uv.x >= u_split;",
"",
"  float aspect = u_res.x / max(u_res.y, 1.0);",
"  float camDist = (aspect < 1.0 ? 4.82 : 3.92) / max(0.72, min(1.45, u_zoom));",
"  vec3 ro = vec3(0.0, 0.56, camDist);",
"  vec3 target = vec3(0.0, -0.14, 0.0);",
"  vec3 fwd = normalize(target - ro);",
"  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));",
"  vec3 up = cross(right, fwd);",
"  vec3 rd = normalize(fwd * 1.88 + right * p.x + up * p.y);",
"",
"  vec3 keyDir = normalize(vec3(-0.48 + u_light.x * 0.62, 0.80 + u_light.y * 0.28, 0.58));",
"  vec3 backDir = normalize(vec3(0.52 - u_light.x * 0.36, 0.34, -0.78));",
"",
"  /* Deep Cinema Darkroom Backdrop + Subtle Volumetric Spotlight */",
"  float rad2 = dot(p, p);",
"  vec3 col = mix(vec3(0.0020, 0.0024, 0.0038), vec3(0.011, 0.013, 0.020), exp(-rad2 * 1.45));",
"  if (isPhysicsRight) {",
"    float zenithBeam = exp(-pow(p.x - u_light.x * 0.22, 2.0) * 2.8) * exp(-max(0.0, 0.45 - p.y) * 1.8);",
"    col += vec3(0.045, 0.040, 0.030) * zenithBeam;",
"  }",
"",
"  /* Bounding-sphere analytic early-out (radius 1.67): zero gimbal clipping */",
"  float bSph = dot(ro, rd);",
"  float cSph = dot(ro, ro) - 2.78;",
"  float hSph = bSph * bSph - cSph;",
"  float t = 0.0;",
"  float hitMat = 0.0;",
"  float minD = 10.0;",
"  bool hit = false;",
"  if (hSph > 0.0) {",
"    float sq = sqrt(hSph);",
"    t = max(0.0, -bSph - sq);",
"    float tEnd = -bSph + sq;",
"    for (int i = 0; i < 48; i++) {",
"      vec3 pos = ro + rd * t;",
"      vec2 res = mapScene(pos);",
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
"  /* Obsidian Mirror Pedestal with Real Planar Reflection + Multi-Band Caustics */",
"  float floorY = -1.14;",
"  float tFloor = (floorY - ro.y) / rd.y;",
"  bool hitFloor = tFloor > 0.0 && tFloor < 16.0 && (!hit || tFloor < t);",
"  if (hitFloor) {",
"    vec3 fp = ro + rd * tFloor;",
"    float distFade = exp(-dot(fp.xz, fp.xz) * 0.17);",
"    float sh = calcSoftShadow(fp + vec3(0.0, 0.012, 0.0), keyDir);",
"    vec3 fBase = vec3(0.0042, 0.0048, 0.0072) * (0.38 + 0.62 * sh);",
"    vec3 reflCol = vec3(0.0);",
"    if (isPhysicsRight && dot(fp.xz, fp.xz) < 4.4) {",
"      vec3 rRo = fp + vec3(0.0, 0.014, 0.0);",
"      vec3 rRd = normalize(reflect(rd, vec3(0.0, 1.0, 0.0)));",
"      float rb = dot(rRo, rRd);",
"      float rc = dot(rRo, rRo) - 2.78;",
"      float rh = rb * rb - rc;",
"      if (rh > 0.0) {",
"        float rsq = sqrt(rh);",
"        float rt = max(0.0, -rb - rsq);",
"        float rtEnd = min(5.0, -rb + rsq);",
"        for (int j = 0; j < 22; j++) {",
"          vec2 rr = mapScene(rRo + rRd * rt);",
"          if (rr.x < 0.005) {",
"            vec3 rPos = rRo + rRd * rt;",
"            reflCol = shadeReflectionFast(rPos, calcNormal(rPos), rRd, rr.y, keyDir) * exp(-rt * 0.36);",
"            break;",
"          }",
"          rt += rr.x * 0.94;",
"          if (rt > rtEnd) break;",
"        }",
"      }",
"      float fFres = 0.18 + 0.62 * pow(1.0 - max(dot(-rd, vec3(0.0, 1.0, 0.0)), 0.0), 4.0);",
"      fBase += reflCol * fFres * 0.60;",
"      float r2 = dot(fp.xz - vec2(0.10, -0.04), fp.xz - vec2(0.10, -0.04));",
"      float cWave1 = 0.5 + 0.5 * sin(9.0 * fp.x + u_time * 1.35) * cos(9.0 * fp.z - u_time * 1.05);",
"      float cWave2 = 0.5 + 0.5 * sin(14.0 * length(fp.xz) - u_time * 1.8);",
"      float caustic = exp(-r2 * 1.75) * (0.24 + 0.48 * cWave1 + 0.28 * cWave2);",
"      vec3 cTint = u_has_tex > 0.5 ? (u_tint * 0.36) : (u_shape < 0.5 ? vec3(0.12, 0.42, 0.32) : (u_shape < 1.5 ? vec3(0.68, 0.58, 0.38) : vec3(0.18, 0.46, 0.44)));",
"      fBase += cTint * caustic * (0.20 + 0.16 * u_sss);",
"    }",
"    float ring1 = smoothstep(0.009, 0.0, abs(length(fp.xz) - 1.24)) * 0.16;",
"    float ring2 = smoothstep(0.006, 0.0, abs(length(fp.xz) - 1.62)) * 0.07;",
"    fBase += vec3(0.88, 0.74, 0.48) * (ring1 + ring2);",
"    col = mix(col, fBase, distFade);",
"  }",
"",
"  if (hit && !hitFloor) {",
"    vec3 pos = ro + rd * t;",
"    vec3 n = calcNormal(pos);",
"    col = shadeMaterial(pos, n, rd, hitMat, keyDir, backDir, isPhysicsRight);",
"  } else if (isPhysicsRight) {",
"    /* Soft Volumetric Optical Halo around Sculpture Silhouette */",
"    float halo = exp(-minD * 7.5) * 0.22;",
"    vec3 hTint = u_shape < 0.5 ? vec3(0.16, 0.42, 0.34) : (u_shape < 1.5 ? vec3(0.68, 0.56, 0.36) : vec3(0.18, 0.48, 0.46));",
"    col += hTint * halo * (1.0 + 0.45 * abs(u_impulse));",
"  }",
"",
"  /* Subtle Optical Split Beam with Warm Specular Edge */",
"  if (u_split > 0.02 && u_split < 0.98) {",
"    float pxDist = abs(v_uv.x - u_split) * u_res.x;",
"    if (pxDist < 1.25) col = vec3(0.92, 0.78, 0.54);",
"    else if (pxDist < 18.0) col += vec3(0.88, 0.74, 0.48) * exp(-pxDist * 0.24) * 0.07;",
"  }",
"",
"  col *= clamp(1.0 - 0.18 * rad2, 0.76, 1.0);",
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
function createStage(canvas, opts) {
var gl = null;
try {
gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true })
|| canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
} catch (e) {
gl = null;
}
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
shape: gl.getUniformLocation(prog, "u_shape"),
zoom: gl.getUniformLocation(prog, "u_zoom"),
impulse: gl.getUniformLocation(prog, "u_impulse"),
hasTex: gl.getUniformLocation(prog, "u_has_tex"),
sss: gl.getUniformLocation(prog, "u_sss"),
ior: gl.getUniformLocation(prog, "u_ior"),
roughBias: gl.getUniformLocation(prog, "u_rough_bias"),
nrmStr: gl.getUniformLocation(prog, "u_nrm_str"),
metalBias: gl.getUniformLocation(prog, "u_metal_bias"),
tint: gl.getUniformLocation(prog, "u_tint"),
texAlb: gl.getUniformLocation(prog, "u_tex_alb"),
texNrm: gl.getUniformLocation(prog, "u_tex_nrm")
};
var hasTex = 0.0;
var adaptiveDpr = Math.min(window.devicePixelRatio || 1, (opts && opts.maxDpr) || 1.75);
var frameCount = 0;
return {
kind: (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) ? "webgl2" : "webgl1",
uploadMaps: function (albRoughImgData, nrmThkImgData) {
if (!albRoughImgData || !nrmThkImgData) return false;
gl.bindTexture(gl.TEXTURE_2D, texAlb);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, albRoughImgData.width, albRoughImgData.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, albRoughImgData.data);
gl.bindTexture(gl.TEXTURE_2D, texNrm);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nrmThkImgData.width, nrmThkImgData.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, nrmThkImgData.data);
hasTex = 1.0;
return true;
},
clearMaps: function () { hasTex = 0.0; },
render: function (st) {
var rect = canvas.getBoundingClientRect();
var cw = Math.max(300, Math.round((rect.width || 560) * adaptiveDpr));
var ch = Math.max(240, Math.round((rect.height || 380) * adaptiveDpr));
if (canvas.width !== cw || canvas.height !== ch) {
canvas.width = cw;
canvas.height = ch;
}
var t0 = performance.now();
gl.viewport(0, 0, cw, ch);
gl.useProgram(prog);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, texAlb);
gl.uniform1i(loc.texAlb, 0);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, texNrm);
gl.uniform1i(loc.texNrm, 1);
gl.uniform2f(loc.res, cw, ch);
gl.uniform1f(loc.time, st.timeSec || 0);
gl.uniform1f(loc.split, st.split !== undefined ? st.split : 0.0);
gl.uniform2f(loc.orbit, st.orbitX || 0, st.orbitY || 0);
gl.uniform2f(loc.light, st.lightX || 0, st.lightY || 0);
gl.uniform1f(loc.shape, st.shape || 0);
gl.uniform1f(loc.zoom, st.zoom || 1.0);
gl.uniform1f(loc.impulse, st.impulse || 0.0);
gl.uniform1f(loc.hasTex, hasTex);
gl.uniform1f(loc.sss, st.sss !== undefined ? st.sss : 0.82);
gl.uniform1f(loc.ior, st.ior !== undefined ? st.ior : 1.62);
gl.uniform1f(loc.roughBias, st.roughBias !== undefined ? st.roughBias : 0.22);
gl.uniform1f(loc.nrmStr, st.nrmStr !== undefined ? st.nrmStr : 1.85);
gl.uniform1f(loc.metalBias, st.metalBias !== undefined ? st.metalBias : 0.04);
var tint = st.tint || [0.16, 0.85, 0.56];
gl.uniform3f(loc.tint, tint[0], tint[1], tint[2]);
gl.drawArrays(gl.TRIANGLES, 0, 6);
var ms = performance.now() - t0;
frameCount += 1;
if (frameCount > 4 && ms > 42 && adaptiveDpr > 0.72) adaptiveDpr = Math.max(0.72, adaptiveDpr - 0.12);
return ms;
}
};
}
function initHeroOpticalStage() {
var wrap = document.getElementById("hero-3d-wrap");
var canvas = document.getElementById("hero-3d-canvas");
if (!wrap || !canvas) return;
var eng = createStage(canvas, { maxDpr: 1.75 });
if (!eng) {
if (window.switchHeroStage) window.switchHeroStage("vid0");
return;
}
document.documentElement.setAttribute("data-home-3d", eng.kind);
var st = {
active: true,
visible: true,
shape: 0,
splitPos: 0.36,
splitTarget: 0.36,
splitVel: 0.0,
orbitX: 0.35,
orbitY: 0.12,
velX: 0.0,
velY: 0.0,
lightX: 0.0,
lightY: 0.0,
lightVx: 0.0,
lightVy: 0.0,
lightTx: 0.0,
lightTy: 0.0,
zoom: 1.02,
zoomTarget: 1.02,
zoomVel: 0.0,
impulse: 0.0,
impulseVel: 0.0
};
var splitLine = document.getElementById("hero-3d-split");
var dragMode = "";
var px = 0;
var py = 0;
function triggerSpringImpulse(power) {
st.impulseVel += power;
}
function moveSplit(clientX) {
var r = wrap.getBoundingClientRect();
if (r.width > 20) st.splitTarget = Math.max(0.10, Math.min(0.90, (clientX - r.left) / r.width));
}
wrap.addEventListener("pointerdown", function (ev) {
var r = wrap.getBoundingClientRect();
var rel = (ev.clientX - r.left) / Math.max(1, r.width);
triggerSpringImpulse(4.2);
if ((ev.target && ev.target.id === "hero-3d-handle") || Math.abs(rel - st.splitPos) < 0.06) {
dragMode = "split";
moveSplit(ev.clientX);
} else {
dragMode = "orbit";
px = ev.clientX;
py = ev.clientY;
}
});
wrap.addEventListener("pointermove", function (ev) {
var r = wrap.getBoundingClientRect();
st.lightTx = ((ev.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.5;
st.lightTy = -((ev.clientY - r.top) / Math.max(1, r.height) - 0.5) * 1.15;
});
wrap.addEventListener("pointerleave", function () {
st.lightTx = 0.0;
st.lightTy = 0.0;
});
window.addEventListener("pointermove", function (ev) {
if (dragMode === "split") { moveSplit(ev.clientX); return; }
if (dragMode === "orbit") {
var dx = ev.clientX - px;
var dy = ev.clientY - py;
px = ev.clientX;
py = ev.clientY;
st.orbitX += dx * 0.0095;
st.orbitY = Math.max(-0.82, Math.min(0.82, st.orbitY + dy * 0.0072));
st.velX = dx * 0.16;
st.velY = dy * 0.11;
}
});
window.addEventListener("pointerup", function () {
if (dragMode) triggerSpringImpulse(-2.2);
dragMode = "";
});
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (entries) {
st.visible = entries[0] ? entries[0].isIntersecting : true;
}, { threshold: 0.05 });
io.observe(wrap);
}
var lastTs = 0;
function tick(ts) {
var dt = lastTs ? Math.min(0.034, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
lastTs = ts;
if (st.active && st.visible && !document.hidden) {
var fs = -190.0 * (st.splitPos - st.splitTarget) - 21.0 * st.splitVel;
st.splitVel += fs * dt;
st.splitPos = Math.max(0.08, Math.min(0.92, st.splitPos + st.splitVel * dt));
var fi = -165.0 * st.impulse - 14.0 * st.impulseVel;
st.impulseVel += fi * dt;
st.impulse = Math.max(-1.0, Math.min(1.0, st.impulse + st.impulseVel * dt));
var flx = -120.0 * (st.lightX - st.lightTx) - 18.0 * st.lightVx;
var fly = -120.0 * (st.lightY - st.lightTy) - 18.0 * st.lightVy;
st.lightVx += flx * dt;
st.lightVy += fly * dt;
st.lightX += st.lightVx * dt;
st.lightY += st.lightVy * dt;
var fz = -150.0 * (st.zoom - st.zoomTarget) - 20.0 * st.zoomVel;
st.zoomVel += fz * dt;
st.zoom += st.zoomVel * dt;
st.orbitX += st.velX * dt;
st.orbitY = Math.max(-0.82, Math.min(0.82, st.orbitY + st.velY * dt));
var damp = Math.exp(-4.8 * dt);
st.velX *= damp;
st.velY *= damp;
if (splitLine) splitLine.style.left = (st.splitPos * 100).toFixed(2) + "%";
eng.render({
timeSec: ts / 1000,
split: st.splitPos,
orbitX: st.orbitX,
orbitY: st.orbitY,
lightX: st.lightX,
lightY: st.lightY,
shape: st.shape,
zoom: st.zoom,
impulse: st.impulse
});
}
window.requestAnimationFrame(tick);
}
window.requestAnimationFrame(tick);
window.PhysMatHero3D = {
setMode: function (shapeIdx) {
st.active = true;
st.shape = Number(shapeIdx) || 0;
st.zoom = 0.88;
st.zoomTarget = 1.02;
triggerSpringImpulse(6.5);
},
pause: function () { st.active = false; }
};
}
function drawLayerPreview(cv, kind) {
var ctx = cv.getContext("2d");
if (!ctx) return;
var w = cv.width;
var h = cv.height;
var img = ctx.createImageData(w, h);
var d = img.data;
for (var y = 0; y < h; y++) {
for (var x = 0; x < w; x++) {
var u = x / w;
var v = y / h;
var wave = Math.sin(u * 13.0 + Math.cos(v * 9.5) * 1.55) * 0.5 + 0.5;
var cloud = Math.cos(u * 7.0 - v * 6.0 + Math.sin(u * 19.0 + v * 17.0) * 0.5) * 0.5 + 0.5;
var grain = Math.sin(u * 42.0 - v * 32.0) * 0.5 + 0.5;
var rad = Math.hypot(u - 0.5, v - 0.5);
var o = (y * w + x) * 4;
if (kind === "albedo") {
d[o] = Math.round(22 + wave * 34 + cloud * 22);
d[o + 1] = Math.round(92 + wave * 74 + cloud * 40 + grain * 12);
d[o + 2] = Math.round(66 + wave * 42 + cloud * 24);
} else if (kind === "normal") {
d[o] = Math.round(112 + (wave - 0.5) * 86 + (grain - 0.5) * 24);
d[o + 1] = Math.round(118 + (cloud - 0.5) * 82 + (grain - 0.5) * 20);
d[o + 2] = 244;
} else if (kind === "roughness") {
var rv = Math.round(38 + grain * 112 + cloud * 46);
d[o] = rv; d[o + 1] = rv; d[o + 2] = rv;
} else if (kind === "metallic") {
var mv = Math.round(14 + Math.pow(wave * cloud, 2.2) * 205);
d[o] = mv; d[o + 1] = Math.round(mv * 0.93); d[o + 2] = Math.round(mv * 0.80);
} else {
var tv = Math.round(Math.max(16, Math.min(248, (1.16 - rad * 1.48) * 212 + cloud * 36)));
d[o] = Math.round(tv * 0.36);
d[o + 1] = Math.round(tv * 0.92);
d[o + 2] = Math.round(tv * 0.68);
}
d[o + 3] = 242;
}
}
ctx.putImageData(img, 0, 0);
}
function initExplodedChannelStack() {
var sec = document.getElementById("optical-exploded-3d");
var stack = document.getElementById("exploded-stack-stage");
if (!sec || !stack) return;
var layers = stack.querySelectorAll(".exp-layer");
var zSprings = [];
for (var i = 0; i < layers.length; i++) {
var cv = layers[i].querySelector("canvas");
if (cv) drawLayerPreview(cv, layers[i].getAttribute("data-ch") || "albedo");
zSprings.push({ z: (2 - i) * 34, v: 0, k: 155 - i * 8, c: 19 - i * 0.6 });
}
var spread = 0.55;
var spreadTarget = 0.55;
var spreadVel = 0.0;
var tiltX = 56;
var tiltZ = -34;
var tiltVx = 0;
var tiltVz = 0;
var tiltTx = 56;
var tiltTz = -34;
var activeIdx = 0;
function highlightLayer(idx) {
activeIdx = idx;
for (var k = 0; k < layers.length; k++) {
layers[k].classList.toggle("is-focus", k === idx);
if (k === idx && zSprings[k]) zSprings[k].v += 110;
}
var items = sec.querySelectorAll(".exp-legend-item");
for (var m = 0; m < items.length; m++) {
items[m].classList.toggle("is-focus", m === idx);
}
}
for (var j = 0; j < layers.length; j++) {
(function (idx) {
layers[idx].addEventListener("pointerenter", function () { highlightLayer(idx); });
layers[idx].addEventListener("click", function () { highlightLayer(idx); });
})(j);
}
var legendItems = sec.querySelectorAll(".exp-legend-item");
for (var li = 0; li < legendItems.length; li++) {
(function (idx) {
legendItems[idx].addEventListener("pointerenter", function () { highlightLayer(idx); });
legendItems[idx].addEventListener("click", function () { highlightLayer(idx); });
})(li);
}
stack.addEventListener("pointermove", function (ev) {
var r = stack.getBoundingClientRect();
var nx = (ev.clientX - r.left) / Math.max(1, r.width) - 0.5;
var ny = (ev.clientY - r.top) / Math.max(1, r.height) - 0.5;
tiltTx = 56 - ny * 14;
tiltTz = -34 + nx * 18;
});
stack.addEventListener("pointerleave", function () {
tiltTx = 56;
tiltTz = -34;
});
function computeScrollSpread() {
var r = sec.getBoundingClientRect();
var vh = window.innerHeight || 900;
var prog = 1.0 - Math.abs((r.top + r.height * 0.5) - vh * 0.5) / Math.max(vh * 0.85, 1);
spreadTarget = Math.max(0.28, Math.min(1.0, 0.30 + prog * 0.72));
}
var visible = true;
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (entries) {
visible = entries[0] ? entries[0].isIntersecting : true;
}, { threshold: 0.02 });
io.observe(sec);
}
var lastTs = 0;
function tick(ts) {
var dt = lastTs ? Math.min(0.034, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
lastTs = ts;
if (visible && !document.hidden) {
computeScrollSpread();
var fs = -140.0 * (spread - spreadTarget) - 22.0 * spreadVel;
spreadVel += fs * dt;
spread += spreadVel * dt;
var fx = -130.0 * (tiltX - tiltTx) - 18.0 * tiltVx;
var fz = -130.0 * (tiltZ - tiltTz) - 18.0 * tiltVz;
tiltVx += fx * dt;
tiltVz += fz * dt;
tiltX += tiltVx * dt;
tiltZ += tiltVz * dt;
var gap = 24 + spread * 34;
for (var k = 0; k < layers.length; k++) {
var targetZ = (2 - k) * gap + (k === activeIdx ? 18 : 0);
var sp = zSprings[k];
var fzLayer = -sp.k * (sp.z - targetZ) - sp.c * sp.v;
sp.v += fzLayer * dt;
sp.z += sp.v * dt;
var liftScale = k === activeIdx ? 1.035 : 1.0;
layers[k].style.zIndex = String(10 - k);
layers[k].style.transform =
"translate(-50%, -50%) rotateX(" + tiltX.toFixed(2) + "deg) rotateZ(" + tiltZ.toFixed(2) + "deg) translateZ(" + sp.z.toFixed(1) + "px) scale(" + liftScale.toFixed(3) + ")";
}
}
window.requestAnimationFrame(tick);
}
highlightLayer(0);
window.requestAnimationFrame(tick);
}
window.PhysMat3D = {
createStage: createStage,
initHeroOpticalStage: initHeroOpticalStage,
initExplodedChannelStack: initExplodedChannelStack
};
function bootAll() {
initHeroOpticalStage();
initExplodedChannelStack();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootAll);
else bootAll();
})();
