export function shuffle(list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function sample(list, count, excludeIds = []) {
  const pool = list.filter((item) => !excludeIds.includes(item.id));
  return shuffle(pool).slice(0, count);
}

export function starsFromScore(correct, total) {
  if (!total) return 1;
  const ratio = correct / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function normalizeAnswer(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function el(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function starText(count) {
  return "★".repeat(count) + "☆".repeat(Math.max(0, 3 - count));
}
