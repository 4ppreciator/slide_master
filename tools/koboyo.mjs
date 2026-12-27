#!/usr/bin/env node
// koboyo.com/icons에서 슬라이드에 쓸 아이콘을 찾아 받고, HTML에 넣거나 PNG로 바꾼다.
// 사용법은 `node tools/koboyo.mjs help`, 작업 순서는 .claude/skills/koboyo-icons/SKILL.md 참고.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = 'https://koboyo.com/icons';
export const STYLES = ['original', 'inkbrush', 'blockprint', 'geometric', 'stick', 'cartoon', 'solid'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DICTIONARY = fileURLToPath(new URL('../.claude/skills/koboyo-icons/dictionary.txt', import.meta.url));

const HELP = `koboyo 아이콘 도구

  find "<뜻/비슷한 말>"... [--style ${STYLES.join('|')}]
      사전에서 찾는다. 사이트에 접속하지 않는다. 비슷한 말은 "협업/팀워크/함께"처럼 / 로 묶는다.
  search "<영어 검색어>"... [--style 스타일] [--count 7] [--out 후보.png]
      검색어마다 후보를 한 장의 그림으로 모은다. 그림 속 이름이 get에 넣을 이름이다.
  learn "<아이콘 이름> | <뜻, 뜻> | <생김새>"...
      직접 본 아이콘을 사전에 더한다. 이미 있으면 뜻과 확인한 스타일을 합친다.
  avoid <아이콘 이름> "<이유>"
      앞으로 고르지 않을 아이콘으로 적는다.
  get <슬라이드 폴더> <아이콘 이름>...
      <슬라이드 폴더>/icons/ 에 저장한다. 옆 슬라이드 폴더에 있으면 복사하고, 없으면 Download SVG 버튼으로 받는다.
  embed <슬라이드.html>
      <span class="icon" data-icon="이름"></span> 자리에 SVG를 넣는다. 여러 번 실행해도 된다.
  unembed <슬라이드.html>
      넣은 SVG를 다시 비운다. 슬라이드를 읽거나 고치기 전에 쓴다.
  png <슬라이드 폴더> [아이콘 이름...] [--color "#1F2A37"] [--size 1024]
      pptx에 넣을 투명 배경 PNG를 <슬라이드 폴더>/icons/png/ 에 만든다. size는 긴 변의 픽셀이다.`;

/** 받은 SVG를 HTML 안에 바로 넣을 수 있게 정리한다. 그림이 아닌 것이 섞여 있으면 거부한다. */
export function cleanSvg(text) {
  const svg = text.replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/gi, '').trim();
  if (!/^<svg\b[\s\S]*<\/svg>$/i.test(svg)) throw new Error('SVG 파일이 아닙니다');
  if (/<(script|foreignObject|iframe|image|use|a|style)\b/i.test(svg) || /\son[a-z]+\s*=/i.test(svg) || /(?:href|src)\s*=|url\(\s*['"]?(?!#)|javascript:/i.test(svg)) {
    throw new Error('SVG 안에 그림이 아닌 코드나 외부 링크가 있습니다');
  }
  const open = svg.match(/^<svg\b[^>]*>/i)[0];
  if (!/\bviewBox="/i.test(open)) throw new Error('SVG에 viewBox가 없습니다');
  const tidy = open
    .replace(/\s(?:width|height|aria-label|aria-hidden|role|focusable)="[^"]*"/gi, '')
    .replace(/>$/, ' aria-hidden="true" focusable="false">');
  return tidy + svg.slice(open.length);
}

/** viewBox를 실제 그림이 있는 영역으로 바꾼다. box는 원래 viewBox 좌표의 [x, y, 너비, 높이]. */
export function cropSvg(svg, box) {
  if (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0) throw new Error('그림이 비어 있습니다');
  return svg.replace(/\bviewBox="[^"]*"/i, `viewBox="${box.map((n) => +n.toFixed(2)).join(' ')}"`);
}

/** data-icon 자리에 SVG를 넣는다. 이미 들어 있으면 새것으로 바꾼다. */
export function embedIcons(html, loadIcon) {
  const used = [];
  const filled = html.replace(
    /(<(span|i|div)\b[^>]*?\sdata-icon="([^"]*)"[^>]*>)\s*(?:<svg\b[\s\S]*?<\/svg>)?\s*(<\/\2>)/g,
    (_, open, _tag, slug, close) => {
      used.push(slug);
      return open + loadIcon(slug) + close;
    },
  );
  const total = (html.match(/<[a-z]+\b[^>]*?\sdata-icon="/g) || []).length;
  return { html: filled, used, skipped: total - used.length };
}

/** inkbrush-puzzle → { style: 'inkbrush', base: 'puzzle' }. 앞에 스타일이 없으면 original이다. */
export function splitName(name) {
  const style = STYLES.slice(1).find((st) => name.startsWith(`${st}-`));
  return style ? { style, base: name.slice(style.length + 1) } : { style: 'original', base: name };
}
export const joinName = (base, style) => (style === 'original' ? base : `${style}-${base}`);

const list = (text = '') => text.split(',').map((t) => t.trim()).filter(Boolean);
const union = (a, b) => [...new Set([...a, ...b])];

/** 사전 한 줄: 이름 | 뜻 | 생김새 | 확인한 스타일 | 쓰지 않는 이유 */
export function parseDictionary(text) {
  return text.split('\n').filter((line) => line.trim() && !line.startsWith('#')).map((line) => {
    const [base, means, looks, styles, avoid] = line.split('|').map((t) => t.trim());
    return { base, means: list(means), looks: looks || '', styles: list(styles), avoid: avoid || '' };
  });
}

export function formatDictionary(text, entries) {
  const head = text.split('\n').filter((line) => line.startsWith('#'));
  const rows = [...entries].sort((a, b) => (a.base < b.base ? -1 : 1))
    .map((e) => [e.base, e.means.join(', '), e.looks, e.styles.join(', '), e.avoid].join(' | ').replace(/[\s|]+$/, ''));
  return `${[...head, ...rows].join('\n')}\n`;
}

/** 새 항목을 더하거나 있던 항목에 합친다. */
export function learnEntry(entries, name, { means = [], looks = '', avoid = '' }) {
  const { style, base } = splitName(name);
  const old = entries.find((e) => e.base === base);
  if (!old) return [...entries, { base, means, looks, styles: [style], avoid }];
  const styles = STYLES.filter((st) => union(old.styles, [style]).includes(st));
  return entries.map((e) => (e === old ? { base, means: union(old.means, means), looks: looks || old.looks, styles, avoid: avoid || old.avoid } : e));
}

/** 뜻이 같은 것을 앞에, 일부만 겹치는 것을 뒤에 놓는다. */
export function findEntries(entries, query) {
  const words = query.toLowerCase().split('/').map((w) => w.trim()).filter(Boolean);
  const score = (e) => Math.max(0, ...words.map((w) => {
    if (e.means.some((m) => m.toLowerCase() === w) || e.base === w) return 3;
    if (e.means.some((m) => m.length > 1 && w.length > 1 && (m.toLowerCase().includes(w) || w.includes(m.toLowerCase())))) return 2;
    return w.length > 1 && (e.looks.toLowerCase().includes(w) || e.base.split('-').includes(w)) ? 1 : 0;
  }));
  return entries.map((e) => [score(e), e]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, e]) => e);
}

export function parseArgs(argv) {
  const rest = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { rest.push(argv[i]); continue; }
    const [key, inline] = argv[i].slice(2).split(/=(.*)/s);
    const value = inline ?? argv[++i];
    if (value === undefined) throw new Error(`--${key} 뒤에 값이 필요합니다`);
    opts[key] = value;
  }
  return { rest, opts };
}

function checkSlug(slug) {
  if (!SLUG.test(slug)) throw new Error(`아이콘 이름이 올바르지 않습니다: ${slug}`);
  return slug;
}

const readDictionary = () => (fs.existsSync(DICTIONARY) ? fs.readFileSync(DICTIONARY, 'utf8') : '# 이름 | 뜻 | 생김새 | 확인한 스타일 | 쓰지 않는 이유\n');

function checkStyle(style) {
  if (style && !STYLES.includes(style)) throw new Error(`--style 은 ${STYLES.join(', ')} 중 하나입니다`);
}

function find(queries, opts) {
  if (!queries.length) throw new Error('찾을 뜻을 넣어 주세요');
  checkStyle(opts.style);
  const entries = parseDictionary(readDictionary());
  const missing = [];
  for (const query of queries) {
    const hits = findEntries(entries, query).filter((e) => !e.avoid).slice(0, 5);
    if (!hits.length) { missing.push(query); continue; }
    console.log(`[${query}]`);
    for (const e of hits) {
      const style = opts.style || e.styles[0];
      console.log(`  ${joinName(e.base, style)} : ${e.looks}${e.styles.includes(style) ? '' : ' (이 스타일은 아직 안 봄)'}`);
    }
  }
  if (missing.length) console.log(`사전에 없음: ${missing.join(', ')} → search로 찾고 learn으로 더한다`);
}

function learn(rows) {
  if (!rows.length) throw new Error('"<아이콘 이름> | <뜻, 뜻> | <생김새>" 를 넣어 주세요');
  const text = readDictionary();
  let entries = parseDictionary(text);
  const before = entries.length;
  for (const row of rows) {
    const [name, means, looks] = row.split('|').map((t) => t.trim());
    checkSlug(name);
    const known = entries.some((e) => e.base === splitName(name).base);
    if (!known && (!list(means).length || !looks)) throw new Error(`처음 넣는 아이콘은 뜻과 생김새가 필요합니다: ${name}`);
    entries = learnEntry(entries, name, { means: list(means), looks });
  }
  fs.writeFileSync(DICTIONARY, formatDictionary(text, entries));
  console.log(`사전 ${entries.length}개 (새로 ${entries.length - before}개)`);
}

function avoid(name, reason) {
  if (!name || !reason) throw new Error('아이콘 이름과 이유를 넣어 주세요');
  checkSlug(name);
  const text = readDictionary();
  const entries = learnEntry(parseDictionary(text), name, { avoid: reason.replace(/[|\n]/g, ' ') });
  fs.writeFileSync(DICTIONARY, formatDictionary(text, entries));
  console.log(`앞으로 고르지 않음: ${splitName(name).base}`);
}

function readIcon(deck, slug) {
  const file = path.join(deck, 'icons', `${checkSlug(slug)}.svg`);
  if (!fs.existsSync(file)) throw new Error(`${file} 이 없습니다. 먼저 실행: node tools/koboyo.mjs get ${deck} ${slug}`);
  return cleanSvg(fs.readFileSync(file, 'utf8'));
}

async function withBrowser(run) {
  let chromium;
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    throw new Error('playwright가 없습니다. 설치: npm install --no-save playwright && npx playwright install chromium');
  }
  const browser = await chromium.launch();
  try { return await run(browser); } finally { await browser.close(); }
}

/** 파일마다 다른 둘레 여백을 없앤다. 여백이 남으면 슬라이드에서 글과 줄이 맞지 않는다. */
async function trimSvg(page, svg) {
  const box = await page.evaluate(async (source) => {
    const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
    const { x, y, width, height } = root.viewBox.baseVal;
    const scale = 1000 / Math.max(width, height);
    const [w, h] = [Math.ceil(width * scale), Math.ceil(height * scale)];
    root.setAttribute('width', w);
    root.setAttribute('height', h);
    root.setAttribute('preserveAspectRatio', 'none');
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(root))}`;
    await img.decode();
    const ctx = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    let [left, top, right, bottom] = [w, h, -1, -1];
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 8) continue;
      const px = ((i - 3) / 4) % w;
      const py = Math.floor((i - 3) / 4 / w);
      left = Math.min(left, px); right = Math.max(right, px);
      top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    return [x + left * width / w, y + top * height / h, (right - left + 1) * width / w, (bottom - top + 1) * height / h];
  }, svg);
  return cropSvg(svg, box);
}

async function searchOne(browser, query, style, count, avoided) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // 목록의 그림 수백 개는 불러오지 않는다. 보여 줄 후보만 아래에서 따로 받는다.
  await page.route('**/*', (route) => (
    route.request().resourceType() === 'image' || new URL(route.request().url()).hostname !== 'koboyo.com' ? route.abort() : route.continue()
  ));
  try {
    const url = `${SITE}${style ? `/${style}` : ''}?q=${encodeURIComponent(query)}`;
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    if (!res?.ok()) throw new Error(`koboyo 응답 ${res?.status()}: ${url}`);
    // 검색이 끝나기 전에는 검색과 무관한 기본 목록이 보이므로, 멈출 때까지 기다린다.
    await page.waitForTimeout(700);
    const common = await page.getByText('That word is on most of the library').count() > 0;
    const tiles = (await page.$$eval('a.tile', (all) => all.map((a) => ({
      slug: a.getAttribute('href').split('/').pop(),
      src: a.querySelector('img')?.src,
    })))).filter((t) => !avoided.has(splitName(t.slug).base)).slice(0, count);
    const icons = await Promise.all(tiles.map(async ({ slug, src }) => {
      const img = await page.request.get(src);
      return { slug, svg: img.ok() ? await img.text() : '' };
    }));
    return { query, common, icons };
  } finally { await page.close(); }
}

async function search(queries, opts) {
  if (!queries.length) throw new Error('검색어를 넣어 주세요');
  checkStyle(opts.style);
  const count = Math.min(Number(opts.count) || 7, 42);
  const out = path.resolve(opts.out || path.join(os.tmpdir(), 'koboyo-search.png'));
  const avoided = new Set(parseDictionary(readDictionary()).filter((e) => e.avoid).map((e) => e.base));
  await withBrowser(async (browser) => {
    const found = [];
    for (let i = 0; i < queries.length; i += 3) {
      found.push(...await Promise.all(queries.slice(i, i + 3).map((q) => searchOne(browser, q, opts.style, count, avoided))));
    }
    const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const sheet = await browser.newPage({ viewport: { width: 1280, height: 400 } });
    await sheet.setContent(`<style>body{margin:24px;font:13px sans-serif;color:#111;background:#fff}h2{font-size:20px;margin:20px 0 8px}
      div{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}figure{margin:0;border:1px solid #ddd;padding:10px;text-align:center}
      img{width:100%;height:100px;object-fit:contain}figcaption{overflow-wrap:anywhere;margin-top:6px}</style>${found.map((f) => `<h2>${esc(f.query)}</h2>
      <div>${f.icons.map((i) => `<figure><img src="data:image/svg+xml;base64,${Buffer.from(i.svg).toString('base64')}"><figcaption>${esc(i.slug)}</figcaption></figure>`).join('')}</div>`).join('')}`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sheet.screenshot({ path: out, fullPage: true });
    for (const f of found) {
      console.log(`\n[${f.query}] ${f.icons.map((i) => i.slug).join(', ') || '결과 없음'}`);
      if (f.common) console.log('  → 너무 흔한 단어라 결과가 적습니다. 구체적인 사물 이름으로 다시 찾아 보세요 (예: teamwork 대신 handshake, puzzle).');
    }
    console.log(`\n후보 그림: ${out}`);
  });
}

async function get(deck, slugs) {
  if (!deck || !slugs.length) throw new Error('슬라이드 폴더와 아이콘 이름을 넣어 주세요');
  slugs.forEach(checkSlug);
  const dir = path.join(deck, 'icons');
  const parent = path.dirname(path.resolve(deck));
  const others = fs.existsSync(parent) ? fs.readdirSync(parent).map((d) => path.join(parent, d, 'icons')) : [];
  const todo = [...new Set(slugs)].filter((slug) => {
    const file = path.join(dir, `${slug}.svg`);
    if (fs.existsSync(file)) { console.log(`이미 있음  ${slug}`); return false; }
    const copy = others.map((d) => path.join(d, `${slug}.svg`)).find((f) => fs.existsSync(f));
    if (!copy) return true;
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(copy, file);
    console.log(`복사함  ${file}`);
    return false;
  });
  if (!todo.length) return;
  const failed = [];
  await withBrowser(async (browser) => {
    const page = await browser.newPage({ acceptDownloads: true });
    const blank = await browser.newPage();
    for (const slug of todo) {
      try {
        const res = await page.goto(`${SITE}/${slug}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        if (!res?.ok()) throw new Error(`koboyo에 없는 이름입니다 (응답 ${res?.status()})`);
        const [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 20000 }),
          page.locator('a[download]', { hasText: 'Download SVG' }).first().click(),
        ]);
        const svg = await trimSvg(blank, cleanSvg(fs.readFileSync(await download.path(), 'utf8')));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${slug}.svg`), `${svg}\n`);
        console.log(`받음  ${path.join(dir, `${slug}.svg`)}`);
      } catch (e) {
        failed.push(slug);
        console.error(`실패  ${slug}: ${e.message.split('\n')[0]}`);
      }
    }
  });
  if (failed.length) throw new Error(`받지 못한 아이콘: ${failed.join(', ')}`);
}

function embed(file) {
  if (!file) throw new Error('HTML 파일을 넣어 주세요');
  const deck = path.dirname(file);
  const { html, used, skipped } = embedIcons(fs.readFileSync(file, 'utf8'), (slug) => readIcon(deck, slug));
  fs.writeFileSync(file, html);
  console.log(`${file}: 아이콘 ${used.length}개를 넣었습니다`);
  if (skipped) throw new Error(`${skipped}개는 넣지 못했습니다. data-icon 태그는 span, i, div 중 하나이고 안이 비어 있어야 합니다`);
}

function unembed(file) {
  if (!file) throw new Error('HTML 파일을 넣어 주세요');
  const { html, used } = embedIcons(fs.readFileSync(file, 'utf8'), () => '');
  fs.writeFileSync(file, html);
  console.log(`${file}: 아이콘 자리 ${used.length}개를 비웠습니다. 고친 뒤 embed를 실행하세요`);
}

async function png(deck, slugs, opts) {
  if (!deck) throw new Error('슬라이드 폴더를 넣어 주세요');
  const color = opts.color || '#1F2A37';
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('--color 는 #1F2A37 같은 형식입니다');
  const size = Math.min(Math.max(Number(opts.size) || 1024, 16), 4096);
  const dir = path.join(deck, 'icons');
  const names = slugs.length ? slugs : (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
  if (!names.length) throw new Error(`${dir} 에 아이콘이 없습니다`);
  const icons = names.map((slug) => [slug, readIcon(deck, slug)]);
  fs.mkdirSync(path.join(dir, 'png'), { recursive: true });
  await withBrowser(async (browser) => {
    const page = await browser.newPage();
    for (const [slug, svg] of icons) {
      const [, , w, h] = svg.match(/\bviewBox="([^"]*)"/i)[1].trim().split(/[\s,]+/).map(Number);
      const scale = size / Math.max(w, h);
      await page.setViewportSize({ width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) });
      await page.setContent(`<style>*{margin:0}body{color:${color}}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
      const out = path.join(dir, 'png', `${slug}-${color.slice(1).toLowerCase()}.png`);
      await page.screenshot({ path: out, omitBackground: true });
      console.log(`만듦  ${out}`);
    }
  });
}

async function main([command, ...argv]) {
  const { rest, opts } = parseArgs(argv);
  if (command === 'find') return find(rest, opts);
  if (command === 'learn') return learn(rest);
  if (command === 'avoid') return avoid(rest[0], rest.slice(1).join(' '));
  if (command === 'search') return search(rest, opts);
  if (command === 'get') return get(rest[0], rest.slice(1));
  if (command === 'embed') return embed(rest[0]);
  if (command === 'unembed') return unembed(rest[0]);
  if (command === 'png') return png(rest[0], rest.slice(1), opts);
  console.log(HELP);
  if (command && command !== 'help') process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => { console.error(`오류: ${e.message}`); process.exitCode = 1; });
}
