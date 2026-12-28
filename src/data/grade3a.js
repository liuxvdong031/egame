export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const units = [
  {
    id: "welcome",
    order: 0,
    book: "三年级上册",
    title: "Welcome to school",
    titleZh: "欢迎来到学校",
    place: "校门",
    placeHint: "先学会打招呼、课堂指令和 26 个字母。",
    color: "#3d8bfd",
    icon: "🏫",
    unlockedByDefault: true,
    words: [
      { id: "hello", en: "hello", zh: "你好", emoji: "👋" },
      { id: "hi", en: "hi", zh: "嗨", emoji: "😊" },
      { id: "goodbye", en: "goodbye", zh: "再见", emoji: "🙋" },
      { id: "name", en: "name", zh: "名字", emoji: "📛" },
      { id: "school", en: "school", zh: "学校", emoji: "🏫" },
      { id: "book", en: "book", zh: "书", emoji: "📘" },
      { id: "morning", en: "morning", zh: "早晨", emoji: "🌅" },
      { id: "listen", en: "listen", zh: "听", emoji: "👂" },
      { id: "read", en: "read", zh: "读", emoji: "👀" },
      { id: "write", en: "write", zh: "写", emoji: "✏️" },
    ],
    sentences: [
      { id: "s-hello", en: "Hello!", zh: "你好！" },
      { id: "s-name", en: "What's your name?", zh: "你叫什么名字？" },
      { id: "s-im", en: "I'm Yubao.", zh: "我是禹宝。" },
      { id: "s-morning", en: "Good morning!", zh: "早上好！" },
      { id: "s-bye", en: "Goodbye! Have a nice day!", zh: "再见！祝你愉快！" },
      { id: "s-standup", en: "Stand up!", zh: "起立！" },
      { id: "s-sitdown", en: "Sit down!", zh: "坐下！" },
      { id: "s-open", en: "Open your book!", zh: "打开你的书！" },
      { id: "s-close", en: "Close your book!", zh: "合上你的书！" },
    ],
    listen: [
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "hello" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "school" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "book" },
      {
        kind: "action",
        prompt: "听指令，选出正确的动作。",
        audio: "Stand up!",
        answer: "stand",
        options: [
          { id: "stand", label: "Stand up!", zh: "起立", emoji: "🧍" },
          { id: "sit", label: "Sit down!", zh: "坐下", emoji: "🪑" },
          { id: "open", label: "Open your book!", zh: "打开书", emoji: "📖" },
          { id: "close", label: "Close your book!", zh: "合上书", emoji: "📕" },
        ],
      },
      {
        kind: "action",
        prompt: "听指令，选出正确的动作。",
        audio: "Open your book!",
        answer: "open",
        options: [
          { id: "stand", label: "Stand up!", zh: "起立", emoji: "🧍" },
          { id: "sit", label: "Sit down!", zh: "坐下", emoji: "🪑" },
          { id: "open", label: "Open your book!", zh: "打开书", emoji: "📖" },
          { id: "listen", label: "Listen!", zh: "听", emoji: "👂" },
        ],
      },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的意思。",
        audio: "What's your name?",
        answer: "ask-name",
        options: [
          { id: "ask-name", label: "What's your name?", zh: "询问名字" },
          { id: "say-bye", label: "Goodbye!", zh: "道别" },
          { id: "say-morning", label: "Good morning!", zh: "早上好" },
        ],
      },
    ],
    speak: [
      { text: "hello", zh: "你好" },
      { text: "What's your name?", zh: "你叫什么名字？" },
      { text: "I'm Yubao.", zh: "我是禹宝。" },
      { text: "Good morning!", zh: "早上好！" },
      { text: "Stand up!", zh: "起立！" },
      { text: "Goodbye! Have a nice day!", zh: "再见！祝你愉快！" },
    ],
    read: [
      { kind: "pic-to-word", wordId: "hello" },
      { kind: "word-to-pic", wordId: "book" },
      { kind: "pic-to-word", wordId: "school" },
      { kind: "word-to-pic", wordId: "goodbye" },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "你叫什么名字？",
        answer: ["What's", "your", "name?"],
      },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "早上好！",
        answer: ["Good", "morning!"],
      },
    ],
    write: [
      { kind: "case-match", letter: "A" },
      { kind: "case-match", letter: "B" },
      { kind: "case-match", letter: "G" },
      { kind: "trace", letter: "A" },
      { kind: "trace", letter: "B" },
      { kind: "trace", letter: "C" },
      { kind: "spell", wordId: "hello" },
      { kind: "spell", wordId: "book" },
    ],
  },
  {
    id: "unit1",
    order: 1,
    book: "三年级上册",
    title: "Let's be friends!",
    titleZh: "成为好朋友",
    place: "交友广场",
    placeHint: "学习介绍自己和交朋友。",
    color: "#f08a24",
    icon: "🤝",
    words: [
      { id: "friend", en: "friend", zh: "朋友", emoji: "🧒" },
      { id: "happy", en: "happy", zh: "高兴的", emoji: "😄" },
      { id: "play", en: "play", zh: "玩", emoji: "⚽" },
      { id: "meet", en: "meet", zh: "认识", emoji: "🤗" },
      { id: "help", en: "help", zh: "帮助", emoji: "🫶" },
      { id: "together", en: "together", zh: "一起", emoji: "👫" },
      { id: "nine", en: "nine", zh: "九", emoji: "9️⃣" },
      { id: "twin", en: "twin", zh: "双胞胎之一", emoji: "👯" },
    ],
    sentences: [
      { id: "u1-meet", en: "Nice to meet you.", zh: "见到你很高兴。" },
      { id: "u1-too", en: "Nice to meet you, too.", zh: "见到你我也很高兴。" },
      { id: "u1-friends", en: "Let's be friends!", zh: "我们做朋友吧！" },
      { id: "u1-play", en: "Let's play together!", zh: "我们一起玩吧！" },
      { id: "u1-she", en: "She is my friend.", zh: "她是我的朋友。" },
      { id: "u1-thanks", en: "Here you are. Thank you!", zh: "给你。谢谢！" },
    ],
    listen: [
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "friend" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "happy" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "play" },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的意思。",
        audio: "Nice to meet you.",
        answer: "meet",
        options: [
          { id: "meet", label: "Nice to meet you.", zh: "见到你很高兴" },
          { id: "bye", label: "Goodbye!", zh: "再见" },
          { id: "help", label: "Let's help!", zh: "我们来帮忙" },
        ],
      },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的意思。",
        audio: "Let's be friends!",
        answer: "friends",
        options: [
          { id: "friends", label: "Let's be friends!", zh: "我们做朋友吧" },
          { id: "play", label: "Let's play together!", zh: "我们一起玩吧" },
          { id: "thanks", label: "Thank you!", zh: "谢谢" },
        ],
      },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的意思。",
        audio: "She is my friend.",
        answer: "she",
        options: [
          { id: "she", label: "She is my friend.", zh: "她是我的朋友" },
          { id: "he", label: "He is my friend.", zh: "他是我的朋友" },
          { id: "twin", label: "We're twins.", zh: "我们是双胞胎" },
        ],
      },
    ],
    speak: [
      { text: "friend", zh: "朋友" },
      { text: "Nice to meet you.", zh: "见到你很高兴。" },
      { text: "Nice to meet you, too.", zh: "见到你我也很高兴。" },
      { text: "Let's be friends!", zh: "我们做朋友吧！" },
      { text: "Let's play together!", zh: "我们一起玩吧！" },
      { text: "She is my friend.", zh: "她是我的朋友。" },
    ],
    read: [
      { kind: "pic-to-word", wordId: "friend" },
      { kind: "word-to-pic", wordId: "happy" },
      { kind: "pic-to-word", wordId: "play" },
      { kind: "word-to-pic", wordId: "help" },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "见到你很高兴。",
        answer: ["Nice", "to", "meet", "you."],
      },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "我们做朋友吧！",
        answer: ["Let's", "be", "friends!"],
      },
    ],
    write: [
      { kind: "spell", wordId: "friend" },
      { kind: "spell", wordId: "happy" },
      { kind: "missing", wordId: "play", mask: "p_ay" },
      { kind: "missing", wordId: "help", mask: "h_lp" },
      { kind: "type", wordId: "meet" },
      { kind: "type", wordId: "nine" },
    ],
  },
  {
    id: "unit2",
    order: 2,
    book: "三年级上册",
    title: "My school things",
    titleZh: "我的学习用品",
    place: "文具店",
    placeHint: "认识学习用品，会问这是什么。",
    color: "#2bb673",
    icon: "🎒",
    words: [
      { id: "pen", en: "pen", zh: "钢笔", emoji: "🖊️" },
      { id: "pencil", en: "pencil", zh: "铅笔", emoji: "✏️" },
      { id: "ruler", en: "ruler", zh: "尺子", emoji: "📏" },
      { id: "eraser", en: "eraser", zh: "橡皮", emoji: "🧽" },
      { id: "bag", en: "bag", zh: "包", emoji: "👜" },
      { id: "schoolbag", en: "schoolbag", zh: "书包", emoji: "🎒" },
      { id: "pencilcase", en: "pencil case", zh: "铅笔盒", emoji: "📦" },
      { id: "book2", en: "book", zh: "书", emoji: "📗" },
    ],
    sentences: [
      { id: "u2-this", en: "What's this?", zh: "这是什么？" },
      { id: "u2-pencil", en: "It's a pencil.", zh: "它是一支铅笔。" },
      { id: "u2-eraser", en: "It's an eraser.", zh: "它是一块橡皮。" },
      { id: "u2-bag", en: "It's my schoolbag.", zh: "它是我的书包。" },
      { id: "u2-ispen", en: "Is it a pen? Yes, it is.", zh: "它是钢笔吗？是的。" },
      { id: "u2-care", en: "Take care of your school things.", zh: "爱惜你的学习用品。" },
    ],
    listen: [
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "pencil" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "ruler" },
      { kind: "word", prompt: "听一听，选出你听到的单词。", answerId: "schoolbag" },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的物品。",
        audio: "It's a pencil.",
        answer: "pencil",
        options: [
          { id: "pencil", label: "pencil", zh: "铅笔", emoji: "✏️" },
          { id: "pen", label: "pen", zh: "钢笔", emoji: "🖊️" },
          { id: "ruler", label: "ruler", zh: "尺子", emoji: "📏" },
        ],
      },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的物品。",
        audio: "It's an eraser.",
        answer: "eraser",
        options: [
          { id: "eraser", label: "eraser", zh: "橡皮", emoji: "🧽" },
          { id: "bag", label: "bag", zh: "包", emoji: "👜" },
          { id: "book", label: "book", zh: "书", emoji: "📗" },
        ],
      },
      {
        kind: "sentence",
        prompt: "听句子，选出正确的意思。",
        audio: "What's this?",
        answer: "ask",
        options: [
          { id: "ask", label: "What's this?", zh: "这是什么？" },
          { id: "care", label: "Take care of your school things.", zh: "爱惜学习用品" },
          { id: "yes", label: "Yes, it is.", zh: "是的" },
        ],
      },
    ],
    speak: [
      { text: "pencil", zh: "铅笔" },
      { text: "What's this?", zh: "这是什么？" },
      { text: "It's a pencil.", zh: "它是一支铅笔。" },
      { text: "It's an eraser.", zh: "它是一块橡皮。" },
      { text: "It's my schoolbag.", zh: "它是我的书包。" },
      { text: "Is it a pen? Yes, it is.", zh: "它是钢笔吗？是的。" },
    ],
    read: [
      { kind: "pic-to-word", wordId: "pen" },
      { kind: "word-to-pic", wordId: "ruler" },
      { kind: "pic-to-word", wordId: "eraser" },
      { kind: "word-to-pic", wordId: "schoolbag" },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "这是什么？",
        answer: ["What's", "this?"],
      },
      {
        kind: "order",
        prompt: "把词卡排成正确的句子。",
        zh: "它是一支铅笔。",
        answer: ["It's", "a", "pencil."],
      },
    ],
    write: [
      { kind: "spell", wordId: "pen" },
      { kind: "spell", wordId: "ruler" },
      { kind: "missing", wordId: "pencil", mask: "p_ncil" },
      { kind: "missing", wordId: "eraser", mask: "e_aser" },
      { kind: "type", wordId: "bag" },
      { kind: "type", wordId: "book2" },
    ],
  },
];

export const comingSoon = [
  { id: "unit3", title: "It's a colourful world!", titleZh: "多彩的世界", place: "彩虹画室", icon: "🌈" },
  { id: "unit4", title: "Fun with numbers", titleZh: "数字乐园", place: "数字乐园", icon: "🔢" },
  { id: "unit5", title: "We're family", titleZh: "我们是一家人", place: "家庭小屋", icon: "🏠" },
  { id: "unit6", title: "Home, sweet home", titleZh: "甜蜜的家", place: "甜蜜的家", icon: "🛋️" },
];

export function getUnit(unitId) {
  return units.find((unit) => unit.id === unitId) || null;
}

export function getWord(wordId) {
  for (const unit of units) {
    const word = unit.words.find((item) => item.id === wordId);
    if (word) return { ...word, unitId: unit.id };
  }
  return null;
}

export function getAllWords() {
  return units.flatMap((unit) => unit.words.map((word) => ({ ...word, unitId: unit.id })));
}

export function getPreviousUnit(unitId) {
  const unit = getUnit(unitId);
  if (!unit || unit.order === 0) return null;
  return units.find((item) => item.order === unit.order - 1) || null;
}
