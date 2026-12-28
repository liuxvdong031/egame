import { G2B_BACKGROUNDS, G2B_BUILDINGS, G2B_SPRITES } from "./g2b/assets.js";

const SPRITES = {
  girlIdle: "/sprites/girl-idle.webp",
  girlWalk: "/sprites/girl-walk.webp",
  coat: "/sprites/prop-coat.webp",
  skirt: "/sprites/prop-skirt.webp",
  shirt: "/sprites/prop-shirt.webp",
  hat: "/sprites/prop-hat.webp",
  shoes: "/sprites/prop-shoes.webp",
  papercut: "/sprites/prop-papercut.webp",
  jiaozi: "/sprites/prop-jiaozi.webp",
  kite: "/sprites/prop-kite.webp",
  lion: "/sprites/prop-lion.webp",
  lantern: "/sprites/prop-lantern.webp",
  sun: "/sprites/prop-sun.webp",
  happy: "/sprites/prop-happy.webp",
  sad: "/sprites/prop-sad.webp",
  angry: "/sprites/prop-angry.webp",
  tired: "/sprites/prop-tired.webp",
  hungry: "/sprites/prop-hungry.webp",
  spring: "/sprites/prop-spring.webp",
  summer: "/sprites/prop-summer.webp",
  autumn: "/sprites/prop-autumn.webp",
  winter: "/sprites/prop-winter.webp",
  apple: "/sprites/prop-apple.webp",
  banana: "/sprites/prop-banana.webp",
  noodles: "/sprites/prop-noodles.webp",
  bread: "/sprites/prop-bread.webp",
  rice: "/sprites/prop-rice.webp",
  milk: "/sprites/prop-milk.webp",
  sunny: "/sprites/prop-sunny.webp",
  windy: "/sprites/prop-windy.webp",
  rainy: "/sprites/prop-rainy.webp",
  snowy: "/sprites/prop-snowy.webp",
  cloudy: "/sprites/prop-cloudy.webp",
  cat: "/sprites/prop-cat.webp",
  dog: "/sprites/prop-dog.webp",
  egg: "/sprites/prop-egg.webp",
  fish: "/sprites/prop-fish.webp",
  book: "/sprites/prop-book.webp",
  buildingAbc: "/sprites/building-abc.webp",
  buildingFeelings: "/sprites/building-feelings.webp",
  buildingFood: "/sprites/building-food.webp",
  buildingWeather: "/sprites/building-weather.webp",
  buildingSeasons: "/sprites/building-seasons.webp",
  buildingClothes: "/sprites/building-clothes.webp",
  buildingHoliday: "/sprites/building-holiday.webp",
  buildingWrapup: "/sprites/building-wrapup.webp",
  ...G2B_SPRITES,
};

const LETTER_SPRITES = {
  A: "/sprites/prop-letter-a.webp",
  B: "/sprites/prop-letter-b.webp",
  C: "/sprites/prop-letter-c.webp",
  D: "/sprites/prop-letter-d.webp",
  E: "/sprites/prop-letter-e.webp",
};

function spriteImg(src, className) {
  return `<img class="sprite ${className}" src="${src}" alt="" draggable="false" />`;
}

export function girlSVG(pose = "idle") {
  const src = pose === "walk" ? SPRITES.girlWalk : SPRITES.girlIdle;
  return spriteImg(src, `girl-sprite pose-${pose}`);
}

export function npcSVG() {
  return girlSVG("idle");
}

export function propSVG(kind) {
  if (kind?.startsWith("letter-")) {
    const letter = kind.slice(7).toUpperCase();
    const src = LETTER_SPRITES[letter];
    if (src) return spriteImg(src, "prop-sprite");
    return `<span class="letter-tile">${letter}</span>`;
  }
  const src = SPRITES[kind] || SPRITES.book;
  return spriteImg(src, "prop-sprite");
}

export function buildingSVG(sceneId) {
  const map = {
    abc: SPRITES.buildingAbc,
    feelings: SPRITES.buildingFeelings,
    food: SPRITES.buildingFood,
    weather: SPRITES.buildingWeather,
    seasons: SPRITES.buildingSeasons,
    clothes: SPRITES.buildingClothes,
    holiday: SPRITES.buildingHoliday,
    wrapup: SPRITES.buildingWrapup,
    ...G2B_BUILDINGS,
  };
  return spriteImg(map[sceneId] || SPRITES.buildingClothes, "building-sprite");
}

export { G2B_BACKGROUNDS };
