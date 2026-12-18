import { LEVELS, WORLDS } from './levels/index.js';
import { state, save, addStars, saveFills, child, starsOf } from './store.js';
import { showBook } from './stickers.js';
import { showParent, showPicker, holdGear, face } from './parent.js';
import { t, tr, PRAISE } from './i18n.js';
import { createTrace } from './trace.js';
import { createColour, CRAYONS } from './colour.js';
import { createPuzzle } from './puzzle.js';
import { drawMap, isOpen } from './map.js';
import * as audio from './audio.js';

const $ = id => document.getElementById(id);
const COLORS = ['#e8402f', '#ff8a1f', '#2f7de1', '#2fb36b', '#8e4fd6', '#3b2a1a'];
let level = null, timers = [], updateReady = false;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const quiet = () => { timers.forEach(clearTimeout); timers = []; $('party').classList.remove('show'); audio.hush(); };

const trace = createTrace($('board'), { onHit: audio.tick, onStroke: audio.strokeDone, onWin: win });
const puzzle = createPuzzle($('board'), { onStep: audio.tick, onReveal: l => { audio.strokeDone(); if (l.sayDone) audio.say(tr(l.sayDone)); }, onWin: win });
const colour = createColour($('board'), { onFill: audio.pop, onWin: (stars, fills) => { saveFills(level.id, fills); win(stars); } });

// ---- screens ----
function showMap() {
  quiet(); trace.stop(); colour.stop(); puzzle.stop(); level = null;
  if (updateReady) return location.reload();
  $('play').hidden = true; $('map').hidden = false;
  showTitle();
  drawMap($('worlds'));
}
function showTitle() {
  const c = child();
  $('title').textContent = c.name ? t('boardOf', { name: c.name }) : t('title');
  $('who').querySelector('.faceslot').innerHTML = state.profiles.length > 1 ? face(c) : '';
}
function play(i) {
  quiet(); level = LEVELS[i];
  $('map').hidden = true; $('play').hidden = false; $('play').dataset.level = level.id;
  $('name').textContent = tr(level.name);
  $('board').querySelector('.deco').innerHTML = (level.deco || []).map(d => `<path d="${d.d}" fill="${CRAYONS[d.c]}"/>`).join('');
  const kind = level.type, game = kind === 'dots' || kind === 'maze';
  $('play').classList.toggle('colour', kind === 'colour');
  $('play').classList.toggle('puzzle', game);
  trace.stop(); colour.stop(); puzzle.stop();
  if (kind === 'colour') colour.start(level); else if (game) puzzle.start(level); else trace.start(level);
  audio.say(tr(level.say));
}
function win(stars) {
  const world = WORLDS.find(w => w.id === level.world), wasDone = world.levels.every(l => starsOf(l.id));
  addStars(level.id, stars);
  const worldDone = !wasDone && world.levels.every(l => starsOf(l.id)); // a whole world finished: a bigger party
  audio.cheer();

  const words = PRAISE[state.lang], praise = words[Math.floor(Math.random() * words.length)];

  const big = worldDone ? t('worldDone', { world: tr(world.name) }) : '';
  $('party').classList.toggle('big', worldDone);
  $('party').innerHTML = `<div><b>${praise}</b>${big ? `<em>${big}</em>` : ''}<p>${[1, 2, 3].map(n => `<i class="${n <= stars ? 'on' : ''}"></i>`).join('')}</p></div>`
    + Array.from({ length: worldDone ? 40 : 18 }, (_, i) => {
      const a = Math.random() * 7, r = 150 + Math.random() * 220;
      return `<s style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;background:${COLORS[i % 5]}"></s>`;
    }).join('');

  $('party').classList.add('show');
  later(() => audio.say(big ? praise + ' ' + big : praise), 600);
  const wait = worldDone ? 1800 : 0;
  later(() => $('party').classList.remove('show'), 2600 + wait);
  const next = LEVELS.indexOf(level) + 1;
  later(() => next < LEVELS.length ? play(next) : history.back(), 3200 + wait);
}

// ---- buttons ----
$('worlds').addEventListener('click', e => {
  const b = e.target.closest('.stone');
  if (!b) return;
  const i = +b.dataset.i;
  if (!isOpen(i)) { audio.nope(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
  history.pushState('play', '');
  play(i);
});
$('home').onclick = () => history.back();
addEventListener('popstate', showMap);
$('again').onclick = () => audio.say(tr(level.say));
$('clear').onclick = () => play(LEVELS.indexOf(level));

// ---- map header: who is playing, sticker book, parent area ----
$('who').onclick = () => { if (state.profiles.length > 1) showPicker($('picker'), showMap); };
$('stickers').onclick = () => showBook($('book'), () => { $('book').hidden = true; });
holdGear($('gear'), () => showParent($('parent'), what => { if (what === 'vol') audio.refresh(); else showMap(); }));

const mutes = document.querySelectorAll('.mute');
const showMute = () => mutes.forEach(b => b.classList.toggle('off', state.mute));
mutes.forEach(b => b.onclick = () => { state.mute = !state.mute; save(); showMute(); if (state.mute) audio.hush(); audio.refresh(); });

const pickColor = c => { trace.setColor(c); document.querySelectorAll('.col').forEach(b => b.classList.toggle('on', b.dataset.c === c)); };
$('tools').insertAdjacentHTML('afterbegin', COLORS.map(c => `<button class="col" style="background:${c}" data-c="${c}" aria-label="${t('color')}"></button>`).join(''));
$('tools').addEventListener('click', e => { const b = e.target.closest('.col'); if (b) pickColor(b.dataset.c); });

// colouring: big crayons, and undo for the last fill
const pickCrayon = k => { colour.setColor(k); document.querySelectorAll('.crayon').forEach(b => b.classList.toggle('on', b.dataset.k === k)); };
$('undo').insertAdjacentHTML('beforebegin', Object.entries(CRAYONS).map(([k, c]) => `<button class="crayon" style="--c:${c}" data-k="${k}" aria-label="${t('color')}"></button>`).join(''));
$('tools').addEventListener('click', e => { const b = e.target.closest('.crayon'); if (b) pickCrayon(b.dataset.k); });
$('undo').onclick = () => { if (!colour.undo()) audio.nope(); };

// ---- page behaviour: no zoom, long-press menu or page scroll while drawing ----
addEventListener('pointerdown', audio.wake, true);
addEventListener('click', audio.wake, true);
for (const type of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(type, e => e.preventDefault());
$('play').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; if (!level) drawMap($('worlds')); } });

// ---- offline and updates: a new version is shown only from the map, never during a drawing ----
let reg = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.sleep(); else { audio.rouse(); reg?.update().catch(() => {}); } });
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, updating = !!sw.controller;
  sw.register('sw.js').then(r => { reg = r; });
  sw.addEventListener('controllerchange', () => { if (updating) { updateReady = true; if (!level) showMap(); } });
}
document.documentElement.lang = state.lang;
document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
document.title = $('title').textContent = t('title');
document.querySelectorAll('[data-label]').forEach(b => b.setAttribute('aria-label', t(b.dataset.label)));
showMute(); pickColor(COLORS[2]); pickCrayon('red');
if (history.state) history.replaceState(null, ''); // reloaded inside a level: start from the map
showMap();
if (state.profiles.length > 1) showPicker($('picker'), showMap);
