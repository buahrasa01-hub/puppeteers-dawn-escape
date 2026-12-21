// The Puppeteer's Dawn — Stage 4 wiring. Glues the room, UI, input and puzzle modules
// into one playable escape room. Canvas is 1280x720.

import { drawRoom } from './room.js';
import {
  drawHud, drawInventory, drawPanel, drawKeypad, drawToast,
  drawTitle, drawWin, drawLose, UI_BUTTONS, inventorySlotRect,
  keypadButtonRects,
} from './ui.js';
import { hitTest, attachInput } from './input.js';
import {
  BATIK_CLUE, GONG_SEQUENCE, GONG_NAMES, LAMP_TARGET,
  checkCode, gongStep, lampAligned, rankFor,
} from './puzzles.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

const audio = createAudio();
const START_TIME = 600;
const WIN_DURATION = 1200; // ms door-open animation before the win screen

// ---- state ---------------------------------------------------------------

const state = {
  screen: 'title',
  timeLeft: START_TIME,
  inventory: [],
  selected: null,
  chestOpen: false,
  locksOpen: [false, false, false],
  keypadOpen: false,
  entered: [],
  panel: null,
  gongProgress: 0,
  lampAngle: 40,
  hints: 3,
  hintsUsed: 0,
  moves: 0,
  toast: '',
  toastUntil: 0,
  hintTarget: null,
  hintUntil: 0,
  focusId: null,
  doorOpen: 0,
  muted: false,
  paused: false,
  winStart: null,
  gongGlow: -1,
  gongGlowT: 0,
};

// ---- small helpers -------------------------------------------------------

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function angleDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

function isFrozen() {
  const h = location.hash || '';
  return h.length > 1;
}

function toast(text) {
  state.toast = text;
  state.toastUntil = performance.now() + 2600;
}

function countMove() {
  state.moves += 1;
}

function hasItem(id) {
  return state.inventory.some((i) => i.id === id);
}

function addItem(id, name) {
  if (!hasItem(id)) state.inventory.push({ id, name });
}

function removeItem(id) {
  state.inventory = state.inventory.filter((i) => i.id !== id);
  if (state.selected === id) state.selected = null;
}

function objectives() {
  return [
    { label: 'Open the batik chest (keypad)', done: state.locksOpen[0] },
    { label: 'Strike the gong melody (dial)', done: state.locksOpen[1] },
    { label: 'Align the lamp shadow + keris key', done: state.locksOpen[2] },
  ];
}

function resetPlay() {
  state.inventory = [];
  state.selected = null;
  state.chestOpen = false;
  state.locksOpen = [false, false, false];
  state.keypadOpen = false;
  state.entered = [];
  state.panel = null;
  state.gongProgress = 0;
  state.lampAngle = 40;
  state.hints = 3;
  state.hintsUsed = 0;
  state.moves = 0;
  state.toast = '';
  state.toastUntil = 0;
  state.hintTarget = null;
  state.hintUntil = 0;
  state.focusId = null;
  state.doorOpen = 0;
  state.paused = false;
  state.winStart = null;
  state.gongGlow = -1;
  state.gongGlowT = 0;
  state.timeLeft = START_TIME;
}

function start() {
  resetPlay();
  state.screen = 'play';
  audio.unlock();
  toast('The dawn is breaking — find your way out before it.');
}

function backToTitle() {
  state.screen = 'title';
  state.panel = null;
  state.keypadOpen = false;
  state.paused = false;
}

function startWin() {
  if (state.screen !== 'play' || state.winStart) return;
  state.locksOpen[2] = true;
  state.winStart = performance.now();
  audio.win();
  toast('The workshop door creaks open!');
}

// ---- hints ---------------------------------------------------------------

function nextHintTarget() {
  if (!state.locksOpen[0]) return 'chest';
  if (!state.locksOpen[1]) return 'gong0';
  return 'lamp';
}

function hintText(target) {
  if (target === 'chest') return 'Count the batik motifs — flowers, dots, waves, moons — and dial them on the chest keypad.';
  if (target === 'gong0') return 'Strike the gongs in the note\'s melody order.';
  return 'Rotate the lamp to align the shadow with the door\'s lock.';
}

function useHint() {
  if (state.hints <= 0) {
    toast('No hints left.');
    audio.fail();
    return;
  }
  state.hints -= 1;
  state.hintsUsed += 1;
  const target = nextHintTarget();
  state.hintTarget = target;
  state.hintUntil = performance.now() + 4000;
  toast(hintText(target));
  audio.click();
}

// ---- pause / mute --------------------------------------------------------

function togglePause() {
  if (state.screen !== 'play') return;
  state.paused = !state.paused;
  audio.click();
  toast(state.paused ? 'Paused.' : 'Resumed.');
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  audio.click();
  toast(state.muted ? 'Sound muted.' : 'Sound on.');
}

// ---- keypad --------------------------------------------------------------

function keypadButton(key) {
  if (key === 'clear') {
    state.entered = [];
    audio.click();
  } else if (key === 'enter') {
    if (checkCode(state.entered)) {
      state.chestOpen = true;
      state.locksOpen[0] = true;
      addItem('mallet', 'Mallet');
      addItem('note', 'Wayang note');
      state.keypadOpen = false;
      state.entered = [];
      audio.creak();
      audio.success();
      toast('The chest swings open — a mallet and a note await.');
      countMove();
    } else {
      state.entered = [];
      audio.fail();
      toast('The lock clicks shut. Try again.');
    }
  } else {
    const d = +key;
    if (!Number.isNaN(d) && state.entered.length < 4) {
      state.entered.push(d);
      audio.click();
    }
  }
}

// ---- hotspots ------------------------------------------------------------

function clickBatik() {
  const c = (BATIK_CLUE && BATIK_CLUE.flowers != null) ? BATIK_CLUE
    : { flowers: 4, dots: 7, waves: 2, moons: 9, text: 'Four counts, in that order.' };
  const lines = [
    'Flowers: ' + c.flowers,
    'Dots: ' + c.dots,
    'Waves: ' + c.waves,
    'Moons: ' + c.moons,
    '',
    c.text || 'Flowers, dots, waves, moons — in that order.',
  ];
  state.panel = { title: 'Batik clues', lines, footer: 'Dial these four on the chest keypad.' };
  audio.click();
  countMove();
}

function clickChest() {
  if (state.chestOpen) {
    toast('The chest is already open.');
    audio.click();
    return;
  }
  state.keypadOpen = true;
  state.entered = [];
  audio.click();
  toast('The batik chest is sealed by a four-digit code.');
}

function clickGong(n) {
  if (!hasItem('mallet')) {
    toast('You need a mallet to strike the gongs.');
    audio.fail();
    return;
  }
  state.gongGlow = n;
  state.gongGlowT = 0;
  audio.gong(n);
  countMove();
  const r = gongStep(state.gongProgress, n);
  if (r.wrong) {
    state.gongProgress = 0;
    audio.fail();
    toast('The melody stumbles — you must start over.');
    return;
  }
  state.gongProgress = r.progress;
  if (r.done) {
    state.locksOpen[1] = true;
    addItem('keris', 'Keris key');
    audio.success();
    toast('The dial clicks! A keris key tumbles free.');
  } else {
    audio.click();
    toast('Gong ' + (n + 1) + ' rings out.');
  }
}

function shadowHint() {
  const diff = angleDiff(state.lampAngle, LAMP_TARGET);
  if (diff <= 6) return 'The shadow snaps into place!';
  if (diff <= 40) return 'The shadow is nearly on the mark...';
  if (diff <= 90) return 'The shadow creeps closer.';
  if (diff <= 170) return 'The shadow swings away...';
  return 'The shadow is far off. Keep turning.';
}

function clickLamp() {
  if (state.selected === 'flask' && hasItem('flask')) {
    removeItem('flask');
    state.timeLeft = Math.min(START_TIME, state.timeLeft + 60);
    audio.success();
    toast('Oil poured — the wick blazes. +60 seconds!');
    countMove();
    return;
  }
  state.lampAngle = (state.lampAngle + 15) % 360;
  audio.click();
  countMove();
  if (hasItem('keris') && state.locksOpen[1] && lampAligned(state.lampAngle)) {
    startWin();
    return;
  }
  toast(shadowHint());
}

function clickDoor() {
  if (state.selected === 'keris' && state.locksOpen[1]) {
    if (lampAligned(state.lampAngle)) {
      startWin();
    } else {
      toast('Align the lamp shadow, then the key will fit the lock.');
      audio.click();
    }
    return;
  }
  if (hasItem('keris')) {
    toast('Select the keris key to test the door.');
    audio.click();
    return;
  }
  const lines = [
    'Batik chest: ' + (state.locksOpen[0] ? 'open' : 'sealed'),
    'Gong dial: ' + (state.locksOpen[1] ? 'free' : 'stuck'),
    'Lamp shadow: ' + (state.locksOpen[2] ? 'aligned' : 'wandering'),
  ];
  state.panel = { title: 'The workshop door', lines, footer: 'Three seals bar the way.' };
  audio.click();
  countMove();
}

function clickFlask() {
  if (hasItem('flask')) {
    toast('You already hold the oil flask.');
    audio.click();
    return;
  }
  addItem('flask', 'Oil flask');
  audio.click();
  countMove();
  toast('An oil flask — the lamp could burn brighter with it.');
}

function clickCat() {
  toast('The cat bats at the batik — it seems to count motifs, in order.');
  audio.click();
}

function clickScreen() {
  const names = GONG_SEQUENCE.map((i) => GONG_NAMES[i]).join(', ');
  state.panel = {
    title: 'Shadow screen',
    lines: ['Faint gong marks glow across the cloth:', names, '', 'A hidden order, writ small.'],
    footer: 'Strike them on the gong dial.',
  };
  audio.click();
  countMove();
}

function clickWindow() {
  const pct = Math.round(((START_TIME - state.timeLeft) / START_TIME) * 100);
  toast('Dawn has risen ' + pct + '% across the sky.');
  audio.click();
}

function clickShelf() {
  state.panel = {
    title: 'Wayang puppets',
    lines: ['Arjuna, Srikandi, and the dalang\'s shadow.'],
    footer: 'They watch the door as you do.',
  };
  audio.click();
  countMove();
}

function clickHotspot(id) {
  if (id === 'batik') return clickBatik();
  if (id === 'chest') return clickChest();
  if (id.indexOf('gong') === 0) return clickGong(+id.slice(4));
  if (id === 'door') return clickDoor();
  if (id === 'lamp') return clickLamp();
  if (id === 'flask') return clickFlask();
  if (id === 'cat') return clickCat();
  if (id === 'screen') return clickScreen();
  if (id === 'window') return clickWindow();
  if (id === 'shelf') return clickShelf();
}

// ---- inventory -----------------------------------------------------------

function clickInventory(item) {
  if (state.selected === item.id) {
    state.selected = null;
    audio.click();
    return;
  }
  state.selected = item.id;
  if (item.id === 'note') {
    state.panel = {
      title: 'The wayang note',
      lines: GONG_SEQUENCE.map((i) => GONG_NAMES[i]),
      footer: 'Strike these gongs on the dial, in order.',
    };
  }
  audio.click();
  countMove();
}

// ---- input ---------------------------------------------------------------

function onClick(x, y) {
  if (state.screen === 'title') {
    start();
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    backToTitle();
    return;
  }
  if (state.paused) {
    togglePause();
    return;
  }

  if (inRect(x, y, UI_BUTTONS.hint)) { useHint(); return; }
  if (inRect(x, y, UI_BUTTONS.pause)) { togglePause(); return; }
  if (inRect(x, y, UI_BUTTONS.mute)) { toggleMute(); return; }

  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = inventorySlotRect(i);
    if (inRect(x, y, r)) { clickInventory(state.inventory[i]); return; }
  }

  if (state.keypadOpen) {
    for (const b of keypadButtonRects()) {
      if (inRect(x, y, b)) { keypadButton(b.key); return; }
    }
    return;
  }

  if (state.panel) {
    state.panel = null;
    audio.click();
    return;
  }

  const id = hitTest(x, y);
  if (id) clickHotspot(id);
  else audio.click();
}

function onKey(key) {
  const k = String(key).toLowerCase();
  if (k === 'escape') {
    if (state.panel) state.panel = null;
    else if (state.keypadOpen) {
      state.keypadOpen = false;
      state.entered = [];
    } else if (state.screen === 'play') togglePause();
    audio.click();
    return;
  }
  if (k === 'h') { useHint(); return; }
  if (k === 'p') { togglePause(); return; }
  if (k === 'm') { toggleMute(); return; }
  if (state.keypadOpen && /^[0-9]$/.test(k)) {
    if (state.entered.length < 4) {
      state.entered.push(+k);
      audio.click();
    }
  }
}

attachInput(canvas, {
  onClick,
  onKey,
  onFocus: (id) => { state.focusId = id; },
});

// ---- update --------------------------------------------------------------

function update(now, dt) {
  if (now > state.toastUntil) state.toast = '';
  if (state.hintUntil && now > state.hintUntil) state.hintTarget = null;

  if (state.gongGlow >= 0) {
    state.gongGlowT += dt;
    if (state.gongGlowT > 0.6) {
      state.gongGlow = -1;
      state.gongGlowT = 0;
    }
  }

  if (state.screen !== 'play') return;

  if (state.winStart) {
    const p = (now - state.winStart) / WIN_DURATION;
    state.doorOpen = Math.min(1, p);
    if (p >= 1) {
      state.screen = 'win';
      state.winStart = null;
      audio.win();
    }
    return;
  }

  if (state.paused || isFrozen()) return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'lose';
    audio.fail();
  }
}

// ---- draw ----------------------------------------------------------------

function draw(now) {
  const t = now / 1000;
  const secs = Math.max(0, Math.ceil(state.timeLeft));

  if (state.screen === 'title') {
    // Dim the room behind the title overlay.
    drawRoom(ctx, {
      chestOpen: false,
      locksOpen: [false, false, false],
      dawn: 0,
      lampAngle: state.lampAngle,
      gongGlow: null,
      hintTarget: null,
      focusId: null,
      doorOpen: 0,
      selectedItem: null,
    }, t);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
    drawTitle(ctx, t);
  } else if (state.screen === 'win') {
    drawWin(ctx, {
      timeLeft: secs,
      moves: state.moves,
      hintsUsed: state.hintsUsed,
      rank: rankFor(secs, state.hintsUsed),
    });
  } else if (state.screen === 'lose') {
    drawLose(ctx);
  } else {
    const dawn = 1 - state.timeLeft / START_TIME;
    drawRoom(ctx, {
      chestOpen: state.chestOpen,
      locksOpen: state.locksOpen,
      dawn,
      lampAngle: state.lampAngle,
      gongGlow: state.gongGlow,
      hintTarget: state.hintTarget,
      focusId: state.focusId,
      doorOpen: state.doorOpen,
      selectedItem: state.selected,
    }, t);
    drawHud(ctx, {
      timeLeft: state.timeLeft,
      objectives: objectives(),
      hints: state.hints,
      moves: state.moves,
    });
    drawInventory(ctx, { inventory: state.inventory, selected: state.selected });
    if (state.keypadOpen) drawKeypad(ctx, state.entered);
    if (state.panel) drawPanel(ctx, state.panel);
    if (state.toast) drawToast(ctx, state.toast);
    if (state.paused) {
      drawPanel(ctx, {
        title: 'Paused',
        lines: ['The dawn holds its breath.', 'Press P or click Pause to resume.'],
        footer: null,
      });
    }
  }
}

// ---- hash states (for screenshots) ----------------------------------------

function applyHashPlay() {
  resetPlay();
  state.screen = 'play';
  state.chestOpen = true;
  state.locksOpen[0] = true;
  state.inventory = [
    { id: 'mallet', name: 'Mallet' },
    { id: 'note', name: 'Wayang note' },
  ];
  state.timeLeft = 480;
  toast('The chest clicks open \u2014 mallet and torn note in hand.');
}

function applyHash() {
  const h = location.hash || '';
  if (h === '#play') {
    applyHashPlay();
  } else if (h === '#keypad') {
    applyHashPlay();
    state.keypadOpen = true;
    state.entered = [4, 7];
  } else if (h === '#win') {
    resetPlay();
    state.screen = 'win';
    state.timeLeft = 200;
    state.hintsUsed = 2;
    state.moves = 24;
  }
  // '#title' stays on the title screen.
}

applyHash();

// ---- main loop -----------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(now, dt);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
