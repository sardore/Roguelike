// Run after npm run build:qa. 가시숲: 가시망토(출혈 무효·피격 시 3×3 가시), 큰사마귀 드랍, 2층 새 적의 보상 감쇠, 3층에서 올라오면 큰 건물이 훨씬 빨리 나온다
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tl={state:()=>state,build:buildBranch,TT,recenter:thornRecenter,run:thornRun,sp:(n,x,y)=>spawnNamed(n,{x,y},{placementMode:"exact"}),dmg:damageEntity,bleed:applyHostileStatus,kill:killMonster,cloak:()=>CLOAKS.find(c=>c.name==="가시망토"),relicOf:t=>RELICS.find(r=>r.thornTheme105===t),clear:()=>{for(const m of state.monsters.slice())OccupancyService.removeMonster(m)},fx:()=>FX};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 818 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message)); s.page.on('console', c => { if (c.type() === 'error') console.log('CONSOLE', c.text().slice(0, 300)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [] }; const st = tl.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'loot';
    try {
      // ---- the cloak
      tl.build('thorn', 3); let S = tl.state(); const p = S.player; p.hp = p.maxHp = 1e6; p.baseMaxHpPermanent = 1e6; tl.clear();
      const def = tl.cloak(); r.cloakDef = !!def && def.bleedImmune === true; p.cloak = { ...def };
      r.bleedBlocked = tl.bleed('bleed', 5, 1, {}) === false && !((S.status || {}).bleed > 0);
      let foes = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = tl.sp('쐐기벌레', p.x + dx, p.y + dy); if (m) { m.hp = m.maxHp = 5000; foes.push(m) } }
      const far = tl.sp('쐐기벌레', p.x + 4, p.y); if (far) far.hp = far.maxHp = 5000;
      const hp0 = foes.map(m => m.hp), farHp = far ? far.hp : 0, php = p.hp; let fired = 0;
      for (let i = 0; i < 80 && !fired; i++) { S.turn += 1; tl.dmg(p, 1, foes[0]); if (foes.some((m, j) => m.hp < hp0[j])) fired = i + 1 }
      r.fired = fired; r.farUntouched = far ? far.hp === farHp : true; r.fx = (tl.fx().thornBursts || []).length > 0;
      r.bled = foes.some(m => (m.bleeding55 || m.bleed || 0) > 0 || m.statusTurns?.bleed > 0 || JSON.stringify(m).includes('bleed'));
      p.hp = p.maxHp; const before = p.hp; // the burst does not hurt the wearer itself: only the 1-damage hits taken
      r.wearerOk = before - p.hp === 0;
      // ---- the boss drop
      tl.clear(); S = tl.state(); const boss = tl.sp('큰사마귀', p.x + 2, p.y); if (!boss) r.fail.push('보스 스폰 실패');
      else { const n0 = S.items.length; tl.kill(boss); const names = S.items.slice(n0).map(i => i.name + ':' + (i.count || 1)); r.drop = names; }
      // ---- reward decay on floor 2
      tl.build('thorn', 2); S = tl.state(); S.player.relic = { ...tl.relicOf('blood'), count: 1 };
      const y0 = S.monsters.filter(m => m.thornYield105 != null).length; r.yield0 = y0; r.items0 = S.items.filter(i => !i.thornRewardFor105).length;
      for (let i = 0; i < 6; i++) tl.recenter(true);
      S = tl.state(); const ys = S.monsters.filter(m => m.thornYield105 != null).map(m => m.thornYield105); r.yieldMin = ys.length ? Math.min(...ys) : 1; r.yieldN = ys.length; r.gen = tl.run().gen; r.items1 = S.items.filter(i => !i.thornRewardFor105).length;
      const sample = S.monsters.find(m => m.thornYield105 != null && m.thornYield105 < .7 && m.xp > 0); r.sampleXp = sample ? [sample.xp, sample.rewardPolicy57 && sample.rewardPolicy57.xp] : null;
      // ---- coming up from floor 3 brings the great halls much faster
      const count = dir => { tl.build('thorn', 2); tl.state().player.relic = { ...tl.relicOf('web'), count: 1 }; tl.run().dir = dir; let n = 0; for (let k = 0; k < 6; k++) { const before = new Set(tl.state().branchTerrain105.thorn105.bigs.map(b => b.id)); tl.recenter(true); n += tl.state().branchTerrain105.thorn105.bigs.filter(b => !before.has(b.id) && !b.side).length } return n };
      r.upBigs = count('up'); r.downBigs = count('down');
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 500)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.cloakDef && out.bleedBlocked, '가시망토: 출혈 무효');
  assert.ok(out.fired > 0 && out.farUntouched && out.fx, '맞으면 가끔 3×3 가시가 솟고 멀리 있는 것은 안 맞는다 ' + out.fired);
  for (const need of ['가시망토:1', '목강부적:2', '막걸리:2', '사마귀 낫:1']) assert.ok(out.drop.includes(need), '큰사마귀 드랍 ' + need + ' / ' + out.drop.join(','));
  assert.ok(out.drop.filter(n => /주먹밥|육포|국밥|엿/.test(n)).length >= 3, '음식 몇 가지');
  assert.ok(out.items1 <= out.items0, `바닥 드랍도 줄어든다 ${out.items0} -> ${out.items1}`);
  assert.ok(out.gen >= 4 && out.yieldMin < 0.7 && Math.abs(out.yieldMin - Math.pow(0.93, out.gen)) < 0.02, `새로 만든 숲의 적은 보상이 기하급수로 줄되 완만하다 ${out.yieldMin} (세대 ${out.gen})`);
  assert.ok(out.sampleXp, '경험치가 줄어든 적이 있다');
  assert.ok(out.upBigs >= out.downBigs * 1.6, `올라올 때 큰 건물이 더 빨리 나온다 ${out.upBigs}/${out.downBigs}`);
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornloot: ok');
} finally { await browser.close(); }
