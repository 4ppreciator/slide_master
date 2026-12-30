"""huashu-design 원생 PPTX 키트(pptx_kit.py)로 브리프 3장 덱을 만든다.
실행: cd samples/huashu-design/src && python3 build.py  →  ../cards-native.pptx"""
from pptx_kit import Kit

k = Kit(colors=dict(dk1='1A1A1A', lt1='F4F1EA', dk2='1A1A1A', lt2='D8D3C6', accent1='E4572E', accent2='6B6B6B'),
        latin='Arial', ea='Malgun Gothic', title=dict(size=30), number=dict(size=11))

# 1 표지 — 한 번만 바탕색을 바꾼다
s = k.slide(bg='dk2', notes='카드뉴스를 끝까지 보게 만드는 다섯 원칙. 숫자는 모두 가상 예시 데이터라고 먼저 말한다.')
x, w = k.col(1, 9)
k.text(s, x, 1.2, w, 0.5, '카드뉴스 원칙 노트 · 가상 예시 데이터', size=14, color='lt2')
k.text(s, x, 2.0, w, 2.6, ['끝까지 넘기는', '카드뉴스'], size=72, color='lt1', bold=True, line=1.05)  # wrap=False면 LibreOffice에서 들여 써졌다
k.text(s, x, 5.1, w, 0.8, '첫 장에서 멈추게 하고, 마지막 장에서 움직이게 하는 다섯 가지 원칙', size=20, color='lt2')
k.box(s, k.W - k.margin - 1.6, 1.2, 1.6, 1.6, color='accent1', name='강조 블록')
k.text(s, k.W - k.margin - 1.6, 1.2, 1.6, 1.6, '5', size=96, color='lt1', bold=True, align='center', anchor='middle', wrap=False)

# 2 큰 숫자 — 숫자와 단위는 한 텍스트 상자에 두 런으로
s = k.slide('숫자로 연 첫 장은 74%가 둘째 장으로 넘어갔다', notes='제목형 49%와 25%p 차이. 질문형은 68%.')
x, w = k.col(1, 7)
k.text(s, x, 1.9, w, 3.4, [[('74', dict(size=220, bold=True, color='accent1')), ('%', dict(size=90, bold=True, color='accent1'))]], wrap=False)
k.text(s, x, 5.95, w, 0.5, '숫자형 첫 장 → 2장 이동률', size=16, color='accent2')
x2, w2 = k.col(9, 4)
k.rule(s, x2, 2.2, x2 + w2, 2.2, color='lt2')
k.text(s, x2, 2.35, w2, 1.2, [[('68', dict(size=54, bold=True)), ('%', dict(size=24, bold=True))], '질문형 첫 장'], size=16, color='dk1')
k.rule(s, x2, 3.9, x2 + w2, 3.9, color='lt2')
k.text(s, x2, 4.05, w2, 1.2, [[('49', dict(size=54, bold=True, color='accent2')), ('%', dict(size=24, bold=True, color='accent2'))], '제목형 첫 장'], size=16, color='dk1')
k.text(s, k.margin, 6.7, 10, 0.4, '가상 예시 데이터(지어낸 수치). 첫 장 유형별로 2장까지 넘긴 비율.', size=12, color='accent2')

# 3 원생 막대 차트 — 강조는 15장 하나, 나머지는 옅은 회색
s = k.slide('10장을 넘기면 끝까지 보는 사람이 절반 아래로 줄었다', notes='5장 72, 7장 64, 10장 51, 15장 33. 차트는 오른쪽 클릭으로 데이터 편집 가능.')
x, w = k.col(1, 12)
k.chart(s, 'column', ['5장', '7장', '10장', '15장'], {'완독률(%)': (72, 64, 51, 33)}, x, 1.7, w, 4.8,
        colors=['lt2'], fmt='0', highlight={3: 'accent1'}, label_size=28, size=16, vmax=80)
k.text(s, k.margin, 6.7, 10, 0.4, '가상 예시 데이터(지어낸 수치). 카드 장수별로 마지막 장까지 넘긴 비율(%).', size=12, color='accent2')

# 키트는 모든 런에 lang="zh-CN"을 붙인다. 한국어 덱이면 맞춤법 검사 언어가 중국어가 되므로 ko-KR로 바꾼다.
for sl in k.p.slides:
    for el in sl.shapes._spTree.iter():
        if el.tag.endswith('}rPr') or el.tag.endswith('}endParaRPr') or el.tag.endswith('}defRPr'):
            if el.get('lang') == 'zh-CN':
                el.set('lang', 'ko-KR')
k.save('../cards-native.pptx', title='끝까지 넘기는 카드뉴스')
print('saved ../cards-native.pptx')
