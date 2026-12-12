import { circle, ellipse, star } from './shapes.js';

// The first flat side (or the base) goes right to left, like Arabic writing.
export default {
  id: 'w2', name: { ar: 'أشكال', en: 'Shapes' }, color: '#2fb36b', tol: [.075, .068], gap: [2.6, 3.2],
  levels: [
    { id: 'w2-circle', type: 'trace', name: { ar: 'دائرة', en: 'Circle' }, say: { ar: 'ارسم دائرة', en: 'Draw a circle' }, strokes: [circle(50, 50, 30)] },
    { id: 'w2-oval', type: 'trace', name: { ar: 'بيضاوي', en: 'Oval' }, say: { ar: 'ارسم شكلًا بيضاويًّا مثل البيضة', en: 'Draw an oval, like an egg' }, strokes: [ellipse(50, 50, 25, 34)] },
    { id: 'w2-square', type: 'trace', name: { ar: 'مربع', en: 'Square' }, say: { ar: 'ارسم مربعًا', en: 'Draw a square' }, strokes: ['M77 23H23V77H77Z'] },
    { id: 'w2-rectangle', type: 'trace', name: { ar: 'مستطيل', en: 'Rectangle' }, say: { ar: 'ارسم مستطيلًا', en: 'Draw a rectangle' }, strokes: ['M85 30H15V70H85Z'] },
    { id: 'w2-triangle', type: 'trace', name: { ar: 'مثلث', en: 'Triangle' }, say: { ar: 'ارسم مثلثًا', en: 'Draw a triangle' }, strokes: ['M50 20L84 78H16Z'] },
    { id: 'w2-cross', type: 'trace', name: { ar: 'علامة زائد', en: 'Plus' }, say: { ar: 'ارسم علامة زائد', en: 'Draw a plus sign' }, strokes: ['M50 18V82', 'M82 50H18'] },
    { id: 'w2-diamond', type: 'trace', name: { ar: 'معين', en: 'Diamond' }, say: { ar: 'ارسم مُعَيَّنًا', en: 'Draw a diamond' }, strokes: ['M50 15L24 50L50 85L76 50Z'] },
    { id: 'w2-semicircle', type: 'trace', name: { ar: 'نصف دائرة', en: 'Half circle' }, say: { ar: 'ارسم نصف دائرة', en: 'Draw half a circle' }, strokes: ['M84 67H16A34 34 0 0 1 84 67'] },
    { id: 'w2-heart', type: 'trace', name: { ar: 'قلب', en: 'Heart' }, say: { ar: 'ارسم قلبًا', en: 'Draw a heart' }, strokes: ['M50 34C43 16 16 16 17 42C18 60 38 72 50 85C62 72 82 60 83 42C84 16 57 16 50 34'] },
    { id: 'w2-star', type: 'trace', name: { ar: 'نجمة', en: 'Star' }, say: { ar: 'ارسم نجمة', en: 'Draw a star' }, strokes: [star(50, 54, 36, 15)] },
  ],
};
