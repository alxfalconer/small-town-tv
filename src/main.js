import { FONTS } from './fonts.js';
import './style.css';
import channels from '../data/channels.json';
import episodes from '../data/episodes.json';
import { DRIFT_MS, DRIFT_TOL, REVEAL_MS, HOLD_MS, LINE_MS, RETURN_MS, CALM_MS } from './config.js';
import { now, at, onAir } from './schedule.js';
import { board } from './board.js';
import { archive } from './archive.js';
import './grain.js';

const font = FONTS[new URLSearchParams(location.search).get('font') - 1]; // temporary: ?font=1–6
if (font) document.documentElement.style.setProperty('--font', `'${font.family}'`);

const $ = id => document.getElementById(id);
const tv = $('tv'), v = $('vid'), id = $('ident');
const EP = Object.fromEntries(episodes.map(e => [e.ep, e]));
const CH = { 2: { ch: 2, name: 'BULLETIN' }, ...Object.fromEntries(channels.map(c => [c.ch, { ...c, episodes: c.episodes.map(n => EP[n]) }])) };
const ORDER = Object.keys(CH).map(Number);
const paint = board($('board'));
let ch, cur = {}, idTimer, reveal;

const item = () => ch === 2 ? { key: '2' } : at(CH[ch], now());
const url = src => src.replace(/^public\//, import.meta.env.BASE_URL);

// Top-left CG text: fades after `ms` (Infinity holds it); empty text clears at once.
function flash(text, ms = 4000) {
  id.textContent = text;
  id.classList.toggle('on', !!text);
  clearTimeout(idTimer);
  if (text && ms < Infinity) idTimer = setTimeout(() => id.classList.remove('on'), ms);
}

function ident() {
  const it = cur, sub = it.title ? `${it.title} — ${it.town}` : it.next ? `UP NEXT: ${it.next.title}` : ch === 2 ? '' : 'OFF AIR';
  flash(`CH ${ch} ${CH[ch].name}${sub && '\n' + sub}`);
}

function show(it) {
  cur = it;
  tv.dataset.kind = it.src ? 'video' : it.standby ? 'standby' : 'board';
  if (!it.src) return v.pause();
  const u = url(it.src);
  if (v.getAttribute('src') !== u) v.src = u; // loadedmetadata seeks
  else v.currentTime = it.offset;
  v.play().catch(() => {});
  if (!tv.classList.contains('dark')) ident();
}

// Bulletin content for every non-video state.
function content(it) {
  const name = CH[ch].name;
  if (it.standby) return { header: name, info: 'STANDBY', slide: { template: 'notice', heading: '', lines: [`UP NEXT: ${it.next.title}`, it.next.town] } };
  if (ch !== 2) return { info: `${name} RESUMES 6:00 AM` };
  return { info: onAir(now()) ? 'ON THE AIR 6:00 AM – MIDNIGHT' : 'PROGRAMS RESUME 6:00 AM' };
}

function frame() {
  if (arc.on) return;
  const it = item();
  if (it.key !== cur.key) show(it);
  if (!cur.src) paint(now(), content(cur));
}

function sync(tol = DRIFT_TOL) {
  if (arc.on) return;
  const it = item();
  if (it.key !== cur.key) return show(it);
  if (!it.src) return;
  if (Math.abs(v.currentTime - it.offset) > tol) v.currentTime = it.offset;
  if (v.paused) v.play().catch(() => {});
}

// Hard cut; with `dark`, a J-cut: sound now, picture after REVEAL_MS of dark, then `then`.
function cut(dark, then) {
  clearTimeout(reveal);
  tv.classList.toggle('dark', dark);
  if (dark) reveal = setTimeout(() => (tv.classList.remove('dark'), then?.()), REVEAL_MS);
  else then?.();
}

// Runs inside the input handler, so show()'s play() is the gesture that unlocks audio (iOS).
function tune(n, quiet) {
  arc.close();
  ch = n;
  cur = {};
  const jcut = !quiet && !!item().src;
  tv.classList.toggle('dark', jcut); // before frame(), so show() holds the ident
  frame();
  cut(jcut, quiet ? null : ident);
}
const step = d => tune(ORDER[(ORDER.indexOf(ch) + d + ORDER.length) % ORDER.length]);

const arc = archive({ tv, v, url, flash, cut, live: () => tune(ch) });

addEventListener('keydown', e => {
  if (arc.key(e)) return;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault(), step(e.key === 'ArrowUp' ? 1 : -1);
  else if (CH[e.key]) tune(+e.key);
});
let y0;
addEventListener('touchstart', e => (y0 = e.touches[0].clientY), { passive: true });
addEventListener('touchend', e => {
  if (arc.on) return;
  const dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dy) > 50) step(dy < 0 ? 1 : -1);
});
$('board').querySelector('.dial').addEventListener('click', e => e.target.dataset.ch && (e.stopPropagation(), tune(+e.target.dataset.ch)));
tv.addEventListener('click', () => !arc.on && ch !== 2 && (ident(), sync()));

v.addEventListener('loadedmetadata', () => sync(0));
v.addEventListener('ended', frame);
document.addEventListener('visibilitychange', () => document.hidden || sync());
// Page-load build. Paced by elapsed time, so a throttled tab catches up instead of crawling.
// Any key, click, tap or swipe completes it; the same press still tunes.
function build() {
  let seen = 0;
  try { seen = +localStorage.getItem('stv-seen') || 0; localStorage.setItem('stv-seen', Date.now()); } catch {}
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hold = calm ? CALM_MS : Date.now() - seen < RETURN_MS ? 0 : HOLD_MS;
  const start = performance.now(), ev = ['keydown', 'pointerdown', 'touchstart'];
  let timer;
  const done = () => (clearTimeout(timer), paint.reveal(Infinity), ev.forEach(t => removeEventListener(t, done, true)));
  const step = () => {
    const t = Math.max(0, performance.now() - start - hold);
    const n = calm ? Infinity : Math.floor(t / LINE_MS) + 1;
    if (paint.reveal(n) <= n) return done();
    timer = setTimeout(step, LINE_MS - t % LINE_MS);
  };
  ev.forEach(t => addEventListener(t, done, { capture: true, passive: true }));
  paint.reveal(0);
  timer = setTimeout(step, hold);
}

setInterval(frame, 250);
setInterval(sync, DRIFT_MS);
build();
tune(2, true);
