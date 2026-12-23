// Draws birds, the police drone and the delivery plane, and what is left of them.
import { airY } from './air.js';
import { INK, YOLK, WHITE, clamp } from './pen.js';

export function createFlyers(c, pen, calm, sprites) {
  let bits = []; // feathers, a wrecked drone

  function onEvent(e) {
    if (e.type === 'pop' && (e.kind === 'bird' || e.kind === 'gull')) {
      for (let i = 0; i < 7; i++) bits.push({ kind: 'feather', x: e.x, y: e.y, vx: Math.random() * 180 - 90, vy: 40 + Math.random() * 90, size: 5 + Math.random() * 4, rot: Math.random() * 6, t: 0, life: 1.6 });
    }
    if (e.type === 'pop' && e.kind === 'dragon') for (let i = 0; i < 6; i++) bits.push({ kind: 'smoke', x: e.x - 40 + i * 6, y: e.y, vx: Math.random() * 90 - 60, vy: 20 + Math.random() * 60, size: 7 + Math.random() * 6, rot: 0, t: 0, life: 1.1 });
    if (e.type === 'pop' && e.kind === 'drone') bits.push({ kind: 'wreck', x: e.x, y: e.y, vx: e.from * 60, vy: 120, rot: 0, t: 0, life: 1.5 });
  }

  function draw(air, T, dt) {
    for (const a of air) flyer(a, T);
    for (const f of bits) bit(f, T, dt);
    c.globalAlpha = 1;
    bits = bits.filter((f) => f.t < f.life);
  }

  function bit(f, T, dt) {
    f.t += dt;
    c.globalAlpha = clamp((f.life - f.t) * 4);
    c.save();
    if (f.kind === 'smoke') { // the fire that was not
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      c.translate(f.x, -f.y);
      c.fillStyle = '#8d889c';
      pen.circle(0, 0, f.size * (0.6 + f.t));
    } else if (f.kind === 'feather') {
      f.x += (f.vx * Math.exp(-2 * f.t) + Math.sin(f.t * 7 + f.rot) * 40) * dt;
      f.vy = Math.max(-50, f.vy - 150 * dt);
      f.y += f.vy * dt;
      c.translate(f.x, -f.y);
      c.rotate(Math.sin(f.t * 7 + f.rot));
      pen.shape('#dfe5f0', () => c.ellipse(0, 0, f.size, f.size * 0.36, 0, 0, 7), 1.6);
    } else {
      f.x += f.vx * dt;
      f.y = Math.max(14, f.y + f.vy * dt);
      f.vy -= 900 * dt;
      if (f.y > 14) f.rot += 8 * dt;
      c.translate(f.x, -f.y);
      c.rotate(f.rot);
      drone(false, T);
    }
    c.restore();
  }

  function flyer(a, T) {
    c.save();
    c.translate(a.x, -airY(a));
    if (a.type === 'drone' || a.type === 'dragon') {
      if (a.type === 'drone') {
        c.rotate(a.state === 'film' ? Math.sin(T * 3) * 0.05 : a.dir * 0.14);
        drone(a.state === 'film', T);
      } else {
        c.scale(a.state === 'leave' ? a.dir : -1, 1); // always faces us, even when it flies off backwards
        dragon(a, T);
      }
      c.restore();
      if (a.state === 'film') {
        // how long until it calls or breathes: the same ring as a phone call
        const left = clamp(a.timer / a.film);
        const r = a.type === 'drone' ? 46 : 68;
        pen.line('#fff', 9, () => c.arc(a.x, -airY(a), r, 0, 7));
        pen.line('#e0334a', 6, () => c.arc(a.x, -airY(a), r, -Math.PI / 2, -Math.PI / 2 + (1 - left) * Math.PI * 2));
      }
      return;
    }
    c.scale(a.dir, 1);
    if (a.type === 'bird') pigeon(a);
    else if (a.type === 'gull') gull(a);
    else plane(a, T);
    c.restore();
  }
  function pigeon(a) {
    const flap = calm.matches ? -0.5 : Math.sin(a.age * (a.state === 'leave' ? 30 : 17) + a.id);
    const wing = (color) => pen.shape(color, () => {
      c.moveTo(-9, -2);
      c.quadraticCurveTo(-12, -26 * flap - 4, -24, -30 * flap - 2);
      c.quadraticCurveTo(2, -24 * flap, 9, -2);
      c.closePath();
    }, 2.2, false);
    wing('#7f8aa3');
    sprites.draw('pigeon', -36, -20, 72, 36, (k, own) => {
      own.shape('#8e99b3', () => {
        k.moveTo(-16, -3);
        k.lineTo(-33, -7);
        k.lineTo(-32, 5);
        k.closePath();
      }, 2.2);
      own.shape('#a9b3c9', () => k.ellipse(0, 1, 20, 11, -0.08, 0, 7), 2.4);
      own.shape('#5fa08f', () => k.ellipse(16, -8, 9, 9, 0, 0, 7), 2.4);
      own.shape(YOLK, () => {
        k.moveTo(24, -10);
        k.lineTo(34, -6);
        k.lineTo(24, -4);
        k.closePath();
      }, 1.8);
      k.fillStyle = '#fff';
      own.circle(18, -10, 3.4);
      k.fillStyle = INK;
      own.circle(19, -10, 1.7);
    });
    c.save();
    c.translate(0, 2);
    wing('#c3cbdc');
    c.restore();
  }
  // A seagull: long bent wings, and our egg in its beak once it has caught one.
  function gull(a) {
    const flap = calm.matches ? -0.3 : Math.sin(a.age * (a.state === 'leave' ? 24 : a.full ? 13 : 8) + a.id);
    const wing = (color, tip) => {
      pen.shape(color, () => {
        c.moveTo(-9, -3);
        c.quadraticCurveTo(-13, -20 * flap - 9, -23, -20 * flap - 8);
        c.quadraticCurveTo(-31, -15 * flap - 5, -41, -30 * flap - 1);
        c.quadraticCurveTo(-22, -10 * flap - 1, 10, -1);
        c.closePath();
      }, 2.2, false);
      c.fillStyle = tip;
      pen.poly(-41, -30 * flap - 1, -31, -17 * flap - 4, -30, -14 * flap - 1);
    };
    wing('#a9b6c6', INK);
    sprites.draw('gull', -38, -22, 80, 42, (k, own) => {
      own.shape('#e9eef4', () => { k.moveTo(-17, -4); k.lineTo(-33, -5); k.lineTo(-31, 5); k.closePath(); }, 2.2);
      own.shape('#fff', () => k.ellipse(0, 1, 22, 10.5, -0.1, 0, 7), 2.4);
      own.shape('#fff', () => k.ellipse(19, -7, 9.5, 9, 0, 0, 7), 2.4);
      own.shape('#ff9f2e', () => { k.moveTo(27, -9); k.lineTo(39, -4); k.lineTo(36, -1); k.lineTo(26, -3); k.closePath(); }, 1.8);
      k.fillStyle = INK;
      own.circle(21, -9, 2);
      k.fillRect(16, -14, 9, 2);
    });
    if (a.full) sprites.egg(38, 3, Math.PI / 2, 1, 0.8);
    c.save();
    c.translate(1, 1);
    wing('#d3dce6', INK);
    c.restore();
  }
  // A small round dragon. It looks to the right; its cheeks fill up before it breathes.
  function dragon(a, T) {
    const beat = calm.matches ? 0.3 : Math.sin(a.age * (a.state === 'leave' ? 20 : 11) + a.id);
    const full = a.state === 'film' ? 1 - clamp(a.timer / a.film) : 0;
    const wing = (color) => pen.shape(color, () => {
      c.moveTo(-2, -12);
      c.quadraticCurveTo(-14, -30 - 22 * beat, -40, -34 * beat - 14);
      c.quadraticCurveTo(-32, -14 * beat - 10, -27, -9 * beat - 8);
      c.quadraticCurveTo(-20, -9 * beat - 9, -15, -3);
      c.closePath();
    }, 2.4, false);
    wing('#2f8f66');
    sprites.draw('dragon', -66, -30, 100, 58, (k, own) => {
      own.shape('#49b583', () => { // tail
        k.moveTo(-14, -4);
        k.quadraticCurveTo(-38, -14, -50, 6);
        k.quadraticCurveTo(-34, 6, -14, 15);
        k.closePath();
      });
      own.shape('#ffb52e', () => {
        k.moveTo(-46, 4);
        k.lineTo(-62, -4);
        k.lineTo(-57, 14);
        k.closePath();
      }, 2.2);
      for (const x of [-20, -9, 2]) own.shape('#ffb52e', () => { // the crest on its back
        k.moveTo(x - 6, -13);
        k.lineTo(x, -25);
        k.lineTo(x + 6, -14);
        k.closePath();
      }, 2);
      own.shape('#49b583', () => k.ellipse(-3, 2, 25, 18, 0, 0, 7));
      own.shape('#f6e7b0', () => k.ellipse(3, 9, 15, 9.5, -0.1, 0, 7), 1.8);
      for (const x of [-10, 6]) own.shape('#49b583', () => k.ellipse(x, 20, 6, 4.5, 0, 0, 7), 2);
    });
    const puff = 1 + full * 0.16;
    c.save();
    c.translate(24, -13);
    c.scale(puff, puff);
    sprites.draw('dragonhead', -20, -34, 52, 54, (k, own) => {
      for (const x of [-9, 4]) own.shape('#f6e7b0', () => { // horns
        k.moveTo(x - 4, -14);
        k.lineTo(x - 5, -29);
        k.lineTo(x + 5, -15);
        k.closePath();
      }, 2);
      own.shape('#49b583', () => k.ellipse(0, 0, 16, 16, 0, 0, 7));
      own.shape('#5fc796', () => k.ellipse(14, 5, 12, 9, 0, 0, 7), 2.4);
      k.fillStyle = INK;
      own.circle(20, 1, 1.7);
      k.fillStyle = '#fff';
      own.circle(4, -5, 6);
    });
    c.fillStyle = INK;
    pen.circle(6, -5, 3);
    pen.line(INK, 3, () => { c.moveTo(-2, -14); c.lineTo(10, -10); });
    if (full > 0.02) { // the fire waits in its mouth
      c.fillStyle = '#ff7a2e';
      pen.circle(20, 11, 3 + full * 6);
      c.fillStyle = YOLK;
      pen.circle(20, 11, 1.5 + full * 3.4);
    }
    c.restore();
    c.save();
    c.translate(6, 3);
    wing('#7ad6a8');
    c.restore();
  }
  function drone(on, T) {
    const spin = calm.matches ? 1 : Math.abs(Math.sin(T * 40)) * 0.8 + 0.2;
    for (const x of [-27, 27]) {
      pen.line(INK, 4, () => {
        c.moveTo(0, -2);
        c.lineTo(x, -9);
        c.lineTo(x, -14);
      });
      c.fillStyle = 'rgba(43,37,64,.55)';
      pen.ellipse(x, -15, 17 * spin, 3);
    }
    sprites.draw('drone', -21, -14, 42, 25, (k, own) => {
      own.shape('#2f63b8', () => k.roundRect(-18, -11, 36, 19, 8), 2.6);
      k.fillStyle = '#fff';
      k.fillRect(-16, -3, 32, 4);
    });
    const blink = Math.floor(T * 6) % 2;
    c.fillStyle = blink ? '#ff4d4d' : '#4aa3ff';
    pen.circle(-7, -12, 3.6);
    c.fillStyle = blink ? '#4aa3ff' : '#ff4d4d';
    pen.circle(7, -12, 3.6);
    sprites.draw('lens', -9, 2, 18, 18, (k, own) => own.shape('#1d1a22', () => k.arc(0, 11, 7, 0, 7), 2));
    c.fillStyle = on && blink ? '#ff4d4d' : '#9fd8ff';
    pen.circle(0, 11, 3);
  }
  function plane(a, T) {
    c.rotate(a.state === 'leave' ? -0.2 : Math.sin(a.age * 3 + a.id) * 0.05);
    sprites.draw('plane', -58, -28, 106, 44, (k, own) => {
      own.shape('#e8483f', () => { // tail
        k.moveTo(-40, -4);
        k.lineTo(-54, -24);
        k.lineTo(-40, -24);
        k.lineTo(-26, -6);
        k.closePath();
      });
      own.shape('#f7c331', () => {
        k.moveTo(-46, 2);
        k.quadraticCurveTo(-30, -15, 12, -15);
        k.quadraticCurveTo(42, -14, 44, 0);
        k.quadraticCurveTo(40, 13, 6, 13);
        k.quadraticCurveTo(-30, 12, -46, 2);
      });
      own.shape('#bfe9ea', () => k.arc(8, -14, 11, Math.PI, 0), 2.4);
      own.shape('#e8483f', () => k.roundRect(-20, 0, 40, 8, 4));
    });
    const prop = calm.matches ? 18 : 20 * Math.abs(Math.cos(T * 34)) + 3;
    pen.line(INK, 4, () => {
      c.moveTo(47, -prop);
      c.lineTo(47, prop);
    });
    c.fillStyle = INK;
    pen.circle(46, 0, 4);
    if (a.state === 'leave') return;
    for (const x of [-9, 11]) { // the load
      pen.line(INK, 2, () => {
        c.moveTo(x, 13);
        c.lineTo(x * 0.8, 22);
      });
    }
    sprites.draw('load', -19, 19, 40, 20, (k, own) => own.shape('#b9c7a5', () => k.roundRect(-16, 22, 34, 14, 4), 2.4));
    for (const x of [-8, 1, 10]) pen.shape(WHITE, () => c.ellipse(x, 22, 4, 5.4, 0, 0, 7), 1.6);
  }

  return { draw, onEvent, reset: () => (bits = []) };
}
