// Small drawing helpers shared by the scenery and the characters.
export const INK = '#2b2540';
export const YOLK = '#ffb703';
export const WHITE = '#fffdf2';

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 4;
export const easeInOut = (t) => {
  const k = clamp(t);
  return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
};
// Same feel at any frame rate.
export const follow = (from, to, rate, dt) => lerp(from, to, 1 - Math.exp(-rate * dt));

// A value that swings to its target and settles.
export function spring(stiffness = 260, damping = 16) {
  return {
    x: 0,
    v: 0,
    step(dt, target = 0) {
      for (let left = dt; left > 0; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        this.v += ((target - this.x) * stiffness - this.v * damping) * h;
        this.x += this.v * h;
      }
      return this.x;
    },
  };
}

// Middle joint (knee or elbow) of a limb from a to b. bend: 1 or -1.
export function joint(ax, ay, bx, by, upper, lower, bend) {
  const dx = bx - ax;
  const dy = by - ay;
  const d = clamp(Math.hypot(dx, dy), 0.01, upper + lower - 0.01);
  const along = (upper * upper - lower * lower + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  const ux = dx / Math.hypot(dx, dy || 0.001);
  const uy = dy / Math.hypot(dx || 0.001, dy);
  return [ax + ux * along - uy * out, ay + uy * along + ux * out];
}

// A colour with some white in it. See-through strokes cost a tablet over 20 times
// a solid one, so nothing drawn anew in every frame may use them: solid colours, or a sprite.
const lit = new Map();
export function lighter(hex, share = 0.3) {
  const key = hex + share;
  if (!lit.has(key)) {
    const full = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex;
    lit.set(key, `#${[1, 3, 5].map((i) => Math.round(lerp(parseInt(full.slice(i, i + 2), 16), 255, share)).toString(16).padStart(2, '0')).join('')}`);
  }
  return lit.get(key);
}

// Parts that never change are painted once and reused: outlines are the slowest
// thing to draw, and a full street has hundreds of them.
export function createSprites(c) {
  const cache = new Map();
  let quality = 0;
  const sprites = {
    // Pixels per world unit. Repaints only when it changes by a real step.
    scale(s) {
      const q = Math.ceil(s * 4) / 4;
      if (q !== quality) cache.clear();
      quality = q;
    },
    // paint gets its own canvas and pen, in the same coordinates as the caller
    draw(key, x, y, w, h, paint) {
      let image = cache.get(key);
      if (!image) {
        image = document.createElement('canvas');
        image.width = Math.ceil(w * quality);
        image.height = Math.ceil(h * quality);
        const own = image.getContext('2d');
        own.scale(quality, quality);
        own.translate(-x, -y);
        paint(own, createPen(own));
        cache.set(key, image);
      }
      c.drawImage(image, x, y, image.width / quality, image.height / quality);
    },
    // stretch > 1 makes the egg long in the direction it flies
    egg(x, y, rot = 0, stretch = 1, size = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(size * stretch, size / stretch);
      sprites.draw('egg', -13, -11, 26, 22, (k, own) => own.egg(0, 0));
      c.restore();
    },
    tomato(x, y, size = 1) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      sprites.draw('tomato', -14, -16, 28, 30, (k, own) => {
        own.shape('#e8483f', () => k.arc(0, 0, 11, 0, 7), 2.3);
        own.shape('#4f9a3c', () => { k.moveTo(-6, -9); k.lineTo(0, -5); k.lineTo(6, -9); k.lineTo(0, -13); k.closePath(); }, 1.6);
      });
      c.restore();
    },
  };
  return sprites;
}

export function createPen(c) {
  // Light from the upper left: inside every outlined shape, a soft dark band along
  // the lower right edge and a bright one along the upper left. Any shape, no sizes needed.
  function volume(path) {
    c.save();
    c.clip();
    c.lineJoin = 'round';
    for (const [dx, dy, color, lw] of [[-4, -5, 'rgba(43,37,64,.17)', 12], [-2, -2.5, 'rgba(43,37,64,.1)', 6], [3, 4, 'rgba(255,255,255,.32)', 5]]) {
      c.translate(dx, dy);
      c.beginPath();
      path();
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.stroke();
      c.translate(-dx, -dy);
    }
    c.restore();
    c.beginPath();
    path();
  }
  const pen = {
    // solid: lit like a body. Glass and openings are holes, not bodies: false.
    shape(fill, path, width = 2.6, solid = true) {
      c.beginPath();
      path();
      c.fillStyle = fill;
      c.fill();
      if (!width) return;
      if (solid && width >= 2) volume(path);
      c.strokeStyle = INK;
      c.lineWidth = width;
      c.lineJoin = 'round';
      c.stroke();
    },
    // A bent limb through three points, with an outline.
    limb(points, color, width) {
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const off = width * 0.18;
      for (const [col, lw, dx] of [[INK, width + 4.6, 0], [color, width, 0], [lighter(color), width * 0.3, -off]]) {
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(points[0] + dx, points[1] + dx);
        for (let i = 2; i < points.length; i += 2) c.lineTo(points[i] + dx, points[i + 1] + dx);
        c.stroke();
      }
    },
    line(color, width, path) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.beginPath();
      path();
      c.stroke();
    },
    ellipse(x, y, rx, ry) {
      c.beginPath();
      c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7);
      c.fill();
    },
    circle: (x, y, r) => pen.ellipse(x, y, r, r),
    poly(...p) {
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    },
    // stretch > 1 makes the egg long in the direction it flies
    egg(x, y, rot = 0, stretch = 1, size = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(size * stretch, size / stretch);
      pen.shape('#fffaf0', () => c.ellipse(0, 0, 10.5, 8, 0, 0, 7), 2.3);
      c.fillStyle = 'rgba(43,37,64,.1)';
      pen.ellipse(0, 3.4, 8, 3.2);
      c.restore();
    },
    label(str, x, y, size, color) {
      // Words stay readable where the street is drawn mirrored.
      if (c.getTransform().a < 0) {
        c.save();
        c.translate(x, y);
        c.scale(-1, 1);
        pen.label(str, 0, 0, size, color);
        c.restore();
        return;
      }
      const hebrew = /[\u0590-\u05ff]/.test(str);
      c.font = `${hebrew ? 700 : 900} ${size}px system-ui, "Segoe UI", sans-serif`;
      c.textAlign = 'center';
      c.direction = hebrew ? 'rtl' : 'ltr';
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.lineWidth = size / 4.5;
      c.strokeText(str, x, y);
      c.fillStyle = color;
      c.fillText(str, x, y);
    },
  };
  return pen;
}
