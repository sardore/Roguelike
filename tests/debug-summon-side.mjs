// Run after npm run build:qa. 디버그 전장: 알·부화체·덤불·모기 같은 소환체는 소환자와 같은 편이고, 소환자가 쓰러져도 소환체가 남아 있으면 전투는 끝나지 않는다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = `globalThis.ds={
 arena:()=>{state.debugBattle57=true;state.monsters=[];state.tempFields=[];state.tempTerrain74=[];state.items=[];for(let y=4;y<25;y++)for(let x=4;x<45;x++)setTerrainTile58(state.map,x,y,TT.FLOOR);OccupancyService.move(state.player,6,6);state.player.hp=state.player.maxHp=9999;DEBUG_BATTLE57.open=true;DEBUG_BATTLE57.winner=null;DEBUG_BATTLE57.round=0},
 place:(name,x,y,side)=>{const d=MONSTERS.find(q=>q.name===name),m={...scaledMonster(clone(d),12),x,y,alerted:true};if(side==='A')m.faction57='player';OccupancyService.addMonster(m);return m},
 dummy:(x,y,side)=>{const m={name:'시험 대상',x,y,hp:99999,maxHp:99999,atk:0,def:99,faction57:side==='A'?'player':'hostile',kind:'human',alerted:true,fixed:true};OccupancyService.addMonster(m);return m},
 mons:()=>state.monsters,
 clearWinner:()=>{DEBUG_BATTLE57.winner=null},
 round:()=>debugBattleRound57(),
 packRun:()=>{ds.arena();const host=ds.place('모기',10,14,'A');ds.dummy(15,14,'B');let peak=1;for(let i=0;i<120;i++){for(const m of state.monsters)if(m.callPack105)m.nextPackTurn105=0;ds.round();peak=Math.max(peak,state.monsters.filter(m=>m.hp>0&&m.name==='모기').length)}return{peak,calledByChild:state.monsters.some(m=>m.summonKin105&&m.nextPackTurn105>0)}},
 summon:m=>summonAround(m,'모기',2,6),
 reinforce:b=>bushReinforce(b,3),
 kill:m=>{m.hp=0;killMonster(m)},
 sides:()=>({A:state.monsters.filter(m=>m.debugSide57==='A'&&m.hp>0).map(m=>m.name),B:state.monsters.filter(m=>m.debugSide57==='B'&&m.hp>0).map(m=>m.name)}),
 winner:()=>DEBUG_BATTLE57.winner
};`;
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 5 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [] };
    try {
      // 1) the mantis fights for side A; its eggs and what hatches from them stay on side A
      ds.arena(); const mantis = ds.place('큰사마귀', 10, 14, 'A'); ds.dummy(40, 14, 'B'); mantis.nextEggTurn = 0;
      let eggs = []; for (let i = 0; i < 30 && !eggs.length; i++) { ds.round(); eggs = ds.mons().filter(m => m.combatFixture54 === 'mantisEgg') }
      r.eggSides = eggs.map(e => e.debugSide57).join(); r.eggs = eggs.length;
      // 2) the mantis falls while only eggs are left: the battle goes on, the eggs hatch for side A
      ds.clearWinner(); ds.kill(mantis); ds.round(); r.winnerWithEggs = ds.winner();
      let hatched = []; for (let i = 0; i < 12 && !hatched.length; i++) { ds.round(); hatched = ds.mons().filter(m => m.hp > 0 && m.name === '독거미') }
      r.hatchSides = hatched.map(h => h.debugSide57).join(); r.hatched = hatched.length;
      // 3) with a hatchling still standing the battle does not end either
      r.winnerWithHatch = ds.winner(); r.sidesAfter = ds.sides();
      // 4) other summoners: a bush's reinforcement and a mosquito's pack stay on the summoner's side
      ds.arena(); const bush = ds.place('벌레덤불', 10, 14, 'A'); const mos = ds.place('모기', 12, 14, 'A'); ds.dummy(40, 14, 'B');
      r.summoned = ds.summon(mos) + (ds.reinforce(bush) ? 1 : 0); ds.round();
      r.kin = ds.mons().filter(m => m.summonKin105 && m.hp > 0).map(m => m.name + ':' + m.debugSide57).join();
      r.pack = ds.packRun();
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.eggs > 0, '알을 낳지 않았다');
  assert.ok(out.eggSides.split(',').every(x => x === 'A'), '알이 소환자와 다른 편 ' + out.eggSides);
  assert.equal(out.winnerWithEggs, null, '알이 남았는데 전투가 끝났다 ' + out.winnerWithEggs);
  assert.ok(out.hatched > 0 && out.hatchSides.split(',').every(x => x === 'A'), '부화체가 소환자와 다른 편 ' + out.hatchSides);
  assert.equal(out.winnerWithHatch, null, '부화체가 남았는데 전투가 끝났다 ' + out.winnerWithHatch);
  assert.ok(out.summoned >= 2, '소환이 일어나지 않았다 ' + out.summoned);
  for (const t of out.kin.split(',').filter(Boolean)) assert.ok(t.endsWith(':A'), '소환체가 소환자와 다른 편 ' + out.kin);
  assert.ok(out.pack.peak >= 2, '숙주 모기가 무리를 부르지 않았다');
  assert.ok(out.pack.peak <= 7, '모기가 무한증식한다 최대 ' + out.pack.peak);
  assert.equal(out.pack.calledByChild, false, '소환된 모기가 다시 무리를 불렀다');
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('debug-summon-side: ok');
} finally { await browser.close(); }
