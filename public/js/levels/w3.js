import { circle, ellipse, rays, star } from './shapes.js';

export default {
  id: 'w3', name: { ar: 'رسومات', en: 'Pictures' }, color: '#ff8a1f', tol: .065, gap: 3.2,
  levels: [
    { id: 'w3-sun-trace', type: 'trace', name: { ar: 'شمس', en: 'Sun' }, say: { ar: 'ارسم الشمس', en: 'Draw the sun' }, strokes: [circle(50, 50, 17), ...rays(50, 50, 24, 38, 8)] },
    { id: 'w3-apple-trace', type: 'trace', name: { ar: 'تفاحة', en: 'Apple' }, say: { ar: 'ارسم التفاحة', en: 'Draw the apple' }, strokes: ['M50 36C42 28 22 30 22 52C22 72 38 86 50 81C62 86 78 72 78 52C78 30 58 28 50 36', 'M50 34Q51 24 57 16'] },
    { id: 'w3-balloon-trace', type: 'trace', name: { ar: 'بالون', en: 'Balloon' }, say: { ar: 'ارسم البالون', en: 'Draw the balloon' }, strokes: [ellipse(50, 37, 21, 25), 'M50 62Q44 69 50 75T50 88'] },
    { id: 'w3-house-trace', type: 'trace', name: { ar: 'بيت', en: 'House' }, say: { ar: 'ارسم البيت', en: 'Draw the house' }, strokes: ['M73 52V84H27V52', 'M82 55L50 20L18 55'] },
    { id: 'w3-fish-trace', type: 'trace', name: { ar: 'سمكة', en: 'Fish' }, say: { ar: 'ارسم السمكة', en: 'Draw the fish' }, strokes: [ellipse(44, 50, 26, 16), 'M70 50L87 34V66Z'] },
    { id: 'w3-cat-trace', type: 'trace', name: { ar: 'قطة', en: 'Cat' }, say: { ar: 'ارسم القطة', en: 'Draw the cat' }, strokes: [circle(50, 58, 25), 'M69 44L70 20L55 35', 'M45 35L30 20L31 44'] },
    { id: 'w3-star', type: 'trace', name: { ar: 'نجمة', en: 'Star' }, say: { ar: 'ارسم نجمة', en: 'Draw a star' }, strokes: [star(50, 54, 36, 15)] },
    { id: 'w3-moon-trace', type: 'trace', name: { ar: 'قمر', en: 'Moon' }, say: { ar: 'ارسم القمر', en: 'Draw the moon' }, strokes: ['M50 10A40 40 0 1 1 50 90A40 40 0 1 1 50 10'] },
    { id: 'w3-tree-trace', type: 'trace', name: { ar: 'شجرة', en: 'Tree' }, say: { ar: 'ارسم شجرة', en: 'Draw a tree' }, strokes: ['M30 70L50 30L70 70L50 70Z', 'M50 30L50 10L50 30Z'] },
    { id: 'w3-flower-trace', type: 'trace', name: { ar: 'زهرة', en: 'Flower' }, say: { ar: 'ارسم زهرة', en: 'Draw a flower' }, strokes: ['M50 10L50 5L70 15L70 30L50 45L30 30L50 10'] },
    { id: 'w3-ball-trace', type: 'trace', name: { ar: 'كرة', en: 'Ball' }, say: { ar: 'ارسم كرة', en: 'Draw a ball' }, strokes: [circle(50, 50, 30)] },
    { id: 'w3-kite-trace', type: 'trace', name: { ar: 'طائرة ورقية', en: 'Kite' }, say: { ar: 'ارسم طائرة ورقية', en: 'Draw a kite' }, strokes: ['M30 50L70 50L50 10L70 90L30 90Z'] },
    { id: 'w3-sail-trace', type: 'trace', name: { ar: 'شراع', en: 'Sailboat' }, say: { ar: 'ارسم شراع', en: 'Draw a sailboat' }, strokes: ['M80 50L20 50L50 10L80 90L20 90Z'] },
    { id: 'w3-cloud-trace', type: 'trace', name: { ar: 'سحابة', en: 'Cloud' }, say: { ar: 'ارسم سحابة', en: 'Draw a cloud' }, strokes: ['M30 50Q50 20 70 50Q50 80 30 50'] },
    { id: 'w3-raincoat-trace', type: 'trace', name: { ar: 'كم مطري', en: 'Raincoat' }, say: { ar: 'ارسم كم مطري', en: 'Draw a raincoat' }, strokes: ['M30 70L70 70L70 30L30 30Z', 'M50 70L50 90'] },
    { id: 'w3-shoe-trace', type: 'trace', name: { ar: 'حذاء', en: 'Shoe' }, say: { ar: 'ارسم حذاء', en: 'Draw a shoe' }, strokes: ['M70 30L30 30L30 70L70 70Z', 'M50 30L50 10'] },
    { id: 'w3-hat-trace', type: 'trace', name: { ar: 'قبعة', en: 'Hat' }, say: { ar: 'ارسم قبعة', en: 'Draw a hat' }, strokes: ['M50 10L50 90'] },
    { id: 'w3-glasses-trace', type: 'trace', name: { ar: 'نظارة', en: 'Glasses' }, say: { ar: 'ارسم نظارة', en: 'Draw glasses' }, strokes: ['M40 50L60 50', 'M50 35L50 65', 'M45 45L55 45'] },
    { id: 'w3-key-trace', type: 'trace', name: { ar: 'مفتاح', en: 'Key' }, say: { ar: 'ارسم مفتاح', en: 'Draw a key' }, strokes: ['M50 30L50 10L30 30L70 30Z', 'M50 10L50 30'] },
    { id: 'w3-lamp-trace', type: 'trace', name: { ar: 'ampa', en: 'Lamp' }, say: { ar: 'ارسمampa', en: 'Draw a lamp' }, strokes: ['M30 50L70 50L50 10L70 30L30 30Z', 'M50 50L50 10'] },
    { id: 'w3-book-trace', type: 'trace', name: { ar: 'كتاب', en: 'Book' }, say: { ar: 'ارسم كتاب', en: 'Draw a book' }, strokes: ['M30 50L70 50L70 70L30 70Z', 'M50 50L50 70'] },
    { id: 'w3-phone-trace', type: 'trace', name: { ar: 'هاتف', en: 'Phone' }, say: { ar: 'ارسم هاتف', en: 'Draw a phone' }, strokes: ['M20 30L80 30L80 70L20 70Z', 'M50 30L50 10'] },
  ],
};