/* 읽기: choose → enable → orientation → sample. 센서는 기기 내부에서만 사용하며 전송하지 않습니다. */
const GyroInput = (() => {
  let mode='manual', latest=null, neutral=null, filter={x:0,z:0}, stamp=0;
  let dialog, message, timer, requestId=0;

  /** @param event {DeviceOrientationEvent} beta/gamma(도). @returns {void} 유효한 센서 값만 저장. 화면 회전은 sample에서 변환. */
  function orientation(event) {
    if(!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
    latest={beta:event.beta,gamma:event.gamma};stamp=performance.now();
    if(!neutral) {calibrate();if(message)message.textContent='센서 준비 완료. 편한 자세가 중립으로 저장되었습니다.';}
  }

  /** 매개변수 없음. @returns {boolean} 최신 센서 자세를 중립으로 지정. stale/no-data면 false. */
  function calibrate() {
    if(mode!=='gyro'||!latest||performance.now()-stamp>1500)return false;
    neutral={...latest};filter={x:0,z:0};clearInput();return true;
  }

  /** @param beta {number} @param gamma {number} 센서 각도(도). @param angle {number} 화면 회전(도).
   * @returns {number[3]} 화면 기준 "아래(중력)" 방향 [화면 오른쪽, 화면 위, 화면 밖(나를 향함)].
   * beta·gamma를 그대로 빼면 폰을 비스듬히(가로로 45° 등) 들었을 때 좌우와 앞뒤가 섞여 방향이 엉킵니다.
   * 그래서 기기 기준 중력 벡터(W3C 회전 순서 Z-X'-Y'')를 구한 뒤 화면 회전에 맞춰 돌립니다. */
  function gravity(beta,gamma,angle) {
    const b=beta*Math.PI/180,g=gamma*Math.PI/180,a=angle*Math.PI/180;
    const d=[Math.sin(g)*Math.cos(b),-Math.sin(b),-Math.cos(g)*Math.cos(b)];
    return [d[0]*Math.cos(a)-d[1]*Math.sin(a),d[0]*Math.sin(a)+d[1]*Math.cos(a),d[2]];
  }

  /** @param beta {number} @param gamma {number} 지금 각도(도). @param angle {number} 화면 회전(도).
   * @param base {{beta:number,gamma:number}} 중립 자세(생략하면 평평하게 놓은 자세).
   * @returns {{x:number,z:number}} 중립에서 얼마나 기울였는지. gyroFullTiltDegrees만큼 기울이면 1.
   * 중립 자세의 중력이 화면 정면(0,0,-1)이 되도록 돌린 뒤 비교하므로, 어떤 각도로 들고 있어도 화면 기준 좌우·앞뒤로 읽힙니다. */
  function project(beta,gamma,angle,base={beta:0,gamma:0}) {
    const v=gravity(beta,gamma,angle),n=gravity(base.beta,base.gamma,angle);
    // n을 (0,0,-1)로 보내는 최소 회전(로드리게스): 축 k = n × (0,0,-1).
    const k=[-n[1],n[0],0],sin=Math.hypot(k[0],k[1]),cos=-n[2];
    let r=v;
    if(sin>1e-6) {
      const u=[k[0]/sin,k[1]/sin,0],dot=u[0]*v[0]+u[1]*v[1];
      const c=[u[1]*v[2],-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      r=[0,1,2].map(i=>v[i]*cos+c[i]*sin+u[i]*dot*(1-cos));
    } else if(cos<0) r=[-v[0],v[1],-v[2]];
    const full=GAME_CONFIG.input.gyroFullTiltDegrees,deg=value=>Math.asin(Math.max(-1,Math.min(1,value)))*180/Math.PI;
    // 중력이 화면 오른쪽으로 기울면 옹기도 오른쪽(x 음수), 화면 아래쪽으로 기울면 아래(z 양수)로 굴러갑니다.
    // 앞뒤 고정: 화면 위쪽을 숙이면 위로, 아래쪽을 내리면 아래로 갑니다(내려간 쪽으로 굴러감).
    return {x:0-deg(r[0])/full,z:0-deg(r[1])/full};   // 0- / 0+ : -0 대신 0
  }

  /** 매개변수 없음. @returns {{x:number,z:number,direct:true}|null} 센서 모드가 아니면 null. 중립/백그라운드/오래된 값은 0. 단위 원으로 제한.
   * direct: 조이스틱처럼 '기울이는 속도'가 아니라 '판의 기울기' 자체입니다. 기기를 바로 세우면 판도 바로 섭니다(Physics.js). */
  function sample() {
    if(mode!=='gyro')return null;
    if(!latest||!neutral||document.hidden||performance.now()-stamp>1500)return {x:0,z:0,direct:true};
    const angle=window.screen?.orientation?.angle ?? window.orientation ?? 0;
    const raw=project(latest.beta,latest.gamma,angle,neutral);
    // 손떨림 범위는 0으로, 그 바깥은 0부터 다시 부드럽게 커지게 합니다(최대 1).
    const dead=GAME_CONFIG.input.gyroDeadZoneDegrees/GAME_CONFIG.input.gyroFullTiltDegrees, size=Math.hypot(raw.x,raw.z);
    const scale=size<=dead?0:Math.min(1,(size-dead)/(1-dead))/size;
    // 필터는 센서 이벤트 빈도와 무관하게 고정 물리 시간 간격으로 적용.
    const alpha=1-Math.exp(-12*GAME_CONFIG.physics.fixedStep);
    filter.x+=(raw.x*scale-filter.x)*alpha;filter.z+=(raw.z*scale-filter.z)*alpha;
    return {x:filter.x,z:filter.z,direct:true};
  }

  /** 매개변수 없음. @returns {Promise<void>} 버튼 클릭 안에서 권한 요청. 거부/미지원 시 대화상자를 유지하며 대체 조작 안내. */
  async function enable() {
    const ticket=++requestId;
    try {
      if(typeof DeviceOrientationEvent==='undefined')throw Error('이 기기/브라우저에는 방향 센서 API가 없습니다.');
      if(!window.isSecureContext)throw Error('센서는 HTTPS 또는 localhost에서 열어야 합니다. 파일 실행이 차단되면 일반 조작을 선택하세요.');
      if(typeof DeviceOrientationEvent.requestPermission==='function') {
        const result=await DeviceOrientationEvent.requestPermission();
        if(result!=='granted')throw Error('동작/방향 센서 권한이 거부되었습니다. 일반 조작을 선택하거나 브라우저 권한을 확인하세요.');
      }
      if(ticket!==requestId)return;
      window.removeEventListener('deviceorientation',orientation);
      latest=neutral=null;filter={x:0,z:0};mode='gyro';
      window.addEventListener('deviceorientation',orientation);
      message.textContent='기기를 편한 자세로 잡고 기다려 주세요. 센서가 들어오면 중립을 맞춥니다.';
      clearTimeout(timer);
      timer=setTimeout(()=>{if(mode==='gyro'&&!latest){message.textContent='센서 값이 오지 않습니다. 기기 지원을 확인하거나 일반 조작을 선택하세요.';}},2500);
      document.getElementById('gyro-continue').hidden=false;
    } catch(error) {mode='manual';window.removeEventListener('deviceorientation',orientation);clearTimeout(timer);latest=neutral=null;message.textContent=error.message;}
  }

  /** 매개변수 없음. @returns {void} 입력을 비우고 시작 시/설정 창의 조작 방식 버튼에서 선택 창 표시. */
  function choose() {dialog.hidden=false;clearInput();}

  /** 매개변수 없음. @returns {void} 시작 선택·재보정 버튼 구성. 권한 요청은 자동 실행하지 않음. */
  function initialize() {
    dialog=document.createElement('section');dialog.className='studio-dialog';dialog.id='control-dialog';
    dialog.innerHTML='<div class="studio-card"><h2 id="control-title">어떻게 조작할까요?</h2><p id="difficulty-row"><b>난이도</b> <button id="difficulty-easy" data-level="easy">쉬움</button> <button id="difficulty-normal" data-level="normal">보통</button> <button id="difficulty-hard" data-level="hard">어려움</button></p><p id="control-hint">키보드/화면 조이스틱 또는 기기를 기울이는 모드를 선택하세요.</p><button id="choose-manual">키보드 · 조이스틱</button> <button id="choose-gyro">휴대폰 · 태블릿 기울이기</button><p id="gyro-message" role="status"></p><button id="gyro-continue" hidden>센서 모드로 계속</button></div>';
    document.body.append(dialog);message=document.getElementById('gyro-message');message.textContent='';   // 처음에는 비워 둠. 기울이기 실패 때만 이유 표시
    document.getElementById('choose-manual').onclick=()=>{requestId++;mode='manual';window.removeEventListener('deviceorientation',orientation);clearTimeout(timer);dialog.hidden=true;clearInput();};
    document.getElementById('choose-gyro').onclick=enable;
    // 난이도: 고른 버튼을 진하게 표시합니다. 바꾸면 Difficulty가 맵을 다시 만듭니다(PlayerBootstrap.js·MapEditor.js).
    const levelButtons=[['easy',document.getElementById('difficulty-easy')],['normal',document.getElementById('difficulty-normal')],['hard',document.getElementById('difficulty-hard')]].filter(([,b])=>b);
    const showLevel=()=>{for(const [level,b] of levelButtons){const on=level===Difficulty.level;b.setAttribute('aria-pressed',String(on));b.style.cssText='min-width:96px;font-size:18px;padding:10px 20px;'+(on?'background:#c96f2d;color:#fff;border-color:#8d4718;font-weight:bold':'');}};
    for(const [level,b] of levelButtons)b.onclick=()=>{Difficulty.set(level);showLevel();};
    Difficulty.onChange(showLevel);showLevel();
    document.getElementById('gyro-continue').onclick=()=>{if(!latest){message.textContent='센서가 아직 준비되지 않았습니다. 일반 조작을 선택할 수 있습니다.';return;}calibrate();dialog.hidden=true;};
    SettingsMenu.initialize();
    const select=document.createElement('button');select.id='control-choose';select.textContent=UI_TEXT.controls_choose;select.onclick=()=>{SettingsMenu.close();choose();};
    const reset=document.createElement('button');reset.id='control-calibrate';reset.textContent=UI_TEXT.controls_calibrate;reset.onclick=()=>{SettingsMenu.close();if(!calibrate()){choose();message.textContent='먼저 기울이기 모드를 선택하고 센서 값을 기다려 주세요.';}};
    SettingsMenu.add(select);SettingsMenu.add(reset);refreshLabels();
    window.addEventListener('orientationchange',()=>{neutral=null;filter={x:0,z:0};});
    window.addEventListener('blur',()=>{filter={x:0,z:0};stamp=0;});
  }

  /** 매개변수 없음. @returns {void} UI 편집에서 변경한 조작 메뉴 문구를 반영. 권한 오류 메시지는 덮어쓰지 않습니다. */
  function refreshLabels(){if(!dialog)return;SettingsMenu.refreshLabels();for(const [id,key]of [['control-title','controls_title'],['control-hint','controls_hint'],['choose-manual','controls_manual'],['choose-gyro','controls_gyro'],['gyro-continue','controls_continue'],['control-choose','controls_choose'],['control-calibrate','controls_calibrate']]){const node=document.getElementById(id);if(node)node.textContent=UI_TEXT[key];}}

  return {refreshLabels,initialize,choose,enable,orientation,calibrate,project,sample,isActive:()=>mode==='gyro',isChoosing:()=>Boolean(dialog&&!dialog.hidden)||SettingsMenu.isOpen()};
})();
