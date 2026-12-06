// Run after npm run build:qa. 가시숲 2층 큰 방의 진액 보상: 그 진액을 이미 2개 이상 들고 있으면 진액 대신 숯을 놓는다.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleGame, QA_MARKER } from '../tools/lib/game.mjs';
import { launch, openSession, startRun, dismissModals } from './harness.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bridge = 'globalThis.hr={state:()=>state,build:buildBranch,run:thornRun,potions:()=>window.MANRU_POTIONS};';
const runtime = assembleGame(path.join(repo, 'src')).text.replace(QA_MARKER, fs.readFileSync(path.join(repo, 'src/qa/qa.js'), 'utf8') + '\n' + bridge);
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/scripts/10-runtime.js', r => r.fulfill({ contentType: 'text/javascript', body: runtime }));
  const s = await openSession(browser, path.join(repo, 'dist-qa'), { context: ctx, seed: 43 });
  await startRun(s, 'swordsman'); await dismissModals(s);
  const out = await s.page.evaluate(() => {
    const r = {}, fungus = hr.potions().find(v => v.thornPotion105 === 'fungus');
    for (const held of [0, 2]) {
      const S = hr.state(), p = S.player; S.tutorialEntry60 = { completed: true };
      p.relic = { type: 'relic', name: '핏빛 가시 표식', rarity: 'relic', thornTheme105: 'blood', identified: true, count: 1 };
      p.inventory = p.inventory.filter(i => !i.thornPotion105); if (held) p.inventory.push({ ...structuredClone(fungus), count: held });
      hr.run().dir = 'down'; hr.build('thorn', 2);
      const rewards = hr.state().items.filter(i => i.thornRewardFor105);
      r[held] = { fungus: rewards.filter(i => i.thornPotion105 === 'fungus').length, coal: rewards.filter(i => i.foodKind === 'charcoal').length };
    }
    return r;
  });
  assert.ok(out[0].fungus > 0 && out[0].coal === 0, '균사 진액이 없을 때는 보상이 균사 진액이어야 함 ' + JSON.stringify(out));
  assert.ok(out[2].fungus === 0 && out[2].coal > 0, '균사 진액을 2개 들고 있으면 보상이 숯이어야 함 ' + JSON.stringify(out));
  console.log('ok hall-reward-charcoal', JSON.stringify(out));
  await s.close();
} finally { await browser.close(); }
