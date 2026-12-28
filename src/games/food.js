import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const FOOD_ITEMS = [
  { id: "apple", en: "apple", zh: "苹果", color: "#ef5b6a", bg: "#fff0f2", sprite: "/sprites/prop-apple.webp", like: "I like apples." },
  { id: "banana", en: "banana", zh: "香蕉", color: "#f5a623", bg: "#fff7e6", sprite: "/sprites/prop-banana.webp", like: "I like bananas." },
  { id: "noodles", en: "noodles", zh: "面条", color: "#e67e22", bg: "#fff2e6", sprite: "/sprites/prop-noodles.webp", like: "I like noodles." },
  { id: "bread", en: "bread", zh: "面包", color: "#c9843a", bg: "#fff4e8", sprite: "/sprites/prop-bread.webp", like: "I like bread." },
  { id: "rice", en: "rice", zh: "米饭", color: "#4d9cf5", bg: "#edf5ff", sprite: "/sprites/prop-rice.webp", like: "I like rice." },
  { id: "milk", en: "milk", zh: "牛奶", color: "#5ea6f0", bg: "#eef6ff", sprite: "/sprites/prop-milk.webp", like: "I like milk." },
];
const FOOD_MAP = Object.fromEntries(FOOD_ITEMS.map((item) => [item.id, item]));

const SONG_LINES = [
  { en: "Let's eat, eat, eat!", zh: "我们一起吃吧！" },
  { en: "Apples and bananas, yummy!", zh: "苹果和香蕉，真好吃！" },
  { en: "Rice and noodles, yummy!", zh: "米饭和面条，真好吃！" },
  { en: "Milk and bread, yummy!", zh: "牛奶和面包，真好吃！" },
];

const STORY_PANELS = [
  { speaker: "Boy", en: "Let's eat!", extra: "", zh: "我们吃饭吧！", emoji: "🧺🍌🍞" },
  { speaker: "Girl", en: "Thank you!", extra: "I like bread.", zh: "谢谢！我喜欢面包。", emoji: "🍞😊" },
  { speaker: "Girl", en: "I like apples.", extra: "", zh: "我喜欢苹果。", emoji: "🍎🍎" },
  { speaker: "Boy", en: "I like bananas. I like milk.", extra: "Me too! But...", zh: "我喜欢香蕉，也喜欢牛奶。", emoji: "🍌🥛" },
  { speaker: "Boy", en: "I love banana milk!", extra: "", zh: "我爱香蕉牛奶！", emoji: "🥤😋" },
];

const MATCH_CARDS = [
  { id: "milk", who: "👦", say: "I like milk.", answer: "milk" },
  { id: "bread", who: "👧", say: "I like bread.", answer: "bread" },
  { id: "apple", who: "👧", say: "I like apples.", answer: "apple" },
  { id: "banana", who: "👦", say: "I like bananas.", answer: "banana" },
];

const PUZZLE_CARDS = [
  { prompt: "I like apples.", answer: "apple", say: "I like apples." },
  { prompt: "I like bread and...", answer: "apple", say: "I like bread and apples." },
  { prompt: "I like rice and...", answer: "noodles", say: "I like rice and noodles." },
  { prompt: "I like noodles and...", answer: "rice", say: "I like noodles and rice." },
];

const EXPLORE_CARDS = [
  { id: "milk", emoji: "🥛", label: "milk", good: true, say: "I like milk. It's good for me." },
  { id: "banana", emoji: "🍌", label: "bananas", good: true, say: "I like bananas. They're good for me." },
  { id: "apple", emoji: "🍎", label: "apples", good: true, say: "I like apples. They're good for me." },
  { id: "sweets", emoji: "🍬", label: "sweets", good: false, say: "I like apples. They're good for me." },
  { id: "cake", emoji: "🍰", label: "cake", good: false, say: "I like milk. It's good for me." },
  { id: "icecream", emoji: "🍦", label: "ice cream", good: false, say: "I like bananas. They're good for me." },
];

const ABC_CARDS = [
  { letter: "C", lower: "c", word: "cat", zh: "猫", sprite: "/sprites/prop-cat.webp", chant: "I like my cat, c, c, cat.", color: "#4cb050", bg: "#eefbe9" },
  { letter: "D", lower: "d", word: "dog", zh: "狗", sprite: "/sprites/prop-dog.webp", chant: "I like my dog, d, d, dog.", color: "#3f9cf5", bg: "#ebf5ff" },
];

export const FOOD_STATIONS = [
  { id: "song", icon: "🎵", label: "美食儿歌", skill: "listen" },
  { id: "story", icon: "📖", label: "野餐故事", skill: "speak" },
  { id: "match", icon: "🔗", label: "看图配对", skill: "read" },
  { id: "puzzle", icon: "🧩", label: "美食拼图", skill: "read" },
  { id: "explore", icon: "🥗", label: "健康食物", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", skill: "write" },
];

export function createFoodController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-food-v1",
    unitId: "food",
    stations: FOOD_STATIONS,
    titleAllDone: "Unit 2 Yummy food! 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "story") renderStoryStation(overlay, ctx);
      else if (stationId === "match") renderMatchStation(overlay, ctx);
      else if (stationId === "puzzle") renderPuzzleStation(overlay, ctx);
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
      quizQueue = shuffle(FOOD_ITEMS);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 Yummy, yummy food!",
          "课本第9页：点一点食物听发音，再唱美食歌",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找食物</button>
            </div>
            <div class="f-word-grid">
              ${FOOD_ITEMS.map(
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
                    <span class="f-dot" style="background:${FOOD_ITEMS[i % FOOD_ITEMS.length].color}"></span>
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
          "👂 听音找食物",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的食物`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 单词 & 儿歌</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找食物</button>
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的食物！</p>
            </div>
            <div class="f-word-grid">
              ${FOOD_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                  <img src="${item.sprite}" alt="food" draggable="false"/>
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
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "听音找食物全部完成！");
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
        "📖 野餐故事 · Let's read!",
        `课本第10页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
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
          ctx.showStationComplete(overlay, "story", "野餐故事全部读完啦！");
        }
      });
    }
    draw();
  }

  function renderMatchStation(overlay, ctx) {
    const queue = shuffle(MATCH_CARDS);
    let idx = 0;
    let locked = false;

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🔗 Look and match",
        `第 ${idx + 1} / ${queue.length} 题 · 听句子，点出对应的食物`,
        `
          <div class="f-listen-prompt">
            <div class="u-story-art">${card.who}</div>
            <button class="game-btn primary f-big-audio" data-replay type="button">🔊 ${card.say}</button>
          </div>
          <div class="f-word-grid">
            ${FOOD_ITEMS.map(
              (item) => `
              <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>${item.en}</strong>
              </button>`,
            ).join("")}
          </div>
        `,
        "match",
      );
      ctx.bindClose(overlay);
      speak(card.say);
      overlay.querySelector("[data-replay]").addEventListener("click", () => speak(card.say));
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === card.answer) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, card.say);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "match", "看图配对全部完成！");
              else draw();
            }, 800);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再听句子，找对应的食物。");
            window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(card.say); }, 420);
          }
        });
      });
    }
    draw();
  }

  function renderPuzzleStation(overlay, ctx) {
    const queue = shuffle(PUZZLE_CARDS);
    let idx = 0;
    let locked = false;

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🧩 美食拼图",
        `第 ${idx + 1} / ${queue.length} 题 · 看句子，补上食物`,
        `
          <p class="f-story-en">${card.prompt}</p>
          <div class="f-word-grid">
            ${FOOD_ITEMS.map(
              (item) => `
              <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                <strong>${item.en}</strong>
              </button>`,
            ).join("")}
          </div>
        `,
        "puzzle",
      );
      ctx.bindClose(overlay);
      if (!card.prompt.endsWith("...")) speak(card.prompt);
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
              if (idx >= queue.length) ctx.showStationComplete(overlay, "puzzle", "美食拼图全部完成！");
              else draw();
            }, 900);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再读一遍句子，选对的食物。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderExploreStation(overlay, ctx) {
    const queue = shuffle(EXPLORE_CARDS);
    let idx = 0;
    let locked = false;

    function draw() {
      const card = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🥗 What food is good for us?",
        `第 ${idx + 1} / ${queue.length} 题 · 选出对身体好的食物`,
        `
          <div class="u-story-art">${card.emoji}<br><small>${card.label}</small></div>
          <div class="f-actions-center">
            <button class="game-btn primary" data-pick="yes" type="button">Good for me</button>
            <button class="game-btn" data-pick="no" type="button">Not every day</button>
          </div>
        `,
        "explore",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const yes = btn.dataset.pick === "yes";
          if (yes === card.good) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, card.good ? card.say : "Sweets are yummy, but not every day.");
            if (card.good) speak(card.say);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "explore", "健康食物全部判断正确！");
              else draw();
            }, 800);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss(card.good ? "牛奶、水果对身体好。" : "糖果、蛋糕、冰淇淋不要天天吃。");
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
    const traceChars = ["C", "c", "D", "d"];
    let spellIdx = 0;
    const spellWords = ["apple", "banana", "bread", "milk"];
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
          "🔤 Fun with ABCs · Cc & Dd",
          "课本第12页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Cc & Dd 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 食物词拼写</button>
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
            <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 Cc / Dd →</button></div>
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
              <button class="f-tab" data-tab="abc" type="button">1. Cc & Dd 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 食物词拼写</button>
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
        const info = FOOD_MAP[word];
        overlay.innerHTML = ctx.modalShell(
          "🧩 拼写食物单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Cc & Dd 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 食物词拼写</button>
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
              else ctx.showStationComplete(overlay, "abc", "Cc/Dd 拼读、描红和食物词全部完成！");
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
      const info = FOOD_MAP[propId];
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
