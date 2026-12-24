// Three missions wait in every round, the easy ones first. A finished one counts at once,
// adds points to the cupboard and makes room for the next one in the next round.
// They never touch the round's own score, so records and challenges stay fair.
import { WORLD, RULES } from './config.js';

export const REWARD = 250; // points for the cupboard
const FAR = WORLD.handX + 3 * RULES.distanceStep; // where a hit pays four times

const hits = (test) => (t, e, g) => e.type === 'hit' && test(e, g) && t + 1;
const stat = (name) => (t, e, g) => g.stats[name];
// need: how much in one round. count(so far, event, game): the new amount, or anything falsy for no change.
// where: only in these places.
export const MISSIONS = Object.freeze([
  { id: 'hits', need: 12, count: stat('hits') },
  { id: 'calls', need: 2, count: stat('callsStopped') },
  { id: 'granny', need: 2, count: hits((e) => e.who === 'granny') },
  { id: 'trick', need: 2, count: stat('tricks'), where: ['market', 'beach'] },
  { id: 'far', need: 4, count: hits((e) => e.x >= FAR) },
  { id: 'birds', need: 3, count: (t, e) => e.type === 'pop' && e.kind === 'bird' && t + 1, where: ['street', 'market'] },
  { id: 'gulls', need: 2, count: stat('gulls'), where: ['beach'] },
  { id: 'streak', need: 5, count: stat('bestStreak') },
  { id: 'police', need: 3, count: stat('police') },
  { id: 'drones', need: 2, count: stat('drones') },
  { id: 'escape', need: 1, count: stat('escapes') },
  { id: 'plane', need: 1, count: stat('planes') },
  { id: 'hush', need: 2, count: stat('hushes'), where: ['beach'] },
  { id: 'frozen', need: 4, count: hits((e, g) => g.frozen > 0 && e.kind !== 'ice') },
  { id: 'boss', need: 1, count: stat('bosses') },
  { id: 'heli', need: 1, count: stat('helis') },
  { id: 'jumpers', need: 3, count: hits((e) => e.who === 'jumper' && e.up > 25) },
  { id: 'courier', need: 2, count: hits((e) => e.who === 'courier') },
  { id: 'dragon', need: 1, count: (t, e, g) => !g.stats.burned && g.stats.dragons },
  { id: 'detective', need: 1, count: hits((e) => e.who === 'detective') },
  { id: 'level', need: 12, count: (t, e, g) => g.level },
]);

// What the device remembers: how many times each one was finished. Anything odd is dropped.
export function finished(saved) {
  const ok = (n) => Number.isSafeInteger(n) && n > 0 && n < 1e6;
  return Object.fromEntries(MISSIONS.filter(({ id }) => ok(saved?.[id])).map(({ id }) => [id, saved[id]]));
}
export const stars = (done) => Object.values(done).reduce((sum, n) => sum + n, 0);

// Three for this place: never finished before the others, then from the start again.
export const pickMissions = (done, world) =>
  MISSIONS.filter((m) => !m.where || m.where.includes(world))
    .sort((a, b) => (done[a.id] ?? 0) - (done[b.id] ?? 0)) // the order above decides between equals
    .slice(0, 3)
    .map(({ id, need }) => ({ id, need, have: 0 }));

// One event of the round. Returns the missions it has just finished.
export function progress(list, e, g) {
  return list.filter((m) => {
    if (m.have >= m.need) return false;
    m.have = Math.min(m.need, MISSIONS.find((x) => x.id === m.id).count(m.have, e, g) || m.have);
    return m.have >= m.need;
  });
}
