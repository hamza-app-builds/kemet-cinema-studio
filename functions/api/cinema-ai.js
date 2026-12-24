/* Cloudflare Pages Function: POST /api/cinema-ai
 * «كميت — KEMET Cinema AI» Director, Auto-Series Architect, Prompt Builder & Character Vision DNA Engine
 * Powered by Cloudflare Workers AI (FREE tier 10,000 Neurons/day: Llama-3.3-70B + Llama-3.2-11B Vision)
 * Modes:
 *   1. auto_series_from_prompt : Single prompt -> Complete Egyptian TV Series JSON (Cast, 24 Voice IDs, Locked Visual DNA, Outfits, Scenes, Alternating Dialogue, Camera, VFX, SFX, Prompts!)
 *   2. generate_episode        : Generates next episode keeping 100% locked Cast/Voices/Visual DNA + per-scene Wardrobe changes!
 *   3. prompt_architect        : Builds master Cinema Prompts (Image, Wardrobe Swap, Lip-Sync, Video AI for Vidu/Dreamina/Kling/LTX/Wan)
 *   4. vision_dna              : Extracts locked Character Visual DNA from an uploaded actor portrait photo
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CORS },
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

async function runTextAI(env, messages, maxTokens = 2200, temperature = 0.45) {
  if (!env || !env.AI) return { ok: false, error: "AI binding unavailable" };
  const models = [
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/meta/llama-3.1-8b-instruct",
  ];
  for (const model of models) {
    try {
      const res = await env.AI.run(model, { messages, max_tokens: maxTokens, temperature });
      const raw = res && (res.response ?? res.result?.response ?? (res.choices && res.choices[0]?.message?.content));
      if (raw && typeof raw === "object") return { ok: true, text: JSON.stringify(raw), parsed: raw, model };
      if (typeof raw === "string" && raw.trim()) return { ok: true, text: raw.trim(), parsed: null, model };
    } catch (_) {}
  }
  return { ok: false, error: "AI generation failed" };
}

async function runVisionAI(env, sys, prompt, imageDataUri) {
  if (!env || !env.AI) return { ok: false, error: "Vision AI unavailable" };
  const model = "@cf/meta/llama-3.2-11b-vision-instruct";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await env.AI.run(model, {
        messages: [{ role: "system", content: sys }, { role: "user", content: prompt }],
        image: imageDataUri,
        max_tokens: 700,
        temperature: 0.25,
      });
      const raw = res && (res.response ?? res.result?.response ?? res.description);
      if (raw && typeof raw === "object") return { ok: true, text: JSON.stringify(raw), parsed: raw, model };
      if (typeof raw === "string" && raw.trim()) return { ok: true, text: raw.trim(), parsed: null, model };
    } catch (err) {
      if (attempt === 0 && /agree|license|terms/i.test(String(err?.message || err))) {
        try { await env.AI.run(model, { prompt: "agree" }); continue; } catch (_) {}
      }
      break;
    }
  }
  return { ok: false, error: "Vision AI failed" };
}

function parseJsonSafe(aiRes) {
  if (aiRes && aiRes.parsed && typeof aiRes.parsed === "object") return aiRes.parsed;
  const txt = String((aiRes && aiRes.text) || "").trim();
  const cleaned = txt.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  try { return JSON.parse(cleaned); } catch (_) {}
  const s = cleaned.indexOf("{");
  const e = cleaned.lastIndexOf("}");
  if (s >= 0 && e > s) {
    try { return JSON.parse(cleaned.slice(s, e + 1)); } catch (_) {}
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const mode = String(body.mode || "auto_series_from_prompt").trim();
    const prompt = String(body.prompt || "").trim().slice(0, 3000);

    /* 1. AUTO-SERIES FROM SINGLE PROMPT (Fills ALL App Fields Automatically!) */
    if (mode === "auto_series_from_prompt") {
      if (!prompt) return jsonRes({ ok: false, error: "اكتب فكرة أو برومبت المسلسل أولًا." }, 400);
      const sys = `You are «المخرج الآلي — KEMET Cinema AI», an elite Egyptian TV Series Showrunner, Cinematographer, and Prompt Engineer.
From the user's single prompt, automatically build an ENTIRE ready-to-produce Egyptian TV series episode in STRICT valid JSON, populating every field of the studio:
- Valid directorPreset IDs: "ramadan_shaabi", "saidi_epic", "police_thriller", "egypt_horror", "family_comedy", "nile_romance", "pharaonic_hist", "action_chase", "sitcom_fast", "scifi_cairo", "docu_cinema", "reels_vertical".
- Valid colorLut IDs: "teal_orange", "saidi_warm", "horror_cold", "noir_bw", "neon_night", "pharaonic_gold", "retro_90s", "dark_cinema".
- Valid weatherVfx IDs: "none", "rain", "storm_lightning", "fire_sparks", "fog_smoke", "sandstorm", "dust_motes", "lens_flare", "film_grain", "action_shake".
- Valid musicMood IDs: "drama_tense", "saidi_oud", "sad_ney", "action_drums", "comedy_playful", "horror_drone", "romance_strings", "shaabi_beat".
- Valid sfxCue IDs: "none", "dramatic_boom", "door_slam", "gunshot", "police_siren", "thunder_clap", "heartbeat", "phone_ring", "car_screech", "cairo_street", "crowd_gasp", "comedy_boing".
- Valid male voiceIds: M01 (شاب مدينة), M02 (كبير الصعيد), M03 (شاب صعيدي), M04 (شقي/بلطجي/مسجل), M05 (معلم حارة), M06 (ريفي طيب), M07 (ظابط شرطة), M08 (جد حكيم), M09 (كوميدي), M10 (شرير أنيق), M11 (دكتور/مثقف).
- Valid female voiceIds: F01 (شابة مدينة), F02 (أم حنونة), F03 (صعيدية قوية), F04 (بنت صعيدية), F05 (فلاحة ريفية), F06 (معلمة شعبية حادة), F07 (شقية جريئة), F08 (سيدة مجتمع شريرة), F09 (جدة حكيمة), F10 (كوميدية), F11 (طبيبة/محامية).

Write authentic Egyptian Arabic dialogue tailored to EACH character's dialect (صعيدي / ريفي / شعبي شوارعي / قاهري)!
Include 3 to 4 distinct characters and 4 cinematic scenes with alternating Shot/Reverse-Shot dialogue lines where characters speak and reply to each other, plus per-scene outfit changes!

Return ONLY valid JSON with exact structure:
{
  "seriesTitle": "عنوان المسلسل بالعربي",
  "tagline": "جملة تشويقية قصيرة للبرومو",
  "genre": "دراما صعيدية / تشويق / شعبي / كوميدي",
  "directorPreset": "saidi_epic",
  "colorLut": "saidi_warm",
  "aspectRatio": "16:9",
  "musicMood": "saidi_oud",
  "episodeNumber": 1,
  "episodeTitle": "الحلقة الأولى: ...",
  "characters": [
    {
      "id": "c1",
      "name": "اسم الشخصية بالعربي",
      "role": "البطل / الشرير / الأم / ...",
      "gender": "male",
      "dialect": "صعيدي / قاهري / شعبي / ريفي",
      "voiceId": "M03",
      "age": "32",
      "defaultOutfit": "وصف اللبس الأساسي بالعربي",
      "defaultOutfitEn": "Exact English outfit description for FLUX",
      "visualDnaEn": "Photorealistic cinematic portrait of a 32-year-old Egyptian man, exact facial features, hair, beard, skin tone, dramatic cinema lighting, 8k, sharp focus",
      "seed": 482911
    }
  ],
  "scenes": [
    {
      "id": "s1",
      "title": "المشهد ١: عنوان المشهد",
      "location": "المكان بالعربي",
      "timeOfDay": "ليلاً / نهاراً / وقت الغروب",
      "cameraMove": "slow_zoom_in",
      "shotType": "close_up",
      "weatherVfx": "dust_motes",
      "colorLut": "saidi_warm",
      "musicMood": "saidi_oud",
      "sfxCue": "dramatic_boom",
      "outfitOverrides": { "c1": "جلباب صعيدي أسود وشال", "c2": "بدلة رسمية كحلي" },
      "outfitOverridesEn": { "c1": "wearing dark Upper Egyptian galabeya and wool shawl", "c2": "wearing tailored navy suit" },
      "imagePromptEn": "Cinematic 35mm film still in Upper Egypt courtyard at sunset, dramatic lighting, ultra realistic",
      "videoPromptEn": "Slow dolly-in cinematic camera, Egyptian actor speaking intensely with subtle eyebrow and head movement, realistic lighting, 24fps film look",
      "dialogue": [
        { "charId": "c1", "lineAr": "جملة حوار مصرية أصيلة بلهجة الشخصية", "emotion": "غاضب / هادئ / متوتر / ساخر", "acousticEnv": "normal" },
        { "charId": "c2", "lineAr": "رد الشخصية الثانية بتفاعل درامي قوي", "emotion": "متحدي", "acousticEnv": "normal" }
      ]
    }
  ]
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: prompt }], 2500, 0.45);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data || !Array.isArray(data.characters)) {
        return jsonRes({ ok: false, fallback: true, error: ai.error || "parse" }, 200);
      }
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud", model: ai.model, data });
    }

    /* 2. GENERATE NEXT EPISODE USING LOCKED CHARACTER BIBLE */
    if (mode === "generate_episode") {
      const cast = Array.isArray(body.characters) ? body.characters : [];
      const epNum = Number(body.episodeNumber || 2);
      const seriesTitle = String(body.seriesTitle || "مسلسل كميت").slice(0, 120);
      const sys = `You are the showrunner for Egyptian TV series "${seriesTitle}".
LOCKED CAST (DO NOT CHANGE names, IDs, or dialects — keep 100% continuity!):
${JSON.stringify(cast.map((c) => ({ id: c.id, name: c.name, role: c.role, dialect: c.dialect, defaultOutfit: c.defaultOutfit })))}
Write Episode ${epNum} with 4 exciting scenes, alternating Egyptian dialogue, AND fresh scene-appropriate outfitOverrides for the characters!
Return ONLY valid JSON:
{
  "episodeNumber": ${epNum},
  "episodeTitle": "الحلقة ${epNum}: ...",
  "recapAr": "في الحلقة السابقة...",
  "teaserAr": "في الحلقة القادمة...",
  "scenes": [
    {
      "id": "ep${epNum}_s1",
      "title": "المشهد ١: ...",
      "location": "...",
      "timeOfDay": "ليلاً",
      "cameraMove": "slow_zoom_in",
      "shotType": "close_up",
      "weatherVfx": "none",
      "colorLut": "teal_orange",
      "musicMood": "drama_tense",
      "sfxCue": "dramatic_boom",
      "outfitOverrides": {},
      "outfitOverridesEn": {},
      "imagePromptEn": "Detailed 35mm cinematic frame prompt in English",
      "videoPromptEn": "Detailed image-to-video motion & camera prompt in English",
      "dialogue": [
        { "charId": "${cast[0]?.id || "c1"}", "lineAr": "حوار مصري", "emotion": "متوتر", "acousticEnv": "normal" }
      ]
    }
  ]
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: prompt || `اكتب أحداث الحلقة ${epNum} بتصاعد درامي مشوق` }], 2100, 0.5);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data || !Array.isArray(data.scenes)) return jsonRes({ ok: false, fallback: true }, 200);
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud", model: ai.model, data });
    }

    /* 3. MASTER CINEMA PROMPT ARCHITECT (Image + Wardrobe Swap + Video AI) */
    if (mode === "prompt_architect") {
      const charDna = String(body.visualDnaEn || "").slice(0, 600);
      const outfit = String(body.outfit || "").slice(0, 300);
      const style = String(body.style || "Egyptian Ramadan Cinema 35mm").slice(0, 120);
      const sys = `You are a Master Cinema Prompt Engineer for FLUX.2, Vidu Q4, Dreamina Seedance, Kling, LTX-Video, and Wan 2.1.
Given an Arabic scene idea, optional locked Character DNA, and target Outfit, craft ultra-precise prompts.
Return ONLY valid JSON:
{
  "image_prompt_en": "Photorealistic 35mm film still prompt preserving exact Character DNA + new outfit + Egyptian environment + lighting + lens 85mm f/1.4",
  "wardrobe_swap_prompt_en": "Keep the exact same face, age, hair, and identity from reference image 0, change ONLY clothing to [new outfit], photorealistic cinema lighting",
  "video_motion_prompt_en": "Cinematic camera movement, actor micro-expressions, blinking, natural speaking gesture, 24fps film grain, zero face distortion",
  "negative_prompt_en": "cartoon, anime, face morphing, deformed hands, blurry, watermark, text",
  "director_notes_ar": "نصائح إخراجية وزاوية الكاميرا والإضاءة بالمصري لهذا المشهد"
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: `Scene: ${prompt}\nLocked DNA: ${charDna}\nOutfit: ${outfit}\nStyle: ${style}` }], 900, 0.3);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data) return jsonRes({ ok: false, fallback: true }, 200);
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud", model: ai.model, data });
    }

    /* 4. VISION CHARACTER DNA EXTRACTOR (Locks Actor Face from Uploaded Photo!) */
    if (mode === "vision_dna") {
      const image = String(body.image || "");
      if (!image) return jsonRes({ ok: false, error: "ارفع صورة الممثل الأول." }, 400);
      const sys = `You are a Film Casting Continuity Director. Describe the person's permanent facial identity (gender, approximate age, face shape, skin tone, eye shape, eyebrows, nose, hair style/color, beard/mustache/hijab if any, build) in precise English so FLUX.2 / Vidu / Wan keeps the EXACT same face in every scene and outfit change. DO NOT mention temporary background!
Return ONLY valid JSON:
{
  "visualDnaEn": "Exact permanent facial & identity description in English (35-55 words)",
  "summaryAr": "وصف مختصر لملامح الشخصية المثبّتة بالعربي",
  "suggestedGender": "male"
}`;
      const ai = await runVisionAI(env, sys, "Extract locked Character Visual DNA for Egyptian TV series continuity.", image);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data) return jsonRes({ ok: false, fallback: true }, 200);
      return jsonRes({ ok: true, engine: "KEMET-Vision-Cloud", model: ai.model, data });
    }

    return jsonRes({ ok: false, error: "Unknown mode" }, 400);
  } catch (err) {
    return jsonRes({ ok: false, fallback: true, error: String(err?.message || err) }, 200);
  }
}
