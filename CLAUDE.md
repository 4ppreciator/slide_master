# slide_master

코드로 슬라이드를 만드는 저장소다. 결과물은 HTML 슬라이드이고, 가끔 pptx 파일을 직접 편집한다.

- 슬라이드 묶음마다 `decks/<이름>/index.html`을 만들고, 그 묶음에서만 쓰는 파일도 같은 폴더에 둔다.
- 아이콘은 `koboyo-icons` 스킬(`.claude/skills/koboyo-icons/SKILL.md`)대로 koboyo에서 직접 찾아 받아 넣는다.
- 글꼴은 `fonts/README.md`에서 특징으로 고르고 `fonts/fonts.css`를 연결해 쓴다. 외부 글꼴 주소는 쓰지 않는다.
- `tools/koboyo.mjs`를 고치면 `node --test tools/koboyo.test.mjs`를 실행한다.
