# 英语小镇冒险

面向小学低年级的英语学习网页游戏。孩子扮演 **禹宝**，走进一座可以点一点、走一走的小镇：点击地面移动，点击建筑进入单元，再通过听、说、读、写闯关巩固课本内容。

当前可玩内容对应 **新交际英语 二年级上册** 和 **二年级下册**。发音使用预先生成的 MP3，不依赖访问者电脑上的系统语音。

## 功能

- 标题页进入小镇，可随时切换二年级上 / 下
- 场景探索：点击草地让禹宝走动，点击道具听单词、看中文释义
- 每个单元通常有 6 个活动站，覆盖听、说、读、写
- 本地保存进度、星星、得分和易错词（浏览器 `localStorage`）
- 静态站点，构建后可直接放到任意静态服务器

## 课本内容

### 二年级上册

| 场景 | 主题 |
| --- | --- |
| The ABC song | 26 个字母、字母歌、大小写配对、描红 |
| Feelings | happy / sad / angry / tired / hungry |
| Yummy food! | apple、banana、noodles、bread、rice、milk |
| Weather | sunny、windy、rainy、snowy，以及中国城市天气 |
| Seasons | spring、summer、autumn、winter |
| Clothes | coat、hat、shirt、skirt、shoes |
| Happy holiday! | 春节、剪纸、饺子、贺卡 |
| Wrap up | 全册说话棋与句子复习 |

### 二年级下册

| 场景 | 主题 |
| --- | --- |
| The ABC song | 字母复习 |
| Go around | by bus / car / train / plane |
| Jobs | doctor、nurse、driver、farmer、worker、teacher |
| On the farm | tree、sheep、cow、flower、chicken、grass |
| In class | Chinese、maths、English、art、PE、music |
| Fun time | draw、swim、sing、play football、dance |
| My happy week | Monday 到 Sunday |
| This is Beijing! | 故宫、水立方、兔儿爷等地标 |
| Wrap up | 全册句子与单词复习 |

二下单元的活动站一般为：歌谣跟读、故事阅读、听音圈一圈、闯关游戏、读一读、ABC 拼读。

## 环境要求

- [Node.js](https://nodejs.org/) 18 或更高版本
- npm

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 [http://localhost:5173](http://localhost:5173)。

生产构建与预览：

```bash
npm run build
npm run preview
```

构建结果在 `dist/`。把该目录部署到静态托管即可，例如 GitHub Pages、Nginx 或任意对象存储。

## 项目结构

```text
egame/
├── index.html              # 页面入口
├── package.json
├── vite.config.js
├── public/
│   ├── audio/              # 预生成英语发音 MP3
│   ├── scenes/             # 场景背景
│   └── sprites/            # 角色、建筑、道具
├── src/
│   ├── main.js             # 启动入口
│   ├── engine.js           # 标题、选年级、小镇与场景流程
│   ├── scenes.js           # 二年级上册场景数据
│   ├── g2b/                # 二年级下册场景、单元数据与控制器
│   ├── games/              # 各单元闯关活动
│   ├── speech.js           # 播放预生成音频
│   ├── progress.js         # 本地学习进度
│   └── styles.css
├── scripts/                # 音频生成、图片优化等辅助脚本
└── _originals/             # 未压缩的原始美术资源
```

## 资源脚本

游戏运行只需要仓库里已有的 `public/` 资源。下面脚本用于重新生成或优化素材，日常游玩不必执行。

生成二年级上册发音（需要 Python，以及 `edge-tts`）：

```bash
pip install edge-tts
python scripts/generate-audio.py
```

生成二年级下册发音：

```bash
python scripts/generate-g2b-audio.py
```

图片优化与二下素材处理：

```bash
python scripts/optimize-images.py
python scripts/process-g2b-assets.py
python scripts/make-g2b-props.py
```

## 技术栈

- 原生 JavaScript（ES Module）
- [Vite](https://vitejs.dev/) 开发与打包
- HTML / CSS
- 预生成 MP3 发音

## 说明

- 学习进度只保存在当前浏览器，清除站点数据后会重置。
- 首次点击页面后才会解锁音频播放，这是浏览器的自动播放限制。
- 本项目是配合课本使用的互动练习，页面文案与活动设计参考对应年级教材单元。
