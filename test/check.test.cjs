const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { findDecks } = require('../scripts/lib.cjs');
const { checkDeck, run } = require('../scripts/check.cjs');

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

async function check(name) {
  const [deck] = findDecks(root, [name]);
  return checkDeck(browser, deck, path.join(out, name));
}

test('정상 덱: 세로 묶음까지 세고, 문제가 없고, 장마다 캡처한다', async () => {
  const result = await check('정상 덱');
  assert.deepEqual(result, { slides: 3, problems: [] });
  assert.deepEqual(fs.readdirSync(path.join(out, '정상 덱')), ['01.png', '02.png', '03.png']);
});

for (const [name, kind, slide, text] of [
  ['outside', 'outside', 2, /화면보다 긴 본문/],
  ['overflow', 'overflow', 2, /상자보다 긴 글/],
  ['overlap', 'overlap', 2, /아래에 깔린 글.*위에 올라온 글/],
  ['fragment', 'outside', 1, /클릭하면 화면 밖으로/],
  ['missing', 'missing', undefined, /없는그림\.png/],
  ['external', 'external', undefined, /https:\/\/example\.com\/logo\.png/],
]) {
  test(`${name} 덱: ${kind} 문제 하나를 찾는다`, async () => {
    const { problems } = await check(name);
    assert.equal(problems.length, 1, JSON.stringify(problems));
    assert.equal(problems[0].kind, kind);
    assert.equal(problems[0].slide, slide);
    assert.match(problems[0].text, text);
  });
}

test('이전 캡처가 남아 있지 않다', async () => {
  const dir = path.join(out, '정상 덱');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '99.png'), '');
  await check('정상 덱');
  assert.ok(!fs.existsSync(path.join(dir, '99.png')));
});

test('없는 덱 이름이면 있는 덱을 알려준다', () => {
  assert.throws(() => findDecks(root, ['nope']), /nope[\s\S]*정상 덱/);
});

test('이름을 주지 않으면 모든 덱을 찾는다', () => {
  assert.equal(findDecks(root, []).length, 7);
});

test('문제가 있으면 슬라이드 번호와 글자를 알려주고 실패로 끝난다', async () => {
  const lines = [];
  const [bad] = findDecks(root, ['overflow']);
  assert.equal(await run(browser, bad, out, (line) => lines.push(line)), false);
  assert.match(lines.join('\n'), /2번 상자 밖으로 넘친 글자: 상자보다 긴 글/);
  const [good] = findDecks(root, ['정상 덱']);
  assert.equal(await run(browser, good, out, () => {}), true);
});
