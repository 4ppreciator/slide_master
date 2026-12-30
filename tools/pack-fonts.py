#!/usr/bin/env python3
"""design-pick 팩이 쓰는 글꼴을 이 환경에 설치한다(PPT 렌더·HTML 스크린샷용).

쓰는 법:  python3 tools/pack-fonts.py <팩 slug> [<팩 slug> ...]
          python3 tools/pack-fonts.py --all      # 122개 팩 전부(오래 걸린다)

팩의 meta.yaml `fonts:` 목록을 읽고, 시스템에 없는 글꼴을 Google Fonts(fonts.googleapis.com →
fonts.gstatic.com, 이 환경에서 허용된 주소)에서 TTF로 받아 ~/.local/share/fonts/packs/ 에 넣는다.
Pretendard·Arial처럼 이미 있거나 시스템 글꼴인 것은 건너뛴다. Google Fonts에 없는 글꼴은 이름만 알린다.
"""
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = os.path.join(ROOT, 'skills', 'design-diversity', 'design-packs')
DEST = os.path.expanduser('~/.local/share/fonts/packs')
SKIP = {'arial', 'helvetica', 'times new roman', 'courier new', 'georgia', 'system'}
WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900]
# meta.yaml 이름과 Google Fonts 이름이 다른 것
ALIAS = {'nanum pen': 'Nanum Pen Script'}


def installed():
    out = subprocess.run(['fc-list', ':', 'family'], capture_output=True, text=True).stdout
    names = set()
    for line in out.splitlines():
        for part in line.split(','):
            names.add(part.strip().lower())
    return names


def pack_fonts(slug):
    meta = os.path.join(PACKS, slug, 'meta.yaml')
    if not os.path.exists(meta):
        sys.exit(f'팩이 없다: {slug}')
    text = open(meta, encoding='utf-8').read()
    block = re.search(r'^fonts:\n((?:[ \t]*-.*\n)+)', text, re.M)  # 항목이 0열에서 시작하는 팩도 있다
    if not block:
        return []
    return re.findall(r'name:\s*"?([^,"}]+?)"?\s*[,}]', block.group(1))


def fetch(family):
    got = 0
    safe = family.replace(' ', '')
    for w in WEIGHTS:
        q = urllib.parse.quote_plus(family) + f':wght@{w}'
        url = f'https://fonts.googleapis.com/css2?family={q}'
        try:
            css = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl/8'}), timeout=30).read().decode()
        except Exception:
            continue  # 그 굵기가 없다
        m = re.search(r'url\((https://fonts\.gstatic\.com/[^)]+\.ttf)\)', css)
        if not m:
            continue
        path = os.path.join(DEST, f'{safe}-{w}.ttf')
        if not os.path.exists(path):
            urllib.request.urlretrieve(m.group(1), path)
        got += 1
    return got


def main(argv):
    if not argv:
        sys.exit(__doc__)
    slugs = sorted(os.listdir(PACKS)) if argv == ['--all'] else argv
    os.makedirs(DEST, exist_ok=True)
    have = installed()
    wanted = []
    for slug in slugs:
        for name in pack_fonts(slug):
            key = name.strip().lower()
            if key in SKIP or key in have or name in wanted:
                continue
            name = ALIAS.get(key, name.strip())
            if name.lower() not in have and name not in wanted:
                wanted.append(name)
    if not wanted:
        print('필요한 글꼴이 모두 있다.')
        write_bold_alias()
        return
    for name in wanted:
        n = fetch(name)
        print(f'{"OK  " if n else "없음"} {name}' + (f' ({n}개 굵기)' if n else ' — Google Fonts에 없다. 팩 meta.yaml의 url에서 직접 받는다.'))
    subprocess.run(['fc-cache', '-f', DEST], check=False)
    write_bold_alias()


def write_bold_alias():
    """PPT 템플릿은 굵은 글꼴을 'Noto Serif KR Bold'처럼 이름으로 부른다. Google Fonts의 700 굵기 파일은
    family가 'Noto Serif KR'(스타일 Bold)이라 그 이름으로는 찾지 못하고 보통 굵기로 대체된다.
    받아 둔 글꼴마다 '<이름> Bold' → '<이름>' + bold 규칙을 fontconfig에 적는다."""
    fams = set()
    for f in os.listdir(DEST):
        if f.endswith('.ttf'):
            out = subprocess.run(['fc-scan', '--format', '%{family[0]}', os.path.join(DEST, f)], capture_output=True, text=True).stdout
            if out.strip():
                fams.add(out.strip())
    rules = ''.join(f"""
  <match target="pattern"><test name="family"><string>{fam} Bold</string></test>
    <edit name="family" mode="assign" binding="strong"><string>{fam}</string></edit>
    <edit name="weight" mode="assign" binding="strong"><const>bold</const></edit></match>""" for fam in sorted(fams))
    conf = os.path.expanduser('~/.config/fontconfig/conf.d/60-pack-fonts-bold.conf')
    os.makedirs(os.path.dirname(conf), exist_ok=True)
    open(conf, 'w', encoding='utf-8').write(f'<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>{rules}\n</fontconfig>\n')
    subprocess.run(['fc-cache', '-f'], check=False)


if __name__ == '__main__':
    main(sys.argv[1:])
