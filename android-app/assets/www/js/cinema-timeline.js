/* =========================================================================
 * 🎞️ محرك خط الزمن متعدد التراكات (4-Track Pro NLE) + محرر الكادر بالسحب
 *    js/cinema-timeline.js (KEMET Cinema AI v3.0 ULTRA)
 * - 4 Parallel Tracks (CapCut / Premiere style) with Time Ruler & Playhead:
 *     Track 1: Video / Scene Clips (Split, Reorder, Duration, AI MP4 Badge)
 *     Track 2: Dialogue Lines with Visual Audio Waveforms
 *     Track 3: Music Mood Track with Auto-Ducking Visual Dips
 *     Track 4: VFX, Dynamic Lighting & Karaoke Subtitle Markers
 * - Interactive Drag & Drop Stage Composer (move/scale/flip actors on canvas!)
 * ========================================================================= */
(function () {
  "use strict";

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function estimateSceneSec(sc) {
    const lines = sc?.dialogue || [];
    const base = lines.reduce((acc, l) => acc + Math.max(2, Math.min(7, Math.ceil((l.lineAr || "").length / 16))), 0);
    return Math.max(3, Number(sc.customDurationSec || base));
  }

  function render4TrackTimelineHtml(project, selectedIdx, autoDucking = true) {
    const scenes = project.scenes || [];
    const totalSec = scenes.reduce((acc, s) => acc + estimateSceneSec(s), 0) || 1;
    const ticks = [];
    for (let t = 0; t <= totalSec; t += Math.max(2, Math.ceil(totalSec / 8))) {
      ticks.push(`00:${String(t).padStart(2, "0")}`);
    }

    const videoTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const pct = Math.max(14, Math.round((dur / totalSec) * 100));
      const hasMp4 = !!s.aiVideoUrl;
      return `<button type="button" class="nle-clip nle-vid ${i === selectedIdx ? "active" : ""}" data-idx="${i}" style="flex:${pct}">
        <span>🎬 م${i + 1}: ${esc((s.title || "").slice(0, 16))}</span>
        <small>${dur}ث ${hasMp4 ? "· 🎥 MP4 AI" : ""}</small>
      </button>`;
    }).join("");

    const dialTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const pct = Math.max(14, Math.round((dur / totalSec) * 100));
      const bars = Array.from({ length: 10 }, (_, k) => `<i style="height:${6 + ((k * 7 + i * 5) % 14)}px"></i>`).join("");
      return `<button type="button" class="nle-clip nle-dial ${i === selectedIdx ? "active" : ""}" data-idx="${i}" style="flex:${pct}">
        <span class="nle-wave">${bars}</span>
        <small>🎙️ ${(s.dialogue || []).length} جمل</small>
      </button>`;
    }).join("");

    const musicTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const pct = Math.max(14, Math.round((dur / totalSec) * 100));
      return `<div class="nle-clip nle-mus" style="flex:${pct}">
        <span>🎵 ${esc(s.musicMood || project.musicMood || "drama")}</span>
        <small>${autoDucking ? "📉 Auto-Duck" : "ثابت"}</small>
      </div>`;
    }).join("");

    const vfxTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const pct = Math.max(14, Math.round((dur / totalSec) * 100));
      return `<div class="nle-clip nle-vfx" style="flex:${pct}">
        <span>✨ ${esc(s.weatherVfx || "none")} · 💡 ${esc(s.dynamicLight || "none")}</span>
      </div>`;
    }).join("");

    return `
      <div class="nle-wrap">
        <div class="nle-ruler">
          <span>⏱️ المدة التقديرية: <strong>00:${String(totalSec).padStart(2, "0")}</strong></span>
          <div class="nle-ticks">${ticks.map((tk) => `<span>${tk}</span>`).join("")}</div>
        </div>
        <div class="nle-row"><div class="nle-lbl">🎬 الفيديو</div><div class="nle-lane">${videoTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">🎙️ الحوار</div><div class="nle-lane">${dialTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">🎵 الموسيقى</div><div class="nle-lane">${musicTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">✨ المؤثرات</div><div class="nle-lane">${vfxTrack}</div></div>
      </div>
    `;
  }

  /* =========================================================================
   * INTERACTIVE DRAG-AND-DROP STAGE COMPOSER (Touch & Mouse!)
   * ========================================================================= */
  function attachStageDrag(canvas, getScene, getActorId, onUpdate) {
    if (!canvas) return;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    const getPos = (sc, cid) => {
      if (!sc.stagePos) sc.stagePos = {};
      if (!sc.stagePos[cid]) sc.stagePos[cid] = { x: 0, y: 0, scale: 1.0, flipX: false, brightness: 1.0 };
      return sc.stagePos[cid];
    };

    canvas.style.cursor = "grab";
    canvas.onpointerdown = (ev) => {
      const sc = getScene();
      const cid = getActorId();
      if (!sc || !cid) return;
      dragging = true;
      canvas.style.cursor = "grabbing";
      const p = getPos(sc, cid);
      startX = ev.clientX;
      startY = ev.clientY;
      origX = p.x || 0;
      origY = p.y || 0;
      try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    };

    canvas.onpointermove = (ev) => {
      if (!dragging) return;
      const sc = getScene();
      const cid = getActorId();
      if (!sc || !cid) return;
      const rect = canvas.getBoundingClientRect();
      const dx = ((ev.clientX - startX) / Math.max(1, rect.width)) * 220;
      const dy = ((ev.clientY - startY) / Math.max(1, rect.height)) * 220;
      const p = getPos(sc, cid);
      p.x = Math.max(-180, Math.min(180, Math.round(origX + dx)));
      p.y = Math.max(-140, Math.min(140, Math.round(origY + dy)));
      onUpdate?.(p);
    };

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
    };
    canvas.onpointerup = endDrag;
    canvas.onpointercancel = endDrag;
  }

  window.KEMET_TIMELINE = {
    estimateSceneSec,
    render4TrackTimelineHtml,
    attachStageDrag,
  };
})();
