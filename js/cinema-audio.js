/* =========================================================================
 * 🔊 محرك الصوت والمكساج والهندسة الصوتية v2.5 PRO — js/cinema-audio.js
 * - 40 Egyptian Voices (M01–M20 Male + F01–F20 Female) + Play/Stop State Control
 * - Real-time Audio Mixing Console: Dialogue Gain, Music Gain, SFX Gain
 * - Real-time Mastering EQ: Bass (180Hz) · Mid (1400Hz) · Treble (4200Hz) + Cinema Compressor
 * - 18 Offline Foley SFX + 8 Procedural Egyptian Music Moods
 * - Location & Accessory Ambient Audio Previews (Play/Stop anywhere in the Studio!)
 * ========================================================================= */
(function () {
  "use strict";

  let ctx = null;
  let masterInput = null;
  let dialogueBus = null;
  let musicBus = null;
  let sfxBus = null;
  let ambienceBus = null;
  let eqBass = null;
  let eqMid = null;
  let eqTreble = null;
  let compressor = null;
  let analyser = null;
  let streamDest = null;

  let musicTimer = null;
  let ambientTimer = null;
  let ambienceNodes = [];
  let activeSources = [];
  let syntheticTalkUntil = 0;
  let currentPlayingTag = "";

  // Conservative per-tab reservation: stay below Azure Speech F0's 20 requests/60s.
  // Provider-side limits remain authoritative across tabs/devices.
  let azureSpeechRequests = [];
  let azureSpeechQueue = Promise.resolve();
  function reserveAzureSpeechRequest() {
    const reservation = azureSpeechQueue.then(() => {
      const now = Date.now();
      azureSpeechRequests = azureSpeechRequests.filter((stamp) => now - stamp < 60000);
      if (azureSpeechRequests.length >= 18) return false;
      azureSpeechRequests.push(now);
      return true;
    });
    azureSpeechQueue = reservation.then(() => undefined, () => undefined);
    return reservation;
  }

  const MIX = {
    dialogueVol: 1.0,
    musicVol: 0.45,
    sfxVol: 0.9,
    ambienceVol: 0.42,
    bassDb: 2,
    midDb: 0,
    trebleDb: 1,
    compressorOn: true,
    autoDucking: true,
    speed: 1.0,
  };

  function applyMusicDucking(isTalking) {
    if (!ctx || !musicBus) return;
    const target = MIX.autoDucking && isTalking ? MIX.musicVol * 0.28 : MIX.musicVol;
    try {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(Math.max(0.02, target), ctx.currentTime + 0.14);
    } catch (_) {
      musicBus.gain.value = target;
    }
  }

  function ensureAudio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();

      dialogueBus = ctx.createGain();
      dialogueBus.gain.value = MIX.dialogueVol;

      musicBus = ctx.createGain();
      musicBus.gain.value = MIX.musicVol;

      sfxBus = ctx.createGain();
      sfxBus.gain.value = MIX.sfxVol;

      ambienceBus = ctx.createGain();
      ambienceBus.gain.value = MIX.ambienceVol;

      masterInput = ctx.createGain();
      masterInput.gain.value = 0.95;

      eqBass = ctx.createBiquadFilter();
      eqBass.type = "lowshelf"; eqBass.frequency.value = 180; eqBass.gain.value = MIX.bassDb;

      eqMid = ctx.createBiquadFilter();
      eqMid.type = "peaking"; eqMid.frequency.value = 1400; eqMid.gain.value = MIX.midDb;

      eqTreble = ctx.createBiquadFilter();
      eqTreble.type = "highshelf"; eqTreble.frequency.value = 4200; eqTreble.gain.value = MIX.trebleDb;

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;

      dialogueBus.connect(masterInput);
      musicBus.connect(masterInput);
      sfxBus.connect(masterInput);
      ambienceBus.connect(masterInput);

      masterInput.connect(eqBass);
      eqBass.connect(eqMid);
      eqMid.connect(eqTreble);
      eqTreble.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      try {
        streamDest = ctx.createMediaStreamDestination();
        compressor.connect(streamDest);
        // Silent carrier keeps MediaStreamDestination active for MediaRecorder across all browsers!
        const carrier = ctx.createOscillator();
        const carrierGain = ctx.createGain();
        carrierGain.gain.value = 0.00001;
        carrier.connect(carrierGain);
        carrierGain.connect(streamDest);
        carrier.start();
      } catch (_) {}
    }
    if (ctx.state === "suspended") {
      try { ctx.resume(); } catch (_) {}
    }
    return ctx;
  }

  function setMix(partial) {
    Object.assign(MIX, partial || {});
    if (ctx) {
      if (dialogueBus) dialogueBus.gain.value = Math.max(0, Math.min(1.8, Number(MIX.dialogueVol)));
      if (musicBus) musicBus.gain.value = Math.max(0, Math.min(1.5, Number(MIX.musicVol)));
      if (sfxBus) sfxBus.gain.value = Math.max(0, Math.min(1.8, Number(MIX.sfxVol)));
      if (ambienceBus) ambienceBus.gain.value = Math.max(0, Math.min(1.5, Number(MIX.ambienceVol)));
      if (eqBass) eqBass.gain.value = Math.max(-12, Math.min(12, Number(MIX.bassDb)));
      if (eqMid) eqMid.gain.value = Math.max(-12, Math.min(12, Number(MIX.midDb)));
      if (eqTreble) eqTreble.gain.value = Math.max(-12, Math.min(12, Number(MIX.trebleDb)));
      if (compressor) compressor.ratio.value = MIX.compressorOn ? 4 : 1;
    }
    return { ...MIX };
  }

  function getMix() {
    return { ...MIX };
  }

  function getOutputStream() {
    ensureAudio();
    return streamDest ? streamDest.stream : null;
  }

  function getVoiceEnergy() {
    if (Date.now() < syntheticTalkUntil) {
      const t = performance.now() / 75;
      return Math.min(1, Math.max(0.15, 0.45 + 0.35 * Math.sin(t) * Math.cos(t * 0.63) + Math.random() * 0.18));
    }
    if (!analyser) return 0;
    const arr = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(arr);
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = (arr[i] - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / arr.length) * 4.5);
  }

  function makeDistortionCurve(amount) {
    const n = 256;
    const curve = new Float32Array(n);
    const k = amount * 50;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  let activeUtterance = null;
  let activeAudioEl = null;
  const pendingNativeTts = new Map();
  let cachedVoices = [];

  window.__kemetNativeTtsDone = (uttId) => {
    const cb = pendingNativeTts.get(uttId);
    if (cb) {
      pendingNativeTts.delete(uttId);
      cb();
    }
  };

  function refreshWebVoices() {
    if (!("speechSynthesis" in window)) return [];
    try {
      const v = window.speechSynthesis.getVoices() || [];
      if (v.length) cachedVoices = v;
    } catch (_) {}
    return cachedVoices;
  }
  if ("speechSynthesis" in window) {
    refreshWebVoices();
    try { window.speechSynthesis.onvoiceschanged = refreshWebVoices; } catch (_) {}
  }

  function pickArabicVoice(gender = "male") {
    const voices = refreshWebVoices();
    const ar = voices.filter((v) => /^ar\b/i.test(v.lang || ""));
    if (!ar.length) return null;
    const isFem = gender === "female";
    const femRe = /salma|hoda|laila|mariam|zeina|amira|rana|fatima|female/i;
    const maleRe = /shakir|hamed|tarik|naayf|maged|male/i;
    const eg = ar.filter((v) => /ar[-_]eg/i.test(v.lang || ""));
    const pool = eg.length ? eg : ar;
    const matched = pool.find((v) => (isFem ? femRe.test(v.name || "") : maleRe.test(v.name || "")));
    return matched || pool[0];
  }

  function unlockAudio() {
    try { ensureAudio(); } catch (_) {}
    refreshWebVoices();
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.resume();
      } catch (_) {}
    }
  }

  function stopAmbient() {
    if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  function stopAll() {
    syntheticTalkUntil = 0;
    currentPlayingTag = "";
    stopMusic();
    stopAmbient();
    stopAmbience();
    activeSources.forEach((s) => { try { s.stop(); } catch (_) {} });
    activeSources = [];
    if (activeAudioEl) {
      try { activeAudioEl.pause(); activeAudioEl.src = ""; } catch (_) {}
      activeAudioEl = null;
    }
    try { window.KemetNative?.stopSpeak?.(); } catch (_) {}
    pendingNativeTts.forEach((cb) => { try { cb(); } catch (_) {} });
    pendingNativeTts.clear();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    activeUtterance = null;
  }

  function getPlayingTag() {
    return currentPlayingTag;
  }

  /* =========================================================================
   * SPEAK LINE WITH LOCKED CHARACTER VOICE + SILENCE TRIM & HANG GUARD v6.0
   * - Trims leading/trailing silence and caps abnormal WAV length (fixes 49s TTS freeze!)
   * - Caches decoded AudioBuffers per line+voice (0 extra wait/quota on replay/export)
   * - 12s AbortSignal.timeout on /api/tts so export NEVER hangs at 85%
   * - Applies Egyptian Pronunciation Dictionary & Word-Synced SFX
   * ========================================================================= */
  const ttsBufferCache = new Map();
  let wordSfxTimers = [];

  function clearWordSfxTimers() {
    wordSfxTimers.forEach((t) => clearTimeout(t));
    wordSfxTimers = [];
  }

  function scheduleWordSyncedSfx(text, totalMs) {
    clearWordSfxTimers();
    const s = String(text || "");
    if (!s || totalMs < 400) return;
    const cues = [
      { re: /باب|خشب|خبط|طرق/i, sfx: "door_creak" },
      { re: /مفتاح|قفل/i, sfx: "key_turn" },
      { re: /جواب|ورق|رسالة/i, sfx: "paper_rustle" },
      { re: /بحر|موج|شط/i, sfx: "sea_waves" },
      { re: /رياح|هوا|عاصف/i, sfx: "wind_desert" },
      { re: /خطوات|مشى|ماشي/i, sfx: "footsteps" },
      { re: /رعد|برق/i, sfx: "thunder_clap" },
      { re: /صوت غريب|رعب|خوف/i, sfx: "heartbeat" },
    ];
    for (const c of cues) {
      const m = s.match(c.re);
      if (m && typeof m.index === "number") {
        const ratio = Math.max(0.08, Math.min(0.82, m.index / Math.max(1, s.length)));
        wordSfxTimers.push(setTimeout(() => playSfx(c.sfx), Math.round(totalMs * ratio)));
      }
    }
  }

  function computeTrimmedWindow(audioBuffer, wordCount) {
    const ch = audioBuffer.getChannelData(0);
    const sr = audioBuffer.sampleRate || 24000;
    const thresh = 0.012;
    let startIdx = 0;
    let endIdx = ch.length - 1;
    while (startIdx < endIdx && Math.abs(ch[startIdx]) < thresh) startIdx++;
    while (endIdx > startIdx && Math.abs(ch[endIdx]) < thresh) endIdx--;
    const pad = Math.floor(sr * 0.14);
    startIdx = Math.max(0, startIdx - pad);
    endIdx = Math.min(ch.length, endIdx + pad);
    const trimmedDur = Math.max(0.6, (endIdx - startIdx) / sr);
    // Hard sanity cap so an abnormal 49s Gemini TTS WAV NEVER freezes a slide!
    const maxReasonable = Math.max(6.5, Math.min(18, wordCount * 0.85 + 4.0));
    const offsetSec = startIdx / sr;
    const playSec = Math.min(trimmedDur, maxReasonable);
    return { offsetSec, playSec };
  }

  async function speakCharacterLine(text, voiceId = "M01", acousticEnv = "normal", customAudioDataUrl = "", tag = "", egyptianVoice = "", emotion = "") {
    const ac = ensureAudio();
    const rawClean = String(text || "").trim();
    const clean = window.KEMET_VOICE_STUDIO?.applyPronunciationDict ? window.KEMET_VOICE_STUDIO.applyPronunciationDict(rawClean) : rawClean;
    if (!clean && !customAudioDataUrl) return { durationMs: 700 };
    if (tag) currentPlayingTag = tag;
    const wordCount = Math.max(1, clean.split(/\s+/).filter(Boolean).length);

    const catalog = window.KEMET_CATALOG?.VOICES || [];
    const clonedVoice = String(voiceId || "").startsWith("CLONE_") ? window.KEMET_VOICE_STUDIO?.getClonedVoiceById?.(voiceId) : null;
    const vp = clonedVoice
      ? { id: clonedVoice.id, gender: clonedVoice.gender || "male", tts: clonedVoice.gender === "female" ? "ar-eg-f" : "ar-eg-m", rate: 1.0, detune: 0, lowGain: 1, midGain: 1, highGain: 0, grit: 0 }
      : (catalog.find((v) => v.id === voiceId) || catalog[0] || {
        tts: "ar-eg-m", gender: "male", rate: 1.0, detune: 0, lowGain: 0, midGain: 0, highGain: 0, grit: 0,
      });

    const playBufferThroughDSP = (audioBuffer) => new Promise((resolve) => {
      const src = ac.createBufferSource();
      src.buffer = audioBuffer;
      const spd = Math.max(0.7, Math.min(1.45, (vp.rate || 1.0) * (MIX.speed || 1.0)));
      src.playbackRate.value = spd;
      if (src.detune) src.detune.value = vp.detune || 0;

      let node = src;
      const low = ac.createBiquadFilter();
      low.type = "lowshelf"; low.frequency.value = 260; low.gain.value = vp.lowGain || 0;
      const mid = ac.createBiquadFilter();
      mid.type = "peaking"; mid.frequency.value = 1400; mid.gain.value = vp.midGain || 0;
      const high = ac.createBiquadFilter();
      high.type = "highshelf"; high.frequency.value = 3400; high.gain.value = vp.highGain || 0;
      node.connect(low); low.connect(mid); mid.connect(high);
      node = high;

      if (vp.grit && vp.grit > 0) {
        const shaper = ac.createWaveShaper();
        shaper.curve = makeDistortionCurve(vp.grit);
        node.connect(shaper);
        node = shaper;
      }

      if (acousticEnv === "phone") {
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 1350; bp.Q.value = 1.9;
        node.connect(bp);
        node = bp;
      } else if (acousticEnv === "whisper") {
        const hp = ac.createBiquadFilter();
        hp.type = "highpass"; hp.frequency.value = 700;
        const g = ac.createGain(); g.gain.value = 0.65;
        node.connect(hp); hp.connect(g);
        node = g;
      } else if (acousticEnv === "hall" || acousticEnv === "flashback") {
        const delay = ac.createDelay();
        delay.delayTime.value = acousticEnv === "flashback" ? 0.24 : 0.13;
        const fb = ac.createGain();
        fb.gain.value = acousticEnv === "flashback" ? 0.42 : 0.24;
        const wet = ac.createGain();
        wet.gain.value = acousticEnv === "flashback" ? 0.45 : 0.28;
        node.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(dialogueBus);
      }

      node.connect(dialogueBus);
      activeSources.push(src);
      const { offsetSec, playSec } = computeTrimmedWindow(audioBuffer, wordCount);
      const estMs = Math.max(900, Math.round((playSec / src.playbackRate.value) * 1000));
      scheduleWordSyncedSfx(rawClean, estMs);
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearWordSfxTimers();
        if (tag && currentPlayingTag === tag) currentPlayingTag = "";
        resolve({ durationMs: estMs, recordedInStream: true });
      };
      src.onended = done;
      setTimeout(() => { try { src.stop(); } catch (_) {} done(); }, estMs + 700);
      try { src.start(0, offsetSec, playSec); } catch (_) { src.start(); }
    });

    applyMusicDucking(true);
    const finishSpeech = (dur, rec = false) => {
      applyMusicDucking(false);
      clearWordSfxTimers();
      if (tag && currentPlayingTag === tag) currentPlayingTag = "";
      return { durationMs: dur, recordedInStream: rec };
    };

    if (customAudioDataUrl && customAudioDataUrl.startsWith("data:audio")) {
      try {
        const resp = await fetch(customAudioDataUrl);
        const ab = await resp.arrayBuffer();
        const decoded = await ac.decodeAudioData(ab);
        const res = await playBufferThroughDSP(decoded);
        return finishSpeech(res.durationMs, true);
      } catch (_) {}
    }

    const cacheKey = `${voiceId}|${egyptianVoice}|${emotion}|${clean}`;
    if (ttsBufferCache.has(cacheKey)) {
      const res = await playBufferThroughDSP(ttsBufferCache.get(cacheKey));
      return finishSpeech(res.durationMs, true);
    }

    // 1. Free Cloud GPU v3.0 Neural Egyptian TTS (/tts-egyptian) if connected!
    const gpuUrl = (localStorage.getItem("kemet_cinema_gpu_url_v1") || "").trim();
    if (gpuUrl) {
      try {
        const r = await fetch(`${gpuUrl.replace(/\/$/, "")}/tts-egyptian`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
          body: JSON.stringify({
            text: clean.slice(0, 480),
            gender: vp.gender === "female" ? "female" : "male",
            rate: `${Math.round(((vp.rate || 1.0) - 1) * 100) >= 0 ? "+" : ""}${Math.round(((vp.rate || 1.0) - 1) * 100)}%`,
            pitch: `${Math.round((vp.detune || 0) / 10) >= 0 ? "+" : ""}${Math.round((vp.detune || 0) / 10)}Hz`,
          }),
        });
        if (r.ok) {
          const ab = await r.arrayBuffer();
          if (ab.byteLength > 400) {
            const decoded = await ac.decodeAudioData(ab);
            ttsBufferCache.set(cacheKey, decoded);
            const res = await playBufferThroughDSP(decoded);
            return finishSpeech(res.durationMs, true);
          }
        }
      } catch (_) {}
    }

    const estMs = Math.max(1600, Math.min(8200, Math.round((clean.length * 80) / (MIX.speed || 1.0))));
    const basePitch = vp.gender === "female" ? 1.18 : 0.90;
    const finalPitch = Math.max(0.58, Math.min(1.55, basePitch + (vp.detune || 0) / 600));
    const finalRate = Math.max(0.72, Math.min(1.38, (vp.rate || 1.0) * (MIX.speed || 1.0)));

    // 2.5 Azure Speech F0 — native Egyptian Arabic Neural voices (Salma/Shakir).
    // BYOK: region|subscription-key is kept on this device. F0 has 500k chars/month.
    const azureParts = String(window.KEMET_ACCOUNTS?.getProviderValue?.("azure_speech") || "").split("|");
    const azureRegion = (azureParts[0] || "").trim().toLowerCase();
    const azureKey = (azureParts[1] || "").trim();
    if (/^[a-z0-9-]{3,40}$/.test(azureRegion) && azureKey.length >= 20) {
      try {
        const voiceName = vp.gender === "female" ? "ar-EG-SalmaNeural" : "ar-EG-ShakirNeural";
        const xmlText = clean.slice(0, 3000).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
        const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ar-EG"><voice name="${voiceName}">${xmlText}</voice></speak>`;
        if (await reserveAzureSpeechRequest()) {
        const response = await fetch(`https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`, {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": azureKey,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          },
          body: ssml,
          signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined,
        });
        if (response.ok) {
          const audioBytes = await response.arrayBuffer();
          if (audioBytes.byteLength > 1000) {
            const decoded = await ac.decodeAudioData(audioBytes);
            ttsBufferCache.set(cacheKey, decoded);
            window.KEMET_ACCOUNTS?.recordQuotaUse?.("azure_speech", clean.length);
            const spoken = await playBufferThroughDSP(decoded);
            return finishSpeech(spoken.durationMs, true);
          }
        } else if (response.status === 401 || response.status === 403) {
          console.warn("Azure Speech key/region rejected; no paid fallback will be attempted.");
        }
        } else {
          console.warn("Azure Speech F0 per-tab safety limit reached; using a local speech engine.");
        }
      } catch (_) {
        // Continue only to local/native/browser speech engines; never switch to a paid cloud provider.
      }
    }

    // 3. NATIVE ANDROID APK TEXT-TO-SPEECH (100% audible offline inside Android WebView).
    if (window.KemetNative && typeof window.KemetNative.speakArabic === "function") {
      try {
        if (window.KemetNative.isTtsReady && window.KemetNative.isTtsReady()) {
          const uttId = `kemet_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
          syntheticTalkUntil = Date.now() + estMs + 1500;
          scheduleWordSyncedSfx(rawClean, estMs);
          const started = window.KemetNative.speakArabic(clean.slice(0, 480), finalPitch, finalRate, uttId);
          if (started) {
            return await new Promise((resolve) => {
              let done = false;
              const finish = () => {
                if (!done) {
                  done = true;
                  pendingNativeTts.delete(uttId);
                  syntheticTalkUntil = 0;
                  resolve(finishSpeech(estMs, false));
                }
              };
              pendingNativeTts.set(uttId, finish);
              setTimeout(finish, estMs + 2800);
            });
          }
        }
      } catch (_) {}
    }

    // 3. Egyptian Voice Vault via Cloudflare Worker /api/tts (12s timeout + silence trim + cache!)
    const workerUrl = (window.KEMET_ACCOUNTS?.getProviderValue?.("worker") || "").replace(/\/$/, "");
    if (workerUrl) {
      try {
        const res = await fetch(`${workerUrl}/api/tts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
          body: JSON.stringify({
            text: clean.slice(0, 420),
            voice: egyptianVoice || (vp.gender === "female" ? "salma" : "shakir"),
            gender: vp.gender === "female" ? "female" : "male",
            emotion,
          }),
        });
        if (res.ok) {
          const ab = await res.arrayBuffer();
          if (ab.byteLength > 400) {
            const decoded = await ac.decodeAudioData(ab);
            ttsBufferCache.set(cacheKey, decoded);
            const out = await playBufferThroughDSP(decoded);
            return finishSpeech(out.durationMs, true);
          }
        }
      } catch (_) {}
    }

    // 4. Cloudflare Pages Neural Egyptian TTS (/api/tts) — only when hosted on Pages/Worker backend!
    const isStaticHost = location.protocol === "file:" || /\.github\.io$/i.test(location.hostname) || /^(127\.0\.0\.1|localhost)$/i.test(location.hostname);
    if (!isStaticHost) {
      try {
        const qs = new URLSearchParams({ text: clean.slice(0, 460), lang: vp.tts || "ar-eg-m", rate: "1.0" });
        const res = await fetch(`/api/tts?${qs.toString()}`);
        if (res.ok) {
          const ab = await res.arrayBuffer();
          if (ab.byteLength > 400) {
            const decoded = await ac.decodeAudioData(ab);
            const out = await playBufferThroughDSP(decoded);
            return finishSpeech(out.durationMs);
          }
        }
      } catch (_) {}
    }

    // 5. Web SpeechSynthesis ONLY when an actual Arabic voice is installed (NEVER read Arabic with an English voice!)
    const arVoice = pickArabicVoice(vp.gender);
    if ("speechSynthesis" in window && arVoice) {
      syntheticTalkUntil = Date.now() + estMs;
      return await new Promise((resolve) => {
        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.resume();
          const u = new SpeechSynthesisUtterance(clean);
          activeUtterance = u;
          u.lang = arVoice.lang || "ar-EG";
          u.voice = arVoice;
          u.rate = finalRate;
          u.pitch = finalPitch;
          u.volume = Math.max(0, Math.min(1, MIX.dialogueVol));
          let done = false;
          const finish = () => {
            if (!done) {
              done = true;
              activeUtterance = null;
              syntheticTalkUntil = 0;
              resolve(finishSpeech(estMs));
            }
          };
          u.onend = finish;
          u.onerror = finish;
          setTimeout(finish, estMs + 2200);
          window.speechSynthesis.speak(u);
        } catch (_) {
          syntheticTalkUntil = 0;
          resolve(finishSpeech(estMs));
        }
      });
    }

    // 6. Online Arabic Audio Fallback when browser has zero local Arabic TTS voices!
    // The MP3 is fetched and decoded into WebAudio so the narration is routed
    // through the dialogue bus and therefore actually captured in exports.
    // (A plain <audio> element plays to the speakers only and is missing
    // from the recorded file.) Long lines are split into <=180-char chunks
    // at sentence/word boundaries instead of being truncated.
    if (navigator.onLine) {
      const chunks = [];
      let rest = clean;
      while (rest.length > 180) {
        let cut = Math.max(rest.lastIndexOf("،", 180), rest.lastIndexOf(".", 180), rest.lastIndexOf(" ", 180));
        if (cut < 60) cut = 180;
        chunks.push(rest.slice(0, cut + 1).trim());
        rest = rest.slice(cut + 1).trim();
      }
      if (rest) chunks.push(rest);
      let playedAny = false;
      for (const chunk of chunks) {
        try {
          const res = await fetch(`https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=ar&q=${encodeURIComponent(chunk)}`);
          if (!res.ok) break;
          const ab = await res.arrayBuffer();
          if (ab.byteLength <= 400) break;
          const decoded = await ac.decodeAudioData(ab);
          const out = await playBufferThroughDSP(decoded);
          playedAny = true;
          if (chunks.length === 1) return finishSpeech(out.durationMs);
        } catch (_) {
          break;
        }
      }
      if (playedAny) return finishSpeech(estMs);
    }

    // Honest fallback: silent visual pacing (NEVER feed Arabic text to an English OS voice!)
    syntheticTalkUntil = Date.now() + estMs;
    await new Promise((r) => setTimeout(r, estMs));
    syntheticTalkUntil = 0;
    return finishSpeech(estMs);
  }

  function getVoiceEngineStatus() {
    if ((localStorage.getItem("kemet_cinema_gpu_url_v1") || "").trim()) return { ok: true, label: "🚀 صوت مصري عصبي (GPU)" };
    if (window.KemetNative?.isTtsReady?.()) return { ok: true, label: "📱 نطق عربي أصلي (Android APK)" };
    if (window.KEMET_ACCOUNTS?.getProviderValue?.("worker")) return { ok: true, label: "☁️ صوت عربي (Cloudflare Worker)" };
    const arV = pickArabicVoice("male");
    if (arV) return { ok: true, label: `🔊 صوت عربي من المتصفح (${arV.name.slice(0, 18)})` };
    if (navigator.onLine) return { ok: true, label: "🌐 نطق عربي أونلاين (احتياطي)" };
    return { ok: false, label: "⚠️ لا يوجد صوت عربي مثبّت في هذا المتصفح (شغّل APK أندرويد أو اربط Worker)" };
  }

  /* =========================================================================
   * 18 BUILT-IN OFFLINE CINEMA FOLEY SFX
   * ========================================================================= */
  function makeNoise(ac, dur) {
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    return src;
  }

  function playSfx(sfxId) {
    if (!sfxId || sfxId === "none") return;
    const ac = ensureAudio();
    const now = ac.currentTime;

    if (sfxId === "footsteps") {
      [0, 0.34, 0.68, 1.02].forEach((dt) => {
        const n = makeNoise(ac, 0.08);
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 320; bp.Q.value = 1.4;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.42, now + dt);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.08);
        n.connect(bp); bp.connect(g); g.connect(sfxBus);
        n.start(now + dt);
      });
      return;
    }

    if (sfxId === "dramatic_boom") {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(115, now);
      o.frequency.exponentialRampToValueAtTime(28, now + 1.1);
      g.gain.setValueAtTime(0.8, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      o.connect(g); g.connect(sfxBus);
      activeSources.push(o);
      o.start(now); o.stop(now + 1.35);
      return;
    }

    if (sfxId === "door_slam" || sfxId === "slap_hit" || sfxId === "gunshot") {
      const dur = sfxId === "gunshot" ? 0.45 : 0.25;
      const n = makeNoise(ac, dur);
      const f = ac.createBiquadFilter();
      f.type = sfxId === "gunshot" ? "bandpass" : "lowpass";
      f.frequency.setValueAtTime(sfxId === "gunshot" ? 1100 : 420, now);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.85, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      n.connect(f); f.connect(g); g.connect(sfxBus);
      activeSources.push(n);
      n.start(now);
      return;
    }

    if (sfxId === "thunder_clap" || sfxId === "wind_desert") {
      const dur = sfxId === "thunder_clap" ? 1.8 : 1.5;
      const n = makeNoise(ac, dur);
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(sfxId === "thunder_clap" ? 280 : 620, now);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.02, now);
      g.gain.linearRampToValueAtTime(0.65, now + 0.2);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      n.connect(f); f.connect(g); g.connect(sfxBus);
      activeSources.push(n);
      n.start(now);
      return;
    }

    if (sfxId === "police_siren") {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(620, now);
      o.frequency.linearRampToValueAtTime(1020, now + 0.45);
      o.frequency.linearRampToValueAtTime(620, now + 0.9);
      o.frequency.linearRampToValueAtTime(1020, now + 1.35);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      o.connect(g); g.connect(sfxBus);
      activeSources.push(o);
      o.start(now); o.stop(now + 1.55);
      return;
    }

    if (sfxId === "heartbeat") {
      [0, 0.22, 0.72, 0.94].forEach((off) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(70, now + off);
        o.frequency.exponentialRampToValueAtTime(34, now + off + 0.14);
        g.gain.setValueAtTime(0.55, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.16);
        o.connect(g); g.connect(sfxBus);
        activeSources.push(o);
        o.start(now + off); o.stop(now + off + 0.18);
      });
      return;
    }

    if (sfxId === "phone_ring" || sfxId === "hospital_beep") {
      const times = sfxId === "hospital_beep" ? [0, 0.55, 1.1] : [0, 0.15, 0.3, 0.85, 1.0];
      times.forEach((off) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = sfxId === "hospital_beep" ? 1040 : 880;
        g.gain.setValueAtTime(0.22, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
        o.connect(g); g.connect(sfxBus);
        activeSources.push(o);
        o.start(now + off); o.stop(now + off + 0.12);
      });
      return;
    }

    if (sfxId === "comedy_boing" || sfxId === "car_screech") {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = sfxId === "comedy_boing" ? "triangle" : "sawtooth";
      o.frequency.setValueAtTime(sfxId === "comedy_boing" ? 180 : 1200, now);
      o.frequency.exponentialRampToValueAtTime(sfxId === "comedy_boing" ? 560 : 420, now + 0.45);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(g); g.connect(sfxBus);
      activeSources.push(o);
      o.start(now); o.stop(now + 0.58);
      return;
    }

    if (sfxId === "sea_waves") {
      const dur = 2.6;
      const n = makeNoise(ac, dur);
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(420, now);
      f.frequency.linearRampToValueAtTime(760, now + 0.9);
      f.frequency.linearRampToValueAtTime(380, now + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.02, now);
      g.gain.linearRampToValueAtTime(0.34, now + 0.8);
      g.gain.linearRampToValueAtTime(0.10, now + 1.7);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      n.connect(f); f.connect(g); g.connect(sfxBus);
      activeSources.push(n);
      n.start(now);
      return;
    }

    if (sfxId === "key_turn") {
      [0, 0.16, 0.34].forEach((off, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "square";
        o.frequency.setValueAtTime(i === 2 ? 1180 : 1760, now + off);
        g.gain.setValueAtTime(0.10, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.07);
        o.connect(g); g.connect(sfxBus);
        activeSources.push(o);
        o.start(now + off); o.stop(now + off + 0.09);
      });
      return;
    }

    if (sfxId === "door_creak") {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(140, now);
      o.frequency.linearRampToValueAtTime(230, now + 0.55);
      o.frequency.linearRampToValueAtTime(165, now + 1.05);
      const f = ac.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 620; f.Q.value = 6;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      o.connect(f); f.connect(g); g.connect(sfxBus);
      activeSources.push(o);
      o.start(now); o.stop(now + 1.15);
      return;
    }

    if (sfxId === "paper_rustle") {
      const dur = 0.9;
      const n = makeNoise(ac, dur);
      const f = ac.createBiquadFilter();
      f.type = "highpass"; f.frequency.value = 2400;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.02, now);
      g.gain.linearRampToValueAtTime(0.20, now + 0.18);
      g.gain.linearRampToValueAtTime(0.06, now + 0.45);
      g.gain.linearRampToValueAtTime(0.16, now + 0.68);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      n.connect(f); f.connect(g); g.connect(sfxBus);
      activeSources.push(n);
      n.start(now);
      return;
    }

    const n = makeNoise(ac, 0.35);
    const f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1600, now);
    f.frequency.exponentialRampToValueAtTime(300, now + 0.32);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    n.connect(f); f.connect(g); g.connect(sfxBus);
    activeSources.push(n);
    n.start(now);
  }

  /* =========================================================================
   * LOCATION / ACCESSORY SMART AMBIENT SOUND PREVIEW (Play/Stop!)
   * ========================================================================= */
  function previewContextSound(labelText, tag = "") {
    if (tag && currentPlayingTag === tag) {
      stopAll();
      return { playing: false };
    }
    stopAll();
    currentPlayingTag = tag || "ctx_preview";
    const t = String(labelText || "");

    if (/شرط|بوليس|كمين|سجن|مباحث|كلبشات|لاسلكي/i.test(t)) {
      playSfx("police_siren");
    } else if (/مستشف|عمليات|طوارئ|عيادة|طبيب|ممرض|سماعة/i.test(t)) {
      playSfx("hospital_beep");
    } else if (/مطر|عاصف|شمسية|رعد|مبلل/i.test(t)) {
      playSfx("thunder_clap");
    } else if (/تليفون|موبايل|مكالمة/i.test(t)) {
      playSfx("phone_ring");
    } else if (/خناقة|كدمة|جرح|عصا|شوم|أكشن|مطاردة|جراج/i.test(t)) {
      playSfx("slap_hit");
    } else if (/صحرا|صعيد|قنا|جبل|واحة|بدوي|معبد|أهرام|غبار/i.test(t)) {
      playSfx("wind_desert");
      startMusicMood("saidi_oud");
    } else if (/رعب|قصر|مهجور|ضباب|مقبرة|عرافة/i.test(t)) {
      playSfx("heartbeat");
      startMusicMood("horror_drone");
    } else if (/بحر|إسكندرية|ميناء|شاطئ|يخت|نيل|مركب/i.test(t)) {
      playSfx("wind_desert");
      startMusicMood("romance_strings");
    } else if (/كاميرا|صحافة|مذيعة|أخبار|استوديو/i.test(t)) {
      playSfx("camera_shutter");
    } else if (/قهوة|حارة|سوق|شعبي|ورشة|ميكروباص/i.test(t)) {
      playSfx("dramatic_boom");
      startMusicMood("shaabi_beat");
    } else {
      playSfx("dramatic_boom");
    }

    // Auto-clear tag after short preview burst if music isn't looping
    setTimeout(() => {
      if (!musicTimer && currentPlayingTag === (tag || "ctx_preview")) currentPlayingTag = "";
    }, 2200);
    return { playing: true };
  }

  /* =========================================================================
   * 8 DYNAMIC PROCEDURAL EGYPTIAN SOUNDTRACK MOODS (100% OFFLINE!)
   * ========================================================================= */
  function startMusicMood(mood, tag = "") {
    stopMusic();
    if (!mood || mood === "none") {
      if (tag && currentPlayingTag === tag) currentPlayingTag = "";
      return;
    }
    const ac = ensureAudio();
    if (tag) currentPlayingTag = tag;

    const SCALES = {
      saidi_oud: [146.8, 155.6, 185.0, 196.0, 220.0, 233.1, 277.2, 293.7],
      drama_tense: [110.0, 116.5, 130.8, 146.8, 164.8],
      sad_ney: [220.0, 233.1, 261.6, 293.7, 329.6, 293.7],
      action_drums: [73.4, 82.4, 98.0, 110.0],
      horror_drone: [65.4, 69.3, 98.0, 73.4],
      comedy_playful: [261.6, 293.7, 329.6, 392.0, 440.0],
      romance_strings: [196.0, 246.9, 293.7, 329.6, 392.0],
      shaabi_beat: [130.8, 146.8, 155.6, 196.0, 207.7],
    };
    const notes = SCALES[mood] || SCALES.drama_tense;
    const intervalMs = mood === "action_drums" ? 420 : mood === "comedy_playful" ? 380 : mood === "horror_drone" ? 1300 : 720;
    let step = 0;

    const tick = () => {
      const now = ac.currentTime;
      const freq = notes[step % notes.length];
      step++;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = mood === "sad_ney" || mood === "romance_strings" ? "sine" : mood === "horror_drone" ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(freq, now);
      const filt = ac.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = mood === "horror_drone" ? 260 : 950;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + intervalMs / 1000);
      o.connect(filt); filt.connect(g); g.connect(musicBus);
      activeSources.push(o);
      o.start(now); o.stop(now + intervalMs / 1000 + 0.05);
    };

    tick();
    musicTimer = setInterval(tick, intervalMs);
  }

  /* =========================================================================
   * 7 CONTINUOUS CINEMATIC AMBIENCE SOUNDSCAPES (3RD AUDIO LAYER — 100% OFFLINE!)
   * ========================================================================= */
  const AMBIENCE_LIST = [
    { id: "none", name: "🔇 بدون أجواء خلفية" },
    { id: "rain_night", name: "🌧️ مطر ليلي مستمر ورعد بعيد" },
    { id: "cairo_ahwa", name: "☕ أجواء قهوة بلدي وحارة مصرية" },
    { id: "desert_wind", name: "🏜️ رياح الصحراء والليل الصعيدي" },
    { id: "clock_tension", name: "⏰ دقات ساعة وتشويق وتحقيق" },
    { id: "campfire_warm", name: "🔥 نار دافية وحكايات ليل" },
    { id: "sea_waves", name: "🌊 أمواج البحر والنيل بالليل" },
  ];

  function stopAmbience() {
    if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
    ambienceNodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch (_) {} });
    ambienceNodes = [];
  }

  function makeLoopNoise(ac, durSec = 2.5) {
    const len = Math.floor(ac.sampleRate * durSec);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04; // warm pink-ish noise
      d[i] = last * 3.0;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  function startAmbience(ambId, tag = "") {
    stopAmbience();
    if (!ambId || ambId === "none") {
      if (tag && currentPlayingTag === tag) currentPlayingTag = "";
      return;
    }
    const ac = ensureAudio();
    if (tag) currentPlayingTag = tag;

    if (ambId === "rain_night" || ambId === "desert_wind" || ambId === "sea_waves" || ambId === "cairo_ahwa" || ambId === "campfire_warm") {
      const noise = makeLoopNoise(ac, 3.0);
      const filt = ac.createBiquadFilter();
      const gain = ac.createGain();

      if (ambId === "rain_night") {
        filt.type = "bandpass"; filt.frequency.value = 1850; filt.Q.value = 0.65;
        gain.gain.value = 0.34;
      } else if (ambId === "desert_wind") {
        filt.type = "bandpass"; filt.frequency.value = 420; filt.Q.value = 3.2;
        gain.gain.value = 0.38;
        const lfo = ac.createOscillator();
        const lfoG = ac.createGain();
        lfo.frequency.value = 0.16; lfoG.gain.value = 220;
        lfo.connect(lfoG); lfoG.connect(filt.frequency);
        lfo.start(); ambienceNodes.push(lfo, lfoG);
      } else if (ambId === "sea_waves") {
        filt.type = "lowpass"; filt.frequency.value = 520;
        gain.gain.value = 0.28;
        const lfo = ac.createOscillator();
        const lfoG = ac.createGain();
        lfo.frequency.value = 0.14; lfoG.gain.value = 0.16;
        lfo.connect(lfoG); lfoG.connect(gain.gain);
        lfo.start(); ambienceNodes.push(lfo, lfoG);
      } else if (ambId === "cairo_ahwa") {
        filt.type = "bandpass"; filt.frequency.value = 680; filt.Q.value = 1.2;
        gain.gain.value = 0.24;
      } else {
        // campfire_warm
        filt.type = "lowpass"; filt.frequency.value = 380;
        gain.gain.value = 0.26;
      }

      noise.connect(filt); filt.connect(gain); gain.connect(ambienceBus);
      noise.start();
      ambienceNodes.push(noise, filt, gain);
    }

    // Periodic realistic detail accents (clock ticks, fire crackles, tea glass clinks, distant rain thunder)
    if (ambId === "clock_tension") {
      let odd = false;
      const tickFn = () => {
        const now = ac.currentTime;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(odd ? 1280 : 980, now);
        odd = !odd;
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        o.connect(g); g.connect(ambienceBus);
        o.start(now); o.stop(now + 0.055);
      };
      tickFn();
      ambientTimer = setInterval(tickFn, 650);
    } else if (ambId === "campfire_warm") {
      ambientTimer = setInterval(() => {
        if (Math.random() > 0.45) return;
        const now = ac.currentTime;
        const pop = makeNoise(ac, 0.03);
        const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2600;
        const g = ac.createGain(); g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        pop.connect(hp); hp.connect(g); g.connect(ambienceBus); pop.start(now);
      }, 320);
    } else if (ambId === "cairo_ahwa") {
      ambientTimer = setInterval(() => {
        if (Math.random() > 0.32) return;
        const now = ac.currentTime;
        const clink = ac.createOscillator();
        const g = ac.createGain();
        clink.type = "sine"; clink.frequency.setValueAtTime(2400 + Math.random() * 600, now);
        g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        clink.connect(g); g.connect(ambienceBus); clink.start(now); clink.stop(now + 0.1);
      }, 1100);
    }
  }

  window.KEMET_AUDIO = {
    AMBIENCE_LIST,
    ensureAudio,
    unlockAudio,
    getVoiceEngineStatus,
    setMix,
    getMix,
    getOutputStream,
    getVoiceEnergy,
    speakCharacterLine,
    playSfx,
    previewContextSound,
    startMusicMood,
    stopMusic,
    startAmbience,
    stopAmbience,
    stopAll,
    getPlayingTag,
  };
})();
