// Run after npm run build:qa. 가시숲 표식을 유물로 끼고 있다가 죽으면: 표식이 사라지고, 해로운 상태가 씻기고, 체력 절반으로 되살아나 판이 이어진다.
// 표식이 없으면(이미 한 번 쓴 뒤) 그대로 죽는다. 표식을 행낭에만 들고 있으면 막아 주지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 5 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const kill = by => s.page.evaluate(by => { const st = __MANRU_QA_UI__.state(); st.player.hp = 0; __MANRU_QA_SPECTATE__.die(by); return { dead: !!st.dead, hp: st.player.hp, max: st.player.maxHp, relic: st.player.relic?.name || null, illness: st.status.illness || 0 } }, by);
  const mark = { type: 'relic', name: '가시 표식', rarity: 'relic', thornTheme105: 'thorn', vision: 1, identified: true, count: 1 };
  await s.page.evaluate(m => { const st = __MANRU_QA_UI__.state(); st.player.relic = { ...m }; st.status.illness = 3 }, mark);
  const first = await kill('시험 타격');
  assert.equal(first.dead, false, '표식을 끼고 죽었는데 판이 끝남');
  assert.equal(first.relic, null, '부활한 뒤에도 표식이 남아 있음');
  assert.equal(first.hp, Math.ceil(first.max * .5), `체력이 절반이 아님 (${first.hp}/${first.max})`);
  assert.equal(first.illness, 0, '해로운 상태(중병)가 남아 있음');
  await s.tick(300);
  await s.page.evaluate(m => { const st = __MANRU_QA_UI__.state(); st.player.inventory.push({ ...m }) }, mark);
  const second = await kill('시험 타격');
  assert.equal(second.dead, true, '표식을 끼지 않았는데(행낭에만 있음) 죽지 않음');
  await s.close();
} finally { await browser.close() }
console.log('ok thorn-mark-revive');
