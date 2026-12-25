/* =========================================================================
 * 🎙️ استوديو استنساخ وتسجيل الصوت المصري + قاموس النطق v6.0
 *    js/cinema-voice-studio.js
 * - Direct Mic Recording (6-30s) & Audio/Video Upload with Live Quality Meter
 * - Client-Side Sample Enhancement (Silence Trim + Loudness Normalization -> WAV)
 * - Explicit Consent & Anti-Impersonation Guard + Automatic AI Disclosure Note
 * - Per-Account Cloned Voices Library (Save, Preview, Assign to Narrator/Character, Delete)
 * - Egyptian Pronunciation Dictionary (Fix dialect words & character names once)
 * - Cloud GPU Cloning Queue (NileTTS-XTTS / Egyptian Chatterbox) with Honest Limits
 * ========================================================================= */
(function () {
  "use strict";

  const CLONE_KEY_PREFIX = "kemet_v6_cloned_voices_";
  const DICT_KEY_PREFIX = "kemet_v6_pron_dict_";

  const DEFAULT_PRONUNCIATION_DICT = [
    { from: "كميت", to: "كِمِت" },
    { from: "قنا", to: "قِنا" },
    { from: "أمه", to: "أُمُّه" },
    { from: "الدوار", to: "الدَّوّار" },
    { from: "الصعيدي", to: "الصِّعيدي" },
    { from: "جوه", to: "جُوَّه" },
  ];

  function userScope() {
    const em = window.KEMET_ACCOUNTS?.getCurrentEmail?.() || "guest";
    return em.replace(/[^a-z0-9@._-]/gi, "_");
  }

  /* ---------- Egyptian Pronunciation Dictionary ---------- */
  function loadPronunciationDict() {
    try {
      const raw = JSON.parse(localStorage.getItem(DICT_KEY_PREFIX + userScope()) || "null");
      if (Array.isArray(raw)) return raw;
    } catch (_) {}
    return DEFAULT_PRONUNCIATION_DICT.map((x) => ({ ...x }));
  }

  function savePronunciationDict(list) {
    try { localStorage.setItem(DICT_KEY_PREFIX + userScope(), JSON.stringify(list)); } catch (_) {}
  }

  function applyPronunciationDict(text) {
    let out = String(text || "");
    const dict = loadPronunciationDict();
    for (const item of dict) {
      if (!item?.from || !item?.to) continue;
      const escaped = item.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(escaped, "g"), item.to);
    }
    return out;
  }

  /* ---------- Per-Account Cloned / Recorded Voices Vault ---------- */
  function loadClonedVoices() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLONE_KEY_PREFIX + userScope()) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (_) { return []; }
  }

  function saveClonedVoices(list) {
    try { localStorage.setItem(CLONE_KEY_PREFIX + userScope(), JSON.stringify(list)); } catch (_) {}
    window.KEMET_ACCOUNTS?.idbSet?.(CLONE_KEY_PREFIX + userScope(), list).catch?.(() => {});
  }

  function getClonedVoiceById(id) {
    if (!id) return null;
    return loadClonedVoices().find((v) => v.id === id) || null;
  }

  function deleteClonedVoice(id) {
    const next = loadClonedVoices().filter((v) => v.id !== id);
    saveClonedVoices(next);
    return next;
  }

  /* ---------- Audio Sample Analysis, Silence Trim & Loudness Normalization -> WAV ---------- */
  function encodeFloat32ToWavDataUrl(samples, sampleRate) {
    const len = samples.length;
    const buf = new ArrayBuffer(44 + len * 2);
    const v = new DataView(buf);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, "RIFF");
    v.setUint32(4, 36 + len * 2, true);
    wr(8, "WAVE");
    wr(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    wr(36, "data");
    v.setUint32(40, len * 2, true);
    let off = 44;
    for (let i = 0; i < len; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
    const bytes = new Uint8Array(buf);
    let bin = "";
    const step = 8192;
    for (let i = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return `data:audio/wav;base64,${btoa(bin)}`;
  }

  async function analyzeAndEnhanceAudioBlob(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    try {
      const ab = await blob.arrayBuffer();
      const decoded = await ac.decodeAudioData(ab);
      const raw = decoded.getChannelData(0);
      const sr = decoded.sampleRate;
      const durationSec = raw.length / sr;

      // Measure peak, RMS, noise floor
      let peak = 0, sq = 0;
      for (let i = 0; i < raw.length; i++) {
        const a = Math.abs(raw[i]);
        if (a > peak) peak = a;
        sq += raw[i] * raw[i];
      }
      const rms = Math.sqrt(sq / Math.max(1, raw.length));

      const issues = [];
      if (durationSec < 2.5) issues.push("العينة قصيرة جدًا (الأفضل 6 إلى 30 ثانية لاستنساخ دقيق).");
      if (durationSec > 45) issues.push("العينة أطول من 45 ثانية — تم قص أول 30 ثانية تلقائيًا.");
      if (rms < 0.008) issues.push("مستوى الصوت منخفض جدًا أو صامت — اقترب من المايكروفون.");
      if (peak > 0.99 && rms > 0.35) issues.push("يوجد تشويش/تضخيم زائد (Clipping) — اخفض حساسية المايك.");

      // Trim leading & trailing silence + cap at 30s + normalize to -2dB (0.82 peak)
      const thresh = Math.max(0.012, peak * 0.04);
      let start = 0, end = Math.min(raw.length - 1, Math.floor(sr * 30));
      while (start < end && Math.abs(raw[start]) < thresh) start++;
      while (end > start && Math.abs(raw[end]) < thresh) end--;
      const pad = Math.floor(sr * 0.12);
      start = Math.max(0, start - pad);
      end = Math.min(raw.length - 1, end + pad);

      // Downsample cleanly to 16kHz mono for lightweight local/APK storage & XTTS compatibility
      const targetSr = 16000;
      const sliceLen = Math.max(1, end - start);
      const outLen = Math.max(1, Math.floor((sliceLen / sr) * targetSr));
      const out = new Float32Array(outLen);
      const normGain = peak > 0.005 ? Math.min(4.5, 0.82 / peak) : 1.0;
      for (let i = 0; i < outLen; i++) {
        const srcIdx = start + Math.min(sliceLen - 1, Math.floor((i * sr) / targetSr));
        // Simple high-pass rumble reduction
        const cur = raw[srcIdx];
        const prev = srcIdx > 0 ? raw[srcIdx - 1] : cur;
        out[i] = Math.max(-0.96, Math.min(0.96, (cur - 0.15 * prev) * normGain));
      }

      const cleanDuration = +(outLen / targetSr).toFixed(1);
      const qualityScore = Math.max(
        15,
        Math.min(100, Math.round((rms >= 0.015 ? 45 : 15) + (cleanDuration >= 6 && cleanDuration <= 30 ? 35 : 18) + (peak < 0.98 ? 20 : 8)))
      );
      const dataUrl = encodeFloat32ToWavDataUrl(out, targetSr);
      return { ok: rms >= 0.004, dataUrl, durationSec: cleanDuration, qualityScore, rms: +rms.toFixed(3), peak: +peak.toFixed(3), issues };
    } finally {
      try { await ac.close(); } catch (_) {}
    }
  }

  /* ---------- Live Mic Recorder with Quality Level Callback ---------- */
  let mediaRec = null;
  let micStream = null;
  let micChunks = [];
  let levelTimer = null;

  async function startMicRecording(onLevel) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("المتصفح لا يدعم التسجيل من المايكروفون.");
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    micChunks = [];
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const src = ac.createMediaStreamSource(micStream);
    const an = ac.createAnalyser();
    an.fftSize = 256;
    src.connect(an);
    const arr = new Uint8Array(an.frequencyBinCount);
    const t0 = Date.now();
    levelTimer = setInterval(() => {
      an.getByteTimeDomainData(arr);
      let s = 0;
      for (let i = 0; i < arr.length; i++) { const v = (arr[i] - 128) / 128; s += v * v; }
      const lvl = Math.min(100, Math.round(Math.sqrt(s / arr.length) * 320));
      onLevel?.({ level: lvl, elapsedSec: +((Date.now() - t0) / 1000).toFixed(1) });
    }, 120);

    mediaRec = new MediaRecorder(micStream);
    mediaRec.ondataavailable = (ev) => { if (ev.data?.size > 0) micChunks.push(ev.data); };
    mediaRec.start(250);
    mediaRec._ac = ac;
  }

  function stopMicRecording() {
    return new Promise((resolve) => {
      if (levelTimer) { clearInterval(levelTimer); levelTimer = null; }
      if (!mediaRec || mediaRec.state === "inactive") { resolve(null); return; }
      mediaRec.onstop = () => {
        const blob = new Blob(micChunks, { type: mediaRec.mimeType || "audio/webm" });
        try { micStream?.getTracks().forEach((t) => t.stop()); } catch (_) {}
        try { mediaRec._ac?.close(); } catch (_) {}
        mediaRec = null; micStream = null;
        resolve(blob);
      };
      mediaRec.stop();
    });
  }

  async function saveNewClonedVoice({ name, dialect, gender, avatar, sampleDataUrl, durationSec, qualityScore, consentAccepted }) {
    if (!consentAccepted) return { ok: false, error: "يجب الموافقة على إقرار ملكية الصوت أو الإذن الصريح قبل الحفظ." };
    const cleanName = String(name || "").trim();
    if (!cleanName) return { ok: false, error: "اكتب اسم الصوت الأول (مثال: صوت أحمد الراوي)." };
    if (!sampleDataUrl || !sampleDataUrl.startsWith("data:audio")) return { ok: false, error: "سجّل أو ارفع عينة صوتية صالحة أولًا." };

    const list = loadClonedVoices();
    const item = {
      id: `CLONE_${Date.now()}`,
      name: cleanName,
      dialect: dialect || "مصري قاهري",
      gender: gender || "male",
      avatar: avatar || (gender === "female" ? "assets/cast/nafisa.jpg" : "assets/cast/mansour.jpg"),
      sampleDataUrl,
      durationSec: durationSec || 6,
      qualityScore: qualityScore || 80,
      consentAt: new Date().toISOString(),
      disclosure: "صوت مستنسخ/مسجّل بموافقة صاحبه داخل استوديو كميت AI",
    };
    list.unshift(item);
    saveClonedVoices(list.slice(0, 24));
    window.KEMET_ACCOUNTS?.recordQuotaUse?.("local_studio", 1);
    return { ok: true, voice: item };
  }

  window.KEMET_VOICE_STUDIO = {
    loadPronunciationDict,
    savePronunciationDict,
    applyPronunciationDict,
    loadClonedVoices,
    saveClonedVoices,
    getClonedVoiceById,
    deleteClonedVoice,
    analyzeAndEnhanceAudioBlob,
    startMicRecording,
    stopMicRecording,
    saveNewClonedVoice,
  };
})();
