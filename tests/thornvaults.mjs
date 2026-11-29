// 가시숲 건물 도면 검사: 모든 도면이 모든 방향(좌우 뒤집기·눕히기)에서 출입구에서 보상·전리품·수호자 자리까지 걸어갈 수 있다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vaults = new Function(fs.readFileSync(path.join(repo, 'src/game/thornvaults.js'), 'utf8') + '\nreturn THORN_VAULTS;')();
const transform = (rows, rot, mir) => {
  let g = rows.map(r => [...r]);
  if (mir) g = g.map(r => r.reverse());
  for (let i = 0; i < rot; i++) { const h = g.length, w = g[0].length; g = Array.from({ length: w }, (_, x) => Array.from({ length: h }, (_, y) => g[h - 1 - y][x])); }
  return g;
};
const PASS = new Set('.io=+A^RrqSWMXY'.split(''));
let checked = 0;
for (const v of vaults) {
  const w = v.rows[0].length; assert.ok(v.rows.every(r => r.length === w), `${v.id}: 줄 길이가 다르다`);
  assert.equal(v.rows.join('').split('A').length - 1, 1, `${v.id}: 출입구 A는 하나여야 한다`);
  assert.ok(v.rows.join('').includes('R') || v.rows.join('').includes('r'), `${v.id}: 보상 자리가 없다`);
  const rots = v.square ? [0, 1, 2, 3] : [0, 2];
  for (const rot of rots) for (const mir of [false, true]) {
    const g = transform(v.rows, rot, mir), h = g.length, W = g[0].length;
    let start = null; for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'A') start = [x, y];
    const seen = new Set([start.join()]), q = [start];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, c = g[ny]?.[nx]; if (c && PASS.has(c) && !seen.has(nx + ',' + ny)) { seen.add(nx + ',' + ny); q.push([nx, ny]) } } }
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) if ('RqSWMr'.includes(g[y][x])) assert.ok(seen.has(x + ',' + y), `${v.id} rot${rot} mir${mir}: ${g[y][x]}(${x},${y})에 닿을 수 없다`);
    // the entrance must stand on the edge of the drawing so the apron can open outward
    assert.ok(start[0] === 0 || start[1] === 0 || start[0] === W - 1 || start[1] === h - 1 || v.openGate, `${v.id}: 출입구가 가장자리에 없다`);
    checked++;
  }
}
console.log('thornvaults: ok', vaults.length, '도면', checked, '방향');
