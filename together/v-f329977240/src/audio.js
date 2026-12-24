// Sound effects synthesised with Web Audio: no sound files to download.
let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.45;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur, vol, cutoff) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start();
}

const SOUNDS = {
  throw: () => tone(320, 0.14, 'triangle', 0.16, 620),
  hit: () => {
    noise(0.14, 0.5, 1300);
    tone(240, 0.16, 'sine', 0.25, 90);
  },
  miss: () => noise(0.1, 0.22, 800),
  block: () => tone(180, 0.1, 'triangle', 0.3, 120),
  awning: () => tone(150, 0.2, 'sine', 0.4, 330),
  trick: () => [784, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.2, null, i * 0.06)),
  call: () => [0, 0.12, 0.34, 0.46].forEach((d) => tone(960, 0.09, 'square', 0.07, null, d)),
  stopped: () => [660, 990].forEach((f, i) => tone(f, 0.12, 'triangle', 0.2, null, i * 0.09)),
  police: () => [0, 0.28, 0.56].forEach((d) => tone(560, 0.28, 'sawtooth', 0.07, 860, d)),
  reload: () => [0, 0.1, 0.2].forEach((d) => tone(500, 0.05, 'square', 0.06, 400, d)),
  reloaded: () => tone(720, 0.1, 'triangle', 0.18, 900),
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.2, null, i * 0.1)),
  heart: () => [0, 0.14].forEach((d, i) => tone(i ? 62 : 78, 0.13, 'sine', 0.75, 45, d)),
  record: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.24, null, i * 0.09)),
  enter: () => [0, 0.16, 0.32].forEach((d) => tone(130, 0.1, 'square', 0.16, 70, d)),
  escape: () => tone(300, 0.4, 'sine', 0.25, 900),
  fooled: () => [523, 698, 880].forEach((f, i) => tone(f, 0.13, 'triangle', 0.2, null, i * 0.08)),
  bird: () => [0, 0.11].forEach((d) => tone(520, 0.1, 'sine', 0.12, 400, d)),
  drone: () => [0, 0.16, 0.32, 0.48].forEach((d) => tone(230, 0.16, 'sawtooth', 0.05, 280, d)),
  plane: () => [0, 0.1, 0.2, 0.3, 0.4].forEach((d) => tone(120, 0.09, 'square', 0.07, 140, d)),
  dragon: () => [0, 0.22].forEach((d) => tone(95, 0.24, 'sawtooth', 0.12, 150, d)),
  inhale: () => tone(140, 0.7, 'triangle', 0.16, 420),
  fire: () => noise(0.5, 0.5, 700),
  burned: () => {
    noise(0.35, 0.6, 500);
    tone(220, 0.35, 'sawtooth', 0.12, 60);
  },
  filmed: () => [0, 0.28].forEach((d) => tone(560, 0.28, 'sawtooth', 0.07, 860, d)),
  pop: () => {
    noise(0.14, 0.45, 1600);
    tone(700, 0.22, 'sine', 0.2, 240);
  },
  gull: () => [0, 0.2, 0.36].forEach((d, i) => tone(980 - i * 60, 0.15, 'triangle', 0.1, 640, d)),
  snatch: () => {
    tone(880, 0.12, 'triangle', 0.16, 1250);
    noise(0.08, 0.2, 2600);
  },
  swell: () => noise(1.1, 0.16, 420),
  wave: () => noise(1.6, 0.42, 800),
  guard: () => [0, 0.2, 0.4].forEach((d) => tone(2300, 0.14, 'square', 0.05, 2500, d)),
  rush: () => tone(2300, 0.5, 'square', 0.06, 2500),
  unguarded: () => [660, 990].forEach((f, i) => tone(f, 0.12, 'triangle', 0.2, null, i * 0.09)),
  mission: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.16, 'triangle', 0.18, null, i * 0.08)),
  aim: () => [0, 0.12].forEach((d) => tone(300, 0.1, 'square', 0.07, 380, d)),
  thrownBack: () => tone(420, 0.2, 'triangle', 0.18, 760),
  soaked: () => {
    noise(0.22, 0.55, 900);
    tone(180, 0.25, 'sine', 0.3, 70);
  },
  parcel: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.2, null, i * 0.07)),
  boss: () => [98, 98, 131, 98].forEach((f, i) => tone(f, 0.24, 'sawtooth', 0.13, null, i * 0.2)),
  whistle: () => [0, 0.2, 0.4].forEach((d) => tone(2100, 0.14, 'square', 0.05, 2300, d)),
  whistled: () => tone(2100, 0.5, 'square', 0.06, 2300),
  hushed: () => [660, 990].forEach((f, i) => tone(f, 0.12, 'triangle', 0.2, null, i * 0.09)),
  rage: () => [0, 0.14].forEach((d) => tone(110, 0.2, 'sawtooth', 0.14, 70, d)),
  beaten: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.24, null, i * 0.09)),
  card: () => [659, 988].forEach((f, i) => tone(f, 0.14, 'triangle', 0.2, null, i * 0.08)),
  gift: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.14, 'triangle', 0.2, null, i * 0.07)),
  over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.24, null, i * 0.2)),
};

export const audio = {
  unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume();
  },
  play(name) {
    if (!muted && ensure()) SOUNDS[name]?.();
  },
  setMuted(m) {
    muted = !!m;
  },
};
