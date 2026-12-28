import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { createUnitHub } from "./unit-ui.js";

// PDF p.44 exact 12-space "Can you say it?" board game
const WRAPUP_SPACES = [
  { id: 1, prompt: "He is...", emoji: "😄", tag: "BOY", color: "#ff9b42", answer: "He is happy.", options: ["He is happy.", "He is sad.", "She is happy."] },
  { id: 2, prompt: "It's...", emoji: "☀️", tag: "天气", color: "#2e4ea6", answer: "It's sunny.", options: ["It's sunny.", "It's rainy.", "It's snowy."] },
  { id: 3, prompt: "I like...", emoji: "🍎", tag: "食物", color: "#58b7a5", answer: "I like apples.", options: ["I like apples.", "I like bread.", "I like milk."] },
  { id: 4, prompt: "I'm...", emoji: "😠", tag: "心情", color: "#ef3d3d", answer: "I'm angry.", options: ["I'm angry.", "I'm happy.", "I'm tired."] },
  { id: 5, prompt: "She is...", emoji: "😢", tag: "GIRL", color: "#58b7a5", answer: "She is sad.", options: ["She is sad.", "He is sad.", "She is angry."] },
  { id: 6, prompt: "I like...", emoji: "🥛", tag: "食物", color: "#2e4ea6", answer: "I like milk.", options: ["I like milk.", "I like apples.", "I like bread."] },
  { id: 7, prompt: "It's...", emoji: "🌧️", tag: "天气", color: "#ff9b42", answer: "It's rainy.", options: ["It's rainy.", "It's sunny.", "It's windy."] },
  { id: 8, prompt: "I like...", emoji: "🍞", tag: "食物", color: "#ef3d3d", answer: "I like bread.", options: ["I like bread.", "I like milk.", "I like apples."] },
  { id: 9, prompt: "It's...", emoji: "🌬️🌳", tag: "天气", color: "#58b7a5", answer: "It's windy.", options: ["It's windy.", "It's rainy.", "It's snowy."] },
  { id: 10, prompt: "She likes...", emoji: "👧🍌", tag: "GIRL", color: "#2e4ea6", answer: "She likes bananas.", options: ["She likes bananas.", "She likes milk.", "I like apples."] },
  { id: 11, prompt: "I'm...", emoji: "🥱", tag: "心情", color: "#ef3d3d", answer: "I'm tired.", options: ["I'm tired.", "I'm angry.", "I'm happy."] },
  { id: 12, prompt: "It's...", emoji: "❄️", tag: "天气", color: "#ff9b42", answer: "It's snowy.", options: ["It's snowy.", "It's sunny.", "It's rainy."] },
];

// Bonus review covering Units 5 & 6
const BONUS_QUIZ = [
  { say: "Put on your coat.", emoji: "🧥", answer: "穿上外套", options: ["穿上外套", "戴上帽子", "穿上鞋子"] },
  { say: "Put on your shoes.", emoji: "👟", answer: "穿上鞋子", options: ["穿上鞋子", "穿上裙子", "穿上外套"] },
  { say: "It's a blue shirt.", emoji: "👕", answer: "它是一件蓝衬衫", options: ["它是一件蓝衬衫", "它是一件红衣服", "它是一顶黑帽子"] },
  { say: "Let's make paper-cuts!", emoji: "🧧", answer: "我们来做剪纸吧！", options: ["我们来做剪纸吧！", "我们来吃饺子吧！", "我们来放风筝吧！"] },
  { say: "Let's eat jiaozi!", emoji: "🥟", answer: "我们来吃饺子吧！", options: ["我们来吃饺子吧！", "我们来做剪纸吧！", "春节快乐！"] },
  { say: "Happy Chinese New Year!", emoji: "🏮", answer: "春节快乐！", options: ["春节快乐！", "真有趣！", "再见！"] },
];

const SENTENCE_BUILDERS = [
  { zh: "她很高兴。", answer: ["She", "is", "happy."] },
  { zh: "他累了。", answer: ["He", "is", "tired."] },
  { zh: "戴上你的帽子。", answer: ["Put", "on", "your", "hat."] },
  { zh: "这是一件蓝衬衫。", answer: ["It's", "a", "blue", "shirt."] },
  { zh: "我们来吃饺子吧！", answer: ["Let's", "eat", "jiaozi!"] },
  { zh: "我喜欢苹果。", answer: ["I", "like", "apples."] },
];

const ABC_ALL = [
  { L: "A", l: "a", w: "apple", zh: "苹果", e: "🍎" },
  { L: "B", l: "b", w: "boy", zh: "男孩", e: "👦" },
  { L: "C", l: "c", w: "cat", zh: "猫", e: "🐱" },
  { L: "D", l: "d", w: "dog", zh: "狗", e: "🐶" },
  { L: "E", l: "e", w: "egg", zh: "鸡蛋", e: "🥚" },
  { L: "F", l: "f", w: "fish", zh: "鱼", e: "🐟" },
  { L: "G", l: "g", w: "girl", zh: "女孩", e: "👧" },
  { L: "H", l: "h", w: "hat", zh: "帽子", e: "🎩" },
  { L: "I", l: "i", w: "sit", zh: "坐下", e: "🪑" },
  { L: "J", l: "j", w: "jump", zh: "跳", e: "🦘" },
  { L: "K", l: "k", w: "kite", zh: "风筝", e: "🪁" },
  { L: "L", l: "l", w: "lion", zh: "狮子", e: "🦁" },
];

export const WRAPUP_STATIONS = [
  { id: "board", icon: "🎲", label: "说话大棋盘", skill: "speak" },
  { id: "bonus", icon: "🎧", label: "听音挑战", skill: "listen" },
  { id: "builder", icon: "🧩", label: "句子拼装", skill: "read" },
  { id: "abcAll", icon: "🔤", label: "A–L 总复习", skill: "write" },
];

export function createWrapupController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-wrapup-v1",
    unitId: "wrapup",
    stations: WRAPUP_STATIONS,
    titleAllDone: "全册综合复习通关啦！二上英语小达人！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "board") renderBoardStation(overlay, ctx);
      else if (stationId === "bonus") renderBonusStation(overlay, ctx);
      else if (stationId === "builder") renderBuilderStation(overlay, ctx);
      else if (stationId === "abcAll") renderAbcAllStation(overlay, ctx);
    },
  });

  // 1. Exact PDF p.44 "Can you say it?" 12-space board game
  function renderBoardStation(overlay, ctx) {
    let pos = 0; // 0 = Start, 1..12 = spaces, 13 = Finish
    let awaiting = false;
    let lastRoll = null;

    function draw() {
      const sp = pos >= 1 && pos <= 12 ? WRAPUP_SPACES[pos - 1] : null;
      overlay.innerHTML = ctx.modalShell(
        "🎲 Can you say it? · 综合说话棋",
        "PDF 第44页：沿着 12 个格子前进，把每格的句子说出来！",
        `
          <div class="u-wrap-board">
            <div class="u-wrap-start ${pos === 0 ? "is-here" : ""}">START</div>
            ${WRAPUP_SPACES.map(
              (s) => `
              <div class="u-wrap-cell ${pos === s.id ? "is-here" : ""} ${pos > s.id ? "is-passed" : ""}" style="--cell-c:${s.color}">
                <span class="u-wrap-num">${s.id}</span>
                <span class="u-wrap-prompt">${s.prompt}</span>
                <span class="u-wrap-emoji">${s.emoji}</span>
                ${pos === s.id ? `<span class="f-pawn">⭐</span>` : ""}
              </div>`,
            ).join("")}
            <div class="u-wrap-finish ${pos === 13 ? "is-here" : ""}">FINISH</div>
          </div>
          <div class="f-board-panel">
            ${
              awaiting && sp
                ? `
                <div class="u-wrap-quiz">
                  <div class="u-wrap-badge" style="background:${sp.color}">${sp.emoji} ${sp.prompt}</div>
                  <div>
                    <p>${lastRoll ? `前进了 ${lastRoll} 步！` : ""} 选出完整的句子：</p>
                    <div class="f-actions-left">
                      ${shuffle(sp.options)
                        .map((opt) => `<button class="game-btn" data-opt="${opt}" type="button">${opt}</button>`)
                        .join("")}
                    </div>
                  </div>
                </div>
              `
                : `
                <div class="f-board-roll">
                  <p>${pos === 0 ? "点击骰子，挑战 12 格全册大闯关！" : `太棒啦！${WRAPUP_SPACES[pos - 1]?.answer || ""} 继续前进！`}</p>
                  <button class="game-btn primary f-roll-btn" data-roll type="button">🎲 投骰子前进 (1–2步)</button>
                </div>
              `
            }
          </div>
        `,
        "board",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-roll]")?.addEventListener("click", () => {
        lastRoll = Math.random() < 0.5 ? 1 : 2;
        pos = Math.min(12, pos + lastRoll);
        awaiting = true;
        draw();
      });
      overlay.querySelectorAll("[data-opt]").forEach((btn) => btn.addEventListener("click", () => {
        if (!sp) return;
        if (btn.dataset.opt === sp.answer) {
          awaiting = false;
          ctx.givePoints(10, sp.answer);
          speak(sp.answer);
          if (pos === 12) {
            pos = 13;
            window.setTimeout(() => ctx.showStationComplete(overlay, "board", "你走到了终点 FINISH！"), 950);
          } else {
            window.setTimeout(draw, 700);
          }
        } else {
          btn.classList.add("is-wrong");
          ctx.gentleMiss("再看看这一格的图标和提示词哦！");
          window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
        }
      }));
    }
    draw();
  }

  // 2. Listening Bonus (Unit 5 & 6)
  function renderBonusStation(overlay, ctx) {
    const queue = shuffle(BONUS_QUIZ);
    let idx = 0;
    let locked = false;

    function draw() {
      const q = queue[idx];
      overlay.innerHTML = ctx.modalShell(
        "🎧 听音挑战 · Unit 5 & 6 综合",
        `第 ${idx + 1} / ${queue.length} 题 · 听句子选出正确的意思`,
        `
          <div class="f-progress-dots">${queue.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}</div>
          <div class="f-listen-prompt">
            <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
            <p>仔细听，选出这句话的意思！</p>
          </div>
          <div class="u-bonus-opts">
            ${shuffle(q.options)
              .map((opt) => `<button class="game-btn" data-opt="${opt}" type="button">${opt}</button>`)
              .join("")}
          </div>
        `,
        "bonus",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-replay]").addEventListener("click", () => speak(q.say));
      overlay.querySelectorAll("[data-opt]").forEach((btn) => btn.addEventListener("click", () => {
        if (locked) return;
        if (btn.dataset.opt === q.answer) {
          locked = true;
          btn.classList.add("is-right");
          ctx.givePoints(10, `${q.emoji} ${q.say}`);
          window.setTimeout(() => {
            locked = false;
            idx += 1;
            if (idx >= queue.length) ctx.showStationComplete(overlay, "bonus", "6 道综合听力题全部答对啦！");
            else { draw(); speak(queue[idx].say); }
          }, 900);
        } else {
          btn.classList.add("is-wrong");
          ctx.gentleMiss("再听一次试试看！");
          window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(q.say); }, 420);
        }
      }));
    }
    draw();
    speak(queue[0].say);
  }

  // 3. Sentence Builder
  function renderBuilderStation(overlay, ctx) {
    let idx = 0;
    let built = [];
    let tiles = [];
    const init = () => {
      built = [];
      tiles = shuffle(SENTENCE_BUILDERS[idx].answer.map((w, i) => ({ id: i, w, used: false })));
    };
    init();

    function draw() {
      const q = SENTENCE_BUILDERS[idx];
      overlay.innerHTML = ctx.modalShell(
        "🧩 句子拼装 · 全册句型",
        `第 ${idx + 1} / ${SENTENCE_BUILDERS.length} 题 · 点击词卡组成正确英文句子`,
        `
          <div class="f-progress-dots">${SENTENCE_BUILDERS.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}</div>
          <div class="u-builder-zh">${q.zh}</div>
          <div class="u-builder-line">${built.map((b) => `<span>${b.w}</span>`).join("") || `<small>点下面的词卡排句子</small>`}</div>
          <div class="f-spell-tiles">
            ${tiles.map((t) => `<button class="game-btn ${t.used ? "is-used-tile" : ""}" data-tid="${t.id}" type="button" ${t.used ? "disabled" : ""}>${t.w}</button>`).join("")}
          </div>
          <div class="f-actions-center">
            <button class="game-btn" data-undo type="button">⌫ 撤销</button>
            <button class="game-btn" data-say type="button">🔊 听句子</button>
            <button class="game-btn primary" data-check type="button">✓ 检查句子</button>
          </div>
        `,
        "builder",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-say]").addEventListener("click", () => speak(q.answer.join(" ")));
      overlay.querySelector("[data-undo]").addEventListener("click", () => { const last = built.pop(); if (last) last.used = false; draw(); });
      overlay.querySelectorAll("[data-tid]").forEach((btn) => btn.addEventListener("click", () => {
        const tile = tiles.find((t) => t.id === Number(btn.dataset.tid));
        if (tile && !tile.used) { tile.used = true; built.push(tile); draw(); }
      }));
      overlay.querySelector("[data-check]").addEventListener("click", () => {
        if (built.map((b) => b.w).join(" ") === q.answer.join(" ")) {
          ctx.givePoints(12, q.answer.join(" "));
          speak(q.answer.join(" "));
          window.setTimeout(() => {
            idx += 1;
            if (idx >= SENTENCE_BUILDERS.length) ctx.showStationComplete(overlay, "builder", "6 个核心句型全部拼对啦！");
            else { init(); draw(); }
          }, 900);
        } else {
          ctx.gentleMiss("再调整一下顺序，可以点「🔊 听句子」提示！");
          built.forEach((b) => { b.used = false; });
          built = [];
          window.setTimeout(draw, 450);
        }
      });
    }
    draw();
  }

  // 4. ABC A–L Review
  function renderAbcAllStation(overlay, ctx) {
    let tab = "cards";
    let quizQueue = shuffle(ABC_ALL).slice(0, 6);
    let qIdx = 0;
    let locked = false;

    function draw() {
      if (tab === "cards") {
        overlay.innerHTML = ctx.modalShell(
          "🔤 Aa–Ll 字母总复习",
          "点一点每个字母卡片听发音和代表单词",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="cards" type="button">1. 字母墙 Aa–Ll</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音选字母</button>
            </div>
            <div class="u-abc-wall">
              ${ABC_ALL.map(
                (a) => `
                <button class="u-abc-tile" data-say-w="${a.w}" type="button">
                  <strong>${a.L}${a.l}</strong>
                  <span class="u-abc-e">${a.e}</span>
                  <small>${a.w} · ${a.zh}</small>
                </button>`,
              ).join("")}
            </div>
            <div class="f-actions-center"><button class="game-btn primary" data-go-quiz type="button">去听音选字母闯关 →</button></div>
          `,
          "abcAll",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="quiz"]').addEventListener("click", () => { tab = "quiz"; qIdx = 0; draw(); speak(quizQueue[0].w); });
        overlay.querySelector("[data-go-quiz]").addEventListener("click", () => { tab = "quiz"; qIdx = 0; draw(); speak(quizQueue[0].w); });
        overlay.querySelectorAll("[data-say-w]").forEach((btn) => btn.addEventListener("click", () => speak(btn.dataset.sayW)));
      } else {
        const target = quizQueue[qIdx];
        const choices = shuffle([target, ...shuffle(ABC_ALL.filter((x) => x.L !== target.L)).slice(0, 3)]);
        overlay.innerHTML = ctx.modalShell(
          "👂 听单词选字母",
          `第 ${qIdx + 1} / ${quizQueue.length} 题`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="cards" type="button">1. 字母墙 Aa–Ll</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音选字母</button>
            </div>
            <div class="f-progress-dots">${quizQueue.map((_, i) => `<span class="f-pdot ${i < qIdx ? "is-done" : i === qIdx ? "is-now" : ""}"></span>`).join("")}</div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听单词</button>
              <p>这个单词对应哪组字母？</p>
            </div>
            <div class="f-wheel-options">
              ${choices
                .map((c) => `<button class="game-btn u-abc-opt" data-opt="${c.L}" type="button"><strong>${c.L}${c.l}</strong></button>`)
                .join("")}
            </div>
          `,
          "abcAll",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="cards"]').addEventListener("click", () => { tab = "cards"; draw(); });
        overlay.querySelector("[data-replay]").addEventListener("click", () => speak(target.w));
        overlay.querySelectorAll("[data-opt]").forEach((btn) => btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.opt === target.L) {
            locked = true;
            btn.classList.add("is-right");
            ctx.givePoints(10, `${target.L}${target.l} · ${target.w}`);
            window.setTimeout(() => {
              locked = false;
              qIdx += 1;
              if (qIdx >= quizQueue.length) ctx.showStationComplete(overlay, "abcAll", "Aa–Ll 听音选字母全部通关！");
              else { draw(); speak(quizQueue[qIdx].w); }
            }, 900);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再听一次单词开头的发音哦！");
            window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(target.w); }, 420);
          }
        }));
      }
    }
    draw();
  }

  return {
    ...hub,
    onStagePropClick(propId, node) {
      const map = {
        hat: "I'm happy.",
        sun: "It's sunny.",
        apple: "I like apples.",
        shirt: "She likes milk.",
        lion: "He is tired.",
      };
      const text = map[propId];
      if (!text) return;
      node?.classList.remove("is-right");
      void node?.offsetWidth;
      node?.classList.add("is-right");
      speak(text);
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = text;
      window.setTimeout(() => node?.classList.remove("is-right"), 700);
    },
  };
}
