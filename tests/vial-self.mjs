// Run after npm run build:qa. 표식 진액(핏빛·균사·거미·가시·부패)을 자기 자리에 뿌리면 체력을 회복하고 진액마다 다른 버프를 얻는다.
// 다른 빛깔의 가시 표식을 끼고 있으면 표식도 그 빛깔로 바뀐다. 인벤토리 아이콘은 일반 물약과 같은 방식(그린 병 + 무늬)으로 그린다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.vf={state:()=>state,throwVial:thornPotionThrow,potions:()=>window.MANRU_POTIONS,icon:i=>vfIconHtml(i,"t")};';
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
    for (const k of ['blood', 'fungus', 'web', 'thorn', 'rot']) {
      p.hp = Math.round(p.maxHp / 3); S.status.poison = 5; S.status.bleed = 4;
      const before = p.hp; vf.throwVial({ ...def(k), count: 1 }, p.x, p.y);
      r[k] = { healed: p.hp - before, st: Object.fromEntries(['markCrit', 'haste', 'regen', 'poisonResist57', 'evade', 'swift', 'fortify', 'ward', 'poison', 'bleed'].map(n => [n, S.status[n] || 0])) };
    }
    p.relic = { type: 'relic', name: '핏빛 가시 표식', rarity: 'relic', thornTheme105: 'blood', identified: true, count: 1 };
    vf.throwVial({ ...def('web'), count: 1 }, p.x, p.y); r.coated = p.relic.thornTheme105;
    r.icon = vf.icon({ ...def('web'), count: 1, identified: true });
    return r;
  });
  for (const k of ['blood', 'fungus', 'web', 'thorn', 'rot']) assert.ok(out[k].healed > 0, k + ' 진액이 체력을 회복하지 않음 ' + JSON.stringify(out[k]));
  assert.ok(out.blood.st.markCrit > 0 && out.blood.st.haste > 0, '핏빛 버프 없음');
  assert.ok(out.fungus.st.regen > 0 && out.fungus.st.poison === 0, '균사 버프 없음 ' + JSON.stringify(out.fungus));
  assert.ok(out.web.st.evade > 0 && out.web.st.swift > 0, '거미 버프 없음');
  assert.ok(out.thorn.st.fortify > 0 && out.thorn.st.ward > 0, '가시 버프 없음');
  assert.ok(out.rot.st.poison === 0 && out.rot.st.bleed === 0, '부패 진액이 해로운 상태를 지우지 않음 ' + JSON.stringify(out.rot));
  assert.equal(out.coated, 'web', '다른 빛깔의 표식이 바뀌지 않음');
  assert.ok(/class="bottle"/.test(out.icon) && /class="pattern"/.test(out.icon) && !/pixelated/.test(out.icon), '진액 아이콘이 일반 물약 방식이 아님 ' + out.icon.slice(0, 200));
  console.log('ok vial-self');
  await s.close();
} finally { await browser.close(); }
