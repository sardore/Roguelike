// Run after npm run build:qa. 창(사거리 무기)으로도 대나무·울타리를 벤다: 붙어 서서 치거나, 사거리 안의 대나무를 눌러 쳐도 그 칸이 베인다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = `globalThis.sb={state:()=>state,TT,drop:m=>OccupancyService.removeMonster(m),
 spear:(name,plus)=>{const w={...clone(WEAPONS.find(x=>x.name===name)),plus:plus||0};state.player.weapon=w;return weaponRange()},
 attack:()=>basicAttack(),aim:(x,y)=>{state._manualTerrainTargetR8={type:'terrain',x,y}}};`;
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
const ctx = await browser.newContext();
await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 9 });
const errors = []; s.page.on('pageerror', e => errors.push(e.message));
await startRun(s, 'swordsman'); await dismissModals(s);
await s.page.evaluate(() => {
  const st = sb.state(), p = st.player, T = sb.TT;
  globalThis.sbCase = (dist, tile, aim) => {
    const { x: cx, y: cy } = globalThis.sbHome ||= { x: p.x, y: p.y };
    p.x = cx; p.y = cy; p.facing = { x: 1, y: 0 };
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 6; x++) if (st.map[y]?.[x] != null) { st.map[y][x] = T.FLOOR; st.seen.add(x + ',' + y); }
    for (const m of [...st.monsters]) sb.drop(m); delete st._manualTerrainTargetR8;
    st.map[cy][cx + dist] = T[tile]; if (aim) sb.aim(cx + dist, cy); sb.attack();
    return st.map[cy][cx + dist] !== T[tile];
  };
  return sb.spear('철두창', 0);
});
const out = { range: await s.page.evaluate(() => sb.spear('철두창', 0)) };
for (const [key, dist, tile, aim] of [['adjacent', 1, 'BAMBOO'], ['reach', 2, 'BAMBOO'], ['aimed', 3, 'BAMBOO', true], ['hedge', 2, 'HEDGE'], ['outOfReach', 6, 'BAMBOO']]) {
  out[key] = await s.page.evaluate(([d, t, a]) => sbCase(d, t, a), [dist, tile, !!aim]);
  await s.tick(1500);
}
out.outOfReach = !out.outOfReach;
console.log(JSON.stringify(out));
assert.deepEqual(out, { range: 4, adjacent: true, reach: true, aimed: true, hedge: true, outOfReach: true });
assert.deepEqual(errors, []);
await browser.close();
console.log('spear-bamboo: ok');
process.exit(0);
