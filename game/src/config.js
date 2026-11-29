// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on screen size.

export const FIELD = { width: 1280, height: 720 };
export const CENTRE = { x: 640, y: 388 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Twelve dream motes ride one circular track, one for each phase of the moon. */
export const MOTES = 12;
export const TRACK_RADIUS = 224;
export const MOTE_RADIUS = 27;

/** How close, in degrees, a mote must be to its slot before it softly settles. */
export const SETTLE_TOLERANCE_DEG = 7;

/** The slowest the game ever moves: nothing here hurries. Degrees per second. */
export const MOTE_SPEED_DEG = 34;
export const RING_SPEED_DEG = 42;
export const NUDGE_SPEED_DEG = 22;

/** The breathing cue: three slow breaths, four seconds in, six seconds out. */
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_CYCLES = 3;

/** How dark the scene gets once every mote is home (0 is unchanged, 1 is black). */
export const DIM_MAX = 0.62;

/** The pad's loudest and quietest gains; the sound fades as the scene dims. */
export const VOLUME = { loud: 0.16, quiet: 0.05 };

/** Soft pastel for each mote, in moon-phase order. */
export const MOTE_COLOURS = [
  '#cdd7f6', '#d9c8ef', '#eec9dd', '#f6cdbd', '#f9dfae', '#e9e2b8',
  '#cfe8c9', '#bfe3d8', '#bcd9ef', '#c9c2ec', '#e3bcd9', '#f2c6a8',
];

export const PALETTE = {
  skyTop: '#252a4a',
  skyBottom: '#12142a',
  star: '#e8ecff',
  moon: '#f5e9c8',
  moonGlow: '#e8d9a8',
  track: '#4a5170',
  slot: '#8b93b8',
  text: '#eef1f5',
  muted: '#aab1cc',
  dim: '#070818',
  breathRing: '#f5e9c8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
