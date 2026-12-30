#!/usr/bin/env node
// Screenshot an HTML file or URL with the preinstalled Playwright.
//
// Usage:
//   node tools/shot.cjs <file.html|url> <out.png> [--w 1280] [--h 720] [--scale 1]
//        [--wait 1500] [--query "?static=1"] [--keys "ArrowRight*3"] [--full]
//        [--pages N --out-pattern "out-%02d.png"]   (press ArrowRight between pages)
//
// Prints failed network requests and page errors so missing fonts/CDNs show up.
const { chromium } = require('playwright');
const path = require('path');

const args = process.argv.slice(2);
const opt = { w: 1280, h: 720, scale: 1, wait: 1500, query: '', keys: '', full: false, pages: 0, outPattern: '' };
const pos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--full') opt.full = true;
  else if (a.startsWith('--')) {
    const k = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    opt[k] = args[++i];
  } else pos.push(a);
}
if (pos.length < 2 && !opt.outPattern) {
  console.error('Usage: node tools/shot.cjs <file|url> <out.png> [options]');
  process.exit(1);
}
const target = /^https?:|^file:/.test(pos[0]) ? pos[0] : 'file://' + path.resolve(pos[0]);
const url = target + (opt.query || '');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +opt.w, height: +opt.h }, deviceScaleFactor: +opt.scale });
  const problems = new Set();
  page.on('requestfailed', r => problems.add('request failed: ' + r.url().slice(0, 120)));
  page.on('pageerror', e => problems.add('page error: ' + String(e.message).slice(0, 160)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(+opt.wait);
  if (opt.keys) {
    for (const part of opt.keys.split(',')) {
      const [key, n] = part.split('*');
      for (let i = 0; i < (+n || 1); i++) { await page.keyboard.press(key.trim()); await page.waitForTimeout(250); }
    }
    await page.waitForTimeout(+opt.wait);
  }
  if (+opt.pages > 0) {
    for (let i = 0; i < +opt.pages; i++) {
      const out = opt.outPattern.replace('%02d', String(i + 1).padStart(2, '0'));
      await page.screenshot({ path: out });
      console.log('saved', out);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(+opt.wait);
    }
  } else {
    await page.screenshot({ path: pos[1], fullPage: opt.full });
    console.log('saved', pos[1]);
  }
  if (problems.size) console.log([...problems].join('\n'));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
