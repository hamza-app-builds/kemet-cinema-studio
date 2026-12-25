/* =========================================================================
 * 🔐 نظام الحسابات بالإيميل + لوحة الإدارة + خزنة مواقع التوليد والحصص
 *    js/cinema-accounts.js (KEMET Cinema AI v5.6 VERIFIED PRO)
 * - Multi-User Email Sign-In / Sign-Up stored per-email in IndexedDB + LocalStorage
 * - Super Admin Role protected via hashed email verification + SHA-256 password (never exposed in UI!)
 * - Local project storage and local-only processing in the audit branch
 * - Cloud provider keys are not read or invoked until billing/auth safeguards exist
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

  // Only local processing is enabled in this safety branch. Cloud providers
  // remain unavailable until billing tiers and authenticated quotas are verified.
  const PROVIDERS_META = [
    { id: "local_studio", name: "⚡ الاستوديو المحلي", type: "local", dailyLimit: 0, unit: "محلي", freeNote: "يعتمد على إمكانيات جهازك ومساحة التخزين؛ لا يستهلك رصيد API سحابي.", placeholder: "" },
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
  // Cloud providers are deliberately unavailable in this branch. Do not read
  // previously saved keys or worker URLs, so no background call can use them.
  function getProviderValue(_providerId) { return ""; }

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
  async function callSmartPlanEngine(_promptText, _opts = {}) {
    return {
      ok: false,
      provider: "offline",
      code: "CLOUD_GENERATION_PAUSED",
      error: "التوليد السحابي متوقف مؤقتًا لحماية الحساب من أي رسوم غير متوقعة."
    };
  }

  async function callSmartImageEngine(_options = {}) {
    return {
      ok: false,
      code: "CLOUD_GENERATION_PAUSED",
      error: "توليد الصور السحابي متوقف مؤقتًا؛ استخدم الأدوات المحلية."
    };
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
