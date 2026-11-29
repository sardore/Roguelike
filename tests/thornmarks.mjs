// Run after npm run build:qa. 가시숲 2층: 표식 없이는 층을 못 넘고, 가시·썩음 건물은 세 표식의 진액 중 하나를 주며, 표식을 잃으면 건물이 그 테마의 표식을 다시 내어 준다
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.th={state:()=>state,build:buildBranch,TT,recenter:thornRecenter,run:thornRun,go:p=>branchTransition(p),potion:(it,x,y)=>thornPotionThrow(it,x,y),potDef:t=>MANRU_POTIONS.find(q=>q.thornPotion105===t),relicOf:t=>RELICS.find(r=>r.thornTheme105===t)};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 612 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message)); s.page.on('console', c => { if (c.type() === 'error') console.log('CONSOLE', c.text().slice(0, 300)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [], themes: {} }; const st = th.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'marks';
    const rewards = () => { const S = th.state(), T = S.branchTerrain105.thorn105, o = []; for (const b of T.bigs) { if (b.side) continue; for (const it of S.items) if (it.thornRewardFor105 === b.id) o.push({ theme: b.theme, name: it.name, relic: !!it.thornTheme105, count: it.count || 1, mark: it.thornTheme105 || it.thornPotion105 }) } return o };
    try {
      th.build('thorn', 1); let S = th.state(); const down = S.branchPortals105.find(p => p.id === 'down'); th.go(down); S = th.state(); r.lvl = S.branchContext105?.level;
      // no mark worn: no way out, in any direction
      S.player.relic = null; S.player.inventory = S.player.inventory.filter(i => !i.thornTheme105);
      const up = S.branchPortals105.find(p => p.id === 'up'); r.blocked = th.go(up) === false && th.state().branchContext105.level === 2;
      // halls of the thorn and rot themes give one of the marks' vials at random (two of them)
      S = th.state(); S.player.relic = { ...th.relicOf('thorn'), count: 1 }; th.run().theme = 'thorn'; th.run().n = 0;
      let seenThorn = false, seenRot = false;
      for (let n = 0; n < 40 && !(seenThorn && seenRot); n++) { th.recenter(true); for (const x of rewards()) { if (x.theme === 0) { seenThorn = true; r.themes[0] = x } if (x.theme === 1) { seenRot = true; r.themes[1] = x } } S = th.state(); S.player.relic = { ...th.relicOf(n % 2 ? 'thorn' : 'rot'), count: 1 } }
      r.seenThorn = seenThorn; r.seenRot = seenRot;
      // lose the mark: the halls hand back the mark of their own theme
      S = th.state(); S.player.relic = null; S.player.inventory = S.player.inventory.filter(i => !i.thornTheme105); th.recenter(true);
      const lost = rewards(); r.lostAllRelics = lost.length > 0 && lost.every(x => x.relic); r.lostThemes = [...new Set(lost.map(x => x.theme + ':' + x.mark))];
      // wear one again: the potions come back
      S = th.state(); S.player.relic = { ...th.relicOf('thorn'), count: 1 }; th.recenter(true);
      const back = rewards(); r.backPotions = back.length > 0 && back.every(x => !x.relic);
      // and with the mark worn, the way out opens again
      r.opens = th.go(th.state().branchPortals105.find(p => p.id === 'up')) !== false;
      // thorn and rot vials re-colour the mark
      th.build('thorn', 2); S = th.state(); S.player.relic = { ...th.relicOf('web'), count: 1 };
      th.potion({ ...th.potDef('rot'), count: 1 }, S.player.x, S.player.y); r.rotMark = S.player.relic.thornTheme105; th.potion({ ...th.potDef('thorn'), count: 1 }, S.player.x, S.player.y); r.thornMark = S.player.relic.thornTheme105;
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 500)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.equal(out.lvl, 2); assert.ok(out.blocked, '표식 없이는 층을 못 넘는다');
  assert.ok(out.seenThorn && out.seenRot, '가시·썩음 건물이 나옴');
  for (const t of [0, 1]) { const x = out.themes[t]; assert.ok(x && !x.relic && ['fungus', 'web', 'blood'].includes(x.mark) && x.count === 2, `테마 ${t} 건물은 균사·거미·핏빛 중 하나를 2개 ` + JSON.stringify(x)) }
  assert.ok(out.lostAllRelics, '표식을 잃으면 건물 보상이 표식으로 바뀐다 ' + JSON.stringify(out.lostThemes));
  assert.ok(out.backPotions, '표식을 다시 끼면 물약 보상으로 돌아온다'); assert.ok(out.opens, '표식을 끼면 길이 열린다');
  assert.equal(out.rotMark, 'rot'); assert.equal(out.thornMark, 'thorn');
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornmarks: ok');
} finally { await browser.close(); }
