import { celebrate, discourage, playRewardSound } from "../feedback.js";
import { addScore, getScore, saveSkillResult } from "../progress.js";
import { speak, stopSpeaking } from "../speech.js";

export const STATION_SCORE_MAX = 100;
export const STATION_SCORE_MIN = 60;
export const STATION_MISS_PENALTY = 5;

export function calcStationScore(mistakes) {
  return Math.max(STATION_SCORE_MIN, STATION_SCORE_MAX - Math.max(0, mistakes) * STATION_MISS_PENALTY);
}

export function starsFromScore(score) {
  if (score >= 90) return 3;
  if (score >= 75) return 2;
  return 1;
}

export function scoreComment(score) {
  if (score >= 100) return "满分！太棒了！";
  if (score >= 90) return "非常棒！";
  if (score >= 75) return "不错，再练一次会更好！";
  return "完成啦！继续加油！";
}

export function renderScorePanel({ score, bestScore, unitAverage, sections = [] }) {
  return `
    <div class="f-score-panel">
      <div class="f-score-num">${score}<small>分</small></div>
      <p class="f-score-comment">${scoreComment(score)}</p>
      ${bestScore ? `<p class="f-score-best">最高分 ${bestScore} 分</p>` : ""}
      ${
        sections.length
          ? `<div class="f-score-sections">
              <strong>各小节得分</strong>
              ${sections
                .map(
                  (item) => `
                    <div class="f-score-section ${item.current ? "is-current" : ""}">
                      <span>${item.icon} ${item.label}</span>
                      <b>${item.score ? `${item.score} 分` : "未完成"}</b>
                    </div>`,
                )
                .join("")}
            </div>`
          : ""
      }
      ${unitAverage ? `<p class="f-score-unit">本关平均分 ${unitAverage} 分</p>` : ""}
    </div>
  `;
}

export function createUnitHub(container, { storageKey, unitId, stations, titleAllDone, onScoreChange, onBackToTown, renderStation }) {
  let activeStation = null;
  let disposed = false;
  let stationMistakes = 0;
  const scoreKey = `${storageKey}-score`;

  function readProgress() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    } catch {
      return {};
    }
  }

  function getStationStars(stationId) {
    return Number(readProgress()[stationId]) || 0;
  }

  function readScores() {
    try {
      return JSON.parse(localStorage.getItem(scoreKey) || "{}") || {};
    } catch {
      return {};
    }
  }

  function getStationScore(stationId) {
    return Number(readScores()[stationId]) || 0;
  }

  function saveStationScore(stationId, score) {
    const data = readScores();
    data[stationId] = Math.max(Number(data[stationId]) || 0, score);
    localStorage.setItem(scoreKey, JSON.stringify(data));
  }

  function unitAverageScore() {
    const scores = stations.map((s) => getStationScore(s.id)).filter((n) => n > 0);
    if (scores.length < stations.length) return 0;
    return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
  }

  function saveStationDone(stationId, stars = 3) {
    const data = readProgress();
    data[stationId] = Math.max(Number(data[stationId]) || 0, stars);
    localStorage.setItem(storageKey, JSON.stringify(data));
    const station = stations.find((s) => s.id === stationId);
    if (station?.skill) saveSkillResult(unitId, station.skill, stars);
  }

  function allDone() {
    const data = readProgress();
    return stations.every((s) => (Number(data[s.id]) || 0) > 0);
  }

  function givePoints(points, toastText) {
    addScore(points);
    onScoreChange?.(getScore());
    celebrate(points);
    if (toastText) {
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = toastText;
    }
  }

  function gentleHint(hintText) {
    discourage();
    if (hintText) {
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = hintText;
    }
  }

  function gentleMiss(hintText) {
    stationMistakes += 1;
    gentleHint(hintText);
  }

  function spawnConfetti(host) {
    if (!host) return;
    const emojis = ["⭐", "🎉", "✨", "💖", "🎈"];
    for (let i = 0; i < 12; i += 1) {
      const el = document.createElement("span");
      el.className = "f-confetti";
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${12 + Math.random() * 76}%`;
      el.style.animationDelay = `${Math.random() * 0.35}s`;
      host.appendChild(el);
      window.setTimeout(() => el.remove(), 1400);
    }
  }

  function renderStationBar() {
    const bar = container.querySelector("[data-station-bar]");
    if (!bar) return;
    bar.innerHTML = stations
      .map((s) => {
        const stars = getStationStars(s.id);
        const isActive = activeStation === s.id;
        return `
          <button class="f-station-pill ${isActive ? "is-active" : ""} ${stars ? "is-done" : ""}" data-open-station="${s.id}" type="button">
            <span class="f-pill-icon">${s.icon}</span>
            <span class="f-pill-text">${s.label}</span>
            <span class="f-pill-star">${stars ? "★" : "☆"}</span>
          </button>
        `;
      })
      .join("");
    bar.querySelectorAll("[data-open-station]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openStation(btn.dataset.openStation);
      });
    });
  }

  function getOverlay() {
    return container.querySelector("[data-overlay]");
  }

  function closeStation() {
    stopSpeaking();
    activeStation = null;
    const overlay = getOverlay();
    if (overlay) {
      overlay.hidden = true;
      overlay.innerHTML = "";
    }
    renderStationBar();
  }

  function modalShell(title, subtitle, bodyHtml, currentId) {
    const done = getStationStars(currentId) > 0;
    return `
      <div class="f-modal" role="dialog" aria-label="${title}">
        <div class="f-modal-head">
          <div>
            <h3>${title}</h3>
            <small>${subtitle}</small>
          </div>
          <div class="f-modal-head-right">
            ${done ? `<span class="f-done-badge">已完成 ★</span>` : ""}
            <button class="f-close-btn" data-close-station type="button" aria-label="返回舞台">✕</button>
          </div>
        </div>
        <div class="f-modal-body">${bodyHtml}</div>
      </div>
    `;
  }

  function bindClose(overlay) {
    overlay.querySelector("[data-close-station]")?.addEventListener("click", closeStation);
    overlay.querySelector("[data-next-station]")?.addEventListener("click", (e) => {
      openStation(e.currentTarget.dataset.nextStation);
    });
    overlay.querySelector("[data-back-town]")?.addEventListener("click", () => {
      stopSpeaking();
      onBackToTown?.();
    });
  }

  function showStationComplete(overlay, stationId, msg) {
    const score = calcStationScore(stationMistakes);
    const stars = starsFromScore(score);
    saveStationDone(stationId, stars);
    saveStationScore(stationId, score);
    renderStationBar();
    const idx = stations.findIndex((s) => s.id === stationId);
    const nextStation = idx >= 0 && idx < stations.length - 1 ? stations[idx + 1] : null;
    const unitAverage = allDone() ? unitAverageScore() : 0;
    const sections = stations.map((item) => ({
      icon: item.icon,
      label: item.label,
      score: getStationScore(item.id),
      current: item.id === stationId,
    }));
    overlay.innerHTML = modalShell(
      "🎉 闯关结束",
      msg,
      `
        <div class="f-complete-box">
          ${renderScorePanel({
            score,
            bestScore: getStationScore(stationId),
            unitAverage,
            sections,
          })}
          <div class="f-complete-stars">${"★ ".repeat(stars).trim()}</div>
          <p>${allDone() ? titleAllDone : "继续挑战下一个活动吧。"}</p>
          <div class="f-actions-center">
            <button class="game-btn" data-replay-station type="button">再玩一次</button>
            ${
              nextStation
                ? `<button class="game-btn primary" data-next-station="${nextStation.id}" type="button">下一关：${nextStation.icon} ${nextStation.label} →</button>`
                : `<button class="game-btn primary" data-back-town type="button">回到小镇 🏡</button>`
            }
          </div>
        </div>
      `,
      stationId,
    );
    bindClose(overlay);
    overlay.querySelector("[data-replay-station]")?.addEventListener("click", () => openStation(stationId));
    spawnConfetti(overlay.querySelector(".f-modal"));
    playRewardSound();
    speak("Well done!");
  }

  function openStation(stationId) {
    stopSpeaking();
    stationMistakes = 0;
    activeStation = stationId;
    renderStationBar();
    const overlay = getOverlay();
    if (!overlay) return;
    overlay.hidden = false;
    renderStation(stationId, overlay, ctx);
  }

  const ctx = {
    isDisposed: () => disposed,
    getActiveStation: () => activeStation,
    givePoints,
    gentleMiss,
    gentleHint,
    spawnConfetti,
    modalShell,
    bindClose,
    showStationComplete,
    saveStationDone,
    renderStationBar,
    openStation,
    closeStation,
  };

  renderStationBar();

  return {
    openStation,
    closeStation,
    dispose() {
      disposed = true;
      stopSpeaking();
    },
  };
}

export function bindTraceCanvas(overlay, clearSelector) {
  const canvas = overlay.querySelector("[data-canvas]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "#fff4c2";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  let drawing = false;
  const point = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener("pointerdown", (ev) => {
    drawing = true;
    canvas.setPointerCapture?.(ev.pointerId);
    const p = point(ev);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!drawing) return;
    const p = point(ev);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  canvas.addEventListener("pointerup", () => { drawing = false; });
  canvas.addEventListener("pointercancel", () => { drawing = false; });
  if (clearSelector) {
    overlay.querySelector(clearSelector)?.addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  }
}
