// Screenshot mode (?shot=cover|lamp|choice|ending): plays the real game to a moment by feeding
// it the same clicks and choices a player would make, then freezes on that frame. It also
// serves as an automatic playthrough: ?shot=ending only arrives if the whole story can be won.
import { handleClick, beginPlay } from './game.js';
import { liveHotspots } from './scenes.js';
import { skipOrNext, chooseOption, isBusy } from './dialogue.js';

/** The centre of a live hotspot, by id. */
function spotCentre(game, id) {
  const s = liveHotspots(game.story).find((h) => h.id === id);
  if (!s) throw new Error(`shots: no hotspot ${id} in ${game.story.scene}`);
  return { x: s.rect[0] + s.rect[2] / 2, y: s.rect[1] + s.rect[3] / 2 };
}

/** Lets fades and walks finish, as time passing would. */
function settle(game, update) {
  for (let i = 0; i < 120; i++) update(game, 1 / 30);
}

/** Skips every queued line, stopping at a choice. */
function skipLines(game) {
  for (let i = 0; i < 200 && isBusy(game.dialogue) && !game.dialogue.choices; i++) skipOrNext(game.dialogue);
}

/** Plays a list of steps: ['use', spot], ['item', item, spot], ['choose', labelStart], ['next'], ['skip']. */
export function playSteps(game, steps, update) {
  for (const [verb, a, b] of steps) {
    if (verb === 'use') {
      skipLines(game);
      const p = spotCentre(game, a);
      handleClick(game, p.x, p.y, false, true);
    } else if (verb === 'item') {
      skipLines(game);
      game.story.selected = a;
      const p = spotCentre(game, b);
      handleClick(game, p.x, p.y, false, true);
    } else if (verb === 'choose') {
      skipLines(game);
      const i = game.dialogue.choices.findIndex((o) => o.label.startsWith(a));
      if (i < 0) throw new Error(`shots: no choice "${a}"`);
      chooseOption(game.dialogue, i);
    } else if (verb === 'next') {
      skipOrNext(game.dialogue);
      skipOrNext(game.dialogue);
    } else if (verb === 'skip') skipLines(game);
    settle(game, update);
  }
}

const TO_SHED = [['use', 'rack'], ['use', 'door'], ['item', 'herring', 'gull'], ['use', 'stairs'], ['item', 'key', 'shed'], ['use', 'shed']];
const DRESS_LAMP = [['use', 'door'], ['item', 'wick', 'lamp'], ['item', 'oil', 'lamp'], ['use', 'log'], ['use', 'stairs']];

export const SHOTS = {
  // The wharf, pockets full, Marrow explaining what the lamp needs; hotspots shown.
  cover: {
    steps: [...TO_SHED, ['skip'], ['use', 'marrow'], ['choose', 'What does'], ['next']],
    hints: true,
    mouse: { x: 700, y: 360 },
  },
  // The lamp room: holding the herring over Sixpence, whose nest hides the key.
  lamp: {
    steps: [['use', 'rack'], ['use', 'door'], ['skip']],
    select: 'herring',
    hints: true,
    mouse: { x: 1012, y: 178 },
  },
  // Marrow remembers the bell: the apology choice before he lends his ember.
  choice: {
    steps: [['use', 'bell'], ['use', 'marrow'], ['choose', 'What does'], ['choose', 'I had better'], ...TO_SHED, ...DRESS_LAMP, ['skip'], ['use', 'marrow'], ['choose', 'Could I borrow'], ['skip']],
    mouse: { x: 640, y: 360 },
  },
  // The end: the lamp turning, the Halcyon safe, and lines that remember the night.
  ending: {
    steps: [['use', 'bell'], ['use', 'marrow'], ['choose', 'What does'], ['choose', 'I had better'], ...TO_SHED, ...DRESS_LAMP, ['skip'], ['use', 'marrow'], ['choose', 'Could I borrow'], ['choose', 'I am sorry'], ['skip'], ['use', 'door'], ['item', 'ember', 'lamp'], ['skip']],
    mouse: null,
  },
};

/** Sets the game to a named screenshot moment; returns false if the name is unknown. */
export function stageShot(game, name, update) {
  const shot = SHOTS[name];
  if (!shot) return false;
  beginPlay(game);
  playSteps(game, shot.steps, update);
  if (shot.select) game.story.selected = shot.select;
  game.showHints = !!shot.hints;
  if (game.dialogue.current) game.dialogue.shown = game.dialogue.current.text.length;
  if (shot.mouse) Object.assign(game.mouse, shot.mouse, { inside: true });
  else game.mouse.inside = false;
  game.time = 2.2;
  return true;
}
