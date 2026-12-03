# 데굴데굴 옹기탐험

## 무엇인가
- **한 문장 설명:** 길을 잃은 작은 옹기를 판을 기울여 굴려서, 박물관이 문을 열기 전에 전시대로 데려다주는 3D 퍼즐 게임입니다. 가는 길에 옹기 O/X 퀴즈를 풀고, 마지막에는 실제 소장품 사진과 설명을 만납니다.
- **대상 사용자:** 초등학생 이상, 가족 단위 관람객 누구나. 한국어·English·中文·日本語 지원.
- **놓이는 곳:** 박물관 옹기 전시실 옆 체험용 키오스크(터치 화면)나 관람객 휴대폰. 부천시립박물관 소장 옹기 6종을 다룹니다.
- **공개 URL:** (GitHub Pages를 켜면) `https://dbswogus.github.io/computer_graphics/release/` ← 배포 후 확인해서 고쳐 주세요
- **시연 영상:** (추가 예정)

## 어떻게 실행하는가
### 필요한 것
- WebGL 2를 지원하는 최신 브라우저(Chrome, Edge, Safari, Firefox). 하드웨어 가속이 켜져 있어야 합니다.
- 조작: 마우스(화면 조이스틱), 키보드 방향키, 터치. 휴대폰은 '기울이기'(자이로 센서)도 됩니다. iOS에서 기울이기를 쓰려면 HTTPS 주소로 열어야 합니다.
- 카메라·웹캠은 쓰지 않습니다.

### 게임만 실행
`release/index.html`을 더블클릭하면 됩니다(설치·서버 필요 없음). ZIP으로 받았다면 **압축을 모두 푼 뒤** 여세요.

### 현장 설치 시
- 화면: 가로(16:10에 맞춰 그리고 남는 부분은 어두운 띠). 세로로 두면 "가로로 돌려 주세요" 안내가 나옵니다.
- 키오스크는 터치 화면을 권장합니다. 아이 눈높이에 맞춰 화면 아래쪽(조이스틱·다이얼이 오른쪽 아래)에 손이 닿게 두세요.
- 소리가 있습니다(BGM·효과음). 설정(오른쪽 위 톱니 또는 Esc)에서 끌 수 있습니다.
- 페이지를 열 때마다 난이도는 '보통'으로 시작합니다. 최고 기록은 그 브라우저에만 저장됩니다.

## 어떻게 만들어졌는가
### 폴더 구조
```
editor/            원본(직접 고치는 곳)
  index.html       편집기 진입점
  src/
    config/        팀 설정(UIConfig·MapConfig·PhysicsConfig), 게임 상수(GameConfig), 문구(UIText), 번역(I18nText)
    core/          상태 전환(Game.js), 기록(PlayRecord.js)
    game/          물리(Physics.js)·입력(Input.js)·자이로·난이도·소리·내 맵 만들기
    map/           맵 지형·장애물(구멍·물레·금 간 바닥)·퀴즈 방 그리기
    models/        옹기 모델(Onggi.js)
    render/        WebGL 2 렌더러·조명·그림자(Renderer.js, Lighting.js)
    camera/        화면 맞춤·카메라
    ui/            화면 UI(UI.js), 표지(TitleBackground.js), 컷씬(Cutscene.js), 번역(I18n.js)
    data/          옹기 6종 소장품 정보(onggiData.js)
    editor/        맵·UI 편집기
    export/        배포본(release) 만들기
  assets/          글꼴·이미지·소리·OBJ 모델 원본
  content/         맵·UI 데이터(JSON)
  tools/           빌드 도구(build-folder.mjs 등)
  tests/           회귀 테스트
release/           배포본(자동 생성, 직접 고치지 않음)
```

### 화면(씬) 전환
```
표지 ─(출발)→ 옹기 선택 → 조작 설명 → 오프닝 컷씬(5컷)
  → [맵마다] 혼잣말 → 플레이 ─(골인)→ 다음 맵 …
  → 전시대 도착 연출 → 엔딩 컷씬(3컷) → 결과(소장품 정보·기록)
  → 다시 하기 / 다른 옹기 / 처음 화면
```
`screen` 변수 값: `title → select → guide → cutscene → monologue → play → arrival → cutscene → finish`. 전환은 `core/Game.js`의 `action()`·`startStage()`·`tickArrival()`과 `ui/PageUI.js`의 `enterStage()`가 맡습니다. 컷씬은 건너뛸 수 있고, 편집기에서 맵 하나만 테스트할 때는 나오지 않습니다.

### 데이터 흐름
```
config/*.js·content/*.json ─(편집기/빌드)→ 프로젝트(JSON) ─→ STAGES(맵 컴파일)
입력(조이스틱·키·자이로) → Physics.tick(120Hz 고정) → 상태(px, pz, angle…)
상태 → Renderer.scene()  3D(WebGL 2, 그림자 패스 + 본 패스)
     → drawUI()          2D UI 캔버스 → 텍스처로 올려 3D 위에 합성
```

### 주요 기술
- **순수 WebGL 2 + Canvas 2D(UI)** — 외부 라이브러리 없음(과제 조건). 셰이더 조명·그림자 맵 직접 구현.
- 일반 `<script>`만 사용(모듈·번들러 없음) → `file://`로 바로 열림.
- Node.js는 빌드·테스트에만 씀(실행에는 필요 없음).
- 성능: 느린 기기에서 그림자 해상도 → 화면 해상도 → 그림자 끄기 순으로 자동으로 가볍게 함(`main.js` `adaptQuality`).

## 무엇을 바꾸려면 어디를 고치는가
| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 맵 모양·퀴즈 문제·정답 | 편집기 '맵 만들기' → 담당별 저장 → `editor/src/config/MapConfig.js` |
| 맵 시작 혼잣말 | 편집기 '꾸미기' → `UIConfig.js`의 `pageDesign.dialogues` (맵 번호 0부터) |
| 화면 안내 문구 | `editor/src/config/UIText.js` (편집기에서 고친 값은 `UIConfig.js`의 `texts`) |
| 번역 | `editor/src/config/I18nText.js` — 한국어 문장을 키로 en/zh/ja 추가 |
| 옹기 소장품 이름·설명 | `editor/src/data/onggiData.js` |
| 옹기 물리(무게·마찰·속도) | 편집기 '꾸미기·물리' → `PhysicsConfig.js` |
| 컷씬 자막·장면 | `editor/src/ui/Cutscene.js`의 `OPENING`·`ENDING` 배열 |
| 컷씬 속도 | `Cutscene.js` 맨 위 `CUT_TIME`(한 컷 시간), `TYPE_SPEED`(글자/초), `REST` |
| 기본 난이도 | `editor/src/game/Difficulty.js`의 `let level = 'normal'` |
| 조명·그림자·카메라 | `editor/src/config/GameConfig.js`의 `lighting`, `camera` |
| 자동 화질 기준 | `GameConfig.js`의 `camera.slowFrameMs` |

고친 뒤에는 `editor`에서 `node tools/build-folder.mjs`로 `release`를 다시 만드세요.


## 자료 출처와 라이선스
- **소장품 사진·정보:** 부천시립박물관(https://www.bcmuseum.or.kr). 저작권은 박물관에 있으며 비영리 용도로만 씁니다. 자세한 내용과 소장품별 링크는 `editor/assets/models/ONGGI_SOURCES.md`.
- **옹기 3D 모델·텍스처:** 팀이 `tools/make-onggi-assets.mjs`로 새로 만든 것(실제 유물의 정확한 복원 아님).
- **글꼴:** 둥근모꼴(DungGeunMo, SIL OFL) 외 `editor/assets/fonts`의 글꼴들 — 각 배포처의 라이선스를 확인해 주세요.
- **소리:** `editor/assets/sounds` — 출처를 적어 주세요.
- **코드:** (라이선스를 정해 적어 주세요)
