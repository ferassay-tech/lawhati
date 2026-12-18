// npm test: plays the app on emulated phones and tablets.
import { chromium, webkit, devices } from 'playwright';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { serve, override } from './serve.mjs';
import { LEVELS } from '../public/js/levels/index.js';
import { CRAYONS } from '../public/js/colour.js';

const PORT = 8099, APP = `http://localhost:${PORT}/`;
mkdirSync('test-shots', { recursive: true });
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

// ---- files and content ----
const sw = readFileSync('public/sw.js', 'utf8');
const listed = [...sw.match(/FILES = \[([\s\S]*?)\];/)[1].matchAll(/^\s*'([^']+)'/gm)].map(m => m[1].replace('./', 'index.html')).sort();
const onDisk = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').replace('public/', '')).filter(f => !/^(sw\.js|_headers|.*\.txt)$/.test(f)).sort();
check(listed.join() === onDisk.join(), `offline list has every file (${onDisk.length})`);
check(new Set(LEVELS.map(l => l.id)).size === LEVELS.length, `${LEVELS.length} levels, all ids different`);
check(LEVELS.every(l => l.name.ar && l.name.en && l.say.ar && l.say.en), 'every level has Arabic and English words');
const COLOURING = LEVELS.filter(l => l.type === 'colour');
check(COLOURING.length >= 3 && COLOURING.every(l => l.regions.length && l.regions.every(r => CRAYONS[r.c])), `${COLOURING.length} colouring pages, every reference colour is a crayon`);

// ---- helpers ----
let server = await serve(PORT);
const errors = [];
const open = async (browser, opts, { wait = true } = {}) => {
  const ctx = await browser.newContext(opts), page = await ctx.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => { // record speech instead of playing it
    window.spoken = [];
    const synth = { getVoices: () => [{ lang: 'ar-SA' }, { lang: 'en-US' }], cancel() {}, speak: u => window.spoken.push(u.text) };
    Object.defineProperty(window, 'speechSynthesis', { value: synth });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  await page.goto(APP);
  if (wait) await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
};
const toucher = async (ctx, page) => {
  const cdp = await ctx.newCDPSession(page);
  return (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
};
// screen points along each stroke of a level, optionally shifted by part of the board
const route = (page, level, shift = 0) => page.evaluate(([strokes, shift]) => {
  const r = document.querySelector('#board canvas').getBoundingClientRect();
  const at = (x, y) => [r.left + (x / 100 + shift) * r.width, r.top + (y / 100 + shift) * r.height];
  return strokes.map(s => {
    if (s.dot) return [at(...s.dot)];
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', s);
    const len = p.getTotalLength(), n = Math.max(1, Math.ceil(len / 4));
    return Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(len * i / n); return at(q.x, q.y); });
  });
}, [level.strokes, shift]);
// colouring: the middle of each region on screen (the spot furthest from any outline, not covered by a later region)
const spots = page => page.evaluate(() => {
  const svg = document.querySelector('#board .page'), paths = [...svg.querySelectorAll('.region')], r = svg.getBoundingClientRect();
  const edges = paths.flatMap(p => { const len = p.getTotalLength(), n = Math.ceil(len); return Array.from({ length: n }, (_, k) => p.getPointAtLength(len * k / n)); });
  return paths.map((p, i) => {
    let best = null, far = -1;
    for (let x = 1; x < 100; x += 1.5) for (let y = 1; y < 100; y += 1.5) {
      const pt = new DOMPoint(x, y);
      if (!p.isPointInFill(pt) || paths.slice(i + 1).some(q => q.isPointInFill(pt))) continue;
      const d = Math.min(...edges.map(e => Math.hypot(e.x - x, e.y - y)));
      if (d > far) { far = d; best = [x, y]; }
    }
    return [r.left + best[0] / 100 * r.width, r.top + best[1] / 100 * r.height];
  });
});
const boardPoint = (page, x, y) => page.evaluate(([x, y]) => { const r = document.querySelector('#board .page').getBoundingClientRect(); return [r.left + x / 100 * r.width, r.top + y / 100 * r.height]; }, [x, y]);
const fillsNow = page => page.$$eval('#board .page .region', ps => ps.map(p => p.getAttribute('fill')));
const tap = async (touch, pt) => { await touch('touchStart', pt); await touch('touchEnd'); };
const crayon = (page, k) => page.locator(`.crayon[data-k="${k}"]`).tap();
const paint = async (page, touch, level, pick = r => r.c) => {
  const at = await spots(page);
  for (const [i, r] of level.regions.entries()) { await crayon(page, pick(r, i)); await tap(touch, at[i]); }
};
// puzzles: tap the dots in order; walk a maze along its path in small finger moves
const gamePoint = (page, pts) => page.evaluate(pts => { const r = document.querySelector('#board svg.game').getBoundingClientRect(); return pts.map(([x, y]) => [r.left + x / 100 * r.width, r.top + y / 100 * r.height]); }, pts);
const along = path => path.flatMap((p, i) => { if (!i) return [p]; const q = path[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 2); return Array.from({ length: n }, (_, k) => [q[0] + (p[0] - q[0]) * (k + 1) / n, q[1] + (p[1] - q[1]) * (k + 1) / n]); });
const solve = async (page, touch, l) => {
  if (l.type === 'dots') { for (const pt of await gamePoint(page, l.dots)) await tap(touch, pt); return; }
  const [first, ...rest] = await gamePoint(page, along(l.path));
  await touch('touchStart', first); for (const pt of rest) await touch('touchMove', pt); await touch('touchEnd');
};
const heroAt = page => page.$eval('#board .game .hero', g => g.getAttribute('transform').match(/[\d.]+/g).map(Number));
const draw = async (touch, strokes) => {
  for (const [first, ...rest] of strokes) { await touch('touchStart', first); for (const p of rest) await touch('touchMove', p); await touch('touchEnd'); }
};
const stars = page => page.evaluate(() => JSON.parse(localStorage.getItem('lawhati') || '{"profiles":[{"stars":{}}]}').profiles[0].stars);
const onLevel = (page, id) => page.waitForFunction(id => document.querySelector('#play').dataset.level === id && !document.querySelector('#play').hidden, id, { timeout: 6000 }).then(() => true, () => false);
const onMap = page => page.waitForFunction(() => !document.querySelector('#map').hidden && document.querySelector('.stone'), null, { timeout: 6000 }).then(() => true, () => false);
const stone = (page, id) => page.locator(`.stone[data-i="${LEVELS.findIndex(l => l.id === id)}"]`);
const tapStone = (page, id) => stone(page, id).tap({ force: true }); // force: the current stone pulses
const unlockTo = (page, id) => page.evaluate(ids => { // finish everything before this level
  localStorage.setItem('lawhati', JSON.stringify({ v: 1, profiles: [{ id: 'p1', name: '', stars: Object.fromEntries(ids.map(i => [i, 1])), fills: {} }] })); location.reload();
}, LEVELS.slice(0, LEVELS.findIndex(l => l.id === id)).map(l => l.id)).then(() => page.waitForLoadState('load')).then(() => onMap(page));
const tooSmall = page => page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).filter(b => b.offsetWidth < 64 || b.offsetHeight < 64).length);
const allOnScreen = (page, sel) => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).every(e => { const r = e.getBoundingClientRect(); return r.width && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), sel);

const phone = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const chrome = await chromium.launch({ channel: 'chrome' });

// ---- the whole journey with real touch ----
{
  const { ctx, page } = await open(chrome, phone), touch = await toucher(ctx, page);
  check(await page.locator('#install').count() === 0, 'Android: no iPhone install screen');
  check((await page.evaluate(() => window.spoken)).length === 0, 'silent before the first tap');
  await page.screenshot({ path: 'test-shots/map-new.png' });
  await tapStone(page, LEVELS[1].id);
  check(await page.locator('#play').isHidden(), 'a locked level does not open');
  const palette = await page.$$eval('#tools .col', bs => bs.map(b => b.dataset.c));
  check(palette.length === 6 && palette.includes('#2f7de1') && await page.$eval('#tools .col.on', b => b.dataset.c) === '#2f7de1', 'tracing has 6 colours, blue included and chosen at the start');
  check(JSON.stringify(await page.$$eval('.crayon', bs => bs.map(b => b.dataset.k))) === JSON.stringify(Object.keys(CRAYONS)), 'the 10 colouring crayons are unchanged');
  await tapStone(page, LEVELS[0].id);
  let good = 0;
  const stuck = [], fewer = [];
  for (const [i, l] of LEVELS.entries()) {
    if (!await onLevel(page, l.id)) { stuck.push(l.id + ' (not reached)'); break; }
    if (l.type === 'colour') await paint(page, touch, l);
    else if (l.type === 'dots' || l.type === 'maze') await solve(page, touch, l);
    else await draw(touch, await route(page, l));
    const got = await page.waitForFunction(id => JSON.parse(localStorage.getItem('lawhati') || '{"profiles":[{"stars":{}}]}').profiles[0].stars[id], l.id, { timeout: l.type === 'trace' ? 600 : 4000 }).then(h => h.jsonValue(), () => 0);
    if (got === 3) good++; else if (got) fewer.push(`${l.id}=${got}`);
    if (l.id === 'w3-house-trace') { await page.waitForTimeout(900); await page.screenshot({ path: 'test-shots/win.png' }); }
    if (!got) { // can't be finished: note it, and carry on from the next level
      stuck.push(l.id);
      if (i + 1 < LEVELS.length) { await page.locator('#home').tap(); await onMap(page); await page.evaluate(id => { const s = JSON.parse(localStorage.getItem('lawhati')); s.profiles[0].stars[id] = 1; localStorage.setItem('lawhati', JSON.stringify(s)); }, l.id); await page.reload(); await onMap(page); await tapStone(page, LEVELS[i + 1].id); }
    }
  }
  check(good + fewer.length + stuck.length === LEVELS.length, `real touch reached all ${LEVELS.length} levels in order`);
  check(COLOURING.every(l => !stuck.includes(l.id) && !fewer.some(f => f.startsWith(l.id + '='))), 'every colouring page finishes with 3 stars when coloured like the card');
  check(!stuck.length, `every level can be finished by tracing its guide (${stuck.length} cannot: ${stuck.join(' ')})`);
  check(!fewer.length, `careful tracing gives 3 stars everywhere (${fewer.join(' ')})`);
  check(await onMap(page), 'after the last level the map returns');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-shots/map-done.png' });
  const spoken = await page.evaluate(() => window.spoken);
  check(LEVELS.every(l => spoken.includes(l.say.ar)), 'every prompt was spoken in Arabic');

  // offline: the server is really gone
  await page.evaluate(() => navigator.serviceWorker.ready);
  server.close(); server.closeAllConnections();
  await page.reload();
  const kept = JSON.stringify(await stars(page));
  check(await onMap(page) && JSON.stringify(await stars(page)) === kept && await page.locator('.stone.done').count() === LEVELS.length, 'offline reload works and keeps all progress');
  await page.evaluate(() => document.fonts.ready);
  check(await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded')), 'offline font loads');
  server = await serve(PORT);

  // a new version waits while the child draws, and appears on the map
  await page.reload(); await onMap(page);
  await page.evaluate(() => { window.oldPage = true; });
  await tapStone(page, 'w1-waves');
  override.set('/sw.js', sw.replace(/VERSION = '[^']+'/, "VERSION = 'next'"));
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await page.waitForFunction(() => caches.keys().then(k => k.length === 1 && k[0] === 'lawhati-next'));
  await page.waitForTimeout(300);
  check(await page.evaluate(() => window.oldPage) && await page.locator('#play').isVisible(), 'an update does not interrupt a drawing');
  await page.locator('#home').tap();
  check(await page.waitForFunction(() => !window.oldPage && document.querySelector('.stone'), null, { timeout: 5000 }).then(() => true, () => false), 'the update appears on the map');
  override.clear();
  await ctx.close();
}

// ---- small hands: second finger, palm, scribbles, wrong order, back button, mute ----
{
  const { ctx, page } = await open(chrome, phone), touch = await toucher(ctx, page);
  const line = LEVELS[0];
  await tapStone(page, line.id); await onLevel(page, line.id);
  let [pts] = await route(page, line);
  const half = pts.length >> 1, box = await page.locator('#board').boundingBox(), low = k => [box.x + 30 + k * 12, box.y + box.height - 30 - k * 5];
  await touch('touchStart', pts[0]);
  for (const p of pts.slice(1, half)) await touch('touchMove', p);
  await touch('touchStart', pts[half], low(0));
  for (const [k, p] of pts.slice(half).entries()) await touch('touchMove', p, low(k + 1));
  await touch('touchEnd');
  check((await stars(page))[line.id] === 3, 'a second finger does not disturb the line');

  await onLevel(page, LEVELS[1].id);
  [pts] = await route(page, LEVELS[1]);
  await touch('touchStart', low(0)); await touch('touchStart', low(0), pts[0]);
  for (const p of pts.slice(1)) await touch('touchMove', low(0), p);
  await touch('touchEnd');
  check((await stars(page))[LEVELS[1].id] >= 1, 'a resting palm does not block the finger');

  await onLevel(page, LEVELS[2].id);
  await touch('touchStart', [box.x + 20, box.y + 40]); for (let k = 0; k < 12; k++) await touch('touchMove', [box.x + 20 + k * 7, box.y + (k % 2 ? 40 : 90)]); await touch('touchEnd');
  check(!(await stars(page))[LEVELS[2].id], 'drawing away from the guide does not finish the level');
  await draw(touch, await route(page, LEVELS[2]));
  check([1, 2].includes((await stars(page))[LEVELS[2].id]), 'a messy drawing still finishes, with fewer stars');

  await onLevel(page, LEVELS[3].id);
  await page.goBack();
  check(await onMap(page) && await page.locator('#play').isHidden(), "the phone's back button returns to the map");
  await page.waitForTimeout(3500);
  check(await page.locator('#map').isVisible(), 'nothing opens by itself on the map');

  // the house: land beside the wall, slide onto it, and draw walls and roof without lifting
  await unlockTo(page, 'w3-house-trace'); await tapStone(page, 'w3-house-trace'); await onLevel(page, 'w3-house-trace');
  const [walls, roof] = await route(page, LEVELS.find(l => l.id === 'w3-house-trace'));
  await draw(touch, [[[walls[0][0] + 45, walls[0][1] + 45], ...walls]]);
  await page.screenshot({ path: 'test-shots/walls.png' });
  check(!(await stars(page))['w3-house-trace'], 'the walls alone do not finish the house');
  await draw(touch, [roof]);
  check((await stars(page))['w3-house-trace'] >= 1, 'sliding onto the guide from beside it counts');
  await unlockTo(page, 'w3-house-trace'); await tapStone(page, 'w3-house-trace'); await onLevel(page, 'w3-house-trace');
  await draw(touch, [[...walls, ...roof]]);
  check((await stars(page))['w3-house-trace'] >= 1, 'two strokes can be drawn without lifting');

  await unlockTo(page, 'w4-ba');
  await page.locator('#map .mute').tap();
  const before = (await page.evaluate(() => window.spoken)).length;
  const ba = LEVELS.find(l => l.id === 'w4-ba');
  await tapStone(page, 'w4-ba'); await onLevel(page, 'w4-ba');
  check((await page.evaluate(() => window.spoken)).length === before, 'mute silences the voice');
  const [body, dot] = await route(page, ba);
  await page.screenshot({ path: 'test-shots/letter.png' });
  await draw(touch, [dot, body]);
  check(!(await stars(page))['w4-ba'], 'letters: the dot does not count before the body');
  await draw(touch, [dot]);
  check((await stars(page))['w4-ba'] >= 1, 'letters: body, then dot, finishes');
  await page.reload(); await onMap(page);
  check(await page.locator('#map .mute.off').count() === 1, 'mute is remembered');
  await ctx.close();
}

// ---- progress from the previous version (P1 had these 18 levels) ----
{
  const p1 = ['w1-horizontal', 'w1-vertical', 'w1-diagonal-left', 'w1-waves', 'w1-zigzag', 'w1-spiral', 'w2-circle', 'w2-star', 'w3-sun-trace', 'w3-apple-trace',
    'w3-balloon-trace', 'w3-house-trace', 'w3-fish-trace', 'w3-cat-trace', 'w4-alef', 'w4-ba', 'w4-ta', 'w4-lam'];
  check(p1.every(id => LEVELS.some(l => l.id === id)), 'every P1 level still exists');
  const { ctx, page } = await open(chrome, phone);
  await page.evaluate(ids => { localStorage.setItem('lawhati', JSON.stringify({ v: 1, lang: 'ar', mute: false, active: 'p1', profiles: [{ id: 'p1', name: '', color: '#2f7de1', stars: Object.fromEntries(ids.map(i => [i, 2])), fills: {} }] })); location.reload(); }, p1);
  await page.waitForLoadState('load'); await onMap(page);
  const kept = await page.evaluate(() => [...document.querySelectorAll('.stone.done:not(.locked)')].map(b => +b.dataset.i));
  check(kept.length === 18 && kept.every(i => p1.includes(LEVELS[i].id)), 'P1 stars are kept and those levels stay open');
  const now = LEVELS[await page.locator('.stone.now').getAttribute('data-i')].id;
  check(now === 'w1-diagonal-right', 'the first new level is the next one to play');
  await ctx.close();
}

// ---- colouring with real taps ----
{
  const { ctx, page } = await open(chrome, phone), touch = await toucher(ctx, page);
  const house = LEVELS.find(l => l.id === 'w3-house-colour'), WHITE = '#fff';
  await unlockTo(page, house.id); await tapStone(page, house.id); await onLevel(page, house.id);
  check(await page.locator('#board .page').isVisible() && await page.locator('#board canvas').isHidden() && await page.locator('#board .card').isVisible(), 'colouring page and reference card show, tracing board hidden');
  check((await page.locator('.crayon').count()) === 10 && await page.locator('#tools .col:visible').count() === 0, '10 crayons, no tracing colours');
  await page.screenshot({ path: 'test-shots/colour-empty.png' });
  const at = await spots(page), names = Object.keys(CRAYONS);
  let exact = true;
  for (const i of house.regions.keys()) {
    const before = await fillsNow(page);
    await crayon(page, names[i + 5]); await tap(touch, at[i]);
    const after = await fillsNow(page);
    exact &&= after.every((f, k) => k === i ? f === CRAYONS[names[i + 5]] : f === before[k]);
  }
  check(exact, 'each tap fills exactly the region under the finger (walls, roof, door, window)');
  await page.locator('#undo').tap(); await page.locator('#undo').tap();
  const undone = await fillsNow(page);
  check(undone[3] === WHITE && undone[2] === WHITE && undone[1] === CRAYONS[names[6]], 'undo takes back the last fills, one at a time');
  await crayon(page, 'red'); await tap(touch, await boardPoint(page, 24, 70));
  check((await fillsNow(page))[0] === CRAYONS.red, 'a tap just outside the wall still fills the wall');
  const keep = await fillsNow(page);
  await tap(touch, await boardPoint(page, 4, 96));
  check(JSON.stringify(await fillsNow(page)) === JSON.stringify(keep), 'a tap far from the picture changes nothing');

  // any colours finish, with 2 stars, and not before the child has had a moment
  await crayon(page, 'purple');
  for (const p of at) await tap(touch, p);
  await page.waitForTimeout(500);
  check(!await page.locator('#party.show').count() && !(await stars(page))[house.id], 'no celebration right after the last fill');
  check(await page.waitForFunction(id => JSON.parse(localStorage.getItem('lawhati')).profiles[0].stars[id], house.id, { timeout: 3000 }).then(() => true, () => false)
    && (await stars(page))[house.id] === 2, 'all purple still finishes, with 2 stars');
  const starsShown = () => page.evaluate(() => ({ all: document.querySelectorAll('#party i').length, inRow: document.querySelectorAll('#party p > i').length, on: document.querySelectorAll('#party p > i.on').length }));
  const first = await starsShown();
  await page.screenshot({ path: 'test-shots/colour-any.png' });

  // a change of mind before the celebration counts; matching the card earns the third star
  await page.locator('#home').tap(); await onMap(page); await tapStone(page, house.id); await onLevel(page, house.id);
  check((await fillsNow(page)).every(f => f === WHITE), 'replaying starts with a blank page');
  await paint(page, touch, house, (r, i) => i === 1 ? 'purple' : r.c);
  await page.waitForTimeout(600);
  await crayon(page, 'red'); await tap(touch, (await spots(page))[1]);
  await page.waitForTimeout(700);
  check(!await page.locator('#party.show').count(), 'changing a colour restarts the wait');
  await page.waitForTimeout(1300);
  await page.screenshot({ path: 'test-shots/colour-win.png' });
  check((await stars(page))[house.id] === 3, 'matching the card gives 3 stars');
  const second = await starsShown();
  check(first.all === 3 && first.inRow === 3 && first.on === 2 && second.all === 3 && second.on === 3, `each celebration shows exactly its 3 stars, no extra star (${JSON.stringify([first, second])})`);
  await page.reload(); await onMap(page);
  const saved = await page.evaluate(id => JSON.parse(localStorage.getItem('lawhati')).profiles[0].fills[id], house.id);
  check(JSON.stringify(saved) === JSON.stringify(house.regions.map(r => r.c)) && (await stars(page))[house.id] === 3, "the child's colours and stars survive a reload");
  check(await stone(page, house.id).locator('svg.painted').count() === 1, 'the map stone shows the coloured picture');
  await stone(page, house.id).scrollIntoViewIfNeeded(); await page.screenshot({ path: 'test-shots/colour-map.png' });
  await ctx.close();
}

// ---- puzzles: dots only in order, a maze never lets the character through a wall, and nobody loses ----
{
  const { ctx, page } = await open(chrome, phone), touch = await toucher(ctx, page);
  const kite = LEVELS.find(l => l.id === 'dots-1');
  await unlockTo(page, 'dots-1'); await tapStone(page, 'dots-1'); await onLevel(page, 'dots-1');
  const pts = await gamePoint(page, kite.dots);
  await tap(touch, pts[2]); await tap(touch, pts[1]);
  check(await page.locator('#board .game .dot.on').count() === 0, 'dots: touching a later dot first does nothing');
  await tap(touch, pts[0]); await tap(touch, pts[2]);
  check(await page.locator('#board .game .dot.on').count() === 1, 'dots: only the next dot joins');
  await tap(touch, pts[1]); await tap(touch, pts[2]); await tap(touch, pts[3]);
  check(await page.waitForFunction(() => document.querySelector('#board .game.won')).then(() => true, () => false), 'dots: the picture appears when the last dot is joined');
  check(await page.waitForFunction(() => JSON.parse(localStorage.getItem('lawhati')).profiles[0].stars['dots-1'] === 3, null, { timeout: 4000 }).then(() => true, () => false), 'dots: 3 stars');

  const maze = LEVELS.find(l => l.id === 'w1-maze-1');
  await page.locator('#home').tap(); await onMap(page);
  await tapStone(page, 'w1-maze-1'); await onLevel(page, 'w1-maze-1');
  const [start] = await gamePoint(page, [maze.path[0]]), [goal] = await gamePoint(page, [maze.path.at(-1)]);
  await touch('touchStart', start); // straight at the goal, across the walls
  for (let k = 1; k <= 30; k++) await touch('touchMove', [start[0] + (goal[0] - start[0]) * k / 30, start[1] + (goal[1] - start[1]) * k / 30]);
  await touch('touchEnd');
  const [hx, hy] = await heroAt(page);
  const wayDist = Math.min(...[maze.path, ...maze.branches].flatMap(w => w.slice(1).map((q, i) => { const a = w[i], dx = q[0] - a[0], dy = q[1] - a[1], k = Math.max(0, Math.min(1, ((hx - a[0]) * dx + (hy - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(hx - a[0] - k * dx, hy - a[1] - k * dy); })));
  check(wayDist <= 7 && !await page.locator('#board .game.won').count() && await page.locator('#play').isVisible(), 'maze: going through a wall just stops the character inside the path, no losing');
  await solve(page, touch, maze);
  check(await page.waitForFunction(() => JSON.parse(localStorage.getItem('lawhati')).profiles[0].stars['w1-maze-1'] === 3, null, { timeout: 4000 }).then(() => true, () => false), 'maze: following the path reaches the goal, 3 stars');
  await ctx.close();
}

// ---- no Arabic voice on the device: a speech bubble and a chime instead; mute silences that too ----
{
  const ctx = await chrome.newContext(phone), page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    window.spoken = [];
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'en-US' }], cancel() {}, speak: u => window.spoken.push(u.text) } });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  await page.goto(APP); await onMap(page);
  await tapStone(page, LEVELS[0].id); await onLevel(page, LEVELS[0].id);
  const shown = await page.waitForFunction(() => document.querySelector('#bubble.show')?.textContent, null, { timeout: 3000 }).then(h => h.jsonValue(), () => '');
  check(shown === LEVELS[0].say.ar && !(await page.evaluate(() => window.spoken)).length, 'no Arabic voice: the prompt appears in a bubble (with a chime) instead');
  await page.locator('#tools .mute').tap();
  await page.locator('#again').tap();
  check(!await page.locator('#bubble.show').count(), 'muted: no bubble and no sound');
  await ctx.close();
}

// ---- two children, sticker book, the parents' gear ----
{
  const { ctx, page } = await open(chrome, phone), touch = await toucher(ctx, page);
  await page.evaluate(() => localStorage.setItem('lawhati', JSON.stringify({ v: 1, profiles: [{ id: 'p1', name: '', stars: { 'w1-horizontal': 3, 'w3-ball-trace': 2, 'w3-ball-colour': 3 }, fills: { 'w3-ball-colour': ['green', 'pink', 'purple'] } }] })));
  await page.reload(); await onMap(page);
  const g = await page.locator('#gear').boundingBox(), gear = [g.x + g.width / 2, g.y + g.height / 2];
  await touch('touchStart', gear); await page.waitForTimeout(1000); await touch('touchEnd'); await page.waitForTimeout(2500);
  check(await page.locator('#parent').isHidden(), 'parents: a short press on the gear does nothing');
  const hold = async () => { await touch('touchStart', gear); await page.waitForTimeout(3300); await touch('touchEnd'); };
  await hold();
  check(await page.locator('#parent').isVisible(), 'parents: holding the gear for 3 seconds opens the parent area');
  await page.locator('#pname').fill('سليمان');
  await page.locator('#parent [data-add]').click(); await page.locator('#pname').fill('يمان');
  await page.locator('#parent [data-close]').click();
  check(await page.textContent('#title') === 'لوحة يمان' && await page.locator('.stone.done').count() === 0, 'a new child starts with an empty board under their own name');
  await page.reload(); await page.waitForTimeout(400);
  check(await page.locator('#picker').isVisible(), 'with two children, "who is playing?" opens at the start');
  await page.locator('#picker [data-id="p1"]').click();
  check(await page.textContent('#title') === 'لوحة سليمان' && await page.locator('.stone.done').count() === 3, 'each child keeps their own progress');
  await page.locator('#stickers').tap();
  const fills = await page.$$eval('#book .sticker:not(.empty) svg path[fill]', ps => ps.map(p => p.getAttribute('fill')));
  check(await page.locator('#book .sticker:not(.empty)').count() === 3 && fills.includes(CRAYONS.green) && fills.includes(CRAYONS.pink), "sticker book: one sticker per finished level, colouring in the child's own colours");
  await page.locator('#book [data-close]').tap();
  await hold();
  await page.locator('#parent [data-reset]').click();
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('lawhati')).profiles);
  await page.locator('#parent [data-reset]').click();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('lawhati')).profiles);
  check(Object.keys(before[0].stars).length === 3 && !Object.keys(after[0].stars).length && after.length === 2, 'reset asks first, then clears only this child');
  await page.locator('#parent [data-unlock]').click(); await page.locator('#parent [data-close]').click();
  check(await page.locator('.stone.locked').count() === 0, 'parents can unlock every level');
  await ctx.close();
}

// ---- every screen size ----
const P2_IDS = ['w1-horizontal', 'w1-vertical', 'w1-diagonal-left', 'w1-diagonal-right', 'w1-rain', 'w1-waves', 'w1-zigzag', 'w1-arches', 'w1-loops', 'w1-spiral',
  'w2-circle', 'w2-oval', 'w2-square', 'w2-rectangle', 'w2-triangle', 'w2-cross', 'w2-diamond', 'w2-semicircle', 'w2-heart', 'w2-star'];
const everywhere = LEVELS.filter(l => P2_IDS.includes(l.id));
for (const [name, width, height] of [['phone', 360, 740], ['phone-wide', 740, 360], ['iphone', 390, 844], ['iphone-wide', 844, 390], ['ipad', 820, 1180], ['ipad-wide', 1180, 820]]) {
  const { ctx, page } = await open(chrome, { ...phone, viewport: { width, height } }), touch = await toucher(ctx, page);
  await unlockTo(page, 'w3-house-trace');
  const small = await tooSmall(page);
  await page.screenshot({ path: `test-shots/map-${name}.png` });
  await tapStone(page, 'w3-house-trace'); await onLevel(page, 'w3-house-trace');
  await page.waitForTimeout(200);
  check(small + await tooSmall(page) === 0 && await allOnScreen(page, '#play button, #board'), `${name} ${width}x${height}: all on screen, buttons at least 64 px`);
  const [first, ...rest] = await route(page, LEVELS.find(l => l.id === 'w3-house-trace'));
  await draw(touch, [first]);
  await page.screenshot({ path: `test-shots/play-${name}.png` });
  await draw(touch, rest);
  check((await stars(page))['w3-house-trace'] === 3, `${name}: the house can be finished`);
  const bad = [];
  for (const l of everywhere) {
    await page.locator('#home').tap(); await onMap(page);
    await tapStone(page, l.id); await onLevel(page, l.id);
    if (['w1-rain', 'w1-loops', 'w2-semicircle'].includes(l.id)) { await page.waitForTimeout(150); await page.screenshot({ path: `test-shots/${l.id}-${name}.png` }); }
    await draw(touch, await route(page, l));
    if (await page.locator('#party.show i.on').count() !== 3) bad.push(l.id);
  }
  check(!bad.length, `${name}: all ${everywhere.length} levels of worlds 1 and 2 can be finished ${bad}`);
  await page.locator('#home').tap(); await onMap(page);
  await unlockTo(page, LEVELS.at(-1).id); // open everything (every page is coloured once in the journey; here a sample)
  const sample = COLOURING.filter(l => ['w3-ball-colour', 'w3-fish-colour', 'w3-house-colour', 'scene-farm', 'polish-3'].includes(l.id));
  for (const l of sample) {
    await page.locator('#home').tap().catch(() => {}); await onMap(page);
    await tapStone(page, l.id); await onLevel(page, l.id);
    if (l.id === 'w3-fish-colour') {
      const small = await tooSmall(page);
      check(!small && await allOnScreen(page, '#play button, #board'), `${name}: colouring page, crayons and undo on screen, at least 64 px`);
    }
    await paint(page, touch, l);
    if (l.id === 'w3-fish-colour') await page.screenshot({ path: `test-shots/colour-${name}.png` });
    if (!await page.waitForSelector('#party.show i.on:nth-child(3)', { timeout: 3000 }).then(() => true, () => false)) bad.push(l.id);
  }
  check(!bad.length, `${name}: colouring pages (${sample.length}, a scene included) can be finished ${bad}`);
  for (const id of ['dots-4', 'w1-maze-3']) {
    await page.locator('#home').tap().catch(() => {}); await onMap(page);
    await tapStone(page, id); await onLevel(page, id);
    const fits = !await tooSmall(page) && await allOnScreen(page, '#play button, #board');
    await solve(page, touch, LEVELS.find(l => l.id === id));
    if (id === 'w1-maze-3') await page.screenshot({ path: `test-shots/maze-${name}.png` });
    check(fits && await page.waitForSelector('#party.show i.on:nth-child(3)', { timeout: 4000 }).then(() => true, () => false), `${name}: ${id} fits the screen and can be finished`);
  }
  await page.locator('#home').tap().catch(() => {}); await onMap(page);
  await page.locator('#stickers').tap();
  const bookOk = await allOnScreen(page, '#book [data-close]');
  await page.locator('#book [data-close]').tap();
  check(bookOk && await allOnScreen(page, '#map header button'), `${name}: map header and sticker book fit the screen`);
  await ctx.close();
}
await chrome.close();

// ---- WebKit (Safari's engine): install screen, and a level with simulated touch ----
const safari = await webkit.launch();
for (const [name, dev] of [['iphone', 'iPhone 14'], ['iphone-wide', 'iPhone 14 landscape'], ['ipad', 'iPad (gen 7)']]) {
  const { ctx, page } = await open(safari, devices[dev]);
  check(await page.locator('#install').isVisible(), `Safari ${name}: install screen shows`);
  await page.locator('#install button').tap();
  check(await page.locator('#install').count() === 0, `Safari ${name}: "continue anyway" closes it`);
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await page.reload();
  check(await onMap(page) && await page.locator('#install').count() === 0, `Safari ${name}: no install screen once installed`);
  await page.screenshot({ path: `test-shots/safari-map-${name}.png` });
  await tapStone(page, LEVELS[0].id); await onLevel(page, LEVELS[0].id);
  const strokes = await route(page, LEVELS[0]);
  await page.evaluate(strokes => {
    const cv = document.querySelector('#board canvas'), send = (type, [clientX, clientY]) => cv.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 1, pointerType: 'touch', isPrimary: true, bubbles: true }));
    for (const s of strokes) { send('pointerdown', s[0]); s.forEach(p => send('pointermove', p)); send('pointerup', s.at(-1)); }
  }, strokes);
  check((await stars(page))[LEVELS[0].id] === 3, `Safari ${name}: a level can be finished`);
  const ball = LEVELS.find(l => l.id === 'w3-ball-colour');
  await unlockTo(page, ball.id); await tapStone(page, ball.id); await onLevel(page, ball.id);
  const spotsHere = await spots(page);
  for (const [i, r] of ball.regions.entries()) {
    await page.locator(`.crayon[data-k="${r.c}"]`).tap();
    await page.evaluate(([x, y]) => document.querySelector('#board .page').dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, pointerId: 2, pointerType: 'touch', isPrimary: true, bubbles: true })), spotsHere[i]);
  }
  check(JSON.stringify(await fillsNow(page)) === JSON.stringify(ball.regions.map(r => CRAYONS[r.c])), `Safari ${name}: taps fill the ball's regions`);
  check(await page.waitForFunction(id => JSON.parse(localStorage.getItem('lawhati')).profiles[0].stars[id] === 3, ball.id, { timeout: 3000 }).then(() => true, () => false), `Safari ${name}: the colouring page finishes`);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `test-shots/safari-play-${name}.png` });
  await ctx.close();
}
await safari.close();
server.close();

const badPaths = errors.filter(e => e.includes('<path> attribute d') || e.includes('Problem parsing d=')); // Chrome's and Safari's wording
check(!badPaths.length, `every level drawing is a valid path (${new Set(badPaths).size} invalid)`);
const other = errors.filter(e => !badPaths.includes(e));
check(other.length === 0, 'no other console errors' + other.map(e => '\n     ' + e).join(''));
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
