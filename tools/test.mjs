// npm test: plays the app on emulated phones and tablets.
import { chromium, webkit, devices } from 'playwright';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { serve } from './serve.mjs';

const PORT = 8099, URL_ = `http://localhost:${PORT}/`;
mkdirSync('test-shots', { recursive: true });
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

// ---- offline list matches the files on disk ----
const sw = readFileSync('public/sw.js', 'utf8');
const listed = [...sw.match(/FILES = \[([\s\S]*?)\];/)[1].matchAll(/^\s*'([^']+)'/gm)].map(m => m[1].replace('./', 'index.html')).sort();
const onDisk = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').replace('public/', '')).filter(f => !/^(sw\.js|_headers|.*\.txt)$/.test(f)).sort();
check(listed.join() === onDisk.join(), `offline list has every file (${onDisk.length})`);

let server = await serve(PORT);
const errors = [];
const open = async (browser, opts) => {
  const ctx = await browser.newContext(opts), page = await ctx.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL_);
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
};
const phone = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };

// ---- Chromium with real touch: play all the levels ----
const chrome = await chromium.launch({ channel: 'chrome' });
{
  const { ctx, page } = await open(chrome, phone);
  const src = readFileSync('public/index.html', 'utf8');
  const levels = new Function(src.slice(src.indexOf('const ell='), src.indexOf('// resample')) + 'return LEVELS')();
  check(await page.locator('#install').count() === 0, 'Android: no iPhone install screen');
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  let done = 0;
  for (const [i, l] of levels.entries()) {
    await page.waitForFunction(n => document.getElementById('name').textContent === n, l.n);
    const r = await page.locator('#cv').boundingBox(), at = ([x, y]) => [r.x + x * r.width, r.y + y * r.height];
    for (const s of l.s) { await touch('touchStart', [at(s[0])]); for (const p of s.slice(1)) await touch('touchMove', [at(p)]); await touch('touchEnd', []); }
    if (await page.waitForFunction(() => document.getElementById('next').classList.contains('ready'), null, { timeout: 2000 }).then(() => 1, () => 0)) done++;
    else { console.log('  stuck on', i, l.n); await page.locator('#next').tap(); }
    if (i === 7) await page.screenshot({ path: 'test-shots/win.png' });
  }
  check(done === levels.length, `real touch completes ${done}/${levels.length} levels`);

  // ---- offline: server really gone ----
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.evaluate(() => localStorage.setItem('sul-level', 5));
  server.close(); server.closeAllConnections();
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  check(await page.locator('#name').textContent() === levels[5].n, 'offline reload works and keeps the level');
  check(await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length) > 0, 'offline font loads');
  server = await serve(PORT);
  await ctx.close();
}
for (const [name, w, h] of [['phone', 360, 740], ['phone-wide', 740, 360], ['ipad', 820, 1180], ['ipad-wide', 1180, 820]]) {
  const { ctx, page } = await open(chrome, { ...phone, viewport: { width: w, height: h } });
  const fits = await page.evaluate(() => [...document.querySelectorAll('#cv,nav button')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
  check(fits, `${name} ${w}x${h}: everything is on screen`);
  await page.screenshot({ path: `test-shots/${name}.png` });
  await ctx.close();
}
await chrome.close();

// ---- WebKit: install screen on iPhone/iPad ----
const safari = await webkit.launch();
for (const [name, dev] of [['iphone', 'iPhone 14'], ['iphone-wide', 'iPhone 14 landscape'], ['ipad', 'iPad (gen 7)']]) {
  const { ctx, page } = await open(safari, devices[dev]);
  check(await page.locator('#install').isVisible(), `${name}: install screen shows in Safari`);
  for (const [t, ms] of [['share', 900], ['add', 2300], ['home', 2400]]) { await page.waitForTimeout(ms); await page.screenshot({ path: `test-shots/install-${name}-${t}.png` }); }
  await page.locator('#install button').tap();
  check(await page.locator('#install').count() === 0 && await page.locator('#cv').isVisible(), `${name}: "continue anyway" opens the game`);
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await page.reload();
  check(await page.locator('#install').count() === 0, `${name}: no install screen once installed`);
  await ctx.close();
}
await safari.close();
server.close();

check(errors.length === 0, 'no console errors' + errors.map(e => '\n     ' + e).join(''));
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
