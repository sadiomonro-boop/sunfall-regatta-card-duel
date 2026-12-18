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

// Creature portraits: every art key is its OWN silhouette — floppy-eared
// pup, kite-tailed fox, spouting whale, helmeted diver, branching-antler
// stag, striped balloon — so cards differ by shape, not just colour,
// and read as different creatures even at thumbnail size.
export function drawCreatureArt(ctx, art, cx, cy, size, suit) {
  const main = suit.color, deep = suit.deep;
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  const ell = (x, y, rx, ry, color = main, rot = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x * s, y * s, rx * s, ry * s, rot, 0, Math.PI * 2); ctx.fill();
  };
  const circ = (x, y, r, color = main) => ell(x, y, r, r, color);
  const poly = (pts, color = main) => {
    ctx.fillStyle = color; ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s));
    ctx.closePath(); ctx.fill();
  };
  const line = (pts, color, w = 0.07) => {
    ctx.strokeStyle = color; ctx.lineWidth = w * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s));
    ctx.stroke();
  };
  const eye = (dx, dy, r = 0.1) => {
    circ(dx, dy, r, '#ffffff'); circ(dx, dy, r * 0.52, '#1d3557');
  };
  const eyes = (dx = 0.19, dy = -0.08, r = 0.1) => { eye(-dx, dy, r); eye(dx, dy, r); };
  const smile = (y = 0.14, r = 0.2) => {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.06 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, y * s, r * s, 0.35, Math.PI - 0.35); ctx.stroke();
  };
  const wingPair = (spread = 0.95, color = deep) => {
    for (const f of [-1, 1]) {
      ctx.fillStyle = color; ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(0.08 * f * s, -0.05 * s);
      ctx.quadraticCurveTo(spread * f * s, -0.62 * s, (spread - 0.05) * f * s, 0.28 * s);
      ctx.quadraticCurveTo(0.42 * f * s, 0.08 * s, 0.08 * f * s, 0.34 * s);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
  };
  switch (art) {
    case 'pup': // floppy ears, snout, tongue out
      ell(-0.52, -0.18, 0.2, 0.42, deep, 0.35); ell(0.52, -0.18, 0.2, 0.42, deep, -0.35);
      circ(0, -0.05, 0.52); circ(-0.3, -0.38, 0.16, '#ffd166');
      ell(0, 0.22, 0.3, 0.22, '#fff7e0'); ell(0, 0.12, 0.13, 0.09, '#1d3557');
      poly([[-0.11, 0.36], [0.11, 0.36], [0.07, 0.62], [-0.07, 0.62]], '#ef476f');
      eyes(0.22, -0.18); break;
    case 'fox': // pointy ears, white cheeks, diamond kite on a string
      line([[0.35, 0.3], [0.62, -0.05], [0.78, -0.42]], '#073b4c', 0.035);
      poly([[0.78, -0.78], [0.98, -0.5], [0.78, -0.22], [0.58, -0.5]], '#ef476f');
      poly([[-0.5, -0.25], [-0.62, -0.82], [-0.08, -0.48]], deep);
      poly([[0.5, -0.25], [0.62, -0.82], [0.08, -0.48]], deep);
      poly([[-0.58, -0.3], [0.58, -0.3], [0.34, 0.42], [0, 0.66], [-0.34, 0.42]]);
      poly([[-0.34, 0.18], [0.34, 0.18], [0, 0.66]], '#fff7e0');
      ell(0, 0.42, 0.11, 0.08, '#1d3557'); eyes(0.24, -0.08); break;
    case 'whale': // big body, tail fluke, belly, spout
      poly([[-0.55, 0], [-0.98, -0.42], [-0.9, 0.05], [-0.98, 0.42]], deep);
      ell(0.05, 0, 0.78, 0.46);
      ell(0.12, 0.24, 0.58, 0.26, '#fff7e0');
      poly([[0.05, 0.3], [0.42, 0.72], [0.55, 0.28]], deep);
      for (const dx of [-0.18, 0.05, 0.28])
        line([[0.05, -0.44], [dx, -0.72], [dx * 1.7, -0.82]], '#118ab2', 0.06);
      eye(0.48, -0.1); smile(0.02, 0.24); break;
    case 'herald': // crested bird blowing a trumpet banner
      wingPair(0.8); ell(0, 0.08, 0.44, 0.56);
      for (let i = -1; i <= 1; i++) ell(i * 0.2, -0.62, 0.11, 0.3, '#ffd166', i * 0.4);
      poly([[0.1, -0.18], [0.78, -0.34], [0.78, 0.02], [0.1, 0.02]], '#ffd166');
      poly([[0.62, 0.02], [0.62, 0.42], [0.86, 0.3], [0.86, 0.02]], '#ef476f');
      eyes(0.17, -0.28); ell(0, 0.34, 0.26, 0.3, '#fff7e0'); break;
    case 'moth': // huge spotted wings, antennae, fuzzy body
      for (const f of [-1, 1]) {
        ell(0.58 * f, -0.28, 0.5, 0.34, deep, -0.55 * f);
        ell(0.52 * f, 0.34, 0.42, 0.28, main, 0.5 * f);
        circ(0.72 * f, -0.42, 0.13, '#ffd166'); circ(0.45 * f, -0.12, 0.09, '#ffffff');
      }
      line([[-0.08, -0.5], [-0.34, -0.8], [-0.52, -0.78]], deep, 0.05);
      line([[0.08, -0.5], [0.34, -0.8], [0.52, -0.78]], deep, 0.05);
      ell(0, 0.02, 0.24, 0.58, '#fff7e0'); circ(0, -0.5, 0.2, deep); eyes(0.09, -0.52, 0.07); break;
    case 'queen': // sun-ray halo, crown, gown
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        poly([[Math.cos(a) * 0.42, -0.28 + Math.sin(a) * 0.42],
              [Math.cos(a + 0.16) * 0.78, -0.28 + Math.sin(a + 0.16) * 0.78],
              [Math.cos(a - 0.16) * 0.78, -0.28 + Math.sin(a - 0.16) * 0.78]], '#ffd166');
      }
      poly([[-0.42, 0.78], [-0.2, 0.05], [0.2, 0.05], [0.42, 0.78]], deep);
      circ(0, -0.28, 0.42);
      poly([[-0.3, -0.58], [-0.3, -0.88], [-0.12, -0.66], [0, -0.94], [0.12, -0.66], [0.3, -0.88], [0.3, -0.58]], '#ffb703');
      eyes(0.16, -0.32); smile(-0.18, 0.16); circ(0, 0.32, 0.11, '#ef476f'); break;
    case 'turtle': // domed patterned shell, head, flippers
      ell(-0.62, 0.42, 0.3, 0.14, deep, 0.5); ell(0.62, 0.42, 0.3, 0.14, deep, -0.5);
      circ(0.72, -0.12, 0.24); eye(0.78, -0.18, 0.08);
      ctx.fillStyle = deep; ctx.beginPath();
      ctx.ellipse(-0.05 * s, 0.18 * s, 0.72 * s, 0.55 * s, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = main; ctx.beginPath();
      ctx.ellipse(-0.05 * s, 0.16 * s, 0.58 * s, 0.44 * s, 0, Math.PI, 0); ctx.fill();
      for (const [x, y, r] of [[-0.35, -0.12, 0.17], [0.08, -0.2, 0.2], [0.38, -0.02, 0.14], [-0.05, 0.08, 0.15]])
        circ(x, y, r, '#d8f3dc');
      ell(-0.05, 0.2, 0.74, 0.1, '#ffd166'); break;
    case 'crab': // raised claws, eye stalks, legs
      for (const f of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          line([[0.45 * f, 0.25 + i * 0.12], [0.85 * f, 0.35 + i * 0.2]], deep, 0.08);
        line([[0.4 * f, -0.1], [0.72 * f, -0.42]], deep, 0.11);
        circ(0.8 * f, -0.55, 0.26);
        poly([[0.8 * f, -0.55], [1.02 * f, -0.92], [0.62 * f, -0.8]], '#fff7e0');
        line([[0.16 * f, -0.3], [0.2 * f, -0.58]], deep, 0.06); eye(0.2 * f, -0.64, 0.1);
      }
      ell(0, 0.05, 0.58, 0.42); smile(0.05, 0.2); break;
    case 'ray': // diamond wings, spots, whip tail
      line([[0, 0.35], [0.25, 0.62], [0.62, 0.78]], deep, 0.05);
      poly([[0, -0.62], [1.0, 0.05], [0.35, 0.42], [0, 0.3], [-0.35, 0.42], [-1.0, 0.05]]);
      ell(0, 0.08, 0.34, 0.3, '#caf0f8');
      for (const [x, y] of [[-0.62, -0.05], [0.62, -0.05], [-0.4, 0.18], [0.4, 0.18]])
        circ(x, y, 0.09, '#ffd166');
      eyes(0.15, -0.22); smile(-0.05, 0.15); break;
    case 'diver': // brass helmet, glass porthole, bubbles, hose
      line([[0.42, -0.3], [0.85, -0.55], [0.9, 0.1]], deep, 0.09);
      poly([[-0.42, 0.85], [-0.34, 0.25], [0.34, 0.25], [0.42, 0.85]], deep);
      circ(0, -0.18, 0.56, '#ffb703'); circ(0, -0.18, 0.42, '#073b4c');
      circ(0, -0.14, 0.34, '#ffe8c2'); eyes(0.14, -0.2, 0.08); smile(-0.08, 0.14);
      for (const [x, y, r] of [[-0.72, -0.5, 0.13], [-0.85, -0.15, 0.09], [-0.66, 0.15, 0.07]]) {
        ctx.strokeStyle = '#118ab2'; ctx.lineWidth = 0.045 * s;
        ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, Math.PI * 2); ctx.stroke();
      }
      circ(0, 0.5, 0.12, '#ffd166'); break;
    case 'eel': // S-curve serpent with crest fin and jaw
      const seg = [[-0.75, 0.55], [-0.45, 0.15], [-0.55, -0.3], [-0.1, -0.5], [0.35, -0.35], [0.6, -0.05]];
      for (let i = seg.length - 1; i >= 0; i--)
        circ(seg[i][0], seg[i][1], 0.32 - i * 0.015, i % 2 ? '#2ec4b6' : main);
      for (const [x, y] of seg.slice(1, 5)) poly([[x - 0.12, y - 0.22], [x + 0.05, y - 0.52], [x + 0.18, y - 0.2]], '#ffd166');
      ell(0.66, 0.02, 0.38, 0.3, '#2ec4b6'); eye(0.6, -0.12, 0.11);
      poly([[0.78, 0.12], [1.0, 0.2], [0.8, 0.3]], '#ffffff');
      poly([[0.6, 0.16], [0.74, 0.34], [0.52, 0.3]], '#ffffff'); break;
    case 'seal': // sleek body, whiskers, flippers
      poly([[-0.6, 0.1], [-1.0, -0.25], [-0.92, 0.3], [-1.0, 0.55]], deep);
      ell(0, 0.08, 0.78, 0.42); ell(0.05, 0.3, 0.55, 0.22, '#caf0f8');
      ell(0.25, 0.42, 0.34, 0.13, deep, -0.4);
      circ(0.62, -0.28, 0.34); eye(0.55, -0.36);
      ell(0.82, -0.14, 0.16, 0.12, '#fff7e0'); circ(0.9, -0.2, 0.06, '#1d3557');
      for (const dy of [-0.06, 0.04]) {
        line([[0.85, dy - 0.08], [1.08, dy - 0.14]], '#ffffff', 0.03);
        line([[0.85, dy - 0.02], [1.06, dy + 0.06]], '#ffffff', 0.03);
      } break;
    case 'imp': // sprout on head, pointy ears, toothy grin
      poly([[-0.42, -0.2], [-0.85, -0.45], [-0.5, 0.15]], deep);
      poly([[0.42, -0.2], [0.85, -0.45], [0.5, 0.15]], deep);
      ell(0, 0.12, 0.5, 0.55);
      line([[0, -0.42], [0, -0.68]], '#0b6e4f', 0.07);
      ell(-0.24, -0.74, 0.26, 0.13, '#06d6a0', -0.5); ell(0.24, -0.74, 0.26, 0.13, '#06d6a0', 0.5);
      eyes(0.2, -0.05);
      poly([[-0.22, 0.3], [0.22, 0.3], [0.12, 0.52], [-0.12, 0.52]], '#ffffff');
      line([[0, 0.3], [0, 0.5]], deep, 0.04); break;
    case 'ape': // big round ears, brow, muzzle, leaf hat
      circ(-0.58, -0.1, 0.26, deep); circ(0.58, -0.1, 0.26, deep);
      circ(-0.58, -0.1, 0.13, '#ffe8c2'); circ(0.58, -0.1, 0.13, '#ffe8c2');
      circ(0, 0, 0.56);
      ell(0, -0.28, 0.42, 0.18, deep);
      ell(0, 0.28, 0.36, 0.26, '#ffe8c2');
      ell(-0.13, 0.2, 0.07, 0.05, '#1d3557'); ell(0.13, 0.2, 0.07, 0.05, '#1d3557');
      smile(0.3, 0.18); eyes(0.2, -0.12);
      ell(0.3, -0.58, 0.34, 0.15, '#06d6a0', -0.45); break;
    case 'drake': // horned dragon, snout, wings, belly plates
      wingPair(1.0);
      poly([[-0.3, -0.45], [-0.62, -0.85], [-0.08, -0.62]], '#ffd166');
      poly([[0.3, -0.45], [0.62, -0.85], [0.08, -0.62]], '#ffd166');
      ell(0, 0.05, 0.52, 0.6);
      ell(0, 0.38, 0.3, 0.34, '#d8f3dc');
      for (const dy of [0.22, 0.42, 0.6]) line([[-0.2, dy], [0.2, dy]], deep, 0.04);
      ell(0, -0.12, 0.34, 0.24, '#d8f3dc');
      circ(-0.14, -0.16, 0.06, '#1d3557'); circ(0.14, -0.16, 0.06, '#1d3557');
      poly([[-0.18, 0.02], [-0.05, 0.02], [-0.12, 0.18]], '#ffffff');
      poly([[0.05, 0.02], [0.18, 0.02], [0.12, 0.18]], '#ffffff');
      eyes(0.24, -0.38); break;
    case 'bard': // feathered hat, lute, music note
      ell(0, 0.15, 0.48, 0.55);
      ell(0, -0.42, 0.58, 0.16, deep); ell(0, -0.56, 0.36, 0.24, deep);
      ell(0.52, -0.78, 0.13, 0.34, '#ef476f', -0.6);
      circ(0.42, 0.42, 0.34, '#ffb703'); circ(0.42, 0.42, 0.15, '#8a5a44');
      line([[0.6, 0.22], [0.92, -0.18]], '#8a5a44', 0.1);
      circ(-0.72, -0.35, 0.13, '#5a189a');
      line([[-0.6, -0.38], [-0.6, -0.78], [-0.38, -0.7]], '#5a189a', 0.07);
      eyes(0.18, -0.12); smile(0.02, 0.16); break;
    case 'titan': // walking tree: canopy, trunk face, branch arms, roots
      line([[-0.3, 0.1], [-0.85, -0.25]], '#8a5a44', 0.13);
      line([[0.3, 0.1], [0.85, -0.25]], '#8a5a44', 0.13);
      poly([[-0.34, 0.85], [-0.24, -0.15], [0.24, -0.15], [0.34, 0.85]], '#8a5a44');
      for (const dx of [-0.3, 0, 0.3]) line([[dx * 0.6, 0.8], [dx * 1.5, 0.95]], '#8a5a44', 0.09);
      circ(-0.42, -0.42, 0.38, deep); circ(0.42, -0.42, 0.38, deep);
      circ(0, -0.62, 0.46); circ(-0.2, -0.3, 0.3, '#06d6a0'); circ(0.25, -0.35, 0.26, '#06d6a0');
      for (const [x, y] of [[-0.45, -0.55], [0.1, -0.75], [0.5, -0.4]]) circ(x, y, 0.09, '#ef476f');
      eyes(0.15, 0.18, 0.08); smile(0.32, 0.14); break;
    case 'glider': // leaf wings spread wide, long tail
      for (const f of [-1, 1]) {
        ctx.fillStyle = f < 0 ? deep : main;
        ctx.beginPath();
        ctx.moveTo(0, -0.1 * s);
        ctx.quadraticCurveTo(0.95 * f * s, -0.75 * s, 1.02 * f * s, 0.1 * s);
        ctx.quadraticCurveTo(0.5 * f * s, 0.32 * s, 0, 0.28 * s);
        ctx.closePath(); ctx.fill();
        line([[0.05 * f, 0], [0.9 * f, -0.05]], '#d8f3dc', 0.04);
      }
      line([[0, 0.35], [0.15, 0.7], [0.4, 0.85]], deep, 0.08);
      ell(0.48, 0.82, 0.22, 0.11, '#06d6a0', 0.6);
      ell(0, 0.05, 0.3, 0.42); circ(0, -0.42, 0.26); eyes(0.11, -0.46, 0.08); break;
    case 'cat': // whiskers, comet tail with stars
      line([[0.4, 0.35], [0.8, 0.55], [0.95, 0.25]], '#ffd166', 0.12);
      line([[0.4, 0.45], [0.75, 0.78]], '#ef476f', 0.09);
      poly([[-0.45, -0.3], [-0.55, -0.85], [-0.05, -0.52]], deep);
      poly([[0.45, -0.3], [0.55, -0.85], [0.05, -0.52]], deep);
      poly([[-0.42, -0.42], [-0.47, -0.72], [-0.16, -0.5]], '#ef476f');
      poly([[0.42, -0.42], [0.47, -0.72], [0.16, -0.5]], '#ef476f');
      circ(0, 0, 0.54);
      for (const f of [-1, 1]) for (const dy of [0.08, 0.22])
        line([[0.3 * f, dy], [0.78 * f, dy - 0.06]], '#ffffff', 0.035);
      ell(0, 0.14, 0.1, 0.07, '#ef476f'); eyes(0.22, -0.12); smile(0.16, 0.14); break;
    case 'owl': // ear tufts, giant eye discs, scalloped belly
      wingPair(0.85);
      poly([[-0.42, -0.4], [-0.55, -0.85], [-0.1, -0.58]], deep);
      poly([[0.42, -0.4], [0.55, -0.85], [0.1, -0.58]], deep);
      ell(0, 0.02, 0.52, 0.62);
      circ(-0.22, -0.22, 0.24, '#ffffff'); circ(0.22, -0.22, 0.24, '#ffffff');
      circ(-0.22, -0.22, 0.11, '#1d3557'); circ(0.22, -0.22, 0.11, '#1d3557');
      poly([[-0.13, 0.02], [0.13, 0.02], [0, 0.24]], '#ffd166');
      for (const [x, y] of [[-0.2, 0.42], [0.05, 0.48], [0.28, 0.4], [-0.05, 0.66], [0.2, 0.64]])
        circ(x, y, 0.1, '#e9d8fd');
      break;
    case 'jelly': // spotted dome, wavy tentacles, star core
      for (const dx of [-0.42, -0.15, 0.15, 0.42]) {
        ctx.strokeStyle = deep; ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(dx * s, 0.18 * s);
        ctx.quadraticCurveTo((dx + 0.18) * s, 0.5 * s, dx * s, 0.85 * s); ctx.stroke();
      }
      ctx.fillStyle = main; ctx.beginPath();
      ctx.ellipse(0, 0.18 * s, 0.62 * s, 0.62 * s, 0, Math.PI, 0); ctx.fill();
      ell(0, 0.18, 0.62, 0.14, deep);
      for (const [x, y, r] of [[-0.35, -0.25, 0.11], [0.3, -0.35, 0.13], [0.05, -0.12, 0.09]])
        circ(x, y, r, '#e9d8fd');
      eyes(0.2, -0.18, 0.09); smile(-0.05, 0.14); break;
    case 'balloon': // striped envelope, ropes, basket, flag
      for (let i = 0; i < 5; i++)
        ell(0, -0.25, 0.62 - Math.abs(i - 2) * 0.17, 0.58, i % 2 ? deep : main);
      ell(-0.2, -0.45, 0.16, 0.3, 'rgba(255,255,255,0.45)', 0.3);
      line([[-0.3, 0.28], [-0.18, 0.58]], '#073b4c', 0.045);
      line([[0.3, 0.28], [0.18, 0.58]], '#073b4c', 0.045);
      poly([[-0.24, 0.58], [0.24, 0.58], [0.18, 0.88], [-0.18, 0.88]], '#8a5a44');
      line([[0, -0.82], [0, -1.0]], '#073b4c', 0.04);
      poly([[0, -1.0], [0.34, -0.92], [0, -0.84]], '#ffd166');
      eyes(0.18, -0.28, 0.09); smile(-0.14, 0.15); break;
    case 'stag': // branching antlers, long face, star between
      for (const f of [-1, 1]) {
        line([[0.22 * f, -0.45], [0.55 * f, -0.85], [0.8 * f, -0.95]], '#8a5a44', 0.09);
        line([[0.42 * f, -0.68], [0.45 * f, -1.0]], '#8a5a44', 0.07);
        line([[0.62 * f, -0.88], [0.85 * f, -0.72]], '#8a5a44', 0.07);
        ell(0.52 * f, -0.3, 0.24, 0.12, deep, -0.6 * f);
      }
      ell(0, 0.05, 0.44, 0.62);
      ell(0, 0.42, 0.26, 0.3, '#e9d8fd');
      ell(0, 0.55, 0.12, 0.09, '#5a189a');
      eyes(0.2, -0.12); circ(0, -0.72, 0.1, '#ffd166'); break;
    case 'mole': // star nose, digging claws, dirt mound
      ell(0, 0.62, 0.85, 0.3, '#8a5a44');
      ell(0, 0.05, 0.56, 0.58);
      for (const f of [-1, 1]) {
        ell(0.62 * f, 0.38, 0.26, 0.2, '#ffe8c2', -0.5 * f);
        for (let i = 0; i < 3; i++)
          poly([[0.78 * f, 0.28 + i * 0.14], [1.0 * f, 0.34 + i * 0.14], [0.76 * f, 0.42 + i * 0.14]], '#ffffff');
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        line([[Math.cos(a) * 0.08, -0.05 + Math.sin(a) * 0.08],
              [Math.cos(a) * 0.3, -0.05 + Math.sin(a) * 0.3]], '#ef476f', 0.09);
      }
      circ(0, -0.05, 0.12, '#ef476f');
      eyes(0.3, -0.42, 0.07); break;
    default:
      circ(0, 0, 0.55); eyes(); smile();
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
  ctx.font = `900 ${Math.round(w * 0.105)}px system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name.toUpperCase(), x + w * 0.33, y + h * 0.125, w * 0.63);
  // Art window.
  const artY = y + h * 0.23, artH = h * 0.42;
  const sky = ctx.createLinearGradient(x, artY, x, artY + artH);
  sky.addColorStop(0, '#aee7ff'); sky.addColorStop(1, suit.soft);
  ctx.fillStyle = sky;
  roundRectPath(ctx, x + w * 0.06, artY, w * 0.88, artH, w * 0.05); ctx.fill();
  drawCreatureArt(ctx, card.art, x + w / 2, artY + artH / 2, w * 0.34, suit);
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
