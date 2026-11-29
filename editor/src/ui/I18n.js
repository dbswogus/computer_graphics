/* 담당: UI / 유리. 언어 선택(한국어·English·中文·日本語)과 화면 문구 번역.
 * 읽기: I18N.t(문장) → 번역표(config/I18nText.js)에서 같은 한국어 문장을 찾아 고른 언어로 바꿉니다.
 *  1) 문장 그대로 찾기 → 2) {name}·{n} 자리표시가 있는 틀 문장으로 찾기 → 3) ' · ', 숫자, 줄바꿈 등으로 나눈 조각별로 찾기.
 *  번역표에 없는 문장은 한국어 그대로 보입니다(새 문구를 넣었다면 I18nText.js에 한 줄 추가하세요).
 * 고른 언어는 브라우저에 저장되어 다음에 열어도 유지됩니다. UI 편집기 미리보기는 항상 한국어로 보입니다. */
const I18N = (() => {
  const LANGS = { ko : '한국어', en : 'English', zh : '中文', ja : '日本語' };
  const HTML_LANG = { ko : 'ko', en : 'en', zh : 'zh-CN', ja : 'ja' };
  const KEY = 'onggi-language', HANGUL = /[가-힣]/;
  const cache = new Map(), listeners = [];
  let lang = load(), templates = null;

  /** 매개변수 없음. @returns {string} 저장된 언어 코드(없으면 'ko'). */
  function load() {
    try { const saved = localStorage.getItem(KEY); if(LANGS [saved]) return saved; } catch {}
    return 'ko';
  }
  /** @param code {string} 'ko'|'en'|'zh'|'ja'. @returns {void} 언어를 바꾸고 화면·설정 창 문구를 새로 그립니다. */
  function set(code) {
    if(! LANGS [code]) return;
    lang = code;
    cache.clear();
    try { localStorage.setItem(KEY, code); } catch {}
    applyDocument();
    for(const fn of listeners) { try { fn(code); } catch {} }
    if(typeof GyroInput !== 'undefined' && GyroInput.refreshLabels) GyroInput.refreshLabels();
    else if(typeof SettingsMenu !== 'undefined') SettingsMenu.refreshLabels();
    if(typeof dirty !== 'undefined') dirty = true;
  }
  /** 매개변수 없음. @returns {void} html lang을 맞춰 한자·가나를 그 언어 글꼴로 고르게 합니다. */
  function applyDocument() { if(typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = HTML_LANG [lang]; }
  /** @param fn {function} 언어가 바뀔 때 부를 함수(DOM 버튼 글자 갱신용). @returns {void} */
  function onChange(fn) { listeners.push(fn); }
  /** 매개변수 없음. @returns {boolean} UI 편집기 미리보기 중이면 true(편집은 한국어 원문으로). */
  function previewing() { return typeof PageUI !== 'undefined' && PageUI.previewing && PageUI.previewing(); }

  /** @param str {string} 한국어 문장. @returns {string} 고른 언어 문장. 번역이 없으면 원문. */
  function t(str) {
    if(lang === 'ko' || str == null || previewing()) return str;
    str = String(str);
    if(! HANGUL.test(str)) return str;
    let out = cache.get(str);
    if(out === undefined) {
      out = translate(str);
      if(cache.size > 3000) cache.clear();
      cache.set(str, out);
    }
    return out;
  }
  /** @param s {string} @returns {string|null} 번역표에서 바로 찾은 문장(앞뒤 공백 유지). */
  function exact(s) {
    const entry = I18N_TEXT [s];
    if(entry && entry [lang]) return entry [lang];
    // 앞뒤의 공백·기호(✓, 따옴표, 화살표 등)는 그대로 두고 가운데 한국어만 찾기
    const m = s.match(/^([^가-힣“"'(]*)([\s\S]*?)([^가-힣”"'.!?)]*)$/);
    if(m && m [2] !== s && I18N_TEXT [m [2]] && I18N_TEXT [m [2]] [lang]) return m [1] + I18N_TEXT [m [2]] [lang] + m [3];
    return null;
  }
  /** 매개변수 없음. @returns {Array} {이름} 자리표시가 있는 문장을 정규식으로 바꾼 목록(긴 틀부터). */
  function compiled() {
    if(templates) return templates;
    templates = Object.keys(I18N_TEXT).filter(k => /\{\w+\}/.test(k)).sort((a, b) => b.length - a.length).map(k => {
      const names = [];
      const source = k.split(/(\{\w+\})/).map(part => {
        const m = part.match(/^\{(\w+)\}$/);
        if(m) { names.push(m [1]); return '(.+?)'; }
        return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('');
      return { key : k, names, re : new RegExp('^' + source + '$', 's') };
    });
    return templates;
  }
  /** @param s {string} @returns {string} 번역(찾기 순서는 파일 맨 위 설명). */
  function translate(s) {
    const direct = exact(s);
    if(direct != null) return direct;
    if(s.includes('\n')) return s.split('\n').map(t).join('\n');
    for(const tpl of compiled()) {
      const m = s.match(tpl.re);
      if(! m || ! I18N_TEXT [tpl.key] [lang]) continue;
      const values = {};
      tpl.names.forEach((name, i) => { values [name] = t(m [i + 1]); });
      return I18N_TEXT [tpl.key] [lang].replace(/\{(\w+)\}/g, (_, name) => values [name] ?? '');
    }
    // 조각별 ①: ' · ', 여러 칸 띄어쓰기, 괄호, 화살표로 나눠 조각마다 다시 번역(틀 문장 포함)
    const pieces = s.split(/(\s*·\s*|\s{2,}|[()（）]|\s*[→←]\s*)/);
    if(pieces.length > 1) {
      const joined = pieces.map(part => (part && HANGUL.test(part)) ? t(part) : part).join('');
      if(joined !== s) return joined;
    }
    // 조각별 ②: 숫자·시간 사이의 아는 낱말만 바꿉니다(예: '공방 0:12.3   가마 앞 0:20.1').
    const parts = s.split(/(\s*·\s*|\s{2,}|[\d][\d:.,%°]*|[()（）]|\s*[→←]\s*)/);
    if(parts.length > 1) {
      let changed = false;
      const joined = parts.map(part => {
        if(! part || ! HANGUL.test(part)) return part;
        const hit = exact(part);
        if(hit != null) { changed = true; return hit; }
        return part;
      }).join('');
      if(changed) return joined;
    }
    return s;
  }
  applyDocument();
  return { t, set, onChange, get lang() { return lang; }, languages : LANGS };
})();
