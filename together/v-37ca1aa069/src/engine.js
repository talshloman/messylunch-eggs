// Game rules only: no DOM, no drawing, no clock. Same seed + same inputs = same game.
import { WORLD, WORLDS, RULES, PEOPLE, AIR, SPECIALS, GUESTS, BOSS, HOP, DRAGON, WAVE, GUARD, rulesFor } from './config.js';
import { offer, cartonOf, reloadTime, stairsTime, callTime, slipTime, priceOf, doubled } from './cards.js';
import { rareOf } from './album.js';
import { airY, touchesAir, nextFlight, flightGap, makeFlight, follow, glide, tickDrone, popped, giveEggs, spill } from './air.js';

export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Passer-by number n is the same for everybody who plays this seed, whatever
// they throw: two friends in a duel meet the same street.
const passerBy = (g) => random(Math.imul(g.seed ^ g.passed++, 0x9e3779b1));

// twist: what is special about a daily street, or null
// cupboard: what this round brings from the cupboard, in order (['sticky', 'balloon', 'tomato']), or one kind three times
// heli: the whole game for one player: the building across, winds, newcomers and the commander
// cards: an upgrade to choose at every new level
export function createGame(seed = 1, world = 'street', twist = null, cupboard = [], heli = false, cards = false) {
  const kinds = (typeof cupboard === 'string' ? Array(SPECIALS.perRound).fill(cupboard) : cupboard ?? []).filter((k) => SPECIALS.order.includes(k));
  const g = {
    world: WORLDS[world] ? world : 'street',
    seed: seed >>> 0,
    passed: 0, // passers-by so far
    airRand: random(seed ^ 0x5bd1e995), // flights: also the same for both sides of a duel
    rand: random(seed), // whatever depends on the player: calls, officers
    gustRand: random(seed ^ 0x2c1b3c6d), // strong winds: the same for both sides of a duel
    seaRand: random(seed ^ 0x1f7b9e35), // waves: the same too
    time: 0,
    level: 1,
    twist,
    rules: rulesFor(1, twist, WORLDS[world] ? world : 'street'),
    score: 0,
    levelHits: 0,
    carton: RULES.eggs, // eggs in a full carton; bigger from RULES.bigCarton.from
    eggsLeft: RULES.eggs,
    reload: 0,
    gap: 0,
    free: 0, // seconds left of eggs without a limit
    climb: 0, // seconds left on the way to another floor
    move: null, // how: { kind: 'stairs' | 'rope' | 'ladder' | 'heli', from, time }
    heli: !!heli, // there is a building across, and a helicopter once a round
    heliReady: !!heli,
    across: false, // we are in the building across: the street is seen from the other side
    gusts: !!heli && !twist, // strong winds now and then; the daily street has its own weather
    gust: { max: 0, t: 0, length: 0, in: 0 }, // the wind blowing now: max, seconds into it, how long
    wave: world === 'beach' ? { in: WAVE.first, warn: 0, t: 0, dir: 0 } : null, // seconds to the next, then of warning, then into it; which way it carries
    rush: 0, // seconds the lifeguards keep running after a whistle
    escapeCost: RULES.escapeCost,
    spawnIn: 0.4,
    patrolIn: 0,
    quiet: 0, // seconds since the last hit
    policeIn: [], // countdowns of officers already called
    people: [],
    air: [], // birds, drones, planes
    airIn: 0, // seconds to the next one
    airFirst: null, // the newcomer of this level
    eggs: [],
    cupboard: kinds, // still to come
    special: kinds[0] ?? null, // the next one, or the last one once they are all gone
    specialsLeft: kinds.length,
    armed: false, // the next throw is the special one
    ice: { on: !!heli, need: RULES.ice.streak, streak: 0, ready: false }, // direct hits in a row earn an ice egg
    frozen: 0, // seconds the street stays frozen
    glue: [], // sticky patches on the pavement: { x, t }
    cards: cards ? {} : null, // upgrades picked so far: { id: times }
    offer: null, // cards to choose from: the game waits
    cardRand: random(seed ^ 0x71c3a5e9),
    throws: 0, // from the carton, counted for double throws
    next: null, // the newcomer who opens this level
    known: {}, // newcomers already announced
    bossIn: 0, // seconds until the commander comes
    beaten: false, // the commander of this level
    shots: [], // tomatoes and fire on their way to our balcony: { x, y, tx, ty, t, time, floor, kind }
    stun: 0, // seconds without throwing, after the dragon's fire
    events: [], // the caller drains this every frame
    over: null,
    nextId: 1,
    stats: { thrown: 0, hits: 0, blocked: 0, calls: 0, callsStopped: 0, police: 0, tricks: 0, escapes: 0, helis: 0, ices: 0, bosses: 0, soaked: 0, burned: 0, dragons: 0, gulls: 0, hushes: 0, bestStreak: 0, drones: 0, planes: 0, farthest: 0, specials: 0 },
  };
  for (const [x, dir] of [[620, -1], [880, 1]]) addPerson(g, 'walker', x, dir, passerBy(g));
  return g;
}

export const floorOf = (g) => g.rules.floor;
export const viewWidth = (g) => WORLD.viewW[g.rules.floor];
export const hand = (g) => ({ x: WORLD.handX, y: WORLD.handY[g.rules.floor] });
export const multiplier = (x) => 1 + Math.max(0, Math.floor((x - WORLD.handX) / RULES.distanceStep));
export const throwSpeed = (power) => WORLD.minThrow + (WORLD.maxThrow - WORLD.minThrow) * clamp(power, 0, 1);
const CALM = new Set(['flee', 'inside', 'search', 'leave']);
const HUNTERS = new Set(['police', 'detective', 'boss']); // on their way to us from the start
export const isThreat = (p) => p.state === 'angry' || (HUNTERS.has(p.type) && !CALM.has(p.state));
// The commander on the street or on the stairs, or null.
export const bossOf = (g) => g.people.find((p) => p.type === 'boss' && p.state !== 'flee') ?? null;
export const bossLevel = (g) => g.heli && g.rules.boss > 0;

// Whoever is on the stairs to the balcony we are on, the closest first.
export const intruder = (g) =>
  g.people.filter((p) => p.state === 'inside' && p.goal === g.rules.floor).sort((a, b) => a.timer - b.timer)[0] ?? null;

// Ways out right now. up: ladder, down: rope.
export function escapes(g) {
  const open = !g.over && g.climb <= 0 && !!intruder(g);
  return {
    up: open && g.rules.floor < WORLD.handY.length - 1,
    down: open && g.rules.floor > 0,
    heli: open && g.heliReady && g.rules.floor === WORLD.handY.length - 1,
    missing: Math.max(0, priceOf(g) - g.score), // points still needed
    heliMissing: Math.max(0, priceOf(g, RULES.heliExtra) - g.score),
  };
}

export function escape(g, way) {
  const can = escapes(g);
  if (way === 'heli') return heli(g, can);
  if (!can[way] || can.missing) return false;
  const cost = priceOf(g);
  g.score -= cost;
  g.escapeCost += RULES.escapeStep;
  g.stats.escapes += 1;
  const kind = way === 'up' ? 'ladder' : 'rope';
  goTo(g, g.rules.floor + (way === 'up' ? 1 : -1), kind, way === 'up' ? RULES.ladderTime : RULES.ropeTime);
  emit(g, 'escape', { kind, cost });
  return true;
}

// To the building across. Whoever is on our stairs stays in the old building.
function heli(g, can) {
  if (!can.heli || can.heliMissing) return false;
  const cost = priceOf(g, RULES.heliExtra);
  g.score -= cost;
  g.escapeCost += RULES.escapeStep;
  g.stats.escapes += 1;
  g.stats.helis += 1;
  g.heliReady = false;
  emptyStairs(g);
  goTo(g, g.rules.floor, 'heli', RULES.heliTime);
  g.move.crossed = false;
  emit(g, 'escape', { kind: 'heli', cost });
  return true;
}
// Whoever is in the building we leave does not come along.
function emptyStairs(g) {
  for (const p of g.people) {
    if (p.state !== 'inside' && p.state !== 'search') continue;
    if (p.type === 'boss') out(g, p); // he does not give up
    else p.gone = true;
  }
  g.people = g.people.filter((p) => !p.gone);
}

// Half way over the street: from now on we live across it. The street is its own mirror,
// so everybody keeps their place on screen; those who were after us give up.
function cross(g) {
  g.move.crossed = true;
  g.across = !g.across;
  emptyStairs(g); // also those who ran in while we took off
  g.eggs = [];
  g.air = [];
  g.shots = [];
  for (const p of g.people) {
    p.x = WORLD.across - p.x;
    p.dir = -p.dir;
    if (p.type === 'boss' && p.state !== 'flee') {
      p.state = 'leave'; // looks around, then comes after us here too
      p.dir = 1;
    } else if (isThreat(p)) {
      p.state = HUNTERS.has(p.type) ? 'leave' : 'walk';
      p.timer = 0;
      p.dir = 1; // back toward the old building
    } else if (p.state === 'flee' || p.state === 'leave') {
      p.dir = 1; // away from our building, and that is the new one now
    }
    if (p.type === 'police') p.lost = true; // may stand right at our new door: an egg must not bring him back in
  }
  for (const patch of g.glue) patch.x = WORLD.across - patch.x;
  if (g.wave) g.wave.dir = -g.wave.dir;
  g.gust.max = -g.gust.max; // the same wind, seen from the other side
  if (g.twist?.wind) g.twist = { ...g.twist, wind: -g.twist.wind };
  emit(g, 'cross', { across: g.across });
}

function goTo(g, floor, kind, time) {
  g.move = { kind, from: g.rules.floor, time };
  g.climb = time;
  g.rules = { ...g.rules, floor };
}

// Flattest throw that passes through a point dx ahead and dy above the hand, or null.
export function angleTo(dx, dy, power) {
  const v2 = throwSpeed(power) ** 2;
  const G = WORLD.gravity;
  const root = v2 * v2 - G * (G * dx * dx + 2 * dy * v2);
  return root < 0 ? null : Math.atan2(v2 - Math.sqrt(root), G * dx);
}

export const awningsOf = (g) => (WORLDS[g.world] ?? WORLDS.street).awnings;

// The day's wind and a strong gust, which comes and goes softly.
export function windOf(g) {
  const { max, t, length } = g.gust ?? {};
  const gust = max ? max * clamp(Math.min(t, length - t) / RULES.gust.ramp, 0, 1) : 0;
  return (g.twist?.wind ?? 0) + gust;
}
function gusts(g, dt) {
  if (!g.gusts || g.level < RULES.gust.from) return;
  const G = RULES.gust;
  const r = g.gustRand;
  const between = (a, b) => a + (b - a) * r();
  if (g.gust.max) {
    g.gust.t += dt;
    if (g.gust.t >= g.gust.length) {
      g.gust = { max: 0, t: 0, length: 0, in: between(...G.every) };
      emit(g, 'calm');
    }
    return;
  }
  if (!g.gust.in) g.gust.in = between(...G.every) * 0.5; // the first one comes sooner
  g.gust.in -= dt;
  if (g.gust.in > 0) return;
  const max = between(...G.wind) * (r() < 0.5 ? -1 : 1);
  g.gust = { max, t: 0, length: between(...G.lasts), in: 0 };
  emit(g, 'gust', { wind: max });
}

// ---------- the sea ----------
// How fast the wave carries people right now, along the street.
export function currentOf(g) {
  return g.wave?.t > 0 ? g.wave.dir * WAVE.push * Math.sin((Math.PI * g.wave.t) / WAVE.time) : 0;
}
function sea(g, dt) {
  const w = g.wave;
  if (!w) return;
  if (w.t > 0) {
    w.t += dt;
    if (w.t >= WAVE.time) {
      const [a, b] = WAVE.every;
      Object.assign(w, { t: 0, in: a + (b - a) * g.seaRand() });
    }
  } else if (w.warn > 0) {
    if ((w.warn -= dt) > 0) return;
    w.warn = 0;
    w.t = dt;
    g.glue = []; // washed away
    emit(g, 'wave', { dir: w.dir });
  } else if ((w.in -= dt) <= 0) {
    Object.assign(w, { warn: WAVE.warn, dir: g.seaRand() < 0.5 ? -1 : 1 });
    emit(g, 'swell', { dir: w.dir });
  }
}
// Whoever stands on the sand goes with the water: never through our door, never off the picture.
function carry(g, p, dt) {
  const v = currentOf(g);
  if (!v || p.up > 25 || ['inside', 'search', 'flee'].includes(p.state)) return;
  const x = p.x + v * (p.type === 'boss' ? 0.4 : 1) * dt;
  if (v < 0 ? x > WORLD.doorX + 90 : x < viewWidth(g) - 40) p.x = x;
}

// The same, leaning into the wind of the day. time: seconds until the egg gets there
export function aimFor(g, dx, dy, power) {
  let angle = null;
  let time = 0;
  for (let i = 0, reach = dx; i < (windOf(g) ? 8 : 1); i++) {
    angle = angleTo(Math.max(6, reach), dy, power);
    if (angle === null) return null;
    time = Math.max(6, reach) / (Math.cos(angle) * throwSpeed(power));
    reach = dx - (windOf(g) * time * time) / 2;
  }
  return { angle, time };
}

// Does this throw get to targetX without coming down on an awning first?
export function clearPath(g, angle, power, targetX) {
  const from = hand(g);
  const v = throwSpeed(power);
  const vy = Math.sin(angle) * v;
  return awningsOf(g).every((a) => {
    const t = (vy + Math.sqrt(vy * vy + 2 * WORLD.gravity * (from.y - a.y))) / WORLD.gravity;
    const x = from.x + Math.cos(angle) * v * t + (windOf(g) * t * t) / 2;
    return x < a.x0 || x > a.x1 || x > targetX + 20;
  });
}

// The throw that lands on a chosen spot: used when the player taps instead of dragging.
export function aimAtPoint(g, x, y) {
  const from = hand(g);
  const dx = Math.max(6, x - from.x);
  let covered = null;
  for (let power = 0.35; power <= 1.001; power += 0.05) {
    const found = aimFor(g, dx, y - from.y, power);
    if (!found) continue;
    const { angle } = found;
    const aim = { angle, power: Math.min(1, power) };
    if (clearPath(g, angle, aim.power, x)) return aim;
    covered ??= aim;
  }
  return covered ?? { angle: Math.PI / 4, power: 1 }; // out of reach: as far as possible
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function emit(g, type, data) {
  g.events.push({ type, ...data });
}

export function addPerson(g, type, x, dir, rand = g.rand) {
  const def = PEOPLE[type];
  const p = {
    id: g.nextId++,
    type,
    x,
    dir,
    speed: def.speed * g.rules.speed * (type === 'police' ? g.rules.policeSpeed ?? 1 : 0.8 + rand() * 0.4),
    state: 'walk',
    timer: 0,
    hits: 0,
    umbrella: type === 'granny',
    splats: 0,
    look: Math.floor(rand() * 1000),
    walked: 0,
  };
  if (type === 'police' && g.heli && rand() < (g.rules.shields ?? 0)) p.shield = true;
  if (type === 'police' && g.wave) p.rest = GUARD.first + rand() * GUARD.every;
  if (type === 'neighbor') p.rest = 1.5;
  if (type === 'jumper') Object.assign(p, { hop: rand() * HOP.rest, up: 0 });
  if (type === 'boss') Object.assign(p, { need: BOSS.hits + BOSS.more * g.rules.boss, rest: BOSS.whistle.every, shield: g.rules.boss > 1, speed: bossSpeed(g, { hits: 0 }) });
  g.people.push(p);
  return p;
}

// angle in radians (0 = straight out, positive = up), power 0..1
export function throwEgg(g, angle, power) {
  const special = g.armed && g.specialsLeft > 0;
  const ice = !special && g.ice.ready;
  if (g.over || g.offer || g.stun > 0 || g.climb > 0 || g.gap > 0 || (!special && !ice && (g.reload > 0 || g.eggsLeft <= 0))) return false;
  const from = hand(g);
  const v = throwSpeed(power);
  g.eggs.push({ x: from.x, y: from.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0, kind: special ? g.cupboard[0] : ice ? 'ice' : 'egg' });
  if (ice) {
    // earned, not from the carton: it even flies while the carton refills
    g.ice.ready = false;
    g.stats.ices += 1;
    g.gap = RULES.throwGap;
    g.stats.thrown += 1;
    emit(g, 'throw', { kind: 'ice' });
    return true;
  }
  if (special) {
    // from the cupboard, not from the carton: it even flies while the carton refills
    const kind = g.cupboard.shift();
    g.specialsLeft = g.cupboard.length;
    if (g.cupboard.length) g.special = g.cupboard[0];
    g.armed = false;
    g.stats.specials += 1;
    g.gap = RULES.throwGap;
    g.stats.thrown += 1;
    emit(g, 'throw', { kind });
    return true;
  }
  if (doubled(g)) g.eggs.push({ x: from.x, y: from.y, vx: Math.cos(angle) * v * 1.09, vy: Math.sin(angle) * v * 1.09 + 26, age: 0, kind: 'egg', extra: true });
  if (g.free <= 0) g.eggsLeft -= 1;
  g.gap = RULES.throwGap;
  g.stats.thrown += 1;
  emit(g, 'throw');
  if (g.eggsLeft === 0) startReload(g);
  return true;
}

// The next throw comes from the cupboard, or not after all.
export function arm(g) {
  if (g.over || g.specialsLeft <= 0) return false;
  g.armed = !g.armed;
  emit(g, 'arm', { on: g.armed });
  return true;
}

export function startReload(g) {
  if (g.over || g.reload > 0 || g.eggsLeft === g.carton) return false;
  g.eggsLeft = 0;
  g.reload = reloadTime(g);
  emit(g, 'reload');
  return true;
}

export function step(g, dt) {
  if (g.over || g.offer) return; // choosing an upgrade: everything waits
  g.time += dt;
  g.gap = Math.max(0, g.gap - dt);
  g.free = Math.max(0, g.free - dt);
  g.stun = Math.max(0, g.stun - dt);
  if (g.reload > 0) {
    g.reload -= dt;
    if (g.reload <= 0) {
      g.reload = 0;
      g.eggsLeft = g.carton;
      emit(g, 'reloaded');
    }
  }
  if (g.climb > 0) g.climb = Math.max(0, g.climb - dt);
  gusts(g, dt);
  if (g.move?.kind === 'heli' && !g.move.crossed && g.climb <= g.move.time / 2) cross(g);
  const frozen = g.frozen > 0; // the whole street stands still, only our eggs fly
  if (frozen) {
    g.frozen = Math.max(0, g.frozen - dt);
    if (g.frozen === 0) emit(g, 'thaw');
  } else {
    spawn(g, dt);
    flights(g, dt);
    sea(g, dt);
    g.rush = Math.max(0, g.rush - dt);
  }
  for (const e of g.eggs) moveEgg(g, e, dt);
  g.eggs = g.eggs.filter((e) => !e.gone);
  if (frozen || g.offer) return;
  shots(g, dt);
  for (const patch of g.glue) patch.t -= dt;
  g.glue = g.glue.filter((patch) => patch.t > 0);
  for (const p of g.people) {
    movePerson(g, p, dt);
    carry(g, p, dt);
    if (g.over) return;
  }
  const edge = (g.climb > 0 ? Math.max(...WORLD.viewW) : viewWidth(g)) + 160; // nobody vanishes while the view moves
  g.people = g.people.filter((p) => (p.x > -130 && p.x < edge) || (p.type === 'boss' && p.state !== 'flee'));
}

function spawn(g, dt) {
  const r = g.rules;
  const right = viewWidth(g) + 60;
  if (g.bossIn > 0 && (g.bossIn -= dt) <= 0) {
    g.bossIn = 0;
    const boss = addPerson(g, 'boss', right, -1);
    emit(g, 'boss', { nth: r.boss, need: boss.need });
  }
  g.spawnIn -= dt;
  if (g.spawnIn <= 0) {
    const rand = passerBy(g);
    g.spawnIn = r.spawnEvery * (0.6 + rand() * 0.8);
    if (g.people.filter((p) => p.type !== 'police').length < (r.maxPeople ?? RULES.maxPeople) + (g.twist?.people ?? 0)) {
      const roll = rand();
      let type = roll < r.mix.granny ? 'granny' : roll < r.mix.granny + r.mix.suit ? 'suit' : 'walker';
      let fromRight = rand() < 0.6;
      const guest = g.heli && newcomer(g, rand());
      if (guest) {
        type = guest;
        fromRight ||= type === 'detective'; // the other way he would be at the door at once
        if (!g.known[type]) emit(g, 'newcomer', { who: type });
        g.known[type] = true;
      }
      const p = addPerson(g, type, fromRight ? right : -60, fromRight ? -1 : 1, rand);
      if (g.heli && type === 'walker') p.rare = rareOf(g.world, random(Math.imul(g.seed ^ g.passed, 0x85ebca6b))()); // only a costume, on its own dice: the street stays the same
      if (p.rare) emit(g, 'rare', { who: p.rare });
      if (g.twist?.umbrellas) p.umbrella ||= rand() < g.twist.umbrellas;
    }
  }
  g.quiet += dt;
  if (g.quiet >= RULES.quietPatrol) {
    g.quiet = 0;
    sendPolice(g, 0);
  }
  if (r.patrolEvery) {
    g.patrolIn -= dt;
    if (g.patrolIn <= 0) {
      g.patrolIn = r.patrolEvery;
      sendPolice(g, 0);
    }
  }
  const waiting = [];
  for (const t of g.policeIn) {
    if (t - dt > 0) {
      waiting.push(t - dt);
      continue;
    }
    const officer = addPerson(g, 'police', right, -1);
    emit(g, 'police');
    if (officer.shield && !g.known.shield) {
      g.known.shield = true;
      emit(g, 'newcomer', { who: 'shield' });
    }
  }
  g.policeIn = waiting;
}

// Somebody new instead of a usual passer-by. A new kind opens its first level.
function newcomer(g, roll) {
  const first = g.next;
  g.next = null;
  if (first) return first;
  for (const { type, share, most } of g.rules.guests ?? []) {
    if (roll < share) return g.people.filter((p) => p.type === type).length < most ? type : null;
    roll -= share;
  }
  return null;
}

// ---------- in the air ----------
export function launch(g, type) {
  // A drone and a dragon arrive like the officers do: from the far end.
  const dir = type === 'drone' || type === 'dragon' || g.airRand() < 0.5 ? -1 : 1;
  const lead = makeFlight(type, { id: g.nextId++, dir, x: dir < 0 ? viewWidth(g) + 80 : -80, handY: hand(g).y, air: g.rules.air, rand: g.airRand });
  const group = [lead];
  const n = type === 'bird' ? 1 + Math.floor(g.airRand() * Math.min(3, g.level - 1)) : 1;
  for (let i = 1; i < n; i++) group.push({ ...lead, id: g.nextId++, x: lead.x - dir * 62 * i, alt: lead.alt + (i % 2 ? 26 : -8) });
  g.air.push(...group);
  emit(g, 'flight', { kind: type });
  return lead;
}

function flights(g, dt) {
  if (g.airFirst && (g.airFirst.in -= dt) <= 0) {
    launch(g, g.airFirst.type);
    g.airFirst = null;
  }
  g.airIn -= dt;
  if (g.airIn <= 0) {
    const air = g.rules.air;
    g.airIn = flightGap(air, g.airRand);
    const type = nextFlight(air, g.airRand);
    if (type && !g.air.some((a) => a.type === type)) launch(g, type);
  }
  for (const a of g.air) {
    glide(a, dt);
    follow(a, hand(g).y, dt);
    const was = a.state;
    const acted = tickDrone(a, a.x <= (a.type === 'dragon' ? DRAGON.x : WORLD.droneX));
    if (a.type === 'dragon') {
      if (was === 'fly' && a.state === 'film') emit(g, 'inhale');
      if (acted) breathe(g, a);
      continue;
    }
    if (!acted) continue;
    for (let i = 0; i < g.rules.air.officers; i++) sendPolice(g, 0.4 + i * 1.3);
    emit(g, 'filmed');
  }
  g.air = g.air.filter((a) => a.x > -320 && a.x < Math.max(...WORLD.viewW) + 320 && a.y < 900);
}

// The dragon's fire flies to the balcony we are on now: on another floor by then, it misses.
function breathe(g, a) {
  const to = hand(g);
  g.shots.push({ kind: 'fire', x: a.x - 48, y: airY(a) - 4, tx: to.x - 20, ty: to.y, t: 0, time: DRAGON.flight, floor: g.rules.floor });
  emit(g, 'fire');
}

function pop(g, a, e) {
  const won = award(g, a, e, AIR[a.type].points);
  const stays = a.type === 'dragon' && (a.hits = (a.hits ?? 0) + 1) < DRAGON.hits + (g.level >= DRAGON.tough ? 1 : 0);
  emit(g, 'pop', { kind: a.type, x: a.x, y: airY(a), from: a.dir, stays, ...won });
  if (stays) return checkLevel(g);
  popped(a);
  if (a.type === 'drone') {
    g.air = g.air.filter((o) => o !== a);
    g.stats.drones += 1;
  }
  if (a.type === 'dragon') g.stats.dragons += 1;
  if (a.type === 'gull') {
    g.stats.gulls += 1;
    if (a.full) g.eggs.push({ x: a.x, y: airY(a) - AIR.gull.ry - 16, vx: 0, vy: -20, age: 0, gift: true }); // it drops ours on whoever is below
  }
  if (a.type === 'plane') {
    giveEggs(g);
    g.eggs.push(...spill(a, WORLD.handX + 120, viewWidth(g) - 30, hand(g).y));
    g.stats.planes += 1;
    emit(g, 'gift');
  }
  checkLevel(g);
}

function sendPolice(g, delay) {
  const active = g.people.filter((p) => p.type === 'police' && p.state !== 'flee' && p.state !== 'leave').length;
  if (active + g.policeIn.length < RULES.maxPolice) g.policeIn.push(delay);
}

function moveEgg(g, e, dt) {
  // Substeps shorter than a body, so a fast egg cannot jump through anyone.
  const n = Math.max(1, Math.ceil((Math.hypot(e.vx, e.vy) * dt) / 12));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    e.age += h;
    const above = e.y;
    e.x += e.vx * h;
    e.y += e.vy * h;
    e.vy -= WORLD.gravity * h;
    e.vx += windOf(g) * h;
    const awning = above > e.y && awningsOf(g).find((a) => above > a.y && e.y <= a.y && e.x >= a.x0 && e.x <= a.x1);
    if (awning) {
      emit(g, 'awning', { x: e.x, y: awning.y, splat: !!e.bounced || e.kind === 'balloon', kind: e.kind });
      if (e.bounced || e.kind === 'balloon') {
        e.gone = true;
        landed(g, e, e.kind === 'balloon' && burst(g, e, null, awning.y));
        witness(g, e.x, null);
        return;
      }
      e.bounced = true;
      e.age = 0;
      e.y = awning.y + 0.1;
      e.vy = Math.max(170, -e.vy * RULES.bounce);
      e.vx *= 0.75;
      continue;
    }
    const gull = (e.kind ?? 'egg') === 'egg' && !e.gift && g.air.find((a) => a.type === 'gull' && !a.full && a.state === 'fly' && Math.hypot(a.x - e.x, airY(a) - e.y) < AIR.gull.reach);
    if (gull) { // caught, not missed: the run of hits goes on
      e.gone = true;
      gull.full = true;
      gull.speed *= 0.65;
      emit(g, 'snatch', { x: gull.x, y: airY(gull) });
      return;
    }
    const flyer = g.air.find((a) => touchesAir(e, a));
    if (flyer) {
      e.gone = true;
      if (e.kind === 'ice') freeze(g, e);
      pop(g, flyer, e);
      landed(g, e, true);
      return;
    }
    const dog = (e.kind ?? 'egg') === 'egg' && g.people.find((p) => p.type === 'dog' && catches(p, e));
    if (dog) {
      e.gone = true;
      landed(g, e, true);
      feed(g, dog, e);
      return;
    }
    const target = g.people.find((p) => canBeHit(p) && touches(e, p));
    if (target) {
      e.gone = true;
      if (e.kind === 'ice') freeze(g, e);
      landed(g, e, e.kind === 'balloon' ? burst(g, e, target, e.y) : hit(g, target, e));
      return;
    }
    if (e.y <= 0) {
      e.gone = true;
      if (e.kind === 'balloon') return landed(g, e, burst(g, e, null, 0));
      landed(g, e, false);
      if (e.kind === 'sticky') {
        g.glue.push({ x: e.x, t: SPECIALS.sticky.patch });
        emit(g, 'glue', { x: e.x });
      }
      emit(g, 'miss', { x: e.x, gift: !!e.gift, kind: e.kind });
      if (!e.gift && !e.extra) witness(g, e.x, null); // nobody blames us for the plane's load
      return;
    }
  }
}

// A water balloon: whoever stands near where it bursts gets wet, the one it touched first.
function burst(g, e, first, y) {
  emit(g, 'splash', { x: e.x, y });
  const near = g.people.filter((p) => p !== first && canBeHit(p) && Math.abs(p.x - e.x) <= SPECIALS.balloon.splash + PEOPLE[p.type].w / 2 && y <= PEOPLE[p.type].h + 40);
  const wet = first ? [first, ...near] : near;
  for (const p of wet) hit(g, p, { ...e, y: Math.min(y, PEOPLE[p.type].h * 0.7) || PEOPLE[p.type].h * 0.5 });
  if (!wet.length) witness(g, e.x, null);
  return wet.length > 0;
}

// How an aimed egg ended: a direct hit adds to the run, anything else ends it.
// A run long enough earns an ice egg; the ice egg itself and the plane's load do not count.
function landed(g, e, struck) {
  if (!g.ice.on || e.gift || e.extra || e.kind === 'ice') return;
  if (!struck) {
    g.ice.streak = 0;
    return;
  }
  if (g.ice.ready) return; // one at a time
  g.ice.streak += 1;
  g.stats.bestStreak = Math.max(g.stats.bestStreak, g.ice.streak);
  if (g.ice.streak < g.ice.need) return;
  g.ice.streak = 0;
  g.ice.ready = true;
  emit(g, 'ice');
}

// The ice egg touched someone: everybody on the street stands still for a while.
function freeze(g, e) {
  g.frozen = RULES.ice.freeze;
  emit(g, 'freeze', { x: e.x, y: e.y });
}

const canBeHit = (p) => !['flee', 'slip', 'inside', 'search'].includes(p.state);

function touches(e, p) {
  const def = PEOPLE[p.type];
  const r = WORLD.eggRadius;
  const top = def.h + (p.umbrella ? 34 : 0);
  const half = def.w / 2 + (p.umbrella && e.y > def.h * 0.8 ? 16 : 0);
  const up = p.up ?? 0; // in the air on a pogo stick
  return e.y + r >= up && e.y - r <= top + up && Math.abs(e.x - p.x) <= half + r;
}

function award(g, p, e, base) {
  const mult = e.gift ? 1 : multiplier(p.x) * (e.bounced ? RULES.trick : 1);
  const points = base * mult;
  if (e.bounced) g.stats.tricks += 1;
  g.score += points;
  g.levelHits += 1;
  g.quiet = 0;
  if (e.gift) return { points, mult }; // not our aim
  if (e.extra) g.stats.thrown += 1; // the second egg of a double throw counts only when it hits
  g.stats.hits += 1;
  g.stats.farthest = Math.max(g.stats.farthest, Math.round(p.x - WORLD.handX));
  return { points, mult };
}

function hit(g, p, e) {
  const def = PEOPLE[p.type];
  const at = { x: p.x, y: e.y, who: p.type, id: p.id, from: Math.sign(e.vx) || 1, trick: !!e.bounced, kind: e.kind ?? 'egg', up: p.up ?? 0, rare: p.rare };
  if (p.umbrella && e.kind !== 'tomato') { // a tomato goes straight through
    p.umbrella = false;
    if (!e.gift) g.stats.blocked += 1;
    if (e.extra) g.stats.thrown += 1;
    emit(g, 'block', at);
    if (!e.gift) witness(g, p.x, null);
    return false;
  }
  if (p.umbrella) p.umbrella = false;
  if (p.shield && e.kind !== 'tomato') {
    p.shield = false;
    if (!e.gift) g.stats.blocked += 1;
    if (e.extra) g.stats.thrown += 1;
    emit(g, 'block', { ...at, shield: true });
    return false;
  }
  p.shield = false;
  if (p.type === 'boss') return punch(g, p, e, at);
  p.hits += p.type === 'police' && e.kind === 'tomato' ? 2 : 1;
  p.hits = Math.min(p.hits, def.hits ?? p.hits);
  p.splats += 1;
  if (e.kind === 'sticky') stick(g, p);
  if (p.type === 'police') {
    const last = p.hits >= def.hits;
    if (p.state === 'whistle') {
      g.stats.hushes += 1;
      emit(g, 'unguarded', { x: p.x });
    }
    const won = award(g, p, e, last ? def.lastPoints : def.points);
    if (last) {
      flee(p);
      g.stats.police += 1;
    } else if (p.lost) {
      flee(p); // we flew away from him: he has had enough
    } else {
      p.state = 'slip';
      p.dir = -1; // an officer who was leaving is after us again
      p.timer = slipTime(g);
    }
    emit(g, 'hit', { ...at, ...won, last });
  } else if (p.type === 'suit' && p.state !== 'angry' && !e.gift) { // a present makes nobody angry at us
    const stopped = stopCall(g, p);
    emit(g, 'hit', { ...at, ...award(g, p, e, def.points), stopped });
    p.state = 'angry';
    p.timer = def.shock; // stands stunned first, so a close hit is not an instant loss
    p.dir = -1;
    p.speed = def.angrySpeed * g.rules.speed;
    emit(g, 'angry', at);
  } else {
    const stopped = stopCall(g, p);
    const won = award(g, p, e, p.state === 'angry' ? def.secondPoints : def.points);
    emit(g, 'hit', { ...at, ...won, stopped });
    flee(p);
    if (p.type === 'courier') { // the parcel is ours: a full carton at once
      g.reload = 0;
      g.eggsLeft = g.carton;
      emit(g, 'parcel');
    }
  }
  if (!e.gift) witness(g, p.x, p);
  checkLevel(g);
  return true;
}

// ---------- the hungry dog ----------
const catches = (p, e) => p.state === 'walk' && !(p.rest > 0) && e.y < PEOPLE.dog.high && e.y > 0 && Math.abs(e.x - p.x) < PEOPLE.dog.reach && e.vy < 0;

function feed(g, p, e) {
  const def = PEOPLE.dog;
  p.hits += 1;
  p.rest = def.rest;
  p.leap = { x: e.x - p.x, y: e.y }; // for the drawing
  const full = p.hits >= def.hits;
  emit(g, 'hit', { x: e.x, y: e.y, who: 'dog', id: p.id, from: Math.sign(e.vx) || 1, trick: !!e.bounced, kind: 'egg', ...award(g, p, e, def.points), full });
  if (full) flee(p);
  checkLevel(g);
}

// ---------- the commander ----------
const bossSpeed = (g, p) => PEOPLE.boss.speed * (0.9 + 0.1 * g.rules.boss) * (p.hits * 2 >= p.need ? BOSS.rage : 1);

function punch(g, p, e, at) {
  const def = PEOPLE.boss;
  const calm = p.hits * 2 < p.need;
  p.hits = Math.min(p.need, p.hits + (e.kind === 'tomato' ? 2 : 1));
  p.splats = Math.min(6, p.splats + 1);
  if (e.kind === 'sticky') stick(g, p);
  const last = p.hits >= p.need;
  const stopped = p.state === 'whistle';
  emit(g, 'hit', { ...at, ...award(g, p, e, last ? def.lastPoints : def.points), last });
  if (last) return defeat(g, p);
  if (stopped) emit(g, 'hushed', { x: p.x });
  if (p.state !== 'leave') {
    p.state = 'reel';
    p.timer = BOSS.reel;
  }
  p.x = Math.min(Math.max(p.x, viewWidth(g) - 40), p.x + BOSS.back);
  if (calm && p.hits * 2 >= p.need) {
    p.speed = bossSpeed(g, p);
    p.shield = g.rules.boss > 1;
    emit(g, 'rage', { x: p.x });
  }
  return true;
}

// His officers run away with him.
function defeat(g, p) {
  flee(p);
  g.beaten = true;
  g.stats.bosses += 1;
  g.policeIn = [];
  for (const o of g.people) {
    if (o.type !== 'police') continue;
    if (o.state === 'inside' || o.state === 'search') out(g, o);
    else flee(o);
  }
  emit(g, 'beaten', { nth: g.rules.boss });
  checkLevel(g);
  return true;
}

// Out of our building, back to the street.
function out(g, p) {
  p.state = HUNTERS.has(p.type) ? 'leave' : 'walk';
  p.timer = 0;
  p.x = WORLD.stairsX;
  p.dir = 1;
  p.speed = p.type === 'boss' ? bossSpeed(g, p) * 2 : PEOPLE[p.type].speed * g.rules.speed;
}

// ---------- the pogo stick ----------
// How high, and how far along its way, a jumper is t seconds from now.
export function hopAt(p, t) {
  const whole = HOP.rest + HOP.air;
  const air = (u) => Math.floor(u / whole) * HOP.air + Math.max(0, (u % whole) - HOP.rest); // seconds in the air until u
  const k = Math.max(0, ((p.hop + t) % whole) - HOP.rest) / HOP.air;
  return { up: 4 * HOP.high * k * (1 - k), dx: (p.dir * p.speed * (air(p.hop + t) - air(p.hop)) * whole) / HOP.air };
}

// ---------- the neighbour's tomatoes, the dragon's fire ----------
function shots(g, dt) {
  for (const s of g.shots) {
    s.t += dt;
    if (s.t < s.time) continue;
    s.gone = true;
    if (g.climb > 0 || s.floor !== g.rules.floor) {
      emit(g, 'dodged', { fire: s.kind === 'fire' });
      continue;
    }
    if (s.kind === 'fire') {
      g.stats.burned += 1;
      g.stun = DRAGON.stun;
      emit(g, 'burned', { x: s.tx, y: s.ty });
      continue;
    }
    g.stats.soaked += 1;
    g.eggsLeft = 0; // the carton fell: a new one, please
    g.reload = reloadTime(g);
    emit(g, 'soaked', { x: s.tx, y: s.ty });
  }
  g.shots = g.shots.filter((s) => !s.gone);
}

function stick(g, p) {
  p.stuck = SPECIALS.sticky.glue;
  emit(g, 'stuck', { id: p.id, x: p.x });
}

function stopCall(g, p) {
  if (p.state !== 'call') return false;
  g.score += RULES.callStopBonus;
  g.stats.callsStopped += 1;
  return true;
}

function flee(p) {
  p.state = 'flee';
  p.dir = 1; // always away from the building
  p.speed = 210;
}

// People near a landing egg may stop and phone the police.
function witness(g, x, except) {
  if (g.frozen > 0) return; // frozen people notice nothing
  let callers = g.people.filter((p) => p.state === 'call').length;
  for (const p of g.people) {
    if (callers >= RULES.maxCallers) return;
    if (p === except || p.state !== 'walk' || p.type === 'police') continue;
    if (p.x < WORLD.handX + 60 || p.x > viewWidth(g) - 30) continue; // only where the player can answer
    if (Math.abs(p.x - x) > RULES.witnessRadius) continue;
    if (g.rand() >= g.rules.callChance * PEOPLE[p.type].calls) continue;
    p.state = 'call';
    p.timer = callTime(g);
    callers += 1;
    g.stats.calls += 1;
    emit(g, 'call', { x: p.x, id: p.id });
  }
}

function movePerson(g, p, dt) {
  if (p.state === 'call') {
    p.timer -= dt;
    if (p.timer <= 0) {
      p.state = 'walk';
      for (let i = 0; i < g.rules.officers; i++) sendPolice(g, RULES.policeDelay + i * 1.3);
      emit(g, 'called', { x: p.x });
    }
    return;
  }
  if (p.rest > 0) p.rest -= dt;
  if (p.state === 'slip' || p.state === 'reel') {
    p.timer -= dt;
    if (p.timer <= 0) p.state = 'walk';
    return;
  }
  if (p.state === 'aim') {
    p.timer -= dt;
    if (p.timer > 0) return;
    p.state = 'walk';
    p.rest = PEOPLE.neighbor.rest;
    const to = hand(g);
    g.shots.push({ x: p.x, y: PEOPLE.neighbor.h, tx: to.x - 30, ty: to.y, t: 0, time: PEOPLE.neighbor.flight, floor: g.rules.floor });
    emit(g, 'thrownBack', { x: p.x });
    return;
  }
  if (p.state === 'whistle') {
    p.timer -= dt;
    if (p.timer > 0) return;
    p.state = 'walk';
    if (p.type === 'police') {
      g.rush = GUARD.run;
      return emit(g, 'rush');
    }
    for (let i = 0; i < Math.min(3, g.rules.boss); i++) sendPolice(g, 0.4 + i * 1.3);
    emit(g, 'whistled');
    return;
  }
  if (p.state === 'angry' && p.timer > 0) {
    p.timer -= dt;
    return;
  }
  if (p.state === 'inside' || p.state === 'search') return indoors(g, p, dt);
  if (p.stuck > 0) {
    p.stuck -= dt;
    return;
  }
  const patch = p.state !== 'flee' && !p.glued && g.glue.find((q) => Math.abs(q.x - p.x) <= SPECIALS.sticky.patchW / 2);
  if (patch) {
    p.glued = true; // once per person: after that the shoes are dirty anyway
    stick(g, p);
    return;
  }
  const inView = p.x > WORLD.handX + 120 && p.x < viewWidth(g) - 50; // only where the player can answer
  if (p.type === 'neighbor' && p.state === 'walk' && !(p.rest > 0) && inView && g.climb <= 0) {
    p.state = 'aim';
    p.timer = PEOPLE.neighbor.aim;
    p.dir = -1; // faces us
    emit(g, 'aim', { x: p.x });
    return;
  }
  if (p.type === 'boss' && p.state === 'walk' && !(p.rest > 0) && inView) {
    p.state = 'whistle';
    p.timer = BOSS.whistle.time;
    p.rest = BOSS.whistle.every + BOSS.whistle.time;
    emit(g, 'whistle', { x: p.x });
    return;
  }
  if (p.type === 'police' && g.wave && p.state === 'walk' && g.level >= GUARD.from && !(p.rest > 0) && !(g.rush > 0) && inView && g.climb <= 0 && !g.people.some((q) => q.state === 'whistle')) {
    p.state = 'whistle';
    p.timer = GUARD.time;
    p.rest = GUARD.every + GUARD.time;
    emit(g, 'guard', { x: p.x });
    return;
  }
  if (p.type === 'jumper' && p.state === 'walk') {
    const { up, dx } = hopAt(p, dt);
    p.x += dx;
    p.up = up;
    p.hop = (p.hop + dt) % (HOP.rest + HOP.air);
    return;
  }
  if (p.up) p.up = Math.max(0, p.up - 420 * dt); // hit in the air: comes down running
  const pace = p.speed * (g.rush > 0 && p.type === 'police' && p.state === 'walk' ? GUARD.pace : 1);
  p.x += p.dir * pace * dt;
  p.walked += pace * dt;
  if (p.type === 'boss' && p.state === 'leave' && p.x >= BOSS.turn) {
    p.state = 'walk';
    p.dir = -1;
    p.speed = bossSpeed(g, p);
  }
  if (isThreat(p) && p.x <= WORLD.doorX) {
    p.state = 'inside';
    p.goal = g.rules.floor; // heads for the balcony we are on now
    p.timer = p.climb = stairsTime(g, p.goal);
    emit(g, 'enter', { who: p.type });
  }
}

// Up the stairs. Finds us only if we are still on the same floor.
function indoors(g, p, dt) {
  if (p.x > WORLD.stairsX) {
    p.x = Math.max(WORLD.stairsX, p.x - p.speed * dt);
    p.walked += p.speed * dt;
  }
  p.timer -= dt;
  if (p.timer > 0) return;
  if (p.state === 'inside' && p.goal === g.rules.floor) {
    g.over = { who: p.type, time: g.time };
    emit(g, 'over', { who: p.type });
  } else if (p.state === 'inside') {
    p.state = 'search';
    p.timer = RULES.searchTime;
    emit(g, 'fooled', { who: p.type });
  } else {
    // nobody here: back to strolling, away from the building
    out(g, p);
  }
}

function checkLevel(g) {
  if (bossLevel(g) ? !g.beaten : g.levelHits < g.rules.quota) return;
  const before = g.rules.floor;
  g.level += 1;
  g.levelHits = 0;
  g.rules = { ...rulesFor(g.level, g.twist, g.world), floor: before };
  g.beaten = false;
  g.bossIn = bossLevel(g) ? BOSS.delay : 0;
  g.next = (g.heli && GUESTS.find((k) => k.from === g.level)?.type) || null;
  if (g.carton < cartonOf(g)) {
    g.carton = cartonOf(g);
    emit(g, 'carton', { eggs: g.carton });
  }
  g.eggsLeft = g.carton;
  if (g.heli) g.heliReady = true; // the helicopter is back for us every new level, also to fly home
  g.reload = 0;
  const { fresh } = g.rules.air; // a new kind shows itself first, once the climb is over
  if (fresh) {
    g.airIn = 4 + g.rules.air.every;
    g.airFirst = { type: fresh, in: fresh === 'dragon' ? 8 : 3 }; // after the courier of the same level was announced
  }
  if (g.rules.patrolEvery && !g.patrolIn) g.patrolIn = g.rules.patrolEvery;
  const climbed = before < WORLD.handY.length - 1; // one floor up from wherever we are
  if (climbed) goTo(g, before + 1, 'stairs', RULES.climbTime);
  emit(g, 'level', { level: g.level, climbed, floor: g.rules.floor });
  if (g.cards) g.offer = offer(g);
}
