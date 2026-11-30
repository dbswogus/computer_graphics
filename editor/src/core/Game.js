// 담당: 게임 로직 / 재현
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.
// 수정 안내와 전체 읽기 순서: CUSTOMIZATION.md

let screen = 'title',
selected = 0,
stage = 0,
angle = 0,
tiltZ = 0,
px = - 7,
pz = - 4.8,
vx = 0,
vz = 0,
rollQ = [0, 0, 0, 1],
hold = 0,
elapsed = 0,
totalTime = 0,
toast = '',
toastTime = 0,
transition = 0,
done = false;
let last = 0,
acc = 0,
dirty = true,
contextLost = false,
portrait = false,
storyIndex = 0,
simulationTime = 0,
fallTime = 0,
falling = false,
failures = 0,
fallReason = '',
fallTarget = null,
fallStart = 0,
flung = false,
invulnerable = 0;
let dialoguePage = 0,
dialogueTime = 0;
let arrival = null;
let checkpoint = {
  x : - 7,
  z : - 4.8,
  index : - 1,
  level : 0
}
,
crumbles = [],
floorLevel = 0,
py = 0;
/**
 * [읽기 7: 상태 전환 / 함수 번호 29] dialogueLength
 * 역할: 현재 스테이지의 대사 수를 반환합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns number: 현재 페이지 대사의 글자 수
 * 사용: 반환값을 호출부의 계산·판정·그리기에 전달합니다.
 * 다음에 읽을 함수: 이 함수 본문으로 완료. 호출부에서 다음 처리를 진행합니다.
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function dialogueLength() {
  // 화면에 실제로 쓰는(번역된) 문장 길이로 셉니다(UI.js drawMonologue와 같게).
  return (STAGE_MONOLOGUES [stage]?.[dialoguePage] || []).reduce((n, line) => n + Array.from(typeof I18N !== 'undefined' ? I18N.t(line) : line).length, 0);
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 30] advanceDialogue
 * 역할: 대사를 넘기고 마지막 대사 뒤 플레이를 시작합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: dialogueLength → clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function advanceDialogue() {
  if(dialogueTime * GAME_CONFIG.ui.dialogueCharactersPerSecond + 1e-6 < dialogueLength()) {
    dialogueTime = dialogueLength() / GAME_CONFIG.ui.dialogueCharactersPerSecond;
    dirty = true;
    return;
  }
  if(dialoguePage < STAGE_MONOLOGUES [stage].length - 1) {
    dialoguePage ++;
    dialogueTime = 0;
  }
  else {
    screen = 'play';
    toast = '';
    toastTime = 0;
    clearInput();
  }
  dirty = true;
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 31] startStage
 * 역할: 스테이지와 시작 위치·장애물·대사를 초기화합니다.
 * @param n — number: STAGES의 인덱스. 0=공방, 1=가마 앞, 2=전시실
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function startStage(n) {
  OnggiPhysics.applySelected();
  arrival = null;
  stage = n;
  const p = STAGES [n].route [0];
  px = p [0];
  pz = p [1];
  vx = vz = angle = tiltZ = hold = elapsed = transition = 0;
  rollQ = [0, 0, 0, 1];
  done = falling = flung = false;
  fallTarget = null;
  fallTime = 0;
  invulnerable = 0;
  floorLevel = 0;
  py = 0;
  checkpoint = {
    x : px,
    z : pz,
    index : - 1,
    level : 0
  }
  ;
  crumbles = STAGES [n].crumbles.map(() =>({
    charge : 0, down : 0
  }
  ));
  clearInput();
  screen = 'monologue';
  dialoguePage = 0;
  dialogueTime = 0;
  toast = '';
  toastTime = 0;
  dirty = true;
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 32] resetCheckpoint
 * 역할: 마지막 체크포인트로 옹기를 되돌립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function resetCheckpoint() {
  px = checkpoint.x;
  pz = checkpoint.z;
  floorLevel = checkpoint.level || 0;
  py = STAGES [stage].surfaces [floorLevel].height;
  vx = vz = angle = tiltZ = hold = 0;
  rollQ = [0, 0, 0, 1];
  falling = flung = false;
  fallTarget = null;
  fallTime = 0;
  crumbles = STAGES [stage].crumbles.map(() =>({
    charge : 0, down : 0
  }
  ));
  invulnerable = GAME_CONFIG.physics.respawnInvulnerability;
  toast = '';
  toastTime = 0;
  clearInput();
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 33] fail
 * 역할: 실패 이유와 낙하 애니메이션 상태를 설정합니다.
 * @param reason — string: 실패 원인. fallReason에 기록
 * @param thrown — boolean: true면 떨어지지 않고 튕겨 나갑니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function fail(reason, thrown = false) {
  if(falling || done) return;
  falling = true;
  flung = thrown;
  fallStart = 0;
  fallReason = reason;
  fallTime = 0;
  failures ++;
  // 깨지는 소리 대신 부드러운 "휘~ 툭"(떨어짐) / "통"(물레에 튕김). GameSound.js
  GameSound.fall(thrown ? 'hit' : 'fall');
  toast = '';
  toastTime = 0;
  clearInput();
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 34] next
 * 역할: 다음 스테이지 또는 최종 도착 상태로 전환합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: startStage → beginArrival
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function next() {
  void AssetBank.playEffect('arrival');
  PlayRecord.finishStage();
  if (STAGES[stage].editorStage) { if(!MapEditor.advance())beginArrival(); return; }
  if(stage < STAGES.length - 1) startStage(stage + 1);
  else beginArrival();
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 35] beginArrival
 * 역할: 마지막 전시대 도착 연출을 시작합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function beginArrival() {
  PlayRecord.finish();
  const goal = STAGES [stage].route.at(- 1);
  arrival = {
    t : 0,
    duration : 1.6,
    zoomTime : 2.2,
    // 옹기가 자리에 앉은 뒤에도 줌인을 마치고 arrivalHold초 동안 보여 줍니다.
    hold : 2.2 - 1.6 + GAME_CONFIG.camera.arrivalHold,
    x : px,
    z : pz,
    y : py,
    rollQ,
    angle,
    tiltZ,
    toX : goal [0],
    toZ : goal [1]
  }
  ;
  screen = 'arrival';
  vx = vz = 0;
  toast = '';
  toastTime = 0;
  clearInput();
  dirty = true;
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 36] tickArrival
 * 역할: 도착 애니메이션을 진행하고 결과 화면으로 전환합니다.
 * @param dt — number: 한 번 갱신할 시간, 초. 보통 GAME_CONFIG.physics.fixedStep 사용
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: mix → round
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function tickArrival(dt) {
  arrival.t = Math.min(arrival.duration + arrival.hold, arrival.t + dt);
  const q = Math.min(1, arrival.t / arrival.duration),
  e = q * q *(3 - 2 * q);
  px = mix(arrival.x, arrival.toX, e);
  pz = mix(arrival.z, arrival.toZ, e);
  py = mix(arrival.y, .4 + (potBottom(selected) - potRest(selected, [0, 0, 0, 1])) * .66 * (R / GAME_CONFIG.physics.playerRadius), e);
  rollQ = quatToUpright(arrival.rollQ, e);
  angle = arrival.angle *(1 - e);
  tiltZ = arrival.tiltZ *(1 - e);
  if(q === 1) {
    rollQ = [0, 0, 0, 1];
    angle = tiltZ = 0;
    if(arrival.t >= arrival.duration + arrival.hold) {
      // 오프닝부터 시작한 판이면 엔딩 컷씬(ui/Cutscene.js)을 보여 준 뒤 결과 화면으로 갑니다.
      const ending = typeof Cutscene !== 'undefined' && Cutscene.campaign && Cutscene.play(() => { screen = 'finish'; dirty = true; }, 'ending');
      if(! ending) screen = 'finish';
    }
  }
  dirty = true;
}
/**
 * [읽기 7: 상태 전환 / 함수 번호 37] action
 * 역할: 버튼 ID에 따라 선택·화면·스테이지를 전환합니다.
 * @param id — string: 'title', 'select', 'guide', 'start', 'replay', 'story-next', 'dialogue-next', 'pot0' 등 버튼 명령
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: clearInput → startStage → advanceDialogue
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function action(id) {
  if(PageUI.action(id))return;
  // 오프닝 컷씬(ui/Cutscene.js): 화면 누르기 = 다음 장면, 건너뛰기 = 바로 게임으로.
  if(id === 'cutscene-next') { Cutscene.next(); return; }
  if(id === 'cutscene-skip') { Cutscene.skip(); return; }
// 편집기에서 만든 버튼: 소개 페이지 열기, 설정 창, 웹 링크.
  if(id.startsWith('page:')) {
    if(! PageUI.showPage(id.slice(5))) notify('이 버튼이 열 소개 페이지가 없습니다.', 3);
    return;
  }
  if(id === 'settings') {
    if(typeof SettingsMenu !== 'undefined') SettingsMenu.open();
    return;
  }
  if(id.startsWith('link:')) {
    const url = id.slice(5);
    if(/^https:\/\/[^\s"'<>]+$/.test(url)) window.open(url, '_blank', 'noopener');
    return;
  }
  // 표지의 난이도·내 맵 만들기 버튼(UI.js drawTitleChoices).
  if(id.startsWith('difficulty:')){Difficulty.set(id.slice(11));dirty=true;return;}
  if(id.startsWith('lang:')){I18N.set(id.slice(5));return;}   // 표지 언어 버튼(ui/I18n.js)
  if(id==='maker'){if(typeof MapMaker!=='undefined')MapMaker.open();return;}
  // 조작 방식: 기울이기는 이 클릭 안에서 센서 권한을 요청해야 합니다(iOS).
  if(id==='control:manual'){GyroInput.useManual();return;}
  if(id==='control:gyro'){void GyroInput.enable();return;}
  if((id==='guide'&&PageUI.page('drawGuide').enabled===false)||(id==='select'&&PageUI.page('drawSelect').enabled===false)){screen='title';dirty=true;return;}
  if(id==='start'||id==='replay'){MapEditor.playProject();return;}
  // 표지의 출발 버튼: 옹기가 굴러가는 연출이 끝나면 TitleRoll이 옹기 선택 화면으로 넘깁니다.
  if(id==='select'&&screen==='title'&&TitleRoll.begin())return;
  if(id==='title')TitleRoll.reset();
  if(id.startsWith('pot')) {
    const index = Number(id.slice(3));
    if(Number.isInteger(index) && index >= 0 && index < COLLECTION.length) selected = index;
    OnggiPhysics.applySelected();
    dirty = true;
    return;
  }
  clearInput();
  if(id === 'title') screen = 'title';
  if(id === 'select') screen = 'select';
  if(id === 'guide') screen = 'guide';
// 편집기 테스트에서 옹기를 고른 뒤에는 설명 화면을 건너뛰고 바로 출발합니다.
  if(id === 'guide' && typeof MapEditor !== 'undefined' && MapEditor.isChoosing?.()) {
    MapEditor.playProject();
    return;
  }
  if(id === 'start' || id === 'replay') {
    totalTime = 0;
    failures = 0;
    storyIndex = 0;
    screen = 'story';
  }
  if(id === 'story-next') {
    if(storyIndex < 2) storyIndex ++;
    else startStage(0);
  }
  if(id === 'dialogue-next') advanceDialogue();
  dirty = true;
}
