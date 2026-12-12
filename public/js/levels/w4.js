// Bodies first, then dots from right to left. Names are written out with vowel marks to help the voice.
export default {
  id: 'w4', name: { ar: 'حروف', en: 'Letters' }, color: '#8e4fd6', tol: .06, gap: 3.6, ordered: true,
  levels: [
    { id: 'w4-alef', type: 'trace', name: { ar: 'ا', en: 'ا' }, say: { ar: 'أَلِف', en: 'Alif' }, strokes: ['M50 16V84'] },
    { id: 'w4-ba', type: 'trace', name: { ar: 'ب', en: 'ب' }, say: { ar: 'بَاء', en: 'Baa' }, strokes: ['M80 40C80 60 72 66 50 66C28 66 20 60 20 40', { dot: [50, 82] }] },
    { id: 'w4-ta', type: 'trace', name: { ar: 'ت', en: 'ت' }, say: { ar: 'تَاء', en: 'Taa' }, strokes: ['M80 46C80 66 72 72 50 72C28 72 20 66 20 46', { dot: [59, 32] }, { dot: [41, 32] }] },
    { id: 'w4-lam', type: 'trace', name: { ar: 'ل', en: 'ل' }, say: { ar: 'لَام', en: 'Laam' }, strokes: ['M62 14V62C62 84 28 84 28 62'] },
  ],
};
