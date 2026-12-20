/* Enterprise Frontend Shell: Cmd+K Palette, Toast Stack, Mobile Drawer (Zero Deps, Zero Regex) */
(function () {
  var API = "https://api.physmatlab.com";
  function rootPrefix() {
    var p = location.pathname || "/";
    if (p.indexOf("/tools/") !== -1 || p.indexOf("/posts/") !== -1 || p.indexOf("/dev/") !== -1 || p.indexOf("/3d/") !== -1 || p.indexOf("/gpu/") !== -1) return "../";
    return "";
  }
  var PRE = rootPrefix();

  var ITEMS = [
    { title: "True 4K PBR+SSS Studio (UE5 ORM + Unity MaskMap + Blender) / 真 4K 材质工作室", tag: "STUDIO", href: PRE + "portal.html" },
    { title: "Public Silicon Benchmarks & Founding 10 Free Partner Program / 公开复现基准与种子合作", tag: "PROOF", href: PRE + "benchmark.html" },
    { title: "WishEngine Interactive Optical Studio / 许愿机 3D 光学实验室", tag: "PAGE", href: PRE + "wish.html" },
    { title: "Order Confirmed & Instant Workspace Unlock / 付款自动解锁工作台", tag: "UNLOCK", href: PRE + "success.html" },
    { title: "Enterprise Mutual NDA & ROI Estimator / 企业 NDA 授权与算力测算", tag: "B2B", href: PRE + "enterprise.html" },
    { title: "Interactive API Playground & OpenAPI 3.1 Docs / 交互式 API 演练场", tag: "DOCS", href: PRE + "docs.html" },
    { title: "Live System Status & 99.9% SLO Telemetry / 实时系统状态监控页", tag: "SLO", href: PRE + "status.html" },
    { title: "Black-Box Arena (Ed25519 Leaderboard) / 分布式黑盒打榜擂台", tag: "PAGE", href: PRE + "arena.html" },
    { title: "Independent Browser SHA-256 Proof Verifier / 浏览器独立验真账本", tag: "PAGE", href: PRE + "proof.html" },
    { title: "AI Dev Guardrails & Remote MCP Hub / 开发护栏与远程 MCP", tag: "HUB", href: PRE + "dev/index.html" },
    { title: "36 Free Browser Engineering Micro-Tools / 36 个免费浏览器工具", tag: "TOOLS", href: PRE + "tools/index.html" },
    { title: "Toggle Language (EN / 中文) / 一键切换中英文", tag: "ACTION", run: function () { if (window.togglePmlLang) window.togglePmlLang(); } },
    { title: "Copy Remote MCP Endpoint URL (" + API + "/mcp)", tag: "COPY", copy: API + "/mcp" },
    { title: "Copy OpenAPI 3.1 Spec URL (" + API + "/openapi.json)", tag: "COPY", copy: API + "/openapi.json" },
    { title: "Open GitHub: PhysMat-SSS (20.46M 5-Channel PBR+SSS)", tag: "GITHUB", href: "https://github.com/physmat-lab/PhysMat-SSS", ext: true },
    { title: "Open GitHub: wishengine-core (MIT Open Base)", tag: "GITHUB", href: "https://github.com/physmat-lab/wishengine-core", ext: true }
  ];

  window.wishToast = function (msg, kind) {
    var stack = document.getElementById("wish-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "wish-toast-stack";
      stack.className = "wish-toast-stack";
      document.body.appendChild(stack);
    }
    var el = document.createElement("div");
    el.className = "wish-toast-item" + (kind === "ok" ? " is-ok" : "");
    el.textContent = String(msg || "");
    stack.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3400);
  };

  function mountShell() {
    var nav = document.querySelector(".nav-links");
    var actions = document.querySelector(".nav-actions");
    if (actions && !document.getElementById("cmdk-btn")) {
      var btn = document.createElement("button");
      btn.id = "cmdk-btn";
      btn.type = "button";
      btn.className = "cmdk-trigger";
      btn.setAttribute("aria-label", "Open Command Palette");
      btn.innerHTML = "<span class='i18n-en'>Search</span><span class='i18n-zh'>搜索</span><span class='cmdk-kbd'>⌘K</span>";
      btn.addEventListener("click", openCmdk);
      actions.prepend(btn);

      if (nav) {
        var mob = document.createElement("button");
        mob.type = "button";
        mob.className = "mob-menu-btn";
        mob.setAttribute("aria-label", "Toggle Navigation");
        mob.textContent = "☰";
        mob.addEventListener("click", function () {
          nav.classList.toggle("is-open");
          mob.textContent = nav.classList.contains("is-open") ? "✕" : "☰";
        });
        actions.appendChild(mob);
      }
    }

    var bd = document.createElement("div");
    bd.id = "cmdk-backdrop";
    bd.className = "cmdk-backdrop";
    bd.innerHTML =
      "<div class='cmdk-dialog' role='dialog' aria-modal='true' aria-label='Command Palette'>" +
      "<div class='cmdk-input-wrap'><span style='color:#E5C185;font-family:var(--font-mono)'>&gt;_</span>" +
      "<input id='cmdk-input' class='cmdk-input' type='text' placeholder='Jump to page, API docs, status, MCP, or action...'/>" +
      "<span class='cmdk-kbd'>ESC</span></div>" +
      "<div id='cmdk-list' class='cmdk-list'></div>" +
      "<div class='cmdk-foot'><span>↑↓ Navigate · Enter Open</span><span>WishEngine Enterprise Shell</span></div></div>";
    bd.addEventListener("click", function (ev) { if (ev.target === bd) closeCmdk(); });
    document.body.appendChild(bd);

    var inp = document.getElementById("cmdk-input");
    var listEl = document.getElementById("cmdk-list");
    var selected = 0;
    var filtered = ITEMS.slice();

    function execItem(item) {
      closeCmdk();
      if (!item) return;
      if (item.run) { item.run(); return; }
      if (item.copy) {
        if (navigator.clipboard) navigator.clipboard.writeText(item.copy).catch(function () {});
        window.wishToast("Copied: " + item.copy, "ok");
        return;
      }
      if (item.ext) { window.open(item.href, "_blank", "noopener"); return; }
      if (item.href) location.href = item.href;
    }

    function renderList() {
      var q = (inp.value || "").trim().toLowerCase();
      filtered = ITEMS.filter(function (it) {
        return !q || it.title.toLowerCase().indexOf(q) !== -1 || it.tag.toLowerCase().indexOf(q) !== -1;
      });
      if (selected >= filtered.length) selected = 0;
      listEl.innerHTML = "";
      filtered.forEach(function (it, idx) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "cmdk-item" + (idx === selected ? " is-selected" : "");
        row.innerHTML = "<span>" + it.title + "</span><span class='cmdk-tag'>" + it.tag + "</span>";
        row.addEventListener("click", function () { execItem(it); });
        listEl.appendChild(row);
      });
    }

    function openCmdk() {
      bd.classList.add("is-open");
      inp.value = "";
      selected = 0;
      renderList();
      setTimeout(function () { inp.focus(); }, 20);
    }
    function closeCmdk() { bd.classList.remove("is-open"); }
    window.openWishCmdk = openCmdk;

    inp.addEventListener("input", function () { selected = 0; renderList(); });
    inp.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); selected = (selected + 1) % Math.max(1, filtered.length); renderList(); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); selected = (selected - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); renderList(); }
      else if (ev.key === "Enter") { ev.preventDefault(); execItem(filtered[selected]); }
      else if (ev.key === "Escape") { ev.preventDefault(); closeCmdk(); }
    });

    document.addEventListener("keydown", function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        if (bd.classList.contains("is-open")) closeCmdk();
        else openCmdk();
      } else if (ev.key === "Escape" && bd.classList.contains("is-open")) {
        closeCmdk();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountShell);
  else mountShell();
})();

