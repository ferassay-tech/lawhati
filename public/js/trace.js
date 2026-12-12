// The tracing board: dotted guide, start dot, arrows, idle hint, and the child's lines.
// Positions are parts of the board (0..1), so rotating the phone keeps the drawing.
const DONE = .85;        // part of a stroke that must be covered
const MIN_REACH = 24;    // px: tolerance never gets smaller than this, whatever the screen
const STEP = 1.8;        // board units: most distance between the hidden checkpoints
const HINT_AFTER = 2500; // ms

const sample = (s, gap) => {
  if (s.dot) return { isDot: true, pts: [{ x: s.dot[0] / 100, y: s.dot[1] / 100 }] };
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', s);
  const len = path.getTotalLength(), every = Math.ceil(gap / STEP); // a guide dot on every n-th checkpoint
  const n = Math.max(2, Math.round(len / gap)) * every;
  return { len, every, pts: Array.from({ length: n + 1 }, (_, i) => { const p = path.getPointAtLength(len * i / n); return { x: p.x / 100, y: p.y / 100 }; }) };
};

export function createTrace(board, { onHit, onStroke, onWin }) {
  const cv = board.querySelector('canvas'), ctx = cv.getContext('2d');
  const startDot = board.querySelector('.start'), hint = board.querySelector('.hint');
  let level = null, strokes = [], lines = [], active = null, size = 300, dpr = 1;
  let cur = null;                // the one finger that is drawing: { id, line }
  let ink = 0, stray = 0;        // how much was drawn, and how much of it away from the guide
  let won = false, color = '#2f7de1', frame = 0, hintTimer = 0, walk = null;

  const reach = () => Math.max(level.tol, MIN_REACH / size);
  const part = s => s.pts.filter(q => q.hit).length / s.pts.length;
  const nearest = (s, x, y) => Math.min(...s.pts.map(q => Math.hypot(q.x - x, q.y - y)));
  const next = () => strokes.find(s => !s.done);

  // ---- drawing (only when something changed) ----
  const redraw = () => { frame ||= requestAnimationFrame(() => { frame = 0; draw(); }); };
  const disc = (q, r, fill) => { ctx.beginPath(); ctx.arc(q.x * size, q.y * size, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); };
  const lineWidth = () => Math.max(14, size * .045);

  function draw() {
    if (!level) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const w = lineWidth(), todo = won ? null : active || next();
    const guide = hit => {
      for (const s of strokes) {
        if (s.isDot) { if (!!s.pts[0].hit === hit) disc(s.pts[0], w * .8, hit ? '#ffd23f' : '#b9c8d8'); continue; }
        for (let i = 0; i < s.pts.length; i += s.every) {
          const q = s.pts[i];
          if (!!q.hit === hit) disc(q, hit ? w * .2 : w * .18, hit ? '#ffd23f' : '#9fb3c8');
        }
      }
    };
    ctx.globalAlpha = 1 - level.fade;
    guide(false);
    if (todo && !todo.isDot) arrows(todo, w);
    ctx.globalAlpha = 1;
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const l of lines) {
      ctx.strokeStyle = l.color; ctx.lineWidth = w; ctx.beginPath();
      l.pts.forEach(([x, y], i) => i ? ctx.lineTo(x * size, y * size) : ctx.moveTo(x * size, y * size));
      if (l.pts.length === 1) ctx.lineTo(l.pts[0][0] * size + .1, l.pts[0][1] * size);
      ctx.stroke();
    }
    guide(true);
  }

  function arrows(s, w) {
    const n = Math.max(1, Math.round(s.len / 30)), a = w * .42, last = s.pts.length - 1;
    const heading = (i, j) => Math.atan2(s.pts[j].y - s.pts[i].y, s.pts[j].x - s.pts[i].x);
    const corner = k => k < 2 || k > last - 2 || Math.cos(heading(k - 2, k) - heading(k, k + 2)) < .8;
    ctx.lineWidth = w * .22; ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      let k = Math.round((i + .5) / n * last);
      while (k < last - 2 && corner(k)) k++; // an arrow on a corner would point nowhere
      const q = s.pts[k];
      if (q.hit) continue;
      disc(q, w * .62, '#fffdf6');
      ctx.strokeStyle = '#4b6f95';
      ctx.save();
      ctx.translate(q.x * size, q.y * size); ctx.rotate(heading(Math.max(0, k - 1), Math.min(last, k + 1)));
      ctx.beginPath(); ctx.moveTo(-a * .6, -a); ctx.lineTo(a * .6, 0); ctx.lineTo(-a * .6, a); ctx.stroke();
      ctx.restore();
    }
  }

  // ---- start dot and idle hint (moved by the browser, so the canvas can rest) ----
  const place = q => ({ left: q.x * 100 + '%', top: q.y * 100 + '%' });
  function guideFinger() {
    clearTimeout(hintTimer); walk?.cancel(); hint.hidden = true;
    const s = won ? null : next();
    startDot.hidden = !s;
    if (!s) return;
    const from = Math.max(0, s.pts.findIndex(q => !q.hit));
    Object.assign(startDot.style, place(s.pts[from]));
    if (cur || s.isDot) return;
    hintTimer = setTimeout(() => {
      const path = s.pts.slice(from);
      hint.hidden = false;
      walk = hint.animate(path.map(place), { duration: Math.max(700, path.length * 28) });
      walk.onfinish = guideFinger;
    }, HINT_AFTER);
  }

  // ---- input ----
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };

  // Letters: always the next stroke. Pictures: any unfinished stroke the finger is on.
  // After finishing a stroke without lifting, the next one begins only at its start, so strokes don't leak into each other.
  const pick = (x, y) => {
    const can = s => !cur.finished || Math.hypot(s.pts[0].x - x, s.pts[0].y - y) < reach();
    if (level.ordered) return can(next()) ? next() : null;
    return strokes.filter(s => !s.done && can(s)).map(s => [nearest(s, x, y), s]).filter(([d]) => d < reach()).sort((a, b) => a[0] - b[0])[0]?.[1];
  };

  function mark(x, y) {
    if (won) return;
    const R = reach();
    ink++;
    if (strokes.every(s => nearest(s, x, y) > R)) stray++;
    if (active && !level.ordered && nearest(active, x, y) > R) active = null; // moved on to another stroke
    active ||= pick(x, y);
    if (!active) return;
    let n = 0;
    for (const q of active.pts) if (!q.hit && Math.hypot(q.x - x, q.y - y) < R) { q.hit = true; n++; }
    if (!n) return;
    const all = strokes.flatMap(s => s.pts);
    onHit(all.filter(q => q.hit).length / all.length);
    if (part(active) < DONE) return;
    active.done = true; active.pts.forEach(q => { q.hit = true; });
    active = null; cur.finished = true;
    if (next()) return onStroke();
    won = true;
    const off = stray / ink;
    onWin(off < .12 ? 3 : off < .35 ? 2 : 1);
  }

  cv.addEventListener('pointerdown', e => {
    if (!level) return;
    if (cur) {
      if (cur.line.pts.length > 1) return; // a second finger never disturbs the line
      lines.pop();                         // a resting palm gives way to the drawing finger
    }
    try { cv.setPointerCapture(e.pointerId); } catch { /* finger already gone */ }
    const p = at(e);
    cur = { id: e.pointerId, line: { color, pts: [p] } };
    lines.push(cur.line);
    active = null;
    mark(...p); guideFinger(); redraw();
  });
  cv.addEventListener('pointermove', e => {
    if (cur?.id !== e.pointerId) return;
    const moves = e.getCoalescedEvents?.() || [], before = next();
    for (const ev of moves.length ? moves : [e]) {
      const p = at(ev), pts = cur.line.pts, l = pts[pts.length - 1], d = Math.hypot(p[0] - l[0], p[1] - l[1]);
      if (d < .004) continue;
      const k = Math.ceil(d / .01);
      for (let i = 1; i <= k; i++) mark(l[0] + (p[0] - l[0]) * i / k, l[1] + (p[1] - l[1]) * i / k);
      pts.push(p);
    }
    if (next() !== before) guideFinger();
    redraw();
  });
  const up = e => { if (cur?.id === e.pointerId) { cur = active = null; guideFinger(); redraw(); } };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  new ResizeObserver(() => {
    size = cv.clientWidth || size; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * dpr);
    board.style.setProperty('--w', lineWidth() + 'px');
    draw();
  }).observe(cv);

  const start = l => {
    level = l; strokes = l.strokes.map(s => sample(s, l.gap)); lines = []; cur = active = null; ink = stray = 0; won = false;
    guideFinger(); redraw();
  };
  return {
    start,
    clear: () => start(level),
    stop() { level = cur = null; clearTimeout(hintTimer); walk?.cancel(); },
    setColor(c) { color = c; },
  };
}
