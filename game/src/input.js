// Mouse and keyboard wiring: canvas coordinates, left/right/double clicks, hover over choices.
import { handleClick, handleKey } from './game.js';
import { choiceRects } from './dialogue.js';
import { unlockAudio } from './audio.js';
import { WIDTH, HEIGHT } from './config.js';

/** Converts a mouse event to the 1280x720 stage's coordinates. */
function toStage(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * WIDTH, y: ((e.clientY - r.top) / r.height) * HEIGHT };
}

export function wireInput(canvas, game) {
  let lastClick = 0;
  canvas.addEventListener('mousemove', (e) => {
    const p = toStage(canvas, e);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    const d = game.dialogue;
    if (d.choices) {
      const hit = choiceRects(d).find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
      d.hoverChoice = hit ? hit.i : -1;
    }
  });
  canvas.addEventListener('mouseleave', () => { game.mouse.inside = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    unlockAudio();
    const p = toStage(canvas, e);
    const now = performance.now();
    const double = e.button === 0 && now - lastClick < 300;
    if (e.button === 0) lastClick = now;
    handleClick(game, p.x, p.y, e.button === 2, double);
  });
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.key === 'Tab' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    game.mouse.inside = game.mouse.inside && e.key !== 'Tab';
    handleKey(game, e.key, e.shiftKey);
  });
}
