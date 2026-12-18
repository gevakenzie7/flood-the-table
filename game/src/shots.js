// Deterministic staged states for screenshots (?shot=combat|title|win|loss),
// rendered by the same code paths as real play — never composited images.
import { makeCard } from './cards.js';
import { newRun, startFloor } from './engine.js';

export function stagedState(shot, seed) {
  const state = newRun(seed);
  if (shot === 'title') return state;
  if (shot === 'combat' || shot === 'reward') {
    state.floor = 6;
    startFloor(state);
    state.enemy = {
      name: 'Drowned Duchess', title: 'Her court is underwater', face: '♛',
      hp: 21, maxHp: 48, block: 6, poison: 4,
      hand: [makeCard('ember', 10), makeCard('tide', 9), makeCard('grove', 8)],
    };
    state.player.hp = 34; state.player.block = 9; state.player.energy = 3;
    state.hand = [makeCard('ember', 11), makeCard('tide', 8), makeCard('gale', 7),
      makeCard('grove', 9), makeCard('ember', 5)];
    state.drawPile = state.deck.slice(0, 7);
    state.discard = state.deck.slice(7, 12);
    state.deck = [...state.deck, makeCard('gale', 10), makeCard('ember', 12)];
    state.tide = 11; state.turn = 4;
    state.stats = { played: 17, floods: 2, washed: 4, floorsCleared: 5 };
    state.log = [
      'Floor 6/10: Drowned Duchess — Her court is underwater.',
      'You play Surge of Ember: 8 damage. Tide rises to 10.',
      'Poison ticks: Drowned Duchess takes 4.',
      'Tide 11/12 — your next card FLOODS the table.',
    ];
    if (shot === 'reward') {
      state.screen = 'reward';
      state.reward = [makeCard('ember', 12), makeCard('tide', 11), makeCard('gale', 10)];
    }
    return state;
  }
  if (shot === 'win') {
    state.floor = 10;
    state.screen = 'win';
    state.player.hp = 18;
    state.deck = [...state.deck, ...Array.from({ length: 7 }, (_, i) => makeCard('ember', 6 + i))];
    state.stats = { played: 63, floods: 9, washed: 15, floorsCleared: 10 };
    return state;
  }
  if (shot === 'loss') {
    state.floor = 7;
    startFloor(state);
    state.screen = 'loss';
    state.player.hp = 0;
    state.stats = { played: 41, floods: 5, washed: 9, floorsCleared: 6 };
    return state;
  }
  return null;
}
