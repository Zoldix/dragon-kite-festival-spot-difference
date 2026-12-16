// Mouse + keyboard input. Clicks land on buttons first, then on panels;
// a keyboard crosshair mirrors the mouse so the game is fully playable
// without one (arrows move, Enter marks, H hints, M menu, 1-8 scenes).

import { buttons, PANEL_X, PANEL_Y, VIEW_W, VIEW_H } from "./ui-screens.js";
import { PANEL_W, PANEL_H } from "./draw-scene.js";

export class Input {
  constructor(canvas, game, sfx, onAction) {
    this.canvas = canvas;
    this.game = game;
    this.sfx = sfx;
    this.onAction = onAction;
    this.cursor = { x: VIEW_W / 2, y: VIEW_H / 2, panel: 0, visible: false };
    canvas.addEventListener("pointerdown", (e) => this.pointer(e));
    window.addEventListener("keydown", (e) => this.key(e));
  }

  toView(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * VIEW_W,
      y: ((e.clientY - r.top) / r.height) * VIEW_H,
    };
  }

  press(x, y) {
    const game = this.game;
    for (const b of buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.onAction(b.id);
        return;
      }
    }
    if (game.screen !== "play") return;
    for (let p = 0; p < 2; p++) {
      const lx = x - PANEL_X[p], ly = y - PANEL_Y;
      if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
        this.cursor = { x: lx, y: ly, panel: p, visible: true };
        const result = game.clickAt(lx, ly, p, performance.now());
        if (result === "found") {
          this.sfx.find(game.combo);
          if (game.screen === "win") this.sfx.win();
        } else if (result === "miss") {
          this.sfx.miss();
          if (game.screen === "lose") this.sfx.lose();
        }
        return;
      }
    }
  }

  pointer(e) {
    const { x, y } = this.toView(e);
    this.press(x, y);
  }

  key(e) {
    const game = this.game;
    const step = e.shiftKey ? 42 : 16;
    const c = this.cursor;
    if (e.key.startsWith("Arrow")) {
      c.visible = true;
      if (e.key === "ArrowLeft") c.x -= step;
      if (e.key === "ArrowRight") c.x += step;
      if (e.key === "ArrowUp") c.y -= step;
      if (e.key === "ArrowDown") c.y += step;
      // Crossing the centre gap flips to the other panel.
      if (c.x < 0 && c.panel === 1) { c.panel = 0; c.x = PANEL_W + c.x; }
      if (c.x > PANEL_W && c.panel === 0) { c.panel = 1; c.x -= PANEL_W; }
      c.x = Math.max(0, Math.min(PANEL_W, c.x));
      c.y = Math.max(0, Math.min(PANEL_H, c.y));
      e.preventDefault();
    } else if (e.key === "Enter" || e.key === " ") {
      this.press(PANEL_X[c.panel] + c.x, PANEL_Y + c.y);
      e.preventDefault();
    } else if (e.key === "h" || e.key === "H") {
      this.onAction("hint");
    } else if (e.key === "m" || e.key === "M" || e.key === "Escape") {
      this.onAction("menu");
    } else if (e.key === "f" || e.key === "F") {
      this.onAction("feats");
    } else if (/^[1-8]$/.test(e.key)) {
      this.onAction(`scene:${Number(e.key) - 1}`);
    }
  }
}
