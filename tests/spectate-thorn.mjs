// Run after npm run build:qa. 관전 화면에도 가시숲의 나무와 장식이 보인다: 관전자에게 보내는 맵 정보가 본 칸에 선 나무(칸 중앙에 놓여 좌표가 소수인 것)를 빼먹지 않는다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.sp={state:()=>state,go:branchTransition,project:()=>Spectate.project()};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 3 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = {};
    for (const lv of [1, 2]) {
      const S = sp.state(); S.tutorialEntry60 = { completed: true }; S.player.hp = S.player.maxHp = 1e6;
      sp.go({ id: 'x', kind: 'branch', x: S.player.x, y: S.player.y, to: 'thorn:' + lv, arrival: lv === 1 ? 'thorn' : 'down' });
      const T = sp.state().branchTerrain105.thorn105, seen = sp.state().seen;
      for (const f of T.forest) seen.add(Math.floor(f.x) + ',' + Math.floor(f.y)); // the host has seen every tree
      for (const key of Object.keys(T.deco)) seen.add(key);
      const P = sp.project().set.branchTerrain105?.thorn105 || {};
      r[lv] = { forest: T.forest.length, sentForest: (P.forest || []).length, deco: Object.keys(T.deco).length, sentDeco: Object.keys(P.deco || {}).length };
    }
    return r;
  });
  for (const lv of ['1', '2']) {
    assert.ok(out[lv].forest > 0 && out[lv].sentForest === out[lv].forest, lv + '층: 본 나무가 관전자에게 가지 않음 ' + JSON.stringify(out));
    assert.ok(out[lv].deco > 0 && out[lv].sentDeco === out[lv].deco, lv + '층: 본 장식이 관전자에게 가지 않음 ' + JSON.stringify(out));
  }
  console.log('ok spectate-thorn');
  await s.close();
} finally { await browser.close(); }
