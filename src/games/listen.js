import { speak } from "../speech.js";
import { sample, shuffle } from "../utils.js";

function wordChoices(unit, answerId) {
  const answer = unit.words.find((word) => word.id === answerId);
  const distractors = sample(unit.words, 3, [answerId]);
  return shuffle([answer, ...distractors]);
}

export function createListenGame(unit, hooks) {
  const rounds = unit.listen;
  let index = 0;
  let correct = 0;
  let locked = false;

  function current() {
    return rounds[index];
  }

  async function playPrompt() {
    const round = current();
    if (round.kind === "word") {
      const word = unit.words.find((item) => item.id === round.answerId);
      await speak(word.en);
      return;
    }
    await speak(round.audio);
  }

  function render(root) {
    const round = current();
    locked = false;
    const choices =
      round.kind === "word"
        ? wordChoices(unit, round.answerId).map((word) => ({
            id: word.id,
            label: word.en,
            zh: word.zh,
            emoji: word.emoji,
          }))
        : round.options;

    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 听一听</div>
        <h2>${round.prompt}</h2>
        <button class="btn btn-listen" data-action="replay" type="button">🔊 再听一遍</button>
        <div class="choice-grid">
          ${choices
            .map(
              (choice) => `
            <button class="choice-card" data-choice="${choice.id}" type="button">
              <span class="choice-emoji">${choice.emoji || "🔤"}</span>
              <strong>${choice.label}</strong>
              <small>${choice.zh || ""}</small>
            </button>
          `,
            )
            .join("")}
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    root.querySelector("[data-action=replay]").addEventListener("click", () => {
      playPrompt();
    });

    root.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => onChoose(root, button.dataset.choice, button));
    });

    playPrompt();
  }

  function onChoose(root, choiceId, button) {
    if (locked) return;
    locked = true;
    const round = current();
    const answer = round.kind === "word" ? round.answerId : round.answer;
    const feedback = root.querySelector("[data-feedback]");
    const isRight = choiceId === answer;

    root.querySelectorAll("[data-choice]").forEach((item) => {
      item.disabled = true;
      if (item.dataset.choice === answer) item.classList.add("is-right");
    });

    if (isRight) {
      correct += 1;
      button.classList.add("is-right");
      feedback.textContent = "答对了！";
      feedback.className = "feedback is-ok";
      if (round.kind === "word") hooks.onClearWeak?.(round.answerId);
    } else {
      button.classList.add("is-wrong");
      feedback.textContent = "再听一听，正确答案已经标出来了。";
      feedback.className = "feedback is-bad";
      if (round.kind === "word") hooks.onMiss?.(round.answerId);
    }

    window.setTimeout(() => {
      index += 1;
      if (index >= rounds.length) {
        hooks.onFinish({ correct, total: rounds.length });
      } else {
        render(root);
      }
    }, 1100);
  }

  return { render };
}
