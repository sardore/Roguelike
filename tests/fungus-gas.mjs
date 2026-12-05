// Run after npm run build:qa. 균사 진액을 던지면 떨어진 자리 5×5에 독·실명·환각 가스 중 두 가지가 무작위로 퍼진다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.fg={state:()=>state,TT,throwVial:thornPotionThrow,potions:()=>window.MANRU_POTIONS};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 29 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = fg.state(), p = S.player, TT = fg.TT;
    let c = null;
    for (let y = 4; y < S.map.length - 4 && !c; y++) for (let x = 4; x < S.map[0].length - 4 && !c; x++) {
      let ok = Math.hypot(x - p.x, y - p.y) > 6; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) if (S.monsters.some(m => m.x === x + dx && m.y === y + dy)) ok = false;
      if (ok) c = { x, y } }
    if (!c) return { none: true };
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) S.map[c.y + dy][c.x + dx] = TT.FLOOR; // a clear 5×5 patch to throw into
    const vial = { ...fg.potions().find(v => v.potionKind === 'thorn_fungus'), count: 1 };
    fg.throwVial(vial, c.x, c.y);
    const gas = (S.jarGasFields57 || []).filter(f => f.x === c.x && f.y === c.y);
    return { kinds: gas.map(f => f.status57).sort(), cells: Math.max(...gas.map(f => f.cells.length)) };
  });
  assert.ok(!out.none, '시험할 빈 칸을 찾지 못함');
  assert.equal(out.kinds.length, 2, '가스가 두 가지가 아님 ' + JSON.stringify(out));
  assert.ok(out.kinds.every(k => ['blind', 'drunk', 'poison'].includes(k)) && new Set(out.kinds).size === 2, '가스 종류가 잘못됨 ' + JSON.stringify(out));
  assert.ok(out.cells >= 25, '가스가 5×5로 퍼지지 않음 ' + JSON.stringify(out));
  console.log('ok fungus-gas', JSON.stringify(out));
  await s.close();
} finally { await browser.close(); }
