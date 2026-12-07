// The game object: Odile's walking, what a click or key does, carrying items, changing rooms,
// and lighting the lamp. Rendering lives in render.js and event wiring in input.js.
import { newStory, interact, verbFor, epilogueLines, nextStepHint } from './story.js';
import { createDialogue, isBusy, advanceQueue, skipOrNext, chooseOption, choiceRects, queueLine, queueAction } from './dialogue.js';
import { SCENES, liveHotspots, hotspotAt, clampToFloor } from './scenes.js';
import { slotRects } from './ui.js';
import { ITEMS } from './items.js';
import { playSound } from './audio.js';
import { WALK_SPEED, STRIP_TOP } from './config.js';

export function createGame() {
  const game = {
    story: newStory(),
    dialogue: createDialogue(),
    odile: { x: 520, y: 560, facing: 1, walkT: 0, target: null, pending: null },
    mouse: { x: 640, y: 400, inside: false },
    focusIndex: -1,
    showHints: false,
    time: 0,
    fade: 0,
    fadeTo: null,
    gullEating: 0,
    endingLines: [],
    clickMark: null,
    narrate: () => {},
  };

  game.has = (id) => game.story.inventory.includes(id);
  game.give = (id) => {
    if (!game.has(id)) game.story.inventory.push(id);
    game.narrate(`You now carry the ${ITEMS[id].name}.`);
  };
  game.remove = (id) => {
    game.story.inventory = game.story.inventory.filter((x) => x !== id);
    if (game.story.selected === id) game.story.selected = null;
  };
  game.sfx = (name) => playSound(name);
  game.goto = (scene) => {
    playSound('door');
    game.fadeTo = scene;
    game.fade = 0.001;
  };
  game.lightTheLamp = () => {
    const d = game.dialogue;
    game.story.flags.lampLit = true;
    playSound('lamp');
    queueLine(d, 'narrator', 'The coal kisses the wick. A bead of blue, then gold, then the great lens takes the flame and throws it out across the sea.');
    queueLine(d, 'odile', 'It is lit. It is LIT! Turn, you beautiful lamp, turn!');
    queueAction(d, () => {
      game.endingLines = epilogueLines(game.story);
      game.goto('wharf');
      game.story.phase = 'ending';
      playSound('horn');
    });
  };
  return game;
}

/** Starts play from the title card. */
export function beginPlay(game) {
  game.story.phase = 'play';
  queueLine(game.dialogue, 'odile', 'Nine bells, and the lighthouse is dark. The keeper left the lamp to me, and I have no idea where he keeps anything.');
  queueLine(game.dialogue, 'odile', 'Marrow will know. Marrow knows everything on this wharf, and tells about a third of it.');
  advanceQueue(game.dialogue);
}

/** Resets to a fresh night. */
export function restart(game) {
  const fresh = createGame();
  fresh.narrate = game.narrate;
  Object.assign(game, fresh);
}

/** What the cursor should be and say at a point: walk, talk, take, use, look, exit, or an item use. */
export function describePoint(game, x, y) {
  const { story } = game;
  if (story.phase !== 'play') return { kind: 'none', label: '' };
  if (game.dialogue.choices) return { kind: 'talk', label: '' };
  if (y >= STRIP_TOP) {
    const slot = slotAt(x, y);
    if (slot >= 0 && story.inventory[slot]) return { kind: 'take', label: story.selected === story.inventory[slot] ? 'Put away' : `Hold ${ITEMS[story.inventory[slot]].name}` };
    return { kind: 'none', label: '' };
  }
  const spot = hotspotAt(story, x, y);
  if (!spot) return { kind: 'walk', label: story.selected ? `Use ${ITEMS[story.selected].name} on...` : '', spot: null };
  if (story.selected) return { kind: 'item', label: `Use ${ITEMS[story.selected].name} on ${spot.name}`, spot };
  return { kind: spot.kind, label: `${verbFor(story, spot)} ${spot.name}`, spot };
}

/** The inventory slot under a point, or -1. */
export function slotAt(x, y) {
  const r = slotRects().find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  return r ? r.i : -1;
}

/** Sends Odile to a hotspot (or a floor point) and remembers what to do on arrival. */
function walkTo(game, x, y, pending) {
  const p = clampToFloor(game.story, x, y);
  game.odile.target = p;
  game.odile.pending = pending;
  game.odile.facing = p.x < game.odile.x ? -1 : 1;
  game.clickMark = { x: p.x, y: p.y, t: 0.5 };
}

/** Acts on a hotspot: walk there then interact; looks answer at once, from where Odile stands. */
export function actOn(game, spot, how) {
  const { story } = game;
  if (how === 'look') {
    game.odile.facing = spot.rect[0] + spot.rect[2] / 2 < game.odile.x ? -1 : 1;
    interact(game, spot.id, 'look');
    advanceQueue(game.dialogue);
    return;
  }
  const item = story.selected;
  walkTo(game, spot.walk[0], spot.walk[1], { spotId: spot.id, item, faceX: spot.rect[0] + spot.rect[2] / 2 });
}

/** A left or right click at a point on the canvas. */
export function handleClick(game, x, y, right = false, double = false) {
  const { story, dialogue: d } = game;
  if (story.phase === 'title') return beginPlay(game);
  if (story.phase === 'ending') return;
  if (d.choices) {
    const hit = choiceRects(d).find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (hit) chooseOption(d, hit.i);
    return;
  }
  if (isBusy(d)) {
    skipOrNext(d);
    return;
  }
  if (y >= STRIP_TOP) {
    const slot = slotAt(x, y);
    const id = story.inventory[slot];
    if (!id) return;
    if (right) {
      queueLine(d, 'odile', ITEMS[id].look);
      advanceQueue(d);
    } else story.selected = story.selected === id ? null : id;
    return;
  }
  if (right && story.selected) {
    story.selected = null;
    return;
  }
  const spot = hotspotAt(story, x, y);
  if (spot) {
    actOn(game, spot, right ? 'look' : 'use');
    if (double && !right) arrive(game);
  } else {
    walkTo(game, x, y, null);
    if (double) arrive(game);
  }
}

/** Odile reaches her target: do the pending action. */
function arrive(game) {
  const o = game.odile;
  if (o.target) {
    o.x = o.target.x;
    o.y = o.target.y;
  }
  o.target = null;
  o.walkT = 0;
  const p = o.pending;
  o.pending = null;
  if (!p) return;
  o.facing = p.faceX < o.x ? -1 : 1;
  interact(game, p.spotId, 'use', p.item);
  // An item goes back in the pocket after each use, so the next click is a plain one.
  if (p.item) game.story.selected = null;
  advanceQueue(game.dialogue);
}

/** One frame of simulation. */
export function updateGame(game, dt) {
  game.time += dt;
  const o = game.odile;
  if (game.gullEating > 0) game.gullEating -= dt;
  if (game.clickMark) {
    game.clickMark.t -= dt;
    if (game.clickMark.t <= 0) game.clickMark = null;
  }
  if (game.fade > 0) {
    game.fade += dt * 3.2;
    if (game.fadeTo && game.fade >= 1) {
      const from = game.story.scene;
      game.story.scene = game.fadeTo;
      game.fadeTo = null;
      const scene = SCENES[game.story.scene];
      const arriving = from === 'lamp' && game.story.scene === 'wharf' ? { x: 1010, y: 520 } : scene.start;
      o.x = arriving.x;
      o.y = arriving.y;
      o.target = null;
      o.pending = null;
      game.focusIndex = -1;
    }
    if (game.fade >= 2) game.fade = 0;
  }
  if (o.target && !isBusy(game.dialogue)) {
    const dx = o.target.x - o.x;
    const dy = o.target.y - o.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (dist <= step) arrive(game);
    else {
      o.x += (dx / dist) * step;
      o.y += (dy / dist) * step;
      o.facing = dx < 0 ? -1 : 1;
      const before = Math.floor(o.walkT * 9 / Math.PI);
      o.walkT += dt;
      if (Math.floor(o.walkT * 9 / Math.PI) !== before) playSound('step');
    }
  }
}

/** Keyboard: Tab cycles hotspots, Enter or Space uses or advances, 1-5 hold items, L looks, H hints. */
export function handleKey(game, key, shift) {
  const { story, dialogue: d } = game;
  if (story.phase === 'title') {
    if (key === 'Enter' || key === ' ') beginPlay(game);
    return;
  }
  if (story.phase === 'ending') {
    if (key === 'r' || key === 'R') restart(game);
    return;
  }
  if (d.choices) {
    const n = Number(key);
    if (n >= 1 && n <= d.choices.length) chooseOption(d, n - 1);
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const len = d.choices.length;
      d.hoverChoice = ((d.hoverChoice < 0 ? (key === 'ArrowDown' ? -1 : 0) : d.hoverChoice) + (key === 'ArrowDown' ? 1 : -1) + len) % len;
    }
    if ((key === 'Enter' || key === ' ') && d.hoverChoice >= 0) chooseOption(d, d.hoverChoice);
    return;
  }
  if (isBusy(d)) {
    if (key === 'Enter' || key === ' ' || key === 'Escape') skipOrNext(d);
    return;
  }
  const spots = liveHotspots(story);
  if (key === 'Tab') {
    game.focusIndex = (game.focusIndex + (shift ? -1 : 1) + spots.length) % spots.length;
    return;
  }
  const n = Number(key);
  if (n >= 1 && n <= 5) {
    const id = story.inventory[n - 1];
    if (id) story.selected = story.selected === id ? null : id;
    return;
  }
  if (key === 'Escape') story.selected = null;
  if (key === 'h' || key === 'H') game.showHints = !game.showHints;
  if (key === '?' || key === 'q' || key === 'Q') {
    playSound('hint');
    queueLine(d, 'odile', nextStepHint(game));
    advanceQueue(d);
    return;
  }
  // Home and End jump focus to the first and last hotspot.
  if (key === 'Home' || key === 'End') {
    game.focusIndex = key === 'Home' ? 0 : spots.length - 1;
    return;
  }
  const focused = spots[game.focusIndex];
  if ((key === 'Enter' || key === ' ') && focused) actOn(game, focused, 'use');
  if ((key === 'l' || key === 'L') && focused) actOn(game, focused, 'look');
  if (key === 'ArrowLeft') walkTo(game, game.odile.x - 160, game.odile.y, null);
  if (key === 'ArrowRight') walkTo(game, game.odile.x + 160, game.odile.y, null);
}
