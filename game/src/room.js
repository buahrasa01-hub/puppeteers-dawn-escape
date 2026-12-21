// The Puppeteer's Dawn — Canvas 2D painting of one wayang workshop room.
// Pure drawing; labels are handled by the UI. Only carved signs here.

export const LAYOUT = {
  batik: { x: 96, y: 158, w: 168, h: 300 },
  chest: { x: 96, y: 470, w: 168, h: 96 },
  gongs: [
    { x: 872, y: 300, r: 34, name: 'Gong Ageng' },
    { x: 968, y: 246, r: 27, name: 'Kempul' },
    { x: 1010, y: 340, r: 25, name: 'Kenong' },
    { x: 922, y: 402, r: 23, name: 'Kethuk' },
    { x: 1030, y: 428, r: 20, name: 'Bonang' },
  ],
  door: { x: 1134, y: 88, w: 120, h: 430 },
  screen: { x: 330, y: 140, w: 430, h: 330 },
  window: { x: 148, y: 60, w: 132, h: 90 },
  lamp: { x: 622, y: 318 },
  cat: { x: 690, y: 560 },
  shelf: { x: 1076, y: 118, w: 128, h: 70 },
  flask: { x: 556, y: 470 },
};

// ---- small drawing utilities -------------------------------------------------

function rgba(r, g, b, a) {
  return `rgba(${r},${g},${b},${a})`;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t),
  ];
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Soft shadow helper.
function softShadow(ctx, x, y, spread, blur) {
  ctx.shadowColor = rgba(0, 0, 0, 0.45);
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = spread;
  ctx.shadowOffsetY = spread * 1.4;
}

function noShadow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

// ---- palette ----------------------------------------------------------------

const PAL = {
  teak: [92, 58, 38],
  teakDeep: [62, 38, 24],
  teakDark: [44, 27, 17],
  amber: [255, 178, 82],
  amberHi: [255, 214, 138],
  gold: [216, 162, 74],
  goldHi: [244, 204, 116],
  cream: [238, 224, 198],
  night: [16, 28, 62],
  nightLow: [26, 46, 96],
  dawn: [255, 158, 110],
  batik: [176, 96, 56],
  batikDeep: [120, 62, 40],
  indigo: [56, 74, 130],
  line: [26, 18, 12],
};

// ---- hint / focus outline ---------------------------------------------------

function drawOutline(ctx, x, y, w, h, state, t) {
  if (state.focusId) {
    ctx.strokeStyle = rgba(255, 255, 255, 0.7 + 0.3 * Math.sin(t * 5));
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
  }
  if (state.hintTarget) {
    const pulse = 0.35 + 0.3 * Math.sin(t * 3.2);
    ctx.strokeStyle = rgba(244, 204, 116, pulse + 0.3);
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
    ctx.setLineDash([]);
  }
}

// ---- the big picture --------------------------------------------------------

export function drawRoom(ctx, state, t) {
  const W = 1280;
  const H = 720;
  ctx.clearRect(0, 0, W, H);

  paintWalls(ctx, state, t);
  paintFloor(ctx, state, t);
  paintBackWallProps(ctx, state, t);

  drawWindow(ctx, state, t);
  drawBatik(ctx, state, t);
  drawGongs(ctx, state, t);
  drawScreen(ctx, state, t);
  drawShelf(ctx, state, t);
  drawLamp(ctx, state, t);
  drawChest(ctx, state, t);
  drawFlaskTable(ctx, state, t);
  drawDoor(ctx, state, t);
  drawCat(ctx, state, t);

  paintAmbient(ctx, state, t);
}

// ---- walls & floor ----------------------------------------------------------

function paintWalls(ctx, state, t) {
  // Back wall, warm lamplit teak panelling.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#3d2717');
  wall.addColorStop(1, '#241508');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);

  // Panel lines.
  ctx.strokeStyle = rgba(20, 12, 6, 0.35);
  ctx.lineWidth = 2;
  for (let y = 100; y < 560; y += 74) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 0; x < 1280; x += 108) {
    ctx.beginPath();
    ctx.moveTo(x, 100);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }

  // Horizontal beams across the top.
  ctx.fillStyle = PAL.teakDeep.join(',');
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  ctx.fillRect(0, 0, 1280, 58);

  // Ceiling plank shading.
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  ctx.fillRect(0, 58, 1280, 42);
  ctx.strokeStyle = rgba(10, 6, 3, 0.5);
  ctx.lineWidth = 3;
  for (let x = 60; x < 1280; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 100);
    ctx.stroke();
  }

  // Warm light spill center.
  const glow = ctx.createRadialGradient(620, 300, 20, 620, 300, 520);
  glow.addColorStop(0, rgba(255, 190, 100, 0.22));
  glow.addColorStop(1, rgba(255, 190, 100, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 560);
}

function paintFloor(ctx, state, t) {
  // Wooden floor planks.
  ctx.fillStyle = '#261709';
  ctx.fillRect(0, 560, 1280, 160);

  // Plank boards.
  ctx.fillStyle = '#2e1b0c';
  for (let i = 0; i < 6; i++) {
    const y = 560 + i * 27;
    ctx.fillRect(0, y, 1280, 26);
  }
  ctx.strokeStyle = rgba(8, 5, 2, 0.6);
  ctx.lineWidth = 1.5;
  for (let y = 560; y < 720; y += 27) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Vertical seams per board with slight stagger.
  for (let row = 0; row < 6; row++) {
    const off = (row * 137) % 300;
    const y0 = 560 + row * 27;
    for (let x = off; x < 1280; x += 300) {
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y0 + 26);
      ctx.stroke();
    }
  }

  // Warm pool of lamp light on the floor.
  const pool = ctx.createRadialGradient(620, 640, 10, 620, 640, 420);
  pool.addColorStop(0, rgba(255, 190, 100, 0.28));
  pool.addColorStop(1, rgba(255, 190, 100, 0));
  ctx.fillStyle = pool;
  ctx.fillRect(0, 560, 1280, 160);
}

// ---- background props (carved sign, shadow puppets on wall) -----------------

function paintBackWallProps(ctx, state, t) {
  // Small carved sign hanging near the gongs.
  const sx = 832;
  const sy = 104;
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  roundRect(ctx, sx, sy, 150, 42, 6);
  ctx.fill();
  ctx.strokeStyle = rgba(14, 9, 4, 0.8);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = rgba(230, 190, 120, 0.5);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sx + 8, sy + 8);
  ctx.lineTo(sx + 142, sy + 8);
  ctx.stroke();
  // Carved horizontal accent notches.
  ctx.fillStyle = rgba(14, 9, 4, 0.5);
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(sx + 14 + i * 26, sy + 24, 16, 4);
  }

  // A couple of dark wayang silhouettes pinned far-left wall as decor.
  drawWallSilhouette(ctx, 46, 180, 0.75, t, 'puppet1');
  drawWallSilhouette(ctx, 70, 280, 0.6, t, 'puppet2');
}

function drawWallSilhouette(ctx, x, y, s, t, kind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = rgba(10, 7, 5, 0.75);
  const sway = Math.sin(t * 0.8 + (kind === 'puppet1' ? 0 : 2)) * 1.5;
  ctx.translate(sway, 0);
  // Abstract slender puppet body.
  ctx.beginPath();
  ctx.arc(0, -90, 16, 0, Math.PI * 2);
  ctx.moveTo(0, -70);
  ctx.lineTo(0, 30);
  ctx.lineTo(-26, 46);
  ctx.lineTo(-6, 36);
  ctx.lineTo(0, 74);
  ctx.lineTo(8, 34);
  ctx.lineTo(28, 46);
  ctx.lineTo(6, 28);
  ctx.lineTo(0, -70);
  ctx.fill();
  ctx.restore();
}

// ---- wayang shadow screen ---------------------------------------------------

function drawScreen(ctx, state, t) {
  const s = LAYOUT.screen;
  const x = s.x;
  const y = s.y;
  const w = s.w;
  const h = s.h;

  // Wooden frame behind.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  roundRect(ctx, x - 16, y - 14, w + 32, h + 28, 10);
  ctx.fill();
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  ctx.fillRect(x - 8, y + h + 8, w + 16, 26);
  ctx.fillRect(x - 20, y + h + 24, w + 40, 8);

  // Screen cloth — cream, glowing from lamp behind.
  let tint = [244, 230, 200];
  if (state.dawn > 0) {
    tint = mix(tint, [255, 214, 178], state.dawn * 0.5);
  }
  ctx.fillStyle = `rgb(${tint})`;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();

  // Slight linen texture.
  ctx.strokeStyle = rgba(150, 130, 100, 0.08);
  ctx.lineWidth = 1;
  for (let px = 0; px < w; px += 6) {
    ctx.beginPath();
    ctx.moveTo(x + px, y);
    ctx.lineTo(x + px, y + h);
    ctx.stroke();
  }

  // Puppet silhouettes on the screen that sway with time.
  drawPuppetSilhouette(ctx, x + 110, y + h - 30, 1.15, t, 0, 'alim');
  drawPuppetSilhouette(ctx, x + 250, y + h - 34, 1.0, t, 2.2, 'clown');
  drawPuppetSilhouette(ctx, x + 350, y + h - 28, 0.85, t, 4.4, 'princess');

  // Warm glow spilling from behind screen onto surrounding wall.
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, 300);
  g.addColorStop(0, rgba(255, 220, 160, 0.18));
  g.addColorStop(1, rgba(255, 220, 160, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - 80, y - 80, w + 160, h + 160);

  // Frame trim with carved corners.
  ctx.strokeStyle = `rgb(${PAL.teakDeep})`;
  ctx.lineWidth = 8;
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 6);
  ctx.stroke();

  drawOutline(ctx, x - 16, y - 14, w + 32, h + 28, state, t);
}

function drawPuppetSilhouette(ctx, cx, baseY, scale, t, phase, kind) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  const sway = Math.sin(t * 0.9 + phase) * 3.5;
  ctx.translate(sway, 0);
  ctx.fillStyle = rgba(12, 10, 14, 0.92);
  ctx.strokeStyle = rgba(12, 10, 14, 0.92);

  // Central control rod (dalang stick).
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -60);
  ctx.lineTo(0, 96);
  ctx.stroke();

  // Torso.
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, 40);
  ctx.quadraticCurveTo(12, 62, 24, 70);
  ctx.quadraticCurveTo(2, 56, -12, 40);
  ctx.closePath();
  ctx.fill();

  // Profile head facing left with a tall headdress.
  ctx.beginPath();
  ctx.moveTo(-2, -50);
  ctx.quadraticCurveTo(-20, -56, -18, -86);
  ctx.lineTo(-10, -104);
  ctx.lineTo(-2, -96);
  ctx.lineTo(2, -120);
  ctx.lineTo(8, -98);
  ctx.lineTo(18, -104);
  ctx.quadraticCurveTo(18, -74, 12, -52);
  ctx.closePath();
  ctx.fill();

  // Arm rod controlling the puppet's arm.
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-34, 24);
  ctx.stroke();
  ctx.restore();
}

// ---- batik cloth ------------------------------------------------------------

function drawBatik(ctx, state, t) {
  const b = LAYOUT.batik;
  const x = b.x;
  const y = b.y;
  const w = b.w;
  const h = b.h;

  // Hanging rod with tassels.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  ctx.fillRect(x - 8, y - 12, w + 16, 10);
  ctx.fillStyle = rgba(20, 12, 6, 0.7);
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x - 6 + i * 48, y - 2, 4, 8);
  }

  // Rectangular hanging cloth with a gently wavy bottom edge.
  ctx.fillStyle = `rgb(${PAL.indigo})`;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  const waves = 5;
  for (let i = waves; i >= 0; i--) {
    const seg = w / waves;
    const px = x + seg * i;
    const cx = x + seg * (i - 0.5);
    const amp = (i % 2 === 0 ? 1 : -1) * 5;
    ctx.quadraticCurveTo(cx, y + h + amp, px, y + h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rust fringe strip along the lower edge.
  ctx.fillStyle = `rgb(${PAL.batikDeep})`;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h - 12);
  ctx.lineTo(x + w, y + h - 12);
  ctx.lineTo(x + w, y + h);
  const fwaves = 5;
  for (let i = fwaves; i >= 0; i--) {
    const seg = w / fwaves;
    const px = x + seg * i;
    const cx = x + seg * (i - 0.5);
    const amp = (i % 2 === 0 ? 1 : -1) * 5;
    ctx.quadraticCurveTo(cx, y + h + amp, px, y + h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Visible motif pattern in rows: flowers, dots, waves, moons.
  // Row 1: flowers (4). Row 2: dots (7). Row 3: waves (2). Row 4: moons (9).
  const rows = [
    { kind: 'flower', count: 4, y: y + 34 },
    { kind: 'dot', count: 7, y: y + 82 },
    { kind: 'wave', count: 2, y: y + 130 },
    { kind: 'moon', count: 9, y: y + 178 },
  ];

  ctx.strokeStyle = rgba(206, 118, 66, 0.95);
  ctx.lineWidth = 2;
  ctx.fillStyle = rgba(206, 118, 66, 0.95);

  for (const row of rows) {
    const spacing = w / (row.count + 1);
    for (let i = 0; i < row.count; i++) {
      const cx = x + spacing * (i + 1);
      drawBatikMotif(ctx, row.kind, cx, row.y, 11);
    }
  }

  drawOutline(ctx, x - 10, y - 16, w + 20, h + 16, state, t);
}

function drawBatikMotif(ctx, kind, cx, cy, s) {
  if (kind === 'flower') {
    // 8-petal flower.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * s * 0.8, cy + Math.sin(a) * s * 0.8, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'dot') {
    // Concentric dot.
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'wave') {
    // Two stacked waves.
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - s, cy + k * s * 0.7);
      ctx.bezierCurveTo(cx - s * 0.4, cy - s * 0.4 + k * s * 0.7, cx + s * 0.4, cy + s * 0.5 + k * s * 0.7, cx + s, cy + k * s * 0.7);
      ctx.stroke();
    }
  } else if (kind === 'moon') {
    // Crescent moon.
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + s * 0.35, cy - s * 0.2, s * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ---- gamelan gongs -----------------------------------------------------------

function drawGongs(ctx, state, t) {
  // Carved wooden frame holding the gongs.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  roundRect(ctx, 848, 208, 214, 248, 12);
  ctx.fill();
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  roundRect(ctx, 852, 212, 206, 240, 10);
  ctx.fill();

  // Carved accents on the frame.
  ctx.strokeStyle = rgba(200, 160, 90, 0.4);
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const fy = 222 + i * 78;
    ctx.beginPath();
    ctx.moveTo(856, fy);
    ctx.lineTo(1054, fy);
    ctx.stroke();
  }

  LAYOUT.gongs.forEach((g, idx) => {
    drawGong(ctx, g, idx, state, t);
  });

  drawOutline(ctx, 848, 208, 214, 248, state, t);
}

function drawGong(ctx, gong, idx, state, t) {
  const x = gong.x;
  const y = gong.y;
  const r = gong.r;
  const glowing = state.gongGlow === idx;

  // Boss (raised centre) + rim.
  const gold = glowing
    ? `rgb(${PAL.goldHi})`
    : `rgb(${PAL.gold})`;
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgb(${PAL.goldHi})`;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Dark rim groove.
  ctx.strokeStyle = rgba(40, 26, 12, 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Highlight arc.
  ctx.strokeStyle = rgba(255, 245, 200, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.7, Math.PI * 1.05, Math.PI * 1.45);
  ctx.stroke();

  // Carved name plate under gong.
  ctx.fillStyle = rgba(30, 18, 8, 0.75);
  roundRect(ctx, x - 26, y + r + 8, 52, 16, 4);
  ctx.fill();

  if (glowing) {
    const pulse = 0.5 + 0.35 * Math.sin(t * 5);
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3);
    g.addColorStop(0, rgba(255, 214, 138, pulse));
    g.addColorStop(1, rgba(255, 214, 138, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- chest ------------------------------------------------------------------

function drawChest(ctx, state, t) {
  const c = LAYOUT.chest;
  const x = c.x;
  const y = c.y;
  const w = c.w;
  const h = c.h;

  // Chest body with curved lid.
  ctx.fillStyle = `rgb(${PAL.teak})`;
  ctx.beginPath();
  ctx.moveTo(x, y + 20);
  ctx.bezierCurveTo(x + w * 0.1, y - 12, x + w * 0.9, y - 12, x + w, y + 20);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Lid line and clasp.
  ctx.strokeStyle = rgba(20, 12, 6, 0.8);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 20);
  ctx.quadraticCurveTo(x + w / 2, y + 6, x + w, y + 20);
  ctx.stroke();

  // Brass keypad plate on the front.
  ctx.fillStyle = `rgb(${PAL.gold})`;
  roundRect(ctx, x + w / 2 - 30, y + 40, 60, 44, 6);
  ctx.fill();
  ctx.strokeStyle = rgba(40, 26, 12, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = rgba(30, 20, 10, 0.9);
  roundRect(ctx, x + w / 2 - 20, y + 50, 40, 22, 4);
  ctx.fill();
  // Four dots on the plate.
  ctx.fillStyle = rgba(230, 200, 140, 0.9);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + w / 2 - 15 + i * 10, y + 61, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // When open, the lid is raised and the inside glows.
  if (state.chestOpen) {
    const openAmt = state.chestOpen ? 1 : 0;
    ctx.fillStyle = `rgb(${PAL.teakDark})`;
    ctx.beginPath();
    ctx.moveTo(x, y + 20);
    ctx.bezierCurveTo(x + w * 0.1, y - 30 - 20 * openAmt, x + w * 0.9, y - 30 - 20 * openAmt, x + w, y + 20);
    ctx.lineTo(x + w, y + 12);
    ctx.lineTo(x, y + 12);
    ctx.closePath();
    ctx.fill();
    // Interior glow.
    const ig = ctx.createRadialGradient(x + w / 2, y + 22, 5, x + w / 2, y + 22, 60);
    ig.addColorStop(0, rgba(255, 214, 138, 0.5));
    ig.addColorStop(1, rgba(255, 214, 138, 0));
    ctx.fillStyle = ig;
    ctx.fillRect(x, y, w, 60);
  }

  drawOutline(ctx, x - 6, y - 14, w + 12, h + 20, state, t);
}

// ---- door -------------------------------------------------------------------

function drawDoor(ctx, state, t) {
  const d = LAYOUT.door;
  const x = d.x;
  const y = d.y;
  const w = d.w;
  const h = d.h;
  const open = state.doorOpen || 0;

  // Doorframe (fixed).
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  ctx.fillRect(x - 12, y - 12, w + 24, h + 24);

  // Dawn light spilling through the opening.
  if (open > 0) {
    const dawnT = open * (0.4 + state.dawn * 0.6);
    const g = ctx.createLinearGradient(x + w, y, x + w + 130, y);
    g.addColorStop(0, rgba(255, 158, 110, dawnT * 0.8));
    g.addColorStop(1, rgba(255, 158, 110, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x + w, y, 140, h);
  }

  // The door itself — shifts right when ajar.
  const doorX = x + open * 26;
  ctx.save();
  ctx.translate(doorX, 0);
  ctx.fillStyle = `rgb(${PAL.teak})`;
  ctx.fillRect(0, y, w, h);
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  ctx.fillRect(0, y, 10, h); // hinge edge
  ctx.fillRect(w - 6, y, 6, h);

  // Two vertical carved panels.
  ctx.fillStyle = rgba(30, 18, 8, 0.6);
  ctx.fillRect(16, y + 30, w / 2 - 30, h - 60);
  ctx.fillRect(w / 2 + 14, y + 30, w / 2 - 30, h - 60);

  // Three distinct locks along the right edge.
  const lockY = [y + 78, y + 190, y + 300];
  const openState = state.locksOpen || [false, false, false];
  drawKeypadLock(ctx, w - 10, lockY[0], openState[0], t);
  drawDialLock(ctx, w - 10, lockY[1], openState[1], t);
  drawKerisLock(ctx, w - 10, lockY[2], openState[2], t);
  ctx.restore();

  drawOutline(ctx, x - 12, y - 12, w + 24, h + 24, state, t);
}

function drawKeypadLock(ctx, x, y, opened, t) {
  // Small brass keypad plate.
  ctx.fillStyle = opened ? `rgb(${PAL.goldHi})` : `rgb(${PAL.gold})`;
  roundRect(ctx, x - 26, y - 18, 52, 36, 5);
  ctx.fill();
  ctx.strokeStyle = rgba(30, 18, 8, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = rgba(30, 20, 10, 0.85);
  roundRect(ctx, x - 18, y - 8, 36, 16, 3);
  ctx.fill();
  if (opened) {
    ctx.fillStyle = rgba(90, 200, 120, 0.95);
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OK', x, y + 2);
  }
}

function drawDialLock(ctx, x, y, opened, t) {
  ctx.fillStyle = `rgb(${PAL.gold})`;
  ctx.beginPath();
  ctx.arc(x - 2, y, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(30, 18, 8, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = `rgb(${PAL.goldHi})`;
  ctx.beginPath();
  ctx.arc(x - 2, y, 8, 0, Math.PI * 2);
  ctx.fill();
  // Dial notch that rotates when opened.
  ctx.strokeStyle = rgba(30, 18, 8, 0.8);
  ctx.lineWidth = 2;
  const ang = (opened ? 2.4 : 0) + (opened ? Math.sin(t * 4) * 0.2 : 0);
  ctx.beginPath();
  ctx.moveTo(x - 2, y);
  ctx.lineTo(x - 2 + Math.cos(ang) * 10, y + Math.sin(ang) * 10);
  ctx.stroke();
}

function drawKerisLock(ctx, x, y, opened, t) {
  // Keyhole with a keris (wavy dagger) handle motif.
  ctx.fillStyle = `rgb(${PAL.gold})`;
  ctx.beginPath();
  ctx.arc(x - 2, y - 6, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(30, 18, 8, 0.75);
  ctx.beginPath();
  ctx.arc(x - 2, y - 6, 4, 0, Math.PI * 2);
  ctx.fill();
  if (opened) {
    ctx.strokeStyle = `rgb(${PAL.goldHi})`;
    ctx.lineWidth = 2.5;
    // Keris handle shown angled.
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 8);
    ctx.quadraticCurveTo(x + 2, y - 18, x - 6, y - 30);
    ctx.stroke();
    ctx.fillStyle = rgba(120, 210, 150, 0.95);
    ctx.beginPath();
    ctx.arc(x - 6, y - 32, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- window ----------------------------------------------------------------

function drawWindow(ctx, state, t) {
  const wnd = LAYOUT.window;
  const x = wnd.x;
  const y = wnd.y;
  const w = wnd.w;
  const h = wnd.h;

  // Window frame.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);

  // Night sky inside, lightening with dawn.
  const nightTint = mix(PAL.night, PAL.dawn, state.dawn);
  ctx.fillStyle = `rgb(${nightTint})`;
  ctx.fillRect(x, y, w, h);

  // A sliver of moon that fades as dawn comes.
  if (state.dawn < 0.8) {
    ctx.fillStyle = rgba(220, 228, 250, 0.7 - state.dawn * 0.6);
    ctx.beginPath();
    ctx.arc(x + 78, y + 30, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cross bars.
  ctx.strokeStyle = `rgb(${PAL.teakDeep})`;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();

  // Rain streaks animated, fewer at dawn.
  const rainOpacity = 0.5 * (1 - state.dawn * 0.9);
  ctx.strokeStyle = rgba(170, 190, 230, rainOpacity);
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const px = x + ((i * 37) % w);
    const speed = 60 + (i % 4) * 18;
    const off = (t * speed) % (h + 30);
    const yy = y + off - 15;
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + 2, yy + 13);
    ctx.stroke();
  }

  // Warm lamp reflection glinting on the glass.
  ctx.fillStyle = rgba(255, 190, 100, 0.12);
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 4);
  ctx.lineTo(x + w / 2, y + 4);
  ctx.lineTo(x + 14, y + h - 4);
  ctx.closePath();
  ctx.fill();

  drawOutline(ctx, x - 10, y - 10, w + 20, h + 20, state, t);
}

// ---- oil lamp ---------------------------------------------------------------

function drawLamp(ctx, state, t) {
  const l = LAYOUT.lamp;
  const x = l.x;
  const y = l.y;

  // Stand base.
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  ctx.beginPath();
  ctx.moveTo(x - 34, 620);
  ctx.lineTo(x + 34, 620);
  ctx.lineTo(x + 22, 612);
  ctx.lineTo(x - 22, 612);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgb(${PAL.teak})`;
  ctx.fillRect(x - 8, 470, 16, 145);
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  roundRect(ctx, x - 26, 466, 52, 12, 6);
  ctx.fill();

  // Lamp body (brass reservoir).
  ctx.fillStyle = `rgb(${PAL.gold})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgb(${PAL.goldHi})`;
  ctx.fillRect(x - 8, y - 22, 16, 8);
  // Wick/finial.
  ctx.fillStyle = `rgb(${PAL.teakDark})`;
  ctx.fillRect(x - 3, y - 34, 6, 14);

  // Flame — flickers with time.
  const flick = Math.sin(t * 6) * 1.5 + Math.sin(t * 13.7) * 0.8;
  const fh = 26 + flick;
  ctx.fillStyle = `rgb(255, 224, 150)`;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 - fh);
  ctx.quadraticCurveTo(x + 7, y - 34 - fh * 0.5, x + 5, y - 32);
  ctx.quadraticCurveTo(x, y - 30, x - 5, y - 32);
  ctx.quadraticCurveTo(x - 7, y - 34 - fh * 0.5, x, y - 34 - fh);
  ctx.fill();
  ctx.fillStyle = `rgb(255, 246, 210)`;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 - fh * 0.55);
  ctx.quadraticCurveTo(x + 3, y - 34 - fh * 0.3, x + 2, y - 32);
  ctx.quadraticCurveTo(x, y - 31, x - 2, y - 32);
  ctx.quadraticCurveTo(x - 3, y - 34 - fh * 0.3, x, y - 34 - fh * 0.55);
  ctx.fill();

  // Radial glow around lamp.
  const g = ctx.createRadialGradient(x, y, 5, x, y, 260);
  g.addColorStop(0, rgba(255, 214, 138, 0.5));
  g.addColorStop(0.5, rgba(255, 190, 100, 0.16));
  g.addColorStop(1, rgba(255, 190, 100, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - 260, y - 260, 520, 520);

  // Lamp angle indicator — a thin gold marker arm.
  const ang = ((state.lampAngle || 0) * Math.PI) / 180;
  ctx.strokeStyle = rgba(244, 204, 116, 0.9);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x + Math.sin(ang) * 38, y - 18 - Math.cos(ang) * 38);
  ctx.stroke();

  drawOutline(ctx, x - 40, y - 70, 80, 120, state, t);
}

// ---- sleeping cat -----------------------------------------------------------

function drawCat(ctx, state, t) {
  const c = LAYOUT.cat;
  const x = c.x;
  const y = c.y;

  // Breathing: body rises and falls slowly.
  const breath = Math.sin(t * 1.6) * 3;
  ctx.save();
  ctx.translate(x, y + breath);

  // Body.
  ctx.fillStyle = `rgb(70, 54, 40)`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head tucked.
  ctx.beginPath();
  ctx.arc(-34, 14, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-46, -2);
  ctx.lineTo(-40, -18);
  ctx.lineTo(-34, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.lineTo(-24, -20);
  ctx.lineTo(-20, -6);
  ctx.closePath();
  ctx.fill();
  // Dark stripes.
  ctx.strokeStyle = rgba(30, 22, 16, 0.7);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(-6, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -22);
  ctx.lineTo(14, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -18);
  ctx.lineTo(28, 8);
  ctx.stroke();

  // Tail curling and swishing.
  const tailAng = Math.sin(t * 1.1) * 0.3;
  ctx.save();
  ctx.translate(48, -6);
  ctx.rotate(tailAng);
  ctx.strokeStyle = `rgb(70, 54, 40)`;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(34, -6, 30, -34);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  drawOutline(ctx, x - 58, y - 40, 116, 72, state, t);
}

// ---- shelf with hanging puppets --------------------------------------------

function drawShelf(ctx, state, t) {
  const sh = LAYOUT.shelf;
  const x = sh.x;
  const y = sh.y;
  const w = sh.w;
  const h = sh.h;

  // Shelf bracket and board.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  ctx.fillRect(x - 6, y + h, w + 12, 12);
  ctx.fillStyle = `rgb(${PAL.teak})`;
  ctx.fillRect(x - 10, y + h - 2, w + 20, 10);
  ctx.fillRect(x + w / 2 - 5, y + h + 12, 10, 26); // bracket

  // Hanging puppets (small silhouettes swaying gently).
  const puppets = [
    { px: x + 20, py: y + h, s: 0.42, phase: 0 },
    { px: x + 56, py: y + h, s: 0.5, phase: 1.8 },
    { px: x + 92, py: y + h, s: 0.44, phase: 3.4 },
  ];
  ctx.fillStyle = rgba(12, 10, 14, 0.85);
  for (const p of puppets) {
    const sway = Math.sin(t * 0.7 + p.phase) * 2.5;
    ctx.save();
    ctx.translate(p.px + sway, p.py);
    ctx.scale(p.s, p.s);
    // Simple puppet.
    ctx.beginPath();
    ctx.arc(0, -46, 12, 0, Math.PI * 2);
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 12);
    ctx.lineTo(-12, 30);
    ctx.lineTo(-4, 22);
    ctx.lineTo(0, 34);
    ctx.lineTo(4, 22);
    ctx.lineTo(12, 30);
    ctx.lineTo(4, 12);
    ctx.lineTo(0, -34);
    ctx.fill();
    ctx.restore();
  }

  drawOutline(ctx, x - 10, y - 6, w + 20, h + 40, state, t);
}

// ---- oil flask on a small table ---------------------------------------------

function drawFlaskTable(ctx, state, t) {
  const f = LAYOUT.flask;
  const x = f.x;
  const y = f.y;

  // Small side table.
  ctx.fillStyle = `rgb(${PAL.teakDeep})`;
  roundRect(ctx, x - 34, y, 68, 8, 4);
  ctx.fill();
  ctx.fillRect(x - 8, y + 8, 16, 74);
  ctx.fillRect(x - 30, y + 76, 60, 8);

  // Oil flask (amber glass).
  ctx.fillStyle = rgba(200, 130, 60, 0.8);
  ctx.beginPath();
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x - 9, y - 30);
  ctx.lineTo(x - 9, y - 2);
  ctx.quadraticCurveTo(x - 9, y + 4, x, y + 6);
  ctx.quadraticCurveTo(x + 9, y + 4, x + 9, y - 2);
  ctx.lineTo(x + 9, y - 30);
  ctx.closePath();
  ctx.fill();
  // Glass shine.
  ctx.strokeStyle = rgba(255, 255, 255, 0.35);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 36);
  ctx.lineTo(x - 4, y - 4);
  ctx.stroke();
  // Cork stopper.
  ctx.fillStyle = `rgb(140, 96, 56)`;
  roundRect(ctx, x - 4, y - 52, 8, 12, 3);
  ctx.fill();
  // Dark oil inside visible through glass.
  ctx.fillStyle = rgba(50, 30, 12, 0.5);
  ctx.beginPath();
  ctx.arc(x, y - 10, 7, 0, Math.PI * 2);
  ctx.fill();

  drawOutline(ctx, x - 40, y - 56, 80, 80, state, t);
}

// ---- ambient: dust motes & vignette ----------------------------------------

function paintAmbient(ctx, state, t) {
  // Dust motes floating in the lamp light.
  for (let i = 0; i < 30; i++) {
    const px = 300 + ((i * 97 + Math.floor(t * 8)) % 620);
    const py = 120 + ((i * 53 + Math.floor(t * 5)) % 300);
    const tw = 0.12 + 0.1 * Math.sin(t * 3 + i);
    ctx.fillStyle = rgba(255, 224, 170, tw);
    ctx.beginPath();
    ctx.arc(px, py, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vignette darkening edges for mood.
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 720);
  v.addColorStop(0, rgba(0, 0, 0, 0));
  v.addColorStop(1, rgba(0, 0, 0, 0.55));
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 720);
}
