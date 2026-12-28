/* PhysMat Lab — Editorial Magazine Reader Enhancements (Progress Bar · Active TOC · Copy Code) */
(function () {
  "use strict";
  function init() {
    var bar = document.querySelector(".ed-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "ed-progress";
      document.body.appendChild(bar);
    }
    var headings = Array.prototype.slice.call(document.querySelectorAll(".ed-prose h2[id]"));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".ed-toc a[href^='#']"));
    function onScroll() {
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.max(0, Math.min(100, (window.scrollY / max) * 100));
      bar.style.width = pct.toFixed(1) + "%";
      if (headings.length && tocLinks.length) {
        var activeId = headings[0].id;
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top <= 140) activeId = headings[i].id;
        }
        tocLinks.forEach(function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + activeId);
        });
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    document.querySelectorAll(".ed-copy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.closest(".ed-code-wrap");
        var code = wrap && wrap.querySelector("pre code");
        if (!code || !navigator.clipboard) return;
        navigator.clipboard.writeText(code.textContent || "");
        var old = btn.textContent;
        btn.textContent = document.documentElement.getAttribute("data-lang") === "zh" ? "已复制" : "Copied";
        setTimeout(function () { btn.textContent = old; }, 1400);
      });
    });

    /* Precision Optical Before/After Interactive Loupe Comparator */
    document.querySelectorAll(".ed-compare").forEach(function (cmp) {
      var range = cmp.querySelector(".ed-compare-range");
      var afterLayer = cmp.querySelector(".ed-compare-after");
      var divider = cmp.querySelector(".ed-compare-divider");
      var knob = cmp.querySelector(".ed-compare-knob");
      if (!range || !afterLayer || !divider || !knob) return;
      function syncPos(val) {
        var p = Math.max(4, Math.min(96, Number(val) || 50));
        afterLayer.style.clipPath = "inset(0 0 0 " + p + "%)";
        divider.style.left = p + "%";
        knob.style.left = p + "%";
      }
      range.addEventListener("input", function () { syncPos(range.value); });
      syncPos(range.value || 50);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
