// Run after npm run build:qa. 조사 쪽지 귀퉁이 넘기기: 조금 끌다 놓으면 귀퉁이가 제자리로 돌아오고 쪽지는 열려 있다.
// 멀리 끌어 놓으면 접힌 선이 플레이어가 끈 방향 그대로 계속 넘어가(정해진 춤 동작 없이) 쪽지가 화면 밖으로 나가고, 그 끝에 쪽지가 닫힌다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 5 }), errors = [];
  s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const open = () => s.page.evaluate(() => { const st = __MANRU_QA_UI__.state(); if (!st.story992.collected.includes('dispatch')) st.story992.collected.push('dispatch'); return __MANRU_STORY992__.open('dispatch') });
  const isOpen = () => s.page.evaluate(() => document.getElementById('storyModal992').classList.contains('open'));
  const fold = () => s.page.evaluate(() => { const cs = getComputedStyle(document.getElementById('storyModalBody992')); return { ang: parseFloat(cs.getPropertyValue('--peelAng')), cut: parseFloat(cs.getPropertyValue('--peelCut')) } });
  const drag = async (steps, dx, dy) => {
    const g = await s.page.evaluate(() => { const r = document.querySelector('.storyPeelGrip992').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
    await s.page.mouse.move(g.x, g.y); await s.page.mouse.down();
    for (let i = 1; i <= steps; i++) { await s.page.mouse.move(g.x + dx * i, g.y + dy * i); await s.tick(16) }
  };
  assert.ok(await open(), '쪽지를 열지 못했다');
  // the sheet is centred and its flap lies on it
  const box = await s.page.evaluate(() => { const a = document.querySelector('.storyPaper992').getBoundingClientRect(), h = document.getElementById('storyModalBody992').getBoundingClientRect(); return { a: [a.x, a.width], h: [h.x, h.width], vw: innerWidth } });
  assert.deepEqual(box.a, box.h, '쪽지와 넘김 그림의 틀이 어긋남');
  assert.ok(Math.abs(box.a[0] + box.a[1] / 2 - box.vw / 2) < 2, '쪽지가 가운데에 있지 않음');
  await drag(3, -12, 8); await s.page.mouse.up(); await s.tick(100);
  await s.page.evaluate(() => document.getAnimations().forEach(a => a.finish())); await s.tick(100);
  assert.ok(await isOpen(), '조금 끌다 놓았는데 쪽지가 닫힘');
  // a long pull down and to the left: while it turns on, the fold keeps the player's direction and only moves further
  await drag(16, -26, 16);
  const pulled = await fold(), want = (Math.atan2(-26, -16) * 180 / Math.PI + 360) % 360;
  assert.ok(Math.abs(pulled.ang - want) < 4, `접힌 방향이 끈 방향과 다름 (${pulled.ang} / ${want})`);
  await s.page.mouse.up(); await s.tick(16);
  // the harness's clock does not run CSS transitions on its own, so step the turn by hand: a third of the way, then to its end
  const turn = at => s.page.evaluate(at => { const a = document.getAnimations().find(a => a.transitionProperty === '--peelCut'); if (!a) return false; if (at === 'end') a.finish(); else a.currentTime = a.effect.getComputedTiming().duration * at; return true }, at);
  assert.ok(await turn(1 / 3), '놓은 뒤 넘기는 움직임이 없음');
  const turning = await fold();
  assert.ok(Math.abs(turning.ang - pulled.ang) < .5, `놓은 뒤 넘기는 방향이 바뀜 (${pulled.ang} → ${turning.ang})`);
  assert.ok(turning.cut > pulled.cut, '놓은 뒤 계속 넘어가지 않음');
  // the end of a transition is announced on the next rendered frame, so render one
  await turn('end'); await s.page.screenshot(); await s.tick(100);
  assert.ok(!(await isOpen()), '넘긴 뒤 쪽지가 닫히지 않음');
  assert.deepEqual(errors, []);
  await s.close();
} finally { await browser.close() }
console.log('ok story-peel');
