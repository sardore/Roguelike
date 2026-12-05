// Run after npm run build:qa. 회음호효의 메아리: 밟을 수 있는 칸이면(물건이 놓인 칸도) 표식이 남고, 벽·물처럼 밟을 수 없게 되면 사라진다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.re={state:()=>state,TT,roar:performRoar,turn:()=>globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,reason:"roar-echo-test"})};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 17 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = re.state(), p = S.player, TT = re.TT, r = {};
    p.martial = { ...(p.martial || {}), roar: 2 }; p.martialForm = { ...(p.martialForm || {}), roar: 'echo' }; p.facing = { x: 1, y: 0 };
    let ox = -1, oy = -1;
    for (let y = 2; y < S.map.length - 2 && ox < 0; y++) for (let x = 2; x < S.map[0].length - 4 && ox < 0; x++)
      if ([0, 1, 2].every(d => S.map[y][x + d] === TT.FLOOR) && !S.monsters.some(m => m.hp > 0 && m.y === y && m.x >= x && m.x <= x + 2)) { ox = x; oy = y }
    if (ox < 0) return { none: true };
    p.x = ox; p.y = oy; const tx = ox + 2;
    // an item lying on the cell does not stop the echo
    S.items.push({ type: 'food', name: '주먹밥', x: tx, y: oy, count: 1 });
    re.roar(true); r.placed = S.martialEcho ? { x: S.martialEcho.x, y: S.martialEcho.y } : null; r.want = { x: tx, y: oy };
    re.turn(); r.afterTurn = !!S.martialEcho;
    // the cell turns to wall: the echo fades
    S.map[oy][tx] = TT.WALL; re.turn(); r.afterWall = !!S.martialEcho;
    // water at the cell when roaring: no echo is left at all
    S.map[oy][tx] = TT.WATER; re.roar(true); r.onWater = !!S.martialEcho;
    S.map[oy][tx] = TT.FLOOR; return r;
  });
  assert.ok(!out.none, '시험할 빈 칸을 찾지 못함');
  assert.deepEqual(out.placed, out.want, '물건이 놓인 칸에도 메아리가 남아야 함 ' + JSON.stringify(out));
  assert.equal(out.afterTurn, true, '밟을 수 있는 동안은 메아리가 유지되어야 함');
  assert.equal(out.afterWall, false, '벽이 된 칸의 메아리는 사라져야 함');
  assert.equal(out.onWater, false, '물 칸에는 메아리가 남지 않아야 함');
  console.log('ok roar-echo');
  await s.close();
} finally { await browser.close(); }
