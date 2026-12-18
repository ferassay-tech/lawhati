// The sticker book: every finished level is a sticker. Colouring pages show the child's own colours.
import { WORLDS } from './levels/index.js';
import { child, starsOf } from './store.js';
import { t, tr } from './i18n.js';
import { CRAYONS } from './colour.js';
import { preview } from './puzzle.js';

const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.4 5.8 21l1.6-7L2 9.3l7.1-.7z"/></svg>';
const lines = l => `<g class="lines">${l.regions.map(r => `<path d="${r.d}"/>`).join('')}${(l.details || []).map(d => `<path d="${d}"/>`).join('')}</g>`;
const art = (l, color) => {
  const own = child().fills?.[l.id];
  if (l.type === 'colour' || l.type === 'dots') return l.regions.map((r, i) => `<path d="${r.d}" fill="${CRAYONS[own?.[i]] || CRAYONS[r.c]}"/>`).join('') + lines(l);
  if (l.type === 'maze') return `<g class="maze">${preview(l)}</g>`;
  return `<g class="ink" stroke="${color}">${(l.deco || []).map(d => `<path d="${d.d}" fill="${CRAYONS[d.c]}" stroke="#3b2a1a" stroke-width=".8"/>`).join('')}${l.strokes.map(s => s.dot ? `<circle cx="${s.dot[0]}" cy="${s.dot[1]}" r="3.4" fill="${color}"/>` : `<path d="${s}"/>`).join('')}</g>`;
};

export function showBook(box, close) {
  const total = WORLDS.reduce((n, w) => n + w.levels.reduce((m, l) => m + starsOf(l.id), 0), 0);
  box.innerHTML = `<header><button class="tool" data-close aria-label="${t('close')}"><svg viewBox="0 0 32 32"><path d="M8 8l16 16M24 8L8 24"/></svg></button>
    <h2>${t('stickers')}</h2><b class="total">${STAR}<span>${total.toLocaleString(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en')}</span></b></header>
    <div class="pages">${WORLDS.map(w => `<section style="--c:${w.color}"><h3>${tr(w.name)}</h3><div class="grid">${w.levels.map(l => {
      const got = starsOf(l.id);
      return `<figure class="sticker${got ? '' : ' empty'}" aria-label="${tr(l.name)}">${got ? `<svg viewBox="0 0 100 100">${art(l, w.color)}</svg>` : '<i></i>'}</figure>`;
    }).join('')}</div></section>`).join('')}</div>`;
  box.hidden = false; box.setAttribute('aria-label', t('stickers'));
  box.querySelector('[data-close]').onclick = close;
  box.querySelector('[data-close]').focus({ preventScroll: true });
}
