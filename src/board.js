import slides from '../data/bulletin.json';
import { SLIDE_MS } from './config.js';
import { central } from './schedule.js';
import { weather } from './weather.js';

const HTML = `<div class="block"><h1></h1>
  <div class="band"><div><div class="info"></div><div class="wx"></div></div><div><div class="date"></div><div class="time"></div></div></div>
  <article class="slide"></article>
  <nav class="dial"><a data-ch="3">CH 3 OZARKS</a><a data-ch="4">CH 4 DELTA</a></nav></div>`;
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

// Builds a bulletin in `root` and returns its painter: header, clock band, one slide (rotation by default; hard cuts).
export function board(root) {
  root.classList.add('board');
  root.innerHTML = HTML;
  const q = s => root.querySelector(s);
  let last;
  return (t, { header = 'SMALL TOWN TV', info = '', slide = slides[Math.floor(t / SLIDE_MS) % slides.length] }) => {
    const c = central(t);
    q('.date').textContent = `${c.weekday} ${c.month} ${c.day}`.toUpperCase();
    q('.time').textContent = `${c.hour % 12 || 12}:${c.minute}:${c.second} ${c.hour < 12 ? 'AM' : 'PM'}`;
    q('h1').textContent = header;
    q('.info').textContent = info;
    q('.wx').textContent = weather();
    const key = JSON.stringify(slide);
    if (key === last) return;
    last = key;
    root.classList.toggle('list', slide.template === 'list');
    q('.slide').replaceChildren(...(slide.heading ? [el('h2', slide.heading)] : []), ...slide.lines.map(l => el('p', l)));
  };
}
