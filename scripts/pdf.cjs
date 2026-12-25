// 덱을 슬라이드마다 한 쪽인 PDF로 내보낸다. 글자는 선택하고 검색할 수 있다.
const fs = require('node:fs');
const path = require('node:path');
const { LABEL, openDeck, cli } = require('./lib.cjs');

async function exportPdf(browser, deck, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${deck.name}.pdf`);
  const { page, problems } = await openDeck(browser, deck.file, '?view=print');
  try {
    await page.waitForSelector('.pdf-page');
    await page.waitForLoadState('networkidle');
    const pages = await page.locator('.pdf-page').count();
    await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    return { file, pages, problems };
  } finally {
    await page.close();
  }
}

async function run(browser, deck, out) {
  const { file, pages, problems } = await exportPdf(browser, deck, out);
  console.log(`${deck.name}: ${pages}쪽. ${file}`);
  for (const p of problems) console.log(`  ${LABEL[p.kind]}: ${p.text}`);
  return problems.length === 0;
}

module.exports = { exportPdf };
if (require.main === module) cli(run);
