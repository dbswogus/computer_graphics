// 담당: 전체 연결 / 재현
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.
// 수정 안내와 전체 읽기 순서: CUSTOMIZATION.md

/**
 * 읽기 1: 이 파일에서 난이도·테마·조작감을 수정한 뒤 index.html을 새로고침합니다.
 * 단위: 시간=초, 거리=월드 단위, 각도=도. UI 좌표는 1600×1000 디자인 기준입니다.
 * 양수 값만 사용하세요. maxTiltDegrees는 0 초과 90 미만으로 설정하세요.
 * logicalWidth/Height 변경은 UI 전체 배치 수정이 필요하므로 기본값 유지를 권장합니다.
 */
const GAME_CONFIG = {
  physics : {
    maxTiltDegrees : 25,
// 맵의 최대 기울기. 커질수록 빠르게 가속합니다.
    tiltSpeedDegrees : 26,
// 입력을 유지할 때 초당 기울어지는 각도.
    tiltReturnRate : 3,
// 손을 놓을 때 수평으로 복귀하는 지수 감쇠율.
    tiltSnapEpsilon : 0.0003,
// 이 라디안보다 작은 기울기는 0으로 정리.
    gravity : 9.8,
// 중력 가속도.
    gravityScale : 0.667,
// 원본 구름 관성을 표현하는 가속도 배율.
    damping : 0.72,
// 속도 감쇠율. 높을수록 빨리 멈춥니다.
    maxSpeed : 12,
// 최대 이동 속도.
    playerRadius : 0.40,
// 판정용 반지름. 모델 크기와는 독립적입니다.
    wallRestitution : 0.08,
// 벽 반발 계수. 0이면 수직 속도만 제거.
    wallCollisionPasses : 3,
// 모서리에서 겹침을 반복 해소하는 횟수.
    wallSeparation : 0.005,
// 충돌 후 벽과 띄우는 간격.
    fallDelay : 1.05,
// 낙하 후 체크포인트 복귀까지 시간.
    fallingDrift : 0.25,
// 낙하 중 수평 이동 배율.
    holePull : 12,
// 구멍에 빠질 때 가운데로 끌려가는 빠르기.
    respawnInvulnerability : 1.5,
// 복귀 후 이동 장애물에 대한 무적 시간.
    crumblingDelay : 2.2,
// 금 간 바닥을 밟은 뒤 무너지기까지 시간.
    crumblingRecovery : 2.8,
// 무너진 바닥의 복구 시간.
    obstacleKick : 3.2,
// 물레에 닿았을 때 튕겨 나가는 속도.
    flingDamping : 2.6,
// 튕겨 나간 뒤 느려지는 정도.
    checkpointHalfSize : 0.575,
// 정사각 체크포인트 판정의 절반 폭.
    goalHalfSize : 0.85,
// 정사각 목표 판정의 절반 폭.
    fixedStep : 1 / 120,
// 물리 계산 간격. 작을수록 계산량이 증가합니다.
    maxFrameDelta : 0.08// 긴 프레임이 발생해도 누적할 최대 시간.
  }
  ,
  input : {
    deadZone : 0.12,
// 조이스틱 미세 입력 무시 범위. 0 이상 1 미만.
    joystickX : 1400,
// 조이스틱 중심 X, UI 논리 픽셀.
    joystickY : 850,
// 조이스틱 중심 Y, UI 논리 픽셀.
    joystickRadius : 90,
// 조이스틱 입력 반경.
    joystickHitRadius : 125,
// 조이스틱을 잡을 수 있는 반경.
    gyroFullTiltDegrees : 25,
// 기울이기 모드: 기기를 이만큼(도) 기울이면 판이 최대로 기울어집니다. 클수록 둔하게.
    gyroDeadZoneDegrees : 2,
// 기울이기 모드: 이보다 작은 손떨림(도)은 무시합니다.
    gyroFollowRate : 6,
// 기울이기 모드: 판이 기기 각도를 따라가는 빠르기. 작을수록 부드럽고 느리게.
    gyroMaxTilt : 0.8
// 기울이기 모드: 판이 기울어지는 최대치(maxTiltDegrees의 배율). 1이면 조이스틱과 같고, 작을수록 덜 기울어 천천히 굴러갑니다.
  }
  ,
  ui : {
    logicalWidth : 1600,
    logicalHeight : 1000,
    fontFamily : 'sans-serif',
// 오프라인 시스템 글꼴. 예: Malgun Gothic, sans-serif.
    dialogueCharactersPerSecond : 42,
// 스테이지 대사가 나타나는 속도.
    joystickOuterRadius : 110,
    joystickKnobRadius : 36,
    joystickKnobTravel : 0.68,
// 반경에 대한 손잡이 이동 배율.
    theme : {
      ink : '#4a2e1c',
      muted : '#7d5f44',
      green : '#94602f',
      dark : '#5c3d26',
      cream : '#f5efdf',
      line : '#d9bd8e',
      orange : '#c57c4b',
      paper : '#fffcf3'
    }
  }
  ,
  // 소리 파일 없이 만드는 게임 소리(GameSound.js). 0이면 끔. 효과음(0.7)보다 작게 둡니다.
  sound : {
    rollVolume : 0.3,
// 구를 때 나는 "도각도각" 소리 크기.
    fallVolume : 0.3
// 구멍에 떨어지거나 물레에 튕길 때 나는 부드러운 "휘~ 툭" 소리 크기.
  }
  ,
  camera : {
    zoom : 0.9,
// 값이 클수록 확대. 양수로 설정.
    topDownAngle : 1.18,
    arrivalZoom : 0.45,
// 마지막 도착 때 카메라 거리 배율(작을수록 옹기를 크게). 1이면 줌인하지 않음.
    arrivalHold : 1.2,
// 줌인한 뒤 결과 화면으로 넘어가기 전까지 보여 주는 시간(초).
// 라디안. 원본 카메라의 내려다보는 각도.
    verticalOffset : 0.9,
// 월드 화면의 상하 오프셋. autoFit이 false일 때 사용.
    mode : 'perspective',
// 'perspective'=원근, 'orthographic'=원본 직교 투영.
    fieldOfViewDegrees : 32,
// 원근 카메라의 세로 시야각. 클수록 원근감이 강합니다.
    autoFit : true,
// true면 맵 전체가 safeArea 안에 들어오게 거리와 중심을 맞춥니다. false면 zoom을 사용.
    safeArea : {
      left : 40,
      right : 40,
      top : 135,
      bottom : 165,
// 맵을 맞출 화면 여백, UI 논리 픽셀(1600×1000). 아래쪽은 조이스틱 자리입니다.
      quizTop : 240,
// O/X 문제가 표시되는 맵의 위쪽 여백.
      wideLeft : 430,
      wideRight : 300,
      wideBottom : 40
// 폰 가로처럼 넓은 화면: 왼쪽(기록 상자)·오른쪽(조이스틱·기울기) HUD 기둥을 피하고 아래 여백은 줄입니다.
    }
    ,
    letterboxColor : '#241a14',
// 메뉴 화면(표지·옹기 고르기 등)에서 창 비율이 16:10과 달라 남는 띠의 색. 표지의 짙은 갈색에 맞췄습니다.
    maxPixelRatio : 2,
// 렌더링 픽셀 밀도 상한.
    slowFrameMs : 24,
// 게임 중 평균 프레임이 이 시간(ms)보다 길면 화질(픽셀 밀도)을 자동으로 낮춥니다.
    screenFit : {
      maxAspect : 2.4,
// 게임 중 화면을 옆으로 넓혀 채울 최대 가로:세로 비율. 16:10(1.6)보다 넓은 폰 가로 화면에서 빈 띠를 없앱니다.
      readableScale : .6,
// HUD(기록·조이스틱 등)를 키우는 기준. 화면 배율이 이보다 작으면(작은 폰) 그만큼 키웁니다.
      maxHudScale : 1.45
// HUD를 최대 몇 배까지 키울지.
    }
  }
  ,
  lighting : {
    direction : [- .45, 1, .5],
// 맵에서 빛이 오는 방향 [왼쪽-/오른쪽+, 위, 화면 아래+]. 위 값을 줄이면 그림자가 길어집니다.
    ambient : .42,
// 주변광. 그림자 속의 밝기입니다.
    diffuse : .54,
// 확산광. 빛을 정면으로 받는 면에 더해지는 밝기.
    studio : [.6, .46],
// 타이틀·선택·결과 화면의 [주변광, 확산광].
    gloss : {
      pot : [.5, 36],
// 옹기 유약의 윤기 [반사 세기, 선명도]. 선명도가 클수록 빛점이 작고 또렷합니다.
      block : [.08, 14],
      earth : [.03, 8],
      prop : [.12, 18],
      wet : [.38, 26]
// 구멍 테두리·물레 / 젖은 흙.
    }
    ,
    shadow : {
      enabled : true,
      strength : .85,
// 0=그림자 없음, 1=가장 진함.
      size : 2048,
// 섀도 맵 해상도. 느린 기기에서는 1024로 낮추세요.
      softness : 1.2,
// 경계의 부드러움, 섀도 맵 텍셀 단위.
      bias : .0012
// 표면에 줄무늬가 생기면 키우고, 그림자가 물체에서 떨어져 보이면 줄이세요.
    }
  }
  ,
  difficulty : {
    easy : { acceleration : 0.75, speed : 0.8, crumbleDelay : 1.6 },
// 쉬움: 옹기 가속·최고 속도 배율, 금 간 바닥이 무너지기까지 시간 배율. 맵 자체는 편집기의 '쉬움 맵'에서 따로 고칩니다.
    normal : { acceleration : 0.9, speed : 0.9, crumbleDelay : 1.25 },
// 보통: 쉬움과 어려움의 중간.
    hard : { acceleration : 1, speed : 1, crumbleDelay : 1 }
// 어려움: 지금까지와 같은 값.
  }
  ,
  record : {
    threeStarFailures : 3,
// 맵 4개 전체에서 이 횟수 이하로 떨어지면 별 3개.
    twoStarFailures : 8
// 이 횟수 이하로 실패하면 별 2개, 넘으면 1개.
  }
  ,
  map : {
    startRoomRadius : 1.55,
    endRoomRadius : 1.45,
    checkpointRoomRadius : 1.5,
    gridStep : 0.125,
// 지형 메시 격자 크기. 작을수록 생성 비용 증가.
    minX : - 10,
    minZ : - 7,
    gridColumns : 150,
    gridRows : 112// 맵 생성 범위: X=[minX, minX+gridColumns*gridStep], Z도 동일.
  // route·rooms·구멍은 이 범위 안에 놓으세요. 길 위치는 StageData.js에서 수정.
  }
}
;
