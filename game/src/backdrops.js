// The two painted backdrops, each painted once into an offscreen layer from a fixed seed.
// Only things that never change live here; doors, fish, the gull and the lamp's light are
// drawn by scenes.js on top, so they can answer the player.
import { seededRandom, between } from './rng.js';
import { washVertical, glow, dabs, paintShape, inkLine, paperGrain, makeLayer } from './paint.js';
import { WIDTH, SCENE_HEIGHT } from './config.js';

/** Gannet Wharf at dusk: the shed, the drying rack, Marrow's crates, the bell and the dark lighthouse. */
export function paintWharf() {
  const [layer, ctx] = makeLayer(WIDTH, SCENE_HEIGHT);
  const rand = seededRandom(1907);

  // Sky: violet overhead, rose, then a band of amber behind the lighthouse to pull the eye there.
  washVertical(ctx, 0, 0, WIDTH, 360, [[0, '#2b2347'], [0.45, '#6b4a73'], [0.78, '#d98a6c'], [1, '#f2c48a']]);
  glow(ctx, 1010, 250, 330, 'rgba(255,214,150,0.55)');
  dabs(ctx, rand, 0, 0, WIDTH, 330, ['#3d2f5c', '#8a5b7c', '#e3a07a', '#f6d29b'], 1600, 9, 0.07);
  // A low moon half lost in haze.
  glow(ctx, 760, 120, 90, 'rgba(255,240,210,0.5)');
  ctx.fillStyle = 'rgba(255,244,222,0.85)';
  ctx.beginPath();
  ctx.arc(760, 120, 26, 0, Math.PI * 2);
  ctx.fill();
  // Long cloud ribbons.
  for (let i = 0; i < 7; i++) {
    const y = between(rand, 40, 240);
    const x = between(rand, -100, WIDTH);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = i % 2 ? '#f7c9a3' : '#4a3863';
    ctx.beginPath();
    ctx.ellipse(x, y, between(rand, 160, 320), between(rand, 8, 18), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Far headland silhouettes.
  paintShape(ctx, rand, [[0, 330], [120, 300], [260, 312], [380, 290], [470, 318], [560, 330]], '#3c3150', { ink: null, texture: ['#4b3d63', '#2e2640'], dabCount: 40 });
  ctx.fillStyle = '#3c3150';
  ctx.fillRect(0, 326, 560, 10);

  // The sea.
  washVertical(ctx, 0, 330, WIDTH, 140, [[0, '#e0a983'], [0.08, '#7a6b86'], [0.5, '#2f4a63'], [1, '#1b2c40']]);
  for (let i = 0; i < 420; i++) {
    const y = between(rand, 336, 468);
    const x = between(rand, 0, WIDTH);
    const near = (y - 330) / 140;
    ctx.save();
    ctx.globalAlpha = 0.35 * (1 - near * 0.6);
    ctx.strokeStyle = rand() < 0.3 ? '#f4cfa0' : '#5f7f99';
    ctx.lineWidth = 1 + near * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + between(rand, 10, 40) * (1 + near), y);
    ctx.stroke();
    ctx.restore();
  }

  // The lighthouse on its rock: the focal point, dark against the amber gap.
  paintShape(ctx, rand, [[860, 470], [880, 405], [940, 380], [1080, 384], [1150, 420], [1180, 470]], '#2c2737', { texture: ['#3d3548', '#1d1a26'], dabCount: 80 });
  paintShape(ctx, rand, [[948, 400], [968, 120], [1052, 120], [1072, 400]], '#e9dcc4', { texture: ['#d7c4a6', '#f6ecd8', '#bba78c'], dabCount: 160, dabSize: 12 });
  // Red bands.
  for (const [top, bot] of [[180, 214], [276, 310]]) {
    const inset = (y) => 968 - (y - 120) * (20 / 280);
    paintShape(ctx, rand, [[inset(top), top], [2020 - inset(top), top], [2020 - inset(bot), bot], [inset(bot), bot]], '#a8433d', { texture: ['#c25a48', '#7d2f31'], dabCount: 40, inkWidth: 1.4 });
  }
  // Gallery and the dead lantern house.
  paintShape(ctx, rand, [[950, 122], [1070, 122], [1078, 108], [942, 108]], '#2b2433', { inkWidth: 2 });
  paintShape(ctx, rand, [[968, 108], [968, 62], [1052, 62], [1052, 108]], '#3a4152', { texture: ['#4c566b', '#262c3a'], dabCount: 30 });
  for (const x of [988, 1010, 1032]) inkLine(ctx, rand, x, 64, x, 106, '#14121b', 2);
  paintShape(ctx, rand, [[960, 62], [1010, 30], [1060, 62]], '#2b2433', { inkWidth: 2 });
  // Door at the tower's foot (drawn here; scenes.js only adds the hover rim).
  paintShape(ctx, rand, [[992, 400], [992, 344], [1010, 330], [1028, 344], [1028, 400]], '#4a2f2a', { texture: ['#5e3b32', '#352220'], dabCount: 30 });

  // The boardwalk.
  washVertical(ctx, 0, 455, WIDTH, SCENE_HEIGHT - 455, [[0, '#6e4b3a'], [0.4, '#573a2f'], [1, '#2e1f1d']]);
  for (let y = 462; y < SCENE_HEIGHT; y += 22 + (y - 455) * 0.08) {
    inkLine(ctx, rand, 0, y, WIDTH, y + between(rand, -3, 3), '#21150f', 1.4 + (y - 455) / 120, 0.55);
  }
  for (let i = 0; i < 60; i++) {
    const y = between(rand, 465, SCENE_HEIGHT);
    const x = between(rand, 0, WIDTH);
    inkLine(ctx, rand, x, y, x + between(rand, -4, 4), y + 18, '#21150f', 1, 0.35);
  }
  dabs(ctx, rand, 0, 455, WIDTH, SCENE_HEIGHT - 455, ['#8a6248', '#3e2a22', '#a7795a'], 1100, 9, 0.1);
  // Warm reflected light on the wet planks under the sky gap.
  glow(ctx, 980, 520, 260, 'rgba(240,170,110,0.18)');
  // Pilings at the water's edge.
  for (let x = 20; x < 860; x += 96) {
    paintShape(ctx, rand, [[x, 470], [x, 430], [x + 18, 428], [x + 18, 470]], '#3b2a24', { inkWidth: 1.6, texture: ['#4c362c'], dabCount: 6 });
  }

  // The tool shed (its door is drawn by scenes.js).
  paintShape(ctx, rand, [[50, 500], [50, 250], [160, 196], [270, 250], [270, 500]], '#5b6f74', { texture: ['#6f8589', '#43555b', '#7d9593'], dabCount: 200, dabSize: 14 });
  for (let x = 62; x < 268; x += 18) inkLine(ctx, rand, x, 252 - Math.max(0, 54 - Math.abs(x - 160) * 0.5), x, 498, '#2a3438', 1, 0.4);
  paintShape(ctx, rand, [[36, 256], [160, 186], [284, 256], [272, 266], [160, 204], [48, 266]], '#7b3a33', { texture: ['#94473b', '#5e2b28'], dabCount: 40 });
  // Shed sign.
  paintShape(ctx, rand, [[104, 222], [216, 222], [216, 246], [104, 246]], '#d9c49a', { inkWidth: 1.4 });
  ctx.fillStyle = '#3a2a24';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEEPER', 160, 240);

  // The noticeboard by the shed.
  paintShape(ctx, rand, [[290, 300], [380, 300], [380, 368], [290, 368]], '#8a6a4a', { texture: ['#a07c56'], dabCount: 20 });
  inkLine(ctx, rand, 306, 368, 306, 470, '#2a1d17', 5, 0.9);
  inkLine(ctx, rand, 364, 368, 364, 470, '#2a1d17', 5, 0.9);
  paintShape(ctx, rand, [[300, 308], [344, 306], [346, 350], [302, 352]], '#efe2c6', { inkWidth: 1.1 });
  paintShape(ctx, rand, [[348, 312], [374, 314], [372, 342], [348, 340]], '#e8c9a0', { inkWidth: 1.1 });
  for (let i = 0; i < 5; i++) inkLine(ctx, rand, 306, 316 + i * 7, 338, 316 + i * 7, '#5a4a40', 1, 0.6);

  // The drying rack frame (the fish themselves come and go in scenes.js).
  inkLine(ctx, rand, 420, 470, 432, 330, '#2a1d17', 6, 0.95);
  inkLine(ctx, rand, 540, 470, 528, 330, '#2a1d17', 6, 0.95);
  inkLine(ctx, rand, 420, 340, 540, 340, '#3b2a20', 5, 0.95);
  inkLine(ctx, rand, 426, 400, 534, 400, '#3b2a20', 3, 0.8);

  // Marrow's crates, stacked.
  paintShape(ctx, rand, [[600, 520], [600, 450], [740, 450], [740, 520]], '#9a7449', { texture: ['#b38a58', '#7d5a39'], dabCount: 50 });
  paintShape(ctx, rand, [[622, 452], [622, 404], [716, 404], [716, 452]], '#a88152', { texture: ['#c09566', '#86613f'], dabCount: 40 });
  for (const [x1, y1, x2, y2] of [[600, 450, 740, 520], [740, 450, 600, 520], [622, 404, 716, 452]]) inkLine(ctx, rand, x1, y1, x2, y2, '#4a321f', 2, 0.6);
  ctx.fillStyle = '#3a2618';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SALT · GANNET', 670, 492);

  // The harbour bell on its post.
  inkLine(ctx, rand, 838, 520, 838, 300, '#2a1d17', 8, 0.95);
  inkLine(ctx, rand, 838, 306, 892, 306, '#2a1d17', 6, 0.95);

  // Foreground: a mooring bollard and coiled rope, darker and larger, to frame the scene.
  paintShape(ctx, rand, [[1180, SCENE_HEIGHT], [1188, 560], [1250, 560], [1258, SCENE_HEIGHT]], '#1f1a1c', { texture: ['#2c2528'], dabCount: 20 });
  ctx.save();
  ctx.strokeStyle = '#7a6448';
  ctx.lineWidth = 7;
  for (let r = 0; r < 4; r++) {
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(1120, 610 - r * 6, 54 - r * 8, 14 - r * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  paperGrain(ctx, rand, WIDTH, SCENE_HEIGHT);
  return layer;
}

/** The lamp room at the top of the lighthouse: the great dark lens, the gull's rafter, the keeper's desk. */
export function paintLampRoom() {
  const [layer, ctx] = makeLayer(WIDTH, SCENE_HEIGHT);
  const rand = seededRandom(2203);

  // Night through the big curved windows.
  washVertical(ctx, 0, 0, WIDTH, SCENE_HEIGHT, [[0, '#1a1b33'], [0.5, '#2c3557'], [1, '#141625']]);
  dabs(ctx, rand, 0, 60, WIDTH, 360, ['#36406a', '#4c5a86', '#222a48'], 1200, 10, 0.08);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(255,248,230,${between(rand, 0.3, 0.9)})`;
    ctx.fillRect(between(rand, 0, WIDTH), between(rand, 70, 250), 2, 2);
  }
  // Sea horizon and the faint lights of the night boat lost in fog.
  washVertical(ctx, 0, 300, WIDTH, 110, [[0, '#3b4a6b'], [1, '#1b2338']]);
  glow(ctx, 1110, 318, 40, 'rgba(255,200,120,0.6)');

  // Window frames.
  ctx.save();
  ctx.strokeStyle = '#1c1520';
  ctx.lineWidth = 16;
  for (const x of [150, 400, 880, 1130]) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(WIDTH, 250);
  ctx.stroke();
  ctx.restore();

  // The roof: a cone of dark planks, with the rafter where the gull lives.
  paintShape(ctx, rand, [[0, 0], [WIDTH, 0], [WIDTH, 80], [640, 46], [0, 80]], '#3a2620', { texture: ['#4d3329', '#2a1b17'], dabCount: 120 });
  paintShape(ctx, rand, [[880, 210], [1280, 186], [1280, 206], [880, 228]], '#4f3427', { texture: ['#6a4632'], dabCount: 30 });

  // Wall below the windows, wainscot and floor.
  paintShape(ctx, rand, [[0, 420], [WIDTH, 420], [WIDTH, 480], [0, 480]], '#5c3c2c', { texture: ['#74503a', '#45291f'], dabCount: 120 });
  washVertical(ctx, 0, 478, WIDTH, SCENE_HEIGHT - 478, [[0, '#6a4632'], [1, '#2a1a15']]);
  for (let i = 0; i < 16; i++) {
    const x = 640 + (i - 8) * 90;
    inkLine(ctx, rand, 640 + (i - 8) * 30, 480, x * 1.0 + (x - 640) * 0.9, SCENE_HEIGHT, '#22140f', 1.4, 0.5);
  }
  dabs(ctx, rand, 0, 480, WIDTH, SCENE_HEIGHT - 480, ['#8a5c40', '#3a241b'], 900, 9, 0.1);

  // The lamp's iron pedestal (the lens and its light are drawn by scenes.js).
  paintShape(ctx, rand, [[570, 520], [590, 380], [690, 380], [710, 520]], '#2d2a33', { texture: ['#3e3a46', '#1e1c24'], dabCount: 60 });
  paintShape(ctx, rand, [[540, 530], [740, 530], [726, 512], [554, 512]], '#22202a', {});

  // The keeper's desk and logbook.
  paintShape(ctx, rand, [[170, 540], [170, 430], [380, 430], [380, 540]], '#6b4530', { texture: ['#7f5539', '#523422'], dabCount: 60 });
  paintShape(ctx, rand, [[160, 436], [390, 436], [390, 420], [160, 420]], '#7c5238', {});
  // The open logbook, its pages ruled and written.
  paintShape(ctx, rand, [[206, 422], [272, 414], [276, 430], [206, 434]], '#f1e4c4', { inkWidth: 1.3, wobble: 0.8 });
  paintShape(ctx, rand, [[272, 414], [338, 422], [338, 434], [276, 430]], '#eadbb8', { inkWidth: 1.3, wobble: 0.8 });
  for (let i = 0; i < 3; i++) {
    inkLine(ctx, rand, 214, 420 + i * 4, 266, 416 + i * 4, '#5a4a40', 0.8, 0.7);
    inkLine(ctx, rand, 282, 418 + i * 4, 330, 422 + i * 4, '#5a4a40', 0.8, 0.7);
  }
  // A stub of candle: the room's only warm light until the lamp is lit.
  paintShape(ctx, rand, [[186, 420], [186, 398], [196, 398], [196, 420]], '#efe6d2', { inkWidth: 1.2 });
  glow(ctx, 191, 388, 120, 'rgba(255,180,90,0.55)');
  paintShape(ctx, rand, [[188, 398], [191, 384], [194, 398]], '#ffd27a', { ink: null });
  // Ink pot and quill.
  paintShape(ctx, rand, [[330, 420], [330, 404], [352, 404], [352, 420]], '#1e2433', {});
  inkLine(ctx, rand, 342, 404, 362, 368, '#efe6d2', 2, 0.9);

  // The brass telescope at the window.
  inkLine(ctx, rand, 470, 520, 480, 380, '#2a1d17', 5, 0.95);
  inkLine(ctx, rand, 500, 520, 480, 380, '#2a1d17', 5, 0.95);
  paintShape(ctx, rand, [[440, 372], [560, 330], [566, 344], [446, 388]], '#c49a4a', { texture: ['#e0b860', '#9a7431'], dabCount: 20 });

  // The spiral stair going down on the left.
  paintShape(ctx, rand, [[20, 620], [20, 470], [120, 470], [150, 620]], '#1a1215', { texture: ['#2a1d20'], dabCount: 30 });
  for (let i = 0; i < 5; i++) inkLine(ctx, rand, 26, 490 + i * 26, 120 + i * 6, 490 + i * 26, '#6a4a38', 3, 0.8);

  paperGrain(ctx, rand, WIDTH, SCENE_HEIGHT);
  return layer;
}
