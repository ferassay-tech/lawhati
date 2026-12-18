// Checks that no maze can be solved by dragging straight from the character to the goal (same rules as puzzle.js).
import { LEVELS } from '../public/js/levels/index.js';
const seg = ([x, y], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - k * dx, y - ay - k * dy); };
for (const l of LEVELS.filter(l => l.type === 'maze')) {
  const inside = p => [l.path, ...l.branches].some(w => w.some((q, i) => i && seg(p, w[i - 1], q) <= 6.2));
  let pos = l.path[0]; const g = l.path.at(-1);
  for (let n = 0; n < 4000; n++) {
    const dx = g[0] - pos[0], dy = g[1] - pos[1], d = Math.hypot(dx, dy); if (d < 5) break;
    const s = Math.min(.8, d), tries = [[pos[0] + dx / d * s, pos[1] + dy / d * s], [pos[0] + Math.sign(dx) * Math.min(s, Math.abs(dx)), pos[1]], [pos[0], pos[1] + Math.sign(dy) * Math.min(s, Math.abs(dy))]];
    const ok = tries.find(t => (t[0] !== pos[0] || t[1] !== pos[1]) && inside(t)); if (!ok) break; pos = ok;
  }
  console.log(l.id, Math.hypot(g[0] - pos[0], g[1] - pos[1]) < 5 ? 'SOLVED by a straight drag' : 'needs the right way', pos.map(v => v.toFixed(1)).join(','));
}
