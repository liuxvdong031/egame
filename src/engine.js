import { buildingSVG, girlSVG, npcSVG, propSVG } from "./art.js";
import { celebrate, discourage } from "./feedback.js";
import { ABC_STATIONS, createAbcController } from "./games/abc.js";
import { createClothesController, CLOTHES_STATIONS } from "./games/clothes.js";
import { createFeelingsController, STATIONS as FEELINGS_STATIONS } from "./games/feelings.js";
import { createFoodController, FOOD_STATIONS } from "./games/food.js";
import { createHolidayController, HOLIDAY_STATIONS } from "./games/holiday.js";
import { createSeasonsController, SEASONS_STATIONS } from "./games/seasons.js";
import { createWeatherController, WEATHER_STATIONS } from "./games/weather.js";
import { createWrapupController, WRAPUP_STATIONS } from "./games/wrapup.js";
import { createPlayScene, getScene, scenes, townBuildings } from "./scenes.js";
import { G2B_ENHANCED, createG2bPlayScene, g2bScenes, g2bTownBuildings, getG2bScene } from "./g2b/scenes.js";
import {
  addScore,
  clearWeakWord,
  getScore,
  markWeakWord,
  saveSkillResult,
} from "./progress.js";
import { speak, stopSpeaking } from "./speech.js";
import { shuffle } from "./utils.js";

const app = document.querySelector("#app");

const GRADE_KEY = "english-town-grade";

function loadGrade() {
  try {
    return localStorage.getItem(GRADE_KEY) === "g2b" ? "g2b" : "g2a";
  } catch {
    return "g2a";
  }
}

const state = {
  mode: "title",
  grade: loadGrade(),
  sceneId: null,
  girl: { x: 18, y: 68, pose: "idle", facing: 1 },
  questIndex: 0,
  stepIndex: 0,
  busy: false,
  toast: "",
  overlay: null,
  completedQuests: {},
  playScene: null,
  sessionScore: 0,
  activeCtrl: null,
};

const ENHANCED_SCENES = {
  abc: {
    subtitle: "The ABC song · 字母乐园（点击上方任意活动闯关）",
    hint: "点一点字母听发音，或点击上方 6 个活动开始闯关！",
    firstStation: ABC_STATIONS[0],
    ctaLabel: "开始 ABC 闯关",
    create: createAbcController,
  },
  feelings: {
    subtitle: "Unit 1 · 心情剧场（点击上方任意活动闯关）",
    hint: "点一点舞台上的表情听发音，或点击上方 6 个活动开始闯关！",
    firstStation: FEELINGS_STATIONS[0],
    ctaLabel: "开始 Unit 1 闯关",
    create: createFeelingsController,
  },
  food: {
    subtitle: "Unit 2 · 野餐草地（点击上方任意活动闯关）",
    hint: "点一点食物听发音，或点击上方 6 个活动开始闯关！",
    firstStation: FOOD_STATIONS[0],
    ctaLabel: "开始 Unit 2 闯关",
    create: createFoodController,
  },
  weather: {
    subtitle: "Unit 3 · 天气公园（点击上方任意活动闯关）",
    hint: "点一点天气图标听发音，或点击上方 6 个活动开始闯关！",
    firstStation: WEATHER_STATIONS[0],
    ctaLabel: "开始 Unit 3 闯关",
    create: createWeatherController,
  },
  seasons: {
    subtitle: "Unit 4 · 四季公园（点击上方任意活动闯关）",
    hint: "点一点四季图标听发音，或点击上方 6 个活动开始闯关！",
    firstStation: SEASONS_STATIONS[0],
    ctaLabel: "开始 Unit 4 闯关",
    create: createSeasonsController,
  },
  clothes: {
    subtitle: "Unit 5 · 衣物阳台（点击上方任意活动闯关）",
    hint: "点一点衣服听发音，或点击上方 6 个活动开始闯关！",
    firstStation: CLOTHES_STATIONS[0],
    ctaLabel: "开始 Unit 5 闯关",
    create: createClothesController,
  },
  holiday: {
    subtitle: "Unit 6 · 春节小屋（点击上方任意活动闯关）",
    hint: "点一点新年物品听发音，或点击上方 6 个活动开始闯关！",
    firstStation: HOLIDAY_STATIONS[0],
    ctaLabel: "开始 Unit 6 闯关",
    create: createHolidayController,
  },
  wrapup: {
    subtitle: "Wrap up · 全册说话棋（点击上方任意活动闯关）",
    hint: "沿着草地棋盘走一走，或点击上方 4 个活动开始总复习！",
    firstStation: WRAPUP_STATIONS[0],
    ctaLabel: "开始总复习闯关",
    create: createWrapupController,
  },
};

function isG2b() {
  return state.grade === "g2b";
}

function setGrade(grade) {
  state.grade = grade === "g2b" ? "g2b" : "g2a";
  try {
    localStorage.setItem(GRADE_KEY, state.grade);
  } catch {
    /* 忽略隐私模式下的存储异常 */
  }
}

function activeBuildings() {
  return isG2b() ? g2bTownBuildings : townBuildings;
}

function activeScene(sceneId) {
  if (!isG2b()) return getScene(sceneId);
  // 二下复用二上的 The ABC song 场景
  return sceneId === "abc" ? getScene(sceneId) : getG2bScene(sceneId);
}

function enhancedConfig(sceneId) {
  if (isG2b()) {
    if (sceneId === "abc") return ENHANCED_SCENES.abc;
    return G2B_ENHANCED[sceneId] || null;
  }
  return ENHANCED_SCENES[sceneId] || null;
}

function disposeActiveCtrl() {
  state.activeCtrl?.dispose();
  state.activeCtrl = null;
}

function isEnhanced(sceneId) {
  return Boolean(enhancedConfig(sceneId));
}

function currentScene() {
  return state.playScene || activeScene(state.sceneId);
}

function scoreBadge() {
  return `<span class="score-badge" data-score>积分 ${getScore()}</span>`;
}

function refreshScore() {
  const node = app.querySelector("[data-score]");
  if (node) node.textContent = `积分 ${getScore()}`;
}

function reward(points = 10) {
  addScore(points);
  refreshScore();
  celebrate(points);
}

function miss() {
  discourage();
}

function currentQuest() {
  return currentScene()?.quests[state.questIndex] || null;
}

function currentStep() {
  return currentQuest()?.steps[state.stepIndex] || null;
}

function sceneUnlocked(sceneId) {
  const building = activeBuildings().find((item) => item.sceneId === sceneId);
  return Boolean(building?.playable && activeScene(sceneId));
}

function setToast(text) {
  state.toast = text;
  const node = app.querySelector("[data-toast]");
  if (node) node.textContent = text;
}

function girlEl() {
  return app.querySelector("[data-girl]");
}

function placeGirl() {
  const girl = girlEl();
  if (!girl) return;
  girl.style.left = `${state.girl.x}%`;
  girl.style.top = `${state.girl.y}%`;
  girl.style.transform = `translate(-50%, -90%) scaleX(${state.girl.facing})`;
  girl.dataset.pose = state.girl.pose;
  girl.innerHTML = girlSVG(state.girl.pose);
}

function walkTo(x, y) {
  return new Promise((resolve) => {
    const girl = girlEl();
    if (!girl) {
      resolve();
      return;
    }
    state.girl.facing = x >= state.girl.x ? 1 : -1;
    state.girl.pose = "walk";
    placeGirl();
    girl.classList.add("is-walking");
    const startX = state.girl.x;
    const startY = state.girl.y;
    const dist = Math.hypot(x - startX, y - startY);
    const duration = Math.max(280, dist * 18);
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      state.girl.x = startX + (x - startX) * t;
      state.girl.y = startY + (y - startY) * t;
      placeGirl();
      if (t < 1) requestAnimationFrame(tick);
      else {
        state.girl.pose = "idle";
        girl.classList.remove("is-walking");
        placeGirl();
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });
}

function renderTitle() {
  stopSpeaking();
  app.innerHTML = `
    <div class="title-screen" style="background-image:url('/scenes/bg-title.webp')">
      <div class="title-girl">${girlSVG("idle")}</div>
      <h1>英语小镇冒险</h1>
      <p>和禹宝一起走进小镇。点击地面走动，点击人物和道具来互动。</p>
      <button class="game-btn primary" data-start type="button">开始冒险</button>
    </div>
  `;
  app.querySelector("[data-start]").addEventListener("click", () => {
    state.mode = "grade";
    render();
  });
}

function renderGradeSelect() {
  stopSpeaking();
  app.innerHTML = `
    <div class="title-screen grade-screen" style="background-image:url('/scenes/bg-title.webp')">
      <h1>选择年级</h1>
      <p>请选择要学习的课本，和禹宝一起出发吧！</p>
      <div class="grade-cards">
        <button class="grade-card grade-2a" data-grade="g2a" type="button">
          <span class="grade-card-emoji">🌻</span>
          <strong>二年级 上</strong>
          <small>新交际英语 二年级上册<br/>Feelings · Food · Weather · Seasons · Clothes · Holiday</small>
          <span class="grade-card-cta">进入二上小镇 →</span>
        </button>
        <button class="grade-card grade-2b" data-grade="g2b" type="button">
          <span class="grade-card-emoji">🚌</span>
          <strong>二年级 下</strong>
          <small>新交际英语 二年级下册<br/>Go around · Jobs · On the farm · In class · Fun time · My happy week · This is Beijing!</small>
          <span class="grade-card-cta">进入二下小镇 →</span>
        </button>
      </div>
      <button class="game-btn" data-back-title type="button">← 返回标题</button>
    </div>
  `;
  app.querySelectorAll("[data-grade]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setGrade(btn.dataset.grade);
      state.mode = "town";
      render();
    });
  });
  app.querySelector("[data-back-title]").addEventListener("click", () => {
    state.mode = "title";
    render();
  });
}

function renderTown() {
  stopSpeaking();
  const buildings = activeBuildings();
  app.innerHTML = `
    <div class="world town-world grade-${state.grade}">
      <div class="hud">
        <strong>英语小镇</strong>
        <span>新交际英语${isG2b() ? "二下" : "二上"} · 点击单元进入闯关</span>
        ${scoreBadge()}
        <button class="game-btn" data-change-grade type="button">切换年级</button>
        <button class="game-btn" data-home type="button">标题</button>
      </div>
      <div class="stage" data-stage style="background-image:url('/scenes/bg-town.webp')">
        ${buildings
          .map((building) => {
            const open = sceneUnlocked(building.sceneId);
            return `
              <button class="building ${open ? "" : "is-locked"}" data-building="${building.sceneId}"
                style="left:${building.x}%; top:${building.y}%" type="button" ${open ? "" : "disabled"}>
                ${buildingSVG(building.sceneId)}
                <span class="building-name">${building.name}</span>
                <span class="building-lock">${open ? "点击进入" : building.lockedHint}</span>
              </button>
            `;
          })
          .join("")}
        <div class="actor girl" data-girl></div>
        <div class="hint-bar">点击草地，禹宝会走过去。走到门口再点击建筑。</div>
      </div>
    </div>
  `;
  state.girl = { x: 22, y: 84, pose: "idle", facing: 1 };
  placeGirl();
  bindStageWalk();
  app.querySelector("[data-change-grade]").addEventListener("click", () => {
    state.mode = "grade";
    render();
  });
  app.querySelector("[data-home]").addEventListener("click", () => {
    state.mode = "title";
    render();
  });
  app.querySelectorAll("[data-building]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.stopPropagation();
      if (button.disabled) return;
      const x = Number.parseFloat(button.style.left);
      const y = Number.parseFloat(button.style.top) + 16;
      await walkTo(x, y);
      enterScene(button.dataset.building);
    });
  });
}

function enterScene(sceneId) {
  disposeActiveCtrl();
  const scene = isG2b() && sceneId !== "abc" ? createG2bPlayScene(sceneId) : createPlayScene(sceneId);
  state.mode = "scene";
  state.sceneId = sceneId;
  state.playScene = scene;
  state.questIndex = 0;
  state.stepIndex = 0;
  state.overlay = null;
  state.sessionScore = 0;
  state.busy = false;
  state.toast = "";
  state.girl = { ...scene.girlStart, pose: "idle", facing: 1 };
  state.completedQuests[sceneId] = state.completedQuests[sceneId] || {};
  render();
  if (isEnhanced(sceneId)) {
    mountEnhanced(sceneId);
  } else {
    startQuest();
  }
}

function mountEnhanced(sceneId) {
  const cfg = enhancedConfig(sceneId);
  const stageRoot = app.querySelector(`.scene-${sceneId}`);
  if (!cfg || !stageRoot) return;
  state.activeCtrl = cfg.create(stageRoot, {
    onScoreChange: () => refreshScore(),
    onBackToTown: () => {
      disposeActiveCtrl();
      stopSpeaking();
      state.mode = "town";
      render();
    },
  });
}

function renderScene() {
  const scene = currentScene();
  const cfg = enhancedConfig(scene.id);
  const quest = currentQuest();
  const hudSubtitle = cfg ? cfg.subtitle : quest ? quest.title : "自由看看";
  app.innerHTML = `
    <div class="world scene-world scene-${scene.id} ${cfg ? "is-enhanced" : ""} sky-${scene.sky || "day"}">
      <div class="hud">
        <strong>${scene.name}</strong>
        <span>${hudSubtitle}</span>
        ${scoreBadge()}
        <button class="game-btn" data-town type="button">回到小镇</button>
      </div>
      <div class="stage" data-stage style="background-image:url('${scene.bg}')">
        ${cfg ? `<div class="f-station-bar" data-station-bar></div>` : ""}
        ${scene.props.map(renderProp).join("")}
        ${scene.npcs.map(renderNpc).join("")}
        ${cfg ? "" : renderActionPads()}
        <div class="actor girl" data-girl></div>
        ${
          cfg
            ? `<div class="f-stage-cta">
                 <button class="game-btn primary" data-start-unit type="button">▶ ${cfg.ctaLabel}（${cfg.firstStation.icon} ${cfg.firstStation.label}）</button>
               </div>`
            : ""
        }
        <div class="hint-bar" data-toast>${state.toast || (cfg ? cfg.hint : scene.hint)}</div>
        <div class="dialogue" data-dialogue hidden></div>
        <div class="overlay" data-overlay hidden></div>
      </div>
    </div>
  `;
  placeGirl();
  bindStageWalk();
  bindSceneClicks();
  app.querySelector("[data-town]").addEventListener("click", () => {
    disposeActiveCtrl();
    stopSpeaking();
    state.mode = "town";
    render();
  });
  if (cfg) {
    app.querySelector("[data-start-unit]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      state.activeCtrl?.openStation(cfg.firstStation.id);
    });
  }
}

function renderProp(prop) {
  const step = currentStep();
  const hideLabel = !isEnhanced(state.sceneId) && step?.type === "find";
  return `
    <button class="prop ${prop.hotspot ? "hotspot" : ""} ${hideLabel ? "is-quiz-hidden" : ""}" data-prop="${prop.id}" aria-label="${hideLabel ? "mystery item" : prop.label}" style="left:${prop.x}%; top:${prop.y}%" type="button">
      ${prop.hotspot ? "" : propSVG(prop.kind)}
      <span>${hideLabel ? "?" : prop.label}</span>
    </button>
  `;
}

function renderNpc(npc) {
  return `
    <button class="actor npc" data-npc="${npc.id}" style="left:${npc.x}%; top:${npc.y}%" type="button">
      ${npcSVG(npc.kind)}
      <span>${npc.name}</span>
    </button>
  `;
}

function renderActionPads() {
  const step = currentStep();
  if (!step?.choices) return "";
  return `
    <div class="action-pads">
      <button class="game-btn" data-act="act-stand" type="button">Stand up 起立</button>
      <button class="game-btn" data-act="act-sit" type="button">Sit down 坐下</button>
      <button class="game-btn" data-act="act-open" type="button">Open book 打开书</button>
    </div>
  `;
}

function bindStageWalk() {
  const stage = app.querySelector("[data-stage]");
  stage?.addEventListener("click", async (event) => {
    if (state.busy || event.target.closest("button, .dialogue, .overlay")) return;
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    await walkTo(clamp(x, 8, 92), clamp(y, 42, 88));
  });
}

function bindSceneClicks() {
  app.querySelectorAll("[data-prop]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onTarget(button.dataset.prop, button);
    });
    button.addEventListener("pointerdown", (event) => startDrag(event, button));
  });
  app.querySelectorAll("[data-npc]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onTarget(button.dataset.npc, button);
    });
  });
  app.querySelectorAll("[data-act]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onTarget(button.dataset.act, button);
    });
  });
}

async function onTarget(targetId, node) {
  if (state.busy) return;
  const x = Number.parseFloat(node.style?.left || state.girl.x);
  const y = Number.parseFloat(node.style?.top || state.girl.y) + 18;
  state.busy = true;
  await walkTo(clamp(x, 10, 90), clamp(y, 72, 86));
  state.busy = false;

  if (isEnhanced(state.sceneId)) {
    if (state.sceneId === "feelings") state.activeCtrl?.onStageFeelingClick(targetId, node);
    else state.activeCtrl?.onStagePropClick?.(targetId, node);
    return;
  }

  const step = currentStep();
  if (!step) {
    inspectTarget(targetId);
    return;
  }

  if (step.type === "find") {
    handleFind(step, targetId, node);
    return;
  }
  if (step.type === "talk" || step.type === "speak") {
    showDialogueForStep(step);
    return;
  }
  inspectTarget(targetId);
}

function inspectTarget(targetId) {
  const scene = currentScene();
  const prop = scene.props.find((item) => item.id === targetId);
  const npc = scene.npcs.find((item) => item.id === targetId);
  if (prop) {
    speak(prop.label);
    setToast(`这是 ${prop.label}。`);
  } else if (npc) {
    speak(`Hello, I'm ${npc.name}.`);
    setToast(`${npc.name}：Hello!`);
  } else if (targetId === "act-stand") {
    state.girl.pose = "idle";
    placeGirl();
    setToast("Stand up!");
  } else if (targetId === "act-sit") {
    state.girl.pose = "sit";
    placeGirl();
    setToast("Sit down!");
  }
}

function handleFind(step, targetId, node) {
  if (state.busy) return;
  if (targetId === step.target) {
    state.busy = true;
    node?.classList.add("is-right");
    const labelSpan = node?.querySelector("span");
    const propObj = currentScene().props.find((item) => item.id === targetId);
    if (labelSpan && propObj) labelSpan.textContent = propObj.label;
    if (step.missWord) clearWeakWord(step.missWord);
    if (step.target === "act-stand") {
      state.girl.pose = "idle";
      placeGirl();
    }
    if (step.target === "act-sit") {
      state.girl.pose = "sit";
      placeGirl();
    }
    reward(10);
    speak("Great!");
    setToast("找对了！+10");
    window.setTimeout(() => {
      state.busy = false;
      nextStep();
    }, 800);
  } else {
    node?.classList.add("is-wrong");
    if (step.missWord) markWeakWord(step.missWord);
    miss();
    speak(step.audio);
    setToast("再听一次，找找看。");
    window.setTimeout(() => node?.classList.remove("is-wrong"), 600);
  }
}

function startQuest() {
  const quest = currentQuest();
  if (!quest) {
    setToast("这个地方的任务完成啦！可以回小镇，或继续点一点看看。");
    return;
  }
  state.stepIndex = 0;
  runStep();
}

function runStep() {
  const step = currentStep();
  if (!step) {
    finishQuest();
    return;
  }
  hideOverlay();
  if (step.type === "talk" || step.type === "speak") {
    showDialogueForStep(step);
    if (step.audio) speak(step.audio);
    else if (step.en) speak(step.en);
    return;
  }
  if (step.type === "find") {
    setToast(step.zh);
    speak(step.audio);
    renderScene();
    return;
  }
  if (step.type === "readPick") {
    setToast(step.zh);
    showReadPick(step);
    return;
  }
  if (step.type === "order") {
    showOrder(step);
    return;
  }
  if (step.type === "trace") {
    showTrace(step);
    return;
  }
  if (step.type === "spell") {
    showSpell(step);
    return;
  }
  if (step.type === "type") {
    showType(step);
    return;
  }
  if (step.type === "drag") {
    setToast(step.zh);
  }
}

function showDialogueForStep(step) {
  const box = app.querySelector("[data-dialogue]");
  if (!box) return;
  const isSpeak = step.type === "speak";
  const showEnglish = Boolean(step.en);
  const mainText = showEnglish ? step.en : step.zh;
  const subText = showEnglish ? step.zh : "点击继续，或先去场景里走走。";
  box.hidden = false;
  box.innerHTML = `
    <div class="dialogue-card">
      <div class="dialogue-face">${isSpeak || !currentScene().npcs[0] ? girlSVG("idle") : npcSVG(currentScene().npcs[0].kind)}</div>
      <div class="dialogue-body">
        <span class="dialogue-name">${step.speaker}</span>
        <p class="${String(mainText).includes("\n") ? "chant-text" : ""}">${String(mainText).replace(/\n/g, "<br>")}</p>
        <small>${subText}</small>
        <div class="dialogue-actions">
          <button class="game-btn" data-replay type="button">听一听</button>
          <button class="game-btn primary" data-next type="button">${isSpeak ? "我读完了" : "继续"}</button>
        </div>
      </div>
    </div>
  `;
  box.querySelector("[data-replay]").addEventListener("click", () => speak(step.audio || step.en));
  box.querySelector("[data-next]").addEventListener("click", () => {
    if (state.busy) return;
    if (isSpeak) {
      state.busy = true;
      reward(8);
      setToast("说得真好！+8");
      window.setTimeout(() => {
        state.busy = false;
        nextStep();
      }, 500);
      return;
    }
    nextStep();
  });
}

function showReadPick(step) {
  const overlay = openOverlay(`
    <h3>${step.zh}</h3>
    <div class="overlay-prop">${propSVG(currentScene().props.find((p) => p.id === step.prop)?.kind || "book")}</div>
    <div class="overlay-choices">
      ${step.options.map((option) => `<button class="game-btn" data-opt="${option}" type="button">${option}</button>`).join("")}
    </div>
  `);
  overlay.querySelectorAll("[data-opt]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.opt === step.answer) {
        button.classList.add("is-right");
        reward(10);
        speak(step.answer);
        window.setTimeout(nextStep, 700);
      } else {
        markWeakWord(step.answer);
        button.classList.add("is-wrong");
        miss();
        speak(step.answer);
      }
    });
  });
}

function showOrder(step) {
  const tiles = shuffle(step.answer.map((text, index) => ({ id: index, text, used: false })));
  const picked = [];
  const overlay = openOverlay(`
    <h3>${step.zh}</h3>
    <div class="order-line" data-line></div>
    <div class="overlay-choices" data-tiles></div>
    <div class="overlay-actions">
      <button class="game-btn" data-undo type="button">⌫ 撤销</button>
      <button class="game-btn" data-say type="button">🔊 听句子</button>
      <button class="game-btn primary" data-check type="button">排好了</button>
    </div>
  `);
  const drawTiles = () => {
    overlay.querySelector("[data-line]").textContent = picked.map((p) => p.text).join(" ");
    const box = overlay.querySelector("[data-tiles]");
    box.innerHTML = tiles
      .map(
        (tile) =>
          `<button class="game-btn" data-tile="${tile.id}" type="button" ${tile.used ? "disabled" : ""}>${tile.text}</button>`,
      )
      .join("");
    box.querySelectorAll("[data-tile]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = tiles.find((t) => t.id === Number(button.dataset.tile));
        if (!item || item.used) return;
        item.used = true;
        picked.push(item);
        drawTiles();
      });
    });
  };
  drawTiles();
  overlay.querySelector("[data-undo]").addEventListener("click", () => {
    const last = picked.pop();
    if (last) last.used = false;
    drawTiles();
  });
  overlay.querySelector("[data-say]").addEventListener("click", () => speak(step.answer.join(" ")));
  overlay.querySelector("[data-check]").addEventListener("click", () => {
    if (picked.map((p) => p.text).join(" ") === step.answer.join(" ")) {
      reward(12);
      speak(step.answer.join(" "));
      window.setTimeout(nextStep, 700);
    } else {
      miss();
      setToast("顺序还不对，再排一次。");
      picked.forEach((p) => { p.used = false; });
      picked.length = 0;
      drawTiles();
    }
  });
}

function showTrace(step) {
  const overlay = openOverlay(`
    <h3>在黑板上描出字母 ${step.letter}</h3>
    <div class="trace-box">
      <div class="trace-letter">${step.letter}</div>
      <canvas width="240" height="240" data-canvas></canvas>
    </div>
    <div class="overlay-actions">
      <button class="game-btn" data-clear type="button">🧽 重写</button>
      <button class="game-btn" data-say type="button">🔊 听发音</button>
      <button class="game-btn primary" data-done type="button">我写好了</button>
    </div>
  `);
  const canvas = overlay.querySelector("[data-canvas]");
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "#fff4c2";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  let drawing = false;
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener("pointerdown", (event) => {
    drawing = true;
    canvas.setPointerCapture?.(event.pointerId);
    const { x, y } = point(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    const { x, y } = point(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  });
  canvas.addEventListener("pointerup", () => {
    drawing = false;
  });
  canvas.addEventListener("pointercancel", () => {
    drawing = false;
  });
  overlay.querySelector("[data-clear]").addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
  overlay.querySelector("[data-say]").addEventListener("click", () => speak(step.letter));
  overlay.querySelector("[data-done]").addEventListener("click", () => {
    reward(8);
    window.setTimeout(nextStep, 500);
  });
  speak(step.letter);
}

function showSpell(step) {
  const letters = shuffle(step.word.split("").map((letter, index) => ({ id: index, letter, used: false })));
  const built = [];
  const overlay = openOverlay(`
    <h3>拼出单词：${step.zh}</h3>
    <div class="order-line" data-line></div>
    <div class="overlay-choices" data-tiles></div>
    <div class="overlay-actions">
      <button class="game-btn" data-undo type="button">⌫ 退格</button>
      <button class="game-btn" data-say type="button">🔊 听发音</button>
      <button class="game-btn primary" data-check type="button">拼好了</button>
    </div>
  `);
  const drawTiles = () => {
    overlay.querySelector("[data-line]").textContent = built.map((b) => b.letter).join("");
    const box = overlay.querySelector("[data-tiles]");
    box.innerHTML = letters
      .map(
        (item) =>
          `<button class="game-btn" data-letter-id="${item.id}" type="button" ${item.used ? "disabled" : ""}>${item.letter}</button>`,
      )
      .join("");
    box.querySelectorAll("[data-letter-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = letters.find((l) => l.id === Number(button.dataset.letterId));
        if (!item || item.used) return;
        item.used = true;
        built.push(item);
        drawTiles();
      });
    });
  };
  drawTiles();
  overlay.querySelector("[data-undo]").addEventListener("click", () => {
    const last = built.pop();
    if (last) last.used = false;
    drawTiles();
  });
  overlay.querySelector("[data-say]").addEventListener("click", () => speak(step.word));
  overlay.querySelector("[data-check]").addEventListener("click", () => {
    if (built.map((b) => b.letter).join("") === step.word) {
      reward(12);
      speak(step.word);
      window.setTimeout(nextStep, 700);
    } else {
      markWeakWord(step.word);
      miss();
      setToast("再拼一次。");
      built.forEach((b) => { b.used = false; });
      built.length = 0;
      drawTiles();
    }
  });
  speak(step.word);
}

function showType(step) {
  const overlay = openOverlay(`
    <h3>用键盘写出：${step.zh}</h3>
    <input class="type-box" data-input maxlength="20" />
    <button class="game-btn primary" data-check type="button">写好了</button>
  `);
  const input = overlay.querySelector("[data-input]");
  input.focus();
  overlay.querySelector("[data-check]").addEventListener("click", () => {
    if (input.value.trim().toLowerCase() === step.word) {
      reward(12);
      speak(step.word);
      window.setTimeout(nextStep, 700);
    } else {
      markWeakWord(step.word);
      miss();
      setToast(`再试一次，单词是 ${step.word} 的意思：${step.zh}`);
    }
  });
  speak(step.word);
}

function startDrag(event, button) {
  const step = currentStep();
  if (step?.type !== "drag" || button.dataset.prop !== step.from) return;
  event.preventDefault();
  const stage = app.querySelector("[data-stage]");
  const move = (ev) => {
    const rect = stage.getBoundingClientRect();
    button.style.left = `${((ev.clientX - rect.left) / rect.width) * 100}%`;
    button.style.top = `${((ev.clientY - rect.top) / rect.height) * 100}%`;
  };
  const up = (ev) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-prop]");
    if (target?.dataset.prop === step.to) {
      reward(10);
      speak("Great!");
      setToast("装进铅笔盒啦！");
      nextStep();
    } else {
      miss();
      setToast("再拖到铅笔盒上。");
    }
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function openOverlay(html) {
  const overlay = app.querySelector("[data-overlay]");
  overlay.hidden = false;
  overlay.innerHTML = `<div class="overlay-card">${html}</div>`;
  return overlay;
}

function hideOverlay() {
  const overlay = app.querySelector("[data-overlay]");
  const dialogue = app.querySelector("[data-dialogue]");
  if (overlay) overlay.hidden = true;
  if (dialogue) dialogue.hidden = true;
}

function nextStep() {
  stopSpeaking();
  state.stepIndex += 1;
  if (state.stepIndex >= (currentQuest()?.steps.length || 0)) finishQuest();
  else {
    renderScene();
    runStep();
  }
}

function finishQuest() {
  const scene = currentScene();
  const quest = currentQuest();
  if (quest) {
    saveSkillResult(scene.unitId, quest.skill, 3);
    state.completedQuests[scene.id][quest.id] = true;
  }
  state.questIndex += 1;
  state.stepIndex = 0;
  if (state.questIndex >= scene.quests.length) {
    renderScene();
    setToast("这里的听说读写都完成啦！回小镇去下一个地方吧。");
    const box = app.querySelector("[data-dialogue]");
    box.hidden = false;
    box.innerHTML = `
      <div class="dialogue-card">
        <div class="dialogue-face">${girlSVG("idle")}</div>
        <div class="dialogue-body">
          <span class="dialogue-name">禹宝</span>
          <p>I can do it! 这里完成啦。</p>
          <div class="dialogue-actions">
            <button class="game-btn primary" data-town type="button">回到小镇</button>
          </div>
        </div>
      </div>
    `;
    box.querySelector("[data-town]").addEventListener("click", () => {
      state.mode = "town";
      render();
    });
    speak("Great! Let's go!");
    return;
  }
  renderScene();
  startQuest();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function render() {
  if (state.mode === "title") renderTitle();
  else if (state.mode === "grade") renderGradeSelect();
  else if (state.mode === "town") renderTown();
  else renderScene();
}

export function boot() {
  render();
}

export { scenes };
