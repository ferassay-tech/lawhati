// The 28 letters in their standalone form, in alphabet order. The body is drawn first, then the dots from right to left.
// Names are written out with vowel marks to help the voice. Lines sit on a baseline at y 66.
import { circle } from './shapes.js';

const letter = (id, ar, say, en, strokes) => ({ id, type: 'trace', name: { ar, en: ar }, say: { ar: say, en }, strokes });
const dot = (x, y) => ({ dot: [x, y] });
// shared bodies
const bowl = 'M82 46C84 62 76 68 50 68C26 68 16 62 18 46';
const hook = 'M30 38Q48 28 68 34L32 56C14 68 20 90 50 90C64 90 74 86 82 80'; // ج ح خ
const dal = 'M40 34L64 58Q66 66 56 66H30';
const ra = 'M60 42Q64 58 54 68Q42 80 22 82';
const teeth = 'M86 46V58Q86 66 78 66Q70 66 70 58V50V58Q70 66 62 66Q54 66 54 58V50V64C54 84 42 88 32 88C18 88 12 78 14 64';
const sad = 'M54 64Q58 44 76 44Q88 44 88 55Q88 66 76 66H54C54 84 42 88 32 88C18 88 12 78 14 64';
const tah = 'M36 66Q40 44 60 44Q78 44 78 55Q78 66 62 66H22';
const ain = 'M64 32Q56 24 46 28Q38 34 46 42Q52 46 64 46Q40 50 38 66Q38 86 58 86Q70 86 80 80';

export default {
  id: 'w4', name: { ar: 'حروف', en: 'Letters' }, color: '#8e4fd6', tol: .06, gap: 3.6, ordered: true,
  // the guide starts to fade halfway through the alphabet
  fade: [-.6, .6],
  levels: [
    letter('w4-alef', 'ا', 'أَلِف', 'Alif', ['M50 16V80']),
    letter('w4-ba', 'ب', 'بَاء', 'Baa', [bowl, dot(50, 82)]),
    letter('w4-ta', 'ت', 'تَاء', 'Taa', [bowl, dot(58, 40), dot(42, 40)]),
    letter('w4-tha', 'ث', 'ثَاء', 'Thaa', [bowl, dot(59, 44), dot(41, 44), dot(50, 31)]),
    letter('w4-jim', 'ج', 'جِيم', 'Jeem', [hook, dot(52, 70)]),
    letter('w4-haa', 'ح', 'حَاء', 'Haa', [hook]),
    letter('w4-khaa', 'خ', 'خَاء', 'Khaa', [hook, dot(48, 18)]),
    letter('w4-daal', 'د', 'دَال', 'Daal', [dal]),
    letter('w4-thaal', 'ذ', 'ذَال', 'Thaal', [dal, dot(40, 20)]),
    letter('w4-ra', 'ر', 'رَاء', 'Raa', [ra]),
    letter('w4-zay', 'ز', 'زَاي', 'Zay', [ra, dot(60, 28)]),
    letter('w4-sin', 'س', 'سِين', 'Seen', [teeth]),
    letter('w4-shin', 'ش', 'شِين', 'Sheen', [teeth, dot(80, 34), dot(64, 34), dot(72, 22)]),
    letter('w4-sad', 'ص', 'صَاد', 'Saad', [sad]),
    letter('w4-dad', 'ض', 'ضَاد', 'Daad', [sad, dot(72, 32)]),
    letter('w4-tah', 'ط', 'طَاء', 'Taa', [tah, 'M38 16V64']),
    letter('w4-zah', 'ظ', 'ظَاء', 'Thaa', [tah, 'M38 16V64', dot(60, 30)]),
    letter('w4-ain', 'ع', 'عَيْن', 'Ain', [ain]),
    letter('w4-ghain', 'غ', 'غَيْن', 'Ghain', [ain, dot(50, 14)]),
    letter('w4-faa', 'ف', 'فَاء', 'Faa', ['M74 54Q62 52 64 42Q66 34 74 34Q84 34 84 46Q84 64 70 66H26Q14 66 16 52', dot(74, 22)]),
    letter('w4-qaf', 'ق', 'قَاف', 'Qaaf', ['M64 52Q54 50 56 40Q58 32 66 32Q76 32 76 44Q76 58 72 66Q64 86 44 86Q22 86 20 64', dot(72, 20), dot(58, 20)]),
    letter('w4-kaf', 'ك', 'كَاف', 'Kaaf', ['M74 18V58Q74 66 66 66H26Q18 66 18 56', 'M56 38Q46 40 50 46Q54 50 46 54']),
    letter('w4-lam', 'ل', 'لَام', 'Laam', ['M62 14V62C62 84 28 84 28 62']),
    letter('w4-mim', 'م', 'مِيم', 'Meem', ['M58 48C46 48 44 58 46 64C48 68 64 68 68 60C70 52 66 48 58 48', 'M46 64Q34 64 34 76V92']),
    letter('w4-noon', 'ن', 'نُون', 'Noon', ['M82 46C84 70 70 80 50 80C28 80 16 70 18 46', dot(50, 38)]),
    letter('w4-ha', 'هـ', 'هَاء', 'Haa', [circle(50, 52, 20), 'M48 32C40 44 44 58 60 56']),
    letter('w4-waaw', 'و', 'وَاو', 'Waaw', ['M58 60Q44 60 42 50Q42 40 52 40Q62 40 62 52Q62 74 46 84Q36 88 26 88']),
    letter('w4-yaa', 'ي', 'يَاء', 'Yaa', ['M70 24Q56 24 56 34Q56 42 70 46Q86 52 80 66Q74 76 52 76Q28 76 22 62Q20 54 26 50', dot(58, 88), dot(44, 88)]),
  ],
};
