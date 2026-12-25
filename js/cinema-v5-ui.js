/* =========================================================================
 * 🎬 واجهة كميت v5.0 ULTIMATE STUDIO (js/cinema-v5-ui.js)
 * Renders & wires:
 *   1. Tab `photostudio`: Photo-to-Cinema Pro + 20 Arabic Fonts + 24 Narrators + Watermark + ZIP Importer
 *   2. Tab `accounts`   : Email Profile + Saved Projects (IndexedDB) + AI Provider Accounts & Daily Quotas Vault
 *   3. Tab `admin`      : Super Admin Dashboard — Users, Feature Locks, VIP Codes, Announcements
 *   4. Auth Modal       : Email Sign-In / Sign-Up + Dedicated Admin Sign-In Modal
 * ========================================================================= */
(function () {
  "use strict";

  let PHOTO_PROJ = null;
  let PHOTO_SUBTAB = "slides"; // slides | narrator | fonts | watermark
  let SELECTED_SLIDE_IDX = 0;
  let ACTIVE_NARR_PREVIEW = "";
  let AUTH_MODE = "login"; // login | register | admin
  let SAVED_PROJECTS_CACHE = [];
  let LAST_EXPORTED_PHOTO_VIDEO = null;

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 4000);
  }

  function getPhotoProj() {
    if (!PHOTO_PROJ && window.KEMET_PHOTO_STUDIO) {
      PHOTO_PROJ = window.KEMET_PHOTO_STUDIO.loadPhotoProject();
    }
    return PHOTO_PROJ;
  }

  function savePhotoProj() {
    if (PHOTO_PROJ && window.KEMET_PHOTO_STUDIO) window.KEMET_PHOTO_STUDIO.savePhotoProject(PHOTO_PROJ);
  }

  function updateHeaderAuthUi() {
    const acc = window.KEMET_ACCOUNTS;
    if (!acc) return;
    const u = acc.getCurrentUser();
    const userBtn = document.getElementById("authHeaderBtn");
    const adminBtn = document.getElementById("adminHeaderBtn");
    if (userBtn) {
      if (u) {
        userBtn.textContent = acc.isCurrentAdmin() ? "👑 الإدارة" : `👤 ${u.name.slice(0, 10)}`;
        userBtn.title = `مسجّل دخول بـ ${u.email}`;
      } else {
        userBtn.textContent = "👤 دخول";
        userBtn.title = "تسجيل الدخول بالإيميل لحفظ شغلك وحساباتك";
      }
    }
    if (adminBtn) {
      adminBtn.classList.toggle("hidden", !acc.isCurrentAdmin());
      adminBtn.classList.toggle("active", acc.isCurrentAdmin());
    }
    // Global Admin Announcement Banner
    const cfg = acc.getAdminConfig();
    let banner = document.getElementById("adminAnnounceBar");
    if (cfg.announcement && cfg.announcement.trim()) {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "adminAnnounceBar";
        banner.className = "announce-bar";
        document.querySelector(".topbar")?.insertAdjacentElement("afterend", banner);
      }
      banner.textContent = `📢 ${cfg.announcement.trim()}`;
      banner.classList.remove("hidden");
    } else if (banner) {
      banner.classList.add("hidden");
    }
  }

  /* =========================================================================
   * AUTH & ADMIN MODAL (NO PRE-FILLED ADMIN EMAIL & NO PUBLIC PASSWORD SETUP!)
   * ========================================================================= */
  function openAuthModal(mode = "login") {
    AUTH_MODE = mode;
    const modal = document.getElementById("authModal");
    if (!modal) return;
    const acc = window.KEMET_ACCOUNTS;
    const isAdminTab = AUTH_MODE === "admin";
    const isReg = AUTH_MODE === "register";

    modal.innerHTML = `
      <div class="auth-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong style="font-size:1.02rem">${isAdminTab ? "👑 دخول الإدارة" : isReg ? "✨ إنشاء حساب جديد بالإيميل" : "🔐 تسجيل الدخول بالإيميل"}</strong>
          <button type="button" class="btn btn-outline btn-sm" id="closeAuthModalBtn">✕</button>
        </div>

        <div style="display:flex;gap:6px;margin-bottom:12px">
          <button type="button" class="btn btn-sm ${AUTH_MODE === "login" ? "btn-gold" : "btn-outline"} auth-mode-btn" data-m="login" style="flex:1">دخول</button>
          <button type="button" class="btn btn-sm ${AUTH_MODE === "register" ? "btn-gold" : "btn-outline"} auth-mode-btn" data-m="register" style="flex:1">حساب جديد</button>
          <button type="button" class="btn btn-sm ${AUTH_MODE === "admin" ? "btn-teal" : "btn-outline"} auth-mode-btn" data-m="admin" style="flex:1">👑 الإدارة</button>
        </div>

        ${isAdminTab ? `<div class="sub-box" style="margin-bottom:10px;font-size:0.8rem;color:#FDE68A">
          👑 أدخل البريد الإلكتروني وكلمة السر المصرّح لهما بصلاحيات إدارة المنصة.
        </div>` : `<div class="muted" style="font-size:0.78rem;margin-bottom:8px">سجّل بإيميلك لحفظ مشاريعك، ووتر مارك قناتك، وحسابات مواقع التوليد والحصص اليومية الخاصة بيك وحدك.</div>`}

        ${isReg ? `<label class="field-label">الاسم</label><input class="inp" id="authNameInp" placeholder="اسمك أو اسم قناتك" />` : ""}

        <label class="field-label">البريد الإلكتروني (Email)</label>
        <input class="inp ltr" type="email" id="authEmailInp" value="" autocomplete="email" placeholder="name@example.com" />

        <label class="field-label">كلمة السر</label>
        <input class="inp ltr" type="password" id="authPassInp" autocomplete="current-password" placeholder="أدخل كلمة السر" />

        <div id="authErrBox" style="color:#FCA5A5;font-size:0.8rem;margin-top:8px;min-height:18px"></div>

        <button type="button" class="btn btn-gold" id="authSubmitBtn" style="width:100%;margin-top:6px">
          ${isAdminTab ? "👑 دخول لوحة الإدارة" : isReg ? "✨ إنشاء الحساب والدخول" : "🔓 تسجيل الدخول"}
        </button>
      </div>
    `;
    modal.classList.remove("hidden");

    document.getElementById("closeAuthModalBtn").onclick = () => modal.classList.add("hidden");
    modal.onclick = (ev) => { if (ev.target === modal) modal.classList.add("hidden"); };
    modal.querySelectorAll(".auth-mode-btn").forEach((b) => { b.onclick = () => openAuthModal(b.dataset.m); });
    document.getElementById("authSubmitBtn").onclick = async () => {
      const email = document.getElementById("authEmailInp")?.value || "";
      const password = document.getElementById("authPassInp")?.value || "";
      const name = document.getElementById("authNameInp")?.value || "";
      const res = await acc.registerOrSignIn({
        email,
        password,
        name,
        isRegister: AUTH_MODE === "register",
        requireAdmin: AUTH_MODE === "admin",
      });
      if (!res.ok) {
        document.getElementById("authErrBox").textContent = `⚠️ ${res.error}`;
        return;
      }
      modal.classList.add("hidden");
      updateHeaderAuthUi();
      toast(acc.isCurrentAdmin() ? "👑 أهلاً يا فندم! تم فتح جميع صلاحيات الإدارة بنجاح." : `✅ أهلاً يا ${res.user.name}! تم تحميل حسابك ومشاريعك.`);
      if (AUTH_MODE === "admin" && acc.isCurrentAdmin()) {
        window.__kemetSwitchTab?.("admin");
      } else {
        window.__kemetRender?.();
      }
    };
  }

  /* =========================================================================
   * ZIP IMPORT HELPER -> LOADS STRAIGHT INTO PHOTO-TO-CINEMA STUDIO!
   * ========================================================================= */
  async function applyParsedZipToPhotoStudio(parsed, openAndPlay = false) {
    const ps = window.KEMET_PHOTO_STUDIO;
    const proj = getPhotoProj();
    if (!ps || !proj || !parsed) return;

    const plan = parsed.jsonPlan || {};
    if (plan.title || plan.series?.title) proj.title = plan.title || plan.series.title;
    if (plan.mode) proj.mode = plan.mode;
    if (plan.narratorId) proj.narratorId = plan.narratorId;
    if (plan.fontFamily) proj.fontFamily = plan.fontFamily;
    if (plan.textAnim) proj.textAnim = plan.textAnim;
    if (plan.musicMood) proj.musicMood = plan.musicMood;
    if (plan.aspect || plan.aspectRatio) proj.aspectRatio = plan.aspect || plan.aspectRatio;
    if (plan.ambienceId) proj.ambienceId = plan.ambienceId;
    if (plan.transition) proj.transition = plan.transition;

    // Project isolation: a new pack starts clean. Intro/outro/channel branding
    // from a previous project must never leak into the imported episode;
    // they are enabled only when the pack itself asks for them.
    proj.showIntro = plan.showIntro === true;
    proj.showOutro = plan.showOutro === true;
    proj.channelName = plan.channelName || "";
    proj.outroCta = plan.outroCta || "";
    proj.outroSpoken = plan.outroSpoken || "";

    if (parsed.watermarkDataUrl) {
      window.KEMET_ACCOUNTS?.saveWatermark?.({ enabled: true, mode: "image", src: parsed.watermarkDataUrl });
    } else if (plan.watermarkText) {
      window.KEMET_ACCOUNTS?.saveWatermark?.({ enabled: true, mode: "text", text: String(plan.watermarkText) });
    } else {
      window.KEMET_ACCOUNTS?.saveWatermark?.({ enabled: false });
    }

    const zipImgs = parsed.slideImages || [];
    const fallbackImgs = ["assets/cast/mansour.jpg", "assets/cast/ghoneim.jpg", "assets/cast/nafisa.jpg", "assets/locations/dawwar_sunset.jpg"];

    // Faithful pack execution: the pack's own text, timing, effects and grade
    // are applied as written. Aliases map pack vocabulary to catalog ids;
    // unknown values fall back honestly instead of being silently replaced.
    const SFX_ALIAS = { sea_waves: "sea_waves", waves: "sea_waves", key_turn: "key_turn", key: "key_turn", door_creak: "door_creak", wooden_door: "door_creak", paper_rustle: "paper_rustle", paper: "paper_rustle", wind: "wind_desert" };
    const LIGHT_ALIAS = { dawn: "dawn_gold", dawn_gold: "dawn_gold", sunrise: "dawn_gold", night: "neon_pulse", moonlight: "neon_pulse" };
    const LUT_ALIAS = { alexandria_dawn: "teal_orange", dawn: "teal_orange", natural: "teal_orange" };
    const VFX_ALIAS = { warm_glow: "lens_flare", glow: "lens_flare" };
    if (Array.isArray(plan.slides) && plan.slides.length) {
      proj.slides = plan.slides.map((s, i) => ({
        id: `zip_${Date.now()}_${i}`,
        img: zipImgs[i]?.src || s.img || fallbackImgs[i % fallbackImgs.length],
        headline: s.headline || s.title || `مشهد ${i + 1}`,
        narration: String(s.narration || s.line || s.text || "").slice(0, 220),
        dialogue: s.dialogue || "",
        durationSec: Math.min(10, Number(s.durationSec || s.duration_sec || 8) || 8),
        narratorId: s.narratorId || "",
        emotion: s.emotion || "dramatic",
        camera: s.camera || (i % 2 === 0 ? "zoom_in" : "pan_left"),
        vfx: VFX_ALIAS[s.vfx] || s.vfx || "dust_motes",
        light: LIGHT_ALIAS[s.light] || s.light || plan.light || "none",
        sfx: SFX_ALIAS[s.sfx] || s.sfx || "none",
        lut: LUT_ALIAS[s.lut] || s.lut || plan.lut || "teal_orange",
      }));
    } else if (parsed.rawScript) {
      if (zipImgs.length) {
        proj.slides = zipImgs.map((im, i) => ({
          id: `zip_${Date.now()}_${i}`, img: im.src, headline: im.name, narration: "", emotion: "dramatic",
          camera: i % 2 === 0 ? "zoom_in" : "pan_left", vfx: "dust_motes", light: "golden_sunset", sfx: "dramatic_boom", lut: "saidi_warm",
        }));
      }
      ps.autoSplitScriptToSlides(proj, parsed.rawScript);
    } else if (zipImgs.length) {
      proj.slides = zipImgs.map((im, i) => ({
        id: `zip_${Date.now()}_${i}`, img: im.src, headline: im.name || `صورة ${i + 1}`,
        narration: `المشهد رقم ${i + 1}: ${im.name || "لقطة سينمائية"}`, emotion: "dramatic",
        camera: i % 2 === 0 ? "zoom_in" : "zoom_out", vfx: "dust_motes", light: "golden_sunset", sfx: "dramatic_boom", lut: "saidi_warm",
      }));
    }

    SELECTED_SLIDE_IDX = 0;
    savePhotoProj();
    toast(`📦 تم فك حزمة الـ ZIP (${parsed.totalFiles} ملف · ${proj.slides.length} لقطة) وفردها على الفيديو فورًا!`);
    window.__kemetSwitchTab?.("photostudio");
    if (openAndPlay) {
      setTimeout(() => document.getElementById("psPlayMovieBtn")?.click(), 450);
    }
  }

  /* =========================================================================
   * TAB: 🖼️ استوديو إنتاج الفيديو بالصور فقط (Photo-to-Cinema Pro)
   * ========================================================================= */
  function renderPhotoStudioTab() {
    const ps = window.KEMET_PHOTO_STUDIO;
    const acc = window.KEMET_ACCOUNTS;
    if (!ps) return `<div class="card">جاري تحميل استوديو الصور...</div>`;
    ps.ensureArabicFontsLoaded();

    if (acc?.isFeatureLocked?.("photoStudio")) {
      return renderLockedNotice("استوديو إنتاج الفيديو بالصور Pro");
    }

    const proj = getPhotoProj();
    if (SELECTED_SLIDE_IDX >= proj.slides.length) SELECTED_SLIDE_IDX = 0;
    const slide = proj.slides[SELECTED_SLIDE_IDX] || proj.slides[0];
    const wm = acc?.getWatermark?.() || { enabled: false, mode: "image", src: "", text: "كميت سينما AI", pos: "top_left", opacity: 0.78, scale: 0.16 };
    const luts = window.KEMET_CATALOG?.COLOR_LUTS || [];
    const vfxs = window.KEMET_CATALOG?.WEATHER_VFX || [];
    const lights = window.KEMET_CATALOG?.DYNAMIC_LIGHTS || [];
    const sfxs = window.KEMET_CATALOG?.SFX_LIST || [];
    const musics = window.KEMET_CATALOG?.MUSIC_MOODS || [];
    const curNarr = ps.NARRATORS.find((n) => n.id === proj.narratorId) || ps.NARRATORS[0];
    const isNarrPlaying = ACTIVE_NARR_PREVIEW === curNarr.id;

    return `
      <!-- Dedicated ZIP Prompt Package Importer Bar (File OR Direct URL!) -->
      <section class="card card-gold" style="margin-bottom:10px;padding:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <span class="badge badge-gold">📦 ZIP CINEMA PACK · جهازك أو رابط مباشر</span>
            <strong style="margin-right:6px;font-size:0.9rem">استيراد حزمة برومبت مضغوطة (.ZIP) فيها الصور والسكربت والووتر مارك!</strong>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <label class="btn btn-gold btn-sm" style="cursor:pointer">
              📦 رفع ملف ZIP من الجهاز
              <input type="file" id="psZipFileInp" accept=".zip,application/zip" hidden />
            </label>
            <button type="button" class="btn btn-outline btn-sm" id="psDlZipTplBtn">⬇️ تحميل قالب ZIP جاهز</button>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <input class="inp ltr" id="psZipUrlInp" style="flex:1;min-width:200px" placeholder="أو الصق رابط ملف .zip مباشر (https://.../pack.zip)..." />
          <button type="button" class="btn btn-teal btn-sm" id="psZipUrlBtn">🚀 افرد الرابط وابدأ الإنتاج</button>
        </div>
      </section>

      <!-- Split-Pane Pro Photo-to-Cinema Workspace -->
      <div class="editor-split">
        <!-- Stage Column: Live Video Canvas + Transport + Visual Storyboard Strip -->
        <div class="editor-stage-col">
          <section class="card card-gold" style="padding:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
              <strong style="font-size:0.94rem">🖼️ ${esc(proj.title)} · (${proj.slides.length} صور)</strong>
              <div style="display:flex;gap:5px;align-items:center">
                <select class="sel" id="psRatioSel" style="width:auto;padding:5px 8px;font-size:0.78rem">
                  <option value="16:9" ${proj.aspectRatio === "16:9" ? "selected" : ""}>16:9 يوتيوب/سينما</option>
                  <option value="9:16" ${proj.aspectRatio === "9:16" ? "selected" : ""}>9:16 تيك توك/ريلز</option>
                  <option value="1:1" ${proj.aspectRatio === "1:1" ? "selected" : ""}>1:1 مربع إنستجرام</option>
                </select>
                <button type="button" class="btn btn-outline btn-sm" id="psSaveToAccBtn" title="حفظ داخل حسابك">💾 حفظ</button>
              </div>
            </div>

            <div class="cinema-monitor-wrap" style="padding:6px">
              <canvas id="photoCinemaCanvas" class="cinema-canvas" width="960" height="540"></canvas>
              <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
                <div class="prog-bar" style="flex:1;margin:0;height:8px"><div class="prog-fill" id="psProgFill" style="width:0%"></div></div>
                <span id="psProgPct" style="font-weight:900;font-size:0.76rem;color:#FDE68A">0%</span>
              </div>
              <div id="psStatusLbl" class="muted" style="margin-top:4px;font-size:0.78rem">✨ استوديو الفيديو بالصور جاهز — اختار وضع سينمائي أو شغّل الفيديو بالراوي المصري!</div>
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:10px">
              <button type="button" class="btn btn-gold btn-sm" id="psPlayMovieBtn">▶️ تشغيل الفيديو بالصور والصوت</button>
              <button type="button" class="btn btn-teal btn-sm" id="psExportMovieBtn">🎥 تصدير فيديو حقيقي (WebM/MP4)</button>
              <button type="button" class="btn btn-danger btn-sm" id="psStopMovieBtn">⏹️ إيقاف</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer">
                ➕ رفع صور من جهازك
                <input type="file" id="psAddFilesInp" accept="image/*" multiple hidden />
              </label>
            </div>

            ${LAST_EXPORTED_PHOTO_VIDEO ? `
            <div id="psExportedVideoBox" class="sub-box" style="margin-top:10px;border:1px solid rgba(20,184,166,0.55)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <strong style="font-size:0.82rem;color:#5EEAD4">✅ ملف فيديو مُتحقق جاهز · ${LAST_EXPORTED_PHOTO_VIDEO.sizeKb} KB (${esc(LAST_EXPORTED_PHOTO_VIDEO.ext.toUpperCase())})</strong>
                <a class="btn btn-gold btn-sm" href="${LAST_EXPORTED_PHOTO_VIDEO.blobUrl}" download="${esc(LAST_EXPORTED_PHOTO_VIDEO.filename)}">⬇️ تحميل (${LAST_EXPORTED_PHOTO_VIDEO.sizeKb} KB)</a>
              </div>
              <video id="psExportedVideoEl" controls playsinline style="width:100%;max-height:240px;border-radius:8px;background:#000" src="${LAST_EXPORTED_PHOTO_VIDEO.blobUrl}"></video>
            </div>` : ""}

            <!-- Visual Storyboard Strip -->
            <div style="display:flex;gap:6px;overflow-x:auto;padding:8px 2px 4px;margin-top:8px;border-top:1px solid var(--border)">
              ${proj.slides.map((sl, i) => `
                <button type="button" class="ps-slide-chip ${i === SELECTED_SLIDE_IDX ? "active" : ""}" data-idx="${i}">
                  <img src="${esc(sl.img)}" alt="صورة ${i + 1}" />
                  <span>${i + 1}. ${esc((sl.headline || "مشهد").slice(0, 44))}</span>
                </button>
              `).join("")}
            </div>
          </section>
        </div>

        <!-- Docked Inspector Column: 4 Focused Pro Subtabs -->
        <div class="editor-inspector-col">
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px">
            <button type="button" class="btn btn-sm ${PHOTO_SUBTAB === "slides" ? "btn-gold" : "btn-outline"} ps-sub-btn" data-sub="slides">🎬 الإخراج والصور</button>
            <button type="button" class="btn btn-sm ${PHOTO_SUBTAB === "narrator" ? "btn-gold" : "btn-outline"} ps-sub-btn" data-sub="narrator">🎙️ الراوي (٢٤)</button>
            <button type="button" class="btn btn-sm ${PHOTO_SUBTAB === "fonts" ? "btn-gold" : "btn-outline"} ps-sub-btn" data-sub="fonts">✍️ الخطوط (٢٠)</button>
            <button type="button" class="btn btn-sm ${PHOTO_SUBTAB === "watermark" ? "btn-gold" : "btn-outline"} ps-sub-btn" data-sub="watermark">🏷️ ووتر مارك</button>
          </div>

          ${PHOTO_SUBTAB === "slides" ? `
          <section class="card">
            <label class="field-label" style="margin-top:0">🎭 ١٠ أوضاع إخراج سينمائي جاهزة على الصور (بضغطة زر!)</label>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-bottom:10px">
              ${ps.CINEMA_MODES.map((m) => `
                <button type="button" class="btn btn-sm ${proj.mode === m.id ? "btn-gold" : "btn-outline"} ps-mode-btn" data-id="${m.id}" style="font-size:0.74rem;padding:6px 8px;justify-content:flex-start">${esc(m.name)}</button>
              `).join("")}
            </div>

            <div class="sub-box" style="margin-bottom:10px">
              <label class="field-label" style="margin-top:0">🎬 حط البرومبت واضغط زر واحد: فيديو كامل بأصوات مصرية ومؤثرات ومونتاج وإخراج سينمائي بدون تدخل منك!</label>
              <textarea class="txt" id="psAutoScriptInp" rows="3" placeholder="اكتب فكرة أو برومبت إنتاج كامل: الشخصيات واللوكيشن والحوار والمؤثرات والإخراج... والموقع يقسمه مشاهد ويولد الصور والأصوات المصرية والموسيقى ويصدر الفيديو جاهز."></textarea>
              <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-gold btn-sm" id="psAiSplitBtn" style="flex:1">🚀 انتج الفيديو كامل بضغطة واحدة</button>
                <button type="button" class="btn btn-outline btn-sm" id="psAutoSplitBtn">🪄 وزّع نص جاهز بس</button>
              </div>
              <div id="psOneButtonStatus" style="font-size:0.78rem;margin-top:6px"></div>
            </div>
            <div class="sub-box" style="margin-bottom:10px;border:1px solid #c9a227">
              <label class="field-label" style="margin-top:0">🎩 مدير الإنتاج بالذكاء الاصطناعي — جوه الموقع</label>
              <div id="psManagerPanel" style="font-size:0.8rem;line-height:1.7">بيحمّل حالة خط الإنتاج...</div>
              <div style="display:flex;gap:6px;margin-top:6px">
                <input class="txt" id="psManagerAsk" placeholder="اسأل مدير الإنتاج: إيه اللي شغال؟ فاضل قد إيه؟" style="flex:1">
                <button type="button" class="btn btn-gold btn-sm" id="psManagerAskBtn">اسأله</button>
              </div>
              <div id="psManagerReply" style="font-size:0.8rem;margin-top:6px"></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
                <label style="font-size:0.75rem">وضع الإنتاج<select class="txt" id="mgrMode"><option value="cinematic">سينمائي (جودة أعلى)</option><option value="fast">سريع (نفس اليوم)</option></select></label>
                <label style="font-size:0.75rem">عدد الحلقات<select class="txt" id="mgrEpisodes"><option>1</option><option>2</option><option>3</option><option>5</option><option>10</option></select></label>
                <label style="font-size:0.75rem">الراوي<select class="txt" id="mgrNarrator"><option value="auto">تلقائي حسب البطل</option><option value="female">راوية مصرية</option><option value="male">راوي مصري</option></select></label>
                <label style="font-size:0.75rem">الأبعاد<select class="txt" id="mgrAspect"><option>16:9</option><option>9:16</option><option>1:1</option></select></label>
                <label style="font-size:0.75rem"><input type="checkbox" id="mgrSubs" checked> ترجمة محروقة</label>
                <label style="font-size:0.75rem"><input type="checkbox" id="mgrRetry" checked> إعادة المشاهد الفاشلة تلقائيًا</label>
                <label style="font-size:0.75rem"><input type="checkbox" id="mgrFailover" checked> موقع يقع؟ اللي بعده يكمل</label>
                <label style="font-size:0.75rem"><input type="checkbox" id="mgrNotify" checked> إيميل عند الانتهاء</label>
              </div>
              <div style="margin-top:6px"><button type="button" class="btn btn-outline btn-sm" id="mgrAgentBtn">🤖 ربط وكيل ذكاء اصطناعي</button><div id="mgrAgent" style="font-size:0.75rem;margin-top:4px"></div></div>
              <div id="mgrProviders" style="font-size:0.75rem;margin-top:6px">حالة المواقع: بيتحقق...</div>

            </div>


            ${slide ? `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="badge badge-teal">تعديل الشريحة #${SELECTED_SLIDE_IDX + 1}</span>
              <div style="display:flex;gap:4px">
                <button type="button" class="btn btn-outline btn-sm" id="psAddUrlSlideBtn">🔗 صورة من لينك</button>
                ${proj.slides.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" id="psDelSlideBtn">🗑️</button>` : ""}
              </div>
            </div>

            <label class="field-label">عنوان الشريحة المتحرك</label>
            <input class="inp ps-sl-field" data-k="headline" value="${esc(slide.headline)}" />

            <label class="field-label">نص الشرح / التعليق الصوتي (يتنطق بصوت الراوي المصري!)</label>
            <textarea class="txt ps-sl-field" rows="2" data-k="narration">${esc(slide.narration)}</textarea>

            <div class="grid-2">
              <div>
                <label class="field-label">🎭 إحساس الصوت</label>
                <select class="sel ps-sl-field" data-k="emotion">
                  ${ps.EMOTIONS.map((e) => `<option value="${e.id}" ${slide.emotion === e.id ? "selected" : ""}>${esc(e.label)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">🎥 حركة الكاميرا</label>
                <select class="sel ps-sl-field" data-k="camera">
                  ${ps.CAMERA_MOVES.map((c) => `<option value="${c.id}" ${slide.camera === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">✨ مؤثر بصري (VFX)</label>
                <select class="sel ps-sl-field" data-k="vfx">
                  ${vfxs.map((v) => `<option value="${v.id}" ${slide.vfx === v.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">💡 إضاءة ديناميكية</label>
                <select class="sel ps-sl-field" data-k="light">
                  ${lights.map((l) => `<option value="${l.id}" ${slide.light === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">🔊 مؤثر صوتي</label>
                <select class="sel ps-sl-field" data-k="sfx">
                  ${sfxs.map((s) => `<option value="${s.id}" ${slide.sfx === s.id ? "selected" : ""}>${s.ico} ${esc(s.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">🎨 ألوان (LUT)</label>
                <select class="sel ps-sl-field" data-k="lut">
                  ${luts.map((l) => `<option value="${l.id}" ${slide.lut === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
                </select>
              </div>
            </div>
            <label class="field-label">🎙️ راوي مخصص لهذه الشريحة (اختياري للحوار المزدوج!)</label>
            <select class="sel ps-sl-field" data-k="narratorId">
              <option value="" ${!slide.narratorId ? "selected" : ""}>— الراوي العام / التبديل التلقائي —</option>
              ${ps.NARRATORS.map((n) => `<option value="${n.id}" ${slide.narratorId === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}
            </select>
            ` : ""}
          </section>` : ""}

          ${PHOTO_SUBTAB === "narrator" ? `
          <section class="card card-teal">
            <span class="badge badge-teal">🎙️ ٢٤ راوي مصري + وضع الحوار المزدوج + ٧ أجواء طبيعية مستمرة!</span>
            ${(() => {
              const vs = window.KEMET_AUDIO?.getVoiceEngineStatus?.();
              if (!vs) return "";
              return `<div id="psVoiceEngineStatus" class="sub-box" style="margin-top:8px;font-size:0.78rem;border-color:${vs.hasArabic ? "rgba(20,184,166,0.5)" : "rgba(245,158,11,0.55)"}">
                <strong>🔊 حالة محرك النطق العربي:</strong> <span style="color:${vs.hasArabic ? "#5EEAD4" : "#FDE68A"}">${esc(vs.label)}</span>
              </div>`;
            })()}
            <label class="field-label">١) الراوي الأساسي</label>
            <div style="display:flex;gap:6px">
              <select class="sel" id="psNarrSel" style="flex:1">
                <optgroup label="👨 ١٢ راوي مصري رجالي">
                  ${ps.NARRATORS.filter((n) => n.gender === "male").map((n) => `<option value="${n.id}" ${proj.narratorId === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}
                </optgroup>
                <optgroup label="👩 ١٢ راوية مصرية نسائية">
                  ${ps.NARRATORS.filter((n) => n.gender === "female").map((n) => `<option value="${n.id}" ${proj.narratorId === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}
                </optgroup>
              </select>
              <button type="button" class="btn ${isNarrPlaying ? "btn-danger" : "btn-gold"} btn-sm" id="psTestNarrBtn">${isNarrPlaying ? "⏹️ إيقاف" : "▶️ اسمع"}</button>
            </div>

            <!-- Dual-Narrator Podcast Mode -->
            <div class="sub-box" style="margin-top:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <strong style="font-size:0.84rem">🎭 وضع الحوار المزدوج (راوي ⇄ راوية بالتبادل على الصور)</strong>
                <button type="button" class="btn btn-sm ${proj.dualNarratorMode ? "btn-gold" : "btn-outline"}" id="psDualNarrBtn">${proj.dualNarratorMode ? "✅ مفعّل (بودكاست)" : "تفعيل المزدوج"}</button>
              </div>
              ${proj.dualNarratorMode ? `
              <label class="field-label">٢) الراوي الثاني (يتبدّل تلقائيًا في الشرائح الزوجية)</label>
              <div style="display:flex;gap:6px">
                <select class="sel" id="psNarr2Sel" style="flex:1">
                  ${ps.NARRATORS.map((n) => `<option value="${n.id}" ${(proj.narrator2Id || "N_F01") === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}
                </select>
                <button type="button" class="btn ${ACTIVE_NARR_PREVIEW === "narr2" ? "btn-danger" : "btn-teal"} btn-sm" id="psTestNarr2Btn">${ACTIVE_NARR_PREVIEW === "narr2" ? "⏹️" : "▶️"}</button>
              </div>` : ""}
            </div>

            <!-- Continuous Environmental Ambience Mixer (3rd Audio Layer!) -->
            <div class="sub-box" style="margin-top:10px">
              <strong style="font-size:0.84rem">🌧️ ميكسر الأجواء الطبيعية المستمرة (طبقة صوت تالتة ورا الراوي!)</strong>
              <div style="display:flex;gap:6px;margin-top:6px">
                <select class="sel" id="psAmbSel" style="flex:1">
                  ${(window.KEMET_AUDIO?.AMBIENCE_LIST || []).map((a) => `<option value="${a.id}" ${(proj.ambienceId || "none") === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
                </select>
                <button type="button" class="btn ${ACTIVE_NARR_PREVIEW === "amb_prev" ? "btn-danger" : "btn-teal"} btn-sm" id="psTestAmbBtn">${ACTIVE_NARR_PREVIEW === "amb_prev" ? "⏹️ إيقاف" : "▶️ اسمع الجو"}</button>
              </div>
              <label class="field-label">مستوى صوت الأجواء الطبيعية (<span id="psAmbVolLbl">${Math.round((proj.ambienceVol ?? 0.42) * 100)}%</span>)</label>
              <input type="range" class="mixer-slider" id="psAmbVolSl" min="0" max="100" value="${Math.round((proj.ambienceVol ?? 0.42) * 100)}" />
            </div>

            <div class="grid-2" style="margin-top:8px">
              <div>
                <label class="field-label">🎵 الموسيقى التصويرية</label>
                <select class="sel" id="psMusicSel">
                  ${musics.map((m) => `<option value="${m.id}" ${proj.musicMood === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">🌊 الانتقال بين الصور</label>
                <select class="sel" id="psTransSel">
                  ${ps.TRANSITIONS.map((t) => `<option value="${t.id}" ${proj.transition === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
                </select>
              </div>
            </div>

            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
              <button type="button" class="btn btn-sm ${proj.showVisualizer ? "btn-teal" : "btn-outline"}" id="psTogVizBtn">📊 موجة الصوت التفاعلية: ${proj.showVisualizer ? "مفعّلة ✓" : "مقفولة"}</button>
              <button type="button" class="btn btn-sm ${proj.showLetterbox ? "btn-teal" : "btn-outline"}" id="psTogLbBtn">🎬 إطار سينمائي: ${proj.showLetterbox ? "مفعّل ✓" : "مقفول"}</button>
            </div>
          </section>` : ""}

          ${PHOTO_SUBTAB === "fonts" ? `
          <section class="card card-gold">
            <span class="badge badge-gold">✍️ مكتبة الخطوط العربية والإعلانية الضخمة (٢٠ خط + ٧ حركات متزامنة!)</span>

            <label class="field-label">١) حركة النص المتناغمة مع التعليق الصوتي</label>
            <select class="sel" id="psAnimSel">
              ${ps.TEXT_ANIMS.map((a) => `<option value="${a.id}" ${proj.textAnim === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
            </select>

            <label class="field-label">٢) اختار الخط العربي أو الإعلاني (معاينة حية للخط!)</label>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-height:230px;overflow-y:auto;padding:2px">
              ${ps.ARABIC_FONTS.map((f) => `
                <button type="button" class="font-chip ${proj.fontFamily === f.id ? "active" : ""}" data-font="${esc(f.id)}" style="font-family:'${esc(f.id)}',Cairo,sans-serif">
                  <span style="font-size:0.95rem;font-weight:800">كميت للسينما</span>
                  <small style="font-family:Cairo,sans-serif;font-size:0.68rem;opacity:0.75">${esc(f.cat)} · ${esc(f.id)}</small>
                </button>
              `).join("")}
            </div>

            <div class="grid-3" style="margin-top:10px">
              <div>
                <label class="field-label">لون النص</label>
                <input type="color" class="inp" id="psColText" value="${esc(proj.textColor || "#FFFFFF")}" style="height:38px;padding:3px" />
              </div>
              <div>
                <label class="field-label">لون التمييز</label>
                <input type="color" class="inp" id="psColAcc" value="${esc(proj.accentColor || "#F59E0B")}" style="height:38px;padding:3px" />
              </div>
              <div>
                <label class="field-label">مكان النص</label>
                <select class="sel" id="psPosSel">
                  <option value="bottom" ${proj.textPos === "bottom" ? "selected" : ""}>أسفل</option>
                  <option value="middle" ${proj.textPos === "middle" ? "selected" : ""}>المنتصف</option>
                  <option value="top" ${proj.textPos === "top" ? "selected" : ""}>أعلى</option>
                </select>
              </div>
            </div>

            <label class="field-label">حجم الخط (<span id="psFsLbl">${Math.round((proj.fontSizeMul || 1) * 100)}%</span>)</label>
            <input type="range" class="mixer-slider" id="psFsSl" min="70" max="145" value="${Math.round((proj.fontSizeMul || 1) * 100)}" />
          </section>` : ""}

          ${PHOTO_SUBTAB === "watermark" ? `
          <section class="card card-teal">
            <span class="badge badge-teal">🏷️ استوديو الووتر مارك (محفوظ في حسابك ويطبق على كل فيديوهاتك!)</span>
            <div style="display:flex;gap:8px;align-items:center;margin:10px 0">
              <button type="button" class="btn btn-sm ${wm.enabled ? "btn-gold" : "btn-outline"}" id="wmToggleBtn">${wm.enabled ? "✅ الووتر مارك مفعّل" : "⭕ الووتر مارك مقفول — اضغط للتفعيل"}</button>
              <select class="sel" id="wmModeSel" style="width:auto">
                <option value="image" ${wm.mode !== "text" ? "selected" : ""}>🖼️ صورة / لوجو</option>
                <option value="text" ${wm.mode === "text" ? "selected" : ""}>✍️ نص باسم القناة</option>
              </select>
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <label class="btn btn-gold btn-sm" style="cursor:pointer;flex:1">
                📷 رفع لوجو من الجهاز (PNG/WebP)
                <input type="file" id="wmFileInp" accept="image/*" hidden />
              </label>
              ${wm.src ? `<button type="button" class="btn btn-danger btn-sm" id="wmClearImgBtn">🗑️ مسح اللوجو</button>` : ""}
            </div>

            <label class="field-label">أو الصق رابط مباشر لصورة الووتر مارك (URL)</label>
            <div style="display:flex;gap:6px">
              <input class="inp ltr" id="wmUrlInp" value="${wm.src && /^https?:\/\//i.test(wm.src) ? esc(wm.src) : ""}" placeholder="https://example.com/logo.png" style="flex:1" />
              <button type="button" class="btn btn-teal btn-sm" id="wmApplyUrlBtn">تطبيق</button>
            </div>

            <label class="field-label">أو نص الووتر مارك (اسم القناة / المسلسل)</label>
            <input class="inp" id="wmTextInp" value="${esc(wm.text || "كميت سينما AI")}" />

            <div class="grid-3" style="margin-top:8px">
              <div>
                <label class="field-label">المكان</label>
                <select class="sel" id="wmPosSel">
                  <option value="top_left" ${wm.pos === "top_left" ? "selected" : ""}>أعلى يسار</option>
                  <option value="top_right" ${wm.pos === "top_right" ? "selected" : ""}>أعلى يمين</option>
                  <option value="bottom_left" ${wm.pos === "bottom_left" ? "selected" : ""}>أسفل يسار</option>
                  <option value="bottom_right" ${wm.pos === "bottom_right" ? "selected" : ""}>أسفل يمين</option>
                  <option value="center" ${wm.pos === "center" ? "selected" : ""}>المنتصف</option>
                  <option value="floating" ${wm.pos === "floating" ? "selected" : ""}>🛡️ متحرك ضد السرقة</option>
                </select>
              </div>
              <div>
                <label class="field-label">الشفافية (${Math.round((wm.opacity ?? 0.78) * 100)}%)</label>
                <input type="range" class="mixer-slider" id="wmOpSl" min="15" max="100" value="${Math.round((wm.opacity ?? 0.78) * 100)}" />
              </div>
              <div>
                <label class="field-label">الحجم (${Math.round((wm.scale ?? 0.16) * 100)}%)</label>
                <input type="range" class="mixer-slider" id="wmScSl" min="8" max="35" value="${Math.round((wm.scale ?? 0.16) * 100)}" />
              </div>
            </div>

            <!-- Animated Intro & Subscribe/Like/Bell Outro Panel -->
            <div class="sub-box" style="margin-top:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <strong style="font-size:0.86rem">🔔 مقدمة القناة وخاتمة الاشتراك واللايك المتحركة (Intro & Outro)</strong>
                <button type="button" class="btn btn-gold btn-sm" id="psPrevOutroBtn">👁️ معاينة الخاتمة الآن</button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                <button type="button" class="btn btn-sm ${proj.showIntro ? "btn-teal" : "btn-outline"}" id="psTogIntroBtn">🎬 مقدمة سينمائية: ${proj.showIntro ? "مفعّلة ✓" : "مقفولة"}</button>
                <button type="button" class="btn btn-sm ${proj.showOutro ? "btn-teal" : "btn-outline"}" id="psTogOutroBtn">🔔 خاتمة لايك واشتراك: ${proj.showOutro ? "مفعّلة ✓" : "مقفولة"}</button>
              </div>
              <label class="field-label">اسم القناة في المقدمة والخاتمة</label>
              <input class="inp ps-io-field" data-k="channelName" value="${esc(proj.channelName || "قناة كميت للسينما والحكايات")}" />
              <label class="field-label">نص الدعوة للاشتراك على الشاشة</label>
              <input class="inp ps-io-field" data-k="outroCta" value="${esc(proj.outroCta || "اشترك في القناة وفعل الجرس 🔔 · لايك وشير!")}" />
              <label class="field-label">الجملة المنطوقة بصوت الراوي في الخاتمة</label>
              <input class="inp ps-io-field" data-k="outroSpoken" value="${esc(proj.outroSpoken || "")}" />
            </div>
          </section>` : ""}
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * TAB: 🔐 حسابي ومواقع التوليد والحصص اليومية (AI Accounts & Quota Vault)
   * ========================================================================= */
  function renderAccountsTab() {
    const acc = window.KEMET_ACCOUNTS;
    if (!acc) return "";
    const u = acc.getCurrentUser();
    const quotas = acc.getQuotaState();
    const isAdm = acc.isCurrentAdmin();

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <span class="badge ${isAdm ? "badge-gold" : "badge-teal"}">${u ? (isAdm ? "👑 المدير العام — صلاحيات كاملة" : "👤 حساب مسجّل بالإيميل") : "🔓 وضع الضيف (سجّل بإيميلك لحفظ شغلك)"}</span>
            <h2 style="margin:5px 0 2px">${u ? `${esc(u.name)} (${esc(u.email)})` : "حسابك ومشاريعك ومواقع التوليد"}</h2>
            <p class="muted" style="margin:0;font-size:0.82rem">المفاتيح تُحفظ محليًا على جهازك. استخدم مفاتيح حسابات Free tier فقط؛ لا تربط وسيلة دفع، ولا يوجد تحويل تلقائي إلى موديل مدفوع.</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${u ? `
              ${isAdm ? `<button type="button" class="btn btn-gold btn-sm" id="accOpenAdminBtn">👑 لوحة المدير</button>` : ""}
              <button type="button" class="btn btn-outline btn-sm" id="accSignOutBtn">🚪 تسجيل الخروج</button>
            ` : `
              <button type="button" class="btn btn-gold btn-sm" id="accOpenLoginBtn">🔐 تسجيل دخول بالإيميل</button>
              <button type="button" class="btn btn-teal btn-sm" id="accOpenRegBtn">✨ حساب جديد</button>
            `}
          </div>
        </div>

        ${u && !u.vip ? `
        <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
          <input class="inp ltr" id="vipCodeInp" style="flex:1;min-width:180px" placeholder="معاك كود VIP من المدير؟ اكتبه هنا..." />
          <button type="button" class="btn btn-teal btn-sm" id="redeemVipBtn">🎁 تفعيل VIP</button>
        </div>` : ""}
      </section>

      <!-- AI Provider Accounts & Daily Quota Vault -->
      <section class="card card-teal">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="badge badge-teal">🏦 AI ACCOUNTS & DAILY QUOTA VAULT</span>
            <h3 style="margin:4px 0 0">خزنة حسابات مواقع التوليد وإدارة الحصص اليومية</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="resetQuotaBtn">🔄 تصفير عدّاد اليوم</button>
        </div>
        <p class="muted" style="margin:0 0 12px;font-size:0.82rem">اربط خدمات مجانية فقط: Gemini/Groq/OpenRouter للنص، Azure Speech F0 للصوت المصري (المنطقة|المفتاح، 500 ألف حرف شهريًا)، وCloudflare Workers AI للصور (FREE|Account ID|Token، حساب Workers Free فقط، 10 آلاف Neurons يوميًا). مفاتيح BYOK تُحفظ على جهازك في المتصفح؛ لا تشاركها ولا تستخدم حسابًا عليه Billing أو ترقية مدفوعة. لا يوجد fallback مدفوع.</p>

        <div class="grid-2">
          ${quotas.map((q) => {
            const val = acc.getProviderValue(q.id);
            const isLocal = q.type === "local";
            return `
            <div class="sub-box" data-quota-id="${esc(q.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                <strong style="font-size:0.86rem">${esc(q.name)}</strong>
                <span class="badge ${q.configured ? "badge-teal" : "badge-gold"}">${isLocal ? "✅ شغّال محليًا" : q.configured ? "✅ مربوط" : "⚪ غير مضاف"}</span>
              </div>
              <div class="muted" style="font-size:0.74rem;margin-bottom:6px">${esc(q.freeNote)}</div>
              ${isLocal ? "" : `
              <div style="display:flex;gap:5px">
                <input class="inp ltr prov-inp" data-pid="${q.id}" type="${q.type === "key" ? "password" : "text"}" value="${esc(val)}" placeholder="${esc(q.placeholder)}" style="flex:1;padding:6px 8px;font-size:0.78rem" />
                <button type="button" class="btn btn-gold btn-sm save-prov-btn" data-pid="${q.id}">حفظ</button>
              </div>`}
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;margin-top:6px;color:#94A3B8">
                <span>مستهلك اليوم: <strong style="color:#FDE68A" data-quota-used="${esc(q.id)}">${q.used}</strong></span>
                <span>المتبقي: <strong style="color:#5EEAD4">${q.remaining === null ? "حسب حد المزود" : q.remaining}</strong> ${esc(q.unit)}</span>
              </div>
              ${q.remaining === null ? "" : `<div class="prog-bar" style="height:6px;margin-top:4px"><div class="prog-fill" style="width:${q.pct}%"></div></div>`}
            </div>`;
          }).join("")}
        </div>
      </section>

      <!-- Per-User Saved Projects Library (IndexedDB) -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <h3 style="margin:0">📂 مكتبة مشاريعك المحفوظة (${SAVED_PROJECTS_CACHE.length})</h3>
          <button type="button" class="btn btn-gold btn-sm" id="saveCurPhotoProjNowBtn">💾 احفظ مشروع الصور الحالي</button>
        </div>
        ${SAVED_PROJECTS_CACHE.length ? `
        <div class="grid-2">
          ${SAVED_PROJECTS_CACHE.map((pr) => `
            <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div>
                <strong>${pr.kind === "photo" ? "🖼️" : "🎬"} ${esc(pr.title)}</strong>
                <div class="muted" style="font-size:0.74rem">${pr.scenesCount} مشاهد/صور · ${esc(String(pr.updatedAt || "").slice(0, 10))}</div>
              </div>
              <div style="display:flex;gap:4px">
                <button type="button" class="btn btn-teal btn-sm open-saved-proj-btn" data-id="${esc(pr.id)}">فتح</button>
                <button type="button" class="btn btn-danger btn-sm del-saved-proj-btn" data-id="${esc(pr.id)}">🗑️</button>
              </div>
            </div>
          `).join("")}
        </div>` : `<div class="muted" style="font-size:0.84rem">لسه ما حفظتش مشاريع هنا — اضغط «💾 حفظ» في استوديو الصور أو المونتاج وهتظهر كلها هنا فورًا!</div>`}
      </section>
    `;
  }

  /* =========================================================================
   * TAB: 👑 لوحة تحكم الإدارة (AUTHORIZED ADMIN ONLY — NEVER EXPOSE EMAIL!)
   * ========================================================================= */
  function renderAdminTab() {
    const acc = window.KEMET_ACCOUNTS;
    if (!acc?.isCurrentAdmin?.()) {
      return `
        <section class="card card-gold" style="text-align:center;padding:28px">
          <div style="font-size:2.4rem">👑</div>
          <h2>دخول الإدارة</h2>
          <p class="muted">هذه اللوحة محمية ومخصصة لحساب الإدارة المصرّح به فقط.</p>
          <button type="button" class="btn btn-gold" id="promptAdminLoginBtn">🔓 تسجيل دخول الإدارة</button>
        </section>
      `;
    }

    const users = Object.values(acc.loadUsers());
    const cfg = acc.getAdminConfig();
    const lockLabels = [
      ["photoStudio", "🖼️ استوديو الفيديو بالصور Pro"],
      ["zipImporter", "📦 استيراد حزم الـ ZIP"],
      ["quotaVault", "🏦 خزنة مواقع التوليد"],
      ["export1080p", "🎬 تصدير دقة 1080p HD"],
      ["season30", "📅 خريطة ٣٠ حلقة رمضان"],
      ["customWatermark", "🏷️ تخصيص/إزالة الووتر مارك"],
    ];

    return `
      <section class="card card-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <span class="badge badge-gold">👑 SUPER ADMIN · FULL ACCESS</span>
            <h2 style="margin:5px 0 0">لوحة تحكم المدير العام — كميت سينما AI v5.6</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-teal btn-sm" id="admExportDbBtn">💾 نسخة احتياطية كاملة (JSON)</button>
            <button type="button" class="btn btn-outline btn-sm" id="admNewVipCodeBtn">🎁 توليد كود VIP جديد</button>
          </div>
        </div>

        <div class="grid-3" style="margin-top:12px">
          <div class="sub-box"><strong>👥 المستخدمين المسجّلين</strong><div style="font-size:1.4rem;font-weight:900;color:#FDE68A">${users.length}</div></div>
          <div class="sub-box"><strong>🎁 أكواد VIP الفعّالة</strong><div style="font-size:1.4rem;font-weight:900;color:#5EEAD4">${(cfg.vipCodes || []).length}</div></div>
          <div class="sub-box"><strong>🔒 الأقسام المقفولة للـ VIP</strong><div style="font-size:1.4rem;font-weight:900;color:#FCA5A5">${Object.values(cfg.locks || {}).filter(Boolean).length} / 6</div></div>
        </div>
      </section>

      <div class="grid-2">
        <!-- Feature Locks & Monetization -->
        <section class="card card-teal">
          <h3 style="margin:0 0 8px">🔒 التحكم في فتح وقفل الأقسام (مجاني / VIP)</h3>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${lockLabels.map(([k, lbl]) => `
              <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(2,6,23,0.45);padding:8px 10px;border-radius:10px">
                <span style="font-size:0.84rem">${lbl}</span>
                <button type="button" class="btn btn-sm ${cfg.locks?.[k] ? "btn-danger" : "btn-teal"} adm-lock-btn" data-k="${k}">
                  ${cfg.locks?.[k] ? "🔒 مقفول (VIP)" : "🔓 مفتوح للجميع"}
                </button>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Global Announcement & VIP Codes -->
        <section class="card">
          <h3 style="margin:0 0 8px">📢 رسالة إعلان عامة لكل المستخدمين</h3>
          <textarea class="txt" id="admAnnounceInp" rows="2" placeholder="اكتب إعلانًا أو تنبيهًا يظهر في أعلى المنصة لجميع المستخدمين...">${esc(cfg.announcement || "")}</textarea>
          <button type="button" class="btn btn-gold btn-sm" id="admSaveAnnounceBtn" style="margin-top:6px">💾 حفظ ونشر الإعلان</button>

          <h4 style="margin:14px 0 6px">🎁 أكواد التفعيل VIP (انسخها واديها للمشتركين)</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${(cfg.vipCodes || []).map((c) => `<span class="badge badge-teal ltr">${esc(c)}</span>`).join("")}
          </div>
        </section>
      </div>

      <!-- Registered Users Table -->
      <section class="card">
        <h3 style="margin:0 0 10px">👥 إدارة الحسابات المسجّلة بالإيميل</h3>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${users.map((u) => `
            <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
              <div>
                <strong>${u.role === "admin" ? "👑" : "👤"} ${esc(u.name)}</strong>
                <span class="muted ltr" style="font-size:0.78rem;margin-right:6px">${esc(u.email)}</span>
                <div class="muted" style="font-size:0.74rem">المشاريع: ${(u.projects || []).length} · آخر دخول: ${esc(String(u.lastLoginAt || "").slice(0, 10))}</div>
              </div>
              <div style="display:flex;gap:6px">
                ${u.role !== "admin" ? `
                  <button type="button" class="btn btn-sm ${u.vip ? "btn-gold" : "btn-outline"} adm-vip-user-btn" data-em="${esc(u.email)}">${u.vip ? "⭐ VIP مفعّل" : "ترقية VIP"}</button>
                  <button type="button" class="btn btn-danger btn-sm adm-del-user-btn" data-em="${esc(u.email)}">🗑️</button>
                ` : `<span class="badge badge-gold">المدير العام</span>`}
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderLockedNotice(name) {
    return `
      <section class="card card-gold" style="text-align:center;padding:26px">
        <div style="font-size:2.2rem">🔒</div>
        <h3>قسم «${esc(name)}» مخصص لحسابات VIP</h3>
        <p class="muted">تواصل مع الإدارة للحصول على كود التفعيل وأدخله في تبويب «🔐 حساباتي».</p>
        <button type="button" class="btn btn-gold" onclick="window.__kemetSwitchTab && window.__kemetSwitchTab('accounts')">🎁 إدخال كود VIP</button>
      </section>
    `;
  }

  /* =========================================================================
   * EVENT WIRING FOR ALL V5.0 VIEWS
   * ========================================================================= */
  function wirePhotoStudioEvents() {
    const ps = window.KEMET_PHOTO_STUDIO;
    const proj = getPhotoProj();
    const canvas = document.getElementById("photoCinemaCanvas");
    if (!ps || !proj) return;

    const refreshCanvas = () => { if (canvas && !ps.isPlaying()) ps.drawStaticPhotoFrame(canvas, proj, SELECTED_SLIDE_IDX); };
    if (canvas) refreshCanvas();

    // ZIP File & URL Import
    const zFile = document.getElementById("psZipFileInp");
    if (zFile) {
      zFile.onchange = async (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        try {
          toast("📦 جاري فك حزمة الـ ZIP وتوزيع الصور والسكربت...");
          const parsed = await window.KEMET_ZIP.parsePromptZipBuffer(await f.arrayBuffer());
          await applyParsedZipToPhotoStudio(parsed, false);
        } catch (err) { toast(`⚠️ ${err.message || "تعذر فك ملف ZIP"}`); }
      };
    }
    const zTpl = document.getElementById("psDlZipTplBtn");
    if (zTpl) zTpl.onclick = () => { window.KEMET_ZIP?.downloadTemplateZip?.(); toast("⬇️ تم تحميل قالب kemet-prompt-pack-template.zip!"); };

    const zUrlBtn = document.getElementById("psZipUrlBtn");
    if (zUrlBtn) {
      zUrlBtn.onclick = async () => {
        const url = document.getElementById("psZipUrlInp")?.value.trim();
        if (!url) { toast("🔗 الصق رابط ملف الـ ZIP أولًا."); return; }
        zUrlBtn.disabled = true;
        toast("🌐 جاري تحميل وفك ملف الـ ZIP من الرابط...");
        try {
          const parsed = await window.KEMET_ZIP.fetchZipFromUrl(url);
          await applyParsedZipToPhotoStudio(parsed, true);
        } catch (err) {
          toast(`⚠️ ${err.message || "تعذر تحميل الرابط"}`);
          zUrlBtn.disabled = false;
        }
      };
    }

    // Ratio & Save
    const rSel = document.getElementById("psRatioSel");
    if (rSel) rSel.onchange = () => { proj.aspectRatio = rSel.value; savePhotoProj(); refreshCanvas(); };
    const saveAccBtn = document.getElementById("psSaveToAccBtn");
    if (saveAccBtn) {
      saveAccBtn.onclick = async () => {
        await window.KEMET_ACCOUNTS?.saveProjectSnapshot?.(proj, "photo");
        SAVED_PROJECTS_CACHE = (await window.KEMET_ACCOUNTS?.listSavedProjects?.()) || [];
        toast("💾 تم حفظ مشروع الفيديو بالصور داخل حسابك بنجاح!");
      };
    }

    // Transport
    const setSt = (m) => { const el = document.getElementById("psStatusLbl"); if (el) el.textContent = m; };
    const setPr = (p) => {
      const f = document.getElementById("psProgFill"), l = document.getElementById("psProgPct");
      if (f) f.style.width = `${p}%`;
      if (l) l.textContent = `${p}%`;
    };
    const playBtn = document.getElementById("psPlayMovieBtn");
    if (playBtn && canvas) playBtn.onclick = () => ps.playPhotoMovie({ canvas, proj, recordVideo: false, onStatus: setSt, onProgress: setPr });
    const expBtn = document.getElementById("psExportMovieBtn");
    if (expBtn && canvas) {
      expBtn.onclick = async () => {
        expBtn.disabled = true;
        try {
          const res = await ps.playPhotoMovie({ canvas, proj, recordVideo: true, onStatus: setSt, onProgress: setPr });
          if (res && res.exported && res.blobUrl && res.sizeKb > 0) {
            LAST_EXPORTED_PHOTO_VIDEO = res;
            toast(`✅ تم تصدير ملف فيديو حقيقي (${res.filename} · ${res.sizeKb} KB)!`);
            window.__kemetRender?.();
          } else {
            LAST_EXPORTED_PHOTO_VIDEO = null;
            toast("⚠️ تعذر إنتاج ملف فيديو صالح في هذا المتصفح — جرّب Chrome أو أعد المحاولة.");
          }
        } finally {
          expBtn.disabled = false;
        }
      };
    }
    const stopBtn = document.getElementById("psStopMovieBtn");
    if (stopBtn) stopBtn.onclick = () => { ps.stopPhotoPlayback(); setSt("⏹️ تم الإيقاف."); refreshCanvas(); };

    // Multi-photo file upload
    const addFiles = document.getElementById("psAddFilesInp");
    if (addFiles) {
      addFiles.onchange = async (ev) => {
        const files = Array.from(ev.target.files || []);
        if (!files.length) return;
        for (const f of files.slice(0, 20)) {
          const dataUrl = await new Promise((res) => {
            const fr = new FileReader();
            fr.onload = () => res(String(fr.result || ""));
            fr.readAsDataURL(f);
          });
          proj.slides.push({
            id: `ps_${Date.now()}_${Math.random()}`,
            img: dataUrl,
            headline: f.name.replace(/\.[^.]+$/, "").slice(0, 24),
            narration: `مشهد جديد: ${f.name.replace(/\.[^.]+$/, "")}`,
            emotion: "dramatic", camera: "zoom_in", vfx: "dust_motes", light: "golden_sunset", sfx: "dramatic_boom", lut: "saidi_warm",
          });
        }
        SELECTED_SLIDE_IDX = proj.slides.length - 1;
        savePhotoProj();
        toast(`✅ تمت إضافة ${files.length} صور للاستوديو!`);
        window.__kemetRender?.();
      };
    }

    // Storyboard & Subtabs
    document.querySelectorAll(".ps-slide-chip").forEach((b) => {
      b.onclick = () => { SELECTED_SLIDE_IDX = Number(b.dataset.idx); window.__kemetRender?.(); };
    });
    document.querySelectorAll(".ps-sub-btn").forEach((b) => {
      b.onclick = () => { PHOTO_SUBTAB = b.dataset.sub; window.__kemetRender?.(); };
    });

    // 10 Cinema Direction Modes
    document.querySelectorAll(".ps-mode-btn").forEach((b) => {
      b.onclick = () => {
        const m = ps.CINEMA_MODES.find((x) => x.id === b.dataset.id);
        if (!m) return;
        proj.mode = m.id; proj.musicMood = m.music; proj.transition = m.trans;
        proj.fontFamily = m.font; proj.textAnim = m.anim; proj.narratorId = m.narrator;
        proj.slides.forEach((s) => { s.lut = m.lut; s.vfx = m.vfx; s.light = m.light; s.camera = m.camera; s.sfx = m.sfx; });
        savePhotoProj();
        toast(`🎬 تم تطبيق وضع «${m.name}» بالكامل على كل الصور والراوي والخطوط!`);
        window.__kemetRender?.();
      };
    });

  
  // ===== Production Manager: job queue, progress, ETA, banner on entry =====
  const JOB_KEY = "kemet_production_jobs_v1";
  function loadJobs(){ try { return JSON.parse(localStorage.getItem(JOB_KEY) || "[]"); } catch(_){ return []; } }
  function saveJob(job){
    const jobs = loadJobs().filter((j)=>j.id!==job.id); jobs.unshift(job);
    try { localStorage.setItem(JOB_KEY, JSON.stringify(jobs.slice(0,20))); } catch(_){}
    const w = (window.KEMET_ACCOUNTS?.getProviderValue?.("worker")||"").replace(/\/$/,"");
    if (w) fetch(`${w}/api/jobs`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(job) }).catch(()=>{});
    showManagerBanner(); if (window.KEMET_MANAGER?.renderManagerPanel) window.KEMET_MANAGER.renderManagerPanel();
  }
  function showManagerBanner(){
    const jobs = loadJobs(); if (!jobs.length) return;
    let el = document.getElementById("kemetManagerBanner");
    if (!el) { el = document.createElement("div"); el.id="kemetManagerBanner";
      el.style.cssText="position:fixed;bottom:14px;inset-inline:14px;z-index:9999;background:#14100a;color:#f5d98b;border:1px solid #c9a227;border-radius:14px;padding:12px 16px;font-size:0.9rem;box-shadow:0 8px 30px rgba(0,0,0,.45)";
      document.body.appendChild(el); }
    const j = jobs[0];
    el.innerHTML = j.done
      ? `🎬 <b>مدير الإنتاج:</b> «${j.title}» خلص ١٠٠٪ وجاهز للتحميل من استوديو الإنتاج بالصور. <button onclick="this.parentElement.remove()" style="float:left">✕</button>`
      : `🎬 <b>مدير الإنتاج:</b> «${j.title}» في خط الإنتاج — ${j.stage} · تم ${j.percent}٪ · فاضل تقريبًا ${j.etaMin} دقيقة. الشغل محفوظ، تقدر تقفل وترجع. <button onclick="this.parentElement.remove()" style="float:left">✕</button>`;
  }
  window.KEMET_MANAGER = { loadJobs, saveJob, showManagerBanner };
  setTimeout(showManagerBanner, 1200);
  function renderManagerPanel(){
    const el = document.getElementById("psManagerPanel"); if (!el) return;
    const jobs = loadJobs();
    if (!jobs.length) { el.innerHTML = "أنا مدير الإنتاج. لسه مفيش شغل في الخط — حط برومبت فوق واضغط إنتاج، وأنا هقسم الشغل على المواقع المربوطة وأتابع النسبة والوقت لحد الإخراج النهائي."; return; }
    const pv=document.getElementById("mgrProviders");
    if (pv && !pv.dataset.done) { pv.dataset.done="1"; const w=(window.KEMET_ACCOUNTS?.getProviderValue?.("worker")||"").replace(/\/$/,"");
      if (w) fetch(`${w}/api/quota`).then(r=>r.json()).then(j=>{ const on=Object.entries(j.providers||{}).filter(([,v])=>v.configured).map(([k])=>k); pv.textContent=`حالة المواقع المربوطة (${on.length} شغال): ${on.join(" · ")} — لو موقع وقع، اللي بعده بيكمل تلقائيًا.`; }).catch(()=>{ pv.textContent="حالة المواقع: تعذر التحقق دلوقتي."; }); }
    el.innerHTML = jobs.slice(0,5).map((j)=>`🎬 <b>${j.title}</b> — ${j.done ? "خلص ١٠٠٪ وجاهز للتحميل ✅" : `${j.stage} · تم ${j.percent}٪ · فاضل تقريبًا ${j.etaMin} دقيقة`}<div style="height:8px;background:#333;border-radius:99px;overflow:hidden;margin:4px 0 8px"><div style="height:100%;width:${j.percent}%;background:linear-gradient(90deg,#c9a227,#f5d98b)"></div></div>`).join("");
  }
  window.KEMET_MANAGER.renderManagerPanel = renderManagerPanel;
  setInterval(renderManagerPanel, 3000); setTimeout(renderManagerPanel, 1300);

  // Auto-Split Script & AI Split
    const autoSplit = document.getElementById("psAutoSplitBtn");
    if (autoSplit) {
      autoSplit.onclick = () => {
        const txt = document.getElementById("psAutoScriptInp")?.value.trim();
        if (!txt) { toast("✍️ اكتب أو الصق النص الأول."); return; }
        ps.autoSplitScriptToSlides(proj, txt);
        SELECTED_SLIDE_IDX = 0;
        toast(`🪄 تم توزيع النص على ${proj.slides.length} شرائح مع الإحساس والمؤثرات!`);
        window.__kemetRender?.();
      };
    }

    const mgrBtn = document.getElementById("psManagerAskBtn");
    if (mgrBtn) mgrBtn.onclick = async () => {
      const q = document.getElementById("psManagerAsk")?.value.trim() || "إيه حالة الإنتاج؟";
      const rep = document.getElementById("psManagerReply");
      const jobs = window.KEMET_MANAGER?.loadJobs?.() || [];
      if (rep) rep.textContent = "🎩 مدير الإنتاج بيفكر...";
      const ctx = jobs.length ? jobs.map((j)=>`${j.title}: ${j.stage} ${j.percent}% eta ${j.etaMin}min done=${j.done}`).join(" | ") : "no jobs yet";
      const r = await window.KEMET_ACCOUNTS?.callSmartPlanEngine?.(`You are the AI production manager inside Kemet Cinema site. Answer Ahmed in Egyptian Arabic, short and clear. Jobs: ${ctx}. Question: ${q}`, {});
      if (rep) rep.textContent = (r && r.ok) ? `🎩 ${JSON.stringify(r.plan).slice(0,400)}` : `🎩 ${jobs.length ? `الشغل الحالي: ${jobs[0].title} — ${jobs[0].stage}، تم ${jobs[0].percent}٪، فاضل تقريبًا ${jobs[0].etaMin} دقيقة.` : "لسه مفيش شغل في خط الإنتاج."}`;
    };
    const agBtn = document.getElementById("mgrAgentBtn");
    if (agBtn) agBtn.onclick = async () => {
      const el = document.getElementById("mgrAgent");
      const w = (window.KEMET_ACCOUNTS?.getProviderValue?.("worker") || "").replace(/\/$/, "");
      if (!w) { el.textContent = "اربط محركك الأول من الإعدادات."; return; }
      try { const j = await (await fetch(`${w}/api/agent`)).json();
        el.innerHTML = `أي وكيل ذكاء اصطناعي يقدر يرتبط وينتج من هنا:<br>رابط الربط: <b>${w}/api/agent</b><br>الخطوات: ${j.workflow.join(" ← ")}`;
      } catch { el.textContent = "تعذر جلب بيانات الربط."; }
    };
    const aiSplit = document.getElementById("psAiSplitBtn");
    if (aiSplit) {
      aiSplit.onclick = async () => {
        if (!window.KEMET_ACCOUNTS?.getCurrentEmail?.()) { toast("🔐 سجّل دخولك بالإيميل الأول، وبعدين اربط مواقع التوليد بتاعتك من خزنة المزودين عشان تنتج."); return; }
        const txt = document.getElementById("psAutoScriptInp")?.value.trim();
        if (!txt) { toast("✍️ حط البرومبت الأول."); return; }
        const statusEl = document.getElementById("psOneButtonStatus");
        const say = (m) => { if (statusEl) statusEl.textContent = m; setSt(m); };
        aiSplit.disabled = true;
        const jobId = `job_${Date.now()}`; const jobStart = Date.now();
        const job = (stage, percent, done=false) => { const elapsed=(Date.now()-jobStart)/60000; const eta = percent>2 ? Math.max(1, Math.round(elapsed/percent*(100-percent))) : 5;
          window.KEMET_MANAGER?.saveJob({ id: jobId, title: proj.title || txt.slice(0,60), owner: window.KEMET_ACCOUNTS?.getCurrentEmail?.()||"", stage, percent, etaMin: eta, done }); };
        try {
          job("استلام البرومبت وتقسيم الشغل على المواقع", 3);
          // 1) Directing plan: scenes, dialogue, camera, effects, music, voices
          say("🎬 ١/٤: كتابة خطة الإخراج والسيناريو والحوار والمؤثرات...");
          const r = await window.KEMET_ACCOUNTS?.callSmartPlanEngine?.(txt, { mode: proj.mode });
          let plan = (r && r.ok && Array.isArray(r.plan?.slides) && r.plan.slides.length) ? r.plan : null;
          if (!plan) {
            ps.autoSplitScriptToSlides(proj, txt);
            plan = { title: proj.title, slides: proj.slides.map((s) => ({ ...s, imagePromptEn: `Cinematic photorealistic Egyptian film still: ${s.headline}, ${s.narration}` })) };
          }
          const chars = Array.isArray(plan.characters) ? plan.characters : [];
          const dna = chars.map((c) => c.visual_dna_en || c.visualDnaEn || "").filter(Boolean).join("; ");
          proj.title = plan.title || plan.series?.title || proj.title;
          proj.aspectRatio = plan.aspect || plan.series?.aspect || proj.aspectRatio || "16:9";
          proj.musicMood = plan.musicMood || proj.musicMood || "sad_ney";
          proj.showIntro = false; proj.showOutro = false; proj.transition = "crossfade"; proj.aspect = "16:9";
          const femaleLead = chars[0]?.gender === "female" || /ليلى|ست|بنت|أم|جدت/.test(txt);
          const mgrNarr = document.getElementById("mgrNarrator")?.value;
          proj.narratorId = mgrNarr === "female" ? "N_F01" : mgrNarr === "male" ? "N_M01" : (femaleLead ? "N_F01" : "N_M01");
          const chosenAspect = document.getElementById("mgrAspect")?.value || "16:9";
          proj.aspect = chosenAspect;
          proj.aspectRatio = chosenAspect;
          proj.transition = "crossfade";
          const INSTR = /حوار مصري|راو(ي|ية) مصري|موسيقى|مؤثرات|إضاءة|غلاف|نهاية مفتوحة|مسلسل درامي|برومبت|سيناريو|خطة إخراج|تعليمات|ملحوظة|تنبيه|كاميرا|لقطة (قريبة|واسعة|متوسطة)|16:9|9:16|شخصيات\s*:|لوكيشن|ديكور|موتيف|اشترك في القناة|فعّل الجرس/;
          let slides = plan.slides.filter((s)=>{ const h=String(s.headline||""), n=String(s.narration||"");
            if (INSTR.test(h)) return false;
            if (INSTR.test(n) && (n.length<90 || /[:：]/.test(n.slice(0,40)))) return false;
            return n.trim().length>=12; }).slice(0, 10);
          if (slides.length < 8) {
            const sentences = txt.split(/[.!؟\n،]/).map((x)=>x.trim()).filter((x)=>x.length>12);
            const shots = ["wide establishing shot of the location","medium shot, character enters","close-up on hands and the key object","two-shot dialogue, mother warns her","over-shoulder shot at the wooden door","close-up face reaction, suspense","interior reveal shot, old photo and letter","final close-up, open question look to camera"];
            const usedNar = new Set(slides.map((x)=>String(x.narration||"").slice(0,40)));
            const extra = shots.map((sh,i)=>({ headline: sentences[i]?.slice(0,60) || `مشهد ${i+1}`,
              narration: sentences[i] || txt.slice(0,120),
              dialogue: "",
              imagePromptEn: `${sh}. ${sentences[i]||txt.slice(0,160)}`, durationSec: 8,
              sfx: /بحر/.test(sentences[i]||"") ? "sea_waves" : /باب/.test(sentences[i]||"") ? "door_creak" : /مفتاح/.test(sentences[i]||"") ? "key_turn" : /ورق|جواب/.test(sentences[i]||"") ? "paper_rustle" : "none" }))
              .filter((x)=>!usedNar.has(String(x.narration).slice(0,40)));
            slides = slides.concat(extra).slice(0, 10);
            if (slides.length < 6) slides = extra.slice(0, 8);
          }
          const camCycle = ["slow_zoom_in", "pan_left", "zoom_out", "pan_right", "dolly_dramatic", "tilt_rise"];
          proj.slides = slides.map((s, i) => ({
            id: `one_${Date.now()}_${i}`, img: "",
            headline: s.headline || s.title || `مشهد ${i + 1}`,
            narration: String(s.narration || s.line || s.text || "").slice(0, 220),
            dialogue: s.dialogue || "",
            durationSec: Math.min(10, Number(s.durationSec || s.duration_sec || 7) || 7),
            emotion: s.emotion || "dramatic",
            camera: s.camera || camCycle[i % camCycle.length],
            vfx: s.vfx || "dust_motes", light: s.light || "dawn_gold",
            sfx: s.sfx || "none", lut: s.lut || "teal_orange",
            imagePromptEn: s.imagePromptEn || s.image_prompt_en || "",
          }));
          const isNightPrompt = /بالليل|ليل|ليلاً|ظلام/i.test(txt);
          const lockLight = isNightPrompt ? "night_moon" : (proj.slides[0]?.light || "dawn_gold");
          const lockLut = isNightPrompt ? "dark_cinema" : (proj.slides[0]?.lut || "teal_orange");
          proj.slides.forEach((x, idx) => {
            x.light = lockLight;
            x.lut = lockLut;
            if (!x.camera) x.camera = camCycle[idx % camCycle.length];
          });

          // 2) Cinematic DISTINCT images per shot — put distinct camera framing & scene action FIRST (FLUX CLIP 77-token rule!)
          const SHOT_FRAMINGS = [
            "Wide establishing 16:9 cinema shot, deep atmospheric perspective",
            "Medium tracking shot from the side, natural movement",
            "Tight macro close-up shot on hands and key story prop, shallow depth of field",
            "Dramatic over-the-shoulder two-shot conversation, soft bokeh",
            "Low-angle suspenseful doorway shot, dramatic shafts of light",
            "Intimate emotional close-up portrait reaction, expressive eyes",
            "Interior reveal medium-wide shot with warm lantern shadows",
            "Cinematic final wide silhouette shot, atmospheric horizon",
          ];
          const DISTINCT_FALLBACKS = [
            "assets/locations/cairo_night.jpg",
            "assets/cast/mansour.jpg",
            "assets/locations/wooden_door_night.jpg",
            "assets/cast/nafisa.jpg",
            "assets/locations/lantern_courtyard.jpg",
            "assets/cast/layla.jpg",
            "assets/locations/dawwar_sunset.jpg",
            "assets/locations/nile_sunset.jpg",
          ];
          const shortDna = String(dna || "").slice(0, 140);
          for (let i = 0; i < proj.slides.length; i++) {
            const s = proj.slides[i];
            say(`🎨 ٢/٤: توليد لقطة مميزة للمشهد ${i + 1}/${proj.slides.length}...`);
            setPr(Math.round(15 + (i / proj.slides.length) * 55));
            const sceneAction = String(s.imagePromptEn || s.headline || s.narration || "").slice(0, 260);
            const prompt = `${SHOT_FRAMINGS[i % SHOT_FRAMINGS.length]}: ${sceneAction}. ${shortDna ? `Character look: ${shortDna}.` : ""} ${isNightPrompt ? "Deep moonlit night lighting, dark shadows." : "Consistent natural Egyptian cinema lighting."} Photorealistic 35mm widescreen film still, sharp focus, no text, no watermark`;
            const img = await window.KEMET_ACCOUNTS?.callSmartImageEngine?.({ prompt, seed: 441821 + i * 997, width: 1024, height: 576 });
            // NEVER copy previous slide's image! Use distinct real Egyptian fallback if generation fails
            s.img = (img && img.ok && img.image) ? img.image : DISTINCT_FALLBACKS[i % DISTINCT_FALLBACKS.length];
          }
          // Cover thumbnail first + outro last (use distinct shot for outro instead of repeating last slide!)
          const hookQ = [slides[0]?.headline, ...(String(slides[0]?.narration||"").match(/[^.!؟]*؟/g)||[])].find((x)=>x && /؟/.test(x));
          const coverHeadline = (hookQ ? String(hookQ).trim().slice(0,60) : proj.title) || slides[0]?.headline || "حلقة جديدة";
          proj.slides.unshift({
            id: `cover_${Date.now()}`, img: proj.slides[0]?.img || DISTINCT_FALLBACKS[0],
            headline: coverHeadline, narration: slides[0]?.narration && !/مسلسل درامي/.test(slides[0].narration) ? slides[0].narration : coverHeadline,
            durationSec: 3.5, emotion: "dramatic", camera: "dolly_dramatic", vfx: "lens_flare",
            light: lockLight, sfx: "dramatic_boom", lut: lockLut, isCover: true,
          });
          proj.slides.push({
            id: `outro_${Date.now()}`, img: proj.slides[Math.min(2, proj.slides.length - 1)]?.img || DISTINCT_FALLBACKS[4],
            headline: "اشترك عشان توصلك الحلقة الجاية",
            narration: "لو عجبتك الحلقة، اشترك في القناة وفعّل الجرس، واكتب رأيك في التعليقات.",
            durationSec: 4.5, emotion: "dramatic", camera: "zoom_out", vfx: "dust_motes",
            light: lockLight, sfx: "knife_whoosh", lut: lockLut, isOutro: true,
          });
          savePhotoProj();
          // 3+4) Egyptian voices + effects + music + montage, then export
          say("🎙️ ٣/٤: تسجيل الأصوات المصرية والمؤثرات والموسيقى...");
          window.__kemetRender?.();
          await new Promise((res) => setTimeout(res, 450));
          const canvas2 = document.getElementById("photoCinemaCanvas") || canvas;
          say("🔍 مراجعة سريعة للجودة قبل التصدير...");
          try {
            const workerUrl = (window.KEMET_ACCOUNTS?.getProviderValue?.("worker") || "").replace(/\/$/, "");
            if (workerUrl) {
              const rv = await fetch(`${workerUrl}/api/review`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
                body: JSON.stringify({ slides: proj.slides.map((x) => ({ headline: x.headline, narration: x.narration, light: x.light, sfx: x.sfx })) }),
              });
              const rj = await rv.json().catch(() => null);
              if (rj && rj.ok) {
                (rj.issues || []).forEach((iss) => {
                  const sl = proj.slides[iss.slide - 1]; if (!sl) return;
                  if (iss.type === "missing_sfx") sl.sfx = /بحر|موج/.test(sl.narration) ? "sea_waves" : /مفتاح/.test(sl.narration) ? "key_turn" : /باب/.test(sl.narration) ? "door_creak" : "paper_rustle";
                });
                say(`🔍 نتيجة المراجعة: ${rj.aiVerdict ? `درجة ${rj.aiVerdict.score}/100` : "قواعد محلية"} · ${(rj.issues || []).length} ملاحظة اتصلحت تلقائيًا`);
                savePhotoProj();
              }
            }
          } catch (_) {}
          job("المونتاج والإخراج النهائي والتصدير", 85); say("🎥 ٤/٤: المونتاج والإخراج السينمائي وتصدير الفيديو...");
          const res = await ps.playPhotoMovie({ canvas: canvas2, proj, recordVideo: true, onStatus: say, onProgress: setPr });
          if (res && res.exported && res.blobUrl) {
            LAST_EXPORTED_PHOTO_VIDEO = res;
            job("انتهى الإنتاج والتجميع والإخراج النهائي", 100, true); say(`✅ الفيديو جاهز: ${res.filename} · ${res.sizeKb} KB`);
            toast(`🎉 الفيديو الكامل جاهز (${res.sizeKb} KB) بأصوات مصرية ومؤثرات ومونتاج!`);
          } else {
            say("⚠️ المشاهد والأصوات جاهزة، تعذر التصدير في هذا المتصفح — اضغط تصدير لإعادة المحاولة.");
          }
          window.__kemetRender?.();
        } catch (err) {
          say(`⚠️ وقف الإنتاج: ${err.message || err}`);
        } finally {
          aiSplit.disabled = false;
        }
      };
    }

    // Add Slide by URL / Delete Slide / Slide Fields
    const addUrlBtn = document.getElementById("psAddUrlSlideBtn");
    if (addUrlBtn) {
      addUrlBtn.onclick = () => {
        const u = prompt("الصق رابط الصورة المباشر (https://...):");
        if (!u || !/^https?:\/\//i.test(u.trim())) return;
        proj.slides.push({
          id: `ps_${Date.now()}`, img: u.trim(), headline: `لقطة ${proj.slides.length + 1}`,
          narration: "لقطة سينمائية جديدة من الرابط المباشر...", emotion: "dramatic",
          camera: "zoom_in", vfx: "dust_motes", light: "golden_sunset", sfx: "dramatic_boom", lut: "saidi_warm",
        });
        SELECTED_SLIDE_IDX = proj.slides.length - 1;
        savePhotoProj(); window.__kemetRender?.();
      };
    }
    const delSlBtn = document.getElementById("psDelSlideBtn");
    if (delSlBtn) {
      delSlBtn.onclick = () => {
        if (proj.slides.length > 1) {
          proj.slides.splice(SELECTED_SLIDE_IDX, 1);
          SELECTED_SLIDE_IDX = Math.max(0, SELECTED_SLIDE_IDX - 1);
          savePhotoProj(); window.__kemetRender?.();
        }
      };
    }
    document.querySelectorAll(".ps-sl-field").forEach((el) => {
      el.onchange = () => {
        const sl = proj.slides[SELECTED_SLIDE_IDX];
        if (sl) { sl[el.dataset.k] = el.value; savePhotoProj(); refreshCanvas(); }
      };
    });

    // Narrator & Audio Controls
    const narrSel = document.getElementById("psNarrSel");
    if (narrSel) narrSel.onchange = () => { proj.narratorId = narrSel.value; savePhotoProj(); };
    const testNarr = document.getElementById("psTestNarrBtn");
    if (testNarr) {
      testNarr.onclick = () => {
        const n = ps.NARRATORS.find((x) => x.id === proj.narratorId) || ps.NARRATORS[0];
        if (ACTIVE_NARR_PREVIEW === n.id) {
          window.KEMET_AUDIO?.stopAll?.();
          ACTIVE_NARR_PREVIEW = "";
          window.__kemetRender?.();
          return;
        }
        window.KEMET_AUDIO?.unlockAudio?.();
        window.KEMET_AUDIO?.stopAll?.();
        ACTIVE_NARR_PREVIEW = n.id;
        window.__kemetRender?.();
        window.KEMET_AUDIO?.speakCharacterLine?.(n.sample, n.voiceId, "normal", "", n.id).finally(() => {
          if (ACTIVE_NARR_PREVIEW === n.id) { ACTIVE_NARR_PREVIEW = ""; window.__kemetRender?.(); }
        });
      };
    }
    const musSel = document.getElementById("psMusicSel");
    if (musSel) musSel.onchange = () => { proj.musicMood = musSel.value; savePhotoProj(); };
    const trSel = document.getElementById("psTransSel");
    if (trSel) trSel.onchange = () => { proj.transition = trSel.value; savePhotoProj(); };

    // Dual-Narrator Podcast Mode Wiring
    const dualBtn = document.getElementById("psDualNarrBtn");
    if (dualBtn) {
      dualBtn.onclick = () => {
        proj.dualNarratorMode = !proj.dualNarratorMode;
        savePhotoProj();
        toast(proj.dualNarratorMode ? "🎭 تم تفعيل وضع الحوار المزدوج (راوي ⇄ راوية بالتبادل)!" : "تم إيقاف الوضع المزدوج.");
        window.__kemetRender?.();
      };
    }
    const narr2Sel = document.getElementById("psNarr2Sel");
    if (narr2Sel) narr2Sel.onchange = () => { proj.narrator2Id = narr2Sel.value; savePhotoProj(); };
    const testNarr2 = document.getElementById("psTestNarr2Btn");
    if (testNarr2) {
      testNarr2.onclick = () => {
        const n = ps.NARRATORS.find((x) => x.id === (proj.narrator2Id || "N_F01")) || ps.NARRATORS[12];
        if (ACTIVE_NARR_PREVIEW === "narr2") { window.KEMET_AUDIO?.stopAll?.(); ACTIVE_NARR_PREVIEW = ""; window.__kemetRender?.(); return; }
        window.KEMET_AUDIO?.unlockAudio?.();
        window.KEMET_AUDIO?.stopAll?.();
        ACTIVE_NARR_PREVIEW = "narr2";
        window.__kemetRender?.();
        window.KEMET_AUDIO?.speakCharacterLine?.(n.sample, n.voiceId, "normal", "", "narr2").finally(() => {
          if (ACTIVE_NARR_PREVIEW === "narr2") { ACTIVE_NARR_PREVIEW = ""; window.__kemetRender?.(); }
        });
      };
    }

    // Continuous Ambience Mixer (3rd Audio Layer) Wiring
    const ambSel = document.getElementById("psAmbSel");
    if (ambSel) ambSel.onchange = () => { proj.ambienceId = ambSel.value; savePhotoProj(); };
    const ambVolSl = document.getElementById("psAmbVolSl");
    if (ambVolSl) {
      ambVolSl.oninput = () => {
        proj.ambienceVol = Number(ambVolSl.value) / 100;
        const lbl = document.getElementById("psAmbVolLbl"); if (lbl) lbl.textContent = `${ambVolSl.value}%`;
        window.KEMET_AUDIO?.setMix?.({ ambienceVol: proj.ambienceVol });
        savePhotoProj();
      };
    }
    const testAmb = document.getElementById("psTestAmbBtn");
    if (testAmb) {
      testAmb.onclick = () => {
        if (ACTIVE_NARR_PREVIEW === "amb_prev") {
          window.KEMET_AUDIO?.stopAmbience?.();
          ACTIVE_NARR_PREVIEW = "";
          window.__kemetRender?.();
          return;
        }
        const id = proj.ambienceId || "rain_night";
        if (id === "none") { toast("🌧️ اختار جو طبيعي (مطر / قهوة بلدي / رياح / نار) من القائمة الأول!"); return; }
        window.KEMET_AUDIO?.unlockAudio?.();
        window.KEMET_AUDIO?.setMix?.({ ambienceVol: proj.ambienceVol ?? 0.42 });
        ACTIVE_NARR_PREVIEW = "amb_prev";
        window.KEMET_AUDIO?.startAmbience?.(id, "amb_prev");
        window.__kemetRender?.();
      };
    }

    const vizBtn = document.getElementById("psTogVizBtn");
    if (vizBtn) vizBtn.onclick = () => { proj.showVisualizer = !proj.showVisualizer; savePhotoProj(); window.__kemetRender?.(); };
    const lbBtn = document.getElementById("psTogLbBtn");
    if (lbBtn) lbBtn.onclick = () => { proj.showLetterbox = !proj.showLetterbox; savePhotoProj(); window.__kemetRender?.(); };

    // 20 Arabic Fonts & Typography
    const animSel = document.getElementById("psAnimSel");
    if (animSel) animSel.onchange = () => { proj.textAnim = animSel.value; savePhotoProj(); refreshCanvas(); };
    document.querySelectorAll(".font-chip").forEach((b) => {
      b.onclick = () => {
        proj.fontFamily = b.dataset.font;
        savePhotoProj();
        document.querySelectorAll(".font-chip").forEach((x) => x.classList.toggle("active", x.dataset.font === proj.fontFamily));
        refreshCanvas();
        toast(`✍️ تم تطبيق خط «${proj.fontFamily}»!`);
      };
    });
    const colTxt = document.getElementById("psColText");
    if (colTxt) colTxt.oninput = () => { proj.textColor = colTxt.value; savePhotoProj(); refreshCanvas(); };
    const colAcc = document.getElementById("psColAcc");
    if (colAcc) colAcc.oninput = () => { proj.accentColor = colAcc.value; savePhotoProj(); refreshCanvas(); };
    const posSel = document.getElementById("psPosSel");
    if (posSel) posSel.onchange = () => { proj.textPos = posSel.value; savePhotoProj(); refreshCanvas(); };
    const fsSl = document.getElementById("psFsSl");
    if (fsSl) fsSl.oninput = () => {
      proj.fontSizeMul = Number(fsSl.value) / 100;
      const lbl = document.getElementById("psFsLbl"); if (lbl) lbl.textContent = `${fsSl.value}%`;
      savePhotoProj(); refreshCanvas();
    };

    // Watermark + Intro/Outro Controls
    const acc = window.KEMET_ACCOUNTS;
    const wmTog = document.getElementById("wmToggleBtn");
    if (wmTog) wmTog.onclick = () => { const w = acc.getWatermark(); acc.saveWatermark({ enabled: !w.enabled }); window.__kemetRender?.(); };
    const wmMode = document.getElementById("wmModeSel");
    if (wmMode) wmMode.onchange = () => { acc.saveWatermark({ mode: wmMode.value, enabled: true }); refreshCanvas(); };
    const wmFile = document.getElementById("wmFileInp");
    if (wmFile) {
      wmFile.onchange = (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => { acc.saveWatermark({ enabled: true, mode: "image", src: String(fr.result || "") }); toast("🏷️ تم رفع وحفظ الووتر مارك في حسابك!"); window.__kemetRender?.(); };
        fr.readAsDataURL(f);
      };
    }
    const wmClear = document.getElementById("wmClearImgBtn");
    if (wmClear) wmClear.onclick = () => { acc.saveWatermark({ src: "" }); window.__kemetRender?.(); };
    const wmApplyUrl = document.getElementById("wmApplyUrlBtn");
    if (wmApplyUrl) {
      wmApplyUrl.onclick = () => {
        const u = document.getElementById("wmUrlInp")?.value.trim();
        if (!u || !/^https?:\/\//i.test(u)) { toast("🔗 الصق رابط صورة صحيح يبدأ بـ https://"); return; }
        acc.saveWatermark({ enabled: true, mode: "image", src: u });
        toast("🏷️ تم حفظ رابط الووتر مارك في حسابك!");
        window.__kemetRender?.();
      };
    }
    const wmText = document.getElementById("wmTextInp");
    if (wmText) {
      const applyWmText = () => {
        const cur = acc.getWatermark();
        const nextMode = cur.src ? cur.mode : "text";
        acc.saveWatermark({ text: wmText.value, mode: nextMode, enabled: true });
        if (wmMode && wmMode.value !== nextMode) wmMode.value = nextMode;
        if (wmTog) {
          wmTog.classList.remove("btn-outline");
          wmTog.classList.add("btn-gold");
          wmTog.textContent = "✅ الووتر مارك مفعّل";
        }
        refreshCanvas();
      };
      wmText.oninput = applyWmText;
      wmText.onchange = applyWmText;
    }
    const wmPos = document.getElementById("wmPosSel");
    if (wmPos) wmPos.onchange = () => { acc.saveWatermark({ pos: wmPos.value }); refreshCanvas(); };
    const wmOp = document.getElementById("wmOpSl");
    if (wmOp) wmOp.oninput = () => { acc.saveWatermark({ opacity: Number(wmOp.value) / 100 }); refreshCanvas(); };
    const wmSc = document.getElementById("wmScSl");
    if (wmSc) wmSc.oninput = () => { acc.saveWatermark({ scale: Number(wmSc.value) / 100 }); refreshCanvas(); };

    // Animated Intro & Subscribe/Like Outro Controls
    document.getElementById("psTogIntroBtn")?.addEventListener("click", () => { proj.showIntro = !proj.showIntro; savePhotoProj(); window.__kemetRender?.(); });
    document.getElementById("psTogOutroBtn")?.addEventListener("click", () => { proj.showOutro = !proj.showOutro; savePhotoProj(); window.__kemetRender?.(); });
    document.querySelectorAll(".ps-io-field").forEach((el) => {
      el.onchange = () => { proj[el.dataset.k] = el.value; savePhotoProj(); };
    });
    document.getElementById("psPrevOutroBtn")?.addEventListener("click", () => {
      if (!canvas || !ps.renderOutroCardFrame) return;
      const ctx = canvas.getContext("2d");
      ps.renderOutroCardFrame(ctx, proj, null, canvas.width, canvas.height, 1, 14);
      toast("🔔 معاينة خاتمة الاشتراك واللايك المتحركة على الشاشة!");
    });
  }

  function wireAccountsEvents() {
    const acc = window.KEMET_ACCOUNTS;
    if (!acc) return;
    // Load saved projects from IndexedDB asynchronously if needed
    acc.listSavedProjects().then((list) => {
      if (list.length !== SAVED_PROJECTS_CACHE.length) {
        SAVED_PROJECTS_CACHE = list;
        window.__kemetRender?.();
      }
    });

    document.getElementById("accOpenLoginBtn")?.addEventListener("click", () => openAuthModal("login"));
    document.getElementById("accOpenRegBtn")?.addEventListener("click", () => openAuthModal("register"));
    document.getElementById("accOpenAdminBtn")?.addEventListener("click", () => window.__kemetSwitchTab?.("admin"));
    document.getElementById("accSignOutBtn")?.addEventListener("click", () => {
      acc.signOut();
      SAVED_PROJECTS_CACHE = [];
      updateHeaderAuthUi();
      toast("🚪 تم تسجيل الخروج.");
      window.__kemetRender?.();
    });
    document.getElementById("redeemVipBtn")?.addEventListener("click", () => {
      const r = acc.redeemVipCode(document.getElementById("vipCodeInp")?.value || "");
      toast(r.ok ? "🎁 مبروك! تم تفعيل حساب VIP بنجاح!" : `⚠️ ${r.error}`);
      window.__kemetRender?.();
    });
    document.getElementById("resetQuotaBtn")?.addEventListener("click", () => {
      acc.resetTodayQuotas();
      toast("🔄 تم تصفير عدّاد حصص اليوم.");
      window.__kemetRender?.();
    });

    document.querySelectorAll(".save-prov-btn").forEach((b) => {
      b.onclick = () => {
        const pid = b.dataset.pid;
        const inp = document.querySelector(`.prov-inp[data-pid="${pid}"]`);
        acc.saveProviderValue(pid, inp?.value || "");
        toast("✅ تم حفظ إعدادات الموقع داخل حسابك بنجاح!");
        window.__kemetRender?.();
      };
    });

    document.getElementById("saveCurPhotoProjNowBtn")?.addEventListener("click", async () => {
      await acc.saveProjectSnapshot(getPhotoProj(), "photo");
      SAVED_PROJECTS_CACHE = await acc.listSavedProjects();
      toast("💾 تم حفظ مشروع الصور في مكتبة حسابك!");
      window.__kemetRender?.();
    });

    document.querySelectorAll(".open-saved-proj-btn").forEach((b) => {
      b.onclick = () => {
        const hit = SAVED_PROJECTS_CACHE.find((x) => x.id === b.dataset.id);
        if (!hit) return;
        if (hit.kind === "photo") {
          PHOTO_PROJ = JSON.parse(JSON.stringify(hit.data));
          savePhotoProj();
          toast(`📂 تم فتح «${hit.title}»!`);
          window.__kemetSwitchTab?.("photostudio");
        }
      };
    });
    document.querySelectorAll(".del-saved-proj-btn").forEach((b) => {
      b.onclick = async () => {
        SAVED_PROJECTS_CACHE = await acc.deleteSavedProject(b.dataset.id);
        toast("🗑️ تم حذف المشروع من مكتبتك.");
        window.__kemetRender?.();
      };
    });
  }

  function wireAdminEvents() {
    const acc = window.KEMET_ACCOUNTS;
    if (!acc) return;
    document.getElementById("promptAdminLoginBtn")?.addEventListener("click", () => openAuthModal("admin"));
    if (!acc.isCurrentAdmin()) return;

    document.querySelectorAll(".adm-lock-btn").forEach((b) => {
      b.onclick = () => {
        const cfg = acc.getAdminConfig();
        cfg.locks[b.dataset.k] = !cfg.locks[b.dataset.k];
        acc.saveAdminConfig(cfg);
        toast(cfg.locks[b.dataset.k] ? "🔒 تم قفل القسم لـ VIP فقط." : "🔓 تم فتح القسم مجانًا للجميع.");
        window.__kemetRender?.();
      };
    });
    document.getElementById("admSaveAnnounceBtn")?.addEventListener("click", () => {
      const cfg = acc.getAdminConfig();
      cfg.announcement = document.getElementById("admAnnounceInp")?.value.trim() || "";
      acc.saveAdminConfig(cfg);
      updateHeaderAuthUi();
      toast("📢 تم تحديث الإعلان العام للمنصة!");
    });
    document.getElementById("admNewVipCodeBtn")?.addEventListener("click", () => {
      const cfg = acc.getAdminConfig();
      const code = `KEMET-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
      cfg.vipCodes.unshift(code);
      acc.saveAdminConfig(cfg);
      toast(`🎁 تم توليد كود VIP جديد: ${code}`);
      window.__kemetRender?.();
    });
    document.getElementById("admExportDbBtn")?.addEventListener("click", () => {
      const dump = { exportedAt: new Date().toISOString(), adminConfig: acc.getAdminConfig(), users: acc.loadUsers() };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" }));
      a.download = `kemet-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast("💾 تم تحميل النسخة الاحتياطية الكاملة للمنصة!");
    });
    document.querySelectorAll(".adm-vip-user-btn").forEach((b) => {
      b.onclick = () => {
        const users = acc.loadUsers();
        const u = users[b.dataset.em];
        if (u) { u.vip = !u.vip; acc.saveUsers(users); toast(`✅ تم تحديث حالة VIP لـ ${u.email}`); window.__kemetRender?.(); }
      };
    });
    document.querySelectorAll(".adm-del-user-btn").forEach((b) => {
      b.onclick = () => {
        const users = acc.loadUsers();
        delete users[b.dataset.em];
        acc.saveUsers(users);
        toast("🗑️ تم حذف الحساب.");
        window.__kemetRender?.();
      };
    });
  }

  window.KEMET_V5_UI = {
    updateHeaderAuthUi,
    openAuthModal,
    applyParsedZipToPhotoStudio,
    renderPhotoStudioTab,
    renderAccountsTab,
    renderAdminTab,
    wirePhotoStudioEvents,
    wireAccountsEvents,
    wireAdminEvents,
  };
})();
