// Deterministic screenshot scenes (?shot=cover|title|win|loss): real
// game states built through the engine, frozen mid-action for the
// cover — cards lunging, combo banner firing, damage numbers flying.

import { newRun, startDuel, playCardToLane } from './battle-engine.js';
import { makeCardInstance } from './card-catalog.js';
import { applyLaneStatus } from './status-effects.js';
import { burst, damageFloater, motionTrail, showBanner } from './particles-tweens.js';

export function buildCoverScene(seed) {
  const state = newRun(seed);
  state.rivalIndex = 5; // the boss, for maximum spectacle
  state.relicIds = ['sun-chime', 'comet-lens', 'storm-bell', 'gale-sail'];
  startDuel(state);
  state.player.life = 24; state.player.maxLife = 32; state.player.shield = 6;
  state.turn = 7;
  state.rival.life = 31; // phase II
  state.player.energy = 6; state.player.maxEnergy = 6;
  state.comboMeter = 72;
  state.score = 3480;
  // Rival board: strong cards in every lane.
  const rivalCards = [['solar-whale', 0], ['storm-ray', 1], ['canopy-ape', 2], ['comet-cat', 0], ['moss-glider', 2]];
  for (const [id, lane] of rivalCards) state.lanes[lane].rivalCards.push(makeCardInstance(id, 5000 + lane * 7 + id.length));
  // Player board: a Sun chain across lanes.
  const playerCards = [['dawn-herald', 0], ['kite-fox', 0], ['tide-turtle', 1], ['pearl-diver', 1], ['bloom-drake', 2]];
  for (const [id, lane] of playerCards) {
    const card = makeCardInstance(id, 6000 + lane * 11 + id.length);
    state.lanes[lane].playerCards.push(card);
    state.playedThisTurn.push(card);
  }
  state.playedThisTurn.push(makeCardInstance('sunpup', 6101));
  applyLaneStatus(state.lanes[0], 'sunburn', 2);
  applyLaneStatus(state.lanes[1], 'soak', 3);
  applyLaneStatus(state.lanes[2], 'bloom', 2);
  // A huge, tempting hand.
  state.hand = ['corona-queen', 'aurora-stag', 'maelstrom', 'worldseed', 'orbit-owl']
    .map((id, i) => { const c = makeCardInstance(id, 7000 + i); c.flip = 1; return c; });
  state.selected = 0;
  state.intent = {
    kind: 'sunburn', amount: 2,
    banner: 'NEXT: SOLENNE sets a lane ablaze with Sunburn',
    counterHint: 'PHASE II — SOLAR FLARE · Counter: win that lane fast',
  };
  return state;
}

export function decorateCoverFx(fx) {
  showBanner(fx, 'SUN CHAIN x3! +6', 'combo meter 72% — one chain from REGATTA BLAST');
  fx.banner.life = fx.banner.maxLife * 0.92;
  damageFloater(fx, 330, 272, '-14', '#ef476f', true);
  damageFloater(fx, 950, 272, '-9', '#ef476f', true);
  burst(fx, 430, 330, '#ffb703', 30, 300);
  burst(fx, 850, 320, '#06d6a0', 26, 280);
  burst(fx, 640, 260, '#ef476f', 22, 260);
  motionTrail(fx, 300, 300, 104, 146, '#ff9f1c');
  motionTrail(fx, 760, 306, 104, 146, '#2ec4b6');
  // Freeze particles mid-flight for a crisp still.
  for (const p of fx.particles) { p.x += p.vx * 0.16; p.y += p.vy * 0.16; }
  return fx;
}

export function buildTitleScene(seed) {
  const state = newRun(seed);
  startDuel(state);
  state.screen = 'title';
  return state;
}

export function buildWinScene(seed) {
  const state = newRun(seed);
  state.rivalIndex = 5;
  state.relicIds = ['sun-chime', 'comet-lens', 'storm-bell'];
  state.deckIds.push('corona-queen', 'aurora-stag', 'solar-whale');
  startDuel(state);
  state.screen = 'win';
  state.duelsWon = 6; state.score = 5920; state.cardsPlayed = 47; state.biggestChain = 4;
  return state;
}

export function buildLossScene(seed) {
  const state = newRun(seed);
  state.rivalIndex = 3;
  startDuel(state);
  state.screen = 'loss';
  state.player.life = 0; state.score = 2140; state.cardsPlayed = 29; state.biggestChain = 3;
  return state;
}

export function sceneForShot(shot, seed) {
  switch (shot) {
    case 'cover': return { state: buildCoverScene(seed), decorate: decorateCoverFx, lungeLane: 0 };
    case 'title': return { state: buildTitleScene(seed), decorate: null, lungeLane: -1 };
    case 'win': return { state: buildWinScene(seed), decorate: null, lungeLane: -1 };
    case 'loss': return { state: buildLossScene(seed), decorate: null, lungeLane: -1 };
    default: return null;
  }
}
