const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { findDecks, openDeck } = require('../scripts/lib.cjs');
const { checkDeck } = require('../scripts/check.cjs');
const { exportPdf } = require('../scripts/pdf.cjs');

const root = path.join(__dirname, 'fixtures');
let browser;
let out;

before(async () => {
  browser = await chromium.launch();
  out = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-'));
});
after(async () => {
  await browser.close();
  fs.rmSync(out, { recursive: true });
});

for (const [name, pages] of [
  ['정상 덱', 3],
  ['fragment', 1],
  ['outside', 2],
]) {
  test(`${name} 덱: 슬라이드마다 16:9 한 쪽, 모두 ${pages}쪽`, async () => {
    const [deck] = findDecks(root, [name]);
    const result = await exportPdf(browser, deck, out);
    assert.deepEqual(result, { file: path.join(out, `${name}.pdf`), pages, problems: [] });
    const raw = fs.readFileSync(result.file, 'latin1');
    const boxes = [...raw.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/g)];
    assert.equal(boxes.length, pages);
    for (const [, w, h] of boxes) assert.ok(Math.abs(w / h - 16 / 9) < 0.01, `${w}x${h}`);
  });
}

test('빠진 이미지가 있으면 PDF를 만들되 알려준다', async () => {
  const [deck] = findDecks(root, ['missing']);
  const { file, problems } = await exportPdf(browser, deck, out);
  assert.ok(fs.existsSync(file));
  assert.equal(problems.length, 1);
  assert.match(problems[0].text, /없는그림\.png/);
});

/** 브라우저 안에서 실행된다. 두 PNG에서 눈에 띄게 다른 픽셀의 비율. */
async function differentPixels(images) {
  const [a, b] = await Promise.all(
    images.map(async (base64) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
      const context = new OffscreenCanvas(1920, 1080).getContext('2d');
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, 1920, 1080).data;
    }),
  );
  let count = 0;
  for (let i = 0; i < a.length; i += 4) {
    if ([0, 1, 2].some((c) => Math.abs(a[i + c] - b[i + c]) > 48)) count++;
  }
  return count / (a.length / 4);
}

test('PDF용 화면이 발표 화면과 똑같이 그려진다', async () => {
  const [deck] = findDecks(path.join(__dirname, '..'), ['sample']);
  const dir = path.join(out, 'screen');
  const { slides } = await checkDeck(browser, deck, dir);
  const { page } = await openDeck(browser, deck.file, '?view=print');
  await page.waitForSelector('.pdf-page');
  const different = [];
  for (let i = 0; i < slides; i++) {
    const print = await page.locator('.pdf-page').nth(i).screenshot();
    const screen = fs.readFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}.png`));
    const ratio = await page.evaluate(differentPixels, [print.toString('base64'), screen.toString('base64')]);
    if (ratio > 0.005) different.push(`${i + 1}번 ${(ratio * 100).toFixed(1)}%`);
  }
  await page.close();
  assert.deepEqual(different, []);
});
