// Dot-to-dot pictures and mazes, drawn in one SVG over the board. Nobody can lose: a wrong touch does nothing,
// and in a maze the character simply stops at a wall.
import { CRAYONS } from './colour.js';

const NS = 'http://www.w3.org/2000/svg';
const DOT_REACH = 9;  // board units: a touch this close to the next dot reaches it
const WALK = 6.2;     // how far from the middle of a maze path the character may go (the path is 14 wide)
const STEP = .8;      // the character moves in small steps, so it can never jump through a wall
const GOAL = 5;
const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const num = n => String(n).replace(/\d/g, d => DIGITS[d]);
const poly = pts => 'M' + pts.map(p => p.join(' ')).join('L');
const line = 'stroke="#3b2a1a" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"';

// characters and goals, drawn around (0, 0), about 16 units across
export const ICONS = {
  bee: `<ellipse cx="-2" cy="-6" rx="3.5" ry="2.6" fill="#cfe9f7" ${line}/><ellipse cx="2.5" cy="-6" rx="3.5" ry="2.6" fill="#cfe9f7" ${line}/><ellipse rx="7" ry="5" fill="#ffd23f" ${line}/><path d="M-2-4.6v9.2M1.6-4.8v9.6" ${line} stroke-width="1.6"/><circle cx="4.6" cy="-1" r=".9" fill="#3b2a1a"/>`,
  flower: `<path d="M0 3V9" ${line} stroke-width="1.4"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${(3.6 * Math.sin(k * 1.2566)).toFixed(1)}" cy="${(-3.6 * Math.cos(k * 1.2566)).toFixed(1)}" r="3.2" fill="#ff7eb6" ${line}/>`).join('')}<circle r="2.4" fill="#ffd23f" ${line}/>`,
  rabbit: `<ellipse cx="-2.5" cy="-7" rx="1.8" ry="4.5" fill="#fff" ${line}/><ellipse cx="2.5" cy="-7" rx="1.8" ry="4.5" fill="#fff" ${line}/><circle r="5.5" fill="#fff" ${line}/><circle cx="-2" cy="-1" r=".8" fill="#3b2a1a"/><circle cx="2" cy="-1" r=".8" fill="#3b2a1a"/><path d="M-1 2h2l-1 1z" fill="#ff7eb6" ${line}/>`,
  carrot: `<path d="M0-5l-3-4M0-5v-5M0-5l3-4" ${line} stroke="#2fb36b" stroke-width="1.4"/><path d="M-3.5-5h7L0 9z" fill="#ff8a1f" ${line}/>`,
  car: `<path d="M-8 3V-1Q-8-3-6-3H-4L-2-7H3L5-3H7Q8-3 8-1V3Z" fill="#e8402f" ${line}/><circle cx="-4" cy="3.5" r="2.2" fill="#3b2a1a"/><circle cx="4" cy="3.5" r="2.2" fill="#3b2a1a"/>`,
  garage: `<path d="M-8 8V-2L0-9L8-2V8Z" fill="#ffd23f" ${line}/><path d="M-4 8V1H4V8Z" fill="#9a5b2e" ${line}/>`,
  duck: `<path d="M-8-1C-6 3-4 3-2 2C2 1 6 2 7 5C6 8-6 8-8-1Z" fill="#ffd23f" ${line}/><circle cx="3" cy="-3" r="3.4" fill="#ffd23f" ${line}/><path d="M6-4L9-3L6-2Z" fill="#ff8a1f" ${line}/>`,
  pond: `<ellipse rx="9" ry="5.5" fill="#6cc4f0" ${line}/><path d="M-4 0q2-1.5 4 0t4 0" ${line} stroke="#2f6fd6"/>`,
  cat: `<path d="M-5-3L-5-8L-1-4.5M5-3L5-8L1-4.5" fill="#ff8a1f" ${line}/><circle r="5.5" fill="#ff8a1f" ${line}/><circle cx="-2" cy="-1" r=".8" fill="#3b2a1a"/><circle cx="2" cy="-1" r=".8" fill="#3b2a1a"/><path d="M-1 2h2M-6 1h-3M6 1h3" ${line}/>`,
  ball: `<circle r="5.5" fill="#2f6fd6" ${line}/><path d="M-5.5 0h11M0-5.5c-3 3-3 8 0 11" ${line} stroke="#fff" stroke-width="1.4"/>`,
};
const icon = (name, [x, y], cls = '') => `<g class="${cls}" transform="translate(${x} ${y})">${ICONS[name]}</g>`;
const picture = l => l.regions.map(r => `<path d="${r.d}" fill="${CRAYONS[r.c]}"/>`).join('')
  + `<g class="lines">${l.regions.map(r => `<path d="${r.d}"/>`).join('')}${(l.details || []).map(d => `<path d="${d}"/>`).join('')}</g>`;
const hedge = l => `<rect class="hedge" width="100" height="100" rx="4"/>${[l.path, ...(l.branches || [])].map(p => `<path class="way" d="${poly(p)}"/>`).join('')}`;

// the small picture on the map stone
export const preview = l => l.type === 'dots'
  ? `<path d="${poly(l.dots)}${l.closed ? 'Z' : ''}" stroke-dasharray="3 5"/>${l.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}`
  : hedge(l) + icon(l.goal, l.path.at(-1)) + icon(l.hero, l.path[0]);

const segDist = ([x, y], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - k * dx, y - ay - k * dy);
};

export function createPuzzle(board, { onStep, onReveal, onWin }) {
  const svg = board.querySelector('svg.game');
  let level = null, finger = null, won = false, timer = 0;
  let next = 0, band = null;              // dots: the next dot to reach
  let pos = null, trail = [], hero = null; // maze

  const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  const finish = () => {
    won = true; finger = null; onReveal(level);
    timer = setTimeout(() => onWin(3), level.type === 'dots' ? 1400 : 900);
  };

  // ---- dot-to-dot ----
  const showDots = () => {
    const d = level.dots, done = d.slice(0, next);
    svg.innerHTML = `<g class="reveal">${picture(level)}</g><path class="joined" d="${done.length ? poly(done) + (won && level.closed ? 'Z' : '') : ''}"/><line class="band"/>`
      + d.map(([x, y], i) => `<g class="dot${i < next ? ' on' : ''}${i === next && !won ? ' next' : ''}"><circle cx="${x}" cy="${y}" r="4.6"/><text x="${x}" y="${y + 1.9}">${num(i + 1)}</text></g>`).join('');
    band = svg.querySelector('.band');
    if (won) svg.classList.add('won');
  };
  const reachDot = p => {
    const d = level.dots[next];
    if (Math.hypot(d[0] - p[0], d[1] - p[1]) > DOT_REACH) return;
    next++; onStep(next / level.dots.length);
    if (next === level.dots.length) { won = true; showDots(); finish(); } else showDots();
  };
  const stretch = p => {
    if (!band || !next || won) return;
    const [x, y] = level.dots[next - 1];
    band.setAttribute('x1', x); band.setAttribute('y1', y); band.setAttribute('x2', p[0]); band.setAttribute('y2', p[1]);
  };

  // ---- maze ----
  const inside = p => [level.path, ...(level.branches || [])].some(w => w.some((q, i) => i && segDist(p, w[i - 1], q) <= WALK));
  const walk = target => {
    for (let n = 0; n < 400; n++) {
      const dx = target[0] - pos[0], dy = target[1] - pos[1], d = Math.hypot(dx, dy);
      if (d < .4) break;
      const s = Math.min(STEP, d), tries = [[pos[0] + dx / d * s, pos[1] + dy / d * s], [pos[0] + Math.sign(dx) * Math.min(s, Math.abs(dx)), pos[1]], [pos[0], pos[1] + Math.sign(dy) * Math.min(s, Math.abs(dy))]];
      const ok = tries.find(t => (t[0] !== pos[0] || t[1] !== pos[1]) && inside(t));
      if (!ok) break; // a wall: wait for the finger to show another way
      pos = ok;
      const last = trail.at(-1);
      if (Math.hypot(last[0] - pos[0], last[1] - pos[1]) > 1.5) { trail.push(pos); if (trail.length % 6 === 0) onStep(Math.min(1, trail.length / 60)); }
      const g = level.path.at(-1);
      if (Math.hypot(g[0] - pos[0], g[1] - pos[1]) < GOAL) { pos = g; trail.push(g); won = true; break; }
    }
    hero.setAttribute('transform', `translate(${pos[0].toFixed(2)} ${pos[1].toFixed(2)})`);
    svg.querySelector('.trail').setAttribute('d', poly(trail.map(p => p.map(v => +v.toFixed(2)))));
    if (won) { svg.classList.add('won'); finish(); }
  };
  const showMaze = () => {
    pos = level.path[0]; trail = [pos];
    svg.innerHTML = hedge(level) + `<path class="trail" d=""/>` + icon(level.goal, level.path.at(-1), 'goal') + icon(level.hero, pos, 'hero');
    hero = svg.querySelector('.hero');
  };

  // ---- one finger at a time ----
  svg.addEventListener('pointerdown', e => {
    if (!level || won || finger !== null) return;
    finger = e.pointerId; svg.setPointerCapture?.(e.pointerId);
    const p = at(e);
    if (level.type === 'dots') { if (next === 0) reachDot(p); else { stretch(p); reachDot(p); } } else walk(p);
  });
  svg.addEventListener('pointermove', e => {
    if (e.pointerId !== finger || won) return;
    for (const c of e.getCoalescedEvents?.() || [e]) {
      const p = at(c);
      if (level.type === 'dots') { stretch(p); reachDot(p); if (won) break; } else walk(p);
      if (won) break;
    }
  });
  const up = e => { if (e.pointerId !== finger) return; finger = null; band?.removeAttribute('x2'); if (band) band.setAttribute('x2', band.getAttribute('x1') || 0); };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);

  return {
    start(l) {
      clearTimeout(timer); level = l; won = false; finger = null; next = 0;
      svg.classList.remove('won'); svg.dataset.kind = l.type; svg.setAttribute('aria-label', l.name[document.documentElement.lang] || l.name.ar);
      if (l.type === 'dots') showDots(); else showMaze();
    },
    stop() { clearTimeout(timer); level = null; finger = null; svg.innerHTML = ''; },
  };
}
