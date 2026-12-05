// Run after npm run build:qa. 넓은 화면의 터치 기기(태블릿): 키보드도 좁은 화면용 방향키도 없으니 방향 패드가 보여야 하고, 패드로 움직일 수 있어야 한다.
// 마우스 PC 화면에는 패드가 없다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const tablet = await browser.newContext({ viewport: { width: 1280, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const s = await openSession(browser, path.resolve('dist-qa'), { context: tablet, seed: 3 });
  await startRun(s, 'swordsman'); await dismissModals(s); await s.tick(400);
  const shown = await s.page.evaluate(() => { const pad = document.querySelector('#mobileControls .pad'), r = pad?.getBoundingClientRect(); return { client: document.body.classList.contains('client-mobile9'), display: pad && getComputedStyle(pad).display, w: r?.width || 0, inView: !!r && r.bottom <= innerHeight && r.right <= innerWidth && r.top >= 0 } });
  assert.ok(shown.client, '태블릿이 터치 기기로 잡히지 않음');
  assert.notEqual(shown.display, 'none', '태블릿 화면에 방향 패드가 없음');
  assert.ok(shown.w > 100 && shown.inView, '방향 패드가 화면 안에 보이지 않음 ' + JSON.stringify(shown));
  let moved = false;
  for (const dir of ['1,0', '0,1', '-1,0', '0,-1', '1,1', '-1,1', '1,-1', '-1,-1']) {
    const before = await s.page.evaluate(() => { const p = __MANRU_QA_UI__.state().player; return p.x + ',' + p.y });
    await s.page.tap(`#mobileControls .pad [data-move="${dir}"]`); await s.tick(400);
    const after = await s.page.evaluate(() => { const p = __MANRU_QA_UI__.state().player; return p.x + ',' + p.y });
    if (after !== before) { moved = true; break }
  }
  assert.ok(moved, '방향 패드를 눌러도 움직이지 않음');
  await s.close(); await tablet.close();
  const pc = await openSession(browser, path.resolve('dist-qa'), { seed: 3 });
  await startRun(pc, 'swordsman'); await dismissModals(pc);
  const pcPad = await pc.page.evaluate(() => getComputedStyle(document.querySelector('#mobileControls .pad')).display);
  assert.equal(pcPad, 'none', '마우스 PC 화면에 방향 패드가 보임');
  await pc.close();
  console.log('ok tablet-pad');
} finally { await browser.close(); }
