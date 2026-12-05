// Run after npm run build:qa. 가시숲 표식을 유물로 끼고 있다가 죽으면: 표식이 사라지고, 해로운 상태가 씻기고, 체력 절반으로 되살아나 판이 이어진다.
// 대가로 착용 중인 장비 두 개(저주받을 수 있는 것)가 저주받는다.
// 표식이 없으면(이미 한 번 쓴 뒤) 그대로 죽는다. 표식을 행낭에만 들고 있으면 막아 주지 않는다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const browser = await launch();
try {
  const s = await openSession(browser, path.resolve('dist-qa'), { seed: 5 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const kill = by => s.page.evaluate(by => { const st = __MANRU_QA_UI__.state(); st.player.hp = 0; __MANRU_QA_SPECTATE__.die(by); return { dead: !!st.dead, hp: st.player.hp, max: st.player.maxHp, relic: st.player.relic?.name || null, illness: st.status.illness || 0, cursed: ['weapon', 'armor', 'cloak', 'trinket'].filter(k => st.player[k]?.curse991).length } }, by);
  const mark = { type: 'relic', name: '가시 표식', rarity: 'relic', thornTheme105: 'thorn', vision: 1, identified: true, count: 1 };
  // the starting gear is made clean (curse-free and able to take one), so two worn pieces can be chosen for the curse
  const clean = await s.page.evaluate(m => { const st = __MANRU_QA_UI__.state(), p = st.player; p.relic = { ...m }; st.status.illness = 3;
    for (const k of ['weapon', 'armor', 'cloak', 'trinket']) if (p[k]) { delete p[k].curse991; delete p[k].curseActive991; p[k].curseImmune991 = false; delete p[k].curseImmune }
    return ['weapon', 'armor', 'cloak', 'trinket'].filter(k => p[k]).length }, mark);
  assert.ok(clean >= 2, `시험할 착용 장비가 모자람 (${clean})`);
  const first = await kill('시험 타격');
  assert.equal(first.dead, false, '표식을 끼고 죽었는데 판이 끝남');
  assert.equal(first.relic, null, '부활한 뒤에도 표식이 남아 있음');
  assert.equal(first.hp, Math.ceil(first.max * .5), `체력이 절반이 아님 (${first.hp}/${first.max})`);
  assert.equal(first.illness, 0, '해로운 상태(중병)가 남아 있음');
  assert.equal(first.cursed, Math.min(2, clean), `저주받은 착용 장비 수가 다름 (${first.cursed}, 착용 ${clean})`);
  await s.tick(300);
  // a fall into the void or onto lava, with the mark worn: the fall is taken as a ward takes it (the result is 'ward', the run goes on);
  // out of the void the wearer may stand in it for a while, off lava the wearer is put on the nearest firm ground
  for (const kind of ['void', 'lava']) {
    const r = await s.page.evaluate(([kind, m]) => {
      const st = __MANRU_QA_UI__.state(), p = st.player, hz = window.__MANRU_HAZARD_CORE__;
      let t = 0; while (t < 400 && hz.kind(t) !== kind) t++;
      p.hp = p.maxHp; p.relic = { ...m }; const was = st.map[p.y][p.x]; st.map[p.y][p.x] = t;
      const out = hz.standing(p, 'test'), here = hz.kind(st.map[p.y][p.x]);
      if (kind === 'void') st.map[p.y][p.x] = was;
      return { t, out, dead: !!st.dead, relic: p.relic?.name || null, here, hp: p.hp };
    }, [kind, mark]);
    assert.ok(r.t < 400, `${kind} 칸을 찾지 못함`);
    assert.equal(r.dead, false, `${kind}: 표식을 끼고 떨어졌는데 판이 끝남 ${JSON.stringify(r)}`);
    assert.equal(r.out, 'ward', `${kind}: 표식이 막은 추락의 결과가 'ward'가 아님 ${JSON.stringify(r)}`);
    assert.equal(r.relic, null, `${kind}: 표식이 남아 있음`);
    if (kind === 'lava') assert.equal(r.here, null, `용암에서 되살아났는데 아직 용암 위에 있음 ${JSON.stringify(r)}`);
    await s.tick(300);
  }
  await s.page.evaluate(m => { const st = __MANRU_QA_UI__.state(); st.player.inventory.push({ ...m }) }, mark);
  const second = await kill('시험 타격');
  assert.equal(second.dead, true, '표식을 끼지 않았는데(행낭에만 있음) 죽지 않음');
  await s.close();
} finally { await browser.close() }
console.log('ok thorn-mark-revive');
