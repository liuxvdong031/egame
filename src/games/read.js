import { speak } from "../speech.js";
import { sample, shuffle } from "../utils.js";

function wordChoices(unit, answerId) {
  const answer = unit.words.find((word) => word.id === answerId);
  return shuffle([answer, ...sample(unit.words, 3, [answerId])]);
}

export function createReadGame(unit, hooks) {
  const rounds = unit.read;
  let index = 0;
  let correct = 0;
  let locked = false;
  let picked = [];

  function current() {
    return rounds[index];
  }

  function render(root) {
    locked = false;
    picked = [];
    const round = current();
    if (round.kind === "order") {
      renderOrder(root, round);
      return;
    }
    renderChoice(root, round);
  }

  function renderChoice(root, round) {
    const word = unit.words.find((item) => item.id === round.wordId);
    const choices = wordChoices(unit, round.wordId);
    const showPic = round.kind === "pic-to-word";

    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 读一读</div>
        <h2>${showPic ? "看图，选出正确的单词。" : "看单词，选出正确的图片。"}</h2>
        <div class="prompt-hero">
          ${
            showPic
              ? `<div class="hero-emoji">${word.emoji}</div><p>${word.zh}</p>`
              : `<div class="hero-word">${word.en}</div>`
          }
        </div>
        <div class="choice-grid">
          ${choices
            .map((choice) =>
              showPic
                ? `<button class="choice-card" data-choice="${choice.id}" type="button">
                    <strong>${choice.en}</strong>
                    <small>${choice.zh}</small>
                  </button>`
                : `<button class="choice-card" data-choice="${choice.id}" type="button">
                    <span class="choice-emoji">${choice.emoji}</span>
                    <small>${choice.zh}</small>
                  </button>`,
            )
            .join("")}
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    root.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => onChoice(root, round, button));
    });
  }

  function renderOrder(root, round) {
    const tiles = shuffle(round.answer.map((text, tileIndex) => ({ id: `${tileIndex}`, text })));
    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 读一读</div>
        <h2>${round.prompt}</h2>
        <p class="hint">${round.zh}</p>
        <div class="order-slot" data-slot></div>
        <div class="tile-row" data-tiles>
          ${tiles
            .map((tile) => `<button class="word-tile" data-tile="${tile.id}" type="button">${tile.text}</button>`)
            .join("")}
        </div>
        <div class="speak-actions">
          <button class="btn" data-action="reset" type="button">重排</button>
          <button class="btn btn-primary" data-action="check" type="button">排好了</button>
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    const slot = root.querySelector("[data-slot]");
    const tileBox = root.querySelector("[data-tiles]");

    tileBox.querySelectorAll("[data-tile]").forEach((button) => {
      button.addEventListener("click", () => {
        if (locked) return;
        picked.push({ id: button.dataset.tile, text: button.textContent });
        button.remove();
        paintSlot(slot);
      });
    });

    root.querySelector("[data-action=reset]").addEventListener("click", () => render(root));
    root.querySelector("[data-action=check]").addEventListener("click", () => checkOrder(root, round));
  }

  function paintSlot(slot) {
    slot.innerHTML = picked.map((item) => `<span class="word-tile is-picked">${item.text}</span>`).join("");
  }

  function onChoice(root, round, button) {
    if (locked) return;
    locked = true;
    const isRight = button.dataset.choice === round.wordId;
    const feedback = root.querySelector("[data-feedback]");
    root.querySelectorAll("[data-choice]").forEach((item) => {
      item.disabled = true;
      if (item.dataset.choice === round.wordId) item.classList.add("is-right");
    });
    settle(root, round.wordId, isRight, button, feedback);
  }

  function checkOrder(root, round) {
    if (locked) return;
    const feedback = root.querySelector("[data-feedback]");
    if (picked.length !== round.answer.length) {
      feedback.textContent = "先把所有词卡都排进去。";
      feedback.className = "feedback is-bad";
      return;
    }
    locked = true;
    const isRight = picked.map((item) => item.text).join(" ") === round.answer.join(" ");
    if (isRight) speak(round.answer.join(" "));
    settle(root, null, isRight, null, feedback);
  }

  function settle(root, wordId, isRight, button, feedback) {
    if (isRight) {
      correct += 1;
      button?.classList.add("is-right");
      feedback.textContent = "读对了！";
      feedback.className = "feedback is-ok";
      if (wordId) hooks.onClearWeak?.(wordId);
    } else {
      button?.classList.add("is-wrong");
      feedback.textContent = "再看一看，正确答案已经标出来了。";
      feedback.className = "feedback is-bad";
      if (wordId) hooks.onMiss?.(wordId);
    }

    window.setTimeout(() => {
      index += 1;
      if (index >= rounds.length) hooks.onFinish({ correct, total: rounds.length });
      else render(root);
    }, 1100);
  }

  return { render };
}
