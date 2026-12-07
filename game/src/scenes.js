// The two rooms: where each hotspot sits, where Odile stands to use it, the floor she can walk on,
// and the parts of each scene that change as the story moves (fish, shed door, gull, lamp light).
import { seededRandom } from './rng.js';
import { paintShape, inkLine, glow } from './paint.js';
import { drawMarrow, drawGull } from './actors.js';
import { drawItemIcon } from './items.js';

export const SCENES = {
  wharf: {
    title: 'Gannet Wharf',
    floor: { minX: 60, maxX: 1150, minY: 500, maxY: 608 },
    start: { x: 520, y: 560 },
    depth: (y) => 1.12 + (y - 500) * 0.002,
    hotspots: [
      { id: 'shed', name: 'keeper\'s shed', kind: 'use', rect: [80, 300, 170, 200], walk: [200, 528], dynamicKind: (s) => (s.flags.shedOpen && s.flags.shelfFull ? 'take' : 'use') },
      { id: 'notice', name: 'noticeboard', kind: 'read', rect: [288, 298, 96, 74], walk: [336, 520] },
      { id: 'rack', name: 'herring on the rack', kind: 'take', rect: [424, 330, 112, 100], walk: [470, 540], visible: (s) => s.flags.herringOnRack },
      { id: 'marrow', name: 'Marrow', kind: 'talk', rect: [620, 290, 110, 120], walk: [540, 560] },
      { id: 'bell', name: 'harbour bell', kind: 'use', rect: [850, 300, 80, 90], walk: [860, 530] },
      { id: 'door', name: 'lighthouse door', kind: 'exit', rect: [986, 326, 50, 80], walk: [1010, 506] },
    ],
  },
  lamp: {
    title: 'The Lamp Room',
    floor: { minX: 150, maxX: 1180, minY: 520, maxY: 608 },
    start: { x: 200, y: 570 },
    depth: (y) => 1.18 + (y - 520) * 0.002,
    hotspots: [
      { id: 'stairs', name: 'stairs down', kind: 'exit', rect: [20, 470, 120, 150], walk: [170, 570] },
      { id: 'log', name: 'keeper\'s logbook', kind: 'read', rect: [200, 392, 150, 44], walk: [280, 556] },
      { id: 'scope', name: 'telescope', kind: 'look', rect: [436, 326, 132, 66], walk: [490, 546] },
      { id: 'lamp', name: 'great lamp', kind: 'use', rect: [560, 200, 160, 190], walk: [640, 552] },
      { id: 'gull', name: 'Sixpence the gull', kind: 'talk', rect: [960, 140, 110, 80], walk: [990, 560], dynamicRect: (s) => (s.flags.gullOnNest ? null : [1150, 140, 110, 70]) },
    ],
  },
};

/** The hotspots of a scene that are there right now, with their current rectangle and kind. */
export function liveHotspots(story) {
  return SCENES[story.scene].hotspots
    .filter((h) => !h.visible || h.visible(story))
    .map((h) => ({ ...h, rect: (h.dynamicRect && h.dynamicRect(story)) || h.rect, kind: h.dynamicKind ? h.dynamicKind(story) : h.kind }));
}

/** The hotspot under a point, topmost first. */
export function hotspotAt(story, x, y) {
  const spots = liveHotspots(story);
  for (let i = spots.length - 1; i >= 0; i--) {
    const [rx, ry, rw, rh] = spots[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spots[i];
  }
  return null;
}

/** Keeps a target point on the walkable floor. */
export function clampToFloor(story, x, y) {
  const fl = SCENES[story.scene].floor;
  return { x: Math.max(fl.minX, Math.min(fl.maxX, x)), y: Math.max(fl.minY, Math.min(fl.maxY, y)) };
}

/** Draws the parts of the wharf that change: the herring, the shed door, Marrow, fog, and the beam once lit. */
export function drawWharfLive(ctx, story, time, talkingWho) {
  const rand = seededRandom(404);
  const f = story.flags;
  // Herring on the rack, swinging.
  if (f.herringOnRack) {
    ctx.save();
    ctx.translate(480, 342);
    ctx.rotate(Math.sin(time * 1.3) * 0.08);
    inkLine(ctx, rand, 0, 0, 0, 18, '#c9b48a', 1.4, 0.9);
    ctx.rotate(Math.PI / 2);
    drawItemIcon(ctx, 'herring', 46, 0);
    ctx.restore();
  }
  // Shed door: shut with a padlock, or swung open on the shelf.
  if (!f.shedOpen) {
    paintShape(ctx, rand, [[112, 500], [112, 330], [208, 330], [208, 500]], '#3f4f55', { texture: ['#4f6268', '#33424a'], dabCount: 40 });
    inkLine(ctx, rand, 112, 380, 208, 380, '#232c30', 2, 0.6);
    inkLine(ctx, rand, 112, 450, 208, 450, '#232c30', 2, 0.6);
    paintShape(ctx, rand, [[194, 410], [194, 392], [210, 392], [210, 410]], '#c9a04a', { inkWidth: 1.4 });
    ctx.strokeStyle = '#8a7040';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(202, 391, 6, Math.PI, 0);
    ctx.stroke();
  } else {
    paintShape(ctx, rand, [[112, 330], [112, 500], [208, 500], [208, 330]], '#17130f', { texture: ['#2a2018'], dabCount: 20 });
    paintShape(ctx, rand, [[112, 500], [112, 330], [70, 344], [70, 490]], '#3f4f55', { texture: ['#4f6268'], dabCount: 14 });
    inkLine(ctx, rand, 118, 420, 204, 420, '#5a4030', 4, 1);
    if (f.shelfFull) {
      drawItemIcon(ctx, 'oil', 140, 396);
      drawItemIcon(ctx, 'wick', 182, 404);
    }
  }
  // Bell, swaying a little after a ring.
  ctx.save();
  ctx.translate(880, 308);
  ctx.rotate(Math.sin(time * 2) * 0.04);
  paintShape(ctx, rand, [[-22, 60], [-18, 20], [-10, 4], [10, 4], [18, 20], [22, 60]], '#c08a3a', { texture: ['#dca452', '#8a5e24'], dabCount: 14, dabSize: 6 });
  inkLine(ctx, rand, 0, 0, 0, 6, '#2a1d17', 3, 1);
  ctx.restore();
  // Marrow.
  drawMarrow(ctx, time, story.marrowMood, talkingWho === 'marrow');
  // The lighthouse lamp: dead, or turning with a sweeping beam.
  if (f.lampLit) {
    glow(ctx, 1010, 86, 140, 'rgba(255,220,140,0.95)');
    const a = time * 0.8;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.42 + 0.1 * Math.sin(time * 2);
    ctx.fillStyle = '#ffe3a0';
    ctx.beginPath();
    ctx.moveTo(1010, 86);
    const len = 1400;
    const dir = Math.cos(a) > 0 ? 1 : -1;
    const spread = 0.08 + Math.abs(Math.sin(a)) * 0.12;
    ctx.lineTo(1010 + dir * len, 86 - len * spread);
    ctx.lineTo(1010 + dir * len, 86 + len * spread);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // The Halcyon, safe, her lamps lit.
    paintShape(ctx, rand, [[1110, 372], [1210, 372], [1224, 358], [1098, 358]], '#24202e', { inkWidth: 1.6 });
    paintShape(ctx, rand, [[1128, 358], [1128, 334], [1176, 334], [1184, 358]], '#3a3448', { inkWidth: 1.6 });
    inkLine(ctx, rand, 1150, 334, 1150, 306, '#24202e', 2.4, 1);
    for (const x of [1138, 1152, 1166]) glow(ctx, x, 346, 12, 'rgba(255,210,120,0.95)');
  }
  // Drifting fog bands over the water.
  ctx.save();
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#e8e0f0';
    const x = ((time * (12 + i * 6) + i * 400) % 1800) - 300;
    ctx.beginPath();
    ctx.ellipse(x, 430 + i * 10, 300, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws the parts of the lamp room that change: the great lens, its flame, and Sixpence. */
export function drawLampLive(ctx, story, time, gullEating) {
  const rand = seededRandom(505);
  const f = story.flags;
  // The great lens: a beehive of glass prisms in a brass cage, the room's focal point.
  const lit = f.lampLit;
  if (lit) glow(ctx, 640, 290, 380, 'rgba(255,214,130,0.9)');
  else glow(ctx, 640, 290, 160, 'rgba(150,180,230,0.18)');
  const rows = 7;
  for (let i = 0; i < rows; i++) {
    const y0 = 206 + i * 25;
    const bulge = Math.sin(((i + 0.5) / rows) * Math.PI);
    const half = 48 + bulge * 26;
    const cols = 6;
    for (let c = 0; c < cols; c++) {
      const x0 = 640 - half + (c * 2 * half) / cols;
      const x1 = x0 + (2 * half) / cols;
      const shade = (c + i) % 2 === 0;
      const fill = lit ? (shade ? '#fff1c0' : '#ffd88a') : shade ? '#71839e' : '#4d5b74';
      paintShape(ctx, rand, [[x0, y0], [x1, y0], [x1 - 1, y0 + 24], [x0 + 1, y0 + 24]], fill, { ink: lit ? '#a8742a' : '#232a38', inkWidth: 1.2, wobble: 0.4 });
      if (!lit && c === 1) inkLine(ctx, rand, x0 + 4, y0 + 4, x1 - 6, y0 + 10, '#dfe9f6', 2, 0.45);
    }
  }
  // Brass cage: crown, ribs and base ring.
  paintShape(ctx, rand, [[586, 206], [694, 206], [672, 186], [608, 186]], '#b8893c', { texture: ['#d8a84e', '#8a6224'], dabCount: 12, dabSize: 5 });
  paintShape(ctx, rand, [[628, 186], [652, 186], [646, 172], [634, 172]], '#b8893c', {});
  paintShape(ctx, rand, [[572, 382], [708, 382], [700, 394], [580, 394]], '#b8893c', { texture: ['#d8a84e', '#8a6224'], dabCount: 12, dabSize: 5 });
  for (const x of [596, 640, 684]) inkLine(ctx, rand, x, 206, x + (x - 640) * 0.25, 382, '#8a6224', 3, 0.85);
  // Wick and oil, visible through the lens's open door.
  paintShape(ctx, rand, [[620, 336], [660, 336], [662, 370], [618, 370]], f.lampOil ? '#b88a3a' : '#2a2530', { inkWidth: 1.4 });
  if (f.lampWick) inkLine(ctx, rand, 640, 336, 640, 316, '#efe7d2', 5, 1);
  else inkLine(ctx, rand, 640, 336, 640, 326, '#1a1414', 5, 1);
  if (lit) {
    const flick = Math.sin(time * 12) * 2;
    glow(ctx, 640, 300, 50, 'rgba(255,170,60,1)');
    paintShape(ctx, rand, [[632, 312], [640, 284 + flick], [648, 312]], '#fff0b0', { ink: null });
  }
  // Sixpence's nest on the rafter, glinting while the key is still in it.
  paintShape(ctx, rand, [[950, 214], [1070, 214], [1060, 196], [960, 196]], '#8a7a5a', { texture: ['#a89470', '#6a5a3e', '#c9b48a'], dabCount: 30, dabSize: 5 });
  if (f.gullOnNest) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * 5);
    glow(ctx, 1052, 202, 18, 'rgba(255,220,120,0.9)', twinkle);
  }
  drawGull(ctx, time, f.gullOnNest, gullEating > 0);
}
