import slides from '../data/bulletin.json';
import { SLIDE_MS } from './config.js';
import { central } from './schedule.js';

const $ = id => document.getElementById(id);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
let last;

// Bulletin screen: header, clock band, one slide (defaults to the rotation; hard cuts).
export function paint(t, { header = 'SMALL TOWN TV', info = '', slide = slides[Math.floor(t / SLIDE_MS) % slides.length] }) {
  const c = central(t);
  $('date').textContent = `${c.weekday} ${c.month} ${c.day}`.toUpperCase();
  $('time').textContent = `${c.hour % 12 || 12}:${c.minute}:${c.second} ${c.hour < 12 ? 'AM' : 'PM'}`;
  $('hdr').textContent = header;
  $('info').textContent = info;
  const key = JSON.stringify(slide);
  if (key === last) return;
  last = key;
  $('board').className = slide.template;
  $('slide').replaceChildren(...(slide.heading ? [el('h2', slide.heading)] : []), ...slide.lines.map(l => el('p', l)));
}
