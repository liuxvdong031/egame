import manifest from "./audio-manifest.json";

let currentAudio = null;
let unlocked = false;

function slug(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function audioUrl(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  if (manifest[raw]) return manifest[raw];
  const matched = Object.keys(manifest).find((key) => key.toLowerCase() === raw.toLowerCase());
  if (matched) return manifest[matched];
  const key = slug(raw);
  return key ? `/audio/${key}.mp3` : "";
}

function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  const silent = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=");
  silent.play().catch(() => {});
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });
}

export function stopSpeaking() {
  if (!currentAudio) return;
  currentAudio.pause();
  currentAudio.currentTime = 0;
  currentAudio = null;
}

export function speak(text) {
  return new Promise((resolve) => {
    const url = audioUrl(text);
    if (!url) {
      resolve(false);
      return;
    }

    stopSpeaking();
    unlockAudio();

    const audio = new Audio(url);
    currentAudio = audio;

    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      resolve(ok);
    };

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

export function speakSequence(parts, options) {
  return parts.reduce(
    (chain, part) => chain.then(() => speak(part, options)),
    Promise.resolve(true),
  );
}
