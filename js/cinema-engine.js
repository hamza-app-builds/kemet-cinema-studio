/* =========================================================================
 * 🎥 محرك الإخراج والعرض السينمائي وتصدير الفيديو — js/cinema-engine.js
 * - 2.5D Motion Cinema Canvas Engine (works 100% OFFLINE & ONLINE on 4GB Tablet & 16GB Oppo!)
 * - Real-time Audio-Driven Actor Speaking Motion & Jaw/Lip-Sync Animation
 * - Shot / Reverse-Shot + Two-Shot Dialogue Composition (Actors talking & replying!)
 * - Uses Scene-Specific Wardrobe-Swapped Actor Photo when set!
 * - 8 Color LUTs + 10 Live Particle VFX + 21:9 Cinema Letterbox + Egyptian TV Credits + Captions
 * - Direct Video Export (.webm) via Canvas captureStream + Mixed Audio MediaRecorder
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
      im.crossOrigin = "anonymous";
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

  function drawCover(ctx, img, x, y, w, h, zoom = 1.0, panX = 0, panY = 0) {
    if (!img) return;
    const ir = img.width / img.height;
    const tr = w / h;
    let dw, dh;
    if (ir > tr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    const dx = x + (w - dw) / 2 + panX;
    const dy = y + (h - dh) / 2 + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawActorPlaceholder(ctx, ch, x, y, w, h, energy) {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, "#1E2952");
    grad.addColorStop(1, ch?.gender === "female" ? "#7C2D12" : "#0F766E");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Stylized silhouette portrait with speaking mouth indicator
    const cx = x + w / 2;
    const cy = y + h * 0.43;
    const rad = Math.min(w, h) * 0.17;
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
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.ellipse(cx, cy + rad * 1.9, rad * 1.55, rad * 1.05, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(h * 0.048)}px Cairo, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(ch?.name || "ممثل كميت", cx, y + h * 0.80);
    ctx.fillStyle = "#FBBF24";
    ctx.font = `700 ${Math.round(h * 0.032)}px Cairo, sans-serif`;
    ctx.fillText(ch?.role || "", cx, y + h * 0.86);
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

  function drawSubtitleBar(ctx, speakerName, lineAr, emotion, outfitBadge, w, h, energy) {
    const barH = Math.round(h * 0.22);
    const barY = h - barH - Math.round(h * 0.055);
    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
    ctx.fillRect(w * 0.06, barY, w * 0.88, barH);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.06, barY, w * 0.88, barH);

    // Live audio waveform bars next to speaker name
    const bars = 5;
    for (let i = 0; i < bars; i++) {
      const bh = 4 + Math.round((energy * 16 + ((i * 5) % 9)) * Math.max(0.25, energy));
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(w * 0.08 + i * 7, barY + 26 - bh / 2, 4, bh);
    }

    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillStyle = "#FBBF24";
    ctx.font = `900 ${Math.round(h * 0.036)}px Cairo, sans-serif`;
    const meta = `${speakerName || "الممثل"}${emotion ? ` (${emotion})` : ""}${outfitBadge ? ` · 👗 ${outfitBadge}` : ""}`;
    ctx.fillText(meta, w * 0.92, barY + Math.round(h * 0.055));

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(h * 0.042)}px Cairo, sans-serif`;
    const lines = wrapLines(ctx, lineAr, w * 0.82);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, w * 0.92, barY + Math.round(h * 0.115) + idx * Math.round(h * 0.052));
    });
    ctx.restore();
  }

  function drawLetterbox(ctx, w, h, sceneTitle) {
    const lh = Math.round(h * 0.055);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, lh);
    ctx.fillRect(0, h - lh, w, lh);
    if (sceneTitle) {
      ctx.fillStyle = "rgba(253, 230, 138, 0.85)";
      ctx.font = `700 ${Math.round(h * 0.025)}px Cairo, sans-serif`;
      ctx.textAlign = "right";
      ctx.fillText(`🎬 كميت سينما AI · ${sceneTitle}`, w - 16, lh - 8);
    }
  }

  function stopPlayback() {
    playing = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.KEMET_AUDIO?.stopAll();
  }

  /* =========================================================================
   * PLAY FULL EPISODE OR SINGLE SCENE ON CANVAS (+ OPTIONAL VIDEO RECORDING!)
   * ========================================================================= */
  async function playEpisode({ canvas, project, scenesToPlay, onStatus, recordVideo = false }) {
    stopPlayback();
    playing = true;

    const ratio = project.aspectRatio || "16:9";
    canvas.width = ratio === "9:16" ? 540 : ratio === "1:1" ? 720 : 960;
    canvas.height = ratio === "9:16" ? 960 : ratio === "1:1" ? 720 : 540;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    initParticles(w, h);

    // Optional MediaRecorder for direct video export!
    let recorder = null;
    const chunks = [];
    if (recordVideo && typeof MediaRecorder !== "undefined" && canvas.captureStream) {
      try {
        const videoStream = canvas.captureStream(25);
        const audioStream = window.KEMET_AUDIO?.getOutputStream();
        const combined = new MediaStream([
          ...videoStream.getVideoTracks(),
          ...(audioStream ? audioStream.getAudioTracks() : []),
        ]);
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : MediaRecorder.isTypeSupported("video/webm") ? "video/webm" : "";
        recorder = mime ? new MediaRecorder(combined, { mimeType: mime }) : new MediaRecorder(combined);
        recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        recorder.start(300);
      } catch (_) { recorder = null; }
    }

    const showTitleCard = async (heading, sub, durMs = 2200) => {
      const start = performance.now();
      return new Promise((resolve) => {
        const loop = () => {
          if (!playing) { resolve(); return; }
          const elapsed = performance.now() - start;
          const alpha = Math.min(1, elapsed / 450);
          ctx.fillStyle = "#060913";
          ctx.fillRect(0, 0, w, h);
          const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55);
          g.addColorStop(0, "rgba(245, 158, 11, 0.22)");
          g.addColorStop(1, "rgba(6, 9, 19, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.textAlign = "center";
          ctx.fillStyle = "#F59E0B";
          ctx.font = `900 ${Math.round(h * 0.085)}px Cairo, sans-serif`;
          ctx.fillText(heading, w / 2, h * 0.45);
          ctx.fillStyle = "#E2E8F0";
          ctx.font = `700 ${Math.round(h * 0.042)}px Cairo, sans-serif`;
          ctx.fillText(sub, w / 2, h * 0.56);
          ctx.fillStyle = "#94A3B8";
          ctx.font = `700 ${Math.round(h * 0.028)}px Cairo, sans-serif`;
          ctx.fillText("🏺 إنتاج استوديو كميت للسينما بالذكاء الصناعي (KEMET Cinema AI)", w / 2, h * 0.72);
          ctx.restore();
          drawLetterbox(ctx, w, h, project.seriesTitle);
          if (elapsed >= durMs) { resolve(); return; }
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      });
    };

    // 1. Intro Title Card
    onStatus?.("🎬 عرض تتر البداية...");
    window.KEMET_AUDIO?.playSfx("dramatic_boom");
    await showTitleCard(project.seriesTitle || "مسلسل كميت", project.episodeTitle || "الحلقة الأولى", 2300);

    // 2. Render Every Scene & Alternating Dialogue Line
    const chars = project.characters || [];
    const luts = window.KEMET_CATALOG?.COLOR_LUTS || [];

    for (let si = 0; si < scenesToPlay.length; si++) {
      if (!playing) break;
      const sc = scenesToPlay[si];
      const lut = luts.find((x) => x.id === (sc.colorLut || project.colorLut)) || luts[0];
      window.KEMET_AUDIO?.startMusicMood(sc.musicMood || project.musicMood || "drama_tense");
      if (sc.sfxCue && sc.sfxCue !== "none") window.KEMET_AUDIO?.playSfx(sc.sfxCue);

      const bgImg = await loadImageCached(sc.sceneImage || "");
      const dialogue = Array.isArray(sc.dialogue) && sc.dialogue.length
        ? sc.dialogue
        : [{ charId: chars[0]?.id || "", lineAr: sc.title || "مشهد سينمائي صامت", emotion: "" }];

      for (let di = 0; di < dialogue.length; di++) {
        if (!playing) break;
        const ln = dialogue[di];
        const speaker = chars.find((c) => c.id === ln.charId) || chars[0];
        const partner = chars.find((c) => c.id !== speaker?.id) || null;

        // Pick scene-specific wardrobe photo if generated for this character in this scene!
        const spWardrobeImgUrl = sc.wardrobeImages?.[speaker?.id] || speaker?.photo || "";
        const ptWardrobeImgUrl = partner ? (sc.wardrobeImages?.[partner.id] || partner.photo || "") : "";
        const spImg = await loadImageCached(spWardrobeImgUrl);
        const ptImg = await loadImageCached(ptWardrobeImgUrl);
        const outfitLabel = sc.outfitOverrides?.[speaker?.id] || speaker?.defaultOutfit || "";

        onStatus?.(`🎥 ${sc.title} · يتحدث الآن: ${speaker?.name || "الممثل"} (${di + 1}/${dialogue.length})`);

        let lineActive = true;
        let tick = 0;
        const t0 = performance.now();

        const renderFrame = () => {
          if (!playing || !lineActive) return;
          tick++;
          const elapsed = (performance.now() - t0) / 1000;
          const energy = window.KEMET_AUDIO?.getVoiceEnergy() || 0;

          ctx.save();
          ctx.filter = lut?.filter || "none";
          ctx.fillStyle = "#0B1120";
          ctx.fillRect(0, 0, w, h);

          // Camera motion calculation
          const cam = sc.cameraMove || "slow_zoom_in";
          let zoom = 1.04 + Math.min(0.14, elapsed * 0.025);
          let panX = 0;
          let panY = 0;
          if (cam === "zoom_out") zoom = Math.max(1.0, 1.18 - elapsed * 0.03);
          else if (cam === "pan_left") panX = -Math.min(40, elapsed * 10);
          else if (cam === "pan_right") panX = Math.min(40, elapsed * 10);
          else if (cam === "dolly_dramatic") zoom = 1.02 + Math.min(0.22, elapsed * 0.05);
          else if (cam === "handheld_action" || sc.weatherVfx === "action_shake") {
            panX = Math.sin(tick * 0.7) * 5;
            panY = Math.cos(tick * 0.9) * 4;
          }

          // Speaking breathing + head nod micro-motion synced to voice amplitude!
          const speakZoom = zoom + energy * 0.022;
          const speakBobY = panY - energy * 5.5;

          if (sc.shotType === "two_shot" && partner) {
            // Two-Shot: Both characters in frame talking & reacting to each other!
            const half = w / 2;
            ctx.save();
            ctx.beginPath(); ctx.rect(0, 0, half - 2, h); ctx.clip();
            if (spImg) drawCover(ctx, spImg, 0, 0, half, h, speakZoom, panX, speakBobY);
            else drawActorPlaceholder(ctx, speaker, 0, 0, half, h, energy);
            ctx.restore();

            ctx.save();
            ctx.beginPath(); ctx.rect(half + 2, 0, half, h); ctx.clip();
            ctx.filter = `${lut?.filter || ""} brightness(0.76)`;
            if (ptImg) drawCover(ctx, ptImg, half, 0, half, h, 1.03, -panX * 0.5, 0);
            else drawActorPlaceholder(ctx, partner, half, 0, half, h, 0.05);
            ctx.restore();

            // Golden cinematic split divider
            ctx.fillStyle = "#F59E0B";
            ctx.fillRect(half - 2, 0, 4, h);
          } else {
            // Single Shot / Close-Up Reverse-Shot on active speaker!
            if (spImg) {
              drawCover(ctx, spImg, 0, 0, w, h, speakZoom, panX, speakBobY);
            } else if (bgImg) {
              drawCover(ctx, bgImg, 0, 0, w, h, speakZoom, panX, speakBobY);
            } else {
              drawActorPlaceholder(ctx, speaker, 0, 0, w, h, energy);
            }
          }
          ctx.restore();

          // LUT Color Grade Tints
          if (lut?.tint) { ctx.fillStyle = lut.tint; ctx.fillRect(0, 0, w, h); }
          if (lut?.warm) { ctx.fillStyle = lut.warm; ctx.fillRect(0, 0, w, h); }

          // Live Particle VFX
          drawVfx(ctx, sc.weatherVfx, w, h, tick);

          // Cinema Letterbox + Captions
          drawLetterbox(ctx, w, h, `${sc.title} · ${sc.location || ""}`);
          drawSubtitleBar(ctx, speaker?.name, ln.lineAr, ln.emotion, outfitLabel, w, h, energy);

          rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);
        await window.KEMET_AUDIO?.speakCharacterLine(ln.lineAr, speaker?.voiceId || "M01", ln.acousticEnv || "normal", ln.customAudio || "");
        lineActive = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    }

    // 3. Outro Credits Card
    window.KEMET_AUDIO?.stopMusic();
    if (playing) {
      onStatus?.("🎞️ تتر النهاية...");
      await showTitleCard("النهاية — يتبع في الحلقة القادمة", `بطولة: ${chars.map((c) => c.name).join(" · ")}`, 2000);
    }

    playing = false;

    // Finalize & Download Video Recording if requested
    if (recorder && recorder.state !== "inactive") {
      return await new Promise((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `kemet-episode-${project.episodeNumber || 1}.webm`;
          a.click();
          onStatus?.("✅ تم تصدير وحفظ فيديو الحلقة بنجاح على جهازك!");
          resolve({ exported: true, sizeKb: Math.round(blob.size / 1024) });
        };
        recorder.stop();
      });
    }

    onStatus?.("✅ انتهى عرض الحلقة بنجاح!");
    return { exported: false };
  }

  window.KEMET_ENGINE = {
    playEpisode,
    stopPlayback,
    isPlaying: () => playing,
  };
})();
