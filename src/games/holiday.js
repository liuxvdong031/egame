import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const HOLIDAY_ITEMS = [
  { id: "papercut", en: "paper-cut", zh: "剪纸", color: "#ef5b5b", bg: "#ffecec", sprite: "/sprites/prop-papercut.webp" },
  { id: "jiaozi", en: "jiaozi", zh: "饺子", color: "#f5a623", bg: "#fff6e5", sprite: "/sprites/prop-jiaozi.webp" },
  { id: "lantern", en: "Chinese New Year", zh: "春节", color: "#e63946", bg: "#ffe8ea", sprite: "/sprites/prop-lantern.webp" },
  { id: "kite", en: "kite", zh: "风筝", color: "#3d8bfd", bg: "#ebf4ff", sprite: "/sprites/prop-kite.webp" },
  { id: "lion", en: "lion", zh: "狮子", color: "#e67e22", bg: "#fff2e6", sprite: "/sprites/prop-lion.webp" },
];
const HOLIDAY_MAP = Object.fromEntries(HOLIDAY_ITEMS.map((c) => [c.id, c]));

const SONG_LINES = [
  { en: "Happy, happy, Happy Chinese New Year!", zh: "快乐，快乐，春节快乐！" },
  { en: "Let's make paper-cuts!", zh: "我们来做剪纸吧！" },
  { en: "Let's eat jiaozi!", zh: "我们来吃饺子吧！" },
  { en: "Let's put on red coats", zh: "我们穿上红衣服" },
  { en: "And say, Happy Chinese New Year!", zh: "一起说：春节快乐！" },
];

// PDF p.38 story
const STORY_PANELS = [
  { id: 1, speaker: "Taotao & Friends", en: "Happy Chinese New Year!", zh: "欢迎！——春节快乐！", emoji: "🚪👋🎊" },
  { id: 2, speaker: "Emma", en: "Let's make paper-cuts!", zh: "我们来做剪纸吧！", emoji: "✂️🟥🖼️" },
  { id: 3, speaker: "Taotao", en: "Let's put up the paper-cuts!", zh: "我们把剪纸贴起来吧！", emoji: "🪟🧧✨" },
  { id: 4, speaker: "Emma", en: "Let's make jiaozi!", zh: "我们来包饺子吧！", emoji: "🥟🥣👨‍🍳" },
  { id: 5, speaker: "Toby & Emma", en: "I like jiaozi.", zh: "真好吃！我喜欢饺子。", emoji: "😋🥟🥢" },
  { id: 6, speaker: "Taotao", en: "Oh! That is a lucky jiaozi.", zh: "哦！那是一个幸运饺子（有红枣/硬币）！", emoji: "😲🥟🌟" },
];

// PDF p.39 Look and number (correct order 1..4)
const ORDER_CARDS = [
  { id: "cut", order: 1, label: "做剪纸", en: "Let's make paper-cuts!", emoji: "✂️🧧" },
  { id: "put", order: 2, label: "贴窗花", en: "Let's put up the paper-cuts!", emoji: "🪟🏮" },
  { id: "make", order: 3, label: "包饺子", en: "Let's make jiaozi!", emoji: "🥣🥟" },
  { id: "lucky", order: 4, label: "吃到幸运饺子", en: "That is a lucky jiaozi.", emoji: "😲✨🥟" },
];

// PDF p.40 Gift Match game
const GIFT_PROMPTS = [
  { num: 1, id: "jiaozi", say: "Let's eat jiaozi!", zh: "吃饺子" },
  { num: 2, id: "papercut", say: "Let's make paper-cuts!", zh: "做剪纸" },
  { num: 3, id: "coat", say: "A red coat for you!", zh: "红衣服" },
  { num: 4, id: "hat", say: "A hat for you!", zh: "老虎帽" },
];
const GIFT_ITEMS = [
  { code: "a", id: "papercut", emoji: "🧧", label: "paper-cut 剪纸" },
  { code: "b", id: "jiaozi", emoji: "🥟", label: "jiaozi 饺子" },
  { code: "c", id: "hat", emoji: "🐯🧢", label: "hat 老虎帽" },
  { code: "d", id: "coat", emoji: "🧥", label: "red coat 红衣服" },
];

// PDF p.41 Greeting Card Maker
const CARD_FESTIVALS = [
  { id: "children", en: "Children's Day", zh: "儿童节", say: "Look at my card. It's for Children's Day.", color: "#ffd84d", stickers: ["🎈", "🎁", "⭐", "🎉", "🍭"] },
  { id: "midautumn", en: "Mid-Autumn Festival", zh: "中秋节", say: "My card is for Mid-Autumn Festival.", color: "#ff9b54", stickers: ["🌕", "🥮", "🏮", "🐰", "✨"] },
  { id: "cny", en: "Chinese New Year", zh: "春节", say: "My card is for Chinese New Year.", color: "#ef5b5b", stickers: ["🧧", "🏮", "🥟", "🎆", "🐴"] },
  { id: "christmas", en: "Christmas", zh: "圣诞节", say: "My card is for Christmas.", color: "#4da3ff", stickers: ["🎄", "⛄", "🎁", "❄️", "🔔"] },
];

// PDF p.42 Festival Explorer & Match
const FESTIVALS = [
  { id: "dragon", en: "Dragon Boat Festival", zh: "端午节", buddy: "Duoduo", emoji: "🐉🛶🍙", desc: "吃粽子、赛龙舟" },
  { id: "children", en: "Children's Day", zh: "儿童节", buddy: "Toby", emoji: "🎈🧸🎁", desc: "气球、礼物和快乐" },
  { id: "midautumn", en: "Mid-Autumn Festival", zh: "中秋节", buddy: "Taotao", emoji: "🌕🥮🏮", desc: "赏圆月、吃月饼" },
  { id: "christmas", en: "Christmas", zh: "圣诞节", buddy: "Emma", emoji: "🎄⛄🎁", desc: "雪人、圣诞树与礼物" },
];

// PDF p.40 Fun with ABCs
const ABC_CARDS = [
  { letter: "K", lower: "k", word: "kite", zh: "风筝", emoji: "🪁", chant: "This is a kite, k, k, kite.", color: "#4cb050", bg: "#eefbe9" },
  { letter: "L", lower: "l", word: "lion", zh: "狮子", emoji: "🦁", chant: "This is a lion, l, l, lion.", color: "#3f9cf5", bg: "#ebf5ff" },
];

export const HOLIDAY_STATIONS = [
  { id: "song", icon: "🎵", label: "新年儿歌", skill: "listen" },
  { id: "story", icon: "📖", label: "春节故事", skill: "speak" },
  { id: "gifts", icon: "🎁", label: "礼物配对", skill: "read" },
  { id: "card", icon: "💌", label: "做贺卡", skill: "speak" },
  { id: "explore", icon: "🌍", label: "中外节日", skill: "read" },
  { id: "abc", icon: "✏️", label: "ABC拼写", skill: "write" },
];

export function createHolidayController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-holiday-v1",
    unitId: "holiday",
    stations: HOLIDAY_STATIONS,
    titleAllDone: "Unit 6 Happy holiday! 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "story") renderStoryStation(overlay, ctx);
      else if (stationId === "gifts") renderGiftsStation(overlay, ctx);
      else if (stationId === "card") renderCardStation(overlay, ctx);
      else if (stationId === "explore") renderExploreStation(overlay, ctx);
      else if (stationId === "abc") renderAbcStation(overlay, ctx);
    },
  });

  // 1. Song & Listen (PDF p.37)
  function renderSongStation(overlay, ctx) {
    let tab = "learn";
    let quizQueue = [];
    let quizIdx = 0;
    let locked = false;
    let songToken = 0;

    function startQuiz() {
      songToken += 1;
      tab = "quiz";
      quizQueue = shuffle(HOLIDAY_ITEMS);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0].en);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 新年儿歌 · Happy Chinese New Year!",
          "PDF 第37页：点击学习节日词，一起唱新年歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 词卡 & 儿歌</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找物品</button>
            </div>
            <div class="f-word-grid">
              ${HOLIDAY_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-say="${item.en}" type="button">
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
                    <span class="f-dot" style="background:${i % 2 === 0 ? "#e63946" : "#f5a623"}"></span>
                    <span>${line.en}</span>
                    <small>${line.zh}</small>
                  </button>`,
                ).join("")}
              </div>
            </div>
            <div class="f-actions-center"><button class="game-btn primary" data-go-quiz type="button">去听音闯关 →</button></div>
          `,
          "song",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="quiz"]').addEventListener("click", startQuiz);
        overlay.querySelector("[data-go-quiz]").addEventListener("click", startQuiz);
        overlay.querySelectorAll("[data-say]").forEach((btn) => btn.addEventListener("click", () => { songToken += 1; speak(btn.dataset.say); }));
        overlay.querySelectorAll("[data-line]").forEach((btn) => btn.addEventListener("click", () => {
          songToken += 1;
          overlay.querySelectorAll(".f-chant-line").forEach((n) => n.classList.remove("is-playing"));
          btn.classList.add("is-playing");
          speak(btn.dataset.line);
        }));
        overlay.querySelector("[data-play-song]").addEventListener("click", async () => {
          const tok = ++songToken;
          const nodes = [...overlay.querySelectorAll(".f-chant-line")];
          for (let i = 0; i < SONG_LINES.length; i += 1) {
            if (ctx.isDisposed() || tok !== songToken || ctx.getActiveStation() !== "song" || tab !== "learn") return;
            nodes.forEach((n) => n.classList.remove("is-playing"));
            nodes[i]?.classList.add("is-playing");
            await speak(SONG_LINES[i].en);
          }
          nodes.forEach((n) => n.classList.remove("is-playing"));
        });
      } else {
        const target = quizQueue[quizIdx];
        overlay.innerHTML = ctx.modalShell(
          "👂 听音找节日物品",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题（文字已隐藏）`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 词卡 & 儿歌</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找物品</button>
            </div>
            <div class="f-progress-dots">${quizQueue.map((_, i) => `<span class="f-pdot ${i < quizIdx ? "is-done" : i === quizIdx ? "is-now" : ""}"></span>`).join("")}</div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的物品！</p>
            </div>
            <div class="f-word-grid">
              ${HOLIDAY_ITEMS.map(
                (item) => `
                <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                  <img src="${item.sprite}" alt="item" draggable="false"/>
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
              ctx.givePoints(10, `答对啦！${target.en}`);
              window.setTimeout(() => {
                locked = false;
                quizIdx += 1;
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "春节单词听音闯关完成！");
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

  // 2. Story & Ordering (PDF p.38-39)
  function renderStoryStation(overlay, ctx) {
    let tab = "read";
    let panelIdx = 0;
    const shuffledCards = shuffle(ORDER_CARDS);
    let pickedOrder = []; // array of card ids

    function draw() {
      if (tab === "read") {
        const p = STORY_PANELS[panelIdx];
        overlay.innerHTML = ctx.modalShell(
          "📖 一起过春节 · Let's read!",
          `PDF 第38页：第 ${panelIdx + 1} / ${STORY_PANELS.length} 幕`,
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab" data-tab="order" type="button">2. 看图排顺序</button>
            </div>
            <div class="f-story-stage">
              <div class="f-story-art"><div class="u-story-art u-cny-art">${p.emoji}<br><small>第 ${panelIdx + 1} 幕</small></div></div>
              <div class="f-story-bubble">
                <span class="f-speaker-tag">${p.speaker}</span>
                <p class="f-story-en">${p.en}</p>
                <small>${p.zh}</small>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-next type="button">${panelIdx < STORY_PANELS.length - 1 ? "🗣️ 下一幕 →" : "去排顺序 →"}</button>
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
        overlay.querySelector('[data-tab="order"]').addEventListener("click", () => { tab = "order"; draw(); });
        overlay.querySelector("[data-say]").addEventListener("click", () => speak(p.en));
        overlay.querySelector("[data-next]").addEventListener("click", () => {
          if (panelIdx < STORY_PANELS.length - 1) { panelIdx += 1; draw(); speak(STORY_PANELS[panelIdx].en); }
          else { ctx.givePoints(8, "春节故事读完啦！"); tab = "order"; draw(); }
        });
        overlay.querySelectorAll("[data-jump]").forEach((btn) => btn.addEventListener("click", () => {
          panelIdx = Number(btn.dataset.jump); draw(); speak(STORY_PANELS[panelIdx].en);
        }));
      } else {
        overlay.innerHTML = ctx.modalShell(
          "🔢 看图排顺序 · Look and number",
          "PDF 第39页：按故事先后顺序，依次点击 1 → 2 → 3 → 4",
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="read" type="button">1. 故事跟读</button>
              <button class="f-tab is-active" data-tab="order" type="button">2. 看图排顺序</button>
            </div>
            <div class="u-order-grid">
              ${shuffledCards
                .map((c) => {
                  const num = pickedOrder.indexOf(c.id) + 1;
                  return `
                  <button class="u-order-card ${num ? "is-numbered" : ""}" data-cid="${c.id}" type="button">
                    <span class="u-order-badge">${num || "?"}</span>
                    <div class="u-order-emoji">${c.emoji}</div>
                    <strong>${c.label}</strong>
                    <small>${c.en}</small>
                  </button>`;
                })
                .join("")}
            </div>
            <div class="f-actions-center">
              <button class="game-btn" data-reset type="button">重新排序</button>
              <button class="game-btn primary" data-check type="button">✓ 检查顺序</button>
            </div>
          `,
          "story",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="read"]').addEventListener("click", () => { tab = "read"; draw(); });
        overlay.querySelector("[data-reset]").addEventListener("click", () => { pickedOrder = []; draw(); });
        overlay.querySelectorAll("[data-cid]").forEach((btn) => btn.addEventListener("click", () => {
          const id = btn.dataset.cid;
          const idx = pickedOrder.indexOf(id);
          if (idx >= 0) pickedOrder.splice(idx, 1);
          else {
            pickedOrder.push(id);
            const card = ORDER_CARDS.find((c) => c.id === id);
            if (card) speak(card.en);
          }
          draw();
        }));
        overlay.querySelector("[data-check]").addEventListener("click", () => {
          if (pickedOrder.length < 4) { ctx.gentleHint("请先给 4 张图都编好序号哦！"); return; }
          const ok = pickedOrder.every((id, i) => ORDER_CARDS.find((c) => c.id === id)?.order === i + 1);
          if (ok) {
            ctx.givePoints(12, "顺序全对啦！");
            window.setTimeout(() => ctx.showStationComplete(overlay, "story", "春节故事顺序全排对啦！"), 700);
          } else {
            ctx.gentleMiss("先做剪纸 → 贴窗花 → 包饺子 → 吃到幸运饺子哦！");
            pickedOrder = [];
            window.setTimeout(draw, 500);
          }
        });
      }
    }
    draw();
    speak(STORY_PANELS[0].en);
  }

  // 3. Gifts Match (PDF p.40)
  function renderGiftsStation(overlay, ctx) {
    let selectedLeft = null;
    const matched = {};
    const rightItems = shuffle(GIFT_ITEMS);

    function drawLines() {
      const wrap = overlay.querySelector(".f-match-area");
      const svg = overlay.querySelector(".f-match-lines");
      if (!wrap || !svg) return;
      const wr = wrap.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`);
      const colors = { jiaozi: "#f59e0b", papercut: "#ef4444", coat: "#e11d48", hat: "#8b5cf6" };
      svg.innerHTML = Object.keys(matched)
        .map((id) => {
          const l = wrap.querySelector(`[data-left="${id}"]`);
          const r = wrap.querySelector(`[data-right="${id}"]`);
          if (!l || !r) return "";
          const lr = l.getBoundingClientRect();
          const rr = r.getBoundingClientRect();
          const x1 = lr.right - wr.left;
          const y1 = lr.top + lr.height / 2 - wr.top;
          const x2 = rr.left - wr.left;
          const y2 = rr.top + rr.height / 2 - wr.top;
          const cx = (x1 + x2) / 2;
          return `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" stroke="${colors[id]}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        })
        .join("");
    }

    function draw() {
      overlay.innerHTML = ctx.modalShell(
        "🎁 新年礼物配对 · Listen and match",
        "PDF 第40页：先点左边的话，再点右边对应的礼物",
        `
          <div class="f-match-area u-gift-match">
            <svg class="f-match-lines"></svg>
            <div class="f-match-col f-match-col-sent">
              ${GIFT_PROMPTS.map(
                (p) => `
                <button class="f-match-sent ${selectedLeft === p.id ? "is-selected" : ""} ${matched[p.id] ? "is-matched" : ""}" data-left="${p.id}" type="button" ${matched[p.id] ? "disabled" : ""}>
                  <span class="f-match-num">${p.num}</span>
                  <span class="f-match-text">${p.say}</span>
                  <span class="f-mini-speaker">🔊</span>
                </button>`,
              ).join("")}
            </div>
            <div class="f-match-col">
              ${rightItems
                .map(
                  (g) => `
                <button class="f-match-sent ${matched[g.id] ? "is-matched" : ""}" data-right="${g.id}" type="button" ${matched[g.id] ? "disabled" : ""}>
                  <span class="f-match-letter">${g.code}</span>
                  <span class="u-gift-emoji">${g.emoji}</span>
                  <span class="f-match-text">${g.label}</span>
                </button>`,
                )
                .join("")}
            </div>
          </div>
        `,
        "gifts",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-left]").forEach((btn) => btn.addEventListener("click", () => {
        const id = btn.dataset.left;
        const prompt = GIFT_PROMPTS.find((p) => p.id === id);
        if (prompt) speak(prompt.say);
        selectedLeft = id;
        draw();
      }));
      overlay.querySelectorAll("[data-right]").forEach((btn) => btn.addEventListener("click", () => {
        if (!selectedLeft) { ctx.gentleHint("先点左边的一句话听一听哦！"); return; }
        if (btn.dataset.right === selectedLeft) {
          matched[selectedLeft] = true;
          ctx.givePoints(10, "配对成功！");
          selectedLeft = null;
          draw();
          if (Object.keys(matched).length === 4) {
            window.setTimeout(() => ctx.showStationComplete(overlay, "gifts", "4 份新年礼物全部送对啦！"), 800);
          }
        } else {
          btn.classList.add("is-wrong");
          ctx.gentleMiss("再听一次这句话找礼物哦！");
          window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
        }
      }));
      requestAnimationFrame(drawLines);
    }
    draw();
  }

  // 4. Greeting Card Maker (PDF p.41)
  function renderCardStation(overlay, ctx) {
    let festIdx = 0;
    let added = ["🎈", "⭐"];
    let doneOnce = false;

    function draw() {
      const f = CARD_FESTIVALS[festIdx];
      overlay.innerHTML = ctx.modalShell(
        "💌 制作节日贺卡 · Make a festival greeting card",
        "PDF 第41页：选一个节日、贴上贴纸，并大声读出你的贺卡！",
        `
          <div class="u-card-layout">
            <div class="u-greeting-card" style="background: linear-gradient(145deg, ${f.color}, #fff7ed)">
              <div class="u-card-ribbon">Happy ${f.en}!</div>
              <div class="u-card-stickers">${added.map((s) => `<span>${s}</span>`).join("")}</div>
              <small>${f.zh}快乐！</small>
            </div>
            <div class="u-card-controls">
              <div class="u-ctrl-label">1. 选择节日</div>
              <div class="u-chip-row">
                ${CARD_FESTIVALS.map((cf, i) => `<button class="game-btn f-sm-btn ${i === festIdx ? "is-picked" : ""}" data-fi="${i}" type="button">${cf.zh}</button>`).join("")}
              </div>
              <div class="u-ctrl-label">2. 点贴纸装饰贺卡</div>
              <div class="u-sticker-row">
                ${f.stickers.map((st) => `<button class="u-sticker-btn" data-st="${st}" type="button">${st}</button>`).join("")}
                <button class="game-btn f-sm-btn" data-clear-st type="button">清空</button>
              </div>
              <div class="u-card-say-box">
                <p>"${f.say}"</p>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say-card type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-finish-card type="button">✓ 我做好并读完啦 (+12)</button>
                </div>
              </div>
            </div>
          </div>
        `,
        "card",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-fi]").forEach((btn) => btn.addEventListener("click", () => {
        festIdx = Number(btn.dataset.fi);
        added = CARD_FESTIVALS[festIdx].stickers.slice(0, 2);
        draw();
        speak(CARD_FESTIVALS[festIdx].say);
      }));
      overlay.querySelectorAll("[data-st]").forEach((btn) => btn.addEventListener("click", () => {
        if (added.length < 10) { added.push(btn.dataset.st); draw(); }
      }));
      overlay.querySelector("[data-clear-st]").addEventListener("click", () => { added = []; draw(); });
      overlay.querySelector("[data-say-card]").addEventListener("click", () => speak(f.say));
      overlay.querySelector("[data-finish-card]").addEventListener("click", () => {
        if (!doneOnce) { doneOnce = true; ctx.givePoints(12, "贺卡真漂亮！"); }
        ctx.showStationComplete(overlay, "card", `你的 ${f.zh} 贺卡完成啦！`);
      });
    }
    draw();
  }

  // 5. Explore Festivals (PDF p.42)
  function renderExploreStation(overlay, ctx) {
    let idx = 0;
    let locked = false;
    const queue = shuffle(FESTIVALS);

    function draw() {
      const target = queue[idx];
      const opts = shuffle(FESTIVALS);
      overlay.innerHTML = ctx.modalShell(
        "🌍 中外节日大探索 · Let's explore!",
        `PDF 第42页：第 ${idx + 1} / ${queue.length} 题 · 看看线索猜节日`,
        `
          <div class="f-progress-dots">${queue.map((_, i) => `<span class="f-pdot ${i < idx ? "is-done" : i === idx ? "is-now" : ""}"></span>`).join("")}</div>
          <div class="u-fest-card">
            <div class="u-fest-emoji">${target.emoji}</div>
            <p class="u-fest-desc">${target.buddy} 最喜欢的节日：<b>${target.desc}</b></p>
            <button class="game-btn f-sm-btn" data-say type="button">🔊 听英文提示</button>
          </div>
          <div class="f-wheel-options">
            ${opts.map((f) => `<button class="game-btn u-fest-opt" data-opt="${f.id}" type="button"><strong>${f.en}</strong><small>${f.zh}</small></button>`).join("")}
          </div>
        `,
        "explore",
      );
      ctx.bindClose(overlay);
      overlay.querySelector("[data-say]").addEventListener("click", () => speak(target.en));
      overlay.querySelectorAll("[data-opt]").forEach((btn) => btn.addEventListener("click", () => {
        if (locked) return;
        if (btn.dataset.opt === target.id) {
          locked = true;
          btn.classList.add("is-right");
          ctx.givePoints(10, target.en);
          speak(target.en);
          window.setTimeout(() => {
            locked = false;
            idx += 1;
            if (idx >= queue.length) ctx.showStationComplete(overlay, "explore", "4 个中外节日全部认出啦！");
            else draw();
          }, 950);
        } else {
          btn.classList.add("is-wrong");
          ctx.gentleMiss("再看看图里的提示哦！");
          window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
        }
      }));
    }
    draw();
  }

  // 6. ABCs & Spell (PDF p.40 Kk/Ll)
  function renderAbcStation(overlay, ctx) {
    let tab = "abc";
    let traceIdx = 0;
    const traceChars = ["K", "k", "L", "l"];
    let spellIdx = 0;
    const spellWords = ["kite", "lion", "jiaozi"];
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
          "🔤 Fun with ABCs · Kk & Ll",
          "PDF 第40页：听字母、看单词、读歌谣",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="abc" type="button">1. Kk & Ll 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 节日词拼写</button>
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
            <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 Kk / Ll →</button></div>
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
              <button class="f-tab" data-tab="abc" type="button">1. Kk & Ll 拼读</button>
              <button class="f-tab is-active" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab" data-tab="spell" type="button">3. 节日词拼写</button>
            </div>
            <div class="f-char-pills">${traceChars.map((c, i) => `<button class="f-char-pill ${i === traceIdx ? "is-active" : ""}" data-ci="${i}" type="button">${c}</button>`).join("")}</div>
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
        const info = HOLIDAY_MAP[word];
        overlay.innerHTML = ctx.modalShell(
          "🧩 拼写节日单词",
          `第 ${spellIdx + 1} / ${spellWords.length} 词`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="abc" type="button">1. Kk & Ll 拼读</button>
              <button class="f-tab" data-tab="trace" type="button">2. 黑板描红</button>
              <button class="f-tab is-active" data-tab="spell" type="button">3. 节日词拼写</button>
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
              else ctx.showStationComplete(overlay, "abc", "Kk/Ll 拼读、描红和拼写全部完成！");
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
      const info = HOLIDAY_MAP[propId];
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
