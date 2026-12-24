/* نقطة الصوت البشري الطبيعي (Neural TTS) لمنصة «حصتك مع حمزة»
 * تعمل على Cloudflare Pages Functions بدون مفاتيح خارجية عبر Microsoft Edge Neural Voices (Sec-MS-GEC v2)
 * الصوت الافتراضي للعربية: ar-EG-ShakirNeural (صوت مصري بشري طبيعي واضح للمعلم)
 * مع كاش فوري على Cloudflare Edge لتشغيل فائق السرعة وتوفير الموارد.
 */

const READALOUD_BASE = "speech.platform.bing.com/consumer/speech/synthesize/readaloud";
const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const SYNTHESIS_URL = `https://${READALOUD_BASE}/edge/v1`;
const CHROMIUM_FULL_VERSION = "143.0.3650.75";
const CHROMIUM_MAJOR_VERSION = "143";
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;

const VOICE_MAP = {
  ar: "ar-EG-ShakirNeural",
  "ar-eg": "ar-EG-ShakirNeural",
  "ar-eg-m": "ar-EG-ShakirNeural",
  "ar-eg-f": "ar-EG-SalmaNeural",
  "ar-sa": "ar-SA-HamedNeural",
  en: "en-US-AvaMultilingualNeural",
  "en-us": "en-US-AvaMultilingualNeural",
  "en-f": "en-US-AvaMultilingualNeural",
  "en-m": "en-US-AndrewMultilingualNeural",
  "en-gb": "en-GB-SoniaNeural",
  "en-gb-m": "en-GB-RyanNeural",
  de: "de-DE-KatjaNeural",
  "de-f": "de-DE-KatjaNeural",
  "de-m": "de-DE-ConradNeural",
  fr: "fr-FR-DeniseNeural",
  "fr-f": "fr-FR-DeniseNeural",
  "fr-m": "fr-FR-HenriNeural",
  es: "es-ES-ElviraNeural",
  "es-f": "es-ES-ElviraNeural",
  "es-m": "es-ES-AlvaroNeural",
  it: "it-IT-ElsaNeural",
  "it-f": "it-IT-ElsaNeural",
  "it-m": "it-IT-DiegoNeural",
  tr: "tr-TR-AhmetNeural",
  "tr-m": "tr-TR-AhmetNeural",
  "tr-f": "tr-TR-EmelNeural",
  zh: "zh-CN-XiaoxiaoNeural",
  "zh-f": "zh-CN-XiaoxiaoNeural",
  "zh-m": "zh-CN-YunxiNeural",
  ja: "ja-JP-NanamiNeural",
  "ja-f": "ja-JP-NanamiNeural",
  "ja-m": "ja-JP-KeitaNeural",
  ur: "ur-PK-AsadNeural",
  id: "id-ID-ArdiNeural",
};

const UPGRADE_HEADERS = {
  "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
  "Accept-Language": "ar-EG,ar;q=0.9,en-US;q=0.8",
  "Accept-Encoding": "gzip, deflate, br, zstd",
  Pragma: "no-cache",
  "Cache-Control": "no-cache",
  "Sec-WebSocket-Version": "13",
  Upgrade: "websocket",
};

/* ---------- Sec-MS-GEC v2 (متوافق مع بروتوكول Microsoft Edge Read-Aloud 2026) ---------- */
const WIN_EPOCH_SECONDS = 11644473600;
const TOKEN_WINDOW_SECONDS = 300;

const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];
const SHA256_PREFIX_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a,
  0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
];
const SHA256_PREFIX_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba,
  0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6,
  0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33,
  0xd258b060, 0x72766564,
];
const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA256_ROUND_14_ADJUSTMENT = 0xc9dc06a7;
const SHA256_PREFIX_BLOCK_CONSTANTS = SHA256_ROUND_CONSTANTS.map((c, i) =>
  i === 14 ? SHA256_ROUND_14_ADJUSTMENT : c
);
const SHA256_SIGMA0_ADJUSTMENT = 0x059c0b80;
const SHA256_SIGMA1_ADJUSTMENT = 0x000b92c0;

const CS64_COEFFICIENTS = [
  [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf], [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb], [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167],
];
const CS64_FACTOR = 0x82893933;
const CS64_ADJUSTMENT0 = 0xf2f90b1a;
const CS64_ADJUSTMENT1 = 0x0b1a0000;

function rotr(v, bits) { return ((v >>> bits) | (v << (32 - bits))) >>> 0; }
function rol16(v) { return ((v << 16) | (v >>> 16)) >>> 0; }
function sigma0(v) { return (rotr(v, 7) ^ rotr(v, 18) ^ (v >>> 3)) >>> 0; }
function sigma1(v) { return (rotr(v, 17) ^ rotr(v, 19) ^ (v >>> 10)) >>> 0; }

function expandSchedule(words, firstWord = 16) {
  for (let i = firstWord; i < 64; i += 1) {
    words[i] = (sigma1(words[i - 2]) + words[i - 7] + sigma0(words[i - 15]) + words[i - 16]) >>> 0;
  }
}

function compress(state, words, firstRound = 0) {
  const constants = firstRound === 14 ? SHA256_PREFIX_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = firstRound; i < 64; i += 1) {
    const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (g ^ (e & (f ^ g))) + constants[i] + words[i]) >>> 0;
    const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) | (c & (a | b)))) >>> 0;
    h = g; g = f; f = e; e = (d + t1) >>> 0;
    d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}

function prefixBlockState(payload) {
  const words = new Array(14).fill(0);
  words.push((payload[0] << 16) | (payload[1] << 8) | payload[2]);
  words.push(((payload[3] << 24) | (payload[4] << 16) | (payload[5] << 8) | payload[6]) >>> 0);
  for (let i = 16; i < 30; i += 1) {
    let v = SHA256_PREFIX_SCHEDULE[i - 16] +
      (i === 16 ? (sigma1(words[14]) ^ SHA256_SIGMA1_ADJUSTMENT) >>> 0 : sigma1(words[i - 2]));
    if (i >= 21) v += words[i - 7];
    if (i === 29) v += (sigma0(words[14]) ^ SHA256_SIGMA0_ADJUSTMENT) >>> 0;
    words.push(v >>> 0);
  }
  words.push((sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + SHA256_ROUND_14_ADJUSTMENT - SHA256_ROUND_CONSTANTS[14]) >>> 0);
  expandSchedule(words, 31);
  const working = compress(SHA256_PREFIX_STATE, words, 14);
  return SHA256_INITIAL.map((v, idx) => (v + working[idx]) >>> 0);
}

function sha256Digest(payload) {
  const msgLen = 57 + payload.length;
  const zeroPad = (((55 - msgLen) % 64) + 64) % 64;
  const tail = new Uint8Array(payload.length - 7 + 1 + zeroPad + 8);
  tail.set(payload.subarray(7));
  tail[payload.length - 7] = 0x80;
  const tv = new DataView(tail.buffer);
  const bitLen = msgLen * 8;
  tv.setUint32(tail.length - 8, Math.floor(bitLen / 2 ** 32));
  tv.setUint32(tail.length - 4, bitLen >>> 0);

  let state = prefixBlockState(payload);
  for (let off = 0; off < tail.length; off += 64) {
    const words = [];
    for (let i = 0; i < 16; i += 1) words.push(tv.getUint32(off + i * 4));
    expandSchedule(words);
    const working = compress(state, words);
    state = state.map((v, idx) => (v + working[idx]) >>> 0);
  }
  const digest = new Uint8Array(32);
  const dv = new DataView(digest.buffer);
  state.forEach((v, idx) => dv.setUint32(idx * 4, v));
  return digest;
}

function cs64Words(payload) {
  const byteLen = Math.ceil((payload.length + 1) / 8) * 8;
  const bytes = new Uint8Array(byteLen);
  bytes.set(payload, 1);
  const view = new DataView(bytes.buffer);
  const words = [];
  for (let off = 0; off < byteLen; off += 4) words.push(view.getUint32(off, true));
  return words;
}

function cs64Digest(payload, digest) {
  const dv = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
  const keyA = (dv.getUint32(0, true) | 1) >>> 0;
  const keyB = (dv.getUint32(4, true) | 1) >>> 0;
  const factors = [Math.imul(keyA, CS64_FACTOR) >>> 0, Math.imul(keyB, CS64_FACTOR) >>> 0];
  const terms = CS64_COEFFICIENTS.map(([c], i) => Math.imul(c, factors[i % 2]) >>> 0);
  const offsets = CS64_COEFFICIENTS.map(([, o]) => o);

  cs64Words(payload).forEach((word, i) => {
    const even = i % 2 === 0;
    let term = Math.imul(word, even ? keyA : keyB);
    let offset = Math.imul(rol16(word), even ? 0xef0569fb : 0xc31713db);
    if (i === 0) {
      term += Math.imul(CS64_ADJUSTMENT0, factors[0]);
      offset += CS64_ADJUSTMENT1;
    }
    terms.push(term >>> 0);
    offsets.push(offset >>> 0);
  });

  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let q = Math.imul(rol16((offsets[i] + x) >>> 0), 0x76f50f34) >>> 0;
    swapAcc = (swapAcc + Math.imul(rol16(q), 0xc3efea97) + q) >>> 0;
    q = Math.imul(rol16((offsets[i + 1] + y) >>> 0), 0x1881ce3c) >>> 0;
    swapLast = (Math.imul(rol16(q), 0x35bd1ec9) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;

    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(rol16(state), 0xcf98b111) >>> 0;
    state = Math.imul(rol16(state), 0x87085b9f) >>> 0;
    state = Math.imul(rol16(state), 0x12ceb96d) >>> 0;
    state = Math.imul(rol16(state), 0x257e1d83) >>> 0;
    acc = (acc + state) >>> 0;

    let t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
    t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
    t = Math.imul(rol16(t), 0x7c932b89) >>> 0;
    state = Math.imul(rol16(t), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

function toHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function generateSecMsGec(unixSeconds = Date.now() / 1000) {
  let ticks = unixSeconds + WIN_EPOCH_SECONDS;
  ticks -= ticks % TOKEN_WINDOW_SECONDS;
  ticks *= 1e7;
  const payload = `${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`;
  const bytes = new TextEncoder().encode(payload);
  const digest = sha256Digest(bytes);
  const checksum = new Uint8Array(8);
  const cv = new DataView(checksum.buffer);
  cs64Digest(bytes, digest).forEach((w, i) => cv.setUint32(i * 4, w, true));
  return `${toHex(checksum)}-${toHex(digest)}`;
}

/* ---------- تنسيق النص واختيار الصوت البشري المناسب ---------- */
function escapeXml(text) {
  return String(text || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function normalizeVoiceName(voice) {
  const trimmed = String(voice || "").trim();
  const shortMatch = /^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/.exec(trimmed);
  if (!shortMatch) return trimmed;
  const [, lang, region, name] = shortMatch;
  return `Microsoft Server Speech Text to Speech Voice (${lang}-${region}, ${name})`;
}

function pickVoice(text, lang, explicitVoice) {
  if (explicitVoice && /^[a-z]{2,}-[A-Z]{2,}-[A-Za-z0-9]+Neural$/.test(explicitVoice)) {
    return explicitVoice;
  }
  const l = String(lang || "").toLowerCase();
  if (VOICE_MAP[l]) return VOICE_MAP[l];
  if (l.startsWith("en")) return VOICE_MAP.en;
  if (l.startsWith("de")) return VOICE_MAP.de;
  if (l.startsWith("fr")) return VOICE_MAP.fr;
  if (l.startsWith("es")) return VOICE_MAP.es;
  if (l.startsWith("it")) return VOICE_MAP.it;
  if (l.startsWith("tr")) return VOICE_MAP.tr;
  if (l.startsWith("zh")) return VOICE_MAP.zh;
  if (l.startsWith("ja")) return VOICE_MAP.ja;
  if (l.startsWith("ur")) return VOICE_MAP.ur;
  if (l.startsWith("id")) return VOICE_MAP.id;
  /* كشف تلقائي لو النص إنجليزي بالكامل بدون حروف عربية */
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasLatin = /[A-Za-z]{3,}/.test(text);
  if (!hasArabic && hasLatin) return VOICE_MAP.en;
  return VOICE_MAP.ar;
}

function rateToProsody(rateNum) {
  const r = Number(rateNum);
  if (!Number.isFinite(r) || r <= 0) return "+0%";
  const pct = Math.max(-35, Math.min(40, Math.round((r - 1) * 100)));
  return (pct >= 0 ? "+" : "") + pct + "%";
}

function makeHexId() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return toHex(b);
}

function tsNow() {
  return new Date().toISOString().replace(/[-:.]/g, "").slice(0, -1);
}

function parseHeaders(str) {
  const sep = str.indexOf("\r\n\r\n");
  const head = sep >= 0 ? str.slice(0, sep) : str;
  const out = {};
  for (const line of head.split("\r\n")) {
    const i = line.indexOf(":");
    if (i > 0) out[line.slice(0, i)] = line.slice(i + 1).trim();
  }
  return out;
}

function parseBinaryFrame(bytes) {
  if (bytes.length < 2) return { headers: {}, body: new Uint8Array(0) };
  const hLen = (bytes[0] << 8) | bytes[1];
  if (bytes.length < 2 + hLen) return { headers: {}, body: new Uint8Array(0) };
  const hTxt = new TextDecoder().decode(bytes.subarray(2, 2 + hLen));
  return { headers: parseHeaders(hTxt), body: bytes.subarray(2 + hLen) };
}

async function synthesizeEdgeNeural(text, voiceShort, rateStr) {
  const secMsGec = generateSecMsGec();
  const connId = makeHexId();
  const wsUrl = new URL(SYNTHESIS_URL);
  wsUrl.searchParams.set("TrustedClientToken", TRUSTED_CLIENT_TOKEN);
  wsUrl.searchParams.set("Sec-MS-GEC", secMsGec);
  wsUrl.searchParams.set("Sec-MS-GEC-Version", SEC_MS_GEC_VERSION);
  wsUrl.searchParams.set("ConnectionId", connId);

  const resp = await fetch(wsUrl.toString(), {
    headers: {
      ...UPGRADE_HEADERS,
      Cookie: `muid=${makeHexId()};`,
    },
  });

  if (resp.status !== 101 || !resp.webSocket) {
    throw new Error(`Edge TTS WS upgrade failed: HTTP ${resp.status}`);
  }

  const ws = resp.webSocket;
  ws.accept();

  const reqId = makeHexId();
  const fullVoice = normalizeVoiceName(voiceShort);
  const langAttr = voiceShort.split("-").slice(0, 2).join("-") || "ar-EG";

  const cfgMsg =
    `X-Timestamp:${tsNow()}\r\n` +
    "Content-Type:application/json; charset=utf-8\r\n" +
    "Path:speech.config\r\n\r\n" +
    '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n';

  const ssml =
    `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${langAttr}'>` +
    `<voice name='${fullVoice}'><prosody pitch='+0Hz' rate='${rateStr}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;

  const ssmlMsg =
    `X-RequestId:${reqId}\r\n` +
    "Content-Type:application/ssml+xml\r\n" +
    `X-Timestamp:${tsNow()}Z\r\n` +
    "Path:ssml\r\n\r\n" +
    ssml;

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch {}
      reject(new Error("Edge TTS timeout"));
    }, 15000);

    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) {
        reject(err);
        return;
      }
      if (!totalBytes) {
        reject(new Error("Empty audio received"));
        return;
      }
      const out = new Uint8Array(totalBytes);
      let off = 0;
      for (const c of chunks) {
        out.set(c, off);
        off += c.length;
      }
      resolve(out);
    };

    ws.addEventListener("message", (evt) => {
      if (settled) return;
      const d = evt.data;
      if (typeof d === "string") {
        const h = parseHeaders(d);
        if (h.Path === "turn.end") {
          try { ws.close(); } catch {}
          finish(null);
        }
        return;
      }
      const handleBuf = (buf) => {
        const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
        const { headers, body } = parseBinaryFrame(bytes);
        if (headers.Path === "audio" && body.length > 0) {
          chunks.push(body);
          totalBytes += body.length;
        }
      };
      if (d instanceof ArrayBuffer || d instanceof Uint8Array) {
        handleBuf(d);
      } else if (typeof Blob !== "undefined" && d instanceof Blob) {
        d.arrayBuffer().then(handleBuf).catch((e) => finish(e));
      }
    });

    ws.addEventListener("close", () => finish(totalBytes ? null : new Error("WS closed before audio")));
    ws.addEventListener("error", () => finish(new Error("WS error")));

    ws.send(cfgMsg);
    ws.send(ssmlMsg);
  });
}

async function handleRequest(context) {
  const req = context.request;
  const url = new URL(req.url);

  let text = "";
  let lang = "";
  let voice = "";
  let rate = 1;

  if (req.method === "GET") {
    text = (url.searchParams.get("t") || url.searchParams.get("text") || "").trim();
    lang = (url.searchParams.get("l") || url.searchParams.get("lang") || "").trim();
    voice = (url.searchParams.get("v") || url.searchParams.get("voice") || "").trim();
    rate = parseFloat(url.searchParams.get("r") || url.searchParams.get("rate") || "1") || 1;
  } else if (req.method === "POST") {
    try {
      const body = await req.json();
      text = String(body.text || body.t || "").trim();
      lang = String(body.lang || body.l || "").trim();
      voice = String(body.voice || body.v || "").trim();
      rate = parseFloat(body.rate || body.r || "1") || 1;
    } catch {
      return new Response(JSON.stringify({ ok: false, error: "bad_json" }), {
        status: 400,
        headers: { "content-type": "application/json; charset=utf-8" },
      });
    }
  } else {
    return new Response("Method Not Allowed", { status: 405 });
  }

  /* تنظيف رموز الماركداون والأيقونات غير المنطوقة */
  text = text
    .replace(/[*_`#~|]+/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);

  if (!text) {
    return new Response(JSON.stringify({ ok: false, error: "empty_text" }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const chosenVoice = pickVoice(text, lang, voice);
  const rateStr = rateToProsody(rate);

  /* الكاش على Cloudflare Edge لتسريع إعادة الاستماع للدرس/الكارت */
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const cacheUrl = new URL(url.origin + "/api/tts");
  cacheUrl.searchParams.set("v", chosenVoice);
  cacheUrl.searchParams.set("r", rateStr);
  cacheUrl.searchParams.set("t", text);
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  try {
    const mp3 = await synthesizeEdgeNeural(text, chosenVoice, rateStr);
    const audioRes = new Response(mp3, {
      status: 200,
      headers: {
        "content-type": "audio/mpeg",
        "cache-control": "public, max-age=2592000, immutable",
        "x-tts-voice": chosenVoice,
        "access-control-allow-origin": "*",
      },
    });
    if (cache && context.waitUntil) {
      context.waitUntil(cache.put(cacheKey, audioRes.clone()));
    }
    return audioRes;
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: "tts_upstream_error", detail: String(err && err.message || err) }),
      {
        status: 502,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }
    );
  }
}

export async function onRequestGet(context) { return handleRequest(context); }
export async function onRequestPost(context) { return handleRequest(context); }
export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
    },
  });
}
