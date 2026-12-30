# 스킬별 사용 경로 (2026-12-30 테스트로 확인)

모든 경로는 저장소 루트 기준. 스킬 폴더 안의 파일은 고치지 않는다(복사해서 쓴다).

## design-pick — 디자인 팩 122개 (PPT 60 · 웹 30 · HTML 발표 32)

- 위치: `skills/design-diversity/skills/design-pick` (명세 `references/{slug}.md`), 팩 파일 `skills/design-diversity/design-packs/{slug}/`
- 고르기: SKILL.md의 팩 목록에서 목적·톤으로 고른다. 사용자가 고르게 하려면 `preview.webp` 두세 개를 보여 준다.
- PPT 팩(모드 A, 권장):
  1. `python3 tools/pack-fonts.py <slug>` (팩 글꼴 설치, 한 번)
  2. `template.pptx`를 python-pptx로 열어 쓸 원형만 남기고 순서를 바꾼다.
  3. 런 서식을 두고 `run.text`만 바꾼다. 차트는 `chart.replace_data()` 뒤 축 범위와 강조 막대(`c:dPt`)를 다시 맞춘다.
  4. 레이아웃의 러닝 헤드·폴리오 문구(템플릿 가상 브랜드)도 바꾼다.
  5. `soffice --headless --convert-to pdf` → PyMuPDF로 이미지 → 눈으로 확인 → 명세 10절 점검.
  - 예: `samples/design-pick/src/build_pptx.py`
- 웹·HTML 발표 팩: `design-packs/{slug}/template/index.html`을 복사해 채운다. 명세 머리말의 vercel 주소는 막혀 있으니 로컬 파일을 쓴다.
- 캐러셀에 쓸 때: 팩의 `tokens.json`(색·글꼴·간격)을 카드 CSS 변수로 옮긴다.

## frontend-slides — 애니메이션 단일 HTML 덱

- 위치: `skills/frontend-slides`. 1920×1080 고정 무대, `viewport-base.css` 전체를 인라인.
- 스타일: `STYLE_PRESETS.md`(안전한 프리셋 12개), `bold-template-pack/selection-index.json`(굵은 템플릿 34개) → 고른 것의 `design.md`만 읽는다.
- 원래 순서는 시안 3장 → 선택 → 전체. 사용자가 맡기면 하나를 골라 바로 만든다.
- 한글: 템플릿 글꼴 뒤에 `'Pretendard'`를 둔다. Pretendard는 jsDelivr CSS로 불러온다.
- PDF: `tools/frontend-slides-pdf.sh deck.html [out.pdf] [--compact]`. 덱에 `window.presentation.goToSlide(i)`를 열어 두고 `prefers-reduced-motion` 대응을 넣는다.
- 확인: `node tools/shot.cjs deck.html --w 1920 --h 1080 --wait 2500 --pages N --out-pattern "shot-%02d.png"`
- 배포(Vercel)는 사용자가 요청할 때만.
- 예: `samples/frontend-slides/src/deck.src.html`

## guizang-ppt — 가로 넘김 HTML 덱 (잡지풍 A · 스위스풍 B)

- 위치: `skills/guizang-ppt` (스킬 이름 `guizang-ppt-skill`). 템플릿 `assets/template.html`(A), `assets/template-swiss.html`(B).
- 스위스풍은 잠금 모드: 모든 장에 `data-layout="S01~S22"`(표지·마무리 `SWISS-COVER-ASCII`/`SWISS-CLOSING-ASCII`). 데이터 종류에 맞는 판형만.
- 클래스·애니메이션 이름은 문서보다 템플릿 `<style>`과 `RECIPES`가 기준이다.
- 테마는 `<html data-theme>`만 바꾼다(스위스: ikb·lemon·lemon-green·safety-orange). 브랜드색은 `node scripts/gz-theme.mjs brand "#hex" --family swiss`.
- 한국어화: Pretendard를 불러와 `--sans-zh` 앞에 두고, 하단 단축키 안내(翻页·静态·总览·演讲模式)를 한국어로 바꾼다.
- 검사: `node scripts/validate-swiss-deck.mjs index.html`(렌더 측정 포함), `node scripts/validate-presenter-mode.mjs index.html`.
- 시작 전 업스트림 업데이트 확인(Step 0)은 하지 않는다(서브모듈 고정).
- 예: `samples/guizang-ppt/src/build.py` + `slides.html`

## huashu-design — 원생 PPTX 키트 · HTML 원형 · 애니메이션

- 위치: `skills/huashu-design`. 문서의 `$HD` = 이 경로.
- 편집 가능한 PPTX(기본 경로): `cp $HD/assets/pptx_kit.py <작업폴더>/` → `build.py`에서 `Kit(colors=..., latin='Arial', ea='Malgun Gothic')`
  → `k.slide()`, `k.text()`, `k.chart()`(원생 차트, 기본 장식 제거), `k.save()`.
  - 점검: `python3 $HD/scripts/polish.py shot deck.pptx` → `polish-log.md`에 라운드마다 "가장 거슬리는 세 곳"을 적는다.
  - 예비 PDF: `python3 $HD/scripts/pptx_preview.py deck.pptx --pdf deck.pdf`
  - 한국어 덱이면 저장 전에 `lang="zh-CN"`을 `ko-KR`로 바꾼다(예: `samples/huashu-design/src/build.py`).
- 옛 경로(HTML → PPTX): `node $HD/scripts/export_deck_pptx.mjs --slides <폴더> --out out.pptx` (제약 `references/editable-pptx.md` 부록).
- 이미지 생성은 `OPENAI_API_KEY`/`ARK_API_KEY`가 있어야 한다. 없으면 그 단계 없이.

## kami — 문서·카드·슬라이드 조판 (HTML → PDF)

- 위치: `skills/kami/skills/kami`. 한국어 템플릿 `assets/templates/*-ko.html`.
- 3:4 카드뉴스: `social-cards-ko.html` 통째로 복사 → `{{...}}` 자리 채우기 → 글꼴 경로 `../fonts/`를 스킬 `assets/fonts/`로 → 이미지 상대 경로.
  - 표지 제목은 두 줄 안(사진 칸이 top 640px 고정). 표지 사진·스크린샷 카드는 실제 이미지여야 한다(가짜 UI 금지).
- 슬라이드 PDF: `slides-weasy-ko.html`.
- 검사·마무리: `python3 scripts/build.py --deliver filled.html` → READY까지 고치고, `*-visual/` 페이지 이미지를 본다.
- 점검: `python3 scripts/build.py --doctor`.
- 예: `samples/kami/cards.html`

## presenton — 원격 PPTX·PDF·PNG (외부 전송)

- MCP 서버 `presenton`(`.mcp.json`). 연결이 없으면 ToolSearch로 "presenton"을 찾아 다시 연결.
- 순서: (시각 브리프가 없으면) `search_designs` → `search_icons` → HTML 작성 → `validate_presentation_html` → 형식마다 `export_html_presentation` → `create_presentation_preview` 한 번.
- HTML 계약: `#presentation-slides-wrapper`(래퍼에도 `w-[1280px]`) 안에 장마다 `w-[1280px] h-[720px] overflow-hidden`, Tailwind CDN, style 속성·블록 금지.
- 글꼴은 Google Fonts 시트만 인정(Pretendard jsDelivr는 오류) → Noto Sans KR. 한국어 글자 요소에 `break-keep`.
- 결과 파일은 `curl`로 받아 둔다. SKILL.md 5절 제한을 지킨다.
- 예: `samples/presenton/deck.html`

## awesome-ai-viz — 차트·도해 조각

- 위치: `skills/awesome-ai-viz`. `node scripts/find.mjs ...`는 스킬 폴더로 `cd`한 뒤.
- 덱이면 루트(장 순서) → 장마다 조합(`recipes/<slug>`) → 조각(`pieces/<slug>`). 조합을 복사해 `<script id="data">`만 바꾼다.
- 조각 주소: `pieces/<slug>/index.html?embed=1&bare=1&static=1&theme=fintech#data=<encodeURIComponent(JSON)>`, JSON에 `tokens`(색)를 함께.
- iframe은 `width`를 직접 준다. 독립 비율 값을 막대에 넣으면 `"show": "value"`.
- 예: `samples/awesome-ai-viz/src/slide.html`(16:9 장), `samples/carousel/cards.html`(카드 안 조각)

## awesome-ai-motion — 모션 효과 637개, 클립 렌더

- 위치: `skills/awesome-ai-motion`. 명령은 스킬 폴더로 `cd`한 뒤.
- 고르기: `jq` 로 `index.json`의 `purposes`·`useWhen`·`avoid` 확인 → `effects/<slug>/index.html`을 작업 폴더로 복사.
- 렌더: `node scripts/render.mjs <복사한 index.html> --embed --out <폴더>` → `clip.mp4`, `preview.gif`, `poster.jpg`.
- 크기: 렌더 옵션이 없다. 복사한 HTML의 `<body data-size="1080x1350">`(4:5) 또는 `"1080x1920"`(9:16).
- `--text`의 줄바꿈은 `$'첫 줄\n둘째 줄'`.
- 예: `samples/awesome-ai-motion/src/index.html`

## isometric-technical-drawing — 아이소메트릭 SVG 도해

- 위치: `skills/smintfy-skills/skills/isometric-technical-drawing`. `scripts/isometric.js`를 작업 폴더로 복사해 import.
- 모든 좌표는 `iso()`·`slab()`·`quad()` 등으로 계산. 데이터 → 형태 규칙을 한 문장으로 정하고, 양 끝 상태를 렌더해 겹침을 본다.
- 색: 덱 팔레트를 `--iso-surface`, `--iso-ink`, `--iso-accent`에.
- PNG: `node tools/shot.cjs drawing.svg out.png --w <W> --h <H>` (스킬 문서의 `chrome`은 이 환경에 없다).
- 예: `samples/isometric/src/carousel.mjs`
