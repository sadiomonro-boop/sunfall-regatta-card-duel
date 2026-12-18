// The battle engine: turns, energy, lanes, abilities, combo payout,
// rival intent resolution, duel win/loss and campaign flow. Pure state
// transitions — rendering and sound subscribe to the events it emits.

import { CARD_CATALOG, makeCardInstance, starterDeckIds } from './card-catalog.js';
import { LANES, evaluateCombo, lanePower } from './combo-synergy.js';
import { absorbWithShield, applyLaneStatus, emptyLaneStatuses, laneStatusPowerDelta, tickLaneStatuses } from './status-effects.js';
import { rivalAt, rewardForRival, bossPhaseFor } from './campaign-ladder.js';
import { planNextIntent, chooseRivalLane, rivalDeckIds } from './rival-ai-intents.js';
import { rollCardDraft, rollRelicDraft, applyDraftPick } from './deckbuilder-draft.js';
import { makeSeededRng } from './seeded-rng.js';

let uidCounter = 1;

export function newRun(seed) {
  const rng = makeSeededRng(seed);
  const state = {
    seed, rng, screen: 'title', rivalIndex: 0, turn: 1, score: 0,
    deckIds: starterDeckIds(), relicIds: [], log: [],
    player: { life: 32, maxLife: 32, shield: 0, energy: 3, maxEnergy: 3 },
    rival: null, lanes: [], hand: [], drawPile: [], discard: [],
    rivalHand: [], rivalDeck: [], playedThisTurn: [], comboMeter: 0,
    selected: -1, intent: null, draftPicks: [], phase: 'player',
    lastCombo: null, duelsWon: 0, cardsPlayed: 0, biggestChain: 0,
  };
  return state;
}

export function startDuel(state) {
  const def = rivalAt(state.rivalIndex);
  state.rival = { def, life: def.life, maxLife: def.life, shield: 0 };
  state.lanes = LANES.map((lane) => ({ ...lane, playerCards: [], rivalCards: [], statuses: emptyLaneStatuses() }));
  state.drawPile = state.rng.shuffle(state.deckIds.map((id) => makeCardInstance(id, uidCounter++)));
  state.rivalDeck = rivalDeckIds(def, CARD_CATALOG, state.rng).map((id) => makeCardInstance(id, uidCounter++));
  state.hand = []; state.discard = []; state.playedThisTurn = [];
  state.rivalHand = state.rivalDeck.splice(0, 4);
  state.turn = 1; state.selected = -1; state.phase = 'player'; state.screen = 'battle';
  state.player.shield = state.relicIds.includes('tide-anchor') ? 8 : 0;
  drawCards(state, 5);
  beginPlayerTurn(state, true);
  state.log.push(`Duel ${state.rivalIndex + 1}: ${def.name} — "${def.taunt}"`);
  return state;
}

export function drawCards(state, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (state.drawPile.length === 0) {
      state.drawPile = state.rng.shuffle(state.discard);
      state.discard = [];
      if (state.drawPile.length === 0) break;
    }
    const card = state.drawPile.pop();
    card.flip = 0;
    state.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function beginPlayerTurn(state, first = false) {
  const base = Math.min(6, 2 + state.turn);
  state.player.maxEnergy = base + (state.relicIds.includes('gale-sail') ? 1 : 0);
  state.player.energy = state.player.maxEnergy;
  state.playedThisTurn = [];
  if (!first) drawCards(state, state.relicIds.includes('brass-compass') ? 2 : 1);
  state.intent = planNextIntent(state);
  state.phase = 'player';
}

export function lanePowers(state) {
  return state.lanes.map((lane) => ({
    player: Math.max(0, lanePower(lane.playerCards, lane) + laneStatusPowerDelta(lane, 'player')),
    rival: Math.max(0, lanePower(lane.rivalCards, lane) + laneStatusPowerDelta(lane, 'rival')),
  }));
}

export function canPlay(state, handIndex) {
  const card = state.hand[handIndex];
  return Boolean(card) && state.phase === 'player' && card.cost <= state.player.energy;
}

// Plays a hand card into a lane; returns event list for fx/sound.
export function playCardToLane(state, handIndex, laneIndex) {
  const events = [];
  if (!canPlay(state, handIndex)) return events;
  const [card] = state.hand.splice(handIndex, 1);
  state.player.energy -= card.cost;
  const lane = state.lanes[laneIndex];
  if (state.relicIds.includes('sun-chime') && card.suit === 'sun' &&
      !state.playedThisTurn.some((c) => c.suit === 'sun')) card.bonus += 3;
  lane.playerCards.push(card);
  state.playedThisTurn.push(card);
  state.cardsPlayed++;
  state.selected = -1;
  events.push({ kind: 'play', card, laneIndex });
  applyAbility(state, card, lane, 'player', events);
  const combo = evaluateCombo(state.playedThisTurn, state.relicIds);
  state.lastCombo = combo;
  if (combo.active) {
    state.biggestChain = Math.max(state.biggestChain, combo.level);
    events.push({ kind: 'combo', combo });
  }
  checkDuelEnd(state, events);
  return events;
}

function applyAbility(state, card, lane, side, events) {
  const me = side === 'player' ? state.player : state.rival;
  const foe = side === 'player' ? state.rival : state.player;
  const foeCards = side === 'player' ? lane.rivalCards : lane.playerCards;
  switch (card.ability) {
    case 'spark': {
      const amount = card.power >= 14 ? 6 : card.power >= 9 ? 4 : card.power >= 5 ? 3 : card.power >= 4 ? 2 : 1;
      damageCaptain(state, foe, amount, events, side);
      if (card.id === 'corona-queen') applyLaneStatus(lane, 'sunburn', 2);
      break;
    }
    case 'soak': applyLaneStatus(lane, 'soak', card.power >= 7 ? 4 : 3); events.push({ kind: 'soak', lane }); break;
    case 'bloom': {
      const heal = card.power >= 14 ? 8 : card.power >= 9 ? 6 : 3;
      me.life = Math.min(me.maxLife, me.life + heal);
      applyLaneStatus(lane, 'bloom', 1);
      events.push({ kind: 'heal', amount: heal, side });
      break;
    }
    case 'shield': me.shield += card.power >= 6 ? 7 : 5; events.push({ kind: 'shield', side }); break;
    case 'draw': if (side === 'player') drawCards(state, card.power >= 6 ? 2 : 1); break;
    case 'surge': if (side === 'player') state.player.energy += card.power >= 9 ? 2 : 1; break;
    case 'gust': {
      if (foeCards.length) {
        const bounced = card.id === 'maelstrom' ? foeCards.splice(0) : [foeCards.pop()];
        for (const b of bounced) (side === 'player' ? state.rivalHand : state.hand).push(b);
        events.push({ kind: 'gust', lane, count: bounced.length });
      }
      break;
    }
    default: break;
  }
  if (lane.statuses.static > 0 && side === 'player') {
    damageCaptain(state, state.player, lane.statuses.static, events, 'rival');
    events.push({ kind: 'static-zap', lane });
  }
}

export function damageCaptain(state, captain, amount, events, fromSide) {
  const { blocked, through } = absorbWithShield(captain, amount);
  captain.life -= through;
  events.push({ kind: 'damage', amount: through, blocked, target: captain === state.rival ? 'rival' : 'player', fromSide });
  return through;
}

// End turn: lanes clash, combo pays out, rival intent resolves.
export function endPlayerTurn(state) {
  const events = [];
  if (state.phase !== 'player') return events;
  state.phase = 'resolve';
  const powers = lanePowers(state);
  powers.forEach((power, i) => {
    const diff = power.player - power.rival;
    if (diff > 0) {
      damageCaptain(state, state.rival, diff, events, 'player');
      if (state.relicIds.includes('storm-bell')) damageCaptain(state, state.rival, 2, events, 'player');
      events.push({ kind: 'lane-win', laneIndex: i, diff });
    } else if (diff < 0) {
      const hit = -diff + state.rivalIndex; // champion lanes hit harder
      damageCaptain(state, state.player, hit, events, 'rival');
      events.push({ kind: 'lane-lose', laneIndex: i, diff: hit });
    }
  });
  const combo = evaluateCombo(state.playedThisTurn, state.relicIds);
  if (combo.active) {
    state.comboMeter = Math.min(100, state.comboMeter + combo.meterGain);
    damageCaptain(state, state.rival, combo.bonusDamage, events, 'player');
    state.score += combo.level * 120;
    events.push({ kind: 'combo-payout', combo });
    if (state.comboMeter >= 100) {
      state.comboMeter = 0;
      damageCaptain(state, state.rival, 10, events, 'player');
      events.push({ kind: 'regatta-blast', amount: 10 });
    }
  }
  for (const tick of tickLaneStatuses(state.lanes)) {
    if (tick.kind === 'sunburn') {
      damageCaptain(state, state.rival, tick.amount, events, 'player');
      damageCaptain(state, state.player, tick.amount, events, 'rival');
    }
    if (tick.kind === 'bloom') state.player.life = Math.min(state.player.maxLife, state.player.life + tick.amount);
    events.push(tick);
  }
  // Board clears to discard; hands refill.
  for (const lane of state.lanes) {
    state.discard.push(...lane.playerCards.splice(0));
  }
  if (checkDuelEnd(state, events)) return events;
  resolveRivalIntent(state, events);
  for (const lane of state.lanes) state.discard.push(...lane.rivalCards.splice(0));
  if (checkDuelEnd(state, events)) return events;
  state.turn++;
  state.score += 40;
  beginPlayerTurn(state);
  events.push({ kind: 'new-turn', turn: state.turn });
  return events;
}

function resolveRivalIntent(state, events) {
  const intent = state.intent || planNextIntent(state);
  const powers = lanePowers(state);
  events.push({ kind: 'intent', intent });
  switch (intent.kind) {
    case 'spark': damageCaptain(state, state.player, intent.amount, events, 'rival'); break;
    case 'shield': state.rival.shield += intent.amount; break;
    case 'bloom': state.rival.life = Math.min(state.rival.maxLife, state.rival.life + intent.amount); break;
    case 'soak': {
      const lane = state.lanes[powers.indexOf(powers.reduce((a, b) => (b.player > a.player ? b : a)))];
      applyLaneStatus(lane, 'soak', intent.amount);
      break;
    }
    case 'static': applyLaneStatus(state.lanes[chooseRivalLane(state, powers)], 'static', 3); break;
    case 'sunburn': applyLaneStatus(state.lanes[chooseRivalLane(state, powers)], 'sunburn', 2); break;
    case 'gust': {
      let best = null;
      for (const lane of state.lanes) for (const c of lane.playerCards) if (!best || c.power > best.card.power) best = { lane, card: c };
      if (best) {
        best.lane.playerCards.splice(best.lane.playerCards.indexOf(best.card), 1);
        state.hand.push(best.card);
        events.push({ kind: 'gusted', card: best.card });
      }
      break;
    }
    default: break;
  }
  // Rival also plays cards into lanes every turn, more as the ladder climbs.
  const plays = intent.kind === 'play' ? intent.amount + 1 : 2;
  for (let i = 0; i < plays; i++) {
    if (state.rivalHand.length === 0) state.rivalHand = state.rivalDeck.splice(0, 3);
    const card = state.rivalHand.shift();
    if (!card) break;
    const laneIndex = chooseRivalLane(state, lanePowers(state));
    const lane = state.lanes[laneIndex];
    const phase = bossPhaseFor(state.rival.def, state.rival.life);
    card.bonus += state.rivalIndex * 2; // later captains sail stronger crews
    if (phase.enraged) card.bonus += 3;
    lane.rivalCards.push(card);
    events.push({ kind: 'rival-play', card, laneIndex });
    applyAbility(state, card, lane, 'rival', events);
  }
}

export function checkDuelEnd(state, events) {
  if (state.rival && state.rival.life <= 0) {
    state.duelsWon++;
    state.score += 500 + state.player.life * 25;
    events.push({ kind: 'duel-won' });
    if (state.rivalIndex >= 5) { state.screen = 'win'; }
    else {
      state.screen = 'draft';
      state.draftPicks = rewardForRival(state.rivalIndex) === 'card-draft'
        ? rollCardDraft(state.rng, state.deckIds)
        : rollRelicDraft(state.rng, state.relicIds);
    }
    return true;
  }
  if (state.player.life <= 0) {
    state.screen = 'loss';
    events.push({ kind: 'duel-lost' });
    return true;
  }
  return false;
}

export function chooseDraftPick(state, pickIndex) {
  const pick = state.draftPicks[pickIndex];
  if (!pick) return;
  applyDraftPick(state, pick);
  state.rivalIndex++;
  if (state.relicIds.includes('seed-pouch')) {
    state.player.life = Math.min(state.player.maxLife, state.player.life + 4);
  }
  state.player.life = Math.min(state.player.maxLife, state.player.life + 3);
  startDuel(state);
}
