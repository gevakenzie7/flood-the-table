// Logic tests: node tests.mjs — pool size, flood rule, full auto-run sanity.
import assert from 'node:assert';
import { CARD_POOL } from './game/src/cards.js';
import { OPPONENTS } from './game/src/opponents.js';
import { endTurn, newRun, playCard, startFloor, takeReward } from './game/src/engine.js';

assert.equal(CARD_POOL.length, 48, 'pool is 4 suits x 12 ranks');
assert.equal(new Set(CARD_POOL.map((c) => c.id)).size, 48, 'pool ids unique');
assert.equal(OPPONENTS.length, 12, '12 opponents');

const s = newRun(42);
assert.equal(s.ladder.length, 10, '10 floors');
assert.equal(s.ladder[9].name, 'THE FLOODWARDEN', 'boss on floor 10');
startFloor(s);
assert.equal(s.hand.length, 5, 'draw 5');
assert.equal(s.enemy.hand.length, 3, 'enemy open hand 3');
assert.equal(s.player.energy, 3, 'energy 3');

// Flood: tide 11 + one played card -> flood, hands lose cheapest, tide 4.
s.tide = 11;
const foeHandBefore = s.enemy.hand.length;
const cheap = s.hand.findIndex((c) => c.cost <= s.player.energy);
assert.ok(playCard(s, cheap), 'card played');
assert.equal(s.stats.floods, 1, 'flood fired at tide 12');
assert.equal(s.tide, 4, 'tide falls to 4 after flood');
assert.equal(s.enemy.hand.length, foeHandBefore - 1, 'enemy cheapest washed away');

// Auto-play 200 seeded runs: every run must terminate win/loss, no hangs.
let wins = 0;
for (let seed = 1; seed <= 200; seed++) {
  const g = newRun(seed);
  startFloor(g);
  let guard = 0;
  while (g.screen !== 'win' && g.screen !== 'loss' && guard++ < 3000) {
    if (g.screen === 'reward') { takeReward(g, g.player.hp < 30 ? -1 : 0); continue; }
    let idx = -1; let score = -1;
    g.hand.forEach((c, i) => {
      if (c.cost > g.player.energy) return;
      const s = (c.effect.damage || 0) * 2 + (c.effect.poison || 0) * 3 + (c.effect.block || 0);
      if (s > score) { score = s; idx = i; }
    });
    if (idx >= 0) playCard(g, idx);
    else endTurn(g);
  }
  assert.ok(g.screen === 'win' || g.screen === 'loss', `seed ${seed} terminated (${g.screen})`);
  if (g.screen === 'win') wins++;
}
console.log(`all tests pass; smart auto-play wins ${wins}/200 runs`);
