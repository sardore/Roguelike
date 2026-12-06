// Deterministic browser harness. Math.random, crypto.randomUUID and the clock are
// fixed from outside the page, so no QA hook has to live in the shipped game code.
import { chromium } from 'playwright-core';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './server.mjs';

export const EPOCH = '2026-01-01T00:00:00Z';

export function sha(text) {
  return crypto.createHash('sha1').update(text).digest('hex');
}

function seedScript(seed) {
  let a = seed >>> 0;
  window.__rngCalls = 0;
  window.__reseed = (x) => { a = x >>> 0; };
  Math.random = () => {
    window.__rngCalls++;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // performance.timeOrigin depends on real navigation timing; tie the monotonic clock to the fake wall clock.
  const origin = Date.parse('2026-01-01T00:00:00Z');
  performance.now = () => Date.now() - origin;
  let u = 0;
  crypto.randomUUID = () => '00000000-0000-4000-8000-' + String(++u).padStart(12, '0');
}

// Screenshots must not depend on the machine's fonts. Chromium gets a fontconfig that sees only the
// bundled font (tests/fonts), and every generic family resolves to it.
function pinnedFontEnv() {
  const fonts = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manru-fontconfig-'));
  const family = (name) => `<alias binding="strong"><family>${name}</family><prefer><family>NanumGothic</family></prefer></alias>`;
  fs.writeFileSync(path.join(dir, 'fonts.conf'), `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${fonts}</dir>
  <cachedir>${path.join(dir, 'cache')}</cachedir>
  ${['sans-serif', 'serif', 'monospace', 'system-ui', 'ui-monospace', 'Georgia', 'Inter', 'Arial', 'Helvetica', 'Times New Roman', 'Courier New'].map(family).join('\n  ')}
</fontconfig>
`);
  return { ...process.env, FONTCONFIG_FILE: path.join(dir, 'fonts.conf') };
}

export async function launch() {
  const executablePath = process.env.MANRU_CHROMIUM || undefined;
  return chromium.launch({ executablePath, env: pinnedFontEnv() });
}

// root is a source directory, or {dir, entry} for a built page (dist/MANRU.html).
export async function openSession(browser, root, { seed = 1, viewport = { width: 1280, height: 800 }, mobile = false, storage = null, hash = '', query = '', context = null, init = null } = {}) {
  const { dir, entry } = typeof root === 'string' ? { dir: root, entry: '' } : root;
  const server = await serve(dir);
  const ctx = context || (await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 }));
  // A release build under test carries the live statistics address; nothing a test does may reach it.
  await ctx.route('https://script.google.com/**', (route) => route.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  await page.clock.install({ time: new Date(EPOCH) });
  await page.clock.pauseAt(new Date(Date.parse(EPOCH) + 1000));
  await page.addInitScript(seedScript, seed);
  if (init) await page.addInitScript(init);
  if (storage) {
    await page.addInitScript((entries) => {
      if (sessionStorage.getItem('__manru_test_seeded')) return;
      sessionStorage.setItem('__manru_test_seeded', '1');
      localStorage.clear();
      for (const [k, v] of entries) localStorage.setItem(k, v);
    }, storage);
  }
  await page.goto(server.url + entry + (query ? '?' + query : '') + (hash ? '#' + hash : ''));
  // Navigation lets a variable amount of fake time pass; re-anchor to a fixed instant.
  await page.clock.pauseAt(new Date(Date.parse(EPOCH) + 5000));
  await page.clock.runFor(1500);
  return {
    page,
    errors,
    async tick(ms = 300) { await page.clock.runFor(ms); },
    url: server.url + entry,
    async close() { if (!context) await ctx.close(); else await page.close(); await server.close(); },
  };
}

export async function dismissModals(s, times = 4) {
  for (let i = 0; i < times; i++) {
    await s.page.keyboard.press('Escape');
    await s.tick(250);
  }
}

export async function startRun(s, classId) {
  await s.page.evaluate(() => document.getElementById('nickAsk')?.remove()); // the name asked for at launch (a build with a statistics server)
  await s.page.click('#enterBtn');
  await s.tick(500);
  await s.page.click('#class-choice-' + classId);
  await s.tick(200);
  await s.page.click('#classStartBtn1001');
  await s.tick(3000);
  await dismissModals(s);
}

export async function snapshot(s) {
  return s.page.evaluate(() => {
    const env = window.__MANRU_RELEASE__.snapshot();
    if (!env) return null;
    delete env.savedAt;
    // The save's own write time is the wall clock (Date.now at autosave), which can land one millisecond apart between identical seeded runs.
    // How many saves a run made depends on when the debounced autosave found the page idle, not on the run itself.
    if (env.state) { delete env.state.saveWrittenAt1004; delete env.state.saveSeq1004; }
    return JSON.stringify(env);
  });
}

export async function storageDump(s) {
  // the debug log's events differ between the QA and the single-file build (spectate connect lines), so only its presence is compared;
  // the save's write time is the wall clock (see snapshot above) and its write count follows the autosave timing: blank both so identical
  // seeded runs dump identical text. That count also decides which of the two alternating slots holds the newer save, so the two slots
  // are listed in a fixed order of their contents rather than by key.
  const rows = await s.page.evaluate(() => Object.keys(localStorage).sort().map((k) => [k, k === 'manruDebugLog' ? '' : (globalThis.__MANRU_SAVE_CODEC__?.unpack(localStorage.getItem(k)) ?? localStorage.getItem(k)).replace(/"saveWrittenAt1004":\d+/g, '"saveWrittenAt1004":0').replace(/"saveSeq1004":\d+/g, '"saveSeq1004":0')]));
  const slots = ['manru1004_active_run', 'manru1004_active_run_shadow'], held = rows.filter(([k]) => slots.includes(k));
  if (held.length === 2) { const values = held.map(([, v]) => v).sort(); held[0][1] = values[0]; held[1][1] = values[1]; }
  return rows;
}
