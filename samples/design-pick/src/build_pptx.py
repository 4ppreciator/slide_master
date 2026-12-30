"""design-pick 'ppt-editorial-magazine' 팩, 모드 A(템플릿 원형 교체)로 브리프 4장 덱을 만든다.
실행: python3 samples/design-pick/src/build_pptx.py  →  samples/design-pick/editorial-magazine.pptx
"""
import copy, os
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.util import Inches
from pptx.dml.color import RGBColor

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
TPL = os.path.join(ROOT, 'skills/design-diversity/design-packs/ppt-editorial-magazine/template.pptx')
OUT = os.path.join(ROOT, 'samples/design-pick/editorial-magazine.pptx')
VERM = RGBColor(0xA8, 0x31, 0x2A)  # 템플릿 강조 막대 색 그대로

prs = Presentation(TPL)

# 1) 원형 고르기: 표지(1) · 큰 숫자(11) · 색면 풀쿼트(6) · 히어로 막대(12)
keep = [0, 10, 5, 11]
lst = prs.slides._sldIdLst
ids = list(lst)
for i, el in enumerate(ids):
    if i not in keep:
        prs.part.drop_rel(el.rId)
        lst.remove(el)
for i in keep:  # 순서 재배열
    lst.remove(ids[i]); lst.append(ids[i])
cover, big, quote, bars = prs.slides

# 레이아웃에 박힌 러닝 헤드·폴리오(템플릿 가상 브랜드 'OROT 오롯')를 덱 이름으로 바꾼다
for lay in prs.slide_layouts:
    for sh in lay.shapes:
        if not sh.has_text_frame:
            continue
        for par in sh.text_frame.paragraphs:
            for r in par.runs:
                r.text = (r.text.replace('OROT', 'CARD').replace('  ANNUAL 2026', '  NOTE 2026')
                          .replace('오롯 애뉴얼  ·  07호', '카드뉴스 원칙 노트  ·  01호'))


def walk(shapes):
    for sh in shapes:
        if sh.shape_type == 6:
            yield from walk(sh.shapes)
        else:
            yield sh


def runs_set(slide, sid, *paras):
    """런 서식을 그대로 두고 글자만 바꾼다. paras = 문단마다 런 글자 리스트."""
    sh = next(s for s in walk(slide.shapes) if s.shape_id == sid)
    for par, texts in zip(sh.text_frame.paragraphs, paras):
        for r, t in zip(par.runs, texts):
            r.text = t
        for r in par.runs[len(texts):]:
            r.text = ''


def drop(slide, *sids):
    for sh in list(walk(slide.shapes)):
        if sh.shape_id in sids:
            sh._element.getparent().remove(sh._element)


# 표지 ----------------------------------------------------------------------
runs_set(cover, 2, ['끝까지', '넘기는 법'])
# 템플릿 제목에는 두 런 사이에 <a:br>이 이미 있다(python-pptx runs에는 안 보인다). 따로 넣지 않는다.
runs_set(cover, 3, ['첫 장의 74%를 다음 장으로 넘긴 건 숫자였다. 끝까지 읽히는 카드뉴스의 다섯 원칙을 가상 예시 데이터로 정리했다.'])
runs_set(cover, 31, ['CARD'])
runs_set(cover, 33, ['NOTE 2026'])
runs_set(cover, 34, ['ISSUE NO. 01'])
runs_set(cover, 35, ['카드뉴스 원칙 노트  ·  스킬 테스트 샘플  ·  가상 예시 데이터'])
runs_set(cover, 36, ['COVER STORY  —  02'])
runs_set(cover, 38, ['02']); runs_set(cover, 39, ['첫 장']); runs_set(cover, 40, ['숫자로 연 첫 장의 74%'])
runs_set(cover, 42, ['03']); runs_set(cover, 43, ['한 장 한 메시지']); runs_set(cover, 44, ['메시지는 하나만 남긴다'])
runs_set(cover, 46, ['04']); runs_set(cover, 47, ['분량']); runs_set(cover, 48, ['15장이면 셋 중 하나만 끝까지'])
runs_set(cover, 49, ['COVER  —  템플릿 정물 이미지 자리 · 사진 미삽입'])

# 큰 숫자 --------------------------------------------------------------------
runs_set(big, 2, ['숫자로 연 첫 장은 74%가 다음 장으로 넘어갔다'])
runs_set(big, 3, ['CARD NEWS NOTE  ·  첫 장'])
runs_set(big, 4, ['첫 장 유형별 2장 이동률  —  가상 예시'])
runs_set(big, 19, ['74'])
runs_set(big, 22, ['숫자형 첫 장의 2장 이동률', '   제목형 첫 장은 49%'])
runs_set(big, 24, ['49', ' → 74%'])
runs_set(big, 25, ['제목만 쓴 첫 장보다 25%p 높다. 질문으로 연 첫 장(68%)이 그 사이에 섰다.'])
runs_set(big, 27, ['6', ' %p'])
runs_set(big, 28, ['질문형 첫 장(68%)과의 차이. 숫자가 질문보다 조금 더 손을 멈춰 세웠다.'])
runs_set(big, 29, ['주  ', '가상 예시 데이터(지어낸 수치). 첫 장 유형별로 2장까지 넘긴 비율.'], ['출처  ', '스킬 테스트 브리프 samples/brief.md'])

# 색면 풀쿼트 ----------------------------------------------------------------
runs_set(quote, 2, ['CARD', '  NOTE 2026'])
runs_set(quote, 3, ['PRINCIPLE 02  ·  한 장 한 메시지'])
runs_set(quote, 5, ['1'])
runs_set(quote, 7, ['카드 1장에 메시지 1개. 둘이면 하나도 남지 않는다.'])
runs_set(quote, 9, ['편집 메모', '   카드뉴스 원칙 노트  ·  03쪽'])
runs_set(quote, 10, ['원칙 02  ', '남는 메시지는 다음 장으로 넘긴다 — 7장 덱이면 메시지도 일곱 개'])

# 히어로 막대 ----------------------------------------------------------------
runs_set(bars, 2, ['10장을 넘기면 완독률이 급감했다'])  # 제목이 두 줄이면 차트 꼭대기와 겹친다
runs_set(bars, 3, ['CARD NEWS NOTE  ·  분량'])
runs_set(bars, 4, ['PRINCIPLE 05  ·  카드 장수별 완독률'])
runs_set(bars, 6, ['완독률 변화  ·  5장 → 15장'])
runs_set(bars, 7, ['−39', '%p'])
runs_set(bars, 8, ['72% → 33%, 셋 중 하나만 남았다'])
runs_set(bars, 41, ['주  ', '가상 예시 데이터(지어낸 수치). 카드 장수별로 마지막 장까지 넘긴 비율(%).'], ['출처  ', '스킬 테스트 브리프 samples/brief.md'])
# 4분할 내역·전년 대비·새 매장 행은 이 데이터에 없으므로 지운다
drop(bars, *range(9, 21), *range(21, 41))
chart_sh = next(s for s in bars.shapes if s.has_chart)
chart_sh.height = Inches(4.70)
cd = CategoryChartData()
cd.categories = ['5장', '7장', '10장', '15장']
cd.add_series('완독률', (72, 64, 51, 33))
chart = chart_sh.chart
chart.replace_data(cd)
chart.value_axis.maximum_scale = 80  # 템플릿 축은 0~230 고정이라 새 값에 맞춘다
ser = chart.plots[0].series[0]
for dpt in ser._element.findall('{http://schemas.openxmlformats.org/drawingml/2006/chart}dPt'):
    ser._element.remove(dpt)  # 옛 강조 막대(6번째) 서식 지우기
pt = ser.points[3]
pt.format.fill.solid(); pt.format.fill.fore_color.rgb = VERM
# 주석 묶음(연평균 자리)을 낮은 막대(15장) 위 빈 곳으로 옮긴다
dx = Inches(9.35) - Inches(0.70)
for sid in (6, 7, 8):
    sh = next(s for s in bars.shapes if s.shape_id == sid)
    sh.left = sh.left + dx

prs.save(OUT)
print('saved', OUT)
