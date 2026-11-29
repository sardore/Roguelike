// Run after npm run build:qa. 가시숲 몹: 새 종이 생성·행동·사망까지 오류 없이 돌아가고, 큰사마귀가 돌진·십자 낫질·알 낳기를 예고하고 실행한다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.th={skills:monsterSkills,vis:()=>VisibilityService.compute(),canStand:(m,x,y)=>PlacementService.canPlaceEntity(m,x,y),state:()=>state,build:buildBranch,TT,sp:(n,x,y)=>spawnNamed(n,{x,y},{placementMode:"exact"}),near:n=>spawnNamed(n,{x:state.player.x,y:state.player.y},{placementMode:"local",origin:state.player,radius:6}),turn:()=>globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,reason:"test"}),flags:()=>({dead:state.dead,victory:state.victory,gen:state.generationInProgress57,rs:state.runState57,turn:state.turn,mons:state.monsters.map(m=>m.name+":"+m.hp).join()}),clear:()=>{for(const m of state.monsters.slice())OccupancyService.removeMonster(m)},move:(x,y)=>OccupancyService.move(state.player,x,y),spikeCell:()=>{const T=state.branchTerrain105;for(const key of Object.keys(T.surfaces))if(T.surfaces[key]==="thornSpike"&&state.map[+key.split(",")[1]][+key.split(",")[0]]===TT.FLOOR){const[x,y]=key.split(",").map(Number);return{x,y,phase:()=>thornSpikePhase(x,y)}}return null},dmg:(m,n)=>damageEntity(m,n,state.player),kill:m=>{m.hp=0;killMonster(m)}};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 77 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [], seen: {}, eggs: 0, hatched: 0 };
    const st = th.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'thorn';
    try {
      th.build('thorn', 3); let S = th.state(), T = S.branchTerrain105.thorn105;
      r.boss = S.monsters.some(m => m.name === '큰사마귀'); r.rosterNames = [...new Set(S.monsters.map(m => m.name))];
      // an arena: clear the floor of monsters, put the player in an open cell and the mantis four cells away
      th.clear(); const open = []; for (let y = 5; y < S.map.length - 5; y++) for (let x = 5; x < S.map[0].length - 5; x++) { let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 6; dx++) if (S.map[y + dy][x + dx] !== th.TT.FLOOR) { ok = false; break } if (ok) open.push({ x, y }) }
      if (!open.length) { r.fail.push('no open arena'); return r }
      const a = open[Math.floor(open.length / 2)]; th.move(a.x, a.y);
      const boss = th.sp("큰사마귀", a.x + 3, a.y); boss.alerted = true; r.skillIds = th.skills(boss).map(q => q.id); r.skillText = th.skills(boss).map(q => q.desc).join(' '); S.player.baseMaxHpPermanent = 1e6; S.player.hp = S.player.maxHp = 1e6;
      for (let i = 0; i < 90; i++) {
        th.turn(); S = th.state(); const b = S.monsters.find(m => m.name === '큰사마귀'); if (!b) break;
        const t = b.intent61?.type; if (t) r.seen[t] = (r.seen[t] || 0) + 1;
        r.eggs = Math.max(r.eggs, S.monsters.filter(m => m.combatFixture54 === 'mantisEgg').length);
        r.hatched = Math.max(r.hatched, S.monsters.filter(m => m.name === '독거미').length);
        S.player.hp = 1e6;
        const d = Math.max(Math.abs(b.x - S.player.x), Math.abs(b.y - S.player.y)); if (d <= 1) { const lo = a.x - 1, hi = a.x + 6, tx = b.x - 3 >= lo ? b.x - 3 : b.x + 3 <= hi ? b.x + 3 : b.x - 2; th.move(tx, a.y); th.vis() }
      }
      // behaviours, one by one, in the same lane
      const lane = (n, dx = 1) => { th.clear(); S = th.state(); th.move(a.x, a.y); const m = th.sp(n, a.x + dx, a.y); if (m) { m.alerted = true; m.moundSeen105 = undefined } return m };
      const turns = (k, f) => { for (let i = 0; i < k; i++) { th.turn(); S = th.state(); S.player.hp = 1e6; if (f && f()) return true } return false };
      const count = n => th.state().monsters.filter(m => m.hp > 0 && m.name === n).length;
      { // 쐐기벌레: a blow makes it burst
        const m = lane('쐐기벌레'); S = th.state(); S.player.hp = 1e6; th.dmg(m, 1); r.seen.thornBurst = S.player.hp < 1e6 }
      { const m = lane('벌레덤불'); const before = count('쐐기벌레') + count('모기'); th.dmg(m, 1); r.seen.bugBush = count('쐐기벌레') + count('모기') > before }
      { const m = lane('말벌나무'); th.dmg(m, 1); r.seen.waspTree = count('전기말벌') > 0 }
      { const m = lane('알벌레'); th.kill(m); r.seen.deathEggs = count('벌레 알') > 0; const eggs0 = th.state().monsters.filter(q => q.combatFixture54 === 'mantisEgg').map(q => [q.hp, q.fuse105, q.hatch105]); turns(8); r.seen.eggHatch = count('쐐기벌레') > 0; r.dbg2 = { eggs0, eggsAfter: th.state().monsters.filter(q => q.combatFixture54 === 'mantisEgg').length, names: th.state().monsters.map(q => q.name) } }
      { const m = lane('개미굴', 4); m.alerted = false; r.seen.moundHidden = m.moundDormant105 !== false; turns(10, () => m.moundDormant105 === false); r.seen.moundOpen = m.moundDormant105 === false; r.dbg = { seen: m.moundSeen105, alerted: m.alerted, hp: m.hp, name: m.name, inList: th.state().monsters.includes(m), turn: th.state().turn }; r.seen.ants = count('개미') > 0 }
      { const m = lane('모기', 2); turns(14); r.seen.mosquitoPack = count('모기') > 1 }
      // summoned creatures stand where they could walk or fly: never inside a wall; and one floor never holds more than 24 of them
      r.seen.kinStand = th.state().monsters.filter(q => q.hp > 0 && q.summonKin105).every(q => th.canStand(q, q.x, q.y));
      { th.clear(); S = th.state(); th.move(a.x, a.y); for (let i = 0; i < 6; i++) { const m = th.sp('개미굴', a.x + 1 + (i % 3), a.y + (i < 3 ? 0 : 1)); if (m) m.alerted = true } turns(80); r.antKin = th.state().monsters.filter(q => q.hp > 0 && q.summonKin105).length; r.seen.antCap = r.antKin <= 24; r.seen.kinStand2 = th.state().monsters.filter(q => q.hp > 0 && q.summonKin105).every(q => th.canStand(q, q.x, q.y)) }
      for (const n of ['독가스 덩굴', '환각 포자초', '실명 안개초']) { const m = lane(n, 3); let gas = false; turns(14, () => { gas = gas || (th.state().jarGasFields57 || []).length > 0 || th.state().monsters.some(q => q.intent61?.type === 'gas'); return gas }); r.seen['gas:' + n] = gas }
      { const m = lane('철갑충', 3); turns(10, () => m.power61?.turns > 0 || m.nextSelfPowerTurn105 > 0); r.seen.selfPower = (m.nextSelfPowerTurn105 || 0) > 0 }
      { const m = lane('매미 허물', 3); turns(6); r.seen.cocoon = !!m }
      for (const n of ['병갑충', '개미', '불개미', '독개미', '말벌', '전기말벌', '푸른가시뱀', '가루나방', '불개미굴', '독개미굴', '분홍거미', '거대 거미', '검은 뱀']) { const m = lane(n, 2); turns(4); r.seen['spawn:' + n] = !!m }
      // thorn traps: standing on a plate through a full cycle costs blood
      th.build('thorn', 2); S = th.state(); { th.clear(); const sc = th.spikeCell(); r.seen.spikePlaced = !!sc; if (sc) { th.move(sc.x, sc.y); S.player.baseMaxHpPermanent = 1e6; S.player.hp = S.player.maxHp = 1e6; let hurt = false; for (let i = 0; i < 14 && !hurt; i++) { th.turn(); hurt = th.state().player.hp < 1e6 } r.seen.spikeHurts = hurt } }
      // the water strider lives on water: floor 2 has rivers
      th.build('thorn', 2); S = th.state(); { let m = null, tries = 0; for (let y = 5; y < S.map.length - 5 && !m; y++) for (let x = 5; x < S.map[0].length - 5 && !m; x++) if (S.map[y][x] === th.TT.WATER && tries++ < 40) m = th.sp('검은소금쟁이', x, y); r.seen['spawn:검은소금쟁이'] = !!m; if (m) for (let i = 0; i < 6; i++) { th.turn(); th.state().player.hp = 1e6 } }
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.boss, '3층에 큰사마귀');
  for (const id of ['phoenix-dash', 'mantis-flash', 'mantis-egg']) assert.ok(out.skillIds.includes(id), '조사창에 큰사마귀 스킬 ' + id + ' / ' + out.skillIds.join(','));
  assert.ok(!/화염|불바닥/.test(out.skillText.split('풀속성')[0] || ''), '큰사마귀 설명에 불사조 문구가 섞이지 않는다');
  for (const n of ['phoenixDash', 'mantisFlash']) assert.ok(out.seen[n] > 0, n + ' 예고가 한 번도 안 나옴 ' + JSON.stringify(out.seen));
  assert.ok(out.eggs > 0, '알 낳기');
  for (const [k, v] of Object.entries(out.seen)) if (k !== 'phoenixDash' && k !== 'mantisFlash') assert.ok(v, k + ' 실패 ' + JSON.stringify(out.seen));
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornmobs: ok');
} finally { await browser.close(); }
