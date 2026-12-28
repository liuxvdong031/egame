// 二下（新交际英语二年级下）新增的美术资源映射

const propIds = [
  "bus", "car", "train", "plane", "zoo", "park", "school", "farm", "subway",
  "doctor", "nurse", "driver", "farmer", "worker", "teacher",
  "tree", "sheep", "cow", "flower", "chicken", "grass",
  "chinese", "maths", "english", "art", "pe", "music",
  "draw", "swim", "sing", "football", "dance", "jump", "kick",
  "palace", "watercube", "lordrabbit", "library", "science", "garden", "drum", "cutpaper",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
];

export const G2B_SPRITES = Object.fromEntries(
  propIds.map((id) => [id, `/sprites/g2b-prop-${id}.webp?v=2`]),
);

export const G2B_BUILDINGS = {
  goaround: "/sprites/building-g2b-goaround.webp",
  jobs: "/sprites/building-g2b-jobs.webp",
  farm: "/sprites/building-g2b-farm.webp",
  inclass: "/sprites/building-g2b-inclass.webp",
  funtime: "/sprites/building-g2b-funtime.webp",
  happyweek: "/sprites/building-g2b-happyweek.webp",
  wrapup2: "/sprites/building-g2b-wrapup2.webp",
  beijing: "/sprites/building-g2b-beijing.webp",
};

export const G2B_BACKGROUNDS = {
  goaround: "/scenes/bg-g2b-goaround.webp",
  jobs: "/scenes/bg-g2b-jobs.webp",
  farm: "/scenes/bg-g2b-farm.webp",
  inclass: "/scenes/bg-g2b-inclass.webp",
  funtime: "/scenes/bg-g2b-funtime.webp",
  happyweek: "/scenes/bg-g2b-happyweek.webp",
  wrapup2: "/scenes/bg-g2b-wrapup2.webp",
  beijing: "/scenes/bg-g2b-beijing.webp",
};