import { speak } from "../speech.js";

export function createSpeakGame(unit, hooks) {
  const rounds = unit.speak;
  let index = 0;

  function current() {
    return rounds[index];
  }

  async function playPrompt() {
    await speak(current().text, { rate: 0.72 });
  }

  function render(root) {
    const round = current();
    root.innerHTML = `
      <section class="game-panel speak-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 说一说</div>
        <h2>先听标准发音，再大声跟读。</h2>
        <div class="speak-card">
          <p class="speak-en">${round.text}</p>
          <p class="speak-zh">${round.zh}</p>
        </div>
        <div class="speak-actions">
          <button class="btn btn-listen" data-action="replay" type="button">🔊 听一听</button>
          <button class="btn btn-primary" data-action="done" type="button">我读完了</button>
        </div>
        <p class="hint">请孩子跟着读。读完后点“我读完了”。本题不录音、不打分。</p>
      </section>
    `;

    root.querySelector("[data-action=replay]").addEventListener("click", () => {
      playPrompt();
    });
    root.querySelector("[data-action=done]").addEventListener("click", () => {
      index += 1;
      if (index >= rounds.length) {
        hooks.onFinish({ correct: rounds.length, total: rounds.length });
      } else {
        render(root);
      }
    });

    playPrompt();
  }

  return { render };
}
