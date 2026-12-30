---
name: slide-studio
description: 이 프로젝트에서 PPT·발표자료·슬라이드·덱·카드뉴스·캐러셀·인스타 게시물·인포그래픽·발표 영상 클립을 만들거나 고칠 때 가장 먼저 쓰는 길잡이. 요청이 막연해도("PPT 하나 만들어 줘", "이거 카드뉴스로", "인스타에 올릴 거") 결과물 형식·크기·기본값을 정하고, 설치된 스킬 9개(design-pick, frontend-slides, guizang-ppt, huashu-design, kami, presenton, awesome-ai-viz, awesome-ai-motion, isometric-technical-drawing) 중 맞는 것을 골라 순서대로 쓰게 한다. presenton을 포함한 다른 슬라이드 스킬보다 먼저 읽는다. Use first for any slide deck, PowerPoint, card news, carousel or social card request in this repo.
---

# slide-studio — 요청을 스킬로 잇는 길잡이

사용자는 "PPT 만들어 줘"처럼 사람 말로 요청한다. 형식, 비율, 디자인, 엔진은 대부분 말하지 않는다.
이 지침으로 빈칸을 채우고, 맞는 스킬을 골라, 검사까지 마친 파일을 넘긴다.

세부 자료:
- `references/routing.md` — 스킬별 쓸 때, 명령, 결과물, 검사 (실제 테스트로 확인한 경로)
- `references/pitfalls.md` — 테스트에서 겪은 실수와 해결책. **제작 전에 해당 스킬 절을 읽는다.**
- `references/request-examples.md` — 막연한 요청 → 해석 → 파이프라인 예시
- 실제 결과물: `samples/` (스킬마다 폴더, 공통 원고 `samples/brief.md`, 기록 `samples/test-log.md`)

## 1. 결과물 종류 정하기

요청에 나온 말로 형식을 정한다. 여러 개가 걸리면 위쪽이 이긴다.

| 요청에 나온 말 | 결과물 | 크기 |
|---|---|---|
| 캐러셀, 인스타(그램), 피드, 슬라이드 넘기는 게시물 | 카드 이미지 묶음(PNG) + PDF | 4:5 1080×1350 |
| 카드뉴스 | 카드 이미지 묶음(PNG) + PDF | 4:5 1080×1350 (샤오홍슈·X·"세로 3:4"면 1242×1660) |
| 정사각, 1:1 | 카드 이미지 | 1080×1080 |
| 릴스, 숏폼, 움직이는, 영상, 모션 | MP4 클립 + GIF | 9:16 1080×1920 또는 4:5, 가로면 16:9 |
| PPT, 파워포인트, 피피티, .pptx, 회사 템플릿, "수정할 수 있게" | 편집 가능한 PPTX + 예비 PDF | 16:9 13.33×7.5in |
| 웹 발표, 링크로 공유, 브라우저, 애니메이션 슬라이드 | 단일 HTML 덱 + PDF | 16:9 1920×1080 |
| 발표자료, 슬라이드, 덱(형식 말 없음) | 편집 가능한 PPTX + PDF | 16:9 |
| 인쇄, 문서형, 배포용 PDF, 보고서 슬라이드 | PDF | 16:9 또는 A4 |
| 구조도, 하드웨어, 장비, 시스템 그림 | SVG + PNG 도해(덱·카드 안에 넣는다) | 들어갈 칸에 맞춤 |
| 차트, 그래프, 숫자 비교 | 차트 조각(HTML) 또는 PPTX 원생 차트 | 들어갈 칸에 맞춤 |

## 2. 말하지 않은 것의 기본값

- 언어: 한국어. 글꼴 Pretendard(HTML·이미지). 편집 가능한 PPTX는 받는 사람 PC에 있는 글꼴(라틴 Arial, 한글 맑은 고딕)로 지정하고 그렇게 했다고 알린다. design-pick PPT 팩은 팩 글꼴이 디자인의 일부라 그대로 두고, 받는 사람 PC에 설치할 글꼴 이름(OFL 무료)을 함께 알린다.
- 분량: 카드뉴스·캐러셀 6~8장(표지·본문·마무리). 10장을 넘기지 않는다. 발표자료는 내용 단위 1장 1메시지, 보통 8~12장.
- 구조: 표지(질문이나 숫자) → 장마다 메시지 하나 → 마지막 장에 다음 행동 하나.
- 디자인: 사용자가 브랜드·색·참고 이미지를 주지 않으면 `design-pick`으로 팩 하나를 골라 그 명세를 따른다. 무난한 기본 미감(보라 그라디언트, 둥근 카드 나열)으로 가지 않는다.
- 강조색: 한 장에 한 곳.
- 숫자: 사용자가 준 숫자만 쓴다. 예시가 필요하면 "가상 예시 데이터"라고 결과물에 적는다.
- 원고: 사용자가 주제만 주면 원고를 먼저 짠다. 세션에 `humanize-korean` 스킬이 있으면 완성 원고의 번역투·AI 말투를 다듬는 데 쓴다.

## 3. 질문은 최대 한 번

- 묻지 않고 기본값으로 만들고, 시작할 때 가정을 한두 줄로 밝힌다("4:5 7장, 에디토리얼 톤으로 만들게요").
- 꼭 물어야 할 때만 질문 하나: 결과물 형식이 갈리는데 말에서 알 수 없을 때(예: "자료 만들어 줘"만 있을 때 PPT인지 카드뉴스인지).
- 내용 자체가 없을 때(주제도 자료도 없음)는 주제를 묻는다.
- 시안 비교가 기본인 스킬(frontend-slides 시안 3개, huashu 방향 3개)도 사용자가 "알아서"라고 했으면 하나를 골라 바로 만든다.

## 4. 엔진 고르기

### 카드뉴스·캐러셀
| 상황 | 쓰는 스킬 |
|---|---|
| 기본(4:5, 이미지 중심) | HTML 카드 직접 제작 + `design-pick`의 웹/HTML 팩 토큰 + 차트는 `awesome-ai-viz` 조각 → `tools/cards-to-png.cjs` (샘플 `samples/carousel/`) |
| 글이 많은 세로 3:4, 조판 품질, 샤오홍슈풍 | `kami` `social-cards-ko.html` → `build.py --deliver` (샘플 `samples/kami/`) |
| 움직이는 표지·강조 장 | `awesome-ai-motion` 효과를 복사해 `data-size="1080x1350"` (샘플 `samples/awesome-ai-motion/`) |

### 발표 덱
| 상황 | 쓰는 스킬 |
|---|---|
| 편집 가능한 PPTX, 디자인 다양성(기본) | `design-pick` PPT 팩 **모드 A**: `template.pptx` 원형을 python-pptx로 교체 (샘플 `samples/design-pick/`) |
| 편집 가능한 PPTX, 데이터·원생 차트 중심 보고, 회사 템플릿 위에 | `huashu-design` `assets/pptx_kit.py` (`Kit(template='회사.pptx')`) (샘플 `samples/huashu-design/`) |
| 브라우저 발표, 애니메이션, 링크 공유 | `frontend-slides` → PDF는 `tools/frontend-slides-pdf.sh` (샘플 `samples/frontend-slides/`) |
| 잡지풍·스위스풍 가로 넘김, 발표자 모드·관객 화면 동기화 | `guizang-ppt` (샘플 `samples/guizang-ppt/`) |
| 인쇄·배포용 PDF 슬라이드, 문서형 | `kami` `slides-weasy-ko.html` |
| 사용자가 Presenton을 지정했거나 외부 전송에 동의함 | `presenton` (5절 제한) (샘플 `samples/presenton/`) |

### 덱·카드 안에 들어가는 조각
- 차트: HTML이면 `awesome-ai-viz`(덱이면 루트·조합부터). PPTX면 원생 차트(design-pick 템플릿의 차트 `replace_data`, huashu `k.chart`).
- 기술 도해: `isometric-technical-drawing`(색은 덱 팔레트를 `--iso-*`에 넣는다).
- 장면 모션: `awesome-ai-motion`.

## 5. Presenton 제한 (외부 전송)

`presenton`은 슬라이드 내용과 이미지를 외부 서버(api.presenton.ai)로 보낸다. 링크는 24시간 뒤 만료된다.
- 사용자가 Presenton을 이름으로 요청했거나, 외부 전송을 알고 동의했을 때만 쓴다. 스킬 설명이 "모든 발표 요청"에 걸려도 기본 엔진으로 고르지 않는다.
- 민감한 자료(사내 숫자, 개인정보, 미공개 계획)는 보내지 않는다. 이미지 업로드(`import_public_image`)는 따로 동의를 받는다.
- 결과 파일은 내려받아 저장소에 둔다(링크 만료 대비).

## 6. 만드는 순서

1. 형식·크기·분량을 정하고 가정을 밝힌다(1~3절).
2. 원고: 장별 메시지 한 줄씩. 숫자와 출처 확인.
3. 디자인: design-pick 팩(또는 스킬 자체 스타일)을 고른다. PPT 팩이면 `python3 tools/pack-fonts.py <slug>`로 팩 글꼴부터 설치.
4. 제작: 4절 엔진. 스킬의 SKILL.md와 `references/pitfalls.md`의 해당 절을 읽고 만든다.
5. 검사: 스킬의 검사기를 돌리고(아래), **렌더한 이미지를 직접 본다.** 숫자·겹침·잘림·한국어 줄바꿈(음절 중간 끊김)을 확인.
6. 내보내기: 형식에 맞는 파일 + 미리보기 이미지. 작업 폴더는 `output/<날짜>-<주제>/` 또는 사용자가 말한 곳.
7. 보고: 무엇을 만들었는지, 쓴 글꼴, 편집 가능한 부분, 가상 숫자 여부, 검사 결과, 남은 문제를 짧게.

| 스킬 | 검사 |
|---|---|
| kami | `python3 scripts/build.py --deliver filled.html` (READY가 나올 때까지) |
| guizang-ppt | `node scripts/validate-swiss-deck.mjs index.html`, `node scripts/validate-presenter-mode.mjs index.html` |
| huashu-design | `python3 scripts/polish.py shot deck.pptx` (라운드마다 polish-log.md 기록) |
| presenton | `validate_presentation_html` 오류 0 |
| design-pick PPT | LibreOffice로 PDF → 이미지로 보고 팩 명세 10절 "납품 전 점검" |
| frontend-slides | 장별 스크린샷(`tools/shot.cjs --pages N`)으로 넘침·겹침 확인 |
| HTML 카드 | `tools/cards-to-png.cjs` 결과를 장마다 본다 |

## 7. 이 환경의 도구 (`tools/`)

- `shot.cjs` — HTML·SVG 스크린샷. `--pages N --out-pattern`으로 덱 장별 촬영.
- `cards-to-png.cjs` — 한 파일의 `.card`를 장마다 PNG로(캐러셀·카드뉴스).
- `pack-fonts.py <slug>` — design-pick 팩 글꼴을 Google Fonts에서 설치 + "글꼴 Bold" 이름 별칭.
- `frontend-slides-pdf.sh <deck.html>` — frontend-slides PDF 내보내기(전역 Playwright, 동작 줄이기 모드).

## 8. 세션에 있을 때만 쓰는 계정 스킬

이 프로젝트 밖에서 설치된 스킬은 세션마다 다르다. 목록에 있으면 이렇게 쓴다.
- `humanize-korean` — 완성 원고의 한국어 다듬기. `pptx` — 기존 .pptx 읽기·수정. `dataviz` — 차트 색·형식 판단.
- `impeccable`·`frontend-design` — HTML 화면 미감 점검. `remotion` — 긴 영상이 필요할 때.
