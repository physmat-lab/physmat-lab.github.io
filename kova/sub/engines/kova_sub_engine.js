/**
 * Kova Sub — Broadcast Subtitle Timing, Netflix/BBC QC, FPS Conform & Bilingual Alignment Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const FPS_PRESETS = Object.freeze({
    "23.976": 24000 / 1001,
    "24": 24,
    "25": 25,
    "29.97": 30000 / 1001,
    "30": 30,
    "50": 50,
    "59.94": 60000 / 1001,
    "60": 60,
  });

  const QC_PROFILES = Object.freeze({
    netflix_en: Object.freeze({
      id: "netflix_en",
      labelEn: "Netflix EN (20 CPS / 42 CPL)",
      labelZh: "Netflix 英文 (20 CPS / 42 CPL)",
      maxCps: 20,
      maxCpsCjk: 9,
      maxCpl: 42,
      maxCplCjk: 16,
      maxLines: 2,
      minDurMs: 833,
      maxDurMs: 7000,
      minGapMs: 83,
      fps: 23.976,
    }),
    netflix_zh: Object.freeze({
      id: "netflix_zh",
      labelEn: "Netflix ZH (9 CPS / 16 CPL)",
      labelZh: "Netflix 中文 (9 CPS / 16 CPL)",
      maxCps: 9,
      maxCpsCjk: 9,
      maxCpl: 16,
      maxCplCjk: 16,
      maxLines: 2,
      minDurMs: 833,
      maxDurMs: 7000,
      minGapMs: 83,
      fps: 24,
    }),
    bbc: Object.freeze({
      id: "bbc",
      labelEn: "BBC Broadcast (17 CPS / 37 CPL)",
      labelZh: "BBC 广播标准 (17 CPS / 37 CPL)",
      maxCps: 17,
      maxCpsCjk: 11,
      maxCpl: 37,
      maxCplCjk: 16,
      maxLines: 2,
      minDurMs: 1000,
      maxDurMs: 6000,
      minGapMs: 80,
      fps: 25,
    }),
    youtube: Object.freeze({
      id: "youtube",
      labelEn: "YouTube CC (22 CPS / 48 CPL)",
      labelZh: "YouTube 字幕 (22 CPS / 48 CPL)",
      maxCps: 22,
      maxCpsCjk: 14,
      maxCpl: 48,
      maxCplCjk: 22,
      maxLines: 2,
      minDurMs: 700,
      maxDurMs: 8000,
      minGapMs: 0,
      fps: 30,
    }),
  });

  const BUILTIN_SAMPLES = Object.freeze({
    netflix_faulty: Object.freeze({
      id: "netflix_faulty",
      profile: "netflix_en",
      nameEn: "Netflix EN Faulty (QC Stress)",
      nameZh: "Netflix 英文故障样稿 (多处违规)",
      descEn: "10 broadcast cues with overlaps, >20 CPS bursts, >42 CPL overflows, 3-line breaks & <83ms gaps.",
      descZh: "10 条片场故障英文字幕，内置重叠、超 20 CPS、超 42 字符长行、3 行超标与 <83ms 间隙。",
      srt: [
        "1",
        "00:00:00,500 --> 00:00:02,100",
        "Telemetry lock confirmed across all four broadcast channels right now.",
        "",
        "2",
        "00:00:01,850 --> 00:00:04,200",
        "Switch the master deck back to 23.976 pull-down.",
        "",
        "3",
        "00:00:04,240 --> 00:00:04,900",
        "Copy that, rolling.",
        "",
        "4",
        "00:00:05,500 --> 00:00:08,800",
        "Line one check.",
        "Line two check.",
        "Line three breaks the cap.",
        "",
        "5",
        "00:00:09,000 --> 00:00:17,400",
        "Hold framing on the harbor beacon",
        "until the patrol boat clears.",
        "",
        "6",
        "00:00:17,100 --> 00:00:19,300",
        "Audio timecode generator drifted",
        "by three frames on reel two.",
        "",
        "7",
        "00:00:19,330 --> 00:00:21,800",
        "Patch backup LTC into channel B",
        "and monitor phase lock.",
        "",
        "8",
        "00:00:23,000 --> 00:00:26,400",
        "Color pipeline verified at 10-bit",
        "Rec.709 broadcast legal.",
        "",
        "9",
        "00:00:27,000 --> 00:00:30,200",
        "Export final localized master",
        "with zero dropped frames.",
        "",
        "10",
        "00:00:31,000 --> 00:00:34,200",
        "Archive delivery package signed",
        "and ready for ingest.",
      ].join("\n"),
    }),
    bilingual_doc: Object.freeze({
      id: "bilingual_doc",
      profile: "netflix_en",
      nameEn: "Bilingual EN/ZH Documentary",
      nameZh: "中英双语纪录片字幕",
      descEn: "8 paired deep-sea expedition cues ready for bilingual track inspection & dual export.",
      descZh: "8 条深海科考中英双语纪录片对白，支持双轨对照对齐与双语导出。",
      srt: [
        "1",
        "00:00:01,000 --> 00:00:04,200",
        "Descending past 3,800 meters into the trench.",
        "正在下潜突破 3800 米深海海沟。",
        "",
        "2",
        "00:00:04,600 --> 00:00:07,900",
        "Hydrothermal vents glow against pitch black.",
        "热液喷口在漆黑深渊中泛出微光。",
        "",
        "3",
        "00:00:08,300 --> 00:00:11,600",
        "External hull pressure reads 390 atmospheres.",
        "舱外水压读数达到 390 个大气压。",
        "",
        "4",
        "00:00:12,100 --> 00:00:15,400",
        "Switching sonar telemetry to narrow beam.",
        "正在将声呐遥测切换至窄波束模式。",
        "",
        "5",
        "00:00:15,900 --> 00:00:19,200",
        "Sample arm locked onto basalt chimney.",
        "采样机械臂已锁定玄武岩烟囱体。",
        "",
        "6",
        "00:00:19,700 --> 00:00:23,000",
        "Water temperature spikes to 340 degrees.",
        "喷口水温骤升至 340 摄氏度。",
      ].join("\n"),
      primarySrt: [
        "1",
        "00:00:01,000 --> 00:00:04,200",
        "Descending past 3,800 meters into the trench.",
        "",
        "2",
        "00:00:04,600 --> 00:00:07,900",
        "Hydrothermal vents glow against pitch black.",
        "",
        "3",
        "00:00:08,300 --> 00:00:11,600",
        "External hull pressure reads 390 atmospheres.",
        "",
        "4",
        "00:00:12,100 --> 00:00:15,400",
        "Switching sonar telemetry to narrow beam.",
        "",
        "5",
        "00:00:15,900 --> 00:00:19,200",
        "Sample arm locked onto basalt chimney.",
        "",
        "6",
        "00:00:19,700 --> 00:00:23,000",
        "Water temperature spikes to 340 degrees.",
      ].join("\n"),
      secondarySrt: [
        "1",
        "00:00:01,080 --> 00:00:04,150",
        "正在下潜突破 3800 米深海海沟。",
        "",
        "2",
        "00:00:04,660 --> 00:00:07,840",
        "热液喷口在漆黑深渊中泛出微光。",
        "",
        "3",
        "00:00:08,350 --> 00:00:11,520",
        "舱外水压读数达到 390 个大气压。",
        "",
        "4",
        "00:00:12,140 --> 00:00:15,360",
        "正在将声呐遥测切换至窄波束模式。",
        "",
        "5",
        "00:00:15,960 --> 00:00:19,120",
        "采样机械臂已锁定玄武岩烟囱体。",
        "",
        "6",
        "00:00:19,740 --> 00:00:22,940",
        "喷口水温骤升至 340 摄氏度。",
      ].join("\n"),
    }),
    bbc_clean: Object.freeze({
      id: "bbc_clean",
      profile: "bbc",
      nameEn: "BBC Broadcast Compliant",
      nameZh: "BBC 合规广播样稿 (0 违规)",
      descEn: "8 broadcast-ready cues passing <=17 CPS, <=37 CPL, 1.0-6.0s duration and >=2-frame gaps.",
      descZh: "8 条严格满足 <=17 CPS、<=37 CPL 与 >=2 帧间隙的零违规 BBC 样稿。",
      srt: [
        "1",
        "00:00:01,000 --> 00:00:04,800",
        "Dawn breaks over the North Sea",
        "as the tidal barrier opens.",
        "",
        "2",
        "00:00:05,000 --> 00:00:09,300",
        "Engineers inspect the sluice gates",
        "before the morning surge arrives.",
        "",
        "3",
        "00:00:09,600 --> 00:00:13,400",
        "Each steel leaf weighs",
        "more than three hundred tonnes.",
        "",
        "4",
        "00:00:13,700 --> 00:00:17,600",
        "Sensors along the estuary",
        "log tide height every second.",
        "",
        "5",
        "00:00:17,900 --> 00:00:21,800",
        "Control room operators confirm",
        "nominal hydraulic pressure.",
        "",
        "6",
        "00:00:22,100 --> 00:00:25,900",
        "Shipping lanes remain clear",
        "through the outer channel.",
        "",
        "7",
        "00:00:26,200 --> 00:00:30,000",
        "Storm forecast shows winds easing",
        "toward late afternoon.",
        "",
        "8",
        "00:00:30,300 --> 00:00:34,100",
        "All coastal stations report",
        "normal telemetry status.",
      ].join("\n"),
    }),
  });

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  }

  function decodeSubtitleBuffer(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || 0);
    if (!bytes.length) return { text: "", encoding: "utf-8", hadBom: false };

    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      const text = new TextDecoder("utf-16le").decode(bytes.subarray(2));
      return { text, encoding: "utf-16le", hadBom: true };
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      const text = new TextDecoder("utf-16be").decode(bytes.subarray(2));
      return { text, encoding: "utf-16be", hadBom: true };
    }
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      const text = new TextDecoder("utf-8").decode(bytes.subarray(3));
      return { text, encoding: "utf-8-bom", hadBom: true };
    }

    // Heuristic UTF-16 detection when BOM is missing
    const probeLen = Math.min(bytes.length, 256);
    let zeroEven = 0;
    let zeroOdd = 0;
    for (let i = 0; i < probeLen; i++) {
      if (bytes[i] === 0) {
        if (i % 2 === 0) zeroEven++;
        else zeroOdd++;
      }
    }
    if (probeLen >= 16 && zeroOdd > probeLen * 0.25 && zeroEven < probeLen * 0.05) {
      return { text: new TextDecoder("utf-16le").decode(bytes), encoding: "utf-16le", hadBom: false };
    }
    if (probeLen >= 16 && zeroEven > probeLen * 0.25 && zeroOdd < probeLen * 0.05) {
      return { text: new TextDecoder("utf-16be").decode(bytes), encoding: "utf-16be", hadBom: false };
    }

    const text = new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, "");
    return { text, encoding: "utf-8", hadBom: false };
  }

  function parseTimestampMs(raw) {
    const s = String(raw || "").trim();
    const m3 = s.match(/^(\d{1,2}):(\d{2}):(\d{2})[.,:](\d{1,3})$/);
    if (m3) {
      const h = Number(m3[1]);
      const m = Number(m3[2]);
      const sec = Number(m3[3]);
      let frac = m3[4];
      if (frac.length === 1) frac = frac + "00";
      else if (frac.length === 2) frac = frac + "0";
      return ((h * 3600) + (m * 60) + sec) * 1000 + Number(frac);
    }
    const m2 = s.match(/^(\d{1,2}):(\d{2})[.,](\d{1,3})$/);
    if (m2) {
      const m = Number(m2[1]);
      const sec = Number(m2[2]);
      let frac = m2[3];
      if (frac.length === 1) frac = frac + "00";
      else if (frac.length === 2) frac = frac + "0";
      return ((m * 60) + sec) * 1000 + Number(frac);
    }
    const mSec = s.match(/^(\d+(?:\.\d+)?)s$/i);
    if (mSec) return Math.round(Number(mSec[1]) * 1000);
    return NaN;
  }

  function formatSrtTime(ms) {
    const clamped = Math.max(0, Math.round(Number(ms) || 0));
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    const rem = clamped % 1000;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + "," + String(rem).padStart(3, "0");
  }

  function formatVttTime(ms) {
    return formatSrtTime(ms).replace(",", ".");
  }

  function formatAssTime(ms) {
    const clamped = Math.max(0, Math.round(Number(ms) || 0));
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    const cs = Math.floor((clamped % 1000) / 10);
    return String(h) + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + "." + String(cs).padStart(2, "0");
  }

  function formatSmpteTimecode(ms, fps) {
    const rate = Number(fps) > 1 ? Number(fps) : 23.976;
    const clamped = Math.max(0, Math.round(Number(ms) || 0));
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    const frames = Math.min(Math.round(rate) - 1, Math.floor(((clamped % 1000) / 1000) * rate));
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + ":" + String(frames).padStart(2, "0");
  }

  function makeCue(index, startMs, endMs, text) {
    const s = Math.max(0, Math.round(Number(startMs) || 0));
    const e = Math.max(s + 1, Math.round(Number(endMs) || s + 1000));
    return {
      id: "cue_" + index + "_" + s,
      index,
      startMs: s,
      endMs: e,
      start_ms: s,
      end_ms: e,
      text: String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim(),
    };
  }

  function normalizeCueList(cues) {
    return (Array.isArray(cues) ? cues : []).map((c, idx) => {
      const s = Number.isFinite(Number(c.startMs)) ? Number(c.startMs) : Number(c.start_ms);
      const e = Number.isFinite(Number(c.endMs)) ? Number(c.endMs) : Number(c.end_ms);
      return makeCue(idx + 1, s, e, c.text);
    });
  }

  function detectFormat(text) {
    const t = String(text || "").replace(/^\uFEFF/, "").trim();
    if (/^\[Script Info\]/i.test(t) || /^Dialogue:\s*/im.test(t)) return "ass";
    if (/^WEBVTT\b/i.test(t)) return "vtt";
    if (/<\s*tt\b/i.test(t) && /<\s*p\b[^>]+begin=/i.test(t)) return "ttml";
    if (/^\d{1,2}:\d{2}:\d{2}\.\d{3}\s*,\s*\d{1,2}:\d{2}:\d{2}\.\d{3}/m.test(t)) return "sbv";
    return "srt";
  }

  function parseAss(text) {
    const lines = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").split("\n");
    const cues = [];
    let idx = 1;
    for (const ln of lines) {
      if (!/^Dialogue:\s*/i.test(ln)) continue;
      const body = ln.replace(/^Dialogue:\s*/i, "");
      const parts = body.split(",");
      if (parts.length < 10) continue;
      const startMs = parseTimestampMs(parts[1]);
      const endMs = parseTimestampMs(parts[2]);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
      const rawText = parts.slice(9).join(",")
        .replace(/\{[^}]*\}/g, "")
        .replace(/\\N/gi, "\n")
        .replace(/\\h/gi, " ")
        .trim();
      cues.push(makeCue(idx++, startMs, endMs, rawText));
    }
    return cues;
  }

  function parseSbv(text) {
    const normalized = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const blocks = normalized.split(/\n{2,}/);
    const cues = [];
    let idx = 1;
    for (const blk of blocks) {
      const lines = blk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim() !== "");
      if (lines.length < 2) continue;
      const m = lines[0].trim().match(/^(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3})\s*,\s*(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3})$/);
      if (!m) continue;
      const startMs = parseTimestampMs(m[1]);
      const endMs = parseTimestampMs(m[2]);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
      cues.push(makeCue(idx++, startMs, endMs, lines.slice(1).join("\n")));
    }
    return cues;
  }

  function parseTtml(text) {
    const raw = String(text || "").replace(/^\uFEFF/, "");
    const cues = [];
    let idx = 1;
    const rx = /<p\b[^>]*begin=["']([^"']+)["'][^>]*end=["']([^"']+)["'][^>]*>([\s\S]*?)<\/p>/gi;
    let m;
    while ((m = rx.exec(raw)) !== null) {
      const startMs = parseTimestampMs(m[1]);
      const endMs = parseTimestampMs(m[2]);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
      const body = m[3]
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();
      cues.push(makeCue(idx++, startMs, endMs, body));
    }
    return cues;
  }

  function parseSrtOrVtt(text) {
    const normalized = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const blocks = normalized.split(/\n{2,}/);
    const cues = [];
    let idx = 1;
    for (const blk of blocks) {
      const lines = blk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim() !== "");
      if (!lines.length) continue;
      if (/^WEBVTT\b|^NOTE\b|^STYLE\b|^REGION\b/i.test(lines[0])) continue;
      let timeLineIdx = -1;
      for (let i = 0; i < Math.min(2, lines.length); i++) {
        if (lines[i].includes("-->")) {
          timeLineIdx = i;
          break;
        }
      }
      if (timeLineIdx === -1) continue;
      const arrow = lines[timeLineIdx].split("-->");
      if (arrow.length < 2) continue;
      const startMs = parseTimestampMs(arrow[0].trim());
      const endToken = arrow[1].trim().split(/\s+/)[0];
      const endMs = parseTimestampMs(endToken);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
      const textBody = lines.slice(timeLineIdx + 1).join("\n").replace(/<[^>]+>/g, "").trim();
      cues.push(makeCue(idx++, startMs, endMs, textBody));
    }
    return cues;
  }

  function parseSrt(raw) {
    return parseSrtOrVtt(raw);
  }

  function parseSubtitles(raw) {
    const fmt = detectFormat(raw);
    let cues = [];
    if (fmt === "ass") cues = parseAss(raw);
    else if (fmt === "sbv") cues = parseSbv(raw);
    else if (fmt === "ttml") cues = parseTtml(raw);
    else cues = parseSrtOrVtt(raw);
    return { format: fmt, cues };
  }

  function formatSrt(cues) {
    const list = normalizeCueList(cues);
    return list.map((c, i) => (i + 1) + "\n" + formatSrtTime(c.startMs) + " --> " + formatSrtTime(c.endMs) + "\n" + c.text).join("\n\n") + "\n";
  }

  function serializeSrt(cues) {
    return formatSrt(cues);
  }

  function serializeVtt(cues) {
    const list = normalizeCueList(cues);
    return "WEBVTT\n\n" + list.map((c) => formatVttTime(c.startMs) + " --> " + formatVttTime(c.endMs) + "\n" + c.text).join("\n\n") + "\n";
  }

  function serializeAss(cues, title) {
    const list = normalizeCueList(cues);
    const header = [
      "[Script Info]",
      "; Script generated by Kova Sub Offline Timed Text Workbench",
      "Title: " + (title || "Kova Sub Export"),
      "ScriptType: v4.00+",
      "WrapStyle: 0",
      "ScaledBorderAndShadow: yes",
      "PlayResX: 1920",
      "PlayResY: 1080",
      "",
      "[V4+ Styles]",
      "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
      "Style: Default,Arial,54,&H00FFFFFF,&H000000FF,&H00101215,&H80000000,0,0,0,0,100,100,0,0,1,2.4,1.2,2,96,96,64,1",
      "",
      "[Events]",
      "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ];
    const events = list.map((c) => {
      const escaped = c.text.replace(/\r?\n/g, "\\N");
      return "Dialogue: 0," + formatAssTime(c.startMs) + "," + formatAssTime(c.endMs) + ",Default,,0,0,0,," + escaped;
    });
    return header.concat(events).join("\n") + "\n";
  }

  function hasCjk(text) {
    return /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(String(text || ""));
  }

  function countReadableChars(text) {
    return String(text || "").replace(/\r?\n/g, "").replace(/\s+/g, " ").trim().length;
  }

  function resolveProfile(profileIdOrObj) {
    if (profileIdOrObj && typeof profileIdOrObj === "object") {
      return { ...QC_PROFILES.netflix_en, ...profileIdOrObj };
    }
    return QC_PROFILES[profileIdOrObj] || QC_PROFILES.netflix_en;
  }

  function resolveFpsValue(v, fallback) {
    if (v === undefined || v === null || v === "") return fallback;
    const key = String(v).trim();
    if (Object.prototype.hasOwnProperty.call(FPS_PRESETS, key)) return FPS_PRESETS[key];
    const n = Number(key);
    return Number.isFinite(n) && n > 1 ? n : fallback;
  }

  function smartWrapText(text, maxCpl, maxLines) {
    const clean = String(text || "").replace(/\r\n/g, "\n").trim();
    if (!clean) return "";
    const existingLines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
    const fitsExisting = existingLines.length <= maxLines && existingLines.every((l) => l.length <= maxCpl);
    if (fitsExisting) return existingLines.join("\n");

    const single = existingLines.join(hasCjk(clean) ? "" : " ").replace(/\s+/g, " ").trim();
    if (single.length <= maxCpl) return single;

    const target = Math.ceil(single.length / 2);
    if (hasCjk(single) && !single.includes(" ")) {
      let splitAt = Math.min(maxCpl, target);
      for (let offset = 0; offset <= 4; offset++) {
        const right = splitAt + offset;
        const left = splitAt - offset;
        if (right < single.length && /[，。！？、；：]/.test(single[right - 1]) && right <= maxCpl) {
          splitAt = right;
          break;
        }
        if (left > 2 && /[，。！？、；：]/.test(single[left - 1]) && left <= maxCpl) {
          splitAt = left;
          break;
        }
      }
      return single.slice(0, splitAt).trim() + "\n" + single.slice(splitAt).trim();
    }

    const words = single.split(" ");
    if (words.length <= 1) {
      return single.slice(0, maxCpl) + "\n" + single.slice(maxCpl);
    }

    // O(W) prefix-length line splitter (replaces O(W^2) slice+join loop)
    const totalLen = single.length;
    let bestSplit = 1;
    let bestPenalty = Infinity;
    let l1Len = 0;
    for (let i = 1; i < words.length; i++) {
      l1Len += (i === 1 ? 0 : 1) + words[i - 1].length;
      const l2Len = totalLen - l1Len - 1;
      const overflow = Math.max(0, l1Len - maxCpl) * 100 + Math.max(0, l2Len - maxCpl) * 100;
      const balance = Math.abs(l1Len - l2Len);
      const bottomHeavyBonus = l2Len >= l1Len ? -2 : 0;
      const score = overflow + balance + bottomHeavyBonus;
      if (score < bestPenalty) {
        bestPenalty = score;
        bestSplit = i;
      }
    }
    return words.slice(0, bestSplit).join(" ") + "\n" + words.slice(bestSplit).join(" ");
  }

  function analyzeTrack(cuesInput, profileIdOrObj) {
    const profile = resolveProfile(profileIdOrObj);
    const cues = normalizeCueList(cuesInput);
    const violations = [];
    const cueMetrics = [];
    let sumCps = 0;
    let peakCps = 0;
    let maxCpl = 0;
    let overlapCount = 0;
    let cpsViolationCount = 0;
    let cplViolationCount = 0;
    let durationViolationCount = 0;
    let gapViolationCount = 0;
    let lineViolationCount = 0;

    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      const durationMs = Math.max(1, c.endMs - c.startMs);
      const chars = countReadableChars(c.text);
      const cjkOnly = hasCjk(c.text) && !/[A-Za-z]{4,}/.test(c.text);
      const cpsLimit = profile.id === "netflix_zh" ? profile.maxCps : (cjkOnly ? profile.maxCpsCjk : profile.maxCps);
      const cplLimit = profile.id === "netflix_zh" ? profile.maxCpl : (cjkOnly ? profile.maxCplCjk : profile.maxCpl);
      const cps = round2(chars / (durationMs / 1000));
      const lines = c.text ? c.text.split("\n") : [""];
      const longestLine = lines.reduce((m, ln) => Math.max(m, ln.length), 0);

      sumCps += cps;
      if (cps > peakCps) peakCps = cps;
      if (longestLine > maxCpl) maxCpl = longestLine;

      const rowViolations = [];
      let gapBeforeMs = i === 0 ? null : c.startMs - cues[i - 1].endMs;
      let overlapMs = 0;

      if (cps > cpsLimit) {
        cpsViolationCount++;
        rowViolations.push({
          cue: c.index,
          code: "CPS_EXCEEDED",
          severity: "warn",
          observed: cps,
          limit: cpsLimit,
          detail: cps + " CPS > " + cpsLimit + " CPS",
        });
      }
      if (durationMs < profile.minDurMs) {
        durationViolationCount++;
        rowViolations.push({
          cue: c.index,
          code: "TOO_SHORT_DURATION",
          severity: "warn",
          observed: durationMs,
          limit: profile.minDurMs,
          detail: durationMs + "ms < " + profile.minDurMs + "ms",
        });
      }
      if (durationMs > profile.maxDurMs) {
        durationViolationCount++;
        rowViolations.push({
          cue: c.index,
          code: "TOO_LONG_DURATION",
          severity: "warn",
          observed: durationMs,
          limit: profile.maxDurMs,
          detail: durationMs + "ms > " + profile.maxDurMs + "ms",
        });
      }
      if (lines.length > profile.maxLines) {
        lineViolationCount++;
        rowViolations.push({
          cue: c.index,
          code: "TOO_MANY_LINES",
          severity: "warn",
          observed: lines.length,
          limit: profile.maxLines,
          detail: lines.length + " lines > " + profile.maxLines,
        });
      }
      if (longestLine > cplLimit) {
        cplViolationCount++;
        rowViolations.push({
          cue: c.index,
          code: "LINE_LENGTH_OVERFLOW",
          severity: "warn",
          observed: longestLine,
          limit: cplLimit,
          detail: longestLine + " CPL > " + cplLimit,
        });
      }
      if (i > 0) {
        if (gapBeforeMs < 0) {
          overlapCount++;
          overlapMs = Math.abs(gapBeforeMs);
          rowViolations.push({
            cue: c.index,
            code: "TIMECODE_OVERLAP",
            severity: "error",
            observed: gapBeforeMs,
            limit: profile.minGapMs,
            detail: "Overlap -" + overlapMs + "ms with #" + cues[i - 1].index,
          });
        } else if (profile.minGapMs > 0 && gapBeforeMs < profile.minGapMs) {
          gapViolationCount++;
          rowViolations.push({
            cue: c.index,
            code: "SHORT_GAP",
            severity: "warn",
            observed: gapBeforeMs,
            limit: profile.minGapMs,
            detail: "Gap " + gapBeforeMs + "ms < " + profile.minGapMs + "ms",
          });
        }
      }

      for (const v of rowViolations) violations.push(v);

      const hasError = rowViolations.some((v) => v.severity === "error");
      const severity = hasError ? "error" : (rowViolations.length ? "warn" : "ok");
      cueMetrics.push({
        index: c.index,
        startMs: c.startMs,
        endMs: c.endMs,
        durationMs,
        chars,
        cps,
        cpsLimit,
        cplLimit,
        lineCount: lines.length,
        maxLineLen: longestLine,
        gapBeforeMs,
        overlapMs,
        severity,
        violations: rowViolations,
      });
    }

    // Mark predecessor cue as overlap-participating for visual timeline pairing
    for (let i = 1; i < cueMetrics.length; i++) {
      if (cueMetrics[i].overlapMs > 0) {
        cueMetrics[i - 1].overlapsNext = true;
      }
    }

    const failingCueCount = cueMetrics.filter((m) => m.violations.length > 0).length;
    const passRatePct = cues.length ? round2(((cues.length - failingCueCount) / cues.length) * 100) : 100;
    const totalDurationMs = cues.length ? cues.reduce((m, c) => Math.max(m, c.endMs), 0) : 0;

    return {
      profile,
      cueCount: cues.length,
      violationCount: violations.length,
      overlapCount,
      cpsViolationCount,
      cplViolationCount,
      durationViolationCount,
      gapViolationCount,
      lineViolationCount,
      failingCueCount,
      passRatePct,
      meanCps: cues.length ? round2(sumCps / cues.length) : 0,
      peakCps,
      maxCpl,
      totalDurationMs,
      verdict: violations.length === 0 ? "PASS" : "NEEDS_FIX",
      violations,
      issues: violations,
      cueMetrics,
    };
  }

  function autoHealTrack(cuesInput, profileIdOrObj) {
    const profile = resolveProfile(profileIdOrObj);
    const before = analyzeTrack(cuesInput, profile);
    const working = normalizeCueList(cuesInput).map((c) => ({ ...c }));

    let linesWrapped = 0;
    let durationsAdjusted = 0;
    let overlapsFixed = 0;
    let gapsFixed = 0;

    // Pass 1: Line wrapping & reading-speed / duration floor-ceiling repair
    const minNeededDurs = [];
    for (let i = 0; i < working.length; i++) {
      const c = working[i];
      const cjkOnly = hasCjk(c.text) && !/[A-Za-z]{4,}/.test(c.text);
      const cpsLimit = profile.id === "netflix_zh" ? profile.maxCps : (cjkOnly ? profile.maxCpsCjk : profile.maxCps);
      const cplLimit = profile.id === "netflix_zh" ? profile.maxCpl : (cjkOnly ? profile.maxCplCjk : profile.maxCpl);

      const wrapped = smartWrapText(c.text, cplLimit, profile.maxLines);
      if (wrapped !== c.text) {
        c.text = wrapped;
        linesWrapped++;
      }

      const chars = countReadableChars(c.text);
      const cpsNeedMs = chars > 0 ? Math.ceil((chars / cpsLimit) * 1000) + 45 : profile.minDurMs;
      const needDurMs = Math.min(profile.maxDurMs, Math.max(profile.minDurMs, cpsNeedMs));
      minNeededDurs.push(needDurMs);

      const curDur = c.endMs - c.startMs;
      if (curDur < needDurMs) {
        c.endMs = c.startMs + needDurMs;
        durationsAdjusted++;
      } else if (curDur > profile.maxDurMs) {
        c.endMs = c.startMs + Math.max(needDurMs, profile.maxDurMs);
        durationsAdjusted++;
      }
    }

    // Pass 2: Deterministic overlap elimination & 2-frame minimum gap enforcement
    const minGap = Math.max(0, profile.minGapMs);
    for (let i = 1; i < working.length; i++) {
      const prev = working[i - 1];
      const cur = working[i];
      const gap = cur.startMs - prev.endMs;
      if (gap < minGap) {
        if (gap < 0) overlapsFixed++;
        else gapsFixed++;

        const prevFloorEnd = prev.startMs + minNeededDurs[i - 1];
        const maxTrimmedPrevEnd = cur.startMs - minGap;
        if (maxTrimmedPrevEnd >= prevFloorEnd) {
          prev.endMs = maxTrimmedPrevEnd;
        } else {
          prev.endMs = prevFloorEnd;
          const pushMs = (prev.endMs + minGap) - cur.startMs;
          if (pushMs > 0) {
            const curDur = cur.endMs - cur.startMs;
            cur.startMs += pushMs;
            cur.endMs = cur.startMs + curDur;
          }
        }
      }
    }

    const healed = normalizeCueList(working);
    const after = analyzeTrack(healed, profile);
    return {
      cues: healed,
      before,
      after,
      summary: {
        violationsBefore: before.violationCount,
        violationsAfter: after.violationCount,
        overlapsFixed: Math.max(0, before.overlapCount - after.overlapCount),
        gapsFixed: Math.max(0, before.gapViolationCount - after.gapViolationCount),
        linesWrapped,
        durationsAdjusted,
      },
    };
  }

  function shiftCues(cuesInput, offsetMs, startFromIndex) {
    const cues = normalizeCueList(cuesInput);
    const delta = Math.round(Number(offsetMs) || 0);
    const fromIdx = Math.max(1, Math.round(Number(startFromIndex) || 1));
    return cues.map((c, idx) => {
      if (idx + 1 < fromIdx) return c;
      const ns = Math.max(0, c.startMs + delta);
      const ne = Math.max(ns + 1, c.endMs + delta);
      return makeCue(idx + 1, ns, ne, c.text);
    });
  }

  function conformFpsCues(cuesInput, opts) {
    const o = opts || {};
    const cues = normalizeCueList(cuesInput);
    const srcFps = resolveFpsValue(o.srcFps || o.src_fps, 24000 / 1001);
    const dstFps = resolveFpsValue(o.dstFps || o.dst_fps, 25);

    let scale = srcFps / dstFps;
    let interceptMs = 0;
    let mode = "FPS_RATIO_LINEAR";

    let warning = null;
    if (
      o.anchor1SrcMs !== undefined && o.anchor2SrcMs !== undefined &&
      o.anchor1DstMs !== undefined && o.anchor2DstMs !== undefined &&
      Number.isFinite(Number(o.anchor1SrcMs)) &&
      Number.isFinite(Number(o.anchor2SrcMs)) &&
      Number.isFinite(Number(o.anchor1DstMs)) &&
      Number.isFinite(Number(o.anchor2DstMs)) &&
      Number(o.anchor2SrcMs) !== Number(o.anchor1SrcMs)
    ) {
      const s1 = Number(o.anchor1SrcMs);
      const s2 = Number(o.anchor2SrcMs);
      const d1 = Number(o.anchor1DstMs);
      const d2 = Number(o.anchor2DstMs);
      const candScale = (d2 - d1) / (s2 - s1);
      if (Number.isFinite(candScale) && candScale > 0.05 && candScale < 20) {
        scale = candScale;
        interceptMs = d1 - scale * s1;
        mode = "TWO_POINT_ANCHOR_LINEAR";
      } else {
        warning = "INVALID_ANCHOR_SLOPE";
        scale = 1;
        interceptMs = 0;
        mode = "REJECTED_INVALID_ANCHOR";
      }
    }

    const fixed = warning
      ? cues.map((c, idx) => makeCue(idx + 1, c.startMs, c.endMs, c.text))
      : cues.map((c, idx) => {
          const ns = Math.max(0, Math.round(c.startMs * scale + interceptMs));
          const ne = Math.max(ns + 1, Math.round(c.endMs * scale + interceptMs));
          return makeCue(idx + 1, ns, ne, c.text);
        });

    const driftAt1hMs = Math.round(3600000 * (scale - 1) + interceptMs);
    return {
      cues: fixed,
      mode,
      warning,
      srcFps: Number(srcFps.toFixed(4)),
      dstFps: Number(dstFps.toFixed(4)),
      scaleFactor: Number(scale.toFixed(7)),
      driftAt1hMs,
    };
  }

  function mergeBilingualTracks(primaryInput, secondaryInput, opts) {
    const o = opts || {};
    const pCues = Array.isArray(primaryInput) ? normalizeCueList(primaryInput) : parseSubtitles(primaryInput).cues;
    const sCues = Array.isArray(secondaryInput) ? normalizeCueList(secondaryInput) : parseSubtitles(secondaryInput).cues;
    const maxGapMs = Math.max(0, Number(o.maxGapMs ?? o.max_match_gap_ms ?? 600));
    const order = o.order === "secondary_top" ? "secondary_top" : "primary_top";

    const usedSec = new Set();
    const merged = [];
    const pairs = [];
    let matchedCount = 0;

    for (const p of pCues) {
      const matchedTexts = [];
      for (let j = 0; j < sCues.length; j++) {
        if (usedSec.has(j)) continue;
        const s = sCues[j];
        const overlap = Math.min(p.endMs, s.endMs) - Math.max(p.startMs, s.startMs);
        const centerDist = Math.abs(((p.startMs + p.endMs) / 2) - ((s.startMs + s.endMs) / 2));
        if (overlap > 0 || centerDist <= maxGapMs) {
          usedSec.add(j);
          matchedTexts.push(s.text);
        }
      }
      if (matchedTexts.length) matchedCount++;
      const secBlock = matchedTexts.join(" / ");
      const combined = secBlock
        ? (order === "secondary_top" ? secBlock + "\n" + p.text : p.text + "\n" + secBlock)
        : p.text;
      merged.push({ startMs: p.startMs, endMs: p.endMs, text: combined });
      pairs.push({
        startMs: p.startMs,
        endMs: p.endMs,
        primaryText: p.text,
        secondaryText: secBlock,
        matched: Boolean(secBlock),
      });
    }

    let unmatchedSecondary = 0;
    for (let j = 0; j < sCues.length; j++) {
      if (!usedSec.has(j)) {
        unmatchedSecondary++;
        merged.push({ startMs: sCues[j].startMs, endMs: sCues[j].endMs, text: sCues[j].text });
        pairs.push({
          startMs: sCues[j].startMs,
          endMs: sCues[j].endMs,
          primaryText: "",
          secondaryText: sCues[j].text,
          matched: false,
        });
      }
    }

    merged.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
    pairs.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);

    return {
      cues: normalizeCueList(merged),
      pairs,
      primaryCount: pCues.length,
      secondaryCount: sCues.length,
      alignedPairs: matchedCount,
      unmatchedSecondary,
      order,
    };
  }

  function findActiveCueAtVideoTime(cuesInput, videoTimeMs) {
    const t = Number(videoTimeMs) || 0;
    const cues = normalizeCueList(cuesInput);
    for (let i = 0; i < cues.length; i++) {
      if (t >= cues[i].startMs && t <= cues[i].endMs) return cues[i];
    }
    return null;
  }

  function buildQcReportJson(audit, meta) {
    const info = meta || {};
    return JSON.stringify(
      {
        schema: "KOVA_SUB_TIMED_TEXT_QC_REPORT_V2",
        generated_at_utc: new Date().toISOString(),
        source_file: info.fileName || "untitled.srt",
        standard_id: audit.profile.id,
        standard_limits: {
          max_cps: audit.profile.maxCps,
          max_cpl: audit.profile.maxCpl,
          max_lines: audit.profile.maxLines,
          min_duration_ms: audit.profile.minDurMs,
          max_duration_ms: audit.profile.maxDurMs,
          min_gap_ms: audit.profile.minGapMs,
        },
        summary: {
          verdict: audit.verdict,
          cue_count: audit.cueCount,
          pass_rate_pct: audit.passRatePct,
          violation_count: audit.violationCount,
          overlap_count: audit.overlapCount,
          mean_cps: audit.meanCps,
          peak_cps: audit.peakCps,
          max_cpl: audit.maxCpl,
        },
        violations: audit.violations,
        cues: audit.cueMetrics,
      },
      null,
      2
    ) + "\n";
  }

  function csvCell(v) {
    const s = String(v == null ? "" : v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function buildQcReportCsv(audit, cuesInput) {
    const cues = normalizeCueList(cuesInput || []);
    const header = [
      "Cue",
      "Start",
      "End",
      "Duration_ms",
      "CPS",
      "Max_CPL",
      "Lines",
      "Gap_Before_ms",
      "Status",
      "Violation_Codes",
      "Text",
    ].join(",");
    const rows = audit.cueMetrics.map((m, idx) => {
      const text = cues[idx] ? cues[idx].text.replace(/\n/g, " / ") : "";
      const codes = m.violations.map((v) => v.code).join(";");
      return [
        m.index,
        formatSrtTime(m.startMs),
        formatSrtTime(m.endMs),
        m.durationMs,
        m.cps,
        m.maxLineLen,
        m.lineCount,
        m.gapBeforeMs == null ? "" : m.gapBeforeMs,
        m.severity.toUpperCase(),
        codes,
        text,
      ].map(csvCell).join(",");
    });
    return "\uFEFF" + [header].concat(rows).join("\r\n") + "\r\n";
  }

  // Backward-compatible legacy payload entrypoints
  function parseInputObject(payloadText, defaults) {
    const text = String(payloadText || "").trim();
    if (text.startsWith("{")) {
      try {
        return { ...defaults, ...JSON.parse(text) };
      } catch {
        // treat as raw subtitle content
      }
    }
    return { ...defaults, content: text };
  }

  function runSrtTimeShift(payloadText) {
    const inp = parseInputObject(payloadText, { offset_ms: 1250, start_from_index: 1, content: "" });
    const parsed = parseSubtitles(inp.content);
    const shifted = shiftCues(parsed.cues, inp.offset_ms, inp.start_from_index);
    return {
      engine: "KovaSubEngine.runSrtTimeShift",
      detected_format: parsed.format,
      cue_count: shifted.length,
      offset_ms: Math.round(Number(inp.offset_ms) || 0),
      exported_srt: serializeSrt(shifted),
      exported_vtt: serializeVtt(shifted),
      exported_ass: serializeAss(shifted),
    };
  }

  function runNetflixCpsQc(payloadText) {
    const inp = parseInputObject(payloadText, { profile: "netflix_en", content: "" });
    const parsed = parseSubtitles(inp.content);
    const healed = autoHealTrack(parsed.cues, inp.profile);
    return {
      engine: "KovaSubEngine.runNetflixCpsQc",
      detected_format: parsed.format,
      cue_count: parsed.cues.length,
      netflix_pass_rate_pct: healed.before.passRatePct,
      mean_cps: healed.before.meanCps,
      peak_cps: healed.before.peakCps,
      violation_count: healed.before.violationCount,
      violations: healed.before.violations,
      issues: healed.before.violations,
      auto_healed_srt: serializeSrt(healed.cues),
      auto_healed_vtt: serializeVtt(healed.cues),
      auto_healed_ass: serializeAss(healed.cues),
    };
  }

  function runFpsDriftFix(payloadText) {
    const inp = parseInputObject(payloadText, { src_fps: "23.976", dst_fps: "25", content: "" });
    const parsed = parseSubtitles(inp.content);
    const res = conformFpsCues(parsed.cues, {
      srcFps: inp.src_fps,
      dstFps: inp.dst_fps,
      anchor1SrcMs: inp.anchor_1_src_ms,
      anchor2SrcMs: inp.anchor_2_src_ms,
      anchor1DstMs: inp.anchor_1_dst_ms,
      anchor2DstMs: inp.anchor_2_dst_ms,
    });
    return {
      engine: "KovaSubEngine.runFpsDriftFix",
      calibration_mode: res.mode,
      src_fps: res.srcFps,
      dst_fps: res.dstFps,
      scale_factor: res.scaleFactor,
      drift_at_1h_ms: res.driftAt1hMs,
      cue_count: res.cues.length,
      exported_srt: serializeSrt(res.cues),
      exported_vtt: serializeVtt(res.cues),
      exported_ass: serializeAss(res.cues),
    };
  }

  function runBilingualMerge(payloadText) {
    const inp = parseInputObject(payloadText, { primary_srt: "", secondary_srt: "", max_match_gap_ms: 600, order: "primary_top" });
    const res = mergeBilingualTracks(inp.primary_srt || inp.primary || "", inp.secondary_srt || inp.secondary || "", {
      maxGapMs: inp.max_match_gap_ms,
      order: inp.order,
    });
    return {
      engine: "KovaSubEngine.runBilingualMerge",
      primary_cues: res.primaryCount,
      secondary_cues: res.secondaryCount,
      aligned_pairs: res.alignedPairs,
      merged_cue_count: res.cues.length,
      exported_srt: serializeSrt(res.cues),
      exported_vtt: serializeVtt(res.cues),
      exported_ass: serializeAss(res.cues),
    };
  }

  const api = {
    FPS_PRESETS,
    QC_PROFILES,
    BUILTIN_SAMPLES,
    decodeSubtitleBuffer,
    parseTimestampMs,
    formatSrtTime,
    formatVttTime,
    formatAssTime,
    formatSmpteTimecode,
    detectFormat,
    parseSrt,
    parseAss,
    parseSbv,
    parseTtml,
    parseSubtitles,
    formatSrt,
    serializeSrt,
    serializeVtt,
    serializeAss,
    smartWrapText,
    analyzeTrack,
    autoHealTrack,
    shiftCues,
    conformFpsCues,
    mergeBilingualTracks,
    findActiveCueAtVideoTime,
    buildQcReportJson,
    buildQcReportCsv,
    // Compatibility aliases
    shiftTimeline: runSrtTimeShift,
    auditNetflixCps: runNetflixCpsQc,
    fixFpsDrift: runFpsDriftFix,
    mergeBilingual: runBilingualMerge,
    runSrtTimeShift,
    runNetflixCpsQc,
    runFpsDriftFix,
    runBilingualMerge,
  };

  root.KovaSubEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
