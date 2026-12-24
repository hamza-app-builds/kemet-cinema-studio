/* Cloudflare Pages Function: POST /api/cinema-image
 * «كميت — KEMET Cinema AI» Built-in Photorealistic Character & Wardrobe-Swap Image Generator!
 * Runs DIRECTLY on Cloudflare Workers AI Free Serverless GPUs (10,000 Neurons/day FREE!):
 *   1. Reference-Conditioned Face Lock & Wardrobe Change -> @cf/black-forest-labs/flux-2-dev (multipart input_image_0!)
 *   2. Fast Photorealistic Character Portraits & Scene Frames -> @cf/black-forest-labs/flux-1-schnell
 *   3. Fallback -> @cf/stabilityai/stable-diffusion-xl-base-1.0
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CORS },
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

function dataUriToBlob(dataUri) {
  const m = String(dataUri || "").match(/^data:([^;]+);base64,(.+)$/);
  const mime = m ? m[1] : "image/jpeg";
  const b64 = m ? m[2] : String(dataUri || "");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function bytesToBase64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function normalizeImageOutput(res) {
  if (!res) return null;
  if (typeof res === "object" && typeof res.image === "string" && res.image.length > 100) {
    return res.image.startsWith("data:") ? res.image : `data:image/jpeg;base64,${res.image}`;
  }
  if (res instanceof ReadableStream) {
    const buf = new Uint8Array(await new Response(res).arrayBuffer());
    if (buf.length > 200) return `data:image/png;base64,${bytesToBase64(buf)}`;
  }
  if (res instanceof Uint8Array && res.length > 200) {
    return `data:image/png;base64,${bytesToBase64(res)}`;
  }
  if (res instanceof ArrayBuffer && res.byteLength > 200) {
    return `data:image/png;base64,${bytesToBase64(new Uint8Array(res))}`;
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const prompt = String(body.prompt || "").trim().slice(0, 1400);
    const referenceImage = String(body.referenceImage || "");
    const width = Math.min(1024, Math.max(512, Number(body.width || 768)));
    const height = Math.min(1024, Math.max(512, Number(body.height || 768)));
    const seed = Number(body.seed || Math.floor(Math.random() * 999999));

    if (!prompt) return jsonRes({ ok: false, error: "اكتب وصف الصورة المطلوبة." }, 400);
    if (!env || !env.AI) return jsonRes({ ok: false, fallback: true, error: "AI binding unavailable" }, 200);

    // 1. If a locked Character Reference Photo is supplied -> Use FLUX.2 [dev] multipart for Face Lock + Wardrobe Change!
    if (referenceImage && referenceImage.startsWith("data:image/")) {
      try {
        const form = new FormData();
        form.append("prompt", prompt);
        form.append("input_image_0", dataUriToBlob(referenceImage), "actor_ref.jpg");
        form.append("width", String(width));
        form.append("height", String(height));
        form.append("steps", "18");
        form.append("seed", String(seed));

        const formResp = new Response(form);
        const res = await env.AI.run("@cf/black-forest-labs/flux-2-dev", {
          multipart: {
            body: formResp.body,
            contentType: formResp.headers.get("content-type"),
          },
        });
        const imgUri = await normalizeImageOutput(res);
        if (imgUri) {
          return jsonRes({ ok: true, model: "@cf/black-forest-labs/flux-2-dev", mode: "face_locked_wardrobe", image: imgUri });
        }
      } catch (_) {}
    }

    // 2. Fast Photorealistic Cinema Generation -> FLUX.1 Schnell
    try {
      const res = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
        prompt,
        num_steps: 6,
        seed,
      });
      const imgUri = await normalizeImageOutput(res);
      if (imgUri) {
        return jsonRes({ ok: true, model: "@cf/black-forest-labs/flux-1-schnell", mode: "portrait_or_scene", image: imgUri });
      }
    } catch (_) {}

    // 3. Fallback -> SDXL
    try {
      const res = await env.AI.run("@cf/stabilityai/stable-diffusion-xl-base-1.0", {
        prompt,
        num_steps: 18,
      });
      const imgUri = await normalizeImageOutput(res);
      if (imgUri) {
        return jsonRes({ ok: true, model: "@cf/stabilityai/stable-diffusion-xl-base-1.0", mode: "sdxl", image: imgUri });
      }
    } catch (_) {}

    return jsonRes({ ok: false, fallback: true, error: "Image model fallback" }, 200);
  } catch (err) {
    return jsonRes({ ok: false, fallback: true, error: String(err?.message || err) }, 200);
  }
}
