---
name: koboyo-icons
description: 슬라이드에 아이콘이나 간단한 삽화가 필요할 때 사용한다. 슬라이드 내용이 주어지면 koboyo.com/icons에서 어울리는 손그림 SVG 아이콘을 직접 찾아 받아서 HTML 슬라이드에 넣고, pptx용 PNG로도 바꾼다. "아이콘 넣어줘", "koboyo", 새 슬라이드 만들기에 해당한다.
---

# koboyo 아이콘으로 슬라이드 꾸미기

슬라이드 내용을 받으면 필요한 아이콘을 Claude가 직접 골라 받아서 넣는다. 사용자에게 다운로드를 부탁하지 않는다.

## 순서

1. **정하기.** 내용에서 아이콘이 이해를 돕는 자리만 고른다. 모든 항목에 붙일 필요는 없다.
2. **사전에서 먼저 찾기.** 전에 눈으로 본 아이콘은 사전에 있다. 비슷한 말은 `/`로 묶는다. 사이트에 접속하지 않으므로 바로 끝난다.

   ```bash
   node tools/koboyo.mjs find "협업/팀워크/함께" "성장/매출" "배송/물류" --style inkbrush
   ```

   마땅한 것이 나오면 3번을 건너뛰고 바로 받는다. "이 스타일은 아직 안 봄"이 붙은 것도 받아서 쓰고, 7번에서 화면으로 확인한다. 받기에 실패하면 그 스타일에는 없는 것이므로 3번으로 간다.

3. **사전에 없는 것만 검색하기.** 추상적인 말은 눈에 보이는 사물의 영어 이름으로 바꾼다.
   koboyo는 `teamwork`, `growth`, `business`, `security`처럼 흔한 단어에는 결과를 거의 주지 않는다. 협업은 `puzzle`, 보안은 `padlock`처럼 찾는다.
   여러 검색어를 한 번에 찾고, 만들어진 그림을 Read로 열어 눈으로 보고 고른다. 이름만 보고 고르지 않는다. 마땅한 것이 없을 때만 `--count 21`로 더 본다.

   ```bash
   node tools/koboyo.mjs search "delivery truck" "padlock" --style inkbrush --out <임시 폴더>/후보.png
   ```

   **본 김에 사전을 늘린다.** 고른 것과 함께, 슬라이드에 쓸 만해 보인 다른 후보도 한 번에 더한다. 실제로 본 것만 적고, 뜻은 나중에 찾을 만한 한국어 낱말로 여러 개 적는다.

   ```bash
   node tools/koboyo.mjs learn "inkbrush-truck | 배송, 물류, 유통 | 짐칸이 달린 트럭" "inkbrush-closed-padlock | 보안, 잠금 | 잠긴 자물쇠"
   ```

4. **받기.** 쓸 것만 받는다. 둘레 여백을 잘라내고 `<슬라이드 폴더>/icons/`에 저장한다. 다른 슬라이드 묶음에서 이미 받은 것은 복사한다.

   ```bash
   node tools/koboyo.mjs get decks/<이름> inkbrush-light-bulb-filament inkbrush-puzzle-teamwork
   ```

5. **넣기.** HTML에 빈 자리를 만들고 `embed`를 실행한다. SVG가 HTML 안에 들어가므로 파일 하나만 열어도 보인다.

   ```html
   <span class="icon" data-icon="inkbrush-puzzle-teamwork"></span>
   ```

   ```css
   .icon { display: grid; justify-items: start; align-items: end; width: 120px; height: 120px; color: #C2410C; }
   .icon svg { display: block; max-width: 100%; max-height: 100%; }
   ```

   ```bash
   node tools/koboyo.mjs embed decks/<이름>/index.html
   ```

   아이콘마다 가로세로 비율이 다르다. 위 CSS는 왼쪽과 아래쪽 선을 맞추므로 왼쪽 정렬 글과 함께 쓴다. 가운데 정렬이면 `justify-items: center`로 바꾸고, 문장 안에 넣을 때는 `inline-grid`를 쓴다.
   색은 `color`, 크기는 `width`와 `height`로 바꾼다. 아이콘을 바꿀 때는 `data-icon` 값만 고치고 `embed`를 다시 실행한다.
   아이콘이 글 없이 혼자 뜻을 전하면 `<span>`에 `role="img" aria-label="설명"`을 단다.

6. **고칠 때는 먼저 비우기.** `embed`한 HTML은 대부분이 SVG 코드라서 그대로 읽으면 토큰이 낭비된다. 읽거나 고치기 전에 `unembed`로 비우고, 고친 뒤 `embed`를 다시 실행한다.

   ```bash
   node tools/koboyo.mjs unembed decks/<이름>/index.html
   ```

7. **확인.** 슬라이드를 화면으로 찍어 크기, 색, 여백, 뜻이 맞는지 확인한 다음 보여 준다. 처음 본 스타일이 괜찮으면 `learn "cartoon-puzzle-teamwork"`처럼 이름만 넣어 확인한 스타일을 더한다.

## 사전

`dictionary.txt`에 있다. 한 줄에 `이름 | 뜻 | 생김새 | 확인한 스타일 | 쓰지 않는 이유`를 적고, 이름에는 스타일을 붙이지 않는다. 그림 파일은 넣지 않는다.

- 사전이 바뀌면 슬라이드와 함께 커밋한다. 그래야 다음 세션에서도 쓴다.
- 사용자가 어떤 아이콘을 싫어하면 `avoid`로 적는다. 사전 찾기와 검색 후보에서 모두 빠진다.
- 스타일에 따라 그림이 다르면 생김새 칸에 괄호로 적는다. 예: `맞물린 퍼즐 두 조각 (cartoon은 세 손이 맞추는 퍼즐)`
- 사용자가 다른 뜻으로 써 달라고 하면 `learn`으로 그 뜻을 더한다.

   ```bash
   node tools/koboyo.mjs avoid inkbrush-doing-puzzle "손 모양이 어색함"
   ```

## 스타일

한 슬라이드 묶음에는 한 가지 스타일만 쓴다. 사용자가 정하지 않으면 내용의 분위기를 보고 고른다.

| `--style` | 느낌 |
|---|---|
| `original` | 펜으로 그린 깔끔한 선. 사람은 머리만 까맣게 칠한 인물 그림이다. 무난하다 |
| `inkbrush` | 굵기가 달라지는 붓 자국. 힘 있다 |
| `blockprint` | 판화처럼 면이 많고 거칠다 |
| `geometric` | 굵기가 고른 선과 단순한 도형. 사람은 얼굴 없이 그린다. 차분하다 |
| `stick` | 단순한 선과 막대 인간. 가볍고 설명적이다 |
| `cartoon` | 표정과 옷이 있는 만화 캐릭터. 친근하다 |
| `solid` | 채운 실루엣. 작은 크기에서도 잘 보인다 |

`original`을 뺀 나머지는 이름 앞에 스타일이 붙는다(`cartoon-trophy`). 같은 아이콘이 스타일마다 있는 경우가 많아서, 스타일을 바꿀 때는 앞부분만 바꿔 받아 본다.

## pptx에 넣을 때

투명 배경 PNG로 바꿔 넣는다. 색은 슬라이드에 맞춰 정한다.

```bash
node tools/koboyo.mjs png decks/<이름> --color "#C2410C"
```

## 문제가 생기면

- **결과가 없거나 적다:** 더 구체적인 사물 이름으로 바꾸거나 `--style`을 빼고 찾는다.
- **접속이 막힌다:** 클라우드 세션이면 환경의 네트워크 허용 목록에 `koboyo.com`이 있어야 한다.
- **사이트 화면이 바뀌어 받기가 실패한다:** 브라우저로 아이콘 페이지를 열어 버튼을 확인하고 `tools/koboyo.mjs`를 고친다. 사용자의 컴퓨터에서 실행 중이고 ego가 있으면 `/ego-browser`로 같은 순서를 밟아도 된다.
- **아이콘 저장 위치:** 아이콘은 쓰는 슬라이드 폴더에만 둔다. 저장소가 공개이고 koboyo 라이선스가 아이콘 모음의 재배포를 허용하지 않으므로, 따로 모음집을 만들지 않는다.
