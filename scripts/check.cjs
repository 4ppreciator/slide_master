// 모든 슬라이드를 캡처하고 글자 넘침, 겹침, 빠진 파일을 찾는다.
const fs = require('node:fs');
const path = require('node:path');
const { openDeck, cli } = require('./lib.cjs');

const LABEL = {
  outside: '화면 가장자리를 벗어난 글자',
  overflow: '상자 밖으로 넘친 글자',
  overlap: '서로 겹친 글자',
  missing: '불러오지 못한 파일',
  external: '인터넷이 필요한 파일',
  script: '스크립트 오류',
};

/** 브라우저 안에서 실행된다. 지금 보이는 슬라이드의 글자 위치를 잰다. */
function inspectSlide() {
  const EDGE = { left: 40, top: 40, right: 1880, bottom: 1008 }; // 아래쪽은 쪽 번호 자리까지 비운다
  const slide = Reveal.getCurrentSlide();
  const origin = slide.getBoundingClientRect();
  const problems = [];

  // 글자를 가장 가까운 블록 요소별로 모은다.
  const blocks = new Map();
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.data.trim()) continue;
    if (!node.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let block = node.parentElement;
    while (block !== slide && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    if (rects.length) blocks.set(block, [...(blocks.get(block) ?? []), ...rects]);
  }

  const label = (block) => block.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);
  const isBox = (el) => {
    const s = getComputedStyle(el);
    return (
      !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) ||
      s.backgroundImage !== 'none' ||
      parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth) > 0 ||
      s.overflowY !== 'visible'
    );
  };

  for (const [block, rects] of blocks) {
    if (
      rects.some(
        (r) =>
          r.left - origin.left < EDGE.left ||
          r.top - origin.top < EDGE.top ||
          r.right - origin.left > EDGE.right ||
          r.bottom - origin.top > EDGE.bottom,
      )
    ) {
      problems.push({ kind: 'outside', text: label(block) });
    }
    for (let el = block; el !== slide; el = el.parentElement) {
      if (!isBox(el)) continue;
      const box = el.getBoundingClientRect();
      const over = (r) =>
        Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom) > r.height * 0.15;
      if (rects.some(over)) {
        problems.push({ kind: 'overflow', text: label(block) });
        break;
      }
    }
  }

  const list = [...blocks];
  list.forEach(([a, aRects], i) => {
    for (const [b, bRects] of list.slice(i + 1)) {
      const hit = aRects.some((p) =>
        bRects.some((q) => {
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
          const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          return w > 4 && h > Math.min(p.height, q.height) * 0.25;
        }),
      );
      if (hit) problems.push({ kind: 'overlap', text: `${label(a)} / ${label(b)}` });
    }
  });
  return problems;
}

async function checkDeck(browser, deck, outDir) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const { page, problems: loading } = await openDeck(browser, deck.file);
  const problems = [];
  try {
    const slides = await page.evaluate(() => {
      Reveal.configure({ transition: 'none' });
      return Reveal.getSlides().length;
    });
    for (let i = 0; i < slides; i++) {
      await page.evaluate((index) => {
        const { h, v } = Reveal.getIndices(Reveal.getSlides()[index]);
        Reveal.slide(h, v);
        while (Reveal.availableFragments().next) Reveal.nextFragment();
        document.getAnimations().forEach((a) => a.effect.getComputedTiming().endTime < Infinity && a.finish());
      }, i);
      await page.waitForLoadState('networkidle');
      const found = await page.evaluate(inspectSlide);
      problems.push(...found.map((p) => ({ slide: i + 1, ...p })));
      const number = String(i + 1).padStart(2, '0');
      await page.screenshot({ path: path.join(outDir, `${number}.png`) });
    }
    return { slides, problems: [...loading, ...problems] };
  } finally {
    await page.close();
  }
}

async function run(browser, deck, out, log = console.log) {
  const dir = path.join(out, deck.name);
  const { slides, problems } = await checkDeck(browser, deck, dir);
  log(`${deck.name}: ${slides}장, 문제 ${problems.length}개. 캡처: ${dir}`);
  for (const p of problems) log(`  ${p.slide ? `${p.slide}번 ` : ''}${LABEL[p.kind]}: ${p.text}`);
  return problems.length === 0;
}

module.exports = { checkDeck, run };
if (require.main === module) cli(run);
