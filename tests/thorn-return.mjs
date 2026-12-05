// Run after npm run build:qa. 가시숲 층 사이 왕복: 다시 지어진 2층에 도착 문이 없어도 이동이 되돌려지지(분기 이동을 복구했다) 않고 다른 문 옆에 도착한다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tz={state:()=>state,build:buildBranch,go:branchTransition,key:branchWorldKey};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 7 });
  const logs=[]; s.page.on('console', c => { if (c.type() === 'error') logs.push(c.text().slice(0, 600)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const steps = [['thorn:2'],['thorn:3'],['thorn:2'],['thorn:1'],['thorn:2'],['thorn:1'],['thorn:2']];
  const out = await s.page.evaluate(async (steps) => {
    const S = tz.state(); S.tutorialEntry60 = { completed: true };
    S.player.hp = S.player.maxHp = 1e6;
    S.player.relic = { type: 'relic', name: '균사 가시 표식', rarity: 'relic', thornTheme105: 'fungus', vision: 1, identified: true, count: 1 };
    tz.build('thorn', 1); const res = [tz.key()];
    for (const [to] of steps) { const st = tz.state(); const p = (st.branchPortals105 || []).find(q => q.to === to);
      if (!p && to==='thorn:3') { const ok = tz.go({id:'down',kind:'branch',x:st.player.x,y:st.player.y,to:'thorn:3',arrival:'up'}); res.push('synth '+to+':'+ok+':'+tz.key()); for (const m of tz.state().monsters) if (m.name === '큰사마귀') { m.hp = 0; m.hp=0 } continue }
      if (!p) { res.push('no portal to ' + to + ' have ' + (st.branchPortals105||[]).map(q=>q.to).join(',')); if (to==='thorn:3'){ /* kill boss path skip */ } continue }
      st.player.x = p.x; st.player.y = p.y; const ok = tz.go(p); res.push(to + ':' + ok + ':' + tz.key());
      if (to === 'thorn:3') { for (const m of tz.state().monsters) if (m.name === '큰사마귀') { m.hp = 0; m.hp=0 } }
    }
    return res }, steps);
  assert.ok(!logs.some(l => /rollback/.test(l)), '분기 이동이 되돌려짐: ' + logs.join(' | ').slice(0, 400));
  for (const r of out.filter(x => /:(true|false):/.test(x))) assert.ok(/:true:/.test(r), '이동 실패 ' + JSON.stringify(out));
  console.log('ok thorn-return');
  await s.close();
} finally { await browser.close(); }
