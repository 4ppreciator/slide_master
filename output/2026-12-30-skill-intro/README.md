# slide_master 스킬 키트 소개 — PPT 1벌, 카드뉴스 1벌

요청: "ppt캐러셀 스킬을 소개하는 내용으로 너가 가장 괜찮다 생각하는 ppt와 카드뉴스 하나씩 만들어봐."
형식·디자인·엔진은 `slide-studio` 기본값으로 정했다.

## ppt/ — 편집 가능한 PPTX 12장, 16:9

- 엔진: design-pick PPT 팩 `ppt-folio-portfolio-keynote`, 모드 A(원형 `template.pptx`의 글자·차트 데이터·장 순서만 교체).
- 글꼴: Plus Jakarta Sans, Pretendard, IBM Plex Mono (모두 OFL). 받는 PC에 없으면 대체 글꼴로 보인다.
- 결과물: `deck.pptx`, `deck.pdf`(LibreOffice 렌더), `preview/slide-01..12.webp`.
- 다시 만들기 (저장소 루트에서):

```bash
python3 tools/pack-fonts.py ppt-folio-portfolio-keynote
python3 output/2026-12-30-skill-intro/ppt/plates.py   # 작품 칸 이미지(plates/)
python3 output/2026-12-30-skill-intro/ppt/build.py    # deck.pptx
```

## cardnews/ — 카드뉴스 4:5, 7장

- 디자인: design-pick 웹 팩 `web-risograph-print`의 토큰과 필터(망점·어긋난 판·⊕)를 HTML 카드로 옮겼다.
- 글꼴: Archivo Black, Archivo, Pretendard.
- 결과물: `png/card-01..07.png`(1080×1350), `cards.pdf`, `preview/card-1..7.webp`.
- 다시 찍기: `node tools/cards-to-png.cjs output/2026-12-30-skill-intro/cardnews/cards.html output/2026-12-30-skill-intro/cardnews/png --wait 2500`

## 숫자

장 안의 개수(스킬 9, 팩 122 = 60+30+32, 모션 효과 637, 차트 조각 476, 시행착오 34, 클립 3.4초 등)는 저장소에서 센 실제 값이다.
차트 조각을 고친 예시의 39%·74%만 공통 원고(`samples/brief.md`)의 가상 예시 데이터이고, 장 안에 그렇게 적었다.
