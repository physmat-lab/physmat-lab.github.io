/**
 * Kova Cut — Lightweight Browser-Adaptive i18n Engine (U15: en / zh-CN)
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

export function getLang() {
  return currentLang;
}

export function isZh() {
  return currentLang === "zh";
}

export function setLang(lang) {
  currentLang = lang === "zh" ? "zh" : "en";
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch (_) {}
  applyDocumentMeta();
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === "zh" ? "en" : "zh");
}

const ROUTE_META_ZH = {
  home: {
    title: "Kova Cut — 板材开料、DXF 激光排料与钣金折弯 DFM（100% 本地运行）",
    desc: "2D 板材开料优化、激光 DXF 共边排料与穿孔报价、STEP/SVG 钣金折弯 K 系数与 DFM 校核、1D 型材下料、锯路损耗成本与车间 BOM 报价单。全链路在浏览器内存运行，0 字节上传。",
  },
  "cutlist-2d": {
    title: "2D 板材开料优化 — 锯路、木纹与 CSV 下料单 | Kova Cut",
    desc: "在本地为橱柜板件与胶合板自动排料，支持锯路宽度、封边扣尺、纵切/横切序、余料编号与 CSV 导出。",
  },
  "laser-dxf-nest": {
    title: "DXF 激光排料与即时报价 — 0 B 上传 | Kova Cut",
    desc: "本地解析 ASCII DXF 零件，支持共边切割排料、精确穿孔与切割米数统计、钣金报价及分层 .dxf 导出。",
  },
  "bend-dfm": {
    title: "钣金折弯 K 系数与 STEP/SVG DFM 引擎 | Kova Cut",
    desc: "本地解析 ISO 10303-21 .STEP (AP203/AP214) 与 .SVG 轮廓，精确计算折弯余量、折弯扣除、展开下料长与折弯工艺校核。",
  },
  "linear-1d": {
    title: "1D 型材、管材与木方下料优化 — FFD/BFD | Kova Cut",
    desc: "针对方管、铝型材与实木条进行 1D 下料优化，严格保证锯路与端头修边守恒，并导出 CSV 锯切单。",
  },
  "kerf-yield": {
    title: "锯路损耗与材料成本测算 | Kova Cut",
    desc: "对比不同锯片宽度对板材张数、锯屑重量、废料率、封边条成本及单件摊销成本的影响。",
  },
  "dxf-inspect": {
    title: "本地 DXF 图元核查器 — 穿孔数与外轮廓尺寸 | Kova Cut",
    desc: "离线检查 ASCII DXF 几何图元，统计封闭轮廓、穿孔数、图元分类、精确毫米包围盒与总切割路径。",
  },
  "shop-quote": {
    title: "车间 BOM 与加工报价单生成器 | Kova Cut",
    desc: "汇总 2D 开料、激光排料、折弯 DFM 与 1D 下料材料明细，叠加人工、开机费、利润与税率，一键导出 JSON/CSV。",
  },
  pricing: {
    title: "定价方案 — 免费版、$99/年专业版与车间团队通行证 | Kova Cut",
    desc: "本地优先架构省去云端算力加价，面向木作厂、激光钣金车间与创客团队的透明年费方案。",
  },
  security: {
    title: "可验证零上传 CAD 安全架构 | Kova Cut",
    desc: "在浏览器内存现场验证 DXF/STEP/SVG 解析与排料折弯引擎，全程 0 字节外发。",
  },
};

const ROUTE_META_EN = {};

export function registerEnMeta(routeId) {
  if (!ROUTE_META_EN[routeId] && typeof document !== "undefined") {
    const descEl = document.querySelector('meta[name="description"]');
    ROUTE_META_EN[routeId] = {
      title: document.title,
      desc: descEl ? descEl.getAttribute("content") || "" : "",
    };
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
  "cutlist-2d": {
    nav: "开料",
    name: "2D 板材开料优化",
    short: "胶合板与密度板排料，支持锯路、木纹锁与锯切序。",
    spec: "GUILLOTINE · KERF · CSV",
    meta: "2D · CSV",
    steps: [
      ["1. 设定母板尺寸与锯路", "输入整板长宽、四边修边量、锯片宽度 (mm) 以及封边扣尺模式（成品尺或净切尺）。"],
      ["2. 编辑板件清单与木纹", "一键载入橱柜预设，或直接在浏览器内存中修改板件尺寸、数量、封边代码 (TBLR) 与顺纹锁定。"],
      ["3. 核对 SVG 排料图并导出", "查看纵切优先或横切优先的锯切序号与可复用余料标签，直接下载车间 CSV 下料单。"],
    ],
  },
  "laser-dxf-nest": {
    nav: "激光 DXF",
    name: "DXF 激光排料与报价",
    short: "本地解析 DXF、共边排料、统计穿孔并导出 .dxf。",
    spec: "ASCII DXF · COMMON-LINE · QUOTE",
    meta: "DXF · QUOTE",
    steps: [
      ["1. 本地导入 ASCII DXF 零件", "从本机或 iOS「文件」App 选取 .dxf 文件，或载入法兰、加强筋、盖板与电机座示例，图纸零上传。"],
      ["2. 调整材质、板厚与共边", "在碳钢 A36、304 不锈钢与 5052 铝合金间切换，设定机台时薪、利润率并开关共边切割。"],
      ["3. 核对穿孔并导出排料 DXF", "核验净切割米数、穿孔数与加工工时，导出带 STOCK+CUT 双图层的嵌套 .dxf 供激光机直接调用。"],
    ],
  },
  "bend-dfm": {
    nav: "折弯 DFM",
    name: "钣金折弯 K 系数与 DFM",
    short: "解析 .STEP/.SVG 轮廓，计算展开下料与折弯工艺校核。",
    spec: "STEP AP214 · K-FACTOR · ISO 2768-mK",
    meta: "STEP · SVG · DFM",
    steps: [
      ["1. 导入 ISO .STEP 或 .SVG", "在本地浏览器内存中解析 CARTESIAN_POINT 三维包围盒、推断板厚并识别轮廓孔径。"],
      ["2. 设定合金、K 系数与折弯角", "实时计算折弯余量 (BA)、折弯扣除 (BD)、外退让量、展开毛坯长度以及折弯机 V 型下模与吨位。"],
      ["3. 校核 DFM 规范并导出报告", "按车间工艺门槛核验最小孔径、孔边距与最小折边高度，一键导出结构化 JSON 或 CSV 工艺单。"],
    ],
  },
  "linear-1d": {
    nav: "1D 型材",
    name: "1D 管材与型材下料",
    short: "方管、铝型材与木方下料优化，严格守恒锯路与修边。",
    spec: "FFD / BFD · ±0.000 MM DRIFT",
    meta: "1D · BAR",
    steps: [
      ["1. 设定母材长度与端头修边", "输入整支型材长度（如 6000 mm 方钢或 2440 mm 实木）、锯缝宽度、两端修齐余量与单支价格。"],
      ["2. 录入切割长度与数量", "添加各段净长与根数，引擎并行评估 FFD 与 BFD 算法并自动选取利用率最高的方案。"],
      ["3. 校验守恒误差并导出 CSV", "核对每支母材的零漂移长度守恒与 >250 mm 可用余料标号，导出线性下料 CSV 表。"],
    ],
  },
  "kerf-yield": {
    nav: "锯路成本",
    name: "锯路损耗与材料成本",
    short: "横向对比三种锯片宽度的锯屑损耗、废料重与单件成本。",
    spec: "3-BLADE SWEEP · SCRAP KG",
    meta: "KERF · COST",
    steps: [
      ["1. 选择开料方案与板材密度", "设定基准开料预设、板材密度 (kg/m³) 与封边单价，使全部重量与成本有据可依。"],
      ["2. 同步扫描三种锯片宽度", "引擎自动对薄锯片 (2.4 mm)、标准片 (3.2 mm) 与厚片 (4.8 mm) 并行重算整套排料方案。"],
      ["3. 对比单件摊销与采购成本", "直观查看整板张数变化、锯屑重量 (kg) 与封边总米数，一键导出采购敏感度分析 CSV。"],
    ],
  },
  "dxf-inspect": {
    nav: "DXF 核查",
    name: "DXF 图元核查器",
    short: "离线检查轮廓封闭性、穿孔数、外框尺寸与切割米数。",
    spec: "CONTOURS · PIERCES · JSON",
    meta: "DXF · QA",
    steps: [
      ["1. 载入任意 ASCII DXF 图纸", "拖入外协或客户发来的 .dxf 图纸，或切换内置样品，报价投产前先做本地几何体检。"],
      ["2. 核查图元分类与关键几何", "精确统计 LINE/LWPOLYLINE/CIRCLE/ARC 数量、闭合与未闭合多段线、穿孔数、毫米包围盒与切长。"],
      ["3. 预览线框并导出 JSON 回执", "查看带外轮廓基准框的归一化线框图，并导出机器可读的 JSON 图元质检回执。"],
    ],
  },
  "shop-quote": {
    nav: "车间报价",
    name: "车间 BOM 与报价单",
    short: "汇总材料、工时、利润与税率，导出客户级 JSON/CSV。",
    spec: "BOM ROLLUP · LABOR · JSON / CSV",
    meta: "BOM · JSON",
    steps: [
      ["1. 拉取当前排料材料清单", "一键导入来自 2D 开料、DXF 激光、钣金折弯或 1D 下料的最新快照，或直接编辑组合示例订单。"],
      ["2. 配置工时、开机费与税率", "实时调整车间人工小时数、时薪、开机费、加急比例、目标利润率与地方税率。"],
      ["3. 导出客户级报价文件", "生成明细完整的 Quote JSON 与 CSV 报价单，可直接粘贴进 ERP、发票或客户邮件。"],
    ],
  },
};

export const SHORT_MAT_ZH = {
  mild_steel: "碳钢 A36",
  stainless_304: "304 不锈钢",
  aluminum_5052: "5052 铝合金",
  aluminum_6061: "6061 铝合金",
};

export const PRESET_NAMES_ZH = {
  kitchen_cabinet: "厨房地柜箱体",
  white_oak_doors: "白橡木门板",
  wardrobe_closet: "定制衣柜柜体",
  baltic_birch_5x5: "桦木抽屉盒",
  shop_bench: "斜切锯工作台",
  wardrobe_carcass: "定制衣柜柜体",
  bookshelf_unit: "落地书架单元",
  steel_tubing: "50×50 方管机架 (6m)",
  aluminum_extrusion: "4040 铝型材框架 (3m)",
  hardwood_rails: "硬木门框料 (2.44m)",
};

export const BEND_SAMPLE_ZH = {
  step_l_bracket: "L 型折弯支架 (.STEP)",
  step_u_channel: "U 型安装槽 (.STEP)",
  svg_gusset_plate: "激光加强筋板 (.SVG)",
};

export const DFM_RULE_ZH = {
  "Min Hole Diameter": "最小孔径",
  "Hole-to-Bend Clearance": "孔边至折弯线距离",
  "Min Flange Height": "最小折边高度",
  "Min Inside Bend Radius": "最小内折弯半径",
};

const DICT_ZH = {
  nav_pricing: "定价",
  nav_security: "安全验真",
  nav_suite: "Kova 全套",
  nav_signin: "登录 / 激活",
  nav_pro: "专业版 · $99/年",
  nav_tools_btn: "工具",
  lang_switch_aria: "切换中英文界面",
  footer_tagline: "浏览器本地内存制造引擎 · 图纸零上传。",

  // Homepage Hero (Darkroom Documentary Calm)
  hero_kicker: "ISO 2768-mK · ASME Y14.5 · 本地几何内核",
  hero_h1: "拖入 DXF 或输入板件尺寸，按 ISO 2768-mK 秒出排样利用率与折弯报价",
  hero_lead: "切换材质、板厚与锯缝，实时重绘 2D 排样蓝图与整单报价。",
  hero_drop_title_desk: "拖放 DXF、STEP 或 SVG — 0 B 上传",
  hero_drop_sub_desk: ".dxf, .step, .stp, .svg · 浏览器本地内存计算",
  hero_drop_title_mob: "选择 DXF、STEP 或 SVG",
  hero_drop_sub_mob: "0 B 上传 · 本机离线计算",
  hero_cta: "选择文件",
  hero_cta_mob: "选择图纸",
  hero_drop_hint: "0 B 上传，图纸不离本机",
  hero_link_2d_desk: "2D 板材开料",
  hero_link_2d_mob: "2D 开料",
  hero_link_1d: "1D 型材下料",
  hero_link_bend_desk: "钣金折弯 DFM",
  hero_link_bend_mob: "折弯 DFM",

  // Machined benchmark rail (4 clean specs, zero bloat)
  spec_1_k: "ISO 2768-mK · ASME Y14.5",
  spec_1_v: "公差与折弯工艺基准",
  spec_2_k: "DXF R12 · STEP AP214",
  spec_2_v: "原生本地 CAD 解析",
  spec_3_v: "实测 1D 锯缝守恒误差",
  spec_4_v: "实测板材利用率 · 零上传",
  mob_spec_bar: "ISO 2768-mK · ASME Y14.5 · 0 B 本地运行",

  // Sections
  sec_engines_h2: "制造与 CAD 确定性引擎",
  sec_engines_p: "七套本地工业计算模块——打开即带真实车间预设数据。",
  proof_photo_h: "专为钣金激光车间、定制橱柜厂与 CNC 工位打造",
  proof_photo_p: "从 304 不锈钢折弯支架与 STEP 展开下料，到 18 mm 桦木柜体开料——直接导出分层 .DXF 与车间 CSV 下料单。",
  proof_cmp_h2: "本地浏览器内核 vs 云端排料与加密狗",
  proof_cmp_p: "桌面级排料与折弯 DFM 精度，无需硬件加密狗，也不上传客户保密 CAD 图纸。",
  cmp_th_metric: "车间核心指标",
  cmp_th_ours: "Kova Cut（本地）",
  cmp_th_cloud: "云端 SaaS",
  cmp_th_dongle: "加密狗桌面软件",
  cmp_r1_k: "客户 CAD 图纸保密性",
  cmp_r1_o: "纯本地内存离线运行",
  cmp_r1_c: "需上传至云端服务器",
  cmp_r1_d: "仅限单机本地",
  cmp_r2_k: "车间多端访问",
  cmp_r2_o: "任意平板、手机或电脑",
  cmp_r2_c: "登录排队等待渲染",
  cmp_r2_d: "绑定 1 台 Windows 主机",
  cmp_r3_k: "2D + DXF + STEP 折弯 + 1D",
  cmp_r3_o: "7 大工业模块全含",
  cmp_r3_c: "拆卖 $49–$199/月",
  cmp_r3_d: "$450–$1,800/套",
  cmp_r4_k: "专业版年费",
  cmp_r4_o_b: "$99 / 年",
  cmp_r4_o_s: "（折合 $8.25/月）",
  cmp_r4_c: "$240–$960 / 年",
  cmp_r4_d: "年维护费 $180+",

  // Common Tool UI
  presets_lbl: "车间预设：",
  samples_lbl: "内置示例：",
  download_csv: "下载 CSV",
  export_csv: "导出 CSV",
  export_json: "导出 JSON",
  download_json: "下载 JSON",
  send_to_quote: "发送到报价单",
  saved_to_quote: "已写入车间报价单。",
  open_shop_bom: "打开车间 BOM →",
  ios_cad_hint: "支持 Windows/macOS 及 iPhone/iPad「文件」App 直接选取 .dxf / .step / .svg 文件",

  // 2D Cutlist
  sheet_w: "母板宽 (mm)",
  sheet_h: "母板高 (mm)",
  kerf_mm: "锯路 (mm)",
  trim_mm: "修边 (mm)",
  sheet_price: "整板价 ($)",
  edge_band: "封边厚 (mm)",
  cut_strat: "锯切策略",
  strat_rip: "纵切优先 (Y)",
  strat_cross: "横切优先 (X)",
  size_mode: "尺寸口径",
  mode_fin: "成品尺（自动扣封边）",
  mode_net: "净切尺寸",
  th_id: "编号",
  th_label: "部件名",
  th_w: "宽 (mm)",
  th_h: "高 (mm)",
  th_qty: "数量",
  th_edges: "封边",
  th_grain: "顺纹",
  add_part: "+ 新增板件",
  cut_seq_overlay: "显示锯切序",
  sheet_tab: "母板",
  kpi_overall_yield: "综合板材利用率",
  kpi_sheets_used: "所需整板数",
  kpi_est_savings: "预计省料",
  kpi_mat_cost: "材料成本",
  waste_incl: "含修边与锯路损耗",
  parts_placed: "块已排",
  vs_naive: "对比手工估算",
  naive_sheets: "张",
  cut_m: "米锯切",
  band_m: "米封边",
  add_valid_part: "请至少保留 1 块有效板件以生成排料图。",
  oversized_msg: "块板件超出可用母板净尺寸",

  // Laser DXF Nest
  add_dxf_files: "导入 .DXF 图纸",
  export_nested_dxf: "导出排料 .DXF",
  material_lbl: "钣金材质",
  thick_mm: "板厚 (mm)",
  part_gap: "零件间距 (mm)",
  rate_hr: "机台费 ($/时)",
  setup_usd: "开机费 ($)",
  margin_pct: "利润率 (%)",
  common_line: "共边切割：",
  on: "开启",
  off: "关闭",
  reset_samples: "恢复示例 DXF",
  th_dxf_file: "DXF 文件",
  th_bbox: "外框 (mm)",
  th_cut: "切长",
  th_pierces: "穿孔",
  kpi_client_quote: "客户报价合计",
  kpi_total_pierces: "净穿孔次数",
  kpi_cl_saved: "共边节省切长",
  kpi_sheet_yield: "板材利用率",
  avg_per_part: "均价 / 件",
  net_cut: "净切割路径",
  run_time: "分钟机时",
  sheets_unit: "张",
  pierces_unit: "次",
  add_valid_dxf: "请添加数量 > 0 的有效 DXF 零件以运行激光排料。",

  // 1D Linear
  bar_len: "母材长 (mm)",
  end_trim: "端头修边 (mm)",
  price_bar: "单支价 ($)",
  weight_kgm: "线重 (kg/m)",
  th_len: "净长 (mm)",
  add_cut_piece: "+ 新增下料段",
  kpi_lin_yield: "型材利用率",
  kpi_stock_bars: "所需母材支数",
  kpi_kerf_dust: "锯缝总损耗",
  kpi_total_cost: "材料总成本",
  kerf_trim_drop: "含锯缝、端头与尾料",
  cuts_placed: "段已排",
  end_trim_loss: "端头修边",
  stock_kg: "kg 母材",
  drop_kg: "kg 废料",
  cons_drift: "守恒漂移：",

  // Kerf Yield
  export_cost_csv: "导出成本分析 CSV",
  cutlist_preset: "开料基准预设",
  density_lbl: "密度 (kg/m³)",
  edge_price_m: "封边单价 ($/m)",
  blade_a: "锯片 A (mm)",
  blade_b: "锯片 B (mm)",
  blade_c: "锯片 C (mm)",
  kpi_baseline: "基准锯片",
  kpi_per_part: "单件摊销成本",
  kpi_scrap_wt: "废料总重",
  kpi_edge_cost: "封边总费用",
  finished_parts: "件成品",
  pure_sawdust: "纯锯屑损耗",
  edge_req: "封边需求",
  th_kerf_blade: "锯片宽度",
  th_sheets_used: "母板张数",
  th_yield_pct: "利用率 %",
  th_sawdust: "锯屑 (kg)",
  th_scrap: "废料 (kg)",
  th_sheet_edge: "板材+封边 ($)",
  th_cost_part: "单件成本 ($)",
  baseline_tag: "（基准）",

  // DXF Inspect
  open_local_dxf: "打开本地 .DXF",
  insp_banner_h: "拖放任意 ASCII .DXF 至本地内存",
  insp_banner_p: "离线核查闭合轮廓、穿孔次数、图元构成与精确毫米包围盒（支持 iOS「文件」App）。",
  th_geom_metric: "几何质检指标",
  th_measured_val: "实测读数",
  m_src_file: "源文件",
  m_bbox: "外包围盒尺寸",
  m_cut_len: "精确切割路径",
  m_pierces: "穿孔次数",
  m_polys: "多段线（闭合 / 开放）",
  m_entities: "图元构成明细",
  kpi_bbox: "外轮廓包围盒",
  kpi_pierces: "穿孔数",
  kpi_cut_path: "切割总长",
  kpi_entities: "图元总数",
  closed_lbl: "闭合",
  open_lbl: "开放",
  envelope_lbl: "外框面积",
  exact_lbl: "精确切长",
  insp_legend: "橙框=外包围盒 · 炭黑=外轮廓 · 绿圆=内孔",
  load_valid_dxf: "请载入有效的 ASCII .dxf 文件以预览线框几何。",

  // Shop Quote
  import_latest: "导入最新排料",
  job_ref: "工单编号",
  client_name: "客户名称",
  labor_hrs: "加工工时 (h)",
  rush_pct: "加急费 (%)",
  tax_pct: "税率 (%)",
  th_cat: "分类",
  th_desc: "明细说明",
  th_unit_cost: "单价 ($)",
  th_line_total: "小计 ($)",
  add_line_item: "+ 新增费用项",
  kpi_base_cost: "车间基础成本",
  kpi_markup: "利润加价",
  kpi_tax: "估算税额",
  kpi_grand_total: "客户最终报价",
  rush_fee_lbl: "加急费",
  pre_tax_lbl: "税前小计",
  est_tax_lbl: "按本地税率测算",
  ready_export_lbl: "支持导出 JSON / CSV",

  // Bend DFM
  open_step_svg: "打开 .STEP / .SVG",
  alloy_lbl: "金属合金",
  thickness_lbl: "板厚 (mm)",
  inside_r_lbl: "内折半径 R (mm)",
  bend_ang_lbl: "折弯角 (°)",
  k_factor_lbl: "K 系数",
  bends_qty_lbl: "折弯道数",
  flange_a_lbl: "折边 A (mm)",
  flange_b_lbl: "折边 B (mm)",
  bend_w_lbl: "折弯宽度 (mm)",
  min_hole_lbl: "最小孔径 Ø (mm)",
  hole_bend_lbl: "孔到折弯线 (mm)",
  th_dfm_rule: "DFM 工艺规则",
  th_standard: "行业标准",
  th_actual: "实测值",
  th_min_lim: "下限",
  th_status: "判定",
  kpi_flat_len: "展开毛坯长度",
  kpi_bd: "折弯扣除 (BD)",
  kpi_ba: "折弯余量 (BA)",
  kpi_dfm_gate: "DFM 工艺闸",
  bend_legend: "橙色虚线 = K 系数中性层轴线",
  bend_all_pass: "4 项钣金折弯与激光孔距 DFM 规则全部通过。",

  // Pricing
  pricing_h1: "透明简洁的本地优先定价",
  pricing_lead: "打开浏览器即可免费运算，零强制注册墙。当车间需要无限 DXF/STEP 批次与离线签章密钥时再按需升级（美元计价）。",
  tier_free_name: "Starter 本地免费版",
  tier_free_unit: "永久免费 · 每日 5 个项目",
  tier_free_f1: "每日 5 次本地内存运算项目",
  tier_free_f2: "完整开放 7 大开料、排料与折弯 DFM 工具",
  tier_free_f3: "支持 CSV、JSON 与基础排料 DXF 导出",
  tier_free_f4: "图纸 0 字节上传，全程本机计算",
  tier_free_cta: "免费启动工作台",
  tier_pro_name: "Kova Cut 专业版",
  tier_pro_unit: "/ 年（折合 $8.25/月 · USD 计价）",
  tier_pro_f1: "无限次 DXF / STEP / SVG 批量排料与校核",
  tier_pro_f2: "签章离线授权码（KOVA-PRO-*），断网可用",
  tier_pro_f3: "导出带 STOCK+CUT 双图层的激光嵌套 .dxf",
  tier_pro_f4: "保存车间自定义合金 K 系数与锯路预设",
  tier_pro_cta: "立即开通专业版（微信 / 支付宝）",
  tier_team_name: "车间团队 & Kova 通行证",
  tier_team_unit: "/ 席位 / 年（USD 计价）",
  tier_team_f1: "通用授权覆盖 Kova PDF + Kova Cut + Kova Paper",
  tier_team_f2: "支持团队离线席位密钥（KOVA-PASS-*）",
  tier_team_f3: "支持物理隔离内网工位部署",
  tier_team_f4: "优先响应车间 CAD 几何解析支持",
  tier_team_cta: "立即开通团队 & 通行证（$199/年）",
  lic_label: "本地核验签章离线密钥（KOVA-PRO-* / KOVA-PASS-*）",
  lic_placeholder: "例如 KOVA-PRO-8842-AB19",
  lic_btn: "本地核验密钥",
  lic_ok: "已识别有效离线授权密钥",
  lic_bad: "密钥格式未识别，应为 KOVA-PRO-XXXX-XXXX 或 KOVA-PASS-XXXX-XXXX。",

  // Security
  sec_h1: "可现场验证的零上传 CAD 安全架构",
  sec_lead: "客户的 DXF、STEP、SVG 几何图纸、橱柜下料单与金属报价均严格在您的浏览器 JavaScript 内存中完成计算。",
  sec_banner_h: "在浏览器内存中实时运行四引擎自检",
  sec_banner_p: "现场调用 2D 排料、DXF 激光嵌套、STEP/SVG 折弯 DFM 与 1D 锯缝守恒内核，网络层 0 字节外发。",
  sec_btn: "运行实时引擎自检",
  sec_k1: "网络 CAD 上传量",
  sec_k1_s: "无任何 fetch/XHR 上传接口",
  sec_k2: "外部云端依赖",
  sec_k2_s: "纯确定性本地计算内核",
  sec_k3: "离线可用率",
  sec_k3_s: "加载页面后断网亦可运行",
  sec_k4: "本地存储",
  sec_k4_v: "仅按需",
  sec_k4_s: "仅保存报价单跳转快照",
};

const DICT_EN = {
  nav_pricing: "Pricing",
  nav_security: "Security",
  nav_suite: "Kova Suite",
  nav_signin: "Sign in",
  nav_pro: "Pro · $99/yr",
  nav_tools_btn: "Tools",
  lang_switch_aria: "Switch language between Chinese and English",
  footer_tagline: "Local browser RAM fabrication engines · Zero CAD uploads.",

  hero_kicker: "ISO 2768-mK · ASME Y14.5 · Local CAD Geometry",
  hero_h1: "Drop DXF parts or sheet dimensions for ISO 2768-mK nesting & bend quotes",
  hero_lead: "Adjust material, thickness, and kerf for instant 2D nesting yield and batch pricing.",
  hero_drop_title_desk: "Drop DXF, STEP, or SVG — 0 B uploaded",
  hero_drop_sub_desk: ".dxf, .step, .stp, .svg · Local browser RAM",
  hero_drop_title_mob: "Select DXF, STEP, or SVG",
  hero_drop_sub_mob: "0 B uploaded · Local browser RAM",
  hero_cta: "Choose files",
  hero_cta_mob: "Choose files",
  hero_drop_hint: "0 B uploaded · Local browser RAM",
  hero_link_2d_desk: "2D Cutlist",
  hero_link_2d_mob: "2D Cutlist",
  hero_link_1d: "1D Bar Cut",
  hero_link_bend_desk: "Bend DFM",
  hero_link_bend_mob: "Bend DFM",

  spec_1_k: "ISO 2768-mK · ASME Y14.5",
  spec_1_v: "Sheet & bend tolerance rules",
  spec_2_k: "DXF R12 · STEP AP214",
  spec_2_v: "Native local CAD parser",
  spec_3_v: "Verified 1D kerf conservation",
  spec_4_v: "Sample sheet yield · 0 B uploaded",
  mob_spec_bar: "ISO 2768-mK · ASME Y14.5 · 0 B Local RAM",

  sec_engines_h2: "Manufacturing & CAD engines",
  sec_engines_p: "Seven deterministic browser modules — launch directly with sample shop data.",
  proof_photo_h: "Built for steel fab, cabinet shops & CNC cells",
  proof_photo_p: "From laser-cut 304 stainless brackets and STEP/SVG bend flat patterns to 18 mm birch carcasses — exported straight to layered .DXF and shop CSV.",
  proof_cmp_h2: "Local browser RAM vs cloud nesting",
  proof_cmp_p: "Desktop-grade nesting & bend DFM without dongles or uploading client CAD files.",
  cmp_th_metric: "Workflow metric",
  cmp_th_ours: "Kova Cut (Local)",
  cmp_th_cloud: "Cloud SaaS",
  cmp_th_dongle: "Desktop Dongle",
  cmp_r1_k: "Client CAD privacy",
  cmp_r1_o: "Air-gapped RAM",
  cmp_r1_c: "Uploaded to cloud",
  cmp_r1_d: "Local only",
  cmp_r2_k: "Shop-floor access",
  cmp_r2_o: "Any tablet or PC",
  cmp_r2_c: "Login + queue",
  cmp_r2_d: "1 locked Windows PC",
  cmp_r3_k: "2D + DXF + STEP Bend + 1D",
  cmp_r3_o: "All 7 modules",
  cmp_r3_c: "Separate $49–$199/mo",
  cmp_r3_d: "$450–$1,800/seat",
  cmp_r4_k: "Pro annual price",
  cmp_r4_o_b: "$99 / yr",
  cmp_r4_o_s: "($8.25/mo)",
  cmp_r4_c: "$240–$960 / yr",
  cmp_r4_d: "$180+ / yr renewal",

  presets_lbl: "Presets:",
  samples_lbl: "Samples:",
  download_csv: "Download CSV",
  export_csv: "Export CSV",
  export_json: "Export JSON",
  download_json: "Download JSON",
  send_to_quote: "Send to Quote",
  saved_to_quote: "Saved to Quote Sheet.",
  open_shop_bom: "Open Shop BOM →",
  ios_cad_hint: "Supports desktop folders & iPhone/iPad Files app (.dxf / .step / .svg selectable)",

  sheet_w: "Sheet W (mm)",
  sheet_h: "Sheet H (mm)",
  kerf_mm: "Kerf (mm)",
  trim_mm: "Trim (mm)",
  sheet_price: "Sheet ($)",
  edge_band: "Edge Band (mm)",
  cut_strat: "Cut Strategy",
  strat_rip: "Rip-first (Y)",
  strat_cross: "Crosscut (X)",
  size_mode: "Size Mode",
  mode_fin: "Finished (-EB)",
  mode_net: "Net cut",
  th_id: "ID",
  th_label: "Label",
  th_w: "W (mm)",
  th_h: "H (mm)",
  th_qty: "Qty",
  th_edges: "Edges",
  th_grain: "Grain",
  add_part: "+ Add Part",
  cut_seq_overlay: "Cut sequence overlay",
  sheet_tab: "Sheet",
  kpi_overall_yield: "Overall Yield",
  kpi_sheets_used: "Sheets Used",
  kpi_est_savings: "Est. Savings",
  kpi_mat_cost: "Material Cost",
  waste_incl: "waste incl. trim/kerf",
  parts_placed: "parts placed",
  vs_naive: "vs",
  naive_sheets: "naive sheets",
  cut_m: "m cut",
  band_m: "m band",
  add_valid_part: "Add at least one valid part to generate a cut diagram.",
  oversized_msg: "oversized part(s) exceed usable sheet dimensions",

  add_dxf_files: "Add .DXF Files",
  export_nested_dxf: "Export Nested .DXF",
  material_lbl: "Material",
  thick_mm: "Thick (mm)",
  part_gap: "Part Gap (mm)",
  rate_hr: "Rate ($/hr)",
  setup_usd: "Setup ($)",
  margin_pct: "Margin (%)",
  common_line: "Common-line cut: ",
  on: "ON",
  off: "OFF",
  reset_samples: "Reset Sample DXFs",
  th_dxf_file: "DXF File",
  th_bbox: "BBox (mm)",
  th_cut: "Cut",
  th_pierces: "Pierces",
  kpi_client_quote: "Client Quote Total",
  kpi_total_pierces: "Total Pierces",
  kpi_cl_saved: "Common-Line Saved",
  kpi_sheet_yield: "Sheet Yield",
  avg_per_part: "avg / part",
  net_cut: "m net cut",
  run_time: "min run time",
  sheets_unit: "sheet(s)",
  pierces_unit: "pierces",
  add_valid_dxf: "Add a valid DXF part with quantity > 0 to run laser nesting.",

  bar_len: "Bar Len (mm)",
  end_trim: "End Trim (mm)",
  price_bar: "Price / Bar ($)",
  weight_kgm: "Weight (kg/m)",
  th_len: "Length (mm)",
  add_cut_piece: "+ Add Cut Piece",
  kpi_lin_yield: "Linear Yield",
  kpi_stock_bars: "Stock Bars",
  kpi_kerf_dust: "Kerf Dust Loss",
  kpi_total_cost: "Total Cost",
  kerf_trim_drop: "kerf + trim + drop",
  cuts_placed: "cuts placed",
  end_trim_loss: "end trim",
  stock_kg: "kg stock",
  drop_kg: "kg drop",
  cons_drift: "Conservation drift: ",

  export_cost_csv: "Export Cost CSV",
  cutlist_preset: "Cutlist Preset",
  density_lbl: "Density (kg/m³)",
  edge_price_m: "Edge Band ($/m)",
  blade_a: "Blade A (mm)",
  blade_b: "Blade B (mm)",
  blade_c: "Blade C (mm)",
  kpi_baseline: "Baseline",
  kpi_per_part: "Per-Part Amortized",
  kpi_scrap_wt: "Scrap Weight",
  kpi_edge_cost: "Edge Band Cost",
  finished_parts: "finished parts",
  pure_sawdust: "pure saw dust",
  edge_req: "required",
  th_kerf_blade: "Kerf Blade",
  th_sheets_used: "Sheets Used",
  th_yield_pct: "Yield %",
  th_sawdust: "Saw Dust (kg)",
  th_scrap: "Scrap (kg)",
  th_sheet_edge: "Sheet + Edge ($)",
  th_cost_part: "Cost / Part ($)",
  baseline_tag: " (baseline)",

  open_local_dxf: "Open Local .DXF",
  insp_banner_h: "Drop any ASCII .DXF file into RAM",
  insp_banner_p: "Audits closed contours, pierces, entity mix & bounding envelope locally (iOS Files app supported).",
  th_geom_metric: "Geometry Audit Metric",
  th_measured_val: "Measured Value",
  m_src_file: "Source file",
  m_bbox: "Outer bounding box",
  m_cut_len: "Exact cut length",
  m_pierces: "Pierce count",
  m_polys: "Polylines (closed / open)",
  m_entities: "Entity breakdown",
  kpi_bbox: "Bounding Box",
  kpi_pierces: "Pierces",
  kpi_cut_path: "Cut Path",
  kpi_entities: "Entities",
  closed_lbl: "closed",
  open_lbl: "open",
  envelope_lbl: "envelope",
  exact_lbl: "exact",
  insp_legend: "Amber = bbox · Dark = cuts · Green = holes",
  load_valid_dxf: "Load a valid ASCII .dxf file to preview wireframe geometry.",

  import_latest: "Import Latest Run",
  job_ref: "Job Reference",
  client_name: "Client Name",
  labor_hrs: "Labor Hours",
  rush_pct: "Rush (%)",
  tax_pct: "Tax (%)",
  th_cat: "Category",
  th_desc: "Line Item Description",
  th_unit_cost: "Unit Cost ($)",
  th_line_total: "Line Total ($)",
  add_line_item: "+ Add Line Item",
  kpi_base_cost: "Base Shop Cost",
  kpi_markup: "Markup",
  kpi_tax: "Sales Tax",
  kpi_grand_total: "Client Grand Total",
  rush_fee_lbl: "rush fee",
  pre_tax_lbl: "Pre-tax",
  est_tax_lbl: "Estimated local tax",
  ready_export_lbl: "Ready for JSON / CSV export",

  open_step_svg: "Open .STEP / .SVG",
  alloy_lbl: "Alloy",
  thickness_lbl: "Thickness (mm)",
  inside_r_lbl: "Inside R (mm)",
  bend_ang_lbl: "Bend Angle (°)",
  k_factor_lbl: "K-Factor",
  bends_qty_lbl: "Bends (qty)",
  flange_a_lbl: "Flange A (mm)",
  flange_b_lbl: "Flange B (mm)",
  bend_w_lbl: "Bend Width (mm)",
  min_hole_lbl: "Min Hole Ø (mm)",
  hole_bend_lbl: "Hole-to-Bend (mm)",
  th_dfm_rule: "DFM Rule",
  th_standard: "Standard",
  th_actual: "Actual",
  th_min_lim: "Min",
  th_status: "Status",
  kpi_flat_len: "Flat Blank Length",
  kpi_bd: "Bend Deduction (BD)",
  kpi_ba: "Bend Allowance (BA)",
  kpi_dfm_gate: "DFM Gate",
  bend_legend: "Orange dashed = K-factor neutral axis",
  bend_all_pass: "All 4 sheet-metal bend & laser hole DFM checks pass.",

  pricing_h1: "Simple local-first pricing",
  pricing_lead: "Start free in browser RAM with zero account wall. Upgrade when your shop needs unlimited DXF/STEP runs and signed offline keys (billed in USD).",
  tier_free_name: "Starter Local",
  tier_free_unit: "forever · 5 projects/day",
  tier_free_f1: "5 projects / day in local RAM",
  tier_free_f2: "All 7 cutting, nesting & bend DFM tools",
  tier_free_f3: "CSV, JSON & basic DXF exports",
  tier_free_f4: "0 bytes CAD uploaded",
  tier_free_cta: "Launch Free Workbench",
  tier_pro_name: "Kova Cut Pro",
  tier_pro_unit: "/ yr ($8.25/mo · USD)",
  tier_pro_f1: "Unlimited DXF/STEP/SVG batch runs",
  tier_pro_f2: "Signed offline KOVA-PRO-* key",
  tier_pro_f3: "Layered STOCK+CUT nested .dxf export",
  tier_pro_f4: "Saved material K-factor & kerf presets",
  tier_pro_cta: "Buy Kova Cut Pro — $99/yr",
  tier_team_name: "Shop Team & Kova Pass",
  tier_team_unit: "/ seat / yr (USD)",
  tier_team_f1: "Includes Kova PDF + Kova Cut + Kova Paper",
  tier_team_f2: "Signed team KOVA-PASS-* seats",
  tier_team_f3: "Air-gapped workstation deployment",
  tier_team_f4: "Priority CAD geometry support",
  tier_team_cta: "Buy Team & Kova Pass — $199/yr",
  lic_label: "Verify signed offline license key (KOVA-PRO-* / KOVA-PASS-*)",
  lic_placeholder: "e.g. KOVA-PRO-8842-AB19",
  lic_btn: "Verify Key Locally",
  lic_ok: "Valid offline license detected",
  lic_bad: "Key format not recognized. Expected KOVA-PRO-XXXX-XXXX or KOVA-PASS-XXXX-XXXX.",

  sec_h1: "Verifiable zero-upload CAD security",
  sec_lead: "Client DXF, STEP, and SVG geometry, cabinet BOMs, and metal quotes execute strictly inside your browser JavaScript runtime.",
  sec_banner_h: "Live self-audit in browser RAM",
  sec_banner_p: "Runs CutSheetCore 2D packing, NestQuoteCore DXF nesting, BendDfmCore STEP/SVG bend DFM, and LinearCutCore 1D conservation with 0 outbound upload bytes.",
  sec_btn: "Run Live Engine Audit",
  sec_k1: "Network CAD Upload",
  sec_k1_s: "No fetch() or XHR endpoints",
  sec_k2: "Dependencies",
  sec_k2_s: "Pure deterministic local cores",
  sec_k3: "Offline Capable",
  sec_k3_s: "Runs after initial page load",
  sec_k4: "Local Storage",
  sec_k4_v: "Optional",
  sec_k4_s: "Only BOM handoff snapshot",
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
  return `<button class="lang-switch" id="kova-lang-toggle" type="button" title="${t("lang_switch_aria")}"><span class="${!zh ? "active" : ""}">EN</span><span class="lang-sep" aria-hidden="true">/</span><span class="${zh ? "active" : ""}">中文</span></button>`;
}
