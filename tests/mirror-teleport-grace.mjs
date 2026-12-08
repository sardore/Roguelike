// Run after npm run build:qa. 천면경(거울 칸) 순간이동이나 접힌 문 포탈로 처음 나를 보게 된 적의 첫 공격은 확정 회피된다. 밀려나는 이동에는 걸리지 않는다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = `globalThis.mg={state:()=>state,TT,drop:m=>OccupancyService.removeMonster(m),
 mon:(x,y)=>{const m=scaledMonster(MONSTERS.find(d=>d.name==='객잔 쥐'),14);m.x=x;m.y=y;m.hasSeenPlayer105=false;OccupancyService.addMonster(m);return m},
 land:(x,y,cause)=>{delete state._movementDiscovery105;resolvePlayerLanding57(x,y,{cause,entry:false});},

 portalWalk:(px,py,dx,dy)=>{const key=k(px,py);state.map[py][px]=TT.PORTAL;state.portalLinks981={...(state.portalLinks981||{}),[key]:{destLand:{x:dx,y:dy},destPortal:{x:px,y:py},destRoom:-1}};state.player.x=px;state.player.y=py;delete state._movementDiscovery105;bumpTileAction(px,py,{cause:'walk',activeInteraction:true});return{x:state.player.x,y:state.player.y}},
 evades:m=>movementDiscoveryEvades105(m,{delivery:'melee'})};`;
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
const ctx = await browser.newContext();
await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 9 });
const errors = []; s.page.on('pageerror', e => errors.push(e.message));
await startRun(s, 'swordsman'); await dismissModals(s);
const out = await s.page.evaluate(() => {
  const st = mg.state(), p = st.player, { x: cx, y: cy } = p, T = mg.TT, r = {};
  const trial = cause => {
    p.x = cx; p.y = cy;
    for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 8; x <= cx + 10; x++) if (st.map[y]?.[x] != null) st.map[y][x] = T.FLOOR;
    for (let y = cy - 8; y <= cy + 8; y++) if (st.map[y]) st.map[y][cx + 4] = T.WALL;
    for (const m of [...st.monsters]) mg.drop(m);
    const m = mg.mon(cx + 8, cy);
    mg.land(cx + 7, cy, cause);
    return mg.evades(m);
  };
  r.mirror = trial('mirror-teleport');
  r.portal = trial('portal');
  r.forced = trial('forced-push');
  {
    p.x = cx; p.y = cy;
    for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 8; x <= cx + 10; x++) if (st.map[y]?.[x] != null) st.map[y][x] = T.FLOOR;
    for (let y = cy - 8; y <= cy + 8; y++) if (st.map[y]) st.map[y][cx + 4] = T.WALL;
    for (const m of [...st.monsters]) mg.drop(m);
    const m = mg.mon(cx + 8, cy);
    const at = mg.portalWalk(cx, cy, cx + 7, cy);
    r.portalWalk = at.x === cx + 7 && mg.evades(m);
  }
  return r;
});
console.log(JSON.stringify(out));
assert.deepEqual(out, { mirror: true, portal: true, forced: false, portalWalk: true });
assert.deepEqual(errors, []);
await browser.close();
console.log('mirror-teleport-grace: ok');
process.exit(0);
