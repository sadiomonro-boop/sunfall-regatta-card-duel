// Deckbuilding between duels: draft 1 of 3 cards, or 1 of 3 relics,
// after every rival. The deck visibly grows across the campaign and
// the draft screen shows exactly what each pick does.

import { CARD_BY_ID, RELICS, draftPoolIds } from './card-catalog.js';

export function rollCardDraft(rng, ownedIds) {
  const pool = draftPoolIds();
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 60) {
    const id = rng.pick(pool);
    if (!picks.includes(id)) picks.push(id);
  }
  // Guarantee one flashy pick so every draft feels like a reward, not homework.
  const legendaries = pool.filter((id) => CARD_BY_ID[id].rarity === 'legendary');
  if (!picks.some((id) => CARD_BY_ID[id].rarity === 'legendary') && rng.nextFloat() < 0.55) {
    picks[2] = rng.pick(legendaries);
  }
  return picks.map((id) => ({ kind: 'card', cardId: id, owned: ownedIds.filter((x) => x === id).length }));
}

export function rollRelicDraft(rng, ownedRelicIds) {
  const available = RELICS.filter((r) => !ownedRelicIds.includes(r.id));
  return rng.sample(available.length >= 3 ? available : RELICS, 3)
    .map((relic) => ({ kind: 'relic', relicId: relic.id, relic }));
}

export function applyDraftPick(state, pick) {
  if (pick.kind === 'card') {
    state.deckIds.push(pick.cardId);
    state.log.push(`Drafted ${CARD_BY_ID[pick.cardId].name} into your deck (${state.deckIds.length} cards)`);
  } else {
    state.relicIds.push(pick.relicId);
    if (pick.relicId === 'pearl-heart') { state.player.maxLife += 10; state.player.life += 10; }
    if (pick.relicId === 'seed-pouch') state.player.life = Math.min(state.player.maxLife, state.player.life + 4);
    state.log.push(`Claimed relic ${pick.relic.name}: ${pick.relic.text}`);
  }
}

// Which suit is the deck hungry for? Draft hints point at the gap.
export function hungriestSuit(deckIds) {
  const suits = { sun: 0, wave: 0, leaf: 0, star: 0 };
  for (const id of deckIds) suits[CARD_BY_ID[id].suit]++;
  return Object.entries(suits).sort((a, b) => a[1] - b[1])[0][0];
}

export function deckSummary(deckIds) {
  const suits = { sun: 0, wave: 0, leaf: 0, star: 0 };
  let totalCost = 0;
  for (const id of deckIds) { suits[CARD_BY_ID[id].suit]++; totalCost += CARD_BY_ID[id].cost; }
  return { size: deckIds.length, suits, avgCost: (totalCost / Math.max(1, deckIds.length)).toFixed(1) };
}
