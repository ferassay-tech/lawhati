// Small path builders for the level files. The board is 100 x 100; round shapes start at the top and go
// anticlockwise, the Arabic writing direction.
export const ellipse = (cx, cy, rx, ry) => `M${cx} ${cy - ry}A${rx} ${ry} 0 0 0 ${cx} ${cy + ry}A${rx} ${ry} 0 0 0 ${cx} ${cy - ry}`;
export const circle = (cx, cy, r) => ellipse(cx, cy, r, r);

export const polar = (cx, cy, r, turn) => [cx - r * Math.sin(turn * 2 * Math.PI), cy - r * Math.cos(turn * 2 * Math.PI)].map(n => +n.toFixed(1)).join(' ');
export const rays = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => `M${polar(cx, cy, r1, i / n)}L${polar(cx, cy, r2, i / n)}`);
// a curly line, right to left
export const loops = (x1, x2, cy, width, height, n) => 'M' + Array.from({ length: n * 24 + 1 }, (_, i) => {
  const t = i / 24 * 2 * Math.PI;
  return [x1 + (x2 - x1) * i / (n * 24) - width * Math.sin(t), cy + height * Math.cos(t)].map(v => +v.toFixed(1)).join(' ');
}).join('L');
export const star = (cx, cy, outer, inner) => 'M' + Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? inner : outer, i / 10)).join('L') + 'Z';
// a raindrop hanging from its tip at (x, y), 10 wide and 13 tall
export const drop = (x, y) => `M${x} ${y}C${x - 5} ${y + 8} ${x - 5} ${y + 13} ${x} ${y + 13}C${x + 5} ${y + 13} ${x + 5} ${y + 8} ${x} ${y}Z`;
