// Draws every level on one picture, to check the art: node tools/sheet.mjs [world id] -> test-shots/levels.png
// Green = where the stroke starts, number = stroke order.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { WORLDS } from '../public/js/levels/index.js';
import { CRAYONS } from '../public/js/colour.js';
import { preview } from '../public/js/puzzle.js';

const trace = l => l.strokes.map((s, i) => {
  const [x, y] = s.dot || s.match(/^M([\d.-]+)[ ,]([\d.-]+)/).slice(1);
  return (s.dot ? `<circle cx="${x}" cy="${y}" r="3.6" fill="#2f7de1"/>` : `<path d="${s}"/>`) + `<circle cx="${x}" cy="${y}" r="3" fill="#2fb36b"/><text x="${x}" y="${+y + 1.5}">${i + 1}</text>`;
}).join('');
// a colouring page as the reference card shows it
const colour = l => l.regions.map(r => `<path class="r" d="${r.d}" style="fill:${CRAYONS[r.c]}"/>`).join('') + (l.details || []).map(d => `<path class="d" d="${d}"/>`).join('');
// puzzles: the finished picture faintly, then the dots in order; mazes as the child sees them
const puzzle = l => l.type === 'dots'
  ? `<g opacity=".35">${colour(l)}</g>` + l.dots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#2fb36b"/><text x="${x}" y="${y + 1.5}">${i + 1}</text>`).join('')
  : `<g class="maze">${preview(l)}</g>`;
const card = l => `<figure><svg viewBox="0 0 100 100">${(l.deco || []).map(r => `<path class="r" d="${r.d}" style="fill:${CRAYONS[r.c]}"/>`).join('')}${l.type === 'colour' ? colour(l) : l.type === 'trace' ? trace(l) : puzzle(l)}</svg><figcaption>${l.name.ar}<br><small>${l.id}${l.type === 'trace' ? ` · tol ${l.tol.toFixed(3)} · gap ${l.gap.toFixed(1)}` : ''}</small></figcaption></figure>`;
mkdirSync('test-shots', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1300, height: 600 } });
await p.setContent(`<style>body{margin:10px;font:600 18px system-ui;text-align:center}div{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}figure{margin:0;border:1px solid #ccc}svg{width:210px}
path{fill:none;stroke:#2f7de1;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}g.maze path{stroke:#fdf7ec;stroke-width:14}g.maze .hedge{fill:#2fb36b}g.maze g path,g.maze g circle,g.maze g ellipse{stroke-width:.8}path.r{stroke:#3b2a1a;stroke-width:1.2}path.d{stroke:#3b2a1a;stroke-width:1.2}text{font-size:4px;fill:#fff;text-anchor:middle}small{font-weight:400;font-size:12px;color:#666}</style>`
  + WORLDS.filter(w => !process.argv[2] || w.id === process.argv[2]).map(w => `<h2>${w.name.ar}</h2><div dir="rtl">${w.levels.map(card).join('')}</div>`).join(''));
await p.screenshot({ path: 'test-shots/levels.png', fullPage: true });
await b.close();
