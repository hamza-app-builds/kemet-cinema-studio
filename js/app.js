/* =========================================================================
 * 🎬 كميت — KEMET Cinema AI Studio Controller v2.0 PRO (js/app.js)
 * 8 Integrated Egyptian AI Series Production Workspaces:
 *   1. autopilot : Single Prompt -> Full Series Auto-Filler + Zero-Touch Auto-Produce Pipeline + Multi-Season/Part Manager
 *   2. cast      : Casting Room (30 Ready Templates + Face Lock DNA + Upload/AI Portrait + 40 Egyptian Voices M01-F20)
 *   3. locations : Location Bible (60 Places × 8 Times × 8 Moods = 3,840+ Filming Locations + Series Location Lock!)
 *   4. wardrobe  : Costume & Accessories Studio (50 Outfits + 35 Accessories/Conditions with FLUX.2 Face Lock!)
 *   5. scenes    : Scenes, Dialogue, 3 VFX Modes (Manual/Auto-AI/Pre-Prompt), 8 Shot Framings, 6 Dynamic Lights + Continuity Checker
 *   6. director  : Live Cinema Monitor + Auto 30s Promo Trailer (M16) + Official HD Poster Studio + Printable Storyboard PDF + 18 SFX
 *   7. prompts   : Master Series Prompt Engine (Generate / Share / Download .kemet-prompt.json / Re-Import & Auto-Produce!)
 *   8. cloudgpu  : Free Cloud GPU Server Connector (Kaggle 32GB / Colab v2.0) + Free Daily AI Video Sites Hub
 * ========================================================================= */
(function () {
  "use strict";

  const PROJ_KEY = "kemet_cinema_project_v2";
  const GPU_KEY = "kemet_cinema_gpu_url_v1";

  let ACTIVE_TAB = "autopilot";
  let SELECTED_SCENE_IDX = 0;
  let SELECTED_WARDROBE_CHAR = "";
  let SELECTED_WARDROBE_SCENE = 0;
  let SELECTED_LOC_CAT = 0;
  let POSTER_RATIO = "16:9";
  let LAST_PROMPT_PACK = null;
  let PIPELINE_STATUS = { active: false, pct: 0, text: "" };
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
    showToast._t = setTimeout(() => el.classList.add("hidden"), 3800);
  }

  function defaultProject() {
    return {
      schemaVersion: "2.0-PRO",
      seriesTitle: "أولاد الصعيد: الثأر والدم",
      tagline: "لما السر القديم يطلع للنور، مفيش حد هيهرب من الحساب!",
      genre: "ملحمة صعيدية تشويقية",
      directorPreset: "saidi_epic",
      colorLut: "saidi_warm",
      aspectRatio: "16:9",
      musicMood: "saidi_oud",
      seasonNumber: 1,
      episodeNumber: 1,
      episodeTitle: "الحلقة الأولى: العودة إلى قنا",
      episodesArchive: [],
      locations: [
        {
          id: "loc1",
          nameAr: "دوار العمدة الكبير (قنا)",
          timeAr: "وقت الغروب الذهبي",
          moodAr: "دراما سينمائية فخمة",
          locked: true,
          seed: 771201,
          photo: "",
          promptEn: "Photorealistic 35mm cinematic establishing shot of grand traditional Upper Egypt chieftain courtyard (dawwar) with arches and wooden benches, warm golden hour sunset lighting, high-budget Egyptian Ramadan drama cinematography, no people, 8k",
        },
        {
          id: "loc2",
          nameAr: "زقاق ضيق مبلل بالمطر (القاهرة)",
          timeAr: "ليلة ممطرة رطبة",
          moodAr: "غموض وتشويق بوليسي",
          locked: true,
          seed: 882314,
          photo: "",
          promptEn: "Photorealistic 35mm cinematic establishing shot of narrow dark Cairo back alley with wet glistening pavement, heavy rainy night with wet glowing reflections, high-contrast noir thriller shadows, no people, 8k",
        },
      ],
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
          locationId: "loc1",
          location: "دوار العمدة الكبير (قنا)",
          timeOfDay: "وقت الغروب الذهبي",
          cameraMove: "slow_zoom_in",
          shotType: "establishing_wide",
          vfxMode: "pre_prompt",
          weatherVfx: "dust_motes",
          dynamicLight: "golden_sunset",
          colorLut: "saidi_warm",
          musicMood: "saidi_oud",
          sfxCue: "dramatic_boom",
          outfitOverrides: { c1: "بدلة رسمية كحلي (لسه واصل من القاهرة)", c2: "جلباب صعيدي بيج فاخر وعباءة" },
          outfitOverridesEn: { c1: "wearing tailored navy business suit", c2: "wearing beige Upper Egyptian galabeya and brown cloak" },
          accessoryOverrides: { c1: "شنطة جلد / شنطة فلوس", c2: "عصا / شوم صعيدي في يده" },
          accessoryOverridesEn: { c1: "carrying a heavy black leather briefcase", c2: "holding a traditional wooden Upper Egyptian nabboot cane" },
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
          title: "المشهد ٢: المكالمة والتهديد تحت المطر",
          locationId: "loc2",
          location: "زقاق ضيق مبلل بالمطر (القاهرة)",
          timeOfDay: "ليلة ممطرة رطبة",
          cameraMove: "handheld_action",
          shotType: "split_phone",
          vfxMode: "auto_ai",
          weatherVfx: "rain",
          dynamicLight: "police_strobe",
          colorLut: "dark_cinema",
          musicMood: "drama_tense",
          sfxCue: "phone_ring",
          outfitOverrides: { c1: "جلباب صعيدي أسود وشال صوف", c4: "جاكيت جلد أسود مبلل بالمطر" },
          outfitOverridesEn: { c1: "wearing dark black Upper Egyptian galabeya and wool shawl", c4: "wearing rain-soaked black leather jacket" },
          accessoryOverrides: { c1: "ممسك بالموبايل في مكالمة عاجلة", c4: "شعر ووجه مبلل بالمطر والعرق" },
          accessoryOverridesEn: { c1: "holding a smartphone to ear during an urgent tense phone call", c4: "with rain-soaked hair and water droplets glistening on face" },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: "Moody night alley in Egypt during heavy rain, wet cobblestones reflecting amber streetlights, cinematic noir 35mm film still",
          videoPromptEn: "Handheld dramatic night rain camera, two actors confronting each other with intense speaking expressions, raindrops glistening, 24fps",
          dialogue: [
            { charId: "c4", lineAr: "ألو؟ فوق لنفسك يا زميلي! البوليس والمباحث في كل مكان والحاج غنيم بعتني أقولك تلم هدومك وترجع!", emotion: "تهديد شوارعي", acousticEnv: "phone" },
            { charId: "c1", lineAr: "قول للي بعتك يا شيكا: منصور الهواري ما بيتهددش، والملف اللي بيدور عليه بقى في إيدي!", emotion: "واثق ومشتعل", acousticEnv: "phone" },
          ],
        },
      ],
    };
  }

  function ensureProjectDefaults(p) {
    const def = defaultProject();
    const out = Object.assign({}, def, p || {});
    if (!Array.isArray(out.characters) || !out.characters.length) out.characters = def.characters;
    if (!Array.isArray(out.scenes) || !out.scenes.length) out.scenes = def.scenes;
    if (!Array.isArray(out.locations) || !out.locations.length) out.locations = def.locations;
    if (!Array.isArray(out.episodesArchive)) out.episodesArchive = [];
    if (!out.seasonNumber) out.seasonNumber = 1;
    out.scenes.forEach((sc) => {
      if (!sc.vfxMode) sc.vfxMode = "manual";
      if (!sc.dynamicLight) sc.dynamicLight = "none";
      if (!sc.shotType) sc.shotType = "close_up";
      if (!sc.outfitOverrides) sc.outfitOverrides = {};
      if (!sc.outfitOverridesEn) sc.outfitOverridesEn = {};
      if (!sc.accessoryOverrides) sc.accessoryOverrides = {};
      if (!sc.accessoryOverridesEn) sc.accessoryOverridesEn = {};
      if (!sc.wardrobeImages) sc.wardrobeImages = {};
      if (!Array.isArray(sc.dialogue)) sc.dialogue = [];
    });
    return out;
  }

  function loadProject() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROJ_KEY) || localStorage.getItem("kemet_cinema_project_v1") || "null");
      if (raw && Array.isArray(raw.characters) && Array.isArray(raw.scenes)) return ensureProjectDefaults(raw);
    } catch (_) {}
    return defaultProject();
  }

  function saveProject() {
    try {
      localStorage.setItem(PROJ_KEY, JSON.stringify(PROJECT));
    } catch (_) {
      showToast("⚠️ المساحة المحلية ممتلئة — احفظ نسخة من زر «💾 حفظ» على الميموري كارد!");
    }
  }

  function getGpuUrl() { return (localStorage.getItem(GPU_KEY) || "").trim(); }
  function setGpuUrl(u) { localStorage.setItem(GPU_KEY, String(u || "").trim()); }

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
    const isAlex = /إسكندر|اسكندر|بحر|ميناء/i.test(low);
    const isMed = /مستشف|طبيب|طوارئ|دكتور|ممرض/i.test(low);

    const preset = isComedy ? "family_comedy" : isPolice ? "police_thriller" : isHorror ? "egypt_horror" : isShaabi ? "ramadan_shaabi" : isPharaoh ? "pharaonic_hist" : "saidi_epic";
    const prObj = (window.KEMET_CATALOG?.DIRECTOR_PRESETS || []).find((x) => x.id === preset) || window.KEMET_CATALOG.DIRECTOR_PRESETS[0];

    const pickTpl = (names) => {
      const tpls = window.KEMET_CATALOG?.CAST_TEMPLATES || [];
      return names.map((nm, i) => {
        const t = tpls.find((x) => x.name.includes(nm)) || tpls[i] || tpls[0];
        return {
          id: `c${i + 1}`,
          name: t.name,
          role: t.role,
          gender: t.gender,
          dialect: t.dialect,
          voiceId: t.voiceId,
          age: "32",
          defaultOutfit: t.outfit,
          defaultOutfitEn: t.outfitEn,
          visualDnaEn: `Photorealistic cinematic portrait of ${t.dna}, 85mm lens, dramatic lighting, ultra detailed`,
          seed: 310000 + i * 71231,
          photo: "",
        };
      });
    };

    const chars = isComedy
      ? pickTpl(["كريم الكوميدي", "أم كريم", "نور الكوميدية", "عم حسن"])
      : isShaabi
      ? pickTpl(["المعلم جابر", "شيكا المسجّل", "المُعلّمة رضا", "بُندق"])
      : isPolice
      ? pickTpl(["المقدم طارق", "كمال بيه", "الأستاذة مريم", "شيكا"])
      : isHorror
      ? pickTpl(["د. شريف", "المذيعة رنا", "العرافة أم هاشم"])
      : isAlex
      ? pickTpl(["حمادة الإسكندراني", "المُعلّمة رضا", "كمال بيه"])
      : isMed
      ? pickTpl(["د. شريف", "سلمى", "المقدم طارق"])
      : pickTpl(["منصور الصعيدي", "الحاج غنيم", "الشيخة نفيسة", "شيكا"]);

    const loc1Name = isComedy ? "صالة شقة مصرية دافئة" : isPolice ? "غرفة تحقيق مباحث بمصباح واحد" : isHorror ? "قصر مهجور مسكون بالضباب" : isShaabi ? "قهوة بلدي في حارة مصرية" : isPharaoh ? "معبد الكرنك الفرعوني بالمشاعل" : isAlex ? "ميناء صيد ومراكب الإسكندرية" : isMed ? "غرفة عمليات وعناية مركزة" : "دوار العمدة الكبير (قنا)";
    const loc2Name = isPolice || isShaabi ? "زقاق ضيق مبلل بالمطر" : "كورنيش النيل وكوبري قصر النيل";
    const locs = [
      { id: "loc1", nameAr: loc1Name, timeAr: isPolice || isHorror ? "ليلة ممطرة رطبة" : "وقت الغروب الذهبي", moodAr: prObj.name, locked: true, seed: 551100, photo: "", promptEn: `Photorealistic 35mm cinematic establishing shot in Egypt (${loc1Name}), ${prObj.name} atmosphere, dramatic lighting, no people, 8k` },
      { id: "loc2", nameAr: loc2Name, timeAr: "ليلاً في الظلام", moodAr: "غموض وتشويق بوليسي", locked: true, seed: 662200, photo: "", promptEn: `Photorealistic 35mm cinematic establishing shot in Egypt (${loc2Name}) at night, glowing reflections, no people, 8k` },
    ];

    const titleShort = promptText.split(/[:،.!\n]/)[0].trim().slice(0, 42) || "مسلسل كميت الجديد";
    return ensureProjectDefaults({
      seriesTitle: titleShort,
      tagline: promptText.slice(0, 95),
      genre: prObj.name,
      directorPreset: prObj.id,
      colorLut: prObj.lut,
      aspectRatio: prObj.ratio,
      musicMood: prObj.music,
      seasonNumber: 1,
      episodeNumber: 1,
      episodeTitle: `الحلقة الأولى: بداية ${titleShort}`,
      locations: locs,
      characters: chars,
      scenes: [
        {
          id: "s1",
          title: "المشهد ١: الشرارة الأولى",
          locationId: "loc1",
          location: loc1Name,
          timeOfDay: locs[0].timeAr,
          cameraMove: "slow_zoom_in",
          shotType: "establishing_wide",
          vfxMode: "pre_prompt",
          weatherVfx: prObj.vfx,
          dynamicLight: isPolice ? "police_strobe" : isHorror ? "lightning_flash" : "golden_sunset",
          colorLut: prObj.lut,
          musicMood: prObj.music,
          sfxCue: isComedy ? "comedy_boing" : "dramatic_boom",
          outfitOverrides: { [chars[0].id]: chars[0].defaultOutfit, [chars[1].id]: chars[1].defaultOutfit },
          outfitOverridesEn: { [chars[0].id]: chars[0].defaultOutfitEn, [chars[1].id]: chars[1].defaultOutfitEn },
          accessoryOverrides: {},
          accessoryOverridesEn: {},
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: locs[0].promptEn,
          videoPromptEn: `Slow cinematic dolly-in, Egyptian actors speaking intensely with natural blinking and lip-sync, 24fps film grain`,
          dialogue: [
            { charId: chars[0].id, lineAr: isComedy ? "اسمعيني يا ماما قبل ما تزعقي، أنا عندي خطة عبقرية هتحل كل حاجة النهارده!" : "كفاية كلام لحد هنا… الحقيقة اللي مخبيينها طول السنين دي آن الأوان تتكشف!", emotion: isComedy ? "متحمس" : "حازم", acousticEnv: "normal" },
            { charId: chars[1].id, lineAr: isComedy ? "يا لهوي من خططك! آخر مرة سمعت كلامك البيت كله اتقلب على دماغنا!" : "إنت بتلعب بالنار ومش عارف بتقف قدام مين… اسمع الكلام وامشي من هنا دلوقتي!", emotion: isComedy ? "مصدومة" : "تهديد", acousticEnv: "normal" },
            { charId: (chars[2] || chars[0]).id, lineAr: "اللعبة لسه بتبدأ، واللي جاي مفيش حد عامل حسابه عليه!", emotion: "حاسمة", acousticEnv: "normal" },
          ],
        },
        {
          id: "s2",
          title: "المشهد ٢: المكالمة الحاسمة والمواجهة",
          locationId: "loc2",
          location: loc2Name,
          timeOfDay: "ليلاً",
          cameraMove: "dolly_dramatic",
          shotType: isPolice ? "split_phone" : "two_shot",
          vfxMode: "auto_ai",
          weatherVfx: isPolice || isHorror ? "rain" : "dust_motes",
          dynamicLight: isPolice ? "police_strobe" : "neon_pulse",
          colorLut: prObj.lut,
          musicMood: prObj.music,
          sfxCue: isPolice ? "phone_ring" : "heartbeat",
          outfitOverrides: { [chars[0].id]: "جاكيت داكن للمشهد الليلي", [chars[1].id]: chars[1].defaultOutfit },
          outfitOverridesEn: { [chars[0].id]: "wearing dark night jacket", [chars[1].id]: chars[1].defaultOutfitEn },
          accessoryOverrides: { [chars[0].id]: "ممسك بالموبايل في مكالمة عاجلة" },
          accessoryOverridesEn: { [chars[0].id]: "holding a smartphone to ear during an urgent call" },
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: locs[1].promptEn,
          videoPromptEn: `Two-shot dramatic conversation, alternating intense glances and speaking movement, 24fps film`,
          dialogue: [
            { charId: chars[1].id, lineAr: "تفتكر إنك كسبت الجولة دي؟ استنى بس لما تشوف المفاجأة اللي مستنياك في الحلقة الجاية!", emotion: "ماكر", acousticEnv: isPolice ? "phone" : "normal" },
            { charId: chars[0].id, lineAr: "أنا مستعد لكل حاجة… ومش هرجع خطوة لورا مهما حصل!", emotion: "واثق", acousticEnv: isPolice ? "phone" : "normal" },
          ],
        },
      ],
    });
  }

  /* =========================================================================
   * MASTER SERIES PROMPT PACK BUILDER (Export / Share / Re-Import Zero-Touch!)
   * ========================================================================= */
  function buildMasterPromptPackage(proj) {
    const cleanCast = (proj.characters || []).map((c) => ({
      id: c.id, name: c.name, role: c.role, gender: c.gender, dialect: c.dialect,
      voiceId: c.voiceId, age: c.age, defaultOutfit: c.defaultOutfit,
      defaultOutfitEn: c.defaultOutfitEn, visualDnaEn: c.visualDnaEn, seed: c.seed,
    }));
    const cleanLocs = (proj.locations || []).map((l) => ({
      id: l.id, nameAr: l.nameAr, timeAr: l.timeAr, moodAr: l.moodAr,
      locked: !!l.locked, seed: l.seed, promptEn: l.promptEn,
    }));
    const cleanScenes = (proj.scenes || []).map((s) => ({
      id: s.id, title: s.title, locationId: s.locationId, location: s.location,
      timeOfDay: s.timeOfDay, cameraMove: s.cameraMove, shotType: s.shotType,
      vfxMode: s.vfxMode || "pre_prompt", weatherVfx: s.weatherVfx, dynamicLight: s.dynamicLight || "none",
      colorLut: s.colorLut, musicMood: s.musicMood, sfxCue: s.sfxCue,
      outfitOverrides: s.outfitOverrides || {}, outfitOverridesEn: s.outfitOverridesEn || {},
      accessoryOverrides: s.accessoryOverrides || {}, accessoryOverridesEn: s.accessoryOverridesEn || {},
      imagePromptEn: s.imagePromptEn, videoPromptEn: s.videoPromptEn,
      dialogue: (s.dialogue || []).map((d) => ({ charId: d.charId, lineAr: d.lineAr, emotion: d.emotion, acousticEnv: d.acousticEnv })),
    }));
    return {
      kemetMasterPrompt: "2.0-PRO",
      seriesTitle: proj.seriesTitle,
      tagline: proj.tagline,
      genre: proj.genre,
      directorPreset: proj.directorPreset,
      colorLut: proj.colorLut,
      aspectRatio: proj.aspectRatio,
      musicMood: proj.musicMood,
      seasonNumber: proj.seasonNumber || 1,
      episodeNumber: proj.episodeNumber || 1,
      episodeTitle: proj.episodeTitle,
      locations: cleanLocs,
      characters: cleanCast,
      scenes: cleanScenes,
    };
  }

  function buildHumanReadableMasterPrompt(proj) {
    const castTxt = (proj.characters || []).map((c, i) => `${i + 1}) ${c.name} (${c.role}) · صوت ${c.voiceId} · لهجة ${c.dialect} · لبس: ${c.defaultOutfit}`).join("\n");
    const locTxt = (proj.locations || []).map((l, i) => `${i + 1}) ${l.nameAr} (${l.timeAr} · ${l.moodAr}) ${l.locked ? "[مثبّت 🔒]" : ""}`).join("\n");
    const scTxt = (proj.scenes || []).map((s, i) => {
      const d = (s.dialogue || []).map((ln) => {
        const sp = (proj.characters || []).find((c) => c.id === ln.charId);
        return `   - ${sp?.name || "ممثل"} (${ln.emotion || "طبيعي"}): "${ln.lineAr}"`;
      }).join("\n");
      return `المشهد ${i + 1}: ${s.title} | 📍 ${s.location} | 🎥 ${s.shotType} | ✨ ${s.weatherVfx}\n${d}`;
    }).join("\n\n");

    return `🎬 برومبت كميت الماستر (KEMET MASTER PROMPT v2.0 PRO)
المسلسل: ${proj.seriesTitle} — الموسم ${proj.seasonNumber || 1} — ${proj.episodeTitle}
النوع: ${proj.genre} | المقاس: ${proj.aspectRatio} | الألوان: ${proj.colorLut}

👥 الأبطال المثبّتين:
${castTxt}

📍 لوكيشنات التصوير:
${locTxt}

📝 المشاهد والحوار:
${scTxt}`;
  }

  /* =========================================================================
   * IMAGE GENERATOR (Cloud GPU -> Cloudflare FLUX.2 / FLUX.1 -> Pollinations)
   * ========================================================================= */
  async function generateCinemaImage({ prompt, referenceImage = "", seed = 441821, width = 768, height = 768, isLocation = false }) {
    const gpuUrl = getGpuUrl();
    if (gpuUrl) {
      try {
        const ep = isLocation ? "/generate-location" : "/generate-image";
        const r = await fetch(`${gpuUrl.replace(/\/$/, "")}${ep}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, reference_image: referenceImage, seed, width, height }),
        });
        if (r.ok) {
          const j = await r.json();
          if (j && j.image) return { ok: true, image: j.image, provider: "Cloud GPU (Kaggle/Colab v2.0)" };
        }
      } catch (_) {}
    }

    try {
      const r = await fetch("/api/cinema-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, referenceImage, seed, width, height }),
      });
      if (r.ok) {
        const j = await r.json();
        if (j && j.ok && j.image) return { ok: true, image: j.image, provider: j.provider || "Cloudflare FLUX" };
      }
    } catch (_) {}

    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 550))}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
    return { ok: true, image: url, provider: "Pollinations FLUX (Free)" };
  }

  /* =========================================================================
   * ZERO-TOUCH AUTO-PRODUCE PIPELINE (Prompt/JSON -> Cast + Portraits + Locations + Scenes!)
   * ========================================================================= */
  async function runZeroTouchPipeline(rawInput, autoGenImages = true) {
    const setProg = (pct, text) => {
      PIPELINE_STATUS = { active: true, pct, text };
      const bar = document.getElementById("pipeFill");
      const lbl = document.getElementById("pipeLbl");
      if (bar) bar.style.width = `${pct}%`;
      if (lbl) lbl.textContent = text;
    };

    try {
      setProg(12, "⚡ المرحلة ١/٥: تحليل البرومبت وتوزيع الشخصيات والأصوات واللوكيشنات...");
      let parsedJson = null;
      const trimmed = String(rawInput || "").trim();
      if (trimmed.startsWith("{")) {
        try { parsedJson = JSON.parse(trimmed); } catch (_) {}
      }

      if (parsedJson && Array.isArray(parsedJson.characters) && Array.isArray(parsedJson.scenes)) {
        PROJECT = ensureProjectDefaults(parsedJson);
      } else {
        let filled = null;
        try {
          const r = await fetch("/api/cinema-ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "auto_series_from_prompt", prompt: trimmed }),
          });
          const j = await r.json();
          if (j && j.ok && j.data && Array.isArray(j.data.characters)) filled = j.data;
        } catch (_) {}

        if (filled) {
          filled.characters = filled.characters.map((c, i) => ({
            ...c, id: c.id || `c${i + 1}`, seed: Number(c.seed) || (440000 + i * 71231), photo: "",
          }));
          if (Array.isArray(filled.locations)) {
            filled.locations = filled.locations.map((l, i) => ({
              ...l, id: l.id || `loc${i + 1}`, locked: l.locked !== false, seed: Number(l.seed) || (770000 + i * 51123), photo: "",
            }));
          }
          PROJECT = ensureProjectDefaults(filled);
        } else {
          PROJECT = buildOfflineSeriesFromPrompt(trimmed);
        }
      }
      SELECTED_SCENE_IDX = 0;
      saveProject();

      if (autoGenImages && navigator.onLine) {
        setProg(38, "🎨 المرحلة ٢/٥: توليد وتثبيت صور الأبطال بالذكاء الصناعي (FLUX)...");
        for (let i = 0; i < PROJECT.characters.length; i++) {
          const ch = PROJECT.characters[i];
          if (!ch.photo) {
            setProg(38 + Math.round((i / Math.max(1, PROJECT.characters.length)) * 24), `🎨 توليد صورة البطل: ${ch.name}...`);
            const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "authentic Egyptian cinema wardrobe"}, photorealistic 35mm cinema still, sharp focus, 8k`;
            const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821, width: 768, height: 768 });
            if (res.ok && res.image) ch.photo = res.image;
          }
        }
        saveProject();

        setProg(66, "📍 المرحلة ٣/٥: توليد وتثبيت صور لوكيشنات التصوير (16:9)...");
        for (let i = 0; i < PROJECT.locations.length; i++) {
          const loc = PROJECT.locations[i];
          if (!loc.photo) {
            setProg(66 + Math.round((i / Math.max(1, PROJECT.locations.length)) * 20), `📍 توليد ديكور لوكيشن: ${loc.nameAr}...`);
            const res = await generateCinemaImage({ prompt: loc.promptEn, seed: loc.seed || 771201, width: 896, height: 512, isLocation: true });
            if (res.ok && res.image) loc.photo = res.image;
          }
        }
        saveProject();
      }

      setProg(90, "✨ المرحلة ٤/٥: ضبط المؤثرات والكادرات والترابط الدرامي...");
      runContinuityAutoFix(false);
      saveProject();

      setProg(100, "✅ المرحلة ٥/٥: المسلسل جاهز بالكامل للعرض والتصدير والبرومو والبوستر!");
      PIPELINE_STATUS.active = false;
      showToast(`🎉 تم إنتاج «${PROJECT.seriesTitle}» بالكامل تلقائيًا! انتقل للإخراج والتصدير أو عدّل أي تفاصيل.`);
      render();
    } catch (err) {
      PIPELINE_STATUS.active = false;
      showToast(`⚠️ حدث خطأ أثناء الإنتاج التلقائي: ${err.message || err}`);
      render();
    }
  }

  /* =========================================================================
   * AI CONTINUITY CHECKER & AUTO-FIX
   * ========================================================================= */
  function analyzeContinuity() {
    const issues = [];
    const voiceMap = new Map();
    (PROJECT.characters || []).forEach((c) => {
      if (!c.photo) issues.push({ type: "no_photo", text: `الشخصية «${c.name}» بدون صورة مثبّتة بعد (ولّد صورة AI أو ارفع صورة).` });
      if (voiceMap.has(c.voiceId)) {
        issues.push({ type: "dup_voice", charId: c.id, text: `تكرار الصوت (${c.voiceId}) بين «${voiceMap.get(c.voiceId)}» و«${c.name}» — يفضل صوت مميز لكل بطل.` });
      } else voiceMap.set(c.voiceId, c.name);
    });
    const lockedLocs = (PROJECT.locations || []).filter((l) => l.locked);
    if (!lockedLocs.length) issues.push({ type: "no_locked_loc", text: "لا يوجد لوكيشن مثبّت (Locked) للمسلسل — ثبّت لوكيشن رئيسي لتوحيد الديكور." });
    (PROJECT.scenes || []).forEach((s, idx) => {
      if (!s.locationId && PROJECT.locations[0]) issues.push({ type: "scene_loc", sceneIdx: idx, text: `المشهد ${idx + 1} («${s.title}») غير مربوط بلوكيشن من قاعدة اللوكيشنات.` });
      if (!s.dialogue || !s.dialogue.length) issues.push({ type: "empty_dial", sceneIdx: idx, text: `المشهد ${idx + 1} لا يحتوي على جمل حوار بعد.` });
    });
    return issues;
  }

  function runContinuityAutoFix(notify = true) {
    const voices = window.KEMET_CATALOG?.VOICES || [];
    const used = new Set();
    (PROJECT.characters || []).forEach((c) => {
      if (used.has(c.voiceId)) {
        const alt = voices.find((v) => v.gender === c.gender && !used.has(v.id)) || voices.find((v) => !used.has(v.id));
        if (alt) c.voiceId = alt.id;
      }
      used.add(c.voiceId);
    });
    if (PROJECT.locations.length && !PROJECT.locations.some((l) => l.locked)) PROJECT.locations[0].locked = true;
    const defLoc = PROJECT.locations.find((l) => l.locked) || PROJECT.locations[0];
    (PROJECT.scenes || []).forEach((s) => {
      if (!s.locationId && defLoc) { s.locationId = defLoc.id; if (!s.location) s.location = defLoc.nameAr; }
    });
    saveProject();
    if (notify) { showToast("✅ تم إصلاح الترابط الدرامي (توحيد اللوكيشن وفصل الأصوات المكررة) تلقائيًا!"); render(); }
  }

  /* =========================================================================
   * COMPRESS UPLOADED IMAGE FOR 4GB TABLET RAM SAFETY
   * ========================================================================= */
  function compressImageFile(file, maxW = 720) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const scale = Math.min(1, maxW / Math.max(im.width, im.height));
          const c = document.createElement("canvas");
          c.width = Math.round(im.width * scale);
          c.height = Math.round(im.height * scale);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.84));
        };
        im.onerror = reject;
        im.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* =========================================================================
   * PRINTABLE STORYBOARD SCRIPT (A4 PDF / Print Dialog)
   * ========================================================================= */
  function printStoryboardPdf() {
    const win = window.open("", "_blank");
    if (!win) { showToast("⚠️ اسمح بفتح النوافذ المنبثقة لطباعة سيناريو الإخراج PDF."); return; }
    const castRows = PROJECT.characters.map((c) => `
      <div style="border:1px solid #cbd5e1;border-radius:10px;padding:8px;text-align:center;width:155px">
        ${c.photo ? `<img src="${c.photo}" style="width:100%;height:110px;object-fit:cover;border-radius:8px"/>` : `<div style="height:110px;background:#e2e8f0;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800">${esc(c.name)}</div>`}
        <div style="font-weight:900;margin-top:4px">${esc(c.name)}</div>
        <div style="font-size:11px;color:#475569">${esc(c.role)} · صوت ${esc(c.voiceId)}</div>
      </div>`).join("");

    const sceneBlocks = PROJECT.scenes.map((s, idx) => `
      <div style="border:2px solid #0f172a;border-radius:12px;padding:12px;margin-bottom:14px;page-break-inside:avoid">
        <div style="display:flex;justify-content:space-between;background:#f8fafc;padding:6px 10px;border-radius:8px;margin-bottom:8px">
          <strong>${idx + 1}. ${esc(s.title)}</strong>
          <span>📍 ${esc(s.location)} · ⏰ ${esc(s.timeOfDay)} · 🎥 ${esc(s.shotType)}</span>
        </div>
        <div style="font-size:12px;color:#334155;margin-bottom:8px">
          👗 الملابس: ${Object.entries(s.outfitOverrides || {}).map(([cid, o]) => `${PROJECT.characters.find((x) => x.id === cid)?.name || cid}: ${o}`).join(" | ") || "اللبس الأساسي"}
        </div>
        ${(s.dialogue || []).map((d) => {
          const sp = PROJECT.characters.find((x) => x.id === d.charId);
          return `<div style="padding:5px 8px;border-right:4px solid #d97706;margin-bottom:5px;background:#fffbeb">
            <strong>${esc(sp?.name || "ممثل")}</strong> <small>(${esc(d.emotion || "طبيعي")} · ${esc(sp?.voiceId || "")})</small>: ${esc(d.lineAr)}
          </div>`;
        }).join("")}
      </div>`).join("");

    win.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>سيناريو ${esc(PROJECT.seriesTitle)}</title>
      <style>body{font-family:Cairo,Tahoma,sans-serif;padding:24px;color:#0f172a;line-height:1.6} @media print{.no-print{display:none}}</style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #d97706;padding-bottom:10px;margin-bottom:16px">
        <div>
          <h1 style="margin:0;color:#92400e">🎬 ${esc(PROJECT.seriesTitle)} — الموسم ${PROJECT.seasonNumber || 1}</h1>
          <div>${esc(PROJECT.episodeTitle)} · ${esc(PROJECT.genre)}</div>
        </div>
        <button class="no-print" onclick="window.print()" style="padding:10px 18px;background:#d97706;color:#fff;border:0;border-radius:8px;font-weight:900;cursor:pointer">🖨️ طباعة / حفظ PDF</button>
      </div>
      <h3>👥 الأبطال المثبّتين (${PROJECT.characters.length})</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">${castRows}</div>
      <h3>📝 مشاهد الإخراج والستوري بورد (${PROJECT.scenes.length})</h3>
      ${sceneBlocks}
      <div style="text-align:center;color:#64748b;font-size:12px;margin-top:20px">🏺 إنتاج استوديو كميت للسينما بالذكاء الصناعي — KEMET Cinema AI v2.0 PRO</div>
      </body></html>`);
    win.document.close();
  }

  /* =========================================================================
   * TAB 1: ⚡ المخرج الآلي + الإنتاج الأوتوماتيك + المواسم والأجزاء
   * ========================================================================= */
  function renderAutopilotTab() {
    const tpls = window.KEMET_CATALOG?.AUTO_SERIES_TEMPLATES || [];
    const presets = window.KEMET_CATALOG?.DIRECTOR_PRESETS || [];
    const archived = PROJECT.episodesArchive || [];
    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <span class="badge badge-gold">⚡ KEMET v2.0 PRO · ZERO-TOUCH PIPELINE</span>
            <h2 style="margin:6px 0 4px">المخرج الآلي — من برومبت واحد لمسلسل وأجزاء كاملة بدون تدخل!</h2>
            <p class="muted" style="margin:0">اكتب فكرة المسلسل أو الصق <strong>برومبت ماستر جاهز</strong> واضغط «إنتاج أوتوماتيك كامل» — والذكاء الصناعي هيوزّع الأبطال والـ ٤٠ صوت واللوكيشنات والملابس والمشاهد والمؤثرات أوتوماتيك!</p>
          </div>
          <span class="badge badge-teal">الموسم ${PROJECT.seasonNumber || 1} · الحلقة ${PROJECT.episodeNumber || 1}</span>
        </div>

        <label class="field-label">✍️ فكرة المسلسل أو الصق برومبت ماستر جاهز (نص أو JSON)</label>
        <textarea id="autoPromptInp" class="txt" rows="3" placeholder="مثال: مسلسل صعيدي تشويقي في قنا عن شاب راجع بعد ١٠ سنين يكشف سر قتل أخوه وسط دوار العمدة ومكالمات ليلية في القاهرة...">${esc(PROJECT.tagline || "")}</textarea>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="btn btn-gold" id="runZeroTouchBtn">🚀 إنتاج أوتوماتيك كامل (شخصيات + صور + لوكيشنات + مشاهد!)</button>
          <button type="button" class="btn btn-teal" id="runAutoSeriesBtn">⚡ بناء السيناريو والبيانات فقط (سريع / أوفلاين)</button>
          <label class="btn btn-outline" style="cursor:pointer">
            📥 استيراد برومبت ماستر (.json) وتشغيله فورًا
            <input type="file" id="importMasterPromptInp" accept=".json" hidden />
          </label>
        </div>

        <div style="margin-top:10px">
          <div class="progress-track"><div id="pipeFill" class="progress-fill" style="width:${PIPELINE_STATUS.pct || 0}%"></div></div>
          <div id="pipeLbl" class="muted" style="font-size:0.82rem">${esc(PIPELINE_STATUS.text || "💡 جاهز — اختار قالب سريع تحت أو اكتب فكرتك واضغط إنتاج أوتوماتيك!")}</div>
        </div>

        <div class="field-label" style="margin-top:12px">🎯 ٨ قوالب مسلسلات مصرية جاهزة بضغطة زر:</div>
        <div class="grid-4">
          ${tpls.map((t, i) => `
            <button type="button" class="sfx-btn auto-tpl-btn" data-idx="${i}">
              <div style="font-size:1.1rem">${t.ico} ${esc(t.title)}</div>
              <div class="muted" style="font-size:0.74rem;margin-top:3px">${esc(t.prompt.slice(0, 62))}...</div>
            </button>
          `).join("")}
        </div>
      </section>

      <section class="card card-teal">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <h3 style="margin:0">🏆 مدير الأجزاء (المواسم) والحلقات — بنفس الأبطال واللوكيشنات!</h3>
            <p class="muted" style="margin:3px 0 0">اعمل الجزء الأول والتاني والتالت وحلقات متتالية بدون ما ملامح أو أصوات أو لوكيشن المسلسل يتغيروا!</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-teal btn-sm" id="genNextEpAutoBtn">➕ ولّد الحلقة ${(PROJECT.episodeNumber || 1) + 1} (نفس الموسم)</button>
            <button type="button" class="btn btn-gold btn-sm" id="genNextSeasonBtn">🏆 أنشئ الجزء ${(PROJECT.seasonNumber || 1) + 1} (الموسم ${(PROJECT.seasonNumber || 1) + 1}) بنفس الأبطال!</button>
          </div>
        </div>
        ${archived.length ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
            ${archived.map((ep, idx) => `
              <button type="button" class="btn btn-outline btn-sm load-arch-ep" data-idx="${idx}">🎞️ ج${ep.seasonNumber || 1}·ح${ep.episodeNumber}: ${esc((ep.episodeTitle || "").slice(0, 24))}</button>
            `).join("")}
          </div>
        ` : `<div class="muted" style="margin-top:8px;font-size:0.82rem">📌 كل حلقة أو جزء جديد بتعمله بيتحفظ أوتوماتيك في الأرشيف عشان ترجعله في أي وقت.</div>`}
      </section>

      <section class="card">
        <h3 style="margin:0 0 10px">📺 بيانات المسلسل الحالية (مُعبّأة تلقائيًا وقابلة للتعديل)</h3>
        <div class="grid-3">
          <div>
            <label class="field-label">اسم المسلسل</label>
            <input class="inp" id="pSeriesTitle" value="${esc(PROJECT.seriesTitle)}" />
          </div>
          <div>
            <label class="field-label">عنوان الحلقة الحالية</label>
            <input class="inp" id="pEpTitle" value="${esc(PROJECT.episodeTitle)}" />
          </div>
          <div>
            <label class="field-label">المقاس (Aspect Ratio)</label>
            <select class="sel" id="pAspect">
              <option value="16:9" ${PROJECT.aspectRatio === "16:9" ? "selected" : ""}>📺 سينما ويوتيوب (16:9)</option>
              <option value="9:16" ${PROJECT.aspectRatio === "9:16" ? "selected" : ""}>📱 ريلز وتيك توك وشورتس (9:16)</option>
              <option value="1:1" ${PROJECT.aspectRatio === "1:1" ? "selected" : ""}>🟦 مربع سوشيال (1:1)</option>
            </select>
          </div>
        </div>
        <div class="grid-2" style="margin-top:8px">
          <div>
            <label class="field-label">قالب الإخراج (Director Preset)</label>
            <select class="sel" id="pDirectorPreset">
              ${presets.map((p) => `<option value="${p.id}" ${PROJECT.directorPreset === p.id ? "selected" : ""}>${p.ico} ${esc(p.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">جملة البرومو / الوصف (Tagline)</label>
            <input class="inp" id="pTagline" value="${esc(PROJECT.tagline)}" />
          </div>
        </div>
        <div class="grid-4" style="margin-top:12px">
          <div class="sub-box"><strong>👥 الأبطال:</strong> ${PROJECT.characters.length} ممثلين (${PROJECT.characters.filter((c) => c.photo).length} بصورة)</div>
          <div class="sub-box"><strong>📍 اللوكيشنات:</strong> ${PROJECT.locations.length} (${PROJECT.locations.filter((l) => l.locked).length} مثبّت 🔒)</div>
          <div class="sub-box"><strong>📝 المشاهد:</strong> ${PROJECT.scenes.length} مشاهد</div>
          <div class="sub-box"><strong>🗣️ الأصوات:</strong> ٤٠ صوت مصري جاهز!</div>
        </div>
      </section>
    `;
  }

  /* =========================================================================
   * TAB 2: 👥 الأبطال (٣٠ قالب جاهز + ٤٠ صوت مصري مرقّم M01–F20)
   * ========================================================================= */
  function renderCastTab() {
    const voices = window.KEMET_CATALOG?.VOICES || [];
    const templates = window.KEMET_CATALOG?.CAST_TEMPLATES || [];
    const maleV = voices.filter((v) => v.gender === "male");
    const femaleV = voices.filter((v) => v.gender === "female");

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <span class="badge badge-gold">🔒 CHARACTER LOCK + 40 EGYPTIAN VOICES</span>
            <h2 style="margin:5px 0 3px">غرفة الأبطال والـ ٤٠ صوت مصري مرقّمين (٢٠ رجال M01–M20 · ٢٠ حريم F01–F20)</h2>
            <p class="muted" style="margin:0">أضف أبطال من ٣٠ قالب جاهز أو ارفع صورهم، وثبّت ملامحهم وأصواتهم في كل الحلقات والأجزاء!</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-gold btn-sm" id="batchCastGenBtn">🎨 ولّد صور كل الأبطال بـ AI</button>
            <button type="button" class="btn btn-teal btn-sm" id="addCharBtn">➕ شخصية جديدة فارغة</button>
          </div>
        </div>

        <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin-top:10px">
          <div style="flex:1;min-width:240px">
            <label class="field-label">⚡ إضافة سريعة من ٣٠ قالب شخصية مصرية جاهزة:</label>
            <select class="sel" id="castTplSel">
              ${templates.map((t, i) => `<option value="${i}">${t.gender === "male" ? "👨" : "👩"} ${esc(t.name)} — ${esc(t.role)} (${t.voiceId})</option>`).join("")}
            </select>
          </div>
          <button type="button" class="btn btn-gold" id="addFromTplBtn">➕ أضف القالب للأبطال فورًا</button>
        </div>
      </section>

      <div class="grid-2">
        ${PROJECT.characters.map((ch, idx) => `
          <article class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span class="badge badge-gold">🔒 بطل #${idx + 1} · Seed: ${ch.seed}</span>
              ${PROJECT.characters.length > 1 ? `<button type="button" class="btn btn-danger btn-sm del-char-btn" data-idx="${idx}">🗑️ حذف</button>` : ""}
            </div>

            <div class="actor-photo-wrap">
              ${ch.photo
                ? `<img src="${esc(ch.photo)}" alt="${esc(ch.name)}" /><span class="lock-tag">🔒 وجه مثبّت</span>`
                : `<div style="text-align:center;padding:16px">
                    <div style="font-size:2.4rem">${ch.gender === "female" ? "👩🏻" : "👨🏻"}</div>
                    <div style="font-weight:800;margin-top:6px">${esc(ch.name)}</div>
                    <div class="muted" style="font-size:0.78rem">ارفع صورة أو اضغط «توليد صورة AI»</div>
                  </div>`}
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1">
                📷 رفع صورة
                <input type="file" class="char-photo-inp" data-idx="${idx}" accept="image/*" hidden />
              </label>
              <button type="button" class="btn btn-gold btn-sm gen-char-photo-btn" data-idx="${idx}" style="flex:1">🎨 توليد AI</button>
              <button type="button" class="btn btn-teal btn-sm dna-char-btn" data-idx="${idx}">🧬 DNA</button>
            </div>

            <div class="grid-2">
              <div>
                <label class="field-label">اسم الشخصية</label>
                <input class="inp char-field" data-idx="${idx}" data-k="name" value="${esc(ch.name)}" />
              </div>
              <div>
                <label class="field-label">الدور في المسلسل</label>
                <input class="inp char-field" data-idx="${idx}" data-k="role" value="${esc(ch.role)}" />
              </div>
            </div>

            <div class="grid-2">
              <div>
                <label class="field-label">النوع</label>
                <select class="sel char-field" data-idx="${idx}" data-k="gender">
                  <option value="male" ${ch.gender === "male" ? "selected" : ""}>👨 رجل</option>
                  <option value="female" ${ch.gender === "female" ? "selected" : ""}>👩 سيدة</option>
                </select>
              </div>
              <div>
                <label class="field-label">اللهجة</label>
                <input class="inp char-field" data-idx="${idx}" data-k="dialect" value="${esc(ch.dialect)}" />
              </div>
            </div>

            <label class="field-label">🎙️ الصوت المصري المثبّت (٤٠ صوت مرقّم M01–M20 و F01–F20)</label>
            <div style="display:flex;gap:6px">
              <select class="sel char-field" data-idx="${idx}" data-k="voiceId" style="flex:1">
                <optgroup label="👨 ٢٠ صوت مصري رجال (M01 – M20)">
                  ${maleV.map((v) => `<option value="${v.id}" ${ch.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
                </optgroup>
                <optgroup label="👩 ٢٠ صوت مصري حريم (F01 – F20)">
                  ${femaleV.map((v) => `<option value="${v.id}" ${ch.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
                </optgroup>
              </select>
              <button type="button" class="btn btn-teal btn-sm test-voice-btn" data-idx="${idx}">🔊 اسمع</button>
            </div>

            <label class="field-label">👗 اللبس الأساسي</label>
            <input class="inp char-field" data-idx="${idx}" data-k="defaultOutfit" value="${esc(ch.defaultOutfit)}" />

            <label class="field-label">🧬 بصمة الملامح المثبّتة (Visual DNA)</label>
            <textarea class="txt ltr char-field" rows="2" data-idx="${idx}" data-k="visualDnaEn">${esc(ch.visualDnaEn)}</textarea>
          </article>
        `).join("")}
      </div>
    `;
  }

  /* =========================================================================
   * TAB 3: 📍 اللوكيشنات (٣,٨٤٠+ موقع تصوير + تثبيت الديكور طول المسلسل!)
   * ========================================================================= */
  function renderLocationsTab() {
    const cats = window.KEMET_CATALOG?.LOCATION_CATEGORIES || [];
    const times = window.KEMET_CATALOG?.LOCATION_TIMES || [];
    const moods = window.KEMET_CATALOG?.LOCATION_MOODS || [];
    const activeCat = cats[SELECTED_LOC_CAT] || cats[0];
    const totalCombos = cats.reduce((acc, c) => acc + c.places.length, 0) * times.length * moods.length;

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <span class="badge badge-gold">📍 LOCATION BIBLE · ${totalCombos.toLocaleString("en-US")}+ FILMING LOCATIONS</span>
            <h2 style="margin:5px 0 3px">مكتبة اللوكيشنات وتثبيت مواقع التصوير بالذكاء الصناعي</h2>
            <p class="muted" style="margin:0">اختر من <strong>${totalCombos.toLocaleString("en-US")}+ تركيبة لوكيشن</strong> (٦٠ مكان × ٨ أوقات × ٨ أجواء) أو اكتب أي مكان — وثبّت لوكيشن أو أكتر يظهر بنفس الديكور طول المسلسل والأجزاء!</p>
          </div>
          <button type="button" class="btn btn-gold btn-sm" id="batchLocGenBtn">🎨 ولّد صور كل اللوكيشنات (16:9)</button>
        </div>

        <div class="grid-4" style="margin-top:10px">
          <div>
            <label class="field-label">١) فئة المكان</label>
            <select class="sel" id="locCatSel">
              ${cats.map((c, i) => `<option value="${i}" ${SELECTED_LOC_CAT === i ? "selected" : ""}>${esc(c.cat)} (${c.places.length})</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">٢) المكان الرئيسي</label>
            <select class="sel" id="locPlaceSel">
              ${(activeCat?.places || []).map((p, i) => `<option value="${i}">${esc(p.ar)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">٣) وقت التصوير والإضاءة</label>
            <select class="sel" id="locTimeSel">
              ${times.map((t, i) => `<option value="${i}">${esc(t.ar)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">٤) الجو السينمائي</label>
            <select class="sel" id="locMoodSel">
              ${moods.map((m, i) => `<option value="${i}">${esc(m.ar)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin-top:8px">
          <div style="flex:1;min-width:220px">
            <label class="field-label">أو اكتب لوكيشن مخصص من خيالك (اختياري)</label>
            <input class="inp" id="customLocInp" placeholder="مثال: مركب صيد قديم في بحيرة البرلس وقت الفجر وسط الضباب..." />
          </div>
          <button type="button" class="btn btn-gold" id="addLocBtn">➕ أضف اللوكيشن وولّد صورته AI!</button>
          <button type="button" class="btn btn-outline" id="addLocNoImgBtn">➕ أضف بدون توليد صورة الآن</button>
        </div>
      </section>

      <div class="grid-2">
        ${PROJECT.locations.map((loc, idx) => `
          <article class="card ${loc.locked ? "card-teal" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <span class="badge ${loc.locked ? "badge-teal" : "badge-gold"}">${loc.locked ? "🔒 مثبّت طول المسلسل" : "📍 لوكيشن فرعي"} · Seed: ${loc.seed}</span>
              <div style="display:flex;gap:5px">
                <button type="button" class="btn btn-outline btn-sm toggle-loc-lock-btn" data-idx="${idx}">${loc.locked ? "🔓 فك التثبيت" : "🔒 ثبّت طول المسلسل"}</button>
                <button type="button" class="btn btn-teal btn-sm apply-loc-all-btn" data-idx="${idx}">📌 طبّق على كل المشاهد</button>
                ${PROJECT.locations.length > 1 ? `<button type="button" class="btn btn-danger btn-sm del-loc-btn" data-idx="${idx}">🗑️</button>` : ""}
              </div>
            </div>

            <div class="loc-photo-wrap">
              ${loc.photo
                ? `<img src="${esc(loc.photo)}" alt="${esc(loc.nameAr)}" /><span class="lock-tag">${loc.locked ? "🔒 ديكور مثبّت" : "📍 ديكور جاهز"}</span>`
                : `<div style="text-align:center;padding:16px">
                    <div style="font-size:2.2rem">🏛️</div>
                    <div style="font-weight:800">${esc(loc.nameAr)}</div>
                    <div class="muted" style="font-size:0.78rem">${esc(loc.timeAr)} · ${esc(loc.moodAr)}</div>
                  </div>`}
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <button type="button" class="btn btn-gold btn-sm gen-loc-photo-btn" data-idx="${idx}" style="flex:1">🎨 توليد صورة اللوكيشن (16:9 FLUX)</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1">
                📷 رفع صورة لوكيشن
                <input type="file" class="loc-photo-inp" data-idx="${idx}" accept="image/*" hidden />
              </label>
            </div>

            <div class="grid-2">
              <div>
                <label class="field-label">اسم اللوكيشن</label>
                <input class="inp loc-field" data-idx="${idx}" data-k="nameAr" value="${esc(loc.nameAr)}" />
              </div>
              <div>
                <label class="field-label">الوقت / الإضاءة</label>
                <input class="inp loc-field" data-idx="${idx}" data-k="timeAr" value="${esc(loc.timeAr)}" />
              </div>
            </div>
            <label class="field-label">برومبت الديكور الثابت (English)</label>
            <textarea class="txt ltr loc-field" rows="2" data-idx="${idx}" data-k="promptEn">${esc(loc.promptEn)}</textarea>
          </article>
        `).join("")}
      </div>
    `;
  }

  /* =========================================================================
   * TAB 4: 👗 الملابس والإكسسوارات (٥٠ طقم + ٣٥ إكسسوار بـ FLUX.2 Face Lock!)
   * ========================================================================= */
  function renderWardrobeTab() {
    const presets = window.KEMET_CATALOG?.WARDROBE_PRESETS || [];
    const accs = window.KEMET_CATALOG?.ACCESSORY_PRESETS || [];
    if (!SELECTED_WARDROBE_CHAR && PROJECT.characters[0]) SELECTED_WARDROBE_CHAR = PROJECT.characters[0].id;
    const ch = PROJECT.characters.find((c) => c.id === SELECTED_WARDROBE_CHAR) || PROJECT.characters[0];
    const sc = PROJECT.scenes[SELECTED_WARDROBE_SCENE] || PROJECT.scenes[0];
    const swappedImg = sc?.wardrobeImages?.[ch?.id] || "";
    const curOutfit = sc?.outfitOverrides?.[ch?.id] || ch?.defaultOutfit || "";
    const curAcc = sc?.accessoryOverrides?.[ch?.id] || "";

    return `
      <section class="card card-gold">
        <span class="badge badge-gold">👗 50 OUTFITS + 35 ACCESSORIES · FLUX.2 FACE LOCK</span>
        <h2 style="margin:5px 0 3px">غرفة الملابس والإكسسوارات الذكية (٥٠ طقم + ٣٥ إكسسوار وحالة!)</h2>
        <p class="muted" style="margin:0">غيّر لبس الممثل من مشهد للتاني + ضيف نضارة، شال، عصا، شنطة فلوس، كدمة وجرح بعد خناقة، دموع، مطر أو كلبشات — مع <strong>الحفاظ على نفس وجه الممثل ١٠٠٪</strong>!</p>

        <div class="grid-2" style="margin-top:12px">
          <div>
            <label class="field-label">١) اختار الممثل</label>
            <select class="sel" id="wCharSel">
              ${PROJECT.characters.map((c) => `<option value="${c.id}" ${c.id === ch?.id ? "selected" : ""}>${esc(c.name)} (${esc(c.role)})</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">٢) اختار المشهد</label>
            <select class="sel" id="wSceneSel">
              ${PROJECT.scenes.map((s, i) => `<option value="${i}" ${i === SELECTED_WARDROBE_SCENE ? "selected" : ""}>${esc(s.title)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="grid-2" style="margin-top:8px">
          <div>
            <label class="field-label">٣) اختار الطقم (٥٠ طقم مصري وسينمائي)</label>
            <select class="sel" id="wPresetSel">
              <option value="">-- اختار من الـ ٥٠ طقم الجاهز --</option>
              ${presets.map((w) => `<option value="${w.id}">${esc(w.ar)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">٤) اختار إكسسوار أو حالة للمشهد (٣٥ خيار!)</label>
            <select class="sel" id="wAccSel">
              ${accs.map((a) => `<option value="${a.id}" ${curAcc === a.ar ? "selected" : ""}>${esc(a.ar)}</option>`).join("")}
            </select>
          </div>
        </div>

        <label class="field-label">وصف الطقم + الإكسسوار لهذا المشهد (تقدر تعدّل أو تكتب أي حاجة)</label>
        <input class="inp" id="wCustomOutfit" value="${esc(curOutfit)}" placeholder="مثال: بدلة رسمية كحلي مع نظارة شمس وشنطة جلد..." />

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn btn-gold" id="genWardrobeSwapBtn">✨ نفّذ تغيير اللبس والإكسسوار بنفس الوجه (FLUX.2 AI)</button>
          <button type="button" class="btn btn-outline" id="saveWardrobeTextBtn">💾 حفظ نص اللبس والإكسسوار فقط</button>
          ${swappedImg ? `<button type="button" class="btn btn-danger btn-sm" id="clearWardrobeImgBtn">↩️ رجوع للصورة الأساسية</button>` : ""}
        </div>
      </section>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 8px">🔒 الصورة الأصلية المثبّتة (${esc(ch?.name || "")})</h3>
          <div class="actor-photo-wrap" style="max-height:300px">
            ${ch?.photo ? `<img src="${esc(ch.photo)}" alt="Original" /><span class="lock-tag">المرجع الأصلي</span>` : `<div class="muted">لا توجد صورة أصلية بعد — ارفع أو ولّد صورة في تبويب «👥 الأبطال».</div>`}
          </div>
        </div>
        <div class="card card-teal">
          <h3 style="margin:0 0 8px">👗 صورة «${esc(ch?.name || "")}» في «${esc(sc?.title || "")}»</h3>
          <div class="actor-photo-wrap" style="max-height:300px">
            ${swappedImg
              ? `<img src="${esc(swappedImg)}" alt="Swapped" /><span class="lock-tag">✨ لبس + إكسسوار المشهد</span>`
              : `<div class="muted" style="text-align:center;padding:20px">اضغط «✨ نفّذ تغيير اللبس والإكسسوار» لتوليد صورة جديدة بنفس الملامح فورًا!</div>`}
          </div>
          <div class="muted" style="font-size:0.82rem">👗 الطقم: ${esc(curOutfit)} ${curAcc ? `· 🕶️ الإكسسوار: ${esc(curAcc)}` : ""}</div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * TAB 5: 📝 المشاهد والحوار والمؤثرات + ٣ أوضاع VFX + فاحص الترابط الدرامي
   * ========================================================================= */
  function renderScenesTab() {
    if (SELECTED_SCENE_IDX >= PROJECT.scenes.length) SELECTED_SCENE_IDX = 0;
    const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
    const cats = window.KEMET_CATALOG;
    const issues = analyzeContinuity();

    return `
      <section class="card ${issues.length ? "card-gold" : "card-teal"}">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <strong>🧠 فاحص الترابط الدرامي الذكي (AI Continuity Checker):</strong>
            ${issues.length ? `<span class="badge badge-red">${issues.length} ملاحظات</span>` : `<span class="badge badge-teal">✅ ١٠٠٪ مترابط وجاهز للإخراج!</span>`}
          </div>
          ${issues.length ? `<button type="button" class="btn btn-gold btn-sm" id="autoFixContBtn">⚡ إصلاح تلقائي بضغطة زر</button>` : ""}
        </div>
        ${issues.length ? `<ul style="margin:8px 0 0;padding-right:18px;font-size:0.84rem;color:#FDE68A">${issues.map((x) => `<li>${esc(x.text)}</li>`).join("")}</ul>` : ""}
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-teal">الموسم ${PROJECT.seasonNumber || 1} · الحلقة ${PROJECT.episodeNumber || 1}</span>
            <h2 style="margin:4px 0 0">المشاهد والحوار التبادلي والمؤثرات</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-teal btn-sm" id="addSceneBtn">➕ مشهد جديد</button>
            <button type="button" class="btn btn-gold btn-sm" id="genNextEpBtn">🤖 ولّد الحلقة ${(PROJECT.episodeNumber || 1) + 1}</button>
          </div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${PROJECT.scenes.map((s, i) => `
            <button type="button" class="btn btn-sm ${i === SELECTED_SCENE_IDX ? "btn-gold" : "btn-outline"} sel-scene-btn" data-idx="${i}">
              🎬 ${i + 1}. ${esc(s.title.slice(0, 24))}
            </button>
          `).join("")}
        </div>
      </section>

      ${sc ? `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <h3 style="margin:0">⚙️ إعدادات المشهد (الكادر · اللوكيشن · المؤثرات · الإضاءة)</h3>
          ${PROJECT.scenes.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" id="delSceneBtn">🗑️ حذف المشهد</button>` : ""}
        </div>

        <div style="margin-top:8px">
          <label class="field-label">🎛️ نظام التحكم في المؤثرات البصرية والصوتية لهذا المشهد:</label>
          <div class="vfx-mode-row">
            <button type="button" class="vfx-pill ${sc.vfxMode === "manual" ? "active" : ""} set-vfxmode-btn" data-m="manual">✋ يدوي بالكامل (أنا اللي أختار)</button>
            <button type="button" class="vfx-pill ${sc.vfxMode === "auto_ai" ? "active" : ""} set-vfxmode-btn" data-m="auto_ai">🤖 ذكاء صناعي تلقائي (يقرأ الحوار ويطبّق المؤثرات!)</button>
            <button type="button" class="vfx-pill ${sc.vfxMode === "pre_prompt" ? "active" : ""} set-vfxmode-btn" data-m="pre_prompt">📜 من البرومبت المسبق (تلقائي من السيناريو)</button>
          </div>
        </div>

        <div class="grid-3">
          <div>
            <label class="field-label">عنوان المشهد</label>
            <input class="inp sc-field" data-k="title" value="${esc(sc.title)}" />
          </div>
          <div>
            <label class="field-label">📍 اللوكيشن (اختر من المثبّتين أو غيّر للمشهد)</label>
            <select class="sel sc-field" data-k="locationId">
              <option value="">-- بدون ربط (نص حر) --</option>
              ${PROJECT.locations.map((l) => `<option value="${l.id}" ${sc.locationId === l.id ? "selected" : ""}>${l.locked ? "🔒 " : "📍 "}${esc(l.nameAr)} (${esc(l.timeAr)})</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">اسم المكان الظاهر في الشريط</label>
            <input class="inp sc-field" data-k="location" value="${esc(sc.location)}" />
          </div>
        </div>

        <div class="grid-3">
          <div>
            <label class="field-label">🎬 الكادر السينمائي (٨ كادرات حية!)</label>
            <select class="sel sc-field" data-k="shotType">
              ${cats.SHOT_TYPES.map((st) => `<option value="${st.id}" ${sc.shotType === st.id ? "selected" : ""}>${esc(st.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">💡 الإضاءة الديناميكية المتحركة (٦ أنماط)</label>
            <select class="sel sc-field" data-k="dynamicLight">
              ${cats.DYNAMIC_LIGHTS.map((dl) => `<option value="${dl.id}" ${(sc.dynamicLight || "none") === dl.id ? "selected" : ""}>${esc(dl.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🎥 حركة الكاميرا</label>
            <select class="sel sc-field" data-k="cameraMove">
              ${cats.CAMERA_MOVES.map((m) => `<option value="${m.id}" ${sc.cameraMove === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="grid-4">
          <div>
            <label class="field-label">✨ مؤثرات الجو (VFX)</label>
            <select class="sel sc-field" data-k="weatherVfx">
              ${cats.WEATHER_VFX.map((v) => `<option value="${v.id}" ${sc.weatherVfx === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🎨 فلتر الألوان (LUT)</label>
            <select class="sel sc-field" data-k="colorLut">
              ${cats.COLOR_LUTS.map((l) => `<option value="${l.id}" ${sc.colorLut === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🎵 الموسيقى التصويرية</label>
            <select class="sel sc-field" data-k="musicMood">
              ${cats.MUSIC_MOODS.map((m) => `<option value="${m.id}" ${sc.musicMood === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🔊 مؤثر صوتي بداية المشهد</label>
            <select class="sel sc-field" data-k="sfxCue">
              ${cats.SFX_LIST.map((s) => `<option value="${s.id}" ${sc.sfxCue === s.id ? "selected" : ""}>${s.ico} ${esc(s.name)}</option>`).join("")}
            </select>
          </div>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">🗣️ الحوار التبادلي (الممثلين بيتكلموا ويردوا على بعض!)</h3>
          <button type="button" class="btn btn-gold btn-sm" id="addDialBtn">➕ إضافة جملة حوار</button>
        </div>

        ${(sc.dialogue || []).map((ln, di) => `
          <div class="dial-row">
            <div class="grid-3" style="margin-bottom:6px">
              <div>
                <label class="field-label" style="margin-top:0">المتحدث #${di + 1}</label>
                <select class="sel dial-field" data-di="${di}" data-k="charId">
                  ${PROJECT.characters.map((c) => `<option value="${c.id}" ${ln.charId === c.id ? "selected" : ""}>${esc(c.name)} (${esc(c.voiceId)})</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label" style="margin-top:0">المشاعر / الأداء</label>
                <input class="inp dial-field" data-di="${di}" data-k="emotion" value="${esc(ln.emotion || "")}" placeholder="غاضب / متوتر / ساخر" />
              </div>
              <div>
                <label class="field-label" style="margin-top:0">بيئة الصوت</label>
                <select class="sel dial-field" data-di="${di}" data-k="acousticEnv">
                  ${cats.ACOUSTIC_ENVS.map((a) => `<option value="${a.id}" ${(ln.acousticEnv || "normal") === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
                </select>
              </div>
            </div>
            <textarea class="txt dial-field" rows="2" data-di="${di}" data-k="lineAr" placeholder="اكتب جملة الحوار بالمصري...">${esc(ln.lineAr)}</textarea>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
              <button type="button" class="btn btn-teal btn-sm play-line-btn" data-di="${di}">🔊 اسمع الجملة</button>
              <button type="button" class="btn btn-outline btn-sm rec-line-btn" data-di="${di}">${ln.customAudio ? "🎙️ مسجّل بصوتك ✓" : "🎙️ دبلج بصوتك"}</button>
              ${sc.dialogue.length > 1 ? `<button type="button" class="btn btn-danger btn-sm del-line-btn" data-di="${di}">🗑️</button>` : ""}
            </div>
          </div>
        `).join("")}
      </section>
      ` : ""}
    `;
  }

  /* =========================================================================
   * TAB 6: 🎬 الإخراج والتصدير + البرومو ٣٠ ثانية + بوستر HD + سيناريو PDF
   * ========================================================================= */
  function renderDirectorTab() {
    const cats = window.KEMET_CATALOG;
    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-gold">🎬 LIVE CINEMA MONITOR · TRAILER · POSTER · PDF</span>
            <h2 style="margin:4px 0 0">شاشة الإخراج السينمائي والتصدير المباشر</h2>
          </div>
          <div id="directorStatus" class="pill">جاهز للعرض والتصدير</div>
        </div>

        <div class="cinema-monitor-wrap">
          <canvas id="cinemaCanvas" class="cinema-canvas" width="960" height="540"></canvas>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="btn btn-gold" id="playFullEpBtn">▶️ عرض الحلقة كاملة</button>
          <button type="button" class="btn btn-teal" id="playCurScBtn">🎬 عرض المشهد الحالي</button>
          <button type="button" class="btn btn-gold" id="exportVidBtn">🎥 تسجيل وتصدير فيديو الحلقة (.webm)</button>
          <button type="button" class="btn btn-danger" id="stopPlayBtn">⏹️ إيقاف</button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px">
          <button type="button" class="btn btn-teal btn-sm" id="playTrailerBtn">🔥 تشغيل برومو تشويقي ٣٠ ثانية (بصوت الراوي M16!)</button>
          <button type="button" class="btn btn-outline btn-sm" id="exportTrailerBtn">📹 تسجيل وتصدير البرومو ٣٠ ثانية (.webm)</button>
          <button type="button" class="btn btn-outline btn-sm" id="printStoryboardBtn">📄 طباعة سيناريو الإخراج المصوّر (Storyboard A4 PDF)</button>
        </div>
      </section>

      <section class="card card-teal">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <h3 style="margin:0">🖼️ مصمّم بوستر المسلسل الرسمي HD (بوستر رمضان وريلز!)</h3>
            <p class="muted" style="margin:3px 0 0">يدمج صور الأبطال المثبّتين فوق لوكيشن المسلسل الرئيسي بعنوان ذهبي فاخر وجاهز للنشر فورًا!</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm ${POSTER_RATIO === "16:9" ? "btn-gold" : "btn-outline"} poster-ratio-btn" data-r="16:9">📺 بوستر عريض 16:9</button>
            <button type="button" class="btn btn-sm ${POSTER_RATIO === "9:16" ? "btn-gold" : "btn-outline"} poster-ratio-btn" data-r="9:16">📱 بوستر عمودي 9:16</button>
            <button type="button" class="btn btn-teal btn-sm" id="renderPosterBtn">✨ ارسم البوستر الآن</button>
            <button type="button" class="btn btn-gold btn-sm" id="dlPosterBtn">⬇️ تحميل البوستر PNG</button>
          </div>
        </div>
        <canvas id="posterCanvas" class="poster-canvas" width="1280" height="720"></canvas>
      </section>

      <div class="grid-2">
        <section class="card">
          <h3 style="margin:0 0 10px">🎛️ ١٢ نموذج إخراج سينمائي جاهز (بضغطة زر)</h3>
          <div class="grid-2">
            ${cats.DIRECTOR_PRESETS.map((p) => `
              <button type="button" class="sfx-btn apply-preset-btn" data-id="${p.id}" style="${PROJECT.directorPreset === p.id ? "border-color:#F59E0B" : ""}">
                <div>${p.ico} ${esc(p.name)}</div>
                <div class="muted" style="font-size:0.72rem">${esc(p.desc)}</div>
              </button>
            `).join("")}
          </div>
        </section>

        <section class="card">
          <h3 style="margin:0 0 10px">🔊 لوحة الـ ١٨ مؤثر صوتي فوري (أوفلاين 100%)</h3>
          <div class="grid-2">
            ${cats.SFX_LIST.filter((x) => x.id !== "none").map((s) => `
              <button type="button" class="sfx-btn play-sfx-btn" data-id="${s.id}">${s.ico} ${esc(s.name)}</button>
            `).join("")}
          </div>
          <h4 style="margin:12px 0 6px">🎵 تجربة الموسيقى التصويرية (٨ مودات مصرية)</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${cats.MUSIC_MOODS.map((m) => `
              <button type="button" class="btn btn-outline btn-sm test-music-btn" data-id="${m.id}">${esc(m.name)}</button>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  /* =========================================================================
   * TAB 7: ✨ البرومبت الماستر الجاهز (شير · تحميل · إعادة استيراد تلقائي!)
   * ========================================================================= */
  function renderPromptsTab() {
    const ch = PROJECT.characters[0];
    const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
    const masterJson = JSON.stringify(buildMasterPromptPackage(PROJECT), null, 2);
    const masterHuman = buildHumanReadableMasterPrompt(PROJECT);

    return `
      <section class="card card-gold">
        <span class="badge badge-gold">📦 MASTER SERIES PROMPT ENGINE · SHARE · DOWNLOAD · RE-IMPORT</span>
        <h2 style="margin:5px 0 3px">محرك البرومبت الماستر المتكامل (تصدير · شير · إنتاج أوتوماتيك!)</h2>
        <p class="muted" style="margin:0">هذا البرومبت يحتوي على المسلسل بالكامل (الأبطال، الأصوات، اللوكيشنات المثبّتة، الملابس، الإكسسوارات، الكادرات، والحوار) — شاركه أو احفظه على جهازك وأعد إدخاله في أي وقت لينتج المسلسل أوتوماتيك!</p>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
          <button type="button" class="btn btn-gold" id="copyMasterHumanBtn">📋 نسخ البرومبت العربي الشامل</button>
          <button type="button" class="btn btn-teal" id="shareMasterBtn">📤 شير مباشر (واتساب / تليجرام / مشاركة)</button>
          <button type="button" class="btn btn-outline" id="dlMasterJsonBtn">⬇️ تحميل ملف البرومبت (.kemet-prompt.json)</button>
          <button type="button" class="btn btn-gold" id="reimportRunMasterBtn">🚀 إعادة تشغيله فورًا في الإنتاج الأوتوماتيك!</button>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label">📜 البرومبت النصي العربي الكامل (جاهز للشير والقراءة)</label>
            <textarea class="txt" id="masterHumanOut" rows="9" readonly>${esc(masterHuman)}</textarea>
          </div>
          <div>
            <label class="field-label">⚙️ حزمة البرومبت التقنية (.kemet-prompt.json للإنتاج الأوتوماتيك)</label>
            <textarea class="txt ltr" id="masterJsonOut" rows="9" readonly>${esc(masterJson)}</textarea>
          </div>
        </div>
      </section>

      <section class="card">
        <h3 style="margin:0 0 6px">✨ مولّد الـ ٤ برومبتات السينمائية للمشهد (لـ FLUX.2 · Vidu Q4 · Dreamina · LTX-Video)</h3>
        <div class="grid-3">
          <div>
            <label class="field-label">الشخصية المثبّتة</label>
            <select class="sel" id="paCharSel">
              ${PROJECT.characters.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">اللوكيشن</label>
            <select class="sel" id="paLocSel">
              ${PROJECT.locations.map((l) => `<option value="${l.id}">${esc(l.nameAr)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">الطقم والإكسسوار</label>
            <input class="inp" id="paOutfitInp" value="${esc(sc?.outfitOverrides?.[ch?.id] || ch?.defaultOutfit || "")}" />
          </div>
        </div>
        <label class="field-label">فكرة اللقطة بالعربي</label>
        <textarea class="txt" id="paIdeaInp" rows="2">${esc(sc?.title || "لقطة مواجهة سينمائية درامية في مصر")}</textarea>
        <button type="button" class="btn btn-gold" id="buildPromptPackBtn" style="margin-top:10px">✨ ولّد الـ ٤ برومبتات الاحترافية الآن</button>
      </section>

      ${LAST_PROMPT_PACK ? `
      <div class="grid-2">
        <div class="card">
          <h4>🖼️ برومبت الصورة (FLUX.2 / Midjourney)</h4>
          <textarea class="txt ltr" rows="4" id="ppImg">${esc(LAST_PROMPT_PACK.image_prompt_en)}</textarea>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-target="ppImg" style="margin-top:6px">📋 نسخ</button>
        </div>
        <div class="card">
          <h4>👗 برومبت تغيير اللبس والإكسسوار بنفس الوجه</h4>
          <textarea class="txt ltr" rows="4" id="ppWard">${esc(LAST_PROMPT_PACK.wardrobe_swap_prompt_en)}</textarea>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-target="ppWard" style="margin-top:6px">📋 نسخ</button>
        </div>
        <div class="card">
          <h4>🎥 برومبت التحريك والفيديو (Vidu / Dreamina / LTX)</h4>
          <textarea class="txt ltr" rows="4" id="ppVid">${esc(LAST_PROMPT_PACK.video_motion_prompt_en)}</textarea>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-target="ppVid" style="margin-top:6px">📋 نسخ</button>
        </div>
        <div class="card card-teal">
          <h4>🎬 ملاحظات المخرج والـ Negative Prompt</h4>
          <p style="margin:0 0 8px">${esc(LAST_PROMPT_PACK.director_notes_ar)}</p>
          <textarea class="txt ltr" rows="2" id="ppNeg">${esc(LAST_PROMPT_PACK.negative_prompt_en)}</textarea>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-target="ppNeg" style="margin-top:6px">📋 نسخ Negative</button>
        </div>
      </div>` : ""}
    `;
  }

  /* =========================================================================
   * TAB 8: ☁️ GPU مجاني ومواقع التوليد
   * ========================================================================= */
  function renderCloudGpuTab() {
    const hubs = window.KEMET_CATALOG?.FREE_VIDEO_HUB || [];
    return `
      <section class="card card-gold">
        <span class="badge badge-gold">☁️ FREE CLOUD GPU v2.0 PRO · 32GB VRAM</span>
        <h2 style="margin:5px 0 3px">ربط سيرفر الـ GPU السحابي المجاني (Kaggle 32GB / Google Colab T4)</h2>
        <p class="muted" style="margin:0">شغّل ملف <strong>kemet_free_gpu.ipynb v2.0</strong> المجاني على Kaggle (٣٠ ساعة/أسبوع مجانًا) لتوليد الأبطال والملابس واللوكيشنات 16:9 ومقاطع LTX-Video بدون أي ضغط على رامات التابلت!</p>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">
          <a class="btn btn-gold" href="tools/kemet_free_gpu.ipynb" download="kemet_free_gpu_v2.ipynb">⬇️ تحميل ملف السيرفر v2.0 (kemet_free_gpu.ipynb)</a>
          <a class="btn btn-outline" href="https://www.kaggle.com/code" target="_blank" rel="noopener">🚀 فتح Kaggle GPU (32GB)</a>
          <a class="btn btn-outline" href="https://colab.research.google.com/" target="_blank" rel="noopener">🚀 فتح Google Colab T4</a>
        </div>

        <label class="field-label">🔗 رابط سيرفر الـ GPU السحابي (من Cloudflare Tunnel)</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="inp ltr" id="gpuUrlInp" style="flex:1" value="${esc(getGpuUrl())}" placeholder="https://xxxx-xxxx.trycloudflare.com" />
          <button type="button" class="btn btn-teal" id="saveGpuBtn">💾 حفظ واختبار الربط</button>
          <button type="button" class="btn btn-outline" id="clearGpuBtn">🗑️ فصل</button>
        </div>
        <div id="gpuTestRes" class="muted" style="margin-top:8px"></div>
      </section>

      <section class="card">
        <h3 style="margin:0 0 10px">🌐 كل مواقع توليد الفيديو والصور المجانية المرتبطة بكميت</h3>
        <div class="grid-2">
          ${hubs.map((h) => `
            <div class="sub-box" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                  <strong>${esc(h.name)}</strong>
                  <span class="badge ${h.type === "gpu" ? "badge-gold" : "badge-teal"}">${esc(h.badge)}</span>
                </div>
                <p class="muted" style="margin:6px 0 0;font-size:0.84rem">${esc(h.desc)}</p>
              </div>
              <a class="btn btn-outline btn-sm" href="${h.url}" target="_blank" rel="noopener">فتح الموقع ↗</a>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  /* =========================================================================
   * SHARED HELPER: GENERATE NEXT EPISODE OR NEXT SEASON (PART 2, 3...)
   * ========================================================================= */
  async function generateNextEpisodeOrSeason(isNewSeason = false) {
    // Archive current episode first so user never loses it!
    PROJECT.episodesArchive.push({
      seasonNumber: PROJECT.seasonNumber || 1,
      episodeNumber: PROJECT.episodeNumber || 1,
      episodeTitle: PROJECT.episodeTitle,
      scenes: JSON.parse(JSON.stringify(PROJECT.scenes)),
    });
    if (PROJECT.episodesArchive.length > 30) PROJECT.episodesArchive.shift();

    const targetSeason = isNewSeason ? (PROJECT.seasonNumber || 1) + 1 : (PROJECT.seasonNumber || 1);
    const targetEp = isNewSeason ? 1 : (PROJECT.episodeNumber || 1) + 1;
    showToast(isNewSeason
      ? `🏆 جاري توليد الجزء ${targetSeason} (الموسم ${targetSeason}) بنفس الأبطال واللوكيشنات...`
      : `🤖 جاري كتابة الحلقة ${targetEp} مع تثبيت الشخصيات واللوكيشنات...`);

    let data = null;
    try {
      const r = await fetch("/api/cinema-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: isNewSeason ? "generate_season" : "generate_episode",
          seriesTitle: PROJECT.seriesTitle,
          seasonNumber: targetSeason,
          episodeNumber: targetEp,
          characters: PROJECT.characters,
          locations: PROJECT.locations,
        }),
      });
      const j = await r.json();
      if (j && j.ok && j.data && Array.isArray(j.data.scenes)) data = j.data;
    } catch (_) {}

    const defLoc = PROJECT.locations.find((l) => l.locked) || PROJECT.locations[0];
    PROJECT.seasonNumber = targetSeason;
    PROJECT.episodeNumber = targetEp;
    PROJECT.episodeTitle = data?.episodeTitle || (isNewSeason ? `الموسم ${targetSeason} · الحلقة الأولى: عودة الصراع!` : `الحلقة ${targetEp}: تصاعد المواجهة`);
    PROJECT.scenes = data?.scenes
      ? data.scenes.map((s, i) => ({
          ...s,
          id: s.id || `s${targetSeason}_e${targetEp}_${i + 1}`,
          locationId: s.locationId || defLoc?.id || "",
          vfxMode: s.vfxMode || "auto_ai",
          dynamicLight: s.dynamicLight || "none",
          outfitOverrides: s.outfitOverrides || {},
          outfitOverridesEn: s.outfitOverridesEn || {},
          accessoryOverrides: s.accessoryOverrides || {},
          accessoryOverridesEn: s.accessoryOverridesEn || {},
          wardrobeImages: {},
          sceneImage: "",
        }))
      : [
          {
            id: `s${targetSeason}_e${targetEp}_1`,
            title: isNewSeason ? `المشهد ١: افتتاحية الموسم ${targetSeason}` : `المشهد ١: بداية الحلقة ${targetEp}`,
            locationId: defLoc?.id || "",
            location: defLoc?.nameAr || "اللوكيشن الرئيسي",
            timeOfDay: "ليلاً",
            cameraMove: "dolly_dramatic",
            shotType: "establishing_wide",
            vfxMode: "auto_ai",
            weatherVfx: "rain",
            dynamicLight: "police_strobe",
            colorLut: PROJECT.colorLut,
            musicMood: PROJECT.musicMood,
            sfxCue: "dramatic_boom",
            outfitOverrides: {},
            outfitOverridesEn: {},
            accessoryOverrides: {},
            accessoryOverridesEn: {},
            wardrobeImages: {},
            sceneImage: "",
            imagePromptEn: defLoc?.promptEn || "Cinematic Egyptian drama night still",
            videoPromptEn: "Dramatic slow dolly-in, Egyptian actors speaking intensely, 24fps",
            dialogue: [
              { charId: PROJECT.characters[0]?.id || "c1", lineAr: isNewSeason ? `بعد مرور سنة كاملة… رجعنا من تاني والمرة دي الحساب هيكون تقيل أوي!` : `الأحداث بتتعقد أكتر، والنهارده لازم نحسم كل حاجة!`, emotion: "حازم", acousticEnv: "normal" },
              { charId: (PROJECT.characters[1] || PROJECT.characters[0])?.id || "c1", lineAr: "إنت لسه ما شفتش حاجة… المفاجأة الحقيقية لسه جاية!", emotion: "متحدي", acousticEnv: "normal" },
            ],
          },
        ];
    SELECTED_SCENE_IDX = 0;
    saveProject();
    showToast(`✅ تم إنشاء ${PROJECT.episodeTitle} بنجاح بنفس الأبطال واللوكيشنات!`);
    render();
  }

  /* =========================================================================
   * EVENT WIRING
   * ========================================================================= */
  function wireTabEvents() {
    // --- TAB 1: AUTOPILOT ---
    document.querySelectorAll(".auto-tpl-btn").forEach((b) => {
      b.onclick = () => {
        const t = window.KEMET_CATALOG.AUTO_SERIES_TEMPLATES[Number(b.dataset.idx)];
        const inp = document.getElementById("autoPromptInp");
        if (inp && t) { inp.value = t.prompt; showToast(`✅ تم اختيار قالب «${t.title}» — اضغط «🚀 إنتاج أوتوماتيك كامل»!`); }
      };
    });

    const runZT = document.getElementById("runZeroTouchBtn");
    if (runZT) {
      runZT.onclick = () => {
        const txt = document.getElementById("autoPromptInp")?.value.trim();
        if (!txt) { showToast("✍️ اكتب فكرة المسلسل أو اختار قالب جاهز الأول."); return; }
        runZeroTouchPipeline(txt, true);
      };
    }

    const runAuto = document.getElementById("runAutoSeriesBtn");
    if (runAuto) {
      runAuto.onclick = () => {
        const txt = document.getElementById("autoPromptInp")?.value.trim();
        if (!txt) { showToast("✍️ اكتب فكرة المسلسل أو اختار قالب جاهز الأول."); return; }
        runZeroTouchPipeline(txt, false);
      };
    }

    const impMaster = document.getElementById("importMasterPromptInp");
    if (impMaster) {
      impMaster.onchange = async (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        const txt = await f.text();
        runZeroTouchPipeline(txt, true);
      };
    }

    const genNextEpAuto = document.getElementById("genNextEpAutoBtn");
    if (genNextEpAuto) genNextEpAuto.onclick = () => generateNextEpisodeOrSeason(false);

    const genNextSeason = document.getElementById("genNextSeasonBtn");
    if (genNextSeason) genNextSeason.onclick = () => generateNextEpisodeOrSeason(true);

    document.querySelectorAll(".load-arch-ep").forEach((b) => {
      b.onclick = () => {
        const ep = PROJECT.episodesArchive[Number(b.dataset.idx)];
        if (!ep) return;
        PROJECT.seasonNumber = ep.seasonNumber || 1;
        PROJECT.episodeNumber = ep.episodeNumber || 1;
        PROJECT.episodeTitle = ep.episodeTitle || "";
        PROJECT.scenes = JSON.parse(JSON.stringify(ep.scenes || []));
        SELECTED_SCENE_IDX = 0;
        saveProject();
        showToast(`🎞️ تم فتح ${PROJECT.episodeTitle}`);
        render();
      };
    });

    ["pSeriesTitle", "pEpTitle", "pAspect", "pDirectorPreset", "pTagline"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        if (id === "pSeriesTitle") PROJECT.seriesTitle = el.value;
        if (id === "pEpTitle") PROJECT.episodeTitle = el.value;
        if (id === "pAspect") PROJECT.aspectRatio = el.value;
        if (id === "pTagline") PROJECT.tagline = el.value;
        if (id === "pDirectorPreset") {
          PROJECT.directorPreset = el.value;
          const p = window.KEMET_CATALOG.DIRECTOR_PRESETS.find((x) => x.id === el.value);
          if (p) { PROJECT.colorLut = p.lut; PROJECT.musicMood = p.music; PROJECT.aspectRatio = p.ratio; }
        }
        saveProject();
      };
    });

    // --- TAB 2: CAST ---
    const addFromTpl = document.getElementById("addFromTplBtn");
    if (addFromTpl) {
      addFromTpl.onclick = () => {
        const idx = Number(document.getElementById("castTplSel")?.value || 0);
        const t = window.KEMET_CATALOG.CAST_TEMPLATES[idx];
        if (!t) return;
        PROJECT.characters.push({
          id: `c${Date.now()}`,
          name: t.name,
          role: t.role,
          gender: t.gender,
          dialect: t.dialect,
          voiceId: t.voiceId,
          age: "32",
          defaultOutfit: t.outfit,
          defaultOutfitEn: t.outfitEn,
          visualDnaEn: `Photorealistic cinematic portrait of ${t.dna}, 85mm lens, dramatic lighting, ultra detailed`,
          seed: Math.floor(100000 + Math.random() * 899999),
          photo: "",
        });
        saveProject();
        showToast(`✅ تمت إضافة «${t.name}» بصوت ${t.voiceId} للأبطال!`);
        render();
      };
    }

    const addCharBtn = document.getElementById("addCharBtn");
    if (addCharBtn) {
      addCharBtn.onclick = () => {
        const n = PROJECT.characters.length + 1;
        PROJECT.characters.push({
          id: `c${Date.now()}`,
          name: `شخصية جديدة ${n}`,
          role: "دور درامي",
          gender: "male",
          dialect: "قاهري",
          voiceId: "M01",
          age: "30",
          defaultOutfit: "ملابس كاجوال عصرية",
          defaultOutfitEn: "modern Cairo casual outfit",
          visualDnaEn: "Photorealistic cinematic portrait of a 30-year-old Egyptian person, expressive eyes, 85mm film still",
          seed: Math.floor(100000 + Math.random() * 899999),
          photo: "",
        });
        saveProject();
        render();
      };
    }

    const batchCastBtn = document.getElementById("batchCastGenBtn");
    if (batchCastBtn) {
      batchCastBtn.onclick = async () => {
        batchCastBtn.disabled = true;
        for (let i = 0; i < PROJECT.characters.length; i++) {
          const ch = PROJECT.characters[i];
          showToast(`🎨 توليد صورة ${ch.name} (${i + 1}/${PROJECT.characters.length})...`);
          const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "Egyptian cinema wardrobe"}, photorealistic 35mm cinema still, sharp focus, 8k`;
          const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821 });
          if (res.ok && res.image) ch.photo = res.image;
        }
        saveProject();
        batchCastBtn.disabled = false;
        showToast("✅ تم توليد وتثبيت صور كل الأبطال بنجاح!");
        render();
      };
    }

    document.querySelectorAll(".char-field").forEach((el) => {
      el.onchange = () => {
        const ch = PROJECT.characters[Number(el.dataset.idx)];
        if (ch) { ch[el.dataset.k] = el.value; saveProject(); }
      };
    });

    document.querySelectorAll(".del-char-btn").forEach((b) => {
      b.onclick = () => { PROJECT.characters.splice(Number(b.dataset.idx), 1); saveProject(); render(); };
    });

    document.querySelectorAll(".char-photo-inp").forEach((inp) => {
      inp.onchange = async (ev) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        const ch = PROJECT.characters[Number(inp.dataset.idx)];
        ch.photo = await compressImageFile(file, 720);
        saveProject();
        showToast(`✅ تم تثبيت صورة ${ch.name}!`);
        render();
      };
    });

    document.querySelectorAll(".gen-char-photo-btn").forEach((b) => {
      b.onclick = async () => {
        const ch = PROJECT.characters[Number(b.dataset.idx)];
        b.disabled = true;
        b.textContent = "⏳...";
        const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "authentic Egyptian wardrobe"}, photorealistic 35mm cinema portrait, dramatic lighting, 8k`;
        const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821 });
        if (res.ok && res.image) { ch.photo = res.image; saveProject(); showToast(`✅ تم توليد صورة ${ch.name} (${res.provider})!`); }
        render();
      };
    });

    document.querySelectorAll(".dna-char-btn").forEach((b) => {
      b.onclick = async () => {
        const ch = PROJECT.characters[Number(b.dataset.idx)];
        if (!ch.photo || !ch.photo.startsWith("data:image")) { showToast("📷 ارفع صورة الممثل من جهازك أولًا لتحليل بصمة الوجه."); return; }
        b.disabled = true;
        showToast("🧬 جاري استخراج بصمة الملامح المثبّتة...");
        try {
          const r = await fetch("/api/cinema-ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "vision_dna", image: ch.photo }),
          });
          const j = await r.json();
          if (j && j.ok && j.data?.visualDnaEn) {
            ch.visualDnaEn = j.data.visualDnaEn;
            saveProject();
            showToast(`🔒 تم قفل ملامح ${ch.name}: ${j.data.summaryAr || ""}`);
          } else showToast("⚠️ التثبيت متاح أونلاين، وتم حفظ صورتك للاستخدام المحلي.");
        } catch (_) { showToast("⚠️ تعذر الاتصال بسيرفر التحليل الآن."); }
        render();
      };
    });

    document.querySelectorAll(".test-voice-btn").forEach((b) => {
      b.onclick = () => {
        const ch = PROJECT.characters[Number(b.dataset.idx)];
        const v = window.KEMET_CATALOG.VOICES.find((x) => x.id === ch.voiceId) || window.KEMET_CATALOG.VOICES[0];
        showToast(`🔊 صوت ${v.id}: ${v.dialect}`);
        window.KEMET_AUDIO.speakCharacterLine(v.sample, v.id, "normal", "");
      };
    });

    // --- TAB 3: LOCATIONS BIBLE ---
    const locCatSel = document.getElementById("locCatSel");
    if (locCatSel) {
      locCatSel.onchange = () => { SELECTED_LOC_CAT = Number(locCatSel.value); render(); };
    }

    const createLocFromPicker = async (autoGen) => {
      const cats = window.KEMET_CATALOG.LOCATION_CATEGORIES;
      const times = window.KEMET_CATALOG.LOCATION_TIMES;
      const moods = window.KEMET_CATALOG.LOCATION_MOODS;
      const place = cats[SELECTED_LOC_CAT]?.places[Number(document.getElementById("locPlaceSel")?.value || 0)] || cats[0].places[0];
      const time = times[Number(document.getElementById("locTimeSel")?.value || 0)] || times[0];
      const mood = moods[Number(document.getElementById("locMoodSel")?.value || 0)] || moods[0];
      const custom = (document.getElementById("customLocInp")?.value || "").trim();

      const loc = {
        id: `loc${Date.now()}`,
        nameAr: custom || place.ar,
        timeAr: time.ar,
        moodAr: mood.ar,
        locked: true,
        seed: Math.floor(100000 + Math.random() * 899999),
        photo: "",
        promptEn: `Photorealistic 35mm wide cinematic establishing shot of ${custom || place.en}, ${time.en}, ${mood.en}, authentic Egyptian architecture, no people, 8k`,
      };
      PROJECT.locations.unshift(loc);
      saveProject();
      if (autoGen) {
        showToast(`🎨 جاري توليد ديكور اللوكيشن «${loc.nameAr}» (16:9)...`);
        const res = await generateCinemaImage({ prompt: loc.promptEn, seed: loc.seed, width: 896, height: 512, isLocation: true });
        if (res.ok && res.image) { loc.photo = res.image; saveProject(); }
      }
      showToast(`✅ تمت إضافة وتثبيت لوكيشن «${loc.nameAr}»!`);
      render();
    };

    const addLocBtn = document.getElementById("addLocBtn");
    if (addLocBtn) addLocBtn.onclick = () => createLocFromPicker(true);
    const addLocNoImg = document.getElementById("addLocNoImgBtn");
    if (addLocNoImg) addLocNoImg.onclick = () => createLocFromPicker(false);

    const batchLocBtn = document.getElementById("batchLocGenBtn");
    if (batchLocBtn) {
      batchLocBtn.onclick = async () => {
        batchLocBtn.disabled = true;
        for (let i = 0; i < PROJECT.locations.length; i++) {
          const l = PROJECT.locations[i];
          showToast(`📍 توليد لوكيشن ${l.nameAr} (${i + 1}/${PROJECT.locations.length})...`);
          const res = await generateCinemaImage({ prompt: l.promptEn, seed: l.seed, width: 896, height: 512, isLocation: true });
          if (res.ok && res.image) l.photo = res.image;
        }
        saveProject();
        batchLocBtn.disabled = false;
        showToast("✅ تم توليد صور كل اللوكيشنات بنجاح!");
        render();
      };
    }

    document.querySelectorAll(".toggle-loc-lock-btn").forEach((b) => {
      b.onclick = () => {
        const l = PROJECT.locations[Number(b.dataset.idx)];
        l.locked = !l.locked;
        saveProject();
        showToast(l.locked ? `🔒 تم تثبيت لوكيشن «${l.nameAr}» طول المسلسل!` : `🔓 تم فك تثبيت «${l.nameAr}»`);
        render();
      };
    });

    document.querySelectorAll(".apply-loc-all-btn").forEach((b) => {
      b.onclick = () => {
        const l = PROJECT.locations[Number(b.dataset.idx)];
        PROJECT.scenes.forEach((s) => { s.locationId = l.id; s.location = l.nameAr; s.timeOfDay = l.timeAr; });
        saveProject();
        showToast(`📌 تم تطبيق لوكيشن «${l.nameAr}» على كل مشاهد المسلسل!`);
      };
    });

    document.querySelectorAll(".del-loc-btn").forEach((b) => {
      b.onclick = () => { PROJECT.locations.splice(Number(b.dataset.idx), 1); saveProject(); render(); };
    });

    document.querySelectorAll(".gen-loc-photo-btn").forEach((b) => {
      b.onclick = async () => {
        const l = PROJECT.locations[Number(b.dataset.idx)];
        b.disabled = true;
        showToast(`🎨 توليد صورة «${l.nameAr}»...`);
        const res = await generateCinemaImage({ prompt: l.promptEn, seed: l.seed, width: 896, height: 512, isLocation: true });
        if (res.ok && res.image) { l.photo = res.image; saveProject(); showToast(`✅ تم توليد ديكور «${l.nameAr}»!`); }
        render();
      };
    });

    document.querySelectorAll(".loc-photo-inp").forEach((inp) => {
      inp.onchange = async (ev) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        const l = PROJECT.locations[Number(inp.dataset.idx)];
        l.photo = await compressImageFile(file, 900);
        saveProject();
        showToast(`✅ تم رفع صورة لوكيشن «${l.nameAr}»!`);
        render();
      };
    });

    document.querySelectorAll(".loc-field").forEach((el) => {
      el.onchange = () => {
        const l = PROJECT.locations[Number(el.dataset.idx)];
        if (l) { l[el.dataset.k] = el.value; saveProject(); }
      };
    });

    // --- TAB 4: WARDROBE + ACCESSORIES ---
    const wCharSel = document.getElementById("wCharSel");
    if (wCharSel) wCharSel.onchange = () => { SELECTED_WARDROBE_CHAR = wCharSel.value; render(); };
    const wSceneSel = document.getElementById("wSceneSel");
    if (wSceneSel) wSceneSel.onchange = () => { SELECTED_WARDROBE_SCENE = Number(wSceneSel.value); render(); };
    const wPresetSel = document.getElementById("wPresetSel");
    if (wPresetSel) {
      wPresetSel.onchange = () => {
        const pr = window.KEMET_CATALOG.WARDROBE_PRESETS.find((x) => x.id === wPresetSel.value);
        if (pr) {
          const inp = document.getElementById("wCustomOutfit");
          if (inp) inp.value = pr.ar;
        }
      };
    }

    const genWardBtn = document.getElementById("genWardrobeSwapBtn");
    if (genWardBtn) {
      genWardBtn.onclick = async () => {
        const ch = PROJECT.characters.find((c) => c.id === SELECTED_WARDROBE_CHAR) || PROJECT.characters[0];
        const sc = PROJECT.scenes[SELECTED_WARDROBE_SCENE] || PROJECT.scenes[0];
        const pr = window.KEMET_CATALOG.WARDROBE_PRESETS.find((x) => x.id === document.getElementById("wPresetSel")?.value);
        const acc = window.KEMET_CATALOG.ACCESSORY_PRESETS.find((x) => x.id === document.getElementById("wAccSel")?.value);
        const outfitAr = document.getElementById("wCustomOutfit")?.value.trim() || pr?.ar || ch.defaultOutfit;
        const outfitEn = pr?.en || outfitAr;
        const accEn = acc?.en || "";
        const locObj = PROJECT.locations.find((l) => l.id === sc.locationId);

        sc.outfitOverrides[ch.id] = outfitAr;
        sc.outfitOverridesEn[ch.id] = outfitEn;
        sc.accessoryOverrides[ch.id] = acc && acc.id !== "none" ? acc.ar : "";
        sc.accessoryOverridesEn[ch.id] = accEn;

        genWardBtn.disabled = true;
        genWardBtn.textContent = "⏳ جاري تطبيق اللبس والإكسسوار بنفس الوجه...";
        const fullPrompt = ch.photo && ch.photo.startsWith("data:image")
          ? `Keep the EXACT same person face, age, hair, beard and facial identity from input image 0. Change ONLY clothing to ${outfitEn}${accEn ? `, ${accEn}` : ""}. Background setting: ${locObj?.promptEn || sc.location || "Egyptian cinema scene"}. Photorealistic 35mm movie still, sharp focus, 8k.`
          : `${ch.visualDnaEn}, wearing ${outfitEn}${accEn ? `, ${accEn}` : ""}, inside ${locObj?.nameAr || sc.location}, photorealistic 35mm cinema still, 8k`;

        const res = await generateCinemaImage({ prompt: fullPrompt, referenceImage: ch.photo || "", seed: ch.seed || 441821 });
        if (res.ok && res.image) {
          sc.wardrobeImages[ch.id] = res.image;
          saveProject();
          showToast(`✅ تم تغيير لبس وإكسسوار ${ch.name} بنفس الملامح (${res.provider})!`);
        }
        render();
      };
    }

    const saveWardTxt = document.getElementById("saveWardrobeTextBtn");
    if (saveWardTxt) {
      saveWardTxt.onclick = () => {
        const ch = PROJECT.characters.find((c) => c.id === SELECTED_WARDROBE_CHAR) || PROJECT.characters[0];
        const sc = PROJECT.scenes[SELECTED_WARDROBE_SCENE] || PROJECT.scenes[0];
        const acc = window.KEMET_CATALOG.ACCESSORY_PRESETS.find((x) => x.id === document.getElementById("wAccSel")?.value);
        sc.outfitOverrides[ch.id] = document.getElementById("wCustomOutfit")?.value.trim() || "";
        sc.accessoryOverrides[ch.id] = acc && acc.id !== "none" ? acc.ar : "";
        sc.accessoryOverridesEn[ch.id] = acc?.en || "";
        saveProject();
        showToast("💾 تم حفظ اللبس والإكسسوار لهذا المشهد!");
      };
    }

    const clearWardBtn = document.getElementById("clearWardrobeImgBtn");
    if (clearWardBtn) {
      clearWardBtn.onclick = () => {
        const ch = PROJECT.characters.find((c) => c.id === SELECTED_WARDROBE_CHAR) || PROJECT.characters[0];
        const sc = PROJECT.scenes[SELECTED_WARDROBE_SCENE] || PROJECT.scenes[0];
        if (sc.wardrobeImages) delete sc.wardrobeImages[ch.id];
        saveProject();
        render();
      };
    }

    // --- TAB 5: SCENES & CONTINUITY ---
    const autoFixBtn = document.getElementById("autoFixContBtn");
    if (autoFixBtn) autoFixBtn.onclick = () => runContinuityAutoFix(true);

    document.querySelectorAll(".sel-scene-btn").forEach((b) => {
      b.onclick = () => { SELECTED_SCENE_IDX = Number(b.dataset.idx); render(); };
    });

    document.querySelectorAll(".set-vfxmode-btn").forEach((b) => {
      b.onclick = () => {
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
        if (!sc) return;
        sc.vfxMode = b.dataset.m;
        saveProject();
        showToast(sc.vfxMode === "auto_ai" ? "🤖 تم تفعيل المؤثرات التلقائية بالذكاء الصناعي حسب الحوار!" : sc.vfxMode === "pre_prompt" ? "📜 تم تفعيل تنفيذ مؤثرات البرومبت المسبق!" : "✋ تم التحويل للتحكم اليدوي الكامل!");
        render();
      };
    });

    const addScBtn = document.getElementById("addSceneBtn");
    if (addScBtn) {
      addScBtn.onclick = () => {
        const n = PROJECT.scenes.length + 1;
        const defLoc = PROJECT.locations.find((l) => l.locked) || PROJECT.locations[0];
        PROJECT.scenes.push({
          id: `s${Date.now()}`,
          title: `المشهد ${n}: مشهد جديد`,
          locationId: defLoc?.id || "",
          location: defLoc?.nameAr || "القاهرة",
          timeOfDay: defLoc?.timeAr || "ليلاً",
          cameraMove: "slow_zoom_in",
          shotType: "close_up",
          vfxMode: "auto_ai",
          weatherVfx: "none",
          dynamicLight: "none",
          colorLut: PROJECT.colorLut,
          musicMood: PROJECT.musicMood,
          sfxCue: "dramatic_boom",
          outfitOverrides: {},
          outfitOverridesEn: {},
          accessoryOverrides: {},
          accessoryOverridesEn: {},
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: defLoc?.promptEn || "Cinematic 35mm film still in Egypt",
          videoPromptEn: "Slow dolly-in Egyptian actor speaking naturally, 24fps",
          dialogue: [{ charId: PROJECT.characters[0]?.id || "c1", lineAr: "اكتب حوار المشهد الجديد هنا...", emotion: "متوتر", acousticEnv: "normal" }],
        });
        SELECTED_SCENE_IDX = PROJECT.scenes.length - 1;
        saveProject();
        render();
      };
    }

    const delScBtn = document.getElementById("delSceneBtn");
    if (delScBtn) {
      delScBtn.onclick = () => {
        PROJECT.scenes.splice(SELECTED_SCENE_IDX, 1);
        SELECTED_SCENE_IDX = Math.max(0, SELECTED_SCENE_IDX - 1);
        saveProject();
        render();
      };
    }

    const genNextEp = document.getElementById("genNextEpBtn");
    if (genNextEp) genNextEp.onclick = () => generateNextEpisodeOrSeason(false);

    document.querySelectorAll(".sc-field").forEach((el) => {
      el.onchange = () => {
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
        if (!sc) return;
        sc[el.dataset.k] = el.value;
        if (el.dataset.k === "locationId") {
          const l = PROJECT.locations.find((x) => x.id === el.value);
          if (l) { sc.location = l.nameAr; sc.timeOfDay = l.timeAr; }
          saveProject();
          render();
          return;
        }
        saveProject();
      };
    });

    const addDialBtn = document.getElementById("addDialBtn");
    if (addDialBtn) {
      addDialBtn.onclick = () => {
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
        const nextChar = PROJECT.characters[sc.dialogue.length % PROJECT.characters.length];
        sc.dialogue.push({ charId: nextChar?.id || "c1", lineAr: "", emotion: "متفاعل", acousticEnv: "normal" });
        saveProject();
        render();
      };
    }

    document.querySelectorAll(".dial-field").forEach((el) => {
      el.onchange = () => {
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX]?.dialogue?.[Number(el.dataset.di)];
        if (ln) { ln[el.dataset.k] = el.value; saveProject(); }
      };
    });

    document.querySelectorAll(".del-line-btn").forEach((b) => {
      b.onclick = () => { PROJECT.scenes[SELECTED_SCENE_IDX].dialogue.splice(Number(b.dataset.di), 1); saveProject(); render(); };
    });

    document.querySelectorAll(".play-line-btn").forEach((b) => {
      b.onclick = () => {
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX].dialogue[Number(b.dataset.di)];
        const sp = PROJECT.characters.find((c) => c.id === ln.charId);
        window.KEMET_AUDIO.speakCharacterLine(ln.lineAr, sp?.voiceId || "M01", ln.acousticEnv || "normal", ln.customAudio || "");
      };
    });

    document.querySelectorAll(".rec-line-btn").forEach((b) => {
      b.onclick = async () => {
        const di = Number(b.dataset.di);
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX].dialogue[di];
        if (!navigator.mediaDevices?.getUserMedia) { showToast("⚠️ الميكروفون غير متاح في هذا المتصفح."); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mr = new MediaRecorder(stream);
          const chunks = [];
          mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          mr.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            const reader = new FileReader();
            reader.onload = () => { ln.customAudio = reader.result; saveProject(); showToast("✅ تم حفظ تسجيل صوتك على هذه الجملة!"); render(); };
            reader.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
          };
          b.textContent = "🔴 جاري التسجيل (٥ ثواني)...";
          mr.start();
          setTimeout(() => { if (mr.state === "recording") mr.stop(); }, 5000);
        } catch (_) { showToast("⚠️ اسمح بصلاحية الميكروفون لتسجيل دبلجة صوتك."); }
      };
    });

    // --- TAB 6: DIRECTOR, TRAILER, POSTER & STORYBOARD ---
    const canvas = document.getElementById("cinemaCanvas");
    const stEl = document.getElementById("directorStatus");
    const setSt = (m) => { if (stEl) stEl.textContent = m; };

    const playFull = document.getElementById("playFullEpBtn");
    if (playFull && canvas) playFull.onclick = () => window.KEMET_ENGINE.playEpisode({ canvas, project: PROJECT, scenesToPlay: PROJECT.scenes, onStatus: setSt, recordVideo: false });
    const playCur = document.getElementById("playCurScBtn");
    if (playCur && canvas) playCur.onclick = () => window.KEMET_ENGINE.playEpisode({ canvas, project: PROJECT, scenesToPlay: [PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0]], onStatus: setSt, recordVideo: false });
    const expVid = document.getElementById("exportVidBtn");
    if (expVid && canvas) expVid.onclick = () => window.KEMET_ENGINE.playEpisode({ canvas, project: PROJECT, scenesToPlay: PROJECT.scenes, onStatus: setSt, recordVideo: true });
    const stopBtn = document.getElementById("stopPlayBtn");
    if (stopBtn) stopBtn.onclick = () => { window.KEMET_ENGINE.stopPlayback(); setSt("⏹️ تم الإيقاف"); };

    const playTr = document.getElementById("playTrailerBtn");
    if (playTr && canvas) playTr.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas, project: PROJECT, onStatus: setSt, recordVideo: false });
    const expTr = document.getElementById("exportTrailerBtn");
    if (expTr && canvas) expTr.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas, project: PROJECT, onStatus: setSt, recordVideo: true });
    const printSb = document.getElementById("printStoryboardBtn");
    if (printSb) printSb.onclick = () => printStoryboardPdf();

    const posterCanvas = document.getElementById("posterCanvas");
    if (posterCanvas) {
      window.KEMET_ENGINE.renderPosterCanvas(posterCanvas, PROJECT, POSTER_RATIO);
    }
    document.querySelectorAll(".poster-ratio-btn").forEach((b) => {
      b.onclick = () => { POSTER_RATIO = b.dataset.r; render(); };
    });
    const renPoster = document.getElementById("renderPosterBtn");
    if (renPoster && posterCanvas) renPoster.onclick = () => { window.KEMET_ENGINE.renderPosterCanvas(posterCanvas, PROJECT, POSTER_RATIO); showToast("✨ تم تحديث البوستر الرسمي HD!"); };
    const dlPoster = document.getElementById("dlPosterBtn");
    if (dlPoster && posterCanvas) {
      dlPoster.onclick = () => {
        const a = document.createElement("a");
        a.href = posterCanvas.toDataURL("image/png");
        a.download = `kemet-poster-s${PROJECT.seasonNumber || 1}-${POSTER_RATIO.replace(":", "x")}.png`;
        a.click();
        showToast("⬇️ تم تحميل بوستر المسلسل HD PNG على جهازك!");
      };
    }

    document.querySelectorAll(".apply-preset-btn").forEach((b) => {
      b.onclick = () => {
        const p = window.KEMET_CATALOG.DIRECTOR_PRESETS.find((x) => x.id === b.dataset.id);
        if (!p) return;
        PROJECT.directorPreset = p.id;
        PROJECT.colorLut = p.lut;
        PROJECT.musicMood = p.music;
        PROJECT.aspectRatio = p.ratio;
        PROJECT.scenes.forEach((s) => { s.colorLut = p.lut; s.weatherVfx = p.vfx; s.musicMood = p.music; });
        saveProject();
        showToast(`✅ تم تطبيق قالب الإخراج «${p.name}» على كل المشاهد!`);
        render();
      };
    });

    document.querySelectorAll(".play-sfx-btn").forEach((b) => {
      b.onclick = () => window.KEMET_AUDIO.playSfx(b.dataset.id);
    });
    document.querySelectorAll(".test-music-btn").forEach((b) => {
      b.onclick = () => {
        if (b.dataset.id === "none") window.KEMET_AUDIO.stopMusic();
        else window.KEMET_AUDIO.startMusicMood(b.dataset.id);
      };
    });

    // --- TAB 7: MASTER PROMPTS ---
    const cpMaster = document.getElementById("copyMasterHumanBtn");
    if (cpMaster) {
      cpMaster.onclick = () => {
        const v = document.getElementById("masterHumanOut")?.value || "";
        navigator.clipboard?.writeText(v);
        showToast("📋 تم نسخ البرومبت الماستر العربي الشامل!");
      };
    }

    const shareMaster = document.getElementById("shareMasterBtn");
    if (shareMaster) {
      shareMaster.onclick = async () => {
        const text = document.getElementById("masterHumanOut")?.value || "";
        if (navigator.share) {
          try { await navigator.share({ title: `برومبت كميت: ${PROJECT.seriesTitle}`, text }); showToast("📤 تمت مشاركة البرومبت بنجاح!"); return; } catch (_) {}
        }
        navigator.clipboard?.writeText(text);
        showToast("📋 تم نسخ البرومبت وجاهز للصق مباشرة على واتساب أو تليجرام!");
      };
    }

    const dlMaster = document.getElementById("dlMasterJsonBtn");
    if (dlMaster) {
      dlMaster.onclick = () => {
        const blob = new Blob([document.getElementById("masterJsonOut")?.value || "{}"], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${(PROJECT.seriesTitle || "kemet").replace(/\s+/g, "-")}.kemet-prompt.json`;
        a.click();
        showToast("⬇️ تم تحميل ملف البرومبت الماستر على جهازك!");
      };
    }

    const reimportBtn = document.getElementById("reimportRunMasterBtn");
    if (reimportBtn) {
      reimportBtn.onclick = () => {
        const raw = document.getElementById("masterJsonOut")?.value || "";
        ACTIVE_TAB = "autopilot";
        document.querySelectorAll(".stab").forEach((x) => x.classList.toggle("active", x.dataset.tab === ACTIVE_TAB));
        render();
        runZeroTouchPipeline(raw, true);
      };
    }

    const buildPackBtn = document.getElementById("buildPromptPackBtn");
    if (buildPackBtn) {
      buildPackBtn.onclick = async () => {
        const ch = PROJECT.characters.find((c) => c.id === document.getElementById("paCharSel")?.value) || PROJECT.characters[0];
        const loc = PROJECT.locations.find((l) => l.id === document.getElementById("paLocSel")?.value) || PROJECT.locations[0];
        const outfit = document.getElementById("paOutfitInp")?.value.trim() || ch?.defaultOutfit || "";
        const idea = document.getElementById("paIdeaInp")?.value.trim() || "لقطة دراما مصرية";
        buildPackBtn.disabled = true;
        buildPackBtn.textContent = "⏳ جاري صياغة الـ ٤ برومبتات...";
        let data = null;
        try {
          const r = await fetch("/api/cinema-ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "prompt_architect", prompt: idea, visualDnaEn: ch?.visualDnaEn || "", outfit, location: loc?.promptEn || "" }),
          });
          const j = await r.json();
          if (j && j.ok && j.data) data = j.data;
        } catch (_) {}
        LAST_PROMPT_PACK = data || {
          image_prompt_en: `${ch?.visualDnaEn || "Egyptian actor"}, wearing ${outfit}, inside ${loc?.promptEn || "cinematic Egyptian set"}, 35mm film still, 85mm f/1.4, dramatic cinema lighting, 8k`,
          wardrobe_swap_prompt_en: `Keep the EXACT same face, age, hair and facial identity from reference image 0, change ONLY clothing and accessories to ${outfit}, set inside ${loc?.nameAr || "Egyptian location"}, photorealistic 35mm lighting`,
          video_motion_prompt_en: `Slow dramatic dolly-in camera movement, actor speaking naturally with subtle eye blinks and head motion, ${idea}, 24fps film grain, zero face distortion`,
          negative_prompt_en: "cartoon, anime, face morphing, deformed hands, extra fingers, blurry, text, watermark",
          director_notes_ar: "استخدم عدسة قريبة (85mm) مع إضاءة دافئة على الوش ولقطة Establishing للوكيشن المثبّت قبل الحوار.",
        };
        render();
      };
    }

    document.querySelectorAll(".copy-btn").forEach((b) => {
      b.onclick = () => {
        const el = document.getElementById(b.dataset.target);
        if (el) { navigator.clipboard?.writeText(el.value); showToast("📋 تم النسخ بنجاح!"); }
      };
    });

    // --- TAB 8: CLOUD GPU ---
    const saveGpu = document.getElementById("saveGpuBtn");
    if (saveGpu) {
      saveGpu.onclick = async () => {
        const u = document.getElementById("gpuUrlInp")?.value.trim();
        setGpuUrl(u);
        const resEl = document.getElementById("gpuTestRes");
        if (!u) { showToast("تم مسح رابط السيرفر."); return; }
        if (resEl) resEl.textContent = "⏳ جاري اختبار الاتصال بسيرفر الـ GPU السحابي v2.0...";
        try {
          const r = await fetch(`${u.replace(/\/$/, "")}/health`);
          const j = await r.json();
          if (j && j.ok) {
            if (resEl) resEl.textContent = `✅ متصل بنجاح! كرت الشاشة: ${j.gpu} · الموديلات: ${(j.models || []).join(" + ")}`;
            showToast("🚀 تم ربط سيرفر الـ GPU السحابي المجاني v2.0 بنجاح!");
          } else throw new Error("not ok");
        } catch (_) {
          if (resEl) resEl.textContent = "⚠️ تم حفظ الرابط، وتأكد من تشغيل خلية سيرفر كميت على Kaggle أو Colab أولًا.";
        }
      };
    }
    const clearGpu = document.getElementById("clearGpuBtn");
    if (clearGpu) clearGpu.onclick = () => { setGpuUrl(""); showToast("تم فصل سيرفر الـ GPU."); render(); };
  }

  /* =========================================================================
   * MASTER RENDER & BOOTSTRAP
   * ========================================================================= */
  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    if (ACTIVE_TAB === "autopilot") app.innerHTML = renderAutopilotTab();
    else if (ACTIVE_TAB === "cast") app.innerHTML = renderCastTab();
    else if (ACTIVE_TAB === "locations") app.innerHTML = renderLocationsTab();
    else if (ACTIVE_TAB === "wardrobe") app.innerHTML = renderWardrobeTab();
    else if (ACTIVE_TAB === "scenes") app.innerHTML = renderScenesTab();
    else if (ACTIVE_TAB === "director") app.innerHTML = renderDirectorTab();
    else if (ACTIVE_TAB === "prompts") app.innerHTML = renderPromptsTab();
    else if (ACTIVE_TAB === "cloudgpu") app.innerHTML = renderCloudGpuTab();
    wireTabEvents();
  }

  function updateOnlineBadge() {
    const b = document.getElementById("netBadge");
    if (!b) return;
    b.textContent = navigator.onLine ? "🌐 أونلاين (AI + FLUX.2)" : "📴 أوفلاين (استوديو محلي)";
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".stab").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.KEMET_ENGINE?.stopPlayback();
        ACTIVE_TAB = btn.dataset.tab;
        document.querySelectorAll(".stab").forEach((x) => x.classList.toggle("active", x === btn));
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.getElementById("exportProjBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(PROJECT, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `kemet-series-s${PROJECT.seasonNumber || 1}-ep${PROJECT.episodeNumber || 1}.json`;
      a.click();
      showToast("💾 تم حفظ ملف المسلسل بالكامل (جاهز للميموري كارد)!");
    });

    document.getElementById("importProjInp")?.addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (parsed && Array.isArray(parsed.characters) && Array.isArray(parsed.scenes)) {
          PROJECT = ensureProjectDefaults(parsed);
          SELECTED_SCENE_IDX = 0;
          saveProject();
          showToast(`📂 تم فتح المسلسل «${PROJECT.seriesTitle}» بنجاح!`);
          render();
        } else showToast("⚠️ هذا الملف ليس ملف مشروع كميت صحيح.");
      } catch (_) { showToast("⚠️ تعذر قراءة ملف JSON."); }
    });

    updateOnlineBadge();
    window.addEventListener("online", updateOnlineBadge);
    window.addEventListener("offline", updateOnlineBadge);

    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    render();
  });
})();
