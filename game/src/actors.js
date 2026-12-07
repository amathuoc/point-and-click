// The cast, drawn with the same brush as the backdrops: Odile the lamplighter's apprentice,
// Marrow the old ferry-cat, and Sixpence the gull. Each reads by silhouette alone:
// Odile's tall pointed hood and hook-pole, Marrow's hunched sweater and pipe, the gull's long beak.
import { seededRandom } from './rng.js';
import { paintShape, inkLine, glow } from './paint.js';
import { PALETTE } from './config.js';

/** Odile at (x, y) feet position, facing -1 or 1, walking phase t (0 when still), scale by depth. */
export function drawOdile(ctx, x, y, facing, walkT, scale, holdingLight = false) {
  const rand = seededRandom(77);
  const bob = walkT ? Math.abs(Math.sin(walkT * 9)) * 4 : 0;
  const stride = walkT ? Math.sin(walkT * 9) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(scale * facing, scale);

  // Shadow.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#0c0810';
  ctx.beginPath();
  ctx.ellipse(0, bob, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The hook-pole, carried over the shoulder, with its little unlit (or lit) lantern.
  inkLine(ctx, rand, -6, -60, 46, -186, '#3a2a1f', 4, 1);
  inkLine(ctx, rand, 46, -186, 58, -180, '#b8893c', 3, 1);
  inkLine(ctx, rand, 58, -180, 58, -164, '#b8893c', 2, 1);
  paintShape(ctx, rand, [[51, -164], [65, -164], [63, -146], [53, -146]], holdingLight ? '#ffd27a' : '#4a4f5e', { inkWidth: 1.4 });
  if (holdingLight) glow(ctx, 58, -155, 46, 'rgba(255,190,90,0.7)');

  // Boots and legs.
  paintShape(ctx, rand, [[-14 + stride, 0], [-16 + stride, -34], [-4 + stride, -34], [-2 + stride, 0]], '#2a2028', { inkWidth: 1.6, wobble: 0.5 });
  paintShape(ctx, rand, [[4 - stride, 0], [2 - stride, -34], [14 - stride, -34], [16 - stride, 0]], '#2a2028', { inkWidth: 1.6, wobble: 0.5 });

  // The flared coat.
  const sway = walkT ? Math.sin(walkT * 9) * 3 : 0;
  paintShape(ctx, rand, [[-30 + sway, -30], [-18, -96], [18, -96], [30 + sway, -30], [0, -24]], PALETTE.odileCoat, { texture: ['#e0704f', '#9a3d2e'], dabCount: 30, dabSize: 8, wobble: 0.6 });
  inkLine(ctx, rand, 0, -94, 0, -32, '#7a2e22', 1.4, 0.8);
  // Brass buttons.
  for (const by of [-84, -70, -56]) {
    ctx.fillStyle = '#e5b75a';
    ctx.beginPath();
    ctx.arc(4, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arm holding the pole.
  paintShape(ctx, rand, [[8, -92], [22, -70], [12, -60], [0, -84]], '#b14a35', { inkWidth: 1.4, wobble: 0.4 });

  // Face peeking from the hood.
  paintShape(ctx, rand, [[-10, -104], [12, -104], [14, -120], [-8, -122]], '#f0c9a4', { inkWidth: 1.2, wobble: 0.4 });
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(7, -113, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,110,100,0.55)';
  ctx.beginPath();
  ctx.arc(9, -107, 3, 0, Math.PI * 2);
  ctx.fill();

  // The tall pointed hood, Odile's signature shape, its tip bent back like a candle flame.
  paintShape(ctx, rand, [[-22, -96], [-20, -124], [-10, -150], [-18, -178], [-30, -192], [-6, -176], [10, -146], [20, -124], [22, -98], [10, -100], [12, -122], [-8, -126], [-10, -100]], PALETTE.odileHood, { texture: ['#3d4b75', '#222a44'], dabCount: 30, dabSize: 8, wobble: 0.6 });
  // A stripe of scarf.
  paintShape(ctx, rand, [[-20, -100], [22, -100], [20, -92], [-18, -92]], '#e8c873', { inkWidth: 1.2, wobble: 0.4 });

  ctx.restore();
}

/** Marrow on his crates: mood 'drowsy', 'content', 'cross' or 'pleased'; talking makes his jaw move. */
export function drawMarrow(ctx, time, mood, talking, hasPipe = true) {
  const rand = seededRandom(31);
  const x = 668, y = 404;
  const breathe = Math.sin(time * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y);

  // Tail curling over the crate edge.
  ctx.save();
  ctx.strokeStyle = '#6f6e75';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -10);
  ctx.quadraticCurveTo(70, 0, 60 + Math.sin(time * 2) * 5, 34);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Hunched body in a fisherman's sweater.
  paintShape(ctx, rand, [[-36, 0], [-40, -40 - breathe], [-20, -66 - breathe], [20, -66 - breathe], [40, -38 - breathe], [36, 0]], PALETTE.sweater, { texture: ['#4f8080', '#2c5050', '#5c9090'], dabCount: 40, dabSize: 6, wobble: 0.6 });
  for (let i = 0; i < 4; i++) inkLine(ctx, rand, -30 + i * 2, -14 - i * 12, 30 - i * 2, -14 - i * 12, '#203c3c', 1.2, 0.5);

  // Head.
  const hy = -86 - breathe;
  paintShape(ctx, rand, [[-26, hy + 22], [-30, hy - 4], [-24, hy - 26], [-14, hy - 14], [12, hy - 14], [22, hy - 28], [28, hy - 4], [24, hy + 22]], PALETTE.marrowFur, { texture: ['#a3a2a8', '#6f6e75'], dabCount: 30, dabSize: 6, wobble: 0.5 });
  // A battered sou'wester hat tipped over one ear.
  paintShape(ctx, rand, [[-34, hy - 12], [-6, hy - 34], [30, hy - 22], [34, hy - 14], [-30, hy - 4]], '#d6a73c', { texture: ['#e8bd55', '#a8812b'], dabCount: 12, wobble: 0.5 });

  // One good eye; the other a scar. Drowsy: half-shut. Cross: narrowed with a brow.
  const lid = mood === 'drowsy' ? 0.25 : mood === 'cross' ? 0.45 : 1;
  ctx.fillStyle = '#e8d36a';
  ctx.beginPath();
  ctx.ellipse(-10, hy + 2, 5, 5 * lid, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.ellipse(-10, hy + 2, 1.6, 4 * lid, 0, 0, Math.PI * 2);
  ctx.fill();
  if (mood === 'cross') inkLine(ctx, rand, -18, hy - 6, -2, hy - 2, PALETTE.ink, 2.2, 1);
  inkLine(ctx, rand, 6, hy - 4, 16, hy + 8, '#4a3a40', 2, 0.9);
  inkLine(ctx, rand, 16, hy - 4, 6, hy + 8, '#4a3a40', 1.4, 0.6);
  // Nose, mouth and whiskers.
  ctx.fillStyle = '#c98a8a';
  ctx.beginPath();
  ctx.arc(0, hy + 10, 2.6, 0, Math.PI * 2);
  ctx.fill();
  const jaw = talking ? Math.abs(Math.sin(time * 14)) * 4 : 0;
  inkLine(ctx, rand, -5, hy + 15 + jaw / 2, 5, hy + 15 + jaw / 2, PALETTE.ink, 1.4, 0.9);
  for (const s of [-1, 1]) for (const k of [0, 5]) inkLine(ctx, rand, s * 8, hy + 11 + k * 0.4, s * 30, hy + 7 + k, '#f2efe8', 1, 0.6);
  if (mood === 'pleased') inkLine(ctx, rand, -6, hy + 16, 6, hy + 16, '#c96a6a', 1.6, 0.8);

  // Pipe with an ember that never goes out, and a curl of smoke.
  if (hasPipe) {
    inkLine(ctx, rand, 4, hy + 16, 26, hy + 22, '#3a2418', 3, 1);
    paintShape(ctx, rand, [[24, hy + 22], [34, hy + 22], [34, hy + 8], [24, hy + 8]], '#4a2e1e', { inkWidth: 1.2, wobble: 0.3 });
    const pulse = 0.6 + Math.sin(time * 3) * 0.25;
    glow(ctx, 29, hy + 9, 20, 'rgba(255,150,60,0.9)', pulse);
    ctx.save();
    ctx.strokeStyle = 'rgba(230,225,240,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const sy = hy + 6 - i * 6;
      const sx = 29 + Math.sin(time * 1.4 + i * 0.6) * (3 + i * 0.8);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();
  }
  // Paws on the crate edge.
  paintShape(ctx, rand, [[-22, 2], [-20, -8], [-8, -8], [-8, 2]], '#a3a2a8', { inkWidth: 1.2, wobble: 0.3 });
  paintShape(ctx, rand, [[8, 2], [8, -8], [20, -8], [22, 2]], '#a3a2a8', { inkWidth: 1.2, wobble: 0.3 });
  ctx.restore();
}

/** Sixpence the gull; perched on the nest, or up on the far rafter once he has had his supper. */
export function drawGull(ctx, time, onNest, eating) {
  const rand = seededRandom(53);
  const x = onNest ? 1010 : 1200;
  const y = onNest ? 196 : 186;
  const peck = eating ? Math.max(0, Math.sin(time * 10)) * 8 : Math.sin(time * 1.2) > 0.92 ? 4 : 0;
  ctx.save();
  ctx.translate(x, y);
  if (!onNest) ctx.scale(0.8, 0.8);
  // Body and folded wing.
  paintShape(ctx, rand, [[-34, -6], [-10, -30], [24, -28], [40, -14], [30, 0], [-20, 2]], '#eeeae2', { texture: ['#ffffff', '#cfcac2'], dabCount: 20, dabSize: 6, wobble: 0.5 });
  paintShape(ctx, rand, [[-30, -10], [-4, -26], [26, -20], [6, -8]], '#7f8896', { texture: ['#98a1ae', '#5e6673'], dabCount: 14, dabSize: 5, wobble: 0.5 });
  paintShape(ctx, rand, [[-40, -12], [-30, -10], [-38, -2]], '#242830', { inkWidth: 1, wobble: 0.2 });
  // Head and long hooked beak, tipped with the red spot.
  ctx.save();
  ctx.translate(26, -30 + peck);
  paintShape(ctx, rand, [[-10, 4], [-8, -14], [8, -16], [14, -4], [8, 6]], '#f6f3ec', { wobble: 0.4, inkWidth: 1.6 });
  paintShape(ctx, rand, [[12, -6], [40, -2], [38, 2], [12, 2]], '#e8b33a', { wobble: 0.3, inkWidth: 1.2 });
  ctx.fillStyle = '#c4382e';
  ctx.beginPath();
  ctx.arc(32, 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(4, -6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // A greedy brow.
  inkLine(ctx, rand, -2, -11, 9, -9, PALETTE.ink, 1.6, 0.9);
  ctx.restore();
  // Legs.
  inkLine(ctx, rand, -4, 0, -6, 10, '#d8963a', 2, 1);
  inkLine(ctx, rand, 8, 0, 8, 10, '#d8963a', 2, 1);
  ctx.restore();
}
