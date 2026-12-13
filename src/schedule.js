import { EPOCH, SIGN_ON, STANDBY } from './config.js';

const skew = Date.parse(new URLSearchParams(location.search).get('t')) - Date.now() || 0; // ?t=<ISO> fakes the clock
export const now = () => Date.now() + skew;

const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export const central = t => Object.fromEntries(fmt.formatToParts(t).map(p => [p.type, p.value]));
export const onAir = t => central(t).hour >= SIGN_ON;

// Current playlist item and offset (s): episodes in order, each followed by a standby slot.
export function at(c, t) {
  if (!onAir(t)) return { key: `${c.ch}:off` };
  const items = c.episodes.flatMap((e, i, a) => [e, { standby: true, duration: STANDBY, next: a[(i + 1) % a.length] }]);
  const total = items.reduce((s, x) => s + x.duration, 0), s = (t - EPOCH) / 1000, cycle = Math.floor(s / total);
  let pos = s - cycle * total, i = 0;
  while (pos >= items[i].duration && i < items.length - 1) pos -= items[i++].duration;
  return { ...items[i], key: `${c.ch}:${cycle}:${i}`, offset: pos };
}
