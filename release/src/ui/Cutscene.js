// 담당: UI / 유리 · 흐름 연결: 재현
// 오프라인 classic script. 의존 순서는 index.html 및 README.md 참고.

/* 오프닝 컷씬: 게임을 시작하면(출발·다시 하기) 첫 맵 독백 전에 픽셀 만화 컷 5장을 자동으로 넘기며 보여 줍니다.
 * 읽기: play → tick(고정 시간마다) → draw(drawUI에서) → next/skip → finish(콜백으로 원래 흐름 계속).
 * 그림은 외부 이미지 없이 UI 캔버스(2D)에 4px 격자로 직접 그리고, WebGL은 이 캔버스를 텍스처로 올리기만 합니다.
 * 주인공은 표지와 같은 픽셀 옹기(TitleRoll.drawCharacter)입니다.
 * 조작: 화면을 누르거나 Enter/Space → 글자를 다 보여 주고, 한 번 더 누르면 다음 컷. '건너뛰기' → 바로 게임으로.
 * 문구를 바꾸면 config/I18nText.js 번역표에도 같은 한국어 문장을 고쳐 주세요. */
const Cutscene = (() => {
  const CUT_TIME = 7.5,      // 한 컷을 보여 주는 기본 시간(초). 글이 길면 다 쓴 뒤 REST초 더 보여 줍니다.
  REST = 3.5,
  TYPE_SPEED = 14,           // 자막이 써지는 속도(글자/초)
  FADE = .35,                // 컷이 열릴 때 어둠에서 밝아지는 시간(초)
  FPS = 12;                  // 표지처럼 초당 12번만 바꿔 그려 픽셀 애니메이션 느낌을 냅니다
  const PANEL = { x0 : 80, y0 : 48, x1 : 1520, y1 : 736 };                  // 만화 칸(나무 틀)
  const IN = { x : 100, y : 68, w : 1400, h : 648 };                         // 칸 안 그림 영역
  const CAPTION = { x0 : 80, y0 : 772, x1 : 1264, y1 : 940 };               // 자막 상자
  const SKIP = { x : 1300, y : 788, w : 220, h : 72 };
  const OUT = '#2e1a0e', FLOOR = 480;
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cut = 0, t = 0, frame = - 1, onDone = null, enabled = true, campaign = false;   // campaign: 오프닝부터 시작한 판(엔딩도 보여 줌)   // enabled=false면 컷씬 없이 바로 진행(편집기 자동 테스트 등)

  // ── 그리기 도구 (칸 안 좌표, 4px 격자) ───────────────────────────────
  const q = v => Math.round(v / 4) * 4;
  function R(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(q(x), q(y), q(w), q(h)); }
  /** 작은 옹기 실루엣. cx: 가운데, by: 바닥, h: 높이. */
  function jar(cx, by, h, col = '#6b3d22', hi = '#9a5f34') {
    const rows = Math.max(3, Math.round(h / 4)), width = k => {
      const u = k / (rows - 1);
      return u < .1 ? .46 : u < .2 ? .34 : .34 + .36 * Math.sin(Math.PI * Math.min(1, (u - .2) / .8));
    };
    for(let k = 0; k < rows; k ++) { const w = q(h * width(k)); R(cx - w / 2 - 4, by - h + k * 4 - 4, w + 8, 12, OUT); }
    for(let k = 0; k < rows; k ++) { const w = q(h * width(k)); R(cx - w / 2, by - h + k * 4, w, 4, k < 2 ? hi : col); }
    R(cx - h * .2, by - h * .62, 4, h * .24, hi);
  }
  /** 벽·징두리·마루 바닥. */
  function room(wall, trim, plank, seam) {
    R(0, 0, IN.w, FLOOR, wall);
    R(0, FLOOR - 112, IN.w, 112, trim);
    R(0, FLOOR - 116, IN.w, 4, OUT);
    R(0, FLOOR, IN.w, IN.h - FLOOR, plank);
    for(let y = FLOOR + 28, i = 0; y < IN.h; y += 32, i ++) {
      R(0, y, IN.w, 4, seam);
      for(let x = (i % 2) * 96 + 40; x < IN.w; x += 192) R(x, y - 28, 4, 28, seam);
    }
    R(0, FLOOR, IN.w, 4, OUT);
  }
  /** 받침대 위 소장품 옹기들 + 이름표. */
  function display(x, w, jars) {
    R(x - 4, FLOOR - 100, w + 8, 104, OUT);
    R(x, FLOOR - 96, w, 96, '#6b4426');
    R(x, FLOOR - 96, w, 8, '#a8703c');
    jars.forEach(([dx, h, col]) => {
      jar(x + dx, FLOOR - 96, h, col);
      R(x + dx - 20, FLOOR - 64, 40, 20, '#f7e9c9');   // 이름표
      R(x + dx - 12, FLOOR - 56, 24, 4, '#b09070');
    });
  }
  /** 시계 바늘. */
  function hand(cx, cy, turn, len, col) { for(let i = 0; i < len; i += 4) R(cx + Math.sin(turn * Math.PI * 2) * i - 2, cy - Math.cos(turn * Math.PI * 2) * i - 2, 4, 4, col); }
  /** 반짝임(+ 모양). */
  function sparkle(x, y, s, col = '#fff3c4') { R(x - 2, y - s, 4, s * 2, col); R(x - s, y - 2, s * 2, 4, col); }
  /** 흙먼지 한 덩이. */
  function puff(x, y, r, col = '#c99a62') { pixelDisc(x, y, r, col); }
  /** 전시 준비 수레. x: 판자 왼쪽, lift: 앞바퀴가 들린 정도. */
  function cart(x, lift = 0) {
    R(x - 4, 408 - lift / 2, 268, 32, OUT);
    R(x, 412 - lift / 2, 260, 24, '#8a5729');
    R(x, 412 - lift / 2, 260, 4, '#a8703c');
    R(x + 20, 436, 8, 20, OUT);
    R(x + 232, 436 - lift, 8, 20, OUT);
    R(x + 256, 352, 8, 64, OUT);
    R(x + 256, 348, 48, 8, OUT);
    for(const [wx, up] of [[x + 24, 0], [x + 236, lift]]) { pixelDisc(wx, 460 - up, 20, OUT); pixelDisc(wx, 460 - up, 12, '#8f6338'); R(wx - 2, 458 - up, 4, 4, OUT); }
  }
  /** 칸 안 좌표의 픽셀 옹기(표지 캐릭터). (x, bottom): 몸통 아래 끝. */
  function onggi(x, bottom, face, angle = 0) {
    if(typeof TitleRoll === 'undefined' || ! TitleRoll.drawCharacter) { jar(x, bottom, 96); return; }
    // 굴러갈 때는 22.5°씩 끊어 돌려 표지와 같은 '착착' 픽셀 회전.
    const snapped = Math.round(angle / (Math.PI / 8)) * (Math.PI / 8);
    TitleRoll.drawCharacter(ctx, x, bottom - (face === 'roll' ? 46 : 40), face, snapped);
  }
  /** 픽셀 말풍선. (hx, hy): 꼬리 끝(옹기 머리 위). 칸 밖으로 나가지 않게 안쪽으로 밉니다. */
  function bubble(str, hx, hy) {
    const msg = I18N.t(str), size = 30;
    ctx.font = pixelFont(size);
    const lines = wrapText(msg, 520).split('\n'), w = q(Math.max(...lines.map(l => ctx.measureText(l).width)) + 48), h = q(lines.length * size * 1.3 + 28);
    const x = Math.max(16, Math.min(IN.w - w - 16, hx - 54)), y = Math.max(16, hy - h - 24);
    pixelBubble(x, y, w, h);
    ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, x + w / 2, y + 14 + size * .65 + i * size * 1.3));
  }
  /** 효과음 글자(덜컹! 등): 테두리 두른 큰 픽셀 글자. */
  function sfx(str, x, y, size, col = PIX.orange) {
    ctx.font = pixelFont(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const msg = I18N.t(str);
    ctx.fillStyle = OUT;
    for(const [dx, dy] of [[- 6, 0], [6, 0], [0, - 6], [0, 6], [- 4, - 4], [4, 4], [- 4, 4], [4, - 4], [0, 10]]) ctx.fillText(msg, x + dx, y + dy);
    ctx.fillStyle = col; ctx.fillText(msg, x, y);
  }
  /** 장면 속 이름표(나무 테두리 종이). (x, y): 가운데. */
  function nameTag(str, x, y) {
    ctx.font = pixelFont(26);
    const msg = I18N.t(str), w = q(ctx.measureText(msg).width + 40);
    R(x - w / 2 - 4, y - 24, w + 8, 48, OUT); R(x - w / 2, y - 20, w, 40, '#f7e9c9'); R(x - w / 2, y + 16, w, 4, '#d9bf90');
    ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(msg, x, y);
  }
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);

  // ── 컷 5장 ───────────────────────────────────────────────────────
  // 각 컷: tag(칸 제목), caption(아래 자막), draw(s, f) — s: 컷 안 시간(초), f: 12fps 프레임 번호.
  const OPENING = [
    { tag : '개관 5분 전', caption : '박물관 문이 열리기 5분 전, 작은 옹기는 수레를 타고 전시대로 가는 중이었어요.',
      draw(s, f) {
        room('#2f4a3c', '#5a3a22', '#9a6434', '#7a4b25');
        // 벽: 전시실 현판과 시계(8시 55분)
        R(520, 40, 360, 64, OUT); R(524, 44, 352, 56, '#e8cfa0'); R(524, 92, 352, 8, '#c9a274');
        ctx.font = pixelFont(28); ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(I18N.t('옹기 전시실'), 700, 72);
        pixelDisc(1232, 168, 48, OUT); pixelDisc(1232, 168, 40, '#f7e9c9');
        hand(1232, 168, 55 / 60 + (f % 24 < 12 ? 0 : .004), 32, OUT); hand(1232, 168, (8 + 55 / 60) / 12, 20, PIX.rust);
        display(48, 300, [[64, 92, '#6b3d22'], [160, 72, '#7a4a2a'], [244, 104, '#5a3320']]);
        display(1100, 260, [[64, 84, '#5a3320'], [184, 100, '#6b3d22']]);
        if(f % 18 < 9) sparkle(1150, 300, 8);
        cart(540);
        const bob = f % 12 < 6 ? 0 : 4;
        onggi(670, 412 - bob, f % 30 < 2 ? 'blink' : 'idle');
        if(s > .6) bubble('곧 친구들이 올 시간이야!', 670, 412 - 120);
      } },
    { tag : '덜컹!', time : 6.5, caption : '그런데 수레바퀴가 문턱에 덜컹 걸리고 말았어요!',
      draw(s, f) {
        const hit = .6, shake = ! still && s > hit && s < hit + .35 ? (f % 2 ? 8 : - 8) : 0;
        ctx.translate(shake, 0);
        room('#2f4a3c', '#5a3a22', '#9a6434', '#7a4b25');
        display(- 40, 260, [[80, 96, '#5a3320'], [190, 76, '#6b3d22']]);
        R(948, FLOOR - 20, 64, 20, OUT); R(952, FLOOR - 16, 56, 16, '#a8703c');   // 문턱
        R(1012, FLOOR - 340, 300, 340, OUT); R(1020, FLOOR - 332, 284, 332, '#1e140e');   // 복도로 나가는 문
        const x = 520 + 200 * ease(s / hit), lift = s > hit && s < hit + .6 ? 16 : 0;
        cart(x, lift);
        if(s < hit) onggi(x + 130, 412, 'idle');
        else {
          const u = s - hit, k = Math.min(1, u / 1.3), ox = x + 130 + 380 * k + Math.max(0, u - 1.3) * 260;
          const base = 412 + (FLOOR - 412) * k, oy = base - 320 * 4 * k * (1 - k) * .55;
          onggi(ox, oy, 'roll', u * 9);
          if(u > 1.3 && u < 1.7) for(const d of [- 40, 40]) puff(ox + d, FLOOR - 8, 12);
          if(u < 1.1) bubble('으앗!', ox, oy - 110);
          if(u < 2.2) {
            const pop = u < .15 ? .6 + u / .15 * .5 : 1.1 - Math.min(.1, (u - .15));
            for(let i = 0; i < 8; i ++) { const a = i / 8 * Math.PI * 2; R(700 + Math.cos(a) * 130 * pop, 220 + Math.sin(a) * 80 * pop, 16, 8, '#f9c977'); }
            sfx('덜컹!', 700, 220, 88 * pop);   // 수레 위쪽 빈 곳(옹기가 날아가는 길과 겹치지 않게)
          }
        }
        ctx.translate(- shake, 0);
      } },
    { tag : '데굴데굴', caption : '수레에서 튕겨 나온 옹기는 복도를 따라 데굴데굴 굴러갔어요…',
      draw(s, f) {
        room('#4a3526', '#6b4a2e', '#a06a38', '#7a4b25');
        for(const dx of [140, 620, 1100]) {   // 복도 문과 액자
          R(dx - 4, FLOOR - 296, 168, 296, OUT); R(dx, FLOOR - 292, 160, 292, '#2a1a10'); R(dx + 8, FLOOR - 284, 144, 8, '#3a2618');
          R(dx + 236, 120, 112, 88, OUT); R(dx + 244, 128, 96, 72, '#c9a274'); jar(dx + 292, 192, 52, '#8a5a34', '#b07a48');
        }
        const ox = - 100 + 1600 * Math.min(1, s / 5.5);
        for(let k = 1; k <= 4; k ++) {   // 뒤로 남는 흙먼지
          const px = ox - k * 70 - (ox % 70), age = k / 4;
          if(px > - 40) puff(px, FLOOR - 12 - age * 16, Math.max(4, 20 - k * 4));
        }
        for(let k = 0; k < 4; k ++) R(ox - 260 - ((f * 24 + k * 90) % 240), FLOOR - 120 + k * 28, 80 + k * 16, 4, 'rgba(255,243,220,.55)');   // 속도선
        onggi(ox, FLOOR, 'roll', ox / 46);
        if(s > .4 && ox < 1440) bubble('으아아~ 멈출 수가 없어!', ox, FLOOR - 150);
      } },
    { tag : '옹기가 태어나는 곳', caption : '옹기는 이런 공방에서 흙을 물레로 빚고, 뜨거운 가마에서 구워 만들어요.',
      draw(s, f) {
        room('#3a2418', '#4e3020', '#7a5232', '#5e3d24');
        R(40, 168, 460, 12, OUT); R(44, 164, 452, 8, '#8a5729');   // 선반 위 마르는 옹기
        [[100, 76], [196, 60], [296, 84], [404, 64]].forEach(([x, h]) => jar(x, 164, h, '#c9a274', '#e4cc9e'));
        // 가마: 벽돌 아치 + 일렁이는 불
        R(976, 172, 368, FLOOR - 172, OUT); R(984, 180, 352, FLOOR - 180, '#6b3a26');
        for(let y = 196, i = 0; y < FLOOR; y += 28, i ++) { R(984, y, 352, 4, '#4a2618'); for(let x = 984 + (i % 2) * 32; x < 1336; x += 64) R(x, y - 24, 4, 24, '#4a2618'); }
        R(1072, 300, 176, FLOOR - 300, OUT); R(1080, 308, 160, FLOOR - 308, '#1a0d07');
        const fire = ['#c9503f', '#f0a43c', '#f9c977'];
        for(let i = 0; i < 10; i ++) {
          const hgt = 24 + ((i * 37 + f * 13) % 7) * 12;
          R(1088 + i * 15, FLOOR - hgt, 12, hgt, fire[(i + f) % 3]);
        }
        R(960, FLOOR, 400, 36, f % 4 < 2 ? 'rgba(240,164,60,.28)' : 'rgba(240,164,60,.18)');
        // 물레와 흙덩이
        R(196, FLOOR - 60, 168, 16, OUT); R(200, FLOOR - 56, 160, 8, '#8a5729');
        R(268, FLOOR - 44, 24, 44, OUT);
        pixelDisc(280, FLOOR - 72, 20, '#b07a48');
        // 무엇인지 알 수 있게 물레·가마에 이름표(자막의 설명과 이어짐)
        if(s > 1.2) { nameTag('물레', 280, FLOOR - 150); nameTag('가마', 1160, 140); }
        // 옹기가 굴러 들어와 멈춤
        const k = ease(s / .8), ox = 380 + 300 * k;
        if(s < .8) onggi(ox, FLOOR, 'roll', ox / 46);
        else onggi(ox, FLOOR, f % 30 < 2 ? 'blink' : 'idle');
        if(s > 1 && s < 1.6) sfx('?', ox + 70, FLOOR - 200, 72);
        if(s >= 1.6) bubble('여긴… 내가 태어난 공방이잖아?', ox, FLOOR - 140);
      } },
    { tag : '다시 내 자리로', caption : '길을 살살 기울여서 작은 옹기를 전시대까지 데려다주세요!',
      draw(s, f) {
        room('#3a2418', '#4e3020', '#7a5232', '#5e3d24');
        // 공방 문 너머로 보이는 밝은 전시실과 비어 있는 내 자리
        R(836, 76, 456, FLOOR - 72, OUT); R(844, 84, 440, FLOOR - 84, '#e8cfa0');
        R(844, FLOOR - 96, 440, 96, '#c99a62');
        R(844, FLOOR - 96, 440, 4, '#a8703c');
        R(940, FLOOR - 180, 248, 92, OUT); R(944, FLOOR - 176, 240, 88, '#8a5729'); R(944, FLOOR - 176, 240, 8, '#b07a48');
        jar(990, FLOOR - 176, 64, '#6b3d22'); jar(1142, FLOOR - 176, 70, '#5a3320');
        R(1036, FLOOR - 180, 56, 4, '#5e3d24');                // 비어 있는 자리
        R(1036, FLOOR - 140, 56, 28, '#f7e9c9'); R(1044, FLOOR - 130, 40, 4, PIX.rust);   // 내 이름표
        if(f % 12 < 8) { sparkle(1064, FLOOR - 208, 12); sparkle(1112, FLOOR - 236, 6); }
        R(828, 68, 472, 8, '#8a5729'); R(828, 68, 8, FLOOR - 64, '#8a5729'); R(1292, 68, 8, FLOOR - 64, '#8a5729');   // 문틀
        // 옹기 → 문까지 이어지는 점선 길(앞으로 흐르듯 깜빡임)
        for(let i = 0; i < 10; i ++) if((i + f) % 4 !== 0) R(460 + i * 36, FLOOR + 36, 16, 8, '#f0a43c');
        const hop = still ? 0 : [0, 12, 20, 12, 0, 0][f % 12] || 0;
        onggi(360, FLOOR - hop, f % 24 < 2 ? 'blink' : 'idle');
        if(s > .5) bubble('친구들이 오기 전에 꼭 돌아갈 거야!', 360, FLOOR - 150);
      } }
  ];

  // ── 엔딩 3컷: 전시대 도착 연출 뒤, 결과 화면 전에 보여 줍니다(진짜 소장품을 보러 가도록 이어 줌) ──
  /** 전시실 배경(오프닝 1컷과 같은 방). hour: 시계 바늘(9시 = 0). */
  function gallery(f) {
    room('#2f4a3c', '#5a3a22', '#9a6434', '#7a4b25');
    R(520, 40, 360, 64, OUT); R(524, 44, 352, 56, '#e8cfa0'); R(524, 92, 352, 8, '#c9a274');
    ctx.font = pixelFont(28); ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(I18N.t('옹기 전시실'), 700, 72);
    pixelDisc(1232, 168, 48, OUT); pixelDisc(1232, 168, 40, '#f7e9c9');
    hand(1232, 168, 0, 32, OUT); hand(1232, 168, 9 / 12, 20, PIX.rust);   // 9시 정각
    display(48, 300, [[64, 92, '#6b3d22'], [160, 72, '#7a4a2a'], [244, 104, '#5a3320']]);
    display(1100, 260, [[64, 84, '#5a3320'], [184, 100, '#6b3d22']]);
    // 가운데 내 전시대
    R(556, FLOOR - 124, 288, 128, OUT); R(560, FLOOR - 120, 280, 120, '#6b4426'); R(560, FLOOR - 120, 280, 8, '#a8703c');
    R(668, FLOOR - 84, 64, 24, '#f7e9c9'); R(676, FLOOR - 76, 48, 4, PIX.rust);   // 내 이름표
    if(f % 12 < 8) { sparkle(600, FLOOR - 260, 10); sparkle(800, FLOOR - 230, 8); }
  }
  /** 관람객(픽셀 사람). by: 발끝, h: 키, step: 걸음 프레임. */
  function person(x, by, h, shirt, hair, step) {
    const head = h * .2, body = h * .42, leg = h - head - body;
    const swing = step % 2 ? 8 : 0;
    R(x - 14, by - leg, 10, leg - swing / 2, '#3a2a22'); R(x + 4, by - leg, 10, leg - (8 - swing) / 2, '#3a2a22');   // 다리
    R(x - 20, by - leg - body, 40, body, shirt);                                                                  // 몸
    pixelDisc(x, by - leg - body - head / 2, head / 2 + 4, OUT); pixelDisc(x, by - leg - body - head / 2, head / 2, '#f1c9a0');   // 얼굴
    R(x - head / 2, by - leg - body - head - 4, head, 12, hair);                                                    // 머리카락
    R(x + 2, by - leg - body - head / 2 - 4, 4, 4, OUT);                                                           // 눈
  }
  const ENDING = [
    { tag : '도착!', caption : '아슬아슬하게 시간에 맞춰 내 전시대로 돌아왔어요!',
      draw(s, f) {
        gallery(f);
        const hop = still ? 0 : [0, 16, 24, 16, 0, 0][f % 12] || 0;
        onggi(700, FLOOR - 120 - hop, f % 30 < 2 ? 'blink' : 'idle');
        if(s > .6) bubble('휴~ 늦지 않았다!', 700, FLOOR - 260);
      } },
    { tag : '개관', caption : '9시 정각, 박물관 문이 열리고 관람객들이 하나둘 들어와요.',
      draw(s, f) {
        gallery(f);
        onggi(700, FLOOR - 120, f % 30 < 2 ? 'blink' : 'idle');
        // 관람객이 왼쪽에서 걸어 들어와 전시대 앞에 멈춤
        const walk = (start, to) => Math.min(to, - 80 + (to + 80) * Math.min(1, Math.max(0, s - start) / 2.4));
        const adult = walk(0, 420), child = walk(.5, 520);
        person(adult, IN.h - 40, 200, '#3f6a8a', '#2a1a10', adult < 420 ? f : 0);
        person(child, IN.h - 28, 140, '#c9503f', '#4a2e1c', child < 520 ? f : 0);
        if(s > 2.6) { sfx('!', 540, IN.h - 220, 56); bubble('어서 와! 반가워!', 700, FLOOR - 260); }
      } },
    { tag : '진짜 옹기를 만나요', caption : '이제 박물관 전시실에서 진짜 옹기 친구들을 만나 보세요!',
      draw(s, f) {
        R(0, 0, IN.w, IN.h, '#1e140e');
        for(let i = 0; i < 6; i ++) R(380 + i * 24, 0, 640 - i * 48, IN.h, `rgba(255, 233, 180, ${ .025 + i * .012 })`);   // 조명
        // 왼쪽: 게임 속 옹기 / 오른쪽: 진짜 소장품 사진 액자
        onggi(360, 520, f % 30 < 2 ? 'blink' : 'idle');
        R(260, 520, 200, 12, '#3a2618');
        const fx = 720, fy = 70, fw = 420, fh = 400;
        R(fx - 24, fy - 24, fw + 48, fh + 48, OUT); R(fx - 20, fy - 20, fw + 40, fh + 40, PIX.frameHi); R(fx - 8, fy - 8, fw + 16, fh + 16, PIX.frameLo);
        const id = typeof selected === 'number' ? selected : 0;
        if(! museumPhoto(fx, fy, fw, fh, id, 0)) { R(fx, fy, fw, fh, '#e8cfa0'); jar(fx + fw / 2, fy + fh - 60, 240); }
        const name = COLLECTION [id].name + ' · 부천시립박물관 소장품';
        ctx.font = pixelFont(26);
        const nw = q(Math.min(560, ctx.measureText(I18N.t(name)).width + 48));
        R(fx + fw / 2 - nw / 2 - 4, fy + fh + 40, nw + 8, 56, OUT); R(fx + fw / 2 - nw / 2, fy + fh + 44, nw, 48, '#f7e9c9');
        ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(I18N.t(name), fx + fw / 2, fy + fh + 68, nw - 24);
        if(f % 12 < 8) { sparkle(fx - 40, fy + 20, 12); sparkle(fx + fw + 36, fy + fh - 40, 10); }
        if(s > .6) bubble('나를 닮은 진짜 옹기를 찾아봐!', 360, 360);
      } }
  ];
  let CUTS = OPENING;

  // ── 진행 ────────────────────────────────────────────────────────
  const captionChars = () => Array.from(I18N.t(CUTS [cut].caption)).length;
  const typeEnd = () => FADE + captionChars() / TYPE_SPEED;
  const cutTime = () => Math.max(CUTS [cut].time || CUT_TIME, typeEnd() + REST);
  /** @param done {function} 컷씬이 끝나거나 건너뛰면 부를 함수. @param which {'opening'|'ending'} 보여 줄 묶음.
   * @returns {boolean} 시작했으면 true. 꺼져 있으면 false(호출부가 바로 진행). */
  function play(done, which = 'opening') {
    if(! enabled) return false;
    CUTS = which === 'ending' ? ENDING : OPENING;
    cut = 0; t = 0; frame = - 1; onDone = done;
    clearInput();
    screen = 'cutscene';
    dirty = true;
    return true;
  }
  /** @param dt {number} 고정 시간 간격(초). Physics.js tick에서 screen === 'cutscene'일 때 부릅니다. */
  function tick(dt) {
    if(screen !== 'cutscene') return;
    const before = t;
    t += dt;
    if(CUTS === OPENING && cut === 1 && before < .6 && t >= .6) GameSound.fall('hit');   // 덜컹!
    const fr = Math.floor(t * FPS);
    if(fr !== frame) { frame = fr; dirty = true; }
    if(t >= cutTime()) advance();
  }
  function advance() {
    cut ++; t = 0; frame = - 1; dirty = true;
    if(cut >= CUTS.length) finish();
  }
  /** 화면을 누름: 자막이 쓰이는 중이면 다 보여 주고, 다 보였으면 다음 컷. */
  function next() {
    if(screen !== 'cutscene') return;
    if(t < typeEnd()) { t = typeEnd(); dirty = true; return; }
    advance();
  }
  /** 건너뛰기: 남은 컷 없이 바로 게임으로. */
  function skip() { if(screen === 'cutscene') { cut = CUTS.length; finish(); } }
  function finish() {
    const done = onDone;
    onDone = null;
    cut = 0; t = 0;
    clearInput();
    dirty = true;
    if(done) done();
    else screen = 'title';   // 콜백 없이 연 경우(확인용 show)에는 표지로
  }

  /** drawUI에서 screen === 'cutscene'일 때 부릅니다(1600×1000 논리 좌표). */
  function draw() {
    const item = CUTS [Math.min(cut, CUTS.length - 1)], f = Math.max(0, frame);
    ctx.fillStyle = '#140c07';
    ctx.fillRect(0, 0, W, H);
    if(PageBackground.draw()) { ctx.fillStyle = 'rgba(12, 7, 4, .55)'; ctx.fillRect(0, 0, W, H); }
    buttons.push({ id : 'cutscene-next', x : 0, y : 0, w : W, h : H });   // 화면 아무 곳이나 누르면 다음
    // 만화 칸
    frameWindow(PANEL.x0, PANEL.y0, PANEL.x1, PANEL.y1);
    ctx.save();
    ctx.beginPath(); ctx.rect(IN.x, IN.y, IN.w, IN.h); ctx.clip();
    ctx.translate(IN.x, IN.y);
    item.draw(t, f);
    ctx.restore();
    if(t < FADE) { ctx.fillStyle = `rgba(12, 7, 4, ${ 1 - t / FADE })`; ctx.fillRect(IN.x, IN.y, IN.w, IN.h); }
    // 칸 번호표
    const tag = (cut + 1) + ' / ' + CUTS.length + '  ·  ' + I18N.t(item.tag);
    ctx.font = pixelFont(24);
    const tw = q(ctx.measureText(tag).width + 40);
    pixelRect(PANEL.x0 + 28, PANEL.y0 + 28, tw + 8, 48, OUT);
    pixelRect(PANEL.x0 + 32, PANEL.y0 + 32, tw, 40, PIX.wood);
    ctx.fillStyle = '#fbefd6'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(tag, PANEL.x0 + 52, PANEL.y0 + 53);
    // 자막: 한 글자씩
    frameWindow(CAPTION.x0, CAPTION.y0, CAPTION.x1, CAPTION.y1);
    const chars = Array.from(I18N.t(item.caption)), shown = Math.max(0, Math.floor((t - FADE) * TYPE_SPEED + 1e-6));
    ctx.font = pixelFont(32);
    const full = wrapText(chars.join(''), CAPTION.x1 - CAPTION.x0 - 96).split('\n');
    let left = shown;   // 줄바꿈 자리의 띄어쓰기는 wrapText가 지우므로 줄 글자 수만 셉니다
    full.forEach((lineText, i) => {
      const part = Array.from(lineText).slice(0, Math.max(0, left)).join('');
      left -= Array.from(lineText).length;
      ctx.fillStyle = PIX.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(part, CAPTION.x0 + 48, (CAPTION.y0 + CAPTION.y1) / 2 - (full.length - 1) * 22 + i * 44);
    });
    if(shown >= chars.length && f % 12 < 6) { ctx.fillStyle = PIX.rust; ctx.fillRect(CAPTION.x1 - 64, CAPTION.y1 - 52, 16, 8); ctx.fillRect(CAPTION.x1 - 60, CAPTION.y1 - 44, 8, 4); }   // ▼ 다음 표시
    // 건너뛰기 버튼 + 진행 점
    // btn()은 UI 편집기 페이지 설정을 거치며 설정 없는 화면에서는 명령이 'title'로 바뀌므로 직접 그립니다.
    pixelBox(SKIP.x, SKIP.y, SKIP.w, SKIP.h, PIX.orange);
    const skipLabel = I18N.t('건너뛰기  >>');
    ctx.font = pixelFont(26);
    ctx.font = pixelFont(Math.min(26, 26 * (SKIP.w - 32) / Math.max(1, ctx.measureText(skipLabel).width)));
    ctx.fillStyle = PIX.btnText; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(skipLabel, SKIP.x + SKIP.w / 2, SKIP.y + SKIP.h / 2 - 2);
    buttons.push({ id : 'cutscene-skip', x : SKIP.x, y : SKIP.y, w : SKIP.w, h : SKIP.h });
    for(let i = 0; i < CUTS.length; i ++) pixelRect(SKIP.x + 30 + i * 36, 896, 24, 24, i === cut ? PIX.orange : i < cut ? PIX.frameHi : '#5a3d28');
    ctx.font = pixelFont(20); ctx.fillStyle = PIX.dim; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(I18N.t(cut < CUTS.length - 1 ? '화면을 누르면 다음 장면으로' : CUTS === ENDING ? '화면을 누르면 결과를 볼 수 있어요' : '화면을 누르면 출발해요'), W / 2, 972);
  }
  /** 확인용: n번째 컷(0부터)의 s초 장면으로 이동합니다. 콘솔에서 Cutscene.show(2, 1.5) 또는 Cutscene.show(0, 1, 'ending') 처럼 씁니다. */
  function show(n, s = 0, which) { if(screen !== 'cutscene' || which) play(onDone, which || (CUTS === ENDING ? 'ending' : 'opening')); cut = Math.max(0, Math.min(CUTS.length - 1, n)); t = s; frame = - 1; dirty = true; }
  // ── 설명 화면 그림: 판을 기울이면 옹기가 낮은 쪽으로 굴러가는 모습(조이스틱과 함께) ──
  let guideFrame = - 1;
  /** Physics.js tick에서 설명 화면일 때 부릅니다. 초당 12번만 다시 그리게 표시합니다. */
  function pulse() {
    const fr = Math.floor(performance.now() / 1000 * FPS);
    if(fr !== guideFrame) { guideFrame = fr; dirty = true; }
  }
  /** @param x {number} 왼쪽 @param y {number} 위 @param w {number} 폭 @param h {number} 높이 (UI 논리 좌표). 4초마다 오른쪽·왼쪽으로 번갈아 기울입니다. */
  function drawGuideDemo(x, y, w, h) {
    const time = still ? 1 : performance.now() / 1000, cycle = time % 4, dir = cycle < 2 ? 1 : - 1;
    const u = (cycle % 2) / 2, tilt = dir * Math.min(1, u * 4) * Math.min(1, (1 - u) * 6);   // 기울였다가 끝에서 수평으로
    pixelBox(x, y, w, h, PIX.well);
    // 조이스틱(왼쪽): 손잡이가 기울이는 쪽으로
    const jx = x + 72, jy = y + h / 2 + 18;
    pixelDisc(jx, jy, 44, PIX.outer); pixelDisc(jx, jy, 40, PIX.paper);
    pixelDisc(jx + tilt * 22, jy + 4, 18, PIX.outer); pixelDisc(jx + tilt * 22, jy, 16, PIX.orange);
    // 판(오른쪽): 4px 계단으로 기울어진 나무판 + 그 위를 구르는 옹기
    const bx = x + 148, bw = w - 176, by = y + h - 44, slope = tilt * .12;
    const top = px => q(by + (px - bw / 2) * slope);
    for(let i = 0; i < bw; i += 8) { ctx.fillStyle = OUT; ctx.fillRect(q(bx + i), top(i) - 4, 8, 24); ctx.fillStyle = (i / 8) % 6 === 0 ? PIX.frameLo : PIX.frame; ctx.fillRect(q(bx + i), top(i), 8, 16); }
    // 옹기 위치: 기울인 시간만큼 낮은 쪽으로(왼쪽 → 오른쪽 → 왼쪽 …)
    const travel = Math.min(1, ease(u * 1.3)), pos = dir > 0 ? .15 + .7 * travel : .85 - .7 * travel, ox = bx + bw * pos;
    if(typeof TitleRoll !== 'undefined' && TitleRoll.drawCharacter) TitleRoll.drawCharacter(ctx, ox, top(bw * pos) - 36, 'roll', Math.round(ox / 36 / (Math.PI / 8)) * (Math.PI / 8), 3);
    // 화살표와 글
    ctx.font = pixelFont(22); ctx.fillStyle = PIX.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(I18N.t('기울이면 낮은 쪽으로 데굴데굴!'), x + w / 2, y + 32, w - 40);
  }
  return { play, tick, next, skip, draw, show, pulse, drawGuideDemo,
    get campaign() { return campaign; }, set campaign(on) { campaign = Boolean(on); }, get active() { return screen === 'cutscene'; }, get enabled() { return enabled; }, set enabled(on) { enabled = Boolean(on); }, get cut() { return cut; }, cuts : CUTS.length };
})();
