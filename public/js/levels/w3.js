import { circle, ellipse, rays, star, polar, drop } from './shapes.js';

// Each picture comes twice: first the child draws it, then colours it. A few extra pictures are only drawn.
const art = (ar, al, en) => ({ name: { ar, en: en[0].toUpperCase() + en.slice(1) }, al, en });
const pair = ({ name, al, en }, ids, strokes, regions, details = []) => [
  { id: ids[0], type: 'trace', name, say: { ar: `ارسم ${al}`, en: `Draw the ${en}` }, strokes },
  { id: ids[1], type: 'colour', name, say: { ar: `لوّن ${al}`, en: `Colour the ${en}` }, regions, details },
];
const only = ({ name, al, en }, id, strokes) => ({ id, type: 'trace', name, say: { ar: `ارسم ${al}`, en: `Draw the ${en}` }, strokes });

// sun rays as triangles around the disc
const ray = t => `M${polar(50, 50, 40, t)}L${polar(50, 50, 21, t - .045)}L${polar(50, 50, 21, t + .045)}Z`;
// five round petals around (50, 34): one outline made of the outer arcs
const petals = 'M' + polar(50, 34, 15.3, -.1) + Array.from({ length: 5 }, (_, k) => `A9 9 0 1 0 ${polar(50, 34, 15.3, (k + .5) / 5)}`).join('');

const apple = 'M50 36C42 28 22 30 22 52C22 72 38 86 50 81C62 86 78 72 78 52C78 30 58 28 50 36Z';
const leaf = 'M53 27C58 17 70 16 76 20C71 28 61 31 53 27Z';
const crown = 'M30 54C16 54 14 36 26 32C26 16 44 10 52 20C60 10 80 16 76 32C88 36 86 56 70 54Z';
const car = 'M86 64H14V54Q14 46 22 46H30L38 32H64L74 46H82Q86 46 86 54Z';
const cloud = 'M28 60C14 60 14 42 26 40C26 26 44 20 52 30C58 20 78 22 76 38C88 38 88 60 74 60Z';
const moon = 'M49.1 20.4A32 32 0 1 0 72.3 66.9A26 26 0 1 1 49.1 20.4Z';
const wings = ['M52 46C60 22 86 18 86 34C86 46 70 52 52 50Z', 'M52 54C66 54 80 60 76 72C72 82 58 78 52 58Z', 'M48 46C40 22 14 18 14 34C14 46 30 52 48 50Z', 'M48 54C34 54 20 60 24 72C28 82 42 78 48 58Z'];
const scoop = 'M50 30C36 30 28 40 32 54Q41 50 50 54Q59 50 68 54C72 40 64 30 50 30Z';
const duck = 'M16 50C24 56 30 56 36 54C48 52 60 54 70 58C82 62 84 84 52 84C30 84 18 72 16 50Z';
const snail = 'M88 82H10Q10 72 22 72H70V56C70 46 88 46 88 56Z';
const spiral = 'M38 48A4 4 0 1 0 46 48A8 8 0 1 0 30 48A12 12 0 1 0 54 48';
const eyes = (y, a, b) => [`M${a} ${y}h.1`, `M${b} ${y}h.1`];

const ball = pair(art('كرة', 'الكرة', 'ball'), ['w3-ball-trace', 'w3-ball-colour'], [circle(50, 50, 30)],
  [{ d: 'M21.7 40A30 30 0 0 1 78.3 40Z', c: 'red' }, { d: 'M21.7 40H78.3A30 30 0 0 1 78.3 60H21.7A30 30 0 0 1 21.7 40Z', c: 'yellow' }, { d: 'M78.3 60A30 30 0 0 1 21.7 60Z', c: 'blue' }]);
const sun = pair(art('شمس', 'الشمس', 'sun'), ['w3-sun-trace', 'w1-col-1'], [circle(50, 50, 17), ...rays(50, 50, 24, 38, 8)],
  [...Array.from({ length: 8 }, (_, i) => ({ d: ray(i / 8), c: 'orange' })), { d: circle(50, 50, 17), c: 'yellow' }],
  [...eyes(46, 44, 56), 'M43 54Q50 60 57 54']);
const appleP = pair(art('تفاحة', 'التفاحة', 'apple'), ['w3-apple-trace', 'w1-col-2'], [apple.slice(0, -1), 'M50 34Q51 24 57 16', leaf],
  [{ d: apple, c: 'red' }, { d: leaf, c: 'green' }], ['M50 34Q51 24 57 16', 'M34 46Q36 40 40 38']);
const balloon = pair(art('بالون', 'البالون', 'balloon'), ['w3-balloon-trace', 'w1-col-3'], [ellipse(50, 37, 21, 25), 'M50 62Q44 69 50 75T50 88'],
  [{ d: 'M50 60L56 68H44Z', c: 'red' }, { d: ellipse(50, 37, 21, 25), c: 'red' }], ['M50 68Q44 74 50 80T50 92', 'M37 30Q38 22 44 18']);
const house = pair(art('بيت', 'البيت', 'house'), ['w3-house-trace', 'w3-house-colour'], ['M73 52V84H27V52', 'M82 55L50 20L18 55'],
  [{ d: 'M27 52H73V84H27Z', c: 'yellow' }, { d: 'M50 20L82 55H18Z', c: 'red' }, { d: 'M34 84V66H46V84Z', c: 'brown' }, { d: 'M55 60H67V72H55Z', c: 'sky' }],
  ['M61 60V72M55 66H67', 'M43 75.5h.1']);
const fish = pair(art('سمكة', 'السمكة', 'fish'), ['w3-fish-trace', 'w3-fish-colour'], [ellipse(44, 50, 26, 16), 'M70 50L87 34V66Z'],
  [{ d: 'M70 50L87 34V66Z', c: 'yellow' }, { d: 'M44 34A26 16 0 0 0 44 66A26 16 0 0 0 44 34', c: 'orange' }, { d: 'M36 35.2L48 34.2L48 65.8L36 64.8Z', c: 'sky' }],
  ['M58 46h.1', 'M24 50Q28 54 32 50']);
const tree = pair(art('شجرة', 'الشجرة', 'tree'), ['w3-tree-trace', 'w1-col-4'], [crown, 'M43 52V86H57V52'],
  [{ d: 'M43 50H57V86H43Z', c: 'brown' }, { d: crown, c: 'green' }, { d: circle(38, 36, 5), c: 'red' }, { d: circle(64, 42, 5), c: 'red' }],
  ['M50 70Q46 64 47 58']);
const flower = pair(art('زهرة', 'الزهرة', 'flower'), ['w3-flower-trace', 'w1-col-5'], [petals, circle(50, 34, 8), 'M50 49V92', 'M50 76C56 64 68 62 76 64C72 74 62 80 50 76'],
  [{ d: 'M50 76C56 64 68 62 76 64C72 74 62 80 50 76Z', c: 'green' }, { d: petals + 'Z', c: 'pink' }, { d: circle(50, 34, 8), c: 'yellow' }],
  ['M50 49V92']);
const carP = pair(art('سيارة', 'السيارة', 'car'), ['w3-car-trace', 'w1-col-6'], [car, circle(30, 66, 9), circle(70, 66, 9)],
  [{ d: car, c: 'red' }, { d: 'M54 36H62L69 46H54Z', c: 'sky' }, { d: 'M48 36H40L34 46H48Z', c: 'sky' }, { d: circle(30, 66, 9), c: 'black' }, { d: circle(70, 66, 9), c: 'black' }],
  ['M80 52h3', 'M51 50V60']);
const boat = pair(art('قارب', 'القارب', 'boat'), ['w3-sail-trace', 'w1-col-7'], ['M84 62H16L28 78H72Z', 'M54 20V58H80Z', 'M46 26V58H24Z', 'M50 62V10'],
  [{ d: 'M6 78Q18 72 30 78T54 78T78 78T94 78V94H6Z', c: 'blue' }, { d: 'M84 62H16L28 78H72Z', c: 'brown' }, { d: 'M54 20V58H80Z', c: 'red' }, { d: 'M46 26V58H24Z', c: 'yellow' }, { d: 'M51 10L64 14.5L51 19Z', c: 'green' }],
  ['M50 62V10']);
const cat = pair(art('قطة', 'القطة', 'cat'), ['w3-cat-trace', 'w1-col-8'], [circle(50, 58, 25), 'M69 44L70 20L55 35', 'M45 35L30 20L31 44'],
  [{ d: 'M69 44L70 20L55 35Z', c: 'brown' }, { d: 'M45 35L30 20L31 44Z', c: 'brown' }, { d: circle(50, 58, 25), c: 'orange' }],
  [...eyes(54, 41, 59), 'M47 62H53L50 65Z', 'M50 65Q46 70 42 67M50 65Q54 70 58 67', 'M38 64L22 62M38 68L22 71M62 64L78 62M62 68L78 71']);
const butterfly = pair(art('فراشة', 'الفراشة', 'butterfly'), ['w3-butterfly-trace', 'w1-col-9'], [ellipse(50, 52, 4, 22), ...wings.map(w => w.slice(0, -1))],
  [{ d: wings[0], c: 'purple' }, { d: wings[1], c: 'pink' }, { d: wings[2], c: 'purple' }, { d: wings[3], c: 'pink' }, { d: ellipse(50, 52, 4, 22), c: 'black' }],
  ['M48 31Q44 20 38 16M52 31Q56 20 62 16', circle(72, 36, 4), circle(28, 36, 4)]);
const rain = pair(art('غيمة', 'الغيمة والمطر', 'cloud and rain'), ['w3-cloud-trace', 'w1-col-10'], [cloud, drop(32, 68), drop(50, 74), drop(68, 68)],
  [{ d: cloud, c: 'sky' }, { d: drop(32, 68), c: 'blue' }, { d: drop(50, 74), c: 'blue' }, { d: drop(68, 68), c: 'blue' }]);
const night = pair(art('قمر ونجمة', 'القمر والنجمة', 'moon and star'), ['w3-moon-trace', 'w1-col-11'], [moon.slice(0, -1), star(78, 26, 14, 6)],
  [{ d: 'M4 4H96V96H4Z', c: 'blue' }, { d: moon, c: 'yellow' }, { d: star(78, 26, 14, 6), c: 'orange' }],
  ['M28 44h.1', 'M30 60Q34 64 38 62']);
const cake = pair(art('كعكة', 'الكعكة', 'cake'), ['w3-cake-trace', 'w1-col-12'], ['M80 60H20V86H80Z', 'M72 42H28V60H72Z', 'M54 26H46V42H54Z', 'M50 12C55 18 55 24 50 24C45 24 45 18 50 12'],
  [{ d: 'M20 60H80V86H20Z', c: 'pink' }, { d: 'M28 42H72V60H28Z', c: 'purple' }, { d: 'M46 26H54V42H46Z', c: 'sky' }, { d: 'M50 12C55 18 55 24 50 24C45 24 45 18 50 12Z', c: 'orange' }],
  ['M20 70Q27.5 76 35 70T50 70T65 70T80 70', 'M28 50Q33.5 55 39 50T50 50T61 50T72 50']);
const umbrella = pair(art('مظلة', 'المظلة', 'umbrella'), ['w3-umbrella-trace', 'w1-col-13'],
  ['M50 14C32 14 14 26 14 50Q23 44 32 50Q41 44 50 50Q59 44 68 50Q77 44 86 50C86 26 68 14 50 14', 'M50 50V80Q50 88 42 88Q36 88 36 82'],
  [{ d: 'M50 14C68 14 86 26 86 50Q77 44 68 50Q59 44 50 50Z', c: 'red' }, { d: 'M50 14C32 14 14 26 14 50Q23 44 32 50Q41 44 50 50Z', c: 'yellow' }],
  ['M50 50V80Q50 88 42 88Q36 88 36 82', 'M50 14V8']);
const kite = pair(art('طائرة ورقية', 'الطائرة الورقية', 'kite'), ['w3-kite-trace', 'w1-col-14'], ['M50 12L24 44L50 82L76 44Z', 'M76 44H24', 'M50 12V82', 'M50 82Q58 87 50 91Q42 95 50 99'],
  [{ d: 'M50 12L76 44H50Z', c: 'red' }, { d: 'M50 12L24 44H50Z', c: 'yellow' }, { d: 'M76 44L50 82V44Z', c: 'blue' }, { d: 'M24 44L50 82V44Z', c: 'green' }],
  ['M50 82Q58 87 50 91Q42 95 50 99']);
const icecream = pair(art('بوظة', 'البوظة', 'ice cream'), ['w3-icecream-trace', 'w1-col-15'], ['M66 52L50 92L34 52', scoop.slice(0, -1), circle(50, 24, 6)],
  [{ d: 'M34 52L50 92L66 52Z', c: 'orange' }, { d: scoop, c: 'pink' }, { d: circle(50, 24, 6), c: 'red' }],
  ['M40 62L60 58M44 74L56 70', 'M42 58L54 78M58 60L50 76']);
const duckP = pair(art('بطة', 'البطة', 'duck'), ['w3-duck-trace', 'polish-1'], [circle(66, 40, 13), duck.slice(0, -1), 'M76 36L92 41L76 46'],
  [{ d: duck, c: 'yellow' }, { d: 'M34 62Q48 58 62 64Q50 78 34 62Z', c: 'orange' }, { d: circle(66, 40, 13), c: 'yellow' }, { d: 'M76 36L92 41L76 46Z', c: 'orange' }],
  ['M70 36h.1']);
const snailP = pair(art('حلزون', 'الحلزون', 'snail'), ['w3-snail-trace', 'polish-2'], [circle(42, 48, 22), snail.slice(0, -1), spiral],
  [{ d: snail, c: 'green' }, { d: circle(42, 48, 22), c: 'orange' }],
  [spiral, 'M74 49L70 36M84 49L88 36', 'M82 58h.1', 'M76 64Q80 67 84 64']);

const extras = [
  only(art('نجمة', 'النجمة', 'star'), 'w3-star', [star(50, 54, 36, 15)]),
  only(art('معطف المطر', 'معطف المطر', 'raincoat'), 'w3-raincoat-trace', ['M38 14H62L84 34L76 44L68 38V88H32V38L24 44L16 34Z', 'M50 14V88', { dot: [58, 52] }, { dot: [58, 68] }]),
  only(art('حذاء', 'الحذاء', 'shoe'), 'w3-shoe-trace', ['M86 76H14V62Q14 54 22 54H40V28H58V44Q70 50 82 56Q86 60 86 66Z', 'M86 68H14', 'M48 36H56', 'M48 44H58']),
  only(art('قبعة', 'القبعة', 'hat'), 'w3-hat-trace', [ellipse(50, 66, 38, 9), 'M70 62C70 32 30 32 30 62', 'M70 54H30']),
  only(art('نظارة', 'النظارة', 'glasses'), 'w3-glasses-trace', [circle(70, 52, 14), 'M56 50Q50 44 44 50', circle(30, 52, 14), 'M84 48L94 40', 'M16 48L6 40']),
  only(art('مفتاح', 'المفتاح', 'key'), 'w3-key-trace', [circle(26, 50, 14), 'M40 50H88', 'M88 50V62', 'M76 50V60']),
  only(art('مصباح', 'المصباح', 'lamp'), 'w3-lamp-trace', ['M64 22H36L24 52H76Z', 'M50 52V80', 'M68 88H32Q32 80 50 80Q68 80 68 88']),
  only(art('كتاب', 'الكتاب', 'book'), 'w3-book-trace', ['M50 30Q64 22 84 26V78Q64 74 50 82', 'M50 30Q36 22 16 26V78Q36 74 50 82', 'M50 30V82', 'M60 42H76', 'M60 54H76']),
  only(art('هاتف', 'الهاتف', 'phone'), 'w3-phone-trace', ['M66 12H34Q28 12 28 18V82Q28 88 34 88H66Q72 88 72 82V18Q72 12 66 12', 'M64 22H36V70H64Z', { dot: [50, 79] }]),
];
const pairs = [ball, sun, appleP, balloon, house, fish, tree, flower, carP, boat, cat, butterfly, rain, night, cake, umbrella, kite, icecream, duckP, snailP];

export default {
  id: 'w3', name: { ar: 'رسومات', en: 'Pictures' }, color: '#ff8a1f', tol: .065, gap: 3.2,
  // an extra drawing after every second picture
  levels: pairs.flatMap((p, i) => i % 2 && extras[i >> 1] ? [...p, extras[i >> 1]] : p),
};
