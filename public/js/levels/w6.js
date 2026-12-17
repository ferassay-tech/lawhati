// Big colouring scenes: more regions, a sky and a ground, things to find and colour.
import { circle, ellipse, star } from './shapes.js';

const scene = (id, ar, al, en, regions, details = []) =>
  ({ id, type: 'colour', name: { ar, en }, say: { ar: `لوّن ${al}`, en: `Colour the ${en.toLowerCase()}` }, regions: regions.map(([d, c]) => ({ d, c })), details });
const SKY = 'M2 2H98V62H2Z', GROUND = 'M2 62H98V98H2Z';
const box = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

export default {
  id: 'w6', name: { ar: 'مشاهد', en: 'Scenes' }, color: '#e8402f',
  levels: [
    scene('scene-farm', 'مزرعة', 'المزرعة', 'Farm', [
      [SKY, 'sky'], [GROUND, 'green'], [circle(18, 16, 9), 'yellow'],
      [box(52, 46, 34, 36), 'red'], ['M48 48L69 30L90 48Z', 'brown'], [box(62, 62, 14, 20), 'yellow'],
      [ellipse(26, 76, 14, 9), 'pink'], [circle(42, 68, 7), 'pink'],
    ], ['M62 62L76 82M76 62L62 82', 'M44 66h.1', 'M45 70h2', 'M18 84V90M32 84V90', 'M12 72q-4-2-2-5']),
    scene('scene-city', 'شارع المدينة', 'شارع المدينة', 'City street', [
      [SKY, 'sky'], [circle(82, 14, 8), 'yellow'],
      [box(6, 30, 24, 48), 'blue'], [box(34, 16, 24, 62), 'orange'], [box(62, 38, 28, 40), 'purple'],
      [box(2, 78, 96, 20), 'black'], ['M58 94H90V88Q90 84 86 84H80L76 78H66L62 84Q58 84 58 88Z', 'red'],
    ], ['M11 36h6v6h-6zM20 36h6v6h-6zM11 48h6v6h-6zM20 48h6v6h-6zM11 60h6v6h-6zM20 60h6v6h-6z', 'M39 22h6v6h-6zM48 22h6v6h-6zM39 34h6v6h-6zM48 34h6v6h-6zM39 46h6v6h-6zM48 46h6v6h-6zM42 64h8v14h-8z',
      'M67 44h7v7h-7zM78 44h7v7h-7zM67 56h7v7h-7zM78 56h7v7h-7z', 'M66 94a3 3 0 1 0 .1 0M84 94a3 3 0 1 0 .1 0']),
    scene('scene-ocean', 'البحر', 'البحر', 'Sea', [
      [SKY, 'sky'], [circle(16, 14, 8), 'yellow'], ['M2 40Q14 34 26 40T50 40T74 40T98 40V98H2Z', 'blue'],
      ['M72 12V37H90Z', 'red'], ['M58 40H90L84 48H64Z', 'brown'],
      [ellipse(30, 70, 11, 7), 'orange'], ['M41 70L50 63V77Z', 'orange'], [ellipse(70, 84, 10, 6), 'yellow'], ['M60 84L52 78V90Z', 'yellow'],
      ['M12 98C8 88 16 84 12 76C20 82 22 90 20 98Z', 'green'],
    ], ['M72 37V12', 'M24 68h.1', 'M76 82h.1']),
    scene('scene-mountain', 'الجبال', 'الجبال', 'Mountains', [
      ['M2 2H98V72H2Z', 'sky'], [circle(18, 16, 8), 'yellow'], ['M2 70L30 26L58 70Z', 'purple'], ['M40 70L68 18L98 70Z', 'blue'],
      ['M68 18L77 32L72 30L68 34L64 30L59 32Z', 'sky'], ['M2 70H98V98H2Z', 'green'], ['M62 98C56 88 72 82 64 70H72C80 82 66 88 74 98Z', 'sky'],
    ], ['M16 84l4-6 4 6M30 90l4-6 4 6']),
    scene('scene-rainbow', 'قوس قزح', 'قوس قزح', 'Rainbow', [
      ['M2 2H98V80H2Z', 'sky'], ...[[44, 'red'], [37, 'orange'], [30, 'yellow'], [23, 'green'], [16, 'blue']].map(([R, c]) => [`M${50 - R} 78A${R} ${R} 0 0 1 ${50 + R} 78H${43 + R}A${R - 7} ${R - 7} 0 0 0 ${57 - R} 78Z`, c]),
      ['M2 78H98V98H2Z', 'green'], ['M2 86C0 76 10 72 16 76C20 68 32 70 30 78C36 80 34 88 28 88H4Z', 'pink'], ['M98 86C100 76 90 72 84 76C80 68 68 70 70 78C64 80 66 88 72 88H96Z', 'pink'],
    ]),
    scene('scene-night', 'ليلة الفوانيس', 'ليلة الفوانيس', 'Lantern night', [
      ['M2 2H98V98H2Z', 'blue'], ['M20.8 10.1A12 12 0 1 0 33.5 25.3A10 10 0 1 1 20.8 10.1Z', 'yellow'],
      [star(82, 16, 7, 3), 'yellow'], [star(16, 50, 6, 2.6), 'yellow'], [star(84, 46, 6, 2.6), 'yellow'],
      ['M42 24L50 16L58 24Z', 'brown'], ['M40 24H60L64 54H36Z', 'orange'], ['M44 30H56L58 48H42Z', 'yellow'], ['M38 54H62L56 62H44Z', 'brown'],
      ['M2 98V78H18V70H30V78H44V74H58V82H72V72H86V80H98V98Z', 'purple'],
    ], ['M50 2V16', 'M50 30V48M43 39H57']),
    scene('scene-sunny', 'الشاطئ', 'الشاطئ', 'Beach', [
      ['M2 2H98V50H2Z', 'sky'], [circle(80, 18, 10), 'orange'], [box(2, 50, 96, 16), 'blue'], ['M2 66Q50 58 98 66V98H2Z', 'yellow'],
      ['M14 58Q30 30 46 58Z', 'red'], [circle(64, 84, 7), 'pink'], ['M74 74H88L86 90H76Z', 'green'], [star(40, 86, 8, 3.5), 'orange'],
    ], ['M30 44V86', 'M64 77V91M57 84H71', 'M74 74Q81 66 88 74']),
    scene('scene-rain', 'يوم ممطر', 'اليوم الممطر', 'Rainy day', [
      [SKY, 'sky'], [GROUND, 'green'], ['M50 26C40 26 40 14 50 14C52 6 66 6 68 14C78 12 82 24 74 26Z', 'blue'], ['M8 22C0 22 0 12 8 12C10 4 22 4 24 12C32 10 36 22 28 22Z', 'blue'],
      [ellipse(72, 86, 18, 6), 'blue'], ['M16 52Q32 26 48 52Z', 'red'], [circle(32, 58, 6), 'pink'], ['M24 66H40L44 88H20Z', 'yellow'],
    ], ['M32 52V64', 'M56 32l-2 6M66 34l-2 6M76 32l-2 6M60 44l-2 6M72 46l-2 6M84 40l-2 6M12 28l-2 6M22 28l-2 6', 'M30 57h.1M34 57h.1']),
    scene('scene-apple', 'بستان التفاح', 'بستان التفاح', 'Apple orchard', [
      [SKY, 'sky'], [GROUND, 'green'], [box(20, 50, 8, 30), 'brown'], [box(70, 48, 8, 32), 'brown'], [circle(24, 36, 18), 'green'], [circle(74, 34, 18), 'green'],
      [circle(18, 30, 4.5), 'red'], [circle(30, 42, 4.5), 'red'], [circle(68, 28, 4.5), 'red'], [circle(80, 38, 4.5), 'red'],
      ['M40 82H62L58 94H44Z', 'brown'], [circle(46, 79, 4.5), 'red'], [circle(56, 79, 4.5), 'red'],
    ], ['M40 82Q51 66 62 82']),
    scene('scene-star', 'صاروخ في الفضاء', 'الصاروخ في الفضاء', 'Rocket in space', [
      ['M2 2H98V98H2Z', 'blue'], [circle(18, 80, 14), 'orange'], [star(84, 16, 7, 3), 'yellow'], [star(16, 22, 6, 2.6), 'yellow'], [star(84, 62, 6, 2.6), 'yellow'],
      ['M42 64H58L50 86Z', 'orange'], ['M40 50L30 66H40Z', 'yellow'], ['M60 50L70 66H60Z', 'yellow'], ['M50 12C60 22 62 40 60 64H40C38 40 40 22 50 12Z', 'red'], [circle(50, 36, 6), 'sky'],
    ], ['M4 78Q18 74 32 82']),
    scene('scene-tree', 'الغابة', 'الغابة', 'Forest', [
      [SKY, 'sky'], [circle(50, 14, 8), 'yellow'], [GROUND, 'yellow'],
      ...[[18, 1], [50, 1.2], [82, 1]].flatMap(([x, k]) => [[box(x - 3, 58, 6, 14), 'brown'], [`M${x} ${62 - 44 * k}L${x + 12 * k} ${62 - 24 * k}H${x + 6 * k}L${x + 16 * k} 62H${x - 16 * k}L${x - 6 * k} ${62 - 24 * k}H${x - 12 * k}Z`, 'green']]),
      ['M60 86Q68 72 76 86Z', 'red'], [box(65, 86, 6, 8), 'brown'],
    ], ['M66 80h.1M71 78h.1']),
    scene('scene-circle', 'عيد ميلاد', 'عيد الميلاد', 'Birthday', [
      ['M2 2H98V98H2Z', 'sky'], [box(8, 70, 84, 10), 'brown'], [box(30, 52, 40, 18), 'pink'], [box(36, 40, 28, 12), 'purple'],
      [ellipse(16, 22, 9, 11), 'red'], [ellipse(84, 20, 9, 11), 'yellow'], [ellipse(70, 40, 8, 10), 'green'], [box(78, 56, 16, 14), 'blue'],
      ['M44 20C49 26 49 32 44 32C39 32 39 26 44 20Z', 'orange'], ['M56 20C61 26 61 32 56 32C51 32 51 26 56 20Z', 'orange'],
    ], ['M44 32V40M56 32V40', 'M16 33Q12 44 18 54M84 31Q88 42 82 52M70 50Q68 54 72 58', 'M86 56V70M78 63H94', 'M14 80V94M86 80V94', 'M30 60Q35 64 40 60T50 60T60 60T70 60']),
    scene('scene-square', 'بيت وعائلة', 'البيت والعائلة', 'House and family', [
      [SKY, 'sky'], [GROUND, 'green'], [circle(84, 14, 8), 'yellow'],
      [box(8, 40, 36, 38), 'yellow'], ['M4 42L26 20L48 42Z', 'red'], [box(20, 58, 12, 20), 'brown'],
      ['M54 56H66L68 80H52Z', 'blue'], [circle(60, 48, 6), 'pink'], ['M70 58H82L86 80H66Z', 'purple'], [circle(76, 50, 6), 'pink'], ['M86 68H95L96 82H85Z', 'green'], [circle(90.5, 62, 5), 'pink'],
    ], ['M12 46h8v8h-8z', 'M57 80V88M63 80V88M73 80V88M79 80V88M88 82V88M93 82V88', 'M66 62L70 64M82 66L86 72', 'M58 47h.1M62 47h.1M74 49h.1M78 49h.1M89 61h.1M92 61h.1']),
    scene('scene-triangle', 'جمل في الصحراء', 'الجمل في الصحراء', 'Camel in the desert', [
      ['M2 2H98V80H2Z', 'sky'], [circle(82, 16, 9), 'orange'], ['M4 68L18 46L32 68Z', 'orange'], ['M2 70Q30 56 60 70T98 66V98H2Z', 'yellow'],
      ['M30 62Q34 44 46 46Q52 38 58 48Q66 50 66 62Z', 'brown'], ['M64 58L74 36Q78 32 84 36V42H78L72 62Z', 'brown'], ['M86 84V62Q86 58 90 58Q94 58 94 62V84Z', 'green'],
    ], ['M34 62V82M42 62V82M56 62V82M64 62V82', 'M80 38h.1', 'M18 46V68']),
    scene('scene-heart', 'نزهة', 'النزهة', 'Picnic', [
      [SKY, 'sky'], [GROUND, 'green'], [circle(18, 16, 8), 'yellow'], [box(79, 40, 6, 26), 'brown'], [circle(82, 28, 14), 'green'],
      ['M14 70H86L94 94H6Z', 'red'], ['M40 60H60L58 76H42Z', 'brown'], ['M28 88C20 80 18 74 24 72C28 70 28 74 28 74C28 74 28 70 32 72C38 74 36 80 28 88Z', 'pink'], [circle(68, 84, 5), 'orange'],
    ], ['M40 60Q50 46 60 60', 'M30 70L26 94M50 70V94M70 70L74 94M10 82H90']),
  ],
};
