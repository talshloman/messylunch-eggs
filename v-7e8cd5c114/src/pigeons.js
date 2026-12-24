// Pigeons at the back of the pavement. Only for the eye: the game never knows they exist.
// They peck, and fly off when an egg lands near them; a while later they glide back.
import { INK, clamp, easeOut, easeInOut } from './pen.js';

const HOMES = [330, 372, 905, 1290];
const NEAR = 170; // an egg closer than this scares a pigeon

export function createPigeons(c, pen, calm) {
  let birds = [];

  function reset() {
    birds = HOMES.map((home, i) => ({ home, x: home, h: 0, state: 'peck', t: 0, seed: i * 1.7, face: i % 2 ? -1 : 1, vx: 0, vy: 0, wait: 0 }));
  }
  reset();

  // Something landed at x: everybody close takes off, away from it.
  function scare(x) {
    if (calm.matches) return;
    for (const b of birds) {
      if (b.state !== 'peck' || Math.abs(b.x - x) > NEAR) continue;
      const away = b.x >= x ? 1 : -1;
      Object.assign(b, { state: 'fly', t: 0, face: away, vx: away * (170 + Math.random() * 90), vy: 260 + Math.random() * 120 });
    }
  }

  function step(dt, view) {
    for (const b of birds) {
      b.t += dt;
      if (b.state === 'fly') {
        b.x += b.vx * dt;
        b.h += b.vy * dt;
        b.vy += 40 * dt; // they climb ever faster
        if (b.h > 700 || b.x < -200 || b.x > view + 200) Object.assign(b, { state: 'away', t: 0, wait: 5 + Math.random() * 6 });
      } else if (b.state === 'away' && b.t > b.wait) {
        Object.assign(b, { state: 'land', t: 0, face: -1, from: b.home + 260 + Math.random() * 160 });
      } else if (b.state === 'land') {
        const k = clamp(b.t / 1.7);
        b.x = b.from + (b.home - b.from) * easeOut(k);
        b.h = 320 * (1 - easeInOut(k));
        if (k >= 1) Object.assign(b, { state: 'peck', t: 0, h: 0, x: b.home });
      }
    }
  }

  // y: the pavement line they stand on (down is positive)
  function draw(T, y) {
    for (const b of birds) {
      if (b.state === 'away') continue;
      const flying = b.state !== 'peck';
      c.save();
      c.translate(b.x, y);
      if (b.h < 120) { // a shadow that shrinks as they rise
        c.fillStyle = `rgba(43,37,64,${0.18 * (1 - b.h / 120)})`;
        pen.ellipse(2, 1, 9, 2.2);
      }
      c.translate(0, -b.h);
      c.scale(b.face * 1.35, 1.35);
      // pecking: the head dips now and then; between pecks a small step
      const beat = calm.matches ? 0 : (T * 1.3 + b.seed) % 2;
      const peck = !flying && beat < 0.35 ? Math.sin((beat / 0.35) * Math.PI) : 0;
      const hop = !flying && beat > 1.2 && beat < 1.45 ? Math.sin(((beat - 1.2) / 0.25) * Math.PI) * 2 : 0;
      c.translate(0, -hop);
      if (!flying) {
        pen.line('#e0716a', 1.6, () => {
          c.moveTo(-1, -4);
          c.lineTo(-2, 0);
          c.moveTo(3, -4);
          c.lineTo(4, 0);
        });
      }
      const flap = flying ? Math.sin(b.t * 32 + b.seed) : 0;
      if (flying) wing(-2, -10, -0.9 - flap * 0.9, '#7f889b');
      pen.shape('#9aa3b5', () => c.ellipse(0, -9, 10, 6.5, -0.15, 0, 7), 1.6, false); // body
      c.fillStyle = '#6d7587';
      pen.poly(-9, -10, -17, -12, -15, -6, -8, -7); // tail
      c.save();
      c.translate(8, -13);
      c.rotate(peck * 1.1);
      c.translate(0, peck * 3);
      c.fillStyle = '#5fa58a'; // the shiny neck
      pen.ellipse(-1, 2, 4, 4.5);
      pen.shape('#8d96a9', () => c.arc(1, -3, 4.6, 0, 7), 1.6, false);
      c.fillStyle = '#e8a24a';
      pen.poly(5, -4, 9, -2.5, 5, -1.5);
      c.fillStyle = INK;
      pen.circle(2.4, -4, 1.1);
      c.restore();
      wing(-1, -10, flying ? -0.6 + flap * 0.9 : 0.15, '#b4bccb');
      c.restore();
    }
  }

  function wing(x, y, turn, color) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    pen.shape(color, () => c.ellipse(-5, 0, 8, 3.6, 0, 0, 7), 1.4, false);
    c.restore();
  }

  return { reset, scare, step, draw };
}
