# 테스트에서 겪은 실수와 해결책

스킬마다 제작 전에 해당 절을 읽는다. 원본 기록과 결과물: `samples/test-log.md`, `samples/<스킬>/`.
새 실수를 겪으면 여기에 한 줄로 더한다(무엇이 → 왜 → 어떻게).

## 모든 스킬 공통
- 렌더한 이미지를 직접 본다. 검사기 통과 ≠ 보기 좋음. 숫자, 겹침, 잘림, 한국어 음절 중간 줄바꿈을 본다.
- 한국어 HTML에는 `word-break: keep-all`(Tailwind `break-keep`). 빠지면 "원칙."이 "원 / 칙."으로 끊긴다.
- 숫자 라벨은 한 번 더 읽는다. 조각·키트가 단위를 자동으로 붙이거나(%↔%p) 합계 비율로 바꿔 보여 줄 수 있다.
- 장 번호·원칙 번호는 원고 개수와 맞춘다("PRINCIPLE 06" 같은 실수).
- 양 끝 상태(첫 장·마지막 장, 최솟값·최댓값)를 렌더해서 라벨 겹침을 찾는다.
- HTML 카드에서 `.카드 .영역 p{font-size}` 같은 자손 선택자가 거대 숫자 `<p class="giant">`의 `font` 지정을 이긴다(34가 26px로 찍힘) → 거대 요소는 같은 깊이의 선택자로 쓰거나 `span`에 건다.
- 웹 팩의 색면 반점(`#ink` 필터)이 작은 글자 위에서 거칠다 → 명세대로 `feColorMatrix` 끝 상수(리소 팩 9)를 10 안팎으로 올려 반점을 줄인다.
- 이 환경의 LibreOffice 미리보기는 한글과 숫자·문장부호 사이를 띄워 그린다("1 장"). PowerPoint에서는 붙는다. 미리보기 차이라고 보고한다.

## awesome-ai-viz
- `bar-single-accent`는 강조 막대에 "전체 가운데 몫"을 보여 준다. 서로 독립된 비율이면 `"show": "value"`(문서에 없음).
- `line-short-points`의 변화폭은 데이터 단위로 붙는다. 비율 차이는 `unit: ""` + `deltaText: "%p 하락"`.
- `bar-single-accent`는 강조하지 않은 막대를 순위별로 진한 회색부터 칠한다. 한 곳만 강조하려면 `--mark-s1~s3`를 같은 옅은 색으로.
- iframe은 `left`/`right`로 늘어나지 않는다. `width`를 직접.
- 조각은 화면에 보일 때 그린다. 긴 페이지를 찍으면 아래 카드가 비므로 `tools/cards-to-png.cjs`(장마다 스크롤)로 찍는다.
- `find.mjs`는 스킬 폴더 안에서만 출력한다.

## awesome-ai-motion
- 크기 옵션이 없다 → `<body data-size="1080x1350">`.
- `--text` 줄바꿈은 `$'a\nb'`. 줄 수 = 문구 자리 수.
- `--embed`여도 `.lead` 설명 줄이 남는다 → 복사본에서 지운다.
- 원본을 덮어쓰지 않게 효과 폴더를 복사하고 `--out`을 준다.

## isometric-technical-drawing
- `chrome` 명령이 없다 → `tools/shot.cjs` 또는 `google-chrome --headless --no-sandbox`.
- 강조 위치가 바뀌는 도해는 양 끝 상태를 모두 렌더(라벨 겹침).
- 3:4·4:5 사진 칸에 넣을 때는 흰 바탕 캔버스에 맞춰 넣은 이미지를 따로 만든다(가로 그림은 잘린다).

## design-pick (PPT 팩)
- 팩 글꼴이 없으면 대체 글꼴로 그려진다 → `python3 tools/pack-fonts.py <slug>` 먼저.
- 템플릿이 "Noto Serif KR Bold"처럼 굵기를 이름으로 부른다 → 같은 도구가 fontconfig 별칭을 만든다(`fc-match`로 확인).
- 러닝 헤드·폴리오의 가상 브랜드(OROT 등)는 **레이아웃**에 있다 → `prs.slide_layouts`의 글자도 바꾼다.
- 런 사이 `<a:br>`은 python-pptx `runs`에 안 보인다. 줄바꿈을 더 넣기 전에 XML을 확인한다.
- 쇼피스 장(풀쿼트·큰 숫자)은 원문 길이 안에서 쓴다. 넘치면 다음 요소와 겹친다.
- 차트 `replace_data` 뒤 값축 최대(`value_axis.maximum_scale`)와 강조 막대 서식(`c:dPt`)을 다시 맞춘다.
- 명세 머리말의 vercel 템플릿 주소는 막혀 있다 → `skills/design-diversity/design-packs/{slug}/` 로컬 파일.
- 플레이트에 실제 이미지를 넣을 때 `add_picture`는 맨 위에 쌓여 번호·캡션을 가린다 → 그림 요소를 플레이트 사각형 자리로 옮기고(`rect._element.addprevious(pic._element)`) 사각형과 추상 도형을 지운다.
- 플레이트 판 색은 템플릿 칸 색(어두움·coral·돌색·흰색)을 그대로 쓴다. 캡션 글자색이 그 판에 맞춰져 있어서, 판 색을 바꾸면 흰 글자가 밝은 판 위에 남는다.
- 표·스펙 시트의 강조 행·열 위치는 템플릿이 정해 둔다(Folio 표는 6번째 행, 가운데 열) → 결론이 될 행을 그 자리로 옮긴다.
- 점·라벨을 복제해 늘릴 때 `p:cNvPr` id를 새 값으로 바꾼다. 같은 id가 겹치면 PowerPoint가 파일을 고치려 들 수 있다.
- 회색 라벨 칸에 한글을 넣으면 대문자 자간이 한글에도 걸려 "첫 렌 더"처럼 벌어진다 → 그런 칸은 영문 라벨로 쓴다.
- `pack-fonts.py`가 `fonts:` 목록이 0열에서 시작하는 meta.yaml을 읽지 못해 "글꼴이 모두 있다"고 넘어갔다(Folio 팩) → 고쳤다. 설치 뒤 `fc-list | grep <글꼴>`로 확인한다.

## frontend-slides
- 시안 3장 → 선택 단계는 사용자가 맡기면 건너뛴다(하나를 골라 바로).
- 템플릿 라틴 글꼴에는 한글이 없다 → 글꼴 목록에 `'Pretendard'`를 뒤에 덧붙인다. "모두 대문자" 규칙은 굵기·자간으로 대신.
- PDF가 애니메이션 중간을 찍는다 → `tools/frontend-slides-pdf.sh`(동작 줄이기 모드) + 덱에 `prefers-reduced-motion` 대응.
- 내보내기 코드는 `window.presentation.goToSlide(i)`를 부른다 → 덱에서 열어 둔다.
- 스킬의 `export-pdf.sh`·`deploy.sh`는 쓰지 않는다.

## guizang-ppt
- 스위스풍: 모든 장에 `data-layout`. 데이터 개수가 판형과 맞아야 한다(4개 비교 S06, 5~10개 S07). 맞는 판형이 없으면 문장 장(S09)으로.
- 문서의 클래스·애니메이션 이름(`tower-grow`, `.kpi-tower-row`)이 템플릿과 다르다 → 템플릿 `<style>`/`RECIPES`(`measure-up`, `.bar-towers`).
- 한글 글꼴: Pretendard를 `--sans-zh` 앞에.
- 하단 안내줄이 중국어 → 빌드에서 한국어로 바꾼다. 오른쪽 아래 작은 라벨은 안내줄과 겹친다.
- `file://`에서 로컬 `motion.min.js`는 CORS로 막히고 CDN으로 넘어간다. 오프라인 확인은 `python3 -m http.server`.
- "M1 content reaches 860px"와 마무리 장 간격 경고는 원본 템플릿에도 있다(무시 가능).

## kami
- 템플릿은 통째로 복사해 `{{...}}`만 바꾼다. 문자열 `<body>`로 자르면 CSS 주석에서 잘린다.
- `social-cards-ko` 표지 제목은 두 줄 안(사진 칸이 top 640px 고정, 세 줄이면 card fit 오류).
- 글꼴 경로 `../fonts/`는 템플릿 폴더 기준 → 다른 곳에 저장하면 스킬 `assets/fonts/`로.
- 끝은 항상 `build.py --deliver`가 READY.
- TsangerJinKai는 상업적 이용에 라이선스 필요.

## huashu-design
- 편집 가능한 PPTX 기본 경로는 `assets/pptx_kit.py`(python-pptx). HTML → `export_deck_pptx.mjs`는 옛 경로.
- `polish.py shot` 라운드마다 `polish-log.md`에 "가장 거슬리는 세 곳"을 적어야 경고가 사라진다.
- `wrap=False` 제목은 LibreOffice에서 들여 써진다 → `wrap=True`.
- 큰 숫자(200pt 이상) 상자는 아래 요소와 겹치기 쉽다. 각주는 12pt 이상.
- 키트가 `lang="zh-CN"`을 붙인다 → 한국어 덱은 저장 전에 `ko-KR`.
- `npm install` 금지(lock의 Playwright 1.59가 환경과 다름). `node_modules`는 시작 스크립트가 만든다.

## presenton
- 래퍼에도 `w-[1280px]`.
- Pretendard(jsDelivr)는 검사 오류 → Google Fonts 시트(Noto Sans KR 등).
- `<img>`에 `object-contain`/`object-cover`.
- 한국어 글자 요소에 `break-keep`.
- 막대는 도형으로 들어간다(원생 차트 아님). 데이터 편집이 필요한 차트면 design-pick·huashu 경로.
- 링크 24시간 만료 → 파일을 받아 둔다. 외부 전송 동의 없이는 쓰지 않는다.
