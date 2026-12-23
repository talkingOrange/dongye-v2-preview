/* 동예번쩍 2.0 — 임시 체험판 (정적 미리보기, localStorage 전용) */
(() => {
  'use strict';

  // ---------- 날짜/포맷 도우미 ----------
  const STORE = 'dongye-v2-preview-v1';
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const TODAY = startOfDay(new Date());
  const TODAY_STR = ymd(TODAY);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  const dowMon0 = (d) => (d.getDay() + 6) % 7;
  const TODAY_DOW = dowMon0(TODAY);
  const START_DATE = new Date(2024, 9, 1);
  const DDAY = Math.floor((TODAY - START_DATE) / 86400000) + 1;
  const WEEK_DATES = (() => { const mon = addDays(TODAY, -TODAY_DOW); return DAYS.map((_, i) => addDays(mon, i)); })();
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wonFull = (n) => `${Math.round(Number(n) || 0).toLocaleString('ko-KR')}원`;
  function wonShort(n) {
    n = Math.round(Number(n) || 0);
    const sign = n < 0 ? '-' : ''; n = Math.abs(n);
    if (n >= 10000) {
      const man = Math.floor(n / 10000), rest = n % 10000;
      return rest === 0 ? `${sign}${man.toLocaleString('ko-KR')}만원` : `${sign}${man.toLocaleString('ko-KR')}만 ${rest.toLocaleString('ko-KR')}원`;
    }
    return `${sign}${n.toLocaleString('ko-KR')}원`;
  }
  const timeToMin = (t) => { const [h, m] = String(t || '09:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const durLabel = (d) => (d === 30 ? '30분' : d === 60 ? '1시간' : d === 90 ? '1시간 30분' : d === 120 ? '2시간' : `${d}분`);

  // ---------- 작은 SVG 아이콘 ----------
  const ICON = {
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10.5a6 6 0 0 1 12 0c0 4 1.6 5.6 2.3 6.4H3.7c.7-.8 2.3-2.4 2.3-6.4Z"/><path d="M10 20a2.1 2.1 0 0 0 4 0"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-2.6-1.5L14.4 3h-4.8l-.3 2.4a7.6 7.6 0 0 0-2.6 1.5l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3l-1.7 1.3 1.8 3.1 2-.8a7.6 7.6 0 0 0 2.6 1.5l.3 2.4h4.8l.3-2.4a7.6 7.6 0 0 0 2.6-1.5l2 .8 1.8-3.1Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.6 16.2 3.2 13.2 3.2 9.7A4.9 4.9 0 0 1 12 6.9a4.9 4.9 0 0 1 8.8 2.8c0 3.5-2.4 6.5-8.8 10.8Z" fill="currentColor"/></svg>',
    clock: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 1.8"/></svg>',
    coin: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="10" cy="7" rx="6.6" ry="3.2"/><path d="M3.4 7v5c0 1.8 3 3.2 6.6 3.2 1 0 2-.1 2.9-.3"/><path d="M3.4 12v5c0 1.8 3 3.2 6.6 3.2"/><circle cx="17" cy="15.5" r="4.3"/><path d="M17 13.7v3.6M15.5 15h3"/></svg>',
    camera: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5h3l1.5-2.4h8L17.5 8.5h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.6" r="3.4"/></svg>',
    pin: '<svg class="pin" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a7.2 7.2 0 0 0-7.2 7.2c0 5.2 7.2 12 7.2 12s7.2-6.8 7.2-12A7.2 7.2 0 0 0 12 2.5Zm0 9.8a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    bag: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1.2 11a1.5 1.5 0 0 1-1.5 1.6H5.3A1.5 1.5 0 0 1 3.8 19Z"/><path d="M8.5 8V6.6a3.5 3.5 0 0 1 7 0V8"/><path d="M9.3 12.3c.6.9 1.5 1.3 2.7 1.3s2.1-.4 2.7-1.3"/></svg>',
  };

  const COUPLE_MINI = `<svg viewBox="0 0 62 36" aria-hidden="true">
    <path d="M6 36c0-9 4-15 10-15s10 6 10 15Z" fill="#B7D3EA"/>
    <circle cx="16" cy="15" r="9.5" fill="#FFE2CF"/>
    <path d="M6.5 14c.7-6.2 4.4-9.6 9.5-9.6s8.8 3.4 9.5 9.6c-2.4-3-5.6-4.4-9.5-4.4S8.9 11 6.5 14Z" fill="#6B4E3D"/>
    <circle cx="12.7" cy="16.2" r="1.2" fill="#5B4336"/><circle cx="19.3" cy="16.2" r="1.2" fill="#5B4336"/>
    <path d="M14 19.3c1.2 1.2 3.2 1.2 4.4 0" fill="none" stroke="#C07662" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M30 36c0-8.6 4-14.4 9.6-14.4S49.2 27.4 49.2 36Z" fill="#F6C9C9"/>
    <path d="M42 12c3 3 3.6 8 2.4 14h-4.6c1-5 .8-9.6-.8-13Z" fill="#7A5340"/>
    <path d="M49 12c3 3 3.6 8 2.4 14h-3.2c.6-5 .2-9.8-1.6-13Z" fill="#7A5340"/>
    <circle cx="39.6" cy="15.6" r="9.3" fill="#FFE3D2"/>
    <path d="M30.3 14.6c.7-6 4.3-9.4 9.3-9.4s8.6 3.4 9.3 9.4c-2.4-2.9-5.5-4.3-9.3-4.3s-6.9 1.4-9.3 4.3Z" fill="#7A5340"/>
    <circle cx="36.3" cy="16.8" r="1.15" fill="#5B4336"/><circle cx="42.8" cy="16.8" r="1.15" fill="#5B4336"/>
    <path d="M37.6 19.8c1.1 1.1 3 1.1 4.1 0" fill="none" stroke="#C07662" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;

  // wings + envelope (쪽지)
  const WING_MAIL = (cls = '') => `<svg class="${cls}" viewBox="0 0 170 120" aria-hidden="true">
    <g transform="translate(-1 22) scale(.62)"><path d="M62 26C50 6 22 0 2 16c12 1 20 8 25 16-9-1-16 3-19 9 13-3 24-1 33 5 8 5 17 2 21-5Z" fill="#FFFFFF" stroke="#EFD5DD" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 23c9 3 18 9 24 16M22 40c9 0 19 3 27 9" stroke="#F2DEE4" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(171 22) scale(-.62 .62)"><path d="M62 26C50 6 22 0 2 16c12 1 20 8 25 16-9-1-16 3-19 9 13-3 24-1 33 5 8 5 17 2 21-5Z" fill="#FFFFFF" stroke="#EFD5DD" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 23c9 3 18 9 24 16M22 40c9 0 19 3 27 9" stroke="#F2DEE4" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(37 22) scale(.565)">
      <rect x="3" y="6" width="164" height="104" rx="13" fill="#FBD8E1" stroke="#F3C2D1" stroke-width="2.6"/>
      <path d="M4 17 85 68 166 17" fill="none" stroke="#F3C2D1" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M4 108 62 70M166 108 108 70" fill="none" stroke="#F3C2D1" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="85" cy="66" r="19" fill="#E96A85"/>
      <path d="M85 76c-7.4-5.2-11-8.8-11-13 0-2.9 2.2-5.1 5-5.1 2.3 0 4.2 1.4 6 3.8 1.8-2.4 3.7-3.8 6-3.8 2.8 0 5 2.2 5 5.1 0 4.2-3.6 7.8-11 13Z" fill="#FFFFFF"/>
    </g>
  </svg>`;

  function memorySvg() {
    return `<svg viewBox="0 0 300 200" aria-hidden="true">
      <defs><linearGradient id="memBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE5D6"/><stop offset="1" stop-color="#F8D5C2"/></linearGradient></defs>
      <rect width="300" height="200" fill="url(#memBg)"/>
      <g fill="#EBB68F" opacity=".85"><circle cx="32" cy="118" r="24"/><circle cx="58" cy="132" r="16"/><circle cx="268" cy="116" r="26"/><circle cx="242" cy="132" r="16"/></g>
      <rect x="0" y="148" width="300" height="52" fill="#FFF6EC"/>
      <path d="M0 148q40-12 80 0t80 0 80 0 60 0v10H0Z" fill="#FDEEE1"/>
      <g fill="#FFFFFF" opacity=".9"><circle cx="28" cy="30" r="3"/><circle cx="70" cy="52" r="2.2"/><circle cx="112" cy="22" r="2.6"/><circle cx="238" cy="34" r="3"/><circle cx="272" cy="62" r="2.2"/><circle cx="196" cy="24" r="2.4"/><circle cx="150" cy="40" r="2"/><circle cx="44" cy="78" r="2.2"/><circle cx="258" cy="96" r="2.6"/></g>
      <g>
        <circle cx="116" cy="97" r="27" fill="#FFE2CF"/>
        <path d="M89 94c1-19 15-31 29-31 14 0 26 11 28 29-7-8-16-12-27-12-11 0-22 5-30 14Z" fill="#6B4E3D"/>
        <circle cx="106" cy="100" r="2.4" fill="#5B4336"/><circle cx="126" cy="100" r="2.4" fill="#5B4336"/>
        <path d="M110 110c3 3.4 9 3.4 12 0" fill="none" stroke="#B5745E" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="99" cy="107" r="3.6" fill="#FFB5A6" opacity=".7"/><circle cx="133" cy="107" r="3.6" fill="#FFB5A6" opacity=".7"/>
        <path d="M78 200c0-42 14-70 38-70s38 28 38 70Z" fill="#B98A66"/>
        <path d="M96 134c8 9 32 9 40 0l-4 14c-8 5-24 5-32 0Z" fill="#E9A76C"/>
      </g>
      <g>
        <path d="M198 92c6 14 6 30 1 46h-30c6-16 8-32 4-46Z" fill="#7A5340"/>
        <circle cx="186" cy="99" r="26" fill="#FFE3D2"/>
        <path d="M160 97c1-19 13-31 27-31 15 0 26 12 27 31-7-9-16-13-27-13-11 0-20 4-27 13Z" fill="#7A5340"/>
        <circle cx="176.5" cy="102" r="2.3" fill="#5B4336"/><circle cx="195.5" cy="102" r="2.3" fill="#5B4336"/>
        <path d="M180.5 111.5c3 3.2 9 3.2 12 0" fill="none" stroke="#C07662" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="169.5" cy="109" r="3.4" fill="#FFB5A6" opacity=".7"/><circle cx="202.5" cy="109" r="3.4" fill="#FFB5A6" opacity=".7"/>
        <path d="M150 200c0-40 14-66 36-66s36 26 36 66Z" fill="#ECD5BA"/>
        <path d="M168 136c8 8 28 8 36 0l-4 13c-8 5-20 5-28 0Z" fill="#F29385"/>
      </g>
      <path d="M150 66c-7-5-10.5-8.5-10.5-12.6 0-2.8 2.1-4.9 4.8-4.9 2.2 0 4 1.3 5.7 3.6 1.7-2.3 3.5-3.6 5.7-3.6 2.7 0 4.8 2.1 4.8 4.9 0 4.1-3.5 7.6-10.5 12.6Z" fill="#F27E6C"/>
      <g transform="translate(120 168)">
        <rect x="0" y="4" width="26" height="20" rx="4" fill="#FFFDF9" stroke="#E8C9B4" stroke-width="2"/>
        <rect x="34" y="4" width="26" height="20" rx="4" fill="#FFFDF9" stroke="#E8C9B4" stroke-width="2"/>
        <path d="M6 0c2-3 2-5 0-8M13 0c2-3 2-5 0-8M40 0c2-3 2-5 0-8M47 0c2-3 2-5 0-8" fill="none" stroke="#E3C4AE" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // ---------- 기본(체험용) 데이터 ----------
  function defaultState() {
    const t = TODAY;
    const d = (n) => ymd(addDays(t, n));
    const others = [
      [0, '09:30', 60, '주간 회의', '💼', 'sky'],
      [1, '19:00', 90, '요리 교실', '🍳', 'lav'],
      [3, '12:30', 60, '점심 약속', '🍱', 'mint'],
      [4, '18:30', 120, '퇴근 후 약속', '🥂', 'pink'],
      [5, '11:00', 120, '브런치 데이트', '🥐', 'pink'],
      [6, '15:00', 90, '공원 산책', '🌿', 'mint'],
    ].filter(([day]) => day !== TODAY_DOW)
      .map(([day, start, dur, title, icon, theme], i) => ({ id: `t${i + 10}`, day, start, dur, title, icon, theme }));
    return {
      v: 1,
      cards: [
        { id: 'c1', name: '예원 카드', owner: '예원', theme: 'pink', target: 700000, benefitCap: 30000, billDay: 14 },
        { id: 'c2', name: '동주 카드', owner: '동주', theme: 'sky', target: 1000000, benefitCap: 50000, billDay: 25 },
      ],
      expenses: [
        { id: 'e8', title: '제주 항공권', amount: 550000, place: '제주공항', icon: '✈️', cardId: 'c2', date: d(-1) },
        { id: 'e7', title: '겨울 패딩', amount: 249000, place: '무신사', icon: '👕', cardId: 'c1', date: d(-2) },
        { id: 'e6', title: '크리스마스 선물', amount: 193000, place: '백화점', icon: '🎁', cardId: 'c1', date: d(-3) },
        { id: 'e5', title: '데이트 외식', amount: 138000, place: '파스타집', icon: '🍝', cardId: 'c1', date: d(-4) },
        { id: 'e4', title: '마트 장보기', amount: 86500, place: '이마트', icon: '🛒', cardId: 'c2', date: d(-5) },
        { id: 'e3', title: '카페', amount: 11500, place: '커피숍', icon: '☕', cardId: 'c1', date: d(-6) },
        { id: 'e2', title: '영화 데이트', amount: 30000, place: 'CGV', icon: '🎬', cardId: 'c2', date: d(-7) },
        { id: 'e1', title: '순대국밥', amount: 22000, place: '단골식당', icon: '🍜', cardId: 'c1', date: d(-8) },
      ],
      fixed: [
        { id: 'f1', title: '데이트 통장 이체', amount: 300000, day: 1, paid: true },
        { id: 'f2', title: '통신비', amount: 55000, day: 15, paid: true },
        { id: 'f3', title: '넷플릭스', amount: 13500, day: 8, paid: true },
        { id: 'f4', title: '헬스장', amount: 49000, day: 20, paid: false },
      ],
      timetable: [
        { id: 't1', day: TODAY_DOW, start: '14:00', dur: 60, title: '치과', icon: '🦷', theme: 'mint' },
        { id: 't2', day: TODAY_DOW, start: '19:30', dur: 90, title: '저녁 데이트', icon: '❤️', theme: 'pink' },
        ...others,
      ],
      todos: [
        { id: 'td1', text: '충전기 챙기기', done: true },
        { id: 'td2', text: '크리스마스 선물 고르기', done: false },
        { id: 'td3', text: '카드값 확인하기', done: false },
        { id: 'td4', text: '동주 생일 선물 아이디어 적기', done: false },
      ],
      events: [
        { id: 'ev1', date: d(-12), title: '영화 데이트', kind: 'date' },
        { id: 'ev2', date: d(-5), title: '겨울 카페 데이트', kind: 'date' },
        { id: 'ev3', date: d(2), title: '크리스마스 데이트', kind: 'anniv' },
        { id: 'ev4', date: d(7), title: '연말 카운트다운', kind: 'plan' },
        { id: 'ev5', date: d(9), title: '새해 첫 해돋이', kind: 'plan' },
      ],
      wishes: {
        together: [
          { id: 'w1', text: '제주 한 달 살기', done: false },
          { id: 'w2', text: '같이 러닝 100km', done: true },
          { id: 'w3', text: '동네 맛집 20곳 도장깨기', done: false },
        ],
        dongju: [
          { id: 'w4', text: '자격증 취득', done: false },
          { id: 'w5', text: '주 3회 운동', done: true },
          { id: 'w6', text: '여행 적금 300만원', done: false },
        ],
        yewon: [
          { id: 'w7', text: '도자기 원데이 클래스', done: false },
          { id: 'w8', text: '수영 배우기', done: false },
          { id: 'w9', text: '외모 관리', done: true },
        ],
      },
      notes: [],
      notifs: [
        { icon: '🔔', title: '오늘 일정이 2개 있어요', sub: '14:00 치과 · 19:30 저녁 데이트', when: '오늘 08:00' },
        { icon: '🌸', title: '생리 예정일이 9일 남았어요', sub: '예정일 1월 1일', when: '어제' },
        { icon: '💌', title: '동주가 쪽지를 보냈어요', sub: '"오늘도 수고했어!"', when: '12/21' },
        { icon: '🎉', title: '데이트 기록 164일 달성', sub: '다녀온 곳 244곳 · 여행 9회', when: '12/20' },
      ],
      vgPos: {},
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const s = JSON.parse(raw);
        return { ...base, ...s, wishes: { ...base.wishes, ...(s.wishes || {}) }, vgPos: s.vgPos || {} };
      }
    } catch (e) { /* 무시하고 새로 시작 */ }
    try { localStorage.setItem(STORE, JSON.stringify(base)); } catch (e) {}
    return base;
  }
  let S = loadState();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };

  const UI = {
    tab: 'home',
    planPill: 'calendar',
    moneyPill: 'ledger',
    calMonth: new Date(TODAY.getFullYear(), TODAY.getMonth(), 1),
    calSel: TODAY_STR,
    evKind: 'date',
    ttDay: TODAY_DOW,
    goalTab: 'together',
    mapFilter: 'all',
    mapSel: 'p1',
    pickedIcon: '🍜',
    pickedTheme: 'pink',
    sheet: null,
  };

  // ---------- 계산 ----------
  const totalSpent = () => S.expenses.reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const spentByCard = (id) => S.expenses.filter((e) => e.cardId === id).reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const totalBudget = () => S.cards.reduce((a, c) => a + (Number(c.target) || 0), 0);
  const cardName = (id) => (S.cards.find((c) => c.id === id) || {}).name || '카드 없음';
  const blocksOf = (day) => S.timetable.filter((b) => b.day === day).sort((a, b) => timeToMin(a.start) - timeToMin(b.start));

  // ---------- 공통 조각 ----------
  const headActions = () => `
    <button class="icon-btn" data-act="bell" aria-label="최근 알림">${ICON.bell}<span class="dot"></span></button>
    <button class="icon-btn" data-act="info" aria-label="체험 안내">${ICON.gear}</button>`;

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- 홈 ----------
  function renderHome() {
    const blocks = blocksOf(TODAY_DOW);
    const spent = totalSpent(), budget = totalBudget(), left = budget - spent;
    const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    const el = document.getElementById('screen-home');
    el.innerHTML = `
      <header class="app-head">
        <div class="brand">동예번쩍 <span class="dday">${ICON.heart}D+${DDAY}</span></div>
        <div class="head-actions">${headActions()}</div>
      </header>

      <section class="card tap card-pink" data-act="go" data-tab="plan" data-pill="timetable" role="button" tabindex="0">
        <h2 class="card-title">${ICON.clock}오늘의 일정 · 시간표</h2>
        ${blocks.length ? `<div class="timeline">${blocks.map((b) => `
          <div class="tl-row"><span class="tl-dot"></span><span class="tl-time">${esc(b.start)}</span><span class="tl-ico">${b.icon || '📌'}</span><span class="tl-title">${esc(b.title)}</span></div>`).join('')}</div>`
          : '<p class="empty">오늘은 여유로운 날이에요 🌿</p>'}
      </section>

      <section class="card tap card-mint" data-act="go" data-tab="money" role="button" tabindex="0">
        <h2 class="card-title">${ICON.coin}이번 달 머니</h2>
        <div class="money-left">${left >= 0 ? `남은 예산 <b>${wonShort(left)}</b>` : `예산 초과 <b class="over">${wonShort(-left)}</b>`} · 카드 ${S.cards.length}장</div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="money-sub">총 ${wonShort(budget)} 중 ${left >= 0 ? `${wonShort(left)} 남음` : `${wonShort(-left)} 초과`}</div>
      </section>

      <button type="button" class="nudge-strip" data-act="note">
        <span class="ne">${WING_MAIL()}</span>
        <span class="nudge-txt">동주에게 쪽지 보내기</span>
        <span class="chev">›</span>
      </button>

      <section class="card mem-card">
        <h2 class="card-title">${ICON.camera}작년 오늘의 추억</h2>
        <figure class="polaroid">${memorySvg()}<figcaption>2025.12.23 · 겨울 카페 데이트 ☕</figcaption></figure>
      </section>`;
  }

  // ---------- 플랜 ----------
  function renderPlan() {
    const el = document.getElementById('screen-plan');
    const pills = [['calendar', '캘린더'], ['timetable', '시간표'], ['todo', '할 일'], ['cycle', '생리주기']];
    el.innerHTML = `
      <header class="app-head">
        <h1 class="page-title">플랜</h1>
        <div class="head-actions">${headActions()}</div>
      </header>
      <div class="pills" role="tablist">
        ${pills.map(([k, l]) => `<button type="button" class="pill ${UI.planPill === k ? 'on' : ''}" data-act="plan-pill" data-pill="${k}">${l}</button>`).join('')}
      </div>
      <div class="plan-body">${UI.planPill === 'calendar' ? calBody() : UI.planPill === 'timetable' ? ttBody() : UI.planPill === 'todo' ? todoBody() : cycleBody()}</div>`;
  }

  function calBody() {
    const y = UI.calMonth.getFullYear(), m = UI.calMonth.getMonth();
    const startPad = new Date(y, m, 1).getDay();
    const daysIn = new Date(y, m + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < startPad; i++) cells += '<span class="cal-cell empty"></span>';
    for (let d = 1; d <= daysIn; d++) {
      const ds = `${y}-${pad(m + 1)}-${pad(d)}`;
      const wd = new Date(y, m, d).getDay();
      const evs = S.events.filter((e) => e.date === ds);
      const cls = ['cal-cell', ds === TODAY_STR ? 'today' : '', ds === UI.calSel ? 'sel' : '', wd === 0 ? 'sun' : '', wd === 6 ? 'sat' : ''].join(' ');
      cells += `<button type="button" class="${cls}" data-act="cal-day" data-date="${ds}"><span>${d}</span><span class="dots">${evs.slice(0, 3).map((e) => `<i class="ev-dot ${e.kind}"></i>`).join('')}</span></button>`;
    }
    const sel = new Date(`${UI.calSel}T00:00:00`);
    const selEvs = S.events.filter((e) => e.date === UI.calSel);
    const kinds = [['date', '데이트'], ['anniv', '기념일'], ['plan', '일정']];
    return `
      <section class="card cal-card">
        <div class="cal-head">
          <button type="button" class="cal-nav" data-act="cal-prev" aria-label="이전 달">‹</button>
          <b>${y}년 ${m + 1}월</b>
          <button type="button" class="cal-nav" data-act="cal-next" aria-label="다음 달">›</button>
        </div>
        <div class="cal-grid cal-dow"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>
        <div class="cal-grid">${cells}</div>
      </section>
      <section class="card day-card">
        <h3>${sel.getMonth() + 1}월 ${sel.getDate()}일 (${DAYS[dowMon0(sel)]}) ${UI.calSel === TODAY_STR ? '· 오늘' : ''}</h3>
        ${selEvs.length ? selEvs.map((e) => `
          <div class="day-ev"><span class="ev-kind-label ${e.kind}">${({ date: '데이트', anniv: '기념일', plan: '일정' })[e.kind] || '일정'}</span><span class="t">${esc(e.title)}</span><button type="button" class="xbtn" data-act="ev-del" data-id="${e.id}" aria-label="일정 삭제">✕</button></div>`).join('')
          : '<p class="empty">아직 일정이 없어요. 아래에서 추가해 보세요!</p>'}
        <div class="add-row">
          <input id="ev-input" maxlength="40" placeholder="예: 저녁 데이트">
          <button type="button" class="add-btn" data-act="ev-add">추가</button>
        </div>
        <div class="kind-chips">
          ${kinds.map(([k, l]) => `<button type="button" class="kchip ${UI.evKind === k ? 'on' : ''}" data-act="ev-kind" data-kind="${k}">${l}</button>`).join('')}
        </div>
      </section>`;
  }

  function ttBody() {
    const H0 = 8, H1 = 23, PH = 52;
    const blocks = blocksOf(UI.ttDay);
    let rows = '';
    for (let h = H0; h <= H1; h++) rows += `<div class="tt-row"><span>${pad(h)}:00</span><i></i></div>`;
    const bl = blocks.map((b) => {
      const top = Math.max(0, ((timeToMin(b.start) - H0 * 60) / 60) * PH);
      const h = Math.max(30, (b.dur / 60) * PH - 4);
      return `<button type="button" class="tt-block ${b.theme || 'pink'}" data-act="tt-edit" data-id="${b.id}" style="top:${top}px;height:${h}px"><b>${b.icon || '📌'} ${esc(b.title)}</b><small>${esc(b.start)} · ${durLabel(b.dur)}</small></button>`;
    }).join('');
    const d = WEEK_DATES[UI.ttDay];
    return `
      <div class="day-tabs">
        ${DAYS.map((dd, i) => `<button type="button" class="day-tab ${i === UI.ttDay ? 'on' : ''} ${i === TODAY_DOW ? 'today' : ''}" data-act="tt-day" data-day="${i}">${dd}<small>${WEEK_DATES[i].getDate()}</small>${i === TODAY_DOW ? '<i>오늘</i>' : ''}</button>`).join('')}
      </div>
      <section class="card tt-card">
        <div class="tt-head"><b>${d.getMonth() + 1}월 ${d.getDate()}일 (${DAYS[UI.ttDay]}) 시간표</b><button type="button" class="mini-add" data-act="tt-add">＋ 일정 추가</button></div>
        <div class="tt-grid" style="height:${(H1 - H0 + 1) * PH}px">${rows}${bl}</div>
      </section>`;
  }

  function todoBody() {
    const done = S.todos.filter((t) => t.done).length;
    const pct = S.todos.length ? Math.round((done / S.todos.length) * 100) : 0;
    return `
      <section class="card todo-card">
        <div class="todo-top">
          <small>체험용 할 일 목록</small>
          <b>${done} / ${S.todos.length} 완료</b>
          <div class="bar mint"><i style="width:${pct}%"></i></div>
        </div>
        <ul class="todo-list">
          ${S.todos.length ? S.todos.map((t) => `<li class="${t.done ? 'done' : ''}">
            <button type="button" class="chk ${t.done ? 'on' : ''}" data-act="todo-toggle" data-id="${t.id}" aria-label="완료 체크">${ICON.check}</button>
            <span>${esc(t.text)}</span>
            <button type="button" class="xbtn" data-act="todo-del" data-id="${t.id}" aria-label="삭제">✕</button>
          </li>`).join('') : '<li><span class="empty">할 일을 추가해 보세요!</span></li>'}
        </ul>
        <div class="add-row">
          <input id="todo-input" maxlength="60" placeholder="새 할 일을 적어 주세요">
          <button type="button" class="add-btn" data-act="todo-add">추가</button>
        </div>
      </section>`;
  }

  function cycleBody() {
    const lastStart = addDays(TODAY, -19);
    const next = addDays(TODAY, 9);
    let cells = '';
    for (let i = 0; i < 28; i++) {
      const day = addDays(lastStart, i);
      const cls = ['cyc-cell', i < 5 ? 'period' : '', i >= 10 && i <= 16 && i >= 5 ? 'fertile' : '', ymd(day) === TODAY_STR ? 'today' : ''].join(' ');
      cells += `<span class="${cls}" title="${ymd(day)}">${day.getDate()}</span>`;
    }
    cells += `<span class="cyc-cell next" title="예정일">${next.getDate()}</span>`;
    return `
      <section class="card cycle-card">
        <div class="cycle-top"><span class="cycle-badge">생리주기</span><small>체험용 샘플 데이터</small></div>
        <div class="cycle-big">다음 생리 예정일까지 <em>D-9</em></div>
        <p class="cycle-sub">예정일 ${next.getMonth() + 1}월 ${next.getDate()}일 · 평균 주기 28일 · 기간 5일</p>
        <div class="cyc-strip">${cells}</div>
        <div class="cyc-legend"><span><i style="background:#C92A42"></i>생리</span><span><i style="background:#E1DBD3"></i>가임기</span><span><i style="border:2px dashed #D88490;background:#FFF8F8"></i>예정일</span><span><i style="background:#F5EEE6;outline:2px solid #F3B5A7"></i>오늘</span></div>
        <p class="cycle-note">실제 생리주기 기록과는 무관한 체험용 예시예요. 이 사이트에는 아무 기록도 저장되지 않아요.</p>
      </section>`;
  }

  // ---------- 머니 ----------
  function renderMoney() {
    const el = document.getElementById('screen-money');
    const pills = [['ledger', '가계부'], ['cards', '카드관리'], ['fixed', '고정지출']];
    el.innerHTML = `
      <header class="app-head">
        <h1 class="page-title money-title">머니 ${COUPLE_MINI}</h1>
        <div class="head-actions">${headActions()}</div>
      </header>
      <div class="pills" role="tablist">
        ${pills.map(([k, l]) => `<button type="button" class="pill ${UI.moneyPill === k ? 'on' : ''}" data-act="money-pill" data-pill="${k}">${l}</button>`).join('')}
      </div>
      <div class="money-body">${UI.moneyPill === 'ledger' ? ledgerBody() : UI.moneyPill === 'cards' ? cardsBody() : fixedBody()}</div>`;
  }

  function ledgerBody() {
    const spent = totalSpent(), budget = totalBudget(), pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    const shown = S.cards.slice(0, 2);
    // 두 장은 겹쳐서, 세 장 이상은 안내
    let stackHtml = '';
    if (shown.length === 0) stackHtml = '<p class="empty" style="text-align:center;padding:70px 0 50px">카드를 추가하면 여기에 보여요</p>';
    else if (shown.length === 1) stackHtml = `<div class="credit-card theme-${shown[0].theme} cc-single">${creditCardInner(shown[0])}</div>`;
    else {
      stackHtml = `<div class="credit-card theme-${shown[0].theme} cc-a">${creditCardInner(shown[0])}</div>
        <div class="credit-card theme-${shown[1].theme} cc-b">${creditCardInner(shown[1])}</div>`;
    }
    const extra = S.cards.length > 2 ? `<div class="cc-extra">외 ${S.cards.length - 2}장 · 카드관리에서 보기</div>` : '';
    return `
      <div class="card-stack" data-act="money-pill" data-pill="cards" role="button" tabindex="0">${stackHtml}</div>
      ${extra}
      <section class="card total-card">
        <div class="total-info">
          <small>이번 달 합계</small>
          <div class="total-num"><b>${wonShort(spent)}</b><span>/ ${wonShort(budget)}</span></div>
          <div class="bar"><i style="width:${pct}%"></i></div>
        </div>
        <div class="total-art">${COUPLE_MINI}</div>
      </section>
      <section class="card list-card">
        <h2 class="card-title">${ICON.bag}최근 지출 내역</h2>
        <ul class="exp-list">
          ${S.expenses.length ? S.expenses.map((e) => `<li data-act="exp-open" data-id="${e.id}">
            <span class="exp-ico">${e.icon || '💸'}</span>
            <div class="exp-mid"><b>${esc(e.title)} <em>${wonFull(e.amount)}</em></b><small>${ICON.pin}${esc(e.place || '장소 없음')} · ${esc(cardName(e.cardId))}</small></div>
          </li>`).join('') : '<li><span class="empty">아직 지출이 없어요. + 버튼으로 추가해 보세요!</span></li>'}
        </ul>
      </section>
      <button type="button" class="fab" data-act="exp-add" aria-label="지출 추가">＋</button>`;
  }
  function creditCardInner(c) {
    const ico = c.theme === 'sky' ? '★' : c.theme === 'lav' ? '✦' : c.theme === 'mint' ? '♣' : '♥';
    return `<div class="cc-top"><b>${esc(c.name)}</b><span class="cc-ico">${ico}</span></div>
      <div class="cc-chip"></div>
      <div class="cc-lines"><i></i><i></i><i></i><i></i></div>
      <div class="cc-bot"><span class="dots">•••• ${pad(c.billDay || 1)}${pad((c.target || 0) % 100)}</span><span class="cc-two"><i></i><i></i></span></div>`;
  }
  function creditCardMini(c) {
    const ico = c.theme === 'sky' ? '★' : c.theme === 'lav' ? '✦' : c.theme === 'mint' ? '♣' : '♥';
    return `<div class="credit-card small theme-${c.theme}">
      <div class="cc-top"><b>${esc(c.name)}</b><span class="cc-ico">${ico}</span></div>
      <div class="cc-chip"></div>
      <div class="cc-lines"><i></i><i></i><i></i></div>
    </div>`;
  }

  function cardsBody() {
    if (!S.cards.length) return `<p class="empty" style="text-align:center;padding:30px 0 14px">아직 등록된 카드가 없어요</p><button type="button" class="add-line" data-act="card-add">＋ 카드 추가</button>`;
    return S.cards.map((c) => {
      const spent = spentByCard(c.id);
      const pct = c.target ? Math.min(100, Math.round((spent / c.target) * 100)) : 0;
      const benefit = Math.min(c.benefitCap || 0, Math.round(spent * 0.02));
      const bpct = c.benefitCap ? Math.min(100, Math.round((benefit / c.benefitCap) * 100)) : 0;
      const ocls = c.owner === '예원' ? 'pink' : c.owner === '동주' ? 'sky' : 'both';
      return `<section class="card mgmt-card">
        <div class="mgmt-top">
          ${creditCardMini(c)}
          <div class="mgmt-meta">
            <div class="owner-row"><span class="owner-chip ${ocls}">${esc(c.owner)}</span><span class="billday">매달 ${c.billDay}일 결제</span></div>
            <button type="button" class="mini-edit" data-act="card-edit" data-id="${c.id}">수정</button>
          </div>
        </div>
        <div class="mgmt-bars">
          <div class="mbar"><div class="mbar-top"><span>월 목표</span><b>${wonFull(spent)} <em>/ ${wonFull(c.target)}</em></b></div><div class="bar"><i style="width:${pct}%"></i></div></div>
          <div class="mbar"><div class="mbar-top"><span>혜택 한도 (예상 2%)</span><b>${wonFull(benefit)} <em>/ ${wonFull(c.benefitCap)}</em></b></div><div class="bar mint"><i style="width:${bpct}%"></i></div></div>
        </div>
      </section>`;
    }).join('') + '<button type="button" class="add-line" data-act="card-add">＋ 카드 추가</button>';
  }

  function fixedBody() {
    const total = S.fixed.reduce((a, f) => a + (Number(f.amount) || 0), 0);
    const paid = S.fixed.filter((f) => f.paid).reduce((a, f) => a + (Number(f.amount) || 0), 0);
    return `<section class="card fixed-card">
      <div class="fixed-sum">
        <small>월 고정지출</small>
        <b>${wonFull(total)}</b>
        <p>이번 달 ${wonFull(paid)} 납부 · 남은 ${wonFull(total - paid)}</p>
        <div class="bar lav"><i style="width:${total ? Math.round((paid / total) * 100) : 0}%"></i></div>
      </div>
      <ul class="fixed-list">
        ${S.fixed.length ? S.fixed.map((f) => `<li>
          <button type="button" class="chk ${f.paid ? 'on' : ''}" data-act="fixed-toggle" data-id="${f.id}" aria-label="납부 체크">${ICON.check}</button>
          <div class="fixed-info" data-act="fixed-edit" data-id="${f.id}"><b>${esc(f.title)}</b><small>매달 ${f.day}일 · ${f.paid ? '납부 완료' : '납부 전'}</small></div>
          <span class="fixed-amt">${wonFull(f.amount)}</span>
        </li>`).join('') : '<li><span class="empty">고정지출을 추가해 보세요!</span></li>'}
      </ul>
      <button type="button" class="add-line" data-act="fixed-add">＋ 고정지출 추가</button>
    </section>`;
  }

  // ---------- 마을 ----------
  const vgFlower = (x, y, c) => {
    let p = '';
    for (let i = 0; i < 5; i++) p += `<ellipse cx="${x}" cy="${y - 4}" rx="2.6" ry="3.4" fill="${c}" transform="rotate(${i * 72} ${x} ${y})"/>`;
    return `<g>${p}<circle cx="${x}" cy="${y}" r="1.8" fill="#FFF7D2"/></g>`;
  };
  const vgHeart = (x, y, s, c) => `<path d="M0 3C-1.8 1.7 -3 0.9 -3 -0.4 -3 -1.35 -2.25 -2 -1.4 -2 -0.7 -2 -0.2 -1.6 0 -1.05 0.2 -1.6 0.7 -2 1.4 -2 2.25 -2 3 -1.35 3 -0.4 3 0.9 1.8 1.7 0 3Z" transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="#FFFFFF" stroke-width="0.55"/>`;

  function villageBgSvg() {
    const flowers = [[40, 448, '#F7B9C6'], [72, 470, '#FFD98E'], [302, 428, '#F6CDE4'], [342, 470, '#FFD98E'], [52, 548, '#FFD98E'], [322, 566, '#F7B9C6'], [92, 622, '#F6CDE4'], [300, 642, '#FFD98E'], [46, 722, '#F7B9C6'], [332, 732, '#F6CDE4'], [122, 482, '#FFF3C8'], [270, 602, '#FFF3C8'], [150, 702, '#F7B9C6'], [242, 692, '#FFD98E']].map(([x, y, c]) => vgFlower(x, y, c)).join('');
    return `<svg viewBox="0 0 390 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="vgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8EFFC"/><stop offset=".3" stop-color="#EAF6FB"/><stop offset=".52" stop-color="#FBF5EA"/><stop offset="1" stop-color="#F5EFDF"/></linearGradient>
        <linearGradient id="vgHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2F1D2"/><stop offset="1" stop-color="#D6EAC2"/></linearGradient>
        <linearGradient id="vgHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D3E8BC"/><stop offset="1" stop-color="#C5DFAB"/></linearGradient>
      </defs>
      <rect width="390" height="780" fill="url(#vgSky)"/>
      <g fill="#FFFFFF" opacity=".9">
        <ellipse cx="74" cy="120" rx="54" ry="20"/><ellipse cx="104" cy="104" rx="30" ry="20"/>
        <ellipse cx="318" cy="98" rx="58" ry="20"/><ellipse cx="288" cy="84" rx="30" ry="18"/>
        <ellipse cx="200" cy="54" rx="40" ry="12" opacity=".7"/>
      </g>
      <path d="M0 270q60-46 130-20t120-16 140 10v120H0Z" fill="#E6F2D9"/>
      <path d="M0 355q70-50 150-18t120-22 120 12v130H0Z" fill="url(#vgHill1)"/>
      <path d="M330 236c-22 62-92 68-112 122-18 48 62 76 32 132-24 44-122 62-142 120-12 36 14 92 42 172" fill="none" stroke="#F3E5CB" stroke-width="30" stroke-linecap="round"/>
      <path d="M330 236c-22 62-92 68-112 122-18 48 62 76 32 132-24 44-122 62-142 120-12 36 14 92 42 172" fill="none" stroke="#E8D5B3" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>
      <path d="M0 470q80-52 170-14t130-26 90 8v200H0Z" fill="url(#vgHill2)"/>
      <path d="M0 590q90-40 180-6t130-20 80 10v206H0Z" fill="#CBE3B2"/>
      <path d="M0 700q100-34 200 2t190-16v94H0Z" fill="#C2DCA7"/>
      <g>
        <circle cx="18" cy="300" r="26" fill="#CDE4B6"/><circle cx="44" cy="310" r="18" fill="#D8EBC4"/>
        <circle cx="372" cy="322" r="28" fill="#CFE5B9"/><circle cx="344" cy="332" r="18" fill="#DCEDC8"/>
        <circle cx="20" cy="512" r="24" fill="#C3DEAA"/><circle cx="368" cy="522" r="26" fill="#C6E0AD"/>
        <circle cx="30" cy="660" r="22" fill="#B9D79E"/><circle cx="360" cy="660" r="24" fill="#BDD9A2"/>
      </g>
      ${flowers}
    </svg>`;
  }

  const VG_SUN_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="spin-slow" fill="#FFD25C"><path d="M50 2 57 18H43Z" transform="rotate(0 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(45 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(90 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(135 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(180 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(225 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(270 50 50)"/><path d="M50 2 57 18H43Z" transform="rotate(315 50 50)"/></g><circle cx="50" cy="50" r="26" fill="#FFDA66"/><circle cx="41.5" cy="46" r="2.7" fill="#E7A63A"/><circle cx="58.5" cy="46" r="2.7" fill="#E7A63A"/><path d="M42 55.5c2.4 3.2 13.6 3.2 16 0" stroke="#E7A63A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32.5" cy="53" r="4.2" fill="#FFB6A6" opacity=".6"/><circle cx="67.5" cy="53" r="4.2" fill="#FFB6A6" opacity=".6"/></svg>`;
  const VG_CLOUD_SVG = `<svg class="sway" viewBox="0 0 120 66" aria-hidden="true"><g fill="#FFFFFF"><circle cx="38" cy="40" r="17"/><circle cx="60" cy="30" r="21"/><circle cx="86" cy="41" r="15"/><rect x="24" y="38" width="74" height="19" rx="9.5"/></g><circle cx="52" cy="36" r="2.3" fill="#B7C7D6"/><circle cx="68" cy="36" r="2.3" fill="#B7C7D6"/><path d="M55 43c1.8 2.2 8.2 2.2 10 0" stroke="#C9D6E2" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="41" cy="43" r="4" fill="#FFC9CF" opacity=".8"/><circle cx="79" cy="43" r="4" fill="#FFC9CF" opacity=".8"/></svg>`;

  const VG_FORTUNE_ART = `<div class="orb-wrap"><span class="orb-glow"></span>
    <svg class="vg-art" viewBox="0 0 140 132" aria-hidden="true">
      <defs><radialGradient id="orbG" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#FBF8FF"/><stop offset=".6" stop-color="#E2D6FA"/><stop offset="1" stop-color="#CBBBEF"/></radialGradient></defs>
      <ellipse cx="70" cy="123" rx="50" ry="8" fill="#A9C68F" opacity=".55"/>
      <path d="M24 100c0-8 20-13 46-13s46 5 46 13v14c0 8-20 13-46 13s-46-5-46-13Z" fill="#C79E72"/>
      <ellipse cx="70" cy="100" rx="46" ry="13" fill="#DDB68C"/>
      <ellipse cx="70" cy="100" rx="34" ry="9" fill="none" stroke="#C79E72" stroke-width="2"/>
      <path d="M24 112c8 5 24 8 46 8s38-3 46-8" fill="none" stroke="#B18558" stroke-width="2" opacity=".55"/>
      <circle cx="70" cy="62" r="38" fill="url(#orbG)" stroke="#D5C7F2" stroke-width="2.5"/>
      <ellipse cx="55" cy="46" rx="11" ry="7" fill="#FFFFFF" opacity=".7" transform="rotate(-25 55 46)"/>
      <g fill="#FFFFFF" opacity=".9"><circle cx="86" cy="52" r="2.2"/><circle cx="78" cy="76" r="1.8"/><circle cx="52" cy="72" r="1.6"/></g>
      <g class="spin-orbit" style="transform-origin:70px 62px">
        <path d="M18 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#FFD35C"/>
        <path d="M118 78l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#B99DEE"/>
        <path d="M112 22l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4Z" fill="#FFFFFF"/>
      </g>
    </svg>
  </div>`;

  const VG_MAP_ART = `<div class="vg-art"><svg viewBox="0 0 150 140" aria-hidden="true">
    <ellipse cx="75" cy="132" rx="62" ry="9" fill="#A9C68F" opacity=".5"/>
    <g fill="#A9CE8C"><circle cx="14" cy="120" r="11"/><circle cx="132" cy="122" r="12"/></g>
    <path d="M72 4c-12 0-21 9-21 21 0 16 21 34 21 34s21-18 21-34c0-12-9-21-21-21Z" fill="#F2635A" stroke="#FFF8F0" stroke-width="3"/>
    <circle cx="72" cy="25" r="8" fill="#FFF8F0"/>
    <path d="M18 72 60 34l42 38Z" fill="#F4A992"/>
    <path d="M18 72 60 34 52 72Z" fill="#EF9B84"/>
    <rect x="92" y="42" width="13" height="26" rx="2" fill="#DE917E"/>
    <rect x="22" y="72" width="88" height="56" rx="4" fill="#FFF6E9" stroke="#F0E0CC" stroke-width="2"/>
    <path d="M55 128v-20c0-9 13-9 13 0v20Z" fill="#DCA982"/>
    <circle cx="65" cy="110" r="1.8" fill="#FFF6E9"/>
    <rect x="32" y="84" width="18" height="17" rx="2" fill="#DCEFFA" stroke="#B9CEDD" stroke-width="2"/>
    <path d="M41 84v17M32 92.5h18" stroke="#B9CEDD" stroke-width="1.5"/>
    <rect x="94" y="84" width="12" height="15" rx="2" fill="#DCEFFA" stroke="#B9CEDD" stroke-width="2"/>
    <path d="M100 84v15M94 91.5h12" stroke="#B9CEDD" stroke-width="1.3"/>
    <rect x="28" y="103" width="26" height="7" rx="2" fill="#C99A70"/>
    <circle cx="35" cy="102" r="3.2" fill="#F7A8B8"/><circle cx="41" cy="101" r="3.2" fill="#FFD98E"/><circle cx="47" cy="102" r="3.2" fill="#F7A8B8"/>
  </svg></div>`;

  const VG_GOALS_ART = `<div class="vg-art"><svg viewBox="0 0 150 160" aria-hidden="true">
    <ellipse cx="75" cy="153" rx="48" ry="8" fill="#A9C68F" opacity=".55"/>
    <path d="M68 150c4-26 6-46 4-74h8c-2 28 2 50 6 74-6 3-12 3-18 0Z" fill="#B98A62"/>
    <path d="M74 108c-12-8-22-16-28-28M78 106c12-8 22-16 26-26" fill="none" stroke="#B98A62" stroke-width="5" stroke-linecap="round"/>
    <circle cx="75" cy="58" r="40" fill="#B7D894"/>
    <circle cx="42" cy="74" r="24" fill="#A8CE84"/>
    <circle cx="110" cy="74" r="23" fill="#C4E2A3"/>
    <circle cx="56" cy="40" r="22" fill="#C6E3A6"/>
    <circle cx="96" cy="40" r="20" fill="#B0D48D"/>
    ${vgHeart(58, 52, 2.7, '#F7A8B8')}${vgHeart(88, 44, 3, '#FFD98E')}${vgHeart(100, 72, 2.6, '#D8C4F5')}${vgHeart(44, 78, 2.4, '#F7A8B8')}${vgHeart(74, 78, 2.5, '#FFB7C5')}
    <g stroke="#D9C4A8" stroke-width="1.5"><path d="M36 96v10M52 92v12M94 94v12M112 96v10"/></g>
    <g fill="#FFF6E4" stroke="#E3CBA9" stroke-width="1.5"><rect x="30" y="106" width="12" height="15" rx="2"/><rect x="46" y="104" width="12" height="15" rx="2"/><rect x="88" y="106" width="12" height="15" rx="2"/><rect x="106" y="106" width="12" height="15" rx="2"/></g>
  </svg></div>`;

  const VG_ROULETTE_ART = `<div class="vg-art"><div class="booth">
    <svg class="awning" viewBox="0 0 180 48" aria-hidden="true">
      <rect x="6" y="0" width="168" height="7" rx="3.5" fill="#FF7E6B"/>
      ${Array.from({ length: 9 }).map((_, i) => { const w = 168 / 9, x = 6 + i * w; return `<path d="M${x} 7h${w}v29a${w / 2} ${w / 2} 0 0 1 -${w} 0Z" fill="${i % 2 ? '#FFF7F3' : '#FF9C88'}"/>`; }).join('')}
    </svg>
    <div class="wheel"><span class="hub">룰렛</span></div>
    <div class="counter"></div>
    <div class="legs"></div>
  </div></div>`;

  const VG_RECORDS_ART = `<div class="vg-art"><div class="rec-polaroid">
    <span class="tape"></span>
    <div class="frame"><div class="photo">
      <svg viewBox="0 0 120 104" aria-hidden="true">
        <rect width="120" height="104" fill="#FDE7EA"/>
        <circle cx="44" cy="42" r="17" fill="#FFE2CF"/><path d="M27 40c1-11 8-18 17-18s16 7 17 18c-4-5-10-8-17-8s-13 3-17 8Z" fill="#6B4E3D"/>
        <circle cx="38" cy="44" r="1.7" fill="#5B4336"/><circle cx="50" cy="44" r="1.7" fill="#5B4336"/>
        <path d="M40 50c2 2 6 2 8 0" stroke="#C07662" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        <path d="M24 104c0-24 9-38 22-38s22 14 22 38Z" fill="#346FA8"/>
        <circle cx="82" cy="44" r="16" fill="#FFE3D2"/><path d="M65 43c1-11 8-17 17-17s16 6 17 17c-4-5-10-8-17-8s-13 3-17 8Z" fill="#7A5340"/>
        <circle cx="76.5" cy="46" r="1.6" fill="#5B4336"/><circle cx="87.5" cy="46" r="1.6" fill="#5B4336"/>
        <path d="M78.5 51.5c2 1.8 5 1.8 7 0" stroke="#C07662" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M64 104c0-21 8-34 19-34s19 13 19 34Z" fill="#E9A3A3"/>
        <path d="M75 28c-4-3-6-5-6-7.4 0-1.6 1.2-2.8 2.7-2.8 1.3 0 2.4.8 3.3 2.1 1-1.3 2-2.1 3.3-2.1 1.6 0 2.8 1.2 2.8 2.8 0 2.4-2 4.4-6.1 7.4Z" fill="#F27E6C"/>
      </svg>
      <div class="rec-num">164일</div>
    </div><div class="rec-cap">동주 ♥ 예원</div></div>
    <span class="hrt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4.8 16.3 2 13 2 9a5.6 5.6 0 0 1 10-3.4A5.6 5.6 0 0 1 22 9c0 4-2.8 7.3-10 12Z" fill="#F27F90" stroke="#FFFFFF" stroke-width="1.6"/></svg></span>
  </div></div>`;

  const VG_OBJS = [
    { key: 'weather', label: '오늘 날씨', html: `<div class="vg-art">${VG_SUN_SVG}${VG_CLOUD_SVG}</div><span class="vg-pill">오늘 날씨 · 8℃</span>` },
    { key: 'fortune', label: '오늘 운세', html: `${VG_FORTUNE_ART}<span class="vg-pill">오늘 운세</span>` },
    { key: 'nudge', label: '쪽지', html: `<div class="vg-art">${WING_MAIL()}</div><span class="vg-pill">쪽지</span>` },
    { key: 'map', label: '우리의 지도', html: `${VG_MAP_ART}<span class="vg-pill">우리의 지도<small>(244곳)</small></span>` },
    { key: 'goals', label: '2027 목표', html: `${VG_GOALS_ART}<span class="vg-pill">2027 목표</span>` },
    { key: 'roulette', label: '메뉴 룰렛', html: `${VG_ROULETTE_ART}<span class="vg-pill">메뉴 룰렛</span>` },
    { key: 'records', label: '기록 164일', html: `${VG_RECORDS_ART}<span class="vg-pill">기록 164일</span>` },
  ];

  function renderVillage() {
    const el = document.getElementById('screen-village');
    el.innerHTML = `
      <div class="vg-bg">${villageBgSvg()}</div>
      <div class="vg-title"><h1>동예 마을</h1><span class="birds">🕊️❤️</span><span class="twinkle tw1">✦</span><span class="twinkle tw2">✦</span></div>
      <div class="vg-scene" id="vg-scene">
        ${VG_OBJS.map((o) => {
          const p = S.vgPos && S.vgPos[o.key];
          const st = p ? ` style="left:${p.x}%;top:${p.y}%;z-index:6"` : '';
          return `<div class="vg-obj ${o.key}" data-vg="${o.key}" role="button" tabindex="0" aria-label="${o.label}"${st}>${o.html}</div>`;
        }).join('')}
      </div>`;
    el.querySelectorAll('.vg-obj').forEach((node) => attachVgDrag(node, node.dataset.vg));
  }

  function attachVgDrag(el, key) {
    let pid = null, sx = 0, sy = 0, r0 = null, sr = null, dragging = false, lastX = 0, lastY = 0, lastPct = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; dragging = false;
      r0 = el.getBoundingClientRect();
      sr = document.getElementById('vg-scene').getBoundingClientRect();
      lastPct = { x: ((r0.left - sr.left) / sr.width) * 100, y: ((r0.top - sr.top) / sr.height) * 100 };
      try { el.setPointerCapture(pid); } catch (err) {}
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid || !r0) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragging && Math.hypot(dx, dy) > 6) { dragging = true; el.classList.add('dragging'); }
      if (!dragging) return;
      const maxX = Math.max(0, sr.width - r0.width), maxY = Math.max(0, sr.height - r0.height);
      const nx = Math.min(maxX, Math.max(0, (r0.left - sr.left) + dx));
      const ny = Math.min(maxY, Math.max(0, (r0.top - sr.top) + dy));
      lastPct = { x: Math.round((nx / sr.width) * 10000) / 100, y: Math.round((ny / sr.height) * 10000) / 100 };
      el.style.left = `${lastPct.x}%`;
      el.style.top = `${lastPct.y}%`;
      el.style.zIndex = '6';
    });
    const finish = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (dragging) {
        dragging = false;
        el.classList.remove('dragging');
        S.vgPos[key] = lastPct;
        save();
        toast('오브제를 옮겼어요 · 이 기기에 저장했어요');
      } else {
        openVillageSheet(key);
      }
      r0 = null;
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', (e) => { if (e.pointerId === pid) { pid = null; dragging = false; el.classList.remove('dragging'); r0 = null; } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVillageSheet(key); } });
  }

  // ---------- 바텀시트 ----------
  function sheetHead(title, sub = '') {
    return `<div class="sheet-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="sheet-x" data-act="close-sheet" aria-label="닫기">✕</button></div>`;
  }
  function openSheet(html) {
    closeSheet();
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));
    document.body.classList.add('no-scroll');
    UI.sheet = wrap;
  }
  function refreshSheet(html) {
    if (!UI.sheet) return;
    const box = UI.sheet.querySelector('.sheet');
    const top = box.scrollTop;
    box.innerHTML = html;
    box.scrollTop = top;
  }
  function closeSheet() {
    if (UI.sheet) {
      UI.sheet.remove(); UI.sheet = null;
      document.body.classList.remove('no-scroll');
    }
  }

  function openBellSheet() {
    openSheet(`${sheetHead('최근 알림', '최근 7일 · 체험용 예시')}
      <ul class="notif-list">${S.notifs.slice(0, 12).map((n) => `<li><span class="notif-ico">${n.icon}</span><div class="notif-mid"><b>${esc(n.title)}</b><small>${esc(n.sub || '')}</small></div><span class="notif-when">${esc(n.when || '')}</span></li>`).join('')}</ul>
      <p class="demo-note">실제 알림 기록과는 무관한 체험용 목록이에요.</p>`);
  }

  function openInfoSheet() {
    openSheet(`${sheetHead('동예번쩍 2.0 체험판', '임시 미리보기 사이트')}
      <div class="info-hero">임시 체험판 · 저장은 이 기기만!</div>
      <ul class="info-list">
        <li>실제 동예번쩍 앱(dongju-ewon.vercel.app)과 데이터는 완전히 분리돼 있어요. 여기서 무엇을 해도 실제 기록은 그대로예요.</li>
        <li>추가한 지출·카드·고정지출·시간표·할 일·일정·목표는 이 브라우저(localStorage)에만 저장돼요.</li>
        <li><b>마을</b> 오브제는 손가락으로 끌어 옮길 수 있고, 옮긴 자리도 이 기기에만 저장돼요.</li>
        <li>날씨·운세·지도·기록·쪽지는 모두 체험용 샘플 데이터예요.</li>
      </ul>
      <button type="button" class="btn-ghost" data-act="reset">체험 데이터 초기화</button>
      <p class="demo-note">초기화하면 이 기기에 저장된 체험 데이터가 처음 예시로 돌아가요.</p>`);
  }

  function openNoteSheet() {
    openSheet(`${sheetHead('동주에게 쪽지 보내기', '임시 체험판 — 실제로 전송되지는 않아요')}
      <div class="nudge-art">${WING_MAIL()}</div>
      <div class="quick-notes">${['보고 싶어 💌', '오늘도 수고했어!', '저녁 뭐 먹지?', '사랑해 ❤️'].map((q) => `<button type="button" class="qchip" data-act="note-quick" data-text="${q}">${q}</button>`).join('')}</div>
      <textarea id="note-text" class="ta" maxlength="80" placeholder="동주에게 전할 한마디를 적어 주세요"></textarea>
      <button type="button" class="btn-primary" data-act="note-send">쪽지 보내기</button>
      <p class="demo-note">보낸 쪽지는 이 기기의 알림 예시에만 담겨요.</p>`);
  }

  function openExpSheet(id) {
    const e = id ? S.expenses.find((x) => x.id === id) : null;
    UI.pickedIcon = e ? (e.icon || '🍜') : '🍜';
    const icons = ['🍜', '🍚', '☕', '🎬', '🛒', '🎁', '🍝', '👕', '✈️', '💸'];
    openSheet(`${sheetHead(e ? '지출 내역' : '새 지출 추가', e ? `${esc(e.title)} · ${wonFull(e.amount)}` : '체험판 — 저장은 이 기기만')}
      ${e ? `<div class="form">
        <label>내용<input id="ex-title" value="${esc(e.title)}" maxlength="30"></label>
        <label>금액<input id="ex-amount" type="number" inputmode="numeric" value="${e.amount}"></label>
        <label>장소<input id="ex-place" value="${esc(e.place || '')}" maxlength="20"></label>
        <label>카드<select id="ex-card">${S.cards.map((c) => `<option value="${c.id}" ${e.cardId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <div class="field-label">아이콘</div>
        <div class="ico-pick" id="ex-icons">${icons.map((ic) => `<button type="button" class="ico-opt ${ic === UI.pickedIcon ? 'on' : ''}" data-act="pick-icon" data-icon="${ic}">${ic}</button>`).join('')}</div>
      </div>
      <button type="button" class="btn-primary" data-act="exp-save" data-id="${e.id}">저장하기</button>
      <button type="button" class="btn-text-danger" data-act="exp-del" data-id="${e.id}">이 지출 삭제하기</button>`
      : `<div class="form">
        <label>내용<input id="ex-title" maxlength="30" placeholder="예: 순대국밥"></label>
        <label>금액<input id="ex-amount" type="number" inputmode="numeric" placeholder="예: 22000"></label>
        <label>장소<input id="ex-place" maxlength="20" placeholder="예: 단골식당"></label>
        <label>카드<select id="ex-card">${S.cards.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
        <div class="field-label">아이콘</div>
        <div class="ico-pick" id="ex-icons">${icons.map((ic) => `<button type="button" class="ico-opt ${ic === UI.pickedIcon ? 'on' : ''}" data-act="pick-icon" data-icon="${ic}">${ic}</button>`).join('')}</div>
      </div>
      <button type="button" class="btn-primary" data-act="exp-save">저장하기</button>
      <p class="demo-note">저장하면 이번 달 합계와 홈 요약이 바로 바뀌어요.</p>`}`);
  }

  function openCardSheet(id) {
    const c = id ? S.cards.find((x) => x.id === id) : null;
    UI.pickedTheme = c ? c.theme : 'pink';
    const themes = [['pink', '핑크'], ['sky', '하늘'], ['lav', '라벤더'], ['mint', '민트']];
    openSheet(`${sheetHead(c ? '카드 수정' : '카드 추가', '체험판 — 저장은 이 기기만')}
      <div class="form">
        <label>카드 이름<input id="cd-name" maxlength="16" value="${c ? esc(c.name) : ''}" placeholder="예: 공동 카드"></label>
        <label>소유<select id="cd-owner">${['예원', '동주', '공동'].map((o) => `<option ${(c && c.owner === o) || (!c && o === '공동') ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
        <div class="field-label">색상</div>
        <div class="theme-pick" id="cd-themes">${themes.map(([k, l]) => `<button type="button" class="th-opt th-${k} ${UI.pickedTheme === k ? 'on' : ''}" data-act="pick-theme" data-theme="${k}">${l}</button>`).join('')}</div>
        <label>월 목표 금액<input id="cd-target" type="number" inputmode="numeric" value="${c ? c.target : 500000}"></label>
        <label>혜택 한도<input id="cd-benefit" type="number" inputmode="numeric" value="${c ? c.benefitCap : 30000}"></label>
        <label>결제일 (1~31)<input id="cd-day" type="number" min="1" max="31" value="${c ? c.billDay : 15}"></label>
      </div>
      <button type="button" class="btn-primary" data-act="card-save" data-id="${c ? c.id : ''}">${c ? '저장하기' : '카드 추가하기'}</button>
      ${c ? `<button type="button" class="btn-text-danger" data-act="card-del" data-id="${c.id}">카드 삭제</button>` : ''}`);
  }

  function openFixedSheet(id) {
    const f = id ? S.fixed.find((x) => x.id === id) : null;
    openSheet(`${sheetHead(f ? '고정지출 수정' : '고정지출 추가', '체험판 — 저장은 이 기기만')}
      <div class="form">
        <label>이름<input id="fx-title" maxlength="20" value="${f ? esc(f.title) : ''}" placeholder="예: 넷플릭스"></label>
        <label>금액<input id="fx-amount" type="number" inputmode="numeric" value="${f ? f.amount : ''}" placeholder="예: 13500"></label>
        <label>매달 납부일 (1~31)<input id="fx-day" type="number" min="1" max="31" value="${f ? f.day : 1}"></label>
      </div>
      <button type="button" class="btn-primary" data-act="fixed-save" data-id="${f ? f.id : ''}">${f ? '저장하기' : '추가하기'}</button>
      ${f ? `<button type="button" class="btn-text-danger" data-act="fixed-del" data-id="${f.id}">고정지출 삭제</button>` : ''}`);
  }

  function openTtSheet(id) {
    const b = id ? S.timetable.find((x) => x.id === id) : null;
    const d = WEEK_DATES[UI.ttDay];
    UI.pickedIcon = b ? (b.icon || '📌') : '📌';
    UI.pickedTheme = b ? (b.theme || 'pink') : 'pink';
    const icons = ['📌', '🦷', '❤️', '💼', '🍽️', '☕', '🎬', '🏋️', '📚', '🌿'];
    const themes = [['pink', '핑크'], ['mint', '민트'], ['lav', '라벤더'], ['sky', '하늘']];
    openSheet(`${sheetHead(b ? '시간표 일정 수정' : '시간표에 일정 추가', `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAYS[UI.ttDay]})`)}
      <div class="form">
        <label>제목<input id="tt-title" maxlength="24" value="${b ? esc(b.title) : ''}" placeholder="예: 치과"></label>
        <label>시작 시간<input id="tt-start" type="time" min="08:00" max="22:30" step="1800" value="${b ? b.start : '10:00'}"></label>
        <label>길이<select id="tt-dur">${[30, 60, 90, 120].map((v) => `<option value="${v}" ${(b ? b.dur : 60) === v ? 'selected' : ''}>${durLabel(v)}</option>`).join('')}</select></label>
        <div class="field-label">색상</div>
        <div class="theme-pick" id="tt-themes">${themes.map(([k, l]) => `<button type="button" class="th-opt th-${k} ${UI.pickedTheme === k ? 'on' : ''}" data-act="pick-tt-theme" data-theme="${k}">${l}</button>`).join('')}</div>
        <div class="field-label">아이콘</div>
        <div class="ico-pick" id="tt-icons">${icons.map((ic) => `<button type="button" class="ico-opt ${ic === UI.pickedIcon ? 'on' : ''}" data-act="pick-icon" data-icon="${ic}">${ic}</button>`).join('')}</div>
      </div>
      <button type="button" class="btn-primary" data-act="tt-save" data-id="${b ? b.id : ''}">${b ? '저장하기' : '추가하기'}</button>
      ${b ? `<button type="button" class="btn-text-danger" data-act="tt-del" data-id="${b.id}">시간표에서 빼기</button>` : ''}`);
  }

  // ---------- 마을 시트 ----------
  function openVillageSheet(key) {
    if (key === 'weather') return openWeatherSheet();
    if (key === 'fortune') return openFortuneSheet();
    if (key === 'nudge') return openNoteSheet();
    if (key === 'map') return openMapSheet();
    if (key === 'goals') return openGoalsSheet();
    if (key === 'roulette') return openRouletteSheet();
    if (key === 'records') return openRecordsSheet();
  }

  function openWeatherSheet() {
    openSheet(`${sheetHead('오늘 날씨', '동네 한 곳 · 체험용 샘플')}
      <div class="wx-hero">
        <div class="wx-art">${VG_SUN_SVG}${VG_CLOUD_SVG}</div>
        <div><b>-1° / 6°</b><p>경기 용인시 수지구 · 맑음</p></div>
      </div>
      <div class="wx-grid">
        <div class="wx-tile"><small>미세먼지</small><b>보통</b></div>
        <div class="wx-tile"><small>바람</small><b>2 m/s</b></div>
        <div class="wx-tile"><small>습도</small><b>45%</b></div>
      </div>
      <p class="demo-note">실제 날씨 정보가 아닌 체험용 샘플이에요.</p>`);
  }

  function openFortuneSheet() {
    openSheet(`${sheetHead('오늘 운세', '체험용 샘플 · 띠별 운세')}
      <div class="fortune-card">
        <div class="who"><b>용띠</b><small>2000년생 · 예원</small></div>
        <p>오늘은 작은 용기가 큰 기쁨을 불러와요. 미뤄 둔 연락 한 통이 좋은 소식을 데려오고, 저녁에는 따뜻한 차 한 잔으로 마음을 채워 보세요.</p>
      </div>
      <div class="fortune-card">
        <div class="who"><b>쥐띠</b><small>1996년생 · 동주</small></div>
        <p>꼼꼼함이 빛을 발하는 날이에요. 작은 정리가 운을 불러오고, 가까운 사람과의 대화가 힘이 돼요. 무리한 지출은 잠시 쉬어가세요.</p>
      </div>
      <p class="demo-note">실제 띠별 운세가 아닌 체험용 문구예요.</p>`);
  }

  const PLACES = [
    { id: 'p1', name: '단골식당', area: '수원 · 맛집', tag: 'food', icon: '🍜', x: 20, y: 58 },
    { id: 'p2', name: 'CGV 용인', area: '용인 · 영화', tag: 'movie', icon: '🎬', x: 66, y: 44 },
    { id: 'p3', name: '성수 커피숍', area: '서울 성수 · 카페', tag: 'cafe', icon: '☕', x: 43, y: 74 },
    { id: 'p4', name: '한강공원', area: '서울 · 산책', tag: 'walk', icon: '🌿', x: 83, y: 66 },
    { id: 'p5', name: '애월 해변 카페', area: '제주 · 여행', tag: 'trip', icon: '🌊', x: 16, y: 28 },
    { id: 'p6', name: '북촌 한옥마을', area: '서울 · 여행', tag: 'trip', icon: '🏯', x: 76, y: 27 },
    { id: 'p7', name: '분당 파스타집', area: '성남 · 맛집', tag: 'food', icon: '🍝', x: 38, y: 39 },
    { id: 'p8', name: '남산 타워', area: '서울 · 데이트', tag: 'trip', icon: '🗼', x: 55, y: 23 },
  ];
  const PLACE_TAGS = [['all', '전체'], ['food', '맛집'], ['cafe', '카페'], ['movie', '영화'], ['walk', '산책'], ['trip', '여행']];

  function mapSheetHtml() {
    const list = PLACES.filter((p) => UI.mapFilter === 'all' || p.tag === UI.mapFilter);
    const sel = list.find((p) => p.id === UI.mapSel) || list[0];
    return `${sheetHead('우리의 지도', '지금까지 다녀온 244곳 중 체험용 샘플 8곳')}
      <div class="filters">${PLACE_TAGS.map(([k, l]) => `<button type="button" class="fchip ${UI.mapFilter === k ? 'on' : ''}" data-act="map-filter" data-filter="${k}">${l}</button>`).join('')}</div>
      <div class="map-canvas">
        <svg class="roads" viewBox="0 0 340 210" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-10 150C60 120 110 160 180 110S300 70 350 90" fill="none" stroke="#FFF8EC" stroke-width="18" stroke-linecap="round"/>
          <path d="M40 -10C60 60 100 120 90 220" fill="none" stroke="#FFF8EC" stroke-width="13" stroke-linecap="round"/>
          <path d="M250 -10C230 70 260 130 300 220" fill="none" stroke="#FFF8EC" stroke-width="12" stroke-linecap="round"/>
          <circle cx="30" cy="40" r="26" fill="#D9EBC6"/><circle cx="310" cy="180" r="28" fill="#D9EBC6"/>
          <path d="M0 175q80-24 170 4t170-10" fill="none" stroke="#D6E9F5" stroke-width="20" opacity=".8"/>
        </svg>
        ${list.map((p) => `<button type="button" class="map-pin ${p.tag} ${sel && sel.id === p.id ? 'on' : ''}" data-act="map-pin" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%"><span class="pin-head"><span>${p.icon}</span></span><span class="lbl">${esc(p.name)}</span></button>`).join('')}
      </div>
      ${sel ? `<div class="place-detail"><span class="pd-ico">${sel.icon}</span><div><b>${esc(sel.name)}</b><small>${esc(sel.area)} · 하트 핀</small></div></div>` : ''}
      <ul class="place-list">${list.map((p) => `<li data-act="map-pin" data-id="${p.id}"><span>${p.icon}</span><div><b>${esc(p.name)}</b><small>${esc(p.area)}</small></div><span class="ptag">${(PLACE_TAGS.find((t) => t[0] === p.tag) || [])[1] || ''}</span></li>`).join('')}</ul>
      <p class="demo-note">실제 지도·장소 기록은 담지 않은 체험용 샘플이에요.</p>`;
  }
  function openMapSheet() { openSheet(mapSheetHtml()); }

  function goalsSheetHtml() {
    const tab = UI.goalTab;
    const labels = [['together', '우리 함께', 't-together'], ['dongju', '동주', 't-dongju'], ['yewon', '예원', 't-yewon']];
    const items = S.wishes[tab] || [];
    return `${sheetHead('2027 목표', '동주 ♥ 예원의 소원 정원 · 체험용 샘플')}
      <div class="gl-tabs">${labels.map(([k, l, c]) => `<button type="button" class="gl-tab ${tab === k ? `on ${c}` : ''}" data-act="wish-tab" data-tab="${k}">${l}</button>`).join('')}</div>
      <p class="wish-lead">${tab === 'together' ? '나무에 매단 하트 열매를 눌러 달성해 보세요.' : tab === 'dongju' ? '동주의 2027 목표 미리보기' : '예원의 2027 목표 미리보기'}</p>
      <ul class="wish-list">${items.length ? items.map((w) => `<li class="${w.done ? 'done' : ''}">
        <button type="button" class="chk heart ${w.done ? 'on' : ''}" data-act="wish-toggle" data-id="${w.id}" aria-label="달성 체크">${ICON.check}</button>
        <span>${esc(w.text)}</span>
        <button type="button" class="xbtn" data-act="wish-del" data-id="${w.id}" aria-label="삭제">✕</button>
      </li>`).join('') : '<li><span class="empty">아직 목표가 없어요. 첫 소원을 적어 보세요!</span></li>'}</ul>
      <div class="add-row">
        <input id="wish-input" maxlength="40" placeholder="새 목표를 적어 주세요">
        <button type="button" class="add-btn" data-act="wish-add">추가</button>
      </div>
      <p class="demo-note">실제 2027 목표와는 별개의 체험용 샘플이에요.</p>`;
  }
  function openGoalsSheet() { openSheet(goalsSheetHtml()); }

  const WHEEL_MENUS = ['김치찌개', '초밥', '파스타', '마라탕', '떡볶이', '샐러드', '치킨', '카페'];
  let wheelRot = 0, wheelSpinning = false;
  function polar(cx, cy, r, deg) { const a = ((deg - 90) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function wheelSvg() {
    const n = WHEEL_MENUS.length, step = 360 / n, R = 92, cx = 100, cy = 100;
    const colors = ['#FFE1D6', '#FDE7C2', '#E5F1DD', '#DCEDF9', '#EDE4FA', '#FBE4EC', '#FFF0CF', '#E2F3F0'];
    let out = '';
    WHEEL_MENUS.forEach((m, i) => {
      const a0 = i * step, a1 = (i + 1) * step, mid = a0 + step / 2;
      const [x0, y0] = polar(cx, cy, R, a0), [x1, y1] = polar(cx, cy, R, a1);
      out += `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${colors[i % 8]}" stroke="#FFFDF8" stroke-width="2"/>`;
      const [tx, ty] = polar(cx, cy, R * 0.63, mid);
      out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${mid} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-family="Jua, sans-serif" font-size="12" fill="#7A6453">${esc(m)}</text>`;
    });
    return `<svg viewBox="0 0 200 200">${out}</svg>`;
  }
  function openRouletteSheet() {
    wheelSpinning = false;
    openSheet(`${sheetHead('메뉴 룰렛', '오늘 뭐 먹을지 고민될 땐 돌려 보세요!')}
      <div class="rw-wrap">
        <div class="rw-pointer"></div>
        <div class="rw-wheel" id="rw-wheel" style="transform:rotate(${wheelRot}deg)">${wheelSvg()}</div>
        <div class="rw-hub">메뉴</div>
      </div>
      <div class="rw-result" id="rw-result">룰렛을 돌려 오늘의 메뉴를 골라 보세요!</div>
      <button type="button" class="btn-primary" id="rw-btn" data-act="roulette-spin">룰렛 돌리기</button>
      <p class="demo-note">결과는 이 기기의 화면에만 보여요.</p>`);
  }
  function spinWheel() {
    if (wheelSpinning) return;
    const wheel = document.getElementById('rw-wheel');
    const result = document.getElementById('rw-result');
    const btn = document.getElementById('rw-btn');
    if (!wheel) return;
    wheelSpinning = true;
    const winIdx = Math.floor(Math.random() * WHEEL_MENUS.length);
    const step = 360 / WHEEL_MENUS.length;
    const target = (360 - (winIdx * step + step / 2)) % 360;
    const currentMod = ((wheelRot % 360) + 360) % 360;
    const delta = ((target - currentMod + 360) % 360) + 360 * 4;
    wheelRot += delta;
    wheel.style.transition = 'transform 4s cubic-bezier(.15,.85,.2,1)';
    wheel.style.transform = `rotate(${wheelRot}deg)`;
    if (btn) { btn.disabled = true; btn.textContent = '두구두구…'; }
    if (result) result.textContent = '돌아가는 중… 🥄';
    setTimeout(() => {
      wheelSpinning = false;
      const res = document.getElementById('rw-result');
      if (res) res.innerHTML = `오늘의 메뉴는 <b>${esc(WHEEL_MENUS[winIdx])}</b> 🎉`;
      const b = document.getElementById('rw-btn');
      if (b) { b.disabled = false; b.textContent = '한 번 더 돌리기'; }
    }, 4100);
  }

  function openRecordsSheet() {
    openSheet(`${sheetHead('우리의 기록', '체험용 샘플 · 다녀온 곳 244곳')}
      <div class="rec-stats">
        <div class="rec-stat"><b>164일</b><small>함께한 날</small></div>
        <div class="rec-stat"><b>244곳</b><small>다녀온 곳</small></div>
        <div class="rec-stat"><b>9회</b><small>함께한 여행</small></div>
      </div>
      <ul class="rec-mem">
        <li><span class="rm-ico">☕</span><div><b>겨울 카페 데이트</b><small>최근 · 용인</small></div></li>
        <li><span class="rm-ico">🎄</span><div><b>크리스마스 마켓</b><small>최근 · 서울</small></div></li>
        <li><span class="rm-ico">🎬</span><div><b>영화 데이트</b><small>최근 · CGV</small></div></li>
        <li><span class="rm-ico">🍜</span><div><b>순대국밥 한 그릇</b><small>최근 · 단골식당</small></div></li>
      </ul>
      <p class="demo-note">실제 기록은 담지 않은 체험용 샘플이에요.</p>`);
  }

  // ---------- 액션 ----------
  function addEvent() {
    const input = document.getElementById('ev-input');
    const text = (input.value || '').trim();
    if (!text) { toast('일정 내용을 적어 주세요'); input.focus(); return; }
    S.events.push({ id: uid(), date: UI.calSel, title: text, kind: UI.evKind });
    save(); render(); toast('일정을 추가했어요');
  }

  function addTodo() {
    const input = document.getElementById('todo-input');
    const text = (input.value || '').trim();
    if (!text) { toast('할 일을 적어 주세요'); input.focus(); return; }
    S.todos.push({ id: uid(), text, done: false });
    save(); render(); toast('할 일을 추가했어요');
  }

  function addWish() {
    const input = document.getElementById('wish-input');
    const text = (input.value || '').trim();
    if (!text) { toast('목표를 적어 주세요'); input.focus(); return; }
    (S.wishes[UI.goalTab] = S.wishes[UI.goalTab] || []).push({ id: uid(), text, done: false });
    save(); refreshSheet(goalsSheetHtml());
    const again = document.getElementById('wish-input'); if (again) again.focus();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const val = (id) => { const n = document.getElementById(id); return n ? n.value : ''; };

    switch (act) {
      case 'tab': {
        UI.tab = el.dataset.tab; render(); window.scrollTo(0, 0); break;
      }
      case 'go': {
        UI.tab = el.dataset.tab;
        if (el.dataset.pill) {
          if (UI.tab === 'plan') UI.planPill = el.dataset.pill;
          if (UI.tab === 'money') UI.moneyPill = el.dataset.pill;
        }
        render(); window.scrollTo(0, 0); break;
      }
      case 'bell': openBellSheet(); break;
      case 'info': openInfoSheet(); break;
      case 'note': openNoteSheet(); break;
      case 'close-sheet': closeSheet(); break;
      case 'reset': {
        try { localStorage.removeItem(STORE); } catch (err) {}
        location.reload(); break;
      }
      case 'note-quick': { const ta = document.getElementById('note-text'); if (ta) ta.value = el.dataset.text; break; }
      case 'note-send': {
        const ta = document.getElementById('note-text');
        const text = (ta && ta.value || '').trim();
        if (!text) { toast('한마디를 적어 주세요'); if (ta) ta.focus(); break; }
        S.notes.unshift({ text, at: Date.now() });
        S.notifs.unshift({ icon: '💌', title: '동주에게 쪽지 보냈어요', sub: `"${text}"`, when: '방금' });
        save(); closeSheet(); toast('쪽지가 전해졌어요 (체험판) 💌'); break;
      }

      /* 플랜 */
      case 'plan-pill': UI.planPill = el.dataset.pill; render(); break;
      case 'money-pill': UI.moneyPill = el.dataset.pill; render(); break;
      case 'cal-prev': UI.calMonth = new Date(UI.calMonth.getFullYear(), UI.calMonth.getMonth() - 1, 1); render(); break;
      case 'cal-next': UI.calMonth = new Date(UI.calMonth.getFullYear(), UI.calMonth.getMonth() + 1, 1); render(); break;
      case 'cal-day': UI.calSel = el.dataset.date; render(); break;
      case 'ev-kind': {
        UI.evKind = el.dataset.kind;
        el.parentElement.querySelectorAll('.kchip').forEach((c) => c.classList.toggle('on', c === el));
        break;
      }
      case 'ev-add': addEvent(); break;
      case 'ev-del': S.events = S.events.filter((x) => x.id !== el.dataset.id); save(); render(); toast('일정을 삭제했어요'); break;

      case 'tt-day': UI.ttDay = Number(el.dataset.day); render(); break;
      case 'tt-add': openTtSheet(null); break;
      case 'tt-edit': openTtSheet(el.dataset.id); break;
      case 'pick-icon': {
        UI.pickedIcon = el.dataset.icon;
        const box = el.parentElement; box.querySelectorAll('.ico-opt').forEach((b) => b.classList.toggle('on', b === el));
        break;
      }
      case 'pick-theme': {
        UI.pickedTheme = el.dataset.theme;
        const box = el.parentElement; box.querySelectorAll('.th-opt').forEach((b) => b.classList.toggle('on', b === el));
        break;
      }
      case 'pick-tt-theme': {
        UI.pickedTheme = el.dataset.theme;
        const box = el.parentElement; box.querySelectorAll('.th-opt').forEach((b) => b.classList.toggle('on', b === el));
        break;
      }
      case 'tt-save': {
        const title = val('tt-title').trim();
        const start = val('tt-start') || '10:00';
        const dur = Number(val('tt-dur')) || 60;
        if (!title) { toast('일정 제목을 적어 주세요'); break; }
        const id = el.dataset.id;
        if (id) {
          const b = S.timetable.find((x) => x.id === id);
          if (b) Object.assign(b, { title, start, dur, icon: UI.pickedIcon, theme: UI.pickedTheme });
        } else {
          S.timetable.push({ id: uid(), day: UI.ttDay, title, start, dur, icon: UI.pickedIcon, theme: UI.pickedTheme });
        }
        save(); closeSheet(); render();
        toast(UI.ttDay === TODAY_DOW ? '시간표에 추가했어요 · 홈에도 바로 반영!' : '시간표에 추가했어요');
        break;
      }
      case 'tt-del': {
        S.timetable = S.timetable.filter((x) => x.id !== el.dataset.id);
        save(); closeSheet(); render(); toast('시간표에서 뺐어요'); break;
      }

      case 'todo-toggle': {
        const t = S.todos.find((x) => x.id === el.dataset.id); if (t) t.done = !t.done; save(); render(); break;
      }
      case 'todo-del': S.todos = S.todos.filter((x) => x.id !== el.dataset.id); save(); render(); break;
      case 'todo-add': addTodo(); break;

      /* 머니 */
      case 'exp-add': openExpSheet(null); break;
      case 'exp-open': openExpSheet(el.dataset.id); break;
      case 'exp-save': {
        const title = val('ex-title').trim();
        const amount = Math.round(Number(val('ex-amount')));
        const place = val('ex-place').trim();
        const cardId = val('ex-card');
        if (!title) { toast('내용을 적어 주세요'); break; }
        if (!amount || amount <= 0) { toast('금액을 0보다 크게 적어 주세요'); break; }
        const id = el.dataset.id;
        if (id) {
          const x = S.expenses.find((n) => n.id === id);
          if (x) Object.assign(x, { title, amount, place, cardId, icon: UI.pickedIcon });
        } else {
          S.expenses.unshift({ id: uid(), title, amount, place, cardId, icon: UI.pickedIcon, date: TODAY_STR });
        }
        save(); closeSheet(); UI.moneyPill = 'ledger'; UI.tab = 'money'; render();
        toast(id ? '지출을 수정했어요' : '지출을 추가했어요 · 홈 요약도 업데이트!');
        break;
      }
      case 'exp-del': S.expenses = S.expenses.filter((x) => x.id !== el.dataset.id); save(); closeSheet(); render(); toast('지출을 삭제했어요'); break;

      case 'card-add': openCardSheet(null); break;
      case 'card-edit': openCardSheet(el.dataset.id); break;
      case 'card-save': {
        const name = val('cd-name').trim();
        const owner = val('cd-owner');
        const target = Math.max(0, Math.round(Number(val('cd-target')) || 0));
        const benefitCap = Math.max(0, Math.round(Number(val('cd-benefit')) || 0));
        const billDay = Math.min(31, Math.max(1, Math.round(Number(val('cd-day')) || 1)));
        if (!name) { toast('카드 이름을 적어 주세요'); break; }
        const id = el.dataset.id;
        if (id) {
          const c = S.cards.find((x) => x.id === id);
          if (c) Object.assign(c, { name, owner, theme: UI.pickedTheme, target, benefitCap, billDay });
        } else {
          S.cards.push({ id: uid(), name, owner, theme: UI.pickedTheme, target, benefitCap, billDay });
        }
        save(); closeSheet(); UI.moneyPill = 'cards'; render(); toast(id ? '카드를 수정했어요' : '카드를 추가했어요');
        break;
      }
      case 'card-del': S.cards = S.cards.filter((x) => x.id !== el.dataset.id); save(); closeSheet(); render(); toast('카드를 삭제했어요'); break;

      case 'fixed-add': openFixedSheet(null); break;
      case 'fixed-edit': openFixedSheet(el.dataset.id); break;
      case 'fixed-toggle': {
        const f = S.fixed.find((x) => x.id === el.dataset.id); if (f) f.paid = !f.paid; save(); render(); break;
      }
      case 'fixed-save': {
        const title = val('fx-title').trim();
        const amount = Math.round(Number(val('fx-amount')));
        const day = Math.min(31, Math.max(1, Math.round(Number(val('fx-day')) || 1)));
        if (!title) { toast('이름을 적어 주세요'); break; }
        if (!amount || amount <= 0) { toast('금액을 0보다 크게 적어 주세요'); break; }
        const id = el.dataset.id;
        if (id) {
          const f = S.fixed.find((x) => x.id === id);
          if (f) Object.assign(f, { title, amount, day });
        } else {
          S.fixed.push({ id: uid(), title, amount, day, paid: false });
        }
        save(); closeSheet(); render(); toast(id ? '고정지출을 수정했어요' : '고정지출을 추가했어요');
        break;
      }
      case 'fixed-del': S.fixed = S.fixed.filter((x) => x.id !== el.dataset.id); save(); closeSheet(); render(); toast('고정지출을 삭제했어요'); break;

      /* 마을 */
      case 'map-filter': UI.mapFilter = el.dataset.filter; refreshSheet(mapSheetHtml()); break;
      case 'map-pin': UI.mapSel = el.dataset.id; refreshSheet(mapSheetHtml()); break;
      case 'wish-tab': UI.goalTab = el.dataset.tab; refreshSheet(goalsSheetHtml()); break;
      case 'wish-toggle': {
        const list = S.wishes[UI.goalTab] || [];
        const w = list.find((x) => x.id === el.dataset.id); if (w) w.done = !w.done;
        save(); refreshSheet(goalsSheetHtml()); break;
      }
      case 'wish-del': {
        S.wishes[UI.goalTab] = (S.wishes[UI.goalTab] || []).filter((x) => x.id !== el.dataset.id);
        save(); refreshSheet(goalsSheetHtml()); break;
      }
      case 'wish-add': addWish(); break;
      case 'roulette-spin': spinWheel(); break;
      default: break;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key !== 'Enter') return;
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'todo-input') { e.preventDefault(); addTodo(); }
    else if (t.id === 'ev-input') { e.preventDefault(); addEvent(); }
    else if (t.id === 'wish-input') { e.preventDefault(); addWish(); }
  });

  // ---------- 렌더 ----------
  function render() {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${UI.tab}`));
    document.querySelectorAll('.tabbar button').forEach((b) => {
      const on = b.dataset.tab === UI.tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (UI.tab === 'home') renderHome();
    else if (UI.tab === 'plan') renderPlan();
    else if (UI.tab === 'money') renderMoney();
    else renderVillage();
  }

  render();
})();
