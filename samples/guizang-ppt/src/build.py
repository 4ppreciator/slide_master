"""guizang-ppt 스위스 템플릿에 slides.html을 끼워 index.html을 만든다.
실행: python3 samples/guizang-ppt/src/build.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
tpl = open(os.path.join(ROOT, 'skills/guizang-ppt/assets/template-swiss.html'), encoding='utf-8').read()
slides = open(os.path.join(HERE, 'slides.html'), encoding='utf-8').read()
notes = '''const SPEAKER_NOTES = [
  { id: 'cover', title: '끝까지 넘기는 카드뉴스', section: '개막', minutes: 0.5,
    purpose: '주제와 결론 방향을 연다', talk: ['카드뉴스를 끝까지 보게 만드는 다섯 원칙을 다룬다', '숫자는 모두 가상 예시 데이터라고 먼저 밝힌다'],
    transition: '두 번째 원칙부터 바로 본다' },
  { id: 'one-message', title: '한 장 한 메시지', section: '원칙', minutes: 0.6,
    purpose: '가장 자주 어기는 원칙을 한 문장으로 각인', talk: ['메시지가 둘이면 독자는 둘 다 놓친다', '남는 메시지는 다음 장으로 넘기면 장수가 자연히 늘어난다'],
    transition: '그럼 장수는 얼마나 늘려도 되나' },
  { id: 'length', title: '분량과 완독률', section: '근거', minutes: 0.8,
    purpose: '분량의 상한을 데이터로 보여 준다', talk: ['5장 72%, 10장 51%, 15장 33%', '10장을 넘기면 절반 아래로 떨어진다'],
    transition: '세 가지만 기억하고 끝낸다' },
  { id: 'closing', title: '정리', section: '마무리', minutes: 0.5,
    purpose: '행동 세 가지로 정리', talk: ['첫 장은 숫자로', '한 장에 메시지 하나', '마지막 장엔 다음 행동'],
    transition: '질문 받기' }
];'''
out = tpl
out = out.replace('<html lang="zh-CN" data-family="swiss" data-medium="slide" data-theme="ikb">',
                  '<html lang="ko" data-family="swiss" data-medium="slide" data-theme="safety-orange">')
out = re.sub(r'<title>.*?</title>', '<title>끝까지 넘기는 카드뉴스 · Field Note 01</title>', out, count=1, flags=re.S)
# 한글 글꼴: 템플릿의 --sans-zh는 중국어(Noto Sans SC)라 Pretendard를 앞에 둔다
out = out.replace('</head>', '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">\n'
                  '<style>:root{--sans-zh:\'Pretendard\',\'Noto Sans SC\',sans-serif}</style>\n</head>', 1)
# 단축키 안내줄(중국어)을 한국어로
hint_a = out.index('<div id="hint"'); hint_b = out.index('</div>', hint_a)
hint = out[hint_a:hint_b]
for zh, ko in [('翻页', '넘기기'), ('静态', '정지'), ('总览', '전체 보기'), ('演讲模式', '발표자 모드'), ('快捷控制', '단축키')]:
    hint = hint.replace(zh, ko)
out = out[:hint_a] + hint + out[hint_b:]
out = out.replace("? '动态' : '静态'", "? '움직임' : '정지'")  # 저전력 버튼 라벨(스크립트가 다시 쓴다)
a = out.index('<div id="deck">') + len('<div id="deck">')
b = out.index('<div id="nav"></div>')
out = out[:a] + '\n' + slides + '\n</div>\n\n' + out[b:]
out = re.sub(r'const SPEAKER_NOTES = \[.*?\n\];', notes, out, count=1, flags=re.S)
dst = os.path.join(HERE, '..', 'index.html')
open(dst, 'w', encoding='utf-8').write(out)
print('saved', os.path.abspath(dst), '| [必填] left:', out.count('[必填]'))
