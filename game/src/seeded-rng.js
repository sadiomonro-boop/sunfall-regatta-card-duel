// Seeded runs: every regatta run is reproducible from its seed number.
// The same seed deals the same decks, drafts and rival intents, so a
// player can share a seed and replay a friend's exact campaign.

export function hashSeedText(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeSeededRng(seedNumber) {
  let state = (seedNumber >>> 0) || 2654435769;
  const nextFloat = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    nextFloat,
    nextInt(bound) { return Math.floor(nextFloat() * bound); },
    rangeInt(lo, hi) { return lo + Math.floor(nextFloat() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(nextFloat() * list.length)]; },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    sample(list, count) { return this.shuffle(list).slice(0, count); },
    chance(probability) { return nextFloat() < probability; },
  };
}

export function seedFromUrl(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('seed');
  if (raw !== null && raw !== '') {
    const asNumber = Number(raw);
    return Number.isFinite(asNumber) ? (asNumber >>> 0) : hashSeedText(raw);
  }
  return 20261218;
}

export function dailySeed(date = new Date()) {
  return date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

// A short shareable label for a seed, e.g. seed 20261218 -> "REGATTA-20261218".
export function seedLabel(seed) {
  return `REGATTA-${seed >>> 0}`;
}
