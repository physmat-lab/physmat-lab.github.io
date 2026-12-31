/* PhysMat Lab — 1-Second Self-Serve Claim & Offline Ed25519 License Activator (Bilingual · L2 Sterile) */
(function initClaimCenter() {
  const API_BASE = "https://api.physmatlab.com";
  let currentAction = "activate";
  let selectedSku = "";
  let cachedSkus = [];
  let lastLicenseText = "";
  let lastLicenseFilename = "physmat_license.lic";

  const el = (id) => document.getElementById(id);
  const isZh = () => document.documentElement.getAttribute("data-lang") === "zh";
  const t = (zh, en) => (isZh() ? zh : en);

  function setNotice(msg, isError) {
    const box = el("cl-notice");
    if (!box) return;
    if (!msg) {
      box.style.display = "none";
      box.textContent = "";
      return;
    }
    box.style.display = "block";
    box.className = isError ? "notice-strip is-warn" : "notice-strip";
    box.textContent = msg;
  }

  function setActionMode(mode) {
    currentAction = mode === "rebind" ? "rebind" : "activate";
    const btnAct = el("cl-mode-activate");
    const btnReb = el("cl-mode-rebind");
    if (btnAct) btnAct.classList.toggle("is-active", currentAction === "activate");
    if (btnReb) btnReb.classList.toggle("is-active", currentAction === "rebind");
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function translateError(data) {
    const errCode = String((data && data.error) || "unknown_error");
    const days = data && Number.isFinite(Number(data.days_remaining)) ? Number(data.days_remaining) : null;
    const map = {
      invalid_code_format: t(
        "授权码格式不正确，请核对是否完整复制了 PML- 开头的卡密。",
        "Invalid code format. Please verify your complete PML- license code."
      ),
      code_not_found: t(
        "未查到该授权码，请确认无多余空格或联系售后核实。",
        "License code not found. Please check for typos or contact support."
      ),
      license_revoked_refunded: t(
        "该订单已退款吊销，授权码不可继续激活。",
        "This order was refunded and the license code has been revoked."
      ),
      license_subscription_expired: t(
        "该订阅授权已到期，请续费或联系售后。",
        "This subscription license has expired. Please renew to continue."
      ),
      seat_limit_reached: t(
        "该授权码可用设备席位已满；如需更换电脑，请切换到上方「90 天自助换绑电脑」模式。",
        "Seat limit reached. Switch to the '90-Day Rebind' tab above to transfer to a new machine."
      ),
      rebind_cooldown_active: days !== null
        ? t(
            "距离上次换绑不足 90 天冷却期，还需等待 " + days + " 天。",
            "90-day rebind cooldown active (" + days + " day(s) remaining)."
          )
        : t(
            "距离上次换绑不足 90 天冷却期，暂不可再次换绑。",
            "90-day rebind cooldown is currently active."
          ),
      invalid_machine_id: t(
        "机器码格式无效，请打开软件工作台复制完整的 MID- 机器码。",
        "Invalid Machine ID. Please copy your full MID- identifier from offline_workbench.html."
      ),
      invalid_json: t("请求数据异常，请刷新页面后重试。", "Malformed request payload. Please retry."),
      ed25519_signing_key_not_configured: t(
        "签发节点维护中，请点击下方「备用：打开邮件激活草稿」完成签发。",
        "Edge signer temporarily unavailable. Please use the Email Draft fallback below."
      ),
    };
    return map[errCode] || t("签发未成功：" + errCode, "Activation failed: " + errCode);
  }

  function renderSelectedSkuBanner() {
    const banner = el("cl-sku-banner");
    if (!banner) return;
    if (!selectedSku) {
      banner.style.display = "none";
      return;
    }
    const found = cachedSkus.find((s) => s.sku_id === selectedSku);
    const label = found ? (isZh() ? (found.title_zh || found.title_en) : (found.title_en || found.title_zh)) : selectedSku;
    banner.style.display = "block";
    banner.textContent = t(
      "已锁定目标产品套件：" + label + "（" + selectedSku + "）— 填入卡密与机器码即可 1 秒签发。",
      "Selected product SKU: " + label + " (" + selectedSku + ") — enter your code & Machine ID to activate."
    );
  }

  function renderCatalogCards() {
    const host = el("cl-sku-list");
    if (!host || !cachedSkus.length) return;
    host.innerHTML = "";
    for (const s of cachedSkus) {
      const card = document.createElement("div");
      card.className = "claim-sku-item" + (selectedSku && s.sku_id === selectedSku ? " is-selected" : "");
      const title = document.createElement("strong");
      title.textContent = String(isZh() ? (s.title_zh || s.title_en || s.sku_id) : (s.title_en || s.title_zh || s.sku_id));
      const meta = document.createElement("div");
      meta.className = "mono";
      meta.style.fontSize = "12px";
      meta.style.color = "var(--muted)";
      const seats = Number(s.seats || 1);
      meta.textContent = `${s.sku_id} · ${seats} Seat(s) · Ed25519 Perpetual`;
      card.appendChild(title);
      card.appendChild(meta);
      host.appendChild(card);
    }
  }

  async function probeEdgeHealth() {
    const pill = el("cl-api-pill");
    if (!pill) return;
    if (location.protocol === "file:") {
      pill.className = "pill pill-muted";
      pill.textContent = t("本地预览模式（线上自动连签发节点）", "Local preview (auto-connects on HTTPS)");
      return;
    }
    try {
      const r = await fetch(API_BASE + "/health", { method: "GET" });
      if (r.ok) {
        pill.className = "pill pill-cyan";
        pill.innerHTML = '<span class="live-dot"></span> ' + t("边缘秒签节点在线", "Edge Signer Online");
      } else {
        pill.textContent = t("签发节点繁忙，请稍候重试", "Signer busy, please retry");
      }
    } catch {
      pill.textContent = t("当前离线，可使用备用邮件激活", "Offline — use email fallback");
    }
  }

  async function loadCatalogPreview() {
    const host = el("cl-sku-list");
    if (!host) return;
    if (location.protocol === "file:") {
      host.innerHTML = "";
      const c = document.createElement("div");
      c.className = "claim-sku-item";
      c.textContent = t("本地文件预览模式下不发起外网目录请求。", "Live catalog sync skipped in local file:// preview.");
      host.appendChild(c);
      return;
    }
    try {
      const r = await fetch(API_BASE + "/v1/darkhorse/catalog", { method: "GET" });
      if (!r.ok) throw new Error("catalog_http_" + r.status);
      const data = await r.json();
      cachedSkus = Array.isArray(data.skus) ? data.skus : [];
      if (!cachedSkus.length) throw new Error("catalog_empty");
      renderSelectedSkuBanner();
      renderCatalogCards();
    } catch {
      host.innerHTML = "";
      const c = document.createElement("div");
      c.className = "claim-sku-item";
      c.textContent = t(
        "目录实时拉取暂不可用，不影响上方直接输入卡密激活。",
        "Live catalog preview temporarily unavailable; direct activation above still works."
      );
      host.appendChild(c);
    }
  }

  function prefillFromUrl() {
    const params = new URLSearchParams(window.location.search || "");
    const code = (params.get("code") || params.get("auth_code") || "").trim();
    const mid = (params.get("machine_id") || params.get("mid") || "").trim();
    const act = (params.get("action") || "").trim().toLowerCase();
    const sku = (params.get("sku") || "").trim();
    if (code && el("cl-code")) el("cl-code").value = code.toUpperCase();
    if (mid && el("cl-mid")) el("cl-mid").value = mid.toUpperCase();
    if (act === "rebind") setActionMode("rebind");
    if (sku) {
      selectedSku = sku;
      renderSelectedSkuBanner();
    }
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    setNotice("", false);
    const code = String(el("cl-code")?.value || "").trim().toUpperCase();
    const machineId = String(el("cl-mid")?.value || "").trim().toUpperCase();
    const email = String(el("cl-email")?.value || "").trim();
    if (!code || !machineId) {
      setNotice(t("请完整填写订单卡密和本机机器码。", "Please enter both your Order Code and Machine ID."), true);
      return;
    }

    const btn = el("cl-submit");
    if (btn) btn.disabled = true;
    try {
      const res = await fetch(API_BASE + "/v1/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: currentAction, code, machine_id: machineId, email }),
      });
      const data = await res.json().catch(() => ({ ok: false, error: "invalid_response" }));
      if (!res.ok || !data.ok) {
        setNotice(translateError(data), true);
        if (el("cl-result")) el("cl-result").style.display = "none";
        return;
      }

      const licJson = data.license_json || JSON.stringify(data.license_obj || {}, null, 2);
      const skuId = data.sku?.sku_id || data.license_obj?.payload?.sku || "physmat";
      lastLicenseText = licJson;
      lastLicenseFilename = `${skuId}_license.lic`;

      if (el("cl-res-title")) {
        el("cl-res-title").textContent = currentAction === "rebind"
          ? t("换绑成功，新离线证书已签发", "Rebind Succeeded — New Offline .lic Issued")
          : t("离线证书 1 秒签发成功", "Offline .lic Certificate Issued");
      }
      if (el("cl-res-meta")) {
        el("cl-res-meta").textContent = `SKU: ${skuId} · Seats: ${data.active_seats || 1}/${data.max_seats || 1} · Mode: ${data.mode || "activated"}`;
      }
      if (el("cl-res-json")) el("cl-res-json").textContent = licJson;
      if (el("cl-result")) el("cl-result").style.display = "block";
      setNotice(
        t("证书已签发并自动触发下载，请将 .lic 文件放回软件目录即可断网永久使用。",
          "License signed and download triggered. Place the .lic file in your software folder for permanent offline use."),
        false
      );
      triggerDownload(lastLicenseFilename, lastLicenseText);
    } catch {
      setNotice(
        t("网络请求异常，请检查网络连接或点击「备用：打开邮件激活草稿」。",
          "Network error. Please check connectivity or click 'Fallback: Email Draft'."),
        true
      );
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    prefillFromUrl();
    probeEdgeHealth();
    loadCatalogPreview();

    window.addEventListener("wish-lang-change", () => {
      probeEdgeHealth();
      renderSelectedSkuBanner();
      renderCatalogCards();
    });

    el("cl-mode-activate")?.addEventListener("click", () => setActionMode("activate"));
    el("cl-mode-rebind")?.addEventListener("click", () => setActionMode("rebind"));
    el("cl-form")?.addEventListener("submit", handleSubmit);

    el("cl-download-btn")?.addEventListener("click", () => {
      if (lastLicenseText) triggerDownload(lastLicenseFilename, lastLicenseText);
    });

    el("cl-copy-btn")?.addEventListener("click", async () => {
      if (!lastLicenseText) return;
      try {
        await navigator.clipboard.writeText(lastLicenseText);
        setNotice(t("已复制完整离线证书 JSON。", "Copied full offline .lic JSON to clipboard."), false);
      } catch {
        setNotice(t("请直接点击「下载 .lic 证书」保存文件。", "Please use the 'Download .lic' button."), false);
      }
    });

    el("cl-copy-mailto")?.addEventListener("click", () => {
      const code = String(el("cl-code")?.value || "").trim().toUpperCase() || "YOUR-CODE";
      const mid = String(el("cl-mid")?.value || "").trim().toUpperCase() || "YOUR-MACHINE-ID";
      const verb = currentAction === "rebind" ? "REBIND" : "ACTIVATE";
      const subj = encodeURIComponent(`${verb} ${code} ${mid}`);
      const body = encodeURIComponent(`Action: ${verb}\nCode: ${code}\nMachine ID: ${mid}\n`);
      window.location.href = `mailto:activate@physmatlab.com?subject=${subj}&body=${body}`;
    });
  });
})();
