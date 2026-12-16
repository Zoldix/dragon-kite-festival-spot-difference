// HUD and screens: play header with the giant REMAINING counter, scene
// menu, feats + upgrades board, win/lose overlays. Buttons register
// themselves in `buttons` each frame for the input handler.

import { SCENES, CHARACTERS, UPGRADES } from "./data-scenes.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 112;
export const PANEL_X = [14, 654];

export let buttons = [];
function button(id, x, y, w, h, label, fill, fontPx = 24) {
  buttons.push({ id, x, y, w, h });
  return { x, y, w, h, label, fill, fontPx };
}
function drawButton(ctx, b) {
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = b.fill; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = "#1d1033";
  ctx.font = `900 ${b.fontPx}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}
function text(ctx, str, x, y, px, fill = "#ffffff", align = "left", weight = 900) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${px}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#1d1033");
  g.addColorStop(0.6, "#3d1d5c");
  g.addColorStop(1, "#5b2a72");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawHud(ctx, game) {
  buttons = [];
  text(ctx, "DRAGON KITE FESTIVAL", 18, 34, 31, "#ffd93f");
  text(ctx, `${game.scene.name} · ${CHARACTERS[game.scene.host].name}`, 18, 74, 21, "#ffe9f6", "left", 700);

  // Giant remaining counter, centre — the cover's second read.
  ctx.beginPath(); ctx.roundRect(424, 8, 432, 88, 20);
  ctx.fillStyle = "#ffcf3f"; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, `REMAINING  ${game.remaining()}`, VIEW_W / 2, 54, 46, "#1d1033", "center");

  const urgent = game.timeLeft <= 30 && game.screen === "play";
  text(ctx, fmtTime(game.timeLeft), 862, 38, 40, urgent ? "#ff5d5d" : "#ffffff", "left");
  text(ctx, `SCORE ${game.score}`, 862, 78, 22, "#7ee0d2", "left", 800);
  if (game.combo >= 2)
    text(ctx, `COMBO x${game.combo}`, 1046, 38, 30, "#ff8fd6", "left");

  drawButton(ctx, button("hint", 1046, 56, 104, 42, `HINT ${game.hints}`, "#7ee0d2", 22));
  drawButton(ctx, button("menu", 1162, 56, 104, 42, "MENU", "#ff8fd6", 22));
}

export function drawMenu(ctx, game) {
  buttons = [];
  drawBackground(ctx);
  text(ctx, "DRAGON KITE FESTIVAL", VIEW_W / 2, 52, 54, "#ffd93f", "center");
  text(ctx, "Spot the 12 differences in every festival scene · 8 scenes · 96 differences",
       VIEW_W / 2, 102, 24, "#ffe9f6", "center", 700);
  text(ctx, `★ ${game.totalStars()} stars · ${game.freeStars()} to spend`,
       VIEW_W / 2, 138, 24, "#7ee0d2", "center", 800);

  SCENES.forEach((scene, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 24 + col * 312, y = 168 + row * 218, w = 296, h = 198;
    const unlocked = i === 0 || game.save.stars[SCENES[i - 1].id];
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, scene.sky[0]); g.addColorStop(0.6, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
    // Sun disc + hill silhouette inside the card.
    ctx.beginPath(); ctx.arc(x + w - 52, y + 46, 27, 0, Math.PI * 2);
    ctx.fillStyle = scene.sun; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 70, y + h - 62);
    ctx.lineTo(x + 160, y + h - 30); ctx.lineTo(x + 230, y + h - 72);
    ctx.lineTo(x + w, y + h - 34); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fillStyle = scene.hill; ctx.fill();
    text(ctx, `${i + 1}`, x + 30, y + 36, 40, "#ffffff", "center");
    const words = scene.name.split(" ");
    text(ctx, words.slice(0, 2).join(" "), x + w / 2, y + 92, 27, "#ffffff", "center");
    text(ctx, words.slice(2).join(" ") || " ", x + w / 2, y + 124, 27, "#ffffff", "center");
    const stars = game.save.stars[scene.id] || 0;
    text(ctx, unlocked ? `12 differences · ${"★".repeat(stars)}${"☆".repeat(3 - stars)}`
                       : "Locked · clear previous",
         x + w / 2, y + 164, 20, "#ffe66d", "center", 800);
    if (unlocked) buttons.push({ id: `scene:${i}`, x, y, w, h });
  });

  // Cast row.
  CHARACTERS.forEach((ch, i) => {
    const x = 24 + i * 312;
    ctx.beginPath(); ctx.arc(x + 34, 652, 30, 0, Math.PI * 2);
    ctx.fillStyle = ch.color; ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.stroke();
    text(ctx, ch.name[0], x + 34, 654, 32, "#1d1033", "center");
    text(ctx, ch.name, x + 76, 638, 23, "#ffffff");
    text(ctx, ch.role, x + 76, 666, 18, "#d9c7ff", "left", 700);
  });
  drawButton(ctx, button("feats", 512, 706, 256, 56, "FEATS + UPGRADES", "#ffcf3f", 24));
  text(ctx, "Mouse: click a difference · Keyboard: arrows + Enter · H hint · M menu",
       VIEW_W / 2, 786, 19, "#d9c7ff", "center", 700);
}

export function drawFeats(ctx, game) {
  buttons = [];
  drawBackground(ctx);
  text(ctx, "FEATS + UPGRADES", VIEW_W / 2, 48, 48, "#ffd93f", "center");
  text(ctx, `★ ${game.totalStars()} stars earned · ${game.freeStars()} free to spend`,
       VIEW_W / 2, 94, 25, "#7ee0d2", "center", 800);

  text(ctx, "FEATS", 40, 140, 30, "#ff8fd6");
  game.featList().forEach((f, i) => {
    const y = 182 + i * 46;
    ctx.beginPath(); ctx.roundRect(40, y - 20, 560, 40, 10);
    ctx.fillStyle = f.done ? "rgba(55,214,122,0.28)" : "rgba(255,255,255,0.09)";
    ctx.fill();
    text(ctx, f.done ? "✓" : "☆", 66, y, 26, f.done ? "#37d67a" : "#8f86ad", "center");
    text(ctx, f.name, 96, y, 23, "#ffffff");
    text(ctx, f.desc, 590, y, 19, "#d9c7ff", "right", 700);
  });

  text(ctx, "UPGRADES — click to buy with stars", 656, 140, 30, "#ff8fd6");
  UPGRADES.forEach((u, i) => {
    const y = 182 + i * 62;
    const owned = game.hasUpgrade(u.id);
    const afford = game.freeStars() >= u.cost;
    ctx.beginPath(); ctx.roundRect(656, y - 27, 584, 54, 12);
    ctx.fillStyle = owned ? "rgba(255,207,63,0.3)" : "rgba(255,255,255,0.09)";
    ctx.fill();
    ctx.strokeStyle = owned ? "#ffcf3f" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, u.name, 680, y - 11, 24, "#ffffff");
    text(ctx, u.desc, 680, y + 16, 19, "#d9c7ff", "left", 700);
    text(ctx, owned ? "OWNED" : `★ ${u.cost}`, 1216, y, 26,
         owned ? "#ffcf3f" : afford ? "#7ee0d2" : "#8f86ad", "right");
    if (!owned) buttons.push({ id: `buy:${u.id}`, x: 656, y: y - 27, w: 584, h: 54 });
  });

  drawButton(ctx, button("menu", 512, 724, 256, 56, "BACK TO MENU", "#ff8fd6", 24));
}

export function drawEndOverlay(ctx, game) {
  const won = game.screen === "win";
  ctx.fillStyle = "rgba(20,8,40,0.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.beginPath(); ctx.roundRect(340, 190, 600, 420, 26);
  ctx.fillStyle = "#2b1055"; ctx.fill();
  ctx.strokeStyle = "#ffcf3f"; ctx.lineWidth = 6; ctx.stroke();
  text(ctx, won ? "SCENE CLEAR!" : "TIME UP!", VIEW_W / 2, 262, 58,
       won ? "#ffd93f" : "#ff5d5d", "center");
  if (won) {
    text(ctx, "★".repeat(game.earnedStars) + "☆".repeat(3 - game.earnedStars),
         VIEW_W / 2, 338, 72, "#ffcf3f", "center");
    text(ctx, `${game.scene.name} · score ${game.score} · ${fmtTime(game.timeLeft)} to spare`,
         VIEW_W / 2, 404, 25, "#ffffff", "center", 800);
    text(ctx, CHARACTERS[game.scene.host].line, VIEW_W / 2, 448, 20, "#d9c7ff", "center", 700);
    if (game.sceneIndex + 1 < SCENES.length)
      drawButton(ctx, button("next", 430, 492, 190, 58, "NEXT ▸", "#37d67a", 26));
    drawButton(ctx, button("menu", 660, 492, 190, 58, "MENU", "#ff8fd6", 26));
  } else {
    text(ctx, `${game.remaining()} differences were still hiding.`,
         VIEW_W / 2, 348, 28, "#ffffff", "center", 800);
    text(ctx, CHARACTERS[game.scene.host].line, VIEW_W / 2, 402, 20, "#d9c7ff", "center", 700);
    drawButton(ctx, button("retry", 430, 492, 190, 58, "RETRY", "#37d67a", 26));
    drawButton(ctx, button("menu", 660, 492, 190, 58, "MENU", "#ff8fd6", 26));
  }
}
