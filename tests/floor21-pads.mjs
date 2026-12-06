// Run after npm run build:qa. 21층(공허 유체의 바다)에는 기력 발판이 없고, 층은 오류 없이 생성된다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  for (const seed of [3, 77]) {
    const s = await openSession(browser, path.resolve('dist-qa'), { seed });
    await startRun(s, 'wanderer'); await dismissModals(s);
    const r = await s.page.evaluate(() => { window.__MANRU_RELEASE__.regen(21); const st = window.__MANRU_QA_UI__.state(), T = window.__MANRU_QA_SEALING__.TT; let pads = 0; for (const row of st.map) for (const t of row) if (t === T.STAMINA_PAD) pads++; return { floor: st.floor, pads }; });
    assert.equal(r.floor, 21, 'seed ' + seed + ': 21층 생성 실패');
    assert.equal(r.pads, 0, 'seed ' + seed + ': 21층에 기력 발판이 남아 있음 ' + JSON.stringify(r));
    assert.deepEqual(s.errors, []);
    await s.close();
  }
} finally { await browser.close() }
console.log('ok floor21-pads');
