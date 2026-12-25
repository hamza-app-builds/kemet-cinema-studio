/* =========================================================================
 * 📺 محرك الـ ٣٠ حلقة رمضان + صانع التتر وأغنية المسلسل + حزم البداية الجاهزة
 *    js/cinema-season.js (KEMET Cinema AI v3.0 ULTRA)
 * - Generates a complete 30-Episode Connected Ramadan Series Bible (Acts 1–4)
 * - Builds instant episodes from any of the 30 cards preserving 100% locked Cast & Locations!
 * - Generates Egyptian Arabic Theme Song Lyrics (أغنية التتر) + TV Channel/Producer/Director Credits
 * - Creates Offline Illustrated Cinema Portraits & Locations for Instant Starter Series Packs!
 * ========================================================================= */
(function () {
  "use strict";

  const ACT_TITLES = [
    // Act 1: التأسيس وبداية الصراع (1-8)
    "العودة بعد الغياب", "السر المدفون", "أول مواجهة في الدوار", "الرسالة المجهولة",
    "شاهد العيان المختفي", "ليلة المطر والتهديد", "خيانة من أقرب الناس", "انكشاف أول دليل",
    // Act 2: التصاعد والتشابك (9-18)
    "التحالف غير المتوقع", "المكالمة اللي قلبت الموازين", "فخ في منتصف الليل", "مطاردة في الشوارع الضيقة",
    "المستند المسروق", "الظهور المفاجئ", "صفقة في الظلام", "قرار لا رجعة فيه",
    "المواجهة الكبرى الأولى", "السقوط وبداية الانتقام",
    // Act 3: الذروة وكشف الأسرار (19-26)
    "الحقيقة الصادمة", "اعتراف تحت الضغط", "الاختطاف والسباق مع الزمن", "ليلة الحصار",
    "الشاهد الصامت ينطق", "كسر الصمت أمام الجميع", "خيانة داخل المعسكر", "العد التنازلي للحساب",
    // Act 4: الحسم والنهاية الملحمية (27-30)
    "المواجهة الأخيرة", "سقوط القناع", "ساعة القصاص والعدالة", "الحلقة الأخيرة: الفجر الجديد",
  ];

  function build30EpisodeBible(project) {
    const hero = project.characters?.[0]?.name || "البطل";
    const villain = project.characters?.[1]?.name || "الخصم";
    const ally = project.characters?.[2]?.name || "الشريك";
    const mainLoc = project.locations?.[0]?.nameAr || "المكان الرئيسي";
    const altLoc = project.locations?.[1]?.nameAr || "القاهرة ليلاً";

    return ACT_TITLES.map((epName, idx) => {
      const ep = idx + 1;
      const act = ep <= 8 ? "الفصل ١ · التأسيس" : ep <= 18 ? "الفصل ٢ · التصاعد" : ep <= 26 ? "الفصل ٣ · الذروة" : "الفصل ٤ · الحسم والنهاية";
      const loc = ep % 2 === 1 ? mainLoc : altLoc;
      const prevTitle = idx > 0 ? ACT_TITLES[idx - 1] : "بداية الحكاية";
      const nextTitle = idx < 29 ? ACT_TITLES[idx + 1] : "الموسم الثاني قريبًا!";
      return {
        episodeNumber: ep,
        act,
        title: `الحلقة ${ep}: ${epName}`,
        location: loc,
        summaryAr: ep === 30
          ? `المواجهة النهائية الحاسمة بين ${hero} و${villain} في ${mainLoc} بحضور ${ally} وانكشاف كل الأسرار وبداية فجر جديد.`
          : `تتصاعد الأحداث في ${loc} حيث يواجه ${hero} مخطط ${villain} الجديد بمساعدة ${ally} ضمن أحداث «${epName}».`,
        recapAr: idx === 0
          ? `بداية الملحمة: يعود ${hero} ليكشف الحقيقة في ${mainLoc}.`
          : `في الحلقة السابقة («${prevTitle}»): تصاعد الصراع بين ${hero} و${villain} وظهر خيط جديد خطير.`,
        teaserAr: ep === 30
          ? `نهاية الموسم ${project.seasonNumber || 1} — استعدوا للموسم ${(project.seasonNumber || 1) + 1}!`
          : `في الحلقة القادمة («${nextTitle}»): مفاجأة غير متوقعة ستقلب كل الحسابات!`,
      };
    });
  }

  function buildEpisodeScenesFromPlan(project, planItem) {
    const c1 = project.characters[0] || { id: "c1", name: "البطل", defaultOutfit: "", defaultOutfitEn: "" };
    const c2 = project.characters[1] || c1;
    const c3 = project.characters[2] || c1;
    const loc1 = project.locations.find((l) => l.nameAr === planItem.location) || project.locations[0];
    const loc2 = project.locations[1] || loc1;
    const ep = planItem.episodeNumber;

    return [
      {
        id: `s${project.seasonNumber || 1}_e${ep}_1`,
        title: `المشهد ١ (ملخص وبداية ح${ep}): ${planItem.title}`,
        locationId: loc1?.id || "",
        location: loc1?.nameAr || planItem.location,
        timeOfDay: ep % 2 === 0 ? "ليلاً في الظلام" : "وقت الغروب الذهبي",
        cameraMove: "slow_zoom_in",
        shotType: "establishing_wide",
        vfxMode: "auto_ai",
        weatherVfx: ep >= 20 ? "storm_lightning" : "dust_motes",
        dynamicLight: ep % 3 === 0 ? "police_strobe" : "golden_sunset",
        colorLut: project.colorLut || "saidi_warm",
        musicMood: project.musicMood || "drama_tense",
        sfxCue: "dramatic_boom",
        outfitOverrides: {},
        outfitOverridesEn: {},
        accessoryOverrides: {},
        accessoryOverridesEn: {},
        wardrobeImages: {},
        sceneImage: "",
        stagePos: {},
        dialogue: [
          { charId: c1.id, lineAr: `اسمعني كويس يا ${c2.name}… اللي حصل في ${planItem.location} النهارده مش هيتنسي، والحساب بدأ!`, emotion: "حازم ومشتعل", acousticEnv: "normal" },
          { charId: c2.id, lineAr: `إنت فاكر إنك تقدر تقف قدامي؟ إحنا لسه في الحلقة ${ep} واللعبة أكبر منك بكتير!`, emotion: "بارد ومتحدي", acousticEnv: "normal" },
          { charId: c3.id, lineAr: `خلي بالك يا ${c1.name}… عندي معلومة خطيرة هتقلب كل الموازين دلوقتي!`, emotion: "متوتر", acousticEnv: "normal" },
        ],
      },
      {
        id: `s${project.seasonNumber || 1}_e${ep}_2`,
        title: `المشهد ٢ (ذروة ح${ep}): المواجهة والتشويق`,
        locationId: loc2?.id || "",
        location: loc2?.nameAr || planItem.location,
        timeOfDay: "ليلاً",
        cameraMove: "dolly_dramatic",
        shotType: ep % 2 === 0 ? "split_phone" : "two_shot",
        vfxMode: "auto_ai",
        weatherVfx: "rain",
        dynamicLight: ep % 2 === 0 ? "police_strobe" : "fire_flicker",
        colorLut: "dark_cinema",
        musicMood: "action_drums",
        sfxCue: ep % 2 === 0 ? "phone_ring" : "heartbeat",
        outfitOverrides: {},
        outfitOverridesEn: {},
        accessoryOverrides: {},
        accessoryOverridesEn: {},
        wardrobeImages: {},
        sceneImage: "",
        stagePos: {},
        dialogue: [
          { charId: c2.id, lineAr: `المفاجأة اللي مستنياك مش هتتوقعها أبدًا… استعد للي جاي!`, emotion: "ماكر", acousticEnv: ep % 2 === 0 ? "phone" : "normal" },
          { charId: c1.id, lineAr: `مهما عملت الحق هيظهر… وموعدنا في الحلقة الجاية!`, emotion: "واثق", acousticEnv: ep % 2 === 0 ? "phone" : "normal" },
        ],
      },
    ];
  }

  /* =========================================================================
   * EGYPTIAN TV THEME SONG LYRICS GENERATOR (أغنية التتر بالمصري!)
   * ========================================================================= */
  function generateThemeSongLyrics(project) {
    const title = project.seriesTitle || "مسلسل كميت";
    const g = String(project.genre || "").toLowerCase();
    if (/كوميد/i.test(g)) {
      return `🎵 تتر مسلسل «${title}» (كوميدي مصري):\nدنيا وبتدور بينا والضحكة مالهاش آخر\nيوم مصيبة ويوم مفاجأة وكل بيت فيه شاطر!\nيا عم سيبها على الله واضحك من قلبك لينا\nفي «${title}» كل يوم حكاية جديدة بتسلّينا!`;
    }
    if (/صعيد/i.test(g)) {
      return `🎵 تتر مسلسل «${title}» (ملحمة صعيدية):\nيا بلد الأصول والهيبة.. يا أرض الشمس والليل\nالدم عمره ما يبقى ميّة.. ولا يموت الحق الأصيل\nراجع يجيب حقه بيده.. وسط الجبل والنيل\nفي «${title}» الحكاية.. نار وملحمة ومواويل!`;
    }
    if (/شعب|حار/i.test(g)) {
      return `🎵 تتر مسلسل «${title}» (دراما حارة شعبية):\nفي الحارة كل باب وراه حكاية وألف سر\nالجدع يبان وقت الشدة والغدر طعمه مُر\nمفيش كبير على الحق.. والشارع شاهد علينا\nفي «${title}» اللي باعنا.. بكرة يدفع التمن لينا!`;
    }
    if (/بوليس|تحقيق|رعب/i.test(g)) {
      return `🎵 تتر مسلسل «${title}» (تشويق وغموض):\nفي عتمة الليل الأسرار بتتكلّم بالهمس\nكل خطوة ليها تمن.. وكل خيط بيكشف أمس\nمفيش جريمة كاملة.. والحقيقة مسيرها تبان\nفي «${title}» العدالة.. بتدق باب كل مكان!`;
    }
    return `🎵 تتر مسلسل «${title}»:\nبين الحلم والواقع.. بين القوة والانكسار\nحكايتنا بتبدأ الليلة.. في ليلة كلها أسرار\nالحق دايمًا راجع.. مهما طال الانتظار\nفي «${title}» الملحمة.. هتفضل لآخر المشوار!`;
  }

  /* =========================================================================
   * REAL 35mm PHOTOREALISTIC EGYPTIAN CAST & LOCATION PACK (ZERO CARTOONS!)
   * Bundled directly inside the site & Android APK for instant offline+online use!
   * ========================================================================= */
  const REAL_CAST_PHOTOS = {
    mansour: "assets/cast/mansour.jpg",
    ghoneim: "assets/cast/ghoneim.jpg",
    nafisa: "assets/cast/nafisa.jpg",
    shika: "assets/cast/shika.jpg",
    officer: "assets/cast/officer.jpg",
    layla: "assets/cast/layla.jpg",
  };

  const REAL_LOCATION_PHOTOS = {
    dawwar: "assets/locations/dawwar_sunset.jpg",
    courtyard: "assets/locations/lantern_courtyard.jpg",
    nile: "assets/locations/nile_sunset.jpg",
    night: "assets/locations/cairo_night.jpg",
  };

  function makeOfflinePortrait(ch = {}, idx = 0) {
    const info = `${ch.name || ""} ${ch.role || ""} ${ch.dialect || ""} ${ch.defaultOutfit || ""}`;
    if (ch.gender === "female") {
      if (/نفيس|شيخ|أم|حاج|كبير|صعيد/i.test(info)) return REAL_CAST_PHOTOS.nafisa;
      return idx % 2 === 0 ? REAL_CAST_PHOTOS.nafisa : REAL_CAST_PHOTOS.layla;
    }
    if (/غنيم|حاج|عمدة|كبير العائلة|شيخ|باشا|زعيم/i.test(info) || Number(ch.age || 0) >= 48) {
      return REAL_CAST_PHOTOS.ghoneim;
    }
    if (/ظابط|ضابط|بوليس|مقدم|رائد|محقق|شرط/i.test(info)) {
      return REAL_CAST_PHOTOS.officer;
    }
    if (/شيكا|مسجل|بلطج|شعب|حار|صايع|خصم|عصاب|دراع/i.test(info)) {
      return REAL_CAST_PHOTOS.shika;
    }
    if (/منصور|بطل|شاب|هواري/i.test(info)) {
      return REAL_CAST_PHOTOS.mansour;
    }
    const malePool = [REAL_CAST_PHOTOS.mansour, REAL_CAST_PHOTOS.ghoneim, REAL_CAST_PHOTOS.shika, REAL_CAST_PHOTOS.officer];
    return malePool[idx % malePool.length];
  }

  function makeOfflineLocation(loc = {}, idx = 0) {
    const info = `${loc.nameAr || ""} ${loc.timeAr || ""} ${loc.moodAr || ""}`;
    if (/ليل|مطر|زقاق|ظلام|بوليس|تحقيق|رعب|حار/i.test(info)) return REAL_LOCATION_PHOTOS.night;
    if (/دوار|صعيد|قنا|بيت|فانوس|قصر/i.test(info)) return idx % 2 === 0 ? REAL_LOCATION_PHOTOS.dawwar : REAL_LOCATION_PHOTOS.courtyard;
    if (/نيل|كورنيش|قاهر|بحر/i.test(info)) return REAL_LOCATION_PHOTOS.nile;
    const pool = [REAL_LOCATION_PHOTOS.dawwar, REAL_LOCATION_PHOTOS.night, REAL_LOCATION_PHOTOS.courtyard, REAL_LOCATION_PHOTOS.nile];
    return pool[idx % pool.length];
  }

  window.KEMET_SEASON = {
    build30EpisodeBible,
    buildEpisodeScenesFromPlan,
    generateThemeSongLyrics,
    makeOfflinePortrait,
    makeOfflineLocation,
  };
})();
