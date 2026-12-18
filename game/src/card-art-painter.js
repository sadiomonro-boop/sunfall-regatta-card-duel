// Card art painted in code: bold suit shapes (colour + silhouette),
// original creature portraits per card, rarity frames and cost gems.
// Cards stay legible at thumbnail size: huge numerals, huge shapes,
// and a suit banner whose shape alone tells the suit in greyscale.

import { SUITS, RARITIES } from './card-catalog.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSuitShape(ctx, suitId, cx, cy, size, color) {
  const suit = SUITS[suitId];
  ctx.save();
  ctx.fillStyle = color || suit.color;
  ctx.strokeStyle = color || suit.color;
  if (suit.shape === 'circle') {
    // Sun: disc with triangular rays.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * size * 0.62, cy + Math.sin(a) * size * 0.62);
      ctx.lineTo(cx + Math.cos(a + 0.32) * size * 0.95, cy + Math.sin(a + 0.32) * size * 0.95);
      ctx.lineTo(cx + Math.cos(a - 0.32) * size * 0.95, cy + Math.sin(a - 0.32) * size * 0.95);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.58, 0, Math.PI * 2); ctx.fill();
  } else if (suit.shape === 'wave') {
    ctx.lineWidth = size * 0.34; ctx.lineCap = 'round';
    for (const dy of [-0.34, 0.22]) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.85, cy + dy * size);
      ctx.bezierCurveTo(cx - size * 0.3, cy + (dy - 0.55) * size, cx + size * 0.3, cy + (dy + 0.55) * size, cx + size * 0.85, cy + dy * size);
      ctx.stroke();
    }
  } else if (suit.shape === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.95);
    ctx.bezierCurveTo(cx + size * 0.95, cy - size * 0.2, cx + size * 0.55, cy + size * 0.85, cx, cy + size * 0.95);
    ctx.bezierCurveTo(cx - size * 0.55, cy + size * 0.85, cx - size * 0.95, cy - size * 0.2, cx, cy - size * 0.95);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = size * 0.12;
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.8); ctx.lineTo(cx, cy + size * 0.85); ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? size * 0.95 : size * 0.42;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Stylised creature portraits: each art key is a distinct silhouette
// built from circles, arcs and wedges in the suit palette.
export function drawCreatureArt(ctx, art, cx, cy, size, suit) {
  const main = suit.color, deep = suit.deep;
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  const body = (rx, ry, dy = 0, color = main) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, dy, rx * s, ry * s, 0, 0, Math.PI * 2); ctx.fill();
  };
  const eye = (dx, dy) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(dx * s, dy * s, 0.11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d3557';
    ctx.beginPath(); ctx.arc(dx * s, dy * s, 0.055 * s, 0, Math.PI * 2); ctx.fill();
  };
  const ear = (dx, dy, flip = 1) => {
    ctx.fillStyle = deep;
    ctx.beginPath();
    ctx.moveTo(dx * s, dy * s);
    ctx.lineTo((dx + 0.16 * flip) * s, (dy - 0.42) * s);
    ctx.lineTo((dx + 0.34 * flip) * s, dy * s);
    ctx.closePath(); ctx.fill();
  };
  const wing = (flip) => {
    ctx.fillStyle = deep; ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0.1 * flip * s, 0);
    ctx.quadraticCurveTo(0.95 * flip * s, -0.55 * s, 0.9 * flip * s, 0.25 * s);
    ctx.quadraticCurveTo(0.45 * flip * s, 0.1 * s, 0.1 * flip * s, 0.3 * s);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  };
  switch (art) {
    case 'pup': case 'fox': case 'cat':
      ear(-0.42, -0.28, -1); ear(0.42, -0.28, 1); body(0.55, 0.5); eye(-0.2, -0.05); eye(0.2, -0.05);
      ctx.fillStyle = deep; ctx.beginPath(); ctx.ellipse(0, 0.22 * s, 0.13 * s, 0.09 * s, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'whale': case 'eel': case 'ray': case 'seal':
      wing(-1); wing(1); body(0.72, 0.42); eye(-0.3, -0.08); eye(0.3, -0.08);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.3 * s, 0.25, Math.PI - 0.25); ctx.stroke();
      break;
    case 'turtle': case 'crab': case 'mole':
      body(0.66, 0.48, 0.08, deep); body(0.5, 0.36, 0.02); eye(-0.18, -0.16); eye(0.18, -0.16);
      ctx.fillStyle = main;
      for (const dx of [-0.72, 0.72]) { ctx.beginPath(); ctx.arc(dx * s, -0.25 * s, 0.2 * s, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'owl': case 'herald': case 'bard': case 'diver':
      wing(-1); wing(1); body(0.46, 0.58); eye(-0.18, -0.18); eye(0.18, -0.18);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-0.12 * s, 0.02 * s); ctx.lineTo(0.12 * s, 0.02 * s); ctx.lineTo(0, 0.24 * s); ctx.closePath(); ctx.fill();
      break;
    case 'queen': case 'titan': case 'stag':
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(i * 0.22 * s - 0.09 * s, -0.42 * s);
        ctx.lineTo(i * 0.22 * s, -0.85 * s);
        ctx.lineTo(i * 0.22 * s + 0.09 * s, -0.42 * s);
        ctx.closePath(); ctx.fill();
      }
      body(0.5, 0.55, 0.08); eye(-0.19, -0.02); eye(0.19, -0.02);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.arc(0, 0.18 * s, 0.22 * s, 0.3, Math.PI - 0.3); ctx.stroke();
      break;
    case 'balloon': case 'jelly': case 'glider': case 'moth':
      wing(-1); wing(1); body(0.52, 0.46, -0.1); eye(-0.18, -0.16); eye(0.18, -0.16);
      ctx.strokeStyle = deep; ctx.lineWidth = 0.06 * s;
      for (const dx of [-0.3, 0, 0.3]) {
        ctx.beginPath(); ctx.moveTo(dx * s, 0.3 * s);
        ctx.quadraticCurveTo((dx + 0.12) * s, 0.55 * s, dx * s, 0.8 * s); ctx.stroke();
      }
      break;
    default: // imp, ape, drake and friends
      ear(-0.4, -0.2, -1); ear(0.4, -0.2, 1); body(0.52, 0.52); eye(-0.2, -0.08); eye(0.2, -0.08);
      ctx.fillStyle = '#ffffff';
      for (const dx of [-0.14, 0.14]) {
        ctx.beginPath(); ctx.moveTo((dx - 0.07) * s, 0.24 * s); ctx.lineTo((dx + 0.07) * s, 0.24 * s); ctx.lineTo(dx * s, 0.42 * s); ctx.closePath(); ctx.fill();
      }
  }
  ctx.restore();
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITIES[card.rarity];
  ctx.save();
  if (opts.shadow !== false) {
    ctx.fillStyle = 'rgba(7,59,76,0.28)';
    roundRectPath(ctx, x + 4, y + 7, w, h, w * 0.09); ctx.fill();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, rarity.frame); grad.addColorStop(1, suit.soft);
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.lineWidth = Math.max(3, w * 0.028);
  ctx.strokeStyle = opts.highlight ? '#ef476f' : rarity.trim;
  roundRectPath(ctx, x, y, w, h, w * 0.09); ctx.stroke();
  // Suit banner across the top.
  ctx.fillStyle = suit.color;
  roundRectPath(ctx, x + w * 0.05, y + h * 0.04, w * 0.9, h * 0.16, w * 0.05); ctx.fill();
  drawSuitShape(ctx, card.suit, x + w * 0.2, y + h * 0.12, w * 0.11, '#ffffff');
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(w * 0.115)}px system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name.toUpperCase(), x + w * 0.34, y + h * 0.125, w * 0.62);
  // Art window.
  const artY = y + h * 0.23, artH = h * 0.42;
  const sky = ctx.createLinearGradient(x, artY, x, artY + artH);
  sky.addColorStop(0, '#aee7ff'); sky.addColorStop(1, suit.soft);
  ctx.fillStyle = sky;
  roundRectPath(ctx, x + w * 0.06, artY, w * 0.88, artH, w * 0.05); ctx.fill();
  drawCreatureArt(ctx, card.art, x + w / 2, artY + artH / 2, w * 0.3, suit);
  drawSuitShape(ctx, card.suit, x + w * 0.85, artY + artH * 0.2, w * 0.09);
  // Huge power numeral.
  ctx.fillStyle = suit.deep;
  ctx.font = `900 ${Math.round(w * 0.3)}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(String(card.power + (card.bonus || 0)), x + w * 0.07, y + h * 0.835);
  ctx.font = `800 ${Math.round(w * 0.09)}px system-ui, sans-serif`;
  ctx.fillText('POWER', x + w * 0.08, y + h * 0.93);
  // Cost gem.
  const gemX = x + w * 0.82, gemY = y + h * 0.79;
  ctx.fillStyle = '#118ab2';
  ctx.beginPath();
  ctx.moveTo(gemX, gemY - w * 0.14); ctx.lineTo(gemX + w * 0.12, gemY);
  ctx.lineTo(gemX, gemY + w * 0.14); ctx.lineTo(gemX - w * 0.12, gemY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(w * 0.17)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.cost), gemX, gemY + 1);
  ctx.fillStyle = suit.deep;
  ctx.font = `800 ${Math.round(w * 0.082)}px system-ui, sans-serif`;
  ctx.fillText('COST', gemX, y + h * 0.93);
  // Ability text.
  if (w >= 110) {
    ctx.fillStyle = '#1d3557';
    ctx.font = `700 ${Math.round(w * 0.082)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(card.text, x + w / 2, y + h * 0.678, w * 0.92);
  }
  // Rarity gems.
  for (let i = 0; i < rarity.gems; i++) {
    ctx.fillStyle = rarity.trim;
    ctx.beginPath(); ctx.arc(x + w * 0.5 + (i - (rarity.gems - 1) / 2) * w * 0.09, y + h * 0.215, w * 0.028, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, hue = '#118ab2') {
  ctx.save();
  ctx.fillStyle = 'rgba(7,59,76,0.25)';
  roundRectPath(ctx, x + 3, y + 5, w, h, w * 0.09); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, hue); grad.addColorStop(1, '#073b4c');
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, w * 0.03);
  roundRectPath(ctx, x + w * 0.07, y + h * 0.05, w * 0.86, h * 0.9, w * 0.06); ctx.stroke();
  drawSuitShape(ctx, 'sun', x + w / 2, y + h * 0.42, w * 0.26, '#ffd166');
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(w * 0.13)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SUNFALL', x + w / 2, y + h * 0.72);
  ctx.fillText('REGATTA', x + w / 2, y + h * 0.84);
  ctx.restore();
}
