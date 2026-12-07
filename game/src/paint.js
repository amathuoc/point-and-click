// Brush tools for the hand-painted look: soft washes, jittered gouache strokes, inked outlines
// that wobble like a pen line, and a paper grain laid over everything.
import { between } from './rng.js';

/** A vertical wash of colour stops over a rectangle. */
export function washVertical(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft round glow, used for lamps, embers and the moon behind fog. */
export function glow(ctx, x, y, r, colour, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Many short translucent dabs inside a rectangle: the gouache texture of every large area. */
export function dabs(ctx, rand, x, y, w, h, colours, count, size = 14, alpha = 0.18) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const len = between(rand, size * 0.6, size * 1.8);
    const ang = between(rand, -0.35, 0.35);
    ctx.globalAlpha = alpha * between(rand, 0.5, 1.2);
    ctx.strokeStyle = colours[Math.floor(rand() * colours.length)];
    ctx.lineWidth = between(rand, size * 0.25, size * 0.6);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ang) * len / 2, py - Math.sin(ang) * len / 2);
    ctx.lineTo(px + Math.cos(ang) * len / 2, py + Math.sin(ang) * len / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Traces a closed polygon whose edges wobble a little, the way a brush never quite follows a ruler. */
export function wobblyPath(ctx, rand, points, wobble = 2.5) {
  ctx.beginPath();
  points.forEach(([px, py], i) => {
    const jx = px + between(rand, -wobble, wobble);
    const jy = py + between(rand, -wobble, wobble);
    if (i === 0) ctx.moveTo(jx, jy);
    else ctx.lineTo(jx, jy);
  });
  ctx.closePath();
}

/** Fills a wobbly shape, then textures it with dabs clipped inside it, then inks its edge. */
export function paintShape(ctx, rand, points, fill, opts = {}) {
  const { texture = [], ink = '#1c1722', inkWidth = 2.2, dabCount = 60, dabSize = 10, wobble = 2 } = opts;
  wobblyPath(ctx, rand, points, wobble);
  ctx.fillStyle = fill;
  ctx.fill();
  if (texture.length) {
    ctx.save();
    wobblyPath(ctx, rand, points, 0);
    ctx.clip();
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    dabs(ctx, rand, minX, minY, Math.max(...xs) - minX, Math.max(...ys) - minY, texture, dabCount, dabSize, 0.22);
    ctx.restore();
  }
  if (ink) inkOutline(ctx, rand, points, ink, inkWidth);
}

/** Inks the edge of a polygon twice with a slight offset, giving the doubled pen line of a sketchbook. */
export function inkOutline(ctx, rand, points, ink = '#1c1722', width = 2.2) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = pass === 0 ? 0.85 : 0.35;
    ctx.lineWidth = pass === 0 ? width : width * 0.6;
    wobblyPath(ctx, rand, points, 1.4);
    ctx.stroke();
  }
  ctx.restore();
}

/** A single inked line with wobble, for planks, ropes and cracks. */
export function inkLine(ctx, rand, x1, y1, x2, y2, ink = '#1c1722', width = 1.6, alpha = 0.7) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const mx = (x1 + x2) / 2 + between(rand, -2, 2);
  const my = (y1 + y2) / 2 + between(rand, -2, 2);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  ctx.restore();
}

/** Lays a fine paper grain and a vignette over a finished painting. */
export function paperGrain(ctx, rand, w, h, strength = 0.06) {
  ctx.save();
  for (let i = 0; i < 9000; i++) {
    ctx.globalAlpha = strength * rand();
    ctx.fillStyle = rand() < 0.5 ? '#fff6e0' : '#120d18';
    ctx.fillRect(rand() * w, rand() * h, 1.4, 1.4);
  }
  ctx.restore();
  const v = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8,6,16,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

/** An offscreen canvas of the given size and its 2D context. */
export function makeLayer(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}
