// The regatta table renderer: sunlit sky-island backdrop, huge readable
// cards, three clashing lanes, telegraphed intent banner, combo meter,
// relic strip and campaign map — every system legible at a glance.

import { SUITS, RELICS } from './card-catalog.js';
import { drawCardFace, drawCardBack, drawSuitShape, roundRectPath } from './card-art-painter.js';
import { lanePowers } from './battle-engine.js';
import { synergyBadges, comboPreview } from './combo-synergy.js';
import { statusChipsForLane, STATUSES } from './status-effects.js';
import { campaignProgress, bossPhaseFor } from './campaign-ladder.js';
import { easeOutBack } from './particles-tweens.js';

export const VIEW = { w: 1280, h: 800 };
export const HAND_LAYOUT = { cardW: 168, cardH: 235, y: 518, gap: 176 };
export const LANE_LAYOUT = { x: 202, y: 170, w: 282, h: 298, gap: 15 };
export const END_TURN_BTN = { x: 1096, y: 452, w: 168, h: 56 };

export function handCardRect(index, count) {
  const totalW = HAND_LAYOUT.gap * (count - 1) + HAND_LAYOUT.cardW;
  const startX = (VIEW.w - totalW) / 2;
  return { x: startX + index * HAND_LAYOUT.gap, y: HAND_LAYOUT.y, w: HAND_LAYOUT.cardW, h: HAND_LAYOUT.cardH };
}
export function laneRect(index) {
  return { x: LANE_LAYOUT.x + index * (LANE_LAYOUT.w + LANE_LAYOUT.gap), y: LANE_LAYOUT.y, w: LANE_LAYOUT.w, h: LANE_LAYOUT.h };
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.88)', stroke = '#118ab2') {
  ctx.fillStyle = 'rgba(7,59,76,0.18)';
  roundRectPath(ctx, x + 3, y + 5, w, h, 16); ctx.fill();
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 16); ctx.stroke();
}

function label(ctx, text, x, y, size, color = '#073b4c', align = 'left', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function drawSkyBackdrop(ctx, time = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#4cc9f0'); sky.addColorStop(0.55, '#90e0ef'); sky.addColorStop(1, '#caf0f8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Giant sun with rays, top right — the silhouette anchor.
  ctx.save();
  ctx.translate(1160, 96);
  ctx.rotate(time * 0.02);
  ctx.fillStyle = 'rgba(255,209,102,0.55)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -16); ctx.lineTo(150, 16); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(1160, 96, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.arc(1160, 96, 48, 0, Math.PI * 2); ctx.fill();
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const cloud = (x, y, s) => {
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  };
  cloud(150 + Math.sin(time * 0.1) * 8, 70, 1); cloud(520, 44, 0.75); cloud(880, 62, 0.9);
  cloud(300, 742, 1.15); cloud(1020, 756, 1.25); cloud(640, 776, 1.4);
  // Floating islands with waterfalls.
  const island = (x, y, s, hue) => {
    ctx.fillStyle = '#8a5a44';
    ctx.beginPath(); ctx.moveTo(x - 70 * s, y); ctx.lineTo(x + 70 * s, y); ctx.lineTo(x, y + 74 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hue;
    ctx.beginPath(); ctx.ellipse(x, y, 74 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(x - 5 * s, y + 12 * s, 10 * s, 66 * s);
    ctx.fillStyle = '#0b6e4f';
    ctx.beginPath(); ctx.arc(x - 34 * s, y - 20 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 30 * s, y - 14 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  };
  island(96, 470, 0.8, '#06d6a0'); island(1196, 430, 0.9, '#2ec4b6'); island(640, 150, 0.55, '#80ed99');
  // Hot-air balloons.
  const balloon = (x, y, s, c1, c2) => {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.beginPath();
      ctx.ellipse(x, y, (34 - Math.abs(i - 2) * 7) * s, 40 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#073b4c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 34 * s); ctx.lineTo(x - 9 * s, y + 56 * s);
    ctx.moveTo(x + 14 * s, y + 34 * s); ctx.lineTo(x + 9 * s, y + 56 * s); ctx.stroke();
    ctx.fillStyle = '#8a5a44'; ctx.fillRect(x - 11 * s, y + 56 * s, 22 * s, 15 * s);
  };
  balloon(70, 210 + Math.sin(time * 0.7) * 6, 0.9, '#ef476f', '#ffd166');
  balloon(1216, 250 + Math.cos(time * 0.6) * 6, 0.8, '#118ab2', '#ffffff');
  balloon(330, 128, 0.45, '#9b5de5', '#ffd166');
}

export function drawRivalHeader(ctx, state, time) {
  const rival = state.rival;
  panel(ctx, 14, 12, 1252, 86, 'rgba(255,255,255,0.92)', rival.def.hue);
  // Portrait medallion.
  ctx.fillStyle = rival.def.hue;
  ctx.beginPath(); ctx.arc(66, 55, 36, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  drawSuitShape(ctx, rival.def.suits[0], 66, 55, 24, '#ffffff');
  label(ctx, rival.def.name.toUpperCase(), 114, 38, rival.def.name.length > 22 ? 25 : 30);
  label(ctx, `${rival.def.title}  ·  Duel ${state.rivalIndex + 1} of 6`, 114, 68, 17, '#118ab2');
  // Rival life, huge.
  ctx.fillStyle = '#ef476f';
  ctx.beginPath(); ctx.arc(560, 55, 34, 0, Math.PI * 2); ctx.fill();
  label(ctx, String(Math.max(0, rival.life)), 560, 48, 34, '#ffffff', 'center');
  label(ctx, 'LIFE', 560, 74, 11, '#ffe8c2', 'center');
  if (rival.shield > 0) label(ctx, `SHIELD ${rival.shield}`, 560, 24, 15, '#e36414', 'center');
  // Telegraphed intent banner.
  if (state.intent) {
    const phase = bossPhaseFor(rival.def, rival.life);
    panel(ctx, 616, 22, 470, 66, '#fff3b0', '#ef476f');
    label(ctx, state.intent.banner, 851, 44, 17.5, '#9d0208', 'center');
    label(ctx, phase.label || state.intent.counterHint, 851, 70, 15, '#6a040f', 'center', 700);
  }
  // Turn + seed.
  label(ctx, `TURN ${state.turn}`, 1196, 36, 26, '#073b4c', 'center');
  label(ctx, `Seed ${state.seed}`, 1196, 66, 15, '#118ab2', 'center', 700);
}

export function drawCampaignMap(ctx, state) {
  panel(ctx, 1096, 112, 170, 150, 'rgba(255,255,255,0.9)', '#9b5de5');
  const steps = campaignProgress(state);
  const beaten = steps.filter((st) => st.state === 'beaten').length;
  label(ctx, 'CAMPAIGN', 1181, 130, 17, '#5a189a', 'center');
  label(ctx, `Duel ${state.rivalIndex + 1} of 6 captains`, 1181, 152, 14, '#073b4c', 'center', 800);
  steps.forEach((step, i) => {
    const x = 1123 + i * 23.5, y = 182;
    ctx.fillStyle = step.state === 'beaten' ? '#06d6a0' : step.state === 'current' ? '#ef476f' : '#caf0f8';
    ctx.beginPath(); ctx.arc(x, y, step.state === 'current' ? 14 : 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    label(ctx, step.state === 'beaten' ? '✓' : String(i + 1), x, y + 1, 13,
          step.state === 'ahead' ? '#118ab2' : '#ffffff', 'center');
  });
  const now = state.rivalIndex >= 5 ? 'boss now!'
    : `now ${steps[state.rivalIndex].rival.name.split(' ')[0]}`;
  label(ctx, `${beaten} beaten · ${now}`, 1181, 212, 13, '#9d0208', 'center', 800);
  label(ctx, `Score ${state.score}`, 1181, 238, 16, '#5a189a', 'center');
}

export function drawCaptainRail(ctx, state) {
  panel(ctx, 14, 112, 170, 392, 'rgba(255,255,255,0.9)', '#06d6a0');
  label(ctx, 'YOU · CAPTAIN', 99, 132, 16, '#0b6e4f', 'center');
  ctx.fillStyle = '#06d6a0';
  ctx.beginPath(); ctx.arc(99, 176, 34, 0, Math.PI * 2); ctx.fill();
  label(ctx, String(Math.max(0, state.player.life)), 99, 170, 36, '#ffffff', 'center');
  label(ctx, 'YOUR LIFE', 99, 196, 10, '#d8f3dc', 'center');
  label(ctx, `of ${state.player.maxLife} max${state.player.shield > 0 ? ` · Shield ${state.player.shield}` : ''}`,
        99, 224, 14, '#073b4c', 'center', 800);
  // Energy pips.
  label(ctx, 'ENERGY', 99, 248, 13, '#118ab2', 'center');
  for (let i = 0; i < state.player.maxEnergy; i++) {
    const x = 99 + (i - (state.player.maxEnergy - 1) / 2) * 26;
    ctx.fillStyle = i < state.player.energy ? '#ffb703' : '#dee2e6';
    ctx.beginPath();
    ctx.moveTo(x, 260); ctx.lineTo(x + 10, 273); ctx.lineTo(x, 286); ctx.lineTo(x - 10, 273);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }
  label(ctx, `Deck ${state.drawPile.length} · Discard ${state.discard.length}`, 99, 304, 13.5, '#073b4c', 'center', 700);
  // Relics in plain English: name + what it does, one row each.
  label(ctx, 'YOUR RELICS', 99, 332, 15, '#5a189a', 'center');
  if (state.relicIds.length === 0)
    label(ctx, 'win a duel to draft one', 99, 362, 13, '#6c757d', 'center', 700);
  state.relicIds.slice(0, 4).forEach((id, i) => {
    const relic = RELICS.find((r) => r.id === id);
    const y = 356 + i * 38;
    ctx.fillStyle = '#e9d8fd';
    roundRectPath(ctx, 24, y - 16, 150, 34, 9); ctx.fill();
    label(ctx, relic.name, 99, y - 6, 14, '#5a189a', 'center');
    label(ctx, relic.short || relic.text, 99, y + 10, 11.5, '#073b4c', 'center', 700);
  });
  if (state.relicIds.length > 4)
    label(ctx, `+ ${state.relicIds.length - 4} more relics`, 99, 356 + 4 * 38, 12, '#5a189a', 'center', 800);
}

export function drawComboRail(ctx, state) {
  panel(ctx, 1096, 274, 170, 196, 'rgba(255,255,255,0.9)', '#ff9f1c');
  label(ctx, 'COMBO METER', 1181, 296, 16, '#e36414', 'center');
  // Meter bar.
  ctx.fillStyle = '#e9ecef';
  roundRectPath(ctx, 1114, 312, 134, 24, 12); ctx.fill();
  const fillW = 134 * Math.min(1, state.comboMeter / 100);
  if (fillW > 4) {
    const grad = ctx.createLinearGradient(1114, 0, 1248, 0);
    grad.addColorStop(0, '#ffd166'); grad.addColorStop(1, '#ef476f');
    ctx.fillStyle = grad;
    roundRectPath(ctx, 1114, 312, fillW, 24, 12); ctx.fill();
  }
  label(ctx, `${state.comboMeter}%`, 1181, 325, 16, '#073b4c', 'center');
  label(ctx, 'Full = Blast, 10 damage', 1181, 350, 12, '#6c757d', 'center', 700);
  label(ctx, comboPreview(state.playedThisTurn), 1181, 460, 12, '#e36414', 'center', 800);
  // Synergy badges for cards played this turn.
  const badges = synergyBadges(state.playedThisTurn);
  label(ctx, 'SUIT SYNERGY', 1181, 376, 15, '#118ab2', 'center');
  if (!badges.length) label(ctx, 'play 2+ of a suit', 1181, 402, 13, '#6c757d', 'center', 700);
  badges.slice(0, 2).forEach((badge, i) => {
    const y = 400 + i * 30;
    ctx.fillStyle = badge.lit ? '#ffd166' : '#caf0f8';
    roundRectPath(ctx, 1122, y - 13, 118, 26, 13); ctx.fill();
    label(ctx, badge.label.replace(' x', ' ×') + (SUITS[badge.suit] ? ' cards' : ''), 1181, y + 1, 14, '#073b4c', 'center');
  });
}

export function drawLanesClash(ctx, state, ui) {
  const powers = lanePowers(state);
  state.lanes.forEach((lane, i) => {
    const r = laneRect(i);
    const suit = SUITS[lane.suit];
    const targeted = ui.selected >= 0;
    panel(ctx, r.x, r.y, r.w, r.h, targeted ? 'rgba(255,243,176,0.94)' : 'rgba(255,255,255,0.82)', suit.color);
    // Lane header with bonus icon.
    ctx.fillStyle = suit.color;
    roundRectPath(ctx, r.x + 8, r.y + 8, r.w - 16, 40, 12); ctx.fill();
    drawSuitShape(ctx, lane.suit, r.x + 34, r.y + 28, 15, '#ffffff');
    label(ctx, lane.name, r.x + 54, r.y + 28, 18, '#ffffff');
    label(ctx, `${SUITS[lane.suit].label} +${lane.bonus}`, r.x + r.w - 44, r.y + 28, 15, '#ffffff', 'center');
    // Rival cards (top, tilted left) vs player cards (bottom, tilted right).
    const drawStack = (cards, baseY, tilt, lunge, anchorX) => {
      cards.slice(0, 3).forEach((card, j) => {
        const w = 94, h = 124;
        const x = anchorX + j * 58, y = baseY + (j % 2) * 5 + lunge;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(tilt + (j - 1) * 0.03);
        drawCardFace(ctx, card, -w / 2, -h / 2, w, h);
        ctx.restore();
      });
      if (!cards.length) {
        ctx.strokeStyle = 'rgba(7,59,76,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
        roundRectPath(ctx, r.x + 94, baseY + 8, 94, 108, 14); ctx.stroke();
        ctx.setLineDash([]);
      }
    };
    const lunge = ui.lungeLane === i ? ui.lungeAmount : 0;
    drawStack(lane.rivalCards, r.y + 52, -0.04, lunge * 0.5, r.x + 16);
    drawStack(lane.playerCards, r.y + 140, 0.04, -lunge, r.x + 74);
    // Power totals, huge, with winner arrow.
    const p = powers[i];
    const midY = r.y + r.h - 26;
    ctx.fillStyle = '#ef476f';
    ctx.beginPath(); ctx.arc(r.x + 52, midY, 24, 0, Math.PI * 2); ctx.fill();
    label(ctx, String(p.rival), r.x + 52, midY + 1, 26, '#ffffff', 'center');
    ctx.fillStyle = '#06d6a0';
    ctx.beginPath(); ctx.arc(r.x + r.w - 52, midY, 24, 0, Math.PI * 2); ctx.fill();
    label(ctx, String(p.player), r.x + r.w - 52, midY + 1, 26, '#ffffff', 'center');
    const verdict = p.player > p.rival ? `YOU +${p.player - p.rival} ▶` : p.rival > p.player ? `◀ RIVAL +${p.rival - p.player}` : 'TIED LANE';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    roundRectPath(ctx, r.x + r.w / 2 - 62, midY - 15, 124, 30, 15); ctx.fill();
    label(ctx, verdict, r.x + r.w / 2, midY + 1, 16, p.player >= p.rival ? '#0b6e4f' : '#9d0208', 'center');
    // Status chips stacked at the lane's right edge, clear of cards.
    statusChipsForLane(lane).forEach((chip, j) => {
      const x = r.x + r.w - 42, y = r.y + 66 + j * 30;
      ctx.fillStyle = chip.color;
      roundRectPath(ctx, x - 38, y - 13, 76, 26, 13); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      roundRectPath(ctx, x - 38, y - 13, 76, 26, 13); ctx.stroke();
      label(ctx, `${chip.label} ${chip.stacks}`, x, y + 1, 13, '#ffffff', 'center');
    });
  });
}

export function drawRivalHandBacks(ctx, state) {
  const count = Math.max(1, state.rivalHand.length);
  const w = 52, h = 74, gap = 40;
  const startX = 640 - ((count - 1) * gap + w) / 2;
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(startX + i * gap + w / 2, 140);
    ctx.rotate((i - (count - 1) / 2) * 0.09);
    drawCardBack(ctx, -w / 2, -h / 2, w, h, state.rival.def.hue);
    ctx.restore();
  }
  label(ctx, 'RIVAL HAND ▸', 468, 140, 15, '#073b4c', 'center');
}

export function drawPlayerHand(ctx, state, ui) {
  label(ctx, 'YOUR HAND — click a card, then a lane  ·  keys 1-5 + Q/W/E  ·  Space = end turn',
        640, 772, 17, '#073b4c', 'center');
  state.hand.forEach((card, i) => {
    const r = handCardRect(i, state.hand.length);
    const affordable = card.cost <= state.player.energy;
    const lift = state.selected === i ? -26 : ui.hover === i ? -12 : 0;
    const flipScale = Math.max(0.08, easeOutBack(Math.min(1, card.flip)));
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2 + lift);
    ctx.rotate((i - (state.hand.length - 1) / 2) * 0.018);
    ctx.scale(flipScale, 1);
    if (!affordable) ctx.globalAlpha = 0.55;
    drawCardFace(ctx, card, -r.w / 2, -r.h / 2, r.w, r.h, { highlight: state.selected === i });
    ctx.restore();
    // Hotkey badge.
    ctx.fillStyle = '#073b4c';
    ctx.beginPath(); ctx.arc(r.x + 16, r.y + lift + 2, 14, 0, Math.PI * 2); ctx.fill();
    label(ctx, String(i + 1), r.x + 16, r.y + lift + 3, 16, '#ffffff', 'center');
  });
  // End turn button.
  const b = END_TURN_BTN;
  ctx.fillStyle = ui.endHover ? '#ef476f' : '#e36414';
  roundRectPath(ctx, b.x, b.y + 26, b.w, b.h, 16); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  roundRectPath(ctx, b.x, b.y + 26, b.w, b.h, 16); ctx.stroke();
  label(ctx, 'END TURN ▸', b.x + b.w / 2, b.y + 55, 23, '#ffffff', 'center');
  label(ctx, 'lanes clash!', b.x + b.w / 2, b.y + 100, 14, '#073b4c', 'center', 700);
}

export function drawFxOverlay(ctx, fx) {
  for (const trail of fx.trails) {
    ctx.save();
    ctx.globalAlpha = 0.16 * (trail.life / trail.maxLife);
    ctx.fillStyle = trail.color;
    roundRectPath(ctx, trail.x, trail.y, trail.w, trail.h, 14); ctx.fill();
    ctx.restore();
  }
  for (const p of fx.particles) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life / p.maxLife + 0.25);
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    else if (p.shape === 'star') drawSuitShape(ctx, 'star', 0, 0, p.size, p.color);
    else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  for (const im of fx.impacts || []) {
    const t = 1 - im.life / im.maxLife;
    ctx.save();
    ctx.translate(im.x, im.y); ctx.rotate(im.rot + t * 0.5);
    ctx.globalAlpha = 0.55 * (1 - t * 0.5);
    ctx.fillStyle = im.color;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = (i % 2 === 0 ? im.radius : im.radius * 0.42) * (0.75 + t * 0.45);
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha *= 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, im.radius * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const f of fx.floaters) {
    ctx.save();
    ctx.translate(f.x, f.y); ctx.rotate(f.big ? -0.06 : 0);
    ctx.globalAlpha = Math.min(1, f.life / f.maxLife + 0.3);
    ctx.font = `900 ${f.big ? 74 : 44}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 11; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
  if (fx.banner) {
    // Toast strip in the gap between the lanes and the hand, so the
    // banner fires WITHOUT hiding any lane or played card.
    const t = 1 - fx.banner.life / fx.banner.maxLife;
    const scale = easeOutBack(Math.min(1, t * 4));
    ctx.save();
    ctx.translate(640, 487); ctx.rotate(-0.012); ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(239,71,111,0.97)';
    roundRectPath(ctx, -265, -19, 530, 38, 19); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    roundRectPath(ctx, -265, -19, 530, 38, 19); ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.font = '900 31px system-ui, sans-serif';
    const mainW = ctx.measureText(fx.banner.text).width;
    ctx.font = '800 17px system-ui, sans-serif';
    const subW = fx.banner.sub ? ctx.measureText(fx.banner.sub).width + 18 : 0;
    const shrink = Math.min(1, 516 / (mainW + subW));
    ctx.scale(shrink, shrink);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
    ctx.font = '900 31px system-ui, sans-serif';
    ctx.fillText(fx.banner.text, -(mainW + subW) / 2, 1);
    if (fx.banner.sub) {
      ctx.font = '800 17px system-ui, sans-serif'; ctx.fillStyle = '#ffe8c2';
      ctx.fillText(fx.banner.sub, -(mainW + subW) / 2 + mainW + 18, 2);
    }
    ctx.restore();
  }
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, fx.flash)})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

export function renderBattle(ctx, state, fx, ui) {
  drawSkyBackdrop(ctx, ui.time);
  drawRivalHeader(ctx, state, ui.time);
  drawRivalHandBacks(ctx, state);
  drawCampaignMap(ctx, state);
  drawCaptainRail(ctx, state);
  drawComboRail(ctx, state);
  drawLanesClash(ctx, state, ui);
  drawPlayerHand(ctx, state, ui);
  drawFxOverlay(ctx, fx);
}
