// How much the device can draw. Phones start lighter, and a slow device gets fewer pixels.
export const PHONE = matchMedia('(pointer: coarse)').matches;
export const SHADOW_SIZE = PHONE ? 2048 : 4096;
export const SHADOW_EVERY = PHONE ? 2 : 1; // frames between redrawing the shadows

const SHARP = Math.min(devicePixelRatio, 2);
const RATIOS = [SHARP, ...[1.6, 1.3, 1].filter(r => r < SHARP)]; // sharpness, step by step down
const SLOW = 1000 / 45, FRAMES = 60; // look at so many frames at a time

// call frame() every frame; onChange: the ratio is different now
export function createQuality(onChange) {
  let step = 0, frames = -FRAMES, sum = 0, last = 0, before = Infinity; // the first frames are always slow, skip them
  return {
    get ratio() { return RATIOS[step]; },
    frame() {
      const now = performance.now(), dt = now - last;
      last = now;
      if (dt > 250) return; // the tab was hidden
      if (++frames <= 0) return;
      sum += dt;
      if (frames < FRAMES) return;
      const average = sum / frames;
      frames = sum = 0;
      if (average < SLOW || before === null) return;
      if (average > before * .92) { // fewer pixels did not help, for example in the power saving mode: go back and stay
        step--;
        before = null;
      } else if (step < RATIOS.length - 1) {
        step++;
        before = average;
      } else return;
      onChange();
    },
  };
}
