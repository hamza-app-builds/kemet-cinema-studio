/* =========================================================================
 * 📦 محرك حزم البرومبت المضغوطة (.ZIP) — أوفلاين وأونلاين بدون أي مكتبات خارجية!
 *    js/cinema-zip.js (KEMET Cinema AI v5.0 ULTIMATE STUDIO)
 * - Pure-JS ZIP Reader (supports STORE + DEFLATE via native DecompressionStream)
 * - Import from local Device File OR Direct URL (auto-fallback via Cloudflare Worker proxy)
 * - Auto-extracts prompt.json / script.txt + images/ + locations/ + cast/ + watermark.png
 * - Auto-builds a ready-to-download template .ZIP right inside the browser!
 * ========================================================================= */
(function () {
  "use strict";

  async function inflateRaw(uint8) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("المتصفح لا يدعم فك ضغط DEFLATE — استخدم ملف ZIP غير مضغوط أو متصفح أحدث.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(uint8);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  function readUint16(dv, o) { return dv.getUint16(o, true); }
  function readUint32(dv, o) { return dv.getUint32(o, true); }

  async function unzipBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    const dec = new TextDecoder("utf-8");

    // Locate End of Central Directory (EOCD: 0x06054b50)
    let eocdOffset = -1;
    const minStart = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minStart; i--) {
      if (readUint32(dv, i) === 0x06054b50) { eocdOffset = i; break; }
    }
    if (eocdOffset < 0) throw new Error("الملف ليس ملف ZIP صالحًا.");

    const totalEntries = readUint16(dv, eocdOffset + 10);
    const cdOffset = readUint32(dv, eocdOffset + 16);

    const files = [];
    let ptr = cdOffset;
    for (let i = 0; i < totalEntries; i++) {
      if (ptr + 46 > bytes.length || readUint32(dv, ptr) !== 0x02014b50) break;
      const method = readUint16(dv, ptr + 10);
      const compSize = readUint32(dv, ptr + 20);
      const nameLen = readUint16(dv, ptr + 28);
      const extraLen = readUint16(dv, ptr + 30);
      const commentLen = readUint16(dv, ptr + 32);
      const localOff = readUint32(dv, ptr + 42);
      const name = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith("/") || name.includes("__MACOSX/") || name.startsWith(".")) continue;

      if (localOff + 30 > bytes.length || readUint32(dv, localOff) !== 0x04034b50) continue;
      const lNameLen = readUint16(dv, localOff + 26);
      const lExtraLen = readUint16(dv, localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

      let content = null;
      if (method === 0) content = rawSlice;
      else if (method === 8) content = await inflateRaw(rawSlice);
      else continue;

      files.push({ name, bytes: content });
    }
    return files;
  }

  function bytesToDataUrl(u8, mime) {
    return new Promise((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ""));
      fr.readAsDataURL(new Blob([u8], { type: mime }));
    });
  }

  function guessImageMime(name) {
    const low = name.toLowerCase();
    if (low.endsWith(".png")) return "image/png";
    if (low.endsWith(".webp")) return "image/webp";
    if (low.endsWith(".gif")) return "image/gif";
    if (low.endsWith(".jpg") || low.endsWith(".jpeg")) return "image/jpeg";
    return "";
  }

  async function parsePromptZipBuffer(arrayBuffer) {
    const entries = await unzipBuffer(arrayBuffer);
    const dec = new TextDecoder("utf-8");

    let jsonPlan = null;
    let rawScript = "";
    let watermarkDataUrl = "";
    const slideImages = [];
    const locationImages = [];
    const castImages = [];

    entries.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    for (const f of entries) {
      const low = f.name.toLowerCase();
      if (low.endsWith(".json")) {
        try {
          const parsed = JSON.parse(dec.decode(f.bytes));
          // prompt.json is the authoritative plan; other JSON files never override it.
          if (parsed && typeof parsed === "object" && (!jsonPlan || low.endsWith("prompt.json"))) jsonPlan = parsed;
        } catch (_) {}
        continue;
      }
      // Only script.txt is the spoken script. Production-plan .md/.txt documents
      // are documentation for humans and must never be read as narration.
      if (low.endsWith("script.txt")) {
        const txt = dec.decode(f.bytes).trim();
        if (txt) rawScript = txt;
        continue;
      }
      const mime = guessImageMime(low);
      if (mime) {
        const dataUrl = await bytesToDataUrl(f.bytes, mime);
        const base = f.name.split("/").pop().replace(/\.[^.]+$/, "");
        if (/watermark|logo|brand/i.test(low)) {
          watermarkDataUrl = dataUrl;
        } else if (/(^|\/)(loc|location|locations|bg|set)\//i.test(low)) {
          locationImages.push({ name: base, src: dataUrl });
        } else if (/(^|\/)(cast|char|characters|actors)\//i.test(low)) {
          castImages.push({ name: base, src: dataUrl });
        } else {
          slideImages.push({ name: base, src: dataUrl });
        }
      }
    }

    const allImages = [...slideImages, ...locationImages, ...castImages];
    return {
      ok: true,
      totalFiles: entries.length,
      jsonPlan,
      rawScript,
      watermarkDataUrl,
      slideImages: allImages,
      locationImages,
      castImages,
    };
  }

  async function fetchZipFromUrl(url) {
    const clean = String(url || "").trim();
    if (!/^https?:\/\//i.test(clean)) throw new Error("أدخل رابطًا مباشرًا يبدأ بـ https://");

    // 1. Try direct fetch first (works on GitHub raw, R2, S3, CORS-enabled hosts)
    try {
      const r = await fetch(clean);
      if (r.ok) {
        const ab = await r.arrayBuffer();
        return await parsePromptZipBuffer(ab);
      }
    } catch (_) {}

    // 2. Auto-route through user's Cloudflare Worker proxy if configured!
    const workerUrl = (window.KEMET_ACCOUNTS?.getProviderValue?.("worker") || "").replace(/\/$/, "");
    if (workerUrl) {
      const r = await fetch(`${workerUrl}/api/proxy-fetch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: clean }),
      });
      if (r.ok) {
        const ab = await r.arrayBuffer();
        return await parsePromptZipBuffer(ab);
      }
    }

    throw new Error("الموقع المضيف للرابط يمنع التحميل المباشر (CORS) — حمّل الملف على جهازك وارفعه من «📦 رفع ZIP من الجهاز» أو اربط رابط Cloudflare Worker في تبويب حساباتي!");
  }

  /* ---------- Pure-JS Uncompressed ZIP Builder (for Template Pack Export!) ---------- */
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      c ^= bytes[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function createZipBlob(fileMap) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, content] of Object.entries(fileMap)) {
      const nameBytes = enc.encode(name);
      const dataBytes = content instanceof Uint8Array ? content : enc.encode(String(content));
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true);
      ldv.setUint16(8, 0, true);
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, dataBytes.length, true);
      ldv.setUint32(22, dataBytes.length, true);
      ldv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(10, 0, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, dataBytes.length, true);
      cdv.setUint32(24, dataBytes.length, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + dataBytes.length;
    }

    const cdSize = centralParts.reduce((a, b) => a + b.length, 0);
    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, centralParts.length, true);
    edv.setUint16(10, centralParts.length, true);
    edv.setUint32(12, cdSize, true);
    edv.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
  }

  function downloadTemplateZip() {
    const samplePlan = {
      title: "حكاية النيل والذهب — برومو وثائقي مصري",
      mode: "documentary",
      narratorId: "N_M01",
      fontFamily: "Cairo",
      textAnim: "karaoke",
      musicMood: "saidi_oud",
      slides: [
        { headline: "أسرار النيل الخالدة", narration: "من آلاف السنين، على ضفاف النيل، اتولدت أعظم حضارة عرفتها البشرية!", emotion: "dramatic", camera: "zoom_in", vfx: "dust_motes", sfx: "dramatic_boom" },
        { headline: "الغموض الليلي في شوارع القاهرة", narration: "ومع أول نسمة ليل، تبدأ حكايات القاهرة القديمة اللي ما بتخلصش أبدًا!", emotion: "mystery", camera: "pan_left", vfx: "lens_flare", sfx: "heartbeat" },
        { headline: "المواجهة والحقيقة", narration: "لكن المرة دي، السر اللي استخبى سنين طويلة أخيرًا هيطلع للنور!", emotion: "excited", camera: "pulse", vfx: "fire_sparks", sfx: "thunder_clap" },
      ],
    };
    const blob = createZipBlob({
      "prompt.json": JSON.stringify(samplePlan, null, 2),
      "script.txt": samplePlan.slides.map((s) => `${s.headline} | ${s.narration}`).join("\n"),
      "README.txt": "ضع صور المشاهد (01.jpg, 02.jpg...) هنا أو داخل مجلد images/، ولوجو القناه باسم watermark.png، ثم اضغط ملف الـ ZIP وارفعه في استوديو كميت سينما AI!",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kemet-prompt-pack-template.zip";
    a.click();
  }

  window.KEMET_ZIP = {
    parsePromptZipBuffer,
    fetchZipFromUrl,
    createZipBlob,
    downloadTemplateZip,
  };
})();
