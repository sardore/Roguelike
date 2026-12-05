// Run after npm run build:qa. 창 테두리 공통 규칙: 열 수 있는 창마다(PC·모바일) 테두리가 있는 창(.uiFrame.major/.minor)은
// 테두리 그림이 그려지고, 창 안쪽에 걸친 나무 부분만 실제 테두리 두께(--frame-wood - --frame-out)이며, 내용을 그 안에서 자른다
// (overflow가 visible이 아니다). 그래서 창 안의 어떤 내용도 테두리 위에 그려질 수 없다. 창 바탕은 불투명해서 뒤의 게임이 비치지 않고,
// 창 밖으로 나온 테두리까지 화면 안에 있다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch(), root = path.resolve('dist-qa'), bad = [], seen = new Set();
// a window that is shut by sliding it off screen (the drawer) is not open
const audit = (s, where) => s.page.evaluate(where => [...document.querySelectorAll('.uiFrame.major,.uiFrame.minor')].filter(e => { const r = e.getBoundingClientRect(); return e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight }).map(e => {
  // custom properties come back as written (calc(...)), so measure them as lengths
  const len = v => { const i = document.createElement('i'); i.style.cssText = `position:absolute;width:var(${v})`; e.append(i); const w = i.getBoundingClientRect().width; i.remove(); return w };
  const cs = getComputedStyle(e), out = len('--frame-out'), want = len('--frame-wood') - out;
  const name = e.id || e.className.split(' ')[0], widths = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(cs[`border${k}Width`]));
  const problems = [];
  if (!cs.borderImageSource.startsWith('url(')) problems.push('테두리 그림 없음');
  if (!(want > 0) || widths.some(w => Math.abs(w - want) > .5)) problems.push(`테두리 두께 ${widths.join('/')} (규칙 ${want})`);
  if (cs.overflowX === 'visible' || cs.overflowY === 'visible') problems.push('내용을 자르지 않음(overflow:visible)');
  // the ground is opaque: a solid background colour, or a background image whose colours are all opaque
  const alpha = c => { const m = c.match(/rgba?\(([^)]*)\)/); const v = m ? m[1].split(/[ ,/]+/).filter(Boolean) : []; return v.length > 3 ? parseFloat(v[3]) : 1 };
  const layers = cs.backgroundImage === 'none' ? [] : cs.backgroundImage.split(/,(?![^()]*\))/);
  const solidImage = layers.some(l => /gradient/.test(l) && !/transparent/.test(l) && (l.match(/rgba?\([^)]*\)/g) || []).every(c => alpha(c) >= 1));
  if (alpha(cs.backgroundColor) < 1 && !solidImage) problems.push(`바탕이 비침 (${cs.backgroundColor})`);
  // the whole frame, including the part standing outside the window, stays on screen
  const r = e.getBoundingClientRect();
  const cut = [r.left - out < -.5 && '왼쪽', r.top - out < -.5 && '위', r.right + out > innerWidth + .5 && '오른쪽', r.bottom + out > innerHeight + .5 && '아래'].filter(Boolean);
  if (cut.length) problems.push(`테두리가 화면 밖으로 잘림 (${cut.join('·')})`);
  return { name, where, problems };
}), where);
const windows = [['기술 강화', { type: 'OPEN_MARTIAL' }], ['기술 빠른창', { type: 'TOGGLE_SKILL_QUICK' }], ['도움말', { type: 'TOGGLE_HELP' }], ['설정', { type: 'TOGGLE_RELEASE' }], ['행낭', { type: 'TOGGLE_INVENTORY' }], ['지도', { type: 'OPEN_MAP' }], ['서랍', { type: 'OPEN_MOBILE_DRAWER' }]];
try {
  for (const mobile of [false, true]) {
    const s = await openSession(browser, root, { seed: 5, mobile, viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 } }), form = mobile ? '모바일' : 'PC';
    for (const [label, open] of [['랭킹판', () => __MANRU_QA_STATS__.api.open('rank')], ['플레이 기록', () => __MANRU_QA_STATS__.api.open()]]) {
      await s.page.evaluate(open); await s.tick(500);
      for (const r of await audit(s, `${form} ${label}`)) { seen.add(r.name); if (r.problems.length) bad.push(r) }
      await s.page.evaluate(() => __MANRU_QA_STATS__.api.close()); await s.tick(300);
    }
    await startRun(s, 'swordsman'); await dismissModals(s);
    for (const [label, cmd] of windows) {
      await s.page.evaluate(cmd => { __MANRU_QA_UI__.state().player.skillPoints = 2; __MANRU_QA_UI__.input({ source: 'test', ...cmd }) }, cmd); await s.tick(900);
      for (const r of await audit(s, `${form} ${label}`)) { seen.add(r.name); if (r.problems.length) bad.push(r) }
      await s.page.evaluate(() => { for (let i = 0; i < 3; i++) __MANRU_QA_UI__.input({ source: 'test', type: 'MODAL_CANCEL' }); document.getElementById('skillQuick991')?.classList.remove('open') }); await s.tick(300);
    }
    await s.close?.();
  }
} finally { await browser.close() }
console.log('테두리 창', [...seen].join(', '));
for (const r of bad) console.log('규칙 위반', r.where, r.name, r.problems.join(' · '));
assert.ok(seen.size >= 5, `테두리 창을 충분히 열지 못했다 (${seen.size})`);
assert.deepEqual(bad, [], '테두리 공통 규칙 위반');
console.log('ok ui-frames');
