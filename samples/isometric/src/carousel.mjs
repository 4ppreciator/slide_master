// A 7-card carousel laid out on a tray; the card being explained is lifted out of its slot.
// Data mapping (one sentence a viewer can check): "the one lifted, accent card is the card
// this slide talks about; the others stay flat in reading order".
// Usage: node carousel.mjs [focus=1] > carousel.svg
import { createIso, depthSort, fit } from './isometric.js';

const focus = Math.max(1, Math.min(7, Number(process.argv[2] || 1)));
const names = ['표지', '첫 장 훅', '한 장 한 메시지', '숫자는 크게', '강조색 하나', '다음 행동', '마무리'];

const tray = { x: 0, y: 0, z: 0, w: 520, d: 108, h: 8, r: 4 };
const lift = 26;
const cards = Array.from({ length: 7 }, (_, i) => ({
  i,
  n: i + 1,
  on: i + 1 === focus,
  x: 12 + i * 72,
  y: 15,
  z: tray.h + (i + 1 === focus ? lift : 0),
  w: 62,
  d: 78, // 4:5 card, w:d = 62:77.5
  h: 3,
  r: 3,
}));

// Frame from every box at every place it can reach (the focus card can be lifted anywhere),
// plus a label row above.
const labelRow = 64;
const reach = cards.map((c) => ({ ...c, z: tray.h, h: c.h + lift }));
const frame = fit([tray, ...reach], { width: 1200, pad: 28 });
const width = frame.width;
const height = frame.height + labelRow;
const k = createIso({ scale: frame.scale, origin: [frame.origin[0], frame.origin[1] + labelRow] });

const solid = ({ left, right, edges, top }) =>
  `<path class="left" d="${left}"/><path class="right" d="${right}"/><path class="edges" d="${edges}"/><path class="top" d="${top}"/>`;

// Detail on each card top: a title bar, three text lines, a page number laid flat.
const cardDetail = (c) => {
  const z = c.z + c.h;
  const lines = [0, 1, 2]
    .map((j) => k.quad(c.x + 7, c.y + 34 + j * 9, c.w - 14 - j * 8, 2.4, z))
    .join('');
  const bar = k.quad(c.x + 7, c.y + 10, c.w - 22, 13, z);
  const num = `<text class="pnum" transform="${k.onPlane('top', [c.x + 7, c.y + c.d - 7, z])}" font-size="9">${c.n}</text>`;
  return `<path class="etch ${c.on ? 'hot' : ''}" d="${bar}"/><path class="etch" d="${lines}"/>${num}`;
};

// The slot the focus card left: an etched outline on the tray.
const slotOf = (c) => k.quad(c.x, c.y, c.w, c.d, tray.h);

// Tray detail on its front (+y) face: a groove line, and a tick under every card.
const D = tray.d;
const groove = k.seg(k.iso(8, D, 4), k.iso(tray.w - 8, D, 4));
const ticks = cards
  .map((c) => k.seg(k.iso(c.x + c.w / 2, D, 2), k.iso(c.x + c.w / 2, D, 6)))
  .join('');

const label = ([x, y], name, value) => `
  <line class="leader" x1="${x}" y1="${y}" x2="${x}" y2="${labelRow - 10}"/>
  <circle class="anchor" cx="${x}" cy="${y}" r="3"/>
  <text class="name" x="${x + 10}" y="22">${name}</text>
  <text class="value" x="${x + 10}" y="44">${value}</text>`;

const fc = cards[focus - 1];
const last = cards[6];
const anchorF = k.iso(fc.x + fc.w / 2, fc.y + 24, fc.z + fc.h);
const anchorL = k.iso(last.x + last.w / 2, last.y + 24, last.z + last.h);

const painted = depthSort(cards)
  .map((c) => `<g class="${c.on ? 'on' : ''}">${solid(k.slab(c))}${cardDetail(c)}</g>`)
  .join('\n');

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<style>
  .iso {
    --iso-surface: #F4F1EA; --iso-ink: #1A1A1A; --iso-accent: #E4572E;
    --iso-top: var(--iso-surface);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 3%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 7%);
    --iso-edge: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 32%);
    --iso-etch: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 16%);
    stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round;
    font-family: Pretendard, system-ui, sans-serif;
  }
  .on {
    --iso-top: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 8%);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 16%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 26%);
    --iso-edge: var(--iso-accent);
  }
  .top { fill: var(--iso-top); stroke: var(--iso-edge); }
  .left { fill: var(--iso-left); } .right { fill: var(--iso-right); }
  .edges { fill: none; stroke: var(--iso-edge); }
  .etch { fill: none; stroke: var(--iso-etch); }
  .on .etch.hot { fill: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 26%); stroke: var(--iso-accent); }
  .slot { fill: none; stroke: var(--iso-etch); stroke-dasharray: 4 4; }
  .pnum { fill: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 45%); font-weight: 700; }
  .on .pnum { fill: var(--iso-accent); }
  .leader { stroke: var(--iso-edge); }
  .anchor { fill: var(--iso-surface); stroke: var(--iso-edge); }
  .name { fill: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 55%); font-size: 17px; }
  .value { fill: var(--iso-ink); font-size: 19px; font-weight: 700; }
</style>
${solid(k.slab(tray))}
<path class="etch" d="${groove}${ticks}"/>
<path class="slot" d="${slotOf({ ...fc })}"/>
${painted}
${label(anchorF, `${fc.n}장 · 지금 보는 장`, names[fc.i])}
${focus === 7 ? '' : label(anchorL, '7장 · 마지막 장', names[6] + ' + 다음 행동')}
</svg>
`);
