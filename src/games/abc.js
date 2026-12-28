import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "./unit-ui.js";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LETTER_COLORS = ["#ef5b6a", "#f5a623", "#4cb050", "#3f9cf5", "#8b6cf0", "#ef7aa8"];

const SONG_LINES = [
  { en: "A, B, C, D, E, F, G,", zh: "A、B、C、D、E、F、G" },
  { en: "H, I, J, K, L, M, N, O, P,", zh: "H、I、J、K、L、M、N、O、P" },
  { en: "Q, R, S, T, U, V,", zh: "Q、R、S、T、U、V" },
  { en: "W, X, Y and Z.", zh: "W、X、Y 和 Z" },
  { en: "Now I know my ABCs.", zh: "现在我会唱字母歌了。" },
  { en: "26 letters from A to Z!", zh: "从 A 到 Z 一共 26 个字母！" },
];

export const ABC_STATIONS = [
  { id: "song", icon: "🎵", label: "字母歌", skill: "listen" },
  { id: "race", icon: "🏁", label: "字母跑道", skill: "read" },
  { id: "match", icon: "🔤", label: "大小写配对", skill: "read" },
  { id: "listen", icon: "👂", label: "听音找字母", skill: "listen" },
  { id: "trace", icon: "✏️", label: "字母描红", skill: "write" },
  { id: "write", icon: "📝", label: "补全字母", skill: "write" },
];

function letterColor(letter) {
  return LETTER_COLORS[(letter.charCodeAt(0) - 65) % LETTER_COLORS.length];
}

export function createAbcController(container, { onScoreChange, onBackToTown }) {
  const hub = createUnitHub(container, {
    storageKey: "english-town-abc-v1",
    unitId: "abc",
    stations: ABC_STATIONS,
    titleAllDone: "The ABC song 全部 6 个活动都通关啦！",
    onScoreChange,
    onBackToTown,
    renderStation(stationId, overlay, ctx) {
      if (stationId === "song") renderSongStation(overlay, ctx);
      else if (stationId === "race") renderRaceStation(overlay, ctx);
      else if (stationId === "match") renderMatchStation(overlay, ctx);
      else if (stationId === "listen") renderListenStation(overlay, ctx);
      else if (stationId === "trace") renderTraceStation(overlay, ctx);
      else if (stationId === "write") renderWriteStation(overlay, ctx);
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
      quizQueue = shuffle(LETTERS).slice(0, 8);
      quizIdx = 0;
      locked = false;
      draw();
      speak(quizQueue[0]);
    }

    function draw() {
      if (tab === "learn") {
        overlay.innerHTML = ctx.modalShell(
          "🎵 The ABC song",
          "课本第1页：先点字母听发音，再唱字母歌",
          `
            <div class="f-tabs">
              <button class="f-tab is-active" data-tab="learn" type="button">1. 字母 & 儿歌</button>
              <button class="f-tab" data-tab="quiz" type="button">2. 听音找字母</button>
            </div>
            <div class="abc-letter-grid">
              ${LETTERS.map(
                (letter) => `
                <button class="abc-letter-btn" style="--letter-color:${letterColor(letter)}" data-say="${letter}" type="button">${letter}</button>`,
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
                    <span class="f-dot" style="background:${LETTER_COLORS[i % LETTER_COLORS.length]}"></span>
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
        overlay.querySelectorAll("[data-say]").forEach((btn) => {
          btn.addEventListener("click", () => {
            songToken += 1;
            btn.classList.remove("is-bounce");
            void btn.offsetWidth;
            btn.classList.add("is-bounce");
            speak(btn.dataset.say);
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
        const choices = shuffle([target, ...shuffle(LETTERS.filter((l) => l !== target)).slice(0, 5)]);
        overlay.innerHTML = ctx.modalShell(
          "👂 听音找字母",
          `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听字母，再点出来`,
          `
            <div class="f-tabs">
              <button class="f-tab" data-tab="learn" type="button">1. 字母 & 儿歌</button>
              <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找字母</button>
            </div>
            <div class="f-listen-prompt">
              <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
              <p data-msg>仔细听，点击你听到的字母！</p>
            </div>
            <div class="abc-letter-grid abc-letter-grid-sm">
              ${choices.map((letter) => `<button class="abc-letter-btn" style="--letter-color:${letterColor(letter)}" data-pick="${letter}" type="button">${letter}</button>`).join("")}
            </div>
          `,
          "song",
        );
        ctx.bindClose(overlay);
        overlay.querySelector('[data-tab="learn"]').addEventListener("click", () => { tab = "learn"; draw(); });
        overlay.querySelector("[data-replay]").addEventListener("click", () => speak(target));
        overlay.querySelectorAll("[data-pick]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (locked) return;
            if (btn.dataset.pick === target) {
              locked = true;
              clearWeakWord(target);
              btn.classList.add("is-correct");
              overlay.querySelector("[data-msg]").textContent = `答对啦！是 ${target}！`;
              ctx.givePoints(10, `答对啦！${target}`);
              window.setTimeout(() => {
                locked = false;
                quizIdx += 1;
                if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "字母歌和听音找字母全部完成！");
                else { draw(); speak(quizQueue[quizIdx]); }
              }, 800);
            } else {
              markWeakWord(target);
              btn.classList.add("is-wrong");
              ctx.gentleMiss("再听一次试试看！");
              window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(target); }, 420);
            }
          });
        });
      }
    }
    draw();
  }

  function renderRaceStation(overlay, ctx) {
    let nextIdx = 0;
    const order = LETTERS.slice();

    function draw() {
      overlay.innerHTML = ctx.modalShell(
        "🏁 字母跑道",
        "课本第2页：从 START 出发，按顺序点 Aa 到 Zz",
        `
          <p class="abc-race-hint">下一个字母：<strong>${order[nextIdx] || "FINISH"}</strong></p>
          <div class="abc-letter-grid">
            ${order.map((letter, i) => `
              <button class="abc-letter-btn ${i < nextIdx ? "is-done" : ""}" style="--letter-color:${letterColor(letter)}" data-letter="${letter}" type="button">
                ${letter}${letter.toLowerCase()}
              </button>`).join("")}
          </div>
        `,
        "race",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-letter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const letter = btn.dataset.letter;
          if (letter === order[nextIdx]) {
            speak(letter);
            ctx.givePoints(4, `${letter}${letter.toLowerCase()}！`);
            nextIdx += 1;
            if (nextIdx >= order.length) ctx.showStationComplete(overlay, "race", "26 个字母都按顺序跑完啦！");
            else draw();
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss(`现在要点 ${order[nextIdx]} 哦！`);
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
    speak("A");
  }

  function renderMatchStation(overlay, ctx) {
    const queue = shuffle(LETTERS).slice(0, 8);
    let idx = 0;
    let locked = false;

    function draw() {
      const target = queue[idx];
      const choices = shuffle([target, ...shuffle(LETTERS.filter((l) => l !== target)).slice(0, 3)]);
      overlay.innerHTML = ctx.modalShell(
        "🔤 大小写配对",
        `第 ${idx + 1} / ${queue.length} 题 · 给大写字母找小写`,
        `
          <div class="abc-match-big" style="--letter-color:${letterColor(target)}">${target}</div>
          <div class="abc-letter-grid abc-letter-grid-sm">
            ${choices.map((letter) => `<button class="abc-letter-btn" style="--letter-color:${letterColor(letter)}" data-pick="${letter}" type="button">${letter.toLowerCase()}</button>`).join("")}
          </div>
        `,
        "match",
      );
      ctx.bindClose(overlay);
      speak(target);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === target) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, `${target} 和 ${target.toLowerCase()} 配对成功！`);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "match", "大小写配对全部完成！");
              else draw();
            }, 700);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再看看这个大写字母的小写样子。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  function renderListenStation(overlay, ctx) {
    const queue = shuffle(LETTERS).slice(0, 8);
    let idx = 0;
    let locked = false;

    function draw() {
      const target = queue[idx];
      const choices = shuffle([target, ...shuffle(LETTERS.filter((l) => l !== target)).slice(0, 5)]);
      overlay.innerHTML = ctx.modalShell(
        "👂 听音找字母",
        `第 ${idx + 1} / ${queue.length} 题`,
        `
          <div class="f-listen-prompt">
            <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
            <p data-msg>听一听，点出这个字母。</p>
          </div>
          <div class="abc-letter-grid abc-letter-grid-sm">
            ${choices.map((letter) => `<button class="abc-letter-btn" style="--letter-color:${letterColor(letter)}" data-pick="${letter}" type="button">${letter}</button>`).join("")}
          </div>
        `,
        "listen",
      );
      ctx.bindClose(overlay);
      speak(target);
      overlay.querySelector("[data-replay]").addEventListener("click", () => speak(target));
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === target) {
            locked = true;
            clearWeakWord(target);
            btn.classList.add("is-correct");
            ctx.givePoints(10, `找到 ${target} 啦！`);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= queue.length) ctx.showStationComplete(overlay, "listen", "听音找字母全部完成！");
              else draw();
            }, 700);
          } else {
            markWeakWord(target);
            btn.classList.add("is-wrong");
            ctx.gentleMiss("再听一次！");
            window.setTimeout(() => { btn.classList.remove("is-wrong"); speak(target); }, 420);
          }
        });
      });
    }
    draw();
  }

  function renderTraceStation(overlay, ctx) {
    const chars = shuffle(LETTERS).slice(0, 6);
    let idx = 0;

    function draw() {
      const ch = chars[idx];
      overlay.innerHTML = ctx.modalShell(
        `✍️ 字母描红：${ch}`,
        `用鼠标或手指沿着字母描写 (${idx + 1} / ${chars.length})`,
        `
          <div class="trace-box f-trace-box"><div class="f-trace-guide"></div><div class="trace-letter">${ch}</div><canvas width="240" height="240" data-canvas></canvas></div>
          <div class="f-actions-center">
            <button class="game-btn" data-say-ch type="button">🔊 听发音</button>
            <button class="game-btn" data-clear type="button">🧽 重写</button>
            <button class="game-btn primary" data-done type="button">✓ 我写好了 (+6)</button>
          </div>
        `,
        "trace",
      );
      ctx.bindClose(overlay);
      bindTraceCanvas(overlay, "[data-clear]");
      speak(ch);
      overlay.querySelector("[data-say-ch]").addEventListener("click", () => speak(ch));
      overlay.querySelector("[data-done]").addEventListener("click", () => {
        ctx.givePoints(6, `${ch} 写得真漂亮！`);
        if (idx < chars.length - 1) {
          idx += 1;
          window.setTimeout(draw, 400);
        } else {
          ctx.showStationComplete(overlay, "trace", "字母描红全部完成！");
        }
      });
    }
    draw();
  }

  function renderWriteStation(overlay, ctx) {
    const starts = shuffle([0, 4, 8, 12, 16, 20]);
    let idx = 0;
    let locked = false;

    function draw() {
      const start = starts[idx];
      const seq = LETTERS.slice(start, start + 5);
      const missAt = 2;
      const answer = seq[missAt];
      const choices = shuffle([answer, ...shuffle(LETTERS.filter((l) => l !== answer)).slice(0, 3)]);
      overlay.innerHTML = ctx.modalShell(
        "📝 补全字母",
        `第 ${idx + 1} / ${starts.length} 题 · 找出缺少的字母`,
        `
          <div class="abc-seq">
            ${seq.map((letter, i) => `<span class="abc-seq-item ${i === missAt ? "is-miss" : ""}">${i === missAt ? "?" : letter}</span>`).join("")}
          </div>
          <div class="abc-letter-grid abc-letter-grid-sm">
            ${choices.map((letter) => `<button class="abc-letter-btn" style="--letter-color:${letterColor(letter)}" data-pick="${letter}" type="button">${letter}</button>`).join("")}
          </div>
        `,
        "write",
      );
      ctx.bindClose(overlay);
      overlay.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          if (btn.dataset.pick === answer) {
            locked = true;
            btn.classList.add("is-correct");
            ctx.givePoints(10, `补上 ${answer} 啦！`);
            speak(answer);
            window.setTimeout(() => {
              locked = false;
              idx += 1;
              if (idx >= starts.length) ctx.showStationComplete(overlay, "write", "补全字母全部完成！");
              else draw();
            }, 700);
          } else {
            btn.classList.add("is-wrong");
            ctx.gentleMiss("按字母顺序再想一想。");
            window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
          }
        });
      });
    }
    draw();
  }

  return {
    ...hub,
    onStagePropClick(propId, node) {
      const letter = String(propId || "").replace("letter-", "").toUpperCase();
      if (!LETTERS.includes(letter)) return;
      node?.classList.remove("is-right");
      void node?.offsetWidth;
      node?.classList.add("is-right");
      speak(letter);
      const toast = container.querySelector("[data-toast]");
      if (toast) toast.textContent = `${letter}${letter.toLowerCase()}`;
      window.setTimeout(() => node?.classList.remove("is-right"), 700);
    },
  };
}
