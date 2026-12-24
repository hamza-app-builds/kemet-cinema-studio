/* =========================================================================
 * 🎬 كتالوج كميت سينما AI — js/cinema-catalog.js
 * - 24 Numbered Egyptian Voices (12 Male M01–M12 + 12 Female F01–F12)
 * - 12 Egyptian Cinema Director Presets
 * - 8 Hollywood Color Grading LUTs
 * - 10 Live Visual Effects (VFX)
 * - 24 Scene Wardrobe / Costume Presets (Change Clothes Scene-to-Scene!)
 * - 24 Synthesized Offline Foley SFX + 8 Dynamic Music Moods
 * - Free Cloud GPU & Daily Free AI Video Platforms Directory
 * ========================================================================= */
(function () {
  "use strict";

  const VOICES = [
    // ===== 12 MALE EGYPTIAN VOICES (M01–M12) =====
    { id: "M01", num: "01", gender: "male", category: "مدينة", name: "M01 · بطل مدينة شاب (قاهري واثق)", dialect: "قاهري", tts: "ar-eg-m", rate: 1.0, detune: 0, lowGain: 2, midGain: 1, highGain: 2, grit: 0, sample: "اسمعني كويس يا صاحبي، اللي حصل النهارده مش هيعدي بالساهل أبدًا!" },
    { id: "M02", num: "02", gender: "male", category: "صعيدي", name: "M02 · كبير الصعيد / العمدة (جهوري وقور)", dialect: "صعيدي", tts: "ar-eg-m", rate: 0.87, detune: -260, lowGain: 9, midGain: 2, highGain: -2, grit: 0.08, sample: "اسمع يا ولدي، الدم عمره ما يبقى ميّه في بلدنا، وكلمة الكبير ما تنزلش الأرض واصل!" },
    { id: "M03", num: "03", gender: "male", category: "صعيدي", name: "M03 · شاب صعيدي ثائر (حماسي حاد)", dialect: "صعيدي", tts: "ar-eg-m", rate: 1.04, detune: -90, lowGain: 5, midGain: 4, highGain: 2, grit: 0.05, sample: "والله العظيم يا بوي لأجيب حق أخوي ولو هقف قدام الدنيا بحالها عاد!" },
    { id: "M04", num: "04", gender: "male", category: "شقي/مسجل", name: "M04 · شقي / بلطجي / مسجّل خطر (خشن مبحوح)", dialect: "شعبي شوارعي", tts: "ar-eg-m", rate: 0.96, detune: -180, lowGain: 6, midGain: 5, highGain: 4, grit: 0.32, sample: "فوق لنفسك يا زميلي عشان المنطقة دي ليها أسيادها، واللي يلعب معانا يزعل أوي!" },
    { id: "M05", num: "05", gender: "male", category: "شقي/مسجل", name: "M05 · معلم حارة / تاجر شعبي (عريض ومهيب)", dialect: "شعبي", tts: "ar-eg-m", rate: 0.90, detune: -210, lowGain: 8, midGain: 3, highGain: 1, grit: 0.16, sample: "الحتة دي كلها عارفة المعلم بتاعها، وانا كلامي سيف على رقبتي قبل رقبة أي حد!" },
    { id: "M06", num: "06", gender: "male", category: "ريفي", name: "M06 · فلاح / راجل ريفي طيب (دافي وهادي)", dialect: "ريفي", tts: "ar-eg-m", rate: 0.92, detune: -40, lowGain: 4, midGain: 3, highGain: -1, grit: 0, sample: "يا عم صلي على النبي بس، الأرض دي خيرها علينا كلنا وبكرة ربنا يفرجها من عنده." },
    { id: "M07", num: "07", gender: "male", category: "مدينة", name: "M07 · ظابط شرطة / محقق (حازم وقاطع)", dialect: "قاهري رسمي", tts: "ar-eg-m", rate: 1.06, detune: -70, lowGain: 3, midGain: 5, highGain: 4, grit: 0.04, sample: "انت متهم في قضية كبيرة، ويا ريت تقول الحقيقة دلوقتي بدل ما تضيع نفسك!" },
    { id: "M08", num: "08", gender: "male", category: "كبير/حكيم", name: "M08 · جد / راجل عجوز حكيم (بطيء عميق)", dialect: "مصري أصيل", tts: "ar-eg-m", rate: 0.80, detune: -300, lowGain: 7, midGain: -1, highGain: -4, grit: 0.12, sample: "يا ابني الدنيا دوّارة، واللي زرع شوك لازم في يوم هيدوس عليه." },
    { id: "M09", num: "09", gender: "male", category: "كوميدي", name: "M09 · شاب كوميدي / خفيف الدم (سريع ومرح)", dialect: "قاهري شبابي", tts: "ar-eg-m", rate: 1.15, detune: 140, lowGain: -1, midGain: 4, highGain: 4, grit: 0, sample: "يا عم اهدى بس ده أنا كنت بهزر معاك، إنت قفشت كده ليه على الصبح؟!" },
    { id: "M10", num: "10", gender: "male", category: "مدينة", name: "M10 · رجل أعمال / شرير أنيق (بارد ومخيف)", dialect: "قاهري راقي", tts: "ar-eg-m", rate: 0.93, detune: -140, lowGain: 5, midGain: 2, highGain: 3, grit: 0.03, sample: "إنت فاكر إنك تقدر تقف في طريقي؟ أنا اشتريت كل حاجة قبل ما إنت تصحى من النوم." },
    { id: "M11", num: "11", gender: "male", category: "مدينة", name: "M11 · دكتور / أستاذ جامعي (متزن ومثقف)", dialect: "فصيح مصري", tts: "ar-eg-m", rate: 0.98, detune: 30, lowGain: 2, midGain: 3, highGain: 2, grit: 0, sample: "التحاليل أثبتت إن الحالة مستقرة، بس محتاجين نتابع معاه خلال الأربع وعشرين ساعة الجايين." },
    { id: "M12", num: "12", gender: "male", category: "شقي/مسجل", name: "M12 · صبي قهوة / واد صايع شقي (سريع وحاد)", dialect: "شعبي شوارعي", tts: "ar-eg-m", rate: 1.14, detune: 110, lowGain: 1, midGain: 6, highGain: 5, grit: 0.22, sample: "خالصانة بشياكة يا زميلي، السكة مفتوحة والرجالة كلها مستنية الإشارة بتاعتك!" },

    // ===== 12 FEMALE EGYPTIAN VOICES (F01–F12) =====
    { id: "F01", num: "13", gender: "female", category: "مدينة", name: "F01 · بطلة مدينة شابة (قاهرية عصرية رقيقة)", dialect: "قاهري", tts: "ar-eg-f", rate: 1.0, detune: 0, lowGain: 1, midGain: 2, highGain: 2, grit: 0, sample: "أنا مش هسكت تاني، من حقي أعرف الحقيقة كاملة دلوقتي قبل ما أمشي!" },
    { id: "F02", num: "14", gender: "female", category: "مدينة", name: "F02 · أم مصرية حنونة (دافية وقريبة للقلب)", dialect: "مصري أصيل", tts: "ar-eg-f", rate: 0.90, detune: -110, lowGain: 5, midGain: 3, highGain: -1, grit: 0, sample: "يا ضنايا يا ابني، قلبي مش مطمن عليك، أوعدني إنك مش هتروح هناك لوحدك!" },
    { id: "F03", num: "15", gender: "female", category: "صعيدي", name: "F03 · ست صعيدية قوية / كبيرة العيلة (حاسمة)", dialect: "صعيدي", tts: "ar-eg-f", rate: 0.88, detune: -180, lowGain: 7, midGain: 4, highGain: 0, grit: 0.08, sample: "البيت ده ليه أصول يا ولاد، واللي يكسر كلمتي ما يلزمنيش واصل!" },
    { id: "F04", num: "16", gender: "female", category: "صعيدي", name: "F04 · بنت صعيدية شابة (عاطفية وحساسة)", dialect: "صعيدي", tts: "ar-eg-f", rate: 0.96, detune: 80, lowGain: 1, midGain: 3, highGain: 2, grit: 0, sample: "بالله عليك يا خوي ما تسيبنيش وحدي، أنا ماليش غيرك في الدنيا دي عاد!" },
    { id: "F05", num: "17", gender: "female", category: "ريفي", name: "F05 · ست ريفية / فلاحة طيبة (بسيطة ودافية)", dialect: "ريفي", tts: "ar-eg-f", rate: 0.94, detune: -40, lowGain: 4, midGain: 3, highGain: 0, grit: 0, sample: "يا ساتر يا رب، إيه اللي جاب الغريب ده بلدنا دلوقتي؟ استرها معانا يا رب!" },
    { id: "F06", num: "18", gender: "female", category: "شقي/مسجل", name: "F06 · مُعلّمة حارة / ست شعبية حادة (جريئة)", dialect: "شعبي", tts: "ar-eg-f", rate: 1.07, detune: -140, lowGain: 5, midGain: 6, highGain: 4, grit: 0.24, sample: "لأ يا عنيا فوق لنفسك! إنت متعرفش أنا مين ولا إيه؟ ده أنا أوقفلك الشارع كله!" },
    { id: "F07", num: "19", gender: "female", category: "شقي/مسجل", name: "F07 · بنت شقية / نصّابة جريئة (ماكرة وسريعة)", dialect: "شعبي شوارعي", tts: "ar-eg-f", rate: 1.12, detune: 60, lowGain: 2, midGain: 5, highGain: 4, grit: 0.15, sample: "اللعبة دي لعبتي أنا يا برنس، والفلوس كلها بقت في جيبي خلاص!" },
    { id: "F08", num: "20", gender: "female", category: "مدينة", name: "F08 · سيدة مجتمع راقية / شريرة (باردة ومستفزة)", dialect: "قاهري راقي", tts: "ar-eg-f", rate: 0.91, detune: -90, lowGain: 3, midGain: 2, highGain: 4, grit: 0.03, sample: "بجد صعبان عليّا حالك، إنتي فاكرة إنك ممكن تاخدي مكاني في الشركة دي؟" },
    { id: "F09", num: "21", gender: "female", category: "كبير/حكيم", name: "F09 · جدة / ست كبيرة حكيمة (هادية وبطيئة)", dialect: "مصري أصيل", tts: "ar-eg-f", rate: 0.81, detune: -230, lowGain: 6, midGain: 0, highGain: -3, grit: 0.1, sample: "اسمعي كلام ستك يا بنتي، السر اللي اتدفن من عشرين سنة آن الأوان يطلع للنور." },
    { id: "F10", num: "22", gender: "female", category: "كوميدي", name: "F10 · بنت كوميدية / لسانها طويل (سريعة ومرحة)", dialect: "قاهري شبابي", tts: "ar-eg-f", rate: 1.16, detune: 170, lowGain: -1, midGain: 4, highGain: 5, grit: 0, sample: "يا لهوي! إنت نسيت عيد ميلادي تاني؟ طب والله ما أنا طابخة النهارده!" },
    { id: "F11", num: "23", gender: "female", category: "مدينة", name: "F11 · طبيبة / محامية / إعلامية (رسمية وقوية)", dialect: "فصيح مصري", tts: "ar-eg-f", rate: 1.01, detune: -30, lowGain: 2, midGain: 4, highGain: 3, grit: 0, sample: "بصفتي محامية الدفاع، عندي دليل قاطع هيقلب موازين القضية كلها دلوقتي!" },
    { id: "F12", num: "24", gender: "female", category: "ريفي", name: "F12 · بنت ريفية شابة (بريئة وعفوية)", dialect: "ريفي", tts: "ar-eg-f", rate: 1.03, detune: 130, lowGain: 0, midGain: 3, highGain: 3, grit: 0, sample: "يا ماما الحقيني، القطر وصل المحطة وأخويا لسه ما رجعش من الغيط!" },
  ];

  const DIRECTOR_PRESETS = [
    { id: "ramadan_shaabi", ico: "🌙", name: "دراما رمضان الشعبية", lut: "teal_orange", vfx: "dust_motes", music: "shaabi_beat", ratio: "16:9", desc: "أجواء الحارة المصرية، إضاءة درامية دافئة وزوايا قريبة مؤثرة" },
    { id: "saidi_epic", ico: "🏜️", name: "ملحمة صعيدية", lut: "saidi_warm", vfx: "sandstorm", music: "saidi_oud", ratio: "16:9", desc: "أجواء الصعيد المهيبة، ألوان ذهبية دافئة وموسيقى عود وربابة" },
    { id: "police_thriller", ico: "🚓", name: "تشويق وتحقيق بوليسي", lut: "dark_cinema", vfx: "rain", music: "drama_tense", ratio: "16:9", desc: "أجواء غموض وتحقيقات ليلية ومطر وإيقاع مشدود" },
    { id: "egypt_horror", ico: "👻", name: "رعب مصري ليلي", lut: "horror_cold", vfx: "fog_smoke", music: "horror_drone", ratio: "16:9", desc: "ضباب كثيف، ألوان زرقاء باردة وصوت تشويق مرعب" },
    { id: "family_comedy", ico: "😂", name: "كوميديا عائلية مصرية", lut: "retro_90s", vfx: "none", music: "comedy_playful", ratio: "16:9", desc: "إضاءة مشرقة وحوار سريع وإيقاع كوميدي مبهج" },
    { id: "nile_romance", ico: "🌅", name: "رومانسي على النيل", lut: "pharaonic_gold", vfx: "lens_flare", music: "romance_strings", ratio: "16:9", desc: "غروب ذهبي رومانسي وموسيقى هادئة ناعمة" },
    { id: "pharaonic_hist", ico: "🏺", name: "ملحمة فرعونية وتاريخية", lut: "pharaonic_gold", vfx: "fire_sparks", music: "saidi_oud", ratio: "16:9", desc: "فخامة المعابد والصحراء وشرر المشاعل المشتعلة" },
    { id: "action_chase", ico: "💥", name: "أكشن ومطاردات", lut: "teal_orange", vfx: "action_shake", music: "action_drums", ratio: "16:9", desc: "اهتزاز كاميرا حركي وطبول أكشن ولقطات سريعة" },
    { id: "sitcom_fast", ico: "📺", name: "سيت كوم سريع", lut: "teal_orange", vfx: "none", music: "comedy_playful", ratio: "16:9", desc: "حوارات قصيرة متتالية في ديكور داخلي واضح" },
    { id: "scifi_cairo", ico: "🚀", name: "القاهرة 2090 (خيال علمي)", lut: "neon_night", vfx: "rain", music: "drama_tense", ratio: "16:9", desc: "إضاءة نيون مستقبلية ومطر سينمائي ليلي" },
    { id: "docu_cinema", ico: "🎞️", name: "وثائقي / كلاسيك سينمائي", lut: "noir_bw", vfx: "film_grain", music: "sad_ney", ratio: "16:9", desc: "أبيض وأسود كلاسيك مع حبيبات فيلم 35mm وناي حزين" },
    { id: "reels_vertical", ico: "📱", name: "مسلسل قصير ريلز وتيك توك (9:16)", lut: "teal_orange", vfx: "dust_motes", music: "drama_tense", ratio: "9:16", desc: "مقاس عمودي للموبايل والسوشيال ميديا بترجمة كبيرة واضحة" },
  ];

  const COLOR_LUTS = [
    { id: "teal_orange", name: "🎬 سينما هوليوود (Teal & Orange)", filter: "contrast(1.12) saturate(1.18)", tint: "rgba(13, 148, 136, 0.08)", warm: "rgba(245, 158, 11, 0.08)" },
    { id: "saidi_warm", name: "🏜️ صعيدي ذهبي دافئ", filter: "contrast(1.14) saturate(1.22) sepia(0.22)", tint: "rgba(217, 119, 6, 0.14)", warm: "rgba(180, 83, 9, 0.08)" },
    { id: "horror_cold", name: "👻 رعب أزرق بارد", filter: "contrast(1.25) brightness(0.84) saturate(0.72) hue-rotate(12deg)", tint: "rgba(15, 23, 42, 0.28)", warm: "rgba(30, 64, 175, 0.14)" },
    { id: "noir_bw", name: "🎞️ أبيض وأسود كلاسيك (Noir)", filter: "grayscale(1) contrast(1.28) brightness(0.95)", tint: "rgba(0,0,0,0.12)", warm: "rgba(255,255,255,0.03)" },
    { id: "neon_night", name: "🌃 نيون ليلي عصري", filter: "contrast(1.18) saturate(1.38) brightness(0.92)", tint: "rgba(124, 58, 237, 0.16)", warm: "rgba(6, 182, 212, 0.10)" },
    { id: "pharaonic_gold", name: "🏺 ذهبي فرعوني فاخر", filter: "contrast(1.10) saturate(1.25) sepia(0.18) brightness(1.03)", tint: "rgba(245, 158, 11, 0.14)", warm: "rgba(253, 224, 71, 0.08)" },
    { id: "retro_90s", name: "📼 نوستالجيا تسعينات مصر", filter: "contrast(1.04) saturate(1.12) sepia(0.12) brightness(1.04)", tint: "rgba(234, 179, 8, 0.07)", warm: "rgba(244, 114, 182, 0.05)" },
    { id: "dark_cinema", name: "🕶️ دراما تشويق داكنة", filter: "contrast(1.22) brightness(0.88) saturate(0.90)", tint: "rgba(2, 6, 23, 0.24)", warm: "rgba(15, 118, 110, 0.09)" },
  ];

  const WEATHER_VFX = [
    { id: "none", name: "✨ بدون مؤثر جوي" },
    { id: "rain", name: "🌧️ مطر سينمائي غزير" },
    { id: "storm_lightning", name: "⛈️ عاصفة مطر وبرق" },
    { id: "fire_sparks", name: "🔥 شرر ونار متطايرة" },
    { id: "fog_smoke", name: "🌫️ ضباب ودخان غموض" },
    { id: "sandstorm", name: "🏜️ عاصفة رملية صعيدية" },
    { id: "dust_motes", name: "✨ ذرات ضوء سينمائية" },
    { id: "lens_flare", name: "☀️ وهج شمس سينمائي (Lens Flare)" },
    { id: "film_grain", name: "🎞️ حبيبات فيلم 35mm كلاسيك" },
    { id: "action_shake", name: "💥 اهتزاز كاميرا أكشن" },
  ];

  const CAMERA_MOVES = [
    { id: "slow_zoom_in", name: "🎥 تقريب بطيء درامي (Slow Zoom In)" },
    { id: "zoom_out", name: "🎥 ابتعاد كاشف للمكان (Zoom Out)" },
    { id: "pan_left", name: "🎥 حركة بان لليسار (Pan Left)" },
    { id: "pan_right", name: "🎥 حركة بان لليمين (Pan Right)" },
    { id: "dolly_dramatic", name: "🎥 دوللي سينمائي سريع (Dramatic Push)" },
    { id: "handheld_action", name: "🎥 كاميرا محمولة باليد (Handheld Action)" },
  ];

  const ACOUSTIC_ENVS = [
    { id: "normal", name: "🎙️ استوديو سينمائي واضح" },
    { id: "phone", name: "📞 مكالمة تليفون / لاسلكي" },
    { id: "hall", name: "🏛️ قاعة كبيرة / مسجد (صدى خفيف)" },
    { id: "flashback", name: "💭 ذكريات (Flashback صدى حالم)" },
    { id: "whisper", name: "🤫 همس درامي قريب" },
  ];

  // 24 Ready Egyptian Wardrobe Presets for Scene-to-Scene Outfit Changing!
  const WARDROBE_PRESETS = [
    { id: "saidi_black", ar: "جلباب صعيدي أسود وشال صوف وعمة", en: "traditional dark black Upper Egyptian galabeya, wool scarf over shoulder, white turban" },
    { id: "saidi_beige", ar: "جلباب صعيدي بيج فاتح وعمة بيضاء", en: "traditional cream beige Upper Egyptian linen galabeya and crisp white turban" },
    { id: "saidi_woman", ar: "عباءة صعيدي سوداء مطرزة وطرحة", en: "modest black embroidered Upper Egyptian abaya and matching dark headscarf" },
    { id: "suit_navy", ar: "بدلة رسمية كحلي وقميص أبيض وكرفتة", en: "tailored navy blue luxury business suit, white dress shirt, silk tie" },
    { id: "suit_black", ar: "بدلة سوداء فخمة (رجل أعمال / شرير)", en: "sleek all-black tailored luxury suit with black turtleneck, billionaire villain vibe" },
    { id: "shaabi_leather", ar: "جاكيت جلد أسود وتيشيرت وسلسلة (شقي/حارة)", en: "rugged black leather jacket over dark crewneck shirt, Cairo street tough guy style" },
    { id: "shaabi_galabeya", ar: "جلباب بلدي حارة وصديري وشال", en: "authentic Cairo alley traditional baladi galabeya with waistcoat and scarf" },
    { id: "shaabi_woman", ar: "عباية شعبية ملونة وطرحة (مُعلّمة حارة)", en: "vibrant Egyptian neighborhood embroidered house abaya and styled headscarf with gold bangles" },
    { id: "rural_man", ar: "جلباب فلاحي ريفي وطاقية", en: "simple cotton Egyptian countryside farmer galabeya and woven skullcap" },
    { id: "rural_woman", ar: "جلابية ريفية مصرية مشجرة وإيشارب", en: "colorful traditional Egyptian rural floral cotton dress and light headscarf" },
    { id: "police_officer", ar: "يونيفورم ظابط شرطة مصري رسمي", en: "authentic crisp white or dark Egyptian police officer formal uniform with rank insignia" },
    { id: "doctor_coat", ar: "بالطو طبيب أبيض وسماعة طبية", en: "crisp white medical doctor lab coat over formal shirt with stethoscope around neck" },
    { id: "lawyer_robe", ar: "روب محاماة أسود وبدلة رسمية", en: "formal black courtroom lawyer robe over white collared shirt and tie" },
    { id: "prison_wear", ar: "ملابس سجن / حبس احتياطي بيضاء", en: "plain white Egyptian remand prison uniform shirt, dramatic courtroom lighting" },
    { id: "hospital_patient", ar: "ملابس مريض مستشفى وبطانية", en: "light blue hospital patient gown sitting in modern hospital room" },
    { id: "evening_gown", ar: "فستان سهرة فاخر ومجوهرات", en: "elegant emerald green evening gown with subtle gold jewelry, high society gala" },
    { id: "casual_cairo", ar: "كاجوال قاهري عصري (قميص جينز وتيشيرت)", en: "modern trendy Cairo casual denim overshirt and crisp white tee" },
    { id: "casual_woman", ar: "بليزر كاجوال عصري وحجاب/تسريحة أنيقة", en: "stylish modern Cairo cream blazer over beige top, smart urban look" },
    { id: "rain_trench", ar: "معطف مطر طويل غامق (تحقيق وتشويق)", en: "dark charcoal rain trench coat with upturned collar, wet droplets, noir detective look" },
    { id: "home_pajama", ar: "ملابس بيتي مريحة (مشهد منزلي)", en: "comfortable cozy cotton home loungewear inside warm Egyptian apartment" },
    { id: "wedding_groom", ar: "بدلة عريس توكسيدو وبيبيونة", en: "black tuxedo wedding suit with bow tie and white lapel flower" },
    { id: "wedding_bride", ar: "فستان فرح أبيض وطرحة زفاف", en: "stunning white embroidered Egyptian bridal wedding dress with delicate veil" },
    { id: "pharaonic_royal", ar: "زي فرعوني ملكي وقلادة ذهبية", en: "ancient Egyptian royal pharaonic white linen robe with ornate gold collar and jewelry" },
    { id: "sport_tracksuit", ar: "تريننج رياضي عصري (مشهد جري/أكشن)", en: "modern dark athletic tracksuit jacket for action chase scene" },
  ];

  const SFX_LIST = [
    { id: "none", ico: "🔇", name: "بدون مؤثر صوتي" },
    { id: "dramatic_boom", ico: "💥", name: "ضربة درامية (Dramatic Boom)" },
    { id: "door_slam", ico: "🚪", name: "خبطة باب قوية" },
    { id: "gunshot", ico: "🔫", name: "طلقة رصاص / نار" },
    { id: "police_siren", ico: "🚓", name: "صفارة شرطة وإسعاف" },
    { id: "thunder_clap", ico: "⛈️", name: "رعد قوي ومطر" },
    { id: "heartbeat", ico: "💓", name: "دقات قلب سريعة (توتر)" },
    { id: "phone_ring", ico: "📞", name: "رنة تليفون درامية" },
    { id: "car_screech", ico: "🚗", name: "فرملة عربية حادة" },
    { id: "slap_hit", ico: "✋", name: "قلم / خبطة أكشن" },
    { id: "glass_break", ico: "🥃", name: "تكسير زجاج" },
    { id: "knife_whoosh", ico: "🗡️", name: "انتقال سريع (Cinema Whoosh)" },
    { id: "clock_tick", ico: "⏱️", name: "تكتكة ساعة (انتظار)" },
    { id: "hospital_beep", ico: "🏥", name: "جهاز قلب مستشفى" },
    { id: "crowd_gasp", ico: "😱", name: "صدمة / مفاجأة درامية" },
    { id: "comedy_boing", ico: "😂", name: "مؤثر كوميدي طريف" },
    { id: "wind_desert", ico: "🏜️", name: "رياح صحراء صعيدية" },
    { id: "camera_shutter", ico: "📸", name: "فلاش كاميرا / صحافة" },
  ];

  const MUSIC_MOODS = [
    { id: "none", name: "🔇 بدون موسيقى خلفية" },
    { id: "drama_tense", name: "🎻 تشويق ودراما رمضان" },
    { id: "saidi_oud", name: "🪕 عود ومقام صعيدي شرقي" },
    { id: "sad_ney", name: "🪈 ناي حزين ومؤثر" },
    { id: "action_drums", name: "🥁 طبول أكشن ومطاردة" },
    { id: "horror_drone", name: "👻 موسيقى رعب وغموض" },
    { id: "comedy_playful", name: "🎺 موسيقى كوميدية مرحة" },
    { id: "romance_strings", name: "💕 أوتار رومانسية هادئة" },
    { id: "shaabi_beat", name: "🪘 إيقاع حارة شعبي درامي" },
  ];

  const AUTO_SERIES_TEMPLATES = [
    {
      ico: "🏜️",
      title: "ملحمة صعيدية (تار وشرف)",
      prompt: "مسلسل صعيدي درامي تشويقي في قنا: شاب صعيدي راجع من السفر بعد ١٠ سنين عشان يكشف مين قتل أخوه ويواجه كبير البلد الشرير، مع أمه الصعيدية القوية وبنت عمه، وبتتغير ملابسهم بين جلباب الصعيد وبدل القاهرة.",
    },
    {
      ico: "🔥",
      title: "دراما حارة شعبية (الشقي والمعلم)",
      prompt: "مسلسل شعبي رمضاني في حارة بالقاهرة: شاب جدع بيقف قدام معلم حارة متسلط وصبي شقي مسجّل خطر عشان يحمي أمه ومحل والده، ومعاهم مُعلّمة حارة جريئة وحوارات شوارعية مصرية نارية.",
    },
    {
      ico: "🚓",
      title: "تشويق وتحقيق بوليسي",
      prompt: "مسلسل بوليسي تشويقي ليلي في القاهرة: ظابط مباحث حازم بيحقق مع رجل أعمال غني غامض ومحامية ذكية في جريمة اختفاء ملف سري وسط أمطار ومطاردات ومكالمات تليفون غامضة.",
    },
    {
      ico: "😂",
      title: "كوميديا عائلية مصرية",
      prompt: "مسلسل كوميدي عائلي مصري خفيف: شاب كوميدي بيعمل مصيبة كل يوم مع أمه المصرية الحنونة وأخته اللي لسانها طويل وأبوه الريفي الطيب، مواقف مضحكة وحوارات سريعة.",
    },
    {
      ico: "👻",
      title: "رعب مصري (القصر المهجور)",
      prompt: "مسلسل رعب وغموض مصري: دكتور شاب وصحفية جريئة وجدة حكيمة بيدخلوا قصر قديم في الصعيد لكشف سر لعنة مدفونة من ٥٠ سنة وسط ضباب ورعد ومفاجآت مرعبة.",
    },
    {
      ico: "🏺",
      title: "ملحمة فرعونية (سر المعبد)",
      prompt: "مسلسل تاريخي فرعوني سينمائي: أمير مصري شاب وكاهنة ذكية بيحبطوا مؤامرة وزير خائن في معبد الكرنك بالزي الفرعوني الذهبي وحوارات مهيبة.",
    },
  ];

  const FREE_VIDEO_HUB = [
    { name: "🥇 Kaggle Cloud GPU (32GB مجاني!)", badge: "٣٠ ساعة/أسبوع بدون فيزا", desc: "شغّل ملف kemet_free_gpu.ipynb على كرتين NVIDIA T4 مجانًا لتحريك الصور والـ Lip-Sync (MuseTalk + LivePortrait + LTX-Video) واربطه مباشر بتطبيق كميت!", url: "https://www.kaggle.com/code", type: "gpu" },
    { name: "🥈 Google Colab Free T4 GPU", badge: "مجاني بحساب Gmail", desc: "افتح نفس ملف السيرفر kemet_free_gpu.ipynb على Google Colab T4 مجانًا واحفظ حلقاتك على Google Drive!", url: "https://colab.research.google.com/", type: "gpu" },
    { name: "🥉 Hugging Face Spaces (ZeroGPU 48GB)", badge: "RTX 6000 مجاني يوميًا", desc: "شغّل Wan 2.2 و LTX-2.5 و LivePortrait و MuseTalk مباشرة من المتصفح مجانًا!", url: "https://huggingface.co/spaces?category=video-generation", type: "gpu" },
    { name: "🎬 Vidu Q4 (تثبيت الشخصيات)", badge: "أقوى تثبيت وجه مجاني", desc: "ارفع صورة الشخصية المثبّتة من كميت والصق البرومبت الجاهز لتحريك الممثل بنفس ملامحه!", url: "https://www.vidu.com/", type: "site" },
    { name: "✨ Dreamina (Seedance 2.5)", badge: "رصيد مجاني يتجدد يوميًا", desc: "توليد فيديو سينمائي واقعي من الصور برصيد يومي مجاني متجدد!", url: "https://dreamina.capcut.com/", type: "site" },
    { name: "🌊 Google Flow & Google Vids", badge: "٥٠ كريدت يومي + ٣ فيديوهات/شهر", desc: "تحريك الصور بالذكاء الصناعي مباشرة بحساب Google مجانًا!", url: "https://labs.google/fx/tools/flow", type: "site" },
    { name: "⚡ PixVerse AI", badge: "رصيد يومي سريع", desc: "تحريك صور الشخصيات بقوالب سينمائية ومؤثرات جاهزة مجانًا!", url: "https://app.pixverse.ai/", type: "site" },
    { name: "🎥 Hailuo AI (MiniMax)", badge: "حركة ممثلين واقعية", desc: "تحريك واقعي جدًا لتعبيرات الوش وحركة الكاميرا السينمائية!", url: "https://hailuoai.video/", type: "site" },
  ];

  window.KEMET_CATALOG = {
    VOICES,
    DIRECTOR_PRESETS,
    COLOR_LUTS,
    WEATHER_VFX,
    CAMERA_MOVES,
    ACOUSTIC_ENVS,
    WARDROBE_PRESETS,
    SFX_LIST,
    MUSIC_MOODS,
    AUTO_SERIES_TEMPLATES,
    FREE_VIDEO_HUB,
  };
})();
