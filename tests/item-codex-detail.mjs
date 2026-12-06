// Run after npm run build:qa. 아이템 도감: 발견한 물품을 누르면 정보창이 열리고, 미발견 물품은 열리지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, openSession } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await launch();
try {
  for (const mobile of [false, true]) {
    const s = await openSession(browser, path.join(repo, 'dist-qa'), { seed: 3, mobile, viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 } });
    await s.page.evaluate(() => localStorage.setItem('manruItemCodex', JSON.stringify({ version: 1, entries: [['potion:heal_small', { type: 'potion', name: '소회복 비약', desc: '' }], ['trinket:백면 연화 노리개', { type: 'trinket', name: '백면 연화 노리개', desc: '' }]] })));
    await s.page.reload(); await s.tick(800);
    await s.page.click('#itemCodexBtn'); await s.tick(300);
    const found = s.page.locator('#itemCodexList li:not([data-locked])').first();
    assert.equal(await s.page.locator('#itemCodexList li:not([data-locked])').count() >= 1, true, '발견한 물품이 목록에 없음');
    await found.click(); await s.tick(300);
    const r = await s.page.evaluate(() => ({ open: document.getElementById('itemCodexDetail').open, name: document.getElementById('itemCodexDetailName').textContent, body: document.getElementById('itemCodexDetailBody').textContent.trim().length }));
    assert.ok(r.open && r.name && r.body > 0, (mobile ? '모바일' : 'PC') + ': 도감 정보창이 열리지 않음 ' + JSON.stringify(r));
    await s.page.click('#itemCodexDetailClose'); await s.tick(200);
    await s.page.locator('#itemCodexList li:not([data-locked])', { hasText: '백면 연화 노리개' }).click(); await s.tick(300);
    const charm = await s.page.evaluate(() => document.getElementById('itemCodexDetailBody').textContent);
    for (const part of ['6턴마다 HP +1', '수류 저항', '요행']) assert.ok(charm.includes(part), '장신구 정보창에 ' + part + ' 없음: ' + charm);
    await s.page.click('#itemCodexDetailClose'); await s.tick(200);
    assert.equal(await s.page.evaluate(() => document.getElementById('itemCodexDetail').open), false, '정보창이 닫히지 않음');
    await s.page.locator('#itemCodexList li[data-locked]').first().click(); await s.tick(200);
    assert.equal(await s.page.evaluate(() => document.getElementById('itemCodexDetail').open), false, '미발견 물품이 정보창을 엶');
    assert.deepEqual(s.errors, [], 'page errors ' + JSON.stringify(s.errors));
    await s.close();
  }
  console.log('ok item-codex-detail');
} finally { await browser.close(); }
