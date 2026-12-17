// Quick check while building: plays the levels of one world with real touch and lists any that can't be finished.
// node tools/quick.mjs w3   (the full test is tools/test.mjs)
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { WORLDS, LEVELS } from '../public/js/levels/index.js';

const PORT = 8098, world = WORLDS.find(w => w.id === process.argv[2]) || WORLDS[0];
const server = await serve(PORT), errors = [];
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', e => errors.push(String(e)));
await page.addInitScript(() => { Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], cancel() {}, speak() {} } }); });
const cdp = await ctx.newCDPSession(page);
const touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const first = LEVELS.findIndex(l => l.world === world.id);
await page.goto(`http://localhost:${PORT}/`);
await page.evaluate(ids => localStorage.setItem('lawhati', JSON.stringify({ v: 1, profiles: [{ id: 'p1', name: '', stars: Object.fromEntries(ids.map(i => [i, 1])), fills: {} }] })), LEVELS.slice(0, first).map(l => l.id));
await page.reload();
await page.locator(`.stone[data-i="${first}"]`).tap({ force: true });

const board = sel => page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, sel);
const along = (d, n) => page.evaluate(([d, n]) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
  const len = p.getTotalLength(), k = Math.max(1, Math.ceil(len / n));
  return Array.from({ length: k + 1 }, (_, i) => { const q = p.getPointAtLength(len * i / k); return [q.x, q.y]; });
}, [d, n]);
const swipe = async pts => { await touch('touchStart', pts[0]); for (const p of pts.slice(1)) await touch('touchMove', p); await touch('touchEnd'); };
const play = {
  async trace(l) {
    const [x, y, w, h] = await board('#board canvas'), at = ([a, b]) => [x + a / 100 * w, y + b / 100 * h];
    for (const s of l.strokes) await swipe(s.dot ? [at(s.dot)] : (await along(s, 4)).map(at));
  },
  async dots(l) {
    const [x, y, w, h] = await board('#board svg.game');
    for (const [a, b] of l.dots) { await touch('touchStart', [x + a / 100 * w, y + b / 100 * h]); await touch('touchEnd'); }
  },
  async maze(l) { // walk the right way, in small moves like a finger
    const [x, y, w, h] = await board('#board svg.game'), pts = [];
    l.path.forEach((p, i) => { if (!i) return pts.push(p); const q = l.path[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 2); for (let k = 1; k <= n; k++) pts.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); });
    await swipe(pts.map(([a, b]) => [x + a / 100 * w, y + b / 100 * h]));
  },
  async colour(l) {
    const spots = await page.evaluate(() => {
      const svg = document.querySelector('#board .page'), paths = [...svg.querySelectorAll('.region')], r = svg.getBoundingClientRect();
      return paths.map((p, i) => {
        let best = null, far = -1;
        for (let x = 1; x < 100; x += 1.5) for (let y = 1; y < 100; y += 1.5) {
          const pt = new DOMPoint(x, y);
          if (!p.isPointInFill(pt) || paths.slice(i + 1).some(q => q.isPointInFill(pt))) continue;
          const d = Math.min(...[-3, 3].flatMap(a => [[a, 0], [0, a]]).map(([dx, dy]) => paths.some((q, j) => j !== i && q.isPointInFill(new DOMPoint(x + dx, y + dy))) || !p.isPointInFill(new DOMPoint(x + dx, y + dy)) ? 0 : 1)) + Math.random() * .01;
          if (d > far) { far = d; best = [x, y]; }
        }
        return best && [r.left + best[0] / 100 * r.width, r.top + best[1] / 100 * r.height];
      });
    });
    for (const [i, r] of l.regions.entries()) {
      if (!spots[i]) { errors.push(`${l.id}: region ${i} is hidden under later regions`); continue; }
      await page.locator(`.crayon[data-k="${r.c}"]`).tap();
      await touch('touchStart', spots[i]); await touch('touchEnd');
    }
  },
};
const result = [];
for (const l of world.levels) {
  const on = await page.waitForFunction(id => document.querySelector('#play').dataset.level === id && !document.querySelector('#play').hidden, l.id, { timeout: 6000 }).then(() => true, () => false);
  if (!on) { result.push(`${l.id}: not reached`); break; }
  await page.waitForTimeout(150);
  await play[l.type](l);
  const got = await page.waitForFunction(id => JSON.parse(localStorage.getItem('lawhati')).profiles[0].stars[id], l.id, { timeout: l.type === 'trace' ? 800 : 4000 }).then(h => h.jsonValue(), () => 0);
  result.push(`${got === 3 ? 'ok  ' : 'FAIL'} ${l.id} ${got} star(s)`);
  if (!got) break;
}
console.log(result.join('\n'));
console.log(errors.length ? 'errors:\n' + [...new Set(errors)].join('\n') : 'no console errors');
await browser.close(); server.close(); server.closeAllConnections?.();
