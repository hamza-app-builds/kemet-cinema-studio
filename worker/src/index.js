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

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    // 1) GET /api/quota — Honest daily limits & active free engines
    if (url.pathname === "/api/quota") {
      return json({
        ok: true,
        date: new Date().toISOString().slice(0, 10),
        providers: {
          gemini: { configured: !!env.GEMINI_API_KEY, limit: 500 },
          groq: { configured: !!env.GROQ_API_KEY, limit: 1000 },
          openrouter: { configured: !!env.OPENROUTER_API_KEY, limit: 50 },
          workers_ai_flux: { configured: !!env.AI, limit: 173, unit: "images/day (10,000 neurons)" },
          hf_video: { configured: !!env.HF_TOKEN, limit: 5, unit: "ZeroGPU clips/day" },
        },
      });
    }

    // 2) POST /api/plan — 4-Tier Free LLM Failover Chain with JSON Validation
    if (url.pathname === "/api/plan" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || "").trim();
      if (!prompt) return json({ ok: false, error: "Empty prompt" }, 400);

      const sys = `You are KEMET Egyptian Cinema AI Director. Return ONLY valid JSON (no markdown) splitting the prompt into 3-5 second shots/slides: {"series":{"title":"","genre":"","dialect":"مصري","aspect":"16:9"},"characters":[{"id":"c1","name":"","role":"","visual_dna_en":"","wardrobe":"","voice":"M01","seed":441821}],"locations":[{"id":"l1","name":"","description_en":"","time":"ليل","mood":""}],"slides":[{"headline":"","narration":"","emotion":"dramatic","camera":"zoom_in","vfx":"dust_motes","sfx":"dramatic_boom","imagePromptEn":"","motionPromptEn":""}]}`;

      // Tier 1: Gemini Free
      if (env.GEMINI_API_KEY) {
        try {
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nPROMPT:\n${prompt}` }] }], generationConfig: { responseMimeType: "application/json" } }),
          });
          if (r.ok) {
            const j = await r.json();
            const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            return json({ ok: true, provider: "Gemini Free", plan: JSON.parse(txt.replace(/```json|```/g, "").trim()) });
          }
        } catch (_) {}
      }

      // Tier 2: Groq Free
      if (env.GROQ_API_KEY) {
        try {
          const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
            body: JSON.stringify({ model: "llama-3.3-70b-versatile", response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          });
          if (r.ok) {
            const j = await r.json();
            return json({ ok: true, provider: "Groq Free", plan: JSON.parse(j.choices[0].message.content) });
          }
        } catch (_) {}
      }

      // Tier 3: OpenRouter :free
      if (env.OPENROUTER_API_KEY) {
        try {
          const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OPENROUTER_API_KEY}` },
            body: JSON.stringify({ model: "meta-llama/llama-3.3-70b-instruct:free", messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          });
          if (r.ok) {
            const j = await r.json();
            const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim();
            return json({ ok: true, provider: "OpenRouter :free", plan: JSON.parse(raw) });
          }
        } catch (_) {}
      }

      // Tier 4: Cloudflare Workers AI Free Llama
      if (env.AI) {
        try {
          const out = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
            messages: [{ role: "system", content: sys }, { role: "user", content: prompt }],
          });
          const raw = String(out?.response || "").replace(/```json|```/g, "").trim();
          return json({ ok: true, provider: "Cloudflare Workers AI", plan: JSON.parse(raw) });
        } catch (_) {}
      }

      return json({ ok: false, error: "No free LLM provider configured yet." }, 503);
    }

    // 3) POST /api/image — Cloudflare Workers AI FLUX.1 schnell (~173 free images/day!)
    if (url.pathname === "/api/image" && request.method === "POST") {
      if (!env.AI) return json({ ok: false, error: "Bind Workers AI (`env.AI`) in wrangler.toml" }, 503);
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || "Photorealistic 35mm Egyptian cinema still, dramatic golden lighting, 8k").slice(0, 1200);
      try {
        const res = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt,
          num_steps: 4,
        });
        if (res && res.image) {
          return json({ ok: true, provider: "Cloudflare FLUX.1 schnell", image: `data:image/jpeg;base64,${res.image}` });
        }
      } catch (err) {
        return json({ ok: false, error: String(err) }, 500);
      }
      return json({ ok: false, error: "Image generation failed" }, 500);
    }

    // 4) POST /api/video — Hugging Face ZeroGPU Inference / Space Bridge
    if (url.pathname === "/api/video" && request.method === "POST") {
      if (!env.HF_TOKEN) return json({ ok: false, error: "Add free HF_TOKEN secret for ZeroGPU Wan 2.2 / LTX video" }, 503);
      const body = await request.json().catch(() => ({}));
      const model = body.model || "Lightricks/LTX-Video";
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

    // 5) POST /api/tts — Real Arabic MP3 Speech Stream (routes cleanly into WebAudio & MP4 export!)
    if ((url.pathname === "/api/tts" && (request.method === "GET" || request.method === "POST"))) {
      let text = url.searchParams.get("text") || "";
      if (!text && request.method === "POST") {
        const b = await request.json().catch(() => ({}));
        text = String(b.text || "");
      }
      text = text.trim().slice(0, 200);
      if (!text) return json({ ok: false, error: "Empty text" }, 400);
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
