import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const WEATHER_ITEMS = [
  { id: "sunny", en: "sunny", zh: "晴朗", color: "#f5a623", bg: "#fff7e6", sprite: "/sprites/prop-sunny.webp", say: "It's sunny." },
  { id: "windy", en: "windy", zh: "刮风", color: "#4d9cf5", bg: "#edf5ff", sprite: "/sprites/prop-windy.webp", say: "It's windy." },
  { id: "rainy", en: "rainy", zh: "下雨", color: "#3f9cf5", bg: "#eef6ff", sprite: "/sprites/prop-rainy.webp", say: "It's rainy." },
  { id: "snowy", en: "snowy", zh: "下雪", color: "#7aa7d9", bg: "#f3f8ff", sprite: "/sprites/prop-snowy.webp", say: "It's snowy." },
  { id: "cloudy", en: "cloudy", zh: "多云", color: "#8b97a8", bg: "#f4f6f8", sprite: "/sprites/prop-cloudy.webp", say: "It's cloudy." },
];
const WEATHER_MAP = Object.fromEntries(WEATHER_ITEMS.map((item) => [item.id, item]));
const START_ITEMS = WEATHER_ITEMS.filter((item) => item.id !== "cloudy");

const CHANT_LINES = [
  { en: "What's the weather like?", zh: "天气怎么样？" },
  { en: "It's windy, windy. Whoo!", zh: "刮风了，呼！" },
  { en: "It's snowy, snowy. Brr!", zh: "下雪了，好冷！" },
  { en: "It's rainy, rainy. Splash!", zh: "下雨了，哗啦！" },
  { en: "It's sunny, sunny. Hooray!", zh: "出太阳了，好耶！" },
];

const STORY_PANELS = [
  { speaker: "Dad", en: "May, look!", extra: "Thank you, Dad!", zh: "梅，看！谢谢爸爸！", emoji: "👢🎁" },
  { speaker: "Boy", en: "What's the weather like?", extra: "It's sunny. Oh, no!", zh: "天气怎么样？晴天。哦，不！", emoji: "☀️😟" },
  { speaker: "Dad", en: "What's the weather like?", extra: "It's windy. Oh, no!", zh: "天气怎么样？刮风了。哦，不！", emoji: "🌬️😟" },
  { speaker: "Dad", en: "Don't worry, May. Let's wait for rainy days.", extra: "She is sad.", zh: "别担心，梅。我们等下雨天吧。", emoji: "🏠😢" },
  { speaker: "Kids", en: "It's rainy! Hooray!", extra: "", zh: "下雨啦！好耶！", emoji: "🌧️😄" },
];

const CIRCLE_CARDS = [
  { id: 1, emoji: "☀️", options: ["sunny", "rainy"], answer: "sunny", say: "It's sunny." },
  { id: 2, emoji: "🌬️", options: ["rainy", "windy"], answer: "windy", say: "It's windy." },
  { id: 3, emoji: "🌧️", options: ["sunny", "rainy"], answer: "rainy", say: "It's rainy." },
];

const BOARD_TILES = [
  { id: "start", label: "Start", weather: null },
  { id: "windy1", label: "🌬️", weather: "windy" },
  { id: "sunny1", label: "☀️", weather: "sunny" },
  { id: "rainy1", label: "🌧️", weather: "rainy" },
  { id: "snowy1", label: "❄️", weather: "snowy" },
  { id: "sunny2", label: "☀️", weather: "sunny" },
  { id: "windy2", label: "🌬️", weather: "windy" },
  { id: "finish", label: "Finish", weather: null },
];

const CITY_CARDS = [
  { city: "Beijing", weather: "sunny", say: "In Beijing, it's sunny." },
  { city: "Shanghai", weather: "rainy", say: "In Shanghai, it's rainy." },
  { city: "Guangzhou", weather: "windy", say: "In Guangzhou, it's windy." },
  { city: "Chengdu", weather: "cloudy", say: "In Chengdu, it's cloudy." },
  { city: "Sanya", weather: "sunny", say: "In Sanya, it's sunny." },
  { city: "Dalian", weather: "snowy", say: "In Dalian, it's snowy." },
  { city: "Chongqing", weather: "rainy", say: "In Chongqing, it's rainy." },
];

const ABC_CARDS = [
  { letter: "E", lower: "e", word: "egg", zh: "鸡蛋", sprite: "/sprites/prop-egg.webp", chant: "I have an egg, e, e, egg.", color: "#4cb050", bg: "#eefbe9" },
  { letter: "F", lower: "f", word: "fish", zh: "鱼", sprite: "/sprites/prop-fish.webp", chant: "I have a fish, f, f, fish.", color: "#3f9cf5", bg: "#ebf5ff" },
];

export const WEATHER_STATIONS = [
  { id: "song", icon: "🎵", label: "天气歌谣", skill: "listen" },
  { id: "story", icon: "📖", label: "雨靴故事", skill: "speak" },
  { id: "circle", icon: "⭕", label: "听音圈天气", skill: "listen" },
  { id: "board", icon: "🎲", label: "天气棋", skill: "speak" },
  { id: "cities", icon: "🗺️", label: "中国天气", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", skill: "write" },
];

export function createWeatherController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-weather-v1",
    unitId: "weather",
    stations: WEATHER_STATIONS,
    titleAllDone: "Unit 3 Weather 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "story") renderStoryStation(overlay, ctx);
      else if (stationId === "circle") renderCircleStation(overlay, ctx);
      else if (stationId === "board") renderBoardStation(overlay, ctx);
      else if (stationId === "cities") renderCitiesStation(overlay, ctx);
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
      quizQueue = shuffle(START_ITEMS);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 Weather · Let's start!",
          "课本第15页：点一点天气词，再唱歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 单词 & 歌谣</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找天气</button>
            </div>
            <div class="f-word-grid">
              ${START_ITEMS.map(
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
                <strong>🎶 Listen and chant</strong>
                <button class="game-btn primary f-sm-btn" data-play-song type="button">▶ 播放整首</button>
              </div>
              <div class="f-chant-lines">
                ${CHANT_LINES.map(
                  (line, i) => `
                  <button class="f-chant-line" data-line="${line.en}" type="button">
                    <span class="f-dot" style="background:${START_ITEMS[i % START_ITEMS.length].color}"></span>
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
          for (let i = 0; i < CHANT_LINES.length; i += 1) {
            if (ctx.isDisposed() || myToken !== songToken || ctx.getActiveStation() !== "song" || tab !== "learn") return;
            nodes.forEach((n) => n.classList.remove("is-playing"));
            nodes[i]?.classList.add("is-playing");
            await speak(CHANT_LINES[i].en);
          }
          nodes.forEach((n) => n.classList.remove("is-playing"));
        });
      } else {
        const target = quizQueue[quizIdx];
        overlay.innerHTML = ctx.modalShell(
          "👂 听音找天气",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的天气`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 单词 & 歌谣</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找天气</button>
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的天气！</p>
            </div>
            <div class="f-word-grid">
              ${START_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                  <img src="${item.sprite}" alt="weather" draggable="false"/>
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
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "听音找天气全部完成！");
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
    let panelIdx = 0;

    function draw() {
      const panel = STORY_PANELS[panelIdx];
      overlay.innerHTML = ctx.modalShell(
        "📖 雨靴故事 · Let's read!",
        `课本第16页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
        `
          <div class="f-story-stage">
            <div class="f-story-art"><div class="u-story-art">${panel.emoji}</div></div>
            <div class="f-story-bubble">
              <span class="f-speaker-tag">${panel.speaker}</span>
              <p class="f-story-en">${panel.en}</p>
              ${panel.extra ? `<p class="u-story-extra">${panel.extra}</p>` : ""}
              <small>${panel.zh}</small>
              <div class="f-actions-left">
                <button class="game-btn f-sm-btn" data-say type="button">🔊 听一听</button>
                <button class="game-btn primary f-sm-btn" data-next type="button">
                  ${panelIdx < STORY_PANELS.length - 1 ? "🗣️ 我读完了，下一幕 →" : "故事读完啦 →"}
                </button>
              </div>
            </div>
          </div>
        `,
        "story",
      );
      ctx.bindClose(overlay);
      speak(panel.en);
      overlay.querySelector("[data-say]").addEventListener("click", () => speak(panel.en));
      overlay.querySelector("[data-next]").addEventListener("click", () => {
        ctx.givePoints(8, panel.en);
        if (panelIdx < STORY_PANELS.length - 1) {
          panelIdx += 1;
          draw();
        } else {
          ctx.showStationComplete(overlay, "story", "雨靴故事全部读完啦！");
        }
      });
    }
    draw();
  }

  function renderCircleStation(overlay, ctx) {
    const queue = shuffle(CIRCLE_CARDS);
    let idx = 0;
    let locked = false;

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "⭕ Look, listen and circle",
        `第 ${idx + 1} / ${queue.length} 题 · 看图，选出正确的天气`,
        `
          <div class="u-story-art">${card.emoji}</div>
          <div class="f-actions-center">
            ${card.options.map((id) => `<button class="game-btn primary" data-pick="${id}" type="button">It's ${id}.</button>`).join("")}
          </div>
        `,
        "circle",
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
              if (idx >= queue.length) ctx.showStationComplete(overlay, "circle", "听音圈天气全部完成！");
              else draw();
            }, 800);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再看看图里的天气。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderBoardStation(overlay, ctx) {
    let pos = 0;
    let locked = false;

    function draw() {
      const tile = BOARD_TILES[pos];
      overlay.innerHTML = ctx.modalShell(
        "🎲 Play the game",
        "课本第18页：走到天气格，说出天气",
        `
          <div class="weather-board">
            ${BOARD_TILES.map((item, i) => `<span class="weather-tile ${i === pos ? "is-now" : ""} ${i < pos ? "is-done" : ""}">${item.label}</span>`).join("")}
          </div>
          ${
            tile.weather
              ? `
                <p class="f-story-en">What's the weather like?</p>
                <div class="f-actions-center">
                  ${START_ITEMS.map((item) => `<button class="game-btn" data-pick="${item.id}" type="button">${item.say}</button>`).join("")}
                </div>`
              : `<div class="f-actions-center"><button class="game-btn primary" data-step type="button">${pos === 0 ? "开始走棋 →" : "到达终点"}</button></div>`
          }
        `,
        "board",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-step]")?.addEventListener("click", () => {
        if (pos >= BOARD_TILES.length - 1) {
          ctx.showStationComplete(overlay, "board", "天气棋走到终点啦！");
          return;
        }
        pos += 1;
        draw();
        if (BOARD_TILES[pos].weather) speak("What's the weather like?");
      });
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === tile.weather) {
            locked = true;
            const info = WEATHER_MAP[tile.weather];
            btn.classList.add("is-correct");
            ctx.givePoints(10, info.say);
            speak(info.say);
            window.setTimeout(() => {
              locked = false;
              pos += 1;
              if (pos >= BOARD_TILES.length - 1) ctx.showStationComplete(overlay, "board", "天气棋走到终点啦！");
              else draw();
            }, 800);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("看看这一格是什么天气。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderCitiesStation(overlay, ctx) {
    const queue = shuffle(CITY_CARDS).slice(0, 5);
    let idx = 0;
    let locked = false;

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🗺️ Weather around China",
        `第 ${idx + 1} / ${queue.length} 题 · 给城市选出天气`,
        `
          <p class="f-story-en">In ${card.city}, it's ...</p>
          <div class="f-word-grid">
            ${WEATHER_ITEMS.map(
              (item) => `
              <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>${item.en}</strong>
                <span>${item.zh}</span>
              </button>`,
            ).join("")}
          </div>
        `,
        "cities",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === card.weather) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, card.say);
            speak(card.say);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "cities", "中国城市天气海报完成！");
              else draw();
            }, 900);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再想想这座城市课本里的天气。");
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
    const traceChars = ["E", "e", "F", "f"];
    let spellIdx = 0;
    const spellWords = ["sunny", "windy", "rainy", "snowy"];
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
          "🔤 Fun with ABCs · Ee & Ff",
          "课本第18页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Ee & Ff 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 天气词拼写</button>
            </div>
            <div class="f-abc-grid">
              ${ABC_CARDS.map(
                (c) => `
                <div class="f-abc-card" style="--abc-color:${c.color}; --abc-bg:${c.bg}">
                  <div class="f-abc-top">
                    <span class="f-abc-letters">${c.letter}${c.lower}</span>
                    <div class="f-abc-pic"><img src="${c.sprite}" alt="${c.word}"/><strong>${c.word}</strong><small>${c.zh}</small></div>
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
            <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 Ee / Ff →</button></div>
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
              <button class="f-tab" data-tab="abc" type="button">1. Ee & Ff 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 天气词拼写</button>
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
        overlay.querySelector("[data-say-ch]").addEventListener("click", () => speak(ch.toUpperCase()));
        overlay.querySelector("[data-done]").addEventListener("click", () => {
          ctx.givePoints(6, `${ch} 写得真漂亮！`);
          if (traceIdx < traceChars.length - 1) { traceIdx += 1; window.setTimeout(draw, 450); }
          else { tab = "spell"; window.setTimeout(() => { draw(); speak(spellWords[spellIdx]); }, 550); }
        });
      } else {
        const word = spellWords[spellIdx];
        const info = WEATHER_MAP[word];
        overlay.innerHTML = ctx.modalShell(
          "🧩 拼写天气单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Ee & Ff 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 天气词拼写</button>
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
              else ctx.showStationComplete(overlay, "abc", "Ee/Ff 拼读、描红和天气词全部完成！");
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
      const info = WEATHER_MAP[propId];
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
