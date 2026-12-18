// Status effects that linger on lanes and captains: Sunburn, Soak,
// Bloom, Static and Shield. Icons are drawn big so a still screenshot
// reads the whole board state without zooming.

export const STATUSES = {
  sunburn: { label: 'Sunburn', icon: 'flame', color: '#ef476f', blurb: 'Lane burns both captains for 2' },
  soak:    { label: 'Soak',    icon: 'drop',  color: '#118ab2', blurb: 'Cards here lose power' },
  bloom:   { label: 'Bloom',   icon: 'flower',color: '#06d6a0', blurb: 'Heals its captain each turn' },
  static:  { label: 'Static',  icon: 'bolt',  color: '#9b5de5', blurb: 'Zaps when a card is played' },
  shield:  { label: 'Shield',  icon: 'shield',color: '#ffd166', blurb: 'Blocks damage first' },
  gusted:  { label: 'Gusted',  icon: 'wind',  color: '#8ecae6', blurb: 'Bounced back to hand' },
};

export function emptyLaneStatuses() {
  return { sunburn: 0, soak: 0, bloom: 0, static: 0 };
}

export function applyLaneStatus(lane, statusId, stacks) {
  lane.statuses[statusId] = Math.max(0, (lane.statuses[statusId] || 0) + stacks);
  return lane.statuses[statusId];
}

export function laneStatusPowerDelta(lane, side) {
  // Soak weakens whoever holds the lane; Bloom strengthens its owner.
  let delta = 0;
  if (lane.statuses.soak > 0) delta -= lane.statuses.soak;
  if (lane.statuses.bloom > 0 && side === 'player') delta += lane.statuses.bloom;
  return delta;
}

// Ticks at end of turn; returns human-readable events for the log.
export function tickLaneStatuses(lanes) {
  const events = [];
  for (const lane of lanes) {
    if (lane.statuses.sunburn > 0) {
      events.push({ kind: 'sunburn', laneId: lane.id, amount: 2,
                    text: `${lane.name} Sunburn scorches for 2` });
      lane.statuses.sunburn -= 1;
    }
    if (lane.statuses.bloom > 0) {
      events.push({ kind: 'bloom', laneId: lane.id, amount: lane.statuses.bloom,
                    text: `${lane.name} Bloom heals ${lane.statuses.bloom}` });
    }
    if (lane.statuses.static > 0) lane.statuses.static -= 1;
    if (lane.statuses.soak > 0) lane.statuses.soak -= 1;
  }
  return events;
}

export function absorbWithShield(captain, damage) {
  const blocked = Math.min(captain.shield || 0, damage);
  captain.shield = (captain.shield || 0) - blocked;
  return { blocked, through: damage - blocked };
}

export function clearLaneStatuses(lane) {
  lane.statuses = emptyLaneStatuses();
}

export function statusChipsForLane(lane) {
  const chips = [];
  for (const [id, stacks] of Object.entries(lane.statuses)) {
    if (stacks > 0) chips.push({ id, stacks, ...STATUSES[id] });
  }
  return chips;
}
