// Run after npm run build:qa. 사마귀 낫: 사거리 끝에서 벤 적이 체력이 깎인 상태여도 대각선 낫질 폭발이 터진다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.ms={state:()=>state,hit:mantisScytheHit,spawn:(n,p)=>spawnNamed(n,p,{placementMode:"exact"}),range:()=>weaponRange(state.player),FLOOR:TT.FLOOR};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 11 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const r = await s.page.evaluate(() => {
    const S = ms.state(), p = S.player, w = globalThis.__MANRU_LEGEND47__.defs().find(d => d.id === 'mantis_scythe');
    p.weapon = { ...structuredClone(w), type: 'weapon', count: 1, artifactId46: 'mantis_scythe', legendaryWeapon47: true, artifactWeapon46: true, identified: true };
    p.x = 30; p.y = 20; const reach = ms.range(), out = {};
    // open floor around a spot: the struck one at the end of reach, a bystander on the blast's diagonal
    const tx = p.x + reach, ty = p.y;
    for (let y = ty - 3; y <= ty + 3; y++) for (let x = p.x - 1; x <= tx + 3; x++) if (S.map[y]?.[x] != null) S.map[y][x] = ms.FLOOR;
    S.monsters.length = 0;
    const target = ms.spawn('쐐기벌레', { x: tx, y: ty }), by = ms.spawn('쐐기벌레', { x: tx + 1, y: ty + 1 });
    target.hp = Math.max(1, Math.floor(target.maxHp / 2)); by.hp = by.maxHp = 500;
    const before = by.hp;
    ms.hit(target, { x: tx, y: ty }, target.hp, reach, p.weapon);
    out.hurt = before - by.hp; out.reach = reach;
    return out;
  });
  assert.ok(r.hurt > 0, '체력이 깎인 적을 사거리 끝에서 베어도 낫질 폭발이 터져야 함 ' + JSON.stringify(r));
  assert.deepEqual(s.errors, []);
  console.log('ok mantis-scythe');
  await s.close();
} finally { await browser.close(); }
