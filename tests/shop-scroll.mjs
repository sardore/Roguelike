// Run after npm run build:qa. 상인의 물품 판매 창(행낭이 길 때)은 테두리 안에서 스크롤된다(PC·모바일).
// 창 테두리 공통 규칙은 내용을 테두리에서 자르기만 하고, 스스로 스크롤하는 창(overflow:auto)은 막지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  for (const mobile of [false, true]) {
    const s = await openSession(browser, path.resolve('dist-qa'), { seed: 6060, mobile, viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 } }), form = mobile ? '모바일' : 'PC';
    await startRun(s, 'wanderer'); await dismissModals(s);
    const shop = await s.page.evaluate(() => { window.__MANRU_RELEASE__.regen(5); const st = window.__MANRU_QA_UI__.state(); st.bossDefeated = true; window.__MANRU_SPECIAL_FLOORS60__.qa.descend(); return !!st.shopIntermission?.active });
    assert.ok(shop, `${form}: 상인 쉼터에 들어가지 못함`);
    await s.tick(400);
    await dismissModals(s);
    // a long bag: copies of what is carried, then stand by the merchant and step into it (bumping it opens the sale)
    let opened = false;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      await s.page.evaluate(([dx, dy]) => {
        const st = window.__MANRU_QA_UI__.state(), p = st.player, m = st.neutralInteractables58.find(n => n.kind === 'merchant'), base = p.inventory.filter(i => i);
        while (p.inventory.length < 18) p.inventory.push(structuredClone(base[p.inventory.length % base.length]));
        p.x = m.x + dx; p.y = m.y + dy;
      }, [dx, dy]);
      await s.tick(400);
      opened = await s.page.evaluate(([dx, dy]) => { window.__MANRU_QA_SPECTATE__.move(-dx, -dy); return document.getElementById('shop58')?.classList.contains('open') || false }, [dx, dy]);
      if (opened) break;
    }
    assert.ok(opened === true, `${form}: 물품 판매 창이 열리지 않음 ${JSON.stringify(opened)}`);
    await s.tick(300);
    const r = await s.page.evaluate(() => { const box = document.querySelector('#shop58 .shopSheet58'), list = document.querySelector('#shop58 .shopStock58'); const before = box.scrollTop; box.scrollTop = box.scrollHeight; return { list: !!list, grid: list && getComputedStyle(list).display, overflow: getComputedStyle(box).overflowY, tall: box.scrollHeight > box.clientHeight + 4, moved: box.scrollTop - before } });
    assert.ok(r.list && r.grid === 'grid', `${form}: 판매 목록 칸(.shopStock58)이 없음 ${JSON.stringify(r)}`);
    assert.ok(r.tall, `${form}: 판매 목록이 창보다 길지 않아 시험이 안 됨 ${JSON.stringify(r)}`);
    assert.ok(r.overflow === 'auto' && r.moved > 0, `${form}: 판매 목록이 스크롤되지 않음 ${JSON.stringify(r)}`);
    await s.close();
  }
} finally { await browser.close() }
console.log('ok shop-scroll');
