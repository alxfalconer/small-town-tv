// Type specimen: each candidate set in a real bulletin (notice + list) and as a channel ID over video.
import { FONTS } from './fonts.js';
import './style.css';
import slides from '../data/bulletin.json';
import { board } from './board.js';

const tile = (cls, html = '') => Object.assign(document.createElement('div'), { className: `tv ${cls}`, innerHTML: html });
const t = Date.now(), info = 'ON THE AIR 6:00 AM – MIDNIGHT';

FONTS.forEach((f, i) => {
  const s = document.body.appendChild(document.createElement('section'));
  s.style.setProperty('--font', `'${f.family}'`);
  const notice = tile(''), list = tile('');
  s.append(tile('card', `<h2>${i + 1}. ${f.family}</h2><p>${f.dir}</p><p>${f.take}</p><p>?font=${i + 1}</p>`), notice, list,
    tile('video', '<div class="ident">CH 3 OZARKS\nMICKEY — MOUNTAIN HOME</div>'));
  for (const [el, template] of [[notice, 'notice'], [list, 'list']]) {
    const root = el.appendChild(document.createElement('div'));
    board(root)(t, { info, slide: slides.find(x => x.template === template && x.heading) });
  }
});
