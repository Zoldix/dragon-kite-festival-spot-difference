// Scene composition: one dense festival picture per panel, painted twice.
// The left panel is the original; the right panel carries twelve mutations.
// Layout is seeded per scene, so both panels and every replay agree.

import { drawProp } from "./draw-props.js";
import { MUTATIONS, DIFFS_PER_SCENE } from "./data-scenes.js";

export const PANEL_W = 612;
export const PANEL_H = 664;

function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Build the element list for a scene and choose its twelve differences,
// spread across the hero, the lantern string and every row.
export function buildSceneElements(scene, sceneIndex) {
  const rand = rng(0x9e3779b9 + sceneIndex * 7919);
  const pal = scene.palette;
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const elements = [];

  // Hero prop, huge across the top — the cover's first read.
  elements.push({
    kind: scene.props[0], x: PANEL_W / 2, y: 168, s: sceneIndex === 0 ? 92 : 84,
    color: pal[0], alt: pal[1], hero: true,
  });
  // Hanging row of small bright props under the bunting.
  const hanging = ["lantern", "balloon", "flag", "star", "lantern"];
  for (let i = 0; i < 5; i++) {
    elements.push({
      kind: hanging[i], x: 66 + i * 120, y: 64, s: 30,
      color: pal[(i + 1) % pal.length], alt: pal[(i + 3) % pal.length],
    });
  }
  // Four dense rows of big props filling the frame to the ground.
  const rowsY = [292, 398, 504, 600];
  rowsY.forEach((y, row) => {
    for (let col = 0; col < 6; col++) {
      const kind = scene.props[(row * 3 + col + 1) % scene.props.length];
      elements.push({
        kind,
        x: 54 + col * 98 + (rand() - 0.5) * 20,
        y: y + (rand() - 0.5) * 18,
        s: 40 + rand() * 13,
        color: pick(pal), alt: pick(pal),
      });
    }
  });

  // Twelve differences: hero + one lantern + ten spread over the rows,
  // each with a different mutation kind.
  const muts = [...MUTATIONS];
  for (let i = muts.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [muts[i], muts[j]] = [muts[j], muts[i]];
  }
  const rowIdx = [];
  for (let i = 6; i < elements.length; i++) rowIdx.push(i);
  for (let i = rowIdx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rowIdx[i], rowIdx[j]] = [rowIdx[j], rowIdx[i]];
  }
  const diffIdx = [0, 2, ...rowIdx.slice(0, DIFFS_PER_SCENE - 2)];
  diffIdx.forEach((elIdx, n) => {
    const el = elements[elIdx];
    const kind = muts[n % muts.length];
    el.diff = { kind, id: n };
    if (kind === "recolor") {
      el.recolor = pal.find((c) => c !== el.color && c !== el.alt) || "#ffffff";
    }
    if (kind === "swap") {
      el.swapKind = scene.props.find((k) => k !== el.kind) || "star";
    }
    if (kind === "badge") { el.badgeL = "7"; el.badgeR = "3"; }
  });
  return elements;
}

function backdrop(ctx, scene, seed) {
  const rand = rng(seed);
  const W = PANEL_W, H = PANEL_H;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.55, scene.sky[1]);
  grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sun / moon disc with halo, upper right.
  const halo = ctx.createRadialGradient(W - 92, 96, 10, W - 92, 96, 150);
  halo.addColorStop(0, "rgba(255,240,180,0.75)");
  halo.addColorStop(1, "rgba(255,240,180,0)");
  ctx.fillStyle = halo; ctx.fillRect(W - 260, -60, 320, 320);
  ctx.beginPath(); ctx.arc(W - 92, 96, 46, 0, Math.PI * 2);
  ctx.fillStyle = scene.sun; ctx.fill();
  ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 4; ctx.stroke();

  // Sparkles and confetti dots everywhere — dense festival air.
  for (let i = 0; i < 110; i++) {
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H * 0.82, 2 + rand() * 3.4, 0, Math.PI * 2);
    ctx.fillStyle = scene.palette[i % scene.palette.length];
    ctx.globalAlpha = 0.5 + rand() * 0.5;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Clouds.
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  for (const [cx, cy, cs] of [[90, 120, 1], [470, 190, 0.8], [180, 225, 0.65], [540, 70, 0.6]]) {
    for (const [dx, dy, r] of [[-38, 6, 26], [0, -8, 36], [40, 6, 28], [4, 12, 30]]) {
      ctx.beginPath(); ctx.arc(cx + dx * cs, cy + dy * cs, r * cs, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Distant silhouette per theme.
  ctx.fillStyle = scene.hill;
  ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 4; ctx.lineJoin = "round";
  const sil = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  // Rolling hills behind everything.
  sil([[0, 470], [120, 390], [260, 450], [400, 375], [520, 445], [W, 400], [W, H], [0, H]]);
  const kind = scene.backdrop;
  if (kind === "pagoda" || kind === "shrine") {
    for (const bx of [52, W - 128]) {
      for (let tier = 0; tier < 3; tier++) {
        const w = 104 - tier * 24, y = 452 - tier * 62;
        ctx.fillRect(bx + (104 - w) / 2, y - 46, w, 48);
        sil([[bx - 8 + tier * 12, y - 44], [bx + 52, y - 82], [bx + 112 - tier * 12, y - 44]]);
      }
    }
    if (kind === "shrine") { // torii gate centre
      ctx.fillRect(W / 2 - 120, 300, 240, 20);
      ctx.fillRect(W / 2 - 96, 345, 192, 14);
      ctx.fillRect(W / 2 - 104, 300, 22, 190);
      ctx.fillRect(W / 2 + 82, 300, 22, 190);
    }
  } else if (kind === "volcano") {
    sil([[W / 2 - 190, 480], [W / 2 - 55, 255], [W / 2 + 55, 255], [W / 2 + 190, 480]]);
    ctx.fillStyle = "#ff6b35";
    sil([[W / 2 - 55, 255], [W / 2 + 55, 255], [W / 2 + 22, 300], [W / 2, 350], [W / 2 - 26, 298]]);
    ctx.fillStyle = scene.hill;
  } else if (kind === "telescope" || kind === "dome") {
    ctx.beginPath(); ctx.arc(W / 2, 480, 185, Math.PI, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, 480, 130, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, 480, 72, Math.PI, 0); ctx.stroke();
    ctx.fillRect(W / 2 - 14, 262, 28, 44);
  } else if (kind === "station" || kind === "arcade" || kind === "village") {
    for (let i = 0; i < 5; i++) {
      const bx = 18 + i * 122, bh = 130 + ((i * 53) % 90);
      ctx.fillRect(bx, 492 - bh, 104, bh);
      sil([[bx - 6, 492 - bh], [bx + 52, 492 - bh - 44], [bx + 110, 492 - bh]]);
      ctx.fillStyle = "#ffe66d";
      for (let wy = 0; wy < 3; wy++)
        for (let wx = 0; wx < 2; wx++)
          if ((i + wy + wx) % 2 === 0) ctx.fillRect(bx + 18 + wx * 44, 492 - bh + 22 + wy * 42, 24, 28);
      ctx.fillStyle = scene.hill;
    }
    if (kind === "station") {
      ctx.beginPath(); ctx.arc(W / 2, 300, 44, 0, Math.PI * 2);
      ctx.fillStyle = "#fff8e7"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W / 2, 300); ctx.lineTo(W / 2, 268);
      ctx.moveTo(W / 2, 300); ctx.lineTo(W / 2 + 26, 312);
      ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 6; ctx.stroke();
    }
  }

  // Ground band with a festival path.
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, H - 92, W, 92);
  ctx.beginPath(); ctx.ellipse(W / 2, H - 18, W * 0.52, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill();
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.arc(rand() * W, H - 86 + rand() * 78, 3 + rand() * 4, 0, Math.PI * 2);
    ctx.fillStyle = scene.palette[i % scene.palette.length];
    ctx.fill();
  }

  // Bunting strings across the top.
  for (const [y0, sag] of [[16, 44], [58, 34]]) {
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 6, y0);
    ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const x = t * W;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      ctx.beginPath();
      ctx.moveTo(x - 17, y); ctx.lineTo(x + 17, y); ctx.lineTo(x, y + 34);
      ctx.closePath();
      ctx.fillStyle = scene.palette[i % scene.palette.length];
      ctx.fill(); ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
}

// Paint one panel. side "L" is the original, "R" carries the mutations.
// found: Set of diff ids already marked; hintId: diff id to pulse, or -1.
export function drawPanel(ctx, px, py, scene, sceneIndex, elements, side, found, hintId, timeMs) {
  ctx.save();
  ctx.translate(px, py);
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18); ctx.clip();
  backdrop(ctx, scene, 4242 + sceneIndex * 131);

  for (const el of elements) {
    const mut = side === "R" && el.diff ? el.diff.kind : null;
    if (mut === "vanish") continue;
    let { kind, x, y, s, color, alt } = el;
    const opts = {};
    if (el.badgeL) opts.badge = side === "R" ? el.badgeR : el.badgeL;
    if (mut === "recolor") { color = el.recolor; }
    if (mut === "grow") s *= 1.45;
    if (mut === "flip") opts.flip = true;
    if (mut === "stripes") opts.stripes = true;
    if (mut === "swap") kind = el.swapKind;
    if (mut === "shift") { x += 36; y -= 20; }
    if (mut === "glow") opts.glow = true;
    if (mut === "crown") opts.crown = true;
    if (mut === "tilt") opts.tilt = 0.45;
    drawProp(ctx, kind, x, y, s, color, alt, opts);
    if (mut === "twin") drawProp(ctx, kind, x + s * 1.15, y + s * 0.55, s * 0.55, color, alt, {});
  }

  // Found markers: fat lime ring, white inner ring, check badge.
  for (const el of elements) {
    if (!el.diff || !found.has(el.diff.id)) continue;
    const r = Math.min(70, Math.max(40, el.s * 1.12));
    ctx.beginPath(); ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#b6ff2e"; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(el.x + r * 0.72, el.y - r * 0.72, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#37d67a"; ctx.fill();
    ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(el.x + r * 0.72 - 8, el.y - r * 0.72);
    ctx.lineTo(el.x + r * 0.72 - 2, el.y - r * 0.72 + 7);
    ctx.lineTo(el.x + r * 0.72 + 9, el.y - r * 0.72 - 7);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.stroke();
  }

  // Hint pulse.
  if (hintId >= 0) {
    const el = elements.find((e) => e.diff && e.diff.id === hintId);
    if (el) {
      const pulse = 1 + Math.sin(timeMs / 160) * 0.14;
      ctx.beginPath(); ctx.arc(el.x, el.y, Math.max(46, el.s * 1.25) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffe93f"; ctx.lineWidth = 9;
      ctx.setLineDash([20, 13]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.restore();

  // Panel frame.
  ctx.beginPath(); ctx.roundRect(px, py, PANEL_W, PANEL_H, 18);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(px, py, PANEL_W, PANEL_H, 18);
  ctx.strokeStyle = "#1d1033"; ctx.lineWidth = 2; ctx.stroke();
}
