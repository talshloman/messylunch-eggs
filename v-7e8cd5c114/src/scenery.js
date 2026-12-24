// Places: our building, and what stands around it in each world.
import { WORLD, WORLDS, RULES } from './config.js';
import { INK, YOLK, clamp, spring } from './pen.js';

const SKY = {
  street: ['#4fb8de', '#a9def0', '#e6f7ee'],
  market: ['#f7a35c', '#ffd08a', '#fff0cf'],
  beach: ['#2fa9e0', '#8fdcf4', '#fdf1d2'],
};
const FAR = {
  street: { wall: '#a6d4dd', light: '#c6e7e8', roof: '#8fc2cc', haze: '#bfe3e6' },
  market: { wall: '#e7bd84', light: '#f8dcab', roof: '#d3a267', haze: '#f3d3a0' },
};
const SHADES = [['#ff5f6d', '#fff6e6'], ['#f2a11f', '#fff6e6'], ['#2aa39a', '#fff6e6'], ['#6a55b0', '#fff6e6']];
const HORIZON = 150; // where the sea meets the sky
const BLOCKS = [[330, 150, 190], [500, 120, 270], [640, 170, 165], [830, 130, 240], [980, 180, 180], [1180, 130, 290], [1330, 170, 200], [1520, 150, 250], [1690, 180, 175]];
// The pavement is a floor that goes back: its joints run toward one far point.
export const PAVE = { back: -26, front: 21, vx: 700, vy: -420 };
const deep = (x, y) => PAVE.vx + (x - PAVE.vx) * ((y - PAVE.vy) / (PAVE.front - PAVE.vy));
// Our building looks different in each place. Its doors, windows and balconies stay exactly where they are.
const HOUSES = {
  street: { wall: ['#fbaabd', '#f48da6', '#dd718d'], side: '#c8607e', trim: '#fff3ea', slab: '#e9d9cc', wood: '#1f8a8c', glass: '#bfe9ea', balcony: '#7fd1cf', sill: '#c9673f', flowers: ['#fff', '#ff6b8b'] },
  market: { wall: ['#f6e8c4', '#ead3a0', '#d3b57c'], side: '#b3925b', trim: '#fdf4dc', slab: '#d8c297', wood: '#8a5230', glass: '#bfe0e6', balcony: '#8fc6c9', sill: '#a8653a', flowers: ['#ff9f43', '#e8362f'] },
  beach: { wall: ['#ffffff', '#f4f9fc', '#d3e3ee'], side: '#aec8db', trim: '#eaf4fa', slab: '#c4d9e7', wood: '#2f7fc4', glass: '#c6eef5', balcony: '#8fd8ea', sill: '#ff8f6b', flowers: ['#ffd75e', '#e0479e'] },
};
const CLOTH = [['#e8483f', '#fff6e6'], ['#1f8a8c', '#fff6e6'], ['#f2a11f', '#fff6e6'], ['#6a55b0', '#fff6e6']];
const FRUIT = [['#e8483f', '#f7932c', '#8bbf3f'], ['#f7c331', '#7d4fa0', '#e8483f'], ['#8bbf3f', '#f7932c', '#f7c331'], ['#7d4fa0', '#8bbf3f', '#e8483f']];

export function createScenery(c, pen, sprites) {
  const dents = [0, 1, 2, 3].map(() => ({ s: spring(190, 9), x: 0 }));

  function dent(world, x, strength) {
    const i = WORLDS[world].awnings.findIndex((a) => x >= a.x0 && x <= a.x1);
    if (i < 0) return;
    dents[i].x = x;
    dents[i].s.v = strength;
  }

  function sky(world, w, h, s, T) {
    const [a, b, d] = SKY[world];
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, a);
    grad.addColorStop(0.55, b);
    grad.addColorStop(1, d);
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    const [sx, sy, r] = [w * 0.4, h * 0.13, 46 * s]; // upper left: all the shading in the picture agrees
    const glow = c.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * 4);
    glow.addColorStop(0, 'rgba(255,247,207,.75)');
    glow.addColorStop(1, 'rgba(255,247,207,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff7cf';
    pen.circle(sx, sy, r);
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (const [x, y, size, v] of [[0.3, 0.13, 26, 5], [0.62, 0.25, 19, 8], [0.95, 0.36, 23, 6]]) {
      const span = w + 240 * s;
      const cx = ((x * w + T * v * s) % span) - 60 * s;
      const q = size * s;
      c.beginPath();
      c.roundRect(cx - q * 1.9, h * y, q * 3.8, q * 0.95, q * 0.5);
      c.fill();
      pen.circle(cx - q * 0.6, h * y, q * 0.8);
      pen.circle(cx + q * 0.5, h * y - q * 0.15, q);
    }
  }

  // Depth: the farther a layer, the less it moves when the camera pulls back or follows an egg.
  // look: how far the eye has wandered down the street, in world units. pan: how far the whole picture slid.
  function backdrop(world, view, T, look = 0, pan = 0) {
    if (world === 'beach') return ocean(view, T, look, pan);
    const col = FAR[world];
    const slide = (view - WORLD.viewW[0]) * 0.05;
    c.save();
    c.translate(pan * 0.6 - slide * 0.5 - look * 0.03, 0);
    sprites.draw(`skyline${world}`, 100, -470, 2100, 470, (k) => skyline(k, col));
    c.restore();
    c.fillStyle = col.haze;
    for (let x = 200; x < 1900; x += 150) c.fillRect(x + pan * 0.5 - slide * 1.6 - look * 0.06, -150 - ((x * 7) % 130), 120, 300);
    c.save();
    c.translate(pan * 0.35 - slide - look * 0.1, 0);
    sprites.draw(`blocks${world}`, 320, -320, 1560, 320, (k) => blocks(k, world, col));
    c.restore();
    if (world === 'market') lights(T);
  }
  // Trees stand at the back of the pavement, behind the people.
  function trees(world, T, look = 0, wind = 0) {
    if (world === 'beach') {
      c.save();
      c.translate(-look * 0.04, PAVE.back + 6);
      hut();
      for (const x of [345, 1290]) palm(x, T, wind);
      c.restore();
    }
    if (world !== 'street') return;
    c.save();
    c.translate(-look * 0.04, PAVE.back + 6);
    for (const x of [440, 790, 1130, 1470]) tree(x, T, wind);
    c.restore();
  }
  // ---------- the beach ----------
  function ocean(view, T, look, pan) {
    const water = c.createLinearGradient(0, -HORIZON, 0, 0);
    water.addColorStop(0, '#1f86c4');
    water.addColorStop(0.55, '#35b1d3');
    water.addColorStop(1, '#8fe3dc');
    c.save();
    c.translate(pan * 0.6 - look * 0.03, 0);
    sprites.draw('cape', 640, -HORIZON - 62, 700, 66, (k) => { // the town at the end of the bay
      k.fillStyle = '#a9d9e4';
      k.beginPath();
      k.moveTo(640, -HORIZON + 2);
      k.quadraticCurveTo(800, -HORIZON - 26, 960, -HORIZON - 16);
      k.quadraticCurveTo(1180, -HORIZON - 22, 1330, -HORIZON + 2);
      k.fill();
      k.fillStyle = '#c4e8ec';
      for (let x = 780; x < 1230; x += 27) k.fillRect(x, -HORIZON - 18 - ((x * 7) % 34), 19, 30 + ((x * 7) % 34));
    });
    c.restore();
    c.fillStyle = water;
    c.fillRect(-60, -HORIZON, 3000, HORIZON);
    for (const [x0, y, size, v] of [[520, -HORIZON + 9, 0.7, 5], [1250, -HORIZON + 26, 1.05, -8]]) { // sailing boats
      const span = view + 500;
      const x = ((((x0 + T * v) % span) + span) % span) - 60 - look * 0.05;
      c.save();
      c.translate(x, y + Math.sin(T * 1.6 + x0) * 1.5);
      c.scale(size, size);
      c.rotate(Math.sin(T * 1.2 + x0) * 0.04);
      sprites.draw('boat', -30, -62, 62, 70, (k, own) => {
        own.shape('#fffdf6', () => { k.moveTo(-1, -58); k.lineTo(-1, -8); k.lineTo(-24, -8); k.closePath(); }, 2);
        own.shape('#ff8f6b', () => { k.moveTo(3, -50); k.lineTo(3, -8); k.lineTo(24, -8); k.closePath(); }, 2);
        own.shape('#e9f3f6', () => { k.moveTo(-27, -5); k.lineTo(28, -5); k.lineTo(19, 6); k.lineTo(-19, 6); k.closePath(); }, 2);
      });
      c.restore();
    }
    c.fillStyle = 'rgba(255,255,255,.5)'; // the light on small waves: nearer rows are longer and quicker
    for (let row = 0; row < 5; row++) {
      const y = -HORIZON + 22 + row * row * 5 + row * 6;
      for (let x = (row * 71) % 130; x < view + 200; x += 150 + row * 14) pen.ellipse(x - look * (0.05 + row * 0.01) + Math.sin(T * (0.7 + row * 0.15) + x) * 12, y, 13 + row * 7, 1.3 + row * 0.35);
    }
  }
  // The edge of the water at the back of the sand, breathing. When a wave is on its way it swells;
  // then the water covers the sand. k: 0 calm .. 1 all wet; swell: 0..1; way: where it carries people.
  function shore(view, T, k, swell, way) {
    const { back, front } = PAVE;
    const edge = (x) => back + 2 + Math.sin(T * 1.3 + x * 0.013) * 2.4 + k * (front - back - 1) + Math.sin(x * 0.03 + T * 3) * 3 * k;
    const path = (lift) => {
      c.beginPath();
      c.moveTo(-60, back - 8 - swell * 22);
      for (let x = -60; x <= view + 80; x += 34) c.lineTo(x, edge(x) + lift);
      c.lineTo(view + 80, back - 8 - swell * 22);
      c.closePath();
      c.fill();
    };
    c.fillStyle = 'rgba(196,160,104,.55)'; // wet sand in front of it
    path(5);
    c.fillStyle = '#fff';
    path(1.5);
    c.fillStyle = '#7bd8dc';
    path(-3);
    if (swell > 0.02) { // the wall of water behind
      c.fillStyle = '#35b1d3';
      c.fillRect(-60, back - 8 - swell * 26, view + 140, swell * 26);
      c.fillStyle = '#fff';
      for (let x = -50; x < view + 80; x += 30) pen.ellipse(x + Math.sin(T * 5 + x) * 3, back - 8 - swell * 26, 19, 3 + swell * 5);
    }
    if (k > 0.25) { // foam runs the way the water pulls
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 26; i++) {
        const x = ((((i * 97 + T * way * 210) % (view + 160)) + view + 160) % (view + 160)) - 60;
        const y = back + 6 + ((i * 29) % 36) * k;
        pen.ellipse(x, y, 17 + (i % 3) * 7, 1.8);
        pen.ellipse(x + way * 13, y - 2, 7, 2.6);
      }
    }
  }
  // In front of the feet, so everybody stands in the water and not on it.
  function splashes(view, T, k, people) {
    if (k < 0.25) return;
    c.fillStyle = '#fff';
    for (const p of people) {
      if (p.up > 25 || p.x < WORLD.doorX) continue;
      const y = 8 + (p.look % 4) * 3.4;
      for (let i = -2; i <= 2; i++) pen.ellipse(p.x + i * 11, y - 3 + Math.sin(T * 13 + i * 2 + p.id) * 3, 9, 5 * k);
    }
  }
  function palm(x, T, wind) {
    const sway = Math.sin(T * 0.9 + x) * 4 + (wind / 160) * 14;
    c.fillStyle = 'rgba(43,37,64,.15)';
    pen.ellipse(x + 44, 3, 58, 6);
    const [tx, ty] = [x + 26 + sway, -186];
    for (const [color, width] of [[INK, 17], ['#a87c4f', 12.5]]) pen.line(color, width, () => {
      c.moveTo(x, 0);
      c.quadraticCurveTo(x - 6, -100, tx, ty);
    });
    pen.line('#8a6239', 2.4, () => {
      for (let i = 1; i < 8; i++) {
        const k = i / 8;
        const px = (1 - k) * (1 - k) * x + 2 * k * (1 - k) * (x - 6) + k * k * tx;
        const py = -200 * k * (1 - k) + k * k * ty;
        c.moveTo(px - 5, py);
        c.lineTo(px + 5, py - 2);
      }
    });
    c.save();
    c.translate(tx, ty);
    c.rotate(sway * 0.012);
    sprites.draw('crown', -98, -62, 196, 116, (k, own) => {
      for (const [a, len, color] of [[2.75, 84, '#2d7550'], [0.35, 84, '#2d7550'], [3.6, 82, '#3f9160'], [-0.45, 82, '#3f9160'], [4.25, 58, '#58b179'], [-1.05, 58, '#58b179']]) {
        const [ex, ey] = [Math.cos(a) * len, Math.sin(a) * len * 0.55 + 14];
        own.shape(color, () => {
          k.moveTo(0, 0);
          k.quadraticCurveTo(ex * 0.45, ey - 40, ex, ey);
          k.quadraticCurveTo(ex * 0.5, ey - 14, 0, 7);
          k.closePath();
        }, 2.4);
      }
      for (const [cx, cy] of [[-6, 7], [7, 8]]) own.shape('#8a5a36', () => k.arc(cx, cy, 6.5, 0, 7), 2);
    });
    c.restore();
  }
  // The lifeguards' hut.
  const hut = () => sprites.draw('hut', 985, -172, 150, 178, (k, own) => {
    for (const [a, b] of [[1012, 1022], [1108, 1098]]) {
      own.line(INK, 9, () => { k.moveTo(a, 0); k.lineTo(b, -76); });
      own.line('#fff3ea', 5, () => { k.moveTo(a, 0); k.lineTo(b, -76); });
    }
    own.line(INK, 5, () => { k.moveTo(1016, -34); k.lineTo(1104, -34); k.moveTo(1052, 0); k.lineTo(1052, -76); k.moveTo(1070, 0); k.lineTo(1070, -76); for (let y = -12; y > -72; y -= 14) { k.moveTo(1052, y); k.lineTo(1070, y); } });
    own.shape('#fff3ea', () => k.roundRect(1000, -84, 120, 11, 3), 2.6);
    own.shape('#7fd1cf', () => k.rect(1012, -136, 96, 54), 2.6);
    own.shape('#2b5f86', () => k.roundRect(1026, -126, 46, 26, 3), 2.2);
    k.fillStyle = '#fff';
    for (const x of [1084, 1096]) k.fillRect(x, -134, 5, 50);
    own.shape('#ff5f6d', () => { k.moveTo(994, -134); k.lineTo(1014, -160); k.lineTo(1106, -160); k.lineTo(1126, -134); k.closePath(); }, 2.6);
  });
  function sand(view, deepest) {
    const { back, front } = PAVE;
    const floor = c.createLinearGradient(0, back, 0, front);
    floor.addColorStop(0, '#fbe9bd');
    floor.addColorStop(1, '#efd096');
    c.fillStyle = floor;
    c.fillRect(-50, back, 3000, front - back + 7);
    c.fillStyle = 'rgba(178,132,72,.35)';
    for (let i = 0; i < 90; i++) pen.ellipse(((i * 193) % 2100) - 40, back + 10 + ((i * 37) % 34), 2.6 + (i % 3) * 1.6, 1.3);
    // the boardwalk in front
    c.fillStyle = '#c4935c';
    c.fillRect(-50, front, view + 1000, deepest);
    c.fillStyle = '#d9ab72';
    for (let y = front + 9; y < deepest; y += 24) c.fillRect(-50, y, view + 1000, 19);
    c.fillStyle = '#e8c08a';
    c.fillRect(-50, front, view + 1000, 7);
    c.fillStyle = 'rgba(43,37,64,.22)';
    c.fillRect(-50, front + 7, view + 1000, 3);
    for (let y = front + 9, r = 0; y < deepest; y += 24, r++) for (let x = r % 2 ? 90 : 0; x < view + 200; x += 180) c.fillRect(x, y, 2.4, 19);
  }
  // Behind the people: the poles, and what lies in the shade.
  const towels = () => sprites.draw('towels', 440, -170, 830, 192, (k, own) => WORLDS.beach.awnings.forEach((a, i) => {
    const x = (a.x0 + a.x1) / 2;
    k.fillStyle = 'rgba(43,37,64,.16)';
    own.ellipse(x + 14, 6, 62, 8);
    own.line(INK, 7, () => { k.moveTo(x, 4); k.lineTo(x, -a.y - 10); });
    own.line('#fffdf6', 3.4, () => { k.moveTo(x, 4); k.lineTo(x, -a.y - 10); });
    own.shape(SHADES[(i + 1) % 4][0], () => { k.moveTo(x - 46, -6); k.lineTo(x - 8, -6); k.lineTo(x - 14, 7); k.lineTo(x - 54, 7); k.closePath(); }, 2);
    own.shape('#5bb5e0', () => k.roundRect(x + 14, -20, 30, 21, 3), 2.2); // a cooler
    own.shape('#fff', () => k.roundRect(x + 12, -26, 34, 8, 3), 2.2);
  }));
  function parasols(dt, T) {
    WORLDS.beach.awnings.forEach((a, i) => {
      const d = dents[i];
      const sag = clamp(d.s.step(dt), -14, 22);
      const x = (a.x0 + a.x1) / 2;
      const half = (a.x1 - a.x0) / 2 + 9;
      c.save();
      c.translate(x, -a.y + 5);
      c.rotate(Math.sin(T * 1.3 + i) * 0.012 + clamp((d.x - x) / half, -1, 1) * sag * 0.006);
      c.scale(1, 1 - sag * 0.014);
      sprites.draw(`parasol${i}`, -half - 4, -56, half * 2 + 8, 70, (k, own) => {
        const n = 6;
        const at = (j) => -half + (2 * half * j) / n;
        for (let j = 0; j < n; j++) own.shape(SHADES[i][j % 2], () => {
          k.moveTo(0, -46);
          k.quadraticCurveTo(at(j) * 0.82, -40, at(j), 0);
          k.quadraticCurveTo((at(j) + at(j + 1)) / 2, 9, at(j + 1), 0);
          k.quadraticCurveTo(at(j + 1) * 0.82, -40, 0, -46);
          k.closePath();
        }, 2);
        own.shape('#fff', () => k.arc(0, -48, 4.5, 0, 7), 2);
      });
      c.restore();
    });
  }

  // The farthest row: pale roofs and towers, almost sky.
  function skyline(k, col) {
    k.fillStyle = col.haze;
    k.globalAlpha = 0.55;
    for (let x = 100; x < 2200; x += 70) {
      const tall = 150 + ((x * 37) % 230);
      k.beginPath();
      k.roundRect(x, -tall, 58 + ((x * 13) % 30), tall, [4, 4, 0, 0]);
      k.fill();
      if ((x * 7) % 5 === 0) k.fillRect(x + 22, -tall - 40, 6, 40); // an antenna
    }
    k.globalAlpha = 1;
  }
  function blocks(c, world, col) {
    for (const [x, bw, bh] of BLOCKS) {
      c.fillStyle = col.wall;
      c.beginPath();
      c.roundRect(x, -bh, bw, bh, [world === 'market' ? 26 : 5, world === 'market' ? 26 : 5, 0, 0]);
      c.fill();
      c.fillStyle = col.light;
      for (let wy = -bh + 24; wy < -55; wy += 42) {
        for (let wx = x + 16; wx < x + bw - 20; wx += 34) {
          c.beginPath();
          c.roundRect(wx, wy, 16, 22, world === 'market' ? [8, 8, 0, 0] : 3);
          c.fill();
        }
      }
      // painted once into the picture: air between the far houses and the street, they fade into it
      const mist = c.createLinearGradient(0, -bh, 0, 0);
      mist.addColorStop(0, 'rgba(255,255,255,0)');
      mist.addColorStop(1, world === 'market' ? 'rgba(255,240,214,.32)' : 'rgba(234,248,244,.36)');
      c.fillStyle = mist;
      c.fillRect(x, -bh, bw, bh);
      if (world === 'street') {
        c.fillStyle = col.roof;
        c.fillRect(x + bw * 0.6, -bh - 15, 26, 10);
        c.fillRect(x + bw * 0.6 + 3, -bh - 6, 4, 6);
      }
    }
  }

  function tree(x, T, wind = 0) {
    const sway = Math.sin(T * 0.9 + x) * 3 + (wind / 160) * (7 + Math.sin(T * 6 + x) * 3); // bends in a strong wind
    // its shadow lies on the pavement, away from the light
    c.fillStyle = 'rgba(43,37,64,.13)';
    pen.ellipse(x + 46, 3, 62, 7);
    c.fillStyle = 'rgba(43,37,64,.18)';
    pen.ellipse(x + 2, 1, 14, 3.5);
    pen.line('#6b4c34', 12, () => {
      c.moveTo(x, 0);
      c.quadraticCurveTo(x, -50, x + sway * 0.5, -84);
    });
    pen.line('#93714f', 4, () => {
      c.moveTo(x - 3, -4);
      c.quadraticCurveTo(x - 3, -50, x - 2 + sway * 0.5, -80);
    });
    const leaf = (dx, dy, r, k) => pen.circle(x + dx + sway * k, dy, r);
    c.fillStyle = '#2d7550'; // the shaded underside first: the crown is round
    leaf(6, -96, 42, 0.8);
    leaf(-28, -82, 25, 0.6);
    leaf(38, -84, 26, 0.7);
    c.fillStyle = '#3f9160';
    leaf(0, -106, 42, 0.8);
    leaf(-33, -90, 27, 0.6);
    leaf(33, -92, 28, 0.7);
    c.fillStyle = '#58b179';
    leaf(-7, -116, 30, 1);
    leaf(24, -100, 18, 0.9);
    c.fillStyle = '#7bcb94';
    leaf(-14, -126, 13, 1.15);
  }

  // String lights over the market.
  function lights(T) {
    for (let x = 190; x < 1800; x += 230) {
      const sag = 34 + Math.sin(T * 1.1 + x) * 3;
      const at = (k) => [x + 230 * k, -262 + 4 * sag * k * (1 - k)];
      pen.line('rgba(43,37,64,.55)', 2, () => {
        c.moveTo(x, -262);
        c.quadraticCurveTo(x + 115, -262 + sag * 2, x + 230, -262);
      });
      for (let i = 1; i < 7; i++) {
        const [lx, ly] = at(i / 7);
        c.fillStyle = 'rgba(255,214,110,.35)';
        pen.circle(lx, ly + 7, 11);
        c.fillStyle = ['#ffe08a', '#ff9f6e', '#9fe0c8'][(i + x) % 3];
        pen.circle(lx, ly + 7, 4.6);
      }
    }
  }

  // deepest: how far below the pavement the picture goes, in world units.
  function street(world, view = 1700, deepest = 230) {
    if (world === 'beach') return sand(view, deepest + 10);
    const market = world === 'market';
    const { back, front } = PAVE;
    const floor = c.createLinearGradient(0, back, 0, front);
    floor.addColorStop(0, market ? '#f7e5c0' : '#eef1f4');
    floor.addColorStop(1, market ? '#e2c48e' : '#cdd4db');
    c.fillStyle = floor;
    c.fillRect(-50, back, 3000, front - back + 7);
    c.fillStyle = market ? 'rgba(150,100,50,.28)' : 'rgba(70,90,110,.22)'; // where it meets the far street
    c.fillRect(-50, back, 3000, 2.5);
    c.strokeStyle = market ? '#d2ab72' : '#b6bfc8';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let x = -120; x < 3000; x += 60) {
      c.moveTo(x, front);
      c.lineTo(deep(x, back), back);
    }
    for (const y of [-17, -6, 7]) {
      c.moveTo(-50, y);
      c.lineTo(2950, y);
    }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; // the curb's lit edge
    c.fillRect(-50, front - 1, 3000, 2);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = market ? (i % 2 ? '#cfa066' : '#e0b87c') : i % 2 ? '#f5f5f0' : '#3f7cac';
      c.fillRect(-50 + i * 80, 21, 80, 9);
    }
    c.fillStyle = market ? '#8a6f63' : '#565d70';
    c.fillRect(-50, 30, 3000, 200);
    c.fillStyle = 'rgba(43,37,64,.2)';
    c.fillRect(-50, 30, 3000, 5);
    c.fillStyle = market ? 'rgba(255,240,207,.25)' : '#e9e6d8';
    for (let x = 10; x < 2900; x += 110) {
      c.beginPath();
      c.roundRect(x, 60, 56, 5, 2.5);
      c.fill();
    }
    if (deepest > 118) nearSide(market, view, deepest);
  }
  // The pavement on our side of the road.
  function nearSide(market, view, deepest) {
    for (let i = 0; i * 110 < view + 200; i++) {
      c.fillStyle = market ? (i % 2 ? '#cfa066' : '#e0b87c') : i % 2 ? '#f5f5f0' : '#3f7cac';
      c.fillRect(-50 + i * 110, 104, 110, 12);
    }
    c.fillStyle = market ? '#ecd3a0' : '#d9dfe5';
    c.fillRect(-50, 116, view + 250, deepest - 116);
    c.fillStyle = 'rgba(43,37,64,.14)';
    c.fillRect(-50, 116, view + 250, 5);
    c.strokeStyle = market ? '#d2ab72' : '#b6bfc8';
    c.lineWidth = 2;
    c.beginPath();
    for (let y = 116, step = 34; y < deepest; y += step, step *= 1.25) {
      c.moveTo(-50, y);
      c.lineTo(view + 200, y);
    }
    for (let x = -600; x < view + 900; x += 95) {
      c.moveTo(x, 116);
      c.lineTo(PAVE.vx + (x - PAVE.vx) * ((deepest - PAVE.vy) / (116 - PAVE.vy)), deepest);
    }
    c.stroke();
  }

  function distanceMarks(view) {
    for (let m = 2; m <= 6; m++) {
      const x = WORLD.handX + (m - 1) * RULES.distanceStep;
      if (x > view - 25) break;
      c.fillStyle = YOLK;
      const { back, front } = PAVE;
      pen.poly(x - 2.5, front, x + 2.5, front, deep(x + 1.5, back + 8), back + 8, deep(x - 1.5, back + 8), back + 8);
      pen.label(`×${m}`, x, 54, 24, YOLK);
    }
  }

  // Market stalls: posts and crates behind the people, cloth in front of them.
  const stalls = () => sprites.draw('stalls', 490, -160, 1040, 165, paintStalls);
  function paintStalls(c, pen) {
    WORLDS.market.awnings.forEach((a, i) => {
      const w = a.x1 - a.x0;
      pen.line(INK, 7, () => {
        for (const x of [a.x0 + 7, a.x1 - 7]) {
          c.moveTo(x, 0);
          c.lineTo(x, -a.y);
        }
      });
      pen.line('#b98a55', 3.4, () => {
        for (const x of [a.x0 + 7, a.x1 - 7]) {
          c.moveTo(x, 0);
          c.lineTo(x, -a.y);
        }
      });
      FRUIT[i].forEach((color, k) => {
        const x = a.x0 + 8 + (k * (w - 16)) / 3;
        const cw = (w - 22) / 3;
        for (let n = 0; n < 4; n++) {
          pen.shape(color, () => c.arc(x + 6 + (n * (cw - 12)) / 3, -54 - (n % 2) * 5, 7, 0, 7), 1.8);
        }
        pen.shape('#c48d52', () => c.roundRect(x, -52, cw, 20, 3), 2.2);
      });
      pen.shape('#a8703f', () => c.roundRect(a.x0 + 4, -33, w - 8, 33, 3), 2.4);
      c.fillStyle = 'rgba(43,37,64,.15)';
      c.fillRect(a.x0 + 6, -16, w - 12, 3);
    });
  }
  function awnings(dt, T) {
    WORLDS.market.awnings.forEach((a, i) => {
      const d = dents[i];
      const sag = clamp(d.s.step(dt), -16, 26);
      const n = 6;
      const step = (a.x1 - a.x0) / n;
      const x = (k) => a.x0 - 8 + (k * (a.x1 - a.x0 + 16)) / n;
      // the cloth sinks where the egg landed
      const y = (k) => -a.y + sag * Math.exp(-(((x(k) - d.x) / 42) ** 2));
      const back = (k) => a.x0 + 8 + (k * (a.x1 - a.x0 - 16)) / n;
      const hem = (k) => 15 + Math.sin(T * 2 + k + i) * 1.5;
      for (let k = 0; k < n; k++) {
        pen.shape(CLOTH[i][k % 2], () => {
          c.moveTo(back(k), -a.y - 24 + sag * 0.15);
          c.lineTo(back(k + 1), -a.y - 24 + sag * 0.15);
          c.lineTo(x(k + 1), y(k + 1));
          c.lineTo(x(k + 1), y(k + 1) + hem(k) - 6);
          c.quadraticCurveTo(x(k) + step / 2, y(k) + hem(k) + 8, x(k), y(k) + hem(k) - 6);
          c.lineTo(x(k), y(k));
          c.closePath();
        }, 2);
        c.fillStyle = 'rgba(43,37,64,.12)';
        pen.poly(x(k), y(k), x(k + 1), y(k + 1), x(k + 1), y(k + 1) + hem(k) - 6, x(k), y(k) + hem(k) - 6);
      }
    });
  }

  // ---------- the cute building ----------
  // The building at the far corner, seen only on very wide, short screens.
  const corner = (view) => {
    c.save();
    c.translate(view, 0);
    sprites.draw('corner', -12, -700, 1000, 704, (k, pen) => {
      pen.shape('#f3d9a4', () => k.rect(0, -680, 1100, 680), 4);
      k.fillStyle = 'rgba(255,255,255,.22)';
      for (let y = -600; y < -20; y += 74) for (let x = 24; x < 1000; x += 84) k.fillRect(x + (y % 5), y, 15, 4);
      pen.shape('#fff3ea', () => k.rect(-9, -694, 1100, 16), 3);
      for (const y of [-92, ...WORLD.handY.map((hand) => -hand - 28)]) {
        for (let x = 44; x < 1000; x += 112) flowerWindow(k, pen, x, y, (x + y) % 3 === 0);
      }
    });
    c.restore();
  };
  // The building's shadow lies on the pavement, away from the sun.
  function buildingShadow() {
    const g = c.createLinearGradient(200, 0, 400, 0);
    g.addColorStop(0, 'rgba(43,37,64,.2)');
    g.addColorStop(1, 'rgba(43,37,64,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(200, 0);
    c.lineTo(400, 0);
    c.lineTo(370, 28);
    c.lineTo(200, 28);
    c.closePath();
    c.fill();
  }
  function building(floor, T, world = 'street') {
    sprites.draw(`building${world}${floor}`, -62, -676, 330, 680, (k, own) => paintBuilding(k, own, floor, world));
    for (const y of [-92, ...WORLD.handY.map((hand) => -hand - 28)]) flowers(y === -92 ? 30 : 28, y, T + y, HOUSES[world].flowers);
    laundry(-WORLD.handY[0] + 46, T);
    cat(116, -WORLD.handY[2] + 9, T);
  }
  // The stairwell windows light up floor by floor as somebody climbs.
  function stairwell(p, T, peek) {
    const rows = [-92, ...WORLD.handY.map((hand) => -hand - 28)];
    const k = p.state === 'search' ? 1 : clamp(1 - p.timer / (p.climb ?? RULES.stairs[p.goal]));
    const y = rows[0] + (rows[p.goal + 1] - rows[0]) * k;
    rows.forEach((row, i) => {
      if (p.x > WORLD.stairsX || y > row + 60 || y < row - 24) return; // gone once the head is above the window
      const x = i ? 28 : 30;
      c.save();
      c.beginPath();
      c.roundRect(x + 1.5, row + 1.5, 43, 47, 4);
      c.clip();
      c.fillStyle = '#ffe9a8';
      c.fillRect(x, row, 46, 50);
      peek(p, x + 23, y + 45, T);
      c.restore();
    });
    if (p.state === 'search') pen.label('?', 51, rows[p.goal + 1] - 12 - Math.abs(Math.sin(T * 6)) * 5, 38, '#fff');
  }
  function openDoor() {
    pen.shape('#3a2f4d', () => c.roundRect(116, -92, 54, 92, [24, 24, 0, 0]), 3);
  }
  function flowers(x, y, T, colors) {
    for (let i = 0; i < 4; i++) {
      const fx = x + 5 + i * 12 + Math.sin(T * 1.7 + i) * 1.2;
      c.fillStyle = colors[i % 2];
      pen.circle(fx, y + 44, 6);
      c.fillStyle = YOLK;
      pen.circle(fx, y + 44, 2);
    }
  }
  function paintBuilding(c, pen, floor, world) {
    const look = HOUSES[world];
    const W = 200;
    const H = 600;
    const wall = c.createLinearGradient(0, 0, W, 0);
    wall.addColorStop(0, look.wall[0]);
    wall.addColorStop(0.8, look.wall[1]);
    wall.addColorStop(1, look.wall[2]);
    // the side of the building, turned away from the sun: it has a body, not just a front
    pen.shape(look.side, () => {
      c.moveTo(W, 0);
      c.lineTo(W, -H);
      c.lineTo(W + 20, -H - 12);
      c.lineTo(W + 20, -10);
      c.closePath();
    }, 3);
    c.fillStyle = 'rgba(255,255,255,.12)';
    for (let y = -H + 40; y < -30; y += 74) c.fillRect(W + 6, y + 4, 9, 22);
    pen.shape(wall, () => c.rect(-60, -H, W + 60, H), 3);
    if (world === 'market') stones(c, W, H);
    if (world === 'beach') { // a blue foot, and thin lines between the floors
      c.fillStyle = look.wood;
      c.fillRect(-58, -26, W + 56, 25);
      c.fillStyle = 'rgba(47,127,196,.35)';
      for (const y of WORLD.handY) c.fillRect(-58, -y + 49, W + 56, 5);
    }
    const air = c.createLinearGradient(0, -H, 0, 0); // brighter up in the sun, darker where it meets the ground
    air.addColorStop(0, 'rgba(255,255,255,.14)');
    air.addColorStop(0.55, 'rgba(255,255,255,0)');
    air.addColorStop(0.9, 'rgba(43,37,64,.04)');
    air.addColorStop(1, 'rgba(43,37,64,.16)');
    c.fillStyle = air;
    c.fillRect(-58, -H + 2, W + 56, H - 4);
    const eave = c.createLinearGradient(0, -H, 0, -H + 26); // the roof's edge shades the top of the wall
    eave.addColorStop(0, 'rgba(43,37,64,.2)');
    eave.addColorStop(1, 'rgba(43,37,64,0)');
    c.fillStyle = eave;
    c.fillRect(-58, -H + 2, W + 56, 26);
    c.fillStyle = 'rgba(255,255,255,.16)';
    if (world === 'street') for (let y = -H + 60; y < -20; y += 74) for (const x of [4, 88]) c.fillRect(x + (y % 5), y, 15, 4);
    roof(c, pen, W, H, world, look);
    pen.shape(look.trim, () => c.roundRect(108, -100, 70, 100, [30, 30, 0, 0]), 3); // door
    if (world === 'market') arch(c, 143, -65, 27, 35);
    pen.shape(look.wood, () => c.roundRect(116, -92, 54, 92, [24, 24, 0, 0]), 3);
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath();
    c.roundRect(123, -82, 17, 34, [10, 2, 2, 2]);
    c.roundRect(145, -82, 17, 34, [2, 10, 2, 2]);
    c.fill();
    c.fillStyle = YOLK;
    pen.circle(161, -38, 4);
    if (world === 'beach') porch(c, pen);
    flowerWindow(c, pen, 30, -92, false, look, world);
    for (let f = 0; f < 3; f++) {
      const y = -WORLD.handY[f];
      flowerWindow(c, pen, 28, y - 28, f === floor, look, world);
      pen.shape(f === floor ? '#ffe9a8' : look.balcony, () => c.roundRect(106, y - 62, 72, 108, [10, 10, 0, 0]), 3, false); // balcony door
      recess(c, 107.5, y - 60.5, 69, 105);
      c.fillStyle = 'rgba(255,255,255,.3)';
      pen.poly(112, y - 8, 134, y - 56, 142, y - 56, 112, y + 12);
      c.fillStyle = 'rgba(43,37,64,.25)';
      c.fillRect(140, y - 60, 3, 104);
      pen.shape(look.slab, () => { // the slab's end, seen from the side
        c.moveTo(240, y + 47);
        c.lineTo(254, y + 39);
        c.lineTo(254, y + 51);
        c.lineTo(240, y + 59);
        c.closePath();
      }, 2.4);
      pen.shape(look.trim, () => c.roundRect(92, y + 46, 150, 13, 4), 3);
      const under = c.createLinearGradient(0, y + 58, 0, y + 92); // the slab's shadow on the wall
      under.addColorStop(0, 'rgba(43,37,64,.24)');
      under.addColorStop(1, 'rgba(43,37,64,0)');
      c.fillStyle = under;
      c.fillRect(96, y + 58, W - 97.5, 34);
      if (world === 'market') for (const x of [214, 232]) pen.line(INK, 3, () => { // iron brackets
        c.moveTo(W, y + 84);
        c.quadraticCurveTo(x - 4, y + 82, x, y + 60);
      });
      rail(98, 238, y + 46, c, pen);
    }
    if (world === 'beach') for (const [x, y, n] of [[8, -H + 14, 9], [90, -H + 10, 7], [196, -84, 8]]) climber(c, pen, x, y, n);
  }
  function roof(c, pen, W, H, world, look) {
    if (world === 'street') {
      pen.shape(look.trim, () => c.roundRect(-60, -H - 14, W + 70, 16, 4), 3);
      pen.shape('#f4f4f0', () => c.roundRect(40, -H - 50, 74, 24, 12), 3); // solar water heater
      pen.shape('#345c7d', () => {
        c.moveTo(118, -H - 16);
        c.lineTo(160, -H - 50);
        c.lineTo(170, -H - 50);
        c.lineTo(150, -H - 16);
        c.closePath();
      }, 3);
      return;
    }
    if (world === 'market') { // a stone dome behind a low wall with teeth
      pen.shape('#f3e2b8', () => { c.arc(76, -H - 14, 40, Math.PI, 0); c.closePath(); }, 3);
      pen.line(INK, 3, () => { c.moveTo(76, -H - 54); c.lineTo(76, -H - 66); });
      pen.shape(YOLK, () => c.arc(76, -H - 67, 4, 0, 7), 2);
      pen.shape('#6b7f8c', () => c.roundRect(142, -H - 52, 30, 40, 6), 3); // the water tank
      for (let x = -56; x < W; x += 34) pen.shape(look.trim, () => c.rect(x, -H - 24, 20, 14), 2.6);
      pen.shape(look.trim, () => c.roundRect(-60, -H - 14, W + 70, 16, 2), 3);
      return;
    }
    pen.line(INK, 6, () => { c.moveTo(66, -H - 10); c.lineTo(66, -H - 52); }); // a parasol and a surfboard on the roof
    for (let i = 0; i < 4; i++) pen.shape(i % 2 ? '#fff' : '#ff5f6d', () => {
      c.moveTo(66, -H - 70);
      c.quadraticCurveTo(66 + (i - 2) * 22, -H - 66, 66 + (i - 2) * 23, -H - 40);
      c.lineTo(66 + (i - 1) * 23, -H - 40);
      c.quadraticCurveTo(66 + (i - 1) * 22, -H - 66, 66, -H - 70);
      c.closePath();
    }, 2.4);
    pen.shape('#ffd75e', () => c.ellipse(150, -H - 38, 11, 34, 0.16, 0, 7), 2.8);
    pen.line('#ff8f6b', 3, () => { c.moveTo(154, -H - 66); c.lineTo(145, -H - 12); });
    pen.shape(look.trim, () => c.roundRect(-60, -H - 14, W + 72, 16, 8), 3);
    c.fillStyle = look.wood;
    c.fillRect(-56, -H - 5, W + 62, 4);
  }
  // Rows of cut stone, no two alike.
  function stones(c, W, H) {
    for (let y = -H + 6, row = 0; y < -4; y += 25, row++) {
      for (let x = -58 - (row % 2) * 22, i = row * 5; x < W; i++) {
        const w = 34 + ((i * 29) % 23);
        const to = Math.min(W - 2, x + w);
        if (to > -58) {
          c.fillStyle = ['rgba(255,255,255,.2)', 'rgba(150,105,45,.13)', 'rgba(255,255,255,.07)', 'rgba(150,105,45,.05)'][(i * 7) % 4];
          c.fillRect(Math.max(-58, x), y, to - Math.max(-58, x) - 2, 23);
          c.fillStyle = 'rgba(120,82,35,.3)';
          c.fillRect(to - 2, y, 2, 23);
        }
        x += w;
      }
      c.fillStyle = 'rgba(120,82,35,.3)';
      c.fillRect(-58, y + 23, W + 56, 2);
    }
  }
  // Joints between the stones of an arch.
  function arch(c, x, y, r0, r1) {
    c.strokeStyle = 'rgba(120,82,35,.55)';
    c.lineWidth = 2;
    c.beginPath();
    for (let a = Math.PI * 1.08; a < Math.PI * 1.95; a += Math.PI * 0.14) {
      c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
      c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    }
    c.stroke();
  }
  // The striped cloth over the door.
  function porch(c, pen) {
    for (let i = 0; i < 6; i++) pen.shape(i % 2 ? '#fff' : '#2f7fc4', () => {
      const [a, b] = [106 + i * 12.6, 118.6 + i * 12.6];
      c.moveTo(a + (143 - a) * 0.16, -124);
      c.lineTo(b + (143 - b) * 0.16, -124);
      c.lineTo(b, -100);
      c.quadraticCurveTo((a + b) / 2, -91, a, -100);
      c.closePath();
    }, 2);
  }
  // Bougainvillea: leaves, then flowers on them.
  function climber(c, pen, x, y, n) {
    const at = (i, k) => [x + (((i * 37 + k * 13) % 17) - 8), y + i * 8.5 + ((k * 11) % 5)];
    for (const [k, color, r] of [[0, '#3f9160', 8], [1, '#e0479e', 6], [2, '#ff7cc0', 3.6]]) {
      c.fillStyle = color;
      for (let i = 0; i < n; i++) pen.circle(...at(i, k), r * (1 - (i / n) * 0.35));
    }
  }
  function flowerWindow(c, pen, x, y, lit, look = HOUSES.street, world = 'street') {
    if (world === 'market') { // a flat stone arch above
      pen.shape(look.trim, () => {
        c.moveTo(x - 8, y + 2);
        c.lineTo(x - 5, y - 12);
        c.quadraticCurveTo(x + 23, y - 22, x + 51, y - 12);
        c.lineTo(x + 54, y + 2);
        c.closePath();
      }, 2.4);
      c.fillStyle = 'rgba(120,82,35,.45)';
      for (const dx of [8, 20, 26, 38]) c.fillRect(x + dx, y - 13, 1.8, 13);
    }
    pen.shape(lit ? '#ffe9a8' : look.glass, () => c.roundRect(x, y, 46, 50, 5), 2.6, false);
    recess(c, x + 1.5, y + 1.5, 43, 47);
    c.fillStyle = 'rgba(255,255,255,.5)';
    pen.poly(x + 5, y + 30, x + 22, y + 4, x + 30, y + 4, x + 5, y + 42);
    for (const sx of [x - 14, x + 47]) {
      pen.shape(look.wood, () => c.roundRect(sx, y, 13, 50, 2));
      c.fillStyle = 'rgba(255,255,255,.2)';
      for (let i = 7; i < 46; i += 8) c.fillRect(sx + 3, y + i, 7, 2);
    }
    pen.shape(look.sill, () => c.roundRect(x - 4, y + 50, 54, 9, 2));
  }
  // A hole in the wall is in shadow at its top and its lit side.
  function recess(c, x, y, w, h) {
    c.fillStyle = 'rgba(43,37,64,.2)';
    c.fillRect(x, y, w, 7);
    c.fillRect(x, y + 7, 6, h - 7);
  }
  function rail(from, to, y, k = c, own = pen) {
    own.line(INK, 3, () => {
      k.moveTo(from, y - 36);
      k.lineTo(to, y - 36);
      for (let x = from; x <= to; x += 14) {
        k.moveTo(x, y - 36);
        k.lineTo(x, y);
      }
    });
  }
  function laundry(y, T) {
    ['#ffd166', '#5bb5e0', '#ff8fa3'].forEach((col, i) => {
      c.save();
      c.translate(114 + i * 25, y - 36);
      c.rotate(Math.sin(T * 1.8 + i * 0.8) * 0.09);
      sprites.draw(`cloth${col}`, -12, -2, 24, 31, (own, ownPen) => ownPen.shape(col, () => own.roundRect(-10, 0, 20, 27, 3), 2.2));
      c.restore();
    });
  }
  function cat(x, y, T) {
    const swish = Math.sin(T * 1.6) * 9;
    pen.line('#f08a3c', 4.4, () => {
      c.moveTo(x - 10, y - 5);
      c.quadraticCurveTo(x - 22, y + 6, x - 15 + swish, y + 20);
    });
    c.fillStyle = '#f08a3c';
    pen.ellipse(x, y - 8 - Math.sin(T * 2) * 0.5, 13, 9);
    pen.circle(x + 12, y - 18, 8);
    const ear = T % 4 < 0.14 ? 3 : 0; // twitch
    pen.poly(x + 5, y - 22, x + 8 - ear, y - 32 + ear, x + 12, y - 25);
    pen.poly(x + 12, y - 25, x + 17, y - 32, x + 19, y - 21);
    c.fillStyle = INK;
    if ((T + 2) % 5 < 0.2) c.fillRect(x + 12, y - 19, 4, 1.4);
    else pen.circle(x + 14, y - 19, 1.5);
  }

  return { shore, splashes, towels, parasols, sky, backdrop, trees, buildingShadow, street, distanceMarks, stalls, awnings, corner, building, stairwell, openDoor, rail, dent };
}
