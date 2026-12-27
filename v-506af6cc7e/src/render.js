// Puts a frame together: camera, places, people, eggs and effects.
// Draws the game state on a canvas. Never changes the game.
import { WORLD, RULES, PEOPLE, BOSS, WAVE, GUARD } from './config.js';
import { callTime } from './cards.js';
import { hand, viewWidth, throwSpeed, isThreat, windOf } from './engine.js';
import { INK, YOLK, WHITE, clamp, easeOut, spring, createPen, createSprites } from './pen.js';
import { createScenery } from './scenery.js';
import { createCast } from './cast.js';
import { createFlyers } from './flyers.js';
import { createWeather } from './weather.js';
import { airY } from './air.js';
import { createPigeons } from './pigeons.js';
import { createHeli } from './heli.js';
import { T as words } from './strings.js'; // T is the drawing clock here

const HEAD = 84; // room above the hand for the thrower's head
const GROUND = 74; // world units of pavement and road below y=0
// Upright phones: a closer picture that slides, and a street that stands higher, above the thumb.
const NEAR = { share: 0.74, rest: 110, aim: 165, ground: 0.17 }; // share of the street seen at once; how far it slides, in world units; share of the height below the street

// flip(): draw the building on the right. The game's own coordinates never change.
export function createRenderer(canvas, flip = () => false) {
  const c = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pen = createPen(c);
  const sprites = createSprites(c);
  const scenery = createScenery(c, pen, sprites);
  const cast = createCast(c, pen, calm, sprites);
  const flyers = createFlyers(c, pen, calm, sprites);
  const weather = createWeather(c, pen);
  const pigeons = createPigeons(c, pen, calm);
  const heli = createHeli(c, pen, calm);
  let across = false; // seen from the building across the street: the picture turns around
  const mirrored = () => flip() !== across;
  const camera = spring(38, 12.3); // critically damped: glides, never overshoots
  const lift = spring(38, 12.3);
  const room = spring(38, 12.3); // room above the hand: the camera pulls back to show the helicopter
  const look = spring(10, 6.3); // the eye follows a far egg a little: far layers lag behind
  let punch = 0; // a short push of the camera into a hit
  let punchAt = { x: 0, y: 0 };
  let w = 0;
  let h = 0;
  let dpr = 1;
  let view = WORLD.viewW[0];
  let s = 1; // screen pixels per world unit
  const pan = spring(38, 12.3); // how far the closer picture slid along the street
  let seen = WORLD.viewW[0]; // world units across the screen
  let ground = GROUND * s; // pixels below the pavement line
  let held = { x: 0, t: 0 }; // stays a moment where a far egg landed
  let T = 0; // drawing clock, stops while paused
  let fx = []; // drops, shells, texts, rings, lost umbrellas
  let puddles = [];
  const SPLAT = { egg: [YOLK, WHITE], tomato: ['#e8483f', '#ff8a6e'], balloon: ['#5bb5e0', '#d9f2fb'], sticky: ['#8fd16a', '#d8f5b8'], ice: ['#9fd8f2', '#f2fbff'], fire: ['#ff7a2e', '#ffd75e'] };
  let shake = 0;

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Screen pixels to street coordinates.
  function toWorld(px, py) {
    return { x: (mirrored() ? w - px : px) / s + pan.x, y: (h - ground - py) / s };
  }

  const toScreen = (x, y) => ({ x: mirrored() ? w - (x - pan.x) * s : (x - pan.x) * s, y: h - ground - y * s });

  function reset() {
    fx = [];
    puddles = [];
    shake = 0;
    punch = 0;
    Object.assign(look, { x: 0, v: 0 });
    Object.assign(camera, { x: WORLD.viewW[0], v: 0 });
    Object.assign(lift, { x: WORLD.handY[0], v: 0 });
    Object.assign(room, { x: HEAD, v: 0 });
    Object.assign(pan, { x: NEAR.rest, v: 0 });
    held = { x: 0, t: 0 };
    cast.reset();
    flyers.reset();
    pigeons.reset();
    across = false;
  }
  reset();

  // Visual effects for engine events.
  function onEvent(e, g) {
    if (e.type === 'cross') {
      across = e.across;
      for (const p of puddles) p.x = WORLD.across - p.x;
      fx = fx.filter((f) => f.kind === 'text');
      cast.mirror();
      pigeons.reset();
    }
    if (e.type === 'wave') puddles = []; // the sea cleans up
    if (e.type === 'snatch') {
      ring(e.x, e.y);
      text(e.x, e.y + 34, words.snatch, '#fff', 25);
    }
    if (e.type === 'unguarded') text(e.x, 170, words.unguarded, '#7ee0a1', 27);
    if (['miss', 'hit', 'awning', 'splash', 'pop'].includes(e.type) && e.x != null) pigeons.scare(e.x);
    if (e.type === 'escape') text(330, hand(g).y + 60, `-${e.cost}`, '#ff8a8a', 32);
    if (e.type === 'throw') cast.onThrow();
    if (e.type === 'miss') {
      puddles.push({ x: e.x, age: 0, kind: e.kind ?? 'egg' });
      burst(e.x, 6, 6, 0.7, e.kind);
      if (puddles.length > 14) puddles.shift();
    }
    if (e.type === 'awning') {
      scenery.dent(g.world, e.x, e.splat ? 260 : 420);
      if (e.splat) burst(e.x, e.y, 7, 1, e.kind);
      else ring(e.x, e.y);
    }
    if (e.type === 'hit') {
      const p = g?.people.find((q) => q.id === e.id);
      if (p) cast.onHit(p, e.from);
      burst(e.x, e.y, 13, 1, e.kind);
      ring(e.x, e.y);
      text(e.x, e.y + 44, `+${e.points}`, YOLK, e.trick ? 40 : 30); // bonuses are already inside
      if (e.trick) text(e.x, e.y + 92, words.trickHit, '#ff9ad5', 27);
      else if (e.stopped) text(e.x, e.y + 88, `+${RULES.callStopBonus} ☎`, '#7ee0a1', 27);
      if (!calm.matches) {
        shake = e.last ? 9 : 4.5;
        punch = e.last ? 0.05 : 0.03;
        punchAt = { x: e.x, y: e.y };
      }
    }
    flyers.onEvent(e);
    if (e.type === 'pop') {
      burst(e.x, e.y, 9);
      ring(e.x, e.y);
      text(e.x, Math.min(e.y, hand(g).y - 15) + 30, `+${e.points}`, YOLK, 32);
      if (!calm.matches) shake = e.kind === 'bird' || e.kind === 'gull' ? 3 : 8;
    }
    if (e.type === 'soaked') {
      burst(e.x, e.y, 20, 1.2, 'tomato');
      ring(e.x, e.y);
      if (!calm.matches) shake = Math.max(shake, 9);
    }
    if (e.type === 'burned') {
      burst(e.x, e.y, 24, 1.3, 'fire');
      ring(e.x, e.y);
      if (!calm.matches) shake = Math.max(shake, 11);
    }
    if (e.type === 'parcel') text(WORLD.handX + 90, hand(g).y + 20, words.parcel, '#7ee0a1', 32);
    if (e.type === 'beaten') celebrate();
    if (e.type === 'freeze') {
      burst(e.x, e.y, 18, 1.3, 'ice');
      ring(e.x, e.y);
      text(e.x, e.y + 70, '❄', '#d9f2fb', 46);
      if (!calm.matches) shake = Math.max(shake, 7);
    }
    if (e.type === 'splash') {
      burst(e.x, e.y + 20, 22, 1.5, 'balloon');
      fx.push({ kind: 'wave', x: e.x, y: Math.max(8, e.y), vx: 0, vy: 0, t: 0, life: 0.45 });
      if (!calm.matches) shake = Math.max(shake, 6);
    }
    if (e.type === 'gift') text(WORLD.handX + 90, hand(g).y + 20, words.freeShout, '#7ee0a1', 34);
    if (e.type === 'block') {
      burst(e.x, e.y, 5);
      fx.push({ kind: e.shield ? 'shield' : 'umbrella', x: e.x, y: e.y, vx: 130, vy: 300, spin: 6, rot: 0, t: 0, life: 1.2 });
    }
  }
  function burst(x, y, n = 13, power = 1, kind = 'egg') {
    const [main, light] = SPLAT[kind] ?? SPLAT.egg;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (80 + Math.random() * 230) * power;
      fx.push({
        kind: kind === 'egg' && i % 4 === 0 ? 'shell' : 'drop', color: kind === 'egg' && i % 4 === 0 ? WHITE : i % 2 ? main : light,
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 110 * power,
        size: 2.5 + Math.random() * 4, rot: a, spin: Math.random() * 16 - 8, t: 0, life: 0.55 + Math.random() * 0.4,
      });
    }
  }
  function ring(x, y) {
    if (!calm.matches) fx.push({ kind: 'ring', x, y, vx: 0, vy: 0, t: 0, life: 0.28 });
  }
  // Egg confetti over the whole street for a new record.
  function celebrate() {
    if (calm.matches) return;
    for (let i = 0; i < 90; i++) {
      fx.push({
        kind: i % 3 === 1 ? 'shell' : 'drop', color: i % 3 ? WHITE : YOLK, x: 260 + Math.random() * (view - 260), y: 360 + Math.random() * 300,
        vx: Math.random() * 160 - 80, vy: Math.random() * 300, size: 4 + Math.random() * 4, rot: Math.random() * 6, spin: Math.random() * 12 - 6, t: 0, life: 2,
      });
    }
  }
  function text(x, y, str, color, size) {
    fx.push({ kind: 'text', x: clamp(x, pan.x + 60, pan.x + Math.min(seen, view) - 60), y, vx: 0, vy: 0, str, color, size, t: 0, life: 1.05 });
  }

  // Where the closer picture stands: by our door, a little toward a strong throw or somebody who
  // is calling out of sight, and after an egg that flies farther than that.
  function slide(g, dt, aim) {
    const most = Math.max(0, view - seen);
    held.t = Math.max(0, held.t - dt);
    let to = g.climb > 0 || g.people.some((p) => p.state === 'inside' || p.state === 'search') ? 0 : NEAR.rest;
    if (aim) to = Math.max(to, NEAR.rest + (NEAR.aim - NEAR.rest) * aim.power);
    else {
      const egg = g.eggs.find((e) => !e.gift);
      if (egg && egg.x - seen * 0.88 > NEAR.aim) held = { x: egg.x - seen * 0.88, t: 0.35 };
      if (held.t > 0) to = Math.max(to, held.x);
    }
    if (g.people.some((p) => alerting(p) && p.x > pan.x + seen)) to = Math.max(to, NEAR.aim);
    pan.step(dt, Math.min(most, to));
    pan.x = clamp(pan.x, 0, most);
  }
  const alerting = (p) => ['call', 'aim', 'whistle'].includes(p.state);

  // near: the closer picture, on a screen that is held upright.
  function draw(g, dt, aim, near = false) {
    if (!calm.matches) T += dt;
    if (calm.matches) {
      camera.x = viewWidth(g);
      lift.x = hand(g).y;
    } else {
      camera.step(dt, viewWidth(g));
      lift.step(dt, hand(g).y);
    }
    const lifted = g.climb > 0 && g.move?.kind === 'heli';
    if (calm.matches) room.x = lifted ? HEAD + 280 : HEAD;
    else room.step(dt, lifted ? HEAD + 280 : HEAD);
    view = camera.x;
    shake = Math.max(0, shake - dt * 26);
    punch = Math.max(0, punch - dt * 0.25);
    const far = g.eggs.find((e) => !e.gift);
    if (calm.matches) look.x = 0;
    else look.step(dt, far ? Math.max(0, far.x - view / 2) : 0);
    // As wide as the street, unless that pushes the balcony off the top.
    const close = near && h > w * 1.2 && !calm.matches;
    s = Math.min(w / (view * (close ? NEAR.share : 1)), h / (lift.x + room.x + GROUND));
    seen = w / s;
    ground = close ? clamp(h - (lift.x + room.x) * s, GROUND * s, Math.max(GROUND * s, h * NEAR.ground)) : GROUND * s;
    if (close) slide(g, dt, aim);
    else Object.assign(pan, { x: 0, v: 0 });
    const base = h - ground;
    if (!lifted && Math.abs(room.x - HEAD) < 1) sprites.scale(s * dpr); // not while the camera pulls back: repainting every picture each step stutters
    const eye = g.eggs.find((e) => !e.gift) ?? null;

    across = g.across;
    c.save();
    if (mirrored()) mirror();
    scenery.sky(g.world, w, h, s, T);
    weather.sky(g.twist, w, h, s, T);
    c.translate(Math.sin(T * 71) * shake, base + Math.cos(T * 83) * shake * 0.7);
    c.scale(s, s); // from here: x right, y DOWN, pavement at 0
    c.translate(-pan.x, 0);
    if (punch > 0) {
      const k = 1 + punch;
      c.translate(punchAt.x, -punchAt.y);
      c.scale(k, k);
      c.translate(-punchAt.x, punchAt.y);
    }
    scenery.backdrop(g.world, view, T, look.x, pan.x);
    scenery.street(g.world, view, Math.max(230, ground / s + 4));
    const beach = g.world === 'beach';
    const { warn = 0, t = 0, dir = 0 } = g.wave ?? {};
    const wet = t > 0 ? Math.min(1, Math.sin((Math.PI * t) / WAVE.time) * 1.5) : 0;
    if (beach) scenery.shore(view, T, wet, warn > 0 ? 1 - warn / WAVE.warn : Math.max(0, 1 - t * 3) * (t > 0 ? 1 : 0), dir);
    if (warn > 0) pull(dir);
    scenery.trees(g.world, T, look.x, windOf(g));
    if (!beach) {
      pigeons.step(g.frozen > 0 ? 0 : dt, view); // frozen with everybody else
      pigeons.draw(T, -12);
    }
    scenery.buildingShadow();
    if (g.world === 'market') scenery.stalls();
    if (beach) scenery.towels();
    scenery.distanceMarks(view);
    for (const p of puddles) {
      p.age += dt;
      puddle(p);
    }
    puddles = puddles.filter((p) => p.age < 7);
    glue(g);
    if (g.frozen > 0) iceFloor(chill(g.frozen), view);
    if (g.heli) { // the building across the street: the same house, seen in a mirror
      c.save();
      c.translate(WORLD.across, 0);
      c.scale(-1, 1);
      scenery.building(-1, T, g.world);
      c.restore();
    }
    scenery.building(g.rules.floor, T, g.world);
    weather.shade(g.twist, view);
    const indoors = g.people.filter((p) => p.state === 'inside' || p.state === 'search');
    if (g.people.some((p) => (p.state === 'inside' && p.x > WORLD.stairsX) || (p.dir === 1 && p.x < 200 && (p.state === 'leave' || p.state === 'walk')))) scenery.openDoor();
    for (const p of indoors) scenery.stairwell(p, T, cast.peek);
    cast.thrower(g, aim, dt, T, -hand(g).y, eye);
    scenery.rail(196, 238, -hand(g).y + 46); // in front of the body
    const order = [...g.people].sort((a, b) => (a.look % 4) - (b.look % 4) || a.id - b.id);
    for (const p of order) if (p.state !== 'search' && !(p.state === 'inside' && p.x <= WORLD.stairsX)) cast.person(p, g, dt, T, eye);
    if (g.frozen > 0) for (const p of order) if (!indoors.includes(p)) iceFeet(p, chill(g.frozen));
    if (beach) scenery.splashes(view, T, wet, order.filter((p) => !indoors.includes(p)));
    if (g.world === 'market') scenery.awnings(dt, T);
    if (beach) scenery.parasols(dt, T);
    if (w / s > view + 1) scenery.corner(view); // a wide, short screen: people come from behind it
    shadows(g);
    flyers.draw(g.air, T, dt);
    if (aim) preview(g, aim);
    for (const e of g.eggs) flying(e);
    shots(g);
    const flight = g.climb > 0 && g.move?.kind === 'heli' ? 1 - g.climb / g.move.time : -1;
    if (flight >= 0) {
      const at = heli.draw(flight, WORLD.handX - 68, hand(g).y + 60, T);
      if (at) cast.hanging(at[0], at[1], T);
    }
    const edge = pan.x + seen;
    for (const p of order) if (!indoors.includes(p)) bubble(close && p.x > edge - 14 && (alerting(p) || p.type === 'boss') ? beyond(p, edge) : p, g);
    effects(dt);
    warning(g);
    c.restore();
    c.save();
    if (mirrored()) mirror();
    const wind = windOf(g); // the day's wind or a gust: the same streaks
    weather.front(wind ? { ...(g.twist ?? {}), wind } : g.twist, w, h, s, T);
    c.restore();
    daylight(g);
    if (g.frozen > 0) frost(g.frozen);
    if (flight >= 0) heli.cloud(flight, w, h);
  }

  // Which way the next wave pulls: arrows on the sand, for whoever wants to aim ahead of it.
  function pull(dir) {
    const push = calm.matches ? 0 : 7 * Math.sin(T * 14) * dir; // moves, never fades: see-through lines are slow
    for (let x = 400; x < view - 40; x += 240) {
      pen.shape('#fff', () => {
        const at = (dx, y) => [x + push + dx * dir, y];
        c.moveTo(...at(-26, -5));
        c.lineTo(...at(4, -5));
        c.lineTo(...at(4, -13));
        c.lineTo(...at(26, 1));
        c.lineTo(...at(4, 15));
        c.lineTo(...at(4, 7));
        c.lineTo(...at(-26, 7));
        c.closePath();
      }, 2.4, false);
    }
  }

  // The frozen street: a cold blue light, and frost creeping in from the edges. In fast, out slowly.
  // How frozen the street looks: in fast, out slowly.
  function chill(left) {
    return clamp(Math.min((RULES.ice.freeze - left) / 0.15, left / 0.6));
  }
  // A sheet of ice over the whole pavement: pale blue, shiny streaks and white frost.
  function iceFloor(a, view) {
    c.globalAlpha = a;
    const sheet = c.createLinearGradient(0, -26, 0, 24);
    sheet.addColorStop(0, 'rgba(225,245,255,.85)');
    sheet.addColorStop(1, 'rgba(160,215,242,.8)');
    c.fillStyle = sheet;
    c.fillRect(-80, -26, view + 160, 50);
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (let x = -40, i = 0; x < view + 80; x += 95, i++) pen.ellipse(x + (i % 3) * 23, -18 + (i % 4) * 10, 26 + (i % 3) * 14, 3.5 + (i % 2) * 2);
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 2.2;
    c.beginPath();
    for (let x = 10, i = 0; x < view + 80; x += 150, i++) { // light catching the ice
      c.moveTo(x, 18);
      c.lineTo(x + 34, -20);
      c.moveTo(x + 16, 18);
      c.lineTo(x + 30, 2);
    }
    c.stroke();
    c.strokeStyle = 'rgba(120,180,215,.55)';
    c.lineWidth = 1.4;
    c.beginPath();
    for (let x = 70, i = 0; x < view + 80; x += 210, i++) { // cracks
      c.moveTo(x, -6 + (i % 2) * 8);
      c.lineTo(x + 18, -2 + (i % 2) * 8);
      c.lineTo(x + 30, -9 + (i % 2) * 8);
      c.moveTo(x + 18, -2 + (i % 2) * 8);
      c.lineTo(x + 24, 7 + (i % 2) * 8);
    }
    c.stroke();
    c.globalAlpha = 1;
  }
  // Feet stuck in a block of ice.
  function iceFeet(p, a) {
    const half = PEOPLE[p.type].w / 2 + 8;
    c.globalAlpha = a * 0.85;
    pen.shape('#bfe6f7', () => c.roundRect(p.x - half, -12 - (p.up ?? 0), half * 2, 26, 7), 2, false);
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fillRect(p.x - half + 5, -8 - (p.up ?? 0), 4, 17);
    c.globalAlpha = 1;
  }

  function frost(left) {
    const a = chill(left);
    c.fillStyle = `rgba(150,210,245,${0.2 * a})`;
    c.fillRect(0, 0, w, h);
    const edge = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    edge.addColorStop(0, 'rgba(235,248,255,0)');
    edge.addColorStop(1, `rgba(235,248,255,${0.75 * a})`);
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
  }

  // Whatever is in the air has a shadow on the pavement: the higher, the smaller and fainter.
  // It also shows where an egg will come down.
  function shadows(g) {
    const one = (x, y, r) => {
      const k = clamp(1 - y / 700);
      c.globalAlpha = 0.22 * k;
      c.fillStyle = INK;
      pen.ellipse(x - y * 0.1, 13, r * (0.45 + 0.55 * k), 3.2 * (0.5 + 0.5 * k));
    };
    for (const e of g.eggs) one(e.x, e.y, e.kind === 'balloon' ? 14 : 11);
    for (const p of g.people) if (p.up > 0) one(p.x + p.up * 0.1, 0, 20);
    for (const a of g.air) one(a.x, Math.max(0, airY(a)), 26);
    c.globalAlpha = 1;
  }

  // The light of the hour on the player's own clock: rosy morning, golden evening, blue night.
  // Read once a minute; drawn over the street, never over the buttons.
  // Painted once per minute or new size, at a quarter of the pixels: it is only soft light.
  let light = null;
  let lightKey = '';
  function daylight(g) {
    if (g.twist?.name === 'night') return; // the night street has its own dark
    const hour = new Date(Math.floor(Date.now() / 60000) * 60000).getHours();
    const key = `${w}x${h}@${hour}`;
    if (key !== lightKey) {
      lightKey = key;
      light ??= document.createElement('canvas');
      const [lw, lh] = [Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(h / 4))];
      [light.width, light.height] = [lw, lh];
      const k = light.getContext('2d');
      const tint = hour >= 6 && hour < 9 ? 'rgba(255,170,150,.1)' : hour >= 16 && hour < 19 ? 'rgba(255,150,60,.13)' : hour >= 19 || hour < 6 ? 'rgba(30,40,110,.17)' : null;
      if (tint) {
        k.fillStyle = tint;
        k.fillRect(0, 0, lw, lh);
      }
      // a soft frame of shade at the edges: the eye stays in the middle
      const edge = k.createRadialGradient(lw / 2, lh * 0.55, Math.min(lw, lh) * 0.55, lw / 2, lh * 0.55, Math.max(lw, lh) * 0.8);
      edge.addColorStop(0, 'rgba(43,37,64,0)');
      edge.addColorStop(1, 'rgba(43,37,64,.13)');
      k.fillStyle = edge;
      k.fillRect(0, 0, lw, lh);
    }
    c.drawImage(light, 0, 0, w, h);
  }

  function mirror() {
    c.translate(w, 0);
    c.scale(-1, 1);
  }

  function puddle(p) {
    const grow = calm.matches ? 1 : 0.5 + easeOut(p.age / 0.22) * 0.5;
    c.globalAlpha = clamp(7 - p.age);
    if (p.kind !== 'egg') {
      const [main, light] = SPLAT[p.kind] ?? SPLAT.egg;
      c.fillStyle = light;
      pen.ellipse(p.x, 12, (p.kind === 'balloon' ? 48 : 24) * grow, 6 * grow);
      c.fillStyle = main;
      pen.ellipse(p.x + 3, 11, (p.kind === 'balloon' ? 30 : 13) * grow, 4 * grow);
      c.globalAlpha = 1;
      return;
    }
    c.fillStyle = WHITE;
    pen.ellipse(p.x, 12, 26 * grow, 6.5 * grow);
    pen.ellipse(p.x - 17 * grow, 15, 9 * grow, 3.4 * grow);
    c.fillStyle = YOLK;
    pen.ellipse(p.x + 2, 11, 9.5 * grow, 4.2 * grow);
    c.fillStyle = 'rgba(255,255,255,.7)';
    pen.ellipse(p.x - 1, 9.8, 2.6, 1.1);
    c.globalAlpha = 1;
  }

  // The egg stretches along its flight and leaves a short trail.
  function flying(e) {
    const speed = Math.hypot(e.vx, e.vy);
    if (!calm.matches) {
      for (let i = 5; i >= 1; i--) {
        const t = i * 0.014;
        if (t > e.age) continue;
        c.globalAlpha = 0.34 - i * 0.055;
        c.fillStyle = e.bounced ? '#ffc7ea' : '#fff';
        pen.circle(e.x - e.vx * t, -(e.y - e.vy * t - (WORLD.gravity * t * t) / 2), 7.5 - i * 0.9);
      }
      c.globalAlpha = 1;
    }
    const wobble = calm.matches ? 0 : Math.sin(e.age * 30) * 0.07 * Math.exp(-e.age * 5);
    const kind = e.kind ?? 'egg';
    if (kind === 'egg') return sprites.egg(e.x, -e.y, Math.atan2(-e.vy, e.vx), 1 + Math.min(0.28, speed / 4200) + wobble);
    c.save();
    c.translate(e.x, -e.y);
    if (kind === 'tomato') {
      c.rotate(e.age * 9);
      sprites.tomato(0, 0);
      c.fillStyle = 'rgba(255,255,255,.35)';
      pen.ellipse(-4, -4, 3.5, 2.2);
    } else if (kind === 'balloon') {
      const wob = calm.matches ? 0 : Math.sin(e.age * 22) * 0.12;
      c.rotate(Math.atan2(-e.vy, e.vx) + Math.PI / 2);
      c.scale(1 + wob, 1 - wob);
      pen.shape('#5bb5e0', () => { c.moveTo(0, 14); c.bezierCurveTo(14, 6, 13, -14, 0, -14); c.bezierCurveTo(-13, -14, -14, 6, 0, 14); }, 2.3);
      c.fillStyle = 'rgba(255,255,255,.55)';
      pen.ellipse(-4, -6, 3, 4.5);
    } else if (kind === 'ice') {
      c.rotate(Math.atan2(-e.vy, e.vx));
      c.scale(1 + Math.min(0.28, speed / 4200) + wobble, 1);
      pen.shape('#9fd8f2', () => c.ellipse(0, 0, 10.5, 8, 0, 0, 7), 2.3);
      c.fillStyle = 'rgba(255,255,255,.8)';
      pen.ellipse(-3, -3, 4, 2);
      c.strokeStyle = 'rgba(255,255,255,.9)'; // a sparkle that turns with the egg
      c.lineWidth = 1.6;
      c.beginPath();
      for (const r of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        c.moveTo(3 + Math.cos(r + e.age * 6) * 4, 2 + Math.sin(r + e.age * 6) * 4);
        c.lineTo(3 - Math.cos(r + e.age * 6) * 4, 2 - Math.sin(r + e.age * 6) * 4);
      }
      c.stroke();
    } else {
      c.rotate(Math.atan2(-e.vy, e.vx));
      c.scale(1 + Math.min(0.28, speed / 4200) + wobble, 1);
      pen.shape('#8fd16a', () => c.ellipse(0, 0, 10.5, 8, 0, 0, 7), 2.3);
      c.fillStyle = '#6cb34a';
      for (const [x, y] of [[-4, 6], [3, 7.5]]) pen.ellipse(x, y + (calm.matches ? 0 : Math.sin(e.age * 8 + x) * 1.5), 2, 3.5);
    }
    c.restore();
  }
  // Sticky patches on the pavement, and green feet where someone is stuck.
  function glue(g) {
    for (const q of g.glue) {
      c.globalAlpha = clamp(q.t * 2) * 0.95;
      c.fillStyle = '#8fd16a';
      pen.ellipse(q.x, 13, 34, 7);
      c.fillStyle = '#b8e895';
      pen.ellipse(q.x - 8, 12, 12, 3);
    }
    c.globalAlpha = 1;
    for (const p of g.people) {
      if (!(p.stuck > 0)) continue;
      c.fillStyle = '#8fd16a';
      pen.ellipse(p.x, 10, 24, 6);
      pen.shape('#8fd16a', () => { c.ellipse(p.x - 9, 0, 6, 10, 0, 0, 7); c.ellipse(p.x + 8, 2, 5, 8, 0, 0, 7); }, 1.6);
    }
  }

  function preview(g, aim) {
    const from = hand(g);
    const v = throwSpeed(aim.power);
    for (let i = 1; i <= 11; i++) {
      const t = (i - 1 + ((T * 2.2) % 1)) * 0.06 + 0.02; // dots run along the arc
      const y = from.y + Math.sin(aim.angle) * v * t - (WORLD.gravity * t * t) / 2;
      if (y < 0) break; // only the start of the arc: the rest is the player's skill
      c.globalAlpha = clamp((0.7 - t) * 5);
      const x = from.x + Math.cos(aim.angle) * v * t + (windOf(g) * t * t) / 2;
      pen.shape('#fff', () => c.arc(x, -y, Math.max(2.6, 7 - t * 6), 0, 7), 1.8);
    }
    c.globalAlpha = 1;
  }

  // A bubble with a ring that fills up: hit in time to stop it.
  const cloud = () => sprites.draw('bubble', -25, -25, 50, 59, (k, own) => own.shape('#fff', () => {
    k.moveTo(-6, 18);
    k.lineTo(0, 31);
    k.lineTo(8, 18);
    k.arc(0, 0, 22, 1.15, 1.89, true);
    k.closePath();
  }));
  function alarm(x, y, done, icon) {
    c.save();
    c.translate(x, y);
    cloud();
    pen.line('#e0334a', 5.5, () => c.arc(0, 0, 16.5, -Math.PI / 2, -Math.PI / 2 + clamp(done) * Math.PI * 2));
    c.scale(0.85, 0.85);
    icon();
    c.restore();
  }
  // Tomatoes on their way up to us.
  function shots(g) {
    for (const s of g.shots) {
      const k = s.t / s.time;
      if (s.kind === 'fire') {
        fire(s, k);
        continue;
      }
      c.save();
      c.translate(s.x + (s.tx - s.x) * k, -(s.y + (s.ty - s.y) * k + Math.sin(k * Math.PI) * 130));
      c.rotate(-k * 9);
      sprites.tomato(0, 0);
      c.restore();
    }
  }

  // The dragon's breath: a stream of flames that grows on its way to the balcony.
  function fire(s, k) {
    for (const [color, size] of [['#ff5a2e', 1], ['#ffa02e', 0.72], ['#ffe58a', 0.4]]) {
      c.fillStyle = color;
      for (let i = 13; i >= 0; i--) { // the tail first, the big head on top
        const at = Math.min(1, k * 1.1 - i * 0.035);
        if (at <= 0) continue;
        const lick = calm.matches ? 0 : Math.sin(T * 34 + i * 1.7) * 4;
        pen.circle(s.x + (s.tx - s.x) * at, -(s.y + (s.ty - s.y) * at) + lick, (27 - i * 1.5) * (0.4 + at * 0.6) * size);
      }
    }
  }

  // What a person is about to do must be readable without colour alone.
  function bubble(p, g) {
    const y = -PEOPLE[p.type].h - 46;
    if (p.state === 'call') {
      const whole = callTime(g);
      const left = p.timer / whole;
      const pop = calm.matches ? 1 : 0.85 + easeOut((whole - p.timer) / 0.2) * 0.15;
      const urgent = left < 0.35 && !calm.matches ? 1 + Math.sin(T * 22) * 0.06 : 1;
      c.save();
      c.translate(p.x, y);
      c.scale(pop * urgent, pop * urgent);
      cloud();
      pen.line('#e0334a', 5.5, () => c.arc(0, 0, 16.5, -Math.PI / 2, -Math.PI / 2 + (1 - left) * Math.PI * 2));
      c.rotate(Math.sin(T * 26) * 0.2);
      pen.line(INK, 5, () => c.arc(4, -4, 9, Math.PI * 0.55, Math.PI * 0.95));
      c.fillStyle = INK;
      pen.circle(-5, -3, 3.6);
      pen.circle(3, 5, 3.6);
      c.restore();
    } else if (p.type === 'boss') {
      if (p.state === 'flee') return;
      const share = 1 - p.hits / p.need;
      pen.shape('#fff', () => c.roundRect(p.x - 46, y + 12, 92, 15, 7), 2.6, false);
      c.fillStyle = share > 0.5 ? '#3fae68' : '#e0334a';
      c.beginPath();
      c.roundRect(p.x - 43, y + 15, Math.max(6, 86 * share), 9, 4);
      c.fill();
      if (p.state === 'whistle') alarm(p.x, y - 18, 1 - p.timer / BOSS.whistle.time, () => {
        pen.shape(YOLK, () => c.arc(-3, 3, 7.5, 0, 7), 2.2, false);
        pen.shape(YOLK, () => c.roundRect(-3, -5, 15, 7, 2), 2.2, false);
      });
    } else if (p.state === 'aim') {
      alarm(p.x, y, 1 - p.timer / PEOPLE.neighbor.aim, () => sprites.tomato(0, 0));
    } else if (p.state === 'angry') {
      pen.label('!', p.x, y + 14 - (calm.matches ? 0 : Math.abs(Math.sin(T * 9)) * 7), 44, '#ff4d4d');
    } else if (p.type === 'police' && p.state === 'whistle') {
      alarm(p.x, y, 1 - p.timer / GUARD.time, () => {
        pen.shape(YOLK, () => c.arc(-3, 3, 7.5, 0, 7), 2.2, false);
        pen.shape(YOLK, () => c.roundRect(-3, -5, 15, 7, 2), 2.2, false);
      });
    } else if (p.type === 'police' && p.state !== 'flee' && p.state !== 'leave') {
      const need = PEOPLE.police.hits - p.hits; // eggs still needed
      for (let i = 0; i < PEOPLE.police.hits; i++) {
        c.save();
        c.translate(p.x - 15 + i * 15, y + 14);
        const color = i < need ? '#fff' : '#8b93a7';
        sprites.draw(`pip${color}`, -8, -10, 16, 20, (k, own) => own.shape(color, () => k.ellipse(0, 0, 5.2, 7, 0, 0, 7), 2));
        c.restore();
      }
    }
  }

  // Somebody out of the closer picture is calling: the bubble waits at the edge, with an arrow.
  function beyond(p, edge) {
    const y = -PEOPLE[p.type].h - 46;
    pen.shape('#ff4d4d', () => {
      c.moveTo(edge - 3, y);
      c.lineTo(edge - 19, y - 13);
      c.lineTo(edge - 19, y + 13);
      c.closePath();
    }, 2.4, false);
    return { ...p, x: edge - (p.type === 'boss' ? 70 : 46) };
  }

  // Flashing arrow over the door when someone dangerous is close to it.
  function warning(g) {
    if (!g.people.some((p) => isThreat(p) && p.x < 520)) return;
    const hop = calm.matches ? 0 : Math.abs(Math.sin(T * 7)) * 9;
    c.save();
    c.translate(143, -110 - hop);
    sprites.draw('warning', -27, -37, 54, 42, (k, own) => own.shape('#ff4d4d', () => {
      k.moveTo(0, 0);
      k.lineTo(-22, -32);
      k.lineTo(22, -32);
      k.closePath();
    }, 3));
    c.restore();
  }

  // ---------- effects ----------
  function effects(dt) {
    for (const f of fx) {
      f.t += dt;
      const fade = clamp((f.life - f.t) * 4);
      if (f.kind === 'text') {
        const pop = calm.matches ? 1 : f.t < 0.22 ? 0.6 + easeOut(f.t / 0.16) * 0.52 - clamp((f.t - 0.1) / 0.12) * 0.12 : 1;
        c.globalAlpha = fade;
        pen.label(f.str, f.x, -f.y - easeOut(f.t / f.life) * 46, f.size * pop, f.color);
        continue;
      }
      if (f.kind === 'wave') {
        const k = easeOut(f.t / f.life);
        c.globalAlpha = 1 - k;
        pen.line('#bfe9f7', 8 * (1 - k) + 2, () => c.ellipse(f.x, -f.y + 4, 20 + k * 85, 6 + k * 16, 0, 0, 7));
        continue;
      }
      if (f.kind === 'ring') {
        const k = easeOut(f.t / f.life);
        c.globalAlpha = 1 - k;
        pen.line('#fff', 7 * (1 - k) + 1, () => c.arc(f.x, -f.y, 12 + k * 38, 0, 7));
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy -= 900 * dt;
      f.rot += f.spin * dt;
      if (f.y < -8 && f.vy < 0) {
        f.y = -8;
        f.vy *= f.kind === 'shell' ? -0.4 : 0;
        f.vx *= 0.4;
        f.spin *= 0.3;
      }
      c.globalAlpha = fade;
      c.save();
      c.translate(f.x, -f.y);
      if (f.kind === 'shield') {
        c.rotate(f.rot);
        cast.shield(0, 0);
      } else if (f.kind === 'umbrella') {
        c.rotate(f.rot);
        cast.umbrella(0, 30, 0, 0);
      } else if (f.kind === 'shell') {
        c.rotate(f.rot);
        pen.shape(WHITE, () => {
          c.arc(0, 0, f.size + 1.5, 0, Math.PI);
          c.lineTo(-f.size * 0.4, -2.5);
          c.lineTo(f.size * 0.2, 1);
          c.closePath();
        }, 1.4);
      } else {
        // drops are long while they fly fast
        c.rotate(Math.atan2(-f.vy, f.vx));
        c.fillStyle = f.color ?? WHITE;
        pen.ellipse(0, 0, f.size * (1 + Math.min(0.9, Math.hypot(f.vx, f.vy) / 420)), f.size * 0.85);
      }
      c.restore();
    }
    c.globalAlpha = 1;
    fx = fx.filter((f) => f.t < f.life);
  }

  return { resize, reset, toWorld, toScreen, draw, onEvent, celebrate };
}
