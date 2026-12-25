# slide_master

슬라이드를 HTML 코드로 만들고, 가끔 필요한 pptx 수정은 따로 관리합니다.

`decks/sample/index.html`을 Chrome이나 Edge로 열면 사용법과 여섯 가지 레이아웃을 볼 수 있습니다.

## 덱 만들기

1. `decks/sample` 폴더를 복사해 새 이름을 붙입니다.
2. `index.html`의 `<title>`과 `<section>`을 고칩니다. 이미지는 같은 폴더에 둡니다.
3. 브라우저로 엽니다.

| 레이아웃 | 쓰는 곳 | 안에 넣는 것 |
|---|---|---|
| `cover` | 표지 | `h1`, `p` |
| `divider` | 구역 구분 | `h2`, `p` |
| `content` | 본문 | `h2`, 나머지는 자유 |
| `compare` | 두 가지 비교 | `h2`, `div` 두 개 |
| `figure` | 큰 숫자 하나 | `h2`, `p.number`, `div.about` |
| `chart` | 가로 막대 차트 | `h2`, `ul.bars`, `p.small` |

색, 글꼴, 글자 크기는 `theme/theme.css` 맨 위에서 바꿉니다. 모든 덱에 반영됩니다.

## 발표하기

F는 전체 화면, S는 발표자 노트, B는 화면 끄기, Esc는 슬라이드 목록입니다.
노트는 슬라이드 안에 `<aside class="notes">`로 씁니다.

## 검사하고 PDF로 내보내기

처음 한 번만 설치합니다. Node.js 22 이상이 필요합니다.

```bash
npm install
```

```bash
npx playwright install chromium
```

모든 슬라이드를 캡처하고 넘친 글자, 겹친 글자, 빠진 파일을 찾습니다.

```bash
npm run check sample
```

PDF로 내보냅니다.

```bash
npm run pdf sample
```

덱 이름을 빼면 모든 덱에 실행합니다. 결과는 `output/`에 저장되며 git에는 올라가지 않습니다.

덱 폴더만 따로 보내면 디자인이 빠집니다. 다른 사람에게는 PDF를 보내세요.

## pptx 직접 수정하기

받은 파일은 `manual/original/`에 그대로 두고, 고친 파일은 `manual/edited/`에 저장합니다.
HTML 덱은 편집할 수 있는 pptx로 변환되지 않습니다. pptx로 줘야 하는 덱은 처음부터 pptx로 만듭니다.

## 포함된 외부 파일

- [reveal.js](https://revealjs.com) 6.0.2 (MIT): `vendor/reveal/`
- [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 (OFL-1.1): `theme/fonts/`
