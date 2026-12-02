// 담당: UI / 유리
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.
// 수정 안내와 전체 읽기 순서: CUSTOMIZATION.md

let buttons = [];
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 62] notify
 * 역할: 일정 시간 표시할 안내 문구를 설정합니다.
 * @param t — string: 화면 안내 문구
 * @param d — number: 표시할 시간, 초 (생략 시 3)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: 이 함수 본문으로 완료. 호출부에서 다음 처리를 진행합니다.
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function notify(t, d = 3) {
  toast = t;
  toastTime = d;
  dirty = true;
}
const STAGE_MONOLOGUES = [[[UI_TEXT.STAGE_MONOLOGUES_01,
UI_TEXT.STAGE_MONOLOGUES_02],
[UI_TEXT.STAGE_MONOLOGUES_03,
UI_TEXT.STAGE_MONOLOGUES_04]],
[[UI_TEXT.STAGE_MONOLOGUES_05,
UI_TEXT.STAGE_MONOLOGUES_06],
[UI_TEXT.STAGE_MONOLOGUES_07,
UI_TEXT.STAGE_MONOLOGUES_08]],
[[UI_TEXT.STAGE_MONOLOGUES_09,
UI_TEXT.STAGE_MONOLOGUES_10],
[UI_TEXT.STAGE_MONOLOGUES_11,
UI_TEXT.STAGE_MONOLOGUES_12]]];
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 63] round
 * 역할: 둥근 사각형 경로를 만듭니다.
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param w — number: UI 사각형 전체 너비, 논리 픽셀
 * @param h — number: UI 사각형 전체 높이, 논리 픽셀
 * @param r — number: 모서리 반지름, UI 논리 픽셀 (생략 시 20)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: 이 함수 본문으로 완료. 호출부에서 다음 처리를 진행합니다.
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function round(x, y, w, h, r = 20) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 64] fillRound
 * 역할: 둥근 사각형을 색으로 채웁니다.
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param w — number: UI 사각형 전체 너비, 논리 픽셀
 * @param h — number: UI 사각형 전체 높이, 논리 픽셀
 * @param col — string: CSS/16진 색상
 * @param r — number: 모서리 반지름, UI 논리 픽셀 (생략 시 20)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: round
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
/* ── 게임 메뉴 창 스타일 (표지와 같은 레트로 픽셀 느낌) ─────────────────────────────
 * PIXEL_SCREENS에 넣은 화면(게임 플레이 화면 제외)은 어둡게 덮은 전시실 장면 위에 '게임 메뉴 창'이 열린 모습으로 그립니다.
 *  - 창(drawWindow): 진한 테두리 + 밝은 윗변의 황갈색 나무 틀 + 베이지 안쪽 판, 모서리는 계단처럼 깎음
 *  - 카드(C.paper): 크림 칸 + 갈색 테두리 + 아래쪽 그늘
 *  - 구역(연한 초록 계열 바탕): 한 단 들어간 짙은 황갈색 홈
 *  - 주 버튼(초록 바탕): 주황 버튼 / 보조 버튼: 크림 버튼, 머리글: 창 윗변에 붙은 나무 탭
 *  - 창 아래(WIN.y1 밖) 작은 글: 어두운 바탕 위 밝은 글자
 *  - 글자는 픽셀 글꼴 둥근모꼴(OnggiPixel, ui/TitleBackground.js), 그림자는 모두 단색, 박물관 사진은 픽셀화
 * 화면을 더하거나 빼려면 PIXEL_SCREENS만 고치면 됩니다. */
const PIXEL_SCREENS = new Set(['select', 'guide', 'story', 'finish', 'monologue', 'play', 'arrival', 'cutscene']);
const PIXEL_BG_SCREENS = new Set(['select', 'guide', 'story', 'finish']);   // 전시실 배경 + 큰 메뉴 창을 까는 화면
const GAME_SCREENS = new Set(['monologue', 'play', 'arrival', 'cutscene']);             // 3D 맵 위에 판만 얹는 화면
const TOAST_BUBBLE = { x : 92, centerY : 420, maxWidth : 300 };              // 플레이 알림 말풍선(화면 왼쪽 빈 곳)
const WIN = { x0 : 24, y0 : 20, x1 : 1576, y1 : 948 };
const PIX = { line : '#5c3d26', outer : '#2e1a0e', shadow : '#bf9a66', paper : '#f7e9c9', paperLow : '#e4cc9e',
  well : '#d8b98c', wellLow : '#c09b6b', frame : '#b98a58', frameHi : '#d8ab6f', frameLo : '#8f6338', inside : '#e8cfa0',
  orange : '#f0a43c', orangeHi : '#f9c977', orangeLo : '#c97a24', btnText : '#4a2410', creamBtnLo : '#d9bf90',
  wood : '#8a5729', woodHi : '#a8703c', ink : '#4a2e1c', muted : '#7d5f44', rust : '#b0562a', track : '#d9bd8e',
  pick : '#ffd9a8', pickLine : '#d0703a', dim : '#d4bd96', onDark : '#ecd8b0' };
/** @returns {boolean} 지금 화면이 메뉴 창 스타일이면 true. */
function isPixel() {
  return PIXEL_SCREENS.has(screen);
}
/** 모서리를 두 계단 깎은 사각형(픽셀 둥근 모서리). 좌표는 4px 격자에 맞춥니다. */
function pixelRect(x, y, w, h, col) {
  const q = v => Math.round(v / 4) * 4;
  x = q(x); y = q(y); w = q(w); h = q(h);
  ctx.fillStyle = col;
  if(w < 16 || h < 16) { ctx.fillRect(x + 4, y, w - 8, h); ctx.fillRect(x, y + 4, w, h - 8); return; }
  ctx.fillRect(x + 8, y, w - 16, h);
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  ctx.fillRect(x, y + 8, w, h - 16);
}
/** 창 틀: 그림자 → 진한 테두리 → 황갈색 틀(윗변 밝게·아랫변 어둡게) → 안쪽 선 → 베이지 판. */
function drawWindow() {
  frameWindow(WIN.x0, WIN.y0, WIN.x1, WIN.y1);
}
/** 임의 크기의 나무 틀 창(메뉴 창·대화창 공용). */
function frameWindow(x0, y0, x1, y1) {
  const w = x1 - x0, h = y1 - y0;
  pixelRect(x0 + 8, y0 + 8, w, h, '#0c0705');   // 단색 그림자
  pixelRect(x0 - 4, y0 - 4, w + 8, h + 8, PIX.outer);
  pixelRect(x0, y0, w, h, PIX.frameLo);
  pixelRect(x0, y0, w, h - 4, PIX.frameHi);
  pixelRect(x0 + 4, y0 + 4, w - 8, h - 12, PIX.frame);
  pixelRect(x0 + 12, y0 + 12, w - 24, h - 24, PIX.line);
  pixelRect(x0 + 16, y0 + 16, w - 32, h - 32, PIX.inside);
  ctx.fillStyle = '#d9bd8e'; ctx.fillRect(x0 + 24, y0 + 16, w - 48, 4);   // 안쪽 윗변 그늘
  ctx.fillStyle = PIX.frameLo;                                             // 틀 위 점선 이음매
  for(let x = x0 + 40; x < x1 - 40; x += 16) { ctx.fillRect(x, y0 + 4, 8, 4); ctx.fillRect(x, y1 - 12, 8, 4); }
  for(let y = y0 + 40; y < y1 - 40; y += 16) { ctx.fillRect(x0 + 4, y, 4, 8); ctx.fillRect(x1 - 8, y, 4, 8); }
  for(const [rx, ry] of [[x0 + 4, y0 + 4], [x1 - 12, y0 + 4], [x0 + 4, y1 - 16], [x1 - 12, y1 - 16]]) {   // 모서리 징
    ctx.fillStyle = PIX.outer; ctx.fillRect(rx, ry, 8, 8);
    ctx.fillStyle = '#e8c27e'; ctx.fillRect(rx, ry, 4, 4);
  }
}
/** 판 하나: kind = card | well | primary | button | wood | pick */
function pixelBox(x, y, w, h, fill, border = PIX.line, shine = false) {
  const q = v => Math.round(v / 4) * 4;
  const kind = fill === PIX.wood ? 'wood' : fill === PIX.orange ? 'primary' : fill === PIX.well ? 'well' : shine ? 'button' : 'card';
  if(kind !== 'well') pixelRect(x - 4, y + 4, w + 8, h + 8, GAME_SCREENS.has(screen) ? '#140c07' : PIX.shadow);
  pixelRect(x - 4, y - 4, w + 8, h + 8, kind === 'primary' || kind === 'wood' ? PIX.outer : border);
  if(kind === 'primary') {          // 주황 버튼: 윗줄 밝게, 아랫단 어둡게
    pixelRect(x, y, w, h, PIX.orangeLo);
    pixelRect(x, y, w, h - 8, PIX.orange);
    ctx.fillStyle = PIX.orangeHi; ctx.fillRect(q(x) + 8, q(y) + 4, q(w) - 16, 4);
    return;
  }
  if(kind === 'button') {           // 크림 버튼: 아랫단 그늘
    pixelRect(x, y, w, h, PIX.creamBtnLo);
    pixelRect(x, y, w, h - 8, fill);
    return;
  }
  if(kind === 'well') {             // 들어간 홈: 바둑판 무늬 + 위쪽 안 그림자
    pixelRect(x, y, w, h, fill);
    ctx.fillStyle = '#d0ae80';
    for(let yy = q(y) + 8; yy < q(y + h) - 8; yy += 16) for(let xx = q(x) + 8 + ((yy - q(y)) / 16 % 2) * 16; xx < q(x + w) - 8; xx += 32) ctx.fillRect(xx, yy, 16, Math.min(16, q(y + h) - 8 - yy));
    ctx.fillStyle = PIX.wellLow; ctx.fillRect(q(x) + 8, q(y), q(w) - 16, 4); ctx.fillRect(q(x), q(y) + 8, 4, q(h) - 16);
    return;
  }
  pixelRect(x, y, w, h, fill);
  if(kind === 'wood' && h >= 24) {   // 나무 탭: 윗면 밝게, 결, 못
    ctx.fillStyle = PIX.woodHi; ctx.fillRect(q(x) + 8, q(y), q(w) - 16, 4);
    ctx.fillStyle = '#7a4b25';
    for(let k = 0; k * 92 + 96 < w - 20; k ++) { ctx.fillRect(q(x) + 24 + k * 92, q(y + h * .35), 36, 4); ctx.fillRect(q(x) + 64 + k * 92, q(y + h * .7), 28, 4); }
    ctx.fillStyle = '#1e140e';
    for(const [nx, ny] of [[x + 10, y + 10], [x + w - 14, y + 10], [x + 10, y + h - 14], [x + w - 14, y + h - 14]]) ctx.fillRect(q(nx), q(ny), 4, 4);
    return;
  }
  if(h >= 24) { ctx.fillStyle = fill === PIX.pick ? '#f2c48c' : PIX.paperLow; ctx.fillRect(q(x) + 8, q(y + h) - 4, q(w) - 16, 4); }   // 카드 아래쪽 그늘
}
/** @param px {number} 편집기에서 정한 글자 크기. @returns {string} 둥근모꼴 글꼴 지정(크기는 2px 단위로만 맞춰 원래 크기를 거의 그대로 씀). 굵기는 흐려지지 않게 쓰지 않습니다. */
function pixelFont(px) {
  const s = Math.max(10, Math.round(px / 2) * 2);
  return `${s}px OnggiPixel, ${GAME_CONFIG.ui.fontFamily}`;
}
/** @param col {string} 원래 바탕색. @returns {string} 메뉴 창 스타일 바탕색. */
function pixelFill(col) {
  if(col === C.paper || col === '#f4efdb') return PIX.paper;
  if(col === C.green) return PIX.orange;
  if(['#e6ebd8', '#e5e8d5', '#e9eddf', '#e6ead8', '#e8edda', '#e7e9dc'].includes(col)) return PIX.well;
  return col;
}
/** @param col {string} 원래 글자색. @param y {number} 글자 y. @returns {string} 메뉴 창 스타일 글자색. */
function pixelColor(col, y = 0) {
  if(! isPixel()) return col;
  if(y > WIN.y1) return PIX.dim;   // 창 아래 어두운 바탕 위 작은 글
  return { [C.ink] : PIX.ink, [C.green] : PIX.rust, [C.muted] : PIX.muted, [C.dark] : PIX.ink, [C.orange] : PIX.rust,
    '#fff' : PIX.btnText, '#ffffff' : PIX.btnText, '#bac9b0' : PIX.muted, '#fff9e9' : PIX.ink }[col] || col;
}
/** 4px 칸으로 찍은 원(가로 줄 단위). */
function pixelDisc(cx, cy, r, col) {
  const q = v => Math.round(v / 4) * 4;
  cx = q(cx); cy = q(cy);
  ctx.fillStyle = col;
  for(let dy = - q(r); dy < q(r); dy += 4) {
    const m = dy + 2, hw = q(Math.sqrt(Math.max(0, r * r - m * m)));
    if(hw > 0) ctx.fillRect(cx - hw, cy + dy, hw * 2, 4);
  }
}
/** 픽셀 말풍선: 계단 모서리 크림 상자 + 진한 테두리 + 왼쪽 아래 꼬리. */
function pixelBubble(x, y, w, h, side = 'bottom') {
  const q = v => Math.round(v / 4) * 4;
  x = q(x); y = q(y); w = q(w); h = q(h);
  if(side === 'left') { pixelBubbleLeft(x, y, w, h); return; }
  const tx = x + 44;   // 꼬리 위치
  const tail = (dy, grow, col) => {   // 계단식 꼬리(아래로 4칸). grow만큼 사방으로 키우면 테두리
    ctx.fillStyle = col;
    for(let i = 0; i < 5; i ++) { const left = tx + i * 4 - grow, wd = 20 - i * 4 + grow * 2; if(wd > 0) ctx.fillRect(left, y + h - 4 + dy + i * 4, wd, 4); }
  };
  pixelRect(x - 4, y + 4, w + 8, h + 8, '#140c07');   // 그림자
  tail(8, 4, '#140c07');
  pixelRect(x - 4, y - 4, w + 8, h + 8, PIX.outer);   // 테두리
  tail(4, 4, PIX.outer);
  pixelRect(x, y, w, h, PIX.creamBtnLo);              // 아랫단 그늘
  pixelRect(x, y, w, h - 6, PIX.paper);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 8, y + 4, w - 16, 4);   // 윗줄 하이라이트
  tail(0, 0, PIX.creamBtnLo);
}
/** 왼쪽으로 꼬리가 난 말풍선 + 화면 왼쪽 끝(벽 너머)에서 빼꼼 내다보는 작은 옹기. */
function pixelBubbleLeft(x, y, w, h) {
  const q = v => Math.round(v / 4) * 4, cy = q(y + h / 2);
  // 벽 너머 옹기: 화면 왼쪽 끝에 몸 절반만 보이게(8px 줄마다 보이는 폭)
  const rows = [28, 24, 36, 44, 48, 52, 52, 52, 48, 44], oy = cy - 40;
  rows.forEach((rw, k) => { ctx.fillStyle = PIX.outer; ctx.fillRect(0, oy + k * 8 - 4, rw + 4, 16); });
  rows.forEach((rw, k) => { ctx.fillStyle = k < 1 ? '#8a5130' : k < 2 ? '#3e2414' : '#6b3d22'; ctx.fillRect(0, oy + k * 8, rw, 8); });
  ctx.fillStyle = '#8a5130'; ctx.fillRect(0, oy + 24, 32, 4); ctx.fillRect(0, oy + 28, 20, 4);   // 어깨 빛
  ctx.fillStyle = '#4e2c18'; ctx.fillRect(0, oy + 60, 44, 4);                                // 띠
  ctx.fillStyle = '#1a120d'; ctx.fillRect(32, oy + 36, 8, 12);                               // 눈
  ctx.fillStyle = '#fbefd6'; ctx.fillRect(32, oy + 36, 4, 4);
  ctx.fillStyle = '#d9785a'; ctx.fillRect(40, oy + 52, 8, 4);                                // 볼
  // 말풍선
  pixelRect(x - 4, y + 4, w + 8, h + 8, '#140c07');   // 그림자
  pixelRect(x - 4, y - 4, w + 8, h + 8, PIX.outer);   // 테두리
  pixelRect(x, y, w, h, PIX.creamBtnLo);
  pixelRect(x, y, w, h - 6, PIX.paper);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 8, y + 4, w - 16, 4);
  // 왼쪽 꼬리(옹기 쪽을 가리키는 계단 삼각형): 테두리 → 속
  for(let k = 0; k < 5; k ++) { const hh = 28 - k * 6; ctx.fillStyle = PIX.outer; ctx.fillRect(x - 8 - k * 4, cy - hh / 2 - 4, 8, hh + 8); }
  for(let k = 0; k < 5; k ++) { const hh = 28 - k * 6; ctx.fillStyle = PIX.paper; ctx.fillRect(x - 4 - k * 4, cy - hh / 2, 4, hh); }
}
/** @param str {string} 문장. @param maxW {number} 한 줄 최대 폭(현재 ctx.font 기준). @returns {string} 띄어쓰기 우선으로 줄바꿈한 문장. */
function wrapText(str, maxW) {
  const out = [];
  for(const para of String(str).split('\n')) {
    let line = '';
    for(const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if(ctx.measureText(next).width <= maxW) { line = next; continue; }
      if(line) out.push(line);
      line = '';
      for(const ch of Array.from(word)) { if(ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ''; } line += ch; }
    }
    out.push(line);
  }
  return out.join('\n');
}
/** 픽셀 다이얼: 진한 테두리 → 나무 링 → 크림 판 → 점선 십자. 조이스틱·기울기 표시 공용. */
function pixelDial(cx, cy, r) {
  pixelDisc(cx, cy + 8, r + 8, '#140c07');
  pixelDisc(cx, cy, r + 8, PIX.outer);
  pixelDisc(cx, cy, r + 4, PIX.frameLo);
  pixelDisc(cx, cy - 2, r + 2, PIX.frame);
  pixelDisc(cx, cy, r - 6, PIX.line);
  pixelDisc(cx, cy, r - 10, PIX.paper);
  const q = v => Math.round(v / 4) * 4;
  ctx.fillStyle = PIX.track;
  for(let d = - r + 20; d < r - 20; d += 12) { ctx.fillRect(q(cx + d), q(cy) - 2, 8, 4); ctx.fillRect(q(cx) - 2, q(cy + d), 4, 8); }
}
/** 주황 손잡이(조이스틱 손잡이·기울기 점). pressed면 눌린 색. */
function pixelKnob(cx, cy, r, pressed = false) {
  pixelDisc(cx, cy + 4, r + 4, PIX.outer);
  pixelDisc(cx, cy, r + 4, PIX.outer);
  pixelDisc(cx, cy, r, PIX.orangeLo);
  pixelDisc(cx, cy - (pressed ? 0 : 4), r - (pressed ? 2 : 4), pressed ? PIX.orangeLo : PIX.orange);
  if(r >= 12) { ctx.fillStyle = PIX.orangeHi; ctx.fillRect(Math.round((cx - r * .45) / 4) * 4, Math.round((cy - r * .55) / 4) * 4, 8, 8); }
}
function fillRound(x, y, w, h, col, r = 20, border) {
  const edit=PageUI.resolve('shape',{x,y,width:w,height:h,background:col});if(edit.hidden)return;
  x=edit.x;y=edit.y;w=edit.width;h=edit.height;col=edit.background;
  // 편집기에서 사진으로 채운 상자는 색 대신 사진을 그립니다.
  if(edit.assetId&&PageUI.drawPhoto({...edit,x,y,width:w,height:h},r,false))return;
  if(isPixel() && col === 'none') return;   // 자리만 차지(편집기 요소 번호 유지), 그리지 않음
  if(isPixel() && col === 'frame') { frameWindow(x, y, x + w, y + h); return; }   // 대화창: 메뉴 창과 같은 나무 틀
  if(isPixel() && col === 'bubble') { pixelBubble(x, y, w, h); return; }        // 알림: 픽셀 말풍선
  if(isPixel() && col === 'bubble-left') { pixelBubble(x, y, w, h, 'left'); return; }
  if(isPixel()) { pixelBox(x, y, w, h, pixelFill(col), border && border !== 'shine' ? border : PIX.line, border === 'shine'); return; }
  ctx.fillStyle = col;
  round(x, y, w, h, r);
  ctx.fill();
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 65] text
 * 역할: 폰트·정렬·색을 지정해 글자를 그립니다.
 * @param str — string: 출력할 문구
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param size — number: 글자 크기, UI 논리 픽셀 (생략 시 24)
 * @param col — string: CSS/16진 색상 (생략 시 C.ink)
 * @param weight — number|string: CSS 글꼴 굵기 (생략 시 500)
 * @param align — string: 'left', 'center', 'right' 중 정렬 방식 (생략 시 'left')
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: 이 함수 본문으로 완료. 호출부에서 다음 처리를 진행합니다.
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function text(str, x, y, size = 24, col = C.ink, weight = 500, align = 'left', key = '', fit = 0, wrap = false) {
  const edit=PageUI.resolve('text',{text:String(str),x,y,size,color:col,weight,align,key});if(edit.hidden)return;
  str=I18N.t(edit.text);x=edit.x;y=edit.y;size=edit.size;col=edit.color;weight=edit.weight;align=edit.align;   // 고른 언어로 번역(ui/I18n.js)
  ctx.fillStyle = pixelColor(col, y);
  ctx.font = isPixel() ? pixelFont(size * StudioUI.settings.fontScale) : `${weight} ${size * StudioUI.settings.fontScale}px ${GAME_CONFIG.ui.fontFamily}`;
  if(str !== edit.text) {   // 번역문이 한국어 원문보다 많이 길면(영어 등) 자리에 들어가도록 글자를 줄임
    const widest = s => Math.max(...String(s).split('\n').map(line => ctx.measureText(line).width));
    if(wrap && fit > 0 && I18N.lang === 'en' && widest(str) > fit) {   // 영어: 상자 폭(fit)을 넘으면 두 줄 이상으로 나누고 세로 가운데 맞춤
      const parts = str.split(' · ');   // ' · ' 로 이어진 문장은 그 자리에서 줄을 바꿈
      if(parts.length > 1 && parts.every(part => ctx.measureText(part).width <= fit)) {
        const lines = [];
        for(const part of parts) { const last = lines.length - 1; if(last >= 0 && ctx.measureText(lines [last] + ' · ' + part).width <= fit) lines [last] += ' · ' + part; else lines.push(part); }
        str = lines.join('\n');
      } else str = wrapText(str, fit);
      y -= (str.split('\n').length - 1) * size * StudioUI.settings.fontScale * 1.3 / 2;
    }
    const edge = align === 'center' ? 2 * Math.min(x - 40, 1560 - x) : align === 'right' ? x - 40 : 1560 - x;   // 화면 밖으로 나가지 않게
    const limit = Math.min(fit > 0 ? fit : Infinity, edge, fit < 0 ? widest(edit.text) : Math.max(widest(edit.text) * 1.3, size * StudioUI.settings.fontScale * 10)), now = widest(str);   // fit<0: 한국어 원문 폭을 넘지 않게
    if(now > limit) {
      size = Math.max(size * .55, size * limit / now);
      ctx.font = isPixel() ? pixelFont(size * StudioUI.settings.fontScale) : `${weight} ${size * StudioUI.settings.fontScale}px ${GAME_CONFIG.ui.fontFamily}`;
    }
  }
PageUI.measureText(edit.id,Math.max(...String(str).split('\n').map(line=>ctx.measureText(line).width)),String(str).split('\n').length*size*StudioUI.settings.fontScale*1.3);
ctx.textAlign = align;
ctx.textBaseline = 'middle';
String(str).split('\n').forEach((line,index)=>ctx.fillText(line,x,y+index*size*StudioUI.settings.fontScale*1.3));
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 66] line
 * 역할: 두 점 사이에 선을 그립니다.
 * @param x1 — number: 시작점 UI X
 * @param y1 — number: 시작점 UI Y
 * @param x2 — number: 끝점 UI X
 * @param y2 — number: 끝점 UI Y
 * @param col — string: CSS/16진 색상 (생략 시 C.line)
 * @param width — number: 선 두께, UI 논리 픽셀 (생략 시 2)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: 이 함수 본문으로 완료. 호출부에서 다음 처리를 진행합니다.
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function line(x1, y1, x2, y2, col = C.line, width = 2) {
  if(isPixel() && x1 === x2) { ctx.fillStyle = col; ctx.fillRect(Math.round(x1 / 4) * 4 - 2, Math.min(y1, y2), 4, Math.abs(y2 - y1)); return; }   // 픽셀 세로선
  if(isPixel() && y1 === y2) { ctx.fillStyle = '#c9a274'; for(let x = Math.round(x1 / 4) * 4; x < x2; x += 12) ctx.fillRect(x, Math.round(y1 / 4) * 4, 8, 4); return; }   // 픽셀 점선
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 67] label
 * 역할: 작은 제목 레이블을 그립니다.
 * @param str — string: 표시 문구
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function label(str, x, y) {
  text(str, x, y, UI_LAYOUT.label.text_01.fontSize, C.green, 700);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 68] btn
 * 역할: 버튼을 그리고 클릭 판정 영역에 등록합니다.
 * @param id — string: action(id)에서 구분할 명령 ID
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param w — number: UI 사각형 전체 너비, 논리 픽셀
 * @param h — number: UI 사각형 전체 높이, 논리 픽셀
 * @param str — string: 버튼 문구
 * @param primary — boolean: true이면 강조 버튼 색상 (생략 시 false)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: fillRound → round → text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
let btnFillOff = false;   // true인 동안 btn()은 바탕을 칠하지 않고 글자만 씁니다(표지의 그림 속 나무판 버튼용).
function btn(id, x, y, w, h, str, primary = false) {
  const edit=PageUI.resolve('button',{id,x,y,width:w,height:h,text:str,color:primary?'#ffffff':C.ink,background:primary?C.green:C.paper});if(edit.hidden)return;
  id=PageUI.command(edit);x=edit.x;y=edit.y;w=edit.width;h=edit.height;str=edit.text;PageUI.lock(1);
  if(!btnFillOff&&!(edit.assetId&&PageUI.drawPhoto({...edit,x,y,width:w,height:h},UI_LAYOUT.btn.fillRound_01.radius,false)))fillRound(x, y, w, h, edit.background, UI_LAYOUT.btn.fillRound_01.radius, isPixel() ? 'shine' : undefined);
  if(! primary && ! isPixel()) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    round(x, y, w, h, UI_LAYOUT.btn.round_01.radius);
    ctx.stroke();
  }
  let labelSize = edit.size || UI_LAYOUT.btn.text_01.fontSize;
  if(I18N.lang !== 'ko') {   // 번역 문구가 버튼보다 길면 글자를 줄여 버튼 안에 맞춤
    const label = I18N.t(str), scale = StudioUI.settings.fontScale;
    ctx.font = isPixel() ? pixelFont(labelSize * scale) : `700 ${labelSize * scale}px ${GAME_CONFIG.ui.fontFamily}`;
    const room = w - 28, width = ctx.measureText(label).width;
    if(width > room) labelSize = Math.max(11, Math.floor(labelSize * room / width));
  }
  text(str, x + w / 2, y + h / 2, labelSize, edit.color, 700, 'center');
  PageUI.lock(-1);
  buttons.push({
    id, x, y, w, h
  }
  );
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 69] leaf
 * 역할: 장식 잎을 그립니다.
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param s — number: 장식 크기 배율 (생략 시 1)
 * @param col — string: CSS/16진 색상 (생략 시 C.green)
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: translate → scale
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function leaf(x, y, s = 1, col = C.green) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(- 12, - 2, 1, - 31);
  ctx.quadraticCurveTo(25, - 20, 0, 22);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(20, 5, 34, 5);
  ctx.quadraticCurveTo(37, 28, 0, 20);
  ctx.fill();
  ctx.restore();
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 70] header
 * 역할: 공통 상단 제목을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: leaf → text → line
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function header() {
  if(isPixel()) {   // 픽셀 화면: 왼쪽 위 나무 현판(작은 옹기 + 머리글)
    PageUI.lock(1);
    pixelBox(UI_LAYOUT.header.text_01.x - 44, UI_LAYOUT.header.text_01.y - 28, 380, 52, PIX.wood);   // 창 윗변에 붙은 나무 탭
    ctx.fillStyle = PIX.line; ctx.fillRect(UI_LAYOUT.header.text_01.x - 32, UI_LAYOUT.header.text_01.y - 8, 20, 16);
    ctx.fillStyle = '#6b3d22'; ctx.fillRect(UI_LAYOUT.header.text_01.x - 28, UI_LAYOUT.header.text_01.y - 4, 12, 8);
    PageUI.lock(- 1);
    // 머리글은 고정 ID('text:header')로 등록 → 편집기에서 고칠 수 있고, 다른 글자들의 번호(text:1, text:2…)는 밀리지 않음
    text(UI_TEXT.header_01, UI_LAYOUT.header.text_01.x, UI_LAYOUT.header.text_01.y, UI_LAYOUT.header.text_01.fontSize, '#fbefd6', 700, 'left', 'header');
    return;
  }
  leaf(UI_LAYOUT.header.leaf_01.x, UI_LAYOUT.header.leaf_01.y, UI_LAYOUT.header.leaf_01.scale);
  text(UI_TEXT.header_01, UI_LAYOUT.header.text_01.x, UI_LAYOUT.header.text_01.y, UI_LAYOUT.header.text_01.fontSize, C.ink, 700);
  text('PLAYFUL MUSEUM', UI_LAYOUT.header.text_02.x, UI_LAYOUT.header.text_02.y, UI_LAYOUT.header.text_02.fontSize, C.muted, 600, 'right');
  line(UI_LAYOUT.header.line_01.x1, UI_LAYOUT.header.line_01.y1, UI_LAYOUT.header.line_01.x2, UI_LAYOUT.header.line_01.y2);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 71] photoPlaceholder
 * 역할: 확인되지 않은 소장품 사진 영역을 표시합니다.
 * @param x — number: UI 왼쪽 기준 X, 논리 픽셀
 * @param y — number: UI 위쪽 기준 Y, 논리 픽셀
 * @param w — number: UI 사각형 전체 너비, 논리 픽셀
 * @param h — number: UI 사각형 전체 높이, 논리 픽셀
 * @param id — number: 옹기 인덱스. 해당 옹기의 사진 안내에 사용
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: fillRound → round → text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
/** @param word {string} 앞말. @param rest {string} '와…' 또는 '가…'로 시작하는 문구. @returns {string} 받침에 맞게 과/이로 바꾼 문장. */
function withParticle(word, rest) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if(code < 0 || code > 11171 || code % 28 === 0) return word + rest;
  const change = { '와' : '과', '가' : '이' } [rest [0]];
  return word + (change ? change + rest.slice(1) : rest);
}
/** @returns {boolean} 소장품 사진을 둥근 사각형에 꽉 채워 그렸으면 true. 사진이 없으면 false. @param id {number} 옹기. */
function museumPhoto(x, y, w, h, id, radius = 16) {
  const image = AssetBank.image(COLLECTION [id].museum.photoAssetId);
  if(! image) return false;
  const ratio = Math.max(w / image.width, h / image.height), sw = w / ratio, sh = h / ratio;
  ctx.save();
  round(x, y, w, h, radius);
  ctx.clip();
  // 소장품 사진은 픽셀 화면에서도 선명하게(부드러운 확대·축소) 그립니다.
  const smooth = ctx.imageSmoothingEnabled, quality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
  ctx.imageSmoothingEnabled = smooth; ctx.imageSmoothingQuality = quality;
  ctx.restore();
  return true;
}
function photoPlaceholder(x, y, w, h, id) {
  if(museumPhoto(x, y, w, h, id)) return;
  fillRound(x, y, w, h, '#eee7d8', UI_LAYOUT.photoPlaceholder.fillRound_01.radius);
  ctx.save();
  ctx.strokeStyle = '#d4c9b4';
  ctx.setLineDash([6, 7]);
  ctx.lineWidth = 2;
  round(x + 12, y + 12, w - 24, h - 24, UI_LAYOUT.photoPlaceholder.round_01.radius);
  ctx.stroke();
  ctx.restore();
  text(UI_TEXT.photoPlaceholder_01, x + w / 2, y + h - 25, UI_LAYOUT.photoPlaceholder.text_01.fontSize, C.muted, 500, 'center');
  text(` 소장품 ${ String.fromCharCode(65 + id)
}
`, x + w / 2, y + 30, UI_LAYOUT.photoPlaceholder.text_02.fontSize, C.muted, 700, 'center');
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 72] drawTitle
 * 역할: 시작(표지) 화면을 그립니다. 배경은 어두운 바탕 위 '개관 전 옹기전시실'(레트로 픽셀 방)이고, 왼쪽에 로고와 못 박힌 나무판이 들어 있으므로
 *       나무판이 출발 버튼이고, 그 아래 이야기 문구를 왼쪽 열 가운데에 둡니다.
 *       출발 전에는 옹기 머리 위에 말풍선(drawTitle_09)을 띄웁니다.
 *       옹기는 3D 모델 대신 픽셀 캐릭터(TitleRoll.drawSprite)로 그리며, 왼쪽 문으로 들어와 출발하면 '내 자리' 단상까지 굴러갑니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: TitleBackground.draw → text → line → btn → titleSeal
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawTitle() {
  const L = UI_LAYOUT.drawTitle, INK = '#efdcb4', SOFT = '#bfa47e';   // 레트로 표지: 어두운 바탕 위 크림·모래색 글자
  TitleBackground.draw();
  TitleRoll.drawSprite(ctx);   // 흙길 위 픽셀 캐릭터 옹기 (ui/TitleBackground.js)
  drawTitleSubtitle();         // 다른 언어일 때 로고 아래 번역 제목
  // 픽셀 로고와 못 박힌 나무판은 배경 그림에 들어 있습니다. 나무판이 곧 출발 버튼이고, 그 아래에 이야기를 둡니다.
  // ('내 자리로 돌아가는 길' 부제 자리를 출발 버튼으로 바꿨습니다. 부제 문구 drawTitle_02는 다른 곳에서 쓰지 않습니다.)
  text(UI_TEXT.drawTitle_03, L.text_03.x, L.text_03.y, L.text_03.fontSize, SOFT, 500, 'center');
  text(UI_TEXT.drawTitle_04, L.text_04.x, L.text_04.y, L.text_04.fontSize, SOFT, 500, 'center');
  // (아늑한 픽셀 표지에서는 '옹기종기' 도장을 쓰지 않습니다. 다시 쓰려면 titleSeal(L.fillRound_01);)
  if(TitleRoll.active) {   // 옹기가 굴러가는 동안: 알약판 글자만 남기고 누를 수는 없게, 안내·말풍선은 숨깁니다.
    text(UI_TEXT.drawTitle_06, L.btn_01.x + L.btn_01.width / 2, L.btn_01.y + L.btn_01.height / 2, UI_LAYOUT.btn.text_01.fontSize, INK, 700, 'center');
    return;
  }
  // 출발 버튼: 배경의 나무판 위에 투명 바탕으로 글자만 씁니다(색은 편집기 페이지 설정 button:select).
  const btnRadius = UI_LAYOUT.btn.fillRound_01.radius;
  UI_LAYOUT.btn.fillRound_01.radius = 18;
  btnFillOff = true;
  btn('select', L.btn_01.x, L.btn_01.y, L.btn_01.width, L.btn_01.height, UI_TEXT.drawTitle_06, true);
  btnFillOff = false;
  UI_LAYOUT.btn.fillRound_01.radius = btnRadius;
  // (안내 문구 drawTitle_05 '길을 기울이고…'는 표지에서 뺐습니다.)
  drawTitleChoices(INK, SOFT);
  TitleRoll.drawBubble(ctx, I18N.t(UI_TEXT.drawTitle_09));   // 옹기 머리 위 말풍선
}
/** @param INK {string} @param SOFT {string} 표지 글자색. @returns {void} 표지 왼쪽 아래 빈 자리에 난이도(쉬움·보통·어려움)·'내 맵 만들기' 한 줄과, 그 아래 조작 방식(조이스틱·기울이기) 한 줄을 그립니다.
 * 고른 난이도는 강조(primary)로 표시합니다. 위치는 출발 버튼(UI_LAYOUT.drawTitle.btn_01) 가운데에 맞추고, UI 편집기에서 버튼별로 옮길 수 있습니다.
 * '내 맵 만들기'는 배포 게임에만 있으므로(MapMaker.js) 편집기에서는 그리지 않습니다. */
function drawTitleChoices(INK, SOFT) {
  const L = UI_LAYOUT.drawTitle, center = L.btn_01.x + L.btn_01.width / 2, y = 700, h = 58, gap = 12, w = 108, maker = typeof MapMaker !== 'undefined' && MapMaker.isReady();
  const makerWidth = 172, total = 3 * w + 2 * gap + (maker ? gap + makerWidth : 0), left = center - total / 2;
  // 제목은 줄 전체(내 맵 만들기 포함) 가운데에 둬서 아래 '조작'과 세로로 맞춥니다.
  text('난이도', center, y - 24, 20, SOFT, 600, 'center');
  ['easy', 'normal', 'hard'].forEach((level, i) => btn('difficulty:' + level, left + i * (w + gap), y, w, h, Difficulty.levels [level], level === Difficulty.level));
  if(maker) btn('maker', left + 3 * (w + gap), y, makerWidth, h, '내 맵 만들기');
  // 조작 방식: 조이스틱(키보드 포함) / 기울이기(휴대폰·태블릿 센서). 지금 쓰는 쪽을 강조합니다.
  const cy = y + h + 56, cw = 172, gyro = GyroInput.isActive();
  text('조작', center, cy - 24, 20, SOFT, 600, 'center');
  btn('control:manual', center - cw - gap / 2, cy, cw, h, '조이스틱', ! gyro);
  btn('control:gyro', center + gap / 2, cy, cw, h, '기울이기', gyro);
  // 언어: 한국어 · English · 中文 · 日本語 (고른 언어 강조). 이름은 번역하지 않습니다.
  const ly = cy + h + 18, lw = 84, lgap = 8, codes = Object.keys(I18N.languages), lleft = center - (codes.length * lw + (codes.length - 1) * lgap) / 2;
  codes.forEach((code, i) => btn('lang:' + code, lleft + i * (lw + lgap), ly, lw, 44, I18N.languages [code], code === I18N.lang));
}
/** 매개변수 없음. @returns {void} 한국어가 아닐 때 한글 픽셀 로고 아래에 그 언어 제목을 한 줄 씁니다(편집 요소 아님). */
function drawTitleSubtitle() {
  if(I18N.lang === 'ko') return;
  const L = UI_LAYOUT.drawTitle, cx = L.btn_01.x + L.btn_01.width / 2;
  ctx.save();
  ctx.font = `700 26px OnggiPixel, ${GAME_CONFIG.ui.fontFamily}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#140c07'; ctx.fillText(I18N.t('데굴데굴 옹기탐험'), cx + 3, 427);
  ctx.fillStyle = '#f0a43c'; ctx.fillText(I18N.t('데굴데굴 옹기탐험'), cx, 424);
  ctx.restore();
}
/** @param box {{x:number,y:number,width:number,height:number,radius:number}} 도장 위치.
 * @returns {void} 그림 제목 옆에 찍는 낙관(빨간 네모 도장, '옹기/종기'). 장식이므로 편집 요소로 등록하지 않습니다. */
function titleSeal(box) {
  const s = box.width, cx = box.x + s / 2, cy = box.y + box.height / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(- .07);
  ctx.globalAlpha = .9;
  ctx.fillStyle = '#b5432f';
  round(- s / 2, - s / 2, s, s, box.radius);
  ctx.fill();
  ctx.strokeStyle = '#f6e3cc';
  ctx.lineWidth = 2;
  round(- s / 2 + 6, - s / 2 + 6, s - 12, s - 12, Math.max(2, box.radius - 4));
  ctx.stroke();
  ctx.fillStyle = '#f9ead6';
  ctx.font = `800 ${Math.round(s * .3)}px ${GAME_CONFIG.ui.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('옹기', 0, - s * .17);
  ctx.fillText('종기', 0, s * .19);
  ctx.restore();
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 73] drawSelect
 * 역할: 옹기 선택 화면을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: header → label → text → fillRound → round → line → btn
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawSelect() {
  header();
  label('MEET YOUR ONGGI', UI_LAYOUT.drawSelect.label_01.x, UI_LAYOUT.drawSelect.label_01.y);
  text(UI_TEXT.drawSelect_01, UI_LAYOUT.drawSelect.text_01.x, UI_LAYOUT.drawSelect.text_01.y, UI_LAYOUT.drawSelect.text_01.fontSize, C.ink, 800);
  text(UI_TEXT.drawSelect_02, UI_LAYOUT.drawSelect.text_02.x, UI_LAYOUT.drawSelect.text_02.y, UI_LAYOUT.drawSelect.text_02.fontSize, C.muted);
  for(let i = 0; i < COLLECTION.length; i ++) {
    const x = 70 +(i % 3) * 300,
    y = 293 + Math.floor(i / 3) * 241,
    info = COLLECTION [i];
    if(isPixel()) {   // 픽셀 카드: 고른 옹기는 세이지 바탕 + 진한 세이지 테두리
      fillRound(x, y, UI_LAYOUT.drawSelect.fillRound_01.width, UI_LAYOUT.drawSelect.fillRound_01.height, selected === i ? PIX.pick : PIX.paper, UI_LAYOUT.drawSelect.fillRound_01.radius, selected === i ? PIX.pickLine : PIX.line);
    }
    else {
    fillRound(x, y, UI_LAYOUT.drawSelect.fillRound_01.width, UI_LAYOUT.drawSelect.fillRound_01.height, selected === i ? '#e8edda' : C.paper, UI_LAYOUT.drawSelect.fillRound_01.radius);
    ctx.strokeStyle = selected === i ? C.green : C.line;
    ctx.lineWidth = selected === i ? 4 : 2;
    round(x, y, UI_LAYOUT.drawSelect.round_01.width, UI_LAYOUT.drawSelect.round_01.height, UI_LAYOUT.drawSelect.round_01.radius);
    ctx.stroke();
    }
    text(info.name, x + 139, y + 154, UI_LAYOUT.drawSelect.text_03.fontSize, C.ink, 700, 'center');
    text(info.shape, x + 139, y + 189, UI_LAYOUT.drawSelect.text_04.fontSize, C.muted, 500, 'center');
    if(selected === i) {
      fillRound(x + 16, y + 13, UI_LAYOUT.drawSelect.fillRound_02.width, UI_LAYOUT.drawSelect.fillRound_02.height, C.green, UI_LAYOUT.drawSelect.fillRound_02.radius);
      text(UI_TEXT.drawSelect_03, x + 46, y + 27, UI_LAYOUT.drawSelect.text_05.fontSize, '#fff', 700, 'center');
    }
    buttons.push({
      id : 'pot' + i, x, y, w : 278, h : 219
    }
    );
  }
  const item = COLLECTION [selected];
  fillRound(UI_LAYOUT.drawSelect.fillRound_03.x, UI_LAYOUT.drawSelect.fillRound_03.y, UI_LAYOUT.drawSelect.fillRound_03.width, UI_LAYOUT.drawSelect.fillRound_03.height, C.paper, UI_LAYOUT.drawSelect.fillRound_03.radius);
  label(UI_TEXT.drawSelect_04, UI_LAYOUT.drawSelect.label_02.x, UI_LAYOUT.drawSelect.label_02.y);
  text(item.name, UI_LAYOUT.drawSelect.text_06.x, UI_LAYOUT.drawSelect.text_06.y, UI_LAYOUT.drawSelect.text_06.fontSize, C.green, 800, 'center');
  text(item.shape, UI_LAYOUT.drawSelect.text_07.x, UI_LAYOUT.drawSelect.text_07.y, UI_LAYOUT.drawSelect.text_07.fontSize, C.muted, 600, 'center');
  line(UI_LAYOUT.drawSelect.line_01.x1, UI_LAYOUT.drawSelect.line_01.y1, UI_LAYOUT.drawSelect.line_01.x2, UI_LAYOUT.drawSelect.line_01.y2);
  item.lines.forEach((str, i) => text(str, UI_LAYOUT.drawSelect.text_08.x, 618 + i * 34, UI_LAYOUT.drawSelect.text_08.fontSize, C.ink, 500, 'left', '', - 1));
  text(item.question, UI_LAYOUT.drawSelect.text_09.x, UI_LAYOUT.drawSelect.text_09.y, UI_LAYOUT.drawSelect.text_09.fontSize, C.green, 600);
  text(UI_TEXT.drawSelect_05, UI_LAYOUT.drawSelect.text_10.x, UI_LAYOUT.drawSelect.text_10.y, UI_LAYOUT.drawSelect.text_10.fontSize, C.green, 700);
  fillRound(UI_LAYOUT.drawSelect.fillRound_04.x, UI_LAYOUT.drawSelect.fillRound_04.y, UI_LAYOUT.drawSelect.fillRound_04.width, UI_LAYOUT.drawSelect.fillRound_04.height, '#e9eddf', UI_LAYOUT.drawSelect.fillRound_04.radius);
  text(item.museum.verified ? [UI_TEXT.drawSelect_06, item.museum.period, item.museum.use].join(' · ') : UI_TEXT.drawSelect_06, UI_LAYOUT.drawSelect.text_11.x, UI_LAYOUT.drawSelect.text_11.y, UI_LAYOUT.drawSelect.text_11.fontSize, C.muted, 500, 'center', '', UI_LAYOUT.drawSelect.fillRound_04.width - 36, true);   // 영어는 상자 안에서 두 줄
  btn('title', UI_LAYOUT.drawSelect.btn_01.x, UI_LAYOUT.drawSelect.btn_01.y, UI_LAYOUT.drawSelect.btn_01.width, UI_LAYOUT.drawSelect.btn_01.height, UI_TEXT.drawSelect_07);
  btn('guide', UI_LAYOUT.drawSelect.btn_02.x, UI_LAYOUT.drawSelect.btn_02.y, UI_LAYOUT.drawSelect.btn_02.width, UI_LAYOUT.drawSelect.btn_02.height, withParticle(item.name, UI_TEXT.drawSelect_08), true);
  text(UI_TEXT.drawSelect_09, UI_LAYOUT.drawSelect.text_12.x, UI_LAYOUT.drawSelect.text_12.y, UI_LAYOUT.drawSelect.text_12.fontSize, C.muted, 400, 'center');
  drawOnggiStats();
  const photo = UI_LAYOUT.drawSelect.photo;
  museumPhoto(photo.x, photo.y, photo.width, photo.height, selected);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 74] drawGuide
 * 역할: 조작 방법 설명을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: header → label → text → fillRound → btn
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawGuide() {
  header();
  label('HOW TO PLAY', UI_LAYOUT.drawGuide.label_01.x, UI_LAYOUT.drawGuide.label_01.y);
  text(UI_TEXT.drawGuide_01, UI_LAYOUT.drawGuide.text_01.x, UI_LAYOUT.drawGuide.text_01.y, UI_LAYOUT.drawGuide.text_01.fontSize, C.ink, 800);
  const cards = [['01',
  UI_TEXT.drawGuide_02,
  UI_TEXT.drawGuide_03],
  ['02',
  UI_TEXT.drawGuide_04,
  UI_TEXT.drawGuide_05],
  ['03',
  UI_TEXT.drawGuide_06,
  UI_TEXT.drawGuide_07]];
  cards.forEach((a, i) => {
    const y = 320 + i * 146; fillRound(UI_LAYOUT.drawGuide.fillRound_01.x, y, UI_LAYOUT.drawGuide.fillRound_01.width, UI_LAYOUT.drawGuide.fillRound_01.height, C.paper, UI_LAYOUT.drawGuide.fillRound_01.radius); text(a [0], UI_LAYOUT.drawGuide.text_02.x, y + 43, UI_LAYOUT.drawGuide.text_02.fontSize, C.orange, 800); text(a [1], UI_LAYOUT.drawGuide.text_03.x, y + 40, UI_LAYOUT.drawGuide.text_03.fontSize, C.ink, 700); text(a [2], UI_LAYOUT.drawGuide.text_04.x, y + 84, UI_LAYOUT.drawGuide.text_04.fontSize, C.muted);
  }
  );
  fillRound(UI_LAYOUT.drawGuide.fillRound_02.x, UI_LAYOUT.drawGuide.fillRound_02.y, UI_LAYOUT.drawGuide.fillRound_02.width, UI_LAYOUT.drawGuide.fillRound_02.height, '#e6ebd8', UI_LAYOUT.drawGuide.fillRound_02.radius);
  text(UI_TEXT.drawGuide_08, UI_LAYOUT.drawGuide.text_05.x, UI_LAYOUT.drawGuide.text_05.y, UI_LAYOUT.drawGuide.text_05.fontSize, C.orange, 800, 'center');
  text(UI_TEXT.drawGuide_09, UI_LAYOUT.drawGuide.text_06.x, UI_LAYOUT.drawGuide.text_06.y, UI_LAYOUT.drawGuide.text_06.fontSize, C.ink, 500, 'center');
  text(UI_TEXT.drawGuide_10, UI_LAYOUT.drawGuide.text_07.x, UI_LAYOUT.drawGuide.text_07.y, UI_LAYOUT.drawGuide.text_07.fontSize, C.ink, 500, 'center');
  text(UI_TEXT.drawGuide_11, UI_LAYOUT.drawGuide.text_08.x, UI_LAYOUT.drawGuide.text_08.y, UI_LAYOUT.drawGuide.text_08.fontSize, C.ink, 500, 'center');
  text(UI_TEXT.drawGuide_12, UI_LAYOUT.drawGuide.text_09.x, UI_LAYOUT.drawGuide.text_09.y, UI_LAYOUT.drawGuide.text_09.fontSize, C.green, 700, 'center');
  // 조작 그림: 제목 오른쪽 빈 자리에 판을 기울이면 옹기가 굴러가는 모습(ui/Cutscene.js). 글을 잘 못 읽는 어린이용.
  if(typeof Cutscene !== 'undefined') { PageUI.lock(1); Cutscene.drawGuideDemo(1054, 104, 446, 196); PageUI.lock(-1); }
  btn('select', UI_LAYOUT.drawGuide.btn_01.x, UI_LAYOUT.drawGuide.btn_01.y, UI_LAYOUT.drawGuide.btn_01.width, UI_LAYOUT.drawGuide.btn_01.height, UI_TEXT.drawGuide_13);
  btn('start', UI_LAYOUT.drawGuide.btn_02.x, UI_LAYOUT.drawGuide.btn_02.y, UI_LAYOUT.drawGuide.btn_02.width, UI_LAYOUT.drawGuide.btn_02.height, UI_TEXT.drawGuide_14, true);
}
const STORY = [{
  tag : UI_TEXT.STORY_01,
  title : UI_TEXT.STORY_02,
  lines : [UI_TEXT.STORY_03,
  UI_TEXT.STORY_04],
  quote : UI_TEXT.STORY_05
}
,
{
  tag : UI_TEXT.STORY_06,
  title : UI_TEXT.STORY_07,
  lines : [UI_TEXT.STORY_08,
  UI_TEXT.STORY_09],
  quote : UI_TEXT.STORY_10
}
,
{
  tag : UI_TEXT.STORY_11,
  title : UI_TEXT.STORY_12,
  lines : [UI_TEXT.STORY_13,
  UI_TEXT.STORY_14],
  quote : UI_TEXT.STORY_15
}
];
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 75] drawStory
 * 역할: 도입 이야기를 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: header → label → text → fillRound → btn
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawStory() {
  header();
  const item = STORY [storyIndex];
  label(` STORY ${ storyIndex + 1
}
 / 3  ·  ${ item.tag
}
`, UI_LAYOUT.drawStory.label_01.x, UI_LAYOUT.drawStory.label_01.y);
text(item.title, UI_LAYOUT.drawStory.text_01.x, UI_LAYOUT.drawStory.text_01.y, UI_LAYOUT.drawStory.text_01.fontSize, C.ink, 800);
item.lines.forEach((t, i) => text(t, UI_LAYOUT.drawStory.text_02.x, 393 + i * 49, UI_LAYOUT.drawStory.text_02.fontSize, C.muted));
fillRound(UI_LAYOUT.drawStory.fillRound_01.x, UI_LAYOUT.drawStory.fillRound_01.y, UI_LAYOUT.drawStory.fillRound_01.width, UI_LAYOUT.drawStory.fillRound_01.height, '#e6ebd8', UI_LAYOUT.drawStory.fillRound_01.radius);
text(item.quote, UI_LAYOUT.drawStory.text_03.x, UI_LAYOUT.drawStory.text_03.y, UI_LAYOUT.drawStory.text_03.fontSize, C.green, 700, 'center');
fillRound(UI_LAYOUT.drawStory.fillRound_02.x, UI_LAYOUT.drawStory.fillRound_02.y, UI_LAYOUT.drawStory.fillRound_02.width, UI_LAYOUT.drawStory.fillRound_02.height, '#e5e8d5', UI_LAYOUT.drawStory.fillRound_02.radius);
text(UI_TEXT.drawStory_01, UI_LAYOUT.drawStory.text_04.x, UI_LAYOUT.drawStory.text_04.y, UI_LAYOUT.drawStory.text_04.fontSize, C.muted, 500, 'center');
for(let i = 0; i < 3; i ++) {
  ctx.fillStyle = isPixel() ? (i === storyIndex ? PIX.orangeLo : PIX.well) : (i === storyIndex ? C.green : '#ced6bf');
  ctx.beginPath();
  ctx.arc(1210 + i * 30, 790, 6, 0, TAU);
  ctx.fill();
}
text(UI_TEXT.drawStory_02, UI_LAYOUT.drawStory.text_05.x, UI_LAYOUT.drawStory.text_05.y, UI_LAYOUT.drawStory.text_05.fontSize, C.muted);
btn('story-next', UI_LAYOUT.drawStory.btn_01.x, UI_LAYOUT.drawStory.btn_01.y, UI_LAYOUT.drawStory.btn_01.width, UI_LAYOUT.drawStory.btn_01.height, storyIndex < 2 ? UI_TEXT.drawStory_03 : UI_TEXT.drawStory_04, true);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 76] drawMonologue
 * 역할: 스테이지 시작 대사를 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: fillRound → round → text → dialogueLength → btn
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawMonologue() {
  const px = isPixel();   // 픽셀: 나무 틀 대화창 + 바둑판 진열 칸 초상 + 나무 이름표
  fillRound(UI_LAYOUT.drawMonologue.fillRound_01.x, UI_LAYOUT.drawMonologue.fillRound_01.y, UI_LAYOUT.drawMonologue.fillRound_01.width, UI_LAYOUT.drawMonologue.fillRound_01.height, px ? 'frame' : 'rgba(32,42,35,.95)', UI_LAYOUT.drawMonologue.fillRound_01.radius);
  if(! px) {
    ctx.strokeStyle = '#a4b398';
    ctx.lineWidth = 2;
    round(UI_LAYOUT.drawMonologue.round_01.x, UI_LAYOUT.drawMonologue.round_01.y, UI_LAYOUT.drawMonologue.round_01.width, UI_LAYOUT.drawMonologue.round_01.height, UI_LAYOUT.drawMonologue.round_01.radius);
    ctx.stroke();
  }
  fillRound(UI_LAYOUT.drawMonologue.fillRound_02.x, UI_LAYOUT.drawMonologue.fillRound_02.y, UI_LAYOUT.drawMonologue.fillRound_02.width, UI_LAYOUT.drawMonologue.fillRound_02.height, px ? 'none' : '#394e3d', UI_LAYOUT.drawMonologue.fillRound_02.radius);
  if(px) { ctx.fillStyle = PIX.wellLow; ctx.fillRect(160, 904, 128, 8); ctx.fillRect(176, 912, 96, 4); }   // 초상 아래 그림자
  else {
    ctx.fillStyle = '#253a2c';
    ctx.beginPath();
    ctx.ellipse(224, 875, 84, 13, 0, 0, TAU);
    ctx.fill();
  }
  fillRound(UI_LAYOUT.drawMonologue.fillRound_03.x, UI_LAYOUT.drawMonologue.fillRound_03.y, UI_LAYOUT.drawMonologue.fillRound_03.width, UI_LAYOUT.drawMonologue.fillRound_03.height, px ? PIX.wood : '#f4efdb', UI_LAYOUT.drawMonologue.fillRound_03.radius);
  text(PageUI.speaker(stage,dialoguePage) + UI_TEXT.drawMonologue_01, UI_LAYOUT.drawMonologue.text_01.x, UI_LAYOUT.drawMonologue.text_01.y, UI_LAYOUT.drawMonologue.text_01.fontSize, px ? '#fbefd6' : C.ink, 700, 'center');
  text(STAGES [stage].name, UI_LAYOUT.drawMonologue.text_02.x, UI_LAYOUT.drawMonologue.text_02.y, UI_LAYOUT.drawMonologue.text_02.fontSize, '#bac9b0', 600);
  text((dialoguePage + 1) + ' / ' + STAGE_MONOLOGUES [stage].length, UI_LAYOUT.drawMonologue.text_03.x, UI_LAYOUT.drawMonologue.text_03.y, UI_LAYOUT.drawMonologue.text_03.fontSize, '#bac9b0', 500, 'right');
  let remaining = Math.floor(dialogueTime * GAME_CONFIG.ui.dialogueCharactersPerSecond + 1e-6);
  const lines = STAGE_MONOLOGUES [stage] [dialoguePage];
  for(let i = 0; i < lines.length; i ++) {
    // 고른 언어로 먼저 바꾼 뒤 한 글자씩 씁니다. (한국어를 쓰다가 다 쓴 뒤에야 번역되면 1초쯤 한국어가 보이는 문제)
    const chars = Array.from(I18N.t(lines [i]));
    text(chars.slice(0, Math.max(0, remaining)).join(''), UI_LAYOUT.drawMonologue.text_04.x, (UI_LAYOUT.drawMonologue.text_04.y ?? 791) + i * 43, UI_LAYOUT.drawMonologue.text_04.fontSize, '#fff9e9', 500);
    remaining -= chars.length;
  }
  const ready = dialogueTime * GAME_CONFIG.ui.dialogueCharactersPerSecond + 1e-6 >= dialogueLength();
  text(ready ? UI_TEXT.drawMonologue_02 : UI_TEXT.drawMonologue_03, UI_LAYOUT.drawMonologue.text_05.x, UI_LAYOUT.drawMonologue.text_05.y, UI_LAYOUT.drawMonologue.text_05.fontSize, '#bac9b0');
  buttons.push({
    id : 'dialogue-next', x : 72, y : 677, w : 1456, h : 271
  }
  );
  btn('dialogue-next', UI_LAYOUT.drawMonologue.btn_01.x, UI_LAYOUT.drawMonologue.btn_01.y, UI_LAYOUT.drawMonologue.btn_01.width, UI_LAYOUT.drawMonologue.btn_01.height, ready ?(dialoguePage === STAGE_MONOLOGUES [stage].length - 1 ? UI_TEXT.drawMonologue_04 : UI_TEXT.drawMonologue_05) : UI_TEXT.drawMonologue_06, true);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 77] drawMonologuePortrait
 * 역할: 대화 화면의 옹기 3D 초상을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: ortho → pot → mul → translate → rx → ry
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawMonologuePortrait() {
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  vp = ortho(0, 16, 0, 10, - 30, 30);
  Lighting.useStudio();
  pot(mul(translate(2.24, isPixel() ? 1.64 : 2.0, 0), mul(rx(.1), ry(- .18))), selected, 0, 1);   // 픽셀 대화창: 틀 윗변에 닿지 않게 살짝 아래로
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 78] drawJoystick
 * 역할: 터치 조이스틱을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: line → text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawJoystick() {
  if(isPixel()) {
    pixelDial(stick.cx, stick.cy, GAME_CONFIG.ui.joystickOuterRadius);
    pixelKnob(stick.cx + stick.x * stick.r * GAME_CONFIG.ui.joystickKnobTravel, stick.cy + stick.y * stick.r * GAME_CONFIG.ui.joystickKnobTravel, GAME_CONFIG.ui.joystickKnobRadius, stick.id !== null);
    text(UI_TEXT.drawJoystick_01, stick.cx, UI_LAYOUT.drawJoystick.text_01.y, UI_LAYOUT.drawJoystick.text_01.fontSize, PIX.onDark, 700, 'center');
    return;
  }
  ctx.fillStyle = '#e9ecdf';
  ctx.beginPath();
  ctx.arc(stick.cx, stick.cy, GAME_CONFIG.ui.joystickOuterRadius, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#a5b499';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(stick.cx, stick.cy, stick.r, 0, TAU);
  ctx.stroke();
  line(stick.cx - 65, stick.cy, stick.cx + 65, stick.cy, '#c6cfb9', UI_LAYOUT.drawJoystick.line_01.lineWidth);
  line(stick.cx, stick.cy - 65, stick.cx, stick.cy + 65, '#c6cfb9', UI_LAYOUT.drawJoystick.line_02.lineWidth);
  ctx.fillStyle = stick.id === null ? C.green : C.dark;
  ctx.beginPath();
  ctx.arc(stick.cx + stick.x * stick.r * GAME_CONFIG.ui.joystickKnobTravel, stick.cy + stick.y * stick.r * GAME_CONFIG.ui.joystickKnobTravel, GAME_CONFIG.ui.joystickKnobRadius, 0, TAU);
  ctx.fill();
  text(UI_TEXT.drawJoystick_01, stick.cx, UI_LAYOUT.drawJoystick.text_01.y, UI_LAYOUT.drawJoystick.text_01.fontSize, C.green, 700, 'center');
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 79] drawPlay
 * 역할: 스테이지·재도전·기울기 등 플레이 UI를 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: fillRound → text → drawJoystick → line → round
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawPlay() {
  // 왼쪽 아래 HUD: 기록 상자와 실패 횟수.
  hudGroup('bottomLeft', () => {
  drawPlayRecord();
  text(UI_TEXT.drawPlay_01 + failures + UI_TEXT.drawPlay_02 +(checkpoint.index >= 0 ? UI_TEXT.drawPlay_03 : UI_TEXT.drawPlay_04), UI_LAYOUT.drawPlay.text_02.x, UI_LAYOUT.drawPlay.text_02.y, UI_LAYOUT.drawPlay.text_02.fontSize, isPixel() ? PIX.onDark : C.muted, 500, 'left');   // 기록 상자 바로 아래
  });
  const quiz = STAGES[stage]?.quiz;
  if (quiz) {
    ctx.save();
    ctx.translate(0, QUIZ_DROP);   // 넓은 화면에서 커진 맵 표시 아래로 내림(Camera.js)
    fillRound(190, 112, 1220, 100, C.paper, 18);   // 알림 바(위쪽) 아래로 내림
    ctx.save();
    ctx.font = '700 30px sans-serif';
    const size = Math.min(30, 30 * 1160 / Math.max(1, ctx.measureText(I18N.t(quiz.question)).width));
    ctx.restore();
    text(quiz.question, 800, 148, size, C.ink, 700, 'center');
    text('O 또는 X 방 중앙의 표시를 밟으세요', 800, 185, 22, C.green, 600, 'center');
    ctx.restore();
  }
  // 맵 표시는 최대 4칸. 맵이 더 많으면 현재 맵이 보이도록 창을 옮깁니다.
  const shownStages = Math.min(STAGES.length, 4), firstStage = Math.max(0, Math.min(stage - 1, STAGES.length - shownStages));
  // 오른쪽 위 HUD: 맵 표시.
  hudGroup('topRight', () => {
  for(let i = firstStage; i < firstStage + shownStages; i ++) {
    const x = 1065 + (i - firstStage) * 120;
    fillRound(x, UI_LAYOUT.drawPlay.fillRound_01.y, UI_LAYOUT.drawPlay.fillRound_01.width, UI_LAYOUT.drawPlay.fillRound_01.height, i === stage ? C.green : isPixel() ? PIX.paper : '#e7e9dc', UI_LAYOUT.drawPlay.fillRound_01.radius);
    text((i < stage ? '✓ ' : '') + STAGES [i].name, x + 56, UI_LAYOUT.drawPlay.text_01.y, UI_LAYOUT.drawPlay.text_01.fontSize, i === stage ? '#fff' : C.muted, 700, 'center');
  }
  });
  // 왼쪽 위 HUD: 알림.
  if(toastTime > 0) hudGroup('topLeft', () => {
    if(isPixel()) {   // 픽셀 말풍선: 화면 왼쪽 빈 곳, 벽 너머 옹기가 말하는 것처럼 꼬리가 왼쪽 끝을 가리킴
      const size = UI_LAYOUT.drawPlay.text_03.fontSize, scale = StudioUI.settings.fontScale, lh = size * scale * 1.3;
      ctx.font = pixelFont(size * scale);
      const msg = wrapText(I18N.t(toast), TOAST_BUBBLE.maxWidth - 56), lines = msg.split('\n');
      const w = Math.min(TOAST_BUBBLE.maxWidth, Math.max(...lines.map(l => ctx.measureText(l).width)) + 56), h = lines.length * lh + 34;
      // 넓은 화면(폰 가로)에서 HUD가 커지면 왼쪽 아래 기록판과 겹치지 않게, 말풍선 아래 끝을 기록판 위로 올림
      const rec = UI_LAYOUT.drawPlay.record, recTop = H + (rec.y - H) * HUD_SCALE;
      const bx = TOAST_BUBBLE.x, by = Math.max(8, Math.min(TOAST_BUBBLE.centerY - h / 2, (recTop - 12) / HUD_SCALE - h));
      fillRound(bx, by, w, h, 'bubble-left', 0);
      text(msg, bx + w / 2, by + 17 + lh / 2, size, falling ? C.orange : C.green, 700, 'center');
    } else {
      fillRound(UI_LAYOUT.drawPlay.fillRound_02.x, UI_LAYOUT.drawPlay.fillRound_02.y, UI_LAYOUT.drawPlay.fillRound_02.width, UI_LAYOUT.drawPlay.fillRound_02.height, C.paper, UI_LAYOUT.drawPlay.fillRound_02.radius);
      text(toast, UI_LAYOUT.drawPlay.text_03.x, UI_LAYOUT.drawPlay.text_03.y, UI_LAYOUT.drawPlay.text_03.fontSize, falling ? C.orange : C.green, 700, 'center');
    }
  });
  // 오른쪽 아래 HUD: 조이스틱과 기울기 다이얼.
  hudGroup('bottomRight', () => {
  // 기울이기 모드에서는 조이스틱을 쓰지 않으므로 그리지 않습니다(기울기 다이얼은 그대로).
  if(!GyroInput.isActive()) drawJoystick();
  const tiltX = UI_LAYOUT.drawPlay.text_04.x, tiltY = UI_LAYOUT.drawPlay.text_04.y - 89;   // 기울기 다이얼 중심: "기울기" 글자 바로 위(글자를 옮기면 같이 움직임)
  if(isPixel()) {   // 기울기 표시: 작은 픽셀 다이얼 + 주황 점
    pixelDial(tiltX, tiltY, 61);
    pixelKnob(tiltX - angle / STICK_LIMIT * 46, tiltY + tiltZ / STICK_LIMIT * 46, 10);
  } else {
    ctx.strokeStyle = '#cbd5bd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tiltX, tiltY, 61, 0, TAU);
    ctx.stroke();
    line(UI_LAYOUT.drawPlay.line_01.x1, UI_LAYOUT.drawPlay.line_01.y1, UI_LAYOUT.drawPlay.line_01.x2, UI_LAYOUT.drawPlay.line_01.y2, '#d5dcc8', UI_LAYOUT.drawPlay.line_01.lineWidth);
    line(UI_LAYOUT.drawPlay.line_02.x1, UI_LAYOUT.drawPlay.line_02.y1, UI_LAYOUT.drawPlay.line_02.x2, UI_LAYOUT.drawPlay.line_02.y2, '#d5dcc8', UI_LAYOUT.drawPlay.line_02.lineWidth);
    ctx.fillStyle = C.green;
    ctx.beginPath();
    ctx.arc(tiltX - angle / STICK_LIMIT * 53, tiltY + tiltZ / STICK_LIMIT * 53, 9, 0, TAU);
    ctx.fill();
  }
  text(UI_TEXT.drawPlay_05 + Math.round(Math.hypot(angle, tiltZ) * 180 / Math.PI) + '°', UI_LAYOUT.drawPlay.text_04.x, UI_LAYOUT.drawPlay.text_04.y, UI_LAYOUT.drawPlay.text_04.fontSize, isPixel() ? PIX.onDark : C.green, 700, 'center');
  });
  if(done) {
    fillRound(UI_LAYOUT.drawPlay.fillRound_03.x, UI_LAYOUT.drawPlay.fillRound_03.y, UI_LAYOUT.drawPlay.fillRound_03.width, UI_LAYOUT.drawPlay.fillRound_03.height, C.paper, UI_LAYOUT.drawPlay.fillRound_03.radius);
    text(stage === STAGES.length - 1 ? UI_TEXT.drawPlay_06 : UI_TEXT.drawPlay_07, UI_LAYOUT.drawPlay.text_05.x, UI_LAYOUT.drawPlay.text_05.y, UI_LAYOUT.drawPlay.text_05.fontSize, C.green, 800, 'center');
    text(stage === STAGES.length - 1 ? UI_TEXT.drawPlay_08 : UI_TEXT.drawPlay_09, UI_LAYOUT.drawPlay.text_06.x, UI_LAYOUT.drawPlay.text_06.y, UI_LAYOUT.drawPlay.text_06.fontSize, C.muted, 500, 'center');
  }
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 80] drawArrival
 * 역할: 전시대 도착 안내를 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: fillRound → text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawArrival() {
  fillRound(UI_LAYOUT.drawArrival.fillRound_01.x, UI_LAYOUT.drawArrival.fillRound_01.y, UI_LAYOUT.drawArrival.fillRound_01.width, UI_LAYOUT.drawArrival.fillRound_01.height, C.paper, UI_LAYOUT.drawArrival.fillRound_01.radius);
  text(COLLECTION [selected].name + UI_TEXT.drawArrival_01, UI_LAYOUT.drawArrival.text_01.x, UI_LAYOUT.drawArrival.text_01.y, UI_LAYOUT.drawArrival.text_01.fontSize, C.green, 800, 'center');
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 81] drawFinish
 * 역할: 게임 결과와 옹기 형태 설명을 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: header → label → text → fillRound → photoPlaceholder → line → btn
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawFinish() {
  const item = COLLECTION [selected],
  museum = item.museum;
  header();
  label('MY LITTLE EXHIBITION', UI_LAYOUT.drawFinish.label_01.x, UI_LAYOUT.drawFinish.label_01.y);
  text(UI_TEXT.drawFinish_01, UI_LAYOUT.drawFinish.text_01.x, UI_LAYOUT.drawFinish.text_01.y, UI_LAYOUT.drawFinish.text_01.fontSize, C.ink, 800);
  text(withParticle(item.name, UI_TEXT.drawFinish_02), UI_LAYOUT.drawFinish.text_02.x, UI_LAYOUT.drawFinish.text_02.y, UI_LAYOUT.drawFinish.text_02.fontSize, C.muted);
  fillRound(UI_LAYOUT.drawFinish.fillRound_01.x, UI_LAYOUT.drawFinish.fillRound_01.y, UI_LAYOUT.drawFinish.fillRound_01.width, UI_LAYOUT.drawFinish.fillRound_01.height, '#e6ead8', UI_LAYOUT.drawFinish.fillRound_01.radius);
  ctx.fillStyle = isPixel() ? PIX.wellLow : '#c9cfb8';
  ctx.beginPath();
  ctx.ellipse(410, 678, 169, 23, 0, 0, TAU);
  ctx.fill();
  fillRound(UI_LAYOUT.drawFinish.fillRound_02.x, UI_LAYOUT.drawFinish.fillRound_02.y, UI_LAYOUT.drawFinish.fillRound_02.width, UI_LAYOUT.drawFinish.fillRound_02.height, C.paper, UI_LAYOUT.drawFinish.fillRound_02.radius);
  text(item.name + UI_TEXT.drawFinish_03, UI_LAYOUT.drawFinish.text_03.x, UI_LAYOUT.drawFinish.text_03.y, UI_LAYOUT.drawFinish.text_03.fontSize, C.green, 700, 'center', '', - 1);
  fillRound(UI_LAYOUT.drawFinish.fillRound_03.x, UI_LAYOUT.drawFinish.fillRound_03.y, UI_LAYOUT.drawFinish.fillRound_03.width, UI_LAYOUT.drawFinish.fillRound_03.height, C.paper, UI_LAYOUT.drawFinish.fillRound_03.radius);
  label(UI_TEXT.drawFinish_04, UI_LAYOUT.drawFinish.label_02.x, UI_LAYOUT.drawFinish.label_02.y);
  photoPlaceholder(UI_LAYOUT.drawFinish.photoPlaceholder_01.x, UI_LAYOUT.drawFinish.photoPlaceholder_01.y, UI_LAYOUT.drawFinish.photoPlaceholder_01.width, UI_LAYOUT.drawFinish.photoPlaceholder_01.height, selected);
  text(UI_TEXT.drawFinish_05, UI_LAYOUT.drawFinish.text_04.x, UI_LAYOUT.drawFinish.text_04.y, UI_LAYOUT.drawFinish.text_04.fontSize, C.muted, 600);
  text(museum.verified ? museum.officialName : UI_TEXT.drawFinish_06, UI_LAYOUT.drawFinish.text_05.x, UI_LAYOUT.drawFinish.text_05.y, UI_LAYOUT.drawFinish.text_05.fontSize, C.ink, 700);
  text(UI_TEXT.drawFinish_07, UI_LAYOUT.drawFinish.text_06.x, UI_LAYOUT.drawFinish.text_06.y, UI_LAYOUT.drawFinish.text_06.fontSize, C.muted, 600);
  text(museum.verified ? museum.use : UI_TEXT.drawFinish_08, UI_LAYOUT.drawFinish.text_07.x, UI_LAYOUT.drawFinish.text_07.y, UI_LAYOUT.drawFinish.text_07.fontSize, C.ink);
  text(UI_TEXT.drawFinish_09, UI_LAYOUT.drawFinish.text_08.x, UI_LAYOUT.drawFinish.text_08.y, UI_LAYOUT.drawFinish.text_08.fontSize, C.muted, 600);
  text(museum.verified ? museum.period + ' · ' + museum.size : UI_TEXT.drawFinish_10, UI_LAYOUT.drawFinish.text_09.x, UI_LAYOUT.drawFinish.text_09.y, UI_LAYOUT.drawFinish.text_09.fontSize, C.ink);
  line(UI_LAYOUT.drawFinish.line_01.x1, UI_LAYOUT.drawFinish.line_01.y1, UI_LAYOUT.drawFinish.line_01.x2, UI_LAYOUT.drawFinish.line_01.y2);
  text(UI_TEXT.drawFinish_11, UI_LAYOUT.drawFinish.text_10.x, UI_LAYOUT.drawFinish.text_10.y, UI_LAYOUT.drawFinish.text_10.fontSize, C.green, 700);
  (museum.verified ? museum.story : item.lines).forEach((str, i) => text(str, UI_LAYOUT.drawFinish.text_11.x, 669 + i * 33, UI_LAYOUT.drawFinish.text_11.fontSize, C.ink, 500, 'left', '', - 1));
  text(UI_TEXT.drawFinish_12, UI_LAYOUT.drawFinish.text_12.x, UI_LAYOUT.drawFinish.text_12.y, UI_LAYOUT.drawFinish.text_12.fontSize, C.muted);
  btn('select', UI_LAYOUT.drawFinish.btn_01.x, UI_LAYOUT.drawFinish.btn_01.y, UI_LAYOUT.drawFinish.btn_01.width, UI_LAYOUT.drawFinish.btn_01.height, UI_TEXT.drawFinish_13, true);
  btn('replay', UI_LAYOUT.drawFinish.btn_02.x, UI_LAYOUT.drawFinish.btn_02.y, UI_LAYOUT.drawFinish.btn_02.width, UI_LAYOUT.drawFinish.btn_02.height, UI_TEXT.drawFinish_14);
  // 처음 화면으로: 왼쪽 전시 상자 아래 빈 자리, 다른 버튼과 같은 줄·높이(UI 편집기에서 옮길 수 있음).
  const replay = buttons.find(b => b.id === 'replay') || { y : UI_LAYOUT.drawFinish.btn_02.y, h : UI_LAYOUT.drawFinish.btn_02.height };
  btn('title', 80, replay.y, 300, replay.h, '처음 화면으로');
  text(UI_TEXT.drawFinish_15, UI_LAYOUT.drawFinish.text_13.x, UI_LAYOUT.drawFinish.text_13.y, UI_LAYOUT.drawFinish.text_13.fontSize, C.muted, 400, 'right');
  drawFinishRecord();
}
/** 매개변수 없음. @returns {void} 선택한 옹기의 실제 물리값을 숫자와 막대로 표시.
 * 막대 길이는 옹기 6종 중 최댓값 기준입니다. 편집기/PhysicsConfig에서 바꾼 값이 그대로 반영됩니다. */
function drawOnggiStats() {
  const box = UI_LAYOUT.drawSelect.stats, profile = OnggiPhysics.get(selected);
  const rows = [
    ['radius', UI_TEXT.drawSelect_stat_radius, 2], ['accelerationScale', UI_TEXT.drawSelect_stat_acceleration, 2],
    ['damping', UI_TEXT.drawSelect_stat_damping, 2], ['maxSpeed', UI_TEXT.drawSelect_stat_speed, 1],
    ['wallRestitution', UI_TEXT.drawSelect_stat_bounce, 2]
  ];
  PageUI.lock(1);
  rows.forEach(([key, name, digits], i) => {
    const y = box.y + i * box.rowHeight, barX = box.x + 92, barWidth = box.width - 152;
    const highest = Math.max(... COLLECTION.map((_, id) => OnggiPhysics.get(id) [key]), 1e-6);
    const ratio = clamp(profile [key] / highest, 0, 1);
    text(name, box.x, y, box.fontSize, C.muted, 600);
    if(isPixel()) { pixelRect(barX, y - 6, barWidth, 12, PIX.track); if(ratio > 0) pixelRect(barX, y - 6, Math.max(12, barWidth * ratio), 12, PIX.orangeLo); }
    else {
    fillRound(barX, y - 6, barWidth, 12, '#e7e9dc', 6);
    if(ratio > 0) fillRound(barX, y - 6, Math.max(12, barWidth * ratio), 12, C.orange, 6);
    }
    text(profile [key].toFixed(digits), box.x + box.width, y, box.fontSize, C.ink, 700, 'right');
  });
  PageUI.lock(- 1);
}
/* 최적화: 플레이 중 UI(1600×1000 그림)는 화면에 보이는 값이 바뀔 때만 다시 그려 GPU로 올립니다.
 * playUIKey는 drawPlay·저장 이름표·도착 이름표가 쓰는 값을 화면 단위(시계 0.1초, 다이얼 픽셀 칸, 각도 1°)로 묶은 문자열입니다.
 * drawPlay에 새로 보이는 값을 넣으면 여기에도 넣어 주세요(안 넣으면 그 값이 바뀌어도 화면이 늦게 바뀝니다). */
function playUIKey() {
  const q = (v, step) => Math.round(v / step);
  const st = STAGES [stage] || {}, tilt = Math.hypot(angle, tiltZ);
  const knob = GAME_CONFIG.ui.joystickKnobTravel * stick.r;
  // 저장·도착 이름표는 판 기울기와 옹기 위치를 따라 움직이므로, 실제로 보일 때만 그 값을 넣습니다.
  // 저장 이름표: 체크포인트에서 1.65 안(drawSaveLabels와 같은 조건). 도착 이름표: 퀴즈가 아닌 마지막 맵.
  const nearSave = st.editorStage && ! falling && (st.checkpointBlocks || []).some(m => Math.hypot(px - m.x, pz - m.z) <= 1.7);
  const labels = nearSave || (stage === STAGES.length - 1 && ! st.quiz) ? [q(angle, .01), q(tiltZ, .01), q(px, .05), q(pz, .05)].join() : '';
  // 시계 두 개(이번 맵·전체)는 같은 0.1초 박자로 함께 바뀌게 simulationTime 기준으로 묶습니다.
  return [stage, Math.floor(simulationTime * 10), PlayRecord.best?.time, failures, checkpoint.index,
    done, falling, toastTime > 0 ? toast : '', GyroInput.isActive(), stick.id, q(stick.x * knob, 2), q(stick.y * knob, 2),
    // 다이얼 손잡이는 픽셀 화면에서 4px 칸으로만 움직이므로 그 칸 단위로 비교합니다.
    q(angle / STICK_LIMIT * (isPixel() ? 46 : 53), isPixel() ? 4 : 2), q(tiltZ / STICK_LIMIT * (isPixel() ? 46 : 53), isPixel() ? 4 : 2), Math.round(tilt * 180 / Math.PI), labels, I18N.lang].join('|');
}
/** 매개변수 없음. @returns {void} 플레이 중 왼쪽 아래에 이번 맵/전체 시간과 최고 기록을 표시. */
function drawPlayRecord() {
  const box = UI_LAYOUT.drawPlay.record, best = PlayRecord.best;
  PageUI.lock(1);
  fillRound(box.x, box.y, box.width, box.height, C.paper, box.radius);
  [[UI_TEXT.drawPlay_record_stage, PlayRecord.formatShort(elapsed)], [UI_TEXT.drawPlay_record_total, PlayRecord.formatShort(totalTime)],
    [UI_TEXT.drawPlay_record_best, best ? PlayRecord.format(best.time) : '-']].forEach(([name, value], i) => {
    const y = box.y + box.height * (i * 2 + 1) / 6;
    text(name, box.x + 24, y, box.fontSize, C.muted, 600);
    text(value, box.x + box.width - 24, y, box.fontSize, i === 1 ? C.green : C.ink, 700, 'right');
  });
  PageUI.lock(- 1);
}
/** 매개변수 없음. @returns {void} 결과 화면에 별점·시간·실패 횟수·최고 기록·맵별 시간을 표시. */
function drawFinishRecord() {
  const result = PlayRecord.result;
  if(! result) return;
  const box = UI_LAYOUT.drawFinish.record, right = box.x + box.width - 28;
  PageUI.lock(1);
  fillRound(box.x, box.y, box.width, box.height, C.paper, box.radius);
  text('★'.repeat(result.stars) + '☆'.repeat(3 - result.stars), box.x + 28, box.y + 42, 40, C.orange, 700);
  text(PlayRecord.format(result.time), box.x + 190, box.y + 43, 38, C.green, 800);
  text(UI_TEXT.drawFinish_record_failures + result.failures + UI_TEXT.drawFinish_record_count, box.x + 190, box.y + 84, box.fontSize, C.muted, 600);
  const best = result.isNew ? (result.previous ? UI_TEXT.drawFinish_record_new + '  (' + UI_TEXT.drawFinish_record_previous + PlayRecord.format(result.previous.time) + ')' : UI_TEXT.drawFinish_record_first)
    : UI_TEXT.drawPlay_record_best + ' ' + PlayRecord.format(result.previous.time);
  text(best, right, box.y + 43, box.fontSize + 2, result.isNew ? C.orange : C.muted, 700, 'right');
  const last = result.stageTimes.slice(- 4).map(s => s.name + ' ' + PlayRecord.format(s.time)).join('   ');
  ctx.save();
  ctx.font = '500 ' + box.fontSize + 'px sans-serif';
  const size = Math.min(box.fontSize, box.fontSize * (box.width - 56) / Math.max(1, ctx.measureText(I18N.t(last)).width));
  ctx.restore();
  text(last, box.x + 28, box.y + 120, size, C.muted, 500);
  PageUI.lock(- 1);
}
function drawSaveLabels() {
  const st = STAGES[stage];
  if (!st.editorStage) return;
  const m = mul(vp,mul(rz(angle),rx(tiltZ)));
  for (const [i,marker] of st.checkpointBlocks.entries()) {
    const saved = st.checks[i] <= checkpoint.index;
    const {x,z} = marker;
    if (falling || Math.hypot(px-x,pz-z)>1.65) continue;
    const y = .1;
    const [sx,sy] = projectToUI(m,x,y,z);
    const width = saved ? 76 : 60;
    fillRound(sx-width/2,sy-54,width,27,isPixel()?(saved?PIX.orange:PIX.wood):saved?'#22775e':'#215e65',5);
    text(saved?'저장됨':'저장',sx,sy-40,18,isPixel()?(saved?PIX.btnText:'#fbefd6'):'#fff8e9',700,'center');
  }
}

/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 82] drawHomeLabel
 * 역할: 마지막 목표 위치 위에 이름표를 그립니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: mul → rz → rx → fillRound → text → line
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
function drawHomeLabel() {
  if(stage !== STAGES.length - 1 || STAGES[stage].quiz) return;
  const goal = STAGES [stage].route.at(- 1),
  m = mul(vp, mul(rz(angle), rx(tiltZ))),
  x = goal [0] + .55,
  y = 1.9,
  z = goal [1] + .7,
  [sx, sy] = projectToUI(m, x, y, z);
  // 이름표 상자는 글자 길이에 맞추고, 화면 밖으로 나가지 않게 안쪽으로 밀어 넣습니다. 세로 줄은 그대로 도착 지점을 가리킵니다.
  const label = I18N.t(COLLECTION [selected].name + UI_TEXT.drawHomeLabel_01), size = UI_LAYOUT.drawHomeLabel.text_01.fontSize, box = UI_LAYOUT.drawHomeLabel.fillRound_01;
  ctx.save();
  ctx.font = isPixel() ? pixelFont(size * StudioUI.settings.fontScale) : `700 ${size * StudioUI.settings.fontScale}px ${GAME_CONFIG.ui.fontFamily}`;
  const width = Math.max(box.width, ctx.measureText(label).width + 36);
  ctx.restore();
  const margin = 20, left = Math.max(margin - UI_SHIFT, Math.min(W + UI_SHIFT - margin - width, sx - width / 2));
  fillRound(left, sy - 75, width, box.height, C.paper, box.radius);
  text(label, left + width / 2, sy - 51, size, C.green, 700, 'center');
  line(sx, sy - 24, sx, sy - 7, isPixel() ? PIX.outer : '#789068', UI_LAYOUT.drawHomeLabel.line_01.lineWidth);
}
/**
 * [읽기 10: 화면·UI 출력 / 함수 번호 83] drawUI
 * 역할: 현재 화면의 UI를 그리고 WebGL 텍스처를 갱신합니다.
 * 매개변수: 없음. 필요한 데이터는 본문에 표시된 상수·공유 상태에서 읽습니다.
 * @returns void: 반환값 없음
 * 사용: 반환값 대신 공유 상태·GPU·캔버스·입력 목록 중 본문에 표시된 대상을 갱신합니다.
 * 다음에 읽을 함수: drawTitle → drawSelect → drawGuide → drawStory → drawMonologue → drawPlay → drawHomeLabel → drawArrival → drawFinish → fillRound → text
 * 주의: 위 목록은 본문에서 참조하는 함수 순서이며 조건문에 따라 일부는 호출되지 않습니다.
 */
/** @param anchor {string} HUD_ANCHORS 이름(Camera.js). @param draw {function} 그리기. @returns {void}
 * 게임 중 넓은 화면에서 HUD 묶음을 화면 모서리로 옮기고 HUD_SCALE배로 키워 그립니다. 메뉴·미리보기에서는 그대로 그립니다. */
function hudGroup(anchor, draw) {
  const [ax, ay] = HUD_ANCHORS [anchor], [ox, oy] = hudToScreen(anchor, ax, ay);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(HUD_SCALE, HUD_SCALE);
  ctx.translate(- ax, - ay);
  draw();
  ctx.restore();
}
function drawUI(preview = false) {
  // 넓은 화면(게임 중 폰 가로)에서는 캔버스 폭이 VW라 전부 지우고, 1600 디자인 영역을 가운데로 옮겨 그립니다.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ui.width, H);
  ctx.setTransform(1, 0, 0, 1, UI_SHIFT, 0);
  buttons = [];
  PageUI.begin(preview);
  if(PIXEL_BG_SCREENS.has(screen)) { PageBackground.draw(); drawWindow(); }   // 어둡게 덮은 전시실 위에 메뉴 창
  if(screen === 'title') drawTitle();
  if(screen === 'select') drawSelect();
  if(screen === 'guide') drawGuide();
  if(screen === 'story') drawStory();
  if(screen === 'monologue') drawMonologue();
  if(screen === 'cutscene') Cutscene.draw();   // 오프닝 만화 컷(ui/Cutscene.js)
  if(screen === 'play') {
    PageUI.lock(1);
    drawSaveLabels();
    PageUI.lock(-1);
    drawPlay();
    drawHomeLabel();
  }
  if(screen === 'arrival') drawArrival();
  if(screen === 'finish') drawFinish();
  if(portrait) {
    fillRound(UI_LAYOUT.drawUI.fillRound_01.x, UI_LAYOUT.drawUI.fillRound_01.y, UI_LAYOUT.drawUI.fillRound_01.width, UI_LAYOUT.drawUI.fillRound_01.height, C.paper, UI_LAYOUT.drawUI.fillRound_01.radius);
    text(UI_TEXT.drawUI_01, UI_LAYOUT.drawUI.text_01.x, UI_LAYOUT.drawUI.text_01.y, UI_LAYOUT.drawUI.text_01.fontSize, C.green, 800, 'center');
    text(UI_TEXT.drawUI_02, UI_LAYOUT.drawUI.text_02.x, UI_LAYOUT.drawUI.text_02.y, UI_LAYOUT.drawUI.text_02.fontSize, C.muted, 500, 'center');
    buttons = [];
  }
  PageUI.finish();
  AssetBank.drawOverlay(ctx);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ui);
  dirty = false;
}

/** 매개변수 없음. @returns {void} 수정된 UI_TEXT를 도입 이야기/스테이지 대사 배열에도 즉시 반영합니다. */
function refreshNarrativeText(){STAGE_MONOLOGUES.splice(0,STAGE_MONOLOGUES.length,...[[[UI_TEXT.STAGE_MONOLOGUES_01,
UI_TEXT.STAGE_MONOLOGUES_02],
[UI_TEXT.STAGE_MONOLOGUES_03,
UI_TEXT.STAGE_MONOLOGUES_04]],
[[UI_TEXT.STAGE_MONOLOGUES_05,
UI_TEXT.STAGE_MONOLOGUES_06],
[UI_TEXT.STAGE_MONOLOGUES_07,
UI_TEXT.STAGE_MONOLOGUES_08]],
[[UI_TEXT.STAGE_MONOLOGUES_09,
UI_TEXT.STAGE_MONOLOGUES_10],
[UI_TEXT.STAGE_MONOLOGUES_11,
UI_TEXT.STAGE_MONOLOGUES_12]]]);STORY.splice(0,STORY.length,...[{
  tag : UI_TEXT.STORY_01,
  title : UI_TEXT.STORY_02,
  lines : [UI_TEXT.STORY_03,
  UI_TEXT.STORY_04],
  quote : UI_TEXT.STORY_05
}
,
{
  tag : UI_TEXT.STORY_06,
  title : UI_TEXT.STORY_07,
  lines : [UI_TEXT.STORY_08,
  UI_TEXT.STORY_09],
  quote : UI_TEXT.STORY_10
}
,
{
  tag : UI_TEXT.STORY_11,
  title : UI_TEXT.STORY_12,
  lines : [UI_TEXT.STORY_13,
  UI_TEXT.STORY_14],
  quote : UI_TEXT.STORY_15
}
]);}
