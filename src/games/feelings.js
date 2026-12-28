import { propSVG } from "../art.js";
import { celebrate, discourage, playCorrectSound, playRewardSound, playWrongSound } from "../feedback.js";
import { addScore, clearWeakWord, getScore, markWeakWord, saveSkillResult } from "../progress.js";
import { speak, stopSpeaking } from "../speech.js";
import { shuffle } from "../utils.js";
import { calcStationScore, renderScorePanel, starsFromScore } from "./unit-ui.js";

const STORAGE_KEY = "english-town-feelings-v1";

export const FEELINGS_LIST = [
  { id: "happy", en: "happy", zh: "高兴的", sfx: "Ha ha!", line: "Happy, happy. Ha ha!", color: "#ffd24c", bg: "#fff8d6", sprite: "/sprites/prop-happy.webp" },
  { id: "sad", en: "sad", zh: "难过的", sfx: "Boohoo!", line: "Sad, sad. Boohoo!", color: "#7fb4e8", bg: "#eaf3ff", sprite: "/sprites/prop-sad.webp" },
  { id: "angry", en: "angry", zh: "生气的", sfx: "Grrr, grrr!", line: "Angry, angry. Grrr, grrr!", color: "#ff7a61", bg: "#ffeae4", sprite: "/sprites/prop-angry.webp" },
  { id: "tired", en: "tired", zh: "疲倦的", sfx: "Phew!", line: "Tired, tired. Phew!", color: "#b197e6", bg: "#f2ecff", sprite: "/sprites/prop-tired.webp" },
  { id: "hungry", en: "hungry", zh: "饿的", sfx: "Yum!", line: "Hungry, hungry. Yum!", color: "#ffa857", bg: "#fff1e2", sprite: "/sprites/prop-hungry.webp" },
];

const FEELING_MAP = Object.fromEntries(FEELINGS_LIST.map((f) => [f.id, f]));

const FULL_CHANT_TEXT = FEELINGS_LIST.map((f) => f.line).join(" ");

// PDF p.8–9 stage story panels
const STORY_PANELS = [
  { id: "happy", en: "Look! She is happy.", zh: "看！她很高兴。", speaker: "Duoduo", matchLabel: "She is happy." },
  { id: "sad", en: "She is sad.", zh: "她很难过。", speaker: "Emma", matchLabel: "She is sad." },
  { id: "angry", en: "She is angry!", zh: "她生气了！", speaker: "Taotao", matchLabel: "She is angry." },
  { id: "tired", en: "She is tired.", zh: "她累了。", speaker: "Toby", matchLabel: "She is tired." },
  { id: "finale", en: "It's fun! It's a nice show!", zh: "真有趣！真精彩的演出！", speaker: "Everyone", matchLabel: null },
];

// PDF p.10 winding board game (Start -> Finish, 8 kid spaces practicing He / She)
const BOARD_SPACES = [
  { id: 1, gender: "he", feeling: "tired", pronounLabel: "He is", full: "He is tired." },
  { id: 2, gender: "she", feeling: "happy", pronounLabel: "She is", full: "She is happy." },
  { id: 3, gender: "he", feeling: "hungry", pronounLabel: "He is", full: "He is hungry." },
  { id: 4, gender: "he", feeling: "sad", pronounLabel: "He is", full: "He is sad." },
  { id: 5, gender: "she", feeling: "angry", pronounLabel: "She is", full: "She is angry." },
  { id: 6, gender: "she", feeling: "hungry", pronounLabel: "She is", full: "She is hungry." },
  { id: 7, gender: "he", feeling: "happy", pronounLabel: "He is", full: "He is happy." },
  { id: 8, gender: "she", feeling: "sad", pronounLabel: "She is", full: "She is sad." },
];

// PDF p.12 Let's explore! chat scenes
const EXPLORE_OPTIONS = [
  { code: "a", id: "hungry", zh: "饿的" },
  { code: "b", id: "happy", zh: "高兴的" },
  { code: "c", id: "sad", zh: "难过的" },
  { code: "d", id: "tired", zh: "疲倦的" },
];

const EXPLORE_CHATS = [
  {
    id: "c1",
    answer: "tired",
    audio: "It's seven o'clock. I want to go to bed.",
    zh: "七点了，我想去睡觉。",
    messages: [
      { speaker: "Junjun", side: "left", text: "It's seven o'clock. I want to go to bed.", blank: true, clue: "🕖🛏️" },
    ],
  },
  {
    id: "c2",
    answer: "happy",
    audio: "Happy birthday, Kate! Thank you, Grandpa.",
    zh: "凯特，生日快乐！——谢谢爷爷！",
    messages: [
      { speaker: "Grandpa", side: "left", text: "Happy birthday, Kate!", clue: "🎂" },
      { speaker: "Kate", side: "right", text: "Thank you, Grandpa.", blank: true },
    ],
  },
  {
    id: "c3",
    answer: "hungry",
    audio: "Time for dinner! Wow!",
    zh: "吃晚饭啦！——哇！",
    messages: [
      { speaker: "Sally", side: "left", text: "Time for dinner!", photo: "🍱🍲🥟" },
      { speaker: "Chenchen", side: "right", text: "Wow!", blank: true },
    ],
  },
  {
    id: "c4",
    answer: "sad",
    audio: "How are you, Danny?",
    zh: "丹尼，你还好吗？——手臂打石膏了",
    messages: [
      { speaker: "Jiajia", side: "left", text: "How are you, Danny?" },
      { speaker: "Danny", side: "right", text: "", photo: "🤕🩹", photoLabel: "手臂受伤了", blank: true },
    ],
  },
];

// PDF p.10 Fun with ABCs
const ABC_CARDS = [
  {
    letter: "A",
    lower: "a",
    word: "apple",
    zh: "苹果",
    emoji: "🍎",
    chant: "This is an apple, a, a, apple.",
    color: "#57b846",
    bg: "#eefbe9",
  },
  {
    letter: "B",
    lower: "b",
    word: "boy",
    zh: "男孩",
    emoji: "👦",
    chant: "This is a boy, b, b, boy.",
    color: "#3f9cf5",
    bg: "#ebf5ff",
  },
];

export const STATIONS = [
  { id: "chant", icon: "🎵", label: "歌谣学词", page: "P.7", skill: "listen" },
  { id: "story", icon: "🎭", label: "剧场故事", page: "P.8-9", skill: "speak" },
  { id: "board", icon: "🎲", label: "棋盘游戏", page: "P.10", skill: "speak" },
  { id: "wheel", icon: "🎡", label: "表情转盘", page: "P.11", skill: "speak" },
  { id: "explore", icon: "💬", label: "情景表情", page: "P.12", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", page: "P.10", skill: "write" },
];

// ---------- progress helpers ----------
function readStationProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveStationDone(stationId, stars = 3) {
  const data = readStationProgress();
  data[stationId] = Math.max(Number(data[stationId]) || 0, stars);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  const station = STATIONS.find((s) => s.id === stationId);
  if (station?.skill) saveSkillResult("feelings", station.skill, stars);
}

export function getStationStars(stationId) {
  return Number(readStationProgress()[stationId]) || 0;
}

const SCORE_KEY = `${STORAGE_KEY}-score`;

function readStationScores() {
  try {
    return JSON.parse(localStorage.getItem(SCORE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function getStationScore(stationId) {
  return Number(readStationScores()[stationId]) || 0;
}

function saveStationScore(stationId, score) {
  const data = readStationScores();
  data[stationId] = Math.max(Number(data[stationId]) || 0, score);
  localStorage.setItem(SCORE_KEY, JSON.stringify(data));
}

function unitAverageScore() {
  const scores = STATIONS.map((s) => getStationScore(s.id)).filter((n) => n > 0);
  if (scores.length < STATIONS.length) return 0;
  return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
}

export function areAllStationsDone() {
  const data = readStationProgress();
  return STATIONS.every((s) => (Number(data[s.id]) || 0) > 0);
}

// ---------- custom cute SVGs ----------
// Chinese opera / stage performer inspired by PDF p.8
function operaPerformerSVG(mood) {
  const face = {
    happy: `
      <path d="M58 62 Q64 56 70 62" stroke="#3b2621" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M90 62 Q96 56 102 62" stroke="#3b2621" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M68 78 Q80 88 92 78" stroke="#c94b4b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="56" cy="72" r="6" fill="#ff9fb2" opacity="0.55"/>
      <circle cx="104" cy="72" r="6" fill="#ff9fb2" opacity="0.55"/>
      <!-- cute bamboo flute -->
      <rect x="78" y="77" width="66" height="7" rx="3.5" fill="#9c6239" transform="rotate(-7 78 77)"/>
      <circle cx="98" cy="79" r="1.7" fill="#f7e3c3"/>
      <circle cx="108" cy="78" r="1.7" fill="#f7e3c3"/>
      <circle cx="118" cy="76.5" r="1.7" fill="#f7e3c3"/>
      <circle cx="128" cy="75.5" r="1.7" fill="#f7e3c3"/>
    `,
    sad: `
      <path d="M57 59 Q64 55 71 61" stroke="#3b2621" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M89 61 Q96 55 103 59" stroke="#3b2621" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="67" r="3.5" fill="#3b2621"/>
      <circle cx="96" cy="67" r="3.5" fill="#3b2621"/>
      <path d="M62 72 Q60 79 63 82 Q66 79 64 72 Z" fill="#63b3ff"/>
      <path d="M69 83 Q80 74 91 83" stroke="#9e4747" stroke-width="3" fill="none" stroke-linecap="round"/>
    `,
    angry: `
      <path d="M55 57 L72 64" stroke="#3b2621" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M105 57 L88 64" stroke="#3b2621" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="64" cy="68" r="3.5" fill="#3b2621"/>
      <circle cx="96" cy="68" r="3.5" fill="#3b2621"/>
      <path d="M69 83 Q80 75 91 83" stroke="#b53333" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M114 38 L120 30 L122 39 L131 41 L122 44 L120 53 L115 44 L106 42 Z" fill="#ff5a5a"/>
    `,
    tired: `
      <path d="M57 60 Q64 58 70 61" stroke="#3b2621" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M90 61 Q96 58 103 60" stroke="#3b2621" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M58 67 Q64 71 70 67" stroke="#3b2621" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M90 67 Q96 71 102 67" stroke="#3b2621" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="80" cy="82" rx="8" ry="10" fill="#a84c56" stroke="#3b2621" stroke-width="2"/>
      <path d="M40 50 Q35 60 40 62 Q45 60 40 50 Z" fill="#82cfff"/>
    `,
  };

  if (mood === "finale") {
    return `
      <svg viewBox="0 0 220 140" class="opera-svg">
        <defs>
          <radialGradient id="stageGlow" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#ffe785" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#7c1d3e" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="220" height="140" rx="18" fill="#8a2346"/>
        <rect width="220" height="140" rx="18" fill="url(#stageGlow)"/>
        <rect x="0" y="108" width="220" height="32" fill="#d9893d"/>
        ${[36, 84, 132, 180]
          .map(
            (cx) => `
          <g transform="translate(${cx - 24}, 24) scale(0.32)">
            <circle cx="80" cy="58" r="30" fill="#ffe1c8"/>
            <path d="M48 56 Q80 18 112 56 Q106 30 80 28 Q54 30 48 56Z" fill="#2d201c"/>
            <circle cx="52" cy="38" r="12" fill="#2d201c"/>
            <circle cx="108" cy="38" r="12" fill="#2d201c"/>
            <circle cx="80" cy="40" r="3" fill="#ff5252"/>
            <path d="M45 92 L115 92 L126 190 L34 190 Z" fill="#2e9b77"/>
            <path d="M52 92 L80 118 L108 92 L126 130 L108 138 L80 120 L52 138 L34 130 Z" fill="#f17b35"/>
            <path d="M68 68 Q80 78 92 68" stroke="#c94b4b" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M36 92 Q12 68 8 44" stroke="#f17b35" stroke-width="14" stroke-linecap="round" fill="none"/>
            <path d="M124 92 Q148 68 152 44" stroke="#f17b35" stroke-width="14" stroke-linecap="round" fill="none"/>
          </g>`,
          )
          .join("")}
        <text x="20" y="28" font-size="18">⭐</text>
        <text x="184" y="26" font-size="18">✨</text>
        <text x="104" y="22" font-size="18">🎉</text>
        <text x="64" y="128" font-size="22">👏👏👏</text>
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 160 150" class="opera-svg">
      <defs>
        <linearGradient id="spot-${mood}" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#fff4b8" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#ffe78c" stop-opacity="0.1"/>
        </linearGradient>
      </defs>
      <rect width="160" height="150" rx="18" fill="#6b2342"/>
      <polygon points="56,0 104,0 148,150 12,150" fill="url(#spot-${mood})"/>
      <rect x="0" y="128" width="160" height="22" fill="#d9893d"/>
      <!-- hair buns -->
      <circle cx="52" cy="36" r="14" fill="#2d201c"/>
      <circle cx="108" cy="36" r="14" fill="#2d201c"/>
      <circle cx="52" cy="36" r="6" fill="#ff7d57"/>
      <circle cx="108" cy="36" r="6" fill="#ff7d57"/>
      <!-- robe -->
      <path d="M52 92 L108 92 L120 138 L40 138 Z" fill="#2b9b74"/>
      <path d="M56 92 L80 112 L104 92 L114 114 L94 128 L66 128 L46 114 Z" fill="#f27a34"/>
      ${
        mood === "angry"
          ? `<path d="M56 98 L40 114 L52 122" stroke="#f27a34" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
             <path d="M104 98 L120 114 L108 122" stroke="#f27a34" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
          : mood === "tired"
          ? `<path d="M104 98 L108 82 L94 80" stroke="#f27a34" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
          : ""
      }
      <!-- head -->
      <ellipse cx="80" cy="64" rx="31" ry="29" fill="#ffe4cd"/>
      <path d="M49 58 Q56 29 80 29 Q104 29 111 58 Q96 42 80 46 Q64 42 49 58Z" fill="#2d201c"/>
      <circle cx="80" cy="48" r="2.8" fill="#e84057"/>
      ${face[mood] || face.happy}
    </svg>
  `;
}

// Boy / Girl kid face SVG for PDF p.10 Board Game (He vs She is super clear!)
function kidFaceSVG(gender, feeling) {
  const isBoy = gender === "he";
  const hair = isBoy
    ? `<path d="M18 40 Q20 14 44 14 Q68 14 70 40 Q62 28 52 32 Q44 22 36 32 Q26 28 18 40Z" fill="#7a4c2d"/>`
    : `<circle cx="14" cy="44" r="10" fill="#4f3326"/><circle cx="74" cy="44" r="10" fill="#4f3326"/>
       <circle cx="18" cy="36" r="4" fill="#ff7fa3"/><circle cx="70" cy="36" r="4" fill="#ff7fa3"/>
       <path d="M18 40 Q20 14 44 14 Q68 14 70 40 Q56 27 44 33 Q32 27 18 40Z" fill="#4f3326"/>`;

  const expr = {
    happy: `
      <path d="M30 44 Q34 39 38 44" stroke="#2d201c" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M50 44 Q54 39 58 44" stroke="#2d201c" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M34 54 Q44 65 54 54 Z" fill="#e6536b"/>
      <circle cx="28" cy="52" r="4" fill="#ff9fb2" opacity="0.6"/>
      <circle cx="60" cy="52" r="4" fill="#ff9fb2" opacity="0.6"/>
    `,
    sad: `
      <path d="M29 41 L38 44" stroke="#2d201c" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M59 41 L50 44" stroke="#2d201c" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="34" cy="47" r="2.8" fill="#2d201c"/>
      <circle cx="54" cy="47" r="2.8" fill="#2d201c"/>
      <path d="M31 50 Q29 56 32 58 Q35 56 33 50Z" fill="#4faeff"/>
      <path d="M55 50 Q53 56 56 58 Q59 56 57 50Z" fill="#4faeff"/>
      <path d="M36 59 Q44 52 52 59" stroke="#9e4747" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    `,
    angry: `
      <path d="M27 38 L39 43" stroke="#2d201c" stroke-width="3" stroke-linecap="round"/>
      <path d="M61 38 L49 43" stroke="#2d201c" stroke-width="3" stroke-linecap="round"/>
      <circle cx="34" cy="47" r="2.8" fill="#2d201c"/>
      <circle cx="54" cy="47" r="2.8" fill="#2d201c"/>
      <path d="M35 59 Q44 52 53 59" stroke="#c93636" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    `,
    tired: `
      <path d="M29 45 Q34 48 39 45" stroke="#2d201c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M49 45 Q54 48 59 45" stroke="#2d201c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="44" cy="57" rx="5.5" ry="6.5" fill="#d96b73"/>
      <text x="64" y="28" font-size="11" fill="#7c63c4" font-weight="800">z</text>
    `,
    hungry: `
      <circle cx="34" cy="45" r="3" fill="#2d201c"/>
      <circle cx="54" cy="45" r="3" fill="#2d201c"/>
      <path d="M36 56 Q44 61 52 56" stroke="#b84a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="70" cy="22" r="11" fill="#fff" stroke="#ffa857" stroke-width="2"/>
      <text x="63" y="27" font-size="12">🍚</text>
    `,
  };

  return `
    <svg viewBox="0 0 88 88" class="kid-face-svg">
      <circle cx="44" cy="44" r="41" fill="${isBoy ? "#dff0ff" : "#ffe6f0"}" stroke="${isBoy ? "#5ea6f0" : "#f28cb1"}" stroke-width="3"/>
      <!-- shirt -->
      <path d="M24 80 Q44 68 64 80" fill="${isBoy ? "#4d9cf5" : "#ff89b0"}"/>
      <!-- head -->
      <ellipse cx="44" cy="45" rx="23" ry="22" fill="#ffe4cd"/>
      ${hair}
      ${expr[feeling] || expr.happy}
      <rect x="26" y="70" width="36" height="14" rx="7" fill="${isBoy ? "#3d8bfd" : "#ec6f9d"}"/>
      <text x="44" y="80" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${isBoy ? "BOY" : "GIRL"}</text>
    </svg>
  `;
}

// 5-slice spinning Face Wheel SVG (PDF p.11)
function faceWheelSVG(rotationDeg) {
  const cx = 150;
  const cy = 150;
  const r = 138;
  const sliceColors = ["#3aa0e8", "#c8ecff", "#f6e342", "#eb3c68", "#a89cf2"];
  // Order around wheel starting at top (-90deg): happy, sad, angry, hungry, tired
  const slices = [
    FEELING_MAP.happy,
    FEELING_MAP.sad,
    FEELING_MAP.angry,
    FEELING_MAP.hungry,
    FEELING_MAP.tired,
  ];
  const step = 360 / slices.length;

  const paths = slices
    .map((item, i) => {
      const a0 = ((i * step - 90 - step / 2) * Math.PI) / 180;
      const a1 = (((i + 1) * step - 90 - step / 2) * Math.PI) / 180;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const midAngle = ((i * step - 90) * Math.PI) / 180;
      const imgX = cx + 84 * Math.cos(midAngle) - 29;
      const imgY = cy + 84 * Math.sin(midAngle) - 29;
      return `
        <path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z"
          fill="${sliceColors[i]}" stroke="#ffffff" stroke-width="3.5"/>
        <image href="${item.sprite}" x="${imgX.toFixed(1)}" y="${imgY.toFixed(1)}" width="58" height="58"/>
      `;
    })
    .join("");

  return `
    <div class="wheel-wrap">
      <svg viewBox="0 0 300 300" class="wheel-svg">
        <circle cx="150" cy="150" r="144" fill="#32418a"/>
        ${paths}
      </svg>
      <div class="wheel-pencil" style="transform: translate(-50%, -50%) rotate(${rotationDeg}deg)">
        <svg viewBox="0 0 180 34" class="pencil-svg">
          <!-- eraser -->
          <rect x="6" y="8" width="16" height="18" rx="4" fill="#ff8aa8"/>
          <rect x="19" y="8" width="8" height="18" fill="#cbd5e1"/>
          <!-- body -->
          <rect x="27" y="8" width="112" height="18" fill="#ff6b57"/>
          <rect x="27" y="13" width="112" height="5" fill="#ff907f"/>
          <!-- wood tip -->
          <polygon points="139,8 172,17 139,26" fill="#ffd9a8"/>
          <polygon points="160,13.6 172,17 160,20.4" fill="#2d3748"/>
          <!-- center pin -->
          <circle cx="90" cy="17" r="7" fill="#ffd24c" stroke="#fff" stroke-width="2.5"/>
        </svg>
      </div>
    </div>
  `;
}

// ---------- Main controller mounted into the Feelings scene ----------
export function createFeelingsController(container, { onScoreChange, onBackToTown }) {
  let activeStation = null; // null = stage hub
  let disposed = false;
  let stationMistakes = 0;

  // helper to update HUD score and notify engine
  function givePoints(points, burstText) {
    addScore(points);
    onScoreChange?.(getScore());
    celebrate(points);
    if (burstText) {
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = burstText;
    }
  }

  function gentleMiss(hintText) {
    stationMistakes += 1;
    discourage();
    if (hintText) {
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = hintText;
    }
  }

  function spawnConfetti(host) {
    if (!host) return;
    const emojis = ["⭐", "🎉", "✨", "💖", "🎵"];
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
    bar.innerHTML = STATIONS.map((s) => {
      const stars = getStationStars(s.id);
      const isActive = activeStation === s.id;
      return `
        <button class="f-station-pill ${isActive ? "is-active" : ""} ${stars ? "is-done" : ""}" data-open-station="${s.id}" type="button">
          <span class="f-pill-icon">${s.icon}</span>
          <span class="f-pill-text">${s.label}</span>
          <span class="f-pill-star">${stars ? "★" : "☆"}</span>
        </button>
      `;
    }).join("");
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

  function openStation(stationId) {
    stopSpeaking();
    stationMistakes = 0;
    activeStation = stationId;
    renderStationBar();
    const overlay = getOverlay();
    if (!overlay) return;
    overlay.hidden = false;

    if (stationId === "chant") renderChantStation(overlay);
    else if (stationId === "story") renderStoryStation(overlay);
    else if (stationId === "board") renderBoardStation(overlay);
    else if (stationId === "wheel") renderWheelStation(overlay);
    else if (stationId === "explore") renderExploreStation(overlay);
    else if (stationId === "abc") renderAbcStation(overlay);
  }

  function nextStationId(currentId) {
    const idx = STATIONS.findIndex((s) => s.id === currentId);
    if (idx < 0 || idx >= STATIONS.length - 1) return null;
    return STATIONS[idx + 1].id;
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
    const nextId = nextStationId(stationId);
    const nextStation = nextId ? STATIONS.find((s) => s.id === nextId) : null;
    const unitAverage = areAllStationsDone() ? unitAverageScore() : 0;
    const sections = STATIONS.map((item) => ({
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
          <p>${areAllStationsDone() ? "Feelings 全部 6 个活动都通关啦！你真厉害！" : "继续挑战下一个活动吧。"}</p>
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

  // ==================== STATION 1: Chant & Listen (PDF p.7) ====================
  function renderChantStation(overlay) {
    let tab = "learn";
    let quizQueue = [];
    let quizIdx = 0;
    let quizLocked = false;
    let chantToken = 0;
    let quizMistakes = 0;

    function startQuiz() {
      chantToken += 1;
      stopSpeaking();
      tab = "quiz";
      quizQueue = shuffle(FEELINGS_LIST);
      quizIdx = 0;
      quizLocked = false;
      quizMistakes = 0;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = modalShell(
          "🎵 歌谣学单词 · Let's start!",
          "PDF 第7页：点击表情听单词，再跟读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 点一点 & 歌谣</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找表情</button>
            </div>
            <div class="f-word-grid">
              ${FEELINGS_LIST.map(
                (f) => `
                <button class="f-word-card" style="--card-bg:${f.bg}; --card-accent:${f.color}" data-say-word="${f.id}" type="button">
                  <img src="${f.sprite}" alt="${f.en}" draggable="false"/>
                  <strong>${f.en}</strong>
                  <span>${f.zh}</span>
                  <small class="f-sfx">${f.sfx}</small>
                </button>
              `,
              ).join("")}
            </div>
            <div class="f-chant-box">
              <div class="f-chant-head">
                <strong>🎶 Listen and chant</strong>
                <button class="game-btn primary f-sm-btn" data-play-chant type="button">▶ 播放整首</button>
              </div>
              <div class="f-chant-lines">
                ${FEELINGS_LIST.map(
                  (f, i) => `
                  <button class="f-chant-line" data-chant-idx="${i}" data-chant-line="${f.line}" type="button">
                    <span class="f-dot" style="background:${f.color}"></span>
                    <span>${f.line}</span>
                    <small>${f.zh}</small>
                  </button>
                `,
                ).join("")}
              </div>
            </div>
            <div class="f-actions-center">
              <button class="game-btn primary" data-go-quiz type="button">我学会了，去听音闯关 →</button>
            </div>
          `,
          "chant",
        );

        bindClose(overlay);
        overlay.querySelector('[data-tab="quiz"]').addEventListener("click", startQuiz);
        overlay.querySelector("[data-go-quiz]").addEventListener("click", startQuiz);

        overlay.querySelectorAll("[data-say-word]").forEach((btn) => {
          btn.addEventListener("click", () => {
            chantToken += 1;
            const item = FEELING_MAP[btn.dataset.sayWord];
            btn.classList.remove("is-bounce");
            void btn.offsetWidth;
            btn.classList.add("is-bounce");
            speak(item.en);
          });
        });

        overlay.querySelectorAll("[data-chant-line]").forEach((btn) => {
          btn.addEventListener("click", () => {
            chantToken += 1;
            overlay.querySelectorAll(".f-chant-line").forEach((n) => n.classList.remove("is-playing"));
            btn.classList.add("is-playing");
            speak(btn.dataset.chantLine);
          });
        });

        overlay.querySelector("[data-play-chant]").addEventListener("click", async () => {
          const myToken = ++chantToken;
          const lines = [...overlay.querySelectorAll(".f-chant-line")];
          for (let i = 0; i < FEELINGS_LIST.length; i += 1) {
            if (disposed || myToken !== chantToken || activeStation !== "chant" || tab !== "learn") return;
            lines.forEach((n) => n.classList.remove("is-playing"));
            lines[i]?.classList.add("is-playing");
            await speak(FEELINGS_LIST[i].line);
          }
          lines.forEach((n) => n.classList.remove("is-playing"));
        });
      } else {
        const target = quizQueue[quizIdx];
        overlay.innerHTML = modalShell(
          "👂 听音找表情",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的表情（单词已隐藏）`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 点一点 & 歌谣</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找表情</button>
            </div>
            <div class="f-progress-dots">
              ${quizQueue.map((_, i) => `<span class="f-pdot ${i < quizIdx ? "is-done" : i === quizIdx ? "is-now" : ""}"></span>`).join("")}
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay-quiz type="button">🔊 再听一次</button>
              <p data-quiz-msg>仔细听，点击你听到的表情！</p>
            </div>
            <div class="f-word-grid f-quiz-grid">
              ${FEELINGS_LIST.map(
                (f) => `
                <button class="f-word-card f-quiz-card" style="--card-bg:${f.bg}; --card-accent:${f.color}" data-pick-feeling="${f.id}" type="button">
                  <img src="${f.sprite}" alt="feeling" draggable="false"/>
                  <strong class="f-hidden-label">?</strong>
                </button>
              `,
              ).join("")}
            </div>
          `,
          "chant",
        );

        bindClose(overlay);
        overlay.querySelector('[data-tab="learn"]').addEventListener("click", () => {
          tab = "learn";
          draw();
        });
        overlay.querySelector("[data-replay-quiz]").addEventListener("click", () => speak(target.en));

        overlay.querySelectorAll("[data-pick-feeling]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (quizLocked) return;
            const pickId = btn.dataset.pickFeeling;
            if (pickId === target.id) {
              quizLocked = true;
              clearWeakWord(target.en);
              btn.classList.add("is-correct");
              const lbl = btn.querySelector(".f-hidden-label");
              if (lbl) lbl.textContent = `${target.en} · ${target.zh}`;
              const msg = overlay.querySelector("[data-quiz-msg]");
              if (msg) msg.textContent = `答对啦！是 ${target.en}（${target.zh}）！`;
              givePoints(10, `答对啦！${target.en}`);
              window.setTimeout(() => {
                quizIdx += 1;
                quizLocked = false;
                if (quizIdx >= quizQueue.length) {
                  showStationComplete(overlay, "chant", `听音闯关完成！你真棒！`);
                } else {
                  draw();
                  speak(quizQueue[quizIdx].en);
                }
              }, 950);
            } else {
              quizMistakes += 1;
              markWeakWord(target.en);
              btn.classList.remove("is-wrong");
              void btn.offsetWidth;
              btn.classList.add("is-wrong");
              const msg = overlay.querySelector("[data-quiz-msg]");
              if (msg) msg.textContent = `不是这个哦，再听一次试试看！`;
              gentleMiss("再听一次哦！");
              window.setTimeout(() => speak(target.en), 420);
            }
          });
        });
      }
    }

    draw();
  }

  // ==================== STATION 2: Stage Story & Match (PDF p.8-9) ====================
  function renderStoryStation(overlay) {
    let tab = "read";
    let panelIdx = 0;

    // Matching state (PDF p.9)
    const matchPics = STORY_PANELS.slice(0, 4);
    const matchSentences = shuffle([
      { id: "angry", letter: "a", text: "She is angry." },
      { id: "tired", letter: "b", text: "She is tired." },
      { id: "happy", letter: "c", text: "She is happy." },
      { id: "sad", letter: "d", text: "She is sad." },
    ]);
    let selectedPic = null;
    let selectedSent = null;
    const matched = {}; // feelingId -> true

    function drawMatchLines() {
      const wrap = overlay.querySelector(".f-match-area");
      const svg = overlay.querySelector(".f-match-lines");
      if (!wrap || !svg) return;
      const wr = wrap.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`);
      const colors = { happy: "#ffb703", sad: "#3a86ff", angry: "#ef476f", tired: "#8338ec" };
      const lines = Object.keys(matched)
        .map((id) => {
          const left = wrap.querySelector(`[data-match-pic="${id}"]`);
          const right = wrap.querySelector(`[data-match-sent="${id}"]`);
          if (!left || !right) return "";
          const lr = left.getBoundingClientRect();
          const rr = right.getBoundingClientRect();
          const x1 = lr.right - wr.left;
          const y1 = lr.top + lr.height / 2 - wr.top;
          const x2 = rr.left - wr.left;
          const y2 = rr.top + rr.height / 2 - wr.top;
          const cx = (x1 + x2) / 2;
          return `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" stroke="${colors[id] || "#2bb673"}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        })
        .join("");
      svg.innerHTML = lines;
    }

    function tryPair() {
      if (!selectedPic || !selectedSent) return;
      if (selectedPic === selectedSent) {
        matched[selectedPic] = true;
        givePoints(10, `配对成功！`);
        speak(STORY_PANELS.find((p) => p.id === selectedPic)?.matchLabel || "Great!");
        selectedPic = null;
        selectedSent = null;
        draw();
        if (Object.keys(matched).length === 4) {
          window.setTimeout(() => showStationComplete(overlay, "story", "剧场故事读完并连线成功！"), 900);
        }
      } else {
        gentleMiss("再看一看她的表情哦！");
        const wrongPic = overlay.querySelector(`[data-match-pic="${selectedPic}"]`);
        const wrongSent = overlay.querySelector(`[data-match-sent="${selectedSent}"]`);
        wrongPic?.classList.add("is-wrong");
        wrongSent?.classList.add("is-wrong");
        selectedPic = null;
        selectedSent = null;
        window.setTimeout(() => draw(), 450);
      }
    }

    function draw() {
      if (tab === "read") {
        const panel = STORY_PANELS[panelIdx];
        overlay.innerHTML = modalShell(
          "🎭 剧场故事 · Let's read!",
          `PDF 第8页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="read" type="button">1. 舞台剧跟读</button>
              <button class="f-tab" data-tab="match" type="button">2. 看图听音连线</button>
            </div>
            <div class="f-story-stage">
              <div class="f-story-art">${operaPerformerSVG(panel.id)}</div>
              <div class="f-story-bubble">
                <span class="f-speaker-tag">${panel.speaker}</span>
                <p class="f-story-en">${panel.en}</p>
                <small>${panel.zh}</small>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-story-audio type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-story-next type="button">
                    ${panelIdx < STORY_PANELS.length - 1 ? "🗣️ 我读完了，下一幕 →" : "去连线配对 →"}
                  </button>
                </div>
              </div>
            </div>
            <div class="f-progress-dots">
              ${STORY_PANELS.map(
                (p, i) => `<button class="f-pdot-btn ${i === panelIdx ? "is-now" : i < panelIdx ? "is-done" : ""}" data-jump-panel="${i}" type="button" aria-label="第${i + 1}幕">${i + 1}</button>`,
              ).join("")}
            </div>
          `,
          "story",
        );
        bindClose(overlay);
        overlay.querySelector('[data-tab="match"]').addEventListener("click", () => {
          tab = "match";
          draw();
        });
        overlay.querySelector("[data-story-audio]").addEventListener("click", () => speak(panel.en));
        overlay.querySelector("[data-story-next]").addEventListener("click", () => {
          if (panelIdx < STORY_PANELS.length - 1) {
            playCorrectSound();
            panelIdx += 1;
            draw();
            speak(STORY_PANELS[panelIdx].en);
          } else {
            givePoints(8, "跟读完成！");
            tab = "match";
            draw();
          }
        });
        overlay.querySelectorAll("[data-jump-panel]").forEach((btn) => {
          btn.addEventListener("click", () => {
            panelIdx = Number(btn.dataset.jumpPanel);
            draw();
            speak(STORY_PANELS[panelIdx].en);
          });
        });
      } else {
        overlay.innerHTML = modalShell(
          "🔗 看图听音连线 · Match",
          "PDF 第9页：先点左边舞台图，再点右边对应句子",
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="read" type="button">1. 舞台剧跟读</button>
              <button class="f-tab is-active" data-tab="match" type="button">2. 看图听音连线</button>
            </div>
            <div class="f-match-area">
              <svg class="f-match-lines"></svg>
              <div class="f-match-col">
                ${matchPics
                  .map(
                    (p, i) => `
                  <button class="f-match-pic ${selectedPic === p.id ? "is-selected" : ""} ${matched[p.id] ? "is-matched" : ""}" data-match-pic="${p.id}" type="button" ${matched[p.id] ? "disabled" : ""}>
                    <span class="f-match-num">${i + 1}</span>
                    <div class="f-mini-opera">${operaPerformerSVG(p.id)}</div>
                  </button>
                `,
                  )
                  .join("")}
              </div>
              <div class="f-match-col f-match-col-sent">
                ${matchSentences
                  .map(
                    (s) => `
                  <button class="f-match-sent ${selectedSent === s.id ? "is-selected" : ""} ${matched[s.id] ? "is-matched" : ""}" data-match-sent="${s.id}" type="button" ${matched[s.id] ? "disabled" : ""}>
                    <span class="f-match-letter">${s.letter}</span>
                    <span class="f-match-text">${s.text}</span>
                    <span class="f-mini-speaker">🔊</span>
                  </button>
                `,
                  )
                  .join("")}
              </div>
            </div>
          `,
          "story",
        );
        bindClose(overlay);
        overlay.querySelector('[data-tab="read"]').addEventListener("click", () => {
          tab = "read";
          draw();
        });
        overlay.querySelectorAll("[data-match-pic]").forEach((btn) => {
          btn.addEventListener("click", () => {
            selectedPic = btn.dataset.matchPic;
            overlay.querySelectorAll(".f-match-pic").forEach((n) => n.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            tryPair();
          });
        });
        overlay.querySelectorAll("[data-match-sent]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.matchSent;
            const sentObj = matchSentences.find((s) => s.id === id);
            if (sentObj) speak(sentObj.text);
            selectedSent = id;
            overlay.querySelectorAll(".f-match-sent").forEach((n) => n.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            tryPair();
          });
        });
        requestAnimationFrame(drawMatchLines);
      }
    }

    draw();
    speak(STORY_PANELS[0].en);
  }

  // ==================== STATION 3: Board Game (PDF p.10) ====================
  function renderBoardStation(overlay) {
    let pos = 0; // 0 = Start, 1..8 = spaces, 9 = Finish
    let awaitingQuiz = false;
    let pickPronoun = null;
    let pickFeeling = null;
    let lastRoll = null;
    let finishedCount = 0;

    function checkAnswer() {
      const space = BOARD_SPACES[pos - 1];
      if (!space || !pickPronoun || !pickFeeling) return;
      if (pickPronoun === space.gender && pickFeeling === space.feeling) {
        awaitingQuiz = false;
        finishedCount += 1;
        givePoints(10, space.full);
        speak(space.full);
        pickPronoun = null;
        pickFeeling = null;
        if (pos === BOARD_SPACES.length) {
          pos = 9;
          window.setTimeout(() => showStationComplete(overlay, "board", "你走到了终点 Finish！"), 1000);
        } else {
          draw();
        }
      } else {
        gentleMiss(
          pickPronoun !== space.gender
            ? `看看是男孩还是女孩哦！（男孩用 He is，女孩用 She is）`
            : `再看看脸上的表情哦！`,
        );
        pickPronoun = null;
        pickFeeling = null;
        window.setTimeout(draw, 450);
      }
    }

    function draw() {
      const currentSpace = pos >= 1 && pos <= 8 ? BOARD_SPACES[pos - 1] : null;
      overlay.innerHTML = modalShell(
        "🎲 棋盘大冒险 · Play the game!",
        "PDF 第10页：沿着路线前进，用 He is / She is 说出心情",
        `
          <div class="f-board-grid">
            <div class="f-board-start ${pos === 0 ? "is-here" : ""}">START</div>
            ${BOARD_SPACES.map(
              (sp, i) => `
              <div class="f-board-cell ${pos === sp.id ? "is-here" : ""} ${pos > sp.id ? "is-passed" : ""}">
                <span class="f-cell-num">${i + 1}</span>
                ${kidFaceSVG(sp.gender, sp.feeling)}
                ${pos === sp.id ? `<span class="f-pawn">⭐</span>` : ""}
              </div>
            `,
            ).join("")}
            <div class="f-board-finish ${pos === 9 ? "is-here" : ""}">FINISH</div>
          </div>
          <div class="f-board-panel">
            ${
              awaitingQuiz && currentSpace
                ? `
                <div class="f-board-quiz">
                  <div class="f-bq-avatar">${kidFaceSVG(currentSpace.gender, currentSpace.feeling)}</div>
                  <div class="f-bq-controls">
                    <p><strong>${lastRoll ? `前进了 ${lastRoll} 步！` : ""}</strong> 选出正确的句子：</p>
                    <div class="f-bq-sentence">${pickPronoun ? (pickPronoun === "he" ? "He is" : "She is") : "___"} ${pickFeeling || "___"}.</div>
                    <div class="f-bq-row">
                      <span class="f-row-lbl">选人物</span>
                      <button class="game-btn f-sm-btn ${pickPronoun === "he" ? "is-picked" : ""}" data-p="he" type="button">👦 He is</button>
                      <button class="game-btn f-sm-btn ${pickPronoun === "she" ? "is-picked" : ""}" data-p="she" type="button">👧 She is</button>
                    </div>
                    <div class="f-bq-row">
                      <span class="f-row-lbl">选心情</span>
                      ${FEELINGS_LIST.map(
                        (f) => `<button class="game-btn f-sm-btn ${pickFeeling === f.id ? "is-picked" : ""}" data-f="${f.id}" type="button">${f.en}</button>`,
                      ).join("")}
                    </div>
                  </div>
                </div>
              `
                : `
                <div class="f-board-roll">
                  <p>${pos === 0 ? "点击骰子，从 Start 出发吧！" : `太棒啦！${BOARD_SPACES[pos - 1]?.full || ""} 继续往前走吧！`}</p>
                  <button class="game-btn primary f-roll-btn" data-roll type="button">🎲 投骰子前进</button>
                </div>
              `
            }
          </div>
        `,
        "board",
      );

      bindClose(overlay);
      overlay.querySelector("[data-roll]")?.addEventListener("click", () => {
        const roll = Math.random() < 0.55 ? 1 : 2;
        lastRoll = roll;
        pos = Math.min(BOARD_SPACES.length, pos + roll);
        awaitingQuiz = true;
        pickPronoun = null;
        pickFeeling = null;
        playCorrectSound();
        draw();
      });

      overlay.querySelectorAll("[data-p]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pickPronoun = btn.dataset.p;
          overlay.querySelectorAll("[data-p]").forEach((n) => n.classList.remove("is-picked"));
          btn.classList.add("is-picked");
          const s = overlay.querySelector(".f-bq-sentence");
          if (s) s.textContent = `${pickPronoun === "he" ? "He is" : "She is"} ${pickFeeling || "___"}.`;
          checkAnswer();
        });
      });
      overlay.querySelectorAll("[data-f]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pickFeeling = btn.dataset.f;
          overlay.querySelectorAll("[data-f]").forEach((n) => n.classList.remove("is-picked"));
          btn.classList.add("is-picked");
          const s = overlay.querySelector(".f-bq-sentence");
          if (s) s.textContent = `${pickPronoun ? (pickPronoun === "he" ? "He is" : "She is") : "___"} ${pickFeeling}.`;
          checkAnswer();
        });
      });
    }

    draw();
  }

  // ==================== STATION 4: Face Wheel (PDF p.11) ====================
  function renderWheelStation(overlay) {
    const wheelOrder = ["happy", "sad", "angry", "hungry", "tired"]; // matches faceWheelSVG angles
    let rotation = -30;
    let spinning = false;
    let targetFeeling = null;
    let targetGender = "she";
    let roundsDone = 0;
    const targetRounds = 3;

    function spin() {
      if (spinning) return;
      spinning = true;
      const idx = Math.floor(Math.random() * wheelOrder.length);
      targetFeeling = wheelOrder[idx];
      targetGender = Math.random() < 0.5 ? "she" : "he";
      // pencil points right (0deg) initially; slice angles start at -90deg (top)
      const sliceCenterDeg = idx * 72 - 90;
      const extraTurns = 720 + Math.floor(Math.random() * 2) * 360;
      const normalized = ((sliceCenterDeg % 360) + 360) % 360;
      const baseTurn = Math.ceil(rotation / 360) * 360;
      rotation = baseTurn + extraTurns + normalized;

      const pencil = overlay.querySelector(".wheel-pencil");
      if (pencil) {
        pencil.style.transition = "transform 1.6s cubic-bezier(0.18, 0.85, 0.25, 1)";
        pencil.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
      }
      playRewardSound();
      const quizArea = overlay.querySelector("[data-wheel-quiz]");
      if (quizArea) quizArea.innerHTML = `<p class="f-spin-hint">转盘转动中...</p>`;

      window.setTimeout(() => {
        spinning = false;
        drawQuiz();
      }, 1700);
    }

    function drawQuiz() {
      const quizArea = overlay.querySelector("[data-wheel-quiz]");
      if (!quizArea || !targetFeeling) return;
      const pronoun = targetGender === "he" ? "He" : "She";
      const wrongPronoun = targetGender === "he" ? "She" : "He";
      const correctSentence = `${pronoun} is ${targetFeeling}.`;
      const otherFeelings = shuffle(FEELINGS_LIST.filter((f) => f.id !== targetFeeling)).slice(0, 2);
      const options = shuffle([
        correctSentence,
        `${wrongPronoun} is ${targetFeeling}.`,
        `${pronoun} is ${otherFeelings[0].id}.`,
        `${pronoun} is ${otherFeelings[1].id}.`,
      ]);

      quizArea.innerHTML = `
        <div class="f-wheel-buddy">
          <span class="f-buddy-chip">${targetGender === "he" ? "👦 男孩 (He)" : "👧 女孩 (She)"}</span>
          <span>铅笔指向了哪里？选出正确句子：</span>
        </div>
        <div class="f-wheel-options">
          ${options.map((opt) => `<button class="game-btn" data-wheel-opt="${opt}" type="button">${opt}</button>`).join("")}
        </div>
      `;
      quizArea.querySelectorAll("[data-wheel-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.wheelOpt === correctSentence) {
            roundsDone += 1;
            btn.classList.add("is-right");
            givePoints(10, correctSentence);
            speak(correctSentence);
            const countNode = overlay.querySelector("[data-wheel-count]");
            if (countNode) countNode.textContent = `${Math.min(roundsDone, targetRounds)} / ${targetRounds}`;
            window.setTimeout(() => {
              if (roundsDone >= targetRounds) {
                showStationComplete(overlay, "wheel", "转盘挑战 3 次成功！");
              } else {
                const qa = overlay.querySelector("[data-wheel-quiz]");
                if (qa) qa.innerHTML = `<p class="f-spin-hint">太棒啦！再转一次吧（还差 ${targetRounds - roundsDone} 次）</p>`;
              }
            }, 950);
          } else {
            btn.classList.add("is-wrong");
            gentleMiss(`注意看是 ${targetGender === "he" ? "男孩 He" : "女孩 She"} 和表情哦！`);
            window.setTimeout(() => btn.classList.remove("is-wrong"), 450);
          }
        });
      });
    }

    overlay.innerHTML = modalShell(
      "🎡 表情转盘 · Face wheel",
      "PDF 第11页：转动铅笔指针，用 He is / She is 说出心情",
      `
        <div class="f-wheel-layout">
          <div class="f-wheel-left">
            ${faceWheelSVG(rotation)}
          </div>
          <div class="f-wheel-right">
            <div class="f-wheel-status">已完成：<strong data-wheel-count>0 / ${targetRounds}</strong></div>
            <button class="game-btn primary f-roll-btn" data-spin type="button">✨ 转一转 Spin!</button>
            <div class="f-wheel-quiz" data-wheel-quiz>
              <p class="f-spin-hint">点击「转一转」，让红色铅笔决定你的表情吧！</p>
            </div>
          </div>
        </div>
      `,
      "wheel",
    );
    bindClose(overlay);
    overlay.querySelector("[data-spin]").addEventListener("click", spin);
  }

  // ==================== STATION 5: Let's explore! Chats (PDF p.12) ====================
  function renderExploreStation(overlay) {
    let idx = 0;
    let locked = false;

    function draw() {
      const chat = EXPLORE_CHATS[idx];
      overlay.innerHTML = modalShell(
        "💬 情景选表情 · Let's explore!",
        `PDF 第12页：第 ${idx + 1} / ${EXPLORE_CHATS.length} 组对话`,
        `
          <div class="f-progress-dots">
            ${EXPLORE_CHATS.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}
          </div>
          <div class="f-emoji-bar">
            ${EXPLORE_OPTIONS.map(
              (opt) => `
              <button class="f-emoji-choice" data-exp-opt="${opt.id}" type="button">
                <span class="f-opt-code">${opt.code}</span>
                <img src="${FEELING_MAP[opt.id].sprite}" alt="${opt.id}" draggable="false"/>
                <small>${opt.zh}</small>
              </button>
            `,
            ).join("")}
          </div>
          <div class="f-chat-box">
            <div class="f-chat-head">
              <span>读一读或听一听对话，把正确的表情放到横线里：</span>
              <button class="game-btn f-sm-btn" data-chat-audio type="button">🔊 听对话</button>
            </div>
            ${chat.messages
              .map(
                (m) => `
              <div class="f-chat-row is-${m.side}">
                <span class="f-chat-name">${m.speaker}</span>
                <div class="f-chat-bubble">
                  ${m.photo ? `<div class="f-chat-photo">${m.photo} ${m.photoLabel ? `<small>${m.photoLabel}</small>` : ""}</div>` : ""}
                  ${m.text ? `<span>${m.text}</span>` : ""}
                  ${m.clue ? `<span class="f-chat-clue">${m.clue}</span>` : ""}
                  ${m.blank ? `<span class="f-chat-slot" data-chat-slot>___</span>` : ""}
                </div>
              </div>
            `,
              )
              .join("")}
            <div class="f-chat-zh" data-chat-zh hidden>${chat.zh}</div>
          </div>
        `,
        "explore",
      );

      bindClose(overlay);
      overlay.querySelector("[data-chat-audio]").addEventListener("click", () => speak(chat.audio));
      overlay.querySelectorAll("[data-exp-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const pick = btn.dataset.expOpt;
          if (pick === chat.answer) {
            locked = true;
            btn.classList.add("is-correct");
            const slot = overlay.querySelector("[data-chat-slot]");
            if (slot) {
              const info = FEELING_MAP[pick];
              slot.classList.add("is-filled");
              slot.innerHTML = `<img src="${info.sprite}" alt="${info.en}"/> <b>${info.en}</b>`;
            }
            const zh = overlay.querySelector("[data-chat-zh]");
            if (zh) zh.hidden = false;
            givePoints(10, `选对啦！${chat.answer}`);
            speak(chat.answer);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= EXPLORE_CHATS.length) {
                showStationComplete(overlay, "explore", "4 组情景对话全部选对啦！");
              } else {
                draw();
                speak(EXPLORE_CHATS[idx].audio);
              }
            }, 1200);
          } else {
            btn.classList.remove("is-wrong");
            void btn.offsetWidth;
            btn.classList.add("is-wrong");
            gentleMiss("再想想此刻的心情哦！");
          }
        });
      });
    }

    draw();
    speak(EXPLORE_CHATS[0].audio);
  }

  // ==================== STATION 6: Fun with ABCs & Spell (PDF p.10) ====================
  function renderAbcStation(overlay) {
    let tab = "abc";
    let traceIdx = 0;
    const traceChars = ["A", "a", "B", "b"];
    let spellIdx = 0;
    const spellWords = ["happy", "sad", "angry", "tired", "hungry"];
    let built = [];
    let tiles = [];

    function initSpellWord() {
      const w = spellWords[spellIdx];
      built = [];
      tiles = shuffle(w.split("").map((ch, i) => ({ id: i, ch, used: false })));
    }
    initSpellWord();

    function draw() {
      if (tab === "abc") {
        overlay.innerHTML = modalShell(
          "🔤 Fun with ABCs · Aa & Bb",
          "PDF 第10页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Aa & Bb 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 心情词拼写</button>
            </div>
            <div class="f-abc-grid">
              ${ABC_CARDS.map(
                (c) => `
                <div class="f-abc-card" style="--abc-color:${c.color}; --abc-bg:${c.bg}">
                  <div class="f-abc-top">
                    <span class="f-abc-letters">${c.letter}${c.lower}</span>
                    <div class="f-abc-pic">
                      <span class="f-abc-emoji">${c.emoji}</span>
                      <strong>${c.word}</strong>
                      <small>${c.zh}</small>
                    </div>
                  </div>
                  <p class="f-abc-chant">${c.chant}</p>
                  <div class="f-actions-center">
                    <button class="game-btn f-sm-btn" data-say="${c.letter}" type="button">🔊 ${c.letter}</button>
                    <button class="game-btn f-sm-btn" data-say="${c.word}" type="button">🔊 ${c.word}</button>
                    <button class="game-btn primary f-sm-btn" data-say="${c.chant}" type="button">🎶 歌谣</button>
                  </div>
                </div>
              `,
              ).join("")}
            </div>
            <div class="f-actions-center">
              <button class="game-btn primary" data-go-trace type="button">去黑板描红 Aa / Bb →</button>
            </div>
          `,
          "abc",
        );
        bindClose(overlay);
        overlay.querySelector('[data-tab="trace"]').addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelector('[data-tab="spell"]').addEventListener("click", () => { tab = "spell"; draw(); });
        overlay.querySelector("[data-go-trace]").addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelectorAll("[data-say]").forEach((btn) => {
          btn.addEventListener("click", () => speak(btn.dataset.say));
        });
      } else if (tab === "trace") {
        const ch = traceChars[traceIdx];
        overlay.innerHTML = modalShell(
          `✍️ 黑板描红：${ch}`,
          `用鼠标或手指沿着字母描写 (${traceIdx + 1} / ${traceChars.length})`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Aa & Bb 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 心情词拼写</button>
            </div>
            <div class="f-char-pills">
              ${traceChars.map((c, i) => `<button class="f-char-pill ${i === traceIdx ? "is-active" : ""}" data-ch-idx="${i}" type="button">${c}</button>`).join("")}
            </div>
            <div class="trace-box f-trace-box">
              <div class="f-trace-guide"></div>
              <div class="trace-letter">${ch}</div>
              <canvas width="240" height="240" data-canvas></canvas>
            </div>
            <div class="f-actions-center">
              <button class="game-btn" data-say-ch type="button">🔊 听发音</button>
              <button class="game-btn" data-clear-canvas type="button">🧽 重写</button>
              <button class="game-btn primary" data-trace-done type="button">✓ 我写好了 (+6)</button>
            </div>
          `,
          "abc",
        );
        bindClose(overlay);
        overlay.querySelector('[data-tab="abc"]').addEventListener("click", () => { tab = "abc"; draw(); });
        overlay.querySelector('[data-tab="spell"]').addEventListener("click", () => { tab = "spell"; draw(); });
        overlay.querySelectorAll("[data-ch-idx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            traceIdx = Number(btn.dataset.chIdx);
            draw();
            speak(traceChars[traceIdx].toUpperCase());
          });
        });
        overlay.querySelector("[data-say-ch]").addEventListener("click", () => speak(ch.toUpperCase()));

        const canvas = overlay.querySelector("[data-canvas]");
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

        overlay.querySelector("[data-clear-canvas]").addEventListener("click", () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
        overlay.querySelector("[data-trace-done]").addEventListener("click", () => {
          givePoints(6, `${ch} 写得真漂亮！`);
          if (traceIdx < traceChars.length - 1) {
            traceIdx += 1;
            window.setTimeout(() => draw(), 450);
          } else {
            tab = "spell";
            window.setTimeout(() => { draw(); speak(spellWords[spellIdx]); }, 550);
          }
        });
      } else {
        const word = spellWords[spellIdx];
        const info = FEELING_MAP[word];
        overlay.innerHTML = modalShell(
          "🧩 拼写心情单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词 · 点字母卡片拼出单词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Aa & Bb 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 心情词拼写</button>
            </div>
            <div class="f-spell-head">
              <img src="${info.sprite}" alt="${word}" class="f-spell-img"/>
              <div>
                <strong>${info.zh}</strong>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-spell-say type="button">🔊 听发音</button>
                  <button class="game-btn f-sm-btn" data-spell-hint type="button">💡 提示</button>
                </div>
              </div>
            </div>
            <div class="f-spell-slots">
              ${word
                .split("")
                .map((_, i) => `<span class="f-spell-slot ${built[i] ? "is-filled" : ""}">${built[i]?.ch || ""}</span>`)
                .join("")}
            </div>
            <div class="f-spell-tiles">
              ${tiles
                .map(
                  (t) => `<button class="f-letter-tile ${t.used ? "is-used" : ""}" data-tile-id="${t.id}" type="button" ${t.used ? "disabled" : ""}>${t.ch}</button>`,
                )
                .join("")}
            </div>
            <div class="f-actions-center">
              <button class="game-btn" data-spell-undo type="button">⌫ 退格</button>
              <button class="game-btn primary" data-spell-check type="button">✓ 检查拼写</button>
            </div>
          `,
          "abc",
        );
        bindClose(overlay);
        overlay.querySelector('[data-tab="abc"]').addEventListener("click", () => { tab = "abc"; draw(); });
        overlay.querySelector('[data-tab="trace"]').addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelector("[data-spell-say]").addEventListener("click", () => speak(word));

        overlay.querySelector("[data-spell-hint]").addEventListener("click", () => {
          const nextIdx = built.length;
          if (nextIdx >= word.length) return;
          const needChar = word[nextIdx];
          const found = tiles.find((t) => !t.used && t.ch === needChar);
          if (found) {
            found.used = true;
            built.push(found);
            draw();
          }
        });

        overlay.querySelector("[data-spell-undo]").addEventListener("click", () => {
          const last = built.pop();
          if (last) last.used = false;
          draw();
        });

        overlay.querySelectorAll("[data-tile-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = Number(btn.dataset.tileId);
            const tile = tiles.find((t) => t.id === id);
            if (!tile || tile.used) return;
            tile.used = true;
            built.push(tile);
            draw();
          });
        });

        overlay.querySelector("[data-spell-check]").addEventListener("click", () => {
          const attempt = built.map((b) => b.ch).join("");
          if (attempt === word) {
            clearWeakWord(word);
            givePoints(12, `拼对啦！${word}`);
            speak(word);
            window.setTimeout(() => {
              if (spellIdx < spellWords.length - 1) {
                spellIdx += 1;
                initSpellWord();
                draw();
                speak(spellWords[spellIdx]);
              } else {
                showStationComplete(overlay, "abc", "Aa/Bb 拼读、描红和 5 个心情词拼写全部完成！");
              }
            }, 850);
          } else {
            markWeakWord(word);
            gentleMiss(`顺序还不对哦，可以点「💡 提示」帮忙！`);
            built.forEach((b) => { b.used = false; });
            built = [];
            window.setTimeout(() => draw(), 450);
          }
        });
      }
    }

    draw();
  }

  // Free stage sprite click interaction (always available behind the hub)
  function onStageFeelingClick(feelingId, node) {
    const info = FEELING_MAP[feelingId];
    if (!info) return;
    node?.classList.remove("is-right");
    void node?.offsetWidth;
    node?.classList.add("is-right");
    speak(info.en);
    const toast = container.querySelector("[data-toast]");
    if (toast) toast.textContent = `${info.en} · ${info.zh} · ${info.sfx}`;
    window.setTimeout(() => node?.classList.remove("is-right"), 700);
  }

  // Initialize bar
  renderStationBar();

  return {
    openStation,
    closeStation,
    onStageFeelingClick,
    dispose() {
      disposed = true;
      stopSpeaking();
    },
  };
}
