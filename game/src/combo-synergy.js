// Combo chains and suit synergy: the heart of every hand decision.
// Three ways to chain: same-suit runs, ascending costs, and rainbow
// hands that touch all four suits. The meter turns chains into damage.

export function countSuits(cards) {
  const counts = { sun: 0, wave: 0, leaf: 0, star: 0 };
  for (const card of cards) counts[card.suit] = (counts[card.suit] || 0) + 1;
  return counts;
}

export function longestSuitRun(cards) {
  const counts = countSuits(cards);
  return Math.max(0, ...Object.values(counts));
}

export function ascendingCostChain(cards) {
  if (cards.length < 2) return cards.length;
  const costs = cards.map((c) => c.cost).sort((a, b) => a - b);
  let best = 1, run = 1;
  for (let i = 1; i < costs.length; i++) {
    run = costs[i] === costs[i - 1] + 1 ? run + 1 : (costs[i] === costs[i - 1] ? run : 1);
    best = Math.max(best, run);
  }
  return best;
}

export function isRainbowHand(cards) {
  const counts = countSuits(cards);
  return Object.values(counts).every((n) => n >= 1);
}

// Returns the combo reading for the cards played this turn.
export function evaluateCombo(playedThisTurn, relicIds = []) {
  const suitRun = longestSuitRun(playedThisTurn);
  const ladder = ascendingCostChain(playedThisTurn);
  const rainbow = isRainbowHand(playedThisTurn);
  const chainFuel = playedThisTurn.filter((c) => c.ability === 'chain').length;
  let level = 0;
  let label = '';
  if (suitRun >= 3) { level = suitRun; label = 'SUIT CHAIN'; }
  if (ladder >= 3 && ladder >= level) { level = ladder; label = 'LADDER CHAIN'; }
  if (rainbow) { level = Math.max(level, 4); label = 'RAINBOW REGATTA'; }
  if (suitRun >= 4) label = 'GRAND SUIT CHAIN';
  level += chainFuel > 0 && level >= 2 ? chainFuel : 0;
  const lensBoost = relicIds.includes('comet-lens') ? 1.5 : 1;
  const meterGain = Math.round(level * level * 4 * lensBoost);
  const bonusDamage = level >= 2 ? (level - 1) * 3 : 0;
  return { level, label, suitRun, ladder, rainbow, meterGain, bonusDamage,
           active: level >= 2, banner: level >= 2 ? `${label} x${level}! +${bonusDamage}` : '' };
}

export function synergyBadges(playedThisTurn) {
  const counts = countSuits(playedThisTurn);
  const badges = [];
  for (const [suit, n] of Object.entries(counts)) {
    if (n >= 2) badges.push({ suit, count: n, lit: n >= 3, label: `${suit.toUpperCase()} x${n}` });
  }
  if (isRainbowHand(playedThisTurn)) badges.push({ suit: 'rainbow', count: 4, lit: true, label: 'RAINBOW' });
  const ladder = ascendingCostChain(playedThisTurn);
  if (ladder >= 3) badges.push({ suit: 'ladder', count: ladder, lit: true, label: `LADDER ${ladder}` });
  return badges;
}

// Lane bonuses: each lane favours one suit, shown by a big icon.
export const LANES = [
  { id: 'dawn',  name: 'DAWN LANE',  suit: 'sun',  bonus: 3, blurb: 'Sun cards +3 here' },
  { id: 'tide',  name: 'TIDE LANE',  suit: 'wave', bonus: 3, blurb: 'Wave cards +3 here' },
  { id: 'canopy',name: 'CANOPY LANE',suit: 'leaf', bonus: 3, blurb: 'Leaf cards +3 here' },
];

// Preview text for the hand hint: what chain is one card away?
export function comboPreview(playedThisTurn) {
  const counts = countSuits(playedThisTurn);
  const near = Object.entries(counts).find(([, n]) => n === 2);
  if (near) return `One more ${near[0].toUpperCase()} = chain!`;
  if (ascendingCostChain(playedThisTurn) === 2) return 'Extend the cost ladder!';
  return 'Chain suits for bonus damage.';
}

export function lanePower(cards, lane) {
  let total = 0;
  for (const card of cards) {
    total += card.power + (card.bonus || 0) + (card.suit === lane.suit ? lane.bonus : 0);
  }
  return total;
}
