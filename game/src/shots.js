// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// that guides every awake mote toward its own slot at the game's own slow speed, so the
// frame is what a real session looks like at that point and the same seed always gives
// the same frame.
import { STEP } from './config.js';
import { PHASE_BREATH, PHASE_PLAY, PHASE_TITLE, angleDifference } from './world.js';

const START_SECONDS = 6;
const PLAY_SETTLED_TARGET = 5;
const PLAY_LIMIT_SECONDS = 300;
const END_LIMIT_SECONDS = 600;
/** Midway through the first slow breath in, the circle half grown. */
const END_BREATH_SECONDS = 2.5;

/** Every awake mote, guided toward its slot at the game's own pace. */
function autopilotTargets(world) {
  const targets = [];
  for (const mote of world.state.motes) {
    if (!mote.settled) targets.push({ index: mote.index, angle: mote.slot });
  }
  return targets;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, {});
    return PHASE_TITLE;
  }
  world.begin();
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_LIMIT_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    world.step(STEP, { moteTargets: autopilotTargets(world) });
    if (world.state.phase === PHASE_BREATH) break;
    if (name === 'play' && world.state.settledCount >= PLAY_SETTLED_TARGET) break;
  }
  if (name === 'end' && world.state.phase === PHASE_BREATH) {
    for (let index = 0; index < END_BREATH_SECONDS / STEP; index += 1) world.step(STEP, {});
  }
  return world.state.phase === PHASE_BREATH ? PHASE_BREATH : PHASE_PLAY;
}

export { angleDifference };
