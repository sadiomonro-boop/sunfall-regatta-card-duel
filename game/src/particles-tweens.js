// Feel: tweened card motion (deal, flip, slide, attack lunge), screen
// shake, floating damage numbers, motion trails and confetti bursts.
// Everything is plain canvas particles — no library, no assets.

export function makeFx() {
  return { particles: [], floaters: [], trails: [], impacts: [], shake: 0, flash: 0, banner: null, time: 0 };
}

export function burst(fx, x, y, color, count = 26, speed = 260, sizeMul = 1) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    fx.particles.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 90,
      life: 0.9, maxLife: 0.9, size: (3 + Math.random() * 6) * sizeMul, color,
      shape: ['circle', 'star', 'rect'][i % 3], rot: Math.random() * 6.28 });
  }
}

export function confettiRain(fx, width) {
  const colors = ['#ff9f1c', '#118ab2', '#06d6a0', '#ef476f', '#ffd166', '#9b5de5'];
  for (let i = 0; i < 140; i++) {
    fx.particles.push({ x: Math.random() * width, y: -20 - Math.random() * 220,
      vx: -40 + Math.random() * 80, vy: 120 + Math.random() * 160,
      life: 2.6, maxLife: 2.6, size: 5 + Math.random() * 7,
      color: colors[i % colors.length], shape: 'rect', rot: Math.random() * 6.28 });
  }
}

export function damageFloater(fx, x, y, text, color = '#ef476f', big = false) {
  fx.floaters.push({ x, y, text, color, life: 1.5, maxLife: 1.5, big });
}

export function motionTrail(fx, x, y, w, h, color) {
  fx.trails.push({ x, y, w, h, color, life: 0.35, maxLife: 0.35 });
}

// A spiky clash starburst where two lane stacks collide.
export function impactBurst(fx, x, y, color = '#ffd166', radius = 74) {
  fx.impacts.push({ x, y, color, radius, life: 0.5, maxLife: 0.5, rot: Math.random() * 0.6 });
}

export function screenShake(fx, amount) { fx.shake = Math.min(22, Math.max(fx.shake, amount)); }

export function showBanner(fx, text, sub = '') {
  fx.banner = { text, sub, life: 2.2, maxLife: 2.2 };
}

export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
export function easeOutBack(t) { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

export function updateFx(fx, dt) {
  fx.time += dt;
  fx.shake = Math.max(0, fx.shake - dt * 26);
  fx.flash = Math.max(0, fx.flash - dt * 2.4);
  if (fx.banner) { fx.banner.life -= dt; if (fx.banner.life <= 0) fx.banner = null; }
  for (const p of fx.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 340 * dt; p.rot += dt * 7;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const f of fx.floaters) { f.life -= dt; f.y -= 46 * dt; }
  fx.floaters = fx.floaters.filter((f) => f.life > 0);
  for (const t of fx.trails) t.life -= dt;
  fx.trails = fx.trails.filter((t) => t.life > 0);
  for (const im of fx.impacts) im.life -= dt;
  fx.impacts = fx.impacts.filter((im) => im.life > 0);
}

// A ring shockwave for lane wins and the Regatta Blast.
export function shockwave(fx, x, y, color = '#ffd166') {
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    fx.particles.push({ x, y, vx: Math.cos(angle) * 340, vy: Math.sin(angle) * 340,
      life: 0.55, maxLife: 0.55, size: 7, color, shape: 'circle', rot: 0 });
  }
}

export function shakeOffset(fx) {
  if (fx.shake <= 0) return { x: 0, y: 0 };
  return { x: (Math.random() - 0.5) * fx.shake, y: (Math.random() - 0.5) * fx.shake * 0.7 };
}
