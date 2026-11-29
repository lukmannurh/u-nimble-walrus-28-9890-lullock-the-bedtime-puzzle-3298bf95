// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves through four screens: title, play, breathing cue, good night.
//
// ?seed=N fixes the night's deal. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_SETTLE, PHASE_BREATH, PHASE_DONE, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createLullabyAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createLullabyAudio();

function runShot(name) {
  const screen = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = PHASE_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    world.begin();
    screen = PHASE_PLAY;
    audio.ensure();
    audio.setProgress(0);
    announce('Playing. Guide each mote to the slot showing its moon.');
  }

  function restartSession() {
    world.reset();
    screen = PHASE_TITLE;
    announce('Lullock. Press Space or click to start.');
  }

  function handleKeys(keys) {
    if (keys & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (keys & ACTION_RESTART && (screen === PHASE_DONE || screen === PHASE_BREATH)) {
      restartSession();
      return;
    }
    if (keys & ACTION_CONFIRM) {
      if (screen === PHASE_TITLE) beginSession();
      else if (screen === PHASE_DONE) restartSession();
    }
  }

  function step() {
    const { keys, ...actions } = input.takeActions();
    handleKeys(keys);
    if (screen === PHASE_TITLE) {
      world.step(STEP, {});
      return;
    }
    const events = world.step(STEP, actions);
    if (events & EVENT_SETTLE) {
      audio.setProgress(world.progress());
      audio.chime(world.progress());
      if (world.state.phase === PHASE_BREATH) {
        announce('All the motes are home. Breathe in… breathe out…');
      }
    }
    if (world.state.phase === PHASE_DONE && screen !== PHASE_DONE) {
      screen = PHASE_DONE;
      announce('Good night. The motes are home.');
    } else if (world.state.phase === PHASE_BREATH && screen !== PHASE_BREATH) {
      screen = PHASE_BREATH;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen);
  }

  // Leaving the tab pauses the session's sound rather than letting it play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.setProgress(world.progress());
  });

  // The first click anywhere wakes the sound and, on the title screen, begins.
  canvas.addEventListener('pointerdown', () => {
    audio.ensure();
    if (screen === PHASE_TITLE) beginSession();
    else if (screen === PHASE_DONE) restartSession();
  });

  announce('Lullock. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
