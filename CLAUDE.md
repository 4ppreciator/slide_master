# slide_master

슬라이드, 카드뉴스, 캐러셀을 만드는 작업 공간. 외부 스킬은 `skills/` 아래 git 서브모듈로 두고,
`.claude/skills/`에 링크해 프로젝트 스킬로 쓴다. 클라우드 세션 시작 시
`.claude/hooks/session-start.sh`가 비어 있는 서브모듈을 받아 온다.

## 스킬 메모

### awesome-ai-viz (차트·도해 조각)
- 위치: `skills/awesome-ai-viz`
- `node scripts/find.mjs ...` 명령은 반드시 스킬 폴더 안으로 `cd`한 뒤 실행한다.
  링크 경로로 바깥에서 부르면 아무것도 출력하지 않는다.

### design-pick (디자인 팩 100개)
- 위치: `skills/design-diversity/skills/design-pick` (저장소 전체는 `skills/design-diversity`)
- 팩 명세는 `references/{slug}.md`에 있다.
- 명세 머리말의 템플릿 주소(design-diversity.vercel.app)는 이 환경에서 막혀 있다.
  같은 파일이 로컬에 있으니 그쪽을 쓴다.
  - PPT 팩: `skills/design-diversity/design-packs/{slug}/template.pptx`
  - 웹·HTML 발표 팩: `skills/design-diversity/design-packs/{slug}/template/index.html`
  - 미리보기: `skills/design-diversity/design-packs/{slug}/preview.webp`, `pages/`
- 서브모듈 안의 `CLAUDE.md`와 `.claude/skills/`는 팩 카탈로그를 만드는 쪽의 도구라 여기서는 쓰지 않는다.
