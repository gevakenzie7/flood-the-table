// Combat rules. One distinctive mechanism: every card YOU play raises the
// tide by 1; at 12 the table floods — the cheapest card in each open hand is
// washed away, the soaked opponent takes 8, and you gain 1 energy.
import { CARD_POOL, makeCard, starterDeck } from './cards.js';
import { OPPONENTS } from './opponents.js';

export const TIDE_MAX = 12;
export const FLOOD_DAMAGE = 8;
export const TOTAL_FLOORS = 10;

export function seededRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newRun(seed) {
  const rng = seededRng(seed);
  const climbers = shuffled(OPPONENTS.slice(0, 11), rng).slice(0, 9);
  const state = {
    screen: 'title', seed, rng,
    floor: 1, ladder: [...climbers, OPPONENTS[11]],
    player: { hp: 90, maxHp: 90, block: 0, energy: 3, poison: 0 },
    deck: starterDeck(), drawPile: [], hand: [], discard: [],
    enemy: null, tide: 2, turn: 1, log: [],
    stats: { played: 0, floods: 0, washed: 0, floorsCleared: 0 },
    reward: [], busy: false, lastEvent: '',
  };
  return state;
}

function log(state, line) {
  state.log = [...state.log.slice(-4), line];
}

export function startFloor(state) {
  const foe = state.ladder[state.floor - 1];
  state.enemy = {
    ...foe, maxHp: foe.hp, block: 0, poison: 0, hand: [],
  };
  state.drawPile = shuffled(state.deck, state.rng);
  state.hand = []; state.discard = [];
  state.tide = 2; state.turn = 1;
  state.player.block = 0; state.player.poison = 0;
  drawCards(state, 5);
  dealEnemyHand(state);
  state.player.energy = 3;
  state.screen = 'combat';
  log(state, `Floor ${state.floor}/${TOTAL_FLOORS}: ${foe.name} — ${foe.title}.`);
  log(state, 'Their 3 cards are face-up. Read them, then answer.');
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 8) return;
    if (state.drawPile.length === 0) {
      if (state.discard.length === 0) return;
      state.drawPile = shuffled(state.discard, state.rng);
      state.discard = [];
      log(state, 'Discard reshuffled into the draw pile.');
    }
    state.hand.push(state.drawPile.pop());
  }
}

function dealEnemyHand(state) {
  const foe = state.enemy;
  foe.hand = Array.from({ length: 3 }, () => {
    const suit = foe.suits[Math.floor(state.rng() * foe.suits.length)];
    const rank = 2 + Math.floor(state.rng() * (2 + state.floor * 0.5));
    return makeCard(suit, Math.min(13, rank));
  });
}

function hurt(target, amount) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  target.hp -= amount - blocked;
  return amount - blocked;
}

export function flood(state) {
  state.stats.floods++;
  const wash = (hand, who) => {
    if (hand.length === 0) return;
    let cheapest = 0;
    hand.forEach((card, i) => { if (card.cost < hand[cheapest].cost) cheapest = i; });
    const [gone] = hand.splice(cheapest, 1);
    state.stats.washed++;
    if (who === 'you') state.discard.push(gone);
    log(state, `FLOOD! ${gone.name} washed out of ${who === 'you' ? 'your' : 'their'} hand.`);
  };
  wash(state.hand, 'you');
  wash(state.enemy.hand, 'them');
  const soaked = hurt(state.enemy, FLOOD_DAMAGE);
  state.player.energy += 1;
  state.tide = 4;
  state.lastEvent = 'flood';
  log(state, `Soaked for ${soaked}. You gain +1 energy. Tide falls to 4.`);
}

function applyEffect(state, card, fromPlayer) {
  const e = card.effect;
  const self = fromPlayer ? state.player : state.enemy;
  const other = fromPlayer ? state.enemy : state.player;
  if (e.damage) {
    const dealt = hurt(other, e.damage);
    log(state, `${fromPlayer ? 'You play' : 'They play'} ${card.name}: ${dealt} damage${dealt < e.damage ? ` (${e.damage - dealt} blocked)` : ''}.`);
  }
  if (e.block) { self.block += e.block; log(state, `${card.name}: +${e.block} block.`); }
  if (e.poison) { other.poison += e.poison; log(state, `${card.name}: ${e.poison} poison applied.`); }
  if (e.draw && fromPlayer) drawCards(state, e.draw);
  if (e.tideDown && fromPlayer) state.tide = Math.max(0, state.tide - e.tideDown);
}

export function playCard(state, index) {
  if (state.screen !== 'combat' || state.busy) return false;
  const card = state.hand[index];
  if (!card || card.cost > state.player.energy) return false;
  state.hand.splice(index, 1);
  state.player.energy -= card.cost;
  state.stats.played++;
  state.lastEvent = 'play';
  applyEffect(state, card, true);
  state.discard.push(card);
  state.tide += 1;
  if (state.enemy.hp > 0 && state.tide >= TIDE_MAX) flood(state);
  checkFloorEnd(state);
  return true;
}

export function endTurn(state) {
  if (state.screen !== 'combat' || state.busy) return [];
  state.discard.push(...state.hand);
  state.hand = [];
  const steps = [];
  // Poison ticks on the enemy as their turn begins.
  if (state.enemy.poison > 0) {
    state.enemy.hp -= state.enemy.poison;
    steps.push(`Poison ticks: ${state.enemy.name} takes ${state.enemy.poison}.`);
    state.enemy.poison = Math.max(0, state.enemy.poison - 1);
  }
  if (state.enemy.hp <= 0) { checkFloorEnd(state); return steps; }
  state.enemy.block = 0;
  for (const card of [...state.enemy.hand]) {
    applyEffect(state, card, false);
    steps.push(`${state.enemy.name} plays ${card.name}.`);
    if (state.player.hp <= 0) break;
  }
  state.enemy.hand = [];
  if (state.player.hp <= 0) { checkFloorEnd(state); return steps; }
  dealEnemyHand(state);
  state.turn++;
  state.player.block = 0;
  if (state.player.poison > 0) {
    state.player.hp -= state.player.poison;
    log(state, `Poison ticks: you take ${state.player.poison}.`);
    state.player.poison = Math.max(0, state.player.poison - 1);
  }
  state.player.energy = 3;
  drawCards(state, 5);
  state.lastEvent = 'turn';
  checkFloorEnd(state);
  return steps;
}

export function checkFloorEnd(state) {
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.screen = 'loss';
    return;
  }
  if (state.enemy && state.enemy.hp <= 0) {
    state.enemy.hp = 0;
    state.stats.floorsCleared = state.floor;
    if (state.floor >= TOTAL_FLOORS) {
      state.screen = 'win';
      return;
    }
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 10);
    log(state, 'Floor cleared: you catch your breath on dry wood, +10 HP.');
    state.reward = shuffled(CARD_POOL, state.rng).slice(0, 3);
    state.screen = 'reward';
  }
}

export function takeReward(state, index) {
  if (state.screen !== 'reward') return;
  if (index >= 0 && state.reward[index]) {
    state.deck.push(state.reward[index]);
    log(state, `${state.reward[index].name} joins your deck (${state.deck.length} cards).`);
  } else {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 12);
    log(state, 'You rest on a dry chair: +12 HP.');
  }
  state.floor++;
  startFloor(state);
}
