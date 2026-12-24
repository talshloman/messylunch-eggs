// Build-time settings and every balance number of the game.

// umamiWebsiteId is public (visible in any page that uses Umami), not a secret.
// Empty = anonymous statistics are off. Never sent from http://localhost.
export const APP = Object.freeze({
  version: '0.1.0',
  umamiHost: 'https://cloud.umami.is',
  // One Umami website for both games: umamiPath and the egg_ names keep them apart.
  umamiWebsiteId: '3a2d3c02-2d85-4d75-89ab-e1fde1dded01',
  umamiPath: '/egg-balcony',
  // Cloudflare Web Analytics, the same site as the home page. The token is public too.
  visitsHost: 'eggs.messylunch.com',
  visitsToken: 'f0116cd2423540abb2c6a89add72ec22',
  // "Neighbours", two players at once. false hides the invitation button,
  // if the room server (server/room.js) ever has trouble.
  together: true,
  // The daily street. false: the build leaves it out of the public site; on this computer it can still be played.
  daily: true,
  rooms: 'wss://rooms.egg-balcony.workers.dev',
});

// World units: x grows away from the building, y grows up, the pavement is y=0.
export const WORLD = Object.freeze({
  doorX: 205, // a threat that gets here enters the building
  stairsX: 143, // inside the door
  droneX: 440, // where a drone stops to film
  handX: 250, // where eggs leave the hand
  handY: [195, 345, 495], // per floor
  viewW: [1150, 1400, 1700], // a higher floor shows more street
  across: 1700, // the front of the building across the street, seen from the top floor: the street is its mirror
  gravity: 900,
  minThrow: 180,
  maxThrow: 1200,
  eggRadius: 9,
});

// Places to play. An awning shields whoever is under it, but an egg bounces off
// it once, and a hit after a bounce is worth double.
export const WORLDS = Object.freeze({
  street: { awnings: [] },
  market: {
    awnings: [[500, 610], [790, 910], [1090, 1200]].map(([x0, x1]) => ({ x0, x1, y: 152 })),
  },
  // Parasols work like awnings, but the sea keeps moving everybody. The same from both buildings, and clear of them.
  beach: {
    awnings: [[470, 565], [802, 898], [1135, 1230]].map(([x0, x1]) => ({ x0, x1, y: 150 })),
  },
});
// The beach. A wave washes over the sand now and then: a warning, then it carries everybody one way.
export const WAVE = Object.freeze({ first: 8, every: [10, 15], warn: 1.3, time: 1.7, push: 110 });
// Lifeguards come instead of officers. Now and then one whistles, and unless hit in time they all run.
export const GUARD = Object.freeze({ from: 4, first: 3, every: 14, time: 1.5, run: 2, pace: 1.4 });

export const RULES = Object.freeze({
  eggs: 6,
  bigCarton: { from: 3, eggs: 10 }, // from this level the street is full: a bigger carton
  reloadTime: 1.5,
  throwGap: 0.22,
  climbTime: 1.4,
  distanceStep: 250, // every step away from the hand adds 1 to the multiplier
  witnessRadius: 230, // who notices an egg landing
  maxCallers: 2,
  maxPeople: 11, // passers-by, police not counted
  maxPolice: 6, // on the street or on the way; more than this is hopeless, not hard
  callStopBonus: 25,
  trick: 2, // points multiplier for a hit after a bounce
  bounce: 0.55, // share of the fall speed an awning gives back
  policeDelay: 1.6,
  quietPatrol: 15, // seconds without a hit before an officer comes anyway, so waiting never wins
  policeSlip: 1.5,
  stairs: [3, 3.5, 4], // seconds from the door to each floor: the time left to run
  searchTime: 1, // looking around an empty balcony
  ropeTime: 0.8, // down is quicker than up
  ladderTime: 1.4,
  escapeCost: 100, // points for the first escape
  freeEggs: 6, // seconds of eggs without a limit, from the delivery plane
  spilled: 7, // eggs that fall from it over the street, and hit whoever is below
  escapeStep: 50, // and this much more each time, so running never replaces aiming
  heliExtra: 50, // the helicopter costs a little more than a rope: everybody on the way to us is left behind
  heliTime: 2.6,
  ice: { streak: 7, easy: 5, freeze: 5 }, // hits in a row without a miss earn an ice egg; it freezes the street for this many seconds
  gust: { from: 2, every: [25, 45], lasts: [7, 10], wind: [90, 160], ramp: 0.6 }, // strong winds now and then, from this level on
  // seconds of flight; the street turns around half way
});

// The ammunition cupboard: points from every round put together open better things to throw.
// A few of them in each usual round; none on the daily street or in a friend's challenge.
export const SPECIALS = Object.freeze({
  perRound: 3,
  order: ['tomato', 'balloon', 'sticky'],
  tomato: { opens: 1500 }, // goes through an umbrella, and counts twice against an officer
  balloon: { opens: 5000, splash: 85 }, // bursts: everybody this close to where it lands is hit
  sticky: { opens: 12000, glue: 3.5, patch: 7, patchW: 70 }, // sticks whoever it hits; on the pavement, whoever walks in
});

export const PEOPLE = Object.freeze({
  walker: { speed: 72, h: 92, w: 34, points: 10, calls: 1 },
  granny: { speed: 42, h: 80, w: 36, points: 30, calls: 1.6 }, // umbrella blocks the first egg
  suit: { speed: 95, h: 98, w: 34, points: 20, calls: 0.5, angrySpeed: 100, shock: 1.2, secondPoints: 30 }, // charges the door when hit
  police: { speed: 64, h: 98, w: 38, points: 10, lastPoints: 50, hits: 3 },
  // newcomers: one at a time, from the level in GUESTS
  courier: { speed: 135, h: 104, w: 52, points: 40, calls: 0 }, // fast; the parcel is a full carton for us
  dog: { speed: 80, h: 46, w: 58, points: 15, calls: 0, hits: 2, reach: 95, high: 150, rest: 0.9 }, // jumps and catches eggs near it; after two it is full
  neighbor: { speed: 58, h: 92, w: 36, points: 35, calls: 0, aim: 2.4, flight: 0.9, rest: 7 }, // stops and throws a tomato back
  jumper: { speed: 70, h: 106, w: 34, points: 35, calls: 0 }, // on a pogo stick: eggs pass under it while it is up
  detective: { speed: 74, h: 98, w: 34, points: 40, calls: 0 }, // strolls quietly into our building
  boss: { speed: 34, h: 146, w: 60, points: 25, lastPoints: 300, calls: 0 },
});

// Who joins the street, from which level, and what share of the passers-by they are.
export const GUESTS = Object.freeze([
  { type: 'jumper', from: 6, share: 0.13, most: 2 },
  { type: 'courier', from: 7, share: 0.1, most: 2 },
  { type: 'neighbor', from: 8, share: 0.09, most: 2 },
  { type: 'dog', from: 9, share: 0.09, most: 1 },
  { type: 'detective', from: 11, share: 0.09, most: 2 },
]);
// The jumper: a rest on the ground, then a leap. It moves forward only in the air.
export const HOP = Object.freeze({ rest: 0.45, air: 0.8, high: 135 });
// The dragon breathes at our balcony unless it is hit enough times before.
// hits: how many it takes, and one more from level `tough`.
export const DRAGON = Object.freeze({ from: 7, x: 620, flight: 0.5, stun: 2, hits: 2, tough: 11 });
// Officers with a shield, which takes the first egg.
export const SHIELDS = Object.freeze({ from: 9, share: 0.3, step: 0.12, most: 0.9 });
// The commander: every fifth level ends when he is beaten.
export const BOSS = Object.freeze({
  every: 5,
  delay: 3, // seconds into the level
  hits: 5, // and this many more each time he comes back:
  more: 3,
  back: 24, // a hit pushes him back
  reel: 0.3,
  rage: 1.5, // faster once half beaten
  whistle: { every: 8, time: 1.4 }, // a hit in time stops him from calling officers
  turn: 780, // where he turns around after not finding us
});

// What flies over the street. rx, ry: half the size an egg has to touch.
// low, high: where it flies, compared to the throwing hand.
export const AIR = Object.freeze({
  bird: { speed: 150, rx: 24, ry: 17, points: 25, low: -115, high: -45, sway: 14 }, // gets in the way
  gull: { speed: 125, rx: 28, ry: 18, points: 30, low: -115, high: -45, sway: 13, reach: 88 }, // the beach's bird: catches one egg on its way, then its mouth is full
  drone: { speed: 170, rx: 32, ry: 18, points: 40, low: -95, high: -55, sway: 5 }, // films, then calls officers
  dragon: { speed: 165, rx: 50, ry: 34, points: 30, low: -75, high: -40, sway: 9 }, // breathes fire at us: no throwing for a while
  plane: { speed: 235, rx: 50, ry: 22, points: 60, low: -30, high: 5, sway: 8 }, // a hit makes it drop eggs
});

// The air fills up slowly: one new thing per level, then faster and less patient.
// Danger (the drone, level 3) comes before its remedy (the plane, level 4).
export function airRules(level) {
  return {
    every: Math.max(5.5, 10 - 0.6 * (level - 2)), // seconds between flights, on average
    speed: Math.min(1.4, 1 + 0.05 * Math.max(0, level - 3)),
    film: Math.max(3.5, 6 - 0.4 * Math.max(0, level - 3)), // seconds a drone films before it calls
    officers: level >= 7 ? 2 : 1,
    kinds: { bird: level >= 2 ? 4 : 0, drone: level >= 3 ? Math.min(4, 2 + 0.4 * (level - 3)) : 0, plane: level >= 4 ? 2 : 0 },
    fresh: { 2: 'bird', 3: 'drone', 4: 'plane' }[level] ?? null,
  };
}

// Difficulty of a level. Levels 1-3 are the three floors; later levels stay on
// the top floor and keep getting harder, so every round ends.
export function levelRules(level) {
  const n = level - 1;
  return {
    floor: Math.min(n, 2),
    air: airRules(level),
    quota: 6 + 3 * level, // hits needed to go up
    spawnEvery: Math.max(0.8, 1.9 - 0.2 * n),
    speed: Math.min(1.8, 1 + 0.08 * n),
    callChance: Math.min(0.65, 0.22 + 0.07 * n),
    callTime: Math.max(2.2, 4.2 - 0.25 * n),
    officers: 1 + (level >= 3 ? 1 : 0) + (level >= 6 ? 1 : 0),
    patrolEvery: level >= 3 ? Math.max(8, 26 - 3 * (level - 3)) : 0, // police without a call
    mix: { granny: level >= 2 ? 0.18 : 0.08, suit: Math.min(0.4, 0.15 + 0.05 * n) },
  };
}

// Playing alone it gets harder faster after the first commander, faster again after
// level 9, and new people join. Levels 1 to 5 stay easy: that is where beginners play.
function later(r, level) {
  const m = Math.max(0, level - 5);
  const n = Math.max(0, level - 9);
  return {
    ...r,
    speed: Math.min(5, r.speed + 0.08 * m + 0.17 * n),
    callTime: Math.max(1, r.callTime - 0.12 * m - 0.08 * n),
    officers: Math.min(7, r.officers + Math.floor(m / 2.5 + n / 3)),
    patrolEvery: r.patrolEvery && Math.max(2, r.patrolEvery - 0.8 * m - 0.6 * n) * (level % BOSS.every ? 1 : 1.5), // the commander is enough trouble
    // A full street rewards throwing without looking: more than half of such throws hit somebody.
    // So fewer passers-by, and more of the street is after us.
    maxPeople: Math.max(6, RULES.maxPeople - m),
    spawnEvery: r.spawnEvery * (1 + Math.min(0.5, 0.1 * m)),
    air: level < DRAGON.from ? r.air : { ...r.air, fire: Math.max(1.6, 2.4 - 0.1 * (level - DRAGON.from)), kinds: { ...r.air.kinds, dragon: Math.min(4, 2 + 0.3 * (level - DRAGON.from)) }, fresh: level === DRAGON.from ? 'dragon' : null },
    policeSpeed: 1 + Math.min(0.8, 0.08 * m), // not more officers: each one is three easy hits
    quota: m ? Math.max(12, 21 - m) : r.quota, // shorter levels: sooner to the hard ones, less time to collect points
    guests: GUESTS.filter((k) => level >= k.from),
    shields: level >= SHIELDS.from ? Math.min(SHIELDS.most, SHIELDS.share + SHIELDS.step * (level - SHIELDS.from)) : 0,
    boss: level % BOSS.every === 0 ? level / BOSS.every : 0, // which time he comes
  };
}

// Daily streets: what is different today. Only numbers; daily.js picks the day's twist.
export const TWISTS = Object.freeze({
  wind: { wind: 130 }, // pushes eggs sideways, either way
  grannies: { granny: 0.5 },
  suits: { suit: 0.5 },
  rain: { umbrellas: 0.28 }, // share of people who carry one
  birds: { fly: { bird: 8 }, every: 0.5 },
  parcels: { fly: { plane: 4 }, every: 0.7 },
  rush: { spawn: 0.7, speed: 1.06, people: 3 },
  night: { calls: 0.5, patrol: 13 }, // fewer see you, more officers stroll by
});

// The rules of a level, on a day with a twist, in a place.
export function rulesFor(level, twist, world) {
  const r = twisted(level, twist);
  if (world !== 'beach') return r;
  const { bird, ...kinds } = r.air.kinds; // seagulls instead of pigeons
  return { ...r, air: { ...r.air, kinds: { gull: bird, ...kinds }, fresh: r.air.fresh === 'bird' ? 'gull' : r.air.fresh } };
}
function twisted(level, twist) {
  const r = later(levelRules(level), level);
  if (!twist) return r;
  const kinds = { ...r.air.kinds };
  for (const [kind, share] of Object.entries(twist.fly ?? {})) kinds[kind] = Math.max(kinds[kind], share);
  return {
    ...r,
    spawnEvery: r.spawnEvery * (twist.spawn ?? 1),
    speed: r.speed * (twist.speed ?? 1),
    callChance: r.callChance * (twist.calls ?? 1),
    patrolEvery: twist.patrol ? Math.min(twist.patrol, r.patrolEvery || Infinity) : r.patrolEvery,
    mix: { granny: twist.granny ?? r.mix.granny, suit: twist.suit ?? Math.min(r.mix.suit, 1 - (twist.granny ?? 0)) },
    air: { ...r.air, kinds, every: r.air.every * (twist.every ?? 1), fresh: twist.fly?.[r.air.fresh] ? null : r.air.fresh },
  };
}
