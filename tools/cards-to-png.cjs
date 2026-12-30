#!/usr/bin/env node
// 한 HTML 안에 카드(.card)를 여러 장 쌓아 두고, 카드마다 PNG 한 장씩 저장한다.
// 캐러셀·카드뉴스(4:5 1080×1350, 3:4 1242×1660, 1:1 1080×1080) 내보내기용.
//
// 쓰는 법:
//   node tools/cards-to-png.cjs <cards.html> <출력 폴더> [--selector .card] [--scale 1] [--wait 2000] [--card-wait 800] [--prefix card-]
//
// 카드 크기는 CSS가 정한다(예: .card{width:1080px;height:1350px}). 창 너비는 첫 카드 너비에 맞춘다.
// 카드 안 iframe(awesome-ai-viz 조각 등)과 웹 글꼴이 다 그려질 때까지 --wait 만큼 기다린다.
// 조각은 화면에 보일 때 그리기 시작하므로 카드마다 화면 안으로 스크롤한 뒤 --card-wait 만큼 더 기다린다.
// 실패한 요청과 페이지 오류를 출력한다(글꼴·CDN·조각 경로 누락 확인).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = { selector: '.card', scale: 1, wait: 2000, prefix: 'card-', 'card-wait': 800 };
const pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i];
  else pos.push(args[i]);
}
if (pos.length < 2) {
  console.error('Usage: node tools/cards-to-png.cjs <cards.html> <outdir> [--selector .card] [--scale 1] [--wait 2000] [--prefix card-]');
  process.exit(1);
}
const [input, outdir] = pos;
const url = /^https?:|^file:/.test(input) ? input : 'file://' + path.resolve(input);

(async () => {
  fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: Number(opt.scale) });
  page.on('requestfailed', (r) => console.log('request failed:', r.url()));
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  const w = await page.$eval(opt.selector, (el) => Math.ceil(el.getBoundingClientRect().width));
  await page.setViewportSize({ width: w, height: 1350 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(Number(opt.wait));
  const cards = await page.$$(opt.selector);
  for (let i = 0; i < cards.length; i++) {
    const file = path.join(outdir, `${opt.prefix}${String(i + 1).padStart(2, '0')}.png`);
    await cards[i].scrollIntoViewIfNeeded();
    await page.waitForTimeout(Number(opt['card-wait']));
    await cards[i].screenshot({ path: file });
    console.log('saved', file);
  }
  await browser.close();
})();
