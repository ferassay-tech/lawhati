// All the content. A world is { id, name, color, tol, gap, levels }; every level inherits the world's settings
// and may override them. A setting written [from, to] changes step by step from the first level to the last:
//   tol      how far from the guide still counts (part of the board's width)
//   gap      distance between the visible guide dots (board units)
//   fade     0 = clear guide, 1 = invisible
//   ordered  strokes must be drawn in order (letters and numbers)
// A level: { id, type: 'trace', name: {ar,en}, say: {ar,en}, strokes: ['M…' | { dot: [x, y] }] }
//   or a colouring page: { id, type: 'colour', name, say, regions: [{ d: 'M…Z', c: crayon }], details: ['M…'] }
//   regions are closed paths drawn in order (later ones on top), c is a name from CRAYONS in colour.js;
//   details are lines that are never coloured. Keep every region at least about 10 units across.
//   or a puzzle: type 'dots' or 'maze', format in w7.js.
// Any level may add deco: [{ d, c }], small coloured pictures behind the drawing (things to count).
// Never change or reuse an id: saved progress points to it.
import w1 from './w1.js';
import w2 from './w2.js';
import w3 from './w3.js';
import w4 from './w4.js';
import w5 from './w5.js';
import w6 from './w6.js';
import w7 from './w7.js';

const step = (v, part) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * part : v;

export const WORLDS = [w1, w2, w3, w4, w5, w6, w7].map(({ levels, ...world }) => ({
  ...world,
  levels: levels.map((l, i) => {
    const part = i / (levels.length - 1);
    return { ...world, tol: step(world.tol, part), gap: step(world.gap, part), fade: Math.max(0, step(world.fade || 0, part)), ...l, world: world.id };
  }),
}));
export const LEVELS = WORLDS.flatMap(w => w.levels);
