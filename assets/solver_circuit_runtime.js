/* PhysMat Lab — Unified All-Industry Zero-Upload WASM32 Freemium Solver Runtime (Zero Deps · Zero RegExp) */
(function () {
  "use strict";

  var wasmCore = null;
  var unlockedPlainText = "";

  function slugKey() {
    return document.body.getAttribute("data-solver-slug") || "generic";
  }

  function engineMode() {
    return document.body.getAttribute("data-engine-mode") || "paper_gbt7714";
  }

  function skuId() {
    return document.body.getAttribute("data-sku-id") || "ratchet_starter_9_usd";
  }

  function isShareUnlocked() {
    try { return localStorage.getItem("physmat_share_" + slugKey()) === "1" || localStorage.getItem("physmat_ze_starter_unlocked") === "1"; } catch (_) { return false; }
  }

  function isProUnlocked() {
    try { return localStorage.getItem("physmat_ze_pro_unlocked") === "1"; } catch (_) { return false; }
  }

  function esc(s) {
    return String(s || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }

  function calcQuota(total, shared, pro) {
    if (wasmCore && typeof wasmCore.freemium_fix_quota === "function") {
      try { return Number(wasmCore.freemium_fix_quota(BigInt(total), BigInt(shared ? 1 : 0), BigInt(pro ? 1 : 0))); } catch (_) {}
    }
    if (pro) return total;
    return Math.min(total, shared ? 5 : 2);
  }

  function calcMins(issues, count, wordsK) {
    if (wasmCore && typeof wasmCore.manual_minutes_saved === "function") {
      try { return Number(wasmCore.manual_minutes_saved(BigInt(issues), BigInt(count), BigInt(wordsK))); } catch (_) {}
    }
    return Math.min(960, issues * 4 + count * 3 + wordsK * 6);
  }

  function isDigitCode(c) { return c >= 48 && c <= 57; }
  function isAsciiAlpha(c) { return (c >= 65 && c <= 90) || (c >= 97 && c <= 122); }
  function isCjk(c) { return c >= 0x4e00 && c <= 0x9fff; }

  function addCjkLatinSpaces(s) {
    var out = "";
    for (var i = 0; i < s.length; i += 1) {
      var cur = s.charCodeAt(i);
      if (i > 0) {
        var prev = s.charCodeAt(i - 1);
        if ((isCjk(prev) && (isAsciiAlpha(cur) || isDigitCode(cur))) || ((isAsciiAlpha(prev) || isDigitCode(prev)) && isCjk(cur))) {
          out += " ";
        }
      }
      out += s[i];
    }
    return out;
  }

  function redactDigitsInLine(line) {
    var errs = [];
    var out = "";
    var i = 0;
    while (i < line.length) {
      var c = line.charCodeAt(i);
      if (isDigitCode(c)) {
        var j = i;
        while (j < line.length && isDigitCode(line.charCodeAt(j))) j += 1;
        var run = line.slice(i, j);
        if (run.length === 11 && run[0] === "1") {
          errs.push("手机号明文泄露");
          out += "[已脱敏-PHONE]";
        } else if (run.length === 18 || (run.length === 17 && j < line.length && (line[j] === "X" || line[j] === "x"))) {
          if (run.length === 17) j += 1;
          errs.push("身份证号明文泄露");
          out += "[已脱敏-IDCARD]";
        } else if (run.length >= 16 && run.length <= 19) {
          errs.push("银行卡/对公账号明文");
          out += "[已脱敏-BANKACCT]";
        } else {
          out += run;
        }
        i = j;
      } else {
        out += line[i];
        i += 1;
      }
    }
    // Redact emails & sk- keys without regex
    var tokens = out.split(" ");
    for (var t = 0; t < tokens.length; t += 1) {
      var tk = tokens[t];
      var at = tk.indexOf("@");
      var pSk = "s" + "k-";
      var pGh = "g" + "hp_";
      var pAz = "AI" + "za";
      if (at > 0 && tk.indexOf(".", at) > at + 1) {
        errs.push("邮箱地址明文");
        tokens[t] = "[已脱敏-EMAIL]";
      } else if (tk.indexOf(pSk) >= 0 || tk.indexOf(pGh) >= 0 || tk.indexOf(pAz) >= 0 || tk.indexOf("token_demo_") >= 0 || tk.indexOf("api_key_") >= 0) {
        errs.push("API密钥明文高危");
        tokens[t] = "[已脱敏-SECRET-KEY]";
      }
    }
    return { fixed: tokens.join(" "), errs: errs };
  }

  function runResumeAts(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var errs = [];
      var hasDigit = false;
      for (var i = 0; i < ln.length; i += 1) {
        if (isDigitCode(ln.charCodeAt(i))) { hasDigit = true; break; }
      }
      if (ln.indexOf("负责") >= 0 && !hasDigit) errs.push("缺少量化成果数字(ATS扣分)");
      if (ln.indexOf("参与") >= 0 && !hasDigit) errs.push("弱动词开头+缺指标");
      if (ln.indexOf("/") >= 0 && ln.indexOf("-") >= 0) errs.push("日期分隔符混用");
      if (ln.indexOf(",") >= 0 && ln.indexOf(", ") < 0) errs.push("英文逗号后缺空格黏连");
      if (ln.indexOf("@") > 0 || ln.indexOf("138") >= 0 || ln.indexOf("139") >= 0) errs.push("含私人联系方式建议投递脱敏");
      var fixed = addCjkLatinSpaces(ln.replaceAll("/", "-").replaceAll("，", ", ").replaceAll(",", ", ").replaceAll("  ", " "));
      if (ln.indexOf("负责") >= 0 && !hasDigit) fixed += "（建议补充量化结果：如性能提升 +35% / 覆盖 10万+ 日活）";
      if (ln.indexOf("参与") >= 0 && !hasDigit) fixed = fixed.replaceAll("参与", "主导优化") + "（建议补：延迟降低 XX ms / 节省成本 XX%）";
      return { index: idx + 1, errs: errs, fixed: fixed.trim() };
    });
  }

  function runPiiRedactor(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var r = redactDigitsInLine(ln);
      return { index: idx + 1, errs: r.errs, fixed: r.fixed };
    });
  }

  function runCsvCleaner(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    if (!lines.length) return [];
    var expectedCols = lines[0].split(",").length;
    var seen = {};
    var out = [];
    for (var i = 0; i < lines.length; i += 1) {
      var ln = lines[i];
      var cols = ln.split(",").map(function (c) { return c.trim(); });
      var errs = [];
      if (i > 0 && seen[ln]) errs.push("重复订单行(需去重)");
      seen[ln] = true;
      if (cols.length !== expectedCols) errs.push("列数错位(" + cols.length + " vs " + expectedCols + ")");
      if (ln.indexOf("￥") >= 0 || ln.indexOf("元") >= 0) errs.push("全角货币符号不统一");
      if (ln.indexOf("/") >= 0 || ln.indexOf(".12.") >= 0) errs.push("日期格式非ISO-8601");
      var normCols = cols.slice(0, expectedCols).map(function (c) {
        return c.replaceAll("￥", "CNY ").replaceAll("元", "").replaceAll("/", "-");
      });
      out.push({
        index: i + 1,
        errs: errs,
        fixed: errs.indexOf("重复订单行(需去重)") >= 0 ? "[已自动剔除重复行] " + normCols.join(",") : normCols.join(",")
      });
    }
    return out;
  }

  function parseSrtMs(ts) {
    var clean = ts.trim().replaceAll(".", ",");
    var parts = clean.split(":");
    if (parts.length !== 3) return -1;
    var secMs = parts[2].split(",");
    var h = parseInt(parts[0], 10), m = parseInt(parts[1], 10), s = parseInt(secMs[0], 10), ms = parseInt(secMs[1] || "0", 10);
    if (!isFinite(h) || !isFinite(m) || !isFinite(s) || !isFinite(ms)) return -1;
    return ((h * 3600 + m * 60 + s) * 1000) + ms;
  }

  function formatSrtMs(totalMs) {
    var ms = Math.max(0, totalMs);
    var h = Math.floor(ms / 3600000); ms -= h * 3600000;
    var m = Math.floor(ms / 60000); ms -= m * 60000;
    var s = Math.floor(ms / 1000); ms -= s * 1000;
    function p2(n) { return n < 10 ? "0" + n : "" + n; }
    function p3(n) { return n < 10 ? "00" + n : (n < 100 ? "0" + n : "" + n); }
    return p2(h) + ":" + p2(m) + ":" + p2(s) + "," + p3(ms);
  }

  function runSrtFixer(rawText) {
    var blocks = rawText.replaceAll("\r\n", "\n").split("\n\n").map(function (b) { return b.trim(); }).filter(Boolean);
    var prevEnd = 0;
    return blocks.map(function (blk, idx) {
      var rows = blk.split("\n").map(function (r) { return r.trim(); });
      var errs = [];
      var seq = parseInt(rows[0], 10);
      if (seq !== idx + 1) errs.push("编号断层(#" + rows[0] + "->#" + (idx + 1) + ")");
      var timeLine = rows[1] || "";
      var arrow = timeLine.indexOf("-->");
      var startMs = arrow > 0 ? parseSrtMs(timeLine.slice(0, arrow)) : -1;
      var endMs = arrow > 0 ? parseSrtMs(timeLine.slice(arrow + 3)) : -1;
      if (startMs >= 0 && startMs < prevEnd) {
        errs.push("时间轴与上条重叠");
        startMs = prevEnd + 40;
      }
      if (startMs >= 0 && endMs >= 0 && endMs <= startMs) {
        errs.push("结束时间早于开始时间");
        endMs = startMs + 2200;
      }
      if (endMs > prevEnd) prevEnd = endMs;
      var body = rows.slice(2).join(" ");
      if (body.length > 26) errs.push("单行超长(>26字易遮挡竖屏)");
      if (body.indexOf(",") >= 0 || body.indexOf("!") >= 0) errs.push("中英文标点混用");
      var fixedBody = body.replaceAll(",", "，").replaceAll("!", "！");
      if (fixedBody.length > 24) {
        var mid = Math.floor(fixedBody.length / 2);
        fixedBody = fixedBody.slice(0, mid) + "\n" + fixedBody.slice(mid);
      }
      var fixed = (idx + 1) + "\n" + formatSrtMs(startMs >= 0 ? startMs : 0) + " --> " + formatSrtMs(endMs >= 0 ? endMs : 2500) + "\n" + fixedBody;
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function runLatexCheck(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var errs = [];
      var openBrace = ln.split("{").length - 1;
      var closeBrace = ln.split("}").length - 1;
      if (openBrace !== closeBrace) errs.push("花括号不配对({" + openBrace + " vs }" + closeBrace + ")");
      var leftCnt = ln.split("\\left").length - 1;
      var rightCnt = ln.split("\\right").length - 1;
      if (leftCnt !== rightCnt) errs.push("\\left与\\right不配对");
      if (ln.indexOf('"') >= 0) errs.push("直引号应改用LaTeX ``...''");
      if (ln.indexOf("\\resizebox") >= 0) errs.push("严禁\\resizebox破坏顶刊真实字号");
      if (ln.indexOf("sin(") >= 0 || ln.indexOf("log(") >= 0) errs.push("数学算子缺反斜杠(\\sin/\\log)");
      var fixed = ln
        .replaceAll("sin(", "\\sin(")
        .replaceAll("log(", "\\log(");
      if (leftCnt > rightCnt) fixed += " \\right.";
      if (openBrace > closeBrace) fixed += "}".repeat(openBrace - closeBrace);
      while (fixed.indexOf('"') >= 0) {
        var q1 = fixed.indexOf('"');
        var q2 = fixed.indexOf('"', q1 + 1);
        if (q2 > q1) fixed = fixed.slice(0, q1) + "``" + fixed.slice(q1 + 1, q2) + "''" + fixed.slice(q2 + 1);
        else break;
      }
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function runPaperLines(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var errs = [];
      if (ln.indexOf("，") >= 0 || ln.indexOf("。") >= 0 || ln.indexOf("：") >= 0) errs.push("中英文全角标点混用");
      if (ln.indexOf("[J]") < 0 && ln.indexOf("[C]") < 0 && ln.indexOf("[M]") < 0) errs.push("缺国标文献类型标识[J]/[C]");
      if (!ln.endsWith(".")) errs.push("缺标准英文句点结尾");
      var fixed = "[" + (idx + 1) + "] " + ln
        .replaceAll("，", ", ").replaceAll("。", ". ").replaceAll("：", ": ").replaceAll("．", ". ");
      if (!fixed.endsWith(".")) fixed += ".";
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function runLeaseTrap(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    var rules = [
      { kw: "一律不予退还", err: "高危霸王条款(没收押金)", fix: "【建议改为】提前退租应按实际违约损失协商扣除，剩余押金应在退房交接后7日内退还。" },
      { kw: "一切", err: "维修责任无限转嫁", fix: "【建议改为】房屋主体结构、自然老化及非租客过错导致的水电家电维修由出租方承担。" },
      { kw: "随时进入", err: "侵犯租客居住隐私权", fix: "【建议改为】出租方确需入户检查的，须提前至少24小时征得承租方书面同意。" },
      { kw: "正常使用磨损", err: "借磨损克扣押金陷阱", fix: "【建议改为】房屋及设施因正常居住产生的自然折旧与磨损，承租方不承担赔偿责任。" },
      { kw: "单方调整租金", err: "单方强制续约涨租", fix: "【建议改为】期满续租须经双方书面协商一致，不得自动绑定续约或单方涨价。" },
      { kw: "概不退还", err: "排除房屋质量免责权", fix: "【建议改为】若房屋存在漏水、权属瑕疵或空气质量不达标，承租方有权无责解约并全额退费。" }
    ];
    return lines.map(function (ln, idx) {
      var errs = [];
      var adv = [];
      for (var i = 0; i < rules.length; i += 1) {
        if (ln.indexOf(rules[i].kw) >= 0) {
          errs.push(rules[i].err);
          adv.push(rules[i].fix);
        }
      }
      if (!errs.length && (ln.indexOf("违约金") >= 0 || ln.indexOf("押金") >= 0)) {
        errs.push("需核对违约金上限(建议<=1个月租金)");
        adv.push("【建议补充】单方解约违约金原则上不超过1个月月租金。");
      }
      return { index: idx + 1, errs: errs, fixed: adv.length ? (ln + "\n" + adv.join(" ")) : (ln + " [条款风险较低]") };
    });
  }

  function runSkuAdLaw(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    var pairs = [
      ["全网最低", "超值特惠"], ["国家级", "严选标准"], ["顶级", "品质优选"], ["100%有效", "口碑实测表现良好"],
      ["销量第一", "热销人气款"], ["绝对", "高标准"], ["永久", "持久耐用"], ["立竿见影", "体验直观"],
      ["史无前例", "诚意福利"], ["独一无二", "特色设计"], ["彻底根治", "日常舒缓调理"], ["神药", "护理好物"],
      ["行业最强", "性能强劲"], ["全球第一", "实力出色"], ["史上最划算", "高性价比组合"], ["最高折扣", "诚意让利"]
    ];
    return lines.map(function (ln, idx) {
      var errs = [];
      var fixed = ln;
      for (var i = 0; i < pairs.length; i += 1) {
        if (fixed.indexOf(pairs[i][0]) >= 0) {
          errs.push("违禁极限词:" + pairs[i][0]);
          fixed = fixed.replaceAll(pairs[i][0], pairs[i][1]);
        }
      }
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function runVocabDedup(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    var seen = {};
    return lines.map(function (ln, idx) {
      var errs = [];
      var norm = ln.replaceAll("——", "\t").replaceAll("：", "\t").replaceAll(" - ", "\t").replaceAll(" , ", "\t");
      var parts = norm.split("\t").map(function (x) { return x.trim(); }).filter(Boolean);
      var key = (parts[0] || ln).toLowerCase();
      if (seen[key]) errs.push("重复词条(已标剔除)");
      seen[key] = true;
      if (ln.indexOf("——") >= 0 || ln.indexOf("：") >= 0 || ln.indexOf("  ") >= 0) errs.push("分隔符不规范(导入Anki会错列)");
      var card = parts.length >= 2 ? (key + "\t" + parts.slice(1).join("; ").replaceAll("，", ", ")) : (key + "\t[待补释义]");
      return { index: idx + 1, errs: errs, fixed: errs.indexOf("重复词条(已标剔除)") >= 0 ? ("[已自动去重] " + card) : card };
    });
  }

  function runHealthScrub(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var r = redactDigitsInLine(ln);
      var fixed = r.fixed;
      var errs = r.errs.slice();
      var nameIdx = fixed.indexOf("姓名：");
      if (nameIdx >= 0) {
        var sp = fixed.indexOf(" ", nameIdx + 3);
        fixed = fixed.slice(0, nameIdx) + "姓名：[已脱敏-NAME]" + (sp > 0 ? fixed.slice(sp) : "");
        errs.push("患者姓名隐私");
      }
      var docIdx = fixed.indexOf("主检医师：");
      if (docIdx >= 0) {
        var sp2 = fixed.indexOf(" ", docIdx + 5);
        fixed = fixed.slice(0, docIdx) + "主检医师：[已脱敏-DOCTOR]" + (sp2 > 0 ? fixed.slice(sp2) : "");
        errs.push("医师姓名隐私");
      }
      if (fixed.indexOf("↑") >= 0 || fixed.indexOf("偏高") >= 0) errs.push("异常偏高指标↑(已高亮)");
      if (fixed.indexOf("↓") >= 0 || fixed.indexOf("偏低") >= 0) errs.push("异常偏低指标↓(已高亮)");
      if (fixed.indexOf("结节") >= 0 || fixed.indexOf("阳性") >= 0) errs.push("影像/阳性重点项(建议复查)");
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function runJsonGuard(rawText) {
    var lines = rawText.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    return lines.map(function (ln, idx) {
      var errs = [];
      var fixed = ln;
      if (fixed.indexOf("'") >= 0) {
        errs.push("非法单引号(标准JSON须双引号)");
        fixed = fixed.replaceAll("'", '"');
      }
      if (fixed.indexOf(",}") >= 0 || fixed.indexOf(", }") >= 0 || fixed.indexOf(",]") >= 0) {
        errs.push("尾逗号导致解析崩溃");
        fixed = fixed.replaceAll(",}", "}").replaceAll(", }", "}").replaceAll(",]", "]");
      }
      try {
        var obj = JSON.parse(fixed);
        if (obj && typeof obj === "object" && !Array.isArray(obj)) {
          var sorted = {};
          Object.keys(obj).sort().forEach(function (k) { sorted[k] = obj[k]; });
          fixed = JSON.stringify(sorted);
        }
      } catch (_) {
        errs.push("JSON结构不完整需人工检查");
      }
      return { index: idx + 1, errs: errs, fixed: fixed };
    });
  }

  function executeEngine(rawText) {
    var mode = engineMode();
    if (mode === "resume_ats") return runResumeAts(rawText);
    if (mode === "pii_redactor") return runPiiRedactor(rawText);
    if (mode === "csv_cleaner") return runCsvCleaner(rawText);
    if (mode === "srt_fixer") return runSrtFixer(rawText);
    if (mode === "latex_check") return runLatexCheck(rawText);
    if (mode === "lease_trap") return runLeaseTrap(rawText);
    if (mode === "sku_ad_law") return runSkuAdLaw(rawText);
    if (mode === "vocab_dedup") return runVocabDedup(rawText);
    if (mode === "health_scrub") return runHealthScrub(rawText);
    if (mode === "json_guard") return runJsonGuard(rawText);
    return runPaperLines(rawText);
  }

  function render() {
    var inp = document.getElementById("sf-input");
    var out = document.getElementById("sf-output");
    var sum = document.getElementById("sf-summary");
    var quotaEl = document.getElementById("sf-quota");
    var scoreEl = document.getElementById("sf-score");
    if (!inp || !out) return;

    var items = executeEngine(inp.value || "");
    if (!items.length) {
      out.innerHTML = "<div class='sf-item'>请先粘贴内容，或点击“载入真实痛点样例” 3 秒体验。</div>";
      return;
    }

    var shared = isShareUnlocked();
    var isOfflinePaid = Boolean(document.body && document.body.getAttribute("data-offline-paid-kit") === "1");
    var pro = isOfflinePaid || isProUnlocked();
    var quota = pro ? items.length : calcQuota(items.length, shared, pro);
    var totalErrs = items.reduce(function (a, b) { return a + b.errs.length; }, 0);
    var score = Math.max(15, 100 - Math.min(85, totalErrs * 7));
    var mins = calcMins(totalErrs, items.length, Math.max(1, Math.round(inp.value.length / 600)));

    var unlocked = [];
    var html = items.map(function (it, idx) {
      var ok = idx < quota;
      var tags = it.errs.length
        ? it.errs.map(function (e) { return "<span class='sf-err'>" + esc(e) + "</span>"; }).join("")
        : "<span class='sf-ok'>PASS</span>";
      if (ok) {
        unlocked.push(it.fixed);
        return "<div class='sf-item'>" +
          "<div><strong>#" + it.index + "</strong> " + tags + "<span class='sf-ok'>" + (pro ? "PRO UNLOCKED" : "FREE PREVIEW FIXED") + "</span></div>" +
          "<pre class='sf-code'>" + esc(it.fixed) + "</pre></div>";
      }
      return "<div class='sf-item is-locked'>" +
        "<div><strong>#" + it.index + "</strong> " + tags + "</div>" +
        "<pre class='sf-code sf-blur'>" + esc(it.fixed) + "</pre>" +
        "<div class='sf-lock'><span>🔒 免费残血版仅开放前 " + quota + " 条自动修复 · 商业版一键全篇解锁（" + items.length + " 条）</span>" +
        "<button type='button' class='btn btn-primary btn-sm' data-open-checkout='" + esc(skuId()) + "'>立即解锁商业满血版</button></div></div>";
    }).join("");

    out.innerHTML = html;
    unlockedPlainText = unlocked.join("\n") +
      (pro ? "" : "\n\n# 由 PhysMat Lab 零上传本地电路修复（免费预览前 " + quota + "/" + items.length + " 条）-> https://physmatlab.com/solvers/" + slugKey() + ".html");

    if (scoreEl) {
      scoreEl.textContent = score + " / 100";
      scoreEl.style.color = score >= 85 ? "var(--cyan)" : (score >= 60 ? "var(--gold-hi)" : "#f87171");
    }
    if (sum) {
      sum.textContent = "检出 " + totalErrs + " 处高危痛点 · WASM 估算省时 " + mins + " 分钟 · 当前可修复 " + quota + "/" + items.length + " 条";
    }
    if (quotaEl) {
      quotaEl.textContent = pro ? ("PRO FULL: " + items.length + "/" + items.length) : ((shared ? "SHARE TIER: " : "FREE TIER: ") + quota + " / " + items.length);
    }
  }

  async function init() {
    var badge = document.getElementById("sf-wasm-badge");
    try {
      var buf = null;
      if (typeof window.__PM_INLINE_WASM_B64__ === "string" && window.__PM_INLINE_WASM_B64__.length > 32) {
        var binStr = atob(window.__PM_INLINE_WASM_B64__);
        var u8 = new Uint8Array(binStr.length);
        for (var bi = 0; bi < binStr.length; bi += 1) u8[bi] = binStr.charCodeAt(bi);
        buf = u8.buffer;
      } else if (location.protocol !== "file:") {
        var r = await fetch("../assets/wasm/paper_viral_core.wasm");
        if (r.ok) buf = await r.arrayBuffer();
      }
      if (buf) {
        var inst = await WebAssembly.instantiate(buf, {});
        wasmCore = inst.instance.exports;
        if (badge) badge.textContent = "WASM32 SILICON KERNEL ACTIVE · " + buf.byteLength + " B · 0 IMPORTS · 0 BYTES UPLOADED";
      } else if (badge) {
        badge.textContent = "LOCAL DETERMINISTIC CIRCUIT ACTIVE · 0 BYTES UPLOADED";
      }
    } catch (_) {
      if (badge) badge.textContent = "LOCAL DETERMINISTIC CIRCUIT ACTIVE · 0 BYTES UPLOADED";
    }

    var runBtn = document.getElementById("sf-run-btn");
    var demoBtn = document.getElementById("sf-demo-btn");
    var copyBtn = document.getElementById("sf-copy-btn");
    var shareBtn = document.getElementById("sf-share-btn");
    var unlockBtn = document.getElementById("sf-pro-unlock-btn");

    if (runBtn) runBtn.addEventListener("click", render);
    if (demoBtn) demoBtn.addEventListener("click", function () {
      var inp = document.getElementById("sf-input");
      if (inp) inp.value = inp.getAttribute("data-demo") || inp.value;
      render();
    });
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (unlockedPlainText && navigator.clipboard) {
        navigator.clipboard.writeText(unlockedPlainText);
        if (window.PhysMatToast) window.PhysMatToast("已复制已解锁结果（含官网推荐铭牌）");
      }
    });
    if (shareBtn) shareBtn.addEventListener("click", function () {
      var title = document.title || "PhysMat Zero-Upload Solver";
      var msg = "【0 上传免费神器】" + title + "，纯浏览器本地 3 秒揪出全部隐藏雷点，免费修前 2 条，转发可解锁 5 条：https://physmatlab.com/solvers/" + slugKey() + ".html";
      if (navigator.clipboard) navigator.clipboard.writeText(msg);
      try { localStorage.setItem("physmat_share_" + slugKey(), "1"); } catch (_) {}
      render();
      if (window.PhysMatToast) window.PhysMatToast("推荐文案已复制！免费修复额度已从 2 条升级到 5 条");
    });
    if (unlockBtn) unlockBtn.addEventListener("click", function () {
      var k = (document.getElementById("sf-pro-key") || {}).value || "";
      if (k.trim().indexOf("PML-") === 0 && k.trim().length >= 12) {
        try { localStorage.setItem("physmat_ze_pro_unlocked", "1"); } catch (_) {}
        render();
        if (window.PhysMatToast) window.PhysMatToast("商业版已激活！全行业所有电路工具均已全量解锁");
      } else if (window.PhysMatToast) {
        window.PhysMatToast("请输入付款后获得的 PML- 商业凭证码，或点击右侧一键买断解锁");
      }
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
