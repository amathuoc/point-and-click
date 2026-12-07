// Draws one frame: backdrop, live scenery, Odile sorted into depth, hints, dialogue, the
// inventory strip, the hover label and the game's own cursor, then any room-change fade.
import { SCENES, liveHotspots, drawWharfLive, drawLampLive } from './scenes.js';
import { drawOdile } from './actors.js';
import { drawDialogue, choiceRects } from './dialogue.js';
import { drawInventoryStrip, drawHotspotHints, drawHoverRim, drawHoverLabel, drawCursor, drawTitle, drawEnding, slotRects } from './ui.js';
import { describePoint, slotAt } from './game.js';
import { WIDTH, HEIGHT, SCENE_HEIGHT } from './config.js';

export function renderFrame(ctx, game, layers) {
  const { story, odile: o, dialogue: d, time } = game;
  const scene = SCENES[story.scene];
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.drawImage(layers[story.scene], 0, 0);
  const talking = d.current ? d.current.who : null;
  if (story.scene === 'wharf') drawWharfLive(ctx, story, time, talking);
  else drawLampLive(ctx, story, time, game.gullEating);

  // Where a click sent her: a quick ripple, so the click answers at once.
  if (game.clickMark) {
    ctx.save();
    ctx.globalAlpha = game.clickMark.t * 2;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(game.clickMark.x, game.clickMark.y, 26 - game.clickMark.t * 30, 8 - game.clickMark.t * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (story.phase !== 'title') drawOdile(ctx, o.x, o.y, o.facing, o.target ? o.walkT : 0, scene.depth(o.y), story.flags.lampLit);

  const info = game.mouse.inside ? describePoint(game, game.mouse.x, game.mouse.y) : { kind: 'none', label: '' };
  const spots = liveHotspots(story);
  const focused = spots[game.focusIndex];
  if (story.phase === 'play') {
    if (game.showHints) drawHotspotHints(ctx, spots, time);
    drawHoverRim(ctx, info.spot || focused);
  }
  drawDialogue(ctx, d);
  if (story.phase === 'title') drawTitle(ctx, time);
  if (story.phase === 'ending' && game.fade === 0) drawEnding(ctx, game.endingLines, time);

  const hoverSlot = game.mouse.inside ? slotAt(game.mouse.x, game.mouse.y) : -1;
  drawInventoryStrip(ctx, story, time, hoverSlot, story.phase === 'ending' ? 'The night ferry is safe' : scene.title);

  if (story.phase === 'play' && !d.current && !d.choices) {
    if (info.label && game.mouse.inside) drawHoverLabel(ctx, info.label, game.mouse.x, game.mouse.y);
    else if (focused && !game.mouse.inside) {
      const [x, y, w] = focused.rect;
      drawHoverLabel(ctx, `${focused.name} (Enter to use, L to look)`, x + w / 2, y + 30);
    }
  }
  if (game.fade > 0) {
    ctx.fillStyle = `rgba(10,8,16,${game.fade <= 1 ? game.fade : 2 - game.fade})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (game.mouse.inside) drawCursor(ctx, info.kind, game.mouse.x, game.mouse.y, story.phase === 'play' ? story.selected : null, time);
}

export { choiceRects, slotRects, SCENE_HEIGHT };
