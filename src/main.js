import '@fontsource/dosis/700.css';
import '@fontsource/saira-semi-condensed/600.css';
import '@fontsource/barlow-semi-condensed/600.css';
import './style.css';
import channels from '../data/channels.json';
import { DRIFT_MS, DRIFT_TOL } from './config.js';
import { now, at, onAir } from './schedule.js';
import { paint } from './board.js';
import { burst } from './static.js';
import './grain.js';

document.documentElement.dataset.font = new URLSearchParams(location.search).get('font') || 1; // temporary: compare CG fonts

const $ = id => document.getElementById(id);
const tv = $('tv'), v = $('vid'), id = $('ident');
const CH = { 2: { ch: 2, name: 'BULLETIN' }, ...Object.fromEntries(channels.map(c => [c.ch, c])) };
const ORDER = Object.keys(CH).map(Number);
let ch, cur = {}, idTimer;

const item = () => ch === 2 ? { key: '2' } : at(CH[ch], now());
const url = src => src.replace(/^public\//, import.meta.env.BASE_URL);

function ident() {
  const it = cur, sub = it.title ? `${it.title} — ${it.town}` : it.next ? `UP NEXT: ${it.next.title}` : ch === 2 ? '' : 'OFF AIR';
  id.textContent = `CH ${ch} ${CH[ch].name}${sub && '\n' + sub}`;
  id.classList.add('on');
  clearTimeout(idTimer);
  idTimer = setTimeout(() => id.classList.remove('on'), 4000);
}

function show(it) {
  cur = it;
  tv.dataset.kind = it.src ? 'video' : it.standby ? 'standby' : 'board';
  if (!it.src) return v.pause();
  const u = url(it.src);
  if (v.getAttribute('src') !== u) v.src = u; // loadedmetadata seeks
  else v.currentTime = it.offset;
  v.play().catch(() => {});
  ident();
}

// Bulletin content for every non-video state.
function board(it) {
  const name = CH[ch].name;
  if (it.standby) return { header: name, info: 'STANDBY', slide: { template: 'notice', heading: '', lines: [`UP NEXT: ${it.next.title}`, it.next.town] } };
  if (ch !== 2) return { info: `${name} RESUMES 6:00 AM` };
  return { info: onAir(now()) ? 'ON THE AIR 6:00 AM – MIDNIGHT' : 'PROGRAMS RESUME 6:00 AM' };
}

function frame() {
  const it = item();
  if (it.key !== cur.key) show(it);
  if (!cur.src) paint(now(), board(cur));
}

function sync(tol = DRIFT_TOL) {
  const it = item();
  if (it.key !== cur.key) return show(it);
  if (!it.src) return;
  if (Math.abs(v.currentTime - it.offset) > tol) v.currentTime = it.offset;
  if (v.paused) v.play().catch(() => {});
}

// Called from input handlers so play() is the gesture that unlocks audio.
function tune(n, quiet) {
  ch = n;
  cur = {};
  if (!quiet) burst();
  frame();
  if (!quiet) setTimeout(ident, 400);
}
const step = d => tune(ORDER[(ORDER.indexOf(ch) + d + ORDER.length) % ORDER.length]);

addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault(), step(e.key === 'ArrowUp' ? 1 : -1);
  else if (CH[e.key]) tune(+e.key);
});
let y0;
addEventListener('touchstart', e => (y0 = e.touches[0].clientY), { passive: true });
addEventListener('touchend', e => {
  const dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dy) > 50) step(dy < 0 ? 1 : -1);
});
$('dial').addEventListener('click', e => e.target.dataset.ch && (e.stopPropagation(), tune(+e.target.dataset.ch)));
tv.addEventListener('click', () => ch !== 2 && (ident(), sync()));

v.addEventListener('loadedmetadata', () => sync(0));
v.addEventListener('ended', frame);
document.addEventListener('visibilitychange', () => document.hidden || sync());
setInterval(frame, 250);
setInterval(sync, DRIFT_MS);
tune(2, true);
