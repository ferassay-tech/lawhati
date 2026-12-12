// npm test: plays the app on emulated phones and tablets.
import { chromium, webkit, devices } from 'playwright';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { serve, override } from './serve.mjs';
import { LEVELS } from '../public/js/levels/index.js';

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
    const len = p.getTotalLength(), n = Math.ceil(len / 4);
    return Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(len * i / n); return at(q.x, q.y); });
  });
}, [level.strokes, shift]);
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
const allOnScreen = (page, sel) => page.evaluate(sel => [...document.querySelectorAll(sel)].every(e => { const r = e.getBoundingClientRect(); return r.width && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), sel);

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
  await tapStone(page, LEVELS[0].id);
  let good = 0;
  for (const [i, l] of LEVELS.entries()) {
    if (!await onLevel(page, l.id)) { console.log('  never reached', l.id); break; }
    await draw(touch, await route(page, l));
    const got = (await stars(page))[l.id];
    if (got === 3) good++; else console.log('  careful tracing gave', got, 'stars on', l.id);
    if (!got) { await page.locator('#home').tap(); break; }
    if (l.id === 'w3-house-trace') { await page.waitForTimeout(900); await page.screenshot({ path: 'test-shots/win.png' }); }
  }
  check(good === LEVELS.length, `real touch completes ${good}/${LEVELS.length} levels with 3 stars, each opening the next`);
  check(await onMap(page), 'after the last level the map returns');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-shots/map-done.png' });
  const spoken = await page.evaluate(() => window.spoken);
  check(LEVELS.every(l => spoken.includes(l.say.ar)), 'every prompt was spoken in Arabic');

  // offline: the server is really gone
  await page.evaluate(() => navigator.serviceWorker.ready);
  server.close(); server.closeAllConnections();
  await page.reload();
  check(await onMap(page) && Object.keys(await stars(page)).length === LEVELS.length && await page.locator('.stone.done').count() === LEVELS.length, 'offline reload works and keeps all progress');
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

// ---- every screen size ----
const everywhere = LEVELS.filter(l => ['w1', 'w2'].includes(l.world));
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
  await page.waitForTimeout(700);
  await page.screenshot({ path: `test-shots/safari-play-${name}.png` });
  await ctx.close();
}
await safari.close();
server.close();

check(errors.length === 0, 'no console errors' + errors.map(e => '\n     ' + e).join(''));
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
