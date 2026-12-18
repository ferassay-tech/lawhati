// Dot-to-dot pictures (numbered titles keep the surprise; the finished picture appears in colour and is named) and mazes, then the trophy to colour at the end.
//   dots: { type: 'dots', dots: [[x, y], …] in order, closed, regions, details }   the picture shown when done
//   maze: { type: 'maze', path: [[x, y], …] start to goal, branches: [[…]] dead ends, hero, goal }   icons from puzzle.js
//   Paths run on a 20-unit grid and are 14 wide, so a wall is always between two paths.
//   node tools/greedy.mjs checks that no maze can be solved by dragging straight at the goal.
import { circle, star } from './shapes.js';

const dots = (id, ar, al, en, pts, regions, details = []) => ({ id, type: 'dots', name: { ar: `نقاط ${'١٢٣٤٥'[id.slice(-1) - 1]}`, en: `Dots ${id.slice(-1)}` }, say: { ar: `صِل النقاط، ماذا ستكون؟`, en: 'Join the dots. What will it be?' }, sayDone: { ar: al, en }, dots: pts, closed: true, regions, details });
const maze = (id, n, hero, goal, words, path, branches) => ({ id, type: 'maze', name: { ar: `متاهة ${n}`, en: `Maze ${n}` }, say: words, hero, goal, path, branches });
const starPts = star(50, 52, 40, 17).slice(1, -1).split('L').map(p => p.split(' ').map(Number));

export default {
  id: 'w7', name: { ar: 'نقاط ومتاهات', en: 'Dots and mazes' }, color: '#6cc4f0',
  levels: [
    dots('dots-1', 'نقاط: طائرة ورقية', 'طائرة ورقية', 'A kite', [[50, 12], [24, 44], [50, 82], [76, 44]],
      [{ d: 'M50 12L76 44H50Z', c: 'red' }, { d: 'M50 12L24 44H50Z', c: 'yellow' }, { d: 'M76 44L50 82V44Z', c: 'blue' }, { d: 'M24 44L50 82V44Z', c: 'green' }], ['M50 82Q58 87 50 91Q42 95 50 99']),
    maze('w1-maze-1', '١', 'bee', 'flower', { ar: 'ساعد النحلة لتصل إلى الزهرة', en: 'Help the bee reach the flower' },
      [[90, 10], [90, 30], [50, 30], [50, 10], [10, 10], [10, 90]], [[[90, 30], [90, 90], [50, 90]], [[50, 30], [50, 70]]]),
    dots('dots-2', 'نقاط: بيت', 'بيت', 'A house', [[50, 16], [18, 46], [18, 84], [82, 84], [82, 46]],
      [{ d: 'M18 46H82V84H18Z', c: 'yellow' }, { d: 'M50 16L82 46H18Z', c: 'red' }, { d: 'M44 84V64H56V84Z', c: 'brown' }]),
    maze('w1-maze-2', '٢', 'rabbit', 'carrot', { ar: 'ساعد الأرنب ليصل إلى الجزرة', en: 'Help the rabbit reach the carrot' },
      [[90, 90], [90, 70], [30, 70], [30, 30], [70, 30], [70, 10], [10, 10]], [[[90, 70], [90, 30]], [[30, 30], [10, 30], [10, 50]], [[50, 70], [50, 90], [30, 90]]]),
    dots('dots-3', 'نقاط: سمكة', 'سمكة', 'A fish', [[14, 50], [32, 34], [56, 36], [68, 46], [86, 30], [86, 70], [68, 54], [40, 66]],
      [{ d: 'M68 46L86 30V70L68 54Z', c: 'yellow' }, { d: 'M14 50L32 34L56 36L68 46V54L40 66Z', c: 'orange' }], ['M28 46h.1', 'M44 40Q50 50 44 60']),
    maze('w1-maze-3', '٣', 'car', 'garage', { ar: 'أوصل السيارة إلى المرآب', en: 'Drive the car to the garage' },
      [[90, 90], [70, 90], [70, 70], [30, 70], [30, 90], [10, 90], [10, 10], [50, 10], [50, 30]], [[[70, 70], [70, 50], [90, 50], [90, 10]], [[10, 50], [30, 50], [30, 30]], [[50, 10], [70, 10], [70, 30]]]),
    dots('dots-4', 'نقاط: صاروخ', 'صاروخ', 'A rocket', [[50, 8], [62, 24], [62, 58], [74, 76], [56, 70], [44, 70], [26, 76], [38, 58], [38, 24]],
      [{ d: 'M44 70H56L50 92Z', c: 'orange' }, { d: 'M62 58L74 76L56 70Z', c: 'yellow' }, { d: 'M38 58L26 76L44 70Z', c: 'yellow' }, { d: 'M50 8L62 24V70H38V24Z', c: 'red' }, { d: circle(50, 34, 6), c: 'sky' }]),
    maze('w1-maze-4', '٤', 'duck', 'pond', { ar: 'ساعد البطة لتصل إلى البركة', en: 'Help the duck reach the pond' },
      [[90, 10], [10, 10], [10, 30], [70, 30], [70, 50], [30, 50], [30, 70], [90, 70], [90, 90], [50, 90]], [[[10, 30], [10, 90], [30, 90]], [[70, 50], [90, 50], [90, 30]]]),
    dots('dots-5', 'نقاط: نجمة', 'نجمة', 'A star', starPts, [{ d: star(50, 52, 40, 17), c: 'yellow' }], ['M44 50h.1M56 50h.1', 'M45 58Q50 62 55 58']),
    maze('w1-maze-5', '٥', 'cat', 'ball', { ar: 'ساعد القطة لتصل إلى الكرة', en: 'Help the cat reach the ball' },
      [[90, 50], [70, 50], [70, 10], [30, 10], [30, 30], [50, 30], [50, 70], [10, 70], [10, 90], [90, 90]], [[[70, 50], [70, 70], [90, 70]], [[30, 30], [10, 30], [10, 50]], [[90, 50], [90, 10]]]),
    { id: 'polish-3', type: 'colour', name: { ar: 'كأس الأبطال', en: 'Champion cup' }, say: { ar: 'أحسنت! لوّن كأس الأبطال', en: 'Well done! Colour the champion cup' },
      regions: [{ d: 'M45 58H55V72H45Z', c: 'yellow' }, { d: 'M30 72H70V86H30Z', c: 'brown' }, { d: 'M30 14H70V30C70 50 60 58 50 58C40 58 30 50 30 30Z', c: 'yellow' }, { d: star(50, 34, 11, 4.8), c: 'orange' }],
      details: ['M30 20H20Q16 22 18 30Q22 42 34 44', 'M70 20H80Q84 22 82 30Q78 42 66 44', 'M40 79H60'] },
  ],
};
