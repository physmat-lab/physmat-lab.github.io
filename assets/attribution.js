/* ============================================================================
 * PhysMat Lab — First-Party UTM Attribution & Optional Cloudflare Web Analytics
 * Zero third-party deps · Zero regex · Session-persistent UTM/Ref propagation
 * ============================================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "physmat_utm_v1";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"];
  var CHECKOUT_HOSTS = ["creem.io", "www.creem.io", "ifdian.net", "www.ifdian.net"];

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
    return null;
  }

  function writeStored(obj) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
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

    var state = {
      utm_source: hasIncoming ? (incoming.utm_source || (incoming.ref ? "ref" : "direct")) : (existing.utm_source || "direct"),
      utm_medium: hasIncoming ? (incoming.utm_medium || "") : (existing.utm_medium || ""),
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
    }, true);
  }

  var initial = captureAttribution();
  window.WishAttribution = {
    STORAGE_KEY: STORAGE_KEY,
    capture: captureAttribution,
    get: getAttribution,
    decorateCheckoutUrl: decorateCheckoutUrl,
    injectCloudflareAnalytics: injectCloudflareAnalytics,
    injectSiteVerifications: injectSiteVerifications,
    initial: initial
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindCheckoutLinkPropagation();
      injectSiteVerifications();
      injectCloudflareAnalytics();
      injectPostHogReplay();
    });
  } else {
    bindCheckoutLinkPropagation();
    injectSiteVerifications();
    injectCloudflareAnalytics();
    injectPostHogReplay();
  }
})();
