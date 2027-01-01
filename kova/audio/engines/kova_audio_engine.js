/**
 * Kova Audio — Broadcast Mastering DSP Engine
 * ITU-R BS.1770-4 / EBU R128 Loudness, 4x Sinc True Peak, 80Hz HPF,
 * Silence Detection/Trimming, Lookahead True-Peak Limiter & RIFF PCM16 WAV Codec
 * 100% Local Browser RAM & Node Compatible | Zero External Dependencies | 0 Bytes Uploaded
 */
(function (root) {
  "use strict";

  const PLATFORM_SPECS = Object.freeze([
    { id: "spotify", name: "Spotify / YouTube", name_zh: "Spotify / YouTube 流媒体", target_lufs: -14.0, tol_lu: 1.0, max_dbtp: -1.0 },
    { id: "apple_podcasts", name: "Apple Podcasts", name_zh: "Apple Podcasts 播客", target_lufs: -16.0, tol_lu: 1.0, max_dbtp: -1.0 },
    { id: "ebu_r128", name: "EBU R128 Broadcast", name_zh: "EBU R128 欧洲/广电标准", target_lufs: -23.0, tol_lu: 0.5, max_dbtp: -1.0 },
    { id: "audible_acx", name: "Audible ACX Audiobook", name_zh: "Audible ACX 有声书", target_lufs: -20.0, tol_lu: 2.0, max_dbtp: -3.0 },
    { id: "atsc_a85", name: "ATSC A/85 US TV", name_zh: "ATSC A/85 北美电视", target_lufs: -24.0, tol_lu: 1.0, max_dbtp: -2.0 },
  ]);

  const SAMPLE_TRACK_PROFILES = Object.freeze([
    {
      id: "podcast_quiet",
      label_en: "Quiet Podcast (-23 LUFS)",
      label_zh: "偏低人声播客 (-23 LUFS)",
      file_name: "sample_quiet_podcast_48k.wav",
      target_init_lufs: -23.0,
      duration_sec: 4.4,
      sample_rate: 48000,
    },
    {
      id: "clipped_hot",
      label_en: "Clipped Hot (-7 LUFS / +0.4 dBTP)",
      label_zh: "过载削波爆音 (-7 LUFS / +0.4 dBTP)",
      file_name: "sample_clipped_hot_48k.wav",
      target_init_lufs: -7.0,
      duration_sec: 4.2,
      sample_rate: 48000,
    },
    {
      id: "broadcast_pass",
      label_en: "Broadcast Pass (-16 LUFS)",
      label_zh: "广播标准达标 (-16 LUFS)",
      file_name: "sample_broadcast_pass_48k.wav",
      target_init_lufs: -16.0,
      duration_sec: 4.2,
      sample_rate: 48000,
    },
  ]);

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  }

  function round3(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
  }

  function dbToLin(db) {
    return Math.pow(10, db / 20);
  }

  function linToDb(lin, floorDb) {
    const floor = typeof floorDb === "number" ? floorDb : -120;
    return lin > 1e-12 ? 20 * Math.log10(lin) : floor;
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

  /**
   * 2nd-order Butterworth High-Pass Filter biquad (e.g. 80Hz vocal plosive rumble filter).
   */
  function getButterworthHpfCoeffs(sampleRate, cutoffHz) {
    const fs = Math.max(8000, Number(sampleRate) || 48000);
    const fc = Math.max(15, Math.min(fs * 0.4, Number(cutoffHz) || 80));
    const K = Math.tan((Math.PI * fc) / fs);
    const Q = Math.SQRT1_2;
    const norm = 1 / (1 + K / Q + K * K);
    return {
      b0: norm,
      b1: -2 * norm,
      b2: norm,
      a1: 2 * (K * K - 1) * norm,
      a2: (1 - K / Q + K * K) * norm,
    };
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

  function applyBiquadFloat32(samples, c) {
    const out = new Float32Array(samples.length);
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

  function analyzeTruePeak(channels, ceilingDbtp, sampleRate) {
    const sr = Math.max(8000, Number(sampleRate) || 48000);
    const ceiling = Number.isFinite(Number(ceilingDbtp)) ? Number(ceilingDbtp) : -1.0;
    const ceilingLin = dbToLin(ceiling);
    let maxSample = 0;
    let maxTrue = 0;
    let interSampleViolations = 0;
    let totalViolations = 0;
    const channelPeaks = [];
    const clipMarkers = [];
    const minSpacingSamples = Math.max(1, Math.round(sr * 0.04));

    for (let ch = 0; ch < channels.length; ch++) {
      const s = channels[ch];
      const n = s.length;
      let chMaxTrue = 0;
      let lastMarked = -minSpacingSamples;

      for (let i = 0; i < n; i++) {
        const absS = Math.abs(s[i]);
        if (absS > maxSample) maxSample = absS;
        if (absS > maxTrue) maxTrue = absS;
        if (absS > chMaxTrue) chMaxTrue = absS;

        let localPeak = absS;
        let isInterSample = false;
        let bestPhase = 0;

        if (i >= HALF_TAPS - 1 && i < n - HALF_TAPS) {
          for (let p = 0; p < 3; p++) {
            const ker = TP_KERNELS[p];
            let acc = 0;
            const base = i - HALF_TAPS + 1;
            for (let t = 0; t < ker.length; t++) acc += s[base + t] * ker[t];
            const absTp = Math.abs(acc);
            if (absTp > maxTrue) maxTrue = absTp;
            if (absTp > chMaxTrue) chMaxTrue = absTp;
            if (absTp > localPeak) {
              localPeak = absTp;
              bestPhase = (p + 1) * 0.25;
              isInterSample = absS <= ceilingLin && absTp > ceilingLin;
            }
          }
        }

        if (localPeak > ceilingLin) {
          totalViolations++;
          if (isInterSample) interSampleViolations++;
          const peakDb = round2(linToDb(localPeak));
          const prev = clipMarkers.length > 0 ? clipMarkers[clipMarkers.length - 1] : null;
          if (prev && prev.channel === ch + 1 && (i - prev.sample_index) < minSpacingSamples) {
            if (peakDb > prev.dbtp) {
              prev.sample_index = i;
              prev.time_sec = round3(i / sr);
              prev.phase = bestPhase;
              prev.dbtp = peakDb;
              prev.inter_sample = prev.inter_sample || isInterSample;
            }
          } else if (i - lastMarked >= minSpacingSamples && clipMarkers.length < 48) {
            lastMarked = i;
            clipMarkers.push({
              channel: ch + 1,
              sample_index: i,
              time_sec: round3(i / sr),
              phase: bestPhase,
              dbtp: peakDb,
              inter_sample: isInterSample,
            });
          }
        }
      }
      channelPeaks.push(round2(linToDb(chMaxTrue)));
    }

    clipMarkers.sort((a, b) => a.time_sec - b.time_sec);

    return {
      sample_peak_dbfs: round2(linToDb(maxSample)),
      true_peak_dbtp: round2(linToDb(maxTrue)),
      true_peak_linear: maxTrue,
      channel_true_peaks_dbtp: channelPeaks,
      overshoot_db: maxSample > 1e-12 && maxTrue > maxSample ? round2(20 * Math.log10(maxTrue / maxSample)) : 0,
      inter_sample_violations: interSampleViolations,
      ceiling_violations: totalViolations,
      hotspots: clipMarkers.slice(0, 16),
      clip_markers: clipMarkers,
    };
  }

  /**
   * Detects silence regions (RMS below thresholdDb for >= minDurationSec) and estimates noise floor + DC offset.
   */
  function analyzeSignalHealth(channels, sampleRate, silenceThresholdDb, minSilenceSec) {
    const numCh = channels.length;
    const len = channels[0] ? channels[0].length : 0;
    const sr = Math.max(8000, Number(sampleRate) || 48000);
    const threshDb = Number.isFinite(Number(silenceThresholdDb)) ? Number(silenceThresholdDb) : -46.0;
    const minDur = Number.isFinite(Number(minSilenceSec)) ? Number(minSilenceSec) : 0.45;
    if (!numCh || !len) {
      return {
        dc_offset_pct: 0,
        dc_offset_dbfs: -120,
        noise_floor_dbfs: -120,
        silence_regions: [],
        total_silence_sec: 0,
      };
    }

    // DC offset across channels (max abs mean)
    let maxDc = 0;
    for (let c = 0; c < numCh; c++) {
      const ch = channels[c];
      let sum = 0;
      for (let i = 0; i < len; i++) sum += ch[i];
      const mean = Math.abs(sum / len);
      if (mean > maxDc) maxDc = mean;
    }

    // 50ms frame RMS scan for silence detection & 10th-percentile noise floor
    const winSamples = Math.max(1, Math.round(sr * 0.05));
    const frameDbs = [];
    const silenceRegions = [];
    let inSilence = false;
    let silStart = 0;

    for (let pos = 0; pos < len; pos += winSamples) {
      const end = Math.min(len, pos + winSamples);
      const count = (end - pos) * numCh;
      let sq = 0;
      for (let c = 0; c < numCh; c++) {
        const ch = channels[c];
        for (let i = pos; i < end; i++) sq += ch[i] * ch[i];
      }
      const rms = Math.sqrt(sq / Math.max(1, count));
      const db = linToDb(rms, -110);
      if (rms > 1e-7) frameDbs.push(db);

      const isQuiet = db < threshDb;
      if (isQuiet && !inSilence) {
        inSilence = true;
        silStart = pos;
      } else if (!isQuiet && inSilence) {
        inSilence = false;
        const dur = (pos - silStart) / sr;
        if (dur >= minDur) {
          silenceRegions.push({
            start_sec: round3(silStart / sr),
            end_sec: round3(pos / sr),
            duration_sec: round3(dur),
            start_sample: silStart,
            end_sample: pos,
          });
        }
      }
    }
    if (inSilence) {
      const dur = (len - silStart) / sr;
      if (dur >= minDur) {
        silenceRegions.push({
          start_sec: round3(silStart / sr),
          end_sec: round3(len / sr),
          duration_sec: round3(dur),
          start_sample: silStart,
          end_sample: len,
        });
      }
    }

    frameDbs.sort((a, b) => a - b);
    const noiseFloorDb = frameDbs.length > 0
      ? round2(frameDbs[Math.min(frameDbs.length - 1, Math.floor(frameDbs.length * 0.10))])
      : -110;
    const totalSilenceSec = round3(silenceRegions.reduce((acc, r) => acc + r.duration_sec, 0));

    return {
      dc_offset_pct: round3(maxDc * 100),
      dc_offset_dbfs: round2(linToDb(maxDc, -120)),
      noise_floor_dbfs: noiseFloorDb,
      silence_regions: silenceRegions,
      total_silence_sec: totalSilenceSec,
    };
  }

  function computeLoudnessMetrics(channels, sampleRate) {
    const numCh = channels.length;
    const len = channels[0] ? channels[0].length : 0;
    const sr = Math.max(8000, Number(sampleRate) || 48000);
    if (!numCh || !len) {
      return {
        integrated_lufs: -70,
        max_momentary_lufs: -70,
        max_short_term_lufs: -70,
        lra_lu: 0,
        rms_dbfs: -120,
        gated_blocks: 0,
        momentary_series: [],
        short_term_series: [],
      };
    }

    const coeffs = getKWeightingCoeffs(sr);
    const weighted = channels.map((ch) => applyBiquad(applyBiquad(ch, coeffs.shelf), coeffs.hp));
    const chWeights = channels.map((_, idx) => (idx >= 3 ? 1.41 : 1.0));

    let rawSqSum = 0;
    for (let c = 0; c < numCh; c++) {
      const ch = channels[c];
      for (let i = 0; i < len; i++) rawSqSum += ch[i] * ch[i];
    }
    const rms = Math.sqrt(rawSqSum / Math.max(1, numCh * len));
    const rmsDbfs = round2(linToDb(rms, -120));

    const blockSize = Math.max(1, Math.round(sr * 0.4));
    const hopSize = Math.max(1, Math.round(sr * 0.1));
    const blockEnergies = [];
    const blockLoudness = [];
    const momentarySeries = [];

    for (let pos = 0; pos + blockSize <= len; pos += hopSize) {
      let zSum = 0;
      for (let c = 0; c < numCh; c++) {
        const wCh = weighted[c];
        let sq = 0;
        for (let i = pos; i < pos + blockSize; i++) sq += wCh[i] * wCh[i];
        zSum += chWeights[c] * (sq / blockSize);
      }
      const lk = zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -90;
      blockEnergies.push(zSum);
      blockLoudness.push(lk);
      momentarySeries.push({
        time_sec: round2((pos + blockSize * 0.5) / sr),
        lufs: round2(Math.max(-70, lk)),
      });
    }

    if (blockEnergies.length === 0) {
      let zSum = 0;
      for (let c = 0; c < numCh; c++) {
        const wCh = weighted[c];
        let sq = 0;
        for (let i = 0; i < len; i++) sq += wCh[i] * wCh[i];
        zSum += chWeights[c] * (sq / len);
      }
      const lk = zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -90;
      blockEnergies.push(zSum);
      blockLoudness.push(lk);
      momentarySeries.push({ time_sec: round2((len * 0.5) / sr), lufs: round2(Math.max(-70, lk)) });
    }

    // Absolute gate (-70 LKFS) & relative gate (-10 LU)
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

    // 3s Short-Term sliding blocks (100ms hop)
    const stSize = Math.max(1, Math.round(sr * 3.0));
    const stLoudness = [];
    const shortTermSeries = [];
    if (len >= stSize) {
      for (let pos = 0; pos + stSize <= len; pos += hopSize) {
        let zSum = 0;
        for (let c = 0; c < numCh; c++) {
          const wCh = weighted[c];
          let sq = 0;
          for (let i = pos; i < pos + stSize; i++) sq += wCh[i] * wCh[i];
          zSum += chWeights[c] * (sq / stSize);
        }
        const lk = zSum > 1e-14 ? (-0.691 + 10 * Math.log10(zSum)) : -90;
        stLoudness.push(lk);
        shortTermSeries.push({
          time_sec: round2((pos + stSize) / sr),
          lufs: round2(Math.max(-70, lk)),
        });
      }
    } else {
      stLoudness.push(integrated);
      shortTermSeries.push({ time_sec: round2(len / sr), lufs: round2(Math.max(-70, integrated)) });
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
      momentary_series: momentarySeries,
      short_term_series: shortTermSeries,
    };
  }

  function extractWaveformPeaks(channels, numBins) {
    const bins = Math.max(64, Math.min(1200, Math.round(Number(numBins) || 560)));
    const len = channels[0] ? channels[0].length : 0;
    const numCh = channels.length;
    if (!len || !numCh) return [];

    const out = new Array(bins);
    const step = len / bins;
    for (let b = 0; b < bins; b++) {
      const s0 = Math.floor(b * step);
      const s1 = Math.max(s0 + 1, Math.min(len, Math.floor((b + 1) * step)));
      let minV = 0;
      let maxV = 0;
      let sqSum = 0;
      let cnt = 0;
      for (let i = s0; i < s1; i++) {
        let mono = 0;
        for (let c = 0; c < numCh; c++) mono += channels[c][i];
        mono /= numCh;
        if (mono < minV) minV = mono;
        if (mono > maxV) maxV = mono;
        sqSum += mono * mono;
        cnt++;
      }
      out[b] = {
        min: minV,
        max: maxV,
        rms: Math.sqrt(sqSum / Math.max(1, cnt)),
      };
    }
    return out;
  }

  function evaluatePlatforms(metrics, tp) {
    return PLATFORM_SPECS.map((sp) => {
      const lufsDiff = round2(metrics.integrated_lufs - sp.target_lufs);
      const lufsOk = Math.abs(lufsDiff) <= sp.tol_lu;
      const tpOk = tp.true_peak_dbtp <= sp.max_dbtp + 0.05;
      return {
        id: sp.id,
        platform: sp.name,
        platform_zh: sp.name_zh,
        target_lufs: sp.target_lufs,
        tol_lu: sp.tol_lu,
        max_dbtp: sp.max_dbtp,
        delta_lu: lufsDiff,
        recommended_gain_db: round2(-lufsDiff),
        lufs_pass: lufsOk,
        true_peak_pass: tpOk,
        verdict: lufsOk && tpOk ? "PASS" : "ADJUST_REQUIRED",
      };
    });
  }

  /**
   * Full broadcast analysis bundle for arbitrary Float32Array[] PCM channels.
   */
  function analyzeAudioChannels(channels, sampleRate, opts) {
    const o = opts || {};
    const ceiling = Number.isFinite(Number(o.ceiling_dbtp)) ? Number(o.ceiling_dbtp) : -1.0;
    const bins = Number(o.waveform_bins) || 520;
    const sr = Math.max(8000, Math.round(Number(sampleRate) || 48000));
    const numFrames = channels[0] ? channels[0].length : 0;

    const loudness = computeLoudnessMetrics(channels, sr);
    const truePeak = analyzeTruePeak(channels, ceiling, sr);
    const health = analyzeSignalHealth(channels, sr, o.silence_threshold_db, o.min_silence_sec);
    const waveform = extractWaveformPeaks(channels, bins);
    const platformMatrix = evaluatePlatforms(loudness, truePeak);

    return {
      sample_rate_hz: sr,
      channels_count: channels.length,
      num_frames: numFrames,
      duration_sec: round3(numFrames / sr),
      loudness,
      true_peak: truePeak,
      health,
      waveform,
      platform_matrix: platformMatrix,
    };
  }

  /**
   * Smooth broadcast lookahead peak limiter + 4x True-Peak safety clamp.
   */
  function applyBroadcastLimiter(channels, sampleRate, ceilingLin) {
    const numCh = channels.length;
    const len = channels[0] ? channels[0].length : 0;
    const lookahead = Math.max(8, Math.round(sampleRate * 0.002)); // 2ms lookahead
    const releaseCoeff = Math.exp(-1 / Math.max(1, sampleRate * 0.055)); // 55ms smooth release
    const attackCoeff = Math.exp(-1 / Math.max(1, sampleRate * 0.0012));

    // Step 1: compute peak envelope across channels
    const env = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      let pk = 0;
      for (let c = 0; c < numCh; c++) {
        const a = Math.abs(channels[c][i]);
        if (a > pk) pk = a;
      }
      env[i] = pk;
    }

    // Step 2: sliding lookahead maximum for zero-overshoot transient anticipation
    const desiredGain = new Float32Array(len);
    const safeCeil = ceilingLin * 0.96; // leave 0.35 dB headroom for inter-sample peaks
    for (let i = 0; i < len; i++) {
      let winMax = env[i];
      const hi = Math.min(len - 1, i + lookahead);
      for (let j = i + 1; j <= hi; j++) {
        if (env[j] > winMax) winMax = env[j];
      }
      desiredGain[i] = winMax > safeCeil ? (safeCeil / winMax) : 1.0;
    }

    // Step 3: smooth attack/release gain trajectory
    let g = 1.0;
    let maxGrDb = 0;
    const out = channels.map(() => new Float32Array(len));
    for (let i = 0; i < len; i++) {
      const target = desiredGain[i];
      if (target < g) {
        g = target + (g - target) * attackCoeff;
        if (g > target) g = target;
      } else {
        g = target + (g - target) * releaseCoeff;
      }
      if (g < 1.0) {
        const gr = -linToDb(g);
        if (gr > maxGrDb) maxGrDb = gr;
      }
      for (let c = 0; c < numCh; c++) {
        const rawV = channels[c][i];
        const v = (Number.isFinite(rawV) ? rawV : 0) * g;
        out[c][i] = Number.isFinite(v) ? Math.max(-safeCeil, Math.min(safeCeil, v)) : 0;
      }
    }

    // Step 4: verify 4x True Peak & apply micro-trim if any inter-sample overshoot remains
    const tpCheck = analyzeTruePeak(out, linToDb(ceilingLin), sampleRate);
    let safetyTrim = 1.0;
    if (tpCheck.true_peak_linear > ceilingLin * 0.992) {
      safetyTrim = (ceilingLin * 0.985) / tpCheck.true_peak_linear;
      for (let c = 0; c < numCh; c++) {
        const ch = out[c];
        for (let i = 0; i < len; i++) ch[i] *= safetyTrim;
      }
    }

    return {
      channels: out,
      max_gain_reduction_db: round2(maxGrDb),
      limiter_engaged: maxGrDb > 0.05 || safetyTrim < 0.999,
    };
  }

  /**
   * Trims long silence spans (> minSilenceSec) down to keepPaddingSec with Hann crossfades.
   */
  function trimLongSilences(channels, sampleRate, silenceRegions, keepPaddingSec) {
    if (!silenceRegions || silenceRegions.length === 0) {
      return { channels, trimmed_sec: 0, regions_trimmed: 0 };
    }
    const sr = Math.max(8000, Math.round(sampleRate));
    const keepSamples = Math.round(sr * (Number.isFinite(keepPaddingSec) ? keepPaddingSec : 0.18));
    const fadeSamples = Math.max(16, Math.round(sr * 0.012));
    const len = channels[0].length;
    const numCh = channels.length;

    // Build keep intervals [start, end)
    const keepSpans = [];
    let cursor = 0;
    let trimmedSamples = 0;
    let regionsTrimmed = 0;

    for (const reg of silenceRegions) {
      const spanLen = reg.end_sample - reg.start_sample;
      if (spanLen <= keepSamples + fadeSamples * 2) continue;
      const cutStart = reg.start_sample + Math.floor(keepSamples / 2);
      const cutEnd = reg.end_sample - Math.floor(keepSamples / 2);
      if (cutEnd > cutStart && cutStart >= cursor) {
        keepSpans.push([cursor, cutStart]);
        trimmedSamples += (cutEnd - cutStart);
        regionsTrimmed++;
        cursor = cutEnd;
      }
    }
    if (cursor < len) keepSpans.push([cursor, len]);
    if (regionsTrimmed === 0) return { channels, trimmed_sec: 0, regions_trimmed: 0 };

    const newLen = keepSpans.reduce((acc, s) => acc + (s[1] - s[0]), 0);
    if (newLen < Math.round(sr * 0.5)) {
      return { channels, trimmed_sec: 0, regions_trimmed: 0 };
    }

    const out = Array.from({ length: numCh }, () => new Float32Array(newLen));
    let writePos = 0;
    for (let idx = 0; idx < keepSpans.length; idx++) {
      const [s0, s1] = keepSpans[idx];
      const segLen = s1 - s0;
      for (let c = 0; c < numCh; c++) {
        const src = channels[c];
        const dst = out[c];
        for (let i = 0; i < segLen; i++) {
          let gain = 1.0;
          if (idx > 0 && i < fadeSamples) {
            gain *= 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
          }
          if (idx < keepSpans.length - 1 && i >= segLen - fadeSamples) {
            const rem = segLen - 1 - i;
            gain *= 0.5 * (1 - Math.cos((Math.PI * rem) / fadeSamples));
          }
          dst[writePos + i] = src[s0 + i] * gain;
        }
      }
      writePos += segLen;
    }

    return {
      channels: out,
      trimmed_sec: round3(trimmedSamples / sr),
      regions_trimmed: regionsTrimmed,
    };
  }

  /**
   * Full Offline Broadcast Mastering Chain:
   * DC Removal -> Optional 80Hz HPF -> Optional Silence Trim -> Iterative LUFS Match + Lookahead True-Peak Limiter
   */
  function processMastering(channels, sampleRate, options) {
    const o = options || {};
    const sr = Math.max(8000, Math.min(384000, Math.round(Number(sampleRate) || 48000)));
    const rawTarget = Number(o.target_lufs);
    const targetLufs = Number.isFinite(rawTarget) ? Math.max(-40.0, Math.min(-5.0, rawTarget)) : -16.0;
    const rawCeil = Number(o.ceiling_dbtp);
    const ceilingDbtp = Number.isFinite(rawCeil) ? Math.max(-6.0, Math.min(-0.1, rawCeil)) : -1.0;
    const enableHpf80 = Boolean(o.hpf_80hz);
    const enableTrimSilence = Boolean(o.trim_silence);

    const beforeAnalysis = analyzeAudioChannels(channels, sr, { ceiling_dbtp: ceilingDbtp });

    // Clone & remove DC offset
    let work = channels.map((ch) => {
      const dst = new Float32Array(ch.length);
      let mean = 0;
      for (let i = 0; i < ch.length; i++) mean += ch[i];
      mean /= Math.max(1, ch.length);
      for (let i = 0; i < ch.length; i++) dst[i] = ch[i] - mean;
      return dst;
    });

    // Optional 80Hz high-pass plosive filter
    if (enableHpf80) {
      const hpf = getButterworthHpfCoeffs(sr, 80);
      work = work.map((ch) => applyBiquadFloat32(ch, hpf));
    }

    // Optional long silence trimmer
    let trimInfo = { trimmed_sec: 0, regions_trimmed: 0 };
    if (enableTrimSilence) {
      const preHealth = analyzeSignalHealth(work, sr, -46.0, 0.45);
      const res = trimLongSilences(work, sr, preHealth.silence_regions, 0.18);
      work = res.channels;
      trimInfo = { trimmed_sec: res.trimmed_sec, regions_trimmed: res.regions_trimmed };
    }

    // Two-pass iterative LUFS matching + broadcast lookahead true-peak limiter
    const ceilingLin = dbToLin(ceilingDbtp);
    let totalGainDb = 0;
    let limiterMeta = { max_gain_reduction_db: 0, limiter_engaged: false };

    for (let pass = 0; pass < 2; pass++) {
      const curL = computeLoudnessMetrics(work, sr);
      const deltaDb = targetLufs - curL.integrated_lufs;
      if (!Number.isFinite(deltaDb) || Math.abs(deltaDb) < 0.08) break;
      const stepDb = Math.max(-24, Math.min(24, deltaDb));
      const stepLin = dbToLin(stepDb);
      totalGainDb += stepDb;

      const gained = work.map((ch) => {
        const dst = new Float32Array(ch.length);
        for (let i = 0; i < ch.length; i++) dst[i] = ch[i] * stepLin;
        return dst;
      });
      const lim = applyBroadcastLimiter(gained, sr, ceilingLin);
      work = lim.channels;
      limiterMeta = {
        max_gain_reduction_db: Math.max(limiterMeta.max_gain_reduction_db, lim.max_gain_reduction_db),
        limiter_engaged: limiterMeta.limiter_engaged || lim.limiter_engaged,
      };
    }

    const afterAnalysis = analyzeAudioChannels(work, sr, { ceiling_dbtp: ceilingDbtp });
    const wavBytes = encodeWavPcm16(work, sr);

    return {
      channels: work,
      sample_rate_hz: sr,
      target_lufs: targetLufs,
      ceiling_dbtp: ceilingDbtp,
      hpf_80hz: enableHpf80,
      trim_silence: enableTrimSilence,
      applied_gain_db: round2(totalGainDb),
      limiter_engaged: limiterMeta.limiter_engaged,
      max_gain_reduction_db: limiterMeta.max_gain_reduction_db,
      silence_trimmed_sec: trimInfo.trimmed_sec,
      silence_regions_trimmed: trimInfo.regions_trimmed,
      before: beforeAnalysis,
      after: afterAnalysis,
      wav_bytes: wavBytes,
    };
  }

  /**
   * Generates deterministic mathematically calibrated broadcast test audio tracks.
   * Profiles: "podcast_quiet" (-23 LUFS), "clipped_hot" (-7 LUFS / +0.4+ dBTP), "broadcast_pass" (-16 LUFS).
   */
  function generatePresetTrack(profileId) {
    const id = String(profileId || "podcast_quiet");
    const sr = 48000;
    const durationSec = id === "podcast_quiet" ? 4.6 : 4.4;
    const numFrames = Math.round(sr * durationSec);
    const L = new Float32Array(numFrames);
    const R = new Float32Array(numFrames);

    // Deterministic PRNG for natural studio room tone
    let seed = id === "clipped_hot" ? 918273 : (id === "broadcast_pass" ? 441923 : 133742);
    function nextRand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    }

    for (let i = 0; i < numFrames; i++) {
      const t = i / sr;

      if (id === "clipped_hot") {
        // Hot over-driven broadcast recording (~ -7.0 LUFS) with > +0.4 dBTP inter-sample peaks & 0.6s pause
        const pauseGate = (t >= 2.05 && t <= 2.68) ? 0.0018 : 1.0;
        const phraseDyn = t < 2.05 ? 1.05 : 0.82;
        const syll = 0.58 + 0.42 * Math.sin(2 * Math.PI * 2.9 * t) * Math.sin(2 * Math.PI * 0.85 * t + 0.35);
        const pitch = 152 + 24 * Math.sin(2 * Math.PI * 1.4 * t);
        let voice = (
          0.56 * Math.sin(2 * Math.PI * pitch * t)
          + 0.36 * Math.sin(2 * Math.PI * (pitch * 2.9) * t + 0.3)
          + 0.25 * Math.sin(2 * Math.PI * 1380 * t)
          + 0.16 * Math.sin(2 * Math.PI * 2950 * t)
          + 0.16 * Math.sin(2 * Math.PI * 52 * t)
        );
        voice = Math.tanh(voice * 2.4) * syll * phraseDyn * pauseGate;
        const raw = voice * 0.86 + 0.011 * pauseGate + 0.0012 * nextRand();
        L[i] = Math.max(-0.99, Math.min(0.99, raw));
        R[i] = Math.max(-0.99, Math.min(0.99, raw * 0.96 + 0.0012 * nextRand()));
      } else if (id === "broadcast_pass") {
        // Clean Apple Podcasts / Broadcast reference voice (-16.0 LUFS, safe true peak, natural LRA ~4 LU)
        const breathGap = (t >= 1.92 && t <= 2.24) ? 0.0012 : 1.0;
        const phraseDyn = t < 1.92 ? 1.24 : (t < 3.25 ? 0.78 : 1.06);
        const fade = (t < 0.08) ? (t / 0.08) : (t > durationSec - 0.12 ? (durationSec - t) / 0.12 : 1.0);
        const mod = 0.50 + 0.38 * Math.sin(2 * Math.PI * 2.4 * t) + 0.12 * Math.cos(2 * Math.PI * 0.7 * t);
        const pitch = 176 + 19 * Math.sin(2 * Math.PI * 1.1 * t);
        const sig = fade * breathGap * phraseDyn * mod * (
          0.54 * Math.sin(2 * Math.PI * pitch * t)
          + 0.32 * Math.sin(2 * Math.PI * 540 * t + 0.2)
          + 0.20 * Math.sin(2 * Math.PI * 1460 * t)
          + 0.11 * Math.sin(2 * Math.PI * 2720 * t)
        );
        L[i] = sig + 0.00045 * nextRand();
        R[i] = sig * 0.96 + 0.00045 * nextRand();
      } else {
        // Quiet raw podcast recording (-23.0 LUFS) with a clear 0.95s silence gap & 55Hz rumble
        const inGap = (t >= 1.68 && t <= 2.66);
        const gapEnv = inGap ? 0.001 : 1.0;
        const phraseDyn = t < 1.68 ? 1.26 : 0.78;
        const mod = 0.48 + 0.40 * Math.sin(2 * Math.PI * 2.6 * t) * Math.cos(2 * Math.PI * 0.78 * t);
        const pitch = 164 + 22 * Math.sin(2 * Math.PI * 1.3 * t);
        const rumble = 0.17 * Math.sin(2 * Math.PI * 55 * t) * gapEnv;
        const sig = gapEnv * phraseDyn * mod * (
          0.52 * Math.sin(2 * Math.PI * pitch * t)
          + 0.31 * Math.sin(2 * Math.PI * 610 * t)
          + 0.19 * Math.sin(2 * Math.PI * 1520 * t)
          + 0.10 * Math.sin(2 * Math.PI * 3100 * t)
        ) + rumble;
        L[i] = sig + 0.0011 * nextRand();
        R[i] = sig * 0.95 + 0.0011 * nextRand();
      }
    }

    // Inject genuine inter-sample clipping bursts into clipped_hot at 4 distinct moments BEFORE final calibration
    if (id === "clipped_hot") {
      const burstTimes = [0.46, 1.34, 3.08, 3.74];
      for (const bt of burstTimes) {
        const s0 = Math.round(sr * bt);
        const s1 = Math.min(numFrames - 16, s0 + Math.round(sr * 0.048));
        for (let i = s0; i < s1; i++) {
          const env = Math.sin((Math.PI * (i - s0)) / Math.max(1, s1 - s0));
          const rawSq = Math.sin(2 * Math.PI * (sr / 4) * (i / sr) + Math.PI / 4) >= 0 ? 1 : -1;
          const burst = rawSq * (0.94 * env);
          L[i] = Math.max(-0.985, Math.min(0.985, L[i] * (1 - 0.72 * env) + burst));
          R[i] = Math.max(-0.985, Math.min(0.985, R[i] * (1 - 0.72 * env) + burst * 0.96));
        }
      }
    }

    // Remove accidental DC on clean reference track
    if (id === "broadcast_pass") {
      for (const ch of [L, R]) {
        let m = 0;
        for (let i = 0; i < numFrames; i++) m += ch[i];
        m /= numFrames;
        for (let i = 0; i < numFrames; i++) ch[i] -= m;
      }
    }

    // Closed-loop exact LUFS self-calibration (2 iterations)
    const channels = [L, R];
    const targetInit = id === "clipped_hot" ? -7.25 : (id === "broadcast_pass" ? -16.0 : -23.0);
    for (let iter = 0; iter < 2; iter++) {
      const measured = computeLoudnessMetrics(channels, sr);
      const gainLin = dbToLin(targetInit - measured.integrated_lufs);
      for (let c = 0; c < 2; c++) {
        const ch = channels[c];
        for (let i = 0; i < numFrames; i++) {
          let v = ch[i] * gainLin;
          v = id === "clipped_hot"
            ? Math.max(-0.985, Math.min(0.985, v))
            : Math.max(-0.82, Math.min(0.82, v));
          ch[i] = v;
        }
      }
    }

    // Guarantee clipped_hot maintains visible > +0.4 dBTP inter-sample peak while staying near -7.0 LUFS
    if (id === "clipped_hot") {
      const burstTimes = [0.46, 1.34, 3.08, 3.74];
      for (const bt of burstTimes) {
        const s0 = Math.round(sr * bt);
        const s1 = Math.min(numFrames - 16, s0 + Math.round(sr * 0.018));
        for (let i = s0; i < s1; i++) {
          const env = Math.sin((Math.PI * (i - s0)) / Math.max(1, s1 - s0));
          const rawSq = Math.sin(2 * Math.PI * (sr / 4) * (i / sr) + Math.PI / 4) >= 0 ? 1 : -1;
          const burst = rawSq * (0.86 * env);
          L[i] = Math.max(-0.985, Math.min(0.985, L[i] * (1 - 0.65 * env) + burst));
          R[i] = Math.max(-0.985, Math.min(0.985, R[i] * (1 - 0.65 * env) + burst * 0.96));
        }
      }
    }

    const meta = SAMPLE_TRACK_PROFILES.find((p) => p.id === id) || SAMPLE_TRACK_PROFILES[0];
    return {
      profile_id: meta.id,
      file_name: meta.file_name,
      sample_rate: sr,
      channels,
      duration_sec: round2(numFrames / sr),
    };
  }

  function parseWavBytes(bytes) {
    if (!bytes || bytes.length < 44) throw new Error("WAV_TOO_SHORT");
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tag = (off) => String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
    if (tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("INVALID_RIFF_WAVE_HEADER");

    let offset = 12;
    let audioFormat = 1, numChannels = 1, sampleRate = 48000, bitsPerSample = 16;
    let hasFmt = false;
    let dataStart = -1, dataSize = 0;

    while (offset + 8 <= bytes.length) {
      const id = tag(offset);
      const size = view.getUint32(offset + 4, true);
      if (id === "fmt ") {
        if (size < 16 || offset + 24 > bytes.length) throw new Error("WAV_TRUNCATED_FMT");
        audioFormat = view.getUint16(offset + 8, true);
        numChannels = view.getUint16(offset + 10, true);
        sampleRate = view.getUint32(offset + 12, true);
        bitsPerSample = view.getUint16(offset + 22, true);
        hasFmt = true;
      } else if (id === "data") {
        dataStart = offset + 8;
        dataSize = Math.min(size, bytes.length - dataStart);
        break;
      }
      const step = 8 + size + (size % 2);
      if (step <= 8 || offset + step <= offset) break;
      offset += step;
    }
    if (!hasFmt || dataStart < 0 || numChannels < 1 || numChannels > 8) throw new Error("WAV_INVALID_CHUNKS");
    if (sampleRate < 4000 || sampleRate > 384000) throw new Error("WAV_UNSUPPORTED_SAMPLE_RATE");
    if (![8, 16, 24, 32].includes(bitsPerSample)) throw new Error("WAV_UNSUPPORTED_BIT_DEPTH");

    const bytesPerSample = bitsPerSample / 8;
    const frameStride = numChannels * bytesPerSample;
    const numFrames = Math.floor(dataSize / frameStride);
    if (numFrames <= 0) throw new Error("WAV_EMPTY_DATA");
    const outCh = Math.min(2, numChannels);
    const channels = Array.from({ length: outCh }, () => new Float32Array(numFrames));

    let ptr = dataStart;
    const maxEnd = bytes.length;
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < numChannels; c++) {
        if (ptr + bytesPerSample > maxEnd) break;
        let val = 0;
        if (audioFormat === 3 && bitsPerSample === 32) {
          const rawF = view.getFloat32(ptr, true);
          val = Number.isFinite(rawF) ? Math.max(-4, Math.min(4, rawF)) : 0;
        } else if (audioFormat === 1 && bitsPerSample === 32) {
          val = view.getInt32(ptr, true) / 2147483648;
        } else if (bitsPerSample === 16) {
          val = view.getInt16(ptr, true) / 32768;
        } else if (bitsPerSample === 24) {
          let v = bytes[ptr] | (bytes[ptr + 1] << 8) | (bytes[ptr + 2] << 16);
          if (v & 0x800000) v |= ~0xffffff;
          val = v / 8388608;
        } else if (bitsPerSample === 8) {
          val = (bytes[ptr] - 128) / 128;
        }
        if (c < outCh) channels[c][i] = Number.isFinite(val) ? val : 0;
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
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, Math.round(sampleRate), true);
    view.setUint32(28, Math.round(sampleRate) * numCh * 2, true);
    view.setUint16(32, numCh * 2, true);
    view.setUint16(34, 16, true);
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

  function buildQcReportJson(state) {
    const active = state.mastered ? state.mastered.after : state.sourceAnalysis;
    const preset = PLATFORM_SPECS.find((p) => p.id === state.presetId) || PLATFORM_SPECS[1];
    const targetRow = active.platform_matrix.find((r) => r.id === preset.id) || active.platform_matrix[0];
    return {
      schema: "EBU_R128_BROADCAST_QC_REPORT_V2",
      generated_at_utc: new Date().toISOString(),
      generator: "Kova Audio Local Mastering Console (0 Bytes Uploaded)",
      file_name: state.fileName || "audio_track.wav",
      target_standard: {
        preset_id: preset.id,
        name: preset.name,
        target_lufs: state.targetLufs,
        ceiling_dbtp: state.ceilingDbtp,
        hpf_80hz: Boolean(state.hpf80),
        trim_silence: Boolean(state.trimSilence),
      },
      overall_verdict: (Math.abs(active.loudness.integrated_lufs - state.targetLufs) <= preset.tol_lu && active.true_peak.true_peak_dbtp <= state.ceilingDbtp + 0.05) ? "PASS" : "ADJUST_REQUIRED",
      signal_info: {
        sample_rate_hz: active.sample_rate_hz,
        channels: active.channels_count,
        duration_sec: active.duration_sec,
        processed: Boolean(state.mastered),
      },
      measurements: {
        integrated_lufs: active.loudness.integrated_lufs,
        max_short_term_lufs: active.loudness.max_short_term_lufs,
        max_momentary_lufs: active.loudness.max_momentary_lufs,
        lra_lu: active.loudness.lra_lu,
        true_peak_dbtp: active.true_peak.true_peak_dbtp,
        sample_peak_dbfs: active.true_peak.sample_peak_dbfs,
        inter_sample_overshoot_db: active.true_peak.overshoot_db,
        ceiling_violations: active.true_peak.ceiling_violations,
        rms_dbfs: active.loudness.rms_dbfs,
        noise_floor_dbfs: active.health.noise_floor_dbfs,
        dc_offset_pct: active.health.dc_offset_pct,
        silence_regions_count: active.health.silence_regions.length,
        total_silence_sec: active.health.total_silence_sec,
      },
      before_after_delta: state.mastered ? {
        before_lufs: state.mastered.before.loudness.integrated_lufs,
        after_lufs: state.mastered.after.loudness.integrated_lufs,
        before_dbtp: state.mastered.before.true_peak.true_peak_dbtp,
        after_dbtp: state.mastered.after.true_peak.true_peak_dbtp,
        applied_gain_db: state.mastered.applied_gain_db,
        max_gain_reduction_db: state.mastered.max_gain_reduction_db,
        silence_trimmed_sec: state.mastered.silence_trimmed_sec,
      } : null,
      selected_standard_check: targetRow,
      platform_matrix: active.platform_matrix,
      clip_hotspots: active.true_peak.hotspots,
    };
  }

  function buildQcReportCsv(state) {
    const rep = buildQcReportJson(state);
    const rows = [
      ["Section", "Metric", "Value", "Unit", "Notes"],
      ["File", "File Name", rep.file_name, "", "Local Browser RAM"],
      ["File", "Sample Rate", rep.signal_info.sample_rate_hz, "Hz", `${rep.signal_info.channels}ch`],
      ["File", "Duration", rep.signal_info.duration_sec, "sec", rep.signal_info.processed ? "Mastered" : "Source"],
      ["Verdict", "Compliance Status", rep.overall_verdict, "", `${rep.target_standard.name} (${rep.target_standard.target_lufs} LUFS / ${rep.target_standard.ceiling_dbtp} dBTP)`],
      ["BS.1770-4", "Integrated Loudness", rep.measurements.integrated_lufs, "LUFS", "EBU R128 Gated"],
      ["BS.1770-4", "Short-Term Max (3s)", rep.measurements.max_short_term_lufs, "LUFS", ""],
      ["BS.1770-4", "Momentary Max (400ms)", rep.measurements.max_momentary_lufs, "LUFS", ""],
      ["BS.1770-4", "Loudness Range (LRA)", rep.measurements.lra_lu, "LU", "EBU Tech 3342"],
      ["True Peak", "Max True Peak (4x Sinc)", rep.measurements.true_peak_dbtp, "dBTP", `Overshoot +${rep.measurements.inter_sample_overshoot_db} dB`],
      ["True Peak", "Sample Peak", rep.measurements.sample_peak_dbfs, "dBFS", `Violations: ${rep.measurements.ceiling_violations}`],
      ["Health", "Noise Floor (P10)", rep.measurements.noise_floor_dbfs, "dBFS", ""],
      ["Health", "DC Offset", rep.measurements.dc_offset_pct, "%", ""],
      ["Health", "Long Silence Spans", rep.measurements.silence_regions_count, "spans", `${rep.measurements.total_silence_sec} s total`],
    ];
    for (const pm of rep.platform_matrix) {
      rows.push(["Platform Matrix", pm.platform, pm.verdict, `${pm.target_lufs} LUFS / ${pm.max_dbtp} dBTP`, `Delta ${pm.delta_lu} LU`]);
    }
    const escCsv = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    return rows.map((r) => r.map(escCsv).join(",")).join("\r\n") + "\r\n";
  }

  // ============================================================================
  // Backwards-Compatible Deterministic Headless Entrypoints (Node & Browser QA)
  // ============================================================================
  function synthesizeCalibrationAudio(cfg) {
    const mode = String((cfg && cfg.waveform) || "podcast_quiet");
    if (mode === "podcast_quiet" || mode === "clipped_hot" || mode === "broadcast_pass") {
      const tr = generatePresetTrack(mode);
      return { sampleRate: tr.sample_rate, channels: tr.channels, bitsPerSample: 16, numFrames: tr.channels[0].length, source: "PRESET_" + mode.toUpperCase() };
    }
    const sampleRate = Math.max(8000, Math.min(96000, Math.round(Number(cfg && cfg.sample_rate) || 48000)));
    const durationSec = Math.max(0.5, Math.min(10.0, Number(cfg && cfg.duration_sec) || 2.0));
    const numCh = Math.max(1, Math.min(2, Math.round(Number(cfg && cfg.channels) || 2)));
    const freqHz = Math.max(40, Math.min(12000, Number(cfg && cfg.freq_hz) || 997));
    const ampDb = Math.max(-50, Math.min(-0.1, Number(cfg && cfg.amplitude_dbfs) || -18.0));
    const ampLin = dbToLin(ampDb);
    const numFrames = Math.round(sampleRate * durationSec);
    const channels = Array.from({ length: numCh }, () => new Float32Array(numFrames));

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;
      let val = 0;
      if (mode === "sine_1khz") {
        val = ampLin * Math.sin(2 * Math.PI * freqHz * t);
      } else if (mode === "intersample_stress") {
        val = ampLin * Math.sin(2 * Math.PI * (sampleRate / 4) * t + Math.PI / 4);
      } else {
        const env = 0.55 + 0.45 * Math.sin(2 * Math.PI * 2.2 * t) * Math.sin(2 * Math.PI * 0.7 * t);
        val = ampLin * env * (
          0.55 * Math.sin(2 * Math.PI * 185 * t)
          + 0.30 * Math.sin(2 * Math.PI * 560 * t)
          + 0.22 * Math.sin(2 * Math.PI * 1420 * t)
          + 0.14 * Math.sin(2 * Math.PI * 2850 * t)
        );
      }
      for (let c = 0; c < numCh; c++) channels[c][i] = c === 1 && mode !== "sine_1khz" ? val * 0.96 : val;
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
    return { cfg, audio: synthesizeCalibrationAudio(cfg) };
  }

  function runLufsLoudnessMeter(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const analysis = analyzeAudioChannels(audio.channels, audio.sampleRate, { ceiling_dbtp: Number(cfg.ceiling_dbtp) || -1.0 });
    return {
      engine: "KovaAudioEngine.runLufsLoudnessMeter",
      standard: "ITU-R BS.1770-4 / EBU R128",
      source: audio.source,
      sample_rate_hz: audio.sampleRate,
      channels: audio.channels.length,
      duration_sec: analysis.duration_sec,
      ...analysis.loudness,
      sample_peak_dbfs: analysis.true_peak.sample_peak_dbfs,
      true_peak_dbtp: analysis.true_peak.true_peak_dbtp,
      noise_floor_dbfs: analysis.health.noise_floor_dbfs,
      dc_offset_pct: analysis.health.dc_offset_pct,
    };
  }

  function runTruePeakCheck(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const ceiling = Number.isFinite(Number(cfg.ceiling_dbtp)) ? Number(cfg.ceiling_dbtp) : -1.0;
    const tp = analyzeTruePeak(audio.channels, ceiling, audio.sampleRate);
    return {
      engine: "KovaAudioEngine.runTruePeakCheck",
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

  function runWavNormalizer(payloadText) {
    const { cfg, audio } = resolveAudioInput(payloadText);
    const res = processMastering(audio.channels, audio.sampleRate, {
      target_lufs: Number.isFinite(Number(cfg.target_lufs)) ? Number(cfg.target_lufs) : -16.0,
      ceiling_dbtp: Number.isFinite(Number(cfg.ceiling_dbtp)) ? Number(cfg.ceiling_dbtp) : -1.0,
      hpf_80hz: Boolean(cfg.hpf_80hz),
      trim_silence: Boolean(cfg.trim_silence),
    });
    const wb = res.wav_bytes;
    return {
      engine: "KovaAudioEngine.runWavNormalizer",
      target_lufs: res.target_lufs,
      ceiling_dbtp: res.ceiling_dbtp,
      before: {
        integrated_lufs: res.before.loudness.integrated_lufs,
        true_peak_dbtp: res.before.true_peak.true_peak_dbtp,
      },
      after: {
        integrated_lufs: res.after.loudness.integrated_lufs,
        true_peak_dbtp: res.after.true_peak.true_peak_dbtp,
      },
      applied_gain_db: res.applied_gain_db,
      limiter_engaged: res.limiter_engaged,
      wav_export: {
        riff_header: String.fromCharCode(wb[0], wb[1], wb[2], wb[3]),
        wave_format: String.fromCharCode(wb[8], wb[9], wb[10], wb[11]),
        pcm_bits: 16,
        sample_rate_hz: res.sample_rate_hz,
        channels: res.channels.length,
        total_bytes: wb.length,
        header_base64: bytesToBase64(wb.subarray(0, 44)),
      },
    };
  }

  function runPodcastSpecAudit(payloadText) {
    const { audio } = resolveAudioInput(payloadText);
    const analysis = analyzeAudioChannels(audio.channels, audio.sampleRate, { ceiling_dbtp: -1.0 });
    return {
      engine: "KovaAudioEngine.runPodcastSpecAudit",
      sample_rate_hz: audio.sampleRate,
      duration_sec: analysis.duration_sec,
      measured: { ...analysis.loudness, true_peak_dbtp: analysis.true_peak.true_peak_dbtp },
      compliant_platforms: analysis.platform_matrix.filter((m) => m.verdict === "PASS").map((m) => m.platform),
      platform_matrix: analysis.platform_matrix,
    };
  }

  const api = {
    PLATFORM_SPECS,
    SAMPLE_TRACK_PROFILES,
    getKWeightingCoeffs,
    getButterworthHpfCoeffs,
    parseWavBytes,
    encodeWavPcm16,
    synthesizeCalibrationAudio,
    generatePresetTrack,
    extractWaveformPeaks,
    analyzeAudioChannels,
    processMastering,
    buildQcReportJson,
    buildQcReportCsv,
    // Canonical & backwards-compatible entrypoints
    runLufsLoudnessMeter,
    runTruePeakCheck,
    runWavNormalizer,
    runPodcastSpecAudit,
    measureLufs: runLufsLoudnessMeter,
    checkTruePeak: runTruePeakCheck,
    normalizeWav: runWavNormalizer,
    auditPodcastSpec: runPodcastSpecAudit,
  };

  root.KovaAudioEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : {}));
