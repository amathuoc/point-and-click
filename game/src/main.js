// Boot: paint the backdrops once, wire the input, and run the frame loop.
// With ?shot=<name> in the address it stages a screenshot moment instead and holds still.
import { paintWharf, paintLampRoom } from './backdrops.js';
import { createGame, updateGame } from './game.js';
import { updateDialogue } from './dialogue.js';
import { renderFrame } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const narration = document.getElementById('narration');
const layers = { wharf: paintWharf(), lamp: paintLampRoom() };
const game = createGame();
game.narrate = (text) => { narration.textContent = text; };
// Exposed for the automated play-test.
window.__game = game;

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName && stageShot(game, shotName, updateGame)) {
  renderFrame(ctx, game, layers);
  document.body.dataset.shot = 'ready';
} else {
  wireInput(canvas, game);
  let last = performance.now();
  let lastSpoken = null;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    updateDialogue(game.dialogue, dt);
    // Each new line is also read out to screen readers.
    if (game.dialogue.current && game.dialogue.current !== lastSpoken) {
      lastSpoken = game.dialogue.current;
      game.narrate(game.dialogue.history[game.dialogue.history.length - 1]);
    }
    renderFrame(ctx, game, layers);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
