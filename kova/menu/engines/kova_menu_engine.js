/**
 * Kova Menu Engine — Zero-Commission Restaurant Menu, EU/FDA 14 Allergens, Food-Cost Ledger,
 * ISO/IEC 18004 Vector QR (V1..V10 ECC-M) & Standalone Offline Guest Ordering Site Exporter.
 * Zero external dependencies · 0 outbound bytes · Browser + Node universal.
 */
(function (root) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function safeJsonParse(raw) {
    if (raw && typeof raw === "object") return raw;
    const s = String(raw || "").trim();
    if (!s || (s[0] !== "{" && s[0] !== "[")) return null;
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCents(cents, currencySymbol) {
    const sym = currencySymbol || "$";
    const num = Math.round(Number(cents) || 0);
    const sign = num < 0 ? "-" : "";
    const abs = Math.abs(num);
    if (sym === "¥" || sym === "JPY") {
      return `${sign}${sym}${Math.round(abs / 100).toLocaleString("en-US")}`;
    }
    const major = Math.floor(abs / 100);
    const minor = String(abs % 100).padStart(2, "0");
    return `${sign}${sym}${major.toLocaleString("en-US")}.${minor}`;
  }

  // ============================================================================
  // EU FIC 1169/2011 & US FDA FASTER Act — 14 Statutory Allergens + Dietary Tags
  // ============================================================================
  const EU_FDA_ALLERGENS = [
    { id: "gluten", code: "GLU", name_en: "Gluten", name_zh: "麸质谷物", short_en: "Gluten", short_zh: "麸质" },
    { id: "crustaceans", code: "CRU", name_en: "Shellfish", name_zh: "甲壳类", short_en: "Shellfish", short_zh: "甲壳" },
    { id: "eggs", code: "EGG", name_en: "Eggs", name_zh: "蛋类", short_en: "Eggs", short_zh: "蛋类" },
    { id: "fish", code: "FSH", name_en: "Fish", name_zh: "鱼类", short_en: "Fish", short_zh: "鱼类" },
    { id: "peanuts", code: "PNT", name_en: "Peanuts", name_zh: "花生", short_en: "Peanuts", short_zh: "花生" },
    { id: "soybeans", code: "SOY", name_en: "Soy", name_zh: "大豆", short_en: "Soy", short_zh: "大豆" },
    { id: "milk", code: "MLK", name_en: "Dairy", name_zh: "乳制品", short_en: "Dairy", short_zh: "乳制品" },
    { id: "nuts", code: "NUT", name_en: "Nuts", name_zh: "坚果", short_en: "Nuts", short_zh: "坚果" },
    { id: "celery", code: "CEL", name_en: "Celery", name_zh: "芹菜", short_en: "Celery", short_zh: "芹菜" },
    { id: "mustard", code: "MST", name_en: "Mustard", name_zh: "芥末", short_en: "Mustard", short_zh: "芥末" },
    { id: "sesame", code: "SES", name_en: "Sesame", name_zh: "芝麻", short_en: "Sesame", short_zh: "芝麻" },
    { id: "sulphites", code: "SUL", name_en: "Sulphites", name_zh: "亚硫酸盐", short_en: "Sulphites", short_zh: "亚硫酸盐" },
    { id: "lupin", code: "LUP", name_en: "Lupin", name_zh: "羽扇豆", short_en: "Lupin", short_zh: "羽扇豆" },
    { id: "molluscs", code: "MOL", name_en: "Molluscs", name_zh: "软体贝类", short_en: "Molluscs", short_zh: "贝类" },
  ];

  const DIETARY_TAGS = [
    { id: "vegan", name_en: "Vegan", name_zh: "纯素" },
    { id: "vegetarian", name_en: "Vegetarian", name_zh: "素食" },
    { id: "halal", name_en: "Halal", name_zh: "清真" },
    { id: "spicy", name_en: "Spicy", name_zh: "辛辣" },
    { id: "gluten_free", name_en: "Gluten-Free", name_zh: "无麸质" },
  ];

  // ============================================================================
  // 3 Authentic Restaurant Menu Presets (Italian Bistro, Pour-Over Roastery, Ramen Izakaya)
  // ============================================================================
  const RESTAURANT_TEMPLATES = {
    italian_bistro: {
      template_id: "italian_bistro",
      label_en: "Italian Bistro",
      label_zh: "精品意式小酒馆",
      restaurant_name: "Osteria Bellavista",
      restaurant_name_zh: "Osteria Bellavista 意式小酒馆",
      tagline_en: "Handmade Pasta · Wood-Fired Kitchen · Milanese Aperitivo",
      tagline_zh: "每日手工鲜面 · 窑烤主菜 · 意式餐酒小馆",
      hours_en: "Tue–Sun · 11:30–23:00",
      hours_zh: "周二至周日 · 11:30–23:00",
      whatsapp_phone: "+1 415 555 0198",
      menu_base_url: "https://bellavista.example/menu.html",
      currency_symbol: "$",
      tax_bps: 875,
      table_label: "Table 07",
      order_mode: "dine_in",
      logo_data_url: "",
      monthly_orders_estimate: 680,
      commission_rate_pct: 30,
      note: "",
      items: [
        {
          id: "burrata_fig",
          category: "Antipasti",
          category_zh: "意式前菜",
          name: "Pugliese Burrata & Roasted Fig",
          name_zh: "普利亚布拉塔芝士配烤无花果",
          description: "Creamy burrata, aged Modena balsamic, toasted sourdough crostini, extra-virgin olive oil.",
          description_zh: "奶香布拉塔芝士、陈年摩德纳黑醋、烤酸种面包脆片与特级初榨橄榄油。",
          price_cents: 1550,
          cost_cents: 410,
          allergens: ["milk", "gluten", "sulphites"],
          dietary: ["vegetarian"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Classic Portion", label_zh: "标准份", delta_cents: 0 },
            { id: "prosciutto", label: "Add 24-Mo Parma Ham", label_zh: "加 24 月帕尔马火腿", delta_cents: 500 },
            { id: "gf_bread", label: "Gluten-Free Crackers", label_zh: "换无麸质脆饼", delta_cents: 150 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "pesto_trofie",
          category: "Handmade Pasta",
          category_zh: "手工意面",
          name: "Ligurian Basil Pesto Trofie",
          name_zh: "利古里亚罗勒松子青酱螺旋面",
          description: "Stone-ground Genovese basil, toasted pine nuts, Parmigiano-Reggiano, hand-rolled trofie.",
          description_zh: "热那亚鲜罗勒、烘烤松子仁、帕玛森干酪与手工搓制螺旋意面。",
          price_cents: 2100,
          cost_cents: 520,
          allergens: ["gluten", "milk", "nuts"],
          dietary: ["vegetarian"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Standard", label_zh: "标准", delta_cents: 0 },
            { id: "burrata_top", label: "Top with Stracciatella", label_zh: "加丝滑拉丝奶酪", delta_cents: 350 },
            { id: "gf_pasta", label: "Corn-Rice GF Pasta", label_zh: "换无麸质意面", delta_cents: 200 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "truffle_tagliolini",
          category: "Handmade Pasta",
          category_zh: "手工意面",
          name: "Black Truffle Egg Tagliolini",
          name_zh: "黑松露手工鸡蛋细面",
          description: "30-yolk fresh pasta folded in cultured alpine butter and shaved Umbrian black truffle.",
          description_zh: "高蛋黄手工鲜细面配阿尔卑斯发酵黄油与翁布里亚现刨黑松露。",
          price_cents: 2650,
          cost_cents: 840,
          allergens: ["gluten", "eggs", "milk"],
          dietary: ["vegetarian"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Regular", label_zh: "标准份", delta_cents: 0 },
            { id: "extra_truffle", label: "Double Truffle Shavings", label_zh: "双倍现刨黑松露", delta_cents: 650 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "diavola_pizza",
          category: "Wood-Fired Mains",
          category_zh: "窑烤主菜",
          name: "Calabrian Chili & Nduja Pizza",
          name_zh: "卡拉布里亚辣肠窑烤披萨",
          description: "72-hour fermented dough, San Marzano tomato, fior di latte, spicy nduja & wild honey drizzle.",
          description_zh: "72 小时冷发酵饼底、圣马扎诺番茄、水牛马苏里拉、辣肉酱与野花蜂蜜。",
          price_cents: 2200,
          cost_cents: 530,
          allergens: ["gluten", "milk"],
          dietary: ["spicy"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "12-inch Wood-Fired", label_zh: "12 寸经典窑烤", delta_cents: 0 },
            { id: "hot_honey", label: "Extra Chili Honey", label_zh: "加辣蜂蜜淋酱", delta_cents: 150 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "scampi_branzino",
          category: "Wood-Fired Mains",
          category_zh: "窑烤主菜",
          name: "Grilled Branzino & Tiger Prawns",
          name_zh: "炭烤地中海鲈鱼配虎虾",
          description: "Whole butterflied sea bass, wood-charred prawns, lemon-caper emulsion, fennel salad.",
          description_zh: "整条去骨炭烤鲈鱼、焦香大虎虾、柠檬酸豆油醋汁与茴香沙拉。",
          price_cents: 3400,
          cost_cents: 1320,
          allergens: ["fish", "crustaceans", "celery", "sulphites"],
          dietary: ["gluten_free", "halal"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Whole Fillet", label_zh: "标准整份", delta_cents: 0 },
            { id: "roast_potatoes", label: "Add Rosemary Potatoes", label_zh: "加迷迭香烤土豆", delta_cents: 450 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "pistachio_tiramisu",
          category: "Dolci & Spritz",
          category_zh: "甜品与特调",
          name: "Bronte Pistachio Tiramisu",
          name_zh: "西西里开心果提拉米苏",
          description: "Espresso-soaked savoiardi, mascarpone zabaglione, crushed Sicilian pistachio praline.",
          description_zh: "意式浓缩浸泡手指饼、马斯卡彭蛋奶霜与布龙泰开心果碎。",
          price_cents: 1150,
          cost_cents: 290,
          allergens: ["gluten", "eggs", "milk", "nuts"],
          dietary: ["vegetarian"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Classic", label_zh: "经典份", delta_cents: 0 },
            { id: "decaf", label: "Decaf Espresso Soak", label_zh: "换低因浓缩液", delta_cents: 0 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "blood_orange_spritz",
          category: "Dolci & Spritz",
          category_zh: "甜品与特调",
          name: "Sicilian Blood Orange Zero-Proof Spritz",
          name_zh: "西西里血橙无酒精气泡特调",
          description: "Cold-pressed blood orange, gentian botanical bitters, sparkling mineral water, rosemary sprig.",
          description_zh: "冷榨血橙原汁、龙胆草植物苦精、气泡矿泉水与鲜迷迭香。",
          price_cents: 850,
          cost_cents: 155,
          allergens: [],
          dietary: ["vegan", "vegetarian", "halal", "gluten_free"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Tall Glass", label_zh: "标准杯", delta_cents: 0 },
            { id: "carafe", label: "Table Carafe (4 Serves)", label_zh: "分享壶（4人份）", delta_cents: 1950 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
      ],
    },

    specialty_coffee: {
      template_id: "specialty_coffee",
      label_en: "Specialty Coffee Roastery",
      label_zh: "精品手冲咖啡烘焙馆",
      restaurant_name: "Kurokawa Roasters",
      restaurant_name_zh: "Kurokawa 精品手冲烘焙馆",
      tagline_en: "Single-Origin Pour-Over · Small-Batch Roasts · Sourdough Bakery",
      tagline_zh: "单品手冲 · 小批次自家烘焙 · 酸种欧包",
      hours_en: "Daily · 07:30–19:00",
      hours_zh: "每日 · 07:30–19:00",
      whatsapp_phone: "+1 415 555 0142",
      menu_base_url: "https://kurokawa.example/menu.html",
      currency_symbol: "$",
      tax_bps: 825,
      table_label: "Bar 03",
      order_mode: "pickup",
      logo_data_url: "",
      monthly_orders_estimate: 1150,
      commission_rate_pct: 30,
      note: "",
      items: [
        {
          id: "geisha_v60",
          category: "Pour-Over Bar",
          category_zh: "单品手冲",
          name: "Ethiopia Yirgacheffe Washed V60",
          name_zh: "埃塞俄比亚耶加雪菲水洗 V60",
          description: "Bergamot, white peach, jasmine blossom. Brewed 1:16 to order with remineralized water.",
          description_zh: "佛手柑、白桃与茉莉花香，1:16 黄金粉水比现冲。",
          price_cents: 680,
          cost_cents: 125,
          allergens: [],
          dietary: ["vegan", "vegetarian", "halal", "gluten_free"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "hot", label: "Hot V60", label_zh: "热冲 V60", delta_cents: 0 },
            { id: "iced", label: "Japanese Flash Iced", label_zh: "日式急冷冰冲", delta_cents: 50 },
          ],
          selected_modifier: "hot",
          qty: 0,
        },
        {
          id: "dirty_oat_latte",
          category: "Espresso Bar",
          category_zh: "意式浓缩吧",
          name: "Hokkaido Oat Dirty Latte",
          name_zh: "北海道冰博克燕麦 Dirty",
          description: "Double ristretto pulled directly over chilled barista oat milk and dark muscovado.",
          description_zh: "双份精萃浓缩直落冰镇咖啡师燕麦奶，焦糖黑糖风味尾韵。",
          price_cents: 620,
          cost_cents: 145,
          allergens: ["gluten"],
          dietary: ["vegan", "vegetarian", "halal"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "oat", label: "Barista Oat Milk", label_zh: "咖啡师燕麦奶", delta_cents: 0 },
            { id: "whole", label: "Organic Whole Milk", label_zh: "换有机全脂鲜奶", delta_cents: 0 },
            { id: "almond", label: "House Almond Milk", label_zh: "换自制扁桃仁奶", delta_cents: 80 },
          ],
          selected_modifier: "oat",
          qty: 0,
        },
        {
          id: "pistachio_croissant",
          category: "Artisan Bakery",
          category_zh: "手工烘焙",
          name: "Twice-Baked Pistachio Croissant",
          name_zh: "双烤西西里开心果可颂",
          description: "French AOP butter laminated pastry filled with roasted pistachio frangipane.",
          description_zh: "法国 AOP 发酵黄油开酥，内馅满满烘烤开心果杏仁奶油。",
          price_cents: 690,
          cost_cents: 215,
          allergens: ["gluten", "milk", "eggs", "nuts"],
          dietary: ["vegetarian"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Fresh Room Temp", label_zh: "常温酥脆", delta_cents: 0 },
            { id: "warm", label: "Oven-Warmed", label_zh: "回炉加热", delta_cents: 0 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "sesame_basque",
          category: "Artisan Bakery",
          category_zh: "手工烘焙",
          name: "Black Sesame Basque Cheesecake",
          name_zh: "黑芝麻流心巴斯克芝士蛋糕",
          description: "Stone-milled Kyoto black sesame folded into caramelized cream cheese custard.",
          description_zh: "京都石磨黑芝麻与焦香流心奶油奶酪，微苦回甘。",
          price_cents: 850,
          cost_cents: 270,
          allergens: ["milk", "eggs", "sesame"],
          dietary: ["vegetarian", "gluten_free"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Single Slice", label_zh: "单块切件", delta_cents: 0 },
            { id: "cream", label: "Add Kinako Whipped Cream", label_zh: "加黄豆粉鲜奶油", delta_cents: 120 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "avocado_sourdough",
          category: "Artisan Bakery",
          category_zh: "手工烘焙",
          name: "Smashed Avocado & Chili Egg Tartine",
          name_zh: "牛油果溏心蛋酸种吐司",
          description: "Country sourdough, Hass avocado, 6-minute soft egg, dukkah seed crunch, lemon zest.",
          description_zh: "乡村酸种切片、哈斯牛油果、六分钟溏心蛋与香料坚果碎。",
          price_cents: 1350,
          cost_cents: 455,
          allergens: ["gluten", "eggs", "sesame", "nuts"],
          dietary: ["vegetarian", "spicy"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Standard", label_zh: "标准", delta_cents: 0 },
            { id: "no_egg", label: "Vegan (No Egg)", label_zh: "去蛋纯素版", delta_cents: -150 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "house_blend_250g",
          category: "Whole Beans",
          category_zh: "自家烘焙豆",
          name: "House Roaster's Espresso Blend (250g)",
          name_zh: "主理人拼配浓缩咖啡豆 (250g)",
          description: "Colombia Huila & Brazil Mogiana. Tasting notes: dark cocoa, toasted hazelnut, brown sugar.",
          description_zh: "哥伦比亚蕙兰配巴西喜拉多，黑巧、烤榛果与红糖风味。",
          price_cents: 1900,
          cost_cents: 690,
          allergens: [],
          dietary: ["vegan", "vegetarian", "halal", "gluten_free"],
          chef_pick: false,
          sold_out: true,
          photo_data_url: "",
          modifiers: [
            { id: "whole", label: "Whole Bean", label_zh: "原豆不磨", delta_cents: 0 },
            { id: "pour", label: "Ground for Pour-Over", label_zh: "手冲代磨", delta_cents: 0 },
            { id: "espresso", label: "Ground for Espresso", label_zh: "意式代磨", delta_cents: 0 },
          ],
          selected_modifier: "whole",
          qty: 0,
        },
      ],
    },

    ramen_izakaya: {
      template_id: "ramen_izakaya",
      label_en: "Ramen & Izakaya",
      label_zh: "日式拉面居酒屋",
      restaurant_name: "Kitsune Ramen & Izakaya",
      restaurant_name_zh: "狐狸拉面居酒屋 Kitsune",
      tagline_en: "18-Hour Hakata Tonkotsu · Binchotan Skewers · Late-Night Izakaya",
      tagline_zh: "18 小时博多豚骨 · 备长炭烤串 · 深夜食堂",
      hours_en: "Daily · 11:30–00:30",
      hours_zh: "每日 · 11:30–00:30",
      whatsapp_phone: "+1 415 555 0177",
      menu_base_url: "https://kitsuneramen.example/menu.html",
      currency_symbol: "$",
      tax_bps: 850,
      table_label: "Counter 04",
      order_mode: "dine_in",
      logo_data_url: "",
      monthly_orders_estimate: 820,
      commission_rate_pct: 30,
      note: "",
      items: [
        {
          id: "black_garlic_tonkotsu",
          category: "Signature Ramen",
          category_zh: "招牌拉面",
          name: "Black Garlic Tonkotsu Ramen",
          name_zh: "焦香黑蒜油博多豚骨拉面",
          description: "18-hour pork bone broth, charred chashu, ajitama egg, kikurage, roasted black garlic mayu.",
          description_zh: "18 小时浓厚豚骨汤底、炙烤叉烧、半熟溏心蛋、木耳与秘制黑蒜油。",
          price_cents: 1750,
          cost_cents: 470,
          allergens: ["gluten", "eggs", "soybeans", "sesame"],
          dietary: [],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Firm Noodles (Katame)", label_zh: "面硬（博多标准）", delta_cents: 0 },
            { id: "kaedama", label: "Extra Noodles + Chashu", label_zh: "加面加叉烧", delta_cents: 400 },
            { id: "spicy_bomb", label: "Add Red Miso Chili Bomb", label_zh: "加秘制赤味噌辣球", delta_cents: 150 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "yuzu_shio_ramen",
          category: "Signature Ramen",
          category_zh: "招牌拉面",
          name: "Yuzu Shio Clear Dashi Ramen",
          name_zh: "高知柚子盐清汤拉面",
          description: "Golden chicken & Hokkaido kelp dashi, Kochi yuzu zest, sous-vide chicken breast, bamboo shoots.",
          description_zh: "黄金鸡清汤配北海道昆布高汤、高知鲜柚皮、低温慢煮鸡胸与笋干。",
          price_cents: 1650,
          cost_cents: 430,
          allergens: ["gluten", "fish", "soybeans", "eggs"],
          dietary: ["halal"],
          chef_pick: true,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Standard", label_zh: "标准", delta_cents: 0 },
            { id: "extra_egg", label: "Extra Ajitama Egg", label_zh: "加一颗溏心蛋", delta_cents: 200 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "crispy_gyoza",
          category: "Izakaya Small Plates",
          category_zh: "居酒屋下酒菜",
          name: "Lace-Skirt Pan-Seared Gyoza (6pc)",
          name_zh: "冰花脆底日式煎饺（6只）",
          description: "Juicy Berkshire pork & chive dumplings seared to a crisp wing, yuzu-soy chili dipping sauce.",
          description_zh: "黑猪韭菜鲜肉煎饺配焦脆冰花裙边，附柚子辣油醋汁。",
          price_cents: 950,
          cost_cents: 230,
          allergens: ["gluten", "soybeans", "sesame"],
          dietary: [],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "6 Pieces", label_zh: "6 只标准份", delta_cents: 0 },
            { id: "chili_oil", label: "House Rayu Chili Crisp", label_zh: "加手炒辣油脆", delta_cents: 100 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "ebi_tempura",
          category: "Izakaya Small Plates",
          category_zh: "居酒屋下酒菜",
          name: "Crispy Tiger Prawn Tempura",
          name_zh: "酥脆虎虾天妇罗",
          description: "Light sparkling-water batter tiger prawns, grated daikon, warm tentsuyu dipping broth.",
          description_zh: "冰气泡水轻薄面衣炸虎虾，配现磨白萝卜泥与温热天妇罗汁。",
          price_cents: 1450,
          cost_cents: 560,
          allergens: ["crustaceans", "gluten", "fish", "soybeans"],
          dietary: [],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "4 Prawns", label_zh: "4 只虎虾", delta_cents: 0 },
            { id: "matcha_salt", label: "Add Uji Matcha Sea Salt", label_zh: "配宇治抹茶海盐", delta_cents: 50 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
        {
          id: "spicy_tantan_vegan",
          category: "Signature Ramen",
          category_zh: "招牌拉面",
          name: "Sichuan Sesame Vegan Tantanmen",
          name_zh: "浓香胡麻纯素担担拉面",
          description: "Creamy toasted sesame & oat broth, crispy shiitake crumble, bok choy, fragrant chili oil.",
          description_zh: "烘烤白芝麻燕麦浓汤、香脆香菇肉燥、小青菜与秘制红油。",
          price_cents: 1700,
          cost_cents: 420,
          allergens: ["gluten", "sesame", "soybeans", "peanuts"],
          dietary: ["vegan", "vegetarian", "halal", "spicy"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "mild", label: "Mild Spice", label_zh: "微辣", delta_cents: 0 },
            { id: "hot", label: "Extra Numbing Chili", label_zh: "重麻辣", delta_cents: 100 },
          ],
          selected_modifier: "mild",
          qty: 0,
        },
        {
          id: "yuzu_craft_soda",
          category: "Craft Drinks",
          category_zh: "精酿饮品",
          name: "Sparkling Yuzu & Shiso Highball (0%)",
          name_zh: "气泡柚子紫苏无酒精嗨棒",
          description: "Pressed Japanese yuzu juice, fresh red shiso infusion, crisp sparkling soda over hand-cut ice.",
          description_zh: "鲜榨日本柚子汁、红紫苏冷萃与高碳酸气泡水。",
          price_cents: 550,
          cost_cents: 95,
          allergens: [],
          dietary: ["vegan", "vegetarian", "halal", "gluten_free"],
          chef_pick: false,
          sold_out: false,
          photo_data_url: "",
          modifiers: [
            { id: "std", label: "Regular Ice", label_zh: "正常冰", delta_cents: 0 },
            { id: "less_ice", label: "Less Ice", label_zh: "少冰", delta_cents: 0 },
          ],
          selected_modifier: "std",
          qty: 0,
        },
      ],
    },
  };

  const DEFAULT_MENU_SPEC = RESTAURANT_TEMPLATES.italian_bistro;

  function cloneTemplate(templateId) {
    const src = RESTAURANT_TEMPLATES[templateId] || RESTAURANT_TEMPLATES.italian_bistro;
    return JSON.parse(JSON.stringify(src));
  }

  function sanitizeCurrencySymbol(raw) {
    const s = String(raw ?? "$").replace(/[<>"'`&;\\\r\n\t\x00-\x1f]/g, "").trim().slice(0, 6);
    return s || "$";
  }

  function normalizeItem(it, idx) {
    const item = it && typeof it === "object" ? it : {};
    const priceCents = Number.isFinite(Number(item.price_cents))
      ? Math.max(0, Math.round(Number(item.price_cents)))
      : Math.max(0, Math.round((Number(item.price) || 0) * 100));
    const costCents = Number.isFinite(Number(item.cost_cents))
      ? Math.max(0, Math.round(Number(item.cost_cents)))
      : Math.round(priceCents * 0.28);

    const rawMods = Array.isArray(item.modifiers) ? item.modifiers.filter((m) => m && typeof m === "object") : [];
    let modifiers = rawMods.length > 0
      ? rawMods.map((m, mi) => ({
          id: String(m.id || `mod_${mi + 1}`),
          label: String(m.label || "Standard"),
          label_zh: String(m.label_zh || m.label || "标准"),
          delta_cents: Math.round(Number(m.delta_cents) || 0),
        }))
      : null;

    if (!modifiers) {
      const varLabel = String(item.variant || "Standard");
      const varDelta = Number.isFinite(Number(item.variant_delta_cents))
        ? Math.round(Number(item.variant_delta_cents))
        : 0;
      modifiers = [{ id: "std", label: varLabel, label_zh: varLabel, delta_cents: varDelta }];
    }

    const selModId = String(item.selected_modifier || modifiers[0].id);
    const activeMod = modifiers.find((m) => m.id === selModId) || modifiers[0];
    const deltaCents = activeMod ? activeMod.delta_cents : 0;
    const unitCents = Math.max(0, priceCents + deltaCents);
    const validAllergenIds = new Set(EU_FDA_ALLERGENS.map((a) => a.id));
    const allergens = Array.isArray(item.allergens)
      ? Array.from(new Set(item.allergens.map((a) => String(a).toLowerCase()).filter((a) => validAllergenIds.has(a))))
      : [];
    const validDietaryIds = new Set(DIETARY_TAGS.map((d) => d.id));
    const dietary = Array.isArray(item.dietary)
      ? Array.from(new Set(item.dietary.map((d) => String(d).toLowerCase()).filter((d) => validDietaryIds.has(d))))
      : [];
    const soldOut = Boolean(item.sold_out);
    const qty = soldOut ? 0 : clamp(Math.round(Number(item.qty ?? 0)), 0, 999);

    return {
      id: String(item.id || `dish_${idx + 1}`),
      category: String(item.category || "Mains"),
      category_zh: String(item.category_zh || item.category || "主菜"),
      name: String(item.name || `Dish ${idx + 1}`),
      name_zh: String(item.name_zh || item.name || `菜品 ${idx + 1}`),
      description: String(item.description || ""),
      description_zh: String(item.description_zh || item.description || ""),
      price_cents: priceCents,
      cost_cents: costCents,
      allergens,
      dietary,
      chef_pick: Boolean(item.chef_pick),
      sold_out: soldOut,
      photo_data_url: typeof item.photo_data_url === "string" && item.photo_data_url.startsWith("data:image/") ? item.photo_data_url : "",
      modifiers,
      selected_modifier: activeMod.id,
      variant: activeMod.label,
      variant_delta_cents: deltaCents,
      unit_cents: unitCents,
      qty,
    };
  }

  function normalizeMenuSpec(payload) {
    const parsed = safeJsonParse(payload);
    const src = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : DEFAULT_MENU_SPEC;
    const rawItems = Array.isArray(src.items) ? src.items.filter((x) => x && typeof x === "object") : DEFAULT_MENU_SPEC.items;
    const items = rawItems.map((it, idx) => normalizeItem(it, idx));
    return {
      template_id: String(src.template_id || "italian_bistro"),
      restaurant_name: String(src.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name),
      restaurant_name_zh: String(src.restaurant_name_zh || src.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name_zh),
      tagline_en: String(src.tagline_en || DEFAULT_MENU_SPEC.tagline_en),
      tagline_zh: String(src.tagline_zh || DEFAULT_MENU_SPEC.tagline_zh),
      hours_en: String(src.hours_en || DEFAULT_MENU_SPEC.hours_en),
      hours_zh: String(src.hours_zh || DEFAULT_MENU_SPEC.hours_zh),
      whatsapp_phone: String(src.whatsapp_phone || DEFAULT_MENU_SPEC.whatsapp_phone),
      menu_base_url: String(src.menu_base_url || DEFAULT_MENU_SPEC.menu_base_url),
      currency_symbol: sanitizeCurrencySymbol(src.currency_symbol || "$"),
      tax_bps: clamp(Math.round(Number(src.tax_bps ?? 875)), 0, 3000),
      table_label: String(src.table_label || "Table 07"),
      order_mode: String(src.order_mode || "dine_in"),
      logo_data_url: typeof src.logo_data_url === "string" && src.logo_data_url.startsWith("data:image/") ? src.logo_data_url : "",
      note: String(src.note || ""),
      monthly_orders_estimate: clamp(Math.round(Number(src.monthly_orders_estimate ?? 680)), 1, 200000),
      commission_rate_pct: clamp(Number(src.commission_rate_pct ?? 30), 5, 45),
      items,
    };
  }

  // ============================================================================
  // Allergen & Dietary Real-Time Guest Filter
  // ============================================================================
  function filterGuestMenu(payload, opts) {
    const spec = normalizeMenuSpec(payload);
    const cfg = opts || {};
    const excluded = new Set((cfg.excludedAllergens || []).map((a) => String(a).toLowerCase()));
    const requiredDietary = new Set((cfg.requiredDietary || []).map((d) => String(d).toLowerCase()));
    const q = String(cfg.query || "").trim().toLowerCase();

    const visible = [];
    const hidden = [];
    for (const item of spec.items) {
      const matchedAllergens = item.allergens.filter((a) => excluded.has(a));
      let missingDiet = false;
      for (const req of requiredDietary) {
        if (!item.dietary.includes(req)) {
          missingDiet = true;
          break;
        }
      }
      const textMatch = !q ||
        item.name.toLowerCase().includes(q) ||
        item.name_zh.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      if (matchedAllergens.length === 0 && !missingDiet && textMatch) {
        visible.push(item);
      } else {
        hidden.push({ item, matchedAllergens, missingDiet });
      }
    }
    return {
      total_count: spec.items.length,
      visible_count: visible.length,
      hidden_count: hidden.length,
      visible,
      hidden,
    };
  }

  // ============================================================================
  // Food Cost %, Menu Engineering & 30% Delivery Commission Savings Ledger
  // ============================================================================
  function computeMenuEngineering(payload, overrides) {
    const spec = normalizeMenuSpec(payload);
    const ov = overrides || {};
    const monthlyOrders = clamp(Math.round(Number(ov.monthly_orders ?? spec.monthly_orders_estimate)), 1, 200000);
    const commissionPct = clamp(Number(ov.commission_pct ?? spec.commission_rate_pct ?? 30), 5, 45);

    let sumPrice = 0;
    let sumCost = 0;
    let healthyCount = 0;
    let watchCount = 0;
    let alertCount = 0;

    const dishRows = spec.items.map((it) => {
      const cost = Math.max(0, it.cost_cents);
      const marginCents = it.price_cents - cost;
      const foodCostPct = it.price_cents > 0
        ? Number(Math.min(100, (cost / it.price_cents) * 100).toFixed(1))
        : (cost > 0 ? 100 : 0);
      const grossMarginPct = it.price_cents > 0
        ? Number(Math.max(0, 100 - foodCostPct).toFixed(1))
        : 0;
      let status = "healthy"; // <= 28% green
      if (foodCostPct > 35) {
        status = "reprice"; // > 35% red
        alertCount++;
      } else if (foodCostPct > 28) {
        status = "watch"; // 28.1% - 35% amber
        watchCount++;
      } else {
        healthyCount++;
      }
      // Suggested target price for 28% food cost if currently over 35%
      const suggestedPriceCents = foodCostPct > 35 ? Math.ceil(cost / 0.28 / 50) * 50 : it.price_cents;
      sumPrice += it.price_cents;
      sumCost += cost;
      return {
        id: it.id,
        name: it.name,
        name_zh: it.name_zh,
        category: it.category,
        category_zh: it.category_zh,
        price_cents: it.price_cents,
        cost_cents: cost,
        margin_cents: marginCents,
        food_cost_pct: foodCostPct,
        gross_margin_pct: grossMarginPct,
        status,
        chef_pick: it.chef_pick,
        sold_out: it.sold_out,
        suggested_price_cents: suggestedPriceCents,
        price_formatted: formatCents(it.price_cents, spec.currency_symbol),
        cost_formatted: formatCents(cost, spec.currency_symbol),
        margin_formatted: formatCents(marginCents, spec.currency_symbol),
        suggested_price_formatted: formatCents(suggestedPriceCents, spec.currency_symbol),
      };
    });

    const avgDishPriceCents = spec.items.length > 0 ? Math.round(sumPrice / spec.items.length) : 0;
    // Average order value defaults to ~2.4x average menu item price (0 when empty menu)
    const avgTicketCents = spec.items.length === 0
      ? 0
      : Number.isFinite(Number(ov.avg_ticket_cents))
        ? Math.max(100, Math.round(Number(ov.avg_ticket_cents)))
        : Math.max(1500, Math.round(avgDishPriceCents * 2.4));
    const avgFoodCostPct = sumPrice > 0 ? Number(Math.min(100, (sumCost / sumPrice) * 100).toFixed(1)) : 0;

    const monthlyGrossCents = avgTicketCents * monthlyOrders;
    const platformCutPerOrderCents = Math.round((avgTicketCents * commissionPct) / 100);
    const monthlyPlatformFeeCents = platformCutPerOrderCents * monthlyOrders;
    const annualPlatformFeeCents = monthlyPlatformFeeCents * 12;
    const monthlyNetDeliveryCents = monthlyGrossCents - monthlyPlatformFeeCents;
    const monthlyNetDirectCents = monthlyGrossCents;

    return {
      currency_symbol: spec.currency_symbol,
      dish_count: dishRows.length,
      avg_food_cost_pct: avgFoodCostPct,
      healthy_count: healthyCount,
      watch_count: watchCount,
      alert_count: alertCount,
      avg_ticket_cents: avgTicketCents,
      avg_ticket_formatted: formatCents(avgTicketCents, spec.currency_symbol),
      monthly_orders: monthlyOrders,
      commission_pct: commissionPct,
      monthly_gross_cents: monthlyGrossCents,
      monthly_gross_formatted: formatCents(monthlyGrossCents, spec.currency_symbol),
      platform_fee_per_order_cents: platformCutPerOrderCents,
      platform_fee_per_order_formatted: formatCents(platformCutPerOrderCents, spec.currency_symbol),
      monthly_saved_cents: monthlyPlatformFeeCents,
      monthly_saved_formatted: formatCents(monthlyPlatformFeeCents, spec.currency_symbol),
      annual_saved_cents: annualPlatformFeeCents,
      annual_saved_formatted: formatCents(annualPlatformFeeCents, spec.currency_symbol),
      monthly_net_delivery_cents: monthlyNetDeliveryCents,
      monthly_net_delivery_formatted: formatCents(monthlyNetDeliveryCents, spec.currency_symbol),
      monthly_net_direct_cents: monthlyNetDirectCents,
      monthly_net_direct_formatted: formatCents(monthlyNetDirectCents, spec.currency_symbol),
      dishes: dishRows,
    };
  }

  // ============================================================================
  // Integer-Cent Cart Summary & E.164 WhatsApp Order Compiler
  // ============================================================================
  function buildMenuSummary(payload) {
    const spec = normalizeMenuSpec(payload);
    let subtotalCents = 0;
    let totalUnits = 0;
    const lines = [];

    for (const it of spec.items) {
      if (it.sold_out) continue;
      const lineCents = it.unit_cents * it.qty;
      subtotalCents += lineCents;
      totalUnits += it.qty;
      lines.push({
        id: it.id,
        category: it.category,
        name: it.name,
        name_zh: it.name_zh,
        variant: it.variant,
        qty: it.qty,
        unit_cents: it.unit_cents,
        line_cents: lineCents,
        line_formatted: formatCents(lineCents, spec.currency_symbol),
      });
    }

    const taxCents = Math.round((subtotalCents * spec.tax_bps) / 10000);
    const grandTotalCents = subtotalCents + taxCents;
    const commPct = spec.commission_rate_pct || 30;
    const savedPerOrderCents = Math.round((subtotalCents * commPct) / 100);
    const savedMonthlyCents = savedPerOrderCents * spec.monthly_orders_estimate;

    return {
      engine: "Integer-Cent Zero-Commission Restaurant Cart Calculator",
      restaurant_name: spec.restaurant_name,
      table_label: spec.table_label,
      order_mode: spec.order_mode,
      currency_symbol: spec.currency_symbol,
      item_lines_count: lines.filter((l) => l.qty > 0).length,
      total_units: totalUnits,
      subtotal_cents: subtotalCents,
      tax_bps: spec.tax_bps,
      tax_cents: taxCents,
      grand_total_cents: grandTotalCents,
      subtotal_formatted: formatCents(subtotalCents, spec.currency_symbol),
      tax_formatted: formatCents(taxCents, spec.currency_symbol),
      grand_total_formatted: formatCents(grandTotalCents, spec.currency_symbol),
      zero_commission_savings: {
        commission_rate_avoided_pct: commPct,
        saved_per_order_cents: savedPerOrderCents,
        saved_per_order_formatted: formatCents(savedPerOrderCents, spec.currency_symbol),
        monthly_orders_estimate: spec.monthly_orders_estimate,
        saved_monthly_formatted: formatCents(savedMonthlyCents, spec.currency_symbol),
      },
      lines,
    };
  }

  function generateWhatsappOrder(payload, opts) {
    const spec = normalizeMenuSpec(payload);
    const summary = buildMenuSummary(spec);
    const lang = (opts && opts.lang) || "en";
    const zh = String(lang).toLowerCase().startsWith("zh");
    const digits = spec.whatsapp_phone.replace(/\D+/g, "") || "14155550198";
    const activeLines = summary.lines.filter((l) => l.qty > 0);
    const modeLabel = spec.order_mode === "pickup"
      ? (zh ? "到店自提" : "Takeaway / Pickup")
      : `${zh ? "堂食" : "Dine-in"} · ${spec.table_label}`;

    const restName = zh ? (spec.restaurant_name_zh || spec.restaurant_name) : spec.restaurant_name;
    const msgLines = [
      zh ? `点单确认 — ${restName}` : `New Order — ${restName}`,
      `${zh ? "方式" : "Service"}: ${modeLabel}`,
      "---",
    ];
    if (activeLines.length === 0) {
      msgLines.push(zh ? "（请在菜单中添加菜品）" : "(No dishes selected yet)");
    } else {
      for (const l of activeLines) {
        const dName = zh ? (l.name_zh || l.name) : l.name;
        const varSuffix = l.variant && l.variant !== "Standard" && l.variant !== "Classic Portion"
          ? ` [${l.variant}]`
          : "";
        msgLines.push(`${l.qty}x ${dName}${varSuffix} — ${l.line_formatted}`);
      }
    }
    msgLines.push("---");
    msgLines.push(`${zh ? "小计" : "Subtotal"}: ${summary.subtotal_formatted}`);
    msgLines.push(`${zh ? "税费" : "Tax"} (${(spec.tax_bps / 100).toFixed(2)}%): ${summary.tax_formatted}`);
    msgLines.push(`${zh ? "应付合计" : "Total"}: ${summary.grand_total_formatted}`);
    if (spec.note) msgLines.push(`${zh ? "备注/忌口" : "Allergy / Note"}: ${spec.note}`);

    const orderText = msgLines.join("\n");
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(orderText)}`;

    return {
      protocol: "WhatsApp Click-to-Chat (https://wa.me E.164)",
      e164_phone_digits: digits,
      restaurant_name: restName,
      total_units: summary.total_units,
      grand_total_cents: summary.grand_total_cents,
      grand_total_formatted: summary.grand_total_formatted,
      encoded_url_length: waUrl.length,
      whatsapp_url: waUrl,
      order_message_preview: orderText,
    };
  }

  // ============================================================================
  // Pure-JS ISO/IEC 18004 QR Code Encoder (Versions 1..10, ECC Level M, Byte Mode)
  // Includes GF(256) Reed-Solomon, 8-Mask Penalty Evaluation & V7..V10 BCH(18,6) Version Info
  // ============================================================================
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGf256() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (const byte of data) {
      const factor = byte ^ rem.shift();
      rem.push(0);
      for (let i = 0; i < ecLen; i++) {
        rem[i] ^= gfMul(gen[i + 1], factor);
      }
    }
    return rem;
  }

  // ISO/IEC 18004 Table 9 — Versions 1..10, ECC Level M
  const QR_VER_M = [
    null,
    { ver: 1, size: 21, totalData: 16, groups: [[1, 16]], ecPerBlock: 10, align: [] },
    { ver: 2, size: 25, totalData: 28, groups: [[1, 28]], ecPerBlock: 16, align: [6, 18] },
    { ver: 3, size: 29, totalData: 44, groups: [[1, 44]], ecPerBlock: 26, align: [6, 22] },
    { ver: 4, size: 33, totalData: 64, groups: [[2, 32]], ecPerBlock: 18, align: [6, 26] },
    { ver: 5, size: 37, totalData: 86, groups: [[2, 43]], ecPerBlock: 24, align: [6, 30] },
    { ver: 6, size: 41, totalData: 108, groups: [[4, 27]], ecPerBlock: 16, align: [6, 34] },
    { ver: 7, size: 45, totalData: 124, groups: [[4, 31]], ecPerBlock: 18, align: [6, 22, 38] },
    { ver: 8, size: 49, totalData: 154, groups: [[2, 38], [2, 39]], ecPerBlock: 22, align: [6, 24, 42] },
    { ver: 9, size: 53, totalData: 182, groups: [[3, 36], [2, 37]], ecPerBlock: 22, align: [6, 26, 46] },
    { ver: 10, size: 57, totalData: 216, groups: [[4, 43], [1, 44]], ecPerBlock: 26, align: [6, 28, 50] },
  ];

  function maskCondition(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function writeFormatBits(mod, n, maskId) {
    const data5 = (0b00 << 3) | (maskId & 7); // ECC M = 00
    let rem = data5 << 10;
    for (let i = 4; i >= 0; i--) {
      if ((rem >>> (i + 10)) & 1) rem ^= 0x537 << i;
    }
    const fmt = ((data5 << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++) mod[8][i] = (fmt >>> (14 - i)) & 1;
    mod[8][7] = (fmt >>> 8) & 1;
    mod[8][8] = (fmt >>> 7) & 1;
    mod[7][8] = (fmt >>> 6) & 1;
    for (let i = 0; i <= 5; i++) mod[5 - i][8] = (fmt >>> (5 - i)) & 1;
    for (let i = 0; i < 8; i++) mod[8][n - 1 - i] = (fmt >>> i) & 1;
    for (let i = 0; i < 7; i++) mod[n - 1 - i][8] = (fmt >>> (14 - i)) & 1;
  }

  function writeVersionBits(mod, isFunc, n, ver) {
    if (ver < 7) return;
    let rem = ver << 12;
    for (let i = 5; i >= 0; i--) {
      if ((rem >>> (i + 12)) & 1) rem ^= 0x1f25 << i;
    }
    const bits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (bits >>> i) & 1;
      const a = Math.floor(i / 3);
      const b = n - 11 + (i % 3);
      mod[a][b] = bit;
      isFunc[a][b] = 1;
      mod[b][a] = bit;
      isFunc[b][a] = 1;
    }
  }

  function scoreQrMask(mod, n) {
    let score = 0;
    let dark = 0;
    for (let r = 0; r < n; r++) {
      let runLen = 1;
      for (let c = 0; c < n; c++) {
        dark += mod[r][c];
        if (c > 0) {
          if (mod[r][c] === mod[r][c - 1]) {
            runLen++;
            if (runLen === 5) score += 3;
            else if (runLen > 5) score += 1;
          } else {
            runLen = 1;
          }
        }
      }
    }
    for (let c = 0; c < n; c++) {
      let runLen = 1;
      for (let r = 1; r < n; r++) {
        if (mod[r][c] === mod[r - 1][c]) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runLen = 1;
        }
      }
    }
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = mod[r][c];
        if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) score += 3;
      }
    }
    const pct = Math.abs((dark * 100) / (n * n) - 50);
    score += Math.floor(pct / 5) * 10;
    return score;
  }

  function encodeQrMatrix(text) {
    const rawStr = String(text || "");
    const enc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
    const utf8Full = enc
      ? Array.from(enc.encode(rawStr))
      : Array.from(rawStr, (ch) => ch.charCodeAt(0) & 0xff);
    const originalBytes = utf8Full.length;

    let spec = null;
    for (let v = 1; v <= 10; v++) {
      const lenFieldBytes = v >= 10 ? 2 : 1;
      const overheadBytes = lenFieldBytes + 1; // 4-bit mode + len bits + 4-bit terminator
      if (utf8Full.length <= QR_VER_M[v].totalData - overheadBytes) {
        spec = QR_VER_M[v];
        break;
      }
    }
    let truncated = false;
    let utf8 = utf8Full;
    if (!spec) {
      spec = QR_VER_M[10];
      const maxCap = spec.totalData - 3;
      truncated = true;
      // Truncate cleanly on UTF-8 character boundaries (never split multi-byte chars)
      utf8 = [];
      for (const ch of rawStr) {
        const chBytes = enc ? Array.from(enc.encode(ch)) : [ch.charCodeAt(0) & 0xff];
        if (utf8.length + chBytes.length > maxCap) break;
        for (const b of chBytes) utf8.push(b);
      }
    }

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(utf8.length, spec.ver >= 10 ? 16 : 8);
    for (const b of utf8) pushBits(b, 8);
    const maxBits = spec.totalData * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < maxBits) pushBits(padBytes[pIdx++ & 1], 8);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    let maxDataBlockLen = 0;
    for (const [blkCount, dataLen] of spec.groups) {
      maxDataBlockLen = Math.max(maxDataBlockLen, dataLen);
      for (let k = 0; k < blkCount; k++) {
        const slice = codewords.slice(offset, offset + dataLen);
        offset += dataLen;
        dataBlocks.push(slice);
        ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
      }
    }

    const finalBytes = [];
    for (let i = 0; i < maxDataBlockLen; i++) {
      for (const blk of dataBlocks) {
        if (i < blk.length) finalBytes.push(blk[i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (const ec of ecBlocks) finalBytes.push(ec[i]);
    }

    const n = spec.size;
    const baseMod = Array.from({ length: n }, () => new Int8Array(n));
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    function setFunc(r, c, dark) {
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      baseMod[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    function drawFinder(tr, tc) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr;
          const c = tc + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inBox && (border || core));
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === n - 7) || (ar === n - 7 && ac === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    setFunc(n - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, n - 1 - i, false);
      setFunc(n - 1 - i, 8, false);
    }
    writeVersionBits(baseMod, isFunc, n, spec.ver);

    let bitPos = 0;
    const totalBitCount = finalBytes.length * 8;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < n; vert++) {
        const r = upward ? n - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitPos < totalBitCount) {
            bit = (finalBytes[bitPos >> 3] >>> (7 - (bitPos & 7))) & 1;
            bitPos++;
          }
          baseMod[r][c] = bit;
        }
      }
    }

    // Pick lowest-penalty mask from 0..7
    let bestScore = Infinity;
    let bestMod = null;
    let bestMask = 0;
    for (let m = 0; m < 8; m++) {
      const cand = baseMod.map((row) => Int8Array.from(row));
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!isFunc[r][c] && maskCondition(m, r, c)) cand[r][c] ^= 1;
        }
      }
      writeFormatBits(cand, n, m);
      const sc = scoreQrMask(cand, n);
      if (sc < bestScore) {
        bestScore = sc;
        bestMod = cand;
        bestMask = m;
      }
    }

    const totalBlocks = spec.groups.reduce((acc, g) => acc + g[0], 0);
    return {
      version: spec.ver,
      size: n,
      mask: bestMask,
      ec_codewords: spec.ecPerBlock * totalBlocks,
      modules: bestMod,
      truncated,
      original_bytes: originalBytes,
      encoded_bytes: utf8.length,
      warning: truncated
        ? `Payload (${originalBytes} B) exceeded QR v10-M capacity (${spec.totalData - 3} B) and was safely truncated at UTF-8 boundary.`
        : null,
    };
  }

  function buildQrPath(qr, originX, originY, cell) {
    let d = "";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          const x = originX + c * cell;
          const y = originY + r * cell;
          d += `M${x} ${y}h${cell}v${cell}h-${cell}z`;
        }
      }
    }
    return d;
  }

  const STICKER_THEMES = {
    paper: { bg: "#fffdf9", frame: "#1c1815", ink: "#1c1815", sub: "#655b51", badgeBg: "#b84414", badgeInk: "#ffffff", qrBg: "#ffffff", qrInk: "#12100e" },
    espresso: { bg: "#1a1613", frame: "#d9c9b2", ink: "#f7f2e8", sub: "#bcae9d", badgeBg: "#c95b2b", badgeInk: "#ffffff", qrBg: "#ffffff", qrInk: "#12100e" },
    terracotta: { bg: "#f6e9dc", frame: "#8d3411", ink: "#241711", sub: "#694537", badgeBg: "#1c6b43", badgeInk: "#ffffff", qrBg: "#ffffff", qrInk: "#12100e" },
  };

  function generateTableStickerSvg(opts) {
    const cfg = opts || {};
    const restaurant = String(cfg.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name).slice(0, 34);
    const tableLabel = String(cfg.table_label || "Table 01").slice(0, 18);
    const targetUrl = String(cfg.target_url || "https://bellavista.example/menu.html?table=Table+01").trim();
    const theme = STICKER_THEMES[cfg.theme] || STICKER_THEMES.paper;
    const zh = String(cfg.lang || "en").toLowerCase().startsWith("zh");
    const ctaText = zh ? "扫码浏览实时菜单 · 过敏原筛选 · 零抽成点单" : "SCAN FOR LIVE MENU · ALLERGEN FILTER · 0% FEE ORDER";
    const subText = zh ? "WhatsApp 直达后厨 · 无需下载 App" : "Direct WhatsApp Kitchen Order · No App Required";

    const qr = encodeQrMatrix(targetUrl);
    const cardW = 360;
    const cardH = 480;
    const qrBoxSize = 236;
    const quiet = 4;
    const totalMods = qr.size + quiet * 2;
    const cell = Number((qrBoxSize / totalMods).toFixed(3));
    const renderedQrDim = cell * qr.size;
    const qrBoxX = (cardW - qrBoxSize) / 2;
    const qrBoxY = 122;
    const qrOriginX = Number((qrBoxX + (qrBoxSize - renderedQrDim) / 2).toFixed(2));
    const qrOriginY = Number((qrBoxY + (qrBoxSize - renderedQrDim) / 2).toFixed(2));
    const qrPath = buildQrPath(qr, qrOriginX, qrOriginY, cell);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cardW} ${cardH}" width="${cardW}" height="${cardH}" role="img" aria-label="${escapeHtml(restaurant)} ${escapeHtml(tableLabel)} QR Table Tent">`
      + `<rect width="${cardW}" height="${cardH}" rx="18" fill="${theme.bg}"/>`
      + `<rect x="12" y="12" width="${cardW - 24}" height="${cardH - 24}" rx="12" fill="none" stroke="${theme.frame}" stroke-width="1.5" stroke-opacity="0.35"/>`
      + `<path d="M12 28V12h16M332 12h16v16M12 452v16h16M348 452v16h-16" fill="none" stroke="${theme.frame}" stroke-width="2"/>`
      + `<rect x="${(cardW - 140) / 2}" y="28" width="140" height="30" rx="15" fill="${theme.badgeBg}"/>`
      + `<text x="${cardW / 2}" y="48" text-anchor="middle" fill="${theme.badgeInk}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="13" font-weight="800" letter-spacing="1.2">${escapeHtml(tableLabel.toUpperCase())}</text>`
      + `<text x="${cardW / 2}" y="94" text-anchor="middle" fill="${theme.ink}" font-family="Georgia,serif" font-size="21" font-weight="700">${escapeHtml(restaurant)}</text>`
      + `<rect x="${qrBoxX}" y="${qrBoxY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="12" fill="${theme.qrBg}" stroke="${theme.frame}" stroke-width="1.5" stroke-opacity="0.22"/>`
      + `<path d="${qrPath}" fill="${theme.qrInk}"/>`
      + `<text x="${cardW / 2}" y="394" text-anchor="middle" fill="${theme.ink}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="10.5" font-weight="800" letter-spacing="0.6">${escapeHtml(ctaText)}</text>`
      + `<text x="${cardW / 2}" y="418" text-anchor="middle" fill="${theme.sub}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="11.5" font-weight="500">${escapeHtml(subText)}</text>`
      + `<line x1="60" y1="438" x2="300" y2="438" stroke="${theme.frame}" stroke-opacity="0.18" stroke-width="1"/>`
      + `<text x="${cardW / 2}" y="456" text-anchor="middle" fill="${theme.sub}" font-family="ui-monospace,Consolas,monospace" font-size="10">ISO 18004 V${qr.version} · ECC-M · ${qr.size}x${qr.size}</text>`
      + `</svg>`;

    return {
      table: tableLabel,
      target_url: targetUrl,
      qr_version: qr.version,
      matrix_dim: `${qr.size}x${qr.size}`,
      ec_level: "M (15% Reed-Solomon GF256)",
      svg_bytes: svg.length,
      svg_markup: svg,
    };
  }

  function generateTableQrSvg(payload) {
    const cfg = safeJsonParse(payload) || {};
    const baseUrl = String(cfg.menu_url || cfg.menu_base_url || DEFAULT_MENU_SPEC.menu_base_url).trim();
    const restaurant = String(cfg.restaurant_name || DEFAULT_MENU_SPEC.restaurant_name);
    const theme = cfg.theme || "paper";
    const lang = cfg.lang || "en";
    const tables = Array.isArray(cfg.tables) && cfg.tables.length > 0
      ? cfg.tables.slice(0, 20)
      : ["Table 01", "Table 02", "Table 03", "Table 04"];

    const stickers = tables.map((tbl) => {
      const sep = baseUrl.includes("?") ? "&" : "?";
      const targetUrl = `${baseUrl}${sep}table=${encodeURIComponent(String(tbl))}`;
      return generateTableStickerSvg({
        restaurant_name: restaurant,
        table_label: String(tbl),
        target_url: targetUrl,
        theme,
        lang,
      });
    });

    return {
      encoder: "Pure-JS ISO/IEC 18004 QR Code (V1..V10 Byte Mode + GF256 Reed-Solomon ECC-M)",
      tables_generated: stickers.length,
      primary_svg: stickers[0].svg_markup,
      stickers,
    };
  }

  function generateBatchTableSheetSvg(opts) {
    const cfg = opts || {};
    const res = generateTableQrSvg(cfg);
    const cols = 2;
    const rows = Math.ceil(res.stickers.length / cols);
    const cellW = 360;
    const cellH = 480;
    const pad = 28;
    const totalW = cols * cellW + (cols + 1) * pad;
    const totalH = rows * cellH + (rows + 1) * pad;

    const placed = res.stickers.map((st, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = pad + col * (cellW + pad);
      const y = pad + row * (cellH + pad);
      const inner = st.svg_markup.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
      return `<g transform="translate(${x},${y})">${inner}</g>`;
    }).join("");

    const sheetSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}"><rect width="${totalW}" height="${totalH}" fill="#ede6d9"/>${placed}</svg>`;
    return {
      tables_generated: res.stickers.length,
      sheet_svg: sheetSvg,
      sheet_bytes: sheetSvg.length,
    };
  }

  // ============================================================================
  // Standalone Zero-Dependency Offline Guest Ordering HTML Micro-Site Exporter
  // ============================================================================
  function exportStandaloneMenuHtml(payload, opts) {
    const spec = normalizeMenuSpec(payload);
    const summary = buildMenuSummary(spec);
    const lang = (opts && opts.lang) || "en";
    const zh = String(lang).toLowerCase().startsWith("zh");
    const digits = spec.whatsapp_phone.replace(/\D+/g, "") || "14155550198";
    const restName = zh ? (spec.restaurant_name_zh || spec.restaurant_name) : spec.restaurant_name;
    const tagline = zh ? (spec.tagline_zh || spec.tagline_en) : spec.tagline_en;
    const hours = zh ? (spec.hours_zh || spec.hours_en) : spec.hours_en;

    const bundleData = {
      lang: zh ? "zh" : "en",
      restaurant_name: restName,
      tagline,
      hours,
      whatsapp_digits: digits,
      currency_symbol: spec.currency_symbol,
      tax_bps: spec.tax_bps,
      table_label: spec.table_label,
      order_mode: spec.order_mode,
      logo_data_url: spec.logo_data_url,
      allergens_catalog: EU_FDA_ALLERGENS.map((a) => ({
        id: a.id,
        code: a.code,
        label: zh ? a.short_zh : a.short_en,
      })),
      dietary_catalog: DIETARY_TAGS.map((d) => ({
        id: d.id,
        label: zh ? d.name_zh : d.name_en,
      })),
      items: spec.items.map((it) => ({
        id: it.id,
        category: zh ? (it.category_zh || it.category) : it.category,
        name: zh ? (it.name_zh || it.name) : it.name,
        description: zh ? (it.description_zh || it.description) : it.description,
        price_cents: it.price_cents,
        allergens: it.allergens,
        dietary: it.dietary,
        chef_pick: it.chef_pick,
        sold_out: it.sold_out,
        photo_data_url: it.photo_data_url,
        modifiers: it.modifiers.map((m) => ({
          id: m.id,
          label: zh ? (m.label_zh || m.label) : m.label,
          delta_cents: m.delta_cents,
        })),
        selected_modifier: it.selected_modifier,
      })),
    };

    const jsonLiteral = JSON.stringify(bundleData).replace(/</g, "\\u003c");
    const html = `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<title>${escapeHtml(restName)} — ${zh ? "扫码零抽成菜单" : "Direct Zero-Commission Menu"}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f6f1e7;color:#1c1815;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC","Microsoft YaHei UI",sans-serif;line-height:1.45}
.shell{max-width:560px;margin:0 auto;padding:16px 14px 124px}
.head{background:#fffdf9;border:1.5px solid #d9cebc;border-radius:16px;padding:18px;margin-bottom:14px}
.head-top{display:flex;align-items:center;gap:12px}
.logo{width:52px;height:52px;border-radius:12px;object-fit:cover;border:1px solid #d9cebc;background:#f0e7d8;flex:none}
h1{margin:0;font-family:Georgia,serif;font-size:22px;line-height:1.2}
.sub{margin:4px 0 0;font-size:13px;color:#5c5248}
.mode-bar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center}
.pill{border:1.5px solid #1c1815;background:#fff;color:#1c1815;border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer}
.pill.active{background:#1c1815;color:#fff}
.table-input{border:1.5px solid #c9bca7;border-radius:999px;padding:6px 12px;font-size:13px;width:128px;background:#fff}
.filter-box{background:#fffdf9;border:1.5px solid #d9cebc;border-radius:14px;padding:12px 14px;margin-bottom:14px}
.filter-title{font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#665c52;margin-bottom:8px}
.chip-row{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid #cbbda8;background:#f7f2e8;color:#3d352e;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer}
.chip.excl{background:#b42318;color:#fff;border-color:#b42318}
.chip.diet{background:#1c6b43;color:#fff;border-color:#1c6b43}
.cat{margin:18px 0 8px;font-family:Georgia,serif;font-size:17px;border-bottom:1px solid #d9cebc;padding-bottom:4px}
.dish{background:#fffdf9;border:1.5px solid #dfd5c4;border-radius:14px;padding:14px;margin-bottom:10px;display:flex;gap:12px;justify-content:space-between}
.dish.out{opacity:.55}
.thumb{width:76px;height:76px;border-radius:10px;object-fit:cover;flex:none;border:1px solid #dfd5c4}
.dish-main{flex:1;min-width:0}
.dish-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.dish-name{font-weight:800;font-size:15px;overflow-wrap:anywhere;word-break:break-word}
.price{font-family:ui-monospace,Consolas,monospace;font-weight:800;color:#b84414;white-space:nowrap}
.desc{margin:4px 0 8px;font-size:12.5px;color:#5c5248}
.badges{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}
.b{font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:#f1eadc;color:#4e453d}
.b.pick{background:#996b1f;color:#fff}
.b.allg{background:#fdeceb;color:#9b1c1c}
.b.sold{background:#1c1815;color:#fff}
.controls{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.mod-sel{border:1px solid #c9bca7;border-radius:8px;padding:5px 8px;font-size:12px;background:#fff;max-width:190px}
.qty-box{display:inline-flex;align-items:center;gap:8px}
.qbtn{width:34px;height:34px;border-radius:9px;border:1.5px solid #1c1815;background:#fff;font-weight:800;font-size:16px;cursor:pointer}
.qbtn:disabled{opacity:.35;cursor:not-allowed}
.note-box{width:100%;margin-top:12px;border:1.5px solid #c9bca7;border-radius:10px;padding:10px;font-size:13px;background:#fff}
.bar{position:fixed;left:0;right:0;bottom:0;background:#1c1815;color:#fff;padding:12px 16px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -4px 18px rgba(0,0,0,.18)}
.bar-in{max-width:540px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px}
.wa-go{display:inline-flex;align-items:center;justify-content:center;padding:12px 18px;border-radius:11px;background:#1c6b43;color:#fff;text-decoration:none;font-weight:800;font-size:14px;white-space:nowrap}
.wa-go.empty{background:#524b44;pointer-events:none}
</style>
</head>
<body>
<div class="shell">
  <header class="head">
    <div class="head-top">
      ${spec.logo_data_url ? `<img class="logo" src="${escapeHtml(spec.logo_data_url)}" alt="${escapeHtml(restName)}"/>` : ""}
      <div>
        <h1>${escapeHtml(restName)}</h1>
        <p class="sub">${escapeHtml(tagline)} · ${escapeHtml(hours)}</p>
      </div>
    </div>
    <div class="mode-bar">
      <button type="button" class="pill" id="m-dine">${zh ? "堂食点单" : "Dine-In"}</button>
      <button type="button" class="pill" id="m-pick">${zh ? "外带自提" : "Takeaway"}</button>
      <input class="table-input" id="tbl-in" value="${escapeHtml(spec.table_label)}" aria-label="${zh ? "桌号" : "Table"}"/>
    </div>
  </header>
  <section class="filter-box">
    <div class="filter-title">${zh ? "过敏原安全排除（点选即隐藏含该过敏原菜品）" : "Allergen-Free Safety Filter (Tap to Hide Dishes)"}</div>
    <div class="chip-row" id="allg-row"></div>
    <div id="filter-stat" style="margin-top:8px;font-size:12px;color:#665c52"></div>
  </section>
  <div id="menu-mount"></div>
  <input class="note-box" id="order-note" placeholder="${zh ? "忌口或过敏原备注（如：不要花生、少冰）" : "Dietary note or kitchen request (e.g. severe nut allergy)"}" />
</div>
<div class="bar">
  <div class="bar-in">
    <div>
      <div id="bar-count" style="font-size:12px;color:#d6cbb8"></div>
      <div id="bar-total" style="font-size:18px;font-weight:800;font-family:ui-monospace,Consolas,monospace"></div>
    </div>
    <a class="wa-go" id="wa-btn" href="https://wa.me/${digits}" target="_blank" rel="noopener noreferrer">${zh ? "WhatsApp 零抽成下单" : "Order via WhatsApp"}</a>
  </div>
</div>
<script>
const DATA=${jsonLiteral};
const zh=DATA.lang==="zh";
const params=new URLSearchParams(location.search);
const urlTbl=params.get("table")||params.get("t");
if(urlTbl){DATA.table_label=urlTbl;document.getElementById("tbl-in").value=urlTbl;}
const excl=new Set();
const cart={};
const mods={};
DATA.items.forEach(it=>{cart[it.id]=0;mods[it.id]=it.selected_modifier||(it.modifiers[0]&&it.modifiers[0].id)||"std";});
function fmt(c){const s=DATA.currency_symbol||"$";if(s==="¥")return s+Math.round(c/100);return s+(c/100).toFixed(2);}
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function renderFilters(){
  const row=document.getElementById("allg-row");
  row.innerHTML=DATA.allergens_catalog.map(a=>'<button type="button" class="chip'+(excl.has(a.id)?' excl':'')+'" data-a="'+a.id+'">'+(excl.has(a.id)?'✕ ':'')+esc(a.label)+'</button>').join("");
  row.querySelectorAll("button").forEach(b=>b.onclick=()=>{const id=b.dataset.a;if(excl.has(id))excl.delete(id);else excl.add(id);renderAll();});
}
function renderAll(){
  renderFilters();
  document.getElementById("m-dine").className="pill"+(DATA.order_mode==="dine_in"?" active":"");
  document.getElementById("m-pick").className="pill"+(DATA.order_mode==="pickup"?" active":"");
  const visible=DATA.items.filter(it=>!it.allergens.some(a=>excl.has(a)));
  const hidden=DATA.items.length-visible.length;
  document.getElementById("filter-stat").textContent=DATA.items.length===0?(zh?"当前菜单暂无菜品（0 道菜）":"Empty menu — no dishes listed yet"):(hidden>0?(zh?("已安全隐藏 "+hidden+" 道含所选过敏原菜品"):("Safely hiding "+hidden+" dish(es) matching excluded allergens")):(zh?"当前展示全部菜品":"Showing all menu dishes"));
  const cats=[...new Set(visible.map(i=>i.category))];
  const mount=document.getElementById("menu-mount");
  if(visible.length===0){
    mount.innerHTML='<div style="background:#fffdf9;border:1.5px solid #dfd5c4;border-radius:14px;padding:24px 16px;text-align:center;color:#5c5248;font-size:13.5px;">'+(DATA.items.length===0?(zh?"暂无菜品 — 请在菜单工作台添加菜品后重新导出。":"No dishes in this menu yet."):(zh?"当前过敏原筛选条件下暂无匹配菜品（0 道可点），请取消部分过敏原选项。":"No dishes match the active allergen filter (0 dishes). Clear a filter above."))+'</div>';
    updateBar();
    return;
  }
  mount.innerHTML=cats.map(cat=>{
    const items=visible.filter(i=>i.category===cat);
    return '<h2 class="cat">'+esc(cat)+'</h2>'+items.map(it=>{
      const mod=(it.modifiers.find(m=>m.id===mods[it.id])||it.modifiers[0]||{label:"",delta_cents:0});
      const unit=Math.max(0,it.price_cents+(mod.delta_cents||0));
      const q=cart[it.id]||0;
      const allgBadges=it.allergens.map(aid=>{const f=DATA.allergens_catalog.find(x=>x.id===aid);return '<span class="b allg">'+esc(f?f.label:aid)+'</span>';}).join("");
      const modHtml=it.modifiers.length>1?'<select class="mod-sel" data-mid="'+esc(it.id)+'">'+it.modifiers.map(m=>'<option value="'+esc(m.id)+'"'+(m.id===mod.id?' selected':'')+'>'+esc(m.label)+(m.delta_cents?(' ('+(m.delta_cents>0?'+':'')+esc(fmt(m.delta_cents))+')'):'')+'</option>').join("")+'</select>':'<span></span>';
      return '<article class="dish'+(it.sold_out?' out':'')+'">'+(it.photo_data_url?'<img class="thumb" src="'+esc(it.photo_data_url)+'" alt="'+esc(it.name)+'"/>':'')+'<div class="dish-main"><div class="dish-top"><span class="dish-name">'+esc(it.name)+'</span><span class="price">'+esc(fmt(unit))+'</span></div><p class="desc">'+esc(it.description)+'</p><div class="badges">'+(it.chef_pick?'<span class="b pick">'+(zh?"主厨推荐":"Chef Pick")+'</span>':'')+(it.sold_out?'<span class="b sold">'+(zh?"已售罄":"86\\'d Sold Out")+'</span>':'')+allgBadges+'</div><div class="controls">'+modHtml+'<div class="qty-box"><button type="button" class="qbtn" data-d="-1" data-id="'+esc(it.id)+'"'+(it.sold_out||q<=0?' disabled':'')+'>−</button><span>'+q+'</span><button type="button" class="qbtn" data-d="1" data-id="'+esc(it.id)+'"'+(it.sold_out?' disabled':'')+'>+</button></div></div></div></article>';
    }).join("");
  }).join("");
  mount.querySelectorAll(".mod-sel").forEach(s=>s.onchange=()=>{mods[s.dataset.mid]=s.value;renderAll();});
  mount.querySelectorAll(".qbtn").forEach(b=>b.onclick=()=>{const id=b.dataset.id;cart[id]=Math.max(0,(cart[id]||0)+Number(b.dataset.d));renderAll();});
  updateBar();
}
function updateBar(){
  let sub=0,cnt=0;
  const tbl=document.getElementById("tbl-in").value||DATA.table_label;
  const note=document.getElementById("order-note").value||"";
  const lines=[(zh?"点单确认 — ":"Order — ")+DATA.restaurant_name,(DATA.order_mode==="pickup"?(zh?"方式: 外带自提":"Mode: Takeaway"):(zh?"方式: 堂食 · ":"Mode: Dine-in · ")+tbl),"---"];
  DATA.items.forEach(it=>{
    const q=cart[it.id]||0;if(q<=0||it.sold_out)return;
    const mod=it.modifiers.find(m=>m.id===mods[it.id])||it.modifiers[0]||{label:"",delta_cents:0};
    const unit=Math.max(0,it.price_cents+(mod.delta_cents||0));
    sub+=unit*q;cnt+=q;
    lines.push(q+"x "+it.name+(mod.label?" ["+mod.label+"]":"")+" — "+fmt(unit*q));
  });
  const tax=Math.round(sub*DATA.tax_bps/10000),tot=sub+tax;
  lines.push("---",(zh?"税费: ":"Tax: ")+fmt(tax),(zh?"合计: ":"Total: ")+fmt(tot));
  if(note)lines.push((zh?"备注: ":"Note: ")+note);
  document.getElementById("bar-count").textContent=zh?(cnt+" 件菜品 · 含税"):(cnt+" item(s) · incl. tax");
  document.getElementById("bar-total").textContent=fmt(tot);
  const btn=document.getElementById("wa-btn");
  btn.className="wa-go"+(cnt===0?" empty":"");
  btn.href="https://wa.me/"+DATA.whatsapp_digits+"?text="+encodeURIComponent(lines.join("\\n"));
}
document.getElementById("m-dine").onclick=()=>{DATA.order_mode="dine_in";renderAll();};
document.getElementById("m-pick").onclick=()=>{DATA.order_mode="pickup";renderAll();};
document.getElementById("tbl-in").oninput=updateBar;
document.getElementById("order-note").oninput=updateBar;
renderAll();
</script>
</body>
</html>`;

    return {
      schema: "KOVA_MENU_STANDALONE_OFFLINE_HTML_V2",
      restaurant_name: restName,
      items_bundled: spec.items.length,
      grand_total_formatted: summary.grand_total_formatted,
      external_dependencies: 0,
      html_bytes: html.length,
      standalone_html: html,
    };
  }

  // Backward-compatible alias
  function exportOfflineMenuHtml(payload, opts) {
    return exportStandaloneMenuHtml(payload, opts);
  }

  const API = {
    EU_FDA_ALLERGENS,
    DIETARY_TAGS,
    RESTAURANT_TEMPLATES,
    DEFAULT_MENU_SPEC,
    cloneTemplate,
    normalizeMenuSpec,
    normalizeItem,
    formatCents,
    filterGuestMenu,
    computeMenuEngineering,
    buildMenuSummary,
    generateWhatsappOrder,
    encodeQrMatrix,
    generateTableStickerSvg,
    generateTableQrSvg,
    generateBatchTableSheetSvg,
    exportStandaloneMenuHtml,
    exportOfflineMenuHtml,
  };

  root.KovaMenuEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : window);
