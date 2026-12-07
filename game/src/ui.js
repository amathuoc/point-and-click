// The interface around the painting: the inventory strip, the hover label, the cursor that
// says what a click will do, the hotspot hints, and the title and ending cards.
import { seededRandom } from './rng.js';
import { inkLine, glow, dabs } from './paint.js';
import { drawItemIcon, ITEMS } from './items.js';
import { WIDTH, HEIGHT, STRIP_TOP, FONT, PALETTE } from './config.js';
import { wrapText } from './dialogue.js';

const SLOT = 76;
const SLOT_GAP = 12;
const SLOTS_LEFT = 300;

/** The rectangles of the five inventory slots. */
export function slotRects() {
  return Array.from({ length: 5 }, (_, i) => ({ i, x: SLOTS_LEFT + i * (SLOT + SLOT_GAP), y: STRIP_TOP + 10, w: SLOT, h: SLOT }));
}

/** The inventory strip: a driftwood shelf with Odile's things on it. */
export function drawInventoryStrip(ctx, story, time, hoverSlot, sceneTitle) {
  const rand = seededRandom(99);
  ctx.save();
  ctx.fillStyle = '#20161a';
  ctx.fillRect(0, STRIP_TOP, WIDTH, HEIGHT - STRIP_TOP);
  dabs(ctx, rand, 0, STRIP_TOP, WIDTH, HEIGHT - STRIP_TOP, ['#3a2a24', '#2a1d1a', '#4a362c'], 160, 22, 0.35);
  inkLine(ctx, rand, 0, STRIP_TOP + 1, WIDTH, STRIP_TOP + 1, '#c49a5a', 2, 0.6);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillStyle = '#c9b48a';
  ctx.textAlign = 'left';
  ctx.fillText('ODILE\'S POCKETS', 40, STRIP_TOP + 36);
  ctx.font = `italic 15px ${FONT}`;
  ctx.fillStyle = '#9c8a6c';
  ctx.fillText(sceneTitle, 40, STRIP_TOP + 60);
  for (const r of slotRects()) {
    const id = story.inventory[r.i];
    const selected = id && story.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,207,138,0.28)' : 'rgba(10,8,12,0.45)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffcf8a' : r.i === hoverSlot ? '#e8d3a8' : 'rgba(200,170,120,0.35)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, time);
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = '#7a6a52';
    ctx.fillText(String(r.i + 1), r.x + 6, r.y + 15);
  }
  // Controls, always in view.
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = '#b8a47e';
  ctx.textAlign = 'right';
  ctx.fillText('Left-click: walk, take, talk, use   ·   Right-click: look', WIDTH - 36, STRIP_TOP + 34);
  ctx.fillText('1-5: pick an item   ·   Tab / Enter: hotspots   ·   H: show hotspots', WIDTH - 36, STRIP_TOP + 58);
  // The name of what is in hand, or under the mouse in the strip.
  const label = hoverSlot >= 0 && story.inventory[hoverSlot] ? ITEMS[story.inventory[hoverSlot]].name : story.selected ? `holding: ${ITEMS[story.selected].name}` : '';
  if (label) {
    ctx.textAlign = 'left';
    ctx.font = `italic 16px ${FONT}`;
    ctx.fillStyle = '#ffcf8a';
    ctx.fillText(label, SLOTS_LEFT + 5 * (SLOT + SLOT_GAP) + 4, STRIP_TOP + 84);
  }
  ctx.restore();
}

/** Glowing dotted rims around every live hotspot, with their names, shown while H is held or toggled. */
export function drawHotspotHints(ctx, spots, time) {
  ctx.save();
  for (const s of spots) {
    const [x, y, w, h] = s.rect;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -time * 20;
    ctx.strokeStyle = 'rgba(255,214,140,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    glow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.6, 'rgba(255,200,120,0.18)');
    ctx.font = `bold 13px ${FONT}`;
    const tw = ctx.measureText(s.name).width + 14;
    ctx.fillStyle = 'rgba(20,16,30,0.8)';
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - tw / 2, y - 22, tw, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe3b0';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + w / 2, y - 7);
  }
  ctx.restore();
}

/** The soft rim that lights up the hotspot under the mouse, so it answers before you click. */
export function drawHoverRim(ctx, spot) {
  if (!spot) return;
  const [x, y, w, h] = spot.rect;
  glow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.7, 'rgba(255,214,150,0.22)');
}

/** The label under the cursor: "Talk to Marrow", "Use brass key on keeper's shed". */
export function drawHoverLabel(ctx, text, mx, my) {
  if (!text) return;
  ctx.save();
  ctx.font = `bold 17px ${FONT}`;
  const w = ctx.measureText(text).width + 22;
  const x = Math.min(WIDTH - w - 6, Math.max(6, mx - w / 2));
  const y = Math.max(8, my - 64);
  ctx.fillStyle = 'rgba(20,16,30,0.85)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,138,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9c2';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 19);
  ctx.restore();
}

/** The cursor, drawn by the game so it can change shape: eye, speech, hand, cog, arrow, or the held item. */
export function drawCursor(ctx, kind, x, y, heldItem, time) {
  const rand = seededRandom(7);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  const ink = (path, fill) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#140f18';
    ctx.lineWidth = 2.4;
    path();
    ctx.fill();
    ctx.stroke();
  };
  if (heldItem) {
    ctx.save();
    ctx.scale(0.7, 0.7);
    drawItemIcon(ctx, heldItem, 20, 20, time);
    ctx.restore();
    ink(() => { ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); }, kind === 'none' ? '#c9b48a' : '#ffcf8a');
  } else if (kind === 'talk') {
    ink(() => { ctx.beginPath(); ctx.ellipse(4, -6, 18, 13, 0, 0, Math.PI * 2); ctx.moveTo(-6, 4); ctx.lineTo(-12, 14); ctx.lineTo(2, 6); }, '#9fe0d6');
    for (const dx of [-4, 4, 12]) { ctx.fillStyle = '#140f18'; ctx.beginPath(); ctx.arc(dx, -6, 2, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'look' || kind === 'read') {
    ink(() => { ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2); }, '#f3e6c8');
    ink(() => { ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); }, '#3b6a8a');
  } else if (kind === 'take') {
    ink(() => {
      ctx.beginPath();
      ctx.moveTo(-10, 14); ctx.lineTo(-12, -2); ctx.lineTo(-8, -14); ctx.lineTo(-4, -2); ctx.lineTo(-2, -18); ctx.lineTo(2, -2);
      ctx.lineTo(6, -16); ctx.lineTo(9, -1); ctx.lineTo(13, -10); ctx.lineTo(14, 6); ctx.lineTo(6, 16); ctx.closePath();
    }, '#f0c9a4');
  } else if (kind === 'use') {
    ink(() => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 9 : 15;
        const a = (i / 16) * Math.PI * 2 + time;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    }, '#e5b75a');
    ink(() => { ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); }, '#20161a');
  } else if (kind === 'exit') {
    ink(() => { ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(2, -6); ctx.lineTo(2, -16); ctx.lineTo(18, 0); ctx.lineTo(2, 16); ctx.lineTo(2, 6); ctx.lineTo(-14, 6); ctx.closePath(); }, '#ffcf8a');
  } else {
    // Walk: a small brass compass needle.
    ink(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 6); ctx.lineTo(7, 8); ctx.lineTo(4, 18); ctx.closePath(); }, '#f3e6c8');
  }
  inkLine(ctx, rand, 0, 0, 0, 0, '#140f18', 1, 0);
  ctx.restore();
}

/** The title card over the dusk wharf. */
export function drawTitle(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,10,24,0.55)';
  ctx.fillRect(0, 0, WIDTH, STRIP_TOP);
  ctx.textAlign = 'center';
  ctx.font = `italic 22px ${FONT}`;
  ctx.fillStyle = '#e8c9a0';
  ctx.fillText('a short point and click adventure', WIDTH / 2, 170);
  ctx.font = `bold 66px ${FONT}`;
  ctx.fillStyle = '#ffe3b0';
  ctx.shadowColor = 'rgba(255,170,80,0.6)';
  ctx.shadowBlur = 24;
  ctx.fillText('Last Light at Gannet Wharf', WIDTH / 2, 250);
  ctx.shadowBlur = 0;
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = PALETTE.parchment;
  const blurb = 'The keeper is away, the lamp is dead, and the night ferry is due at nine bells. You are Odile, the lamplighter\'s apprentice. A one-eyed ferry-cat may help you, if you are kind to him.';
  wrapText(ctx, blurb, 700).forEach((l, i) => ctx.fillText(l, WIDTH / 2, 310 + i * 30));
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillStyle = '#ffcf8a';
  ctx.fillText('Click or press Enter to begin', WIDTH / 2, 450);
  ctx.restore();
}

/** The ending card, set in the sky to the left so the lit lamp and the safe ferry stay in view. */
export function drawEnding(ctx, lines, time) {
  ctx.save();
  ctx.font = `18px ${FONT}`;
  const wrapped = lines.map((l) => wrapText(ctx, l, 500));
  const rows = wrapped.reduce((n, w) => n + w.length, 0);
  const h = 120 + rows * 26 + lines.length * 8;
  ctx.fillStyle = 'rgba(14,10,24,0.72)';
  ctx.beginPath();
  ctx.roundRect(36, 28, 560, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillStyle = '#ffe3b0';
  ctx.fillText('The Light Is Lit', 66, 80);
  ctx.font = `18px ${FONT}`;
  let y = 116;
  wrapped.forEach((w, i) => {
    ctx.fillStyle = i === 0 ? '#ffe9c2' : PALETTE.parchment;
    w.forEach((row) => { ctx.fillText(row, 66, y); y += 26; });
    y += 8;
  });
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.font = `italic 17px ${FONT}`;
  ctx.fillStyle = '#ffcf8a';
  ctx.fillText('The end. Press R to play the night again.', 66, y + 10);
  ctx.restore();
}
