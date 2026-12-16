// Dragon Kite Festival — entry point. Wires state, painters, HUD and
// input into one 1280x800 canvas; ?shot= modes stage deterministic
// screenshot states (cover / menu / feats / scene) for the entry photos.

import { Game } from "./game-state.js";
import { drawPanel } from "./draw-scene.js";
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
  drawBackground, drawHud, drawMenu, drawFeats, drawEndOverlay,
} from "./ui-screens.js";
import { Input } from "./input.js";
import { sfx } from "./audio.js";
import { SCENES } from "./data-scenes.js";

const canvas = document.getElementById("game");
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");

const game = new Game();
let frozen = false; // screenshot staging freezes the clock

function onAction(id) {
  if (id === "hint") {
    if (game.useHint(performance.now())) sfx.hint();
  } else if (id === "menu") {
    game.screen = "menu"; sfx.click();
  } else if (id === "feats") {
    game.screen = "feats"; sfx.click();
  } else if (id === "next") {
    game.startScene(Math.min(SCENES.length - 1, game.sceneIndex + 1)); sfx.click();
  } else if (id === "retry") {
    game.startScene(game.sceneIndex); sfx.click();
  } else if (id.startsWith("scene:")) {
    const i = Number(id.slice(6));
    if (i === 0 || game.save.stars[SCENES[i - 1].id]) {
      game.startScene(i); sfx.click();
    }
  } else if (id.startsWith("buy:")) {
    if (game.buyUpgrade(id.slice(4))) sfx.hint();
  }
  announce();
}

const input = new Input(canvas, game, sfx, onAction);

function announce() {
  status.textContent =
    `${game.scene.name}: ${game.remaining()} differences remain, ` +
    `${game.found.size} found, score ${game.score}.`;
}

// Deterministic staging for screenshots: ?shot=cover|menu|feats|scene2
function stageShot(name) {
  frozen = true;
  if (name === "menu" || name === "feats") {
    game.save.stars = { [SCENES[0].id]: 3, [SCENES[1].id]: 2, [SCENES[2].id]: 2 };
    game.save.feats = ["first-find", "combo-4", "no-miss", "speed"];
    game.screen = name;
    return;
  }
  const sceneIdx = name === "scene2" ? 3 : 0;
  game.startScene(sceneIdx);
  // Mark five spread-out differences found; seven remain for the hunt.
  const diffs = game.elements.filter((e) => e.diff);
  [0, 2, 4, 7, 10].forEach((i) => game.found.add(diffs[i].diff.id));
  game.combo = 4;
  game.bestCombo = 4;
  game.score = 1250;
  game.timeLeft = sceneIdx === 0 ? 107 : 164;
  game.hints = 2;
  if (name === "scene2") {
    game.hintId = diffs[5].diff.id;
    game.hintUntil = performance.now() + 60000;
  }
  announce();
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);

function drawBursts(now) {
  for (const b of game.bursts) {
    const t = (now - b.at) / 900;
    if (t > 1) continue;
    const cx = PANEL_X[b.panel] + b.x, cy = PANEL_Y + b.y;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 18 + t * 74;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r - t * 26, 6 - t * 3, 0, Math.PI * 2);
      ctx.fillStyle = ["#ffcf3f", "#ff8fd6", "#7ee0d2", "#b6ff2e"][i % 4];
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`+${b.gain}`, cx, cy - 56 - t * 34);
  }
}

function drawMiss(now) {
  const m = game.lastMiss;
  if (!m || now - m.at > 650) return;
  const cx = PANEL_X[m.panel] + m.x, cy = PANEL_Y + m.y;
  ctx.strokeStyle = "#ff3b30";
  ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 20); ctx.lineTo(cx + 20, cy + 20);
  ctx.moveTo(cx + 20, cy - 20); ctx.lineTo(cx - 20, cy + 20);
  ctx.stroke();
}

function drawCursor() {
  const c = input.cursor;
  if (!c.visible || game.screen !== "play") return;
  const cx = PANEL_X[c.panel] + c.x, cy = PANEL_Y + c.y;
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#ffcf3f"; ctx.fill();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) game.tick(dt, now);

  if (game.screen === "menu") drawMenu(ctx, game);
  else if (game.screen === "feats") drawFeats(ctx, game);
  else {
    drawBackground(ctx);
    drawHud(ctx, game);
    drawPanel(ctx, PANEL_X[0], PANEL_Y, game.scene, game.sceneIndex,
              game.elements, "L", game.found, game.hintId, now);
    drawPanel(ctx, PANEL_X[1], PANEL_Y, game.scene, game.sceneIndex,
              game.elements, "R", game.found, game.hintId, now);
    // ORIGINAL / TWIN tags on the panel tops.
    for (const [p, label] of [[0, "ORIGINAL"], [1, "TWIN"]]) {
      ctx.beginPath(); ctx.roundRect(PANEL_X[p] + 14, PANEL_Y + 12, 132, 36, 10);
      ctx.fillStyle = "rgba(29,16,51,0.82)"; ctx.fill();
      ctx.fillStyle = "#ffe66d";
      ctx.font = "900 21px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, PANEL_X[p] + 80, PANEL_Y + 31);
    }
    drawBursts(now);
    drawMiss(now);
    drawCursor();
    if (game.screen === "win" || game.screen === "lose") drawEndOverlay(ctx, game);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

// Exposed for play-testing and screenshot staging checks.
window.__game = game;
