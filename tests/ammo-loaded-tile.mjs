// Run after npm run build:qa. 장전된 화살 칸: '장전' 표시는 작은 딱지로만 붙고, 칸 전체를 덮어 아이콘·이름을 가리지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 3, viewport: { width: 390, height: 844 }, mobile: true });
  await startRun(s, 'swordsman'); await dismissModals(s);
  await s.page.evaluate(() => { const p = __MANRU_QA_UI__.state().player, a = MANRU_AMMO.find(x => x.name === '철촉 화살'); p.inventory.push({ ...structuredClone(a), count: 5, identified: true }); p.loadedAmmoKind = a.ammoKind });
  await s.page.keyboard.press('i'); await s.tick(400);
  const r = await s.page.evaluate(() => { const t = document.querySelector('#inventory .ammo967-loaded'); if (!t) return null; const a = getComputedStyle(t, '::after'), b = t.getBoundingClientRect(); return { label: a.content, h: parseFloat(a.height), w: parseFloat(a.width), th: b.height, tw: b.width } });
  assert.ok(r, '장전된 화살 칸이 없음');
  assert.equal(r.label, '"장전"', '장전 표시가 없음');
  assert.ok(r.h < r.th / 2 && r.w < r.tw / 2, '장전 표시가 칸을 덮음 ' + JSON.stringify(r));
  await s.close();
  console.log('ok ammo-loaded-tile');
} finally { await browser.close(); }
