// The dialogue runner: a queue of steps (spoken lines, actions, choices) that plays one at a
// time. A line types in quickly and any click or key finishes it, so nobody waits on text.
import { TEXT_SPEED, WIDTH, FONT, PALETTE } from './config.js';

export const SPEAKERS = {
  odile: { name: 'Odile', colour: '#ffcf8a' },
  marrow: { name: 'Marrow', colour: '#9fe0d6' },
  gull: { name: 'Sixpence', colour: '#e8eef8' },
  narrator: { name: '', colour: '#f3e6c8' },
};

export function createDialogue() {
  return { queue: [], current: null, lastLine: null, shown: 0, choices: null, hoverChoice: -1, history: [] };
}

/** Adds a spoken line to the end of the queue. */
export function queueLine(d, who, text) {
  d.queue.push({ kind: 'line', who, text });
}

/** Adds an action that runs when the queue reaches it (give an item, set a flag, play a sound). */
export function queueAction(d, run) {
  d.queue.push({ kind: 'do', run });
}

/** Adds a choice: a list of { label, then } where then() queues what follows. */
export function queueChoice(d, options) {
  d.queue.push({ kind: 'choice', options });
}

/** True while a line or a choice is on screen: the scene then waits for the player. */
export function isBusy(d) {
  return d.current !== null || d.choices !== null || d.queue.length > 0;
}

/** Moves the queue on: runs actions until it reaches a line or a choice to show. */
export function advanceQueue(d) {
  d.current = null;
  while (d.queue.length) {
    const step = d.queue.shift();
    if (step.kind === 'do') {
      step.run();
      continue;
    }
    if (step.kind === 'line') {
      d.current = step;
      d.lastLine = step;
      d.shown = 0;
      d.history.push(`${SPEAKERS[step.who].name || 'Narrator'}: ${step.text}`);
      return step;
    }
    if (step.kind === 'choice') {
      d.choices = step.options;
      d.hoverChoice = -1;
      return step;
    }
  }
  return null;
}

/** Ticks the typing of the current line. */
export function updateDialogue(d, dt) {
  if (d.current) d.shown = Math.min(d.current.text.length, d.shown + TEXT_SPEED * dt);
}

/** A click or a key on a line: finish it if still typing, else move on. Returns true if it used the input. */
export function skipOrNext(d) {
  if (d.choices) return false;
  if (d.current) {
    if (d.shown < d.current.text.length) d.shown = d.current.text.length;
    else advanceQueue(d);
    return true;
  }
  if (d.queue.length) {
    advanceQueue(d);
    return true;
  }
  return false;
}

/** Picks choice i, queueing what it leads to in front of anything already waiting. */
export function chooseOption(d, i) {
  if (!d.choices || !d.choices[i]) return;
  const option = d.choices[i];
  d.choices = null;
  const rest = d.queue;
  d.queue = [];
  queueLine(d, 'odile', option.label);
  option.then();
  d.queue.push(...rest);
  advanceQueue(d);
}

/** The rectangles of the choice buttons, for clicks and hover. */
export function choiceRects(d) {
  if (!d.choices) return [];
  const h = 40;
  const top = d.choiceTop || 150;
  return d.choices.map((option, i) => ({ x: 300, y: top + i * (h + 6), w: WIDTH - 600, h, option, i }));
}

/** Wraps text into lines that fit maxWidth. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the speech panel (a torn parchment band near the top of the scene) and any choices. */
export function drawDialogue(ctx, d) {
  // While a choice waits, the line that asked it stays up, so the question is never lost.
  const line = d.current || (d.choices ? d.lastLine : null);
  if (line) {
    const speaker = SPEAKERS[line.who];
    const text = d.current ? line.text.slice(0, Math.floor(d.shown)) : line.text;
    ctx.save();
    ctx.font = `22px ${FONT}`;
    const lines = wrapText(ctx, line.text, 860);
    const h = 30 + lines.length * 30;
    const x = 190, y = 24, w = 900;
    d.choiceTop = y + h + 28;
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = 'rgba(20,16,30,0.82)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h + 14, 14);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(243,230,200,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (speaker.name) {
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillStyle = speaker.colour;
      ctx.textAlign = 'left';
      ctx.fillText(speaker.name.toUpperCase(), x + 20, y + 24);
    }
    ctx.font = `${line.who === 'narrator' ? 'italic ' : ''}22px ${FONT}`;
    ctx.fillStyle = line.who === 'narrator' ? PALETTE.parchment : '#fff8ea';
    const shownLines = wrapText(ctx, text, 860);
    shownLines.forEach((l, i) => ctx.fillText(l, x + 20, y + 52 + i * 30));
    if (d.current && d.shown >= d.current.text.length) {
      ctx.fillStyle = speaker.colour;
      ctx.fillText('▸', x + w - 30, y + h + 2);
    }
    ctx.restore();
  }
  if (d.choices) {
    ctx.save();
    for (const r of choiceRects(d)) {
      const hot = r.i === d.hoverChoice;
      ctx.fillStyle = hot ? 'rgba(255,207,138,0.95)' : 'rgba(20,16,30,0.86)';
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = hot ? '#fff3d6' : 'rgba(243,230,200,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `20px ${FONT}`;
      ctx.fillStyle = hot ? '#2a1d17' : '#f6ead0';
      ctx.textAlign = 'left';
      ctx.fillText(`${r.i + 1}.  ${r.option.label}`, r.x + 18, r.y + 27);
    }
    ctx.restore();
  }
}
