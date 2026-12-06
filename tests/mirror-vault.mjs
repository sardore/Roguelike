// Run after npm run build:qa. 천면경탑 2층 유물창고: 창고가 도착 계단 가까이 서도 전용 유물 1개와 고급 유물 2개가 놓인다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.sp={state:()=>state,go:branchTransition};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  for (const seed of [1, 4]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
    const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed });
    await startRun(s, 'swordsman'); await dismissModals(s);
    const r = await s.page.evaluate(() => {
      const S = sp.state(); S.tutorialEntry60 = { completed: true }; S.player.hp = S.player.maxHp = 1e6;
      sp.go({ id: 'x', kind: 'branch', x: S.player.x, y: S.player.y, to: 'mirror:1', arrival: 'up' });
      sp.go(sp.state().branchPortals105.find(p => p.id === 'down'));
      const T = sp.state(), vault = T.branchTerrain105.mirror105.zones.join('').split('').filter(c => c === 'v').length;
      return { level: T.branchContext105?.level, vault, exclusive: T.items.filter(i => i.vaultOnly).length, prizes: T.items.filter(i => i.curseImmune991).length };
    });
    assert.equal(r.level, 2, 'seed ' + seed + ': 2층 진입 실패 ' + JSON.stringify(r));
    assert.ok(r.vault > 0, 'seed ' + seed + ': 유물창고 없음 ' + JSON.stringify(r));
    assert.ok(r.exclusive >= 1 && r.prizes >= 3, 'seed ' + seed + ': 유물창고에 유물이 놓이지 않음 ' + JSON.stringify(r));
    assert.deepEqual(s.errors, []);
    await s.close();
  }
  console.log('ok mirror-vault');
} finally { await browser.close(); }
