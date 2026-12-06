// Run after npm run build:qa. 저장 공간(localStorage)이 거의 가득 차도 "기록 이어가기"가 막히지 않는다:
// 디버그 기록처럼 버려도 되는 것을 비우고 다시 저장한다. 마지막으로 잘 써진 저장본은 건드리지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 4141 });
  await startRun(s, 'wanderer'); await dismissModals(s);
  const filled = await s.page.evaluate(() => {
    globalThis.__MANRU_SAVE1004__.write();
    localStorage.removeItem('manruDebugLog');
    // fill the rest of the quota with a debug log, then leave less room than one save
    let chunk = 'x'.repeat(1 << 20), log = '';
    while (chunk.length >= 512) { try { localStorage.setItem('manruDebugLog', log + chunk); log += chunk } catch { chunk = chunk.slice(chunk.length >> 1) } }
    let probe = 0; try { localStorage.setItem('__probe', 'x'.repeat(200000)); probe = 1; localStorage.removeItem('__probe') } catch { probe = 0 }
    return { log: log.length, roomForSave: probe };
  });
  assert.ok(filled.log > 0 && filled.roomForSave === 0, '저장 공간을 채우지 못함 ' + JSON.stringify(filled));
  await s.page.reload(); await s.page.clock.runFor(2500);
  await s.page.click('#continueBtn'); await s.tick(1500);
  const after = await s.page.evaluate(() => ({ active: document.body.classList.contains('run-active'), label: document.querySelector('#continueBtn span')?.textContent, last: globalThis.__MANRU_SAVE_SERVICE__?.snapshot?.()?.last?.failure ?? null }));
  assert.ok(after.active, '저장 공간이 차서 이어가기가 막힘 ' + JSON.stringify(after));
  assert.deepEqual(s.errors, []);
  await s.close();
} finally { await browser.close() }
console.log('ok save-quota');
