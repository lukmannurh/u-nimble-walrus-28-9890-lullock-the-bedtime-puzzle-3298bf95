// A tiny seeded random source, so one seed always deals the same night: the same slots,
// the same scattered motes, the same stars. Mulberry32, written here, no library.

/** A function that returns a fresh number in [0, 1) on every call. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max). */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** The Fisher-Yates shuffle, in place, driven by `random`. */
export function shuffle(random, list) {
  for (let index = list.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = list[index];
    list[index] = list[other];
    list[other] = held;
  }
  return list;
}
