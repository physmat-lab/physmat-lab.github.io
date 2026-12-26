/* ============================================================================
 * PhysMat Lab — Customer Portal, License Verifier & Enterprise Inquiry Runtime
 * Zero deps · Zero regex · Graceful offline fallback · First-party UTM aware
 * ============================================================================ */
(function () {
  "use strict";

  function byId(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .split("&").join("&amp;")
      .split("<").join("&lt;")
      .split(">").join("&gt;")
      .split('"').join("&quot;");
  }
  function ic(name, cls) {
    return "<svg class='ic " + (cls || "") + "' aria-hidden='true'><use href='#ic-" + name + "'/></svg>";
  }
  function bi(zh, en) {
    return "<span class='t-zh'>" + zh + "</span><span class='t-en'>" + en + "</span>";
  }
  function copyText(text, btn, doneZh) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
      window.WishPhysicsOS.pushToast(doneZh || "已复制到剪贴板");
    }
    if (btn) {
      var prev = btn.innerHTML;
      btn.textContent = "已复制";
      setTimeout(function () { btn.innerHTML = prev; }, 1200);
    }
  }
  function fmtUtc(raw) {
    var s = String(raw || "").trim();
    if (!s) return "—";
    return s.replace("T", " ").slice(0, 19) + " UTC";
  }
  function normalizeStatus(st) {
    var u = String(st || "").toUpperCase();
    if (u.indexOf("REVOKED") >= 0 || u === "REFUNDED") return "REVOKED";
    if (u === "ACTIVE" || u.indexOf("FULFILLED") >= 0 || u === "COMPLETED" || u === "PAID") return "ACTIVE";
    if (u === "NOT_FOUND") return "NOT_FOUND";
    return u || "PENDING";
  }
  function statusBadgeHtml(st) {
    var norm = normalizeStatus(st);
    if (norm === "ACTIVE") return "<span class='pill pill-cyan'>" + ic("circle-check", "ic-sm") + " ACTIVE · " + bi("有效授权", "Valid") + "</span>";
    if (norm === "REVOKED") return "<span class='pill pill-danger'>" + ic("alert-triangle", "ic-sm") + " REVOKED · " + bi("已退款撤销", "Revoked") + "</span>";
    if (norm === "NOT_FOUND") return "<span class='pill pill-gold'>" + ic("search", "ic-sm") + " NOT FOUND · " + bi("未找到", "Not Found") + "</span>";
    return "<span class='pill pill-gold'>" + esc(norm) + "</span>";
  }

  /* ==========================================================================
   * 1. CUSTOMER ORDER & DELIVERY PORTAL (portal.html)
   * ========================================================================== */
  function initPortalPage(COM, PHY) {
    var mode = "order";
    var modeOrderBtn = byId("pt-tab-order");
    var modeTokenBtn = byId("pt-tab-token");
    var panelOrder = byId("pt-panel-order");
    var panelToken = byId("pt-panel-token");
    var noticeBox = byId("pt-notice");
    var resultWrap = byId("pt-results");
    var orderListHost = byId("pt-orders-host");
    var dlHost = byId("pt-downloads-host");
    var refundMailLink = byId("pt-refund-mailto");
    var demoBanner = byId("pt-demo-banner");
    var localHint = byId("pt-local-wallet-hint");

    function setMode(next) {
      mode = next === "token" ? "token" : "order";
      if (modeOrderBtn) modeOrderBtn.classList.toggle("is-active", mode === "order");
      if (modeTokenBtn) modeTokenBtn.classList.toggle("is-active", mode === "token");
      if (panelOrder) panelOrder.style.display = mode === "order" ? "grid" : "none";
      if (panelToken) panelToken.style.display = mode === "token" ? "grid" : "none";
    }
    if (modeOrderBtn) modeOrderBtn.addEventListener("click", function () { setMode("order"); });
    if (modeTokenBtn) modeTokenBtn.addEventListener("click", function () { setMode("token"); });

    function showNotice(kind, titleZh, titleEn, detail) {
      if (!noticeBox) return;
      noticeBox.style.display = "flex";
      noticeBox.className = "notice-strip" + (kind === "danger" ? " is-danger" : (kind === "warn" ? " is-warn" : ""));
      noticeBox.innerHTML =
        "<div><strong>" + bi(esc(titleZh), esc(titleEn)) + "</strong>" +
        (detail ? ("<div class='mono' style='font-size:.74rem;color:var(--muted);margin-top:4px'>" + esc(detail) + "</div>") : "") +
        "</div>" +
        "<div style='display:flex;gap:8px;flex-wrap:wrap'>" +
        "<button type='button' id='pt-demo-trigger' class='btn btn-ghost btn-sm'>" + bi("查看演示样例", "Preview Sample Layout") + "</button>" +
        "<a class='btn btn-secondary btn-sm' href='mailto:hello@physmatlab.com?subject=" + encodeURIComponent("[PhysMat Portal] Order Lookup Support") + "'>" + bi("联系人工交付", "Contact Support") + "</a></div>";
      var dt = byId("pt-demo-trigger");
      if (dt) dt.addEventListener("click", renderDemoPreview);
    }

    function hideNotice() {
      if (noticeBox) noticeBox.style.display = "none";
    }

    function paintPortalData(res, isDemo) {
      if (!resultWrap || !orderListHost) return;
      resultWrap.style.display = "block";
      if (demoBanner) demoBanner.style.display = isDemo ? "flex" : "none";

      var orders = Array.isArray(res.orders) ? res.orders : [];
      var downloads = Array.isArray(res.downloads) ? res.downloads : [];
      var wallet = res.wallet || null;
      var primary = orders[0] || {};
      var pStatus = normalizeStatus(primary.status || (orders.length ? "ACTIVE" : "GUEST"));
      var topCreditsRem = res.credits_remaining !== undefined ? Number(res.credits_remaining || 0) : 0;
      var rem = wallet ? Number(wallet.remaining !== undefined ? wallet.remaining : (wallet.remaining_credits || 0)) : topCreditsRem;
      var tot = wallet ? Number(wallet.total !== undefined ? wallet.total : (wallet.total_credits || rem)) : rem;
      var refundDays = Number(res.refund_policy_days || 14);

      function formatOrderAmount(ord) {
        if (ord.amount_display) return String(ord.amount_display);
        var cents = Number(ord.amount_cents);
        if (!isFinite(cents) || cents <= 0) return "";
        var cur = String(ord.currency || "USD").toUpperCase();
        var amt = (cents / 100).toFixed(2);
        if (cur === "USD" || cur === "USDC") return "$" + amt + (cur === "USDC" ? " USDC" : "");
        if (cur === "CNY" || cur === "RMB") return "¥" + amt;
        return cur + " " + amt;
      }

      if (byId("pt-kpi-count")) byId("pt-kpi-count").textContent = String(orders.length);
      if (byId("pt-kpi-status")) byId("pt-kpi-status").innerHTML = statusBadgeHtml(pStatus);
      if (byId("pt-kpi-credits")) byId("pt-kpi-credits").textContent = tot > 0 ? (rem + " / " + tot) : (rem > 0 ? String(rem) : "—");
      if (byId("pt-kpi-refund")) byId("pt-kpi-refund").textContent = refundDays + " Days";

      var primaryRef = primary.order_id || primary.auth_code || primary.license_code || "";
      if (refundMailLink && primaryRef) {
        var subj = "[PhysMat Lab Refund / Ticket] " + primaryRef;
        refundMailLink.href = "mailto:hello@physmatlab.com?subject=" + encodeURIComponent(subj);
      }

      orderListHost.innerHTML = orders.map(function (ord) {
        var slot = ord.product_slot || ord.sku || ord.product_tier || "render_pack";
        var meta = COM.resolveSkuMeta ? COM.resolveSkuMeta(slot) : { titleZh: slot, titleEn: slot, seats: 1 };
        var code = ord.auth_code || ord.license_code || ord.code || ord.voucher_code || "";
        var ordId = ord.order_id || code || "—";
        var st = normalizeStatus(ord.status || "ACTIVE");
        var cr = ord.credits || wallet;
        var crLabel = "—";
        if (cr && (cr.total || cr.remaining || cr.total_credits || cr.remaining_credits)) {
          crLabel = Number(cr.remaining !== undefined ? cr.remaining : (cr.remaining_credits || 0)) + " / " + Number(cr.total !== undefined ? cr.total : (cr.total_credits || 0));
        } else if (ord.credits_remaining !== undefined && Number(ord.credits_remaining) > 0) {
          crLabel = String(Number(ord.credits_remaining));
        } else if ((slot === "render_pack" || slot === "render_pack_usd" || slot === "render_sub_monthly") && topCreditsRem > 0) {
          crLabel = String(topCreditsRem);
        }
        var issuedAt = ord.issued_at_utc || ord.created_at_utc || ord.created_at || "";
        var amtDisp = formatOrderAmount(ord);
        var dlUrl = ord.download_url || ord.r2_signed_url || "";
        var actionHtml = "";
        if (dlUrl) {
          actionHtml += "<a class='btn btn-primary btn-sm' href='" + esc(dlUrl) + "' target='_blank' rel='noopener noreferrer'>" + ic("download", "ic-sm") + "<span>" + bi("R2 一键签名下载 (.zip)", "R2 Signed Download (.zip)") + "</span></a>";
        } else if (slot === "render_pack" || slot === "render_pack_usd" || slot === "render_sub_monthly") {
          actionHtml += "<a class='btn btn-primary btn-sm' href='studio.html'>" + ic("orbit", "ic-sm") + "<span>" + bi("进入 3D 工坊直出真 4K", "Open 3D Studio (4K)") + "</span></a>";
        }
        if (code) {
          actionHtml += "<a class='btn btn-secondary btn-sm' href='verify.html?code=" + encodeURIComponent(code) + "'>" + ic("shield-check", "ic-sm") + "<span>" + bi("防伪证书页", "Certificate") + "</span></a>";
          actionHtml += "<button type='button' class='btn btn-ghost btn-sm' data-copy-code='" + esc(code) + "'>" + ic("copy", "ic-sm") + "<span>" + bi("复制授权码", "Copy Code") + "</span></button>";
        }
        return "<article class='status-card" + (st === "ACTIVE" ? " is-ok" : (st === "REVOKED" ? " is-danger" : "")) + "' style='margin-bottom:16px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap'>" +
          "<div><div class='mono' style='font-size:.7rem;color:var(--muted)'>" + esc(String(ord.channel || "PHYSMAT").toUpperCase()) + " · ORDER #" + esc(ordId) + "</div>" +
          "<h3 class='h3' style='margin-top:4px;font-size:1.15rem'>" + bi(esc(meta.titleZh), esc(meta.titleEn)) + "</h3></div>" +
          statusBadgeHtml(st) + "</div>" +
          "<div class='meta-kv-grid'>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("授权码 / 凭证号", "LICENSE / VOUCHER CODE") + "</span><span class='meta-kv-v mono' style='color:var(--gold-hi)'>" + esc(code || "—") + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("签发时间", "ISSUED AT") + "</span><span class='meta-kv-v mono'>" + esc(fmtUtc(issuedAt)) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("4K 剩余额度", "4K CREDITS REMAINING") + "</span><span class='meta-kv-v mono' style='color:var(--cyan)'>" + esc(crLabel) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("授权席位 / 金额", "SEATS / AMOUNT") + "</span><span class='meta-kv-v mono'>" + esc((ord.seats || meta.seats || 1) + " Seat(s)" + (amtDisp ? (" · " + amtDisp) : "")) + "</span></div>" +
          "</div>" +
          "<div style='display:flex;gap:10px;flex-wrap:wrap;margin-top:4px'>" + actionHtml + "</div>" +
          "</article>";
      }).join("");

      orderListHost.querySelectorAll("[data-copy-code]").forEach(function (b) {
        b.addEventListener("click", function () { copyText(b.getAttribute("data-copy-code"), b, "已复制授权码"); });
      });

      if (dlHost) {
        if (downloads.length) {
          dlHost.innerHTML = "<div class='table-wrap'><table class='data-tbl'><thead><tr><th>" + bi("交付物 / 任务 ID", "Artifact / Job") + "</th><th>" + bi("状态", "Status") + "</th><th>" + bi("说明", "Summary") + "</th><th>" + bi("R2 签名下载", "R2 Signed Link") + "</th></tr></thead><tbody>" +
            downloads.map(function (d) {
              var linkCell = d.download_url
                ? "<a class='btn btn-primary btn-sm' href='" + esc(d.download_url) + "' target='_blank' rel='noopener noreferrer'>" + ic("download", "ic-sm") + "<span>" + bi("一键下载", "Download") + "</span></a>"
                : "<span class='mono' style='font-size:.74rem;color:var(--muted)'>" + bi("处理中 / 仅本地导出", "Processing / Local Export") + "</span>";
              return "<tr><td class='mono'><strong>" + esc(d.filename || d.job_id || "physmat_4k.zip") + "</strong><div style='font-size:.7rem;color:var(--muted)'>" + esc(d.job_id || "") + "</div></td>" +
                "<td><span class='pill pill-cyan'>" + esc(d.status || "READY") + "</span></td>" +
                "<td style='color:var(--ink-2)'>" + esc(d.summary || "4K 5-Channel PBR+SSS + ORM + MaskMap") + (d.expires_at_utc ? ("<div class='mono' style='font-size:.68rem;color:var(--muted)'>Valid until " + esc(fmtUtc(d.expires_at_utc)) + "</div>") : "") + "</td>" +
                "<td>" + linkCell + "</td></tr>";
            }).join("") +
            "</tbody></table></div>";
        } else {
          dlHost.innerHTML = "<div class='notice-strip'><div>" + bi("当前订单暂无待下载的云端 R2 离线压缩包。持有 4K 额度可直接前往 3D 工坊在浏览器零上传直出真 4K ZIP。", "No cloud R2 ZIP artifacts queued for this order yet. Use your 4K credits directly in 3D Studio for instant zero-upload 4K ZIP exports.") + "</div><a class='btn btn-secondary btn-sm' href='studio.html'>" + bi("进入 3D 工坊 →", "Open 3D Studio →") + "</a></div>";
        }
      }
    }

    function renderDemoPreview() {
      hideNotice();
      paintPortalData({
        ok: true,
        refund_policy_days: 14,
        wallet: { remaining: 18, total: 20 },
        orders: [
          {
            order_id: "DEMO-ORD-2026-001",
            auth_code: "PML-CRD-DEMO-8842",
            product_slot: "render_pack",
            status: "ACTIVE",
            channel: "CREEM",
            amount_display: "$19.00",
            issued_at_utc: "2026-12-21T08:00:00Z",
            credits: { remaining: 18, total: 20 },
            seats: 1,
            download_url: ""
          }
        ],
        downloads: [
          {
            job_id: "demo_job_4k_jade",
            filename: "physmat_imperial_jade_4k_demo.zip",
            status: "DEMO_SAMPLE",
            summary: "示例结构预览（非真实 R2 签名链接，实际订单自动生成 7 天有效 R2 签名 URL）",
            download_url: ""
          }
        ]
      }, true);
    }

    async function runLookup(payload, btn) {
      hideNotice();
      if (btn && PHY && PHY.setButtonState) PHY.setButtonState(btn, "loading", "查询中…");
      var res = await COM.lookupPortalOrders(payload);
      if (btn && PHY && PHY.setButtonState) PHY.setButtonState(btn, "idle");
      if (res && res.ok && res.orders && res.orders.length) {
        paintPortalData(res, false);
        if (PHY && PHY.pushToast) PHY.pushToast("订单与交付状态已同步");
      } else {
        var err = (res && res.error) || "order_not_found";
        var isNet = err.indexOf("network_error") >= 0 || err.indexOf("endpoint_unavailable") >= 0 || (res && res.http_status === 0);
        if (isNet) {
          showNotice(
            "warn",
            "边缘 API 当前离线或订单查询端点尚未就绪（已安全降级）",
            "Edge API is currently offline or lookup route is unavailable",
            "API: " + COM.API_BASE + "/v1/portal/lookup · 原因: " + err + " · 您可改用「令牌 / 授权码」通道或稍后重试。"
          );
        } else {
          showNotice(
            "danger",
            "未查询到匹配的订单记录",
            "No matching order found",
            "原因: " + err + " · 请核对邮件中的订单号与购买邮箱，或切换至「会话令牌 / PML 授权码」模式。"
          );
        }
      }
    }

    var formOrder = byId("pt-form-order");
    if (formOrder) {
      formOrder.addEventListener("submit", function (e) {
        e.preventDefault();
        var oid = (byId("pt-order-id").value || "").trim();
        var em = (byId("pt-email").value || "").trim();
        if (!oid || !em) {
          showNotice("warn", "请完整填写订单号与购买邮箱", "Order ID and buyer email are required", "");
          return;
        }
        runLookup({ order_id: oid, email: em }, byId("pt-btn-order"));
      });
    }

    var formToken = byId("pt-form-token");
    if (formToken) {
      formToken.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = (byId("pt-token-inp").value || "").trim();
        if (!raw) {
          showNotice("warn", "请粘贴邮件中的会话令牌或 PML- 授权码", "Paste your magic session token or PML- code", "");
          return;
        }
        if (raw.toUpperCase().startsWith("PML-")) runLookup({ code: raw.toUpperCase() }, byId("pt-btn-token"));
        else runLookup({ token: raw }, byId("pt-btn-token"));
      });
    }

    var demoBtnStatic = byId("pt-open-demo-btn");
    if (demoBtnStatic) demoBtnStatic.addEventListener("click", renderDemoPreview);

    /* Probe API badge */
    var healthBadge = byId("pt-api-health");
    if (healthBadge && COM.fetchLiveHealth) {
      COM.fetchLiveHealth(5000).then(function (h) {
        if (h.ok && h.status === "online") {
          healthBadge.className = "pill pill-cyan";
          healthBadge.innerHTML = "<span class='live-dot'></span> API Online · " + h.latency_ms + " ms";
        } else if (h.ok || h.status === "degraded") {
          healthBadge.className = "pill pill-gold";
          healthBadge.innerHTML = "<span class='live-dot is-degraded'></span> API Degraded · " + h.latency_ms + " ms";
        } else {
          healthBadge.className = "pill pill-danger";
          healthBadge.innerHTML = "<span class='live-dot is-offline'></span> API Offline / Degraded";
        }
      });
    }

    /* Auto-load from URL query parameters (?token=, ?session=, ?code=, ?order_id=&email=) */
    var qs = new URLSearchParams(location.search || "");
    var qToken = (qs.get("token") || qs.get("session") || "").trim();
    var qCode = (qs.get("code") || "").trim().toUpperCase();
    var qOid = (qs.get("order_id") || "").trim();
    var qEmail = (qs.get("email") || "").trim();

    if (qToken) {
      setMode("token");
      if (byId("pt-token-inp")) byId("pt-token-inp").value = qToken;
      runLookup({ token: qToken }, byId("pt-btn-token"));
    } else if (qCode) {
      setMode("token");
      if (byId("pt-token-inp")) byId("pt-token-inp").value = qCode;
      runLookup({ code: qCode }, byId("pt-btn-token"));
    } else if (qOid && qEmail) {
      setMode("order");
      if (byId("pt-order-id")) byId("pt-order-id").value = qOid;
      if (byId("pt-email")) byId("pt-email").value = qEmail;
      runLookup({ order_id: qOid, email: qEmail }, byId("pt-btn-order"));
    } else if (localHint && COM.state.wallet && COM.state.wallet.code) {
      localHint.style.display = "flex";
      localHint.innerHTML =
        "<div>" + bi("检测到本机浏览器已激活凭证：", "Active local voucher detected: ") + "<code class='mono' style='color:var(--gold-hi)'>" + esc(COM.state.wallet.code) + "</code></div>" +
        "<button type='button' id='pt-load-local' class='btn btn-secondary btn-sm'>" + bi("一键加载此订单", "Load This Order") + "</button>";
      var ll = byId("pt-load-local");
      if (ll) ll.addEventListener("click", function () {
        setMode("token");
        if (byId("pt-token-inp")) byId("pt-token-inp").value = COM.state.wallet.code;
        runLookup({ code: COM.state.wallet.code }, byId("pt-btn-token"));
      });
    }

    /* Sovereign Instant B2B 30-Min Engineering Scheduler (Replaces Cal.com Zero-Redirect) */
    var calHost = byId("cal-slots-host");
    var calTzBadge = byId("cal-tz-badge");
    var calSlotVal = byId("cal-slot-val");
    var calForm = byId("cal-book-form");
    var calMsg = byId("cal-book-msg");
    var calCard = byId("cal-booked-card");
    var userTz = "UTC";
    try { userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (_) {}
    if (calTzBadge) calTzBadge.textContent = "TZ: " + userTz;

    function fmtSlotLocal(iso) {
      try {
        var d = new Date(iso);
        return d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch (_) {
        return String(iso).slice(0, 16).replace("T", " ") + " UTC";
      }
    }

    function downloadIcsFile(filename, content) {
      var blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename || "physmat_eval.ics";
      a.click();
    }

    if (calHost) {
      var apiOrigin = (COM && COM.API_BASE) || "https://api.physmatlab.com";
      fetch(apiOrigin + "/v1/enterprise/slots")
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var list = (data && Array.isArray(data.slots)) ? data.slots.slice(0, 9) : [];
          if (!list.length) {
            calHost.innerHTML = "<div class='mono' style='font-size:.74rem;color:var(--muted)'>All near-term slots booked — email licensing@physmatlab.com</div>";
            return;
          }
          var firstAvail = "";
          calHost.innerHTML = list.map(function (s) {
            if (!firstAvail && s.available) firstAvail = s.slot_utc;
            return "<button type='button' class='cal-slot-btn" + (s.slot_utc === firstAvail ? " is-on" : "") + "' data-cal-slot='" + esc(s.slot_utc) + "'" + (s.available ? "" : " disabled") + ">" +
              "<div><strong>" + esc(fmtSlotLocal(s.slot_utc)) + "</strong></div>" +
              "<div style='font-size:.64rem;color:var(--muted)'>" + (s.available ? "30 min · Open" : "Booked") + "</div></button>";
          }).join("");
          if (calSlotVal && firstAvail) calSlotVal.value = firstAvail;
          calHost.querySelectorAll("[data-cal-slot]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              calHost.querySelectorAll("[data-cal-slot]").forEach(function (x) { x.classList.toggle("is-on", x === btn); });
              if (calSlotVal) calSlotVal.value = btn.getAttribute("data-cal-slot") || "";
            });
          });
        })
        .catch(function () {
          calHost.innerHTML = "<div class='mono' style='font-size:.74rem;color:var(--muted)'>Direct scheduling standby — submit inquiry below or email licensing@physmatlab.com</div>";
        });
    }

    if (calForm) {
      calForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        var slotIso = (calSlotVal && calSlotVal.value) || "";
        var email = ((byId("cal-email") || {}).value || "").trim();
        var company = ((byId("cal-company") || {}).value || "").trim();
        if (!slotIso || !email || !company) {
          if (calMsg) calMsg.textContent = "Select a slot & enter work email + company.";
          return;
        }
        var btn = byId("cal-book-btn");
        if (btn) btn.disabled = true;
        if (calMsg) calMsg.textContent = "Locking slot on edge ledger…";
        try {
          var apiOrigin = (COM && COM.API_BASE) || "https://api.physmatlab.com";
          var resp = await fetch(apiOrigin + "/v1/enterprise/book", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slot_utc: slotIso,
              timezone: userTz,
              work_email: email,
              company: company,
              track: (trackSel && trackSel.options[trackSel.selectedIndex]) ? trackSel.options[trackSel.selectedIndex].text : "Enterprise Evaluation",
              utm: attr
            })
          });
          var data = await resp.json();
          if (btn) btn.disabled = false;
          if (data && data.ok) {
            calForm.style.display = "none";
            if (calCard) {
              calCard.style.display = "flex";
              calCard.innerHTML =
                "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'><span class='pill pill-cyan'>" + ic("circle-check", "ic-sm") + " CONFIRMED</span><span class='mono' style='font-size:.72rem;color:var(--gold-hi)'>" + esc(data.booking_id) + "</span></div>" +
                "<div style='font-size:.86rem'><strong>" + esc(fmtSlotLocal(data.slot_utc)) + "</strong> (" + esc(userTz) + ") · " + esc(company) + "</div>" +
                "<div style='display:flex;gap:8px;flex-wrap:wrap'><button type='button' id='cal-dl-ics' class='btn btn-primary btn-sm'>" + ic("download", "ic-sm") + "<span>" + bi("下载 .ics 日历邀请", "Download .ics Invite") + "</span></button></div>";
              var dlBtn = byId("cal-dl-ics");
              if (dlBtn) dlBtn.addEventListener("click", function () { downloadIcsFile(data.ics_filename, data.ics_content); });
              downloadIcsFile(data.ics_filename, data.ics_content);
            }
            if (window.WishAttribution && window.WishAttribution.recordBehavior) window.WishAttribution.recordBehavior("booking_confirm", data.booking_id, { slot: data.slot_utc });
          } else {
            if (calMsg) calMsg.textContent = (data && data.error === "slot_already_booked") ? "Slot just taken — please pick another." : ("Booking failed: " + ((data && data.error) || "retry"));
          }
        } catch (_) {
          if (btn) btn.disabled = false;
          if (calMsg) calMsg.textContent = "Network error — please email licensing@physmatlab.com";
        }
      });
    }

    /* Instant Self-Serve Corporate Pro-Forma Invoice PDF Generator */
    var pfForm = byId("pf-form");
    var PF_CATALOG = {
      sss_199: { name: "PhysMat 4D Analytic SSS Studio Pack — Perpetual License (<=5 Seats, 139 MB 5-Engine Source + 10 UE5.9 .uassets)", usd: "$199.00", rail: "Creem USD Card / Base Mainnet USDC / Wire" },
      sprint_1500: { name: "PhysMat Studio-Wide Unlimited Seats + 1-Week Fixed-Scope Engine/CUDA Integration Sprint", usd: "$1,500.00", rail: "Creem USD / Corporate Wire / Base USDC" },
      data_2500: { name: "PhysMat 4-Modality Physical Sensor Synthetic Data Custom Pipeline (RGB + Planck LWIR + Chemical + Stokes)", usd: "$2,500.00", rail: "Corporate Wire / Mutual NDA SOW / Base USDC" },
      audit_3500: { name: "PhysMat 5-Day Production GPU Fleet Roofline & FinOps Audit (100% Credited Toward Integration)", usd: "$3,500.00", rail: "Creem USD / Corporate Wire / Base USDC" },
      mcp_pro_468: { name: "RatchetGuard Pro Hosted Remote MCP & CI Guardrails (12-Month Team Prepaid)", usd: "$468.00", rail: "Creem USD / Corporate Wire / Base USDC" }
    };
    if (pfForm) {
      pfForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var skuKey = (byId("pf-sku") || {}).value || "sss_199";
        var item = PF_CATALOG[skuKey] || PF_CATALOG.sss_199;
        var comp = ((byId("pf-company") || {}).value || "").trim();
        var tax = ((byId("pf-tax") || {}).value || "").trim() || "N/A";
        var em = ((byId("pf-email") || {}).value || "").trim();
        var invNo = "PML-PF-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
        var issueDate = new Date().toISOString().slice(0, 10);
        if (window.WishAttribution && window.WishAttribution.recordBehavior) window.WishAttribution.recordBehavior("invoice_pdf", skuKey, { company: comp.slice(0, 48) });
        var win = window.open("", "_blank", "width=840,height=920");
        if (!win) { if (PHY && PHY.pushToast) PHY.pushToast("Allow popups to open printable Pro-Forma Invoice."); return; }
        win.document.write(
          "<!doctype html><html><head><meta charset='utf-8'/><title>Pro-Forma Invoice " + esc(invNo) + " — PhysMat Lab</title>" +
          "<style>body{font-family:-apple-system,Segoe UI,sans-serif;color:#111;max-width:760px;margin:32px auto;padding:24px;line-height:1.5} .row{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #111;padding-bottom:14px;margin-bottom:22px} table{width:100%;border-collapse:collapse;margin:20px 0} th,td{border:1px solid #d4d4d8;padding:10px;text-align:left;font-size:13px} th{background:#f4f4f5} .mono{font-family:ui-monospace,Consolas,monospace} .btn{padding:8px 16px;background:#111;color:#fff;border:0;border-radius:6px;cursor:pointer} @media print{.no-print{display:none}}</style></head><body>" +
          "<div class='no-print' style='margin-bottom:16px;text-align:right'><button class='btn' onclick='window.print()'>Print / Save as PDF</button></div>" +
          "<div class='row'><div><h1 style='margin:0;font-size:22px'>PRO-FORMA INVOICE / QUOTE</h1><div class='mono' style='font-size:12px;color:#555;margin-top:4px'>Vendor: PhysMat Lab (https://physmatlab.com)<br/>Licensing Desk: licensing@physmatlab.com</div></div>" +
          "<div class='mono' style='text-align:right;font-size:12px'><strong>Quote #:</strong> " + esc(invNo) + "<br/><strong>Date:</strong> " + esc(issueDate) + "<br/><strong>Valid:</strong> 30 Days</div></div>" +
          "<div style='margin-bottom:18px;font-size:13px'><strong>Bill To:</strong> " + esc(comp) + "<br/><strong>Procurement Email:</strong> " + esc(em) + "<br/><strong>VAT / Tax ID / PO#:</strong> " + esc(tax) + "</div>" +
          "<table><thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Total (USD)</th></tr></thead><tbody>" +
          "<tr><td>" + esc(item.name) + "</td><td class='mono'>1</td><td class='mono'>" + esc(item.usd) + "</td><td class='mono'><strong>" + esc(item.usd) + "</strong></td></tr></tbody></table>" +
          "<div style='font-size:12px;color:#333;background:#f8fafc;border:1px solid #e2e8f0;padding:14px'><strong>Commercial Terms &amp; Fulfillment:</strong><br/>" +
          "• Payment Rails: " + esc(item.rail) + " (Instant Checkout at https://physmatlab.com/pricing.html)<br/>" +
          "• License Rights: 100% Royalty-Free Commercial EULA (https://physmatlab.com/eula.html) + Online Certificate Verification (https://physmatlab.com/verify.html)<br/>" +
          "• Refund Guarantee: 14-Day No-Questions Refund Policy (https://physmatlab.com/terms.html)<br/>" +
          "• Mutual NDA &amp; Wire Instructions: Reply with Quote # " + esc(invNo) + " to licensing@physmatlab.com (24h SLA).</div></body></html>"
        );
        win.document.close();
      });
    }
  }

  /* ==========================================================================
   * 2. ONLINE LICENSE VERIFIER (verify.html)
   * ========================================================================== */
  function initVerifyPage(COM, PHY) {
    var inp = byId("vf-code-inp");
    var form = byId("vf-form");
    var submitBtn = byId("vf-submit-btn");
    var card = byId("vf-result-card");
    var rawPre = byId("vf-raw-pre");
    var curlPre = byId("vf-curl-cmd");
    var latestPayload = null;

    function updateCurl(code) {
      if (!curlPre) return;
      var c = code || "PML-LIC-XXXX-XXXX";
      curlPre.textContent = "curl -s \"" + COM.API_BASE + "/v1/verify?code=" + encodeURIComponent(c) + "\"";
    }

    async function runVerify(rawCode) {
      var code = String(rawCode || "").trim().toUpperCase();
      if (!code) return;
      if (inp) inp.value = code;
      updateCurl(code);
      if (PHY && PHY.setButtonState) PHY.setButtonState(submitBtn, "loading", "核验中…");

      var checkedAt = new Date().toISOString();
      var httpStatus = 0;
      var data = null;
      var netErr = "";
      try {
        var r = await fetch(COM.API_BASE + "/v1/verify?code=" + encodeURIComponent(code), { cache: "no-store" });
        httpStatus = r.status;
        data = await r.json();
      } catch (e) {
        netErr = String((e && e.message) || "network_error");
      }

      if (PHY && PHY.setButtonState) PHY.setButtonState(submitBtn, "idle");
      if (!card) return;
      card.style.display = "flex";

      var digestInput = "PHYSMAT_VERIFY|" + code + "|" + (data && data.status ? data.status : (netErr ? "OFFLINE" : "NOT_FOUND")) + "|" + checkedAt;
      var stampHex = COM.sha256Hex ? (await COM.sha256Hex(digestInput)).slice(0, 24).toUpperCase() : "LOCAL-STAMP";
      latestPayload = {
        verified_code: code,
        http_status: httpStatus,
        checked_at_utc: checkedAt,
        verification_stamp: "VFY-" + stampHex,
        response: data || { error: netErr }
      };

      if (rawPre) {
        rawPre.style.display = "block";
        rawPre.textContent = JSON.stringify(latestPayload, null, 2);
      }

      if (netErr) {
        card.className = "status-card is-warn";
        card.innerHTML =
          "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
          "<span class='pill pill-danger'>" + ic("alert-triangle", "ic-sm") + " API OFFLINE / DEGRADED</span>" +
          "<span class='mono' style='font-size:.72rem;color:var(--muted)'>" + esc(fmtUtc(checkedAt)) + "</span></div>" +
          "<h2 class='h3' style='font-size:1.25rem'>" + bi("无法连接边缘防伪核验服务", "Unable to Reach Verification Edge API") + "</h2>" +
          "<p style='margin:0;font-size:.86rem;color:var(--muted)'>" + esc(netErr) + " · " + bi("请检查网络后重试，或发送授权码至 licensing@physmatlab.com 获取人工签署证明。", "Please retry shortly or contact licensing@physmatlab.com for manual confirmation.") + "</p>";
        return;
      }

      var st = normalizeStatus((data && data.status) || (data && data.valid ? "ACTIVE" : (httpStatus === 404 ? "NOT_FOUND" : "INVALID")));
      var slot = (data && (data.product_tier || data.product_slot)) || "";
      var skuMeta = COM.resolveSkuMeta ? COM.resolveSkuMeta(slot) : { titleZh: slot || "—", titleEn: slot || "—", seats: 1 };
      var seatsVal = (data && data.seats) ? data.seats : (skuMeta.seats || 1);
      var creditsText = (data && data.credits)
        ? (Number(data.credits.remaining || 0) + " / " + Number(data.credits.total || 0) + " 4K Credits")
        : "—";
      var shareUrl = location.origin && location.origin !== "null"
        ? (location.origin + location.pathname + "?code=" + encodeURIComponent(code))
        : ("https://physmatlab.com/verify.html?code=" + encodeURIComponent(code));

      if (data && data.valid && st === "ACTIVE") {
        card.className = "status-card is-ok";
        card.innerHTML =
          "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
          statusBadgeHtml("ACTIVE") +
          "<span class='mono' style='font-size:.72rem;color:var(--cyan)'>STAMP: VFY-" + esc(stampHex) + "</span></div>" +
          "<h2 class='h3' style='font-size:1.35rem'>" + bi("官方正版商业授权有效", "Official Commercial License Verified") + "</h2>" +
          "<div class='meta-kv-grid'>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("核验授权码", "LICENSE CODE") + "</span><span class='meta-kv-v mono' style='color:var(--gold-hi)'>" + esc(data.code || code) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("授权 SKU", "LICENSED SKU") + "</span><span class='meta-kv-v'>" + bi(esc(skuMeta.titleZh), esc(skuMeta.titleEn)) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("授权席位数", "SEATS") + "</span><span class='meta-kv-v mono'>" + esc(String(seatsVal)) + (slot === "indie_license" ? " (Perpetual Studio)" : "") + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("签发时间", "ISSUED AT") + "</span><span class='meta-kv-v mono'>" + esc(fmtUtc(data.issued_at_utc)) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("4K 额度状态", "4K CREDITS") + "</span><span class='meta-kv-v mono'>" + esc(creditsText) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("防伪核验时间戳", "VERIFIED TIMESTAMP") + "</span><span class='meta-kv-v mono'>" + esc(fmtUtc(checkedAt)) + "</span></div>" +
          "</div>" +
          "<div style='display:flex;gap:10px;flex-wrap:wrap'>" +
          "<button type='button' id='vf-copy-link' class='btn btn-secondary btn-sm'>" + ic("copy", "ic-sm") + "<span>" + bi("复制核验分享链接", "Copy Verification Link") + "</span></button>" +
          "<button type='button' id='vf-dl-json' class='btn btn-ghost btn-sm'>" + ic("download", "ic-sm") + "<span>" + bi("下载防伪核验回执 (.json)", "Download Proof (.json)") + "</span></button>" +
          "<a class='btn btn-ghost btn-sm' href='portal.html?code=" + encodeURIComponent(code) + "'>" + bi("进入订单门户 →", "Open Portal →") + "</a></div>";
        var cl = byId("vf-copy-link");
        if (cl) cl.addEventListener("click", function () { copyText(shareUrl, cl, "已复制公开验真链接"); });
        var dj = byId("vf-dl-json");
        if (dj) dj.addEventListener("click", function () {
          var blob = new Blob([JSON.stringify(latestPayload, null, 2)], { type: "application/json" });
          var u = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = u; a.download = code + "_verify_proof.json";
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 400);
        });
        if (COM.verifyCode) COM.verifyCode(code);
      } else if (st === "REVOKED") {
        card.className = "status-card is-danger";
        card.innerHTML =
          "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
          statusBadgeHtml("REVOKED") +
          "<span class='mono' style='font-size:.72rem;color:var(--muted)'>STAMP: VFY-" + esc(stampHex) + "</span></div>" +
          "<h2 class='h3' style='font-size:1.3rem'>" + bi("该授权码已因退款自动撤销", "License Revoked Following Refund") + "</h2>" +
          "<p style='margin:0;font-size:.86rem;color:var(--ink-2)'>" + bi("凭证 ", "Code ") + "<code class='mono'>" + esc(code) + "</code>" + bi(" 对应的订单已完成退款并吊销，不再享有商业使用或 4K 导出权益。", " has been revoked after refund settlement and is no longer valid for commercial use.") + "</p>" +
          "<div class='meta-kv-grid'>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("原授权 SKU", "PREVIOUS SKU") + "</span><span class='meta-kv-v'>" + bi(esc(skuMeta.titleZh), esc(skuMeta.titleEn)) + "</span></div>" +
          "<div class='meta-kv'><span class='meta-kv-k'>" + bi("原签发时间", "ORIGINAL ISSUE") + "</span><span class='meta-kv-v mono'>" + esc(fmtUtc(data && data.issued_at_utc)) + "</span></div></div>";
      } else {
        card.className = "status-card is-warn";
        card.innerHTML =
          "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
          statusBadgeHtml("NOT_FOUND") +
          "<span class='mono' style='font-size:.72rem;color:var(--muted)'>HTTP " + esc(String(httpStatus)) + " · " + esc(fmtUtc(checkedAt)) + "</span></div>" +
          "<h2 class='h3' style='font-size:1.3rem'>" + bi("未在边缘账本中查到此授权码", "License Code Not Found") + "</h2>" +
          "<p style='margin:0;font-size:.86rem;color:var(--muted)'>" + bi("请检查 ", "Please verify ") + "<code class='mono'>" + esc(code) + "</code>" + bi(" 是否包含完整前缀（如 PML-LIC- / PML-CRD- / PML-PRO-），或前往客户订单门户使用订单号与邮箱找回。", " includes the full prefix (e.g. PML-LIC- / PML-CRD- / PML-PRO-), or look up your order via email in the Customer Portal.") + "</p>" +
          "<div style='display:flex;gap:10px;flex-wrap:wrap'><a class='btn btn-secondary btn-sm' href='portal.html'>" + bi("前往订单门户找回", "Open Customer Portal") + "</a><a class='btn btn-ghost btn-sm' href='mailto:licensing@physmatlab.com'>" + bi("联系 licensing@physmatlab.com", "Email Licensing") + "</a></div>";
      }
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (inp) runVerify(inp.value);
      });
    }

    var qs = new URLSearchParams(location.search || "");
    var initialCode = (qs.get("code") || "").trim();
    if (!initialCode && location.hash && location.hash.indexOf("cap=PML-") >= 0) {
      initialCode = decodeURIComponent(location.hash.slice(location.hash.indexOf("cap=PML-") + 4).split("&")[0]);
    }
    updateCurl(initialCode);
    if (initialCode) runVerify(initialCode);
  }

  /* ==========================================================================
   * 3. ENTERPRISE CUSTOM DATA & STUDIO LICENSING (enterprise.html)
   * ========================================================================== */
  function initEnterprisePage(COM, PHY) {
    /* 4-Modality sample switcher + Lightbox */
    var lb = byId("os-lb");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "os-lb";
      lb.className = "os-lightbox";
      lb.innerHTML = "<img id='os-lb-img' alt='4-Modality Inspection'/>";
      lb.addEventListener("click", function () { lb.classList.remove("is-open"); });
      document.body.appendChild(lb);
    }
    document.querySelectorAll("[data-ent-plate]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var img = byId("ent-quad-img");
        if (img) img.src = btn.getAttribute("data-ent-plate") || img.src;
        var grp = btn.parentElement;
        if (grp) grp.querySelectorAll("[data-ent-plate]").forEach(function (x) { x.classList.toggle("is-on", x === btn); });
      });
    });
    var zoomBox = byId("ent-quad-box");
    if (zoomBox) {
      zoomBox.addEventListener("click", function () {
        var img = byId("ent-quad-img");
        var lbImg = byId("os-lb-img");
        if (img && lbImg) { lbImg.src = img.src; lb.classList.add("is-open"); }
      });
    }

    var trackSel = byId("ent-track");
    var engineInp = byId("ent-engine");
    var budgetSel = byId("ent-budget");
    var scaleInp = byId("ent-scale");
    var form = byId("ent-inquiry-form");
    var submitBtn = byId("ent-submit-btn");
    var errBox = byId("ent-error-box");
    var ticketCard = byId("ent-ticket-card");
    var attrBadge = byId("ent-attr-badge");

    var TRACK_DEFAULTS = {
      four_modality: {
        engine: "4-Modality Physical Sensor Data (RGB+LWIR+Chem+Stokes)",
        budget: "$2,500 – $10,000",
        scale: "100K–1M frames · Custom Camera Rig"
      },
      gpu_audit: {
        engine: "5-Day GPU Fleet Roofline Audit ($3,500)",
        budget: "$3,500 Fixed Audit",
        scale: "16–128 GPUs (H100 / B200 / A100)"
      },
      sss_4d_studio: {
        engine: "PhysMat 4D SSS Studio Pack ($199 ≤5 Seats / $1,500+ Unlimited)",
        budget: "$199 – $2,500",
        scale: "UE5.9 / Unity / Blender · Studio Seats"
      },
      opt_sprint: {
        engine: "1-Week Shader / CUDA Acceleration Sprint ($1,500)",
        budget: "$199 – $2,500",
        scale: "1-Week Fixed Scope PR + Roofline Proof"
      }
    };

    function applyTrack(key, scroll) {
      var cfg = TRACK_DEFAULTS[key] || TRACK_DEFAULTS.four_modality;
      if (trackSel && TRACK_DEFAULTS[key]) trackSel.value = key;
      if (engineInp) engineInp.value = cfg.engine;
      if (budgetSel) budgetSel.value = cfg.budget;
      if (scaleInp && !scaleInp.value) scaleInp.placeholder = cfg.scale;
      if (scroll && form && form.scrollIntoView) {
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        var em = byId("ent-email");
        if (em) setTimeout(function () { em.focus(); }, 260);
      }
    }

    document.querySelectorAll("[data-select-track]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTrack(btn.getAttribute("data-select-track"), true);
      });
    });
    if (trackSel) {
      trackSel.addEventListener("change", function () { applyTrack(trackSel.value, false); });
    }

    var qs = new URLSearchParams(location.search || "");
    var initTrack = (qs.get("track") || qs.get("plan") || "").trim();
    if (initTrack === "four_modality_b2b") initTrack = "four_modality";
    applyTrack(TRACK_DEFAULTS[initTrack] ? initTrack : "four_modality", false);

    /* Display first-party attribution telemetry transparently */
    var attr = COM.getAttribution ? COM.getAttribution() : { utm_source: "direct" };
    if (attrBadge) {
      var parts = ["source=" + (attr.utm_source || "direct")];
      if (attr.utm_medium) parts.push("medium=" + attr.utm_medium);
      if (attr.utm_campaign) parts.push("campaign=" + attr.utm_campaign);
      if (attr.ref) parts.push("ref=" + attr.ref);
      attrBadge.textContent = "1P Attribution: " + parts.join(" · ");
    }

    if (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (errBox) errBox.style.display = "none";
        var email = (byId("ent-email").value || "").trim();
        var company = (byId("ent-company").value || "").trim();
        var targetEngine = (engineInp ? engineInp.value : "").trim() || "Enterprise Custom";
        var useCase = (byId("ent-case").value || "").trim();
        var track = trackSel ? trackSel.value : "four_modality";
        var budget = budgetSel ? budgetSel.value : "";
        var scale = scaleInp ? scaleInp.value.trim() : "";
        var needNda = Boolean(byId("ent-nda") && byId("ent-nda").checked);
        var needInvoice = Boolean(byId("ent-invoice") && byId("ent-invoice").checked);

        if (!email || email.indexOf("@") < 1 || !company) {
          if (errBox) {
            errBox.style.display = "flex";
            errBox.innerHTML = "<span>" + bi("请填写有效的工作邮箱和公司/实验室名称。", "Please enter a valid work email and company / lab name.") + "</span>";
          }
          return;
        }

        if (PHY && PHY.setButtonState) PHY.setButtonState(submitBtn, "loading", "提交工单中…");
        var res = await COM.submitEnterpriseInquiry({
          work_email: email,
          company: company,
          target_engine: targetEngine,
          use_case: useCase,
          track: track,
          budget_range: budget,
          seat_or_volume: scale,
          need_nda: needNda,
          need_invoice: needInvoice
        });
        if (PHY && PHY.setButtonState) PHY.setButtonState(submitBtn, "idle");

        if (res && res.ok) {
          var inqId = res.inquiry_id || ("ENT-" + Date.now().toString(36).toUpperCase());
          form.style.display = "none";
          if (ticketCard) {
            ticketCard.style.display = "flex";
            ticketCard.innerHTML =
              "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
              "<span class='pill pill-cyan'>" + ic("circle-check", "ic-sm") + " " + esc(res.status || "NDA_SENT") + " · 24H SLA</span>" +
              "<span class='mono' style='font-size:.76rem;color:var(--gold-hi)'>TICKET #" + esc(inqId) + "</span></div>" +
              "<h3 class='h3' style='font-size:1.35rem'>" + bi("企业询单已建档 · 24 小时工程团队响应确认", "Enterprise Inquiry Logged — 24h Engineering SLA Confirmed") + "</h3>" +
              "<p style='margin:0;font-size:.86rem;color:var(--ink-2)'>" + bi("我们已向工作邮箱 ", "A confirmation and evaluation protocol has been dispatched to ") + "<strong class='mono'>" + esc(email) + "</strong>" + bi(" 发出回执，将在 24 小时内发回对公 Invoice / 双向 NDA 草案与技术对接时段。", ". Expect our Mutual NDA draft, corporate invoice options, and engineering slot within 24 hours.") + "</p>" +
              "<div class='meta-kv-grid'>" +
              "<div class='meta-kv'><span class='meta-kv-k'>" + bi("工单编号", "INQUIRY ID") + "</span><span class='meta-kv-v mono' style='color:var(--gold-hi)'>" + esc(inqId) + "</span></div>" +
              "<div class='meta-kv'><span class='meta-kv-k'>" + bi("主体 / 实验室", "ORGANIZATION") + "</span><span class='meta-kv-v'>" + esc(company) + "</span></div>" +
              "<div class='meta-kv'><span class='meta-kv-k'>" + bi("目标通道", "TARGET TRACK") + "</span><span class='meta-kv-v'>" + esc(targetEngine) + "</span></div>" +
              "<div class='meta-kv'><span class='meta-kv-k'>" + bi("预算与合规项", "BUDGET & COMPLIANCE") + "</span><span class='meta-kv-v mono'>" + esc(budget + (needNda ? " · Mutual NDA" : "") + (needInvoice ? " · Invoice" : "")) + "</span></div>" +
              "</div>" +
              "<div style='display:flex;gap:10px;flex-wrap:wrap'>" +
              "<button type='button' id='ent-copy-id' class='btn btn-primary btn-sm'>" + ic("copy", "ic-sm") + "<span>" + bi("复制工单号", "Copy Inquiry ID") + "</span></button>" +
              "<a class='btn btn-secondary btn-sm' href='mailto:licensing@physmatlab.com?subject=" + encodeURIComponent("[PhysMat Enterprise " + inqId + "] " + company) + "'>" + bi("直发附件至 licensing@physmatlab.com", "Attach Spec via Email") + "</a>" +
              "<button type='button' id='ent-new-btn' class='btn btn-ghost btn-sm'>" + bi("提交新询单", "Submit Another") + "</button></div>";
            var cid = byId("ent-copy-id");
            if (cid) cid.addEventListener("click", function () { copyText(inqId, cid, "已复制工单号 " + inqId); });
            var nb = byId("ent-new-btn");
            if (nb) nb.addEventListener("click", function () { ticketCard.style.display = "none"; form.style.display = "flex"; form.reset(); applyTrack(track, false); });
          }
          if (PHY && PHY.pushToast) PHY.pushToast("工单 " + inqId + " 已确认（24h SLA）");
        } else {
          var mailBody = "Company: " + company + "\nWork Email: " + email + "\nTrack: " + targetEngine + "\nBudget: " + budget + "\nScale: " + scale + "\nDetails:\n" + useCase;
          var mailHref = "mailto:licensing@physmatlab.com?subject=" + encodeURIComponent("[PhysMat Enterprise] " + company) + "&body=" + encodeURIComponent(mailBody);
          if (errBox) {
            errBox.style.display = "flex";
            errBox.innerHTML =
              "<div><strong>" + bi("在线接口暂时不可达或返回校验错误：", "Submission failed or edge API unreachable: ") + "</strong><span class='mono'>" + esc((res && res.error) || "network_error") + "</span></div>" +
              "<a class='btn btn-secondary btn-sm' href='" + esc(mailHref) + "'>" + bi("改用邮件一键发送（保留已填内容）", "Send via Email Fallback") + "</a>";
          }
        }
      });
    }

    /* Sovereign Instant B2B 30-Min Engineering Scheduler (Replaces Cal.com Zero-Redirect) */
    var calHost = byId("cal-slots-host");
    var calTzBadge = byId("cal-tz-badge");
    var calSlotVal = byId("cal-slot-val");
    var calForm = byId("cal-book-form");
    var calMsg = byId("cal-book-msg");
    var calCard = byId("cal-booked-card");
    var userTz = "UTC";
    try { userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (_) {}
    if (calTzBadge) calTzBadge.textContent = "TZ: " + userTz;

    function fmtSlotLocal(iso) {
      try {
        var d = new Date(iso);
        return d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch (_) {
        return String(iso).slice(0, 16).replace("T", " ") + " UTC";
      }
    }

    function downloadIcsFile(filename, content) {
      var blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename || "physmat_eval.ics";
      a.click();
    }

    if (calHost) {
      var apiOrigin = (COM && COM.API_BASE) || "https://api.physmatlab.com";
      fetch(apiOrigin + "/v1/enterprise/slots")
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var list = (data && Array.isArray(data.slots)) ? data.slots.slice(0, 9) : [];
          if (!list.length) {
            calHost.innerHTML = "<div class='mono' style='font-size:.74rem;color:var(--muted)'>All near-term slots booked — email licensing@physmatlab.com</div>";
            return;
          }
          var firstAvail = "";
          calHost.innerHTML = list.map(function (s) {
            if (!firstAvail && s.available) firstAvail = s.slot_utc;
            return "<button type='button' class='cal-slot-btn" + (s.slot_utc === firstAvail ? " is-on" : "") + "' data-cal-slot='" + esc(s.slot_utc) + "'" + (s.available ? "" : " disabled") + ">" +
              "<div><strong>" + esc(fmtSlotLocal(s.slot_utc)) + "</strong></div>" +
              "<div style='font-size:.64rem;color:var(--muted)'>" + (s.available ? "30 min · Open" : "Booked") + "</div></button>";
          }).join("");
          if (calSlotVal && firstAvail) calSlotVal.value = firstAvail;
          calHost.querySelectorAll("[data-cal-slot]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              calHost.querySelectorAll("[data-cal-slot]").forEach(function (x) { x.classList.toggle("is-on", x === btn); });
              if (calSlotVal) calSlotVal.value = btn.getAttribute("data-cal-slot") || "";
            });
          });
        })
        .catch(function () {
          calHost.innerHTML = "<div class='mono' style='font-size:.74rem;color:var(--muted)'>Direct scheduling standby — submit inquiry below or email licensing@physmatlab.com</div>";
        });
    }

    if (calForm) {
      calForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        var slotIso = (calSlotVal && calSlotVal.value) || "";
        var email = ((byId("cal-email") || {}).value || "").trim();
        var company = ((byId("cal-company") || {}).value || "").trim();
        if (!slotIso || !email || !company) {
          if (calMsg) calMsg.textContent = "Select a slot & enter work email + company.";
          return;
        }
        var btn = byId("cal-book-btn");
        if (btn) btn.disabled = true;
        if (calMsg) calMsg.textContent = "Locking slot on edge ledger…";
        try {
          var apiOrigin = (COM && COM.API_BASE) || "https://api.physmatlab.com";
          var resp = await fetch(apiOrigin + "/v1/enterprise/book", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slot_utc: slotIso,
              timezone: userTz,
              work_email: email,
              company: company,
              track: (trackSel && trackSel.options[trackSel.selectedIndex]) ? trackSel.options[trackSel.selectedIndex].text : "Enterprise Evaluation",
              utm: attr
            })
          });
          var data = await resp.json();
          if (btn) btn.disabled = false;
          if (data && data.ok) {
            calForm.style.display = "none";
            if (calCard) {
              calCard.style.display = "flex";
              calCard.innerHTML =
                "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'><span class='pill pill-cyan'>" + ic("circle-check", "ic-sm") + " CONFIRMED</span><span class='mono' style='font-size:.72rem;color:var(--gold-hi)'>" + esc(data.booking_id) + "</span></div>" +
                "<div style='font-size:.86rem'><strong>" + esc(fmtSlotLocal(data.slot_utc)) + "</strong> (" + esc(userTz) + ") · " + esc(company) + "</div>" +
                "<div style='display:flex;gap:8px;flex-wrap:wrap'><button type='button' id='cal-dl-ics' class='btn btn-primary btn-sm'>" + ic("download", "ic-sm") + "<span>" + bi("下载 .ics 日历邀请", "Download .ics Invite") + "</span></button></div>";
              var dlBtn = byId("cal-dl-ics");
              if (dlBtn) dlBtn.addEventListener("click", function () { downloadIcsFile(data.ics_filename, data.ics_content); });
              downloadIcsFile(data.ics_filename, data.ics_content);
            }
            if (window.WishAttribution && window.WishAttribution.recordBehavior) window.WishAttribution.recordBehavior("booking_confirm", data.booking_id, { slot: data.slot_utc });
          } else {
            if (calMsg) calMsg.textContent = (data && data.error === "slot_already_booked") ? "Slot just taken — please pick another." : ("Booking failed: " + ((data && data.error) || "retry"));
          }
        } catch (_) {
          if (btn) btn.disabled = false;
          if (calMsg) calMsg.textContent = "Network error — please email licensing@physmatlab.com";
        }
      });
    }

    /* Instant Self-Serve Corporate Pro-Forma Invoice PDF Generator */
    var pfForm = byId("pf-form");
    var PF_CATALOG = {
      sss_199: { name: "PhysMat 4D Analytic SSS Studio Pack — Perpetual License (<=5 Seats, 139 MB 5-Engine Source + 10 UE5.9 .uassets)", usd: "$199.00", rail: "Creem USD Card / Base Mainnet USDC / Wire" },
      sprint_1500: { name: "PhysMat Studio-Wide Unlimited Seats + 1-Week Fixed-Scope Engine/CUDA Integration Sprint", usd: "$1,500.00", rail: "Creem USD / Corporate Wire / Base USDC" },
      data_2500: { name: "PhysMat 4-Modality Physical Sensor Synthetic Data Custom Pipeline (RGB + Planck LWIR + Chemical + Stokes)", usd: "$2,500.00", rail: "Corporate Wire / Mutual NDA SOW / Base USDC" },
      audit_3500: { name: "PhysMat 5-Day Production GPU Fleet Roofline & FinOps Audit (100% Credited Toward Integration)", usd: "$3,500.00", rail: "Creem USD / Corporate Wire / Base USDC" },
      mcp_pro_468: { name: "RatchetGuard Pro Hosted Remote MCP & CI Guardrails (12-Month Team Prepaid)", usd: "$468.00", rail: "Creem USD / Corporate Wire / Base USDC" }
    };
    if (pfForm) {
      pfForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var skuKey = (byId("pf-sku") || {}).value || "sss_199";
        var item = PF_CATALOG[skuKey] || PF_CATALOG.sss_199;
        var comp = ((byId("pf-company") || {}).value || "").trim();
        var tax = ((byId("pf-tax") || {}).value || "").trim() || "N/A";
        var em = ((byId("pf-email") || {}).value || "").trim();
        var invNo = "PML-PF-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
        var issueDate = new Date().toISOString().slice(0, 10);
        if (window.WishAttribution && window.WishAttribution.recordBehavior) window.WishAttribution.recordBehavior("invoice_pdf", skuKey, { company: comp.slice(0, 48) });
        var win = window.open("", "_blank", "width=840,height=920");
        if (!win) { if (PHY && PHY.pushToast) PHY.pushToast("Allow popups to open printable Pro-Forma Invoice."); return; }
        win.document.write(
          "<!doctype html><html><head><meta charset='utf-8'/><title>Pro-Forma Invoice " + esc(invNo) + " — PhysMat Lab</title>" +
          "<style>body{font-family:-apple-system,Segoe UI,sans-serif;color:#111;max-width:760px;margin:32px auto;padding:24px;line-height:1.5} .row{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #111;padding-bottom:14px;margin-bottom:22px} table{width:100%;border-collapse:collapse;margin:20px 0} th,td{border:1px solid #d4d4d8;padding:10px;text-align:left;font-size:13px} th{background:#f4f4f5} .mono{font-family:ui-monospace,Consolas,monospace} .btn{padding:8px 16px;background:#111;color:#fff;border:0;border-radius:6px;cursor:pointer} @media print{.no-print{display:none}}</style></head><body>" +
          "<div class='no-print' style='margin-bottom:16px;text-align:right'><button class='btn' onclick='window.print()'>Print / Save as PDF</button></div>" +
          "<div class='row'><div><h1 style='margin:0;font-size:22px'>PRO-FORMA INVOICE / QUOTE</h1><div class='mono' style='font-size:12px;color:#555;margin-top:4px'>Vendor: PhysMat Lab (https://physmatlab.com)<br/>Licensing Desk: licensing@physmatlab.com</div></div>" +
          "<div class='mono' style='text-align:right;font-size:12px'><strong>Quote #:</strong> " + esc(invNo) + "<br/><strong>Date:</strong> " + esc(issueDate) + "<br/><strong>Valid:</strong> 30 Days</div></div>" +
          "<div style='margin-bottom:18px;font-size:13px'><strong>Bill To:</strong> " + esc(comp) + "<br/><strong>Procurement Email:</strong> " + esc(em) + "<br/><strong>VAT / Tax ID / PO#:</strong> " + esc(tax) + "</div>" +
          "<table><thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Total (USD)</th></tr></thead><tbody>" +
          "<tr><td>" + esc(item.name) + "</td><td class='mono'>1</td><td class='mono'>" + esc(item.usd) + "</td><td class='mono'><strong>" + esc(item.usd) + "</strong></td></tr></tbody></table>" +
          "<div style='font-size:12px;color:#333;background:#f8fafc;border:1px solid #e2e8f0;padding:14px'><strong>Commercial Terms &amp; Fulfillment:</strong><br/>" +
          "• Payment Rails: " + esc(item.rail) + " (Instant Checkout at https://physmatlab.com/pricing.html)<br/>" +
          "• License Rights: 100% Royalty-Free Commercial EULA (https://physmatlab.com/eula.html) + Online Certificate Verification (https://physmatlab.com/verify.html)<br/>" +
          "• Refund Guarantee: 14-Day No-Questions Refund Policy (https://physmatlab.com/terms.html)<br/>" +
          "• Mutual NDA &amp; Wire Instructions: Reply with Quote # " + esc(invNo) + " to licensing@physmatlab.com (24h SLA).</div></body></html>"
        );
        win.document.close();
      });
    }
  }

  function bootPortalPages() {
    var COM = window.WishCommerceOS;
    var PHY = window.WishPhysicsOS;
    if (!COM) return;
    var page = document.body.getAttribute("data-page") || "";
    if (page === "portal") initPortalPage(COM, PHY);
    else if (page === "verify") initVerifyPage(COM, PHY);
    else if (page === "enterprise") initEnterprisePage(COM, PHY);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootPortalPages);
  else bootPortalPages();
})();
