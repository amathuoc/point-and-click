// Sounds made on the spot with Web Audio (no sound files): the bell, the gull, a pickup chime,
// the padlock, pouring oil, the ember's hiss, the ferry's horn and a soft sea hush underneath.
let audio = null;
let master = null;

/** Starts audio on the first click or key, as browsers require. */
export function unlockAudio() {
  if (audio) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio = new Ctx();
  master = audio.createGain();
  master.gain.value = 0.5;
  master.connect(audio.destination);
  startSea();
}

function tone(freq, start, dur, type = 'sine', vol = 0.3, slideTo = null) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst(start, dur, vol, filterFreq) {
  const len = Math.floor(audio.sampleRate * dur);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.createBufferSource();
  src.buffer = buf;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = audio.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(start);
}

/** A slow wash of filtered noise: the sea under the wharf. */
function startSea() {
  const len = audio.sampleRate * 4;
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.985 + (Math.random() * 2 - 1) * 0.015;
    data[i] = last * (0.6 + 0.4 * Math.sin((i / len) * Math.PI * 2));
  }
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const gain = audio.createGain();
  gain.gain.value = 0.9;
  src.connect(gain).connect(master);
  src.start();
}

/** Plays one of the game's named sounds; silent until audio is unlocked. */
export function playSound(name) {
  if (!audio) return;
  const t = audio.currentTime;
  switch (name) {
    case 'bell':
      for (const [f, v] of [[392, 0.35], [784, 0.15], [1176, 0.08], [523, 0.1]]) tone(f, t, 2.6, 'sine', v);
      break;
    case 'gull':
      tone(1400, t, 0.18, 'sawtooth', 0.08, 900);
      tone(1500, t + 0.2, 0.25, 'sawtooth', 0.08, 800);
      break;
    case 'pick':
      tone(660, t, 0.12, 'triangle', 0.2);
      tone(990, t + 0.08, 0.18, 'triangle', 0.16);
      break;
    case 'unlock':
      noiseBurst(t, 0.08, 0.6, 2500);
      tone(180, t + 0.1, 0.2, 'square', 0.08, 120);
      break;
    case 'pour':
      for (let i = 0; i < 6; i++) tone(300 + i * 40, t + i * 0.09, 0.12, 'sine', 0.12, 200);
      break;
    case 'ember':
      noiseBurst(t, 0.5, 0.4, 900);
      break;
    case 'horn':
      tone(110, t, 2.4, 'sawtooth', 0.12);
      tone(165, t, 2.4, 'sawtooth', 0.06);
      break;
    case 'lamp':
      noiseBurst(t, 0.6, 0.5, 600);
      for (const [f, d] of [[523, 0], [659, 0.15], [784, 0.3], [1046, 0.45]]) tone(f, t + d, 1.4, 'triangle', 0.14);
      break;
    case 'nope':
      // A soft two-note shrug for an item that does not fit.
      tone(330, t, 0.12, 'triangle', 0.14, 300);
      tone(247, t + 0.11, 0.18, 'triangle', 0.12, 220);
      break;
    case 'door':
      noiseBurst(t, 0.18, 0.35, 300);
      tone(140, t + 0.05, 0.3, 'sine', 0.12, 90);
      break;
    case 'hint':
      tone(784, t, 0.2, 'sine', 0.08);
      tone(1046, t + 0.1, 0.3, 'sine', 0.06);
      break;
    case 'step':
      noiseBurst(t, 0.05, 0.12, 400);
      break;
    default:
      break;
  }
}
