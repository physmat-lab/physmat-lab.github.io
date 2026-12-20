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
"vec3 toObj(vec3 p) {",
"  vec3 q = p;",
"  float autoSpin = u_has_tex > 0.5 ? (u_time * 0.14) : (u_time * 0.22);",
"  q.xz = rot2(u_orbit.x + autoSpin) * q.xz;",
"  float pitchOff = u_shape > 1.5 && u_shape < 2.5 ? -0.45 : 0.18;",
"  q.yz = rot2(u_orbit.y + pitchOff) * q.yz;",
"  return q;",
"}",
"",
"float sdJadeRing(vec3 p) {",
"  vec3 q = toObj(p);",
"  float ang = atan(q.z, q.x);",
"  vec2 tq = vec2(length(q.xz) - 0.80, q.y);",
"  tq = rot2(ang * 1.5) * tq;",
"  float flute = 0.017 * sin(ang * 10.0) * cos(atan(tq.y, tq.x) * 2.0);",
"  vec2 rib = abs(tq) - vec2(0.19, 0.085);",
"  float dRing = length(max(rib, 0.0)) + min(max(rib.x, rib.y), 0.0) - 0.085 + flute;",
"  float dCore = length(q) - 0.29;",
"  return smin(dRing, dCore, 0.13);",
"}",
"",
"float sdPrism(vec3 p) {",
"  vec3 q = toObj(p);",
"  vec3 a = abs(q);",
"  float oct = (a.x + a.y + a.z - 1.08) * 0.57735027;",
"  vec3 b = abs(vec3(rot2(0.785398) * q.xz, q.y));",
"  float oct2 = (b.x + b.y + b.z - 1.02) * 0.57735027;",
"  float crown = abs(q.y) - 0.68;",
"  return max(max(oct, oct2), crown) - 0.025;",
"}",
"",
"float sdWave(vec3 p) {",
"  vec3 q = toObj(p);",
"  float r = length(q.xz);",
"  float env = exp(-r * r * 0.55);",
"  float h = 0.19 * env * (cos(6.8 * r - u_time * 2.0) + 0.35 * cos(4.2 * q.x - 3.6 * q.z + u_time * 1.4));",
"  float slab = abs(q.y - h) - (0.048 + 0.022 * env);",
"  float rim = r - 1.18;",
"  return max(slab, rim) - 0.022;",
"}",
"",
"float sdLookdevSphere(vec3 p) {",
"  vec3 q = toObj(p);",
"  return length(q) - 0.84;",
"}",
"",
"float sdDrapedCloth(vec3 p) {",
"  vec3 q = toObj(p);",
"  float fold = 0.14 * sin(q.x * 3.1 + 0.6) * cos(q.z * 2.4) + 0.06 * cos(q.x * 5.8 - q.z * 4.1);",
"  float slab = abs(q.y - fold) - 0.075;",
"  float box = max(abs(q.x) - 1.02, abs(q.z) - 0.92);",
"  return max(slab, box) - 0.03;",
"}",
"",
"float mapObj(vec3 p) {",
"  if (u_shape < 0.5) return sdJadeRing(p);",
"  if (u_shape < 1.5) return sdPrism(p);",
"  if (u_shape < 2.5) return sdWave(p);",
"  if (u_shape < 3.5) return sdLookdevSphere(p);",
"  return sdDrapedCloth(p);",
"}",
"",
"vec3 calcNormal(vec3 p) {",
"  vec2 e = vec2(0.0022, -0.0022);",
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
"    float h = 0.05 + 0.10 * float(i);",
"    float d = mapObj(p + h * n);",
"    occ += (h - d) * sca;",
"    sca *= 0.70;",
"  }",
"  return clamp(1.0 - 1.45 * occ, 0.0, 1.0);",
"}",
"",
"float calcSoftShadow(vec3 ro, vec3 rd) {",
"  float res = 1.0;",
"  float t = 0.05;",
"  for (int i = 0; i < 16; i++) {",
"    float h = mapObj(ro + rd * t);",
"    res = min(res, 6.5 * h / max(t, 0.01));",
"    t += clamp(h, 0.04, 0.28);",
"    if (res < 0.02 || t > 4.2) break;",
"  }",
"  return clamp(res, 0.0, 1.0);",
"}",
"",
"float calcThickness(vec3 p, vec3 dir) {",
"  float acc = 0.0;",
"  for (int i = 1; i <= 6; i++) {",
"    float s = 0.10 * float(i);",
"    float d = mapObj(p + dir * s);",
"    acc += max(0.0, -d) * 1.65;",
"  }",
"  return clamp(acc, 0.04, 2.8);",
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
"vec3 sampleStudioEnv(vec3 rd) {",
"  vec3 env = mix(vec3(0.003, 0.004, 0.006), vec3(0.016, 0.019, 0.026), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
"  float sbTop = smoothstep(0.56, 0.90, rd.y) * smoothstep(0.56, 0.18, abs(rd.x - 0.12)) * smoothstep(0.54, 0.14, abs(rd.z + 0.18));",
"  float stripL = smoothstep(0.75, 0.96, dot(rd, normalize(vec3(-0.78, 0.36, -0.44))));",
"  float stripR = smoothstep(0.75, 0.96, dot(rd, normalize(vec3(0.80, 0.24, -0.45))));",
"  float horizon = exp(-abs(rd.y + 0.08) * 14.0) * 0.30;",
"  env += vec3(2.85, 2.70, 2.45) * sbTop;",
"  env += vec3(1.85, 1.48, 0.96) * stripL * 0.90;",
"  env += vec3(0.45, 1.32, 1.22) * stripR * 0.62;",
"  env += vec3(0.34, 0.40, 0.46) * horizon;",
"  return env;",
"}",
"",
"vec3 acesTone(vec3 x) {",
"  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);",
"}",
"",
"void main() {",
"  vec2 frag = gl_FragCoord.xy;",
"  vec2 p = (frag - 0.5 * u_res) / min(u_res.x, u_res.y);",
"  bool isPhysicsRight = v_uv.x >= u_split;",
"",
"  float aspect = u_res.x / max(u_res.y, 1.0);",
"  float camDist = (aspect < 1.0 ? 4.35 : 3.60) / max(0.72, min(1.45, u_zoom));",
"  vec3 ro = vec3(0.0, 0.46, camDist);",
"  vec3 target = vec3(0.0, -0.04, 0.0);",
"  vec3 fwd = normalize(target - ro);",
"  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));",
"  vec3 up = cross(right, fwd);",
"  vec3 rd = normalize(fwd * 1.92 + right * p.x + up * p.y);",
"",
"  vec3 keyDir = normalize(vec3(-0.46 + u_light.x * 0.65, 0.78 + u_light.y * 0.28, 0.60));",
"  vec3 backDir = normalize(vec3(0.54 - u_light.x * 0.35, 0.34, -0.76));",
"",
"  vec3 col = mix(vec3(0.0022, 0.0026, 0.0042), vec3(0.0085, 0.0102, 0.0158), exp(-dot(p, p) * 1.65));",
"",
"  float floorY = -1.12;",
"  float tFloor = (floorY - ro.y) / rd.y;",
"  if (tFloor > 0.0 && tFloor < 16.0) {",
"    vec3 fp = ro + rd * tFloor;",
"    float distFade = exp(-dot(fp.xz, fp.xz) * 0.19);",
"    float sh = calcSoftShadow(fp + vec3(0.0, 0.01, 0.0), keyDir);",
"    vec3 fBase = vec3(0.0040, 0.0046, 0.0072);",
"    float caustic = 0.0;",
"    if (isPhysicsRight) {",
"      float r2 = dot(fp.xz - vec2(0.14, -0.05), fp.xz - vec2(0.14, -0.05));",
"      float rip = 0.5 + 0.5 * sin(8.2 * fp.x + u_time * 1.2) * cos(8.2 * fp.z - u_time * 0.95);",
"      caustic = exp(-r2 * 1.90) * (0.28 + 0.72 * rip);",
"    }",
"    vec3 cTint = u_has_tex > 0.5 ? (u_tint * 0.45) : (u_shape < 0.5 ? vec3(0.09, 0.48, 0.34) : (u_shape < 1.5 ? vec3(0.70, 0.56, 0.34) : vec3(0.14, 0.54, 0.52)));",
"    vec3 floorCol = fBase * (0.42 + 0.58 * sh) + cTint * caustic * (0.16 + 0.18 * u_sss);",
"    float ringLine = smoothstep(0.010, 0.0, abs(length(fp.xz) - 1.22)) * 0.10;",
"    floorCol += vec3(0.85, 0.70, 0.42) * ringLine;",
"    col = mix(col, floorCol, distFade);",
"  }",
"",
"  float t = 0.0;",
"  bool hit = false;",
"  for (int i = 0; i < 56; i++) {",
"    vec3 pos = ro + rd * t;",
"    float d = mapObj(pos);",
"    if (d < 0.0016) { hit = true; break; }",
"    t += d * 0.94;",
"    if (t > 9.5) break;",
"  }",
"",
"  if (hit) {",
"    vec3 pos = ro + rd * t;",
"    vec3 n = calcNormal(pos);",
"    vec3 v = -rd;",
"    float ao = calcAO(pos, n);",
"    float sh = calcSoftShadow(pos + n * 0.015, keyDir);",
"",
"    if (u_has_tex > 0.5) {",
"      vec3 objPos = toObj(pos);",
"      vec3 objNrm = normalize(toObj(pos + n * 0.02) - objPos);",
"      vec4 albRough = sampleTriplanar(u_tex_alb, objPos, objNrm);",
"      vec4 nrmThk = sampleTriplanar(u_tex_nrm, objPos, objNrm);",
"      vec3 baseLin = pow(clamp(albRough.rgb, 0.006, 0.92), vec3(2.2));",
"      float rough = clamp(mix(albRough.a, u_rough_bias, 0.45), 0.06, 0.92);",
"      float texThick = clamp(nrmThk.a, 0.05, 0.96);",
"      float metal = clamp(u_metal_bias, 0.0, 0.95);",
"",
"      if (!isPhysicsRight) {",
"        float ndlFlat = max(dot(n, keyDir), 0.0);",
"        vec3 hF = normalize(keyDir + v);",
"        float spF = pow(max(dot(n, hF), 0.0), 22.0) * 0.16;",
"        col = baseLin * (0.14 * ao + 0.84 * ndlFlat * sh) + vec3(spF);",
"      } else {",
"        vec3 tUp = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
"        vec3 tang = normalize(cross(tUp, n));",
"        vec3 bitang = cross(n, tang);",
"        vec3 tsN = normalize(nrmThk.rgb * 2.0 - 1.0);",
"        vec3 nPert = normalize(n + (tang * tsN.x + bitang * tsN.y) * clamp(u_nrm_str * 0.32, 0.1, 0.85));",
"",
"        float ndvP = max(dot(nPert, v), 0.001);",
"        float ndlP = max(dot(nPert, keyDir), 0.0);",
"        vec3 hP = normalize(keyDir + v);",
"        float ndhP = max(dot(nPert, hP), 0.0);",
"        float f0Diel = pow((u_ior - 1.0) / max(u_ior + 1.0, 0.1), 2.0);",
"        vec3 f0 = mix(vec3(f0Diel), baseLin, metal);",
"        vec3 fres = f0 + (vec3(1.0) - f0) * pow(1.0 - ndvP, 5.0);",
"        float specD = ggxNDF(ndhP, rough * rough) * ndlP * 0.34;",
"        vec3 envRefl = sampleStudioEnv(reflect(rd, nPert));",
"",
"        float geomThick = calcThickness(pos - nPert * 0.03, normalize(backDir + nPert * 0.25));",
"        vec3 sigmaUser = max(vec3(0.42), (vec3(1.0) - baseLin) * 3.4 + 0.48);",
"        vec3 transSSS = exp(-sigmaUser * (0.20 + geomThick * (0.55 + texThick * 0.85)));",
"        float wrapDiff = max(0.0, (dot(nPert, keyDir) + 0.40 * u_sss) / (1.0 + 0.40 * u_sss));",
"        float backLobe = pow(clamp(dot(v, -backDir + nPert * 0.42), 0.0, 1.0), 2.2);",
"        vec3 scatterCol = mix(baseLin, u_tint, 0.42) * transSSS * (0.20 + 0.90 * backLobe) * u_sss * (1.0 - metal);",
"",
"        vec3 bodyCol = baseLin * (1.0 - metal) * (0.18 * ao + 0.88 * wrapDiff * sh) + scatterCol;",
"        col = bodyCol * (vec3(1.0) - fres * 0.48) + envRefl * (0.06 + 0.72 * fres) * (1.0 - rough * 0.58) + fres * specD;",
"      }",
"    } else {",
"      float ndv = max(dot(n, v), 0.001);",
"      float ndl = max(dot(n, keyDir), 0.0);",
"      if (!isPhysicsRight) {",
"        vec3 h = normalize(keyDir + v);",
"        float spec = pow(max(dot(n, h), 0.0), 18.0) * 0.09;",
"        vec3 matte = vec3(0.065, 0.075, 0.078);",
"        col = matte * (0.14 * ao + 0.85 * ndl * sh) + vec3(spec);",
"      } else {",
"        vec3 h = normalize(keyDir + v);",
"        float ndh = max(dot(n, h), 0.0);",
"        vec3 envRefl = sampleStudioEnv(reflect(rd, n));",
"        if (u_shape < 0.5) {",
"          float f0 = 0.048;",
"          float fresnel = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);",
"          float specGGX = ggxNDF(ndh, 0.13) * fresnel * ndl * 0.22;",
"          float thickBack = calcThickness(pos - n * 0.03, normalize(backDir + n * 0.30));",
"          float thickView = calcThickness(pos - n * 0.03, rd);",
"          vec3 sigmaJade = vec3(4.6, 1.55, 2.25);",
"          vec3 transBack = exp(-sigmaJade * (0.34 + thickBack * 1.72));",
"          vec3 transFront = exp(-sigmaJade * (0.28 + thickView * 1.42));",
"          float wrapDiff = max(0.0, (dot(n, keyDir) + 0.42) / 1.42);",
"          float backLobe = pow(clamp(dot(v, -backDir + n * 0.42), 0.0, 1.0), 2.4);",
"          vec3 bodyCol = vec3(0.008, 0.052, 0.038) * (0.26 * ao + 0.90 * wrapDiff * sh)",
"            + vec3(0.095, 0.34, 0.245) * transFront * (0.22 + 0.48 * wrapDiff) * ao",
"            + vec3(0.42, 0.56, 0.36) * transBack * (0.14 + 0.85 * backLobe);",
"          col = bodyCol * (1.0 - fresnel * 0.55) + envRefl * (0.06 + 0.72 * fresnel) + vec3(1.0, 0.94, 0.82) * specGGX;",
"        } else if (u_shape < 1.5) {",
"          float fresnel = 0.06 + 0.94 * pow(1.0 - ndv, 4.2);",
"          vec3 rR = refract(rd, n, 1.0 / 1.51);",
"          vec3 rG = refract(rd, n, 1.0 / 1.54);",
"          vec3 rB = refract(rd, n, 1.0 / 1.58);",
"          vec3 refr = vec3(sampleStudioEnv(rR).r * 1.2 + sampleStudioEnv(reflect(rR, -n)).r * 0.4, sampleStudioEnv(rG).g * 1.15, sampleStudioEnv(rB).b * 1.25 + sampleStudioEnv(reflect(rB, -n)).b * 0.45);",
"          float thick = calcThickness(pos - n * 0.02, rd);",
"          vec3 tintAbs = exp(-vec3(0.18, 0.12, 0.06) * (0.28 + thick));",
"          float specGGX = ggxNDF(ndh, 0.075) * (0.35 + fresnel) * ndl * 0.34;",
"          col = refr * tintAbs * (1.0 - fresnel * 0.65) + envRefl * (0.26 + 0.90 * fresnel) + vec3(1.0, 0.96, 0.88) * specGGX + vec3(0.85, 0.70, 0.44) * pow(1.0 - ndv, 2.8) * 0.42;",
"        } else {",
"          float fresnel = 0.14 + 0.86 * pow(1.0 - ndv, 4.0);",
"          float specGGX = ggxNDF(ndh, 0.095) * (0.35 + 0.65 * fresnel) * ndl * 0.36;",
"          float ridge = clamp(pos.y * 4.2 + 0.45, 0.0, 1.0);",
"          vec3 deepMetal = mix(vec3(0.012, 0.024, 0.032), vec3(0.055, 0.22, 0.20), ridge);",
"          col = deepMetal * (0.24 * ao + 0.65 * ndl * sh) + envRefl * (0.22 + 0.84 * fresnel) + vec3(0.95, 0.84, 0.62) * specGGX + vec3(0.28, 0.82, 0.74) * pow(1.0 - ndv, 2.8) * 0.22 * ridge;",
"        }",
"      }",
"    }",
"  }",
"",
"  if (u_split > 0.02 && u_split < 0.98 && abs(v_uv.x - u_split) * u_res.x < 1.2) {",
"    col = vec3(0.898, 0.757, 0.522);",
"  }",
"",
"  col *= clamp(1.0 - 0.16 * dot(p, p), 0.78, 1.0);",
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
var adaptiveDpr = Math.min(window.devicePixelRatio || 1, (opts && opts.maxDpr) || 1.6);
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
var cw = Math.max(280, Math.round((rect.width || 480) * adaptiveDpr));
var ch = Math.max(220, Math.round((rect.height || 340) * adaptiveDpr));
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
gl.uniform1f(loc.hasTex, hasTex);
gl.uniform1f(loc.sss, st.sss !== undefined ? st.sss : 0.78);
gl.uniform1f(loc.ior, st.ior !== undefined ? st.ior : 1.62);
gl.uniform1f(loc.roughBias, st.roughBias !== undefined ? st.roughBias : 0.24);
gl.uniform1f(loc.nrmStr, st.nrmStr !== undefined ? st.nrmStr : 1.8);
gl.uniform1f(loc.metalBias, st.metalBias !== undefined ? st.metalBias : 0.04);
var tint = st.tint || [0.16, 0.85, 0.56];
gl.uniform3f(loc.tint, tint[0], tint[1], tint[2]);
gl.drawArrays(gl.TRIANGLES, 0, 6);
var ms = performance.now() - t0;
frameCount += 1;
if (frameCount > 4 && ms > 38 && adaptiveDpr > 0.7) adaptiveDpr = Math.max(0.7, adaptiveDpr - 0.12);
return ms;
}
};
}
function initHeroOpticalStage() {
var wrap = document.getElementById("hero-3d-wrap");
var canvas = document.getElementById("hero-3d-canvas");
if (!wrap || !canvas) return;
var eng = createStage(canvas, { maxDpr: 1.6 });
if (!eng) {
if (window.switchHeroStage) window.switchHeroStage("vid0");
return;
}
document.documentElement.setAttribute("data-home-3d", eng.kind);
var st = {
active: true,
visible: true,
shape: 0,
splitPos: 0.42,
splitTarget: 0.42,
splitVel: 0.0,
orbitX: 0.28,
orbitY: 0.14,
velX: 0.0,
velY: 0.0,
lightX: 0.0,
lightY: 0.0,
lightTx: 0.0,
lightTy: 0.0,
zoom: 1.0,
zoomTarget: 1.0
};
var splitLine = document.getElementById("hero-3d-split");
var dragMode = "";
var px = 0;
var py = 0;
function moveSplit(clientX) {
var r = wrap.getBoundingClientRect();
if (r.width > 20) st.splitTarget = Math.max(0.12, Math.min(0.88, (clientX - r.left) / r.width));
}
wrap.addEventListener("pointerdown", function (ev) {
var r = wrap.getBoundingClientRect();
var rel = (ev.clientX - r.left) / Math.max(1, r.width);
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
st.lightTx = ((ev.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.4;
st.lightTy = -((ev.clientY - r.top) / Math.max(1, r.height) - 0.5) * 1.1;
});
window.addEventListener("pointermove", function (ev) {
if (dragMode === "split") { moveSplit(ev.clientX); return; }
if (dragMode === "orbit") {
var dx = ev.clientX - px;
var dy = ev.clientY - py;
px = ev.clientX;
py = ev.clientY;
st.orbitX += dx * 0.009;
st.orbitY = Math.max(-0.8, Math.min(0.8, st.orbitY + dy * 0.007));
st.velX = dx * 0.14;
st.velY = dy * 0.10;
}
});
window.addEventListener("pointerup", function () { dragMode = ""; });
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (entries) {
st.visible = entries[0] ? entries[0].isIntersecting : true;
}, { threshold: 0.05 });
io.observe(wrap);
}
var lastTs = 0;
function tick(ts) {
var dt = lastTs ? Math.min(0.035, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
lastTs = ts;
if (st.active && st.visible && !document.hidden) {
var f = -170.0 * (st.splitPos - st.splitTarget) - 22.0 * st.splitVel;
st.splitVel += f * dt;
st.splitPos = Math.max(0.10, Math.min(0.90, st.splitPos + st.splitVel * dt));
st.orbitX += st.velX * dt;
st.orbitY = Math.max(-0.8, Math.min(0.8, st.orbitY + st.velY * dt));
var damp = Math.exp(-5.2 * dt);
st.velX *= damp;
st.velY *= damp;
st.lightX += (st.lightTx - st.lightX) * Math.min(1.0, dt * 8.0);
st.lightY += (st.lightTy - st.lightY) * Math.min(1.0, dt * 8.0);
st.zoom += (st.zoomTarget - st.zoom) * Math.min(1.0, dt * 8.0);
if (splitLine) splitLine.style.left = (st.splitPos * 100).toFixed(2) + "%";
eng.render({
timeSec: ts / 1000,
split: st.splitPos,
orbitX: st.orbitX,
orbitY: st.orbitY,
lightX: st.lightX,
lightY: st.lightY,
shape: st.shape,
zoom: st.zoom
});
}
window.requestAnimationFrame(tick);
}
window.requestAnimationFrame(tick);
window.PhysMatHero3D = {
setMode: function (shapeIdx) {
st.active = true;
st.shape = Number(shapeIdx) || 0;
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
var wave = Math.sin(u * 12.0 + Math.cos(v * 9.0) * 1.4) * 0.5 + 0.5;
var grain = Math.sin(u * 38.0 - v * 28.0) * 0.5 + 0.5;
var rad = Math.hypot(u - 0.5, v - 0.5);
var o = (y * w + x) * 4;
if (kind === "albedo") {
d[o] = Math.round(28 + wave * 42);
d[o + 1] = Math.round(108 + wave * 82 + grain * 18);
d[o + 2] = Math.round(74 + wave * 46);
} else if (kind === "normal") {
d[o] = Math.round(110 + (wave - 0.5) * 90);
d[o + 1] = Math.round(118 + (grain - 0.5) * 85);
d[o + 2] = 242;
} else if (kind === "roughness") {
var rv = Math.round(48 + grain * 120 + wave * 35);
d[o] = rv; d[o + 1] = rv; d[o + 2] = rv;
} else if (kind === "metallic") {
var mv = Math.round(16 + Math.pow(wave, 3.0) * 190);
d[o] = mv; d[o + 1] = Math.round(mv * 0.94); d[o + 2] = Math.round(mv * 0.82);
} else {
var tv = Math.round(Math.max(15, Math.min(250, (1.15 - rad * 1.45) * 215 + wave * 32)));
d[o] = Math.round(tv * 0.42);
d[o + 1] = Math.round(tv * 0.95);
d[o + 2] = Math.round(tv * 0.68);
}
d[o + 3] = 235;
}
}
ctx.putImageData(img, 0, 0);
}
function initExplodedChannelStack() {
var sec = document.getElementById("optical-exploded-3d");
var stack = document.getElementById("exploded-stack-stage");
if (!sec || !stack) return;
var layers = stack.querySelectorAll(".exp-layer");
for (var i = 0; i < layers.length; i++) {
var cv = layers[i].querySelector("canvas");
if (cv) drawLayerPreview(cv, layers[i].getAttribute("data-ch") || "albedo");
}
var spread = 0.55;
var spreadTarget = 0.55;
var spreadVel = 0.0;
var tiltX = 56;
var tiltZ = -34;
var tiltTx = 56;
var tiltTz = -34;
var activeIdx = 0;
function highlightLayer(idx) {
activeIdx = idx;
for (var k = 0; k < layers.length; k++) {
layers[k].classList.toggle("is-focus", k === idx);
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
tiltTx = 56 - ny * 10;
tiltTz = -34 + nx * 14;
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
var dt = lastTs ? Math.min(0.035, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
lastTs = ts;
if (visible && !document.hidden) {
computeScrollSpread();
var f = -140.0 * (spread - spreadTarget) - 24.0 * spreadVel;
spreadVel += f * dt;
spread += spreadVel * dt;
tiltX += (tiltTx - tiltX) * Math.min(1.0, dt * 7.0);
tiltZ += (tiltTz - tiltZ) * Math.min(1.0, dt * 7.0);
var gap = 22 + spread * 32;
for (var k = 0; k < layers.length; k++) {
var z = (2 - k) * gap + (k === activeIdx ? 12 : 0);
layers[k].style.zIndex = String(10 - k);
layers[k].style.transform =
"translate(-50%, -50%) rotateX(" + tiltX.toFixed(2) + "deg) rotateZ(" + tiltZ.toFixed(2) + "deg) translateZ(" + z.toFixed(1) + "px)";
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
