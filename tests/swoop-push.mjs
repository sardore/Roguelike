// Run after npm run build:qa. 공허 가오리의 급강하: 붙어서 적중하면 대상을 1칸만 밀친다(일반 공격의 밀치기와 겹쳐 2칸 밀리지 않는다).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.sw={state:()=>state,TT,mon:n=>{const m=scaledMonster(MONSTERS.find(d=>d.name===n),22);globalThis.__MANRU_AI61__.configure(m);return m},add:m=>OccupancyService.addMonster(m),special:m=>globalThis.__MANRU_AI61__.special(m)};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 41 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = sw.state(), p = S.player, TT = sw.TT, pushes = [];
    p.hp = p.maxHp = 1e6; p.eva = 0; p.baseEva = 0;
    for (let tries = 0; tries < 40 && pushes.length < 5; tries++) {
      for (const m of S.monsters) m.hp = 0; S.monsters = S.monsters.filter(m => m.hp > 0);
      const cx = 30, cy = 20; for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 12; x <= cx + 12; x++) S.map[y][x] = TT.FLOOR;
      p.x = cx; p.y = cy; const m = sw.mon('공허 가오리'); m.x = cx + 3; m.y = cy; m.alerted = true; m.stunned = 0; sw.add(m);
      const phase = (m.x * 3 + m.y * 5) % 7; while (S.floorTurn % 5 !== phase % 5) S.floorTurn++;
      const hp = p.hp; sw.special(m);
      if (p.hp < hp) pushes.push(Math.max(Math.abs(p.x - cx), Math.abs(p.y - cy)));
    }
    return { pushes };
  });
  assert.ok(out.pushes.length > 0, '급강하가 한 번도 적중하지 않음 ' + JSON.stringify(out));
  assert.ok(out.pushes.every(d => d === 1), '급강하 적중 시 1칸이 아니라 밀림 ' + JSON.stringify(out.pushes));
  console.log('ok swoop-push', JSON.stringify(out));
  await s.close();
} finally { await browser.close(); }
