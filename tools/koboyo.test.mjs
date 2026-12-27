import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSvg, cropSvg, embedIcons, findEntries, formatDictionary, joinName, learnEntry, parseArgs, parseDictionary, splitName } from './koboyo.mjs';

const RAW = '<svg xmlns="http://www.w3.org/2000/svg" width="9" fill="currentColor" aria-label="handshake" viewBox="0 0 224 128"><path stroke-width="2" d="M1 1h2"/></svg>';

test('cleanSvg는 색과 비율은 두고 크기와 라벨만 정리한다', () => {
  const svg = cleanSvg(`<?xml version="1.0"?>\n${RAW}\n`);
  assert.match(svg, /^<svg [^>]*fill="currentColor" viewBox="0 0 224 128" aria-hidden="true" focusable="false">/);
  assert.doesNotMatch(svg, /\swidth=|aria-label/);
  assert.match(svg, /stroke-width="2"/);
  assert.equal(cleanSvg(svg), svg);
});

test('cleanSvg는 코드나 외부 링크가 든 파일을 거부한다', () => {
  const wrap = (inner, attr = '') => `<svg viewBox="0 0 1 1"${attr}>${inner}</svg>`;
  for (const bad of ['<html></html>', wrap('<script>1</script>'), wrap('', ' onload="x()"'), wrap('<image href="https://a.b/c.png"/>'),
    wrap('<path fill="url(https://a.b/c)"/>'), '<svg><path d="M0 0"/></svg>']) assert.throws(() => cleanSvg(bad), bad);
  assert.ok(cleanSvg(wrap('<path fill="url(#g)"/>')));
});

test('cropSvg는 viewBox만 바꾸고, 빈 그림은 거부한다', () => {
  assert.equal(cropSvg('<svg viewBox="0 0 224 128"><path/></svg>', [10.123, 5, 200.5, 90]), '<svg viewBox="10.12 5 200.5 90"><path/></svg>');
  assert.throws(() => cropSvg('<svg viewBox="0 0 1 1"/>', [1, 1, -1, -1]));
});

test('embedIcons는 빈 자리를 채우고 다시 실행하면 새것으로 바꾼다', () => {
  const page = '<p><span class="icon" data-icon="a"></span> 글 <i data-icon="b-2" class="icon">\n</i></p>';
  const first = embedIcons(page, (s) => `<svg id="${s}"></svg>`);
  assert.equal(first.html, '<p><span class="icon" data-icon="a"><svg id="a"></svg></span> 글 <i data-icon="b-2" class="icon"><svg id="b-2"></svg></i></p>');
  assert.deepEqual([first.used, first.skipped], [['a', 'b-2'], 0]);
  assert.equal(embedIcons(first.html, (s) => `<svg id="${s}"></svg>`).html, first.html);
});

test('embedIcons는 글이 든 자리를 지우지 않고 알려 준다', () => {
  const page = '<span data-icon="a">중요한 글</span>';
  const r = embedIcons(page, () => '<svg></svg>');
  assert.deepEqual([r.html, r.skipped], [page, 1]);
});

test('parseArgs는 옵션과 검색어를 나눈다', () => {
  assert.deepEqual(parseArgs(['light bulb', '--style', 'inkbrush', '--color=#111111']), { rest: ['light bulb'], opts: { style: 'inkbrush', color: '#111111' } });
  assert.throws(() => parseArgs(['x', '--style']));
});

const DICT = `# 이름 | 뜻 | 생김새 | 확인한 스타일 | 쓰지 않는 이유
bar-chart-rising | 성장, 매출 상승 | 화살표가 오르는 막대그래프 | inkbrush
puzzle-teamwork | 협업, 함께 | 맞물린 퍼즐 두 조각 | original, inkbrush
`;

test('스타일과 이름을 나누고 다시 합친다', () => {
  for (const [name, style, base] of [['puzzle', 'original', 'puzzle'], ['cartoon-bar-chart', 'cartoon', 'bar-chart']]) {
    assert.deepEqual(splitName(name), { style, base });
    assert.equal(joinName(base, style), name);
  }
});

test('사전은 읽고 다시 써도 그대로다', () => {
  assert.equal(formatDictionary(DICT, parseDictionary(DICT)), DICT);
});

test('findEntries는 뜻이 같은 것을 먼저, 비슷한 말도 찾는다', () => {
  const entries = parseDictionary(`${DICT}sprout | 매출 | 새싹 | inkbrush\n`);
  const names = (q) => findEntries(entries, q).map((e) => e.base);
  assert.deepEqual(names('매출'), ['sprout', 'bar-chart-rising']);
  assert.deepEqual(names('팀플레이/협업'), ['puzzle-teamwork']);
  assert.deepEqual(names('퍼즐'), ['puzzle-teamwork']);
  assert.deepEqual(names('보안'), []);
});

test('learnEntry는 새로 더하고, 있던 것은 뜻과 스타일을 합친다', () => {
  const entries = parseDictionary(DICT);
  const merged = learnEntry(entries, 'cartoon-puzzle-teamwork', { means: ['팀워크', '협업'] });
  assert.equal(merged.length, 2);
  assert.deepEqual(merged[1], { base: 'puzzle-teamwork', means: ['협업', '함께', '팀워크'], looks: '맞물린 퍼즐 두 조각', styles: ['original', 'inkbrush', 'cartoon'], avoid: '' });
  assert.equal(learnEntry(entries, 'solid-trophy', { means: ['성과'], looks: '트로피' }).length, 3);
  const text = formatDictionary(DICT, learnEntry(entries, 'inkbrush-monkey', { avoid: '어울리지 않음' }));
  assert.equal(parseDictionary(text).find((e) => e.base === 'monkey').avoid, '어울리지 않음');
});
