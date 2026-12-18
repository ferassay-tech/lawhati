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
  boardOf: { ar: 'لوحة {name}', en: "{name}'s board" },
  stickers: { ar: 'ألبوم الملصقات', en: 'Sticker book' },
  close: { ar: 'إغلاق', en: 'Close' },
  who: { ar: 'من يلعب؟', en: 'Who is playing?' },
  parents: { ar: 'ركن الوالدين (اضغط مطولًا)', en: 'Parents (press and hold)' },
  parentTitle: { ar: 'ركن الوالدين', en: 'For parents' },
  children: { ar: 'الأطفال', en: 'Children' },
  name: { ar: 'الاسم', en: 'Name' },
  addChild: { ar: '+ طفل جديد', en: '+ Add a child' },
  remove: { ar: 'حذف', en: 'Remove' },
  sure: { ar: 'اضغط مرة ثانية للتأكيد', en: 'Tap again to confirm' },
  language: { ar: 'اللغة', en: 'Language' },
  volumes: { ar: 'مستوى الصوت', en: 'Volume' },
  voice: { ar: 'الكلام', en: 'Voice' },
  music: { ar: 'الموسيقى', en: 'Music' },
  effects: { ar: 'المؤثرات', en: 'Sound effects' },
  progress: { ar: 'التقدّم', en: 'Progress' },
  reset: { ar: 'مسح تقدّم هذا الطفل', en: "Clear this child's progress" },
  unlock: { ar: 'فتح كل المراحل', en: 'Unlock every level' },
  relock: { ar: 'إعادة القفل حسب التقدّم', en: 'Lock levels again' },
  silent: { ar: 'في آيفون: إذا لم يُسمع شيء، تأكّد أن زر الصامت على جانب الجهاز غير مفعّل.', en: 'On iPhone: if there is no sound, check the silent switch on the side.' },
  worldDone: { ar: 'أنهيت {world}!', en: 'You finished {world}!' },
};
export const PRAISE = {
  ar: ['أحسنت!', 'يا بطل!', 'رائع!', 'ممتاز!', 'ما شاء الله!', 'شاطر!', 'عمل جميل!'],
  en: ['Well done!', 'Superstar!', 'Great!', 'Excellent!', 'Amazing!', 'Good job!', 'Beautiful!'],
};
export const tr = o => o[state.lang];
export const t = (key, vars = {}) => tr(TEXT[key]).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
