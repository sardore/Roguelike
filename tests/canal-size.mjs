// Run after npm run build:qa. 수로 서브던전: 2×2 구획으로 줄인 크기에서 정비소·잎막이 퍼즐방·열쇠까지 모두 생성된다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.cn={state:()=>state,go:branchTransition,dims:()=>[COLS,ROWS]};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
    const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed });
    await startRun(s, 'swordsman'); await dismissModals(s);
    const r = await s.page.evaluate(() => {
      const S = cn.state(); S.tutorialEntry60 = { completed: true };
      const ok = cn.go({ id: 'x', kind: 'branch', x: S.player.x, y: S.player.y, to: 'canal:1', arrival: 'up' });
      const T = cn.state(), ter = T.branchTerrain105;
      return { ok, ctx: T.branchContext105?.id, dims: cn.dims(), rooms: ter?.profile ? ter.districts.length : 0, puzzle: !!ter?.puzzle, reveals: ter?.reveals?.length || 0, key: !!T.keyPlan96, audit: ter?.audit?.ok ?? null };
    });
    assert.equal(r.ctx, 'canal', 'seed ' + seed + ': 수로 진입 실패 ' + JSON.stringify(r));
    assert.deepEqual(r.dims, [80, 49], 'seed ' + seed + ': 수로 크기 ' + JSON.stringify(r));
    assert.ok(r.rooms === 4 && r.puzzle && r.reveals >= 2 && r.key, 'seed ' + seed + ': 수로 구성 누락 ' + JSON.stringify(r));
    assert.deepEqual(s.errors, [], 'page errors ' + JSON.stringify(s.errors));
    await s.close();
  }
  console.log('ok canal-size');
} finally { await browser.close(); }
