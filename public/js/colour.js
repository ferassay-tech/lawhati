// The colouring page: a picture made of SVG regions. Pick a crayon, tap a region to fill it.
// Any colours finish the page; matching the reference card earns the third star.
export const CRAYONS = {
  red: '#e8402f', orange: '#ff8a1f', yellow: '#ffd23f', green: '#2fb36b', sky: '#6cc4f0',
  blue: '#2f6fd6', purple: '#8e4fd6', pink: '#ff7eb6', brown: '#9a5b2e', black: '#3b2a1a',
};
const NS = 'http://www.w3.org/2000/svg';
const REACH = 7;     // board units: a tap this close to a region (on its outline, or just outside) still fills it
const SETTLE = 1500; // ms after the last fill before the celebration, so the child can still change a colour

const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
// the regions, their outlines on top, then the decoration (eyes, lines) that is never coloured
export const picture = (svg, level, fill) => {
  svg.replaceChildren();
  const paths = level.regions.map((r, i) => svg.appendChild(el('path', { d: r.d, fill: fill(r, i), class: 'region' })));
  const lines = svg.appendChild(el('g', { class: 'lines' }));
  for (const r of level.regions) lines.appendChild(el('path', { d: r.d }));
  for (const d of level.details || []) lines.appendChild(el('path', { d }));
  return paths;
};

export function createColour(board, { onFill, onWin }) {
  const page = board.querySelector('svg.page'), card = board.querySelector('svg.card');
  let level = null, paths = [], fills = [], undos = [], edges = [], color = 'red', timer = 0, won = false;

  const at = e => { const r = page.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  // the topmost region under the finger; if none, the nearest region within reach
  const find = (x, y) => {
    const p = new DOMPoint(x, y);
    for (let i = paths.length - 1; i >= 0; i--) if (paths[i].isPointInFill(p)) return i;
    let best = -1, near = REACH;
    edges.forEach((pts, i) => pts.forEach(([px, py]) => { const d = Math.hypot(px - x, py - y); if (d < near) { near = d; best = i; } }));
    return best;
  };
  const paint = (i, name) => { fills[i] = name; paths[i].setAttribute('fill', name ? CRAYONS[name] : '#fff'); };
  const settle = () => {
    clearTimeout(timer);
    if (fills.some(f => !f)) return;
    timer = setTimeout(() => {
      won = true;
      onWin(level.regions.every((r, i) => fills[i] === r.c) ? 3 : 2, [...fills]);
    }, SETTLE);
  };

  page.addEventListener('pointerdown', e => {
    if (!level || won) return;
    const i = find(...at(e));
    if (i < 0 || fills[i] === color) return;
    undos.push([i, fills[i]]);
    paint(i, color);
    onFill(fills.filter(Boolean).length / fills.length);
    settle();
  });

  return {
    start(l) {
      level = l; won = false; undos = []; clearTimeout(timer);
      fills = l.regions.map(() => null);
      paths = picture(page, l, () => '#fff');
      edges = paths.map(p => { const len = p.getTotalLength(), n = Math.ceil(len / 1.5); return Array.from({ length: n }, (_, k) => { const q = p.getPointAtLength(len * k / n); return [q.x, q.y]; }); });
      picture(card, l, r => CRAYONS[r.c]);
    },
    undo() {
      if (!level || won || !undos.length) return false;
      paint(...undos.pop());
      settle();
      return true;
    },
    stop() { level = null; clearTimeout(timer); },
    setColor(name) { color = name; },
  };
}
