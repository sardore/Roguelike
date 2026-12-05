// Run after npm run build:qa. 상인 쉼터 안에서 저장한 판이, 그 뒤 상점 진열 규칙이 바뀌어 진열품 하나가 더는 팔 수 없는
// 물건(예: 가시숲 표식)이 되었어도 "기록 이어가기"로 이어진다. 그 진열품은 품절로 바뀌고 나머지는 그대로 남는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 6060 }), errors = [];
  s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'wanderer'); await dismissModals(s);
  const shop = await s.page.evaluate(() => { window.__MANRU_RELEASE__.regen(5); const st = window.__MANRU_QA_UI__.state(); st.bossDefeated = true; window.__MANRU_SPECIAL_FLOORS60__.qa.descend(); return !!st.shopIntermission?.active });
  assert.ok(shop, '상인 쉼터에 들어가지 못함');
  await s.tick(400);
  // an old save: the first row on display is a thorn mark, as shops offered before the mark was taken off their lists
  const before = await s.page.evaluate(() => {
    const st = window.__MANRU_QA_UI__.state(), row = st.shopIntermission.stock[0];
    row.item = { type: 'relic', name: '가시 표식', rarity: 'relic', vaultOnly: true, thornTheme105: 'thorn', vision: 1, count: 1, identified: false, curseRoll991: true, curse991: null };
    globalThis.__MANRU_SAVE1004__.write();
    return st.shopIntermission.stock.map(r => r.item.name);
  });
  await s.page.reload(); await s.page.clock.runFor(2500);
  assert.equal(await s.page.evaluate(() => document.getElementById('continueBtn').disabled), false, '"기록 이어가기"가 눌리지 않음(저장이 무효로 처리됨)');
  await s.page.click('#continueBtn'); await s.tick(1500);
  const after = await s.page.evaluate(() => { const sh = window.__MANRU_QA_UI__.state().shopIntermission; return { active: !!sh?.active, rows: sh?.stock.map(r => ({ name: r.item.name, soldOut: r.soldOut })) } });
  assert.ok(after.active, '이어간 판이 상인 쉼터가 아님');
  assert.deepEqual(after.rows.map(r => r.name), before, '진열품 목록이 바뀜');
  assert.equal(after.rows[0].soldOut, true, '더는 팔 수 없는 진열품(가시 표식)이 품절로 바뀌지 않음');
  assert.ok(after.rows.slice(1).every(r => !r.soldOut), '다른 진열품까지 품절이 됨');
  assert.deepEqual(errors, []);
  await s.close();
} finally { await browser.close() }
console.log('ok shop-save-continue');
