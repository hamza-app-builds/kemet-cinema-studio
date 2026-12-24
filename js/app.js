/* =========================================================================
 * 🎬 كميت — KEMET Cinema AI Studio Controller (js/app.js)
 * 7 Integrated Egyptian AI Series Production Workspaces:
 *   1. autopilot : Single Prompt -> Full Egyptian TV Series Auto-Filler + Batch FLUX Actor Generation
 *   2. cast      : Casting Room (Character Face Lock DNA + Upload/AI Portrait + 24 Numbered Egyptian Voices M01-F12)
 *   3. wardrobe  : Smart Costume Studio (FLUX.2 Reference-Image Outfit Swapping Scene-to-Scene with SAME FACE!)
 *   4. scenes    : Multi-Episode & Alternating Dialogue Editor (Shot/Reverse-Shot + Two-Shot + Mic Dubbing)
 *   5. director  : Live Cinema Monitor + 12 Director Presets + 18 Offline Foley SFX + Direct Video Export (.webm)
 *   6. prompts   : Master Cinema Prompt Architect (Image / Wardrobe Swap / Lip-Sync / Video AI)
 *   7. cloudgpu  : Free Cloud GPU Server Connector (Kaggle 32GB / Colab) + Free Daily AI Video Sites Hub
 * ========================================================================= */
(function () {
  "use strict";

  const PROJ_KEY = "kemet_cinema_project_v1";
  const GPU_KEY = "kemet_cinema_gpu_url_v1";

  let ACTIVE_TAB = "autopilot";
  let SELECTED_SCENE_IDX = 0;
  let SELECTED_WARDROBE_CHAR = "";
  let SELECTED_WARDROBE_SCENE = 0;
  let LAST_PROMPT_PACK = null;
  let PROJECT = loadProject();

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 3500);
  }

  function defaultProject() {
    return {
      seriesTitle: "أولاد الصعيد: الثأر والدم",
      tagline: "لما السر القديم يطلع للنور، مفيش حد هيهرب من الحساب!",
      genre: "ملحمة صعيدية تشويقية",
      directorPreset: "saidi_epic",
      colorLut: "saidi_warm",
      aspectRatio: "16:9",
      musicMood: "saidi_oud",
      episodeNumber: 1,
      episodeTitle: "الحلقة الأولى: العودة إلى قنا",
      characters: [
        {
          id: "c1",
          name: "منصور الهواري",
          role: "البطل (شاب صعيدي راجع من القاهرة)",
          gender: "male",
          dialect: "صعيدي",
          voiceId: "M03",
          age: "31",
          defaultOutfit: "جلباب صعيدي أسود وشال صوف وعمة",
          defaultOutfitEn: "traditional black Upper Egyptian galabeya, wool shawl, white turban",
          visualDnaEn: "Photorealistic cinematic portrait of a 31-year-old Egyptian man from Upper Egypt, sharp determined dark eyes, trimmed black beard, warm olive skin, strong jawline, 85mm lens, dramatic golden cinema lighting, ultra detailed",
          seed: 441821,
          photo: "",
        },
        {
          id: "c2",
          name: "الحاج غنيم",
          role: "الشرير (كبير البلد المتسلط)",
          gender: "male",
          dialect: "صعيدي",
          voiceId: "M02",
          age: "58",
          defaultOutfit: "جلباب صعيدي بيج فاخر وعباءة بنية",
          defaultOutfitEn: "luxurious beige Upper Egyptian galabeya with heavy brown cloak and white turban",
          visualDnaEn: "Photorealistic cinematic portrait of a 58-year-old imposing Upper Egyptian patriarch, salt-and-pepper thick mustache and short beard, stern piercing eyes, weathered noble face, dramatic shadow lighting, 85mm lens",
          seed: 782104,
          photo: "",
        },
        {
          id: "c3",
          name: "الشيخة نفيسة",
          role: "الأم الصعيدية القوية",
          gender: "female",
          dialect: "صعيدي",
          voiceId: "F03",
          age: "54",
          defaultOutfit: "عباءة صعيدي سوداء مطرزة وطرحة",
          defaultOutfitEn: "modest black embroidered Upper Egyptian abaya and dark headscarf",
          visualDnaEn: "Photorealistic cinematic portrait of a dignified 54-year-old Upper Egyptian woman, commanding dark eyes, strong graceful features, warm cinema lighting, 85mm film still",
          seed: 519302,
          photo: "",
        },
        {
          id: "c4",
          name: "شيكا (الدراع اليمين)",
          role: "شقي / مسجّل خطر (شعبي شوارعي)",
          gender: "male",
          dialect: "شعبي شوارعي",
          voiceId: "M04",
          age: "29",
          defaultOutfit: "جاكيت جلد أسود وتيشيرت وسلسلة",
          defaultOutfitEn: "rugged black leather jacket over dark crewneck shirt, Cairo street tough guy",
          visualDnaEn: "Photorealistic cinematic portrait of a 29-year-old tough Cairo street enforcer, intense gaze, small eyebrow scar, buzz cut, stubble beard, moody neon alley lighting, 35mm film",
          seed: 912334,
          photo: "",
        },
      ],
      scenes: [
        {
          id: "s1",
          title: "المشهد ١: المواجهة في الدوار الكبير",
          location: "دوار عائلة الهواري — قنا",
          timeOfDay: "وقت الغروب",
          cameraMove: "slow_zoom_in",
          shotType: "close_up",
          weatherVfx: "dust_motes",
          colorLut: "saidi_warm",
          musicMood: "saidi_oud",
          sfxCue: "dramatic_boom",
          outfitOverrides: { c1: "بدلة رسمية كحلي (لسه واصل من القاهرة)", c2: "جلباب صعيدي بيج فاخر وعباءة" },
          outfitOverridesEn: { c1: "wearing tailored navy business suit", c2: "wearing beige Upper Egyptian galabeya and brown cloak" },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: "Cinematic 35mm film still inside a grand Upper Egypt traditional courtyard at golden sunset, warm dramatic shafts of light, ultra realistic",
          videoPromptEn: "Slow dolly-in camera movement, tense Egyptian drama standoff, natural blinking and speaking lip movement, 24fps film grain, zero face morphing",
          dialogue: [
            { charId: "c1", lineAr: "رجعتلك يا حاج غنيم بعد عشر سنين، والمرة دي مش همشي غير لما أعرف مين اللي قتل أخوي!", emotion: "غاضب وحازم", acousticEnv: "normal" },
            { charId: "c2", lineAr: "نورت البلد يا ولدي، بس الكلام الكبير ده ما يتقالش في داري واصل… واللي فات مات!", emotion: "بارد ومتحدي", acousticEnv: "normal" },
            { charId: "c3", lineAr: "لأ يا غنيم! الدم عمره ما يتنسي، ومنصور رجع عشان يجيب الحق قدام البلد كلها!", emotion: "قوية وحاسمة", acousticEnv: "normal" },
          ],
        },
        {
          id: "s2",
          title: "المشهد ٢: المكالمة السرية في شارع مطر",
          location: "شارع جانبي ليلاً — القاهرة",
          timeOfDay: "ليلاً تحت المطر",
          cameraMove: "handheld_action",
          shotType: "two_shot",
          weatherVfx: "rain",
          colorLut: "dark_cinema",
          musicMood: "drama_tense",
          sfxCue: "phone_ring",
          outfitOverrides: { c1: "جلباب صعيدي أسود وشال صوف", c4: "جاكيت جلد أسود مبلل بالمطر" },
          outfitOverridesEn: { c1: "wearing dark black Upper Egyptian galabeya and wool shawl", c4: "wearing rain-soaked black leather jacket" },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: "Moody night alley in Egypt during heavy rain, wet cobblestones reflecting amber streetlights, cinematic noir 35mm film still",
          videoPromptEn: "Handheld dramatic night rain camera, two actors confronting each other with intense speaking expressions, raindrops glistening, 24fps",
          dialogue: [
            { charId: "c4", lineAr: "فوق لنفسك يا زميلي! الحاج غنيم بعتني أقولك تلم هدومك وترجع مطرح ما جيت أحسنلك!", emotion: "تهديد شوارعي", acousticEnv: "normal" },
            { charId: "c1", lineAr: "قول للي بعتك يا شيكا: منصور الهواري ما بيتهددش، والملف اللي بيدور عليه بقى في إيدي!", emotion: "واثق ومشتعل", acousticEnv: "normal" },
          ],
        },
      ],
    };
  }

  function loadProject() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROJ_KEY) || "null");
      if (raw && Array.isArray(raw.characters) && Array.isArray(raw.scenes)) return raw;
    } catch (_) {}
    return defaultProject();
  }

  function saveProject() {
    try {
      localStorage.setItem(PROJ_KEY, JSON.stringify(PROJECT));
    } catch (_) {
      showToast("⚠️ المساحة المحلية ممتلئة — احفظ نسخة من زر «💾 حفظ مشروع» على الميموري كارد!");
    }
  }

  function getGpuUrl() {
    return (localStorage.getItem(GPU_KEY) || "").trim();
  }
  function setGpuUrl(u) {
    localStorage.setItem(GPU_KEY, String(u || "").trim());
  }

  /* =========================================================================
   * LOCAL SMART FALLBACK FOR AUTO-SERIES FROM ANY PROMPT (Works Offline Too!)
   * ========================================================================= */
  function buildOfflineSeriesFromPrompt(promptText) {
    const low = String(promptText || "").toLowerCase();
    const isComedy = /كوميد|ضحك|مضحك|هزار|عائل/i.test(low);
    const isPolice = /بوليس|ظابط|تحقيق|جريم|مباحث|قتل|قضي/i.test(low);
    const isHorror = /رعب|جن|لعن|قصر|مهجور|خوف/i.test(low);
    const isShaabi = /حارة|شعب|بلطج|شقي|مسجل|معلم/i.test(low);
    const isPharaoh = /فرعون|معبد|تاريخ|ملك|قديم/i.test(low);

    const preset = isComedy ? "family_comedy" : isPolice ? "police_thriller" : isHorror ? "egypt_horror" : isShaabi ? "ramadan_shaabi" : isPharaoh ? "pharaonic_hist" : "saidi_epic";
    const prObj = (window.KEMET_CATALOG?.DIRECTOR_PRESETS || []).find((x) => x.id === preset) || window.KEMET_CATALOG.DIRECTOR_PRESETS[0];

    const chars = isComedy
      ? [
          { id: "c1", name: "كريم (الواد الكوميدي)", role: "البطل الكوميدي", gender: "male", dialect: "قاهري شبابي", voiceId: "M09", age: "26", defaultOutfit: "تيشيرت شبابي وقميص جينز", defaultOutfitEn: "casual Cairo denim overshirt and white tee", visualDnaEn: "Photorealistic cinematic portrait of a cheerful 26-year-old Egyptian man, expressive eyes, warm smile, neat dark hair, bright sitcom lighting, 85mm lens", seed: 112233, photo: "" },
          { id: "c2", name: "طنط سعاد", role: "الأم المصرية الحنونة", gender: "female", dialect: "مصري أصيل", voiceId: "F02", age: "52", defaultOutfit: "جلابية بيتي أنيقة وطرحة", defaultOutfitEn: "warm modest Egyptian home dress and light scarf", visualDnaEn: "Photorealistic portrait of a kind warm 52-year-old Egyptian mother, gentle eyes, soft home lighting, 85mm cinema still", seed: 223344, photo: "" },
          { id: "c3", name: "نور (الأخت)", role: "الأخت الكوميدية", gender: "female", dialect: "قاهري شبابي", voiceId: "F10", age: "23", defaultOutfit: "بليزر كاجوال عصري", defaultOutfitEn: "stylish modern Cairo casual blazer", visualDnaEn: "Photorealistic portrait of a lively 23-year-old Egyptian woman, humorous raised eyebrow, bright apartment lighting", seed: 334455, photo: "" },
        ]
      : isShaabi
      ? [
          { id: "c1", name: "ياسين الجدع", role: "بطل الحارة", gender: "male", dialect: "شعبي", voiceId: "M01", age: "30", defaultOutfit: "قميص كاجوال وجاكيت قماش", defaultOutfitEn: "modest Cairo street smart jacket and dark shirt", visualDnaEn: "Photorealistic cinematic portrait of a courageous 30-year-old Egyptian man, intense eyes, short beard, dramatic Cairo alley golden hour lighting", seed: 551122, photo: "" },
          { id: "c2", name: "المعلم جابر", role: "كبير الحارة المتسلط", gender: "male", dialect: "شعبي", voiceId: "M05", age: "50", defaultOutfit: "جلباب بلدي حارة وصديري وشال", defaultOutfitEn: "authentic Cairo alley baladi galabeya with waistcoat and scarf", visualDnaEn: "Photorealistic portrait of an imposing 50-year-old Cairo alley boss, thick mustache, intense gaze, warm dramatic shadows", seed: 662233, photo: "" },
          { id: "c3", name: "بُندق الشقي", role: "شقي ومسجّل خطر", gender: "male", dialect: "شعبي شوارعي", voiceId: "M04", age: "28", defaultOutfit: "جاكيت جلد أسود وسلسلة", defaultOutfitEn: "rugged black leather jacket over dark tee, Cairo tough street enforcer", visualDnaEn: "Photorealistic portrait of a gritty 28-year-old Cairo street enforcer, sharp eyes, stubble, moody night lighting", seed: 773344, photo: "" },
          { id: "c4", name: "المُعلّمة رضا", role: "ست شعبية حادة وقوية", gender: "female", dialect: "شعبي", voiceId: "F06", age: "44", defaultOutfit: "عباية شعبية مطرزة وذهب", defaultOutfitEn: "vibrant embroidered Egyptian neighborhood abaya, styled headscarf, gold bangles", visualDnaEn: "Photorealistic portrait of a bold charismatic 44-year-old Egyptian neighborhood matriarch, fierce dark eyes, dramatic cinema lighting", seed: 884455, photo: "" },
        ]
      : isPolice
      ? [
          { id: "c1", name: "المقدم طارق", role: "ظابط مباحث حازم", gender: "male", dialect: "قاهري رسمي", voiceId: "M07", age: "36", defaultOutfit: "معطف مطر غامق وبدلة", defaultOutfitEn: "dark charcoal detective trench coat over formal suit", visualDnaEn: "Photorealistic cinematic portrait of a sharp 36-year-old Egyptian police detective, focused eyes, neat stubble, rainy night lighting, 85mm", seed: 414141, photo: "" },
          { id: "c2", name: "رجل الأعمال كمال", role: "الشرير الغامض", gender: "male", dialect: "قاهري راقي", voiceId: "M10", age: "49", defaultOutfit: "بدلة سوداء فخمة", defaultOutfitEn: "sleek all-black luxury tailored suit with black turtleneck", visualDnaEn: "Photorealistic portrait of a cold wealthy 49-year-old Egyptian tycoon, silver-streaked hair, sharp suit, noir office lighting", seed: 525252, photo: "" },
          { id: "c3", name: "الأستاذة سلمى", role: "محامية ذكية", gender: "female", dialect: "فصيح مصري", voiceId: "F11", age: "32", defaultOutfit: "بليزر رسمي وروب محاماة", defaultOutfitEn: "formal Egyptian female lawyer dark blazer and white shirt", visualDnaEn: "Photorealistic portrait of an intelligent 32-year-old Egyptian female attorney, confident gaze, crisp studio cinema lighting", seed: 636363, photo: "" },
        ]
      : defaultProject().characters;

    const titleShort = promptText.split(/[:،.!\n]/)[0].trim().slice(0, 42) || "مسلسل كميت الجديد";
    return {
      seriesTitle: titleShort,
      tagline: promptText.slice(0, 90),
      genre: prObj.name,
      directorPreset: prObj.id,
      colorLut: prObj.lut,
      aspectRatio: prObj.ratio,
      musicMood: prObj.music,
      episodeNumber: 1,
      episodeTitle: `الحلقة الأولى: بداية ${titleShort}`,
      characters: chars,
      scenes: [
        {
          id: "s1",
          title: "المشهد ١: الشرارة الأولى",
          location: isComedy ? "شقة العائلة بالقاهرة" : isPolice ? "مكتب التحقيقات ليلاً" : "المكان الرئيسي للأحداث",
          timeOfDay: isPolice || isHorror ? "ليلاً" : "نهاراً",
          cameraMove: "slow_zoom_in",
          shotType: "close_up",
          weatherVfx: prObj.vfx,
          colorLut: prObj.lut,
          musicMood: prObj.music,
          sfxCue: isComedy ? "comedy_boing" : "dramatic_boom",
          outfitOverrides: { [chars[0].id]: chars[0].defaultOutfit, [chars[1].id]: chars[1].defaultOutfit },
          outfitOverridesEn: { [chars[0].id]: chars[0].defaultOutfitEn, [chars[1].id]: chars[1].defaultOutfitEn },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: `Cinematic 35mm film still in Egypt, ${prObj.name} atmosphere, dramatic lighting, ultra realistic 8k`,
          videoPromptEn: `Slow cinematic dolly-in, Egyptian actors speaking intensely with natural blinking and lip-sync, 24fps film grain`,
          dialogue: [
            { charId: chars[0].id, lineAr: isComedy ? "اسمعيني يا ماما قبل ما تزعقي، أنا عندي خطة عبقرية هتحل كل حاجة النهارده!" : "كفاية كلام لحد هنا… الحقيقة اللي مخبيينها طول السنين دي آن الأوان تتكشف!", emotion: isComedy ? "متحمس" : "حازم", acousticEnv: "normal" },
            { charId: chars[1].id, lineAr: isComedy ? "ربنا يستر من خططك يا ابني! آخر مرة عملت خطة الجيران اشتكونا في القسم!" : "إنت بتلعب بالنار ومش عارف حجم اللي بتواجهه… ارجع أحسنلك قبل فوات الأوان!", emotion: isComedy ? "ساخر" : "متحدي", acousticEnv: "normal" },
            ...(chars[2] ? [{ charId: chars[2].id, lineAr: isComedy ? "أنا ماليش دعوة بالمصيبة دي، أنا قاعدة أتفرج بس!" : "أنا معايا الدليل اللي هيقلب كل الموازين دلوقتي، اسمعوني كويس!", emotion: "مفاجأة", acousticEnv: "normal" }] : []),
          ],
        },
        {
          id: "s2",
          title: "المشهد ٢: المواجهة والتصعيد (بملابس جديدة!)",
          location: isPolice ? "شارع مطر ليلي" : "ساحة المواجهة",
          timeOfDay: "ليلاً",
          cameraMove: "dolly_dramatic",
          shotType: "two_shot",
          weatherVfx: isComedy ? "none" : "rain",
          colorLut: isComedy ? "retro_90s" : "dark_cinema",
          musicMood: prObj.music,
          sfxCue: isPolice ? "police_siren" : "door_slam",
          outfitOverrides: { [chars[0].id]: "بدلة رسمية كحلي", [chars[1].id]: "معطف مطر طويل غامق" },
          outfitOverridesEn: { [chars[0].id]: "wearing tailored navy suit", [chars[1].id]: "wearing dark rain trench coat" },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: `Dramatic Egyptian night confrontation scene, wet streets reflecting cinema lights, 35mm film still`,
          videoPromptEn: `Two-shot dramatic dialogue with subtle camera drift, realistic facial emotion and speaking lip movement`,
          dialogue: [
            { charId: chars[1].id, lineAr: "افتكرت إنك خلصت اللعبة؟ إحنا لسه بنقول يا هادي!", emotion: "غاضب", acousticEnv: "normal" },
            { charId: chars[0].id, lineAr: "اللعبة دي انتهت من اللحظة اللي دخلت فيها الباب ده… والحلقة الجاية الكل هيعرف الحقيقة!", emotion: "واثق", acousticEnv: "normal" },
          ],
        },
      ],
    };
  }

  /* =========================================================================
   * BUILT-IN PHOTOREALISTIC IMAGE GENERATOR (Cloudflare FLUX.2 / FLUX.1 -> Pollinations Free Fallback!)
   * ========================================================================= */
  async function generateAiImage({ prompt, referenceImage = "", seed = 123456, width = 768, height = 768 }) {
    // 1. Try User's Free Cloud GPU if connected!
    const gpuUrl = getGpuUrl();
    if (gpuUrl) {
      try {
        const r = await fetch(`${gpuUrl.replace(/\/$/, "")}/generate-image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, reference_image: referenceImage, seed, width, height }),
        });
        if (r.ok) {
          const j = await r.json();
          if (j?.image) return { ok: true, image: j.image, provider: "Cloud GPU الخاص بك" };
        }
      } catch (_) {}
    }

    // 2. Try Built-in Cloudflare Workers AI (/api/cinema-image -> FLUX.2 [dev] / FLUX.1 Schnell!)
    try {
      const r = await fetch("/api/cinema-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, referenceImage, seed, width, height }),
      });
      if (r.ok) {
        const j = await r.json();
        if (j?.ok && j.image) return { ok: true, image: j.image, provider: j.model || "Cloudflare FLUX" };
      }
    } catch (_) {}

    // 3. Free Zero-Key Online Fallback: Pollinations.ai FLUX endpoint!
    if (navigator.onLine) {
      try {
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 500))}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
        const resp = await fetch(url);
        if (resp.ok) {
          const blob = await resp.blob();
          if (blob.size > 2000) {
            const dataUri = await new Promise((res) => {
              const fr = new FileReader();
              fr.onload = () => res(String(fr.result || ""));
              fr.readAsDataURL(blob);
            });
            return { ok: true, image: dataUri, provider: "Pollinations FLUX (مجاني)" };
          }
        }
      } catch (_) {}
    }

    return { ok: false, error: "تعذر الاتصال بمولد الصور حاليًا — يمكنك رفع صورة من جهازك أو تفعيل الإنترنت." };
  }

  function compressUploadedImage(file, maxSide = 768) {
    return new Promise((resolve) => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * ratio);
          c.height = Math.round(img.height * ratio);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.86));
        };
        img.onerror = () => resolve(String(fr.result || ""));
        img.src = String(fr.result || "");
      };
      fr.readAsDataURL(file);
    });
  }

  /* =========================================================================
   * RENDER CURRENT STUDIO TAB
   * ========================================================================= */
  function render() {
    document.querySelectorAll(".stab").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === ACTIVE_TAB));
    const app = document.getElementById("app");
    if (!app) return;

    if (ACTIVE_TAB === "autopilot") renderAutopilotTab(app);
    else if (ACTIVE_TAB === "cast") renderCastTab(app);
    else if (ACTIVE_TAB === "wardrobe") renderWardrobeTab(app);
    else if (ACTIVE_TAB === "scenes") renderScenesTab(app);
    else if (ACTIVE_TAB === "director") renderDirectorTab(app);
    else if (ACTIVE_TAB === "prompts") renderPromptsTab(app);
    else renderCloudGpuTab(app);
  }

  /* ---------- TAB 1: ⚡ AUTO-SERIES FROM SINGLE PROMPT ---------- */
  function renderAutopilotTab(app) {
    const cat = window.KEMET_CATALOG;
    app.innerHTML = `
      <div class="card card-gold">
        <span class="badge badge-gold">⚡ المخرج الآلي — اكتب فكرة أو برومبت واحد فقط!</span>
        <h1 style="margin:6px 0 4px;font-size:1.35rem">🎬 حوّل برومبت واحد إلى مسلسل مصري كامل (شخصيات + صور + أصوات + ملابس + مشاهد + إخراج)</h1>
        <p class="muted" style="margin:0 0 12px">اكتب فكرتك أو الصق برومبت جاهز هنا، والذكاء الصناعي هيوزّعه تلقائيًا جوه كل خانات البرنامج: يخلق الأبطال ويثبّت بصمتهم، يختار لكل بطل صوته المصري من الـ ٢٤ صوتًا، يكتب المشاهد والحوار التبادلي، يحدد اللبس في كل مشهد، ويجهّز الكاميرا والمؤثرات!</p>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
          ${cat.AUTO_SERIES_TEMPLATES.map((t, i) => `
            <button type="button" class="btn btn-outline btn-sm" data-tpl="${i}">${t.ico} ${esc(t.title)}</button>`).join("")}
        </div>

        <textarea id="autoPromptTxt" class="txt" rows="4" placeholder="مثال: مسلسل صعيدي تشويقي عن شاب راجع من السفر بعد ١٠ سنين يواجه كبير البلد... أو الصق أي برومبت جاهز هنا!"></textarea>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="btn btn-gold" id="runAutoSeriesBtn">🚀 ولّد المسلسل واملأ كل الخانات بالذكاء الصناعي!</button>
          <button type="button" class="btn btn-teal" id="batchGenPortraitsBtn">🎨 ولّد صور كل الأبطال تلقائيًا الآن (FLUX)</button>
          <button type="button" class="btn btn-outline" id="goDirectorQuickBtn">🎬 شاهد المعاينة الفورية للمسلسل ←</button>
        </div>
        <div id="autoStatusBox" class="muted" style="margin-top:10px;font-weight:800"></div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-teal">📺 المسلسل النشط حاليًا</span>
            <h2 style="margin:4px 0 0;font-size:1.2rem">${esc(PROJECT.seriesTitle)} — <span class="gold">${esc(PROJECT.episodeTitle)}</span></h2>
            <div class="muted">${esc(PROJECT.tagline || "")}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge badge-gold">👥 ${PROJECT.characters.length} أبطال مثبّتين</span>
            <span class="badge badge-teal">🎬 ${PROJECT.scenes.length} مشاهد جاهزة</span>
          </div>
        </div>
        <div class="grid-3">
          <div><label class="field-label">اسم المسلسل</label><input id="pTitle" class="inp" value="${esc(PROJECT.seriesTitle)}" /></div>
          <div><label class="field-label">عنوان الحلقة</label><input id="pEpTitle" class="inp" value="${esc(PROJECT.episodeTitle)}" /></div>
          <div>
            <label class="field-label">مقاس الفيديو</label>
            <select id="pRatio" class="sel">
              <option value="16:9" ${PROJECT.aspectRatio === "16:9" ? "selected" : ""}>📺 يوتيوب / سينما (16:9)</option>
              <option value="9:16" ${PROJECT.aspectRatio === "9:16" ? "selected" : ""}>📱 تيك توك / ريلز (9:16)</option>
              <option value="1:1" ${PROJECT.aspectRatio === "1:1" ? "selected" : ""}>🟦 فيسبوك / إنستجرام (1:1)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px">🎭 ١٢ نموذج إخراج مصري جاهز (تضبط الألوان والمؤثرات والموسيقى بضغطة زر!)</h3>
        <div class="grid-4">
          ${cat.DIRECTOR_PRESETS.map((pr) => `
            <button type="button" class="sub-box" data-dpreset="${pr.id}" style="text-align:right;cursor:pointer;border-color:${PROJECT.directorPreset === pr.id ? "var(--gold)" : "var(--border)"}">
              <div style="font-size:1.3rem">${pr.ico} <strong style="font-size:0.9rem">${esc(pr.name)}</strong></div>
              <div class="muted" style="font-size:0.76rem;margin-top:4px">${esc(pr.desc)}</div>
            </button>`).join("")}
        </div>
      </div>`;

    app.querySelectorAll("[data-tpl]").forEach((b) => b.addEventListener("click", () => {
      const t = cat.AUTO_SERIES_TEMPLATES[Number(b.getAttribute("data-tpl"))];
      if (t) document.getElementById("autoPromptTxt").value = t.prompt;
    }));

    document.getElementById("pTitle")?.addEventListener("change", (e) => { PROJECT.seriesTitle = e.target.value; saveProject(); });
    document.getElementById("pEpTitle")?.addEventListener("change", (e) => { PROJECT.episodeTitle = e.target.value; saveProject(); });
    document.getElementById("pRatio")?.addEventListener("change", (e) => { PROJECT.aspectRatio = e.target.value; saveProject(); });

    app.querySelectorAll("[data-dpreset]").forEach((b) => b.addEventListener("click", () => {
      const pr = cat.DIRECTOR_PRESETS.find((x) => x.id === b.getAttribute("data-dpreset"));
      if (!pr) return;
      PROJECT.directorPreset = pr.id;
      PROJECT.colorLut = pr.lut;
      PROJECT.musicMood = pr.music;
      PROJECT.aspectRatio = pr.ratio;
      PROJECT.scenes.forEach((s) => { s.colorLut = pr.lut; s.weatherVfx = pr.vfx; s.musicMood = pr.music; });
      saveProject();
      showToast(`🎬 تم تطبيق نموذج إخراج «${pr.name}» على كل المشاهد!`);
      render();
    }));

    document.getElementById("goDirectorQuickBtn")?.addEventListener("click", () => { ACTIVE_TAB = "director"; render(); });

    document.getElementById("runAutoSeriesBtn")?.addEventListener("click", async () => {
      const txt = (document.getElementById("autoPromptTxt")?.value || "").trim();
      if (!txt) { showToast("✍️ اكتب فكرة المسلسل أو اختر أحد القوالب الجاهزة فوق!"); return; }
      const st = document.getElementById("autoStatusBox");
      st.textContent = "🤖 المخرج الآلي بيكتب المسلسل وبيبني الأبطال وبيوزّع الـ ٢٤ صوت والملابس والمشاهد...";
      let generated = null;
      try {
        const res = await fetch("/api/cinema-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "auto_series_from_prompt", prompt: txt }),
        });
        if (res.ok) {
          const j = await res.json();
          if (j?.ok && j.data) generated = j.data;
        }
      } catch (_) {}

      if (!generated) generated = buildOfflineSeriesFromPrompt(txt);
      // Preserve existing uploaded photos if matching IDs, else blank ready for FLUX generation
      PROJECT = {
        ...defaultProject(),
        ...generated,
        characters: (generated.characters || []).map((c, idx) => ({
          id: c.id || `c${idx + 1}`,
          name: c.name || `بطل ${idx + 1}`,
          role: c.role || "ممثل رئيسي",
          gender: c.gender === "female" ? "female" : "male",
          dialect: c.dialect || "مصري",
          voiceId: c.voiceId || (c.gender === "female" ? "F01" : "M01"),
          age: c.age || "30",
          defaultOutfit: c.defaultOutfit || "ملابس مصرية عصرية",
          defaultOutfitEn: c.defaultOutfitEn || "modern Egyptian attire",
          visualDnaEn: c.visualDnaEn || `Photorealistic cinematic portrait of an Egyptian ${c.gender === "female" ? "woman" : "man"}, 85mm lens`,
          seed: c.seed || Math.floor(100000 + Math.random() * 899999),
          photo: "",
        })),
        scenes: (generated.scenes || []).map((s, idx) => ({
          ...s,
          id: s.id || `s${idx + 1}`,
          wardrobeImages: s.wardrobeImages || {},
          outfitOverrides: s.outfitOverrides || {},
          outfitOverridesEn: s.outfitOverridesEn || {},
        })),
      };
      SELECTED_SCENE_IDX = 0;
      saveProject();
      st.textContent = `✅ تم توليد المسلسل «${PROJECT.seriesTitle}» بـ ${PROJECT.characters.length} أبطال و${PROJECT.scenes.length} مشاهد وملء كل الخانات تلقائيًا!`;
      showToast("🎉 تم بناء المسلسل بالكامل وتوزيع البرومبت على كل الخانات!");
      render();
    });

    document.getElementById("batchGenPortraitsBtn")?.addEventListener("click", async () => {
      const st = document.getElementById("autoStatusBox");
      let okCnt = 0;
      for (let i = 0; i < PROJECT.characters.length; i++) {
        const c = PROJECT.characters[i];
        st.textContent = `🎨 جاري توليد صورة احترافية لـ «${c.name}» (${i + 1}/${PROJECT.characters.length})...`;
        const fullPrompt = `${c.visualDnaEn}, wearing ${c.defaultOutfitEn || c.defaultOutfit}, cinematic Egyptian film still, photorealistic, sharp face focus`;
        const r = await generateAiImage({ prompt: fullPrompt, seed: c.seed || 441821 });
        if (r.ok && r.image) {
          c.photo = r.image;
          okCnt++;
          saveProject();
        }
      }
      st.textContent = okCnt > 0 ? `✅ تم توليد وتثبيت صور ${okCnt} أبطال بنجاح! افتح تبويب «👥 الأبطال» لمشاهدتها.` : "⚠️ لتوليد الصور بالذكاء الصناعي تأكد من الاتصال بالإنترنت أو ارفع صورك من التابلت في تبويب «👥 الأبطال».";
      showToast(okCnt > 0 ? `🎨 تم توليد صور ${okCnt} شخصيات!` : "⚠️ تعذر توليد الصور بدون نت — ارفع صور من الجهاز.");
    });
  }

  /* ---------- TAB 2: 👥 CASTING ROOM (LOCKED FACE + 24 EGYPTIAN VOICES) ---------- */
  function renderCastTab(app) {
    const voices = window.KEMET_CATALOG.VOICES;
    const maleVoices = voices.filter((v) => v.gender === "male");
    const femaleVoices = voices.filter((v) => v.gender === "female");

    app.innerHTML = `
      <div class="card card-gold" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <span class="badge badge-gold">🔒 نظام تثبيت الشخصيات والأصوات (Character Bible Lock)</span>
          <h2 style="margin:4px 0 2px;font-size:1.25rem">👥 أبطال المسلسل — صورة ثابتة + دور ثابت + صوت مصري ثابت من ٢٤ صوتًا!</h2>
          <p class="muted" style="margin:0">ارفع صورة من التابلت أو الميموري كارد، أو ولّد صورة احترافية بالذكاء الصناعي مباشرة، واختار رقم الصوت (<strong>M01–M12</strong> رجالي · <strong>F01–F12</strong> حريمي) وهيفضل ثابت للشخصية طول المسلسل كله!</p>
        </div>
        <button type="button" class="btn btn-gold" id="addCharBtn">➕ إضافة شخصية جديدة للمسلسل</button>
      </div>

      <div class="grid-2">
        ${PROJECT.characters.map((c, ci) => {
          const vObj = voices.find((v) => v.id === c.voiceId) || voices[0];
          return `
            <div class="card" data-cidx="${ci}">
              <div class="actor-photo-wrap">
                ${c.photo ? `<img src="${c.photo}" alt="${esc(c.name)}" />` : `<div class="muted" style="text-align:center;padding:16px"><div style="font-size:2.4rem">${c.gender === "female" ? "👩" : "👨"}</div><div>ارفع صورة من جهازك أو ولّدها بالذكاء الصناعي</div></div>`}
                <span class="lock-tag">🔒 ثابت في كل الحلقات · Seed ${c.seed || 1000}</span>
              </div>

              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1">
                  📷 رفع صورة من الجهاز
                  <input type="file" accept="image/*" data-cup="${ci}" hidden />
                </label>
                <button type="button" class="btn btn-gold btn-sm" style="flex:1" data-cgen="${ci}">🎨 توليد صورة AI</button>
                <button type="button" class="btn btn-teal btn-sm" data-cdna="${ci}" title="استخراج بصمة الوش من الصورة بالذكاء الصناعي">🔍 بصمة الوش</button>
              </div>

              <div class="grid-2">
                <div><label class="field-label">اسم الشخصية</label><input class="inp" data-cf="name" data-ci="${ci}" value="${esc(c.name)}" /></div>
                <div><label class="field-label">دورها في المسلسل</label><input class="inp" data-cf="role" data-ci="${ci}" value="${esc(c.role)}" /></div>
                <div>
                  <label class="field-label">النوع</label>
                  <select class="sel" data-cf="gender" data-ci="${ci}">
                    <option value="male" ${c.gender === "male" ? "selected" : ""}>👨 رجل</option>
                    <option value="female" ${c.gender === "female" ? "selected" : ""}>👩 امرأة</option>
                  </select>
                </div>
                <div><label class="field-label">اللهجة (صعيدي/ريفي/شعبي/مدينة)</label><input class="inp" data-cf="dialect" data-ci="${ci}" value="${esc(c.dialect)}" /></div>
              </div>

              <label class="field-label">🎙️ صوت الشخصية الثابت في المسلسل كله (٢٤ صوت مصري مرقّم):</label>
              <div style="display:flex;gap:6px;align-items:center">
                <select class="sel" data-cf="voiceId" data-ci="${ci}" style="flex:1">
                  <optgroup label="👨 ١٢ صوت مصري رجالي (M01–M12)">
                    ${maleVoices.map((v) => `<option value="${v.id}" ${c.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
                  </optgroup>
                  <optgroup label="👩 ١٢ صوت مصري حريمي (F01–F12)">
                    ${femaleVoices.map((v) => `<option value="${v.id}" ${c.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
                  </optgroup>
                </select>
                <button type="button" class="btn btn-teal btn-sm" data-ctestv="${ci}">🔊 اسمع</button>
              </div>

              <label class="field-label">👔 اللبس الأساسي (تقدر تغيّره في أي مشهد من غرفة الملابس 👗)</label>
              <input class="inp" data-cf="defaultOutfit" data-ci="${ci}" value="${esc(c.defaultOutfit || "")}" />

              <label class="field-label">🧬 بصمة الملامح المثبّتة (Visual DNA — تمنع تغيّر الوش)</label>
              <textarea class="txt ltr" rows="2" data-cf="visualDnaEn" data-ci="${ci}">${esc(c.visualDnaEn || "")}</textarea>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
                <span class="badge badge-teal">صوت ثابت: ${esc(vObj.id)} (${esc(vObj.category)})</span>
                <button type="button" class="btn btn-danger btn-sm" data-cdel="${ci}">🗑️ حذف</button>
              </div>
            </div>`;
        }).join("")}
      </div>`;

    document.getElementById("addCharBtn")?.addEventListener("click", () => {
      const n = PROJECT.characters.length + 1;
      PROJECT.characters.push({
        id: `c${Date.now()}`,
        name: `شخصية جديدة ${n}`,
        role: "دور درامي مساعد",
        gender: n % 2 === 0 ? "female" : "male",
        dialect: "قاهري",
        voiceId: n % 2 === 0 ? "F01" : "M01",
        age: "30",
        defaultOutfit: "ملابس مصرية عصرية",
        defaultOutfitEn: "modern Egyptian casual attire",
        visualDnaEn: "Photorealistic cinematic portrait of a 30-year-old Egyptian actor, expressive dark eyes, dramatic cinema lighting, 85mm lens",
        seed: Math.floor(100000 + Math.random() * 899999),
        photo: "",
      });
      saveProject();
      render();
    });

    app.querySelectorAll("[data-cf]").forEach((el) => el.addEventListener("change", () => {
      const ci = Number(el.getAttribute("data-ci"));
      const f = el.getAttribute("data-cf");
      if (PROJECT.characters[ci]) {
        PROJECT.characters[ci][f] = el.value;
        saveProject();
        if (f === "voiceId" || f === "gender") render();
      }
    }));

    app.querySelectorAll("[data-cup]").forEach((inp) => inp.addEventListener("change", async () => {
      const ci = Number(inp.getAttribute("data-cup"));
      const file = inp.files?.[0];
      if (!file || !PROJECT.characters[ci]) return;
      PROJECT.characters[ci].photo = await compressUploadedImage(file, 768);
      saveProject();
      showToast(`📷 تم حفظ وتثبيت صورة «${PROJECT.characters[ci].name}»!`);
      render();
    }));

    app.querySelectorAll("[data-cgen]").forEach((btn) => btn.addEventListener("click", async () => {
      const ci = Number(btn.getAttribute("data-cgen"));
      const c = PROJECT.characters[ci];
      if (!c) return;
      btn.disabled = true;
      btn.textContent = "⏳ جاري التوليد...";
      const prompt = `${c.visualDnaEn}, wearing ${c.defaultOutfitEn || c.defaultOutfit}, cinematic 35mm Egyptian drama portrait, photorealistic face`;
      const res = await generateAiImage({ prompt, seed: c.seed || 441821 });
      if (res.ok && res.image) {
        c.photo = res.image;
        saveProject();
        showToast(`🎨 تم توليد صورة «${c.name}» عبر ${res.provider}!`);
      } else {
        showToast(res.error || "⚠️ تعذر التوليد");
      }
      render();
    }));

    app.querySelectorAll("[data-cdna]").forEach((btn) => btn.addEventListener("click", async () => {
      const ci = Number(btn.getAttribute("data-cdna"));
      const c = PROJECT.characters[ci];
      if (!c?.photo) { showToast("📷 ارفع أو ولّد صورة الشخصية أولًا لاستخراج بصمة الوش!"); return; }
      btn.disabled = true;
      btn.textContent = "⏳ فحص...";
      try {
        const r = await fetch("/api/cinema-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "vision_dna", image: c.photo }),
        });
        const j = await r.json();
        if (j?.ok && j.data?.visualDnaEn) {
          c.visualDnaEn = j.data.visualDnaEn;
          saveProject();
          showToast(`🧬 تم قفل بصمة وش «${c.name}» بدقة عالية!`);
        } else {
          showToast("✅ تم حفظ الصورة المرجعية وتثبيت Seed الوش (" + c.seed + ")!");
        }
      } catch (_) {
        showToast("✅ تم حفظ الصورة المرجعية وتثبيت Seed الوش (" + c.seed + ")!");
      }
      render();
    }));

    app.querySelectorAll("[data-ctestv]").forEach((btn) => btn.addEventListener("click", () => {
      const ci = Number(btn.getAttribute("data-ctestv"));
      const c = PROJECT.characters[ci];
      const vObj = voices.find((v) => v.id === c?.voiceId) || voices[0];
      showToast(`🔊 تجربة صوت ${vObj.id}: ${vObj.category}`);
      window.KEMET_AUDIO?.speakCharacterLine(vObj.sample, vObj.id, "normal");
    }));

    app.querySelectorAll("[data-cdel]").forEach((btn) => btn.addEventListener("click", () => {
      if (PROJECT.characters.length <= 1) { showToast("⚠️ لازم يبقى فيه شخصية واحدة على الأقل!"); return; }
      PROJECT.characters.splice(Number(btn.getAttribute("data-cdel")), 1);
      saveProject();
      render();
    }));
  }

  /* ---------- TAB 3: 👗 SMART WARDROBE STUDIO (CHANGE CLOTHES SCENE-TO-SCENE WITH SAME FACE!) ---------- */
  function renderWardrobeTab(app) {
    const chars = PROJECT.characters || [];
    const scenes = PROJECT.scenes || [];
    if (!SELECTED_WARDROBE_CHAR || !chars.some((c) => c.id === SELECTED_WARDROBE_CHAR)) {
      SELECTED_WARDROBE_CHAR = chars[0]?.id || "";
    }
    if (SELECTED_WARDROBE_SCENE >= scenes.length) SELECTED_WARDROBE_SCENE = 0;

    const ch = chars.find((c) => c.id === SELECTED_WARDROBE_CHAR) || chars[0];
    const sc = scenes[SELECTED_WARDROBE_SCENE] || scenes[0];
    const curOutfitAr = sc?.outfitOverrides?.[ch?.id] || ch?.defaultOutfit || "";
    const curOutfitImg = sc?.wardrobeImages?.[ch?.id] || "";
    const presets = window.KEMET_CATALOG.WARDROBE_PRESETS;

    app.innerHTML = `
      <div class="card card-gold">
        <span class="badge badge-gold">👗 غرفة الملابس الذكية (FLUX.2 Reference Face Lock)</span>
        <h2 style="margin:6px 0 4px;font-size:1.3rem">تغيير لبس الممثل من مشهد لآخر مع تثبيت نفس ملامح الوش ١٠٠٪!</h2>
        <p class="muted" style="margin:0">اختار الممثل + اختار المشهد + اختار الطقم الجديد من ٢٤ طقم مصري جاهز (أو اكتب أي لبس بنفسك) ← المحرك بيبعت <strong>صورة الوش المثبّتة</strong> مع وصف اللبس الجديد لـ <strong>FLUX.2 [dev]</strong> ويحفظ اللقطة باللبس الجديد للمشهد ده مخصوص!</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <label class="field-label">١. اختر الممثل (الشخصية المثبّتة)</label>
          <select id="wbCharSel" class="sel">
            ${chars.map((c) => `<option value="${c.id}" ${c.id === ch?.id ? "selected" : ""}>${esc(c.name)} — ${esc(c.role)}</option>`).join("")}
          </select>

          <label class="field-label">٢. اختر المشهد المطلوب تغيير اللبس فيه</label>
          <select id="wbSceneSel" class="sel">
            ${scenes.map((s, idx) => `<option value="${idx}" ${idx === SELECTED_WARDROBE_SCENE ? "selected" : ""}>${esc(s.title)} (${esc(s.location || "")})</option>`).join("")}
          </select>

          <label class="field-label">٣. اختر طقم جاهز من الملابس المصرية (٢٤ طقم):</label>
          <select id="wbPresetSel" class="sel">
            <option value="">— اختر طقم جاهز لملء الخانة —</option>
            ${presets.map((p) => `<option value="${p.id}">${esc(p.ar)}</option>`).join("")}
          </select>

          <label class="field-label">٤. وصف اللبس في هذا المشهد (بالعربي — يظهر كمرجع للمخرج)</label>
          <input id="wbOutfitAr" class="inp" value="${esc(curOutfitAr)}" placeholder="مثال: بدلة رسمية كحلي وكرفتة..." />

          <label class="field-label">٥. وصف اللبس بالإنجليزي للذكاء الصناعي (FLUX.2 Wardrobe Prompt)</label>
          <input id="wbOutfitEn" class="inp ltr" value="${esc(sc?.outfitOverridesEn?.[ch?.id] || ch?.defaultOutfitEn || "")}" placeholder="wearing tailored navy business suit..." />

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            <button type="button" class="btn btn-gold" id="wbGenBtn">✨ غيّر اللبس مع تثبيت نفس الوش (FLUX.2 AI)</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer">
              📷 أو ارفع صورة باللبس الجديد
              <input type="file" id="wbManualFile" accept="image/*" hidden />
            </label>
          </div>
          <div id="wbStatus" class="muted" style="margin-top:8px;font-weight:800"></div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px">🔍 مقارنة قبل / بعد (نفس الممثل بلبس المشهد الجديد)</h3>
          <div class="grid-2">
            <div>
              <div class="muted" style="margin-bottom:4px;font-weight:800">🔒 الصورة المرجعية الأصلية (الوجه المثبّت)</div>
              <div class="actor-photo-wrap">
                ${ch?.photo ? `<img src="${ch.photo}" alt="ref" />` : `<div class="muted" style="padding:14px;text-align:center">ارفع أو ولّد صورة لـ «${esc(ch?.name)}» من تبويب الأبطال أولًا</div>`}
              </div>
            </div>
            <div>
              <div class="muted" style="margin-bottom:4px;font-weight:800">👗 شكل «${esc(ch?.name)}» في «${esc(sc?.title)}»</div>
              <div class="actor-photo-wrap" style="border-color:var(--gold)">
                ${curOutfitImg ? `<img src="${curOutfitImg}" alt="wardrobe" />` : `<div class="muted" style="padding:14px;text-align:center">اضغط «✨ غيّر اللبس» لتوليد الممثل بنفس وشه باللبس الجديد!</div>`}
              </div>
            </div>
          </div>
          ${curOutfitImg ? `<div style="margin-top:8px"><button type="button" class="btn btn-outline btn-sm" id="wbClearBtn">♻️ إعادة للبس الأساسي</button></div>` : ""}
        </div>
      </div>`;

    document.getElementById("wbCharSel")?.addEventListener("change", (e) => { SELECTED_WARDROBE_CHAR = e.target.value; render(); });
    document.getElementById("wbSceneSel")?.addEventListener("change", (e) => { SELECTED_WARDROBE_SCENE = Number(e.target.value); render(); });
    document.getElementById("wbPresetSel")?.addEventListener("change", (e) => {
      const p = presets.find((x) => x.id === e.target.value);
      if (!p) return;
      document.getElementById("wbOutfitAr").value = p.ar;
      document.getElementById("wbOutfitEn").value = p.en;
    });

    document.getElementById("wbManualFile")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f || !sc || !ch) return;
      sc.wardrobeImages = sc.wardrobeImages || {};
      sc.outfitOverrides = sc.outfitOverrides || {};
      sc.wardrobeImages[ch.id] = await compressUploadedImage(f, 768);
      sc.outfitOverrides[ch.id] = document.getElementById("wbOutfitAr").value.trim() || "لبس مخصص للمشهد";
      saveProject();
      showToast("👗 تم حفظ صورة اللبس الجديد للمشهد!");
      render();
    });

    document.getElementById("wbClearBtn")?.addEventListener("click", () => {
      if (sc?.wardrobeImages && ch) { delete sc.wardrobeImages[ch.id]; saveProject(); render(); }
    });

    document.getElementById("wbGenBtn")?.addEventListener("click", async () => {
      if (!ch || !sc) return;
      const oAr = document.getElementById("wbOutfitAr").value.trim();
      const oEn = document.getElementById("wbOutfitEn").value.trim() || oAr;
      const st = document.getElementById("wbStatus");
      st.textContent = "👗 جاري تبديل الملابس عبر FLUX.2 مع قفل ملامح الوجه الأصلية...";
      sc.outfitOverrides = sc.outfitOverrides || {};
      sc.outfitOverridesEn = sc.outfitOverridesEn || {};
      sc.wardrobeImages = sc.wardrobeImages || {};
      sc.outfitOverrides[ch.id] = oAr;
      sc.outfitOverridesEn[ch.id] = oEn;

      const swapPrompt = ch.photo
        ? `Keep the EXACT same person, face, age, hair, and facial identity from reference image 0. Change ONLY their clothing to: ${oEn}. Setting: ${sc.location || "Egyptian cinematic scene"}, ${sc.timeOfDay || "dramatic lighting"}, photorealistic 35mm film still, 85mm lens`
        : `${ch.visualDnaEn}, now wearing ${oEn}, inside ${sc.location || "Egyptian cinematic scene"}, photorealistic 35mm cinema still`;

      const res = await generateAiImage({ prompt: swapPrompt, referenceImage: ch.photo || "", seed: ch.seed || 441821 });
      if (res.ok && res.image) {
        sc.wardrobeImages[ch.id] = res.image;
        saveProject();
        st.textContent = `✅ تم تغيير لبس «${ch.name}» في هذا المشهد عبر ${res.provider}!`;
        showToast("👗 تم تغيير الملابس بنجاح مع الحفاظ على الملامح!");
        render();
      } else {
        st.textContent = res.error || "⚠️ تعذر التوليد حاليًا.";
      }
    });
  }

  /* ---------- TAB 4: 📝 SCENES & ALTERNATING DIALOGUE (ACTORS TALK & REPLY!) ---------- */
  function renderScenesTab(app) {
    const cat = window.KEMET_CATALOG;
    if (SELECTED_SCENE_IDX >= PROJECT.scenes.length) SELECTED_SCENE_IDX = 0;
    const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
    const chars = PROJECT.characters;

    app.innerHTML = `
      <div class="card card-gold" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <span class="badge badge-gold">📝 استوديو المشاهد والحوار التبادلي (${esc(PROJECT.episodeTitle)})</span>
          <h2 style="margin:4px 0 0;font-size:1.2rem">ممثلين بيتكلموا ويردوا على بعض بأصواتهم الثابتة + تغيير ملابس ومؤثرات لكل مشهد!</h2>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn btn-gold btn-sm" id="addSceneBtn">➕ مشهد جديد</button>
          <button type="button" class="btn btn-teal btn-sm" id="genNextEpBtn">✨ اكتب الحلقة التالية بنفس الأبطال الثابتين (AI)</button>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
        ${PROJECT.scenes.map((s, i) => `
          <button type="button" class="btn ${i === SELECTED_SCENE_IDX ? "btn-gold" : "btn-outline"} btn-sm" data-picksc="${i}">🎬 ${esc(s.title)}</button>`).join("")}
      </div>

      ${sc ? `
        <div class="card">
          <div class="grid-3">
            <div><label class="field-label">عنوان المشهد</label><input class="inp" data-sf="title" value="${esc(sc.title)}" /></div>
            <div><label class="field-label">المكان / الديكور</label><input class="inp" data-sf="location" value="${esc(sc.location || "")}" /></div>
            <div><label class="field-label">الوقت</label><input class="inp" data-sf="timeOfDay" value="${esc(sc.timeOfDay || "")}" /></div>

            <div>
              <label class="field-label">زاوية الحوار (تقطيع المشهد)</label>
              <select class="sel" data-sf="shotType">
                <option value="close_up" ${sc.shotType !== "two_shot" ? "selected" : ""}>🎥 لقطة تبادلية (كل ممثل يظهر وهو بيتكلم)</option>
                <option value="two_shot" ${sc.shotType === "two_shot" ? "selected" : ""}>👥 لقطة ثنائية (ممثلين قصاد بعض في نفس الكادر!)</option>
              </select>
            </div>
            <div>
              <label class="field-label">حركة الكاميرا</label>
              <select class="sel" data-sf="cameraMove">
                ${cat.CAMERA_MOVES.map((m) => `<option value="${m.id}" ${sc.cameraMove === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">فلتر الألوان (Color Grading LUT)</label>
              <select class="sel" data-sf="colorLut">
                ${cat.COLOR_LUTS.map((l) => `<option value="${l.id}" ${sc.colorLut === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
              </select>
            </div>

            <div>
              <label class="field-label">المؤثر البصري الحي (VFX)</label>
              <select class="sel" data-sf="weatherVfx">
                ${cat.WEATHER_VFX.map((v) => `<option value="${v.id}" ${sc.weatherVfx === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">الموسيقى التصويرية</label>
              <select class="sel" data-sf="musicMood">
                ${cat.MUSIC_MOODS.map((m) => `<option value="${m.id}" ${sc.musicMood === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">مؤثر صوتي في بداية المشهد (SFX)</label>
              <select class="sel" data-sf="sfxCue">
                ${cat.SFX_LIST.map((x) => `<option value="${x.id}" ${sc.sfxCue === x.id ? "selected" : ""}>${x.ico} ${esc(x.name)}</option>`).join("")}
              </select>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:14px 0 8px">
            <h3 style="margin:0">🗣️ سطور الحوار التبادلي بين الممثلين (${(sc.dialogue || []).length} جملة)</h3>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn btn-teal btn-sm" id="addLineBtn">➕ أضف رد / جملة حوار</button>
              <button type="button" class="btn btn-gold btn-sm" id="previewThisSceneBtn">▶️ عاين المشهد ده بالصوت والصورة</button>
            </div>
          </div>

          ${(sc.dialogue || []).map((ln, di) => {
            const sp = chars.find((c) => c.id === ln.charId) || chars[0];
            return `
              <div class="dial-row">
                <div class="grid-3" style="margin-bottom:6px">
                  <select class="sel" data-df="charId" data-di="${di}">
                    ${chars.map((c) => `<option value="${c.id}" ${c.id === ln.charId ? "selected" : ""}>🎭 ${esc(c.name)} (${esc(c.voiceId)})</option>`).join("")}
                  </select>
                  <input class="inp" data-df="emotion" data-di="${di}" value="${esc(ln.emotion || "")}" placeholder="الإحساس (غاضب/ساخر/حزين)" />
                  <select class="sel" data-df="acousticEnv" data-di="${di}">
                    ${cat.ACOUSTIC_ENVS.map((a) => `<option value="${a.id}" ${(ln.acousticEnv || "normal") === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
                  </select>
                </div>
                <textarea class="txt" rows="2" data-df="lineAr" data-di="${di}" placeholder="اكتب جملة الحوار بالمصري...">${esc(ln.lineAr || "")}</textarea>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;align-items:center">
                  <button type="button" class="btn btn-teal btn-sm" data-dplay="${di}">🔊 اسمع بصوت ${esc(sp?.name)} (${esc(sp?.voiceId)})</button>
                  <button type="button" class="btn btn-outline btn-sm" data-drec="${di}">${ln.customAudio ? "🎙️ إعادة دبلجة بصوتك ✓" : "🎙️ سجّل بصوتك"}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-ddel="${di}">🗑️</button>
                </div>
              </div>`;
          }).join("")}
        </div>` : ""}`;

    app.querySelectorAll("[data-picksc]").forEach((b) => b.addEventListener("click", () => { SELECTED_SCENE_IDX = Number(b.getAttribute("data-picksc")); render(); }));
    app.querySelectorAll("[data-sf]").forEach((el) => el.addEventListener("change", () => {
      if (sc) { sc[el.getAttribute("data-sf")] = el.value; saveProject(); }
    }));
    app.querySelectorAll("[data-df]").forEach((el) => el.addEventListener("change", () => {
      const di = Number(el.getAttribute("data-di"));
      if (sc?.dialogue?.[di]) { sc.dialogue[di][el.getAttribute("data-df")] = el.value; saveProject(); }
    }));

    document.getElementById("addSceneBtn")?.addEventListener("click", () => {
      const n = PROJECT.scenes.length + 1;
      PROJECT.scenes.push({
        id: `s${Date.now()}`,
        title: `المشهد ${n}: مشهد جديد`,
        location: "القاهرة",
        timeOfDay: "نهاراً",
        cameraMove: "slow_zoom_in",
        shotType: "close_up",
        weatherVfx: "none",
        colorLut: PROJECT.colorLut || "teal_orange",
        musicMood: PROJECT.musicMood || "drama_tense",
        sfxCue: "dramatic_boom",
        outfitOverrides: {},
        outfitOverridesEn: {},
        wardrobeImages: {},
        dialogue: [{ charId: chars[0]?.id || "", lineAr: "جملة حوار جديدة بالمصري...", emotion: "متوتر", acousticEnv: "normal" }],
      });
      SELECTED_SCENE_IDX = PROJECT.scenes.length - 1;
      saveProject();
      render();
    });

    document.getElementById("addLineBtn")?.addEventListener("click", () => {
      if (!sc) return;
      sc.dialogue = sc.dialogue || [];
      const prevChar = sc.dialogue[sc.dialogue.length - 1]?.charId;
      const nextChar = chars.find((c) => c.id !== prevChar)?.id || chars[0]?.id || "";
      sc.dialogue.push({ charId: nextChar, lineAr: "", emotion: "متفاعل", acousticEnv: "normal" });
      saveProject();
      render();
    });

    document.getElementById("previewThisSceneBtn")?.addEventListener("click", () => { ACTIVE_TAB = "director"; render(); });

    app.querySelectorAll("[data-dplay]").forEach((b) => b.addEventListener("click", () => {
      const ln = sc?.dialogue?.[Number(b.getAttribute("data-dplay"))];
      const sp = chars.find((c) => c.id === ln?.charId) || chars[0];
      if (ln) window.KEMET_AUDIO?.speakCharacterLine(ln.lineAr, sp?.voiceId || "M01", ln.acousticEnv || "normal", ln.customAudio || "");
    }));

    app.querySelectorAll("[data-drec]").forEach((b) => b.addEventListener("click", async () => {
      const di = Number(b.getAttribute("data-drec"));
      const ln = sc?.dialogue?.[di];
      if (!ln || !navigator.mediaDevices?.getUserMedia) { showToast("⚠️ الميكروفون غير متاح في هذا المتصفح."); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream);
        const chunks = [];
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const fr = new FileReader();
          fr.onload = () => { ln.customAudio = String(fr.result || ""); saveProject(); showToast("🎙️ تم حفظ الدبلجة بصوتك لهذه الجملة!"); render(); };
          fr.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
        };
        rec.start();
        b.textContent = "⏹️ جاري التسجيل (٤ ثواني)...";
        setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 4000);
      } catch (_) {
        showToast("❌ اسمح بإذن الميكروفون للتسجيل بصوتك.");
      }
    }));

    app.querySelectorAll("[data-ddel]").forEach((b) => b.addEventListener("click", () => {
      sc?.dialogue?.splice(Number(b.getAttribute("data-ddel")), 1);
      saveProject();
      render();
    }));

    document.getElementById("genNextEpBtn")?.addEventListener("click", async () => {
      const nextNum = (PROJECT.episodeNumber || 1) + 1;
      showToast(`🤖 جاري كتابة الحلقة ${nextNum} بنفس الأبطال الثابتين...`);
      let ep = null;
      try {
        const r = await fetch("/api/cinema-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "generate_episode", seriesTitle: PROJECT.seriesTitle, episodeNumber: nextNum, characters: PROJECT.characters }),
        });
        const j = await r.json();
        if (j?.ok && j.data) ep = j.data;
      } catch (_) {}
      if (!ep) {
        ep = {
          episodeNumber: nextNum,
          episodeTitle: `الحلقة ${nextNum}: انكشاف السر الكبير`,
          scenes: buildOfflineSeriesFromPrompt(PROJECT.seriesTitle).scenes,
        };
      }
      PROJECT.episodeNumber = ep.episodeNumber || nextNum;
      PROJECT.episodeTitle = ep.episodeTitle || `الحلقة ${nextNum}`;
      PROJECT.scenes = (ep.scenes || []).map((s, idx) => ({ ...s, id: s.id || `ep${nextNum}_s${idx + 1}`, wardrobeImages: {} }));
      SELECTED_SCENE_IDX = 0;
      saveProject();
      showToast(`🎉 تم توليد ${PROJECT.episodeTitle} بنفس الأبطال والأصوات الثابتة!`);
      render();
    });
  }

  /* ---------- TAB 5: 🎬 DIRECTOR MONITOR, FOLEY SOUNDBOARD & VIDEO EXPORT ---------- */
  function renderDirectorTab(app) {
    const cat = window.KEMET_CATALOG;
    app.innerHTML = `
      <div class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <span class="badge badge-gold">🎬 شاشة الإخراج والتصدير — يعمل أونلاين وأوفلاين (١٠٠٪ بدون إنترنت!)</span>
            <h2 style="margin:4px 0 0;font-size:1.22rem">${esc(PROJECT.seriesTitle)} · ${esc(PROJECT.episodeTitle)}</h2>
          </div>
          <span class="badge badge-teal" id="dirStatusBadge">جاهز للعرض والتصدير</span>
        </div>

        <div class="cinema-monitor-wrap">
          <canvas id="cinemaCanvas" class="cinema-canvas" width="960" height="540"></canvas>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="btn btn-gold" id="playFullEpBtn">▶️ تشغيل الحلقة كاملة (بالتتر والحوار والمؤثرات)</button>
          <button type="button" class="btn btn-teal" id="playCurScBtn">🎬 تشغيل المشهد المختار فقط</button>
          <button type="button" class="btn btn-gold" id="exportVideoBtn" style="background:linear-gradient(135deg,#DC2626,#F59E0B);color:#FFF">⏺️ تصدير وحفظ الحلقة فيديو (.webm)</button>
          <button type="button" class="btn btn-danger btn-sm" id="stopPlayBtn">⏹️ إيقاف</button>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 8px">🔊 لوحة المؤثرات الصوتية السينمائية الحية (١٨ مؤثر Foley مدمج أوفلاين بدون نت!)</h3>
        <div class="grid-4">
          ${cat.SFX_LIST.filter((x) => x.id !== "none").map((x) => `
            <button type="button" class="sfx-btn" data-sfxplay="${x.id}">${x.ico} ${esc(x.name)}</button>`).join("")}
        </div>
        <h4 style="margin:14px 0 8px">🎵 تجربة الموسيقى التصويرية التفاعلية (٨ ألحان أوفلاين):</h4>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${cat.MUSIC_MOODS.map((m) => `<button type="button" class="btn btn-outline btn-sm" data-mplay="${m.id}">${esc(m.name)}</button>`).join("")}
        </div>
      </div>`;

    // Draw initial poster frame on canvas
    const cv = document.getElementById("cinemaCanvas");
    if (cv) {
      const c = cv.getContext("2d");
      c.fillStyle = "#060913"; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = "#F59E0B"; c.font = "900 44px Cairo, sans-serif"; c.textAlign = "center";
      c.fillText(PROJECT.seriesTitle, cv.width / 2, 240);
      c.fillStyle = "#CBD5E1"; c.font = "700 24px Cairo, sans-serif";
      c.fillText("اضغط «▶️ تشغيل الحلقة كاملة» أو «⏺️ تصدير فيديو» للبدء!", cv.width / 2, 300);
    }

    const setStatus = (m) => { const el = document.getElementById("dirStatusBadge"); if (el) el.textContent = m; };
    document.getElementById("playFullEpBtn")?.addEventListener("click", () => {
      window.KEMET_ENGINE?.playEpisode({ canvas: cv, project: PROJECT, scenesToPlay: PROJECT.scenes, onStatus: setStatus, recordVideo: false });
    });
    document.getElementById("playCurScBtn")?.addEventListener("click", () => {
      const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
      if (sc) window.KEMET_ENGINE?.playEpisode({ canvas: cv, project: PROJECT, scenesToPlay: [sc], onStatus: setStatus, recordVideo: false });
    });
    document.getElementById("exportVideoBtn")?.addEventListener("click", () => {
      showToast("⏺️ جاري تسجيل وتصدير الحلقة كاملة فيديو إلى جهازك...");
      window.KEMET_ENGINE?.playEpisode({ canvas: cv, project: PROJECT, scenesToPlay: PROJECT.scenes, onStatus: setStatus, recordVideo: true });
    });
    document.getElementById("stopPlayBtn")?.addEventListener("click", () => {
      window.KEMET_ENGINE?.stopPlayback();
      setStatus("⏹️ متوقف");
    });
    app.querySelectorAll("[data-sfxplay]").forEach((b) => b.addEventListener("click", () => window.KEMET_AUDIO?.playSfx(b.getAttribute("data-sfxplay"))));
    app.querySelectorAll("[data-mplay]").forEach((b) => b.addEventListener("click", () => window.KEMET_AUDIO?.startMusicMood(b.getAttribute("data-mplay"))));
  }

  /* ---------- TAB 6: ✨ MASTER CINEMA PROMPT ARCHITECT ---------- */
  function renderPromptsTab(app) {
    const chars = PROJECT.characters || [];
    const presets = window.KEMET_CATALOG.WARDROBE_PRESETS;
    app.innerHTML = `
      <div class="card card-gold">
        <span class="badge badge-gold">✨ مولّد البرومبتات السينمائية الاحترافية (Prompt Architect AI)</span>
        <h2 style="margin:6px 0 4px;font-size:1.3rem">اصنع برومبت هوليوودي دقيق لـ FLUX.2 · Vidu Q4 · Dreamina · Kling · LTX-Video · Wan 2.1</h2>
        <div class="grid-2">
          <div>
            <label class="field-label">اختر الشخصية (تُدمج بصمة الوش المثبّتة تلقائيًا!)</label>
            <select id="paChar" class="sel">
              ${chars.map((c) => `<option value="${c.id}">${esc(c.name)} — ${esc(c.role)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">اختر اللبس المطلوب في اللقطة</label>
            <select id="paOutfit" class="sel">
              ${presets.map((p) => `<option value="${esc(p.en)}">${esc(p.ar)}</option>`).join("")}
            </select>
          </div>
        </div>
        <label class="field-label">اوصف المشهد والحركة المطلوبة بالعربي</label>
        <textarea id="paIdea" class="txt" rows="3" placeholder="مثال: البطل بيدخل القاعة وهو غاضب وبيتكلم بحماس تحت إضاءة ذهبية وكاميرا بتقرب ببطء على وشه..."></textarea>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-gold" id="paBuildBtn">✨ ولّد باقة البرومبتات الأربعة الآن</button>
          <button type="button" class="btn btn-teal btn-sm" id="paGenImgNowBtn">🎨 ولّد صورة هذا البرومبت فورًا داخل كميت</button>
        </div>
      </div>

      <div id="paOutputBox" class="card ${LAST_PROMPT_PACK ? "" : "hidden"}">
        ${LAST_PROMPT_PACK ? renderPromptPackHTML(LAST_PROMPT_PACK) : ""}
      </div>
      <div id="paImgPreview" class="card hidden" style="text-align:center"></div>`;

    const buildLocalPack = (c, outfitEn, idea) => ({
      image_prompt_en: `${c?.visualDnaEn || "Photorealistic Egyptian actor"}, wearing ${outfitEn}, scene action: ${idea}, 35mm cinema still, 85mm f/1.4 lens, dramatic volumetric lighting, ultra realistic skin texture, 8k`,
      wardrobe_swap_prompt_en: `Keep the EXACT same face, age, hair, and identity from reference image 0 (${c?.name || "actor"}). Change ONLY clothing to ${outfitEn}. Egyptian cinematic setting, photorealistic film lighting`,
      video_motion_prompt_en: `Slow cinematic dolly-in camera movement, the Egyptian actor speaks intensely with natural lip movement, realistic blinking, subtle head gesture, zero face distortion, 24fps film grain`,
      negative_prompt_en: `cartoon, anime, 3d render, face morphing, deformed hands, extra fingers, blurry, watermark, text, logo`,
      director_notes_ar: `استخدم لقطة قريبة (Close-Up) مع إضاءة جانبية دافئة، وابدأ المشهد بمؤثر Dramatic Boom عشان المشاهد يندمج مع تعبيرات الوش!`,
    });

    document.getElementById("paBuildBtn")?.addEventListener("click", async () => {
      const c = chars.find((x) => x.id === document.getElementById("paChar").value) || chars[0];
      const outfitEn = document.getElementById("paOutfit").value;
      const idea = document.getElementById("paIdea").value.trim() || "مواجهة درامية مصرية قوية";
      const out = document.getElementById("paOutputBox");
      out.classList.remove("hidden");
      out.innerHTML = `<div class="muted">✨ جاري هندسة البرومبتات السينمائية...</div>`;
      let pack = null;
      try {
        const r = await fetch("/api/cinema-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "prompt_architect", prompt: idea, visualDnaEn: c?.visualDnaEn || "", outfit: outfitEn }),
        });
        const j = await r.json();
        if (j?.ok && j.data) pack = j.data;
      } catch (_) {}
      LAST_PROMPT_PACK = pack || buildLocalPack(c, outfitEn, idea);
      out.innerHTML = renderPromptPackHTML(LAST_PROMPT_PACK);
      bindCopyButtons(out);
    });

    document.getElementById("paGenImgNowBtn")?.addEventListener("click", async () => {
      const c = chars.find((x) => x.id === document.getElementById("paChar").value) || chars[0];
      const outfitEn = document.getElementById("paOutfit").value;
      const idea = document.getElementById("paIdea").value.trim() || "Egyptian drama scene";
      const prompt = LAST_PROMPT_PACK?.image_prompt_en || buildLocalPack(c, outfitEn, idea).image_prompt_en;
      const prev = document.getElementById("paImgPreview");
      prev.classList.remove("hidden");
      prev.innerHTML = `<div class="muted">🎨 جاري توليد الصورة الاحترافية عبر FLUX...</div>`;
      const res = await generateAiImage({ prompt, referenceImage: c?.photo || "", seed: c?.seed || 123456 });
      prev.innerHTML = res.ok
        ? `<span class="badge badge-gold">✅ تم التوليد عبر ${esc(res.provider)}</span><div style="margin-top:10px"><img src="${res.image}" style="max-width:100%;max-height:420px;border-radius:12px;border:2px solid var(--gold)" /></div>`
        : `<div class="muted">${esc(res.error)}</div>`;
    });

    if (LAST_PROMPT_PACK) bindCopyButtons(document.getElementById("paOutputBox"));
  }

  function renderPromptPackHTML(p) {
    const blocks = [
      ["🎨 ١. برومبت توليد الصورة والمشهد (FLUX / Midjourney)", p.image_prompt_en],
      ["👗 ٢. برومبت تغيير اللبس مع تثبيت نفس الوش (FLUX.2 / Vidu)", p.wardrobe_swap_prompt_en],
      ["🎥 ٣. برومبت تحريك الصورة لفيديو سينمائي (Vidu / Dreamina / LTX / Wan)", p.video_motion_prompt_en],
      ["🚫 ٤. البرومبت السلبي (Negative Prompt)", p.negative_prompt_en],
    ];
    return `
      <div class="sub-box" style="margin-bottom:10px;border-right:4px solid var(--gold)"><strong>🎬 رؤية المخرج:</strong> ${esc(p.director_notes_ar || "")}</div>
      <div class="grid-2">
        ${blocks.map(([title, val]) => `
          <div class="sub-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
              <strong>${title}</strong>
              <button type="button" class="btn btn-outline btn-sm" data-cp="${esc(val || "")}">📋 نسخ</button>
            </div>
            <div class="ltr muted" style="font-size:0.82rem;word-break:break-word">${esc(val || "")}</div>
          </div>`).join("")}
      </div>`;
  }

  function bindCopyButtons(root) {
    root?.querySelectorAll("[data-cp]").forEach((b) => b.addEventListener("click", () => {
      try { navigator.clipboard.writeText(b.getAttribute("data-cp")); } catch (_) {}
      showToast("📋 تم نسخ البرومبت!");
    }));
  }

  /* ---------- TAB 7: ☁️ FREE CLOUD GPU & DAILY FREE AI VIDEO PLATFORMS ---------- */
  function renderCloudGpuTab(app) {
    const gpuUrl = getGpuUrl();
    const curScene = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
    const hub = window.KEMET_CATALOG.FREE_VIDEO_HUB;

    app.innerHTML = `
      <div class="card card-gold">
        <span class="badge badge-gold">☁️ سيرفر GPU سحابي مجاني ١٠٠٪ (Kaggle 32GB · ٣٠ ساعة/أسبوع + Google Colab T4)</span>
        <h2 style="margin:6px 0 4px;font-size:1.3rem">اربط تابلتك الـ ٤ جيجا والأوبو الـ ١٦ جيجا بكروت NVIDIA سحابية مجانية!</h2>
        <p class="muted" style="margin:0 0 12px">نزّل ملف النوتبوك الجاهز تحت ← افتحه بحسابك على <strong>Kaggle (32GB مجانًا بدون فيزا!)</strong> أو <strong>Google Colab</strong> ← اضغط Run ← الصق الرابط اللي هيطلعلك هنا، وكميت هيبعتله الصور والأصوات المصرية أوتوماتيك عشان يشغّل <strong>MuseTalk Lip-Sync + LivePortrait + LTX-Video</strong>!</p>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <input id="gpuUrlInp" class="inp ltr" style="flex:1;min-width:240px" value="${esc(gpuUrl)}" placeholder="https://xxxx-xxxx.trycloudflare.com" />
          <button type="button" class="btn btn-gold" id="saveGpuBtn">🔗 حفظ واختبار الربط</button>
          <a class="btn btn-teal" href="tools/kemet_free_gpu.ipynb" download="kemet_free_gpu.ipynb">⬇️ تحميل ملف GPU المجاني (.ipynb)</a>
        </div>
        <div id="gpuTestMsg" class="muted" style="font-weight:800"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px">🌍 كل مواقع توليد الفيديو والـ GPU المجانية (٢٠٢٦) — مربوطة ببرومبت المشهد الحالي!</h3>
        <div class="grid-2">
          ${hub.map((h) => `
            <div class="sub-box" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px">
              <div>
                <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap">
                  <strong>${esc(h.name)}</strong>
                  <span class="badge ${h.type === "gpu" ? "badge-gold" : "badge-teal"}">${esc(h.badge)}</span>
                </div>
                <p class="muted" style="margin:6px 0 0;font-size:0.82rem">${esc(h.desc)}</p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <a class="btn btn-gold btn-sm" href="${esc(h.url)}" target="_blank" rel="noopener">🚀 افتح الموقع الآن ←</a>
                <button type="button" class="btn btn-outline btn-sm" data-cp="${esc(curScene?.videoPromptEn || curScene?.imagePromptEn || "")}">📋 انسخ برومبت المشهد الحالي</button>
              </div>
            </div>`).join("")}
        </div>
      </div>`;

    bindCopyButtons(app);

    document.getElementById("saveGpuBtn")?.addEventListener("click", async () => {
      const u = document.getElementById("gpuUrlInp").value.trim();
      setGpuUrl(u);
      const msg = document.getElementById("gpuTestMsg");
      if (!u) { msg.textContent = "تم مسح رابط الـ GPU — يعمل التطبيق الآن بوضع Cloudflare AI + الوضع الأوفلاين."; return; }
      msg.textContent = "⏳ جاري اختبار الاتصال بسيرفر الـ GPU السحابي...";
      try {
        const r = await fetch(`${u.replace(/\/$/, "")}/health`);
        if (r.ok) {
          const j = await r.json();
          msg.textContent = `✅ متصل بنجاح بسيرفر GPU: ${j.gpu || "NVIDIA T4"} (${(j.models || []).join(" · ")})!`;
          showToast("🚀 تم ربط الـ GPU السحابي المجاني بنجاح!");
        } else throw new Error("HTTP " + r.status);
      } catch (_) {
        msg.textContent = "⚠️ تم حفظ الرابط، وتأكد إن خلية التشغيل (Run) شغالة حاليًا في Kaggle أو Google Colab.";
      }
    });
  }

  /* =========================================================================
   * GLOBAL INIT & PROJECT EXPORT/IMPORT TO SD CARD
   * ========================================================================= */
  function updateNetBadge() {
    const el = document.getElementById("netBadge");
    if (!el) return;
    el.textContent = navigator.onLine ? "🌐 أونلاين (AI + FLUX)" : "📴 أوفلاين (مونتاج + ٢٤ صوت)";
  }

  window.addEventListener("online", updateNetBadge);
  window.addEventListener("offline", updateNetBadge);

  window.addEventListener("DOMContentLoaded", () => {
    updateNetBadge();
    document.querySelectorAll(".stab").forEach((b) => b.addEventListener("click", () => {
      ACTIVE_TAB = b.getAttribute("data-tab");
      render();
    }));

    document.getElementById("exportProjBtn")?.addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(PROJECT, null, 2)], { type: "application/json" }));
      a.download = `kemet-series-ep${PROJECT.episodeNumber || 1}.kemet.json`;
      a.click();
      showToast("💾 تم حفظ ملف المسلسل بالكامل على جهازك / الميموري كارد!");
    });

    document.getElementById("importProjInp")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const parsed = JSON.parse(String(fr.result || ""));
          if (parsed && Array.isArray(parsed.characters) && Array.isArray(parsed.scenes)) {
            PROJECT = parsed;
            saveProject();
            showToast(`📂 تم فتح مسلسل «${PROJECT.seriesTitle}» بنجاح!`);
            render();
          } else showToast("❌ ملف المشروع غير صالح.");
        } catch (_) { showToast("❌ تعذر قراءة الملف."); }
      };
      fr.readAsText(f);
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    render();
  });
})();
