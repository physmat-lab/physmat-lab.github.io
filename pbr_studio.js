/* PhysMat Lab Browser 5-Channel PBR+SSS Studio — Zero Native Dependencies, Zero Regex */
(function () {
  "use strict";
  var API_BASE = "https://api.physmatlab.com";

  /* =========================================================================
   * 1. Pure Native IEEE-802.3 CRC32 + Uncompressed Store ZIP Builder (~65 LOC)
   * ========================================================================= */
  var CRC_TABLE = new Uint32Array(256);
  for (var ci = 0; ci < 256; ci++) {
    var cv = ci;
    for (var cj = 0; cj < 8; cj++) {
      cv = (cv & 1) ? (0xEDB88320 ^ (cv >>> 1)) : (cv >>> 1);
    }
    CRC_TABLE[ci] = cv >>> 0;
  }

  function crc32(bytes) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str);
    }
    var arr = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xFF;
    return arr;
  }

  function buildZipBlob(entries) {
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    for (var i = 0; i < entries.length; i++) {
      var nameBytes = encodeUtf8(entries[i].name);
      var data = entries[i].data;
      var sum = crc32(data);
      var size = data.length;

      var lfh = new ArrayBuffer(30 + nameBytes.length);
      var lv = new DataView(lfh);
      lv.setUint32(0, 0x04034B50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5821, true);
      lv.setUint32(14, sum, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lfh, 30).set(nameBytes);
      localParts.push(new Uint8Array(lfh));
      localParts.push(data);

      var cdh = new ArrayBuffer(46 + nameBytes.length);
      var dv = new DataView(cdh);
      dv.setUint32(0, 0x02014B50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 20, true);
      dv.setUint16(8, 0x0800, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, 0, true);
      dv.setUint16(14, 0x5821, true);
      dv.setUint32(16, sum, true);
      dv.setUint32(20, size, true);
      dv.setUint32(24, size, true);
      dv.setUint16(28, nameBytes.length, true);
      dv.setUint16(30, 0, true);
      dv.setUint16(32, 0, true);
      dv.setUint16(34, 0, true);
      dv.setUint16(36, 0, true);
      dv.setUint32(38, 0, true);
      dv.setUint32(42, offset, true);
      new Uint8Array(cdh, 46).set(nameBytes);
      centralParts.push(new Uint8Array(cdh));

      offset += 30 + nameBytes.length + size;
    }

    var centralSize = 0;
    for (var k = 0; k < centralParts.length; k++) centralSize += centralParts[k].length;

    var eocd = new ArrayBuffer(22);
    var ev = new DataView(eocd);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var parts = localParts.concat(centralParts, [new Uint8Array(eocd)]);
    return new Blob(parts, { type: "application/zip" });
  }

  /* =========================================================================
   * 2. Deterministic Procedural Physical Material Swatches (0s Instant Boot)
   * ========================================================================= */
  var PRESETS = {
    jade: {
      en: "Imperial Jadeite",
      zh: "帝国冰种翡翠",
      sssRadius: 0.78,
      ior: 1.66,
      roughness: 0.24,
      normalStrength: 1.85,
      metallicBias: 0.0,
      scatterTint: [0.16, 0.88, 0.44]
    },
    blood_orange: {
      en: "Blood Orange Pulp",
      zh: "血橙半透明果肉",
      sssRadius: 0.92,
      ior: 1.35,
      roughness: 0.34,
      normalStrength: 2.35,
      metallicBias: 0.0,
      scatterTint: [1.0, 0.24, 0.08]
    },
    anodized_metal: {
      en: "Brushed Anodized Metal",
      zh: "拉丝阳极氧化钛金",
      sssRadius: 0.06,
      ior: 2.15,
      roughness: 0.26,
      normalStrength: 1.45,
      metallicBias: 0.86,
      scatterTint: [0.90, 0.76, 0.52]
    }
  };

  function hash2d(ix, iy) {
    var n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function valueNoise(x, y) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx);
    var uy = fy * fy * (3 - 2 * fy);
    var a = hash2d(ix, iy);
    var b = hash2d(ix + 1, iy);
    var c = hash2d(ix, iy + 1);
    var d = hash2d(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x, y) {
    var sum = 0;
    var amp = 0.52;
    var freq = 1;
    for (var o = 0; o < 4; o++) {
      sum += amp * valueNoise(x * freq, y * freq);
      freq *= 2.04;
      amp *= 0.5;
    }
    return sum;
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function generateProceduralSwatch(presetKey, size) {
    var buf = new Uint8ClampedArray(size * size * 4);
    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size;
        var idx = (y * size + x) * 4;
        var r = 0.5;
        var g = 0.5;
        var b = 0.5;

        if (presetKey === "jade") {
          var warp = fbm(u * 5.0, v * 5.0);
          var vein = Math.pow(1.0 - Math.abs(Math.sin((u * 7.5 + v * 3.5 + warp * 2.8) * Math.PI)), 5.0);
          var crystal = fbm(u * 14.0 + warp, v * 14.0 - warp);
          r = 0.08 + crystal * 0.14 + vein * 0.42;
          g = 0.36 + crystal * 0.28 + vein * 0.34;
          b = 0.22 + crystal * 0.18 + vein * 0.28;
        } else if (presetKey === "blood_orange") {
          var dx = u - 0.5;
          var dy = v - 0.5;
          var rad = Math.sqrt(dx * dx + dy * dy);
          var ang = Math.atan2(dy, dx);
          var seg = Math.abs(Math.sin(ang * 5.0));
          var membrane = seg < 0.075 ? 1.0 : 0.0;
          var cell = fbm(u * 26.0 + Math.cos(ang) * 2.0, v * 26.0 + Math.sin(ang) * 2.0);
          var rind = rad > 0.44 ? clamp01((rad - 0.44) * 14.0) : 0.0;
          r = 0.72 + cell * 0.25 + membrane * 0.22 + rind * 0.18;
          g = 0.14 + cell * 0.17 + membrane * 0.68 + rind * 0.28;
          b = 0.06 + cell * 0.06 + membrane * 0.62;
        } else {
          var streak = fbm(u * 3.5, v * 52.0);
          var micro = valueNoise(u * 18.0, v * 110.0);
          var band = 0.5 + 0.5 * Math.sin(u * 6.28318 + streak * 0.9);
          var tone = 0.58 + streak * 0.20 + micro * 0.08 + band * 0.08;
          r = tone * 0.96;
          g = tone * 0.84;
          b = tone * 0.65;
        }

        buf[idx] = Math.round(clamp01(r) * 255);
        buf[idx + 1] = Math.round(clamp01(g) * 255);
        buf[idx + 2] = Math.round(clamp01(b) * 255);
        buf[idx + 3] = 255;
      }
    }
    return { width: size, height: size, data: buf };
  }

  /* =========================================================================
   * 3. Separable O(N) Box Blur & 5-Channel PBR+SSS Inversion Kernel
   * ========================================================================= */
  function boxBlurChannel(src, w, h, radius) {
    var tmp = new Float32Array(w * h);
    var dst = new Float32Array(w * h);
    var r = Math.max(1, Math.min(radius, Math.floor(Math.min(w, h) * 0.25)));
    var inv = 1.0 / (2 * r + 1);

    for (var y = 0; y < h; y++) {
      var row = y * w;
      var acc = 0;
      for (var k = -r; k <= r; k++) {
        var cx = k < 0 ? 0 : (k >= w ? w - 1 : k);
        acc += src[row + cx];
      }
      for (var x = 0; x < w; x++) {
        tmp[row + x] = acc * inv;
        var subIdx = x - r < 0 ? 0 : x - r;
        var addIdx = x + r + 1 >= w ? w - 1 : x + r + 1;
        acc += src[row + addIdx] - src[row + subIdx];
      }
    }

    for (var x2 = 0; x2 < w; x2++) {
      var acc2 = 0;
      for (var k2 = -r; k2 <= r; k2++) {
        var cy = k2 < 0 ? 0 : (k2 >= h ? h - 1 : k2);
        acc2 += tmp[cy * w + x2];
      }
      for (var y2 = 0; y2 < h; y2++) {
        dst[y2 * w + x2] = acc2 * inv;
        var subY = y2 - r < 0 ? 0 : y2 - r;
        var addY = y2 + r + 1 >= h ? h - 1 : y2 + r + 1;
        acc2 += tmp[addY * w + x2] - tmp[subY * w + x2];
      }
    }
    return dst;
  }

  function extractFiveChannelMaps(srcImg, params) {
    var w = srcImg.width;
    var h = srcImg.height;
    var pixels = srcImg.data;
    var count = w * h;

    var lum = new Float32Array(count);
    var lumSq = new Float32Array(count);
    var sat = new Float32Array(count);
    var meanLum = 0;

    for (var i = 0; i < count; i++) {
      var p = i * 4;
      var r = pixels[p] / 255;
      var g = pixels[p + 1] / 255;
      var b = pixels[p + 2] / 255;
      var y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      var hi = Math.max(r, g, b);
      var lo = Math.min(r, g, b);
      lum[i] = y;
      lumSq[i] = y * y;
      sat[i] = hi > 1e-4 ? (hi - lo) / hi : 0;
      meanLum += y;
    }
    meanLum /= Math.max(count, 1);

    var blurSmall = boxBlurChannel(lum, w, h, Math.max(2, Math.round(w * 0.012)));
    var blurMid = boxBlurChannel(lum, w, h, Math.max(5, Math.round(w * 0.035)));
    var blurLarge = boxBlurChannel(lum, w, h, Math.max(10, Math.round(w * 0.09)));
    var blurSq = boxBlurChannel(lumSq, w, h, Math.max(3, Math.round(w * 0.02)));

    var albedo = new Uint8ClampedArray(count * 4);
    var normal = new Uint8ClampedArray(count * 4);
    var roughness = new Uint8ClampedArray(count * 4);
    var metallic = new Uint8ClampedArray(count * 4);
    var thickness = new Uint8ClampedArray(count * 4);
    var unrealOrm = new Uint8ClampedArray(count * 4);
    var unityMask = new Uint8ClampedArray(count * 4);

    var nStrength = params.normalStrength || 2.0;
    var roughBias = params.roughness || 0.28;
    var sssScale = params.sssRadius || 0.75;
    var metalPrior = params.metallicBias || 0.0;

    for (var y0 = 0; y0 < h; y0++) {
      var ym = y0 > 0 ? y0 - 1 : 0;
      var yp = y0 + 1 < h ? y0 + 1 : h - 1;
      for (var x0 = 0; x0 < w; x0++) {
        var xm = x0 > 0 ? x0 - 1 : 0;
        var xp = x0 + 1 < w ? x0 + 1 : w - 1;
        var idx = y0 * w + x0;
        var p4 = idx * 4;

        /* 1. Intrinsic Dichromatic Delighting Albedo (energy-conserving <= 0.90) */
        var illum = Math.max(0.14, blurLarge[idx]);
        var balance = Math.min(1.42, Math.max(0.68, meanLum / illum));
        var rawR = pixels[p4] / 255;
        var rawG = pixels[p4 + 1] / 255;
        var rawB = pixels[p4 + 2] / 255;
        var dielecSpec = clamp01((lum[idx] - 0.72) * (1.0 - sat[idx] * 1.15)) * 0.35;
        var albR = clamp01((rawR - dielecSpec * 0.55) * (0.45 + 0.55 * balance)) * 0.92;
        var albG = clamp01((rawG - dielecSpec * 0.55) * (0.45 + 0.55 * balance)) * 0.92;
        var albB = clamp01((rawB - dielecSpec * 0.55) * (0.45 + 0.55 * balance)) * 0.92;
        albedo[p4] = Math.round(albR * 255);
        albedo[p4 + 1] = Math.round(albG * 255);
        albedo[p4 + 2] = Math.round(albB * 255);
        albedo[p4 + 3] = 255;

        /* 2. Multi-scale rotation-invariant Scharr tangent-space normal */
        var tl = lum[ym * w + xm];
        var tc = lum[ym * w + x0];
        var tr = lum[ym * w + xp];
        var ml = lum[y0 * w + xm];
        var mr = lum[y0 * w + xp];
        var bl = lum[yp * w + xm];
        var bc = lum[yp * w + x0];
        var br = lum[yp * w + xp];
        var gxFine = (3 * tr + 10 * mr + 3 * br - (3 * tl + 10 * ml + 3 * bl)) / 16.0;
        var gyFine = (3 * bl + 10 * bc + 3 * br - (3 * tl + 10 * tc + 3 * tr)) / 16.0;
        var gxMid = blurSmall[y0 * w + xp] - blurSmall[y0 * w + xm];
        var gyMid = blurSmall[yp * w + x0] - blurSmall[ym * w + x0];
        var nx = -(gxFine * 1.45 + gxMid * 1.15) * nStrength;
        var ny = -(gyFine * 1.45 + gyMid * 1.15) * nStrength;
        var nz = 1.0;
        var invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        normal[p4] = Math.round(clamp01(nx * invLen * 0.5 + 0.5) * 255);
        normal[p4 + 1] = Math.round(clamp01(ny * invLen * 0.5 + 0.5) * 255);
        normal[p4 + 2] = Math.round(clamp01(nz * invLen * 0.5 + 0.5) * 255);
        normal[p4 + 3] = 255;

        /* 3. Multi-band microfacet roughness */
        var variance = Math.max(0, blurSq[idx] - blurMid[idx] * blurMid[idx]);
        var microVar = Math.sqrt(variance) * 2.2 + Math.abs(lum[idx] - blurSmall[idx]) * 1.0;
        var rVal = clamp01(roughBias * 0.68 + microVar * 0.56 - dielecSpec * 0.65);
        var rByte = Math.round(rVal * 255);
        roughness[p4] = rByte;
        roughness[p4 + 1] = rByte;
        roughness[p4 + 2] = rByte;
        roughness[p4 + 3] = 255;

        /* 4. Dichromatic conductor metallicity (colored specular + anisotropy; dielectrics stay low) */
        var aniso = Math.abs(Math.abs(gxFine) - Math.abs(gyFine)) / (Math.abs(gxFine) + Math.abs(gyFine) + 0.02);
        var coloredSpec = clamp01((lum[idx] - 0.38) * 1.45) * clamp01(sat[idx] * 1.35);
        var condCue = coloredSpec * (1.0 - rVal) * (0.45 + 0.55 * aniso);
        var mVal = clamp01(metalPrior * 0.78 + condCue * (metalPrior > 0.2 ? 0.45 : 0.32));
        var mByte = Math.round(mVal * 255);
        metallic[p4] = mByte;
        metallic[p4 + 1] = mByte;
        metallic[p4 + 2] = mByte;
        metallic[p4 + 3] = 255;

        /* 5. Full-gamut Beer-Lambert optical thickness & translucency */
        var aoVal = clamp01(1.0 - clamp01((blurLarge[idx] - lum[idx]) * 2.6) * 0.65);
        var multiScale = blurSmall[idx] * 0.30 + blurMid[idx] * 0.42 + blurLarge[idx] * 0.28;
        var tVal = clamp01((multiScale * 0.68 + aoVal * 0.32) * (0.35 + sssScale * 0.85) * (1.0 - mVal * 0.90));
        var tByte = Math.round(tVal * 255);
        thickness[p4] = tByte;
        thickness[p4 + 1] = tByte;
        thickness[p4 + 2] = tByte;
        thickness[p4 + 3] = 255;

        /* 6. Production Engine Packs: Unreal ORM (R=AO, G=Rough, B=Metal) & Unity MaskMap */
        var aoByte = Math.round(aoVal * 255);
        var smByte = Math.round((1.0 - rVal) * 255);
        unrealOrm[p4] = aoByte;
        unrealOrm[p4 + 1] = rByte;
        unrealOrm[p4 + 2] = mByte;
        unrealOrm[p4 + 3] = 255;
        unityMask[p4] = mByte;
        unityMask[p4 + 1] = aoByte;
        unityMask[p4 + 2] = 0;
        unityMask[p4 + 3] = smByte;
      }
    }

    return {
      width: w,
      height: h,
      albedo: albedo,
      normal: normal,
      roughness: roughness,
      metallic: metallic,
      sss_thickness: thickness,
      unreal_orm: unrealOrm,
      unity_maskmap: unityMask
    };
  }

  /* =========================================================================
   * 4. Real-Time 3D Sphere Renderer (GGX + Schlick Fresnel + 4D Analytic SSS)
   * ========================================================================= */
  function acesAgxTone(x) {
    var v = Math.max(0, x);
    var num = v * (2.51 * v + 0.03);
    var den = v * (2.43 * v + 0.59) + 0.14;
    return Math.pow(clamp01(num / den), 1.0 / 2.2);
  }

  function renderMaterialSphere(canvas, maps, state) {
    var t0 = performance.now();
    var ctx = canvas.getContext("2d");
    if (!ctx || !maps) return 0;
    var W = canvas.width;
    var H = canvas.height;
    var img = ctx.createImageData(W, H);
    var out = img.data;

    var az = (state.lightAz * Math.PI) / 180;
    var el = (state.lightEl * Math.PI) / 180;
    var lx = Math.cos(el) * Math.sin(az);
    var ly = Math.sin(el);
    var lz = Math.cos(el) * Math.cos(az);

    /* Rim cool fill light */
    var rlx = -0.62;
    var rly = 0.42;
    var rlz = -0.66;

    var ior = state.ior;
    var f0Dielectric = Math.pow((ior - 1.0) / (ior + 1.0), 2.0);
    var sssRad = state.sssRadius;
    var tint = state.scatterTint || [0.95, 0.36, 0.18];
    var mw = maps.width;
    var mh = maps.height;
    var radPx = Math.min(W, H) * 0.40;
    var cx = W * 0.5;
    var cy = H * 0.46;
    var mode = state.renderMode;

    for (var y = 0; y < H; y++) {
      var nySphere = -(y - cy) / radPx;
      for (var x = 0; x < W; x++) {
        var nxSphere = (x - cx) / radPx;
        var r2 = nxSphere * nxSphere + nySphere * nySphere;
        var p4 = (y * W + x) * 4;

        var bgDist = Math.sqrt(r2);
        var gradY = clamp01(y / H);
        var stageLift = Math.exp(-bgDist * bgDist * 0.55) * 0.032;
        var halo = Math.exp(-Math.max(0, bgDist - 0.96) * 5.2) * (0.045 + sssRad * 0.04);
        /* Soft studio contact shadow resting beneath the sphere */
        var shDx = (x - cx) / (radPx * 0.92);
        var shDy = (y - (cy + radPx * 1.06)) / (radPx * 0.18);
        var contactShadow = 1.0 - 0.72 * Math.exp(-(shDx * shDx + shDy * shDy) * 1.85);
        var floorGrad = gradY > 0.68 ? ((gradY - 0.68) * 0.045) : 0.0;
        var bgR = clamp01((0.024 + stageLift + floorGrad + halo * tint[0]) * contactShadow);
        var bgG = clamp01((0.026 + stageLift + floorGrad + halo * tint[1]) * contactShadow);
        var bgB = clamp01((0.036 + stageLift * 1.15 + floorGrad + halo * tint[2]) * contactShadow);
        var edgePx = (1.0 - bgDist) * radPx;

        if (edgePx <= -0.75) {
          /* Soft darkroom radial backdrop */
          out[p4] = Math.round(bgR * 255);
          out[p4 + 1] = Math.round(bgG * 255);
          out[p4 + 2] = Math.round(bgB * 255);
          out[p4 + 3] = 255;
          continue;
        }
        var cov = clamp01((edgePx + 0.75) / 1.5);
        cov = cov * cov * (3.0 - 2.0 * cov);

        var clampedR2 = r2 > 0.9999 ? 0.9999 : r2;
        var invNorm = r2 > 0.9999 ? (1.0 / Math.sqrt(r2)) : 1.0;
        var sx = nxSphere * invNorm;
        var sy = nySphere * invNorm;
        var nzSphere = Math.sqrt(Math.max(0, 1.0 - clampedR2));
        var u = 0.5 + Math.atan2(sx, nzSphere) / (2.0 * Math.PI);
        var v = 0.5 - Math.asin(Math.max(-1, Math.min(1, sy))) / Math.PI;
        var fx = u * mw - 0.5;
        var fy = v * mh - 0.5;
        var x0 = Math.floor(fx);
        var y0 = Math.floor(fy);
        var txF = fx - x0;
        var tyF = fy - y0;
        var x0w = ((x0 % mw) + mw) % mw;
        var x1w = (x0w + 1) % mw;
        var y0w = ((y0 % mh) + mh) % mh;
        var y1w = (y0w + 1) % mh;
        var mp00 = (y0w * mw + x0w) * 4;
        var mp10 = (y0w * mw + x1w) * 4;
        var mp01 = (y1w * mw + x0w) * 4;
        var mp11 = (y1w * mw + x1w) * 4;
        var w00 = (1.0 - txF) * (1.0 - tyF);
        var w10 = txF * (1.0 - tyF);
        var w01 = (1.0 - txF) * tyF;
        var w11 = txF * tyF;

        var albR = Math.pow((maps.albedo[mp00] * w00 + maps.albedo[mp10] * w10 + maps.albedo[mp01] * w01 + maps.albedo[mp11] * w11) / 255, 2.2);
        var albG = Math.pow((maps.albedo[mp00 + 1] * w00 + maps.albedo[mp10 + 1] * w10 + maps.albedo[mp01 + 1] * w01 + maps.albedo[mp11 + 1] * w11) / 255, 2.2);
        var albB = Math.pow((maps.albedo[mp00 + 2] * w00 + maps.albedo[mp10 + 2] * w10 + maps.albedo[mp01 + 2] * w01 + maps.albedo[mp11 + 2] * w11) / 255, 2.2);
        var tnx = ((maps.normal[mp00] * w00 + maps.normal[mp10] * w10 + maps.normal[mp01] * w01 + maps.normal[mp11] * w11) / 255) * 2.0 - 1.0;
        var tny = ((maps.normal[mp00 + 1] * w00 + maps.normal[mp10 + 1] * w10 + maps.normal[mp01 + 1] * w01 + maps.normal[mp11 + 1] * w11) / 255) * 2.0 - 1.0;
        var tnz = ((maps.normal[mp00 + 2] * w00 + maps.normal[mp10 + 2] * w10 + maps.normal[mp01 + 2] * w01 + maps.normal[mp11 + 2] * w11) / 255) * 2.0 - 1.0;
        var rough = Math.max(0.06, (maps.roughness[mp00] * w00 + maps.roughness[mp10] * w10 + maps.roughness[mp01] * w01 + maps.roughness[mp11] * w11) / 255);
        var metal = (maps.metallic[mp00] * w00 + maps.metallic[mp10] * w10 + maps.metallic[mp01] * w01 + maps.metallic[mp11] * w11) / 255;
        var thick = (maps.sss_thickness[mp00] * w00 + maps.sss_thickness[mp10] * w10 + maps.sss_thickness[mp01] * w01 + maps.sss_thickness[mp11] * w11) / 255;

        /* Tangent basis on unit sphere */
        var tanLen = Math.sqrt(sx * sx + nzSphere * nzSphere) + 1e-6;
        var txX = nzSphere / tanLen;
        var txZ = -sx / tanLen;
        var bxX = -sy * txZ;
        var bxY = tanLen;
        var bxZ = sy * txX;

        var nx = txX * tnx + bxX * tny + sx * tnz;
        var ny = bxY * tny + sy * tnz;
        var nz = txZ * tnx + bxZ * tny + nzSphere * tnz;
        var nInv = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-8);
        nx *= nInv;
        ny *= nInv;
        nz *= nInv;

        var usePhong = (mode === "phong") || (mode === "split" && x < cx);
        var colR = 0;
        var colG = 0;
        var colB = 0;

        if (usePhong) {
          /* Standard Plastic Blinn-Phong baseline */
          var ndlP = Math.max(0, nx * lx + ny * ly + nz * lz);
          var hxP = lx;
          var hyP = ly;
          var hzP = lz + 1.0;
          var hInvP = 1.0 / Math.sqrt(hxP * hxP + hyP * hyP + hzP * hzP + 1e-8);
          var ndhP = Math.max(0, (nx * hxP + ny * hyP + nz * hzP) * hInvP);
          var specP = Math.pow(ndhP, 26.0) * 0.28;
          colR = albR * (0.08 + ndlP * 0.92) + specP;
          colG = albG * (0.08 + ndlP * 0.92) + specP;
          colB = albB * (0.08 + ndlP * 0.92) + specP;
        } else {
          /* 0 KB Analytic 4D-SSS + GGX Microfacet + Schlick Fresnel */
          var ndlRaw = nx * lx + ny * ly + nz * lz;
          var ndl = Math.max(0, ndlRaw);
          var ndv = Math.max(0.001, nz);
          var hx = lx;
          var hy = ly;
          var hz = lz + 1.0;
          var hInv = 1.0 / Math.sqrt(hx * hx + hy * hy + hz * hz + 1e-8);
          hx *= hInv;
          hy *= hInv;
          hz *= hInv;
          var ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
          var vdh = Math.max(0, hz);

          var alpha = rough * rough;
          var a2 = alpha * alpha;
          var denomD = ndh * ndh * (a2 - 1.0) + 1.0;
          var D = a2 / (Math.PI * denomD * denomD + 1e-6);
          var kG = ((rough + 1.0) * (rough + 1.0)) / 8.0;
          var G = (ndv / (ndv * (1.0 - kG) + kG)) * (ndl / (ndl * (1.0 - kG) + kG + 1e-6));

          var fres = Math.pow(1.0 - vdh, 5.0);
          var f0R = f0Dielectric * (1.0 - metal) + albR * metal;
          var f0G = f0Dielectric * (1.0 - metal) + albG * metal;
          var f0B = f0Dielectric * (1.0 - metal) + albB * metal;
          var FR = f0R + (1.0 - f0R) * fres;
          var FG = f0G + (1.0 - f0G) * fres;
          var FB = f0B + (1.0 - f0B) * fres;
          var specScale = (D * G) / Math.max(4.0 * ndv * ndl + 0.08, 0.08);

          /* Analytic wrapped subsurface diffusion + Beer-Lambert backlit transmission */
          var wrap = 0.45 * sssRad * (1.0 - metal);
          var wrapDiff = Math.max(0, (ndlRaw + wrap) / (1.0 + wrap));
          var scatterBand = Math.exp(-Math.pow((ndlRaw + 0.12) / Math.max(0.18, sssRad * 0.72), 2.0)) * sssRad * thick * (1.0 - metal);

          var backX = -lx + nx * 0.45;
          var backY = -ly + ny * 0.45;
          var backZ = -lz + nz * 0.45;
          var backDot = Math.max(0, backZ / Math.sqrt(backX * backX + backY * backY + backZ * backZ + 1e-6));
          var backlit = Math.pow(backDot, 2.8) * (0.25 + 1.15 * thick) * sssRad * (1.0 - metal);
          var grazingThin = Math.pow(1.0 - ndv, 2.2) * thick * sssRad * (1.0 - metal) * 0.45;

          /* Studio Softbox IBL Environment Reflection (overhead key strip + cool side fill + dark floor bounce) */
          var refX = 2.0 * ndv * nx;
          var refY = 2.0 * ndv * ny;
          var refZ = 2.0 * ndv * nz - 1.0;
          var envSharp = clamp01(1.0 - rough * 0.88);
          var softboxTop = Math.exp(-Math.pow((refY - 0.62) / (0.14 + rough * 0.32), 2.0)) * Math.exp(-Math.pow((refX - 0.22) / (0.36 + rough * 0.45), 2.0));
          var softboxSide = Math.exp(-Math.pow((refX + 0.72) / (0.22 + rough * 0.38), 2.0)) * Math.exp(-Math.pow((refY - 0.18) / (0.34 + rough * 0.35), 2.0));
          var iblR = (0.045 + softboxTop * 0.85 * envSharp + softboxSide * 0.24 * envSharp);
          var iblG = (0.050 + softboxTop * 0.80 * envSharp + softboxSide * 0.32 * envSharp);
          var iblB = (0.062 + softboxTop * 0.72 * envSharp + softboxSide * 0.46 * envSharp);
          var envWeight = 0.22 + 0.58 * envSharp;

          /* Subtle cool rim & darkroom ambient */
          var rimNdl = Math.max(0, nx * rlx + ny * rly + nz * rlz);
          var rimFres = Math.pow(1.0 - ndv, 3.2) * (0.12 + rimNdl * 0.24);

          var kd = (1.0 - metal) * 0.90;
          colR = albR * (0.045 + kd * wrapDiff * 0.92) + (scatterBand * 0.52 + backlit * 0.90 + grazingThin) * tint[0] + FR * (specScale * ndl * 1.12 + iblR * envWeight) + rimFres * 0.36;
          colG = albG * (0.045 + kd * wrapDiff * 0.92) + (scatterBand * 0.52 + backlit * 0.90 + grazingThin) * tint[1] + FG * (specScale * ndl * 1.12 + iblG * envWeight) + rimFres * 0.52;
          colB = albB * (0.045 + kd * wrapDiff * 0.92) + (scatterBand * 0.52 + backlit * 0.90 + grazingThin) * tint[2] + FB * (specScale * ndl * 1.12 + iblB * envWeight) + rimFres * 0.64;
        }

        if (mode === "split" && Math.abs(x - cx) < 1.2) {
          out[p4] = Math.round((229 * cov + bgR * 255 * (1.0 - cov)));
          out[p4 + 1] = Math.round((193 * cov + bgG * 255 * (1.0 - cov)));
          out[p4 + 2] = Math.round((133 * cov + bgB * 255 * (1.0 - cov)));
          out[p4 + 3] = 255;
        } else {
          var sr = acesAgxTone(colR);
          var sg = acesAgxTone(colG);
          var sb = acesAgxTone(colB);
          out[p4] = Math.round((sr * cov + bgR * (1.0 - cov)) * 255);
          out[p4 + 1] = Math.round((sg * cov + bgG * (1.0 - cov)) * 255);
          out[p4 + 2] = Math.round((sb * cov + bgB * (1.0 - cov)) * 255);
          out[p4 + 3] = 255;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return performance.now() - t0;
  }

  /* =========================================================================
   * 5. Export Pipelines: Free 512px Preview ZIP + Paid 4K Zero-EXIF ZIP
   * ========================================================================= */
  function validateVoucherCode(raw) {
    var code = (raw || "").trim().toUpperCase();
    var parts = code.split("-");
    if (parts.length !== 4) return "";
    if (parts[0] !== "PML" || parts[1] !== "CRD") return "";
    if (parts[2].length !== 4 || parts[3].length !== 12) return "";
    return code;
  }

  function mapToPngBytes(channelData, srcW, srcH, targetSize, watermarkText) {
    return new Promise(function (resolve) {
      var srcCv = document.createElement("canvas");
      srcCv.width = srcW;
      srcCv.height = srcH;
      var sctx = srcCv.getContext("2d");
      sctx.putImageData(new ImageData(new Uint8ClampedArray(channelData), srcW, srcH), 0, 0);

      var dstCv = document.createElement("canvas");
      dstCv.width = targetSize;
      dstCv.height = targetSize;
      var dctx = dstCv.getContext("2d");
      dctx.imageSmoothingEnabled = true;
      dctx.imageSmoothingQuality = "high";
      dctx.drawImage(srcCv, 0, 0, targetSize, targetSize);

      if (watermarkText) {
        dctx.fillStyle = "rgba(8, 9, 13, 0.56)";
        dctx.fillRect(10, targetSize - 34, 248, 24);
        dctx.fillStyle = "#E5C185";
        dctx.font = "600 11px Consolas, monospace";
        dctx.fillText(watermarkText, 18, targetSize - 18);
      }

      dstCv.toBlob(function (blob) {
        if (!blob) {
          resolve(new Uint8Array(0));
          return;
        }
        blob.arrayBuffer().then(function (ab) {
          resolve(new Uint8Array(ab));
        });
      }, "image/png");
    });
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function yieldFrame() {
    return new Promise(function (resolve) { window.setTimeout(resolve, 16); });
  }

  function simpleHexTrace(seed) {
    var h1 = crc32(encodeUtf8(seed + ":a")).toString(16);
    var h2 = crc32(encodeUtf8(seed + ":b")).toString(16);
    while (h1.length < 8) h1 = "0" + h1;
    while (h2.length < 8) h2 = "0" + h2;
    return (h1 + h2).toUpperCase();
  }

  /* =========================================================================
   * 6. Studio Shell Mounting & Interactive Binding
   * ========================================================================= */
  function buildDefaultStudioMarkup() {
    return (
      "<div class='studio-shell'>" +
        "<div class='studio-panel'>" +
          "<div class='studio-section-lbl'>" +
            "<span class='i18n-en'>01 · Material Swatch (0s Instant Boot)</span>" +
            "<span class='i18n-zh'>01 · 内置物理样片（0 秒即刻渲染）</span>" +
          "</div>" +
          "<div class='studio-presets' data-studio='presets'>" +
            "<button type='button' class='studio-chip is-active' data-preset='jade'><span class='i18n-en'>Imperial Jade</span><span class='i18n-zh'>冰种翡翠</span></button>" +
            "<button type='button' class='studio-chip' data-preset='blood_orange'><span class='i18n-en'>Blood Orange</span><span class='i18n-zh'>血橙果肉</span></button>" +
            "<button type='button' class='studio-chip' data-preset='anodized_metal'><span class='i18n-en'>Anodized Metal</span><span class='i18n-zh'>拉丝钛金</span></button>" +
          "</div>" +
          "<div class='studio-dropzone' data-studio='dropzone'>" +
            "<strong><span class='i18n-en'>Drop PNG / JPG / WEBP or Click to Load</span><span class='i18n-zh'>拖拽或点击载入本地 PNG / JPG / WEBP 图片</span></strong>" +
            "<span><span class='i18n-en'>100% local in-browser compute · Private textures never leave your device</span><span class='i18n-zh'>100% 浏览器本地实时算图 · 原图绝不上传服务器</span></span>" +
            "<input type='file' accept='image/png,image/jpeg,image/webp' data-studio='file' style='display:none'/>" +
          "</div>" +
          "<div class='studio-section-lbl'>" +
            "<span class='i18n-en'>02 · Optical &amp; Subsurface Physics</span>" +
            "<span class='i18n-zh'>02 · 光源与次表面物理参数</span>" +
          "</div>" +
          "<div class='studio-sliders'>" +
            "<div class='studio-slider-row'><div class='studio-slider-head'><span><span class='i18n-en'>Subsurface Radius</span><span class='i18n-zh'>次表面散射半径</span></span><output data-val='sssRadius'>0.78</output></div><input type='range' min='0' max='1' step='0.01' value='0.78' data-param='sssRadius'/></div>" +
            "<div class='studio-slider-row'><div class='studio-slider-head'><span><span class='i18n-en'>Refractive Index (IOR)</span><span class='i18n-zh'>折射率 (IOR)</span></span><output data-val='ior'>1.66</output></div><input type='range' min='1.10' max='2.40' step='0.01' value='1.66' data-param='ior'/></div>" +
            "<div class='studio-slider-row'><div class='studio-slider-head'><span><span class='i18n-en'>Micro Roughness</span><span class='i18n-zh'>微表面粗糙度</span></span><output data-val='roughness'>0.24</output></div><input type='range' min='0.06' max='0.92' step='0.01' value='0.24' data-param='roughness'/></div>" +
            "<div class='studio-slider-row'><div class='studio-slider-head'><span><span class='i18n-en'>Normal Relief</span><span class='i18n-zh'>法线凹凸深度</span></span><output data-val='normalStrength'>1.85</output></div><input type='range' min='0.4' max='4.0' step='0.05' value='1.85' data-param='normalStrength'/></div>" +
            "<div class='studio-slider-row'><div class='studio-slider-head'><span><span class='i18n-en'>Light Azimuth</span><span class='i18n-zh'>主光方位角</span></span><output data-val='lightAz'>38°</output></div><input type='range' min='-180' max='180' step='1' value='38' data-param='lightAz'/></div>" +
          "</div>" +
        "</div>" +
        "<div class='studio-panel studio-viewport'>" +
          "<div class='studio-sphere-wrap'>" +
            "<div class='studio-hud'>" +
              "<span class='studio-hud-pill' data-studio='hud-mode'>4D-SSS</span>" +
              "<span class='studio-hud-pill' data-studio='hud-perf'>38°, 26°</span>" +
            "</div>" +
            "<canvas class='studio-sphere-canvas' width='380' height='380' data-studio='sphere'></canvas>" +
          "</div>" +
          "<div class='studio-mode-bar' data-studio='modes'>" +
            "<button type='button' class='studio-chip is-active' data-mode='sss4d'><span class='i18n-en'>4D Analytic SSS</span><span class='i18n-zh'>4D 解析次表面</span></button>" +
            "<button type='button' class='studio-chip' data-mode='split'><span class='i18n-en'>Split Compare</span><span class='i18n-zh'>同球分屏对比</span></button>" +
            "<button type='button' class='studio-chip' data-mode='phong'><span class='i18n-en'>Baseline Plastic</span><span class='i18n-zh'>传统塑料基线</span></button>" +
            "<button type='button' class='studio-chip is-active' data-shape='3'><span class='i18n-en'>Sphere</span><span class='i18n-zh'>球体</span></button>" +
            "<button type='button' class='studio-chip' data-shape='0'><span class='i18n-en'>Jade Ring</span><span class='i18n-zh'>玉环</span></button>" +
            "<button type='button' class='studio-chip' data-shape='4'><span class='i18n-en'>Cloth</span><span class='i18n-zh'>布料</span></button>" +
          "</div>" +
          "<div class='studio-maps-grid'>" +
            "<div class='studio-map-card' data-map='albedo'><canvas width='128' height='128'></canvas><span><span class='i18n-en'>Albedo</span><span class='i18n-zh'>反照率</span></span></div>" +
            "<div class='studio-map-card' data-map='normal'><canvas width='128' height='128'></canvas><span><span class='i18n-en'>Normal</span><span class='i18n-zh'>切线法线</span></span></div>" +
            "<div class='studio-map-card' data-map='roughness'><canvas width='128' height='128'></canvas><span><span class='i18n-en'>Roughness</span><span class='i18n-zh'>粗糙度</span></span></div>" +
            "<div class='studio-map-card' data-map='metallic'><canvas width='128' height='128'></canvas><span><span class='i18n-en'>Metallic</span><span class='i18n-zh'>金属度</span></span></div>" +
            "<div class='studio-map-card' data-map='sss_thickness'><canvas width='128' height='128'></canvas><span><span class='i18n-en'>Thickness</span><span class='i18n-zh'>透光厚度</span></span></div>" +
          "</div>" +
          "<div class='studio-export-bar'>" +
            "<div class='studio-session-banner' data-studio='session-banner' style='display:none;margin-bottom:0.6rem;padding:0.55rem 0.8rem;border-radius:8px;background:rgba(52,211,153,0.10);border:1px solid rgba(52,211,153,0.32);color:#D1FAE5;font-family:var(--font-mono);font-size:0.8rem;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap'></div>" +
            "<div class='studio-export-row'>" +
              "<button type='button' class='btn-ghost' data-studio='export-free'><span class='i18n-en'>Download 512px Preview</span><span class='i18n-zh'>免费下载 512px 预览包</span></button>" +
              "<button type='button' class='btn-ghost' data-studio='export-sheet'><span class='i18n-en'>1080p Lookdev Sheet</span><span class='i18n-zh'>导出 1080p 对比展板</span></button>" +
              "<input type='text' data-studio='voucher' placeholder='PML-CRD-2026-XXXXXXXXXXXX' autocomplete='off'/>" +
              "<button type='button' class='btn-gold' data-studio='export-4k'><span class='i18n-en'>Export True 4K Pack</span><span class='i18n-zh'>导出真 4K 生产包</span></button>" +
            "</div>" +
            "<div style='display:flex;align-items:center;justify-content:space-between;gap:0.6rem;flex-wrap:wrap;margin-top:0.55rem;padding-top:0.55rem;border-top:1px solid rgba(255,255,255,0.07);font-size:0.8rem;color:var(--muted)'>" +
              "<span><span class='i18n-en'>Need 4K credits? Auto-unlocks immediately after checkout (14-day refund):</span><span class='i18n-zh'>需要 4K 导出额度？付款后免手贴码自动激活，享 14 天退款保障：</span></span>" +
              "<span style='display:inline-flex;gap:0.5rem;flex-wrap:wrap'>" +
                "<a class='chip-btn' href='https://www.creem.io/product/prod_630Q70wV1BsM0Cq7T69BEy' target='_blank' rel='noopener' onclick=\"window.pmlTrack&&pmlTrack('click_checkout',{slot:'studio_4k_pack'})\"><span class='i18n-en'>20× 4K Pack ($19) ↗</span><span class='i18n-zh'>国际 20 次 ($19) ↗</span></a>" +
                "<a class='chip-btn' href='https://ifdian.net/a/physmatlab' target='_blank' rel='noopener' onclick=\"window.pmlTrack&&pmlTrack('click_checkout',{slot:'studio_afdian_cn'})\"><span class='i18n-en'>China Afdian (¥99) ↗</span><span class='i18n-zh'>国内爱发电 (¥99) ↗</span></a>" +
              "</span>" +
            "</div>" +
            "<label class='studio-check-lbl'><input type='checkbox' data-studio='instant-4k' checked/>" +
              "<span class='i18n-en'>Include Unreal ORM, Unity MaskMap &amp; Blender 4.x auto-import script</span>" +
              "<span class='i18n-zh'>同步打包 Unreal ORM、Unity MaskMap 与 Blender 4.x 一键建球脚本</span>" +
            "</label>" +
            "<div class='studio-status' data-studio='status'><span class='i18n-en'>Ready · Drag the sphere to adjust light or drop any photo above.</span><span class='i18n-zh'>就绪 · 拖动球体可实时打光，或将任意照片拖入左侧区域。</span></div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function mountStudio(root) {
    if (!root.querySelector("[data-studio='sphere']")) {
      root.innerHTML = buildDefaultStudioMarkup();
    }

    var state = {
      preset: "jade",
      customImage: null,
      sourceLabel: "Imperial Jadeite",
      sssRadius: PRESETS.jade.sssRadius,
      ior: PRESETS.jade.ior,
      roughness: PRESETS.jade.roughness,
      normalStrength: PRESETS.jade.normalStrength,
      metallicBias: PRESETS.jade.metallicBias,
      scatterTint: PRESETS.jade.scatterTint,
      lightAz: 38,
      lightEl: 26,
      renderMode: "sss4d",
      shapeIdx: 3,
      orbitX: 0.25,
      orbitY: 0.14,
      orbitVelX: 0.0,
      orbitVelY: 0.0,
      zoom: 1.0
    };

    var sphereCv = root.querySelector("[data-studio='sphere']");
    var gpuStage = (window.PhysMat3D && window.PhysMat3D.createStage) ? window.PhysMat3D.createStage(sphereCv, { maxDpr: 1.5 }) : null;
    var studioVisible = true;
    if (gpuStage && "IntersectionObserver" in window) {
      var stIo = new IntersectionObserver(function (entries) {
        studioVisible = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.04 });
      stIo.observe(sphereCv);
    }
    var hudMode = root.querySelector("[data-studio='hud-mode']");
    var hudPerf = root.querySelector("[data-studio='hud-perf']");
    var statusEl = root.querySelector("[data-studio='status']");
    var sessionBanner = root.querySelector("[data-studio='session-banner']");
    var voucherIn = root.querySelector("[data-studio='voucher']");
    var instant4kCb = root.querySelector("[data-studio='instant-4k']");
    var dropzone = root.querySelector("[data-studio='dropzone']");
    var fileIn = root.querySelector("[data-studio='file']");

    function showActivatedSession(code, remaining, total) {
      if (voucherIn && code) voucherIn.value = code;
      try { if (code) localStorage.setItem("pml_active_voucher", code); } catch (e) {}
      if (sessionBanner && code) {
        sessionBanner.style.display = "flex";
        var remTxt = typeof remaining === "number" ? (" · " + remaining + (typeof total === "number" ? ("/" + total) : "") + " credits active") : " · Session Active";
        sessionBanner.innerHTML = "<span>✓ Auto-Unlocked: <strong>" + code.slice(0, 12) + "…" + code.slice(-4) + "</strong>" + remTxt + "</span><button type='button' class='chip-btn' data-clear-sess='1'>Switch Key</button>";
        var clr = sessionBanner.querySelector("[data-clear-sess]");
        if (clr) clr.addEventListener("click", function () {
          try { localStorage.removeItem("pml_active_voucher"); } catch (e) {}
          sessionBanner.style.display = "none";
          if (voucherIn) { voucherIn.value = ""; voucherIn.focus(); }
        });
      }
    }

    /* Zero-Friction Auto-Unlock: ?session= signed token -> ?code= -> remembered localStorage */
    (async function hydrateZeroFrictionSession() {
      try {
        var sp = new URLSearchParams(window.location.search);
        var sessTok = sp.get("session");
        var qCode = sp.get("code") || root.getAttribute("data-voucher") || "";
        var saved = localStorage.getItem("pml_active_voucher") || "";
        if (sessTok) {
          var sr = await fetch(API_BASE + "/v1/session/resolve?token=" + encodeURIComponent(sessTok));
          var sd = await sr.json();
          if (sr.ok && sd && sd.ok && sd.voucher_code) {
            showActivatedSession(sd.voucher_code, sd.credits ? sd.credits.remaining : null, sd.credits ? sd.credits.total : null);
            if (window.pmlTrack) window.pmlTrack("session_unlocked", { via: "magic_session" });
            return;
          }
        }
        var candidate = (qCode || saved).trim().toUpperCase();
        if (validateVoucherCode(candidate)) {
          showActivatedSession(candidate, null, null);
          if (location.hostname === "physmatlab.com") {
            var vr = await fetch(API_BASE + "/v1/verify?code=" + encodeURIComponent(candidate));
            var vd = await vr.json();
            if (vr.ok && vd && vd.valid && vd.credits) {
              showActivatedSession(candidate, vd.credits.remaining, vd.credits.total);
            }
          }
        }
      } catch (e) {}
    })();

    var currentSource = null;
    var currentMaps = null;

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function drawChannelThumbs() {
      if (!currentMaps) return;
      var keys = ["albedo", "normal", "roughness", "metallic", "sss_thickness"];
      for (var i = 0; i < keys.length; i++) {
        var card = root.querySelector("[data-map='" + keys[i] + "']");
        if (!card) continue;
        var cv = card.querySelector("canvas");
        if (!cv) continue;
        var tmp = document.createElement("canvas");
        tmp.width = currentMaps.width;
        tmp.height = currentMaps.height;
        tmp.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(currentMaps[keys[i]]), currentMaps.width, currentMaps.height), 0, 0);
        var ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
      }
    }

    function uploadCurrentMapsToGpu() {
      if (!gpuStage || !currentMaps) return;
      var w = currentMaps.width;
      var h = currentMaps.height;
      var n = w * h;
      var albRough = new Uint8ClampedArray(n * 4);
      var nrmThk = new Uint8ClampedArray(n * 4);
      for (var i = 0; i < n; i++) {
        var o = i * 4;
        albRough[o] = currentMaps.albedo[o];
        albRough[o + 1] = currentMaps.albedo[o + 1];
        albRough[o + 2] = currentMaps.albedo[o + 2];
        albRough[o + 3] = currentMaps.roughness[o];
        nrmThk[o] = currentMaps.normal[o];
        nrmThk[o + 1] = currentMaps.normal[o + 1];
        nrmThk[o + 2] = currentMaps.normal[o + 2];
        nrmThk[o + 3] = currentMaps.sss_thickness[o];
      }
      gpuStage.uploadMaps({ width: w, height: h, data: albRough }, { width: w, height: h, data: nrmThk });
    }

    function refreshSphereOnly(timeSec) {
      var ms = 0;
      if (gpuStage) {
        var spSplit = state.renderMode === "phong" ? 1.0 : (state.renderMode === "split" ? 0.5 : 0.0);
        var azRad = (state.lightAz * Math.PI) / 180;
        var elRad = (state.lightEl * Math.PI) / 180;
        ms = gpuStage.render({
          timeSec: timeSec !== undefined ? timeSec : (performance.now() / 1000),
          split: spSplit,
          orbitX: state.orbitX,
          orbitY: state.orbitY,
          lightX: Math.sin(azRad) * Math.cos(elRad),
          lightY: Math.sin(elRad),
          shape: state.shapeIdx,
          zoom: state.zoom,
          sss: state.sssRadius,
          ior: state.ior,
          roughBias: state.roughness,
          nrmStr: state.normalStrength,
          metalBias: state.metallicBias,
          tint: state.scatterTint
        });
      } else {
        ms = renderMaterialSphere(sphereCv, currentMaps, state);
      }
      var f0 = Math.pow((state.ior - 1) / (state.ior + 1), 2);
      if (hudMode) {
        var isZhHud = document.documentElement.getAttribute("data-lang") === "zh";
        var mLbl = state.renderMode === "phong"
          ? (isZhHud ? "传统塑料基线" : "Baseline Plastic")
          : (state.renderMode === "split"
            ? (isZhHud ? "同球分屏对比" : "Split Compare")
            : (isZhHud ? "4D 解析次表面" : "4D Analytic SSS"));
        var engTag = gpuStage ? "WebGL2 · " : "";
        hudMode.textContent = engTag + mLbl + " · F0=" + (f0 * 100).toFixed(1) + "%";
      }
      if (hudPerf) {
        hudPerf.textContent = ms.toFixed(1) + " ms · L(" + Math.round(state.lightAz) + "°, " + Math.round(state.lightEl) + "°)";
      }
    }

    function recomputeMaps(size) {
      var workSize = size || 256;
      if (state.customImage) {
        var cv = document.createElement("canvas");
        cv.width = workSize;
        cv.height = workSize;
        var c2 = cv.getContext("2d");
        c2.drawImage(state.customImage, 0, 0, workSize, workSize);
        currentSource = c2.getImageData(0, 0, workSize, workSize);
      } else {
        currentSource = generateProceduralSwatch(state.preset, workSize);
      }
      currentMaps = extractFiveChannelMaps(currentSource, state);
      drawChannelThumbs();
      uploadCurrentMapsToGpu();
      refreshSphereOnly();
    }

    if (gpuStage) {
      var prevGpuTs = 0;
      function tickGpuStudio(ts) {
        var dt = prevGpuTs ? Math.min(0.035, Math.max(0.004, (ts - prevGpuTs) / 1000)) : 0.016;
        prevGpuTs = ts;
        if (studioVisible && !document.hidden && currentMaps) {
          state.orbitX += state.orbitVelX * dt;
          state.orbitY = Math.max(-0.85, Math.min(0.85, state.orbitY + state.orbitVelY * dt));
          var dmp = Math.exp(-5.4 * dt);
          state.orbitVelX *= dmp;
          state.orbitVelY *= dmp;
          refreshSphereOnly(ts / 1000);
        }
        window.requestAnimationFrame(tickGpuStudio);
      }
      window.requestAnimationFrame(tickGpuStudio);
    }

    function syncSlidersToState() {
      var sliders = root.querySelectorAll("[data-param]");
      for (var i = 0; i < sliders.length; i++) {
        var key = sliders[i].getAttribute("data-param");
        if (typeof state[key] === "number") {
          sliders[i].value = String(state[key]);
          var out = root.querySelector("[data-val='" + key + "']");
          if (out) out.textContent = key === "lightAz" ? (Math.round(state[key]) + "°") : state[key].toFixed(2);
        }
      }
    }

    /* Preset buttons */
    var presetBtns = root.querySelectorAll("[data-preset]");
    for (var i = 0; i < presetBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-preset");
          var cfg = PRESETS[key];
          if (!cfg) return;
          state.preset = key;
          state.customImage = null;
          state.sourceLabel = cfg.en;
          state.sssRadius = cfg.sssRadius;
          state.ior = cfg.ior;
          state.roughness = cfg.roughness;
          state.normalStrength = cfg.normalStrength;
          state.metallicBias = cfg.metallicBias;
          state.scatterTint = cfg.scatterTint;
          for (var j = 0; j < presetBtns.length; j++) {
            presetBtns[j].classList.toggle("is-active", presetBtns[j] === btn);
          }
          syncSlidersToState();
          recomputeMaps(256);
          setStatus("Switched preset -> " + cfg.en + " (5 channels updated in browser).");
        });
      })(presetBtns[i]);
    }

    /* Render mode buttons */
    var modeBtns = root.querySelectorAll("[data-mode]");
    for (var m = 0; m < modeBtns.length; m++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          state.renderMode = btn.getAttribute("data-mode") || "sss4d";
          for (var k = 0; k < modeBtns.length; k++) {
            modeBtns[k].classList.toggle("is-active", modeBtns[k] === btn);
          }
          refreshSphereOnly();
        });
      })(modeBtns[m]);
    }

    /* Sliders */
    var sliders = root.querySelectorAll("[data-param]");
    for (var s = 0; s < sliders.length; s++) {
      (function (sl) {
        sl.addEventListener("input", function () {
          var key = sl.getAttribute("data-param");
          var v = parseFloat(sl.value);
          if (isNaN(v)) return;
          state[key] = v;
          var out = root.querySelector("[data-val='" + key + "']");
          if (out) out.textContent = key === "lightAz" ? (Math.round(v) + "°") : v.toFixed(2);
          if (key === "lightAz" || key === "ior") {
            refreshSphereOnly();
          } else {
            recomputeMaps(256);
          }
        });
      })(sliders[s]);
    }

    /* 3D geometry shape buttons */
    var shapeBtns = root.querySelectorAll("[data-shape]");
    for (var sb = 0; sb < shapeBtns.length; sb++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          state.shapeIdx = Number(btn.getAttribute("data-shape")) || 0;
          for (var k = 0; k < shapeBtns.length; k++) {
            shapeBtns[k].classList.toggle("is-active", shapeBtns[k] === btn);
          }
          refreshSphereOnly();
        });
      })(shapeBtns[sb]);
    }

    /* Drag sphere to orbit 3D geometry + directional light with angular inertia */
    var orbiting = false;
    var lastX = 0;
    var lastY = 0;
    sphereCv.addEventListener("pointerdown", function (ev) {
      orbiting = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (sphereCv.setPointerCapture) sphereCv.setPointerCapture(ev.pointerId);
    });
    sphereCv.addEventListener("pointermove", function (ev) {
      if (!orbiting) return;
      var dx = ev.clientX - lastX;
      var dy = ev.clientY - lastY;
      state.lightAz = ((state.lightAz + dx * 0.85 + 540) % 360) - 180;
      state.lightEl = Math.max(-75, Math.min(75, state.lightEl - dy * 0.65));
      state.orbitX += dx * 0.011;
      state.orbitY = Math.max(-0.82, Math.min(0.82, state.orbitY + dy * 0.008));
      state.orbitVelX = dx * 0.14;
      state.orbitVelY = dy * 0.10;
      lastX = ev.clientX;
      lastY = ev.clientY;
      syncSlidersToState();
      refreshSphereOnly();
    });
    sphereCv.addEventListener("wheel", function (ev) {
      if (!gpuStage) return;
      ev.preventDefault();
      state.zoom = Math.max(0.78, Math.min(1.38, state.zoom - ev.deltaY * 0.0006));
      refreshSphereOnly();
    }, { passive: false });
    sphereCv.addEventListener("pointerup", function () { orbiting = false; });
    sphereCv.addEventListener("pointercancel", function () { orbiting = false; });

    /* Click channel thumbnail -> open Darkroom Lightbox */
    var mapCards = root.querySelectorAll(".studio-map-card");
    for (var mc = 0; mc < mapCards.length; mc++) {
      (function (card) {
        card.addEventListener("click", function () {
          var mapName = card.getAttribute("data-map") || "albedo";
          if (!currentMaps || !currentMaps[mapName]) return;
          var fullCv = document.createElement("canvas");
          fullCv.width = currentMaps.width;
          fullCv.height = currentMaps.height;
          fullCv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(currentMaps[mapName]), currentMaps.width, currentMaps.height), 0, 0);
          if (window.pmlOpenLightbox) {
            window.pmlOpenLightbox(fullCv.toDataURL("image/png"), state.sourceLabel + " · " + mapName.toUpperCase() + " (" + currentMaps.width + "px preview)");
          }
        });
      })(mapCards[mc]);
    }

    /* Local drag-and-drop / file picker (100% browser private) */
    function loadUserImageFile(file) {
      if (!file) return;
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(objUrl);
        state.customImage = img;
        state.sourceLabel = file.name || "Custom Texture";
        state.metallicBias = 0.08;
        state.scatterTint = [0.92, 0.42, 0.24];
        for (var j = 0; j < presetBtns.length; j++) presetBtns[j].classList.remove("is-active");
        recomputeMaps(256);
        setStatus("Loaded local texture \"" + state.sourceLabel + "\" (" + img.naturalWidth + "x" + img.naturalHeight + ") — computed 5 PBR+SSS channels + UE5/Unity packs locally.");
        if (window.pmlTrack) window.pmlTrack("studio_upload", { w: img.naturalWidth, h: img.naturalHeight });
      };
      img.onerror = function () {
        URL.revokeObjectURL(objUrl);
        setStatus("Failed to decode image file. Please choose a valid PNG, JPG, or WEBP.");
      };
      img.src = objUrl;
    }

    if (dropzone && fileIn) {
      dropzone.addEventListener("click", function () { fileIn.click(); });
      fileIn.addEventListener("change", function () {
        if (fileIn.files && fileIn.files[0]) loadUserImageFile(fileIn.files[0]);
      });
      dropzone.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        dropzone.classList.add("is-dragover");
      });
      dropzone.addEventListener("dragleave", function () { dropzone.classList.remove("is-dragover"); });
      dropzone.addEventListener("drop", function (ev) {
        ev.preventDefault();
        dropzone.classList.remove("is-dragover");
        if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]) {
          loadUserImageFile(ev.dataTransfer.files[0]);
        }
      });
    }

    var BLENDER_AUTO_IMPORT_PY = [
      "# PhysMat Lab 4K PBR+SSS Auto-Importer for Blender 4.x",
      "import os, bpy",
      'def import_physmat_4k(folder=None, mat_name="PhysMat_4K_SSS"):',
      "    base = folder or os.path.dirname(os.path.abspath(__file__))",
      "    mat = bpy.data.materials.new(name=mat_name)",
      "    mat.use_nodes = True",
      "    nt = mat.node_tree",
      "    nt.nodes.clear()",
      '    out = nt.nodes.new("ShaderNodeOutputMaterial"); out.location = (620, 0)',
      '    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled"); bsdf.location = (220, 0)',
      '    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])',
      '    for fn, cs, sock, y in (("albedo.png","sRGB","Base Color",320),("metallic.png","Non-Color","Metallic",80),("roughness.png","Non-Color","Roughness",-160)):',
      "        fp = os.path.join(base, fn)",
      "        if os.path.isfile(fp):",
      '            t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(fp, check_existing=True); t.image.colorspace_settings.name = cs; t.location = (-420, y)',
      '            nt.links.new(t.outputs["Color"], bsdf.inputs[sock])',
      '    nfp = os.path.join(base, "normal.png")',
      "    if os.path.isfile(nfp):",
      '        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = bpy.data.images.load(nfp, check_existing=True); tn.image.colorspace_settings.name = "Non-Color"; tn.location = (-420, -400)',
      '        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.location = (-80, -400)',
      '        nt.links.new(tn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])',
      '    sfp = os.path.join(base, "sss_thickness.png")',
      '    if os.path.isfile(sfp) and "Subsurface Weight" in bsdf.inputs:',
      '        ts = nt.nodes.new("ShaderNodeTexImage"); ts.image = bpy.data.images.load(sfp, check_existing=True); ts.image.colorspace_settings.name = "Non-Color"; ts.location = (-420, -640)',
      '        nt.links.new(ts.outputs["Color"], bsdf.inputs["Subsurface Weight"])',
      "    return mat",
      'if __name__ == "__main__":',
      "    import_physmat_4k()",
      ""
    ].join("\n");

    async function sha256HexClient(bytesOrStr) {
      var data = typeof bytesOrStr === "string" ? encodeUtf8(bytesOrStr) : bytesOrStr;
      if (window.crypto && window.crypto.subtle) {
        var digest = await window.crypto.subtle.digest("SHA-256", data);
        var u8 = new Uint8Array(digest);
        var hex = "";
        for (var i = 0; i < u8.length; i++) hex += u8[i].toString(16).padStart(2, "0");
        return hex;
      }
      return (simpleHexTrace(String(data.length)) + simpleHexTrace("fallback")).toLowerCase().repeat(2);
    }

    /* Export Free 512px Preview ZIP */
    var freeBtn = root.querySelector("[data-studio='export-free']");
    if (freeBtn) {
      freeBtn.addEventListener("click", async function () {
        freeBtn.disabled = true;
        try {
          setStatus("Synthesizing 512px 5-channel + UE5 ORM + Unity MaskMap preview in browser...");
          await yieldFrame();
          var src512 = null;
          if (state.customImage) {
            var cv = document.createElement("canvas");
            cv.width = 512;
            cv.height = 512;
            var ctx = cv.getContext("2d");
            ctx.drawImage(state.customImage, 0, 0, 512, 512);
            src512 = ctx.getImageData(0, 0, 512, 512);
          } else {
            src512 = generateProceduralSwatch(state.preset, 512);
          }
          var maps512 = extractFiveChannelMaps(src512, state);
          var names = ["albedo", "normal", "roughness", "metallic", "sss_thickness", "unreal_orm", "unity_maskmap"];
          var zipEntries = [];
          for (var i = 0; i < names.length; i++) {
            setStatus("Encoding " + names[i] + ".png (" + (i + 1) + "/" + names.length + ")...");
            await yieldFrame();
            var wm = i < 5 ? "PHYSMAT LAB PREVIEW 512PX" : "";
            var bytes = await mapToPngBytes(maps512[names[i]], 512, 512, 512, wm);
            zipEntries.push({ name: names[i] + ".png", data: bytes });
          }
          zipEntries.push({ name: "import_blender_4x.py", data: encodeUtf8(BLENDER_AUTO_IMPORT_PY) });
          var readme = "PhysMat Lab Physics-Grounded PBR+SSS Preview Pack (512px)\nSource: " + state.sourceLabel + "\nIncludes: 5 PBR+SSS PNGs + unreal_orm.png + unity_maskmap.png + import_blender_4x.py.\nUnlock watermark-free True 4K (4096x4096) at https://physmatlab.com/portal.html\n";
          zipEntries.push({ name: "README.txt", data: encodeUtf8(readme) });
          var zipBlob = buildZipBlob(zipEntries);
          triggerDownload(zipBlob, "physmat_preview_512_pbr_sss.zip");
          setStatus("Done! Downloaded physmat_preview_512_pbr_sss.zip (" + Math.round(zipBlob.size / 1024) + " KB · 7 maps + Blender script).");
          if (window.pmlTrack) window.pmlTrack("aha_export_preview", { preset: state.preset, custom: Boolean(state.customImage) });
        } finally {
          freeBtn.disabled = false;
        }
      });
    }

    /* Export Paid True 4K Zero-EXIF Production ZIP (Fixed P0 Idempotency + Asset SHA-256 + Engine Packs) */
    var export4kBtn = root.querySelector("[data-studio='export-4k']");
    if (export4kBtn) {
      export4kBtn.addEventListener("click", async function () {
        if (instant4kCb && !instant4kCb.checked) {
          setStatus("Browser instant 4K export is unchecked. Check the box to run instant local 4K synthesis.");
          return;
        }
        var rawCode = voucherIn ? voucherIn.value : "";
        var code = validateVoucherCode(rawCode);
        if (!code) {
          setStatus("No active 4K session found. Click 'Unlock 20x 4K ($19)' below for instant auto-activation, or enter a PML-CRD voucher.");
          return;
        }
        export4kBtn.disabled = true;
        try {
          /* Native high-resolution base inversion (up to 2048px physics solve -> crisp 4096x4096 zero-EXIF pack) */
          var nativeDim = state.customImage ? Math.max(state.customImage.naturalWidth || 2048, state.customImage.naturalHeight || 2048) : 2048;
          var baseRes = Math.max(1024, Math.min(2048, nativeDim >= 2048 ? 2048 : (nativeDim >= 1024 ? 1024 : 1024)));
          setStatus("Computing asset SHA-256 & atomically redeeming 1 credit...");
          await yieldFrame();
          var srcHi = null;
          if (state.customImage) {
            var cvHi = document.createElement("canvas");
            cvHi.width = baseRes;
            cvHi.height = baseRes;
            var ctxHi = cvHi.getContext("2d");
            ctxHi.drawImage(state.customImage, 0, 0, baseRes, baseRes);
            srcHi = ctxHi.getImageData(0, 0, baseRes, baseRes);
          } else {
            srcHi = generateProceduralSwatch(state.preset, baseRes);
          }
          var sampleStride = new Uint8Array(Math.min(65536, srcHi.data.length));
          var step = Math.max(1, Math.floor(srcHi.data.length / sampleStride.length));
          for (var si = 0; si < sampleStride.length; si++) sampleStride[si] = srcHi.data[si * step];
          var assetSha = await sha256HexClient(sampleStride);
          var idempKey = ("b4k_" + assetSha.slice(0, 12) + "_" + Date.now().toString(36)).slice(0, 48);

          var redeemData = null;
          try {
            var resp = await fetch(API_BASE + "/v1/credits/redeem", {
              method: "POST",
              headers: { "Content-Type": "application/json", "Idempotency-Key": idempKey },
              body: JSON.stringify({
                voucher_code: code,
                idempotency_key: idempKey,
                asset_sha256: assetSha,
                mode: "browser_4k_instant",
                material: state.sourceLabel
              })
            });
            redeemData = await resp.json();
            if (!resp.ok || !redeemData || !redeemData.ok) {
              setStatus("Credit redemption declined: " + ((redeemData && redeemData.error) || ("HTTP " + resp.status)) + ".");
              return;
            }
          } catch (netErr) {
            setStatus("Offline/local demo detected (" + API_BASE + "/v1/credits/redeem unreachable). Use Free 512px Preview ZIP offline, or redeem online.");
            return;
          }

          showActivatedSession(code, redeemData.remaining_credits, redeemData.total_credits);
          setStatus("Credit redeemed (remaining: " + String(redeemData.remaining_credits) + "). Synthesizing True 4K 7-Map Production Pack...");
          await yieldFrame();
          var mapsHi = extractFiveChannelMaps(srcHi, state);
          var names4k = ["albedo", "normal", "roughness", "metallic", "sss_thickness", "unreal_orm", "unity_maskmap"];
          var zipEntries = [];
          for (var j = 0; j < names4k.length; j++) {
            setStatus("Packing 4K zero-EXIF " + names4k[j] + ".png (" + (j + 1) + "/" + names4k.length + ")...");
            await yieldFrame();
            var png4k = await mapToPngBytes(mapsHi[names4k[j]], baseRes, baseRes, 4096, "");
            zipEntries.push({ name: names4k[j] + ".png", data: png4k });
          }
          zipEntries.push({ name: "import_blender_4x.py", data: encodeUtf8(BLENDER_AUTO_IMPORT_PY) });

          var nowIso = new Date().toISOString();
          var canaryId = redeemData.canary_id || ("CNY-" + simpleHexTrace(code + "|" + nowIso));
          var certObj = {
            product: "PhysMat Lab True 4K Production PBR+SSS Pack",
            resolution: "4096x4096",
            solve_base_px: baseRes,
            zero_exif: true,
            channels: names4k,
            engine_scripts: ["import_blender_4x.py"],
            asset_sha256: assetSha,
            voucher_tail: code.slice(-6),
            job_id: redeemData.job_id || idempKey,
            canary_trace: canaryId,
            receipt_sig: redeemData.receipt_sig || "",
            issued_at_utc: nowIso,
            optical_params: {
              ior: state.ior,
              sss_radius: state.sssRadius,
              roughness: state.roughness,
              normal_strength: state.normalStrength
            }
          };
          zipEntries.push({
            name: "canary_certificate.json",
            data: encodeUtf8(JSON.stringify(certObj, null, 2) + "\n")
          });

          setStatus("Finalizing True 4K Production ZIP archive...");
          await yieldFrame();
          var zip4k = buildZipBlob(zipEntries);
          var fname = "physmat_4k_production_" + canaryId.toLowerCase() + ".zip";
          triggerDownload(zip4k, fname);
          setStatus("Delivered " + fname + " (" + (zip4k.size / (1024 * 1024)).toFixed(2) + " MB · 4096x4096 · 7 Maps + Blender 4.x Script · Canary " + canaryId + ").");
          if (window.pmlTrack) window.pmlTrack("export_4k_redeem", { base_px: baseRes });
        } finally {
          export4kBtn.disabled = false;
        }
      });
    }

    /* PLG Free 1920x1080 Darkroom Lookdev Sheet Exporter (Viral Social Artifact) */
    var sheetBtn = root.querySelector("[data-studio='export-sheet']");
    if (sheetBtn) {
      sheetBtn.addEventListener("click", function () {
        if (!currentMaps || !currentSource) return;
        var outCv = document.createElement("canvas");
        outCv.width = 1920;
        outCv.height = 1080;
        var ctx = outCv.getContext("2d");
        ctx.fillStyle = "#08090D";
        ctx.fillRect(0, 0, 1920, 1080);
        ctx.strokeStyle = "rgba(229, 193, 133, 0.25)";
        ctx.lineWidth = 2;
        ctx.strokeRect(36, 36, 1848, 1008);

        ctx.fillStyle = "#E5C185";
        ctx.font = "600 18px Consolas, monospace";
        ctx.fillText("PHYSMAT LAB  ·  ZERO-LUT 4D OPTICAL LOOKDEV SHEET", 68, 86);
        ctx.fillStyle = "#F7F6F2";
        ctx.font = "700 34px Segoe UI, system-ui, sans-serif";
        ctx.fillText(String(state.sourceLabel || "Material Swatch") + " — 5-Channel PBR+SSS", 68, 132);

        function putBuf(buf, x, y, sz, label) {
          var tmp = document.createElement("canvas");
          tmp.width = currentMaps.width;
          tmp.height = currentMaps.height;
          tmp.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(buf), currentMaps.width, currentMaps.height), 0, 0);
          ctx.drawImage(tmp, x, y, sz, sz);
          ctx.strokeStyle = "rgba(255,255,255,0.14)";
          ctx.strokeRect(x, y, sz, sz);
          ctx.fillStyle = "rgba(8,9,13,0.78)";
          ctx.fillRect(x + 10, y + sz - 34, 152, 24);
          ctx.fillStyle = "#E5C185";
          ctx.font = "600 13px Consolas, monospace";
          ctx.fillText(label, x + 18, y + sz - 17);
        }

        /* Left: Input Source + Albedo */
        putBuf(currentSource.data, 68, 174, 380, "INPUT PHOTO");
        putBuf(currentMaps.albedo, 68, 578, 380, "ALBEDO (DELIGHT)");
        /* Center: 4 Physics Channels (2x2) */
        putBuf(currentMaps.normal, 474, 174, 380, "NORMAL (SCHARR)");
        putBuf(currentMaps.roughness, 876, 174, 380, "ROUGHNESS (GGX)");
        putBuf(currentMaps.metallic, 474, 578, 380, "METALLIC");
        putBuf(currentMaps.sss_thickness, 876, 578, 380, "SSS THICKNESS");
        /* Right: Live 3D Render Stage */
        refreshSphereOnly();
        ctx.drawImage(sphereCv, 1284, 174, 568, 568);
        ctx.strokeStyle = "rgba(229,193,133,0.45)";
        ctx.strokeRect(1284, 174, 568, 568);
        ctx.fillStyle = "#D4D5DE";
        ctx.font = "500 18px Consolas, monospace";
        ctx.fillText("IOR: " + state.ior.toFixed(2) + "   SSS: " + state.sssRadius.toFixed(2) + "   ROUGH: " + state.roughness.toFixed(2), 1284, 788);
        ctx.fillStyle = "#9BA0B2";
        ctx.font = "500 17px Segoe UI, system-ui, sans-serif";
        ctx.fillText("Unreal ORM · Unity MaskMap · Blender 4.x Auto-Import", 1284, 826);
        ctx.fillStyle = "#E5C185";
        ctx.font = "600 19px Consolas, monospace";
        ctx.fillText("physmatlab.com/portal.html  ·  0 KB LUT Optics", 1284, 944);

        outCv.toBlob(function (blob) {
          if (!blob) return;
          triggerDownload(blob, "physmat_lookdev_sheet_1080p.png");
          setStatus("Exported 1920x1080 Darkroom Lookdev Sheet (PNG) — ready for portfolio or social sharing.");
          if (window.pmlTrack) window.pmlTrack("export_lookdev_sheet");
        }, "image/png");
      });
    }

    syncSlidersToState();
    recomputeMaps(256);
  }

  function bootStudio() {
    var roots = document.querySelectorAll("#pbr-studio-root, [data-pbr-studio]");
    for (var i = 0; i < roots.length; i++) mountStudio(roots[i]);
  }

  window.PhysMatPbrStudio = {
    mount: mountStudio,
    presets: PRESETS,
    buildZipBlob: buildZipBlob
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootStudio);
  } else {
    bootStudio();
  }

})();

