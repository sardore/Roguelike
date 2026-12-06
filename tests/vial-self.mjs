// Run after npm run build:qa. 표식 진액(핏빛·균사·거미·가시·부패)을 자기 자리에 뿌리면 소회복 비약만큼(핏빛은 중회복 비약만큼) 열 턴에 걸쳐 회복하고, 균사는 재생·해독, 거미는 이동 속도 2배, 가시는 모든 원소 저항 +3, 부패는 해로운 상태 해제.
// 다른 빛깔의 가시 표식을 끼고 있으면 표식도 그 빛깔로 바뀐다. 인벤토리 아이콘은 일반 물약과 같은 방식(그린 병 + 무늬)으로 그린다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.vf={state:()=>state,turn:applyStatusTick,moveCost:()=>moveTurnCost(),resist:e=>entityElementResist(state.player,e),throwVial:thornPotionThrow,potions:()=>window.MANRU_POTIONS,icon:i=>vfIconHtml(i,"t")};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 37 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = vf.state(), p = S.player, r = {};
    const def = k => vf.potions().find(v => v.thornPotion105 === k);
    r.cost0 = vf.moveCost(); r.res0 = vf.resist('fire');
    for (const k of ['blood', 'fungus', 'web', 'thorn', 'rot']) {
      p.hp = Math.round(p.maxHp / 3); S.status.poison = 5; S.status.bleed = 4;
      const before = p.hp; vf.throwVial({ ...def(k), count: 1 }, p.x, p.y); const atOnce = p.hp - before; if (k === 'web') r.cost1 = vf.moveCost(); if (k === 'thorn') r.res1 = vf.resist('fire'); const st0 = Object.fromEntries(['webHaste105', 'thornResist105', 'regen', 'poisonResist57'].map(n => [n, S.status[n] || 0])); for (let i = 0; i < 11; i++) { S.status.poison = 0; S.status.bleed = 0; vf.turn() } if (k === 'fungus' || k === 'rot') { S.status.poison = 5; S.status.bleed = 4; vf.throwVial({ ...def(k), count: 1 }, p.x, p.y); S.vialHeal105 = null }
      r[k] = { atOnce, healed: p.hp - before, st: { ...st0, poison: S.status.poison || 0, bleed: S.status.bleed || 0 } };
    }
    r.max = p.maxHp;
    p.relic = { type: 'relic', name: '핏빛 가시 표식', rarity: 'relic', thornTheme105: 'blood', identified: true, count: 1 };
    vf.throwVial({ ...def('web'), count: 1 }, p.x, p.y); r.coated = p.relic.thornTheme105;
    r.icon = vf.icon({ ...def('web'), count: 1, identified: true });
    return r;
  });
  for (const k of ['blood', 'fungus', 'web', 'thorn', 'rot']) assert.ok(out[k].atOnce === 0 && out[k].healed > 0, k + ' 진액이 체력을 회복하지 않음 ' + JSON.stringify(out[k]));
  assert.ok(out.blood.healed >= Math.min(Math.max(18, Math.round(out.max * .6)), out.max - Math.round(out.max / 3)) - 1, '핏빛 진액이 중회복만큼 회복하지 않음 ' + JSON.stringify(out.blood));
  assert.ok(out.fungus.st.regen > 0 && out.fungus.st.poison === 0, '균사 버프 없음 ' + JSON.stringify(out.fungus));
  assert.ok(out.web.st.webHaste105 > 0 && out.cost1 <= out.cost0 * .5 + 1e-9, '거미 진액: 이동 속도 2배가 아님 ' + JSON.stringify([out.cost0, out.cost1]));
  assert.ok(out.thorn.st.thornResist105 > 0 && out.res1 >= out.res0 + 3, '가시 진액: 원소 저항 +3이 아님 ' + JSON.stringify([out.res0, out.res1]));
  assert.ok(out.rot.st.poison === 0 && out.rot.st.bleed === 0, '부패 진액이 해로운 상태를 지우지 않음 ' + JSON.stringify(out.rot));
  assert.equal(out.coated, 'web', '다른 빛깔의 표식이 바뀌지 않음');
  assert.ok(/class="bottle"/.test(out.icon) && /class="pattern"/.test(out.icon) && !/pixelated/.test(out.icon), '진액 아이콘이 일반 물약 방식이 아님 ' + out.icon.slice(0, 200));
  console.log('ok vial-self');
  await s.close();
} finally { await browser.close(); }
