// Extract every spoken string from 二下 unit data so TTS can pre-generate them.
// Usage: node scripts/collect-g2b-lines.mjs  -> writes scripts/g2b-lines.json

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { G2B_UNITS } from "../src/g2b/units-data.js";

const here = dirname(fileURLToPath(import.meta.url));
const set = new Set();

for (const unit of Object.values(G2B_UNITS)) {
  unit.words.forEach((w) => set.add(w.say || w.en));
  unit.chant.forEach((l) => set.add(l.en));
  unit.story.forEach((p) => set.add(p.en));
  unit.circle.forEach((c) => set.add(c.say));
  unit.board.forEach((t) => {
    if (t.say) set.add(t.say);
    else if (t.prompt) set.add(t.prompt);
  });
  unit.culture.forEach((c) => set.add(c.en));
  unit.abc.letters.forEach((l) => {
    set.add(l.letter);
    set.add(l.word);
    set.add(l.chant);
  });
  unit.abc.spellWords.forEach((w) => set.add(w.word));
}

const lines = [...set].sort((a, b) => a.localeCompare(b));
writeFileSync(join(here, "g2b-lines.json"), JSON.stringify(lines, null, 2) + "\n", "utf8");
console.log("collected", lines.length, "lines");