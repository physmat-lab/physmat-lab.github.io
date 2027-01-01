/**
 * Kova PDF — Lightweight Browser-Adaptive i18n Engine (U15: en / zh-CN)
 * Detects localStorage('kova_lang') || navigator.language; switches seamlessly without page reload.
 */
const STORAGE_KEY = "kova_lang";

export function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;
  } catch (_) {}
  const nav = String(
    (typeof navigator !== "undefined" && (navigator.language || (navigator.languages && navigator.languages[0]))) || "en"
  ).toLowerCase();
  return nav.startsWith("zh") ? "zh" : "en";
}

let currentLang = detectLang();

export function getLang() { return currentLang; }
export function isZh() { return currentLang === "zh"; }

export function setLang(lang) {
  currentLang = lang === "zh" ? "zh" : "en";
  try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
  applyDocumentMeta();
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === "zh" ? "en" : "zh");
}

const ROUTE_META_ZH = {
  home: { title: "Kova PDF — 17 款专业 PDF 工具，100% 在本机运行", desc: "在本地完成 PDF 合并、拆分、压缩、转 Word/Excel、合同对比、离线 OCR、AES-256 加密、编辑、签名、永久密文涂黑与合规预检。全程 0 字节上传。" },
  "merge-pdf": { title: "本地合并 PDF — 零云端上传 | Kova PDF", desc: "直接在本机按精确页序合并多个 PDF，不上传任何文件。" },
  "split-pdf": { title: "本地拆分 PDF 与页面提取 | Kova PDF", desc: "带实时缩略图，离线按页码范围提取所需 PDF 页面。" },
  "compress-pdf": { title: "本地压缩 PDF — 无损与 150 DPI 预设 | Kova PDF", desc: "直接在本机显著压缩扫描件与图文 PDF，最高瘦身 92%，0 字节上传。" },
  "pdf-to-word": { title: "PDF 转 Word (.docx) — 100% 本地转换 | Kova PDF", desc: "在浏览器内直接把 PDF 重建为可编辑的 Microsoft Word (.docx) 文档。" },
  "pdf-to-excel": { title: "PDF 转 Excel (.xlsx) 与 CSV 表格提取 — 100% 本地 | Kova PDF", desc: "本地提取 PDF 账单与报表行列结构，生成标准 .xlsx 工作簿与 .csv 文件。" },
  "protect-pdf": { title: "PDF AES-256 加密与解密 — 离线保护 | Kova PDF", desc: "使用原生 AES-256 密码锁定机密 PDF，或输入密码离线解除限制。" },
  "edit-pdf": { title: "本地编辑与批注 PDF | Kova PDF", desc: "无需注册或上传，直接在 PDF 页面叠加矢量批注与高亮标注。" },
  "sign-pdf": { title: "本地手写签名 PDF — 隐私手写板 | Kova PDF", desc: "本机手绘透明签名并嵌入任意 PDF 页面，零第三方签章服务器。" },
  "rotate-pdf": { title: "本地旋转与删除 PDF 页面 | Kova PDF", desc: "无损旋转 90°/180°/270° 并剔除空白页或多余页面。" },
  "images-to-pdf": { title: "JPG / PNG 图片转 PDF — 100% 本地 | Kova PDF", desc: "将本地照片、票据与图表等比例排入标准 A4 PDF 页面。" },
  "pdf-to-jpg": { title: "PDF 转高分辨率 PNG / JPG 图片 | Kova PDF", desc: "离线以 150–300 DPI 将 PDF 逐页渲染为高清图片。" },
  "watermark-pdf": { title: "本地添加 PDF 水印 | Kova PDF", desc: "一键为全文档斜向叠加矢量“机密”或“草稿”水印。" },
  "page-numbers": { title: "PDF 页码与法律 Bates 编号 | Kova PDF", desc: "离线批量加盖标准页码或律所取证连续 Bates 编号。" },
  "compare-pdf": { title: "PDF 合同条款逐行比对 — 本地 Diff | Kova PDF", desc: "在本地逐行比对两版 PDF 修订差异，生成 SHA-256 摘要与可导出红线报告。" },
  "ocr-pdf": { title: "离线扫描件清理与可检索 PDF 文字层 | Kova PDF", desc: "本地识别扫描页、提亮锐化底色并写入可检索文字层，绝不上传云端 OCR。" },
  "redact-pdf": { title: "不可逆像素烧录密文涂黑 (FRCP 5.2 / FOIA) | Kova PDF", desc: "将敏感区域彻底烧录为无文字层扁平 PDF 并附 SHA-256 验真，数学级不可还原。" },
  "preflight-pdf": { title: "PDF/UA-1 无障碍与 PDF/X-4 印刷出血预检 | Kova PDF", desc: "本地二进制结构审计，核查 ADA 无障碍标签与商业印刷出血框。" },
  pricing: { title: "定价方案 — 免费版、$39/年专业版与团队通行证 | Kova PDF", desc: "本地优先免去云端服务器成本，透明实惠的年费与离线密钥授权。" },
  security: { title: "可验证的零上传本地安全架构 | Kova PDF", desc: "可在浏览器开发者工具中现场核实：Kova PDF 全程 0 字节外发。" },
};

const ROUTE_META_EN = {};

export function registerEnMeta(routeId) {
  if (!ROUTE_META_EN[routeId] && typeof document !== "undefined") {
    const descEl = document.querySelector('meta[name="description"]');
    ROUTE_META_EN[routeId] = { title: document.title, desc: descEl ? descEl.getAttribute("content") || "" : "" };
  }
}

export function applyDocumentMeta(routeId) {
  if (typeof document === "undefined") return;
  const r = routeId || document.documentElement.dataset.route || "home";
  registerEnMeta(r);
  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
  const meta = currentLang === "zh" ? ROUTE_META_ZH[r] : ROUTE_META_EN[r];
  if (meta) {
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && meta.desc) descEl.setAttribute("content", meta.desc);
  }
}

export const TOOLS_ZH = {
  "merge-pdf": {
    name: "合并 PDF",
    short: "按精确页序合并多份 PDF 文档。",
    steps: [
      ["1. 添加两份及以上 PDF", "从本机或手机「文件」App 选取 PDF，或一键载入双文档内置示例，全程不离本机。"],
      ["2. 调整合并先后顺序", "使用文件队列中的上移/移除按钮，精准编排合同正文、发票与附件顺序。"],
      ["3. 合并并下载成品", "在本机内存中无损封装为单份 PDF，完整保留可选中文字与原始版面几何。"],
    ],
  },
  "split-pdf": {
    name: "拆分 PDF",
    short: "按精确页码范围提取独立 PDF。",
    steps: [
      ["1. 打开源 PDF 文档", "本地载入多页文档并实时预览每页缩略图，零云端等待。"],
      ["2. 输入目标页码范围", "输入诸如 1-2, 4 等页码区间或单页编号，仅抽取所需页面。"],
      ["3. 导出清晰子文档", "直接拷贝原始页面对象生成新 PDF，不重压缩文字也不损失清晰度。"],
    ],
  },
  "compress-pdf": {
    name: "压缩 PDF",
    short: "无损瘦身或按 DPI 档位大幅压缩体积。",
    steps: [
      ["1. 选取待压缩 PDF", "直接在设备上打开扫描件或图文报告，无需排队上传云端。"],
      ["2. 选择压缩画质档位", "“保留原始矢量文字”仅清除冗余元数据；150/110 DPI 档位可大幅压缩嵌入图片。"],
      ["3. 保证输出绝不变大", "引擎自动比对输出与原文件体积，确保下载的压缩件一定更轻巧。"],
    ],
  },
  "pdf-to-word": {
    name: "PDF 转 Word",
    short: "将 PDF 转为可编辑的 .docx 文档。",
    steps: [
      ["1. 本地解析 PDF 版面", "在浏览器内存中读取文本行、标题层级与物理排印坐标。"],
      ["2. 重建可编辑段落流", "离线将行块重组为流畅的标题与正文段落，零数据外传。"],
      ["3. 下载标准 .docx", "输出真正符合 OOXML 规范的 Microsoft Word 文件，兼容 Word、WPS 与 LibreOffice。"],
    ],
  },
  "pdf-to-excel": {
    name: "PDF 转 Excel / CSV",
    short: "提取报表为标准 .xlsx 工作簿与 CSV。",
    steps: [
      ["1. 打开账单或财务报表", "在本地安全读取多行明细表、发票或对账单。"],
      ["2. 精准聚类行列坐标", "根据文本 X/Y 物理坐标确定性还原表格单元格与数值字段。"],
      ["3. 双轨导出 .xlsx 与 .csv", "同步生成有效 Excel .xlsx 工作簿与标准 RFC .csv 文件。"],
    ],
  },
  "protect-pdf": {
    name: "加密与解密 PDF",
    short: "使用 AES-256 加密或凭密码离线解锁。",
    steps: [
      ["1. 选取机密 PDF", "合同、薪酬单与税务文件全程留在本机，不经过任何第三方服务器。"],
      ["2. 选择加密或解锁模式", "设置打开密码并启用 AES-256 保护，或输入已有密码导出解锁副本。"],
      ["3. 导出受保护文档", "纯客户端完成标准 PDF AES-256 加密封装，零密钥泄露面。"],
    ],
  },
  "edit-pdf": {
    name: "编辑与批注 PDF",
    short: "在本地叠加清晰矢量批注与高亮。",
    steps: [
      ["1. 载入待审阅 PDF", "无需注册账号，直接打开方案书、合同草稿或票据。"],
      ["2. 输入批注与目标页", "填写审阅批注文字、指定页码并一键叠加醒目高亮条。"],
      ["3. 保存批注版 PDF", "将锐利可选中的矢量批注直接写入文档并导出。"],
    ],
  },
  "sign-pdf": {
    name: "手写签名 PDF",
    short: "在本地画板手绘签名并嵌入指定页。",
    steps: [
      ["1. 载入待签协议 PDF", "全程本机运行，不依赖第三方电子签平台。"],
      ["2. 在画板手绘签名", "支持鼠标、触控板与手机/iPad 触屏流畅手写，并指定落款页码。"],
      ["3. 嵌入透明高清签名", "将透明矢量级签名精准落章至页面并即刻下载。"],
    ],
  },
  "rotate-pdf": {
    name: "旋转与删页",
    short: "90°/180°/270° 无损旋转或剔除空白页。",
    steps: [
      ["1. 预览各页缩略图", "在本地快速定位方向颠倒或多余的扫描空白页。"],
      ["2. 设定角度与删除页号", "选择顺时针 90°、180° 或逆时针 270°，并填写需剔除的页码。"],
      ["3. 下载修正版 PDF", "无损更新原生页面旋转属性，文字始终保持矢量锐度。"],
    ],
  },
  "images-to-pdf": {
    name: "JPG / PNG 转 PDF",
    short: "将照片或扫描图排入标准 A4 页面。",
    steps: [
      ["1. 选取一张或多张图片", "直接从电脑或手机相册选取 JPG/PNG 票据、照片或工程图表。"],
      ["2. 自动适配 A4 留白", "按原始比例居中排布至标准 A4 画幅，四周保持整齐留白。"],
      ["3. 生成多页 PDF", "将原图无损嵌入便携 PDF 文件并本地保存。"],
    ],
  },
  "pdf-to-jpg": {
    name: "PDF 转 PNG / JPG",
    short: "以 150–300 DPI 将页面渲染为高清图。",
    steps: [
      ["1. 打开源 PDF 文档", "瞬间载入本地页面，无需等待上传转码。"],
      ["2. 挑选格式与清晰度", "图表文字选无损 PNG，轻量分享选 JPG，支持 150/200/300 DPI。"],
      ["3. 逐页预览并保存", "高清渲染全部页面，点击即可单独下载原图。"],
    ],
  },
  "watermark-pdf": {
    name: "添加 PDF 水印",
    short: "批量加盖斜向草稿或机密矢量水印。",
    steps: [
      ["1. 载入目标文档", "私密打开报价单、外发草稿或提案文件。"],
      ["2. 自定义水印字样与透明度", "输入水印文字并将透明度微调在 10% 至 60% 之间。"],
      ["3. 全页批量加盖", "同步向每一页写入锐利斜向矢量水印并下载。"],
    ],
  },
  "page-numbers": {
    name: "页码与 Bates 编号",
    short: "加盖标准页码或法律证据连续 Bates 码。",
    steps: [
      ["1. 载入汇报或卷宗 PDF", "本地处理标书、手册或诉讼证据包，零泄露风险。"],
      ["2. 选择常规页码或 Bates 码", "支持“第 1 / N 页”页脚或律所取证连续编号（如 DEF-000142）。"],
      ["3. 导出带号 PDF", "在页面右下角等宽对齐写入清晰页脚编号。"],
    ],
  },
  "compare-pdf": {
    name: "PDF 合同比对",
    short: "逐行比对条款增删并附 SHA-256 哈希。",
    steps: [
      ["1. 载入新旧两版 PDF", "拖入基线版与修订版文档，或一键载入内置 v1/v2 合同示例。"],
      ["2. 执行精确条款 Diff", "提取有序文本行、页面尺寸与 SHA-256 指纹，精准标出每处增删。"],
      ["3. 导出红线审阅报告", "页面内即刻浏览增删清单，支持导出独立 HTML 红线页与 JSON 审计单。"],
    ],
  },
  "ocr-pdf": {
    name: "OCR 扫描件清理",
    short: "检测扫描页、提亮锐化并离线写入可检索层。",
    steps: [
      ["1. 区分扫描页与原生文字页", "逐页测量油墨覆盖率与文本行带，精准分离扫描图页与数字矢量页。"],
      ["2. 本地高对比度漂白锐化", "自动去除平板扫描灰底并锐化印刷字体，完全离线无云端 OCR 上传。"],
      ["3. 写入可检索文字层", "为扫描页叠加可搜索索引层，同时保持原生文字页完好无损。"],
    ],
  },
  "redact-pdf": {
    name: "永久密文涂黑",
    short: "不可逆像素烧录脱敏（FRCP 5.2 / FOIA）。",
    steps: [
      ["1. 本地渲染机密证据页", "身份证号、税号与银行账号全程不触网。"],
      ["2. 框选敏感区域与豁免码", "在画布上拖框遮盖敏感信息，并标注 FRCP 5.2、FOIA (b)(6) 或 GLBA 依据。"],
      ["3. 像素烧录零文字层输出", "整页栅格化烧录并彻底清除底层文本对象，附带 SHA-256 验真指纹。"],
    ],
  },
  "preflight-pdf": {
    name: "合规与印刷预检",
    short: "PDF/UA-1 无障碍与 PDF/X-4 印刷出血审计。",
    steps: [
      ["1. 载入待提交 PDF", "离线检查政务无障碍公文或商业胶印完稿文件。"],
      ["2. 二进制字典结构审计", "自动核查 /StructTreeRoot、/MarkInfo、/Lang、文档标题及 TrimBox/BleedBox 毫米尺寸。"],
      ["3. 导出带指纹 JSON 审计单", "一键下载带 SHA-256 摘要的合规检验单，供信息安全或印厂签收。"],
    ],
  },
};

const DICT_ZH = {
  nav_merge: "合并",
  nav_compress: "压缩",
  nav_word: "转 Word",
  nav_excel: "转 Excel",
  nav_pricing: "定价",
  nav_security: "安全验真",
  nav_signin: "登录 / 激活",
  nav_pro: "专业版 · $39/年",
  nav_tools_btn: "工具",
  lang_switch_aria: "切换中英文界面",
  drawer_pricing_signin: "定价与激活密钥",

  footer_suite: "Kova 全套",
  footer_zero: "0 字节上传",
  footer_compare: "合同比对",
  footer_redact: "永久涂黑",
  footer_privacy: "隐私与安全",

  home_h1: "全套专业 PDF 工具，100% 在你的设备上运行。",
  home_lead: "合并、压缩、格式转换、合同比对与永久涂黑全部离线完成——文件从不离开你的设备。",
  home_dz_title: "将 PDF 拖放至此，即可压缩、合并或转换 — 0 B 上传",
  home_dz_sub: "免费支持 50 MB 以内 · 无需注册登录 · 支持电脑与 iOS「文件」App 离线运行",
  home_choose_btn: "选择 PDF 文件",
  home_quick_lbl: "快捷入口：",
  sec_everyday_h2: "日常核心 PDF 工具",
  sec_everyday_p: "12 款高频工具 · 本机瞬时执行 · 无需登录",
  sec_spec_h2: "法律、合规与专业比对引擎",
  sec_spec_p: "5 款工业级引擎，覆盖密文烧录、合同 Diff、扫描 OCR 与合规预检",

  craft_kicker: "本地优先架构",
  craft_h2: "为机密文件而生，彻底告别云端上传排队。",
  craft_m1_k: "云端文件传输量",
  craft_m1_s: "可在浏览器 Network 面板现场核验",
  craft_m2_k: "图文报告实测压缩率",
  craft_m2_s: "2 页扫描报告 · 150 DPI 均衡档位实测",
  craft_m3_k: "可编辑 Office 导出",
  craft_m3_s: "原生输出 Word (.docx)、Excel (.xlsx) 与 CSV",
  craft_m3_v: "17 款本地工具",
  craft_m4_k: "专业版年费授权",
  craft_m4_s: "无限次数，对比 $144–$402/年云端套件",
  craft_m4_v: "$39 / 年",
  craft_link: "运行现场零上传自检 →",

  cmp_h2: "实测对标主流云端 PDF 套件",
  cmp_p: "免去昂贵的云端算力服务器，带来更彻底的隐私安全与更实惠的年费",
  cmp_th_dim: "对比维度",
  cmp_th_ours: "Kova PDF（本地）",
  cmp_r1_k: "隐私与文件流向",
  cmp_r1_o_b: "0 B 上传",
  cmp_r1_o_s: "（全程留在本地设备）",
  cmp_r1_c1: "上传至云端服务器（1–2 小时后删除）",
  cmp_r1_c2: "默认上传云端处理",
  cmp_r1_c3: "上传云端并强制 Adobe 账号",
  cmp_r2_k: "完整功能覆盖",
  cmp_r2_o_b: "17 款真实工具",
  cmp_r2_o_s: "（Word、Excel、Diff、OCR、AES-256、涂黑）",
  cmp_r2_c1: "仅基础消费级网页工具",
  cmp_r2_c2: "仅基础消费级网页工具",
  cmp_r2_c3: "高级功能需订阅桌面 Pro 版",
  cmp_r3_k: "免费版额度",
  cmp_r3_o_b: "每日 5 次 · 单文件 50 MB",
  cmp_r3_o_s: "，免注册",
  cmp_r3_c1: "每日 2 次或严格批量限制",
  cmp_r3_c2: "每小时 3 次 · 50 MB / 200 页",
  cmp_r3_c3: "导出即触发登录拦截墙",
  cmp_r4_k: "专业版年费",
  cmp_r4_o_b: "$39 / 年",
  cmp_r4_o_s: "（折合 $3.25/月 · 离线密钥）",
  cmp_r4_c1: "$48 – $144 / 年",
  cmp_r4_c2: "$63 – $90 / 年",
  cmp_r4_c3: "$241 – $402 / 年",

  pricing_h1: "简洁透明的方案，长期省心。",
  pricing_lead: "纯本地运行消除了云端服务器瓶颈，让 Kova PDF 以传统订阅套件零头的价格提供完整工业能力（美元计价）。",
  tag_free: "免费版",
  tag_pop: "最受欢迎",
  tag_team: "团队与全套通行证",
  tier_free_name: "Starter 本地免费版",
  tier_free_unit: "/ 永久免费",
  tier_free_f1: "15 款免费核心工具全开：合并、拆分、压缩、转 Word/Excel/CSV、Diff、OCR、AES-256 等",
  tier_free_f2: "每日 5 次本地任务（单文件最高 50 MB）——零强制注册墙",
  tier_free_f3: "100% 本机处理——0 字节发送到云端",
  tier_free_f4: "支持在线交互体验永久涂黑与合规预检",
  tier_free_cta: "立即在浏览器免费开始",
  tier_pro_name: "Kova PDF 专业版",
  tier_pro_unit: "/ 年（折合 $3.25/月 · USD）",
  tier_pro_f1: "无限每日次数、无限批量队列与超大 PDF 支持",
  tier_pro_f2: "解锁 FRCP 5.2 / FOIA 不可逆像素涂黑 + SHA-256 日志",
  tier_pro_f3: "解锁 PDF/UA-1 无障碍与 PDF/X-4 印刷出血预检",
  tier_pro_f4: "签章离线席位密钥 · 亦提供 $7/月按月方案",
  tier_pro_cta: "立即开通专业版（微信 / 支付宝）",
  tier_team_name: "团队版 & Kova 通行证",
  tier_team_unit: "/ 席位 / 年（USD）",
  tier_team_f1: "统一席位账单与物理隔离工位离线密钥",
  tier_team_f2: "导出 JSON / SHA-256 合规审计日志，满足采购稽核",
  tier_team_f3: "一证通享 Kova PDF、Kova Cut 与 Kova Paper 全套产品",
  tier_team_f4: "面向律所、高校与政企团队的优先响应与批量折扣",
  tier_team_cta: "立即开通团队 & 通行证（$79/年）",
  lic_h2: "激活 Kova Pro 或 Kova Pass",
  lic_p: "直接在本地浏览器存储校验离线签章密钥——无需云端账号。",
  lic_lbl: "签章离线授权密钥（KOVA-PRO-* / KOVA-PASS-*）",
  lic_ph: "例如 KOVA-PRO-8842-AB19 或 KOVA-PASS-7710-EF24",
  lic_btn: "本地激活密钥",
  lic_active_prefix: "当前已激活本地授权：",
  lic_activated_prefix: "离线密钥激活成功：",
  lic_zero_sent: "0 B 发送至服务器。",
  lic_verified_offline: "已完成离线校验。",
  lic_invalid: "密钥格式未识别，应为 KOVA-PRO-XXXX-XXXX 或 KOVA-PASS-XXXX-XXXX。",

  sec_h1: "可现场核验的零上传安全架构。",
  sec_lead: "不必只听信隐私条款。打开浏览器开发者工具 Network 面板，亲眼确认 Kova PDF 离线运行真实二进制引擎且 0 字节外发。",
  sec_stage_h2: "现场二进制与网络自检",
  sec_stage_p: "点击下方按钮，在本地内存中即时执行一次合并 + AES-256 加密 + SHA-256 摘要校验。",
  sec_engines: "同源 ./vendor/ 加载的本地引擎：@cantoo/pdf-lib (AES-256) · Mozilla pdf.js · OOXML docx",
  sec_btn_run: "运行零上传实时二进制自检",
  sec_btn_aes: "测试 AES-256 加密",

  crumb_root: "Kova PDF 工具箱",
  choose_images: "选择图片",
  choose_pdf_s: "选择 PDF 文件",
  dropzone_hint: "或将文件拖放至此 · 全程在本机隐私处理（支持 iOS「文件」App）",
  status_ready: "就绪 · 支持最高 50 MB 本地处理 · 0 B 上传",
  status_processing: "正在本地浏览器内存中处理…",
  status_done_prefix: "本地完成，耗时 ",
  status_done_suffix: " ms · 0 B 上传",
  btn_remove: "移除",
  btn_clear: "清空",
  loaded_locally: "已在本地载入：",
  pdfs_ready: "份 PDF 已就绪",
  local_ram_tag: "本地内存",
  pages_unit: "页",
  page_unit: "第",
  save_lbl: "保存",
  dl_lbl: "下载",

  // Tool Options
  opt_range: "页码范围（例如 1-2, 3）",
  comp_lossless_h: "保留原始矢量文字",
  comp_lossless_p: "清除冗余元数据并保留清晰可选中的矢量文字",
  comp_bal_h: "均衡压缩（150 DPI）",
  comp_bal_p: "推荐档位 · 保持印刷级清晰度的同时显著压缩图片",
  comp_ext_h: "极限瘦身（110 DPI）",
  comp_ext_p: "最小邮件附件体积 · 适合扫描票据与纯图册",
  opt_ocr_cleanup: "扫描件画质清理",
  opt_ocr_clean_yes: "高对比度漂白并锐化文字（推荐）",
  opt_ocr_clean_no: "保留原始扫描像素",
  opt_ocr_note: "可选文档检索关键词",
  opt_prot_mode: "执行操作",
  opt_prot_enc: "使用 AES-256 密码加密",
  opt_prot_dec: "输入密码解锁 PDF",
  opt_prot_pwd: "文档密码",
  opt_prot_pwd_ph: "输入密码",
  opt_edit_text: "批注印章文字",
  opt_target_page: "目标页码",
  opt_rot_deg: "旋转角度",
  opt_rot_90: "顺时针旋转 90°",
  opt_rot_180: "翻转 180°",
  opt_rot_270: "逆时针旋转 270°",
  opt_del_pages: "顺便删除页码（可选）",
  opt_del_ph: "例如 2",
  opt_img_fmt: "输出图片格式",
  opt_img_png: "PNG（无损锐利文字）",
  opt_img_jpg: "JPG（轻量照片）",
  opt_img_dpi: "输出分辨率",
  opt_sig_draw: "在本地画板手写签名",
  opt_sig_sample: "绘制示例签名",
  opt_wm_text: "水印文字",
  opt_wm_op: "透明度（0.1 – 0.6）",
  opt_num_mode: "编号格式",
  opt_num_pageof: "Page 1 of N 标准页码",
  opt_num_bates: "法律 Bates 连续编号 (DEF-000142)",
  opt_bates_pre: "Bates 前缀",
  opt_bates_start: "起始编号",
  opt_red_reason: "脱敏豁免依据",
  opt_red_canvas: "像素烧录画布",
  opt_red_hint: "在下方页面拖框遮盖敏感字段；导出的 PDF 会永久抹除底层文字层。",

  // Sample buttons & CTAs
  sample_merge: "载入 2 份示例 PDF",
  sample_compress: "载入多图扫描示例 PDF",
  sample_excel: "载入示例发票表格 PDF",
  sample_compare: "载入两版合同示例（v1 vs v2）",
  sample_ocr: "载入扫描备忘录示例 PDF",
  sample_img: "载入示例 PNG 图表",
  sample_redact: "载入法律证据页示例",
  sample_default: "载入内置示例 PDF",

  cta_merge: "本地合并 PDF",
  cta_split: "提取选中页面",
  cta_compress: "本地压缩 PDF",
  cta_word: "转换为 Word (.docx)",
  cta_excel: "提取 Excel (.xlsx) 与 CSV",
  cta_protect: "执行 AES-256 加密 / 解锁",
  cta_edit: "保存批注版 PDF",
  cta_rotate: "应用旋转并导出",
  cta_img2pdf: "将图片打包为 PDF",
  cta_pdf2img: "将页面渲染为高清图片",
  cta_sign: "嵌入签名并导出",
  cta_watermark: "加盖水印并导出",
  cta_numbers: "加盖编号并导出",
  cta_compare: "开始逐行比对",
  cta_ocr: "清理扫描件并生成可检索 PDF",
  cta_redact: "烧录不可逆零文字层 PDF",
  cta_preflight: "运行二进制合规预检",
};

const DICT_EN = {
  nav_merge: "Merge",
  nav_compress: "Compress",
  nav_word: "PDF to Word",
  nav_excel: "PDF to Excel",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_signin: "Sign in",
  nav_pro: "Pro · $39/yr",
  nav_tools_btn: "Tools",
  lang_switch_aria: "Switch language between Chinese and English",
  drawer_pricing_signin: "Pricing & Sign in",

  footer_suite: "Kova Suite",
  footer_zero: "0 bytes uploaded",
  footer_compare: "Compare",
  footer_redact: "Redact",
  footer_privacy: "Privacy & Security",

  home_h1: "Every PDF tool you need. 100% on your device.",
  home_lead: "Merge, compress, convert, compare, and redact privately — nothing ever leaves your device.",
  home_dz_title: "Drop PDF files here to compress, merge, or convert — 0 B uploaded",
  home_dz_sub: "Free up to 50 MB · No account required · Works offline on desktop & iOS Files",
  home_choose_btn: "Choose PDF",
  home_quick_lbl: "Quick start:",
  sec_everyday_h2: "Everyday PDF Tools",
  sec_everyday_p: "12 core tools · Instant local execution · No signup",
  sec_spec_h2: "Specialist Legal, Compliance & Diff Engines",
  sec_spec_p: "5 precision engines for redaction, clause comparison, OCR & compliance audits",

  craft_kicker: "Local-First Architecture",
  craft_h2: "Built for confidential documents, not cloud upload queues.",
  craft_m1_k: "Cloud File Transfer",
  craft_m1_s: "Auditable directly in browser Network panel",
  craft_m2_k: "Photo Report Compression",
  craft_m2_s: "Measured 2-page scan at 150 DPI balanced preset",
  craft_m3_k: "Editable Office Exports",
  craft_m3_s: "Native Word (.docx), Excel (.xlsx) & CSV",
  craft_m3_v: "17 Local Tools",
  craft_m4_k: "Annual Pro License",
  craft_m4_s: "Unlimited tasks vs $144–$402/yr cloud suites",
  craft_m4_v: "$39 / year",
  craft_link: "Run live zero-upload verification →",

  cmp_h2: "Benchmark vs Cloud PDF Suites",
  cmp_p: "Zero server compute overhead means stronger privacy and lower annual pricing",
  cmp_th_dim: "Dimension",
  cmp_th_ours: "Kova PDF (Local)",
  cmp_r1_k: "Privacy & File Handling",
  cmp_r1_o_b: "0 B uploaded",
  cmp_r1_o_s: "(stays on device)",
  cmp_r1_c1: "Uploaded to cloud servers (1–2h delete)",
  cmp_r1_c2: "Cloud upload default",
  cmp_r1_c3: "Cloud upload + Adobe account",
  cmp_r2_k: "Complete Tool Coverage",
  cmp_r2_o_b: "17 real tools",
  cmp_r2_o_s: "(Word, Excel, Diff, OCR, AES-256, Redact)",
  cmp_r2_c1: "Consumer web tools only",
  cmp_r2_c2: "Consumer web tools only",
  cmp_r2_c3: "Desktop Pro subscription required",
  cmp_r3_k: "Free Tier Allowance",
  cmp_r3_o_b: "5 tasks/day · 50 MB",
  cmp_r3_o_s: ", no signup",
  cmp_r3_c1: "2 tasks/day or batch caps",
  cmp_r3_c2: "3 tasks/hour · 50 MB / 200 pages",
  cmp_r3_c3: "Sign-in wall on exports",
  cmp_r4_k: "Annual Pro Plan",
  cmp_r4_o_b: "$39 / year",
  cmp_r4_o_s: "($3.25/mo · offline key)",
  cmp_r4_c1: "$48 – $144 / year",
  cmp_r4_c2: "$63 – $90 / year",
  cmp_r4_c3: "$241 – $402 / year",

  pricing_h1: "Simple plans. Built to last.",
  pricing_lead: "Local processing removes cloud server bottlenecks, letting Kova PDF offer the same reliable subscription clarity at a fraction of legacy annual pricing (USD).",
  tag_free: "FREE TIER",
  tag_pop: "MOST POPULAR",
  tag_team: "TEAM & KOVA PASS",
  tier_free_name: "Starter Local",
  tier_free_unit: "/ forever",
  tier_free_f1: "All 15 free tools: Merge, Split, Compress, PDF→Word, PDF→Excel/CSV, Diff, OCR, AES-256 & more",
  tier_free_f2: "5 local tasks/day up to 50 MB — zero forced account wall",
  tier_free_f3: "100% on-device processing — 0 bytes sent to cloud",
  tier_free_f4: "Live interactive preview of Permanent Redact & Preflight",
  tier_free_cta: "Start Free in Browser",
  tier_pro_name: "Kova PDF Pro",
  tier_pro_unit: "/ year ($3.25/mo · USD)",
  tier_pro_f1: "Unlimited daily tasks, unlimited batch queues & large PDFs",
  tier_pro_f2: "FRCP 5.2 / FOIA Permanent Pixel-Burn Redact + SHA-256 log",
  tier_pro_f3: "PDF/UA-1 ADA Title II & PDF/X-4 Print Bleed Preflight",
  tier_pro_f4: "Signed offline seat license · $7/mo monthly option",
  tier_pro_cta: "Buy Kova PDF Pro — $39/yr",
  tier_team_name: "Team & Kova Pass",
  tier_team_unit: "/ seat / year (USD)",
  tier_team_f1: "Centralized seat billing & signed air-gapped workstation keys",
  tier_team_f2: "Exportable JSON/SHA-256 compliance logs for procurement",
  tier_team_f3: "Kova Pass cross-suite access across Kova PDF, Kova Cut & Kova Paper",
  tier_team_f4: "Priority SLA & volume seat pricing for law firms and schools",
  tier_team_cta: "Buy Team & Kova Pass — $79/yr",
  lic_h2: "Activate Kova Pro or Kova Pass",
  lic_p: "Verify your offline license key locally in browser storage — zero cloud account required.",
  lic_lbl: "Signed offline license key (KOVA-PRO-* / KOVA-PASS-*)",
  lic_ph: "e.g. KOVA-PRO-8842-AB19 or KOVA-PASS-7710-EF24",
  lic_btn: "Activate Key Locally",
  lic_active_prefix: "Active local license: ",
  lic_activated_prefix: "License activated locally: ",
  lic_zero_sent: "0 B sent to server.",
  lic_verified_offline: "verified offline.",
  lic_invalid: "Key format not recognized. Expected KOVA-PRO-XXXX-XXXX or KOVA-PASS-XXXX-XXXX.",

  sec_h1: "Verifiable zero-upload security.",
  sec_lead: "Don't take a privacy policy on faith. Verify directly in your browser's Network inspector that Kova PDF executes real binaries with 0 outbound file bytes.",
  sec_stage_h2: "Live Binary & Network Verification",
  sec_stage_p: "Click below to run a live Merge + AES-256 Encrypt + SHA-256 digest entirely in local RAM.",
  sec_engines: "Local engines loaded from same-origin ./vendor/: @cantoo/pdf-lib (AES-256) · Mozilla pdf.js · OOXML docx",
  sec_btn_run: "Run Live 0-Upload Binary Self-Test",
  sec_btn_aes: "Test AES-256 Encryption",

  crumb_root: "Kova PDF Tools",
  choose_images: "Select Images",
  choose_pdf_s: "Select PDF",
  dropzone_hint: "or drop files here · processed privately on your device (iOS Files supported)",
  status_ready: "Ready · Up to 50 MB on-device · 0 B uploaded",
  status_processing: "Processing locally in browser RAM...",
  status_done_prefix: "Done in ",
  status_done_suffix: " ms · 0 B uploaded",
  btn_remove: "Remove",
  btn_clear: "Clear",
  loaded_locally: "Loaded locally: ",
  pdfs_ready: "PDFs ready",
  local_ram_tag: "local RAM",
  pages_unit: "page(s)",
  page_unit: "Page",
  save_lbl: "Save",
  dl_lbl: "Download",

  opt_range: "Page Range (e.g. 1-2, 3)",
  comp_lossless_h: "Keep Original Text",
  comp_lossless_p: "Removes redundant metadata & keeps crisp selectable vector text",
  comp_bal_h: "Balanced (150 DPI)",
  comp_bal_p: "Recommended · sharp print readability with strong image shrinkage",
  comp_ext_h: "Maximum Shrink (110 DPI)",
  comp_ext_p: "Smallest email-ready size · best for scanned receipts & photo packets",
  opt_ocr_cleanup: "Scan Image Cleanup",
  opt_ocr_clean_yes: "High-Contrast Whiten & Sharpen (Recommended)",
  opt_ocr_clean_no: "Preserve Original Scan Pixels",
  opt_ocr_note: "Optional Document Index Keywords",
  opt_prot_mode: "Operation",
  opt_prot_enc: "Encrypt with AES-256 Password",
  opt_prot_dec: "Unlock Password-Protected PDF",
  opt_prot_pwd: "Document Password",
  opt_prot_pwd_ph: "Enter password",
  opt_edit_text: "Annotation Text Stamp",
  opt_target_page: "Target Page #",
  opt_rot_deg: "Rotation Angle",
  opt_rot_90: "90° Clockwise",
  opt_rot_180: "180° Flip",
  opt_rot_270: "270° Counter-Clockwise",
  opt_del_pages: "Delete Pages (optional)",
  opt_del_ph: "e.g. 2",
  opt_img_fmt: "Image Format",
  opt_img_png: "PNG (Lossless Sharp Text)",
  opt_img_jpg: "JPG (Compact Photo)",
  opt_img_dpi: "Resolution",
  opt_sig_draw: "Draw Signature Locally",
  opt_sig_sample: "Draw Sample",
  opt_wm_text: "Watermark Text",
  opt_wm_op: "Opacity (0.1 – 0.6)",
  opt_num_mode: "Format",
  opt_num_pageof: "Page 1 of N",
  opt_num_bates: "Legal Bates (DEF-000142)",
  opt_bates_pre: "Bates Prefix",
  opt_bates_start: "Start #",
  opt_red_reason: "Exemption Code",
  opt_red_canvas: "Pixel-Burn Canvas",
  opt_red_hint: "Drag over text below to add boxes. Output removes the entire text layer permanently.",

  sample_merge: "Load 2 Sample PDFs",
  sample_compress: "Load Photo-Heavy Sample PDF",
  sample_excel: "Load Sample Invoice Table PDF",
  sample_compare: "Load 2 Sample Contract Revisions (v1 vs v2)",
  sample_ocr: "Load Scanned Memo Sample PDF",
  sample_img: "Load Sample PNG Diagram",
  sample_redact: "Load Legal Exhibit Sample",
  sample_default: "Load Built-In Sample PDF",

  cta_merge: "Merge PDFs Locally",
  cta_split: "Extract Selected Pages",
  cta_compress: "Compress PDF Locally",
  cta_word: "Convert to Word (.docx)",
  cta_excel: "Extract Excel (.xlsx) & CSV",
  cta_protect: "Apply AES-256 / Unlock",
  cta_edit: "Save Annotated PDF",
  cta_rotate: "Apply Rotation & Export",
  cta_img2pdf: "Convert Images to PDF",
  cta_pdf2img: "Render Pages to Images",
  cta_sign: "Embed Signature & Export",
  cta_watermark: "Stamp Watermark & Export",
  cta_numbers: "Stamp Numbers & Export",
  cta_compare: "Compare PDF Revisions",
  cta_ocr: "Analyze Scan & Build Searchable PDF",
  cta_redact: "Burn Irreversible Zero-Text PDF",
  cta_preflight: "Run Compliance Binary Audit",
};

export function t(key) {
  const map = currentLang === "zh" ? DICT_ZH : DICT_EN;
  return map[key] !== undefined ? map[key] : (DICT_EN[key] || key);
}

export function localizeTool(tool) {
  if (currentLang !== "zh") return tool;
  const ov = TOOLS_ZH[tool.id];
  if (!ov) return tool;
  return { ...tool, ...ov };
}

export function renderLangSwitchHtml() {
  const zh = currentLang === "zh";
  return `<button class="lang-switch" id="kova-lang-toggle" type="button" aria-label="${t("lang_switch_aria")}" title="${t("lang_switch_aria")}"><span class="${zh ? "active" : ""}">中文</span><span class="lang-sep">/</span><span class="${!zh ? "active" : ""}">EN</span></button>`;
}
