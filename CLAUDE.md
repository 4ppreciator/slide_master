# slide_master

슬라이드, 카드뉴스, 캐러셀을 만드는 작업 공간. 외부 스킬은 `skills/` 아래 git 서브모듈로 두고,
`.claude/skills/`에 링크해 프로젝트 스킬로 쓴다. 클라우드 세션 시작 시
`.claude/hooks/session-start.sh`가 비어 있는 서브모듈을 받아 온다.

## 스킬 메모

### awesome-ai-viz (차트·도해 조각)
- 위치: `skills/awesome-ai-viz`
- `node scripts/find.mjs ...` 명령은 반드시 스킬 폴더 안으로 `cd`한 뒤 실행한다.
  링크 경로로 바깥에서 부르면 아무것도 출력하지 않는다.

### design-pick (디자인 팩 122개: PPT 60, 웹 30, HTML 발표 32)
- 위치: `skills/design-diversity/skills/design-pick` (저장소 전체는 `skills/design-diversity`)
- 팩 명세는 `references/{slug}.md`에 있다.
- 명세 머리말의 템플릿 주소(design-diversity.vercel.app)는 이 환경에서 막혀 있다.
  같은 파일이 로컬에 있으니 그쪽을 쓴다.
  - PPT 팩: `skills/design-diversity/design-packs/{slug}/template.pptx`
  - 웹·HTML 발표 팩: `skills/design-diversity/design-packs/{slug}/template/index.html`
  - 미리보기: `skills/design-diversity/design-packs/{slug}/preview.webp`, `pages/`
- 한글 글꼴 Pretendard: HTML 템플릿은 cdn.jsdelivr.net에서 불러오는데 이 환경에서 막혀 있다.
  시작 스크립트가 npm의 `pretendard` 패키지로 시스템 글꼴을 설치해 두므로 렌더에는 지장이 없다.
  콘솔에 jsdelivr 로드 실패가 찍혀도 무시한다.
- 서브모듈 안의 `CLAUDE.md`와 `.claude/skills/`는 팩 카탈로그를 만드는 쪽의 도구라 여기서는 쓰지 않는다.

### awesome-ai-motion (모션 효과 637개, 클립 렌더)
- 위치: `skills/awesome-ai-motion`
- 명령(`node scripts/render.mjs`, `jq ... index.json`)은 스킬 폴더 안으로 `cd`한 뒤 실행한다.
- 렌더는 `npm install` 없이 된다. 이 환경에 있는 Playwright·Chromium·ffmpeg를 그대로 쓴다.
  `npx playwright install`은 실행하지 않는다.
- 원본 예제를 덮어쓰지 않도록 `effects/<slug>/index.html`을 작업 폴더로 복사하고 `--out`을 꼭 준다.
- `--text`의 줄바꿈은 실제 줄바꿈 문자여야 한다. bash에서는 `--text $'첫 줄\n둘째 줄'`로 넘긴다.
  `"첫 줄\n둘째 줄"`처럼 쓰면 `\n`이 글자로 찍힌다. 줄 수는 HTML의 문구 자리 수와 같아야 한다.
- 결과물은 `clip.mp4`, `preview.gif`, `poster.jpg`이고 기본 크기는 1280×720(16:9)이다.

### isometric-technical-drawing (아이소메트릭 기술 도해 SVG)
- 위치: `skills/smintfy-skills/skills/isometric-technical-drawing` (저장소 전체는 `skills/smintfy-skills`)
- `scripts/isometric.js`는 의존성 없는 ES 모듈이다. 작업 폴더로 복사해 쓰고 원본은 고치지 않는다.
- 예제: 스킬 폴더 안에서 `node assets/example.mjs 5 2 > /작업폴더/example.svg`
- 스킬 문서의 `chrome --headless ...` 명령은 이 환경에서 `chrome` 대신 `google-chrome`으로 쓰고
  `--no-sandbox`를 붙인다. 업데이트 확인 접속이 막혔다는 오류가 찍혀도 PNG는 정상으로 나온다.
  Playwright(`chromium.launch()` → `page.goto('file://...svg')` → `page.screenshot()`)로 찍어도 된다.
- 색은 스킬이 정하지 않는다. 덱·카드뉴스 테마의 색을 `--iso-surface`, `--iso-ink`, `--iso-accent`에 넣는다.
