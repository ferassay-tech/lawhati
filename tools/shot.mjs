// Screenshot one level on a phone, optionally after some taps: node tools/shot.mjs <level id> [taps on the board as x,y …]
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { LEVELS } from '../public/js/levels/index.js';

const [id, ...taps] = process.argv.slice(2), i = LEVELS.findIndex(l => l.id === id), PORT = 8097;
const server = await serve(PORT), browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), page = await ctx.newPage();
await page.goto(`http://localhost:${PORT}/`);
await page.evaluate(ids => localStorage.setItem('lawhati', JSON.stringify({ v: 1, profiles: [{ id: 'p1', name: '', stars: Object.fromEntries(ids.map(i => [i, 1])), fills: {} }] })), LEVELS.slice(0, i).map(l => l.id));
await page.reload();
await page.locator(`.stone[data-i="${i}"]`).tap({ force: true });
await page.waitForTimeout(500);
const r = await page.locator('#board').boundingBox();
for (const t of taps) { const [x, y] = t.split(',').map(Number); await page.touchscreen.tap(r.x + x / 100 * r.width, r.y + y / 100 * r.height); }
await page.waitForTimeout(400);
await page.screenshot({ path: `test-shots/shot-${id}.png` });
await browser.close(); server.close();
