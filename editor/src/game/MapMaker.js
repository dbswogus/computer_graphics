// 담당: 게임 로직 / 재현
// 오프라인 classic script. 배포본(PlayerBootstrap.js)에서만 initialize합니다.

/* 읽기: initialize → open → paint → check → play → stop.
 * '내 맵 만들기': 아이들이 칸을 칠해 맵을 만들고 바로 굴려 보는 모드입니다. 맵은 최대 4개, 이 브라우저에만 저장됩니다.
 * 도구: 바닥·벽·구멍·물레·출발·도착·세이브·지우개. 굴리기 전에 출발/도착/길 이어짐을 쉬운 말로 검사합니다(안전장치).
 * 맵 데이터는 편집기와 같은 블록 맵(BlockMap)이라, 검사와 3D 지형 만들기를 그대로 씁니다. */
const MapMaker = (() => {
  const storageKey = 'onggi-my-maps-v1', maxMaps = 4;
  // 칸 좌표: BlockMap 편집 영역(x -9~8, z -6~6)의 칸 가운데. 가로 17칸, 세로 12칸.
  const columns = 17, rows = 12, minX = - 8.5, minZ = - 5.5;
  const tools = [
    ['floor', '바닥', '#d4a86a'], ['wall', '벽', '#6e4a2c'], ['hole', '구멍', '#1f1712'], ['sweeper', '물레', '#c0482f'],
    ['start', '출발', '#2f7fd1'], ['goal', '도착', '#2e9b5a'], ['checkpoint', '세이브', '#e0b21c'], ['erase', '지우개', '#f3ece0']
  ];
  // 칸 표시: 글자 대신 기호를 씁니다(글을 아직 못 읽는 아이나 다른 언어로 할 때도 알아보게).
  const marks = { wall : '', hole : '', sweeper : '↻', start : '▶', goal : '★', checkpoint : '✓' };
  // 고른 언어로 바꾸기(ui/I18n.js). 번역표에 없으면 한국어 그대로.
  const tr = text => typeof I18N !== 'undefined' ? I18N.t(text) : text;
  let lastSay = ['', false];
  let maps = [], active = 0, tool = 'floor', panel = null, board = null, message = null, playing = null, painting = false;

  /** @param index {number} 몇 번째 맵인지. @returns {object} 칸 모델 {name, cells}. 처음 맵은 출발→도착 길 하나가 칠해져 있습니다. */
  function starter(index) {
    const cells = {};
    for(let x = 3; x <= 13; x ++) for(const z of [5, 6]) cells [x + ',' + z] = { floor : true, item : null };
    cells ['3,5'].item = 'start';
    cells ['13,6'].item = 'goal';
    return { name : '내 맵 ' + (index + 1), cells };
  }

  /** @param model {object} 칸 모델. @returns {object} BlockMap 맵(version 1). 벽·구멍 등 아래에는 바닥을 함께 깝니다. */
  function toBlockMap(model) {
    const blocks = [];
    const add = (type, col, row) => blocks.push({ id : 'my-' + blocks.length, type, x : minX + col, z : minZ + row, w : 1, d : 1, period : 5, amp : 1, rotation : 0, axis : 'x' });
    for(const [key, cell] of Object.entries(model.cells)) {
      const [col, row] = key.split(',').map(Number);
      if(cell.floor) add('floor', col, row);
      if(cell.item) add(cell.item, col, row);
    }
    return { version : 1, name : model.name, theme : 'workshop', blocks };
  }

  /** @param map {object} 저장된 BlockMap. @returns {object|null} 칸 모델. 형식이 틀리면 null. */
  function fromBlockMap(map) {
    if(! map || ! Array.isArray(map.blocks)) return null;
    const cells = {};
    for(const b of map.blocks) {
      const col = Math.round(b.x - minX), row = Math.round(b.z - minZ);
      if(col < 0 || col >= columns || row < 0 || row >= rows) continue;
      const cell = cells [col + ',' + row] ||= { floor : false, item : null };
      if(b.type === 'floor') cell.floor = true;
      else if(marks [b.type] !== undefined) cell.item = b.type;
    }
    return { name : String(map.name || '내 맵').slice(0, 20), cells };
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      maps = (Array.isArray(saved) ? saved : []).slice(0, maxMaps).map(fromBlockMap).filter(Boolean);
    } catch { maps = []; }
    if(! maps.length) maps = [starter(0)];
    active = Math.min(active, maps.length - 1);
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(maps.map(toBlockMap))); } catch {}
  }

  /** @param model {object} 칸 모델. @returns {string} 굴릴 수 없으면 아이가 알아듣기 쉬운 이유, 굴릴 수 있으면 ''. */
  function problem(model) {
    const entries = Object.entries(model.cells), find = item => entries.filter(([, c]) => c.item === item).map(([k]) => k.split(',').map(Number));
    if(! entries.some(([, c]) => c.floor)) return '먼저 바닥을 칠해 주세요.';
    const [start] = find('start'), [goal] = find('goal');
    if(! start) return '파란 출발 칸을 하나 놓아 주세요.';
    if(! goal) return '초록 도착 칸을 하나 놓아 주세요.';
    if(Math.hypot(start [0] - goal [0], start [1] - goal [1]) < 2) return '출발과 도착을 조금 더 떨어뜨려 주세요.';
    // 길 이어짐: 출발에서 바닥(벽·구멍 제외)을 따라 위아래양옆으로 도착까지 갈 수 있어야 합니다.
    const open = (col, row) => { const c = model.cells [col + ',' + row]; return c?.floor && c.item !== 'wall' && c.item !== 'hole'; };
    const seen = new Set([start.join(',')]), queue = [start];
    while(queue.length) {
      const [col, row] = queue.shift();
      if(col === goal [0] && row === goal [1]) {
        // 마지막으로 게임의 검사(BlockMap.compile)도 통과해야 합니다.
        try { BlockMap.compile(toBlockMap(model), OnggiPhysics.maxRadius(StudioUI.settings.onggiPhysics)); }
        catch(error) {
          return /겹칩/.test(error.message) ? '출발·도착·세이브 칸 바로 옆의 벽이나 구멍을 치워 주세요.'
            : /바닥/.test(error.message) ? '출발·도착·세이브 칸 둘레에 바닥을 더 칠해 주세요.' : '이 맵은 아직 굴릴 수 없어요: ' + error.message;
        }
        return '';
      }
      for(const [dc, dr] of [[1, 0], [- 1, 0], [0, 1], [0, - 1]]) {
        const next = [col + dc, row + dr], key = next.join(',');
        if(! seen.has(key) && open(...next)) { seen.add(key); queue.push(next); }
      }
    }
    return '출발에서 도착까지 바닥 길이 이어지게 칠해 주세요. (벽과 구멍은 지나갈 수 없어요)';
  }

  /** @param col {number} @param row {number} 칸. @returns {void} 지금 도구로 한 칸을 칠합니다. 출발·도착은 맵에 하나만 남깁니다. */
  function paint(col, row) {
    const model = maps [active], key = col + ',' + row, cell = model.cells [key] || { floor : false, item : null };
    if(tool === 'erase') {
      if(cell.item) cell.item = null; else cell.floor = false;
    } else if(tool === 'floor') cell.floor = true;
    else {
      if(tool === 'start' || tool === 'goal') for(const other of Object.values(model.cells)) if(other.item === tool) other.item = null;
      cell.floor = true; cell.item = tool;
    }
    if(cell.floor || cell.item) model.cells [key] = cell; else delete model.cells [key];
  }

  /** 매개변수 없음. @returns {void} 격자를 다시 그립니다. 칸 크기는 화면에 맞춥니다. */
  function draw() {
    const area = board.parentElement.getBoundingClientRect();
    const size = Math.max(14, Math.floor(Math.min(area.width / columns, (area.height || 400) / rows)));
    const ratio = window.devicePixelRatio || 1;
    board.width = columns * size * ratio; board.height = rows * size * ratio;
    board.style.width = columns * size + 'px'; board.style.height = rows * size + 'px';
    const g = board.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, columns * size, rows * size);
    const color = Object.fromEntries(tools.map(([id, , c]) => [id, c]));
    for(let col = 0; col < columns; col ++) for(let row = 0; row < rows; row ++) {
      const cell = maps [active].cells [col + ',' + row], x = col * size, y = row * size;
      g.fillStyle = cell?.floor ? color.floor : '#4a372a'; g.fillRect(x + 1, y + 1, size - 2, size - 2);
      if(! cell?.item) continue;
      g.fillStyle = color [cell.item];
      if(cell.item === 'hole' || cell.item === 'sweeper') { g.beginPath(); g.arc(x + size / 2, y + size / 2, size * .36, 0, Math.PI * 2); g.fill(); }
      else g.fillRect(x + 3, y + 3, size - 6, size - 6);
      if(marks [cell.item]) {
        g.fillStyle = '#fff'; g.font = 'bold ' + Math.floor(size * .5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(marks [cell.item], x + size / 2, y + size / 2 + 1);
      }
    }
  }

  /** @param text {string} 안내. @param good {boolean} 좋은 소식이면 초록. @returns {void} */
  function say(text, good = false) { lastSay = [text, good]; message.textContent = tr(text); message.style.color = good ? '#2e7d4f' : '#a1401f'; }
  /** 매개변수 없음. @returns {void} 만들기 화면의 고정 글자를 지금 언어로 다시 씁니다. */
  function labels() {
    const set = (selector, text) => { const node = panel.querySelector(selector); if(node) node.textContent = tr(text); };
    set('h2', '내 맵 만들기'); set('#maker-map-label', '맵'); set('#maker-delete', '이 맵 지우기');
    set('#maker-play', '이 맵만 굴리기 ▶'); set('#maker-play-all', '처음부터 모두 굴리기 ▶▶'); set('#maker-close', '처음 화면으로');
    board.setAttribute('aria-label', tr('맵 칸'));
    for(const b of panel.querySelectorAll('[data-tool]')) { const label = b.querySelector('span'); if(label) label.textContent = tr(tools.find(t => t [0] === b.dataset.tool) [1]); }
    if(backButton) backButton.textContent = tr('만들기로 돌아가기');
  }

  /** 매개변수 없음. @returns {void} 맵 번호 단추·도구 단추의 선택 표시를 갱신하고 격자를 그립니다. */
  function refresh() {
    const tabs = panel.querySelector('#maker-maps');
    tabs.replaceChildren(...maps.map((m, i) => {
      const b = document.createElement('button'); b.textContent = String(i + 1); b.title = tr(m.name);
      b.className = 'maker-tab' + (i === active ? ' on' : '');
      b.onclick = () => { active = i; say(''); refresh(); };
      return b;
    }));
    if(maps.length < maxMaps) {
      const add = document.createElement('button'); add.textContent = tr('+ 새 맵'); add.className = 'maker-tab';
      add.onclick = () => { maps.push(starter(maps.length)); active = maps.length - 1; save(); say('새 맵을 만들었어요.', true); refresh(); };
      tabs.append(add);
    }
    for(const b of panel.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === tool);
    draw();
  }

  /** 매개변수 없음. @returns {void} 만들기 화면을 엽니다. 게임은 처음 화면에 둡니다. */
  function open() {
    load();
    screen = 'title'; dirty = true;
    panel.hidden = false; refresh();
  }
  function close() { panel.hidden = true; }

  /** 매개변수 없음. @returns {void} 안전장치를 통과하면 지금 맵 하나로 게임을 시작합니다. 원래 맵은 그대로 보관합니다. */
  /** @param all {boolean} true면 1번 맵부터 만든 맵을 모두 이어서, false면 지금 맵만. @returns {void}
   * 안전장치를 모두 통과해야 시작합니다. 문제가 있는 맵이 있으면 그 맵을 열고 이유를 알려 줍니다. */
  function play(all = false) {
    const list = all ? maps.map((_, i) => i) : [active];
    for(const i of list) {
      const reason = problem(maps [i]);
      if(reason) { active = i; refresh(); say(reason); if(all && maps.length > 1) message.textContent = tr('{n}번 맵').replace('{n}', i + 1) + ': ' + message.textContent; return; }
    }
    save();
    const stagesData = list.map(i => BlockMap.compile(toBlockMap(maps [i]), OnggiPhysics.maxRadius(StudioUI.settings.onggiPhysics)));
    playing = { originals : [...STAGES] };
    STAGES.splice(0, STAGES.length, ...stagesData);
    buildStageGeometry();
    for(const st of stagesData) for(const sf of st.surfaces) sf.wallSegments.push(...st.editorWalls);
    close();
    AssetBank.unlockEffects();
    PlayRecord.start(); startStage(0); screen = 'play'; dirty = true;   // 내 맵은 본 게임 독백 없이 바로 시작
    backButton.hidden = false;
  }

  /** @param reopen {boolean} 만들기 화면을 다시 열지. @param text {string} 다시 열 때 안내. @returns {void}
   * 내 맵 지형을 지우고 원래 맵을 되돌립니다(원래 맵의 3D 지형은 지우지 않았으므로 그대로 씁니다). */
  function stop(reopen = true, text = '') {
    if(! playing) return;
    for(const st of STAGES) for(const sf of st.surfaces || []) for(const m of [sf.floor, sf.walls, sf.pit, sf.editorWallMesh, ...(sf.rims || []), ...(sf.pits || [])].filter(Boolean)) deleteMesh(m);
    STAGES.splice(0, STAGES.length, ...playing.originals);
    playing = null; stage = 0; backButton.hidden = true;
    clearInput(); screen = 'title'; dirty = true;
    if(reopen) { open(); if(text) say(text, true); }
  }

  /** 매개변수 없음. @returns {boolean} 내 맵을 굴리는 중에 도착하면 만들기 화면으로 돌아가고 true(PlayerBootstrap.advance에서 호출). */
  function finished() {
    if(! playing) return false;
    // 이어서 굴리는 중이면 다음 맵으로, 마지막 맵이면 만들기 화면으로 돌아갑니다.
    if(stage < STAGES.length - 1) { startStage(stage + 1); screen = 'play'; dirty = true; return true; }
    stop(true, STAGES.length > 1 ? '내 맵을 모두 지나왔어요! 정말 잘했어요.' : '도착 성공! 잘했어요. 맵을 더 꾸며 보거나 새 맵을 만들어 보세요.');
    return true;
  }

  let backButton = null;
  /** 매개변수 없음. @returns {void} 만들기 화면·처음 화면 진입 단추·플레이 중 돌아가기 단추를 만듭니다. */
  function initialize() {
    const style = document.createElement('style');
    style.textContent = `
      #maker{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:10px 12px;background:#f6ecd8;color:#3b2716;font:16px/1.4 sans-serif}
      #maker[hidden],#maker-back[hidden]{display:none}
      #maker header{display:flex;flex-wrap:wrap;align-items:center;gap:8px}#maker h2{margin:0 8px 0 0;font-size:22px}
      #maker button{font:inherit;font-weight:bold;border:3px solid #5c3d26;border-radius:12px;background:#fff8ea;color:#3b2716;padding:6px 12px;cursor:pointer;touch-action:manipulation}
      #maker button.on{background:#c96f2d;color:#fff;border-color:#7a3d12}
      #maker-tools{display:flex;flex-wrap:wrap;gap:6px}#maker-tools button{display:flex;align-items:center;gap:6px;padding:6px 10px}
      #maker-tools i{display:inline-block;width:18px;height:18px;border-radius:5px;border:2px solid #0003}
      #maker-board-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
      #maker-board{touch-action:none;border-radius:8px;box-shadow:0 3px 0 #2e1a0e}
      #maker footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px}#maker-message{flex:1;min-width:200px;font-weight:bold}
      #maker-play,#maker-play-all{background:#2e9b5a!important;color:#fff!important;border-color:#1d5f37!important;font-size:20px!important;padding:8px 22px!important}
      #maker-back{position:fixed;z-index:35;left:max(10px,1vw);font:bold 18px sans-serif;padding:10px 18px;border:3px solid #2e1a0e;border-radius:12px;background:#f7e9c9;color:#5c3d26;box-shadow:0 4px 0 #140c07;cursor:pointer}
      #maker-back{top:max(10px,1.5vh)}
      /* 폰 가로처럼 낮은 화면: 도구는 왼쪽 세로줄, 굴려 보기는 오른쪽에 두고 칸을 최대한 크게 */
      @media (max-height:560px) and (orientation:landscape){
        #maker{display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto minmax(0,1fr);gap:6px;padding:6px 8px}
        #maker header{grid-column:1/4}#maker h2{font-size:18px}
        #maker button{padding:4px 8px}
        #maker-tools{flex-direction:column;flex-wrap:nowrap;overflow:auto}
        #maker footer{flex-direction:column;align-items:stretch;justify-content:flex-end;width:150px}
        #maker-message{flex:none;min-width:0;font-size:13px}
      }
    `;
    document.head.append(style);
    panel = document.createElement('section'); panel.id = 'maker'; panel.hidden = true;
    panel.innerHTML = '<header><h2></h2><span id="maker-map-label"></span><span id="maker-maps"></span><button id="maker-delete"></button><button id="maker-close"></button></header>' +
      '<div id="maker-tools"></div><div id="maker-board-wrap"><canvas id="maker-board"></canvas></div>' +
      '<footer><span id="maker-message" role="status"></span><button id="maker-play"></button><button id="maker-play-all"></button></footer>';
    document.body.append(panel);
    board = panel.querySelector('#maker-board'); message = panel.querySelector('#maker-message');
    const toolbar = panel.querySelector('#maker-tools');
    for(const [id, label, color] of tools) {
      const b = document.createElement('button'); b.dataset.tool = id;
      const swatch = document.createElement('i'); swatch.style.background = color;
      b.append(swatch, document.createElement('span'));
      b.onclick = () => { tool = id; refresh(); };
      toolbar.append(b);
    }
    const cellAt = e => {
      const r = board.getBoundingClientRect(), col = Math.floor((e.clientX - r.left) / r.width * columns), row = Math.floor((e.clientY - r.top) / r.height * rows);
      return col >= 0 && col < columns && row >= 0 && row < rows ? [col, row] : null;
    };
    board.addEventListener('pointerdown', e => { e.preventDefault(); painting = true; board.setPointerCapture?.(e.pointerId); const c = cellAt(e); if(c) { paint(...c); draw(); } });
    board.addEventListener('pointermove', e => { if(! painting) return; const c = cellAt(e); if(c) { paint(...c); draw(); } });
    for(const name of ['pointerup', 'pointercancel']) board.addEventListener(name, () => { if(painting) { painting = false; save(); say(''); } });
    panel.querySelector('#maker-play').onclick = () => play(false);
    panel.querySelector('#maker-play-all').onclick = () => play(true);
    panel.querySelector('#maker-close').onclick = close;
    panel.querySelector('#maker-delete').onclick = () => {
      if(maps.length === 1) { maps = [starter(0)]; say('맵을 처음 모양으로 되돌렸어요.', true); }
      else { maps.splice(active, 1); maps.forEach((m, i) => { if(/^내 맵 \d+$/.test(m.name)) m.name = '내 맵 ' + (i + 1); }); active = Math.max(0, active - 1); say('맵을 지웠어요.', true); }
      save(); refresh();
    };
    window.addEventListener('resize', () => { if(! panel.hidden) draw(); });
    backButton = document.createElement('button'); backButton.id = 'maker-back'; backButton.hidden = true;
    backButton.onclick = () => stop(true);
    document.body.append(backButton);
    labels();
    // 언어를 바꾸면 만들기 화면 글자와 안내도 바로 바꿉니다.
    if(typeof I18N !== 'undefined') I18N.onChange(() => { labels(); if(! panel.hidden) { refresh(); say(...lastSay); } });
    // 내 맵을 굴리다 다른 화면(처음 화면 등)으로 가면 원래 맵을 되돌립니다. 진입은 표지의 '내 맵 만들기' 버튼(UI.js).
    setInterval(() => {
      if(playing && ! ['play', 'arrival', 'monologue'].includes(screen)) stop(false);
    }, 250);
  }

  return { initialize, open, play, stop, finished, problem, toBlockMap, isPlaying : () => Boolean(playing), isOpen : () => Boolean(panel && ! panel.hidden), isReady : () => Boolean(panel) };
})();
