const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { findDecks } = require('../scripts/lib.cjs');
const { checkDeck } = require('../scripts/check.cjs');

test('샘플 덱은 여섯 레이아웃을 모두 보여주고 문제가 없다', async () => {
  const [deck] = findDecks(path.join(__dirname, '..'), ['sample']);
  const html = fs.readFileSync(deck.file, 'utf8');
  for (const layout of ['cover', 'divider', 'content', 'compare', 'figure', 'chart']) {
    assert.match(html, new RegExp(`<section class="${layout}"`));
  }
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-'));
  const browser = await chromium.launch();
  try {
    assert.deepEqual((await checkDeck(browser, deck, out)).problems, []);
  } finally {
    await browser.close();
    fs.rmSync(out, { recursive: true });
  }
});
