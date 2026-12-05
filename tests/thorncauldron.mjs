// Run after npm run build:qa. 가시숲 솥(불 연출·꺼진 솥·한 번뿐), 유해 드랍과 진액 제작, 전용 약병 외형, 큰 가시 함정
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.tc={state:()=>state,build:buildBranch,TT,open:openThornPot,V57:THORN_POT,COOK:V57,cookSel:thornPotBrew,panel:()=>document.getElementById("thornPot105"),known:isPotionKnownByPlayer,K:ensureKnowledge56,app:app56,proto:itemPrototype,give:giveItem,kill:killMonster,sp:(n,x,y)=>spawnNamed(n,{x,y},{placementMode:"exact"}),unlit:terrainUnlit105,spikeHaz:thornSpikeHazard,big:thornBigSpikeOrigin,phase:thornSpikePhase,throwFx:thornPotionThrow,brew:thornBrew,drink,advance:()=>globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,reason:"t"}),run:thornRun,potDef:k=>window.MANRU_POTIONS.find(p=>p.potionKind===k),bottle:thornBottleCanvas};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 91 });
  const errors = []; s.page.on('pageerror', e => errors.push(e.message)); s.page.on('console', c => { if (c.type() === 'error') console.log('CONSOLE', c.text().slice(0, 300)) });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = { fail: [] }; const st = tc.state(); st.tutorialEntry60 = { completed: true }; st.branchWorld105 = { version: 1, pages: {} }; st.runId984 = 'cauldron';
    try {
      const { TT } = tc; let lit = 0, unlit = 0, pots = [];
      for (let n = 0; n < 6; n++) { tc.build('thorn', 1); const S = tc.state(), T = S.branchTerrain105.thorn105;
        for (const key of Object.keys(T.cauldrons)) { const [x, y] = key.split(',').map(Number); if (S.map[y][x] !== TT.COOKPOT) r.fail.push('솥이 솥 칸이 아님'); if (tc.unlit(x, y)) unlit++; else lit++; pots.push({ x, y }) } }
      r.lit = lit; r.unlit = unlit;
      // a lit cauldron: open it with remains, brew once, and it is spent
      tc.build('thorn', 1); let S = tc.state(), T = S.branchTerrain105.thorn105;
      const key = Object.keys(T.cauldrons).find(q => { const [x, y] = q.split(',').map(Number); return !tc.unlit(x, y) });
      if (!key) { r.fail.push('불 켜진 솥 없음'); return r }
      const [cx, cy] = key.split(',').map(Number);
      { const spot = [[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy]) => ({ x: cx+dx, y: cy+dy })).find(q => S.map[q.y][q.x] === TT.FLOOR); if (spot) { S.player.x = spot.x; S.player.y = spot.y } }
      S.player.inventory = S.player.inventory.filter(i => i.type !== 'ingredient');
      for (const nm of ['쐐기 허물', '포자 줄기', '말벌 침', '개미 턱']) tc.give({ ...tc.proto(nm), count: 2 });
      r.opened = tc.open(cx, cy) !== false && tc.V57.open; r.cookingSheetClosed = !tc.COOK.cookOpen; { const pn = tc.panel(); r.ownPanel = !!pn && pn.classList.contains('show') && !pn.querySelector('#cookBookList57') && !/비방|조리 도감/.test(pn.textContent) }
      const inv = S.player.inventory; tc.V57.selected.clear(); inv.forEach((it, i) => { if (it.thornRemain105 && tc.V57.selected.size < 3) tc.V57.selected.set(i, it.name === '쐐기 허물' ? 2 : 1) }); const shed0 = inv.find(i => i.name === '쐐기 허물')?.count || 0;
      const before = inv.filter(i => i.type === 'potion').length; r.brewed = tc.cookSel(); r.used = T.cauldrons[key].used; r.shedLeft = (S.player.inventory.find(i => i.name === '쐐기 허물')?.count || 0); r.shed0 = shed0;
      r.gotPotion = S.player.inventory.filter(i => i.type === 'potion').length > before || S.player.inventory.some(i => i.type === 'potion' && /진액|비약|막걸리|물약|연막|정화|집중/.test(i.name) );
      tc.V57.open = false; const again = tc.open(cx, cy); r.denied = again === false;
      // vial looks: seven forest potions, seven different shapes of their own, shuffled per run
      const K = tc.K(), kinds = window.MANRU_POTIONS.filter(p => p.thornPotion105).map(p => p.potionKind); r.nKinds = kinds.length;
      const ids = kinds.map(k => K.potionMap[k]); r.distinct = new Set(ids).size; r.allThorn = ids.every(i => String(i).startsWith('thorn'));
      r.designs = kinds.map(k => tc.app({ type: 'potion', potionKind: k }).design).filter(Boolean).length;
      r.unknownBefore = kinds.some(k => !tc.known({ ...tc.potDef(k), count: 1 }));
      r.canvasOk = ['dots', 'stripes', 'waves', 'diamonds', 'swirl', 'checks', 'zigzag', 'rings', 'crosses'].every(d => tc.bottle(d, '#888', '#ccc').width === 32);
      // remains drop from the forest's own creatures
      let drops = 0; for (let i = 0; i < 80 && drops < 1; i++) { const m = tc.sp('모기', S.player.x + 1, S.player.y); if (!m) continue; const n0 = S.items.filter(q => q.thornRemain105).length; tc.kill(m); drops += S.items.filter(q => q.thornRemain105).length - n0 } r.drops = drops;
      // the same kind never comes out more than the cap allows over a whole run, and each one makes the next rarer
      tc.run().remains = {}; let dropped = 0; for (let i = 0; i < 160; i++) { const m = tc.sp('모기', S.player.x + 1, S.player.y); if (!m) continue; const n0 = S.items.filter(q => q.name === '말벌 침').reduce((a, q) => a + (q.count || 1), 0); tc.kill(m); dropped += S.items.filter(q => q.name === '말벌 침').reduce((a, q) => a + (q.count || 1), 0) - n0 }
      r.capDropped = dropped; r.capCount = tc.run().remains['말벌 침'] || 0;
      // brewing: the three marks' vials are very rare
      let marks = 0, forestV = 0; const sel = ['쐐기 허물', '말벌 침'].map(n => ({ item: { ...tc.proto(n), count: 1 } }));
      for (let i = 0; i < 600; i++) { const p = tc.brew(sel); if (/thorn_(blood|fungus|web)/.test(p.potionKind)) marks++; if (/^thorn_/.test(p.potionKind)) forestV++ } r.marks = marks; r.forestV = forestV;
      // more of one remain pulls much harder: four moth powders bring a mark's vial far more often than one moth powder with a wasp sting
      { const brewMarks = (sel) => { let m = 0; for (let i = 0; i < 800; i++) if (/thorn_(blood|fungus|web)/.test(tc.brew(sel).potionKind)) m++; return m };
        r.mothOne = brewMarks([{ item: { ...tc.proto('나방 가루'), count: 1 }, n: 1 }, { item: { ...tc.proto('말벌 침'), count: 1 }, n: 1 }]);
        r.mothFour = brewMarks([{ item: { ...tc.proto('나방 가루'), count: 4 }, n: 4 }]) }
      // the pot sheet: each press puts one more in, up to the stack, and a press past that takes the kind out
      { tc.give({ ...tc.proto('나방 가루'), count: 3 }); T.cauldrons[key].used = false; tc.V57.open = false; tc.open(cx, cy);
        const idx = S.player.inventory.findIndex(i => i.name === '나방 가루'), btn = () => tc.panel().querySelector(`[data-thornpot105="${idx}"]`);
        const seq = []; for (let i = 0; i < 4; i++) { btn().click(); seq.push(tc.V57.selected.get(idx) || 0) } r.pressSeq = seq.join(',');
        btn().click(); btn().click(); r.pressLabel = btn().textContent; tc.V57.open = false }
      // the glow vial goes off at once in holy light and stuns the drinker; the mud vial raises four earthen walls
      tc.build('thorn', 2); S = tc.state(); S.player.hp = 1e6; S.player.maxHp = 1e6; S.player.baseMaxHpPermanent = 1e6;
      { const foe = tc.sp('쐐기벌레', S.player.x + 1, S.player.y); if (foe) { foe.hp = foe.maxHp = 5000; const h0 = foe.hp; const g = { ...tc.potDef('thorn_glow'), count: 1 }; tc.give(g); tc.drink(S.player.inventory.find(i => i.potionKind === 'thorn_glow')); r.glowHit = h0 - foe.hp; r.glowStun = (S.status.stun || 0) > 0 || (S.player.stunned || 0) > 0; r.glowGone = !S.player.inventory.some(i => i.potionKind === 'thorn_glow') }
        const before = (S.tempFields || []).filter(f => f.kind === 'rootWall').length; tc.throwFx({ ...tc.potDef('thorn_mud'), count: 1 }, S.player.x + 3, S.player.y);
        const f = (tc.state().tempFields || []).filter(f => f.kind === 'rootWall'); r.mudField = f.length - before; r.mudCells = f.length ? f[f.length - 1].cells.length : 0; r.mudDmg = f.length ? f[f.length - 1].rootWall105.damage : 0; r.mudElem = f.length ? f[f.length - 1].rootWall105.element : '' }
      // great spike slabs exist, and fire harder
      tc.build('thorn', 1); S = tc.state(); let slabs = 0, found = null;
      for (let y = 1; y < S.map.length - 1; y++) for (let x = 1; x < S.map[0].length - 1; x++) { const o = tc.big(x, y); if (o && o.i === 0) { slabs++; found = found || { x, y } } }
      r.slabs = slabs; let small = 0; for (const sf of Object.values(S.branchTerrain105.surfaces)) if (sf === 'thornSpike') small++; r.smallSpikes = small;
    } catch (e) { r.fail.push(String(e && e.stack || e).slice(0, 400)) }
    return r;
  });
  console.log(JSON.stringify(out));
  assert.equal(out.fail.length, 0, out.fail.join('|'));
  assert.ok(out.lit > 0 && out.unlit > 0, '솥 중 일부는 불이 꺼진 채 생성 ' + out.lit + '/' + out.unlit);
  assert.ok(out.opened && out.cookingSheetClosed && out.ownPanel, '가시숲 솥은 조리창과 완전히 분리된 자기 창을 연다');
  assert.ok(out.brewed && out.used, '유해로 진액 제작');
  assert.ok(out.denied, '한 번 쓰면 솥 물이 사라져 다시 못 씀');
  assert.equal(out.nKinds, 9); assert.equal(out.distinct, 9, '전용 외형 7종이 서로 다름'); assert.ok(out.allThorn, '전용 외형만 사용'); assert.equal(out.designs, 9);
  assert.ok(out.unknownBefore, '전용 물약도 미감정에서 시작'); assert.ok(out.canvasOk);
  assert.ok(out.drops >= 1, '유해 드랍');
  assert.ok(out.glowHit > 0 && out.glowStun && out.glowGone, '발광 진액: 성광 피해·기절·소모 ' + out.glowHit + '/' + out.glowStun);
  assert.ok(out.mudField === 1 && out.mudCells >= 3 && out.mudDmg === 14 && out.mudElem === 'earth', '진흙 진액: 흙벽 ' + out.mudCells);
  assert.ok(out.slabs >= 1, '큰 가시 함정');
  assert.ok(out.capDropped <= 5 && out.capCount <= 5, '같은 유해는 한 판에 최대 5개 ' + out.capDropped + '/' + out.capCount);
  assert.ok(out.marks < out.forestV * 0.05, '핏빛·균사·거미 진액은 매우 드물다 ' + out.marks + '/' + out.forestV);
  assert.equal(out.shed0 - out.shedLeft, 2, '쐐기 허물 두 개를 넣으면 두 개가 빠진다');
  assert.ok(out.mothFour > out.mothOne * 1.6 && out.mothFour > 800 * 0.5, '나방 가루를 많이 넣으면 표식 진액이 크게 늘어난다 ' + out.mothOne + '→' + out.mothFour);
  assert.equal(out.pressSeq, '1,2,3,0', '누를 때마다 하나씩 더 넣고, 다 넣은 뒤 누르면 뺀다');
  assert.ok(/2\/3개/.test(out.pressLabel), '넣은 개수가 보인다 ' + out.pressLabel);
  assert.ok(out.forestV > 300, '진액이 나오는 경우가 많다 ' + out.forestV);
  assert.ok(out.smallSpikes > 30, '작은 가시 함정 빈도 ' + out.smallSpikes);
  assert.equal(errors.length, 0, errors.join('|'));
  console.log('thorncauldron: ok');
  await s.close();
} finally { await browser.close(); }
