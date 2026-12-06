// Run after npm run build:qa. 흑성채 가구는 그림이 아니라 역할을 가진 타일 위에 선다: 침대·선반은 막히고, 솥은 조리가 되고, 항아리는 깨진다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = `globalThis.cf={state:()=>state,TT,go:l=>{state.branchWorld105={version:1,pages:{}};state.branchContext105={id:'citadel',level:l};buildBranch('citadel',l)},pass:(x,y)=>ReachabilityService.playerPassable(x,y),stand:(m)=>PlacementService.monsterCanStand(m,m.x,m.y),jar:(x,y)=>destroyJar57(x,y,{forced:true,source:'tool'}),adj:()=>citadelAdjacentAnvil(),draw:(x,y)=>{const fg=[];X.save();drawBranchCell(state.map[y][x],x*TILE,y*TILE,x,y,fg);X.restore();return fg.filter(v=>v.x===x&&v.y===y).map(v=>v.t)}};`;
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 9 });
const errors = []; s.page.on('pageerror', e => errors.push(e.message));
await startRun(s, 'swordsman'); await dismissModals(s); await s.tick(300);
const out = await s.page.evaluate(() => {
  const r = {};
  for (const lv of [1, 2, 3, 4]) {
    cf.go(lv);
    const st = cf.state(), T = cf.TT, props = st.branchTerrain105.props, rows = Object.entries(props);
    const at = (name) => rows.filter(([, p]) => p === name).map(([key]) => { const [x, y] = key.split(',').map(Number); return { x, y, t: st.map[y][x] }; });
    const solid = st.branchTerrain105.citadel105.solidFurnishings105;
    const beds = at('bed').concat(at('white-bed')), shelves = at('shelf'), stoves = at('stove'), urns = at('urns');
    r[lv] = {
      solid, total: rows.length,
      bedsBlocked: beds.every(q => q.t === T.STONE_PATH || !cf.pass(q.x, q.y)),
      shelvesBlocked: shelves.every(q => q.t === T.STONE_PATH || !cf.pass(q.x, q.y)),
      bedConverted: beds.filter(q => q.t !== T.STONE_PATH).length,
      stoveCook: stoves.filter(q => q.t !== T.STONE_PATH).every(q => q.t === T.COOKPOT),
      urnJar: urns.filter(q => q.t !== T.STONE_PATH).every(q => q.t === T.JAR),
      anvilsKept: at('anvil').length > 0 && at('anvil').every(q => q.t === T.ANVIL),
      buried: st.monsters.filter(m => { const p = props[m.x + ',' + m.y]; return p && st.map[m.y][m.x] !== T.STONE_PATH && !m.flying; }).length,
    };
  }
  const st = cf.state(), jar = Object.entries(st.branchTerrain105.props).map(([key, p]) => { const [x, y] = key.split(',').map(Number); return { key, p, x, y }; }).find(q => q.p === 'urns' && st.map[q.y][q.x] === cf.TT.JAR);
  if (jar) { const before = cf.draw(jar.x, jar.y); cf.jar(jar.x, jar.y); r.jarBroken = { found: true, before, tile: st.map[jar.y][jar.x] !== cf.TT.JAR, after: cf.draw(jar.x, jar.y) }; } else r.jarBroken = { found: false };
  { const a = Object.entries(st.branchTerrain105.props).find(([, p]) => p === 'anvil'); const [x, y] = a[0].split(',').map(Number); const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy })).find(q => cf.pass(q.x, q.y) && !st.monsters.some(m => m.x === q.x && m.y === q.y)); st.player.x = free.x; st.player.y = free.y; const near = cf.adj(); r.anvil = { at: [x, y], p: [st.player.x, st.player.y], got: near, ctx: st.branchContext105?.id, tile: st.map[y][x] === cf.TT.ANVIL, walk: cf.pass(x, y), near: !!near && Math.max(Math.abs(near.x - st.player.x), Math.abs(near.y - st.player.y)) <= 1 && st.map[near.y][near.x] === cf.TT.ANVIL, drawn: cf.draw(x, y) }; }
  r.mismatch = Object.entries(st.branchTerrain105.props).map(([key, p]) => { const [x, y] = key.split(',').map(Number); const t = st.map[y][x]; return { p, t, d: cf.draw(x, y) }; }).filter(q => JSON.stringify(q.d) !== JSON.stringify(q.t === cf.TT.STONE_PATH ? [] : [q.t])).slice(0, 5);
  return r;
});
console.log(JSON.stringify(out));
assert.ok(out.jarBroken.found && out.jarBroken.tile && out.jarBroken.before.length === 1 && out.jarBroken.after.length === 0, '깨진 흑성채 항아리 그림이 남는다 ' + JSON.stringify(out.jarBroken));
assert.ok(out.anvil.tile && out.anvil.walk && out.anvil.near && out.anvil.drawn.length === 1, '모루가 지형 타일로 놓이지 않거나 곁에서 쓸 수 없다 ' + JSON.stringify(out.anvil));
assert.deepEqual(out.mismatch, [], '흑성채 가구가 실제 지형과 다르게 그려진다');
for (const lv of [1, 2, 3, 4]) {
  const o = out[lv];
  assert.ok(o.solid > o.total * .5, `${lv}층 가구 대부분이 막히지 않는다 ${o.solid}/${o.total}`);
  assert.ok(o.bedsBlocked && o.shelvesBlocked, `${lv}층 침대·선반을 통과한다`);
  assert.ok(o.stoveCook && o.urnJar && o.anvilsKept, `${lv}층 가구 역할 타일이 어긋난다`);
  assert.equal(o.buried, 0, `${lv}층 몬스터가 가구 속에 갇혔다`);
}
assert.deepEqual(errors, []);
await browser.close();
console.log('citadel-furniture: ok');
process.exit(0);
