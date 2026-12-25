/* =========================================================================
 * 🔐 نظام الحسابات بالإيميل + لوحة الإدارة + خزنة مواقع التوليد والحصص
 *    js/cinema-accounts.js (KEMET Cinema AI v5.6 VERIFIED PRO)
 * - Multi-User Email Sign-In / Sign-Up stored per-email in IndexedDB + LocalStorage
 * - Super Admin Role protected via hashed email verification + SHA-256 password (never exposed in UI!)
 * - Local storage plus Gemini/Groq/OpenRouter documented free-tier BYOK
 * - Provider-side rate limits; no paid fallback or production Worker calls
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
    { id: "local_studio", name: "⚡ الاستوديو المحلي", type: "local", dailyLimit: 0, unit: "محلي", freeNote: "معالجة محلية لا تستهلك أي رصيد سحابي.", placeholder: "" },
    { id: "gemini", name: "✨ Google Gemini API — Free tier", type: "key", dailyLimit: null, unit: "حسب حد الحساب", freeNote: "استخدم مفتاح مشروع AI Studio على Free tier فقط. الحد الفعلي يظهر في AI Studio؛ لا تربط Billing ولا تستخدم نماذج مدفوعة.", placeholder: "AIzaSy..." },
    { id: "groq", name: "⚡ Groq API — Free plan", type: "key", dailyLimit: null, unit: "حسب الموديل والحساب", freeNote: "استخدم حساب Groq Free فقط. الحدود تختلف حسب الموديل وتظهر في لوحة Groq؛ لا ترقي الحساب إلى Developer.", placeholder: "gsk_..." },
    { id: "openrouter", name: "🔀 OpenRouter — Free models only", type: "key", dailyLimit: 50, unit: "طلب/يوم", freeNote: "يستخدم الموجّه openrouter/free فقط؛ 50 طلبًا يوميًا للحسابات التي لم تشترِ رصيدًا، مع حد 20 طلبًا/دقيقة.", placeholder: "sk-or-v1-..." },
    { id: "azure_speech", name: "🎙️ Microsoft Azure Speech — F0 Free", type: "key", dailyLimit: null, unit: "حرف", freeNote: "صوت مصري عصبي طبيعي: سلمى/شاكر. حصة F0 المجانية 500,000 حرف شهريًا. أدخل المنطقة|مفتاح Speech. لا تستخدم S0 ولا تربط ترقية مدفوعة.", placeholder: "eastus|مفتاح Azure Speech" },
    { id: "cloudflare_ai", name: "🖼️ Cloudflare Workers AI — FLUX.2 Klein 4B", type: "key", dailyLimit: 10000, unit: "Neuron", freeNote: "توليد صور FLUX.2 Klein 4B. أدخل FREE|Account ID|API Token، ويجب أن يكون حساب Workers Free فقط. الحصة 10,000 Neurons يوميًا؛ عداد كميت تقديري محليًا وCloudflare يفرض الحد الفعلي. على Workers Paid قد تُحسب الزيادة، لذلك لا تربط حسابًا مدفوعًا.", placeholder: "FREE|Account ID|API Token" },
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
    vipCodes: [],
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

  // Client-side role fields are user-editable and must never grant admin access.
  function isCurrentAdmin() {
    const em = getCurrentEmail();
    return !!em && isAdminEmail(em);
  }

  function isFeatureLocked(featureKey) {
    if (isCurrentAdmin()) return false;
    const cfg = getAdminConfig();
    // Local VIP flags are editable by visitors and are not proof of entitlement.
    // Validate VIP on a trusted server before enabling privileged features.
    return !!cfg.locks?.[featureKey];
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
  // Never call the production Worker from the browser. Cloud inference is
  // direct BYOK and restricted to providers/models with a documented free tier.
  function getProviderValue(providerId) {
    const u = getCurrentUser();
    if (u && u.providers && u.providers[providerId]) return String(u.providers[providerId]).trim();
    if (!u) {
      try {
        const guest = JSON.parse(localStorage.getItem("kemet_v5_guest_providers") || "{}");
        return String(guest[providerId] || "").trim();
      } catch (_) { return ""; }
    }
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
      const remaining = Number.isFinite(p.dailyLimit) ? Math.max(0, p.dailyLimit - used) : null;
      const pct = Number.isFinite(p.dailyLimit) && p.dailyLimit > 0 ? Math.min(100, Math.round((used / p.dailyLimit) * 100)) : 0;
      return { ...p, configured, used, remaining, pct };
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
            model: "openrouter/free",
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

  async function callSmartImageEngine(options = {}) {
    const raw = getProviderValue("cloudflare_ai");
    const parts = raw.split("|");
    if (parts.length !== 3 || parts[0] !== "FREE") {
      return { ok: false, code: "IMAGE_PROVIDER_NOT_CONFIGURED", error: "اربط حساب Cloudflare Workers Free فقط بصيغة FREE|Account ID|API Token." };
    }
    const accountId = parts[1].trim();
    const token = parts[2].trim();
    if (!/^[a-f0-9]{32}$/i.test(accountId) || token.length < 30) {
      return { ok: false, code: "INVALID_CLOUDFLARE_CREDENTIALS", error: "بيانات Cloudflare غير مكتملة؛ راجع Account ID وAPI Token." };
    }
    const prompt = String(options.prompt || "").trim().slice(0, 4000);
    if (!prompt) return { ok: false, code: "EMPTY_PROMPT", error: "اكتب وصف الصورة أولًا." };
    const requestedWidth = Number(options.width ?? 768);
    const requestedHeight = Number(options.height ?? 768);
    const width = Math.max(256, Math.min(1920, Math.round((Number.isFinite(requestedWidth) ? requestedWidth : 768) / 64) * 64));
    const height = Math.max(256, Math.min(1920, Math.round((Number.isFinite(requestedHeight) ? requestedHeight : 768) / 64) * 64));
    const requestedSeed = Number(options.seed ?? 441821);
    const seed = Number.isFinite(requestedSeed) ? Math.max(0, Math.min(2147483647, Math.floor(requestedSeed))) : 441821;
    const form = new FormData();
    form.append("prompt", prompt);
    form.append("width", String(width));
    form.append("height", String(height));
    form.append("seed", String(seed));
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
          signal: AbortSignal.timeout ? AbortSignal.timeout(90000) : undefined,
        }
      );
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        return { ok: false, code: response.status === 429 ? "CLOUDFLARE_QUOTA_EXHAUSTED" : "CLOUDFLARE_IMAGE_FAILED", error: response.status === 429 ? "وصلت لحد Cloudflare المجاني؛ جرّب بعد إعادة ضبط الحصة اليومية." : `تعذر توليد الصورة من Cloudflare (HTTP ${response.status}). ${detail.slice(0, 180)}` };
      }
      const payload = await response.json();
      const image = payload?.result?.image || payload?.result?.data?.[0]?.b64_json;
      if (!payload?.success || typeof image !== "string" || image.length < 1000) {
        return { ok: false, code: "INVALID_IMAGE_RESPONSE", error: "استجابة مزود الصور غير صالحة؛ لم يتم اعتماد أي صورة." };
      }
      // Cloudflare prices FLUX.2 Klein 4B at 104.2 Neurons per output MP,
      // with a 1 MP minimum. This is a local estimate; Cloudflare enforces the real quota.
      const outputMegapixels = Math.max(1, (width * height) / (1024 * 1024));
      const neurons = Math.round(104.2 * outputMegapixels * 10) / 10;
      recordQuotaUse("cloudflare_ai", neurons);
      return { ok: true, image: image.startsWith("data:") ? image : `data:image/png;base64,${image}`, provider: "Cloudflare Workers AI · FLUX.2 Klein 4B", width, height, neurons };
    } catch (error) {
      return { ok: false, code: "CLOUDFLARE_IMAGE_NETWORK_ERROR", error: "تعذر الاتصال بـCloudflare. راجع اتصال الإنترنت وإعدادات CORS، ولم يتم التحويل إلى مزود مدفوع." };
    }
  }

  function redeemVipCode(code) {
    // Fail closed: static client-side code cannot securely validate VIP entitlements.
    return {
      ok: false,
      error: "تفعيل VIP متوقف مؤقتًا لحين ربط التحقق بخادم آمن.",
    };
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
