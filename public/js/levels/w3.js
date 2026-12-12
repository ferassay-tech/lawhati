import { circle, ellipse, rays } from './shapes.js';

export default {
  id: 'w3', name: { ar: 'رسومات', en: 'Pictures' }, color: '#ff8a1f', tol: .065, gap: 3.2,
  levels: [
    { id: 'w3-sun-trace', type: 'trace', name: { ar: 'شمس', en: 'Sun' }, say: { ar: 'ارسم الشمس', en: 'Draw the sun' }, strokes: [circle(50, 50, 17), ...rays(50, 50, 24, 38, 8)] },
    { id: 'w3-apple-trace', type: 'trace', name: { ar: 'تفاحة', en: 'Apple' }, say: { ar: 'ارسم التفاحة', en: 'Draw the apple' }, strokes: ['M50 36C42 28 22 30 22 52C22 72 38 86 50 81C62 86 78 72 78 52C78 30 58 28 50 36', 'M50 34Q51 24 57 16'] },
    { id: 'w3-balloon-trace', type: 'trace', name: { ar: 'بالون', en: 'Balloon' }, say: { ar: 'ارسم البالون', en: 'Draw the balloon' }, strokes: [ellipse(50, 37, 21, 25), 'M50 62Q44 69 50 75T50 88'] },
    { id: 'w3-house-trace', type: 'trace', name: { ar: 'بيت', en: 'House' }, say: { ar: 'ارسم البيت', en: 'Draw the house' }, strokes: ['M73 52V84H27V52', 'M82 55L50 20L18 55'] },
    { id: 'w3-fish-trace', type: 'trace', name: { ar: 'سمكة', en: 'Fish' }, say: { ar: 'ارسم السمكة', en: 'Draw the fish' }, strokes: [ellipse(44, 50, 26, 16), 'M70 50L87 34V66Z'] },
    { id: 'w3-cat-trace', type: 'trace', name: { ar: 'قطة', en: 'Cat' }, say: { ar: 'ارسم القطة', en: 'Draw the cat' }, strokes: [circle(50, 58, 25), 'M69 44L70 20L55 35', 'M45 35L30 20L31 44'] },
  ],
};
