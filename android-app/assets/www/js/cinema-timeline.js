/* =========================================================================
 * 🎞️ محرك خط الزمن متعدد التراكات (4-Track Pro NLE + Live Playhead Scrubber)
 *    js/cinema-timeline.js (KEMET Cinema AI v4.0 WORLD-CLASS)
 * - Scrubbable Playhead Slider jumping instantaneously across scenes!
 * - Zero Mobile Overflow (clean proportional clips inside any viewport width!)
 * - Interactive Drag & Drop Stage Composer (Touch & Mouse)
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
    const playheadVal = scenes.length > 1 ? Math.round((selectedIdx / (scenes.length - 1)) * 100) : 0;

    const videoTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const hasMp4 = !!s.aiVideoUrl;
      return `<button type="button" class="nle-clip nle-vid ${i === selectedIdx ? "active" : ""}" data-idx="${i}" style="flex:${dur}">
        <span>🎬 م${i + 1}: ${esc((s.title || "").replace(/^المشهد\s*\d+\s*:\s*/, "").slice(0, 14))}</span>
        <small>${dur}ث ${hasMp4 ? "· MP4" : ""}</small>
      </button>`;
    }).join("");

    const dialTrack = scenes.map((s, i) => {
      const dur = estimateSceneSec(s);
      const bars = Array.from({ length: 8 }, (_, k) => `<i style="height:${4 + ((k * 7 + i * 5) % 10)}px"></i>`).join("");
      return `<button type="button" class="nle-clip nle-dial ${i === selectedIdx ? "active" : ""}" data-idx="${i}" style="flex:${dur}">
        <span class="nle-wave">${bars}</span>
        <small>🎙️ ${(s.dialogue || []).length}</small>
      </button>`;
    }).join("");

    const musicTrack = scenes.map((s) => {
      const dur = estimateSceneSec(s);
      return `<div class="nle-clip nle-mus" style="flex:${dur}">
        <span>🎵 ${esc(s.musicMood || project.musicMood || "drama")} ${autoDucking ? "📉" : ""}</span>
      </div>`;
    }).join("");

    const vfxTrack = scenes.map((s) => {
      const dur = estimateSceneSec(s);
      return `<div class="nle-clip nle-vfx" style="flex:${dur}">
        <span>✨ ${esc(s.weatherVfx || "none")}</span>
      </div>`;
    }).join("");

    return `
      <div class="nle-wrap">
        <div class="nle-ruler">
          <span>🎞️ خط الزمن (٤ تراكات) · المدة: <strong>00:${String(totalSec).padStart(2, "0")}</strong></span>
          <span>المشهد الحالي: <strong>${selectedIdx + 1} / ${scenes.length}</strong></span>
        </div>
        <div class="nle-scrubber-row">
          <span style="font-size:0.74rem;color:#FDE68A;font-weight:800">⏩ مؤشر التشغيل</span>
          <input type="range" id="nlePlayheadSl" class="nle-scrubber" min="0" max="100" value="${playheadVal}" aria-label="مؤشر خط الزمن" />
          <span id="nlePlayheadLbl" style="font-size:0.74rem;color:#94A3B8;font-family:monospace">${playheadVal}%</span>
        </div>
        <div class="nle-row"><div class="nle-lbl">🎬 الفيديو</div><div class="nle-lane">${videoTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">🎙️ الحوار</div><div class="nle-lane">${dialTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">🎵 الموسيقى</div><div class="nle-lane">${musicTrack}</div></div>
        <div class="nle-row"><div class="nle-lbl">✨ المؤثرات</div><div class="nle-lane">${vfxTrack}</div></div>
      </div>
    `;
  }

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
