// Run after npm run build:qa. 가시숲 진액은 모두 한 칸에 3개까지 겹친다. 큰 방 보상으로 놓인 진액(보상 표시가 붙은 것)도 솥에서 만든 진액과 같은 칸에 겹친다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.vs={state:()=>state,add:addInventoryItem,limit:itemStackLimit,potions:()=>window.MANRU_POTIONS};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 31 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const S = vs.state(), p = S.player, vials = vs.potions().filter(v => v.thornPotion105), r = { limits: {} };
    for (const v of vials) r.limits[v.name] = vs.limit({ ...v, count: 1 });
    p.inventory = p.inventory.filter(i => !i.thornPotion105);
    const def = vials.find(v => v.potionKind === 'thorn_fungus');
    vs.add({ ...structuredClone(def), count: 1 }); // brewed in a cauldron
    vs.add({ ...structuredClone(def), count: 1, thornRewardFor105: 'big-3', thornRewardKey105: 'down:1' }); // laid out as a hall's reward
    vs.add({ ...structuredClone(def), count: 1, thornRewardFor105: 'big-7', thornRewardKey105: 'down:0' });
    vs.add({ ...structuredClone(def), count: 1 }); // a fourth: a new stack
    r.stacks = p.inventory.filter(i => i.potionKind === 'thorn_fungus').map(i => i.count);
    return r;
  });
  for (const [n, l] of Object.entries(out.limits)) assert.equal(l, 3, n + '의 겹침 한도가 3이 아님 ' + JSON.stringify(out.limits));
  assert.deepEqual(out.stacks, [3, 1], '보상 진액이 만든 진액과 겹치지 않음 ' + JSON.stringify(out));
  console.log('ok vial-stack');
  await s.close();
} finally { await browser.close(); }
