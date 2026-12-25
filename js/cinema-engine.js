/* =========================================================================
 * 🎥 محرك الإخراج والعرض السينمائي v2.0 PRO — js/cinema-engine.js
 * - 2.5D Motion Cinema Canvas Engine (100% OFFLINE & ONLINE on 4GB Tablet & 16GB Oppo!)
 * - 8 Real Cinema Framings: Close-Up · Two-Shot · OTS · Split-Phone · Establishing Wide · Dutch Angle · POV · Flashback
 * - 6 Dynamic Lighting Overlays: Police Strobe · Fire Flicker · Lightning · Golden Sunset · Neon Pulse
 * - 3 VFX Control Modes: Manual · Auto-AI (live dialogue analysis) · Pre-Prompt
 * - Locked Filming Location Compositor + Per-Scene Wardrobe & Accessory Photos
 * - Auto 30s Cinema Promo/Trailer Maker (Narrator M16 + Fast Cuts + Direct Video Export)
 * - Official Ramadan Series HD Poster Renderer (16:9 & 9:16 PNG Download)
 * ========================================================================= */
(function () {
  "use strict";

  let rafId = null;
  let playing = false;
  let imgCache = new Map();
  let particles = [];

  function loadImageCached(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
    return new Promise((resolve) => {
      const im = new Image();
      if (/^https?:\/\//i.test(src)) im.crossOrigin = "anonymous";
      im.onload = () => { imgCache.set(src, im); resolve(im); };
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  function initParticles(w, h) {
    particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 1.5 + Math.random() * 5.5,
      r: 1 + Math.random() * 3.5,
      a: 0.25 + Math.random() * 0.65,
    }));
  }

  function drawCover(ctx, img, x, y, w, h, zoom = 1.0, panX = 0, panY = 0, alignY = 0.22) {
    if (!img || !img.width || !img.height) return;
    const ir = img.width / img.height;
    const tr = w / h;
    let dw, dh;
    if (ir > tr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    const dx = x + (w - dw) / 2 + panX;
    const dy = y + (h - dh) * alignY + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawActorPlaceholder(ctx, ch, x, y, w, h, energy, locImg) {
    if (locImg) {
      ctx.save();
      ctx.filter = "blur(4px) brightness(0.62)";
      drawCover(ctx, locImg, x, y, w, h, 1.06, 0, 0);
      ctx.restore();
    } else {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "#1E2952");
      grad.addColorStop(1, ch?.gender === "female" ? "#7C2D12" : "#0F766E");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }

    const cx = x + w / 2;
    const cy = y + h * 0.42;
    const rad = Math.min(w, h) * 0.16;
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    // Animated speaking mouth synced to live voice amplitude!
    ctx.fillStyle = "#7C2D12";
    const mh = Math.max(3, rad * 0.12 + energy * rad * 0.34);
    ctx.beginPath();
    ctx.ellipse(cx, cy + rad * 0.38, rad * 0.28, mh, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + rad * 1.9, rad * 1.55, rad * 1.05, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(h * 0.044)}px Cairo, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(ch?.name || "ممثل كميت", cx, y + h * 0.77);
    ctx.fillStyle = "#FBBF24";
    ctx.font = `700 ${Math.round(h * 0.030)}px Cairo, sans-serif`;
    ctx.fillText(ch?.role || "", cx, y + h * 0.83);
  }

  function drawDynamicLight(ctx, lightId, w, h, tick) {
    if (!lightId || lightId === "none") return;
    ctx.save();
    if (lightId === "police_strobe") {
      const phase = Math.floor(tick / 9) % 2;
      const g = ctx.createRadialGradient(
        phase === 0 ? w * 0.15 : w * 0.85,
        h * 0.25,
        10,
        phase === 0 ? w * 0.15 : w * 0.85,
        h * 0.25,
        w * 0.65
      );
      g.addColorStop(0, phase === 0 ? "rgba(239, 68, 68, 0.42)" : "rgba(59, 130, 246, 0.45)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (lightId === "fire_flicker") {
      const inten = 0.16 + 0.14 * Math.abs(Math.sin(tick * 0.27) * Math.cos(tick * 0.13));
      const g = ctx.createRadialGradient(w * 0.5, h * 0.85, 20, w * 0.5, h * 0.7, w * 0.75);
      g.addColorStop(0, `rgba(249, 115, 22, ${inten})`);
      g.addColorStop(0.55, `rgba(234, 88, 12, ${inten * 0.45})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (lightId === "lightning_flash") {
      if (Math.sin(tick * 0.17) > 0.94) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.48)";
        ctx.fillRect(0, 0, w, h);
      }
    } else if (lightId === "golden_sunset") {
      const gx = w * (0.75 + 0.08 * Math.sin(tick * 0.02));
      const g = ctx.createLinearGradient(0, 0, gx, h);
      g.addColorStop(0, "rgba(245, 158, 11, 0.22)");
      g.addColorStop(0.5, "rgba(251, 146, 60, 0.08)");
      g.addColorStop(1, "rgba(15, 23, 42, 0.12)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (lightId === "neon_pulse") {
      const p = 0.12 + 0.09 * Math.sin(tick * 0.09);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `rgba(236, 72, 153, ${p})`);
      g.addColorStop(0.5, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(6, 182, 212, ${p + 0.04})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawVfx(ctx, vfxId, w, h, tick) {
    if (!vfxId || vfxId === "none") return;
    ctx.save();
    if (vfxId === "rain" || vfxId === "storm_lightning") {
      ctx.strokeStyle = "rgba(191, 219, 254, 0.55)";
      ctx.lineWidth = 1.5;
      particles.forEach((p) => {
        p.y += p.vy * 3.2;
        p.x -= 1.6;
        if (p.y > h) { p.y = -10; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + 18);
        ctx.stroke();
      });
      if (vfxId === "storm_lightning" && Math.sin(tick * 0.13) > 0.96) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
        ctx.fillRect(0, 0, w, h);
      }
    } else if (vfxId === "fire_sparks") {
      particles.forEach((p) => {
        p.y -= p.vy * 0.9;
        p.x += Math.sin(tick * 0.05 + p.r) * 1.1;
        if (p.y < 0) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(251, 146, 60, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (vfxId === "fog_smoke" || vfxId === "sandstorm") {
      const col = vfxId === "sandstorm" ? "rgba(217, 119, 6, 0.14)" : "rgba(226, 232, 240, 0.12)";
      particles.slice(0, 18).forEach((p) => {
        p.x += vfxId === "sandstorm" ? 3.5 : 0.7;
        if (p.x > w + 120) p.x = -120;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 60 + p.r * 22, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (vfxId === "dust_motes") {
      particles.slice(0, 35).forEach((p) => {
        p.x += p.vx * 0.35;
        p.y -= 0.3;
        if (p.y < 0) p.y = h;
        ctx.fillStyle = `rgba(253, 230, 138, ${p.a * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (vfxId === "lens_flare") {
      const gx = w * (0.2 + 0.12 * Math.sin(tick * 0.02));
      const gy = h * 0.22;
      const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, w * 0.36);
      g.addColorStop(0, "rgba(254, 243, 199, 0.55)");
      g.addColorStop(0.35, "rgba(245, 158, 11, 0.18)");
      g.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (vfxId === "film_grain") {
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let i = 0; i < 45; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }
    ctx.restore();
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const wd of words) {
      const test = cur ? `${cur} ${wd}` : wd;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  }

  function drawSubtitleBar(ctx, speakerName, lineAr, emotion, outfitBadge, w, h, energy, style = "cinema_bar", elapsedSec = 0) {
    ctx.save();
    if (style === "tiktok_karaoke") {
      // Viral TikTok / Reels Word-by-Word Highlighted Karaoke Subtitles!
      const words = String(lineAr || "").split(/\s+/).filter(Boolean);
      const activeIdx = words.length ? Math.min(words.length - 1, Math.floor(elapsedSec * 2.6)) : 0;
      const chunkStart = Math.max(0, activeIdx - 2);
      const visible = words.slice(chunkStart, chunkStart + 6);
      const y = h * 0.77;
      ctx.font = `900 ${Math.round(h * 0.056)}px Cairo, sans-serif`;
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      const fullStr = visible.join(" ");
      const boxW = Math.min(w * 0.9, ctx.measureText(fullStr).width + 44);
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect((w - boxW) / 2, y - Math.round(h * 0.062), boxW, Math.round(h * 0.095));
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3;
      ctx.strokeRect((w - boxW) / 2, y - Math.round(h * 0.062), boxW, Math.round(h * 0.095));

      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(fullStr, w / 2, y);

      // Highlighted active word badge right above!
      const activeWord = words[activeIdx] || "";
      if (activeWord) {
        ctx.fillStyle = "#F59E0B";
        ctx.font = `900 ${Math.round(h * 0.048)}px Cairo, sans-serif`;
        ctx.fillText(`★ ${activeWord} ★`, w / 2, y - Math.round(h * 0.08));
      }
      ctx.restore();
      return;
    }

    if (style === "netflix_clean") {
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.round(h * 0.044)}px Cairo, sans-serif`;
      const lines = wrapLines(ctx, lineAr, w * 0.84);
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, w / 2, h * 0.81 + idx * Math.round(h * 0.052));
      });
      ctx.restore();
      return;
    }

    // Default: Egyptian Ramadan Cinema Bar
    const barH = Math.round(h * 0.22);
    const barY = h - barH - Math.round(h * 0.055);
    ctx.fillStyle = "rgba(2, 6, 23, 0.80)";
    ctx.fillRect(w * 0.05, barY, w * 0.90, barH);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.05, barY, w * 0.90, barH);

    const bars = 5;
    for (let i = 0; i < bars; i++) {
      const bh = 4 + Math.round((energy * 16 + ((i * 5) % 9)) * Math.max(0.25, energy));
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(w * 0.075 + i * 7, barY + 26 - bh / 2, 4, bh);
    }

    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillStyle = "#FBBF24";
    ctx.font = `900 ${Math.round(h * 0.034)}px Cairo, sans-serif`;
    const cleanOutfit = outfitBadge ? String(outfitBadge).replace(/\([^)]*$/, "").trim().slice(0, 28) : "";
    const meta = `${speakerName || "الممثل"}${emotion ? ` (${emotion})` : ""}${cleanOutfit ? ` · 👗 ${cleanOutfit}` : ""}`;
    ctx.fillText(meta, w * 0.925, barY + Math.round(h * 0.055));

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(h * 0.041)}px Cairo, sans-serif`;
    const lines = wrapLines(ctx, lineAr, w * 0.84);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, w * 0.925, barY + Math.round(h * 0.112) + idx * Math.round(h * 0.050));
    });
    ctx.restore();
  }

  function drawLetterbox(ctx, w, h, sceneTitle, badgeRight, channelName = "") {
    const lh = Math.round(h * 0.058);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, lh);
    ctx.fillRect(0, h - lh, w, lh);
    ctx.font = `800 ${Math.round(h * 0.025)}px Cairo, sans-serif`;
    if (sceneTitle) {
      ctx.fillStyle = "rgba(253, 230, 138, 0.92)";
      ctx.textAlign = "right";
      ctx.fillText(`🎬 ${channelName || "كميت دراما HD"} · ${sceneTitle.slice(0, 48)}`, w - 16, lh - 9);
    }
    if (badgeRight) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
      ctx.textAlign = "left";
      ctx.fillText(badgeRight, 16, lh - 9);
    }
    const wm = window.KEMET_ACCOUNTS?.getWatermark?.();
    if (wm && wm.enabled && window.KEMET_PHOTO_STUDIO?.drawWatermark) {
      const wmImg = wm.src ? imgCache.get(wm.src) || null : null;
      if (wm.src && !wmImg) loadImageCached(wm.src);
      window.KEMET_PHOTO_STUDIO.drawWatermark(ctx, wm, wmImg, w, h, Math.floor(performance.now() / 30));
    }
  }

  function startRecorderIfRequested(canvas, recordVideo, preferMp4 = true) {
    if (!recordVideo || typeof MediaRecorder === "undefined" || !canvas.captureStream) return { recorder: null, chunks: [], mime: "video/webm", ext: "webm" };
    try {
      const chunks = [];
      const videoStream = canvas.captureStream(25);
      const audioStream = window.KEMET_AUDIO?.getOutputStream();
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ]);
      const candidates = preferMp4
        ? ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]
        : ["video/webm;codecs=vp9,opus", "video/webm"];
      const mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const ext = mime.includes("mp4") ? "mp4" : "webm";
      const recorder = mime
        ? new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 4500000 })
        : new MediaRecorder(combined);
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
      recorder.start(300);
      return { recorder, chunks, mime: mime || "video/webm", ext };
    } catch (_) {
      return { recorder: null, chunks: [], mime: "video/webm", ext: "webm" };
    }
  }

  function finalizeRecorder(recorder, chunks, baseName, onStatus, autoDownload = true, mime = "video/webm", ext = "webm") {
    if (!recorder || recorder.state === "inactive") return Promise.resolve({ exported: false });
    return new Promise((resolve) => {
      recorder.onstop = async () => {
        let finalBlob = new Blob(chunks, { type: mime });
        let finalExt = ext;
        // If user connected Free Cloud GPU v3.0 and recorded webm, automatically remux to true 1080p H.264 MP4!
        const gpuUrl = (localStorage.getItem("kemet_cinema_gpu_url_v1") || "").trim();
        if (gpuUrl && finalExt !== "mp4") {
          try {
            onStatus?.("🎞️ جاري تحويل الفيديو لـ MP4 حقيقي عبر سيرفر الـ GPU...");
            const fd = new FormData();
            fd.append("file", finalBlob, "episode.webm");
            const r = await fetch(`${gpuUrl.replace(/\/$/, "")}/remux-mp4`, { method: "POST", body: fd });
            if (r.ok) {
              finalBlob = await r.blob();
              finalExt = "mp4";
            }
          } catch (_) {}
        }
        const sizeKb = Math.round(finalBlob.size / 1024);
        if (finalBlob.size < 2048) {
          onStatus?.("⚠️ تعذر إنتاج ملف فيديو صالح في هذا المتصفح (حجم 0 KB) — جرّب Chrome أو شغّل المشهد.");
          resolve({ exported: false, sizeKb: 0 });
          return;
        }
        window.KEMET_ACCOUNTS?.recordQuotaUse?.("local_studio", 1);
        const filename = `${baseName}.${finalExt}`;
        const url = URL.createObjectURL(finalBlob);
        if (autoDownload) {
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          a.click();
          onStatus?.(`✅ تم تصدير ملف فيديو حقيقي (${filename} · ${sizeKb} KB)!`);
        } else {
          onStatus?.(`✅ جاهز للعرض في مشغل الفيديو الداخلي (${finalExt.toUpperCase()} · ${sizeKb} KB)!`);
        }
        resolve({ exported: true, blobUrl: url, ext: finalExt, sizeKb });
      };
      recorder.stop();
    });
  }

  function stopPlayback() {
    playing = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.KEMET_AUDIO?.stopAll();
  }

  function getSceneLocationObj(project, sc) {
    const locs = project.locations || [];
    if (sc.locationId) {
      const found = locs.find((l) => l.id === sc.locationId);
      if (found) return found;
    }
    return locs.find((l) => l.locked) || locs[0] || null;
  }

  function drawActorComposite({ ctx, shotType, spImg, ptImg, locImg, speaker, partner, lut, speakZoom, panX, speakBobY, energy, w, h, elapsed }) {
    // Optional Dutch Angle tilt or POV lens breathing
    ctx.save();
    if (shotType === "dutch_angle") {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(((Math.sin(elapsed * 0.9) * 1.6) + 5.8) * Math.PI / 180);
      ctx.scale(1.14, 1.14);
      ctx.translate(-w / 2, -h / 2);
    }

    // 1) SPLIT-SCREEN PHONE CALL (Two actors in different locations + live call HUD!)
    if (shotType === "split_phone" && partner) {
      const half = w / 2;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, half - 3, h); ctx.clip();
      if (spImg) drawCover(ctx, spImg, 0, 0, half, h, speakZoom, panX * 0.5, speakBobY);
      else drawActorPlaceholder(ctx, speaker, 0, 0, half, h, energy, locImg);
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.rect(half + 3, 0, half, h); ctx.clip();
      ctx.filter = `${lut?.filter || ""} brightness(0.82) contrast(1.08)`;
      if (ptImg) drawCover(ctx, ptImg, half, 0, half, h, 1.04, -panX * 0.4, 0);
      else drawActorPlaceholder(ctx, partner, half, 0, half, h, 0.08, null);
      ctx.restore();

      // Divider & Live Phone Call HUD pill
      ctx.fillStyle = "#10B981";
      ctx.fillRect(half - 3, 0, 6, h);
      const pillW = Math.min(250, w * 0.42);
      ctx.fillStyle = "rgba(2, 6, 23, 0.86)";
      ctx.fillRect(half - pillW / 2, h * 0.085, pillW, 34);
      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 2;
      ctx.strokeRect(half - pillW / 2, h * 0.085, pillW, 34);
      ctx.fillStyle = "#34D399";
      ctx.font = `800 ${Math.round(h * 0.028)}px Cairo, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(`📞 مكالمة جارية · 00:0${Math.min(9, Math.floor(elapsed) + 1)}`, half, h * 0.085 + 23);
    }
    // 2) TWO-SHOT (Both actors facing off in one frame!)
    else if (shotType === "two_shot" && partner) {
      const half = w / 2;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, half - 2, h); ctx.clip();
      if (spImg) drawCover(ctx, spImg, 0, 0, half, h, speakZoom, panX * 0.5, speakBobY);
      else drawActorPlaceholder(ctx, speaker, 0, 0, half, h, energy, locImg);
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.rect(half + 2, 0, half, h); ctx.clip();
      ctx.filter = `${lut?.filter || ""} brightness(0.75)`;
      if (ptImg) drawCover(ctx, ptImg, half, 0, half, h, 1.03, -panX * 0.4, 0);
      else drawActorPlaceholder(ctx, partner, half, 0, half, h, 0.04, locImg);
      ctx.restore();

      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(half - 2, 0, 4, h);
    }
    // 3) OVER-THE-SHOULDER (OTS: Foreground dark blurred listening shoulder + main speaker!)
    else if (shotType === "ots") {
      if (locImg) {
        ctx.save();
        ctx.filter = `${lut?.filter || ""} blur(3px) brightness(0.72)`;
        drawCover(ctx, locImg, 0, 0, w, h, 1.08, -panX * 0.5, 0);
        ctx.restore();
      }
      if (spImg) drawCover(ctx, spImg, 0, 0, w * 0.84, h, speakZoom, panX, speakBobY);
      else drawActorPlaceholder(ctx, speaker, 0, 0, w * 0.82, h, energy, locImg);

      // Foreground blurred shoulder silhouette on right edge
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 16, 0.86)";
      ctx.beginPath();
      ctx.ellipse(w * 0.94, h * 0.95, w * 0.22, h * 0.52, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.92, h * 0.48, Math.min(w, h) * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // 4) ESTABLISHING WIDE (Full-Frame 35mm Cinema Composition — NO corner inset boxes!)
    else if (shotType === "establishing_wide") {
      if (spImg) {
        // Full-frame dramatic 35mm portrait with gentle cinematic dolly & living breathing motion
        drawCover(ctx, spImg, 0, 0, w, h, speakZoom * 1.04, panX * 0.7, speakBobY, 0.20);
        // Subtle cinema vignette & depth contrast so the shot feels like Arri Alexa 35mm film
        const vg = ctx.createRadialGradient(w * 0.5, h * 0.38, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, "rgba(2,6,23,0.52)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
      } else if (locImg) {
        drawCover(ctx, locImg, 0, 0, w, h, 1.04 + Math.min(0.12, elapsed * 0.025), panX, speakBobY, 0.5);
      } else {
        drawActorPlaceholder(ctx, speaker, 0, 0, w, h, energy, locImg);
      }
    }
    // 5) DEFAULT CLOSE-UP / POV / FLASHBACK
    else {
      if (spImg) {
        drawCover(ctx, spImg, 0, 0, w, h, speakZoom * 1.08, panX, speakBobY, 0.20);
      } else if (locImg) {
        drawCover(ctx, locImg, 0, 0, w, h, speakZoom, panX, speakBobY, 0.5);
      } else {
        drawActorPlaceholder(ctx, speaker, 0, 0, w, h, energy, locImg);
      }
    }
    ctx.restore();

    // POV or Flashback Lens Vignette Overlays
    if (shotType === "pov" || shotType === "flashback") {
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.66);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, shotType === "flashback" ? "rgba(251, 191, 36, 0.32)" : "rgba(0, 0, 0, 0.72)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* =========================================================================
   * 1) PLAY FULL EPISODE OR SINGLE SCENE (+ DIRECT VIDEO EXPORT!)
   * ========================================================================= */
  async function playEpisode({
    canvas,
    project,
    scenesToPlay,
    onStatus,
    onProgress,
    recordVideo = false,
    autoDownload = true,
    showSubtitles = true,
    subtitleStyle = "cinema_bar",
    transition = "fade_black",
    exportQuality = "720p",
    showCredits = true,
  }) {
    stopPlayback();
    window.KEMET_AUDIO?.unlockAudio?.();
    playing = true;

    const ratio = project.aspectRatio || "16:9";
    const is1080 = exportQuality === "1080p";
    canvas.width = ratio === "9:16" ? (is1080 ? 1080 : 540) : ratio === "1:1" ? (is1080 ? 1080 : 720) : (is1080 ? 1920 : 960);
    canvas.height = ratio === "9:16" ? (is1080 ? 1920 : 960) : ratio === "1:1" ? (is1080 ? 1080 : 720) : (is1080 ? 1080 : 540);
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    initParticles(w, h);

    const rec = startRecorderIfRequested(canvas, recordVideo, true);
    const credits = project.themeCredits || {};
    const channelName = credits.channel || "كميت دراما HD";

    const showTitleCard = async (heading, sub, durMs = 1900, bgImg = null, footerTxt = "") => {
      const start = performance.now();
      return new Promise((resolve) => {
        const loop = () => {
          if (!playing) { resolve(); return; }
          const elapsed = performance.now() - start;
          const alpha = Math.min(1, elapsed / 400);
          ctx.fillStyle = "#060913";
          ctx.fillRect(0, 0, w, h);
          if (bgImg) {
            ctx.save();
            ctx.globalAlpha = 0.30;
            drawCover(ctx, bgImg, 0, 0, w, h, 1.05 + elapsed * 0.00003, 0, 0);
            ctx.restore();
          }
          const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55);
          g.addColorStop(0, "rgba(245, 158, 11, 0.24)");
          g.addColorStop(1, "rgba(6, 9, 19, 0.72)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.textAlign = "center";
          ctx.fillStyle = "#F59E0B";
          ctx.font = `900 ${Math.round(h * 0.078)}px Cairo, sans-serif`;
          ctx.fillText(heading, w / 2, h * 0.44);
          ctx.fillStyle = "#E2E8F0";
          ctx.font = `700 ${Math.round(h * 0.038)}px Cairo, sans-serif`;
          ctx.fillText(sub, w / 2, h * 0.55);
          ctx.fillStyle = "#94A3B8";
          ctx.font = `700 ${Math.round(h * 0.025)}px Cairo, sans-serif`;
          ctx.fillText(footerTxt || `🏺 ${channelName} · الموسم ${project.seasonNumber || 1}`, w / 2, h * 0.72);
          ctx.restore();
          drawLetterbox(ctx, w, h, project.seriesTitle, `S0${project.seasonNumber || 1}·E0${project.episodeNumber || 1}`, channelName);
          if (elapsed >= durMs) { resolve(); return; }
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      });
    };

    const mainLoc = (project.locations || []).find((l) => l.locked) || (project.locations || [])[0];
    const mainLocImg = await loadImageCached(mainLoc?.photo || "");

    // Ramadan TV Opening Sequence (Title + Cast Billing + Director/Producer Credits!)
    onStatus?.("🎬 عرض تتر البداية...");
    window.KEMET_AUDIO?.playSfx("dramatic_boom");
    await showTitleCard(
      project.seriesTitle || "مسلسل كميت",
      `الموسم ${project.seasonNumber || 1} · ${project.episodeTitle || "الحلقة الأولى"}`,
      2000,
      mainLocImg,
      `إنتاج: ${credits.producer || "استوديو كميت"} · إخراج: ${credits.director || "كميت AI"}`
    );

    if (showCredits && playing && (project.characters || []).length) {
      await showTitleCard(
        "★ بطولة نجوم المسلسل ★",
        (project.characters || []).slice(0, 4).map((c) => c.name).join("  ·  "),
        1400,
        mainLocImg,
        `تأليف: ${credits.writer || "ورشة كميت الدرامية"}`
      );
    }

    const chars = project.characters || [];
    const luts = window.KEMET_CATALOG?.COLOR_LUTS || [];

    for (let si = 0; si < scenesToPlay.length; si++) {
      if (!playing) break;
      const sc = scenesToPlay[si];
      const locObj = getSceneLocationObj(project, sc);
      const locImg = await loadImageCached(sc.sceneImage || locObj?.photo || "");

      window.KEMET_AUDIO?.startMusicMood(sc.musicMood || project.musicMood || "drama_tense");
      if (sc.sfxCue && sc.sfxCue !== "none") window.KEMET_AUDIO?.playSfx(sc.sfxCue);

      if (locImg && (sc.shotType === "establishing_wide" || si === 0 || sc.locationId)) {
        await showTitleCard(
          `📍 ${sc.location || locObj?.nameAr || "لوكيشن التصوير"}`,
          `${sc.timeOfDay || locObj?.timeAr || "ليلاً"} · ${sc.title || ""}`,
          1300,
          locImg
        );
      }

      const dialogue = Array.isArray(sc.dialogue) && sc.dialogue.length
        ? sc.dialogue
        : [{ charId: chars[0]?.id || "", lineAr: sc.title || "مشهد سينمائي صامت", emotion: "" }];

      for (let di = 0; di < dialogue.length; di++) {
        if (!playing) break;
        const ln = dialogue[di];
        const speaker = chars.find((c) => c.id === ln.charId) || chars[0];
        const partner = chars.find((c) => c.id !== speaker?.id) || null;
        const stg = sc.stagePos?.[speaker?.id] || { x: 0, y: 0, scale: 1, flipX: false, brightness: 1 };

        const vfxMode = sc.vfxMode || "manual";
        const autoCue = vfxMode === "auto_ai" && window.KEMET_CATALOG?.detectAutoVfxFromDialogue
          ? window.KEMET_CATALOG.detectAutoVfxFromDialogue(`${ln.lineAr || ""} ${sc.location || ""}`)
          : {};

        const activeLutId = autoCue.colorLut || sc.colorLut || project.colorLut;
        const lut = luts.find((x) => x.id === activeLutId) || luts[0];
        const activeVfx = autoCue.weatherVfx || sc.weatherVfx || "none";
        const activeLight = autoCue.dynamicLight || sc.dynamicLight || "none";
        const activeShot = autoCue.shotType || sc.shotType || "close_up";
        const activeAcoustic = autoCue.acousticEnv || ln.acousticEnv || "normal";
        if (autoCue.sfxCue && autoCue.sfxCue !== "none") window.KEMET_AUDIO?.playSfx(autoCue.sfxCue);

        const spImg = await loadImageCached(sc.wardrobeImages?.[speaker?.id] || speaker?.photo || "");
        const ptImg = await loadImageCached(partner ? (sc.wardrobeImages?.[partner.id] || partner.photo || "") : "");
        const outfitLabel = sc.outfitOverrides?.[speaker?.id] || speaker?.defaultOutfit || "";
        const accLabel = sc.accessoryOverrides?.[speaker?.id] || "";
        const badgeOutfit = accLabel ? `${outfitLabel} + ${accLabel}` : outfitLabel;

        onStatus?.(`🎥 ${sc.title} · ${speaker?.name || "الممثل"} (${di + 1}/${dialogue.length}) [${is1080 ? "1080p HD" : "720p"}]`);

        let lineActive = true;
        let tick = 0;
        const t0 = performance.now();

        const renderFrame = () => {
          if (!playing || !lineActive) return;
          tick++;
          const elapsed = (performance.now() - t0) / 1000;
          const energy = window.KEMET_AUDIO?.getVoiceEnergy() || 0;

          ctx.save();
          const br = stg.brightness && stg.brightness !== 1 ? ` brightness(${stg.brightness})` : "";
          ctx.filter = `${lut?.filter || ""}${br}`.trim() || "none";
          ctx.fillStyle = "#0B1120";
          ctx.fillRect(0, 0, w, h);

          const cam = sc.cameraMove || "slow_zoom_in";
          let zoom = (1.04 + Math.min(0.14, elapsed * 0.025)) * (stg.scale || 1);
          let panX = (stg.x || 0) * (w / 960);
          let panY = (stg.y || 0) * (h / 540);
          if (cam === "zoom_out") zoom = Math.max(0.9, (1.18 - elapsed * 0.03) * (stg.scale || 1));
          else if (cam === "pan_left") panX -= Math.min(40, elapsed * 10);
          else if (cam === "pan_right") panX += Math.min(40, elapsed * 10);
          else if (cam === "dolly_dramatic") zoom = (1.02 + Math.min(0.22, elapsed * 0.05)) * (stg.scale || 1);
          else if (cam === "handheld_action" || activeVfx === "action_shake") {
            panX += Math.sin(tick * 0.7) * 5;
            panY += Math.cos(tick * 0.9) * 4;
          }

          if (stg.flipX) { ctx.translate(w, 0); ctx.scale(-1, 1); panX = -panX; }
          const speakZoom = zoom + energy * 0.022;
          const speakBobY = panY - energy * 5.5;

          drawActorComposite({
            ctx, shotType: activeShot, spImg, ptImg, locImg, speaker, partner,
            lut, speakZoom, panX, speakBobY, energy, w, h, elapsed,
          });
          ctx.restore();

          if (lut?.tint) { ctx.fillStyle = lut.tint; ctx.fillRect(0, 0, w, h); }
          if (lut?.warm) { ctx.fillStyle = lut.warm; ctx.fillRect(0, 0, w, h); }

          drawDynamicLight(ctx, activeLight, w, h, tick);
          drawVfx(ctx, activeVfx, w, h, tick);
          if (tick < 10 && transition === "fade_black") {
            ctx.fillStyle = `rgba(0,0,0,${(10 - tick) / 10})`;
            ctx.fillRect(0, 0, w, h);
          } else if (tick < 7 && transition === "flash_white") {
            ctx.fillStyle = `rgba(255,255,255,${(7 - tick) / 8})`;
            ctx.fillRect(0, 0, w, h);
          }
          drawLetterbox(ctx, w, h, `${sc.title} · ${sc.location || locObj?.nameAr || ""}`, activeShot.toUpperCase(), channelName);
          if (showSubtitles) drawSubtitleBar(ctx, speaker?.name, ln.lineAr, ln.emotion, badgeOutfit, w, h, energy, subtitleStyle, elapsed);

          rafId = requestAnimationFrame(renderFrame);
        };

        const pct = Math.round((((si + (di + 0.5) / Math.max(1, dialogue.length)) / Math.max(1, scenesToPlay.length)) * 90) + 5);
        onProgress?.(pct, si, di);
        rafId = requestAnimationFrame(renderFrame);
        await window.KEMET_AUDIO?.speakCharacterLine(ln.lineAr, speaker?.voiceId || "M01", activeAcoustic, ln.customAudio || "");
        lineActive = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    }

    window.KEMET_AUDIO?.stopMusic();
    if (playing) {
      onProgress?.(98, scenesToPlay.length - 1, 0);
      onStatus?.("🎞️ تتر النهاية...");
      await showTitleCard(
        "النهاية — يتبع في الحلقة القادمة",
        `بطولة: ${chars.map((c) => c.name).join(" · ")}`,
        1600,
        mainLocImg,
        `إنتاج: ${credits.producer || "استوديو كميت"} · إخراج: ${credits.director || "كميت AI"}`
      );
    }

    playing = false;
    onProgress?.(100, scenesToPlay.length - 1, 0);
    if (rec.recorder) {
      return await finalizeRecorder(
        rec.recorder,
        rec.chunks,
        `kemet-s${project.seasonNumber || 1}-ep${project.episodeNumber || 1}`,
        onStatus,
        autoDownload,
        rec.mime,
        rec.ext
      );
    }
    onStatus?.("✅ انتهى عرض الحلقة بنجاح!");
    return { exported: false };
  }

  /* =========================================================================
   * 2) AUTO 30s PROMO / TRAILER MAKER (Narrator M16 + Fast Dramatic Cuts!)
   * ========================================================================= */
  async function playTrailer({ canvas, project, onStatus, recordVideo = false }) {
    stopPlayback();
    playing = true;

    const ratio = project.aspectRatio || "16:9";
    canvas.width = ratio === "9:16" ? 540 : ratio === "1:1" ? 720 : 960;
    canvas.height = ratio === "9:16" ? 960 : ratio === "1:1" ? 720 : 540;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    initParticles(w, h);

    const rec = startRecorderIfRequested(canvas, recordVideo, true);
    const chars = project.characters || [];
    const mainLoc = (project.locations || []).find((l) => l.locked) || (project.locations || [])[0];
    const locImg = await loadImageCached(mainLoc?.photo || "");

    // Collect up to 3 punchiest dialogue beats across scenes
    const beats = [];
    (project.scenes || []).forEach((sc) => {
      if (sc.dialogue && sc.dialogue[0] && beats.length < 3) {
        beats.push({ sc, ln: sc.dialogue[0] });
      }
    });

    window.KEMET_AUDIO?.startMusicMood("action_drums");
    window.KEMET_AUDIO?.playSfx("dramatic_boom");

    const runBeat = async (img, heading, sub, voiceId, speechText, light = "fire_flicker", vfx = "fire_sparks") => {
      if (!playing) return;
      let active = true;
      let tick = 0;
      const t0 = performance.now();
      const loop = () => {
        if (!playing || !active) return;
        tick++;
        const elapsed = (performance.now() - t0) / 1000;
        const energy = window.KEMET_AUDIO?.getVoiceEnergy() || 0;
        ctx.fillStyle = "#040711";
        ctx.fillRect(0, 0, w, h);
        if (img) drawCover(ctx, img, 0, 0, w, h, 1.08 + elapsed * 0.06, Math.sin(tick * 0.4) * 3, -energy * 5);
        else {
          const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6);
          g.addColorStop(0, "rgba(245,158,11,0.35)");
          g.addColorStop(1, "#020617");
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        }
        drawDynamicLight(ctx, light, w, h, tick);
        drawVfx(ctx, vfx, w, h, tick);
        // Flash cut intro
        if (tick < 6) {
          ctx.fillStyle = `rgba(255,255,255,${(6 - tick) / 8})`;
          ctx.fillRect(0, 0, w, h);
        }
        drawLetterbox(ctx, w, h, `🔥 البرومو الرسمي · ${project.seriesTitle}`, "TRAILER 30s");
        drawSubtitleBar(ctx, heading, sub, "برومو", "", w, h, energy);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      await window.KEMET_AUDIO?.speakCharacterLine(speechText, voiceId, "hall", "");
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
    };

    onStatus?.("🔥 جاري تشغيل البرومو التشويقي ٣٠ ثانية بصوت الراوي M16...");
    await runBeat(
      locImg,
      "🎙️ الراوي السينمائي (M16)",
      `في عمل مصري استثنائي من استوديو كميت… ${project.seriesTitle || "المسلسل"}!`,
      "M16",
      `في عمل مصري استثنائي من استوديو كميت، ${project.seriesTitle || "المسلسل"}!`,
      "golden_sunset",
      "dust_motes"
    );

    for (let i = 0; i < beats.length; i++) {
      if (!playing) break;
      const { sc, ln } = beats[i];
      const sp = chars.find((c) => c.id === ln.charId) || chars[0];
      const spImg = await loadImageCached(sc.wardrobeImages?.[sp?.id] || sp?.photo || "");
      window.KEMET_AUDIO?.playSfx("dramatic_boom");
      await runBeat(
        spImg || locImg,
        sp?.name || "البطل",
        ln.lineAr,
        sp?.voiceId || "M01",
        ln.lineAr,
        sc.dynamicLight && sc.dynamicLight !== "none" ? sc.dynamicLight : "fire_flicker",
        sc.weatherVfx && sc.weatherVfx !== "none" ? sc.weatherVfx : "fire_sparks"
      );
    }

    if (playing) {
      window.KEMET_AUDIO?.playSfx("dramatic_boom");
      await runBeat(
        locImg,
        `🏺 ${project.seriesTitle || "كميت"} — الموسم ${project.seasonNumber || 1}`,
        project.tagline || "قريبًا… الحق لا يموت أبدًا!",
        "M16",
        `قريبًا، ${project.seriesTitle}، الموسم ${project.seasonNumber || 1}. ${project.tagline || ""}`,
        "golden_sunset",
        "lens_flare"
      );
    }

    window.KEMET_AUDIO?.stopMusic();
    playing = false;
    if (rec.recorder) {
      return await finalizeRecorder(rec.recorder, rec.chunks, `kemet-trailer-s${project.seasonNumber || 1}`, onStatus, true, rec.mime, rec.ext);
    }
    onStatus?.("✅ انتهى عرض البرومو التشويقي بنجاح!");
    return { exported: false };
  }

  /* =========================================================================
   * 3) OFFICIAL RAMADAN SERIES HD POSTER STUDIO (16:9 & 9:16 PNG!)
   * ========================================================================= */
  async function renderPosterCanvas(canvas, project, ratio = "16:9") {
    const isVert = ratio === "9:16";
    canvas.width = isVert ? 720 : 1280;
    canvas.height = isVert ? 1280 : 720;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");

    // 1. Background (Locked Location photo or dramatic golden-obsidian gradient)
    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, w, h);
    const mainLoc = (project.locations || []).find((l) => l.locked) || (project.locations || [])[0];
    const locImg = await loadImageCached(mainLoc?.photo || "");
    if (locImg) {
      ctx.save();
      ctx.filter = "contrast(1.18) saturate(1.15) brightness(0.68)";
      drawCover(ctx, locImg, 0, 0, w, h, 1.06, 0, 0);
      ctx.restore();
    } else {
      const bg = ctx.createRadialGradient(w / 2, h * 0.35, 30, w / 2, h / 2, Math.max(w, h) * 0.72);
      bg.addColorStop(0, "#3B1F0A");
      bg.addColorStop(0.55, "#0F172A");
      bg.addColorStop(1, "#020617");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Ensemble Cast Portraits (up to 4 actors arranged in Ramadan Poster pyramid!)
    const cast = (project.characters || []).slice(0, 4);
    const imgs = await Promise.all(cast.map((c) => loadImageCached(c.photo || "")));
    const slots = isVert
      ? [
          { x: w * 0.14, y: h * 0.12, pw: w * 0.72, ph: h * 0.44, z: 3 },
          { x: w * 0.04, y: h * 0.28, pw: w * 0.42, ph: h * 0.28, z: 2 },
          { x: w * 0.54, y: h * 0.28, pw: w * 0.42, ph: h * 0.28, z: 2 },
          { x: w * 0.29, y: h * 0.04, pw: w * 0.42, ph: h * 0.22, z: 1 },
        ]
      : [
          { x: w * 0.31, y: h * 0.08, pw: w * 0.38, ph: h * 0.66, z: 3 },
          { x: w * 0.06, y: h * 0.16, pw: w * 0.28, ph: h * 0.54, z: 2 },
          { x: w * 0.66, y: h * 0.16, pw: w * 0.28, ph: h * 0.54, z: 2 },
          { x: w * 0.78, y: h * 0.06, pw: w * 0.18, ph: h * 0.36, z: 1 },
        ];

    // Draw back-to-front so hero is front & center!
    const drawOrder = cast.map((_, i) => i).sort((a, b) => (slots[a]?.z || 1) - (slots[b]?.z || 1));
    for (const idx of drawOrder) {
      const ch = cast[idx];
      const im = imgs[idx];
      const sl = slots[idx];
      if (!sl) continue;
      ctx.save();
      ctx.beginPath();
      const rad = 18;
      ctx.moveTo(sl.x + rad, sl.y);
      ctx.lineTo(sl.x + sl.pw - rad, sl.y);
      ctx.quadraticCurveTo(sl.x + sl.pw, sl.y, sl.x + sl.pw, sl.y + rad);
      ctx.lineTo(sl.x + sl.pw, sl.y + sl.ph - rad);
      ctx.quadraticCurveTo(sl.x + sl.pw, sl.y + sl.ph, sl.x + sl.pw - rad, sl.y + sl.ph);
      ctx.lineTo(sl.x + rad, sl.y + sl.ph);
      ctx.quadraticCurveTo(sl.x, sl.y + sl.ph, sl.x, sl.y + sl.ph - rad);
      ctx.lineTo(sl.x, sl.y + rad);
      ctx.quadraticCurveTo(sl.x, sl.y, sl.x + rad, sl.y);
      ctx.closePath();
      ctx.clip();
      if (im) drawCover(ctx, im, sl.x, sl.y, sl.pw, sl.ph, 1.04, 0, 0);
      else drawActorPlaceholder(ctx, ch, sl.x, sl.y, sl.pw, sl.ph, 0.2, null);
      ctx.restore();

      ctx.strokeStyle = idx === 0 ? "#F59E0B" : "rgba(245, 158, 11, 0.45)";
      ctx.lineWidth = idx === 0 ? 4 : 2;
      ctx.stroke();
    }

    // 3. Dramatic Lower Gradient Fade for Cinema Typography
    const fg = ctx.createLinearGradient(0, h * 0.45, 0, h);
    fg.addColorStop(0, "rgba(6, 9, 19, 0)");
    fg.addColorStop(0.55, "rgba(6, 9, 19, 0.82)");
    fg.addColorStop(1, "rgba(6, 9, 19, 0.98)");
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);

    // 4. Top Brand Badge
    ctx.textAlign = "center";
    ctx.fillStyle = "#F59E0B";
    ctx.font = `900 ${Math.round(h * 0.028)}px Cairo, sans-serif`;
    ctx.fillText(`🏺 KEMET ORIGINAL · الموسم ${project.seasonNumber || 1} · ${project.genre || "دراما مصرية"}`, w / 2, h * 0.06);

    // 5. Series Title (Golden Glow)
    ctx.save();
    ctx.shadowColor = "rgba(245, 158, 11, 0.65)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#FDE68A";
    ctx.font = `900 ${Math.round(h * (isVert ? 0.072 : 0.098))}px Cairo, sans-serif`;
    ctx.fillText(project.seriesTitle || "مسلسل كميت", w / 2, h * (isVert ? 0.78 : 0.79));
    ctx.restore();

    // 6. Tagline & Cast Billing
    ctx.fillStyle = "#E2E8F0";
    ctx.font = `700 ${Math.round(h * (isVert ? 0.028 : 0.036))}px Cairo, sans-serif`;
    ctx.fillText(project.tagline || "إنتاج استوديو كميت للسينما بالذكاء الصناعي", w / 2, h * (isVert ? 0.85 : 0.87));

    ctx.fillStyle = "#94A3B8";
    ctx.font = `700 ${Math.round(h * (isVert ? 0.022 : 0.026))}px Cairo, sans-serif`;
    const billing = cast.map((c) => c.name).join("  ★  ");
    ctx.fillText(`بطولة: ${billing || "نجوم كميت"}`, w / 2, h * (isVert ? 0.915 : 0.935));

    // Gold Cinema Border Frame
    ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  }

  /* =========================================================================
   * 4) LIVE STATIC PREVIEW FRAME (Updates Canvas Instantly on Any Edit!)
   * ========================================================================= */
  async function drawStaticPreviewFrame(canvas, project, sceneIdx = 0, showSubtitles = true, subtitleStyle = "cinema_bar") {
    if (!canvas || !project) return;
    const ratio = project.aspectRatio || "16:9";
    canvas.width = ratio === "9:16" ? 540 : ratio === "1:1" ? 720 : 960;
    canvas.height = ratio === "9:16" ? 960 : ratio === "1:1" ? 720 : 540;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    initParticles(w, h);

    const sc = (project.scenes || [])[sceneIdx] || (project.scenes || [])[0];
    const chars = project.characters || [];
    const luts = window.KEMET_CATALOG?.COLOR_LUTS || [];
    const lut = luts.find((x) => x.id === (sc?.colorLut || project.colorLut)) || luts[0];
    const locObj = sc ? getSceneLocationObj(project, sc) : (project.locations || [])[0];
    const locImg = await loadImageCached(sc?.sceneImage || locObj?.photo || "");

    const ln = sc?.dialogue?.[0] || { charId: chars[0]?.id || "", lineAr: project.tagline || "معاينة المشهد السينمائي الحي", emotion: "" };
    const speaker = chars.find((c) => c.id === ln.charId) || chars[0];
    const partner = chars.find((c) => c.id !== speaker?.id) || null;
    const stg = sc?.stagePos?.[speaker?.id] || { x: 0, y: 0, scale: 1, flipX: false, brightness: 1 };
    const spImg = await loadImageCached(sc?.wardrobeImages?.[speaker?.id] || speaker?.photo || "");
    const ptImg = await loadImageCached(partner ? (sc?.wardrobeImages?.[partner.id] || partner.photo || "") : "");
    const outfitLabel = sc?.outfitOverrides?.[speaker?.id] || speaker?.defaultOutfit || "";
    const channelName = project.themeCredits?.channel || "كميت دراما HD";

    ctx.save();
    const br = stg.brightness && stg.brightness !== 1 ? ` brightness(${stg.brightness})` : "";
    ctx.filter = `${lut?.filter || ""}${br}`.trim() || "none";
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 0, w, h);
    let px = stg.x || 0;
    if (stg.flipX) { ctx.translate(w, 0); ctx.scale(-1, 1); px = -px; }
    drawActorComposite({
      ctx, shotType: sc?.shotType || "close_up", spImg, ptImg, locImg,
      speaker, partner, lut, speakZoom: 1.05 * (stg.scale || 1), panX: px, speakBobY: stg.y || 0, energy: 0.25, w, h, elapsed: 1.2,
    });
    ctx.restore();

    if (lut?.tint) { ctx.fillStyle = lut.tint; ctx.fillRect(0, 0, w, h); }
    if (lut?.warm) { ctx.fillStyle = lut.warm; ctx.fillRect(0, 0, w, h); }
    drawDynamicLight(ctx, sc?.dynamicLight || "none", w, h, 14);
    drawVfx(ctx, sc?.weatherVfx || "none", w, h, 14);
    drawLetterbox(ctx, w, h, `${sc?.title || project.seriesTitle} · ${sc?.location || locObj?.nameAr || ""}`, (sc?.shotType || "PREVIEW").toUpperCase(), channelName);
    if (showSubtitles) drawSubtitleBar(ctx, speaker?.name, ln.lineAr, ln.emotion, outfitLabel, w, h, 0.28, subtitleStyle, 1.0);
  }

  window.KEMET_ENGINE = {
    playEpisode,
    playTrailer,
    renderPosterCanvas,
    drawStaticPreviewFrame,
    stopPlayback,
    isPlaying: () => playing,
  };
})();
