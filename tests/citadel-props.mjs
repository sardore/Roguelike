// 흑성채 가구 그림은 실제 지형과 같아야 한다(무기걸이를 상자로 그리지 않기). 부서진 가구(항아리 등)는 그림도 사라진다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(repo, f), 'utf8');
const parse = src => Object.fromEntries([...src.matchAll(/"?([\w-]+)"?:TT\.(\w+)/g)].map(m => [m[1], m[2]]));
const real = parse(read('src/game/branches.js').match(/CITADEL_FURNISH_TILES105=Object\.freeze\(\{([^}]*)\}/)[1]);
const render = read('src/game/render.js');
const drawn = parse(render.match(/CITADEL_PROP_TILES=Object\.freeze\(\{([^}]*)\}/)[1]);
for (const [prop, tile] of Object.entries(real)) assert.equal(drawn[prop], tile, `${prop}: 실제 ${tile}인데 ${drawn[prop]}로 그림`);
assert.match(read('src/game/world.js'), /CITADEL_FURNISH_TILES105\[prop\]===old\)delete props\[key\]/, '부서진 가구의 그림이 남음');
console.log('ok citadel-props');
