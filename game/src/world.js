// The night itself: twelve dream motes on one circular track, each carrying one phase of
// the moon, each with a matching slot on the track. A mote settles when it is guided home;
// when all twelve are home the session closes on a slow breathing cue. There is no score,
// no timer and no fail state: the world only ever gets dimmer and quieter.
//
// Angles are radians, measured from the top of the track, clockwise. A mote's `phase` is
// its moon illumination, 0 (new) to 1 (full), and its slot shows the same phase.
import {
  BREATH_CYCLES, BREATH_IN_SECONDS, BREATH_OUT_SECONDS, CENTRE, MOTES,
  MOTE_SPEED_DEG, NUDGE_SPEED_DEG, RING_SPEED_DEG, SETTLE_TOLERANCE_DEG, STEP,
  TRACK_RADIUS,
} from './config.js';
import { range, shuffle } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_DONE = 'done';

export const EVENT_SETTLE = 1;

const DEG = Math.PI / 180;
const TOLERANCE = SETTLE_TOLERANCE_DEG * DEG;
const MOTE_SPEED = MOTE_SPEED_DEG * DEG;
const RING_SPEED = RING_SPEED_DEG * DEG;
const NUDGE_SPEED = NUDGE_SPEED_DEG * DEG;
const BREATH_SECONDS = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
const TWO_PI = Math.PI * 2;

/** The shortest signed turn from `from` to `to`, in (-PI, PI]. */
export function angleDifference(from, to) {
  let delta = (to - from) % TWO_PI;
  if (delta > Math.PI) delta -= TWO_PI;
  if (delta <= -Math.PI) delta += TWO_PI;
  return delta;
}

/** A step toward `to` from `from`, moving at most `maxStep` radians. */
function stepToward(from, to, maxStep) {
  const delta = angleDifference(from, to);
  if (Math.abs(delta) <= maxStep) return to;
  return from + Math.sign(delta) * maxStep;
}

export function createWorld(random) {
  const state = {
    motes: [],
    settledCount: 0,
    phase: PHASE_TITLE,
    time: 0,
    breathTime: 0,
    breathCycle: 0,
    breathIn: true,
    selected: -1,
    lastSettled: -1,
  };

  /** Deal a fresh night: slots evenly spaced, motes scattered, none settled. */
  function reset() {
    const slotBase = range(random, 0, TWO_PI);
    const starts = shuffle(random, Array.from({ length: MOTES }, (_, index) => index));
    state.motes = [];
    for (let index = 0; index < MOTES; index += 1) {
      // Start each mote a good way from every slot, and never on top of another mote.
      const startSlot = starts[index];
      const angle = slotBase + (startSlot + 0.5) * (TWO_PI / MOTES) + range(random, -0.16, 0.16);
      state.motes.push({
        index,
        phase: index / MOTES,
        slot: slotBase + index * (TWO_PI / MOTES),
        angle,
        settled: false,
        glow: 0,
      });
    }
    state.settledCount = 0;
    state.phase = PHASE_TITLE;
    state.time = 0;
    state.breathTime = 0;
    state.breathCycle = 0;
    state.breathIn = true;
    state.selected = -1;
    state.lastSettled = -1;
  }

  /** How far through the night the player is: settled motes over all motes. */
  function progress() {
    return state.settledCount / MOTES;
  }

  /** Where a mote sits on the track, in canvas pixels. */
  function motePosition(mote) {
    return {
      x: CENTRE.x + TRACK_RADIUS * Math.sin(mote.angle),
      y: CENTRE.y - TRACK_RADIUS * Math.cos(mote.angle),
    };
  }

  /**
   * Advance the world one fixed step. `actions` is what the player (or the screenshot
   * autopilot) asked for this step: `ringDelta` turns every unsettled mote together,
   * `moteTargets` guides named motes toward an angle, `nudge` slides the selected mote.
   * Returns a bitmask; EVENT_SETTLE when a mote just came home, with its index in
   * `state.lastSettled`.
   */
  function step(dt, actions) {
    state.time += dt;
    let events = 0;
    if (state.phase === PHASE_TITLE) return events;
    if (state.phase === PHASE_DONE) return events;

    if (state.phase === PHASE_BREATH) {
      state.breathTime += dt;
      state.breathCycle = Math.floor(state.breathTime / BREATH_SECONDS);
      const inCycle = state.breathTime - state.breathCycle * BREATH_SECONDS;
      state.breathIn = inCycle < BREATH_IN_SECONDS;
      if (state.breathCycle >= BREATH_CYCLES) {
        state.phase = PHASE_DONE;
        state.breathCycle = BREATH_CYCLES;
      }
      return events;
    }

    const ring = Math.max(-RING_SPEED * dt, Math.min(RING_SPEED * dt, actions.ringDelta ?? 0));
    for (const mote of state.motes) {
      if (mote.settled) continue;
      mote.angle += ring;
    }
    for (const target of actions.moteTargets ?? []) {
      const mote = state.motes[target.index];
      if (!mote || mote.settled) continue;
      mote.angle = stepToward(mote.angle, target.angle, MOTE_SPEED * dt);
    }
    if (actions.nudge !== undefined && actions.nudgeIndex !== undefined) {
      const mote = state.motes[actions.nudgeIndex];
      if (mote && !mote.settled) mote.angle += actions.nudge * NUDGE_SPEED * dt;
    }

    for (const mote of state.motes) {
      mote.glow = Math.max(0, mote.glow - dt / 2.4);
      if (mote.settled) continue;
      if (Math.abs(angleDifference(mote.angle, mote.slot)) <= TOLERANCE) {
        mote.settled = true;
        mote.angle = mote.slot;
        mote.glow = 1;
        state.settledCount += 1;
        state.lastSettled = mote.index;
        events |= EVENT_SETTLE;
      }
    }

    if (state.settledCount === MOTES) {
      state.phase = PHASE_BREATH;
      state.breathTime = 0;
      state.breathCycle = 0;
      state.breathIn = true;
    }
    return events;
  }

  /** Leave the title screen and begin the session. */
  function begin() {
    if (state.phase === PHASE_TITLE) state.phase = PHASE_PLAY;
  }

  reset();
  return { state, reset, step, begin, progress, motePosition };
}

// Re-exported for the renderer and the input layer, so the angle maths lives in one place.
export { STEP };
