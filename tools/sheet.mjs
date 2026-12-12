// Draws every level on one picture, to check the art: node tools/sheet.mjs [world id] -> test-shots/levels.png
// Green = where the stroke starts, number = stroke order.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { WORLDS } from '../public/js/levels/index.js';

const card = l => `<figure><svg viewBox="0 0 100 100">${l.strokes.map((s, i) => {
  const [x, y] = s.dot || s.match(/^M([\d.-]+)[ ,]([\d.-]+)/).slice(1);
  return (s.dot ? `<circle cx="${x}" cy="${y}" r="3.6" fill="#2f7de1"/>` : `<path d="${s}"/>`) + `<circle cx="${x}" cy="${y}" r="3" fill="#2fb36b"/><text x="${x}" y="${+y + 1.5}">${i + 1}</text>`;
}).join('')}</svg><figcaption>${l.name.ar}<br><small>${l.id} · tol ${l.tol.toFixed(3)} · gap ${l.gap.toFixed(1)}</small></figcaption></figure>`;
mkdirSync('test-shots', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1300, height: 600 } });
await p.setContent(`<style>body{margin:10px;font:600 18px system-ui;text-align:center}div{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}figure{margin:0;border:1px solid #ccc}svg{width:210px}
path{fill:none;stroke:#2f7de1;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}text{font-size:4px;fill:#fff;text-anchor:middle}small{font-weight:400;font-size:12px;color:#666}</style>`
  + WORLDS.filter(w => !process.argv[2] || w.id === process.argv[2]).map(w => `<h2>${w.name.ar}</h2><div dir="rtl">${w.levels.map(card).join('')}</div>`).join(''));
await p.screenshot({ path: 'test-shots/levels.png', fullPage: true });
await b.close();
