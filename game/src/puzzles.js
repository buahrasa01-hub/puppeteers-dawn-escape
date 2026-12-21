// The Puppeteer's Dawn — pure puzzle logic.
// No DOM/audio access; everything here is deterministic and testable.

// The code to unlock the workshop door, from the batik motif counts.
// Order: flowers, dots, waves, moons.
export const BATIK_CODE = [4, 7, 2, 9];

// Clue on the wall: counts of each motif, in code order, produce the code.
export const BATIK_CLUE = {
  flowers: 4,
  dots: 7,
  waves: 2,
  moons: 9,
  text: 'Count the wayang batik: flowers, dots, waves, moons — in that order.',
};

// Sequence of gongs to strike (indexes into GONG_NAMES).
export const GONG_SEQUENCE = [2, 0, 3, 1, 4];

export const GONG_NAMES = [
  'Gong Ageng',
  'Kempul',
  'Kenong',
  'Kethuk',
  'Bonang',
];

// Desired lamp rotation to reveal the hidden puppet (degrees, 0-360).
export const LAMP_TARGET = 133;

const LAMP_TOLERANCE = 6; // degrees either side

export function checkCode(digits) {
  if (!Array.isArray(digits) || digits.length !== BATIK_CODE.length) {
    return false;
  }
  return digits.every((d, i) => d === BATIK_CODE[i]);
}

// Advance gong-sequence progress. `progress` is 0..GONG_SEQUENCE.length.
// Returns { progress, done, wrong }.
export function gongStep(progress, index) {
  const expected = GONG_SEQUENCE[progress];
  if (expected === undefined) {
    return { progress, done: true, wrong: false };
  }
  if (index === expected) {
    const next = progress + 1;
    return {
      progress: next,
      done: next >= GONG_SEQUENCE.length,
      wrong: false,
    };
  }
  return { progress: 0, done: false, wrong: true };
}

export function lampAligned(angle) {
  let a = angle % 360;
  if (a < 0) a += 360;
  const delta = Math.abs(a - LAMP_TARGET);
  return Math.min(delta, 360 - delta) <= LAMP_TOLERANCE;
}

// Rank by remaining seconds and hints used.
export function rankFor(secondsLeft, hintsUsed) {
  const h = hintsUsed || 0;
  if (secondsLeft >= 300 && h <= 1) return 'S';
  if (secondsLeft >= 180 && h <= 2) return 'A';
  if (secondsLeft >= 60) return 'B';
  return 'C';
}
