"""Folio 팩의 '작품 플레이트' 자리에 넣을 합성 이미지를 만든다.

플레이트는 한 색 계열의 대각 그라디언트(팩 명세 3절: 플레이트 안에서만 허용) 위에 실제 샘플 결과물을 얹는다.
그림자·둥근 모서리는 쓰지 않는다(명세 9절). 위쪽 번호 띠와 아래쪽 캡션 띠는 비워 둔다(명세 7절).
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
S = os.path.join(ROOT, 'samples')
OUT = os.path.join(os.path.dirname(__file__), 'plates')
DPI = 200

TONES = {  # 왼쪽 위 → 오른쪽 아래 (템플릿 렌더에서 잰 값)
    'dark': ('#3A3A36', '#0D0D0D'),
    'coral': ('#FF8862', '#DD4520'),
    'stone': ('#E7E6DD', '#C5C3B8'),
    'white': ('#FFFFFF', '#E8E7E0'),
}


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def gradient(w, h, tone):
    a, b = (hexrgb(c) for c in TONES[tone])
    # 작은 그라디언트를 만들고 늘려서 빠르게
    g = Image.new('RGB', (64, 64))
    px = g.load()
    for y in range(64):
        for x in range(64):
            t = (x + y) / 126
            px[x, y] = tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
    return g.resize((w, h), Image.BICUBIC)


def load(rel):
    return Image.open(os.path.join(S, rel) if not os.path.isabs(rel) else rel).convert('RGB')


def frame(im, border=None):
    """얇은 헤어라인 테두리(밝은 판 위의 밝은 이미지 구분용)."""
    if not border:
        return im
    im = im.copy()
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, im.width - 1, im.height - 1], outline=border, width=2)
    return im


def plate(name, w_in, h_in, tone, items, top=0.34, bottom=0.46, pad=0.16, gap=0.12, border=None):
    """items: 이미지 경로 목록. 위·아래 띠를 뺀 영역에 한 줄로 맞춰 가운데 배치."""
    W, H = round(w_in * DPI), round(h_in * DPI)
    can = gradient(W, H, tone)
    ims = [load(p) for p in items]
    aw, ah = (w_in - 2 * pad) * DPI, (h_in - top - bottom) * DPI
    g = gap * DPI
    # 높이 hh로 맞췄을 때 전체 폭 = sum(r_i * hh) + gap*(n-1)
    ratios = [im.width / im.height for im in ims]
    hh = min(ah, (aw - g * (len(ims) - 1)) / sum(ratios))
    total = sum(r * hh for r in ratios) + g * (len(ims) - 1)
    x = (W - total) / 2
    y = top * DPI + (ah - hh) / 2
    for im, r in zip(ims, ratios):
        ww = r * hh
        can.paste(frame(im.resize((round(ww), round(hh)), Image.LANCZOS), border), (round(x), round(y)))
        x += ww + g
    can.save(os.path.join(OUT, name + '.png'))
    return name


def plate_free(name, w_in, h_in, tone, placements, border=None):
    """placements: (경로, x_in, y_in, w_in) 직접 배치."""
    W, H = round(w_in * DPI), round(h_in * DPI)
    can = gradient(W, H, tone)
    for p, x, y, w in placements:
        im = load(p)
        ww = round(w * DPI)
        hh = round(ww * im.height / im.width)
        can.paste(frame(im.resize((ww, hh), Image.LANCZOS), border), (round(x * DPI), round(y * DPI)))
    can.save(os.path.join(OUT, name + '.png'))
    return name


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    LINE_D = '#55554F'   # 어두운 판 위 헤어라인
    LINE_L = '#B9B7AE'   # 밝은 판 위 헤어라인

    # 02 인덱스 — 컨택트 시트 6칸 (1.93 × 1.18in), 템플릿과 같은 판 색 순서
    cs = dict(top=0.27, bottom=0.08, pad=0.12, gap=0.06)
    # 작품 그리드와 같은 순서: 캐러셀 · design-pick · frontend-slides · guizang-ppt · kami · huashu-design
    plate('idx-01', 1.93, 1.18, 'dark', ['carousel/card-1.webp', 'carousel/card-2.webp', 'carousel/card-5.webp'], **cs)
    plate('idx-02', 1.93, 1.18, 'coral', ['design-pick/slide-1.webp'], **cs)
    plate('idx-03', 1.93, 1.18, 'dark', ['frontend-slides/slide-1.webp'], border=LINE_D, **cs)
    plate('idx-04', 1.93, 1.18, 'stone', ['guizang-ppt/slide-1.webp'], **cs)
    plate('idx-05', 1.93, 1.18, 'white', ['kami/card-1.webp', 'kami/card-2.webp', 'kami/card-4.webp'], border=LINE_L, **cs)
    plate('idx-06', 1.93, 1.18, 'coral', ['huashu-design/slide-3.webp'], **cs)

    # 07 작품 그리드 — 크기가 다른 6칸 (판 색은 템플릿 칸 색 그대로: 캡션 글자색이 판에 맞춰져 있다)
    plate('grid-A', 4.85, 4.85, 'dark', ['carousel/card-1.webp', 'carousel/card-2.webp'], top=0.42, bottom=0.62, pad=0.28, gap=0.14)
    plate('grid-B', 3.83, 2.62, 'dark', ['design-pick/slide-1.webp'], top=0.50, bottom=0.62, border=LINE_D)
    plate('grid-C', 2.81, 2.62, 'coral', ['frontend-slides/slide-2.webp'], top=0.36, bottom=0.62)
    plate('grid-D', 2.81, 1.98, 'stone', ['guizang-ppt/slide-1.webp'], top=0.34, bottom=0.62, border=LINE_L)
    plate('grid-E', 1.79, 1.98, 'white', ['kami/card-1.webp', 'kami/card-3.webp'], top=0.34, bottom=0.62, pad=0.12, gap=0.06, border=LINE_L)
    plate('grid-F', 1.79, 1.98, 'coral', ['huashu-design/slide-3.webp'], top=0.34, bottom=0.62, pad=0.12)

    # 08 케이스 스프레드 — 7:5 블리드 플레이트 (7.69 × 7.5in), design-pick 결과 3장
    plate_free('case-design-pick', 7.688, 7.5, 'dark', [
        ('design-pick/slide-1.webp', 0.70, 0.95, 6.29),
        ('design-pick/slide-2.webp', 0.70, 4.68, 3.08),
        ('design-pick/slide-4.webp', 3.91, 4.68, 3.08),
    ], border=LINE_D)

    # 10 비포·애프터 — 차트 조각을 고치기 전과 후
    plate('ba-before', 3.83, 2.50, 'stone', ['awesome-ai-viz/try1.webp'], top=0.34, bottom=0.40, border=LINE_L)
    plate('ba-after', 4.85, 2.50, 'coral', ['awesome-ai-viz/slide.webp'], top=0.34, bottom=0.40)

    # 11 반전 스프레드 — 모션 클립의 세 순간 (오른쪽 블리드 7.69 × 7.5in)
    here = os.path.dirname(os.path.abspath(__file__))
    plate('rev-motion', 7.688, 7.5, 'dark', [
        os.path.join(here, 'plates/motion-early.png'),
        os.path.join(here, 'plates/motion-mid.png'),
        'awesome-ai-motion/poster.jpg',
    ], top=1.05, bottom=1.05, pad=0.42, gap=0.16)
    print('plates ok')
