# 스킬 테스트 기록

같은 원고(`samples/brief.md`)로 스킬마다 샘플을 만들며 겪은 시행착오와 해결책을 적는다.
라우팅 지침(`.claude/skills/slide-studio/`)의 "주의할 점"은 이 기록에서 나온다.

## awesome-ai-viz

- 결과: `samples/awesome-ai-viz/slide.webp` (16:9 차트 장, 조합 `one-number-proof`를 복사해 데이터만 교체)
- 시행착오 1: `bar-single-accent`는 강조 막대 안에 "전체 가운데 몫(%)"을 기본으로 보여 준다.
  서로 독립된 비율(74·68·49%)을 넣었더니 "전체 191% 가운데 39%"라는 틀린 숫자가 나왔다.
  → 데이터에 `"show": "value"`를 넣으면 값 그대로 나온다. 이 옵션은 dataShape 문서에 없고 조각 코드에만 있다.
- 시행착오 2: `line-short-points`는 꺾인 폭을 데이터 단위로 붙여 "−18%"로 썼다. 비율끼리의 차이는 %p다.
  차이에만 단위를 주는 옵션이 없어서 `unit`을 비우고(캡션에 "(%)") `deltaText`에 "%p 하락"을 적었다.
- 교훈: 조각에 넣은 숫자는 렌더 후 반드시 눈으로 읽는다. 부분-전체 관계가 아닌 값을 막대 조각에 넣을 때 특히.

## awesome-ai-motion

- 결과: `samples/awesome-ai-motion/clip.mp4`, `preview.gif` (4:5 1080×1350 카드뉴스 표지, `highlight-sweep` 응용)
- 시행착오 1: 렌더러에 화면 크기 옵션이 없고 스킬 문서는 1280×720만 말한다.
  → 공용 스크립트 `lib/stage.js`가 `<body data-size="1080x1350">`을 읽는다. 문서에 없는 기능이다. 세로면 `portrait` 클래스도 붙는다.
- 시행착오 2(이전 세션): `--text "첫 줄\n둘째 줄"`은 `\n`이 글자로 찍힌다. `$'첫 줄\n둘째 줄'`로 넘긴다.
- 시행착오 3(이전 세션): `--embed`여도 효과 설명 줄(`.lead`)은 남는다. 복사한 HTML에서 지운다.
- 교훈: 카드뉴스용 모션은 효과 하나를 고른 뒤 HTML을 복사해 4:5 레이아웃으로 다시 짜고, 타임라인 값(지속·시작)은 효과 카드의 기본값을 쓴다.

## isometric-technical-drawing

- 결과: `samples/isometric/carousel.svg`, `carousel.webp` (7장 캐러셀을 판 위에 눕히고, 설명 중인 장만 들어 올린 도해)
- 계산 모듈 `isometric.js`를 `samples/isometric/src/`로 복사해 썼다. 모든 좌표는 `iso()`·`slab()`·`quad()`로 구했다.
- 시행착오 1: 강조 장이 7장일 때 "지금 보는 장" 라벨과 "마지막 장" 라벨이 같은 자리에 겹친다. 스킬 규칙대로 양 끝 상태(1장·7장)를
  렌더해서 찾았다. → 강조 장이 마지막 장이면 두 번째 라벨을 빼게 고쳤다.
- 시행착오 2(이전 세션): 스킬 문서의 `chrome --headless`는 이 환경에 없다. `tools/shot.cjs`나 `google-chrome --no-sandbox`로 찍는다.
- 교훈: 색은 브리프 팔레트를 `--iso-surface/ink/accent`에 넣으면 덱과 같은 톤이 된다. 강조는 데이터가 정하는 한 곳만.

## design-pick (PPT 팩 `ppt-editorial-magazine`, 모드 A)

- 결과: `samples/design-pick/editorial-magazine.pptx`(편집 가능한 네이티브 PPTX 4장), `.pdf`, `slide-1~4.webp`
- 원형 4장(표지·큰 숫자·색면 풀쿼트·히어로 막대)만 남기고 python-pptx로 런 서식을 둔 채 글자만 바꿨다(`src/build_pptx.py`).
- 시행착오 1: 팩 글꼴(Playfair Display·Source Serif 4·Noto Serif KR·Nanum Pen Script)이 없어 LibreOffice가 대체 글꼴로 그렸다.
  → `tools/pack-fonts.py <slug>`를 만들었다. meta.yaml의 글꼴을 Google Fonts에서 TTF로 받아 설치한다(meta 이름 "Nanum Pen"은 별칭 처리).
- 시행착오 2: 템플릿은 굵은 글꼴을 "Noto Serif KR Bold"처럼 이름으로 부르는데, 받은 글꼴의 family는 "Noto Serif KR"이라 굵게 나오지 않았다.
  → 같은 도구가 fontconfig에 "<이름> Bold → <이름> + bold" 규칙을 적는다. `fc-match "Noto Serif KR Bold"`로 확인.
- 시행착오 3: 러닝 헤드·폴리오의 템플릿 가상 브랜드("OROT", "오롯 애뉴얼 07호")는 슬라이드가 아니라 **레이아웃**에 있다. 레이아웃 텍스트도 바꿔야 한다.
- 시행착오 4: 표지 제목 두 런 사이에 `<a:br>`이 이미 있는데 python-pptx `runs`에는 안 보인다. 줄바꿈을 또 넣었더니 둘째 줄이 내려가 부제와 겹쳤다.
- 시행착오 5: 인용문이 원문보다 길어 3줄이 되자 출처 줄과 겹쳤다. 쇼피스 장은 원문 길이 안에서 쓴다.
- 시행착오 6: `replace_data` 뒤에도 값축이 0~230으로 고정돼 막대가 낮게 나왔다 → `value_axis.maximum_scale` 재설정.
  제목이 두 줄이 되면 높은 막대 라벨과 겹쳐서 한 줄로 줄였다. 옛 강조 막대 서식(`c:dPt`)은 지우고 새 강조 막대에 다시 칠했다.
- 알려진 차이: LibreOffice 미리보기는 한글과 숫자·문장부호 사이에 간격을 더 넣는다("1 장", "넘어갔다 ."). PowerPoint·Keynote에서는 붙어 나온다.

## frontend-slides (굵은 템플릿 `neo-grid-bold`)

- 결과: `samples/frontend-slides/deck.html`(단일 HTML 5장, 화살표·스와이프·휠, E 키 편집), `deck.pdf`, `slide-1~5.webp`
- 스킬 순서는 "시안 3개 → 사용자 선택 → 전체 덱"이다. 테스트라서 선택 단계를 건너뛰고 `neo-grid-bold`의 design.md만 읽어 만들었다.
- 한글: 템플릿 글꼴 Space Grotesk에는 한글이 없다. `'Space Grotesk','Pretendard'` 순서로 두면 숫자·영문은 Space Grotesk, 한글은 Pretendard로 나온다.
  템플릿의 "제목은 모두 대문자" 규칙은 한글에 의미가 없어서 굵기(800)와 좁은 자간으로 대신했다.
- 시행착오 1: PDF 4장에서 막대가 비고 글자가 흐리게 찍혔다. 내보내기 코드가 장을 넘기고 약 0.5초 뒤에 캡처해서 애니메이션 중간이 찍힌다.
  → `tools/frontend-slides-pdf.sh`가 브라우저를 `prefers-reduced-motion: reduce`로 연다. 스킬이 모든 덱에 이 대응을 요구하므로 최종 상태가 찍힌다.
- 시행착오 2: 내보내기 코드는 `window.presentation.goToSlide(i)`로 장을 넘기고 `.active`만 붙인다. 덱이 `.visible`로 애니메이션을 걸면 그 클래스가 안 붙는다.
  → 덱에서 `window.presentation`과 `goToSlide`를 열어 두면 덱 자체의 장 전환 로직이 돈다.
- 시행착오 3: 원칙 번호를 데이터 장에 붙였다가 "PRINCIPLE 06"이 생겼다. 원고의 원칙 개수(5)와 장 번호를 맞춰 다시 붙였다.

## guizang-ppt (스위스 국제주의 스타일, 테마 `safety-orange`)

- 결과: `samples/guizang-ppt/index.html`(가로 넘김 4장, 발표자 모드 P·전체 보기 ESC), `slide-1~4.webp`
- 검사: `validate-swiss-deck.mjs` 통과(4장), `validate-presenter-mode.mjs` 오류 0.
- 시행착오 1: 스위스 스타일은 잠금 모드라 모든 장에 `data-layout="S01~S22"`(표지·마무리는 `SWISS-COVER-ASCII`/`SWISS-CLOSING-ASCII`)가 있어야 한다.
  데이터 종류가 판형과 맞아야 한다: 4개 값 비교 → S06 KPI 타워, 5~10개 → S07 가로 막대. 3개짜리 첫 장 데이터는 넣을 판형이 없어서 문장 장(S09)으로 바꿨다.
- 시행착오 2: 문서(layouts-swiss.md)의 애니메이션 이름과 클래스가 템플릿과 다르다. 문서의 `tower-grow`·`.kpi-tower-row`는 템플릿에 없고
  실제로는 `measure-up`·`.bar-towers/.bar-tower`다. 스킬 규칙대로 "템플릿 `<style>`과 `RECIPES`가 기준"으로 맞췄다.
- 시행착오 3: 한글 글꼴. 템플릿의 `--sans-zh`는 중국어용(Noto Sans SC)이다. Pretendard를 불러와 `--sans-zh` 앞에 넣었다.
- 시행착오 4: 화면 아래 단축키 안내와 저전력 버튼 라벨이 중국어(翻页·静态·总览·演讲模式)다. 빌드 스크립트에서 한국어로 바꾼다.
  오른쪽 아래에 둔 작은 라벨이 이 안내줄과 겹쳐서 뺐다.
- 시행착오 5: `file://`로 열면 템플릿이 먼저 부르는 로컬 `assets/motion.min.js`가 모듈 CORS로 막히고 jsDelivr CDN으로 넘어간다.
  오프라인에서 애니메이션까지 보려면 덱 폴더에 `assets/motion.min.js`를 두고 `python3 -m http.server`로 연다.
- 남은 경고: "M1 content reaches 860px"와 마무리 장 간격 경고는 손대지 않은 원본 템플릿에서도 똑같이 나온다(템플릿 고유).
- 생략: 스킬 Step 0(시작 전 업스트림 업데이트 확인)은 이 프로젝트에서 하지 않는다. 서브모듈은 고정 커밋이고, 올릴 때는 따로 갱신한다.

## kami (3:4 세로 카드뉴스 `social-cards-ko`)

- 결과: `samples/kami/cards.html`, `cards.pdf`(1242×1660 5장), `card-1~5.webp`. `--deliver` 판정 READY(오류 0, 경고 0).
- 다른 스킬 결과물을 재료로 썼다: 표지 사진 자리에 아이소메트릭 도해, 스크린샷 카드에 awesome-ai-viz 차트.
- 시행착오 1: 템플릿 머리를 `<body>` 문자열 기준으로 잘랐더니 CSS 주석 속 "<body>"에서 잘려 `<style>`이 닫히지 않았다(`math` 검사 오류).
  → 줄 단위 `\n<body>\n`으로 자른다. 템플릿을 복사해 채울 때는 통째로 복사한 뒤 `{{...}}` 자리만 바꾸는 편이 안전하다.
- 시행착오 2: 표지 제목이 세 줄이 되자 "원칙"이 사진 위에 올라갔다(`card fit` 오류). 사진 칸이 top 640px에 고정이라 제목은 두 줄 안이어야 한다.
  → 제목을 "끝까지 넘기는 카드뉴스"로 줄이고 "5가지 원칙"은 부제로 옮겼다.
- 시행착오 3: 글꼴 경로 `../fonts/`는 템플릿 폴더 기준이다. 다른 폴더에 저장하면 스킬의 `assets/fonts/`로 고쳐야 한다(실패하면 jsDelivr로 받아 온다).
- 교훈: 가로 그림(16:9 차트, 가로 도해)을 3:4 사진 칸에 넣으면 잘린다. 흰 바탕에 맞춰 넣은 이미지를 따로 만든다.

## huashu-design (원생 PPTX 키트)

- 결과: `samples/huashu-design/cards-native.pptx`(편집 가능 3장, 막대는 오른쪽 클릭으로 데이터 편집되는 원생 차트), `cards-native.pdf`, `slide-1~3.webp`, `polish-log.md`
- 발견: 편집 가능한 PPTX의 기본 경로가 바뀌었다. 지금은 `assets/pptx_kit.py`를 복사해 `build.py`로 짜는 python-pptx 방식이고,
  HTML → `export_deck_pptx.mjs`는 "Python이 없을 때의 옛 경로"로 밀려났다. 점검은 `scripts/polish.py shot`, 예비 PDF는 `scripts/pptx_preview.py --pdf`.
- 점검 루프: `polish.py shot`이 장마다 PNG와 접촉표를 만들고 작은 글자·겹침·글꼴 누락을 표시한다. 라운드마다 `polish-log.md`에
  "가장 거슬리는 세 곳"을 적어야 다음 라운드에서 경고가 사라진다(안 적으면 경고를 낸다).
- 시행착오 1: `wrap=False` 제목 상자가 LibreOffice 미리보기에서 들여 써졌다 → `wrap=True`와 충분한 폭.
- 시행착오 2: 220pt 큰 숫자 상자 아래 설명줄이 겹쳤다 → 설명줄을 0.55in 내림. 각주 11pt는 하한(12pt) 미달 경고 → 12pt.
- 시행착오 3: 키트가 모든 글자에 `lang="zh-CN"`을 붙인다. 한국어 덱이면 PowerPoint 맞춤법 검사가 중국어로 잡히므로 저장 전에 `ko-KR`로 바꿨다.
- 글꼴: 납품 파일은 받는 사람 PC에 있는 글꼴(라틴 Arial, 한글 Malgun Gothic)로 지정했다. 이 환경 미리보기에서는 Noto Sans CJK SC로 대체돼 보인다.

## presenton (원격 서버 내보내기)

- 결과: `samples/presenton/deck.html`(보낸 HTML), `deck.pptx`·`deck.pdf`(서버에서 받아 저장), `slide-1~3.webp`(PNG 내보내기 ZIP에서)
- 순서: `search_designs`(동작 확인만, 브리프 팔레트를 썼으므로 design_id 없음) → `search_icons` → `validate_presentation_html` → 형식마다 `export_html_presentation`(pptx·pdf·png) → `create_presentation_preview`.
- 보낸 것: 지어낸 테스트 원고와 Presenton 공개 아이콘 URL 하나. 이미지 업로드(`import_public_image`) 없음. 미리보기·내려받기 링크는 24시간 뒤 만료되므로 파일을 저장소에 받아 두었다.
- 시행착오 1(이전 세션): 래퍼 `#presentation-slides-wrapper`에도 `w-[1280px]`가 있어야 한다.
- 시행착오 2: jsDelivr의 Pretendard CSS를 `<link>`로 불러와도 "글꼴 시트로 불러오지 않았다" 오류가 난다. 검사기는 Google Fonts 시트만 인정했다.
  → Google Fonts의 Noto Sans KR로 바꾸고 `font-['Noto_Sans_KR']`. Pretendard를 꼭 써야 하면 Presenton 말고 다른 엔진을 쓴다.
- 시행착오 3: `<img>`에 `object-contain`/`object-cover`가 없으면 경고.
- 시행착오 4(결과물에 남은 결함): 표지 부제의 "원칙."이 "원 / 칙."으로 음절 중간에서 끊겼다. 한국어는 글자 요소마다 Tailwind `break-keep`(word-break: keep-all)을 붙여야 한다.
- PPTX 확인: 글자는 모두 텍스트 상자, 막대는 도형으로 들어와 편집할 수 있다(원생 차트는 아니다).

## 4:5 캐러셀 조합 샘플 (HTML + awesome-ai-viz + `tools/cards-to-png.cjs`)

- 결과: `samples/carousel/cards.html`(1080×1350 7장), `card-1~7.webp`. 인스타그램 캐러셀 기본 비율.
- 구성: 브리프 팔레트 + Pretendard로 HTML 카드를 직접 짜고, 5번 장에만 awesome-ai-viz 조각(`bar-single-accent`)을 iframe으로 끼웠다.
- 새 도구: `tools/cards-to-png.cjs <cards.html> <폴더>` — 한 파일에 쌓은 `.card`를 장마다 PNG로 저장한다.
- 시행착오 1: iframe에 `left`·`right`만 주면 늘어나지 않고 기본 너비 300px로 그려진다 → `width`를 직접 준다.
- 시행착오 2: 조각은 화면에 보일 때 그리기 시작한다. 아래쪽 장은 화면 밖이라 빈 칸으로 찍혔다 → 도구가 장마다 스크롤한 뒤 기다리고 찍게 고쳤다.
- 시행착오 3: `bar-single-accent`는 강조하지 않은 막대를 순위별로 진한 회색부터 칠한다. "강조색 하나" 장에서는 `--mark-s1~3`을 같은 옅은 회색으로 맞췄다.
