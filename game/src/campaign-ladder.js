// The campaign ladder: six named rival captains, each with a deck
// flavour, a telegraphed intent pattern, and boss phases that change
// behaviour at life thresholds. Beat them all to win the Sunfall Cup.

export const RIVALS = [
  { id: 'pip',    name: 'Pip the Kite-Runner', title: 'Regatta Rookie', life: 36, energy: 3,
    suits: ['sun', 'leaf'], hue: '#ff9f1c', portrait: 'pip',
    taunt: 'Catch my kite if you can!', pattern: ['play', 'play', 'gust'] },
  { id: 'marina', name: 'Captain Marina', title: 'Tide Tactician', life: 46, energy: 3,
    suits: ['wave', 'wave', 'star'], hue: '#118ab2', portrait: 'marina',
    taunt: 'The tide always collects.', pattern: ['soak', 'play', 'shield', 'play'] },
  { id: 'bramble',name: 'Bramble Twins', title: 'Canopy Tricksters', life: 54, energy: 4,
    suits: ['leaf', 'sun'], hue: '#06d6a0', portrait: 'twins',
    taunt: 'Two captains, one canopy!', pattern: ['play', 'bloom', 'play', 'gust'] },
  { id: 'vesper', name: 'Vesper Nocturne', title: 'Star Cartographer', life: 62, energy: 4,
    suits: ['star', 'wave'], hue: '#9b5de5', portrait: 'vesper',
    taunt: 'I have already charted your loss.', pattern: ['static', 'play', 'play', 'spark'] },
  { id: 'admiral',name: 'Admiral Goldwind', title: 'Fleet Champion', life: 72, energy: 5,
    suits: ['sun', 'star', 'wave'], hue: '#ffd166', portrait: 'admiral',
    taunt: 'The fleet sails at dawn.', pattern: ['play', 'spark', 'play', 'shield', 'gust'] },
  { id: 'solenne',name: 'SOLENNE, Sunfall Sovereign', title: 'Final Boss — 3 Phases', life: 92, energy: 5,
    suits: ['sun', 'sun', 'star', 'leaf'], hue: '#ef476f', portrait: 'solenne', boss: true,
    taunt: 'The sun sets on your regatta.', pattern: ['spark', 'play', 'sunburn', 'play', 'gust'] },
];

export function rivalAt(index) {
  return RIVALS[Math.min(index, RIVALS.length - 1)];
}

// Boss phases: thresholds flip the intent pattern and add spectacle.
export function bossPhaseFor(rival, life) {
  if (!rival.boss) return { phase: 1, label: '', enraged: false };
  const frac = life / rival.life;
  if (frac > 0.66) return { phase: 1, label: 'PHASE I — RISING SUN', enraged: false };
  if (frac > 0.33) return { phase: 2, label: 'PHASE II — SOLAR FLARE', enraged: true };
  return { phase: 3, label: 'PHASE III — SUNFALL!', enraged: true };
}

export function campaignProgress(state) {
  return RIVALS.map((rival, i) => ({
    rival, index: i,
    state: i < state.rivalIndex ? 'beaten' : i === state.rivalIndex ? 'current' : 'ahead',
  }));
}

export function isFinalRival(index) {
  return index >= RIVALS.length - 1;
}

export function rewardForRival(index) {
  // Alternate card draft and relic draft so the deck visibly grows.
  return index % 2 === 0 ? 'card-draft' : 'relic-draft';
}
