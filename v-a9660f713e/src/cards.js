// Upgrades between levels: pick one of three. In a usual round, and in a challenge that
// came from one: the same street offers the same cards. The daily street stays without them.
import { RULES } from './config.js';

// times: how often a card can be picked in one round
export const CARDS = Object.freeze({
  double: { times: 2, every: [0, 3, 2] }, // every third throw, then every second one, sends two eggs
  quick: { times: 3, share: 0.75 }, // a new carton opens faster
  eggs: { times: 2, more: 2 }, // a bigger carton
  ice: { times: 2, less: 1, least: 4 }, // fewer direct hits for an ice egg
  door: { times: 2, more: 1 }, // whoever is after us stays longer on the stairs
  phone: { times: 2, more: 1 }, // calls to the police take longer
  slip: { times: 2, more: 0.6 }, // officers stay down longer after a hit
  price: { times: 1, share: 0.5 }, // running costs half
  ammo: { times: Infinity, more: 3 }, // more from the cupboard
});
export const MOST_EGGS = RULES.bigCarton.eggs + CARDS.eggs.times * CARDS.eggs.more;

export const count = (g, id) => g.cards?.[id] ?? 0;

// Three different cards that can still be picked. Late in a round there may be fewer.
export function offer(g) {
  const open = Object.keys(CARDS).filter((id) => count(g, id) < CARDS[id].times);
  const picked = [];
  while (open.length && picked.length < 3) picked.push(...open.splice(Math.floor(g.cardRand() * open.length), 1));
  return picked;
}

export function choose(g, id) {
  if (!g.offer?.includes(id)) return false;
  g.offer = null;
  g.cards[id] = count(g, id) + 1;
  if (id === 'eggs') {
    g.carton += CARDS.eggs.more;
    g.eggsLeft = g.carton;
  }
  if (id === 'ice') g.ice.need = Math.max(CARDS.ice.least, g.ice.need - CARDS.ice.less);
  if (id === 'ammo') {
    const kind = g.special ?? 'tomato';
    g.cupboard.push(...Array(CARDS.ammo.more).fill(kind));
    g.special = g.cupboard[0];
    g.specialsLeft = g.cupboard.length;
  }
  g.events.push({ type: 'card', id, times: g.cards[id] });
  return true;
}

// ---------- what the cards change ----------
export const cartonOf = (g) => (g.level >= RULES.bigCarton.from ? RULES.bigCarton.eggs : RULES.eggs) + count(g, 'eggs') * CARDS.eggs.more;
export const reloadTime = (g) => RULES.reloadTime * CARDS.quick.share ** count(g, 'quick');
export const stairsTime = (g, floor) => RULES.stairs[floor] + count(g, 'door') * CARDS.door.more;
export const callTime = (g) => g.rules.callTime + count(g, 'phone') * CARDS.phone.more;
export const slipTime = (g) => RULES.policeSlip * (1 + count(g, 'slip') * CARDS.slip.more);
export const priceOf = (g, extra = 0) => Math.round((g.escapeCost + extra) * (count(g, 'price') ? CARDS.price.share : 1));
export const doubled = (g) => {
  const every = CARDS.double.every[count(g, 'double')];
  return every > 0 && ++g.throws % every === 0;
};
