import { circle, star } from './shapes.js';

export default {
  id: 'w2', name: { ar: 'أشكال', en: 'Shapes' }, color: '#2fb36b', tol: .07, gap: 2.8,
  levels: [
    { id: 'w2-circle', type: 'trace', name: { ar: 'دائرة', en: 'Circle' }, say: { ar: 'ارسم دائرة', en: 'Draw a circle' }, strokes: [circle(50, 50, 30)] },
    { id: 'w2-star', type: 'trace', name: { ar: 'نجمة', en: 'Star' }, say: { ar: 'ارسم نجمة', en: 'Draw a star' }, strokes: [star(50, 54, 36, 15)] },
  ],
};
