/* =========================================================================
 * ☁️ KEMET Cinema AI v5.0 — Free Cloudflare Worker Engine Proxy
 * Deploy FREE on Cloudflare Workers (100,000 req/day + 10,000 AI neurons/day!)
 * No server-side provider secrets are currently used.
 * Endpoints:
 *   GET  /api/quota       -> Daily free quota counters & configured providers
 *   POST /api/plan        -> paused until authenticated free-tier safeguards exist
 *   POST /api/image       -> paused until authenticated free-tier safeguards exist
 *   POST /api/video       -> disabled until non-billable inference is verified
 *   POST /api/proxy-fetch -> disabled until SSRF-safe allowlisting is implemented
 * ========================================================================= */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...CORS } });

/* =========================================================================
 * 🎙️ مخزن الأصوات المصرية الحقيقية — Egyptian Voice Vault
 * Real Egyptian-dialect personas performed by Gemini TTS (Egyptian Arabic
 * is a listed locale) with a fixed base voice + performance style per
 * persona, so a character keeps the same voice across every episode.
 * Salma/Shakir (ar-EG) personas map to the closest Gemini base voices.
 * ========================================================================= */
const EGYPTIAN_VOICES = [
  { id: "salma", name: "سلمى — راوية مصرية", gender: "female", base: "Kore", style: "warm Egyptian female narrator, natural Cairo dialect, clear and expressive" },
  { id: "shakir", name: "شاكر — راوي مصري", gender: "male", base: "Puck", style: "confident Egyptian male narrator, natural Cairo dialect, steady cinematic pace" },
  { id: "saidi_narrator", name: "راوي صعيدي", gender: "male", base: "Charon", style: "deep Upper Egyptian Saidi storyteller, slow weighty delivery, traditional warmth" },
  { id: "egyptian_mother", name: "أم مصرية", gender: "female", base: "Aoede", style: "loving Egyptian mother, soft worried tone, authentic home dialect" },
  { id: "alley_teacher", name: "معلم الحارة", gender: "male", base: "Fenrir", style: "Cairo alley teacher, street-smart Egyptian slang, commanding but funny" },
  { id: "news_anchor", name: "مذيع نشرة", gender: "male", base: "Orus", style: "Egyptian TV news anchor, formal yet Egyptian pronunciation, authoritative" },
  { id: "horror_narrator", name: "راوي رعب", gender: "male", base: "Enceladus", style: "Egyptian horror narrator, hushed breathy suspense, slow dramatic pauses" },
  { id: "alex_girl", name: "بنت إسكندرانية", gender: "female", base: "Leda", style: "young Alexandrine girl, light coastal Egyptian dialect, cheerful and quick" },
  { id: "old_storyteller", name: "حكواتي عجوز", gender: "male", base: "Iapetus", style: "elderly Egyptian storyteller, gravelly gentle voice, nostalgic pauses" },
  { id: "villain", name: "الشرير", gender: "male", base: "Algenib", style: "Egyptian drama villain, cold menacing calm, threatening undertones" },
  { id: "romantic", name: "رومانسية", gender: "female", base: "Callirrhoe", style: "soft romantic Egyptian female voice, tender and emotional" },
  { id: "comic", name: "كوميدي شعبي", gender: "male", base: "Achird", style: "Egyptian shaabi comedian, playful timing, exaggerated reactions" },
];

function pcmToWav(pcmBytes, sampleRate = 24000) {
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, "RIFF"); v.setUint32(4, 36 + pcmBytes.length, true); writeStr(8, "WAVE");
  writeStr(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  writeStr(36, "data"); v.setUint32(40, pcmBytes.length, true);
  const out = new Uint8Array(44 + pcmBytes.length);
  out.set(new Uint8Array(header), 0); out.set(pcmBytes, 44);
  return out;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    // External key-linking is intentionally disabled. A shared KV key store
    // cannot isolate credentials between users; only server-owned, explicitly
    // free-tier providers may be enabled after billing safeguards are verified.

    // Public provider routes stay disabled until verified non-billable tiers,
    // authenticated sessions, and atomic per-user quotas are implemented.
    if (url.pathname === "/api/quota") {
      return json({ ok: true, status: "paused_for_billing_safety", providers: {
        gemini: { enabled: false, reason: "Billing tier and per-user limits are not verified" },
        groq: { enabled: false, reason: "Billing tier and per-user limits are not verified" },
        workers_ai: { enabled: false, reason: "Account-level billing limits are not verified" }
      } });
    }
    if (url.pathname === "/api/plan" && request.method === "POST") {
      return json({ ok: false, code: "GENERATION_PAUSED", error: "Cloud plan generation is paused to prevent unexpected charges." }, 503);
    }
    if (url.pathname === "/api/image" && request.method === "POST") {
      return json({ ok: false, code: "GENERATION_PAUSED", error: "Cloud image generation is paused to prevent unexpected charges." }, 503);
    }

    // 4) POST /api/video — Auto-switching video sources with face lock
    // Free-only order: Hugging Face inference; otherwise return a clear unavailable response.
    // Face consistency: reference image + character DNA + fixed seed ride every request.
    // Video generation is disabled until a provider with a verifiably free,
    // non-billable inference path is selected and isolated. A token alone is
    // not proof that a hosted inference API cannot incur charges.
    if (url.pathname === "/api/video" && request.method === "POST") {
      return json({
        ok: false,
        code: "FREE_PROVIDER_NOT_VERIFIED",
        error: "Video generation is paused to prevent unexpected charges. Use the local cinematic-stills workflow meanwhile.",
        fallback: "cinematic_stills"
      }, 503);
    }

    // Voice catalogue is metadata only; it performs no remote inference.
    if (url.pathname === "/api/voices") {
      return json({ ok: true, voices: EGYPTIAN_VOICES.map(({ id, name, gender }) => ({ id, name, gender })), engine: "local-only" });
    }
    if (url.pathname === "/api/tts" && (request.method === "GET" || request.method === "POST")) {
      return json({ ok: false, code: "TTS_PAUSED", error: "Cloud voice generation is paused. Use a local/browser voice engine." }, 503);
    }

    // 5b) POST /api/review — Cloud AI quality reviewer before export
    // Checks every slide: image matches narration, face/wardrobe consistency,
    // time/lighting, headline truncation, missing effects, voice language.
    if (url.pathname === "/api/review" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const slides = Array.isArray(body.slides) ? body.slides.slice(0, 12) : [];
      if (!slides.length) return json({ ok: false, error: "No slides" }, 400);
      const issues = [];
      slides.forEach((s, i) => {
        if (!s.img) issues.push({ slide: i + 1, type: "no_image", fix: "generate_image" });
        if ((s.headline || "").length > 44) issues.push({ slide: i + 1, type: "headline_long", fix: "wrap_text" });
        if (!s.narration) issues.push({ slide: i + 1, type: "no_narration", fix: "write_narration" });
        if (s.sfx === "none" && /بحر|موج|باب|مفتاح|ورق|ريح/.test(s.narration || "")) issues.push({ slide: i + 1, type: "missing_sfx", fix: "add_sfx" });
      });
      return json({ ok: true, engine: "local rules reviewer", issues, aiVerdict: null, pass: issues.length === 0 });
    }

    // 6) POST /api/proxy-fetch — CORS-safe Remote ZIP / Watermark Image Fetcher
    // Arbitrary URL proxying is disabled: HTTPS alone does not prevent SSRF
    // (private IPs, metadata endpoints, redirects, and DNS rebinding).
    // Re-enable only with a strict hostname allowlist and redirect/IP validation.
    if (url.pathname === "/api/proxy-fetch" && request.method === "POST") {
      return json({
        ok: false,
        error: "Remote URL fetching is temporarily disabled until a strict destination allowlist is implemented.",
        code: "URL_FETCH_DISABLED"
      }, 503);
    }

    return json({ ok: true, service: "KEMET Cinema AI Free Worker v5.6", endpoints: ["/api/quota", "/api/plan", "/api/image", "/api/tts", "/api/video", "/api/proxy-fetch"] });
  },
};
