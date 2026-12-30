# slide_master

슬라이드, 카드뉴스, 캐러셀을 만드는 작업 공간. 외부 스킬은 `skills/` 아래 git 서브모듈로 두고,
`.claude/skills/`에 링크해 프로젝트 스킬로 쓴다. 클라우드 세션 시작 시
`.claude/hooks/session-start.sh`가 비어 있는 서브모듈을 받아 오고, 스킬 스크립트에 필요한
글꼴·Python·npm 패키지를 설치한다(이미 있으면 건너뛴다). 서브모듈 안의 파일은 고치지 않는다.
환경에 맞추는 일은 시작 스크립트나 `tools/`의 래퍼로 한다.

## 제작 요청이 오면 먼저 할 일

PPT·발표자료·카드뉴스·캐러셀·인스타 게시물·차트·발표 영상 요청은 요청이 막연해도 먼저 `slide-studio` 스킬
(`.claude/skills/slide-studio/SKILL.md`)을 읽는다. 결과물 형식·크기·기본값과 쓸 스킬, 검사 방법이 정해져 있다.
스킬별 함정은 `references/pitfalls.md`, 실제 샘플과 시행착오 기록은 `samples/`(`samples/test-log.md`)에 있다.
새로 겪은 실수와 해결책은 `pitfalls.md`에 한 줄로 더한다.

## 이 환경의 도구 (`tools/`)

- `shot.cjs` — HTML·SVG 스크린샷. `--pages N --out-pattern "s-%02d.png"`이면 → 키로 넘기며 장마다 찍는다.
- `cards-to-png.cjs <cards.html> <폴더>` — 한 파일에 쌓은 `.card`를 장마다 PNG로(캐러셀·카드뉴스). 장마다 스크롤한 뒤 찍어서
  화면에 보일 때 그리는 iframe 조각도 나온다.
- `pack-fonts.py <slug>|--all` — design-pick 팩의 글꼴(meta.yaml)을 Google Fonts에서 받아 설치하고, 템플릿이 쓰는
  "글꼴 Bold" 이름을 굵은 글꼴로 잇는 fontconfig 별칭을 만든다. PPT 팩 렌더 전에 한 번 돌린다.
- `frontend-slides-pdf.sh` — 아래 frontend-slides 메모.

## 스킬 메모

### awesome-ai-viz (차트·도해 조각)
- 위치: `skills/awesome-ai-viz`
- `node scripts/find.mjs ...` 명령은 반드시 스킬 폴더 안으로 `cd`한 뒤 실행한다.
  링크 경로로 바깥에서 부르면 아무것도 출력하지 않는다.
- 조각 데이터에 문서에 없는 옵션이 있다: `bar-single-accent`의 `"show": "value"`(독립 비율을 값 그대로),
  `line-short-points`의 `deltaText`(변화폭 문구). 조각을 끼운 iframe은 `width`를 직접 준다.

### design-pick (디자인 팩 122개: PPT 60, 웹 30, HTML 발표 32)
- 위치: `skills/design-diversity/skills/design-pick` (저장소 전체는 `skills/design-diversity`)
- 팩 명세는 `references/{slug}.md`에 있다.
- PPT 팩을 렌더하거나 납품하기 전에 `python3 tools/pack-fonts.py <slug>`로 팩 글꼴을 설치한다. 러닝 헤드·폴리오의
  가상 브랜드 문구는 슬라이드가 아니라 레이아웃에 있으니 레이아웃 글자도 바꾼다.
- 명세 머리말의 템플릿 주소(design-diversity.vercel.app)는 이 환경에서 막혀 있다.
  같은 파일이 로컬에 있으니 그쪽을 쓴다.
  - PPT 팩: `skills/design-diversity/design-packs/{slug}/template.pptx`
  - 웹·HTML 발표 팩: `skills/design-diversity/design-packs/{slug}/template/index.html`
  - 미리보기: `skills/design-diversity/design-packs/{slug}/preview.webp`, `pages/`
- 한글 글꼴 Pretendard: HTML 템플릿은 cdn.jsdelivr.net에서 불러온다. 이 환경 네트워크에서 허용돼 있고,
  시작 스크립트가 npm의 `pretendard` 패키지로 시스템 글꼴도 설치해 두므로 CDN이 막힌 환경에서도 렌더된다.
- 서브모듈 안의 `CLAUDE.md`와 `.claude/skills/`는 팩 카탈로그를 만드는 쪽의 도구라 여기서는 쓰지 않는다.

### awesome-ai-motion (모션 효과 637개, 클립 렌더)
- 위치: `skills/awesome-ai-motion`
- 명령(`node scripts/render.mjs`, `jq ... index.json`)은 스킬 폴더 안으로 `cd`한 뒤 실행한다.
- 렌더는 `npm install` 없이 된다. 이 환경에 있는 Playwright·Chromium·ffmpeg를 그대로 쓴다.
  `npx playwright install`은 실행하지 않는다.
- 원본 예제를 덮어쓰지 않도록 `effects/<slug>/index.html`을 작업 폴더로 복사하고 `--out`을 꼭 준다.
- `--text`의 줄바꿈은 실제 줄바꿈 문자여야 한다. bash에서는 `--text $'첫 줄\n둘째 줄'`로 넘긴다.
  `"첫 줄\n둘째 줄"`처럼 쓰면 `\n`이 글자로 찍힌다. 줄 수는 HTML의 문구 자리 수와 같아야 한다.
- 결과물은 `clip.mp4`, `preview.gif`, `poster.jpg`이고 기본 크기는 1280×720(16:9)이다. 렌더러에 크기 옵션은 없고,
  복사한 HTML의 `<body data-size="1080x1350">`(4:5) 또는 `"1080x1920"`(9:16)으로 바꾼다.

### isometric-technical-drawing (아이소메트릭 기술 도해 SVG)
- 위치: `skills/smintfy-skills/skills/isometric-technical-drawing` (저장소 전체는 `skills/smintfy-skills`)
- `scripts/isometric.js`는 의존성 없는 ES 모듈이다. 작업 폴더로 복사해 쓰고 원본은 고치지 않는다.
- 예제: 스킬 폴더 안에서 `node assets/example.mjs 5 2 > /작업폴더/example.svg`
- 스킬 문서의 `chrome --headless ...` 명령은 이 환경에서 `chrome` 대신 `google-chrome`으로 쓰고
  `--no-sandbox`를 붙인다. 업데이트 확인 접속이 막혔다는 오류가 찍혀도 PNG는 정상으로 나온다.
  Playwright(`chromium.launch()` → `page.goto('file://...svg')` → `page.screenshot()`)로 찍어도 된다.
- 색은 스킬이 정하지 않는다. 덱·카드뉴스 테마의 색을 `--iso-surface`, `--iso-ink`, `--iso-accent`에 넣는다.

### frontend-slides (애니메이션 HTML 슬라이드, PPTX → 웹 변환)
- 위치: `skills/frontend-slides`. 결과물은 의존성 없는 단일 HTML.
- PDF 내보내기는 스킬의 `scripts/export-pdf.sh` 대신 `tools/frontend-slides-pdf.sh <deck.html> [out.pdf] [--compact]`를
  쓴다. 원본 스크립트는 실행할 때마다 최신 Playwright를 설치하고 Chromium을 내려받으려 해서 이 환경과 충돌한다.
  래퍼는 같은 내보내기 코드를 전역 Playwright로 돌린다. 브라우저를 동작 줄이기(`prefers-reduced-motion: reduce`) 모드로
  열어 애니메이션 중간이 찍히지 않게 한다. 덱에는 `prefers-reduced-motion` 대응과
  `window.presentation.goToSlide(i)`를 넣어 둔다.
- Vercel 배포(`scripts/deploy.sh`)는 이 환경에서 쓰지 않는다. 배포는 사용자가 직접 하거나 따로 요청할 때만 한다.

### huashu-design (원형·덱·인포그래픽, HTML → PDF·편집 가능한 PPTX·MP4)
- 위치: `skills/huashu-design`. 스킬 문서의 `${CLAUDE_SKILL_DIR}`/`$HD`는 이 절대 경로로 바꿔 쓴다.
- 편집 가능한 PPTX 기본 경로는 `assets/pptx_kit.py`(python-pptx 키트)를 작업 폴더로 복사해 `build.py`로 짜는 방식이다.
  점검은 `python3 scripts/polish.py shot deck.pptx`(라운드마다 `polish-log.md` 기록), 예비 PDF는
  `python3 scripts/pptx_preview.py deck.pptx --pdf deck.pdf`. 키트가 붙이는 `lang="zh-CN"`은 한국어 덱이면 `ko-KR`로 바꾼다.
- 옛 경로: `node scripts/export_deck_pptx.mjs --slides <장별 HTML 폴더> --out out.pptx`.
  HTML 제약(글자는 `<p>`/`<h1>`~`<h6>` 안, CSS 그라데이션 금지 등)은 `references/editable-pptx.md`.
- `node_modules`는 시작 스크립트가 만든다(pptxgenjs, pdf-lib + 전역 Playwright 링크). `npm install`을 직접 돌리지
  않는다. lock 파일의 Playwright 1.59가 이 환경 브라우저와 맞지 않는다.
- 이미지 생성은 `OPENAI_API_KEY`나 `ARK_API_KEY`가 있어야 한다. 음성(TTS)·AI 영상 평가는 火山引擎 키가 필요한
  선택 기능이다. 키가 없으면 그 단계 없이 진행한다.

### guizang-ppt (가로 넘김 단일 HTML 덱: 잡지풍·스위스풍)
- 위치: `skills/guizang-ppt` (스킬 이름 `guizang-ppt-skill`). 스킬 문서의 `<SKILL_ROOT>`는 이 경로.
- 검사: `node scripts/validate-swiss-deck.mjs`, `node scripts/validate-presenter-mode.mjs`.
- 템플릿이 motion(cdn.jsdelivr.net)과 lucide(unpkg.com)를 CDN에서 불러온다. 두 곳 모두 이 환경 네트워크에서
  허용돼 있다. 허용이 빠진 환경에서는 스크린샷에 애니메이션과 아이콘이 빠진다.
- 한국어 덱: Pretendard를 불러와 `--sans-zh` 앞에 두고, 하단 단축키 안내(翻页·静态·总览·演讲模式)를 한국어로 바꾼다.
  클래스·애니메이션 이름은 문서보다 템플릿 `<style>`과 `RECIPES`가 기준이다(예: `samples/guizang-ppt/src/build.py`).
- 시작 전 업스트림 업데이트 확인(Step 0)은 하지 않는다. 서브모듈은 고정 커밋이다.

### kami (문서·카드·슬라이드 조판, HTML → PDF)
- 위치: `skills/kami/skills/kami` (저장소 전체는 `skills/kami`). 한국어 템플릿은 `assets/templates/*-ko.html`.
- 카드뉴스에는 `social-cards-ko.html`(3:4 세로 카드)이 맞는다. 슬라이드 PDF는 `slides-weasy-ko.html`.
- 점검: `python3 scripts/build.py --doctor`. 마무리 검증: `python3 scripts/build.py --deliver filled.html`.
- 본명조(Source Han Serif KR)와 TsangerJinKai 글꼴은 저장소 `assets/fonts/`에서 시작 스크립트가 설치한다.
  `ensure-fonts.sh`가 먼저 쓰는 미러(cdn.jsdmirror.com)는 막혀 있어서 내려받지 않고 저장소 파일을 쓴다. TsangerJinKai는 상업적 이용에 라이선스가 필요하다.
- 서브모듈 안의 `.claude/rules/`와 `AGENTS.md`는 Kami를 개발하는 쪽의 규칙이라 여기서는 따르지 않는다.

### presenton (Presenton 원격 서버로 PPTX·PDF·PNG 생성)
- 위치: `skills/presenton-claude-plugin/skills/presenton`. MCP 서버는 프로젝트 `.mcp.json`의
  `presenton`(https://api.presenton.ai/skills/mcp).
- 이 스킬만 작업이 외부 서버에서 이뤄진다. 슬라이드 내용·이미지가 Presenton으로 전송되고, 미리보기 링크는
  24시간 뒤 만료된다. 민감한 자료는 보내지 않는다.
- 로그인이나 키가 필요 없다. 환경 네트워크에서 `api.presenton.ai`가 허용돼 있다.
- 세션 시작 때 MCP 연결이 실패했으면 ToolSearch로 `presenton`을 검색해 다시 연결한다.
  그래도 연결이 없으면 다른 엔진으로 몰래 바꾸지 말고 사용자에게 알린다.
- 이미지는 `import_public_image`로 Presenton의 공개 저장소에 복사된다. 사용자 동의 없이 올리지 않는다.
- 사용자가 Presenton을 지정했거나 외부 전송에 동의했을 때만 쓴다. 스킬 설명이 모든 발표 요청에 걸려도 기본 엔진으로 고르지 않는다.
- 검사기는 Google Fonts 글꼴 시트만 인정한다. Pretendard(jsDelivr) 대신 Noto Sans KR을 쓰고, 한국어 글자 요소에 `break-keep`.
