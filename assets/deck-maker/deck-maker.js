/* Deck maker for london.hotam.tech (deck-maker.html).
   Runs in the browser only: no server, no upload. PptxGenJS 3.12.0 is self-hosted in vendor/.
   Data: deck-data.json (built by sessions-build/build.py from 20-draft/sessions/sNN.json) and photos.json.
   UI text: 20-draft/copy-deck-maker.md (keys in the T table below).
   Draft: localStorage (text and choices); photos uploaded from the device: IndexedDB, on this device only. */
(function () {
  'use strict';

  var BASE = 'assets/deck-maker/';
  var LS_KEY = 'advot-deck-draft-v1';
  var IDB_NAME = 'advot-deck-maker';
  var MAX_UPLOAD = 20 * 1024 * 1024;
  var SITE_URL = 'https://london.hotam.tech/sessions.html';

  /* ---------- copy (20-draft/copy-deck-maker.md) ---------- */
  var T = {
    selCountOne: 'נבחר מפגש אחד',
    selCountMany: 'נבחרו {n} מפגשים',
    notRecorded: 'המפגש לא הוקלט, והטקסט נשען על חומרי הרקע.',
    typeCover: 'שקף פתיחה', typeWeek: 'השבוע בקצרה', typeSession: 'שקף מפגש',
    typeQuestions: 'שאלות לשולחן שלנו', typeMore: 'להעמקה', typeBlank: 'שקף ריק',
    position: 'שקף {n} מתוך {total}',
    coverTitle: 'מה למדנו בלונדון',
    coverSub: 'משלחת אדוות · 22 עד 26 בנובמבר 2026',
    coverSubLabel: 'שורת משנה',
    presenterLabel: 'שם ותפקיד (לא חובה)',
    presenterPh: 'השם והתפקיד שלכם, כמו שתרצו שיופיעו בשקף',
    weekTitle: 'השבוע בקצרה', weekKicker: 'חמישה ימים בלונדון',
    weekLines: [
      'ראשון: תדריך על בריטניה, מפגש הכנה וארוחת ערב עם ברט ויגדורץ',
      'שני: יום ב-Reach בפלתם, ושיחה עם לורד מייקל גוב',
      'שלישי: רשת Ark ב-EdCity, וסדנה עם דייזי כריסטודולו',
      'רביעי: ביקור ב-STAC ובבית הספר Hertswood, ופיקוח Ofsted',
      'חמישי: פאנל על מה שלא עובד, ומפגש הסיכום'
    ],
    weekNotes: 'ביום רביעי ביקרנו בשני בתי ספר: STAC בדרום-מזרח לונדון ו-Hertswood Academy בבורהמווד. בשקפים הבאים נעבור על המפגשים שבחרתי.',
    qTitle: 'שאלות לשולחן שלנו', qKicker: 'ומה אצלנו',
    qNotes: 'כדאי לבחור שאלה אחת או שתיים ולדבר עליהן כאן, בצוות.',
    qEmpty: 'במפגשים שבחרתם אין שאלות לדיון. אפשר לכתוב כאן שאלות משלכם.',
    qBank: 'שאלות מהמפגשים שבחרתם', qBankAdd: 'הוספה לשקף',
    moreTitle: 'להעמקה', moreKicker: 'הסיכומים המלאים',
    moreLine: 'הסיכום של כל מפגש, עם מקורות לקריאה ושאלות לדיון:',
    moreUrl: 'london.hotam.tech/sessions.html',
    moreNotes: 'באתר יש סיכום מלא לכל מפגש, וגם המצגות שהדוברים הציגו.',
    fKicker: 'שורה עליונה', fTitle: 'כותרת', fLines: 'הטקסט בשקף', fNotes: 'הערות למציג', fPhoto: 'תמונה',
    notesHint: 'ההערות לא מופיעות בשקף. רואים אותן רק בתצוגת המציג של PowerPoint.',
    lineAdd: 'הוספת שורה', lineRemove: 'מחיקת השורה',
    warnLong: 'הטקסט ארוך מדי לשקף. כדאי לקצר.',
    warnTitle: 'הכותרת ארוכה מדי. כדאי לקצר אותה לשבע מילים בערך.',
    warnLines: 'יש בשקף יותר משלוש שורות, והוא ייראה צפוף.',
    warnEmpty: 'לשקף אין כותרת.',
    up: 'הזזה למעלה', down: 'הזזה למטה', del: 'מחיקת השקף', newTitle: 'כותרת השקף',
    photoChoose: 'בחירת תמונה', photoReplace: 'החלפת תמונה', photoNone: 'בלי תמונה',
    photoErrFormat: 'לא הצלחנו לפתוח את הקובץ. נסו תמונה מסוג JPG או PNG.',
    photoErrSize: 'התמונה גדולה מדי. נסו תמונה קטנה מ-{max}.', photoMax: '20 מגה-בייט',
    dlSum: 'במצגת {n} שקפים.', dlSumOne: 'במצגת שקף אחד.',
    dlProgress: 'בונה את המצגת…', dlDone: 'המצגת ירדה למחשב, בקובץ בשם {file}',
    dlCheckOne: 'כדאי לבדוק שקף אחד לפני ההורדה:', dlCheckMany: 'כדאי לבדוק {n} שקפים לפני ההורדה:',
    dlCheckFix: 'לתיקון', dlCheckNote: 'אפשר להוריד גם ככה. בשקף שהטקסט שלו ארוך מדי נקטין את הגופן כדי שהטקסט ייכנס, כמו בתצוגה כאן.',
    ovwLabel: 'השקפים במצגת', ovwJump: 'מעבר לשקף {n}: {name}',
    photoMine: 'מהמפגש הזה', photoRest: 'משאר האלבום',
    dlDoneHint: 'אפשר לפתוח אותה גם ב-Keynote וב-Google Slides.',
    dlError: 'משהו השתבש בבניית המצגת. נסו שוב.',
    loadError: 'לא הצלחנו לטעון את רשימת המפגשים. נסו לרענן את העמוד.',
    filename: 'מה-למדנו-בלונדון.pptx',
    restored: 'פתחנו את הטיוטה האחרונה שלכם.',
    ariaPreview: 'תצוגה מקדימה של שקף {n}',
    ariaSelect: 'בחירת המפגש {title}',
    ariaThumb: 'תמונה מהאלבום, {n} מתוך {total}'
  };
  var TYPE_LABEL = { cover: T.typeCover, week: T.typeWeek, session: T.typeSession, questions: T.typeQuestions, more: T.typeMore, blank: T.typeBlank };

  /* ---------- slide geometry and type: px on a 1920x1080 slide (PowerPoint: px/144 = inch, px/2 = pt) ----------
     Measured on bg-*.jpg: cover blue frame x30-1890 y30-~880; card: blue photo area x30-951, gray card x981-1890 y30-~882;
     list: gray card x30-1890 y30-~864 at the left edge. The footer with the logos starts at y~885: nothing goes below 850. */
  var GEOM = {
    cover: { tx: { x: 980, y: 130, w: 820, h: 720, valign: 'middle' } },
    card: { ph: { x: 30, y: 30, w: 921, h: 834 }, tx: { x: 1050, y: 110, w: 770, h: 720 } },
    list: { tx: { x: 120, y: 110, w: 1680, h: 720 } }
  };
  var C_ACCENT = '2882F0', C_INK = '1D2B4F', C_WHITE = 'FFFFFF';
  var TYPE = {
    cover: {
      title: { size: 116, lh: 124, bold: true, color: C_WHITE, after: 36 },
      subtitle: { size: 40, lh: 56, color: C_WHITE, after: 0 },
      presenter: { size: 34, lh: 48, bold: true, color: C_WHITE, before: 28 }
    },
    card: {
      kicker: { size: 34, lh: 44, bold: true, color: C_ACCENT, after: 14 },
      title: { size: 68, lh: 78, bold: true, color: C_ACCENT, after: 34 },
      line: { size: 36, lh: 52, color: C_INK, after: 20 }
    },
    list: {
      kicker: { size: 34, lh: 44, bold: true, color: C_ACCENT, after: 14 },
      title: { size: 80, lh: 90, bold: true, color: C_ACCENT, after: 40 },
      line: { size: 36, lh: 52, color: C_INK, after: 22 }
    }
  };

  /* ---------- state ---------- */
  var DATA = { sessions: [] }, PHOTOS = [], BY_ID = {}, PHOTO_BY_ID = {};
  var state = null, saveTimer = null, lastDeleted = null, toastTimer = null;
  var deviceUrls = {};          // device photo key -> object URL (this page load)
  var deviceBlobs = {};         // fallback when IndexedDB is unavailable
  var dlg = { key: null, pending: null };
  var ro = ('ResizeObserver' in window) ? new ResizeObserver(function (es) {
    es.forEach(function (e) { e.target.style.setProperty('--k', (e.contentRect.width / 1920).toFixed(5)); });
  }) : null;

  function fresh() { return { v: 1, step: 1, selected: [], slides: [], seq: 0, built: false }; }
  function newKey() { state.seq = (state.seq || 0) + 1; return 'k' + state.seq; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function $(id) { return document.getElementById(id); }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null && x !== false) el.append(x); });
      else el.append(c);
    }
    return el;
  }
  var ICONS = {
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    warn: '<path d="M12 3.5l9 16h-18z"/><path d="M12 10v4.5M12 17.2v.3"/>', chev: '<path d="M6 9l6 6 6-6"/>'
  };
  function ico(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'ico'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name];
    return s;
  }
  function oneLine(s) { return String(s || '').replace(/\s*\n+\s*/g, ' ').trim(); }

  /* ---------- storage ---------- */
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* private mode or full: draft lives for this visit only */ } }, 250);
  }
  function loadDraft() {
    try { var s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (s && s.v === 1 && Array.isArray(s.slides)) return s; } catch (e) { }
    return null;
  }
  var idb = (function () {
    var dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        try {
          var rq = indexedDB.open(IDB_NAME, 1);
          rq.onupgradeneeded = function () { rq.result.createObjectStore('photos'); };
          rq.onsuccess = function () { res(rq.result); };
          rq.onerror = function () { rej(rq.error); };
        } catch (e) { rej(e); }
      });
      return dbp;
    }
    function tx(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('photos', mode), st = t.objectStore('photos'), out = fn(st);
          t.oncomplete = function () { res(out && out.result); };
          t.onerror = function () { rej(t.error); };
        });
      });
    }
    return {
      put: function (k, b) { return tx('readwrite', function (st) { st.put(b, k); }); },
      get: function (k) { return tx('readonly', function (st) { return st.get(k); }); },
      clear: function () { return tx('readwrite', function (st) { st.clear(); }); }
    };
  })();

  /* ---------- slide factories ---------- */
  function defaultPhoto(sid) {
    for (var i = 0; i < PHOTOS.length; i++) if (PHOTOS[i].session === sid) return { kind: 'album', id: PHOTOS[i].id };
    return null;
  }
  function sessionSlide(s) {
    return { key: newKey(), type: 'session', sid: s.id, kicker: s.slide.kicker, title: s.slide.title,
      lines: s.slide.lines.slice(), notes: s.slide.notes || '', photo: defaultPhoto(s.id) };
  }
  function autoQuestions() {
    var out = [];
    DATA.sessions.forEach(function (s) { if (state.selected.indexOf(s.id) > -1 && s.questions.length && out.length < 3) out.push(s.questions[0]); });
    return out.length ? out : [''];
  }
  function extraSlide(type) {
    if (type === 'cover') return { key: newKey(), type: 'cover', title: T.coverTitle, subtitle: T.coverSub, presenter: '', notes: '', photo: null };
    if (type === 'week') return { key: newKey(), type: 'week', kicker: T.weekKicker, title: T.weekTitle, lines: T.weekLines.slice(), notes: T.weekNotes, photo: null };
    if (type === 'questions') return { key: newKey(), type: 'questions', kicker: T.qKicker, title: T.qTitle, lines: autoQuestions(), notes: T.qNotes, photo: null, auto: true };
    if (type === 'more') return { key: newKey(), type: 'more', kicker: T.moreKicker, title: T.moreTitle, lines: [T.moreLine, T.moreUrl], notes: T.moreNotes, photo: null };
    return { key: newKey(), type: 'blank', kicker: '', title: '', lines: [''], notes: '', photo: null };
  }
  function dataIndex(sid) { for (var i = 0; i < DATA.sessions.length; i++) if (DATA.sessions[i].id === sid) return i; return -1; }

  /* build the draft the first time, then keep it in step with the selection without losing edits */
  function syncSlides() {
    var sl = state.slides;
    if (!state.built) {
      sl.length = 0;
      sl.push(extraSlide('cover'));
      DATA.sessions.forEach(function (s) { if (state.selected.indexOf(s.id) > -1) sl.push(sessionSlide(s)); });
      sl.push(extraSlide('questions'));
      sl.push(extraSlide('more'));
      state.built = true;
      return;
    }
    state.slides = sl = sl.filter(function (s) { return s.type !== 'session' || state.selected.indexOf(s.sid) > -1; });
    DATA.sessions.forEach(function (s) {
      if (state.selected.indexOf(s.id) < 0 || sl.some(function (x) { return x.sid === s.id; })) return;
      var di = dataIndex(s.id), at = -1, i;
      for (i = 0; i < sl.length; i++) if (sl[i].type === 'session' && dataIndex(sl[i].sid) < di) at = i + 1;
      if (at < 0) for (i = 0; i < sl.length; i++) if (sl[i].type === 'session') { at = i; break; }
      if (at < 0) for (i = 0; i < sl.length; i++) if (sl[i].type === 'questions' || sl[i].type === 'more') { at = i; break; }
      if (at < 0) at = sl.length;
      sl.splice(at, 0, sessionSlide(s));
    });
    sl.forEach(function (s) { if (s.type === 'questions' && s.auto) s.lines = autoQuestions(); });
  }
  function hasType(t) { return state.slides.some(function (s) { return s.type === t; }); }
  function setExtra(type, on) {
    var sl = state.slides;
    if (!on) { state.slides = sl.filter(function (s) { return s.type !== type; }); return; }
    if (hasType(type)) return;
    var s = extraSlide(type), at = sl.length, i;
    if (type === 'week') { at = 0; for (i = 0; i < sl.length; i++) if (sl[i].type === 'cover') at = i + 1; }
    if (type === 'questions') for (i = 0; i < sl.length; i++) if (sl[i].type === 'more') { at = i; break; }
    sl.splice(at, 0, s);
  }
  function findSlide(key) { for (var i = 0; i < state.slides.length; i++) if (state.slides[i].key === key) return i; return -1; }

  /* ---------- layout model (one source for preview and PowerPoint) ---------- */
  function layoutOf(s) { return s.type === 'cover' ? 'cover' : (s.photo ? 'card' : 'list'); }
  function urlOf(text) {
    var m = /^(https?:\/\/)?(london\.hotam\.tech\S*)$/.exec(String(text).trim());
    return m ? 'https://' + m[2] : null;
  }
  function paragraphsOf(s) {
    var lay = layoutOf(s), ty = TYPE[lay], out = [];
    if (lay === 'cover') {
      out.push({ f: 'title', text: oneLine(s.title), st: ty.title });
      if (oneLine(s.subtitle)) out.push({ f: 'subtitle', text: oneLine(s.subtitle), st: ty.subtitle });
      if (oneLine(s.presenter)) out.push({ f: 'presenter', text: oneLine(s.presenter), st: ty.presenter });
      return out.filter(function (p) { return p.text; });
    }
    if (oneLine(s.kicker)) out.push({ f: 'kicker', text: oneLine(s.kicker), st: ty.kicker });
    if (oneLine(s.title)) out.push({ f: 'title', text: oneLine(s.title), st: ty.title });
    (s.lines || []).forEach(function (l, i) {
      var t = oneLine(l);
      if (t) out.push({ f: 'line', i: i, text: t, st: ty.line, url: urlOf(t) });
    });
    return out;
  }

  /* ---------- preview ---------- */
  function photoSrc(p, thumb) {
    if (!p) return null;
    if (p.kind === 'album') return BASE + 'photos/' + p.id + (thumb ? '-t' : '') + '.jpg';
    return deviceUrls[p.key] || null;
  }
  function px(n) { return n + 'px'; }
  function buildPreview(s, n, thumb) {
    var lay = layoutOf(s), g = GEOM[lay];
    var stage = h('div', { class: 'pv-stage' },
      h('img', { class: 'pv-bg', src: BASE + 'bg-' + lay + '.jpg', alt: '', width: 1920, height: 1080, decoding: 'async' }));
    if (lay === 'card') {
      var src = photoSrc(s.photo, thumb);
      if (src) stage.append(h('img', { class: 'pv-ph', src: src, alt: '', loading: 'lazy', decoding: 'async',
        style: { left: px(g.ph.x), top: px(g.ph.y), width: px(g.ph.w), height: px(g.ph.h) } }));
    }
    var inner = h('div', { class: 'pv-in' });
    paragraphsOf(s).forEach(function (p, i, all) {
      inner.append(h('p', {
        'data-f': p.f, 'data-i': p.i, class: p.url ? 'pv-url' : null, text: p.text,
        style: { fontSize: px(p.st.size), lineHeight: px(p.st.lh), fontWeight: p.st.bold ? '700' : '400', color: '#' + p.st.color,
          marginBottom: px(i < all.length - 1 ? (p.st.after || 0) : 0), marginTop: px(p.st.before || 0) }
      }));
    });
    var tx = h('div', { class: 'pv-tx', style: { left: px(g.tx.x), top: px(g.tx.y), width: px(g.tx.w), height: px(g.tx.h),
      justifyContent: g.tx.valign === 'middle' ? 'center' : 'flex-start' } }, inner);
    stage.append(tx);
    var pv = h('div', { class: 'pv', role: 'img', 'aria-label': fmt(T.ariaPreview, { n: n }) }, stage);
    if (ro) ro.observe(pv);
    return pv;
  }
  /* measured: the text block taller than its box on the real 1920 stage (transform does not change offsetHeight) */
  function overflows(pv) {
    var tx = pv.querySelector('.pv-tx'), inner = pv.querySelector('.pv-in');
    if (!tx || !inner) return false;
    var over = inner.offsetHeight > tx.offsetHeight + 1;
    tx.classList.toggle('is-over', over);
    return over;
  }
  function words(t) { return oneLine(t).split(/\s+/).filter(Boolean).length; }
  function warningsFor(s, pv) {
    var w = [];
    if (!oneLine(s.title)) w.push({ f: 'title', t: T.warnEmpty });
    else if (s.type !== 'cover' && words(s.title) > 8) w.push({ f: 'title', t: T.warnTitle });
    if ((s.type === 'session' || s.type === 'blank') && (s.lines || []).filter(function (l) { return oneLine(l); }).length > 3) w.push({ f: 'lines', t: T.warnLines });
    if (pv && overflows(pv)) w.push({ f: 'lines', t: T.warnLong });
    return w;
  }

  /* ---------- steps ---------- */
  function canGo(n) { return n === 1 || (n === 2 && state.selected.length > 0) || (n === 3 && state.selected.length > 0 && state.slides.length > 0); }
  function go(n, focus) {
    if (!canGo(n)) { if (n > 1 && state.step === 1) { $('sel-empty').hidden = false; $('sel-empty').focus(); } return; }
    if (n === 2 || n === 3) syncSlides();
    if (n !== state.step) $('restored').hidden = true;
    state.step = n; save(); render();
    if (focus !== false) {
      var hd = $('step-' + n + '-h');
      var bars = document.querySelector('body>header').offsetHeight + document.querySelector('.steps').offsetHeight;
      var top = $('main').getBoundingClientRect().top + window.scrollY - bars;
      if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      hd.focus({ preventScroll: true });
    }
  }
  function render() {
    document.querySelectorAll('.step-btn').forEach(function (b) {
      var n = +b.dataset.go;
      if (n === state.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      if (canGo(n)) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
    });
    [1, 2, 3].forEach(function (n) { $('step-' + n).hidden = n !== state.step; });
    if (state.step === 1) renderSelect();
    if (state.step === 2) renderEdit();
    if (state.step === 3) renderDownload();
  }

  /* ---------- step 1 ---------- */
  function renderSelect() {
    var box = $('sel-days'); box.textContent = '';
    var days = [];
    DATA.sessions.forEach(function (s) { var d = days[days.length - 1]; if (!d || d.day !== s.day) days.push(d = { day: s.day, name: s.day_name, date: s.date, items: [] }); d.items.push(s); });
    days.forEach(function (d) {
      var hid = 'sel-d-' + d.day;
      box.append(h('section', { class: 'sel-day', 'aria-labelledby': hid },
        h('h3', { class: 'sel-day-h', id: hid }, 'יום ' + d.name + ' ', h('span', { class: 'lat', text: d.date })),
        h('ul', { class: 'sel-list', role: 'list' }, d.items.map(function (s) {
          var cb = h('input', { type: 'checkbox', value: s.id, 'aria-label': fmt(T.ariaSelect, { title: s.title }) });
          cb.checked = state.selected.indexOf(s.id) > -1;
          var box2 = h('span', { class: 'cbox', 'aria-hidden': 'true' });
          box2.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          return h('li', null, h('label', { class: 'sel-item' }, cb, box2,
            h('span', { class: 'sel-t', text: s.title }),
            h('span', { class: 'sel-m' }, h('bdi', { text: s.place }),
              s.not_recorded ? h('span', { class: 'sel-nr', text: T.notRecorded }) : null)));
        }))));
    });
    updateCount();
  }
  function updateCount() {
    var n = state.selected.length;
    $('sel-count').textContent = n === 0 ? '' : n === 1 ? T.selCountOne : fmt(T.selCountMany, { n: n });
    $('sel-empty').hidden = n > 0;
    $('to-edit').setAttribute('aria-disabled', n ? 'false' : 'true');
    document.querySelectorAll('.step-btn').forEach(function (b) { if (canGo(+b.dataset.go)) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true'); });
  }
  function setSelected(ids) {
    state.selected = DATA.sessions.map(function (s) { return s.id; }).filter(function (id) { return ids.indexOf(id) > -1; });
    save(); updateCount();
  }

  /* ---------- step 2 ---------- */
  function renderEdit() {
    document.querySelectorAll('[data-extra]').forEach(function (c) { c.checked = hasType(c.dataset.extra); });
    var list = $('slides'); list.textContent = '';
    state.slides.forEach(function (s, i) { list.append(slideEditor(s, i)); });
    renderOverview();
    whenFonts(function () { state.slides.forEach(function (s) { refreshSlide(s.key, true); }); });
  }
  function slideName(s) {
    var sess = s.sid ? BY_ID[s.sid] : null;
    return sess ? sess.short_title : (s.type === 'blank' ? (oneLine(s.title) || TYPE_LABEL.blank) : TYPE_LABEL[s.type]);
  }
  function renderOverview() {
    var ol = $('ovw'); if (!ol) return;
    ol.textContent = '';
    state.slides.forEach(function (s, i) {
      ol.append(h('li', null, h('a', { class: 'ovw-i', href: '#sed-' + s.key, id: 'ovw-' + s.key, 'data-jump': s.key,
        'aria-label': fmt(T.ovwJump, { n: i + 1, name: slideName(s) }) },
        h('span', { class: 'ovw-n', text: String(i + 1) }), h('span', { class: 'ovw-t', text: slideName(s) }),
        h('span', { class: 'ovw-w', 'aria-hidden': 'true' }, ico('warn')))));
    });
  }
  function field(s, f, label, opts) {
    opts = opts || {};
    var id = s.key + '-' + f;
    var el = h(opts.area ? 'textarea' : 'input', {
      id: id, class: 'inp' + (f === 'title' ? ' inp-title' : ''), dir: 'rtl', 'data-key': s.key, 'data-f': f,
      rows: opts.area ? (opts.rows || 2) : null, type: opts.area ? null : 'text', placeholder: opts.ph || null,
      'aria-describedby': opts.desc || null
    });
    el.value = s[f] || '';
    return h('div', { class: 'fld' }, h('label', { for: id, text: label }), el, opts.hint ? h('p', { class: 'fld-h', id: opts.desc, text: opts.hint }) : null);
  }
  function slideEditor(s, i) {
    var n = i + 1, total = state.slides.length, hid = s.key + '-h';
    var sess = s.sid ? BY_ID[s.sid] : null;
    var head = h('div', { class: 'sed-head' },
      h('h3', { class: 'sed-h', id: hid, tabindex: '-1' }, TYPE_LABEL[s.type] + (sess ? ' · ' + sess.short_title : ''),
        h('span', { class: 'sed-pos', text: fmt(T.position, { n: n, total: total }) })),
      h('div', { class: 'sed-ctrl', role: 'group', 'aria-labelledby': hid },
        ctrlBtn('up', T.up, s.key, i === 0), ctrlBtn('down', T.down, s.key, i === total - 1), ctrlBtn('del', T.del, s.key, s.type === 'cover')));

    var fields = h('div', { class: 'sed-fields' });
    if (s.type === 'cover') {
      fields.append(field(s, 'title', T.fTitle), field(s, 'subtitle', T.coverSubLabel),
        field(s, 'presenter', T.presenterLabel, { ph: T.presenterPh }));
    } else {
      fields.append(field(s, 'kicker', T.fKicker), field(s, 'title', T.fTitle, { ph: s.type === 'blank' ? T.newTitle : null }), linesField(s));
      if (s.type === 'questions') fields.append(questionBank(s));
    }
    fields.append(field(s, 'notes', T.fNotes, { area: true, rows: 4, hint: T.notesHint, desc: s.key + '-nh' }));

    var side = h('div', { class: 'sed-side' }, buildPreview(s, n), h('ul', { class: 'warns', id: s.key + '-w', 'aria-live': 'polite' }));
    if (s.type !== 'cover') side.append(photoField(s));
    return h('li', { class: 'sed', id: 'sed-' + s.key, 'data-key': s.key }, head, fields, side);
  }
  function ctrlBtn(act, label, key, disabled) {
    return h('button', { type: 'button', class: 'icon-btn' + (act === 'del' ? ' del' : ''), 'data-act': act, 'data-key': key, 'aria-label': label, title: label, disabled: disabled }, ico(act));
  }
  function linesField(s) {
    var gid = s.key + '-lines-l';
    var ul = h('ul', { class: 'lines', role: 'list' }, (s.lines || []).map(function (l, i) {
      var ta = h('textarea', { class: 'inp', dir: 'rtl', rows: s.type === 'questions' ? 3 : 2, 'data-key': s.key, 'data-f': 'line', 'data-i': i, 'aria-label': T.fLines + ' ' + (i + 1) });
      ta.value = l;
      return h('li', { class: 'line' }, ta, h('button', { type: 'button', class: 'icon-btn del', 'data-act': 'rmline', 'data-key': s.key, 'data-i': i, 'aria-label': T.lineRemove + ' ' + (i + 1), title: T.lineRemove }, ico('x')));
    }));
    return h('div', { class: 'fld', role: 'group', 'aria-labelledby': gid },
      h('span', { class: 'fld-l', id: gid, text: T.fLines }), ul,
      h('div', null, h('button', { type: 'button', class: 'link-btn', 'data-act': 'addline', 'data-key': s.key }, ico('plus'), T.lineAdd)));
  }
  function questionBank(s) {
    var groups = DATA.sessions.filter(function (x) { return state.selected.indexOf(x.id) > -1 && x.questions.length; });
    if (!groups.length) return h('p', { class: 'fld-h', text: T.qEmpty });
    var det = h('details', { class: 'bank' }, h('summary', null, ico('chev'), T.qBank),
      h('div', { class: 'bank-in' }, groups.map(function (g) {
        return [h('p', { class: 'bank-s', text: g.short_title }), g.questions.map(function (q, qi) {
          var qid = s.key + '-q-' + g.id + '-' + qi;
          return h('div', { class: 'bank-q' }, h('p', { id: qid, text: q }),
            h('button', { type: 'button', class: 'link-btn', 'data-act': 'bankadd', 'data-key': s.key, 'data-sid': g.id, 'data-qi': qi, 'aria-describedby': qid }, ico('plus'), T.qBankAdd));
        })];
      })));
    if (s._bankOpen) det.open = true;
    det.addEventListener('toggle', function () { s._bankOpen = det.open; });
    return det;
  }
  function photoField(s) {
    var src = photoSrc(s.photo, true), lid = s.key + '-ph-l';
    return h('div', { class: 'fld', role: 'group', 'aria-labelledby': lid },
      h('span', { class: 'fld-l', id: lid, text: T.fPhoto }),
      h('div', { class: 'photo-row' },
        src ? h('img', { class: 'photo-cur', src: src, alt: altOf(s.photo) }) : h('span', { class: 'photo-none', text: T.photoNone }),
        h('button', { type: 'button', class: 'btn btn-ghost', 'data-act': 'photo', 'data-key': s.key }, ico('photo'), s.photo ? T.photoReplace : T.photoChoose),
        s.photo ? h('button', { type: 'button', class: 'link-btn', 'data-act': 'nophoto', 'data-key': s.key, text: T.photoNone }) : null));
  }
  function altOf(p) { return p && p.kind === 'album' && PHOTO_BY_ID[p.id] ? PHOTO_BY_ID[p.id].alt : ''; }

  /* redraw one slide's preview and warnings (keeps focus in the field being typed in) */
  function refreshSlide(key, keepPreview) {
    var li = $('sed-' + key), i = findSlide(key);
    if (!li || i < 0) return;
    var s = state.slides[i], side = li.querySelector('.sed-side'), old = side.querySelector('.pv');
    var pv = old;
    if (!keepPreview) { pv = buildPreview(s, i + 1); if (ro) ro.unobserve(old); old.replaceWith(pv); }
    var w = warningsFor(s, pv), ul = $(key + '-w');
    var txt = w.map(function (x) { return x.t; }).join('|');
    if (ul.dataset.sig !== txt) {
      ul.dataset.sig = txt; ul.textContent = '';
      w.forEach(function (x) { ul.append(h('li', null, ico('warn'), h('span', { text: x.t }))); });
    }
    var t = li.querySelector('[data-f="title"]');
    if (t) t.classList.toggle('is-warn', w.some(function (x) { return x.f === 'title'; }));
    var o = $('ovw-' + key); if (o) o.classList.toggle('is-warn', w.length > 0);
  }
  function rerenderSlide(key) {
    var li = $('sed-' + key), i = findSlide(key);
    if (!li || i < 0) return null;
    var nl = slideEditor(state.slides[i], i);
    li.replaceWith(nl);
    whenFonts(function () { refreshSlide(key, true); });
    return nl;
  }
  function whenFonts(fn) { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(fn); }); }

  function onEditInput(e) {
    var el = e.target, key = el.dataset.key, f = el.dataset.f;
    if (!key || !f) return;
    var s = state.slides[findSlide(key)];
    if (!s) return;
    if (f === 'line') s.lines[+el.dataset.i] = el.value; else s[f] = el.value;
    if (s.type === 'questions') s.auto = false;
    save();
    if (f !== 'notes') refreshSlide(key);
  }
  function onEditClick(e) {
    var p = e.target.closest('.pv-tx p');
    if (p) {   /* click on text in the preview: jump to its field */
      var li = p.closest('.sed'), f = p.dataset.f, sel = f === 'line' ? '[data-f="line"][data-i="' + p.dataset.i + '"]' : '[data-f="' + f + '"]';
      var tgt = li && li.querySelector('.sed-fields ' + sel);
      if (tgt) { tgt.focus(); tgt.select && tgt.select(); }
      return;
    }
    var b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    var key = b.dataset.key, i = findSlide(key), s = state.slides[i], act = b.dataset.act;
    if (!s) return;
    if (act === 'up' || act === 'down') {
      var j = act === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= state.slides.length) return;
      state.slides.splice(j, 0, state.slides.splice(i, 1)[0]);
      save(); renderEdit();
      var li = $('sed-' + key), btn = li.querySelector('[data-act="' + act + '"]');
      if (btn.disabled) btn = li.querySelector('[data-act="' + (act === 'up' ? 'down' : 'up') + '"]');
      li.classList.add('is-moved');
      li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      btn.focus({ preventScroll: true });
    } else if (act === 'del') {
      lastDeleted = { slide: state.slides.splice(i, 1)[0], index: i };
      save(); renderEdit();
      var next = state.slides[Math.min(i, state.slides.length - 1)];
      if (next) $(next.key + '-h').focus(); else $('add-slide').focus();
      showToast();
    } else if (act === 'addline') {
      s.lines.push(''); if (s.type === 'questions') s.auto = false; save();
      var nl = rerenderSlide(key), tas = nl.querySelectorAll('[data-f="line"]');
      tas[tas.length - 1].focus();
    } else if (act === 'rmline') {
      var li2 = +b.dataset.i;
      s.lines.splice(li2, 1); if (s.type === 'questions') s.auto = false; save();
      var nl2 = rerenderSlide(key), rest = nl2.querySelectorAll('[data-f="line"]');
      (rest[Math.min(li2, rest.length - 1)] || nl2.querySelector('[data-act="addline"]')).focus();
    } else if (act === 'bankadd') {
      var q = BY_ID[b.dataset.sid].questions[+b.dataset.qi];
      s.lines = s.lines.filter(function (l) { return oneLine(l); }); s.lines.push(q); s.auto = false; s._bankOpen = true; save();
      var nl3 = rerenderSlide(key);
      var same = nl3.querySelector('[data-act="bankadd"][data-sid="' + b.dataset.sid + '"][data-qi="' + b.dataset.qi + '"]');
      if (same) same.focus();
    } else if (act === 'photo') {
      openPhoto(key);
    } else if (act === 'nophoto') {
      s.photo = null; save();
      rerenderSlide(key).querySelector('[data-act="photo"]').focus();
    }
  }
  function showToast() {
    var t = $('toast'); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; lastDeleted = null; }, 9000);
  }
  function undoDelete() {
    if (!lastDeleted) return;
    state.slides.splice(Math.min(lastDeleted.index, state.slides.length), 0, lastDeleted.slide);
    var key = lastDeleted.slide.key; lastDeleted = null; $('toast').hidden = true;
    save(); renderEdit(); $(key + '-h').focus();
  }

  /* ---------- photo dialog ---------- */
  function openPhoto(key) {
    var s = state.slides[findSlide(key)];
    dlg.key = key; dlg.pending = s.photo ? Object.assign({}, s.photo) : null;
    var mine = PHOTOS.filter(function (p) { return s.sid && p.session === s.sid; });
    var rest = PHOTOS.filter(function (p) { return mine.indexOf(p) < 0; });
    var ul = $('thumbs'); ul.textContent = '';
    var total = PHOTOS.length, k = 0;
    function add(p) {
      k++;
      var pressed = dlg.pending && dlg.pending.kind === 'album' && dlg.pending.id === p.id;
      ul.append(h('li', null, h('button', { type: 'button', class: 'thumb', 'data-id': p.id, 'aria-pressed': pressed ? 'true' : 'false',
        'aria-label': p.alt + ' · ' + fmt(T.ariaThumb, { n: k, total: total }) },
        h('img', { src: BASE + 'photos/' + p.id + '-t.jpg', alt: '', loading: 'lazy', decoding: 'async' }))));
    }
    function label(t) { ul.append(h('li', { class: 'thumbs-h', role: 'presentation' }, h('span', { text: t }))); }
    if (mine.length) label(T.photoMine);
    mine.forEach(add);
    if (mine.length && rest.length) label(T.photoRest);
    rest.forEach(add);
    $('up-err').hidden = true; $('up-prev').hidden = true; $('up-prev').textContent = ''; $('file-in').value = '';
    if (dlg.pending && dlg.pending.kind === 'device' && deviceUrls[dlg.pending.key]) showUpload(dlg.pending.key);
    selectTab(dlg.pending && dlg.pending.kind === 'device' ? 'device' : 'album', false);
    $('photo-dlg').showModal();
    var cur = ul.querySelector('[aria-pressed="true"]');
    (cur || ul.querySelector('.thumb') || $('tab-album')).focus();
  }
  function selectTab(which, focus) {
    ['album', 'device'].forEach(function (w) {
      var t = $('tab-' + w), on = w === which;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      $('panel-' + w).hidden = !on;
      if (on && focus) t.focus();
    });
    syncDone(which);
  }
  function syncDone(which) {
    var dev = which === 'device', ok = dlg.pending && (dev ? dlg.pending.kind === 'device' : dlg.pending.kind === 'album');
    $('photo-done').disabled = !ok;
  }
  function commitPhoto(p) {
    var s = state.slides[findSlide(dlg.key)];
    if (s) { s.photo = p; save(); }
    $('photo-dlg').close();
    var nl = s && rerenderSlide(dlg.key);
    if (nl) nl.querySelector('[data-act="photo"]').focus();
  }
  function showUpload(key) {
    var box = $('up-prev'); box.textContent = ''; box.hidden = false;
    box.append(h('img', { src: deviceUrls[key], alt: '' }));
  }
  function handleFile(file) {
    var err = $('up-err'); err.hidden = true;
    if (!file) return;
    var okType = /^image\/(jpeg|png)$/.test(file.type) || (!file.type && /\.(jpe?g|png)$/i.test(file.name));
    if (!okType) { err.textContent = T.photoErrFormat; err.hidden = false; return; }
    if (file.size > MAX_UPLOAD) { err.textContent = fmt(T.photoErrSize, { max: T.photoMax }); err.hidden = false; return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 2000, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function (blob) {
        if (!blob) { err.textContent = T.photoErrFormat; err.hidden = false; return; }
        var key = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        deviceBlobs[key] = blob; deviceUrls[key] = URL.createObjectURL(blob);
        idb.put(key, blob).catch(function () { /* kept in memory for this visit */ });
        dlg.pending = { kind: 'device', key: key, w: c.width, h: c.height };
        document.querySelectorAll('#thumbs [aria-pressed="true"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        showUpload(key);
        syncDone('device');
        $('photo-done').focus();
      }, 'image/jpeg', 0.9);
    };
    img.onerror = function () { URL.revokeObjectURL(url); err.textContent = T.photoErrFormat; err.hidden = false; };
    img.src = url;
  }
  function restoreDevicePhotos() {
    var jobs = state.slides.filter(function (s) { return s.photo && s.photo.kind === 'device'; }).map(function (s) {
      return idb.get(s.photo.key).then(function (b) {
        if (b) { deviceBlobs[s.photo.key] = b; deviceUrls[s.photo.key] = URL.createObjectURL(b); } else s.photo = null;
      }).catch(function () { s.photo = null; });
    });
    return Promise.all(jobs);
  }

  /* ---------- step 3: PowerPoint ---------- */
  function renderDownload() {
    var n = state.slides.length;
    $('dl-sum').textContent = n === 1 ? T.dlSumOne : fmt(T.dlSum, { n: n });
    var g = $('dl-grid'); g.textContent = '';
    var pvs = state.slides.map(function (s, i) {
      var pv = buildPreview(s, i + 1, true);
      g.append(h('li', { id: 'dl-' + s.key }, pv, h('span', { class: 'pv-cap', text: fmt(T.position, { n: i + 1, total: n }) + ' · ' + slideName(s) })));
      return pv;
    });
    loadLib().catch(function () { /* retried on download */ });
    var box = $('dl-check'); box.hidden = true; box.textContent = '';
    whenFonts(function () {
      var bad = [];
      state.slides.forEach(function (s, i) {
        var w = warningsFor(s, pvs[i]);
        s._fit = w.some(function (x) { return x.t === T.warnLong; }) ? fitScale(s, pvs[i]) : 1;
        $('dl-' + s.key).classList.toggle('is-warn', w.length > 0);
        if (w.length) bad.push({ s: s, i: i, w: w });
      });
      if (!bad.length) return;
      box.append(h('p', { class: 'dl-check-h' }, ico('warn'), h('span', { text: bad.length === 1 ? T.dlCheckOne : fmt(T.dlCheckMany, { n: bad.length }) })),
        h('ul', { role: 'list' }, bad.map(function (b) {
          return h('li', null, h('span', { class: 'dl-check-s', text: fmt(T.position, { n: b.i + 1, total: n }) + ' · ' + slideName(b.s) + ': ' }),
            h('span', { text: b.w.map(function (x) { return x.t; }).join(' ') + ' ' }),
            h('button', { type: 'button', class: 'link-btn', 'data-fix': b.s.key, text: T.dlCheckFix }));
        })),
        h('p', { class: 'dl-check-n', text: T.dlCheckNote }));
      box.hidden = false;
    });
  }
  /* the largest type scale (down to 60%) at which the text fits its box; applied to the preview and to the PowerPoint */
  function fitScale(s, pv) {
    var tx = pv.querySelector('.pv-tx'), inner = pv.querySelector('.pv-in'), ps = inner.querySelectorAll('p'), paras = paragraphsOf(s), k = 1;
    function apply(k) {
      paras.forEach(function (p, i) {
        var el = ps[i]; if (!el) return;
        el.style.fontSize = px(p.st.size * k); el.style.lineHeight = px(p.st.lh * k);
        el.style.marginBottom = px(i < paras.length - 1 ? (p.st.after || 0) * k : 0); el.style.marginTop = px((p.st.before || 0) * k);
      });
    }
    while (k > 0.6 && inner.offsetHeight > tx.offsetHeight + 1) { k = +(k - 0.04).toFixed(2); apply(k); }
    tx.classList.toggle('is-over', inner.offsetHeight > tx.offsetHeight + 1);
    return k;
  }
  function jumpTo(key) {
    var li = $('sed-' + key); if (!li) return;
    li.scrollIntoView({ block: 'start', behavior: 'smooth' });
    var f = li.querySelector('.sed-fields input, .sed-fields textarea');
    if (f) f.focus({ preventScroll: true });
    li.classList.remove('is-moved'); void li.offsetWidth; li.classList.add('is-moved');
  }
  function blobToDataUrl(b) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); });
  }
  function fetchDataUrl(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); }).then(blobToDataUrl); }
  function loadImg(src) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; });
  }
  /* center crop to the frame (same as object-fit:cover in the preview), 1.5x the frame for sharpness */
  function croppedPhoto(p, fw, fh) {
    var src = p.kind === 'album' ? BASE + 'photos/' + p.id + '.jpg' : deviceUrls[p.key];
    if (!src) return Promise.resolve(null);
    return loadImg(src).then(function (img) {
      var W = Math.round(fw * 1.5), H = Math.round(fh * 1.5), c = document.createElement('canvas');
      c.width = W; c.height = H;
      var k = Math.max(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      c.getContext('2d').drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      return c.toDataURL('image/jpeg', 0.86);
    });
  }
  function inch(v) { return +(v / 144).toFixed(4); }
  function buildDeck() {
    var pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';            // 13.333 x 7.5 in = 1920 x 1080 at 144 px/in
    pptx.rtlMode = true;
    pptx.title = oneLine((state.slides.filter(function (s) { return s.type === 'cover'; })[0] || {}).title) || T.coverTitle;
    pptx.company = 'אדוות';
    pptx.theme = { headFontFace: 'Heebo', bodyFontFace: 'Heebo' };
    var bgs = {};
    return Promise.all(['cover', 'card', 'list'].map(function (k) {
      return fetchDataUrl(BASE + 'bg-' + k + '.jpg').then(function (d) { bgs[k] = d; });
    })).then(function () {
      var chain = Promise.resolve();
      state.slides.forEach(function (s) {
        chain = chain.then(function () {
          var lay = layoutOf(s), g = GEOM[lay], slide = pptx.addSlide();
          slide.background = { data: bgs[lay], path: 'bg-' + lay + '.jpg' };   // path only names the media file (.jpeg); the data is embedded
          var photo = lay === 'card' ? croppedPhoto(s.photo, g.ph.w, g.ph.h) : Promise.resolve(null);
          return photo.then(function (d) {
            if (d) slide.addImage({ data: d, x: inch(g.ph.x), y: inch(g.ph.y), w: inch(g.ph.w), h: inch(g.ph.h), altText: altOf(s.photo) });
            var paras = paragraphsOf(s), k = s._fit || 1;
            if (paras.length) {
              slide.addText(paras.map(function (p, i) {
                var last = i === paras.length - 1, o = {
                  /* rtlMode per run: PptxGenJS 3.12 writes <a:pPr rtl="1"> only from the run options, not the box options */
                  rtlMode: true, lang: 'he-IL', align: 'right',
                  fontSize: +(p.st.size * k / 2).toFixed(1), bold: !!p.st.bold, color: p.st.color, lineSpacing: +(p.st.lh * k / 2).toFixed(1),
                  paraSpaceAfter: last ? 0 : (p.st.after || 0) * k / 2, paraSpaceBefore: (p.st.before || 0) * k / 2, breakLine: !last
                };
                if (p.url) o.hyperlink = { url: p.url };
                return { text: p.text, options: o };
              }), { x: inch(g.tx.x), y: inch(g.tx.y), w: inch(g.tx.w), h: inch(g.tx.h), margin: 0, valign: g.tx.valign || 'top',
                align: 'right', rtlMode: true, lang: 'he-IL', fontFace: 'Heebo', fit: 'none', wrap: true });
            }
            var notes = String(s.notes || '').trim();
            if (notes) slide.addNotes(notes);
          });
        });
      });
      return chain;
    }).then(function () { return pptx.writeFile({ fileName: T.filename }); });
  }
  /* the PowerPoint library (~470KB) loads only when step 3 opens */
  var libP = null;
  function loadLib() {
    if (window.PptxGenJS) return Promise.resolve();
    if (!libP) libP = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = BASE + 'vendor/pptxgen-3.12.0.bundle.js';
      sc.onload = function () { res(); }; sc.onerror = function () { libP = null; rej(new Error('pptxgen')); };
      document.head.append(sc);
    });
    return libP;
  }
  var busy = false;
  function download() {
    if (busy) return;
    var st = $('dl-status'), btn = $('dl-btn');
    busy = true; btn.setAttribute('aria-disabled', 'true');
    st.textContent = ''; st.append(h('span', { class: 'busy' }, h('span', { class: 'spin', 'aria-hidden': 'true' }), T.dlProgress));
    loadLib().then(buildDeck).then(function () {
      st.textContent = '';
      st.append(h('p', { class: 'ok' }, fmt(T.dlDone, { file: '' }), h('bdi', { class: 'fname', text: T.filename })), h('p', { text: T.dlDoneHint }));
    }).catch(function (e) {
      if (window.console) console.error(e);
      st.textContent = ''; st.append(h('p', { class: 'dm-err', text: T.dlError }));
    }).then(function () { busy = false; btn.removeAttribute('aria-disabled'); });
  }

  /* ---------- reset ---------- */
  function resetDraft() {
    try { localStorage.removeItem(LS_KEY); } catch (e) { }
    idb.clear().catch(function () { });
    Object.keys(deviceUrls).forEach(function (k) { URL.revokeObjectURL(deviceUrls[k]); });
    deviceUrls = {}; deviceBlobs = {};
    state = fresh(); $('restored').hidden = true;
    $('reset-dlg').close();
    go(1);
  }

  /* ---------- wire up ---------- */
  function wire() {
    document.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') === 'true' && b.classList.contains('step-btn')) return; go(+b.dataset.go); });
    });
    $('to-edit').addEventListener('click', function () { go(2); });
    $('sel-days').addEventListener('change', function (e) {
      if (e.target.type !== 'checkbox') return;
      var ids = state.selected.slice(), id = e.target.value, at = ids.indexOf(id);
      if (e.target.checked && at < 0) ids.push(id); if (!e.target.checked && at > -1) ids.splice(at, 1);
      setSelected(ids);
    });
    $('sel-all').addEventListener('click', function () { setSelected(DATA.sessions.map(function (s) { return s.id; })); renderSelect(); });
    $('sel-clear').addEventListener('click', function () { setSelected([]); renderSelect(); });
    document.querySelectorAll('[data-extra]').forEach(function (c) {
      c.addEventListener('change', function () {
        setExtra(c.dataset.extra, c.checked); save(); renderEdit();
        var s = state.slides.filter(function (x) { return x.type === c.dataset.extra; })[0];
        if (s) $('sed-' + s.key).classList.add('is-moved');
      });
    });
    var list = $('slides');
    list.addEventListener('input', onEditInput);
    list.addEventListener('click', onEditClick);
    $('add-slide').addEventListener('click', function () {
      var s = extraSlide('blank'); state.slides.push(s); save(); renderEdit();
      var li = $('sed-' + s.key); li.classList.add('is-moved'); li.scrollIntoView({ block: 'center', behavior: 'smooth' });
      li.querySelector('[data-f="title"]').focus({ preventScroll: true });
    });
    $('toast-undo').addEventListener('click', undoDelete);
    $('ovw').addEventListener('click', function (e) {
      var a = e.target.closest('[data-jump]'); if (!a) return;
      e.preventDefault(); jumpTo(a.dataset.jump);
    });
    $('dl-check').addEventListener('click', function (e) {
      var b = e.target.closest('[data-fix]'); if (!b) return;
      var key = b.dataset.fix; go(2, false); whenFonts(function () { jumpTo(key); });
    });
    $('dl-btn').addEventListener('click', download);

    /* photo dialog */
    var pd = $('photo-dlg');
    pd.querySelector('[data-close]').addEventListener('click', function () { pd.close(); });
    pd.addEventListener('close', function () { var li = dlg.key && $('sed-' + dlg.key); var b = li && li.querySelector('[data-act="photo"]'); if (b && document.activeElement === document.body) b.focus(); });
    $('thumbs').addEventListener('click', function (e) {
      var b = e.target.closest('.thumb'); if (!b) return;
      dlg.pending = { kind: 'album', id: b.dataset.id };
      $('thumbs').querySelectorAll('.thumb').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      syncDone('album');
    });
    $('thumbs').addEventListener('dblclick', function (e) { if (e.target.closest('.thumb')) commitPhoto(dlg.pending); });
    $('tab-album').addEventListener('click', function () { selectTab('album', true); });
    $('tab-device').addEventListener('click', function () { selectTab('device', true); });
    document.querySelector('.tabs').addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
      e.preventDefault();
      var dev = $('tab-device').getAttribute('aria-selected') === 'true';
      selectTab(e.key === 'Home' ? 'album' : e.key === 'End' ? 'device' : (dev ? 'album' : 'device'), true);
    });
    $('file-in').addEventListener('change', function () { handleFile(this.files && this.files[0]); });
    var drop = $('drop');
    ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); handleFile(e.dataTransfer.files && e.dataTransfer.files[0]); });
    $('photo-none').addEventListener('click', function () { commitPhoto(null); });
    $('photo-done').addEventListener('click', function () { commitPhoto(dlg.pending); });

    /* reset */
    var rd = $('reset-dlg');
    $('reset-open').addEventListener('click', function () { rd.showModal(); });
    rd.querySelector('[data-close]').addEventListener('click', function () { rd.close(); });
    rd.addEventListener('close', function () { if (document.activeElement === document.body) $('reset-open').focus(); });
    $('reset-yes').addEventListener('click', resetDraft);
  }

  function start() {
    Promise.all([
      fetch(BASE + 'deck-data.json').then(function (r) { return r.json(); }),
      fetch(BASE + 'photos.json').then(function (r) { return r.json(); })
    ]).then(function (res) {
      DATA = res[0]; PHOTOS = res[1];
      DATA.sessions.forEach(function (s) { BY_ID[s.id] = s; });
      PHOTOS.forEach(function (p) { PHOTO_BY_ID[p.id] = p; });
      var saved = loadDraft();
      state = saved || fresh();
      state.selected = state.selected.filter(function (id) { return BY_ID[id]; });
      state.slides = state.slides.filter(function (s) { return s.type !== 'session' || BY_ID[s.sid]; });
      if (!canGo(state.step)) state.step = 1;
      wire();
      return restoreDevicePhotos().then(function () {
        if (saved && (saved.selected.length || saved.slides.length)) { $('restored').textContent = T.restored; $('restored').hidden = false; }
        render();
      });
    }).catch(function (e) {
      if (window.console) console.error(e);
      var m = $('restored'); m.className = 'container dm-err'; m.textContent = T.loadError; m.hidden = false;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
