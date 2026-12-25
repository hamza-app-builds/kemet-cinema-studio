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
      ["#1E293B", "#B45309", "#FDE68A"],
      ["#0F172A", "#0F766E", "#99F6E4"],
      ["#31102F", "#9D174D", "#FBCFE8"],
      ["#1E1B4B", "#4338CA", "#C7D2FE"],
    ];
    const [bg1, bg2, acc] = palettes[idx % palettes.length];
    const g = ctx.createRadialGradient(256, 180, 30, 256, 256, 360);
    g.addColorStop(0, bg2); g.addColorStop(1, bg1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);

    // Cinema rim glow
    ctx.strokeStyle = acc; ctx.lineWidth = 5;
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(256, 200, 145, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;

    // Stylized realistic silhouette bust
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.ellipse(256, 470, 185, 165, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#D97706";
    ctx.beginPath(); ctx.ellipse(256, 465, 95, 70, 0, Math.PI, Math.PI * 2); ctx.fill();

    // Head + Skin tone
    ctx.fillStyle = ch.gender === "female" ? "#F1C27D" : "#E0AC69";
    ctx.beginPath(); ctx.ellipse(256, 215, 78, 95, 0, 0, Math.PI * 2); ctx.fill();

    // Hair / Turban / Hijab
    ctx.fillStyle = ch.dialect?.includes("صعيد") && ch.gender === "male" ? "#F8FAFC" : "#111827";
    if (ch.gender === "female") {
      ctx.beginPath(); ctx.ellipse(256, 205, 96, 112, 0, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(256, 140, 82, 46, 0, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Eyes & Eyebrows
    ctx.fillStyle = "#1E293B";
    ctx.beginPath(); ctx.arc(226, 210, 7, 0, Math.PI * 2); ctx.arc(286, 210, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(210, 192, 30, 5); ctx.fillRect(272, 192, 30, 5);

    // Mustache/Beard for male
    if (ch.gender === "male") {
      ctx.fillStyle = "#1F2937";
      ctx.beginPath(); ctx.ellipse(256, 260, 32, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Bottom cinematic title plate
    ctx.fillStyle = "rgba(2,6,23,0.78)"; ctx.fillRect(0, 420, 512, 92);
    ctx.textAlign = "center"; ctx.fillStyle = "#FDE68A";
    ctx.font = "900 28px Cairo, sans-serif"; ctx.fillText(ch.name || "بطل كميت", 256, 462);
    ctx.fillStyle = "#CBD5E1"; ctx.font = "700 18px Cairo, sans-serif";
    ctx.fillText(`${ch.role || ""} · ${ch.voiceId || ""}`, 256, 492);
    return c.toDataURL("image/jpeg", 0.86);
  }

  function makeOfflineLocation(loc, idx = 0) {
    const c = document.createElement("canvas");
    c.width = 896; c.height = 512;
    const ctx = c.getContext("2d");
    const isNight = /ليل|ظلام|مطر|رعب|بوليس/i.test(`${loc.nameAr} ${loc.timeAr}`);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    if (isNight) {
      g.addColorStop(0, "#020617"); g.addColorStop(0.55, "#1E293B"); g.addColorStop(1, "#0F172A");
    } else {
      g.addColorStop(0, "#7C2D12"); g.addColorStop(0.55, "#D97706"); g.addColorStop(1, "#1C1917");
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, 896, 512);

    // Sun / Moon glow
    ctx.fillStyle = isNight ? "rgba(186,230,253,0.85)" : "rgba(254,240,138,0.88)";
    ctx.beginPath(); ctx.arc(isNight ? 720 : 448, isNight ? 110 : 210, isNight ? 42 : 76, 0, Math.PI * 2); ctx.fill();

    // Egyptian Skyline Silhouettes (Minarets, Arches, Palms, Pyramids)
    ctx.fillStyle = "#090D16";
    ctx.fillRect(0, 340, 896, 172);
    for (let x = 30; x < 860; x += 110) {
      const bh = 90 + ((x * 37 + idx * 53) % 130);
      ctx.fillRect(x, 340 - bh, 82, bh);
      // Warm lit windows
      ctx.fillStyle = "rgba(251, 191, 36, 0.7)";
      for (let wy = 340 - bh + 18; wy < 320; wy += 28) {
        ctx.fillRect(x + 16, wy, 14, 14);
        ctx.fillRect(x + 48, wy, 14, 14);
      }
      ctx.fillStyle = "#090D16";
    }
    // Islamic dome & minaret silhouette
    ctx.beginPath(); ctx.arc(448, 250, 62, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(340, 130, 18, 210);
    ctx.fillRect(540, 150, 16, 190);

    ctx.fillStyle = "rgba(2,6,23,0.72)"; ctx.fillRect(24, 24, 460, 64);
    ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, 460, 64);
    ctx.textAlign = "right"; ctx.fillStyle = "#FDE68A"; ctx.font = "900 22px Cairo, sans-serif";
    ctx.fillText(`📍 ${loc.nameAr}`, 468, 55);
    ctx.fillStyle = "#94A3B8"; ctx.font = "700 15px Cairo, sans-serif";
    ctx.fillText(`${loc.timeAr || ""} · ${loc.moodAr || ""}`, 468, 78);
    return c.toDataURL("image/jpeg", 0.85);
  }

  window.KEMET_SEASON = {
    build30EpisodeBible,
    buildEpisodeScenesFromPlan,
    generateThemeSongLyrics,
    makeOfflinePortrait,
    makeOfflineLocation,
  };
})();
