import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const SEASON_ITEMS = [
  { id: "spring", en: "spring", zh: "春天", color: "#f28cb1", bg: "#fff0f6", sprite: "/sprites/prop-spring.webp" },
  { id: "summer", en: "summer", zh: "夏天", color: "#f5a623", bg: "#fff7e6", sprite: "/sprites/prop-summer.webp" },
  { id: "autumn", en: "autumn", zh: "秋天", color: "#e67e22", bg: "#fff2e6", sprite: "/sprites/prop-autumn.webp" },
  { id: "winter", en: "winter", zh: "冬天", color: "#4d9cf5", bg: "#edf5ff", sprite: "/sprites/prop-winter.webp" },
];
const SEASON_MAP = Object.fromEntries(SEASON_ITEMS.map((item) => [item.id, item]));

const SONG_LINES = [
  { en: "Spring, summer, autumn, winter.", zh: "春天、夏天、秋天、冬天。" },
  { en: "Four seasons of the year!", zh: "一年的四个季节！" },
  { en: "It's spring.", zh: "这是春天。" },
  { en: "It's summer.", zh: "这是夏天。" },
  { en: "It's autumn.", zh: "这是秋天。" },
  { en: "It's winter.", zh: "这是冬天。" },
  { en: "Four seasons of the year!", zh: "一年的四个季节！" },
];

const STORY_PANELS = [
  { id: "spring", speaker: "Girl", en: "It's spring. I like spring.", extra: "Red, yellow, green... Lots of colours!", zh: "春天到了，我喜欢春天。好多颜色！", emoji: "🌸🎨🌼" },
  { id: "summer", speaker: "Kids", en: "It's summer. I like summer.", extra: "Let's play!", zh: "夏天到了，我喜欢夏天。我们一起玩吧！", emoji: "🏐☀️😄" },
  { id: "autumn", speaker: "Kids", en: "It's autumn. I like autumn.", extra: "Let's make some pictures!", zh: "秋天到了，我喜欢秋天。我们来做画吧！", emoji: "🍂🖼️🍁" },
  { id: "winter", speaker: "Kids", en: "It's winter. I like winter.", extra: "Go!", zh: "冬天到了，我喜欢冬天。出发！", emoji: "⛷️❄️🏁" },
];

const NUMBER_PICS = [
  { id: "summer", order: 2, emoji: "🏐", label: "It's summer." },
  { id: "spring", order: 1, emoji: "🎨", label: "It's spring." },
  { id: "winter", order: 4, emoji: "⛷️", label: "It's winter." },
  { id: "autumn", order: 3, emoji: "🍂", label: "It's autumn." },
];

const GUESS_CARDS = [
  { id: "spring", clues: "🐦🪁🐞🌿", zh: "燕子、风筝、瓢虫、柳树" },
  { id: "autumn", clues: "🎃🥮🍂🍁", zh: "南瓜、月饼、落叶、枫叶" },
  { id: "summer", clues: "🍉🏖️🍦🌾", zh: "西瓜、沙滩、冰棍、稻谷" },
  { id: "winter", clues: "⛄⛷️🍲❄️", zh: "雪人、滑雪、火锅、雪花" },
];

const WINDOW_TASKS = [
  { season: "spring", weather: "sunny", say: "It's spring. It's sunny.", zh: "春天，天气晴朗。" },
  { season: "summer", weather: "sunny", say: "It's summer. It's sunny.", zh: "夏天，天气晴朗。" },
  { season: "autumn", weather: "windy", say: "It's autumn. It's windy.", zh: "秋天，刮风了。" },
  { season: "winter", weather: "snowy", say: "It's winter. It's snowy.", zh: "冬天，下雪了。" },
];

const WEATHER_CHOICES = [
  { id: "sunny", en: "sunny", zh: "晴朗", emoji: "☀️" },
  { id: "windy", en: "windy", zh: "刮风", emoji: "🌬️" },
  { id: "snowy", en: "snowy", zh: "下雪", emoji: "❄️" },
  { id: "rainy", en: "rainy", zh: "下雨", emoji: "🌧️" },
];

const EXPLORE_CARDS = [
  { id: "bear", emoji: "🐻💤", clue: "大熊在洞里睡觉", answer: "winter", say: "It's winter." },
  { id: "squirrel", emoji: "🐿️🌰", clue: "松鼠在收集坚果", answer: "autumn", say: "It's autumn." },
  { id: "frog", emoji: "🐸🌿", clue: "青蛙醒来，在池塘边", answer: "spring", say: "It's spring." },
  { id: "swallow", emoji: "🐦🏠", clue: "燕子飞回来筑巢", answer: "spring", say: "It's spring." },
];

const ABC_CARDS = [
  { letter: "G", lower: "g", word: "girl", zh: "女孩", emoji: "👧", chant: "Look at that girl, g, g, girl.", color: "#4cb050", bg: "#eefbe9" },
  { letter: "H", lower: "h", word: "hat", zh: "帽子", emoji: "🧢", chant: "Look at that hat, h, h, hat.", color: "#3f9cf5", bg: "#ebf5ff" },
];

export const SEASONS_STATIONS = [
  { id: "song", icon: "🎵", label: "四季儿歌", skill: "listen" },
  { id: "story", icon: "📖", label: "四季故事", skill: "speak" },
  { id: "guess", icon: "🔍", label: "看图猜季节", skill: "read" },
  { id: "window", icon: "🪟", label: "季节小窗", skill: "speak" },
  { id: "explore", icon: "🐾", label: "动物季节", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", skill: "write" },
];

export function createSeasonsController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-seasons-v1",
    unitId: "seasons",
    stations: SEASONS_STATIONS,
    titleAllDone: "Unit 4 Seasons 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "story") renderStoryStation(overlay, ctx);
      else if (stationId === "guess") renderGuessStation(overlay, ctx);
      else if (stationId === "window") renderWindowStation(overlay, ctx);
      else if (stationId === "explore") renderExploreStation(overlay, ctx);
      else if (stationId === "abc") renderAbcStation(overlay, ctx);
    },
  });

  function renderSongStation(overlay, ctx) {
    let tab = "learn";
    let quizQueue = [];
    let quizIdx = 0;
    let locked = false;
    let songToken = 0;

    function startQuiz() {
      songToken += 1;
      tab = "quiz";
      quizQueue = shuffle(SEASON_ITEMS);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 四季儿歌 · Let's start!",
          "PDF 第21页：点一点季节单词，再唱四季歌",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找季节</button>
            </div>
            <div class="f-word-grid">
              ${SEASON_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-say-word="${item.en}" type="button">
                  <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                  <strong>${item.en}</strong>
                  <span>${item.zh}</span>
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
                  <button class="f-chant-line" data-line="${line.en}" type="button">
                    <span class="f-dot" style="background:${SEASON_ITEMS[i % 4].color}"></span>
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
          "👂 听音找季节",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的季节`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找季节</button>
            </div>
            <div class="f-progress-dots">
              ${quizQueue.map((_, i) => `<span class="f-pdot ${i < quizIdx ? "is-done" : i === quizIdx ? "is-now" : ""}"></span>`).join("")}
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的季节！</p>
            </div>
            <div class="f-word-grid">
              ${SEASON_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                  <img src="${item.sprite}" alt="season" draggable="false"/>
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
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "听音找季节全部完成！");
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

  function renderStoryStation(overlay, ctx) {
    let tab = "read";
    let panelIdx = 0;
    const numbered = {};

    function draw() {
      if (tab === "read") {
        const panel = STORY_PANELS[panelIdx];
        overlay.innerHTML = ctx.modalShell(
          "📖 四季故事 · Let's read!",
          `PDF 第22页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab" data-tab="number" type="button">2. 给图画编号</button>
            </div>
            <div class="f-story-stage">
              <div class="f-story-art"><div class="u-story-art">${panel.emoji}<br><small>${SEASON_MAP[panel.id].zh}</small></div></div>
              <div class="f-story-bubble">
                <span class="f-speaker-tag">${panel.speaker}</span>
                <p class="f-story-en">${panel.en}</p>
                <p class="u-story-extra">${panel.extra}</p>
                <small>${panel.zh}</small>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-next type="button">
                    ${panelIdx < STORY_PANELS.length - 1 ? "🗣️ 我读完了，下一幕 →" : "去给图画编号 →"}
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
        overlay.querySelector('[data-tab="number"]').addEventListener("click", () => { tab = "number"; draw(); });
        overlay.querySelector("[data-say]").addEventListener("click", () => speak(panel.en));
        overlay.querySelector("[data-next]").addEventListener("click", () => {
          if (panelIdx < STORY_PANELS.length - 1) {
            panelIdx += 1;
            draw();
            speak(STORY_PANELS[panelIdx].en);
          } else {
            ctx.givePoints(8, "故事读完啦！");
            tab = "number";
            draw();
          }
        });
        overlay.querySelectorAll("[data-jump]").forEach((btn) => {
          btn.addEventListener("click", () => {
            panelIdx = Number(btn.dataset.jump);
            draw();
            speak(STORY_PANELS[panelIdx].en);
          });
        });
      } else {
        const current = NUMBER_PICS.find((pic) => !numbered[pic.id]);
        overlay.innerHTML = ctx.modalShell(
          "🔢 给图画编号 · Look, say and number",
          "PDF 第23页：按故事顺序，给四季图画标上 1 到 4",
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab is-active" data-tab="number" type="button">2. 给图画编号</button>
            </div>
            <div class="f-word-grid">
              ${NUMBER_PICS.map(
                (pic) => `
                <div class="f-word-card" style="--card-bg:${SEASON_MAP[pic.id].bg}; --card-accent:${SEASON_MAP[pic.id].color}">
                  <span style="font-size:42px">${pic.emoji}</span>
                  <strong>${numbered[pic.id] ? numbered[pic.id] : "?"}</strong>
                  <span>${pic.label}</span>
                </div>`,
              ).join("")}
            </div>
            ${
              current
                ? `<div class="f-listen-prompt">
                     <p>这是哪一幅？请选出故事里的顺序号。</p>
                     <p><b>${current.emoji} ${current.label}</b></p>
                     <div class="f-actions-center">
                       ${[1, 2, 3, 4].map((n) => `<button class="game-btn" data-num="${n}" type="button">${n}</button>`).join("")}
                     </div>
                   </div>`
                : ""
            }
          `,
          "story",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="read"]').addEventListener("click", () => { tab = "read"; draw(); });
        overlay.querySelectorAll("[data-num]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (!current) return;
            if (Number(btn.dataset.num) === current.order) {
              numbered[current.id] = current.order;
              ctx.givePoints(8, `编号正确！${current.label}`);
              speak(current.label);
              if (Object.keys(numbered).length === NUMBER_PICS.length) {
                window.setTimeout(() => ctx.showStationComplete(overlay, "story", "四季图画全部按顺序编好啦！"), 700);
              } else {
                draw();
              }
            } else {
              btn.classList.add("is-wrong");
              ctx.gentleMiss("回想故事顺序：春、夏、秋、冬。");
              window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
            }
          });
        });
      }
    }
    draw();
    speak(STORY_PANELS[0].en);
  }

  function renderGuessStation(overlay, ctx) {
    let idx = 0;
    let locked = false;
    const queue = shuffle(GUESS_CARDS);

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🔍 看图猜季节 · Look and guess",
        `PDF 第24页：第 ${idx + 1} / ${queue.length} 题`,
        `
          <div class="f-progress-dots">
            ${queue.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}
          </div>
          <div class="u-story-art">${card.clues}<br><small>${card.zh}</small></div>
          <div class="f-word-grid">
            ${SEASON_ITEMS.map(
              (item) => `
              <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>${item.en}</strong>
                <span>${item.zh}</span>
              </button>`,
            ).join("")}
          </div>
        `,
        "guess",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === card.id) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, `It's ${card.id}.`);
            speak(`It's ${card.id}.`);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "guess", "四组季节图画全部猜对啦！");
              else draw();
            }, 900);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再看看这些东西属于哪个季节。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderWindowStation(overlay, ctx) {
    let idx = 0;
    let pickSeason = null;
    let pickWeather = null;

    function draw() {
      const task = WINDOW_TASKS[idx];
      overlay.innerHTML = ctx.modalShell(
        "🪟 季节小窗 · Make a season window",
        `PDF 第25页：任务 ${idx + 1} / ${WINDOW_TASKS.length} · 选出季节和天气`,
        `
          <div class="f-progress-dots">
            ${WINDOW_TASKS.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}
          </div>
          <div class="f-listen-prompt">
            <button class="game-btn primary f-sm-btn" data-say type="button">🔊 听句子</button>
            <p>${task.say}</p>
            <small>${task.zh}</small>
          </div>
          <p><b>1. 选季节</b></p>
          <div class="f-word-grid">
            ${SEASON_ITEMS.map(
              (item) => `
              <button class="f-word-card ${pickSeason === item.id ? "is-correct" : ""}" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-season="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>${item.en}</strong>
              </button>`,
            ).join("")}
          </div>
          <p><b>2. 选天气</b></p>
          <div class="f-actions-center">
            ${WEATHER_CHOICES.map(
              (item) => `<button class="game-btn ${pickWeather === item.id ? "is-picked" : ""}" data-weather="${item.id}" type="button">${item.emoji} ${item.en}</button>`,
            ).join("")}
          </div>
          <div class="f-actions-center">
            <button class="game-btn primary" data-check type="button">说出来</button>
          </div>
        `,
        "window",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-say]").addEventListener("click", () => speak(task.say));
      overlay.querySelectorAll("[data-season]").forEach((btn) => {
        btn.addEventListener("click", () => { pickSeason = btn.dataset.season; draw(); });
      });
      overlay.querySelectorAll("[data-weather]").forEach((btn) => {
        btn.addEventListener("click", () => { pickWeather = btn.dataset.weather; draw(); });
      });
      overlay.querySelector("[data-check]").addEventListener("click", () => {
        if (pickSeason === task.season && pickWeather === task.weather) {
          ctx.givePoints(10, task.say);
          speak(task.say);
          window.setTimeout(() => {
            if (idx < WINDOW_TASKS.length - 1) {
              idx += 1;
              pickSeason = null;
              pickWeather = null;
              draw();
              speak(WINDOW_TASKS[idx].say);
            } else {
              ctx.showStationComplete(overlay, "window", "四个季节小窗全部完成！");
            }
          }, 900);
        } else {
          ctx.gentleMiss("再听一次，选出正确的季节和天气。");
          speak(task.say);
        }
      });
    }
    draw();
    speak(WINDOW_TASKS[0].say);
  }

  function renderExploreStation(overlay, ctx) {
    let idx = 0;
    let locked = false;

    function draw() {
      const card = EXPLORE_CARDS[idx];
      overlay.innerHTML = ctx.modalShell(
        "🐾 动物季节 · Let's explore!",
        `PDF 第26页：第 ${idx + 1} / ${EXPLORE_CARDS.length} 题 · 看看动物在做什么`,
        `
          <div class="f-progress-dots">
            ${EXPLORE_CARDS.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}
          </div>
          <div class="u-story-art">${card.emoji}<br><small>${card.clue}</small></div>
          <div class="f-word-grid">
            ${SEASON_ITEMS.map(
              (item) => `
              <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>It's ${item.en}.</strong>
                <span>${item.zh}</span>
              </button>`,
            ).join("")}
          </div>
        `,
        "explore",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === card.answer) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, card.say);
            speak(card.say);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= EXPLORE_CARDS.length) ctx.showStationComplete(overlay, "explore", "动物季节全部判断正确！");
              else draw();
            }, 900);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再想想这只动物通常在哪个季节出现。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderAbcStation(overlay, ctx) {
    let tab = "abc";
    let traceIdx = 0;
    const traceChars = ["G", "g", "H", "h"];
    let spellIdx = 0;
    const spellWords = ["spring", "summer", "autumn", "winter"];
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
          "🔤 Fun with ABCs · Gg & Hh",
          "PDF 第24页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Gg & Hh 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 季节词拼写</button>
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
            <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 Gg / Hh →</button></div>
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
              <button class="f-tab" data-tab="abc" type="button">1. Gg & Hh 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 季节词拼写</button>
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
        const info = SEASON_MAP[word];
        overlay.innerHTML = ctx.modalShell(
          "🧩 拼写季节单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Gg & Hh 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 季节词拼写</button>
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
              else ctx.showStationComplete(overlay, "abc", "Gg/Hh 拼读、描红和 4 个季节词全部完成！");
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
      const info = SEASON_MAP[propId];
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
