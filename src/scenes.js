const FEELINGS_CHANT =
  "Happy, happy. Ha ha! Sad, sad. Boohoo! Angry, angry. Grrr, grrr! Tired, tired. Phew! Hungry, hungry. Yum!";
const FEELINGS_CHANT_SHOW =
  "Happy, happy. Ha ha!\nSad, sad. Boohoo!\nAngry, angry. Grrr, grrr!\nTired, tired. Phew!\nHungry, hungry. Yum!";

export const scenes = [
  {
    id: "abc",
    unitId: "abc",
    name: "The ABC song",
    titleZh: "字母歌",
    bg: "/scenes/bg-abc.webp",
    hint: "点击地面，禹宝会走过去。再点击字母来互动。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "letter-A", kind: "letter-A", label: "A", x: 22, y: 48 },
      { id: "letter-B", kind: "letter-B", label: "B", x: 36, y: 44 },
      { id: "letter-C", kind: "letter-C", label: "C", x: 50, y: 42 },
      { id: "letter-D", kind: "letter-D", label: "D", x: 64, y: 44 },
      { id: "letter-E", kind: "letter-E", label: "E", x: 78, y: 48 },
    ],
    quests: [],
  },
  {
    id: "food",
    unitId: "food",
    name: "Yummy food!",
    titleZh: "美食",
    bg: "/scenes/bg-food.webp",
    hint: "点击地面，禹宝会走过去。再点击食物来互动。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "apple", kind: "apple", label: "apple", x: 22, y: 52 },
      { id: "banana", kind: "banana", label: "banana", x: 36, y: 48 },
      { id: "noodles", kind: "noodles", label: "noodles", x: 50, y: 46 },
      { id: "bread", kind: "bread", label: "bread", x: 64, y: 48 },
      { id: "rice", kind: "rice", label: "rice", x: 76, y: 52 },
      { id: "milk", kind: "milk", label: "milk", x: 42, y: 62 },
    ],
    quests: [],
  },
  {
    id: "weather",
    unitId: "weather",
    name: "Weather",
    titleZh: "天气",
    bg: "/scenes/bg-weather.webp",
    hint: "点击地面，禹宝会走过去。再点击天气图标来互动。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "sunny", kind: "sunny", label: "sunny", x: 24, y: 48 },
      { id: "windy", kind: "windy", label: "windy", x: 42, y: 44 },
      { id: "rainy", kind: "rainy", label: "rainy", x: 60, y: 44 },
      { id: "snowy", kind: "snowy", label: "snowy", x: 78, y: 48 },
    ],
    quests: [],
  },
  {
    id: "seasons",
    unitId: "seasons",
    name: "Seasons",
    titleZh: "季节",
    bg: "/scenes/bg-seasons.webp",
    hint: "点击地面，禹宝会走过去。再点击四季图标来互动。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "spring", kind: "spring", label: "spring", x: 22, y: 50 },
      { id: "summer", kind: "summer", label: "summer", x: 40, y: 46 },
      { id: "autumn", kind: "autumn", label: "autumn", x: 60, y: 46 },
      { id: "winter", kind: "winter", label: "winter", x: 78, y: 50 },
    ],
    quests: [],
  },
  {
    id: "feelings",
    unitId: "feelings",
    name: "Feelings",
    titleZh: "心情",
    bg: "/scenes/bg-feelings.webp",
    hint: "点击地面，禹宝会走过去。再点击表情来互动。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "happy", kind: "happy", label: "happy", x: 20, y: 54 },
      { id: "sad", kind: "sad", label: "sad", x: 35, y: 50 },
      { id: "angry", kind: "angry", label: "angry", x: 50, y: 48 },
      { id: "tired", kind: "tired", label: "tired", x: 65, y: 50 },
      { id: "hungry", kind: "hungry", label: "hungry", x: 80, y: 54 },
    ],
    quests: [
      {
        id: "f-listen",
        skill: "listen",
        title: "听一听，找表情",
        steps: [
          {
            type: "talk",
            speaker: "禹宝",
            zh: "先听这首心情歌谣，再开始找表情。",
            en: FEELINGS_CHANT_SHOW,
            audio: FEELINGS_CHANT,
          },
          { type: "find", zh: "听一听，点击你听到的表情。", audio: "happy", target: "happy", missWord: "happy" },
          { type: "find", zh: "听一听，点击你听到的表情。", audio: "sad", target: "sad", missWord: "sad" },
          { type: "find", zh: "听一听，点击你听到的表情。", audio: "hungry", target: "hungry", missWord: "hungry" },
        ],
      },
      {
        id: "f-speak",
        skill: "speak",
        title: "跟着说心情",
        steps: [
          { type: "speak", speaker: "禹宝", en: "I'm happy.", zh: "我很高兴。" },
          { type: "speak", speaker: "禹宝", en: "She is sad.", zh: "她很难过。" },
          { type: "speak", speaker: "禹宝", en: "She is angry.", zh: "她生气了。" },
          { type: "speak", speaker: "禹宝", en: "He is tired.", zh: "他累了。" },
        ],
      },
      {
        id: "f-read",
        skill: "read",
        title: "读一读心情词",
        steps: [
          { type: "readPick", zh: "看表情选单词。", prop: "happy", answer: "happy", options: ["happy", "sad", "angry"] },
          { type: "readPick", zh: "看表情选单词。", prop: "tired", answer: "tired", options: ["tired", "hungry", "happy"] },
          { type: "order", zh: "把词卡排成句子。", answer: ["She", "is", "happy."] },
        ],
      },
      {
        id: "f-write",
        skill: "write",
        title: "写字母和心情词",
        steps: [
          { type: "trace", letter: "A" },
          { type: "trace", letter: "B" },
          { type: "spell", word: "happy", zh: "高兴的" },
          { type: "type", word: "sad", zh: "难过的" },
        ],
      },
    ],
  },
  {
    id: "clothes",
    unitId: "clothes",
    name: "Clothes",
    titleZh: "服装",
    bg: "/scenes/bg-clothes.webp",
    hint: "点击地面，禹宝会走过去。再点击衣服来互动。",
    girlStart: { x: 18, y: 78 },
    npcs: [],
    props: [
      { id: "coat", kind: "coat", label: "coat", x: 28, y: 46 },
      { id: "skirt", kind: "skirt", label: "skirt", x: 40, y: 46 },
      { id: "shirt", kind: "shirt", label: "shirt", x: 52, y: 46 },
      { id: "hat", kind: "hat", label: "hat", x: 64, y: 46 },
      { id: "shoes", kind: "shoes", label: "shoes", x: 76, y: 58 },
    ],
    quests: [
      {
        id: "c-listen",
        skill: "listen",
        title: "听一听，找衣服",
        steps: [
          { type: "talk", speaker: "禹宝", zh: "今天学习衣服。先听一听，再点击你听到的衣服。", audio: "Look at the clothes." },
          { type: "find", zh: "听一听，点击你听到的衣服。", audio: "coat", target: "coat", missWord: "coat" },
          { type: "find", zh: "听一听，点击你听到的衣服。", audio: "hat", target: "hat", missWord: "hat" },
          { type: "find", zh: "听指令，点击对应的衣服。", audio: "Put on your shoes.", target: "shoes", missWord: "shoes" },
        ],
      },
      {
        id: "c-speak",
        skill: "speak",
        title: "跟着说一说",
        steps: [
          { type: "speak", speaker: "禹宝", en: "Put on your shoes.", zh: "穿上你的鞋。" },
          { type: "speak", speaker: "禹宝", en: "Put on your hat.", zh: "戴上你的帽子。" },
          { type: "speak", speaker: "禹宝", en: "Put on your coat.", zh: "穿上你的外套。" },
          { type: "speak", speaker: "禹宝", en: "It's a blue shirt.", zh: "这是一件蓝衬衫。" },
        ],
      },
      {
        id: "c-read",
        skill: "read",
        title: "读一读衣服词",
        steps: [
          { type: "readPick", zh: "看图选单词。", prop: "shirt", answer: "shirt", options: ["shirt", "skirt", "coat"] },
          { type: "readPick", zh: "看图选单词。", prop: "shoes", answer: "shoes", options: ["shoes", "hat", "coat"] },
          { type: "order", zh: "把词卡排成句子。", answer: ["Put", "on", "your", "hat."] },
        ],
      },
      {
        id: "c-write",
        skill: "write",
        title: "写一写字母和单词",
        steps: [
          { type: "trace", letter: "I" },
          { type: "trace", letter: "J" },
          { type: "spell", word: "hat", zh: "帽子" },
          { type: "type", word: "coat", zh: "外套" },
        ],
      },
    ],
  },
  {
    id: "holiday",
    unitId: "holiday",
    name: "Happy holiday!",
    titleZh: "快乐假期",
    bg: "/scenes/bg-holiday.webp",
    hint: "点一点春节小屋里的物品，一起过新年。",
    girlStart: { x: 18, y: 78 },
    npcs: [],
    props: [
      { id: "papercut", kind: "papercut", label: "paper-cut", x: 30, y: 48 },
      { id: "jiaozi", kind: "jiaozi", label: "jiaozi", x: 48, y: 62 },
      { id: "lantern", kind: "lantern", label: "Chinese New Year", x: 68, y: 42 },
      { id: "kite", kind: "kite", label: "kite", x: 78, y: 58 },
      { id: "lion", kind: "lion", label: "lion", x: 22, y: 64 },
    ],
    quests: [
      {
        id: "h-listen",
        skill: "listen",
        title: "听节日里的词",
        steps: [
          { type: "talk", speaker: "禹宝", zh: "春节到了。先听一听，再点击你听到的东西。", audio: "Happy Chinese New Year!" },
          { type: "find", zh: "听一听，点击你听到的物品。", audio: "paper-cut", target: "papercut", missWord: "paper-cut" },
          { type: "find", zh: "听一听，点击你听到的物品。", audio: "jiaozi", target: "jiaozi", missWord: "jiaozi" },
          { type: "find", zh: "听一听，点击你听到的物品。", audio: "kite", target: "kite", missWord: "kite" },
        ],
      },
      {
        id: "h-speak",
        skill: "speak",
        title: "说节日祝福",
        steps: [
          { type: "speak", speaker: "禹宝", en: "Happy Chinese New Year!", zh: "春节快乐！" },
          { type: "speak", speaker: "禹宝", en: "Let's make paper-cuts!", zh: "我们来做剪纸吧！" },
          { type: "speak", speaker: "禹宝", en: "Let's eat jiaozi!", zh: "我们来吃饺子吧！" },
          { type: "speak", speaker: "禹宝", en: "I like jiaozi.", zh: "我喜欢饺子。" },
        ],
      },
      {
        id: "h-read",
        skill: "read",
        title: "读节日句子",
        steps: [
          { type: "readPick", zh: "看图选单词。", prop: "papercut", answer: "paper-cut", options: ["paper-cut", "jiaozi", "kite"] },
          { type: "readPick", zh: "看图选单词。", prop: "lion", answer: "lion", options: ["lion", "kite", "jiaozi"] },
          { type: "order", zh: "把词卡排成句子。", answer: ["Let's", "eat", "jiaozi!"] },
        ],
      },
      {
        id: "h-write",
        skill: "write",
        title: "写字母和节日词",
        steps: [
          { type: "trace", letter: "K" },
          { type: "trace", letter: "L" },
          { type: "spell", word: "kite", zh: "风筝" },
          { type: "type", word: "lion", zh: "狮子" },
        ],
      },
    ],
  },
  {
    id: "wrapup",
    unitId: "wrapup",
    name: "Wrap up",
    titleZh: "综合复习",
    bg: "/scenes/bg-wrapup.webp",
    hint: "沿着说话棋往前走，停下来就把句子说出来。",
    girlStart: { x: 16, y: 80 },
    npcs: [],
    props: [
      { id: "hat", kind: "hat", label: "I'm happy.", x: 26, y: 72 },
      { id: "sun", kind: "sun", label: "It's sunny.", x: 42, y: 60 },
      { id: "apple", kind: "jiaozi", label: "I like apples.", x: 56, y: 72 },
      { id: "shirt", kind: "shirt", label: "She likes milk.", x: 72, y: 60 },
      { id: "lion", kind: "lion", label: "He is tired.", x: 84, y: 74 },
    ],
    quests: [
      {
        id: "w-listen",
        skill: "listen",
        title: "听格子上的话",
        steps: [
          { type: "talk", speaker: "禹宝", zh: "这是说话棋。听到句子后，点击对应的格子。", audio: "Can you say it?" },
          { type: "find", zh: "听一听，点击对应的格子。", audio: "I'm happy.", target: "hat" },
          { type: "find", zh: "听一听，点击对应的格子。", audio: "It's sunny.", target: "sun" },
          { type: "find", zh: "听一听，点击对应的格子。", audio: "I like jiaozi.", target: "apple" },
        ],
      },
      {
        id: "w-speak",
        skill: "speak",
        title: "把格子上的句子说出来",
        steps: [
          { type: "speak", speaker: "禹宝", en: "I'm happy.", zh: "我很开心。" },
          { type: "speak", speaker: "禹宝", en: "It's sunny.", zh: "天气晴朗。" },
          { type: "speak", speaker: "禹宝", en: "I like apples.", zh: "我喜欢苹果。" },
          { type: "speak", speaker: "禹宝", en: "She is tired.", zh: "她累了。" },
        ],
      },
      {
        id: "w-read",
        skill: "read",
        title: "读复习句子",
        steps: [
          { type: "order", zh: "把词卡排成句子。", answer: ["I", "like", "apples."] },
          { type: "order", zh: "把词卡排成句子。", answer: ["It's", "sunny."] },
          { type: "order", zh: "把词卡排成句子。", answer: ["She", "is", "tired."] },
        ],
      },
      {
        id: "w-write",
        skill: "write",
        title: "写下复习词",
        steps: [
          { type: "spell", word: "hat", zh: "帽子" },
          { type: "type", word: "lion", zh: "狮子" },
        ],
      },
    ],
  },
];

export const townBuildings = [
  { sceneId: "abc", name: "The ABC song", x: 16, y: 46, playable: true, lockedHint: "" },
  { sceneId: "feelings", name: "Feelings", x: 38, y: 42, playable: true, lockedHint: "" },
  { sceneId: "food", name: "Yummy food!", x: 60, y: 42, playable: true, lockedHint: "" },
  { sceneId: "weather", name: "Weather", x: 82, y: 46, playable: true, lockedHint: "" },
  { sceneId: "seasons", name: "Seasons", x: 18, y: 68, playable: true, lockedHint: "" },
  { sceneId: "clothes", name: "Clothes", x: 40, y: 66, playable: true, lockedHint: "" },
  { sceneId: "holiday", name: "Happy holiday!", x: 62, y: 66, playable: true, lockedHint: "" },
  { sceneId: "wrapup", name: "Wrap up", x: 84, y: 68, playable: true, lockedHint: "" },
];

export function getScene(sceneId) {
  return scenes.find((scene) => scene.id === sceneId) || null;
}

function shuffleList(list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const unitPools = {
  feelings: {
    listen: [
      { type: "find", zh: "听一听，点击你听到的表情。", audio: "happy", target: "happy", missWord: "happy" },
      { type: "find", zh: "听一听，点击你听到的表情。", audio: "sad", target: "sad", missWord: "sad" },
      { type: "find", zh: "听一听，点击你听到的表情。", audio: "angry", target: "angry", missWord: "angry" },
      { type: "find", zh: "听一听，点击你听到的表情。", audio: "tired", target: "tired", missWord: "tired" },
      { type: "find", zh: "听一听，点击你听到的表情。", audio: "hungry", target: "hungry", missWord: "hungry" },
      { type: "find", zh: "听句子，点击对应的表情。", audio: "She is happy.", target: "happy", missWord: "happy" },
      { type: "find", zh: "听句子，点击对应的表情。", audio: "She is sad.", target: "sad", missWord: "sad" },
      { type: "find", zh: "听句子，点击对应的表情。", audio: "She is angry.", target: "angry", missWord: "angry" },
      { type: "find", zh: "听句子，点击对应的表情。", audio: "He is tired.", target: "tired", missWord: "tired" },
    ],
    speak: [
      { type: "speak", speaker: "禹宝", en: "I'm happy.", zh: "我很高兴。" },
      { type: "speak", speaker: "禹宝", en: "I'm sad.", zh: "我很难过。" },
      { type: "speak", speaker: "禹宝", en: "I'm angry.", zh: "我生气了。" },
      { type: "speak", speaker: "禹宝", en: "I'm tired.", zh: "我累了。" },
      { type: "speak", speaker: "禹宝", en: "I'm hungry.", zh: "我饿了。" },
      { type: "speak", speaker: "禹宝", en: "She is happy.", zh: "她很高兴。" },
      { type: "speak", speaker: "禹宝", en: "She is sad.", zh: "她很难过。" },
      { type: "speak", speaker: "禹宝", en: "She is angry.", zh: "她生气了。" },
      { type: "speak", speaker: "禹宝", en: "She is tired.", zh: "她累了。" },
      { type: "speak", speaker: "禹宝", en: "Happy, happy. Ha ha!", zh: "高兴，高兴。哈哈！" },
      { type: "speak", speaker: "禹宝", en: "Sad, sad. Boohoo!", zh: "难过，难过。呜呜！" },
    ],
    read: [
      { type: "readPick", zh: "看表情选单词。", prop: "happy", answer: "happy", options: ["happy", "sad", "angry"] },
      { type: "readPick", zh: "看表情选单词。", prop: "sad", answer: "sad", options: ["sad", "tired", "hungry"] },
      { type: "readPick", zh: "看表情选单词。", prop: "angry", answer: "angry", options: ["angry", "happy", "sad"] },
      { type: "readPick", zh: "看表情选单词。", prop: "tired", answer: "tired", options: ["tired", "hungry", "happy"] },
      { type: "readPick", zh: "看表情选单词。", prop: "hungry", answer: "hungry", options: ["hungry", "tired", "angry"] },
      { type: "order", zh: "把词卡排成句子。", answer: ["She", "is", "happy."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["She", "is", "sad."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["He", "is", "tired."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["I'm", "hungry."] },
    ],
    write: [
      { type: "trace", letter: "A" },
      { type: "trace", letter: "B" },
      { type: "spell", word: "happy", zh: "高兴的" },
      { type: "spell", word: "sad", zh: "难过的" },
      { type: "type", word: "sad", zh: "难过的" },
      { type: "type", word: "angry", zh: "生气的" },
      { type: "spell", word: "tired", zh: "疲倦的" },
    ],
  },
  clothes: {
    listen: [
      { type: "find", zh: "听一听，点击你听到的衣服。", audio: "coat", target: "coat", missWord: "coat" },
      { type: "find", zh: "听一听，点击你听到的衣服。", audio: "skirt", target: "skirt", missWord: "skirt" },
      { type: "find", zh: "听一听，点击你听到的衣服。", audio: "shirt", target: "shirt", missWord: "shirt" },
      { type: "find", zh: "听一听，点击你听到的衣服。", audio: "hat", target: "hat", missWord: "hat" },
      { type: "find", zh: "听一听，点击你听到的衣服。", audio: "shoes", target: "shoes", missWord: "shoes" },
      { type: "find", zh: "听指令，点击对应的衣服。", audio: "Put on your shoes.", target: "shoes", missWord: "shoes" },
      { type: "find", zh: "听指令，点击对应的衣服。", audio: "Put on your hat.", target: "hat", missWord: "hat" },
      { type: "find", zh: "听指令，点击对应的衣服。", audio: "Put on your coat.", target: "coat", missWord: "coat" },
    ],
    speak: [
      { type: "speak", speaker: "禹宝", en: "Put on your shoes.", zh: "穿上你的鞋。" },
      { type: "speak", speaker: "禹宝", en: "Put on your hat.", zh: "戴上你的帽子。" },
      { type: "speak", speaker: "禹宝", en: "Put on your coat.", zh: "穿上你的外套。" },
      { type: "speak", speaker: "禹宝", en: "Put on your skirt.", zh: "穿上你的裙子。" },
      { type: "speak", speaker: "禹宝", en: "It's a blue shirt.", zh: "这是一件蓝衬衫。" },
    ],
    read: [
      { type: "readPick", zh: "看图选单词。", prop: "shirt", answer: "shirt", options: ["shirt", "skirt", "coat"] },
      { type: "readPick", zh: "看图选单词。", prop: "shoes", answer: "shoes", options: ["shoes", "hat", "coat"] },
      { type: "readPick", zh: "看图选单词。", prop: "hat", answer: "hat", options: ["hat", "coat", "skirt"] },
      { type: "readPick", zh: "看图选单词。", prop: "skirt", answer: "skirt", options: ["skirt", "shirt", "shoes"] },
      { type: "order", zh: "把词卡排成句子。", answer: ["Put", "on", "your", "hat."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["Put", "on", "your", "coat."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["It's", "a", "blue", "shirt."] },
    ],
    write: [
      { type: "trace", letter: "I" },
      { type: "trace", letter: "J" },
      { type: "spell", word: "hat", zh: "帽子" },
      { type: "spell", word: "coat", zh: "外套" },
      { type: "type", word: "coat", zh: "外套" },
      { type: "type", word: "shirt", zh: "衬衫" },
      { type: "type", word: "skirt", zh: "裙子" },
    ],
  },
  holiday: {
    listen: [
      { type: "find", zh: "听一听，点击你听到的物品。", audio: "paper-cut", target: "papercut", missWord: "paper-cut" },
      { type: "find", zh: "听一听，点击你听到的物品。", audio: "jiaozi", target: "jiaozi", missWord: "jiaozi" },
      { type: "find", zh: "听一听，点击你听到的物品。", audio: "kite", target: "kite", missWord: "kite" },
      { type: "find", zh: "听一听，点击你听到的物品。", audio: "lion", target: "lion", missWord: "lion" },
      { type: "find", zh: "听一听，点击你听到的物品。", audio: "Chinese New Year", target: "lantern", missWord: "Chinese New Year" },
    ],
    speak: [
      { type: "speak", speaker: "禹宝", en: "Happy Chinese New Year!", zh: "春节快乐！" },
      { type: "speak", speaker: "禹宝", en: "Let's make paper-cuts!", zh: "我们来做剪纸吧！" },
      { type: "speak", speaker: "禹宝", en: "Let's eat jiaozi!", zh: "我们来吃饺子吧！" },
      { type: "speak", speaker: "禹宝", en: "I like jiaozi.", zh: "我喜欢饺子。" },
      { type: "speak", speaker: "禹宝", en: "Let's fly a kite!", zh: "我们来放风筝吧！" },
    ],
    read: [
      { type: "readPick", zh: "看图选单词。", prop: "papercut", answer: "paper-cut", options: ["paper-cut", "jiaozi", "kite"] },
      { type: "readPick", zh: "看图选单词。", prop: "lion", answer: "lion", options: ["lion", "kite", "jiaozi"] },
      { type: "readPick", zh: "看图选单词。", prop: "kite", answer: "kite", options: ["kite", "lion", "paper-cut"] },
      { type: "order", zh: "把词卡排成句子。", answer: ["Let's", "eat", "jiaozi!"] },
      { type: "order", zh: "把词卡排成句子。", answer: ["Let's", "make", "paper-cuts!"] },
      { type: "order", zh: "把词卡排成句子。", answer: ["I", "like", "jiaozi."] },
    ],
    write: [
      { type: "trace", letter: "K" },
      { type: "trace", letter: "L" },
      { type: "spell", word: "kite", zh: "风筝" },
      { type: "spell", word: "lion", zh: "狮子" },
      { type: "type", word: "lion", zh: "狮子" },
      { type: "type", word: "kite", zh: "风筝" },
    ],
  },
  wrapup: {
    listen: [
      { type: "find", zh: "听一听，点击对应的格子。", audio: "I'm happy.", target: "hat" },
      { type: "find", zh: "听一听，点击对应的格子。", audio: "It's sunny.", target: "sun" },
      { type: "find", zh: "听一听，点击对应的格子。", audio: "I like apples.", target: "apple" },
      { type: "find", zh: "听一听，点击对应的格子。", audio: "She likes milk.", target: "shirt" },
      { type: "find", zh: "听一听，点击对应的格子。", audio: "He is tired.", target: "lion" },
    ],
    speak: [
      { type: "speak", speaker: "禹宝", en: "I'm happy.", zh: "我很开心。" },
      { type: "speak", speaker: "禹宝", en: "It's sunny.", zh: "天气晴朗。" },
      { type: "speak", speaker: "禹宝", en: "I like apples.", zh: "我喜欢苹果。" },
      { type: "speak", speaker: "禹宝", en: "She likes milk.", zh: "她喜欢牛奶。" },
      { type: "speak", speaker: "禹宝", en: "He is tired.", zh: "他累了。" },
      { type: "speak", speaker: "禹宝", en: "She is tired.", zh: "她累了。" },
    ],
    read: [
      { type: "order", zh: "把词卡排成句子。", answer: ["I", "like", "apples."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["It's", "sunny."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["She", "is", "tired."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["I'm", "happy."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["He", "is", "tired."] },
      { type: "order", zh: "把词卡排成句子。", answer: ["She", "likes", "milk."] },
    ],
    write: [
      { type: "spell", word: "hat", zh: "帽子" },
      { type: "spell", word: "lion", zh: "狮子" },
      { type: "type", word: "lion", zh: "狮子" },
      { type: "type", word: "hat", zh: "帽子" },
      { type: "spell", word: "milk", zh: "牛奶" },
    ],
  },
};

function pickSteps(pool, count) {
  return shuffleList(pool).slice(0, Math.min(count, pool.length)).map((step) => {
    const copy = structuredClone(step);
    if (copy.options) copy.options = shuffleList(copy.options);
    return copy;
  });
}

export function createPlayScene(sceneId) {
  const base = getScene(sceneId);
  if (!base) return null;
  const scene = structuredClone(base);
  if (["abc", "feelings", "food", "weather", "clothes", "holiday", "wrapup", "seasons"].includes(sceneId)) return scene;
  const positions = shuffleList(scene.props.map((prop) => ({ x: prop.x, y: prop.y })));
  scene.props = scene.props.map((prop, index) => ({ ...prop, ...positions[index] }));
  const pools = unitPools[sceneId];
  if (pools) {
    scene.quests = scene.quests.map((quest) => {
      const talkSteps = quest.steps.filter((step) => step.type === "talk");
      const pool = pools[quest.skill] || [];
      const count = quest.skill === "write" ? 4 : 3;
      return { ...quest, steps: [...talkSteps, ...pickSteps(pool, count)] };
    });
  } else {
    scene.quests = scene.quests.map((quest) => {
      const talkSteps = quest.steps.filter((step) => step.type === "talk");
      const playSteps = shuffleList(quest.steps.filter((step) => step.type !== "talk")).map((step) => {
        if (step.type === "readPick") {
          return { ...step, options: shuffleList(step.options) };
        }
        return step;
      });
      return { ...quest, steps: [...talkSteps, ...playSteps] };
    });
  }
  return scene;
}
