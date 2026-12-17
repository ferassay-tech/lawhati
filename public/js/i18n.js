import { state } from './store.js';

const TEXT = {
  title: { ar: 'لوحتي', en: 'My Board' },
  map: { ar: 'الخريطة', en: 'Map' },
  clear: { ar: 'امسح', en: 'Clear' },
  again: { ar: 'اسمع مرة ثانية', en: 'Hear it again' },
  sound: { ar: 'الصوت', en: 'Sound' },
  color: { ar: 'لون', en: 'Colour' },
  undo: { ar: 'تراجع', en: 'Undo' },
  locked: { ar: 'مقفل', en: 'Locked' },
};
export const PRAISE = {
  ar: ['أحسنت!', 'يا بطل!', 'رائع!', 'ممتاز!', 'ما شاء الله!', 'شاطر!', 'عمل جميل!'],
  en: ['Well done!', 'Superstar!', 'Great!', 'Excellent!', 'Amazing!', 'Good job!', 'Beautiful!'],
};
export const tr = o => o[state.lang];
export const t = key => tr(TEXT[key]);
