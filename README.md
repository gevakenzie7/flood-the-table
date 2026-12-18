# Flood the Table — 48 Cards, 10 Floors, Every Card You Play Raises the Water

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gevakenzie7/flood-the-table/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gevakenzie7/flood-the-table/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A deckbuilder duel on a sinking table, built for the make.fun Best Card Game
bounty ($100, 50 places, free entry).

- **48-card pool** (4 suits × 12 ranks): ▲ Ember burns, ● Tide blocks,
  ■ Grove poisons, ★ Gale draws and pushes the tide down.
- **10 floors, 12 opponents**, the Floodwarden last.
- **Their 3 cards are face-up** — read the incoming hit, then answer it.
- **The tide is the weapon**: every card you play raises it by 1; at 12 the
  table floods — the cheapest card in each open hand washes away, the soaked
  opponent takes 8, and you gain 1 energy.
- Win a floor: draft 1 of 3 cards, or rest +12 HP.

Play: `node serve.ts`, then open http://localhost:8080 — mouse clicks, or
keyboard 1–5 to play, Enter to end turn, R to restart. No network, no build
step, no library. Tests: `node tests.mjs`.
