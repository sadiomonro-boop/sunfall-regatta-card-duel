// Title, draft, victory and defeat screens — all drawn over the same
// sunlit sky so the whole game reads as one bright regatta festival.

import { CARD_BY_ID, SUITS } from './card-catalog.js';
import { drawCardFace, drawSuitShape, roundRectPath } from './card-art-painter.js';
import { drawSkyBackdrop, drawFxOverlay, VIEW } from './table-renderer.js';
import { makeCardInstance } from './card-catalog.js';
import { deckSummary } from './deckbuilder-draft.js';

function bigTitle(ctx, text, y, size, color) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#ffffff';
  ctx.strokeText(text, 640, y);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, y);
}

function centreLabel(ctx, text, y, size, color = '#073b4c', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, y);
}

function pill(ctx, x, y, w, h, fill, text, textColor = '#ffffff', size = 24) {
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

export const TITLE_START_BTN = { x: 470, y: 596, w: 340, h: 72 };
export const DRAFT_CARD_RECTS = [0, 1, 2].map((i) => ({ x: 262 + i * 262, y: 250, w: 230, h: 322 }));
export const END_RESTART_BTN = { x: 470, y: 620, w: 340, h: 68 };

export function drawTitleScreen(ctx, state, fx, ui) {
  drawSkyBackdrop(ctx, ui.time);
  // Fanned hero cards behind the title.
  const heroIds = ['corona-queen', 'solar-whale', 'aurora-stag', 'bloom-drake', 'maelstrom'];
  heroIds.forEach((id, i) => {
    const card = makeCardInstance(id, 9000 + i);
    ctx.save();
    ctx.translate(640 + (i - 2) * 196, 408 + Math.abs(i - 2) * 14);
    ctx.rotate((i - 2) * 0.13);
    drawCardFace(ctx, card, -92, -129, 184, 258);
    ctx.restore();
  });
  bigTitle(ctx, 'SUNFALL', 108, 104, '#e36414');
  bigTitle(ctx, 'REGATTA', 202, 104, '#118ab2');
  centreLabel(ctx, 'A sky-island card duel · draft your deck · out-chain six rival captains', 260, 23);
  pill(ctx, TITLE_START_BTN.x, TITLE_START_BTN.y, TITLE_START_BTN.w, TITLE_START_BTN.h,
       ui.startHover ? '#ef476f' : '#06d6a0', '▶  SET SAIL — PLAY', '#ffffff', 30);
  centreLabel(ctx, 'Click a card, then a lane · Keys 1-5 + Q/W/E · Space ends turn · M mutes', 700, 19, '#073b4c', 700);
  centreLabel(ctx, `Seeded run ${state.seed} — same seed, same regatta · Draft cards + relics between duels · Boss has 3 phases`, 734, 17, '#118ab2', 700);
  // Suit legend in a white pill strip under the hero fan.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRectPath(ctx, 368, 556, 544, 36, 18); ctx.fill();
  Object.values(SUITS).forEach((suit, i) => {
    const x = 404 + i * 138;
    drawSuitShape(ctx, suit.id, x, 574, 15);
    ctx.fillStyle = suit.deep;
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(suit.label.toUpperCase(), x + 22, 575);
  });
  drawFxOverlay(ctx, fx);
}

export function drawDraftScreen(ctx, state, fx, ui) {
  drawSkyBackdrop(ctx, ui.time);
  const isRelic = state.draftPicks[0] && state.draftPicks[0].kind === 'relic';
  bigTitle(ctx, 'DUEL WON!', 92, 72, '#06d6a0');
  centreLabel(ctx, isRelic ? 'Choose 1 of 3 relics — they bend the rules for the whole run'
                            : 'Draft 1 of 3 cards into your deck', 152, 24);
  const summary = deckSummary(state.deckIds);
  centreLabel(ctx, `Deck ${summary.size} cards · avg cost ${summary.avgCost} · Life ${state.player.life}/${state.player.maxLife} · Score ${state.score}`, 190, 19, '#118ab2', 700);
  state.draftPicks.forEach((pick, i) => {
    const r = DRAFT_CARD_RECTS[i];
    const lift = ui.hover === i ? -14 : 0;
    if (pick.kind === 'card') {
      const card = makeCardInstance(pick.cardId, 8000 + i);
      drawCardFace(ctx, card, r.x, r.y + lift, r.w, r.h, { highlight: ui.hover === i });
      centreLabel(ctx, pick.owned ? `you own ${pick.owned}` : 'new card!', r.y + r.h + 30, 18, '#e36414');
    } else {
      ctx.fillStyle = '#fdf0ff';
      roundRectPath(ctx, r.x, r.y + lift, r.w, r.h, 20); ctx.fill();
      ctx.strokeStyle = '#9b5de5'; ctx.lineWidth = 5;
      roundRectPath(ctx, r.x, r.y + lift, r.w, r.h, 20); ctx.stroke();
      ctx.fillStyle = '#e9d8fd';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + lift + 104, 58, 0, Math.PI * 2); ctx.fill();
      drawSuitShape(ctx, 'star', r.x + r.w / 2, r.y + lift + 104, 40, '#9b5de5');
      ctx.fillStyle = '#5a189a';
      ctx.font = '900 27px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pick.relic.name.toUpperCase(), r.x + r.w / 2, r.y + lift + 196, r.w - 16);
      ctx.fillStyle = '#073b4c';
      ctx.font = '700 20px system-ui, sans-serif';
      wrapText(ctx, pick.relic.text, r.x + r.w / 2, r.y + lift + 244, r.w - 36, 26);
      centreLabel(ctx, 'RELIC', r.y + r.h + 30, 18, '#9b5de5');
    }
    ctx.fillStyle = '#073b4c';
    ctx.beginPath(); ctx.arc(r.x + 22, r.y + lift + 4, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), r.x + 22, r.y + lift + 5);
  });
  centreLabel(ctx, 'Click a pick or press 1 · 2 · 3', 668, 20, '#073b4c', 700);
  drawFxOverlay(ctx, fx);
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, yy); line = word; yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, yy);
}

function fanOfCards(ctx, ids, cy, scale = 1) {
  ids.forEach((id, i) => {
    const card = makeCardInstance(id, 9500 + i);
    ctx.save();
    ctx.translate(640 + (i - (ids.length - 1) / 2) * 150 * scale, cy + Math.abs(i - (ids.length - 1) / 2) * 12);
    ctx.rotate((i - (ids.length - 1) / 2) * 0.1);
    drawCardFace(ctx, card, -66 * scale, -92 * scale, 132 * scale, 184 * scale);
    ctx.restore();
  });
}

export function drawWinScreen(ctx, state, fx, ui) {
  drawSkyBackdrop(ctx, ui.time);
  // Trophy sun rising behind the winning fan.
  drawSuitShape(ctx, 'sun', 640, 238, 36, '#ffb703');
  fanOfCards(ctx, ['corona-queen', 'aurora-stag', 'worldseed'], 344, 0.98);
  bigTitle(ctx, 'SUNFALL CHAMPION!', 130, 84, '#e36414');
  centreLabel(ctx, 'You out-sailed all six captains and took the Sunfall Cup', 202, 26);
  centreLabel(ctx, `Final score ${state.score} · Duels won ${state.duelsWon}/6 · Cards played ${state.cardsPlayed}`, 470, 26);
  centreLabel(ctx, `Biggest chain x${Math.max(2, state.biggestChain)} · Deck grew to ${state.deckIds.length} cards · Relics ${state.relicIds.length}`, 512, 22, '#118ab2', 700);
  centreLabel(ctx, `Seed ${state.seed} — share it and race a friend on the same regatta`, 552, 19, '#073b4c', 700);
  pill(ctx, END_RESTART_BTN.x, END_RESTART_BTN.y, END_RESTART_BTN.w, END_RESTART_BTN.h,
       ui.startHover ? '#ef476f' : '#06d6a0', '↻  SAIL AGAIN (R)', '#ffffff', 28);
  drawFxOverlay(ctx, fx);
}

export function drawLossScreen(ctx, state, fx, ui) {
  drawSkyBackdrop(ctx, ui.time);
  // Dusk wash over the sky.
  ctx.fillStyle = 'rgba(90,24,154,0.28)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  bigTitle(ctx, 'THE SUN SETS…', 140, 88, '#5a189a');
  const rivalName = state.rival ? state.rival.def.name : 'The rival';
  centreLabel(ctx, `${rivalName} wins this duel — your balloon drifts home at dusk`, 222, 25);
  fanOfCards(ctx, ['orbit-owl', 'nebula-jelly', 'comet-cat'], 344, 0.98);
  centreLabel(ctx, `Reached duel ${state.rivalIndex + 1} of 6 · Score ${state.score} · Cards played ${state.cardsPlayed}`, 478, 25);
  centreLabel(ctx, `Biggest chain x${Math.max(2, state.biggestChain)} · Tip: counter the telegraphed intent, chain suits for combo damage`, 520, 20, '#073b4c', 700);
  pill(ctx, END_RESTART_BTN.x, END_RESTART_BTN.y, END_RESTART_BTN.w, END_RESTART_BTN.h,
       ui.startHover ? '#ef476f' : '#118ab2', '↻  TRY AGAIN (R)', '#ffffff', 28);
  drawFxOverlay(ctx, fx);
}
