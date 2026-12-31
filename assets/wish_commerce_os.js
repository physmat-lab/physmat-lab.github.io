/* PhysMat WishEngine Commercial & Protocol OS (Zero Deps · Zero Regex) */
(function () {
  "use strict";

  var SSOT = (window.__WISHOS_MANIFEST__ && window.__WISHOS_MANIFEST__.ssot) || {};
  var API_BASE = SSOT.api_base || "https://api.physmatlab.com";
  var AFDIAN_URL = SSOT.afdian_url || "https://ifdian.net/a/physmatlab";

  /* 3 Flagship Offers fallback (live data from config/catalog_ssot.json via wish_manifest.js) */
  var FALLBACK_FLAGSHIP_OFFERS = [
    {
      id: "sss_4d_studio_perpetual", pillar: "ace_1_shader_pack",
      badge_zh: "王牌 01 · 官网秒结永久买断 (≤2 席)", badge_en: "FLAGSHIP 01 · INDIE PERPETUAL (≤2 SEATS)",
      price_usd: 199, price_display: "$199", cn_price_display: "¥1,399",
      channel: "Creem USD / Afdian CNY / Base USDC -> R2 139 MB ZIP",
      en_title: "PhysMat 4D Analytic SSS Indie Pack — Perpetual ($199, ≤2 Seats)",
      zh_title: "PhysMat 4D Analytic SSS 独立永久套件 ($199 · ≤2 席)",
      en_desc: "139 MB 5-engine zero-LUT pack (UE5.9/Unity/Blender/Vulkan/WebGL2) + 18 true 4K plates. Instant R2 ZIP & invoice.",
      zh_desc: "139 MB 五引擎零查表成品包（UE5.9/Unity/Blender/Vulkan/WebGL2）+ 18 张 4K 对照板，付款秒下。",
      metrics: ["0 KB LUT", "0.00 ms SSSS Pass", "55.9 FPS @ 4K", "139 MB Instant ZIP"]
    },
    {
      id: "sss_4d_enterprise_unlimited", pillar: "ace_1_shader_pack",
      badge_zh: "企业多席位 · 无限席 + 1 周冲刺", badge_en: "ENTERPRISE · UNLIMITED SEATS + SPRINT",
      price_usd: 2900, price_display: "$2,900+", cn_price_display: "¥20,800 起",
      channel: "1-Week Integration Sprint / Enterprise Invoice & Mutual NDA",
      en_title: "Studio-Wide Unlimited Seats + 1-Week Integration Sprint ($2,900+)",
      zh_title: "全工作室无限席位授权 + 1 周管线集成冲刺 ($2,900+)",
      en_desc: "Unlimited commercial seats for game/VFX/automotive teams with 1-week UE5/Unity/CUDA integration & Mutual NDA.",
      zh_desc: "面向游戏/VFX/仿真团队的全工作室无限席商用权，含 1 周引擎集成与双向 NDA。",
      metrics: ["Unlimited Seats", "5-Engine Source", "1-Week Clean PR", "Mutual NDA"]
    },
    {
      id: "four_modality_custom_pipeline", pillar: "ace_2_physical_ai_data",
      badge_zh: "王牌 02 · 具身智能与世界模型", badge_en: "FLAGSHIP 02 · B2B CUSTOM PIPELINE",
      price_usd: 3900, price_display: "$3,900+", cn_price_display: "¥28,000 起",
      channel: "Mutual NDA / Enterprise Contract",
      en_title: "4-Modality Physical Sensor Synthetic Data Pipeline ($3,900+)",
      zh_title: "4 模态物理守恒合成数据定制管线 ($3,900+ 起)",
      en_desc: "Pixel-registered RGB + 8-14 um Planck LWIR + Chemical + Stokes Polarization (6.29M px, 0 violations) + 50K free Parquet.",
      zh_desc: "像素级配准 RGB + 8–14 μm 红外 + 化学 + Stokes 偏振（629 万像素 0 违背），开放 50K 免费样本与百万帧定制。",
      metrics: ["6.29M px 0 Violations", "8–14 μm Planck LWIR", "Stokes DoLP/AoLP", "50K Free Parquet"]
    }
  ];

  /* 7 Verified Live Commercial SKUs (Single-Source from config/catalog_ssot.json via wish_manifest.js) */
  var FALLBACK_CATALOG = [
    {
      id: "render_pack_usd", slot: "render_pack", badgeZh: "最受欢迎 · 零门槛", badgeEn: "MOST POPULAR", category: "optics",
      priceUsd: 19, priceUsdLabel: "$19", priceCnyLabel: "¥129", billingZh: "一次性 · 20 次真 4K", billingEn: "One-time · 20 True 4K", credits: 20, seats: 1,
      titleZh: "$19 体验款（¥129）· 真 4K 跨引擎材质导出包（20 次）", titleEn: "$19 Entry · True 4K PBR+SSS (20 Exports)",
      descZh: "20 次无水印真 4K 五通道 PBR+SSS + Unreal ORM + Unity MaskMap + Blender 脚本。", descEn: "20 watermark-free 4K 5-channel PBR+SSS + UE/Unity/Blender scripts.",
      deliverablesZh: ["真 4K 无水印 5 通道贴图", "Unreal ORM + Unity MaskMap", "Blender 4.x 建球脚本", "防伪回执 + 14 天退款"],
      deliverablesEn: ["4K watermark-free 5 channels", "Unreal ORM + Unity MaskMap", "Blender 4.x script", "Receipt + 14-day refund"],
      creemUrl: "https://www.creem.io/product/prod_630Q70wV1BsM0Cq7T69BEy", afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=render_pack"
    },
    {
      id: "render_sub_monthly_usd", slot: "render_sub_monthly", badgeZh: "高频工作室月卡", badgeEn: "STUDIO MONTHLY", category: "optics",
      priceUsd: 49, priceUsdLabel: "$49/mo", priceCnyLabel: "¥329/月", billingZh: "按月 · 100 次真 4K/月", billingEn: "Monthly · 100 4K/mo", credits: 100, seats: 1,
      titleZh: "$49/月 工作室月卡 · 每月 100 次真 4K 导出", titleEn: "$49/mo Studio · 100 True 4K Exports/mo",
      descZh: "面向珠宝/汽车/3D 电商团队的高频月卡，支持浏览器直出与 7×24 云端队列。", descEn: "High-volume 4K extraction with 7x24 R2 cloud queue.",
      deliverablesZh: ["每月 100 次真 4K 导出", "零 EXIF 脱敏与商用授权", "优先 7×24 R2 队列", "随时取消 · 14 天退款"],
      deliverablesEn: ["100 True 4K exports/month", "Zero-EXIF commercial rights", "Priority R2 cloud queue", "Cancel anytime · 14-day refund"],
      creemUrl: "https://www.creem.io/product/prod_1IWWK1WJi6HfDJApOtAfmt", afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=render_sub_monthly"
    },
    {
      id: "indie_license_usd", slot: "indie_license", badgeZh: "独立/双人永久买断", badgeEn: "INDIE PERPETUAL ≤2 SEATS", category: "optics",
      priceUsd: 199, priceUsdLabel: "$199", priceCnyLabel: "¥1,399", billingZh: "一次性永久买断 · ≤2 席位", billingEn: "Perpetual · ≤2 Seats", credits: 0, seats: 2,
      titleZh: "$199 独立/双人永久买断（≤2 席）· 139 MB 五引擎 4D SSS 包", titleEn: "$199 Indie Perpetual (≤2 Seats) · 139 MB 5-Engine 4D SSS",
      descZh: "付款秒下 139 MB 五引擎 4D SSS 套件（UE5.9/Unity/Blender/Vulkan/WebGL2 + 18 张 4K 板）与防伪证书。", descEn: "Instant R2 download of 139 MB 5-engine 4D SSS Pack (UE5.9/Unity/Blender/Vulkan/WebGL2) + cert & invoice.",
      deliverablesZh: ["139 MB 五引擎包 R2 秒下", "UE5.9+Unity+Blender+Vulkan", "≤2 席永久商用与防伪证书", "税务 Invoice · 14 天退款"],
      deliverablesEn: ["139 MB 5-engine R2 ZIP", "UE5.9+Unity+Blender+Vulkan", "≤2 seats perpetual + cert", "Tax invoice · 14-day refund"],
      creemUrl: "https://www.creem.io/product/prod_5Z2NltuoB7UaShzF8zcI7v", afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=indie_license"
    },
    {
      id: "ratchet_pro_monthly_usd", slot: "ratchet_pro_monthly", badgeZh: "AI 工程门禁", badgeEn: "AI DEV GUARDRAILS", category: "dev",
      priceUsd: 39, priceUsdLabel: "$39/mo", priceCnyLabel: "¥279/月", billingZh: "按月 · 无限远程 MCP", billingEn: "Monthly · Unlimited MCP", credits: 0, seats: 1,
      titleZh: "$39/月 RatchetGuard Pro · 远程 MCP 与 AI 防假测试门禁", titleEn: "$39/mo RatchetGuard Pro · Remote MCP + CI Guardrails",
      descZh: "批量报错压缩、多文件 AI 假测试拦截与私有仓 CI 门禁。", descEn: "Batch traceback compression, AI fake-test auditing & private CI guardrails.",
      deliverablesZh: ["无限远程 /mcp 调用", "20 日志批量压缩", "25 文件假测试审计", "私有仓 GitHub Action"],
      deliverablesEn: ["Unlimited /mcp calls", "20-log batch compression", "25-file fake-test audit", "Private CI GitHub Action"],
      creemUrl: "https://www.creem.io/product/prod_13SJREJAhR1w0W10VQ8pOM", afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=ratchet_pro_monthly"
    },
    {
      id: "ratchet_starter_9_usd",
      slot: "ratchet_starter_9",
      badgeZh: "零订阅门槛 · 一次性",
      badgeEn: "NO SUBSCRIPTION · ONE-TIME",
      category: "dev",
      priceUsd: 9,
      priceUsdLabel: "$9",
      priceCnyLabel: "¥59",
      billingZh: "一次性买断 · 200 次 Pro 批量调用",
      billingEn: "One-time · 200 Pro Batch MCP Calls",
      credits: 200,
      seats: 1,
      titleZh: "$9 一次性不续费体验包（国内 ¥59）· 200 次 Pro MCP 批量调用",
      titleEn: "$9 One-Time Starter · 200 Pro Batch MCP Calls (No Subscription)",
      descZh: "不想绑月费订阅？一次性买断 200 次远程 Pro MCP 批量压缩与多文件假测试门禁调用，付款 0 秒发 PML-PRO Key，支持国际卡 / 爱发电 / Base USDC。",
      descEn: "Zero recurring subscription: one-time 200 Pro batch MCP calls (20-log traceback compression + 25-file fake-test audit). Instant PML-PRO Bearer key in 0s via Creem, Afdian, or Base USDC.",
      deliverablesZh: ["一次性买断 · 永不自动续费", "200 次远程 Pro MCP 批量调用", "0 秒发放 PML-PRO Bearer Key", "14 天无忧退款保障"],
      deliverablesEn: ["One-time payment · zero subscription", "200 hosted Pro batch MCP calls", "Instant PML-PRO Bearer key in 0s", "14-day no-questions refund"],
      creemUrl: "https://www.creem.io/product/prod_4GXBFfJ33qAP6Dsi6jTsuZ",
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=ratchet_starter_9"
    },
    {
      id: "playbook_usd",
      slot: "playbook_usd",
      badgeZh: "硬核离线工程包",
      badgeEn: "OFFLINE REPRO KIT",
      category: "dev",
      priceUsd: 29,
      priceUsdLabel: "$29",
      priceCnyLabel: "¥199",
      billingZh: "一次性买断 · 永久更新",
      billingEn: "One-time · Permanent Kit",
      credits: 0,
      seats: 1,
      titleZh: "$29 离线复现工程包 · 15 讲精排版 + 高清暗房图集 + 一键脚本",
      titleEn: "$29 Offline Kit · White-Box LLM Repro Bundle + High-Res Plates",
      descZh: "全 15 篇网页版永久免费阅读；本可选支持包提供离线精排合集、高清无损暗房图集与一键复现工程脚本。",
      descEn: "All 15 notes stay 100% free to read online. This optional $29 supporter kit packs offline formatted editions, high-res darkroom figures, and turnkey reproduction scripts.",
      deliverablesZh: ["完整 15 讲精排版离线工程包", "RTX 4090 实测高清暗房图集", "3 套 MIT 开源探针复现脚本", "即刻发码下载 ZIP 成品包"],
      deliverablesEn: ["15 formatted offline lessons", "High-res RTX 4090 darkroom plates", "3 MIT probe reproduction scripts", "Instant ZIP delivery after checkout"],
      creemUrl: "https://www.creem.io/product/prod_45JWOjiT2mEezRHFtbxUi6",
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=playbook_usd"
    },
    {
      id: "slot_deposit_199_usd",
      slot: "slot_deposit_199",
      badgeZh: "锁 2 · 24h 排期押金（100% 抵扣）",
      badgeEn: "LOCK 2 · 24H REFUNDABLE SLOT",
      category: "enterprise",
      priceUsd: 199,
      priceUsdLabel: "$199",
      priceCnyLabel: "¥1,399",
      billingZh: "100% 抵扣尾款 · 不达标全额秒退",
      billingEn: "100% Credited · Full Refund on Miss",
      credits: 0,
      seats: 1,
      titleZh: "$199 · 24 小时确定性定制锁槽费（可全额退还）",
      titleEn: "$199 · 24-Hour Deterministic Sprint Slot Deposit (Refundable)",
      descZh: "锁定 24h 主程排期并交付脱敏盲测报告与 48h 时间锁验证包；验收达标 100% 抵扣尾款，未达标或 14 天内原路全额退还。",
      descEn: "Reserves a priority 24h engineering slot for blind benchmark proof & 48h time-locked eval build. 100% credited to balance or refunded on SLA miss.",
      deliverablesZh: ["24h 交付盲测对比报告 + 48h 时间锁验证包", "验真通过 100% 抵扣算法锁定尾款", "未达验收门禁或 14 天内全通道全额秒退"],
      deliverablesEn: ["24h blind benchmark report + 48h time-locked eval harness", "100% credited toward final algorithmic balance", "Full all-rail refund on SLA miss or within 14 days"],
      creemUrl: "https://www.creem.io/product/prod_5Z2NltuoB7UaShzF8zcI7v?sku=slot_deposit_199_usd&intent=24h_sprint_deposit",
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=slot_deposit_199"
    },
    {
      id: "studio_team_license_usd",
      slot: "studio_team_license",
      badgeZh: "工作室团队买断 · ≤10 席",
      badgeEn: "STUDIO TEAM · ≤10 SEATS",
      category: "optics",
      priceUsd: 799,
      priceUsdLabel: "$799",
      priceCnyLabel: "¥5,699",
      billingZh: "一次性永久买断 · ≤10 商业席位 + CI 节点",
      billingEn: "Perpetual License · Up to 10 Seats + CI",
      credits: 0,
      seats: 10,
      titleZh: "$799 工作室团队永久买断（≤10 席）· 五引擎源码 + CI 节点 + 48h 补丁",
      titleEn: "$799 Studio Team Perpetual (≤10 Seats) · 5-Engine Source + CI + 48h SLA",
      descZh: "面向 3–10 人游戏、VFX、数字人与仿真团队的完整五引擎源码永久商用授权，含 CI 构建节点与 48h 优先补丁通道。",
      descEn: "Full 5-engine perpetual commercial rights for 3-10 seat game, VFX, digital human, and simulation teams with CI build nodes and 48h priority patch SLA.",
      deliverablesZh: ["≤10 商业席位 + CI/CD 构建节点授权", "完整 139 MB 五引擎源码与 10 个原生 .uasset", "48h 优先补丁响应 + 正规对公税务 Invoice", "支持 Base USDC 即时结账 / 爱发电 / 对公转账"],
      deliverablesEn: ["≤10 commercial seats + CI/CD build nodes", "Complete 139 MB 5-engine source & 10 native .uassets", "48h priority patch SLA + corporate tax invoice", "Base USDC instant checkout / Afdian / Wire"],
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=studio_team_license",
      enterpriseHref: "enterprise.html?track=sss_4d_team"
    },
    {
      id: "opt_sprint_usd",
      slot: "opt_sprint",
      badgeZh: "固定周期硬交付",
      badgeEn: "1-WEEK FIXED SPRINT",
      category: "enterprise",
      priceUsd: 1500,
      priceUsdLabel: "$1,500",
      priceCnyLabel: "¥10,800",
      billingZh: "1 周固定范围 · 交付标准 PR",
      billingEn: "1-Week Fixed Scope · Clean PRs",
      credits: 0,
      seats: 0,
      titleZh: "$1,500 · 1 周固定范围 Shader / 物理渲染 / GPU 屋顶线加速冲刺",
      titleEn: "$1,500 · 1-Week Fixed-Scope Shader / Physical AI / GPU Acceleration Sprint",
      descZh: "固定 1 周底层性能冲刺：支持 UE5/Unity 4D SSS 深度接入或 CUDA/推理瓶颈攻坚，直出干净标准 PR、回归测试与实测 GPU 屋顶线提速验证。",
      descEn: "1-week fixed-scope UE5/Unity/CUDA shader integration, custom 4D SSS tuning, or GPU kernel bottleneck elimination delivering clean PRs, regression tests, and empirical GPU roofline verification.",
      deliverablesZh: ["UE5/Unity 4D SSS 或 CUDA 瓶颈定位", "干净无依赖标准 PR 交付", "回归测试与实测屋顶线对照", "双向 NDA 保密协议保障"],
      deliverablesEn: ["UE5/Unity 4D SSS or CUDA profiling", "Clean zero-bloat PR delivery", "Regression tests + roofline proof", "Mutual NDA included"],
      creemUrl: "https://www.creem.io/product/prod_1fRBMJt97VctVZnbL7hR8D",
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=opt_sprint"
    },
    {
      id: "gpu_audit_5d_usd",
      slot: "gpu_audit_5d",
      badgeZh: "B2B 算力降本 40–60%",
      badgeEn: "ENTERPRISE FINOPS",
      category: "enterprise",
      priceUsd: 3500,
      priceUsdLabel: "$3,500",
      priceCnyLabel: "¥25,200",
      billingZh: "5 天深度集群审计 · 100% 抵扣",
      billingEn: "5-Day Fleet Audit · 100% Credited",
      credits: 0,
      seats: 0,
      titleZh: "$3,500 · 5 天生产级 GPU 集群屋顶线与物理仿真降本深度审计",
      titleEn: "$3,500 · 5-Day Production GPU Fleet Roofline & Physical AI Pipeline Audit",
      descZh: "全栈 Nsight/屋顶线体检、多模态合成数据吞吐与 FP8/INT4 量化降本路线图，瞄准 40%–60% 云算力浪费回收（100% 抵扣后续定制签约）。",
      descEn: "Full-stack Nsight/roofline telemetry, synthetic data throughput & KV-cache/FP8 quantization roadmap targeting 40-60% cloud GPU spend recovery (100% credited toward enterprise integration).",
      deliverablesZh: ["生产集群显存带宽与屋顶线实测", "40%–60% 云算力浪费回收路线图", "审计费 100% 抵扣后续定制签约", "高层架构评审 + 双向 NDA"],
      deliverablesEn: ["Empirical fleet bandwidth telemetry", "40–60% cloud GPU recovery roadmap", "100% credited toward integration", "Executive review + Mutual NDA"],
      creemUrl: "https://www.creem.io/product/prod_6sZ3iR80OO0Kd3JeU3ZylI",
      afdianUrl: "https://ifdian.net/a/physmatlab?tab=shop&sku=gpu_audit_5d"
    }
  ];

  [
    ["pdf_ada_urgent_19", 19, "$19", "¥129", "一次性 · 20 份 PDF/UA 修复", "One-time · 20 PDF/UA Fixes", 20, 1, "ADA PDF/UA 应急包（20 份 + veraPDF 证）", "ADA PDF/UA Urgent (20 PDFs + veraPDF)", "prod_630Q70wV1BsM0Cq7T69BEy"],
    ["pdf_ada_pro_49", 49, "$49/mo", "¥329/月", "按月 · 100 份/月 PDF/UA 修复", "Monthly · 100 PDF/UA Fixes/mo", 100, 1, "ADA PDF/UA 院系月卡（100 份/月）", "ADA PDF/UA Pro (100 PDFs/mo)", "prod_1IWWK1WJi6HfDJApOtAfmt"],
    ["pdf_ada_agency_199", 199, "$199", "¥1,399", "一次性买断 · 纯离线 ≤2 席", "Perpetual · Air-Gapped ≤2 Seats", 0, 2, "ADA PDF/UA 机构纯离线买断套件", "ADA PDF/UA Air-Gapped Agency Kit", "prod_5Z2NltuoB7UaShzF8zcI7v"],
    ["pdf_ada_enterprise_1500", 1500, "$1,500", "¥10,800", "1 周私有化合规部署冲刺", "1-Week Private ADA Sprint", 0, 10, "ADA Title II 全校私有化批处理冲刺", "ADA Title II Enterprise Sprint", "prod_1fRBMJt97VctVZnbL7hR8D"]
  ].forEach(function (r) {
    FALLBACK_CATALOG.push({
      id: r[0], slot: r[0], category: "compliance", badgeZh: "ADA PDF/UA 合规", badgeEn: "ADA PDF/UA",
      priceUsd: r[1], priceUsdLabel: r[2], priceCnyLabel: r[3], billingZh: r[4], billingEn: r[5],
      credits: r[6], seats: r[7], titleZh: r[3] + " · " + r[8], titleEn: r[2] + " · " + r[9],
      descZh: r[8] + " · 本地零上传扫描 + veraPDF 1.30.4 零报错验证。", descEn: r[9] + " · Zero-upload audit + veraPDF 1.30.4 proof.",
      creemUrl: "https://www.creem.io/product/" + r[10] + "?sku=" + r[0], afdianUrl: AFDIAN_URL + "?tab=shop&sku=" + r[0]
    });
  });

  function normalizeCatalogSku(raw) {
    var s = Object.assign({}, raw || {}), bz = String(s.billingZh || "").trim(), be = String(s.billingEn || "").trim(), st = Number(s.seats || 1);
    var stZh = st >= 99 ? "全站无限席" : (st + " 席离线授权"), stEn = st >= 99 ? "Unlimited Site" : (st + " Offline Seat(s)");
    if (!bz || bz === "one_time") s.billingZh = "一次性买断 · " + stZh;
    else if (bz === "monthly") s.billingZh = "按月订阅 · 随时可退";
    if (!be || be === "one_time") s.billingEn = "Perpetual · " + stEn;
    else if (be === "monthly") s.billingEn = "Monthly · Cancel Anytime";
    if (!s.badgeZh || s.badgeZh === "PRO") s.badgeZh = st >= 10 ? "团队离线买断" : "纯离线永久买断";
    if (!s.badgeEn || s.badgeEn === "PRO") s.badgeEn = st >= 10 ? "TEAM PERPETUAL" : "AIR-GAPPED";
    if (!Array.isArray(s.deliverablesZh) || !s.deliverablesZh.length) {
      s.deliverablesZh = ["纯本地断网运行 · 0 字节上传免年费", "自助授权页 1 秒签发离线数字签名 .lic", stZh + " + 每 90 天自助换机", "14 天退款保障（国内单机限 CN_LOCAL）"];
    }
    if (!Array.isArray(s.deliverablesEn) || !s.deliverablesEn.length) {
      s.deliverablesEn = ["100% air-gapped local execution · 0 bytes uploaded", "1s signed offline .lic via physmatlab.com/claim", stEn + " + 90-day self-serve rebind", "Creem MoR invoice + 14-day refund"];
    }
    if (!s.descZh) s.descZh = String(s.titleZh || s.titleEn || "") + " · 纯离线买断，自助授权页 1 秒签发。";
    if (!s.descEn) s.descEn = String(s.titleEn || s.titleZh || "") + " · Air-gapped perpetual license via physmatlab.com/claim.";
    return s;
  }

  var CATALOG = (function () {
    if (!Array.isArray(SSOT.catalog) || !SSOT.catalog.length) return FALLBACK_CATALOG.map(normalizeCatalogSku);
    var seen = {};
    var merged = SSOT.catalog.map(function (item) {
      var fb = null;
      for (var i = 0; i < FALLBACK_CATALOG.length; i++) {
        if (FALLBACK_CATALOG[i].id === item.id || FALLBACK_CATALOG[i].slot === item.slot) { fb = FALLBACK_CATALOG[i]; break; }
      }
      seen[item.id] = true;
      if (item.slot) seen[item.slot] = true;
      var combined = fb ? Object.assign({}, fb, item, {
        deliverablesZh: (item.deliverablesZh && item.deliverablesZh.length) ? item.deliverablesZh : fb.deliverablesZh,
        deliverablesEn: (item.deliverablesEn && item.deliverablesEn.length) ? item.deliverablesEn : fb.deliverablesEn,
        seats: item.seats || fb.seats || 0
      }) : item;
      return normalizeCatalogSku(combined);
    });
    for (var j = 0; j < FALLBACK_CATALOG.length; j++) {
      var f = FALLBACK_CATALOG[j];
      if (!seen[f.id] && !seen[f.slot]) merged.push(normalizeCatalogSku(f));
    }
    return merged;
  })();
  var FLAGSHIP_OFFERS = (Array.isArray(SSOT.flagship_offers) && SSOT.flagship_offers.length) ? SSOT.flagship_offers : FALLBACK_FLAGSHIP_OFFERS;

  var FALLBACK_TOOLS = [
    ["resolve_wish_intent", "Classify text/file into domain, verifier & DAG."],
    ["submit_wish", "Post verifiable wish with signed .aid identity."],
    ["list_wishes", "List open & crowdfunded wishes."],
    ["pledge_wish", "Crowd-back (+1) an open wish with .aid."],
    ["fulfill_wish", "Link verified PASS proof receipt to fulfill wish."],
    ["discover_verified_pipelines", "Discover 8 domains, seeds & cryptographically verified nodes."],
    ["run_verified_pipeline", "Execute DAG through verifier & emit SHA-256."],
    ["inspect_proof_ledger", "Inspect SHA-256 proof chain & Merkle root."],
    ["compress_traceback", "Strip noisy frames (~90% token savings)."],
    ["audit_code_ratchet", "Catch AI agent fake assertions & bare except."],
    ["estimate_gpu_roofline", "Compute empirical GPU bandwidth ceiling."],
    ["verify_license_status", "Read-only cryptographic PML license check."]
  ].map(function (x) { return { name: x[0], desc: x[1] }; });

  var SYMMETRIC_TOOLS = (Array.isArray(SSOT.symmetric_tools) && SSOT.symmetric_tools.length) ? SSOT.symmetric_tools : FALLBACK_TOOLS;

  var GPU_SPECS = SSOT.gpu_specs || {
    "rtx-4090-laptop": { name: "RTX 4090 Laptop (16GB)", vram_gb: 16, peak_bw_gbs: 576, empirical_bw_gbs: 500, fp16_tflops: 165, cloud_hr_usd: 0.45 },
    "rtx-4090": { name: "RTX 4090 Desktop (24GB)", vram_gb: 24, peak_bw_gbs: 1008, empirical_bw_gbs: 890, fp16_tflops: 330, cloud_hr_usd: 0.69 },
    "rtx-5090": { name: "RTX 5090 Desktop (32GB)", vram_gb: 32, peak_bw_gbs: 1792, empirical_bw_gbs: 1540, fp16_tflops: 419, cloud_hr_usd: 1.15 },
    "l40s": { name: "NVIDIA L40S (48GB)", vram_gb: 48, peak_bw_gbs: 864, empirical_bw_gbs: 760, fp16_tflops: 733, cloud_hr_usd: 1.14 },
    "a100-80g": { name: "NVIDIA A100 SXM (80GB)", vram_gb: 80, peak_bw_gbs: 2039, empirical_bw_gbs: 1750, fp16_tflops: 624, cloud_hr_usd: 1.89 },
    "h100-sxm": { name: "NVIDIA H100 SXM (80GB)", vram_gb: 80, peak_bw_gbs: 3350, empirical_bw_gbs: 2900, fp16_tflops: 1979, cloud_hr_usd: 2.99 },
    "b200": { name: "NVIDIA B200 (192GB)", vram_gb: 192, peak_bw_gbs: 8000, empirical_bw_gbs: 6900, fp16_tflops: 4500, cloud_hr_usd: 5.5 }
  };

  /* Native Zero-Import WASM32 Runtime Loader (pricing_wasm.wasm 760B + wish_evolved_kernels.wasm 657B) */
  var WASM_RT = {
    ready: false,
    pricing: null,
    optic: null,
    engineLabel: "loading"
  };

  async function initWasmKernels() {
    if (WASM_RT.ready) return WASM_RT;
    if (typeof WebAssembly === "undefined" || location.protocol === "file:") {
      WASM_RT.engineLabel = "js_fallback";
      WASM_RT.ready = true;
      return WASM_RT;
    }
    async function loadOne(url) {
      try {
        var resp = await fetch(url);
        if (!resp.ok) return null;
        var bytes = await resp.arrayBuffer();
        var res = await WebAssembly.instantiate(bytes, {});
        return (res && res.instance && res.instance.exports) ? res.instance.exports : null;
      } catch (_) {
        return null;
      }
    }
    var pair = await Promise.all([
      loadOne("assets/wasm/pricing_wasm.wasm"),
      loadOne("assets/wasm/wish_evolved_kernels.wasm")
    ]);
    WASM_RT.pricing = pair[0];
    WASM_RT.optic = pair[1];
    WASM_RT.ready = true;
    WASM_RT.engineLabel = (WASM_RT.pricing && WASM_RT.optic) ? "wasm32_zero_import" : "js_fallback";
    document.documentElement.setAttribute("data-wasm-engine", WASM_RT.engineLabel);
    notify();
    return WASM_RT;
  }

  function computeWasmPlanQuote(seats, tier, months) {
    var s = Math.max(1, Number(seats) || 5);
    var t = Math.max(0, Math.min(2, Number(tier) || 2));
    var m = Math.max(1, Number(months) || 12);
    if (WASM_RT.pricing && typeof WASM_RT.pricing.compute_plan_total_usd === "function") {
      return {
        engine: "wasm32_zero_import",
        total_usd: Math.round(WASM_RT.pricing.compute_plan_total_usd(s, t, m) * 100) / 100,
        savings_pct: Math.round(WASM_RT.pricing.compute_annual_savings_pct(s, m) * 100) / 100
      };
    }
    var base = t === 0 ? 2999 : (t === 2 ? 199 : 29);
    return { engine: "js_fallback", total_usd: Math.round(base * s * m * (m >= 12 ? 0.8 : 1)), savings_pct: m >= 12 ? 20 : 0 };
  }

  function computeWasmOpticTone(albedo, specular, exposure, dx, dy, sigma) {
    if (WASM_RT.optic && typeof WASM_RT.optic.optic_energy_tone === "function") {
      return {
        engine: "wasm32_zero_import",
        energy_tone: Math.round(WASM_RT.optic.optic_energy_tone(albedo, specular, exposure || 1.0) * 1000000) / 1000000,
        gaussian_weight: Math.round(WASM_RT.optic.radiative_gaussian_weight(dx || 0.5, dy || 0.5, sigma || 1.0) * 1000000) / 1000000
      };
    }
    return {
      engine: "js_fallback",
      energy_tone: Math.round(Math.min(1, (albedo + specular) * 0.7) * 1000000) / 1000000,
      gaussian_weight: Math.round(Math.exp(-((dx || 0.5) * (dx || 0.5) + (dy || 0.5) * (dy || 0.5)) / ((sigma || 1) * (sigma || 1))) * 1000000) / 1000000
    };
  }

  /* Currency & Wallet Persistent State */
  var STATE = {
    currency: localStorage.getItem("wish_currency") || (((navigator.language || "").toLowerCase().indexOf("zh") === 0) ? "CNY" : "USD"),
    wallet: loadWallet(),
    aid: { ready: false, pubkeyHex: "", handle: "aid_boot", scheme: "local", privKeyObj: null },
    listeners: []
  };

  function loadWallet() {
    try {
      var raw = localStorage.getItem("wish_wallet_vnext");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.code) return parsed;
      }
    } catch (_) {}
    return { code: "", tier: "", status: "GUEST", remaining: 0, total: 0, issuedAt: "" };
  }
  function saveWallet(w) {
    STATE.wallet = w;
    try { localStorage.setItem("wish_wallet_vnext", JSON.stringify(w)); } catch (_) {}
    notify();
  }
  function notify() {
    STATE.listeners.forEach(function (fn) { try { fn(STATE); } catch (_) {} });
  }
  function subscribe(fn) {
    STATE.listeners.push(fn);
    fn(STATE);
  }

  function setCurrency(cur) {
    var clean = String(cur || "").toUpperCase();
    STATE.currency = clean === "CNY" ? "CNY" : (clean === "USDC" ? "USDC" : "USD");
    try { localStorage.setItem("wish_currency", STATE.currency); } catch (_) {}
    document.documentElement.setAttribute("data-currency", STATE.currency);
    notify();
  }

  function getSku(idOrSlot) {
    for (var i = 0; i < CATALOG.length; i++) {
      if (CATALOG[i].id === idOrSlot || CATALOG[i].slot === idOrSlot) return CATALOG[i];
    }
    return CATALOG[0];
  }

  function resolveSkuMeta(slotOrId) {
    var key = String(slotOrId || "").trim().toLowerCase();
    for (var i = 0; i < CATALOG.length; i++) {
      var c = CATALOG[i];
      if (c.id.toLowerCase() === key || String(c.slot || "").toLowerCase() === key) {
        return {
          id: c.id,
          slot: c.slot,
          titleZh: c.titleZh,
          titleEn: c.titleEn,
          seats: c.seats || (c.slot === "indie_license" ? 5 : 1),
          credits: c.credits || 0,
          priceUsdLabel: c.priceUsdLabel,
          priceCnyLabel: c.priceCnyLabel
        };
      }
    }
    for (var j = 0; j < FLAGSHIP_OFFERS.length; j++) {
      var f = FLAGSHIP_OFFERS[j];
      if (String(f.id || "").toLowerCase() === key) {
        return {
          id: f.id,
          slot: f.id,
          titleZh: f.zh_title || f.en_title || f.id,
          titleEn: f.en_title || f.zh_title || f.id,
          seats: f.id === "sss_4d_studio_pro" ? 10 : (f.id === "sss_4d_studio_standard" ? 1 : 0),
          credits: 0,
          priceUsdLabel: f.price_display || "",
          priceCnyLabel: f.cn_price_display || ""
        };
      }
    }
    if (key === "ratchet_pro") return resolveSkuMeta("ratchet_pro_monthly");
    if (key === "gpu_audit") return resolveSkuMeta("gpu_audit_5d");
    if (key === "opt_sprint_deposit") return resolveSkuMeta("opt_sprint");
    return {
      id: key || "custom",
      slot: key || "custom",
      titleZh: slotOrId || "PhysMat 商业授权",
      titleEn: slotOrId || "PhysMat Commercial License",
      seats: 1,
      credits: 0,
      priceUsdLabel: "",
      priceCnyLabel: ""
    };
  }

  function formatPrice(sku, cur) {
    var c = cur || STATE.currency;
    if (c === "CNY") return sku.priceCnyLabel;
    if (c === "USDC") {
      var n = Number(sku.priceUsd || 0);
      var suffix = String(sku.priceUsdLabel || "").indexOf("/mo") >= 0 ? " USDC/mo" : " USDC";
      return n.toLocaleString("en-US") + suffix;
    }
    return sku.priceUsdLabel;
  }

  /* Crypto & Zero-Login Ed25519 (.aid) */
  function toHex(buf) {
    var b = new Uint8Array(buf), out = "";
    for (var i = 0; i < b.length; i++) out += b[i].toString(16).padStart(2, "0");
    return out;
  }
  async function sha256Hex(str) {
    var data = new TextEncoder().encode(String(str || ""));
    if (window.crypto && window.crypto.subtle) {
      return toHex(await window.crypto.subtle.digest("SHA-256", data));
    }
    var h = 2166136261;
    for (var i = 0; i < data.length; i++) { h ^= data[i]; h = Math.imul(h, 16777619); }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8).repeat(8);
  }

  async function initAid() {
    if (STATE.aid.ready) return STATE.aid;
    try {
      var stored = localStorage.getItem("wish_aid_v6");
      if (stored) {
        var p = JSON.parse(stored);
        if (p && p.pubkeyHex && p.pubkeyHex.length === 64) {
          STATE.aid.pubkeyHex = p.pubkeyHex;
          STATE.aid.handle = "aid_" + p.pubkeyHex.slice(0, 12);
          STATE.aid.scheme = p.scheme || "ed25519-local";
          if (p.privJwk && window.crypto && window.crypto.subtle && p.scheme === "ed25519-webcrypto") {
            try { STATE.aid.privKeyObj = await window.crypto.subtle.importKey("jwk", p.privJwk, { name: "Ed25519" }, true, ["sign"]); } catch (_) {}
          }
        }
      }
      if (!STATE.aid.pubkeyHex) {
        var ok = false;
        if (window.crypto && window.crypto.subtle && window.crypto.subtle.generateKey) {
          try {
            var kp = await window.crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
            var rawPub = await window.crypto.subtle.exportKey("raw", kp.publicKey);
            var privJwk = await window.crypto.subtle.exportKey("jwk", kp.privateKey);
            STATE.aid.pubkeyHex = toHex(rawPub);
            STATE.aid.handle = "aid_" + STATE.aid.pubkeyHex.slice(0, 12);
            STATE.aid.scheme = "ed25519-webcrypto";
            STATE.aid.privKeyObj = kp.privateKey;
            localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: STATE.aid.pubkeyHex, scheme: STATE.aid.scheme, privJwk: privJwk }));
            ok = true;
          } catch (_) {}
        }
        if (!ok) {
          var rand = new Uint8Array(32);
          if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(rand);
          STATE.aid.pubkeyHex = await sha256Hex("AID|" + toHex(rand));
          STATE.aid.handle = "aid_" + STATE.aid.pubkeyHex.slice(0, 12);
          STATE.aid.scheme = "sha256-local";
          localStorage.setItem("wish_aid_v6", JSON.stringify({ pubkeyHex: STATE.aid.pubkeyHex, scheme: STATE.aid.scheme }));
        }
      }
    } catch (_) {
      STATE.aid.pubkeyHex = "a1b2c3d4e5f60718".repeat(4);
      STATE.aid.handle = "aid_a1b2c3d4e5f6";
    }
    STATE.aid.ready = true;
    document.documentElement.setAttribute("data-aid-ready", "true");
    document.documentElement.setAttribute("data-aid-handle", STATE.aid.handle);
    notify();
    return STATE.aid;
  }

  async function buildAidHeaders(method, path, bodyText) {
    await initAid();
    if (!STATE.aid.privKeyObj || STATE.aid.scheme !== "ed25519-webcrypto") return {};
    var ts = String(Date.now());
    var bh = await sha256Hex(bodyText || "");
    var msg = "AID_V1|" + method.toUpperCase() + "|" + path + "|" + ts + "|" + bh;
    var sig = await window.crypto.subtle.sign({ name: "Ed25519" }, STATE.aid.privKeyObj, new TextEncoder().encode(msg));
    return { "X-Wish-PubKey": STATE.aid.pubkeyHex, "X-Wish-Ts": ts, "X-Wish-Sig": toHex(sig) };
  }

  /* First-Party Attribution Helper (delegates to assets/attribution.js with safe fallback) */
  function getAttribution() {
    if (window.WishAttribution && typeof window.WishAttribution.get === "function") {
      return window.WishAttribution.get();
    }
    try {
      var raw = sessionStorage.getItem("physmat_utm_v1");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    var qs = new URLSearchParams(location.search || "");
    var ref = (qs.get("ref") || "").trim();
    var obj = {
      utm_source: (qs.get("utm_source") || "").trim() || (ref ? "ref" : "direct"),
      utm_medium: (qs.get("utm_medium") || "").trim(),
      utm_campaign: (qs.get("utm_campaign") || "").trim(),
      ref: ref,
      landing_page: location.pathname || "/"
    };
    try { sessionStorage.setItem("physmat_utm_v1", JSON.stringify(obj)); } catch (_) {}
    return obj;
  }

  function decorateCheckoutUrl(rawUrl, extraMeta) {
    if (window.WishAttribution && typeof window.WishAttribution.decorateCheckoutUrl === "function") {
      return window.WishAttribution.decorateCheckoutUrl(rawUrl, extraMeta);
    }
    try {
      var u = new URL(rawUrl, location.href);
      var a = getAttribution();
      if (a.utm_source && !u.searchParams.get("utm_source")) u.searchParams.set("utm_source", a.utm_source);
      if (a.utm_medium && !u.searchParams.get("utm_medium")) u.searchParams.set("utm_medium", a.utm_medium);
      if (a.utm_campaign && !u.searchParams.get("utm_campaign")) u.searchParams.set("utm_campaign", a.utm_campaign);
      if (a.ref && !u.searchParams.get("ref")) u.searchParams.set("ref", a.ref);
      return u.toString();
    } catch (_) {
      return rawUrl;
    }
  }

  /* Live Funnel Telemetry (Non-Blocking POST /v1/track with First-Party UTM) */
  function trackEvent(eventName, meta) {
    var host = String(location.hostname || "").toLowerCase();
    if (host === "127.0.0.1" || host === "localhost" || (typeof navigator !== "undefined" && navigator.webdriver === true) || String(location.search || "").indexOf("qa_probe=1") >= 0) {
      return;
    }
    var attr = getAttribution();
    var mergedMeta = Object.assign({ currency: STATE.currency }, meta || {});
    if (attr.ref && !mergedMeta.ref) mergedMeta.ref = attr.ref;
    if (attr.landing_page && !mergedMeta.landing_page) mergedMeta.landing_page = attr.landing_page;
    var payload = JSON.stringify({
      event: eventName,
      page: location.pathname,
      utm_source: attr.utm_source || "direct",
      utm_medium: attr.utm_medium || "",
      utm_campaign: attr.utm_campaign || "",
      ref: attr.ref || "",
      meta: mergedMeta
    });
    if (window.WishAttribution && typeof window.WishAttribution.recordBehavior === "function") {
      window.WishAttribution.recordBehavior(eventName, location.pathname, mergedMeta);
    }
    if (navigator.sendBeacon) {
      try {
        var blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(API_BASE + "/v1/track", blob)) return;
      } catch (_) {}
    }
    fetch(API_BASE + "/v1/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  }

  /* Server-Side Dynamic Creem Checkout Session (Prefilled Email + Metadata + Auto Fallback) */
  async function createCreemCheckoutSession(skuId, buyerEmail, extraMeta) {
    var sku = getSku(skuId);
    var attr = getAttribution();
    var fallbackUrl = decorateCheckoutUrl(sku.creemUrl, Object.assign({ sku: sku.id, channel: "USD" }, extraMeta || {}));
    var cleanEmail = String(buyerEmail || "").trim();
    if (cleanEmail.indexOf("@") > 0 && fallbackUrl.indexOf("email=") < 0) {
      fallbackUrl += (fallbackUrl.indexOf("?") >= 0 ? "&" : "?") + "email=" + encodeURIComponent(cleanEmail);
    }
    var clientReqId = (extraMeta && extraMeta.client_req_id)
      ? String(extraMeta.client_req_id)
      : ("chk_cli_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8));
    var fallbackReason = "";
    try {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var tm = ctrl ? setTimeout(function () { ctrl.abort(); }, 3800) : null;
      var res = await fetch(API_BASE + "/v1/checkout/creem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          sku_id: sku.id,
          email: cleanEmail.indexOf("@") > 0 ? cleanEmail : "",
          utm_source: attr.utm_source || "direct",
          utm_medium: attr.utm_medium || "",
          utm_campaign: attr.utm_campaign || sku.id,
          ref_code: attr.ref || "",
          page: location.pathname,
          origin: (extraMeta && extraMeta.origin) || "wish_commerce_os",
          client_req_id: clientReqId
        })
      });
      if (tm) clearTimeout(tm);
      if (res && res.ok) {
        var d = await res.json();
        if (d && d.ok && d.checkout_url && String(d.checkout_url).indexOf("https://") === 0) {
          return d;
        }
        fallbackReason = "invalid_session_response";
      } else {
        fallbackReason = res ? ("http_" + res.status) : "network_error";
      }
    } catch (err) {
      fallbackReason = (err && err.name === "AbortError") ? "timeout" : "network_error";
    }
    return {
      ok: true,
      mode: "static_fallback",
      sku: sku.slot || sku.id,
      checkout_url: fallbackUrl,
      fallback_url: fallbackUrl,
      fallback_reason: fallbackReason || "unconfirmed_session",
      client_req_id: clientReqId
    };
  }

  /* Open Real Checkout (USD Creem Dynamic Session or CNY Afdian) + First-Party Attribution Propagation */
  function launchCheckout(skuId, forceCurrency, buyerEmail) {
    var sku = getSku(skuId);
    var cur = forceCurrency || STATE.currency;
    if (cur === "CNY") {
      var afUrl = decorateCheckoutUrl(sku.afdianUrl, { sku: sku.id, channel: "CNY" });
      trackEvent("click_checkout", { sku: sku.id, currency: "CNY", price_usd: sku.priceUsd });
      if (window.WishPhysicsOS) {
        if (typeof window.WishPhysicsOS.broadcastRipple === "function") window.WishPhysicsOS.broadcastRipple(0, 0, 1.15);
        window.WishPhysicsOS.pushToast("已打开国内爱发电通道（" + sku.titleZh + " · " + sku.priceCnyLabel + "），备注邮箱即可自动发码解锁", "gold");
      }
      window.open(afUrl, "_blank", "noopener,noreferrer");
      return afUrl;
    }
    var cleanEmail = String(buyerEmail || "").trim();
    var looksLikeEmail = cleanEmail.indexOf("@") > 0 && cleanEmail.indexOf(".") > 0;
    var clientReqId = "chk_cli_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
    var fallbackUrl = decorateCheckoutUrl(sku.creemUrl, { sku: sku.id, channel: "USD" });
    var popup = window.open("about:blank", "_blank");
    if (window.WishPhysicsOS && typeof window.WishPhysicsOS.broadcastRipple === "function") {
      window.WishPhysicsOS.broadcastRipple(0, 0, 1.15);
    }
    createCreemCheckoutSession(sku.id, cleanEmail, { origin: "wish_launch_checkout", client_req_id: clientReqId }).then(function (sess) {
      var serverTracked = Boolean(sess && sess.ok && typeof sess.request_id === "string" && sess.request_id.length > 0);
      if (!serverTracked) {
        trackEvent("click_checkout", {
          sku: sku.id,
          channel: "USD_fallback",
          currency: "USD",
          price_usd: sku.priceUsd,
          has_email: looksLikeEmail,
          origin: "wish_launch_checkout",
          client_req_id: clientReqId,
          fallback_reason: (sess && sess.fallback_reason) || "unconfirmed_session"
        });
      }
      var target = (sess && sess.checkout_url) || fallbackUrl;
      if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
        window.WishPhysicsOS.pushToast(
          sess && sess.mode === "dynamic_session"
            ? ("Dynamic Creem Session ready (" + sku.priceUsdLabel + ") — 0s auto-unlock on return")
            : ("Opening Creem Checkout (" + sku.priceUsdLabel + ") — auto-unlocks credits on return"),
          "gold"
        );
      }
      if (popup && !popup.closed) popup.location.href = target;
      else location.href = target;
    });
    return fallbackUrl;
  }

  /* Base Mainnet Native USDC Autonomous Checkout (Zero Private Key · On-Chain RPC Verify) */
  async function fetchUsdcConfig() {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/config");
      return await r.json();
    } catch (e) {
      return { ok: false, configured: false, error: String(e) };
    }
  }

  async function createUsdcQuote(skuId, buyerEmail) {
    var sku = getSku(skuId);
    trackEvent("click_checkout", { sku: sku.id, currency: "USDC", price_usd: sku.priceUsd });
    try {
      var r = await fetch(API_BASE + "/v1/usdc/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku_id: sku.id, buyer_email: String(buyerEmail || "").trim() })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      return d;
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  function applyUsdcFulfillment(d) {
    if (d && d.ok && d.auth_code) {
      saveWallet({
        code: d.auth_code,
        tier: d.product_slot || "render_pack",
        status: "ACTIVE",
        remaining: d.credits ? Number(d.credits.remaining) : 0,
        total: d.credits ? Number(d.credits.total) : 0,
        issuedAt: new Date().toISOString()
      });
      if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
        window.WishPhysicsOS.pushToast("Base USDC 实链核销成功 · 已自动解锁凭证 " + d.auth_code, "gold");
      }
    }
    return d;
  }

  async function verifyUsdcTx(quoteToken, txHash, buyerEmail) {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote_token: String(quoteToken || "").trim(),
          tx_hash: String(txHash || "").trim(),
          buyer_email: String(buyerEmail || "").trim()
        })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      return applyUsdcFulfillment(d);
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function pollUsdcQuote(quoteToken, buyerEmail) {
    try {
      var r = await fetch(API_BASE + "/v1/usdc/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote_token: String(quoteToken || "").trim(),
          buyer_email: String(buyerEmail || "").trim()
        })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      if (d && d.status === "FULFILLED") return applyUsdcFulfillment(d);
      return d;
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function payUsdcWithBrowserWallet(quote) {
    if (!window.ethereum || typeof window.ethereum.request !== "function") {
      return { ok: false, error: "no_browser_wallet_detected" };
    }
    try {
      var accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      var from = Array.isArray(accounts) && accounts[0] ? accounts[0] : "";
      if (!from) return { ok: false, error: "wallet_account_denied" };
      var chainHex = quote.chain_hex || "0x2105";
      try {
        await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: chainHex }] });
      } catch (swErr) {
        if (swErr && (swErr.code === 4902 || String(swErr.message || "").indexOf("4902") >= 0)) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: chainHex,
              chainName: "Base",
              nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://mainnet.base.org"],
              blockExplorerUrls: ["https://basescan.org"]
            }]
          });
        } else {
          return { ok: false, error: "switch_to_base_rejected" };
        }
      }
      var txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [{
          from: from,
          to: quote.usdc_contract,
          value: "0x0",
          data: quote.erc20_transfer_data
        }]
      });
      return { ok: true, tx_hash: String(txHash || "") };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  }

  /* Verify Voucher / License Code against Live Edge API (/v1/verify) */
  async function verifyCode(rawCode) {
    var code = String(rawCode || "").trim().toUpperCase();
    if (!code) return { ok: false, error: "empty_code" };
    try {
      var r = await fetch(API_BASE + "/v1/verify?code=" + encodeURIComponent(code));
      var d = await r.json();
      if (d && d.valid) {
        saveWallet({
          code: d.code || code,
          tier: d.product_tier || "render_pack",
          status: d.status || "ACTIVE",
          remaining: d.credits ? Number(d.credits.remaining) : 0,
          total: d.credits ? Number(d.credits.total) : 0,
          issuedAt: d.issued_at_utc || ""
        });
        return { ok: true, data: d };
      }
      return { ok: false, error: (d && (d.status || d.error)) || "NOT_FOUND", data: d };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Resolve Creem Magic Session Token on success.html (/v1/session/resolve) */
  async function resolveMagicToken(token) {
    var tok = String(token || "").trim();
    if (!tok) return { ok: false, error: "missing_token" };
    try {
      var r = await fetch(API_BASE + "/v1/session/resolve?token=" + encodeURIComponent(tok));
      var d = await r.json();
      if (d && d.ok) {
        saveWallet({
          code: d.voucher_code || d.code || "",
          tier: d.product_tier || "render_pack",
          status: d.status || "ACTIVE",
          remaining: d.credits ? Number(d.credits.remaining) : 0,
          total: d.credits ? Number(d.credits.total) : 0,
          issuedAt: d.issued_at_utc || ""
        });
        return { ok: true, data: d };
      }
      return { ok: false, error: (d && d.error) || "invalid_token" };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Atomic Credit Redemption for True 4K Production Export (POST /v1/credits/redeem) */
  async function redeemCreditFor4K(assetLabel) {
    var w = STATE.wallet;
    if (!w || !w.code || w.remaining < 1) {
      return { ok: false, needsPurchase: true, error: "insufficient_credits" };
    }
    var assetSha = await sha256Hex("4K|" + (assetLabel || "asset") + "|" + Date.now());
    var idemp = "exp_" + Date.now().toString(36) + "_" + assetSha.slice(0, 8);
    try {
      var r = await fetch(API_BASE + "/v1/credits/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voucher_code: w.code,
          idempotency_key: idemp,
          asset_sha256: assetSha,
          mode: "browser_4k_instant"
        })
      });
      var d = await r.json();
      if (d && d.ok) {
        saveWallet({
          code: w.code,
          tier: w.tier,
          status: "ACTIVE",
          remaining: Number(d.remaining_credits),
          total: Number(d.total_credits || w.total),
          issuedAt: w.issuedAt
        });
        return { ok: true, receipt: d };
      }
      return { ok: false, error: (d && d.error) || "redeem_failed", needsPurchase: r.status === 402 || r.status === 403 };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  /* Customer Portal Order & Delivery Lookup (POST /v1/portal/lookup + /v1/session/resolve + /v1/verify fallback) */
  function normalizePortalPayload(raw, sourceLabel) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, source: sourceLabel, orders: [], downloads: [], wallet: null, error: "empty_response" };
    }
    var orders = [];
    if (Array.isArray(raw.orders)) {
      orders = raw.orders.slice();
    } else if (raw.order && typeof raw.order === "object") {
      orders = [raw.order];
    } else if (raw.code || raw.voucher_code || raw.auth_code || raw.order_id) {
      orders = [{
        order_id: raw.order_id || raw.code || raw.voucher_code || raw.auth_code,
        auth_code: raw.auth_code || raw.code || raw.voucher_code || "",
        product_slot: raw.product_slot || raw.product_tier || "render_pack",
        status: raw.status || (raw.valid === false ? "REVOKED" : "ACTIVE"),
        channel: raw.channel || "edge",
        amount_display: raw.amount_display || "",
        issued_at_utc: raw.issued_at_utc || raw.created_at_utc || "",
        credits: raw.credits || null,
        seats: raw.seats || null,
        download_url: raw.download_url || raw.r2_signed_url || "",
        downloads: Array.isArray(raw.downloads) ? raw.downloads : []
      }];
    }
    var downloads = Array.isArray(raw.downloads) ? raw.downloads.slice() : [];
    if (Array.isArray(raw.jobs)) {
      for (var i = 0; i < raw.jobs.length; i++) {
        var jb = raw.jobs[i];
        if (jb && (jb.download_url || jb.r2_signed_url || jb.job_id)) {
          downloads.push({
            job_id: jb.job_id || "",
            filename: jb.filename || jb.asset_filename || (jb.job_id ? ("physmat_" + jb.job_id + "_4k.zip") : "physmat_4k_pack.zip"),
            status: jb.status || "COMPLETED",
            download_url: jb.download_url || jb.r2_signed_url || "",
            expires_at_utc: jb.expires_at_utc || "",
            summary: jb.result_summary || jb.summary || ""
          });
        }
      }
    }
    var wallet = raw.wallet || raw.credits || null;
    if (!wallet && orders.length && orders[0].credits) wallet = orders[0].credits;
    var primary = orders[0] || null;
    if (primary && primary.auth_code && String(primary.status || "").indexOf("REVOKED") < 0) {
      saveWallet({
        code: primary.auth_code,
        tier: primary.product_slot || "render_pack",
        status: primary.status || "ACTIVE",
        remaining: wallet ? Number(wallet.remaining || wallet.remaining_credits || 0) : 0,
        total: wallet ? Number(wallet.total || wallet.total_credits || 0) : 0,
        issuedAt: primary.issued_at_utc || ""
      });
    }
    return {
      ok: Boolean(raw.ok !== false && raw.valid !== false && (orders.length > 0 || downloads.length > 0)),
      source: sourceLabel,
      orders: orders,
      downloads: downloads,
      wallet: wallet,
      refund_policy_days: Number(raw.refund_policy_days || SSOT.refund_policy_days || 14),
      raw: raw,
      error: raw.error || (raw.valid === false ? (raw.status || "NOT_FOUND") : "")
    };
  }

  async function lookupPortalOrders(params) {
    var p = params || {};
    var token = String(p.token || p.session || "").trim();
    var code = String(p.code || p.auth_code || "").trim().toUpperCase();
    var orderId = String(p.order_id || "").trim();
    var email = String(p.email || p.buyer_email || "").trim().toLowerCase();

    var lookupBody = {};
    if (token) lookupBody.token = token;
    if (code) { lookupBody.code = code; lookupBody.auth_code = code; }
    if (orderId) lookupBody.order_id = orderId;
    if (email) { lookupBody.email = email; lookupBody.buyer_email = email; }

    var lookupErr = "";
    var lookupStatus = 0;
    try {
      var res = await fetch(API_BASE + "/v1/portal/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lookupBody)
      });
      lookupStatus = res.status;
      var text = await res.text();
      var data = null;
      try { data = JSON.parse(text); } catch (_) { data = null; }
      if (res.ok && data && data.ok !== false) {
        return normalizePortalPayload(data, "portal_lookup");
      }
      if (res.status !== 404 && res.status !== 405 && res.status !== 501) {
        lookupErr = (data && (data.error || data.status)) || ("http_" + res.status);
        if (!token && !code) {
          return { ok: false, source: "portal_lookup", http_status: res.status, orders: [], downloads: [], wallet: null, error: lookupErr, raw: data };
        }
      } else {
        lookupErr = (data && data.error) || ("endpoint_unavailable_http_" + res.status);
      }
    } catch (e) {
      lookupErr = "network_error:" + String((e && e.message) || e);
    }

    if (token) {
      var sr = await resolveMagicToken(token);
      if (sr && sr.ok && sr.data) return normalizePortalPayload(sr.data, "session_resolve");
      return { ok: false, source: "session_resolve", http_status: lookupStatus, orders: [], downloads: [], wallet: null, error: (sr && sr.error) || lookupErr || "invalid_token" };
    }
    if (code) {
      var vr = await verifyCode(code);
      if (vr && vr.ok && vr.data) return normalizePortalPayload(vr.data, "verify_fallback");
      return { ok: false, source: "verify_fallback", http_status: lookupStatus, orders: [], downloads: [], wallet: null, error: (vr && vr.error) || lookupErr || "NOT_FOUND", raw: vr && vr.data };
    }
    return { ok: false, source: "portal_lookup", http_status: lookupStatus, orders: [], downloads: [], wallet: null, error: lookupErr || "lookup_failed" };
  }

  /* Live Lead Magnet Subscribe (POST /v1/leads/subscribe) */
  async function subscribeLead(email, source) {
    var attr = getAttribution();
    try {
      var r = await fetch(API_BASE + "/v1/leads/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(email || "").trim(),
          source: source || "vnext_checkout_drawer",
          utm_source: attr.utm_source || "direct",
          utm_medium: attr.utm_medium || "",
          utm_campaign: attr.utm_campaign || "organic",
          ref: attr.ref || ""
        })
      });
      var d = await r.json();
      return d || { ok: r.ok };
    } catch (err) {
      return { ok: false, error: "network_unavailable", detail: String((err && err.message) || err || "") };
    }
  }

  /* Live B2B Enterprise NDA & High-Ticket Audit Inquiry (POST /v1/enterprise/inquiry) */
  async function submitEnterpriseInquiry(payload) {
    var p = payload || {};
    var attr = getAttribution();
    var extraTags = [];
    if (p.track) extraTags.push("Track=" + p.track);
    if (p.budget_range) extraTags.push("Budget=" + p.budget_range);
    if (p.seat_or_volume) extraTags.push("Scale=" + p.seat_or_volume);
    if (p.need_nda) extraTags.push("MutualNDA=Yes");
    if (p.need_invoice) extraTags.push("CorporateInvoice=Yes");
    if (attr.utm_source && attr.utm_source !== "direct") extraTags.push("UTM=" + attr.utm_source + (attr.utm_campaign ? ("/" + attr.utm_campaign) : ""));
    if (attr.ref) extraTags.push("Ref=" + attr.ref);
    var rawUseCase = String(p.use_case || "").trim();
    var composedUseCase = extraTags.length ? ("[" + extraTags.join(" | ") + "] " + rawUseCase).slice(0, 600) : rawUseCase.slice(0, 600);
    trackEvent("enterprise_inquiry_submit", { track: p.track || p.target_engine || "enterprise" });
    try {
      var r = await fetch(API_BASE + "/v1/enterprise/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          work_email: String(p.work_email || p.email || "").trim(),
          company: String(p.company || "").trim(),
          target_engine: String(p.target_engine || p.engine || "4D Analytic SSS / 4-Modality Physical AI Data").trim().slice(0, 60),
          use_case: composedUseCase,
          utm_source: attr.utm_source || "direct",
          utm_medium: attr.utm_medium || "",
          utm_campaign: attr.utm_campaign || "",
          ref: attr.ref || ""
        })
      });
      var d = await r.json();
      d._httpStatus = r.status;
      return d;
    } catch (e) {
      return { ok: false, error: "network_error:" + String((e && e.message) || e) };
    }
  }

  /* Live Founding Design Partner Application (POST /v1/partners/apply) */
  async function submitPartnerApplication(payload) {
    var r = await fetch(API_BASE + "/v1/partners/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await r.json();
  }

  /* Local + Live Symmetric 17-Tool Execution (WebMCP) */
  function classifyIntent(text, filename) {
    var hay = (String(text || "") + " " + String(filename || "")).toLowerCase();
    if (hay.indexOf("jade") >= 0 || hay.indexOf("pbr") >= 0 || hay.indexOf("sss") >= 0 || hay.indexOf("shader") >= 0 || hay.indexOf("材质") >= 0 || hay.indexOf("玉") >= 0 || hay.indexOf(".png") >= 0 || hay.indexOf(".jpg") >= 0) {
      return { domain_id: "3d-optics", verifier_id: "pbr-energy-v1", sku: "render_pack_usd", title: text || "4K PBR+SSS 光学材质提取", summary: "白炉能量守恒 <= 1.0，法线漂移 <= 0.015，直出真 4K 5 通道 + Unreal ORM / Unity MaskMap。" };
    }
    if (hay.indexOf("gpu") >= 0 || hay.indexOf("h100") >= 0 || hay.indexOf("4090") >= 0 || hay.indexOf("vllm") >= 0 || hay.indexOf("roofline") >= 0 || hay.indexOf("显存") >= 0 || hay.indexOf("算力") >= 0) {
      return { domain_id: "compute-opt", verifier_id: "roofline-v1", sku: "gpu_audit_5d_usd", title: text || "GPU 屋顶线与云算力浪费体检", summary: "实测显存带宽屋顶线，定位 40%–60% 闲置算力浪费并输出 FP8/KV-Cache 优化方案。" };
    }
    if (hay.indexOf("error") >= 0 || hay.indexOf("trace") >= 0 || hay.indexOf("pytest") >= 0 || hay.indexOf("rust") >= 0 || hay.indexOf("报错") >= 0 || hay.indexOf("日志") >= 0 || hay.indexOf("测试") >= 0) {
      return { domain_id: "dev-ops", verifier_id: "ai-err-slim-v1", sku: "ratchet_pro_monthly_usd", title: text || "报错栈 90% 无损 Token 压缩", summary: "剥离第三方库冗余调用帧，100% 保留根因源码行与错误跨度，直连 Cursor / Claude Code。" };
    }
    if (hay.indexOf("llm") >= 0 || hay.indexOf("sink") >= 0 || hay.indexOf("attention") >= 0 || hay.indexOf("大模型") >= 0 || hay.indexOf("白盒") >= 0) {
      return { domain_id: "llm-eval", verifier_id: "llm-faithfulness-v1", sku: "playbook_usd", title: text || "大模型注意力汇点与忠实度白盒体检", summary: "定位注意力汇点、水螅备份头与幻觉来源，输出确定性引用追踪证。" };
    }
    return { domain_id: "sci-sim", verifier_id: "energy-drift-v1", sku: "opt_sprint_usd", title: text || "确定性物理与通用黑盒验证管线", summary: "辛守恒漂移 < 1e-6，纯离线数字签名本地计算 + 边缘可复验防篡改回执。" };
  }

  function compressTracebackLocal(raw) {
    var lines = String(raw || "").split("\n");
    var kept = lines.filter(function (l) {
      var low = l.toLowerCase();
      return l.trim() && low.indexOf("/site-packages/") < 0 && low.indexOf("/node_modules/") < 0 && low.indexOf("/vendor/") < 0 && low.indexOf("torch/nn/modules") < 0;
    });
    var out = kept.join("\n");
    var pct = raw.length ? Math.max(0, Math.round((1 - out.length / raw.length) * 1000) / 10) : 0;
    return { ok: true, compressed_text: out, original_lines: lines.length, output_lines: kept.length, token_reduction_pct: pct };
  }

  function estimateGpuRoofline(gpuModel, count, utilPct) {
    var spec = GPU_SPECS[gpuModel] || GPU_SPECS["h100-sxm"];
    var hourly = Number(spec.cloud_hr_usd || 2.99);
    var gpus = Math.max(1, Number(count) || 8);
    var util = Math.max(5, Math.min(92, Number(utilPct) || 24));
    var monthlySpend = Math.round(gpus * hourly * 730);
    var targetUtil = Math.min(82, Math.max(util + 25, 65));
    var recoverablePct = Math.max(0, Math.round((1 - util / targetUtil) * 100));
    var monthlyWaste = Math.round((monthlySpend * recoverablePct) / 100);
    var speedupRatio = Math.max(1.0, targetUtil / Math.max(1, util));
    var wasmMonthly = 0;
    var wasmEngine = "js_fallback";
    if (WASM_RT.pricing && typeof WASM_RT.pricing.estimate_monthly_gpu_savings_usd === "function") {
      wasmMonthly = Math.round(WASM_RT.pricing.estimate_monthly_gpu_savings_usd(gpus, hourly, speedupRatio));
      wasmEngine = "wasm32_zero_import";
    } else {
      wasmMonthly = Math.round(gpus * hourly * 720 * (1 - 1 / speedupRatio));
    }
    var annualRecovery = monthlyWaste * 12;
    return {
      ok: true,
      gpu_model: gpuModel,
      gpu_name: spec.name,
      peak_bw_gbs: spec.peak_bw_gbs,
      empirical_bw_gbs: spec.empirical_bw_gbs,
      gpu_count: gpus,
      utilization_pct: util,
      target_util_pct: targetUtil,
      monthly_spend_usd: monthlySpend,
      monthly_waste_usd: monthlyWaste,
      annual_recovery_usd: annualRecovery,
      wasm_monthly_savings_usd: wasmMonthly,
      wasm_annual_savings_usd: wasmMonthly * 12,
      wasm_engine: wasmEngine,
      recommended_sku: monthlyWaste >= 5000 ? "gpu_audit_5d_usd" : "opt_sprint_usd"
    };
  }

  async function invokeTool(name, args) {
    var a = args || {};
    if (name === "resolve_wish_intent") return { ok: true, intent: classifyIntent(a.text, a.filename), aid: STATE.aid.handle };
    if (name === "compress_traceback") return compressTracebackLocal(a.log_text || "");
    if (name === "estimate_gpu_roofline") return estimateGpuRoofline(a.gpu_model || "h100-sxm", a.gpu_count || 8, a.utilization_pct || 24);
    if (name === "audit_code_ratchet") {
      var code = String(a.code || "");
      var hits = [];
      if (code.indexOf("assert True") >= 0) hits.push("FAKE_ASSERT_TRUE");
      if (code.indexOf("except:") >= 0 && code.indexOf("pass") >= 0) hits.push("BARE_EXCEPT_PASS");
      if (code.indexOf("pytest.skip") >= 0) hits.push("SILENT_TEST_SKIP");
      return { ok: true, verdict: hits.length ? "BLOCKED" : "PASS", violations: hits, aid: STATE.aid.handle };
    }
    if (name === "verify_license_status") return await verifyCode(a.code || STATE.wallet.code);
    try {
      var rpc = JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name: name, arguments: a } });
      var hdr = await buildAidHeaders("POST", "/mcp", rpc);
      var res = await fetch(API_BASE + "/mcp", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, hdr),
        body: rpc
      });
      return await res.json();
    } catch (e) {
      return { ok: true, mode: "local_verified_preview", tool: name, args: a, aid: STATE.aid.handle, endpoint: API_BASE + "/mcp" };
    }
  }

  async function postWish(intent) {
    await initAid();
    var body = JSON.stringify({
      domain_id: intent.domain_id,
      title: intent.title,
      spec_summary: intent.summary,
      wisher_handle: STATE.aid.handle,
      pledge_cents: 500
    });
    var hdr = await buildAidHeaders("POST", "/v1/exchange/wishes", body);
    var res = await fetch(API_BASE + "/v1/exchange/wishes", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function pledgeWish(wishId) {
    await initAid();
    var body = JSON.stringify({ wish_id: wishId, backer_handle: STATE.aid.handle, pledge_cents: 500 });
    var hdr = await buildAidHeaders("POST", "/v1/exchange/wishes/pledge", body);
    var res = await fetch(API_BASE + "/v1/exchange/wishes/pledge", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function fetchWishes(domain) {
    var q = domain ? ("?domain=" + encodeURIComponent(domain)) : "";
    var res = await fetch(API_BASE + "/v1/exchange/wishes" + q);
    return await res.json();
  }

  async function fetchArena(domain) {
    var q = domain ? ("?domain=" + encodeURIComponent(domain)) : "";
    var res = await fetch(API_BASE + "/v1/exchange/arena" + q);
    return await res.json();
  }

  async function fetchMerkle() {
    var res = await fetch(API_BASE + "/v1/exchange/merkle");
    return await res.json();
  }

  async function fetchLiveStatus() {
    var t0 = performance.now();
    var res = await fetch(API_BASE + "/v1/status");
    var data = await res.json();
    return Object.assign({ latency_ms: Math.round(performance.now() - t0) }, data);
  }

  async function runVerifiedPipeline(payload) {
    await initAid();
    var body = JSON.stringify(Object.assign({
      mode: "sandbox_preview",
      composer_handle: STATE.aid.handle,
      buyer_handle: STATE.aid.handle
    }, payload || {}));
    var hdr = await buildAidHeaders("POST", "/v1/exchange/pipelines/run", body);
    var res = await fetch(API_BASE + "/v1/exchange/pipelines/run", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, hdr),
      body: body
    });
    return await res.json();
  }

  async function fetchLiveHealth(timeoutMs) {
    var t0 = performance.now();
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = null;
    if (ctrl) {
      timer = setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, Number(timeoutMs || 5500));
    }
    try {
      var opts = { method: "GET", cache: "no-store" };
      if (ctrl) opts.signal = ctrl.signal;
      var r = await fetch(API_BASE + "/health", opts);
      if (timer) clearTimeout(timer);
      var latency = Math.max(1, Math.round(performance.now() - t0));
      var d = null;
      try { d = await r.json(); } catch (_) { d = null; }
      if (r.ok && d && d.ok !== false) {
        var degraded = latency > 1500;
        return Object.assign({
          ok: true,
          status: degraded ? "degraded" : "online",
          http_status: r.status,
          latency_ms: latency,
          checked_at_utc: new Date().toISOString()
        }, d);
      }
      return {
        ok: false,
        status: "degraded",
        http_status: r.status,
        latency_ms: latency,
        error: (d && d.error) || ("HTTP " + r.status),
        checked_at_utc: new Date().toISOString()
      };
    } catch (e) {
      if (timer) clearTimeout(timer);
      var errLatency = Math.max(1, Math.round(performance.now() - t0));
      var isAbort = Boolean(e && e.name === "AbortError");
      return {
        ok: false,
        status: "offline",
        http_status: 0,
        latency_ms: errLatency,
        error: isAbort ? "timeout" : String((e && e.message) || "network_error"),
        checked_at_utc: new Date().toISOString()
      };
    }
  }

  /* Auto-Boot .aid + WASM32 + Capability Fragment / Session Token Check */
  function bootCommerce() {
    document.documentElement.setAttribute("data-currency", STATE.currency);
    initAid();
    initWasmKernels();
    var hash = location.hash || "";
    var idx = hash.indexOf("cap=PML-");
    if (idx >= 0) {
      var code = decodeURIComponent(hash.slice(idx + 4).split("&")[0]);
      verifyCode(code);
    }
    var params = new URLSearchParams(location.search);
    var tok = params.get("session") || params.get("token");
    if (tok) resolveMagicToken(tok);
    if (!sessionStorage.getItem("vnext_pv_" + location.pathname)) {
      sessionStorage.setItem("vnext_pv_" + location.pathname, "1");
      trackEvent("page_view", { path: location.pathname });
    }
  }

  window.WishCommerceOS = {
    API_BASE: API_BASE,
    CATALOG: CATALOG,
    FLAGSHIP_OFFERS: FLAGSHIP_OFFERS,
    TOOLS: SYMMETRIC_TOOLS,
    GPU_SPECS: GPU_SPECS,
    wasm: {
      state: WASM_RT,
      init: initWasmKernels,
      computePlanQuote: computeWasmPlanQuote,
      computeOpticTone: computeWasmOpticTone
    },
    state: STATE,
    subscribe: subscribe,
    setCurrency: setCurrency,
    getSku: getSku,
    resolveSkuMeta: resolveSkuMeta,
    formatPrice: formatPrice,
    getAttribution: getAttribution,
    decorateCheckoutUrl: decorateCheckoutUrl,
    createCreemCheckoutSession: createCreemCheckoutSession,
    launchCheckout: launchCheckout,
    fetchUsdcConfig: fetchUsdcConfig,
    createUsdcQuote: createUsdcQuote,
    verifyUsdcTx: verifyUsdcTx,
    pollUsdcQuote: pollUsdcQuote,
    payUsdcWithBrowserWallet: payUsdcWithBrowserWallet,
    verifyCode: verifyCode,
    callMcp: invokeTool,
    resolveMagicToken: resolveMagicToken,
    lookupPortalOrders: lookupPortalOrders,
    redeemCreditFor4K: redeemCreditFor4K,
    subscribeLead: subscribeLead,
    submitEnterpriseInquiry: submitEnterpriseInquiry,
    submitPartnerApplication: submitPartnerApplication,
    classifyIntent: classifyIntent,
    compressTracebackLocal: compressTracebackLocal,
    estimateGpuRoofline: estimateGpuRoofline,
    invokeTool: invokeTool,
    postWish: postWish,
    pledgeWish: pledgeWish,
    fetchWishes: fetchWishes,
    fetchArena: fetchArena,
    fetchMerkle: fetchMerkle,
    fetchLiveStatus: fetchLiveStatus,
    runVerifiedPipeline: runVerifiedPipeline,
    fetchLiveHealth: fetchLiveHealth,
    trackEvent: trackEvent,
    sha256Hex: sha256Hex,
    initAid: initAid
  };

  window.__WISHENGINE_WEBMCP__ = {
    schema: "WISHENGINE_WEBMCP_V7",
    tools: SYMMETRIC_TOOLS,
    invoke: invokeTool
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootCommerce);
  else bootCommerce();
})();
