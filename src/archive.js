import episodes from '../data/episodes.json';

const WORD = 'candy', GAP_MS = 1500; // letters must arrive within GAP_MS of each other
const pad = n => String(n).padStart(2, '0');
const mmss = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const label = e => `${pad(e.ep)}. ${e.title}`;

// The archive: a room off the station, outside the schedule. Every episode with a master plays from the start.
// Hooks from main: flash (top-left CG text), cut (the tune transition), live (back to the viewer's channel).
export function archive({ tv, v, url, flash, cut, live }) {
  const root = document.getElementById('archive');
  root.innerHTML = '<div class="block"><h1>ARCHIVE</h1><ol></ol></div>';
  const list = root.querySelector('ol');
  const rows = episodes.map((e, i) => {
    const li = document.createElement('li');
    li.append(...[label(e), mmss(e.duration)].map(t => Object.assign(document.createElement('span'), { textContent: t })));
    if (!e.src) li.className = 'off';
    else li.onclick = () => (select(i), play());
    return li;
  });
  list.append(...rows);

  let on = false, playing = false, sel = episodes.findIndex(e => e.src), buf = '', last = 0;

  function select(i) {
    rows[sel].classList.remove('sel');
    rows[(sel = i)].classList.add('sel');
    const r = rows[i]; // keep the selection in view, no animation
    if (r.offsetTop < list.scrollTop) list.scrollTop = r.offsetTop;
    else if (r.offsetTop + r.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = r.offsetTop + r.offsetHeight - list.clientHeight;
  }
  const move = d => { for (let i = sel + d; i >= 0 && i < rows.length; i += d) if (episodes[i].src) return select(i); };

  function menu() {
    on = true;
    playing = false;
    v.pause();
    cut(false);
    flash('');
    tv.dataset.kind = 'archive';
    select(sel);
  }

  // From the start, with the live channels' J-cut. Called inside the key/click handler (audio unlock).
  function play() {
    const e = episodes[sel], u = url(e.src);
    playing = true;
    flash('');
    tv.dataset.kind = 'video';
    if (v.getAttribute('src') !== u) v.src = u;
    else v.currentTime = 0;
    v.play().catch(() => {});
    cut(true, () => v.paused || flash(`ARCHIVE\n${label(e)} — ${e.town}`));
  }

  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = performance.now();
    if (t - last > GAP_MS) buf = '';
    last = t;
    buf = (buf + e.key.toLowerCase()).slice(-WORD.length);
    if (buf === WORD) (buf = ''), on || menu();
  });
  v.addEventListener('ended', () => playing && menu());

  return {
    get on() { return on; },
    close() { on = playing = false; flash(''); },
    // Keys while open; returns true if used. Digits fall through to main, which tunes (and closes this).
    key(e) {
      if (!on) return false;
      const k = e.key;
      if (playing) {
        if (k === ' ') v.paused ? (v.play().catch(() => {}), flash('')) : (v.pause(), flash('PAUSE', Infinity));
        else if (k === 'ArrowLeft' || k === 'ArrowRight') v.currentTime = Math.max(0, v.currentTime + (k === 'ArrowLeft' ? -10 : 10));
        else if (k === 'Escape') menu();
        else if (k !== 'ArrowUp' && k !== 'ArrowDown') return false;
      } else if (k === 'ArrowUp' || k === 'ArrowDown') move(k === 'ArrowUp' ? -1 : 1);
      else if (k === 'Enter') play();
      else if (k === 'Escape') live();
      else return false;
      e.preventDefault();
      return true;
    },
  };
}
