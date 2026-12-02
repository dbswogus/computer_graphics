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
/* 자동 화질: 게임 중 2초 동안 평균 프레임이 GAME_CONFIG.camera.slowFrameMs보다 길면 한 단계씩 가볍게 합니다.
 * 순서: ① 그림자 해상도 절반 → ② renderScale 0.8배씩(최저 0.65배, 픽셀 밀도는 1 밑으로 내리지 않음) → ③ 그림자 끄기(네모 그림자).
 * 그림자는 매 프레임 모든 물체를 한 번 더 그리므로, 해상도보다 먼저 줄이는 편이 화면 손해가 적습니다.
 * 휴대폰·태블릿에서 뚝뚝 끊기며 해상도가 계속 내려가던 문제 때문에:
 * - 게임 중에는 재기만 하고, 바꾸는 건 '안 보이는 순간'(맵을 깬 뒤·컷씬·독백·표지 등 게임 화면이 아닐 때)에 한 단계씩.
 *   해상도·그림자를 바꾸면 화면·그림자 버퍼를 새로 만들어 한 번 멈칫하므로, 굴리는 도중에는 바꾸지 않습니다.
 *   단, 평균이 기준의 2배(약 20fps 밑)로 이미 못 할 만큼 느리면 바로 한 단계 내림.
 * - 해상도만 바꿀 때는 applyRenderScale(Camera.js): resize()와 달리 누르고 있는 조이스틱·키를 놓지 않음.
 * - 맵을 시작하거나 게임 화면에 들어온 뒤 3초는 재지 않음(처음 준비하느라 끊기는 것을 '느린 기기'로 착각하지 않게).
 * - 0.1초가 넘는 한 번의 멈칫은 평균에서 뺌.
 * - '느림'은 프레임 간격만이 아니라 실제로 일한 시간(물리+그리기)도 함께 봄: 간격이 기준보다 길고 일한 시간도 기준의 절반을 넘을 때만.
 *   아이폰 저전력 모드·사이트 틀처럼 기기가 일부러 초당 30번으로 묶은 경우(일은 금방 끝나고 기다리기만 함)는 화질을 낮추지 않습니다.
 * - 다시 충분히 빨라지면(평균이 기준의 60% 아래) 다음 '안 보이는 순간'에 해상도를 한 단계 되돌림. 낮춘 뒤 10초는 유지(오르락내리락 방지). */
const MIN_RENDER_SCALE = .65;
let slowTime = 0, slowFrames = 0, workTime = 0, qualityWarmup = 3, qualityStage = - 1, qualityWasPlay = false, qualityCooldown = 0, qualityHoldUp = 0, qualityPending = 0;
/** @param dir {number} 1: 한 단계 가볍게, -1: 한 단계 되돌림. @returns {boolean} 바꿨으면 true. */
function stepQuality(dir) {
  const pixels = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.camera.maxPixelRatio);
  if(dir < 0) {
    if(renderScale >= 1) return false;
    renderScale = Math.min(1, renderScale * 1.25); applyRenderScale(); return true;
  }
  qualityHoldUp = 10;
  if(Lighting.shadowLevel === 0) { Lighting.setShadowLevel(1); return true; }
  if(renderScale > MIN_RENDER_SCALE && pixels * renderScale > 1) { renderScale = Math.max(MIN_RENDER_SCALE, renderScale * .8); applyRenderScale(); return true; }
  if(Lighting.shadowLevel < 2) { Lighting.setShadowLevel(2); return true; }
  return false;
}
function adaptQuality(dt, work = dt) {
  const play = screen === 'play';
  if(! play) {
    // 안 보이는 순간: 미뤄 둔 한 단계를 지금 바꿈
    if(qualityPending) { stepQuality(qualityPending); qualityPending = 0; }
    qualityWasPlay = false; return;
  }
  if(qualityStage !== stage || ! qualityWasPlay) { qualityWarmup = 3; slowTime = workTime = slowFrames = 0; qualityStage = stage; }
  qualityWasPlay = true;
  if(! dt) return;
  if(qualityWarmup > 0) { qualityWarmup -= dt; return; }
  qualityCooldown -= dt; qualityHoldUp -= dt;
  if(dt > .1) return;   // 한 번의 큰 멈칫은 빼고 잼
  slowTime += dt; workTime += work; slowFrames ++;
  if(slowTime < 2) return;
  const average = slowTime / slowFrames * 1000, busy = workTime / slowFrames * 1000, limit = GAME_CONFIG.camera.slowFrameMs;
  slowTime = workTime = slowFrames = 0;
  const struggling = busy > limit * .5;   // 실제로 일이 많아서 느린지(기기가 일부러 30번으로 묶은 게 아니라)
  if(average > limit * 2 && qualityCooldown <= 0)   // 20fps 밑: 일한 시간과 상관없이(GPU만 느린 기기는 일한 시간에 안 잡힐 수 있음. 30fps 묶임은 여기 안 걸림)
    { if(stepQuality(1)) qualityCooldown = 4; qualityPending = 0; return; }   // 이미 못 할 만큼 느림: 바로
  if(average > limit && struggling) qualityPending = 1;                                                     // 다음 안 보이는 순간에 낮춤
  else if((average < limit * .6 || busy < limit * .3) && renderScale < 1 && qualityHoldUp <= 0 && qualityPending <= 0) qualityPending = - 1;   // 다음 순간에 되돌림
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
    const workStart = performance.now();   // 자동 화질: 이 프레임에 실제로 일한 시간(물리+그리기)
    acc += dt;
    while(acc >= GAME_CONFIG.physics.fixedStep) {
      tick(GAME_CONFIG.physics.fixedStep);
      acc -= GAME_CONFIG.physics.fixedStep;
    }
    render();
    adaptQuality(dt, (performance.now() - workStart) / 1000);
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
