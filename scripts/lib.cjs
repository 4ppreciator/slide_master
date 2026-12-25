const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const REPO = path.join(__dirname, '..');
const SIZE = { width: 1920, height: 1080 };

const LABEL = {
  outside: '화면 가장자리를 벗어난 글자',
  overflow: '상자 밖으로 넘친 글자',
  overlap: '서로 겹친 글자',
  missing: '불러오지 못한 파일',
  external: '인터넷이 필요한 파일',
  script: '스크립트 오류',
};

/** decks/ 안에서 index.html이 있는 폴더를 찾는다. 이름을 주지 않으면 전부. */
function findDecks(root, names) {
  const dir = path.join(root, 'decks');
  const all = fs
    .readdirSync(dir)
    .map((name) => ({ name, file: path.join(dir, name, 'index.html') }))
    .filter((deck) => fs.existsSync(deck.file));
  if (!names.length) return all;
  return names.map((name) => {
    // macOS는 한글 폴더 이름을 자모로 풀어 저장하기도 한다.
    const deck = all.find((d) => d.name.normalize('NFC') === name.normalize('NFC'));
    if (!deck) {
      const list = all.map((d) => `  ${d.name}`).join('\n');
      throw new Error(`"${name}" 덱이 없습니다. 있는 덱:\n${list}`);
    }
    return deck;
  });
}

/** 덱을 file://로 열고 reveal.js와 글꼴이 준비될 때까지 기다린다. */
async function openDeck(browser, file, query = '') {
  const page = await browser.newPage({ viewport: SIZE });
  const problems = [];
  const isLocal = (url) => /^(file|data|blob|about):/.test(url);
  page.on('request', (r) => {
    if (!isLocal(r.url())) problems.push({ kind: 'external', text: r.url() });
  });
  page.on('requestfailed', (r) => {
    if (isLocal(r.url())) problems.push({ kind: 'missing', text: decodeURI(r.url()) });
  });
  page.on('pageerror', (e) => problems.push({ kind: 'script', text: e.message }));

  await page.goto(pathToFileURL(file).href + query);
  try {
    await page.waitForFunction(() => window.Reveal?.isReady(), null, { timeout: 10_000 });
  } catch {
    const why = problems.map((p) => `  ${p.text}`).join('\n');
    throw new Error(`${file}: 슬라이드가 시작되지 않았습니다.\n${why}`);
  }
  await page.evaluate(() => document.fonts.ready);
  return { page, problems };
}

/** 명령줄에서 받은 덱마다 run을 실행하고, 하나라도 false면 1로 끝낸다. */
async function cli(run) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    for (const deck of findDecks(REPO, process.argv.slice(2))) {
      if (!(await run(browser, deck, path.join(REPO, 'output')))) process.exitCode = 1;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

module.exports = { LABEL, findDecks, openDeck, cli };
