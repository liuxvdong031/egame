const STORAGE_KEY = "english-town-progress-v2";

const SKILLS = ["listen", "speak", "read", "write"];

function emptyProgress() {
  return {
    stars: {},
    weakWords: {},
    completedSkills: {},
    score: 0,
    lastPlayedAt: null,
  };
}

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return {
      ...emptyProgress(),
      ...parsed,
      stars: parsed.stars || {},
      weakWords: parsed.weakWords || {},
      completedSkills: parsed.completedSkills || {},
      score: parsed.score || 0,
    };
  } catch {
    return emptyProgress();
  }
}

function writeRaw(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function getProgress() {
  return readRaw();
}

export function skillKey(unitId, skill) {
  return `${unitId}:${skill}`;
}

export function getStars(unitId, skill) {
  return readRaw().stars[skillKey(unitId, skill)] || 0;
}

export function getUnitStars(unitId) {
  return SKILLS.reduce((sum, skill) => sum + getStars(unitId, skill), 0);
}

export function isSkillDone(unitId, skill) {
  return Boolean(readRaw().completedSkills[skillKey(unitId, skill)]);
}

export function isUnitComplete(unitId) {
  return SKILLS.every((skill) => isSkillDone(unitId, skill));
}

export function saveSkillResult(unitId, skill, stars) {
  const progress = readRaw();
  const key = skillKey(unitId, skill);
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  progress.completedSkills[key] = true;
  progress.lastPlayedAt = Date.now();
  writeRaw(progress);
  return progress;
}

export function markWeakWord(wordId) {
  if (!wordId) return;
  const progress = readRaw();
  progress.weakWords[wordId] = (progress.weakWords[wordId] || 0) + 1;
  writeRaw(progress);
}

export function clearWeakWord(wordId) {
  const progress = readRaw();
  if (!progress.weakWords[wordId]) return;
  progress.weakWords[wordId] -= 1;
  if (progress.weakWords[wordId] <= 0) delete progress.weakWords[wordId];
  writeRaw(progress);
}

export function getWeakWordIds() {
  const entries = Object.entries(readRaw().weakWords);
  return entries
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

export function getScore() {
  return readRaw().score || 0;
}

export function addScore(points) {
  const progress = readRaw();
  progress.score = (progress.score || 0) + points;
  progress.lastPlayedAt = Date.now();
  writeRaw(progress);
  return progress.score;
}

export function resetProgress() {
  writeRaw(emptyProgress());
}

export { SKILLS };
