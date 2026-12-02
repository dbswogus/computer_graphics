// 담당: 게임 로직 / 재현
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.
// 수정 안내와 전체 읽기 순서: CUSTOMIZATION.md

let vp = identity();
let layout = {
  x : 0,
  y : 0,
  w : 1600,
  h : 1000,
  dpr : 1
}
;
/**
 * [읽기 9: 카메라·화면 비율 / 함수 번호 84] resize
 * 역할: 화면 비율과 픽셀 밀도를 맞추고 입력 좌표계를 갱신합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: round → clearInput
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
// 자동 화질: 느린 기기에서 프레임이 계속 밀리면 화면 픽셀 밀도를 단계적으로 낮춥니다(main.js adaptQuality).
let renderScale = 1;
/* 기기 화면 맞춤: 게임 중(play·arrival)에 화면이 16:10보다 넓으면(폰 가로) 논리 화면 폭 VW를 넓혀 빈 띠 없이 꽉 채웁니다.
 * UI는 1600×1000 디자인 그대로 가운데(UI_SHIFT만큼 민 자리)에 그리고, 기록·맵 표시·조이스틱 같은 HUD만
 * 화면 모서리에 붙이고 작은 화면에서는 HUD_SCALE배로 키웁니다. 메뉴 화면은 지금처럼 16:10 그대로입니다. */
let VW = W, UI_SHIFT = 0, HUD_SCALE = 1;
// 넓은 화면에서 오른쪽 위 HUD(맵 표시)를 톱니(설정) 버튼만큼 안쪽으로 더 미는 값, O/X 문제 띠를 맵 표시 아래로 내리는 값.
let HUD_TOP_RIGHT_PAD = 0, QUIZ_DROP = 0;
// HUD 묶음이 붙는 모서리 [디자인 X, 디자인 Y, 밀리는 방향(-1 왼쪽, 1 오른쪽)].
const HUD_ANCHORS = { topLeft : [0, 0, - 1], bottomLeft : [0, H, - 1], topRight : [W, 0, 1], bottomRight : [W, H, 1] };
/** 매개변수 없음. @returns {boolean} 지금 화면이 넓은 화면 맞춤을 쓰는지(게임 중). */
function wideScreen() { return screen === 'play' || screen === 'arrival'; }
/** @param anchor {string} HUD_ANCHORS 이름. @param x {number} @param y {number} HUD 디자인 좌표. @returns {number[2]} 실제로 그려지는 UI 좌표. */
function hudToScreen(anchor, x, y) {
  const [ax, ay, side] = HUD_ANCHORS [anchor], pad = anchor === 'topRight' ? HUD_TOP_RIGHT_PAD : 0;
  return [ax + side * (UI_SHIFT - pad) + (x - ax) * HUD_SCALE, ay + (y - ay) * HUD_SCALE];
}
/** @param anchor {string} @param x {number} @param y {number} 포인터의 UI 좌표. @returns {number[2]} HUD 디자인 좌표(hudToScreen의 반대). */
function hudPoint(anchor, x, y) {
  const [ax, ay, side] = HUD_ANCHORS [anchor], pad = anchor === 'topRight' ? HUD_TOP_RIGHT_PAD : 0;
  return [ax + (x - ax - side * (UI_SHIFT - pad)) / HUD_SCALE, ay + (y - ay) / HUD_SCALE];
}
/** @param anchor {string} @param rect {number[4]} [왼, 위, 오른, 아래] 디자인 좌표. @returns {number[4]} 실제 UI 좌표의 사각형. */
function hudRect(anchor, [l, t, r, b]) {
  const [x0, y0] = hudToScreen(anchor, l, t), [x1, y1] = hudToScreen(anchor, r, b);
  return [x0, y0, x1, y1];
}
function resize() {
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, GAME_CONFIG.camera.maxPixelRatio) * renderScale),
  vw = innerWidth,
  vh = innerHeight,
  wide = wideScreen(), fit = GAME_CONFIG.camera.screenFit;
  VW = wide ? Math.round(clamp(H * vw / vh, W, H * fit.maxAspect)) : W;
  UI_SHIFT = (VW - W) / 2;
  const ratio = Math.min(vw / VW, vh / H);
  // 화면에 실제로 보이는 크기(CSS 픽셀/논리 픽셀)가 작으면 HUD를 키웁니다.
  HUD_SCALE = wide && vw >= vh ? clamp(fit.readableScale / ratio, 1, fit.maxHudScale) : 1;
  // 톱니 버튼(화면 오른쪽 위 약 48 CSS 픽셀)과 맵 표시(디자인 오른쪽 여백 55)가 겹치지 않게 합니다.
  HUD_TOP_RIGHT_PAD = wide ? Math.max(0, 48 / ratio - 55 * HUD_SCALE) : 0;
  // 맵 표시 아래(디자인 89)가 커진 만큼 O/X 문제 띠(디자인 112부터)를 내립니다.
  QUIZ_DROP = wide ? Math.max(0, 89 * HUD_SCALE + 10 - 112) : 0;
  if(ui.width !== VW) ui.width = VW;
  layout = {
    x :(vw - VW * ratio) / 2,
    y :(vh - H * ratio) / 2,
    w : VW * ratio,
    h : H * ratio,
    dpr,
    wide
  }
  ;
  canvas.style.width = vw + 'px';
  canvas.style.height = vh + 'px';
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  portrait = vw < vh;
  clearInput();
  dirty = true;
}
/** 매개변수 없음. @returns {void} 자동 화질(main.js adaptQuality) 전용: 3D 해상도(renderScale)만 바꿉니다.
 * resize()와 달리 입력(조이스틱·누른 키)·UI 크기·배치는 건드리지 않아 화면 크기 바꿀 때처럼 조작이 끊기지 않습니다. */
function applyRenderScale() {
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, GAME_CONFIG.camera.maxPixelRatio) * renderScale);
  if(! layout || Math.abs(dpr - layout.dpr) < .01) return;
  layout.dpr = dpr;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  dirty = true;
}
/** @param size {number} 원근: 중심까지 거리 / 직교: 화면 세로 절반 길이. @param cx {number} 바라보는 월드 X.
 * @param cz {number} 바라보는 월드 Z. @param offsetY {number} 화면 상하 이동, 월드 단위. @returns {Float32Array} 뷰·투영 행렬. */
function cameraView(size, cx, cz, offsetY = 0) {
  const camera = GAME_CONFIG.camera,
  view = mul(translate(0, offsetY, 0), mul(rx(camera.topDownAngle), translate(- cx, 0, - cz)));
  if(camera.mode !== 'perspective') return mul(ortho(- size * VW / H, size * VW / H, - size, size, - 55, 55), view);
  const projection = perspective(camera.fieldOfViewDegrees * Math.PI / 180, VW / H, Math.max(1, size - 25), size + 45);
  return mul(projection, mul(translate(0, 0, - size), view));
}
/** @param m {Float32Array} 변환 행렬. @param x {number} @param y {number} @param z {number} 점.
 * @returns {number[2]} w로 나눈 화면 좌표(-1~1). 직교 투영은 w=1이라 결과가 같습니다. */
function projectPoint(m, x, y, z) {
  const w = m [3] * x + m [7] * y + m [11] * z + m [15];
  return [(m [0] * x + m [4] * y + m [8] * z + m [12]) / w, (m [1] * x + m [5] * y + m [9] * z + m [13]) / w];
}
/** @returns {number[2]} 월드 점의 UI 논리 좌표(1600×1000). 매개변수는 projectPoint와 같습니다. */
function projectToUI(m, x, y, z) {
  const [nx, ny] = projectPoint(m, x, y, z);
  // 넓은 화면에서는 가운데 1600 디자인 영역 기준이라 왼쪽 띠는 음수, 오른쪽 띠는 1600보다 큽니다.
  return [nx * .5 * VW + VW / 2 - UI_SHIFT, H / 2 - ny * .5 * H];
}
/** @param view {Float32Array} 뷰·투영. @param b {object} 맵 경계. @param tiltX {number} @param tiltY {number} 맵 기울기, 라디안.
 * @returns {number[4]} 화면에서 맵이 차지하는 [왼쪽,오른쪽,아래,위]. */
function projectedExtent(view, b, tiltX = 0, tiltY = 0) {
  const m = mul(view, mul(rz(tiltX), rx(tiltY))), e = [Infinity, - Infinity, Infinity, - Infinity];
  for(const x of [b.minX, b.maxX]) for(const y of [b.minY, b.maxY]) for(const z of [b.minZ, b.maxZ]) {
    const [nx, ny] = projectPoint(m, x, y, z);
    e [0] = Math.min(e [0], nx); e [1] = Math.max(e [1], nx); e [2] = Math.min(e [2], ny); e [3] = Math.max(e [3], ny);
  }
  return e;
}
let worldEye = [0, 0, 1, 0];
/** @param size {number} @param cx {number} @param cz {number} @param offsetY {number} cameraView와 같은 값.
 * @returns {number[4]} 반사광 계산용. 원근은 [카메라 위치,1], 직교는 [보는 방향,0]. */
function cameraEye(size, cx, cz, offsetY = 0) {
  const s = Math.sin(GAME_CONFIG.camera.topDownAngle), c = Math.cos(GAME_CONFIG.camera.topDownAngle);
  if(GAME_CONFIG.camera.mode !== 'perspective') return [0, s, c, 0];
  return [cx, s * size - c * offsetY, cz + c * size + s * offsetY, 1];
}
const fittedViews = new WeakMap();
// 마지막으로 맞춘 화면의 거리·중심·이동값. 도착 줌인에서 이 값에서 출발합니다.
let fittedInfo = null;
/** @param st {object} 스테이지. @param amount {number} 0(전체 화면)~1(옹기 가까이). @returns {Float32Array} 도착한 옹기 쪽으로 다가간 뷰.
 * 거리는 GAME_CONFIG.camera.arrivalZoom 배로 줄고, 옹기가 화면 가운데보다 조금 아래에 오도록 옮깁니다. */
function arrivalView(st, amount) {
  const fitted = fittedView(st), info = fittedInfo;
  if(! info || amount <= 0) return fitted;
  const e = amount * amount * (3 - 2 * amount), goal = st.route.at(- 1);
  const size = mix(info.size, info.size * GAME_CONFIG.camera.arrivalZoom, e), cx = mix(info.cx, goal [0], e), cz = mix(info.cz, goal [1] + .2, e);
  worldEye = cameraEye(size, cx, cz);
  return mul(translate(mix(info.shiftX, 0, e), mix(info.shiftY, - .12, e), 0), cameraView(size, cx, cz));
}
/** @param st {object} 스테이지. @returns {Float32Array} 평평할 때 safeArea에 꽉 차고, 최대로 기울여도 화면 밖으로 나가지 않는 뷰.
 * 맵과 카메라 설정이 그대로면 계산 결과를 재사용합니다. */
function fittedView(st) {
  const camera = GAME_CONFIG.camera, b = st.bounds, key = JSON.stringify(camera) + VW + '/' + HUD_SCALE, cached = fittedViews.get(b);
  if(cached?.key === key) {
    worldEye = cached.eye;
    fittedInfo = cached.info;
    return cached.view;
  }
  const area = camera.safeArea,
  // 여백은 화면 모서리에 붙은 HUD 크기만큼(HUD_SCALE배) 둡니다.
  // 넓은 화면(VW > 1600)에서는 HUD가 양옆 기둥에 있으므로 옆 여백을 넓히고 아래 여백을 줄입니다.
  sides = VW > W,
  left = (sides ? area.wideLeft : area.left) * HUD_SCALE / VW * 2 - 1,
  right = 1 - (sides ? area.wideRight : area.right) * HUD_SCALE / VW * 2,
  top = 1 - (st.quiz ? area.quizTop + QUIZ_DROP : area.top * HUD_SCALE) / H * 2,
  bottom = (sides ? area.wideBottom : area.bottom * HUD_SCALE) / H * 2 - 1;
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  // 크기 후보에 대해 평평한 맵을 안전 영역 가운데로 옮긴 뷰와 적합 여부를 구합니다.
  const attempt = size => {
    const base = cameraView(size, cx, cz), e = projectedExtent(base, b);
    const shiftX = (left + right - e [0] - e [1]) / 2, shiftY = (top + bottom - e [2] - e [3]) / 2;
    const fits = e [1] - e [0] <= right - left && e [3] - e [2] <= top - bottom;
    const inside = fits && Array.from({ length : 32 }, (_, i) => i * TAU / 32).every(a => {
      const t = projectedExtent(base, b, Math.cos(a) * LIMIT, Math.sin(a) * LIMIT);
      return t [0] + shiftX >= - 1 && t [1] + shiftX <= 1 && t [2] + shiftY >= - 1 && t [3] + shiftY <= 1;
    });
    return { inside, view : mul(translate(shiftX, shiftY, 0), base), shiftX, shiftY };
  };
  // 작은 size일수록 크게 보입니다. 들어맞는 가장 작은 값을 이분 탐색합니다.
  let low = 2, high = 120;
  for(let i = 0; i < 30; i ++) {
    const middle = (low + high) / 2;
    if(attempt(middle).inside) high = middle;
    else low = middle;
  }
  const best = attempt(high), view = best.view, eye = cameraEye(high, cx, cz);
  fittedInfo = { size : high, cx, cz, shiftX : best.shiftX, shiftY : best.shiftY };
  fittedViews.set(b, { key, view, eye, info : fittedInfo });
  worldEye = eye;
  return view;
}
/**
 * [읽기 9: 카메라·화면 비율 / 함수 번호 85] getWorldViewProjection
 * 역할: 프로토타입의 고정 탑다운 카메라 투영·시점 행렬을 반환합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns Float32Array(16): 카메라 투영×뷰 행렬
 * 사용: 반환값을 호출부의 계산·판정·그리기에 전달합니다.
 * 다음에 읽을 함수: mul → ortho → translate → rx
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function getWorldViewProjection() {
  const camera = GAME_CONFIG.camera;
  // 마지막 맵 도착 연출: 내 옹기가 제자리에 들어가는 동안 카메라가 다가갑니다.
  if(camera.autoFit && STAGES [stage]?.bounds && screen === 'arrival' && arrival) return arrivalView(STAGES [stage], Math.min(1, arrival.t / arrival.zoomTime));
  if(camera.autoFit && STAGES [stage]?.bounds) return fittedView(STAGES [stage]);
  if(camera.mode === 'perspective') {
    const size = 9.375 / camera.zoom / Math.tan(camera.fieldOfViewDegrees * Math.PI / 360);
    worldEye = cameraEye(size, 0, 0, camera.verticalOffset);
    return cameraView(size, 0, 0, camera.verticalOffset);
  }
  worldEye = cameraEye(0, 0, 0);
  return mul(ortho(- 15 * VW / W / GAME_CONFIG.camera.zoom, 15 * VW / W / GAME_CONFIG.camera.zoom, - 9.375 / GAME_CONFIG.camera.zoom, 9.375 / GAME_CONFIG.camera.zoom, - 55, 55), mul(translate(0, GAME_CONFIG.camera.verticalOffset, 0), rx(GAME_CONFIG.camera.topDownAngle)));
}
