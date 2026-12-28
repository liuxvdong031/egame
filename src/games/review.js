import { speak } from "../speech.js";
import { sample, shuffle } from "../utils.js";

export function createReviewGame(words, hooks) {
  const rounds = words.slice(0, 8);
  let index = 0;
  let correct = 0;
  let locked = false;

  function current() {
    return rounds[index];
  }

  function render(root) {
    if (!rounds.length) {
      root.innerHTML = `
        <section class="game-panel">
          <h2>错题小屋现在是空的。</h2>
          <p class="hint">去单元里玩一玩，错过的单词会来这里复习。</p>
        </section>
      `;
      return;
    }

    locked = false;
    const word = current();
    const distractors = sample(words.length >= 4 ? words : hooks.allWords, 3, [word.id]);
    const choices = shuffle([word, ...distractors]).slice(0, 4);

    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 错题复习</div>
        <h2>听一听，选出这个单词。</h2>
        <button class="btn btn-listen" data-action="replay" type="button">🔊 再听一遍</button>
        <div class="choice-grid">
          ${choices
            .map(
              (choice) => `
            <button class="choice-card" data-choice="${choice.id}" type="button">
              <span class="choice-emoji">${choice.emoji}</span>
              <strong>${choice.en}</strong>
              <small>${choice.zh}</small>
            </button>
          `,
            )
            .join("")}
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    const play = () => speak(word.en);
    root.querySelector("[data-action=replay]").addEventListener("click", play);
    root.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        if (locked) return;
        locked = true;
        const isRight = button.dataset.choice === word.id;
        const feedback = root.querySelector("[data-feedback]");
        root.querySelectorAll("[data-choice]").forEach((item) => {
          item.disabled = true;
          if (item.dataset.choice === word.id) item.classList.add("is-right");
        });
        if (isRight) {
          correct += 1;
          feedback.textContent = "记住了！";
          feedback.className = "feedback is-ok";
          hooks.onClearWeak?.(word.id);
        } else {
          button.classList.add("is-wrong");
          feedback.textContent = `这是 ${word.en}。`;
          feedback.className = "feedback is-bad";
          hooks.onMiss?.(word.id);
        }
        window.setTimeout(() => {
          index += 1;
          if (index >= rounds.length) hooks.onFinish({ correct, total: rounds.length });
          else render(root);
        }, 1100);
      });
    });
    play();
  }

  return { render };
}
