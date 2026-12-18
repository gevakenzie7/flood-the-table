// The 48-card pool: 4 suits x 12 ranks. Each suit is one verb, told apart by
// colour AND shape, and its numbers grow with rank so cost stays readable.
export const SUITS = {
  ember: { name: 'Ember', shape: '▲', color: '#e4572e', verb: 'Burn' },
  tide:  { name: 'Tide',  shape: '●', color: '#1d7fb8', verb: 'Ward' },
  grove: { name: 'Grove', shape: '■', color: '#2e9e5b', verb: 'Venom' },
  gale:  { name: 'Gale',  shape: '★', color: '#7b4fc9', verb: 'Gust' },
};

const RANK_LABEL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const TIER_WORD = ['Spark', 'Nudge', 'Jab', 'Strike', 'Surge', 'Blast',
  'Tempest', 'Maelstrom', 'Cataclysm', 'Champion', 'Sovereign', 'Worldbreaker'];

export function cardEffect(suit, rank) {
  if (suit === 'ember') return { damage: 5 + rank };
  if (suit === 'tide') return { block: 4 + rank, draw: rank >= 9 ? 1 : 0 };
  if (suit === 'grove') return { poison: 3 + Math.ceil(rank / 2), block: Math.ceil(rank / 3) };
  return { damage: 3 + Math.ceil(rank * 0.8), draw: 1, tideDown: 2 };
}

export function effectText(card) {
  const e = card.effect;
  const parts = [];
  if (e.damage) parts.push(`Deal ${e.damage} damage`);
  if (e.block) parts.push(`Gain ${e.block} block`);
  if (e.poison) parts.push(`Apply ${e.poison} poison`);
  if (e.draw) parts.push(`Draw ${e.draw}`);
  if (e.tideDown) parts.push(`Tide −${e.tideDown}`);
  return parts.join('. ') + '.';
}

export function makeCard(suit, rank) {
  return {
    id: `${suit}-${rank}`,
    suit, rank,
    label: RANK_LABEL[rank - 2],
    name: `${TIER_WORD[rank - 2]} of ${SUITS[suit].name}`,
    cost: rank <= 5 ? 1 : rank <= 9 ? 2 : 3,
    effect: cardEffect(suit, rank),
  };
}

export const CARD_POOL = Object.keys(SUITS).flatMap(
  (suit) => Array.from({ length: 12 }, (_, i) => makeCard(suit, i + 2)));

export function starterDeck() {
  const picks = [
    ['ember', 4], ['ember', 5], ['ember', 7], ['tide', 4], ['tide', 6], ['tide', 8],
    ['grove', 5], ['grove', 7], ['gale', 4], ['gale', 6], ['ember', 9], ['tide', 10],
  ];
  return picks.map(([suit, rank]) => makeCard(suit, rank));
}
