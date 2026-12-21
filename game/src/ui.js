// ui.js - Stage 3 UI layer for "The Puppeteer's Dawn"
// Renders HUD, inventory, panels, keypad, toasts, and full-screen overlays.

const UI_WIDTH = 1280;
const UI_HEIGHT = 720;

const UI_BUTTONS = {
  hint:   { x: 960, y: 668, w: 86, h: 42 },
  pause:  { x: 1056, y: 668, w: 86, h: 42 },
  mute:   { x: 1152, y: 668, w: 86, h: 42 },
};

const INVENTORY_SLOT_W = 62;
const INVENTORY_SLOT_H = 58;
const INVENTORY_X = 110;
const INVENTORY_Y = 660;
const INVENTORY_PAD = 10;
const INVENTORY_ROWS = 1;
const INVENTORY_COLS = 6;

function inventorySlotRect(i) {
  const col = i % INVENTORY_COLS;
  const row = Math.floor(i / INVENTORY_COLS);
  return {
    x: INVENTORY_X + col * (INVENTORY_SLOT_W + INVENTORY_PAD),
    y: INVENTORY_Y + row * (INVENTORY_SLOT_H + INVENTORY_PAD),
    w: INVENTORY_SLOT_W,
    h: INVENTORY_SLOT_H,
  };
}

function keypadButtonRects() {
  const kp = { x: 306, y: 316, w: 212, h: 248 };
  const cols = 3;
  const rows = 4;
  const gap = 8;
  const bw = Math.floor((kp.w - (cols - 1) * gap) / cols);
  const bh = Math.floor((kp.h - (rows - 1) * gap) / rows);
  const keys = [];
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Enter'];
  for (let i = 0; i < digits.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    keys.push({
      key: digits[i],
      x: kp.x + col * (bw + gap),
      y: kp.y + row * (bh + gap),
      w: bw,
      h: bh,
    });
  }
  return keys;
}

function fmtTime(seconds) {
  seconds = Math.max(0, Math.floor(seconds));
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function parchment(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.fillStyle = '#ead7ae';
  ctx.strokeStyle = '#6b4a24';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawHud(ctx, s) {
  const state = s || {};
  const timeLeft = state.timeLeft == null ? 0 : state.timeLeft;
  const objectives = state.objectives || [];
  const hints = state.hints == null ? 0 : state.hints;
  const moves = state.moves == null ? 0 : state.moves;

  ctx.save();

  // Title bar
  ctx.fillStyle = 'rgba(38, 27, 16, 0.86)';
  ctx.fillRect(0, 0, UI_WIDTH, 52);

  ctx.fillStyle = '#f0dfb8';
  ctx.font = '600 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Puppeteer\'s Dawn', 20, 27);

  // Dawn timer
  ctx.font = '700 26px Georgia, serif';
  ctx.fillStyle = timeLeft <= 60 ? '#e07848' : '#c8a24a';
  const timerTxt = 'Dawn: ' + fmtTime(timeLeft);
  const dawnX = UI_WIDTH - 20;
  ctx.textAlign = 'right';
  ctx.fillText(timerTxt, dawnX, 27);
  const dawnW = ctx.measureText(timerTxt).width;

  // Moves + hints laid out to the left of the timer with clear gaps.
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#d9c49a';
  ctx.textAlign = 'right';
  const movesTxt = 'Moves ' + moves;
  const hintsTxt = 'Hints ' + hints;
  const gap = 28;
  const movesRight = dawnX - dawnW - gap;
  const hintsRight = movesRight - ctx.measureText(movesTxt).width - gap;
  ctx.fillText(movesTxt, movesRight, 27);
  ctx.fillText(hintsTxt, hintsRight, 27);

  ctx.textAlign = 'left';

  // Objective checklist bar (second row strip)
  ctx.fillStyle = 'rgba(38, 27, 16, 0.72)';
  ctx.fillRect(0, 52, UI_WIDTH, 40);

  ctx.font = '600 14px Georgia, serif';
  const checks = objectives.slice(0, 3);
  for (let i = 0; i < checks.length; i++) {
    const o = checks[i];
    const x = 20 + i * 300;
    const cx = x + 12;
    const cy = 72;
    ctx.strokeStyle = '#d9c49a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(cx - 8, cy - 8, 16, 16);
    ctx.stroke();
    if (o.done) {
      ctx.fillStyle = '#a8d08a';
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx - 1, cy + 5);
      ctx.lineTo(cx + 6, cy - 5);
      ctx.stroke();
      ctx.strokeStyle = '#a8d08a';
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx - 1, cy + 5);
      ctx.lineTo(cx + 6, cy - 5);
      ctx.stroke();
    }
    ctx.fillStyle = o.done ? '#a8d08a' : '#c8a24a';
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText((i + 1) + '. ' + (o.label || ''), x + 24, cy + 1);
  }
  ctx.restore();
}

function drawVectorIcon(ctx, id, x, y, size) {
  const s = size || 30;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5a3d22';
  ctx.fillStyle = '#5a3d22';
  switch (id) {
    case 'mallet': {
      // Round mallet head atop a stick handle.
      const hx = -s * 0.13;
      const hy = -s * 0.42;
      ctx.fillStyle = '#5a3d22';
      ctx.fillRect(hx - s * 0.07, hy + s * 0.1, s * 0.14, s * 0.75);
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(hx, hy, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'note': {
      ctx.fillStyle = '#f5ecd2';
      ctx.fillRect(-s * 0.4, -s * 0.45, s * 0.8, s * 0.9);
      ctx.strokeRect(-s * 0.4, -s * 0.45, s * 0.8, s * 0.9);
      ctx.beginPath();
      ctx.moveTo(-s * 0.25, -s * 0.15);
      ctx.lineTo(s * 0.2, -s * 0.15);
      ctx.moveTo(-s * 0.25, s * 0.05);
      ctx.lineTo(s * 0.2, s * 0.05);
      ctx.moveTo(-s * 0.25, s * 0.25);
      ctx.lineTo(s * 0.1, s * 0.25);
      ctx.stroke();
      break;
    }
    case 'keris':
    case 'key': {
      ctx.beginPath();
      ctx.arc(0, -s * 0.38, s * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.26);
      ctx.lineTo(0, -s * 0.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.2, s * 0.06, 0, s * 0.16);
      ctx.quadraticCurveTo(-s * 0.2, s * 0.26, 0, s * 0.36);
      ctx.quadraticCurveTo(s * 0.14, s * 0.44, s * 0.05, s * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.22);
      ctx.lineTo(s * 0.16, -s * 0.22);
      ctx.stroke();
      break;
    }
    case 'flask': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.45);
      ctx.lineTo(s * 0.18, -s * 0.45);
      ctx.lineTo(s * 0.18, -s * 0.32);
      ctx.quadraticCurveTo(s * 0.46, -s * 0.32, s * 0.32, s * 0.1);
      ctx.quadraticCurveTo(s * 0.26, s * 0.4, 0, s * 0.4);
      ctx.quadraticCurveTo(-s * 0.26, s * 0.4, -s * 0.32, s * 0.1);
      ctx.quadraticCurveTo(-s * 0.46, -s * 0.32, -s * 0.18, -s * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5d9a8a';
      ctx.fillRect(-s * 0.1, s * 0.1, s * 0.2, s * 0.24);
      break;
    }
    case 'feather': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.45);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.15, s * 0.45);
      ctx.quadraticCurveTo(-s * 0.1, s * 0.3, 0, -s * 0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.25, -s * 0.05);
      ctx.stroke();
      break;
    }
    case 'puppet': {
      ctx.beginPath();
      ctx.arc(0, -s * 0.3, s * 0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.08);
      ctx.lineTo(0, s * 0.35);
      ctx.moveTo(0, 0);
      ctx.lineTo(-s * 0.25, s * 0.18);
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.25, s * 0.18);
      ctx.moveTo(0, s * 0.35);
      ctx.lineTo(-s * 0.2, s * 0.5);
      ctx.moveTo(0, s * 0.35);
      ctx.lineTo(s * 0.2, s * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.5);
      ctx.lineTo(s * 0.3, -s * 0.12);
      ctx.stroke();
      break;
    }
    case 'bell': {
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.22, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.12);
      ctx.quadraticCurveTo(-s * 0.28, s * 0.25, 0, s * 0.25);
      ctx.quadraticCurveTo(s * 0.28, s * 0.25, s * 0.22, -s * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.32, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
  }
  ctx.restore();
}

export function drawInventory(ctx, s) {
  const state = s || {};
  const inventory = state.inventory || [];
  const selected = state.selected;

  ctx.save();

  // Bottom bar
  ctx.fillStyle = 'rgba(38, 27, 16, 0.9)';
  ctx.fillRect(0, 648, UI_WIDTH, 72);

  ctx.font = '600 10px Georgia, serif';
  ctx.fillStyle = '#c8a24a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Inventory', 24, 650);

  const slotY = INVENTORY_Y;
  inventory.forEach((item, i) => {
    const r = inventorySlotRect(i);
    const isSel = i === selected;
    ctx.fillStyle = isSel ? '#c8a24a' : 'rgba(217,196,154,0.16)';
    ctx.strokeStyle = isSel ? '#f0dfb8' : '#9a7b4a';
    ctx.lineWidth = isSel ? 3 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.stroke();

    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 - 8;
    drawVectorIcon(ctx, item.id || 'default', cx, cy, 24);

    ctx.fillStyle = '#f0dfb8';
    const name = item.name || '';
    let fontSize = 11;
    ctx.font = '600 ' + fontSize + 'px Georgia, serif';
    while (fontSize > 7 && ctx.measureText(name).width > r.w - 6) {
      fontSize -= 1;
      ctx.font = '600 ' + fontSize + 'px Georgia, serif';
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(name, cx, r.y + r.h - 5);
  });

  // Right-hand action buttons
  const labels = [
    { b: UI_BUTTONS.hint, t: 'Hint', i: 'h' },
    { b: UI_BUTTONS.pause, t: 'Pause', i: 'p' },
    { b: UI_BUTTONS.mute, t: 'Mute', i: 'm' },
  ];
  for (const { b, t, i } of labels) {
    ctx.fillStyle = 'rgba(217,196,154,0.16)';
    ctx.strokeStyle = '#9a7b4a';
    ctx.lineWidth = 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0dfb8';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, b.x + b.w / 2, b.y + b.h / 2 - 5);
    ctx.font = '600 11px Georgia, serif';
    ctx.fillStyle = '#c8a24a';
    ctx.fillText('(' + i + ')', b.x + b.w / 2, b.y + b.h - 10);
  }

  ctx.restore();
}

export function drawPanel(ctx, panel) {
  const p = panel || {};
  const title = p.title || '';
  const lines = p.lines || [];
  const footer = p.footer || '';

  const pw = 480;
  const ph = Math.min(480, 120 + lines.length * 30 + (footer ? 40 : 0));
  const x = (UI_WIDTH - pw) / 2;
  const y = (UI_HEIGHT - ph) / 2;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  parchment(ctx, x, y, pw, ph);
  ctx.fillStyle = '#5a3d22';
  ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(title, x + pw / 2, y + 20);

  ctx.font = '600 16px Georgia, serif';
  ctx.fillStyle = '#3f2c14';
  ctx.textAlign = 'left';
  let ty = y + 66;
  for (const raw of lines) {
    const wrapped = wrapLines(ctx, raw, pw - 60);
    for (const line of wrapped) {
      ctx.fillText(line, x + 30, ty);
      ty += 24;
    }
    ty += 4;
  }

  if (footer) {
    ctx.strokeStyle = '#b08a4a';
    ctx.beginPath();
    ctx.moveTo(x + 30, ty);
    ctx.lineTo(x + pw - 30, ty);
    ctx.stroke();
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = '#5a3d22';
    ctx.textAlign = 'center';
    ctx.fillText(footer, x + pw / 2, ty + 12);
  }
  ctx.restore();
}

export function drawKeypad(ctx, entered) {
  const arr = entered == null ? [] : (Array.isArray(entered) ? entered : String(entered).split(''));
  const digits = arr.map((d) => String(d));
  const p = { x: 306, y: 316, w: 212, h: 248 };
  const x = p.x;
  const y = p.y;
  const pw = p.w;
  const ph = p.h;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  parchment(ctx, x - 60, y - 90, pw + 120, ph + 140);

  ctx.fillStyle = '#5a3d22';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('Chest Keypad', x - 60 + (pw + 120) / 2, y - 78);

  // 4 digit slots
  const slotW = 38;
  const slotGap = 12;
  const slotStart = x + pw / 2 - (slotW * 4 + slotGap * 3) / 2;
  const slotY = y - 40;
  for (let i = 0; i < 4; i++) {
    const sx = slotStart + i * (slotW + slotGap);
    ctx.fillStyle = '#f5ecd2';
    ctx.strokeStyle = '#6b4a24';
    ctx.lineWidth = 2;
    roundRect(ctx, sx, slotY, slotW, slotW, 6);
    ctx.fill();
    ctx.stroke();
    if (i < digits.length) {
      ctx.fillStyle = '#3f2c14';
      ctx.font = '700 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(digits[i], sx + slotW / 2, slotY + slotW / 2 + 2);
    }
  }

  // Buttons
  const rects = keypadButtonRects();
  for (const r of rects) {
    ctx.fillStyle = r.key === 'Enter' ? '#8a5a2b' : (r.key === 'Clear' ? '#b97a4a' : '#e8d5a8');
    ctx.strokeStyle = '#6b4a24';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3f2c14';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.key, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }
  ctx.restore();
}

export function drawToast(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.font = '600 16px Georgia, serif';
  const w = ctx.measureText(text).width + 40;
  const x = (UI_WIDTH - w) / 2;
  const y = 626;
  ctx.fillStyle = 'rgba(38,27,16,0.92)';
  ctx.strokeStyle = '#9a7b4a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0dfb8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 18);
  ctx.restore();
}

function rankFromStats(s) {
  const timeLeft = s && s.timeLeft != null ? s.timeLeft : 0;
  const moves = s && s.moves != null ? s.moves : 0;
  if (timeLeft >= 600 && moves <= 20) return 'Master Puppeteer';
  if (timeLeft >= 420) return 'Dawn Trickster';
  if (timeLeft >= 180) return 'Stage Hand';
  return 'Last-Minute Escapee';
}

export function drawTitle(ctx, t) {
  const title = 'THE PUPPETEER\'S DAWN';
  const subtitle = [
    'The wayang puppets hung still as the oil-lamp guttered low.',
    'Only you can loosen the rods before first light.'
  ];
  const howTo = [
    'Explore the room by clicking objects.',
    'Solve the three locks before dawn breaks.',
    'Press Tab to cycle focus; Enter/Space to act.',
    'Use H for a hint, P to pause, M to mute.',
    'Escape the room before the dawn timer runs out.'
  ];

  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, UI_HEIGHT);
  grad.addColorStop(0, '#241a10');
  grad.addColorStop(0.6, '#3a2414');
  grad.addColorStop(1, '#1c130c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  // warm vignette
  const glow = ctx.createRadialGradient(UI_WIDTH / 2, 250, 40, UI_WIDTH / 2, 250, 700);
  glow.addColorStop(0, 'rgba(200,162,74,0.28)');
  glow.addColorStop(1, 'rgba(200,162,74,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#d9a24a';
  ctx.font = '700 12px Georgia, serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText('AN ESCAPE ROOM PUZZLE', UI_WIDTH / 2, 190);

  ctx.fillStyle = '#f0dfb8';
  ctx.font = '700 62px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText(title, UI_WIDTH / 2, 200);

  ctx.strokeStyle = '#b08a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(UI_WIDTH / 2 - 220, 288);
  ctx.lineTo(UI_WIDTH / 2 + 220, 288);
  ctx.stroke();

  ctx.font = '600 17px Georgia, serif';
  ctx.fillStyle = '#d9c49a';
  let sy = 306;
  for (const line of subtitle) {
    ctx.fillText(line, UI_WIDTH / 2, sy);
    sy += 26;
  }

  ctx.fillStyle = '#c8a24a';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('How to Play', UI_WIDTH / 2, 388);

  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#d9c49a';
  let hy = 420;
  for (const line of howTo) {
    ctx.fillText(line, UI_WIDTH / 2, hy);
    hy += 22;
  }

  // pulsing start prompt
  const pulse = 0.7 + 0.3 * Math.sin((t || 0) / 300);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8b258';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Click or press Enter to start', UI_WIDTH / 2, 560);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawWin(ctx, s) {
  const state = s || {};
  const timeLeft = state.timeLeft == null ? 0 : state.timeLeft;
  const moves = state.moves == null ? 0 : state.moves;
  const hints = state.hints == null ? 0 : state.hints;
  const rank = state.rank || rankFromStats(state);

  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, UI_HEIGHT);
  grad.addColorStop(0, '#2a1c10');
  grad.addColorStop(0.5, '#4a2c14');
  grad.addColorStop(1, '#241408');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  const glow = ctx.createRadialGradient(UI_WIDTH / 2, 330, 30, UI_WIDTH / 2, 330, 560);
  glow.addColorStop(0, 'rgba(240,190,120,0.35)');
  glow.addColorStop(1, 'rgba(240,190,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.fillStyle = '#e8b258';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('Dawn Breaks', UI_WIDTH / 2, 150);

  ctx.fillStyle = '#f0dfb8';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText('You escaped the puppet theatre just in time.', UI_WIDTH / 2, 220);

  ctx.strokeStyle = '#b08a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(UI_WIDTH / 2 - 220, 270);
  ctx.lineTo(UI_WIDTH / 2 + 220, 270);
  ctx.stroke();

  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = '#d9c49a';
  ctx.fillText('Time left:  ' + fmtTime(timeLeft), UI_WIDTH / 2, 300);
  ctx.fillText('Moves:  ' + moves, UI_WIDTH / 2, 332);
  ctx.fillText('Hints used:  ' + hints, UI_WIDTH / 2, 364);

  ctx.fillStyle = '#e8b258';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(rank, UI_WIDTH / 2, 430);

  ctx.fillStyle = '#f0dfb8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press Enter to play again', UI_WIDTH / 2, 540);
  ctx.restore();
}

export function drawLose(ctx) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, UI_HEIGHT);
  grad.addColorStop(0, '#0f0a06');
  grad.addColorStop(0.5, '#25120a');
  grad.addColorStop(1, '#0a0604');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.fillStyle = '#8a3a2b';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('The Dawn Claims You', UI_WIDTH / 2, 180);

  ctx.fillStyle = '#c8a28a';
  ctx.font = '600 18px Georgia, serif';
  const lines = [
    'First light spilled through the window.',
    'The puppets turned to dust.',
    'Your story ends before it began.'
  ];
  let y = 280;
  for (const line of lines) {
    ctx.fillText(line, UI_WIDTH / 2, y);
    y += 30;
  }

  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(UI_WIDTH / 2 - 200, y + 10);
  ctx.lineTo(UI_WIDTH / 2 + 200, y + 10);
  ctx.stroke();

  ctx.fillStyle = '#d9b8a0';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press Enter to try again', UI_WIDTH / 2, y + 50);
  ctx.restore();
}

export { UI_BUTTONS, inventorySlotRect, keypadButtonRects };
