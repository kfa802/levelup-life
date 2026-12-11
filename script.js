{
/* =====================================================
   DATA
   ===================================================== */
// Categories. Each one levels up on its own. Short keys so old saves still load.
const STATS = {
  str: { n: 'Training',      c: '#ff7f5c', ic: '<path d="M1 5h3v6H1zM12 5h3v6h-3zM4 7h8v2H4z"/>' },
  vit: { n: 'Food',          c: '#2fbf8a', ic: '<path d="M8 1C8 1 3 7 3 10a5 5 0 0 0 10 0C13 7 8 1 8 1z"/>' },
  int: { n: 'School & work', c: '#5b8cff', ic: '<path d="M1 3h6v10H1zM9 3h6v10H9z"/>' },
  art: { n: 'Creativity',    c: '#ec6fb3', ic: '<path d="M11 1l4 4-9 9H2v-4zM2 15h12v-1.5H2z"/>' },
  spi: { n: 'Rest',          c: '#9a86f4', ic: '<path d="M10 1a7 7 0 1 0 5 11A6 6 0 0 1 10 1z"/>' }
};
const CATS = Object.keys(STATS);
const zero = () => Object.fromEntries(CATS.map(k => [k, 0]));

// type: 'check' = tick, 'count' = tap up to a goal, 'time' = log minutes (XP scales, up to 3x)
const DEF = [
  { id: 'workout',   name: 'Workout',              stat: 'str', type: 'time',  target: 30, xp: 30, time: '07:30', kinds: ['Gym', 'Home workout', 'Yoga', 'Climbing'] },
  { id: 'walk',      name: 'Cardio',               stat: 'str', type: 'time',  target: 30, xp: 20, time: '12:30', kinds: ['Walk', 'Run', 'Bike', 'Swim', 'Dance'] },
  { id: 'breakfast', name: 'Proper breakfast',     stat: 'vit', type: 'check', target: 1,  xp: 10, time: '08:30' },
  { id: 'water',     name: 'Glasses of water',     stat: 'vit', type: 'count', target: 8,  xp: 20, time: '' },
  { id: 'veg',       name: 'Veggies with dinner',  stat: 'vit', type: 'check', target: 1,  xp: 10, time: '18:30' },
  { id: 'study',     name: 'Focused study',        stat: 'int', type: 'time',  target: 60, xp: 20, time: '14:00' },
  { id: 'read',      name: 'Read 20 pages',        stat: 'int', type: 'check', target: 1,  xp: 10, time: '21:00' },
  { id: 'draw',      name: 'Create something',     stat: 'art', type: 'time',  target: 30, xp: 20, time: '20:00', kinds: ['Drawing', 'Painting', 'Crafting', 'Music', 'Writing'] },
  { id: 'hobby',     name: 'Practice a hobby',     stat: 'art', type: 'check', target: 1,  xp: 10, time: '' },
  { id: 'bed',       name: 'In bed by 23:30',      stat: 'spi', type: 'check', target: 1,  xp: 20, time: '23:00' }
];
const DEF_GOALS = [
  { id: 'g1', name: 'Work out 12 times this month', cat: 'str', kind: 'quest',  quest: 'workout', period: 'month', target: 12, reward: 100, count: 0, deadline: '', claimed: {} },
  { id: 'g2', name: 'Draw every day this week',     cat: 'art', kind: 'quest',  quest: 'draw',    period: 'week',  target: 7,  reward: 100, count: 0, deadline: '', claimed: {} },
  { id: 'g3', name: 'Finish my sketchbook',         cat: 'art', kind: 'manual', quest: '',        period: 'month', target: 30, reward: 200, count: 0, deadline: '', claimed: {} }
];
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// Reminders: repeating, tick off, no XP
const DEF_REMS = [
  { id: 'r1', name: 'Take my pill', time: '09:00', rep: 'daily', date: todayStr(), remind: true, note: '' }
];
// Calendar quests: one specific day, show up as special quests, give XP
const addD = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(y, m - 1, d + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const DEF_EVENTS = [
  { id: 'e1', name: 'Study group', date: todayStr(), time: '16:00', cat: 'int', xp: 30, remind: true, note: '' },
  { id: 'e2', name: 'Birthday dinner', date: addD(todayStr(), 3), time: '19:00', cat: 'spi', xp: 20, remind: true, note: '' }
];
const SP_XP = [20, 30, 50, 100];
const LOG_MINS = [15, 30, 45, 60, 90];   // logs: pick how long, 1 XP per minute
let logMin = 30;
// To-do lists: separate from quests and XP
const DEF_TODOS = [
  { id: 't1', name: 'Groceries', color: '#2fbf8a', items: [{ id: 'a', text: 'Oat milk', done: false }, { id: 'b', text: 'Bananas', done: true }, { id: 'c', text: 'Rice', done: false }] },
  { id: 't2', name: 'Uni', color: '#5b8cff', items: [{ id: 'a', text: 'Email my supervisor', done: false }, { id: 'b', text: 'Print the poster', done: false }] }
];
const TODO_COLORS = ['#ff7f5c', '#2fbf8a', '#5b8cff', '#ec6fb3', '#9a86f4', '#f4b740'];
const XP_STEPS = [10, 20, 30, 50];
const REWARDS = [50, 100, 200];
const PERFECT_BONUS = 50;
const TITLES = [[1, 'Novice'], [3, 'Apprentice'], [5, 'Adventurer'], [8, 'Knight'], [12, 'Champion'], [16, 'Legend']];
const MOODS = [
  { n: 'Awful', c: '#9a86f4', mouth: 'M12 27q8-6 16 0' },
  { n: 'Low',   c: '#5b8cff', mouth: 'M13 26q7-3 14 0' },
  { n: 'Okay',  c: '#f4b740', mouth: 'M13 25h14' },
  { n: 'Good',  c: '#6fcf8f', mouth: 'M13 24q7 4 14 0' },
  { n: 'Great', c: '#2fbf8a', mouth: 'M12 23q8 8 16 0' }
];
const face = (i, c) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="${c || MOODS[i].c}"/><circle cx="14" cy="16" r="2.2" fill="#2d2535"/><circle cx="26" cy="16" r="2.2" fill="#2d2535"/><path d="${MOODS[i].mouth}" fill="none" stroke="#2d2535" stroke-width="2.6" stroke-linecap="round"/></svg>`;

const IC = {
  star:  '<path d="M8 1l2.2 4.5 5 .7-3.6 3.5.9 5L8 12.4 3.5 14.7l.9-5L.8 6.2l5-.7z"/>',
  flame: '<path d="M8 1c.7 2.7 4 4 4 8a4 4 0 0 1-8 0c0-2 1.3-3.3 2-4 0 1.3.7 2 1.3 2 0-2.7-.6-4 .7-6z"/>',
  crown: '<path d="M1 5l3.5 3L8 2l3.5 6L15 5l-1.5 9h-11z"/>',
  bolt:  '<path d="M9 1L2 9h5l-1 6 7-8H8z"/>',
  shield:'<path d="M8 1l6 2.5V8c0 3.5-2.5 6-6 7-3.5-1-6-3.5-6-7V3.5z"/>',
  pen:   '<path d="M2 3h12v10H2zM4 6h8M4 9h5" stroke="#fff" stroke-width="1.2"/>'
};
const BADGES = [
  { id: 'first',    n: 'First step',    d: 'Finish a quest',          c: '#ff7f5c', ic: IC.star,        need: 1,    val: s => s.done },
  { id: 'perfect1', n: 'Perfect day',   d: 'Open a daily chest',      c: '#ffb547', ic: IC.crown,       need: 1,    val: s => s.perfect },
  { id: 'streak3',  n: 'On a roll',     d: '3-day streak',            c: '#ff7f5c', ic: IC.flame,       need: 3,    val: s => s.best },
  { id: 'streak7',  n: 'Week warrior',  d: '7-day streak',            c: '#ff6a4a', ic: IC.flame,       need: 7,    val: s => s.best },
  { id: 'str10',    n: 'Iron will',     d: '10 training quests',      c: STATS.str.c, ic: STATS.str.ic, need: 10,   val: s => s.by.str },
  { id: 'vit20',    n: 'Well fuelled',  d: '20 food quests',          c: STATS.vit.c, ic: STATS.vit.ic, need: 20,   val: s => s.by.vit },
  { id: 'int10',    n: 'Bookworm',      d: '10 school & work quests', c: STATS.int.c, ic: STATS.int.ic, need: 10,   val: s => s.by.int },
  { id: 'art10',    n: 'Maker',         d: '10 creative quests',      c: STATS.art.c, ic: STATS.art.ic, need: 10,   val: s => s.by.art },
  { id: 'spi7',     n: 'Dreamer',       d: '7 rest quests',           c: STATS.spi.c, ic: STATS.spi.ic, need: 7,    val: s => s.by.spi },
  { id: 'goal1',    n: 'Goal getter',   d: 'Reach a goal',            c: '#2fbf8a', ic: IC.star,        need: 1,    val: s => s.goals },
  { id: 'diary7',   n: 'Dear diary',    d: 'Check in 7 days',         c: '#f4b740', ic: IC.pen,         need: 7,    val: s => s.checkins },
  { id: 'lvl5',     n: 'Adventurer',    d: 'Reach level 5',           c: '#5b8cff', ic: IC.shield,      need: 5,    val: s => s.level },
  { id: 'lvl10',    n: 'Veteran',       d: 'Reach level 10',          c: '#9a86f4', ic: IC.shield,      need: 10,   val: s => s.level },
  { id: 'xp1000',   n: 'Thousand club', d: 'Earn 1,000 XP',           c: '#ffb547', ic: IC.bolt,        need: 1000, val: s => s.xp },
  { id: 'perfect5', n: 'Flawless',      d: '5 perfect days',          c: '#ffb547', ic: IC.crown,       need: 5,    val: s => s.perfect }
];

/* =====================================================
   HELPERS
   ===================================================== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const t = parse(s); t.setDate(t.getDate() + n); return ymd(t); };
const today = todayStr;
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const medal = b => `<div class="medal" style="--c:${b.c}"><svg viewBox="0 0 16 16">${b.ic}</svg></div>`;
const fmtDay = (d, opts) => parse(d).toLocaleDateString('en-GB', opts || { weekday: 'long', day: 'numeric', month: 'long' });
const radio = n => (document.querySelector(`input[name=${n}]:checked`) || {}).value;
const setRadio = (n, v) => { const r = document.querySelector(`input[name=${n}][value="${v}"]`); if (r) r.checked = true; };

/* =====================================================
   STATE
   ===================================================== */
let habits = null, goalsList = null, events = null, rems = null, todos = null, days = {}, hero = { name: 'Hero', demoOff: false, sound: true, qrem: false, theme: 'time' }, demo = false;
let viewDate = today(), store = null, col = null, lastDel = null, tab = 'today';
const pend = {}; let flushT = null, chain = Promise.resolve();
const hab = () => habits || DEF;
const gls = () => goalsList || DEF_GOALS;
const evs = () => events || DEF_EVENTS;
const rms = () => rems || DEF_REMS;
const tds = () => todos || DEF_TODOS;
const getDay = d => days[d] || { date: d, done: {} };
const copyDay = d => { const x = getDay(d); return { ...x, date: d, done: { ...(x.done || {}) }, kind: { ...(x.kind || {}) }, ev: { ...(x.ev || {}) }, sp: { ...(x.sp || {}) } }; };

/* =====================================================
   XP, LEVELS, STREAKS
   ===================================================== */
function prog(h, day) { const v = ((day && day.done) || {})[h.id] || 0; return h.type === 'check' ? (v ? 1 : 0) : Math.min(v / Math.max(1, h.target), 1); }
function xpOf(h, day) {
  const v = ((day && day.done) || {})[h.id] || 0;
  if (h.type === 'time') return Math.round(h.xp * Math.min(v / Math.max(1, h.target), 3));   // longer = more XP, capped at 3x
  return Math.round(h.xp * prog(h, day));
}
const logsOn = d => specialsOn(d).filter(e => e.src === 'log');
const specialsOn = d => d ? evs().filter(e => e.date === d).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')) : [];
const spDone = (e, day) => !!((day && day.sp) || {})[e.id];
// the daily ring counts both your normal quests and that day's calendar quests
function dayFrac(day) { const l = hab(), sp = logsOn(day && day.date), n = l.length + sp.length; return n ? (l.reduce((a, h) => a + prog(h, day), 0) + sp.filter(e => spDone(e, day)).length) / n : 0; }
function isPerfect(day) { return hab().length > 0 && hab().every(h => prog(h, day) >= 1) && logsOn(day && day.date).every(e => spDone(e, day)); }
function finalize(day) {
  const x = zero(); for (const h of hab()) if (x[h.stat] !== undefined) x[h.stat] += xpOf(h, day);
  for (const e of logsOn(day.date)) if (spDone(e, day) && x[e.cat] !== undefined) x[e.cat] += e.xp;
  day.xp = x; day.bonus = isPerfect(day) ? PERFECT_BONUS : 0; return day;
}
const dayTotal = day => day ? Object.values(day.xp || {}).reduce((a, b) => a + b, 0) + (day.bonus || 0) : 0;
function totals() {
  let t = 0; const st = zero();
  for (const k in days) { const x = days[k].xp || {}; for (const s in st) st[s] += x[s] || 0; t += dayTotal(days[k]); }
  for (const g of gls()) { const n = Object.keys(g.claimed || {}).length; t += n * g.reward; if (st[g.cat] !== undefined) st[g.cat] += n * g.reward; }
  return { t, st };
}
function level(t) { let L = 1, need = 120, acc = t; while (acc >= need) { acc -= need; L++; need = 80 + 40 * L; } return { L, into: acc, need }; }
const title = L => TITLES.filter(x => L >= x[0]).pop()[1];
const catLv = v => 1 + Math.floor(v / 60);

// form: rises when you're active in a category, falls when you skip
const catMax = k => hab().filter(h => h.stat === k).reduce((a, h) => a + h.xp, 0);
function catFrac(k, d) { const day = days[d], m = catMax(k); return day && m ? Math.min(((day.xp || {})[k] || 0) / m, 1) : 0; }
function formAt(k, end) { let s = 0, w = 0; for (let i = 0; i < 14; i++) { const wi = .8 ** i; s += wi * catFrac(k, addDays(end, -i)); w += wi; } return s / w; }
const formNow = k => Math.max(formAt(k, today()), formAt(k, addDays(today(), -1)));   // a fresh morning never drops you

const active = d => dayFrac(days[d]) >= .5;
function curStreak() { let d = today(), n = 0; if (!active(d)) d = addDays(d, -1); while (active(d)) { n++; d = addDays(d, -1); } return n; }
function summary() {
  const s = { done: 0, perfect: 0, best: 0, by: zero(), xp: totals().t, activeDays: 0, checkins: 0, goals: gls().reduce((a, g) => a + Object.keys(g.claimed || {}).length, 0) };
  s.level = level(s.xp).L;
  let run = 0, prev = null;
  for (const k of Object.keys(days).sort()) {
    const day = days[k];
    for (const h of hab()) if (prog(h, day) >= 1 && s.by[h.stat] !== undefined) { s.done++; s.by[h.stat]++; }
    if (isPerfect(day)) s.perfect++;
    if (day.mood || day.note) s.checkins++;
    if (active(k)) { s.activeDays++; run = prev && addDays(prev, 1) === k ? run + 1 : 1; prev = k; s.best = Math.max(s.best, run); }
  }
  s.streak = curStreak(); return s;
}
const unlocked = s => new Set(BADGES.filter(b => b.val(s) >= b.need).map(b => b.id));

/* ---------- goals ---------- */
const weekStart = t => addDays(t, -((parse(t).getDay() + 6) % 7));
function gRange(g) {
  const t = today(); if (g.kind === 'manual') return null;
  if (g.period === 'week') { const ws = weekStart(t); return [ws, addDays(ws, 6)]; }
  const d = parse(t); return [t.slice(0, 8) + '01', ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}
const gKey = g => g.kind === 'manual' ? 'all' : gRange(g)[0];
function gProg(g) {
  if (g.kind === 'manual') return g.count || 0;
  const h = hab().find(x => x.id === g.quest); if (!h) return 0;
  const [a, b] = gRange(g); let n = 0;
  for (const k in days) if (k >= a && k <= b && prog(h, days[k]) >= 1) n++;
  return n;
}
function gLeft(g) {
  const end = g.kind === 'manual' ? g.deadline : gRange(g)[1]; if (!end) return '';
  const n = Math.round((parse(end) - parse(today())) / 864e5) + 1;
  return n < 1 ? 'Deadline passed' : n === 1 ? 'Last day' : `${n} days left`;
}
const gDone = g => !!(g.claimed || {})[gKey(g)];
function claimGoals() {
  if (demo) return [];
  const won = [], list = gls().map(g => ({ ...g, claimed: { ...(g.claimed || {}) } }));
  for (const g of list) if (gProg(g) >= g.target && !g.claimed[gKey(g)]) { g.claimed[gKey(g)] = today(); won.push(g); }
  if (won.length) { goalsList = list; save('goals', { list }); }
  return won;
}

/* ---------- calendar ---------- */
function occurs(e, d) {
  if (d < e.date) return false;
  if (e.rep === 'daily') return true;
  if (e.rep === 'weekdays') { const w = parse(d).getDay(); return w > 0 && w < 6; }
  if (e.rep === 'weekly') return parse(d).getDay() === parse(e.date).getDay();
  return d === e.date;
}
const remsOn = d => rms().filter(r => occurs(r, d)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
const REP = { none: '', daily: 'Daily', weekdays: 'Mon–Fri', weekly: 'Weekly' };

function demoDays() {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; const out = {}; const t = today();
  const notes = ['Long day but got the workout in.', 'Felt tired, took it easy.', 'Great study session!', 'Drew for an hour, felt calm.', ''];
  for (let i = 20; i >= 1; i--) {
    const d = addDays(t, -i), done = {}, p = .4 + .5 * (20 - i) / 20;
    for (const h of hab()) {
      if (h.type === 'count') done[h.id] = Math.min(h.target, Math.round(h.target * (p + r() * .35)));
      else if (r() < p) done[h.id] = h.type === 'time' ? Math.round(h.target * (.6 + r() * 1.2) / 5) * 5 : 1;
    }
    const day = { date: d, done, ev: { r1: r() < .85 } };
    if (i < 12) { day.mood = 1 + Math.min(4, Math.floor(r() * 3 + p * 2)); day.note = notes[Math.floor(r() * notes.length)]; }
    out[d] = finalize(day);
  }
  out[t] = finalize({ date: t, done: { workout: 45, breakfast: 1, water: 3 }, ev: {} });
  return out;
}

/* =====================================================
   AVATAR: your picture, framed by a tier that upgrades as you level
   ===================================================== */
const TIERS = [[1, 'Bronze', '#cd8a4a', 0], [5, 'Silver', '#a9b6c4', 6], [10, 'Gold', '#ffb547', 12], [15, 'Diamond', '#5fd0ff', 18]];
const tierOf = L => TIERS.filter(x => L >= x[0]).pop();
const initials = () => (hero.name || 'H').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
function avatarArt(L) { const t = tierOf(L); return `<div class="av" style="--tier:${t[2]};--glow:${t[3]}px">${hero.photo ? `<img src="${hero.photo}" alt="">` : esc(initials())}</div>`; }
function paintAvatar(L) {
  const t = tierOf(L), w = $('herocard');
  w.style.setProperty('--tier', t[2]); w.style.setProperty('--glow', t[3] + 'px');
  if (hero.photo && hero.photo.startsWith('data:image/')) { $('avatar').src = hero.photo; $('avatar').hidden = false; $('initials').hidden = true; }
  else { $('avatar').hidden = true; $('initials').hidden = false; $('initials').textContent = initials(); }
  $('lvbadge').textContent = L;
}
// shrink the picture to 320px JPEG so it saves quickly
function loadPhoto(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const S = 320, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
    URL.revokeObjectURL(url); hero = { ...hero, photo: c.toDataURL('image/jpeg', .82) }; save('hero', hero); render(); toast('Looking good!'); SFX.soft();
  };
  img.onerror = () => toast('Couldn’t read that picture. Try a JPG or PNG.');
  img.src = url;
}

/* =====================================================
   RENDER: TODAY
   ===================================================== */
function greet() { const h = new Date().getHours(); return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }

function renderToday() {
  const t = today(), day = getDay(viewDate), { t: xp, st } = totals(), lv = level(xp);
  $('helloWord').textContent = greet() + ','; $('helloName').textContent = hero.name || 'Hero';
  $('date').textContent = fmtDay(t, { weekday: 'long', day: 'numeric', month: 'short' });
  { // a short status line under your name
    const td = getDay(t), left = hab().filter(h => prog(h, td) < 1).length + logsOn(t).filter(e => !spDone(e, td)).length, sk0 = curStreak();
    $('nudge').innerHTML = !left ? '<b>Perfect day!</b> Chest opened.'
      : sk0 && !active(t) ? `Keep your <b>${sk0}-day streak</b> alive today`
      : `<b>${left} quest${left === 1 ? '' : 's'}</b> left today`;
  }
  const sk = curStreak(); $('streakNum').textContent = sk; $('flame').classList.toggle('on', sk > 0);
  $('flame').title = `${sk}-day streak (days with at least half your quests done)`;

  renderSched();

  paintAvatar(lv.L);
  const pct = Math.round(100 * dayFrac(day));
  $('dayRing').style.strokeDasharray = pct + ' 100'; $('dayPct').textContent = pct + '% today';
  $('lvtag').textContent = 'Level ' + lv.L; $('hname2').textContent = hero.name || 'Hero'; $('htitle').textContent = `${tierOf(lv.L)[1]} · ${title(lv.L)}`;
  $('xpfill').style.width = (100 * lv.into / lv.need) + '%'; $('xptxt').textContent = `${lv.into} / ${lv.need} XP to level ${lv.L + 1}`;
  const list = hab(), left = list.filter(h => prog(h, day) < 1).length + logsOn(viewDate).filter(e => !spDone(e, day)).length, open = list.length && !left;
  $('herocard').classList.toggle('open', !!open);
  $('chestSub').textContent = open ? `Chest opened! +${PERFECT_BONUS} XP` : `${left} left to open the chest`;

  $('qday').textContent = viewDate === t ? 'Daily quests' : viewDate === addDays(t, -1) ? 'Yesterday’s quests' : fmtDay(viewDate, { weekday: 'short', day: 'numeric', month: 'short' });
  viewDate = t; $('demo').hidden = !demo;
  { const all = hab().length + logsOn(viewDate).length, dn = all - left, xpD = dayTotal(days[viewDate]);
    $('qsub').textContent = !all ? 'Add your first quest' : dn === all ? `All ${all} done · +${xpD} XP` : `${dn} of ${all} done · +${xpD} XP${viewDate === t ? ' today' : ''}`;
    $('qbfill').style.width = (all ? 100 * dn / all : 0) + '%'; }

  let html = '';
  const sp = specialsOn(viewDate);
  for (const k of CATS) {
    const g = list.filter(h => h.stat === k).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')), extra = sp.filter(e => (e.cat || 'int') === k && e.src === 'log');
    const S = STATS[k], n = g.filter(h => prog(h, day) >= 1).length + extra.filter(e => spDone(e, day)).length, all = g.length + extra.length;
    html += `<section class="catpanel" style="--c:${S.c}"><div class="cathead"><span class="cdot"><svg viewBox="0 0 16 16">${S.ic}</svg></span><b>${S.n}</b><span class="clv">Lv ${catLv(st[k])}</span><span class="ccount">${all ? `${n}/${all}` : ''}</span></div>
      <div class="tiles">${g.map(h => tile(h, day)).join('')}${extra.map(e => specialTile(e, day)).join('')}<button class="tile addtile" data-logcat="${k}" aria-label="Log something in ${S.n}"><span class="plus">+</span><span>Log ${all ? 'more' : 'something'}</span></button></div></section>`;
  }
  $('sections').innerHTML = html || '<p class="empty">No quests yet. Add your first one.</p>';

  const md = getDay(t);
  $('moodPick').innerHTML = moodBtns(md.mood);
  if (document.activeElement !== $('note')) $('note').value = md.note || '';

  $('form').innerHTML = CATS.filter(k => catMax(k)).map(k => {
    const p = Math.round(100 * formNow(k)), was = Math.round(100 * formAt(k, addDays(t, -3))), S = STATS[k];
    const tag = p >= 95 ? '<span class="mx">MAX</span>' : `${p}%${p > was + 2 ? ' <span class="up">▲</span>' : p < was - 2 ? ' <span class="down">▼</span>' : ''}`;
    return `<div class="frow ${p >= 95 ? 'max' : ''}" style="--c:${S.c}"><span class="fn"><i></i>${S.n}</span><div class="fbar"><i style="width:${Math.max(p, 2)}%"></i></div><span class="fv">${tag}</span></div>`;
  }).join('');

  // goals: as many circles as fit in one row (3); "See all" only when there are more
  const order = [...gls().filter(g => !gDone(g)), ...gls().filter(g => gDone(g))], SHOW = 3;
  $('goalsAll').hidden = order.length <= SHOW; $('goalsAll').textContent = `See all ${order.length} ›`;
  $('gstrip').innerHTML = order.slice(0, SHOW).map(g => {
    const p = Math.min(gProg(g), g.target), pc = Math.round(100 * p / g.target), done = gDone(g);
    return `<button class="gc ${done ? 'done' : ''}" data-go="goals" style="--c:${STATS[g.cat].c}" aria-label="${esc(g.name)}: ${p} of ${g.target}"><div class="gring"><svg viewBox="0 0 76 76"><circle class="b" cx="38" cy="38" r="32" pathLength="100"/>${pc ? `<circle class="f" cx="38" cy="38" r="32" pathLength="100" style="stroke-dasharray:${pc} 100"/>` : ''}</svg><span>${done ? '✓' : pc + '%'}</span></div><b>${esc(g.name)}</b><small>${p} / ${g.target}</small></button>`;
  }).join('') || '<p class="empty muted">No goals yet. <button class="linkbtn" data-go="goals">Add one ›</button></p>';
}

// today's plan: reminders (purple, no XP) and calendar items (gold, give XP) in one slim timeline card
function renderSched() {
  const t = today(), day = getDay(t), now = nowHM();
  const rows = [
    ...remsOn(t).map(e => ({ time: e.time || '', name: e.name, done: !!(day.ev || {})[e.id], attr: `data-evt="${esc(e.id)}"`, kind: 'rem' })),
    ...specialsOn(t).filter(e => e.src !== 'log').map(e => ({ time: e.time || '', name: e.name, done: spDone(e, day), attr: `data-sp="${esc(e.id)}" data-sptile="${esc(e.id)}"`, kind: 'plan' }))
  ].sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const head = `<div class="ph"><span class="phbell"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg></span><b>Reminders</b>${rows.length ? `<span class="muted">· ${rows.filter(r => r.done).length}/${rows.length}</span>` : ''}<button class="linkbtn" data-plan="${rows.some(r => r.kind === 'plan') ? 'cal' : 'rem'}">Edit ›</button></div>`;
  $('sched').innerHTML = head + (rows.map(r => {
    const due = !r.done && r.time && r.time <= now;
    return `<div class="prow ${r.kind} ${r.done ? 'done' : ''} ${due ? 'due' : ''}"><span class="pt">${r.time ? esc(r.time) : 'Today'}</span><span class="pd"></span>
      <span class="pn">${esc(r.name)}${r.xp ? `<em>+${r.xp}</em>` : ''}</span>
      <button class="pck" ${r.attr} aria-pressed="${r.done}" aria-label="${r.done ? 'Undo' : 'Done'}: ${esc(r.name)}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>`;
  }).join('') || `<p class="pempty">Nothing planned today. <button class="linkbtn" data-plan="rem">Add a reminder</button></p>`);
}

function specialTile(e, day) {
  const S = STATS[e.cat] || STATS.int, done = spDone(e, day);
  return `<div class="tile ${e.src === 'log' ? 'logged' : 'special'} ${done ? 'done' : ''}" style="--c:${S.c}" data-sptile="${esc(e.id)}">
    <button class="hit" data-sp="${esc(e.id)}" aria-label="${done ? 'Undo' : 'Complete'}: ${esc(e.name)}"></button>
    <span class="tic"><svg class="i" viewBox="0 0 16 16">${e.src === 'log' ? S.ic : IC.star}</svg></span><span class="stag">${e.src === 'log' ? 'Log' : 'Planned'}</span>
    <span class="tcheck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
    <span class="tname">${esc(e.name)}</span><span class="tmeta">${e.time ? esc(e.time) + ' · ' : ''}${e.mins ? e.mins + ' min · ' : ''}+${e.xp} XP</span></div>`;
}

function tile(h, day) {
  const S = STATS[h.stat], v = (day.done || {})[h.id] || 0, p = prog(h, day), done = p >= 1;
  let meta, corner = '', ring = '', action, label;
  if (h.type === 'time') {
    const kd = (day.kind || {})[h.id];
    meta = v ? `${kd ? esc(kd) + ' · ' : ''}${v} min · +${xpOf(h, day)} XP` : `${h.time ? esc(h.time) + ' · ' : ''}${h.kinds && h.kinds.length ? 'Pick type · ' : ''}${h.target} min · +${h.xp} XP`;
    corner = `<span class="tcheck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
    ring = v && !done ? `<svg class="pr" viewBox="0 0 58 58"><circle class="f" cx="29" cy="29" r="26" pathLength="100" style="stroke-dasharray:${p * 100} 100"/></svg>` : '';
    action = 'time'; label = `Log minutes: ${h.name}`;
  } else if (h.type === 'count') {
    meta = `${h.time ? esc(h.time) + ' · ' : ''}+${h.xp} XP`;
    ring = p > 0 ? `<svg class="pr" viewBox="0 0 58 58"><circle class="f" cx="29" cy="29" r="26" pathLength="100" style="stroke-dasharray:${p * 100} 100"/></svg>` : '';
    corner = `<span class="tcount">${v}/${h.target}</span>${v ? `<button class="minus" data-a="dec" data-id="${esc(h.id)}" aria-label="One less ${esc(h.name)}">−</button>` : ''}`;
    action = 'inc'; label = `Add one: ${h.name}, ${v} of ${h.target}`;
  } else {
    meta = `${h.time ? esc(h.time) + ' · ' : ''}+${h.xp} XP`;
    corner = `<span class="tcheck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
    action = 'tog'; label = `${done ? 'Undo' : 'Complete'}: ${h.name}`;
  }
  return `<div class="tile ${done ? 'done' : v ? 'part' : ''}" style="--c:${S.c}" data-tile="${esc(h.id)}">
    <button class="hit" data-a="${action}" data-id="${esc(h.id)}" aria-label="${esc(label)}"></button>
    <span class="tic">${ring}<svg class="i" viewBox="0 0 16 16">${S.ic}</svg></span>${corner}
    <span class="tname">${esc(h.name)}</span><span class="tmeta">${meta}</span></div>`;
}

/* =====================================================
   RENDER: CALENDAR
   ===================================================== */
let calMonth = today().slice(0, 7), calSel = today();
function renderCal() {
  const [y, m] = calMonth.split('-').map(Number), first = new Date(y, m - 1, 1), t = today();
  $('mName').textContent = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const start = addDays(ymd(first), -((first.getDay() + 6) % 7));
  let o = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<div class="h">${x}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i); if (i >= 35 && d.slice(0, 7) !== calMonth) break;
    const n = specialsOn(d).length;
    const fr = d <= t ? dayFrac(days[d]) : 0;
    o += `<button data-day="${d}" style="${fr && d !== calSel ? `background:color-mix(in srgb, var(--acc) ${Math.round(10 + 40 * fr)}%, transparent)` : ''}" class="${d.slice(0, 7) !== calMonth ? 'out' : ''} ${d === t ? 'today' : ''} ${d === calSel ? 'sel' : ''}" aria-label="${fmtDay(d)}${n ? `, ${n} item${n > 1 ? 's' : ''}` : ''}">${parse(d).getDate()}<span class="dots">${'<i></i>'.repeat(Math.min(n, 3))}</span></button>`;
  }
  $('month').innerHTML = o;
  $('remList').innerHTML = rms().map(r => `<button class="remrow" data-redit="${esc(r.id)}"><span class="et">${esc(r.time || '')}</span><div><div class="en">${esc(r.name)}</div><div class="ex">${r.rep === 'none' ? fmtDay(r.date, { weekday: 'short', day: 'numeric', month: 'short' }) : r.rep === 'weekly' ? 'Every ' + fmtDay(r.date, { weekday: 'long' }) : REP[r.rep]}${r.note ? ' · ' + esc(r.note) : ''}${r.remind === false ? ' · silent' : ' · notifies you'}</div></div><span class="chev">›</span></button>`).join('')
    || '<p class="muted">No reminders yet.</p>';
  const v = radio('calView'); $('calPane').hidden = v !== 'cal'; $('remPane').hidden = v !== 'rem'; $('todoPane').hidden = v !== 'todo'; 
  $('planSub').textContent = v === 'rem' ? 'Repeating things to remember, like a pill or watering plants. Tick them off on Today.' : v === 'todo' ? 'Lists of things you need to get done. Make one for anything.' : 'Things happening on a specific day. They show up under Reminders on that day.';
  renderTodo();
  renderNotif();
}

// what you did on a day: shown when you tap a day in the calendar
function daySummary(d) {
  const t = today(); if (d > t) return '';
  const day = getDay(d), xp = dayTotal(days[d]), pct = Math.round(100 * dayFrac(day));
  const done = [];
  for (const h of hab()) if (((day.done || {})[h.id] || 0) > 0) {
    const v = day.done[h.id], kd = (day.kind || {})[h.id];
    done.push({ c: STATS[h.stat].c, name: h.name, det: h.type === 'time' ? `${kd ? kd + ' · ' : ''}${v} min` : h.type === 'count' ? `${v}/${h.target}` : '', xp: xpOf(h, day), full: prog(h, day) >= 1 });
  }
  for (const e of logsOn(d)) if (spDone(e, day)) done.push({ c: (STATS[e.cat] || STATS.int).c, name: e.name, det: e.mins ? `${e.mins} min · log` : 'log', xp: e.xp, full: true });
  const missed = hab().filter(h => !((day.done || {})[h.id] > 0)).length;
  const rem = remsOn(d), remDone = rem.filter(r => (day.ev || {})[r.id]).length;
  return `<div class="card daysum">
    <div class="dshead"><div class="dsring" style="--p:${pct}"><span>${pct}%</span></div>
      <div><b>${d === t ? 'Today so far' : 'How the day went'}</b><p class="muted">${done.length} done · +${xp} XP${day.bonus ? ' · chest opened' : ''}</p></div></div>
    ${done.length ? `<ul class="dslist">${done.map(x => `<li style="--c:${x.c}"><i></i><span>${esc(x.name)}${x.det ? `<small>${esc(x.det)}</small>` : ''}</span><em>+${x.xp}</em></li>`).join('')}</ul>` : '<p class="muted">Nothing logged this day.</p>'}
    ${missed && d < t ? `<p class="muted small">${missed} daily task${missed === 1 ? '' : 's'} not done</p>` : ''}
    ${rem.length ? `<p class="muted small">Reminders: ${remDone} of ${rem.length} ticked off</p>` : ''}
    ${day.mood || day.note ? `<button class="dsmood" data-jd="${d}">${day.mood ? face(day.mood - 1) : ''}<span>${day.mood ? `<b>${MOODS[day.mood - 1].n}</b>` : ''}${day.note ? `<small>${esc(day.note)}</small>` : ''}</span></button>` : ''}
  </div>`;
}

/* =====================================================
   RENDER: GOALS, JOURNAL, YOU
   ===================================================== */
function renderGoals() {
  $('goals').innerHTML = gls().map((g, i) => {
    const S = STATS[g.cat] || STATS.str, p = Math.min(gProg(g), g.target), done = gDone(g), left = gLeft(g);
    const how = g.kind === 'manual' ? 'Counted by you' : `From “${esc((hab().find(h => h.id === g.quest) || { name: 'a deleted quest' }).name)}” · ${g.period === 'week' ? 'this week' : 'this month'}`;
    return `<div class="goal ${done ? 'done' : ''}" style="--c:${S.c}">
      <div class="gring"><svg viewBox="0 0 76 76"><circle class="b" cx="38" cy="38" r="32" pathLength="100"/>${p ? `<circle class="f" cx="38" cy="38" r="32" pathLength="100" style="stroke-dasharray:${100 * p / g.target} 100"/>` : ''}</svg><span>${Math.round(100 * p / g.target)}%</span></div>
      <div><div class="gn">${esc(g.name)}</div><div class="gs">${p} of ${g.target} · ${how}${left ? ' · ' + left : ''}</div>
        <div class="grow">${done ? `<span class="gtag gold">Reached! +${g.reward} XP</span>` : `<span class="gtag">${S.n}</span><span class="gtag gold">+${g.reward} XP</span>`}
        ${g.kind === 'manual' && !done ? `<span style="margin-left:auto;display:flex;gap:6px"><button class="gbtn" data-gc="-1" data-i="${i}" aria-label="One less">−</button><button class="gbtn plus" data-gc="1" data-i="${i}" aria-label="One more">+</button></span>` : ''}</div></div>
      <button class="gedit" data-ge="${i}" aria-label="Edit goal ${esc(g.name)}">⋯</button></div>`;
  }).join('') || '<p class="empty">No goals yet. Set your first one.</p>';
}

const moodBtns = sel => MOODS.map((m, i) => `<button type="button" data-mood="${i + 1}" style="--m:${m.c}" aria-pressed="${sel === i + 1}">${face(i)}${m.n}</button>`).join('');
// one place that writes a journal entry (mood and/or note) for any day
function saveEntry(d, patch) { startReal(); const before = unlocked(summary()), day = copyDay(d); Object.assign(day, patch); days[d] = finalize(day); save('day-' + d, days[d]); render();
  BADGES.filter(x => unlocked(summary()).has(x.id) && !before.has(x.id)).forEach(x => toast(`Badge unlocked: ${x.n}`, { icon: medal(x) })); }

function renderJournal() {
  const t = today(), td = getDay(t); let o = '';
  $('jMood').innerHTML = moodBtns(td.mood);
  if (document.activeElement !== $('jNote')) $('jNote').value = td.note || '';
  for (let i = 13; i >= 0; i--) { const d = addDays(t, -i), m = getDay(d).mood; o += `<button class="mcol ${d === t ? 'now' : ''}" data-jd="${d}" aria-label="Edit ${fmtDay(d)}${m ? ', mood ' + MOODS[m - 1].n : ''}"><i style="height:${m ? 20 * m : 6}%;${m ? `background:${MOODS[m - 1].c}` : ''}"></i><span>${'SMTWTFS'[parse(d).getDay()]}</span></button>`; }
  $('moodline').innerHTML = o;
  const list = Object.keys(days).filter(d => d !== t && (days[d].mood || days[d].note)).sort().reverse();
  $('entries').innerHTML = list.map(d => { const x = days[d]; return `<button class="entry" data-jd="${d}">${x.mood ? face(x.mood - 1) : '<div class="noface"></div>'}<div><b>${fmtDay(d)}${x.mood ? ` · ${MOODS[x.mood - 1].n}` : ''}</b>${x.note ? `<p>${esc(x.note)}</p>` : '<p class="muted">No note. Tap to write one.</p>'}</div><span class="chev">›</span></button>`; }).join('');
}

function renderYou() {
  const { st, t: xp } = totals(), s = summary(), t = today(), lv = level(xp), tr = tierOf(lv.L);
  $('yav').innerHTML = avatarArt(lv.L);
  $('yname').textContent = hero.name || 'Hero';
  $('ytier').textContent = `Level ${lv.L} · ${tr[1]} ${title(lv.L)} · ${lv.need - lv.into} XP to go`;
  $('yxp').style.width = (100 * lv.into / lv.need) + '%';
  $('rings').innerHTML = CATS.map(k => { const v = st[k], p = (v % 60) / 60 * 100; return `<div class="ring" style="--c:${STATS[k].c}"><svg viewBox="0 0 60 60"><circle class="b" cx="30" cy="30" r="24" pathLength="100"/><circle class="f" cx="30" cy="30" r="24" pathLength="100" style="stroke-dasharray:${p} 100"/></svg><div><div class="n">${STATS[k].n}</div><div class="lv">Lv ${catLv(v)}</div><div class="s">${v} XP</div></div></div>`; }).join('');
  const wk = []; for (let i = 6; i >= 0; i--) { const d = addDays(t, -i); wk.push([d, dayTotal(days[d])]); }
  const max = Math.max(50, ...wk.map(w => w[1]));
  $('weekTotal').textContent = wk.reduce((a, w) => a + w[1], 0) + ' XP';
  $('week').innerHTML = wk.map(([d, v]) => `<div class="wcol ${v ? '' : 'zero'} ${d === t ? 'now' : ''}"><span class="v">${v || ''}</span><div class="bar" style="height:${Math.max(3, 100 * v / max)}%"></div><span class="d">${'SMTWTFS'[parse(d).getDay()]}</span></div>`).join('');
  $('nums').innerHTML = [[s.xp, 'Total XP'], [s.done, 'Quests done'], [s.perfect, 'Perfect days'], [s.streak, 'Day streak'], [s.best, 'Best streak'], [s.goals, 'Goals reached']].map(([v, l]) => `<div class="num"><b>${v}</b><span>${l}</span></div>`).join('');
  const got = unlocked(s);
  $('badgeCount').textContent = `${got.size} of ${BADGES.length}`;
  $('badges').innerHTML = BADGES.map(b => { const has = got.has(b.id), v = Math.min(b.val(s), b.need); return `<div class="badge ${has ? '' : 'locked'}">${medal(b)}<b>${b.n}</b><span>${b.d}</span>${has ? '' : `<div class="bp"><i style="width:${100 * v / b.need}%"></i></div>`}</div>`; }).join('');
  $('hlist').innerHTML = hab().map((h, i) => { const S = STATS[h.stat], what = h.type === 'count' ? `${h.target}× a day` : h.type === 'time' ? `${h.target} min${h.kinds && h.kinds.length ? ' · ' + h.kinds.slice(0, 3).map(esc).join('/') + (h.kinds.length > 3 ? '…' : '') : ''}` : 'Tick'; return `<li><button class="hrow" data-edit="${i}" style="--c:${S.c}"><div class="ic"><svg viewBox="0 0 16 16">${S.ic}</svg></div><div><div class="t">${esc(h.name)}</div><div class="m">${S.n} · ${what} · +${h.xp} XP${h.time ? ' · ' + esc(h.time) : ''}</div></div><span class="chev">›</span></button></li>`; }).join('');
  if (document.activeElement !== $('hname')) $('hname').value = hero.name || 'Hero';
  setRadio('theme', hero.theme || 'time');
  $('sound').checked = hero.sound !== false; $('qrem').checked = !!hero.qrem;
}

/* ---------- day / night mode ---------- */
// 'time' = day mode 07:00–20:00, night mode otherwise. Tapping the sun/moon overrides it until the next switch.
const DAY_START = 7, NIGHT_START = 20;
const isDayHour = (d = new Date()) => d.getHours() >= DAY_START && d.getHours() < NIGHT_START;
function nextSwitch(d = new Date()) { const n = new Date(d); const h = d.getHours(); if (h < DAY_START) n.setHours(DAY_START, 0, 0, 0); else if (h < NIGHT_START) n.setHours(NIGHT_START, 0, 0, 0); else { n.setDate(n.getDate() + 1); n.setHours(DAY_START, 0, 0, 0); } return n.getTime(); }
const hhmm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function effectiveMode() {
  const t = hero.theme || 'time';
  if (t === 'light' || t === 'dark') return t;
  if (t === 'auto') return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const o = hero.themeOverride; if (o && Date.now() < o.until) return o.mode;
  return isDayHour() ? 'light' : 'dark';
}
// round 24h clock: midnight at the top, day hours gold, night hours indigo; the strong part is time already passed
function renderClock() {
  const d = new Date(), now = d.getHours() + d.getMinutes() / 60, R = 44, C = 2 * Math.PI * R;
  const seg = (a, b, col, op, w) => b <= a ? '' : `<circle cx="50" cy="50" r="${R}" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-dasharray="${(b - a) / 24 * C} ${C}" stroke-dashoffset="${-a / 24 * C}" transform="rotate(-90 50 50)"/>`;
  const NIGHT = '#7b6cf0', DAYC = '#ffb547';
  const parts = [[0, DAY_START, NIGHT], [DAY_START, NIGHT_START, DAYC], [NIGHT_START, 24, NIGHT]];
  let o = parts.map(([a, b, col]) => seg(a, b, col, .22, 6)).join('');
  o += parts.map(([a, b, col]) => seg(a, Math.min(b, now), col, 1, 6)).join('');
  const ang = (now / 24) * 2 * Math.PI - Math.PI / 2, x = 50 + R * Math.cos(ang), y = 50 + R * Math.sin(ang);
  o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="fill:#fff" stroke="${isDayHour(d) ? DAYC : NIGHT}" stroke-width="2.5"/>`;
  $('clock').innerHTML = o;
  $('clkTime').textContent = nowHM(); $('clkPct').textContent = Math.round(100 * now / 24) + '%';
  $('clockbox').setAttribute('aria-label', `${nowHM()}, ${Math.round(100 * now / 24)}% of the day has passed`);
}
function applyTheme() {
  const t = hero.theme || 'time', root = document.documentElement, mode = effectiveMode();
  if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = mode;
  const dark = mode === 'dark';
  document.querySelector('meta[name=theme-color]').content = dark ? '#141220' : '#fdf7f1';
  $('themeBtn').setAttribute('aria-label', dark ? 'Switch to day mode' : 'Switch to night mode'); $('themeBtn').classList.toggle('dark', dark);
  const o = hero.themeOverride;
  $('lookHelp').textContent = t === 'time' ? (o && Date.now() < o.until ? `${o.mode === 'dark' ? 'Night' : 'Day'} until ${hhmm(o.until)}, then back to the clock` : `Day ${String(DAY_START).padStart(2, '0')}:00–${NIGHT_START}:00, night after`) : t === 'auto' ? 'Follows your device' : '';
}
function render() { applyTheme(); renderToday(); renderCal(); renderGoals(); renderJournal(); renderYou(); }

/* =====================================================
   TABS
   ===================================================== */
const TABS = ['today', 'cal', 'goals', 'journal', 'you'];
let depth = 0;   // how many in-app pages deep we are, so Back knows where to go
function showTab(t, push = true) {
  if (!TABS.includes(t)) t = 'today';
  if (push && t !== tab) { history.pushState(null, '', '#' + t); depth++; }
  tab = t;
  for (const v of TABS) $('v-' + v).hidden = v !== t;
  document.querySelectorAll('.tabs button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
}
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); });
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) showTab(b.dataset.go); });
window.addEventListener('popstate', () => { depth = Math.max(0, depth - 1); closeAllSheets(); showTab(location.hash.slice(1), false); });
document.addEventListener('click', e => { if (e.target.closest('[data-back]')) { if (depth > 0) history.back(); else showTab('today'); } });
function closeAllSheets() { document.querySelectorAll('.sheet-wrap').forEach(w => w.hidden = true); }
document.addEventListener('click', e => { const x = e.target.closest('[data-close]'); if (x) x.closest('.sheet-wrap').hidden = true; });

/* =====================================================
   FEEDBACK: sound, buzz, floating XP, confetti, pop-ups, toasts
   ===================================================== */
let actx = null;
function beep(notes, len = .09, type = 'triangle', vol = .12) {
  if (hero.sound === false) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * len; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + len * 1.8); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + len * 2); });
  } catch (e) {}
}
const SFX = { tick: () => beep([660, 990]), step: () => beep([520], .07), undo: () => beep([440, 330], .07, 'sine', .08), chest: () => beep([523, 659, 784, 1047], .1), level: () => beep([392, 523, 659, 784, 1047, 1319], .11, 'square', .07), ding: () => beep([880, 1175, 880], .14, 'sine', .14), soft: () => beep([587, 784], .1, 'sine', .08) };
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function floatXP(el, txt) { if (!el) return; const r = el.getBoundingClientRect(), f = document.createElement('span'); f.className = 'float'; f.textContent = txt; f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1000); }
function hop() { const h = $('heroWrap'); h.classList.remove('hop'); void h.offsetWidth; h.classList.add('hop'); }
function confetti() {
  if (reduced) return;
  const c = $('confetti'), x = c.getContext('2d'), dp = devicePixelRatio, W = c.width = innerWidth * dp, H = c.height = innerHeight * dp;
  const cols = ['#ff7f5c', '#ffb547', '#2fbf8a', '#5b8cff', '#ec6fb3', '#9a86f4'];
  const ps = Array.from({ length: 150 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 22 * dp, vy: (-Math.random() * 22 - 8) * dp, s: (6 + Math.random() * 6) * dp, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0] }));
  const t0 = performance.now();
  (function frame(now) { x.clearRect(0, 0, W, H); for (const p of ps) { p.vy += .7 * dp; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); x.restore(); } if (now - t0 < 2200) requestAnimationFrame(frame); else x.clearRect(0, 0, W, H); })(t0);
}
const queue = [], later = []; let showing = false;
function celebrate(m) { queue.push(m); if (!showing) nextModal(); }
function nextModal() {
  const m = queue.shift(); if (!m) { showing = false; later.splice(0).forEach((f, i) => setTimeout(f, 300 + i * 3300)); return; }
  showing = true; $('mArt').innerHTML = m.art; $('mKick').textContent = m.kick; $('mTitle').textContent = m.title; $('mTxt').textContent = m.txt;
  $('modal').hidden = false; m.sfx && m.sfx(); if (m.confetti !== false) confetti(); buzz([30, 40, 30]); setTimeout(() => $('mOk').focus(), 50);
}
$('mOk').onclick = () => { $('modal').hidden = true; nextModal(); };
let tT = null;
function toast(msg, opts = {}) { $('tmsg').textContent = msg; $('tic').innerHTML = opts.icon || ''; $('tbtn').hidden = !opts.undo; $('toast').className = 'toast on'; clearTimeout(tT); tT = setTimeout(() => $('toast').className = 'toast', opts.undo ? 5000 : 3200); }

/* =====================================================
   SAVING (Claude account inside Claude, browser storage elsewhere)
   ===================================================== */
function status(s) { $('status').textContent = s; }
function saveLocal() { try { localStorage.setItem('levelup-life', JSON.stringify({ habits, goals: goalsList, events, rems, todos, days: demo ? {} : days, hero })); status('Saved in this browser.'); } catch (e) { status('Could not save in this browser.'); } }
function save(k, v) { pend[k] = v; if (store === 'local') { delete pend[k]; saveLocal(); } else if (store === 'db') { clearTimeout(flushT); flushT = setTimeout(flush, 300); } }
function flush() { for (const k of Object.keys(pend)) { const v = JSON.parse(JSON.stringify({ ...pend[k], key: k })); delete pend[k]; chain = chain.then(() => col.doc(k).set(v)).then(() => status('Saved to your Claude account.'), () => status('Could not save. Check your connection.')); } }
function migrate() {
  if (!hero.themeV2) hero = { ...hero, theme: 'time', themeOverride: null, themeV2: true };
  if (habits) habits = habits.map(h => ({ type: 'check', ...h })).map(h => {
    const d = DEF.find(x => x.id === h.id);
    if (h.id === 'walk' && h.name === 'Go for a walk') return { ...h, ...d };
    if (h.id === 'draw' && h.name === 'Draw or make') return { ...h, ...d };
    if (h.id === 'workout' && !h.kinds && d) return { ...h, kinds: d.kinds };
    return h;
  });
  // older saves kept reminders and calendar items together: split them
  if (events && events.some(e => e.rep && e.rep !== 'none')) {
    if (!rems) rems = events.filter(e => e.rep && e.rep !== 'none');
    events = events.filter(e => !e.rep || e.rep === 'none').map(e => ({ cat: 'int', xp: 30, ...e }));
  }
}
function useLocal() {
  if (store) return; store = 'local';
  try { const s = JSON.parse(localStorage.getItem('levelup-life') || localStorage.getItem('habit-quest') || 'null'); if (s) { habits = s.habits || null; goalsList = s.goals || null; events = s.events || null; rems = s.rems || null; todos = s.todos || null; days = s.days || {}; hero = { ...hero, ...(s.hero || {}) }; } } catch (e) {}
  migrate(); demo = !Object.keys(days).length && !hero.demoOff; if (demo) days = demoDays();
  for (const k in pend) delete pend[k];
  status('Saved in this browser.'); render();
}
function apply(snap) {
  if (snap.metadata && snap.metadata.fromCache && !snap.docs.length) return;
  const nd = {}; let nh = null, hr = null, ng = null, ne = null, nr = null, nt = null;
  for (const d of snap.docs) { const v = d.data(); const k = v.key || d.id; if (k === 'habits') nh = v.list; else if (k === 'goals') ng = v.list; else if (k === 'events') ne = v.list; else if (k === 'rems') nr = v.list; else if (k === 'todos') nt = v.lists; else if (k === 'hero') hr = v; else if (k.startsWith('day-') && v.date) nd[v.date] = v; }
  if (!pend.habits) habits = nh; if (!pend.goals) goalsList = ng; if (!pend.events) events = ne; if (!pend.rems) rems = nr; if (!pend.todos) todos = nt; if (hr && !pend.hero) hero = { ...hero, ...hr };
  migrate();
  const hasReal = Object.keys(nd).length > 0;
  for (const k in pend) if (k.startsWith('day-') && days[k.slice(4)]) nd[k.slice(4)] = days[k.slice(4)];
  demo = !hasReal && !hero.demoOff && !Object.keys(pend).length; days = demo ? demoDays() : nd; render();
}
async function boot() {
  render(); tab = ''; showTab(location.hash.slice(1), false); history.replaceState(null, '', '#' + tab);
  const c = window.claude; if (!c || !c.use) { useLocal(); return; }
  const tm = setTimeout(useLocal, 10000);
  try {
    const db = await c.use('db'); const u = db && await c.use('user'); const id = u && await u.id();
    if (!db || !id || store) { clearTimeout(tm); useLocal(); return; }
    col = db.collection('data/users/' + id);
    col.onSnapshot(s => { clearTimeout(tm); if (store === 'local') return; if (!store) { store = 'db'; status('Saved to your Claude account.'); if (Object.keys(pend).length) flush(); } apply(s); }, () => { clearTimeout(tm); useLocal(); });
  } catch (e) { clearTimeout(tm); useLocal(); }
}
function startReal() { if (!demo) return; demo = false; days = {}; hero = { ...hero, demoOff: true }; save('hero', hero); toast('Fresh start! Your real progress begins now.'); }

/* =====================================================
   ACTIONS: logging quests (with all the feedback)
   ===================================================== */
function setVal(id, fn, d = viewDate, kind) {
  startReal();
  const h = hab().find(x => x.id === id); if (!h) return;
  const before = { L: level(totals().t).L, perfect: isPerfect(getDay(d)), badges: unlocked(summary()), xp: dayTotal(days[d]) };
  const day = copyDay(d), old = day.done[id] || 0, v = fn(old, h);
  if (v) day.done[id] = v; else delete day.done[id];
  if (kind !== undefined) { if (kind && v) day.kind[id] = kind; else delete day.kind[id]; }
  days[d] = finalize(day); save('day-' + d, days[d]);
  const gained = dayTotal(days[d]) - before.xp, won = claimGoals();
  render();
  const tileEl = document.querySelector(`[data-tile="${CSS.escape(id)}"]`);
  if (gained > 0) { if (tileEl) { tileEl.classList.add('pop'); floatXP(tileEl, `+${gained} XP`); } hop(); buzz(12); (h.type === 'count' && prog(h, day) < 1 ? SFX.step : SFX.tick)(); }
  else if (gained < 0 || v < old) { SFX.undo(); buzz(8); }
  afterGain(before, d, won);
}
function afterGain(before, d, won = []) {
  const after = { L: level(totals().t).L, perfect: isPerfect(getDay(d)), badges: unlocked(summary()) };
  if (after.perfect && !before.perfect) celebrate({ art: chestArt(), kick: 'Daily chest opened', title: 'Perfect day!', txt: `Every quest done. +${PERFECT_BONUS} bonus XP.`, sfx: SFX.chest });
  won.forEach(g => celebrate(goalWin(g)));
  if (after.L > before.L) celebrate({ art: avatarArt(after.L), kick: 'Level up', title: `Level ${after.L}`, txt: `You’re now a ${title(after.L)}.${TIERS.some(x => x[0] === after.L) ? ` Your frame upgraded to ${tierOf(after.L)[1]}!` : ''}`, sfx: SFX.level });
  const fresh = BADGES.filter(b => after.badges.has(b.id) && !before.badges.has(b.id)).map(b => () => { toast(`Badge unlocked: ${b.n}`, { icon: medal(b) }); SFX.tick(); });
  if (showing) later.push(...fresh); else fresh.forEach((f, i) => setTimeout(f, i * 3300));
}
const goalWin = g => ({ art: medal({ c: STATS[g.cat].c, ic: IC.star }), kick: 'Goal reached', title: g.name, txt: `+${g.reward} XP to ${STATS[g.cat].n}. Set the bar higher?`, sfx: SFX.chest });
const chestArt = () => `<svg viewBox="0 0 32 32" style="width:96px;height:96px"><rect x="4" y="13" width="24" height="14" rx="3" fill="#ffb547"/><path d="M4 15a12 9 0 0 1 24 0z" fill="#ff8f6b" transform="rotate(-28 4 15)"/><rect x="14" y="16" width="4" height="5" rx="1" fill="#fff"/></svg>`;

$('sections').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = b.dataset.id;
  if (a === 'time') { openLog(id); return; }
  setVal(id, (v, h) => a === 'tog' ? (v ? 0 : 1) : a === 'inc' ? (v >= h.target ? v : v + 1) : Math.max(v - 1, 0));
});
$('sections').addEventListener('click', e => { const b = e.target.closest('[data-logcat]'); if (b) openSheet(-1, true, 'once', b.dataset.logcat); });

/* ---------- log minutes pop-up ---------- */
let logId = null, logVal = 30, logKind = '';
function openLog(id) {
  const h = hab().find(x => x.id === id); if (!h) return; logId = id;
  const cur = (getDay(viewDate).done || {})[id] || 0; logVal = cur || h.target;
  const kinds = h.kinds || []; logKind = (getDay(viewDate).kind || {})[id] || kinds[0] || '';
  $('lKindRow').hidden = !kinds.length;
  $('lKinds').innerHTML = kinds.map(k => `<button type="button" data-kind="${esc(k)}">${esc(k)}</button>`).join('');
  $('lTitle').textContent = h.name; $('lSub').textContent = `${h.target} min = +${h.xp} XP. Do more, earn more (up to 3×).`;
  const pre = [...new Set([15, 30, 45, 60, 90, h.target])].sort((a, b) => a - b);
  $('lPresets').innerHTML = pre.map(m => `<button type="button" data-min="${m}">${m} min</button>`).join('');
  $('lDel').hidden = !cur; syncLog(); $('lsheet').hidden = false;
}
function syncLog() {
  const h = hab().find(x => x.id === logId); if (!h) return;
  $('lVal').textContent = logVal; $('lXp').textContent = `+${Math.round(h.xp * Math.min(logVal / h.target, 3))} XP`;
  document.querySelectorAll('#lPresets button').forEach(b => b.classList.toggle('on', +b.dataset.min === logVal));
  document.querySelectorAll('#lKinds button').forEach(b => b.classList.toggle('on', b.dataset.kind === logKind));
  $('lTitle').textContent = h.name + (logKind ? ' · ' + logKind : '');
}
$('lKinds').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b) { logKind = b.dataset.kind; syncLog(); } });
$('lPresets').addEventListener('click', e => { const b = e.target.closest('[data-min]'); if (b) { logVal = +b.dataset.min; syncLog(); } });
$('lMinus').onclick = () => { logVal = Math.max(5, logVal - 5); syncLog(); };
$('lPlus').onclick = () => { logVal = Math.min(600, logVal + 5); syncLog(); };
const closeLog = () => { $('lsheet').hidden = true; };
$('lCancel').onclick = closeLog;
$('lsheet').addEventListener('click', e => { if (e.target === $('lsheet')) closeLog(); });
$('lform').addEventListener('submit', e => { e.preventDefault(); closeLog(); const v = logVal, k = logKind; setVal(logId, () => v, viewDate, k); });
$('lDel').onclick = () => { closeLog(); setVal(logId, () => 0, viewDate, ''); };

/* ---------- calendar ticks on Today ---------- */
$('sched').addEventListener('click', e => {
  const b = e.target.closest('[data-evt]'); if (!b) return;
  startReal(); const t = today(), day = copyDay(t), id = b.dataset.evt;
  day.ev[id] = !day.ev[id]; if (!day.ev[id]) delete day.ev[id];
  days[t] = finalize(day); save('day-' + t, days[t]); renderSched();
  if (day.ev[id]) { SFX.soft(); buzz(10); } else SFX.undo();
});

/* ---------- calendar quests: tap to complete ---------- */
function spClick(e) {
  const b = e.target.closest('[data-sp]'); if (!b) return;
  startReal(); const d = viewDate, id = b.dataset.sp, ev = evs().find(x => x.id === id); if (!ev) return;
  const before = { L: level(totals().t).L, perfect: isPerfect(getDay(d)), badges: unlocked(summary()), xp: dayTotal(days[d]) };
  const day = copyDay(d); day.sp[id] = !day.sp[id]; if (!day.sp[id]) delete day.sp[id];
  days[d] = finalize(day); save('day-' + d, days[d]);
  const gained = dayTotal(days[d]) - before.xp, won = claimGoals(); render();
  const el = document.querySelector(`[data-sptile="${CSS.escape(id)}"]`);
  if (gained > 0) { if (el) { el.classList.add('pop'); floatXP(el, `+${gained} XP`); } hop(); buzz(12); SFX.chest(); }
  else if (day.sp[id]) { SFX.soft(); buzz(10); } else { SFX.undo(); buzz(8); }
  afterGain(before, d, won);
}
$('sections').addEventListener('click', spClick);
$('sched').addEventListener('click', e => { if (e.target.closest('[data-sp]')) spClick(e); });

/* ---------- mood + note (no XP) ---------- */
/* ---------- journal page: write today, edit any day ---------- */
$('jMood').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (!b) return; const m = +b.dataset.mood; saveEntry(today(), { mood: getDay(today()).mood === m ? 0 : m }); SFX.soft(); });
$('jSave').onclick = () => { saveEntry(today(), { note: $('jNote').value.trim() }); $('jwSaved').textContent = 'Saved ' + nowHM(); SFX.soft(); toast('Entry saved.'); };
let jDay = null, jMoodSel = 0;
function openEntry(d) {
  jDay = d; const x = getDay(d); jMoodSel = x.mood || 0;
  $('jsTitle').textContent = d === today() ? 'Today' : fmtDay(d);
  $('jsMood').innerHTML = moodBtns(jMoodSel); $('jsNote').value = x.note || '';
  $('jsheet').hidden = false; setTimeout(() => $('jsNote').focus(), 50);
}
$('jsMood').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (!b) return; const m = +b.dataset.mood; jMoodSel = jMoodSel === m ? 0 : m; $('jsMood').innerHTML = moodBtns(jMoodSel); });
document.addEventListener('click', e => { const b = e.target.closest('[data-jd]'); if (b) openEntry(b.dataset.jd); });
$('jsCancel').onclick = () => { $('jsheet').hidden = true; };
$('jsheet').addEventListener('click', e => { if (e.target === $('jsheet')) $('jsheet').hidden = true; });
$('jform').addEventListener('submit', e => { e.preventDefault(); $('jsheet').hidden = true; saveEntry(jDay, { mood: jMoodSel, note: $('jsNote').value.trim() }); SFX.soft(); toast('Entry saved.'); });
$('jsDel').onclick = () => { $('jsheet').hidden = true; saveEntry(jDay, { mood: 0, note: '' }); toast('Entry cleared.'); };

$('moodPick').addEventListener('click', e => {
  const b = e.target.closest('[data-mood]'); if (!b) return;
  startReal(); const t = today(), day = copyDay(t), m = +b.dataset.mood, before = unlocked(summary());
  day.mood = day.mood === m ? 0 : m; days[t] = finalize(day); save('day-' + t, days[t]); render(); SFX.soft();
  const fresh = BADGES.filter(x => unlocked(summary()).has(x.id) && !before.has(x.id)); fresh.forEach(x => toast(`Badge unlocked: ${x.n}`, { icon: medal(x) }));
});
$('note').addEventListener('change', e => { startReal(); const t = today(), day = copyDay(t); day.note = e.target.value.trim(); days[t] = finalize(day); save('day-' + t, days[t]); renderJournal(); toast('Note saved.'); });

/* =====================================================
   CALENDAR PAGE + EVENT POP-UP + NOTIFICATIONS
   ===================================================== */
$('mPrev').onclick = () => { const [y, m] = calMonth.split('-').map(Number); calMonth = ymd(new Date(y, m - 2, 1)).slice(0, 7); renderCal(); };
$('mNext').onclick = () => { const [y, m] = calMonth.split('-').map(Number); calMonth = ymd(new Date(y, m, 1)).slice(0, 7); renderCal(); };
$('month').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) { calSel = b.dataset.day; if (calSel.slice(0, 7) !== calMonth) calMonth = calSel.slice(0, 7); renderCal(); openDay(calSel); } });
// the day pop-up: that day's events (tap to edit), add one, and for past days how the day went
function openDay(d) {
  const t = today(), list = specialsOn(d).filter(e => e.src !== 'log');
  $('dsTitle').textContent = d === t ? 'Today' : d === addDays(t, 1) ? 'Tomorrow' : fmtDay(d);
  $('dsEvents').innerHTML = list.length ? `<span class="lbl">Events</span>` + list.map(e => `<button class="evcard" data-eedit="${esc(e.id)}"><span class="et">${e.time ? esc(e.time) : 'All day'}</span><div><div class="en">${esc(e.name)}</div>${e.note ? `<div class="ex">${esc(e.note)}</div>` : ''}</div><span class="chev">›</span></button>`).join('') : `<p class="muted">Nothing planned${d < t ? '' : ' yet'}.</p>`;
  $('dsAdd').hidden = d < t;
  $('dsSum').innerHTML = d < t ? daySummary(d) : '';
  $('dsheet').hidden = false;
}
$('dsEvents').addEventListener('click', e => { const b = e.target.closest('[data-eedit]'); if (b) { $('dsheet').hidden = true; openEvent(b.dataset.eedit); } });
$('dsAdd').onclick = () => { $('dsheet').hidden = true; openEvent(null); };
$('dsheet').addEventListener('click', e => { if (e.target === $('dsheet')) $('dsheet').hidden = true; });
$('addRem').onclick = () => openRem(null);
let eId = null;
$('eCat').innerHTML = CATS.map(k => `<label><input type="radio" name="eCat" value="${k}"><span><i style="background:${STATS[k].c}"></i>${STATS[k].n}</span></label>`).join('');
$('eXp').innerHTML = SP_XP.map(x => `<label><input type="radio" name="eXp" value="${x}"><span>+${x}</span></label>`).join('');
function openEvent(id) {
  eId = id; const ev = id ? evs().find(x => x.id === id) : { name: '', date: calSel, time: '', cat: 'int', xp: 30, remind: true, note: '' };
  $('eTitle').textContent = id ? 'Edit calendar event' : 'New calendar event';
  $('eName').value = ev.name; $('eDate').value = ev.date; $('eTime').value = ev.time || ''; setRadio('eCat', ev.cat || 'int'); setRadio('eXp', SP_XP.includes(ev.xp) ? ev.xp : 30);
  $('eRem').checked = ev.remind !== false; $('eNote').value = ev.note || '';
  $('eDel').hidden = !id; $('esheet').hidden = false; setTimeout(() => $('eName').focus(), 50);
}
const closeEvent = () => { $('esheet').hidden = true; };

$('eCancel').onclick = closeEvent;
$('esheet').addEventListener('click', e => { if (e.target === $('esheet')) closeEvent(); });
function setEvents(list) { events = list; save('events', { list }); for (const d in days) days[d] = finalize({ ...days[d] }); render(); }
$('eform').addEventListener('submit', e => {
  e.preventDefault();
  const q = { name: $('eName').value.trim() || 'Calendar quest', date: $('eDate').value || today(), time: $('eTime').value, cat: radio('eCat'), xp: +radio('eXp'), remind: $('eRem').checked, note: $('eNote').value.trim() };
  const list = evs().map(x => ({ ...x }));
  if (eId) { const i = list.findIndex(x => x.id === eId); list[i] = { ...list[i], ...q }; } else list.push({ id: 'e' + Date.now().toString(36), ...q });
  calSel = q.date; calMonth = q.date.slice(0, 7); setEvents(list); closeEvent(); SFX.tick(); openDay(q.date);
  if (q.remind && q.time) askNotify();
  toast(q.date === today() ? 'Added to today’s reminders.' : `Added to ${fmtDay(q.date, { weekday: 'long', day: 'numeric', month: 'short' })}.`);
});
$('eDel').onclick = () => { const d = (evs().find(x => x.id === eId) || {}).date; const list = evs().filter(x => x.id !== eId); setEvents(list); closeEvent(); toast('Event deleted.'); if (d) openDay(d); };

/* ---------- to-do lists ---------- */
let openList = null;
const LIST_IC = '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>';
function setTodos(lists) { todos = lists; save('todos', { lists }); renderTodo(); }
function renderTodo() {
  const pane = $('todoPane'), L = tds();
  if (openList && !L.find(l => l.id === openList)) openList = null;
  if (!openList) {
    pane.innerHTML = `<button class="newbtn top" data-newlist style="--nc:#2fbf8a"><span class="np">+</span>New list</button><div class="tlists">${L.map(l => { const n = l.items.length, d = l.items.filter(i => i.done).length;
      return `<button class="tlist" data-tl="${esc(l.id)}" style="--c:${l.color || '#5b8cff'}"><span class="ti"><svg viewBox="0 0 24 24">${LIST_IC}</svg></span><div><b>${esc(l.name)}</b><small>${n ? (d === n ? 'All done!' : `${n - d} left · ${d} of ${n} done`) : 'Empty list'}</small><div class="mbar"><i style="width:${n ? 100 * d / n : 0}%;background:var(--c)"></i></div></div><span class="chev">›</span></button>`; }).join('')}</div>`;
    return;
  }
  const l = L.find(x => x.id === openList), items = [...l.items].sort((a, b) => a.done - b.done);
  const keepFocus = document.activeElement && document.activeElement.id === 'tiText';
  pane.innerHTML = `<div class="tlhead"><button class="linkbtn" data-tlback>‹ All lists</button><button class="linkbtn" data-tldel style="color:#e0533b">Delete list</button></div>
    <input class="tlname" id="tlname" value="${esc(l.name)}" maxlength="40" aria-label="List name">
    <div class="tlcolors">${TODO_COLORS.map(c => `<button class="${c === l.color ? 'on' : ''}" style="--sw:${c}" data-tlc="${c}" aria-label="Colour"></button>`).join('')}</div>
    <form class="tiadd" id="tiadd" style="--c:${l.color || '#5b8cff'}"><button class="tiplus" type="submit" aria-label="Add to-do">+</button><input id="tiText" maxlength="120" placeholder="Add a to-do" autocomplete="off" enterkeyhint="done"></form>
    <ul class="titems" style="--c:${l.color || '#5b8cff'}">${items.map(i => `<li class="titem ${i.done ? 'done' : ''}"><button class="tck" data-ti="${esc(i.id)}" aria-pressed="${i.done}" aria-label="${i.done ? 'Undo' : 'Done'}: ${esc(i.text)}"><span class="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button><span>${esc(i.text)}</span><button class="tx" data-tix="${esc(i.id)}" aria-label="Remove ${esc(i.text)}">✕</button></li>`).join('') || '<li class="muted" style="padding:8px 4px">Nothing here yet. Add your first to-do above.</li>'}</ul>
    ${l.items.some(i => i.done) ? '<button class="softbtn" data-tlclear>Clear done items</button>' : ''}`;
  if (keepFocus) $('tiText').focus();
}
function newList() {
  const id = 't' + Date.now().toString(36), color = TODO_COLORS[tds().length % TODO_COLORS.length];
  openList = id; setTodos([...tds().map(l => ({ ...l })), { id, name: 'New list', color, items: [] }]); renderCal();
  setTimeout(() => { const n = $('tlname'); if (n) { n.focus(); n.select(); } }, 30);
}
function editList(fn) { setTodos(tds().map(l => l.id === openList ? fn({ ...l, items: l.items.map(i => ({ ...i })) }) : l)); }
$('todoPane').addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-newlist]')) return newList();
  const tl = t.closest('[data-tl]'); if (tl) { openList = tl.dataset.tl; renderCal(); return; }
  if (t.closest('[data-tlback]')) { openList = null; renderCal(); return; }
  if (t.closest('[data-tldel]')) { const l = tds().find(x => x.id === openList); openList = null; setTodos(tds().filter(x => x.id !== l.id)); renderCal(); toast(`Deleted “${l.name}”.`); return; }
  if (t.closest('[data-tlclear]')) { editList(l => ({ ...l, items: l.items.filter(i => !i.done) })); return; }
  const c = t.closest('[data-tlc]'); if (c) { editList(l => ({ ...l, color: c.dataset.tlc })); return; }
  const x = t.closest('[data-tix]'); if (x) { editList(l => ({ ...l, items: l.items.filter(i => i.id !== x.dataset.tix) })); return; }
  const k = t.closest('[data-ti]'); if (k) {
    let finished = false;
    editList(l => { const items = l.items.map(i => i.id === k.dataset.ti ? { ...i, done: !i.done } : i); finished = items.length > 1 && items.every(i => i.done) && !l.items.every(i => i.done); return { ...l, items }; });
    const nowDone = tds().find(l => l.id === openList).items.find(i => i.id === k.dataset.ti).done;
    if (nowDone) { SFX.soft(); buzz(10); } else SFX.undo();
    if (finished) { confetti(); SFX.chest(); toast('List complete!'); }
  }
});
$('todoPane').addEventListener('submit', e => {
  if (e.target.id !== 'tiadd') return; e.preventDefault();
  const txt = $('tiText').value.trim(); if (!txt) return;
  editList(l => ({ ...l, items: [...l.items, { id: 'i' + Date.now().toString(36), text: txt, done: false }] })); $('tiText').value = ''; $('tiText').focus(); SFX.tick();
});
$('todoPane').addEventListener('change', e => { if (e.target.id === 'tlname') editList(l => ({ ...l, name: e.target.value.trim() || 'List' })); });

/* ---------- reminders ---------- */
let rId = null;
function syncRem() { const r = radio('rRep'); $('rDateRow').hidden = r === 'daily' || r === 'weekdays'; $('rDateLbl').textContent = r === 'weekly' ? 'Starting (repeats on this weekday)' : 'Day'; }
document.querySelectorAll('input[name=rRep]').forEach(x => x.addEventListener('change', syncRem));
function openRem(id) {
  rId = id; const r = id ? rms().find(x => x.id === id) : { name: '', time: '', rep: 'daily', date: today(), remind: true, note: '' };
  $('rTitle').textContent = id ? 'Edit reminder' : 'New reminder';
  $('rName').value = r.name; $('rTime').value = r.time || ''; setRadio('rRep', r.rep); $('rDate').value = r.date || today(); $('rRem').checked = r.remind !== false; $('rNote').value = r.note || '';
  syncRem(); $('rDel').hidden = !id; $('rsheet').hidden = false; setTimeout(() => $('rName').focus(), 50);
}
const closeRem = () => { $('rsheet').hidden = true; };
$('remList').addEventListener('click', e => { const b = e.target.closest('[data-redit]'); if (b) openRem(b.dataset.redit); });
$('rCancel').onclick = closeRem;
$('rsheet').addEventListener('click', e => { if (e.target === $('rsheet')) closeRem(); });
function setRems(list) { rems = list; save('rems', { list }); render(); }
$('rform').addEventListener('submit', e => {
  e.preventDefault();
  const rep = radio('rRep'), q = { name: $('rName').value.trim() || 'Reminder', time: $('rTime').value, rep, date: rep === 'daily' || rep === 'weekdays' ? (rId ? (rms().find(x => x.id === rId) || {}).date || today() : today()) : ($('rDate').value || today()), remind: $('rRem').checked, note: $('rNote').value.trim() };
  const list = rms().map(x => ({ ...x }));
  if (rId) { const i = list.findIndex(x => x.id === rId); list[i] = { ...list[i], ...q }; } else list.push({ id: 'r' + Date.now().toString(36), ...q });
  setRems(list); closeRem(); SFX.tick(); toast('Reminder saved.');
  if (q.remind && q.time) askNotify();
});
$('rDel').onclick = () => { setRems(rms().filter(x => x.id !== rId)); closeRem(); toast('Reminder deleted.'); };
document.querySelectorAll('input[name=calView]').forEach(x => x.addEventListener('change', renderCal));
// "Edit ›" on Today's reminders opens Plan on the Reminders side
document.addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; setRadio('calView', b.dataset.plan); showTab('cal'); renderCal(); });

const notifState = () => ('Notification' in window) ? Notification.permission : 'unsupported';
// only shown when something's wrong; otherwise permission is asked the first time you save with "Notify me" on
function renderNotif() {
  const s = notifState(), v = radio('calView');
  $('notifCard').hidden = v === 'todo' || s === 'granted' || s === 'default';
  $('notifTxt').textContent = s === 'denied' ? 'Notifications are blocked in your browser settings, so reminders only pop up inside the app.' : 'This browser can’t show notifications, so reminders only pop up inside the app.';
}
async function askNotify() {
  if (notifState() !== 'default') return;
  try { await Notification.requestPermission(); } catch (e) {}
  if (notifState() === 'granted') ping('Notifications are on', 'You’ll be pinged when a reminder is due.');
  renderNotif();
}
function ping(title, body) {
  try { if (notifState() === 'granted') new Notification(title, { body, tag: title + body }); } catch (e) {}
}
// check every 20 s: fire each reminder once, at (or just after) its time
const fired = new Set(JSON.parse(sessionStorage.getItem('lul-fired') || '[]'));
function checkReminders() {
  const t = today(), now = nowHM(), day = getDay(t);
  const due = [];
  for (const e of remsOn(t)) if (e.remind !== false && e.time && e.time <= now && !(day.ev || {})[e.id]) due.push({ k: 'r' + e.id + t, time: e.time, title: e.name, body: e.note || `It’s ${e.time}` });
  for (const e of specialsOn(t)) if (e.remind !== false && e.time && e.time <= now && !spDone(e, day)) due.push({ k: 'e' + e.id + t, time: e.time, title: e.name, body: e.note || `It’s ${e.time}` });
  if (hero.qrem) for (const h of hab()) if (h.time && h.time <= now && prog(h, day) < 1) due.push({ k: 'q' + h.id + t, time: h.time, title: `Quest: ${h.name}`, body: `+${h.xp} XP waiting` });
  for (const d of due) {
    if (fired.has(d.k)) continue; fired.add(d.k);
    const [hh, mm] = now.split(':').map(Number), mins = hh * 60 + mm;
    const [eh, em] = (d.time || '00:00').split(':').map(Number);
    if (mins - (eh * 60 + em) > 15) continue;          // only ping if we're within 15 min of the time
    ping(d.title, d.body); SFX.ding(); buzz([80, 60, 80]); toast(`Reminder: ${d.title}`);
  }
  try { sessionStorage.setItem('lul-fired', JSON.stringify([...fired])); } catch (e) {}
  if (tab === 'today') renderSched();
}

/* =====================================================
   YOU PAGE: settings + quest pop-up
   ===================================================== */
function setHabits(list) { habits = list; save('habits', { list }); render(); }
$('yav').onclick = () => $('photoIn').click();
$('photoBtn2').onclick = () => $('photoIn').click();
$('herocard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTab('you'); } });

$('photoBtn').onclick = () => $('photoIn').click();
$('photoIn').addEventListener('change', e => { loadPhoto(e.target.files[0]); e.target.value = ''; });
$('photoDel').onclick = () => { const { photo, ...rest } = hero; hero = { ...rest, photo: '' }; save('hero', hero); render(); };
$('hname').addEventListener('change', e => { hero = { ...hero, name: e.target.value.trim() || 'Hero' }; save('hero', hero); render(); });
$('themeBtn').onclick = () => {
  const want = effectiveMode() === 'dark' ? 'light' : 'dark', t = hero.theme || 'time';
  if (t === 'time') {   // override until the next automatic switch, then the clock takes over again
    const until = nextSwitch(), auto = isDayHour() ? 'light' : 'dark';
    hero = { ...hero, themeOverride: want === auto ? null : { mode: want, until } };
    toast(want === auto ? 'Back to following the clock.' : `${want === 'dark' ? 'Night' : 'Day'} mode until ${hhmm(until)}.`);
  } else hero = { ...hero, theme: want };
  save('hero', hero); applyTheme(); setRadio('theme', hero.theme); SFX.soft();
};
document.querySelectorAll('input[name=theme]').forEach(r => r.addEventListener('change', () => { hero = { ...hero, theme: r.value, themeOverride: null }; save('hero', hero); applyTheme(); }));
setInterval(() => { applyTheme(); renderClock(); }, 30000);   // clock ticks, and the theme flips at 07:00 and 20:00
renderClock();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
$('sound').addEventListener('change', e => { hero = { ...hero, sound: e.target.checked }; save('hero', hero); if (e.target.checked) SFX.tick(); });
$('qrem').addEventListener('change', e => { hero = { ...hero, qrem: e.target.checked }; save('hero', hero); });
$('fresh').onclick = () => { if (demo) startReal(); else toast('You’re already on your own progress.'); render(); };
$('reset').onclick = () => { lastDel = null; setHabits(DEF.map(h => ({ ...h }))); toast('Default quests restored.'); };

$('fStat').innerHTML = CATS.map(k => `<label><input type="radio" name="fStat" value="${k}"><span><i style="background:${STATS[k].c}"></i>${STATS[k].n}</span></label>`).join('');
$('fXp').innerHTML = XP_STEPS.map(x => `<label><input type="radio" name="fXp" value="${x}"><span>+${x}</span></label>`).join('');
let target = 8, editIdx = -1;
function syncType() {
  const t = radio('fType'); $('fTargetRow').hidden = t === 'check'; $('fTarget').textContent = target;
  $('fTargetLbl').textContent = t === 'time' ? 'Normal length' : 'Goal'; $('fTargetUnit').textContent = t === 'time' ? 'minutes' : 'times a day';
  $('fKindsRow').hidden = t !== 'time';
  $('fTypeHelp').textContent = t === 'time' ? 'Tap the quest to log how long it took. Longer = more XP (up to 3×).' : t === 'count' ? 'Tap the quest to add one, like a glass of water.' : 'Tap once when it’s done.';
}
document.querySelectorAll('input[name=fType]').forEach(r => r.addEventListener('change', () => { target = radio('fType') === 'time' ? 30 : 8; syncType(); }));
$('tMinus').onclick = () => { target = Math.max(radio('fType') === 'time' ? 5 : 2, target - (radio('fType') === 'time' ? 5 : 1)); syncType(); };
$('tPlus').onclick = () => { target = Math.min(radio('fType') === 'time' ? 300 : 30, target + (radio('fType') === 'time' ? 5 : 1)); syncType(); };
// fromToday: the button on Today can also make a one-off quest for the day you're looking at
let sheetFromToday = false;
function syncFreq() {
  const once = sheetFromToday && radio('fFreq') === 'once';
  $('fTypeWrap').hidden = once; $('fDoneRow').hidden = !once;
  $('fFreqHelp').textContent = once ? `Only on ${viewDate === today() ? 'today' : fmtDay(viewDate, { weekday: 'long', day: 'numeric', month: 'short' })}. It won’t come back tomorrow.` : 'Shows up on Today every day. Manage these under You → Your quests.';
  $('fMinRow').hidden = !once; $('fXpRow').hidden = once;
  $('fXp').innerHTML = XP_STEPS.map(x => `<label><input type="radio" name="fXp" value="${x}"><span>+${x}</span></label>`).join('');
  setRadio('fXp', 10); logMin = 30; syncXpPrev();
}
document.querySelectorAll('input[name=fFreq]').forEach(r => r.addEventListener('change', syncFreq));
function syncXpPrev() {
  $('fMinVal').textContent = logMin; $('fXpPrev').textContent = `+${logMin} XP`;
  $('fMinPre').innerHTML = LOG_MINS.map(m => `<button type="button" data-fmin="${m}" class="${m === logMin ? 'on' : ''}">${m} min</button>`).join('');
}
$('fMinPre').addEventListener('click', e => { const b = e.target.closest('[data-fmin]'); if (b) { logMin = +b.dataset.fmin; syncXpPrev(); } });
$('fMinus').onclick = () => { logMin = Math.max(5, logMin - 5); syncXpPrev(); };
$('fPlus').onclick = () => { logMin = Math.min(600, logMin + 5); syncXpPrev(); };
function openSheet(i, fromToday = false, freq = 'daily', cat) {
  sheetFromToday = fromToday && i < 0; $('fFreqRow').hidden = true;
  setRadio('fFreq', sheetFromToday ? 'once' : 'daily'); $('fDone').checked = true; $('fOnceLbl').textContent = viewDate === today() ? 'Just today' : 'Just this day';
  if (sheetFromToday) syncFreq(); else { $('fTypeWrap').hidden = false; $('fMinRow').hidden = true; $('fXpRow').hidden = false; $('fXp').innerHTML = XP_STEPS.map(x => `<label><input type="radio" name="fXp" value="${x}"><span>+${x}</span></label>`).join(''); }
  editIdx = i; const h = i >= 0 ? hab()[i] : { name: '', stat: cat || 'str', type: 'check', target: 8, xp: 10, time: '' };
  $('sheetTitle').textContent = i >= 0 ? 'Edit daily task' : sheetFromToday ? `Log in ${STATS[cat || 'str'].n}` : 'New daily task';
  $('fName').value = h.name; $('fTime').value = h.time || ''; $('fKinds').value = (h.kinds || []).join(', '); setRadio('fStat', h.stat); setRadio('fType', h.type);
  if (!sheetFromToday) setRadio('fXp', XP_STEPS.reduce((a, b) => Math.abs(b - h.xp) < Math.abs(a - h.xp) ? b : a));
  target = h.type === 'check' ? 8 : h.target; syncType();
  $('fName').placeholder = sheetFromToday ? 'What did you do?' : 'e.g. Stretch';
  $('fDel').hidden = i < 0; $('sheet').hidden = false; setTimeout(() => $('fName').focus(), 50);
}
const closeSheet = () => { $('sheet').hidden = true; };
$('hlist').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) openSheet(+b.dataset.edit); });
$('add').onclick = () => openSheet(-1);
$('fCancel').onclick = closeSheet;
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
$('qform').addEventListener('submit', e => {
  e.preventDefault();
  if (sheetFromToday && radio('fFreq') === 'once') {   // a one-off quest is stored like a calendar quest for that day
    const mins = logMin;
    const ev = { id: 'e' + Date.now().toString(36), src: 'log', name: $('fName').value.trim() || 'Log', date: viewDate, time: $('fTime').value, cat: radio('fStat'), mins, xp: mins, remind: !$('fDone').checked && !!$('fTime').value, note: '' };
    setEvents([...evs().map(x => ({ ...x })), ev]); closeSheet();
    if ($('fDone').checked) { setTimeout(() => { const b = document.querySelector(`[data-sp="${ev.id}"]`); if (b) b.click(); }, 50); }
    else { SFX.tick(); toast(viewDate === today() ? 'Logged for today. Tick it off when it’s done.' : 'Logged for that day.'); }
    return;
  }
  const type = radio('fType'), kinds = type === 'time' ? $('fKinds').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 8) : [];
  const q = { name: $('fName').value.trim() || 'Quest', stat: radio('fStat'), type, target: type === 'check' ? 1 : target, xp: +radio('fXp'), time: $('fTime').value, kinds };
  const list = hab().map(h => ({ ...h }));
  if (editIdx >= 0) list[editIdx] = { ...list[editIdx], ...q }; else list.push({ id: 'q' + Date.now().toString(36), ...q });
  setHabits(list); closeSheet(); toast(editIdx >= 0 ? 'Daily task updated.' : 'New daily task added. It shows up every day.'); SFX.tick();
});
$('fDel').onclick = () => { const list = hab().map(h => ({ ...h })); lastDel = { h: list[editIdx], i: editIdx }; list.splice(editIdx, 1); setHabits(list); closeSheet(); toast(`Deleted “${lastDel.h.name}”.`, { undo: true }); };
$('tbtn').onclick = () => { if (!lastDel) return; const list = hab().map(h => ({ ...h })); list.splice(lastDel.i, 0, lastDel.h); lastDel = null; setHabits(list); $('toast').className = 'toast'; };

/* =====================================================
   GOALS PAGE + GOAL POP-UP
   ===================================================== */
let gIdx = -1, gTarget = 10;
function setGoals(list) { goalsList = list; save('goals', { list }); render(); }
$('gCat').innerHTML = CATS.map(k => `<label><input type="radio" name="gCat" value="${k}"><span><i style="background:${STATS[k].c}"></i>${STATS[k].n}</span></label>`).join('');
$('gRew').innerHTML = REWARDS.map(x => `<label><input type="radio" name="gRew" value="${x}"><span>+${x} XP</span></label>`).join('');
function syncGoal() {
  const q = radio('gKind') === 'quest', per = radio('gPer');
  $('gQuestRow').hidden = !q; $('gDeadRow').hidden = q; $('gTarget').textContent = gTarget;
  $('gUnit').textContent = q ? `days ${per === 'week' ? 'a week' : 'a month'}` : 'in total';
  const h = hab().find(x => x.id === $('gQuest').value);
  if (q && h && gIdx < 0 && !$('gName').dataset.typed) $('gName').value = `${h.name} ${gTarget}× ${per === 'week' ? 'this week' : 'this month'}`;
}
function fillQuestSelect(cat, pick) { const list = [...hab()].sort((a, b) => (a.stat === cat ? 0 : 1) - (b.stat === cat ? 0 : 1)); $('gQuest').innerHTML = list.map(h => `<option value="${esc(h.id)}">${esc(h.name)} (${STATS[h.stat].n})</option>`).join(''); if (pick) $('gQuest').value = pick; }
document.querySelectorAll('input[name=gKind], input[name=gPer]').forEach(r => r.addEventListener('change', syncGoal));
document.querySelectorAll('input[name=gCat]').forEach(r => r.addEventListener('change', () => { if (gIdx < 0) { fillQuestSelect(r.value); syncGoal(); } }));
$('gQuest').addEventListener('change', syncGoal);
$('gName').addEventListener('input', () => $('gName').dataset.typed = '1');
$('gMinus').onclick = () => { gTarget = Math.max(1, gTarget - 1); syncGoal(); };
$('gPlus').onclick = () => { gTarget = Math.min(365, gTarget + 1); syncGoal(); };
function openGoal(i) {
  gIdx = i; const g = i >= 0 ? gls()[i] : { name: '', cat: 'str', kind: 'quest', quest: '', period: 'month', target: 10, reward: 100, deadline: '' };
  $('gTitle').textContent = i >= 0 ? 'Edit goal' : 'New goal';
  $('gName').value = g.name; delete $('gName').dataset.typed; if (i >= 0) $('gName').dataset.typed = '1';
  setRadio('gCat', g.cat); setRadio('gKind', g.kind); setRadio('gPer', g.period || 'month'); setRadio('gRew', REWARDS.includes(g.reward) ? g.reward : 100);
  fillQuestSelect(g.cat, g.quest); $('gDead').value = g.deadline || ''; gTarget = g.target; $('gDel').hidden = i < 0;
  syncGoal(); $('gsheet').hidden = false; setTimeout(() => $('gName').focus(), 50);
}
const closeGoal = () => { $('gsheet').hidden = true; };
$('addGoal').onclick = () => openGoal(-1);
$('gCancel').onclick = closeGoal;
$('gsheet').addEventListener('click', e => { if (e.target === $('gsheet')) closeGoal(); });
$('gform').addEventListener('submit', e => {
  e.preventDefault();
  const kind = radio('gKind'), q = { name: $('gName').value.trim() || 'My goal', cat: radio('gCat'), kind, quest: kind === 'quest' ? $('gQuest').value : '', period: radio('gPer'), target: gTarget, reward: +radio('gRew'), deadline: kind === 'manual' ? $('gDead').value : '' };
  const list = gls().map(g => ({ ...g }));
  if (gIdx >= 0) list[gIdx] = { ...list[gIdx], ...q }; else list.push({ id: 'g' + Date.now().toString(36), count: 0, claimed: {}, ...q });
  setGoals(list); closeGoal(); toast(gIdx >= 0 ? 'Goal updated.' : 'New goal set. Go get it!'); SFX.tick();
  const before = { L: level(totals().t).L, perfect: true, badges: unlocked(summary()) }; const won = claimGoals(); if (won.length) { render(); afterGain(before, today(), won); }
});
$('gDel').onclick = () => { const list = gls().map(g => ({ ...g })); const g = list.splice(gIdx, 1)[0]; setGoals(list); closeGoal(); toast(`Deleted goal “${g.name}”.`); };
$('goals').addEventListener('click', e => {
  const ed = e.target.closest('[data-ge]'); if (ed) { openGoal(+ed.dataset.ge); return; }
  const b = e.target.closest('[data-gc]'); if (!b) return;
  const i = +b.dataset.i, d = +b.dataset.gc, list = gls().map(g => ({ ...g }));
  const before = { L: level(totals().t).L, perfect: true, badges: unlocked(summary()) };
  list[i].count = Math.max(0, Math.min(list[i].target, (list[i].count || 0) + d)); goalsList = list; save('goals', { list });
  const won = claimGoals(); render();
  if (d > 0) { const card = $('goals').children[i]; floatXP(card && card.querySelector('.gring'), '+1'); SFX.step(); buzz(10); } else SFX.undo();
  afterGain(before, today(), won);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  for (const id of ['lsheet', 'sheet', 'esheet', 'rsheet', 'gsheet', 'jsheet', 'dsheet']) if (!$(id).hidden) { $(id).hidden = true; return; }
  if (!$('modal').hidden) $('mOk').click();
});

setInterval(checkReminders, 20000);
setTimeout(checkReminders, 1500);
boot();
}
