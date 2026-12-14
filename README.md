# 유혜연 개인 웹사이트

프로필 중심 소개, 겹쳐 올라오는 프로젝트 카드 6개, 한국어·영어·중국어 전환을 제공하는 정적 사이트입니다. 외부 라이브러리, Google Fonts, CDN, 외부 이미지 서버 없이 동작합니다.

## 어디를 수정하면 되나요?

| 바꾸고 싶은 내용 | 수정할 파일 |
| --- | --- |
| 첫 화면 프로필 사진 | `images/profile/profile.webp` |
| 프로필 사진 파일명·경로 | `data/profile.json`의 `image` |
| 각 프로젝트 대표 사진 | `images/projects/`의 해당 파일 |
| 프로젝트 제목·설명·사진 경로·링크·순서 | `data/projects.json` |
| 영어·중국어 번역 | `data/translations.json` |
| 첫 화면 소개·학력·연구 목록·연락처 | `index.html` |
| 색상·글꼴·간격·프로젝트 카드 크기 | `css/styles.css` |
| 언어 버튼·분류 필터·상세보기 동작 | `js/main.js` |

`dist/`는 배포 결과이므로 직접 수정하지 않습니다. JSON 배열의 프로젝트 순서가 실제 카드 순서입니다. 연구 프로젝트를 첫 번째로 유지합니다.

## 사진만 바꾸기

가장 간단한 방법은 **기존 파일명 그대로 새 파일을 업로드하여 교체**하는 것입니다. GitHub에서 해당 폴더를 열어 **Add file → Upload files**로 같은 이름의 파일을 올리고 커밋하면 연결된 Vercel이 다시 빌드합니다.

파일을 다른 이름이나 형식으로 올렸다면 아래 JSON의 경로도 바꿔 주세요. 확장자만 바꾸면 이미지 형식이 바뀌지 않으므로 실제 형식에 맞는 이름을 사용합니다.

- 프로필: `data/profile.json` → `image`
- 프로젝트: `data/projects.json` → 해당 프로젝트의 `image`

```text
images/
├── profile/
│   └── profile.webp
├── projects/
│   ├── research.webp         # 가상환경 객체 탐지 연구
│   ├── dream-lotto.webp      # 꿈결
│   ├── cardbox.webp          # 카드형 메모 앱
│   ├── brain-structure.webp  # 뇌구조 일기
│   ├── ai-shorts.webp        # AI 쇼츠
│   └── bilibili.svg          # 게임 채널, 본인 스크린샷으로 교체 가능
└── favicon.svg
```

프로필은 현재 저장소에 있던 사진입니다. 대화에서 보낸 새 사진 원본은 작업 환경에 전달되지 않아 교체하지 않았습니다. 원하는 사진을 `images/profile/`에 올리면 됩니다.

## 이미지 규격

| 용도 | 권장 크기 | 비율 | 권장 형식·용량 |
| --- | --- | --- | --- |
| **모든 프로젝트 대표 이미지** | **1600 × 1000px** | **8:5** | WebP 또는 JPG, 가능하면 300KB 이하 |
| 프로필 사진 | 800 × 1000px | 4:5 | WebP 또는 JPG, 가능하면 200KB 이하 |

프로젝트 이미지의 바깥 캔버스를 1600×1000으로 통일합니다. 세로형 앱 화면은 가운데 배치하고 양옆에 여백을 넣으세요. 글자나 화면을 잘라서 억지로 비율을 맞추지 않아도 됩니다. 현재 대표 이미지도 원본을 자르지 않고 여백을 넣어 통일했습니다. SVG인 Bilibili 표지도 같은 1600×1000 규격입니다.

예: Bilibili 이미지를 JPG로 바꾸려면 `images/projects/bilibili.jpg`를 추가하고 `data/projects.json`에서 Bilibili의 `image`를 `images/projects/bilibili.jpg`로 변경합니다.

## 프로젝트·번역 수정

`data/projects.json`에서 프로젝트는 다음 구조입니다.

```json
{
  "id": "research",
  "title": "가상환경 객체 탐지 연구",
  "category": "AI 연구",
  "filter": "research",
  "theme": "olive",
  "image": "images/projects/research.webp",
  "description": "카드에 보이는 짧은 소개",
  "tags": "YOLO · Python · 데이터 분석",
  "metric": "주요 성과",
  "detail": "상세보기 설명",
  "url": null
}
```

`filter`는 `research`, `web`, `app`, `content` 중 하나입니다. `theme`은 `olive`, `teal`, `aqua`, `cream`, `slate`, `dark` 중에서 선택합니다. 외부 링크가 없으면 `url`을 `null`로 둡니다.

번역은 원래 문장을 키로 사용합니다. 제목이나 소개 문장을 바꿀 때 `data/translations.json`에 같은 문장을 키로 추가하고 `ko`, `en`, `zh` 값을 작성합니다. 번역이 없는 새 문장은 원문으로 표시됩니다.

## 실행과 배포

Node.js 20 이상이 필요합니다. **설치할 외부 패키지는 없습니다.**

```sh
npm run build
npm run preview
```

브라우저에서 `http://127.0.0.1:3000`을 엽니다. `index.html` 원본을 직접 여는 대신 빌드 결과를 확인합니다.

- 기존 Vercel: `vercel.json`이 빌드 명령과 `dist` 출력 폴더를 지정합니다. GitHub에 커밋하면 연결된 배포가 갱신됩니다.
- 다른 정적 호스팅: `npm run build` 후 **`dist/` 안의 모든 파일과 하위 폴더를 그대로 업로드**합니다. 특별한 서버나 데이터베이스가 필요하지 않습니다.
- 하위 경로에 배포해도 CSS·JS·이미지가 상대 경로로 연결됩니다.

## 중국 접속 문제

현재 주소는 `https://yuhuiyan.vercel.app/`입니다. 이 수정은 외부 리소스 의존성을 없애고 HTML을 가볍게 하지만, **Vercel 서버·도메인에 연결되지 않는 문제를 코드로 해제하지는 못합니다.** 중국 현지 네트워크 접속은 아직 검증하지 않았습니다.

새 도메인·호스팅을 보유하지 않은 상태이므로 현재 Vercel 배포를 유지합니다. 중국 접속용 이전 절차와 확인 방법은 [배포 안내](docs/CHINA-DEPLOYMENT.md)를 참고하세요. 다른 도메인을 같은 Vercel에 연결하는 것만으로 중국 접속이 보장되는 것은 아닙니다.
