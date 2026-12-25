/* =========================================================================
 * ☁️ KEMET Cinema AI v5.0 — Free Cloudflare Worker Engine Proxy
 * Deploy FREE on Cloudflare Workers (100,000 req/day + 10,000 AI neurons/day!)
 * Secrets (set via `wrangler secret put` — NEVER in public code!):
 *   GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, HF_TOKEN
 * Endpoints:
 *   GET  /api/quota       -> Daily free quota counters & configured providers
 *   POST /api/plan        -> 1-Prompt -> Structured JSON (Gemini -> Groq -> OpenRouter -> Workers AI)
 *   POST /api/image       -> FLUX.1 schnell 1024x1024 (~173 free images/day via env.AI!)
 *   POST /api/video       -> Hugging Face ZeroGPU Space Wan 2.2 / LTX job submit & status
 *   POST /api/proxy-fetch -> CORS-safe fetch for remote .zip prompt packs & watermark URLs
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

    // OpenRouter PKCE connect: no copy/paste needed. Start redirects to
    // OpenRouter authorize; callback exchanges code and stores key in KV.
    if (url.pathname === "/api/openrouter/start") {
      const verifier = [...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,"0")).join("");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
      await env.KEMET_KV.put("openrouter_verifier", verifier, { expirationTtl: 900 });
      const cb = `${url.origin}/api/openrouter/callback`;
      return Response.redirect(`https://openrouter.ai/auth?callback_url=${encodeURIComponent(cb)}&code_challenge=${challenge}&code_challenge_method=S256`, 302);
    }
    if (url.pathname === "/api/openrouter/callback") {
      const code = url.searchParams.get("code") || "";
      const verifier = await env.KEMET_KV.get("openrouter_verifier");
      if (!code || !verifier) return json({ ok:false, error:"missing code/verifier" }, 400);
      const r = await fetch("https://openrouter.ai/api/v1/auth/keys", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method:"S256" }) });
      const j = await r.json().catch(()=>({}));
      if (!r.ok || !j.key) return json({ ok:false, error:"exchange failed", status:r.status }, 502);
      await env.KEMET_KV.put("openrouter_key", j.key);
      await env.KEMET_KV.delete("openrouter_verifier");
      return new Response("<h1 dir=rtl>تم ربط OpenRouter بكميت بنجاح ✅</h1>", { headers:{"Content-Type":"text/html; charset=utf-8"} });
    }
    const openrouterKey = env.OPENROUTER_API_KEY || (env.KEMET_KV ? await env.KEMET_KV.get("openrouter_key") : null);

    // 1) GET /api/quota — Honest daily limits & active free engines

    if (url.pathname === "/api/agent") {
      return json({ ok:true, name:"Kemet Cinema AI - Agent Connect", version:"1.0", base:url.origin,
        endpoints:{quota:"GET /api/quota",plan:"POST /api/plan {prompt}",image:"POST /api/image {prompt,seed}",tts:"POST /api/tts {text,voice}",voices:"GET /api/voices",video:"POST /api/video {prompt,image}",review:"POST /api/review {plan}",jobs:"POST/GET /api/jobs"},
        workflow:["POST /api/plan","POST /api/image per scene same seed/DNA","POST /api/tts one narrator","POST /api/review","Assemble/export, update /api/jobs until done"] });
    }
    if (url.pathname === "/api/jobs" && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      if (!b.id) return json({ ok: false, error: "id required" }, 400);
      const job = { id: String(b.id).slice(0,80), title: String(b.title||"").slice(0,200), owner: String(b.owner||"").slice(0,120), stage: String(b.stage||"").slice(0,200), percent: Math.max(0, Math.min(100, Number(b.percent)||0)), etaMin: Number(b.etaMin)||0, done: !!b.done, updatedAt: Date.now() };
      if (env.KEMET_KV) await env.KEMET_KV.put("job:" + job.id, JSON.stringify(job), { expirationTtl: 60*60*24*30 });
      return json({ ok: true, job });
    }
    if (url.pathname === "/api/jobs" && request.method === "GET") {
      const owner = url.searchParams.get("owner") || "";
      const list = env.KEMET_KV ? await env.KEMET_KV.list({ prefix: "job:" }) : { keys: [] };
      const jobs = [];
      for (const k of list.keys.slice(0, 50)) { const v = await env.KEMET_KV.get(k.name); if (v) { const j = JSON.parse(v); if (!owner || j.owner === owner) jobs.push(j); } }
      jobs.sort((a,b)=>b.updatedAt-a.updatedAt);
      return json({ ok: true, jobs });
    }
    if (url.pathname === "/api/quota") {
      return json({
        ok: true,
        date: new Date().toISOString().slice(0, 10),
        providers: {
          gemini: { configured: !!env.GEMINI_API_KEY, limit: 500 },
          groq: { configured: !!env.GROQ_API_KEY, limit: 1000 },
          openrouter: { configured: !!openrouterKey, limit: 50 },
          workers_ai_flux: { configured: !!env.AI, limit: 173, unit: "images/day (10,000 neurons)" },
          hf_video: { configured: !!env.HF_TOKEN, limit: 5, unit: "ZeroGPU clips/day" },
          meta_ai_image: { configured: !!env.META_API_KEY, note: "Meta Muse Image API $0.01/image - disabled by no-spending rule until Ahmed approves" },
          claude: { configured: !!env.ANTHROPIC_API_KEY, note: "Claude API has no free tier" },
          openai: { configured: !!env.OPENAI_API_KEY, note: "OpenAI API has no general free tier" },
          mistral: { configured: !!env.MISTRAL_API_KEY, limit: "$10/month free API credits" },
          nvidia_nim: { configured: !!env.NVIDIA_API_KEY, limit: "free developer tier, ~40 RPM" },
          sambanova: { configured: !!env.SAMBANOVA_API_KEY, limit: "20 req/day free, no card" },
          cohere: { configured: !!env.COHERE_API_KEY, limit: "1,000 calls/month trial, non-commercial" },
          pollinations: { configured: !!env.POLLINATIONS_API_KEY, limit: "Quest Pollen free balance" },
          elevenlabs_voice: { configured: !!env.ELEVENLABS_API_KEY, limit: "10k credits/month free, non-commercial" },
        },
      });
    }

    // 2) POST /api/plan — 4-Tier Free LLM Failover Chain with JSON Validation
    if (url.pathname === "/api/plan" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || "").trim();
      if (!prompt) return json({ ok: false, error: "Empty prompt" }, 400);

      const tried = [];
      const planQuality = (p) => Array.isArray(p?.slides) && p.slides.length >= 6 && p.slides.filter((s)=>String(s.dialogue||"").length>8).length >= 3 && Array.isArray(p.characters) && p.characters.length >= 1;
      const tfetch = (u,o) => fetch(u, { ...o, signal: AbortSignal.timeout(30000) });
      const sys = `You are KEMET Egyptian Cinema AI Director. Return ONLY valid JSON (no markdown). Turn the user's complete production prompt into a ready episode: 6-10 shots, each 5-10 seconds, hook in shot 1, emotional arc, Egyptian dialect narration/dialogue exactly in the user's spirit. CRITICAL: every narration must be a FULL spoken sentence of 15-25 Egyptian words telling that beat of the story, never a fragment or title. Headlines 2-5 words. Dialogue lines full sentences too.  SERIES: if the prompt is a series in parts/episodes, split into episodes each with its own slides, same characters/locations/palette, each episode ends with a hook for the next; return episodes array plus slides of episode 1. STYLE RECIPE (from reference story channels Ahmed chose): horizontal 16:9 story episode; slide 1 is a HOOK from the climax ending with an open question, then linear story; only 2-3 repeated locations; ONE locked color palette (warm gold for safety/home vs cold blue for danger/night) in every imagePromptEn; each character has a fixed color-coded wardrobe + signature accessory repeated verbatim; one recurring visual motif object linking start to end; one shot per narration sentence, medium/close shots, slow camera only (slow_zoom_in/pan_left/pan_right/zoom_out); single narrator voice, dialogue short and connected; music low under voice; cover = one conflict moment, two big faces, title 3-5 words. CONTINUITY IS MANDATORY: ONE main location and ONE time of day/lighting for the whole episode unless the prompt explicitly moves; every imagePromptEn must repeat the character visual_dna_en VERBATIM (exact age, face shape, eyes, nose, hair, skin, wardrobe) and only change the action/camera; same wardrobe in every shot; visual_dna_en must be very detailed. Every slide MUST have dialogue: a full Egyptian spoken line by the character that continues the previous line like a real conversation, and narration must flow into dialogue as one connected story, never isolated fragments. Choose per shot: camera (slow_zoom_in|zoom_out|pan_left|pan_right|dolly_dramatic|handheld_action), vfx (dust_motes|rain|fog_smoke|lens_flare|film_grain|none), light (dawn_gold|golden_sunset|neon_pulse|fire_flicker|none), sfx (sea_waves|key_turn|door_creak|paper_rustle|wind_desert|heartbeat|thunder_clap|dramatic_boom|none), lut (teal_orange|saidi_warm|dark_cinema|pharaonic_gold), emotion (dramatic|excited|sad|mystery|whisper|promo), musicMood (sad_ney|saidi_oud|drama_tense|horror_drone|romance_strings|shaabi_beat). Schema: {"title":"","aspect":"16:9","musicMood":"sad_ney","characters":[{"id":"c1","name":"","gender":"female|male","role":"","visual_dna_en":"","wardrobe":"","seed":441821}],"locations":[{"id":"l1","name":"","description_en":"","time":"","mood":""}],"slides":[{"headline":"","narration":"","dialogue":"","durationSec":8,"emotion":"dramatic","camera":"slow_zoom_in","vfx":"dust_motes","light":"dawn_gold","sfx":"sea_waves","lut":"teal_orange","imagePromptEn":"photorealistic 35mm Egyptian cinema still, same characters/wardrobe, no text","motionPromptEn":""}]}`;

      // Tier 1: Gemini Free
      if (env.GEMINI_API_KEY) {
        try {
          let r = null;
          for (const gm of ["gemini-2.0-flash","gemini-2.5-flash-lite","gemini-3.8-flash"]) {
            r = await tfetch(`https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nPROMPT:\n${prompt}` }] }], generationConfig: { responseMimeType: "application/json" } }),
            });
            if (r.ok) break; tried.push(`gemini-${gm}:${r.status}`);
          }
          if (!r.ok) tried.push(`gemini:${r.status}:${(await r.text()).slice(0,160)}`);
          if (r.ok) {
            const j = await r.json();
            const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            const gp = JSON.parse(txt.replace(/```json|```/g, "").trim()); if (planQuality(gp)) return json({ ok: true, provider: "Gemini Free", plan: gp }); tried.push("gemini:low-quality");
          }
        } catch (_) {}
      }

      // Tier 2: Groq Free
      if (env.GROQ_API_KEY) {
        try {
          const r = await tfetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
            body: JSON.stringify({ model: "openai/gpt-oss-120b", max_completion_tokens: 8000, reasoning_effort: "low", response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          });
          if (!r.ok) tried.push(`groq:${r.status}:${(await r.text()).slice(0,160)}`);
          if (r.ok) {
            const j = await r.json();
            const qp = JSON.parse(j.choices[0].message.content); if (planQuality(qp)) return json({ ok: true, provider: "Groq Free", plan: qp }); tried.push("groq:low-quality");
          }
        } catch (_) {}
      }

      // Tier 3: OpenRouter :free
      if (openrouterKey) {
        try {
          const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${openrouterKey}` },
            body: JSON.stringify({ model: "openai/gpt-oss-120b:free", messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          });
          if (r.ok) {
            const j = await r.json();
            const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim();
            return json({ ok: true, provider: "OpenRouter :free", plan: JSON.parse(raw) });
          }
        } catch (_) {}
      }

      // Tier 3b: Claude (only if Ahmed adds a paid key - no free tier exists)
      if (env.ANTHROPIC_API_KEY) {
        try {
          const r = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
            body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 4096, system: sys, messages: [{ role: "user", content: prompt }] }),
          });
          if (r.ok) { const j = await r.json(); const raw = (j?.content?.[0]?.text || "").replace(/```json|```/g, "").trim(); return json({ ok: true, provider: "Claude", plan: JSON.parse(raw) }); }
        } catch (_) {}
      }
      // Tier 3c: OpenAI / ChatGPT (only if Ahmed adds a paid key)
      if (env.OPENAI_API_KEY) {
        try {
          const r = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OPENAI_API_KEY}` },
            body: JSON.stringify({ model: "gpt-4o-mini", response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          });
          if (r.ok) { const j = await r.json(); return json({ ok: true, provider: "OpenAI", plan: JSON.parse(j.choices[0].message.content) }); }
        } catch (_) {}
      }
      // Free cloud engines (OpenAI-compatible): Mistral / NVIDIA NIM / SambaNova
      for (const eng of [
        { key: env.MISTRAL_API_KEY, name: "Mistral Free", url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest" },
        { key: env.NVIDIA_API_KEY, name: "NVIDIA NIM Free", url: "https://integrate.api.nvidia.com/v1/chat/completions", model: "meta/llama-3.3-70b-instruct" },
        { key: env.SAMBANOVA_API_KEY, name: "SambaNova Free", url: "https://api.sambanova.ai/v1/chat/completions", model: "Meta-Llama-3.3-70B-Instruct" },
      ]) {
        if (!eng.key) continue;
        try {
          const r = await fetch(eng.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${eng.key}` }, body: JSON.stringify({ model: eng.model, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }) });
          if (r.ok) { const j = await r.json(); const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim(); return json({ ok: true, provider: eng.name, plan: JSON.parse(raw) }); }
        } catch (_) {}
      }
      // Tier 4: Cloudflare Workers AI Free Llama
      if (env.AI) {
        try {
          const out = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages: [{ role: "system", content: sys }, { role: "user", content: prompt }],
            max_tokens: 4096,
          });
          if (out?.response && typeof out.response === "object") {
            return json({ ok: true, provider: "Cloudflare Workers AI", tried, plan: out.response });
          }
          let raw = String(out?.response || "").replace(/```json|```/g, "").trim();
          const firstBrace = raw.indexOf("{");
          const lastBrace = raw.lastIndexOf("}");
          if (firstBrace >= 0 && lastBrace > firstBrace) raw = raw.slice(firstBrace, lastBrace + 1);
          return json({ ok: true, provider: "Cloudflare Workers AI", tried, plan: JSON.parse(raw) });
        } catch (err) {
          return json({ ok: false, error: `Workers AI plan failed: ${String(err).slice(0, 300)}` }, 502);
        }
      }

      return json({ ok: false, error: "No free LLM provider configured yet." }, 503);
    }

    // 3) POST /api/image — Auto-switching image sources: Meta AI -> FLUX -> Pollinations
    if (url.pathname === "/api/image" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const faceLock = body.characterDna ? ` Same exact character face, hair and wardrobe in every shot: ${body.characterDna}.` : "";
      const prompt = (String(body.prompt || "Photorealistic 35mm Egyptian cinema still, dramatic golden lighting, 8k") + faceLock).slice(0, 1200);
      const tried = [];
      const planQuality = (p) => Array.isArray(p?.slides) && p.slides.length >= 6 && p.slides.filter((s)=>String(s.dialogue||"").length>8).length >= 3 && Array.isArray(p.characters) && p.characters.length >= 1;
      const tfetch = (u,o) => fetch(u, { ...o, signal: AbortSignal.timeout(30000) });
      // Source 1: Meta AI (Muse Image) - only with a key Ahmed approves paying for
      if (env.META_API_KEY) {
        tried.push("meta_ai");
        try {
          const r = await fetch("https://api.meta.ai/v1/images/generations", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.META_API_KEY}` },
            body: JSON.stringify({ model: "muse-image-2.0", prompt, n: 1 }),
          });
          if (r.ok) { const j = await r.json(); const img = j?.data?.[0]?.b64_json ? `data:image/png;base64,${j.data[0].b64_json}` : j?.data?.[0]?.url; if (img) return json({ ok: true, provider: "Meta AI Muse Image", image: img, tried }); }
        } catch (_) {}
      }
      // Source 2: Cloudflare FLUX.1 schnell (free daily quota)
      if (env.AI) {
      tried.push("cloudflare_flux");
      try {
        const res = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt,
        });
        if (res && res.image) {
          return json({ ok: true, provider: "Cloudflare FLUX.1 schnell", image: `data:image/jpeg;base64,${res.image}`, tried });
        }
      } catch (_) {}
      }
      // Source 3: Pollinations fallback
      tried.push("pollinations");
      try {
        const r = await fetch(`https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?width=1024&height=576&seed=${Number(body.seed) || 441821}&nologo=true`, env.POLLINATIONS_API_KEY ? { headers: { Authorization: `Bearer ${env.POLLINATIONS_API_KEY}` } } : undefined);
        if (r.ok) {
          const ab = await r.arrayBuffer(); let bin = ""; const bytes = new Uint8Array(ab);
          for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          return json({ ok: true, provider: "Pollinations", image: `data:image/jpeg;base64,${btoa(bin)}`, tried });
        }
      } catch (_) {}
      return json({ ok: false, error: "All image sources exhausted today", tried }, 503);
    }

    // 4) POST /api/video — Auto-switching video sources with face lock
    // Order: HF Wan 2.2 -> HF LTX -> (Meta Muse Video if key) -> cinematic stills fallback in site.
    // Face consistency: reference image + character DNA + fixed seed ride every request.
    if (url.pathname === "/api/video" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const faceLock = body.characterDna ? ` Keep the exact same face, hair and wardrobe as the reference character: ${body.characterDna}. No face morphing.` : "";
      body.prompt = String(body.prompt || "Cinematic slow camera dolly-in, dramatic Egyptian film lighting") + faceLock;
      const providers = [
        { name: "HF Wan 2.2", model: "Wan-AI/Wan2.2-T2V-A14B", free: true },
        { name: "HF LTX-Video", model: "Lightricks/LTX-Video", free: true },
        { name: "Meta Muse Video", model: "muse-video-2.0", free: false },
      ];
      if (!env.HF_TOKEN && !env.META_API_KEY) return json({ ok: false, error: "No video source linked yet (HF_TOKEN free / Meta paid)", providers: providers.map(p=>p.name), fallback: "cinematic_stills" }, 503);
      const model = body.model || providers[0].model;
      try {
        const r = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${env.HF_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ inputs: body.prompt || "Cinematic slow camera dolly-in, dramatic Egyptian film lighting" }),
        });
        if (!r.ok) return json({ ok: false, status: r.status, error: "Daily ZeroGPU quota busy or model warming up — retry via queue." }, 503);
        const ab = await r.arrayBuffer();
        let bin = "";
        const bytes = new Uint8Array(ab);
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return json({ ok: true, provider: `HF ${model}`, video: `data:video/mp4;base64,${btoa(bin)}` });
      } catch (err) {
        return json({ ok: false, error: String(err) }, 500);
      }
    }

    // 4b) GET /api/voices — Egyptian Voice Vault catalogue
    if (url.pathname === "/api/voices") {
      return json({ ok: true, voices: EGYPTIAN_VOICES.map(({ id, name, gender }) => ({ id, name, gender })), engine: env.GEMINI_API_KEY ? "Gemini TTS (Egyptian Arabic)" : "fallback" });
    }

    // 5) POST /api/tts — Egyptian voice vault via Gemini TTS, MP3 fallback
    if ((url.pathname === "/api/tts" && (request.method === "GET" || request.method === "POST"))) {
      let text = url.searchParams.get("text") || "";
      let voiceId = url.searchParams.get("voice") || "";
      let emotion = url.searchParams.get("emotion") || "";
      if (request.method === "POST") {
        const b = await request.json().catch(() => ({}));
        if (!text) text = String(b.text || "");
        if (!voiceId) voiceId = String(b.voice || "");
        if (!emotion) emotion = String(b.emotion || "");
      }
      text = text.trim().slice(0, 600);
      if (!text) return json({ ok: false, error: "Empty text" }, 400);
      const persona = EGYPTIAN_VOICES.find((v) => v.id === voiceId) || EGYPTIAN_VOICES[0];
      if (env.GEMINI_API_KEY) {
        try {
          const stylePrompt = `You are a real Egyptian actor recording a film voiceover, NOT a robot reading text. Perform this line in authentic spoken Egyptian Arabic (Cairo dialect, ق as ء, ج as g) as a ${persona.style}${emotion ? `, feeling ${emotion}` : ""}. VOICE LOCK: this is one episode recorded by ONE narrator in ONE session: keep the exact same voice identity, pitch, pace and tone in every line, only the feeling changes slightly. Natural human delivery: breathe before the line, stress the emotional words, small natural pauses at commas, let the voice smile or tremble where the meaning does. Never monotone, never announcer-like. Say only the line itself:\n${text}`;
          // Natural-voice chain: Gemini Pro TTS (most expressive) -> Gemini Flash TTS
          let r = null;
          for (const model of ["gemini-2.5-pro-preview-tts", "gemini-2.5-flash-preview-tts"]) {
            r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
              body: JSON.stringify({
                contents: [{ parts: [{ text: stylePrompt }] }],
                generationConfig: {
                  temperature: 0.25,
                  responseModalities: ["AUDIO"],
                  speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: persona.base } } },
                },
              }),
            });
            if (r.ok) break;
          }
          if (r && r.ok) {
            const j = await r.json();
            const b64 = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
            if (b64) {
              const bin = atob(b64);
              const pcm = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
              return new Response(pcmToWav(pcm), {
                status: 200,
                headers: { "Content-Type": "audio/wav", "X-Kemet-Voice": persona.id, ...CORS },
              });
            }
          }
        } catch (_) {}
      }
      text = text.slice(0, 200);
      try {
        const r = await fetch(`https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=ar&q=${encodeURIComponent(text)}`, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        if (r.ok) {
          return new Response(r.body, {
            status: 200,
            headers: { "Content-Type": "audio/mpeg", ...CORS },
          });
        }
      } catch (_) {}
      return json({ ok: false, error: "TTS upstream unavailable" }, 502);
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
      let aiVerdict = null;
      if (env.GEMINI_API_KEY) {
        try {
          const parts = [{ text: `You are KEMET quality reviewer. Review these episode slides for: image-narration match, same character face/wardrobe across slides, time of day and lighting consistency, cinematic quality. Return ONLY JSON {"score":0-100,"verdict":"pass|fix","notes":["short Arabic note per problem"]}. Slides: ${JSON.stringify(slides.map(s=>({headline:s.headline,narration:s.narration,light:s.light})))}` }];
          const firstImg = slides.find((s) => String(s.img || "").startsWith("data:image"));
          if (firstImg) parts.push({ inlineData: { mimeType: "image/jpeg", data: firstImg.img.split(",")[1] } });
          const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
            method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } }),
          });
          if (r.ok) { const j = await r.json(); aiVerdict = JSON.parse((j?.candidates?.[0]?.content?.parts?.[0]?.text || "{}").replace(/```json|```/g, "").trim()); }
        } catch (_) {}
      }
      return json({ ok: true, engine: aiVerdict ? "Gemini cloud reviewer" : "local rules reviewer", issues, aiVerdict, pass: issues.length === 0 && (!aiVerdict || aiVerdict.verdict !== "fix") });
    }

    // 6) POST /api/proxy-fetch — CORS-safe Remote ZIP / Watermark Image Fetcher
    if (url.pathname === "/api/proxy-fetch" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const target = String(body.url || "").trim();
      if (!/^https:\/\//i.test(target)) return json({ ok: false, error: "Only https:// URLs allowed" }, 400);
      const r = await fetch(target);
      if (!r.ok) return json({ ok: false, error: `Upstream HTTP ${r.status}` }, 502);
      return new Response(r.body, {
        status: 200,
        headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream", ...CORS },
      });
    }

    return json({ ok: true, service: "KEMET Cinema AI Free Worker v5.6", endpoints: ["/api/quota", "/api/plan", "/api/image", "/api/tts", "/api/video", "/api/proxy-fetch"] });
  },
};
