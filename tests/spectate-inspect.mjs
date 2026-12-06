// Run after npm run build:qa. 관전: 천면경탑의 탑 높이(탑 계획)가 관전자에게 가고, 맵을 길게 누르면 매번 살펴보기 창이 열린다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.sp={state:()=>state,go:branchTransition,S:Spectate};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 5 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const host = await s.page.evaluate(() => {
    const S = sp.state(); S.tutorialEntry60 = { completed: true }; S.player.hp = S.player.maxHp = 1e6;
    sp.go({ id: 'x', kind: 'branch', x: S.player.x, y: S.player.y, to: 'mirror:1', arrival: 'up' });
    const rafts = (sp.state().rafts || []).filter(r => r.mirrorRaft105); for (const r of rafts) sp.state().seen.add(r.x + ',' + r.y); // the host has seen the moving platforms
    const frame = sp.S.diff(sp.S.project(), null);
    window.__frame = frame;
    return { rafts: rafts.length, sentRafts: (frame.set.rafts || []).filter(r => r.mirrorRaft105).length, ctx: sp.state().branchContext105?.id, towers: frame.set.branchWorld105?.mirror105?.towers?.length || 0, real: sp.state().branchWorld105?.mirror105?.towers?.length || 0 };
  });
  assert.equal(host.ctx, 'mirror', '천면경탑 진입 실패 ' + JSON.stringify(host));
  assert.ok(host.real > 0 && host.towers === host.real, '관전 프레임에 탑 계획이 없음 ' + JSON.stringify(host));
  assert.ok(host.rafts > 0 && host.sentRafts === host.rafts, '관전 프레임에 이동 발판이 없음 ' + JSON.stringify(host));
  await s.page.evaluate(() => { sp.S.applyFrame({ kind: 'full', seq: 1, frame: window.__frame }); });
  await s.tick(400);
  const viewer = await s.page.evaluate(() => ({ spectator: !!sp.state().spectator, towers: sp.state().branchWorld105?.mirror105?.towers?.length || 0 }));
  assert.ok(viewer.spectator && viewer.towers === host.real, '관전자 화면에 탑 계획이 없음 ' + JSON.stringify(viewer));
  const box = await s.page.locator('#game').boundingBox();
  const cdp = await ctx.newCDPSession(s.page);
  const opened = [];
  for (let i = 0; i < 4; i++) {
    const x = box.x + box.width * (0.35 + 0.1 * i), y = box.y + box.height * 0.5;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await s.tick(700);
    opened.push(await s.page.evaluate(() => !!document.getElementById('mobileInspect')?.classList.contains('open')));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await s.page.evaluate(() => document.getElementById('mobileInspect')?.classList.remove('open'));
    await s.tick(300);
  }
  assert.deepEqual(opened, [true, true, true, true], '관전 중 길게 누르기가 살펴보기를 열지 않음 ' + JSON.stringify(opened));
  assert.deepEqual(s.errors, [], 'page errors ' + JSON.stringify(s.errors));
  console.log('ok spectate-inspect');
  await s.close();
} finally { await browser.close(); }
