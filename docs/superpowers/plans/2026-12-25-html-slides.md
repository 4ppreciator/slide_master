# HTML 슬라이드 작업 환경 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 브라우저로 열면 바로 발표되는 HTML 덱, 공통 테마, 검사와 PDF 명령을 만든다.

**Architecture:** 덱은 `theme/`과 `vendor/`를 상대 경로로 불러오는 정적 HTML이다. 두 명령은 Playwright로 같은 HTML을 열어 검사하거나 PDF로 인쇄한다.

**Tech Stack:** reveal.js 6.0.2, Pretendard 1.3.9, Node 22 (CommonJS), Playwright 1.63.0, `node --test`

**Spec:** `docs/superpowers/specs/2026-12-25-html-slides-design.md`

## Global Constraints

- 화면 1920×1080, 본문 40px, 최소 글자 28px.
- `file://`로 열려야 한다: ES 모듈과 외부 URL 금지.
- 색과 크기는 `theme/theme.css`의 변수로만 정한다.
- 의존성은 `playwright` 하나.

## Review Focus

- 덱 폴더 이름에 한글이나 공백이 있을 때: 검사와 PDF 모두 정상 동작.
- 클릭해야 나타나는 요소(fragment)의 글자가 넘칠 때: 나타난 상태로 검사.
- 세로로 묶인 슬라이드: 안쪽 슬라이드도 각각 검사하고 PDF에 포함.
- 이미지 경로가 틀렸을 때: 조용히 넘어가지 않고 파일 이름을 알려줌.
- 없는 덱 이름을 줬을 때: 있는 덱 목록을 보여줌.

---

### Task 1: 테마와 검사 명령

**Files:**
- Create: `vendor/reveal/{reset.css,reveal.css,reveal.js,notes.js,LICENSE}`, `theme/fonts/{PretendardVariable.woff2,LICENSE.txt}`
- Create: `theme/theme.css`, `theme/deck.js`, `package.json`, `.gitignore`
- Create: `scripts/lib.cjs`, `scripts/check.cjs`
- Test: `test/check.test.cjs`, `test/fixtures/decks/*/index.html`

**Interfaces:**
- Produces: `findDecks(root, names) → [{name, file}]`, 없는 이름이면 목록을 담은 Error
- Produces: `openDeck(browser, file, query='') → {page, problems}`, problems는 `{kind, text}` (`missing`, `external`, `script`)
- Produces: `checkDeck(browser, deck, outDir) → {slides, problems:[{slide, kind, text}]}`, kind는 위에 더해 `outside`, `overflow`, `overlap`
- Produces: 레이아웃 클래스 `cover`, `divider`, `content`, `compare`, `figure`, `chart`

- [x] **Step 1:** 고정 덱(fixture)을 만든다: `정상 덱`(세로 묶음 포함 3장), `outside`, `overflow`, `overlap`, `fragment`, `missing`, `external`
- [x] **Step 2:** 실패하는 테스트를 쓴다: 정상 덱은 `slides === 3`, `problems` 빈 배열, PNG 3개. 나머지는 각각 해당 kind와 슬라이드 번호 1개. 없는 덱은 `/정상 덱/`이 담긴 오류
- [x] **Step 3:** `node --test test/` 실행. Expected: FAIL, `Cannot find module '../scripts/check.cjs'`
- [x] **Step 4:** vendor, theme, scripts를 구현한다. 글자 위치는 텍스트 노드의 `Range.getClientRects()`로 잰다
- [x] **Step 5:** `node --test test/` 실행. Expected: PASS
- [x] **Step 6:** 커밋

### Task 2: PDF 명령

**Files:**
- Create: `scripts/pdf.cjs`
- Test: `test/pdf.test.cjs`

**Interfaces:**
- Consumes: `findDecks`, `openDeck`
- Produces: `exportPdf(browser, deck, outDir) → {file, pages}`

- [x] **Step 1:** 실패하는 테스트: `정상 덱`의 `pages === 3`, 파일이 있고, PDF의 MediaBox가 16:9. `fragment` 덱은 1쪽
- [x] **Step 2:** `node --test test/` 실행. Expected: FAIL, 모듈 없음
- [x] **Step 3:** `?view=print`로 열고 `page.pdf({preferCSSPageSize:true, printBackground:true})`로 구현
- [x] **Step 4:** `node --test test/` 실행. Expected: PASS. 커밋

### Task 3: 샘플 덱

**Files:**
- Create: `decks/sample/index.html`
- Test: `test/sample.test.cjs`

- [x] **Step 1:** 실패하는 테스트: 여섯 레이아웃 클래스가 모두 있고 `checkDeck` 문제가 없음
- [x] **Step 2:** 이 저장소 사용법을 내용으로 샘플 덱을 쓴다. 숫자는 저장소에서 잰 실제 값만 쓴다
- [x] **Step 3:** 캡처와 PDF를 눈으로 확인하고 고친다. 발표자 노트 창(S 키)도 `file://`에서 확인
- [x] **Step 4:** `node --test test/` 실행. Expected: PASS. 커밋

### Task 4: 사용 설명과 manual 폴더

**Files:**
- Modify: `README.md`
- Create: `manual/original/.gitkeep`, `manual/edited/.gitkeep`

- [x] **Step 1:** README에 새 덱 만들기, 발표하기, 두 명령, pptx 직접 수정 규칙을 쓴다. 적은 명령은 모두 실행해 본다
- [x] **Step 2:** 전체 테스트 후 커밋, 푸시
