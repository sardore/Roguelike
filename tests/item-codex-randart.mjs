// Run after npm run build:qa. 아이템 도감: 런에서 만든 장신구(랜덤 유물)는 외형과 능력치까지 기록되어 정보창에 나온다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.cx={state:()=>state,make:makeRandart,codex:ItemCodex};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 9 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const r = await s.page.evaluate(() => {
    const run = cx.state();
    const it = cx.make('trinket', 5, { premium: true });
    cx.codex.record(run, it);
    const [, raw] = cx.codex.change(run, '');
    const entry = JSON.parse(raw).entries.find(([id]) => id === 'trinket:' + it.name)?.[1];
    return { name: it.name, entry, art: !!it.art };
  });
  assert.ok(r.entry, '랜덤 장신구가 도감에 기록되지 않음 ' + JSON.stringify(r));
  assert.ok(r.art && r.entry.art, '외형이 기록되지 않음 ' + JSON.stringify(r.entry));
  assert.equal(r.entry.tier, 5, '등급이 기록되지 않음 ' + JSON.stringify(r.entry));
  assert.deepEqual(s.errors, []);
  await s.close();
  console.log('ok item-codex-randart');
} finally { await browser.close(); }
