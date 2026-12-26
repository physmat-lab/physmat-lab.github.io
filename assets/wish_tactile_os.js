/* ============================================================================
 * PhysMat Lab — Thin Tactile OS Glue Layer (Zero Hand-Rolled Engines)
 * Wires self-hosted OSS giants across all 29 pages:
 *   - Lenis 1.3 (inertial smooth scroll)
 *   - Motion 12 (true damped-spring physics & press/inView animations)
 *   - Fuse.js 7 (fuzzy search for G7 Bounded-FSM Ctrl+K / Cmd+K Command Palette)
 *   - Notyf 3   (accessible non-blocking toast stack)
 *   - Native Speculation Rules + View Transitions + Three.js offscreen sleep
 * ============================================================================ */
(function () {
  "use strict";

  var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IS_EN = function () { return document.documentElement.getAttribute("data-lang") !== "zh"; };
  var notyfInst = null;
  var lenisInst = null;

  /* 1. Notyf Toast Engine Bridge (Overrides window.PhysMatToast) */
  function initNotyf() {
    if (window.Notyf && !notyfInst) {
      notyfInst = new window.Notyf({
        duration: 2400,
        position: { x: "right", y: "bottom" },
        dismissible: true,
        ripple: false,
        types: [
          { type: "info", background: "#242323", icon: false },
          { type: "success", background: "#1A1919", icon: false },
          { type: "error", background: "#3B1520", icon: false }
        ]
      });
    }
    window.PhysMatToast = function (msg, kind) {
      var text = String(msg || "Done");
      if (notyfInst) {
        try {
          notyfInst.open({ type: kind === "error" ? "error" : "info", message: text });
          return;
        } catch (_) {}
      }
      var stack = document.querySelector(".t1-toast-stack");
      if (!stack) {
        stack = document.createElement("div");
        stack.className = "t1-toast-stack";
        document.body.appendChild(stack);
      }
      var node = document.createElement("div");
      node.className = "t1-toast";
      node.textContent = text;
      stack.appendChild(node);
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2200);
    };
  }

  /* 2. Lenis 1.3 Inertial Smooth Scroll (Auto-disabled on reduced motion) */
  function initLenis() {
    if (REDUCED_MOTION || typeof window.Lenis !== "function") return;
    if (lenisInst) return;
    try {
      lenisInst = new window.Lenis({
        duration: 0.95,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.25
      });
      var rafId = 0;
      function raf(time) {
        lenisInst.raf(time);
        rafId = window.requestAnimationFrame(raf);
      }
      rafId = window.requestAnimationFrame(raf);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden && rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
        else if (!document.hidden && !rafId) { rafId = window.requestAnimationFrame(raf); }
      });
    } catch (_) {}
  }

  /* 3. Motion.dev True Spring Physics (Staggered Entrance + Tactile Press) */
  function initMotionSprings() {
    if (REDUCED_MOTION || !window.Motion || typeof window.Motion.animate !== "function") return;
    var M = window.Motion;
    try {
      if (typeof M.inView === "function") {
        var revealNodes = document.querySelectorAll(".hcell, .t1-card, .qed-panel, .price-card");
        revealNodes.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.95) return; // Never delay above-the-fold LCP!
          el.style.opacity = "0";
          el.style.transform = "translateY(14px)";
          M.inView(el, function () {
            M.animate(el, { opacity: [0, 1], transform: ["translateY(14px)", "translateY(0px)"] }, {
              type: "spring",
              stiffness: 260,
              damping: 27.5,
              mass: 1.0
            });
          }, { amount: 0.12 });
        });
      }
      if (typeof M.press === "function") {
        M.press(".btn, .cmdk-trigger", function (el) {
          M.animate(el, { scale: 0.968 }, { type: "spring", stiffness: 520, damping: 28 });
          return function () {
            M.animate(el, { scale: 1.0 }, { type: "spring", stiffness: 420, damping: 24 });
          };
        });
      }
    } catch (_) {}
  }

  /* 4. G7 Bounded-FSM Command Palette (CLOSED | OPEN | NAVIGATING) + Fuse.js Fuzzy Search */
  var COMMANDS = [
    { id: "home", zh: "首页 · 光学渲染与物理数据", en: "Home · Optical Engine & Physical AI", tag: "PAGE", href: "index.html", kw: "home index overview 首页 官网" },
    { id: "agent", zh: "QED V3 实盘终端 · 连续梯度场与毒流盾", en: "QED V3 Live Terminal · Continuous Field & Shield", tag: "LIVE", href: "agent.html", kw: "qed btc bitcoin shield terminal x402 比特币 实盘 毒流盾" },
    { id: "benchmarks", zh: "实测基准 · 0 KB LUT 性能与精度报告", en: "Benchmarks · 0 KB LUT Perf & Accuracy", tag: "DATA", href: "benchmarks.html", kw: "benchmarks sss ue5 fps perf 性能 基准" },
    { id: "pricing", zh: "商业定价 · Studio Pack & 企业数据", en: "Pricing · Studio Pack & Enterprise Data", tag: "BUY", href: "pricing.html", kw: "pricing buy license pro enterprise 定价 购买" },
    { id: "tools", zh: "在线工具实验室 · ExactQuant & PixelACES", en: "Tools Lab · ExactQuant & PixelACES WASM", tag: "WASM", href: "tools.html", kw: "tools lab wasm quant aces 工具 实验室" },
    { id: "mcp", zh: "MCP 远程网关 · 13 个零浏览器工具", en: "MCP Gateway · 13 Zero-Browser Tools", tag: "MCP", href: "mcp.html", kw: "mcp agent tools api 网关 工具" },
    { id: "blog", zh: "工程技术博客 · 深度白皮书文章", en: "Engineering Blog · Deep Technical Guides", tag: "DOCS", href: "blog.html", kw: "blog articles docs 博客 文档" },
    { id: "status", zh: "系统实时健康状态页", en: "Live System Status & Uptime", tag: "OPS", href: "status.html", kw: "status health uptime 状态 监控" },
    { id: "act_theme", zh: "切换 暖炭暗黑 / 柔和象牙亮色 主题", en: "Toggle Obsidian Dark / Soft Ivory Theme", tag: "ACTION", action: "theme", kw: "theme dark light ivory obsidian 主题 暗黑 亮色" },
    { id: "act_lang", zh: "切换界面语言 (中文 / English)", en: "Switch Interface Language (EN / 中文)", tag: "ACTION", action: "lang", kw: "language chinese english 语言 中英文" },
    { id: "act_desk", zh: "打开工程师直连工单抽屉 (CRM)", en: "Open Direct Engineer Desk Drawer (CRM)", tag: "CRM", action: "desk", kw: "support engineer contact desk crm 工单 联系 客服" },
    { id: "act_copy_qed", zh: "复制 QED V3 实盘战绩 API 地址", en: "Copy QED V3 Live Track-Record API URL", tag: "COPY", action: "copy_qed", kw: "copy api qed track record url 复制 接口" }
  ];

  function initCommandPalette() {
    var fsm = "CLOSED";
    var selectedIdx = 0;
    var activeList = COMMANDS.slice();
    var fuse = typeof window.Fuse === "function"
      ? new window.Fuse(COMMANDS, { keys: ["zh", "en", "kw", "tag"], threshold: 0.38, ignoreLocation: true })
      : null;

    var backdrop = document.createElement("div");
    backdrop.className = "cmdk-backdrop";
    backdrop.setAttribute("data-fsm", "CLOSED");
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Command Palette");
    backdrop.innerHTML =
      "<div class='cmdk-dialog'>" +
      "  <div class='cmdk-head'>" +
      "    <span style='color:var(--muted);font-family:var(--font-mono);font-size:13px'>&gt;_</span>" +
      "    <input class='cmdk-input' type='text' autocomplete='off' spellcheck='false' placeholder='Search pages, QED V3, theme, API… / 搜索页面或指令…'/>" +
      "    <span class='cmdk-kbd'>ESC</span>" +
      "  </div>" +
      "  <div class='cmdk-list' data-lenis-prevent role='listbox'></div>" +
      "  <div class='cmdk-foot'><span>↑↓ 导航 · Enter 执行</span><span style='font-family:var(--font-mono)'>PhysMat Tactile OS · Fuse.js</span></div>" +
      "</div>";
    document.body.appendChild(backdrop);

    var inputEl = backdrop.querySelector(".cmdk-input");
    var listEl = backdrop.querySelector(".cmdk-list");
    var dialogEl = backdrop.querySelector(".cmdk-dialog");

    function renderList() {
      var en = IS_EN();
      if (!activeList.length) {
        listEl.innerHTML = "<div style='padding:18px;text-align:center;color:var(--muted);font-size:13px'>" + (en ? "No matching command" : "没有匹配指令") + "</div>";
        return;
      }
      if (selectedIdx >= activeList.length) selectedIdx = 0;
      if (selectedIdx < 0) selectedIdx = activeList.length - 1;
      listEl.innerHTML = activeList.map(function (item, idx) {
        return "<button type='button' class='cmdk-item' role='option' data-idx='" + idx + "' aria-selected='" + (idx === selectedIdx ? "true" : "false") + "'>" +
          "<span>" + (en ? item.en : item.zh) + "</span>" +
          "<span class='cmdk-item-tag'>" + item.tag + "</span>" +
          "</button>";
      }).join("");
    }

    function setFsm(next) {
      fsm = next;
      backdrop.setAttribute("data-fsm", next);
      if (next === "OPEN") {
        inputEl.value = "";
        activeList = COMMANDS.slice();
        selectedIdx = 0;
        renderList();
        if (lenisInst && typeof lenisInst.stop === "function") lenisInst.stop();
        if (!REDUCED_MOTION && window.Motion && typeof window.Motion.animate === "function") {
          window.Motion.animate(dialogEl, { opacity: [0.6, 1], transform: ["translateY(-10px) scale(0.97)", "translateY(0px) scale(1)"] }, {
            type: "spring", stiffness: 320, damping: 28
          });
        }
        setTimeout(function () { inputEl.focus(); }, 16);
      } else {
        if (lenisInst && typeof lenisInst.start === "function") lenisInst.start();
      }
    }

    function executeItem(item) {
      if (!item || fsm === "NAVIGATING") return;
      if (item.href) {
        setFsm("NAVIGATING");
        window.location.href = item.href;
        return;
      }
      setFsm("CLOSED");
      if (item.action === "theme") {
        var tb = document.getElementById("os-theme-btn");
        if (tb) tb.click();
        window.PhysMatToast(IS_EN() ? "Theme switched" : "已切换明暗主题");
      } else if (item.action === "lang") {
        var lb = document.getElementById("os-lang-btn");
        if (lb) lb.click();
      } else if (item.action === "desk") {
        if (window.WishOpenEngineerDesk) window.WishOpenEngineerDesk();
        else { var db = document.querySelector("[data-open-desk], #os-desk-fab"); if (db) db.click(); }
      } else if (item.action === "copy_qed") {
        var url = "https://api.physmatlab.com/qed/v1/track-record";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            window.PhysMatToast(IS_EN() ? "Copied QED V3 API URL" : "已复制 QED V3 实盘接口地址");
          }).catch(function () {});
        }
      }
    }

    inputEl.addEventListener("input", function () {
      var q = String(inputEl.value || "").trim();
      if (!q) {
        activeList = COMMANDS.slice();
      } else if (fuse) {
        activeList = fuse.search(q).map(function (r) { return r.item; });
      } else {
        var low = q.toLowerCase();
        activeList = COMMANDS.filter(function (c) { return (c.zh + " " + c.en + " " + c.kw).toLowerCase().indexOf(low) >= 0; });
      }
      selectedIdx = 0;
      renderList();
    });

    listEl.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".cmdk-item") : null;
      if (!btn) return;
      var idx = Number(btn.getAttribute("data-idx"));
      if (activeList[idx]) executeItem(activeList[idx]);
    });

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) setFsm("CLOSED");
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "k") {
        e.preventDefault();
        setFsm(fsm === "OPEN" ? "CLOSED" : "OPEN");
        return;
      }
      if (fsm !== "OPEN") return;
      if (e.key === "Escape") { e.preventDefault(); setFsm("CLOSED"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); selectedIdx += 1; renderList(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); selectedIdx -= 1; renderList(); }
      else if (e.key === "Enter") { e.preventDefault(); executeItem(activeList[selectedIdx]); }
    });

    window.WishToggleCmdK = function () {
      setFsm(fsm === "OPEN" ? "CLOSED" : "OPEN");
    };
  }

  function bootTactileOs() {
    initNotyf();
    initLenis();
    initCommandPalette();
    initMotionSprings();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTactileOs);
  } else {
    bootTactileOs();
  }
})();
