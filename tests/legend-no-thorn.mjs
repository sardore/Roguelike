// Run after npm run build:qa. 전설 던전에는 가시숲 진액이 놓이지 않는다(보너스 방의 약은 소회복 비약).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.lg={state:()=>state,walk:walkPortal46,back:walkReturn46,regen:f=>__MANRU_RELEASE__.regen(f)};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 11 });
  const logs=[]; s.page.on('console', c => { if (c.type() === 'error') logs.push(c.text().slice(0, 300)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const ids = globalThis.__MANRU_LEGEND47__.defs().map(d => d.id), res = [];
    for (const id of ids) for (const f of [6]) { try { lg.regen(f); const S = lg.state(); S.player.hp = S.player.maxHp = 1e6; const r = lg.walk(id); const S2 = lg.state(); if (!S2.artifactDungeon46) { res.push(id + '@' + f + ': not entered'); continue }
        const bad = [...(S2.items || []), ...(S2.monsters || []).flatMap(m => m.inventory || [])].filter(i => i?.thornPotion105 || /진액/.test(i?.name || ''));
        if (bad.length) res.push(id + '@' + f + ': ' + bad.map(b => b.name).join(','));
        if ((S2.items || []).some(i => i.potionKind === 'heal_small')) res.push('heal');
        lg.back() } catch (e) { res.push(id + '@' + f + ' err ' + String(e).slice(0, 120)) } }
    return { n: ids.length, res } });
  assert.ok(!out.res.some(r => /진액/.test(r)), '전설 던전에 진액이 놓임 ' + JSON.stringify(out.res));
  assert.ok(out.res.includes('heal'), '보너스 방의 소회복 비약이 없음 ' + JSON.stringify(out.res));
  console.log('ok legend-no-thorn');
  await s.close();
} finally { await browser.close(); }
