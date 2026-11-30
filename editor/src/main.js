// 담당: 전체 연결 / 재현
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.
// 수정 안내와 전체 읽기 순서: CUSTOMIZATION.md

/**
 * [읽기 4: 초기화와 프레임 루프 / 함수 번호 86] frame
 * 역할: 실제 시간을 누적해 120Hz 물리 갱신과 화면 출력을 예약합니다.
 * @param ms — number: requestAnimationFrame이 전달하는 타임스탬프, 밀리초
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: tick → render
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
/* 자동 화질: 게임 중 1.5초 동안 평균 프레임이 GAME_CONFIG.camera.slowFrameMs보다 길면 한 단계씩 가볍게 합니다.
 * 순서: ① 그림자 해상도 절반 → ② renderScale 0.8배씩(최저 0.5배, 픽셀 밀도는 1 밑으로 내리지 않음, Camera.js resize) → ③ 그림자 끄기(네모 그림자).
 * 그림자는 매 프레임 모든 물체를 한 번 더 그리므로, 해상도보다 먼저 줄이는 편이 화면 손해가 적습니다. */
let slowTime = 0, slowFrames = 0;
function adaptQuality(dt) {
  if(screen !== 'play' || ! dt || Lighting.shadowLevel >= 2) return;
  slowTime += dt; slowFrames ++;
  if(slowTime < 1.5) return;
  const average = slowTime / slowFrames * 1000;
  slowTime = slowFrames = 0;
  if(average <= GAME_CONFIG.camera.slowFrameMs) return;
  if(Lighting.shadowLevel === 0) { Lighting.setShadowLevel(1); return; }
  if(renderScale > .5 && Math.min(window.devicePixelRatio || 1, GAME_CONFIG.camera.maxPixelRatio) * renderScale > 1) {
    renderScale = Math.max(.5, renderScale * .8);
    resize();
    return;
  }
  Lighting.setShadowLevel(2);
}
function frame(ms) {
  if(contextLost) return;
  const dt = last ? Math.min((ms - last) / 1000, GAME_CONFIG.physics.maxFrameDelta) : 0;
  last = ms;
  // 편집 중에는 게임의 물리/3D 렌더링을 쉬어 편집 UI에 자원을 사용합니다.
  if (screen === 'editor') { acc = 0; GameSound.roll(0, false, R); requestAnimationFrame(frame); return; }
  // 조작 선택·설정 창이 열려 있으면 시간만 멈추고 화면은 계속 그립니다.
  if (GyroInput.isChoosing()) { acc = 0; GameSound.roll(0, false, R); if (!document.hidden) render(); requestAnimationFrame(frame); return; }
  if(! document.hidden) {
    acc += dt;
    while(acc >= GAME_CONFIG.physics.fixedStep) {
      tick(GAME_CONFIG.physics.fixedStep);
      acc -= GAME_CONFIG.physics.fixedStep;
    }
    render();
    adaptQuality(dt);
  }
  // 구르는 소리: 바닥 위를 굴러가는 동안만, 속도에 맞춰 작게 냅니다.
  GameSound.roll(Math.hypot(vx, vz), screen === 'play' && ! falling && ! done && ! document.hidden && ! SettingsMenu.isOpen(), R);
  requestAnimationFrame(frame);
}
Object.defineProperty(window, 'onggiState', {
  get :() =>({
    screen, stage, selected, angle, tiltZ, px, pz, vx, vz, checkpoint : {
      ... checkpoint
    }
    , floorLevel, py, done, falling, failures, crumbles : crumbles.map(c =>({
      ... c
    }
    ))
  }
  )
}
);
/**
 * [읽기 4: 초기화와 프레임 루프 / 함수 번호 87] initializeGame
 * 역할: 지형을 생성하고 화면 크기를 맞춘 뒤 게임 루프를 시작합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: buildStageGeometry → resize
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function initializeGame() {
  buildStageGeometry();
  resize();
  requestAnimationFrame(frame);
}
initializeGame();
