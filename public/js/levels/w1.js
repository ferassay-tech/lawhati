export default {
  id: 'w1', name: { ar: 'خطوط', en: 'Lines' }, color: '#2f7de1', tol: .08, gap: 2.4,
  levels: [
    { id: 'w1-horizontal', type: 'trace', name: { ar: 'خط', en: 'Line' }, say: { ar: 'ارسم خطًا', en: 'Draw a line' }, strokes: ['M82 50H18'] },
    { id: 'w1-vertical', type: 'trace', name: { ar: 'خط واقف', en: 'Standing line' }, say: { ar: 'ارسم خطًا واقفًا', en: 'Draw a line going down' }, strokes: ['M50 16V84'] },
    { id: 'w1-diagonal-left', type: 'trace', name: { ar: 'منحدر', en: 'Slide' }, say: { ar: 'انزل على المنحدر', en: 'Go down the slide' }, strokes: ['M80 20L20 80'] },
    { id: 'w1-waves', type: 'trace', name: { ar: 'أمواج', en: 'Waves' }, say: { ar: 'ارسم الأمواج', en: 'Draw the waves' }, strokes: ['M85 50Q73.3 76 61.7 50T38.3 50T15 50'] },
    { id: 'w1-zigzag', type: 'trace', name: { ar: 'جبال', en: 'Mountains' }, say: { ar: 'ارسم الجبال', en: 'Draw the mountains' }, strokes: ['M86 66L73 34L60 66L47 34L34 66L21 34'] },
    { id: 'w1-spiral', type: 'trace', name: { ar: 'حلزون', en: 'Spiral' }, say: { ar: 'لف مثل الحلزون', en: 'Go round and round' }, strokes: ['M50 18A32 32 0 0 0 50 82A25 25 0 0 0 50 32A18 18 0 0 0 50 68A11 11 0 0 0 50 46'] },
  ],
};
