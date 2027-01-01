/**
 * Kova Paper — Lightweight Browser-Adaptive i18n Engine (U15: en / zh-CN)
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
  home: { title: "Kova Paper — 离线学术论文预检台、格式核验与 arXiv 打包", desc: "在本地离线核查 NeurIPS 1.5 英寸页边距、IEEE/ACM 排版规范、BibTeX DOI 与 .diff 补丁、双盲元数据清洗、LaTeX 语法检查、300+ DPI 色盲图检及 POSIX ustar arXiv 源码打包。0 字节上传。" },
  "venue-preflight": { title: "期刊与会议格式预检 — NeurIPS 1.5 in、IEEE 与 ACM | Kova Paper", desc: "本地使用 pdf-lib 与 pdf.js 精确测量纸张规格、页数上限、页边距与 Type-3 字体嵌入风险。" },
  "bibtex-audit": { title: "BibTeX 与 DOI 审计器 — 去重、补全与专有名词花括号保护 | Kova Paper", desc: "确定性 BibTeX 解析器，捕获重复键、缺失年份/期刊/DOI、未闭合花括号、旧 arXiv 预印本及未保护缩写，一键导出 .diff 补丁。" },
  "blind-anonymize": { title: "双盲评审 PDF 匿名清洗与泄密扫描 | Kova Paper", desc: "本地扫描未发表手稿中的作者元数据、GitHub 账号、基金号、ORCID 与机构邮箱，一键剥离元数据并输出 SHA-256 验真。" },
  "latex-lint": { title: "LaTeX 手稿规范检查 — 交叉引用、Booktabs 与绝对路径 | Kova Paper", desc: "离线扫描 .tex 源码中的超宽行风险、悬空引用、竖线表格、缺失居中与硬编码绝对路径，导出自动修复 .diff 补丁。" },
  "figure-check": { title: "插图 DPI 与 Viénot 色盲友好检测 | Kova Paper", desc: "核查印刷栏宽下的有效 DPI 是否满足 >= 300 DPI，并在本地画布并排模拟绿盲与红盲视角。" },
  "citation-pack": { title: "投稿规范核查清单与 SHA-256 回执 | Kova Paper", desc: "按 NeurIPS、IEEE、ACM 或 Nature 规范生成可复现的投稿核验清单与 SHA-256 清单 JSON。" },
  "arxiv-pack": { title: "arXiv Tarball 与 IEEE eXpress 打包预检 — POSIX ustar .tar | Kova Paper", desc: "本地检查 \\pdfoutput=1、50 MB 体积上限、禁用绝对路径、缺图与引用完整性，并构建校验和完备的 POSIX ustar .tar 压缩包。" },
  "live-studio": { title: "实时 LaTeX & Typst 分屏排版工作台 — 模板库、公式与修订追踪 | Kova Paper", desc: "本地分屏编辑并实时预览 LaTeX 与 Typst 论文，内置顶会模板库、可视化公式与 Booktabs 三线表编辑器、行内审稿批注及版本历史对比，按需编译真二进制 PDF。0 字节上传。" },
  pricing: { title: "定价方案 — 学术免费版 $0、专业版 $49/年与课题组通行证 $119/年 | Kova Paper", desc: "本地离线处理免去按次计费的云端算力开销，透明实惠的科研订阅方案。" },
  security: { title: "零上传学术手稿安全架构 | Kova Paper", desc: "可在浏览器开发者工具现场验证：Kova Paper 全部二进制解析均在本机内存运行，0 字节外发。" },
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
  "venue-preflight": {
    name: "顶会与期刊格式预检",
    short: "精确测量 US Letter / A4 纸型、NeurIPS 1.50 in 页边距、页数上限与 Type-3 点阵字体。",
    desc: "本地核验 US Letter 与 A4 纸型、NeurIPS 1.5 英寸页边距、IEEE 双栏版式、页数上限与 Type-3 字体嵌入风险。",
    spec: "US Letter · 1.5 in",
    steps: [
      "选择目标会议或期刊规范（NeurIPS 1.5 in 页边距、IEEE 0.75 in 双栏、ACM 或 Nature）。",
      "拖入已编译的手稿 PDF，或在本地一键载入内置多页 NeurIPS 违规对照样本。",
      "逐项核对实测页面几何尺寸与字体嵌入风险，一键导出结构化 JSON 预检回执。",
    ],
  },
  "bibtex-audit": {
    name: "BibTeX 与 DOI 审计器",
    short: "去重引用键、规范化 DOI 链接、保护专有名词花括号并导出标准 .diff 补丁。",
    desc: "确定性花括号感知解析器：捕获重复引用键、缺失年份或期刊、旧式 dx.doi.org 链接、未闭合括号及未保护专有缩写，并一键导出 unified .diff 补丁。",
    spec: "BibTeX · .diff 补丁",
    steps: [
      "粘贴原始 BibTeX 条目、从电脑或 iOS「文件」App 上传 .bib 文件，或点击“载入示例”查看典型文献陷阱。",
      "逐条检查重复键、花括号配对、缺失年份/出处/DOI 与未受保护的大写专有名词。",
      "直接下载清洗后的 .bib 文件，或下载可直接 git apply 的标准 unified .diff 补丁。",
    ],
  },
  "arxiv-pack": {
    name: "arXiv Tarball 与 IEEE eXpress 打包预检",
    short: "核验 \\pdfoutput=1、50 MB 体积上限、相对路径与插图资源，本地生成 POSIX ustar .tar。",
    desc: "按 arXiv 与 IEEE eXpress 严苛投稿规则审查多文件 LaTeX 源码包，自动剔除编译垃圾、补全 \\pdfoutput=1，并导出通过八进制校验和验证的 POSIX ustar .tar 包。",
    spec: "POSIX ustar .tar",
    steps: [
      "选取或拖入 .tex、.bib/.bbl 与插图文件（支持 iOS「文件」App），或一键载入内置多文件示例包。",
      "自动核验 \\pdfoutput=1、50 MB 体积上限、禁止绝对路径、\\includegraphics 缺图与 \\ref/\\cite 完整性。",
      "直接从浏览器内存下载确定性、校验和完备的 POSIX ustar arxiv_submission_ready.tar。",
    ],
  },
  "blind-anonymize": {
    name: "双盲评审匿名清洗器",
    short: "扫描作者元数据、GitHub 账号、基金编号与 ORCID，并在本地彻底剥离 PDF Info 字段。",
    desc: "离线检测作者元数据、GitHub 仓库链接、项目基金号、ORCID 及高校邮箱等身份泄露点，本地剥离 PDF 元数据并附带前后 SHA-256 哈希证明。",
    spec: "PDF Info · XMP 清洗",
    steps: [
      "在本地加载待投稿 PDF，确保未公开草稿与审稿敏感内容绝不离开本机。",
      "同步扫描隐藏的 XMP/Info 元数据以及正文中的身份线索（GitHub URL、基金编号、邮箱、ORCID）。",
      "在内存中一键清空全部元数据字段，并下载匿名化成品 PDF 及前后 SHA-256 指纹对照。",
    ],
  },
  "latex-lint": {
    name: "LaTeX 手稿源码体检",
    short: "捕捉悬空引用、硬编码绝对路径与非 booktabs 表格，支持一键导出 .diff 自动修复补丁。",
    desc: "离线扫描 .tex 源码中的超宽 \\hbox 风险、未用 \\label / 悬空 \\ref、竖线表格、缺失 \\centering 与本地绝对路径，一键生成可直接应用的 .diff 修复补丁。",
    spec: "Booktabs · .diff 补丁",
    steps: [
      "粘贴主 .tex 源码，或从本机 / iOS「文件」App 上传手稿片段至离线编辑器。",
      "运行确定性规则扫描交叉引用完整性、booktabs 三线表规范、浮动体居中与超长 URL 风险。",
      "一键下载标准 unified .diff 自动修复补丁，或直接导出修整完毕的 .tex 源文件。",
    ],
  },
  "figure-check": {
    name: "插图 DPI 与色盲友好核验",
    short: "按目标栏宽计算有效印刷 DPI，并排模拟绿盲与红盲视觉呈现。",
    desc: "本地检测 PNG/JPEG 学术插图印刷分辨率，并在画布上实时渲染 Viénot 1999 绿盲（Deuteranopia）与红盲（Protanopia）对照视图。",
    spec: "Viénot 1999 · 300 DPI",
    steps: [
      "上传任意 PNG 或 JPEG 论文插图，或一键载入内置 1800×1200 红绿曲线基准样本。",
      "设定目标印刷栏宽（英寸），即时核验有效分辨率是否达到 >= 300 DPI 出版门槛。",
      "并排比对原图、绿盲与红盲视角，确保不靠颜色也能清晰区分每条实验曲线。",
    ],
  },
  "citation-pack": {
    name: "投稿核验清单与 SHA-256 回执",
    short: "按目标顶会/期刊整理格式规范并签发带本地 SHA-256 指纹的投稿归档清单。",
    desc: "汇总 NeurIPS、IEEE、ACM、Nature 等目标期刊的硬性投稿检查项，绑定终稿 PDF 本地 SHA-256 哈希并生成可归档的 JSON 回执。",
    spec: "SHA-256 · JSON",
    steps: [
      "选择目标会议或期刊，并填写当前论文工作标题。",
      "可选挂载终稿 PDF，在不上传任何字节的前提下本地绑定其 SHA-256 摘要指纹。",
      "逐项勾选已完成核查项，下载可复现的投稿清单 JSON 留作课题组归档凭证。",
    ],
  },
  "live-studio": {
    name: "实时 LaTeX / Typst 分屏工作台",
    short: "左右分屏实时排样预览、顶会模板画廊、可视化公式/三线表构建、审稿批注与修订历史。",
    desc: "在浏览器内存离线编写 LaTeX 或 Typst 论文，实时预览会议页边距与双栏排版、一键插入公式与 Booktabs 三线表、管理行内审稿批注与 Track Changes 修订历史，并按需编译真实 PDF。",
    spec: "LaTeX · Typst · PDF",
    steps: [
      "从顶会模板画廊一键载入 NeurIPS / IEEE / ACM / Nature 或 Typst 模板，或拖入本地 .tex / .typ 文件。",
      "使用可视化公式键盘与 Booktabs 表格构建器插入内容，并在审稿面板记录行内批注与 SHA-256 版本快照。",
      "按需编译真实多页矢量 PDF（支持 PDF.js 画布验真与一键格式预检），并导出 .pdf / .tex / .diff 修订包。",
    ],
  },
};

const DICT_ZH = {
  nav_index: "工具目录",
  nav_studio: "实时工作台",
  nav_preflight: "格式预检",
  nav_bibtex: "BibTeX",
  nav_arxiv: "arXiv 打包",
  nav_pricing: "定价",
  nav_security: "安全验真",
  nav_signin: "登录 / 激活",
  nav_pro: "专业版 — $49/年",
  nav_menu_btn: "菜单",
  lang_switch_aria: "切换中英文界面",
  drawer_pricing: "定价方案 ($0 / $49 / $119)",
  drawer_signin: "登录并激活离线密钥",
  drawer_sec: "零上传手稿安全",

  footer_suite: "Kova 全套",
  footer_pricing: "定价",
  footer_sec: "本地安全",
  footer_ram: "100% 浏览器内存 · 0 B 上传",

  hero_kicker: "离线学术手稿工作台",
  hero_h1: "投稿前，离线把关每一处学术细节。",
  hero_lead: "核查 NeurIPS 与 IEEE 页边距、审计 BibTeX DOI、剥离双盲元数据、检查 LaTeX 源码、校验插图分辨率并构建 arXiv 压缩包。",
  dropdesk_head: "<strong>拖放论文 PDF</strong> 即刻运行 NeurIPS 格式预检",
  dropdesk_browse: "选取 PDF",
  hero_btn_neurips: "运行 NeurIPS 预检",
  hero_btn_studio: "打开实时排版台",
  hero_btn_bib: "审计 BibTeX",
  hero_btn_arxiv: "打包 arXiv .tar",
  hero_spec_1: "NeurIPS · IEEE · ACM · Nature",
  hero_spec_2: "<strong>0 B 上传</strong> · 本机直接运行",
  plate_cap: "US Letter 8.5×11 in · NeurIPS 1.50 in 页边距 · Type-3 字体扫描",
  plate_num: "图版 I",

  sec_kicker: "工具总目 · 01–08",
  sec_h2: "八款投稿前精密校核与实时排版工具",
  sec_p: "专为学术严谨性与未发表手稿保密而设计的确定性出版检查引擎。",
  toc_open: "打开 →",
  colophon_h3: "零上传本地保密架构",
  colophon_p: "未发表手稿、审稿修改稿与实验原图始终留在本机内存中，绝不触碰任何外部服务器。",
  colophon_spec: "0 B 上传 · 现场可验证",
  colophon_link: "查看安全架构 →",

  proof_1_h: "严守未发表草稿保密",
  proof_1_p: "手稿全程停留在你的工作站浏览器内存，零云端上传与第三方留存。",
  proof_2_h: "物理页面几何实测",
  proof_2_p: "按英寸精确核对纸张规格、四边留白净距与字体嵌入合规性。",
  proof_3_h: "补丁与 Tarball 一键交付",
  proof_3_p: "直接输出可 git apply 的 unified .diff 补丁与符合 POSIX ustar 规范的 arXiv 压缩包。",
  proof_4_h: "无障碍插图印刷校样",
  proof_4_p: "实时核算 300+ DPI 印刷密度，并排呈现绿盲与红盲仿真视图。",

  pricing_h1: "面向研究者与课题组的透明定价",
  pricing_lead: "因为运算全部在您的浏览器本地执行、不消耗按量计费的云端 GPU 服务器，Kova Paper 得以保持极速、私密且价格友好（美元计价）。",
  p_tier_1: "免费版",
  p_name_1: "学术入门版",
  p_unit_1: "/ 永久免费",
  p_desc_1: "覆盖单篇论文投稿与课程报告的必备格式体检。",
  p_1_f1: "每日 5 次本地手稿核验",
  p_1_f2: "0 B 上传 — 100% 浏览器内存运行",
  p_1_f3: "内置 NeurIPS、IEEE、ACM 与 Nature 规范",
  p_1_f4: "BibTeX 文献审计与 LaTeX 源码体检",
  p_1_f5: "插图 DPI 核算与色盲对比预览",
  p_cta_1: "立即免费开始",
  p_tier_2: "最受欢迎",
  p_name_2: "Kova Paper 专业版",
  p_unit_2: "/ 年（折合 $4.08/月 · USD）",
  p_desc_2: "面向频繁冲刺顶会与期刊的博士生、博士后与一线学者。",
  p_2_f1: "无限篇次手稿与全量规则核验",
  p_2_f2: "批量 BibTeX 清洗与多图连续校样",
  p_2_f3: "双盲元数据清洗与 SHA-256 验真回执",
  p_2_f4: "签章离线 Pro 授权密钥（断网可用）",
  p_2_f5: "优先同步最新顶会模板变更规则",
  p_cta_2: "立即开通专业版（微信 / 支付宝）",
  p_tier_3: "课题组与全套通行证",
  p_name_3: "课题组团队 & Kova 通行证",
  p_unit_3: "/ 席位 / 年（USD）",
  p_desc_3: "面向高校实验室、PI 与研究团队的跨套件席位授权。",
  p_3_f1: "每席位通享 Kova PDF + Kova Cut + Kova Paper",
  p_3_f2: "支持批量席位对公发票与采购回执",
  p_3_f3: "可归档 SHA-256 投稿合规清单",
  p_3_f4: "支持内网工作站签章离线密钥",
  p_3_f5: "零遥测高校机构级保密合规",
  p_cta_3: "立即开通实验室 & 通行证（$119/年）",
  lic_h2: "激活 Kova Pro 或 Kova Pass",
  lic_p: "在本地浏览器存储校验离线签章密钥——无需云端账号服务器。",
  lic_lbl: "签章离线授权密钥（KOVA-PRO-* / KOVA-PASS-*）",
  lic_ph: "例如 KOVA-PRO-8842-AB19 或 KOVA-PASS-7710-EF24",
  lic_btn: "本地激活密钥",
  lic_active: "当前已激活本地授权：",
  lic_activated: "离线密钥已本地激活：",
  lic_verified: "已完成离线核验。",
  lic_zero: "0 B 发送至服务器。",
  lic_bad: "密钥格式未识别，应为 KOVA-PRO-XXXX-XXXX 或 KOVA-PASS-XXXX-XXXX。",

  sec_h1: "可现场验证的零上传学术安全架构",
  sec_lead: "顶会同行评审制度严禁将未公开手稿上传至第三方服务器。Kova Paper 直接在您的浏览器标签页内执行真实二进制解析器。",
  sec_c1_h: "1. 开源二进制解析底座",
  sec_c1_p: "PDF 解析、坐标几何测量与元数据清洗均由同源 <code>./vendor/</code> 加载的真实 <code>@cantoo/pdf-lib@2.11.1</code> 与 Mozilla <code>pdf.js@4.10.38</code> 以及确定性状态机 BibTeX 解析器本地完成。",
  sec_c2_h: "2. 在 DevTools 中实时核验",
  sec_c2_p: "拖放论文 PDF 或 .tex 前打开浏览器开发者工具 Network 面板，即可亲眼确认整个核查过程零外发 POST 请求。",
  sec_c3_h: "3. 密码学溯源摘要",
  sec_c3_p: "双盲匿名清洗器与投稿核验清单均调用浏览器原生 WebCrypto <code>crypto.subtle.digest(\"SHA-256\")</code>，离线签发前后一致的校验指纹。",
  sec_c4_h: "4. 内存级瞬态生命周期",
  sec_c4_p: "关闭或刷新标签页即刻释放全部手稿 ArrayBuffer、画布位图与 Blob URL，绝不写入任何远端存储桶。",

  aside_steps_h: "使用流程（3 步）",
  aside_priv_h: "手稿保密承诺",
  aside_priv_p: "全部解析、几何测量与压缩打包均在浏览器内存本地完成。您的手稿 <strong>0 字节</strong> 上传云端。",

  // Tool Workbenches
  ios_tex_hint: "支持电脑目录与 iPhone/iPad「文件」App 直接选取 .tex / .bib / .bbl 文件",
  vp_drop_h: "拖放你的论文 PDF",
  vp_drop_p: "本地运行 pdf-lib 2.11 + pdf.js 4.10 · 0 B 上传",
  vp_sel_pdf: "选择 PDF",
  vp_bad_btn: "载入 NeurIPS 违规对照样本",
  vp_good_btn: "载入 IEEE 合规样本",
  vp_venue_h: "目标顶会 / 期刊标准",
  vp_venue_lbl: "会议或期刊",
  vp_margins: "页边距",

  bib_h: "BibTeX 文献源输入",
  bib_p: "上传 .bib 文件（支持 iOS「文件」App）或在下方直接粘贴文献条目。",
  bib_upload: "上传 .bib",
  bib_sample: "载入示例",
  bib_run: "运行 BibTeX 审计",
  bib_dl_clean: "下载清洗后 .bib",
  bib_dl_diff: "下载修复 .diff 补丁",

  arxiv_h: "拖放你的 LaTeX 源码文件包",
  arxiv_p: "多选 .tex、.bib、.bbl、.png、.pdf、.sty 等文件（支持 iOS「文件」App）· 本地生成 POSIX ustar .tar · 0 B 上传",
  arxiv_sel: "选择源码文件包",
  arxiv_sample: "载入内置多文件示例（main.tex + refs.bib + fig1.png）",
  arxiv_rules_h: "内置 arXiv 与 IEEE eXpress 硬规则",
  arxiv_r1: "核查前 5 行包含 <code>\\pdfoutput=1</code>（导出 .tar 时自动补齐）。",
  arxiv_r2: "强制 50 MB 包体积上限并自动剔除 <code>.aux</code>、<code>.log</code>、<code>.DS_Store</code> 编译残渣。",
  arxiv_r3: "扫描禁止的绝对路径、缺失的 <code>\\includegraphics</code> 图片与悬空 <code>\\ref</code>/<code>\\cite</code>。",
  arxiv_r4: "按 512 字节块打包标准 POSIX <code>ustar</code> 文件头、八进制校验和与 1024 B EOF 尾块。",

  blind_h: "拖放 PDF 扫描并清洗元数据",
  blind_p: "本地排查 Author/Title/Subject 字段及正文 GitHub、基金号、ORCID 与机构邮箱泄露。",
  blind_sample: "载入含泄密隐患的示例草稿",

  tex_h: "LaTeX (.tex) 源码编辑器",
  tex_p: "离线确定性结构扫描（支持 iOS「文件」App 直接选取 .tex）。",
  tex_upload: "上传 .tex",
  tex_run: "运行 LaTeX 体检",
  tex_dl_fixed: "下载修复后 .tex",
  tex_copy: "复制修复建议",

  fig_h: "拖放 PNG 或 JPEG 学术插图",
  fig_p: "计算有效印刷 DPI 并渲染真实 Viénot 1999 色盲对照视图。",
  fig_sel: "选择图片",
  fig_high: "载入 300+ DPI 曲线图示例",
  fig_low: "载入低分辨率预警示例",
  fig_w_h: "目标印刷栏宽",
  fig_w_lbl: "排版预期宽度（英寸）",
  fig_w_note: "NeurIPS 通栏正文宽 5.5 in；IEEE 单栏宽 3.5 in。",

  pack_h: "投稿归档包信息",
  pack_p: "生成绑定精确手稿文件的离线 SHA-256 存证回执。",
  pack_venue_lbl: "目标会议 / 期刊",
  pack_title_lbl: "论文标题",
  pack_attach: "挂载终稿 PDF 计算 SHA-256",
  pack_no_pdf: "尚未挂载 PDF 文件",
  pack_chk_h: "投稿规范核查清单",
  pack_gen: "生成 SHA-256 清单 JSON",
  pack_dl: "下载回执 JSON",

  st_tab_templates: "顶会模板库",
  st_tab_visual: "公式与三线表构建器",
  st_tab_review: "审稿批注与修订历史",
  st_compile_pdf: "编译真实 PDF",
  st_dl_pdf: "下载编译 PDF",
  st_dl_src: "下载源码",
  st_run_preflight: "校验编译 PDF 边距",
  st_upload_src: "打开 .tex / .typ",
  st_margin_guides: "页边距标尺",
  st_editor_h: "手稿源码编辑器（支持拖放 .tex / .typ）",
  st_preview_h: "实时印刷纸页预览",
  st_view_typeset: "实时排样",
  st_view_canvas: "PDF.js 二进制画布",
  st_open_studio_from_lint: "送入实时分屏工作台预览 →",
};

const DICT_EN = {
  nav_index: "Index",
  nav_studio: "Live Studio",
  nav_preflight: "Preflight",
  nav_bibtex: "BibTeX",
  nav_arxiv: "arXiv Pack",
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_signin: "Sign in",
  nav_pro: "Go Pro — $49/yr",
  nav_menu_btn: "Menu",
  lang_switch_aria: "Switch language between Chinese and English",
  drawer_pricing: "Pricing ($0 / $49 / $119)",
  drawer_signin: "Sign in & Activate Key",
  drawer_sec: "Zero-Upload Security",

  footer_suite: "Kova Suite",
  footer_pricing: "Pricing",
  footer_sec: "Local Security",
  footer_ram: "100% browser RAM · 0 B uploaded",

  hero_kicker: "Offline Manuscript Desk",
  hero_h1: "Verify every manuscript before submission.",
  hero_lead: "Check NeurIPS and IEEE margins, audit BibTeX DOIs, scrub double-blind metadata, lint LaTeX source, verify print figures, and pack arXiv tarballs.",
  dropdesk_head: "<strong>Drop a manuscript PDF</strong> for instant NeurIPS preflight",
  dropdesk_browse: "Browse PDF",
  hero_btn_neurips: "Run NeurIPS Preflight",
  hero_btn_studio: "Open Live Studio",
  hero_btn_bib: "Audit BibTeX",
  hero_btn_arxiv: "Pack arXiv Tarball",
  hero_spec_1: "NeurIPS · IEEE · ACM · Nature",
  hero_spec_2: "<strong>0 B uploaded</strong> · Runs on your device",
  plate_cap: "US Letter 8.5×11 in · NeurIPS 1.50 in margins · Type-3 font scan",
  plate_num: "PLATE I",

  sec_kicker: "Table of Instruments · 01–08",
  sec_h2: "Eight authoring & pre-submission instruments",
  sec_p: "Deterministic editorial checks built for academic rigor and unpublished manuscript confidentiality.",
  toc_open: "Open →",
  colophon_h3: "Zero-Upload Local Posture",
  colophon_p: "Unpublished papers, reviewer drafts, and figure sources remain strictly on your device with zero server transfer.",
  colophon_spec: "0 B uploaded · Inspectable",
  colophon_link: "Security →",

  proof_1_h: "Strict draft confidentiality",
  proof_1_p: "Unpublished manuscripts stay on your workstation with zero cloud upload or third-party storage.",
  proof_2_h: "Measured page geometry",
  proof_2_p: "Checks physical paper dimensions, margin clearances in inches, and font embedding against venue specifications.",
  proof_3_h: "Patch & tarball exports",
  proof_3_p: "Generates ready-to-apply unified .diff fixes and verified POSIX ustar tarballs for arXiv submission.",
  proof_4_h: "Accessible figure proofing",
  proof_4_p: "Verifies 300+ DPI print density and renders Deuteranopia and Protanopia views side by side.",

  pricing_h1: "Simple pricing for researchers and labs",
  pricing_lead: "Because processing runs locally in your browser rather than on metered GPU servers, Kova Paper stays fast, private, and affordable (billed in USD).",
  p_tier_1: "Free Tier",
  p_name_1: "Academic Starter",
  p_unit_1: "/ forever",
  p_desc_1: "Essential submission hygiene for single papers and coursework.",
  p_1_f1: "5 manuscript audits per day",
  p_1_f2: "0 B upload — 100% browser RAM",
  p_1_f3: "NeurIPS, IEEE, ACM & Nature rules",
  p_1_f4: "BibTeX audit & LaTeX lint",
  p_1_f5: "Figure DPI & colorblind preview",
  p_cta_1: "Start Free Now",
  p_tier_2: "Most Popular",
  p_name_2: "Kova Paper Pro",
  p_unit_2: "/ year ($4.08/mo · USD)",
  p_desc_2: "Individual PhD researcher and postdoc license for frequent conference submissions.",
  p_2_f1: "Unlimited manuscripts & audits",
  p_2_f2: "Batch BibTeX & multi-figure checks",
  p_2_f3: "Double-blind metadata scrub receipts",
  p_2_f4: "Signed offline Pro license key",
  p_2_f5: "Priority venue template updates",
  p_cta_2: "Buy Kova Paper Pro — $49/yr",
  p_tier_3: "Lab & Suite",
  p_name_3: "Lab Team & Kova Pass",
  p_unit_3: "/ seat / year (USD)",
  p_desc_3: "Cross-suite seat license for research groups, PIs, and academic labs.",
  p_3_f1: "Includes Kova PDF + Kova Cut + Kova Paper per seat",
  p_3_f2: "Volume seat invoice billing & procurement receipt",
  p_3_f3: "Archival SHA-256 submission manifests",
  p_3_f4: "Signed offline workstation keys",
  p_3_f5: "Zero-telemetry institutional posture",
  p_cta_3: "Buy Lab Team & Kova Pass — $119/yr",
  lic_h2: "Activate Kova Pro or Kova Pass",
  lic_p: "Verify your offline signed license key locally inside browser storage — zero account server required.",
  lic_lbl: "Signed offline license key (KOVA-PRO-* / KOVA-PASS-*)",
  lic_ph: "e.g. KOVA-PRO-8842-AB19 or KOVA-PASS-7710-EF24",
  lic_btn: "Activate Key Locally",
  lic_active: "Active local license: ",
  lic_activated: "License activated locally: ",
  lic_verified: "verified offline.",
  lic_zero: "0 B sent to server.",
  lic_bad: "Key format not recognized. Expected KOVA-PRO-XXXX-XXXX or KOVA-PASS-XXXX-XXXX.",

  sec_h1: "Verifiable zero-upload architecture",
  sec_lead: "Peer-review rules strictly prohibit leaking unpublished manuscripts to third-party servers. Kova Paper executes real binary parsers directly in your browser tab.",
  sec_c1_h: "1. Open-source binary foundations",
  sec_c1_p: "PDF parsing, coordinate geometry, and metadata stripping are executed by real binary <code>@cantoo/pdf-lib@2.11.1</code> and Mozilla <code>pdf.js@4.10.38</code> alongside a deterministic state-machine BibTeX parser loaded strictly from same-origin <code>./vendor/</code> files.",
  sec_c2_h: "2. Inspect live in DevTools",
  sec_c2_p: "Open Chrome DevTools → Network tab before dropping your manuscript PDF or .tex file. Confirm zero outbound POST requests leave your machine while margins, fonts, and metadata are analyzed.",
  sec_c3_h: "3. Cryptographic provenance",
  sec_c3_p: "Double-Blind Anonymizer and Submission Manifest use native WebCrypto <code>crypto.subtle.digest(\"SHA-256\")</code> to generate verifiable before/after digests completely offline.",
  sec_c4_h: "4. Transient RAM lifecycle",
  sec_c4_p: "Closing or refreshing the tab immediately releases every manuscript ArrayBuffer, canvas bitmap, and generated Blob URL from memory. Nothing is saved to localStorage or remote buckets.",

  aside_steps_h: "How it works (3 steps)",
  aside_priv_h: "Privacy guarantee",
  aside_priv_p: "All parsing, coordinate checks, and exports run locally in browser RAM. <strong>0 bytes</strong> of your manuscript are ever uploaded.",

  ios_tex_hint: "Works with desktop folders & iOS Files app (.tex / .bib / .bbl selectable)",
  vp_drop_h: "Drop your manuscript PDF",
  vp_drop_p: "Runs locally with pdf-lib 2.11 + pdf.js 4.10 · 0 B uploaded",
  vp_sel_pdf: "Select PDF",
  vp_bad_btn: "Load NeurIPS Violation Sample",
  vp_good_btn: "Load IEEE Clean Sample",
  vp_venue_h: "Target venue standard",
  vp_venue_lbl: "Conference / Journal",
  vp_margins: "margins",

  bib_h: "BibTeX source input",
  bib_p: "Upload a .bib file (incl. iOS Files app) or paste entries below.",
  bib_upload: "Upload .bib",
  bib_sample: "Load Sample",
  bib_run: "Run BibTeX Audit",
  bib_dl_clean: "Download Clean .bib",
  bib_dl_diff: "Download Fix .diff Patch",

  arxiv_h: "Drop your LaTeX source bundle",
  arxiv_p: "Select multiple files (.tex, .bib, .bbl, .png, .pdf, .sty — iOS Files app supported) · Builds a POSIX ustar .tar locally · 0 B uploaded",
  arxiv_sel: "Select Bundle Files",
  arxiv_sample: "Load Sample Bundle (main.tex + refs.bib + fig1.png)",
  arxiv_rules_h: "Enforced arXiv & IEEE rules",
  arxiv_r1: "Ensures <code>\\pdfoutput=1</code> in lines 1–5 (auto-prepended in clean .tar).",
  arxiv_r2: "Enforces 50 MB package cap and strips <code>.aux</code>, <code>.log</code>, <code>.DS_Store</code> junk.",
  arxiv_r3: "Detects forbidden absolute paths, missing <code>\\includegraphics</code>, and dangling <code>\\ref</code>/<code>\\cite</code>.",
  arxiv_r4: "Packs deterministic 512-byte POSIX <code>ustar</code> headers with verified octal checksums + 1024 B EOF trailer.",

  blind_h: "Drop a PDF to scan & strip metadata",
  blind_p: "Detects Author/Title/Subject fields plus GitHub, grant ID, ORCID & email leaks.",
  blind_sample: "Load Leaky Draft Sample",

  tex_h: "LaTeX (.tex) source editor",
  tex_p: "Offline deterministic structural scan (incl. iOS Files app .tex selection).",
  tex_upload: "Upload .tex",
  tex_run: "Run LaTeX Lint",
  tex_dl_fixed: "Download Fixed .tex",
  tex_copy: "Copy Fix Commands",

  fig_h: "Drop a PNG or JPEG figure",
  fig_p: "Computes effective print DPI and renders real Viénot 1999 colorblind views.",
  fig_sel: "Select Image",
  fig_high: "Load 300+ DPI Plot Sample",
  fig_low: "Load Low-DPI Warning Sample",
  fig_w_h: "Print width target",
  fig_w_lbl: "Intended column/figure width (inches)",
  fig_w_note: "NeurIPS full text width is 5.5 in; IEEE single column is 3.5 in.",

  pack_h: "Submission package details",
  pack_p: "Build a SHA-256 receipt bound to your exact manuscript file.",
  pack_venue_lbl: "Target venue",
  pack_title_lbl: "Manuscript title",
  pack_attach: "Attach PDF for SHA-256",
  pack_no_pdf: "No PDF attached yet",
  pack_chk_h: "Hard submission checklist",
  pack_gen: "Generate SHA-256 Manifest JSON",
  pack_dl: "Download Receipt JSON",

  st_tab_templates: "Template Gallery",
  st_tab_visual: "Equation & Table Builder",
  st_tab_review: "Review & Version History",
  st_compile_pdf: "Compile Binary PDF",
  st_dl_pdf: "Download .pdf",
  st_dl_src: "Download Source",
  st_run_preflight: "Run Margin Preflight",
  st_upload_src: "Open .tex / .typ",
  st_margin_guides: "Margin Guides",
  st_editor_h: "Manuscript Source Editor (drop .tex / .typ)",
  st_preview_h: "Live Typeset Paper Preview",
  st_view_typeset: "Live Typeset",
  st_view_canvas: "PDF.js Binary Canvas",
  st_open_studio_from_lint: "Open in Live Split Studio →",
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
  return `<button class="lang-switch" id="kova-lang-toggle" type="button" title="${t("lang_switch_aria")}"><span class="${zh ? "active" : ""}">中文</span><span class="lang-sep">/</span><span class="${!zh ? "active" : ""}">EN</span></button>`;
}
