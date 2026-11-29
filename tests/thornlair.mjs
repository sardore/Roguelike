// Run after npm run build:qa. 가시숲 3층: 좁고 세로로 긴 굴, 아래쪽은 거미 구역(큰 가시 함정), 위쪽은 흙더미·굴(개미·지네·좁은 터널), 맨 위 보스방
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tl={state:()=>state,build:buildBranch,TT,zone:(x,y)=>thornZoneAt(x,y,state.branchTerrain105.thorn105),big:thornBigSpikeOrigin};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 313 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message)); s.page.on('console', c => { if (c.type() === 'error') console.log('CONSOLE', c.text().slice(0, 300)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [], builds: 0, minX: 999, maxX: 0, minY: 999, maxY: 0, mounds: 0, centi: 0, beasts: 0, bigSlabs: 0, nests: 0, earthWalls: 0, boss: 0, upperZone: true, lowerZone: true, floor3: 0, floor1: 0, upFloor: 0, lowFloor: 0 };
    const st = tl.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'lair';
    try {
      tl.build('thorn', 1); { const S = tl.state(); for (const row of S.map) for (const v of row) if (v === tl.TT.FLOOR) r.floor1++ }
      for (let n = 0; n < 4; n++) {
        tl.build('thorn', 3); r.builds++; const S = tl.state(), T = S.branchTerrain105.thorn105; let f = 0;
        for (let y = 0; y < S.map.length; y++) for (let x = 0; x < S.map[0].length; x++) if (S.map[y][x] === tl.TT.FLOOR) { f++; if ((x < 36 || x > 84) && (r.out ||= []).length < 12) r.out.push(x + ',' + y + ':' + S.branchTerrain105.surfaces[x + ',' + y]); r.minX = Math.min(r.minX, x); r.maxX = Math.max(r.maxX, x); r.minY = Math.min(r.minY, y); r.maxY = Math.max(r.maxY, y); if (y < 72) r.upFloor++; else r.lowFloor++; const o = tl.big(x, y); if (o && o.i === 0) r.bigSlabs++ }
        r.floor3 = Math.max(r.floor3, f);
        for (const sf of Object.values(S.branchTerrain105.surfaces)) if (sf === 'earthWall') r.earthWalls++;
        r.mounds += S.monsters.filter(m => /개미굴$/.test(m.name)).length; r.centi += S.monsters.filter(m => m.name === '지네').length; r.beasts += S.monsters.filter(m => m.name === '토맥 괴수').length;
        r.boss += S.monsters.filter(m => m.name === '큰사마귀').length; r.nests += T.nests.length;
        for (let y = 30; y < 66; y += 7) if (tl.zone(60, y) !== 5) r.upperZone = false; for (let y = 82; y < 110; y += 7) if (tl.zone(60, y) !== 3) r.lowerZone = false;
        // upper stretch must be real tunnels: most floor there lies in tunnels one or two cells wide
        let narrow = 0, upper = 0; for (let y = 38; y < 70; y++) for (let x = 38; x < 83; x++) if (S.map[y][x] === tl.TT.FLOOR) { upper++; const w = (S.map[y][x - 1] === tl.TT.FLOOR) + (S.map[y][x + 1] === tl.TT.FLOOR) + (S.map[y - 1][x] === tl.TT.FLOOR) + (S.map[y + 1][x] === tl.TT.FLOOR); if (w <= 2) narrow++ }
        r.narrowShare = Math.round(100 * narrow / Math.max(1, upper));
      }
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.minX >= 36 && out.maxX <= 84, `폭이 좁은 띠 ${out.minX}~${out.maxX}`);
  assert.ok(out.maxY - out.minY >= 85, '세로로 긺 ' + (out.maxY - out.minY));
  assert.ok(out.floor3 < out.floor1, `3층이 1층보다 작다 ${out.floor3}/${out.floor1}`);
  assert.ok(out.upperZone && out.lowerZone, '위는 흙 테마, 아래는 거미 테마');
  assert.ok(out.bigSlabs >= 4 * 20, '큰 가시 함정 도배 ' + out.bigSlabs);
  assert.ok(out.mounds >= 4 * 8 && out.centi >= 4 * 8, `개미굴·지네 ${out.mounds}/${out.centi}`);
  assert.ok(out.beasts >= 1 && out.beasts <= 4 * 3, '토맥 괴수는 드물게 ' + out.beasts);
  assert.equal(out.boss, 4); assert.ok(out.nests >= 4 * 3, '말벌나무 굴 ' + out.nests);
  assert.ok(out.earthWalls > 4 * 1500, '굴 벽');
  assert.ok(out.narrowShare >= 65, '좁은 터널이 대부분 ' + out.narrowShare);
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornlair: ok');
} finally { await browser.close(); }
