// Run after npm run build:qa. 성화부적(성부 + 화염 합성)과 호축부적(보호 + 이동 합성)은 저주받은 장비가 있으면 착용 중인 것부터 하나의 저주를 지운다.
// 저주받은 장비가 없으면 그냥 성광 정화와 화염 가호만 준다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.hf={state:()=>state,curse:prepareGearCurse,use:i=>ActionDispatcher.dispatch({type:"ITEM_USE",args:[i]})};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 23 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = hf.state(), p = S.player, r = {};
    for (const k of ['weapon', 'armor']) if (p[k]) { delete p[k].curse991; p[k].curseImmune991 = false; delete p[k].curseImmune }
    hf.curse(p.armor, { hostile: true, actor: p }); r.cursedBefore = !!p.armor.curse991;
    const use = () => { const t = { ...globalThis.__MANRU_TALISMAN74_ACTIONS__.fusionItem('f_holy_fire'), count: 1, identified: true }; p.inventory.push(t); hf.use(p.inventory.indexOf(t)); return !p.inventory.includes(t) };
    r.used = use(); r.cursedAfter = !!p.armor.curse991; r.purified = !!p.armor.cursePurified991;
    // nothing cursed: it is still used, as a cleanse and a fire ward
    r.usedClean = use(); r.ward = S.elementWard74?.element || null;
    // the holy wood talisman does the same
    hf.curse(p.armor, { hostile: true, actor: p }); r.woodBefore = !!p.armor.curse991;
    { const t = { ...globalThis.__MANRU_TALISMAN74_ACTIONS__.fusionItem('f_holy_grass'), count: 1, identified: true }; p.inventory.push(t); hf.use(p.inventory.indexOf(t)); r.woodAfter = !!p.armor.curse991 }
    // the guard-blink talisman: aimed at a safe cell, it blinks there and washes one gear curse away too
    hf.curse(p.armor, { hostile: true, actor: p }); r.gbCursedBefore = !!p.armor.curse991;
    { const A = globalThis.__MANRU_TALISMAN74_ACTIONS__, t = { ...A.fusionItem('f_guardblink'), count: 1, identified: true }; p.inventory.push(t); hf.use(p.inventory.indexOf(t)); r.gbTargeting = A.target();
      const ox = p.x, oy = p.y; for (let d = 1; d <= 4 && p.inventory.includes(t); d++) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { if (!p.inventory.includes(t)) break; if (!A.target()) { hf.use(p.inventory.indexOf(t)) } A.castTarget(ox + dx * d, oy + dy * d) }
      r.gbUsed = !p.inventory.includes(t); r.gbMoved = p.x !== ox || p.y !== oy; r.gbCursedAfter = !!p.armor.curse991 }
    return r;
  });
  assert.equal(out.cursedBefore, true, '시험용 저주가 걸리지 않음 ' + JSON.stringify(out));
  assert.equal(out.used, true, '성화부적이 쓰이지 않음 ' + JSON.stringify(out));
  assert.equal(out.cursedAfter, false, '성화부적을 썼는데 저주가 남음 ' + JSON.stringify(out));
  assert.equal(out.purified, true, '정화 표시가 없음');
  assert.equal(out.usedClean, true, '저주가 없을 때 성화부적이 쓰이지 않음');
  assert.equal(out.ward, 'fire', '화염 가호가 없음');
  assert.equal(out.gbCursedBefore, true, '호축부적 시험용 저주가 걸리지 않음');
  assert.equal(out.gbUsed && out.gbMoved, true, '호축부적으로 점멸하지 못함 ' + JSON.stringify(out));
  assert.equal(out.gbCursedAfter, false, '호축부적을 썼는데 저주가 남음 ' + JSON.stringify(out));
  assert.equal(out.woodBefore && !out.woodAfter, true, '성목부적을 썼는데 저주가 남음 ' + JSON.stringify(out));
  console.log('ok holy-fire-purify');
  await s.close();
} finally { await browser.close(); }
