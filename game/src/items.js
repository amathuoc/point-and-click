// The things Odile can carry, each with a name, a one-line look text and a small painted icon.
import { seededRandom } from './rng.js';
import { paintShape, inkLine, glow } from './paint.js';

export const ITEMS = {
  matches: { name: 'damp matches', look: 'The keeper\'s matches. The fog has got into every one of them.' },
  herring: { name: 'smoked herring', look: 'Smoked herring, stiff as a boot and twice as fragrant.' },
  key: { name: 'brass key', look: 'A brass key stamped KEEPER. Still warm from a gull\'s belly feathers.' },
  oil: { name: 'flask of lamp oil', look: 'Whale-free lamp oil, the good kind. It sloshes hopefully.' },
  wick: { name: 'cotton wick', look: 'A coil of fresh cotton wick, thick as my thumb.' },
  ember: { name: 'ember tin', look: 'One of Marrow\'s pipe coals, glowing in a tobacco tin. It hums when I hold it near my ear.' },
};

/** Paints an item's icon centred at (cx, cy) inside a slot about 60 pixels across. */
export function drawItemIcon(ctx, id, cx, cy, time = 0) {
  const rand = seededRandom(id.length * 97 + 5);
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'matches') {
    paintShape(ctx, rand, [[-20, -12], [20, -12], [20, 12], [-20, 12]], '#c9473a', { texture: ['#e0614c', '#9a3328'], dabCount: 10, dabSize: 4, wobble: 0.5 });
    paintShape(ctx, rand, [[-14, -6], [14, -6], [14, 6], [-14, 6]], '#f0dfb4', { wobble: 0.4, inkWidth: 1 });
    for (const dx of [-8, 0, 8]) {
      inkLine(ctx, rand, dx, -12, dx + 2, -24, '#e8d6a8', 3, 1);
      ctx.fillStyle = '#5a6a8a';
      ctx.beginPath();
      ctx.arc(dx + 2, -25, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(160,200,230,0.8)';
    ctx.beginPath();
    ctx.arc(14, 10, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'herring') {
    paintShape(ctx, rand, [[-24, 0], [-10, -9], [12, -8], [20, -2], [30, -11], [28, 0], [30, 11], [20, 2], [12, 8], [-10, 9]], '#c88b4a', { texture: ['#e0a65c', '#9a6430'], dabCount: 14, dabSize: 4, wobble: 0.6 });
    ctx.fillStyle = '#1c1722';
    ctx.beginPath();
    ctx.arc(-16, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) inkLine(ctx, rand, -6 + i * 6, -6, -4 + i * 6, 6, '#7a4a22', 1, 0.6);
  } else if (id === 'key') {
    ctx.rotate(-0.5);
    paintShape(ctx, rand, [[-26, -9], [-8, -9], [-8, 9], [-26, 9]], '#d9a740', { wobble: 0.5 });
    ctx.fillStyle = '#2a2230';
    ctx.beginPath();
    ctx.arc(-17, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    paintShape(ctx, rand, [[-8, -3], [24, -3], [24, 3], [-8, 3]], '#d9a740', { wobble: 0.3 });
    paintShape(ctx, rand, [[14, 3], [14, 11], [19, 11], [19, 3]], '#d9a740', { wobble: 0.3 });
    paintShape(ctx, rand, [[22, 3], [22, 9], [26, 9], [26, 3]], '#d9a740', { wobble: 0.3 });
  } else if (id === 'oil') {
    paintShape(ctx, rand, [[-16, 22], [-18, -4], [-6, -14], [-6, -24], [6, -24], [6, -14], [18, -4], [16, 22]], '#4f7a5a', { texture: ['#6a9a74', '#3a5a42'], dabCount: 12, dabSize: 5, wobble: 0.6 });
    paintShape(ctx, rand, [[-10, 4], [10, 4], [10, 16], [-10, 16]], '#efe0bb', { wobble: 0.4, inkWidth: 1 });
    inkLine(ctx, rand, -6, 10, 6, 10, '#5a3a22', 1.4, 0.9);
    paintShape(ctx, rand, [[-7, -24], [7, -24], [7, -29], [-7, -29]], '#8a5a30', { wobble: 0.3 });
  } else if (id === 'wick') {
    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle = r % 2 ? '#efe7d2' : '#d8ccb0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 6 - r * 6, 20 - r * 2, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    inkLine(ctx, rand, 16, -14, 26, -24, '#efe7d2', 4, 1);
    inkLine(ctx, rand, 26, -24, 28, -26, '#3a2a22', 4, 1);
  } else if (id === 'ember') {
    paintShape(ctx, rand, [[-22, 4], [-22, -6], [22, -6], [22, 4], [20, 14], [-20, 14]], '#7a7f8c', { texture: ['#9aa0ad', '#5a5f6b'], dabCount: 10, dabSize: 5, wobble: 0.4 });
    const pulse = 0.7 + Math.sin(time * 4) * 0.25;
    glow(ctx, 0, -6, 30, 'rgba(255,150,60,0.95)', pulse);
    paintShape(ctx, rand, [[-8, -6], [-4, -12], [6, -12], [9, -6]], '#ff8a3a', { inkWidth: 1, wobble: 0.3 });
  }
  ctx.restore();
}
