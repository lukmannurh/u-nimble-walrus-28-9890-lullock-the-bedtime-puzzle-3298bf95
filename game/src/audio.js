// All of Lullock's sound, synthesised in the browser with WebAudio: a low two-note pad
// that hums underneath the whole session and a soft chime each time a mote comes home.
// Nothing is loaded from a file. The pad starts on the player's first gesture (browsers
// will not play sound before one) and its gain follows the session: loud at the start,
// a whisper by the breathing cue.
import { VOLUME } from './config.js';

const PAD_NOTES = [110, 164.81, 220];
const CHIME_NOTE = 523.25;

export function createLullabyAudio() {
  let context = null;
  let padGain = null;
  let master = null;
  let muted = false;
  let started = false;

  /** Build the graph on the first gesture; safe to call more than once. */
  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(context.destination);

      // The pad: three sines through one low-pass filter, breathing almost inaudibly.
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 640;
      padGain = context.createGain();
      padGain.gain.value = VOLUME.loud;
      filter.connect(padGain);
      padGain.connect(master);
      for (const frequency of PAD_NOTES) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.detune.value = (frequency === 220 ? -4 : 3);
        voice.connect(filter);
        voice.start();
      }
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.07;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.02;
      swell.connect(swellGain);
      swellGain.connect(padGain.gain);
      swell.start();
      started = true;
      return true;
    } catch {
      context = null;
      return false;
    }
  }

  /** Follow the session: `progress` 0 at the start, 1 when every mote is home. */
  function setProgress(progress) {
    if (!context || !padGain) return;
    const target = VOLUME.loud + (VOLUME.quiet - VOLUME.loud) * progress;
    padGain.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  /** One soft chime, higher and quieter the further the night has gone. */
  function chime(progress) {
    if (!context || !master || muted) return;
    const now = context.currentTime;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = CHIME_NOTE;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.11 * (1 - 0.5 * progress), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    voice.connect(gain);
    gain.connect(master);
    voice.start(now);
    voice.stop(now + 1.7);
  }

  function toggleMute() {
    muted = !muted;
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.1);
    return muted;
  }

  return { ensure, setProgress, chime, toggleMute, get isMuted() { return muted; }, get isStarted() { return started; } };
}
