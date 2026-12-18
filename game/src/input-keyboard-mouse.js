// Keyboard + mouse input: click a card then a lane, or keys 1-5 to
// pick a card and Q/W/E to drop it in a lane. Space ends the turn,
// R restarts the seeded run, M mutes the synth, Esc deselects.

import { handCardRect, laneRect, END_TURN_BTN } from './table-renderer.js';
import { TITLE_START_BTN, DRAFT_CARD_RECTS, END_RESTART_BTN } from './screens-title-draft-end.js';

export function toGameCoords(canvas, event, view) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * view.w,
    y: (event.clientY - rect.top) / rect.height * view.h,
  };
}

export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
         point.y >= rect.y && point.y <= rect.y + rect.h;
}

export function handIndexAt(state, point) {
  for (let i = state.hand.length - 1; i >= 0; i--) {
    const r = handCardRect(i, state.hand.length);
    if (inside(point, { ...r, y: r.y - 30 })) return i;
  }
  return -1;
}

export function laneIndexAt(point) {
  for (let i = 0; i < 3; i++) if (inside(point, laneRect(i))) return i;
  return -1;
}

export function draftIndexAt(point) {
  for (let i = 0; i < 3; i++) if (inside(point, DRAFT_CARD_RECTS[i])) return i;
  return -1;
}

export function attachInput(canvas, view, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.onHover(toGameCoords(canvas, event, view));
  });
  canvas.addEventListener('pointerdown', (event) => {
    handlers.onClick(toGameCoords(canvas, event, view));
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); handlers.onEndTurn(); }
    else if (key >= '1' && key <= '5') handlers.onNumberKey(Number(key) - 1);
    else if (key === 'q') handlers.onLaneKey(0);
    else if (key === 'w') handlers.onLaneKey(1);
    else if (key === 'e') handlers.onLaneKey(2);
    else if (key === 'r') handlers.onRestart();
    else if (key === 'm') handlers.onMute();
    else if (key === 'enter') handlers.onConfirm();
    else if (key === 'escape') handlers.onCancel();
  });
}

// Lane hotkey letters shown on the lane headers: Q, W, E left to right.
export const LANE_HOTKEYS = ['Q', 'W', 'E'];

export function isStartButton(point) { return inside(point, TITLE_START_BTN); }
export function isRestartButton(point) { return inside(point, END_RESTART_BTN); }
export function isEndTurnButton(point) {
  return inside(point, { ...END_TURN_BTN, y: END_TURN_BTN.y + 26 });
}
