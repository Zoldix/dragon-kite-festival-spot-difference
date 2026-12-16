// Game state: scene progress, timer, combo, hints, stars, feats, upgrades.
// Pure logic — rendering lives in draw-scene.js and ui-screens.js.

import { SCENES, FEATS, UPGRADES, DIFFS_PER_SCENE } from "./data-scenes.js";
import { buildSceneElements } from "./draw-scene.js";

const SAVE_KEY = "dragon-kite-festival-v1";

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* offline file play may block storage */ }
  return { stars: {}, feats: [], upgrades: [], bestScore: 0 };
}

export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

export class Game {
  constructor() {
    this.save = loadSave();
    this.screen = "play"; // play | menu | feats | win | lose
    this.sceneIndex = 0;
    this.startScene(0);
  }

  hasUpgrade(id) { return this.save.upgrades.includes(id); }
  totalStars() { return Object.values(this.save.stars).reduce((a, b) => a + b, 0); }
  spentStars() {
    return UPGRADES.filter((u) => this.hasUpgrade(u.id)).reduce((a, u) => a + u.cost, 0);
  }
  freeStars() { return this.totalStars() - this.spentStars(); }
  clearedCount() { return Object.keys(this.save.stars).length; }

  startScene(index) {
    this.sceneIndex = index;
    this.scene = SCENES[index];
    this.elements = buildSceneElements(this.scene, index);
    this.found = new Set();
    this.combo = 0;
    this.bestCombo = 0;
    this.misses = 0;
    this.score = 0;
    this.hints = 3 + (this.hasUpgrade("extra-hint") ? 1 : 0);
    this.hintsUsed = 0;
    this.hintId = -1;
    this.hintUntil = 0;
    this.shieldUsed = false;
    this.timeLeft = this.scene.minutes * 60 + (this.hasUpgrade("time-plus") ? 45 : 0);
    this.lastMiss = null; // {x, y, panel, at}
    this.bursts = [];     // confetti bursts {x, y, panel, at, color}
    this.screen = "play";
    this.earnedStars = 0;
  }

  remaining() { return DIFFS_PER_SCENE - this.found.size; }
  clickRadius() { return this.hasUpgrade("wide-ring") ? 62 : 46; }

  // A click at panel-local (x, y). Returns "found" | "miss" | "already".
  clickAt(x, y, panel, nowMs) {
    if (this.screen !== "play") return "miss";
    let best = null, bestDist = Infinity;
    for (const el of this.elements) {
      if (!el.diff) continue;
      const d = Math.hypot(el.x - x, el.y - y);
      if (d < bestDist) { bestDist = d; best = el; }
    }
    if (best && bestDist <= Math.max(this.clickRadius(), best.s * 1.05)) {
      if (this.found.has(best.diff.id)) return "already";
      this.found.add(best.diff.id);
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const gain = Math.round((100 + this.combo * 25) * (this.hasUpgrade("score-boost") ? 1.5 : 1));
      this.score += gain;
      this.bursts.push({ x: best.x, y: best.y, panel, at: nowMs, gain });
      if (this.hintId === best.diff.id) this.hintId = -1;
      this.checkFeats();
      if (this.remaining() === 0) this.winScene();
      return "found";
    }
    this.misses += 1;
    this.lastMiss = { x, y, panel, at: nowMs };
    if (this.hasUpgrade("combo-shield") && !this.shieldUsed) {
      this.shieldUsed = true;
    } else {
      this.combo = 0;
    }
    this.timeLeft = Math.max(0, this.timeLeft - (this.hasUpgrade("gentle-miss") ? 2 : 5));
    if (this.timeLeft <= 0) this.screen = "lose";
    return "miss";
  }

  useHint(nowMs) {
    if (this.screen !== "play" || this.hints <= 0) return false;
    const left = this.elements.filter((e) => e.diff && !this.found.has(e.diff.id));
    if (!left.length) return false;
    this.hints -= 1;
    this.hintsUsed += 1;
    this.hintId = left[Math.floor(Math.random() * left.length)].diff.id;
    this.hintUntil = nowMs + (this.hasUpgrade("hint-pulse") ? 5200 : 2600);
    this.score = Math.max(0, this.score - 40);
    return true;
  }

  tick(dtSeconds, nowMs) {
    if (this.screen !== "play") return;
    this.timeLeft -= dtSeconds;
    if (this.hintId >= 0 && nowMs > this.hintUntil) this.hintId = -1;
    this.bursts = this.bursts.filter((b) => nowMs - b.at < 900);
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.screen = "lose"; }
  }

  winScene() {
    const spare3 = this.hasUpgrade("star-luck") ? 45 : 75;
    this.earnedStars = 1 + (this.misses <= 3 ? 1 : 0) + (this.timeLeft >= spare3 ? 1 : 0);
    const prev = this.save.stars[this.scene.id] || 0;
    if (this.earnedStars > prev) this.save.stars[this.scene.id] = this.earnedStars;
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    this.screen = "win";
    this.checkFeats();
    storeSave(this.save);
  }

  awardFeat(id) {
    if (!this.save.feats.includes(id)) {
      this.save.feats.push(id);
      storeSave(this.save);
    }
  }

  checkFeats() {
    if (this.found.size >= 1) this.awardFeat("first-find");
    if (this.bestCombo >= 4) this.awardFeat("combo-4");
    if (this.bestCombo >= 8) this.awardFeat("combo-8");
    if (this.screen === "win") {
      if (this.misses === 0) this.awardFeat("no-miss");
      if (this.hintsUsed === 0) this.awardFeat("no-hint");
      if (this.timeLeft >= 60) this.awardFeat("speed");
      if (this.hints >= 3) this.awardFeat("hint-saver");
      if (this.misses >= 5) this.awardFeat("comeback");
    }
    if (this.clearedCount() >= 4) this.awardFeat("half");
    if (this.clearedCount() >= SCENES.length) this.awardFeat("all-scenes");
    if (this.totalStars() >= 16) this.awardFeat("stars-16");
    if (this.totalStars() >= 24) this.awardFeat("stars-24");
  }

  buyUpgrade(id) {
    const up = UPGRADES.find((u) => u.id === id);
    if (!up || this.hasUpgrade(id) || this.freeStars() < up.cost) return false;
    this.save.upgrades.push(id);
    storeSave(this.save);
    return true;
  }

  featList() {
    return FEATS.map((f) => ({ ...f, done: this.save.feats.includes(f.id) }));
  }
}
