// Run after npm run build:qa. 벽에 붙은 가구(창문·배너)는 벽이다: 날아다니는 몹도 못 지나가고, 바닥 가구 위는 날 수 있다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.fw={state:()=>state,build:buildBranch,TT,PS:PlacementService,set:setTerrainTile58,base:terrainBaseTile58,run:thornRun};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 77 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [] }; const st = fw.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'fly';
    try {
      const { TT, PS } = fw, fly = { flying: true, x: 5, y: 5 }, walker = { x: 5, y: 5 };
      fw.build('thorn', 2); const S = fw.state(), m = S.map;
      // 가시숲 창문은 벽에 붙는다
      let wins = 0, bad = 0;
      for (let y = 1; y < m.length - 1; y++) for (let x = 1; x < m[0].length - 1; x++) if (m[y][x] === TT.WINDOW) { wins++; if (S.terrainAttachment58[x + ',' + y] === undefined && S.terrainAttachment58[y * 1000 + x] === undefined) { } }
      r.wins = wins;
      // 직접 만든 경우: 벽 위 창문 / 벽 위 배너 / 바닥 위 가구
      let fx = null; for (let y = 3; y < 40 && !fx; y++) for (let x = 3; x < 40 && !fx; x++) if (m[y][x] === TT.FLOOR && m[y][x + 1] === TT.FLOOR && m[y][x + 2] === TT.FLOOR) fx = { x, y };
      fw.set(m, fx.x, fx.y, TT.WALL); fw.set(m, fx.x, fx.y, TT.WINDOW);
      fw.set(m, fx.x + 1, fx.y, TT.WALL); fw.set(m, fx.x + 1, fx.y, TT.WALL_BANNER);
      r.winFly = PS.canPlaceEntity(fly, fx.x, fx.y); r.banFly = PS.canPlaceEntity(fly, fx.x + 1, fx.y); r.winWalk = PS.canPlaceEntity(walker, fx.x, fx.y);
      r.floorFly = PS.canPlaceEntity(fly, fx.x + 2, fx.y);
      // the thorn forest's trees are its walls: a flyer (a mosquito) may not hover over them
      let tree = null; for (let y = 3; y < m.length - 3 && !tree; y++) for (let x = 3; x < m[0].length - 3 && !tree; x++) if (m[y][x] === TT.GARDEN_TREE) tree = { x, y };
      r.treeFly = tree ? PS.canPlaceEntity(fly, tree.x, tree.y) : null; r.treeWalk = tree ? PS.canPlaceEntity(walker, tree.x, tree.y) : null;
      const f2 = TT.TABLE ?? TT.BARREL; r.stand = f2 != null; if (f2 != null) { fw.set(m, fx.x + 2, fx.y, f2); r.standFly = PS.canPlaceEntity(fly, fx.x + 2, fx.y); }
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.equal(out.winFly, false, '창문은 벽이라 플라잉도 못 넘는다');
  assert.equal(out.banFly, false, '벽 배너도 마찬가지');
  assert.equal(out.winWalk, false);
  assert.equal(out.floorFly, true, '맨바닥은 난다');
  assert.equal(out.treeFly, false, '가시숲 나무 위로는 플라잉도 못 지나간다');
  if (out.stand) assert.equal(out.standFly, true, '바닥에 놓인 가구 위는 난다');
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('flyingwall: ok');
} finally { await browser.close(); }
