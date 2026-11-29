// Run after npm run build:qa. 가시숲 2층 진행 속도 측정: 도착해서 세 번의 큰 건물(진액 두 번 + 계단)까지 걸리는 걸음 수를 내려갈 때·올라올 때 따로 잰다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tp={state:()=>state,build:buildBranch,TT,recenter:thornRecenter,run:thornRun,potion:(it,x,y)=>thornPotionThrow(it,x,y),relicOf:t=>RELICS.find(r=>r.thornTheme105===t),move:(x,y)=>OccupancyService.move(state.player,x,y),vis:()=>VisibilityService.compute()};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 2024 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message));
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [], down: [], up: [] };
    const st0 = tp.state(); st0.tutorialEntry60 = { completed: true }; st0.branchWorld105 = { version: 1, pages: {} };
    const SEE = 14, MAX = 9000;
    // a walker that knows only what lies within a short sight of it, goes for the nearest thing that moves the mark along, and otherwise heads out into the forest
    const walk = (dir, id) => {
      tp.state().runId984 = id; tp.state().branchWorld105 = { version: 1, pages: {} }; const world = tp.state().branchWorld105;
      tp.build('thorn', 2); let S = tp.state(); tp.run().dir = dir; // fresh page keeps its own start; the direction decides what the halls hold from the first rebuild on
      S.player.relic = { ...tp.relicOf(dir === 'up' ? 'web' : 'blood'), count: 1 }; tp.run().theme = dir === 'up' ? 'web' : 'blood';
      const chain = dir === 'up' ? { web: ['fungus', 'item'], fungus: ['blood', 'item'], blood: [null, 'bloodUp'] } : { blood: ['fungus', 'item'], fungus: ['web', 'item'], web: [null, 'down'] };
      let steps = 0, visits = 0; const log = [];
      const walkable = t => t === tp.TT.FLOOR || t === tp.TT.DOOR || t === tp.TT.OPEN_DOOR || t === tp.TT.PORTAL;
      const bfs = (S, from) => { const W = S.map[0].length, H = S.map.length, dist = new Int32Array(W * H).fill(-1), prev = new Int32Array(W * H).fill(-1), q = [from.y * W + from.x]; dist[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue; const n = ny * W + nx; if (dist[n] >= 0 || !walkable(S.map[ny][nx])) continue; dist[n] = dist[c] + 1; prev[n] = c; q.push(n) } } return { dist, prev, W } };
      while (steps < MAX) {
        S = tp.state(); const p = S.player, rel = p.relic?.thornTheme105, need = chain[rel];
        if (!need) { log.push('no-chain:' + rel); break }
        // anything worth going for within sight?
        const cands = []; const wantPotion = need[1] === 'item' ? need[0] : null;
        if (wantPotion) for (const it of S.items) if (it.thornPotion105 === wantPotion && S.seen.has(it.x + ',' + it.y)) cands.push({ x: it.x, y: it.y, it });
        if (need[1] !== 'item') for (const po of S.branchPortals105) if (po.id === need[1] && S.seen.has(po.x + ',' + po.y)) cands.push({ x: po.x, y: po.y, portal: po });
        const { dist, prev, W } = bfs(S, p); let goal = null, gd = 1e9;
        for (const c of cands) { const d = dist[c.y * W + c.x]; if (d >= 0 && d < gd) { gd = d; goal = c } }
        if (!goal) { // explore like a person would: the nearest reachable spot with unseen ground around it
          let best = -1, bd = 1e9; const H = S.map.length;
          for (let y = 3; y < H - 3; y += 2) for (let x = 3; x < W - 3; x += 2) { const d = dist[y * W + x]; if (d < 0 || d >= bd) continue; let unseen = 0; for (const [dx, dy] of [[7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]]) { if (!S.seen.has((x + dx) + ',' + (y + dy))) unseen++ } if (unseen >= 3) { bd = d; best = y * W + x } }
          if (best < 0) { log.push('nothing-unseen'); break } goal = { x: best % W, y: (best / W) | 0, explore: true } }
        // follow the path up to ten steps (rebuilds happen as we go), then look again
        const path = []; for (let c = goal.y * W + goal.x; c >= 0 && c !== p.y * W + p.x; c = prev[c]) path.push(c); path.reverse();
        for (const c of path.slice(0, goal.explore ? 12 : 10)) { const x = c % W, y = (c / W) | 0; tp.move(x, y); tp.vis(); steps++; S.turn++; S.floorTurn++; tp.recenter(); if (tp.state() !== S) { S = tp.state() } if (steps >= MAX) break; if (tp.state().player.x !== x || tp.state().player.y !== y) break }
        S = tp.state(); const q = S.player;
        if (goal.portal && q.x === goal.portal.x && q.y === goal.portal.y) { visits++; log.push('stairs@' + steps); return { steps, visits, log, done: true } }
        if (goal.it) { const hit = S.items.find(i => i.thornPotion105 === wantPotion && i.x === q.x && i.y === q.y); if (hit) { S.items.splice(S.items.indexOf(hit), 1); tp.potion({ ...hit, count: 1 }, q.x, q.y); visits++; log.push(rel + '->' + S.player.relic?.thornTheme105 + '@' + steps) } }
      }
      return { steps, visits, log, done: false };
    };
    try {
      for (let n = 0; n < 6; n++) { r.down.push(walk('down', 'pace-d' + n)); r.up.push(walk('up', 'pace-u' + n)) }
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 500)) }
    return r;
  });
  const summ = a => { const ok = a.filter(x => x.done).map(x => x.steps).sort((p, q) => p - q); return { runs: a.length, finished: ok.length, steps: ok, median: ok[Math.floor(ok.length / 2)] || null, max: ok[ok.length - 1] || null, logs: a.map(x => x.log.join(' ')) } };
  console.log(JSON.stringify({ fail: out.fail, down: summ(out.down), up: summ(out.up) }));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  console.log('thornpace: measured');
} finally { await browser.close(); }
