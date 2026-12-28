// 二下（新交际英语二年级下）场景、小镇建筑与控制器注册表

import { G2B_BACKGROUNDS } from "./assets.js";
import { G2B_STATIONS, G2B_UNIT_LIST, G2B_UNITS } from "./units-data.js";
import { createG2bController } from "./unit-controller.js";

const LAYOUTS = {
  4: [[24, 48], [42, 44], [60, 44], [78, 48]],
  5: [[20, 54], [35, 48], [50, 46], [65, 48], [80, 54]],
  6: [[18, 52], [32, 47], [46, 45], [60, 45], [74, 47], [86, 52]],
  7: [[14, 50], [26, 46], [38, 44], [50, 44], [62, 44], [74, 46], [86, 50]],
};

function buildProps(unit) {
  const fallback = LAYOUTS[unit.words.length] || LAYOUTS[6];
  return unit.words.map((word, index) => {
    const [x, y] = fallback[Math.min(index, fallback.length - 1)];
    return { id: word.id, kind: word.id, label: word.en, x, y };
  });
}

function buildScene(unit) {
  return {
    id: unit.id,
    unitId: unit.unitId,
    name: unit.name,
    titleZh: unit.zh,
    bg: G2B_BACKGROUNDS[unit.id],
    sky: "day",
    hint: "点击地面，禹宝会走过去。再点击道具来互动。",
    girlStart: { x: 14, y: 82 },
    npcs: [],
    props: buildProps(unit),
    quests: [],
  };
}

export const g2bScenes = G2B_UNIT_LIST.map(buildScene);

export function getG2bScene(sceneId) {
  return g2bScenes.find((scene) => scene.id === sceneId) || null;
}

export function createG2bPlayScene(sceneId) {
  const scene = getG2bScene(sceneId);
  return scene ? JSON.parse(JSON.stringify(scene)) : null;
}

export const g2bTownBuildings = [
  { sceneId: "abc", name: "The ABC song", x: 12, y: 44, playable: true, lockedHint: "" },
  { sceneId: "goaround", name: "Go around", x: 31, y: 42, playable: true, lockedHint: "" },
  { sceneId: "jobs", name: "Jobs", x: 50, y: 40, playable: true, lockedHint: "" },
  { sceneId: "farm", name: "On the farm", x: 69, y: 42, playable: true, lockedHint: "" },
  { sceneId: "inclass", name: "In class", x: 88, y: 44, playable: true, lockedHint: "" },
  { sceneId: "funtime", name: "Fun time", x: 18, y: 70, playable: true, lockedHint: "" },
  { sceneId: "happyweek", name: "My happy week", x: 39, y: 68, playable: true, lockedHint: "" },
  { sceneId: "beijing", name: "This is Beijing!", x: 61, y: 68, playable: true, lockedHint: "" },
  { sceneId: "wrapup2", name: "Wrap up", x: 82, y: 70, playable: true, lockedHint: "" },
];

export const G2B_ENHANCED = Object.fromEntries(
  G2B_UNIT_LIST.map((unit) => [
    unit.id,
    {
      subtitle: unit.subtitle,
      hint: unit.hint,
      firstStation: (unit.stations || G2B_STATIONS)[0],
      ctaLabel: unit.ctaLabel,
      create: createG2bController(G2B_UNITS[unit.id]),
    },
  ]),
);