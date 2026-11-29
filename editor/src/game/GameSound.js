// 담당: 게임 로직 / 재현
// 오프라인 classic script. 소리 파일 없이 Web Audio로 만드는 게임 소리입니다.
// 효과음과 같은 오디오 장치(AssetBank.audioContext)를 쓰며, "소리 끄기"와 시작 클릭의 소리 허용을 그대로 따릅니다.

/* 읽기: roll(구를 때 "도각도각", 매 프레임) → fall(떨어짐·부딪힘 한 번).
 * 크기와 사용 여부는 GameConfig.js의 sound 항목에서 바꿉니다. */
const GameSound = (() => {
  let clickBuffer = null, phase = 0, lastRoll = 0, lastKnock = 0;

  /** 매개변수 없음. @returns {AudioContext|null} 소리를 낼 수 있으면 실행 중인 오디오 장치. */
  function context() {
    const ctx = typeof AssetBank !== 'undefined' && AssetBank.audioContext?.();
    if(! ctx || ctx.state !== 'running' || AssetBank.isMuted?.()) return null;
    return ctx;
  }

  /** @param ctx {AudioContext} @param seconds {number} 길이. @param brown {boolean} 낮은 소리 위주(갈색 잡음)인지. @returns {AudioBuffer} 잡음. */
  function noise(ctx, seconds, brown) {
    const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate), data = buffer.getChannelData(0);
    let last = 0;
    for(let i = 0; i < data.length; i ++) {
      const white = Math.random() * 2 - 1;
      last = brown ? (last + .02 * white) / 1.02 : white;
      data [i] = brown ? last * 3.5 : white;
    }
    // 가장 큰 값이 1이 되게 맞춰, 소리 크기 설정이 그대로 들리게 합니다.
    let peak = 0;
    for(const v of data) peak = Math.max(peak, Math.abs(v));
    for(let i = 0; i < data.length; i ++) data [i] /= peak || 1;
    return buffer;
  }

  /** @param ctx {AudioContext} @param when {number} 재생 시각. @param loud {number} 0~1 크기.
   * @returns {void} 나무를 두드린 듯한 짧은 "도각" 한 번: 높은 톡 + 낮은 각, 아주 짧은 잡음으로 닿는 느낌. */
  function knock(ctx, when, loud) {
    const out = ctx.createGain();
    out.gain.value = GAME_CONFIG.sound.rollVolume * loud;
    out.connect(ctx.destination);
    // 한 번마다 높이를 조금씩 바꿔 기계음처럼 들리지 않게 합니다.
    const pitch = .9 + Math.random() * .2;
    for(const [type, freq, length, peak] of [['triangle', 820, .045, .8], ['sine', 330, .08, .6]]) {
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * pitch, when);
      osc.frequency.exponentialRampToValueAtTime(freq * pitch * .7, when + length);
      amp.gain.setValueAtTime(peak, when);
      amp.gain.exponentialRampToValueAtTime(.0001, when + length);
      osc.connect(amp);
      amp.connect(out);
      osc.start(when);
      osc.stop(when + length + .02);
    }
    clickBuffer ||= noise(ctx, .02, false);
    const click = ctx.createBufferSource(), band = ctx.createBiquadFilter(), amp = ctx.createGain();
    click.buffer = clickBuffer;
    band.type = 'bandpass';
    band.frequency.value = 2200 * pitch;
    amp.gain.setValueAtTime(.5, when);
    amp.gain.exponentialRampToValueAtTime(.0001, when + .015);
    click.connect(band);
    band.connect(amp);
    amp.connect(out);
    click.start(when);
    setTimeout(() => out.disconnect(), 400);
  }

  /** @param speed {number} 옹기 속도. @param rolling {boolean} 바닥 위를 구르는 중인지. @param radius {number} 굴림 반지름.
   * @returns {void} 매 프레임 호출. 반 바퀴 구를 때마다 "도각" 한 번. 빠를수록 자주, 조금 크게 납니다. */
  function roll(speed, rolling, radius) {
    const ctx = context();
    const now = ctx ? ctx.currentTime : 0, dt = Math.min(.1, Math.max(0, now - lastRoll));
    lastRoll = now;
    if(! ctx || ! GAME_CONFIG.sound.rollVolume || ! rolling || speed < .25) return;
    // 굴러간 거리 ÷ 반 바퀴 둘레 = 지난 반 바퀴 수. 1을 넘을 때마다 소리를 냅니다(너무 잦으면 초당 12번까지).
    phase += speed * dt / (Math.PI * radius);
    if(phase < 1) return;
    phase = phase % 1;
    if(now - lastKnock < 1 / 12) return;
    lastKnock = now;
    knock(ctx, now, Math.min(1, .45 + speed / 6));
  }

  /** @param kind {string} 'fall'(구멍·낭떠러지) 또는 'hit'(물레에 튕김). @returns {boolean} 소리를 냈으면 true.
   * 떨어짐: 낮아지는 "휘~"와 멀리서 나는 "툭". 튕김: 나무에 부딪히는 짧은 "통". */
  function fall(kind = 'fall') {
    const ctx = context();
    if(! ctx) return false;
    const t = ctx.currentTime, out = ctx.createGain();
    out.gain.value = GAME_CONFIG.sound.fallVolume;
    out.connect(ctx.destination);
    const tone = (type, from, to, start, length, peak) => {
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t + start);
      osc.frequency.exponentialRampToValueAtTime(to, t + start + length);
      amp.gain.setValueAtTime(.0001, t + start);
      amp.gain.exponentialRampToValueAtTime(peak, t + start + .03);
      amp.gain.exponentialRampToValueAtTime(.0001, t + start + length);
      osc.connect(amp);
      amp.connect(out);
      osc.start(t + start);
      osc.stop(t + start + length + .05);
    };
    if(kind === 'hit') {
      tone('triangle', 300, 170, 0, .22, 1);
      tone('sine', 120, 80, 0, .18, .6);
    } else {
      tone('sine', 520, 170, 0, .5, .45);
      // 노트북 스피커에서도 들리도록 '툭'은 너무 낮지 않은 소리 두 겹으로 냅니다.
      tone('triangle', 210, 110, .48, .25, 1);
      tone('sine', 140, 80, .48, .3, .8);
    }
    setTimeout(() => out.disconnect(), 1200);
    return true;
  }

  return { roll, fall };
})();
