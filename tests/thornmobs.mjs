// Run after npm run build:qa. 가시숲 몹: 새 종이 생성·행동·사망까지 오류 없이 돌아가고, 큰사마귀가 돌진·십자 낫질·알 낳기를 예고하고 실행한다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.th={state:()=>state,build:buildBranch,TT,sp:(n,x,y)=>spawnNamed(n,{x,y},{placementMode:"exact"}),near:n=>spawnNamed(n,{x:state.player.x,y:state.player.y},{placementMode:"local",origin:state.player,radius:6}),turn:()=>globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,reason:"test"}),clear:()=>{for(const m of state.monsters.slice())OccupancyService.removeMonster(m)},move:(x,y)=>OccupancyService.move(state.player,x,y)};';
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
      const boss = th.sp("큰사마귀", a.x + 3, a.y); boss.alerted = true; S.player.hp = S.player.maxHp = 9999;
      for (let i = 0; i < 90; i++) {
        th.turn(); S = th.state(); const b = S.monsters.find(m => m.name === '큰사마귀'); if (!b) break;
        const t = b.intent61?.type; if (t) r.seen[t] = (r.seen[t] || 0) + 1;
        r.eggs = Math.max(r.eggs, S.monsters.filter(m => m.combatFixture54 === 'mantisEgg').length);
        r.hatched = Math.max(r.hatched, S.monsters.filter(m => m.name === '독거미').length);
        S.player.hp = S.player.maxHp;
        const d = Math.max(Math.abs(b.x - S.player.x), Math.abs(b.y - S.player.y)); if (d <= 1) th.move(S.player.x - 3 >= 5 ? S.player.x - 3 : S.player.x + 3, S.player.y);
      }
      // the rest of the new roster: spawn, take turns beside the player, die
      th.clear(); S = th.state(); const names = ['검은소금쟁이', '가루나방', '벌레덤불', '무당벌레 떼', '장수풍뎅이', '사마귀 알'];
      for (const n of names) { if (n === '검은소금쟁이') continue; const m = th.near(n); r.seen['spawn:' + n] = !!m }
      // the water strider lives on water: floor 2 has rivers
      th.build('thorn', 2); S = th.state(); { let w = null; for (let y = 5; y < S.map.length - 5 && !w; y++) for (let x = 5; x < S.map[0].length - 5; x++) if (S.map[y][x] === th.TT.WATER) { w = { x, y }; break } const m = w && th.sp('검은소금쟁이', w.x, w.y); r.seen['spawn:검은소금쟁이'] = !!m; if (m) for (let i = 0; i < 6; i++) { th.turn(); th.state().player.hp = th.state().player.maxHp } }
      for (let i = 0; i < 25; i++) { th.turn(); S = th.state(); S.player.hp = S.player.maxHp }
      for (const m of th.state().monsters.slice()) if (m.hp > 0) m.hp = 0;
      th.turn();
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.boss, '3층에 큰사마귀');
  for (const n of ['phoenixDash', 'scytheCross']) assert.ok(out.seen[n] > 0, n + ' 예고가 한 번도 안 나옴 ' + JSON.stringify(out.seen));
  assert.ok(out.eggs > 0, '알 낳기');
  for (const n of ['검은소금쟁이', '가루나방', '벌레덤불', '무당벌레 떼', '장수풍뎅이', '사마귀 알']) assert.ok(out.seen['spawn:' + n], n + ' 생성');
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornmobs: ok');
} finally { await browser.close(); }
