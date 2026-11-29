// Keyboard and mouse, read once per frame. Dragging a mote guides that mote; dragging
// anywhere else on the ring turns every mote still awake, together, at the same slow
// pace. Arrow keys nudge the selected mote; Tab moves the selection along. Every action
// is handed to the world as plain numbers, and the world clamps how fast anything moves.
import { CENTRE, FIELD, TRACK_RADIUS } from './config.js';
import { angleDifference } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_RESTART = 4;

const TWO_PI = Math.PI * 2;

export function createInput(canvas, world) {
  const actions = { ringDelta: 0, moteTargets: [], nudge: 0, nudgeIndex: -1 };
  let queued = 0;
  let dragging = null;
  let lastPointerAngle = 0;
  let leftHeld = false;
  let rightHeld = false;

  /** The pointer's angle around the track centre, in the world's own radians. */
  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (FIELD.width / rect.width) - CENTRE.x;
    const y = (event.clientY - rect.top) * (FIELD.height / rect.height) - CENTRE.y;
    return Math.atan2(x, -y);
  }

  function pointerRadius(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (FIELD.width / rect.width) - CENTRE.x;
    const y = (event.clientY - rect.top) * (FIELD.height / rect.height) - CENTRE.y;
    return Math.hypot(x, y);
  }

  function moteNear(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (FIELD.width / rect.width);
    const y = (event.clientY - rect.top) * (FIELD.height / rect.height);
    let best = null;
    let bestDistance = 52;
    for (const mote of world.state.motes) {
      if (mote.settled) continue;
      const at = world.motePosition(mote);
      const distance = Math.hypot(at.x - x, at.y - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = mote;
      }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const mote = moteNear(event);
    if (mote) {
      dragging = { kind: 'mote', index: mote.index };
      world.state.selected = mote.index;
    } else if (Math.abs(pointerRadius(event) - TRACK_RADIUS) < 120) {
      dragging = { kind: 'ring' };
      lastPointerAngle = pointerAngle(event);
    }
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    if (dragging.kind === 'mote') {
      actions.moteTargets = [{ index: dragging.index, angle: pointerAngle(event) }];
    } else {
      const angle = pointerAngle(event);
      actions.ringDelta += angleDifference(lastPointerAngle, angle);
      lastPointerAngle = angle;
    }
  });

  function endDrag() {
    dragging = null;
    actions.moteTargets = [];
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      queued |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      queued |= ACTION_MUTE;
    } else if (event.key === 'r' || event.key === 'R') {
      queued |= ACTION_RESTART;
    } else if (event.key === 'Tab') {
      const awake = world.state.motes.filter((mote) => !mote.settled);
      if (awake.length > 0) {
        const at = awake.findIndex((mote) => mote.index === world.state.selected);
        world.state.selected = awake[(at + 1) % awake.length].index;
      }
      event.preventDefault();
    } else if (event.key === 'ArrowLeft') {
      leftHeld = true;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      rightHeld = true;
      event.preventDefault();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') leftHeld = false;
    if (event.key === 'ArrowRight') rightHeld = false;
  });

  /** The frame's actions, and the queued one-shot keys, both consumed on read. */
  function takeActions() {
    const nudge = leftHeld ? -1 : rightHeld ? 1 : 0;
    const read = {
      ringDelta: actions.ringDelta,
      moteTargets: actions.moteTargets,
      nudge,
      nudgeIndex: world.state.selected,
    };
    actions.ringDelta = 0;
    const keys = queued;
    queued = 0;
    return { ...read, keys };
  }

  return { takeActions };
}
