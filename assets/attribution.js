/* PhysMat Lab — First-Party UTM Attribution & Edge Bandit Hook */
(function () {
  "use strict";

  var STORAGE_KEY = "physmat_utm_v1";
  var PERSIST_TTL_MS = 30 * 24 * 3600 * 1000;
  var SESSION_SLOT = "physmat_sid_v1";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"];
  var CHECKOUT_HOSTS = ["creem.io", "www.creem.io", "ifdian.net", "www.ifdian.net"];
  var behaviorQueue = [];
  var scrollMarks = {};
  var clickWindow = { target: "", times: [] };

  function getSessionId() {
    try {
      var s = sessionStorage.getItem(SESSION_SLOT);
      if (s && s.length >= 8) return s;
      var gen = "s_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(SESSION_SLOT, gen);
      return gen;
    } catch (_) {
      return "s_anon";
    }
  }

  function apiOrigin() {
    var ssot = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
    return String(ssot.api_base || "https://api.physmatlab.com").replace(/\/+$/, "");
  }

  function isLocalOrSyntheticBrowser() {
    var h = String(location.hostname || "").toLowerCase();
    if (h === "127.0.0.1" || h === "localhost") return true;
    if (typeof navigator !== "undefined" && navigator.webdriver === true) return true;
    if (String(location.search || "").indexOf("qa_probe=1") >= 0) return true;
    return false;
  }

  function recordBehavior(kind, target, extra) {
    if (location.protocol !== "https:" && location.protocol !== "http:") return;
    if (isLocalOrSyntheticBrowser()) return;
    behaviorQueue.push({
      kind: cleanVal(kind, 40),
      target: cleanVal(target, 96),
      page: cleanVal(location.pathname || "/", 96),
      t_ms: Math.round(performance.now ? performance.now() : 0),
      meta: extra && typeof extra === "object" ? extra : {}
    });
    if (behaviorQueue.length >= 8) flushBehaviorQueue();
  }

  function flushBehaviorQueue() {
    if (!behaviorQueue.length) return;
    if (location.protocol !== "https:" && location.protocol !== "http:") { behaviorQueue = []; return; }
    var attr = getAttribution();
    var batch = behaviorQueue.splice(0, 24);
    var body = JSON.stringify({
      sid: getSessionId(),
      page: cleanVal(location.pathname || "/", 96),
      lang: document.documentElement.getAttribute("data-lang") || "en",
      viewport: String(window.innerWidth || 0) + "x" + String(window.innerHeight || 0),
      utm_source: attr.utm_source || "direct",
      utm_campaign: attr.utm_campaign || "",
      events: batch
    });
    var url = apiOrigin() + "/v1/telemetry/batch";
    if (navigator.sendBeacon) {
      try {
        var blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(url, blob)) return;
      } catch (_) {}
    }
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true }).catch(function () {});
  }

  function bindSovereignSessionRecorder() {
    recordBehavior("page_view", document.body ? (document.body.getAttribute("data-page") || location.pathname) : location.pathname, { ref: document.referrer ? cleanVal(document.referrer, 120) : "" });
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var maxScroll = Math.max(1, (doc.scrollHeight || 1) - (window.innerHeight || 1));
      var pct = Math.min(100, Math.round(((window.scrollY || 0) / maxScroll) * 100));
      [25, 50, 75, 100].forEach(function (m) {
        if (pct >= m && !scrollMarks[m]) {
          scrollMarks[m] = true;
          recordBehavior("scroll_" + m, location.pathname, { pct: m });
        }
      });
    }, { passive: true });
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("a,button,[data-open-checkout]") : e.target;
      if (!el) return;
      var tag = el.id || el.getAttribute("data-open-checkout") || (el.tagName + ":" + cleanVal(el.textContent || "", 28));
      var now = Date.now();
      if (clickWindow.target !== tag) { clickWindow = { target: tag, times: [now] }; }
      else {
        clickWindow.times = clickWindow.times.filter(function (ts) { return now - ts <= 750; });
        clickWindow.times.push(now);
        if (clickWindow.times.length === 3) {
          recordBehavior("rage_click", tag, { clicks: 3 });
          flushBehaviorQueue();
        }
      }
    }, true);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushBehaviorQueue(); });
    window.addEventListener("pagehide", flushBehaviorQueue);
    setInterval(flushBehaviorQueue, 15000);
  }

  function cleanVal(raw, maxLen) {
    var s = String(raw || "").trim();
    if (!s) return "";
    return s.slice(0, maxLen || 96);
  }

  function readStored() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    try {
      var lraw = localStorage.getItem(STORAGE_KEY);
      if (lraw) {
        var lparsed = JSON.parse(lraw);
        if (lparsed && typeof lparsed === "object") {
          var ts = Date.parse(lparsed.captured_at_utc || "");
          if (!isNaN(ts) && (Date.now() - ts) <= PERSIST_TTL_MS) {
            return lparsed;
          }
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (_) {}
    return null;
  }

  function writeStored(obj) {
    var str = JSON.stringify(obj);
    try {
      sessionStorage.setItem(STORAGE_KEY, str);
    } catch (_) {}
    try {
      if (obj && (obj.ref || (obj.utm_source && obj.utm_source !== "direct"))) {
        localStorage.setItem(STORAGE_KEY, str);
      }
    } catch (_) {}
  }

  function captureAttribution() {
    var existing = readStored() || {};
    var qs = new URLSearchParams(location.search || "");
    var incoming = {};
    var hasIncoming = false;

    for (var i = 0; i < UTM_KEYS.length; i++) {
      var k = UTM_KEYS[i];
      var v = cleanVal(qs.get(k), 96);
      if (v) {
        incoming[k] = v;
        hasIncoming = true;
      }
    }

    function classifyReferrerHost(refStr) {
      if (!refStr) return "";
      try {
        var u = new URL(refStr);
        var h = String(u.hostname || "").toLowerCase();
        if (!h || h === location.hostname || h.endsWith("physmatlab.com") || h === "localhost" || h === "127.0.0.1") return "";
        if (h.indexOf("google.") >= 0) return "organic_google";
        if (h.indexOf("bing.") >= 0) return "organic_bing";
        if (h.indexOf("duckduckgo.") >= 0) return "organic_ddg";
        if (h.indexOf("github.") >= 0) return "referral_github";
        if (h.indexOf("news.ycombinator.") >= 0) return "hackernews";
        if (h.indexOf("reddit.") >= 0) return "reddit";
        if (h === "t.co" || h.indexOf("x.com") >= 0 || h.indexOf("twitter.") >= 0) return "x_social";
        if (h.indexOf("youtube.") >= 0 || h.indexOf("youtu.be") >= 0) return "youtube";
        if (h.indexOf("bilibili.") >= 0) return "bilibili";
        if (h.indexOf("zhihu.") >= 0) return "zhihu";
        return "ref_" + h.split(".").slice(-2).join("_").slice(0, 32);
      } catch (_) {
        return "";
      }
    }

    var refSource = classifyReferrerHost(document.referrer || existing.first_referrer || "");
    var resolvedSource = hasIncoming
      ? (incoming.utm_source || (incoming.ref ? "ref" : (refSource || existing.utm_source || "direct")))
      : ((existing.utm_source && existing.utm_source !== "direct") ? existing.utm_source : (refSource || "direct"));

    var state = {
      utm_source: resolvedSource,
      utm_medium: hasIncoming ? (incoming.utm_medium || (refSource ? "referral" : "")) : (existing.utm_medium || (refSource ? "referral" : "")),
      utm_campaign: hasIncoming ? (incoming.utm_campaign || "") : (existing.utm_campaign || ""),
      utm_term: hasIncoming ? (incoming.utm_term || "") : (existing.utm_term || ""),
      utm_content: hasIncoming ? (incoming.utm_content || "") : (existing.utm_content || ""),
      ref: hasIncoming ? (incoming.ref || "") : (existing.ref || ""),
      landing_page: existing.landing_page || (location.pathname || "/"),
      first_referrer: existing.first_referrer || cleanVal(document.referrer || "", 180),
      captured_at_utc: hasIncoming ? new Date().toISOString() : (existing.captured_at_utc || new Date().toISOString())
    };

    writeStored(state);
    return state;
  }

  function getAttribution() {
    var cur = readStored();
    return cur || captureAttribution();
  }

  function isCheckoutHost(hostname) {
    var h = String(hostname || "").toLowerCase();
    for (var i = 0; i < CHECKOUT_HOSTS.length; i++) {
      if (h === CHECKOUT_HOSTS[i] || h.endsWith("." + CHECKOUT_HOSTS[i])) return true;
    }
    return false;
  }

  function decorateCheckoutUrl(rawUrl, extraMeta) {
    var str = String(rawUrl || "").trim();
    if (!str) return str;
    try {
      var u = new URL(str, location.href);
      var attr = getAttribution();
      if (attr.utm_source && !u.searchParams.get("utm_source")) u.searchParams.set("utm_source", attr.utm_source);
      if (attr.utm_medium && !u.searchParams.get("utm_medium")) u.searchParams.set("utm_medium", attr.utm_medium);
      if (attr.utm_campaign && !u.searchParams.get("utm_campaign")) u.searchParams.set("utm_campaign", attr.utm_campaign);
      if (attr.ref && !u.searchParams.get("ref")) u.searchParams.set("ref", attr.ref);
      if (extraMeta && typeof extraMeta === "object") {
        if (extraMeta.sku && !u.searchParams.get("meta_sku")) u.searchParams.set("meta_sku", cleanVal(extraMeta.sku, 48));
        if (extraMeta.channel && !u.searchParams.get("meta_channel")) u.searchParams.set("meta_channel", cleanVal(extraMeta.channel, 32));
      }
      return u.toString();
    } catch (_) {
      return str;
    }
  }

  function upsertHeadMeta(name, content) {
    var val = cleanVal(content, 160);
    if (!val || !document.head) return false;
    var existing = document.querySelector('meta[name="' + name + '"]');
    if (existing) return true;
    var m = document.createElement("meta");
    m.setAttribute("name", name);
    m.setAttribute("content", val);
    m.setAttribute("data-physmat-verify", "1");
    document.head.appendChild(m);
    return true;
  }

  function injectSiteVerifications() {
    var ssot = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
    var gCode = cleanVal(window.__PHYSMAT_GOOGLE_SITE_VERIFICATION__ || ssot.google_site_verification || "", 160);
    var bCode = cleanVal(window.__PHYSMAT_BING_SITE_VERIFICATION__ || ssot.bing_site_verification || "", 160);
    var injected = 0;
    if (upsertHeadMeta("google-site-verification", gCode)) injected += 1;
    if (upsertHeadMeta("msvalidate.01", bCode)) injected += 1;
    return injected;
  }

  function injectPostHogReplay() {
    if (location.protocol !== "https:" && location.protocol !== "http:") return false;
    var ssot = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
    var phKey = cleanVal(window.__PHYSMAT_POSTHOG_KEY__ || ssot.posthog_project_key || "", 128);
    var phHost = cleanVal(window.__PHYSMAT_POSTHOG_HOST__ || ssot.posthog_host || "https://us.i.posthog.com", 128);
    if (!phKey || window.posthog) return false;
    var s = document.createElement("script");
    s.async = true;
    s.src = phHost + "/static/array.js";
    s.onload = function () {
      if (window.posthog && typeof window.posthog.init === "function") {
        window.posthog.init(phKey, { api_host: phHost, person_profiles: "identified_only", capture_pageview: true, capture_pageleave: true });
      }
    };
    document.head.appendChild(s);
    return true;
  }

  function injectCloudflareAnalytics() {
    if (location.protocol !== "https:" && location.protocol !== "http:") return false;
    var ssot = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
    var token = cleanVal(window.__PHYSMAT_CF_BEACON_TOKEN__ || ssot.cloudflare_analytics_token || "", 128);
    if (!token) return false;
    if (document.querySelector('script[data-physmat-cf-beacon="1"]')) return true;
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    s.setAttribute("data-physmat-cf-beacon", "1");
    document.head.appendChild(s);
    return true;
  }

  function bindCheckoutLinkPropagation() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("javascript:")) return;
      var explicit = a.hasAttribute("data-checkout-link");
      var parsed = null;
      try { parsed = new URL(href, location.href); } catch (_) { return; }
      if (!explicit && !isCheckoutHost(parsed.hostname)) return;
      var sku = a.getAttribute("data-checkout-sku") || "";
      var cur = a.getAttribute("data-checkout-currency") || "";
      var nextUrl = decorateCheckoutUrl(parsed.toString(), { sku: sku, channel: cur });
      a.setAttribute("href", nextUrl);
      if (window.WishCommerceOS && typeof window.WishCommerceOS.trackEvent === "function" && !a.hasAttribute("data-track-sent")) {
        window.WishCommerceOS.trackEvent("click_checkout", {
          sku: sku || parsed.pathname,
          currency: cur || (window.WishCommerceOS.state && window.WishCommerceOS.state.currency) || "USD",
          host: parsed.hostname
        });
      }
      reportBanditEvent("click_checkout");
    }, true);
  }

  function initEdgeBandit() {
    if ((location.protocol !== "https:" && location.protocol !== "http:") || isLocalOrSyntheticBrowser()) return;
    var p = String(location.pathname || "/").toLowerCase();
    var tr = (document.documentElement.getAttribute("data-lang") === "zh") ? "cn_domestic_ignition"
      : ((p.includes("mcp") || p.includes("exactsynth") || p.includes("pdf-ada") || p.includes("tools")) ? "dev_mcp_exactsynth" : "optics_4d_sss");
    var k = "physmat_bandit_" + tr;
    try {
      var c = JSON.parse(sessionStorage.getItem(k) || "null");
      if (c && c.arm_id) { window.__PHYSMAT_BANDIT__ = c; document.documentElement.setAttribute("data-bandit-arm", c.arm_id); return; }
    } catch (_) {}
    fetch(apiOrigin() + "/v1/growth/bandit/assign?track=" + tr).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.arm_id) return;
      var s = { track_id: d.track_id || tr, arm_id: d.arm_id };
      window.__PHYSMAT_BANDIT__ = s;
      document.documentElement.setAttribute("data-bandit-arm", s.arm_id);
      try { sessionStorage.setItem(k, JSON.stringify(s)); } catch (_) {}
    }).catch(function () {});
  }

  function reportBanditEvent(ev) {
    var b = window.__PHYSMAT_BANDIT__;
    if (!b || !b.arm_id || isLocalOrSyntheticBrowser()) return;
    fetch(apiOrigin() + "/v1/growth/bandit/reward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track_id: b.track_id, arm_id: b.arm_id, event: ev, sid: getSessionId() }),
      keepalive: true
    }).catch(function () {});
  }

  var initial = captureAttribution();
  window.WishAttribution = {
    STORAGE_KEY: STORAGE_KEY,
    capture: captureAttribution,
    get: getAttribution,
    getSessionId: getSessionId,
    recordBehavior: recordBehavior,
    flushBehaviorQueue: flushBehaviorQueue,
    decorateCheckoutUrl: decorateCheckoutUrl,
    reportBanditEvent: reportBanditEvent,
    injectCloudflareAnalytics: injectCloudflareAnalytics,
    injectSiteVerifications: injectSiteVerifications,
    initial: initial
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindCheckoutLinkPropagation();
      bindSovereignSessionRecorder();
      initEdgeBandit();
      injectSiteVerifications();
      injectCloudflareAnalytics();
      injectPostHogReplay();
    });
  } else {
    bindCheckoutLinkPropagation();
    bindSovereignSessionRecorder();
    initEdgeBandit();
    injectSiteVerifications();
    injectCloudflareAnalytics();
    injectPostHogReplay();
  }
})();
