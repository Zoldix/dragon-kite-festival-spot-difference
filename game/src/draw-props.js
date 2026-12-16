// Big bold prop painters. Each prop is drawn centred on (0,0) at size s
// with a thick dark outline, so silhouettes survive thumbnail shrinking.

const INK = "#1d1033";

function ink(ctx, s) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.5, s * 0.075);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function rect(ctx, x, y, w, h, fill, r = 4) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
function starPath(ctx, x, y, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  poly(ctx, pts, fill);
}
function eye(ctx, x, y, r) {
  circ(ctx, x, y, r, "#ffffff");
  circ(ctx, x, y, r * 0.45, INK);
}

const PAINTERS = {
  dragon(ctx, s, c, a) {
    // S-curved festival dragon: segmented body, horned head, whiskers.
    for (let i = 5; i >= 0; i--) {
      const x = -s * 1.05 + i * s * 0.3;
      const y = Math.sin(i * 1.15) * s * 0.36;
      circ(ctx, x, y, s * (0.36 - i * 0.01), i % 2 ? a : c);
      poly(ctx, [[x - s * 0.12, y - s * 0.32], [x + s * 0.05, y - s * 0.62], [x + s * 0.2, y - s * 0.3]], a);
      circ(ctx, x, y + s * 0.08, s * 0.13, "#fff3d6");
    }
    const hx = s * 0.78, hy = Math.sin(5 * 1.15) * s * 0.36 - s * 0.16;
    ell(ctx, hx, hy, s * 0.52, s * 0.42, c);
    poly(ctx, [[hx - s * 0.1, hy - s * 0.3], [hx - s * 0.34, hy - s * 0.72], [hx + s * 0.12, hy - s * 0.42]], "#ffe66d");
    poly(ctx, [[hx + s * 0.22, hy - s * 0.28], [hx + s * 0.2, hy - s * 0.74], [hx + s * 0.44, hy - s * 0.4]], "#ffe66d");
    ell(ctx, hx + s * 0.34, hy + s * 0.12, s * 0.24, s * 0.16, "#fff3d6");
    circ(ctx, hx + s * 0.44, hy + s * 0.06, s * 0.07, "#ef476f");
    eye(ctx, hx + s * 0.08, hy - s * 0.12, s * 0.13);
    line(ctx, hx + s * 0.5, hy + s * 0.18, hx + s * 0.95, hy + s * 0.02, "#ffe66d", s * 0.06);
    line(ctx, hx + s * 0.5, hy + s * 0.26, hx + s * 0.9, hy + s * 0.44, "#ffe66d", s * 0.06);
    poly(ctx, [[-s * 1.05, Math.sin(0) * s * 0.34], [-s * 1.5, -s * 0.35], [-s * 1.35, s * 0.3]], a);
  },
  kite(ctx, s, c, a) {
    poly(ctx, [[0, -s], [s * 0.72, 0], [0, s * 0.95], [-s * 0.72, 0]], c);
    poly(ctx, [[0, -s], [s * 0.72, 0], [0, 0]], a);
    poly(ctx, [[0, s * 0.95], [-s * 0.72, 0], [0, 0]], a);
    circ(ctx, 0, 0, s * 0.2, "#ffffff");
    for (let i = 1; i <= 3; i++) {
      const y = s * 0.95 + i * s * 0.34, x = Math.sin(i * 1.4) * s * 0.22;
      poly(ctx, [[x - s * 0.22, y], [x + s * 0.22, y], [x, y + s * 0.3]], i % 2 ? a : c);
    }
  },
  lantern(ctx, s, c, a) {
    line(ctx, 0, -s * 1.25, 0, -s * 0.78, INK, s * 0.07);
    ell(ctx, 0, 0, s * 0.78, s * 0.92, c);
    ell(ctx, 0, 0, s * 0.42, s * 0.92, a);
    rect(ctx, -s * 0.34, -s * 1.02, s * 0.68, s * 0.24, "#ffd93f");
    rect(ctx, -s * 0.34, s * 0.8, s * 0.68, s * 0.24, "#ffd93f");
    for (let i = -2; i <= 2; i++)
      line(ctx, i * s * 0.16, s * 1.04, i * s * 0.16, s * 1.42, a, s * 0.07);
    circ(ctx, 0, 0, s * 0.2, "#fff7cc");
  },
  stall(ctx, s, c, a) {
    rect(ctx, -s * 0.85, -s * 0.05, s * 1.7, s * 0.95, "#8a5a33");
    for (let i = 0; i < 4; i++)
      circ(ctx, -s * 0.6 + i * s * 0.4, s * 0.32, s * 0.17, i % 2 ? c : a);
    for (let i = 0; i < 5; i++)
      poly(ctx, [[-s + i * s * 0.4, -s * 0.62], [-s * 0.8 + i * s * 0.4, -s * 1.05],
                 [-s * 0.6 + i * s * 0.4, -s * 0.62]], i % 2 ? a : c);
    rect(ctx, -s, -s * 0.68, s * 2, s * 0.16, c);
    line(ctx, -s * 0.9, -s * 0.5, -s * 0.9, s * 0.9, INK, s * 0.09);
    line(ctx, s * 0.9, -s * 0.5, s * 0.9, s * 0.9, INK, s * 0.09);
  },
  drum(ctx, s, c, a) {
    ell(ctx, 0, s * 0.1, s * 0.92, s * 0.78, c);
    ell(ctx, 0, -s * 0.42, s * 0.92, s * 0.34, "#fff3d6");
    circ(ctx, 0, s * 0.18, s * 0.3, a);
    for (let i = -2; i <= 2; i++)
      circ(ctx, i * s * 0.38, s * 0.62 - Math.abs(i) * s * 0.06, s * 0.09, "#ffd93f");
    line(ctx, -s * 0.5, -s * 1.15, -s * 0.15, -s * 0.55, "#8a5a33", s * 0.11);
    line(ctx, s * 0.55, -s * 1.2, s * 0.2, -s * 0.55, "#8a5a33", s * 0.11);
    circ(ctx, -s * 0.52, -s * 1.18, s * 0.13, a);
    circ(ctx, s * 0.57, -s * 1.23, s * 0.13, a);
  },
  umbrella(ctx, s, c, a) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.15);
      ctx.arc(0, -s * 0.15, s * 1.05, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
      ctx.closePath(); ctx.fillStyle = i % 2 ? a : c; ctx.fill(); ctx.stroke();
    }
    line(ctx, 0, -s * 1.35, 0, -s * 1.05, INK, s * 0.08);
    line(ctx, 0, -s * 0.15, 0, s * 0.95, INK, s * 0.09);
    ctx.beginPath(); ctx.arc(s * 0.22, s * 0.95, s * 0.22, Math.PI, 0, true);
    ctx.strokeStyle = INK; ctx.lineWidth = s * 0.09; ctx.stroke();
  },
  balloon(ctx, s, c, a) {
    ell(ctx, 0, -s * 0.25, s * 0.72, s * 0.88, c);
    ell(ctx, -s * 0.28, -s * 0.55, s * 0.2, s * 0.34, "#ffffff");
    poly(ctx, [[-s * 0.16, s * 0.62], [s * 0.16, s * 0.62], [0, s * 0.85]], a);
    ctx.beginPath(); ctx.moveTo(0, s * 0.85);
    ctx.quadraticCurveTo(s * 0.4, s * 1.15, 0, s * 1.45);
    ctx.strokeStyle = INK; ctx.lineWidth = s * 0.06; ctx.stroke();
  },
  flag(ctx, s, c, a) {
    line(ctx, -s * 0.55, -s * 1.2, -s * 0.55, s * 1.2, INK, s * 0.1);
    poly(ctx, [[-s * 0.55, -s * 1.2], [s * 0.95, -s * 0.82], [-s * 0.55, -s * 0.35]], c);
    circ(ctx, s * 0.05, -s * 0.78, s * 0.2, a);
    circ(ctx, -s * 0.55, -s * 1.32, s * 0.13, "#ffd93f");
  },
  tree(ctx, s, c, a) {
    rect(ctx, -s * 0.14, s * 0.25, s * 0.28, s * 0.85, "#6d3b1a");
    circ(ctx, 0, -s * 0.45, s * 0.78, c);
    circ(ctx, -s * 0.62, -s * 0.05, s * 0.52, c);
    circ(ctx, s * 0.62, -s * 0.05, s * 0.52, c);
    for (const [x, y] of [[-0.4, -0.6], [0.35, -0.85], [0.05, -0.25], [-0.65, -0.1], [0.6, -0.3]])
      circ(ctx, x * s, y * s, s * 0.14, a);
  },
  gift(ctx, s, c, a) {
    rect(ctx, -s * 0.8, -s * 0.25, s * 1.6, s * 1.15, c);
    rect(ctx, -s * 0.92, -s * 0.62, s * 1.84, s * 0.42, a);
    rect(ctx, -s * 0.16, -s * 0.62, s * 0.32, s * 1.52, "#ffd93f");
    ell(ctx, -s * 0.34, -s * 0.88, s * 0.34, s * 0.2, a, -0.5);
    ell(ctx, s * 0.34, -s * 0.88, s * 0.34, s * 0.2, a, 0.5);
  },
  owl(ctx, s, c, a) {
    ell(ctx, 0, s * 0.1, s * 0.78, s * 0.95, c);
    ell(ctx, 0, s * 0.42, s * 0.48, s * 0.55, "#fff3d6");
    poly(ctx, [[-s * 0.7, -s * 0.62], [-s * 0.95, -s * 1.15], [-s * 0.3, -s * 0.85]], c);
    poly(ctx, [[s * 0.7, -s * 0.62], [s * 0.95, -s * 1.15], [s * 0.3, -s * 0.85]], c);
    eye(ctx, -s * 0.34, -s * 0.35, s * 0.27);
    eye(ctx, s * 0.34, -s * 0.35, s * 0.27);
    poly(ctx, [[-s * 0.16, -s * 0.02], [s * 0.16, -s * 0.02], [0, s * 0.24]], "#ffb703");
    ell(ctx, -s * 0.82, s * 0.25, s * 0.24, s * 0.55, a, 0.35);
    ell(ctx, s * 0.82, s * 0.25, s * 0.24, s * 0.55, a, -0.35);
  },
  planet(ctx, s, c, a) {
    circ(ctx, 0, 0, s * 0.72, c);
    circ(ctx, -s * 0.28, -s * 0.2, s * 0.18, a);
    circ(ctx, s * 0.3, s * 0.28, s * 0.14, a);
    ell(ctx, 0, s * 0.12, s * 1.25, s * 0.3, "rgba(0,0,0,0)");
    ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 1.25, s * 0.3, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = a; ctx.lineWidth = s * 0.18; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 1.25, s * 0.3, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = s * 0.04; ctx.stroke();
  },
  rocket(ctx, s, c, a) {
    ell(ctx, 0, -s * 0.15, s * 0.52, s * 1.0, "#f1faee");
    poly(ctx, [[-s * 0.5, -s * 0.55], [0, -s * 1.35], [s * 0.5, -s * 0.55]], c);
    circ(ctx, 0, -s * 0.25, s * 0.27, a);
    circ(ctx, 0, -s * 0.25, s * 0.15, "#caf0f8");
    poly(ctx, [[-s * 0.48, s * 0.35], [-s * 1.0, s * 1.0], [-s * 0.4, s * 0.85]], c);
    poly(ctx, [[s * 0.48, s * 0.35], [s * 1.0, s * 1.0], [s * 0.4, s * 0.85]], c);
    poly(ctx, [[-s * 0.3, s * 0.85], [0, s * 1.55], [s * 0.3, s * 0.85]], "#ffb703");
    poly(ctx, [[-s * 0.16, s * 0.85], [0, s * 1.25], [s * 0.16, s * 0.85]], "#ff6b4a");
  },
  star(ctx, s, c, a) {
    starPath(ctx, 0, 0, s * 1.05, c);
    eye(ctx, -s * 0.22, -s * 0.08, s * 0.13);
    eye(ctx, s * 0.22, -s * 0.08, s * 0.13);
    ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = s * 0.08; ctx.stroke();
    circ(ctx, -s * 0.45, s * 0.18, s * 0.13, a);
    circ(ctx, s * 0.45, s * 0.18, s * 0.13, a);
  },
  moon(ctx, s, c, a) {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.95, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.quadraticCurveTo(s * 0.75, 0, Math.cos(0.35 * Math.PI) * s * 0.95, Math.sin(0.35 * Math.PI) * s * 0.95);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    circ(ctx, -s * 0.42, -s * 0.3, s * 0.15, a);
    circ(ctx, -s * 0.55, s * 0.35, s * 0.12, a);
    starPath(ctx, s * 0.72, -s * 0.72, s * 0.34, a);
  },
  telescopeProp(ctx, s, c, a) {
    ctx.save(); ctx.rotate(-0.6);
    rect(ctx, -s * 1.05, -s * 0.34, s * 2.1, s * 0.68, c, s * 0.3);
    rect(ctx, s * 0.72, -s * 0.44, s * 0.4, s * 0.88, a, s * 0.15);
    rect(ctx, -s * 1.3, -s * 0.2, s * 0.3, s * 0.4, a);
    ctx.restore();
    line(ctx, 0, s * 0.25, -s * 0.7, s * 1.25, INK, s * 0.11);
    line(ctx, 0, s * 0.25, s * 0.7, s * 1.25, INK, s * 0.11);
    line(ctx, 0, s * 0.25, 0, s * 1.25, INK, s * 0.11);
    circ(ctx, 0, s * 0.22, s * 0.17, a);
  },
  book(ctx, s, c, a) {
    poly(ctx, [[0, -s * 0.75], [-s * 0.95, -s * 1.0], [-s * 0.95, s * 0.8], [0, s * 1.0]], "#fff8e7");
    poly(ctx, [[0, -s * 0.75], [s * 0.95, -s * 1.0], [s * 0.95, s * 0.8], [0, s * 1.0]], "#fff8e7");
    poly(ctx, [[0, -s * 0.75], [-s * 0.95, -s * 1.0], [-s * 0.95, -s * 0.55], [0, -s * 0.32]], c);
    poly(ctx, [[0, -s * 0.75], [s * 0.95, -s * 1.0], [s * 0.95, -s * 0.55], [0, -s * 0.32]], a);
    starPath(ctx, -s * 0.48, s * 0.25, s * 0.3, c);
    circ(ctx, s * 0.48, s * 0.25, s * 0.26, a);
    line(ctx, 0, -s * 0.75, 0, s * 1.0, INK, s * 0.07);
  },
  gem(ctx, s, c, a) {
    poly(ctx, [[-s * 0.85, -s * 0.35], [-s * 0.4, -s * 0.95], [s * 0.4, -s * 0.95], [s * 0.85, -s * 0.35], [0, s * 1.05]], c);
    poly(ctx, [[-s * 0.85, -s * 0.35], [s * 0.85, -s * 0.35], [0, s * 1.05]], a);
    poly(ctx, [[-s * 0.4, -s * 0.95], [0, -s * 0.35], [s * 0.4, -s * 0.95]], "#ffffff");
    line(ctx, -s * 0.85, -s * 0.35, s * 0.85, -s * 0.35, INK, s * 0.06);
  },
  train(ctx, s, c, a) {
    rect(ctx, -s * 1.15, -s * 0.55, s * 1.55, s * 1.05, c);
    rect(ctx, s * 0.42, -s * 1.05, s * 0.85, s * 1.55, a);
    rect(ctx, s * 0.58, -s * 0.85, s * 0.52, s * 0.52, "#caf0f8");
    rect(ctx, -s * 1.0, -s * 1.15, s * 0.42, s * 0.62, INK);
    circ(ctx, -s * 0.82, -s * 1.35, s * 0.24, "#ffffff");
    circ(ctx, -s * 0.55, -s * 1.62, s * 0.3, "#ffffff");
    circ(ctx, -s * 0.75, s * 0.72, s * 0.34, INK);
    circ(ctx, s * 0.05, s * 0.72, s * 0.34, INK);
    circ(ctx, s * 0.85, s * 0.72, s * 0.34, INK);
    circ(ctx, -s * 0.75, s * 0.72, s * 0.15, "#ffd93f");
    circ(ctx, s * 0.05, s * 0.72, s * 0.15, "#ffd93f");
    circ(ctx, s * 0.85, s * 0.72, s * 0.15, "#ffd93f");
    starPath(ctx, -s * 0.38, -s * 0.05, s * 0.32, "#ffe66d");
  },
  cake(ctx, s, c, a) {
    rect(ctx, -s * 0.95, s * 0.15, s * 1.9, s * 0.8, c);
    rect(ctx, -s * 0.72, -s * 0.55, s * 1.44, s * 0.72, a);
    for (let i = 0; i < 5; i++)
      circ(ctx, -s * 0.72 + i * s * 0.36, -s * 0.55, s * 0.17, "#ffffff");
    for (let i = -1; i <= 1; i++) {
      line(ctx, i * s * 0.42, -s * 0.72, i * s * 0.42, -s * 1.18, "#ffffff", s * 0.13);
      ell(ctx, i * s * 0.42, -s * 1.34, s * 0.13, s * 0.22, "#ffb703");
    }
    circ(ctx, -s * 0.5, s * 0.55, s * 0.15, "#ef476f");
    circ(ctx, s * 0.1, s * 0.55, s * 0.15, "#ef476f");
    circ(ctx, s * 0.65, s * 0.55, s * 0.15, "#ef476f");
  },
  lollipop(ctx, s, c, a) {
    line(ctx, 0, s * 0.3, 0, s * 1.35, "#ffffff", s * 0.14);
    circ(ctx, 0, -s * 0.35, s * 0.88, c);
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.6, 0, Math.PI * 1.5);
    ctx.strokeStyle = a; ctx.lineWidth = s * 0.24; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.3, Math.PI, Math.PI * 2.6);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = s * 0.2; ctx.stroke();
    circ(ctx, 0, -s * 0.35, s * 0.16, a);
  },
  bell(ctx, s, c, a) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.72, -s * 0.85, 0, -s * 0.85);
    ctx.quadraticCurveTo(s * 0.72, -s * 0.85, s * 0.72, s * 0.55);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    rect(ctx, -s * 0.88, s * 0.5, s * 1.76, s * 0.3, a);
    circ(ctx, 0, s * 1.02, s * 0.24, a);
    circ(ctx, 0, -s * 1.02, s * 0.18, a);
    starPath(ctx, 0, -s * 0.12, s * 0.34, "#fff3d6");
  },
  dino(ctx, s, c, a) {
    ell(ctx, -s * 0.1, s * 0.25, s * 0.95, s * 0.62, c);
    poly(ctx, [[-s * 0.95, s * 0.1], [-s * 1.65, -s * 0.35], [-s * 0.85, s * 0.62]], c);
    ell(ctx, s * 0.85, -s * 0.55, s * 0.5, s * 0.4, c);
    ell(ctx, s * 1.18, -s * 0.38, s * 0.34, s * 0.24, "#fff3d6");
    eye(ctx, s * 0.82, -s * 0.68, s * 0.14);
    for (let i = 0; i < 4; i++)
      poly(ctx, [[-s * 0.75 + i * s * 0.42, -s * 0.28], [-s * 0.55 + i * s * 0.42, -s * 0.78],
                 [-s * 0.32 + i * s * 0.42, -s * 0.3]], a);
    rect(ctx, -s * 0.55, s * 0.68, s * 0.34, s * 0.55, c);
    rect(ctx, s * 0.35, s * 0.68, s * 0.34, s * 0.55, c);
    ell(ctx, -s * 0.05, s * 0.48, s * 0.55, s * 0.36, "#fff3d6");
    circ(ctx, -s * 0.45, s * 0.05, s * 0.16, a);
    circ(ctx, s * 0.25, -s * 0.05, s * 0.13, a);
  },
  egg(ctx, s, c, a) {
    ell(ctx, 0, 0, s * 0.72, s * 0.95, c);
    circ(ctx, -s * 0.3, -s * 0.35, s * 0.2, a);
    circ(ctx, s * 0.32, s * 0.1, s * 0.24, a);
    circ(ctx, -s * 0.18, s * 0.55, s * 0.16, a);
    poly(ctx, [[-s * 0.5, -s * 0.72], [-s * 0.2, -s * 0.45], [s * 0.08, -s * 0.78],
               [s * 0.34, -s * 0.48], [s * 0.52, -s * 0.7], [s * 0.45, -s * 1.0],
               [-s * 0.42, -s * 1.0]], "#fff3d6");
  },
  palm(ctx, s, c, a) {
    ctx.beginPath(); ctx.moveTo(0, s * 1.2);
    ctx.quadraticCurveTo(s * 0.25, s * 0.2, s * 0.05, -s * 0.55);
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = s * 0.3; ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const ang = Math.PI * (0.08 + i * 0.21);
      ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.55);
      ctx.quadraticCurveTo(Math.cos(ang) * s * 0.9, -s * 0.55 - Math.sin(ang) * s * 0.85,
                           Math.cos(ang) * s * 1.35, -s * 0.35 - Math.sin(ang) * s * 0.45);
      ctx.strokeStyle = c; ctx.lineWidth = s * 0.22; ctx.stroke();
    }
    circ(ctx, -s * 0.18, -s * 0.42, s * 0.2, a);
    circ(ctx, s * 0.28, -s * 0.38, s * 0.2, a);
  },
  mushroom(ctx, s, c, a) {
    rect(ctx, -s * 0.34, -s * 0.05, s * 0.68, s * 1.0, "#fff3d6");
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 1.02, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    circ(ctx, -s * 0.48, -s * 0.55, s * 0.2, "#ffffff");
    circ(ctx, s * 0.15, -s * 0.8, s * 0.24, "#ffffff");
    circ(ctx, s * 0.62, -s * 0.38, s * 0.16, a);
    eye(ctx, -s * 0.16, s * 0.42, s * 0.11);
    eye(ctx, s * 0.16, s * 0.42, s * 0.11);
  },
  snowman(ctx, s, c, a) {
    circ(ctx, 0, s * 0.62, s * 0.72, "#ffffff");
    circ(ctx, 0, -s * 0.42, s * 0.52, "#ffffff");
    rect(ctx, -s * 0.52, -s * 1.28, s * 1.04, s * 0.2, INK);
    rect(ctx, -s * 0.36, -s * 1.72, s * 0.72, s * 0.48, INK);
    rect(ctx, -s * 0.36, -s * 1.38, s * 0.72, s * 0.16, c);
    poly(ctx, [[0, -s * 0.42], [s * 0.62, -s * 0.3], [0, -s * 0.22]], "#fb8b24");
    eye(ctx, -s * 0.2, -s * 0.58, s * 0.09);
    circ(ctx, 0, s * 0.42, s * 0.11, a);
    circ(ctx, 0, s * 0.78, s * 0.11, a);
    rect(ctx, -s * 0.55, -s * 0.02, s * 1.1, s * 0.26, c);
    line(ctx, -s * 0.62, s * 0.35, -s * 1.25, -s * 0.15, "#6d3b1a", s * 0.1);
    line(ctx, s * 0.62, s * 0.35, s * 1.25, -s * 0.3, "#6d3b1a", s * 0.1);
  },
  pine(ctx, s, c, a) {
    rect(ctx, -s * 0.13, s * 0.75, s * 0.26, s * 0.5, "#6d3b1a");
    poly(ctx, [[-s * 0.95, s * 0.85], [0, -s * 0.25], [s * 0.95, s * 0.85]], c);
    poly(ctx, [[-s * 0.78, s * 0.25], [0, -s * 0.85], [s * 0.78, s * 0.25]], c);
    poly(ctx, [[-s * 0.55, -s * 0.35], [0, -s * 1.4], [s * 0.55, -s * 0.35]], c);
    for (const [x, y] of [[-0.4, 0.55], [0.35, 0.35], [0, -0.15], [-0.25, -0.55], [0.28, -0.8]])
      circ(ctx, x * s, y * s, s * 0.13, a);
    starPath(ctx, 0, -s * 1.52, s * 0.26, "#ffd93f");
  },
  house(ctx, s, c, a) {
    rect(ctx, -s * 0.8, -s * 0.1, s * 1.6, s * 1.1, "#fff3d6");
    poly(ctx, [[-s * 1.02, -s * 0.08], [0, -s * 1.05], [s * 1.02, -s * 0.08]], c);
    rect(ctx, -s * 0.24, s * 0.32, s * 0.48, s * 0.68, a);
    circ(ctx, s * 0.12, s * 0.66, s * 0.07, "#ffd93f");
    rect(ctx, -s * 0.68, s * 0.08, s * 0.36, s * 0.36, "#caf0f8");
    rect(ctx, s * 0.34, s * 0.08, s * 0.36, s * 0.36, "#caf0f8");
    rect(ctx, s * 0.42, -s * 1.0, s * 0.3, s * 0.55, "#8a5a33");
    circ(ctx, s * 0.58, -s * 1.22, s * 0.18, "#ffffff");
  },
  robot(ctx, s, c, a) {
    rect(ctx, -s * 0.72, -s * 0.95, s * 1.44, s * 1.05, c, s * 0.22);
    rect(ctx, -s * 0.58, s * 0.18, s * 1.16, s * 0.85, a, s * 0.16);
    line(ctx, 0, -s * 0.95, 0, -s * 1.35, INK, s * 0.09);
    circ(ctx, 0, -s * 1.45, s * 0.17, "#ef476f");
    eye(ctx, -s * 0.34, -s * 0.5, s * 0.2);
    eye(ctx, s * 0.34, -s * 0.5, s * 0.2);
    rect(ctx, -s * 0.36, -s * 0.14, s * 0.72, s * 0.18, INK);
    for (let i = 0; i < 3; i++)
      circ(ctx, -s * 0.34 + i * s * 0.34, s * 0.55, s * 0.13, ["#ef476f", "#ffd93f", "#06d6a0"][i]);
    line(ctx, -s * 0.72, s * 0.3, -s * 1.15, s * 0.85, c, s * 0.24);
    line(ctx, s * 0.72, s * 0.3, s * 1.15, s * 0.85, c, s * 0.24);
    circ(ctx, -s * 1.18, s * 0.9, s * 0.18, a);
    circ(ctx, s * 1.18, s * 0.9, s * 0.18, a);
  },
  fox(ctx, s, c, a) {
    ell(ctx, -s * 0.15, s * 0.35, s * 0.85, s * 0.55, c);
    poly(ctx, [[-s * 0.85, s * 0.15], [-s * 1.6, -s * 0.45], [-s * 1.35, s * 0.55], [-s * 0.8, s * 0.7]], c);
    poly(ctx, [[-s * 1.6, -s * 0.45], [-s * 1.28, -s * 0.18], [-s * 1.42, s * 0.28]], "#fff3d6");
    circ(ctx, s * 0.72, -s * 0.3, s * 0.52, c);
    poly(ctx, [[s * 0.35, -s * 0.68], [s * 0.3, -s * 1.3], [s * 0.72, -s * 0.82]], c);
    poly(ctx, [[s * 0.85, -s * 0.78], [s * 1.12, -s * 1.32], [s * 1.18, -s * 0.62]], c);
    poly(ctx, [[s * 0.42, -s * 0.18], [s * 1.18, -s * 0.28], [s * 0.95, s * 0.28], [s * 0.5, s * 0.22]], "#fff3d6");
    circ(ctx, s * 1.12, -s * 0.12, s * 0.11, INK);
    eye(ctx, s * 0.66, -s * 0.42, s * 0.12);
    rect(ctx, -s * 0.55, s * 0.72, s * 0.26, s * 0.5, c);
    rect(ctx, s * 0.3, s * 0.72, s * 0.26, s * 0.5, c);
    circ(ctx, -s * 0.2, s * 0.2, s * 0.15, a);
  },
  flower(ctx, s, c, a) {
    line(ctx, 0, s * 0.15, 0, s * 1.25, "#2a9d8f", s * 0.14);
    ell(ctx, -s * 0.38, s * 0.75, s * 0.42, s * 0.2, "#2a9d8f", -0.6);
    ell(ctx, s * 0.38, s * 0.95, s * 0.42, s * 0.2, "#2a9d8f", 0.6);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      ell(ctx, Math.cos(ang) * s * 0.55, -s * 0.45 + Math.sin(ang) * s * 0.55,
          s * 0.42, s * 0.3, c, ang);
    }
    circ(ctx, 0, -s * 0.45, s * 0.4, a);
    eye(ctx, -s * 0.15, -s * 0.52, s * 0.1);
    eye(ctx, s * 0.15, -s * 0.52, s * 0.1);
  },
};

export const PROP_KINDS = Object.keys(PAINTERS);

// Draw one prop with optional mutation dressing (crown / badge / stripes / glow).
export function drawProp(ctx, kind, x, y, s, color, alt, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.tilt) ctx.rotate(opts.tilt);
  if (opts.glow) {
    const g = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 1.9);
    g.addColorStop(0, "rgba(255,240,150,0.85)");
    g.addColorStop(1, "rgba(255,240,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.9, 0, Math.PI * 2); ctx.fill();
  }
  ink(ctx, s);
  (PAINTERS[kind] || PAINTERS.star)(ctx, s, color, alt);
  if (opts.stripes) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.95, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "rgba(29,16,51,0.55)";
    for (let i = -2; i <= 2; i++) ctx.fillRect(-s, i * s * 0.42 - s * 0.11, s * 2, s * 0.22);
    ctx.restore();
    ink(ctx, s);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.95, 0, Math.PI * 2); ctx.stroke();
  }
  if (opts.crown) {
    poly(ctx, [[-s * 0.55, -s * 1.05], [-s * 0.55, -s * 1.6], [-s * 0.18, -s * 1.28],
               [0, -s * 1.72], [s * 0.2, -s * 1.28], [s * 0.55, -s * 1.6], [s * 0.55, -s * 1.05]], "#ffd93f");
    circ(ctx, 0, -s * 1.28, s * 0.13, "#ef476f");
  }
  if (opts.badge) {
    circ(ctx, s * 0.72, -s * 0.78, s * 0.42, "#ffffff");
    ctx.fillStyle = INK;
    ctx.font = `900 ${s * 0.62}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(opts.badge, s * 0.72, -s * 0.76);
  }
  ctx.restore();
}
