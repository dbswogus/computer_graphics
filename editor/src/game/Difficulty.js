// 담당: 게임 로직 / 재현
// 오프라인 classic script. 의존 순서는 index.html 참고.

/* 읽기: level → set → maps → assist. 난이도(쉬움·보통·어려움)를 고르고, 그에 맞는 맵 묶음과 물리 도움값을 돌려줍니다.
 * 어려움 = 지금까지의 맵(project.maps). 보통 = project.normalMaps, 쉬움 = project.easyMaps(편집기에서 난이도별로 따로 편집).
 * 그 난이도의 맵 묶음이 없으면 어려움 맵을 그대로 쓰고 물리 도움만 줍니다.
 * 고른 난이도는 이 브라우저에 기억합니다(localStorage, 저장할 수 없어도 게임은 계속됩니다). */
const Difficulty = (() => {
  const levels = { easy : '쉬움', normal : '보통', hard : '어려움' }, storageKey = 'onggi-difficulty';
  // 프로젝트에서 난이도별 맵 묶음이 들어 있는 칸 이름.
  const mapKeys = { easy : 'easyMaps', normal : 'normalMaps', hard : 'maps' };
  const listeners = [];
  // 박물관 관람객마다 새로 시작하도록 고른 난이도를 브라우저에 저장하지 않습니다. 페이지를 열 때마다 '보통'.
  // (예전 버전이 저장해 둔 값이 남아 기본값을 덮지 않게 지웁니다. 편집기가 프로젝트를 불러오며 '어려움'을 저장하던 문제 포함)
  try { localStorage.removeItem(storageKey); } catch {}
  let level = 'normal';

  /** @param next {string} 'easy'·'normal'·'hard'. @returns {void} 바뀌었으면 onChange로 등록한 함수(맵 다시 만들기 등)를 부릅니다. */
  function set(next) {
    if(! levels [next] || next === level) return;
    level = next;
    for(const listener of listeners) listener(level);
  }

  /** @param project {object} 검증된 프로젝트. @returns {object[]} 지금 난이도로 플레이할 맵 목록. */
  function maps(project) {
    return project [mapKeys [level]]?.length ? project [mapKeys [level]] : project.maps;
  }

  /** 매개변수 없음. @returns {object} GAME_CONFIG.difficulty의 지금 난이도 값 {acceleration, speed, crumbleDelay}. */
  function assist() {
    return GAME_CONFIG.difficulty [level] || GAME_CONFIG.difficulty.hard;
  }

  return { levels, mapKeys, set, maps, assist, onChange : listener => listeners.push(listener), get level() { return level; } };
})();
