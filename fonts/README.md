# 글꼴

`compare.html`을 브라우저로 열면 모든 글꼴을 같은 문장으로 비교할 수 있습니다. 인터넷이 없어도 됩니다.

## 특징으로 찾기

| 찾는 것 | 글꼴 |
|---|---|
| 무난한 기본, 긴 본문 | Pretendard |
| 큰 제목과 큰 숫자, 제안서 | Wanted Sans, 페이퍼로지 |
| 친근함, 교육, 소비자 대상 | LINE Seed Sans KR |
| 기술, 데이터 | IBM Plex Sans KR |
| 날렵함, 게임, 앱, 썸네일 | 레벨업 |
| 속도감, 구호, 캠페인 | 빗썸고딕 Original, 레벨업 이탤릭 |
| 짧고 단단한 제목 | 빗썸고딕 Basic, 페이퍼로지 |
| 신문 같은 무게감, 리서치 | Noto Serif KR |
| 부드러운 명조, 이야기 | 마루부리 |
| 잡지 같은 우아함, 브랜드 | Instrument Serif + 마루부리 |
| KB 자료 | KB금융 제목체, KB금융 본문체 |
| 표에서 숫자 줄 맞추기 | IBM Plex Sans KR, 페이퍼로지, 레벨업, KB금융체는 그대로. Pretendard, Wanted Sans, 마루부리는 `font-variant-numeric: tabular-nums` |

## 목록

| 글꼴 | `font-family` | 굵기 | 특징 | 주의할 점 |
|---|---|---|---|---|
| Pretendard | `'Pretendard Variable'` | 45~920 | 고딕. 한글과 영문의 균형이 고름 | 제목까지 쓰면 개성이 약함 |
| Wanted Sans | `'Wanted Sans Variable'` | 400~1000 | 고딕. 넓고 둥근 영문과 숫자 | 가는 굵기, `㎡`, `≥` 없음 |
| LINE Seed Sans KR | `'LINE Seed Sans KR'` | 100, 400, 700 | 고딕. 원에 가까운 영문, 단순한 한글 | 숫자 폭을 맞출 수 없음 |
| IBM Plex Sans KR | `'IBM Plex Sans KR'` | 100~700 | 고딕. 각진 마감, 숫자 폭이 같음 | 감성적인 주제에는 딱딱함 |
| 페이퍼로지 | `'Paperlogy'` | 100~900 | 고딕. 네모꼴 한글(G마켓 산스)과 넓은 영문(Montserrat) | 한글 2,780자. **`펲`처럼 없는 글자는 빈칸으로 나옴**. `℃` 없음 |
| 레벨업 | `'LevelUp'` | 400, 600, 700과 이탤릭 | 고딕. 획 머리를 비스듬히 자름 | 점잖은 보고서에는 획 끝이 눈에 띔 |
| 빗썸고딕 Original | `'Bithumb Gothic Original'` | 하나 | 고딕. 앞으로 기운 네모꼴 | 제목 전용. 한글 2,350자, `㎡` 없음 |
| 빗썸고딕 Basic | `'Bithumb Gothic Basic'` | 하나 | 고딕. 반듯한 네모꼴 | 위와 같음 |
| Noto Serif KR | `'Noto Serif KR'` | 200~900 | 명조. 획이 단단해 크게 써도 힘이 있음 | 파일이 큼(5.9MB). 숫자 폭을 맞출 수 없음 |
| 마루부리 | `'MaruBuri'` | 200, 300, 400, 600, 700 | 명조. 둥글고 부드러움 | 작은 본문에는 획이 가는 편 |
| Instrument Serif | `'Instrument Serif'` | 하나와 이탤릭 | 영문 명조. 좁고 우아함 | 한글이 없어 마루부리와 함께 씀. 제목 전용 |
| KB금융 제목체 | `'KBFG Display'` | 300, 500, 700 | 고딕. 끝을 비스듬히 자른 획, 큰 자소 | **파일이 저장소에 없음**. 아래 설명 참고 |
| KB금융 본문체 | `'KBFG Text'` | 300, 500, 700 | 고딕. 제목체를 네모틀에 맞춰 다듬음 | 위와 같음 |

한글 글자 수를 적지 않은 한글 글꼴은 11,172자를 모두 지원합니다.

## 쓰는 법

`fonts.css` 하나만 연결합니다. 실제로 쓴 글꼴만 불러옵니다.

```html
<!-- decks/<이름>/index.html -->
<link rel="stylesheet" href="../../fonts/fonts.css">
<style>
  body { font-family: 'Pretendard Variable', sans-serif; }
  h1, h2 { font-family: 'Paperlogy', 'Pretendard Variable', sans-serif; font-weight: 800; }
</style>
```

- 제목 글꼴 뒤에는 항상 `'Pretendard Variable'`을 적습니다. 없는 글자를 Pretendard가 대신 그립니다. 페이퍼로지의 빈칸 글자는 예외입니다.
- 영문만 바꾸려면 영문 글꼴을 먼저 적습니다. `font-family: 'Instrument Serif', 'MaruBuri', serif; font-weight: 400;`
- 여기 있는 파일은 웹용(WOFF2)입니다. PowerPoint에서 쓰려면 아래 출처에서 설치용 파일(TTF, OTF)을 받으세요.

## KB금융체

KB금융그룹의 전용서체(저작권: KB금융그룹, 윤디자인)입니다. 쓸 권한이 있는 사람만 쓰고, 공개 저장소인 이곳에는 파일을 올리지 않습니다.

- 컴퓨터에 KB금융체가 설치되어 있으면 자동으로 적용됩니다.
- 설치하지 않았다면 `fonts/kbfg/`에 `KBFGDisplay-Bold.woff`처럼 파일을 넣습니다. 이름은 `fonts.css`에 있고, 이 폴더는 git에서 제외됩니다.
- 둘 다 없으면 뒤에 적은 Pretendard로 보입니다. 남에게 보낼 때는 PDF나 이미지로 보냅니다.

```css
h1, h2 { font-family: 'KBFG Display', 'Pretendard Variable', sans-serif; font-weight: 700; }
body { font-family: 'KBFG Text', 'Pretendard Variable', sans-serif; font-weight: 500; }
```

## 출처와 라이선스

KB금융체를 뺀 나머지는 모두 SIL Open Font License 1.1입니다. 상업적으로 쓸 수 있고, 글꼴 파일만 따로 팔 수는 없습니다. 전문은 각 폴더의 `LICENSE.txt`에 있습니다.

| 폴더 | 받은 곳 |
|---|---|
| `pretendard` | [orioncactus/pretendard](https://github.com/orioncactus/pretendard) 1.3.9 |
| `wanted-sans` | [wanteddev/wanted-sans](https://github.com/wanteddev/wanted-sans) 1.0.3 |
| `line-seed-kr` | **공식 배포본 아님.** npm `@kfonts/line-seed-sans-kr` 0.1.0. 공식: [LINE Seed](https://seed.line.me/index_kr.html) |
| `ibm-plex-sans-kr` | [IBM/plex](https://github.com/IBM/plex), npm `@ibm/plex-sans-kr` 1.1.0 |
| `paperlogy` | [페이퍼로지](https://freesentation.blog/paperlogyfont), [Freesentation/paperlogy](https://github.com/Freesentation/paperlogy) `8ef35f5` |
| `levelup` | [Hada Type 레벨업](https://hada-type.com/levelup) v2026.10.21 |
| `bithumb-gothic` | [빗썸 브랜드 서체](https://www.bithumbcorp.com/ko/promotion/font), 2026-12-27에 받음 |
| `noto-serif-kr` | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) `f8d1575`. TTF를 WOFF2로 압축만 함 |
| `maruburi` | **공식 배포본 아님.** npm `@kfonts/maruburi` 0.1.0. 글꼴 파일 안에 라이선스 문구가 없어 패키지의 표기를 따름. 공식: [네이버 안내](https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko) |
| `instrument-serif` | [Instrument/instrument-serif](https://github.com/Instrument/instrument-serif) `65c0ef2` |

## 글꼴 추가하기

1. 폴더를 만들어 WOFF2 파일과 `LICENSE.txt`를 넣습니다.
2. `fonts.css`에 `@font-face`를 추가합니다.
3. `compare.html`의 `FONTS`와 이 문서의 표에 한 줄씩 추가합니다.
