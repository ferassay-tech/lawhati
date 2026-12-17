// The numbers ١ to ١٠, each with that many things to count beside it. ١٠ is written ١ first, then ٠.
import { circle, ellipse, star } from './shapes.js';

const WORDS = [['واحد', 'one'], ['اثنان', 'two'], ['ثلاثة', 'three'], ['أربعة', 'four'], ['خمسة', 'five'], ['ستة', 'six'], ['سبعة', 'seven'], ['ثمانية', 'eight'], ['تسعة', 'nine'], ['عشرة', 'ten']];
const DIGITS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];
const STROKES = [
  ['M52 14V72'],
  ['M66 14Q64 30 52 30Q44 30 44 20V72'],
  ['M72 14Q70 28 62 28Q56 28 56 18Q54 28 48 28Q42 28 42 18V72'],
  ['M64 16Q38 14 40 30Q42 42 60 42Q36 42 36 58Q38 74 66 72'],
  ['M50 18Q30 40 34 58Q38 72 50 72Q62 72 66 58Q70 40 50 18'],
  ['M36 20Q48 28 62 18V72'],
  ['M30 16L50 72L70 16'],
  ['M30 72L50 16L70 72'],
  ['M60 30Q58 16 46 16Q34 18 36 30Q38 42 60 38V72'],
  ['M38 16V72', { dot: [64, 46] }],
];
// things to count: apples, stars, balloons, blocks
const THINGS = [(x, y) => ({ d: circle(x, y, 4.5), c: 'red' }), (x, y) => ({ d: star(x, y, 5.5, 2.4), c: 'yellow' }),
  (x, y) => ({ d: ellipse(x, y, 4, 5), c: 'pink' }), (x, y) => ({ d: `M${x - 4.5} ${y - 4.5}h9v9h-9Z`, c: 'green' })];
const things = n => Array.from({ length: n }, (_, i) => {
  const row = n > 5 ? Math.floor(i / 5) : 0, inRow = n > 5 ? (row ? n - 5 : 5) : n, k = n > 5 ? i % 5 : i;
  return THINGS[(n - 1) % 4](50 + (k - (inRow - 1) / 2) * 13, n > 5 ? 83 + row * 11 : 88);
});

export default {
  id: 'w5', name: { ar: 'أرقام', en: 'Numbers' }, color: '#2fb36b', tol: .065, gap: 3.2, ordered: true,
  levels: WORDS.map(([ar, en], i) => ({
    id: `w1-num-${i + 1}`, type: 'trace', name: { ar: DIGITS[i], en: DIGITS[i] },
    say: { ar: `ارسم الرقم ${ar}`, en: `Draw the number ${en}` }, strokes: STROKES[i], deco: things(i + 1),
  })),
};
