/* PhysMat Lab — Three.js WebGL2 PBR + WASM32 3D True-Physics Universe + GSAP/Lenis Choreography */
(function () {
  "use strict";
  var WASM = null;
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function loadPhysicsWasm() {
    if (typeof WebAssembly === "undefined" || location.protocol === "file:") return;
    fetch("assets/wasm/wish_physics3d.wasm").then(function (r) { return r.ok ? r.arrayBuffer() : null; })
      .then(function (b) { return b ? WebAssembly.instantiate(b, {}) : null; })
      .then(function (res) {
        if (res && res.instance && res.instance.exports) {
          WASM = res.instance.exports;
          var b = document.getElementById("wasm-phys-badge");
          if (b) b.textContent = "WASM32 · 6-DOF";
        }
      }).catch(function () {});
  }
  loadPhysicsWasm();

  function stepSpring(s, target, dt) {
    if (REDUCED) { s.y = target; s.yd = 0; return true; }
    if (WASM && WASM.spring_step_pos) {
      var ny = WASM.spring_step_pos(s.y, s.yd, target, s.f, s.z, dt);
      var nyd = WASM.spring_step_vel(s.y, s.yd, target, s.f, s.z, dt);
      s.y = ny; s.yd = nyd;
      var asleep = WASM.spring_is_asleep(s.y, s.yd, target, s.f, 2e-5) > 0.5;
      if (asleep) { s.y = target; s.yd = 0; }
      return asleep;
    }
    var dtc = Math.max(0.001, Math.min(0.05, dt)), w = 6.283185 * s.f;
    var k1 = (2 * s.z) / w, k2 = Math.max(1 / (w * w), 0.5 * dtc * dtc + 0.5 * dtc * k1);
    var nyd2 = s.yd + dtc * (target - (s.y + dtc * s.yd) - k1 * s.yd) / k2;
    s.y += dtc * 0.5 * (s.yd + nyd2); s.yd = nyd2;
    if (Math.abs(s.y - target) < 2e-4 && Math.abs(s.yd) < 2e-4) { s.y = target; s.yd = 0; return true; }
    return false;
  }
  function dampVel(v, drag, dt) {
    if (WASM && WASM.orbit_vel_damp) return WASM.orbit_vel_damp(v, drag, dt);
    var nv = v * Math.exp(-drag * dt);
    return Math.abs(nv) < 1e-4 ? 0 : nv;
  }
  function evalLayerZ(idx, activeIdx, spread) {
    if (WASM && WASM.exploded_layer_z) return WASM.exploded_layer_z(idx, activeIdx, spread);
    return (2 - idx) * (18 + spread * 38) + (Math.abs(idx - activeIdx) < 0.25 ? 24 : 0);
  }

  /* Smooth Lenis Silk Inertia Scroll coupled to GSAP ScrollTrigger (Zero Idle CPU) */
  var scrollProg = 0;
  var scrollCallbacks = [];
  function initSmoothChoreography() {
    var V = window.WishVendor;
    if (!V || REDUCED) return;
    var lenis = new V.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", function (e) {
      scrollProg = Math.max(0, Math.min(1, e.progress || 0));
      if (V.ScrollTrigger) V.ScrollTrigger.update();
      for (var i = 0; i < scrollCallbacks.length; i++) scrollCallbacks[i](scrollProg, e.velocity || 0);
    });
    var lRaf = 0;
    function wakeLenis() {
      if (lRaf) return;
      function step(t) {
        lRaf = 0; lenis.raf(t);
        if (Math.abs(lenis.velocity || 0) > 0.02 || lenis.isScrolling) lRaf = requestAnimationFrame(step);
      }
      lRaf = requestAnimationFrame(step);
    }
    window.addEventListener("wheel", wakeLenis, { passive: true });
    window.addEventListener("touchmove", wakeLenis, { passive: true });
    window.addEventListener("keydown", wakeLenis, { passive: true });
    window.addEventListener("scroll", wakeLenis, { passive: true });

    if (V.gsap && V.ScrollTrigger) {
      document.querySelectorAll(".cinema-zoom-frame").forEach(function (el) {
        V.gsap.fromTo(el, { scale: 0.92, borderRadius: "28px" }, {
          scale: 1.0, borderRadius: "14px", ease: "none",
          scrollTrigger: { trigger: el, start: "top 88%", end: "top 24%", scrub: 0.6 }
        });
      });
    }
  }

  /* ==========================================================================
   * 1. FULL-BLEED THREE.JS WEBGL2 PBR TRUE-PHYSICS OPTICAL UNIVERSE
   *    Real PMREM RoomEnvironment + Physical Transmission/Dispersion + 1600 Force-Field Particles
   * ========================================================================== */
  var HERO_CTRL = null;
  function mountThreeOpticalUniverse(canvas, opts) {
    var V = window.WishVendor;
    if (!canvas || !V || !V.THREE) return null;
    var T = V.THREE;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (_) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    document.documentElement.setAttribute("data-3d-engine", "webgl2");

    var scene = new T.Scene();
    var pmrem = new T.PMREMGenerator(renderer);
    var envTex = pmrem.fromScene(new V.RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    var camera = new T.PerspectiveCamera(34, 16 / 9, 0.1, 100);
    camera.position.set(0, 0.15, 5.4);

    /* Studio Cinematography 3-Point Key / Rim / Fill Lights */
    var keyLight = new T.SpotLight(0xfff1d6, 55, 24, 0.55, 0.7, 1.2);
    keyLight.position.set(4.5, 5.2, 5.5);
    scene.add(keyLight);
    var rimLight = new T.PointLight(0x5eead4, 24, 18, 1.4);
    rimLight.position.set(-4.8, 2.2, -3.5);
    scene.add(rimLight);
    var underLight = new T.PointLight(0xe5c185, 16, 16, 1.5);
    underLight.position.set(0.4, -3.6, 2.6);
    scene.add(underLight);

    /* Hero Sculptural Optical Core Group */
    var rig = new T.Group();
    scene.add(rig);

    /* Physical Refracting Crystal / Imperial Jade / Optical Lens Material */
    var coreMat = new T.MeshPhysicalMaterial({
      color: new T.Color(0xdcfce7),
      emissive: new T.Color(0x031a14),
      emissiveIntensity: 0.35,
      metalness: 0.02,
      roughness: 0.06,
      transmission: 0.94,
      ior: 1.66,
      thickness: 2.2,
      attenuationColor: new T.Color(0x10b981),
      attenuationDistance: 1.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.62,
      iridescenceIOR: 1.38,
      envMapIntensity: 1.65
    });
    if ("dispersion" in coreMat) coreMat.dispersion = 0.48;

    var geos = [
      new T.TorusKnotGeometry(0.92, 0.29, 180, 36, 2, 3),
      new T.IcosahedronGeometry(1.24, 1),
      new T.TorusGeometry(1.06, 0.34, 48, 128),
      new T.SphereGeometry(1.18, 96, 96)
    ];
    var heroMesh = new T.Mesh(geos[opts && opts.initialShape ? opts.initialShape : 0], coreMat);
    rig.add(heroMesh);

    /* Inner Glowing Refracted Optical Kernel */
    var innerMat = new T.MeshPhysicalMaterial({
      color: new T.Color(0xf5deb3), metalness: 0.88, roughness: 0.14, clearcoat: 1.0, emissive: new T.Color(0x3b2a10), emissiveIntensity: 0.25
    });
    var innerCore = new T.Mesh(new T.OctahedronGeometry(0.42, 2), innerMat);
    rig.add(innerCore);

    /* Brushed Champagne Titanium Precision Vernier Gyro Rings */
    var ringMat = new T.MeshStandardMaterial({ color: 0xe2c799, metalness: 0.96, roughness: 0.16, envMapIntensity: 1.5 });
    var ring1 = new T.Mesh(new T.TorusGeometry(1.72, 0.014, 16, 140), ringMat);
    ring1.rotation.set(1.12, 0.34, 0.0);
    var ring2 = new T.Mesh(new T.TorusGeometry(2.02, 0.009, 16, 160), new T.MeshStandardMaterial({ color: 0x8be9da, metalness: 0.9, roughness: 0.22 }));
    ring2.rotation.set(-0.74, 0.88, 0.42);
    rig.add(ring1); rig.add(ring2);

    /* 1,500 Physical Force-Field Light-Quanta Particles */
    var pCount = 1500;
    var pPos = new Float32Array(pCount * 3);
    var pBase = new Float32Array(pCount * 3);
    var pCol = new Float32Array(pCount * 3);
    for (var i = 0; i < pCount; i++) {
      var rad = 2.2 + Math.pow(Math.random(), 0.7) * 5.2;
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(2 * Math.random() - 1);
      var x = rad * Math.sin(ph) * Math.cos(th);
      var y = rad * Math.cos(ph) * 0.58;
      var z = rad * Math.sin(ph) * Math.sin(th) - 0.8;
      pPos[i*3] = pBase[i*3] = x; pPos[i*3+1] = pBase[i*3+1] = y; pPos[i*3+2] = pBase[i*3+2] = z;
      var isCyan = (i % 5 === 0);
      pCol[i*3] = isCyan ? 0.37 : 0.92; pCol[i*3+1] = isCyan ? 0.92 : 0.79; pCol[i*3+2] = isCyan ? 0.83 : 0.56;
    }
    var pGeo = new T.BufferGeometry();
    pGeo.setAttribute("position", new T.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new T.BufferAttribute(pCol, 3));
    var pMat = new T.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false });
    var points = new T.Points(pGeo, pMat);
    scene.add(points);

    var st = {
      visible: true, rafId: 0, lastTs: 0, simTime: 0.3, drag: false, px: 0, py: 0,
      rotY: 0.35, rotX: 0.14, velY: 0.28, velX: 0.0,
      mx: { y: 0, yd: 0, f: 2.6, z: 0.86 }, my: { y: 0, yd: 0, f: 2.6, z: 0.86 }, tx: 0, ty: 0,
      pulse: { y: 0, yd: 0, f: 3.0, z: 0.72 }, scaleS: { y: 1, yd: 0, f: 2.8, z: 0.78 },
      camZ: { y: 5.3, yd: 0, f: 2.2, z: 0.88 }, targetCamZ: 5.3, spinUntil: performance.now() + 2600,
      scrollBoost: 0
    };

    function syncSize() {
      var parent = canvas.parentElement || document.documentElement;
      var w = Math.max(320, parent.clientWidth || window.innerWidth);
      var h = Math.max(320, parent.clientHeight || window.innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var isHero = !(opts && opts.centered);
      rig.position.x = (isHero && w >= 960) ? 1.38 : 0.0;
      rig.position.y = (isHero && w < 960) ? -0.15 : 0.0;
    }
    syncSize();
    window.addEventListener("resize", function () { syncSize(); wake(400); });

    function renderFrame(dt, activePulse) {
      var sc = st.scaleS.y + st.pulse.y * 0.08;
      rig.scale.setScalar(Math.max(0.4, sc));
      rig.rotation.y = st.rotY + st.mx.y * 0.35;
      rig.rotation.x = st.rotX - st.my.y * 0.24;
      innerCore.rotation.y = -st.simTime * 0.65;
      innerCore.rotation.z = st.simTime * 0.42;
      ring1.rotation.z = st.simTime * 0.22;
      ring2.rotation.x = -0.74 + st.simTime * 0.16;
      keyLight.position.x = 4.2 + st.mx.y * 3.8;
      keyLight.position.y = 4.6 + st.my.y * 2.8;
      camera.position.z = st.camZ.y;
      camera.position.x = st.mx.y * 0.32;
      camera.position.y = 0.08 + st.my.y * 0.22;
      camera.lookAt(rig.position.x * 0.28, 0, 0);
      points.rotation.y = st.simTime * 0.045 + st.rotY * 0.18;
      points.rotation.x = st.my.y * 0.08;
      if (activePulse && Math.abs(st.pulse.y) > 0.004) {
        var pos = pGeo.attributes.position.array;
        for (var k = 0; k < pCount; k++) {
          var bx = pBase[k*3], by = pBase[k*3+1], bz = pBase[k*3+2];
          var push = 1.0 + st.pulse.y * 0.14;
          pos[k*3] = bx * push; pos[k*3+1] = by * push; pos[k*3+2] = bz * push;
        }
        pGeo.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
    }

    function wake(extraMs) {
      if (extraMs) st.spinUntil = Math.max(st.spinUntil, performance.now() + extraMs);
      if (!st.visible || document.hidden) return;
      if (!st.rafId) { st.lastTs = 0; st.rafId = requestAnimationFrame(tick); }
    }
    function tick(ts) {
      st.rafId = 0;
      if (!st.visible || document.hidden) return;
      var dt = st.lastTs ? Math.min(0.034, Math.max(0.004, (ts - st.lastTs) / 1000)) : 0.016;
      st.lastTs = ts;
      var s1 = stepSpring(st.mx, st.tx, dt);
      var s2 = stepSpring(st.my, st.ty, dt);
      var s3 = stepSpring(st.pulse, 0, dt);
      var s4 = stepSpring(st.scaleS, 1.0, dt);
      var s5 = stepSpring(st.camZ, st.targetCamZ, dt);
      st.rotY += st.velY * dt; st.rotX = Math.max(-0.9, Math.min(0.9, st.rotX + st.velX * dt));
      st.velY = dampVel(st.velY, 3.6, dt); st.velX = dampVel(st.velX, 3.6, dt);
      var spinning = ts < st.spinUntil;
      if (spinning) { st.simTime += dt; st.rotY += dt * 0.14; }
      renderFrame(dt, !s3);
      var moving = spinning || st.drag || !s1 || !s2 || !s3 || !s4 || !s5 || Math.abs(st.velY) > 1e-4 || Math.abs(st.velX) > 1e-4;
      if (moving) st.rafId = requestAnimationFrame(tick);
    }

    var host = canvas.parentElement || canvas;
    host.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("button,a,input,select")) return;
      st.drag = true; st.px = e.clientX; st.py = e.clientY; st.pulse.yd += 4.2; wake(1800);
    });
    window.addEventListener("pointermove", function (e) {
      if (!st.visible) return;
      st.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2.0;
      st.ty = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2.0;
      if (st.drag) {
        var dx = e.clientX - st.px, dy = e.clientY - st.py; st.px = e.clientX; st.py = e.clientY;
        st.rotY += dx * 0.008; st.rotX = Math.max(-0.9, Math.min(0.9, st.rotX + dy * 0.006));
        st.velY = dx * 0.13; st.velX = dy * 0.09;
      }
      wake(380);
    }, { passive: true });
    window.addEventListener("pointerup", function () { st.drag = false; });
    scrollCallbacks.push(function (prog, vel) {
      if (!st.visible) return;
      var zTarget = (WASM && WASM.camera_rail_dist) ? (WASM.camera_rail_dist(prog * 2.2, 1.95)) : (5.3 - Math.min(1, prog * 2.5) * 1.1);
      st.targetCamZ = zTarget;
      st.velY += Math.max(-0.6, Math.min(0.6, vel * 0.012));
      wake(500);
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        st.visible = !!(ents[0] && ents[0].isIntersecting);
        if (st.visible) wake(1100); else if (st.rafId) { cancelAnimationFrame(st.rafId); st.rafId = 0; }
      }, { threshold: 0.03 });
      io.observe(host);
    }

    var ctrl = {
      wake: wake,
      setShape: function (idx) {
        var n = Math.max(0, Math.min(geos.length - 1, Number(idx) || 0));
        heroMesh.geometry = geos[n];
        st.scaleS.y = 0.78; st.scaleS.yd = 2.8; st.pulse.yd += 5.5; st.velY += 1.4;
        var pal = [
          { att: 0x10b981, col: 0xdcfce7, ior: 1.66 },
          { att: 0xf59e0b, col: 0xfef3c7, ior: 2.15 },
          { att: 0x38bdf8, col: 0xe0f2fe, ior: 1.48 },
          { att: 0xe5c185, col: 0xfaf5eb, ior: 1.75 }
        ][n];
        coreMat.attenuationColor.setHex(pal.att); coreMat.color.setHex(pal.col); coreMat.ior = pal.ior;
        wake(2200);
      },
      setParams: function (p) {
        if (!p) return;
        if (p.ior !== undefined) coreMat.ior = Number(p.ior);
        if (p.sss !== undefined) { coreMat.transmission = Math.max(0.15, Math.min(0.98, Number(p.sss))); coreMat.thickness = 0.4 + Number(p.sss) * 2.4; }
        if (p.roughBias !== undefined) coreMat.roughness = Math.max(0.02, Math.min(0.92, Number(p.roughBias)));
        wake(600);
      },
      setUserTextures: function (albCv, nrmCv, rghCv, metCv) {
        var tAlb = new T.CanvasTexture(albCv); tAlb.colorSpace = T.SRGBColorSpace; tAlb.needsUpdate = true;
        var tNrm = new T.CanvasTexture(nrmCv); tNrm.needsUpdate = true;
        coreMat.map = tAlb; coreMat.normalMap = tNrm;
        if (rghCv) { var tR = new T.CanvasTexture(rghCv); tR.needsUpdate = true; coreMat.roughnessMap = tR; }
        if (metCv) { var tM = new T.CanvasTexture(metCv); tM.needsUpdate = true; coreMat.metalnessMap = tM; }
        coreMat.transmission = 0.52; coreMat.roughness = 0.32; coreMat.needsUpdate = true;
        st.pulse.yd += 4.5; st.velY += 1.2; wake(2000);
      },
      refreshTheme: function () { wake(400); }
    };
    HERO_CTRL = ctrl;
    requestAnimationFrame(function () { renderFrame(0.016, false); wake(2400); });
    return ctrl;
  }

  /* ==========================================================================
   * 2. TRUE THREE.JS 3D 5-CHANNEL PHYSICAL GLASS EXPLODED MATERIAL STACK
   * ========================================================================== */
  function makeChannelCanvas(kind) {
    var cv = document.createElement("canvas"); cv.width = 256; cv.height = 172;
    var ctx = cv.getContext("2d"), img = ctx.createImageData(256, 172), d = img.data;
    for (var y = 0; y < 172; y++) {
      for (var x = 0; x < 256; x++) {
        var u = x / 256, v = y / 172;
        var w1 = Math.sin(u * 13 + Math.cos(v * 9.5) * 1.55) * 0.5 + 0.5;
        var w2 = Math.cos(u * 7 - v * 6 + Math.sin(u * 19 + v * 17) * 0.5) * 0.5 + 0.5;
        var g = Math.sin(u * 42 - v * 32) * 0.5 + 0.5, rad = Math.hypot(u - 0.5, v - 0.5), o = (y * 256 + x) * 4;
        if (kind === "albedo") { d[o] = 18 + w1 * 34; d[o+1] = 104 + w1 * 78 + w2 * 38; d[o+2] = 74 + w1 * 42; }
        else if (kind === "normal") { d[o] = 112 + (w1 - 0.5) * 90; d[o+1] = 118 + (w2 - 0.5) * 86; d[o+2] = 248; }
        else if (kind === "roughness") { var rv = 36 + g * 116 + w2 * 44; d[o] = d[o+1] = d[o+2] = rv; }
        else if (kind === "metallic") { var mv = 18 + Math.pow(w1 * w2, 2.0) * 212; d[o] = mv; d[o+1] = mv * 0.92; d[o+2] = mv * 0.78; }
        else { var tv = Math.max(18, Math.min(248, (1.16 - rad * 1.48) * 216 + w2 * 34)); d[o] = tv * 0.34; d[o+1] = tv * 0.96; d[o+2] = tv * 0.74; }
        d[o+3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }

  function mountThreeExplodedStack(canvas) {
    var V = window.WishVendor;
    if (!canvas || !V || !V.THREE) return;
    var T = V.THREE;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (_) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    var scene = new T.Scene();
    var pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new V.RoomEnvironment(), 0.04).texture; pmrem.dispose();
    var cam = new T.PerspectiveCamera(34, 4 / 3, 0.1, 40);
    cam.position.set(2.9, 2.3, 4.4); cam.lookAt(0, 0, 0);
    var sl = new T.DirectionalLight(0xfff4e0, 2.4); sl.position.set(4, 6, 4); scene.add(sl);
    var fl = new T.PointLight(0x5eead4, 10, 14); fl.position.set(-3, -1, 3); scene.add(fl);

    var kinds = ["albedo", "normal", "roughness", "metallic", "sss"];
    var plates = [];
    var group = new T.Group(); scene.add(group);
    var ySprings = [];
    for (var i = 0; i < 5; i++) {
      var tex = new T.CanvasTexture(makeChannelCanvas(kinds[i])); tex.colorSpace = T.SRGBColorSpace;
      var mat = new T.MeshPhysicalMaterial({ map: tex, metalness: 0.12, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.08, transparent: true, opacity: 0.94 });
      var sideMat = new T.MeshStandardMaterial({ color: 0xe5c185, metalness: 0.92, roughness: 0.22 });
      var mesh = new T.Mesh(new T.BoxGeometry(2.35, 0.055, 1.58), [sideMat, sideMat, mat, sideMat, sideMat, sideMat]);
      group.add(mesh); plates.push(mesh);
      ySprings.push({ y: (2 - i) * 0.42, yd: 0, f: 3.2, z: 0.80 });
    }
    var activeIdx = 0, rafId = 0, lastTs = 0, visible = false, yaw = { y: -0.32, yd: 0, f: 2.4, z: 0.86 }, targetYaw = -0.32;
    function sync() {
      var p = canvas.parentElement; var w = Math.max(280, p.clientWidth || 520), h = Math.max(260, p.clientHeight || 420);
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    sync(); window.addEventListener("resize", function () { sync(); wake(); });
    function wake() { if (!visible || document.hidden || rafId) return; lastTs = 0; rafId = requestAnimationFrame(tick); }
    function tick(ts) {
      rafId = 0; if (!visible || document.hidden) return;
      var dt = lastTs ? Math.min(0.034, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016; lastTs = ts;
      var asleepAll = stepSpring(yaw, targetYaw, dt);
      group.rotation.y = yaw.y;
      for (var k = 0; k < 5; k++) {
        var tz = evalLayerZ(k, activeIdx, 0.82) * 0.0105;
        var ok = stepSpring(ySprings[k], tz, dt);
        if (!ok) asleepAll = false;
        plates[k].position.y = ySprings[k].y;
        plates[k].position.x = (k === activeIdx ? 0.24 : 0.0);
        plates[k].scale.setScalar(k === activeIdx ? 1.05 : 0.98);
      }
      renderer.render(scene, cam);
      if (!asleepAll) rafId = requestAnimationFrame(tick);
    }
    var steps = document.querySelectorAll("[data-exp-step]");
    function focus(idx) {
      activeIdx = idx; targetYaw = -0.38 + idx * 0.12;
      steps.forEach(function (el, m) { el.classList.toggle("is-active", m === idx); });
      wake();
    }
    steps.forEach(function (el, i) { el.addEventListener("click", function () { focus(i); }); el.addEventListener("pointerenter", function () { focus(i); }); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (ents) {
        visible = !!(ents[0] && ents[0].isIntersecting);
        if (visible) wake(); else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      }, { threshold: 0.05 }).observe(canvas);
    }
    visible = true; focus(0);
  }

  function pushToast(msg) {
    var host = document.getElementById("os-toast-stack");
    if (!host) { host = document.createElement("div"); host.id = "os-toast-stack"; host.className = "toast-stack"; document.body.appendChild(host); }
    var el = document.createElement("div"); el.className = "toast-item"; el.textContent = msg; host.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }
  function setButtonState(btn, state, label) {
    if (!btn) return;
    if (!btn.getAttribute("data-orig-label")) btn.setAttribute("data-orig-label", btn.textContent || "");
    if (state === "loading") {
      btn.disabled = true;
      if (label) btn.textContent = label;
    } else if (state === "done") {
      btn.disabled = false;
      if (label) btn.textContent = label;
    } else {
      btn.disabled = false;
      var orig = btn.getAttribute("data-orig-label");
      if (orig) btn.textContent = orig;
    }
  }
  function readHealthSamples() {
    try {
      var raw = sessionStorage.getItem("physmat_health_samples_v1");
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.slice(-24);
      }
    } catch (_) {}
    return [];
  }
  function saveHealthSample(sample) {
    var arr = readHealthSamples();
    arr.push(sample);
    var trimmed = arr.slice(-24);
    try { sessionStorage.setItem("physmat_health_samples_v1", JSON.stringify(trimmed)); } catch (_) {}
    return trimmed;
  }
  function mountLiveHealthProbe(el, opts) {
    if (!el) return;
    var cfg = opts || {};
    var statusEl = cfg.statusEl || null;
    var metaEl = cfg.metaEl || null;
    var com = window.WishCommerceOS;
    var apiBase = (com && com.API_BASE) || "https://api.physmatlab.com";

    function paintBars(samples) {
      if (!samples.length) {
        el.innerHTML = "<span class='hb-bar is-pending' title='Probing " + apiBase + "/health...'></span>";
        return;
      }
      var html = "";
      for (var i = 0; i < samples.length; i++) {
        var s = samples[i];
        var cls = s.status === "online" ? "" : (s.status === "degraded" ? " is-degraded" : " is-offline");
        var hPx = s.status === "offline" ? 12 : Math.max(14, Math.min(34, Math.round(34 - Math.min(s.latency_ms || 0, 1200) / 60)));
        var tip = (s.checked_at_utc || "") + " · " + String(s.status || "unknown").toUpperCase() + " · " + (s.latency_ms || 0) + " ms";
        html += "<span class='hb-bar" + cls + "' style='height:" + hPx + "px' title='" + tip.split("'").join("") + "'></span>";
      }
      el.innerHTML = html;
    }

    async function runProbe() {
      if (statusEl) statusEl.innerHTML = "<span class='live-dot is-probing'></span> Probing " + apiBase + "/health…";
      paintBars(readHealthSamples());
      var res = null;
      if (com && typeof com.fetchLiveHealth === "function") {
        res = await com.fetchLiveHealth(5500);
      } else {
        var t0 = performance.now();
        try {
          var r = await fetch(apiBase + "/health", { cache: "no-store" });
          var d = await r.json();
          var ms = Math.max(1, Math.round(performance.now() - t0));
          res = Object.assign({ ok: Boolean(r.ok && d && d.ok !== false), status: r.ok ? (ms > 1500 ? "degraded" : "online") : "degraded", latency_ms: ms, http_status: r.status, checked_at_utc: new Date().toISOString() }, d || {});
        } catch (err) {
          res = { ok: false, status: "offline", latency_ms: Math.max(1, Math.round(performance.now() - t0)), http_status: 0, error: String((err && err.message) || "network_error"), checked_at_utc: new Date().toISOString() };
        }
      }
      var samples = saveHealthSample({
        status: res.status || (res.ok ? "online" : "offline"),
        latency_ms: res.latency_ms || 0,
        http_status: res.http_status || 0,
        checked_at_utc: res.checked_at_utc || new Date().toISOString()
      });
      paintBars(samples);
      if (statusEl) {
        if (res.ok && res.status === "online") {
          statusEl.className = "pill pill-cyan";
          statusEl.innerHTML = "<span class='live-dot'></span> API Online · " + res.latency_ms + " ms" + (res.version ? (" · v" + res.version) : "");
        } else if (res.ok || res.status === "degraded") {
          statusEl.className = "pill pill-gold";
          statusEl.innerHTML = "<span class='live-dot is-degraded'></span> API Degraded · " + res.latency_ms + " ms";
        } else {
          statusEl.className = "pill pill-danger";
          statusEl.innerHTML = "<span class='live-dot is-offline'></span> API Offline / Degraded (" + (res.error || "unreachable") + ")";
        }
      }
      if (metaEl) {
        metaEl.textContent = res.ok
          ? ("GET " + apiBase + "/health -> HTTP " + (res.http_status || 200) + " · " + res.latency_ms + " ms · " + samples.length + " live sample(s) this session · protocol " + (res.protocol_version || res.version || "live"))
          : ("GET " + apiBase + "/health -> OFFLINE / DEGRADED (" + (res.error || "unreachable") + ") · " + res.latency_ms + " ms · " + samples.length + " probe(s)");
      }
      return res;
    }

    runProbe();
    return { reprobe: runProbe };
  }

  window.WishPhysicsOS = {
    mountThreeUniverse: mountThreeOpticalUniverse,
    mountThreeStack: mountThreeExplodedStack,
    mountHeartbeatRail: mountLiveHealthProbe,
    mountLiveHealthProbe: mountLiveHealthProbe,
    setButtonState: setButtonState,
    pushToast: pushToast,
    refreshTheme: function () { if (HERO_CTRL) HERO_CTRL.refreshTheme(); },
    getWasm: function () { return WASM; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSmoothChoreography); else initSmoothChoreography();
})();
