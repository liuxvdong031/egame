import { speak } from "../speech.js";
import { normalizeAnswer, shuffle } from "../utils.js";

function lettersOf(word) {
  return word.en.replace(/\s+/g, "").split("");
}

export function createWriteGame(unit, hooks) {
  const rounds = unit.write;
  let index = 0;
  let correct = 0;
  let locked = false;
  let built = [];

  function current() {
    return rounds[index];
  }

  function render(root) {
    locked = false;
    built = [];
    const round = current();
    if (round.kind === "case-match") renderCase(root, round);
    else if (round.kind === "trace") renderTrace(root, round);
    else if (round.kind === "spell") renderSpell(root, round);
    else if (round.kind === "missing") renderMissing(root, round);
    else renderType(root, round);
  }

  function renderCase(root, round) {
    const lower = round.letter.toLowerCase();
    const options = shuffle([
      lower,
      String.fromCharCode(((lower.charCodeAt(0) - 97 + 1) % 26) + 97),
      String.fromCharCode(((lower.charCodeAt(0) - 97 + 3) % 26) + 97),
      String.fromCharCode(((lower.charCodeAt(0) - 97 + 7) % 26) + 97),
    ]);

    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 写一写</div>
        <h2>选出对应的小写字母。</h2>
        <div class="hero-word">${round.letter}</div>
        <div class="choice-grid letters">
          ${options
            .map((letter) => `<button class="choice-card letter-card" data-choice="${letter}" type="button">${letter}</button>`)
            .join("")}
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    speak(round.letter);
    root.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        if (locked) return;
        locked = true;
        const isRight = button.dataset.choice === lower;
        finishRound(root, isRight, button, lower, null);
      });
    });
  }

  function renderTrace(root, round) {
    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 写一写</div>
        <h2>看着字母，在格子里描一描。</h2>
        <div class="trace-wrap">
          <div class="trace-guide">${round.letter}</div>
          <canvas class="trace-canvas" width="280" height="280" data-canvas></canvas>
        </div>
        <div class="speak-actions">
          <button class="btn" data-action="clear" type="button">擦掉重写</button>
          <button class="btn btn-listen" data-action="hear" type="button">🔊 听字母</button>
          <button class="btn btn-primary" data-action="done" type="button">我写好了</button>
        </div>
        <p class="hint">用鼠标按住拖动描红。写完后点“我写好了”。</p>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    const canvas = root.querySelector("[data-canvas]");
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#2b6cb0";
    let drawing = false;

    const point = (event) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    canvas.addEventListener("pointerdown", (event) => {
      drawing = true;
      canvas.setPointerCapture(event.pointerId);
      const { x, y } = point(event);
      ctx.beginPath();
      ctx.moveTo(x, y);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!drawing) return;
      const { x, y } = point(event);
      ctx.lineTo(x, y);
      ctx.stroke();
    });
    canvas.addEventListener("pointerup", () => {
      drawing = false;
    });

    root.querySelector("[data-action=clear]").addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
    root.querySelector("[data-action=hear]").addEventListener("click", () => speak(round.letter));
    root.querySelector("[data-action=done]").addEventListener("click", () => {
      if (locked) return;
      const ink = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let painted = 0;
      for (let i = 3; i < ink.length; i += 4) {
        if (ink[i] > 20) painted += 1;
      }
      if (painted < 80) {
        const feedback = root.querySelector("[data-feedback]");
        feedback.textContent = "先在格子里描一描，再点“我写好了”。";
        feedback.className = "feedback is-bad";
        return;
      }
      locked = true;
      finishRound(root, true, null, null, null);
    });

    speak(round.letter);
  }

  function renderSpell(root, round) {
    const word = unit.words.find((item) => item.id === round.wordId);
    const tiles = shuffle(lettersOf(word).map((letter, tileIndex) => ({ id: `${tileIndex}`, letter })));
    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 写一写</div>
        <h2>看图，用字母拼出单词。</h2>
        <div class="prompt-hero">
          <div class="hero-emoji">${word.emoji}</div>
          <p>${word.zh}</p>
        </div>
        <div class="order-slot" data-slot></div>
        <div class="tile-row">
          ${tiles
            .map((tile) => `<button class="word-tile" data-tile="${tile.id}" type="button">${tile.letter}</button>`)
            .join("")}
        </div>
        <div class="speak-actions">
          <button class="btn" data-action="reset" type="button">重排</button>
          <button class="btn btn-listen" data-action="hear" type="button">🔊 听单词</button>
          <button class="btn btn-primary" data-action="check" type="button">拼好了</button>
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    const slot = root.querySelector("[data-slot]");
    root.querySelectorAll("[data-tile]").forEach((button) => {
      button.addEventListener("click", () => {
        if (locked) return;
        built.push(button.textContent);
        button.remove();
        slot.innerHTML = built.map((letter) => `<span class="word-tile is-picked">${letter}</span>`).join("");
      });
    });
    root.querySelector("[data-action=reset]").addEventListener("click", () => render(root));
    root.querySelector("[data-action=hear]").addEventListener("click", () => speak(word.en));
    root.querySelector("[data-action=check]").addEventListener("click", () => {
      if (locked) return;
      const target = lettersOf(word).join("");
      if (built.length !== target.length) {
        const feedback = root.querySelector("[data-feedback]");
        feedback.textContent = "字母还没拼完。";
        feedback.className = "feedback is-bad";
        return;
      }
      locked = true;
      finishRound(root, built.join("") === target, null, target, word.id);
    });
    speak(word.en);
  }

  function renderMissing(root, round) {
    const word = unit.words.find((item) => item.id === round.wordId);
    const missing = word.en.replace(/\s+/g, "")[round.mask.indexOf("_")];
    const options = shuffle([missing, "a", "e", "i", "o"].filter((item, idx, arr) => arr.indexOf(item) === idx)).slice(0, 4);
    if (!options.includes(missing)) options[0] = missing;

    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 写一写</div>
        <h2>补上缺少的字母。</h2>
        <div class="prompt-hero">
          <div class="hero-emoji">${word.emoji}</div>
          <div class="hero-word">${round.mask}</div>
          <p>${word.zh}</p>
        </div>
        <div class="choice-grid letters">
          ${shuffle(options)
            .map((letter) => `<button class="choice-card letter-card" data-choice="${letter}" type="button">${letter}</button>`)
            .join("")}
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    speak(word.en);
    root.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        if (locked) return;
        locked = true;
        finishRound(root, button.dataset.choice === missing, button, missing, word.id);
      });
    });
  }

  function renderType(root, round) {
    const word = unit.words.find((item) => item.id === round.wordId);
    root.innerHTML = `
      <section class="game-panel">
        <div class="game-meta">第 ${index + 1} / ${rounds.length} 题 · 写一写</div>
        <h2>看图，用键盘写出单词。</h2>
        <div class="prompt-hero">
          <div class="hero-emoji">${word.emoji}</div>
          <p>${word.zh}</p>
        </div>
        <input class="type-input" data-input maxlength="20" autocomplete="off" spellcheck="false" />
        <div class="speak-actions">
          <button class="btn btn-listen" data-action="hear" type="button">🔊 听单词</button>
          <button class="btn btn-primary" data-action="check" type="button">写好了</button>
        </div>
        <p class="feedback" data-feedback></p>
      </section>
    `;

    const input = root.querySelector("[data-input]");
    input.focus();
    root.querySelector("[data-action=hear]").addEventListener("click", () => speak(word.en));
    const check = () => {
      if (locked) return;
      locked = true;
      const isRight = normalizeAnswer(input.value) === normalizeAnswer(word.en);
      finishRound(root, isRight, null, word.en, word.id);
    };
    root.querySelector("[data-action=check]").addEventListener("click", check);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") check();
    });
    speak(word.en);
  }

  function finishRound(root, isRight, button, answerText, wordId) {
    const feedback = root.querySelector("[data-feedback]");
    root.querySelectorAll("[data-choice]").forEach((item) => {
      item.disabled = true;
      if (answerText && item.dataset.choice === answerText) item.classList.add("is-right");
    });

    if (isRight) {
      correct += 1;
      button?.classList.add("is-right");
      feedback.textContent = "写对了！";
      feedback.className = "feedback is-ok";
      if (wordId) hooks.onClearWeak?.(wordId);
    } else {
      button?.classList.add("is-wrong");
      feedback.textContent = answerText ? `正确答案是：${answerText}` : "再试一次就会更熟。";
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
