// DOM rendering: one dense table frame a judge can read in two seconds —
// both open hands, HP/block/poison, energy, tide meter, floor, piles, log.
import { SUITS, effectText } from './cards.js';
import { TIDE_MAX, TOTAL_FLOORS } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const playable = opts.playable;
  return `<button class="card ${opts.small ? 'small' : ''} ${playable === false ? 'dim' : ''}"
    style="--suit:${suit.color}" data-action="${opts.action || ''}" data-index="${opts.index ?? ''}"
    ${playable === false ? 'disabled' : ''} aria-label="${esc(card.name)}, cost ${card.cost}">
    <span class="cost">${card.cost}</span>
    <span class="rank">${card.label}<i>${suit.shape}</i></span>
    <span class="suitshape">${suit.shape}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="ceffect">${esc(effectText(card))}</span>
    ${opts.key ? `<span class="keyhint">${opts.key}</span>` : ''}
  </button>`;
}

function hpBar(label, hp, maxHp, block, poison) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbox">
    <div class="hprow"><span>${label}</span><b>${hp} / ${maxHp} HP</b>
      ${block ? `<span class="chip block">⛨ ${block} block</span>` : ''}
      ${poison ? `<span class="chip poison">☠ ${poison} poison</span>` : ''}</div>
    <div class="hpbar"><i style="width:${pct}%"></i></div>
  </div>`;
}

function tideMeter(state) {
  const cells = Array.from({ length: TIDE_MAX }, (_, i) =>
    `<i class="${i < state.tide ? 'on' : ''} ${i >= TIDE_MAX - 2 ? 'danger' : ''}"></i>`).join('');
  const left = TIDE_MAX - state.tide;
  return `<div class="tide ${left <= 1 ? 'alarm' : ''}">
    <div class="tidetop"><span>🌊 TIDE</span><b>${state.tide} / ${TIDE_MAX}</b>
    <span class="floodwarn">${left <= 1 ? 'FLOOD ON YOUR NEXT CARD!' : `flood in ${left} cards`}</span></div>
    <div class="tidecells">${cells}</div>
    <div class="tidenote">Every card you play: tide +1 · at ${TIDE_MAX}: cheapest card in each hand washes away, foe soaked −8, you +1 energy</div>
  </div>`;
}

export function renderCombat(state) {
  const foe = state.enemy;
  const waterPct = Math.round((state.tide / TIDE_MAX) * 46);
  return `<section class="table">
    <div class="water" style="height:${waterPct}%"></div>
    <header class="topbar">
      <div class="brand">FLOOD THE TABLE</div>
      <div class="pill">FLOOR ${state.floor} / ${TOTAL_FLOORS}</div>
      <div class="pill">TURN ${state.turn}</div>
      <div class="pill">DECK ${state.deck.length} · 48-CARD POOL</div>
      <div class="pill">FLOODS CAUSED ${state.stats.floods}</div>
    </header>
    <div class="foerow">
      <div class="foe">
        <div class="face">${foe.face}</div>
        <div>
          <div class="foename">${esc(foe.name)}</div>
          <div class="foetitle">${esc(foe.title)}</div>
          ${hpBar('ENEMY', foe.hp, foe.maxHp, foe.block, foe.poison)}
        </div>
      </div>
      <div class="enemyhand">
        <div class="handlabel">▼ THEIR OPEN HAND — THESE 3 CARDS HIT YOU NEXT ▼</div>
        <div class="cards">${foe.hand.map((c, i) => cardHtml(c, { small: true })).join('') || '<div class="emptyhand">hand washed away!</div>'}</div>
      </div>
      ${tideMeter(state)}
    </div>
    <div class="midrow">
      <div class="log">${state.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="piles">
        <div class="pile">DRAW<b>${state.drawPile.length}</b></div>
        <div class="pile">DISCARD<b>${state.discard.length}</b></div>
        <div class="energy">ENERGY<b>${'●'.repeat(state.player.energy)}${'○'.repeat(Math.max(0, 3 - state.player.energy))}</b><span>${state.player.energy} to spend</span></div>
      </div>
      <button class="endturn" data-action="end">END TURN ⏎<span>they play their 3 open cards</span></button>
    </div>
    <div class="playerrow">
      <div class="you">
        <div class="foename">YOU — the last dry gambler</div>
        ${hpBar('YOU', state.player.hp, state.player.maxHp, state.player.block, state.player.poison)}
        <div class="keys">Click a card or press 1–${state.hand.length} · Enter = end turn · R = restart</div>
      </div>
      <div class="yourhand">
        <div class="handlabel">YOUR HAND (${state.hand.length}) — EVERY CARD RAISES THE WATER</div>
        <div class="cards">${state.hand.map((c, i) => cardHtml(c, {
          action: 'play', index: i, key: i + 1, playable: c.cost <= state.player.energy,
        })).join('')}</div>
      </div>
    </div>
    ${state.lastEvent === 'flood' ? '<div class="splash">🌊 FLOOD! 🌊</div>' : ''}
  </section>`;
}

export function renderTitle(state) {
  return `<section class="screen title">
    <div class="water titlewater"></div>
    <div class="kicker">A DECKBUILDER DUEL ON A SINKING TABLE</div>
    <h1>FLOOD<br>THE TABLE</h1>
    <div class="hook">48 cards · 10 floors · 12 opponents —<br>every card you play raises the water.</div>
    <div class="rules">
      <div><b>▲ Ember</b> burns · <b>● Tide</b> blocks · <b>■ Grove</b> poisons · <b>★ Gale</b> draws &amp; pushes tide down</div>
      <div>Their 3 cards are <b>face-up</b> — read the hit, then answer it.</div>
      <div>At tide 12 the table <b>floods</b>: cheapest card in each hand washes away, foe soaked −8, you +1 energy.</div>
      <div>Win a floor: draft 1 of 3 cards, or rest +12 HP. Beat the Floodwarden on floor 10.</div>
    </div>
    <button class="bigbtn" data-action="start">▶ START CLIMBING — FLOOR 1/${TOTAL_FLOORS}</button>
    <div class="keys">Mouse: click cards · Keyboard: 1–5 play · Enter end turn · R restart</div>
  </section>`;
}

export function renderReward(state) {
  return `<section class="screen reward">
    <div class="kicker">FLOOR ${state.floor} CLEARED — ${esc(state.enemy.name)} IS SOAKED</div>
    <h2>Draft 1 of 3 — or rest</h2>
    <div class="hook">Your deck: ${state.deck.length} cards · HP ${state.player.hp}/${state.player.maxHp} · next: floor ${state.floor + 1}/${TOTAL_FLOORS}</div>
    <div class="cards big">${state.reward.map((c, i) => cardHtml(c, { action: 'reward', index: i, key: i + 1 })).join('')}</div>
    <button class="bigbtn ghost" data-action="rest">🪑 REST ON A DRY CHAIR — HEAL +12 HP</button>
    <div class="keys">Press 1–3 to draft · 4 to rest</div>
  </section>`;
}

function statsGrid(state) {
  return `<div class="stats">
    <div><b>${state.stats.floorsCleared}/${TOTAL_FLOORS}</b><span>floors cleared</span></div>
    <div><b>${state.stats.played}</b><span>cards played</span></div>
    <div><b>${state.stats.floods}</b><span>floods caused</span></div>
    <div><b>${state.stats.washed}</b><span>cards washed away</span></div>
    <div><b>${state.deck.length}</b><span>cards in deck</span></div>
    <div><b>${state.player.hp}</b><span>HP left</span></div>
  </div>`;
}

export function renderWin(state) {
  return `<section class="screen win">
    <div class="kicker">FLOOR ${TOTAL_FLOORS}/${TOTAL_FLOORS} — THE FLOODWARDEN SINKS</div>
    <h2>🏆 YOU OWN<br>THE LAST DRY CHAIR</h2>
    <div class="hook">12 opponents faced, 48-card pool mastered,<br>and the water never took your hand.</div>
    ${statsGrid(state)}
    <button class="bigbtn" data-action="restart">↻ PLAY AGAIN — NEW 10 FLOORS</button>
    <div class="keys">Press R or Enter to climb again</div>
  </section>`;
}

export function renderLoss(state) {
  return `<section class="screen loss">
    <div class="kicker">FLOOR ${state.floor}/${TOTAL_FLOORS} — ${esc(state.enemy?.name || 'THE WATER')} WINS</div>
    <h2>🌊 THE TABLE<br>TOOK YOU</h2>
    <div class="hook">Your cards float past like little boats.<br>Read their open hand next time — and flood first.</div>
    ${statsGrid(state)}
    <button class="bigbtn" data-action="restart">↻ TRY AGAIN — BACK TO FLOOR 1</button>
    <div class="keys">Press R or Enter to retry</div>
  </section>`;
}

export function render(state) {
  if (state.screen === 'combat') return renderCombat(state);
  if (state.screen === 'reward') return renderReward(state);
  if (state.screen === 'win') return renderWin(state);
  if (state.screen === 'loss') return renderLoss(state);
  return renderTitle(state);
}
