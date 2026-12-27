import './compat.js';
import { APP, RULES, WORLDS, SPECIALS } from './config.js';
import { createGame, step, throwEgg, startReload, aimAtPoint, intruder, escapes, escape, arm, bossOf, bossLevel } from './engine.js';
import { CARDS, MOST_EGGS, choose, count, priceOf } from './cards.js';
import { createRenderer } from './render.js';
import { createInput, dragToAim } from './input.js';
import { createAnalytics } from './analytics.js';
import { countVisit } from './visits.js';
import { audio } from './audio.js';
import { readDuel, writeDuel, duelResult } from './duel.js';
import { REWARD, finished, pickMissions, progress, stars } from './missions.js';
import { TRIES, comeback, dailyOf, dailyState, dayOf, readDay, writeDay } from './daily.js';
import { T } from './strings.js';
import { fillPhone } from './fullscreen.js';
import { keepOffline, installButton } from './install.js';
import { arrive } from './moved.js';
import { side, sideButtons } from './side.js';
import { ALBUM, album, metIn } from './album.js';
import { portrait } from './portraits.js';
import { createLaundry } from './laundry.js';

const $ = (id) => document.getElementById(id);
const KEY = 'egg-balcony:v1';
const STEP = 1 / 60;
const EASY_PACE = 0.65; // accessible mode: the whole street is slower

arrive(KEY);
const saved = load();
const canvas = $('street');
const renderer = createRenderer(canvas, () => side.right);
let duel = readDuel(location.hash); // a friend's challenge, when the link carries one
let today = dailyOf(dayOf(new Date()));
const offerDaily = !!document.querySelector('[name=world][value=daily]'); // the public build may leave it out
const dare = offerDaily ? readDay(location.hash) : null; // a friend's result on a daily street
// 'daily', or a usual place. Whoever comes back on another day, or with a friend's link of today, sees the new street first.
let pick = !duel && offerDaily && (dare?.day === today.day || (saved.last && saved.last < today.day)) ? 'daily' : saved.world;
let round = null; // the daily street being played
const isDaily = () => !duel && pick === 'daily';
const here = () => (game.world === 'beach' ? T.beach : T); // the words of the place
const world = () => duel?.world ?? (isDaily() ? today.world : saved.world);
const state = () => dailyState(saved.daily, today.day);
const triesLeft = () => TRIES - state().tries;
const friend = () => (dare?.day === today.day ? dare.score : 0);
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
// The street behind the first screen.
function stroll() {
  return createGame(newSeed(), world(), isDaily() ? today.twist : null);
}
let game = stroll();
let screen = 'start'; // start | play | cards | pause | over | ask
let last = 0;
let pending = 0;
let live = false; // a round that was not reported yet
let toastT = 0;
let cheered = false; // passing the target was already celebrated in this round
let freeze = 0; // a blink of stillness when an egg lands, so hits feel heavy
let oldBest = 0; // the record when this round started
let oldToday = 0; // today's best on the daily street when this round started
let chasing = false; // the target is a friend's result of today
let target = 0; // the score to pass: the friend's in a duel, else the record
let beatT = 0; // seconds to the next heartbeat
let closeSaid = false;
let missions = []; // of this round: { id, need, have }
let openedBefore = 0; // cupboard kinds already open when this round started
let met = new Set(); // flying things already introduced in this round
const CLOSE = 0.8; // share of the target where the heartbeat starts
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// The published game lives in a folder named after its content: that is the version we report.
const build = /\/v-([0-9a-f]+)\//.exec(import.meta.url)?.[1] ?? APP.version;
const stats = createAnalytics({
  config: { ...APP, version: build },
  protocol: () => location.protocol,
  hostname: () => location.hostname,
  enabled: () => saved.send,
  lang: () => document.documentElement.lang,
  screen: () => `${window.screen.width}x${window.screen.height}`,
});

// Phones where touches start but never become a throw: count what the browser sends,
// and after many touches without one, tell the anonymous error report (src/oops.js).
const tries = { down: 0, move: 0, up: 0, cancel: 0, type: '' };
for (const t of ['down', 'move', 'up', 'cancel']) {
  canvas.addEventListener(`pointer${t}`, (e) => {
    if (screen !== 'play') return;
    tries[t] += 1;
    tries.type = e.pointerType;
    if (t === 'down' && tries.down === 8) globalThis.__eggOops?.report('nothrow', tries.type, `down ${tries.down} move ${tries.move} up ${tries.up} cancel ${tries.cancel}`, saved.easy ? 'easy' : '');
  });
}
const input = createInput(canvas, {
  active: () => screen === 'play',
  flip: () => side.right !== !!game.across, // the building across the street is on the other side of the screen
  onThrow: (aim) => {
    tries.down = 0;
    throwEgg(game, aim.angle, aim.power);
  },
  // Accessible mode: a tap on a spot throws there, no dragging needed.
  onTap(x, y) {
    if (!saved.easy) return;
    const at = renderer.toWorld(x, y);
    const aim = aimAtPoint(game, at.x, at.y);
    throwEgg(game, aim.angle, aim.power);
  },
  onKey(code) {
    if (code === 'KeyP' || code === 'Escape') {
      if (screen === 'play') pause();
      else if (screen === 'pause') resume();
    }
    if (screen === 'cards' && /^(Digit|Numpad)[123]$/.test(code)) pickCard(Number(code.at(-1)) - 1);
    if (code === 'KeyW') run('up');
    if (code === 'KeyS') run('down');
    if (code === 'KeyH') run('heli');
    if (code === 'KeyR' && screen === 'play') startReload(game);
    if (code === 'KeyE' && screen === 'play') arm(game);
    if (code === 'KeyM') toggle('sound');
  },
});

function load() {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    /* damaged or blocked storage: start fresh */
  }
  const points = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  return {
    // One record for every place and the daily street; accessible mode keeps its own, a tap aims too well to compare.
    // Records kept apart before (market, today's street) join it.
    best: Math.max(points(d.best), points(d.bestMarket), d.daily && !d.daily.easy ? points(d.daily.best) : 0),
    bestEasy: Math.max(points(d.bestEasy), points(d.bestMarketEasy), d.daily?.easy ? points(d.daily.best) : 0),
    world: Object.keys(WORLDS).includes(d.world) ? d.world : 'street',
    easy: d.easy === true,
    sound: d.sound !== false,
    send: d.send === true, // off until the player turns it on. Not the old "stats", which was on by itself
    asked: d.asked === true, // the player already chose, here or with the button: never ask again
    daily: d.daily && typeof d.daily === 'object' ? d.daily : null, // checked by dailyState
    last: points(d.last), // the last day played, as a day number
    month: points(d.month), // 202612
    days: points(d.days), // days played in that month: only ever grows
    // Points of every round put together: they open the cupboard. Whoever played before it existed starts with their records.
    total: d.total === undefined ? points(d.best) + points(d.bestEasy) + points(d.bestMarket) + points(d.bestMarketEasy) : points(d.total),
    missions: finished(d.missions), // how many times each was finished
    album: album(d.album), // who was hit, and how many times
    ammoUsed: d.ammoUsed === true, // the cupboard has been used once: no more explaining it
  };
}
const opened = () => SPECIALS.order.filter((k) => saved.total >= SPECIALS[k].opens);
// What this round brings from the cupboard: each open thing in turn, the newest first. Never on the daily street or in a challenge.
function cupboard() {
  const open = opened().reverse();
  return duel || isDaily() || !open.length ? [] : Array.from({ length: SPECIALS.perRound }, (_, i) => open[i % open.length]);
}
const nextAmmo = () => SPECIALS.order.find((k) => saved.total < SPECIALS[k].opens);
const usualKey = () => (saved.easy ? 'bestEasy' : 'best');
const best = () => saved[usualKey()]; // the record: the same in every place
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    /* private mode: play without saving */
  }
}

function show(name) {
  screen = name;
  for (const id of ['start', 'cards', 'pause', 'over', 'ask']) $(id).hidden = id !== name;
  $('hud').hidden = name === 'start';
  $('btn-pause').hidden = name !== 'play';
  $('hud').inert = name !== 'play';
  if (name === 'play') canvas.focus({ preventScroll: true });
  else ($(name).querySelector('.primary') ?? $(name)).focus({ preventScroll: true });
  if (name !== 'start') for (const d of dialogs) d.close();
  $('teach').hidden = $('teach-text').hidden = true;
}
const dialogs = [$('settings'), $('album')]; // over the first screen; the browser itself keeps the focus inside, and Escape closes

// Phones only: their own share sheet. Browsers without one get the text copied.
const canShare = () => matchMedia('(pointer: coarse)').matches && !!(navigator.share || navigator.clipboard);
function share() {
  const result = duel && duelResult(game.score, duel.score).kind;
  if (isDaily()) {
    stats.event('egg_share', { world: world(), duel: false, daily: today.twist.name });
    return send(T.daily.card(today, state()), page() + writeDay({ day: today.day, score: state().best }));
  }
  const text = result ? T.duel.share[result](game.score, duel.score) : T.shareText(game.score, world(), game.rules.floor + 1);
  // A lost duel passes on the score that still stands.
  const offer = result === 'lost' ? duel : { world: world(), easy: saved.easy, cards: !!game.cards, seed: game.seed, score: game.score };
  stats.event('egg_share', { world: world(), duel: !!duel, daily: 'none' });
  return send(text, page() + writeDuel(offer));
}
const page = () => document.querySelector('link[rel=canonical]').href;
async function send(text, url) {
  try {
    if (navigator.share) return await navigator.share({ text, url });
  } catch (e) {
    if (e.name === 'AbortError') return; // the player closed the sheet
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    $('btn-share').textContent = T.copied;
  } catch {
    $('btn-share').hidden = true; // neither way is allowed here
  }
}

// Counts days, not rounds, and only for this device.
function newDay() {
  const now = new Date();
  const day = dayOf(now);
  const back = comeback(saved.last, day, !!(saved.best || saved.bestEasy));
  if (!back) return;
  const month = now.getFullYear() * 100 + now.getMonth() + 1;
  saved.days = saved.month === month ? saved.days + 1 : 1;
  Object.assign(saved, { month, last: day });
  save();
  stats.event('egg_day', { back, days: saved.days });
}

function newRound() {
  if (screen === 'start') crack();
  leftRound();
  audio.unlock();
  fillPhone();
  newDay();
  round = null;
  if (isDaily()) {
    today = dailyOf(dayOf(new Date())); // midnight may have passed
    if (triesLeft() <= 0) {
      pick = saved.world;
      settings();
    } else {
      const s = state();
      round = today;
      saved.daily = { ...s, tries: s.tries + 1 };
      save();
    }
  }
  game = round ? createGame(round.seed, round.world, round.twist, [], true) : createGame(duel ? duel.seed : newSeed(), world(), null, cupboard(), true, !duel || duel.cards); // a duel: upgrades only if the friend had them
  if (saved.easy) game.ice.need = RULES.ice.easy; // tapping a spot aims better than a drag
  renderer.reset();
  pending = 0;
  freeze = 0;
  cheered = false;
  toastT = 0;
  oldBest = best();
  oldToday = round ? state().best : 0;
  target = duel ? duel.score : Math.max(oldBest, round ? friend() : 0);
  chasing = !!round && target > oldBest;
  beatT = 0;
  closeSaid = false;
  met = new Set();
  missions = pickMissions(saved.missions, game.world);
  openedBefore = opened().length;
  live = true;
  show('play');
  fresh = [];
  first = !saved.total && !saved.best && !saved.bestEasy; // never scored: show how
  lesson = first ? 0 : -1;
  if (!first) opening();
  stats.event('egg_round_start', { world: world(), easy: saved.easy, duel: !!duel, daily: round ? round.twist.name : 'none' });
}
function opening() {
  if (game.special && !saved.ammoUsed) toast(T.ammo.first(T.ammo.name[game.special]));
  else toast(T.missions.now(missionText(missions[0])));
}
// The first screen breaks like an egg, and runs down off the street that is already moving behind it.
function crack() {
  if (calm.matches) return;
  $('splat').hidden = false;
  $('splat').animate([{ transform: 'none' }, { transform: 'none', offset: 0.18 }, { transform: 'translateY(118%)' }], { duration: 620, easing: 'cubic-bezier(.77, 0, .175, 1)' }).onfinish = () => ($('splat').hidden = true);
}

// The first round ever: a finger shows the throw until the player does it.
let first = false;
let lesson = -1; // seconds into the show, or -1
function teach(dt) {
  if (lesson < 0 || screen !== 'play') return null;
  if (!lesson) $('say').textContent = $('teach-text').textContent = saved.easy ? T.teach.tap : T.teach.drag;
  lesson += dt + 1e-6;
  const away = !!input.aim(); // the player is trying: out of the way
  $('teach').hidden = $('teach-text').hidden = away;
  if (away) return null;
  const [w, h] = [innerWidth, innerHeight];
  const t = calm.matches ? 1.3 : lesson % 2.4;
  const pull = Math.min(1, Math.max(0, (t - 0.35) / 0.8)) ** 0.6;
  const back = side.right !== !!game.across ? 1 : -1;
  const r = input.reach();
  const [dx, dy] = saved.easy ? [0, 0] : [-0.62 * r * pull, 0.3 * r * pull];
  const spot = saved.easy ? renderer.toScreen(700, 40) : { x: w * 0.55, y: h * (h > w ? 0.84 : 0.6) };
  $('teach').style.opacity = t < 1.6 ? 1 : Math.max(0, 1 - (t - 1.6) * 5);
  $('teach').style.transform = `translate(${spot.x - dx * back}px, ${spot.y + dy}px) scale(${t > 0.2 && t < 1.55 ? 0.9 : 1})`;
  return !saved.easy && t < 1.55 ? dragToAim(dx, dy, r) : null;
}

// Back to the usual game, on a new street each time.
function usualGame() {
  duel = null;
  pick = saved.world;
  history.replaceState(null, '', location.pathname + location.search);
  settings();
  if (screen === 'over') return newRound();
  game = stroll();
  renderer.reset();
  $('btn-play').focus({ preventScroll: true });
}
// Back to the first screen: the round in play is left as it is, like a new round would.
function home() {
  leftRound();
  input.cancel();
  round = null;
  show('start');
  settings();
  game = stroll();
  renderer.reset();
}
function pause() {
  input.cancel();
  $('btn-restart').hidden = !!round && triesLeft() <= 0;
  $('btn-restart').textContent = round ? T.daily.again(Math.min(TRIES, state().tries + 1), TRIES) : T.fromStart;
  const mine = Object.keys(game.cards ?? {});
  $('pause-cards').hidden = !mine.length;
  $('pause-cards').textContent = mine.length ? T.cards.mine(mine.map((id) => T.cards[id][0] + (game.cards[id] > 1 ? ` ×${game.cards[id]}` : '')).join(', ')) : '';
  listMissions('pause-missions');
  show('pause');
}

// The three of this round, with what was done so far.
const missionText = (m) => T.missions[m.id](m.need);
function listMissions(id) {
  $(id).replaceChildren(...missions.map((m) => {
    const done = m.have >= m.need;
    const row = document.createElement('li');
    row.classList.toggle('done', done);
    row.append(Object.assign(document.createElement('span'), { textContent: missionText(m) }), Object.assign(document.createElement('b'), { textContent: done ? T.missions.done : T.missions.part(m.have, m.need) }));
    return row;
  }));
}
function missionsAfter(e) {
  for (const m of progress(missions, e, game)) {
    saved.missions[m.id] = (saved.missions[m.id] ?? 0) + 1;
    saved.total = Math.min(Number.MAX_SAFE_INTEGER, saved.total + REWARD);
    save();
    announce(T.missions.finished(missionText(m), REWARD));
    audio.play('mission');
  }
}

// A new level: one of three upgrades, and the street waits.
const cardButtons = [1, 2, 3].map((n) => $(`btn-card-${n}`));
const SVG = 'http://www.w3.org/2000/svg';
function openCards() {
  input.cancel();
  $('cards-title').textContent = T.cards.title(game.level);
  $('cards-note').hidden = !bossLevel(game);
  $('cards-note').textContent = T.cards.note;
  cardButtons.forEach((b, i) => {
    const id = game.offer[i];
    b.hidden = !id;
    if (!id) return;
    const next = count(game, id) + 1;
    const icon = document.createElementNS(SVG, 'svg');
    const use = document.createElementNS(SVG, 'use');
    icon.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#card-${id}`);
    icon.append(use);
    const line = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    b.replaceChildren(icon, line('strong', T.cards[id][0]), line('span', T.cards[id][1](next)));
    if (CARDS[id].times > 1 && CARDS[id].times < Infinity) b.append(line('small', T.cards.times(next, CARDS[id].times)));
    b.disabled = true; // a finger still throwing must not choose
  });
  show('cards');
  setTimeout(() => {
    for (const b of cardButtons) b.disabled = false;
    if (screen === 'cards') cardButtons[0].focus({ preventScroll: true });
  }, 400);
}
function pickCard(i) {
  if (screen !== 'cards' || cardButtons[i].disabled || !choose(game, game.offer[i])) return;
  audio.play('card');
  show('play');
}
function resume() {
  audio.unlock();
  show('play');
}

function finish() {
  input.cancel();
  const s = game.stats;
  const record = keepBest();
  if (s.specials) saved.ammoUsed = true;
  saved.total = Math.min(Number.MAX_SAFE_INTEGER, saved.total + Math.max(0, game.score));
  save();
  const gift = opened().length > openedBefore ? opened().at(-1) : null; // just opened by this round
  if (round && record && saved.daily?.day === round.day) {
    Object.assign(saved.daily, { who: game.over.who, nth: saved.daily.tries });
    save();
  }
  const { accuracy } = summary();
  const result = duel && duelResult(game.score, duel.score);
  $('over-title').textContent = result ? T.duel.title[result.kind] : here().caught[game.over.who];
  $('over-score').textContent = game.score;
  $('over-best').textContent = round ? dailyEnd(record) : result ? `${T.duel.detail[result.kind](result.gap, duel.score)}${record ? `. ${T.record}` : ''}` : record ? T.record : oldBest ? T.missed(oldBest - game.score, oldBest) : '';
  $('over-accuracy').textContent = `${accuracy}%`;
  $('over-far').textContent = T.meters(Math.round(s.farthest / 20));
  $('over-calls').textContent = s.callsStopped;
  // The cupboard: what just opened, else how far the next thing is. Not after a daily street or a challenge: those say enough.
  const coming = nextAmmo();
  const more = fresh.length > 3 ? fresh.length - 2 : 0;
  const news = gift ? T.ammo.opened(T.ammo.name[gift]) : fresh.length ? T.album.found(fresh.slice(0, more ? 2 : 3).map((id) => T.album.name[id]).join(', '), more) : !round && !duel && coming ? T.ammo.next(SPECIALS[coming].opens - saved.total, T.ammo.name[coming]) : '';
  $('over-ammo').textContent = news;
  $('over-ammo').hidden = !news;
  $('over-ammo').classList.toggle('fresh', !!gift || fresh.length > 0);
  if (gift) {
    renderer.celebrate();
    audio.play('record');
  }
  listMissions('over-missions');
  $('btn-share').textContent = T.share;
  $('btn-share').hidden = !(round ? state().best : game.score) || !canShare();
  $('btn-again').textContent = !round ? T.again : triesLeft() ? T.daily.again(state().tries + 1, TRIES) : T.daily.usual;
  $('over').querySelector('[data-solo]').hidden = !(duel || (round && triesLeft()));
  $('over').querySelector('[data-home]').hidden = !$('over').querySelector('[data-solo]').hidden; // one way out is enough on a short screen
  $('btn-daily').hidden = !offerDaily || !!duel || !!round || !triesLeft();
  show('over');
  live = false;
  stats.event('egg_round_end', { ...summary(), lostTo: game.over.who, record, duel: result ? result.kind : 'none' });
}
// What a round looked like, for the anonymous statistics.
function summary() {
  const s = game.stats;
  return {
    score: game.score,
    level: game.level,
    seconds: Math.round(game.time),
    accuracy: s.thrown ? Math.round((100 * (s.hits + s.blocked)) / s.thrown) : 0,
    calls: s.calls,
    callsStopped: s.callsStopped,
    policeBeaten: s.police,
    tricks: s.tricks,
    escapes: s.escapes,
    helis: s.helis,
    ices: s.ices,
    bestStreak: s.bestStreak,
    world: world(),
    easy: saved.easy,
    daily: round ? round.twist.name : 'none',
    attempt: round ? state().tries : 0,
    ammo: game.special ?? 'none',
    specials: s.specials,
    bosses: s.bosses,
    gulls: s.gulls,
    missions: missions.filter((m) => m.have >= m.need).map((m) => m.id).join(' ') || 'none',
    dragons: s.dragons,
    burned: s.burned,
    cards: Object.entries(game.cards ?? {}).map(([id, n]) => `${id}${n}`).sort().join(' ') || 'none',
  };
}
// Most strong players never reach the end of a round: they leave in the middle.
// So a high round is also reported on the way, at every new level from LONG on,
// and once when it is left.
const LONG = 5;
function reportLevel() {
  if (game.level >= LONG) stats.event('egg_level', { level: game.level, score: game.score, seconds: Math.round(game.time), escapes: game.stats.escapes, easy: saved.easy, daily: round ? round.twist.name : 'none', duel: !!duel });
}
function leftRound() {
  if (!live) return;
  live = false;
  if (game.stats.thrown) stats.event('egg_round_left', summary());
}
function dailyEnd(record) {
  const next = triesLeft() ? T.daily.left(triesLeft()) : T.daily.tomorrow(dailyOf(round.day + 1));
  const how = chasing && game.score > target ? T.daily.passed : record ? T.record : T.daily.best(state().best);
  return `${how}${how.endsWith('!') ? '' : '.'} ${next}`;
}

// Saved the moment it is beaten, so leaving in the middle of a round keeps it.
function keepBest() {
  if (target && !cheered && game.score > target) {
    cheered = true;
    toast(duel ? T.duel.ahead : chasing ? T.daily.passed : T.record);
    audio.play('record');
    renderer.celebrate();
  }
  // Points spent on an escape are gone from the record too.
  const now = Math.max(oldBest, game.score);
  // A round that began before midnight does not count for the new day.
  const today = Math.max(oldToday, game.score);
  if (round && saved.daily?.day === round.day && today !== saved.daily.best) {
    Object.assign(saved.daily, { best: today, level: game.level, easy: saved.easy });
    save();
  }
  if (now !== saved[usualKey()]) {
    saved[usualKey()] = now;
    save();
  }
  return game.score > oldBest;
}

// The closer to the target, the faster the heart beats.
function heartbeat(dt) {
  const near = target ? game.score / target : 0;
  if (near < CLOSE || game.score > target) return;
  if (!closeSaid) {
    closeSaid = true;
    toast(duel || chasing ? T.duel.close : T.close);
  }
  beatT -= dt;
  if (beatT > 0) return;
  beatT = 1 - 0.55 * Math.min(1, (near - CLOSE) / (1 - CLOSE));
  audio.play('heart');
  if (!calm.matches) $('box').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 260);
}

function toast(text) {
  $('toast').textContent = text;
  toastT = 1.8;
}

// Whoever is hit goes into the album: at once, so leaving in the middle keeps them.
let fresh = []; // new in this round
function meet(e) {
  if (e.type === 'rare' && !saved.album[e.who]) toast(T.album.seen(T.album.name[e.who]));
  const id = metIn(e, game.world);
  if (!id) return;
  saved.album[id] = (saved.album[id] ?? 0) + 1;
  save();
  if (saved.album[id] > 1) return;
  fresh.push(id);
  if (!ALBUM.find((a) => a.id === id).rare) return; // the usual ones are listed when the round ends
  announce(T.album.found(T.album.name[id]));
  audio.play('mission');
}
const owned = () => Object.keys(saved.album).length;
function openAlbum() {
  $('album-title').textContent = T.album.open(owned(), ALBUM.length);
  const sharp = Math.min(2, devicePixelRatio || 1);
  $('album-list').replaceChildren(...ALBUM.map((who) => {
    const times = saved.album[who.id];
    const row = document.createElement('li');
    row.classList.toggle('missing', !times);
    row.classList.toggle('rare', !!who.rare);
    const picture = Object.assign(document.createElement('canvas'), { width: 84 * sharp, height: 84 * sharp });
    picture.setAttribute('aria-hidden', 'true');
    portrait(picture, who, !!times);
    const line = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    row.append(picture, line('b', times || !who.rare ? T.album.name[who.id] : '?'), line('small', times ? T.album.times(times) : who.rare ? T.album.rare(who.where.length === 1 ? who.where[0] : '') : T.album.missing));
    return row;
  }));
  $('album').showModal();
}

function handle(e) {
  renderer.onEvent(e, game);
  if (e.type === 'throw' && lesson >= 0) {
    lesson = -1;
    $('teach').hidden = $('teach-text').hidden = true;
    opening();
  }
  if (e.type === 'call' && first) {
    first = false;
    announce(T.teach.call);
  }
  if (!(e.type === 'miss' && e.gift)) audio.play(e.type); // a dozen at once would only be noise
  if (e.trick) audio.play('trick');
  if (e.type === 'hit' && !calm.matches) {
    freeze = e.last ? 0.09 : 0.045;
    $('score').animate([{ transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  }
  if (e.stopped) audio.play('stopped');
  if (['hit', 'pop', 'escape'].includes(e.type)) keepBest();
  if (e.type === 'enter') $('say').textContent = here().alarm(e.who, escapes(game), priceOf(game)); // seen in the panel, heard by screen readers
  if (e.type === 'escape' || e.type === 'over') $('say').textContent = '';
  if (e.type === 'fooled') toast(here().fooled[e.who]);
  if (e.type === 'police') toast(here().police);
  if (e.type === 'gust') { // which way on the screen: the street may be drawn turned around
    toast(T.gust(e.wind > 0 !== (side.right !== game.across)));
    $('say').textContent = $('toast').textContent;
  }
  if (e.type === 'calm') toast(T.calm);
  if (e.type === 'ice') {
    toast(here().ice.ready(game.ice.need));
    $('say').textContent = here().ice.held;
  }
  if (e.type === 'freeze') {
    toast(here().ice.freeze);
    $('say').textContent = here().ice.freeze;
  }
  if (e.type === 'thaw') toast(here().ice.thaw);
  if (e.type === 'flight') {
    audio.play(e.kind);
    if (e.kind === 'drone' || e.kind === 'dragon' || !met.has(e.kind)) toast(here().flight[e.kind]); // danger is announced every time
    met.add(e.kind);
  }
  if (e.type === 'filmed') toast(here().filmed);
  if (e.type === 'gift') toast(T.gift);
  if (e.type === 'carton') toast(here().bigCarton(e.eggs));
  if (e.type === 'level') reportLevel();
  if (e.type === 'level') toast(e.climbed ? T.climbed(e.floor + 1) : here().harder);
  if (e.type === 'newcomer') announce(here().newcomer[e.who]);
  if (e.type === 'boss') announce(T.boss.here(e.nth));
  if (['whistle', 'hushed', 'whistled', 'rage', 'beaten'].includes(e.type)) announce(here().boss[e.type]);
  if (['swell', 'guard', 'rush'].includes(e.type)) announce(T[e.type]);
  if (e.type === 'soaked') announce(T.soaked);
  if (e.type === 'inhale') $('say').textContent = T.inhale; // the ring shows it, screen readers hear it
  if (e.type === 'burned') announce(T.burned);
  if (e.type === 'dodged') toast(T.dodged(e.fire));
  meet(e);
  missionsAfter(e); // last: finishing one is worth saying over anything else
  if (e.type === 'over') finish();
}
// On the screen, and for screen readers at once.
function announce(text) {
  toast(text);
  $('say').textContent = text;
}

// Write to the page only when the text really changed.
function put(id, text) {
  const el = $(id);
  if (el.textContent !== String(text)) el.textContent = text;
}
function hud() {
  // Score, carton and buttons stay on the side away from our building, also across the street.
  document.documentElement.classList.toggle('flip', side.right !== !!game.across);
  put('score', game.score);
  put('floor', T.floor(game.rules.floor + 1, game.level));
  // The race to the friend's score or to the record, once there is one to beat.
  const beaten = target > 0 && game.score > target;
  $('race').hidden = !target;
  const goal = chasing ? [T.daily.passed, T.daily.toFriend] : [T.record, T.toBest];
  put('best', duel ? T.duel.toBeat(target - game.score) : beaten ? goal[0] : goal[1](target - game.score));
  $('race-bar').style.transform = `scaleX(${target ? Math.min(1, game.score / target) : 0})`;
  $('box').classList.toggle('gold', beaten);
  const boss = bossOf(game);
  const done = bossLevel(game) ? (boss ? boss.hits / boss.need : 0) : game.levelHits / game.rules.quota;
  put('goal', !bossLevel(game) ? T.goal(Math.max(1, game.rules.quota - game.levelHits)) : boss ? T.boss.goal(boss.need - boss.hits) : T.boss.coming);
  $('progress').style.transform = `scaleX(${Math.min(1, done)})`;
  const box = $('carton');
  box.classList.toggle('free', game.free > 0);
  const label = game.free > 0 ? T.freeEggs : game.reload > 0 ? T.reloading : T.eggs(game.eggsLeft);
  if (box.getAttribute('aria-label') !== label) box.setAttribute('aria-label', label);
  box.classList.toggle('big', game.carton > RULES.eggs);
  [...box.children].forEach((el, i) => {
    el.hidden = i >= game.carton;
    el.classList.toggle('used', i >= game.eggsLeft && i < game.carton);
  });
  box.classList.toggle('loading', game.reload > 0);
  // The run of direct hits toward an ice egg: one pip per hit, all blue when it is in the hand.
  const run = $('streak');
  run.hidden = !game.ice.on;
  if (game.ice.on) {
    const lit = game.ice.ready ? game.ice.need : game.ice.streak;
    if (run.children.length !== game.ice.need) run.replaceChildren(...Array.from({ length: game.ice.need }, () => document.createElement('i')));
    [...run.children].forEach((el, i) => el.classList.toggle('on', i < lit));
    run.classList.toggle('ready', game.ice.ready);
    const say = game.ice.ready ? here().ice.held : here().ice.streak(game.ice.streak, game.ice.need);
    if (run.getAttribute('aria-label') !== say) run.setAttribute('aria-label', say);
  }
  const special = $('btn-special');
  special.hidden = !game.special;
  if (game.special) {
    special.dataset.kind = game.special;
    special.classList.toggle('on', game.armed);
    special.disabled = game.specialsLeft <= 0;
    put('special-left', game.specialsLeft);
    const say = T.ammo.label(T.ammo.name[game.special], game.specialsLeft, game.armed);
    if (special.getAttribute('aria-label') !== say) special.setAttribute('aria-label', say);
  }
}

// The way out, shown only while somebody is on the stairs to our floor.
function run(way) {
  if (screen !== 'play' || !escape(game, way)) return;
  input.cancel();
  canvas.focus({ preventScroll: true });
}
function escapePanel() {
  const who = screen === 'play' ? intruder(game) : null;
  const ways = escapes(game);
  const open = !!who && (ways.up || ways.down || ways.heli);
  if (!open && $('escape').contains(document.activeElement)) canvas.focus({ preventScroll: true });
  $('escape').hidden = !open;
  if (!open) return;
  put('escape-title', here().inside[who.type]);
  $('escape-bar').style.transform = `scaleX(${Math.max(0, who.timer / who.climb)})`;
  for (const way of ['up', 'down', 'heli']) {
    const b = $(`btn-${way}`);
    b.hidden = !ways[way];
    const missing = way === 'heli' ? ways.heliMissing : ways.missing;
    b.disabled = missing > 0;
    const price = T.price(priceOf(game, way === 'heli' ? RULES.heliExtra : 0), missing);
    const name = way === 'heli' && game.across ? T.escape.home : T.escape[way]; // across the street it flies us home
    if (b.dataset.price === price && b.dataset.name === name) continue;
    Object.assign(b.dataset, { price, name });
    const small = document.createElement('small');
    small.textContent = price;
    b.replaceChildren(name, small);
  }
}

function toggle(name) {
  if (name === 'send') saved.asked = true;
  saved[name] = !saved[name];
  save();
  settings();
}
// One question, once, on the way out of the first finished round: may the game send anonymous data?
// Both answers look the same, and none is chosen in advance.
let afterAsk = null;
let askedAt = 0;
const askFirst = (go) => () => {
  if (screen !== 'over' || !stats.configured || saved.asked || saved.send) return go();
  afterAsk = go;
  askedAt = performance.now();
  show('ask');
};
function answer(yes) {
  if (screen !== 'ask' || performance.now() - askedAt < 500) return; // the second tap of a double tap is not an answer
  Object.assign(saved, { asked: true, send: yes });
  save();
  settings();
  if (yes) stats.pageview();
  screen = 'over'; // go on from where the player was
  afterAsk();
}
function settings() {
  document.querySelector(`[name=world][value=${pick}]`).checked = true;
  const s = state();
  const left = triesLeft();
  $('world-hint').hidden = !isDaily() && !T.hint[world()];
  $('world-hint').textContent = !isDaily() ? T.hint[world()] : left ? `${T.daily.today(today)} ${T.daily.left(left)}.` : `${T.daily.done} ${T.daily.tomorrow(dailyOf(today.day + 1))}.`;
  $('worlds').classList.toggle('fresh', s.tries === 0); // nobody played today's street yet
  const tile = $('tile-daily');
  if (tile) {
    const from = document.querySelector('[value=street] + span img').src; // the English page is in a folder of its own
    tile.querySelector('img').src = from.replace('place-street', `place-${today.world}`);
    tile.querySelector('i').textContent = T.daily.icon[today.twist.name];
    tile.classList.toggle('night', today.twist.name === 'night');
  }
  $('btn-album').textContent = T.album.open(owned(), ALBUM.length);
  $('btn-play').textContent = isDaily() && !left ? T.daily.usual : T.play;
  $('start').classList.toggle('dared', !!duel);
  $('worlds').hidden = !!duel;
  $('dare').hidden = !duel;
  if (duel) $('btn-play').setAttribute('aria-describedby', 'dare');
  else $('btn-play').removeAttribute('aria-describedby');
  if (duel) $('dare-score').textContent = T.duel.dare(duel);
  for (const b of document.querySelectorAll('[data-solo]')) b.hidden = !duel;
  const score = best();
  const lines = isDaily() ? friend() > score ? [T.daily.friend(friend())] : [score && T.best(score), state().best && T.daily.best(state().best), saved.days > 1 && T.daily.days(saved.days)] : [score && !duel && T.best(score), !duel && stars(saved.missions) && T.missions.stars(stars(saved.missions))];
  $('start-best').textContent = lines.filter(Boolean).join(' · ');
  $('easy-hint').hidden = !saved.easy;
  $('install-hint').hidden = true;
  audio.setMuted(!saved.sound);
  for (const b of document.querySelectorAll('[data-toggle]')) {
    const on = saved[b.dataset.toggle];
    b.classList.toggle('on', on);
    if ('icon' in b.dataset) b.setAttribute('aria-label', T[b.dataset.toggle](on));
    else b.textContent = T[b.dataset.toggle](on);
  }
}

// People stroll by behind the first screen.
function liveStreet(dt) {
  step(game, dt);
  game.quiet = 0; // no police before the round starts
  game.events.length = 0;
}

// The washing line follows the picture behind it: its size, and where our building ends.
const laundry = createLaundry($('laundry'), { sign: T.sign, rtl: document.documentElement.dir === 'rtl', calm });
let hung = '';
function hang(dt) {
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  const wall = renderer.toScreen(222, 0).x;
  const ledge = renderer.toScreen(300, 0).x; // the arm of the thrower ends about here
  const key = `${w}x${h} ${side.right} ${Math.round(wall)}`;
  if (key !== hung) {
    hung = key;
    const from = (x) => Math.max(0, Math.round(side.right ? w - x : x));
    const bottom = laundry.layout(w, h, Math.max(from(wall), h <= 320 ? 180 : 0), side.right);
    $('start').style.setProperty('--rope', `${Math.round(bottom)}px`);
    $('start').style.setProperty('--house', `${from(ledge)}px`);
  }
  if (!dialogs.some((d) => d.open)) laundry.step(dt, () => renderer.toScreen(262, 200), () => renderer.onEvent({ type: 'throw' }, game));
}

let resized = false;
function frame(now) {
  if (resized) renderer.resize(); // just before drawing, so turning the phone shows no empty picture
  resized = false;
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  if (screen === 'start' && !calm.matches) liveStreet(dt);
  freeze = Math.max(0, freeze - dt);
  if (screen === 'play' && freeze <= 0) {
    pending += dt * (saved.easy ? EASY_PACE : 1);
    while (pending >= STEP && !game.over) {
      step(game, STEP);
      pending -= STEP;
    }
    for (const e of game.events.splice(0)) handle(e);
    if (screen === 'play') heartbeat(dt);
    if (screen === 'play' && game.offer) openCards();
  }
  if (screen !== 'pause' && screen !== 'cards') toastT = Math.max(0, toastT - dt);
  $('toast').classList.toggle('on', toastT > 0 && screen === 'play');
  const example = teach(dt);
  renderer.draw(game, screen === 'pause' || screen === 'cards' || freeze > 0 ? 0 : dt, screen === 'play' ? input.aim() ?? example : null, screen !== 'start' && !saved.easy); // accessible mode taps on people: it has to see all of them
  if (screen !== 'start') hud();
  else hang(dt);
  escapePanel();
  requestAnimationFrame(frame);
}

for (let i = 0; i < MOST_EGGS; i++) $('carton').append(document.createElement('i'));
$('btn-play').addEventListener('click', newRound);
$('btn-again').addEventListener('click', askFirst(newRound));
$('btn-ask-yes').addEventListener('click', () => answer(true));
$('btn-ask-no').addEventListener('click', () => answer(false));
$('btn-share').addEventListener('click', share);
$('btn-restart').addEventListener('click', newRound);
$('btn-daily').addEventListener('click', askFirst(() => {
  pick = 'daily';
  settings();
  newRound();
}));
for (const b of document.querySelectorAll('[data-solo]')) b.addEventListener('click', askFirst(usualGame));
for (const b of document.querySelectorAll('[data-home]')) b.addEventListener('click', askFirst(home));
$('btn-special').addEventListener('click', () => {
  if (screen === 'play') arm(game);
  canvas.focus({ preventScroll: true });
});

addEventListener('hashchange', () => location.reload()); // another challenge opened in this tab
for (const a of document.querySelectorAll('a[hreflang]')) a.addEventListener('click', () => (a.hash = location.hash)); // a friend's link keeps working in the other language
cardButtons.forEach((b, i) => b.addEventListener('click', () => pickCard(i)));
$('btn-resume').addEventListener('click', resume);
$('btn-pause').addEventListener('click', pause);
$('btn-up').addEventListener('click', () => run('up'));
$('btn-down').addEventListener('click', () => run('down'));
$('btn-heli').addEventListener('click', () => run('heli'));
$('carton').addEventListener('click', () => {
  if (screen !== 'play') return;
  startReload(game);
  canvas.focus({ preventScroll: true });
});
for (const r of document.querySelectorAll('[name=world]')) {
  r.addEventListener('change', () => {
    pick = r.value;
    if (!isDaily()) {
      saved.world = r.value;
      save();
    }
    settings();
    game = stroll();
    renderer.reset();
  });
}
// Safari does not focus a tapped button, and a closing window gives the focus back to whoever had it.
for (const id of ['btn-settings', 'btn-album']) $(id).addEventListener('click', () => $(id).focus({ preventScroll: true }));
$('btn-settings').addEventListener('click', () => $('settings').showModal());
$('btn-settings-close').addEventListener('click', () => $('settings').close());
$('btn-album').addEventListener('click', openAlbum);
$('btn-album-close').addEventListener('click', () => $('album').close());
for (const d of dialogs) d.addEventListener('click', (e) => e.target === d && d.close()); // a tap beside it
for (const b of document.querySelectorAll('[data-toggle]')) b.addEventListener('click', () => toggle(b.dataset.toggle));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'play') pause();
  // Left open overnight: the first screen moves on to the new street.
  if (document.hidden || screen !== 'start' || dayOf(new Date()) === today.day) return;
  today = dailyOf(dayOf(new Date()));
  settings();
  game = stroll();
  renderer.reset();
});
addEventListener('pagehide', leftRound);
// The frame around the street shows keyboard players where the focus is.
addEventListener('keydown', () => document.documentElement.classList.add('kb'));
addEventListener('pointerdown', () => document.documentElement.classList.remove('kb'));
new ResizeObserver(() => (resized = true)).observe(canvas);

sideButtons(document.querySelectorAll('[data-side]'), (right) => {
  if (isDaily()) settings(); // which way the wind blows
  return T.side(right);
});
keepOffline(() => screen === 'start' && !dialogs.some((d) => d.open));
// Playing together needs a connection; everything else here does not.
const offerTogether = () => ($('btn-together').hidden = !navigator.onLine || !APP.together);
offerTogether();
for (const e of ['online', 'offline']) addEventListener(e, offerTogether);
installButton($('btn-install'), (how) => {
  $('install-hint').textContent = T.install[how];
  $('easy-hint').hidden = true; // one explanation at a time fits a phone
  $('install-hint').hidden = false;
});
settings();
renderer.resize();
show('start');
stats.pageview();
countVisit(APP);
requestAnimationFrame(frame);

// Lets automated checks on this machine read and drive the round.
globalThis.__eggOops?.ready(); // up and running: no "did not start" report

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  globalThis.__egg = {
    toScreen: renderer.toScreen,
    get game() {
      return game;
    },
  };
  // Trying the cupboard on this computer without playing for it first.
  if (location.hash === '#open-cupboard') {
    saved.total = Math.max(saved.total, SPECIALS.sticky.opens);
    save();
    history.replaceState(null, '', location.pathname);
    settings();
  }
}
