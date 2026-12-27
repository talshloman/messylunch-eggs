// The people: a small skeleton with knees and elbows, and the thrower.
// Poses follow the game state; springs and followers make them move like bodies.
import { PEOPLE, WORLD, HOP } from './config.js';
import { INK, YOLK, WHITE, clamp, lerp, easeOut, easeInOut, follow, spring, joint } from './pen.js';
import { HELI } from './heli.js';

const SHIRTS = ['#f0603a', '#2f93bd', '#8a68bb', '#3fae68', '#ea7fa4', '#f7ab3c'];
const SKINS = ['#f6cda6', '#dca377', '#a9713f', '#f2bd92'];
const HAIR = ['#3b2314', '#1d1a22', '#8a4b22', '#d09a42'];
const PANTS = ['#414c70', '#5a4a6e', '#3c6270'];
const TAU = Math.PI * 2;
// Rare passers-by: the same body in other clothes. Their hats and faces are in rareHead.
const RARE = {
  clown: { body: '#ffd23f', legs: '#e0479e', skin: '#fff1e6' },
  robot: { body: '#8fa3b8', legs: '#6b7f95', skin: '#c3d0dd' },
  wizard: { body: '#5b3fa0', legs: '#3b2a70' },
  king: { body: '#c8283c', legs: '#6b2a5a' },
  diver: { body: '#2a3350', legs: '#2a3350' },
  pirate: { body: '#fff', legs: '#5a3a2a' },
  alien: { body: '#b9c4d6', legs: '#8f9bb3', skin: '#8fd16a' },
  gold: { body: '#ffc933', legs: '#e8a317', skin: '#ffd75e' },
};

// Where a foot is at moment u (0..1) of a step cycle. On the ground it moves back
// exactly as fast as the body moves forward, so feet never slide.
function foot(u, reach, lift) {
  const k = ((u % 1) + 1) % 1;
  if (k < 0.5) return [reach * (1 - 4 * k), 0];
  const s = (k - 0.5) * 2;
  return [reach * (-1 + 2 * easeInOut(s)), -lift * Math.sin(Math.PI * s)];
}

export function createCast(c, pen, calm, sprites) {
  let beach = false; // there the officers are lifeguards
  const dress = (p) => (beach && p.type === 'police' ? 'guard' : p.rare || p.type);
  const skinOf = (p) => RARE[p.rare]?.skin ?? SKINS[(p.look >> 1) % SKINS.length];
  let moods = new Map(); // how each body moves right now, by person id
  const BIG = 1.42; // the commander: the same skeleton, larger
  const hero = { arm: 0, sway: spring(180, 15), recoil: spring(240, 13), power: 0, duck: 0, thrown: 9, pop: 1 };

  function reset() {
    moods = new Map();
    hero.thrown = 9;
  }

  function mood(p) {
    let m = moods.get(p.id);
    if (!m) {
      m = { face: p.dir, lean: 0, squash: spring(320, 15), tilt: spring(150, 11), hf: null, hb: null, slipT: 0, ages: [], hair: spring(120, 9), state: p.state };
      moods.set(p.id, m);
    }
    return m;
  }

  // An egg just landed on this person, flying in direction from (-1 or 1).
  function onHit(p, from) {
    if (calm.matches) return;
    const m = mood(p);
    m.squash.v = -5.5;
    m.tilt.v = from * 4.2;
    m.hair.v = 14;
  }

  // ---------- people ----------
  // eye: the nearest egg in the air, or null
  function person(p, g, dt, T, eye) {
    beach = g.world === 'beach';
    if (p.type === 'dog') return dog(p, dt, T);
    const big = p.type === 'boss' ? BIG : 1;
    const rides = p.type === 'courier';
    const pogo = p.type === 'jumper';
    const H = rides || pogo ? 92 : PEOPLE[p.type].h / big;
    const m = mood(p);
    const stunned = p.state === 'angry' && p.timer > 0;
    const run = p.state === 'flee' || (p.state === 'angry' && !stunned);
    const moving = run || ['walk', 'leave', 'inside'].includes(p.state);
    const speed = p.speed || 0;
    if (m.state !== p.state) {
      if (p.state === 'slip') m.slipT = 0;
      m.state = p.state;
    }
    m.slipT += dt;
    while (m.ages.length < p.splats) m.ages.push(0);
    m.ages = m.ages.map((a) => a + dt);
    m.face = follow(m.face, p.dir, 14, dt);
    m.lean = follow(m.lean, run ? 0.26 : moving && speed ? 0.05 : 0, 9, dt);
    const squash = clamp(m.squash.step(dt), -0.3, 0.25);
    const tilt = m.tilt.step(dt);
    const hair = m.hair.step(dt, moving && speed ? -2 : 0);

    const reach = run ? 25 : p.type === 'granny' ? 9 : 15;
    const u = p.walked / (reach * 4) + (p.look % 10) / 10;
    const walk = moving && speed > 0 && !rides && !(pogo && p.state !== 'flee');
    const up = p.up ?? 0;
    const bob = pogo && !walk ? 0 : walk ? Math.abs(Math.cos(u * TAU)) * (run ? 5 : 2.2) : Math.sin(T * 2.2 + p.look) * 0.7;

    // Falling: both feet fly up, the body drops on its back, bounces, then gets up.
    let fall = 0;
    let air = 0;
    if (p.state === 'slip') {
      fall = Math.min(easeInOut(m.slipT / 0.34), easeInOut(p.timer / 0.36));
      if (m.slipT < 0.34) air = Math.sin((m.slipT / 0.34) * Math.PI) * 26;
      else if (m.slipT < 0.56) air = Math.sin(((m.slipT - 0.34) / 0.22) * Math.PI) * 7;
      if (calm.matches) [fall, air] = [1, 0];
    }

    const lane = (p.look % 4) * 3.4; // people walk at slightly different depths
    c.save();
    c.translate(p.x, 5 + lane);
    c.fillStyle = 'rgba(43,37,64,.11)'; // long shadow, away from the light
    pen.ellipse(H * 0.36 + fall * 10, -2, lerp(H * 0.42, H * 0.5, fall) * (1 - air / 90) * (1 - up / 260), 5);
    c.fillStyle = 'rgba(43,37,64,.2)';
    pen.ellipse(fall * 12 * -p.dir, 1, lerp(19, 40, fall) * (1 - air / 60) * (1 - up / 260), 4.5);
    c.translate(0, -up - air - fall * 11);
    if (big > 1) c.scale(big, big);
    const face = Math.abs(m.face) < 0.16 ? 0.16 * Math.sign(m.face || 1) : m.face;
    c.rotate(tilt * (1 - fall) * 0.6);
    c.scale(face * (1 - squash), 1 + squash);
    if (fall) {
      c.translate(H * 0.42 * fall, 0);
      c.rotate((-Math.PI / 2) * fall);
    }
    if (stunned && !calm.matches) c.translate(Math.sin(p.timer * 55) * 1.6, 0);

    if (rides) {
      scooter(p);
      c.translate(-3, -15);
    }
    if (pogo && p.state !== 'flee') {
      const press = up > 2 || calm.matches ? 0 : 7 * Math.sin(clamp(p.hop / HOP.rest) * Math.PI); // the spring gives, then throws
      pogoSpring(press);
      c.translate(0, -14 + press);
    }

    const legs = RARE[p.rare]?.legs ?? { walker: PANTS[p.look % PANTS.length], granny: '#8b6f9c', suit: '#353d58', police: '#1f3363', courier: '#3b4468', jumper: '#3c6270', neighbor: '#5d7396', detective: '#5c4a38', boss: '#22264a', guard: SKINS[(p.look >> 1) % SKINS.length] }[dress(p)];
    const body = RARE[p.rare]?.body ?? { walker: SHIRTS[p.look % SHIRTS.length], granny: '#b98ed0', suit: '#4d567a', police: '#2f63b8', courier: '#ff8a3c', jumper: '#a4d233', neighbor: '#e2574c', detective: '#c49a62', boss: '#343a78', guard: '#ffd23f' }[dress(p)];
    const skin = skinOf(p);
    const shoes = p.type === 'walker' || rides ? WHITE : INK;
    const hip = -H * 0.38;
    const bone = H * 0.182;

    // legs
    const feet = [0, 0.5].map((half) => {
      if (walk) return foot(u + half, reach, run ? 17 : 8);
      if (pogo) return [half ? 7 : 14, 0];
      if (fall) return [half ? 9 : -5, half ? Math.sin(m.slipT * 16) * 5 * fall - 6 : Math.cos(m.slipT * 14) * 5 * fall];
      return [half ? -6 : 6, 0];
    });
    const leg = ([x, y]) => {
      const len = Math.max(bone, Math.hypot(x, y - 4 - hip) * 0.505);
      const [kx, ky] = joint(0, hip - bob * 0.5, x, y - 4, len, len, -1);
      pen.limb([0, hip, kx, ky, x, y - 4], legs, 8);
      c.save();
      c.translate(x, y);
      sprites.draw(`shoe${shoes}`, -8, -10, 20, 13, (k, own) => own.shape(shoes, () => k.roundRect(-5, -7, 14, 7, [4, 5, 2, 2]), 2));
      c.restore();
    };
    leg(feet[1]);

    c.translate(0, -bob);
    c.translate(0, hip);
    c.rotate(m.lean);
    c.translate(0, -hip);
    const neck = -H * 0.68;
    const shoulder = neck + 8;

    // hands: where each one wants to be
    const swing = walk ? feet[0][0] * 0.75 : 0;
    let front = [5 - swing, hip + 1 - Math.abs(swing) * 0.25];
    let back = [-3 + swing, hip + 1 - Math.abs(swing) * 0.25];
    if (p.state === 'flee') {
      front = [15 + Math.sin(T * 19 + p.look) * 5, neck - 28];
      back = [-13 + Math.cos(T * 19 + p.look) * 5, neck - 28];
    } else if (p.state === 'angry') front = [27, neck - 8 + Math.sin(T * 24) * 6];
    else if (p.state === 'call') front = [-4, neck - 9]; // phone at the ear
    else if (fall) [front, back] = [[17, neck - 14], [-18, neck - 8]];
    else if (p.state === 'aim') front = [-20, neck - 14 + Math.sin(T * 8) * 3]; // drawn back, ready to throw
    else if (p.state === 'whistle') front = [13, neck - 7];
    else if (pogo) [front, back] = [[24, neck + 14], [12, neck + 14]];
    else if (rides) [front, back] = [[21, neck + 20], [19, neck + 21]];
    else if (p.shield) front = [17, neck + 24];
    else if (p.umbrella) front = [15, neck + 8];
    else if (p.type === 'police' || p.type === 'boss') {
      front = [12 - swing * 0.7, neck + 22];
      back = [2 + swing * 0.7, neck + 24];
    }
    for (const [key, to] of [['hf', front], ['hb', back]]) {
      m[key] ??= [...to];
      m[key] = [follow(m[key][0], to[0], 22, dt), follow(m[key][1], to[1], 22, dt)];
    }
    const arm = (hand, x) => {
      // elbows point back when the hand is down, and away from the face when it is up
      const bend = hand[1] < shoulder && hand[0] < x - 4 ? -1 : 1;
      const len = Math.max(H * 0.125, Math.hypot(hand[0] - x, hand[1] - shoulder) * 0.53);
      const [ex, ey] = joint(x, shoulder, hand[0], hand[1], len, len, bend);
      pen.limb([x, shoulder, ex, ey, hand[0], hand[1]], body, 7);
      c.fillStyle = skin;
      pen.circle(hand[0], hand[1], 3.8);
    };
    arm(m.hb, -5);

    const kind = dress(p) === 'guard' ? 'guard' : p.rare ? p.rare : p.type === 'walker' ? p.look % SHIRTS.length : '';
    sprites.draw(`torso${p.type}${kind}`, -24, neck - 6, 48, hip - neck + 32, (k, own) => torso(k, own, p, body, neck, hip));
    if (p.type !== 'granny') {
      c.save(); // the near leg goes over the shirt hem
      c.translate(0, hip);
      c.rotate(-m.lean);
      c.translate(0, -hip + bob);
      leg(feet[0]);
      c.restore();
    }
    head(p, g, m, neck, skin, hair, T, eye, run || !!fall);

    if (p.state === 'call') pen.shape('#2c2c34', () => c.roundRect(m.hf[0] - 3, m.hf[1] - 11, 7, 16, 2), 1.6);
    if (p.state === 'aim') sprites.tomato(m.hf[0] - 3, m.hf[1] - 8, 0.85);
    if (p.state === 'whistle') pen.shape(YOLK, () => c.roundRect(m.hf[0] - 1, m.hf[1] - 5, 12, 7, 3), 2, false);
    if (p.type === 'detective' && p.state === 'walk') {
      const [x, y] = m.hb; // a folded newspaper under the arm
      c.save();
      c.translate(x, y);
      sprites.draw('paper', -15, -16, 29, 15, (k, own) => {
        own.shape('#f4f1e6', () => k.roundRect(-13, -14, 25, 11, 2), 2);
        own.line('#9a96a8', 1.4, () => { k.moveTo(-9, -10); k.lineTo(7, -10); });
      });
      c.restore();
    }
    if (p.type === 'suit' && p.state === 'walk') {
      const [x, y] = m.hf;
      c.save();
      c.translate(x, y);
      sprites.draw('case', -16, 1, 32, 23, (k, own) => {
        own.shape('#a9683c', () => k.roundRect(-13, 4, 26, 17, 3), 2.2);
        k.fillStyle = YOLK;
        k.fillRect(-2, 9, 4, 4);
      });
      c.restore();
    }
    if (pogo && p.state !== 'flee') pogoPole(neck + 14);
    arm(m.hf, 6);
    if (p.shield) shield(m.hf[0] + 5, m.hf[1]);
    if (p.umbrella) umbrella(m.hf[0], m.hf[1], H, Math.sin(u * TAU * 2) * 0.03);
    m.ages.forEach((age, i) => splat([4, -2, 6][i % 3], [neck + 12, neck - 12, neck + 22][i % 3], age));
    c.restore();
    if (p.rare && !p.posing && p.state !== 'flee') stars(p.x, -up - H - 14 + lane, T * 0.4); // worth a look
    if (fall > 0.95) stars(p.x - p.dir * H * 0.34, -26 + lane, T);
  }

  function shield(x, y) {
    c.save();
    c.translate(x, y);
    if (beach) { // a rescue board
      sprites.draw('board', -11, -44, 23, 80, (k, own) => {
        own.shape('#e8362f', () => k.ellipse(0, -4, 8.5, 37, 0, 0, 7), 2.6);
        k.fillStyle = '#fff';
        k.fillRect(-7, -14, 14, 6);
        k.fillRect(-7, 0, 14, 6);
      });
      c.restore();
      return;
    }
    sprites.draw('shield', -10, -37, 21, 68, (k, own) => {
      own.shape('#9cc3e6', () => k.roundRect(-7, -34, 15, 62, 7), 2.6);
      k.fillStyle = 'rgba(255,255,255,.55)';
      k.fillRect(-3, -26, 3.5, 44);
    });
    c.restore();
  }

  // The spring and the pedals a jumper stands on, its foot on the pavement. press: how far it is squeezed
  const POLE = 18;
  function pogoSpring(press) {
    pen.line(INK, 3, () => {
      const step = (12 - press) / 4;
      c.moveTo(POLE - 6, -12 + press);
      for (let i = 1; i < 5; i++) c.lineTo(POLE + (i % 2 ? 6 : -6), -12 + press + i * step);
    });
    c.fillStyle = INK;
    c.fillRect(POLE - 6, -2, 12, 5);
    pen.line(INK, 7, () => { c.moveTo(0, -13 + press); c.lineTo(POLE + 9, -13 + press); });
  }
  // The pole and its handle, between the two hands.
  function pogoPole(top) {
    for (const [color, width] of [[INK, 9], ['#ff5f8f', 4.5]]) pen.line(color, width, () => { c.moveTo(POLE, top); c.lineTo(POLE, 0); });
    for (const [color, width] of [[INK, 9], ['#ffd75e', 4.5]]) pen.line(color, width, () => { c.moveTo(POLE - 9, top); c.lineTo(POLE + 9, top); });
  }

  // Drawn around the rider, wheels on the road.
  function scooter(p) {
    sprites.draw('scooter', -52, -74, 104, 78, (k, own) => {
      own.shape('#ffd75e', () => k.roundRect(-46, -68, 31, 29, 4)); // the parcel box
      own.shape('#e2574c', () => k.roundRect(-46, -56, 31, 6, 1), 1.6);
      own.line(INK, 8, () => { k.moveTo(25, -48); k.lineTo(33, -14); });
      own.line('#8fa3b8', 4, () => { k.moveTo(25, -48); k.lineTo(33, -14); });
      own.line(INK, 6, () => { k.moveTo(16, -50); k.lineTo(29, -51); });
      own.shape('#2aa39a', () => {
        k.moveTo(-42, -13);
        k.quadraticCurveTo(-44, -37, -26, -38);
        k.lineTo(-6, -37);
        k.quadraticCurveTo(-4, -18, 6, -17);
        k.lineTo(20, -17);
        k.quadraticCurveTo(25, -34, 29, -36);
        k.quadraticCurveTo(36, -22, 30, -9);
        k.lineTo(-30, -9);
        k.closePath();
      });
      for (const x of [-30, 33]) {
        own.shape(INK, () => k.arc(x, -9, 11, 0, 7), 0);
        own.shape('#c9d3df', () => k.arc(x, -9, 5, 0, 7), 1.6);
      }
      k.fillStyle = '#fff3b0';
      own.circle(33, -38, 4);
    });
    if (p.state !== 'flee' || calm.matches) return;
    c.fillStyle = 'rgba(255,255,255,.7)'; // off in a hurry
    for (let i = 0; i < 3; i++) pen.circle(-52 - i * 11, -8 - i * 5, 5 + i * 2);
  }

  // A hungry dog: trots, jumps at eggs, and goes home full and happy.
  function dog(p, dt, T) {
    const m = mood(p);
    m.face = follow(m.face, p.dir, 14, dt);
    if (p.leap && p.leap !== m.leap) {
      m.leap = p.leap;
      m.jump = 0;
    }
    m.jump = (m.jump ?? 9) + dt;
    const up = m.jump < 0.42 && !calm.matches ? Math.sin((m.jump / 0.42) * Math.PI) : 0;
    const height = up * Math.min(92, Math.max(24, (m.leap?.y ?? 0) - 30));
    const run = p.state === 'flee';
    const u = (p.walked / (run ? 74 : 46)) * TAU;
    const lane = (p.look % 4) * 3.4;
    const coat = ['#c98b4e', '#e9d8b8', '#8a5a36'][p.look % 3];
    const face = Math.abs(m.face) < 0.16 ? 0.16 : m.face;
    c.save();
    c.translate(p.x, 5 + lane);
    c.fillStyle = 'rgba(43,37,64,.2)';
    pen.ellipse(0, 1, 30 * (1 - height / 220), 4.5);
    c.translate(0, -height);
    c.scale(face, 1);
    c.rotate(-up * 0.5);
    const moving = p.speed > 0 && !(p.stuck > 0) && !up;
    const leg = (x, phase, color) => {
      const s = moving ? Math.sin(u + phase) * (run ? 11 : 7) : up ? -8 : 0;
      const lift = moving ? Math.max(0, Math.cos(u + phase)) * 4 : 0;
      pen.limb([x, -19, x + s * 0.4 - 1, -10, x + s, -3 - lift], color, 5);
    };
    leg(-13, Math.PI, '#a9713f');
    leg(13, 0, '#a9713f');
    const wag = Math.sin(T * (run ? 24 : 13) + p.look) * 7;
    pen.limb([-20, -28, -28, -36, -31 + wag * 0.6, -45], coat, 5);
    sprites.draw(`dog${coat}`, -26, -38, 51, 26, (k, own) => own.shape(coat, () => k.roundRect(-23, -35, 45, 20, 10)));
    leg(-16, 0, coat);
    leg(17, Math.PI, coat);
    sprites.draw(`doghead${coat}`, 10, -56, 40, 36, (k, own) => {
      own.shape('#e0334a', () => k.roundRect(13, -38, 7, 14, 3), 2); // collar
      own.shape(coat, () => k.ellipse(26, -42, 13, 11.5, 0, 0, 7));
      own.shape('#fff3e2', () => k.ellipse(37, -38, 8, 6, 0.1, 0, 7), 2.2);
      k.fillStyle = INK;
      own.ellipse(43, -41, 3, 2.4);
    });
    if (m.jump < 0.5 || p.state === 'flee') { // a full, happy mouth
      pen.shape(WHITE, () => c.ellipse(39, -31, 6, 4.6, 0, 0, 7), 1.8);
      c.fillStyle = YOLK;
      pen.circle(40, -31, 2.4);
    } else pen.shape('#f27a8a', () => c.ellipse(36, -31 + Math.sin(T * 9) * 0.8, 3, 4.5, 0, 0, 7), 1.6);
    c.fillStyle = '#fff';
    pen.circle(28, -45, 4);
    c.fillStyle = INK;
    pen.circle(29.4, -45.4 , 2.2);
    c.translate(18, -44);
    c.rotate(0.25 + up * 0.5);
    sprites.draw('dogear', -8, -13, 16, 26, (k, own) => own.shape('#8a5a36', () => k.ellipse(0, 0, 5.5, 11, 0, 0, 7), 2.2));
    c.restore();
  }

  // Head and shoulders of somebody on the stairs, seen through a window.
  function peek(p, x, y, T) {
    const skin = skinOf(p);
    const neck = -(p.type === 'boss' ? PEOPLE.boss.h / BIG : PEOPLE[p.type].h) * 0.68;
    c.save();
    c.translate(x, y - neck + 2);
    pen.shape({ police: '#2f63b8', detective: '#c49a62', boss: '#343a78', guard: '#ffd23f' }[dress(p)] ?? '#4d567a', () => c.roundRect(-15, neck - 1, 30, 40, [11, 11, 0, 0]));
    head(p, null, mood(p), neck, skin, 0, T, null, false);
    c.restore();
  }

  function torso(c, pen, p, body, neck, hip) {
    const shape = () => {
      if (p.type === 'granny') {
        c.moveTo(-10, neck + 1);
        c.quadraticCurveTo(0, neck - 3, 10, neck + 1);
        c.quadraticCurveTo(15, hip, 18, hip + 15);
        c.quadraticCurveTo(0, hip + 20, -18, hip + 15);
        c.quadraticCurveTo(-15, hip, -10, neck + 1);
      } else c.roundRect(-13, neck, 27, hip - neck + 5, [11, 11, 5, 5]);
    };
    pen.shape(body, shape);
    c.save();
    c.beginPath();
    shape();
    c.clip();
    c.fillStyle = 'rgba(43,37,64,.14)'; // soft shadow on the far side
    c.fillRect(-20, neck - 4, 13, 70);
    if (p.rare) rareShirt(c, pen, p.rare, neck, hip);
    else if (p.type === 'walker' && p.look % 3 === 0) {
      c.fillStyle = 'rgba(255,255,255,.6)';
      for (let y = neck + 9; y < hip; y += 9) c.fillRect(-14, y, 30, 3.4);
    }
    if (p.type === 'suit') {
      c.fillStyle = '#fff';
      pen.poly(-2, neck, 13, neck, 7, neck + 17);
      c.fillStyle = '#e0334a';
      pen.poly(4, neck + 3, 9, neck + 3, 7.5, neck + 20);
    }
    if (dress(p) === 'guard') { // a yellow shirt, red shorts
      c.fillStyle = '#e8362f';
      c.fillRect(-16, hip - 7, 34, 20);
      c.fillRect(2, neck + 8, 4, 12);
      c.fillRect(-2, neck + 12, 12, 4);
    } else if (p.type === 'police') {
      c.fillStyle = '#16203f';
      c.fillRect(-14, hip - 2, 30, 5);
      c.fillStyle = YOLK;
      pen.circle(6, neck + 10, 3.6);
    }
    if (p.type === 'boss') {
      c.fillStyle = '#171b3a';
      c.fillRect(-14, hip - 2, 30, 5);
      c.fillStyle = YOLK;
      c.fillRect(-14, neck + 1, 9, 4); // gold on the shoulders
      c.fillRect(6, neck + 1, 9, 4);
      for (let y = neck + 13; y < hip - 5; y += 9) pen.circle(5, y, 2);
      for (const [x, tone] of [[-8, '#e0334a'], [-3, '#3fae68']]) {
        c.fillStyle = tone;
        c.fillRect(x, neck + 11, 4, 4);
        c.fillStyle = YOLK;
        pen.circle(x + 2, neck + 17, 2.4);
      }
    }
    if (p.type === 'courier') {
      c.fillStyle = '#fff';
      c.fillRect(-14, neck + 14, 30, 6);
    }
    if (p.type === 'jumper') { // a number on the shirt
      c.fillStyle = '#fff';
      c.fillRect(-14, neck + 11, 30, 5);
      c.fillRect(-14, neck + 20, 30, 5);
    }
    if (p.type === 'neighbor') { // a cook's apron
      c.fillStyle = '#fff';
      c.fillRect(-3, neck + 9, 18, 60);
      c.fillRect(3, neck - 2, 3, 14);
      c.fillStyle = '#e8483f';
      pen.circle(7, neck + 22, 3);
    }
    if (p.type === 'detective') { // a coat, tied and turned up
      pen.line('#7c5a32', 2, () => { c.moveTo(5, neck); c.lineTo(5, hip + 6); });
      c.fillStyle = '#7c5a32';
      c.fillRect(-14, hip - 9, 30, 5);
      pen.poly(0, neck - 2, 13, neck - 2, 12, neck + 11);
    }
    if (p.type === 'granny') {
      c.fillStyle = 'rgba(255,255,255,.45)';
      for (const [x, y] of [[-6, 12], [6, 18], [-2, 27], [9, 32], [-10, 34]]) pen.circle(x, neck + y, 2);
    }
    c.restore();
  }

  function head(p, g, m, neck, skin, hair, T, eye, shock) {
    const y = neck - 14;
    const tone = p.type === 'granny' ? '#eceaf2' : HAIR[(p.look >> 2) % HAIR.length];
    if (p.type === 'walker' && !p.rare && p.look % 2) {
      // ponytail that swings behind the steps
      c.save();
      c.translate(-13, y - 4);
      c.rotate(0.5 + hair * 0.06 + Math.sin(T * 7 + p.look) * 0.1);
      sprites.draw(`tail${tone}`, -16, -8, 22, 26, (k, own) => own.shape(tone, () => k.ellipse(-5, 5, 5, 11, 0.5, 0, 7), 2.2));
      c.restore();
    }
    sprites.draw(`head${dress(p)}${p.look % 16}`, -24, y - 34, 52, 62, (k, own) => face(k, own, p, y, skin, tone));
    expression(p, y, T, eye, shock);
  }
  // The part of a head that never changes.
  function face(c, pen, p, y, skin, tone) {
    pen.shape(skin, () => c.ellipse(0, y, 16, 16.5, 0, 0, 7));
    c.fillStyle = 'rgba(240,96,90,.28)';
    pen.circle(9, y + 6, 3.6);
    if (p.rare) rareHead(c, pen, p.rare, y);
    else if (dress(p) === 'guard') { // a red cap
      pen.shape('#e8362f', () => { c.arc(-1, y - 5, 16.5, Math.PI * 0.97, Math.PI * 1.97); c.closePath(); });
      pen.shape('#c42a26', () => c.roundRect(6, y - 9, 19, 4.5, 2), 2);
      c.fillStyle = '#fff';
      c.fillRect(1, y - 18, 3.4, 9);
      c.fillRect(-1.8, y - 15.2, 9, 3.4);
    } else if (p.type === 'police') {
      pen.shape('#1f3363', () => c.roundRect(-17, y - 21, 33, 13, [11, 11, 3, 3]));
      pen.shape(INK, () => c.roundRect(5, y - 10, 19, 4, 2), 0);
      c.fillStyle = YOLK;
      pen.circle(3, y - 14, 3);
    } else if (p.type === 'boss') {
      pen.shape('#262b5c', () => { c.moveTo(-17, y - 8); c.lineTo(-20, y - 21); c.quadraticCurveTo(0, y - 31, 20, y - 22); c.lineTo(16, y - 8); c.closePath(); });
      c.fillStyle = YOLK;
      c.fillRect(-17, y - 12, 33, 4);
      pen.circle(4, y - 18, 3.6);
      pen.shape(INK, () => c.roundRect(5, y - 10, 19, 4, 2), 0);
    } else if (p.type === 'courier') {
      pen.shape('#2aa39a', () => { c.arc(-1, y - 4, 17.5, Math.PI * 0.92, Math.PI * 1.95); c.closePath(); });
      c.fillStyle = '#fff';
      c.fillRect(-8, y - 20, 4, 12);
    } else if (p.type === 'jumper') { // a helmet with a strap
      pen.shape('#ff5f8f', () => { c.arc(-1, y - 4, 18, Math.PI * 0.95, Math.PI * 1.97); c.closePath(); });
      c.fillStyle = '#fff';
      for (const x of [-10, -2, 6]) c.fillRect(x, y - 19, 3.4, 11);
      pen.line(INK, 2, () => { c.moveTo(-9, y - 3); c.lineTo(-3, y + 14); });
    } else if (p.type === 'detective') {
      pen.shape('#6b4d2c', () => c.roundRect(-13, y - 25, 25, 17, [9, 9, 2, 2]));
      c.fillStyle = INK;
      c.fillRect(-12, y - 14, 24, 4);
      pen.shape('#6b4d2c', () => c.ellipse(1, y - 9, 23, 4, 0, 0, 7), 2.2);
    } else if (p.type === 'neighbor') { // a head scarf with a knot
      pen.shape('#3fae68', () => { c.arc(-1, y - 3, 17, Math.PI * 0.86, Math.PI * 1.88); c.quadraticCurveTo(2, y - 9, -16, y + 4); }, 2.2);
      pen.shape('#3fae68', () => c.ellipse(-16, y + 1, 5, 3.4, 0.6, 0, 7), 2);
      c.fillStyle = '#fff';
      for (const [dx, dy] of [[-9, -11], [-1, -16], [6, -14]]) pen.circle(dx, y + dy, 1.7);
    } else {
      pen.shape(tone, () => {
        c.arc(-1, y - 3, 16.6, Math.PI * 0.86, Math.PI * 1.84);
        c.quadraticCurveTo(2, y - 8, -16, y + 4);
      }, 2.2);
      if (p.type === 'granny') pen.shape(tone, () => c.arc(-11, y - 16, 7.5, 0, 7), 2.2);
    }
  }
  function rareShirt(c, pen, who, neck, hip) {
    c.fillStyle = '#fff';
    if (who === 'clown') {
      for (const [x, y, tone] of [[-6, 8, '#e0334a'], [6, 13, '#2f93bd'], [-3, 21, '#3fae68'], [8, 27, '#e0334a']]) { c.fillStyle = tone; pen.circle(x, neck + y, 3.4); }
    } else if (who === 'robot') { // a panel with lights
      pen.shape('#dfe7ee', () => c.roundRect(-5, neck + 9, 16, 14, 2), 1.8, false);
      for (const [x, tone] of [[-1, '#e0334a'], [4, YOLK], [8.5, '#3fae68']]) { c.fillStyle = tone; pen.circle(x, neck + 14, 1.9); }
    } else if (who === 'wizard') {
      c.fillStyle = YOLK;
      for (const [x, y] of [[-6, 12], [7, 17], [0, 26]]) pen.poly(x, neck + y - 4, x + 3, neck + y, x, neck + y + 4, x - 3, neck + y);
    } else if (who === 'king') { // fur with black spots
      c.fillRect(1, neck - 3, 9, 60);
      c.fillStyle = INK;
      for (const y of [8, 17, 26]) pen.circle(5.5, neck + y, 1.4);
    } else if (who === 'diver') {
      c.fillStyle = '#ff8a3c';
      c.fillRect(-14, neck + 8, 30, 4);
      c.fillRect(3, neck, 3.5, 50);
    } else if (who === 'pirate') {
      c.fillStyle = '#e0334a';
      for (let y = neck + 5; y < hip; y += 8) c.fillRect(-14, y, 30, 4);
      c.fillStyle = INK;
      c.fillRect(-14, hip - 3, 30, 5);
    } else if (who === 'alien') {
      c.fillStyle = '#7fd1cf';
      pen.circle(5, neck + 13, 5);
      c.fillStyle = '#e0479e';
      pen.circle(5, neck + 13, 2.2);
    } else {
      c.fillStyle = 'rgba(255,255,255,.75)';
      pen.poly(-4, neck, 3, neck, -5, hip + 4, -12, hip + 4);
    }
  }
  function rareHead(c, pen, who, y) {
    if (who === 'clown') {
      for (const [x, dy] of [[-15, -5], [-12, -15], [12, -14]]) pen.shape('#ff6a2b', () => c.arc(x, y + dy, 8, 0, 7), 2.2);
      pen.shape('#2f93bd', () => c.roundRect(-6, y - 27, 13, 12, 2), 2.2);
      pen.shape('#2f93bd', () => c.ellipse(0.5, y - 15, 11, 2.8, 0, 0, 7), 2);
      pen.shape('#e0334a', () => c.arc(14, y + 3, 4.6, 0, 7), 2);
    } else if (who === 'robot') {
      pen.line(INK, 3, () => { c.moveTo(0, y - 16); c.lineTo(0, y - 24); });
      pen.shape('#e0334a', () => c.arc(0, y - 25, 3.6, 0, 7), 2);
      pen.shape('#c3d0dd', () => c.roundRect(-16, y - 17, 33, 33, 6), 2.6);
      pen.shape('#8fa3b8', () => c.roundRect(-20, y - 5, 6, 11, 2), 2);
    } else if (who === 'wizard') {
      pen.shape('#f4f1fa', () => { c.moveTo(-9, y + 6); c.quadraticCurveTo(8, y + 12, 15, y + 5); c.quadraticCurveTo(14, y + 21, 5, y + 24); c.quadraticCurveTo(-7, y + 19, -9, y + 6); }, 2);
      pen.shape('#5b3fa0', () => { c.moveTo(-15, y - 9); c.quadraticCurveTo(-4, y - 22, -9, y - 27); c.quadraticCurveTo(6, y - 27, 15, y - 9); c.closePath(); });
      pen.shape('#5b3fa0', () => c.ellipse(0, y - 9, 21, 4, 0, 0, 7), 2.2);
      c.fillStyle = YOLK;
      pen.circle(1, y - 17, 2.6);
    } else if (who === 'king') {
      pen.shape('#7a4a22', () => { c.moveTo(-14, y + 4); c.quadraticCurveTo(4, y + 13, 15, y + 5); c.quadraticCurveTo(12, y + 19, 2, y + 18); c.quadraticCurveTo(-12, y + 17, -14, y + 4); }, 2);
      pen.shape(YOLK, () => { c.moveTo(-15, y - 8); c.lineTo(-17, y - 24); c.lineTo(-8, y - 17); c.lineTo(0, y - 27); c.lineTo(8, y - 17); c.lineTo(17, y - 24); c.lineTo(15, y - 8); c.closePath(); });
      for (const [x, tone] of [[-7, '#e0334a'], [1, '#2f93bd'], [9, '#3fae68']]) { c.fillStyle = tone; pen.circle(x, y - 12, 2); }
    } else if (who === 'diver') {
      pen.shape('#2a3350', () => { c.arc(-1, y - 2, 17, Math.PI * 0.8, Math.PI * 1.9); c.quadraticCurveTo(2, y - 9, -14, y + 9); });
      pen.line(INK, 6, () => { c.moveTo(-14, y + 9); c.lineTo(-17, y - 25); });
      pen.line('#ff8a3c', 3, () => { c.moveTo(-14, y + 9); c.lineTo(-17, y - 25); });
      pen.shape('#bfe9f7', () => c.roundRect(-5, y - 9, 23, 16, 6), 2.6, false);
    } else if (who === 'pirate') {
      pen.shape('#2b2540', () => { c.moveTo(-22, y - 7); c.quadraticCurveTo(-14, y - 28, 0, y - 25); c.quadraticCurveTo(14, y - 28, 22, y - 7); c.quadraticCurveTo(0, y - 14, -22, y - 7); });
      c.fillStyle = '#fff';
      pen.circle(1, y - 18, 3.6);
      c.fillRect(-1, y - 16, 4, 4);
    } else if (who === 'alien') {
      for (const [a, b] of [[-7, -13], [7, 14]]) {
        pen.line(INK, 3, () => { c.moveTo(a, y - 14); c.quadraticCurveTo(a, y - 23, b, y - 26); });
        pen.shape('#e0479e', () => c.arc(b, y - 27, 3.8, 0, 7), 2);
      }
    } else {
      pen.shape('#e8a317', () => { c.arc(-1, y - 3, 16.6, Math.PI * 0.86, Math.PI * 1.84); c.quadraticCurveTo(2, y - 8, -16, y + 4); }, 2.2);
      c.fillStyle = 'rgba(255,255,255,.7)';
      pen.ellipse(-6, y - 12, 5, 2.4);
    }
  }
  // Eyes and mouth. The eyes follow an egg in the air.
  function expression(p, y, T, eye, shock) {
    let lookX = 1.6;
    let lookY = 0.3;
    let worried = false;
    if (eye && p.state !== 'flee') {
      const dx = (eye.x - p.x) * p.dir;
      const dy = eye.y - 80;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 420) {
        lookX = (dx / d) * 2;
        lookY = -(dy / d) * 2;
        worried = d < 210;
      }
    }
    const blink = (T + p.look * 0.37) % 3.4 < 0.11;
    const mad = p.state === 'angry' || p.state === 'aim' || p.type === 'police' || p.type === 'boss';
    eyes(6, y - 1, lookX, lookY, blink, mad, worried);
    c.fillStyle = INK;
    if (shock || worried) pen.ellipse(8, y + 9, 3, shock ? 4.2 : 2.6);
    else {
      pen.line(INK, 2, () => {
        if (mad) {
          c.moveTo(4, y + 10);
          c.lineTo(12, y + 8.5);
        } else c.arc(7.5, y + 5.5, 4.2, 0.3, 2.4);
      });
    }
    if (p.rare === 'pirate') { // the patch, over the eye
      pen.line(INK, 2, () => { c.moveTo(-14, y - 6); c.lineTo(17, y + 1); });
      pen.circle(11, y - 1, 5.4);
    }
    if (p.type === 'boss' || p.type === 'detective') { // moustache
      c.fillStyle = p.type === 'boss' ? '#e6e3ee' : '#4a3018';
      pen.ellipse(4, y + 6, 5.5, 2.8);
      pen.ellipse(12, y + 6, 5, 2.8);
    }
  }

  function eyes(x, y, lookX, lookY, blink, mad, wide) {
    const r = wide ? 5 : 4.3;
    if (blink) {
      pen.line(INK, 2, () => {
        c.moveTo(x - 7, y);
        c.lineTo(x - 2, y);
        c.moveTo(x + 3, y);
        c.lineTo(x + 8, y);
      });
    } else {
      c.fillStyle = '#fff';
      pen.circle(x - 4, y, r);
      pen.circle(x + 5, y, r);
      c.fillStyle = INK;
      pen.circle(x - 4 + lookX, y + lookY, 2.2);
      pen.circle(x + 5 + lookX, y + lookY, 2.2);
      c.fillStyle = '#fff';
      pen.circle(x - 3.4 + lookX, y - 0.7 + lookY, 0.7);
      pen.circle(x + 5.6 + lookX, y - 0.7 + lookY, 0.7);
    }
    if (mad) {
      pen.line(INK, 2.6, () => {
        c.moveTo(x - 9, y - 8);
        c.lineTo(x - 1, y - 4.8);
        c.moveTo(x + 10, y - 8);
        c.lineTo(x + 3, y - 4.8);
      });
    }
  }

  function umbrella(x, y, H, turn) {
    const top = -H - 25;
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.translate(-x, -y);
    pen.line(INK, 3, () => {
      c.moveTo(x, y + 4);
      c.lineTo(x, top);
    });
    c.translate(x, 0);
    sprites.draw(`umbrella${H}`, -54, top - 22, 108, 54, (k, own) => canopy(k, own, 0, top, -H));
    c.restore();
  }
  function canopy(c, pen, x, top, edge) {
    pen.shape('#f0603a', () => {
      c.moveTo(x - 48, edge);
      c.quadraticCurveTo(x - 12, top - 36, x + 24, edge);
      for (const k of [12, 0, -12, -24, -36, -48].map((d) => x + d)) c.quadraticCurveTo(k + 6, edge - 6, k, edge);
    });
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.beginPath();
    c.moveTo(x - 24, edge - 4);
    c.quadraticCurveTo(x - 14, top - 14, x - 10, top - 16);
    c.quadraticCurveTo(x - 6, top - 8, x - 4, edge - 4);
    c.fill();
  }

  // An egg on somebody: pops out, then slowly runs down.
  function splat(x, y, age) {
    const pop = calm.matches ? 1 : age < 0.3 ? 0.6 + easeOut(age / 0.3) * 0.5 - clamp((age - 0.12) / 0.18) * 0.1 : 1;
    const drip = easeOut(age / 2.4) * 15;
    c.save();
    c.translate(x, y);
    c.scale(pop, pop);
    c.fillStyle = WHITE;
    pen.circle(0, 0, 9);
    pen.circle(-8, 4, 5);
    pen.circle(7, 6, 4.4);
    pen.circle(5, -7, 4);
    for (const [dx, width, k] of [[-5, 5, 0.75], [4, 5.5, 1]]) {
      c.beginPath();
      c.roundRect(dx - width / 2, 0, width, 7 + drip * k, width / 2);
      c.fill();
    }
    c.fillStyle = YOLK;
    pen.circle(0, drip * 0.25, 4.8);
    c.fillStyle = 'rgba(255,255,255,.75)';
    pen.circle(-1.6, drip * 0.25 - 1.8, 1.3);
    c.restore();
  }

  function stars(x, y, T) {
    for (let i = 0; i < 3; i++) {
      const a = T * (calm.matches ? 0 : 5) + (i * TAU) / 3;
      const sx = x + Math.cos(a) * 19;
      const sy = y - 13 + Math.sin(a) * 6;
      c.save();
      c.translate(sx, sy);
      sprites.draw('star', -8, -8, 16, 16, (own, ownPen) => ownPen.shape(YOLK, () => {
        for (let k = 0; k < 10; k++) {
          const r = k % 2 ? 2.4 : 5.6;
          const t = (k * Math.PI) / 5 - Math.PI / 2;
          own.lineTo(Math.cos(t) * r, Math.sin(t) * r);
        }
        own.closePath();
      }, 1.4));
      c.restore();
    }
  }

  // ---------- our hero ----------
  const RELEASE = 0.13; // seconds of the forward swing
  function onThrow() {
    hero.thrown = 0;
    if (!calm.matches) hero.recoil.v = 3.4;
  }

  // Draws on the balcony at height y (up is negative), and returns where the hand is.
  function thrower(g, aim, dt, T, y, eye) {
    const kind = g.climb > 0 ? g.move.kind : '';
    const p = kind ? 1 - g.climb / g.move.time : 1;
    if ((kind === 'rope' || kind === 'ladder') && !calm.matches) return climber(g, kind, p, y, T);
    if (kind === 'heli' && p > HELI.grab && p < HELI.drop) return; // hanging under the helicopter
    const inside = kind && kind !== 'heli' ? (p < 0.35 ? easeInOut(p / 0.35) : p > 0.65 ? easeInOut((1 - p) / 0.35) : 1) : 0;
    if (inside >= 0.98) return;
    hero.thrown += dt;
    hero.power = follow(hero.power, aim ? 0.35 + aim.power * 0.65 : 0, 20, dt);
    hero.duck = follow(hero.duck, g.reload > 0 ? 1 : 0, g.reload > 0 ? 12 : 16, dt);
    hero.pop = follow(hero.pop, g.eggsLeft > 0 && hero.thrown > 0.16 && !(g.stun > 0) ? 1 : 0, 26, dt);
    const recoil = hero.recoil.step(dt);
    const lean = hero.sway.step(dt, -hero.power * 0.24) + recoil * 0.5;
    const breath = Math.sin(T * 2.4) * 1.1;

    c.save();
    c.translate(212 - inside * 70, y + 46);
    c.globalAlpha = 1 - clamp((inside - 0.6) / 0.38);
    c.translate(0, hero.duck * 24 + (inside ? -Math.abs(Math.sin(p * 30)) * 5 : 0));
    c.rotate(lean);
    c.translate(0, -46);
    // far arm rests on the rail
    pen.limb([-12, -2, -18, 14, 4, 22 - hero.duck * 18], '#e3a97b', 9);
    c.save();
    c.translate(0, -breath);
    sprites.draw('myshirt', -23, -17, 47, 72, (k, own) => {
      const shirt = () => k.roundRect(-20, -14, 41, 66, [16, 16, 8, 8]);
      own.shape('#fbfbf7', shirt);
      k.beginPath();
      shirt();
      k.clip();
      k.fillStyle = 'rgba(43,37,64,.1)';
      k.fillRect(-22, -20, 15, 80);
      k.fillStyle = '#f1b98d';
      own.ellipse(6, -14, 11, 9);
    });
    c.restore();

    // head
    c.save();
    c.translate(0, -16 - breath);
    c.rotate(-lean * 0.55);
    sprites.draw('myhead', -26, -49, 52, 55, (k, own) => {
      own.shape('#f1b98d', () => k.ellipse(1, -19, 22, 22.5, 0, 0, 7));
      k.fillStyle = 'rgba(240,96,90,.3)';
      own.circle(13, -11, 4.5);
      own.shape('#3b2314', () => {
        k.arc(0, -23, 23, Math.PI * 0.9, Math.PI * 1.86);
        k.quadraticCurveTo(6, -32, -22, -14);
      }, 2.4);
    });
    const aimX = aim ? Math.cos(aim.angle) * 2 : eye ? 2 : 1.6;
    const aimY = aim ? -Math.sin(aim.angle) * 2 : eye ? clamp((-y - eye.y) / 160, -1.8, 2) : 0.6;
    eyes(8, -22, aimX, aimY, !aim && (T + 1) % 3.9 < 0.11, !!aim, false);
    c.save();
    c.translate(12, -10);
    c.rotate(hero.thrown < 0.35 ? -0.16 : 0.04);
    c.fillStyle = '#3b2314';
    pen.ellipse(-4, 0, 7, 3.6);
    pen.ellipse(6, 0, 7, 3.6);
    c.restore();
    if (g.stun > 0) soot(T);
    if (hero.thrown < 0.4 || g.stun > 0) {
      c.fillStyle = INK;
      pen.ellipse(11, -4, 4, 3.4);
    }
    c.restore();

    // throwing arm: pulled back while aiming, whips over the top on release
    const rest = 0.4;
    const back = aim ? Math.PI + aim.angle * 0.8 + 0.25 : rest;
    if (hero.thrown < RELEASE) hero.arm = lerp(hero.from ?? 2.6, -0.35, easeOut(hero.thrown / RELEASE));
    else if (hero.thrown < 0.3) hero.arm = follow(hero.arm, -0.2, 20, dt);
    else hero.arm = follow(hero.arm, back, 16, dt);
    if (hero.thrown >= RELEASE) hero.from = clamp(hero.arm, 1.6, 3.2);
    const reach = lerp(29, 25 + hero.power * 11, aim ? 1 : 0);
    const hx = 8 + Math.cos(hero.arm) * reach;
    const hy = -3 - Math.sin(hero.arm) * reach;
    const [ex, ey] = joint(8, -3, hx, hy, 19, 19, 1);
    pen.limb([8, -3, ex, ey, hx, hy], '#f1b98d', 10);
    const held = g.armed ? { tomato: '#e8483f', balloon: '#5bb5e0', sticky: '#8fd16a' }[g.special] : g.ice?.ready ? 'ice' : null; // what the next throw is
    grip(hx, hy, Math.atan2(hy - ey, hx - ex), hero.pop, held);
    c.restore();
  }

  // Just breathed on by the dragon: soot on the face, and smoke from the hair.
  function soot(T) {
    sprites.draw('soot', -24, -46, 48, 48, (k, own) => {
      k.fillStyle = 'rgba(43,37,64,.62)';
      own.ellipse(-8, -13, 8, 5.5);
      own.ellipse(10, -29, 7, 4.5);
      own.ellipse(13, -9, 6, 4.5);
    });
    c.fillStyle = 'rgba(90,86,104,.75)';
    for (let i = 0; i < 4; i++) {
      const k = calm.matches ? 0.2 + i * 0.2 : (T * 0.9 + i / 4) % 1;
      pen.circle(-12 + i * 8 + Math.sin(k * 6 + i) * 5, -50 - k * 38, 7 * Math.sin(Math.PI * Math.min(1, k + 0.12)) + 1);
    }
  }

  // A real hand at the end of the forearm (angle: the forearm's direction): palm, thumb
  // and four fingers. hold 1: they close around the egg; 0: open, the egg just left.
  const HAND = '#f1b98d';
  function grip(x, y, angle, hold, held) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const k = clamp(hold);
    pen.limb([1, -5, 7, -10 + k, 13 + k * 3, -11 + k * 2], HAND, 4); // thumb, behind the egg
    sprites.draw('palm', -7, -10, 22, 20, (k, own) => own.shape(HAND, () => k.ellipse(4, 0, 8, 7, 0, 0, 7), 2.3));
    if (k > 0.05) {
      c.save();
      c.translate(19, 0);
      c.rotate(-angle);
      if (held === 'ice') {
        pen.shape('#9fd8f2', () => c.ellipse(0, 0, 8.5 * k, 10.5 * k, 0, 0, 7), 2.3);
        c.fillStyle = 'rgba(255,255,255,.8)';
        pen.ellipse(-2.5 * k, -4 * k, 2.2 * k, 3.5 * k);
      } else if (held) pen.shape(held, () => c.arc(0, 0, 10.5 * k, 0, 7), 2.3);
      else sprites.egg(0, 0, Math.PI / 2, 1, k);
      c.restore();
    }
    // fingers: knuckle, middle joint, tip. Closed they wrap over the egg's near side.
    [[-5.6, 8.4], [-1.9, 9.6], [1.8, 9.2], [5.3, 7.4]].forEach(([dy, len]) => {
      const open = [10, dy * 1.15, 10 + len * 0.55, dy * 1.35, 10 + len, dy * 1.5];
      const shut = [10, dy, 13.5, dy * 0.9 + 1, 15.5, dy * 0.7 + 2];
      pen.limb(open.map((v, i) => v + (shut[i] - v) * k), HAND, 3);
    });
    c.fillStyle = 'rgba(255,255,255,.45)'; // nails catch the light
    if (k > 0.5) for (const dy of [-5.6, -1.9, 1.8]) pen.ellipse(15.6, dy * 0.7 + 1.2, 1.2, 0.8);
    c.restore();
  }

  // Hanging from the helicopter's ladder by both hands at (x, y), legs swinging.
  function hanging(x, y, T) {
    const kick = calm.matches ? 0 : Math.sin(T * 9);
    c.save();
    c.translate(x, y + 62);
    c.rotate(calm.matches ? 0 : Math.sin(T * 5 + 1) * 0.08);
    pen.limb([-5, 40, -9 + kick * 6, 56, -6 + kick * 10, 72], '#4a78ad', 10);
    pen.limb([5, 40, 10 - kick * 6, 56, 8 - kick * 10, 72], '#4a78ad', 10);
    pen.limb([-12, -10, -12, -38, -6, -62], '#f1b98d', 9);
    pen.shape('#fbfbf7', () => c.roundRect(-19, -14, 38, 60, [16, 16, 8, 8]));
    pen.shape('#f1b98d', () => c.ellipse(0, -30, 22, 22.5, 0, 0, 7));
    pen.shape('#3b2314', () => {
      c.arc(-1, -34, 23, Math.PI * 0.9, Math.PI * 1.86);
      c.quadraticCurveTo(5, -43, -23, -25);
    }, 2.4);
    eyes(8, -33, 1.4, -1.8, false, false, true);
    c.fillStyle = '#3b2314';
    pen.ellipse(8, -21, 7, 3.6);
    pen.ellipse(17, -21, 5, 3.4);
    c.fillStyle = INK;
    pen.ellipse(12, -14, 4.5, 4); // a shout of joy
    pen.limb([12, -10, 12, -38, 6, -62], '#f1b98d', 10);
    c.restore();
  }

  // The street was just seen from the other side: everybody keeps their look on screen.
  function mirror() {
    for (const m of moods.values()) m.face = -m.face;
  }

  // Over the rail: down a rope or up a ladder, outside the building.
  function climber(g, kind, p, y, T) {
    const from = -WORLD.handY[g.move.from];
    const top = Math.min(from, y);
    const bottom = Math.max(from, y) + 46;
    const x = 222;
    if (kind === 'rope') {
      const sway = Math.sin(T * 6) * 5 * (1 - p);
      pen.line(INK, 7, () => {
        c.moveTo(x + 10, top + 8);
        c.quadraticCurveTo(x + 10 + sway, (top + bottom) / 2, x + 10 - sway, bottom - 12);
      });
      pen.line('#e3c08a', 3.4, () => {
        c.moveTo(x + 10, top + 8);
        c.quadraticCurveTo(x + 10 + sway, (top + bottom) / 2, x + 10 - sway, bottom - 12);
      });
    } else {
      for (const [color, width] of [[INK, 8], ['#c48d52', 3.6]]) {
        pen.line(color, width, () => {
          for (const side of [-8, 20]) {
            c.moveTo(x + side, top - 6);
            c.lineTo(x + side, bottom);
          }
          for (let r = bottom - 14; r > top; r -= 20) {
            c.moveTo(x - 8, r);
            c.lineTo(x + 20, r);
          }
        });
      }
    }
    const step = Math.sin(p * (kind === 'rope' ? 16 : 26));
    c.save();
    c.translate(x - 6, lerp(from, y, easeInOut(p)));
    c.rotate(kind === 'rope' ? 0.07 * step : 0.04 * step);
    pen.limb([-4, 42, 8, 54 + step * 7, 12, 68 + step * 7], '#4a78ad', 10);
    pen.limb([4, 42, 14, 54 - step * 7, 16, 68 - step * 7], '#4a78ad', 10);
    pen.limb([-8, -4, 4, -16, 14, -34 - step * 8], '#e3a97b', 9);
    pen.shape('#fbfbf7', () => c.roundRect(-19, -14, 38, 60, [16, 16, 8, 8]));
    pen.shape('#f1b98d', () => c.ellipse(0, -35, 22, 22.5, 0, 0, 7));
    pen.shape('#3b2314', () => {
      c.arc(-1, -39, 23, Math.PI * 0.9, Math.PI * 1.86);
      c.quadraticCurveTo(5, -48, -23, -30);
    }, 2.4);
    eyes(8, -38, 1.6, kind === 'rope' ? 1.8 : -1.6, false, false, true);
    c.fillStyle = '#3b2314';
    pen.ellipse(8, -26, 7, 3.6);
    pen.ellipse(17, -26, 5, 3.4);
    pen.limb([8, -2, 18, -14, 16, -28 + step * 8], '#f1b98d', 10);
    c.restore();
  }

  return { reset, person, peek, onHit, onThrow, thrower, hanging, mirror, umbrella, shield, forget: (id) => moods.delete(id) };
}
