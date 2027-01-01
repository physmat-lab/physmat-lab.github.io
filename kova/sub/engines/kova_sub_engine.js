/**
 * Kova Sub — Deterministic SRT / WebVTT / ASS Subtitle Timing, Netflix CPS QC & Bilingual Merge Engine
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

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseTimestampMs(raw) {
    const s = String(raw || "").trim();
    // HH:MM:SS,mmm or HH:MM:SS.mmm or MM:SS.mmm or H:MM:SS.cc (ASS centiseconds)
    const m3 = s.match(/^(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})$/);
    if (m3) {
      const h = Number(m3[1]), m = Number(m3[2]), sec = Number(m3[3]);
      let frac = m3[4];
      if (frac.length === 1) frac = frac + "00";
      else if (frac.length === 2) frac = frac + "0";
      return ((h * 3600) + (m * 60) + sec) * 1000 + Number(frac);
    }
    const m2 = s.match(/^(\d{1,2}):(\d{2})[.,](\d{1,3})$/);
    if (m2) {
      const m = Number(m2[1]), sec = Number(m2[2]);
      let frac = m2[3];
      if (frac.length === 1) frac = frac + "00";
      else if (frac.length === 2) frac = frac + "0";
      return ((m * 60) + sec) * 1000 + Number(frac);
    }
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

  function detectFormat(text) {
    const t = String(text || "").trim();
    if (/^\[Script Info\]/i.test(t) || /^Dialogue:\s*/im.test(t)) return "ass";
    if (/^WEBVTT\b/i.test(t)) return "vtt";
    return "srt";
  }

  function parseAss(text) {
    const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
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
      cues.push({ index: idx++, start_ms: startMs, end_ms: Math.max(endMs, startMs + 1), text: rawText });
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
      const timeLine = lines[timeLineIdx];
      const arrow = timeLine.split("-->");
      if (arrow.length < 2) continue;
      const startMs = parseTimestampMs(arrow[0].trim());
      const endToken = arrow[1].trim().split(/\s+/)[0];
      const endMs = parseTimestampMs(endToken);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
      const textBody = lines.slice(timeLineIdx + 1).join("\n").replace(/<[^>]+>/g, "").trim();
      cues.push({
        index: idx++,
        start_ms: startMs,
        end_ms: Math.max(endMs, startMs + 1),
        text: textBody,
      });
    }
    return cues;
  }

  function parseSubtitles(raw) {
    const fmt = detectFormat(raw);
    const cues = fmt === "ass" ? parseAss(raw) : parseSrtOrVtt(raw);
    return { format: fmt, cues };
  }

  function serializeSrt(cues) {
    return cues.map((c, i) => (i + 1) + "\n" + formatSrtTime(c.start_ms) + " --> " + formatSrtTime(c.end_ms) + "\n" + c.text).join("\n\n") + "\n";
  }

  function serializeVtt(cues) {
    return "WEBVTT\n\n" + cues.map((c) => formatVttTime(c.start_ms) + " --> " + formatVttTime(c.end_ms) + "\n" + c.text).join("\n\n") + "\n";
  }

  function hasCjk(text) {
    return /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(String(text || ""));
  }

  function countReadableChars(text) {
    return String(text || "").replace(/\r?\n/g, "").replace(/\s+/g, " ").trim().length;
  }

  function resolveFpsValue(v, fallback) {
    if (v === undefined || v === null || v === "") return fallback;
    const key = String(v).trim();
    if (Object.prototype.hasOwnProperty.call(FPS_PRESETS, key)) return FPS_PRESETS[key];
    const n = Number(key);
    return Number.isFinite(n) && n > 1 ? n : fallback;
  }

  function parseInputObject(payloadText, defaults) {
    const text = String(payloadText || "").trim();
    if (text.startsWith("{")) {
      try {
        return { ...defaults, ...JSON.parse(text) };
      } catch {
        // treat as raw subtitle text
      }
    }
    return { ...defaults, content: text };
  }

  function renderSubDownloads(srtText, vttText, baseName, summaryLine) {
    if (typeof document === "undefined") return;
    try {
      const outEl = document.getElementById("tool-output");
      if (!outEl || !outEl.parentElement) return;
      let box = document.getElementById("kova-engine-enhance");
      if (!box) {
        box = document.createElement("div");
        box.id = "kova-engine-enhance";
        box.style.cssText = "margin-top:14px;padding:14px;border:1px solid var(--line-strong,rgba(255,255,255,0.14));border-radius:10px;background:var(--surface-elevated,rgba(255,255,255,0.03));max-width:100%;overflow-x:auto;box-sizing:border-box;";
        outEl.parentElement.appendChild(box);
      }
      box.innerHTML = `<div style="font-size:13px;color:var(--ink-2,#b4b8c2);margin-bottom:10px;">${escHtml(summaryLine)}</div>`
        + `<div style="display:flex;flex-wrap:wrap;gap:8px;">`
        + `<button type="button" id="kova-sub-dl-srt" class="btn-primary" style="font-size:13px;padding:8px 12px;">Download ${escHtml(baseName)}.srt</button>`
        + `<button type="button" id="kova-sub-dl-vtt" class="btn-secondary" style="font-size:13px;padding:8px 12px;">Download ${escHtml(baseName)}.vtt</button>`
        + `</div>`;
      const triggerDl = (data, ext, mime) => {
        const blob = new Blob([data], { type: mime + ";charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = baseName + "." + ext;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
      document.getElementById("kova-sub-dl-srt")?.addEventListener("click", () => triggerDl(srtText, "srt", "text/plain"));
      document.getElementById("kova-sub-dl-vtt")?.addEventListener("click", () => triggerDl(vttText, "vtt", "text/vtt"));
    } catch {
      // non-fatal
    }
  }

  function shiftTimeline(payloadText) {
    const inp = parseInputObject(payloadText, { offset_ms: 1250, start_from_index: 1, clamp_zero: true, content: "" });
    const parsed = parseSubtitles(inp.content);
    const offsetMs = Math.round(Number(inp.offset_ms) || 0);
    const startFrom = Math.max(1, Math.round(Number(inp.start_from_index) || 1));
    const clampZero = inp.clamp_zero !== false;

    const shifted = parsed.cues.map((c, idx) => {
      const apply = (idx + 1) >= startFrom;
      const rawStart = apply ? c.start_ms + offsetMs : c.start_ms;
      const rawEnd = apply ? c.end_ms + offsetMs : c.end_ms;
      const s = clampZero ? Math.max(0, rawStart) : rawStart;
      const e = Math.max(s + 1, clampZero ? Math.max(0, rawEnd) : rawEnd);
      return { index: idx + 1, start_ms: s, end_ms: e, text: c.text };
    });

    const outSrt = serializeSrt(shifted);
    const outVtt = serializeVtt(shifted);
    const preview = shifted.slice(0, 4).map((c, i) => ({
      index: c.index,
      before: formatSrtTime(parsed.cues[i].start_ms) + " --> " + formatSrtTime(parsed.cues[i].end_ms),
      after: formatSrtTime(c.start_ms) + " --> " + formatSrtTime(c.end_ms),
      delta_ms: c.start_ms - parsed.cues[i].start_ms,
    }));

    renderSubDownloads(outSrt, outVtt, "kova_sub_shifted", `Shifted ${shifted.length} cues by ${offsetMs >= 0 ? "+" : ""}${offsetMs} ms (detected ${parsed.format.toUpperCase()}).`);
    return {
      engine: "KovaSubEngine.shiftTimeline",
      detected_format: parsed.format,
      cue_count: shifted.length,
      offset_ms: offsetMs,
      start_from_index: startFrom,
      first_cue_after: shifted[0] ? formatSrtTime(shifted[0].start_ms) : "00:00:00,000",
      last_cue_end_after: shifted.length ? formatSrtTime(shifted[shifted.length - 1].end_ms) : "00:00:00,000",
      preview_deltas: preview,
      exported_srt: outSrt,
      exported_vtt: outVtt,
    };
  }

  function auditNetflixCps(payloadText) {
    const inp = parseInputObject(payloadText, { max_cps_latin: 20, max_cps_cjk: 12, min_gap_ms: 83, min_duration_ms: 833, max_duration_ms: 7000, content: "" });
    const parsed = parseSubtitles(inp.content);
    const maxCpsLatin = Number(inp.max_cps_latin) || 20;
    const maxCpsCjk = Number(inp.max_cps_cjk) || 12;
    const minGapMs = Math.max(0, Number(inp.min_gap_ms) || 83);
    const minDurMs = Math.max(100, Number(inp.min_duration_ms) || 833);
    const maxDurMs = Math.max(1000, Number(inp.max_duration_ms) || 7000);

    const violations = [];
    let maxObservedCps = 0;
    let sumCps = 0;
    const healed = parsed.cues.map((c) => ({ ...c }));

    for (let i = 0; i < parsed.cues.length; i++) {
      const c = parsed.cues[i];
      const durMs = Math.max(1, c.end_ms - c.start_ms);
      const chars = countReadableChars(c.text);
      const isCjk = hasCjk(c.text);
      const limitCps = isCjk ? maxCpsCjk : maxCpsLatin;
      const cps = round2(chars / (durMs / 1000));
      sumCps += cps;
      if (cps > maxObservedCps) maxObservedCps = cps;

      const lines = c.text.split("\n");
      const lineLimit = isCjk ? 16 : 42;

      if (cps > limitCps) {
        violations.push({ cue: c.index, code: "CPS_EXCEEDED", observed: cps, limit: limitCps, detail: `${cps} CPS exceeds ${limitCps} CPS` });
      }
      if (durMs < minDurMs) {
        violations.push({ cue: c.index, code: "TOO_SHORT_DURATION", observed: durMs, limit: minDurMs, detail: `${durMs}ms < ${minDurMs}ms minimum` });
      }
      if (durMs > maxDurMs) {
        violations.push({ cue: c.index, code: "TOO_LONG_DURATION", observed: durMs, limit: maxDurMs, detail: `${durMs}ms > ${maxDurMs}ms maximum` });
      }
      if (lines.length > 2) {
        violations.push({ cue: c.index, code: "TOO_MANY_LINES", observed: lines.length, limit: 2, detail: `${lines.length} lines exceeds 2-line limit` });
      }
      if (lines.some((ln) => ln.length > lineLimit)) {
        const longest = Math.max(...lines.map((ln) => ln.length));
        violations.push({ cue: c.index, code: "LINE_LENGTH_OVERFLOW", observed: longest, limit: lineLimit, detail: `${longest} chars exceeds ${lineLimit} per line` });
      }
      if (i > 0) {
        const prev = parsed.cues[i - 1];
        const gap = c.start_ms - prev.end_ms;
        if (gap < 0) {
          violations.push({ cue: c.index, code: "TIMECODE_OVERLAP", observed: gap, limit: minGapMs, detail: `Overlaps cue #${prev.index} by ${Math.abs(gap)}ms` });
          healed[i - 1].end_ms = Math.max(healed[i - 1].start_ms + 250, c.start_ms - minGapMs);
        } else if (gap < minGapMs) {
          violations.push({ cue: c.index, code: "SHORT_GAP", observed: gap, limit: minGapMs, detail: `Gap ${gap}ms < ${minGapMs}ms (2 frames @24fps)` });
          healed[i - 1].end_ms = Math.max(healed[i - 1].start_ms + 250, c.start_ms - minGapMs);
        }
      }
    }

    const failingCues = new Set(violations.map((v) => v.cue)).size;
    const passRate = parsed.cues.length ? round2(((parsed.cues.length - failingCues) / parsed.cues.length) * 100) : 100;
    const healedSrt = serializeSrt(healed);
    const healedVtt = serializeVtt(healed);

    renderSubDownloads(healedSrt, healedVtt, "kova_sub_qc_healed", `Netflix QC: ${violations.length} violations across ${failingCues}/${parsed.cues.length} cues (Peak ${maxObservedCps} CPS).`);
    return {
      engine: "KovaSubEngine.auditNetflixCps",
      detected_format: parsed.format,
      cue_count: parsed.cues.length,
      netflix_pass_rate_pct: passRate,
      mean_cps: parsed.cues.length ? round2(sumCps / parsed.cues.length) : 0,
      peak_cps: maxObservedCps,
      violation_count: violations.length,
      failing_cue_count: failingCues,
      qc_verdict: violations.length === 0 ? "PASS_NETFLIX_SPEC" : "NEEDS_TIMING_FIX",
      violations,
      auto_healed_srt: healedSrt,
      auto_healed_vtt: healedVtt,
    };
  }

  function fixFpsDrift(payloadText) {
    const inp = parseInputObject(payloadText, { src_fps: "23.976", dst_fps: "25", content: "" });
    const parsed = parseSubtitles(inp.content);
    const srcFps = resolveFpsValue(inp.src_fps, 24000 / 1001);
    const dstFps = resolveFpsValue(inp.dst_fps, 25);

    let scale = srcFps / dstFps;
    let interceptMs = 0;
    let calibrationMode = "FPS_RATIO_LINEAR";

    if (Number.isFinite(Number(inp.anchor_1_src_ms)) && Number.isFinite(Number(inp.anchor_2_src_ms))
      && Number.isFinite(Number(inp.anchor_1_dst_ms)) && Number.isFinite(Number(inp.anchor_2_dst_ms))
      && Number(inp.anchor_2_src_ms) !== Number(inp.anchor_1_src_ms)) {
      const s1 = Number(inp.anchor_1_src_ms), s2 = Number(inp.anchor_2_src_ms);
      const d1 = Number(inp.anchor_1_dst_ms), d2 = Number(inp.anchor_2_dst_ms);
      scale = (d2 - d1) / (s2 - s1);
      interceptMs = d1 - scale * s1;
      calibrationMode = "TWO_POINT_ANCHOR_LINEAR";
    }

    const fixed = parsed.cues.map((c, idx) => {
      const ns = Math.max(0, Math.round(c.start_ms * scale + interceptMs));
      const ne = Math.max(ns + 1, Math.round(c.end_ms * scale + interceptMs));
      return { index: idx + 1, start_ms: ns, end_ms: ne, text: c.text };
    });

    const driftAt1hMs = Math.round(3600000 * (scale - 1) + interceptMs);
    const outSrt = serializeSrt(fixed);
    const outVtt = serializeVtt(fixed);

    renderSubDownloads(outSrt, outVtt, "kova_sub_fps_fixed", `FPS Conform ${round2(srcFps)} -> ${round2(dstFps)} (scale ${scale.toFixed(6)}, 1h drift ${driftAt1hMs} ms).`);
    return {
      engine: "KovaSubEngine.fixFpsDrift",
      calibration_mode: calibrationMode,
      src_fps: Number(srcFps.toFixed(4)),
      dst_fps: Number(dstFps.toFixed(4)),
      scale_factor: Number(scale.toFixed(7)),
      drift_at_1h_ms: driftAt1hMs,
      cue_count: fixed.length,
      sample_mapping: fixed.slice(0, 4).map((c, i) => ({
        index: c.index,
        before_start: formatSrtTime(parsed.cues[i].start_ms),
        after_start: formatSrtTime(c.start_ms),
        delta_ms: c.start_ms - parsed.cues[i].start_ms,
      })),
      exported_srt: outSrt,
      exported_vtt: outVtt,
    };
  }

  function mergeBilingual(payloadText) {
    let primaryRaw = "";
    let secondaryRaw = "";
    let maxGapMs = 600;
    let order = "primary_top";

    const trimmed = String(payloadText || "").trim();
    if (trimmed.startsWith("{")) {
      try {
        const obj = JSON.parse(trimmed);
        primaryRaw = String(obj.primary_srt || obj.primary || "");
        secondaryRaw = String(obj.secondary_srt || obj.secondary || "");
        maxGapMs = Math.max(0, Number(obj.max_match_gap_ms) || 600);
        order = obj.order === "secondary_top" ? "secondary_top" : "primary_top";
      } catch {
        // fallback below
      }
    } else if (trimmed.includes("===SECONDARY===")) {
      const parts = trimmed.split("===SECONDARY===");
      primaryRaw = parts[0].trim();
      secondaryRaw = (parts[1] || "").trim();
    } else {
      primaryRaw = trimmed;
    }

    const pCues = parseSubtitles(primaryRaw).cues;
    const sCues = parseSubtitles(secondaryRaw).cues;
    const usedSec = new Set();
    const merged = [];
    let matchedCount = 0;

    for (const p of pCues) {
      const matchedTexts = [];
      for (let j = 0; j < sCues.length; j++) {
        if (usedSec.has(j)) continue;
        const s = sCues[j];
        const overlap = Math.min(p.end_ms, s.end_ms) - Math.max(p.start_ms, s.start_ms);
        const centerDist = Math.abs(((p.start_ms + p.end_ms) / 2) - ((s.start_ms + s.end_ms) / 2));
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
      merged.push({ start_ms: p.start_ms, end_ms: p.end_ms, text: combined });
    }

    // Preserve unmatched secondary cues chronologically
    let unmatchedSec = 0;
    for (let j = 0; j < sCues.length; j++) {
      if (!usedSec.has(j)) {
        unmatchedSec++;
        merged.push({ start_ms: sCues[j].start_ms, end_ms: sCues[j].end_ms, text: sCues[j].text });
      }
    }
    merged.sort((a, b) => a.start_ms - b.start_ms || a.end_ms - b.end_ms);
    const indexed = merged.map((c, i) => ({ index: i + 1, ...c }));
    const outSrt = serializeSrt(indexed);
    const outVtt = serializeVtt(indexed);

    renderSubDownloads(outSrt, outVtt, "kova_sub_bilingual", `Aligned ${matchedCount}/${pCues.length} primary cues with ${sCues.length} secondary cues (${indexed.length} total output).`);
    return {
      engine: "KovaSubEngine.mergeBilingual",
      primary_cues: pCues.length,
      secondary_cues: sCues.length,
      aligned_pairs: matchedCount,
      unmatched_secondary_preserved: unmatchedSec,
      merged_cue_count: indexed.length,
      order,
      exported_srt: outSrt,
      exported_vtt: outVtt,
    };
  }

  const api = {
    parseTimestampMs,
    formatSrtTime,
    formatVttTime,
    parseSubtitles,
    serializeSrt,
    serializeVtt,
    shiftTimeline,
    auditNetflixCps,
    fixFpsDrift,
    mergeBilingual,
  };

  root.KovaSubEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
