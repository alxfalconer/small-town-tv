import { swell, settle } from './audio.js';

// Grain swells over the picture, hard cut at its peak, then grain recedes as the new signal settles into focus and register.
// Re-entrant: a tune mid-transition swells again from wherever the grain is, so rapid changes never stack.
const $ = id => document.getElementById(id);
const grain = $('grain'), screen = $('screen'), [rOff, gbOff] = document.querySelectorAll('#reg feOffset');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; // plain dissolve instead
const UP = REDUCED ? 120 : 250, DOWN = REDUCED ? 180 : 800, BASE = .06, PEAK = .8;
let s = 0, k = 0, phase, t0, s0, cut;

export function transition(onCut) {
  cut = onCut;
  if (phase === 'up') return;
  if (!phase) requestAnimationFrame(frame);
  phase = 'up';
  t0 = performance.now();
  s0 = s;
  swell(UP * (1 - s0));
}

function frame(now) {
  const p = Math.min(1, Math.max(0, (now - t0) / (phase === 'up' ? Math.max(1, UP * (1 - s0)) : DOWN)));
  if (phase === 'down') {
    s = k = (1 - p) ** 3; // ease-out
    if (p === 1) phase = null;
  } else {
    s = s0 + (1 - s0) * p * p; // ease-in
    if (p === 1) cut(), phase = 'down', t0 = now, k = 1, settle(DOWN);
  }
  grain.style.opacity = s && !REDUCED ? BASE + (PEAK - BASE) * s : '';
  grain.style.transform = s && !REDUCED ? `scale(${1 + .6 * s})` : ''; // coarser as it thickens
  screen.style.opacity = s && REDUCED ? 1 - s : '';
  screen.classList.toggle('settling', k > 0 && !REDUCED);
  screen.style.setProperty('--k', k);
  rOff.setAttribute('dx', 3 * k);
  gbOff.setAttribute('dx', -3 * k);
  if (phase) requestAnimationFrame(frame);
}
