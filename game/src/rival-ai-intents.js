// Rival AI with telegraphed intents: the rival always shows its next
// move in a big banner, so every turn is a readable counter decision.
// Boss phases swap the pattern mid-duel.

import { bossPhaseFor } from './campaign-ladder.js';

export const INTENT_LABELS = {
  play:    { icon: 'card',   text: (n) => `plays ${n} card${n > 1 ? 's' : ''} to the lanes` },
  spark:   { icon: 'bolt',   text: (n) => `Spark ${n} straight at you` },
  soak:    { icon: 'drop',   text: (n) => `Soaks your strongest lane -${n}` },
  gust:    { icon: 'wind',   text: () => 'Gusts your best card back to hand' },
  shield:  { icon: 'shield', text: (n) => `raises Shield ${n}` },
  bloom:   { icon: 'flower', text: (n) => `Blooms and heals ${n}` },
  static:  { icon: 'bolt',   text: (n) => `charges Static ${n} on a lane` },
  sunburn: { icon: 'flame',  text: () => 'sets a lane ablaze with Sunburn' },
};

export function planNextIntent(state) {
  const rival = state.rival;
  const phase = bossPhaseFor(rival.def, state.rival.life);
  const pattern = rival.def.pattern;
  const kind = pattern[state.turn % pattern.length];
  const scale = 1 + state.rivalIndex + (phase.enraged ? 1 : 0);
  const amount = kind === 'play' ? Math.min(3, 1 + Math.floor(state.turn / 3))
    : kind === 'spark' ? 2 + scale
    : kind === 'shield' ? 4 + scale
    : kind === 'bloom' ? 3 + scale
    : 2 + scale;
  return { kind, amount, phase,
           banner: `NEXT: ${rival.def.name.split(',')[0]} ${INTENT_LABELS[kind].text(amount)}`,
           counterHint: counterHintFor(kind) };
}

export function counterHintFor(kind) {
  switch (kind) {
    case 'gust': return 'Counter: spread power across lanes';
    case 'soak': return 'Counter: do not stack one lane';
    case 'spark': return 'Counter: raise Shield or heal';
    case 'shield': return 'Counter: chain a combo to burst through';
    case 'sunburn': return 'Counter: win that lane fast';
    case 'static': return 'Counter: play cheap cards there first';
    case 'bloom': return 'Counter: press damage before they heal';
    case 'play': return 'Counter: contest the lane they must flip';
    default: return 'Counter: out-power the lane they contest';
  }
}

// Picks the lane the rival contests: weakest player lane it can flip.
export function chooseRivalLane(state, lanePowers) {
  let best = 0, bestScore = -Infinity;
  lanePowers.forEach((power, i) => {
    const score = -Math.abs(power.player - power.rival) + (power.rival >= power.player ? 4 : 0);
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

// How threatening is this intent, 1 (mild) to 5 (answer it now)?
export function intentThreatLevel(intent) {
  if (!intent) return 1;
  const base = { gust: 4, sunburn: 4, spark: 3, soak: 3, static: 2, shield: 2, bloom: 2, play: 3 }[intent.kind] || 2;
  return Math.min(5, base + (intent.amount >= 6 ? 1 : 0));
}

export function rivalDeckIds(rivalDef, catalog, rng) {
  const pool = catalog.filter((c) => rivalDef.suits.includes(c.suit) && c.rarity !== 'legendary');
  const deck = [];
  for (let i = 0; i < 18; i++) deck.push(rng.pick(pool).id);
  if (rivalDef.boss) deck.push('corona-queen', 'aurora-stag');
  return rng.shuffle(deck);
}
