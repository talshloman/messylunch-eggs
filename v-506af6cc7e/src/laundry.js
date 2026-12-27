// The name of the game on a washing line, and the eggs that land on it.
// Nothing here moves by itself: a cloth swings only when an egg hits it, so the line costs nothing to keep.
const NS = 'http://www.w3.org/2000/svg';
const INK = '#2b2540';
const COLORS = ['#fffdf6', '#ffb703', '#f291a7', '#7fd0cb', '#8cc8ec'];
const TILT = [-3, 2, -1.5, 3, -2, 1.5];
const EVERY = [3.2, 5.4]; // seconds between throws
const FLIGHT = 0.7;
const MOST = 3; // stains at once: the name has to stay easy to read
const SHORT = 'י'; // leaves its cloth empty below: an egg fits there. Elsewhere it hangs from the hem
const NEVER = 'ר '; // with something under it this letter reads as another one

const el = (tag, attrs = {}, ...inside) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...inside);
  return e;
};
const n = (v) => Math.round(v * 10) / 10;

// Where the lines hang and how large the cloths are. house: pixels our building takes; right: it is on the right.
export function plan(sign, w, h, house, right) {
  const upright = h > w;
  const rows = upright ? sign : [sign.join(' ')];
  const out = [];
  let y = upright ? (h < 640 ? 60 : 82) : h <= 320 ? 13 : h < 600 ? 62 : Math.min(100, h * 0.12);
  rows.forEach((row, i) => {
    const letters = [...row];
    const [from, to] = upright ? [-6, w + 6] : right ? [-6, w - house] : [house, w + 6];
    const room = upright ? w - 14 : to - from - 24;
    const tall = upright ? h * (i ? 0.071 : 0.083) : h <= 320 ? 40 : Math.min(92, h * 0.145);
    const cw = Math.min(tall / 1.26, (room / letters.length) * 0.93, 74);
    const ch = cw * 1.26;
    const gap = Math.min(room / letters.length, cw * (upright ? 1.24 : 1.1));
    const sag = upright ? 14 : h <= 320 ? 6 : 16;
    const middle = upright ? w / 2 : right ? Math.max(room / 2 + 6, to - 16 - (gap * letters.length) / 2) : Math.min(w - room / 2 - 6, from + 16 + (gap * letters.length) / 2);
    out.push({ letters, from, to, y, cw, ch, gap, sag, middle: upright ? middle : (from + to) / 2 });
    y += ch + sag + (h < 640 ? 14 : 22);
  });
  return { rows: out, bottom: y - (upright ? 6 : 8) };
}

// A blob with a yolk. low: how far down the cloth; drip: with a run of egg white.
function stain({ x, y, r, turn, drip, clip, bottom }) {
  const R = [1, 0.8, 0.95, 0.78, 1.12, 0.82, 0.92, 0.8, 1.05, 0.78, 1, 0.84, 1.1, 0.8];
  const p = R.map((q, i) => {
    const a = (i / R.length) * Math.PI * 2 + turn;
    return [x + Math.cos(a) * r * q * 1.12, y + Math.sin(a) * r * q * 0.88];
  });
  let d = `M${p[0].map(n)}`;
  for (let i = 0; i < p.length; i++) {
    const [a, b, c, e] = [p.at(i - 1), p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]];
    d += `C${[b[0] + (c[0] - a[0]) / 5, b[1] + (c[1] - a[1]) / 5, c[0] - (e[0] - b[0]) / 5, c[1] - (e[1] - b[1]) / 5, c[0], c[1]].map(n)}`;
  }
  const edge = { stroke: INK, 'stroke-width': n(Math.max(2, r * 0.2)), 'stroke-linejoin': 'round' };
  const inside = clip ? { 'clip-path': `url(#${clip})` } : {};
  const dx = x + r * 0.45;
  const k = r * 0.13;
  const end = bottom + r * 0.55;
  const run = `M${n(dx - k * 2.2)} ${n(y + r * 0.35)}Q${n(dx - k)} ${n(y + r * 0.7)} ${n(dx - k)} ${n(end - k * 2)}a${n(k * 1.5)} ${n(k * 1.7)} 0 1 0 ${n(k * 2)} 0Q${n(dx + k)} ${n(y + r * 0.7)} ${n(dx + k * 2.2)} ${n(y + r * 0.35)}Z`;
  return el('g', { class: 'stain' },
    ...(drip ? [el('path', { d: run, fill: '#fff', ...edge })] : []),
    el('g', inside, el('path', { d: `${d}Z`, fill: '#fff', ...edge })),
    ...(drip ? [el('path', { d: run, fill: '#fff' })] : []),
    el('g', inside, el('path', { d: `${d}Z`, fill: '#fff' }), el('circle', { cx: n(x - r * 0.08), cy: n(y), r: n(r * 0.42), fill: '#ff9d00', stroke: INK, 'stroke-width': n(Math.max(1.3, r * 0.1)) }),
      el('path', { d: `M${n(x - r * 0.32)} ${n(y - r * 0.08)}a${n(r * 0.26)} ${n(r * 0.26)} 0 0 1 ${n(r * 0.2)} ${n(-r * 0.2)}`, fill: 'none', stroke: '#fff', 'stroke-width': n(r * 0.09), 'stroke-linecap': 'round' })));
}

// svg: covers the whole screen. sign: the two lines of the name. rtl: the first letter is on the right.
export function createLaundry(svg, { sign, rtl, calm }) {
  let cloths = [];
  let dirty = []; // cloths with a stain, the oldest first
  let egg = null; // on its way: { t, from, cloth, node }
  let wait = 2;
  let turn = 0;

  function layout(w, h, house, right) {
    const { rows, bottom } = plan(sign, w, h, house, right);
    const before = dirty.map((c) => c.i);
    svg.replaceChildren();
    [cloths, dirty, egg] = [[], [], null];
    for (const { letters, from, to, y, cw, ch, gap, sag, middle } of rows) {
      const at = (x) => { const t = (x - from) / (to - from); return y + sag * 4 * t * (1 - t); };
      svg.append(el('path', { d: `M${n(from)} ${y}Q${n((from + to) / 2)} ${n(y + sag * 2)} ${n(to)} ${y}`, fill: 'none', stroke: INK, 'stroke-width': 3 }));
      letters.forEach((letter, k) => {
        const i = cloths.length;
        const x = middle + (k - (letters.length - 1) / 2) * gap * (rtl ? -1 : 1);
        const top = at(x);
        const id = `cloth${i}`;
        if (letter === ' ') return cloths.push({ i, letter });
        const shape = `M${n(-cw / 2)} -2H${n(cw / 2)}L${n(cw / 2 + 2)} ${n(ch - 4)}q${n(-cw / 4)} 7 ${n(-cw / 2 - 1)} 1t${n(-cw / 2 - 3)} 1Z`;
        const spot = el('g');
        const thin = Math.max(2, Math.min(3, cw * 0.055));
        const g = el('g', { class: 'cloth' },
          el('clipPath', { id }, el('path', { d: shape })),
          el('path', { d: shape, fill: COLORS[(i * 2 + (rows.length > 1 && i >= rows[0].letters.length ? 2 : 0)) % 5], stroke: INK, 'stroke-width': n(thin), 'stroke-linejoin': 'round' }),
          spot,
          el('path', { d: `M${n(cw / 2 - cw * 0.12)} 0l1 ${n(ch - 3)}`, stroke: INK, 'stroke-opacity': 0.14, 'stroke-width': n(cw * 0.12) }),
          Object.assign(el('text', { x: 0, y: n(ch * (rtl ? 0.76 : 0.72)), 'font-size': n(ch * (rtl ? 0.8 : 0.72)), 'text-anchor': 'middle', fill: INK, stroke: INK, 'stroke-width': n(cw * 0.035), 'stroke-linejoin': 'round' }), { textContent: letter }),
          ...[-1, 1].map((s) => el('rect', { x: n(s * (cw / 2 - cw * 0.13) - cw * 0.05), y: n(-ch * 0.12), width: n(cw * 0.1), height: n(ch * 0.21), rx: 2, fill: '#d9a066', stroke: INK, 'stroke-width': n(thin * 0.66) })));
        svg.append(el('g', { transform: `translate(${n(x)} ${n(top)}) rotate(${TILT[i % 6]})` }, g));
        cloths.push({ i, letter, x, y: top + ch * 0.7, cw, ch, id, g, spot });
      });
    }
    const first = before.length ? before : [...cloths.filter((c) => c.letter === SHORT).map((c) => c.i).reverse(), cloths.findLast((c) => c.x && !NEVER.includes(c.letter) && c.letter !== SHORT && c.i < cloths.length - 1).i].slice(0, MOST);
    for (const i of rtl || before.length ? first : [1, 5, cloths.length - 2]) splash(cloths[i], false);
    return bottom;
  }

  function splash(cloth, fresh = true) {
    if (!cloth?.spot || dirty.includes(cloth)) return;
    const { cw, ch, id } = cloth;
    const small = cloth.letter === SHORT;
    turn += 1;
    const node = stain(small ? { x: cw * (turn % 2 ? 0.02 : -0.1), y: ch * 0.81, r: cw * 0.34, turn, drip: turn % 2 === 1, clip: id, bottom: ch } : { x: cw * (turn % 2 ? -0.16 : 0.14), y: ch * 1.01, r: cw * 0.28, turn, drip: false, bottom: ch });
    cloth.spot.append(node);
    dirty.push(cloth);
    if (!fresh) return;
    node.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    cloth.g.animate([0, 13, -9, 6, -3, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900, easing: 'ease-out' });
    if (dirty.length > MOST) wash(dirty.shift());
  }
  function wash({ spot }) {
    const old = spot.firstChild;
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = () => old.remove();
  }

  // hand(): where the thrower's hand is on the screen. thrown(): lets the arm swing.
  function step(dt, hand, thrown) {
    if (calm.matches) return;
    if (egg) {
      egg.t += dt / FLIGHT;
      const k = Math.min(1, egg.t);
      const { from, cloth, node } = egg;
      const x = from.x + (cloth.x - from.x) * k;
      const y = from.y + (cloth.y - from.y) * k - 46 * 4 * k * (1 - k);
      node.setAttribute('transform', `translate(${n(x)} ${n(y)}) rotate(${Math.round(k * 540)})`);
      if (k < 1) return;
      node.remove();
      egg = null;
      splash(cloth);
      return;
    }
    wait -= dt;
    if (wait > 0) return;
    wait = EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]);
    const free = cloths.filter((c) => c.spot && !dirty.includes(c) && !NEVER.includes(c.letter));
    if (!free.length) return;
    const cloth = free[Math.floor(Math.random() * free.length)];
    const node = el('ellipse', { rx: 9, ry: 11.5, fill: '#fffaf0', stroke: INK, 'stroke-width': 2.4 });
    svg.append(node);
    egg = { t: 0, from: hand(), cloth, node };
    thrown();
  }
  return { layout, step };
}
