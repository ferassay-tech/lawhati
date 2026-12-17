import { loops } from './shapes.js';

export default {
  id: 'w1', name: { ar: 'خطوط', en: 'Lines' }, color: '#2f7de1', tol: [.085, .075], gap: [2.2, 2.8],
  levels: [
    { id: 'w1-horizontal', type: 'trace', name: { ar: 'خط', en: 'Line' }, say: { ar: 'ارسم خطًا', en: 'Draw a line' }, strokes: ['M82 50H18'] },
    { id: 'w1-vertical', type: 'trace', name: { ar: 'خط واقف', en: 'Standing line' }, say: { ar: 'ارسم خطًا واقفًا', en: 'Draw a line going down' }, strokes: ['M50 16V84'] },
    { id: 'w1-diagonal-left', type: 'trace', name: { ar: 'منحدر', en: 'Slide' }, say: { ar: 'انزل على المنحدر', en: 'Go down the slide' }, strokes: ['M80 20L20 80'] },
    { id: 'w1-diagonal-right', type: 'trace', name: { ar: 'منحدر', en: 'Slide' }, say: { ar: 'انزل من الجهة الثانية', en: 'Go down the other way' }, strokes: ['M20 20L80 80'] },
    { id: 'w1-rain', type: 'trace', name: { ar: 'مطر', en: 'Rain' }, say: { ar: 'ارسم المطر', en: 'Draw the rain' }, strokes: ['M82 22V42', 'M61 22V42', 'M39 22V42', 'M18 22V42', 'M72 60V80', 'M50 60V80', 'M28 60V80'] },
    { id: 'w1-waves', type: 'trace', name: { ar: 'أمواج', en: 'Waves' }, say: { ar: 'ارسم الأمواج', en: 'Draw the waves' }, strokes: ['M85 50Q73.3 76 61.7 50T38.3 50T15 50'] },
    { id: 'w1-zigzag', type: 'trace', name: { ar: 'جبال', en: 'Mountains' }, say: { ar: 'ارسم الجبال', en: 'Draw the mountains' }, strokes: ['M86 66L73 34L60 66L47 34L34 66L21 34'] },
    { id: 'w1-arches', type: 'trace', name: { ar: 'أقواس', en: 'Arches' }, say: { ar: 'اقفز مثل الأرنب', en: 'Hop like a bunny' }, strokes: ['M86 63A12 24 0 0 0 62 63A12 24 0 0 0 38 63A12 24 0 0 0 14 63'] },
    { id: 'w1-loops', type: 'trace', name: { ar: 'لفات', en: 'Loops' }, say: { ar: 'ارسم اللفات', en: 'Draw the loops' }, strokes: [loops(84, 16, 50, 18, 24, 2)] },
    { id: 'w1-spiral', type: 'trace', name: { ar: 'حلزون', en: 'Spiral' }, say: { ar: 'لف مثل الحلزون', en: 'Go round and round' }, strokes: ['M50 18A32 32 0 0 0 50 82A25 25 0 0 0 50 32A18 18 0 0 0 50 68A11 11 0 0 0 50 46'] },
  ],
};