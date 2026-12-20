(function () {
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
"uniform float u_mode;",
"uniform float u_ivory;",
"uniform float u_has_user_tex;",
"uniform sampler2D u_tex_albedo;",
"uniform sampler2D u_tex_nrm_thk;",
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
"vec3 toObjectSpace(vec3 p) {",
"  vec3 q = p;",
"  if (u_mode < 0.5) {",
"    q.xz = rot2(u_orbit.x + u_time * 0.22) * q.xz;",
"    q.yz = rot2(u_orbit.y + 0.22) * q.yz;",
"  } else if (u_mode < 1.5) {",
"    q.xz = rot2(u_orbit.x + u_time * 0.25) * q.xz;",
"    q.yz = rot2(u_orbit.y + 0.16 * sin(u_time * 0.45)) * q.yz;",
"  } else {",
"    q.xz = rot2(u_orbit.x + u_time * 0.16) * q.xz;",
"    q.yz = rot2(u_orbit.y - 0.48) * q.yz;",
"  }",
"  return q;",
"}",
"",
"float sdJadeSculpture(vec3 p) {",
"  vec3 q = toObjectSpace(p);",
"  float ang = atan(q.z, q.x);",
"  vec2 tq = vec2(length(q.xz) - 0.80, q.y);",
"  tq = rot2(ang * 1.5) * tq;",
"  float flute = 0.018 * sin(ang * 10.0) * cos(atan(tq.y, tq.x) * 2.0);",
"  vec2 rib = abs(tq) - vec2(0.19, 0.085);",
"  float dRing = length(max(rib, 0.0)) + min(max(rib.x, rib.y), 0.0) - 0.085 + flute;",
"  float dCore = length(q) - 0.28;",
"  return smin(dRing, dCore, 0.12);",
"}",
"",
"float sdCrystal(vec3 p) {",
"  vec3 q = toObjectSpace(p);",
"  vec3 a = abs(q);",
"  float oct = (a.x + a.y + a.z - 1.08) * 0.57735027;",
"  vec3 b = abs(vec3(rot2(0.785398) * q.xz, q.y));",
"  float oct2 = (b.x + b.y + b.z - 1.02) * 0.57735027;",
"  float crown = abs(q.y) - 0.68;",
"  return max(max(oct, oct2), crown) - 0.025;",
"}",
"",
"float sdWaveManifold(vec3 p) {",
"  vec3 q = toObjectSpace(p);",
"  float r = length(q.xz);",
"  float env = exp(-r * r * 0.55);",
"  float h = 0.19 * env * (cos(6.8 * r - u_time * 2.1) + 0.35 * cos(4.2 * q.x - 3.6 * q.z + u_time * 1.5));",
"  float slab = abs(q.y - h) - (0.048 + 0.022 * env);",
"  float rim = r - 1.18;",
"  return max(slab, rim) - 0.022;",
"}",
"",
"float mapObj(vec3 p) {",
"  if (u_mode < 0.5) return sdJadeSculpture(p);",
"  if (u_mode < 1.5) return sdCrystal(p);",
"  return sdWaveManifold(p);",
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
"    if (res < 0.02 || t > 4.0) break;",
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
"  vec2 uvX = fract(objPos.zy * 0.62 + 0.5);",
"  vec2 uvY = fract(objPos.xz * 0.62 + 0.5);",
"  vec2 uvZ = fract(objPos.xy * 0.62 + 0.5);",
"  return texture2D(tex, uvX) * w.x + texture2D(tex, uvY) * w.y + texture2D(tex, uvZ) * w.z;",
"}",
"",
"vec3 sampleStudioEnv(vec3 rd) {",
"  vec3 envDark = mix(vec3(0.002, 0.003, 0.005), vec3(0.014, 0.017, 0.024), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
"  vec3 envLight = mix(vec3(0.55, 0.52, 0.46), vec3(0.92, 0.90, 0.85), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));",
"  vec3 env = mix(envDark, envLight, u_ivory);",
"  float sbTop = smoothstep(0.58, 0.90, rd.y) * smoothstep(0.54, 0.18, abs(rd.x - 0.10)) * smoothstep(0.52, 0.14, abs(rd.z + 0.18));",
"  float stripL = smoothstep(0.76, 0.96, dot(rd, normalize(vec3(-0.78, 0.36, -0.45))));",
"  float stripR = smoothstep(0.76, 0.96, dot(rd, normalize(vec3(0.80, 0.24, -0.46))));",
"  float horizon = exp(-abs(rd.y + 0.08) * 14.0) * 0.32;",
"  env += vec3(2.8, 2.65, 2.40) * sbTop * mix(1.0, 0.72, u_ivory);",
"  env += vec3(1.85, 1.48, 0.95) * stripL * 0.92;",
"  env += vec3(0.45, 1.35, 1.20) * stripR * 0.65;",
"  env += mix(vec3(0.35, 0.42, 0.48), vec3(0.20, 0.18, 0.15), u_ivory) * horizon;",
"  return env;",
"}",
"",
"vec3 acesToneMap(vec3 x) {",
"  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;",
"  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);",
"}",
"",
"void main() {",
"  vec2 frag = gl_FragCoord.xy;",
"  vec2 p = (frag - 0.5 * u_res) / min(u_res.x, u_res.y);",
"  bool isPhysicsRight = v_uv.x >= u_split;",
"",
"  float aspect = u_res.x / max(u_res.y, 1.0);",
"  float camDist = aspect < 1.0 ? 4.55 : 3.75;",
"  vec3 ro = vec3(0.0, 0.54, camDist);",
"  vec3 target = vec3(0.0, -0.05, 0.0);",
"  vec3 fwd = normalize(target - ro);",
"  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));",
"  vec3 up = cross(right, fwd);",
"  vec3 rd = normalize(fwd * 1.92 + right * p.x + up * p.y);",
"",
"  vec3 keyDir = normalize(vec3(-0.52 + u_light.x * 0.55, 0.80 + u_light.y * 0.22, 0.58));",
"  vec3 backDir = normalize(vec3(0.56 - u_light.x * 0.35, 0.32, -0.76));",
"",
"  vec3 bgObs = mix(vec3(0.0022, 0.0026, 0.0044), vec3(0.0075, 0.0092, 0.0145), exp(-dot(p, p) * 1.75));",
"  vec3 bgIvo = mix(vec3(0.84, 0.81, 0.75), vec3(0.935, 0.918, 0.885), exp(-dot(p, p) * 1.35));",
"  vec3 col = mix(bgObs, bgIvo, u_ivory);",
"",
"  float floorY = -1.14;",
"  float tFloor = (floorY - ro.y) / rd.y;",
"  if (tFloor > 0.0 && tFloor < 16.0) {",
"    vec3 fp = ro + rd * tFloor;",
"    float distFade = exp(-dot(fp.xz, fp.xz) * 0.18);",
"    float sh = calcSoftShadow(fp + vec3(0.0, 0.01, 0.0), keyDir);",
"    vec3 fBase = mix(vec3(0.0038, 0.0044, 0.0072), vec3(0.82, 0.79, 0.73), u_ivory);",
"    float caustic = 0.0;",
"    if (isPhysicsRight) {",
"      float r2 = dot(fp.xz - vec2(0.16, -0.06), fp.xz - vec2(0.16, -0.06));",
"      float rip = 0.5 + 0.5 * sin(8.5 * fp.x + u_time * 1.3) * cos(8.5 * fp.z - u_time * 1.0);",
"      caustic = exp(-r2 * 1.85) * (0.28 + 0.72 * rip);",
"    }",
"    vec3 cTint = u_mode < 0.5 ? vec3(0.08, 0.48, 0.34) : (u_mode < 1.5 ? vec3(0.68, 0.56, 0.34) : vec3(0.14, 0.55, 0.52));",
"    vec3 floorCol = fBase * (0.45 + 0.55 * sh) + cTint * caustic * mix(0.28, 0.14, u_ivory);",
"    float ringLine = smoothstep(0.010, 0.0, abs(length(fp.xz) - 1.24)) * 0.11;",
"    floorCol += mix(vec3(0.85, 0.70, 0.42), vec3(0.36, 0.28, 0.22), u_ivory) * ringLine;",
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
"    if (t > 9.0) break;",
"  }",
"",
"  if (hit) {",
"    vec3 pos = ro + rd * t;",
"    vec3 n = calcNormal(pos);",
"    vec3 v = -rd;",
"    float ao = calcAO(pos, n);",
"    float sh = calcSoftShadow(pos + n * 0.015, keyDir);",
"",
"    if (u_has_user_tex > 0.5) {",
"      // P3 LIVE USER 5-CHANNEL PBR+SSS ASSET PROJECTION ON 3D MANIFOLD",
"      vec3 objPos = toObjectSpace(pos);",
"      vec3 objNrm = normalize(toObjectSpace(pos + n * 0.02) - objPos);",
"      vec4 albRough = sampleTriplanar(u_tex_albedo, objPos, objNrm);",
"      vec4 nrmThk = sampleTriplanar(u_tex_nrm_thk, objPos, objNrm);",
"      vec3 baseLin = pow(clamp(albRough.rgb, 0.005, 0.92), vec3(2.2));",
"      float rough = clamp(albRough.a, 0.08, 0.65);",
"      float texThick = clamp(nrmThk.a, 0.06, 0.96);",
"",
"      if (!isPhysicsRight) {",
"        // Left baseline: flat albedo without Sobel tangent normal, GGX microfacet, or Beer-Lambert SSS",
"        float ndlFlat = max(dot(n, keyDir), 0.0);",
"        col = baseLin * (0.18 * ao + 0.80 * ndlFlat * sh);",
"      } else {",
"        // Right WishEngine: Sobel normal bump + calibrated GGX + volumetric Beer-Lambert subsurface scattering",
"        vec3 tUp = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
"        vec3 tang = normalize(cross(tUp, n));",
"        vec3 bitang = cross(n, tang);",
"        vec3 tsN = normalize(nrmThk.rgb * 2.0 - 1.0);",
"        vec3 nPert = normalize(n + (tang * tsN.x + bitang * tsN.y) * 0.55);",
"",
"        float ndvP = max(dot(nPert, v), 0.001);",
"        float ndlP = max(dot(nPert, keyDir), 0.0);",
"        vec3 hP = normalize(keyDir + v);",
"        float ndhP = max(dot(nPert, hP), 0.0);",
"        float F0 = 0.048;",
"        float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndvP, 5.0);",
"        float specGGX = ggxNDF(ndhP, rough * rough) * fresnel * ndlP * 0.34;",
"        vec3 envRefl = sampleStudioEnv(reflect(rd, nPert));",
"",
"        float geomThick = calcThickness(pos - nPert * 0.03, normalize(backDir + nPert * 0.25));",
"        vec3 sigmaUser = max(vec3(0.45), (vec3(1.0) - baseLin) * 3.8 + 0.55);",
"        vec3 transSSS = exp(-sigmaUser * (0.24 + geomThick * (0.65 + texThick * 0.85)));",
"        float wrapDiff = max(0.0, (dot(nPert, keyDir) + 0.38) / 1.38);",
"        float backLobe = pow(clamp(dot(v, -backDir + nPert * 0.42), 0.0, 1.0), 2.3);",
"",
"        vec3 bodyCol = baseLin * (0.22 * ao + 0.88 * wrapDiff * sh)",
"          + (baseLin * 0.72 + vec3(0.08, 0.16, 0.12)) * transSSS * (0.22 + 0.85 * backLobe);",
"        col = bodyCol * (1.0 - fresnel * 0.48) + envRefl * (0.08 + 0.68 * fresnel) * (1.0 - rough * 0.55) + vec3(1.0, 0.96, 0.88) * specGGX;",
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
"        vec3 refl = reflect(rd, n);",
"        vec3 envRefl = sampleStudioEnv(refl);",
"",
"        if (u_mode < 0.5) {",
"          float F0 = 0.048;",
"          float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);",
"          float specGGX = ggxNDF(ndh, 0.13) * fresnel * ndl * 0.22;",
"          float thickBack = calcThickness(pos - n * 0.03, normalize(backDir + n * 0.30));",
"          float thickView = calcThickness(pos - n * 0.03, rd);",
"          vec3 sigmaJade = vec3(4.6, 1.55, 2.25);",
"          vec3 transBack = exp(-sigmaJade * (0.35 + thickBack * 1.75));",
"          vec3 transFront = exp(-sigmaJade * (0.28 + thickView * 1.45));",
"          float wrapDiff = max(0.0, (dot(n, keyDir) + 0.42) / 1.42);",
"          float backLobe = pow(clamp(dot(v, -backDir + n * 0.42), 0.0, 1.0), 2.4);",
"          vec3 coreJade = vec3(0.008, 0.052, 0.038);",
"          vec3 midCeladon = vec3(0.095, 0.34, 0.245);",
"          vec3 warmEdge = vec3(0.42, 0.56, 0.36);",
"          vec3 bodyCol = coreJade * (0.26 * ao + 0.90 * wrapDiff * sh)",
"            + midCeladon * transFront * (0.22 + 0.48 * wrapDiff) * ao",
"            + warmEdge * transBack * (0.14 + 0.85 * backLobe);",
"          col = bodyCol * (1.0 - fresnel * 0.55) + envRefl * (0.06 + 0.72 * fresnel) + vec3(1.0, 0.94, 0.82) * specGGX;",
"        } else if (u_mode < 1.5) {",
"          float fresnel = 0.06 + 0.94 * pow(1.0 - ndv, 4.2);",
"          vec3 rDirR = refract(rd, n, 1.0 / 1.51);",
"          vec3 rDirG = refract(rd, n, 1.0 / 1.54);",
"          vec3 rDirB = refract(rd, n, 1.0 / 1.58);",
"          vec3 refrR = sampleStudioEnv(rDirR);",
"          vec3 refrG = sampleStudioEnv(rDirG);",
"          vec3 refrB = sampleStudioEnv(rDirB);",
"          vec3 bounceR = sampleStudioEnv(reflect(rDirR, -n));",
"          vec3 bounceB = sampleStudioEnv(reflect(rDirB, -n));",
"          vec3 dispersed = vec3(refrR.r * 1.2 + bounceR.r * 0.42, refrG.g * 1.15, refrB.b * 1.25 + bounceB.b * 0.48);",
"          float thick = calcThickness(pos - n * 0.02, rd);",
"          vec3 tintAbs = exp(-mix(vec3(0.18, 0.12, 0.06), vec3(1.85, 0.72, 0.42), u_ivory) * (0.28 + thick));",
"          float specGGX = ggxNDF(ndh, 0.075) * (0.35 + fresnel) * ndl * 0.34;",
"          float edgeChampagne = pow(1.0 - ndv, 2.8) * 0.46;",
"          col = dispersed * tintAbs * mix(1.0 - fresnel * 0.65, 0.56, u_ivory) + envRefl * mix(0.28 + 0.92 * fresnel, 0.09 + 0.42 * fresnel, u_ivory) + vec3(1.0, 0.96, 0.88) * specGGX;",
"          col += mix(vec3(0.85, 0.70, 0.44), vec3(0.76, 0.28, 0.18), u_ivory) * edgeChampagne;",
"        } else {",
"          float fresnel = 0.14 + 0.86 * pow(1.0 - ndv, 4.0);",
"          float specGGX = ggxNDF(ndh, 0.095) * (0.35 + 0.65 * fresnel) * ndl * 0.36;",
"          float ridge = clamp(pos.y * 4.2 + 0.45, 0.0, 1.0);",
"          vec3 deepMetal = mix(vec3(0.012, 0.024, 0.032), vec3(0.055, 0.22, 0.20), ridge);",
"          col = deepMetal * (0.24 * ao + 0.65 * ndl * sh) + envRefl * (0.22 + 0.84 * fresnel) + vec3(0.95, 0.84, 0.62) * specGGX;",
"          col += vec3(0.28, 0.82, 0.74) * pow(1.0 - ndv, 2.8) * 0.22 * ridge;",
"        }",
"      }",
"    }",
"  }",
"",
"  float vig = 1.0 - 0.16 * dot(p, p);",
"  col *= clamp(vig, 0.78, 1.0);",
"  col = acesToneMap(col);",
"  col = pow(col, vec3(1.0 / 2.2));",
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
function makeDummyTex(gl, rgba) {
var tex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba));
return tex;
}
function uploadTexCanvas(gl, tex, srcCanvas) {
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
}
function createOptics3DEngine(canvas) {
var gl = null;
var engineKind = "raytrace3d";
var adaptiveDpr = 1.0;
var hasUserTex = 0.0;
var texAlbedo = null;
var texNrmThk = null;
try {
gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true })
|| canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
} catch (e) {
gl = null;
}
var prog = null;
var loc = null;
if (gl) {
var vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
var fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
if (vs && fs) {
prog = gl.createProgram();
gl.attachShader(prog, vs);
gl.attachShader(prog, fs);
gl.linkProgram(prog);
if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
var buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
var aPos = gl.getAttribLocation(prog, "a_pos");
gl.enableVertexAttribArray(aPos);
gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
texAlbedo = makeDummyTex(gl, [128, 128, 128, 96]);
texNrmThk = makeDummyTex(gl, [128, 128, 255, 160]);
loc = {
res: gl.getUniformLocation(prog, "u_res"),
time: gl.getUniformLocation(prog, "u_time"),
split: gl.getUniformLocation(prog, "u_split"),
orbit: gl.getUniformLocation(prog, "u_orbit"),
light: gl.getUniformLocation(prog, "u_light"),
mode: gl.getUniformLocation(prog, "u_mode"),
ivory: gl.getUniformLocation(prog, "u_ivory"),
hasUserTex: gl.getUniformLocation(prog, "u_has_user_tex"),
texAlbedo: gl.getUniformLocation(prog, "u_tex_albedo"),
texNrmThk: gl.getUniformLocation(prog, "u_tex_nrm_thk")
};
engineKind = (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) ? "webgl2" : "webgl1";
} else {
gl = null;
}
} else {
gl = null;
}
}
document.documentElement.setAttribute("data-3d-engine", engineKind);
document.documentElement.setAttribute("data-3d-user-tex", "false");
function renderFallback2D(st) {
var ctx = canvas.getContext("2d");
if (!ctx) return;
var w = canvas.width, h = canvas.height;
ctx.fillStyle = st.ivory ? "#EFEAE0" : "#08090D";
ctx.fillRect(0, 0, w, h);
}
var frameCount = 0;
return {
kind: engineKind,
setUserTextures: function (albedoCanvas, nrmThkCanvas) {
if (gl && texAlbedo && texNrmThk && albedoCanvas && nrmThkCanvas) {
uploadTexCanvas(gl, texAlbedo, albedoCanvas);
uploadTexCanvas(gl, texNrmThk, nrmThkCanvas);
hasUserTex = 1.0;
document.documentElement.setAttribute("data-3d-user-tex", "true");
return true;
}
return false;
},
clearUserTextures: function () {
hasUserTex = 0.0;
document.documentElement.setAttribute("data-3d-user-tex", "false");
},
hasUserTexture: function () {
return hasUserTex > 0.5;
},
render: function (st) {
var rect = canvas.getBoundingClientRect();
var maxDpr = Math.min(window.devicePixelRatio || 1, 1.75);
var w = Math.max(320, Math.round(rect.width * adaptiveDpr));
var h = Math.max(220, Math.round(rect.height * adaptiveDpr));
if (canvas.width !== w || canvas.height !== h) {
canvas.width = w;
canvas.height = h;
}
if (gl && prog && loc) {
var t0 = performance.now();
gl.viewport(0, 0, w, h);
gl.useProgram(prog);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, texAlbedo);
gl.uniform1i(loc.texAlbedo, 0);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, texNrmThk);
gl.uniform1i(loc.texNrmThk, 1);
gl.uniform2f(loc.res, w, h);
gl.uniform1f(loc.time, st.timeSec);
gl.uniform1f(loc.split, st.split);
gl.uniform2f(loc.orbit, st.orbitX, st.orbitY);
gl.uniform2f(loc.light, st.lightX, st.lightY);
gl.uniform1f(loc.mode, st.mode);
gl.uniform1f(loc.ivory, st.ivory ? 1.0 : 0.0);
gl.uniform1f(loc.hasUserTex, hasUserTex);
gl.drawArrays(gl.TRIANGLES, 0, 6);
var dtMs = performance.now() - t0;
frameCount += 1;
if (frameCount > 3 && dtMs > 45 && adaptiveDpr > 0.65) {
adaptiveDpr = Math.max(0.65, adaptiveDpr - 0.12);
} else if (frameCount > 3 && dtMs < 14 && adaptiveDpr < maxDpr) {
adaptiveDpr = Math.min(maxDpr, adaptiveDpr + 0.08);
}
} else {
renderFallback2D(st);
}
}
};
}
window.__WISH_CREATE_3D__ = createOptics3DEngine;
})();

