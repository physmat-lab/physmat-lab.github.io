/* PhysMat Lab Cinema Motion Runtime — Zero External Dependencies, Zero Regex */
(function () {
  "use strict";

  var reducedMotion = false;
  if (window.matchMedia) {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* 1. Language Switcher + Scroll Progress Bar */
  function initLang() {
    var q = "";
    try {
      q = new URLSearchParams(window.location.search).get("lang") || "";
    } catch (e) {
      q = "";
    }
    var saved = "";
    try {
      saved = window.localStorage.getItem("pml_lang") || "";
    } catch (e) {
      saved = "";
    }
    var lang = (q === "zh" || q === "en") ? q : ((saved === "zh" || saved === "en") ? saved : "en");
    document.documentElement.setAttribute("data-lang", lang);

    function syncLabel(cur) {
      var btn = document.getElementById("lang-btn");
      if (btn) btn.textContent = cur === "zh" ? "EN" : "中文";
    }

    window.togglePmlLang = function () {
      var cur = document.documentElement.getAttribute("data-lang") === "zh" ? "en" : "zh";
      document.documentElement.setAttribute("data-lang", cur);
      try {
        window.localStorage.setItem("pml_lang", cur);
      } catch (e) {}
      syncLabel(cur);
    };
    syncLabel(lang);
  }

  function initScrollProgress() {
    var bar = document.querySelector(".scroll-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "scroll-progress";
      document.body.appendChild(bar);
    }
    function update() {
      var doc = document.documentElement;
      var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      bar.style.width = pct.toFixed(2) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* 2. Real Second-Order Spring-Damper ODE Integrator (Sub-Stepped Symplectic Euler) */
  function Spring1D(initial, stiffness, damping, mass) {
    this.x = typeof initial === "number" ? initial : 0;
    this.v = 0;
    this.target = this.x;
    this.k = typeof stiffness === "number" ? stiffness : 170;
    this.c = typeof damping === "number" ? damping : 20;
    this.m = typeof mass === "number" && mass > 0 ? mass : 1;
  }

  Spring1D.prototype.setTarget = function (t) {
    this.target = t;
  };

  Spring1D.prototype.step = function (dt) {
    var clamped = Math.min(Math.max(dt, 0.001), 0.05);
    var subSteps = Math.max(1, Math.ceil(clamped / 0.008));
    var h = clamped / subSteps;
    for (var i = 0; i < subSteps; i++) {
      var acc = (this.k * (this.target - this.x) - this.c * this.v) / this.m;
      this.v += acc * h;
      this.x += this.v * h;
    }
    return this.x;
  };

  Spring1D.prototype.isSettled = function (eps) {
    var tol = typeof eps === "number" ? eps : 0.001;
    return Math.abs(this.target - this.x) < tol && Math.abs(this.v) < tol * 4;
  };

  window.PhysMatSpring = Spring1D;

  /* 3. Magnetic CTA Buttons & Card Spotlight Tracking */
  function initMagneticAndSpotlight() {
    var spotNodes = document.querySelectorAll(".card, .kpi, .gallery-item, .studio-map-card");
    for (var i = 0; i < spotNodes.length; i++) {
      (function (el) {
        el.addEventListener("pointermove", function (ev) {
          var rect = el.getBoundingClientRect();
          el.style.setProperty("--mx", (ev.clientX - rect.left).toFixed(1) + "px");
          el.style.setProperty("--my", (ev.clientY - rect.top).toFixed(1) + "px");
        }, { passive: true });
      })(spotNodes[i]);
    }

    if (reducedMotion) return;
    var magNodes = document.querySelectorAll(".btn-gold, .btn-magnetic, .lang-btn");
    var activeSprings = [];

    for (var j = 0; j < magNodes.length; j++) {
      (function (btn) {
        var entry = {
          el: btn,
          sx: new Spring1D(0, 210, 18, 1),
          sy: new Spring1D(0, 210, 18, 1),
          active: false
        };
        activeSprings.push(entry);

        btn.addEventListener("pointermove", function (ev) {
          var r = btn.getBoundingClientRect();
          var dx = ((ev.clientX - (r.left + r.width * 0.5)) / Math.max(r.width * 0.5, 1)) * 5.5;
          var dy = ((ev.clientY - (r.top + r.height * 0.5)) / Math.max(r.height * 0.5, 1)) * 4.5;
          entry.sx.setTarget(Math.max(-6, Math.min(6, dx)));
          entry.sy.setTarget(Math.max(-5, Math.min(5, dy)));
          entry.active = true;
          ensureSpringLoop();
        }, { passive: true });

        btn.addEventListener("pointerleave", function () {
          entry.sx.setTarget(0);
          entry.sy.setTarget(0);
          entry.active = true;
          ensureSpringLoop();
        }, { passive: true });
      })(magNodes[j]);
    }

    var rafId = 0;
    var lastTs = 0;
    function tickSprings(ts) {
      if (!lastTs) lastTs = ts;
      var dt = (ts - lastTs) / 1000;
      lastTs = ts;
      var anyRunning = false;
      for (var k = 0; k < activeSprings.length; k++) {
        var item = activeSprings[k];
        if (!item.active) continue;
        var x = item.sx.step(dt);
        var y = item.sy.step(dt);
        item.el.style.transform = "translate3d(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px, 0)";
        if (item.sx.isSettled(0.02) && item.sy.isSettled(0.02)) {
          if (item.sx.target === 0 && item.sy.target === 0) {
            item.el.style.transform = "";
          }
          item.active = false;
        } else {
          anyRunning = true;
        }
      }
      if (anyRunning) {
        rafId = window.requestAnimationFrame(tickSprings);
      } else {
        rafId = 0;
        lastTs = 0;
      }
    }

    function ensureSpringLoop() {
      if (!rafId) rafId = window.requestAnimationFrame(tickSprings);
    }
  }

  /* 4. Interactive 4K Before/After Optical Comparison Sliders */
  function initBeforeAfterStages() {
    var stages = document.querySelectorAll(".ba-stage");
    for (var i = 0; i < stages.length; i++) {
      (function (stage) {
        var initial = parseFloat(stage.getAttribute("data-initial") || "50");
        if (isNaN(initial)) initial = 50;
        var spring = new Spring1D(initial, 240, 25, 1);
        var dragging = false;
        var raf = 0;
        var prevTs = 0;

        function applyPos(pct) {
          var clamped = Math.max(2, Math.min(98, pct));
          stage.style.setProperty("--ba-pos", clamped.toFixed(2) + "%");
        }

        function stepAnim(ts) {
          if (!prevTs) prevTs = ts;
          var dt = (ts - prevTs) / 1000;
          prevTs = ts;
          var cur = reducedMotion ? spring.target : spring.step(dt);
          if (reducedMotion) spring.x = spring.target;
          applyPos(cur);
          if (!reducedMotion && !spring.isSettled(0.04)) {
            raf = window.requestAnimationFrame(stepAnim);
          } else {
            applyPos(spring.target);
            raf = 0;
            prevTs = 0;
          }
        }

        function setFromClientX(clientX) {
          var r = stage.getBoundingClientRect();
          var pct = ((clientX - r.left) / Math.max(r.width, 1)) * 100;
          spring.setTarget(Math.max(2, Math.min(98, pct)));
          if (!raf) raf = window.requestAnimationFrame(stepAnim);
        }

        stage.setAttribute("tabindex", "0");
        stage.setAttribute("role", "slider");
        stage.setAttribute("aria-label", "Before and After optical comparison slider");
        applyPos(initial);

        stage.addEventListener("pointerdown", function (ev) {
          dragging = true;
          stage.classList.add("is-dragging");
          if (stage.setPointerCapture) stage.setPointerCapture(ev.pointerId);
          setFromClientX(ev.clientX);
        });

        stage.addEventListener("pointermove", function (ev) {
          if (!dragging) return;
          setFromClientX(ev.clientX);
        });

        function stopDrag() {
          dragging = false;
          stage.classList.remove("is-dragging");
        }
        stage.addEventListener("pointerup", stopDrag);
        stage.addEventListener("pointercancel", stopDrag);

        stage.addEventListener("keydown", function (ev) {
          if (ev.key === "ArrowLeft") {
            spring.setTarget(Math.max(2, spring.target - 5));
            if (!raf) raf = window.requestAnimationFrame(stepAnim);
          } else if (ev.key === "ArrowRight") {
            spring.setTarget(Math.min(98, spring.target + 5));
            if (!raf) raf = window.requestAnimationFrame(stepAnim);
          }
        });
      })(stages[i]);
    }
  }

  /* 5. Darkroom Optical Caustics Field Background Canvas (Low Alpha <= 0.08, Pauses on Hidden) */
  function initCausticsCanvas() {
    if (reducedMotion) return;
    var canvas = document.getElementById("cinema-bg-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "cinema-bg-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.insertBefore(canvas, document.body.firstChild);
    }
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0;
    var h = 0;
    var mx = new Spring1D(0.5, 45, 11, 1);
    var my = new Spring1D(0.28, 45, 11, 1);
    var t = 0;
    var lastTs = 0;
    var running = !document.hidden;

    function resize() {
      var scale = 0.6;
      w = Math.max(320, Math.floor(window.innerWidth * scale));
      h = Math.max(240, Math.floor(window.innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", function (ev) {
      mx.setTarget(ev.clientX / Math.max(window.innerWidth, 1));
      my.setTarget(ev.clientY / Math.max(window.innerHeight, 1));
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) {
        lastTs = 0;
        window.requestAnimationFrame(renderFrame);
      }
    });

    function renderFrame(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.033, Math.max(0.004, (ts - lastTs) / 1000));
      lastTs = ts;
      t += dt * 0.42;

      var px = mx.step(dt) * w;
      var py = my.step(dt) * h;

      ctx.clearRect(0, 0, w, h);

      var g1 = ctx.createRadialGradient(px, py, 8, px, py, Math.max(w, h) * 0.48);
      g1.addColorStop(0, "rgba(229, 193, 133, 0.065)");
      g1.addColorStop(0.55, "rgba(229, 193, 133, 0.018)");
      g1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = 1.1;
      for (var wave = 0; wave < 4; wave++) {
        ctx.beginPath();
        var baseY = h * (0.22 + wave * 0.19);
        ctx.strokeStyle = wave % 2 === 0 ? "rgba(229, 193, 133, 0.055)" : "rgba(94, 234, 212, 0.038)";
        for (var x = 0; x <= w; x += 28) {
          var nx = x / Math.max(w, 1);
          var dist = Math.abs(x - px) / Math.max(w * 0.4, 1);
          var ripple = Math.exp(-dist * dist * 2.2) * ((py - baseY) * 0.14);
          var y = baseY + Math.sin(nx * 5.2 + t * (1.1 + wave * 0.25) + wave * 1.4) * (16 + wave * 4) + ripple;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      window.requestAnimationFrame(renderFrame);
    }

    resize();
    if (running) window.requestAnimationFrame(renderFrame);
  }

  /* 6. Viewport Stagger Reveal Observer (First-Fold Immediately Visible) */
  function initRevealObserver() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("reveal-visible");
      return;
    }

    document.documentElement.classList.add("cinema-js-ready");
    var vh = window.innerHeight || 900;
    var deferred = [];

    for (var j = 0; j < nodes.length; j++) {
      var rect = nodes[j].getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        nodes[j].classList.add("reveal-visible");
      } else {
        deferred.push(nodes[j]);
      }
    }

    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      for (var k = 0; k < entries.length; k++) {
        if (!entries[k].isIntersecting) continue;
        var el = entries[k].target;
        el.style.transitionDelay = (order * 45) + "ms";
        el.classList.add("reveal-visible");
        io.unobserve(el);
        order += 1;
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

    for (var m = 0; m < deferred.length; m++) io.observe(deferred[m]);
  }

  /* 7. KPI Spring Counter (Zero Regex, Exact Numeric Preservation) */
  function parseLeadingNumber(text) {
    var s = text.trim();
    var start = -1;
    var end = -1;
    var seenDot = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      var isDigit = ch >= "0" && ch <= "9";
      if (start < 0) {
        if (isDigit) {
          start = i;
          end = i + 1;
        }
      } else if (isDigit) {
        end = i + 1;
      } else if (ch === "." && !seenDot) {
        seenDot = true;
        end = i + 1;
      } else {
        break;
      }
    }
    if (start < 0) return null;
    var numStr = s.slice(start, end);
    var dotIdx = numStr.indexOf(".");
    var decimals = dotIdx >= 0 ? (numStr.length - dotIdx - 1) : 0;
    var val = parseFloat(numStr);
    if (isNaN(val) || val <= 0) return null;
    return {
      prefix: s.slice(0, start),
      value: val,
      decimals: decimals,
      suffix: s.slice(end),
      original: s
    };
  }

  function animateKpiNode(el) {
    if (el.getAttribute("data-counted") === "1") return;
    el.setAttribute("data-counted", "1");
    var parsed = parseLeadingNumber(el.textContent || "");
    if (!parsed || reducedMotion) return;

    var sp = new Spring1D(0, 120, 22, 1);
    sp.setTarget(parsed.value);
    var prev = 0;

    function frame(ts) {
      if (!prev) prev = ts;
      var dt = (ts - prev) / 1000;
      prev = ts;
      var cur = Math.min(parsed.value, Math.max(0, sp.step(dt)));
      if (sp.isSettled(0.004 * Math.max(1, parsed.value))) {
        el.textContent = parsed.original;
        return;
      }
      el.textContent = parsed.prefix + cur.toFixed(parsed.decimals) + parsed.suffix;
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function initKpiCounters() {
    var nums = document.querySelectorAll(".kpi .num, .fact-num");
    if (!nums.length) return;
    if (reducedMotion || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          animateKpiNode(entries[i].target);
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.25 });
    for (var j = 0; j < nums.length; j++) io.observe(nums[j]);
  }

  /* 8. Cinema Darkroom 4K Lightbox Viewer */
  function initLightbox() {
    var box = document.getElementById("cinema-lightbox");
    if (!box) {
      box = document.createElement("div");
      box.id = "cinema-lightbox";
      box.className = "lightbox";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.innerHTML =
        "<button type='button' class='lightbox-close' aria-label='Close'>&times;</button>" +
        "<img class='lightbox-img' src='data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%221%22%20height=%221%22/%3E' alt='4K Darkroom Preview'/>" +
        "<div class='lightbox-caption'></div>";
      document.body.appendChild(box);
    }

    var imgEl = box.querySelector(".lightbox-img");
    var capEl = box.querySelector(".lightbox-caption");
    var closeBtn = box.querySelector(".lightbox-close");

    function closeBox() {
      box.classList.remove("is-open");
      box.classList.remove("is-zoomed");
    }

    window.pmlOpenLightbox = function (src, caption) {
      if (!src) return;
      imgEl.src = src;
      capEl.textContent = caption || "";
      box.classList.remove("is-zoomed");
      box.classList.add("is-open");
    };

    closeBtn.addEventListener("click", closeBox);
    box.addEventListener("click", function (ev) {
      if (ev.target === box) closeBox();
    });
    imgEl.addEventListener("click", function () {
      box.classList.toggle("is-zoomed");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && box.classList.contains("is-open")) closeBox();
    });

    var clickable = document.querySelectorAll(".cinema-gallery img, .chart-row img, [data-lightbox]");
    for (var i = 0; i < clickable.length; i++) {
      (function (el) {
        el.addEventListener("click", function () {
          var src = el.getAttribute("data-lightbox") || el.getAttribute("src") || "";
          var cap = el.getAttribute("data-caption") || el.getAttribute("alt") || "";
          window.pmlOpenLightbox(src, cap);
        });
      })(clickable[i]);
    }
  }

  /* 9. Enterprise B2B ROI Calculator Binding (Optional Enhancement) */
  function initEnterpriseCalc() {
    var root = document.querySelector(".ent-calc");
    if (!root) return;
    var gpuIn = root.querySelector("[data-calc='gpus']");
    var hrsIn = root.querySelector("[data-calc='hours']");
    var rateIn = root.querySelector("[data-calc='rate']");
    var saveOut = root.querySelector("[data-out='monthly_save']");
    var speedOut = root.querySelector("[data-out='speedup']");
    if (!gpuIn || !hrsIn || !rateIn) return;

    function recalc() {
      var gpus = Math.max(1, parseFloat(gpuIn.value) || 1);
      var hrs = Math.max(1, parseFloat(hrsIn.value) || 100);
      var rate = Math.max(0.1, parseFloat(rateIn.value) || 2.2);
      var baselineCost = gpus * hrs * rate;
      var saved = baselineCost * (1 - 1 / 1.44);
      if (saveOut) saveOut.textContent = "$" + Math.round(saved).toLocaleString() + " / mo";
      if (speedOut) speedOut.textContent = "1.44x Cycles / 9.39x PBRT-v4";
    }

    gpuIn.addEventListener("input", recalc);
    hrsIn.addEventListener("input", recalc);
    rateIn.addEventListener("input", recalc);
    recalc();
  }

  /* 9b. 2nd-Order Spring ODE Subtle 3D Spatial Tilt (Max ±3deg, Zero Dizzy, Reduced-Motion Safe) */
  function initSpring3DTilt() {
    if (reducedMotion || window.matchMedia("(hover: none)").matches) return;
    var cards = document.querySelectorAll(".gallery-card, .sci-card, .tier-col, .quiet-panel");
    for (var i = 0; i < cards.length; i++) {
      (function (el) {
        var spRx = new Spring1D(0, 155, 22, 1);
        var spRy = new Spring1D(0, 155, 22, 1);
        var raf = 0;
        var prev = 0;
        function step(ts) {
          if (!prev) prev = ts;
          var dt = Math.min(0.032, Math.max(0.004, (ts - prev) / 1000));
          prev = ts;
          var rx = spRx.step(dt);
          var ry = spRy.step(dt);
          el.style.transform = "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
          if (spRx.isSettled(0.02) && spRy.isSettled(0.02)) {
            if (Math.abs(spRx.target) < 0.01 && Math.abs(spRy.target) < 0.01) el.style.transform = "";
            raf = 0;
            prev = 0;
            return;
          }
          raf = window.requestAnimationFrame(step);
        }
        el.addEventListener("pointermove", function (ev) {
          var r = el.getBoundingClientRect();
          if (r.width < 40 || r.height < 40) return;
          var nx = (ev.clientX - r.left) / r.width - 0.5;
          var ny = (ev.clientY - r.top) / r.height - 0.5;
          spRx.setTarget(-ny * 5.6);
          spRy.setTarget(nx * 5.6);
          if (!raf) raf = window.requestAnimationFrame(step);
        });
        el.addEventListener("pointerleave", function () {
          spRx.setTarget(0);
          spRy.setTarget(0);
          if (!raf) raf = window.requestAnimationFrame(step);
        });
      })(cards[i]);
    }
  }

  /* 9c. Tactile 2nd-Order Press-Release Elastic Bounce ODE (Apple/Linear Tactile Feel) */
  function initElasticPressSpring() {
    if (reducedMotion) return;
    var targets = document.querySelectorAll(".btn-gold, .btn-glass, .btn-ghost, .reel-tab, .portal-tab, .chip-btn");
    for (var i = 0; i < targets.length; i++) {
      (function (el) {
        var sp = new Spring1D(1.0, 320, 17, 1);
        var raf = 0;
        var prev = 0;
        function tick(ts) {
          if (!prev) prev = ts;
          var dt = Math.min(0.032, Math.max(0.004, (ts - prev) / 1000));
          prev = ts;
          var sc = sp.step(dt);
          el.style.scale = sc.toFixed(4);
          if (sp.isSettled(0.0012)) {
            if (Math.abs(sp.target - 1.0) < 0.001) el.style.scale = "";
            raf = 0;
            prev = 0;
            return;
          }
          raf = window.requestAnimationFrame(tick);
        }
        el.addEventListener("pointerdown", function () {
          sp.setTarget(0.955);
          if (!raf) raf = window.requestAnimationFrame(tick);
        }, { passive: true });
        function release() {
          sp.setTarget(1.0);
          sp.v += 0.36;
          if (!raf) raf = window.requestAnimationFrame(tick);
        }
        el.addEventListener("pointerup", release, { passive: true });
        el.addEventListener("pointerleave", function () {
          if (sp.target < 0.99) release();
        }, { passive: true });
      })(targets[i]);
    }
  }

  function boot() {
    initLang();
    initScrollProgress();
    initRevealObserver();
    initMagneticAndSpotlight();
    initSpring3DTilt();
    initElasticPressSpring();
    initBeforeAfterStages();
    initCausticsCanvas();
    initKpiCounters();
    initLightbox();
    initEnterpriseCalc();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

