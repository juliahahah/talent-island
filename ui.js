import { ROWS, CHAPTERS } from './data.js';
const $ = id => document.getElementById(id), body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let world = null, ch = 0, cur = -1, busy = false, token = 0;
const seen = new Set();

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inner = (s, tag, id = '') => {
  const r = ROWS[s.row];
  return `<p class="row">${r.verb}<span>${r.trait}</span></p><${tag}${id}>${esc(s.title)}</${tag}><p class="sub">${esc(s.sub)}</p>` +
    (s.img ? `<img src="${s.img}" alt="${esc(s.alt)}" loading="lazy">` : '') +
    s.text.map(t => `<p class="say">${esc(t)}</p>`).join('') +
    (s.big ? `<p class="big"><b>${esc(s.big)}</b>${esc(s.bigNote)}</p>` : '') +
    (s.get ? `<p class="get">${esc(s.get)}</p>` : '');
};
$('text').innerHTML = '<div class="in">' + CHAPTERS.map(c => `<h2>${c.title}</h2>` + c.stops.map(s => `<article>${inner({ ...s, img: null }, 'h3')}</article>`).join('')).join('') +
  '<p class="end">Send one <i>T</i>alent.<br><i>G</i>et many Taiwan talents back.</p></div>';

function textView(on) {
  close(); body.classList.toggle('textview', on); $('text').hidden = !on;
  $('viewBtn').textContent = on ? 'Island view' : 'Text view';
  $('title').textContent = on ? 'My story' : CHAPTERS[ch].title;
  world?.pause(on);
}
function drawChapter() {
  const c = CHAPTERS[ch];
  $('title').textContent = c.title; $('hint').textContent = c.hint; $('fly').textContent = c.fly;
  $('labels').replaceChildren(...c.stops.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = s.label; b.onclick = () => open(i);
    b.classList.toggle('seen', seen.has(s.id)); return b;
  }));
  world.setStops(c.stops.map(s => s.at), [...$('labels').children]);
}
async function open(i) {
  if (busy) return;
  const s = CHAPTERS[ch].stops[i], t = ++token;
  if (cur < 0) lastFocus = document.activeElement;
  cur = i; seen.add(s.id); $('labels').children[i].classList.add('seen');
  body.classList.remove('open'); $('labels').classList.add('off'); body.classList.add('busy');
  $('cBody').innerHTML = inner(s, 'h2', ' id="cTitle"');
  $('count').textContent = `${i + 1} / ${CHAPTERS[ch].stops.length}`;
  $('prev').style.visibility = i ? '' : 'hidden';
  $('next').textContent = i < CHAPTERS[ch].stops.length - 1 ? 'Next' : CHAPTERS[ch].fly;
  await world.visit(s.at, $('card'));
  if (t !== token) return;
  body.classList.remove('busy'); body.classList.add('open');
  $('card').inert = false; $('card').scrollTop = 0; $('next').focus({ preventScroll: true });
}
let lastFocus = null;
function close() {
  if (cur < 0) return;
  token++; cur = -1; body.classList.remove('open', 'busy'); $('card').inert = true; $('labels').classList.remove('off');
  world?.overview(); lastFocus?.isConnected && lastFocus.focus({ preventScroll: true });
}
async function fly() {
  if (busy) return;
  token++; cur = -1; busy = true;
  body.classList.remove('open', 'many'); body.classList.add('busy'); $('card').inert = true; $('labels').classList.add('off');
  const next = (ch + 1) % CHAPTERS.length;
  if (next === 0) { seen.clear(); world.crowd(false); await world.reset(); }
  else {
    $('title').textContent = next === 1 ? 'One talent goes out' : 'Coming home';
    await world.fly(CHAPTERS[next].island, next === 2 ? 225 : 125);
  }
  ch = next; drawChapter();
  if (CHAPTERS[ch].id === 'after') { body.classList.add('many'); await world.crowd(true); }
  busy = false; body.classList.remove('busy'); $('labels').classList.remove('off');
}
$('close').onclick = close; $('fly').onclick = fly;
$('prev').onclick = () => cur > 0 && open(cur - 1);
$('next').onclick = () => cur < CHAPTERS[ch].stops.length - 1 ? open(cur + 1) : fly();
$('viewBtn').onclick = () => world ? textView(!body.classList.contains('textview')) : 0;
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

try {
  const { createWorld } = await import('./world.js');
  world = createWorld($('scene'), { reduce, onPick: at => open(CHAPTERS[ch].stops.findIndex(s => s.at === at)), onSea: () => cur >= 0 && close() });
  drawChapter(); globalThis.island = { ...world, open, fly, close };
} catch (e) {               // no WebGL, or the 3D files did not load
  console.warn('3D view is not available', e); textView(true); $('viewBtn').hidden = true;
}
