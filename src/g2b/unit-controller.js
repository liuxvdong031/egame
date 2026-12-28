// 通用「6 站式」二下单元控制器：数据由 units-data.js 提供，交互沿用二上各单元模式

import { clearWeakWord, markWeakWord } from "../progress.js";
import { speak, stopSpeaking } from "../speech.js";
import { shuffle } from "../utils.js";
import { bindTraceCanvas, createUnitHub } from "../games/unit-ui.js";
import { G2B_STATIONS } from "./units-data.js";

function decorateWord(word) {
  return {
    color: "#f5a623",
    ...word,
    say: word.say || word.en,
  };
}

export function createG2bController(config) {
  const stations = config.stations || G2B_STATIONS;
  const words = config.words.map(decorateWord);
  const WORD_MAP = Object.fromEntries(words.map((item) => [item.id, item]));

  return function mount(container, { onScoreChange, onBackToTown }) {
    const hub = createUnitHub(container, {
      storageKey: config.storageKey,
      unitId: config.unitId,
      stations,
      titleAllDone: `${config.zh} 全部 6 个活动都通关啦！`,
      onScoreChange,
      onBackToTown,
      renderStation(stationId, overlay, ctx) {
        if (stationId === "song") renderSongStation(overlay, ctx);
        else if (stationId === "story") renderStoryStation(overlay, ctx);
        else if (stationId === "circle") renderCircleStation(overlay, ctx);
        else if (stationId === "board") renderBoardStation(overlay, ctx);
        else if (stationId === "culture") renderCultureStation(overlay, ctx);
        else if (stationId === "abc") renderAbcStation(overlay, ctx);
      },
    });

    /* ---------------- 1. 歌谣跟读 + 听音找词 ---------------- */
    function renderSongStation(overlay, ctx) {
      let tab = "learn";
      let quizQueue = [];
      let quizIdx = 0;
      let locked = false;
      let songToken = 0;

      function startQuiz() {
        songToken += 1;
        tab = "quiz";
        quizQueue = shuffle(words);
        quizIdx = 0;
        locked = false;
        draw();
        speak(quizQueue[0].say);
      }

      function draw() {
        if (tab === "learn") {
          overlay.innerHTML = ctx.modalShell(
            `🎵 ${config.songTitle}`,
            `${config.songPage}：点一点单词听发音，再跟着唱歌谣`,
            `
              <div class="f-tabs">
                <button class="f-tab is-active" data-tab="learn" type="button">1. 单词 & 歌谣</button>
                <button class="f-tab" data-tab="quiz" type="button">2. 听音找一找</button>
              </div>
              <div class="f-word-grid">
                ${words
                  .map(
                    (item) => `
                  <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-say-word="${item.say}" type="button">
                    <img src="${item.sprite}" alt="${item.en}" draggable="false"/>
                    <strong>${item.en}</strong>
                    <span>${item.zh}</span>
                  </button>`,
                  )
                  .join("")}
              </div>
              <div class="f-chant-box">
                <div class="f-chant-head">
                  <strong>🎶 Listen and chant</strong>
                  <button class="game-btn primary f-sm-btn" data-play-song type="button">▶ 播放整段</button>
                </div>
                <div class="f-chant-lines">
                  ${config.chant
                    .map(
                      (line, i) => `
                    <button class="f-chant-line" data-line="${line.en.replace(/"/g, "&quot;")}" type="button">
                      <span class="f-dot" style="background:${words[i % words.length].color}"></span>
                      <span>${line.en}</span>
                      <small>${line.zh}</small>
                    </button>`,
                    )
                    .join("")}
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
            for (let i = 0; i < config.chant.length; i += 1) {
              if (ctx.isDisposed() || myToken !== songToken || ctx.getActiveStation() !== "song" || tab !== "learn") return;
              nodes.forEach((n) => n.classList.remove("is-playing"));
              nodes[i]?.classList.add("is-playing");
              await speak(config.chant[i].en);
            }
            nodes.forEach((n) => n.classList.remove("is-playing"));
          });
        } else {
          const target = quizQueue[quizIdx];
          overlay.innerHTML = ctx.modalShell(
            "👂 听音找一找",
            `第 ${quizIdx + 1} / ${quizQueue.length} 题 · 先听发音，再点对应的图片`,
            `
              <div class="f-tabs">
                <button class="f-tab" data-tab="learn" type="button">1. 单词 & 歌谣</button>
                <button class="f-tab is-active" data-tab="quiz" type="button">2. 听音找一找</button>
              </div>
              <div class="f-listen-prompt">
                <button class="game-btn primary f-big-audio" data-replay type="button">🔊 再听一次</button>
                <p data-msg>仔细听，点击你听到的内容！</p>
              </div>
              <div class="f-word-grid">
                ${words
                  .map(
                    (item) => `
                  <button class="f-word-card" style="--card-bg:${item.bg}; --card-accent:${item.color}" data-pick="${item.id}" type="button">
                    <img src="${item.sprite}" alt="pick" draggable="false"/>
                    <strong class="f-hidden-label">?</strong>
                  </button>`,
                  )
                  .join("")}
              </div>
            `,
            "song",
          );
          ctx.bindClose(overlay);
          overlay.querySelector('[data-tab="learn"]').addEventListener("click", () => {
            tab = "learn";
            draw();
          });
          overlay.querySelector("[data-replay]").addEventListener("click", () => speak(target.say));
          overlay.querySelectorAll("[data-pick]").forEach((btn) => {
            btn.addEventListener("click", () => {
              if (locked) return;
              if (btn.dataset.pick === target.id) {
                locked = true;
                clearWeakWord(target.say);
                btn.classList.add("is-correct");
                btn.querySelector(".f-hidden-label").textContent = `${target.en} · ${target.zh}`;
                overlay.querySelector("[data-msg]").textContent = `答对啦！是 ${target.en}（${target.zh}）！`;
                ctx.givePoints(10, `答对啦！${target.en}`);
                window.setTimeout(() => {
                  locked = false;
                  quizIdx += 1;
                  if (quizIdx >= quizQueue.length) ctx.showStationComplete(overlay, "song", "听音闯关全部完成！");
                  else {
                    draw();
                    speak(quizQueue[quizIdx].say);
                  }
                }, 900);
              } else {
                markWeakWord(target.say);
                btn.classList.add("is-wrong");
                ctx.gentleMiss("再听一次试试看！");
                window.setTimeout(() => {
                  btn.classList.remove("is-wrong");
                  speak(target.say);
                }, 420);
              }
            });
          });
        }
      }
      draw();
    }

    /* ---------------- 2. 故事阅读 ---------------- */
    function renderStoryStation(overlay, ctx) {
      let panelIdx = 0;

      function draw() {
        const panel = config.story[panelIdx];
        overlay.innerHTML = ctx.modalShell(
          `📖 ${config.storyTitle}`,
          `${config.storyPage}：第 ${panelIdx + 1} / ${config.story.length} 幕`,
          `
            <div class="f-story-stage">
              <div class="f-story-art"><div class="u-story-art">${panel.emoji}</div></div>
              <div class="f-story-bubble">
                ${panel.day ? `<span class="f-speaker-tag">${panel.day}</span>` : ""}
                <p class="f-story-en">${panel.en}</p>
                <small>${panel.zh}</small>
                <div class="f-actions-left">
                  <button class="game-btn f-sm-btn" data-say type="button">🔊 听一听</button>
                  <button class="game-btn primary f-sm-btn" data-next type="button">
                    ${panelIdx < config.story.length - 1 ? "🗣️ 我读完了，下一幕 →" : "故事读完啦 →"}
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
          if (panelIdx < config.story.length - 1) {
            panelIdx += 1;
            draw();
          } else {
            ctx.showStationComplete(overlay, "story", "故事全部读完啦！");
          }
        });
      }
      draw();
    }

    /* ---------------- 3. 听音圈一圈 ---------------- */
    function renderCircleStation(overlay, ctx) {
      const queue = shuffle(config.circle);
      let idx = 0;
      let locked = false;

      function draw() {
        const card = queue[idx];
        overlay.innerHTML = ctx.modalShell(
          `⭕ ${config.circleTitle}`,
          `${config.circlePage}：第 ${idx + 1} / ${queue.length} 题 · ${config.circleHint || "先听一听，再选出正确答案"}`,
          `
            ${card.prompt ? `<p class="f-story-en">${card.prompt}</p>` : ""}
            <div class="u-story-art">${card.emoji}</div>
            <div class="f-actions-center">
              ${card.options.map((opt) => `<button class="game-btn primary" data-pick="${opt}" type="button">${opt}</button>`).join("")}
            </div>
            <div class="f-actions-center">
              <button class="game-btn f-sm-btn" data-replay type="button">🔊 听一听</button>
            </div>
          `,
          "circle",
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
              speak(card.say);
              window.setTimeout(() => {
                locked = false;
                idx += 1;
                if (idx >= queue.length) ctx.showStationComplete(overlay, "circle", "听音圈一圈全部完成！");
                else draw();
              }, 800);
            } else {
              btn.classList.add("is-wrong");
              ctx.gentleMiss("再听一次，看看图片和句子。");
              window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
            }
          });
        });
      }
      draw();
    }

    /* ---------------- 4. 闯关棋盘 ---------------- */
    function renderBoardStation(overlay, ctx) {
      let pos = 0;
      let locked = false;

      function draw() {
        const tile = config.board[pos];
        const hasOptions = Array.isArray(tile.options) && tile.options.length > 0;
        overlay.innerHTML = ctx.modalShell(
          `🎲 ${config.boardTitle}`,
          `${config.boardPage}：${config.boardHint || "走到每一格，说出正确的句子"}`,
          `
            <div class="weather-board">
              ${config.board
                .map(
                  (item, i) =>
                    `<span class="weather-tile ${i === pos ? "is-now" : ""} ${i < pos ? "is-done" : ""}">${item.label}</span>`,
                )
                .join("")}
            </div>
            <p class="f-story-en">${tile.prompt}</p>
            ${
              hasOptions
                ? `<div class="f-actions-center">
                    ${tile.options.map((opt) => `<button class="game-btn" data-pick="${opt}" type="button">${opt}</button>`).join("")}
                  </div>`
                : `<div class="f-actions-center"><button class="game-btn primary" data-step type="button">${pos === 0 ? "开始走棋 →" : "到达终点"}</button></div>`
            }
            <div class="f-actions-center">
              <button class="game-btn f-sm-btn" data-replay type="button">🔊 听一听题目</button>
            </div>
          `,
          "board",
        );
        ctx.bindClose(overlay);
        speak(tile.say || tile.prompt);
        overlay.querySelector("[data-replay]").addEventListener("click", () => speak(tile.say || tile.prompt));
        overlay.querySelector("[data-step]")?.addEventListener("click", () => {
          if (pos >= config.board.length - 1) {
            ctx.showStationComplete(overlay, "board", "棋盘走到终点啦！");
            return;
          }
          pos += 1;
          draw();
        });
        overlay.querySelectorAll("[data-pick]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (locked) return;
            if (btn.dataset.pick === tile.answer) {
              locked = true;
              btn.classList.add("is-correct");
              ctx.givePoints(10, tile.say);
              speak(tile.say);
              window.setTimeout(() => {
                locked = false;
                pos += 1;
                if (pos >= config.board.length - 1) ctx.showStationComplete(overlay, "board", "棋盘走到终点啦！");
                else draw();
              }, 800);
            } else {
              btn.classList.add("is-wrong");
              ctx.gentleMiss("再读一遍题目，想想应该选哪个。");
              window.setTimeout(() => btn.classList.remove("is-wrong"), 420);
            }
          });
        });
      }
      draw();
    }

    /* ---------------- 5. 读一读（文化拓展） ---------------- */
    function renderCultureStation(overlay, ctx) {
      let idx = 0;
      let locked = false;

      function draw() {
        const card = config.culture[idx];
        overlay.innerHTML = ctx.modalShell(
          `🌍 ${config.cultureTitle}`,
          `${config.culturePage}：第 ${idx + 1} / ${config.culture.length} 张 · ${config.cultureHint || "听一听，读一读"}`,
          `
            <div class="u-story-art">${card.emoji}</div>
            <p class="f-story-en">${card.en}</p>
            <p class="f-story-zh"><small>${card.zh}</small></p>
            <div class="f-actions-center">
              <button class="game-btn" data-say type="button">🔊 听一听</button>
              <button class="game-btn primary" data-next type="button">
                ${idx < config.culture.length - 1 ? "我读完了，下一张 →" : "读完啦 →"}
              </button>
            </div>
          `,
          "culture",
        );
        ctx.bindClose(overlay);
        speak(card.en);
        overlay.querySelector("[data-say]").addEventListener("click", () => speak(card.en));
        overlay.querySelector("[data-next]").addEventListener("click", () => {
          if (locked) return;
          locked = true;
          ctx.givePoints(6, card.en);
          window.setTimeout(() => {
            locked = false;
            if (idx < config.culture.length - 1) {
              idx += 1;
              draw();
            } else {
              ctx.showStationComplete(overlay, "culture", "读一读全部完成！");
            }
          }, 300);
        });
      }
      draw();
    }

    /* ---------------- 6. ABC 拼读 + 描红 + 拼写 ---------------- */
    function renderAbcStation(overlay, ctx) {
      const abc = config.abc;
      let tab = "abc";
      let traceIdx = 0;
      let spellIdx = 0;
      let built = [];
      let tiles = [];

      const initWord = () => {
        built = [];
        tiles = shuffle(abc.spellWords[spellIdx].word.split("").map((ch, i) => ({ id: i, ch, used: false })));
      };
      initWord();

      const lettersLabel = abc.letters.map((c) => `${c.letter}${c.lower}`).join(" & ");

      function drawTabs() {
        return `
          <div class="f-tabs">
            <button class="f-tab ${tab === "abc" ? "is-active" : ""}" data-tab="abc" type="button">1. ${lettersLabel} 拼读</button>
            <button class="f-tab ${tab === "trace" ? "is-active" : ""}" data-tab="trace" type="button">2. 黑板描红</button>
            <button class="f-tab ${tab === "spell" ? "is-active" : ""}" data-tab="spell" type="button">3. 单词拼写</button>
          </div>`;
      }

      function bindTabs() {
        overlay.querySelector('[data-tab="abc"]')?.addEventListener("click", () => { tab = "abc"; draw(); });
        overlay.querySelector('[data-tab="trace"]')?.addEventListener("click", () => { tab = "trace"; draw(); });
        overlay.querySelector('[data-tab="spell"]')?.addEventListener("click", () => { tab = "spell"; initWord(); draw(); });
      }

      function draw() {
        if (tab === "abc") {
          overlay.innerHTML = ctx.modalShell(
            `🔤 Fun with ABCs · ${lettersLabel}`,
            `${config.abcPage}：听字母、看单词、读歌谣`,
            `
              ${drawTabs()}
              <div class="f-abc-grid">
                ${abc.letters
                  .map(
                    (c) => `
                  <div class="f-abc-card" style="--abc-color:#4a90e2; --abc-bg:#eef5ff">
                    <div class="f-abc-top">
                      <span class="f-abc-letters">${c.letter}${c.lower}</span>
                      <div class="f-abc-pic">${
                        c.sprite
                          ? `<img src="${c.sprite}" alt="${c.word}"/>`
                          : `<span class="g2b-abc-emoji">${c.emoji || "🔤"}</span>`
                      }<strong>${c.word}</strong><small>${c.zh}</small></div>
                    </div>
                    <p class="f-abc-chant">${c.chant}</p>
                    <div class="f-actions-center">
                      <button class="game-btn f-sm-btn" data-say="${c.letter}" type="button">🔊 ${c.letter}</button>
                      <button class="game-btn f-sm-btn" data-say="${c.word}" type="button">🔊 ${c.word}</button>
                      <button class="game-btn primary f-sm-btn" data-say="${c.chant.replace(/"/g, "&quot;")}" type="button">🎶 歌谣</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>
              <div class="f-actions-center"><button class="game-btn primary" data-go-trace type="button">去黑板描红 ${lettersLabel} →</button></div>
            `,
            "abc",
          );
          ctx.bindClose(overlay);
          bindTabs();
          overlay.querySelector("[data-go-trace]").addEventListener("click", () => { tab = "trace"; draw(); });
          overlay.querySelectorAll("[data-say]").forEach((btn) => btn.addEventListener("click", () => speak(btn.dataset.say)));
        } else if (tab === "trace") {
          const ch = abc.traceChars[traceIdx];
          overlay.innerHTML = ctx.modalShell(
            `✍️ 黑板描红：${ch}`,
            `用鼠标或手指沿着字母描写 (${traceIdx + 1} / ${abc.traceChars.length})`,
            `
              ${drawTabs()}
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
          bindTabs();
          bindTraceCanvas(overlay, "[data-clear]");
          overlay.querySelector("[data-say-ch]").addEventListener("click", () => speak(ch.toUpperCase()));
          overlay.querySelector("[data-done]").addEventListener("click", () => {
            ctx.givePoints(6, `${ch} 写得真漂亮！`);
            if (traceIdx < abc.traceChars.length - 1) {
              traceIdx += 1;
              window.setTimeout(draw, 450);
            } else {
              tab = "spell";
              initWord();
              window.setTimeout(() => {
                draw();
                speak(abc.spellWords[spellIdx].word);
              }, 550);
            }
          });
        } else {
          const item = abc.spellWords[spellIdx];
          const word = item.word;
          overlay.innerHTML = ctx.modalShell(
            "🧩 拼写单词",
            `第 ${spellIdx + 1} / ${abc.spellWords.length} 词`,
            `
              ${drawTabs()}
              <div class="f-spell-head">
                <img src="${item.sprite}" alt="${word}" class="f-spell-img"/>
                <div>
                  <strong>${item.zh}</strong>
                  <div class="f-actions-left">
                    <button class="game-btn f-sm-btn" data-say type="button">🔊 听发音</button>
                    <button class="game-btn f-sm-btn" data-hint type="button">💡 提示</button>
                  </div>
                </div>
              </div>
              <div class="f-spell-slots">${word
                .split("")
                .map((_, i) => `<span class="f-spell-slot ${built[i] ? "is-filled" : ""}">${built[i]?.ch || ""}</span>`)
                .join("")}</div>
              <div class="f-spell-tiles">${tiles
                .map(
                  (t) =>
                    `<button class="f-letter-tile ${t.used ? "is-used" : ""}" data-tid="${t.id}" type="button" ${t.used ? "disabled" : ""}>${t.ch}</button>`,
                )
                .join("")}</div>
              <div class="f-actions-center">
                <button class="game-btn" data-undo type="button">⌫ 退格</button>
                <button class="game-btn primary" data-check type="button">✓ 检查拼写</button>
              </div>
            `,
            "abc",
          );
          ctx.bindClose(overlay);
          bindTabs();
          overlay.querySelector("[data-say]").addEventListener("click", () => speak(word));
          overlay.querySelector("[data-hint]").addEventListener("click", () => {
            const need = word[built.length];
            const found = tiles.find((t) => !t.used && t.ch === need);
            if (found) {
              found.used = true;
              built.push(found);
              draw();
            }
          });
          overlay.querySelector("[data-undo]").addEventListener("click", () => {
            const last = built.pop();
            if (last) last.used = false;
            draw();
          });
          overlay.querySelectorAll("[data-tid]").forEach((btn) =>
            btn.addEventListener("click", () => {
              const tile = tiles.find((t) => t.id === Number(btn.dataset.tid));
              if (tile && !tile.used) {
                tile.used = true;
                built.push(tile);
                draw();
              }
            }),
          );
          overlay.querySelector("[data-check]").addEventListener("click", () => {
            if (built.map((b) => b.ch).join("") === word) {
              clearWeakWord(word);
              ctx.givePoints(12, `拼对啦！${word}`);
              speak(word);
              window.setTimeout(() => {
                if (spellIdx < abc.spellWords.length - 1) {
                  spellIdx += 1;
                  initWord();
                  draw();
                  speak(abc.spellWords[spellIdx].word);
                } else {
                  ctx.showStationComplete(overlay, "abc", `${lettersLabel} 拼读、描红和单词拼写全部完成！`);
                }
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
      onStagePropClick(propId) {
        const info = WORD_MAP[propId];
        if (!info) return;
        speak(info.en);
        const toast = container.querySelector("[data-toast]");
        if (toast) toast.textContent = `${info.en} · ${info.zh}`;
        const node = container.querySelector(`[data-prop="${propId}"]`);
        if (node) {
          node.classList.remove("is-bounce");
          void node.offsetWidth;
          node.classList.add("is-bounce");
        }
      },
    };
  };
}