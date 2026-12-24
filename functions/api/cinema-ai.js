/* Cloudflare Pages Function: POST /api/cinema-ai
 * «كميت — KEMET Cinema AI v2.0 PRO» Director, Master Prompt Engine, Location Bible, Multi-Season & Vision DNA
 * Powered by Cloudflare Workers AI (FREE tier 10,000 Neurons/day: Llama-3.3-70B + Llama-3.2-11B Vision)
 * Modes:
 *   1. auto_series_from_prompt : Single prompt -> Complete Egyptian TV Series JSON (Cast, 40 Voice IDs, Locked Locations Bible, Outfits + Accessories, 8 Shot Framings, 6 Dynamic Lights, 3 VFX Modes!)
 *   2. generate_episode        : Generates next episode OR next Season (Part 2, 3...) keeping 100% locked Cast, Voices & Locations!
 *   3. prompt_architect        : Builds Master Cinema Prompts (Image, Wardrobe+Accessory Swap, Location, Video AI)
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

async function runTextAI(env, messages, maxTokens = 2600, temperature = 0.45) {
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
    const prompt = String(body.prompt || "").trim().slice(0, 3500);

    /* 1. AUTO-SERIES FROM SINGLE PROMPT (Fills ALL v2.0 PRO Studio Fields Automatically!) */
    if (mode === "auto_series_from_prompt") {
      if (!prompt) return jsonRes({ ok: false, error: "اكتب فكرة أو برومبت المسلسل أولًا." }, 400);
      const sys = `You are «المخرج الآلي — KEMET Cinema AI v2.0 PRO», an elite Egyptian TV Series Showrunner, Cinematographer, Location Scout, and Prompt Engineer.
From the user's single prompt, automatically build an ENTIRE ready-to-produce Egyptian TV series episode in STRICT valid JSON:
- Valid directorPreset IDs: "ramadan_shaabi", "saidi_epic", "police_thriller", "egypt_horror", "family_comedy", "nile_romance", "pharaonic_hist", "action_chase", "sitcom_fast", "scifi_cairo", "docu_cinema", "reels_vertical".
- Valid colorLut IDs: "teal_orange", "saidi_warm", "horror_cold", "noir_bw", "neon_night", "pharaonic_gold", "retro_90s", "dark_cinema".
- Valid weatherVfx IDs: "none", "rain", "storm_lightning", "fire_sparks", "fog_smoke", "sandstorm", "dust_motes", "lens_flare", "film_grain", "action_shake".
- Valid dynamicLight IDs: "none", "police_strobe", "fire_flicker", "lightning_flash", "golden_sunset", "neon_pulse".
- Valid shotType IDs: "close_up", "two_shot", "ots", "split_phone", "establishing_wide", "dutch_angle", "pov", "flashback".
- Valid vfxMode IDs: "auto_ai", "pre_prompt", "manual".
- Valid musicMood IDs: "drama_tense", "saidi_oud", "sad_ney", "action_drums", "comedy_playful", "horror_drone", "romance_strings", "shaabi_beat".
- Valid sfxCue IDs: "none", "dramatic_boom", "door_slam", "gunshot", "police_siren", "thunder_clap", "heartbeat", "phone_ring", "car_screech", "slap_hit", "crowd_gasp", "comedy_boing", "hospital_beep".
- Valid male voiceIds (M01–M20): M01 (قاهري), M02 (كبير الصعيد), M03 (شاب صعيدي), M04 (شقي/بلطجي), M05 (معلم حارة), M06 (ريفي), M07 (ظابط شرطة), M08 (جد حكيم), M09 (كوميدي), M10 (شرير أنيق), M11 (دكتور), M12 (صبي قهوة شقي), M13 (إسكندراني), M14 (بورسعيدي), M15 (بدوي), M16 (الراوي), M17 (محامي), M18 (سائق شعبي), M19 (شيخ وقور), M20 (طفل).
- Valid female voiceIds (F01–F20): F01 (قاهرية), F02 (أم حنونة), F03 (صعيدية قوية), F04 (بنت صعيدية), F05 (فلاحة ريفية), F06 (معلمة شعبية حادة), F07 (شقية جريئة), F08 (سيدة شريرة), F09 (جدة حكيمة), F10 (كوميدية), F11 (محامية/طبيبة), F12 (بنت ريفية), F13 (إسكندرانية), F14 (عرافة رعب), F15 (مذيعة), F16 (ممرضة), F17 (بدوية), F18 (راوية), F19 (جارة حارة), F20 (طفلة).

Write authentic Egyptian Arabic dialogue tailored to EACH character's dialect!
Include 3 to 4 distinct characters, 2 to 3 LOCKED filming locations (Location Bible!), and 4 cinematic scenes with alternating Shot/Reverse-Shot / Two-Shot / OTS / Split-Phone dialogue, per-scene outfit & accessory changes!

Return ONLY valid JSON:
{
  "seriesTitle": "عنوان المسلسل بالعربي",
  "tagline": "جملة تشويقية قصيرة للبرومو",
  "genre": "دراما صعيدية / شعبي / بوليسي / كوميدي",
  "directorPreset": "saidi_epic",
  "colorLut": "saidi_warm",
  "aspectRatio": "16:9",
  "musicMood": "saidi_oud",
  "seasonNumber": 1,
  "episodeNumber": 1,
  "episodeTitle": "الحلقة الأولى: ...",
  "locations": [
    {
      "id": "loc1",
      "nameAr": "اسم اللوكيشن بالعربي",
      "timeAr": "وقت الغروب الذهبي",
      "moodAr": "دراما سينمائية فخمة",
      "locked": true,
      "promptEn": "Photorealistic 35mm cinematic establishing shot of ..., ultra detailed Egyptian architecture, dramatic lighting, no people, 8k",
      "seed": 771201
    }
  ],
  "characters": [
    {
      "id": "c1",
      "name": "اسم الشخصية بالعربي",
      "role": "البطل / الشرير / ...",
      "gender": "male",
      "dialect": "صعيدي / قاهري / شعبي / ريفي",
      "voiceId": "M03",
      "age": "32",
      "defaultOutfit": "وصف اللبس الأساسي بالعربي",
      "defaultOutfitEn": "Exact English outfit description for FLUX",
      "visualDnaEn": "Photorealistic cinematic portrait of a 32-year-old Egyptian man, exact facial features, hair, beard, skin tone, dramatic cinema lighting, 8k",
      "seed": 482911
    }
  ],
  "scenes": [
    {
      "id": "s1",
      "title": "المشهد ١: عنوان المشهد",
      "locationId": "loc1",
      "location": "اسم اللوكيشن بالعربي",
      "timeOfDay": "وقت الغروب الذهبي",
      "cameraMove": "slow_zoom_in",
      "shotType": "establishing_wide",
      "vfxMode": "pre_prompt",
      "weatherVfx": "dust_motes",
      "dynamicLight": "golden_sunset",
      "colorLut": "saidi_warm",
      "musicMood": "saidi_oud",
      "sfxCue": "dramatic_boom",
      "outfitOverrides": { "c1": "جلباب صعيدي أسود وشال" },
      "outfitOverridesEn": { "c1": "wearing dark Upper Egyptian galabeya and wool shawl" },
      "accessoryOverrides": { "c1": "عصا صعيدي وشال على الكتف" },
      "accessoryOverridesEn": { "c1": "holding wooden Upper Egyptian cane" },
      "imagePromptEn": "Cinematic 35mm film still ...",
      "videoPromptEn": "Slow dolly-in cinematic camera, Egyptian actor speaking intensely, 24fps film look",
      "dialogue": [
        { "charId": "c1", "lineAr": "حوار مصري أصيل بلهجة الشخصية", "emotion": "غاضب", "acousticEnv": "normal" },
        { "charId": "c2", "lineAr": "رد الشخصية الثانية بتفاعل درامي", "emotion": "متحدي", "acousticEnv": "normal" }
      ]
    }
  ]
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: prompt }], 2900, 0.45);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data || !Array.isArray(data.characters)) {
        return jsonRes({ ok: false, fallback: true, error: ai.error || "parse" }, 200);
      }
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud-v2", model: ai.model, data });
    }

    /* 2. GENERATE NEXT EPISODE OR NEXT SEASON (PART 2, 3...) KEEPING LOCKED CAST & LOCATIONS! */
    if (mode === "generate_episode" || mode === "generate_season") {
      const cast = Array.isArray(body.characters) ? body.characters : [];
      const locs = Array.isArray(body.locations) ? body.locations : [];
      const seasonNum = Number(body.seasonNumber || 1);
      const epNum = Number(body.episodeNumber || (mode === "generate_season" ? 1 : 2));
      const seriesTitle = String(body.seriesTitle || "مسلسل كميت").slice(0, 120);
      const sys = `You are the showrunner for Egyptian TV series "${seriesTitle}" (Season ${seasonNum}, Episode ${epNum}).
LOCKED CAST (DO NOT CHANGE names, IDs, or dialects — 100% continuity!):
${JSON.stringify(cast.map((c) => ({ id: c.id, name: c.name, role: c.role, dialect: c.dialect, defaultOutfit: c.defaultOutfit })))}
LOCKED LOCATIONS (Reuse these locationIds where appropriate, or add 1 new dramatic place):
${JSON.stringify(locs.map((l) => ({ id: l.id, nameAr: l.nameAr, locked: l.locked })))}
${mode === "generate_season" ? `This is the PREMIERE of Season ${seasonNum} (الجزء ${seasonNum})! Introduce a thrilling new arc and fresh outfits/accessories while keeping the EXACT same characters and main locked locations.` : `Write Episode ${epNum} with escalating dramatic tension, alternating Egyptian dialogue, fresh outfits/accessories, varied shotTypes (close_up/two_shot/ots/split_phone), and dynamicLight!`}
Return ONLY valid JSON:
{
  "seasonNumber": ${seasonNum},
  "episodeNumber": ${epNum},
  "episodeTitle": "الموسم ${seasonNum} · الحلقة ${epNum}: ...",
  "recapAr": "في الأحداث السابقة...",
  "teaserAr": "في الحلقة القادمة...",
  "scenes": [
    {
      "id": "s${seasonNum}_ep${epNum}_1",
      "title": "المشهد ١: ...",
      "locationId": "${locs[0]?.id || "loc1"}",
      "location": "${locs[0]?.nameAr || "المكان الرئيسي"}",
      "timeOfDay": "ليلاً",
      "cameraMove": "slow_zoom_in",
      "shotType": "close_up",
      "vfxMode": "auto_ai",
      "weatherVfx": "none",
      "dynamicLight": "none",
      "colorLut": "teal_orange",
      "musicMood": "drama_tense",
      "sfxCue": "dramatic_boom",
      "outfitOverrides": {},
      "outfitOverridesEn": {},
      "accessoryOverrides": {},
      "accessoryOverridesEn": {},
      "imagePromptEn": "Detailed 35mm cinematic frame prompt in English",
      "videoPromptEn": "Detailed image-to-video motion & camera prompt in English",
      "dialogue": [
        { "charId": "${cast[0]?.id || "c1"}", "lineAr": "حوار مصري", "emotion": "متوتر", "acousticEnv": "normal" }
      ]
    }
  ]
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: prompt || `اكتب أحداث الموسم ${seasonNum} الحلقة ${epNum} بتصاعد درامي قوي` }], 2300, 0.5);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data || !Array.isArray(data.scenes)) return jsonRes({ ok: false, fallback: true }, 200);
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud-v2", model: ai.model, data });
    }

    /* 3. MASTER CINEMA PROMPT ARCHITECT */
    if (mode === "prompt_architect") {
      const charDna = String(body.visualDnaEn || "").slice(0, 600);
      const outfit = String(body.outfit || "").slice(0, 300);
      const location = String(body.location || "").slice(0, 300);
      const style = String(body.style || "Egyptian Ramadan Cinema 35mm").slice(0, 120);
      const sys = `You are a Master Cinema Prompt Engineer for FLUX.2, Vidu Q4, Dreamina Seedance, Kling, LTX-Video, and Wan 2.2.
Return ONLY valid JSON:
{
  "image_prompt_en": "Photorealistic 35mm film still prompt preserving exact Character DNA + new outfit + locked location + lighting + lens 85mm f/1.4",
  "wardrobe_swap_prompt_en": "Keep the exact same face, age, hair, and identity from reference image 0, change ONLY clothing and accessories to [new outfit], set inside [location], photorealistic cinema lighting",
  "video_motion_prompt_en": "Cinematic camera movement, actor micro-expressions, blinking, natural speaking gesture, 24fps film grain, zero face distortion",
  "negative_prompt_en": "cartoon, anime, face morphing, deformed hands, blurry, watermark, text",
  "director_notes_ar": "نصائح إخراجية وزاوية الكاميرا والإضاءة واللوكيشن بالمصري لهذا المشهد"
}`;
      const ai = await runTextAI(env, [{ role: "system", content: sys }, { role: "user", content: `Scene: ${prompt}\nLocked DNA: ${charDna}\nOutfit & Accessories: ${outfit}\nLocation: ${location}\nStyle: ${style}` }], 950, 0.3);
      const data = parseJsonSafe(ai);
      if (!ai.ok || !data) return jsonRes({ ok: false, fallback: true }, 200);
      return jsonRes({ ok: true, engine: "KEMET-Cinema-Cloud-v2", model: ai.model, data });
    }

    /* 4. VISION CHARACTER DNA EXTRACTOR */
    if (mode === "vision_dna") {
      const image = String(body.image || "");
      if (!image) return jsonRes({ ok: false, error: "ارفع صورة الممثل الأول." }, 400);
      const sys = `You are a Film Casting Continuity Director. Describe the person's permanent facial identity (gender, approximate age, face shape, skin tone, eye shape, eyebrows, nose, hair style/color, beard/mustache/hijab if any, build) in precise English so FLUX.2 / Vidu / Wan keeps the EXACT same face in every scene, outfit, and location. DO NOT mention temporary background!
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
