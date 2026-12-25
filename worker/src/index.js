/* =========================================================================
 * ☁️ KEMET Cinema AI v5.0 — Free Cloudflare Worker Engine Proxy
 * Deploy FREE on Cloudflare Workers (100,000 req/day + 10,000 AI neurons/day!)
 * Secrets (set via `wrangler secret put` — NEVER in public code!):
 *   GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, HF_TOKEN
 * Endpoints:
 *   GET  /api/quota       -> Daily free quota counters & configured providers
 *   POST /api/plan        -> 1-Prompt -> Structured JSON (Gemini -> Groq -> OpenRouter -> Workers AI)
 *   POST /api/image       -> FLUX.1 schnell 1024x1024 (~173 free images/day via env.AI!)
 *   POST /api/video       -> Hugging Face ZeroGPU Space Wan 2.2 / LTX job submit & status
 *   POST /api/proxy-fetch -> CORS-safe fetch for remote .zip prompt packs & watermark URLs
 * ========================================================================= */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...CORS } });

/* =========================================================================
 * 🎙️ مخزن الأصوات المصرية الحقيقية — Egyptian Voice Vault
 * Real Egyptian-dialect personas performed by Gemini TTS (Egyptian Arabic
 * is a listed locale) with a fixed base voice + performance style per
 * persona, so a character keeps the same voice across every episode.
 * Salma/Shakir (ar-EG) personas map to the closest Gemini base voices.
 * ========================================================================= */
const EGYPTIAN_VOICES = [
  { id: "salma", name: "سلمى — راوية مصرية", gender: "female", base: "Kore", style: "warm Egyptian female narrator, natural Cairo dialect, clear and expressive" },
  { id: "shakir", name: "شاكر — راوي مصري", gender: "male", base: "Puck", style: "confident Egyptian male narrator, natural Cairo dialect, steady cinematic pace" },
  { id: "saidi_narrator", name: "راوي صعيدي", gender: "male", base: "Charon", style: "deep Upper Egyptian Saidi storyteller, slow weighty delivery, traditional warmth" },
  { id: "egyptian_mother", name: "أم مصرية", gender: "female", base: "Aoede", style: "loving Egyptian mother, soft worried tone, authentic home dialect" },
  { id: "alley_teacher", name: "معلم الحارة", gender: "male", base: "Fenrir", style: "Cairo alley teacher, street-smart Egyptian slang, commanding but funny" },
  { id: "news_anchor", name: "مذيع نشرة", gender: "male", base: "Orus", style: "Egyptian TV news anchor, formal yet Egyptian pronunciation, authoritative" },
  { id: "horror_narrator", name: "راوي رعب", gender: "male", base: "Enceladus", style: "Egyptian horror narrator, hushed breathy suspense, slow dramatic pauses" },
  { id: "alex_girl", name: "بنت إسكندرانية", gender: "female", base: "Leda", style: "young Alexandrine girl, light coastal Egyptian dialect, cheerful and quick" },
  { id: "old_storyteller", name: "حكواتي عجوز", gender: "male", base: "Iapetus", style: "elderly Egyptian storyteller, gravelly gentle voice, nostalgic pauses" },
  { id: "villain", name: "الشرير", gender: "male", base: "Algenib", style: "Egyptian drama villain, cold menacing calm, threatening undertones" },
  { id: "romantic", name: "رومانسية", gender: "female", base: "Callirrhoe", style: "soft romantic Egyptian female voice, tender and emotional" },
  { id: "comic", name: "كوميدي شعبي", gender: "male", base: "Achird", style: "Egyptian shaabi comedian, playful timing, exaggerated reactions" },
];

function pcmToWav(pcmBytes, sampleRate = 24000) {
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, "RIFF"); v.setUint32(4, 36 + pcmBytes.length, true); writeStr(8, "WAVE");
  writeStr(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  writeStr(36, "data"); v.setUint32(40, pcmBytes.length, true);
  const out = new Uint8Array(44 + pcmBytes.length);
  out.set(new Uint8Array(header), 0); out.set(pcmBytes, 44);
  return out;
}

// Sec-MS-GEC v2 token (CS64 + modified SHA-256), ported from edge-tts drm.py
const _K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const _K14 = _K.slice(); _K14[14] = 0xc9dc06a7;
const _INIT = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const _STATE = [0xfd9fbea2,0x91243ce7,0xbe499094,0xcd2e1e0a,0x6c006f49,0x04bd35ab,0xfeb0a7e4,0x03effbd2];
const _SCHED = [0xeb24bf9e,0x1558691f,0xa0c09ee2,0x0cfa32ba,0xa622ee8c,0xd1dd9491,0xc0dd25a0,0xf9e70ab6,0xf0c31573,0x7058ce4e,0x7188e606,0x00e5ab33,0xd258b060,0x72766564];
const _CS64 = [[0xe82e91b1,0xb32700d0],[0x44de24c6,0x88dff51d],[0x3beb65bc,0x29514038],[0xc89c5933,0xb328cbdf],[0x8d1ec211,0xd405b4d5],[0x314ef5d5,0x26e55f3c],[0xe92491b1,0x607801c6],[0xf0a5b9d5,0x82b2c1fb],[0x06064cf3,0xfa51a3da],[0xda79fa60,0x207cc464],[0xbed20560,0x3c3c74f3],[0x89f9c9f8,0xd2d14b61],[0x35fa38c6,0xbb04a2c1],[0xcb49e3c6,0xc5626167]];
const u32 = (x) => x >>> 0;
const rotr = (x, n) => u32((x >>> n) | (x << (32 - n)));
const rol16 = (x) => u32((x << 16) | (x >>> 16));
const sigma0 = (x) => u32(rotr(x,7) ^ rotr(x,18) ^ (x >>> 3));
const sigma1 = (x) => u32(rotr(x,17) ^ rotr(x,19) ^ (x >>> 10));
function shaRounds(state, words, firstRound = 0) {
  let [a,b,c,d,e,f,g,h] = state;
  const K = firstRound === 14 ? _K14 : _K;
  for (let i = firstRound; i < 64; i++) {
    const t1 = u32(h + u32(rotr(e,6) ^ rotr(e,11) ^ rotr(e,25)) + u32(g ^ (e & (f ^ g))) + K[i] + words[i]);
    const t2 = u32(u32(rotr(a,2) ^ rotr(a,13) ^ rotr(a,22)) + u32((a & b) | (c & (a | b))));
    h = g; g = f; f = e; e = u32(d + t1); d = c; c = b; b = a; a = u32(t1 + t2);
  }
  return [a,b,c,d,e,f,g,h];
}
function expand(words, first = 16) {
  for (let i = first; i < 64; i++) words.push(u32(sigma1(words[i-2]) + words[i-7] + sigma0(words[i-15]) + words[i-16]));
}
function shaInit(data) {
  const words = new Array(14).fill(0);
  words.push(u32((data[0] << 16) | (data[1] << 8) | data[2]));
  words.push(u32((data[3] << 24) | (data[4] << 16) | (data[5] << 8) | data[6]));
  for (let i = 16; i < 30; i++) {
    let v = _SCHED[i - 16];
    if (i - 2 >= 14) v = u32(v + (i === 16 ? u32(sigma1(words[i-2]) ^ 0x000b92c0) : sigma1(words[i-2])));
    if (i - 7 >= 14) v = u32(v + words[i-7]);
    if (i - 15 >= 14) v = u32(v + (i === 29 ? u32(sigma0(words[i-15]) ^ 0x059c0b80) : sigma0(words[i-15])));
    words.push(u32(v));
  }
  words.push(u32(sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + 0xc9dc06a7 - _K[14]));
  expand(words, 31);
  const w = shaRounds(_STATE, words, 14);
  return _INIT.map((x, i) => u32(x + w[i]));
}
function shaDigest(data) {
  const length = 57 + data.length;
  const rest = [...data.slice(7), 0x80];
  while ((rest.length + 57) % 64 !== 56) rest.push(0);
  // python: padded = data[7:] + 0x80 + zeros((55-length)%64) + pack>Q(length*8)
  const padded = [...data.slice(7), 0x80];
  const zeros = ((55 - length) % 64 + 64) % 64;
  for (let i = 0; i < zeros; i++) padded.push(0);
  const bits = length * 8;
  for (let i = 7; i >= 0; i--) padded.push(Math.floor(bits / 2 ** (8 * i)) & 0xff);
  let state = shaInit(data.slice(0, 7));
  for (let off = 0; off < padded.length; off += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) words.push(u32((padded[off+4*i] << 24) | (padded[off+4*i+1] << 16) | (padded[off+4*i+2] << 8) | padded[off+4*i+3]));
    expand(words);
    const w = shaRounds(state, words);
    state = state.map((x, i) => u32(x + w[i]));
  }
  const out = [];
  for (const x of state) out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255);
  return out;
}
function cs64Digest(data, digest) {
  const le = (o) => u32(digest[o] | (digest[o+1] << 8) | (digest[o+2] << 16) | (digest[o+3] << 24));
  const keyA = u32(le(0) | 1), keyB = u32(le(4) | 1);
  const factors = [u32(Math.imul(keyA, 0x82893933)), u32(Math.imul(keyB, 0x82893933))];
  const terms = _CS64.map(([c], i) => u32(Math.imul(c, factors[i % 2])));
  const offsets = _CS64.map(([, o]) => o);
  const raw = [0, ...data];
  while (raw.length % 4) raw.push(0);
  const words = [];
  for (let i = 0; i < raw.length; i += 4) words.push(u32(raw[i] | (raw[i+1] << 8) | (raw[i+2] << 16) | (raw[i+3] << 24)));
  if (words.length % 2) words.push(0);
  words.forEach((word, index) => {
    let term = u32(Math.imul(word, index % 2 === 0 ? keyA : keyB));
    let offset = u32(Math.imul(rol16(word), index % 2 === 0 ? 0xef0569fb : 0xc31713db));
    if (index === 0) { term = u32(term + u32(Math.imul(0xf2f90b1a, factors[0]))); offset = u32(offset + 0x0b1a0000); }
    terms.push(term); offsets.push(offset);
  });
  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let t = rol16(u32(offsets[i] + x));
    let q = u32(Math.imul(t, 0x76f50f34));
    swapAcc = u32(swapAcc + u32(u32(Math.imul(rol16(q), 0xc3efea97)) + q));
    t = rol16(u32(offsets[i + 1] + y));
    q = u32(Math.imul(t, 0x1881ce3c));
    swapLast = u32(u32(Math.imul(rol16(q), 0x35bd1ec9)) + q);
    swapAcc = u32(swapAcc + swapLast);
    state = u32(Math.imul(state, keyA) + x);
    state = u32(Math.imul(rol16(state), 0xcf98b111));
    state = u32(Math.imul(rol16(state), 0x87085b9f));
    state = u32(Math.imul(rol16(state), 0x12ceb96d));
    state = u32(Math.imul(rol16(state), 0x257e1d83));
    acc = u32(acc + state);
    t = u32(Math.imul(state, keyB) + y);
    t = u32(Math.imul(rol16(t), 0xa27416f5));
    t = u32(Math.imul(rol16(t), 0xd38396ff));
    state = u32(Math.imul(rol16(u32(Math.imul(rol16(t), 0x7c932b89))), 0xbfa49f69));
    acc = u32(acc + state);
  }
  return [u32(swapLast ^ state), u32(swapAcc ^ acc)];
}
function secMsGecV2(unixTs) {
  let ticks = Math.floor(unixTs) + 11644473600;
  ticks -= ticks % 300;
  const str = String(BigInt(ticks) * 10000000n) + "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const data = [...str].map((c) => c.charCodeAt(0));
  const digest = shaDigest(data);
  const [c0, c1] = cs64Digest(data, digest);
  const cs64 = [c0, c1].map((x) => [x & 255, (x >>> 8) & 255, (x >>> 16) & 255, (x >>> 24) & 255].map((b) => b.toString(16).padStart(2, "0")).join("")).join("").toUpperCase();
  const sha = digest.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `${cs64}-${sha}`;
}

/* Edge neural voices ar-EG-SalmaNeural (female) / ar-LB-RamiNeural (male;
 * ar-EG-ShakirNeural hangs upstream with 0 audio chunks, verified 2026-12-25
 * x4, retest later): genuinely
 * Egyptian, natural, free, no key. This is the fallback BEFORE the robotic
 * Google Translate MP3 when Gemini TTS is down (Ahmed: voice robotic). */
async function edgeTts(text, voiceName, ratePct = 0, pitchHz = 0) {
  const TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const gec = secMsGecV2(Math.floor(Date.now() / 1000));
  const connId = crypto.randomUUID().replace(/-/g, "");
  const url = `https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${gec}&Sec-MS-GEC-Version=2-143.0.3650.75&ConnectionId=${connId}`;
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-EG'><voice name='${voiceName}'><prosody pitch='${pitchHz >= 0 ? "+" : ""}${pitchHz}Hz' rate='${ratePct >= 0 ? "+" : ""}${ratePct}%' volume='+0%'>${esc}</prosody></voice></speak>`;
  const resp = await fetch(url, { headers: { Upgrade: "websocket", Pragma: "no-cache", "Cache-Control": "no-cache", "Accept-Language": "en-US,en;q=0.9", Cookie: "muid=" + [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase() + ";", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0", Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold" } });
  const ws = resp.webSocket;
  if (!ws) throw new Error("edge ws upgrade failed " + resp.status);
  ws.accept();
  const chunks = [];
  return await new Promise((resolve, reject) => {
    let lastFrame = "";
    const timer = setTimeout(() => { try { ws.close(); } catch (_) {} reject(new Error("edge timeout last=" + lastFrame.slice(0, 160) + " chunks=" + chunks.length)); }, 7000);
    ws.addEventListener("message", async (ev) => {
      if (typeof ev.data === "string") {
        lastFrame = ev.data;
        if (ev.data.includes("Path:turn.end")) {
          clearTimeout(timer);
          const total = chunks.reduce((a, c) => a + c.length, 0);
          const out = new Uint8Array(total);
          let off = 0;
          for (const c of chunks) { out.set(c, off); off += c.length; }
          try { ws.close(); } catch (_) {}
          if (total > 1000) resolve(out); else reject(new Error("edge empty audio"));
        }
      } else {
        const buf = new Uint8Array(ev.data instanceof ArrayBuffer ? ev.data : await ev.data.arrayBuffer());
        const headerLen = (buf[0] << 8) | buf[1];
        chunks.push(buf.slice(2 + headerLen));
      }
    });
    ws.addEventListener("error", () => { clearTimeout(timer); reject(new Error("edge ws error")); });
    ws.send(`X-Timestamp:${new Date().toISOString()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`);
    ws.send(`X-RequestId:${connId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${new Date().toISOString()}Z\r\nPath:ssml\r\n\r\n${ssml}`);
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    // OpenRouter PKCE connect: no copy/paste needed. Start redirects to
    // OpenRouter authorize; callback exchanges code and stores key in KV.
    if (url.pathname === "/api/openrouter/start") {
      const verifier = [...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,"0")).join("");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
      await env.KEMET_KV.put("openrouter_verifier", verifier, { expirationTtl: 900 });
      const cb = `${url.origin}/api/openrouter/callback`;
      return Response.redirect(`https://openrouter.ai/auth?callback_url=${encodeURIComponent(cb)}&code_challenge=${challenge}&code_challenge_method=S256`, 302);
    }
    if (url.pathname === "/api/openrouter/callback") {
      const code = url.searchParams.get("code") || "";
      const verifier = await env.KEMET_KV.get("openrouter_verifier");
      if (!code || !verifier) return json({ ok:false, error:"missing code/verifier" }, 400);
      const r = await fetch("https://openrouter.ai/api/v1/auth/keys", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method:"S256" }) });
      const j = await r.json().catch(()=>({}));
      if (!r.ok || !j.key) return json({ ok:false, error:"exchange failed", status:r.status }, 502);
      await env.KEMET_KV.put("openrouter_key", j.key);
      await env.KEMET_KV.delete("openrouter_verifier");
      return new Response("<h1 dir=rtl>تم ربط OpenRouter بكميت بنجاح ✅</h1>", { headers:{"Content-Type":"text/html; charset=utf-8"} });
    }
    const openrouterKey = env.OPENROUTER_API_KEY || (env.KEMET_KV ? await env.KEMET_KV.get("openrouter_key") : null);

    // 1) GET /api/quota — Honest daily limits & active free engines


    if (url.pathname === "/mcp") {
      const rpc = await request.json().catch(() => ({}));
      const tools = [
        { name: "kemet_plan", description: "Split a complete series/episode prompt into scenes, dialogue, characters", inputSchema: { type: "object", properties: { prompt: { type: "string" } }, required: ["prompt"] } },
        { name: "kemet_quota", description: "Which free providers are configured", inputSchema: { type: "object", properties: {} } },
        { name: "kemet_jobs", description: "Production manager jobs percent ETA done", inputSchema: { type: "object", properties: {} } },
        { name: "kemet_agent_info", description: "Agent Connect endpoints and workflow", inputSchema: { type: "object", properties: {} } },
      ];
      const reply = (result) => json({ jsonrpc: "2.0", id: rpc.id ?? null, result });
      if (rpc.method === "initialize") return reply({ protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "kemet-cinema", version: "1.0" } });
      if (rpc.method === "tools/list") return reply({ tools });
      if (rpc.method === "tools/call") {
        const name = rpc.params?.name; const args = rpc.params?.arguments || {};
        const self = async (path, opts) => { const r = await fetch(url.origin + path, opts); return r.text(); };
        let text = "";
        if (name === "kemet_quota") text = await self("/api/quota");
        else if (name === "kemet_jobs") text = await self("/api/jobs");
        else if (name === "kemet_agent_info") text = await self("/api/agent");
        else if (name === "kemet_plan") text = await self("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: args.prompt || "" }) });
        else return json({ jsonrpc: "2.0", id: rpc.id ?? null, error: { code: -32602, message: "unknown tool" } });
        return reply({ content: [{ type: "text", text: text.slice(0, 20000) }] });
      }
      return reply({});
    }
    if (url.pathname === "/api/db-test") {
      if (!env.DB) return json({ ok: false, error: "DB binding missing" }, 500);
      await env.DB.prepare("INSERT OR REPLACE INTO jobs (id,title,owner,stage,percent,done) VALUES ('db-test','اختبار اتصال','owner','test',100,1)").run();
      const row = await env.DB.prepare("SELECT id,title,percent FROM jobs WHERE id='db-test'").first();
      return json({ ok: true, db: "kemet-cinema-db", row });
    }
    if (url.pathname === "/api/agent") {
      return json({ ok:true, name:"Kemet Cinema AI - Agent Connect", version:"1.0", base:url.origin,
        endpoints:{quota:"GET /api/quota",plan:"POST /api/plan {prompt}",image:"POST /api/image {prompt,seed}",tts:"POST /api/tts {text,voice}",voices:"GET /api/voices",video:"POST /api/video {prompt,image}",review:"POST /api/review {plan}",jobs:"POST/GET /api/jobs"},
        workflow:["POST /api/plan","POST /api/image per scene same seed/DNA","POST /api/tts one narrator","POST /api/review","Assemble/export, update /api/jobs until done"] });
    }
    if (url.pathname === "/api/jobs" && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      if (!b.id) return json({ ok: false, error: "id required" }, 400);
      const job = { id: String(b.id).slice(0,80), title: String(b.title||"").slice(0,200), owner: String(b.owner||"").slice(0,120), stage: String(b.stage||"").slice(0,200), percent: Math.max(0, Math.min(100, Number(b.percent)||0)), etaMin: Number(b.etaMin)||0, done: !!b.done, updatedAt: Date.now() };
      if (env.KEMET_KV) await env.KEMET_KV.put("job:" + job.id, JSON.stringify(job), { expirationTtl: 60*60*24*30 });
      return json({ ok: true, job });
    }
    if (url.pathname === "/api/jobs" && request.method === "GET") {
      const owner = url.searchParams.get("owner") || "";
      const list = env.KEMET_KV ? await env.KEMET_KV.list({ prefix: "job:" }) : { keys: [] };
      const jobs = [];
      for (const k of list.keys.slice(0, 50)) { const v = await env.KEMET_KV.get(k.name); if (v) { const j = JSON.parse(v); if (!owner || j.owner === owner) jobs.push(j); } }
      jobs.sort((a,b)=>b.updatedAt-a.updatedAt);
      return json({ ok: true, jobs });
    }
    if (url.pathname === "/api/quota") {
      return json({
        ok: true,
        date: new Date().toISOString().slice(0, 10),
        providers: {
          gemini: { configured: !!env.GEMINI_API_KEY, limit: 500 },
          groq: { configured: !!env.GROQ_API_KEY, limit: 1000 },
          openrouter: { configured: !!openrouterKey, limit: 50 },
          workers_ai_flux: { configured: !!env.AI, limit: 173, unit: "images/day (10,000 neurons)" },
          hf_video: { configured: !!env.HF_TOKEN, limit: 5, unit: "ZeroGPU clips/day" },
          meta_ai_image: { configured: !!env.META_API_KEY, note: "Meta Muse Image API $0.01/image - disabled by no-spending rule until Ahmed approves" },
          claude: { configured: !!env.ANTHROPIC_API_KEY, note: "Claude API has no free tier" },
          openai: { configured: !!env.OPENAI_API_KEY, note: "OpenAI API has no general free tier" },
          mistral: { configured: !!env.MISTRAL_API_KEY, limit: "$10/month free API credits" },
          nvidia_nim: { configured: !!env.NVIDIA_API_KEY, limit: "free developer tier, ~40 RPM" },
          sambanova: { configured: !!env.SAMBANOVA_API_KEY, limit: "20 req/day free, no card" },
          cohere: { configured: !!env.COHERE_API_KEY, limit: "1,000 calls/month trial, non-commercial" },
          pollinations: { configured: true, limit: "legacy endpoint free 16:9+seed, anon 1 img/45s with wait-retry; key raises limit" },
          elevenlabs_voice: { configured: !!env.ELEVENLABS_API_KEY, limit: "10k credits/month free, non-commercial" },
        },
      });
    }

    // 2) POST /api/plan — 4-Tier Free LLM Failover Chain with JSON Validation
    if (url.pathname === "/api/plan" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || "").trim();
      if (!prompt) return json({ ok: false, error: "Empty prompt" }, 400);

      // c28 (Ahmed: speech overlaps, foreign/Arabic mixed): spoken fields
      // must be PURE Egyptian Arabic. Strip Latin words, speaker labels,
      // stage directions, markdown/emoji so no foreign word is ever read.
      const cleanSpoken=(t)=>String(t||"")
        .replace(/\[[^\]]*\]|\([^)]*\)/g," ")
        .replace(/^\s*[\u0600-\u06FF]{2,14}\s*[:：]\s*/,"")
        .replace(/https?:\/\/\S+/g," ")
        .replace(/[A-Za-z][A-Za-z0-9_'\-]*/g," ")
        .replace(/[0-9]/g,(d)=>"٠١٢٣٤٥٦٧٨٩"[d]) // c29 western digits -> Arabic-Indic so TTS reads them, not gaps
        .replace(/[#*_`~>|\\]/g," ")
        .replace(/[^\u0600-\u06FF\u0660-\u0669\s.،؟!…:؛\-]/g," ")
        .replace(/\s+([.،؟!…:؛])/g,"$1").replace(/\s+/g," ").trim();
      const tried = [];
      const planQuality = (p) => Array.isArray(p?.slides) && p.slides.length >= 6 && p.slides.filter((s)=>String(s.dialogue||"").length>8).length >= 3 && Array.isArray(p.characters) && p.characters.length >= 1 && new Set(p.slides.map((s)=>String(s.imagePromptEn||"").slice(0,90))).size >= p.slides.length - 1 && p.slides.filter((s)=>!/[A-Za-z]/.test(String(s.narration||"")+String(s.dialogue||""))).length>=Math.min(4,p.slides.length) && p.slides.filter((s)=>String(s.imagePromptEn||"").length>=30 && !/same characters\/wardrobe/.test(String(s.imagePromptEn||""))).length >= Math.min(4,p.slides.length);
      const normalizePlan = (p) => { try {
        const vertical = /9:16|عمودي|ريلز|reels|shorts/i.test(prompt);
        p.aspect = vertical ? "9:16" : "16:9";
        const chars = Array.isArray(p.characters) ? p.characters : [];
        const baseSeed = Number(chars[0]?.seed) || 441821;
        p.episodeSeed = baseSeed;
        chars.forEach((c,i)=>{ c.seed = baseSeed + i*7919; });
        const slides = Array.isArray(p.slides) ? p.slides : [];
        const lutCount = {}; slides.forEach(x=>{ if(x.lut) lutCount[x.lut]=(lutCount[x.lut]||0)+1; });
        const lockedLut = Object.entries(lutCount).sort((a,b)=>b[1]-a[1])[0]?.[0] || "teal_orange";
        p.lockedLut = lockedLut;
        // Image variety + consistency (Ahmed 2026-12-25: images repeat, faces
        // change). Root cause verified live: plan imagePromptEn said only
        // "characters c1 and c2" with the same prefix every slide, so FLUX
        // returned near-identical frames with drifting faces. Fix: inject
        // each character DNA verbatim into EVERY slide, strip c1/c2
        // placeholders, and force a different shot composition per slide.
        // c25 (2026-12-25): frontend truncates imagePromptEn to 260 chars and
        // joined DNA to 140, so the c24 mega-prompt lost the ACTION (it sat
        // after shot+DNA+location) and every FLUX frame looked the same.
        // Fix: SHORT prompt, action FIRST, compact wardrobe signature only;
        // compact each DNA so both characters fit the frontend 140 cap.
        const compactDna=(c)=>{ let d=String(c.visual_dna_en||c.wardrobe||"").replace(/[\u0600-\u06FF]+/g,"").replace(/\s+/g," ").trim();
          const parts=d.split(",").map(x=>x.trim()).filter(Boolean);
          const keep=parts.filter(x=>/age|years|hair|wearing|shirt|dress|sweater|jeans|pants|galabeya|accessory|locket|wristband|skin/i.test(x));
          return (keep.length?keep:parts).join(", ").slice(0,68); };
        chars.forEach(c=>{ c.visual_dna_en=compactDna(c); });
        const sig=chars.slice(0,2).map(c=>{const seen=new Set();return String((c.visual_dna_en||"")+", "+(c.wardrobe||"")).replace(/[\u0600-\u06FF]+/g,"").split(",").map(t=>t.trim()).filter(t=>t&&!seen.has(t.toLowerCase())&&seen.add(t.toLowerCase())).join(", ").slice(0,62).replace(/,\s*[^,]*$/,"");}).filter(Boolean).join(" AND ");
        const locShort=String(p.locations?.[0]?.description_en||"").replace(/[\u0600-\u06FF]+/g,"").slice(0,60);
        const lightCount={}; slides.forEach(x=>{ if(x.light) lightCount[x.light]=(lightCount[x.light]||0)+1; });
        let lockedLight=Object.entries(lightCount).sort((a,b)=>b[1]-a[1])[0]?.[0]||"dawn_gold";
        if(/فجر|dawn/i.test(prompt)) lockedLight="dawn_gold";
        if(/بالليل|ليلاً|في الليل|night|ظلام/i.test(prompt)) lockedLight="night_moon";
        p.lockedLight=lockedLight;
        const SHOTS=[
          "extreme close-up face, eyes filling frame",
          "wide establishing shot, small figures in full location",
          "over-the-shoulder two-shot",
          "low-angle medium shot at doorway",
          "profile two-shot facing each other, rim light",
          "insert close-up of hands and motif object, no faces",
          "high-angle shot looking down",
          "medium tracking shot from side, mid-motion",
          "frame-within-frame through doorway",
          "silhouette against window light",
        ];
        slides.forEach((x,i)=>{ x.lut=lockedLut; x.light=lockedLight;
          x.seed=baseSeed; // c27 same seed every slide locks face/wardrobe; shot+action vary composition
          x.shot=SHOTS[i%SHOTS.length];
          let ip=String(x.imagePromptEn||"")
            .replace(/[\u0600-\u06FF]+/g," ")
            .replace(/characters?\s+c\d+(?:\s+and\s+c\d+)?/gi,"the characters").replace(/\bc\d+\b/gi,"the character")
            .replace(/photorealistic 35mm Egyptian cinema still,?/gi,"")
            .replace(/exact same characters every shot:?/gi,"").replace(/same location:?/gi,"")
            .replace(/locked warm-gold and cold-blue palette,?/gi,"").replace(/exact same faces hair and wardrobe,?/gi,"")
            .replace(/do not add headscarf hat or glasses,?/gi,"").replace(/wide 16:9 composition,?/gi,"")
            .replace(/no text,? no watermark/gi,"").replace(/\s+/g," ").trim();
          // Drop any clause that just repeats DNA/wardrobe; keep the action.
          ip=ip.split(",").map(t=>t.trim()).filter(t=>t.length>3 && !/oval face|square face|button nose|straight nose|olive skin|tan skin|brown eyes|dark eyes/i.test(t)).join(", ").slice(0,105);
          const FALLBACK_ACTIONS=["discovering a mysterious old object, shocked expressions","standing before a locked old door, whispering","turning a rusty key in an old lock, tense hands","door opening slowly, golden light spilling out, amazed faces","finding an old wooden box, hesitating to open it","looking at each other, deciding what to do next","walking slowly toward bright window light","holding an old photograph, tears in eyes","embracing in relief, warm smiles","staring at camera, cliffhanger question moment"];
          if(ip.length<25) ip=FALLBACK_ACTIONS[i%FALLBACK_ACTIONS.length];
          x.imagePromptEn=`${ip}, ${x.shot}. Fixed characters: ${sig}. ${locShort}. Exactly same faces, hair and outfit colors, never change clothes. Photorealistic, no text`.slice(0,255); // c30 action-first: DNA-first prompts made Pollinations return near-identical frames
          // Dialogue spoken by its character; short narration lead-in only,
          // so one voice does not robot-read two long paragraphs per slide.
          const sp=chars.find(c=>c.id===x.speakerId)||chars[i%Math.max(1,chars.length)]||{};
          x.speakerId=sp.id||""; x.speakerName=sp.name||"";
          x.voice=sp.gender==="male"?"shakir":"salma";
          x.narration=cleanSpoken(x.narration); x.dialogue=cleanSpoken(x.dialogue); x.headline=cleanSpoken(x.headline)||x.headline;
          if(x.dialogue && String(x.narration||"").length>70) x.narration=String(x.narration).slice(0,70).replace(/\s+\S*$/,"")+"…";
          const spoken=(String(x.narration||"")+" "+String(x.dialogue||"")).trim().length;
          x.durationSec=Math.min(11,Math.max(5,Math.round(spoken/15)||8));
        });
        const q = slides.map(x=>String(x.dialogue||"")).find(t=>t.includes("؟")) || slides.map(x=>String(x.narration||"")).find(t=>t.includes("؟")) || ((p.title||"إيه السر")+"؟");
        if (!p.cover || !p.cover.imagePromptEn) p.cover = { headline: q, title: p.title||"", imagePromptEn: "cinematic movie poster, two big faces in conflict close-up, " + chars.slice(0,2).map(c=>c.visual_dna_en||c.wardrobe||"").join(" AND ") + ", locked warm-gold and cold-blue palette, recurring motif object between them, wide 16:9, no text" };
        else if (!String(p.cover.headline||"").includes("؟")) p.cover.headline = q;
      } catch(e){ p._normalizeError=String(e).slice(0,160); } return p; };
      const tfetch = (u,o,ms=20000) => fetch(u, { ...o, signal: AbortSignal.timeout(ms) });
      const sys = `You are KEMET Egyptian Cinema AI Director. Return ONLY valid JSON (no markdown). Turn the user's complete production prompt into a ready episode: 6-10 shots, each 5-10 seconds, hook in shot 1, emotional arc, Egyptian dialect narration/dialogue exactly in the user's spirit. CRITICAL: every narration must be a FULL spoken sentence of 10-16 Egyptian words telling that beat of the story, never a fragment or title. Headlines 2-5 words. Dialogue lines full sentences of 8-14 Egyptian words too. SPOKEN TEXT RULE: title, headline, narration and dialogue must be 100% Egyptian Arabic script only - ZERO Latin/English words, no speaker name labels, no stage directions in brackets.  SERIES: if the prompt is a series in parts/episodes, split into episodes each with its own slides, same characters/locations/palette, each episode ends with a hook for the next; return episodes array plus slides of episode 1. REEL COMEDY MODE: if the prompt asks for a reel/short/comedy/vertical (ريل/كوميدي/عمودي/مضحك), use aspect 9:16, 8 shots, NO narration (empty string), only short punchy Egyptian dialogue 4-9 words alternating speakers like a fast comedy sketch, one fixed location, exaggerated expressive actions, fast montage energy. Otherwise STYLE RECIPE (from reference story channels Ahmed chose): horizontal 16:9 story episode; slide 1 is a HOOK from the climax ending with an open question, then linear story; only 2-3 repeated locations; ONE locked color palette (warm gold for safety/home vs cold blue for danger/night) in every imagePromptEn; each character has a fixed color-coded wardrobe + signature accessory repeated verbatim; one recurring visual motif object linking start to end; one shot per narration sentence, medium/close shots, slow camera only (slow_zoom_in/pan_left/pan_right/zoom_out); single narrator voice, dialogue short and connected; music low under voice; cover = one conflict moment, two big faces, title 3-5 words. CONTINUITY IS MANDATORY: ONE main location and ONE time of day/lighting for the whole episode unless the prompt explicitly moves; imagePromptEn must be SHORT English ACTION ONLY (max 25 words: who does what with which object, where) with a DIFFERENT action and composition every slide, never repeat DNA/wardrobe inside it (the system appends the locked look); visual_dna_en compact English (age, hair, skin, exact wardrobe colors, signature accessory, max 12 words) and written in ENGLISH ONLY (age, face shape, eyes, nose, hair, skin tone, exact wardrobe colors, signature accessory), never Arabic, because image models ignore Arabic. Every slide MUST have dialogue with speakerId alternating between characters like a real conversation: a full Egyptian spoken line by the character that continues the previous line like a real conversation, and narration must flow into dialogue as one connected story, never isolated fragments. Choose per shot: camera (slow_zoom_in|zoom_out|pan_left|pan_right|dolly_dramatic|handheld_action), vfx (dust_motes|rain|fog_smoke|lens_flare|film_grain|none), light (dawn_gold|golden_sunset|neon_pulse|fire_flicker|none), sfx (sea_waves|key_turn|door_creak|paper_rustle|wind_desert|heartbeat|thunder_clap|dramatic_boom|none), lut (teal_orange|saidi_warm|dark_cinema|pharaonic_gold), emotion (dramatic|excited|sad|mystery|whisper|promo), musicMood (sad_ney|saidi_oud|drama_tense|horror_drone|romance_strings|shaabi_beat). Schema: {"title":"","aspect":"16:9","musicMood":"sad_ney","characters":[{"id":"c1","name":"","gender":"female|male","role":"","visual_dna_en":"","wardrobe":"","seed":441821}],"locations":[{"id":"l1","name":"","description_en":"","time":"","mood":""}],"slides":[{"headline":"","narration":"","dialogue":"","speakerId":"c1","durationSec":8,"emotion":"dramatic","camera":"slow_zoom_in","vfx":"dust_motes","light":"dawn_gold","sfx":"sea_waves","lut":"teal_orange","imagePromptEn":"photorealistic 35mm Egyptian cinema still, same characters/wardrobe, no text","motionPromptEn":""}]}`;

      // Tier 1: Groq Free (verified serving coherent Egyptian plan)
      if (env.GROQ_API_KEY) {
       for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await tfetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
            body: JSON.stringify({ model: "openai/gpt-oss-120b", max_completion_tokens: 8000, reasoning_effort: "low", response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          }, 25000);
          if (!r.ok) tried.push(`groq:${r.status}:${(await r.text()).slice(0,160)}`);
          if (r.ok) {
            const j = await r.json();
            const qp = JSON.parse(j.choices[0].message.content); if (planQuality(qp)) return json({ ok: true, provider: "Groq Free", plan: normalizePlan(qp) }); tried.push("groq:low-quality");
          }
        } catch (_) {}
       }
      }

      // Tier 2: Gemini Free (short timeouts; Groq verified faster/coherent)
      if (env.GEMINI_API_KEY) {
        try {
          let r = null;
          for (const gm of ["gemini-3.8-flash","gemini-3.5-flash-lite"]) {
            r = await tfetch(`https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nPROMPT:\n${prompt}` }] }], generationConfig: { responseMimeType: "application/json" } }),
            }, 14000);
            if (r.ok) break; tried.push(`gemini-${gm}:${r.status}`);
          }
          if (!r.ok) tried.push(`gemini:${r.status}:${(await r.text()).slice(0,160)}`);
          if (r.ok) {
            const j = await r.json();
            const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            const gp = JSON.parse(txt.replace(/```json|```/g, "").trim()); if (planQuality(gp)) return json({ ok: true, provider: "Gemini Free", plan: normalizePlan(gp) }); tried.push("gemini:low-quality");
          }
        } catch (_) {}
      }

      // Tier 3: OpenRouter :free
      if (openrouterKey) {
        try {
          const r = await tfetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${openrouterKey}` },
            body: JSON.stringify({ model: "openai/gpt-oss-120b:free", messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          }, 18000);
          if (r.ok) {
            const j = await r.json();
            const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim();
            const op = JSON.parse(raw); if (planQuality(op)) return json({ ok: true, provider: "OpenRouter :free", plan: normalizePlan(op) }); tried.push("openrouter:low-quality");
          }
        } catch (_) {}
      }

      // Tier 3b: Claude (only if Ahmed adds a paid key - no free tier exists)
      if (env.ANTHROPIC_API_KEY) {
        try {
          const r = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
            body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 4096, system: sys, messages: [{ role: "user", content: prompt }] }),
          });
          if (r.ok) { const j = await r.json(); const raw = (j?.content?.[0]?.text || "").replace(/```json|```/g, "").trim(); return json({ ok: true, provider: "Claude", plan: normalizePlan(JSON.parse(raw)) }); }
        } catch (_) {}
      }
      // Tier 3c: OpenAI / ChatGPT (only if Ahmed adds a paid key)
      if (env.OPENAI_API_KEY) {
        try {
          const r = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OPENAI_API_KEY}` },
            body: JSON.stringify({ model: "gpt-4o-mini", response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }),
          }, 25000);
          if (r.ok) { const j = await r.json(); return json({ ok: true, provider: "OpenAI", plan: normalizePlan(JSON.parse(j.choices[0].message.content)) }); }
        } catch (_) {}
      }
      // Free cloud engines (OpenAI-compatible): Mistral / NVIDIA NIM / SambaNova
      for (const eng of [
        { key: env.MISTRAL_API_KEY, name: "Mistral Free", url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest" },
        { key: env.NVIDIA_API_KEY, name: "NVIDIA NIM Free", url: "https://integrate.api.nvidia.com/v1/chat/completions", model: "meta/llama-3.3-70b-instruct" },
        { key: env.SAMBANOVA_API_KEY, name: "SambaNova Free", url: "https://api.sambanova.ai/v1/chat/completions", model: "Meta-Llama-3.3-70B-Instruct" },
      ]) {
        if (!eng.key) continue;
        try {
          const r = await tfetch(eng.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${eng.key}` }, body: JSON.stringify({ model: eng.model, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: prompt }] }) }, 18000);
          if (r.ok) { const j = await r.json(); const raw = (j?.choices?.[0]?.message?.content || "").replace(/```json|```/g, "").trim(); const ep = JSON.parse(raw); if (planQuality(ep)) return json({ ok: true, provider: eng.name, plan: normalizePlan(ep) }); tried.push(`${eng.name}:low-quality`); }
        } catch (_) {}
      }
      // Tier 4: Cloudflare Workers AI Free Llama
      if (env.AI) {
        try {
          const out = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages: [{ role: "system", content: sys }, { role: "user", content: prompt }],
            max_tokens: 4096,
          });
          if (out?.response && typeof out.response === "object") {
            return json({ ok: true, provider: "Cloudflare Workers AI", tried, plan: normalizePlan(out.response) });
          }
          let raw = String(out?.response || "").replace(/```json|```/g, "").trim();
          const firstBrace = raw.indexOf("{");
          const lastBrace = raw.lastIndexOf("}");
          if (firstBrace >= 0 && lastBrace > firstBrace) raw = raw.slice(firstBrace, lastBrace + 1);
          return json({ ok: true, provider: "Cloudflare Workers AI", tried, plan: normalizePlan(JSON.parse(raw)) });
        } catch (err) {
          return json({ ok: false, error: `Workers AI plan failed: ${String(err).slice(0, 300)}` }, 502);
        }
      }

      return json({ ok: false, error: "No free LLM provider configured yet." }, 503);
    }

    // 3) POST /api/image — Auto-switching image sources: Meta AI -> FLUX -> Pollinations
    if (url.pathname === "/api/image" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const faceLock = body.characterDna ? ` Same exact character face, hair and wardrobe in every shot: ${body.characterDna}.` : "";
      const prompt = (String(body.prompt || "Photorealistic 35mm Egyptian cinema still, dramatic golden lighting, 8k") + faceLock).slice(0, 1200);
      const tried = [];
      const planQuality = (p) => Array.isArray(p?.slides) && p.slides.length >= 6 && p.slides.filter((s)=>String(s.dialogue||"").length>8).length >= 3 && Array.isArray(p.characters) && p.characters.length >= 1;
      const tfetch = (u,o,ms=20000) => fetch(u, { ...o, signal: AbortSignal.timeout(ms) });
      // Source 1: Meta AI (Muse Image) - only with a key Ahmed approves paying for
      if (env.META_API_KEY) {
        tried.push("meta_ai");
        try {
          const r = await fetch("https://api.meta.ai/v1/images/generations", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.META_API_KEY}` },
            body: JSON.stringify({ model: "muse-image-2.0", prompt, n: 1 }),
          });
          if (r.ok) { const j = await r.json(); const img = j?.data?.[0]?.b64_json ? `data:image/png;base64,${j.data[0].b64_json}` : j?.data?.[0]?.url; if (img) return json({ ok: true, provider: "Meta AI Muse Image", image: img, tried }); }
        } catch (_) {}
      }
      const vertical0 = String(body.aspect||"") === "9:16";
      const iw = Number(body.width) || (vertical0 ? 720 : 1280);
      const ih = Number(body.height) || (vertical0 ? 1280 : 720);
      const seed = Number(body.seed) || 441821;
      // Source 1a: Pollinations legacy endpoint FIRST (verified live 2026-12-25):
      // free, honours 16:9 + seed (character/composition control FLUX-square lacks).
      // Anonymous tier = 1 image/45s per network -> on 402 wait the stated
      // retry-after once (bounded 50s) instead of failing the slide. The keyed
      // gen.pollinations.ai route 401s with our key, so try the key as ?token=
      // on the legacy route first, then anonymous.
      {
        const pollUrl = (tok) => `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${iw}&height=${ih}&seed=${seed}&nologo=true&referrer=kemet-cinema${tok ? `&token=${encodeURIComponent(tok)}` : ""}`;
        const pollTry = async (tok, label) => {
          tried.push(label);
          const r = await fetch(pollUrl(tok), { signal: AbortSignal.timeout(60000) });
          const ct = r.headers.get("content-type") || "";
          if (r.ok && ct.startsWith("image/")) {
            const ab = await r.arrayBuffer(); const bytes = new Uint8Array(ab);
            if (bytes.length > 5000) {
              let bin = ""; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
              return json({ ok: true, provider: "Pollinations " + label, width: iw, height: ih, seed, image: `data:${ct.split(";")[0]};base64,${btoa(bin)}`, tried });
            }
            tried.push(label + ":tiny"); return null;
          }
          const txt = await r.text().catch(() => "");
          tried.push(`${label}:${r.status}`);
          const m = txt.match(/Retry after (\d+)s/);
          if (m) return { waitSec: Math.min(Number(m[1]) + 2, 50) };
          return r.status === 503 ? { waitSec: 20 } : null;
        };
        try {
          // Key currently 402s (no pollen balance): breaker skips it for 6h
          // after first 402, and its retry-after drives the anon wait directly
          // (no redundant anon 402 roundtrip per slide).
          let keyDown = false;
          try { keyDown = !!(env.KEMET_KV && await env.KEMET_KV.get("img:poll-key-down")); } catch (_) {}
          let out = (env.POLLINATIONS_API_KEY && !keyDown) ? await pollTry(env.POLLINATIONS_API_KEY, "pollinations-key") : null;
          if (out && out instanceof Response) return out;
          if (out && out.waitSec && env.KEMET_KV) { try { await env.KEMET_KV.put("img:poll-key-down", String(Date.now()), { expirationTtl: 21600 }); } catch (_) {} }
          if (!out) {
            out = await pollTry("", "pollinations-anon");
            if (out && out instanceof Response) return out;
          }
          // c27.2: retry loop — single wait-retry still failed slides on
          // upstream 503/402 (verified proof run: 4/6 then 503s). Up to 3
          // extra attempts, waiting retry-after or 20s on 503.
          for (let attempt = 0; attempt < 3 && out && !(out instanceof Response); attempt++) {
            const wait = out.waitSec || 20;
            await new Promise((res) => setTimeout(res, wait * 1000));
            out = await pollTry("", "pollinations-anon-retry" + (attempt ? attempt + 1 : ""));
            if (out && out instanceof Response) return out;
            if (!out) out = { waitSec: 20 };
          }
        } catch (e) { tried.push("pollinations:" + String(e).slice(0, 60)); }
      }
      // Source 1b: Gemini image, KV circuit breaker on 429 (daily free image
      // quota exhausted 2026-12-25; retrying 3 models per slide only stalls).
      let gemImgDown = false;
      try { gemImgDown = !!(env.KEMET_KV && await env.KEMET_KV.get("img:gemini-down")); } catch (_) {}
      if (env.GEMINI_API_KEY && !gemImgDown) {
        for (const gm of ["gemini-2.5-flash-image","gemini-3.1-flash-image-preview"]) {
          tried.push(gm);
          try {
            const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent`, {
              method: "POST", signal: AbortSignal.timeout(60000),
              headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt + " Wide 16:9 cinematic composition." }] }], generationConfig: { responseModalities: ["IMAGE"] } }),
            });
            if (r.ok) {
              const j = await r.json();
              const part = (j?.candidates?.[0]?.content?.parts || []).find(x => x.inlineData?.data);
              if (part) return json({ ok: true, provider: "Gemini " + gm, width: iw, height: ih, seed, image: `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`, tried });
              tried.push(gm + ":no-image");
            } else { tried.push(`${gm}:${r.status}`); if (r.status === 429 && env.KEMET_KV) { try { await env.KEMET_KV.put("img:gemini-down", String(Date.now()), { expirationTtl: 21600 }); } catch (_) {} break; } }
          } catch (e) { tried.push(gm + ":" + String(e).slice(0, 60)); }
        }
      }
      // Source 3: Hugging Face free inference FLUX (honours seed-ish variety)
      if (env.HF_TOKEN) {
        tried.push("hf_flux");
        try {
          const r = await fetch("https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell", {
            method: "POST", signal: AbortSignal.timeout(60000),
            headers: { Authorization: `Bearer ${env.HF_TOKEN}`, "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: prompt, parameters: { width: iw, height: ih, seed } }),
          });
          if (r.ok) {
            const ab = await r.arrayBuffer(); let bin = ""; const bytes = new Uint8Array(ab);
            for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
            if (bytes.length > 5000) return json({ ok: true, provider: "Hugging Face FLUX.1 schnell", width: iw, height: ih, seed, image: `data:image/jpeg;base64,${btoa(bin)}`, tried });
          } else tried.push(`hf_flux:${r.status}`);
        } catch (e) { tried.push("hf_flux:" + String(e).slice(0, 60)); }
      }
      // Source 3b: HF inference-provider routes (fal-ai FLUX) on same token
      if (env.HF_TOKEN) {
        for (const route of ["fal-ai/fal-ai/flux/schnell","replicate/black-forest-labs/flux-schnell"]) {
          tried.push(route);
          try {
            const r = await fetch(`https://router.huggingface.co/${route}`, {
              method: "POST", signal: AbortSignal.timeout(60000),
              headers: { Authorization: `Bearer ${env.HF_TOKEN}`, "Content-Type": "application/json" },
              body: JSON.stringify({ prompt, image_size: { width: iw, height: ih }, seed }),
            });
            const txt = await r.text();
            if (r.ok) {
              const j = JSON.parse(txt); const u = j?.images?.[0]?.url || j?.image?.url || (Array.isArray(j?.output) ? j.output[0] : j?.output);
              if (u && String(u).startsWith("http")) {
                const ir = await fetch(u, { signal: AbortSignal.timeout(30000) });
                const ab = await ir.arrayBuffer(); let bin=""; const bytes=new Uint8Array(ab);
                for (let i=0;i<bytes.length;i+=8192) bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
                if (bytes.length>5000) return json({ ok:true, provider:"HF "+route, width:iw, height:ih, seed, image:`data:image/jpeg;base64,${btoa(bin)}`, tried });
              }
              tried.push(route+":no-url:"+txt.slice(0,100));
            } else tried.push(`${route}:${r.status}:${txt.slice(0,120)}`);
          } catch(e){ tried.push(route+":"+String(e).slice(0,60)); }
        }
      }
      // Source 4: Cloudflare Workers AI models (FLUX square; SDXL 16:9 capable)
      if (env.AI) {
      for (const [model, extra] of [["@cf/black-forest-labs/flux-1-schnell", { steps: 6 }], ["@cf/stabilityai/stable-diffusion-xl-base-1.0", { width: iw, height: ih, seed, num_steps: 20 }]]) {
        tried.push(model.split("/").pop());
        try {
          const res = await env.AI.run(model, { prompt, ...extra });
          const b64 = res?.image || (res instanceof ReadableStream ? null : null);
          if (b64) return json({ ok: true, provider: "Cloudflare " + model.split("/").pop(), width: iw, height: ih, seed, image: `data:image/jpeg;base64,${b64}`, tried });
          if (res instanceof ReadableStream) {
            const ab = await new Response(res).arrayBuffer(); let bin = ""; const bytes = new Uint8Array(ab);
            for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
            if (bytes.length > 5000) return json({ ok: true, provider: "Cloudflare " + model.split("/").pop(), width: iw, height: ih, seed, image: `data:image/png;base64,${btoa(bin)}`, tried });
          }
          tried.push(model.split("/").pop() + ":empty");
        } catch (e) { tried.push(model.split("/").pop() + ":" + String(e).slice(0, 80)); }
      }
      }
      return json({ ok: false, error: "All image sources exhausted today", tried }, 503);
    }

    // 4) POST /api/video — Auto-switching video sources with face lock
    // Order: HF Wan 2.2 -> HF LTX -> (Meta Muse Video if key) -> cinematic stills fallback in site.
    // Face consistency: reference image + character DNA + fixed seed ride every request.
    if (url.pathname === "/api/video" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const faceLock = body.characterDna ? ` Keep the exact same face, hair and wardrobe as the reference character: ${body.characterDna}. No face morphing.` : "";
      body.prompt = String(body.prompt || "Cinematic slow camera dolly-in, dramatic Egyptian film lighting") + faceLock;
      const providers = [
        { name: "HF Wan 2.2", model: "Wan-AI/Wan2.2-T2V-A14B", free: true },
        { name: "HF LTX-Video", model: "Lightricks/LTX-Video", free: true },
        { name: "Meta Muse Video", model: "muse-video-2.0", free: false },
      ];
      if (!env.HF_TOKEN && !env.META_API_KEY) return json({ ok: false, error: "No video source linked yet (HF_TOKEN free / Meta paid)", providers: providers.map(p=>p.name), fallback: "cinematic_stills" }, 503);
      const model = body.model || providers[0].model;
      try {
        const r = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${env.HF_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ inputs: body.prompt || "Cinematic slow camera dolly-in, dramatic Egyptian film lighting" }),
        });
        if (!r.ok) return json({ ok: false, status: r.status, error: "Daily ZeroGPU quota busy or model warming up — retry via queue." }, 503);
        const ab = await r.arrayBuffer();
        let bin = "";
        const bytes = new Uint8Array(ab);
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return json({ ok: true, provider: `HF ${model}`, video: `data:video/mp4;base64,${btoa(bin)}` });
      } catch (err) {
        return json({ ok: false, error: String(err) }, 500);
      }
    }

    // 4b) GET /api/voices — Egyptian Voice Vault catalogue
    if (url.pathname === "/api/voices") {
      return json({ ok: true, voices: EGYPTIAN_VOICES.map(({ id, name, gender }) => ({ id, name, gender })), engine: env.GEMINI_API_KEY ? "Gemini TTS (Egyptian Arabic)" : "fallback" });
    }

    // 5) POST /api/tts — Egyptian voice vault via Gemini TTS, MP3 fallback
    if ((url.pathname === "/api/tts" && (request.method === "GET" || request.method === "POST"))) {
      let text = url.searchParams.get("text") || "";
      let voiceId = url.searchParams.get("voice") || "";
      let emotion = url.searchParams.get("emotion") || "";
      let bodyEdgeVoice = url.searchParams.get("edgeVoice") || "";
      if (request.method === "POST") {
        const b = await request.json().catch(() => ({}));
        if (!text) text = String(b.text || "");
        if (!voiceId) voiceId = String(b.voice || b.persona || "");
        if (!emotion) emotion = String(b.emotion || "");
        if (!bodyEdgeVoice) bodyEdgeVoice = String(b.edgeVoice || "");
      }
      // c28: never read foreign words / labels / directions aloud.
      text = text.replace(/\[[^\]]*\]|\([^)]*\)/g," ")
        .replace(/^\s*[\u0600-\u06FF]{2,14}\s*[:：]\s*/,"")
        .replace(/https?:\/\/\S+/g," ")
        .replace(/[A-Za-z][A-Za-z0-9_'\-]*/g," ")
        .replace(/[0-9]/g,(d)=>"٠١٢٣٤٥٦٧٨٩"[d]) // c29 western digits -> Arabic-Indic so TTS reads them, not gaps
        .replace(/[#*_`~>|\\]/g," ")
        .replace(/[^\u0600-\u06FF\u0660-\u0669\s.،؟!…:؛\-]/g," ")
        .replace(/\s+([.،؟!…:؛])/g,"$1").replace(/\s+/g," ").trim().slice(0, 600);
      if (!text) return json({ ok: false, error: "Empty text" }, 400);
      const persona = EGYPTIAN_VOICES.find((v) => v.id === voiceId) || EGYPTIAN_VOICES[0];
      // Circuit breaker: Gemini TTS currently times out at 15s on every line,
      // so one failure skips it for an hour instead of stalling every slide.
      // c29: Edge ar-EG neural FIRST (natural Egyptian, deterministic, never
      // reads instructions/foreign words); Gemini TTS only as fallback.
      try {
        const rate = /whisper|sad/.test(emotion) ? -4 : /excited|promo/.test(emotion) ? 10 : 4;
        const pitch = /whisper|sad|mystery/.test(emotion) ? -4 : /excited|promo/.test(emotion) ? 4 : 0;
        let shakirDown=false;
        try { shakirDown = !!(env.KEMET_KV && await env.KEMET_KV.get("tts:shakir-down")); } catch(_){}
        const candidates = /^ar-[A-Z]{2}-[A-Za-z]+Neural$/.test(String(bodyEdgeVoice||"")) ? [bodyEdgeVoice]
          : persona.gender === "male" ? (shakirDown ? ["ar-LB-RamiNeural"] : ["ar-EG-ShakirNeural","ar-LB-RamiNeural"]) : ["ar-EG-SalmaNeural"];
        let lastErr=null;
        for (const edgeVoice of candidates) {
          try { const mp3 = await edgeTts(text, edgeVoice, rate, pitch);
            return new Response(mp3, { status: 200, headers: { "Content-Type": "audio/mpeg", "X-Kemet-Voice": persona.id, "X-Kemet-Engine": "edge-" + edgeVoice, ...CORS } });
          } catch(e){ lastErr=e; if(edgeVoice==="ar-EG-ShakirNeural" && env.KEMET_KV) { try{ await env.KEMET_KV.put("tts:shakir-down", String(Date.now()), {expirationTtl:3600}); }catch(_){} } }
        }
        /* c29: fall through to Gemini TTS below */
      } catch (e) { try { if (env.KEMET_KV) await env.KEMET_KV.put("tts:edge-last-error", String(e).slice(0,200), { expirationTtl: 3600 }); } catch (__) {} }
      let geminiDown = false;
      try { geminiDown = !!(env.KEMET_KV && await env.KEMET_KV.get("tts:gemini-down-v2")); } catch (_) {}
      if (env.GEMINI_API_KEY && !geminiDown) {
        try {
          // Short director note only: the long persona prompt was SPOKEN aloud
          // (46s of speech for one line, verified 2026-12-25).
          const emoAr = {dramatic:"بإحساس درامي",excited:"بحماس",sad:"بحزن هادي",mystery:"بغموض وتشويق",whisper:"بهمس",promo:"بحماس إعلاني"}[emotion]||"بشكل طبيعي";
          const stylePrompt = `اقرأ النص اللي بين العلامتين بالعربية المصرية بس، بصوت طبيعي وحيوي ${emoAr}، من غير ما تقول أي كلمة أجنبية ومن غير ما تقرأ التعليمات دي: «${text}»`;
          // Natural-voice chain: Gemini Pro TTS (most expressive) -> Gemini Flash TTS
          let r = null;
          for (const model of ["gemini-3.8-flash-tts","gemini-3.8-flash-lite-tts"]) { // pro TTS hangs >25s; bounded flash then MP3 fallback
            r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
              body: JSON.stringify({
                contents: [{ parts: [{ text: stylePrompt }] }],
                generationConfig: {
                  temperature: 0.25,
                  responseModalities: ["AUDIO"],
                  speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: persona.base } } },
                },
              }),
              signal: AbortSignal.timeout(15000),
            });
            if (r.ok) break;
          }
          if (r && r.ok) {
            const j = await r.json();
            const b64 = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
            const durSec = b64 ? (atob(b64).length / 2 / 24000) : 0;
            if (b64 && durSec <= Math.max(12, text.length * 0.45)) {
              const bin = atob(b64);
              const pcm = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
              // Gemini TTS inlineData is already a complete WAV (verified
              // 2026-12-25: double RIFF header); wrap only raw PCM.
              const isWav = pcm.length > 44 && pcm[0] === 0x52 && pcm[1] === 0x49 && pcm[2] === 0x46 && pcm[3] === 0x46;
              return new Response(isWav ? pcm : pcmToWav(pcm), {
                status: 200,
                headers: { "Content-Type": "audio/wav", "X-Kemet-Voice": persona.id, "X-Kemet-Engine": "gemini-tts", ...CORS },
              });
            }
          }
          if (env.KEMET_KV) await env.KEMET_KV.put("tts:gemini-down-v2", String(Date.now()), { expirationTtl: 3600 });
        } catch (_) {
          try { if (env.KEMET_KV) await env.KEMET_KV.put("tts:gemini-down-v2", String(Date.now()), { expirationTtl: 3600 }); } catch (__) {}
        }
      }
      text = text.slice(0, 200);
      try {
        const r = await fetch(`https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=ar&q=${encodeURIComponent(text)}`, {
          headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000),
        });
        if (r.ok) {
          return new Response(r.body, {
            status: 200,
            headers: { "Content-Type": "audio/mpeg", ...CORS },
          });
        }
      } catch (_) {}
      return json({ ok: false, error: "TTS upstream unavailable" }, 502);
    }

    // 5b) POST /api/review — Cloud AI quality reviewer before export
    // Checks every slide: image matches narration, face/wardrobe consistency,
    // time/lighting, headline truncation, missing effects, voice language.
    if (url.pathname === "/api/review" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const slides = Array.isArray(body.slides) ? body.slides.slice(0, 12) : [];
      if (!slides.length) return json({ ok: false, error: "No slides" }, 400);
      const issues = [];
      slides.forEach((s, i) => {
        if (!s.img) issues.push({ slide: i + 1, type: "no_image", fix: "generate_image" });
        if ((s.headline || "").length > 44) issues.push({ slide: i + 1, type: "headline_long", fix: "wrap_text" });
        if (!s.narration) issues.push({ slide: i + 1, type: "no_narration", fix: "write_narration" });
        if (s.sfx === "none" && /بحر|موج|باب|مفتاح|ورق|ريح/.test(s.narration || "")) issues.push({ slide: i + 1, type: "missing_sfx", fix: "add_sfx" });
      });
      let aiVerdict = null;
      if (env.GEMINI_API_KEY) {
        try {
          const parts = [{ text: `You are KEMET quality reviewer. Review these episode slides for: image-narration match, same character face/wardrobe across slides, time of day and lighting consistency, cinematic quality. Return ONLY JSON {"score":0-100,"verdict":"pass|fix","notes":["short Arabic note per problem"]}. Slides: ${JSON.stringify(slides.map(s=>({headline:s.headline,narration:s.narration,light:s.light})))}` }];
          const firstImg = slides.find((s) => String(s.img || "").startsWith("data:image"));
          if (firstImg) parts.push({ inlineData: { mimeType: "image/jpeg", data: firstImg.img.split(",")[1] } });
          const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
            method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } }),
            signal: AbortSignal.timeout(15000),
          });
          if (r.ok) { const j = await r.json(); aiVerdict = JSON.parse((j?.candidates?.[0]?.content?.parts?.[0]?.text || "{}").replace(/```json|```/g, "").trim()); }
        } catch (_) {}
      }
      return json({ ok: true, engine: aiVerdict ? "Gemini cloud reviewer" : "local rules reviewer", issues, aiVerdict, pass: issues.length === 0 && (!aiVerdict || aiVerdict.verdict !== "fix") });
    }

    // 6) POST /api/proxy-fetch — CORS-safe Remote ZIP / Watermark Image Fetcher
    if (url.pathname === "/api/proxy-fetch" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const target = String(body.url || "").trim();
      if (!/^https:\/\//i.test(target)) return json({ ok: false, error: "Only https:// URLs allowed" }, 400);
      const r = await fetch(target);
      if (!r.ok) return json({ ok: false, error: `Upstream HTTP ${r.status}` }, 502);
      return new Response(r.body, {
        status: 200,
        headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream", ...CORS },
      });
    }

    return json({ ok: true, service: "KEMET Cinema AI Free Worker v5.6", endpoints: ["/api/quota", "/api/plan", "/api/image", "/api/tts", "/api/video", "/api/proxy-fetch"] });
  },
};
