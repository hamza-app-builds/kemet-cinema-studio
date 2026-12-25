/* =========================================================================
 * 🖼️ محرك إنتاج الفيديو بالصور فقط — Photo-to-Cinema Pro v5.0
 *    js/cinema-photo-studio.js (KEMET Cinema AI v5.0 ULTIMATE STUDIO)
 * - 10 One-Click Cinema Direction Modes (Documentary, Ramadan Drama, Promo, Horror, Epic...)
 * - 24 Expressive Egyptian Narrators (12 Male + 12 Female) + 6 Emotion Engines
 * - 20 Curated Arabic & Advertising Fonts (Google Fonts auto-loader!)
 * - 7 Voice-Synced Kinetic Arabic Text Animations (Karaoke, Typewriter, Promo Pop, News...)
 * - 8 Cinema Camera Motions (Ken Burns, Pan, Shake, Beat-Sync Pulse...) + 12 VFX + 7 Transitions
 * - Live Voice-Reactive Audio Visualizer + Professional Custom Watermark (File / URL / Text)
 * - Smart Auto-Split Script-to-Photos + Full MP4/WebM Export!
 * ========================================================================= */
(function () {
  "use strict";

  const ARABIC_FONTS = [
    // خطوط إعلانية وعريضة
    { id: "Cairo", label: "القاهرة العريض (Cairo) — إعلاني ودرامي", cat: "إعلاني" },
    { id: "Changa", label: "تشانجا (Changa) — عناوين ريلز وإعلانات", cat: "إعلاني" },
    { id: "Lalezar", label: "لاليزار (Lalezar) — بوستر سينمائي ضخم", cat: "إعلاني" },
    { id: "Tajawal", label: "تجوال (Tajawal) — عصري إعلاني ناعم", cat: "إعلاني" },
    { id: "Rubik", label: "روبيك (Rubik) — تيك توك ويوتيوب حديث", cat: "إعلاني" },
    { id: "Lemonada", label: "ليمونادة (Lemonada) — شبابي مرح وإعلاني", cat: "إعلاني" },
    { id: "Marhey", label: "مرح (Marhey) — كوميدي وحيوي", cat: "إعلاني" },
    { id: "Baloo Bhaijaan 2", label: "بالو (Baloo Bhaijaan 2) — بارز ومستدير", cat: "إعلاني" },
    // خطوط تراثية ودرامية وخط عربي أصيل
    { id: "Amiri", label: "الأميري (Amiri) — نسخ تراثي وفخم", cat: "تراثي" },
    { id: "Reem Kufi", label: "ريم كوفي (Reem Kufi) — كوفي هندسي فخم", cat: "تراثي" },
    { id: "Aref Ruqaa", label: "عارف رقعة (Aref Ruqaa) — خط الرقعة اليدوي", cat: "تراثي" },
    { id: "Rakkas", label: "رقاص (Rakkas) — خط فني درامي فريد", cat: "تراثي" },
    { id: "Mirza", label: "ميرزا (Mirza) — تاريخي وملحمي", cat: "تراثي" },
    { id: "Lateef", label: "لطيف (Lateef) — أدبي وشاعري هادئ", cat: "تراثي" },
    { id: "Scheherazade New", label: "شهرزاد (Scheherazade) — حكاوي وأساطير", cat: "تراثي" },
    // خطوط مودرن وشرح ووثائقيات
    { id: "Alexandria", label: "الإسكندرية (Alexandria) — وثائقي فخم", cat: "مودرن" },
    { id: "IBM Plex Sans Arabic", label: "IBM Arabic — تقارير وأخبار احترافية", cat: "مودرن" },
    { id: "Readex Pro", label: "ريدكس (Readex Pro) — واضح جدًا للشرح", cat: "مودرن" },
    { id: "Almarai", label: "المراعي (Almarai) — سلس ومريح للعين", cat: "مودرن" },
    { id: "Noto Kufi Arabic", label: "نوتو كوفي (Noto Kufi) — إخباري حاد", cat: "مودرن" },
  ];

  const NARRATORS = [
    // 12 راوي مصري رجالي
    { id: "N_M01", name: "🎙️ راوي وثائقي فخم (صوت عميق)", gender: "male", voiceId: "M16", egyptianVoice: "shakir", sample: "في قلب مصر… كل صورة وراها حكاية تستاهل تتسمع!" },
    { id: "N_M02", name: "🔥 حكواتي شعبي مصري درامي", gender: "male", voiceId: "M01", egyptianVoice: "alley_teacher", sample: "اسمع بقى الحكاية دي من أولها… عشان اللي جاي هيفاجئك!" },
    { id: "N_M03", name: "🏜️ راوي صعيدي أصيل وهيبة", gender: "male", voiceId: "M02", egyptianVoice: "saidi_narrator", sample: "يا ولدي… التاريخ ما بينساش أبدًا، والكلمة ليها تمنها!" },
    { id: "N_M04", name: "⚡ مذيع إعلانات وبرومو حماسي", gender: "male", voiceId: "M08", egyptianVoice: "news_anchor", sample: "استعد لأقوى تجربة… عرض حصري مش هيتكرر تاني!" },
    { id: "N_M05", name: "👻 راوي رعب وغموض وتحقيقات", gender: "male", voiceId: "M15", egyptianVoice: "horror_narrator", sample: "الساعة كانت تلاتة الفجر… والباب اتفتح لوحده من غير صوت!" },
    { id: "N_M06", name: "📰 مذيع نشرة أخبار وتقارير عاجلة", gender: "male", voiceId: "M05", egyptianVoice: "news_anchor", sample: "تطورات عاجلة ومتسارعة نرصدها لكم الآن بالصوت والصورة." },
    { id: "N_M07", name: "😂 شاب مصري كوميدي وساخر", gender: "male", voiceId: "M07", egyptianVoice: "comic", sample: "تخيّل تصحى الصبح تلاقي الدنيا كلها مقلوبة بالشكل ده!" },
    { id: "N_M08", name: "👑 راوي تاريخي فرعوني ملحمي", gender: "male", voiceId: "M19", egyptianVoice: "old_storyteller", sample: "منذ آلاف السنين، شيّد أجدادنا معجزة حيّرت العالم كله!" },
    { id: "N_M09", name: "💔 صوت إنساني دافئ وحنين", gender: "male", voiceId: "M09", egyptianVoice: "shakir", sample: "أحيانًا لحظة واحدة بسيطة بتغيّر مصير إنسان للأبد…" },
    { id: "N_M10", name: "🏙️ شاب قاهري ستوري وتيك توك", gender: "male", voiceId: "M03", egyptianVoice: "comic", sample: "لو عاوز تعرف السر الحقيقي ورا الموضوع ده، كمل الفيديو للآخر!" },
    { id: "N_M11", name: "🕌 راوي روحاني هادئ ومؤثر", gender: "male", voiceId: "M18", egyptianVoice: "old_storyteller", sample: "وتبقى الحكمة نورًا يهدي القلوب في أصعب اللحظات." },
    { id: "N_M12", name: "🚔 محقق جنائي حازم", gender: "male", voiceId: "M06", egyptianVoice: "villain", sample: "الدليل الوحيد كان قدام عيون الكل… بس محدش أخد باله منه!" },
    // 12 راوية مصرية نسائية
    { id: "N_F01", name: "✨ راوية وثائقية دافئة ومثقفة", gender: "female", voiceId: "F01", egyptianVoice: "salma", sample: "رحلة بصرية ساحرة بتكشف تفاصيل عمرك ما شفتها قبل كده." },
    { id: "N_F02", name: "💔 صوت نسائي عاطفي مؤثر جدًا", gender: "female", voiceId: "F09", egyptianVoice: "romantic", sample: "وفي وسط كل الزحمة دي… كانت لسه بتحلم ببداية جديدة." },
    { id: "N_F03", name: "⚡ مذيعة إعلانات سوشيال وريلز", gender: "female", voiceId: "F06", egyptianVoice: "alex_girl", sample: "أخيرًا وصلت التجربة اللي الكل كان مستنيها — شوف التفاصيل!" },
    { id: "N_F04", name: "🔥 راوية دراما رمضان قوية", gender: "female", voiceId: "F02", egyptianVoice: "egyptian_mother", sample: "الحقيقة ما بتستخباش للأبد… والنهارده كل الأقنعة هتقع!" },
    { id: "N_F05", name: "👵 حكايات جدّة وحنّية صعيدية", gender: "female", voiceId: "F03", egyptianVoice: "egyptian_mother", sample: "تعالى يا ضنايا أحكيلك حكاية من أيام زمان والبركة." },
    { id: "N_F06", name: "👻 راوية غموض وتشويق هامس", gender: "female", voiceId: "F15", egyptianVoice: "horror_narrator", sample: "كلهم قالوا إنها مجرد أسطورة… لحد الليلة اللي سمعوا فيها الصوت!" },
    { id: "N_F07", name: "📰 مذيعة تقارير وتحقيقات", gender: "female", voiceId: "F10", egyptianVoice: "salma", sample: "في تقريرنا النهارده، بنكشف بالأرقام والصور القصة الكاملة." },
    { id: "N_F08", name: "😂 بنت مصرية مرحة لريلز كوميدي", gender: "female", voiceId: "F07", egyptianVoice: "alex_girl", sample: "بصراحة بقى… الموقف ده حصل معانا كلنا ومحدش يقدر ينكر!" },
    { id: "N_F09", name: "🌸 صوت شاعري هادئ للخواطر", gender: "female", voiceId: "F12", egyptianVoice: "romantic", sample: "في بعض الذكريات بتفضل عايشة جوانا زي النور اللي ما بينطفيش." },
    { id: "N_F10", name: "🎓 صوت تعليمي واضح للشرح", gender: "female", voiceId: "F14", egyptianVoice: "salma", sample: "في تلات خطوات بسيطة جدًا، هتفهم الموضوع كامل من غير تعقيد." },
    { id: "N_F11", name: "👑 راوية قصص تاريخية وملكات", gender: "female", voiceId: "F18", egyptianVoice: "salma", sample: "كانت ملكة استثنائية صنعت مجدًا حفر اسمه على جدران المعابد." },
    { id: "N_F12", name: "💪 ست مصرية جدعة وحماسية", gender: "female", voiceId: "F04", egyptianVoice: "egyptian_mother", sample: "ما تستسلمش أبدًا… خطوة واحدة صح كفيلة تغيّر حياتك كلها!" },
  ];

  const EMOTIONS = [
    { id: "dramatic", label: "🎭 درامي متفاعل", acoustic: "normal", rateMul: 0.98 },
    { id: "excited", label: "🔥 حماسي ومشتعل", acoustic: "normal", rateMul: 1.12 },
    { id: "sad", label: "💔 عاطفي ومؤثر", acoustic: "hall", rateMul: 0.86 },
    { id: "mystery", label: "👻 غامض ومشوّق", acoustic: "flashback", rateMul: 0.88 },
    { id: "whisper", label: "🤫 همس وسرّي", acoustic: "whisper", rateMul: 0.90 },
    { id: "promo", label: "📢 إعلاني سريع", acoustic: "normal", rateMul: 1.16 },
  ];

  const CINEMA_MODES = [
    { id: "documentary", name: "🏛️ وثائقي سينمائي (NatGeo)", lut: "saidi_warm", vfx: "dust_motes", light: "golden_sunset", music: "saidi_oud", camera: "zoom_in", trans: "crossfade", font: "Alexandria", anim: "cinema_fade", narrator: "N_M01", sfx: "dramatic_boom" },
    { id: "ramadan_drama", name: "🔥 حكاوي ودراما رمضان", lut: "saidi_warm", vfx: "fire_sparks", light: "fire_flicker", music: "drama_tense", camera: "dolly_punch", trans: "fade_black", font: "Cairo", anim: "karaoke", narrator: "N_M02", sfx: "dramatic_boom" },
    { id: "promo_reels", name: "⚡ إعلان / ريلز سريع (TikTok)", lut: "teal_orange", vfx: "lens_flare", light: "neon_pulse", music: "shaabi_beat", camera: "pulse", trans: "zoom_punch", font: "Lalezar", anim: "promo_pop", narrator: "N_M04", sfx: "dramatic_boom" },
    { id: "horror_mystery", name: "👻 رعب وغموض وتحقيقات", lut: "dark_cinema", vfx: "storm_lightning", light: "lightning_flash", music: "horror_drone", camera: "shake", trans: "flash_white", font: "Reem Kufi", anim: "typewriter", narrator: "N_M05", sfx: "thunder_clap" },
    { id: "epic_pharaoh", name: "👑 تاريخي فرعوني ملحمي", lut: "saidi_warm", vfx: "sandstorm", light: "golden_sunset", music: "action_drums", camera: "pan_right", trans: "fade_black", font: "Amiri", anim: "epic_center", narrator: "N_M08", sfx: "wind_desert" },
    { id: "emotional_story", name: "💔 قصص إنسانية ومؤثرة", lut: "vintage_90s", vfx: "fog_smoke", light: "golden_sunset", music: "sad_ney", camera: "zoom_out", trans: "crossfade", font: "Aref Ruqaa", anim: "cinema_fade", narrator: "N_F02", sfx: "heartbeat" },
    { id: "news_breaking", name: "📰 تقرير إخباري / ترند عاجل", lut: "noir_bw", vfx: "film_grain", light: "police_strobe", music: "drama_tense", camera: "pan_left", trans: "wipe_right", font: "IBM Plex Sans Arabic", anim: "news_ticker", narrator: "N_M06", sfx: "phone_ring" },
    { id: "spiritual_calm", name: "🕌 روحاني وقصص هادئة", lut: "saidi_warm", vfx: "dust_motes", light: "golden_sunset", music: "romance_strings", camera: "tilt_rise", trans: "crossfade", font: "Scheherazade New", anim: "netflix_clean", narrator: "N_M11", sfx: "none" },
    { id: "comedy_fun", name: "😂 كوميدي ومقالب سريعة", lut: "teal_orange", vfx: "none", light: "none", music: "comedy_playful", camera: "pulse", trans: "zoom_punch", font: "Marhey", anim: "promo_pop", narrator: "N_M07", sfx: "door_slam" },
    { id: "poetic_neon", name: "🌆 كليب شاعري / ستوري ليلي", lut: "cyber_neon", vfx: "rain", light: "neon_pulse", music: "romance_strings", camera: "zoom_in", trans: "crossfade", font: "Rakkas", anim: "karaoke", narrator: "N_F09", sfx: "none" },
  ];

  const CAMERA_MOVES = [
    { id: "zoom_in", name: "🎥 زوم سينمائي للداخل (Ken Burns)" },
    { id: "zoom_out", name: "🔭 كشف تدريجي للخارج (Zoom Out)" },
    { id: "pan_left", name: "⬅️ حركة كاميرا يمين لليسار" },
    { id: "pan_right", name: "➡️ حركة كاميرا يسار لليمين" },
    { id: "dolly_punch", name: "💥 زوم درامي مفاجئ (Dolly Punch)" },
    { id: "shake", name: "📹 كاميرا محمولة متوترة (Handheld)" },
    { id: "tilt_rise", name: "⬆️ صعود سينمائي (Tilt Rise)" },
    { id: "pulse", name: "🎵 نبض متفاعل مع صوت الراوي!" },
  ];

  const TEXT_ANIMS = [
    { id: "karaoke", name: "✨ كاريوكي متزامن كلمة بكلمة (TikTok)" },
    { id: "typewriter", name: "⌨️ كتابة آلة كاتبة مع الصوت" },
    { id: "cinema_fade", name: "🎬 ظهور سينمائي فخم + خط ذهبي" },
    { id: "promo_pop", name: "💥 دخول إعلاني ضخم (Promo Pop)" },
    { id: "news_ticker", name: "📰 شريط أخبار وتقارير (Lower-Third)" },
    { id: "epic_center", name: "🏛️ عنوان ملحمي في منتصف الشاشة" },
    { id: "netflix_clean", name: "🎯 ترجمة سينمائية نظيفة" },
  ];

  const TRANSITIONS = [
    { id: "crossfade", name: "🌊 مزج سينمائي ناعم (Crossfade)" },
    { id: "fade_black", name: "🎬 تلاشي أسود درامي (Fade Black)" },
    { id: "flash_white", name: "⚡ فلاش أبيض سريع (Flash Cut)" },
    { id: "zoom_punch", name: "💥 زوم انتقال إعلاني (Zoom Punch)" },
    { id: "wipe_right", name: "➡️ مسح سينمائي جانبي (Wipe)" },
    { id: "hard_cut", name: "✂️ قطع فوري (Hard Cut)" },
  ];

  let fontsLoaded = false;
  function ensureArabicFontsLoaded() {
    if (fontsLoaded || typeof document === "undefined") return;
    fontsLoaded = true;
    const families = ARABIC_FONTS.map((f) => `family=${encodeURIComponent(f.id)}:wght@400;700;800;900`).join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    document.head.appendChild(link);
  }

  function defaultPhotoProject() {
    return {
      title: "حكاية مصرية بالصور والصوت",
      aspectRatio: "16:9",
      mode: "documentary",
      narratorId: "N_M01",
      narrator2Id: "N_F01",
      dualNarratorMode: false,
      musicMood: "saidi_oud",
      ambienceId: "none",
      ambienceVol: 0.42,
      transition: "crossfade",
      fontFamily: "Cairo",
      textAnim: "karaoke",
      textColor: "#FFFFFF",
      accentColor: "#F59E0B",
      strokeColor: "#020617",
      textPos: "bottom", // top | middle | bottom
      fontSizeMul: 1.0,
      showVisualizer: true,
      showLetterbox: true,
      showIntro: true,
      showOutro: true,
      channelName: "قناة كميت للسينما والحكايات",
      outroCta: "اشترك في القناة وفعل الجرس 🔔 · لايك وشير!",
      outroSpoken: "لو عجبتك الحكاية ما تنساش اللايك والاشتراك في القناة وتفعيل الجرس عشان يوصلك كل جديد!",
      slides: [
        {
          id: "ps1",
          img: "assets/cast/mansour.jpg",
          headline: "العودة بعد عشر سنين",
          narration: "بعد سنين طويلة من الغياب… رجع منصور عشان يواجه الحقيقة اللي الكل حاول يدفنها!",
          emotion: "dramatic",
          camera: "zoom_in",
          vfx: "dust_motes",
          light: "golden_sunset",
          sfx: "dramatic_boom",
          lut: "saidi_warm",
        },
        {
          id: "ps2",
          img: "assets/cast/ghoneim.jpg",
          headline: "سر الدوار الكبير",
          narration: "لكن الحاج غنيم كان مستنيه… وعارف كويس إن الليلة دي مش هتعدي على خير أبدًا!",
          emotion: "mystery",
          camera: "pan_left",
          vfx: "fire_sparks",
          light: "fire_flicker",
          sfx: "heartbeat",
          lut: "saidi_warm",
        },
        {
          id: "ps3",
          img: "assets/cast/nafisa.jpg",
          headline: "شهادة الحق",
          narration: "الشيخة نفيسة قررت تتكلم أخيرًا… وتكشف السر اللي هيقلب موازين البلد كلها!",
          emotion: "excited",
          camera: "pulse",
          vfx: "lens_flare",
          light: "golden_sunset",
          sfx: "thunder_clap",
          lut: "teal_orange",
        },
      ],
    };
  }

  const PHOTO_KEY = "kemet_photo_cinema_v5";
  function loadPhotoProject() {
    try {
      const raw = JSON.parse(localStorage.getItem(PHOTO_KEY) || "null");
      if (raw && Array.isArray(raw.slides) && raw.slides.length) {
        return { ...defaultPhotoProject(), ...raw };
      }
    } catch (_) {}
    return defaultPhotoProject();
  }

  function savePhotoProject(p) {
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(p)); } catch (_) {}
  }

  function detectEmotionFromText(line) {
    const t = String(line || "");
    const isNight = /بالليل|ليل|ليلاً|ظلام|عتمة|فجر|جوه البيت|صوت غريب/i.test(t);
    const hasDoor = /باب|خشب|خبط|طرق/i.test(t);
    const hasWind = /رياح|هوا/i.test(t);
    const hasRain = /مطر|ممطر/i.test(t);
    const sfx = hasDoor ? "door_slam" : hasWind ? "wind_desert" : /رعد|برق/i.test(t) ? "thunder_clap" : /صوت غريب|رعب|خوف|ظلام/i.test(t) ? "heartbeat" : "dramatic_boom";
    const vfx = hasRain ? "rain" : (hasWind || isNight) ? "fog_smoke" : /نار|شرار/i.test(t) ? "fire_sparks" : "dust_motes";
    if (/رعب|ظلام|خوف|شبح|صوت غريب|غامض|فجأة/i.test(t)) return { emotion: "mystery", sfx, vfx, isNight: true };
    if (/مفاجأة|انفجار|عرض|حصري|أقوى|بسرعة|نار|مستحيل|حماس/i.test(t)) return { emotion: "excited", sfx, vfx, isNight };
    if (/حزن|حزينة|دموع|فراق|وداع|وحيد|ذكرى|ألم|غاب|أمه|والدته/i.test(t)) return { emotion: "sad", sfx, vfx, isNight };
    if (/همس|سري|خبي|اوعى حد|اسمعني بهدوء/i.test(t)) return { emotion: "whisper", sfx, vfx, isNight };
    return { emotion: "dramatic", sfx, vfx, isNight };
  }

  function pickSemanticPhotoForSlide(line, globalNight, userCustomImgs, idx) {
    if (userCustomImgs.length) return userCustomImgs[idx % userCustomImgs.length];
    const t = String(line || "");
    if (/أمه|والدته|الأم|مامته|ست|سيدة|عجوز|نفيس/i.test(t)) return "assets/cast/nafisa.jpg";
    if (/أخت|بنت|فتاة|ليلى|سارة|مريم|زوجت/i.test(t)) return "assets/cast/layla.jpg";
    if (/ضابط|ظابط|شرط|محقق|بوليس/i.test(t)) return "assets/cast/officer.jpg";
    if (/أبوه|والده|عمد|حاج|شيخ|كبير/i.test(t)) return "assets/cast/ghoneim.jpg";
    if (/صوت غريب|جوه البيت|باب|خشب|ظلام|بالليل|ليل|فجر|زقاق/i.test(t)) return "assets/locations/cairo_night.jpg";
    if (/حسن|شاب|بطل|راجع|منصور|رجل/i.test(t)) return globalNight ? "assets/cast/shika.jpg" : "assets/cast/mansour.jpg";
    if (/قنا|قرية|دوار|صعيد/i.test(t)) return globalNight ? "assets/locations/cairo_night.jpg" : "assets/locations/dawwar_sunset.jpg";
    return globalNight ? "assets/locations/cairo_night.jpg" : "assets/cast/mansour.jpg";
  }

  function autoSplitScriptToSlides(photoProj, rawText) {
    const full = String(rawText || "").trim();
    const lines = full
      .split(/[\n.!؟،]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 3);
    if (!lines.length) return photoProj;

    const globalNight = /بالليل|ليل|ليلاً|ظلام|فجر|عتمة/i.test(full);
    if (/حزين|حزينة|دموع|فراق/i.test(full)) photoProj.musicMood = "sad_ney";
    else if (/رعب|صوت غريب|غامض/i.test(full)) photoProj.musicMood = "horror_drone";
    if (/رياح|هوا/i.test(full)) photoProj.ambienceId = "desert_wind";
    else if (/مطر/i.test(full)) photoProj.ambienceId = "rain_night";

    // Preserve user-uploaded photos (data:image/...) if present; otherwise pick semantically faithful 35mm photos!
    const userCustomImgs = (photoProj.slides || []).map((s) => s.img).filter((src) => /^data:image\//i.test(String(src || "")));
    const cams = ["zoom_in", "pan_left", "zoom_out", "pulse", "pan_right", "dolly_punch"];

    photoProj.slides = lines.slice(0, 24).map((line, i) => {
      const parts = line.split("|");
      const hasPipe = parts.length >= 2;
      const narration = hasPipe ? parts.slice(1).join(" ").trim() : line;
      const cleanHead = hasPipe ? parts[0].trim() : narration.replace(/^و?(خطاف|مشهد\s*\d+)\s*:?\s*/i, "").trim();
      const headline = cleanHead.length <= 44 ? cleanHead : `${cleanHead.split(/\s+/).slice(0, 7).join(" ")}`;
      const det = detectEmotionFromText(narration);
      const isDark = det.isNight || globalNight;
      return {
        id: `ps_${Date.now()}_${i}`,
        img: pickSemanticPhotoForSlide(narration, globalNight, userCustomImgs, i),
        headline,
        narration,
        emotion: det.emotion,
        camera: cams[i % cams.length],
        vfx: det.vfx,
        light: isDark ? "lightning_flash" : "golden_sunset",
        sfx: det.sfx,
        lut: isDark ? "dark_cinema" : (det.emotion === "sad" ? "vintage_90s" : "saidi_warm"),
      };
    });
    savePhotoProject(photoProj);
    window.KEMET_ACCOUNTS?.recordQuotaUse?.("local_studio", 1);
    return photoProj;
  }

  /* ---------- Image Cache & Watermark Renderer (Reusable everywhere!) ---------- */
  const imgMap = new Map();
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (imgMap.has(src)) return Promise.resolve(imgMap.get(src));
    return new Promise((resolve) => {
      const im = new Image();
      if (/^https?:\/\//i.test(src)) im.crossOrigin = "anonymous";
      im.onload = () => { imgMap.set(src, im); resolve(im); };
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  function drawWatermark(ctx, wm, wmImg, w, h, tick = 0) {
    if (!wm || !wm.enabled) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, Math.min(1, Number(wm.opacity ?? 0.78)));
    const padX = Math.round(w * 0.03);
    const padY = Math.round(h * 0.08);
    const scale = Math.max(0.08, Math.min(0.38, Number(wm.scale ?? 0.16)));

    let drawW = Math.round(w * scale);
    let drawH = Math.round(drawW * 0.5);
    if (wm.mode !== "text" && wmImg && wmImg.width && wmImg.height) {
      const ratio = wmImg.width / wmImg.height;
      drawH = Math.round(drawW / ratio);
    }

    let x = padX;
    let y = padY;
    if (wm.pos === "top_right") { x = w - drawW - padX; y = padY; }
    else if (wm.pos === "bottom_left") { x = padX; y = h - drawH - padY; }
    else if (wm.pos === "bottom_right") { x = w - drawW - padX; y = h - drawH - padY; }
    else if (wm.pos === "center") { x = (w - drawW) / 2; y = (h - drawH) / 2; }
    else if (wm.pos === "floating") {
      x = w * 0.12 + ((Math.sin(tick * 0.015) + 1) / 2) * (w * 0.76 - drawW);
      y = h * 0.12 + ((Math.cos(tick * 0.011) + 1) / 2) * (h * 0.72 - drawH);
    }

    if (wm.mode !== "text" && wmImg) {
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 10;
      ctx.drawImage(wmImg, x, y, drawW, drawH);
    } else if (wm.text) {
      const fs = Math.max(14, Math.round(h * (scale * 0.28)));
      ctx.font = `900 ${fs}px Cairo, sans-serif`;
      ctx.textAlign = wm.pos.includes("right") ? "right" : wm.pos === "center" ? "center" : "left";
      const tx = wm.pos.includes("right") ? w - padX : wm.pos === "center" ? w / 2 : x;
      const ty = y + fs;
      ctx.strokeStyle = "rgba(2, 6, 23, 0.85)";
      ctx.lineWidth = 4;
      ctx.strokeText(wm.text, tx, ty);
      ctx.fillStyle = "#FDE68A";
      ctx.fillText(wm.text, tx, ty);
    }
    ctx.restore();
  }

  /* ---------- Kinetic Arabic Text Engine (20 Fonts + 7 Voice-Synced Animations!) ---------- */
  function wrapArabic(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const wd of words) {
      const test = cur ? `${cur} ${wd}` : wd;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = wd; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }

  function drawKineticArabicText(ctx, proj, slide, w, h, elapsedSec, estDurSec, energy) {
    const text = String(slide.narration || "").trim();
    const headline = String(slide.headline || "").trim();
    if (!text && !headline) return;

    const font = proj.fontFamily || "Cairo";
    const mul = Number(proj.fontSizeMul || 1.0);
    const anim = proj.textAnim || "karaoke";
    const textColor = proj.textColor || "#FFFFFF";
    const accent = proj.accentColor || "#F59E0B";
    const stroke = proj.strokeColor || "#020617";
    const progress = Math.max(0, Math.min(1, elapsedSec / Math.max(1.5, estDurSec)));

    const baseY = proj.textPos === "top" ? h * 0.22 : proj.textPos === "middle" ? h * 0.52 : h * 0.78;

    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "center";

    // Headline pill if present — auto-wraps & auto-fits (ZERO clipping!)
    if (headline && anim !== "epic_center" && anim !== "news_ticker") {
      let hSize = Math.round(h * 0.038 * mul);
      ctx.font = `900 ${hSize}px "${font}", Cairo, sans-serif`;
      let hLines = wrapArabic(ctx, headline, w * 0.80);
      if (hLines.length > 2) {
        hSize = Math.round(h * 0.031 * mul);
        ctx.font = `900 ${hSize}px "${font}", Cairo, sans-serif`;
        hLines = wrapArabic(ctx, headline, w * 0.84);
      }
      const maxLw = Math.max(...hLines.map((ln) => ctx.measureText(ln).width), 80);
      const hw = Math.min(w * 0.90, maxLw + 36);
      const lineH = Math.round(hSize * 1.28);
      const boxH = hLines.length * lineH + 14;
      const topY = proj.textPos === "top" ? h * 0.075 : h * 0.085;
      const enter = Math.min(1, elapsedSec / 0.35);
      ctx.globalAlpha = enter;
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect((w - hw) / 2, topY, hw, boxH);
      ctx.fillStyle = accent;
      ctx.fillRect((w - hw) / 2, topY, 5, boxH);
      ctx.fillStyle = accent;
      hLines.slice(0, 3).forEach((ln, li) => {
        ctx.fillText(ln, w / 2, topY + hSize + 4 + li * lineH, w * 0.86);
      });
      ctx.globalAlpha = 1;
    }

    if (anim === "karaoke") {
      const words = text.split(/\s+/).filter(Boolean);
      const activeIdx = words.length ? Math.min(words.length - 1, Math.floor(progress * words.length)) : 0;
      const start = Math.max(0, activeIdx - 2);
      const slice = words.slice(start, start + 6);
      const fSize = Math.round(h * 0.056 * mul);
      ctx.font = `900 ${fSize}px "${font}", Cairo, sans-serif`;
      const str = slice.join(" ");
      const bw = Math.min(w * 0.92, ctx.measureText(str).width + 44);
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect((w - bw) / 2, baseY - fSize * 1.05, bw, fSize * 1.48);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect((w - bw) / 2, baseY - fSize * 1.05, bw, fSize * 1.48);
      ctx.lineWidth = 6;
      ctx.strokeStyle = stroke;
      ctx.strokeText(str, w / 2, baseY);
      ctx.fillStyle = textColor;
      ctx.fillText(str, w / 2, baseY);

      const curWord = words[activeIdx] || "";
      if (curWord) {
        const pop = 1 + Math.min(0.14, energy * 0.25);
        ctx.save();
        ctx.translate(w / 2, baseY - fSize * 1.38);
        ctx.scale(pop, pop);
        ctx.font = `900 ${Math.round(fSize * 0.95)}px "${font}", Cairo, sans-serif`;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 5;
        ctx.strokeText(`★ ${curWord} ★`, 0, 0);
        ctx.fillStyle = accent;
        ctx.fillText(`★ ${curWord} ★`, 0, 0);
        ctx.restore();
      }
    } else if (anim === "typewriter") {
      const visibleChars = Math.max(3, Math.ceil(progress * text.length * 1.15));
      const shown = text.slice(0, visibleChars) + (progress < 0.96 ? " ▌" : "");
      const fSize = Math.round(h * 0.044 * mul);
      ctx.font = `800 ${fSize}px "${font}", Cairo, sans-serif`;
      const lines = wrapArabic(ctx, shown, w * 0.84);
      const boxH = lines.length * fSize * 1.35 + 24;
      ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
      ctx.fillRect(w * 0.05, baseY - boxH / 2, w * 0.90, boxH);
      ctx.strokeStyle = accent; ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.05, baseY - boxH / 2, w * 0.90, boxH);
      ctx.fillStyle = textColor;
      lines.forEach((ln, i) => ctx.fillText(ln, w / 2, baseY - boxH / 2 + fSize * 1.15 + i * fSize * 1.3));
    } else if (anim === "promo_pop") {
      const pop = Math.min(1, elapsedSec / 0.28);
      const scale = 0.65 + 0.35 * (1 + Math.sin(pop * Math.PI * 0.5) * 0.08);
      const fSize = Math.round(h * 0.062 * mul);
      ctx.save();
      ctx.translate(w / 2, baseY);
      ctx.scale(scale, scale);
      ctx.font = `900 ${fSize}px "${font}", Cairo, sans-serif`;
      const lines = wrapArabic(ctx, text, w * 0.82);
      lines.forEach((ln, i) => {
        const y = (i - (lines.length - 1) / 2) * fSize * 1.25;
        ctx.strokeStyle = stroke; ctx.lineWidth = 9; ctx.lineJoin = "round";
        ctx.strokeText(ln, 0, y);
        ctx.fillStyle = i === 0 ? accent : textColor;
        ctx.fillText(ln, 0, y);
      });
      ctx.restore();
    } else if (anim === "news_ticker") {
      const barH = Math.round(h * 0.16);
      const barY = h - barH - Math.round(h * 0.06);
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(0, barY, w, barH);
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(w - Math.round(w * 0.22), barY, Math.round(w * 0.22), barH);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.round(h * 0.038 * mul)}px "${font}", Cairo, sans-serif`;
      ctx.fillText(headline ? headline.slice(0, 14) : "عاجل 🔴", w - Math.round(w * 0.11), barY + barH * 0.62);
      ctx.textAlign = "right";
      ctx.font = `800 ${Math.round(h * 0.040 * mul)}px "${font}", Cairo, sans-serif`;
      const lines = wrapArabic(ctx, text, w * 0.72);
      lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, w * 0.75, barY + Math.round(barH * (0.42 + i * 0.42))));
    } else if (anim === "epic_center") {
      const alpha = Math.min(1, elapsedSec / 0.55);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(2, 6, 23, 0.46)";
      ctx.fillRect(0, h * 0.34, w, h * 0.32);
      const tSize = Math.round(h * 0.064 * mul);
      ctx.font = `900 ${tSize}px "${font}", Cairo, sans-serif`;
      ctx.strokeStyle = stroke; ctx.lineWidth = 6;
      if (headline) { ctx.strokeText(headline, w / 2, h * 0.46); ctx.fillStyle = accent; ctx.fillText(headline, w / 2, h * 0.46); }
      const sSize = Math.round(h * 0.040 * mul);
      ctx.font = `700 ${sSize}px "${font}", Cairo, sans-serif`;
      const lines = wrapArabic(ctx, text, w * 0.82);
      lines.slice(0, 2).forEach((ln, i) => {
        ctx.strokeText(ln, w / 2, h * 0.55 + i * sSize * 1.3);
        ctx.fillStyle = textColor;
        ctx.fillText(ln, w / 2, h * 0.55 + i * sSize * 1.3);
      });
    } else {
      // cinema_fade or netflix_clean
      const alpha = Math.min(1, elapsedSec / 0.45);
      const lift = (1 - alpha) * 18;
      ctx.globalAlpha = alpha;
      const fSize = Math.round(h * 0.046 * mul);
      ctx.font = `800 ${fSize}px "${font}", Cairo, sans-serif`;
      const lines = wrapArabic(ctx, text, w * 0.86);
      if (anim === "cinema_fade") {
        const bh = lines.length * fSize * 1.3 + 22;
        ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
        ctx.fillRect(w * 0.06, baseY - bh / 2 + lift, w * 0.88, bh);
        ctx.fillStyle = accent;
        ctx.fillRect(w * 0.25, baseY + bh / 2 - 4 + lift, w * 0.50, 3);
      }
      lines.forEach((ln, i) => {
        const yy = baseY - ((lines.length - 1) * fSize * 0.65) + i * fSize * 1.3 + lift;
        ctx.shadowColor = "rgba(0,0,0,0.95)"; ctx.shadowBlur = 10;
        ctx.strokeStyle = stroke; ctx.lineWidth = 5;
        ctx.strokeText(ln, w / 2, yy);
        ctx.fillStyle = textColor;
        ctx.fillText(ln, w / 2, yy);
      });
    }
    ctx.restore();
  }

  /* ---------- Audio-Reactive Equalizer Bars Overlay ---------- */
  function drawAudioVisualizer(ctx, w, h, energy, accent, tick) {
    ctx.save();
    const bars = 18;
    const bw = Math.max(4, Math.round(w * 0.008));
    const gap = Math.round(bw * 1.55);
    const totalW = bars * gap;
    const sx = (w - totalW) / 2;
    const by = h - Math.round(h * 0.07);
    for (let i = 0; i < bars; i++) {
      const wave = Math.abs(Math.sin(tick * 0.14 + i * 0.65));
      const bh = 6 + Math.round((energy * 36 + 6) * wave);
      ctx.fillStyle = i % 2 === 0 ? accent : "#38BDF8";
      ctx.globalAlpha = 0.78;
      ctx.fillRect(sx + i * gap, by - bh, bw, bh);
    }
    ctx.restore();
  }

  /* ---------- Full Photo-to-Cinema Frame Renderer & Movie Player ---------- */
  let playingPhoto = false;
  let photoRaf = null;
  let pParticles = [];

  function initPhotoParticles(w, h) {
    pParticles = Array.from({ length: 55 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.2, vy: 1.2 + Math.random() * 4.5,
      r: 1 + Math.random() * 3, a: 0.25 + Math.random() * 0.6,
    }));
  }

  function drawSimpleVfx(ctx, vfxId, lightId, w, h, tick) {
    ctx.save();
    if (vfxId === "rain" || vfxId === "storm_lightning") {
      ctx.strokeStyle = "rgba(191,219,254,0.55)"; ctx.lineWidth = 1.5;
      pParticles.forEach((p) => {
        p.y += p.vy * 3; p.x -= 1.4;
        if (p.y > h) { p.y = -10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 18); ctx.stroke();
      });
      if (vfxId === "storm_lightning" && Math.sin(tick * 0.14) > 0.96) {
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, 0, w, h);
      }
    } else if (vfxId === "fire_sparks") {
      pParticles.forEach((p) => {
        p.y -= p.vy * 0.8; p.x += Math.sin(tick * 0.05 + p.r);
        if (p.y < 0) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(251,146,60,${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.1, 0, Math.PI * 2); ctx.fill();
      });
    } else if (vfxId === "dust_motes") {
      pParticles.slice(0, 32).forEach((p) => {
        p.x += p.vx * 0.4; p.y -= 0.35;
        if (p.y < 0) p.y = h;
        ctx.fillStyle = `rgba(253,230,138,${p.a * 0.55})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
    } else if (vfxId === "lens_flare") {
      const gx = w * (0.25 + 0.15 * Math.sin(tick * 0.02));
      const g = ctx.createRadialGradient(gx, h * 0.22, 8, gx, h * 0.22, w * 0.36);
      g.addColorStop(0, "rgba(254,243,199,0.52)"); g.addColorStop(0.4, "rgba(245,158,11,0.16)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (vfxId === "fog_smoke" || vfxId === "sandstorm") {
      const col = vfxId === "sandstorm" ? "rgba(217,119,6,0.14)" : "rgba(226,232,240,0.12)";
      pParticles.slice(0, 16).forEach((p) => {
        p.x += vfxId === "sandstorm" ? 3.2 : 0.7;
        if (p.x > w + 100) p.x = -100;
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 58 + p.r * 20, 0, Math.PI * 2); ctx.fill();
      });
    }

    if (lightId === "night_moon") {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
      g.addColorStop(0, "rgba(15, 23, 52, 0.28)");
      g.addColorStop(0.65, "rgba(6, 11, 28, 0.52)");
      g.addColorStop(1, "rgba(2, 4, 12, 0.78)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lightId === "dawn_gold") {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(253,224,171,0.20)"); g.addColorStop(0.55, "rgba(125,211,252,0.08)"); g.addColorStop(1, "rgba(15,23,42,0.10)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lightId === "golden_sunset") {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(245,158,11,0.22)"); g.addColorStop(1, "rgba(15,23,42,0.12)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lightId === "police_strobe") {
      const ph = Math.floor(tick / 9) % 2;
      ctx.fillStyle = ph === 0 ? "rgba(239,68,68,0.22)" : "rgba(59,130,246,0.24)";
      ctx.fillRect(0, 0, w, h);
    } else if (lightId === "neon_pulse") {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(236,72,153,0.16)"); g.addColorStop(1, "rgba(6,182,212,0.18)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lightId === "fire_flicker") {
      const inten = 0.14 + 0.12 * Math.abs(Math.sin(tick * 0.25));
      ctx.fillStyle = `rgba(249,115,22,${inten})`; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawCoverImg(ctx, img, w, h, zoom, panX, panY) {
    if (!img || !img.width || !img.height) return;
    const ir = img.width / img.height;
    const tr = w / h;
    let dw, dh;
    if (ir > tr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    const dx = (w - dw) / 2 + panX;
    const dy = (h - dh) * 0.22 + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function computeCamera(camId, elapsed, energy) {
    let zoom = 1.03 + Math.min(0.14, elapsed * 0.022), panX = 0, panY = 0;
    if (camId === "zoom_in" || camId === "slow_zoom_in") { zoom = 1.01 + Math.min(0.20, elapsed * 0.030); panY = -Math.min(14, elapsed * 2); }
    else if (camId === "zoom_out") { zoom = Math.max(1.01, 1.22 - elapsed * 0.030); }
    else if (camId === "pan_left") { zoom = 1.18; panX = 32 - Math.min(96, elapsed * 16); }
    else if (camId === "pan_right") { zoom = 1.18; panX = -32 + Math.min(96, elapsed * 16); }
    else if (camId === "dolly_punch" || camId === "dolly_dramatic") { zoom = 1.04 + Math.min(0.26, Math.pow(elapsed * 0.36, 1.35) * 0.20); }
    else if (camId === "shake" || camId === "handheld_action") { zoom = 1.12; panX = Math.sin(elapsed * 9) * 6; panY = Math.cos(elapsed * 7) * 4; }
    else if (camId === "tilt_rise") { zoom = 1.16; panY = 20 - Math.min(60, elapsed * 10); }
    else if (camId === "pulse") { zoom = 1.04 + energy * 0.09 + Math.sin(elapsed * 3.5) * 0.015; }
    else if (camId === "static") { zoom = 1.02; }
    return { zoom, panX, panY };
  }

  async function drawStaticPhotoFrame(canvas, proj, slideIdx = 0) {
    if (!canvas) return;
    ensureArabicFontsLoaded();
    const ratio = proj.aspectRatio || "16:9";
    canvas.width = ratio === "9:16" ? 540 : ratio === "1:1" ? 720 : 960;
    canvas.height = ratio === "9:16" ? 960 : ratio === "1:1" ? 720 : 540;
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext("2d");
    const slide = proj.slides?.[slideIdx] || proj.slides?.[0];
    if (!slide) return;

    const wm = window.KEMET_ACCOUNTS?.getWatermark?.() || { enabled: false };
    const [img, wmImg] = await Promise.all([loadImg(slide.img), wm.enabled && wm.src ? loadImg(wm.src) : Promise.resolve(null)]);

    ctx.fillStyle = "#060913"; ctx.fillRect(0, 0, w, h);
    const lut = (window.KEMET_CATALOG?.COLOR_LUTS || []).find((l) => l.id === slide.lut);
    ctx.save();
    if (lut?.filter) ctx.filter = lut.filter;
    if (img) drawCoverImg(ctx, img, w, h, 1.06, 0, 0);
    ctx.restore();

    if (!pParticles.length) initPhotoParticles(w, h);
    drawSimpleVfx(ctx, slide.vfx, slide.light, w, h, 24);
    if (proj.showLetterbox) {
      const lh = Math.round(h * 0.055);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, lh);
      ctx.fillRect(0, h - lh, w, lh);
    }
    if (proj.showVisualizer) drawAudioVisualizer(ctx, w, h, 0.35, proj.accentColor || "#F59E0B", 18);
    drawKineticArabicText(ctx, proj, slide, w, h, 1.4, 4.0, 0.4);
    drawWatermark(ctx, wm, wmImg, w, h, 10);
  }

  function stopPhotoPlayback() {
    playingPhoto = false;
    if (photoRaf) { cancelAnimationFrame(photoRaf); photoRaf = null; }
    window.KEMET_AUDIO?.stopAll?.();
  }

  function resolveSlideNarrator(proj, slide, idx) {
    if (slide && slide.narratorId) {
      const hit = NARRATORS.find((n) => n.id === slide.narratorId);
      if (hit) return hit;
    }
    if (proj.dualNarratorMode && idx % 2 === 1) {
      return NARRATORS.find((n) => n.id === proj.narrator2Id) || NARRATORS.find((n) => n.gender === "female") || NARRATORS[0];
    }
    return NARRATORS.find((n) => n.id === proj.narratorId) || NARRATORS[0];
  }

  function renderIntroCardFrame(ctx, proj, bgImg, wmImg, w, h, p) {
    ctx.fillStyle = "#040711";
    ctx.fillRect(0, 0, w, h);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.filter = "blur(4px)";
      drawCoverImg(ctx, bgImg, w, h, 1.08 + p * 0.08, 0, 0);
      ctx.restore();
    }
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.58);
    g.addColorStop(0, "rgba(245, 158, 11, 0.28)");
    g.addColorStop(1, "rgba(4, 7, 17, 0.85)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const alpha = Math.min(1, p * 2.2);
    const scale = 0.90 + Math.min(0.10, p * 0.14);
    const font = proj.fontFamily || "Cairo";
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    ctx.direction = "rtl";

    if (wmImg && wmImg.width) {
      const lw = Math.round(Math.min(w, h) * 0.18);
      const lh = Math.round(lw * (wmImg.height / wmImg.width));
      ctx.drawImage(wmImg, -lw / 2, -h * 0.28, lw, lh);
    }
    ctx.fillStyle = "#5EEAD4";
    ctx.font = `800 ${Math.round(h * 0.036)}px "${font}", Cairo, sans-serif`;
    ctx.fillText(`🎬 ${proj.channelName || "كميت سينما AI"} تقدم`, 0, -h * 0.06);

    ctx.fillStyle = proj.accentColor || "#F59E0B";
    ctx.font = `900 ${Math.round(h * 0.072)}px "${font}", Cairo, sans-serif`;
    ctx.fillText(proj.title || "حكاية مصرية بالصور", 0, h * 0.06);

    ctx.fillStyle = proj.accentColor || "#F59E0B";
    ctx.fillRect(-w * 0.18 * Math.min(1, p * 1.8), h * 0.12, w * 0.36 * Math.min(1, p * 1.8), 4);
    ctx.restore();
  }

  function renderOutroCardFrame(ctx, proj, wmImg, w, h, p, tick) {
    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h * 0.44, 15, w / 2, h * 0.44, w * 0.62);
    g.addColorStop(0, "rgba(220, 38, 38, 0.26)");
    g.addColorStop(0.55, "rgba(245, 158, 11, 0.14)");
    g.addColorStop(1, "rgba(4, 7, 17, 0.96)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const font = proj.fontFamily || "Cairo";
    ctx.save();
    ctx.textAlign = "center";
    ctx.direction = "rtl";

    if (wmImg && wmImg.width) {
      const lw = Math.round(Math.min(w, h) * 0.20);
      const lh = Math.round(lw * (wmImg.height / wmImg.width));
      ctx.drawImage(wmImg, (w - lw) / 2, h * 0.10, lw, lh);
    }

    ctx.fillStyle = "#FDE68A";
    ctx.font = `900 ${Math.round(h * 0.060)}px "${font}", Cairo, sans-serif`;
    ctx.fillText(proj.channelName || "قناة كميت للسينما", w / 2, h * 0.40);

    // Animated Pulsing Subscribe Button (YouTube / TikTok style!)
    const pulse = 1 + 0.05 * Math.sin(tick * 0.18);
    const btnW = Math.min(w * 0.56, 360);
    const btnH = Math.round(h * 0.125);
    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-btnW / 2, -btnH / 2, btnW, btnH, 16) : ctx.rect(-btnW / 2, -btnH / 2, btnW, btnH);
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(h * 0.044)}px "${font}", Cairo, sans-serif`;
    ctx.fillText("🔔 اشترك الآن · SUBSCRIBE", 0, Math.round(h * 0.016));
    ctx.restore();

    // Floating 👍 Like & 📤 Share Pill
    const bob = Math.sin(tick * 0.12) * 5;
    ctx.fillStyle = "#E2E8F0";
    ctx.font = `800 ${Math.round(h * 0.036)}px "${font}", Cairo, sans-serif`;
    ctx.fillText(`👍 لايك   ·   💬 كومنت   ·   📤 شير`, w / 2, h * 0.75 + bob);

    ctx.fillStyle = "#94A3B8";
    ctx.font = `700 ${Math.round(h * 0.030)}px "${font}", Cairo, sans-serif`;
    ctx.fillText(proj.outroCta || "اشترك في القناة وفعل الجرس ليصلك كل جديد!", w / 2, h * 0.85);
    ctx.restore();
  }

  async function playPhotoMovie({ canvas, proj, recordVideo = false, onStatus, onProgress }) {
    stopPhotoPlayback();
    window.KEMET_AUDIO?.unlockAudio?.();
    ensureArabicFontsLoaded();
    playingPhoto = true;

    const ratio = proj.aspectRatio || "16:9";
    canvas.width = ratio === "9:16" ? 540 : ratio === "1:1" ? 720 : 960;
    canvas.height = ratio === "9:16" ? 960 : ratio === "1:1" ? 720 : 540;
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext("2d");
    initPhotoParticles(w, h);

    const wm = window.KEMET_ACCOUNTS?.getWatermark?.() || { enabled: false };
    const wmImg = wm.src ? await loadImg(wm.src) : null;
    const slides = proj.slides || [];
    const loadedImgs = await Promise.all(slides.map((s) => loadImg(s.img)));

    let recorder = null, chunks = [], recMime = "video/webm", recExt = "webm";
    if (recordVideo && typeof MediaRecorder !== "undefined" && canvas.captureStream) {
      try {
        const vs = canvas.captureStream(25);
        const as = window.KEMET_AUDIO?.getOutputStream?.();
        const comb = new MediaStream([...vs.getVideoTracks(), ...(as ? as.getAudioTracks() : [])]);
        const cands = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"];
        recMime = cands.find((m) => MediaRecorder.isTypeSupported(m)) || "";
        recExt = recMime.includes("mp4") ? "mp4" : "webm";
        recorder = recMime ? new MediaRecorder(comb, { mimeType: recMime, videoBitsPerSecond: 1500000 }) : new MediaRecorder(comb);
        recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        recorder.start(300);
      } catch (_) {}
    }

    window.KEMET_AUDIO?.setMix?.({ ambienceVol: proj.ambienceVol ?? 0.42 });
    window.KEMET_AUDIO?.startMusicMood?.(proj.musicMood || "saidi_oud");
    if (proj.ambienceId && proj.ambienceId !== "none") {
      window.KEMET_AUDIO?.startAmbience?.(proj.ambienceId, "photo_ambience");
    }

    let tick = 0;

    // 1) Optional Animated Intro Card
    if (proj.showIntro && playingPhoto) {
      onStatus?.(`🎬 مقدمة القناة: ${proj.channelName || proj.title}`);
      window.KEMET_AUDIO?.playSfx?.("dramatic_boom");
      const i0 = performance.now();
      await new Promise((resolve) => {
        const iLoop = () => {
          if (!playingPhoto) { resolve(); return; }
          tick++;
          const p = (performance.now() - i0) / 1800;
          renderIntroCardFrame(ctx, proj, loadedImgs[0], wmImg, w, h, Math.min(1, p));
          if (p >= 1) { resolve(); return; }
          photoRaf = requestAnimationFrame(iLoop);
        };
        photoRaf = requestAnimationFrame(iLoop);
      });
    }

    // 2) Main Slides with Per-Slide / Dual-Narrator Voices + Ambience + Kinetic Typography
    for (let si = 0; si < slides.length; si++) {
      if (!playingPhoto) break;
      const slide = slides[si];
      const img = loadedImgs[si];
      const prevImg = si > 0 ? loadedImgs[si - 1] : null;
      const narr = resolveSlideNarrator(proj, slide, si);
      const emo = EMOTIONS.find((e) => e.id === slide.emotion) || EMOTIONS[0];
      const lut = (window.KEMET_CATALOG?.COLOR_LUTS || []).find((l) => l.id === slide.lut);
      const plannedSec = Number(slide.durationSec || slide.duration_sec || 0);
      const estSec = plannedSec > 0
        ? Math.max(2, Math.min(30, plannedSec))
        : Math.max(2.5, Math.min(9, (slide.narration || "").length / 13));

      onStatus?.(`🎬 شريحة ${si + 1}/${slides.length}: ${slide.headline || "مشهد بالصور"} (${narr.name})`);
      onProgress?.(Math.round(((si + 0.5) / Math.max(1, slides.length + (proj.showOutro ? 1 : 0))) * 100));
      if (slide.sfx && slide.sfx !== "none") window.KEMET_AUDIO?.playSfx?.(slide.sfx);

      const t0 = performance.now();
      let speaking = true;
      const transMode = proj.transition || "crossfade";

      const drawSlideFrame = () => {
        if (!playingPhoto || !speaking) return;
        tick++;
        const elapsed = (performance.now() - t0) / 1000;
        const energy = window.KEMET_AUDIO?.getVoiceEnergy?.() || 0.25;
        const cam = computeCamera(slide.camera, elapsed, energy);

        ctx.fillStyle = "#060913"; ctx.fillRect(0, 0, w, h);

        const trP = Math.min(1, elapsed / 0.85);
        const smoothP = trP * trP * (3 - 2 * trP); // cinematic smoothstep
        ctx.save();
        if (lut?.filter) ctx.filter = lut.filter;
        if (prevImg && trP < 1 && (transMode === "crossfade" || !transMode)) {
          ctx.globalAlpha = 1 - smoothP;
          drawCoverImg(ctx, prevImg, w, h, 1.14, 0, 0);
          ctx.globalAlpha = smoothP;
        }
        if (img) {
          const zMul = transMode === "zoom_punch" && trP < 1 ? 1 + (1 - smoothP) * 0.28 : 1;
          if (transMode === "wipe_right" && trP < 1) {
            ctx.beginPath(); ctx.rect(0, 0, w * smoothP, h); ctx.clip();
          }
          drawCoverImg(ctx, img, w, h, cam.zoom * zMul, cam.panX, cam.panY);
        }
        ctx.restore();

        if (trP < 1 && transMode === "fade_black") {
          ctx.fillStyle = `rgba(0,0,0,${1 - smoothP})`; ctx.fillRect(0, 0, w, h);
        } else if (trP < 0.6 && transMode === "flash_white") {
          ctx.fillStyle = `rgba(255,255,255,${1 - trP / 0.6})`; ctx.fillRect(0, 0, w, h);
        }

        drawSimpleVfx(ctx, slide.vfx, slide.light, w, h, tick);
        if (proj.showLetterbox) {
          const lh = Math.round(h * 0.055);
          ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, w, lh); ctx.fillRect(0, h - lh, w, lh);
        }
        if (proj.dualNarratorMode || slide.narratorId) {
          ctx.save();
          ctx.fillStyle = narr.gender === "female" ? "rgba(157, 23, 77, 0.82)" : "rgba(15, 118, 110, 0.82)";
          const spLabel = `${narr.gender === "female" ? "👩" : "👨"} ${narr.name.replace(/^[^\s]+\s*/, "").slice(0, 22)}`;
          ctx.font = `800 ${Math.round(h * 0.028)}px Cairo, sans-serif`;
          const sw = Math.min(w * 0.44, ctx.measureText(spLabel).width + 22);
          ctx.fillRect(w - sw - 14, Math.round(h * 0.07), sw, 30);
          ctx.fillStyle = "#FFFFFF";
          ctx.textAlign = "right";
          ctx.fillText(spLabel, w - 24, Math.round(h * 0.07) + 21);
          ctx.restore();
        }
        if (proj.showVisualizer) drawAudioVisualizer(ctx, w, h, energy, proj.accentColor || "#F59E0B", tick);
        drawKineticArabicText(ctx, proj, slide, w, h, elapsed, estSec, energy);
        drawWatermark(ctx, wm, wmImg, w, h, tick);
      };

      const loop = () => {
        if (!playingPhoto || !speaking) return;
        drawSlideFrame();
        photoRaf = requestAnimationFrame(loop);
      };
      photoRaf = requestAnimationFrame(loop);
      // Background-tab fallback keeps 25fps frames flowing during export so MediaRecorder NEVER stalls at 85%!
      const bgTimer = recordVideo ? setInterval(() => { if (document.hidden && playingPhoto && speaking) drawSlideFrame(); }, 40) : null;

      const prevSpeed = window.KEMET_AUDIO?.getMix?.().speed || 1.0;
      window.KEMET_AUDIO?.setMix?.({ speed: emo.rateMul });
      const lineToSpeak = [slide.narration, slide.dialogue].filter(Boolean).join(" ") || slide.headline || "";
      const hardCapMs = Math.max(estSec + 20, 25, lineToSpeak.length * 0.45) * 1000; // c28 never abandon a speaking voice (overlap root)
      await Promise.race([
        window.KEMET_AUDIO?.speakCharacterLine?.(lineToSpeak, slide.voiceCloneId || narr.voiceId, emo.acoustic || "normal", slide.recordedAudioUrl || "", "photo_movie", narr.egyptianVoice || "", slide.emotion || ""),
        new Promise((r) => setTimeout(r, hardCapMs)),
      ]);
      window.KEMET_AUDIO?.setMix?.({ speed: prevSpeed });
      if (plannedSec > 0 && playingPhoto) {
        const remainMs = Math.round(estSec * 1000 - (performance.now() - t0));
        if (remainMs > 60) await new Promise((r) => setTimeout(r, remainMs));
      }

      speaking = false;
      if (bgTimer) clearInterval(bgTimer);
      if (photoRaf) { cancelAnimationFrame(photoRaf); photoRaf = null; }
    }

    // 3) Optional Animated Subscribe/Like/Bell Outro Card + Spoken CTA
    if (proj.showOutro && playingPhoto) {
      onStatus?.("🔔 خاتمة القناة (لايك واشتراك متحرك)...");
      const o0 = performance.now();
      let outroActive = true;
      const drawOutro = () => {
        if (!playingPhoto || !outroActive) return;
        tick++;
        const p = Math.min(1, (performance.now() - o0) / 2800);
        renderOutroCardFrame(ctx, proj, wmImg, w, h, p, tick);
      };
      const oLoop = () => {
        if (!playingPhoto || !outroActive) return;
        drawOutro();
        photoRaf = requestAnimationFrame(oLoop);
      };
      photoRaf = requestAnimationFrame(oLoop);
      const oBg = recordVideo ? setInterval(() => { if (document.hidden && playingPhoto && outroActive) drawOutro(); }, 40) : null;
      const mainNarr = NARRATORS.find((n) => n.id === proj.narratorId) || NARRATORS[0];
      if (proj.outroSpoken && proj.outroSpoken.trim()) {
        await Promise.race([
          window.KEMET_AUDIO?.speakCharacterLine?.(proj.outroSpoken, mainNarr.voiceId, "normal", "", "photo_outro", mainNarr.egyptianVoice || "", ""),
          new Promise((r) => setTimeout(r, 9000)),
        ]);
      } else {
        await new Promise((r) => setTimeout(r, 2400));
      }
      if (oBg) clearInterval(oBg);
      outroActive = false;
      if (photoRaf) { cancelAnimationFrame(photoRaf); photoRaf = null; }
    }

    window.KEMET_AUDIO?.stopMusic?.();
    window.KEMET_AUDIO?.stopAmbience?.();
    onProgress?.(100);
    playingPhoto = false;

    if (recorder && recorder.state !== "inactive") {
      return await new Promise((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: recMime || "video/webm" });
          const sizeKb = Math.round(blob.size / 1024);
          if (blob.size < 2048) {
            onStatus?.("⚠️ المتصفح لم ينتج بيانات فيديو صالحة — جرّب متصفح Chrome أو خفّض الدقة.");
            resolve({ exported: false, sizeKb: 0, error: "empty_blob" });
            return;
          }
          window.KEMET_ACCOUNTS?.recordQuotaUse?.("local_studio", 1);
          const url = URL.createObjectURL(blob);
          const fname = `kemet-photo-cinema.${recExt}`;
          const a = document.createElement("a");
          a.href = url;
          a.download = fname;
          a.click();
          onStatus?.(`✅ تم تصدير ملف فيديو حقيقي (${fname} · ${sizeKb} KB)!`);
          resolve({ exported: true, blobUrl: url, ext: recExt, sizeKb, filename: fname });
        };
        recorder.stop();
      });
    }
    if (recordVideo) {
      onStatus?.("⚠️ هذا المتصفح لا يدعم تسجيل الفيديو المباشر (MediaRecorder).");
      return { exported: false, sizeKb: 0, error: "unsupported_recorder" };
    }
    onStatus?.("✅ اكتمل عرض الفيديو السينمائي بالصور!");
    return { exported: false };
  }

  window.KEMET_PHOTO_STUDIO = {
    ARABIC_FONTS,
    NARRATORS,
    EMOTIONS,
    CINEMA_MODES,
    CAMERA_MOVES,
    TEXT_ANIMS,
    TRANSITIONS,
    ensureArabicFontsLoaded,
    defaultPhotoProject,
    loadPhotoProject,
    savePhotoProject,
    autoSplitScriptToSlides,
    resolveSlideNarrator,
    renderIntroCardFrame,
    renderOutroCardFrame,
    drawWatermark,
    drawStaticPhotoFrame,
    playPhotoMovie,
    stopPhotoPlayback,
    isPlaying: () => playingPhoto,
  };
})();
