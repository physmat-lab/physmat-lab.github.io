/**
 * Kova Audio — Deterministic EBU R128 / ITU-R BS.1770-4 LUFS Loudness, 4x True Peak & RIFF PCM16 WAV Engine
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const PLATFORM_SPECS = Object.freeze([
    { id: "spotify", name: "Spotify / Streaming", target_lufs: -14.0, tol_lu: 1.0, max_dbtp: -1.0 },
    { id: "apple_podcasts", name: "Apple Podcasts", target_lufs: -16.0, tol_lu: 1.0, max_dbtp: -1.0 },
    { id: "youtube", name: "YouTube Loudness", target_lufs: -14.0, tol_lu: 1.0, max_dbtp: -1.0 },
    { id: "ebu_r128", name: "EBU R128 Broadcast", target_lufs: -23.0, tol_lu: 0.5, max_dbtp: -1.0 },
    { id: "atsc_a85", name: "ATSC A/85 US TV", target_lufs: -24.0, tol_lu: 1.0, max_dbtp: -2.0 },
  ]);

  let uploadedWavBytes = null;
  let uploadedWavName = "";

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function bytesToBase64(bytes) {
    if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(clean, "base64"));
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /**
   * Computes exact ITU-R BS.1770-4 Stage 1 (pre-filter high-shelf) & Stage 2 (RLB high-pass) biquads.
   * At 48000 Hz uses the canonical ITU specification constants; at other rates derives exact bilinear form.
   */
  function getKWeightingCoeffs(sampleRate) {
    if (Math.round(sampleRate) === 48000) {
      return {
        shelf: {
          b0: 1.53512485958697,
          b1: -2.69169618940638,
          b2: 1.19839281085285,
          a1: -1.69065929318241,
          a2: 0.73248077421585,
        },
        hp: {
          b0: 1.0,
          b1: -2.0,
          b2: 1.0,
          a1: -1.99004745483398,
          a2: 0.99007225036621,
        },
      };
    }
    const fs = Math.max(8000, Number(sampleRate) || 48000);
    // Stage 1: high-shelf +3.999843853973347 dB, Q = 0.7071752369554196, fc = 1681.974450955533 Hz
    const db = 3.999843853973347;
    const f0 = 1681.974450955533;
    const Q = 0.7071752369554196;
    const K = Math.tan((Math.PI * f0) / fs);
    const Vh = Math.pow(10, db / 20);
    const Vb = Math.pow(Vh, 0.4996667741545416);
    const a0s = 1 + K / Q + K * K;
    const shelf = {
      b0: (Vh + (Vb * K) / Q + K * K) / a0s,
      b1: (2 * (K * K - Vh)) / a0s,
      b2: (Vh - (Vb * K) / Q + K * K) / a0s,
      a1: (2 * (K * K - 1)) / a0s,
      a2: (1 - K / Q + K * K) / a0s,
    };
    // Stage 2: RLB high-pass fc = 38.13547087602444 Hz, Q = 0.5003270373238773
    const fhp = 38.13547087602444;
    const Qhp = 0.5003270373238773;
    const Kh = Math.tan((Math.PI * fhp) / fs);
    const a0h = 1 + Kh / Qhp + Kh * Kh;
    const hp = {
      b0: 1.0,
      b1: -2.0,
      b2: 1.0,
      a1: (2 * (Kh * Kh - 1)) / a0h,
      a2: (1 - Kh / Qhp + Kh * Kh) / a0h,
    };
    return { shelf, hp };
  }

  function applyBiquad(samples, c) {
    const out = new Float64Array(samples.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const { b0, b1, b2, a1, a2 } = c;
    for (let i = 0; i < samples.length; i++) {
      const x0 = samples[i];
      const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      out[i] = y0;
      x2 = x1; x1 = x0;
      y2 = y1; y1 = y0;
    }
    return out;
  }

  // 4x oversampling polyphase Hann-windowed Sinc kernels (phases 0.25, 0.50, 0.75)
  function buildSincKernel(phase, halfTaps) {
    const len = halfTaps * 2;
    const k = new Float64Array(len);
    let sum = 0;
    for (let i = 0; i < len; i++) {
      const n = i - halfTaps + 1 - phase;
      const sinc = Math.abs(n) < 1e-12 ? 1.0 : Math.sin(Math.PI * n) / (Math.PI * n);
      const win = 0.5 * (1 - Math.cos((2 * Math.PI * (i + 0.5)) / len));
      k[i] = sinc * win;
      sum += k[i];
    }
    for (let i = 0; i < len; i++) k[i] /= sum;
    return k;
  }

  const HALF_TAPS = 6;
  const TP_KERNELS = [
    buildSincKernel(0.25, HALF_TAPS),
    buildSincKernel(0.50, HALF_TAPS),
    buildSincKernel(0.75, HALF_TAPS),
  ];

  function analyzeTruePeak(channels, ceilingDbtp) {
    const ceilingLin = Math.pow(10, ceilingDbtp / 20);
    let maxSample = 0;
    let maxTrue = 0;
    let interSampleViolations = 0;
    const hotspotFrames = [];

    for (let ch = 0; ch < channels.length; ch++) {
      const s = channels[ch];
      const n = s.length;
      for (let i = 0; i < n; i++) {
        const absS = Math.abs(s[i]);
        if (absS > maxSample) maxSample = absS;
        if (absS > maxTrue) maxTrue = absS;
        if (i >= HALF_TAPS - 1 && i < n - HALF_TAPS) {
          for (let p = 0; p < 3; p++) {
            const ker = TP_KERNELS[p];
            let acc = 0;
            const base = i - HALF_TAPS + 1;
            for (let t = 0; t < ker.length; t++) acc += s[base + t] * ker[t];
            const absTp = Math.abs(acc);
            if (absTp > maxTrue) maxTrue = absTp;
            if (absTp > ceilingLin && absS <= ceilingLin) {
              interSampleViolations++;
              if (hotspotFrames.length < 12) {
                hotspotFrames.push({ channel: ch + 1, sample_index: i, phase: (p + 1) * 0.25, dbtp: round2(20 * Math.log10(Math.max(1e-12, absTp))) });
              }
            }
          }
        }
      }
    }

    return {
      sample_peak_dbfs: maxSample > 1e-12 ? round2(20 * Math.log10(maxSample)) : -120,
      true_peak_dbtp: maxTrue > 1e-12 ? round2(20 * Math.log10(maxTrue)) : -120,
      true_peak_linear: maxTrue,
      overshoot_db: maxSample > 1e-12 && maxTrue > maxSample ? round2(20 * Math.log10(maxTrue / maxSample)) : 0,
      inter_sample_violations: interSampleViolations,
      hotspots: hotspotFrames,
    };
  }

  function computeLoudnessMetrics(channels, sampleRate) {
    const numCh = channels.length;
    const len = channels[0] ? channels[0].length : 0;
    if (!numCh || !len) {
      return { integrated_lufs: -70, max_momentary_lufs: -70, max_short_term_lufs: -70, lra_lu: 0, rms_dbfs: -120, gated_blocks: 0 };
    }

    const coeffs = getKWeightingCoeffs(sampleRate);
    const weighted = channels.map((ch) => applyBiquad(applyBiquad(ch, coeffs.shelf), coeffs.hp));
    const chWeights = channels.map((_, idx) => (idx >= 3 ? 1.41 : 1.0));

    // RMS across raw signal
    let rawSqSum = 0;
    for (let c = 0; c < numCh; c++) {
      const ch = channels[c];
      for (let i = 0; i < len; i++) rawSqSum += ch[i] * ch[i];
    }
    const rms = Math.sqrt(rawSqSum / Math.max(1, numCh * len));
    const rmsDbfs = rms > 1e-12 ? round2(20 * Math.log10(rms)) : -120;

    // 400ms block size, 100ms hop (75% overlap per ITU-R BS.1770-4)
    const blockSize = Math.max(1, Math.round(sampleRate * 0.4));
    const hopSize = Math.max(1, Math.round(sampleRate * 0.1));
    const blockEnergies = [];
    const blockLoudness = [];

    for (let pos = 0; pos + blockSize <= len; pos += hopSize) {
      let zSum = 0;
      for (let c = 0; c < numCh; c++) {
        const wCh = weighted[c];
        let sq = 0;
        for (let i = pos; i < pos + blockSize; i++) sq += wCh[i] * wCh[i];
        zSum += chWeights[c] * (sq / blockSize);
      }
      const lk = zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -120;
      blockEnergies.push(zSum);
      blockLoudness.push(lk);
    }

    if (blockEnergies.length === 0) {
      let zSum = 0;
      for (let c = 0; c < numCh; c++) {
        const wCh = weighted[c];
        let sq = 0;
        for (let i = 0; i < len; i++) sq += wCh[i] * wCh[i];
        zSum += chWeights[c] * (sq / len);
      }
      const lk = zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -120;
      blockEnergies.push(zSum);
      blockLoudness.push(lk);
    }

    // Absolute gate (-70 LKFS)
    const absIndices = [];
    let absSum = 0;
    for (let i = 0; i < blockLoudness.length; i++) {
      if (blockLoudness[i] > -70.0) {
        absIndices.push(i);
        absSum += blockEnergies[i];
      }
    }

    let integrated = -70.0;
    let relCount = 0;
    if (absIndices.length > 0) {
      const absMean = absSum / absIndices.length;
      const gammaR = -0.691 + 10 * Math.log10(Math.max(1e-14, absMean)) - 10.0;
      let relSum = 0;
      for (const idx of absIndices) {
        if (blockLoudness[idx] > gammaR) {
          relSum += blockEnergies[idx];
          relCount++;
        }
      }
      if (relCount > 0) {
        integrated = -0.691 + 10 * Math.log10(Math.max(1e-14, relSum / relCount));
      }
    }

    const maxMomentary = Math.max(...blockLoudness);

    // 3s Short-Term sliding blocks (100ms hop) for Max Short-Term & LRA
    const stSize = Math.max(1, Math.round(sampleRate * 3.0));
    const stLoudness = [];
    if (len >= stSize) {
      for (let pos = 0; pos + stSize <= len; pos += hopSize) {
        let zSum = 0;
        for (let c = 0; c < numCh; c++) {
          const wCh = weighted[c];
          let sq = 0;
          for (let i = pos; i < pos + stSize; i++) sq += wCh[i] * wCh[i];
          zSum += chWeights[c] * (sq / stSize);
        }
        stLoudness.push(zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -120);
      }
    } else {
      stLoudness.push(integrated);
    }

    const maxShortTerm = Math.max(...stLoudness);
    const stGated = stLoudness.filter((v) => v > -70 && v > (integrated - 20)).sort((a, b) => a - b);
    let lra = 0;
    if (stGated.length >= 2) {
      const p10 = stGated[Math.floor((stGated.length - 1) * 0.10)];
      const p95 = stGated[Math.floor((stGated.length - 1) * 0.95)];
      lra = Math.max(0, p95 - p10);
    }

    return {
      integrated_lufs: round2(integrated),
      max_momentary_lufs: round2(maxMomentary),
      max_short_term_lufs: round2(maxShortTerm),
      lra_lu: round2(lra),
      rms_dbfs: rmsDbfs,
      gated_blocks: relCount,
    };
  }

  function parseWavBytes(bytes) {
    if (!bytes || bytes.length < 44) throw new Error("WAV_TOO_SHORT");
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tag = (off) => String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
    if (tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("INVALID_RIFF_WAVE_HEADER");

    let offset = 12;
    let audioFormat = 1, numChannels = 1, sampleRate = 48000, bitsPerSample = 16;
    let dataStart = -1, dataSize = 0;

    while (offset + 8 <= bytes.length) {
      const id = tag(offset);
      const size = view.getUint32(offset + 4, true);
      if (id === "fmt ") {
        audioFormat = view.getUint16(offset + 8, true);
        numChannels = view.getUint16(offset + 10, true);
        sampleRate = view.getUint32(offset + 12, true);
        bitsPerSample = view.getUint16(offset + 22, true);
      } else if (id === "data") {
        dataStart = offset + 8;
        dataSize = Math.min(size, bytes.length - dataStart);
        break;
      }
      offset += 8 + size + (size % 2);
    }
    if (dataStart < 0 || numChannels < 1) throw new Error("WAV_MISSING_DATA_CHUNK");

    const bytesPerSample = Math.max(1, bitsPerSample / 8);
    const numFrames = Math.floor(dataSize / (numChannels * bytesPerSample));
    const channels = Array.from({ length: numChannels }, () => new Float32Array(numFrames));

    let ptr = dataStart;
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < numChannels; c++) {
        let val = 0;
        if (audioFormat === 3 && bitsPerSample === 32) {
          val = view.getFloat32(ptr, true);
        } else if (bitsPerSample === 16) {
          val = view.getInt16(ptr, true) / 32768;
        } else if (bitsPerSample === 24) {
          let v = bytes[ptr] | (bytes[ptr + 1] << 8) | (bytes[ptr + 2] << 16);
          if (v & 0x800000) v |= ~0xffffff;
          val = v / 8388608;
        } else if (bitsPerSample === 8) {
          val = (bytes[ptr] - 128) / 128;
        }
        channels[c][i] = val;
        ptr += bytesPerSample;
      }
    }

    return { sampleRate, channels, bitsPerSample, numFrames, source: "RIFF_WAV" };
  }

  function encodeWavPcm16(channels, sampleRate) {
    const numCh = channels.length;
    const numFrames = channels[0].length;
    const dataBytes = numFrames * numCh * 2;
    const out = new Uint8Array(44 + dataBytes);
    const view = new DataView(out.buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) out[off + i] = s.charCodeAt(i); };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true); // PCM fmt chunk size
    view.setUint16(20, 1, true);  // AudioFormat = 1 (PCM)
    view.setUint16(22, numCh, true);
    view.setUint32(24, Math.round(sampleRate), true);
    view.setUint32(28, Math.round(sampleRate) * numCh * 2, true); // ByteRate
    view.setUint16(32, numCh * 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);

    let ptr = 44;
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < numCh; c++) {
        const clamped = Math.max(-1, Math.min(1, channels[c][i]));
        const int16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
        view.setInt16(ptr, Math.max(-32768, Math.min(32767, int16)), true);
        ptr += 2;
      }
    }
    return out;
  }

  function synthesizeCalibrationAudio(cfg) {
    const sampleRate = Math.max(8000, Math.min(96000, Math.round(Number(cfg.sample_rate) || 48000)));
    const durationSec = Math.max(0.5, Math.min(10.0, Number(cfg.duration_sec) || 2.0));
    const numCh = Math.max(1, Math.min(2, Math.round(Number(cfg.channels) || 2)));
    const freqHz = Math.max(40, Math.min(12000, Number(cfg.freq_hz) || 997));
    const ampDb = Math.max(-50, Math.min(-0.1, Number(cfg.amplitude_dbfs) || -18.0));
    const mode = String(cfg.waveform || "podcast_voice_sim");
    const ampLin = Math.pow(10, ampDb / 20);
    const numFrames = Math.round(sampleRate * durationSec);
    const channels = Array.from({ length: numCh }, () => new Float32Array(numFrames));

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;
      let val = 0;
      if (mode === "sine_1khz") {
        val = ampLin * Math.sin(2 * Math.PI * freqHz * t);
      } else if (mode === "intersample_stress") {
        // Phase-shifted 12kHz @ 48kHz (Nyquist/2) produces +3.01 dB inter-sample peaks
        val = ampLin * Math.sin(2 * Math.PI * (sampleRate / 4) * t + Math.PI / 4);
      } else {
        // Broadcast voice simulation: speech envelope + fundamental & speech formants
        const env = 0.55 + 0.45 * Math.sin(2 * Math.PI * 2.2 * t) * Math.sin(2 * Math.PI * 0.7 * t);
        val = ampLin * env * (
          0.55 * Math.sin(2 * Math.PI * 185 * t)
          + 0.30 * Math.sin(2 * Math.PI * 560 * t)
          + 0.22 * Math.sin(2 * Math.PI * 1420 * t)
          + 0.14 * Math.sin(2 * Math.PI * 2850 * t)
        );
      }
      for (let c = 0; c < numCh; c++) {
        channels[c][i] = c === 1 && mode !== "sine_1khz" ? val * 0.96 : val;
      }
    }
    return { sampleRate, channels, bitsPerSample: 16, numFrames, source: "SYNTH_" + mode.toUpperCase() };
  }

  function resolveAudioInput(payloadText) {
    let cfg = {};
    const trimmed = String(payloadText || "").trim();
    if (trimmed.startsWith("{")) {
      try { cfg = JSON.parse(trimmed); } catch { cfg = {}; }
    }
    if (cfg.wav_base64 && typeof cfg.wav_base64 === "string" && cfg.wav_base64.length > 60) {
      return { cfg, audio: parseWavBytes(base64ToBytes(cfg.wav_base64)) };
    }
    if (uploadedWavBytes && !cfg.force_synth) {
      try {
        return { cfg, audio: parseWavBytes(uploadedWavBytes) };
      } catch {
        // fallback to synth
      }
    }
    return { cfg, audio: synthesizeCalibrationAudio(cfg) };
  }

  function renderAudioEnhancement(metrics, tp, wavBytes, fileName) {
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
      const pct = Math.max(4, Math.min(100, Math.round(((metrics.integrated_lufs + 48) / 48) * 100)));
      const barColor = tp.true_peak_dbtp > -1.0 ? "#e06d6d" : "#5ebcb6";
      box.innerHTML = `<div style="font-size:12.5px;color:var(--ink-2,#b4b8c2);margin-bottom:6px;">Integrated Loudness: <strong>${escHtml(metrics.integrated_lufs)} LUFS</strong> · True Peak: <strong>${escHtml(tp.true_peak_dbtp)} dBTP</strong></div>`
        + `<div style="height:10px;border-radius:5px;background:rgba(255,255,255,0.08);overflow:hidden;margin-bottom:10px;"><div style="width:${pct}%;height:100%;background:${barColor};"></div></div>`
        + (wavBytes ? `<button type="button" id="kova-audio-dl-wav" class="btn-primary" style="font-size:13px;padding:8px 12px;">Download Calibrated 16-bit PCM .wav (${wavBytes.length} B)</button>` : "");
      if (wavBytes) {
        document.getElementById("kova-audio-dl-wav")?.addEventListener("click", () => {
          const blob = new Blob([wavBytes], { type: "audio/wav" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
      }
    } catch {
      // non-fatal
    }
  }

  function bindBinaryWavUpload() {
    if (typeof document === "undefined") return;
    const attach = () => {
      const inp = document.getElementById("tool-file-input");
      if (!inp || inp.dataset.kovaAudioBound) return;
      inp.dataset.kovaAudioBound = "1";
      inp.accept = ".wav,audio/wav,application/json";
      inp.addEventListener("change", async (ev) => {
        const f = ev.target && ev.target.files && ev.target.files[0];
        if (!f || !/\.wav$/i.test(f.name)) return;
        const buf = await f.arrayBuffer();
        uploadedWavBytes = new Uint8Array(buf);
        uploadedWavName = f.name;
        const payloadEl = document.getElementById("tool-payload");
        if (payloadEl) {
          payloadEl.value = JSON.stringify({
            loaded_local_wav: f.name,
            file_bytes: uploadedWavBytes.length,
            target_lufs: -14.0,
            ceiling_dbtp: -1.0,
          }, null, 2);
        }
      });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach);
    else setTimeout(attach, 60);
  }
  bindBinaryWavUpload();

  function measureLufs(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const metrics = computeLoudnessMetrics(audio.channels, audio.sampleRate);
    const tp = analyzeTruePeak(audio.channels, Number(cfg.ceiling_dbtp) || -1.0);
    renderAudioEnhancement(metrics, tp, null, "");
    return {
      engine: "KovaAudioEngine.measureLufs",
      standard: "ITU-R BS.1770-4 / EBU R128",
      source: uploadedWavName && audio.source === "RIFF_WAV" ? uploadedWavName : audio.source,
      sample_rate_hz: audio.sampleRate,
      channels: audio.channels.length,
      duration_sec: round2(audio.numFrames / audio.sampleRate),
      ...metrics,
      sample_peak_dbfs: tp.sample_peak_dbfs,
      true_peak_dbtp: tp.true_peak_dbtp,
    };
  }

  function checkTruePeak(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const ceiling = Number.isFinite(Number(cfg.ceiling_dbtp)) ? Number(cfg.ceiling_dbtp) : -1.0;
    const tp = analyzeTruePeak(audio.channels, ceiling);
    const metrics = computeLoudnessMetrics(audio.channels, audio.sampleRate);
    renderAudioEnhancement(metrics, tp, null, "");
    return {
      engine: "KovaAudioEngine.checkTruePeak",
      oversampling_factor: "4x Polyphase Sinc FIR",
      sample_rate_hz: audio.sampleRate,
      ceiling_dbtp: ceiling,
      sample_peak_dbfs: tp.sample_peak_dbfs,
      true_peak_dbtp: tp.true_peak_dbtp,
      inter_sample_overshoot_db: tp.overshoot_db,
      inter_sample_violations: tp.inter_sample_violations,
      pass_ceiling: tp.true_peak_dbtp <= ceiling,
      hotspots: tp.hotspots,
    };
  }

  function normalizeWav(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const targetLufs = Number.isFinite(Number(cfg.target_lufs)) ? Number(cfg.target_lufs) : -14.0;
    const ceilingDbtp = Number.isFinite(Number(cfg.ceiling_dbtp)) ? Number(cfg.ceiling_dbtp) : -1.0;

    const beforeL = computeLoudnessMetrics(audio.channels, audio.sampleRate);
    const beforeTp = analyzeTruePeak(audio.channels, ceilingDbtp);

    const rawGainDb = targetLufs - beforeL.integrated_lufs;
    const rawGainLin = Math.pow(10, rawGainDb / 20);
    const ceilingLin = Math.pow(10, ceilingDbtp / 20);

    // Apply gain + true-peak ceiling soft limiter
    const projectedTpLin = beforeTp.true_peak_linear * rawGainLin;
    const peakTrim = projectedTpLin > ceilingLin ? (ceilingLin / projectedTpLin) : 1.0;
    const effectiveGainLin = rawGainLin * peakTrim;
    const effectiveGainDb = round2(20 * Math.log10(Math.max(1e-12, effectiveGainLin)));

    const normChannels = audio.channels.map((ch) => {
      const dst = new Float32Array(ch.length);
      for (let i = 0; i < ch.length; i++) {
        const v = ch[i] * effectiveGainLin;
        dst[i] = Math.max(-ceilingLin, Math.min(ceilingLin, v));
      }
      return dst;
    });

    const afterL = computeLoudnessMetrics(normChannels, audio.sampleRate);
    const afterTp = analyzeTruePeak(normChannels, ceilingDbtp);
    const wavBytes = encodeWavPcm16(normChannels, audio.sampleRate);
    const riffMagic = String.fromCharCode(wavBytes[0], wavBytes[1], wavBytes[2], wavBytes[3]);
    const waveMagic = String.fromCharCode(wavBytes[8], wavBytes[9], wavBytes[10], wavBytes[11]);

    renderAudioEnhancement(afterL, afterTp, wavBytes, `kova_audio_${Math.abs(Math.round(targetLufs))}lufs.wav`);
    return {
      engine: "KovaAudioEngine.normalizeWav",
      target_lufs: targetLufs,
      ceiling_dbtp: ceilingDbtp,
      before: { integrated_lufs: beforeL.integrated_lufs, true_peak_dbtp: beforeTp.true_peak_dbtp },
      after: { integrated_lufs: afterL.integrated_lufs, true_peak_dbtp: afterTp.true_peak_dbtp },
      applied_gain_db: effectiveGainDb,
      limiter_engaged: peakTrim < 0.9999,
      wav_export: {
        riff_header: riffMagic,
        wave_format: waveMagic,
        pcm_bits: 16,
        sample_rate_hz: audio.sampleRate,
        channels: normChannels.length,
        total_bytes: wavBytes.length,
        expected_bytes: 44 + normChannels[0].length * normChannels.length * 2,
        header_base64: bytesToBase64(wavBytes.subarray(0, 44)),
      },
    };
  }

  function auditPodcastSpec(payloadText) {
    const { audio } = resolveAudioInput(payloadText);
    const metrics = computeLoudnessMetrics(audio.channels, audio.sampleRate);
    const tp = analyzeTruePeak(audio.channels, -1.0);

    const matrix = PLATFORM_SPECS.map((sp) => {
      const lufsDiff = round2(metrics.integrated_lufs - sp.target_lufs);
      const lufsOk = Math.abs(lufsDiff) <= sp.tol_lu;
      const tpOk = tp.true_peak_dbtp <= sp.max_dbtp;
      return {
        platform: sp.name,
        target_lufs: sp.target_lufs,
        max_dbtp: sp.max_dbtp,
        delta_lu: lufsDiff,
        recommended_gain_db: round2(-lufsDiff),
        lufs_pass: lufsOk,
        true_peak_pass: tpOk,
        verdict: lufsOk && tpOk ? "PASS" : "ADJUST_REQUIRED",
      };
    });

    renderAudioEnhancement(metrics, tp, null, "");
    return {
      engine: "KovaAudioEngine.auditPodcastSpec",
      sample_rate_hz: audio.sampleRate,
      duration_sec: round2(audio.numFrames / audio.sampleRate),
      measured: { ...metrics, true_peak_dbtp: tp.true_peak_dbtp },
      compliant_platforms: matrix.filter((m) => m.verdict === "PASS").map((m) => m.platform),
      platform_matrix: matrix,
    };
  }

  const api = {
    getKWeightingCoeffs,
    parseWavBytes,
    encodeWavPcm16,
    synthesizeCalibrationAudio,
    measureLufs,
    checkTruePeak,
    normalizeWav,
    auditPodcastSpec,
  };

  root.KovaAudioEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
