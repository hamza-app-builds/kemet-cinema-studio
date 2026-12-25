/* =========================================================================
 * 🎬 كميت — KEMET Cinema AI Studio Controller v2.5 PRO (js/app.js)
 * 8 Integrated Egyptian AI Series Production & Post-Production Workspaces:
 *   1. autopilot : 1-Click Full Production + Live % Counter & Timer -> Opens Built-In Video Player & Editor!
 *   2. director  : Live Video Player + Under-Screen Director, Montage, Audio Mixing & Mastering EQ, VFX & Poster Console!
 *   3. cast      : 30 Ready Templates + Face Lock DNA + 40 Egyptian Voices (Play/Stop Audio Preview everywhere!)
 *   4. locations : 3,840+ Filming Locations + Series Lock + Location Ambient Audio Preview (Play/Stop!)
 *   5. wardrobe  : 50 Outfits + 35 Accessories (FLUX.2 Face Lock + Accessory Audio Preview Play/Stop!)
 *   6. scenes    : Alternating Dialogue + 3 VFX Modes + AI Continuity Checker (Play/Stop per line!)
 *   7. prompts   : Master Series Prompt Engine + Built-In Preview Screen & 30s Promo Video Player inside the screen!
 *   8. cloudgpu  : Free Cloud GPU Server Connector (Kaggle 32GB / Colab v2.0) + 8 Free AI Video Sites Hub
 * ========================================================================= */
(function () {
  "use strict";

  const PROJ_KEY = "kemet_cinema_project_v2";
  const GPU_KEY = "kemet_cinema_gpu_url_v1";

  let ACTIVE_TAB = "autopilot";
  let DIRECTOR_SUBTAB = "montage"; // montage | mixer | vfx | poster
  let SELECTED_SCENE_IDX = 0;
  let SELECTED_CAST_IDX = 0;
  let SELECTED_WARDROBE_CHAR = "";
  let SELECTED_WARDROBE_SCENE = 0;
  let SELECTED_LOC_CAT = 0;
  let POSTER_RATIO = "16:9";
  let SHOW_SUBTITLES = true;
  let SUBTITLE_STYLE = "cinema_bar"; // cinema_bar | tiktok_karaoke | netflix_clean
  let EXPORT_QUALITY = "720p"; // 720p | 1080p
  let SHOW_CREDITS = true;
  let TRANSITION_MODE = "fade_black";
  let RENDERED_VIDEO_URL = "";
  let RENDERED_VIDEO_EXT = "webm";
  let LAST_PROMPT_PACK = null;
  let PIPELINE_STATUS = { active: false, pct: 0, elapsedSec: 0, text: "" };
  let ACTIVE_PREVIEW_TAG = "";
  let PROJECT = loadProject();

  function hasCloudApi() {
    if (location.protocol === "file:") return false;
    if (/\.github\.io$/i.test(location.hostname)) return false;
    if (/^(127\.0\.0\.1|localhost)$/i.test(location.hostname)) return false;
    return true;
  }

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

  function switchTab(tabName) {
    window.KEMET_ENGINE?.stopPlayback();
    window.KEMET_PHOTO_STUDIO?.stopPhotoPlayback?.();
    ACTIVE_PREVIEW_TAG = "";
    ACTIVE_TAB = tabName;
    document.querySelectorAll(".stab").forEach((x) => x.classList.toggle("active", x.dataset.tab === ACTIVE_TAB));
    const moreBtn = document.getElementById("moreSheetBtn");
    if (moreBtn) {
      const inMore = ["cast", "locations", "wardrobe", "scenes", "prompts", "cloudgpu", "admin"].includes(ACTIVE_TAB);
      moreBtn.classList.toggle("active", inMore);
    }
    const sheet = document.getElementById("moreSheet");
    if (sheet) sheet.classList.add("hidden");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleAudioPreview(tag, startFn) {
    window.KEMET_AUDIO?.unlockAudio?.();
    if (ACTIVE_PREVIEW_TAG === tag) {
      window.KEMET_AUDIO?.stopAll();
      ACTIVE_PREVIEW_TAG = "";
      render();
      return;
    }
    window.KEMET_AUDIO?.stopAll();
    ACTIVE_PREVIEW_TAG = tag;
    render();
    Promise.resolve(startFn()).finally(() => {
      if (ACTIVE_PREVIEW_TAG === tag && !window.KEMET_AUDIO?.getPlayingTag()) {
        ACTIVE_PREVIEW_TAG = "";
        render();
      }
    });
  }

  function defaultProject() {
    return {
      schemaVersion: "2.5-PRO",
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
    const wasOldSchema = !p || p.schemaVersion !== "4.5-REAL";
    const out = Object.assign({}, def, p || {});
    out.schemaVersion = "4.5-REAL";
    if (!Array.isArray(out.characters) || !out.characters.length) out.characters = def.characters;
    if (!Array.isArray(out.scenes) || !out.scenes.length) out.scenes = def.scenes;
    if (!Array.isArray(out.locations) || !out.locations.length) out.locations = def.locations;
    if (!Array.isArray(out.episodesArchive)) out.episodesArchive = [];
    if (!Array.isArray(out.seasonBible30)) out.seasonBible30 = [];
    if (!out.themeCredits) {
      out.themeCredits = {
        channel: "كميت دراما HD",
        producer: "استوديو كميت للإنتاج",
        director: "المخرج الآلي كميت AI",
        writer: "ورشة كميت الدرامية",
        songLyrics: "",
      };
    }
    if (!out.seasonNumber) out.seasonNumber = 1;
    // Upgrade empty or legacy code-drawn cartoon placeholders to REAL 35mm photorealistic actors & locations!
    if (window.KEMET_SEASON) {
      out.characters.forEach((c, i) => {
        const isLegacyCartoon = wasOldSchema && !c.userUploaded && String(c.photo || "").startsWith("data:image/");
        if (!c.photo || isLegacyCartoon) c.photo = window.KEMET_SEASON.makeOfflinePortrait(c, i);
      });
      out.locations.forEach((l, i) => {
        const isLegacyCartoon = wasOldSchema && !l.userUploaded && String(l.photo || "").startsWith("data:image/");
        if (!l.photo || isLegacyCartoon) l.photo = window.KEMET_SEASON.makeOfflineLocation(l, i);
      });
    }
    out.scenes.forEach((sc) => {
      if (!sc.vfxMode) sc.vfxMode = "manual";
      if (!sc.dynamicLight) sc.dynamicLight = "none";
      if (!sc.shotType) sc.shotType = "close_up";
      if (!sc.outfitOverrides) sc.outfitOverrides = {};
      if (!sc.outfitOverridesEn) sc.outfitOverridesEn = {};
      if (!sc.accessoryOverrides) sc.accessoryOverrides = {};
      if (!sc.accessoryOverridesEn) sc.accessoryOverridesEn = {};
      if (!sc.wardrobeImages) sc.wardrobeImages = {};
      if (!sc.stagePos) sc.stagePos = {};
      if (!Array.isArray(sc.dialogue)) sc.dialogue = [];
    });
    return out;
  }

  function loadProject() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROJ_KEY) || localStorage.getItem("kemet_cinema_project_v1") || "null");
      if (raw && Array.isArray(raw.characters) && Array.isArray(raw.scenes)) {
        const upgraded = ensureProjectDefaults(raw);
        if (raw.schemaVersion !== "4.5-REAL") {
          try { localStorage.setItem(PROJ_KEY, JSON.stringify(upgraded)); } catch (_) {}
        }
        return upgraded;
      }
    } catch (_) {}
    return ensureProjectDefaults(defaultProject());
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
   * FAITHFUL ARABIC PROMPT PARSER FOR SERIES PRODUCTION (NO CANNED OVERWRITES!)
   * Extracts actual character names, gender, location, night/day, music, SFX & hook!
   * ========================================================================= */
  function buildOfflineSeriesFromPrompt(promptText) {
    const raw = String(promptText || "").trim();
    const low = raw.toLowerCase();

    const isComedy = /كوميد|ضحك|مضحك|هزار/i.test(low);
    const isPolice = /بوليس|ظابط|ضابط|تحقيق|جريم|مباحث|قتل|قضي/i.test(low);
    const isHorror = /رعب|جن|لعن|مسكون|خوف|صوت غريب|مرعب/i.test(low);
    const isSad = /حزين|حزينة|شجن|دموع|فراق|مؤثر/i.test(low);
    const isSaidi = /صعيد|قنا|أسيوط|سوهاج|الأقصر|أسوان|قرية|قريته|دوار/i.test(low);
    const isShaabi = /حارة|شعب|بلطج|شقي|مسجل|معلم/i.test(low);
    const isNight = /بالليل|ليل|ليلاً|ظلام|فجر|منتصف الليل|عتمة/i.test(low);
    const hasWind = /رياح|هوا|عاصف/i.test(low);
    const hasWoodDoor = /باب|خشب|خبط|طرق/i.test(low);
    const hasRain = /مطر|ممطر/i.test(low);
    const hasSand = /عاصفة رمل|رمال/i.test(low);

    // 1) Extract REAL characters mentioned in user's prompt (NEVER overwrite with canned Mansour/Ghoneim!)
    const commonNames = [
      ["حسن", "male", "M03"], ["أحمد", "male", "M01"], ["محمد", "male", "M01"], ["يوسف", "male", "M03"],
      ["عمر", "male", "M01"], ["كريم", "male", "M07"], ["خالد", "male", "M01"], ["طارق", "male", "M06"],
      ["محمود", "male", "M02"], ["علي", "male", "M01"], ["سالم", "male", "M02"], ["منصور", "male", "M03"],
      ["إبراهيم", "male", "M02"], ["مصطفى", "male", "M01"], ["فارس", "male", "M03"], ["مازن", "male", "M01"],
      ["سارة", "female", "F01"], ["مريم", "female", "F01"], ["فاطمة", "female", "F03"], ["ليلى", "female", "F01"],
      ["نور", "female", "F06"], ["سلمى", "female", "F01"], ["هند", "female", "F02"], ["زينب", "female", "F03"],
    ];
    const dialect = isSaidi ? "صعيدي" : isShaabi ? "شعبي قاهري" : "مصري قاهري";
    const chars = [];
    const addChar = (name, role, gender, voiceId, outfit, photo) => {
      if (chars.some((c) => c.name === name)) return;
      chars.push({
        id: `c${chars.length + 1}`,
        name, role, gender, dialect, voiceId,
        age: gender === "female" && /أم|والد/i.test(name) ? "55" : "32",
        defaultOutfit: outfit,
        defaultOutfitEn: gender === "female" ? "authentic traditional Egyptian shawl and modest dress" : (isSaidi ? "traditional Upper Egyptian dark galabeya and shawl" : "dark Egyptian casual jacket"),
        visualDnaEn: `Photorealistic 35mm cinema portrait of Egyptian ${gender === "female" ? "woman" : "man"} (${name}), authentic lighting, 85mm lens`,
        seed: 310000 + chars.length * 71231,
        photo,
      });
    };

    for (const [nm, g, vid] of commonNames) {
      if (new RegExp(`(^|[\\s،.:«"'])${nm}([\\s،.:»"']|$)`).test(raw)) {
        const label = isSaidi && g === "male" && chars.length === 0 ? `${nm} الصعيدي` : nm;
        addChar(label, chars.length === 0 ? "البطل الرئيسي" : "شخصية رئيسية", g, vid,
          g === "female" ? "ملابس مصرية محتشمة" : (isSaidi ? "جلباب صعيدي داكن وشال" : "جاكيت داكن"),
          g === "female" ? "assets/cast/layla.jpg" : "assets/cast/mansour.jpg");
      }
    }
    if (/أمه|والدته|الأم|مامته|أمي/i.test(raw)) {
      addChar("الأم", "والدة البطل", "female", "F03", "شال صعيدي أسود وطرحة تقليدية", "assets/cast/nafisa.jpg");
    }
    if (/أخته|شقيقته/i.test(raw)) {
      addChar("الأخت", "شقيقة البطل", "female", "F01", "ملابس مصرية أنيقة", "assets/cast/layla.jpg");
    }
    if (/أبوه|والده|الحاج|العمدة/i.test(raw)) {
      addChar("الوالد", "كبير العائلة", "male", "M02", "جلباب صعيدي وعمة بيضاء", "assets/cast/ghoneim.jpg");
    }
    if (/ظابط|ضابط|محقق/i.test(raw)) {
      addChar("الضابط المحقق", "رئيس المباحث", "male", "M06", "بدلة شرطة داكنة", "assets/cast/officer.jpg");
    }
    if (!chars.length) {
      addChar("بطل الحكاية", "البطل الرئيسي", "male", "M01", "ملابس درامية مصرية", "assets/cast/mansour.jpg");
    }
    if (chars.length === 1) {
      addChar("الشاهد الغامض", "شخصية محورية", "male", "M02", "جلباب داكن", "assets/cast/ghoneim.jpg");
    }

    // 2) Extract REAL Location, Time, Music, SFX & VFX faithfully
    const placeMatch = raw.match(/(?:في|إلى|داخل|قريته في|قرية|مدينة|شارع|بيت|قصر|دوار)\s+([^\s،.!؟]+(?:\s+[^\s،.!؟]+){0,2})/);
    const loc1Name = placeMatch ? placeMatch[0].trim() : (isSaidi ? "قرية في قنا" : "القاهرة القديمة");
    const loc2Name = /البيت|الدار|المنزل|جوه البيت/i.test(raw) ? "مدخل البيت القديم من الداخل" : loc1Name;

    const timeAr = isNight ? "ليلاً في الظلام والهدوء" : "وقت الغروب";
    const colorLut = isNight || isHorror ? "dark_cinema" : isSad ? "vintage_90s" : "saidi_warm";
    const musicMood = isSad ? "sad_ney" : isHorror ? "horror_drone" : isComedy ? "comedy_playful" : isPolice ? "drama_tense" : "saidi_oud";
    const weatherVfx = hasRain ? "rain" : hasSand ? "sandstorm" : (hasWind || isNight) ? "fog_smoke" : "dust_motes";
    const sfx1 = hasWind ? "wind_desert" : hasWoodDoor ? "door_slam" : isHorror ? "heartbeat" : "dramatic_boom";
    const sfx2 = hasWoodDoor ? "door_slam" : isHorror ? "heartbeat" : "dramatic_boom";
    const locPhoto = isNight ? "assets/locations/cairo_night.jpg" : (isSaidi ? "assets/locations/dawwar_sunset.jpg" : "assets/locations/nile_sunset.jpg");

    // 3) Extract REAL Cliffhanger / Hook from prompt (NEVER drop it!)
    const hookMatch = raw.match(/(?:خطاف|وفجأة|فجأة|صوت غريب|ونهاية|المفاجأة)[^.!؟\n]*/);
    const hookText = hookMatch ? hookMatch[0].replace(/^خطاف\s*:?\s*/, "").trim() : "";

    const hero = chars[0];
    const second = chars[1];
    const isMother = second.name === "الأم";
    const titleShort = raw.split(/[،.!؟\n]/)[0].trim().slice(0, 48) || `حكاية ${hero.name}`;

    const locs = [
      { id: "loc1", nameAr: loc1Name, timeAr, moodAr: isSad ? "دراما حزينة" : isHorror ? "غموض وتشويق" : "دراما مصرية", locked: true, seed: 551100, photo: locPhoto, promptEn: `Photorealistic 35mm cinematic shot of ${loc1Name} in Egypt, ${isNight ? "dark atmospheric night lighting" : "warm sunset lighting"}, authentic Egyptian architecture, 8k` },
      { id: "loc2", nameAr: loc2Name, timeAr, moodAr: "ذروة وتشويق", locked: true, seed: 662200, photo: isNight ? "assets/locations/cairo_night.jpg" : "assets/locations/lantern_courtyard.jpg", promptEn: `Photorealistic 35mm cinematic interior of ${loc2Name} in Egypt at ${isNight ? "night with dim warm lantern" : "dusk"}, dramatic shadows, 8k` },
    ];

    return ensureProjectDefaults({
      seriesTitle: titleShort,
      tagline: raw.slice(0, 140),
      genre: isSad ? "دراما إنسانية حزينة" : isHorror ? "غموض وتشويق" : isSaidi ? "دراما صعيدية" : "دراما مصرية",
      directorPreset: isHorror ? "egypt_horror" : isPolice ? "police_thriller" : "saidi_epic",
      colorLut,
      aspectRatio: "16:9",
      musicMood,
      seasonNumber: 1,
      episodeNumber: 1,
      episodeTitle: `الحلقة ١: ${titleShort}`,
      locations: locs,
      characters: chars,
      scenes: [
        {
          id: "s1",
          title: `المشهد ١: عودة ${hero.name} إلى ${loc1Name}`,
          locationId: "loc1",
          location: loc1Name,
          timeOfDay: timeAr,
          cameraMove: "slow_zoom_in",
          shotType: "close_up",
          vfxMode: "pre_prompt",
          weatherVfx,
          dynamicLight: isNight ? "lightning_flash" : "golden_sunset",
          colorLut,
          musicMood,
          sfxCue: sfx1,
          outfitOverrides: { [hero.id]: hero.defaultOutfit, [second.id]: second.defaultOutfit },
          outfitOverridesEn: { [hero.id]: hero.defaultOutfitEn, [second.id]: second.defaultOutfitEn },
          accessoryOverrides: {},
          accessoryOverridesEn: {},
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: locs[0].promptEn,
          videoPromptEn: `Slow cinematic dolly-in at ${isNight ? "night" : "dusk"}, ${hero.name} arriving home in Egypt, 24fps`,
          dialogue: [
            { charId: hero.id, lineAr: isMother ? `يا أمه… أنا ${hero.name}، رجعتلك أخيرًا في الليل ده عشان أطمن عليكي.` : `أخيرًا رجعت لـ ${loc1Name}… كل حاجة هنا لسه زي ما هي وسط السكون ده.`, emotion: isSad ? "حزين ومشتاق" : "متأثر", acousticEnv: "normal" },
            { charId: second.id, lineAr: isMother ? `يا حبيبي يا ${hero.name}! نورت البيت يا ضنايا… ادخل بسرعة الهوا ساقع بره!` : `حمد الله على السلامة يا ${hero.name}… بس جيتك في الوقت ده وراها حكاية كبيرة!`, emotion: isSad ? "متأثرة ودافئة" : "حذر", acousticEnv: "normal" },
          ],
        },
        {
          id: "s2",
          title: hookText ? `المشهد ٢ (الخطاف): ${hookText}` : `المشهد ٢: اللحظة الحاسمة داخل ${loc2Name}`,
          locationId: "loc2",
          location: loc2Name,
          timeOfDay: timeAr,
          cameraMove: "dolly_dramatic",
          shotType: "two_shot",
          vfxMode: "pre_prompt",
          weatherVfx,
          dynamicLight: isNight ? "fire_flicker" : "golden_sunset",
          colorLut,
          musicMood: hookText ? "horror_drone" : musicMood,
          sfxCue: sfx2,
          outfitOverrides: { [hero.id]: hero.defaultOutfit, [second.id]: second.defaultOutfit },
          outfitOverridesEn: { [hero.id]: hero.defaultOutfitEn, [second.id]: second.defaultOutfitEn },
          accessoryOverrides: {},
          accessoryOverridesEn: {},
          wardrobeImages: {},
          sceneImage: "",
          imagePromptEn: locs[1].promptEn,
          videoPromptEn: `Tense dramatic two-shot inside Egyptian house at night, sudden suspenseful turn, 24fps`,
          dialogue: [
            { charId: second.id, lineAr: hookText ? `استنى يا ${hero.name}… اسمع! في ${hookText}! مين اللي جوه؟!` : `اسمعني كويس يا ${hero.name}… في حاجة غريبة بتحصل جوه البيت من أيام!`, emotion: "خوف وتوتر", acousticEnv: "whisper" },
            { charId: hero.id, lineAr: hookText ? `خليكي مكانك يا ${second.name}… أنا هدخل أشوف إيه مصدر ${hookText} ده بنفسي!` : `ما تخافيش… أنا هنا دلوقتي ومش هسيبك غير لما نعرف الحقيقة كاملة!`, emotion: "حازم ومتوتر", acousticEnv: "normal" },
          ],
        },
      ],
    });
  }

  /* =========================================================================
   * MASTER SERIES PROMPT PACK BUILDER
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
      kemetMasterPrompt: "4.0-WORLD-CLASS",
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

    return `🎬 برومبت كميت الماستر (KEMET MASTER PROMPT v4.0 WORLD-CLASS)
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
   * IMAGE GENERATOR (Cloud GPU -> Cloudflare FLUX.2 -> Clean Studio Art Fallback)
   * Strictly rejects HTTP 402 / rate-limit error images so canvas NEVER breaks!
   * ========================================================================= */
  async function generateCinemaImage({ prompt, referenceImage = "", seed = 441821, width = 768, height = 768, isLocation = false, fallbackObj = null, fallbackIdx = 0 }) {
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
          if (j && j.image) return { ok: true, image: j.image, provider: "Cloud GPU v3.0 (Kaggle/Colab)" };
        }
      } catch (_) {}
    }

    // Try the user's Cloudflare Workers Free FLUX.2 Klein 4B (10,000 Neurons/day; usage scales with output pixels).
    if (window.KEMET_ACCOUNTS?.callSmartImageEngine) {
      const wr = await window.KEMET_ACCOUNTS.callSmartImageEngine({ prompt, seed, width, height });
      if (wr && wr.ok && wr.image) return wr;
    }

    if (hasCloudApi()) {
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
    }

    // Verified instant studio artwork fallback (zero 402 rate-limit error PNGs!)
    if (window.KEMET_SEASON) {
      const img = isLocation
        ? window.KEMET_SEASON.makeOfflineLocation(fallbackObj || { nameAr: "موقع تصوير مصري", timeAr: "وقت الغروب" }, fallbackIdx)
        : window.KEMET_SEASON.makeOfflinePortrait(fallbackObj || { name: "بطل كميت", gender: "male", dialect: "قاهري" }, fallbackIdx);
      return { ok: true, image: img, provider: "رسم سينمائي فوري (اربط GPU للصور الواقعية)" };
    }
    return { ok: false, image: "", provider: "none" };
  }

  /* =========================================================================
   * ZERO-TOUCH AUTO-PRODUCE PIPELINE WITH LIVE % COUNTER & ELAPSED TIMER
   * ========================================================================= */
  async function runZeroTouchPipeline(rawInput, autoGenImages = true, openPlayerAfter = true) {
    const startedAt = Date.now();
    let timerId = null;

    const updateUiCounter = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      PIPELINE_STATUS.elapsedSec = elapsed;
      const bar = document.getElementById("pipeFill");
      const lbl = document.getElementById("pipeLbl");
      const pctEl = document.getElementById("pipePct");
      const clkEl = document.getElementById("pipeClock");
      if (bar) bar.style.width = `${PIPELINE_STATUS.pct}%`;
      if (lbl) lbl.textContent = PIPELINE_STATUS.text;
      if (pctEl) pctEl.textContent = `${PIPELINE_STATUS.pct}%`;
      if (clkEl) clkEl.textContent = `⏱️ ${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
    };

    const setProg = (pct, text) => {
      PIPELINE_STATUS = { ...PIPELINE_STATUS, active: true, pct, text };
      updateUiCounter();
    };

    timerId = setInterval(updateUiCounter, 300);

    try {
      setProg(15, "⚡ ١/٥: تحليل البرومبت وتجهيز الأبطال والـ ٤٠ صوت واللوكيشنات...");
      let parsedJson = null;
      let generationSource = "offline-template";
      const trimmed = String(rawInput || "").trim();
      if (trimmed.startsWith("{")) {
        try { parsedJson = JSON.parse(trimmed); } catch (_) {}
      }

      if (parsedJson && Array.isArray(parsedJson.characters) && Array.isArray(parsedJson.scenes)) {
        generationSource = "imported-project";
        PROJECT = ensureProjectDefaults(parsedJson);
      } else {
        let filled = null;
        if (hasCloudApi()) {
          try {
            const r = await fetch("/api/cinema-ai", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mode: "auto_series_from_prompt", prompt: trimmed }),
            });
            const j = await r.json();
            if (j && j.ok && j.data && Array.isArray(j.data.characters)) filled = j.data;
          } catch (_) {}
        }

        if (filled) {
          generationSource = "cloud-ai";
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
      SELECTED_CAST_IDX = 0;
      window.KEMET_ACCOUNTS?.recordQuotaUse?.("local_studio", 1);
      saveProject();

      if (autoGenImages) {
        setProg(42, "🎨 ٢/٥: توليد وتثبيت صور الأبطال...");
        for (let i = 0; i < PROJECT.characters.length; i++) {
          const ch = PROJECT.characters[i];
          if (!ch.photo) {
            setProg(42 + Math.round((i / Math.max(1, PROJECT.characters.length)) * 22), `🎨 تجهيز البطل: ${ch.name}...`);
            const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "authentic Egyptian cinema wardrobe"}, photorealistic 35mm cinema still, 8k`;
            const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821, width: 768, height: 768, fallbackObj: ch, fallbackIdx: i });
            if (res.ok && res.image) ch.photo = res.image;
          }
        }
        saveProject();

        setProg(70, "📍 ٣/٥: توليد وتثبيت ديكورات اللوكيشنات (16:9)...");
        for (let i = 0; i < PROJECT.locations.length; i++) {
          const loc = PROJECT.locations[i];
          if (!loc.photo) {
            setProg(70 + Math.round((i / Math.max(1, PROJECT.locations.length)) * 18), `📍 تجهيز لوكيشن: ${loc.nameAr}...`);
            const res = await generateCinemaImage({ prompt: loc.promptEn, seed: loc.seed || 771201, width: 896, height: 512, isLocation: true, fallbackObj: loc, fallbackIdx: i });
            if (res.ok && res.image) loc.photo = res.image;
          }
        }
        saveProject();
      }

      setProg(92, "✨ ٤/٥: ضبط الكادرات والمؤثرات والمكساج...");
      runContinuityAutoFix(false);
      saveProject();

      const sourceLabel = generationSource === "cloud-ai"
        ? "تم إنشاء السيناريو عبر خدمة AI متصلة"
        : generationSource === "imported-project"
          ? "تم تحميل مشروع جاهز من ملف"
          : "تم إنشاء السيناريو محليًا بقوالب الاستوديو — وليس توليد AI سحابي";
      setProg(100, `✅ ٥/٥: ${sourceLabel}. «${PROJECT.seriesTitle}» جاهز في شاشة المونتاج.`);
      clearInterval(timerId);
      PIPELINE_STATUS.active = false;
      showToast(`🎬 ${sourceLabel}. فتحتلك استوديو المونتاج.`);
      if (openPlayerAfter) switchTab("director");
      else render();
    } catch (err) {
      clearInterval(timerId);
      PIPELINE_STATUS.active = false;
      showToast(`⚠️ حدث خطأ أثناء الإنتاج: ${err.message || err}`);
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
    if (notify) { showToast("✅ تم إصلاح الترابط الدرامي تلقائيًا!"); render(); }
  }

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
      </body></html>`);
    win.document.close();
  }

  /* =========================================================================
   * TAB 1: ⚡ المخرج الآلي (Runway / Kling Clean 1-CTA Hero + 30-Episode Bible)
   * ========================================================================= */
  function renderAutopilotTab() {
    const tpls = window.KEMET_CATALOG?.AUTO_SERIES_TEMPLATES || [];
    const presets = window.KEMET_CATALOG?.DIRECTOR_PRESETS || [];
    const archived = PROJECT.episodesArchive || [];
    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <span class="badge badge-gold">⚡ KEMET v6.0 EGYPTIAN VOICE & SMART STUDIO</span>
            <h2 style="margin:5px 0 3px">اكتب فكرة المسلسل، أو ارفع حزمة برومبت مضغوطة (ZIP)، أو أنتج بالصور فقط!</h2>
          </div>
          <span class="badge badge-teal">الموسم ${PROJECT.seasonNumber || 1} · الحلقة ${PROJECT.episodeNumber || 1}</span>
        </div>

        <textarea id="autoPromptInp" class="txt" rows="3" style="margin-top:8px" placeholder="الصق برومبت الإنتاج الكامل هنا (شخصيات، لوكيشنات، حوار، إخراج، مؤثرات) أو اختار قالب جاهز من تحت..."></textarea>

        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="btn btn-gold btn-lg" id="runZeroTouchBtn">🚀 أنتج المسلسل الآن وافتح المونتاج</button>
          <button type="button" class="btn btn-teal btn-sm" id="openPhotoStudioQuickBtn">🖼️ وضع الفيديو بالصور فقط (٢٠ خط + ٢٤ راوي)</button>
          <label class="btn btn-outline btn-sm" style="cursor:pointer">
            📦 استيراد حزمة ZIP
            <input type="file" id="homeZipImportInp" accept=".zip,application/zip" hidden />
          </label>
          <label class="btn btn-outline btn-sm" style="cursor:pointer">
            📥 استيراد JSON
            <input type="file" id="importMasterPromptInp" accept=".json" hidden />
          </label>
        </div>

        <div class="sub-box" style="margin-top:10px;padding:9px 12px">
          <div class="counter-row" style="font-size:0.8rem">
            <span id="pipeLbl">${esc(PIPELINE_STATUS.text || "⏳ جاهز — اختر قالب سريع أو اكتب فكرتك واضغط «🚀 أنتج المسلسل الآن»")}</span>
            <span style="display:flex;gap:6px">
              <span id="pipePct" class="badge badge-gold">${PIPELINE_STATUS.pct || 0}%</span>
              <span id="pipeClock" class="badge badge-teal">⏱️ 00:${String(PIPELINE_STATUS.elapsedSec || 0).padStart(2, "0")}</span>
            </span>
          </div>
          <div class="progress-track"><div id="pipeFill" class="progress-fill" style="width:${PIPELINE_STATUS.pct || 0}%"></div></div>
        </div>

        <div class="field-label" style="margin-top:10px">🎯 ٨ قوالب مسلسلات مصرية جاهزة (٤×٢ متناسقة):</div>
        <div class="grid-4">
          ${tpls.map((t, i) => `
            <button type="button" class="sfx-btn auto-tpl-btn" data-idx="${i}">
              <div>${t.ico} ${esc(t.title)}</div>
              <div class="muted" style="font-size:0.72rem;margin-top:2px">${esc(t.prompt.slice(0, 50))}...</div>
            </button>
          `).join("")}
        </div>
      </section>

      <section class="card card-teal">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <span class="badge badge-gold">📅 RAMADAN 30-EPISODE SHOWRUNNER</span>
            <h3 style="margin:4px 0 0">خريطة مسلسل ٣٠ حلقة + الأجزاء والمواسم</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-gold btn-sm" id="build30EpBtn">📅 ابنِ ٣٠ حلقة الآن</button>
            <button type="button" class="btn btn-teal btn-sm" id="genNextEpAutoBtn">➕ الحلقة ${(PROJECT.episodeNumber || 1) + 1}</button>
            <button type="button" class="btn btn-outline btn-sm" id="genNextSeasonBtn">🏆 الجزء ${(PROJECT.seasonNumber || 1) + 1}</button>
          </div>
        </div>
        ${(PROJECT.seasonBible30 || []).length ? `
          <div class="ep30-grid" style="margin-top:10px">
            ${PROJECT.seasonBible30.map((ep, idx) => `
              <div class="ep30-card">
                <div>
                  <span class="badge badge-teal" style="font-size:0.66rem">${esc(ep.act)}</span>
                  <div style="font-weight:900;font-size:0.82rem;margin-top:3px">${esc(ep.title)}</div>
                  <div class="muted" style="font-size:0.72rem;margin-top:2px">${esc(ep.summaryAr.slice(0, 75))}...</div>
                </div>
                <button type="button" class="btn btn-gold btn-sm load-ep30-btn" data-idx="${idx}">🎬 افتح ح${ep.episodeNumber}</button>
              </div>
            `).join("")}
          </div>
        ` : ""}
        ${archived.length ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
            ${archived.map((ep, idx) => `
              <button type="button" class="btn btn-outline btn-sm load-arch-ep" data-idx="${idx}">🎞️ ج${ep.seasonNumber || 1}·ح${ep.episodeNumber}</button>
            `).join("")}
          </div>
        ` : ""}
      </section>

      <section class="card">
        <h3 style="margin:0 0 8px">📺 إعدادات المسلسل السريعة</h3>
        <div class="grid-3">
          <div><label class="field-label">اسم المسلسل</label><input class="inp" id="pSeriesTitle" value="${esc(PROJECT.seriesTitle)}" /></div>
          <div><label class="field-label">عنوان الحلقة</label><input class="inp" id="pEpTitle" value="${esc(PROJECT.episodeTitle)}" /></div>
          <div>
            <label class="field-label">المقاس</label>
            <select class="sel" id="pAspect">
              <option value="16:9" ${PROJECT.aspectRatio === "16:9" ? "selected" : ""}>📺 سينما ويوتيوب (16:9)</option>
              <option value="9:16" ${PROJECT.aspectRatio === "9:16" ? "selected" : ""}>📱 تيك توك وريلز (9:16)</option>
              <option value="1:1" ${PROJECT.aspectRatio === "1:1" ? "selected" : ""}>🟦 مربع سوشيال (1:1)</option>
            </select>
          </div>
        </div>
        <div class="grid-2" style="margin-top:6px">
          <div>
            <label class="field-label">قالب الإخراج</label>
            <select class="sel" id="pDirectorPreset">
              ${presets.map((p) => `<option value="${p.id}" ${PROJECT.directorPreset === p.id ? "selected" : ""}>${p.ico} ${esc(p.name)}</option>`).join("")}
            </select>
          </div>
          <div><label class="field-label">جملة البرومو</label><input class="inp" id="pTagline" value="${esc(PROJECT.tagline)}" /></div>
        </div>
      </section>
    `;
  }

  /* =========================================================================
   * TAB 2: 🎬 استوديو المونتاج المنقسم (CapCut / Premiere Split-Pane Editor!)
   * ========================================================================= */
  function renderDirectorTab() {
    if (SELECTED_SCENE_IDX >= PROJECT.scenes.length) SELECTED_SCENE_IDX = 0;
    const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
    const cats = window.KEMET_CATALOG;
    const mix = window.KEMET_AUDIO?.getMix() || { dialogueVol: 1, musicVol: 0.45, sfxVol: 0.9, bassDb: 2, midDb: 0, trebleDb: 1, compressorOn: true, autoDucking: true, speed: 1 };
    const leadCharId = sc?.dialogue?.[0]?.charId || PROJECT.characters[0]?.id || "c1";
    const stg = sc?.stagePos?.[leadCharId] || { x: 0, y: 0, scale: 1, flipX: false, brightness: 1 };
    const cr = PROJECT.themeCredits || { channel: "كميت دراما HD", producer: "استوديو كميت", director: "كميت AI", writer: "ورشة كميت", songLyrics: "" };
    const songPl = ACTIVE_PREVIEW_TAG === "theme_song_play";

    return `
      <div class="editor-split">
        <!-- LEFT/MAIN STAGE COLUMN: Edge-to-Edge Canvas + Transport + 4-Track Scrubbable Timeline -->
        <div class="editor-stage-col">
          <div class="card card-gold" style="padding:10px;margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
              <strong style="font-size:0.9rem">🎬 ${esc(PROJECT.seriesTitle)} · ${esc(PROJECT.episodeTitle)}</strong>
              <span id="directorStatus" class="pill" style="font-size:0.7rem">🖐️ اسحب الصورة لضبط الكادر</span>
            </div>

            <div class="cinema-monitor-wrap">
              <canvas id="cinemaCanvas" class="cinema-canvas" width="960" height="540"></canvas>
              <div style="display:flex;align-items:center;gap:8px;margin-top:6px;padding:0 4px">
                <div class="progress-track" style="flex:1;height:6px;margin:0"><div id="playProgFill" class="progress-fill" style="width:0%"></div></div>
                <span id="playProgPct" style="font-size:0.72rem;color:#FDE68A;font-family:monospace">0%</span>
              </div>
            </div>

            <!-- Compact World-Class Transport & Export Bar -->
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px">
              <button type="button" class="btn btn-gold btn-sm" id="playFullEpBtn">▶️ تشغيل الحلقة</button>
              <button type="button" class="btn btn-teal btn-sm" id="playCurScBtn">🎬 المشهد</button>
              <button type="button" class="btn btn-danger btn-sm" id="stopPlayBtn">⏹️ إيقاف</button>
              <button type="button" class="btn btn-gold btn-sm" id="exportVidBtn">🎥 تصدير ${EXPORT_QUALITY}</button>
              <button type="button" class="btn btn-teal btn-sm" id="renderToVideoElBtn">🎞️ مشغّل فيديو</button>
              <button type="button" class="btn btn-outline btn-sm" id="playTrailerBtn">🔥 برومو ٣٠ث</button>
              <button type="button" class="btn btn-outline btn-sm" id="gpuAnimateSceneBtn">🎭 شفاه GPU</button>
            </div>

            ${RENDERED_VIDEO_URL ? `
              <div class="sub-box" style="margin-bottom:8px;border-color:#14B8A6;padding:8px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                  <strong style="font-size:0.8rem">✅ مشغّل الفيديو المدمج (${RENDERED_VIDEO_EXT.toUpperCase()})</strong>
                  <a class="btn btn-gold btn-sm" href="${RENDERED_VIDEO_URL}" download="kemet-s${PROJECT.seasonNumber || 1}-ep${PROJECT.episodeNumber || 1}.${RENDERED_VIDEO_EXT}">⬇️ تحميل</a>
                </div>
                <video id="renderedEpisodeVideo" controls style="width:100%;max-height:280px;border-radius:8px;background:#000" src="${RENDERED_VIDEO_URL}"></video>
              </div>
            ` : ""}

            <!-- 4-Track Pro NLE Timeline PINNED directly under the video screen! -->
            ${window.KEMET_TIMELINE ? window.KEMET_TIMELINE.render4TrackTimelineHtml(PROJECT, SELECTED_SCENE_IDX, mix.autoDucking !== false) : ""}

            <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">
              <button type="button" class="btn btn-outline btn-sm" id="tlMoveUpBtn">⬆️ تقديم</button>
              <button type="button" class="btn btn-outline btn-sm" id="tlMoveDnBtn">⬇️ تأخير</button>
              <button type="button" class="btn btn-gold btn-sm" id="tlSplitBtn">✂️ تقسيم نصين</button>
              <button type="button" class="btn btn-teal btn-sm" id="tlDupBtn">📋 نسخ</button>
              <button type="button" class="btn btn-outline btn-sm" id="tlAddBtn">➕ مشهد</button>
              ${PROJECT.scenes.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" id="tlDelBtn">🗑️ حذف</button>` : ""}
            </div>
          </div>
        </div>

        <!-- DOCKED INSPECTOR PANEL (Right beside Canvas on Desktop — Zero scrolling away!) -->
        <aside class="editor-inspector-col">
          <div class="console-tabs">
            <button type="button" class="ctab ${DIRECTOR_SUBTAB === "montage" ? "active" : ""} dir-sub-btn" data-sub="montage">🖐️ الكادر والحوار</button>
            <button type="button" class="ctab ${DIRECTOR_SUBTAB === "mixer" ? "active" : ""} dir-sub-btn" data-sub="mixer">🎛️ المكساج</button>
            <button type="button" class="ctab ${DIRECTOR_SUBTAB === "vfx" ? "active" : ""} dir-sub-btn" data-sub="vfx">✨ المؤثرات</button>
            <button type="button" class="ctab ${DIRECTOR_SUBTAB === "poster" ? "active" : ""} dir-sub-btn" data-sub="poster">📺 التتر والبوستر</button>
          </div>

          ${DIRECTOR_SUBTAB === "montage" && sc ? `
            <div>
              <div class="grid-2" style="margin-bottom:8px">
                <div>
                  <label class="field-label" style="margin-top:0">📺 دقة التصدير</label>
                  <select class="sel" id="expQualitySel">
                    <option value="720p" ${EXPORT_QUALITY === "720p" ? "selected" : ""}>⚡ 720p HD</option>
                    <option value="1080p" ${EXPORT_QUALITY === "1080p" ? "selected" : ""}>🎬 1080p Full HD</option>
                  </select>
                </div>
                <div>
                  <label class="field-label" style="margin-top:0">💬 نمط الترجمة</label>
                  <select class="sel" id="subStyleSel">
                    <option value="cinema_bar" ${SUBTITLE_STYLE === "cinema_bar" ? "selected" : ""}>🎬 شريط دراما رمضان</option>
                    <option value="tiktok_karaoke" ${SUBTITLE_STYLE === "tiktok_karaoke" ? "selected" : ""}>🔥 كاريوكي TikTok</option>
                    <option value="netflix_clean" ${SUBTITLE_STYLE === "netflix_clean" ? "selected" : ""}>✨ Netflix نظيف</option>
                  </select>
                </div>
              </div>

              <div class="sub-box" style="margin-bottom:8px;padding:9px">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.8rem">🖐️ محرر الكادر (Stage)</strong>
                  <div style="display:flex;gap:4px">
                    <button type="button" class="btn btn-outline btn-sm" id="stgFlipBtn">🔄 عكس</button>
                    <button type="button" class="btn btn-outline btn-sm" id="stgResetBtn">↩️ توسيط</button>
                    <button type="button" class="btn ${SHOW_SUBTITLES ? "btn-teal" : "btn-outline"} btn-sm" id="toggleSubBtn">💬</button>
                    <button type="button" class="btn ${SHOW_CREDITS ? "btn-gold" : "btn-outline"} btn-sm" id="toggleCreditsBtn">📺</button>
                  </div>
                </div>
                <div class="counter-row" style="font-size:0.75rem"><span>🔍 التكبير</span><span id="stgScaleLbl">${Math.round((stg.scale || 1) * 100)}%</span></div>
                <input type="range" id="stgScaleSl" min="60" max="160" value="${Math.round((stg.scale || 1) * 100)}" style="width:100%;accent-color:#F59E0B" />
                <div class="counter-row" style="font-size:0.75rem"><span>☀️ الإضاءة</span><span id="stgBrLbl">${Math.round((stg.brightness || 1) * 100)}%</span></div>
                <input type="range" id="stgBrSl" min="60" max="150" value="${Math.round((stg.brightness || 1) * 100)}" style="width:100%;accent-color:#F59E0B" />
              </div>

              <div class="grid-2">
                <div>
                  <label class="field-label">🎬 الكادر (٨)</label>
                  <select class="sel dir-sc-live" data-k="shotType">
                    ${cats.SHOT_TYPES.map((st) => `<option value="${st.id}" ${sc.shotType === st.id ? "selected" : ""}>${esc(st.name)}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="field-label">🎥 الكاميرا</label>
                  <select class="sel dir-sc-live" data-k="cameraMove">
                    ${cats.CAMERA_MOVES.map((m) => `<option value="${m.id}" ${sc.cameraMove === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="field-label">📍 اللوكيشن</label>
                  <select class="sel dir-sc-live" data-k="locationId">
                    <option value="">-- حر --</option>
                    ${PROJECT.locations.map((l) => `<option value="${l.id}" ${sc.locationId === l.id ? "selected" : ""}>${l.locked ? "🔒 " : ""}${esc(l.nameAr)}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="field-label">⚡ الانتقال</label>
                  <select class="sel" id="transSel">
                    <option value="fade_black" ${TRANSITION_MODE === "fade_black" ? "selected" : ""}>🌑 تلاشي (Fade)</option>
                    <option value="cut" ${TRANSITION_MODE === "cut" ? "selected" : ""}>✂️ قطع حاد (Cut)</option>
                    <option value="flash_white" ${TRANSITION_MODE === "flash_white" ? "selected" : ""}>⚡ فلاش (Flash)</option>
                  </select>
                </div>
              </div>

              <div class="field-label" style="margin-top:10px">🗣️ حوار المشهد (تعديل مباشر):</div>
              ${(sc.dialogue || []).map((ln, di) => {
                const tag = `dir_line_${SELECTED_SCENE_IDX}_${di}`;
                const isPl = ACTIVE_PREVIEW_TAG === tag;
                return `
                <div class="dial-row">
                  <div style="display:flex;gap:5px;margin-bottom:5px">
                    <select class="sel dir-dial-live" data-di="${di}" data-k="charId" style="flex:1">
                      ${PROJECT.characters.map((c) => `<option value="${c.id}" ${ln.charId === c.id ? "selected" : ""}>${esc(c.name)} (${esc(c.voiceId)})</option>`).join("")}
                    </select>
                    <button type="button" class="btn ${isPl ? "btn-danger" : "btn-teal"} btn-sm dir-play-line" data-di="${di}">${isPl ? "⏹️" : "▶️"}</button>
                    ${sc.dialogue.length > 1 ? `<button type="button" class="btn btn-danger btn-sm dir-del-line" data-di="${di}">🗑️</button>` : ""}
                  </div>
                  <input class="inp dir-dial-live" data-di="${di}" data-k="lineAr" value="${esc(ln.lineAr)}" />
                </div>`;
              }).join("")}
            </div>
          ` : ""}

          ${DIRECTOR_SUBTAB === "mixer" ? `
            <div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px">
                <button type="button" class="btn btn-teal btn-sm" id="testMixBtn">▶️ تجربة الميكس</button>
                <button type="button" class="btn btn-danger btn-sm" id="stopMixBtn">⏹️ إيقاف</button>
                <button type="button" class="btn btn-outline btn-sm" id="resetMixBtn">↩️ ضبط</button>
              </div>
              <div class="mixer-slider-box" style="margin-bottom:7px">
                <div class="counter-row" style="font-size:0.78rem"><span>🎙️ صوت الحوار</span><span id="vDialLbl">${Math.round(mix.dialogueVol * 100)}%</span></div>
                <input type="range" id="slDialVol" min="0" max="150" value="${Math.round(mix.dialogueVol * 100)}" />
                <div class="counter-row" style="font-size:0.78rem"><span>🎵 الموسيقى</span><span id="vMusLbl">${Math.round(mix.musicVol * 100)}%</span></div>
                <input type="range" id="slMusVol" min="0" max="100" value="${Math.round(mix.musicVol * 100)}" />
                <div class="counter-row" style="font-size:0.78rem"><span>🔊 المؤثرات (SFX)</span><span id="vSfxLbl">${Math.round(mix.sfxVol * 100)}%</span></div>
                <input type="range" id="slSfxVol" min="0" max="150" value="${Math.round(mix.sfxVol * 100)}" />
              </div>
              <div class="mixer-slider-box" style="margin-bottom:8px">
                <div class="counter-row" style="font-size:0.78rem"><span>🎚️ Bass</span><span id="vBassLbl">${mix.bassDb} dB</span></div>
                <input type="range" id="slBass" min="-12" max="12" value="${mix.bassDb}" />
                <div class="counter-row" style="font-size:0.78rem"><span>🎚️ Mid</span><span id="vMidLbl">${mix.midDb} dB</span></div>
                <input type="range" id="slMid" min="-12" max="12" value="${mix.midDb}" />
                <div class="counter-row" style="font-size:0.78rem"><span>🎚️ Treble</span><span id="vTrebLbl">${mix.trebleDb} dB</span></div>
                <input type="range" id="slTreble" min="-12" max="12" value="${mix.trebleDb}" />
                <div class="counter-row" style="font-size:0.78rem"><span>⏱️ السرعة</span><span id="vSpdLbl">${mix.speed}x</span></div>
                <input type="range" id="slSpeed" min="75" max="130" value="${Math.round((mix.speed || 1) * 100)}" />
              </div>
              <div style="display:flex;flex-direction:column;gap:6px">
                <button type="button" class="btn ${mix.autoDucking !== false ? "btn-teal" : "btn-outline"} btn-sm" id="toggleDuckBtn">${mix.autoDucking !== false ? "📉 Auto-Ducking (خفض الموسيقى وقت الكلام ✓)" : "📉 Auto-Ducking (مغلق)"}</button>
                <button type="button" class="btn ${mix.compressorOn ? "btn-gold" : "btn-outline"} btn-sm" id="toggleCompBtn">${mix.compressorOn ? "⚡ Cinema Compressor (شغال ✓)" : "⚡ Compressor (مغلق)"}</button>
              </div>
            </div>
          ` : ""}

          ${DIRECTOR_SUBTAB === "vfx" && sc ? `
            <div>
              <div class="vfx-mode-row">
                <button type="button" class="vfx-pill ${sc.vfxMode === "manual" ? "active" : ""} dir-vfxmode" data-m="manual">✋ يدوي</button>
                <button type="button" class="vfx-pill ${sc.vfxMode === "auto_ai" ? "active" : ""} dir-vfxmode" data-m="auto_ai">🤖 AI تلقائي</button>
                <button type="button" class="vfx-pill ${sc.vfxMode === "pre_prompt" ? "active" : ""} dir-vfxmode" data-m="pre_prompt">📜 برومبت</button>
              </div>
              <label class="field-label">✨ مؤثر الجو (VFX)</label>
              <select class="sel dir-sc-live" data-k="weatherVfx">${cats.WEATHER_VFX.map((v) => `<option value="${v.id}" ${sc.weatherVfx === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>
              <label class="field-label">💡 الإضاءة الديناميكية</label>
              <select class="sel dir-sc-live" data-k="dynamicLight">${cats.DYNAMIC_LIGHTS.map((dl) => `<option value="${dl.id}" ${(sc.dynamicLight || "none") === dl.id ? "selected" : ""}>${esc(dl.name)}</option>`).join("")}</select>
              <label class="field-label">🎨 فلتر الألوان (LUT)</label>
              <select class="sel dir-sc-live" data-k="colorLut">${cats.COLOR_LUTS.map((l) => `<option value="${l.id}" ${sc.colorLut === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select>

              <div class="field-label" style="margin-top:10px">🔊 ١٧ مؤثر صوتي فوري (تشغيل / إيقاف):</div>
              <div class="grid-2">
                ${cats.SFX_LIST.filter((x) => x.id !== "none").map((s) => {
                  const tag = `sfx_${s.id}`;
                  const isPl = ACTIVE_PREVIEW_TAG === tag;
                  return `<button type="button" class="sfx-btn play-sfx-btn" data-id="${s.id}" style="${isPl ? "border-color:#EF4444;background:#450A0A" : ""}">${isPl ? "⏹️" : `▶️ ${s.ico}`} ${esc(s.name.split(" ")[0])}</button>`;
                }).join("")}
              </div>
              <div class="field-label" style="margin-top:10px">🎵 الموسيقى (٨ مودات):</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${cats.MUSIC_MOODS.filter((m) => m.id !== "none").map((m) => {
                  const tag = `mus_${m.id}`;
                  const isPl = ACTIVE_PREVIEW_TAG === tag;
                  return `<button type="button" class="btn ${isPl ? "btn-danger" : "btn-outline"} btn-sm test-music-btn" data-id="${m.id}">${isPl ? "⏹️" : "▶️"} ${esc(m.name)}</button>`;
                }).join("")}
              </div>
            </div>
          ` : ""}

          ${DIRECTOR_SUBTAB === "poster" ? `
            <div>
              <div class="sub-box" style="margin-bottom:10px;padding:9px">
                <strong style="font-size:0.84rem">📺 تتر المسلسل وأغنية التتر بالمصري</strong>
                <div style="display:flex;gap:5px;flex-wrap:wrap;margin:6px 0">
                  <button type="button" class="btn btn-gold btn-sm" id="genThemeSongBtn">🎵 ألّف التتر بالمصري</button>
                  <button type="button" class="btn ${songPl ? "btn-danger" : "btn-teal"} btn-sm" id="playThemeSongBtn">${songPl ? "⏹️ إيقاف" : "▶️ اسمع التتر"}</button>
                </div>
                <div class="grid-2">
                  <div><label class="field-label" style="margin-top:0">شعار القناة</label><input class="inp cr-field" data-k="channel" value="${esc(cr.channel)}" /></div>
                  <div><label class="field-label" style="margin-top:0">المخرج</label><input class="inp cr-field" data-k="director" value="${esc(cr.director)}" /></div>
                  <div><label class="field-label" style="margin-top:0">الإنتاج</label><input class="inp cr-field" data-k="producer" value="${esc(cr.producer)}" /></div>
                  <div><label class="field-label" style="margin-top:0">التأليف</label><input class="inp cr-field" data-k="writer" value="${esc(cr.writer)}" /></div>
                </div>
                <textarea class="txt cr-field" data-k="songLyrics" rows="3" style="margin-top:6px" placeholder="كلمات تتر المسلسل...">${esc(cr.songLyrics || "")}</textarea>
              </div>

              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">
                <button type="button" class="btn btn-sm ${POSTER_RATIO === "16:9" ? "btn-gold" : "btn-outline"} poster-ratio-btn" data-r="16:9">16:9</button>
                <button type="button" class="btn btn-sm ${POSTER_RATIO === "9:16" ? "btn-gold" : "btn-outline"} poster-ratio-btn" data-r="9:16">9:16</button>
                <button type="button" class="btn btn-teal btn-sm" id="renderPosterBtn">✨ رسم</button>
                <button type="button" class="btn btn-gold btn-sm" id="dlPosterBtn">⬇️ PNG</button>
                <button type="button" class="btn btn-outline btn-sm" id="printStoryboardBtn">📄 PDF</button>
              </div>
              <canvas id="posterCanvas" class="poster-canvas" width="1280" height="720"></canvas>
              <div class="field-label">🎛️ قوالب الإخراج السريعة:</div>
              <div class="grid-2">
                ${cats.DIRECTOR_PRESETS.slice(0, 8).map((p) => `
                  <button type="button" class="sfx-btn apply-preset-btn" data-id="${p.id}" style="${PROJECT.directorPreset === p.id ? "border-color:#F59E0B" : ""}">${p.ico} ${esc(p.name)}</button>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </aside>
      </div>
    `;
  }

  /* =========================================================================
   * TAB 3: 👥 الأبطال (HeyGen-Style Clean Portrait Gallery + Selected Editor!)
   * ========================================================================= */
  function renderCastTab() {
    const voices = window.KEMET_CATALOG?.VOICES || [];
    const templates = window.KEMET_CATALOG?.CAST_TEMPLATES || [];
    const maleV = voices.filter((v) => v.gender === "male");
    const femaleV = voices.filter((v) => v.gender === "female");
    const tplPlaying = ACTIVE_PREVIEW_TAG === "cast_tpl_preview";
    if (SELECTED_CAST_IDX >= PROJECT.characters.length) SELECTED_CAST_IDX = 0;
    const ch = PROJECT.characters[SELECTED_CAST_IDX] || PROJECT.characters[0];
    const idx = SELECTED_CAST_IDX;
    const vTag = `char_voice_${idx}`;
    const isPl = ACTIVE_PREVIEW_TAG === vTag;

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <span class="badge badge-gold">👥 CASTING GALLERY · 40 VOICES + VOICE CLONE</span>
            <h2 style="margin:4px 0 0">معرض الأبطال (اضغط أي بطل لتعديله + ٤٠ صوت مصري!)</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-gold btn-sm" id="batchCastGenBtn">🎨 ولّد صور الكل</button>
            <button type="button" class="btn btn-teal btn-sm" id="addCharBtn">➕ بطل جديد</button>
          </div>
        </div>

        <div style="display:flex;gap:6px;align-items:end;flex-wrap:wrap;margin-top:8px">
          <div style="flex:1;min-width:210px">
            <label class="field-label">⚡ إضافة سريعة من ٣٠ قالب مصري جاهز:</label>
            <select class="sel" id="castTplSel">
              ${templates.map((t, i) => `<option value="${i}">${t.gender === "male" ? "👨" : "👩"} ${esc(t.name)} — ${esc(t.role)} (${t.voiceId})</option>`).join("")}
            </select>
          </div>
          <button type="button" class="btn ${tplPlaying ? "btn-danger" : "btn-teal"} btn-sm" id="previewTplVoiceBtn">${tplPlaying ? "⏹️ إيقاف" : "▶️ اسمع القالب"}</button>
          <button type="button" class="btn btn-gold btn-sm" id="addFromTplBtn">➕ أضف</button>
        </div>
      </section>

      <!-- Clean HeyGen-Style Portrait Gallery -->
      <div class="cast-gallery">
        ${PROJECT.characters.map((c, ci) => {
          const cPl = ACTIVE_PREVIEW_TAG === `char_voice_${ci}`;
          return `
          <div class="cast-tile ${ci === SELECTED_CAST_IDX ? "active" : ""}" data-ci="${ci}">
            <div class="cast-tile-img">
              ${c.photo
                ? `<img src="${esc(c.photo)}" alt="${esc(c.name)}" /><span class="lock-tag">${esc(c.voiceId)}</span>`
                : `<div style="text-align:center;padding:12px"><div style="font-size:2.4rem">${c.gender === "female" ? "👩🏻" : "👨🏻"}</div><span class="lock-tag">${esc(c.voiceId)}</span></div>`}
            </div>
            <div class="cast-tile-body">
              <div style="font-weight:900;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</div>
              <div class="muted" style="font-size:0.72rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.role)}</div>
              <div style="display:flex;gap:4px;margin-top:6px">
                <button type="button" class="btn ${cPl ? "btn-danger" : "btn-teal"} btn-sm test-voice-btn" data-idx="${ci}" style="flex:1">${cPl ? "⏹️ إيقاف" : "▶️ صوت"}</button>
                <button type="button" class="btn btn-outline btn-sm sel-cast-btn" data-ci="${ci}">✏️ تعديل</button>
              </div>
            </div>
          </div>`;
        }).join("")}
      </div>

      <!-- Focused Actor Editor Drawer for the Selected Cast Member -->
      ${ch ? `
      <section class="card card-teal">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-gold">🔒 تعديل البطل المحدد: ${esc(ch.name)} · Seed: ${ch.seed}</span>
          </div>
          ${PROJECT.characters.length > 1 ? `<button type="button" class="btn btn-danger btn-sm del-char-btn" data-idx="${idx}">🗑️ حذف الشخصية</button>` : ""}
        </div>

        <div class="grid-2">
          <div>
            <div class="actor-photo-wrap" style="max-height:260px">
              ${ch.photo ? `<img src="${esc(ch.photo)}" alt="${esc(ch.name)}" /><span class="lock-tag">🔒 وجه مثبّت</span>` : `<div style="text-align:center"><div style="font-size:3rem">${ch.gender === "female" ? "👩🏻" : "👨🏻"}</div><div class="muted">ارفع صورة أو ولّد صورة AI</div></div>`}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1">📷 رفع صورة<input type="file" class="char-photo-inp" data-idx="${idx}" accept="image/*" hidden /></label>
              <button type="button" class="btn btn-gold btn-sm gen-char-photo-btn" data-idx="${idx}" style="flex:1">🎨 توليد صورة</button>
              <button type="button" class="btn btn-teal btn-sm dna-char-btn" data-idx="${idx}">🧬 DNA</button>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-outline btn-sm rec-clone-btn" data-idx="${idx}" style="flex:1">${ch.voiceCloneSample ? "🎙️ عينة استنساخ ٦ث مسجّلة ✓" : "🎙️ سجّل ٦ ثواني لاستنساخ صوتك (Voice Clone)"}</button>
              ${ch.voiceCloneSample ? `<button type="button" class="btn btn-teal btn-sm play-clone-btn" data-idx="${idx}">▶️ اسمع العينة</button>` : ""}
            </div>
          </div>

          <div>
            <div class="grid-2">
              <div><label class="field-label" style="margin-top:0">الاسم</label><input class="inp char-field" data-idx="${idx}" data-k="name" value="${esc(ch.name)}" /></div>
              <div><label class="field-label" style="margin-top:0">الدور</label><input class="inp char-field" data-idx="${idx}" data-k="role" value="${esc(ch.role)}" /></div>
              <div>
                <label class="field-label">النوع</label>
                <select class="sel char-field" data-idx="${idx}" data-k="gender">
                  <option value="male" ${ch.gender === "male" ? "selected" : ""}>👨 رجل</option>
                  <option value="female" ${ch.gender === "female" ? "selected" : ""}>👩 سيدة</option>
                </select>
              </div>
              <div><label class="field-label">اللهجة</label><input class="inp char-field" data-idx="${idx}" data-k="dialect" value="${esc(ch.dialect)}" /></div>
            </div>

            <label class="field-label">🎙️ الصوت المصري (٤٠ صوت مرقّم M01–F20)</label>
            <div style="display:flex;gap:6px">
              <select class="sel char-field" data-idx="${idx}" data-k="voiceId" style="flex:1">
                <optgroup label="👨 ٢٠ صوت مصري رجال (M01 – M20)">${maleV.map((v) => `<option value="${v.id}" ${ch.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</optgroup>
                <optgroup label="👩 ٢٠ صوت مصري حريم (F01 – F20)">${femaleV.map((v) => `<option value="${v.id}" ${ch.voiceId === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</optgroup>
              </select>
              <button type="button" class="btn ${isPl ? "btn-danger" : "btn-teal"} btn-sm test-voice-btn" data-idx="${idx}">${isPl ? "⏹️ إيقاف" : "▶️ اسمع"}</button>
            </div>

            <label class="field-label">👗 اللبس الأساسي</label>
            <input class="inp char-field" data-idx="${idx}" data-k="defaultOutfit" value="${esc(ch.defaultOutfit)}" />

            <label class="field-label">🧬 بصمة الملامح (Visual DNA)</label>
            <textarea class="txt ltr char-field" rows="2" data-idx="${idx}" data-k="visualDnaEn">${esc(ch.visualDnaEn)}</textarea>
          </div>
        </div>
      </section>
      ` : ""}
    `;
  }

  /* =========================================================================
   * TAB 4: 📍 اللوكيشنات (٣,٨٤٠+ موقع + معاينة صوت وأجواء كل لوكيشن تشغيل/إيقاف!)
   * ========================================================================= */
  function renderLocationsTab() {
    const cats = window.KEMET_CATALOG?.LOCATION_CATEGORIES || [];
    const times = window.KEMET_CATALOG?.LOCATION_TIMES || [];
    const moods = window.KEMET_CATALOG?.LOCATION_MOODS || [];
    const activeCat = cats[SELECTED_LOC_CAT] || cats[0];
    const totalCombos = cats.reduce((acc, c) => acc + c.places.length, 0) * times.length * moods.length;
    const pickerPl = ACTIVE_PREVIEW_TAG === "loc_picker_snd";

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <span class="badge badge-gold">📍 LOCATION BIBLE · ${totalCombos.toLocaleString("en-US")}+ FILMING LOCATIONS</span>
            <h2 style="margin:5px 0 3px">مكتبة اللوكيشنات وتثبيت مواقع التصوير (مع معاينة صوت وأجواء اللوكيشن!)</h2>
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
            <label class="field-label">٣) وقت التصوير</label>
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
            <input class="inp" id="customLocInp" placeholder="مثال: مركب صيد قديم في بحيرة البرلس وقت الفجر..." />
          </div>
          <button type="button" class="btn ${pickerPl ? "btn-danger" : "btn-teal"}" id="previewLocPickerSndBtn">${pickerPl ? "⏹️ إيقاف الصوت" : "▶️ اسمع أجواء اللوكيشن"}</button>
          <button type="button" class="btn btn-gold" id="addLocBtn">➕ أضف وولّد صورته AI!</button>
          <button type="button" class="btn btn-outline" id="addLocNoImgBtn">➕ أضف بدون صورة الآن</button>
        </div>
      </section>

      <div class="grid-2">
        ${PROJECT.locations.map((loc, idx) => {
          const lTag = `loc_card_snd_${idx}`;
          const isPl = ACTIVE_PREVIEW_TAG === lTag;
          return `
          <article class="card ${loc.locked ? "card-teal" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <span class="badge ${loc.locked ? "badge-teal" : "badge-gold"}">${loc.locked ? "🔒 مثبّت طول المسلسل" : "📍 لوكيشن فرعي"} · Seed: ${loc.seed}</span>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button type="button" class="btn ${isPl ? "btn-danger" : "btn-teal"} btn-sm preview-loc-card-snd" data-idx="${idx}">${isPl ? "⏹️ إيقاف" : "▶️ صوت المكان"}</button>
                <button type="button" class="btn btn-outline btn-sm toggle-loc-lock-btn" data-idx="${idx}">${loc.locked ? "🔓 فك" : "🔒 ثبّت"}</button>
                <button type="button" class="btn btn-outline btn-sm apply-loc-all-btn" data-idx="${idx}">📌 لكل المشاهد</button>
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
              <button type="button" class="btn btn-gold btn-sm gen-loc-photo-btn" data-idx="${idx}" style="flex:1">🎨 توليد صورة اللوكيشن (16:9)</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1">
                📷 رفع صورة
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
          </article>`;
        }).join("")}
      </div>
    `;
  }

  /* =========================================================================
   * TAB 5: 👗 الملابس والإكسسوارات (٥٠ طقم + ٣٥ إكسسوار مع معاينة صوت تشغيل/إيقاف!)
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
    const accPl = ACTIVE_PREVIEW_TAG === "acc_preview_snd";

    return `
      <section class="card card-gold">
        <span class="badge badge-gold">👗 50 OUTFITS + 35 ACCESSORIES · FLUX.2 FACE LOCK</span>
        <h2 style="margin:5px 0 3px">غرفة الملابس والإكسسوارات الذكية (٥٠ طقم + ٣٥ إكسسوار وحالة!)</h2>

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
            <label class="field-label">٤) اختار إكسسوار أو حالة (٣٥ خيار مع معاينة الصوت!)</label>
            <div style="display:flex;gap:6px">
              <select class="sel" id="wAccSel" style="flex:1">
                ${accs.map((a) => `<option value="${a.id}" ${curAcc === a.ar ? "selected" : ""}>${esc(a.ar)}</option>`).join("")}
              </select>
              <button type="button" class="btn ${accPl ? "btn-danger" : "btn-teal"} btn-sm" id="previewAccSndBtn">${accPl ? "⏹️ إيقاف" : "▶️ صوت"}</button>
            </div>
          </div>
        </div>

        <label class="field-label">وصف الطقم + الإكسسوار لهذا المشهد</label>
        <input class="inp" id="wCustomOutfit" value="${esc(curOutfit)}" placeholder="مثال: بدلة رسمية كحلي مع نظارة شمس..." />

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn btn-gold" id="genWardrobeSwapBtn">✨ نفّذ تغيير اللبس والإكسسوار بنفس الوجه (FLUX.2 AI)</button>
          <button type="button" class="btn btn-outline" id="saveWardrobeTextBtn">💾 حفظ نص اللبس والإكسسوار فقط</button>
          ${swappedImg ? `<button type="button" class="btn btn-danger btn-sm" id="clearWardrobeImgBtn">↩️ رجوع للأصلية</button>` : ""}
        </div>
      </section>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 8px">🔒 الصورة الأصلية المثبّتة (${esc(ch?.name || "")})</h3>
          <div class="actor-photo-wrap" style="max-height:300px">
            ${ch?.photo ? `<img src="${esc(ch.photo)}" alt="Original" /><span class="lock-tag">المرجع الأصلي</span>` : `<div class="muted">لا توجد صورة أصلية بعد — ولّدها في تبويب «👥 الأبطال».</div>`}
          </div>
        </div>
        <div class="card card-teal">
          <h3 style="margin:0 0 8px">👗 صورة «${esc(ch?.name || "")}» في «${esc(sc?.title || "")}»</h3>
          <div class="actor-photo-wrap" style="max-height:300px">
            ${swappedImg
              ? `<img src="${esc(swappedImg)}" alt="Swapped" /><span class="lock-tag">✨ لبس + إكسسوار المشهد</span>`
              : `<div class="muted" style="text-align:center;padding:20px">اضغط «✨ نفّذ تغيير اللبس والإكسسوار» لتوليد صورة جديدة بنفس الملامح!</div>`}
          </div>
          <div class="muted" style="font-size:0.82rem">👗 الطقم: ${esc(curOutfit)} ${curAcc ? `· 🕶️ الإكسسوار: ${esc(curAcc)}` : ""}</div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * TAB 6: 📝 المشاهد والحوار + فاحص الترابط الذكي (مع تشغيل/إيقاف لكل جملة!)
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
            ${issues.length ? `<span class="badge badge-red">${issues.length} ملاحظات</span>` : `<span class="badge badge-teal">✅ ١٠٠٪ مترابط وجاهز!</span>`}
          </div>
          ${issues.length ? `<button type="button" class="btn btn-gold btn-sm" id="autoFixContBtn">⚡ إصلاح تلقائي بضغطة زر</button>` : ""}
        </div>
        ${issues.length ? `<ul style="margin:8px 0 0;padding-right:18px;font-size:0.84rem;color:#FDE68A">${issues.map((x) => `<li>${esc(x.text)}</li>`).join("")}</ul>` : ""}
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-teal">الموسم ${PROJECT.seasonNumber || 1} · الحلقة ${PROJECT.episodeNumber || 1}</span>
            <h2 style="margin:4px 0 0">المشاهد والحوار التبادلي</h2>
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
          <h3 style="margin:0">⚙️ إعدادات المشهد</h3>
          ${PROJECT.scenes.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" id="delSceneBtn">🗑️ حذف المشهد</button>` : ""}
        </div>

        <div class="vfx-mode-row" style="margin-top:8px">
          <button type="button" class="vfx-pill ${sc.vfxMode === "manual" ? "active" : ""} set-vfxmode-btn" data-m="manual">✋ يدوي بالكامل</button>
          <button type="button" class="vfx-pill ${sc.vfxMode === "auto_ai" ? "active" : ""} set-vfxmode-btn" data-m="auto_ai">🤖 ذكاء صناعي تلقائي</button>
          <button type="button" class="vfx-pill ${sc.vfxMode === "pre_prompt" ? "active" : ""} set-vfxmode-btn" data-m="pre_prompt">📜 من البرومبت المسبق</button>
        </div>

        <div class="grid-3">
          <div>
            <label class="field-label">عنوان المشهد</label>
            <input class="inp sc-field" data-k="title" value="${esc(sc.title)}" />
          </div>
          <div>
            <label class="field-label">📍 اللوكيشن</label>
            <select class="sel sc-field" data-k="locationId">
              <option value="">-- حر --</option>
              ${PROJECT.locations.map((l) => `<option value="${l.id}" ${sc.locationId === l.id ? "selected" : ""}>${l.locked ? "🔒 " : ""}${esc(l.nameAr)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🎬 الكادر السينمائي (٨ كادرات)</label>
            <select class="sel sc-field" data-k="shotType">
              ${cats.SHOT_TYPES.map((st) => `<option value="${st.id}" ${sc.shotType === st.id ? "selected" : ""}>${esc(st.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="grid-4">
          <div>
            <label class="field-label">💡 الإضاءة الديناميكية</label>
            <select class="sel sc-field" data-k="dynamicLight">
              ${cats.DYNAMIC_LIGHTS.map((dl) => `<option value="${dl.id}" ${(sc.dynamicLight || "none") === dl.id ? "selected" : ""}>${esc(dl.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">✨ مؤثرات الجو (VFX)</label>
            <select class="sel sc-field" data-k="weatherVfx">
              ${cats.WEATHER_VFX.map((v) => `<option value="${v.id}" ${sc.weatherVfx === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🎨 الألوان (LUT)</label>
            <select class="sel sc-field" data-k="colorLut">
              ${cats.COLOR_LUTS.map((l) => `<option value="${l.id}" ${sc.colorLut === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">🔊 مؤثر البداية</label>
            <select class="sel sc-field" data-k="sfxCue">
              ${cats.SFX_LIST.map((s) => `<option value="${s.id}" ${sc.sfxCue === s.id ? "selected" : ""}>${s.ico} ${esc(s.name)}</option>`).join("")}
            </select>
          </div>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">🗣️ الحوار التبادلي (تشغيل / إيقاف لكل جملة!)</h3>
          <button type="button" class="btn btn-gold btn-sm" id="addDialBtn">➕ إضافة جملة حوار</button>
        </div>

        ${(sc.dialogue || []).map((ln, di) => {
          const tag = `sc_line_${SELECTED_SCENE_IDX}_${di}`;
          const isPl = ACTIVE_PREVIEW_TAG === tag;
          return `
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
                <input class="inp dial-field" data-di="${di}" data-k="emotion" value="${esc(ln.emotion || "")}" placeholder="غاضب / متوتر" />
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
              <button type="button" class="btn ${isPl ? "btn-danger" : "btn-teal"} btn-sm play-line-btn" data-di="${di}">${isPl ? "⏹️ إيقاف الصوت" : "▶️ اسمع الجملة"}</button>
              <button type="button" class="btn btn-outline btn-sm rec-line-btn" data-di="${di}">${ln.customAudio ? "🎙️ مسجّل بصوتك ✓" : "🎙️ دبلج بصوتك"}</button>
              ${sc.dialogue.length > 1 ? `<button type="button" class="btn btn-danger btn-sm del-line-btn" data-di="${di}">🗑️</button>` : ""}
            </div>
          </div>`;
        }).join("")}
      </section>
      ` : ""}
    `;
  }

  /* =========================================================================
   * TAB 7: ✨ البرومبت الماستر + شاشة المعاينة المبدئية وتوليد البرومو داخل الشاشة!
   * ========================================================================= */
  function renderPromptsTab() {
    const ch = PROJECT.characters[0];
    const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
    const masterJson = JSON.stringify(buildMasterPromptPackage(PROJECT), null, 2);
    const masterHuman = buildHumanReadableMasterPrompt(PROJECT);

    return `
      <section class="card card-gold">
        <span class="badge badge-gold">📦 MASTER PROMPT · LIVE PREVIEW & EMBEDDED PROMO SCREEN</span>
        <h2 style="margin:5px 0 3px">البرومبت الماستر + شاشة المعاينة المبدئية وتوليد البرومو المباشر!</h2>
        <p class="muted" style="margin:0">عاين البرومبت مبدئيًا وولّد <strong>برومو المسلسل التشويقي</strong> واعرضه فورًا داخل الشاشة هنا قبل ما تشاركه أو تبدأ الإنتاج الكامل!</p>

        <div class="cinema-monitor-wrap" style="margin-top:10px">
          <canvas id="promptPreviewCanvas" class="cinema-canvas" width="960" height="540" style="max-height:360px"></canvas>
          <div id="promptPreviewStatus" class="muted" style="margin-top:6px;font-size:0.84rem">🎬 شاشة معاينة البرومبت والبرومو جاهزة — اضغط أي زرار تحت للتشغيل!</div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0 14px">
          <button type="button" class="btn btn-teal" id="promptQuickPreviewBtn">🎬 معاينة مبدئية للبرومبت داخل الشاشة</button>
          <button type="button" class="btn btn-gold" id="promptGenPromoBtn">🔥 ولّد واعرض برومو المسلسل داخل الشاشة (M16)</button>
          <button type="button" class="btn btn-danger" id="promptStopPreviewBtn">⏹️ إيقاف العرض</button>
          <button type="button" class="btn btn-outline" id="promptSavePromoBtn">🎥 حفظ البرومو فيديو (.webm)</button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
          <button type="button" class="btn btn-gold" id="reimportRunMasterBtn">🚀 ابدأ الإنتاج الكامل من هذا البرومبت وافتح المشغّل!</button>
          <button type="button" class="btn btn-outline" id="copyMasterHumanBtn">📋 نسخ البرومبت العربي</button>
          <button type="button" class="btn btn-teal" id="shareMasterBtn">📤 شير مباشر (واتساب / تليجرام)</button>
          <button type="button" class="btn btn-outline" id="dlMasterJsonBtn">⬇️ تحميل (.kemet-prompt.json)</button>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label">📜 البرومبت النصي العربي الكامل</label>
            <textarea class="txt" id="masterHumanOut" rows="8" readonly>${esc(masterHuman)}</textarea>
          </div>
          <div>
            <label class="field-label">⚙️ حزمة البرومبت التقنية (.kemet-prompt.json)</label>
            <textarea class="txt ltr" id="masterJsonOut" rows="8" readonly>${esc(masterJson)}</textarea>
          </div>
        </div>
      </section>

      <section class="card">
        <h3 style="margin:0 0 6px">✨ مولّد الـ ٤ برومبتات السينمائية للمشهد (FLUX.2 · Vidu · Dreamina · LTX)</h3>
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
          <h4>🖼️ برومبت الصورة (FLUX.2)</h4>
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
        <span class="badge badge-gold">☁️ FREE CLOUD GPU v3.0 ULTRA · 32GB VRAM · LIP-SYNC + MP4 + NEURAL TTS</span>
        <h2 style="margin:5px 0 3px">ربط سيرفر الـ GPU السحابي المجاني v3.0 (Kaggle 32GB / Google Colab T4)</h2>
        <p class="muted" style="margin:0">شغّل ملف <strong>kemet_free_gpu.ipynb v3.0 ULTRA</strong> المجاني على Kaggle (٣٠ ساعة/أسبوع مجانًا) لتفعيل: <strong>صوت مصري عصبي بشري واقعي</strong> + <strong>تحريك شفاه ووجوه MP4</strong> + <strong>تحويل 1080p MP4 حقيقي</strong> + صور أبطال وملابس ولوكيشنات بدون أي ضغط على التابلت!</p>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">
          <a class="btn btn-gold" href="tools/kemet_free_gpu.ipynb" download="kemet_free_gpu_v3_ULTRA.ipynb">⬇️ تحميل ملف السيرفر v3.0 ULTRA (kemet_free_gpu.ipynb)</a>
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
    if (hasCloudApi()) {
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
        if (r.ok) {
          const j = await r.json();
          if (j && j.ok && j.data && Array.isArray(j.data.scenes)) data = j.data;
        }
      } catch (_) {}
    }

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
    showToast(`✅ تم إنشاء ${PROJECT.episodeTitle} بنفس الأبطال واللوكيشنات!`);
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
        if (inp && t) { inp.value = t.prompt; showToast(`✅ تم اختيار «${t.title}» — اضغط «🚀 ابدأ الإنتاج الآن»!`); }
      };
    });

    const runZT = document.getElementById("runZeroTouchBtn");
    if (runZT) {
      runZT.onclick = () => {
        const txt = document.getElementById("autoPromptInp")?.value.trim() || PROJECT.tagline || "ملحمة صعيدية تشويقية في قنا";
        runZeroTouchPipeline(txt, true, true);
      };
    }

    const openPsQuick = document.getElementById("openPhotoStudioQuickBtn");
    if (openPsQuick) openPsQuick.onclick = () => switchTab("photostudio");

    const homeZip = document.getElementById("homeZipImportInp");
    if (homeZip) {
      homeZip.onchange = async (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        try {
          showToast("📦 جاري فك حزمة الـ ZIP وتجهيز الفيديو...");
          const parsed = await window.KEMET_ZIP.parsePromptZipBuffer(await f.arrayBuffer());
          await window.KEMET_V5_UI?.applyParsedZipToPhotoStudio?.(parsed, false);
        } catch (err) { showToast(`⚠️ ${err.message || "تعذر فك ملف ZIP"}`); }
      };
    }

    const runAuto = document.getElementById("runAutoSeriesBtn");
    if (runAuto) {
      runAuto.onclick = () => {
        const txt = document.getElementById("autoPromptInp")?.value.trim();
        if (!txt) { showToast("✍️ اكتب فكرة المسلسل أو اختار قالب جاهز الأول."); return; }
        runZeroTouchPipeline(txt, false, true);
      };
    }

    const openDirNow = document.getElementById("openDirectorNowBtn");
    if (openDirNow) openDirNow.onclick = () => switchTab("director");

    const fillStarterArt = document.getElementById("fillStarterArtBtn");
    if (fillStarterArt) {
      fillStarterArt.onclick = () => {
        if (!window.KEMET_SEASON) return;
        PROJECT.characters.forEach((c, i) => { if (!c.photo) c.photo = window.KEMET_SEASON.makeOfflinePortrait(c, i); });
        PROJECT.locations.forEach((l, i) => { if (!l.photo) l.photo = window.KEMET_SEASON.makeOfflineLocation(l, i); });
        saveProject();
        showToast("🎁 تم توليد صور الأبطال وديكورات اللوكيشنات الفورية أوفلاين بنجاح!");
        switchTab("director");
      };
    }

    const build30Btn = document.getElementById("build30EpBtn");
    if (build30Btn) {
      build30Btn.onclick = () => {
        if (!window.KEMET_SEASON) return;
        PROJECT.seasonBible30 = window.KEMET_SEASON.build30EpisodeBible(PROJECT);
        saveProject();
        showToast("📅 تم بناء خريطة ٣٠ حلقة رمضان كاملة متصلة دراميًا! اختار أي حلقة واضغط افتح وأنتج!");
        render();
      };
    }

    document.querySelectorAll(".load-ep30-btn").forEach((b) => {
      b.onclick = () => {
        const plan = PROJECT.seasonBible30[Number(b.dataset.idx)];
        if (!plan || !window.KEMET_SEASON) return;
        PROJECT.episodeNumber = plan.episodeNumber;
        PROJECT.episodeTitle = plan.title;
        PROJECT.scenes = window.KEMET_SEASON.buildEpisodeScenesFromPlan(PROJECT, plan);
        SELECTED_SCENE_IDX = 0;
        saveProject();
        showToast(`🎬 تم فتح ${plan.title} بنفس الأبطال واللوكيشنات!`);
        switchTab("director");
      };
    });

    const impMaster = document.getElementById("importMasterPromptInp");
    if (impMaster) {
      impMaster.onchange = async (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        const txt = await f.text();
        runZeroTouchPipeline(txt, true, true);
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

    // --- TAB 2: DIRECTOR / VIDEO PLAYER / 4-TRACK NLE / STAGE COMPOSER / MIXER ---
    const canvas = document.getElementById("cinemaCanvas");
    const stEl = document.getElementById("directorStatus");
    const setSt = (m) => { if (stEl) stEl.textContent = m; };
    const setPlayProg = (pct) => {
      const pf = document.getElementById("playProgFill");
      const pp = document.getElementById("playProgPct");
      if (pf) pf.style.width = `${pct}%`;
      if (pp) pp.textContent = `${pct}%`;
    };
    const refreshLiveMonitor = () => {
      if (canvas && !window.KEMET_ENGINE?.isPlaying()) {
        window.KEMET_ENGINE?.drawStaticPreviewFrame(canvas, PROJECT, SELECTED_SCENE_IDX, SHOW_SUBTITLES, SUBTITLE_STYLE);
      }
    };
    if (canvas) {
      refreshLiveMonitor();
      // Attach Interactive Drag-and-Drop Stage Composer right onto the live canvas!
      window.KEMET_TIMELINE?.attachStageDrag(
        canvas,
        () => PROJECT.scenes[SELECTED_SCENE_IDX],
        () => PROJECT.scenes[SELECTED_SCENE_IDX]?.dialogue?.[0]?.charId || PROJECT.characters[0]?.id,
        () => { saveProject(); refreshLiveMonitor(); }
      );
    }

    const playOpts = (rec, autoDl) => ({
      canvas, project: PROJECT, scenesToPlay: PROJECT.scenes,
      onStatus: setSt, onProgress: setPlayProg,
      recordVideo: rec, autoDownload: autoDl,
      showSubtitles: SHOW_SUBTITLES, subtitleStyle: SUBTITLE_STYLE,
      transition: TRANSITION_MODE, exportQuality: EXPORT_QUALITY, showCredits: SHOW_CREDITS,
    });

    const playFull = document.getElementById("playFullEpBtn");
    if (playFull && canvas) playFull.onclick = () => window.KEMET_ENGINE.playEpisode(playOpts(false, false));
    const playCur = document.getElementById("playCurScBtn");
    if (playCur && canvas) playCur.onclick = () => window.KEMET_ENGINE.playEpisode({ ...playOpts(false, false), scenesToPlay: [PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0]] });
    const expVid = document.getElementById("exportVidBtn");
    if (expVid && canvas) {
      expVid.onclick = async () => {
        const res = await window.KEMET_ENGINE.playEpisode(playOpts(true, true));
        if (res && res.blobUrl && res.sizeKb > 0) {
          RENDERED_VIDEO_URL = res.blobUrl;
          RENDERED_VIDEO_EXT = res.ext || "webm";
          showToast(`✅ تم تصدير ملف فيديو حقيقي (${res.sizeKb} KB · ${RENDERED_VIDEO_EXT.toUpperCase()})!`);
          render();
        } else {
          showToast("⚠️ لم ينتج المتصفح ملف فيديو صالح — جرّب متصفح Chrome أو أعد المحاولة.");
        }
      };
    }

    const renToVid = document.getElementById("renderToVideoElBtn");
    if (renToVid && canvas) {
      renToVid.onclick = async () => {
        showToast(`🎞️ جاري رندر الحلقة (${EXPORT_QUALITY}) داخل مشغّل الفيديو المدمج...`);
        const res = await window.KEMET_ENGINE.playEpisode(playOpts(true, false));
        if (res && res.blobUrl && res.sizeKb > 0) {
          RENDERED_VIDEO_URL = res.blobUrl;
          RENDERED_VIDEO_EXT = res.ext || "webm";
          showToast(`✅ جاهز! الحلقة اتفتحت في مشغّل الفيديو (${res.sizeKb} KB · ${RENDERED_VIDEO_EXT.toUpperCase()})!`);
          render();
        } else {
          showToast("⚠️ لم ينتج المتصفح ملف فيديو صالح.");
        }
      };
    }

    const gpuAnimBtn = document.getElementById("gpuAnimateSceneBtn");
    if (gpuAnimBtn) {
      gpuAnimBtn.onclick = async () => {
        const gpuUrl = getGpuUrl();
        if (!gpuUrl) {
          showToast("☁️ اربط سيرفر الـ GPU المجاني (Kaggle 32GB / Colab) أولًا من تبويب «☁️ GPU v3.0» لتفعيل تحريك الشفاه MP4!");
          switchTab("cloudgpu");
          return;
        }
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
        const spId = sc?.dialogue?.[0]?.charId || PROJECT.characters[0]?.id;
        const ch = PROJECT.characters.find((c) => c.id === spId) || PROJECT.characters[0];
        const img = sc?.wardrobeImages?.[ch.id] || ch.photo || window.KEMET_SEASON?.makeOfflinePortrait(ch, 0);
        gpuAnimBtn.disabled = true;
        setSt("🎭 جاري تحريك المشهد إلى MP4 حقيقي على كرت GPU السحابي...");
        try {
          const r = await fetch(`${gpuUrl.replace(/\/$/, "")}/animate-lipsync`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: img, prompt: sc?.videoPromptEn || "Egyptian actor speaking passionately, 35mm film", duration: 4.5 }),
          });
          const j = await r.json();
          if (j && j.ok && j.video) {
            sc.aiVideoUrl = j.video;
            RENDERED_VIDEO_URL = j.video;
            RENDERED_VIDEO_EXT = "mp4";
            saveProject();
            showToast("🎬 تم تحريك المشهد إلى فيديو MP4 حقيقي عبر الـ GPU وعرضه في المشغّل!");
            render();
          } else throw new Error("GPU animate failed");
        } catch (_) {
          showToast("⚠️ تأكد من تشغيل سيرفر كميت v3.0 على Kaggle/Colab.");
          gpuAnimBtn.disabled = false;
        }
      };
    }

    const expQSel = document.getElementById("expQualitySel");
    if (expQSel) expQSel.onchange = () => { EXPORT_QUALITY = expQSel.value; showToast(`📺 دقة التصدير: ${EXPORT_QUALITY}`); render(); };
    const subStyleSel = document.getElementById("subStyleSel");
    if (subStyleSel) subStyleSel.onchange = () => { SUBTITLE_STYLE = subStyleSel.value; refreshLiveMonitor(); showToast("💬 تم تحديث نمط الترجمة على الشاشة!"); };
    const togCred = document.getElementById("toggleCreditsBtn");
    if (togCred) togCred.onclick = () => { SHOW_CREDITS = !SHOW_CREDITS; render(); };

    const stopBtn = document.getElementById("stopPlayBtn");
    if (stopBtn) stopBtn.onclick = () => { window.KEMET_ENGINE.stopPlayback(); ACTIVE_PREVIEW_TAG = ""; setSt("⏹️ تم الإيقاف"); refreshLiveMonitor(); };

    const playTr = document.getElementById("playTrailerBtn");
    if (playTr && canvas) playTr.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas, project: PROJECT, onStatus: setSt, recordVideo: false });
    const expTr = document.getElementById("exportTrailerBtn");
    if (expTr && canvas) expTr.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas, project: PROJECT, onStatus: setSt, recordVideo: true });

    document.querySelectorAll(".dir-sub-btn").forEach((b) => {
      b.onclick = () => { DIRECTOR_SUBTAB = b.dataset.sub; render(); };
    });

    // Under-Screen 4-Track NLE & Stage Composer Controls
    document.querySelectorAll(".dir-sel-sc, .nle-vid, .nle-dial").forEach((b) => {
      b.onclick = () => { SELECTED_SCENE_IDX = Number(b.dataset.idx); render(); };
    });
    const nleScrub = document.getElementById("nlePlayheadSl");
    if (nleScrub) {
      nleScrub.oninput = () => {
        const val = Number(nleScrub.value);
        const lbl = document.getElementById("nlePlayheadLbl");
        if (lbl) lbl.textContent = `${val}%`;
        const total = PROJECT.scenes.length;
        if (total > 0) {
          const nextIdx = Math.min(total - 1, Math.round((val / 100) * (total - 1)));
          if (nextIdx !== SELECTED_SCENE_IDX) {
            SELECTED_SCENE_IDX = nextIdx;
            document.querySelectorAll(".nle-vid, .nle-dial").forEach((c) => c.classList.toggle("active", Number(c.dataset.idx) === SELECTED_SCENE_IDX));
            refreshLiveMonitor();
          }
        }
      };
      nleScrub.onchange = () => render();
    }
    const tlSplit = document.getElementById("tlSplitBtn");
    if (tlSplit) tlSplit.onclick = () => {
      const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
      if (!sc || (sc.dialogue || []).length < 2) { showToast("✂️ المشهد يحتاج جملتين حوار على الأقل لتقسيمه نصين."); return; }
      const mid = Math.ceil(sc.dialogue.length / 2);
      const part2 = JSON.parse(JSON.stringify(sc));
      part2.id = `s${Date.now()}`;
      part2.title = `${sc.title} (الجزء ٢)`;
      part2.dialogue = sc.dialogue.slice(mid);
      sc.dialogue = sc.dialogue.slice(0, mid);
      PROJECT.scenes.splice(SELECTED_SCENE_IDX + 1, 0, part2);
      saveProject(); showToast("✂️ تم تقسيم المشهد نصين في خط الزمن!"); render();
    };
    const tlUp = document.getElementById("tlMoveUpBtn");
    if (tlUp) tlUp.onclick = () => {
      if (SELECTED_SCENE_IDX > 0) {
        const tmp = PROJECT.scenes[SELECTED_SCENE_IDX - 1];
        PROJECT.scenes[SELECTED_SCENE_IDX - 1] = PROJECT.scenes[SELECTED_SCENE_IDX];
        PROJECT.scenes[SELECTED_SCENE_IDX] = tmp;
        SELECTED_SCENE_IDX--;
        saveProject(); render();
      }
    };
    const tlDn = document.getElementById("tlMoveDnBtn");
    if (tlDn) tlDn.onclick = () => {
      if (SELECTED_SCENE_IDX < PROJECT.scenes.length - 1) {
        const tmp = PROJECT.scenes[SELECTED_SCENE_IDX + 1];
        PROJECT.scenes[SELECTED_SCENE_IDX + 1] = PROJECT.scenes[SELECTED_SCENE_IDX];
        PROJECT.scenes[SELECTED_SCENE_IDX] = tmp;
        SELECTED_SCENE_IDX++;
        saveProject(); render();
      }
    };
    const tlDup = document.getElementById("tlDupBtn");
    if (tlDup) tlDup.onclick = () => {
      const copy = JSON.parse(JSON.stringify(PROJECT.scenes[SELECTED_SCENE_IDX]));
      copy.id = `s${Date.now()}`;
      copy.title = `${copy.title} (نسخة)`;
      PROJECT.scenes.splice(SELECTED_SCENE_IDX + 1, 0, copy);
      SELECTED_SCENE_IDX++;
      saveProject(); showToast("📋 تم نسخ المشهد في خط الزمن!"); render();
    };
    const tlAdd = document.getElementById("tlAddBtn");
    if (tlAdd) tlAdd.onclick = () => {
      const defLoc = PROJECT.locations.find((l) => l.locked) || PROJECT.locations[0];
      PROJECT.scenes.push({
        id: `s${Date.now()}`, title: `المشهد ${PROJECT.scenes.length + 1}: مشهد جديد`,
        locationId: defLoc?.id || "", location: defLoc?.nameAr || "القاهرة", timeOfDay: "ليلاً",
        cameraMove: "slow_zoom_in", shotType: "close_up", vfxMode: "auto_ai", weatherVfx: "none",
        dynamicLight: "none", colorLut: PROJECT.colorLut, musicMood: PROJECT.musicMood, sfxCue: "dramatic_boom",
        outfitOverrides: {}, outfitOverridesEn: {}, accessoryOverrides: {}, accessoryOverridesEn: {}, wardrobeImages: {}, sceneImage: "", stagePos: {},
        dialogue: [{ charId: PROJECT.characters[0]?.id || "c1", lineAr: "جملة حوار جديدة في المونتاج...", emotion: "متفاعل", acousticEnv: "normal" }],
      });
      SELECTED_SCENE_IDX = PROJECT.scenes.length - 1;
      saveProject(); render();
    };
    const tlDel = document.getElementById("tlDelBtn");
    if (tlDel) tlDel.onclick = () => {
      if (PROJECT.scenes.length > 1) {
        PROJECT.scenes.splice(SELECTED_SCENE_IDX, 1);
        SELECTED_SCENE_IDX = Math.max(0, SELECTED_SCENE_IDX - 1);
        saveProject(); showToast("🗑️ تم حذف المشهد!"); render();
      }
    };

    // Stage Composer Sliders (Scale, Brightness, Flip, Reset)
    const getCurStage = () => {
      const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
      const cid = sc?.dialogue?.[0]?.charId || PROJECT.characters[0]?.id || "c1";
      if (!sc.stagePos) sc.stagePos = {};
      if (!sc.stagePos[cid]) sc.stagePos[cid] = { x: 0, y: 0, scale: 1, flipX: false, brightness: 1 };
      return sc.stagePos[cid];
    };
    const stgScale = document.getElementById("stgScaleSl");
    if (stgScale) stgScale.oninput = () => {
      const p = getCurStage(); p.scale = Number(stgScale.value) / 100;
      const lb = document.getElementById("stgScaleLbl"); if (lb) lb.textContent = `${stgScale.value}%`;
      saveProject(); refreshLiveMonitor();
    };
    const stgBr = document.getElementById("stgBrSl");
    if (stgBr) stgBr.oninput = () => {
      const p = getCurStage(); p.brightness = Number(stgBr.value) / 100;
      const lb = document.getElementById("stgBrLbl"); if (lb) lb.textContent = `${stgBr.value}%`;
      saveProject(); refreshLiveMonitor();
    };
    const stgFlip = document.getElementById("stgFlipBtn");
    if (stgFlip) stgFlip.onclick = () => { const p = getCurStage(); p.flipX = !p.flipX; saveProject(); refreshLiveMonitor(); };
    const stgReset = document.getElementById("stgResetBtn");
    if (stgReset) stgReset.onclick = () => { const p = getCurStage(); p.x = 0; p.y = 0; p.scale = 1; p.flipX = false; p.brightness = 1; saveProject(); render(); };

    const togSub = document.getElementById("toggleSubBtn");
    if (togSub) togSub.onclick = () => { SHOW_SUBTITLES = !SHOW_SUBTITLES; render(); };
    const trSel = document.getElementById("transSel");
    if (trSel) trSel.onchange = () => { TRANSITION_MODE = trSel.value; showToast("✅ تم تغيير نوع الانتقال بين اللقطات!"); };

    document.querySelectorAll(".dir-sc-live").forEach((el) => {
      el.onchange = () => {
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX];
        if (!sc) return;
        sc[el.dataset.k] = el.value;
        if (el.dataset.k === "locationId") {
          const l = PROJECT.locations.find((x) => x.id === el.value);
          if (l) { sc.location = l.nameAr; sc.timeOfDay = l.timeAr; }
        }
        saveProject();
        refreshLiveMonitor();
      };
    });

    document.querySelectorAll(".dir-dial-live").forEach((el) => {
      el.onchange = () => {
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX]?.dialogue?.[Number(el.dataset.di)];
        if (ln) { ln[el.dataset.k] = el.value; saveProject(); refreshLiveMonitor(); }
      };
    });
    document.querySelectorAll(".dir-play-line").forEach((b) => {
      b.onclick = () => {
        const di = Number(b.dataset.di);
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX]?.dialogue?.[di];
        if (!ln) return;
        const sp = PROJECT.characters.find((c) => c.id === ln.charId);
        const tag = `dir_line_${SELECTED_SCENE_IDX}_${di}`;
        toggleAudioPreview(tag, () => window.KEMET_AUDIO.speakCharacterLine(ln.lineAr, sp?.voiceId || "M01", ln.acousticEnv || "normal", ln.customAudio || "", tag));
      };
    });
    document.querySelectorAll(".dir-del-line").forEach((b) => {
      b.onclick = () => { PROJECT.scenes[SELECTED_SCENE_IDX].dialogue.splice(Number(b.dataset.di), 1); saveProject(); render(); };
    });

    // Under-Screen Audio Mixing & Mastering Console (+ Auto-Ducking!)
    const bindSlider = (id, key, lblId, fmt, scale = 1) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.oninput = () => {
        const val = Number(el.value) / scale;
        window.KEMET_AUDIO?.setMix({ [key]: val });
        const lbl = document.getElementById(lblId);
        if (lbl) lbl.textContent = fmt(val);
      };
    };
    bindSlider("slDialVol", "dialogueVol", "vDialLbl", (v) => `${Math.round(v * 100)}%`, 100);
    bindSlider("slMusVol", "musicVol", "vMusLbl", (v) => `${Math.round(v * 100)}%`, 100);
    bindSlider("slSfxVol", "sfxVol", "vSfxLbl", (v) => `${Math.round(v * 100)}%`, 100);
    bindSlider("slBass", "bassDb", "vBassLbl", (v) => `${v} dB`, 1);
    bindSlider("slMid", "midDb", "vMidLbl", (v) => `${v} dB`, 1);
    bindSlider("slTreble", "trebleDb", "vTrebLbl", (v) => `${v} dB`, 1);
    bindSlider("slSpeed", "speed", "vSpdLbl", (v) => `${v.toFixed(2)}x`, 100);

    const togDuck = document.getElementById("toggleDuckBtn");
    if (togDuck) {
      togDuck.onclick = () => {
        const cur = window.KEMET_AUDIO?.getMix();
        window.KEMET_AUDIO?.setMix({ autoDucking: cur.autoDucking === false });
        render();
      };
    }
    const togComp = document.getElementById("toggleCompBtn");
    if (togComp) {
      togComp.onclick = () => {
        const cur = window.KEMET_AUDIO?.getMix();
        window.KEMET_AUDIO?.setMix({ compressorOn: !cur.compressorOn });
        render();
      };
    }
    const testMix = document.getElementById("testMixBtn");
    if (testMix) {
      testMix.onclick = () => {
        const sc = PROJECT.scenes[SELECTED_SCENE_IDX] || PROJECT.scenes[0];
        const ln = sc?.dialogue?.[0];
        const sp = PROJECT.characters.find((c) => c.id === ln?.charId) || PROJECT.characters[0];
        window.KEMET_AUDIO?.startMusicMood(sc?.musicMood || "drama_tense", "mix_test");
        window.KEMET_AUDIO?.playSfx("dramatic_boom");
        window.KEMET_AUDIO?.speakCharacterLine(ln?.lineAr || "تجربة المكساج والهندسة الصوتية في استوديو كميت سينما", sp?.voiceId || "M01", "normal", "", "mix_test");
        showToast("🎛️ جاري تجربة الميكس بـ Auto-Ducking!");
      };
    }
    const stopMix = document.getElementById("stopMixBtn");
    if (stopMix) stopMix.onclick = () => { window.KEMET_AUDIO?.stopAll(); ACTIVE_PREVIEW_TAG = ""; showToast("⏹️ تم إيقاف كل الأصوات."); render(); };
    const resetMix = document.getElementById("resetMixBtn");
    if (resetMix) resetMix.onclick = () => { window.KEMET_AUDIO?.setMix({ dialogueVol: 1, musicVol: 0.45, sfxVol: 0.9, bassDb: 2, midDb: 0, trebleDb: 1, compressorOn: true, autoDucking: true, speed: 1 }); showToast("↩️ تم استعادة الإعدادات الافتراضية."); render(); };

    // Under-Screen VFX / SFX / Music
    document.querySelectorAll(".dir-vfxmode").forEach((b) => {
      b.onclick = () => { const sc = PROJECT.scenes[SELECTED_SCENE_IDX]; if (sc) { sc.vfxMode = b.dataset.m; saveProject(); render(); } };
    });
    document.querySelectorAll(".play-sfx-btn").forEach((b) => {
      b.onclick = () => {
        const tag = `sfx_${b.dataset.id}`;
        toggleAudioPreview(tag, () => window.KEMET_AUDIO.playSfx(b.dataset.id));
      };
    });
    document.querySelectorAll(".test-music-btn").forEach((b) => {
      b.onclick = () => {
        const tag = `mus_${b.dataset.id}`;
        if (ACTIVE_PREVIEW_TAG === tag) {
          window.KEMET_AUDIO.stopAll();
          ACTIVE_PREVIEW_TAG = "";
        } else {
          window.KEMET_AUDIO.stopAll();
          ACTIVE_PREVIEW_TAG = tag;
          window.KEMET_AUDIO.startMusicMood(b.dataset.id, tag);
        }
        render();
      };
    });

    // Under-Screen TV Credits, Theme Song & Poster
    const ensureCreditsObj = () => {
      if (!PROJECT.themeCredits) {
        PROJECT.themeCredits = { channel: "كميت دراما HD", producer: "استوديو كميت للإنتاج", director: "المخرج الآلي كميت AI", writer: "ورشة كميت الدرامية", songLyrics: "" };
      }
      return PROJECT.themeCredits;
    };
    document.querySelectorAll(".cr-field").forEach((el) => {
      el.onchange = () => { ensureCreditsObj()[el.dataset.k] = el.value; saveProject(); refreshLiveMonitor(); };
    });
    const genSong = document.getElementById("genThemeSongBtn");
    if (genSong) {
      genSong.onclick = () => {
        ensureCreditsObj().songLyrics = window.KEMET_SEASON?.generateThemeSongLyrics(PROJECT) || "";
        saveProject(); showToast("🎵 تم تأليف كلمات أغنية تتر المسلسل بالمصري!"); render();
      };
    }
    const playSong = document.getElementById("playThemeSongBtn");
    if (playSong) {
      playSong.onclick = () => {
        const crObj = ensureCreditsObj();
        const lyrics = crObj.songLyrics || window.KEMET_SEASON?.generateThemeSongLyrics(PROJECT) || PROJECT.seriesTitle;
        toggleAudioPreview("theme_song_play", () => {
          window.KEMET_AUDIO?.startMusicMood(PROJECT.musicMood || "saidi_oud", "theme_song_play");
          return window.KEMET_AUDIO?.speakCharacterLine(lyrics, "M16", "hall", "", "theme_song_play");
        });
      };
    }

    const posterCanvas = document.getElementById("posterCanvas");
    if (posterCanvas) window.KEMET_ENGINE.renderPosterCanvas(posterCanvas, PROJECT, POSTER_RATIO);
    document.querySelectorAll(".poster-ratio-btn").forEach((b) => { b.onclick = () => { POSTER_RATIO = b.dataset.r; render(); }; });
    const renPoster = document.getElementById("renderPosterBtn");
    if (renPoster && posterCanvas) renPoster.onclick = () => { window.KEMET_ENGINE.renderPosterCanvas(posterCanvas, PROJECT, POSTER_RATIO); showToast("✨ تم تحديث البوستر الرسمي HD!"); };
    const dlPoster = document.getElementById("dlPosterBtn");
    if (dlPoster && posterCanvas) {
      dlPoster.onclick = () => {
        const a = document.createElement("a");
        a.href = posterCanvas.toDataURL("image/png");
        a.download = `kemet-poster-s${PROJECT.seasonNumber || 1}-${POSTER_RATIO.replace(":", "x")}.png`;
        a.click();
        showToast("⬇️ تم تحميل بوستر المسلسل HD PNG!");
      };
    }
    const printSb = document.getElementById("printStoryboardBtn");
    if (printSb) printSb.onclick = () => printStoryboardPdf();

    document.querySelectorAll(".apply-preset-btn").forEach((b) => {
      b.onclick = () => {
        const p = window.KEMET_CATALOG.DIRECTOR_PRESETS.find((x) => x.id === b.dataset.id);
        if (!p) return;
        PROJECT.directorPreset = p.id; PROJECT.colorLut = p.lut; PROJECT.musicMood = p.music; PROJECT.aspectRatio = p.ratio;
        PROJECT.scenes.forEach((s) => { s.colorLut = p.lut; s.weatherVfx = p.vfx; s.musicMood = p.music; });
        saveProject(); showToast(`✅ تم تطبيق قالب «${p.name}»!`); render();
      };
    });

    // --- TAB 3: CAST (WITH PLAY/STOP EVERYWHERE!) ---
    const prevTplVoice = document.getElementById("previewTplVoiceBtn");
    if (prevTplVoice) {
      prevTplVoice.onclick = () => {
        const idx = Number(document.getElementById("castTplSel")?.value || 0);
        const t = window.KEMET_CATALOG.CAST_TEMPLATES[idx];
        const v = window.KEMET_CATALOG.VOICES.find((x) => x.id === t?.voiceId) || window.KEMET_CATALOG.VOICES[0];
        toggleAudioPreview("cast_tpl_preview", () => window.KEMET_AUDIO.speakCharacterLine(v.sample, v.id, "normal", "", "cast_tpl_preview"));
      };
    }

    const addFromTpl = document.getElementById("addFromTplBtn");
    if (addFromTpl) {
      addFromTpl.onclick = () => {
        const idx = Number(document.getElementById("castTplSel")?.value || 0);
        const t = window.KEMET_CATALOG.CAST_TEMPLATES[idx];
        if (!t) return;
        PROJECT.characters.push({
          id: `c${Date.now()}`, name: t.name, role: t.role, gender: t.gender, dialect: t.dialect, voiceId: t.voiceId, age: "32",
          defaultOutfit: t.outfit, defaultOutfitEn: t.outfitEn,
          visualDnaEn: `Photorealistic cinematic portrait of ${t.dna}, 85mm lens, dramatic lighting, ultra detailed`,
          seed: Math.floor(100000 + Math.random() * 899999), photo: "",
        });
        SELECTED_CAST_IDX = PROJECT.characters.length - 1;
        saveProject(); showToast(`✅ تمت إضافة «${t.name}» بصوت ${t.voiceId}!`); render();
      };
    }

    const addCharBtn = document.getElementById("addCharBtn");
    if (addCharBtn) {
      addCharBtn.onclick = () => {
        const n = PROJECT.characters.length + 1;
        PROJECT.characters.push({
          id: `c${Date.now()}`, name: `شخصية جديدة ${n}`, role: "دور درامي", gender: "male", dialect: "قاهري", voiceId: "M01", age: "30",
          defaultOutfit: "ملابس كاجوال عصرية", defaultOutfitEn: "modern Cairo casual outfit",
          visualDnaEn: "Photorealistic cinematic portrait of a 30-year-old Egyptian person, expressive eyes, 85mm film still",
          seed: Math.floor(100000 + Math.random() * 899999), photo: "",
        });
        SELECTED_CAST_IDX = PROJECT.characters.length - 1;
        saveProject(); render();
      };
    }

    document.querySelectorAll(".cast-tile").forEach((tile) => {
      tile.onclick = (ev) => {
        if (ev.target.closest(".test-voice-btn")) return;
        SELECTED_CAST_IDX = Number(tile.dataset.ci || 0);
        render();
      };
    });
    document.querySelectorAll(".sel-cast-btn").forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        SELECTED_CAST_IDX = Number(b.dataset.ci || 0);
        render();
      };
    });

    const batchCastBtn = document.getElementById("batchCastGenBtn");
    if (batchCastBtn) {
      batchCastBtn.onclick = async () => {
        batchCastBtn.disabled = true;
        for (let i = 0; i < PROJECT.characters.length; i++) {
          const ch = PROJECT.characters[i];
          showToast(`🎨 توليد صورة ${ch.name} (${i + 1}/${PROJECT.characters.length})...`);
          const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "Egyptian cinema wardrobe"}, photorealistic 35mm cinema still, sharp focus, 8k`;
          const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821, fallbackObj: ch, fallbackIdx: i });
          if (res.ok && res.image) ch.photo = res.image;
        }
        saveProject(); batchCastBtn.disabled = false; showToast("✅ تم توليد وتثبيت صور كل الأبطال!"); render();
      };
    }

    document.querySelectorAll(".char-field").forEach((el) => {
      el.onchange = () => { const ch = PROJECT.characters[Number(el.dataset.idx)]; if (ch) { ch[el.dataset.k] = el.value; saveProject(); } };
    });
    document.querySelectorAll(".del-char-btn").forEach((b) => {
      b.onclick = () => {
        PROJECT.characters.splice(Number(b.dataset.idx), 1);
        SELECTED_CAST_IDX = Math.max(0, Math.min(SELECTED_CAST_IDX, PROJECT.characters.length - 1));
        saveProject(); render();
      };
    });
    document.querySelectorAll(".char-photo-inp").forEach((inp) => {
      inp.onchange = async (ev) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        const ch = PROJECT.characters[Number(inp.dataset.idx)];
        ch.photo = await compressImageFile(file, 720);
        ch.userUploaded = true;
        saveProject(); showToast(`✅ تم تثبيت صورة ${ch.name}!`); render();
      };
    });
    document.querySelectorAll(".gen-char-photo-btn").forEach((b) => {
      b.onclick = async () => {
        const cIdx = Number(b.dataset.idx);
        const ch = PROJECT.characters[cIdx];
        b.disabled = true; b.textContent = "⏳...";
        const pr = `${ch.visualDnaEn}, wearing ${ch.defaultOutfitEn || "authentic Egyptian wardrobe"}, photorealistic 35mm cinema portrait, dramatic lighting, 8k`;
        const res = await generateCinemaImage({ prompt: pr, seed: ch.seed || 441821, fallbackObj: ch, fallbackIdx: cIdx });
        if (res.ok && res.image) { ch.photo = res.image; saveProject(); showToast(`✅ تم توليد صورة ${ch.name}!`); }
        render();
      };
    });
    document.querySelectorAll(".dna-char-btn").forEach((b) => {
      b.onclick = async () => {
        const ch = PROJECT.characters[Number(b.dataset.idx)];
        if (!ch.photo || !ch.photo.startsWith("data:image")) { showToast("📷 ارفع صورة الممثل من جهازك أولًا لتحليل بصمة الوجه."); return; }
        if (!hasCloudApi()) {
          ch.visualDnaEn = ch.visualDnaEn || `Locked Egyptian actor portrait (${ch.name}), ${ch.gender === "female" ? "woman" : "man"}, ${ch.dialect} character, 85mm film still`;
          saveProject();
          showToast(`🔒 تم تثبيت بصمة ملامح «${ch.name}» محليًا! (اربط GPU لتحليل Vision المتقدم)`);
          render();
          return;
        }
        b.disabled = true; showToast("🧬 جاري استخراج بصمة الملامح...");
        try {
          const r = await fetch("/api/cinema-ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "vision_dna", image: ch.photo }) });
          const j = await r.json();
          if (j && j.ok && j.data?.visualDnaEn) { ch.visualDnaEn = j.data.visualDnaEn; saveProject(); showToast(`🔒 تم قفل ملامح ${ch.name}!`); }
          else showToast("⚠️ تم حفظ صورتك للاستخدام المحلي.");
        } catch (_) { showToast("⚠️ تعذر الاتصال بسيرفر التحليل الآن."); }
        render();
      };
    });
    document.querySelectorAll(".test-voice-btn").forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        const idx = Number(b.dataset.idx);
        const ch = PROJECT.characters[idx];
        const v = window.KEMET_CATALOG.VOICES.find((x) => x.id === ch.voiceId) || window.KEMET_CATALOG.VOICES[0];
        const tag = `char_voice_${idx}`;
        toggleAudioPreview(tag, () => window.KEMET_AUDIO.speakCharacterLine(v.sample, v.id, "normal", "", tag));
      };
    });
    document.querySelectorAll(".rec-clone-btn").forEach((b) => {
      b.onclick = async () => {
        const ch = PROJECT.characters[Number(b.dataset.idx)];
        if (!navigator.mediaDevices?.getUserMedia) { showToast("⚠️ الميكروفون غير متاح في هذا المتصفح."); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mr = new MediaRecorder(stream);
          const chunks = [];
          mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          mr.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            const fr = new FileReader();
            fr.onload = () => { ch.voiceCloneSample = fr.result; saveProject(); showToast(`✅ تم حفظ عينة استنساخ صوت «${ch.name}» (٦ ثواني)!`); render(); };
            fr.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
          };
          b.textContent = "🔴 جاري تسجيل ٦ ثواني...";
          mr.start();
          setTimeout(() => { if (mr.state === "recording") mr.stop(); }, 6000);
        } catch (_) { showToast("⚠️ اسمح بصلاحية الميكروفون لتسجيل عينة استنساخ الصوت."); }
      };
    });
    document.querySelectorAll(".play-clone-btn").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.idx);
        const ch = PROJECT.characters[idx];
        if (!ch?.voiceCloneSample) return;
        const tag = `clone_play_${idx}`;
        toggleAudioPreview(tag, () => window.KEMET_AUDIO.speakCharacterLine("", ch.voiceId, "normal", ch.voiceCloneSample, tag));
      };
    });

    // --- TAB 4: LOCATIONS (WITH AMBIENT PLAY/STOP PREVIEW!) ---
    const locCatSel = document.getElementById("locCatSel");
    if (locCatSel) locCatSel.onchange = () => { SELECTED_LOC_CAT = Number(locCatSel.value); render(); };

    const prevLocPicker = document.getElementById("previewLocPickerSndBtn");
    if (prevLocPicker) {
      prevLocPicker.onclick = () => {
        const cats = window.KEMET_CATALOG.LOCATION_CATEGORIES;
        const place = cats[SELECTED_LOC_CAT]?.places[Number(document.getElementById("locPlaceSel")?.value || 0)] || cats[0].places[0];
        const custom = (document.getElementById("customLocInp")?.value || "").trim();
        const res = window.KEMET_AUDIO.previewContextSound(custom || place.ar, "loc_picker_snd");
        ACTIVE_PREVIEW_TAG = res.playing ? "loc_picker_snd" : "";
        render();
      };
    }

    document.querySelectorAll(".preview-loc-card-snd").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.idx);
        const l = PROJECT.locations[idx];
        const tag = `loc_card_snd_${idx}`;
        const res = window.KEMET_AUDIO.previewContextSound(`${l.nameAr} ${l.timeAr} ${l.moodAr}`, tag);
        ACTIVE_PREVIEW_TAG = res.playing ? tag : "";
        render();
      };
    });

    const createLocFromPicker = async (autoGen) => {
      const cats = window.KEMET_CATALOG.LOCATION_CATEGORIES;
      const times = window.KEMET_CATALOG.LOCATION_TIMES;
      const moods = window.KEMET_CATALOG.LOCATION_MOODS;
      const place = cats[SELECTED_LOC_CAT]?.places[Number(document.getElementById("locPlaceSel")?.value || 0)] || cats[0].places[0];
      const time = times[Number(document.getElementById("locTimeSel")?.value || 0)] || times[0];
      const mood = moods[Number(document.getElementById("locMoodSel")?.value || 0)] || moods[0];
      const custom = (document.getElementById("customLocInp")?.value || "").trim();
      const loc = {
        id: `loc${Date.now()}`, nameAr: custom || place.ar, timeAr: time.ar, moodAr: mood.ar, locked: true,
        seed: Math.floor(100000 + Math.random() * 899999), photo: "",
        promptEn: `Photorealistic 35mm wide cinematic establishing shot of ${custom || place.en}, ${time.en}, ${mood.en}, authentic Egyptian architecture, no people, 8k`,
      };
      PROJECT.locations.unshift(loc);
      saveProject();
      if (autoGen) {
        showToast(`🎨 توليد ديكور اللوكيشن «${loc.nameAr}»...`);
        const res = await generateCinemaImage({ prompt: loc.promptEn, seed: loc.seed, width: 896, height: 512, isLocation: true, fallbackObj: loc, fallbackIdx: 0 });
        if (res.ok && res.image) { loc.photo = res.image; saveProject(); }
      }
      showToast(`✅ تمت إضافة وتثبيت «${loc.nameAr}»!`); render();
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
          const res = await generateCinemaImage({ prompt: l.promptEn, seed: l.seed, width: 896, height: 512, isLocation: true, fallbackObj: l, fallbackIdx: i });
          if (res.ok && res.image) l.photo = res.image;
        }
        saveProject(); batchLocBtn.disabled = false; showToast("✅ تم توليد صور كل اللوكيشنات!"); render();
      };
    }
    document.querySelectorAll(".toggle-loc-lock-btn").forEach((b) => { b.onclick = () => { const l = PROJECT.locations[Number(b.dataset.idx)]; l.locked = !l.locked; saveProject(); render(); }; });
    document.querySelectorAll(".apply-loc-all-btn").forEach((b) => {
      b.onclick = () => {
        const l = PROJECT.locations[Number(b.dataset.idx)];
        PROJECT.scenes.forEach((s) => { s.locationId = l.id; s.location = l.nameAr; s.timeOfDay = l.timeAr; });
        saveProject(); showToast(`📌 تم تطبيق «${l.nameAr}» على كل المشاهد!`);
      };
    });
    document.querySelectorAll(".del-loc-btn").forEach((b) => { b.onclick = () => { PROJECT.locations.splice(Number(b.dataset.idx), 1); saveProject(); render(); }; });
    document.querySelectorAll(".gen-loc-photo-btn").forEach((b) => {
      b.onclick = async () => {
        const lIdx = Number(b.dataset.idx);
        const l = PROJECT.locations[lIdx];
        b.disabled = true;
        const res = await generateCinemaImage({ prompt: l.promptEn, seed: l.seed, width: 896, height: 512, isLocation: true, fallbackObj: l, fallbackIdx: lIdx });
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
        l.userUploaded = true;
        saveProject(); render();
      };
    });
    document.querySelectorAll(".loc-field").forEach((el) => {
      el.onchange = () => { const l = PROJECT.locations[Number(el.dataset.idx)]; if (l) { l[el.dataset.k] = el.value; saveProject(); } };
    });

    // --- TAB 5: WARDROBE & ACCESSORIES (WITH SOUND PREVIEW!) ---
    const wCharSel = document.getElementById("wCharSel");
    if (wCharSel) wCharSel.onchange = () => { SELECTED_WARDROBE_CHAR = wCharSel.value; render(); };
    const wSceneSel = document.getElementById("wSceneSel");
    if (wSceneSel) wSceneSel.onchange = () => { SELECTED_WARDROBE_SCENE = Number(wSceneSel.value); render(); };
    const wPresetSel = document.getElementById("wPresetSel");
    if (wPresetSel) {
      wPresetSel.onchange = () => {
        const pr = window.KEMET_CATALOG.WARDROBE_PRESETS.find((x) => x.id === wPresetSel.value);
        if (pr) { const inp = document.getElementById("wCustomOutfit"); if (inp) inp.value = pr.ar; }
      };
    }
    const prevAccSnd = document.getElementById("previewAccSndBtn");
    if (prevAccSnd) {
      prevAccSnd.onclick = () => {
        const acc = window.KEMET_CATALOG.ACCESSORY_PRESETS.find((x) => x.id === document.getElementById("wAccSel")?.value);
        const outfit = document.getElementById("wCustomOutfit")?.value || "";
        const res = window.KEMET_AUDIO.previewContextSound(`${acc?.ar || ""} ${outfit}`, "acc_preview_snd");
        ACTIVE_PREVIEW_TAG = res.playing ? "acc_preview_snd" : "";
        render();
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
        sc.outfitOverrides[ch.id] = outfitAr; sc.outfitOverridesEn[ch.id] = outfitEn;
        sc.accessoryOverrides[ch.id] = acc && acc.id !== "none" ? acc.ar : ""; sc.accessoryOverridesEn[ch.id] = accEn;
        genWardBtn.disabled = true; genWardBtn.textContent = "⏳ جاري التوليد...";
        const fullPrompt = ch.photo && ch.photo.startsWith("data:image")
          ? `Keep the EXACT same person face, age, hair, beard and facial identity from input image 0. Change ONLY clothing to ${outfitEn}${accEn ? `, ${accEn}` : ""}. Background: ${locObj?.promptEn || sc.location}. Photorealistic 35mm movie still, 8k.`
          : `${ch.visualDnaEn}, wearing ${outfitEn}${accEn ? `, ${accEn}` : ""}, inside ${locObj?.nameAr || sc.location}, photorealistic 35mm cinema still, 8k`;
        const cIdx = Math.max(0, PROJECT.characters.indexOf(ch));
        const res = await generateCinemaImage({ prompt: fullPrompt, referenceImage: ch.photo || "", seed: ch.seed || 441821, fallbackObj: { ...ch, defaultOutfit: outfitAr }, fallbackIdx: cIdx });
        if (res.ok && res.image) { sc.wardrobeImages[ch.id] = res.image; saveProject(); showToast(`✅ تم تغيير لبس وإكسسوار ${ch.name}!`); }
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
        saveProject(); showToast("💾 تم حفظ اللبس والإكسسوار!");
      };
    }
    const clearWardBtn = document.getElementById("clearWardrobeImgBtn");
    if (clearWardBtn) {
      clearWardBtn.onclick = () => {
        const ch = PROJECT.characters.find((c) => c.id === SELECTED_WARDROBE_CHAR) || PROJECT.characters[0];
        const sc = PROJECT.scenes[SELECTED_WARDROBE_SCENE] || PROJECT.scenes[0];
        if (sc.wardrobeImages) delete sc.wardrobeImages[ch.id];
        saveProject(); render();
      };
    }

    // --- TAB 6: SCENES ---
    const autoFixBtn = document.getElementById("autoFixContBtn");
    if (autoFixBtn) autoFixBtn.onclick = () => runContinuityAutoFix(true);
    document.querySelectorAll(".sel-scene-btn").forEach((b) => { b.onclick = () => { SELECTED_SCENE_IDX = Number(b.dataset.idx); render(); }; });
    document.querySelectorAll(".set-vfxmode-btn").forEach((b) => { b.onclick = () => { PROJECT.scenes[SELECTED_SCENE_IDX].vfxMode = b.dataset.m; saveProject(); render(); }; });
    const addScBtn = document.getElementById("addSceneBtn");
    if (addScBtn) {
      addScBtn.onclick = () => {
        const defLoc = PROJECT.locations.find((l) => l.locked) || PROJECT.locations[0];
        PROJECT.scenes.push({
          id: `s${Date.now()}`, title: `المشهد ${PROJECT.scenes.length + 1}: مشهد جديد`, locationId: defLoc?.id || "", location: defLoc?.nameAr || "القاهرة",
          timeOfDay: defLoc?.timeAr || "ليلاً", cameraMove: "slow_zoom_in", shotType: "close_up", vfxMode: "auto_ai",
          weatherVfx: "none", dynamicLight: "none", colorLut: PROJECT.colorLut, musicMood: PROJECT.musicMood, sfxCue: "dramatic_boom",
          outfitOverrides: {}, outfitOverridesEn: {}, accessoryOverrides: {}, accessoryOverridesEn: {}, wardrobeImages: {}, sceneImage: "",
          dialogue: [{ charId: PROJECT.characters[0]?.id || "c1", lineAr: "اكتب حوار المشهد الجديد هنا...", emotion: "متوتر", acousticEnv: "normal" }],
        });
        SELECTED_SCENE_IDX = PROJECT.scenes.length - 1;
        saveProject(); render();
      };
    }
    const delScBtn = document.getElementById("delSceneBtn");
    if (delScBtn) delScBtn.onclick = () => { PROJECT.scenes.splice(SELECTED_SCENE_IDX, 1); SELECTED_SCENE_IDX = Math.max(0, SELECTED_SCENE_IDX - 1); saveProject(); render(); };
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
          saveProject(); render(); return;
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
        saveProject(); render();
      };
    }
    document.querySelectorAll(".dial-field").forEach((el) => {
      el.onchange = () => { const ln = PROJECT.scenes[SELECTED_SCENE_IDX]?.dialogue?.[Number(el.dataset.di)]; if (ln) { ln[el.dataset.k] = el.value; saveProject(); } };
    });
    document.querySelectorAll(".del-line-btn").forEach((b) => { b.onclick = () => { PROJECT.scenes[SELECTED_SCENE_IDX].dialogue.splice(Number(b.dataset.di), 1); saveProject(); render(); }; });
    document.querySelectorAll(".play-line-btn").forEach((b) => {
      b.onclick = () => {
        const di = Number(b.dataset.di);
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX].dialogue[di];
        const sp = PROJECT.characters.find((c) => c.id === ln.charId);
        const tag = `sc_line_${SELECTED_SCENE_IDX}_${di}`;
        toggleAudioPreview(tag, () => window.KEMET_AUDIO.speakCharacterLine(ln.lineAr, sp?.voiceId || "M01", ln.acousticEnv || "normal", ln.customAudio || "", tag));
      };
    });
    document.querySelectorAll(".rec-line-btn").forEach((b) => {
      b.onclick = async () => {
        const di = Number(b.dataset.di);
        const ln = PROJECT.scenes[SELECTED_SCENE_IDX].dialogue[di];
        if (!navigator.mediaDevices?.getUserMedia) { showToast("⚠️ الميكروفون غير متاح."); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mr = new MediaRecorder(stream);
          const chunks = [];
          mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          mr.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            const reader = new FileReader();
            reader.onload = () => { ln.customAudio = reader.result; saveProject(); showToast("✅ تم حفظ صوتك!"); render(); };
            reader.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
          };
          b.textContent = "🔴 جاري التسجيل (٥ ث)...";
          mr.start();
          setTimeout(() => { if (mr.state === "recording") mr.stop(); }, 5000);
        } catch (_) { showToast("⚠️ اسمح بصلاحية الميكروفون."); }
      };
    });

    // --- TAB 7: MASTER PROMPTS + EMBEDDED PROMO PREVIEW SCREEN ---
    const pCanvas = document.getElementById("promptPreviewCanvas");
    const pSt = document.getElementById("promptPreviewStatus");
    const setPSt = (m) => { if (pSt) pSt.textContent = m; };
    if (pCanvas) window.KEMET_ENGINE.drawStaticPreviewFrame(pCanvas, PROJECT, 0, true);

    const pQuickBtn = document.getElementById("promptQuickPreviewBtn");
    if (pQuickBtn && pCanvas) {
      pQuickBtn.onclick = () => window.KEMET_ENGINE.playEpisode({ canvas: pCanvas, project: PROJECT, scenesToPlay: [PROJECT.scenes[0]], onStatus: setPSt, recordVideo: false, showSubtitles: true, transition: "fade_black" });
    }
    const pPromoBtn = document.getElementById("promptGenPromoBtn");
    if (pPromoBtn && pCanvas) {
      pPromoBtn.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas: pCanvas, project: PROJECT, onStatus: setPSt, recordVideo: false });
    }
    const pStopBtn = document.getElementById("promptStopPreviewBtn");
    if (pStopBtn && pCanvas) {
      pStopBtn.onclick = () => { window.KEMET_ENGINE.stopPlayback(); setPSt("⏹️ تم إيقاف المعاينة."); window.KEMET_ENGINE.drawStaticPreviewFrame(pCanvas, PROJECT, 0, true); };
    }
    const pSavePromoBtn = document.getElementById("promptSavePromoBtn");
    if (pSavePromoBtn && pCanvas) {
      pSavePromoBtn.onclick = () => window.KEMET_ENGINE.playTrailer({ canvas: pCanvas, project: PROJECT, onStatus: setPSt, recordVideo: true });
    }

    const cpMaster = document.getElementById("copyMasterHumanBtn");
    if (cpMaster) cpMaster.onclick = () => { navigator.clipboard?.writeText(document.getElementById("masterHumanOut")?.value || ""); showToast("📋 تم نسخ البرومبت العربي!"); };
    const shareMaster = document.getElementById("shareMasterBtn");
    if (shareMaster) {
      shareMaster.onclick = async () => {
        const text = document.getElementById("masterHumanOut")?.value || "";
        if (navigator.share) { try { await navigator.share({ title: `برومبت كميت: ${PROJECT.seriesTitle}`, text }); return; } catch (_) {} }
        navigator.clipboard?.writeText(text); showToast("📋 تم نسخ البرومبت وجاهز للشير!");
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
        showToast("⬇️ تم تحميل ملف البرومبت الماستر!");
      };
    }
    const reimportBtn = document.getElementById("reimportRunMasterBtn");
    if (reimportBtn) {
      reimportBtn.onclick = () => {
        const raw = document.getElementById("masterJsonOut")?.value || "";
        switchTab("autopilot");
        runZeroTouchPipeline(raw, true, true);
      };
    }
    const buildPackBtn = document.getElementById("buildPromptPackBtn");
    if (buildPackBtn) {
      buildPackBtn.onclick = async () => {
        const ch = PROJECT.characters.find((c) => c.id === document.getElementById("paCharSel")?.value) || PROJECT.characters[0];
        const loc = PROJECT.locations.find((l) => l.id === document.getElementById("paLocSel")?.value) || PROJECT.locations[0];
        const outfit = document.getElementById("paOutfitInp")?.value.trim() || ch?.defaultOutfit || "";
        const idea = document.getElementById("paIdeaInp")?.value.trim() || "لقطة دراما مصرية";
        buildPackBtn.disabled = true; buildPackBtn.textContent = "⏳ جاري الصياغة...";
        let data = null;
        if (hasCloudApi()) {
          try {
            const r = await fetch("/api/cinema-ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "prompt_architect", prompt: idea, visualDnaEn: ch?.visualDnaEn || "", outfit, location: loc?.promptEn || "" }) });
            if (r.ok) {
              const j = await r.json();
              if (j && j.ok && j.data) data = j.data;
            }
          } catch (_) {}
        }
        LAST_PROMPT_PACK = data || {
          image_prompt_en: `${ch?.visualDnaEn || "Egyptian actor"}, wearing ${outfit}, inside ${loc?.promptEn || "cinematic Egyptian set"}, 35mm film still, 85mm f/1.4, dramatic lighting, 8k`,
          wardrobe_swap_prompt_en: `Keep the EXACT same face, age, hair and identity from reference image 0, change ONLY clothing and accessories to ${outfit}, set inside ${loc?.nameAr || "Egyptian location"}`,
          video_motion_prompt_en: `Slow dramatic dolly-in camera movement, actor speaking naturally with blinking and head motion, ${idea}, 24fps film grain`,
          negative_prompt_en: "cartoon, anime, face morphing, deformed hands, blurry, text, watermark",
          director_notes_ar: "استخدم عدسة 85mm مع إضاءة دافئة ولقطة واسعة للوكيشن المثبّت قبل الحوار.",
        };
        render();
      };
    }
    document.querySelectorAll(".copy-btn").forEach((b) => { b.onclick = () => { const el = document.getElementById(b.dataset.target); if (el) { navigator.clipboard?.writeText(el.value); showToast("📋 تم النسخ!"); } }; });

    // --- TAB 8: CLOUD GPU ---
    const saveGpu = document.getElementById("saveGpuBtn");
    if (saveGpu) {
      saveGpu.onclick = async () => {
        const u = document.getElementById("gpuUrlInp")?.value.trim();
        setGpuUrl(u);
        updateOnlineBadge();
        const resEl = document.getElementById("gpuTestRes");
        if (!u) { showToast("تم مسح رابط السيرفر."); return; }
        if (resEl) resEl.textContent = "⏳ جاري اختبار الاتصال...";
        try {
          const r = await fetch(`${u.replace(/\/$/, "")}/health`);
          const j = await r.json();
          if (j && j.ok) { if (resEl) resEl.textContent = `✅ متصل بنجاح! GPU: ${j.gpu}`; showToast("🚀 تم ربط سيرفر الـ GPU بنجاح!"); }
          else throw new Error("not ok");
        } catch (_) { if (resEl) resEl.textContent = "⚠️ تم حفظ الرابط — تأكد من تشغيل الخلية على Kaggle/Colab."; }
      };
    }
    const clearGpu = document.getElementById("clearGpuBtn");
    if (clearGpu) clearGpu.onclick = () => { setGpuUrl(""); updateOnlineBadge(); showToast("تم فصل سيرفر الـ GPU."); render(); };
  }

  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    if (ACTIVE_TAB === "autopilot") app.innerHTML = renderAutopilotTab();
    else if (ACTIVE_TAB === "photostudio") app.innerHTML = window.KEMET_V5_UI?.renderPhotoStudioTab?.() || "";
    else if (ACTIVE_TAB === "director") app.innerHTML = renderDirectorTab();
    else if (ACTIVE_TAB === "cast") app.innerHTML = renderCastTab();
    else if (ACTIVE_TAB === "locations") app.innerHTML = renderLocationsTab();
    else if (ACTIVE_TAB === "wardrobe") app.innerHTML = renderWardrobeTab();
    else if (ACTIVE_TAB === "scenes") app.innerHTML = renderScenesTab();
    else if (ACTIVE_TAB === "prompts") app.innerHTML = renderPromptsTab();
    else if (ACTIVE_TAB === "accounts") app.innerHTML = window.KEMET_V5_UI?.renderAccountsTab?.() || "";
    else if (ACTIVE_TAB === "admin") app.innerHTML = window.KEMET_V5_UI?.renderAdminTab?.() || "";
    else if (ACTIVE_TAB === "cloudgpu") app.innerHTML = renderCloudGpuTab();
    wireTabEvents();
    if (ACTIVE_TAB === "photostudio") window.KEMET_V5_UI?.wirePhotoStudioEvents?.();
    else if (ACTIVE_TAB === "accounts") window.KEMET_V5_UI?.wireAccountsEvents?.();
    else if (ACTIVE_TAB === "admin") window.KEMET_V5_UI?.wireAdminEvents?.();
    window.KEMET_V5_UI?.updateHeaderAuthUi?.();
  }

  window.__kemetSwitchTab = switchTab;
  window.__kemetRender = render;

  function updateOnlineBadge() {
    const b = document.getElementById("netBadge");
    if (!b) return;
    if (getGpuUrl()) b.textContent = "🚀 GPU متصل";
    else if (window.KEMET_ACCOUNTS?.getProviderValue?.("worker")) b.textContent = "☁️ Worker متصل";
    else if (hasCloudApi()) b.textContent = "🌐 اتصال الموقع متاح (الخدمات السحابية تحتاج إعداد خادم)";
    else if (navigator.onLine) b.textContent = "⚡ استوديو سريع";
    else b.textContent = "📴 أوفلاين";
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".stab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("authHeaderBtn")?.addEventListener("click", () => {
      if (window.KEMET_ACCOUNTS?.getCurrentUser?.()) switchTab("accounts");
      else window.KEMET_V5_UI?.openAuthModal?.("login");
    });

    document.getElementById("adminHeaderBtn")?.addEventListener("click", () => {
      if (window.KEMET_ACCOUNTS?.isCurrentAdmin?.()) switchTab("admin");
      else window.KEMET_V5_UI?.openAuthModal?.("admin");
    });

    const moreSheet = document.getElementById("moreSheet");
    document.getElementById("moreSheetBtn")?.addEventListener("click", () => {
      moreSheet?.classList.toggle("hidden");
    });
    document.getElementById("closeMoreSheetBtn")?.addEventListener("click", () => {
      moreSheet?.classList.add("hidden");
    });
    moreSheet?.addEventListener("click", (ev) => {
      if (ev.target === moreSheet) moreSheet.classList.add("hidden");
    });
    document.querySelectorAll(".sheet-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("globalStopAudioBtn")?.addEventListener("click", () => {
      window.KEMET_ENGINE?.stopPlayback();
      window.KEMET_PHOTO_STUDIO?.stopPhotoPlayback?.();
      window.KEMET_AUDIO?.stopAll();
      ACTIVE_PREVIEW_TAG = "";
      showToast("⏹️ تم إيقاف كل الأصوات والعروض فورًا.");
      render();
    });

    document.getElementById("exportProjBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(PROJECT, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `kemet-series-s${PROJECT.seasonNumber || 1}-ep${PROJECT.episodeNumber || 1}.json`;
      a.click();
      showToast("💾 تم حفظ ملف المسلسل!");
    });

    document.getElementById("importProjInp")?.addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (parsed && Array.isArray(parsed.characters) && Array.isArray(parsed.scenes)) {
          PROJECT = ensureProjectDefaults(parsed);
          SELECTED_SCENE_IDX = 0;
          SELECTED_CAST_IDX = 0;
          saveProject();
          showToast(`📂 تم فتح المسلسل «${PROJECT.seriesTitle}»!`);
          render();
        } else showToast("⚠️ ملف غير صالح.");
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
