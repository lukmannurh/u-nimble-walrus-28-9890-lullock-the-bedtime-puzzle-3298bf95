// Everything the player sees, painted on one canvas: the night sky, the stars that come
// out as the session dims, the moon in the middle, the track with its twelve slots, the
// dream motes riding it, and the breathing cue that closes the night. The scene is drawn
// bright at the start and a dark veil is laid over it as motes settle, so the palette
// stays readable all the way down; the words are always painted last, above the veil.
import {
  BREATH_IN_SECONDS, BREATH_OUT_SECONDS, CENTRE, DIM_MAX, FIELD, FONT, FONT_UI,
  MOTES, MOTE_COLOURS, MOTE_RADIUS, PALETTE, TRACK_RADIUS,
} from './config.js';
import { PHASE_BREATH, PHASE_DONE, PHASE_TITLE } from './world.js';
import { createRandom, range } from './random.js';

const TWO_PI = Math.PI * 2;

/** A gentle ease for the breathing circle: no sudden jumps, ever. */
function smoothstep(from, to, value) {
  const clamped = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return clamped * clamped * (3 - 2 * clamped);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;

  // The stars are dealt once, from a fixed seed, so every night has the same sky.
  const starRandom = createRandom(20261129);
  const stars = Array.from({ length: 110 }, () => ({
    x: range(starRandom, 0, FIELD.width),
    y: range(starRandom, 0, FIELD.height),
    radius: range(starRandom, 0.6, 1.8),
    twinkle: range(starRandom, 0, TWO_PI),
  }));

  /** One moon phase, `illumination` 0 (new) to 1 (full), lit from the right. */
  function drawMoonPhase(x, y, radius, illumination) {
    const rx = radius * Math.abs(1 - 2 * illumination);
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, Math.PI / 2, false);
    ctx.ellipse(x, y, rx, radius, 0, Math.PI / 2, Math.PI * 1.5, illumination < 0.5);
    ctx.closePath();
    ctx.fill();
  }

  function drawSky(progress, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const starAlpha = 0.1 + 0.8 * progress;
    for (const star of stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(time * 0.7 + star.twinkle);
      ctx.globalAlpha = starAlpha * twinkle;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(progress) {
    const glow = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 8, CENTRE.x, CENTRE.y, 130);
    glow.addColorStop(0, 'rgba(245, 233, 200, 0.34)');
    glow.addColorStop(1, 'rgba(245, 233, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(CENTRE.x - 130, CENTRE.y - 130, 260, 260);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, 58, 0, TWO_PI);
    ctx.fill();
    // The dusk arc: a thin ring around the moon that fills as motes come home.
    ctx.strokeStyle = 'rgba(245, 233, 200, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, 76, -Math.PI / 2, -Math.PI / 2 + progress * TWO_PI);
    ctx.stroke();
  }

  function drawTrack(state, drift) {
    ctx.strokeStyle = PALETTE.track;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, TRACK_RADIUS, 0, TWO_PI);
    ctx.stroke();
    // Each slot shows the moon phase its mote carries, faint until the mote arrives.
    for (const mote of state.motes) {
      const angle = mote.slot + drift;
      const x = CENTRE.x + TRACK_RADIUS * Math.sin(angle);
      const y = CENTRE.y - TRACK_RADIUS * Math.cos(angle);
      ctx.globalAlpha = mote.settled ? 0.95 : 0.4;
      ctx.fillStyle = PALETTE.slot;
      drawMoonPhase(x, y, 13, mote.phase);
      if (mote.settled) {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = PALETTE.moonGlow;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 19, 0, TWO_PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawMotes(state, drift) {
    for (const mote of state.motes) {
      const angle = mote.angle + drift;
      const x = CENTRE.x + TRACK_RADIUS * Math.sin(angle);
      const y = CENTRE.y - TRACK_RADIUS * Math.cos(angle);
      const settled = mote.settled;
      const radius = MOTE_RADIUS * (settled ? 1.06 : 1);
      // A soft halo while a mote is still glowing from settling.
      if (mote.glow > 0.02) {
        ctx.globalAlpha = mote.glow * 0.55;
        ctx.fillStyle = MOTE_COLOURS[mote.index];
        ctx.beginPath();
        ctx.arc(x, y, radius + 16 * mote.glow, 0, TWO_PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const body = ctx.createRadialGradient(x - 8, y - 9, 2, x, y, radius);
      body.addColorStop(0, '#ffffff');
      body.addColorStop(0.35, MOTE_COLOURS[mote.index]);
      body.addColorStop(1, settled ? '#7d86ad' : '#565e85');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(30, 32, 58, 0.92)';
      drawMoonPhase(x, y, 12, mote.phase);
      if (state.selected === mote.index && !settled) {
        ctx.strokeStyle = 'rgba(238, 241, 245, 0.8)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, radius + 7, 0, TWO_PI);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  function drawTitle() {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 62px ${FONT}`;
    ctx.fillText('Lullock', CENTRE.x, 96);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 20px ${FONT}`;
    ctx.fillText('a slow puzzle for switching off', CENTRE.x, 128);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `16px ${FONT_UI}`;
    ctx.fillText('click or press Space to begin', CENTRE.x, 668);
  }

  function drawHints() {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('drag a mote home · drag the ring to turn them all · ← → nudge · M sound', CENTRE.x, 668);
  }

  function drawBreath(state) {
    const inCycle = state.breathTime - state.breathCycle * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS);
    const fraction = state.breathIn
      ? smoothstep(0, BREATH_IN_SECONDS, inCycle)
      : 1 - smoothstep(0, BREATH_OUT_SECONDS, inCycle - BREATH_IN_SECONDS);
    const radius = 62 + 56 * fraction;
    const ring = ctx.createRadialGradient(CENTRE.x, CENTRE.y, radius * 0.4, CENTRE.x, CENTRE.y, radius);
    ring.addColorStop(0, 'rgba(245, 233, 200, 0.10)');
    ring.addColorStop(1, 'rgba(245, 233, 200, 0.02)');
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = PALETTE.breathRing;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius, 0, TWO_PI);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `30px ${FONT}`;
    ctx.fillText(state.breathIn ? 'breathe in…' : 'breathe out…', CENTRE.x, CENTRE.y + 10);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('let the night finish the sentence', CENTRE.x, 668);
  }

  function drawDone() {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `44px ${FONT}`;
    ctx.fillText('Good night.', CENTRE.x, 360);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 20px ${FONT}`;
    ctx.fillText('the motes are home', CENTRE.x, 398);
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText('click or press R to begin again', CENTRE.x, 668);
  }

  /**
   * Paint one frame. `screen` is the world's phase; `time` is the world's own clock, so
   * a screenshot staged from a fixed seed paints the same frame every time.
   */
  function draw(state, screen) {
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    const progress = state.settledCount / MOTES;
    const drift = screen === PHASE_TITLE ? state.time * 0.03 : 0;
    drawSky(progress, state.time);
    drawMoon(progress);
    drawTrack(state, drift);
    drawMotes(state, drift);
    // The veil: laid over the scene, never over the words.
    const dim = screen === PHASE_BREATH || screen === PHASE_DONE
      ? 0.72
      : DIM_MAX * smoothstep(0, 1, progress);
    if (dim > 0.001) {
      ctx.fillStyle = PALETTE.dim;
      ctx.globalAlpha = dim;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.globalAlpha = 1;
    }
    if (screen === PHASE_TITLE) drawTitle();
    else if (screen === PHASE_BREATH) drawBreath(state);
    else if (screen === PHASE_DONE) drawDone();
    else drawHints();
  }

  return { draw };
}
