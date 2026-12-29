/* Sterile Frontend Controller for 2.2 KB Zero-Import WASM32 Dual-Shell Logic Chip */
(function () {
  "use strict";

  const ARCHETYPES = [
    { code: "CHIP-00", en: "Zen Silicon Sleeper", zh: "超低功耗·佛系休眠晶振", roastEn: "Zero thermal throttling. Drama bounces right off your heatsink.", roastZh: "散热稳得像冰块，天塌下来你也能先睡个午觉再说。" },
    { code: "CHIP-01", en: "2AM Overthink Capacitor", zh: "凌晨两点·过载内耗电容", roastEn: "Quiet all day, then compiles 47 imaginary worst-case futures at 02:14 AM.", roastZh: "白天沉默寡言，凌晨两点脑内自动编译 47 种社死未来。" },
    { code: "CHIP-02", en: "Office Poker-Face Resistor", zh: "工位假装稳定·高阻态电阻", roastEn: "External voltage reads 'totally fine' while internal core sits at 98°C.", roastZh: "表面回复「好的收到」，内部核心已经烧到 98°C 随时起飞。" },
    { code: "CHIP-03", en: "Burnout Martyr Rectifier", zh: "一边崩溃一边干活·整流器", roastEn: "Cries in 4K while still delivering the cleanest spreadsheet on the team.", roastZh: "嘴上喊着明天就辞职，手上的活还是全组交得最漂亮的。" },
    { code: "CHIP-04", en: "Deadpan Meme Oscillator", zh: "黑色幽默·自嘲震荡晶振", roastEn: "Turns existential dread into group-chat punchlines in under 300ms.", roastZh: "把所有人生重压在 0.3 秒内转换成群聊爆笑地狱梗。" },
    { code: "CHIP-05", en: "Chaotic Indecision Mux", zh: "选择困难·随机多路复用器", roastEn: "Takes 40 minutes to pick lunch, then buys a flight at midnight in 3 seconds.", roastZh: "选午饭纠结四十分钟，半夜冲动消费三秒就付完款。" },
    { code: "CHIP-06", en: "Velvet Sarcasm Amplifier", zh: "礼貌阴阳·精密运放芯片", roastEn: "Polite enough for HR, sharp enough to leave someone thinking for 3 days.", roastZh: "礼貌到 HR 挑不出毛病，毒舌到对方三天后才反应过来。" },
    { code: "CHIP-07", en: "High-Voltage Hustle Rebel", zh: "拒绝画饼·反内卷高压管", roastEn: "Allergic to buzzwords. Detects fake urgency faster than an oscilloscope.", roastZh: "对画大饼严重过敏，识破假装紧急需求比示波器还快。" },
    { code: "CHIP-08", en: "Soft-Hearted Signal Sponge", zh: "高敏共情·弱信号接收芯", roastEn: "Picks up a 1% tone shift in a 2-word text message and spirals smoothly.", roastZh: "别人回个「嗯」没加波浪号，你都能反推出整部悬疑片。" },
    { code: "CHIP-09", en: "Midnight Romantic Short-Circuit", zh: "恋爱脑边缘·瞬态短路芯", roastEn: "Gives Olympic-level advice to friends, ignores every single red flag for self.", roastZh: "给闺蜜当军师句句诺贝尔奖，轮到自己三秒原地短路。" },
    { code: "CHIP-0A", en: "Silent Over-Deliverer Core", zh: "表面摸鱼·暗中兜底核", roastEn: "Looks permanently offline until crisis hits, then fixes everything in 9 minutes.", roastZh: "平时像断网挂机，真出大事故时 9 分钟单手拯救全场。" },
    { code: "CHIP-0B", en: "Perfectionist Thermal Throttler", zh: "完美主义·自我锁频核心", roastEn: "Won't ship at 99% because one pixel feels morally suspicious.", roastZh: "因为一个像素看着不顺眼，能把成品压在手里打磨到天亮。" },
    { code: "CHIP-0C", en: "Wildcard Chaos Engine", zh: "精神状态领先·随机爆发核", roastEn: "Unpredictable in the best way. Zero algorithm can model your Tuesday.", roastZh: "精神状态遥遥领先，连最强的推荐算法都猜不到你下秒干嘛。" },
    { code: "CHIP-0D", en: "Doomscroll Quantum Gate", zh: "刷屏失眠·量子纠缠门", roastEn: "Simultaneously exhausted and refusing to go to sleep out of pure spite.", roastZh: "同时处于极度困倦与绝不肯闭眼的量子叠加态。" },
    { code: "CHIP-0E", en: "Iron-Will Softie Hybrid", zh: "嘴硬心软·双极性晶体管", roastEn: "Says 'I don't care' with 100% conviction while secretly fixing the problem.", roastZh: "嘴上说着关我屁事，背地里已经悄悄把坑全填平了。" },
    { code: "CHIP-0F", en: "Apex Cyber-Malo Overlord", zh: "满载赛博吗喽·终极主控芯", roastEn: "Maximum overload, maximum comedy. Still standing when lesser boards fry.", roastZh: "全引脚拉满的顶级赛博吗喽——别的主板早冒烟了，你还能边笑边跑。" }
  ];

  const SYNERGY_MODES = [
    { code: "SUPERCONDUCTOR", en: "SUPERCONDUCTOR RESONANCE", zh: "超导零阻共鸣（天选搭子）", descEn: "Complementary pins cancel each other's heat. Ship startups or survive chaos together.", descZh: "互补引脚互相散热，属于一起搞钱或一起发疯都不会炸场的顶级搭子。" },
    { code: "SERIES_LOCK", en: "SERIES PHASE-LOCK", zh: "串联死锁震荡（欢喜冤家）", descEn: "High chemistry with occasional stubborn deadlocks. Needs one honest meme to reboot.", descZh: "默契在线但偶尔互相嘴硬死锁，发个抽象表情包就能 1 秒重启。" },
    { code: "ONEWAY_DRAIN", en: "ONE-WAY POWER DRAIN", zh: "单向供电冤大头回路", descEn: "One board is supplying 80% of the emotional voltage. Balance the load before overheating.", descZh: "其中一块主板承担了 80% 的情绪供电！建议赶紧查查谁在当冤大头。" },
    { code: "CAPACITOR_BLOW", en: "CAPACITOR BLOWOUT WARNING", zh: "双倍过载·当场炸电容", descEn: "Both boards spike on the exact same hot pins. Iconic drama, zero chill.", descZh: "两块主板在完全相同的引脚一起过载——极度上头，但极其容易当场冒烟。" }
  ];

  const FUSE_VERDICTS = [
    { en: "HOLD STEADY · Keep circuit closed. Wait for one more real signal before moving.", zh: "【保持闭合】压力未达熔断线，再观察一个真实信号再出手。" },
    { en: "COOL-DOWN 24H · Put phone down for 24h. Do not send that paragraph tonight.", zh: "【24小时散热隔离】今晚立刻放下手机，绝不许发那段小作文。" },
    { en: "CUT LOSS NOW · Sunk cost trap detected. Redirect voltage back to yourself.", zh: "【立即止损切轨】检测到沉没成本陷阱，马上把电量撤回给自己。" },
    { en: "HARD BREAKER TRIPPED · System takes full blame: walk away tonight guilt-free.", zh: "【硬熔断已切断】系统替你全权背锅：今晚直接拒绝/转身，无需内耗！" }
  ];

  const SEASON_NAMES = [
    ["Light Spring", "浅春型"], ["True Spring", "暖春型"], ["Bright Spring", "净春型"],
    ["Light Summer", "浅夏型"], ["True Summer", "冷夏型"], ["Soft Summer", "柔夏型"],
    ["Soft Autumn", "柔秋型"], ["True Autumn", "暖秋型"], ["Deep Autumn", "深秋型"],
    ["Deep Winter", "深冬型"], ["True Winter", "冷冬型"], ["Bright Winter", "净冬型"]
  ];
  const PET_ARCHS = [
    ["Zen Loaf", "佛系面包团"], ["3AM Zoomie Rocket", "凌晨三点跑酷火箭"], ["Velcro Shadow", "粘人小跟屁虫"],
    ["Chaos Cuddle Gremlin", "粘人拆家双修怪"], ["Treat Accountant", "精准算账干饭王"], ["Snack Parkour Ninja", "为粮飞檐走壁侠"],
    ["Emotional Support Foodie", "治愈系干饭贴贴精"], ["Apex Sovereign Boss", "全家唯一真老板"]
  ];
  const OMNI_SPECS = {
    color: {
      fn: "seasonal_color_12",
      en: "12-Season Color Analysis Matrix (Beauty / Style)",
      zh: "12 季色彩季型与对比度诊断芯（颜值穿搭域）",
      inputs: [
        { k: "Undertone / 冷暖底调", min: 0, max: 2, val: 2 },
        { k: "Depth / 肤发深浅", min: 0, max: 3, val: 1 },
        { k: "Chroma / 彩度明艳", min: 0, max: 3, val: 3 },
        { k: "Contrast / 五官对比度", min: 0, max: 3, val: 2 },
        { k: "Vein Hue / 血管色调", min: 0, max: 2, val: 2 },
        { k: "Iris Tone / 瞳色深浅", min: 0, max: 3, val: 1 }
      ],
      eval: (v) => {
        const p = Number(wasm.seasonal_color_12(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const sid = p % 16; const ct = Math.floor(p / 16) % 4; const glow = Math.floor(p / 64) % 128;
        const s = SEASON_NAMES[sid % 12];
        return {
          titleEn: `${s[0]} (Season #${sid + 1}/12)`, titleZh: `${s[1]}（12季型 #${sid + 1}）`,
          descEn: "0-upload deterministic facial contrast & chroma partition. Built for beauty/color web apps to replace heavy image APIs.",
          descZh: "零上传纯本地完成 12 季型与对比度分区，专为色彩/颜值创业站替代高成本视觉接口。",
          kvs: [[`${glow}/100`, "Glow Index", "显白光感分"], [["LOW", "MED", "HIGH"][ct], "Contrast", "对比度档位"], ["0.01ms", "Latency", "本地延迟"]]
        };
      }
    },
    dating: {
      fn: "situationship_redflag",
      en: "Situationship & Chat Red-Flag Index (Dating Domain)",
      zh: "暧昧失衡与聊天红旗指数芯（情感关系域）",
      inputs: [
        { k: "Reply Delay (min) / 回复延迟(分)", min: 5, max: 1440, val: 320 },
        { k: "Your Init % / 你主动占比%", min: 0, max: 100, val: 82 },
        { k: "Late-Night % / 深夜才找%", min: 0, max: 100, val: 75 },
        { k: "Flake Count / 放鸽子次数", min: 0, max: 15, val: 4 },
        { k: "Dry Reply % / 敷衍回复%", min: 0, max: 100, val: 60 },
        { k: "Mixed Signals / 忽冷忽热", min: 0, max: 10, val: 7 }
      ],
      eval: (v) => {
        const p = Number(wasm.situationship_redflag(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const sc = p % 128; const vd = Math.floor(p / 128) % 4; const days = Math.floor(p / 512) % 64;
        const labels = [["GREEN ZONE", "健康双向奔赴"], ["YELLOW FOG", "轻度暧昧迷雾"], ["ORANGE DRAIN", "单向消耗预警"], ["CRITICAL RED FLAG", "极度危险·建议断联"]];
        return {
          titleEn: `${labels[vd][0]} · ${sc}/100`, titleZh: `${labels[vd][1]} · ${sc}/100`,
          descEn: "Zero-upload private chat imbalance model — keeps private texts 100% on user's device while maximizing shareable verdict cards.",
          descZh: "聊天隐私 100% 不离本机，毫秒量化回复延迟与主动失衡，直出朋友圈/小红书爆款止损战报。",
          kvs: [[`${sc}/100`, "Red-Flag", "红旗指数"], [`${days}d`, "No-Contact", "建议断联冷却"], ["0 Upload", "Privacy", "隐私零上传"]]
        };
      }
    },
    career: {
      fn: "true_hourly_runway",
      en: "Anti-Hustle True Hourly Wage & Quit Runway (Career/FIRE)",
      zh: "反内卷真实时薪与裸辞底气芯（职场搞钱域）",
      inputs: [
        { k: "Net Monthly ($) / 税后月薪", min: 500, max: 20000, val: 4000 },
        { k: "Work Hrs/Wk / 周工时", min: 20, max: 90, val: 52 },
        { k: "Commute Hrs/Wk / 周通勤", min: 0, max: 30, val: 10 },
        { k: "Unpaid OT Hrs / 隐性加班", min: 0, max: 30, val: 8 },
        { k: "Savings ($) / 现金存款", min: 0, max: 300000, val: 36000 },
        { k: "Monthly Burn ($) / 月开销", min: 300, max: 15000, val: 3000 }
      ],
      eval: (v) => {
        const p = Number(wasm.true_hourly_runway(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const hc = p % 100000; const rw = Math.floor(p / 100000) % 256; const gr = Math.floor(p / 25600000) % 4;
        const gLbl = [["TRAPPED", "高压牛马预警"], ["BUFFERING", "轻度喘息缓冲"], ["LEVERAGED", "具备跳槽底气"], ["SOVEREIGN", "随时体面裸辞"]];
        return {
          titleEn: `${gLbl[gr][0]} · $${(hc / 100).toFixed(2)}/hr`, titleZh: `${gLbl[gr][1]} · 真实时薪 $${(hc / 100).toFixed(2)}`,
          descEn: "Deducts commute & unpaid overtime to expose true hourly reality and exact survival months for FIRE / career sites.",
          descZh: "扣除通勤与隐性加班后一针见血揭露真实时薪与裸辞存活月数，高收藏职场/FIRE 站点必装引擎。",
          kvs: [[`$${(hc / 100).toFixed(2)}`, "True Wage", "真实时薪"], [`${rw} mo`, "Quit Runway", "裸辞存活月"], [gLbl[gr][0], "Status", "自由评级"]]
        };
      }
    },
    pet: {
      fn: "pet_human_age_chip",
      en: "Pet Human-Age & Behavioral Archetype Chip (Pet/Life)",
      zh: "宠物人类岁数与 8 大性格原型芯（宠物陪伴域）",
      inputs: [
        { k: "Species (0=Cat 1=Dog) / 猫狗", min: 0, max: 1, val: 1 },
        { k: "Weight (kg) / 体重(公斤)", min: 1, max: 60, val: 8 },
        { k: "Age (months) / 月龄", min: 2, max: 240, val: 60 },
        { k: "Zoomies / 跑酷疯度(0-3)", min: 0, max: 3, val: 3 },
        { k: "Clinginess / 粘人度(0-3)", min: 0, max: 3, val: 3 },
        { k: "Food Drive / 干饭执念(0-3)", min: 0, max: 3, val: 3 }
      ],
      eval: (v) => {
        const p = Number(wasm.pet_human_age_chip(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const hy = p % 128; const arch = Math.floor(p / 128) % 8; const rem = Math.floor(p / 1024) % 32;
        const pa = PET_ARCHS[arch];
        return {
          titleEn: `${hy} Human Yrs · ${pa[0]}`, titleZh: `人类 ${hy} 岁 · ${pa[1]}`,
          descEn: "Piecewise vet weight-curve age converter + 8 viral pet personality archetypes for pet brands & calculators.",
          descZh: "按猫狗体型分段兽医曲线换算人类岁数与 8 大性格原型，宠物品牌与情绪周边极高转发钩子。",
          kvs: [[`${hy} yrs`, "Human Age", "折合人类岁"], [`~${rem} yrs`, "Golden Time", "黄金陪伴余年"], [pa[0].split(" ")[0], "Archetype", "性格原型"]]
        };
      }
    },
    hook: {
      fn: "viral_hook_ctr_oracle",
      en: "3-Second Viral Hook & Thumbnail CTR Oracle (Creators)",
      zh: "短视频前 3 秒 Hook 与缩略图 CTR 预言芯（创作者域）",
      inputs: [
        { k: "Hook Arrival (sec) / 钩子秒数", min: 1, max: 12, val: 2 },
        { k: "Visual Contrast / 封面反差", min: 0, max: 100, val: 85 },
        { k: "Curiosity Gap / 好奇缺口", min: 0, max: 100, val: 88 },
        { k: "Face/Subject % / 主体占比", min: 0, max: 100, val: 70 },
        { k: "Title Words / 标题词数", min: 1, max: 20, val: 6 }
      ],
      eval: (v) => {
        const p = Number(wasm.viral_hook_ctr_oracle(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4])));
        const ctr = p % 256; const ret3 = Math.floor(p / 256) % 256; const bn = Math.floor(p / 65536) % 8;
        const bns = [["OPTIMAL", "全引脚拉满"], ["SLOW HOOK", "开头超3秒太慢"], ["WEAK GAP", "缺乏好奇缺口"], ["LOW CONTRAST", "画面反差太弱"], ["BLOATED TITLE", "标题字数过长"]];
        return {
          titleEn: `Est. CTR ${(ctr / 10).toFixed(1)}% · 3s Hold ${ret3}%`, titleZh: `预测点击 ${(ctr / 10).toFixed(1)}% · 3秒留存 ${ret3}%`,
          descEn: "Replaces expensive free-tier LLM hook graders for creator SaaS tools (1of10 / Pikzels / Submagic class).",
          descZh: "0ms 本地定位开头留存短板引脚，帮短视频/YouTube 创作者微 SaaS 省掉全部免费试算大模型成本。",
          kvs: [[`${(ctr / 10).toFixed(1)}%`, "Pred CTR", "预测点击率"], [`${ret3}%`, "3s Hold", "3秒留存分"], [bns[bn][0], "Bottleneck", "头号短板"]]
        };
      }
    },
    chaos: {
      fn: "stream_chaos_arbiter",
      en: "Livestream Dynamic Anti-Spam & Pari-Mutuel Odds Arbiter",
      zh: "直播动态防刷屏冷却溢价与赌豆赔率仲裁芯（深水直播域）",
      inputs: [
        { k: "Side A Pool / 红方池", min: 100, max: 50000, val: 1200 },
        { k: "Side B Pool / 蓝方池", min: 100, max: 50000, val: 3800 },
        { k: "Spam Rate/m / 刷屏速率", min: 0, max: 400, val: 140 },
        { k: "Base Cost (c) / 基础价(分)", min: 10, max: 2000, val: 100 },
        { k: "Combo Streak / 连击次数", min: 0, max: 40, val: 5 },
        { k: "House Fee bps / 抽水基点", min: 0, max: 1500, val: 500 }
      ],
      eval: (v) => {
        const p = Number(wasm.stream_chaos_arbiter(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const dc = p % 65536; const odds = Math.floor(p / 65536) % 2048; const tier = Math.floor(p / 134217728) % 4;
        return {
          titleEn: `Dynamic Trigger $${(dc / 100).toFixed(2)} · Odds ${(odds / 100).toFixed(2)}x`,
          titleZh: `防刷屏动态价 $${(dc / 100).toFixed(2)} · 红方赔率 ${(odds / 100).toFixed(2)}x`,
          descEn: "Zero-rounding-error Pari-Mutuel odds & surge pricing for Crowd Control / Blerp / Lumia Stream class overlays.",
          descZh: "无浮点误差实时赌豆赔率 + 高峰刷屏自动溢价控场，直插 OBS 互动层拉高单场流水。",
          kvs: [[`$${(dc / 100).toFixed(2)}`, "Surge Cost", "动态防刷价"], [`${(odds / 100).toFixed(2)}x`, "Side A Odds", "红方赔率"], [`T${tier}`, "Chaos Tier", "狂暴档位"]]
        };
      }
    },
    game: {
      fn: "daily_reflex_grid_oracle",
      en: "Daily Micro-Game Anti-Cheat Score & Signature Oracle",
      zh: "每日微游戏反作弊计分与防伪战绩签名芯（魔性微游戏域）",
      inputs: [
        { k: "Reaction (ms) / 反应耗时", min: 100, max: 1500, val: 215 },
        { k: "Win Streak / 连胜天数", min: 0, max: 120, val: 14 },
        { k: "Hints Used / 提示次数", min: 0, max: 8, val: 0 },
        { k: "Grid Mask / 战绩位图", min: 1, max: 4095, val: 1023 },
        { k: "Day Seed / 每日种子", min: 1, max: 9999, val: 2026 },
        { k: "Accuracy % / 准确率%", min: 0, max: 100, val: 98 }
      ],
      eval: (v) => {
        const p = Number(wasm.daily_reflex_grid_oracle(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const sc = p % 16384; const pm = Math.floor(p / 16384) % 1024; const sig = Math.floor(p / 16777216) % 4096;
        return {
          titleEn: `Score ${sc} · Top ${(100 - pm / 10).toFixed(1)}% · #${sig.toString(16).toUpperCase().padStart(3, "0")}`,
          titleZh: `战绩 ${sc} 分 · 全球前 ${(100 - pm / 10).toFixed(1)}% · 防伪码 #${sig.toString(16).toUpperCase().padStart(3, "0")}`,
          descEn: "Zero-backend anti-cheat scoring & verifiable Emoji grid hash for Wordle / Bandle / Human Benchmark style web games.",
          descZh: "零后端防刷榜计分与 12-bit 防伪签名，完美赋能 Wordle / 反应力 / 每日挑战独立站晒战绩裂变。",
          kvs: [[String(sc), "Score", "权威得分"], [`Top ${(100 - pm / 10).toFixed(1)}%`, "Global Rank", "全球分位"], [`0x${sig.toString(16).toUpperCase()}`, "Verify Hash", "防伪签名"]]
        };
      }
    },
    gacha: {
      fn: "blindbox_gacha_pity_ev",
      en: "Blind-Box 1/72 Secret & Soft-Pity EV Oracle (Toys/Gacha)",
      zh: "盲盒 1/72 隐藏款与二次元软保底欧非精算芯（潮玩抽卡域）",
      inputs: [
        { k: "Box Total / 端盒总数", min: 6, max: 144, val: 72 },
        { k: "Already Drawn / 已拆盒数", min: 0, max: 71, val: 18 },
        { k: "Secrets Left / 剩余隐藏", min: 0, max: 4, val: 1 },
        { k: "Pity Count / 当前垫抽数", min: 0, max: 89, val: 76 },
        { k: "Pull Cost ($) / 单抽价", min: 1, max: 50, val: 12 },
        { k: "Luck Seed / 玄学种子", min: 1, max: 997, val: 88 }
      ],
      eval: (v) => {
        const p = Number(wasm.blindbox_gacha_pity_ev(BigInt(v[0]), BigInt(v[1]), BigInt(v[2]), BigInt(v[3]), BigInt(v[4]), BigInt(v[5])));
        const bps = p % 16384; const ev = Math.floor(p / 16384) % 16384; const lt = Math.floor(p / 268435456) % 4;
        const lLbl = [["CURSED", "非酋预警·快停手"], ["MORTAL", "普通打工人血统"], ["LUCKY", "欧气微醺·可冲一发"], ["SSR EMPEROR", "天选欧皇·立刻端盒"]];
        return {
          titleEn: `${lLbl[lt][0]} · Next Hit ${(bps / 100).toFixed(2)}%`, titleZh: `${lLbl[lt][1]} · 下一发命中 ${(bps / 100).toFixed(2)}%`,
          descEn: "Exact hypergeometric remaining-box odds + 74-90 soft-pity expected spend for blind-box trackers & gacha simulators.",
          descZh: "精确超几何端盒剩余概率 + 74–90 软保底期望成本，专治盲盒上头与抽卡模拟器算力需求。",
          kvs: [[`${(bps / 100).toFixed(2)}%`, "Next Hit", "下发隐藏率"], [`$${ev}`, "Expected EV", "保底期望花费"], [lLbl[lt][0], "Bloodline", "欧非鉴定"]]
        };
      }
    }
  };
  let activeOmni = "color";

  let wasm = null;
  let audioCtx = null;
  let liveState = { hype: 18, state: 0, alert: 0, pins: 0, streak: 0, thr: 80 };
  let waveHistory = new Array(80).fill(18);
  let lastQuiz = { arch: 15, mask: 63, rarityPm: 28, stab: 42 };
  let partnerData = null;

  function isZh() {
    return document.documentElement.getAttribute("data-lang") === "zh";
  }

  function playRelaySound(level) {
    const toggle = document.getElementById("lc-sound-toggle");
    if (toggle && !toggle.checked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (level >= 3) {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.22);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.28);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(level === 2 ? 780 : 440, now);
        osc.frequency.exponentialRampToValueAtTime(level === 2 ? 980 : 620, now + 0.08);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch (_) {}
  }

  function drawScope() {
    const canvas = document.getElementById("lc-scope-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // Threshold line
    const thrY = h - (liveState.thr / 100) * (h - 18) - 9;
    ctx.strokeStyle = "rgba(248,113,113,0.55)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(0, thrY); ctx.lineTo(w, thrY); ctx.stroke();
    ctx.setLineDash([]);

    // Waveform
    const tripped = liveState.state >= 3;
    ctx.strokeStyle = tripped ? "#f87171" : "#22d3ee";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < waveHistory.length; i++) {
      const px = (i / (waveHistory.length - 1)) * w;
      const py = h - (waveHistory[i] / 100) * (h - 18) - 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function renderLiveWidget(evType) {
    const frame = document.getElementById("lc-obs-widget");
    const stateEl = document.getElementById("lc-obs-state");
    const metaEl = document.getElementById("lc-obs-meta");
    const verdictEl = document.getElementById("lc-obs-verdict");
    if (!frame) return;

    const labels = ["IDLE", "WARM", "OVERLOAD", "TRIPPED BREAKER"];
    frame.classList.toggle("is-tripped", liveState.state >= 3);
    stateEl.textContent = `${labels[liveState.state]} · ${liveState.hype}%`;
    metaEl.textContent = `THR ${liveState.thr}% · STREAK ${liveState.streak}`;

    document.querySelectorAll("#lc-obs-pins .lc-pin").forEach((el) => {
      const bit = Number(el.getAttribute("data-bit"));
      el.classList.toggle("is-lit", (liveState.pins & bit) !== 0);
    });

    if (liveState.state >= 3) {
      verdictEl.innerHTML = `<span class="t-en" style="color:#fecaca">🚨 BREAKER TRIPPED! Red-flag / Hype limit shattered — trigger clip now!</span><span class="t-zh" style="color:#fecaca">🚨 逻辑熔断触发！红旗/热度直接打穿主板，快截切片！</span>`;
    } else if (evType === 3) {
      verdictEl.innerHTML = `<span class="t-en">🚩 Red-flag pin spiked (+26%). One more excuse blows the fuse!</span><span class="t-zh">🚩 恋爱脑/画饼引脚飙升！再补一句借口主板直接冒烟！</span>`;
    } else if (evType === 2) {
      verdictEl.innerHTML = `<span class="t-en">🎁 Gift combo logged at 0.01ms local latency.</span><span class="t-zh">🎁 礼物连击已 0.01ms 端侧锁定，热度拉升中。</span>`;
    } else if (evType === 4) {
      verdictEl.innerHTML = `<span class="t-en">🔥 10k-viewer raid absorbed locally — zero server lag.</span><span class="t-zh">🔥 万人查房冲击已被 2.2 KB 芯片端侧硬扛，零延迟不卡顿。</span>`;
    } else {
      verdictEl.innerHTML = `<span class="t-en">Signal nominal. Waiting for chat burst or gift spike...</span><span class="t-zh">主板信号平稳，等待连麦红旗或弹幕礼物脉冲...</span>`;
    }
    drawScope();
  }

  function injectLiveEvent(evType) {
    if (!wasm) return;
    const gift = evType === 2 ? 500 : (evType === 4 ? 1000 : 0);
    const vel = evType === 1 ? 180 : (evType === 4 ? 420 : 60);
    if (evType > 0) liveState.streak += 1;
    const packed = Number(wasm.live_breaker_eval(
      BigInt(evType), BigInt(gift), BigInt(vel),
      BigInt(liveState.hype), BigInt(liveState.streak), BigInt(liveState.thr)
    ));
    liveState.hype = packed % 128;
    liveState.state = Math.floor(packed / 128) % 8;
    liveState.alert = Math.floor(packed / 1024) % 8;
    liveState.pins = Math.floor(packed / 8192) % 64;
    waveHistory.push(liveState.hype);
    if (waveHistory.length > 80) waveHistory.shift();
    if (evType > 0) playRelaySound(liveState.alert || 1);
    renderLiveWidget(evType);
  }

  function updateStartupCalculators() {
    if (!wasm) return;
    const txCnt = Math.max(100, Number(document.getElementById("lc-tx-cnt")?.value || 25000));
    const txCents = Math.max(10, Math.round(Number(document.getElementById("lc-tx-usd")?.value || 1) * 100));
    const savedCents = Number(wasm.micro_fee_savings(BigInt(txCnt), BigInt(txCents)));
    const roiCents = Number(wasm.live_roi_attrib(500n, 1400n, BigInt(Math.round(txCnt / 25)), BigInt(txCents), 100n));
    const savedEl = document.getElementById("lc-fee-saved-val");
    const roiEl = document.getElementById("lc-roi-lift-val");
    if (savedEl) savedEl.textContent = `$${Math.round(savedCents / 100).toLocaleString()}/mo`;
    if (roiEl) roiEl.textContent = `$${Math.round(roiCents / 100).toLocaleString()}`;

    const runs = Math.max(1000, Number(document.getElementById("lc-llm-runs")?.value || 500000));
    const toks = Math.max(100, Number(document.getElementById("lc-llm-toks")?.value || 2000));
    const llmSavedCents = Number(wasm.llm_cost_collapse(BigInt(runs), BigInt(toks), 150n));
    const llmEl = document.getElementById("lc-llm-saved");
    if (llmEl) llmEl.textContent = `$${Math.round(llmSavedCents / 100).toLocaleString()}/mo`;
  }

  function buildCircuitSvg(archIdx, mask, stab) {
    const pins = ["2AM", "CALM", "LOVE", "MEME", "FUSE", "REBEL"];
    const nodes = pins.map((lbl, idx) => {
      const hot = (mask & (1 << idx)) !== 0;
      const x = 36 + idx * 72;
      const color = hot ? "#f87171" : "#22d3ee";
      return `
        <line x1="${x}" y1="22" x2="${x}" y2="62" stroke="${color}" stroke-width="2" stroke-opacity="0.7"/>
        <circle cx="${x}" cy="22" r="5" fill="${color}"/>
        <rect x="${x - 22}" y="62" width="44" height="24" rx="5" fill="${hot ? "rgba(248,113,113,0.2)" : "rgba(34,211,238,0.12)"}" stroke="${color}" stroke-width="1.2"/>
        <text x="${x}" y="78" fill="#e2e8f0" font-size="9" font-family="monospace" text-anchor="middle">${lbl}</text>
      `;
    }).join("");
    return `<svg viewBox="0 0 468 128" width="100%" height="128" xmlns="http://www.w3.org/2000/svg">
      <rect width="468" height="128" fill="#050912"/>
      <path d="M18 106 H450" stroke="rgba(34,211,238,0.28)" stroke-width="1.5"/>
      <text x="18" y="121" fill="#94a3b8" font-size="9" font-family="monospace">SILICON DIE #0x${archIdx.toString(16).toUpperCase().padStart(2, "0")} · MASK 0b${mask.toString(2).padStart(6, "0")} · STAB ${stab}/100 · 0ms WASM</text>
      ${nodes}
    </svg>`;
  }

  function renderSynergy() {
    if (!wasm) return;
    const box = document.getElementById("lc-synergy-result");
    if (!box) return;
    const p = partnerData || { arch: (lastQuiz.arch + 5) % 16, mask: (lastQuiz.mask ^ 21) & 63, label: "Demo Partner" };
    const packed = Number(wasm.dual_board_synergy(
      BigInt(lastQuiz.arch), BigInt(lastQuiz.mask), BigInt(p.arch), BigInt(p.mask)
    ));
    const score = packed % 128;
    const modeIdx = Math.floor(packed / 128) % 4;
    const mode = SYNERGY_MODES[modeIdx];
    const pArch = ARCHETYPES[p.arch];
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <strong style="color:var(--cyan)">${score}% · <span class="t-en">${mode.en}</span><span class="t-zh">${mode.zh}</span></strong>
        <span class="mono" style="font-size:.72rem;color:var(--ink-3)">vs ${pArch.code}</span>
      </div>
      <div style="margin-top:4px;color:var(--ink-2)">
        <span class="t-en">${mode.descEn}</span>
        <span class="t-zh">${mode.descZh}</span>
      </div>
    `;
  }

  function updateQuiz() {
    if (!wasm) return;
    const vals = [0, 1, 2, 3, 4, 5].map((idx) => {
      const inp = document.querySelector(`input[data-q="${idx}"]`);
      const v = inp ? Number(inp.value) : 2;
      const out = document.querySelector(`[data-out="q${idx}"]`);
      if (out) out.textContent = `Lv.${v}`;
      return v;
    });
    const packed = Number(wasm.quiz_chip_compile(
      BigInt(vals[0]), BigInt(vals[1]), BigInt(vals[2]),
      BigInt(vals[3]), BigInt(vals[4]), BigInt(vals[5])
    ));
    const arch = packed % 16;
    const mask = Math.floor(packed / 16) % 64;
    const rarityPm = Math.floor(packed / 1024) % 256;
    const stab = Math.floor(packed / 262144) % 128;
    lastQuiz = { arch, mask, rarityPm, stab };

    const meta = ARCHETYPES[arch];
    let hotCount = 0;
    for (let i = 0; i < 6; i++) if ((mask & (1 << i)) !== 0) hotCount++;

    document.getElementById("lc-arch-code").textContent = `${meta.code} · RARE ${(rarityPm / 10).toFixed(1)}%`;
    document.getElementById("lc-arch-title").innerHTML = `<span class="t-en">${meta.en}</span><span class="t-zh">${meta.zh}</span>`;
    document.getElementById("lc-arch-roast").innerHTML = `<span class="t-en">${meta.roastEn}</span><span class="t-zh">${meta.roastZh}</span>`;
    document.getElementById("lc-kv-rarity").textContent = `${(rarityPm / 10).toFixed(1)}%`;
    document.getElementById("lc-kv-stab").textContent = String(stab);
    document.getElementById("lc-kv-faults").textContent = `${hotCount}/6`;
    document.getElementById("lc-svg-wrap").innerHTML = buildCircuitSvg(arch, mask, stab);
    renderSynergy();
  }

  function exportPosterPng() {
    const meta = ARCHETYPES[lastQuiz.arch];
    const zh = isZh();
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 900, 1120);
    bg.addColorStop(0, "#070b14");
    bg.addColorStop(1, "#020408");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1120);

    ctx.strokeStyle = "rgba(34,211,238,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 828, 1048);

    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 22px monospace";
    ctx.fillText("PHYSMAT LAB · 2.2 KB ZERO-API MENTAL CIRCUIT DIAGNOSTIC", 72, 102);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 28px monospace";
    ctx.fillText(`${meta.code}  |  GLOBAL RARITY ${(lastQuiz.rarityPm / 10).toFixed(1)}%  |  STABILITY ${lastQuiz.stab}/100`, 72, 168);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText(zh ? meta.zh : meta.en, 72, 255);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "28px sans-serif";
    const roast = zh ? meta.roastZh : meta.roastEn;
    ctx.fillText(roast.slice(0, 28), 72, 330);
    if (roast.length > 28) ctx.fillText(roast.slice(28, 56), 72, 374);

    // Draw 6 pins diagram
    const labels = ["2AM", "CALM", "LOVE", "MEME", "FUSE", "REBEL"];
    for (let i = 0; i < 6; i++) {
      const hot = (lastQuiz.mask & (1 << i)) !== 0;
      const cx = 130 + i * 128;
      ctx.strokeStyle = hot ? "#f87171" : "#22d3ee";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, 480); ctx.lineTo(cx, 620); ctx.stroke();
      ctx.fillStyle = hot ? "#f87171" : "#22d3ee";
      ctx.beginPath(); ctx.arc(cx, 480, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeRect(cx - 42, 620, 84, 54);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px monospace";
      ctx.fillText(labels[i], cx - 28, 654);
      ctx.fillStyle = hot ? "#fca5a5" : "#67e8f9";
      ctx.font = "16px monospace";
      ctx.fillText(hot ? "HOT" : "OK", cx - 14, 706);
    }

    // Bottom Trojan Horse Capture Bar
    ctx.fillStyle = "rgba(34,211,238,0.12)";
    ctx.fillRect(72, 870, 756, 150);
    ctx.strokeStyle = "rgba(34,211,238,0.5)";
    ctx.strokeRect(72, 870, 756, 150);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 26px monospace";
    ctx.fillText("⚡ Powered by PhysMat Logic Chip (0ms WASM32)", 104, 926);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "24px sans-serif";
    ctx.fillText(zh ? "测你的芯片型号 + 双人串联防炸电容：physmatlab.com/logic-chip.html" : "Test your chip & dual-board match: physmatlab.com/logic-chip.html", 104, 978);

    const a = document.createElement("a");
    a.download = `mental-circuit-${meta.code.toLowerCase()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  function refreshObsLinks() {
    const title = encodeURIComponent(document.getElementById("lc-title-input")?.value || "LIVE RED-FLAG & HYPE BREAKER");
    const thr = Math.max(35, Math.min(95, Number(document.getElementById("lc-thr-input")?.value || 80)));
    liveState.thr = thr;
    const titleEl = document.getElementById("lc-obs-title");
    if (titleEl) titleEl.textContent = decodeURIComponent(title);
    const base = window.location.origin === "null" || window.location.protocol === "file:"
      ? "https://physmatlab.com/logic-chip.html"
      : `${window.location.origin}${window.location.pathname}`;
    const obsUrl = `${base}?obs=1&title=${title}&thr=${thr}`;
    const previewA = document.getElementById("lc-open-obs-preview");
    if (previewA) previewA.href = obsUrl;
    const embedBox = document.getElementById("lc-embed-code");
    if (embedBox) {
      embedBox.value = `<!-- 2.2 KB Zero-API Logic Chip Widget (Free PLG Tier with Powered-By Badge) -->\n<iframe src="https://physmatlab.com/logic-chip.html?obs=1&title=${title}&thr=${thr}"\n  width="520" height="330" style="border:0;background:transparent;" allowtransparency="true"></iframe>`;
    }
    return obsUrl;
  }

  function renderOmniDomain(key) {
    activeOmni = OMNI_SPECS[key] ? key : "color";
    const spec = OMNI_SPECS[activeOmni];
    document.querySelectorAll("#lc-omni-pills button").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-omni") === activeOmni);
    });
    const titleEl = document.getElementById("lc-omni-title");
    const metaEl = document.getElementById("lc-omni-meta");
    const wrap = document.getElementById("lc-omni-inputs");
    if (titleEl) titleEl.innerHTML = `<span class="t-en">${spec.en}</span><span class="t-zh">${spec.zh}</span>`;
    if (metaEl) metaEl.textContent = `WASM EXPORT: ${spec.fn}() · 0.01ms · $0 API`;
    if (wrap) {
      wrap.innerHTML = spec.inputs.map((inp, idx) => `
        <div class="lc-slider-item">
          <div class="lc-slider-top"><span>${inp.k}</span><strong class="mono" data-omni-out="${idx}">${inp.val}</strong></div>
          <input type="range" min="${inp.min}" max="${inp.max}" value="${inp.val}" data-omni-idx="${idx}"/>
        </div>
      `).join("");
      wrap.querySelectorAll("input").forEach((el) => el.addEventListener("input", evalOmni));
    }
    evalOmni();
  }

  function evalOmni() {
    if (!wasm) return;
    const spec = OMNI_SPECS[activeOmni];
    const vals = spec.inputs.map((inp, idx) => {
      const el = document.querySelector(`input[data-omni-idx="${idx}"]`);
      const v = el ? Number(el.value) : inp.val;
      const out = document.querySelector(`[data-omni-out="${idx}"]`);
      if (out) out.textContent = String(v);
      return v;
    });
    const res = spec.eval(vals);
    const bid = document.getElementById("lc-omni-badge-id");
    const vt = document.getElementById("lc-omni-verdict-title");
    const vd = document.getElementById("lc-omni-verdict-desc");
    const kvs = document.getElementById("lc-omni-kvs");
    if (bid) bid.textContent = `SILICON DIE · ${spec.fn}() · 0ms`;
    if (vt) vt.innerHTML = `<span class="t-en">${res.titleEn}</span><span class="t-zh">${res.titleZh}</span>`;
    if (vd) vd.innerHTML = `<span class="t-en">${res.descEn}</span><span class="t-zh">${res.descZh}</span>`;
    if (kvs) {
      kvs.innerHTML = res.kvs.map((k) => `<div class="lc-kv"><div class="lc-kv-num">${k[0]}</div><div class="lc-kv-lbl"><span class="t-en">${k[1]}</span><span class="t-zh">${k[2]}</span></div></div>`).join("");
    }
  }

  function switchTab(name) {
    document.querySelectorAll("#lc-panel-live, #lc-panel-quiz, #lc-panel-sdk, #lc-panel-omni").forEach((p) => p.classList.toggle("is-active", p.id === `lc-panel-${name}`));
    document.querySelectorAll(".lc-tabs > .lc-tab").forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-tab") === name));
  }

  async function boot() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("obs") === "1") {
      document.body.classList.add("is-obs-mode");
      const t = params.get("title");
      const thr = Number(params.get("thr"));
      if (t) {
        const ti = document.getElementById("lc-title-input");
        if (ti) ti.value = t;
      }
      if (thr >= 35 && thr <= 95) {
        const th = document.getElementById("lc-thr-input");
        if (th) th.value = String(thr);
      }
    }
    if (params.get("tab")) switchTab(params.get("tab"));
    else if (window.__LC_DEFAULT_TAB) switchTab(window.__LC_DEFAULT_TAB);
    const partnerRaw = params.get("partner");
    if (partnerRaw && partnerRaw.includes("-")) {
      const parts = partnerRaw.split("-");
      const pa = Number(parts[0]);
      const pm = Number(parts[1]);
      if (!Number.isNaN(pa) && !Number.isNaN(pm)) {
        partnerData = { arch: Math.max(0, Math.min(15, pa)), mask: Math.max(0, Math.min(63, pm)), label: "Invited Friend" };
        switchTab("quiz");
      }
    }

    // Bind UI events
    document.querySelectorAll(".lc-tabs > .lc-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });
    document.querySelectorAll("#lc-omni-pills button").forEach((btn) => {
      btn.addEventListener("click", () => renderOmniDomain(btn.getAttribute("data-omni")));
    });
    document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-jump-tab"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    document.querySelectorAll("[data-ev]").forEach((btn) => {
      btn.addEventListener("click", () => injectLiveEvent(Number(btn.getAttribute("data-ev"))));
    });
    document.getElementById("lc-obs-reset")?.addEventListener("click", () => {
      liveState.hype = 18; liveState.state = 0; liveState.alert = 0; liveState.pins = 0; liveState.streak = 0;
      waveHistory = new Array(80).fill(18);
      renderLiveWidget(0);
    });
    document.getElementById("lc-title-input")?.addEventListener("input", () => { refreshObsLinks(); renderLiveWidget(0); });
    document.getElementById("lc-thr-input")?.addEventListener("input", () => { refreshObsLinks(); renderLiveWidget(0); });
    document.getElementById("lc-copy-obs-url")?.addEventListener("click", async () => {
      const url = refreshObsLinks();
      try { await navigator.clipboard.writeText(url); } catch (_) {}
      const btn = document.getElementById("lc-copy-obs-url");
      if (btn) { const orig = btn.innerHTML; btn.textContent = "✓ Copied OBS Source URL!"; setTimeout(() => { btn.innerHTML = orig; }, 1600); }
    });
    document.getElementById("lc-copy-embed")?.addEventListener("click", async () => {
      const code = document.getElementById("lc-embed-code")?.value || "";
      try { await navigator.clipboard.writeText(code); } catch (_) {}
      const btn = document.getElementById("lc-copy-embed");
      if (btn) { const orig = btn.innerHTML; btn.textContent = "✓ Copied 3-Line SDK!"; setTimeout(() => { btn.innerHTML = orig; }, 1600); }
    });
    document.querySelectorAll("#lc-quiz-sliders input").forEach((inp) => inp.addEventListener("input", updateQuiz));
    document.getElementById("lc-download-poster")?.addEventListener("click", exportPosterPng);
    document.getElementById("lc-sim-partner")?.addEventListener("click", () => {
      partnerData = { arch: Math.floor(Math.random() * 16), mask: Math.floor(Math.random() * 64), label: "Random Match" };
      renderSynergy();
      playRelaySound(1);
    });
    document.getElementById("lc-copy-partner-link")?.addEventListener("click", async () => {
      const base = window.location.origin === "null" || window.location.protocol === "file:"
        ? "https://physmatlab.com/logic-chip.html"
        : `${window.location.origin}${window.location.pathname}`;
      const invite = `${base}?tab=quiz&partner=${lastQuiz.arch}-${lastQuiz.mask}`;
      try { await navigator.clipboard.writeText(invite); } catch (_) {}
      const btn = document.getElementById("lc-copy-partner-link");
      if (btn) { const orig = btn.innerHTML; btn.textContent = "✓ Invite Link Copied!"; setTimeout(() => { btn.innerHTML = orig; }, 1600); }
    });
    document.getElementById("lc-pull-fuse-btn")?.addEventListener("click", () => {
      if (!wasm) return;
      const f = Number(document.getElementById("lc-fuse-f")?.value || 70);
      const g = Number(document.getElementById("lc-fuse-g")?.value || 80);
      const seed = Date.now() % 997;
      const packed = Number(wasm.decision_fuse_pull(BigInt(f), 65n, BigInt(g), 60n, BigInt(seed)));
      const pressure = packed % 128;
      const vIdx = Math.floor(packed / 128) % 4;
      const v = FUSE_VERDICTS[vIdx];
      playRelaySound(vIdx >= 2 ? 3 : 1);
      const out = document.getElementById("lc-fuse-output");
      if (out) {
        out.innerHTML = `<div class="mono" style="color:${vIdx >= 2 ? "#f87171" : "var(--cyan)"};font-size:.74rem">PRESSURE ${pressure}/100 · DETERMINISTIC VERDICT #${vIdx}</div><div style="margin-top:4px;font-weight:600"><span class="t-en">${v.en}</span><span class="t-zh">${v.zh}</span></div>`;
      }
    });
    ["lc-tx-cnt", "lc-tx-usd", "lc-llm-runs", "lc-llm-toks"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", updateStartupCalculators);
    });

    // Load 2.2 KB Zero-Import WASM32 Kernel
    const t0 = performance.now();
    try {
      const resp = await fetch("assets/wasm/viral_circuit_breaker.wasm");
      const bytes = await resp.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      wasm = instance.exports;
      const dt = (performance.now() - t0).toFixed(2);
      const statusEl = document.getElementById("lc-wasm-status");
      if (statusEl) {
        statusEl.textContent = `WASM32 DUAL-SHELL SILICON ACTIVE · ${(bytes.byteLength / 1024).toFixed(2)} KB · 0 IMPORTS · BOOT ${dt}ms`;
      }
    } catch (err) {
      const statusEl = document.getElementById("lc-wasm-status");
      if (statusEl) statusEl.textContent = `WASM LOAD ERROR: ${err.message}`;
      return;
    }

    refreshObsLinks();
    renderLiveWidget(0);
    updateQuiz();
    updateStartupCalculators();
    renderOmniDomain(params.get("domain") || window.__LC_DEFAULT_DOMAIN || "color");

    // Gentle real-time oscilloscope decay tick (also animates OBS mode)
    setInterval(() => {
      if (!wasm) return;
      if (liveState.hype > 18) {
        injectLiveEvent(0);
      } else {
        waveHistory.push(14 + Math.round(Math.sin(Date.now() / 420) * 4));
        if (waveHistory.length > 80) waveHistory.shift();
        drawScope();
      }
    }, 1800);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
