/* =========================================================================
 * 🔐 نظام الحسابات بالإيميل + لوحة الإدارة + خزنة مواقع التوليد والحصص
 *    js/cinema-accounts.js (KEMET Cinema AI v5.6 VERIFIED PRO)
 * - Multi-User Email Sign-In / Sign-Up stored per-email in IndexedDB + LocalStorage
 * - Super Admin Role protected via hashed email verification + SHA-256 password (never exposed in UI!)
 * - AI Provider Accounts & Daily Quota Vault (Local + Gemini, Groq, OpenRouter, Cloudflare FLUX, HF Wan/LTX, GPU)
 * - Automatic Daily Quota Reset (UTC midnight) + Live Usage Counters + Smart Failover
 * - Saved Per-User Watermark, Projects Library & Admin Feature Locks
 * ========================================================================= */
(function () {
  "use strict";

  const ADMIN_EMAIL_HASH = "d9ca40d0f559b90a";
  const USERS_KEY = "kemet_v5_users_v1";
  const SESSION_KEY = "kemet_v5_session_email";
  const ADMIN_CFG_KEY = "kemet_v5_admin_cfg_v1";
  const DB_NAME = "kemet_cinema_v5_db";
  const DB_STORE = "kv";

  const PROVIDERS_META = [
    { id: "local_studio", name: "⚡ الاستوديو المحلي (توزيع وتصدير اليوم)", type: "local", dailyLimit: 999, unit: "عملية/يوم", freeNote: "يعمل فورًا مجانًا على جهازك ويحسب كل إنتاج وتصدير فعلي", placeholder: "" },
    { id: "worker", name: "☁️ رابط الوسيط السحابي (Cloudflare Worker)", type: "url", dailyLimit: 100000, unit: "طلب/يوم", freeNote: "يخفي المفاتيح ويشغّل FLUX.1 + Wan 2.2 + TTS + ZIP Links", placeholder: "https://kemet-worker.yourname.workers.dev" },
    { id: "gemini", name: "✨ Google Gemini (AI Studio Free)", type: "key", dailyLimit: 500, unit: "طلب نص/يوم", freeNote: "الأقوى عربيًا لتقسيم البرومبت والسيناريو", placeholder: "AIzaSy..." },
    { id: "groq", name: "⚡ Groq Free (Llama 3.3 70B)", type: "key", dailyLimit: 1000, unit: "طلب نص/يوم", freeNote: "سريع جدًا وبديل تلقائي عند نفاد Gemini", placeholder: "gsk_..." },
    { id: "openrouter", name: "🔀 OpenRouter (:free Models)", type: "key", dailyLimit: 50, unit: "طلب نص/يوم", freeNote: "بديل مجاني ثالث بموديلات :free", placeholder: "sk-or-v1-..." },
    { id: "cf_account", name: "🟠 Cloudflare Account ID (للصور FLUX.1)", type: "id", dailyLimit: 173, unit: "صورة 1024px/يوم", freeNote: "10,000 neuron يوميًا = ~173 صورة FLUX.1 مجانًا", placeholder: "Account ID (32 hex chars)" },
    { id: "cf_token", name: "🔑 Cloudflare API Token (Workers AI)", type: "key", dailyLimit: 173, unit: "صورة/يوم", freeNote: "يعمل مع Cloudflare Worker أو الحساب", placeholder: "Cloudflare Workers AI Token" },
    { id: "hf_token", name: "🤗 Hugging Face Token (فيديو Wan 2.2 / LTX)", type: "key", dailyLimit: 5, unit: "مقطع فيديو/يوم", freeNote: "ZeroGPU يعطي ~5 دقايق GPU/يوم (~3-5 مقاطع 4ث)", placeholder: "hf_..." },
    { id: "pollinations", name: "🎨 Pollinations API Key (احتياطي صور)", type: "key", dailyLimit: 60, unit: "صورة/يوم", freeNote: "بديل احتياطي للصور عند الحاجة", placeholder: "pk_... أو مفتاحك" },
    { id: "gpu_tunnel", name: "🚀 رابط سيرفر GPU الشخصي (Kaggle / Colab)", type: "url", dailyLimit: 300, unit: "مقطع/أسبوع", freeNote: "30 ساعة GPU مجانية أسبوعيًا على Kaggle", placeholder: "https://xxxx.trycloudflare.com" },
  ];

  const DEFAULT_ADMIN_CFG = {
    announcement: "",
    locks: {
      photoStudio: false,
      zipImporter: false,
      quotaVault: false,
      export1080p: false,
      season30: false,
      customWatermark: false,
    },
    forceBrandWatermarkForFree: false,
    vipEmails: [],
    vipCodes: ["KEMET-VIP-2026"],
  };

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function normEmail(e) {
    return String(e || "").trim().toLowerCase();
  }

  function hashIdentifier(s) {
    let a = 0x811c9dc5;
    let b = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193);
      b = Math.imul(b ^ (c + i * 7), 0x85ebca6b);
    }
    return ((a >>> 0).toString(16).padStart(8, "0")) + ((b >>> 0).toString(16).padStart(8, "0"));
  }

  function isAdminEmail(e) {
    return hashIdentifier(`kemet_adm:${normEmail(e)}`) === ADMIN_EMAIL_HASH;
  }
  // Owner engines (the linked free services) belong to Ahmed's accounts only.
  const OWNER_EMAIL_HASHES = ["b421db1e839192b8", "83b2959670ad19cc", ADMIN_EMAIL_HASH];
  function isOwnerEmail(e) { return OWNER_EMAIL_HASHES.includes(hashIdentifier(`kemet_adm:${normEmail(e)}`)); }
  function isCurrentOwner() { return isOwnerEmail(getCurrentEmail()); }

  async function sha256Hex(str) {
    try {
      const buf = new TextEncoder().encode(`kemet_salt_v5:${str}`);
      const hash = await crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch (_) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return `fb_${(h >>> 0).toString(16)}`;
    }
  }

  /* ---------- IndexedDB Async Mirror (for large projects, ZIP media & queue state) ---------- */
  let dbPromise = null;
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!("indexedDB" in window)) { resolve(null); return; }
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
    return dbPromise;
  }

  async function idbSet(key, value) {
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) { resolve(false); }
    });
  }

  async function idbGet(key) {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  /* ---------- Users Registry & Session ---------- */
  function loadUsers() {
    try {
      const u = JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
      return u && typeof u === "object" ? u : {};
    } catch (_) { return {}; }
  }

  function saveUsers(users) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (_) {}
    idbSet(USERS_KEY, users).catch(() => {});
  }

  function getAdminConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(ADMIN_CFG_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          ...DEFAULT_ADMIN_CFG,
          ...raw,
          locks: { ...DEFAULT_ADMIN_CFG.locks, ...(raw.locks || {}) },
          vipEmails: Array.isArray(raw.vipEmails) ? raw.vipEmails : DEFAULT_ADMIN_CFG.vipEmails,
          vipCodes: Array.isArray(raw.vipCodes) ? raw.vipCodes : DEFAULT_ADMIN_CFG.vipCodes,
        };
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_ADMIN_CFG));
  }

  function saveAdminConfig(cfg) {
    try { localStorage.setItem(ADMIN_CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
    idbSet(ADMIN_CFG_KEY, cfg).catch(() => {});
  }

  function makeEmptyUser(email, name, passHash) {
    const em = normEmail(email);
    return {
      email: em,
      name: String(name || em.split("@")[0] || "مبدع كميت").trim(),
      role: isAdminEmail(em) ? "admin" : "user",
      vip: isAdminEmail(em),
      passHash,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      providers: {},
      quotas: { date: todayKey(), used: {} },
      watermark: { enabled: false, mode: "image", src: "", text: "كميت سينما AI", pos: "top_left", opacity: 0.78, scale: 0.16 },
      projects: [],
    };
  }

  function getCurrentEmail() {
    return normEmail(localStorage.getItem(SESSION_KEY) || "");
  }

  function getCurrentUser() {
    const em = getCurrentEmail();
    if (!em) return null;
    const users = loadUsers();
    const u = users[em];
    if (!u) return null;
    if (!u.quotas || u.quotas.date !== todayKey()) {
      u.quotas = { date: todayKey(), used: {} };
      saveUsers(users);
    }
    return u;
  }

  function isCurrentAdmin() {
    const u = getCurrentUser();
    return !!(u && (u.role === "admin" || isAdminEmail(u.email)));
  }

  function isFeatureLocked(featureKey) {
    if (isCurrentAdmin()) return false;
    const cfg = getAdminConfig();
    if (!cfg.locks?.[featureKey]) return false;
    const u = getCurrentUser();
    if (u && (u.vip || (cfg.vipEmails || []).includes(u.email))) return false;
    return true;
  }

  async function registerOrSignIn({ email, password, name = "", isRegister = false, requireAdmin = false }) {
    const em = normEmail(email);
    if (!em || !em.includes("@")) return { ok: false, error: "اكتب بريد إلكتروني صحيح الأول." };
    const pw = String(password || "").trim();
    if (pw.length < 4) return { ok: false, error: "كلمة السر لازم تكون ٤ حروف أو أرقام على الأقل." };

    if (requireAdmin && !isAdminEmail(em)) {
      return { ok: false, error: "بيانات الدخول غير صحيحة أو غير مصرّح لها بصلاحيات الإدارة." };
    }

    const users = loadUsers();
    const hash = await sha256Hex(pw);
    const existing = users[em];

    if (existing) {
      if (isRegister) return { ok: false, error: "الإيميل ده مسجّل بالفعل — اختار «تسجيل الدخول»." };
      if (existing.passHash !== hash) return { ok: false, error: "بيانات الدخول غير صحيحة." };
      existing.lastLoginAt = new Date().toISOString();
      if (isAdminEmail(em)) { existing.role = "admin"; existing.vip = true; }
      saveUsers(users);
      localStorage.setItem(SESSION_KEY, em);
      syncGpuKeyFromUser(existing);
      return { ok: true, user: existing, isNew: false };
    }

    if (!isRegister && !requireAdmin) {
      return { ok: false, error: "الإيميل ده مش مسجّل لسه — اضغط «حساب جديد» لإنشاء حسابك." };
    }
    if (requireAdmin && !isAdminEmail(em)) {
      return { ok: false, error: "بيانات الدخول غير صحيحة." };
    }
    const created = makeEmptyUser(em, name || (isAdminEmail(em) ? "المدير العام" : em.split("@")[0]), hash);
    users[em] = created;
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, em);
    syncGpuKeyFromUser(created);
    return { ok: true, user: created, isNew: true };
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
  }

  function syncGpuKeyFromUser(u) {
    if (!u || !u.providers) return;
    if (u.providers.gpu_tunnel) {
      try { localStorage.setItem("kemet_cinema_gpu_url_v1", u.providers.gpu_tunnel); } catch (_) {}
    }
  }

  function updateCurrentUser(mutator) {
    const em = getCurrentEmail();
    if (!em) return null;
    const users = loadUsers();
    if (!users[em]) return null;
    mutator(users[em]);
    saveUsers(users);
    return users[em];
  }

  /* ---------- Provider Accounts & Daily Quota Tracking ---------- */
  // Public production Worker (no secrets in the URL; keys live in Worker secrets).
  // A user-saved value always overrides this default.
  const DEFAULT_WORKER_URL = "https://kemet-cinema-worker.hessatakhamza.workers.dev";
  function getProviderValue(providerId) {
    const u = getCurrentUser();
    if (u && u.providers && u.providers[providerId]) return String(u.providers[providerId]).trim();
    if (providerId === "gpu_tunnel") return String(localStorage.getItem("kemet_cinema_gpu_url_v1") || "").trim();
    if (!u) return ""; // visitor must sign in and link his own services
    if (providerId === "worker") return isCurrentOwner() ? DEFAULT_WORKER_URL : "";
    return "";
  }

  function saveProviderValue(providerId, value) {
    const val = String(value || "").trim();
    if (providerId === "gpu_tunnel") {
      try {
        if (val) localStorage.setItem("kemet_cinema_gpu_url_v1", val);
        else localStorage.removeItem("kemet_cinema_gpu_url_v1");
      } catch (_) {}
    }
    const u = getCurrentUser();
    if (u) {
      updateCurrentUser((usr) => {
        if (!usr.providers) usr.providers = {};
        usr.providers[providerId] = val;
      });
    } else {
      const guest = JSON.parse(localStorage.getItem("kemet_v5_guest_providers") || "{}");
      guest[providerId] = val;
      try { localStorage.setItem("kemet_v5_guest_providers", JSON.stringify(guest)); } catch (_) {}
    }
  }

  function getQuotaState() {
    const u = getCurrentUser();
    const day = todayKey();
    let usedMap = {};
    if (u) {
      if (!u.quotas || u.quotas.date !== day) {
        updateCurrentUser((usr) => { usr.quotas = { date: day, used: {} }; });
      } else {
        usedMap = u.quotas.used || {};
      }
    } else {
      try {
        const gq = JSON.parse(localStorage.getItem("kemet_v5_guest_quota") || "{}");
        if (gq.date === day) usedMap = gq.used || {};
      } catch (_) {}
    }
    return PROVIDERS_META.map((p) => {
      const configured = p.id === "local_studio" ? true : !!getProviderValue(p.id);
      const used = Number(usedMap[p.id] || 0);
      const remaining = Math.max(0, p.dailyLimit - used);
      return { ...p, configured, used, remaining, pct: Math.min(100, Math.round((used / p.dailyLimit) * 100)) };
    });
  }

  function recordQuotaUse(providerId, count = 1) {
    const day = todayKey();
    const u = getCurrentUser();
    if (u) {
      updateCurrentUser((usr) => {
        if (!usr.quotas || usr.quotas.date !== day) usr.quotas = { date: day, used: {} };
        usr.quotas.used[providerId] = Number(usr.quotas.used[providerId] || 0) + count;
      });
    } else {
      let gq = { date: day, used: {} };
      try {
        const prev = JSON.parse(localStorage.getItem("kemet_v5_guest_quota") || "{}");
        if (prev.date === day) gq = prev;
      } catch (_) {}
      gq.used[providerId] = Number(gq.used[providerId] || 0) + count;
      try { localStorage.setItem("kemet_v5_guest_quota", JSON.stringify(gq)); } catch (_) {}
    }
  }

  function resetTodayQuotas() {
    const day = todayKey();
    if (getCurrentUser()) {
      updateCurrentUser((usr) => { usr.quotas = { date: day, used: {} }; });
    } else {
      try { localStorage.setItem("kemet_v5_guest_quota", JSON.stringify({ date: day, used: {} })); } catch (_) {}
    }
  }

  /* ---------- Per-User Watermark Storage ---------- */
  function getWatermark() {
    const u = getCurrentUser();
    if (u && u.watermark) return u.watermark;
    try {
      const raw = JSON.parse(localStorage.getItem("kemet_v5_guest_watermark") || "null");
      if (raw) return raw;
    } catch (_) {}
    return { enabled: false, mode: "image", src: "", text: "كميت سينما AI", pos: "top_left", opacity: 0.78, scale: 0.16 };
  }

  function saveWatermark(wm) {
    if (getCurrentUser()) {
      updateCurrentUser((usr) => { usr.watermark = { ...usr.watermark, ...wm }; });
    } else {
      try { localStorage.setItem("kemet_v5_guest_watermark", JSON.stringify({ ...getWatermark(), ...wm })); } catch (_) {}
    }
  }

  /* ---------- Per-User Projects Library (IndexedDB backed!) ---------- */
  function userProjectsKey(email) {
    return `kemet_projects_${normEmail(email) || "guest"}`;
  }

  async function listSavedProjects() {
    const em = getCurrentEmail();
    const key = userProjectsKey(em);
    const list = (await idbGet(key)) || [];
    return Array.isArray(list) ? list : [];
  }

  async function saveProjectSnapshot(projectObj, kind = "series") {
    const em = getCurrentEmail();
    const key = userProjectsKey(em);
    const list = await listSavedProjects();
    const id = projectObj._savedId || `proj_${Date.now()}`;
    projectObj._savedId = id;
    const entry = {
      id,
      kind,
      title: projectObj.seriesTitle || projectObj.title || "مشروع كميت",
      updatedAt: new Date().toISOString(),
      scenesCount: (projectObj.scenes || projectObj.slides || []).length,
      data: JSON.parse(JSON.stringify(projectObj)),
    };
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    const trimmed = list.slice(0, 40);
    await idbSet(key, trimmed);
    if (em) {
      updateCurrentUser((usr) => {
        usr.projects = trimmed.map((x) => ({ id: x.id, title: x.title, kind: x.kind, updatedAt: x.updatedAt, scenesCount: x.scenesCount }));
      });
    }
    return entry;
  }

  async function deleteSavedProject(id) {
    const em = getCurrentEmail();
    const key = userProjectsKey(em);
    const list = (await listSavedProjects()).filter((x) => x.id !== id);
    await idbSet(key, list);
    if (em) {
      updateCurrentUser((usr) => {
        usr.projects = list.map((x) => ({ id: x.id, title: x.title, kind: x.kind, updatedAt: x.updatedAt, scenesCount: x.scenesCount }));
      });
    }
    return list;
  }

  /* ---------- REAL Multi-Provider AI Failover Engine (Worker -> Gemini -> Groq -> OpenRouter) ---------- */
  async function callSmartPlanEngine(promptText, opts = {}) {
    const workerUrl = getProviderValue("worker").replace(/\/$/, "");
    if (workerUrl) {
      try {
        const r = await fetch(`${workerUrl}/api/plan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: promptText, ...opts }),
        });
        if (r.ok) {
          const j = await r.json();
          if (j && j.ok && j.plan) {
            recordQuotaUse("worker", 1);
            return { ok: true, provider: j.provider || "Cloudflare Worker", plan: j.plan };
          }
        }
      } catch (_) {}
    }

    const sysPrompt = `You are KEMET Egyptian Cinema AI Showrunner. Return ONLY valid JSON (no markdown) splitting the user's Egyptian Arabic prompt into slides/scenes with: {"title":"...","mode":"documentary|drama|promo|horror|epic","slides":[{"headline":"short Arabic title","narration":"natural Egyptian Arabic narration sentence","emotion":"neutral|excited|sad|mystery|whisper|dramatic","camera":"zoom_in|zoom_out|pan_left|pan_right|shake|pulse","vfx":"dust_motes|rain|fire_sparks|lens_flare|none","sfx":"dramatic_boom|heartbeat|thunder_clap|whoosh|none","imagePromptEn":"cinematic 35mm photography prompt"}]}`;

    // 1. Direct Gemini Free Key (Google AI Studio)
    const gemKey = getProviderValue("gemini");
    if (gemKey) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(gemKey)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${sysPrompt}\n\nUSER PROMPT:\n${promptText}` }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(txt.replace(/^```json|```$/g, "").trim());
          recordQuotaUse("gemini", 1);
          return { ok: true, provider: "Gemini Free", plan: parsed };
        }
      } catch (_) {}
    }

    // 2. Direct Groq Free Key
    const groqKey = getProviderValue("groq");
    if (groqKey) {
      try {
        const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" },
            messages: [{ role: "system", content: sysPrompt }, { role: "user", content: promptText }],
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const parsed = JSON.parse(j?.choices?.[0]?.message?.content || "{}");
          recordQuotaUse("groq", 1);
          return { ok: true, provider: "Groq Free", plan: parsed };
        }
      } catch (_) {}
    }

    // 3. Direct OpenRouter :free Key
    const orKey = getProviderValue("openrouter");
    if (orKey) {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${orKey}` },
          body: JSON.stringify({
            model: "meta-llama/llama-3.3-70b-instruct:free",
            messages: [{ role: "system", content: sysPrompt }, { role: "user", content: promptText }],
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim();
          const parsed = JSON.parse(raw);
          recordQuotaUse("openrouter", 1);
          return { ok: true, provider: "OpenRouter :free", plan: parsed };
        }
      } catch (_) {}
    }

    return { ok: false, provider: "offline" };
  }

  async function callSmartImageEngine({ prompt, seed = 441821, width = 1024, height = 576 }) {
    const workerUrl = getProviderValue("worker").replace(/\/$/, "");
    if (workerUrl) {
      try {
        const r = await fetch(`${workerUrl}/api/image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, seed, width, height }),
        });
        if (r.ok) {
          const j = await r.json();
          if (j && j.ok && j.image) {
            recordQuotaUse("cf_account", 1);
            return { ok: true, image: j.image, provider: j.provider || "Cloudflare FLUX.1" };
          }
        }
      } catch (_) {}
    }
    return { ok: false };
  }

  function redeemVipCode(code) {
    const clean = String(code || "").trim().toUpperCase();
    const cfg = getAdminConfig();
    if (!clean || !(cfg.vipCodes || []).includes(clean)) return { ok: false, error: "كود التفعيل غير صحيح." };
    const u = getCurrentUser();
    if (!u) return { ok: false, error: "سجّل دخولك بالإيميل الأول لتفعيل الكود على حسابك." };
    updateCurrentUser((usr) => { usr.vip = true; });
    if (!cfg.vipEmails.includes(u.email)) {
      cfg.vipEmails.push(u.email);
      saveAdminConfig(cfg);
    }
    return { ok: true };
  }

  window.KEMET_ACCOUNTS = {
    PROVIDERS_META,
    isAdminEmail,
    isCurrentAdmin,
    isOwnerEmail,
    isCurrentOwner,
    isFeatureLocked,
    getCurrentEmail,
    getCurrentUser,
    loadUsers,
    saveUsers,
    getAdminConfig,
    saveAdminConfig,
    registerOrSignIn,
    signOut,
    updateCurrentUser,
    getProviderValue,
    saveProviderValue,
    getQuotaState,
    recordQuotaUse,
    resetTodayQuotas,
    getWatermark,
    saveWatermark,
    listSavedProjects,
    saveProjectSnapshot,
    deleteSavedProject,
    callSmartPlanEngine,
    callSmartImageEngine,
    redeemVipCode,
    idbGet,
    idbSet,
  };
})();
