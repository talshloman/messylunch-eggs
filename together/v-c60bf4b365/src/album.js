// The album: everybody an egg can hit. The first hit puts them in, and every hit is counted.
// Rare passers-by only look different: they walk and score like anybody else, so rounds stay fair.
import { WORLDS } from './config.js';

const EVERYWHERE = Object.keys(WORLDS);
export const ALBUM = Object.freeze([
  ...['walker', 'granny', 'suit', 'police', 'guard', 'courier', 'dog', 'neighbor', 'jumper', 'detective', 'boss'].map((id) => ({ id })),
  ...['bird', 'gull', 'drone', 'plane', 'dragon'].map((id) => ({ id, air: true })),
  // share: how many of the usual passers-by are this one
  { id: 'clown', rare: 0.014, where: ['street'] },
  { id: 'robot', rare: 0.014, where: ['street'] },
  { id: 'wizard', rare: 0.014, where: ['market'] },
  { id: 'king', rare: 0.014, where: ['market'] },
  { id: 'diver', rare: 0.014, where: ['beach'] },
  { id: 'pirate', rare: 0.014, where: ['beach'] },
  { id: 'alien', rare: 0.006, where: EVERYWHERE },
  { id: 'gold', rare: 0.003, where: EVERYWHERE },
]);

// roll: 0..1, the same for the same street. '' for almost everybody.
export function rareOf(world, roll) {
  for (const { id, rare, where } of ALBUM) {
    if (!rare || !where.includes(world)) continue;
    roll -= rare;
    if (roll < 0) return id;
  }
  return '';
}

// Who an event of the round adds: an id of the album, or nothing.
export function metIn(e, world) {
  const id = e.type === 'hit' ? e.rare || (e.who === 'police' && world === 'beach' ? 'guard' : e.who) : e.type === 'pop' ? e.kind : '';
  return ALBUM.some((a) => a.id === id) ? id : '';
}

// What the device remembers: how many times each was hit. Anything odd is dropped.
export function album(saved) {
  const ok = (n) => Number.isSafeInteger(n) && n > 0;
  return Object.fromEntries(ALBUM.filter(({ id }) => ok(saved?.[id])).map(({ id }) => [id, Math.min(saved[id], 1e6)]));
}
