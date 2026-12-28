let audioCtx = null;

function context() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, duration, type = "sine", gainValue = 0.08) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration);
}

export function playCorrectSound() {
  tone(523, 0, 0.12, "triangle", 0.09);
  tone(659, 0.1, 0.12, "triangle", 0.09);
  tone(784, 0.2, 0.18, "triangle", 0.1);
}

export function playWrongSound() {
  tone(220, 0, 0.16, "sawtooth", 0.05);
  tone(165, 0.12, 0.2, "sawtooth", 0.05);
}

export function playRewardSound() {
  tone(880, 0, 0.08, "square", 0.04);
  tone(1174, 0.08, 0.12, "square", 0.04);
}

export function showBurst(kind, text) {
  const stage = document.querySelector("[data-stage]");
  if (!stage) return;
  const burst = document.createElement("div");
  burst.className = `feedback-burst ${kind}`;
  burst.textContent = text;
  stage.appendChild(burst);
  window.setTimeout(() => burst.remove(), 900);
}

export function celebrate(points) {
  playCorrectSound();
  playRewardSound();
  showBurst("ok", points ? `+${points}` : "Great!");
  document.querySelector("[data-girl]")?.classList.add("is-cheer");
  document.querySelector("[data-score]")?.classList.add("is-pop");
  window.setTimeout(() => {
    document.querySelector("[data-girl]")?.classList.remove("is-cheer");
    document.querySelector("[data-score]")?.classList.remove("is-pop");
  }, 500);
}

export function discourage() {
  playWrongSound();
  showBurst("bad", "再试试");
}
