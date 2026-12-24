/* =========================================================================
 * 🔊 محرك الصوت المصري الـ ٤٠ والمؤثرات الصوتية الأوفلاين — js/cinema-audio.js
 * - 40 Distinct Egyptian Voices (M01–M20 Male + F01–F20 Female) via /api/tts + WebAudio Sculptor DSP
 * - 5 Acoustic Environments (Studio · Phone · Hall · Flashback · Whisper)
 * - 18 Built-in Offline Foley SFX + 8 Dynamic Procedural Egyptian Music Moods
 * - Real-time Audio Volume Envelope (0..1) driving Live Actor Lip-Sync on Canvas!
 * - Mixes all Speech + SFX + Music into a MediaStreamDestination for Video Recording!
 * ========================================================================= */
(function () {
  "use strict";

  let ctx = null;
  let masterGain = null;
  let analyser = null;
  let streamDest = null;
  let musicTimer = null;
  let activeSources = [];
  let syntheticTalkUntil = 0;

  function ensureAudio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.92;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);
      try {
        streamDest = ctx.createMediaStreamDestination();
        masterGain.connect(streamDest);
      } catch (_) {}
    }
    if (ctx.state === "suspended") {
      try { ctx.resume(); } catch (_) {}
    }
    return ctx;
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

  function stopAll() {
    syntheticTalkUntil = 0;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    activeSources.forEach((s) => { try { s.stop(); } catch (_) {} });
    activeSources = [];
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  /* =========================================================================
   * SPEAK LINE WITH LOCKED CHARACTER VOICE (M01–F12) + ACOUSTIC ENVIRONMENT
   * ========================================================================= */
  async function speakCharacterLine(text, voiceId = "M01", acousticEnv = "normal", customAudioDataUrl = "") {
    const ac = ensureAudio();
    const clean = String(text || "").trim();
    if (!clean && !customAudioDataUrl) return { durationMs: 800 };

    const catalog = window.KEMET_CATALOG?.VOICES || [];
    const vp = catalog.find((v) => v.id === voiceId) || catalog[0] || {
      tts: "ar-eg-m", rate: 1.0, detune: 0, lowGain: 0, midGain: 0, highGain: 0, grit: 0,
    };

    const playBufferThroughDSP = (audioBuffer) => new Promise((resolve) => {
      const src = ac.createBufferSource();
      src.buffer = audioBuffer;
      src.playbackRate.value = Math.max(0.75, Math.min(1.28, vp.rate || 1.0));
      if (src.detune) src.detune.value = vp.detune || 0;

      let node = src;

      // EQ Character Sculpting
      const low = ac.createBiquadFilter();
      low.type = "lowshelf"; low.frequency.value = 260; low.gain.value = vp.lowGain || 0;
      const mid = ac.createBiquadFilter();
      mid.type = "peaking"; mid.frequency.value = 1400; mid.gain.value = vp.midGain || 0;
      const high = ac.createBiquadFilter();
      high.type = "highshelf"; high.frequency.value = 3400; high.gain.value = vp.highGain || 0;
      node.connect(low); low.connect(mid); mid.connect(high);
      node = high;

      // Raspy grit for M04/M05/F06 tough street characters
      if (vp.grit && vp.grit > 0) {
        const shaper = ac.createWaveShaper();
        shaper.curve = makeDistortionCurve(vp.grit);
        node.connect(shaper);
        node = shaper;
      }

      // Acoustic Environment Filter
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
        wet.connect(masterGain);
      }

      node.connect(masterGain);
      activeSources.push(src);
      const estMs = Math.max(900, Math.round((audioBuffer.duration / src.playbackRate.value) * 1000));
      src.onended = () => resolve({ durationMs: estMs });
      src.start();
    });

    // 1. Custom Recorded Actor Voice (if user recorded their own voice for this line!)
    if (customAudioDataUrl && customAudioDataUrl.startsWith("data:audio")) {
      try {
        const resp = await fetch(customAudioDataUrl);
        const ab = await resp.arrayBuffer();
        const decoded = await ac.decodeAudioData(ab);
        return await playBufferThroughDSP(decoded);
      } catch (_) {}
    }

    // 2. Online Neural Egyptian TTS (/api/tts) + Character DSP
    try {
      const qs = new URLSearchParams({ text: clean.slice(0, 460), lang: vp.tts || "ar-eg-m", rate: "1.0" });
      const res = await fetch(`/api/tts?${qs.toString()}`);
      if (res.ok) {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > 400) {
          const decoded = await ac.decodeAudioData(ab);
          return await playBufferThroughDSP(decoded);
        }
      }
    } catch (_) {}

    // 3. Offline Fallback (Android/Browser SpeechSynthesis + Lip-Sync Envelope!)
    const estMs = Math.max(1600, Math.min(7500, clean.length * 78));
    syntheticTalkUntil = Date.now() + estMs;
    if ("speechSynthesis" in window) {
      return await new Promise((resolve) => {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = "ar-EG";
          u.rate = Math.max(0.75, Math.min(1.25, vp.rate || 1.0));
          u.pitch = Math.max(0.55, Math.min(1.55, 1.0 + (vp.detune || 0) / 500));
          let done = false;
          const finish = () => { if (!done) { done = true; syntheticTalkUntil = 0; resolve({ durationMs: estMs }); } };
          u.onend = finish;
          u.onerror = finish;
          setTimeout(finish, estMs + 1400);
          window.speechSynthesis.speak(u);
        } catch (_) {
          setTimeout(() => { syntheticTalkUntil = 0; resolve({ durationMs: estMs }); }, estMs);
        }
      });
    }
    await new Promise((r) => setTimeout(r, estMs));
    syntheticTalkUntil = 0;
    return { durationMs: estMs };
  }

  /* =========================================================================
   * 18 BUILT-IN OFFLINE CINEMA FOLEY SFX (Pure WebAudio Synthesis — 0MB!)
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

    if (sfxId === "dramatic_boom") {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(115, now);
      o.frequency.exponentialRampToValueAtTime(28, now + 1.1);
      g.gain.setValueAtTime(0.8, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      o.connect(g); g.connect(masterGain);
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
      n.connect(f); f.connect(g); g.connect(masterGain);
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
      n.connect(f); f.connect(g); g.connect(masterGain);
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
      o.connect(g); g.connect(masterGain);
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
        o.connect(g); g.connect(masterGain);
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
        o.connect(g); g.connect(masterGain);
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
      o.connect(g); g.connect(masterGain);
      o.start(now); o.stop(now + 0.58);
      return;
    }

    // Generic whoosh / shatter / gasp / tick
    const n = makeNoise(ac, 0.35);
    const f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1600, now);
    f.frequency.exponentialRampToValueAtTime(300, now + 0.32);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    n.connect(f); f.connect(g); g.connect(masterGain);
    n.start(now);
  }

  /* =========================================================================
   * 8 DYNAMIC PROCEDURAL EGYPTIAN SOUNDTRACK MOODS (100% OFFLINE!)
   * ========================================================================= */
  function startMusicMood(mood) {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!mood || mood === "none") return;
    const ac = ensureAudio();

    // Hijaz / Maqam / Dramatic scales (Hz)
    const SCALES = {
      saidi_oud: [146.8, 155.6, 185.0, 196.0, 220.0, 233.1, 277.2, 293.7], // Hijaz D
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
      g.gain.linearRampToValueAtTime(0.075, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + intervalMs / 1000);
      o.connect(filt); filt.connect(g); g.connect(masterGain);
      o.start(now); o.stop(now + intervalMs / 1000 + 0.05);
    };

    tick();
    musicTimer = setInterval(tick, intervalMs);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  window.KEMET_AUDIO = {
    ensureAudio,
    getOutputStream,
    getVoiceEnergy,
    speakCharacterLine,
    playSfx,
    startMusicMood,
    stopMusic,
    stopAll,
  };
})();
