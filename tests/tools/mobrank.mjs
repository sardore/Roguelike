// 몹 전투력 전수전 순위: 24층(기본) 배율의 몹을 디버그 전장에서 실제로 1대1로 붙여 승률로 순위를 매긴다.
// 사용: npm run build:qa 후  node tests/tools/mobrank.mjs [--floor=24] [--workers=4] [--limit=0] [--cap=600] [--out=경로.json]
// - 모든 쌍을 자리(A/B)를 바꿔 두 번씩 싸운다. 승률 = (승 + 0.5×무승부) / 전체 판수.
// - 한 판은 한쪽이 전멸하면 끝. cap 턴을 넘기거나 60턴 동안 양쪽 체력이 그대로면 무승부.
// - 몹 하나가 소환·부화시킨 몹은 같은 편으로 센다(디버그 전장 규칙 그대로).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from '../harness.mjs';

const arg = (name, dflt) => { const a = process.argv.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=')[1] : dflt };
const FLOOR = Number(arg('floor', 24)), WORKERS = Number(arg('workers', 4)), LIMIT = Number(arg('limit', 0)), CAP = Number(arg('cap', 600));
const REDO = arg('redo', '');
const FOCUS = arg('focus', '');
const OUT = arg('out', path.join(process.cwd(), 'mobrank-result.json'));
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const bridge = `globalThis.mr=(()=>{
 let catalog=null,pool=null;
 const area=()=>{for(let y=4;y<25;y++)for(let x=4;x<45;x++)setTerrainTile58(state.map,x,y,TT.FLOOR)};
 const quiet=()=>{debugBattleRender57=()=>{};debugBattleMessage57=()=>{};debugBattlePause57=()=>{}};
 const prep=()=>{catalog=debugBattleCatalog57();pool=catalog.map((e,i)=>({i,name:e.def.name,group:e.group,boss:!!(e.def.boss||e.group==='보스'),mini:!!e.def.miniBoss,fixture:!!e.def.combatFixture54,story:!!e.def.storyPhase992,hp:e.def.hp}))};
 const pondArea=()=>{for(let y=4;y<25;y++)for(let x=18;x<31;x++)setTerrainTile58(state.map,x,y,TT.WATER)};
 const reset=()=>{state.debugBattle57=true;state.monsters=[];state.tempFields=[];state.tempTerrain74=[];state.items=[];state.fields=[];area();OccupancyService.move(state.player,6,6);state.player.hp=state.player.maxHp=99999;const b=DEBUG_BATTLE57;b.open=true;b.winner=null;b.round=0;b.serial=0};
 const put=(entry,side,floor,anchor,serial)=>{const mon=debugBattleMonster57(entry,floor);Object.assign(mon,{debugSide57:side,debugId57:serial,debugFloor57:floor,alerted:true,hidden:false,mimicDormant105:false,spawnProvenance57:'debug-battle',rewardPolicy57:{xp:false,kills:false,drops:false}});setEntityFaction57(mon,side==='A'?'player':'hostile');
  let best=null;for(let y=5;y<24;y++)for(let x=5;x<44;x++){if(!PlacementService.canPlaceEntity(mon,x,y))continue;const d=Math.hypot(x-anchor.x,y-anchor.y);if(!best||d<best.d)best={x,y,d}}
  if(!best)return null;mon.x=best.x;mon.y=best.y;OccupancyService.addMonster(mon);return mon};
 return{
  init:()=>{prep();quiet();return pool},
  duel:(i,j,floor,cap)=>{reset();let a=put(catalog[i],'A',floor,{x:14,y:14},1),b=put(catalog[j],'B',floor,{x:24,y:14},2);
   // 물속에서만 사는 몹이 끼면 아레나 가운데에 못을 만들고 다시 둔다(육지 몹은 못가에서 맞붙는다)
   if(!a||!b){reset();pondArea();a=put(catalog[i],'A',floor,{x:14,y:14},1);b=put(catalog[j],'B',floor,{x:24,y:14},2)}
   if(!a||!b)return{w:'X',rounds:0};
   const B=DEBUG_BATTLE57;let last=-1,idle=0,w='D';
   const hp=()=>state.monsters.reduce((s,m)=>s+Math.max(0,m.hp||0),0);
   for(let r=0;r<cap&&!B.winner;r++){debugBattleRound57();const h=hp();if(h===last){if(++idle>=60)break}else{idle=0;last=h}}
   if(B.winner==='A 진영 승리')w='A';else if(B.winner==='B 진영 승리')w='B';
   return{w,rounds:B.round}}
 }})();`;
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();

// 한 페이지에서 오래 이어 돌리면 판 사이에 상태가 쌓여 결과가 흔들린다(처음 돌렸을 때 천수 아수라가 단독 실행보다 크게 낮게 나왔다).
// 그래서 SEG판마다 새 페이지를 열어 처음 상태에서 다시 시작한다.
const SEG = Number(arg('seg', 150));
async function worker(id, pairs, report) {
  const out = [];
  for (let base = 0; base < pairs.length; base += SEG) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
    const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 100 + id });
    s.page.on('pageerror', () => {});
    await startRun(s, 'swordsman'); await dismissModals(s);
    await s.page.evaluate(() => mr.init());
    const seg = pairs.slice(base, base + SEG);
    for (let k = 0; k < seg.length; k += 25) {
      const part = seg.slice(k, k + 25);
      const res = await s.page.evaluate(([part, floor, cap]) => part.map(([i, j]) => { try { return mr.duel(i, j, floor, cap) } catch (e) { return { w: 'E', err: String(e && e.message || e).slice(0, 120) } } }), [part, FLOOR, CAP]);
      res.forEach((r, n) => out.push({ i: part[n][0], j: part[n][1], ...r }));
      report(out.length);
    }
    await ctx.close();
  }
  return out;
}

try {
  // 목록은 한 번 열어서 얻는다.
  const probeCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await probeCtx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const probe = await openSession(browser, path.join(repo, 'dist-qa'), { context: probeCtx, seed: 99 });
  await startRun(probe, 'swordsman'); await dismissModals(probe);
  const pool = (await probe.page.evaluate(() => mr.init())).filter(m => !m.fixture && !m.story && m.hp > 0);
  await probeCtx.close();
  const list = LIMIT ? pool.slice(0, LIMIT) : pool;
  console.log(`몹 ${list.length}종 · ${FLOOR}층 · 쌍 ${list.length * (list.length - 1)}판(자리 교대 포함)`);
  let keep = [];
  const pairs = []; if (REDO) { const prev = JSON.parse(fs.readFileSync(REDO, 'utf8')); keep = prev.results.filter(r => r.w !== 'E' && r.w !== 'X'); for (const r of prev.results) if (r.w === 'E' || r.w === 'X') pairs.push([r.i, r.j]) } else for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) { pairs.push([list[a].i, list[b].i]); pairs.push([list[b].i, list[a].i]) }
  if (FOCUS) { const idx = new Set(list.filter(m => m.name === FOCUS).map(m => m.i)); for (let n = pairs.length - 1; n >= 0; n--) if (!idx.has(pairs[n][0]) && !idx.has(pairs[n][1])) pairs.splice(n, 1) }
  // 한 일꾼에 몰리지 않게 섞어 나눈다(긴 싸움이 한쪽에 쏠리지 않도록).
  const shards = Array.from({ length: WORKERS }, () => []); pairs.forEach((p, n) => shards[(n * 7919) % WORKERS].push(p));
  const t0 = Date.now(); const done = Array(WORKERS).fill(0);
  const tick = setInterval(() => { const n = done.reduce((a, b) => a + b, 0); console.log(`진행 ${n}/${pairs.length} (${Math.round(100 * n / pairs.length)}%) · ${Math.round((Date.now() - t0) / 1000)}초`) }, 60000);
  const results = [...keep, ...(await Promise.all(shards.map((p, id) => worker(id, p, n => { done[id] = n })))).flat()];
  clearInterval(tick);
  const byIdx = new Map(list.map(m => [m.i, { ...m, w: 0, d: 0, l: 0, n: 0, rounds: 0 }]));
  const err = results.filter(r => r.w === 'E' || r.w === 'X').length;
  for (const r of results) {
    if (r.w === 'E' || r.w === 'X') continue;
    const A = byIdx.get(r.i), B = byIdx.get(r.j);
    A.n++; B.n++; A.rounds += r.rounds; B.rounds += r.rounds;
    if (r.w === 'A') { A.w++; B.l++ } else if (r.w === 'B') { B.w++; A.l++ } else { A.d++; B.d++ }
  }
  const rank = [...byIdx.values()].map(m => ({ ...m, rate: m.n ? (m.w + m.d / 2) / m.n : 0 })).sort((a, b) => b.rate - a.rate);
  // 잡몹끼리: 보스·준보스가 아닌 몹끼리의 판만 다시 센다.
  const minor = new Map(rank.filter(m => !m.boss && !m.mini).map(m => [m.i, { name: m.name, group: m.group, w: 0, d: 0, n: 0 }]));
  for (const r of results) { if (r.w === 'E' || r.w === 'X') continue; const A = minor.get(r.i), B = minor.get(r.j); if (!A || !B) continue; A.n++; B.n++; if (r.w === 'A') A.w++; else if (r.w === 'B') B.w++; else { A.d++; B.d++ } }
  const minorRank = [...minor.values()].map(m => ({ ...m, rate: m.n ? (m.w + m.d / 2) / m.n : 0 })).sort((a, b) => b.rate - a.rate);
  fs.writeFileSync(OUT, JSON.stringify({ floor: FLOOR, cap: CAP, mobs: list.length, fights: results.length, errors: err, rank, minorRank, results }, null, 0));
  const pct = x => (100 * x).toFixed(2) + '%';
  console.log(`\n완료 · ${Math.round((Date.now() - t0) / 1000)}초 · 판 ${results.length} (오류 ${err})`);
  console.log('\n[전체 몹 TOP 10]'); rank.slice(0, 10).forEach((m, n) => console.log(`${n + 1}\t${m.name}\t${pct(m.rate)}\t(${m.w}승 ${m.d}무 ${m.l}패)`));
  console.log('\n[잡몹끼리 TOP 10]'); minorRank.slice(0, 10).forEach((m, n) => console.log(`${n + 1}\t${m.name}\t${pct(m.rate)}`));
  console.log('\n결과 파일: ' + OUT);
} catch (e) { console.log('ERR', e && e.stack || e) } finally { process.exit(0) }
