// The story: what every hotspot does, what Marrow remembers, and how the night ends.
// Puzzles follow the story, never "try everything on everything": the keeper's log and Marrow
// tell you what the lamp needs (a wick, oil and a spark), the gull trades the stolen key for
// supper, and Marrow lends his pipe's ember only to a lamp that is ready, and only once he has
// forgiven whatever you did to him first.
import { queueLine, queueAction, queueChoice } from './dialogue.js';
import { ITEMS } from './items.js';

/** A fresh night at Gannet Wharf. */
export function newStory() {
  return {
    scene: 'wharf',
    inventory: ['matches'],
    selected: null,
    phase: 'title',
    flags: {
      herringOnRack: true,
      gullOnNest: true,
      shedOpen: false,
      shelfFull: true,
      lampWick: false,
      lampOil: false,
      lampLit: false,
    },
    // What Marrow (and the ending) remembers about how you played.
    memory: {
      talks: 0,
      bellRings: 0,
      apologised: false,
      excused: false,
      tookHerringInFront: false,
      fedGull: false,
      askedAboutKey: false,
      askedAboutLamp: false,
      readLog: false,
      readNotice: false,
      lookedThroughScope: 0,
      triedGrabKey: false,
      offeredHerringToMarrow: false,
    },
    marrowMood: 'drowsy',
  };
}

/** The verb a hotspot answers to with no item in hand: what the cursor and label promise. */
export function verbFor(story, spot) {
  if (spot.kind === 'exit') return 'Go to';
  if (spot.kind === 'talk') return 'Talk to';
  if (spot.kind === 'take') return 'Take';
  if (spot.kind === 'read') return 'Read';
  if (spot.kind === 'use') return 'Use';
  return 'Look at';
}

/** Runs what happens when the player acts on a hotspot: a plain click, a look, or an item used on it. */
export function interact(game, spotId, how, itemId = null) {
  const { story, dialogue: d } = game;
  const say = (who, text) => queueLine(d, who, text);
  const act = (run) => queueAction(d, run);
  const f = story.flags;
  const m = story.memory;

  if (how === 'look') return look(game, spotId, say);
  if (itemId) return useItemOn(game, spotId, itemId, say, act);

  switch (spotId) {
    case 'marrow':
      return talkToMarrow(game, say, act);
    case 'rack':
      if (!f.herringOnRack) return say('odile', 'Just salt and a few lonely fish scales left.');
      act(() => { f.herringOnRack = false; game.give('herring'); game.sfx('pick'); });
      if (m.talks > 0) {
        m.tookHerringInFront = true;
        say('odile', 'Sorry, Marrow. It is for a good cause.');
        say('marrow', 'Everything is a good cause until it is my supper.');
        act(() => { story.marrowMood = 'cross'; });
      } else {
        say('odile', 'One smoked herring. It smells like a fisherman\'s pocket.');
        say('marrow', 'Mrrh? ...Oi. I counted those.');
        act(() => { story.marrowMood = 'cross'; m.tookHerringInFront = true; });
      }
      return;
    case 'shed':
      if (!f.shedOpen) return say('odile', 'Locked. A padlock the size of my fist, stamped KEEPER.');
      if (f.shelfFull) {
        act(() => { f.shelfFull = false; game.give('oil'); game.give('wick'); game.sfx('pick'); });
        say('odile', 'A flask of lamp oil and a coil of fresh wick: the keeper\'s spare kit. Exactly what the log said.');
        return;
      }
      return say('odile', 'Nets, a broken oar and a very old sandwich. Nothing the lamp needs.');
    case 'bell':
      return ringBell(game, say, act);
    case 'notice':
      return readNotice(game, say);
    case 'door':
      act(() => game.goto('lamp'));
      return;
    case 'stairs':
      act(() => game.goto('wharf'));
      return;
    case 'lamp':
      return say('odile', lampState(story));
    case 'gull':
      if (!f.gullOnNest) return say('gull', 'Kyaa. (He is digesting. Loudly.)');
      if (!m.triedGrabKey) {
        m.triedGrabKey = true;
        say('odile', 'Excuse me, Sixpence, that key belongs to the keeper.');
        say('gull', 'KYAAAH!');
        say('odile', 'Ow! He pecked my knuckle. He wants a trade, not a lecture.');
        return;
      }
      say('gull', 'Kek. Kek kek. (He looks at my pockets, then at my face, then at my pockets.)');
      return;
    case 'log':
      return readLog(game, say);
    case 'scope':
      m.lookedThroughScope++;
      if (m.lookedThroughScope === 1) return say('odile', 'Through the brass: two tiny lights, the Halcyon, feeling her way between the Teeth. She is closer than I thought.');
      return say('odile', 'Closer still. I can see a child waving from the rail. Hurry, Odile.');
    default:
      return say('odile', 'Hm.');
  }
}

/** Describes the great lamp as it stands, which doubles as the puzzle's checklist. */
function lampState(story) {
  const f = story.flags;
  if (f.lampLit) return 'It burns!';
  if (!f.lampWick && !f.lampOil) return 'The great lamp is cold and bare: its old wick has burnt to a black stub, and the reservoir is dry.';
  if (f.lampWick && !f.lampOil) return 'A fresh wick, standing up proud. It needs oil to drink.';
  if (!f.lampWick && f.lampOil) return 'The reservoir is full, but there is no wick to carry the oil to a flame.';
  return 'Wick in, oil in. All it needs now is a spark.';
}

function look(game, spotId, say) {
  const { story } = game;
  const f = story.flags;
  const looks = {
    marrow: story.marrowMood === 'cross'
      ? 'Marrow. One eye, one opinion, and right now the opinion is about me.'
      : 'Marrow, the ferry-cat. He has met every boat at Gannet Wharf for nineteen years. His pipe never goes out.',
    rack: f.herringOnRack ? 'A drying rack. One smoked herring left, swinging gently.' : 'An empty drying rack.',
    shed: f.shedOpen ? 'The keeper\'s shed, open now.' : 'The keeper\'s shed. Locked tight.',
    bell: 'The harbour bell. It is for welcoming boats, not for waking cats.',
    notice: 'The noticeboard. Somebody has pinned the ferry times over a recipe for fish pie.',
    door: 'The lighthouse door. The lamp room is up a hundred and twelve steps.',
    stairs: 'The stairs, spiralling down to the wharf.',
    lamp: lampState(story),
    gull: f.gullOnNest
      ? (story.memory.triedGrabKey
        ? 'Sixpence, guarding his nest and eyeing my pockets. Asking did not work. He looks like a gull who takes payment in fish.'
        : 'Sixpence, the gull, sitting on a nest of string and bottle caps. Under him, something brass winks.')
      : 'Sixpence, up on the far rafter, smug and full.',
    log: 'The keeper\'s logbook, open on the desk.',
    scope: 'The keeper\'s telescope, pointed at the Teeth.',
  };
  say('odile', looks[spotId] ?? 'Nothing special.');
}

function readNotice(game, say) {
  game.story.memory.readNotice = true;
  say('narrator', 'NIGHT FERRY HALCYON, due at nine bells. Keeper\'s rule: if the lamp is out, she runs on the Teeth.');
  say('odile', 'Nine bells is soon. The lamp is out. And the keeper is on the mainland having his teeth seen to.');
}

function readLog(game, say) {
  const m = game.story.memory;
  m.readLog = true;
  say('narrator', 'Keeper\'s log, last entry: "Wick burnt to nothing. Spare wick and oil in the shed. Key gone again. That GULL."');
  say('narrator', 'Below, in a shakier hand: "If the matches are damp, Marrow\'s pipe has not gone out since 1904. Ask nicely."');
  if (m.bellRings > 0) say('odile', 'Ask nicely. Right. Probably not by ringing a bell in his ear.');
}

function ringBell(game, say, act) {
  const { story } = game;
  const m = story.memory;
  act(() => game.sfx('bell'));
  if (story.flags.lampLit) {
    say('narrator', 'CLANG. Out in the dark the Halcyon answers with her horn.');
    return;
  }
  m.bellRings++;
  if (m.bellRings === 1) {
    say('narrator', 'CLAAANG.');
    say('marrow', 'MRRAAOW! Nineteen years I have napped beside that bell and nobody has been foolish enough to ring it before the boat is in.');
    act(() => { story.marrowMood = 'cross'; });
    return;
  }
  say('narrator', 'CLANG.');
  say('marrow', `That is ${m.bellRings} times. I am keeping count, apprentice. I have one eye and a perfect memory.`);
}

function talkToMarrow(game, say, act) {
  const { story } = game;
  const m = story.memory;
  m.talks++;
  if (m.talks === 1) {
    act(() => { if (story.marrowMood === 'drowsy') story.marrowMood = 'content'; });
    if (m.bellRings > 0) say('marrow', 'Oh, it is you. The bell-ringer.');
    else say('marrow', 'Mrrh. The apprentice. The keeper has gone to the mainland with his teeth and left you the lamp, has he?');
    say('odile', 'The Halcyon is due at nine bells and the light is dead. Will you help me?');
    say('marrow', 'Help? I am a ferry-cat. I supervise.');
  } else {
    // Marrow greets you by what you did last.
    if (story.flags.lampWick && story.flags.lampOil && !story.flags.lampLit) say('marrow', 'I can smell lamp oil on you. Dressed the lamp, did you? Then you are here for my pipe.');
    else if (m.fedGull && !m.mentionedGull) { m.mentionedGull = true; say('marrow', 'I saw that. You fed MY herring to that feathered pickpocket.'); }
    else if (story.marrowMood === 'cross') say('marrow', 'Hmph. Back again.');
    else say('marrow', 'Still here? The boat is not getting any further away.');
  }
  marrowHub(game, say, act);
}

/** Marrow's menu of questions: it changes as you learn things and as he remembers what you did. */
function marrowHub(game, say, act) {
  const { story, dialogue } = game;
  const f = story.flags;
  const m = story.memory;
  const options = [];
  if (!m.askedAboutLamp) {
    options.push({ label: 'What does a lighthouse lamp need?', then: () => {
      m.askedAboutLamp = true;
      say('marrow', 'Same as a sailor: something to hold on to, something to drink, and a spark. A wick, oil, and fire.');
      say('marrow', 'The keeper kept spares in his shed. Which is locked. Which is his problem, usually.');
      marrowHub(game, say, act);
    } });
  }
  if (!m.askedAboutKey && !f.shedOpen) {
    options.push({ label: 'Where is the key to the keeper\'s shed?', then: () => {
      m.askedAboutKey = true;
      say('marrow', 'On a string round his neck, until Tuesday. Sixpence had it off him while he was asleep.');
      say('marrow', 'That gull hoards anything that shines in his nest up in the lamp room. He would sell his own mother for supper, mind.');
      marrowHub(game, say, act);
    } });
  }
  if (!game.has('ember') && (m.askedAboutLamp || m.readLog || f.lampWick || f.lampOil)) {
    options.push({ label: 'Could I borrow a light from your pipe?', then: () => askForEmber(game, say, act) });
  }
  if (f.herringOnRack || game.has('herring')) {
    options.push({ label: 'About that herring on the rack...', then: () => {
      if (f.herringOnRack) say('marrow', 'My supper. Smoked it myself. Look with your eyes, apprentice.');
      else say('marrow', 'I can smell my supper in your pocket. Do not insult us both by pretending otherwise.');
      marrowHub(game, say, act);
    } });
  }
  options.push({ label: 'I had better get on.', then: () => {
    if (story.marrowMood === 'cross') say('marrow', 'Yes. You had.');
    else say('marrow', 'Mind the third step on the lighthouse stair. It bites.');
  } });
  queueChoice(dialogue, options);
}

/** The heart of the puzzle: Marrow gives his ember only to a dressed lamp, and only once he is not cross. */
function askForEmber(game, say, act) {
  const { story } = game;
  const f = story.flags;
  const m = story.memory;
  if (!(f.lampWick && f.lampOil)) {
    say('marrow', 'I will not waste a coal on a dry lamp. Dress it first: wick, then oil. Then come and ask.');
    return marrowHub(game, say, act);
  }
  if (story.marrowMood === 'cross' && !m.apologised && !m.excused) {
    const grievance = m.bellRings > 0 ? `You rang that bell in my ear ${m.bellRings === 1 ? 'once' : `${m.bellRings} times`}` : 'You pinched my supper from under my nose';
    say('marrow', `${grievance}, and now you want my fire?`);
    queueChoice(game.dialogue, [
      { label: 'I am sorry, Marrow. That was thoughtless of me.', then: () => {
        m.apologised = true;
        say('marrow', '...Hmph. Nobody has said sorry to me since the old keeper\'s wife.');
        act(() => { story.marrowMood = 'pleased'; });
        giveEmber(game, say, act);
      } },
      { label: 'There are people on that boat. This is bigger than your nap.', then: () => {
        m.excused = true;
        say('marrow', 'There are children on that boat. I know. I have met every one of them off it.');
        say('marrow', 'You are right and I am still cross. Both things. Here.');
        giveEmber(game, say, act);
      } },
    ]);
    return;
  }
  giveEmber(game, say, act);
}

function giveEmber(game, say, act) {
  const m = game.story.memory;
  say('marrow', 'Hold out your hand. Not that one. This coal has been burning longer than you have.');
  act(() => { game.give('ember'); game.sfx('ember'); });
  if (m.fedGull) say('marrow', 'And next time you feed that gull my herring, the least you can do is bring me the tail.');
  say('odile', 'Thank you, Marrow. I will bring the tin back.');
  say('marrow', 'You will bring it back lit.');
}

function useItemOn(game, spotId, itemId, say, act) {
  const { story } = game;
  const f = story.flags;
  const m = story.memory;
  const item = ITEMS[itemId];
  // The moves the story asks for.
  if (spotId === 'gull' && itemId === 'herring' && f.gullOnNest) {
    m.fedGull = true;
    act(() => { game.remove('herring'); game.sfx('gull'); f.gullOnNest = false; game.gullEating = 1.6; });
    say('gull', 'KYAH! (The herring is gone in two gulps. He hops off the nest to gloat on the far rafter.)');
    act(() => { game.give('key'); game.sfx('pick'); });
    say('odile', 'And there, among the bottle caps: the keeper\'s brass key. A fair trade.');
    return;
  }
  if (spotId === 'shed' && itemId === 'key' && !f.shedOpen) {
    act(() => { f.shedOpen = true; game.sfx('unlock'); });
    say('odile', 'The padlock gives a rusty sigh and drops open. I will keep the key safe for the keeper.');
    return;
  }
  if (spotId === 'lamp' && itemId === 'wick') {
    act(() => { game.remove('wick'); f.lampWick = true; game.sfx('pick'); });
    say('odile', 'Out with the black stub, in with the fresh wick.');
    return;
  }
  if (spotId === 'lamp' && itemId === 'oil') {
    act(() => { game.remove('oil'); f.lampOil = true; game.sfx('pour'); });
    say('odile', f.lampWick ? 'Glug, glug. The wick drinks it up.' : 'Glug, glug. The reservoir is full, though without a wick it is just a puddle with ambitions.');
    return;
  }
  if (spotId === 'lamp' && itemId === 'ember') {
    if (!(f.lampWick && f.lampOil)) return say('odile', 'The coal would just sit there sulking. The lamp is not ready.');
    act(() => { game.remove('ember'); game.lightTheLamp(); });
    return;
  }
  // Specific answers to the wrong ideas, so trying things is still part of the story.
  const answers = {
    'marrow:herring': () => {
      m.offeredHerringToMarrow = true;
      say('marrow', 'Give it back? ...No. Keep it. You have the look of someone who needs it more than I do.');
      say('marrow', 'Just do not feed it to that gull.');
      if (story.marrowMood === 'cross') { story.marrowMood = 'content'; }
    },
    'marrow:key': () => say('marrow', f.shedOpen ? 'Hang it back on its nail when the keeper is home. Not in a gull.' : 'Shiny. I am a cat, not a magpie. Try the shed.'),
    'marrow:matches': () => say('marrow', 'Damp. Everything on this wharf is damp except my pipe.'),
    'lamp:matches': () => say('odile', f.lampWick && f.lampOil ? 'Fzzt. Fzzt. Damp as a frog\'s handshake. The log said who to ask for a light.' : 'Fzzt. The matches are damp, and the lamp is not even dressed yet.'),
    'gull:matches': () => say('gull', 'Kek? (He sniffs the matches and looks deeply disappointed in me.)'),
    'shed:key': () => say('odile', 'It is already open.'),
    'marrow:oil': () => say('marrow', 'I do not drink on duty.'),
    'marrow:wick': () => say('marrow', 'If you dangle that in front of me I will have to play with it, and neither of us has the time.'),
    'gull:key': () => say('gull', 'Kek! (He tries to take it back. I keep my hand closed.)'),
    'gull:oil': () => say('odile', 'Oil and feathers. No.'),
    'gull:ember': () => say('odile', 'Roast gull would solve some problems, but not mine.'),
    'lamp:herring': () => say('odile', 'I am not that desperate for supper.'),
    'lamp:key': () => say('odile', 'The lamp has no lock. It just wants feeding.'),
    'shed:herring': () => say('odile', 'The padlock is not hungry.'),
    'bell:herring': () => say('odile', 'A fish-clapper. Marrow would never forgive me.'),
    'rack:herring': () => say('odile', 'I could hang it back... but Sixpence has been eyeing it from the lighthouse window.'),
  };
  const key = `${spotId}:${itemId}`;
  if (answers[key]) return answers[key]();
  act(() => game.sfx('nope'));
  say('odile', `The ${item.name} and that do not belong together.`);
}

/** Odile thinks aloud about what to do next (the ? key): one nudge, never the whole answer. */
export function nextStepHint(game) {
  const { story } = game;
  const f = story.flags;
  const m = story.memory;
  if (f.lampLit) return 'The lamp is lit. Nothing left to do but watch the Halcyon come home.';
  if (!m.talks && !m.readNotice) return 'Marrow knows everything on this wharf. And the noticeboard might say why tonight matters.';
  if (!f.shedOpen && !game.has('key')) {
    if (f.gullOnNest && game.has('herring')) return 'Sixpence would sell his own mother for supper, Marrow said. I have supper in my pocket.';
    if (f.gullOnNest && f.herringOnRack) return m.askedAboutKey || m.triedGrabKey ? 'That gull wants a trade, and gulls trade in fish. There is one drying on the rack.' : 'The shed is locked. Who on this wharf collects shiny things? Marrow would know.';
    return 'Someone has the keeper\'s key. Marrow might know who.';
  }
  if (!f.shedOpen) return 'A brass key stamped KEEPER, and a shed with a padlock stamped KEEPER.';
  if (f.shelfFull) return 'The shed is open. The keeper kept his spare lamp kit inside.';
  if (!f.lampWick || !f.lampOil) return 'Wick and oil go into the great lamp, up in the lamp room.';
  if (!game.has('ember')) {
    if (story.marrowMood === 'cross' && !m.apologised && !m.excused) return 'The matches are damp. Marrow\'s pipe never goes out, but he is cross with me. I may need to make amends.';
    return 'The matches are damp. Marrow\'s pipe never goes out. Ask nicely.';
  }
  return 'Marrow\'s ember, the dressed lamp. Up the stairs, Odile.';
}

/** The ending's lines, each one a memory of how this night was played. */
export function epilogueLines(story) {
  const m = story.memory;
  const lines = ['The great lamp turns. Its beam finds the Teeth, and the Halcyon slips between them safe.'];
  if (m.apologised) lines.push('Marrow has decided you are "tolerable", which from a ferry-cat is a knighthood.');
  else if (m.excused) lines.push('Marrow was right and cross, both at once. He will warm to you by spring.');
  else if (m.bellRings > 0) lines.push('Marrow will tell this story for years, mostly the part about the bell.');
  else lines.push('Marrow purrs, once, which he will deny.');
  if (m.fedGull) lines.push('Sixpence has adopted you. He follows your lantern every night, hoping.');
  if (m.readLog) lines.push('You sign the keeper\'s log: "Lamp lit. Gull fed. Cat consulted."');
  else lines.push('You hang the brass key back on its nail, where a gull cannot reach it.');
  lines.push(`Marrow spoke with you ${m.talks} time${m.talks === 1 ? '' : 's'}. He remembers every one.`);
  return lines;
}
