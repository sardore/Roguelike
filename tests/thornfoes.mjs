// Run after npm run build:qa. 가시숲: 테마(구역)마다 자주 나오는 적이 다르다
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tf={state:()=>state,build:buildBranch,recenter:thornRecenter,run:thornRun,zone:(x,y)=>thornZoneAt(x,y,state.branchTerrain105.thorn105),F1:THORN_FOES1,F2:THORN_FOES2,relicOf:t=>RELICS.find(r=>r.thornTheme105===t)};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 515 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [], L1: {}, L2: {} }; const st = tf.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'foes';
    const tally = (into, S) => { for (const m of S.monsters) { if (!m.branch105) continue; const z = tf.zone(m.x, m.y); (into[z] ||= {})[m.name] = (into[z][m.name] || 0) + 1 } };
    try {
      for (let n = 0; n < 6; n++) { tf.build('thorn', 1); tally(r.L1, tf.state()) }
      for (const theme of ['blood', 'fungus', 'web', 'thorn', 'rot']) { tf.build('thorn', 2); tf.state().player.relic = { ...tf.relicOf(theme), count: 1 }; tally(r.L2, tf.state()); for (let n = 0; n < 5; n++) { tf.recenter(true); tally(r.L2, tf.state()) } }
      r.F1 = tf.F1; r.F2 = tf.F2;
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify({ fail: out.fail, L1: out.L1, L2: out.L2 }));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  // in each theme the four commonest kinds of its table are clearly over-represented among what stands there (a flat spread over the ~13 kinds would give about 0.31), and the tables differ from one another
  const check = (label, tally, tables) => { for (const [z, table] of Object.entries(tables)) { const t = tally[z]; if (!t) continue; const total = Object.values(t).reduce((a, v) => a + v, 0); if (total < 25) continue; const top = Object.entries(table).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]); const share = top.reduce((a, n) => a + (t[n] || 0), 0) / total; assert.ok(share >= 0.40, `${label} 테마 ${z}: 대표 적이 고르게 퍼진 경우(약 0.31)보다 뚜렷이 많음 ${share.toFixed(2)} ${JSON.stringify(t)}`) } };
  check('1층', out.L1, out.F1); check('2층', out.L2, out.F2);
  const sig = z => Object.entries(out.F2[z]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]).join();
  assert.equal(new Set([0, 1, 2, 3, 4].map(sig)).size, 5, '다섯 테마의 대표 적 구성이 모두 다르다');
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thornfoes: ok');
} finally { await browser.close(); }
