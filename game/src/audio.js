// The Puppeteer's Dawn — WebAudio synth module.
// All sounds are synthesized procedurally; no audio files, no network.

export function createAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0.8;
  master.connect(ctx.destination);

  let muted = false;
  let unlocked = false;

  // Slendro-ish gamelan tuning base frequencies (Hz).
  const GAMELAN_FREQS = [247, 277, 311, 370, 415];
  // Inharmonic partial ratios for metallic gamelan-like timbre.
  const PARTIALS = [1, 2.7, 4.1, 6.3, 9.1];

  function unlock() {
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    unlocked = true;
  }

  function setMuted(v) {
    muted = !!v;
    master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02);
  }

  // A short, soft "click" — UI tap / gentle knock.
  function click() {
    if (muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Gamelan-style struck metallic gong with inharmonic partials, long decay.
  function gong(index) {
    if (muted) return;
    const i = ((index % 5) + 5) % 5;
    const t = ctx.currentTime;
    const base = GAMELAN_FREQS[i];
    PARTIALS.forEach((ratio, p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = base * ratio;
      const amp = 0.3 / (1 + p * 0.55);
      gain.gain.setValueAtTime(amp, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 3.3);
    });
    // Low fundamental thump for warmth.
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.value = base / 2;
    subGain.gain.setValueAtTime(0.12, t);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(t);
    sub.stop(t + 2.6);
  }

  // Old wooden door / wooden puppet frame creaking.
  function creak() {
    if (muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.linearRampToValueAtTime(90, t + 0.5);
    osc.frequency.linearRampToValueAtTime(120, t + 1.0);
    osc.frequency.linearRampToValueAtTime(70, t + 1.6);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.1);
    gain.gain.setValueAtTime(0.2, t + 1.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 220;
    filter.Q.value = 8;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 1.9);
  }

  // Puzzle solved — bright rising chime.
  function success() {
    if (muted) return;
    const t = ctx.currentTime;
    [523, 659, 784].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const start = t + i * 0.09;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }

  // Wrong guess — low descending buzz.
  function fail() {
    if (muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.linearRampToValueAtTime(70, t + 0.35);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  // Victory arpeggio — a gentle pentatonic fanfare.
  function win() {
    if (muted) return;
    const t = ctx.currentTime;
    [392, 440, 494, 587, 440, 494, 587, 784].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const start = t + i * 0.13;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }

  return { unlock, click, gong, creak, success, fail, win, setMuted };
}
