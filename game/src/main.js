// Sunfall Regatta boot: canvas sizing, the render loop, event-to-fx
// wiring (particles, banners, synth sound), and screenshot scenes.

import { newRun, startDuel, playCardToLane, endPlayerTurn, chooseDraftPick, canPlay } from './battle-engine.js';
import { renderBattle, VIEW, laneRect } from './table-renderer.js';
import { drawTitleScreen, drawDraftScreen, drawWinScreen, drawLossScreen } from './screens-title-draft-end.js';
import { makeFx, updateFx, burst, confettiRain, damageFloater, screenShake, showBanner, shakeOffset, shockwave, impactBurst } from './particles-tweens.js';
import { sfx, ensureAudio, toggleMute } from './synth-sound.js';
import { seedFromUrl } from './seeded-rng.js';
import { sceneForShot } from './shot-scenes.js';
import { attachInput, handIndexAt, laneIndexAt, draftIndexAt, isStartButton, isRestartButton, isEndTurnButton } from './input-keyboard-mouse.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = seedFromUrl(location.search);
const shot = params.get('shot');

let state;
let fx = makeFx();
const ui = { hover: -1, time: 0, startHover: false, endHover: false, lungeLane: -1, lungeAmount: 0 };
let frozen = false;

if (shot && sceneForShot(shot, seed)) {
  const scene = sceneForShot(shot, seed);
  state = scene.state;
  if (scene.decorate) scene.decorate(fx);
  if (shot === 'win') confettiRain(fx, VIEW.w);
  ui.lungeLane = scene.lungeLane;
  ui.lungeAmount = 26;
  ui.time = 3.2;
  frozen = true;
} else {
  state = newRun(seed);
  startDuel(state);
  state.screen = 'title';
}

function announce(text) { if (statusEl) statusEl.textContent = text; }

function reactToEvents(events) {
  for (const event of events) {
    switch (event.kind) {
      case 'play': sfx.play(); break;
      case 'combo':
        sfx.combo(event.combo.level);
        showBanner(fx, event.combo.banner, 'combo pays out at end of turn');
        break;
      case 'damage': {
        sfx.hit(); screenShake(fx, event.amount >= 8 ? 14 : 7);
        const x = event.target === 'rival' ? 560 : 99;
        const y = event.target === 'rival' ? 120 : 150;
        damageFloater(fx, x, y, `-${event.amount}`, '#ef476f', event.amount >= 8);
        burst(fx, x, y + 30, '#ef476f', 18, 240);
        break;
      }
      case 'lane-win': {
        const r = laneRect(event.laneIndex);
        ui.lungeLane = event.laneIndex; ui.lungeAmount = 30;
        burst(fx, r.x + r.w / 2, r.y + 130, '#ffd166', 34, 340, 1.5);
        impactBurst(fx, r.x + r.w / 2, r.y + 140, '#ffb703', 78);
        shockwave(fx, r.x + r.w / 2, r.y + 150);
        break;
      }
      case 'lane-lose': {
        const r = laneRect(event.laneIndex);
        burst(fx, r.x + r.w / 2, r.y + 130, '#118ab2', 20, 260);
        break;
      }
      case 'heal': sfx.heal(); damageFloater(fx, 99, 150, `+${event.amount}`, '#06d6a0'); break;
      case 'shield': sfx.shield(); break;
      case 'gust': case 'gusted': sfx.gust(); break;
      case 'regatta-blast':
        showBanner(fx, 'REGATTA BLAST! -10', 'the combo meter erupted');
        fx.flash = 0.6; screenShake(fx, 18); sfx.blast();
        break;
      case 'duel-won':
        sfx.win(); confettiRain(fx, VIEW.w);
        announce(state.screen === 'win' ? 'You are the Sunfall Champion!' : 'Duel won. Draft a reward.');
        break;
      case 'duel-lost': sfx.lose(); announce('The sun sets. Try again.'); break;
      case 'new-turn': sfx.turn(); announce(`Turn ${state.turn}. ${state.intent ? state.intent.banner : ''}`); break;
      default: break;
    }
  }
}

function startRun() {
  ensureAudio();
  state = newRun(seed);
  startDuel(state);
  fx = makeFx();
  sfx.deal();
  announce(`Duel 1 against ${state.rival.def.name}. ${state.intent.banner}`);
}

const handlers = {
  onHover(point) {
    ui.hover = state.screen === 'battle' ? handIndexAt(state, point)
      : state.screen === 'draft' ? draftIndexAt(point) : -1;
    ui.startHover = isStartButton(point) || isRestartButton(point);
    ui.endHover = isEndTurnButton(point);
  },
  onClick(point) {
    ensureAudio();
    if (frozen) return;
    if (state.screen === 'title') { if (isStartButton(point)) startRun(); return; }
    if (state.screen === 'win' || state.screen === 'loss') { if (isRestartButton(point)) startRun(); return; }
    if (state.screen === 'draft') {
      const pick = draftIndexAt(point);
      if (pick >= 0) { sfx.draft(); chooseDraftPick(state, pick); announce(`Duel ${state.rivalIndex + 1} against ${state.rival.def.name}`); }
      return;
    }
    if (state.screen !== 'battle') return;
    if (isEndTurnButton(point)) { reactToEvents(endPlayerTurn(state)); return; }
    const handIndex = handIndexAt(state, point);
    if (handIndex >= 0) {
      state.selected = canPlay(state, handIndex) ? handIndex : -1;
      sfx.flip();
      return;
    }
    const laneIndex = laneIndexAt(point);
    if (laneIndex >= 0 && state.selected >= 0) {
      reactToEvents(playCardToLane(state, state.selected, laneIndex));
    }
  },
  onNumberKey(index) {
    ensureAudio();
    if (state.screen === 'draft' && index < 3) { sfx.draft(); chooseDraftPick(state, index); return; }
    if (state.screen === 'battle' && index < state.hand.length) {
      state.selected = canPlay(state, index) ? index : -1;
      sfx.flip();
    }
  },
  onLaneKey(laneIndex) {
    if (state.screen === 'battle' && state.selected >= 0) {
      reactToEvents(playCardToLane(state, state.selected, laneIndex));
    }
  },
  onEndTurn() {
    ensureAudio();
    if (state.screen === 'battle') reactToEvents(endPlayerTurn(state));
    else if (state.screen === 'title' || state.screen === 'win' || state.screen === 'loss') startRun();
  },
  onRestart() { if (!frozen) startRun(); },
  onMute() { announce(toggleMute() ? 'Sound muted' : 'Sound on'); },
  onConfirm() { if (state.screen !== 'battle' && state.screen !== 'draft') startRun(); },
  onCancel() { state.selected = -1; },
};
attachInput(canvas, VIEW, handlers);

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.width = Math.round(VIEW.w * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(VIEW.h * scale * (window.devicePixelRatio || 1));
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    ui.time += dt;
    updateFx(fx, dt);
    ui.lungeAmount = Math.max(0, ui.lungeAmount - dt * 90);
    for (const card of state.hand) card.flip = Math.min(1, card.flip + dt * 3.2);
  }
  const scaleX = canvas.width / VIEW.w;
  const shake = frozen ? { x: 3, y: -2 } : shakeOffset(fx);
  ctx.setTransform(scaleX, 0, 0, canvas.height / VIEW.h, shake.x * scaleX, shake.y * scaleX);
  if (state.screen === 'title') drawTitleScreen(ctx, state, fx, ui);
  else if (state.screen === 'draft') drawDraftScreen(ctx, state, fx, ui);
  else if (state.screen === 'win') drawWinScreen(ctx, state, fx, ui);
  else if (state.screen === 'loss') drawLossScreen(ctx, state, fx, ui);
  else renderBattle(ctx, state, fx, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce('Sunfall Regatta. Press Enter or click Set Sail to play.');
