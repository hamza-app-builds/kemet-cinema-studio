/* =========================================================================
 * 🎬 كتالوج كميت سينما AI v2.0 PRO — js/cinema-catalog.js
 * - 40 Numbered Egyptian Voices (20 Male M01–M20 + 20 Female F01–F20)
 * - 30 Ready Egyptian Character Templates
 * - 50 Egyptian & Cinematic Wardrobe Presets + 35 Scene Accessories & Conditions
 * - 60 Base Locations × 8 Times × 8 Moods = 3,840+ Combinatorial Filming Locations!
 * - 8 Real Cinema Framing Modes + 6 Dynamic Lighting Effects + 3 VFX Modes
 * - 12 Director Presets · 8 LUTs · 10 VFX · 18 Offline Foley SFX · 8 Music Moods
 * ========================================================================= */
(function () {
  "use strict";

  const VOICES = [
    // ===== 20 MALE EGYPTIAN VOICES (M01–M20) =====
    { id: "M01", num: "01", gender: "male", category: "مدينة", name: "M01 · بطل مدينة شاب (قاهري واثق)", dialect: "قاهري", tts: "ar-eg-m", rate: 1.0, detune: 0, lowGain: 2, midGain: 1, highGain: 2, grit: 0, sample: "اسمعني كويس يا صاحبي، اللي حصل النهارده مش هيعدي بالساهل أبدًا!" },
    { id: "M02", num: "02", gender: "male", category: "صعيدي", name: "M02 · كبير الصعيد / العمدة (جهوري وقور)", dialect: "صعيدي", tts: "ar-eg-m", rate: 0.87, detune: -260, lowGain: 9, midGain: 2, highGain: -2, grit: 0.08, sample: "اسمع يا ولدي، الدم عمره ما يبقى ميّه في بلدنا، وكلمة الكبير ما تنزلش الأرض واصل!" },
    { id: "M03", num: "03", gender: "male", category: "صعيدي", name: "M03 · شاب صعيدي ثائر (حماسي حاد)", dialect: "صعيدي", tts: "ar-eg-m", rate: 1.04, detune: -90, lowGain: 5, midGain: 4, highGain: 2, grit: 0.05, sample: "والله العظيم يا بوي لأجيب حق أخوي ولو هقف قدام الدنيا بحالها عاد!" },
    { id: "M04", num: "04", gender: "male", category: "شقي/مسجل", name: "M04 · شقي / بلطجي / مسجّل خطر (خشن مبحوح)", dialect: "شعبي شوارعي", tts: "ar-eg-m", rate: 0.96, detune: -180, lowGain: 6, midGain: 5, highGain: 4, grit: 0.32, sample: "فوق لنفسك يا زميلي عشان المنطقة دي ليها أسيادها، واللي يلعب معانا يزعل أوي!" },
    { id: "M05", num: "05", gender: "male", category: "شقي/مسجل", name: "M05 · معلم حارة / تاجر شعبي (عريض ومهيب)", dialect: "شعبي", tts: "ar-eg-m", rate: 0.90, detune: -210, lowGain: 8, midGain: 3, highGain: 1, grit: 0.16, sample: "الحتة دي كلها عارفة المعلم بتاعها، وانا كلامي سيف على رقبتي قبل رقبة أي حد!" },
    { id: "M06", num: "06", gender: "male", category: "ريفي", name: "M06 · فلاح / راجل ريفي طيب (دافي وهادي)", dialect: "ريفي", tts: "ar-eg-m", rate: 0.92, detune: -40, lowGain: 4, midGain: 3, highGain: -1, grit: 0, sample: "يا عم صلي على النبي بس، الأرض دي خيرها علينا كلنا وبكرة ربنا يفرجها من عنده." },
    { id: "M07", num: "07", gender: "male", category: "رسمي", name: "M07 · ظابط شرطة / محقق (حازم وقاطع)", dialect: "قاهري رسمي", tts: "ar-eg-m", rate: 1.06, detune: -70, lowGain: 3, midGain: 5, highGain: 4, grit: 0.04, sample: "انت متهم في قضية كبيرة، ويا ريت تقول الحقيقة دلوقتي بدل ما تضيع نفسك!" },
    { id: "M08", num: "08", gender: "male", category: "كبير/حكيم", name: "M08 · جد / راجل عجوز حكيم (بطيء عميق)", dialect: "مصري أصيل", tts: "ar-eg-m", rate: 0.80, detune: -300, lowGain: 7, midGain: -1, highGain: -4, grit: 0.12, sample: "يا ابني الدنيا دوّارة، واللي زرع شوك لازم في يوم هيدوس عليه." },
    { id: "M09", num: "09", gender: "male", category: "كوميدي", name: "M09 · شاب كوميدي / خفيف الدم (سريع ومرح)", dialect: "قاهري شبابي", tts: "ar-eg-m", rate: 1.15, detune: 140, lowGain: -1, midGain: 4, highGain: 4, grit: 0, sample: "يا عم اهدى بس ده أنا كنت بهزر معاك، إنت قفشت كده ليه على الصبح؟!" },
    { id: "M10", num: "10", gender: "male", category: "مدينة", name: "M10 · رجل أعمال / شرير أنيق (بارد ومخيف)", dialect: "قاهري راقي", tts: "ar-eg-m", rate: 0.93, detune: -140, lowGain: 5, midGain: 2, highGain: 3, grit: 0.03, sample: "إنت فاكر إنك تقدر تقف في طريقي؟ أنا اشتريت كل حاجة قبل ما إنت تصحى من النوم." },
    { id: "M11", num: "11", gender: "male", category: "رسمي", name: "M11 · دكتور / أستاذ جامعي (متزن ومثقف)", dialect: "فصيح مصري", tts: "ar-eg-m", rate: 0.98, detune: 30, lowGain: 2, midGain: 3, highGain: 2, grit: 0, sample: "التحاليل أثبتت إن الحالة مستقرة، بس محتاجين نتابع معاه خلال الأربع وعشرين ساعة الجايين." },
    { id: "M12", num: "12", gender: "male", category: "شقي/مسجل", name: "M12 · صبي قهوة / واد صايع شقي (سريع وحاد)", dialect: "شعبي شوارعي", tts: "ar-eg-m", rate: 1.14, detune: 110, lowGain: 1, midGain: 6, highGain: 5, grit: 0.22, sample: "خالصانة بشياكة يا زميلي، السكة مفتوحة والرجالة كلها مستنية الإشارة بتاعتك!" },
    { id: "M13", num: "13", gender: "male", category: "إسكندراني", name: "M13 · شاب إسكندراني جدع (بحري أصيل)", dialect: "إسكندراني", tts: "ar-eg-m", rate: 1.05, detune: 40, lowGain: 3, midGain: 4, highGain: 3, grit: 0.04, sample: "أيووه يا عم الناس! إسكندرية كلها في ضهرك ومحدش يقدر يمس شعرة منك!" },
    { id: "M14", num: "14", gender: "male", category: "سواحلي", name: "M14 · راجل سواحلي / بورسعيدي (حماسي وجريء)", dialect: "بورسعيدي", tts: "ar-eg-m", rate: 1.08, detune: -30, lowGain: 4, midGain: 5, highGain: 3, grit: 0.08, sample: "يا عمنا إحنا ولاد البحر، نعرف الموج العالي منين قبل ما ييجي!" },
    { id: "M15", num: "15", gender: "male", category: "بدوي", name: "M15 · شيخ قبيلة بدوي (سيناء ومطروح — فخم)", dialect: "بدوي مصري", tts: "ar-eg-m", rate: 0.86, detune: -240, lowGain: 8, midGain: 2, highGain: 0, grit: 0.06, sample: "الضيف في بيتنا له الأمان، والغدر ما هو من شيم الرجال في الصحرا!" },
    { id: "M16", num: "16", gender: "male", category: "راوي", name: "M16 · الراوي السينمائي (صوت الإعلان والتتر!)", dialect: "فصيح سينمائي", tts: "ar-eg-m", rate: 0.89, detune: -290, lowGain: 10, midGain: 3, highGain: 3, grit: 0.06, sample: "في ليلة لا تشبه أي ليلة… يبدأ الصراع الأكبر الذي سيغيّر مصير الجميع!" },
    { id: "M17", num: "17", gender: "male", category: "رسمي", name: "M17 · محامي حاد / وكيل نيابة (خطابي وقوي)", dialect: "قاهري رسمي", tts: "ar-eg-m", rate: 1.03, detune: -110, lowGain: 5, midGain: 6, highGain: 4, grit: 0.02, sample: "سيادة القاضي، عندي المستند اللي بيدين المتهم قدام المحكمة كلها!" },
    { id: "M18", num: "18", gender: "male", category: "شقي/مسجل", name: "M18 · سائق ميكروباص / توكتوك (سريع شعبي)", dialect: "شعبي", tts: "ar-eg-m", rate: 1.18, detune: 80, lowGain: 2, midGain: 6, highGain: 5, grit: 0.18, sample: "اركب يا أسطى بسرعة، البلد مقلوبة ورا والشارع ده مسدود من أوله لآخره!" },
    { id: "M19", num: "19", gender: "male", category: "كبير/حكيم", name: "M19 · شيخ وإمام مسجد وقور (هادي ومؤثر)", dialect: "فصيح هادي", tts: "ar-eg-m", rate: 0.85, detune: -160, lowGain: 6, midGain: 2, highGain: -2, grit: 0, sample: "يا بنيّ، العفو عند المقدرة من شيم الكبار، والظلم ظلمات يوم القيامة." },
    { id: "M20", num: "20", gender: "male", category: "طفل", name: "M20 · طفل مصري شقي (صوت ولد صغير)", dialect: "قاهري أطفال", tts: "ar-eg-f", rate: 1.16, detune: 260, lowGain: -3, midGain: 3, highGain: 6, grit: 0, sample: "يا بابا الحقني! الراجل الغريب ده دخل الجنينة وكان بيدور على الصندوق!" },

    // ===== 20 FEMALE EGYPTIAN VOICES (F01–F20) =====
    { id: "F01", num: "21", gender: "female", category: "مدينة", name: "F01 · بطلة مدينة شابة (قاهرية عصرية رقيقة)", dialect: "قاهري", tts: "ar-eg-f", rate: 1.0, detune: 0, lowGain: 1, midGain: 2, highGain: 2, grit: 0, sample: "أنا مش هسكت تاني، من حقي أعرف الحقيقة كاملة دلوقتي قبل ما أمشي!" },
    { id: "F02", num: "22", gender: "female", category: "مدينة", name: "F02 · أم مصرية حنونة (دافية وقريبة للقلب)", dialect: "مصري أصيل", tts: "ar-eg-f", rate: 0.90, detune: -110, lowGain: 5, midGain: 3, highGain: -1, grit: 0, sample: "يا ضنايا يا ابني، قلبي مش مطمن عليك، أوعدني إنك مش هتروح هناك لوحدك!" },
    { id: "F03", num: "23", gender: "female", category: "صعيدي", name: "F03 · ست صعيدية قوية / كبيرة العيلة (حاسمة)", dialect: "صعيدي", tts: "ar-eg-f", rate: 0.88, detune: -180, lowGain: 7, midGain: 4, highGain: 0, grit: 0.08, sample: "البيت ده ليه أصول يا ولاد، واللي يكسر كلمتي ما يلزمنيش واصل!" },
    { id: "F04", num: "24", gender: "female", category: "صعيدي", name: "F04 · بنت صعيدية شابة (عاطفية وحساسة)", dialect: "صعيدي", tts: "ar-eg-f", rate: 0.96, detune: 80, lowGain: 1, midGain: 3, highGain: 2, grit: 0, sample: "بالله عليك يا خوي ما تسيبنيش وحدي، أنا ماليش غيرك في الدنيا دي عاد!" },
    { id: "F05", num: "25", gender: "female", category: "ريفي", name: "F05 · ست ريفية / فلاحة طيبة (بسيطة ودافية)", dialect: "ريفي", tts: "ar-eg-f", rate: 0.94, detune: -40, lowGain: 4, midGain: 3, highGain: 0, grit: 0, sample: "يا ساتر يا رب، إيه اللي جاب الغريب ده بلدنا دلوقتي؟ استرها معانا يا رب!" },
    { id: "F06", num: "26", gender: "female", category: "شقي/مسجل", name: "F06 · مُعلّمة حارة / ست شعبية حادة (جريئة)", dialect: "شعبي", tts: "ar-eg-f", rate: 1.07, detune: -140, lowGain: 5, midGain: 6, highGain: 4, grit: 0.24, sample: "لأ يا عنيا فوق لنفسك! إنت متعرفش أنا مين ولا إيه؟ ده أنا أوقفلك الشارع كله!" },
    { id: "F07", num: "27", gender: "female", category: "شقي/مسجل", name: "F07 · بنت شقية / نصّابة جريئة (ماكرة وسريعة)", dialect: "شعبي شوارعي", tts: "ar-eg-f", rate: 1.12, detune: 60, lowGain: 2, midGain: 5, highGain: 4, grit: 0.15, sample: "اللعبة دي لعبتي أنا يا برنس، والفلوس كلها بقت في جيبي خلاص!" },
    { id: "F08", num: "28", gender: "female", category: "مدينة", name: "F08 · سيدة مجتمع راقية / شريرة (باردة ومستفزة)", dialect: "قاهري راقي", tts: "ar-eg-f", rate: 0.91, detune: -90, lowGain: 3, midGain: 2, highGain: 4, grit: 0.03, sample: "بجد صعبان عليّا حالك، إنتي فاكرة إنك ممكن تاخدي مكاني في الشركة دي؟" },
    { id: "F09", num: "29", gender: "female", category: "كبير/حكيم", name: "F09 · جدة / ست كبيرة حكيمة (هادية وبطيئة)", dialect: "مصري أصيل", tts: "ar-eg-f", rate: 0.81, detune: -230, lowGain: 6, midGain: 0, highGain: -3, grit: 0.1, sample: "اسمعي كلام ستك يا بنتي، السر اللي اتدفن من عشرين سنة آن الأوان يطلع للنور." },
    { id: "F10", num: "30", gender: "female", category: "كوميدي", name: "F10 · بنت كوميدية / لسانها طويل (سريعة ومرحة)", dialect: "قاهري شبابي", tts: "ar-eg-f", rate: 1.16, detune: 170, lowGain: -1, midGain: 4, highGain: 5, grit: 0, sample: "يا لهوي! إنت نسيت عيد ميلادي تاني؟ طب والله ما أنا طابخة النهارده!" },
    { id: "F11", num: "31", gender: "female", category: "رسمي", name: "F11 · طبيبة / محامية (رسمية وقوية)", dialect: "فصيح مصري", tts: "ar-eg-f", rate: 1.01, detune: -30, lowGain: 2, midGain: 4, highGain: 3, grit: 0, sample: "بصفتي محامية الدفاع، عندي دليل قاطع هيقلب موازين القضية كلها دلوقتي!" },
    { id: "F12", num: "32", gender: "female", category: "ريفي", name: "F12 · بنت ريفية شابة (بريئة وعفوية)", dialect: "ريفي", tts: "ar-eg-f", rate: 1.03, detune: 130, lowGain: 0, midGain: 3, highGain: 3, grit: 0, sample: "يا ماما الحقيني، القطر وصل المحطة وأخويا لسه ما رجعش من الغيط!" },
    { id: "F13", num: "33", gender: "female", category: "إسكندراني", name: "F13 · ست إسكندرانية جدعة (بحري صريحة)", dialect: "إسكندراني", tts: "ar-eg-f", rate: 1.06, detune: -20, lowGain: 3, midGain: 4, highGain: 3, grit: 0.05, sample: "اسمعني بقى يا سيدي، إحنا في إسكندرية بنقول الحق في الوش ما بنلفش وندور!" },
    { id: "F14", num: "34", gender: "female", category: "رعب", name: "F14 · عرافة / دجالة غامضة (صوت رعب همسي)", dialect: "غامض", tts: "ar-eg-f", rate: 0.80, detune: -260, lowGain: 6, midGain: 1, highGain: -3, grit: 0.22, sample: "الباب اللي فتحتوه الليلة عمره ما هيتقفل تاني… اللعنة بدأت خلاص!" },
    { id: "F15", num: "35", gender: "female", category: "رسمي", name: "F15 · مذيعة أخبار وتلفزيون (واضحة وسريعة)", dialect: "إعلامي مصري", tts: "ar-eg-f", rate: 1.08, detune: 20, lowGain: 1, midGain: 5, highGain: 5, grit: 0, sample: "خبر عاجل يأتيكم الآن: القبض على أكبر شبكة تهريب آثار في قلب القاهرة!" },
    { id: "F16", num: "36", gender: "female", category: "مدينة", name: "F16 · ممرضة طوارئ / دكتورة شابة (متعاطفة)", dialect: "قاهري", tts: "ar-eg-f", rate: 1.04, detune: 50, lowGain: 1, midGain: 3, highGain: 3, grit: 0, sample: "يا دكتور النبض بينزل بسرعة، محتاجين ننقل المريض أوضة العمليات حالًا!" },
    { id: "F17", num: "37", gender: "female", category: "بدوي", name: "F17 · فتاة بدوية (هادئة وقوية)", dialect: "بدوي مصري", tts: "ar-eg-f", rate: 0.92, detune: -60, lowGain: 3, midGain: 3, highGain: 1, grit: 0, sample: "القمر الليلة مكتمل يا خوي، واللي تايه في الصحرا مش هيلاقي طريقه بدوننا." },
    { id: "F18", num: "38", gender: "female", category: "راوي", name: "F18 · راوية درامية (صوت ذكريات ومشاعر)", dialect: "فصيح ناعم", tts: "ar-eg-f", rate: 0.88, detune: -70, lowGain: 4, midGain: 2, highGain: 1, grit: 0, sample: "مرت عشر سنوات، وما زالت تلك الليلة محفورة في ذاكرة كل من عاشها…" },
    { id: "F19", num: "39", gender: "female", category: "شقي/مسجل", name: "F19 · جارة فضولية / ست حارة سريعة (نميمة)", dialect: "شعبي", tts: "ar-eg-f", rate: 1.20, detune: 110, lowGain: 0, midGain: 6, highGain: 5, grit: 0.12, sample: "إنتي ما سمعتيش اللي حصل في الدور التالت؟ ده البوليس كان لسه هنا من دقيقة!" },
    { id: "F20", num: "40", gender: "female", category: "طفل", name: "F20 · طفلة مصرية بريئة (صوت بنت صغيرة)", dialect: "قاهري أطفال", tts: "ar-eg-f", rate: 1.14, detune: 320, lowGain: -4, midGain: 2, highGain: 7, grit: 0, sample: "يا ماما أنا خايفة، الصوت اللي جاي من الأوضة المقفولة مش راضي يسكت!" },
  ];

  // 30 One-Click Ready Egyptian Character Templates!
  const CAST_TEMPLATES = [
    { name: "منصور الصعيدي", role: "بطل صعيدي شهم", gender: "male", dialect: "صعيدي", voiceId: "M03", outfit: "جلباب صعيدي أسود وشال وعمة", outfitEn: "black Upper Egyptian galabeya, wool shawl, white turban", dna: "31-year-old Upper Egyptian man, sharp determined eyes, dark trimmed beard, warm olive skin" },
    { name: "الحاج غنيم", role: "كبير الصعيد المتسلط", gender: "male", dialect: "صعيدي", voiceId: "M02", outfit: "جلباب صعيدي بيج وعباءة بنية", outfitEn: "luxurious beige Upper Egyptian galabeya, brown cloak, white turban", dna: "58-year-old imposing Upper Egyptian patriarch, thick mustache, piercing stern gaze" },
    { name: "المعلم جابر", role: "كبير الحارة الشعبية", gender: "male", dialect: "شعبي", voiceId: "M05", outfit: "جلباب بلدي حارة وصديري وشال", outfitEn: "Cairo alley baladi galabeya with waistcoat and scarf", dna: "50-year-old charismatic Cairo alley boss, thick mustache, gold ring, commanding presence" },
    { name: "شيكا المسجّل", role: "شقي / بلطجي شوارعي", gender: "male", dialect: "شعبي شوارعي", voiceId: "M04", outfit: "جاكيت جلد أسود وتيشيرت وسلسلة", outfitEn: "rugged black leather jacket over dark tee, Cairo street tough guy", dna: "29-year-old gritty Cairo street enforcer, eyebrow scar, buzz cut, intense look" },
    { name: "المقدم طارق", role: "ظابط مباحث حازم", gender: "male", dialect: "قاهري رسمي", voiceId: "M07", outfit: "يونيفورم ظابط شرطة مصري", outfitEn: "crisp Egyptian police officer formal uniform", dna: "36-year-old sharp Egyptian police detective, neat short hair, focused intense eyes" },
    { name: "كمال بيه", role: "رجل أعمال شرير أنيق", gender: "male", dialect: "قاهري راقي", voiceId: "M10", outfit: "بدلة سوداء فخمة وتيرتل نك", outfitEn: "sleek all-black luxury tailored suit with turtleneck", dna: "49-year-old cold wealthy Egyptian tycoon, silver-streaked hair, sharp jawline" },
    { name: "عم حسن الفلاح", role: "فلاح ريفي طيب", gender: "male", dialect: "ريفي", voiceId: "M06", outfit: "جلباب فلاحي ريفي وطاقية", outfitEn: "cotton Egyptian countryside farmer galabeya and woven skullcap", dna: "55-year-old kind Egyptian rural farmer, weathered warm smile, gentle eyes" },
    { name: "الجد محمود", role: "جد حكيم وحافظ الأسرار", gender: "male", dialect: "مصري أصيل", voiceId: "M08", outfit: "جلباب منزلي دافئ ونضارة طبية", outfitEn: "cozy traditional Egyptian elder robe with round glasses", dna: "72-year-old wise Egyptian grandfather, white beard, kind deep eyes" },
    { name: "كريم الكوميدي", role: "شاب كوميدي خفيف الدم", gender: "male", dialect: "قاهري شبابي", voiceId: "M09", outfit: "قميص جينز وتيشيرت شبابي", outfitEn: "trendy Cairo casual denim overshirt and white tee", dna: "26-year-old cheerful Egyptian young man, playful expression, neat wavy hair" },
    { name: "د. شريف", role: "طبيب جراح مثقف", gender: "male", dialect: "فصيح مصري", voiceId: "M11", outfit: "بالطو طبيب أبيض وسماعة", outfitEn: "crisp white medical doctor coat with stethoscope", dna: "35-year-old calm Egyptian surgeon, clean shaven, trustworthy face" },
    { name: "بُندق صبي القهوة", role: "واد صايع وسريع الكلام", gender: "male", dialect: "شعبي شوارعي", voiceId: "M12", outfit: "تيشيرت شعبي وسديري وكاب", outfitEn: "street casual Cairo cafe helper tee and cap", dna: "23-year-old skinny clever Cairo street kid, mischievous grin" },
    { name: "حمادة الإسكندراني", role: "شاب إسكندراني جدع", gender: "male", dialect: "إسكندراني", voiceId: "M13", outfit: "جاكيت جينز بحري وتيشيرت", outfitEn: "Alexandria coastal denim jacket and casual tee", dna: "28-year-old handsome Alexandrian Egyptian man, windblown hair, friendly confident gaze" },
    { name: "الشيخ سالم البدوي", role: "شيخ قبيلة بدوي", gender: "male", dialect: "بدوي مصري", voiceId: "M15", outfit: "ثوب بدوي وشماغ وعقال", outfitEn: "traditional Sinai Bedouin robe with patterned headscarf and agal", dna: "56-year-old dignified Sinai Bedouin tribal elder, deep wise eyes, grey beard" },
    { name: "الراوي السينمائي", role: "المعلق الصوتي للتتر والبرومو", gender: "male", dialect: "فصيح سينمائي", voiceId: "M16", outfit: "بدلة كلاسيك داكنة", outfitEn: "classic dark cinematic suit in moody studio light", dna: "45-year-old dramatic narrator silhouette in warm cinema spotlight" },
    { name: "الأستاذ عادل", role: "محامي دفاع حاد", gender: "male", dialect: "قاهري رسمي", voiceId: "M17", outfit: "روب محاماة أسود وبدلة", outfitEn: "formal black courtroom lawyer robe over white shirt and tie", dna: "42-year-old sharp Egyptian courtroom attorney, glasses, fierce intelligence" },
    { name: "أحمد (الطفل)", role: "طفل مصري ذكي وشقي", gender: "male", dialect: "قاهري أطفال", voiceId: "M20", outfit: "تيشيرت أطفال ملون وجينز", outfitEn: "cute 8-year-old Egyptian boy wearing striped cotton t-shirt", dna: "8-year-old Egyptian boy, big expressive brown eyes, curly dark hair" },
    { name: "سلمى (البطلة)", role: "بطلة مدينة شابة", gender: "female", dialect: "قاهري", voiceId: "F01", outfit: "بليزر كاجوال عصري", outfitEn: "stylish modern Cairo cream blazer over beige top", dna: "27-year-old beautiful Egyptian woman, expressive dark eyes, confident modern look" },
    { name: "أم كريم", role: "أم مصرية حنونة", gender: "female", dialect: "مصري أصيل", voiceId: "F02", outfit: "جلابية بيتي وطرحة ناعمة", outfitEn: "warm modest Egyptian mother home dress and soft headscarf", dna: "52-year-old warm compassionate Egyptian mother, gentle eyes" },
    { name: "الشيخة نفيسة", role: "كبيرة العيلة الصعيدية", gender: "female", dialect: "صعيدي", voiceId: "F03", outfit: "عباءة صعيدي سوداء مطرزة", outfitEn: "modest black embroidered Upper Egyptian abaya and dark headscarf", dna: "54-year-old dignified commanding Upper Egyptian matriarch, intense eyes" },
    { name: "وردة الصعيدية", role: "بنت صعيدية شابة", gender: "female", dialect: "صعيدي", voiceId: "F04", outfit: "عباءة صعيدية ملونة وطرحة", outfitEn: "graceful Upper Egyptian modest embroidered dress and shawl", dna: "23-year-old graceful Upper Egyptian young woman, warm dark eyes" },
    { name: "خالة فاطمة", role: "ست ريفية طيبة", gender: "female", dialect: "ريفي", voiceId: "F05", outfit: "جلابية ريفية مشجرة وإيشارب", outfitEn: "colorful traditional Egyptian rural floral dress and headscarf", dna: "48-year-old cheerful Egyptian countryside woman, warm welcoming smile" },
    { name: "المُعلّمة رضا", role: "ست شعبية حادة وقوية", gender: "female", dialect: "شعبي", voiceId: "F06", outfit: "عباية شعبية وذهب وطرحة", outfitEn: "vibrant Cairo neighborhood embroidered abaya and gold bangles", dna: "44-year-old bold charismatic Cairo neighborhood matriarch, fierce dark eyes" },
    { name: "بوسي الشقية", role: "بنت شقية جريئة وماكرة", gender: "female", dialect: "شعبي شوارعي", voiceId: "F07", outfit: "جاكيت جلد عصري وكاجوال", outfitEn: "edgy modern Cairo street leather jacket and dark top", dna: "25-year-old bold clever Egyptian young woman, sharp sly gaze" },
    { name: "هالة هانم", role: "سيدة مجتمع راقية شريرة", gender: "female", dialect: "قاهري راقي", voiceId: "F08", outfit: "فستان سهرة فاخر ومجوهرات", outfitEn: "luxury emerald green evening gown with gold jewelry", dna: "43-year-old aristocratic icy Egyptian businesswoman, sharp cheekbones, glamorous" },
    { name: "تيتة زينب", role: "جدة حكيمة", gender: "female", dialect: "مصري أصيل", voiceId: "F09", outfit: "عباءة منزلية دافئة وشال", outfitEn: "cozy traditional Egyptian grandmother dress and warm shawl", dna: "70-year-old loving wise Egyptian grandmother, silver-rimmed glasses" },
    { name: "نور الكوميدية", role: "أخت كوميدية لسانها طويل", gender: "female", dialect: "قاهري شبابي", voiceId: "F10", outfit: "كاجوال ألوان مبهجة", outfitEn: "bright cheerful Cairo casual oversized shirt", dna: "23-year-old funny expressive Egyptian young woman, lively eyes" },
    { name: "الأستاذة مريم", role: "محامية / طبيبة ناجحة", gender: "female", dialect: "فصيح مصري", voiceId: "F11", outfit: "بدلة رسمية / بالطو أبيض", outfitEn: "tailored dark formal female blazer or crisp white coat", dna: "33-year-old articulate professional Egyptian woman, poised expression" },
    { name: "العرافة أم هاشم", role: "عرافة غامضة (رعب وتشويق)", gender: "female", dialect: "غامض", voiceId: "F14", outfit: "عباءة سوداء قديمة وغطاء رأس", outfitEn: "mysterious tattered dark hooded cloak in candlelit shadow", dna: "62-year-old eerie mysterious Egyptian fortune teller, piercing kohl-lined eyes" },
    { name: "المذيعة رنا", role: "مذيعة أخبار وتغطية حية", gender: "female", dialect: "إعلامي مصري", voiceId: "F15", outfit: "بليزر رسمي وميكروفون قناة", outfitEn: "sleek TV news anchor blazer holding broadcast microphone", dna: "30-year-old polished Egyptian TV news presenter, studio key light" },
    { name: "جنى (الطفلة)", role: "طفلة مصرية بريئة", gender: "female", dialect: "قاهري أطفال", voiceId: "F20", outfit: "فستان أطفال ملون لطيف", outfitEn: "cute 7-year-old Egyptian girl in pastel cotton dress", dna: "7-year-old sweet Egyptian girl, bright curious eyes, pigtails" },
  ];

  // 50 Egyptian & Cinematic Wardrobe Presets!
  const WARDROBE_PRESETS = [
    { id: "saidi_black", ar: "جلباب صعيدي أسود وشال صوف وعمة", en: "traditional dark black Upper Egyptian galabeya, wool scarf over shoulder, white turban" },
    { id: "saidi_beige", ar: "جلباب صعيدي بيج فاتح وعمة بيضاء", en: "traditional cream beige Upper Egyptian linen galabeya and crisp white turban" },
    { id: "saidi_cloak", ar: "عباءة صعيدي بنية فخمة للعمد والكبار", en: "heavy dark brown wool Upper Egyptian chieftain bisht cloak over galabeya and turban" },
    { id: "saidi_woman", ar: "عباءة صعيدي سوداء مطرزة وطرحة", en: "modest black embroidered Upper Egyptian abaya and matching dark headscarf" },
    { id: "saidi_girl", ar: "فستان صعيدي مطرز بألوان دافئة وشال", en: "traditional Upper Egyptian embroidered modest dress with patterned scarf" },
    { id: "suit_navy", ar: "بدلة رسمية كحلي وقميص أبيض وكرفتة", en: "tailored navy blue luxury business suit, white dress shirt, silk tie" },
    { id: "suit_black", ar: "بدلة سوداء فخمة وتيرتل نك (شرير/رجل أعمال)", en: "sleek all-black tailored luxury suit with black turtleneck" },
    { id: "suit_grey", ar: "بدلة رمادي كلاسيك بصديري", en: "classic three-piece charcoal grey suit with waistcoat" },
    { id: "suit_white", ar: "بدلة بيضاء صيفية (شرم الشيخ/الساحل)", en: "luxury crisp white linen summer suit on yacht" },
    { id: "shaabi_leather", ar: "جاكيت جلد أسود وتيشيرت وسلسلة (شقي/حارة)", en: "rugged black leather jacket over dark crewneck shirt, Cairo street tough guy" },
    { id: "shaabi_galabeya", ar: "جلباب بلدي حارة وصديري وشال", en: "authentic Cairo alley traditional baladi galabeya with waistcoat and scarf" },
    { id: "shaabi_woman", ar: "عباية شعبية ملونة وذهب وطرحة (مُعلّمة حارة)", en: "vibrant Egyptian neighborhood embroidered abaya, styled headscarf, gold bangles" },
    { id: "shaabi_vest", ar: "تيشيرت حارة وجاكيت جينز مقطّع", en: "edgy Cairo street distressed denim jacket over black t-shirt" },
    { id: "rural_man", ar: "جلباب فلاحي ريفي وطاقية", en: "simple cotton Egyptian countryside farmer galabeya and woven skullcap" },
    { id: "rural_woman", ar: "جلابية ريفية مصرية مشجرة وإيشارب", en: "colorful traditional Egyptian rural floral cotton dress and light headscarf" },
    { id: "bedouin_man", ar: "ثوب بدوي سيناوي وشماغ وعقال", en: "authentic Sinai Bedouin robe with red-white shemagh and black agal" },
    { id: "bedouin_woman", ar: "ثوب بدوي مطرز بألوان الصحراء", en: "traditional embroidered Sinai Bedouin dress with silver coin veil" },
    { id: "alex_casual", ar: "جاكيت بحري وتيشيرت مقلّم (إسكندراني)", en: "Alexandria coastal navy windbreaker over striped shirt" },
    { id: "police_white", ar: "يونيفورم ظابط شرطة مصري صيفي أبيض", en: "authentic crisp white Egyptian police officer formal uniform with rank insignia" },
    { id: "police_black", ar: "زي قوات خاصة / عمليات سوداء وتكتيكال", en: "black tactical SWAT special forces uniform with vest" },
    { id: "detective_trench", ar: "معطف مطر طويل غامق (تحقيق وتشويق)", en: "dark charcoal detective rain trench coat with upturned collar" },
    { id: "doctor_coat", ar: "بالطو طبيب أبيض وسماعة طبية", en: "crisp white medical doctor lab coat over formal shirt with stethoscope" },
    { id: "surgeon_scrubs", ar: "زي عمليات جراحي أزرق وكمامة", en: "blue surgical scrubs uniform with surgical cap and mask around neck" },
    { id: "nurse_uniform", ar: "زي تمريض مستشفى أبيض وأزرق", en: "clean modern hospital nurse scrubs uniform with ID badge" },
    { id: "lawyer_robe", ar: "روب محاماة أسود وبدلة رسمية", en: "formal black courtroom lawyer robe over white collared shirt and tie" },
    { id: "judge_robe", ar: "وشاح قاضي مصري رسمي في المحكمة", en: "Egyptian courtroom judge formal dark suit with green-gold judicial sash" },
    { id: "prison_white", ar: "ملابس حبس احتياطي بيضاء (سجن)", en: "plain white Egyptian remand prison uniform shirt" },
    { id: "prison_blue", ar: "ملابس سجن زرقاء", en: "faded blue prison inmate shirt uniform, dramatic cell lighting" },
    { id: "hospital_patient", ar: "ملابس مريض مستشفى وبطانية", en: "light blue hospital patient gown" },
    { id: "evening_emerald", ar: "فستان سهرة زمردي فاخر ومجوهرات", en: "elegant emerald green evening gown with gold jewelry, high society gala" },
    { id: "evening_red", ar: "فستان سهرة أحمر سينمائي", en: "glamorous deep crimson evening gown, red carpet luxury lighting" },
    { id: "evening_black", ar: "فستان سهرة أسود كلاسيك", en: "timeless black velvet evening dress with pearl earrings" },
    { id: "casual_cairo", ar: "كاجوال قاهري عصري (قميص جينز وتيشيرت)", en: "modern trendy Cairo casual denim overshirt and crisp white tee" },
    { id: "casual_hoodie", ar: "هودي شبابي غامق (مشهد هروب/ليل)", en: "dark charcoal oversized hoodie with hood up, mysterious night escape" },
    { id: "casual_woman", ar: "بليزر كاجوال بيج أنيق", en: "stylish modern Cairo cream blazer over beige top" },
    { id: "office_woman", ar: "بدلة عمل نسائية كحلي رسمية", en: "tailored navy women executive business blazer and white blouse" },
    { id: "home_pajama", ar: "ملابس بيتي مريحة (مشهد منزلي)", en: "comfortable cozy cotton Egyptian home loungewear" },
    { id: "home_galabeya", ar: "جلابية بيتي شتوي دافية وشال", en: "warm cozy winter home galabeya with knitted shawl" },
    { id: "wedding_groom", ar: "بدلة عريس توكسيدو وبيبيونة", en: "black tuxedo wedding suit with bow tie and lapel flower" },
    { id: "wedding_bride", ar: "فستان فرح أبيض وطرحة زفاف", en: "stunning white embroidered Egyptian bridal wedding dress with veil" },
    { id: "mourning_black", ar: "ملابس عزاء وحداد سوداء كاملة", en: "solemn all-black Egyptian mourning attire" },
    { id: "pharaonic_royal", ar: "زي فرعوني ملكي وقلادة ذهبية", en: "ancient Egyptian royal pharaonic white linen robe with ornate gold collar" },
    { id: "mamluk_warrior", ar: "درع وعباءة محارب مملوكي تاريخي", en: "historical Egyptian Mamluk warrior embroidered tunic and leather armor" },
    { id: "mechanic_oil", ar: "أوفرول ورشة ميكانيكا متسخ بالشحم", en: "grease-stained blue auto mechanic workshop coveralls" },
    { id: "chef_apron", ar: "زي شيف / مطعم أبيض ومريلة", en: "crisp white chef jacket and black apron" },
    { id: "sport_tracksuit", ar: "تريننج رياضي عصري (مشهد جري/أكشن)", en: "modern dark athletic tracksuit jacket for action chase" },
    { id: "winter_coat", ar: "بالطو صوف شتوي وكوفية", en: "thick camel wool winter overcoat and knitted scarf" },
    { id: "horror_cloak", ar: "عباءة غامضة داكنة بغطاء رأس", en: "eerie dark vintage hooded cloak in foggy horror setting" },
    { id: "scifi_cairo", ar: "بدلة مستقبلية نيون (القاهرة 2090)", en: "futuristic sleek cyberpunk tactical jacket with subtle amber LED seams" },
    { id: "summer_beach", ar: "قميص صيفي مفتوح (مشهد شاطئ وساحل)", en: "breezy coastal linen summer shirt by the Mediterranean sea" },
  ];

  // 35 Scene Accessories & Realistic Actor Conditions (Applied with Face Lock!)
  const ACCESSORY_PRESETS = [
    { id: "none", ar: "بدون إكسسوار إضافي", en: "" },
    { id: "sunglasses", ar: "🕶️ نظارة شمس سوداء فخمة", en: "wearing sleek dark black sunglasses" },
    { id: "glasses_med", ar: "👓 نظارة طبية كلاسيك", en: "wearing classic thin-frame eyeglasses" },
    { id: "saidi_shawl", ar: "🧣 شال صعيدي على الكتف", en: "with traditional patterned Upper Egyptian wool shawl draped over shoulder" },
    { id: "saidi_stick", ar: "🦯 عصا / شوم صعيدي في يده", en: "holding a traditional wooden Upper Egyptian nabboot cane" },
    { id: "tasbih", ar: "📿 سبحة كهرمان في يده", en: "holding amber prayer beads (misbaha) in hand" },
    { id: "briefcase", ar: "💼 شنطة جلد / شنطة فلوس", en: "carrying a heavy black leather briefcase" },
    { id: "gold_watch", ar: "⌚ ساعة ذهبية فاخرة وخاتم", en: "wearing luxury gold wristwatch and signet ring" },
    { id: "gold_jewelry", ar: "💎 غوايش ذهب وحلي مصرية", en: "wearing traditional Egyptian gold bangles and earrings" },
    { id: "coffee_cup", ar: "☕ فنجان قهوة مصري", en: "holding a small traditional Egyptian coffee cup" },
    { id: "tea_glass", ar: "🫖 كوباية شاي على القهوة", en: "holding a glass of hot Egyptian black tea" },
    { id: "smartphone", ar: "📱 ممسك بالموبايل في مكالمة عاجلة", en: "holding a smartphone to ear during an urgent tense phone call" },
    { id: "secret_file", ar: "📁 ممسك بملف أوراق سري", en: "holding a worn brown confidential dossier folder" },
    { id: "police_radio", ar: "📻 جهاز لاسلكي بوليس", en: "holding a police tactical walkie-talkie radio" },
    { id: "stethoscope", ar: "🩺 سماعة طبيب حول الرقبة", en: "with medical stethoscope draped around neck" },
    { id: "flashlight", ar: "🔦 كشاف ضوئي في الظلام", en: "holding a bright beam flashlight illuminating the dark" },
    { id: "lantern", ar: "🏮 فانوس / مشعل نار قديم", en: "holding a glowing vintage oil lantern casting warm light on face" },
    { id: "umbrella_rain", ar: "☂️ شمسية سوداء تحت المطر", en: "holding a wet black umbrella in pouring rain" },
    { id: "backpack", ar: "🎒 شنطة سفر / هروب على الظهر", en: "wearing a worn travel backpack" },
    { id: "bruise_fight", ar: "🩹 كدمة وجرح صغير بعد خناقة!", en: "with realistic minor cheek bruise and small eyebrow bandage after a fight" },
    { id: "head_bandage", ar: "🤕 ضمادة شاش أبيض على الرأس", en: "wearing a white medical gauze bandage wrapped around forehead" },
    { id: "arm_sling", ar: "💪 ذراع في حامل طبي (إصابة)", en: "wearing a medical orthopedic arm sling" },
    { id: "tears_crying", ar: "😢 دموع وتأثر شديد على الوجه", en: "with glistening emotional tears on cheeks, deeply moved expression" },
    { id: "rain_wet", ar: "💦 شعر ووجه مبلل بالمطر والعرق", en: "with rain-soaked hair and water droplets glistening on face" },
    { id: "dust_desert", ar: "🏜️ غبار صحراء وتعب سفر", en: "with light desert dust on clothes and tired weathered expression" },
    { id: "prison_beard", ar: "🧔 ذقن طويلة وشعر شعث (بعد السجن)", en: "with grown-out unkempt beard and tired eyes after years in prison" },
    { id: "handcuffs", ar: "⛓️ كلبشات شرطة في اليدين", en: "with steel police handcuffs on wrists" },
    { id: "press_mic", ar: "🎤 ميكروفون صحافة وإعلام", en: "holding a broadcast news microphone" },
    { id: "camera_dslr", ar: "📷 كاميرا تصوير صحفي", en: "with a DSLR camera hanging around neck" },
    { id: "scarf_mask", ar: "🥷 لثام / شال يغطي نصف الوجه", en: "with dark scarf wrapped partially over lower face in stealth" },
    { id: "pharaoh_crown", ar: "👑 تاج فرعوني ذهبي", en: "wearing ornate golden ancient Egyptian royal headdress" },
    { id: "wedding_bouquet", ar: "💐 بوكيه ورد أبيض", en: "holding a bouquet of white roses" },
    { id: "vintage_hat", ar: "🎩 طربوش / قبعة كلاسيك أربعينات", en: "wearing classic 1940s Egyptian crimson tarboush fez hat" },
    { id: "cap_street", ar: "🧢 كاب شبابي مقلوب", en: "wearing a dark street baseball cap" },
    { id: "cigar_boss", ar: "🚬 سيجار فاخر ودخان درامي", en: "holding an unlit luxury cigar with faint atmospheric smoke" },
  ];

  // 60 Iconic Locations × 8 Times × 8 Atmospheres = 3,840+ Combinatorial Filming Locations!
  const LOCATION_CATEGORIES = [
    {
      cat: "🏜️ الصعيد وجنوب مصر",
      places: [
        { ar: "دوار العمدة الكبير (قنا)", en: "grand traditional Upper Egypt chieftain courtyard (dawwar) with arches and wooden benches" },
        { ar: "ساحة مسجد قديم في الصعيد", en: "historic Upper Egypt village mosque square" },
        { ar: "جبل وصحراء قنا الوعرة", en: "rugged rocky Upper Egypt desert mountain pass" },
        { ar: "محطة قطار الصعيد القديمة", en: "vintage Upper Egypt train station platform with steam and iron arches" },
        { ar: "غيط قصب سكر كثيف", en: "dense tall Upper Egypt sugarcane field" },
        { ar: "مركب شراعي في النيل بالأقصر", en: "traditional wooden felucca boat sailing on the Nile in Luxor" },
        { ar: "سوق الصعيد البلدي", en: "bustling Upper Egypt traditional mudbrick market street" },
        { ar: "مقبرة ومعبد حجري قديم", en: "ancient sandstone temple pillars in Upper Egypt" },
      ],
    },
    {
      cat: "🔥 الحارة والشوارع الشعبية (القاهرة)",
      places: [
        { ar: "قهوة بلدي في حارة مصرية", en: "authentic Cairo alley traditional coffeehouse with wooden chairs and glowing lanterns" },
        { ar: "حارة مصرية مرصوفة بالبلكونات", en: "narrow historic Cairo cobblestone alley with wooden balconies and laundry lines" },
        { ar: "سطح بيت شعبي يطل على المآذن", en: "Cairo old apartment rooftop overlooking Islamic Cairo minarets" },
        { ar: "ورشة ميكانيكا سيارات شعبية", en: "gritty Egyptian auto mechanic garage with tools and hanging bulbs" },
        { ar: "سوق شعبي مزدحم بالأضواء", en: "vibrant crowded Cairo popular street market" },
        { ar: "زقاق ضيق مبلل بالمطر", en: "narrow dark Cairo back alley with wet glistening pavement" },
        { ar: "محل عطارة وتجارة قديم", en: "traditional historic Cairo spice and merchant shop" },
        { ar: "موقف ميكروباصات مزدحم", en: "busy Egyptian microbus transit street corner" },
      ],
    },
    {
      cat: "🏙️ المدينة والأماكن الفخمة",
      places: [
        { ar: "فيلا فخمة في التجمع الخامس", en: "ultra-modern luxury Cairo New Cairo villa living room with marble floors" },
        { ar: "مكتب رئيس شركة في برج على النيل", en: "executive glass-wall skyscraper office overlooking the Nile River in Cairo" },
        { ar: "شقة عصرية راقية في الزمالك", en: "chic upscale Zamalek apartment with warm interior lighting" },
        { ar: "يخت فاخر في الساحل الشمالي", en: "luxury white motor yacht on turquoise Mediterranean sea" },
        { ar: "مطعم ٥ نجوم بإضاءة رومانسية", en: "upscale five-star Cairo fine dining restaurant with candlelight" },
        { ar: "كورنيش النيل وكوبري قصر النيل", en: "iconic Cairo Nile Corniche promenade near Qasr El Nil Bridge" },
        { ar: "صالة مطار القاهرة الدولي", en: "modern Cairo International Airport departure terminal" },
        { ar: "قاعة أفراح وفندق فاخر", en: "grand luxury hotel ballroom with crystal chandeliers" },
      ],
    },
    {
      cat: "🌾 الريف والدلتا والإسكندرية",
      places: [
        { ar: "بيت ريفي مصري بطبلية وحوش", en: "warm traditional Egyptian Nile Delta countryside home courtyard" },
        { ar: "غيط أخضر وطريق ترابي بين الشجر", en: "lush green Egyptian Delta agricultural fields lined with palm trees" },
        { ar: "جسر فوق ترعة ريفية هادئة", en: "peaceful rural Egyptian canal wooden bridge surrounded by greenery" },
        { ar: "كورنيش الإسكندرية وأمواج البحر", en: "Alexandria Mediterranean seafront corniche with crashing waves and historic buildings" },
        { ar: "ميناء صيد ومراكب الإسكندرية", en: "authentic Alexandria Anfoushi fishing harbor with colorful boats" },
        { ar: "خيمة بدوية في صحراء سيناء", en: "authentic Sinai Bedouin desert tent with campfire under stars" },
      ],
    },
    {
      cat: "🚓 بوليسي ومحاكم وسجون",
      places: [
        { ar: "غرفة تحقيق مباحث بمصباح واحد", en: "tense dimly lit Egyptian police interrogation room with single overhead lamp" },
        { ar: "مكتب رئيس المباحث بملفات القضايا", en: "cluttered Egyptian police detective headquarters office with evidence board" },
        { ar: "قاعة محكمة جنايات مصرية", en: "grand formal Egyptian criminal courtroom with wooden witness box" },
        { ar: "زنزانة سجن بقضبان حديدية", en: "dramatic prison cell with steel bars and harsh shafts of light" },
        { ar: "كمين شرطة على طريق صحراوي", en: "nighttime Egyptian highway police checkpoint with flashing patrol lights" },
        { ar: "مخزن مهجور في المنطقة الصناعية", en: "abandoned industrial warehouse with steel beams and shadows" },
      ],
    },
    {
      cat: "🏥 مستشفيات وعيادات",
      places: [
        { ar: "غرفة عمليات وعناية مركزة", en: "modern bright hospital ICU and operating room with heart monitors" },
        { ar: "ممر طوارئ مستشفى مزدحم", en: "dramatic hospital emergency corridor with fluorescent cinema lighting" },
        { ar: "غرفة مريض مطلة على المدينة", en: "quiet private hospital recovery room with sunlit window" },
        { ar: "عيادة طبيب فخمة", en: "modern professional medical doctor consultation office" },
        { ar: "مدخل طوارئ مستشفى بسيارة إسعاف", en: "nighttime Egyptian hospital emergency entrance with glowing ambulance lights" },
        { ar: "معمل تحاليل وأبحاث طبية", en: "sleek modern clinical laboratory with microscopes and cool blue cinema lighting" },
      ],
    },
    {
      cat: "🏺 تاريخي ورعب وخيال علمي",
      places: [
        { ar: "معبد الكرنك الفرعوني بالمشاعل", en: "majestic ancient Egyptian Karnak temple hall lit by blazing torches" },
        { ar: "قصر مهجور مسكون بالضباب", en: "eerie abandoned 19th-century Cairo mansion filled with cobwebs and fog" },
        { ar: "قلعة صلاح الدين والأسوار المملوكية", en: "historic Cairo Citadel stone fortress walls" },
        { ar: "مقبرة أثرية سرية تحت الأرض", en: "secret underground pharaonic tomb chamber with golden hieroglyphs" },
        { ar: "أهرامات الجيزة وسط الصحراء", en: "epic Great Pyramids of Giza rising in dramatic desert horizon" },
        { ar: "شارع القاهرة المستقبلية 2090", en: "futuristic cyberpunk Neo-Cairo 2090 skyline with Arabic neon holograms" },
        { ar: "واحة سيوة وبحيرات الملح والرمال", en: "mystical Siwa Oasis desert palms and shimmering turquoise salt lakes" },
        { ar: "خان الخليلي والفوانيس النحاسية ليلاً", en: "enchanting historic Khan El Khalili bazaar alley glowing with brass lanterns at night" },
      ],
    },
    {
      cat: "🏠 ديكورات منزلية ووسائل نقل",
      places: [
        { ar: "صالة شقة مصرية دافئة", en: "cozy middle-class Egyptian family living room" },
        { ar: "مطبخ مصري بيتي", en: "warm busy Egyptian home kitchen" },
        { ar: "داخل سيارة فارهة ليلاً", en: "interior of luxury car driving through Cairo city lights at night" },
        { ar: "داخل عربة قطار متحرك", en: "vintage Egyptian passenger train compartment with passing scenery" },
        { ar: "بلكونة شقة وقت الغروب", en: "Egyptian apartment balcony overlooking city at sunset" },
        { ar: "استوديو نشرة أخبار تلفزيونية", en: "sleek modern Egyptian television news broadcast studio" },
        { ar: "مكتب محاماة فخم ومكتبة كتب قانون", en: "prestigious Egyptian law firm office with wooden bookshelves and warm desk lamp" },
        { ar: "شاطئ الساحل الشمالي ورمال بيضاء", en: "sunlit Egyptian North Coast white sand beach and turquoise Mediterranean waves" },
        { ar: "كافيه عصري وسط البلد", en: "stylish Downtown Cairo vintage cafe with warm Edison lights" },
        { ar: "جراج سيارات تحت الأرض (مشهد مطاردة)", en: "dimly lit concrete underground parking garage with dramatic shadow pillars" },
      ],
    },
  ];

  const LOCATION_TIMES = [
    { id: "golden_sunset", ar: "وقت الغروب الذهبي", en: "warm golden hour sunset lighting" },
    { id: "deep_night", ar: "ليلاً في الظلام", en: "moody dramatic deep night lighting" },
    { id: "bright_day", ar: "نهاراً شمس ساطعة", en: "crisp bright Egyptian midday sunlight" },
    { id: "early_dawn", ar: "الفجر وضوء الصباح", en: "soft atmospheric early dawn blue-gold mist" },
    { id: "rainy_night", ar: "ليلة ممطرة رطبة", en: "heavy rainy night with wet glowing reflections" },
    { id: "neon_evening", ar: "مساءً بأضواء المدينة", en: "cinematic evening city streetlights and neon glow" },
    { id: "candle_torch", ar: "إضاءة شموع ومشاعل", en: "flickering warm candle and torchlight shadows" },
    { id: "foggy_dusk", ar: "شفق وضباب كثيف", en: "eerie foggy twilight haze" },
  ];

  const LOCATION_MOODS = [
    { id: "cinematic_drama", ar: "دراما سينمائية فخمة", en: "high-budget Egyptian Ramadan drama cinematography, 35mm film" },
    { id: "tense_noir", ar: "غموض وتشويق بوليسي", en: "high-contrast noir thriller shadows, anamorphic lens" },
    { id: "warm_nostalgic", ar: "دافئ ونوستالجيا", en: "warm nostalgic vintage film tones" },
    { id: "horror_eerie", ar: "مرعب ومقبض", en: "chilling atmospheric horror lighting, cold shadows" },
    { id: "epic_grand", ar: "ملحمي ضخم", en: "epic wide-scale blockbuster production design" },
    { id: "comedy_bright", ar: "مشرق وكوميدي", en: "bright clean vibrant sitcom studio lighting" },
    { id: "romantic_soft", ar: "رومانسي ناعم", en: "soft dreamy romantic bokeh glow" },
    { id: "action_gritty", ar: "أكشن وحركة سريعة", en: "gritty raw action cinema texture, dynamic shadows" },
  ];

  const SHOT_TYPES = [
    { id: "close_up", name: "🎥 لقطة قريبة تبادلية (Close-Up Reverse-Shot)" },
    { id: "two_shot", name: "👥 لقطة ثنائية (ممثلين قصاد بعض Two-Shot)" },
    { id: "ots", name: "🎬 من فوق الكتف (Over-The-Shoulder OTS)" },
    { id: "split_phone", name: "📞 مكالمة تليفون شاشة مقسومة (Split-Screen)" },
    { id: "establishing_wide", name: "🏛️ لقطة واسعة للوكيشن + الممثل (Wide Shot)" },
    { id: "dutch_angle", name: "⚡ زاوية مائلة للتوتر والرعب (Dutch Angle)" },
    { id: "pov", name: "👁️ منظور عين الممثل (POV)" },
    { id: "flashback", name: "💭 إطار ذكريات سينمائي (Flashback Vignette)" },
  ];

  const DYNAMIC_LIGHTS = [
    { id: "none", name: "💡 إضاءة طبيعية ثابتة" },
    { id: "police_strobe", name: "🚓 وميض أضواء شرطة (أحمر وأزرق!)" },
    { id: "fire_flicker", name: "🔥 نور نار ومشاعل متذبذب على الوش" },
    { id: "lightning_flash", name: "⚡ وميض برق مفاجئ" },
    { id: "golden_sunset", name: "🌅 إضاءة غروب ذهبي متحرك" },
    { id: "dawn_gold", name: "🌄 إضاءة فجر ذهبي هادئ" },
    { id: "neon_pulse", name: "🌃 نبض أضواء نيون ليلية" },
  ];

  const DIRECTOR_PRESETS = [
    { id: "ramadan_shaabi", ico: "🌙", name: "دراما رمضان الشعبية", lut: "teal_orange", vfx: "dust_motes", music: "shaabi_beat", ratio: "16:9", desc: "أجواء الحارة المصرية، إضاءة درامية دافئة وزوايا قريبة مؤثرة" },
    { id: "saidi_epic", ico: "🏜️", name: "ملحمة صعيدية", lut: "saidi_warm", vfx: "sandstorm", music: "saidi_oud", ratio: "16:9", desc: "أجواء الصعيد المهيبة، ألوان ذهبية دافئة وموسيقى عود وربابة" },
    { id: "police_thriller", ico: "🚓", name: "تشويق وتحقيق بوليسي", lut: "dark_cinema", vfx: "rain", music: "drama_tense", ratio: "16:9", desc: "أجواء غموض وتحقيقات ليلية ومطر وأضواء شرطة" },
    { id: "egypt_horror", ico: "👻", name: "رعب مصري ليلي", lut: "horror_cold", vfx: "fog_smoke", music: "horror_drone", ratio: "16:9", desc: "ضباب كثيف، ألوان زرقاء باردة وزوايا مائلة مرعبة" },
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
    { id: "sea_waves", ico: "🌊", name: "موج بحر هادئ" },
    { id: "key_turn", ico: "🔑", name: "مفتاح في قفل قديم" },
    { id: "door_creak", ico: "🚪", name: "صرير باب خشب" },
    { id: "paper_rustle", ico: "📄", name: "حفيف ورق وجواب" },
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
    { ico: "🏜️", title: "ملحمة صعيدية (تار وشرف)", prompt: "مسلسل صعيدي درامي تشويقي في قنا: شاب صعيدي راجع من السفر بعد ١٠ سنين عشان يكشف مين قتل أخوه ويواجه كبير البلد الشرير، مع أمه الصعيدية القوية، وبتتغير ملابسهم ولوكيشن التصوير بين دوار العمدة وشوارع القاهرة." },
    { ico: "🔥", title: "دراما حارة شعبية (الشقي والمعلم)", prompt: "مسلسل شعبي رمضاني في حارة بالقاهرة: شاب جدع بيقف قدام معلم حارة متسلط وصبي شقي مسجّل خطر عشان يحمي أمه ومحل والده، ومعاهم مُعلّمة حارة جريئة ومشاهد في القهوة البلدي والشارع ليلاً." },
    { ico: "🚓", title: "تشويق وتحقيق بوليسي", prompt: "مسلسل بوليسي تشويقي ليلي في القاهرة: ظابط مباحث حازم بيحقق مع رجل أعمال غني غامض ومحامية ذكية في جريمة اختفاء ملف سري وسط أمطار ومطاردات ومكالمات تليفون شاشة مقسومة." },
    { ico: "😂", title: "كوميديا عائلية مصرية", prompt: "مسلسل كوميدي عائلي مصري خفيف: شاب كوميدي بيعمل مصيبة كل يوم مع أمه المصرية الحنونة وأخته اللي لسانها طويل وأبوه الريفي الطيب، مواقف مضحكة وحوارات سريعة في شقة العائلة والقهوة." },
    { ico: "👻", title: "رعب مصري (القصر المهجور)", prompt: "مسلسل رعب وغموض مصري: دكتور شاب ومذيعة جريئة وعرافة غامضة بيدخلوا قصر مهجور مسكون في الصعيد لكشف سر لعنة مدفونة من ٥٠ سنة وسط ضباب ورعد ومفاجآت مرعبة." },
    { ico: "🏺", title: "ملحمة فرعونية (سر المعبد)", prompt: "مسلسل تاريخي فرعوني سينمائي: أمير مصري شاب وكاهنة ذكية بيحبطوا مؤامرة وزير خائن في معبد الكرنك بالزي الفرعوني الذهبي والمشاعل." },
    { ico: "🌊", title: "دراما إسكندرانية على البحر", prompt: "مسلسل إسكندراني درامي اجتماعي: شاب إسكندراني جدع وست إسكندرانية صريحة يواجهان عصابة تهريب في ميناء الإسكندرية وسط أمواج البحر." },
    { ico: "🏥", title: "دراما طبية (ليلة في الطوارئ)", prompt: "مسلسل طبي تشويقي في مستشفى بالقاهرة: طبيب جراح وممرضة طوارئ يحاولان إنقاذ شاهد مهم في قضية خطيرة داخل العناية المركزة قبل وصول رجال الشرير." },
  ];

  const FREE_VIDEO_HUB = [
    { name: "🥇 Kaggle Cloud GPU (32GB مجاني!)", badge: "٣٠ ساعة/أسبوع بدون فيزا", desc: "شغّل ملف kemet_free_gpu.ipynb v2.0 على كرتين NVIDIA T4 مجانًا لتوليد الصور وتغيير الملابس وتحريك الوش (LivePortrait/SadTalker + LTX-Video)!", url: "https://www.kaggle.com/code", type: "gpu" },
    { name: "🥈 Google Colab Free T4 GPU", badge: "مجاني بحساب Gmail", desc: "افتح نفس ملف السيرفر kemet_free_gpu.ipynb على Google Colab T4 مجانًا واحفظ حلقاتك على Google Drive!", url: "https://colab.research.google.com/", type: "gpu" },
    { name: "🥉 Hugging Face Spaces (ZeroGPU 48GB)", badge: "RTX 6000 مجاني يوميًا", desc: "شغّل Wan 2.2 و LTX-2.5 و LivePortrait و MuseTalk مباشرة من المتصفح مجانًا!", url: "https://huggingface.co/spaces?category=video-generation", type: "gpu" },
    { name: "🎬 Vidu Q4 (تثبيت الشخصيات)", badge: "أقوى تثبيت وجه مجاني", desc: "ارفع صورة الشخصية المثبّتة من كميت والصق البرومبت الجاهز لتحريك الممثل بنفس ملامحه!", url: "https://www.vidu.com/", type: "site" },
    { name: "✨ Dreamina (Seedance 2.5)", badge: "رصيد مجاني يتجدد يوميًا", desc: "توليد فيديو سينمائي واقعي من الصور برصيد يومي مجاني متجدد!", url: "https://dreamina.capcut.com/", type: "site" },
    { name: "🌊 Google Flow & Google Vids", badge: "٥٠ كريدت يومي + ٣ فيديوهات/شهر", desc: "تحريك الصور بالذكاء الصناعي مباشرة بحساب Google مجانًا!", url: "https://labs.google/fx/tools/flow", type: "site" },
    { name: "⚡ PixVerse AI", badge: "رصيد يومي سريع", desc: "تحريك صور الشخصيات بقوالب سينمائية ومؤثرات جاهزة مجانًا!", url: "https://app.pixverse.ai/", type: "site" },
    { name: "🎥 Hailuo AI (MiniMax)", badge: "حركة ممثلين واقعية", desc: "تحريك واقعي جدًا لتعبيرات الوش وحركة الكاميرا السينمائية!", url: "https://hailuoai.video/", type: "site" },
  ];

  // Smart Auto-VFX AI Detector (reads Arabic dialogue & auto-picks SFX, VFX, Dynamic Light & Acoustic Env!)
  function detectAutoVfxFromDialogue(text) {
    const t = String(text || "");
    const out = {};
    if (/مطر|بتمطر|رعد|عاصف|برق/i.test(t)) { out.weatherVfx = "storm_lightning"; out.sfxCue = "thunder_clap"; out.dynamicLight = "lightning_flash"; }
    else if (/بوليس|شرط|كمين|سجن|مباحث|قبض|متهم/i.test(t)) { out.sfxCue = "police_siren"; out.dynamicLight = "police_strobe"; }
    else if (/رصاص|نار|ضرب|طخ|مسدس|قتل/i.test(t)) { out.sfxCue = "gunshot"; out.weatherVfx = "fire_sparks"; out.dynamicLight = "fire_flicker"; }
    else if (/تليفون|مكالمة|اتصل|ألو|بيرن/i.test(t)) { out.sfxCue = "phone_ring"; out.acousticEnv = "phone"; out.shotType = "split_phone"; }
    else if (/مستشف|نبض|عملية|دكتور|إسعاف|مريض/i.test(t)) { out.sfxCue = "hospital_beep"; }
    else if (/ذكريات|زمان|من عشر|من عشرين|الماضي/i.test(t)) { out.acousticEnv = "flashback"; out.shotType = "flashback"; out.colorLut = "retro_90s"; }
    else if (/رعب|لعنة|جن|خايف|ضباب|مهجور|قصر/i.test(t)) { out.weatherVfx = "fog_smoke"; out.colorLut = "horror_cold"; out.sfxCue = "heartbeat"; out.shotType = "dutch_angle"; }
    else if (/صحرا|صعيد|قنا|جبل|تار/i.test(t)) { out.weatherVfx = "sandstorm"; out.colorLut = "saidi_warm"; out.dynamicLight = "golden_sunset"; }
    else if (/خبط|باب|افتح|اكسر/i.test(t)) { out.sfxCue = "door_slam"; }
    else if (/هزر|مضحك|نكتة|طابخ|مصيبة/i.test(t)) { out.sfxCue = "comedy_boing"; out.colorLut = "retro_90s"; }
    return out;
  }

  window.KEMET_CATALOG = {
    VOICES,
    CAST_TEMPLATES,
    WARDROBE_PRESETS,
    ACCESSORY_PRESETS,
    LOCATION_CATEGORIES,
    LOCATION_TIMES,
    LOCATION_MOODS,
    SHOT_TYPES,
    DYNAMIC_LIGHTS,
    DIRECTOR_PRESETS,
    COLOR_LUTS,
    WEATHER_VFX,
    CAMERA_MOVES,
    ACOUSTIC_ENVS,
    SFX_LIST,
    MUSIC_MOODS,
    AUTO_SERIES_TEMPLATES,
    FREE_VIDEO_HUB,
    detectAutoVfxFromDialogue,
  };
})();
