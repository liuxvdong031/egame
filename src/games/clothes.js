import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const CLOTHES_ITEMS = [
  { id: "coat", en: "coat", zh: "外套", color: "#f28cb1", bg: "#fff0f6", sprite: "/sprites/prop-coat.webp" },
  { id: "skirt", en: "skirt", zh: "裙子", color: "#7f8fa6", bg: "#f1f5f9", sprite: "/sprites/prop-skirt.webp" },
  { id: "shirt", en: "shirt", zh: "衬衫", color: "#5ea6f0", bg: "#eef6ff", sprite: "/sprites/prop-shirt.webp" },
  { id: "hat", en: "hat", zh: "帽子", color: "#f5a623", bg: "#fff7e6", sprite: "/sprites/prop-hat.webp" },
  { id: "shoes", en: "shoes", zh: "鞋子", color: "#4d9cf5", bg: "#edf5ff", sprite: "/sprites/prop-shoes.webp" },
];
const CLOTHES_MAP = Object.fromEntries(CLOTHES_ITEMS.map((c) => [c.id, c]));

const SONG_LINES = [
  { en: "My shirt.", zh: "我的衬衫。" },
  { en: "My skirt.", zh: "我的裙子。" },
  { en: "My coat, hat and shoes.", zh: "我的外套、帽子和鞋子。" },
  { en: "Put them in the sun!", zh: "把它们放在太阳下！" },
  { en: "It's fun, fun, fun!", zh: "真有趣，真有趣！" },
];

// PDF p.32 story
const STORY_PANELS = [
  { id: 1, title: "Panel 1", speaker: "Sister", en: "Put on your shoes, Jeff.", zh: "杰夫，穿上你的鞋子。", scene: "shoes" },
  { id: 2, title: "Panel 2", speaker: "Mom", en: "It's windy.", zh: "起风了。", extra: "Put on your coat.", scene: "coat" },
  { id: 3, title: "Panel 3", speaker: "Jeff", en: "No! It's black. I don't like black!", zh: "不要！它是黑色的，我不喜欢黑色！", scene: "nohat" },
  { id: 4, title: "Panel 4", speaker: "Sister", en: "Look! It has a black hat, too!", zh: "看！小熊也有一顶黑帽子！", scene: "bear" },
  { id: 5, title: "Panel 5", speaker: "Jeff", en: "I like my hat!", zh: "我喜欢我的帽子！", scene: "happy" },
];

// PDF p.33 Look and match (a-f -> sister / jeff)
const MATCH_CLOTHES = [
  { code: "a", kind: "coat", color: "#4f6282", label: "blue coat", owner: "jeff" },
  { code: "b", kind: "hat", color: "#4a4a4a", label: "black hat", owner: "jeff" },
  { code: "c", kind: "hat", color: "#4285c9", label: "blue hat", owner: "sister" },
  { code: "d", kind: "shoes", color: "#a86cc1", label: "purple shoes", owner: "sister" },
  { code: "e", kind: "shoes", color: "#5fa8e8", label: "blue shoes", owner: "jeff" },
  { code: "f", kind: "coat", color: "#ef8295", label: "pink coat", owner: "sister" },
];

// PDF p.34 Pattern game (6 rows)
const PATTERNS = [
  {
    seq: [
      { kind: "shirt", color: "#ef6262" },
      { kind: "shirt", color: "#2d3748" },
      { kind: "shirt", color: "#7ca2f4" },
      { kind: "shirt", color: "#ef6262" },
      { kind: "shirt", color: "#2d3748" },
      null,
    ],
    answer: "It's a blue shirt.",
    answerItem: { kind: "shirt", color: "#7ca2f4" },
    options: ["It's a blue shirt.", "It's a red shirt.", "It's a blue hat."],
  },
  {
    seq: [
      { kind: "hat", color: "#f6d33b" },
      { kind: "hat", color: "#3b96e8" },
      { kind: "coat", color: "#53b868" },
      { kind: "hat", color: "#f6d33b" },
      null,
      { kind: "coat", color: "#53b868" },
    ],
    answer: "It's a blue hat.",
    answerItem: { kind: "hat", color: "#3b96e8" },
    options: ["It's a blue hat.", "It's a yellow hat.", "It's a green coat."],
  },
  {
    seq: [
      { kind: "coat", color: "#53b868" },
      { kind: "shoes", color: "#f6d33b" },
      { kind: "skirt", color: "#f8fafc" },
      null,
      { kind: "shoes", color: "#f6d33b" },
      { kind: "skirt", color: "#f8fafc" },
    ],
    answer: "It's a green coat.",
    answerItem: { kind: "coat", color: "#53b868" },
    options: ["It's a green coat.", "It's a yellow skirt.", "It's a blue shirt."],
  },
  {
    seq: [
      { kind: "hat", color: "#3b96e8" },
      null,
      { kind: "hat", color: "#4a5568" },
      { kind: "coat", color: "#53b868" },
      { kind: "hat", color: "#3b96e8" },
      { kind: "shoes", color: "#eb4d4b" },
      { kind: "hat", color: "#4a5568" },
      { kind: "coat", color: "#53b868" },
    ],
    answer: "They're red shoes.",
    answerItem: { kind: "shoes", color: "#eb4d4b" },
    options: ["They're red shoes.", "It's a blue hat.", "It's a green coat."],
  },
  {
    seq: [
      null,
      { kind: "shirt", color: "#f8fafc" },
      { kind: "coat", color: "#2d3748" },
      { kind: "hat", color: "#eb4d4b" },
      { kind: "skirt", color: "#f6d33b" },
      { kind: "shirt", color: "#f8fafc" },
      { kind: "coat", color: "#2d3748" },
      { kind: "hat", color: "#eb4d4b" },
    ],
    answer: "It's a yellow skirt.",
    answerItem: { kind: "skirt", color: "#f6d33b" },
    options: ["It's a yellow skirt.", "It's a white hat.", "It's a blue shirt."],
  },
  {
    seq: [
      { kind: "shoes", color: "#2d3748" },
      { kind: "skirt", color: "#f6d33b" },
      null,
      { kind: "shirt", color: "#eb4d4b" },
      { kind: "shoes", color: "#2d3748" },
      { kind: "skirt", color: "#f6d33b" },
      { kind: "hat", color: "#f8fafc" },
      { kind: "shirt", color: "#eb4d4b" },
    ],
    answer: "It's a white hat.",
    answerItem: { kind: "hat", color: "#f8fafc" },
    options: ["It's a white hat.", "It's a yellow skirt.", "It's a red shirt."],
  },
];

// PDF p.35 Toy bear dress-up colors & challenges
const BEAR_COLORS = [
  { id: "blue", zh: "蓝", hex: "#4a9df8" },
  { id: "red", zh: "红", hex: "#ef5b5b" },
  { id: "yellow", zh: "黄", hex: "#f6cf3b" },
  { id: "pink", zh: "粉", hex: "#ff8ab5" },
  { id: "green", zh: "绿", hex: "#4dc473" },
  { id: "black", zh: "黑", hex: "#38404f" },
];

const BEAR_CHALLENGES = [
  { item: "shirt", color: "blue", say: "Put on a shirt. It's blue.", zh: "给小熊穿上蓝色衬衫" },
  { item: "hat", color: "black", say: "Put on a hat. It's black.", zh: "给小熊戴上黑色帽子" },
  { item: "coat", color: "red", say: "Put on a coat. It's red.", zh: "给小熊穿上红色外套" },
  { item: "skirt", color: "yellow", say: "Put on a skirt. It's yellow.", zh: "给小熊穿上黄色裙子" },
  { item: "shoes", color: "green", say: "Put on shoes. They're green.", zh: "给小熊穿上绿色鞋子" },
];

// PDF p.36 Hanfu labeling
const HANFU_SLOTS = [
  { num: 1, who: "boy", answer: "hat", zh: "帽子", x: 18, y: 14 },
  { num: 2, who: "boy", answer: "coat", zh: "长袍/外衣", x: 18, y: 58 },
  { num: 3, who: "boy", answer: "shoes", zh: "鞋子", x: 34, y: 88 },
  { num: 4, who: "girl", answer: "coat", zh: "上衣", x: 64, y: 40 },
  { num: 5, who: "girl", answer: "skirt", zh: "裙子", x: 84, y: 68 },
  { num: 6, who: "girl", answer: "shoes", zh: "绣花鞋", x: 64, y: 88 },
];

// PDF p.34 Fun with ABCs
const ABC_CARDS = [
  { letter: "I", lower: "i", word: "sit", zh: "坐下", emoji: "🪑", chant: "Let's sit, i, i, sit!", color: "#4cb050", bg: "#eefbe9" },
  { letter: "J", lower: "j", word: "jump", zh: "跳", emoji: "🦘", chant: "Let's jump, j, j, jump!", color: "#3f9cf5", bg: "#ebf5ff" },
];

export const CLOTHES_STATIONS = [
  { id: "song", icon: "🎵", label: "衣物儿歌", skill: "listen" },
  { id: "story", icon: "📖", label: "小熊帽子", skill: "speak" },
  { id: "pattern", icon: "🧩", label: "找规律", skill: "read" },
  { id: "bear", icon: "🧸", label: "小熊换装", skill: "listen" },
  { id: "hanfu", icon: "🎎", label: "汉服探索", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", skill: "write" },
];

function clothIconSVG(kind, color = "#5ea6f0", size = 46) {
  const stroke = color === "#f8fafc" || color === "#fff" ? "#64748b" : "#334155";
  const shapes = {
    shirt: `<path d="M18 14 L26 10 Q32 15 38 10 L46 14 L56 26 L47 33 L43 27 L43 52 L21 52 L21 27 L17 33 L8 26 Z" fill="${color}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`,
    coat: `<path d="M18 12 L27 10 L32 22 L37 10 L46 12 L56 28 L47 34 L43 26 L45 53 L19 53 L21 26 L17 34 L8 28 Z" fill="${color}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/><line x1="32" y1="22" x2="32" y2="53" stroke="${stroke}" stroke-width="2"/><circle cx="28" cy="34" r="2" fill="#fff"/><circle cx="28" cy="43" r="2" fill="#fff"/>`,
    skirt: `<path d="M21 16 L43 16 L54 50 L10 50 Z" fill="${color}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/><rect x="20" y="13" width="24" height="6" rx="2" fill="${color}" stroke="${stroke}" stroke-width="2"/>`,
    hat: `<ellipse cx="32" cy="42" rx="24" ry="7" fill="${color}" stroke="${stroke}" stroke-width="2.5"/><path d="M17 41 Q18 18 32 18 Q46 18 47 41 Z" fill="${color}" stroke="${stroke}" stroke-width="2.5"/><path d="M17.5 34 Q32 39 46.5 34" stroke="rgba(255,255,255,0.65)" stroke-width="3" fill="none"/>`,
    shoes: `<path d="M8 38 L10 22 L20 22 L21 31 L30 34 Q33 36 30 42 L8 42 Z" fill="${color}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/><path d="M35 38 L37 22 L47 22 L48 31 L57 34 Q60 36 57 42 L35 42 Z" fill="${color}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>`,
  };
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="cloth-svg">${shapes[kind] || shapes.shirt}</svg>`;
}

function toyBearSVG(worn) {
  const { shirt, coat, skirt, hat, shoes } = worn;
  return `
    <svg viewBox="0 0 220 240" class="bear-svg">
      <!-- ears -->
      <circle cx="72" cy="54" r="22" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <circle cx="72" cy="54" r="11" fill="#f3d2b3"/>
      <circle cx="148" cy="54" r="22" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <circle cx="148" cy="54" r="11" fill="#f3d2b3"/>
      <!-- arms -->
      <ellipse cx="52" cy="146" rx="18" ry="30" transform="rotate(28 52 146)" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <ellipse cx="168" cy="146" rx="18" ry="30" transform="rotate(-28 168 146)" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <!-- legs -->
      <ellipse cx="78" cy="206" rx="22" ry="20" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <ellipse cx="142" cy="206" rx="22" ry="20" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <!-- torso -->
      <ellipse cx="110" cy="158" rx="48" ry="50" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <ellipse cx="110" cy="164" rx="28" ry="28" fill="#f3d2b3"/>
      <!-- worn shirt -->
      ${
        shirt
          ? `<path d="M68 122 L88 112 Q110 124 132 112 L152 122 L166 146 L149 156 L144 142 L144 176 L76 176 L76 142 L71 156 L54 146 Z" fill="${shirt}" stroke="#334155" stroke-width="2.5"/>`
          : ""
      }
      <!-- worn coat -->
      ${
        coat
          ? `<path d="M64 118 L90 110 L110 132 L130 110 L156 118 L172 150 L152 159 L144 142 L148 184 L72 184 L76 142 L68 159 L48 150 Z" fill="${coat}" stroke="#334155" stroke-width="2.5"/><line x1="110" y1="132" x2="110" y2="184" stroke="#334155" stroke-width="2.2"/><circle cx="102" cy="152" r="3" fill="#fff"/><circle cx="102" cy="168" r="3" fill="#fff"/>`
          : ""
      }
      <!-- worn skirt -->
      ${
        skirt
          ? `<path d="M76 168 L144 168 L158 202 L62 202 Z" fill="${skirt}" stroke="#334155" stroke-width="2.5"/>`
          : ""
      }
      <!-- worn shoes -->
      ${
        shoes
          ? `<ellipse cx="78" cy="214" rx="25" ry="13" fill="${shoes}" stroke="#334155" stroke-width="2.5"/>
             <ellipse cx="142" cy="214" rx="25" ry="13" fill="${shoes}" stroke="#334155" stroke-width="2.5"/>`
          : ""
      }
      <!-- head -->
      <ellipse cx="110" cy="84" rx="48" ry="42" fill="#c99363" stroke="#5b3b22" stroke-width="3"/>
      <ellipse cx="110" cy="94" rx="20" ry="15" fill="#f3d2b3"/>
      <ellipse cx="110" cy="88" rx="6" ry="4.5" fill="#4a2e19"/>
      <path d="M102 99 Q110 105 118 99" stroke="#4a2e19" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="92" cy="76" r="4.5" fill="#2d1d12"/>
      <circle cx="128" cy="76" r="4.5" fill="#2d1d12"/>
      <circle cx="90.5" cy="74.5" r="1.5" fill="#fff"/>
      <circle cx="126.5" cy="74.5" r="1.5" fill="#fff"/>
      <circle cx="76" cy="92" r="7" fill="#ff9fb2" opacity="0.45"/>
      <circle cx="144" cy="92" r="7" fill="#ff9fb2" opacity="0.45"/>
      <!-- worn hat -->
      ${
        hat
          ? `<ellipse cx="110" cy="52" rx="52" ry="11" fill="${hat}" stroke="#334155" stroke-width="2.5"/>
             <path d="M76 51 Q78 16 110 16 Q142 16 144 51 Z" fill="${hat}" stroke="#334155" stroke-width="2.5"/>
             <path d="M77 41 Q110 47 143 41" stroke="rgba(255,255,255,0.6)" stroke-width="4" fill="none"/>`
          : ""
      }
    </svg>
  `;
}

function hanfuPairSVG() {
  return `
    <svg viewBox="0 0 420 270" class="hanfu-svg">
      <!-- Boy Hanfu -->
      <g transform="translate(30,10)">
        <rect x="64" y="14" width="66" height="40" rx="8" fill="#5e6e70" stroke="#334155" stroke-width="2.5"/>
        <ellipse cx="97" cy="76" rx="28" ry="26" fill="#ffe3ca" stroke="#5b3b22" stroke-width="2"/>
        <circle cx="87" cy="74" r="3" fill="#2d201c"/><circle cx="107" cy="74" r="3" fill="#2d201c"/>
        <path d="M89 86 Q97 92 105 86" stroke="#b95656" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- blue robe (coat) -->
        <path d="M62 104 L132 104 L162 166 L142 182 L126 154 L134 232 L60 232 L68 154 L52 182 L32 166 Z" fill="#cde8fb" stroke="#2f568a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M82 104 L112 104 L97 132 Z" fill="#2f568a"/>
        <rect x="65" y="146" width="64" height="10" rx="3" fill="#3a6aa8"/>
        <!-- shoes -->
        <ellipse cx="82" cy="238" rx="14" ry="8" fill="#2d3748"/>
        <ellipse cx="112" cy="238" rx="14" ry="8" fill="#2d3748"/>
      </g>
      <!-- Girl Hanfu -->
      <g transform="translate(212,10)">
        <circle cx="64" cy="70" r="11" fill="#4f3326"/><circle cx="130" cy="70" r="11" fill="#4f3326"/>
        <ellipse cx="97" cy="72" rx="28" ry="26" fill="#ffe3ca" stroke="#5b3b22" stroke-width="2"/>
        <path d="M69 68 Q75 40 97 40 Q119 40 125 68 Q109 53 97 56 Q85 53 69 68 Z" fill="#4f3326"/>
        <circle cx="87" cy="72" r="3" fill="#2d201c"/><circle cx="107" cy="72" r="3" fill="#2d201c"/>
        <path d="M89 84 Q97 90 105 84" stroke="#c94b4b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- red top (coat) -->
        <path d="M62 102 L132 102 L162 152 L144 166 L124 140 L124 146 L70 146 L70 140 L50 166 L32 152 Z" fill="#c93f32" stroke="#7d231a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M83 102 L111 102 L97 128 Z" fill="#fff5e6"/>
        <!-- pleated skirt -->
        <path d="M68 146 L126 146 L144 232 L50 232 Z" fill="#f7e7ba" stroke="#a68b46" stroke-width="2.5"/>
        <line x1="82" y1="146" x2="72" y2="232" stroke="#d9c382" stroke-width="1.8"/>
        <line x1="97" y1="146" x2="97" y2="232" stroke="#d9c382" stroke-width="1.8"/>
        <line x1="112" y1="146" x2="122" y2="232" stroke="#d9c382" stroke-width="1.8"/>
        <!-- embroidered shoes -->
        <ellipse cx="83" cy="238" rx="13" ry="8" fill="#f29cb5" stroke="#9e4762" stroke-width="1.5"/>
        <ellipse cx="111" cy="238" rx="13" ry="8" fill="#f29cb5" stroke="#9e4762" stroke-width="1.5"/>
      </g>
    </svg>
  `;
}

export function createClothesController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-clothes-v1",
    unitId: "clothes",
    stations: CLOTHES_STATIONS,
    titleAllDone: "Unit 5 Clothes 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "story") renderStoryStation(overlay, ctx);
      else if (stationId === "pattern") renderPatternStation(overlay, ctx);
      else if (stationId === "bear") renderBearStation(overlay, ctx);
      else if (stationId === "hanfu") renderHanfuStation(overlay, ctx);
      else if (stationId === "abc") renderAbcStation(overlay, ctx);
    },
  });

  // 1. Song & Listen (PDF p.31)
  function renderSongStation(overlay, ctx) {
    let tab = "learn";
    let quizQueue = [];
    let quizIdx = 0;
    let locked = false;
    let songToken = 0;

    function startQuiz() {
      songToken += 1;
      tab = "quiz";
      quizQueue = shuffle(CLOTHES_ITEMS);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 衣物儿歌 · Let's start!",
          "PDF 第31页：点一点衣物单词，再唱阳光儿歌",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找衣服</button>
            </div>
            <div class="f-word-grid">
              ${CLOTHES_ITEMS.map(
                (c) => `
                <button class="f-word-card" style="--card-bg:${c.bg}; --card-accent:${c.color}" data-say-word="${c.en}" type="button">
                  <img src="${c.sprite}" alt="${c.en}" draggable="false"/>
                  <strong>${c.en}</strong>
                  <span>${c.zh}</span>
                </button>`,
              ).join("")}
            </div>
            <div class="f-chant-box">
              <div class="f-chant-head">
                <strong>🎶 Listen and sing</strong>
                <button class="game-btn primary f-sm-btn" data-play-song type="button">▶ 播放整首</button>
              </div>
              <div class="f-chant-lines">
                ${SONG_LINES.map(
                  (line, i) => `
                  <button class="f-chant-line" data-line-idx="${i}" data-line="${line.en}" type="button">
                    <span class="f-dot" style="background:${CLOTHES_ITEMS[i]?.color || "#ff8a3d"}"></span>
                    <span>${line.en}</span>
                    <small>${line.zh}</small>
                  </button>`,
                ).join("")}
              </div>
            </div>
            <div class="f-actions-center">
              <button class="game-btn primary" data-go-quiz type="button">我学会了，去听音闯关 →</button>
            </div>
          `,
          "song",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="quiz"]').addEventListener("click", startQuiz);
        overlay.querySelector("[data-go-quiz]").addEventListener("click", startQuiz);
        overlay.querySelectorAll("[data-say-word]").forEach((btn) => {
          btn.addEventListener("click", () => {
            songToken += 1;
            btn.classList.remove("is-bounce");
            void btn.offsetWidth;
            btn.classList.add("is-bounce");
            speak(btn.dataset.sayWord);
          });
        });
        overlay.querySelectorAll("[data-line]").forEach((btn) => {
          btn.addEventListener("click", () => {
            songToken += 1;
            overlay.querySelectorAll(".f-chant-line").forEach((n) => n.classList.remove("is-playing"));
            btn.classList.add("is-playing");
            speak(btn.dataset.line);
          });
        });
        overlay.querySelector("[data-play-song]").addEventListener("click", async () => {
          const myToken = ++songToken;
          const nodes = [...overlay.querySelectorAll(".f-chant-line")];
          for (let i = 0; i < SONG_LINES.length; i += 1) {
            if (ctx.isDisposed() || myToken !== songToken || ctx.getActiveStation() !== "song" || tab !== "learn") return;
            nodes.forEach((n) => n.classList.remove("is-playing"));
            nodes[i]?.classList.add("is-playing");
            await speak(SONG_LINES[i].en);
          }
          nodes.forEach((n) => n.classList.remove("is-playing"));
        });
      } else {
        const target = quizQueue[quizIdx];
        overlay.innerHTML = ctx.modalShell(
          "👂 听音找衣服",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的衣服（单词已隐藏）`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找衣服</button>
            </div>
            <div class="f-progress-dots">
              ${quizQueue.map((_, i) => `<span class="f-pdot ${i < quizIdx ? "is-done" : i === quizIdx ? "is-now" : ""}"></span>`).join("")}
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的衣服！</p>
            </div>
            <div class="f-word-grid">
              ${CLOTHES_ITEMS.map(
                (c) => `
                <button class="f-word-card" style="--card-bg:${c.bg}; --card-accent:${c.color}" data-pick="${c.id}" type="button">
                  <img src="${c.sprite}" alt="clothes" draggable="false"/>
                  <strong class="f-hidden-label">?</strong>
                </button>`,
              ).join("")}
            </div>
          `,
          "song",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="learn"]').addEventListener("click", () => { tab = "learn"; draw(); });
        overlay.querySelector("[data-replay]").addEventListener("click", () => speak(target.en));
        overlay.querySelectorAll("[data-pick]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (locked) return;
            if (btn.dataset.pick === target.id) {
              locked = true;
              clearWeakWord(target.en);
              btn.classList.add("is-correct");
              btn.querySelector(".f-hidden-label").textContent = `${target.en} · ${target.zh}`;
              overlay.querySelector("[data-msg]").textContent = `答对啦！是 ${target.en}（${target.zh}）！`;
              ctx.givePoints(10, `答对啦！${target.en}`);
              window.setTimeout(() => {
                locked = false;
                quizIdx += 1;
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "听音找衣服全部完成！");
                else { draw(); speak(quizQueue[quizIdx].en); }
              }, 900);
            } else {
              markWeakWord(target.en);
              btn.classList.add("is-wrong");
              ctx.gentleMiss("再听一次试试看！");
              window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(target.en); }, 420);
            }
          });
        });
      }
    }
    draw();
  }

  // 2. Story & Match (PDF p.32-33)
  function renderStoryStation(overlay, ctx) {
    let tab = "read";
    let panelIdx = 0;
    const assigned = {}; // code -> "sister" | "jeff"

    function sceneEmoji(scene) {
      return {
        shoes: `<div class="u-story-art">👦 <span>+</span> 👟<br><small>准备出门啦！</small></div>`,
        coat: `<div class="u-story-art">🌬️ <span>+</span> 🧥<br><small>刮风了，快穿外套</small></div>`,
        nohat: `<div class="u-story-art">👦🙅 <span>+</span> 🎩<br><small>不要黑色帽子！</small></div>`,
        bear: `<div class="u-story-art">🧸🎩 <span>←</span> 👧<br><small>小熊也戴着黑帽子！</small></div>`,
        happy: `<div class="u-story-art">👦🎩😄 🧸🎩<br><small>太好啦，喜欢我的帽子！</small></div>`,
      }[scene] || "";
    }

    function draw() {
      if (tab === "read") {
        const p = STORY_PANELS[panelIdx];
        overlay.innerHTML = ctx.modalShell(
          "📖 小熊和黑帽子 · Let's read!",
          `PDF 第32页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab" data-tab="match" type="button">2. 衣物分一分</button>
            </div>
            <div class="f-story-stage">
              <div class="f-story-art">${sceneEmoji(p.scene)}</div>
              <div class="f-story-bubble">
                <span class="f-speaker-tag">${p.speaker}</span>
                <p class="f-story-en">${p.en}</p>
                ${p.extra ? `<p class="u-story-extra">${p.extra}</p>` : ""}
                <small>${p.zh}</small>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-next type="button">
                    ${panelIdx < STORY_PANELS.length - 1 ? "🗣️ 下一幕 →" : "去分一分衣物 →"}
                  </button>
                </div>
              </div>
            </div>
            <div class="f-progress-dots">
              ${STORY_PANELS.map((_, i) => `<button class="f-pdot-btn ${i === panelIdx ? "is-now" : i < panelIdx ? "is-done" : ""}" data-jump="${i}" type="button">${i + 1}</button>`).join("")}
            </div>
          `,
          "story",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="match"]').addEventListener("click", () => { tab = "match"; draw(); });
        overlay.querySelector("[data-say]").addEventListener("click", () => speak(p.en));
        overlay.querySelector("[data-next]").addEventListener("click", () => {
          if (panelIdx < STORY_PANELS.length - 1) {
            panelIdx += 1;
            draw();
            speak(STORY_PANELS[panelIdx].en);
          } else {
            ctx.givePoints(8, "故事读完啦！");
            tab = "match";
            draw();
          }
        });
        overlay.querySelectorAll("[data-jump]").forEach((btn) => {
          btn.addEventListener("click", () => { panelIdx = Number(btn.dataset.jump); draw(); speak(STORY_PANELS[panelIdx].en); });
        });
      } else {
        const doneCount = Object.keys(assigned).length;
        const currentItem = MATCH_CLOTHES.find((c) => !assigned[c.code]);
        overlay.innerHTML = ctx.modalShell(
          "🧺 衣物分一分 · Look and match",
          `PDF 第33页：这些衣服分别是谁的？（已分好 ${doneCount} / ${MATCH_CLOTHES.length}）`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab is-active" data-tab="match" type="button">2. 衣物分一分</button>
            </div>
            ${
              currentItem
                ? `
                <div class="u-sort-center">
                  <div class="u-sort-card">
                    ${clothIconSVG(currentItem.kind, currentItem.color, 76)}
                    <strong>${currentItem.label}</strong>
                  </div>
                  <p>这是 <b>姐姐 Sister</b> 还是 <b>弟弟 Jeff</b> 的？</p>
                  <div class="u-owner-btns">
                    <button class="u-owner-btn is-sister" data-owner="sister" type="button">
                      <span class="u-owner-emoji">👧</span>
                      <strong>Sister（姐姐）</strong>
                      <small>粉色外套 / 蓝帽 / 紫鞋</small>
                    </button>
                    <button class="u-owner-btn is-jeff" data-owner="jeff" type="button">
                      <span class="u-owner-emoji">👦</span>
                      <strong>Jeff（弟弟）</strong>
                      <small>蓝外套 / 黑帽 / 蓝鞋</small>
                    </button>
                  </div>
                </div>
              `
                : ""
            }
            <div class="u-sorted-grid">
              <div class="u-sorted-col">
                <strong>👧 Sister</strong>
                <div class="u-mini-row">
                  ${MATCH_CLOTHES.filter((c) => assigned[c.code] === "sister").map((c) => clothIconSVG(c.kind, c.color, 42)).join("") || `<small>还没有</small>`}
                </div>
              </div>
              <div class="u-sorted-col">
                <strong>👦 Jeff</strong>
                <div class="u-mini-row">
                  ${MATCH_CLOTHES.filter((c) => assigned[c.code] === "jeff").map((c) => clothIconSVG(c.kind, c.color, 42)).join("") || `<small>还没有</small>`}
                </div>
              </div>
            </div>
          `,
          "story",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="read"]').addEventListener("click", () => { tab = "read"; draw(); });
        overlay.querySelectorAll("[data-owner]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (!currentItem) return;
            if (btn.dataset.owner === currentItem.owner) {
              assigned[currentItem.code] = currentItem.owner;
              ctx.givePoints(8, `分对啦！${currentItem.label}`);
              if (Object.keys(assigned).length === MATCH_CLOTHES.length) {
                window.setTimeout(() => ctx.showStationComplete(overlay, "story", "6 件衣服全部物归原主啦！"), 600);
              } else {
                draw();
              }
            } else {
              btn.classList.add("is-wrong");
              ctx.gentleMiss("回想一下故事里是谁穿的哦！");
              window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
            }
          });
        });
      }
    }
    draw();
    speak(STORY_PANELS[0].en);
  }

  // 3. Pattern Game (PDF p.34)
  function renderPatternStation(overlay, ctx) {
    let idx = 0;
    let locked = false;

    function draw() {
      const p = PATTERNS[idx];
      const opts = shuffle(p.options);
      overlay.innerHTML = ctx.modalShell(
        "🧩 找规律 · Look, think and say",
        `PDF 第34页：第 ${idx + 1} / ${PATTERNS.length} 题 · 问号处应该是什么衣服？`,
        `
          <div class="f-progress-dots">
            ${PATTERNS.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}
          </div>
          <div class="u-pattern-row">
            ${p.seq
              .map((cell) =>
                cell
                  ? `<div class="u-pattern-cell">${clothIconSVG(cell.kind, cell.color, 44)}</div>`
                  : `<div class="u-pattern-cell is-mystery" data-mystery>?</div>`,
              )
              .join("")}
          </div>
          <div class="u-pattern-opts">
            ${opts.map((opt) => `<button class="game-btn" data-opt="${opt}" type="button">${opt}</button>`).join("")}
          </div>
        `,
        "pattern",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.opt === p.answer) {
            locked = true;
            btn.classList.add("is-right");
            const myst = overlay.querySelector("[data-mystery]");
            if (myst) {
              myst.classList.remove("is-mystery");
              myst.classList.add("is-revealed");
              myst.innerHTML = clothIconSVG(p.answerItem.kind, p.answerItem.color, 44);
            }
            ctx.givePoints(10, p.answer);
            speak(p.answer);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= PATTERNS.length) ctx.showStationComplete(overlay, "pattern", "6 组衣物规律全部答对啦！");
              else draw();
            }, 1050);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("仔细看看前面重复的颜色和衣服哦！");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  // 4. Toy Bear Dress-Up (PDF p.35)
  function renderBearStation(overlay, ctx) {
    let tab = "challenge";
    let challengeIdx = 0;
    let selectedKind = "shirt";
    let selectedColor = BEAR_COLORS[0].hex;
    let worn = {};

    function draw() {
      const ch = BEAR_CHALLENGES[challengeIdx];
      overlay.innerHTML = ctx.modalShell(
        "🧸 小熊换装 · Draw clothes for the toy bear",
        tab === "challenge"
          ? `PDF 第35页：任务 ${challengeIdx + 1} / ${BEAR_CHALLENGES.length}`
          : "自由搭配模式：给小熊穿上你喜欢的颜色吧！",
        `
          <div class="f-tabs">
            <button class="f-tab ${tab === "challenge" ? "is-active" : ""}" data-tab="challenge" type="button">1. 听指令换装</button>
            <button class="f-tab ${tab === "free" ? "is-active" : ""}" data-tab="free" type="button">2. 自由换装</button>
          </div>
          <div class="u-bear-layout">
            <div class="u-bear-stage">
              ${toyBearSVG(worn)}
            </div>
            <div class="u-bear-controls">
              ${
                tab === "challenge"
                  ? `<div class="u-bear-prompt">
                       <button class="game-btn primary f-sm-btn" data-say-ch type="button">🔊 听指令</button>
                       <p>${ch.say}</p>
                       <small>${ch.zh}</small>
                     </div>`
                  : `<div class="u-bear-prompt"><p>选一件衣服，再点一种颜色穿上！</p></div>`
              }
              <div class="u-ctrl-label">1. 选衣物</div>
              <div class="u-chip-row">
                ${CLOTHES_ITEMS.map(
                  (c) => `<button class="game-btn f-sm-btn ${selectedKind === c.id ? "is-picked" : ""}" data-kind="${c.id}" type="button">${c.en} ${c.zh}</button>`,
                ).join("")}
              </div>
              <div class="u-ctrl-label">2. 选颜色</div>
              <div class="u-color-row">
                ${BEAR_COLORS.map(
                  (col) => `<button class="u-color-dot ${selectedColor === col.hex ? "is-picked" : ""}" data-color="${col.hex}" data-color-id="${col.id}" style="background:${col.hex}" title="${col.id} ${col.zh}" type="button"><span>${col.zh}</span></button>`,
                ).join("")}
              </div>
              <div class="f-actions-left">
                <button class="game-btn" data-reset-bear type="button">重置</button>
                <button class="game-btn primary" data-put-on type="button">✨ 给小熊穿上</button>
              </div>
            </div>
          </div>
        `,
        "bear",
      );
      ctx.bindClose(overlay);
      overlay.querySelector('[data-tab="challenge"]').addEventListener("click", () => { tab = "challenge"; worn = {}; draw(); speak(BEAR_CHALLENGES[challengeIdx].say); });
      overlay.querySelector('[data-tab="free"]').addEventListener("click", () => { tab = "free"; draw(); });
      overlay.querySelector("[data-say-ch]")?.addEventListener("click", () => speak(ch.say));
      overlay.querySelectorAll("[data-kind]").forEach((btn) => {
        btn.addEventListener("click", () => { selectedKind = btn.dataset.kind; draw(); });
      });
      overlay.querySelectorAll("[data-color]").forEach((btn) => {
        btn.addEventListener("click", () => { selectedColor = btn.dataset.color; draw(); });
      });
      overlay.querySelector("[data-reset-bear]").addEventListener("click", () => { worn = {}; draw(); });
      overlay.querySelector("[data-put-on]").addEventListener("click", () => {
        const colObj = BEAR_COLORS.find((c) => c.hex === selectedColor);
        worn = { ...worn, [selectedKind]: selectedColor };
        if (tab === "challenge") {
          if (selectedKind === ch.item && colObj?.id === ch.color) {
            ctx.givePoints(10, `穿对啦！${ch.say}`);
            speak(ch.say);
            draw();
            window.setTimeout(() => {
              if (challengeIdx < BEAR_CHALLENGES.length - 1) {
                challengeIdx += 1;
                draw();
                speak(BEAR_CHALLENGES[challengeIdx].say);
              } else {
                ctx.showStationComplete(overlay, "bear", "小熊换装挑战全部完成！");
              }
            }, 950);
          } else {
            ctx.gentleMiss(`再听一次哦：${ch.zh}`);
            draw();
            speak(ch.say);
          }
        } else {
          speak(selectedKind);
          draw();
        }
      });
    }
    draw();
    speak(BEAR_CHALLENGES[0].say);
  }

  // 5. Hanfu Explore (PDF p.36)
  function renderHanfuStation(overlay, ctx) {
    let selectedWord = "coat";
    const filled = {}; // slotNum -> word

    function draw() {
      overlay.innerHTML = ctx.modalShell(
        "🎎 汉服探索 · Let's explore!",
        "PDF 第36页：先选下面的单词，再点汉服上的编号圈圈",
        `
          <div class="u-hanfu-wrap">
            <div class="u-hanfu-canvas">
              ${hanfuPairSVG()}
              ${HANFU_SLOTS.map(
                (sl) => `
                <button class="u-hanfu-slot ${filled[sl.num] ? "is-filled" : ""}" style="left:${sl.x}%; top:${sl.y}%" data-slot="${sl.num}" type="button">
                  ${filled[sl.num] ? `${sl.num} ${filled[sl.num]}` : sl.num}
                </button>`,
              ).join("")}
            </div>
            <div class="u-hanfu-bank">
              ${[
                { code: "a", word: "coat", zh: "外套/袍" },
                { code: "b", word: "skirt", zh: "裙子" },
                { code: "c", word: "hat", zh: "帽子" },
                { code: "d", word: "shoes", zh: "鞋子" },
              ]
                .map(
                  (w) => `
                <button class="game-btn ${selectedWord === w.word ? "is-picked" : ""}" data-word="${w.word}" type="button">
                  <b>${w.code}</b> ${w.word} · ${w.zh}
                </button>`,
                )
                .join("")}
            </div>
            <p class="u-hanfu-q">
              <button class="game-btn f-sm-btn" data-say-hanfu type="button">🔊 What's your favourite hanfu?</button>
              <small>你最喜欢哪套汉服呢？</small>
            </p>
          </div>
        `,
        "hanfu",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-say-hanfu]").addEventListener("click", () => speak("What's your favourite hanfu?"));
      overlay.querySelectorAll("[data-word]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedWord = btn.dataset.word;
          speak(selectedWord);
          draw();
        });
      });
      overlay.querySelectorAll("[data-slot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const num = Number(btn.dataset.slot);
          const slot = HANFU_SLOTS.find((s) => s.num === num);
          if (!slot || filled[num]) return;
          if (selectedWord === slot.answer) {
            filled[num] = slot.answer;
            ctx.givePoints(8, `标注正确！${slot.answer}`);
            speak(slot.answer);
            if (Object.keys(filled).length === HANFU_SLOTS.length) {
              window.setTimeout(() => ctx.showStationComplete(overlay, "hanfu", "汉服 6 个部位全部标注完成！"), 700);
            } else {
              draw();
            }
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss(`这个位置是「${slot.zh}」哦！`);
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  // 6. ABCs & Spell (PDF p.34 Ii/Jj)
  function renderAbcStation(overlay, ctx) {
    let tab = "abc";
    let traceIdx = 0;
    const traceChars = ["I", "i", "J", "j"];
    let spellIdx = 0;
    const spellWords = ["coat", "hat", "shirt", "skirt", "shoes"];
    let built = [];
    let tiles = [];
    const initWord = () => {
      built = [];
      tiles = shuffle(spellWords[spellIdx].split("").map((ch, i) => ({ id: i, ch, used: false })));
    };
    initWord();

    function draw() {
      if (tab === "abc") {
        overlay.innerHTML = ctx.modalShell(
          "🔤 Fun with ABCs · Ii & Jj",
          "PDF 第34页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Ii & Jj 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 衣物词拼写</button>
            </div>
            <div class="f-abc-grid">
              ${ABC_CARDS.map(
                (c) => `
                <div class="f-abc-card" style="--abc-color:${c.color}; --abc-bg:${c.bg}">
                  <div class="f-abc-top">
                    <span class="f-abc-letters">${c.letter}${c.lower}</span>
                    <div class="f-abc-pic"><span class="f-abc-emoji">${c.emoji}</span><strong>${c.word}</strong><small>${c.zh}</small></div>
                  </div>
                  <p class="f-abc-chant">${c.chant}</p>
                  <div class="f-actions-center">
                    <button class="game-btn f-sm-btn" data-say="${c.letter}" type="button">🔊 ${c.letter}</button>
                    <button class="game-btn f-sm-btn" data-say="${c.word}" type="button">🔊 ${c.word}</button>
                    <button class="game-btn primary f-sm-btn" data-say="${c.chant}" type="button">🎶 歌谣</button>
                  </div>
                </div>`,
              ).join("")}
            </div>
            <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 Ii / Jj →</button></div>
          `,
          "abc",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="trace"]').addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelector('[data-tab="spell"]').addEventListener("click", () => { tab = "spell"; draw(); });
        overlay.querySelector("[data-go-trace]").addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelectorAll("[data-say]").forEach((btn) => btn.addEventListener("click", () => speak(btn.dataset.say)));
      } else if (tab === "trace") {
        const ch = traceChars[traceIdx];
        overlay.innerHTML = ctx.modalShell(
          `✍️ 黑板描红：${ch}`,
          `用鼠标或手指沿着字母描写 (${traceIdx + 1} / ${traceChars.length})`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Ii & Jj 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 衣物词拼写</button>
            </div>
            <div class="f-char-pills">
              ${traceChars.map((c, i) => `<button class="f-char-pill ${i === traceIdx ? "is-active" : ""}" data-ci="${i}" type="button">${c}</button>`).join("")}
            </div>
            <div class="trace-box f-trace-box"><div class="f-trace-guide"></div><div class="trace-letter">${ch}</div><canvas width="240" height="240" data-canvas></canvas></div>
            <div class="f-actions-center">
              <button class="game-btn" data-say-ch type="button">🔊 听发音</button>
              <button class="game-btn" data-clear type="button">🧽 重写</button>
              <button class="game-btn primary" data-done type="button">✓ 我写好了 (+6)</button>
            </div>
          `,
          "abc",
        );
        ctx.bindClose(overlay);
        bindTraceCanvas(overlay, "[data-clear]");
        overlay.querySelector('[data-tab="abc"]').addEventListener("click", () => { tab = "abc"; draw(); });
        overlay.querySelector('[data-tab="spell"]').addEventListener("click", () => { tab = "spell"; draw(); });
        overlay.querySelectorAll("[data-ci]").forEach((btn) => btn.addEventListener("click", () => { traceIdx = Number(btn.dataset.ci); draw(); speak(traceChars[traceIdx].toUpperCase()); }));
        overlay.querySelector("[data-say-ch]").addEventListener("click", () => speak(ch.toUpperCase()));
        overlay.querySelector("[data-done]").addEventListener("click", () => {
          ctx.givePoints(6, `${ch} 写得真漂亮！`);
          if (traceIdx < traceChars.length - 1) { traceIdx += 1; window.setTimeout(draw, 450); }
          else { tab = "spell"; window.setTimeout(() => { draw(); speak(spellWords[spellIdx]); }, 550); }
        });
      } else {
        const word = spellWords[spellIdx];
        const info = CLOTHES_MAP[word];
        overlay.innerHTML = ctx.modalShell(
          "🧩 拼写衣物单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Ii & Jj 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 衣物词拼写</button>
            </div>
            <div class="f-spell-head">
              <img src="${info.sprite}" alt="${word}" class="f-spell-img"/>
              <div>
                <strong>${info.zh}</strong>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say type="button">🔊 听发音</button>
                  <button class="game-btn f-sm-btn" data-hint type="button">💡 提示</button>
                </div>
              </div>
            </div>
            <div class="f-spell-slots">${word.split("").map((_, i) => `<span class="f-spell-slot ${built[i] ? "is-filled" : ""}">${built[i]?.ch || ""}</span>`).join("")}</div>
            <div class="f-spell-tiles">${tiles.map((t) => `<button class="f-letter-tile ${t.used ? "is-used" : ""}" data-tid="${t.id}" type="button" ${t.used ? "disabled" : ""}>${t.ch}</button>`).join("")}</div>
            <div class="f-actions-center">
              <button class="game-btn" data-undo type="button">⌫ 退格</button>
              <button class="game-btn primary" data-check type="button">✓ 检查拼写</button>
            </div>
          `,
          "abc",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="abc"]').addEventListener("click", () => { tab = "abc"; draw(); });
        overlay.querySelector('[data-tab="trace"]').addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelector("[data-say]").addEventListener("click", () => speak(word));
        overlay.querySelector("[data-hint]").addEventListener("click", () => {
          const need = word[built.length];
          const found = tiles.find((t) => !t.used && t.ch === need);
          if (found) { found.used = true; built.push(found); draw(); }
        });
        overlay.querySelector("[data-undo]").addEventListener("click", () => { const last = built.pop(); if (last) last.used = false; draw(); });
        overlay.querySelectorAll("[data-tid]").forEach((btn) => btn.addEventListener("click", () => {
          const tile = tiles.find((t) => t.id === Number(btn.dataset.tid));
          if (tile && !tile.used) { tile.used = true; built.push(tile); draw(); }
        }));
        overlay.querySelector("[data-check]").addEventListener("click", () => {
          if (built.map((b) => b.ch).join("") === word) {
            clearWeakWord(word);
            ctx.givePoints(12, `拼对啦！${word}`);
            speak(word);
            window.setTimeout(() => {
              if (spellIdx < spellWords.length - 1) { spellIdx += 1; initWord(); draw(); speak(spellWords[spellIdx]); }
              else ctx.showStationComplete(overlay, "abc", "Ii/Jj 拼读、描红和 5 个衣物词全部完成！");
            }, 850);
          } else {
            markWeakWord(word);
            ctx.gentleMiss("顺序还不对哦，可以点「💡 提示」帮忙！");
            built.forEach((b) => { b.used = false; });
            built = [];
            window.setTimeout(draw, 450);
          }
        });
      }
    }
    draw();
  }

  return {
    ...hub,
    onStagePropClick(propId, node) {
      const info = CLOTHES_MAP[propId];
      if (!info) return;
      node?.classList.remove("is-right");
      void node?.offsetWidth;
      node?.classList.add("is-right");
      speak(info.en);
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = `${info.en} · ${info.zh}`;
      window.setTimeout(() => node?.classList.remove("is-right"), 700);
    },
  };
}
