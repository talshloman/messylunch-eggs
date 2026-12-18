// The helicopter that takes us from the top floor to the building across the street.
// p: how far the flight is, 0..1. The street turns around at 0.5, under a passing cloud.
import { INK, YOLK, clamp, lerp, easeOut, easeInOut } from './pen.js';

export const HELI = { grab: 0.22, drop: 0.8 }; // the hero hangs on between these

export function createHeli(c, pen, calm) {
  // Where the helicopter is at moment p, above a hand at (x, -y).
  function where(p, x, y) {
    const hover = [x + 30, -y - 175];
    const out = [x + 950, -y - 620]; // over the street, toward the other building
    if (p < 0.25) {
      const k = easeOut(p / 0.25);
      return [lerp(x + 120, hover[0], k), lerp(-y - 560, hover[1], k), 0.12 * (1 - k)];
    }
    if (p < 0.5) {
      const k = easeInOut((p - 0.25) / 0.25);
      return [lerp(hover[0], out[0], k), lerp(hover[1], out[1], k), -0.22 * Math.sin(k * Math.PI)];
    }
    if (p < 0.78) {
      const k = easeOut((p - 0.5) / 0.28);
      return [lerp(out[0], hover[0], k), lerp(out[1], hover[1], k), 0.2 * (1 - k)];
    }
    const k = easeInOut((p - 0.78) / 0.22);
    return [lerp(hover[0], x - 60, k), lerp(hover[1], -y - 640, k), -0.1 * k];
  }

  // Draws the flight; returns where the hero's hands are while hanging, or null.
  function draw(p, x, y, T) {
    const [hx, hy, tilt] = where(p, x, y);
    const hanging = p > HELI.grab && p < HELI.drop;
    const ladder = hanging ? 118 : p <= HELI.grab ? 118 * clamp((p - 0.12) / 0.1) : 118 * clamp(1 - (p - HELI.drop) / 0.08);
    // rope ladder
    if (ladder > 2) {
      const sway = calm.matches ? 0 : Math.sin(T * 5) * 6;
      for (const [color, width] of [[INK, 6], ['#e3c08a', 2.6]]) {
        pen.line(color, width, () => {
          for (const side of [-9, 9]) {
            c.moveTo(hx + side, hy + 22);
            c.lineTo(hx + side + sway, hy + 22 + ladder);
          }
          for (let r = 34; r < ladder; r += 20) {
            const k = r / ladder;
            c.moveTo(hx - 9 + sway * k, hy + 22 + r);
            c.lineTo(hx + 9 + sway * k, hy + 22 + r);
          }
        });
      }
    }
    c.save();
    c.translate(hx, hy);
    c.rotate(tilt);
    body(T);
    c.restore();
    return hanging ? [hx + (calm.matches ? 0 : Math.sin(T * 5) * 6), hy + 22 + ladder] : null;
  }

  function body(T) {
    // tail
    pen.shape(YOLK, () => {
      c.moveTo(-30, -10);
      c.lineTo(-96, -16);
      c.lineTo(-96, -4);
      c.lineTo(-30, 8);
      c.closePath();
    }, 2.6);
    pen.shape('#e8483f', () => c.roundRect(-108, -34, 16, 30, 6), 2.4);
    const tail = calm.matches ? 1 : Math.abs(Math.cos(T * 47));
    pen.line(INK, 3, () => {
      c.moveTo(-100, -19 - 15 * tail);
      c.lineTo(-100, -19 + 15 * tail);
    });
    // skids
    pen.line(INK, 4, () => {
      c.moveTo(-26, 30);
      c.lineTo(34, 30);
      c.quadraticCurveTo(42, 30, 44, 24);
      c.moveTo(-12, 18);
      c.lineTo(-14, 30);
      c.moveTo(20, 18);
      c.lineTo(22, 30);
    });
    // cabin with a big window
    pen.shape(YOLK, () => c.ellipse(4, 0, 44, 26, 0, 0, 7), 3);
    pen.shape('#9fd9ec', () => {
      c.moveTo(14, -20);
      c.quadraticCurveTo(46, -18, 47, 4);
      c.lineTo(16, 4);
      c.closePath();
    }, 2.4, false);
    c.fillStyle = 'rgba(255,255,255,.6)';
    pen.poly(24, -15, 34, -15, 26, 0, 20, 0);
    c.fillStyle = '#e8483f';
    c.fillRect(-36, 4, 46, 6);
    // rotor: a blur that spins
    pen.line(INK, 4, () => {
      c.moveTo(4, -26);
      c.lineTo(4, -36);
    });
    const spin = calm.matches ? 1 : 0.35 + Math.abs(Math.sin(T * 31)) * 0.65;
    c.fillStyle = 'rgba(43,37,64,.28)';
    pen.ellipse(4, -38, 92 * spin, 4.5);
    pen.line(INK, 3.4, () => {
      c.moveTo(4 - 88 * spin, -38);
      c.lineTo(4 + 88 * spin, -38);
    });
  }

  // A cloud passes the camera half way: the street turns around behind it.
  function cloud(p, w, h) {
    const k = clamp(1 - Math.abs(p - 0.5) / 0.13);
    if (k <= 0) return;
    c.save();
    c.globalAlpha = calm.matches ? k : clamp(k * 1.4);
    c.fillStyle = '#fffdf6';
    const drift = calm.matches ? 0 : (p - 0.5) * w * 1.6;
    const r = Math.max(w, h) * 0.22;
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 0.13 + 0.02) * w) - drift;
      const cy = h * (0.25 + ((i * 37) % 50) / 100);
      pen.circle(cx, cy, r * (0.7 + ((i * 17) % 5) / 10) * (0.4 + k * 0.8));
    }
    c.globalAlpha = calm.matches ? k : clamp((k - 0.35) * 2.4);
    c.fillRect(0, 0, w, h);
    c.restore();
  }

  return { draw, cloud };
}
