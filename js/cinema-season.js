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
   * INSTANT OFFLINE ILLUSTRATED PORTRAITS & LOCATIONS (FOR STARTER PACKS!)
   * Works 100% offline with zero internet so Starter Packs look rich instantly!
   * ========================================================================= */
  function makeOfflinePortrait(ch, idx = 0) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    const palettes = [
      ["#0F172A", "#92400E", "#F59E0B"],
      ["#091821", "#0F766E", "#2DD4BF"],
      ["#1E102B", "#831843", "#F472B6"],
      ["#111827", "#3730A3", "#818CF8"],
    ];
    const [bg1, bg2, rim] = palettes[idx % palettes.length];
    const bg = ctx.createRadialGradient(256, 175, 20, 256, 256, 360);
    bg.addColorStop(0, bg2); bg.addColorStop(0.65, bg1); bg.addColorStop(1, "#040711");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);

    // Soft Cinema Bokeh Lights in Background
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(253, 230, 138, ${0.06 + (i % 3) * 0.04})`;
      ctx.beginPath();
      ctx.arc(60 + ((i * 79 + idx * 41) % 400), 60 + ((i * 53) % 240), 18 + (i % 4) * 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cinema Rim-Light Halo behind head & shoulders
    const halo = ctx.createRadialGradient(256, 210, 60, 256, 210, 180);
    halo.addColorStop(0, `${rim}55`); halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo; ctx.fillRect(0, 0, 512, 512);

    const isFemale = ch.gender === "female";
    const isSaidi = /صعيد/i.test(`${ch.dialect || ""} ${ch.defaultOutfit || ""}`);
    const skin = isFemale ? "#E8B98A" : "#D69E6B";
    const skinShadow = isFemale ? "#C68B59" : "#A96F41";

    // Shoulders & Wardrobe Jacket/Galabeya
    const coatGrad = ctx.createLinearGradient(120, 310, 390, 512);
    coatGrad.addColorStop(0, isSaidi ? "#1F2937" : "#1E293B");
    coatGrad.addColorStop(1, "#090D16");
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(64, 512);
    ctx.quadraticCurveTo(96, 350, 256, 336);
    ctx.quadraticCurveTo(416, 350, 448, 512);
    ctx.closePath();
    ctx.fill();

    // Scarf / Collar / Suit Lapel Accent
    ctx.fillStyle = isSaidi ? "#B45309" : isFemale ? "#9D174D" : "#0F766E";
    ctx.beginPath();
    ctx.moveTo(205, 342); ctx.lineTo(256, 445); ctx.lineTo(307, 342);
    ctx.closePath(); ctx.fill();

    // Neck with soft shadow
    ctx.fillStyle = skinShadow;
    ctx.fillRect(228, 282, 56, 68);

    // Back Hair / Hijab Drape (Drawn BEHIND face so it never covers the face!)
    if (isFemale) {
      ctx.fillStyle = isSaidi ? "#111827" : "#1F1426";
      ctx.beginPath();
      ctx.ellipse(256, 224, 102, 122, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(156, 240); ctx.quadraticCurveTo(150, 370, 210, 405);
      ctx.lineTo(302, 405); ctx.quadraticCurveTo(362, 370, 356, 240);
      ctx.closePath(); ctx.fill();
    }

    // Face with 3D directional lighting gradient
    const faceG = ctx.createLinearGradient(185, 140, 330, 290);
    faceG.addColorStop(0, skin);
    faceG.addColorStop(1, skinShadow);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.ellipse(256, 212, 72, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top Hair or Upper Egyptian Turban (Male)
    if (!isFemale) {
      if (isSaidi) {
        ctx.fillStyle = "#F1F5F9";
        ctx.beginPath(); ctx.ellipse(256, 126, 86, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#CBD5E1"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(256, 134, 72, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.ellipse(256, 142, 74, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
      }
    } else {
      // Soft Hijab/Hair Frame Arc on forehead
      ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(256, 200, 76, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }

    // Expressive Eyes + Catchlights
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.ellipse(228, 206, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(284, 206, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1E1B18";
    ctx.beginPath(); ctx.arc(228, 206, 5.5, 0, Math.PI * 2); ctx.arc(284, 206, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(230, 204, 1.8, 0, Math.PI * 2); ctx.arc(286, 204, 1.8, 0, Math.PI * 2); ctx.fill();

    // Eyebrows
    ctx.strokeStyle = "#1F1712"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(212, 189); ctx.quadraticCurveTo(228, 183, 243, 190); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(269, 190); ctx.quadraticCurveTo(284, 183, 300, 189); ctx.stroke();

    // Subtle Nose & Mouth
    ctx.strokeStyle = skinShadow; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(256, 208); ctx.lineTo(252, 236); ctx.lineTo(260, 238); ctx.stroke();
    ctx.strokeStyle = isFemale ? "#9F1239" : "#7C2D12"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(238, 260); ctx.quadraticCurveTo(256, 267, 274, 260); ctx.stroke();

    // Mustache/Beard Trim for Male
    if (!isFemale) {
      ctx.fillStyle = "rgba(17, 24, 39, 0.85)";
      ctx.beginPath(); ctx.ellipse(256, 250, 24, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(17, 24, 39, 0.55)"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(256, 230, 62, 0.35, Math.PI - 0.35); ctx.stroke();
    }

    // Subtle cinematic vignette (NO baked text so canvas subtitles stay crystal clean!)
    const vig = ctx.createRadialGradient(256, 256, 150, 256, 256, 350);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(2,6,23,0.68)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, 512, 512);
    return c.toDataURL("image/jpeg", 0.88);
  }

  function makeOfflineLocation(loc, idx = 0) {
    const c = document.createElement("canvas");
    c.width = 896; c.height = 512;
    const ctx = c.getContext("2d");
    const isNight = /ليل|ظلام|مطر|رعب|بوليس/i.test(`${loc.nameAr} ${loc.timeAr}`);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    if (isNight) {
      g.addColorStop(0, "#020617"); g.addColorStop(0.5, "#1E293B"); g.addColorStop(1, "#0B1120");
    } else {
      g.addColorStop(0, "#431407"); g.addColorStop(0.45, "#C2410C"); g.addColorStop(0.75, "#F59E0B"); g.addColorStop(1, "#1C1917");
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, 896, 512);

    // Atmospheric Sun/Moon + Volumetric Light Rays
    const lx = isNight ? 700 : 448;
    const ly = isNight ? 115 : 225;
    const glow = ctx.createRadialGradient(lx, ly, 14, lx, ly, 240);
    glow.addColorStop(0, isNight ? "rgba(186,230,253,0.9)" : "rgba(254,243,199,0.95)");
    glow.addColorStop(0.3, isNight ? "rgba(56,189,248,0.22)" : "rgba(245,158,11,0.35)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 896, 512);

    // Distant Desert Hills / Nile Horizon
    ctx.fillStyle = isNight ? "#0F172A" : "#291810";
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.quadraticCurveTo(220, 290, 460, 345);
    ctx.quadraticCurveTo(700, 285, 896, 355);
    ctx.lineTo(896, 512); ctx.lineTo(0, 512); ctx.closePath(); ctx.fill();

    // Iconic Egyptian Architectural Skyline (Minarets, Domes, Arches, Warm Windows)
    ctx.fillStyle = "#070B14";
    ctx.fillRect(0, 355, 896, 157);
    for (let x = 24; x < 860; x += 108) {
      const bh = 85 + ((x * 37 + idx * 53) % 135);
      ctx.fillRect(x, 355 - bh, 84, bh);
      ctx.fillStyle = isNight ? "rgba(251, 191, 36, 0.78)" : "rgba(254, 240, 138, 0.55)";
      for (let wy = 355 - bh + 18; wy < 335; wy += 28) {
        ctx.fillRect(x + 16, wy, 14, 14);
        ctx.fillRect(x + 50, wy, 14, 14);
      }
      ctx.fillStyle = "#070B14";
    }
    ctx.beginPath(); ctx.arc(448, 265, 62, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(342, 138, 16, 220);
    ctx.fillRect(540, 158, 14, 200);

    // Shimmering Water / Wet Pavement Reflections at Bottom
    ctx.fillStyle = isNight ? "rgba(56, 189, 248, 0.14)" : "rgba(251, 191, 36, 0.22)";
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(140 + ((i * 63) % 620), 382 + i * 7, 45 + (i % 4) * 35, 3);
    }

    // Pure Cinematic Scenery (NO baked text overlays so watermark & actor inset NEVER collide!)
    return c.toDataURL("image/jpeg", 0.88);
  }

  window.KEMET_SEASON = {
    build30EpisodeBible,
    buildEpisodeScenesFromPlan,
    generateThemeSongLyrics,
    makeOfflinePortrait,
    makeOfflineLocation,
  };
})();
