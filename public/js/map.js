// The world map: a winding path of level stones. Each stone shows its drawing, so no reading is needed.
import { WORLDS, LEVELS } from './levels/index.js';
import { starsOf, child } from './store.js';
import { t, tr } from './i18n.js';
import { CRAYONS } from './colour.js';
import { preview } from './puzzle.js';

const ROW = 124, SIDE = 60;
const LOCK = '<svg class="lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.4 5.8 21l1.6-7L2 9.3l7.1-.7z"/></svg>';

const picture = l => l.type === 'dots' || l.type === 'maze'
  ? `<svg class="${l.type}" viewBox="0 0 100 100">${preview(l)}</svg>`
  : l.regions
  ? `<svg class="painted" viewBox="0 0 100 100">${l.regions.map(r => `<path d="${r.d}" fill="${CRAYONS[r.c]}"/>`).join('')}</svg>`
  : `<svg viewBox="0 0 100 100">${l.strokes.map(s => s.dot ? `<circle cx="${s.dot[0]}" cy="${s.dot[1]}" r="3"/>` : `<path d="${s}"/>`).join('')}</svg>`;

// Open: the first level, anything already finished, and whatever follows a finished level (or all, if a parent unlocked them).
export const isOpen = i => i === 0 || !!child().unlocked || starsOf(LEVELS[i].id) > 0 || starsOf(LEVELS[i - 1].id) > 0;
const current = () => { const i = LEVELS.findIndex((l, n) => !starsOf(l.id) && isOpen(n)); return i < 0 ? LEVELS.length - 1 : i; };

export function drawMap(box) {
  const width = box.clientWidth, cols = Math.max(3, Math.min(7, Math.floor(width / 120)));
  const room = Math.min(width, cols * 150), left = (width - room) / 2, now = current();
  let i = 0;
  box.innerHTML = WORLDS.map(w => {
    const spots = w.levels.map((_, k) => {
      const row = Math.floor(k / cols), c = k % cols, col = row % 2 ? c : cols - 1 - c; // right to left, then back
      return [left + SIDE + col * (room - 2 * SIDE) / (cols - 1), 58 + row * ROW + (c % 2 ? 16 : 0)];
    });
    const road = spots.map(([x, y], k) => {
      if (!k) return `M${x} ${y}`;
      const [px, py] = spots[k - 1], mid = (px + x) / 2, out = x + (x > width / 2 ? 46 : -46);
      return px === x ? `C${out} ${py} ${out} ${y} ${x} ${y}` : `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
    }).join('');
    const height = spots.at(-1)[1] + 72, open = isOpen(i);
    const stones = w.levels.map((l, k) => {
      const n = i++, can = isOpen(n), stars = starsOf(l.id);
      return `<button class="stone${can ? '' : ' locked'}${n === now ? ' now' : ''}${stars ? ' done' : ''}" data-i="${n}" style="left:${spots[k][0]}px;top:${spots[k][1]}px" aria-label="${tr(l.name)}${can ? '' : ' - ' + t('locked')}">
        ${picture(l)}${can ? '' : LOCK}<span class="stars">${[1, 2, 3].map(s => `<i class="${s <= stars ? 'on' : ''}">${STAR}</i>`).join('')}</span></button>`;
    }).join('');
    return `<section class="world${open ? '' : ' shut'}" style="--c:${w.color}"><h2>${open ? '' : LOCK}${tr(w.name)}</h2>
      <div class="road" style="height:${height}px"><svg width="${width}" height="${height}"><path d="${road}"/></svg>${stones}</div></section>`;
  }).join('');
  box.querySelector('.now').scrollIntoView({ block: 'center' });
}
