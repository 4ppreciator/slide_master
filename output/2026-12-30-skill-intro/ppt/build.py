"""slide_master 스킬 키트 소개 덱 — design-pick `ppt-folio-portfolio-keynote` 팩, 모드 A.

원형 template.pptx를 열어 런 서식은 두고 글자만 바꾼다. 작품 플레이트의 추상 도형은 지우고
plates.py가 만든 합성 이미지(실제 샘플 결과물)를 같은 자리에 넣는다. 숫자는 모두 저장소에서 센 실제 값이다
(차트 조각 장의 막대 숫자만 공통 원고의 가상 예시 데이터이고, 장 안에 그렇게 적었다).

실행: python3 tools/pack-fonts.py ppt-folio-portfolio-keynote  (한 번)
      python3 build.py  → deck.pptx
"""
import copy
import os
import re

from lxml import etree
from pptx import Presentation
from pptx.util import Inches

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
TEMPLATE = os.path.join(ROOT, 'skills/design-diversity/design-packs/ppt-folio-portfolio-keynote/template.pptx')
PLATES = os.path.join(HERE, 'plates')
OUT = os.path.join(HERE, 'deck.pptx')

A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NS = {'a': A, 'p': P}

FOOTER_OLD = 'GYEOL STUDIO  —  CREDENTIALS 2027'
FOOTER_NEW = 'SLIDE_MASTER  —  SKILL KIT 2026'


# ---------------------------------------------------------------- 도우미

def runs_of(shape):
    return [[r for r in para.runs] for para in shape.text_frame.paragraphs]


def put(shape, *paras):
    """문단마다 런 글자 목록을 받아 바꾼다. 런 수가 다르면 멈춘다(서식이 어긋나지 않게)."""
    have = runs_of(shape)
    if len(paras) != len(have):
        raise SystemExit(f'{shape.name}: 문단 {len(have)}개인데 {len(paras)}개를 받음 {[[r.text for r in p] for p in have]}')
    for para_runs, texts in zip(have, paras):
        if isinstance(texts, str):
            texts = [texts]
        if len(texts) != len(para_runs):
            raise SystemExit(f'{shape.name}: 런 {len(para_runs)}개인데 {len(texts)}개를 받음 {[r.text for r in para_runs]}')
        for r, t in zip(para_runs, texts):
            if t is not None:
                r.text = t


def cell(c, *paras):
    """표 칸: 문단마다 첫 런에 글자를 넣고 나머지 런은 비운다. 문자열 대신 목록이면 런별로 넣는다."""
    ps = c.text_frame.paragraphs
    assert len(ps) == len(paras), (c.text_frame.text, paras)
    for para, t in zip(ps, paras):
        rs = para.runs
        if isinstance(t, (list, tuple)):
            assert len(t) == len(rs), (c.text_frame.text, t)
            for r, x in zip(rs, t):
                r.text = x
        else:
            rs[0].text = t
            for r in rs[1:]:
                r.text = ''


def remove(*shapes):
    for sh in shapes:
        el = sh._element
        el.getparent().remove(el)


def plate_pic(slide, rect, img, label):
    """플레이트 사각형 자리에 이미지를 넣는다. z순서는 사각형 자리(번호·캡션보다 아래)."""
    pic = slide.shapes.add_picture(os.path.join(PLATES, img + '.png'), rect.left, rect.top, rect.width, rect.height)
    pic.name = f'Plate — {label}'
    pic._element.find('.//p:cNvPr', NS).set('descr', label)
    rect._element.addprevious(pic._element)
    remove(rect)
    return pic


def set_off(el, x_in, y_in):
    off = el.find('.//a:xfrm/a:off', NS)
    off.set('x', str(int(Inches(x_in))))
    off.set('y', str(int(Inches(y_in))))


def next_id(slide):
    ids = [int(e.get('id')) for e in slide._element.iter(f'{{{P}}}cNvPr')]
    return max(ids) + 1


def clone(slide, shape):
    el = copy.deepcopy(shape._element)
    el.find('.//p:cNvPr', NS).set('id', str(next_id(slide)))
    shape._element.addnext(el)
    return el


def el_texts(el, texts):
    ts = el.findall('.//a:t', NS)
    assert len(ts) == len(texts), [t.text for t in ts]
    for t, x in zip(ts, texts):
        t.text = x


def notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


# ---------------------------------------------------------------- 덱

prs = Presentation(TEMPLATE)
S = list(prs.slides)

# 레이아웃의 러닝 헤드(가상 브랜드)도 바꾼다
for layout in prs.slide_layouts:
    for sh in layout.shapes:
        if sh.has_text_frame:
            for para in sh.text_frame.paragraphs:
                for r in para.runs:
                    if r.text == FOOTER_OLD:
                        r.text = FOOTER_NEW

# 01 표지 ------------------------------------------------------------
s = S[0]
sh = s.shapes
put(sh[0], ['9개의 스킬,', '요청은 한 문장'])
put(sh[1], 'slide_master 스킬 키트 — 카드뉴스·캐러셀·PPT를 만드는 스킬 9개와 길잡이, 직접 돌려 본 결과 (2026.12)')
put(sh[37], 'SLIDE_MASTER  /  COVER ARTWORK  /  CONTOUR STUDY №09')
put(sh[38], 'SKILLS 01 — 09')
put(sh[39], ['slide-studio', '  —  요청을 스킬로 잇는 길잡이'])
put(sh[40], 'SKILL KIT')
put(sh[41], ['SLIDE_MASTER', '   스킬 키트'])
put(sh[42], 'SKILL KIT 2026')
put(sh[44], 'PREPARED FOR')
put(sh[45], '저장소 사용자')
put(sh[47], '2026.12')
put(sh[49], 'v1.0 · 12p')
notes(s, '표지. 스킬 9개를 한 문장 요청으로 부린다는 덱의 결론을 먼저 말한다.')

# 02 인덱스 ----------------------------------------------------------
s = S[1]
sh = list(s.shapes)
put(sh[0], '네 개의 장, 아홉 개의 스킬')
rows = [
    (3, 'ROUTING', '길잡이와 검증', 'slide-studio가 요청을 형식·엔진으로 바꾸고, 스킬 9개를 시험했다', 'p.03—04'),
    (9, 'ENGINES', '덱·카드 엔진', '같은 원고로 만든 결과물 여섯 벌과 design-pick 케이스', 'p.05—06'),
    (15, 'PIECES', '조각', '차트를 고친 기록, 4:5 모션 클립', 'p.07—08'),
    (21, 'HOW TO ASK', '부탁하는 법', '요청 한 문장, 스킬 지도, 형식별 기본값', 'p.09—12'),
]
for i, (k, en, ko, desc, pg) in enumerate(rows):
    put(sh[k], f'{i + 1:02d}')
    put(sh[k + 1], en)
    put(sh[k + 2], ko)
    put(sh[k + 3], desc)
    put(sh[k + 4], pg)
put(sh[27], 'CONTACT SHEET — 6 OUTPUTS')
contact = [  # (사각형, 지울 도형 범위, 번호, 캡션, 이미지, 형식, 이름)
    (28, range(29, 62), 62, 63, 'idx-01', 'PNG', '캐러셀'),
    (64, range(65, 81), 81, 82, 'idx-02', 'PPTX', 'design-pick'),
    (83, range(84, 91), 91, 92, 'idx-03', 'HTML', 'frontend-slides'),
    (93, range(94, 103), 103, 104, 'idx-04', 'HTML', 'guizang-ppt'),
    (105, range(106, 119), 119, 120, 'idx-05', 'PDF', 'kami'),
    (121, range(122, 128), 128, 129, 'idx-06', 'PPTX', 'huashu-design'),
]
for rect, art, num, cap, img, fmt, name in contact:
    put(sh[num], fmt)
    put(sh[cap], [name, '  ' + fmt])
    plate_pic(s, sh[rect], img, f'{name} 결과물')
    remove(*[sh[j] for j in art])
notes(s, '인덱스. 오른쪽 컨택트 시트는 5장의 결과물 여섯 벌을 미리 보여 준다.')

# 03 선언 (다크) -----------------------------------------------------
s = S[2]
sh = s.shapes
put(sh[0], '스킬을 고르는 일은', ['요청받은 쪽', '이'], '맡습니다.')
put(sh[1], '"PPT 하나 만들어 줘" 한 문장에서 형식·크기·분량·디자인·엔진을 정한다.',
    '길잡이 slide-studio가 스킬 9개 중 맞는 것을 고르고, 렌더한 결과를 직접 본 뒤 넘긴다.')
put(sh[2], ['01', '  —  ROUTING'])
put(sh[11], 'SKILLS ROUTED')
put(sh[12], ['9', ' / 9'])
notes(s, '섹션 01. 사용자는 스킬 이름을 몰라도 된다. 길잡이 지침은 .claude/skills/slide-studio/SKILL.md.')

# 04 큰 숫자 ---------------------------------------------------------
s = S[3]
sh = s.shapes
put(sh[0], '스킬 9개를 돌려 보며 막힌 곳 34건을 고쳤다')
put(sh[1], ['01', '  —  TESTS'])
put(sh[2], ['34', '건'])
put(sh[11], ['시행착오 34건', '  —  이 환경에서 막힌 명령, 문서와 다른 옵션, 한국어에서 깨진 곳. 고친 방법은 references/pitfalls.md에 있다.'])
spec = [
    (13, '9', ' 개', '설치한 스킬', 'git 서브모듈 · 프로젝트 스킬 링크'),
    (16, '122', ' 팩', '디자인 팩', 'PPT 60 · 웹 30 · HTML 발표 32'),
    (19, '637', ' 개', '모션 효과', '12계열 · MP4·GIF 렌더'),
    (22, '476', ' 개', '차트·도해 조각', '레시피 48 · 루트 10'),
    (25, '10', ' 세트', '테스트 샘플', 'samples/ · 스킬별 결과물'),
]
for k, n, u, label, sub in spec:
    put(sh[k], [n, u])
    put(sh[k + 1], label, sub)
put(sh[28], '주: 시행착오 = 기본 명령이 실패했거나 결과가 틀려 고친 경우(samples/test-log.md). 개수는 저장소 파일을 센 값, 2026.12.30 기준.')
notes(s, '쇼피스. 34건은 test-log.md의 "시행착오" 항목 수다.')

# 05 작품 그리드 -----------------------------------------------------
s = S[6]
sh = list(s.shapes)
put(sh[0], '같은 원고 한 편으로 형식이 다른 결과물 여섯 벌을 만들었다')
put(sh[1], ['02', '  —  ENGINES'])
grid = [  # (사각형, 지울 도형 범위, 이미지, 이름)
    (2, range(3, 29), 'grid-A', '캐러셀'),
    (32, range(33, 84), 'grid-B', 'design-pick'),
    (87, range(88, 104), 'grid-C', 'frontend-slides'),
    (106, range(107, 116), 'grid-D', 'guizang-ppt'),
    (118, range(119, 132), 'grid-E', 'kami'),
    (134, range(135, 141), 'grid-F', 'huashu-design'),
]
put(sh[29], 'PNG')
put(sh[30], 'CAROUSEL  4:5')
put(sh[31], ['캐러셀', '  HTML 카드 + 차트 조각'], ['카드 ', '7', '장', '   1080×1350'])
put(sh[84], 'PPTX')
put(sh[85], 'DESIGN-PICK')
put(sh[86], ['design-pick', '  PPT 팩 원형 교체'], ['팩 122종', '   편집형 PPTX'])
put(sh[104], 'HTML')
put(sh[105], 'frontend-slides', ['프리셋 ', '12', '   + PDF'])
put(sh[116], 'HTML')
put(sh[117], 'guizang-ppt', ['레이아웃 ', '22', '종', '', '', '   스위스풍'])
put(sh[132], 'PDF')
put(sh[133], 'kami', ['템플릿 ', '', '38', '   3:4 카드'])
put(sh[141], 'PPTX')
put(sh[142], 'huashu-design', ['원생 차트', '', '', '   PPTX'])
for rect, art, img, name in grid:
    plate_pic(s, sh[rect], img, f'{name} 결과물')
    remove(*[sh[j] for j in art])
notes(s, '결과물은 모두 samples/ 폴더에 있다. 차트 숫자는 공통 원고의 가상 예시 데이터.')

# 06 케이스 스프레드 — design-pick -----------------------------------
s = S[7]
sh = list(s.shapes)
put(sh[0], '글자만 바꾸자 팩의 조판이 편집 가능한 채로 남았다')
put(sh[1], 'editorial-magazine 팩의 원형 PPTX에서 글자·차트 데이터·순서만 바꿨다. 이 덱도 Folio 팩으로 같은 방식을 썼다.')
put(sh[54], '№ 01')
put(sh[55], 'DESIGN-PICK  /  EDITORIAL MAGAZINE  /  SLIDES 01 · 02 · 04 OF 04  /  2026.12')
put(sh[56], '01')
put(sh[57], '/ 03')
put(sh[58], 'PPT PACK  ·  MODE A')
put(sh[60], '122')
put(sh[61], '디자인 팩 · 이 중 PPT 60')
put(sh[62], '10')
put(sh[63], '절 명세 · 납품 전 점검 포함')
put(sh[64], '6')
put(sh[65], '건 시행착오 · 글꼴·레이아웃 글자')
t = [x for x in sh if x.has_table][0].table
for row, (k, v) in zip(t.rows, [('SKILL', 'design-pick (design-diversity)'), ('INPUT', '공통 원고 + 팩 이름 1개'),
                                 ('OUTPUT', '편집 가능한 PPTX 4장 + 예비 PDF'), ('CHECK', 'LibreOffice 렌더 → 명세 10절 점검')]):
    cell(row.cells[0], k)
    cell(row.cells[1], v)
plate_pic(s, sh[2], 'case-design-pick', 'design-pick editorial-magazine 결과 3장')
remove(*sh[3:54])
notes(s, '케이스 01. 팩 글꼴은 tools/pack-fonts.py로 먼저 설치한다. 러닝 헤드의 가상 브랜드는 레이아웃에 있으니 레이아웃 글자도 바꾼다.')

# 07 비포·애프터 — awesome-ai-viz ------------------------------------
s = S[9]
sh = list(s.shapes)
put(sh[0], '렌더한 차트를 눈으로 읽자 틀린 39%가 74%로 바로잡혔다')
put(sh[1], ['03', '  —  CASE 02  ·  AWESOME-AI-VIZ'])
put(sh[22], 'BEFORE — FIRST RENDER')
put(sh[23], '"전체 191% 가운데 39%" · 폭 −18%')
put(sh[41], 'AFTER — 2 DATA OPTIONS')
put(sh[42], '74% 값 그대로 · 10장 → 15장 18%p 하락')
t = [x for x in sh if x.has_table][0].table
table = [
    ('항목', 'BEFORE', 'AFTER', '고친 곳'),
    ('강조 막대 숫자', '39%', '74%', 'show: "value"'),
    ('숫자의 뜻', '전체의 몫', '실제 비율', '문서에 없는 옵션'),
    ('꺾인 폭 단위', '−18%', '−18%p', 'unit 비움 + deltaText'),
    ('조각 원본', '—', '수정 0줄', '데이터만 바꿈'),
]
for row, vals in zip(t.rows, table):
    for c, v in zip(row.cells, vals):
        cell(c, v)
put(sh[44], 'VERDICT')
put(sh[45], '74%')
put(sh[46], ['첫 렌더 39% → 74%', '데이터에 옵션 2개를 넣은 뒤'])
put(sh[48], '조각에 넣은 숫자는 렌더한 뒤 눈으로 읽는다.')
put(sh[49], '막대 조각은 서로 독립인 비율을 전체의 몫으로 바꿔 그렸다. 조각 코드에서 show: "value"를 찾아 넣었고, 이 기록은 pitfalls.md에 한 줄로 남았다.')
put(sh[50], '주: 차트의 막대·선 숫자는 공통 원고(samples/brief.md)의 가상 예시 데이터. 고친 내용은 samples/test-log.md awesome-ai-viz 절.')
plate_pic(s, sh[2], 'ba-before', '차트 조각 첫 렌더')
plate_pic(s, sh[24], 'ba-after', '차트 조각 고친 뒤')
remove(*sh[3:22], *sh[25:41])
notes(s, '케이스 02. 왼쪽이 첫 렌더, 오른쪽이 옵션을 넣은 뒤.')

# 08 반전 스프레드 — awesome-ai-motion -------------------------------
s = S[10]
sh = list(s.shapes)
put(sh[0], '효과 하나를 4:5로 옮겨 3.4초 표지 클립을 만들었다')
put(sh[1], 'highlight-sweep 효과를 복사해 data-size를 1080x1350으로 바꾸고 문구만 넣었다. MP4·GIF·포스터가 함께 나온다.')
put(sh[30], '№ 03')
put(sh[31], 'AWESOME-AI-MOTION  /  HIGHLIGHT-SWEEP  /  0.4s · 1.6s · 3.4s  /  1080×1350')
put(sh[32], '03')
put(sh[33], '/ 03')
put(sh[34], 'PIECE  ·  MOTION  ·  MP4 + GIF')
put(sh[35], ['계열별 효과 수 ', '· ', '개'])
put(sh[36], ['12계열 중 ', '상위 5'])
put(sh[38], '주: 효과 수 = index.json의 계열별 개수(전체 637개 중 상위 5계열). 출처: awesome-ai-motion, 2026.12.')
chart = [x for x in sh if x.has_chart][0].chart
from pptx.chart.data import CategoryChartData  # noqa: E402
cd = CategoryChartData()
cd.categories = ['전환', '데이터', '질감', '설명', 'UI']
cd.add_series(chart.plots[0].series[0].name or '효과 수', (98, 74, 59, 48, 47))
chart.replace_data(cd)
cs = chart._chartSpace
C = 'http://schemas.openxmlformats.org/drawingml/2006/chart'
for dpt in cs.findall(f'.//{{{C}}}dPt'):  # 옛 강조(2021 회색·2025 coral)를 지우고 새로 칠한다
    idx = dpt.find(f'{{{C}}}idx').get('val')
    if idx == '4':
        dpt.find(f'{{{C}}}idx').set('val', '0')
    else:
        dpt.getparent().remove(dpt)
chart.value_axis.maximum_scale = 110
plate_pic(s, sh[2], 'rev-motion', '모션 클립 0.4초·1.6초·마지막 장면')
remove(*sh[3:30])
notes(s, '케이스 03. 렌더러에 크기 옵션은 없고 body data-size로 바꾼다(문서에 없는 기능).')

# 09 인용 (다크) — 이 덱을 만든 요청 ---------------------------------
s = S[14]
sh = s.shapes
put(sh[0], 'ppt캐러셀 스킬을 소개하는 내용으로 너가 가장 괜찮다 생각하는 ppt와 카드뉴스 하나씩 만들어봐.')
put(sh[1], '이 덱을 만든 요청 — 2026.12.30', '04  ·  형식·디자인·엔진 지시 없음')
put(sh[2], ['04', '  —  HOW TO ASK'])
put(sh[12], ['이 한 문장으로 나온 것', '', '', '', ''])
put(sh[13], ['PPTX 12장 ', '+ ', '카드 7장'])
notes(s, '섹션 04. 요청에 없던 형식·크기·디자인·엔진은 slide-studio 기본값과 design-pick 팩으로 채웠다.')

# 10 2×2 지도 --------------------------------------------------------
s = S[13]
sh = list(s.shapes)
put(sh[0], '스킬 9개 중 넷이 편집형 파일 덱을 내는 오른쪽 위에 있다')
put(sh[1], ['04', '  —  MAP'])
put(sh[4], 'WEB DECK', '화면용 완성 덱')
put(sh[5], 'FILE DECK', '편집형 완성 덱')
put(sh[6], 'WEB PIECE', '화면용 조각')
put(sh[7], 'FILE PIECE', '파일 조각')
put(sh[8], '문서 파일 쪽 →')
put(sh[9], '↑ 완성 덱')
# 점 9개: 템플릿 점 6개 + 복제 3개. (점 중심 x, y) — 축은 x=4.62, y=4.12
points = [
    ('design-pick', 5.30, 2.72, True),
    ('presenton', 7.05, 2.60, False),
    ('huashu-design', 5.70, 3.30, False),
    ('kami', 7.20, 3.62, False),
    ('frontend-slides', 1.90, 2.95, False),
    ('guizang-ppt', 2.85, 3.50, False),
    ('awesome-ai-viz', 1.75, 4.62, False),
    ('awesome-ai-motion', 2.55, 5.12, False),
    ('isometric', 5.35, 4.80, False),
]
pairs = [(10, 11), (12, 13), (14, 15), (16, 17), (18, 19), (20, 21)]
coral_oval = sh[14]._element
black_oval = sh[12]._element
els = [(sh[o]._element, sh[l]._element) for o, l in pairs]
for _ in range(3):
    o = clone(s, sh[12])
    lab = clone(s, sh[13])
    els.append((o, lab))
R = 0.08  # 점 반지름(0.16in)
for (o, lab), (name, x, y, hot) in zip(els, points):
    fill = o.find('.//p:spPr/a:solidFill/a:srgbClr', NS)
    fill.set('val', 'FF5C35' if hot else '141414')
    set_off(o, x - R, y - R)
    set_off(lab, x + 0.14, y - 0.17)
    el_texts(lab, ['', name])
put(sh[22], ['9', '개 스킬의 분포'])
panel = [
    (24, 25, 26, 27, 'FILE DECK', 'PPTX·PDF로 바로 넘기는 덱', '4'),
    (29, 30, 31, 32, 'WEB DECK', '브라우저로 넘기는 HTML 덱', '2'),
    (34, 35, 36, 37, 'WEB PIECE', '덱에 끼우는 차트·모션', '2'),
    (39, 40, 41, 42, 'FILE PIECE', 'SVG·PNG 기술 도해', '1'),
]
FULL = 3.66
for a, b, c, bar, en, ko, n in panel:
    put(sh[a], en)
    put(sh[b], ko)
    put(sh[c], [n, '개'])
    sh[bar].width = Inches(FULL * int(n) / 4)
put(sh[44], '나눠 줄 파일이면 오른쪽 위, 링크로 보여 줄 덱이면 왼쪽 위에서 고른다.')
put(sh[45], '주: 위치는 스킬마다 기본 결과물 형식 기준(references/routing.md). 4 + 2 + 2 + 1 = 9개.')
notes(s, '지도. 카드뉴스는 웹 조각을 HTML 카드에 끼워 PNG로 굽는다.')

# 11 표 — 형식별 기본값 ----------------------------------------------
s = S[19]
sh = list(s.shapes)
put(sh[0], '형식을 말하지 않으면 편집 가능한 PPTX 16:9, 8—12장으로 만든다')
put(sh[1], ['04', '  —  DEFAULTS'])
t = [x for x in sh if x.has_table][0].table
rows = list(t.rows)
cell(rows[0].cells[0], 'REQUEST')
cell(rows[0].cells[1], ['01', '   CARD NEWS'], '카드뉴스·캐러셀')
cell(rows[0].cells[2], ['02', '   PPT'], '편집 가능한 PPTX')
cell(rows[0].cells[3], ['03', '   WEB DECK'], '웹 발표')
body = [
    ('이렇게 말하면', '"인스타에 올릴 카드뉴스"', '"발표자료 만들어 줘"', '"링크로 공유할 발표"'),
    ('크기', '4:5 · 1080×1350', '16:9 · 13.33×7.5in', '16:9 · 1920×1080'),
    ('엔진', 'HTML 카드 + design-pick 웹 팩', 'design-pick PPT 팩 · 모드 A', 'frontend-slides · guizang-ppt'),
    ('조각', 'awesome-ai-viz · motion', 'PPTX 원생 차트', 'awesome-ai-viz · motion'),
    ('검사', 'cards-to-png로 장마다 확인', 'LibreOffice 렌더 · 명세 10절', '장별 스크린샷'),
    ('분량', '6—8장', '8—12장', '8—12장'),  # 템플릿의 강조 행(6번째) 자리
    ('파일', 'PNG + PDF', 'PPTX + 예비 PDF', 'HTML + PDF'),
]
for row, vals in zip(rows[1:], body):
    for c, v in zip(row.cells, vals):
        ps = c.text_frame.paragraphs
        m = re.match(r'^([0-9—.]+)(\D.*)$', v)
        if len(ps[0].runs) == 2 and m:  # '8—12' + '장' 같은 숫자·단위 런
            cell(c, [m.group(1), m.group(2)])
        else:
            cell(c, v)
put(sh[4], '주: 기본값은 .claude/skills/slide-studio/SKILL.md 1·2절. 요청에 형식·크기·분량이 있으면 그 말을 따른다.')
notes(s, '기본값 표. 가운데 열(PPT)이 형식을 말하지 않았을 때의 기본이다.')

# 12 마무리 ----------------------------------------------------------
s = S[20]
sh = s.shapes
put(sh[0], ['다음 스킬의', '번호는 10입니다'])
put(sh[1], '새 스킬은 skills/에 서브모듈로 넣고, 같은 원고로 돌려 본 뒤 막힌 곳을 pitfalls.md에 한 줄로 더한다.')
put(sh[2], '10')
put(sh[11], ['SLIDE_MASTER', '   스킬 키트'])
put(sh[12], 'NEXT SKILL  —  № 10')
put(sh[14], 'GUIDE')
put(sh[15], '.claude/skills/slide-studio/SKILL.md')
put(sh[17], 'SAMPLES')
put(sh[18], 'samples/ · 스킬별 결과물 10세트')
put(sh[20], 'LOG')
put(sh[21], 'samples/test-log.md · 시행착오 34건')
put(sh[23], FOOTER_NEW)
notes(s, '마무리. 다음에 들일 스킬도 같은 절차(서브모듈 → 같은 원고로 시험 → 지침 한 줄)로 넣는다.')

# 장 고르기·순서 -----------------------------------------------------
ORDER = [0, 1, 2, 3, 6, 7, 9, 10, 14, 13, 19, 20]
sld = prs.slides._sldIdLst
ids = list(sld)
for i, el in enumerate(ids):
    if i not in ORDER:
        prs.part.drop_rel(el.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'))
    sld.remove(el)
for i in ORDER:
    sld.append(ids[i])

prs.core_properties.title = 'slide_master 스킬 키트'
prs.core_properties.author = 'slide_master'
prs.core_properties.subject = '카드뉴스·캐러셀·PPT 스킬 9개 소개'
prs.save(OUT)
print('saved', OUT, len(prs.slides), 'slides')
