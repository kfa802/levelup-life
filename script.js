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
  soc: { n: 'Social',        c: '#1fb5c4', ic: '<circle cx="5" cy="4.5" r="2.5"/><circle cx="11.5" cy="5.5" r="2"/><path d="M0 14a5 5 0 0 1 10 0zM8.5 14a4 4 0 0 1 7.5-1v1z"/>' },
  spi: { n: 'Wellness',      c: '#9a86f4', ic: '<path d="M10 1a7 7 0 1 0 5 11A6 6 0 0 1 10 1z"/>' }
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
  { id: 'reach',     name: 'Reach out to someone', stat: 'soc', type: 'check', target: 1,  xp: 15, time: '' },
  { id: 'brave',     name: 'Start a conversation', stat: 'soc', type: 'check', target: 1,  xp: 20, time: '' },
  { id: 'bed',       name: 'In bed by 23:30',      stat: 'spi', type: 'check', target: 1,  xp: 20, time: '23:00' }
];
const DEF_GOALS = [
  { id: 'g1', name: 'Work out 12 times this month', cat: 'str', kind: 'quest',  quest: 'workout', period: 'month', target: 12, reward: 100, count: 0, deadline: '', claimed: {} },
  { id: 'g2', name: 'Draw every day this week',     cat: 'art', kind: 'quest',  quest: 'draw',    period: 'week',  target: 7,  reward: 100, count: 0, deadline: '', claimed: {} },
  { id: 'g3', name: 'Finish my sketchbook',         cat: 'art', kind: 'manual', quest: '',        period: 'month', target: 30, reward: 200, count: 0, deadline: '', claimed: {} }
];
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// Reminders: repeating, tick off for +5 XP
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
  { id: 'soc7',     n: 'Social butterfly', d: '7 social quests',      c: STATS.soc.c, ic: STATS.soc.ic, need: 7,    val: s => s.by.soc },
  { id: 'spi7',     n: 'Zen mode',      d: '7 wellness quests',          c: STATS.spi.c, ic: STATS.spi.ic, need: 7,    val: s => s.by.spi },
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
const HERO0 = { name: 'Hero', demoOff: false, sound: true, qrem: false, theme: 'time' };
let habits = null, goalsList = null, events = null, rems = null, todos = null, days = {}, hero = { ...HERO0 }, demo = false;
let viewDate = today(), store = null, col = null, lastDel = null, tab = 'today';
const pend = {}; let flushT = null, chain = Promise.resolve();
const hab = () => habits || DEF;
// goal XP is worked out from the goal's size; goals already reached before keep what they paid out, so past XP doesn't change
const gls = () => (goalsList || []).map(   // no example goals: you start with an empty list
  g => Object.keys(g.claimed || {}).length ? g : { ...g, reward: goalXP(g.target, g.period, g.kind) });
// a new account starts with an empty calendar, reminders and to-do list (no examples)
const evs = () => events || [];
const rms = () => rems || [];
const tds = () => todos || [];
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
  // +5 XP for each reminder you tick off and each planned calendar event you complete
  const remN = remsOn(day.date).filter(r => (day.ev || {})[r.id]).length, planN = specialsOn(day.date).filter(e => e.src !== 'log' && spDone(e, day)).length;
  day.xp = x; day.plan = PLAN_XP * (remN + planN); day.bonus = isPerfect(day) ? PERFECT_BONUS : 0; return day;
}
const PLAN_XP = 5;
const dayTotal = day => day ? Object.values(day.xp || {}).reduce((a, b) => a + b, 0) + (day.bonus || 0) + (day.plan || 0) : 0;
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
// how you're doing against the clock: where you should be by today, and whether you can still make it
function gPace(g) {
  const p = Math.min(gProg(g), g.target), need = g.target - p, t = today();
  let start, end;
  if (g.kind === 'manual') { if (!g.deadline) return { need }; start = g.made || null; end = g.deadline; }
  else [start, end] = gRange(g);
  const daysLeft = Math.round((parse(end) - parse(t)) / 864e5) + 1;
  let st = 'ok', exp = null;
  if (start) { const D = Math.round((parse(end) - parse(start)) / 864e5) + 1, E = Math.max(1, D - daysLeft + 1); exp = g.target * E / D; }
  if (daysLeft < 1 || (g.kind !== 'manual' && need > daysLeft)) st = 'out';   // a quest counts at most once a day
  else if (exp !== null && p + 0.5 < exp - Math.max(1, g.target * .1)) st = 'behind';
  return { need, daysLeft, st, exp };
}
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
// ---------- profile photo editor: pick a photo, drag to position, slider to zoom ----------
const CROP = 200;                       // size of the round preview in px
let crop = null;                        // { img, src, zoom, x, y } while editing
function fitCrop() {                    // keep the circle covered and the offsets in range
  const { img, zoom } = crop, sc = CROP / Math.min(img.naturalWidth, img.naturalHeight) * zoom;
  const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
  crop.x = Math.min(0, Math.max(CROP - w, crop.x)); crop.y = Math.min(0, Math.max(CROP - h, crop.y));
  crop.sc = sc; const el = $('cropImg'); el.style.width = img.naturalWidth + 'px'; el.style.transform = `translate(${crop.x}px, ${crop.y}px) scale(${sc})`;
}
function startCrop(src, opts = {}) {
  const img = new Image();
  img.onload = () => {
    crop = { img, src, zoom: opts.zoom || 1, x: 0, y: 0 };
    const sc0 = CROP / Math.min(img.naturalWidth, img.naturalHeight) * crop.zoom;
    crop.x = opts.x != null ? opts.x : (CROP - img.naturalWidth * sc0) / 2; crop.y = opts.y != null ? opts.y : (CROP - img.naturalHeight * sc0) / 2;
    $('cropImg').src = src; $('cropImg').hidden = false; $('cropEmpty').hidden = true; $('cropZoom').value = crop.zoom; $('cropZoom').disabled = false; fitCrop();
  };
  img.src = src;
}
function loadPhoto(file) {               // shrink the original to 800px so it saves quickly, then open it in the editor
  if (!file || !file.type.startsWith('image/')) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url); startCrop(c.toDataURL('image/jpeg', .85));
  };
  img.onerror = () => toast('Couldn’t read that picture. Try a JPG or PNG.');
  img.src = url;
}
function cropResult() {                  // the round picture as a 320px JPEG
  const S = 320, k = S / CROP, c = document.createElement('canvas'); c.width = c.height = S;
  c.getContext('2d').drawImage(crop.img, crop.x * k, crop.y * k, crop.img.naturalWidth * crop.sc * k, crop.img.naturalHeight * crop.sc * k);
  return c.toDataURL('image/jpeg', .85);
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

  renderSched(); renderDeadlines(); renderWins();

  paintAvatar(lv.L);
  document.querySelectorAll('.hdrav').forEach(b => b.innerHTML = avatarArt(lv.L));   // your picture in every header = back to Today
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
    $('qsub').innerHTML = !all ? '<span class="qchip">Add your first quest</span>' : `<span class="qchip ${dn === all ? 'all' : ''}">${dn === all ? `All ${all} done` : `${dn} of ${all} done`}</span><span class="qchip xp">+${xpD} XP${viewDate === t ? ' today' : ''}</span>`;
    $('qbfill').style.width = (all ? 100 * dn / all : 0) + '%'; }

  $('waterBox').innerHTML = waterCard(day); let html = '';
  const sp = specialsOn(viewDate), wq = waterQuest();
  for (const k of CATS) {
    const g = list.filter(h => h.stat === k && h !== wq).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')), extra = sp.filter(e => (e.cat || 'int') === k && e.src === 'log');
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
    const tag = p >= 95 ? '<span class="mx">MAX</span>' : `${p}% ${p > was + 2 ? '<span class="up">▲</span>' : p < was - 2 ? '<span class="down">▼</span>' : '<span class="flat" aria-label="no change"></span>'}`;
    return `<div class="frow ${p >= 95 ? 'max' : ''}" style="--c:${S.c}"><span class="fn"><i></i>${S.n}</span><div class="fbar"><i style="width:${Math.max(p, 2)}%"></i></div><span class="fv">${tag}</span></div>`;
  }).join('');

  // goals: just one slim line at the bottom of Today
}

// today's plan: reminders (purple) and calendar items (gold) in one slim timeline card, +5 XP each when ticked
/* ---------- deadlines: count down on Today, redder the closer they get ---------- */
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
function dlColor(n) { return n < 0 ? '#d93a3a' : n <= 1 ? '#e5484d' : n <= 3 ? '#f06a3a' : n <= 7 ? '#f5a524' : n <= 14 ? '#d9b23a' : '#8a94b8'; }
function renderDeadlines() {
  const t = today();
  const list = evs().filter(e => (e.dl || e.imp) && !spDone(e, days[e.date]) && daysBetween(t, e.date) >= (e.dl ? -3 : 0) && daysBetween(t, e.date) <= 7)   // only this week (overdue deadlines stay 3 days)   // overdue ones stay for a week
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'));
  $('dlWrap').hidden = !list.length; if (!list.length) return;
  const soon = list.filter(e => daysBetween(t, e.date) <= 3).length;
  $('dlHead').innerHTML = `<span class="ckic"><svg viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/></svg></span><b>Coming up</b>${soon ? `<span class="schct dlsoon">${soon} soon</span>` : ''}<button class="linkbtn" data-go="plan">Calendar ›</button>`;
  $('dlList').innerHTML = list.map(e => {
    const n = daysBetween(t, e.date), c = dlColor(n), heat = n < 0 ? 1 : Math.max(0, Math.min(1, 1 - n / 14));
    const when = n < 0 ? `${-n} day${n === -1 ? '' : 's'} overdue` : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`;
    const big = n < 0 ? '!' : n === 0 ? '0' : n;
    return `<div class="dlrow ${n <= 1 ? 'hot' : ''}" style="--dc:${c};--heat:${Math.round(6 + heat * 26)}%">
      <button class="dlbadge" data-eopen="${esc(e.id)}" aria-label="Open ${esc(e.name)}"><b>${big}</b><small>${n < 0 ? 'late' : n === 0 ? 'today' : n === 1 ? 'day' : 'days'}</small></button>
      <button class="dlmain" data-eopen="${esc(e.id)}"><span class="dlname">${e.imp ? '<i class="dlstar">★</i>' : ''}${esc(e.name)}</span><span class="dlwhen"><em>${when}</em> · ${fmtDay(e.date, { weekday: 'short', day: 'numeric', month: 'short' })}${e.time ? ' ' + esc(e.time) : ''}</span></button>
      <button class="dltick" data-dldone="${esc(e.id)}" aria-label="Mark ${esc(e.name)} as done"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
    </div>`;
  }).join('');
}
$('dlList').addEventListener('click', e => {
  const o = e.target.closest('[data-eopen]'); if (o) { openEvent(o.dataset.eopen); return; }
  const b = e.target.closest('[data-dldone]'); if (!b) return;
  const ev = evs().find(x => x.id === b.dataset.dldone); if (!ev) return; startReal();
  const before = { L: level(totals().t).L, perfect: isPerfect(getDay(ev.date)), badges: unlocked(summary()), xp: dayTotal(days[ev.date]) };
  const day = copyDay(ev.date); day.sp[ev.id] = true; days[ev.date] = finalize(day); save('day-' + ev.date, days[ev.date]);
  burst(b, '#3ecf8e'); SFX.tick(); buzz(12); toast(`Done: ${ev.name}. Nice work!`); render(); afterGain(before, ev.date, claimGoals());
});

function renderSched() {
  const t = today(), day = getDay(t), now = nowHM();
  const rows = [
    ...remsOn(t).map(e => ({ time: e.time || '', name: e.name, done: !!(day.ev || {})[e.id], attr: `data-evt="${esc(e.id)}"`, kind: 'rem', xp: PLAN_XP })),
    ...specialsOn(t).filter(e => e.src !== 'log').map(e => ({ time: e.time || '', name: e.name, done: spDone(e, day), attr: `data-sp="${esc(e.id)}" data-sptile="${esc(e.id)}"`, kind: 'plan', xp: PLAN_XP }))
  ].sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  $('schedHead').innerHTML = `<span class="ckic"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg></span><b>Reminders</b>${rows.length ? `<span class="schct">${rows.filter(r => r.done).length}/${rows.length}</span>` : ''}<button class="linkbtn" data-plan="${rows.some(r => r.kind === 'plan') ? 'cal' : 'rem'}">Edit ›</button>`;
  $('sched').innerHTML = (rows.map(r => {
    const due = !r.done && r.time && r.time <= now;
    return `<div class="prow ${r.kind} ${r.done ? 'done' : ''} ${due ? 'due' : ''}"><span class="pt">${r.time ? esc(r.time) : 'Today'}</span><span class="pd"></span>
      <span class="pn">${esc(r.name)}${r.xp ? `<em class="pxp">+${r.xp} XP</em>` : ''}</span>
      <button class="pck" ${r.attr} aria-pressed="${r.done}" aria-label="${r.done ? 'Undo' : 'Done'}: ${esc(r.name)}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>`;
  }).join('') || `<p class="pempty">Nothing planned today. <button class="linkbtn" data-plan="rem">Add a reminder</button></p>`);
}

function specialTile(e, day) {
  const S = STATS[e.cat] || STATS.int, done = spDone(e, day);
  return `<div class="tile ${e.src === 'log' ? 'logged' : 'special'} ${done ? 'done' : ''}" style="--c:${S.c}" data-sptile="${esc(e.id)}">
    <button class="hit" data-sp="${esc(e.id)}" aria-label="${done ? 'Undo' : 'Complete'}: ${esc(e.name)}"></button>
    <span class="tic"><svg class="i" viewBox="0 0 16 16">${e.src === 'log' ? S.ic : IC.star}</svg></span>${e.src === 'log' ? `<button class="tedit" data-logedit="${esc(e.id)}" aria-label="Edit or delete: ${esc(e.name)}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>Edit</button>` : '<span class="stag">Planned</span>'}
    <span class="tcheck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
    <span class="tname">${esc(e.name)}</span><span class="tmeta">${e.time ? esc(e.time) + ' · ' : ''}${e.km ? e.km + ' km · ' : ''}${e.mins ? e.mins + ' min · ' : ''}+${e.xp} XP</span></div>`;
}

/* ---------- water: its own card, tap a glass each time you drink one ---------- */
const waterQuest = () => hab().find(h => h.id === 'water') || hab().find(h => h.type === 'count' && /water/i.test(h.name));
const GLASS = `<svg viewBox="0 0 32 40"><defs><clipPath id="gl"><path d="M5 4h22l-3 32H8z"/></clipPath></defs><g clip-path="url(#gl)"><rect class="wl" x="0" y="12" width="32" height="28"/></g><path class="go" d="M5 4h22l-3 32H8z"/></svg>`;
function waterCard(day) {
  const h = waterQuest(); if (!h) return '';
  const v = (day.done || {})[h.id] || 0, n = h.target, done = v >= n;
  const slots = Math.min(Math.max(n, v + 1), 40);   // after your goal, keep a free glass so you can log more
  const glasses = Array.from({ length: slots }, (_, i) => `<button class="glass ${i < v ? 'full' : ''} ${i === v ? 'next' : ''} ${i >= n ? 'extra' : ''}" data-water="${i < v && i === v - 1 ? i : i + 1}" aria-label="${i < v ? (i === v - 1 ? 'Undo last glass' : `Glass ${i + 1}, drunk`) : `Drink glass ${i + 1}`}">${GLASS}</button>`).join('');
  return `<section class="watercard ${done ? 'done' : ''}" data-tile="${esc(h.id)}" style="--c:#3aa6ff">
    <div class="whead"><span class="wdrop">💧</span><div><b>Water</b><small>${done ? `${v} glass${v === 1 ? '' : 'es'} · daily goal of ${n} reached! +${h.xp} XP` : `${v} of ${n} glasses · +${h.xp} XP in total`}</small></div>
      <button class="wplus" data-water="${Math.min(v + 1, 40)}" aria-label="I drank a glass of water">+ Glass</button></div>
    <div class="wglasses">${glasses}</div>
    <div class="wbar"><i style="width:${Math.min(100, 100 * v / n)}%"></i></div>
  </section>`;
}
$('waterBox').addEventListener('click', e => {
  const b = e.target.closest('[data-water]'); if (!b) return; const h = waterQuest(); if (!h) return;
  const to = +b.dataset.water; setVal(h.id, () => to);
});

function tile(h, day) {
  const S = STATS[h.stat], v = (day.done || {})[h.id] || 0, p = prog(h, day), done = p >= 1;
  let meta, corner = '', ring = '', action, label;
  if (h.type === 'time') {
    const kd = (day.kind || {})[h.id];
    const km = (day.dist || {})[h.id];
    meta = v ? `${kd ? esc(kd) + ' · ' : ''}${km ? km + ' km · ' : ''}${v} min · +${xpOf(h, day)} XP` : `${h.time ? esc(h.time) + ' · ' : ''}${h.kinds && h.kinds.length ? 'Pick type · ' : ''}${h.target} min · +${h.xp} XP`;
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
    <span class="tic">${ring}<svg class="i" viewBox="0 0 16 16">${S.ic}</svg></span>${corner}<span class="stag daily"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/></svg>Daily</span>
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
    const n = specialsOn(d).length, hasDl = specialsOn(d).some(e => e.dl && !spDone(e, days[d])), hasImp = specialsOn(d).some(e => e.imp);
    const fr = d <= t ? dayFrac(days[d]) : 0;
    o += `<button data-day="${d}" style="${fr && d !== calSel ? `background:color-mix(in srgb, var(--acc) ${Math.round(10 + 40 * fr)}%, transparent)` : ''}" class="${d.slice(0, 7) !== calMonth ? 'out' : ''} ${hasDl ? 'dl' : ''} ${hasImp ? 'imp' : ''} ${d === t ? 'today' : ''} ${d === calSel ? 'sel' : ''}" aria-label="${fmtDay(d)}${n ? `, ${n} item${n > 1 ? 's' : ''}` : ''}">${parse(d).getDate()}<span class="dots">${'<i></i>'.repeat(Math.min(n, 3))}</span></button>`;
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
  const gv = radio('gView') || 'goals'; $('gGoalsPane').hidden = gv !== 'goals'; $('gBodyPane').hidden = gv !== 'body'; $('gFoodPane').hidden = gv !== 'food';
  if (gv === 'body') renderBody(); if (gv === 'food') renderFood();
  $('goals').innerHTML = gls().map((g, i) => {
    const S = STATS[g.cat] || STATS.str, p = Math.min(gProg(g), g.target), done = gDone(g), left = gLeft(g), pc = Math.round(100 * p / g.target);
    const q = g.kind === 'manual' ? null : hab().find(h => h.id === g.quest), lost = g.kind !== 'manual' && !q;
    const pc0 = gPace(g), dl = pc0.daysLeft;
    const sub = [S.n, done ? (g.kind === 'manual' ? 'done!' : `done ${g.period === 'week' ? 'this week' : 'this month'}`) : dl === undefined ? `${pc0.need} more to go` : dl < 1 ? 'deadline passed' : `${pc0.need} more in ${dl} day${dl === 1 ? '' : 's'}`].join(' · ');
    const stChip = done ? '' : pc0.st === 'out' ? '<span class="g2st out">Out of reach</span>' : pc0.st === 'behind' ? '<span class="g2st behind">A bit behind</span>' : dl !== undefined ? '<span class="g2st ok">On track</span>' : '';
    return `<div class="goal2 ${done ? 'done' : ''}" style="--c:${S.c}">
      <div class="g2top"><span class="g2ic"><svg viewBox="0 0 16 16">${S.ic}</svg></span><div class="g2t"><b>${esc(g.name)}</b><small>${sub}</small></div>
        <button class="gedit" data-ge="${i}" aria-label="Edit goal ${esc(g.name)}">⋯</button></div>
      <div class="g2nums"><span><b>${p}</b> / ${g.target}${q ? ` <i>${esc(q.name)}</i>` : ''}</span>${stChip}${g.kind === 'manual' && !done ? `<em>+${g.reward} XP</em><span class="g2step"><button class="g2s" data-gc="-1" data-i="${i}" aria-label="One less" ${p ? '' : 'disabled'}>−</button><button class="g2s plus" data-gc="1" data-i="${i}" aria-label="One more">+</button></span>` : `<em>${done ? `Reached! +${g.reward} XP` : `+${g.reward} XP`}</em>`}</div>
      <div class="g2bar"><span style="width:${pc}%"></span>${!done && pc0.exp ? `<i class="g2pace" style="left:${Math.min(100, 100 * pc0.exp / g.target)}%" title="Where you should be today"></i>` : ''}</div>
      ${lost ? `<p class="g2warn">The quest for this goal was deleted. Tap ⋯ to pick a new one.</p>` : ''}
    </div>`;
  }).join('') || '<p class="empty">No goals yet. Set your first one.</p>';
}

const moodBtns = sel => MOODS.map((m, i) => `<button type="button" data-mood="${i + 1}" style="--m:${m.c}" aria-pressed="${sel === i + 1}">${face(i)}${m.n}</button>`).join('');
// one place that writes a journal entry (mood and/or note) for any day
function saveEntry(d, patch) { startReal(); const before = unlocked(summary()), day = copyDay(d); Object.assign(day, patch); days[d] = finalize(day); save('day-' + d, days[d]); render();
  BADGES.filter(x => unlocked(summary()).has(x.id) && !before.has(x.id)).forEach(x => toast(`Badge unlocked: ${x.n}`, { icon: medal(x) })); }

let jExtraOpen = false;
$('jMore').addEventListener('click', () => { jExtraOpen = true; renderJournal(); setTimeout(() => $('jExtra').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); });
function renderJournal() {
  const t = today(), td = getDay(t);
  $('jMood').innerHTML = moodBtns(td.mood); $('jMood').classList.toggle('picked', !!td.mood);
  const hasExtra = !!((td.sym || []).length || td.note); if (hasExtra) jExtraOpen = true;   // feelings and note are optional: tucked away until you want them
  $('jExtra').hidden = !jExtraOpen; $('jMore').hidden = jExtraOpen; $('jMore').setAttribute('aria-expanded', String(jExtraOpen));
  if (document.activeElement !== $('jNote')) $('jNote').value = td.note || '';
  const v = radio('jView') || 'mood'; $('jMoodPane').hidden = v !== 'mood'; $('jThPane').hidden = v !== 'thoughts'; $('jNtPane').hidden = v !== 'notes';
  renderFeel();
}

/* =====================================================
   JOURNAL: feelings, thoughts, feel-better tools, notes (no XP, just for you)
   ===================================================== */
const SYMS = ['Anxious', 'Low mood', 'Stressed', 'Overwhelmed', 'No energy', 'Can’t focus', 'Racing thoughts', 'Irritable', 'Restless', 'Lonely', 'Bad sleep', 'Numb'];
const REMINDERS = [
  'A thought is not a fact. It’s just something your mind came up with in the moment.',
  'You don’t have to believe everything you think.',
  'Feelings are like weather. They pass, even the heavy ones.',
  'Would you say this to a friend? Try being that kind to yourself.',
  'Notice the thought, name it, and let it float past like a cloud.',
  'One hard day doesn’t make a bad life.',
  'Your brain is trying to protect you, but it can overreact. Right now, you’re okay.',
  'Rest is not the same as giving up.',
  'You’ve gotten through hard days before. You can get through this one too.',
  'Progress isn’t a straight line. Small steps still count.',
  'It’s okay to not be okay. Be gentle with yourself today.',
  'You are more than your thoughts and feelings.'
];
let remI = Math.floor(Math.random() * REMINDERS.length);
const jid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const symList = () => [...SYMS, ...(hero.syms || [])];

function renderFeel() {
  const t = today(), td = getDay(t), on = new Set(td.sym || []);
  $('symChips').innerHTML = symList().map(s => `<button class="symchip" data-sym="${esc(s)}" aria-pressed="${on.has(s)}">${esc(s)}</button>`).join('') + `<button class="symchip own" id="symOwn">+ Your own</button>`;
  // last 2 weeks in one grid: a mood face per day on top, your feelings as rows, day letters at the bottom
  const ds = []; for (let i = 13; i >= 0; i--) ds.push(addDays(t, -i));
  const seen = symList().filter(s => ds.some(d => (getDay(d).sym || []).includes(s)));
  $('jGrid').innerHTML = `<span class="jl">Mood</span>${ds.map(d => { const m = getDay(d).mood; return `<button class="jm ${d === t ? 'now' : ''}" data-jd="${d}" aria-label="Edit ${fmtDay(d)}${m ? ', ' + MOODS[m - 1].n : ''}" style="${m ? `--m:${MOODS[m - 1].c}` : ''}">${m ? face(m - 1) : '<i></i>'}</button>`; }).join('')}`
    + seen.map(s => `<span class="jl">${esc(s)}</span>${ds.map(d => `<i class="jd ${(getDay(d).sym || []).includes(s) ? 'on' : ''}"></i>`).join('')}`).join('')
    + `<span></span>${ds.map(d => `<span class="jday ${d === t ? 'now' : ''}">${'SMTWTFS'[parse(d).getDay()]}</span>`).join('')}`
    + (seen.length ? '' : `<p class="jnone muted">Feelings you tap show up here, so you can spot patterns.</p>`);
  // thoughts, newest first
  const f = radio('thF') || 'all';
  const th = Object.keys(days).sort().reverse().flatMap(d => (days[d].th || []).slice().reverse().map(x => ({ ...x, kind: x.kind || 'neg', d }))).filter(x => f === 'all' || x.kind === f);
  const nAll = Object.values(days).reduce((a, x) => a + (x.th || []).length, 0);
  $('thOpenSub').textContent = nAll ? `${nAll} saved` : 'None yet';
  $('thList').innerHTML = th.length ? th.map(x => `<div class="thought k-${x.kind}">
    <div class="thtop"><span class="thlvl">${TKIND[x.kind].n}</span><small>${x.d === t ? 'Today' : fmtDay(x.d)} · ${esc(x.time || '')}</small><button class="xbtn" data-thdel="${x.d}|${x.id}" aria-label="Delete thought">✕</button></div>
    <p class="thtext">“${esc(x.text)}”</p>
    ${x.kind === 'neg' ? `<p class="thjust">Just a thought, not a fact.</p>` : ''}
    ${x.re ? `<div class="thre"><b>Another way to see it</b><p>${esc(x.re)}</p><button class="linkbtn" data-thre="${x.d}|${x.id}">Edit</button></div>`
      : x.kind === 'neg' ? `<button class="linkbtn" data-thre="${x.d}|${x.id}">Look at it another way ›</button>` : ''}
  </div>`).join('') : `<p class="empty muted">${f === 'all' ? 'No thoughts written down yet.' : 'None of these yet.'}</p>`;
  // notes, newest first
  const nt = Object.keys(days).sort().reverse().flatMap(d => (days[d].nt || []).slice().reverse().map(x => ({ ...x, d })));
  $('ntList').innerHTML = nt.length ? nt.map(x => `<button class="notecard" data-nt="${x.d}|${x.id}">${x.title ? `<b class="nttitle">${esc(x.title)}</b>` : ''}<div class="ntprev">${noteHTML(x)}</div><small>${x.d === t ? 'Today' : fmtDay(x.d)} · ${esc(x.time || '')}</small></button>`).join('') : '<p class="empty muted">No notes yet. Ideas, things to remember, anything.</p>';
}
function dayList(d, key, fn) { const day = copyDay(d); day[key] = fn((day[key] || []).map(x => typeof x === 'object' ? { ...x } : x)); saveEntry(d, { [key]: day[key] }); }
$('symChips').addEventListener('click', e => {
  const b = e.target.closest('[data-sym]'); if (!b) return; const s = b.dataset.sym;
  dayList(today(), 'sym', l => l.includes(s) ? l.filter(x => x !== s) : [...l, s]); SFX.soft();
});
$('symAdd').onclick = () => {
  const s = $('symNew').value.trim(); if (!s) return; $('symNew').value = ''; $('symAddBox').hidden = true;
  if (!symList().includes(s)) { hero = { ...hero, syms: [...(hero.syms || []), s] }; save('hero', hero); }
  dayList(today(), 'sym', l => l.includes(s) ? l : [...l, s]);
};
$('symNew').addEventListener('keydown', e => { if (e.key === 'Enter') $('symAdd').onclick(); });
document.addEventListener('click', e => { if (e.target.closest('#symOwn')) { $('symAddBox').hidden = false; $('symNew').focus(); } });

const TKIND = { neg: { n: 'Negative' }, neu: { n: 'Neutral' }, pos: { n: 'Positive' } };
const POS = ['Hold on to that one. You deserve to feel good about it.', 'Nice! Come back and read this on a harder day.', 'That’s worth remembering. Well noticed.'];
const NEU = ['Noticed. Thoughts come and go, you don’t have to do anything with this one.', 'Writing it down is enough. Let it pass.'];
// after saving a thought: a short reminder, and for negative ones a chance to see it another way
function thoughtReminder(d, x) {
  stopBreath(); const b = $('tsBody'); $('tsTitle').textContent = ''; $('tsheet').classList.add('thsheet');
  const look = { neg: ['🌧️', 'It’s just a thought', 'Thoughts are not facts. ' + REMINDERS[remI]],
                 neu: ['☁️', 'Noted', NEU[Math.floor(Math.random() * NEU.length)]],
                 pos: ['☀️', 'Good thought!', POS[Math.floor(Math.random() * POS.length)]] }[x.kind];
  b.innerHTML = `<div class="thpop2 k-${x.kind}">
      <div class="tpic"><span>${look[0]}</span></div>
      <h2>${look[1]}</h2>
      <div class="tbubble"><small>You wrote</small>“${esc(x.text)}”</div>
      <p class="tmsg">${esc(look[2])}</p>
      <button class="thbtn" data-close>Okay</button>
      ${x.kind === 'neg' ? `<div class="popmore">
        <button class="linkbtn" id="popReOpen">Want to look at it another way?</button>
        <div id="popReBox" hidden><label class="lbl small" for="popRe">What would you tell a friend who thought this?</label><textarea id="popRe" rows="2" maxlength="400"></textarea><button class="ghost sm" id="popSave">Save</button></div>
        <div class="popchips"><button class="chipbtn" data-tool="calm">🌬️ Breathe with me</button><button class="chipbtn" data-tool="ground">🖐️ Ground myself</button></div>
      </div>` : ''}
    </div>`;
  if (x.kind === 'neg') {
    $('popReOpen').onclick = () => { $('popReOpen').hidden = true; $('popReBox').hidden = false; $('popRe').focus(); };
    $('popSave').onclick = () => { const re = $('popRe').value.trim(); if (re) dayList(d, 'th', l => l.map(y => y.id === x.id ? { ...y, re } : y)); $('tsheet').hidden = true; SFX.soft(); };
  }
  $('tsheet').hidden = false;
}
$('thText').addEventListener('input', () => { $('thSave').disabled = !$('thText').value.trim(); });
$('thSave').onclick = () => {
  const text = $('thText').value.trim(); if (!text) { $('thText').focus(); return; }
  const kind = radio('thKind') || 'neg', x = { id: jid(), time: nowHM(), text, kind, re: '' }, d = today();
  $('thText').value = ''; setRadio('thKind', 'neg'); remI = (remI + 1) % REMINDERS.length;
  dayList(d, 'th', l => [...l, x]); thoughtReminder(d, x);
};
document.querySelectorAll('input[name=thF]').forEach(r => r.addEventListener('change', renderFeel));
$('thOpen').onclick = () => { setRadio('thF', 'all'); renderFeel(); $('thlsheet').hidden = false; };
$('thlsheet').addEventListener('click', e => { if (e.target === $('thlsheet')) $('thlsheet').hidden = true; });
document.querySelectorAll('input[name=jView]').forEach(r => r.addEventListener('change', renderJournal));
// "look at it another way" on an older thought: reuse the pop-up
function reframe(d, id) {
  const x = (getDay(d).th || []).find(y => y.id === id); if (!x) return;
  $('tsheet').classList.remove('thsheet'); stopBreath(); $('tsTitle').textContent = 'Another way to see it';
  $('tsBody').innerHTML = `<p class="thtext">“${esc(x.text)}”</p><label class="lbl" for="popRe">What would you tell a friend who thought this?</label><textarea id="popRe" rows="3" maxlength="400"></textarea><button class="primary" id="popSave">Save</button>`;
  $('popRe').value = x.re || ''; $('tsheet').hidden = false; setTimeout(() => $('popRe').focus(), 50);
  $('popSave').onclick = () => { const re = $('popRe').value.trim(); dayList(d, 'th', l => l.map(y => y.id === id ? { ...y, re } : y)); $('tsheet').hidden = true; SFX.soft(); };
}
let ntCur = null, ntStart = '';
// ask before closing a note with unsaved writing
const noteSnap = () => $('nsHead').value.trim() + '\u0000' + $('nsEd').innerHTML.trim();
const noteDirty = () => !$('nsheet').hidden && noteSnap() !== ntStart && ($('nsHead').value.trim() || $('nsEd').innerText.trim());
function closeNote() { if (noteDirty() && !confirm('Close without saving? What you wrote will be lost.')) return false; $('nsheet').hidden = true; return true; }
// notes keep a little formatting: bold, italic, underline, headings and lists. Everything else is stripped.
const NOTE_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'BR', 'DIV', 'P', 'H3']);
function cleanHTML(html) {
  const t = document.createElement('template'); t.innerHTML = html;
  const walk = el => [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) return;
    if (n.nodeType !== 1) { n.remove(); return; }
    walk(n);
    if (!NOTE_TAGS.has(n.tagName)) { n.replaceWith(...n.childNodes); return; }
    [...n.attributes].forEach(a => n.removeAttribute(a.name));
  });
  walk(t.content); return t.innerHTML.trim();
}
const noteHTML = x => x.html ? cleanHTML(x.html) : esc(x.text || '').replace(/\n/g, '<br>');
function openNote(key) {
  ntCur = key || null; const [d, id] = key ? key.split('|') : [];
  const x = key ? (getDay(d).nt || []).find(y => y.id === id) : null;
  $('nsTitle').textContent = x ? 'Edit note' : 'New note'; $('nsHead').value = x ? x.title || '' : '';
  $('nsEd').innerHTML = x ? noteHTML(x) : ''; $('nsDel').hidden = !x;
  ntStart = noteSnap();
  $('nsheet').hidden = false; setTimeout(() => (x ? $('nsEd') : $('nsHead')).focus(), 50); syncTools();
}
$('ntNew').onclick = () => openNote();
document.querySelector('.checkhd [data-go=journal]').addEventListener('click', () => setRadio('jView', 'mood'));
// formatting bar (mousedown keeps the text selection in the note)
$('ntools').addEventListener('mousedown', e => e.preventDefault());
$('ntools').addEventListener('click', e => {
  const b = e.target.closest('[data-cmd]'); if (!b) return; $('nsEd').focus();
  const c = b.dataset.cmd;
  if (c === 'h3') document.execCommand('formatBlock', false, inHeading() ? '<div>' : '<h3>');
  else document.execCommand(c, false, null);
  syncTools();
});
function inHeading() { const s = getSelection(); if (!s.rangeCount) return false; let n = s.anchorNode; if (n && n.nodeType === 3) n = n.parentNode; return !!(n && n.closest && n.closest('#nsEd h3')); }
function syncTools() {
  document.querySelectorAll('#ntools [data-cmd]').forEach(b => {
    const c = b.dataset.cmd; let on = false;
    try { on = c === 'h3' ? inHeading() : document.queryCommandState(c); } catch (e) {}
    b.classList.toggle('on', on && document.activeElement === $('nsEd'));
  });
}
document.addEventListener('selectionchange', () => { if (!$('nsheet').hidden) syncTools(); });
$('nsSave').onclick = () => {
  const html = cleanHTML($('nsEd').innerHTML), text = $('nsEd').innerText.trim(), title = $('nsHead').value.trim();
  if (!text && !title) { $('nsEd').focus(); return; }
  if (ntCur) { const [d, id] = ntCur.split('|'); dayList(d, 'nt', l => l.map(y => y.id === id ? { ...y, title, html, text } : y)); }
  else dayList(today(), 'nt', l => [...l, { id: jid(), time: nowHM(), title, html, text }]);
  $('nsheet').hidden = true; SFX.soft(); toast('Note saved.');
};
$('nsDel').onclick = () => { if (!ntCur || !confirm('Delete this note?')) return; const [d, id] = ntCur.split('|'); dayList(d, 'nt', l => l.filter(y => y.id !== id)); $('nsheet').hidden = true; toast('Note deleted.'); };
$('nsheet').addEventListener('click', e => {
  if (e.target === $('nsheet') || e.target.closest('[data-close]')) { e.stopPropagation(); closeNote(); }
}, true);
document.addEventListener('click', e => {
  let b = e.target.closest('[data-thdel]');
  if (b) { const [d, id] = b.dataset.thdel.split('|'); if (confirm('Delete this thought?')) dayList(d, 'th', l => l.filter(x => x.id !== id)); return; }
  b = e.target.closest('[data-thre]'); if (b) { const [d, id] = b.dataset.thre.split('|'); reframe(d, id); return; }
  b = e.target.closest('[data-nt]'); if (b) openNote(b.dataset.nt);
});


/* =====================================================
   BODY TRACKER: weight over time with an optional goal (kept in hero.body)
   ===================================================== */
const METRICS = {
  weight: { n: 'Weight',      u: 'kg', c: '#5b8cff', e: '⚖️' },
  muscle: { n: 'Muscle mass', u: '%',  c: '#ff7f5c', e: '💪' },
  fat:    { n: 'Body fat',    u: '%',  c: '#f4b740', e: '🫧' },
  water:  { n: 'Body water',  u: '%',  c: '#1fb5c4', e: '💧' }
};
// BMI = weight (kg) / height (m)². A rough guide only, it can't tell muscle from fat.
function bmiInfo() {
  const h = +(hero.height || 0), w = [...body('weight').entries].sort((a, b) => b.d.localeCompare(a.d))[0];
  if (!h || !w) return null; const v = w.v / ((h / 100) ** 2);
  return { v, lbl: v < 18.5 ? 'Below the usual range' : v < 25 ? 'In the usual range' : v < 30 ? 'Above the usual range' : 'Well above the usual range' };
}
const body = k => ((hero.body || {})[k]) || { goal: null, entries: [] };
const fmt1 = v => (Math.round(v * 10) / 10).toString();
function setBody(k, m) { hero = { ...hero, body: { ...(hero.body || {}), [k]: m } }; startReal(); save('hero', hero); render(); }
function lineChart(pts, goal, c, u = 'kg', tip = 'bTip') {   // pts: [{d, v}] sorted by date
  const W = 340, H = 210, L = 40, R = 14, T = 16, B = 26;
  if (!pts.length) return '';
  const vs = pts.map(p => p.v).concat(goal != null ? [goal] : []);
  let lo = Math.min(...vs), hi = Math.max(...vs); const pad = Math.max(.5, (hi - lo) * .15); lo -= pad; hi += pad;
  const t0 = parse(pts[0].d).getTime(), t1 = parse(pts[pts.length - 1].d).getTime(), span = Math.max(1, t1 - t0);
  const X = d => pts.length === 1 ? L + (W - L - R) / 2 : L + (W - L - R) * ((parse(d).getTime() - t0) / span);
  const Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const ticks = [0, 1, 2, 3].map(i => lo + (hi - lo) * i / 3);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.d).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const id = 'g' + c.slice(1), last = pts[pts.length - 1], lx = X(last.d), ly = Y(last.v);
  const dl = d => fmtDay(d, { day: 'numeric', month: 'short' });
  const xl = pts.length > 2 ? [pts[0], pts[Math.floor((pts.length - 1) / 2)], last] : pts.length === 2 ? [pts[0], last] : [last];
  return `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight over time">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
    ${ticks.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ylab" x="${L - 6}" y="${Y(v) + 4}">${fmt1(v)}</text>`).join('')}
    ${goal != null ? `<line class="gline" x1="${L}" x2="${W - R}" y1="${Y(goal)}" y2="${Y(goal)}"/><text class="gtxt" x="${W - R}" y="${Y(goal) - 5}">Goal ${fmt1(goal)}</text>` : ''}
    ${pts.length > 1 ? `<path d="${line} L${lx},${H - B} L${X(pts[0].d)},${H - B} Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    ${pts.map(p => `<g class="bpt" data-bp="${p.d}|${p.v}|${tip}|${u}"><circle cx="${X(p.d)}" cy="${Y(p.v)}" r="12" fill="transparent"/><circle cx="${X(p.d)}" cy="${Y(p.v)}" r="4" fill="var(--card)" stroke="${c}" stroke-width="2.5"/></g>`).join('')}
    <circle cx="${lx}" cy="${ly}" r="6" fill="${c}" stroke="var(--card)" stroke-width="2.5"/>
    <g class="lastlab"><rect x="${Math.min(W - R - 66, Math.max(L, lx - 33))}" y="${Math.max(0, ly - 32)}" width="66" height="22" rx="11" fill="${c}"/><text x="${Math.min(W - R - 33, Math.max(L + 33, lx))}" y="${Math.max(0, ly - 32) + 15}">${fmt1(last.v)}${u ? ' ' + u : ''}</text></g>
    ${xl.map(p => `<text class="xlab" x="${X(p.d)}" y="${H - 6}">${dl(p.d)}</text>`).join('')}
  </svg>
  <p class="btip" id="${tip}">${pts.length === 1 ? 'Your first weigh-in. Log again over the next days to see your line grow.' : 'Tap a point to see that day.'}</p>`;
}
function renderBody() {
  const days_ = bRangeV, from = days_ ? addDays(today(), -days_) : '0000';
  const card = k => {
    const bmiM = { n: 'BMI', u: '', c: '#9a86f4', e: '📏' }, isB = k === 'bmi', hgt = +(hero.height || 0);
    const M = isB ? bmiM : METRICS[k], m = isB ? { goal: null, entries: hgt ? body('weight').entries.map(p => ({ d: p.d, v: p.v / ((hgt / 100) ** 2) })) : [] } : body(k);
    const all = [...m.entries].sort((a, b) => a.d.localeCompare(b.d)), pts = all.filter(p => p.d >= from), last = all[all.length - 1];
    const rangeSeg = `<div class="rangechips">${[[30, '1 month'], [90, '3 months'], [0, 'All']].map(([v, l]) => `<button class="${v === bRangeV ? 'on' : ''}" data-brange="${v}">${l}</button>`).join('')}</div>`;
    const chips = `<div class="bchips">${[...Object.keys(METRICS), 'bmi'].map(x => `<button class="bchip ${x === k ? 'on' : ''}" data-bview="${x}" style="--c:${x === 'bmi' ? bmiM.c : METRICS[x].c}">${x === 'bmi' ? 'BMI' : METRICS[x].n.replace(' mass', '').replace('Body ', '').replace(/^./, s => s.toUpperCase())}</button>`).join('')}</div>`;
    let change = '';
    if (pts.length > 1) { const dv = pts[pts.length - 1].v - pts[0].v; change = `<span class="bchg">${dv > 0 ? '▲' : dv < 0 ? '▼' : '•'} ${fmt1(Math.abs(dv))} ${M.u}</span>`; }
    let goal = '';
    if (m.goal != null && last) {
      const start = all[0].v, tot = Math.abs(m.goal - start), done = tot ? Math.min(1, Math.max(0, 1 - Math.abs(m.goal - last.v) / tot)) : 1, left = Math.abs(m.goal - last.v);
      goal = `<div class="bgoal"><div class="bgtxt"><b>Goal ${fmt1(m.goal)} ${M.u}</b><span>${left < .05 ? 'Reached! 🎉' : `${fmt1(left)} ${M.u} to go`}</span></div><div class="bgbar"><i style="width:${Math.round(done * 100)}%"></i></div><button class="linkbtn" data-bgoal="${k}">Change goal</button></div>`;
    } else if (m.goal != null && !isB) goal = `<div class="bgoal"><div class="bgtxt"><b>Goal ${fmt1(m.goal)} ${M.u}</b><span>Log to see your progress</span></div><button class="linkbtn" data-bgoal="${k}">Change goal</button></div>`;
    else if (!isB) goal = `<button class="linkbtn" data-bgoal="${k}">Set a goal</button>`;
    return `<div class="card bcard" style="--c:${M.c}">${chips}

      ${last ? `<div class="bnow"><b>${fmt1(last.v)}</b><span>${M.u}</span>${change}</div><p class="bwhen">${M.n} · ${last.d === today() ? 'today' : fmtDay(last.d, { day: 'numeric', month: 'short' })}</p>${lineChart(pts, m.goal, M.c, M.u)}${pts.length || all.length ? rangeSeg : ''}${goal}`
        : `<p class="muted">${isB ? (hgt ? 'Log your weight to see your BMI over time.' : 'Add your height under “Log your measurements” to see your BMI.') : `Nothing logged yet. Tap “Log your measurements” to add your ${M.n.toLowerCase()}.`}</p>${goal}`}
    </div>`;
  };
  $('bodyCards').innerHTML = card(bView) + (bView === 'bmi' && hero.height ? '<p class="muted small bminote">BMI is only a rough guide. It doesn’t know the difference between muscle and fat.</p>' : '');
}
let bKey = null, bMode = 'log', bView = 'weight', bRangeV = 90;
function openBody(k, mode = 'log') {
  bKey = k; const M = METRICS[k] || METRICS.weight, m = body(k);
  $('bsLogBox').hidden = mode !== 'log'; $('bsGoalBox').hidden = mode === 'log';
  if (mode === 'height') {
    $('bsTitle').textContent = 'Your height'; $('bsGoalLbl').textContent = 'Height (cm)'; $('bsGoal').placeholder = 'e.g. 170'; $('bsGoal').value = hero.height || ''; $('bsGoalSave').textContent = 'Save height'; $('bsGoalDel').hidden = true;
  } else if (mode === 'goal') {
    $('bsTitle').textContent = m.goal != null ? 'Change goal' : 'Set a goal'; $('bsGoalLbl').textContent = `Goal ${M.n.toLowerCase()} (${M.u})`; $('bsGoal').placeholder = ''; $('bsGoal').value = m.goal ?? ''; $('bsGoalSave').textContent = 'Save goal'; $('bsGoalDel').hidden = m.goal == null;
  } else {
    $('bsTitle').textContent = 'Log measurements';
    const all = [...m.entries].sort((a, b) => a.d.localeCompare(b.d));
    $('bsDate').value = today();
    $('bsFields').innerHTML = Object.entries(METRICS).map(([k2, M2]) => { const l2 = [...body(k2).entries].sort((a, b) => b.d.localeCompare(a.d))[0];
      return `<div class="bfield ${k2 === k ? 'focus' : ''}" style="--c:${M2.c}"><label for="bf-${k2}"><span>${M2.e}</span>${M2.n}</label><div class="bfin"><input id="bf-${k2}" data-bf="${k2}" type="number" inputmode="decimal" step="0.1" min="0" placeholder="${l2 ? fmt1(l2.v) : ''}" value="${k2 === 'weight' && k === 'weight' && l2 ? l2.v : ''}"><em>${M2.u}</em></div></div>`; }).join('')
      + `<div class="bfield" style="--c:#9a86f4"><label for="bf-height"><span>📏</span>Height</label><div class="bfin"><input id="bf-height" type="number" inputmode="decimal" step="0.5" min="0" value="${hero.height || ''}" placeholder="cm"><em>cm</em></div></div>
         <p class="bmiprev" id="bmiPrev"></p>`;
    const prevBMI = () => { const w = parseFloat(String($('bf-weight').value || $('bf-weight').placeholder).replace(',', '.')), hh = parseFloat(String($('bf-height').value).replace(',', '.')); $('bmiPrev').innerHTML = w > 0 && hh > 0 ? `Approx. BMI <b>${fmt1(w / ((hh / 100) ** 2))}</b> <span>· a rough guide only</span>` : ''; };
    $('bf-weight').oninput = prevBMI; $('bf-height').oninput = prevBMI; prevBMI();
    $('bsChart').innerHTML = k !== 'weight' && all.length ? lineChart(all, m.goal, M.c, M.u, 'bsTip') : '';
    $('bsList').hidden = true; $('bsHistBtn').textContent = `Show earlier ${M.n.toLowerCase()} entries`; $('bsHistBtn').hidden = !m.entries.length; renderBodyList();
  }
  bMode = mode; $('bsheet').hidden = false; setTimeout(() => (mode === 'log' ? $('bf-' + k) : $('bsGoal')).select(), 50);
}
function renderBodyList() {
  const M = METRICS[bKey], l = [...body(bKey).entries].sort((a, b) => b.d.localeCompare(a.d));
  $('bsList').innerHTML = l.length ? l.map(p => `<div class="bsrow"><span>${fmtDay(p.d)}</span><b>${fmt1(p.v)} ${M.u}</b><button class="xbtn" data-bdel="${p.d}" aria-label="Delete">✕</button></div>`).join('') : '<p class="muted small">No entries yet.</p>';
}
$('bsSave').onclick = () => {
  const d = $('bsDate').value || today(), nb = { ...(hero.body || {}) }; let n = 0;
  document.querySelectorAll('[data-bf]').forEach(inp => {
    const v = parseFloat(String(inp.value).replace(',', '.')); if (isNaN(v) || v <= 0) return;
    const k = inp.dataset.bf, m = body(k); nb[k] = { ...m, entries: [...m.entries.filter(p => p.d !== d), { d, v }] }; n++;
  });
  const hh = parseFloat(String($('bf-height').value).replace(',', '.')), hChanged = hh > 0 && hh !== +hero.height;
  if (!n && !hChanged) { $('bf-' + bKey).focus(); return; }
  hero = { ...hero, body: nb, ...(hh > 0 ? { height: hh } : {}) }; startReal(); save('hero', hero); render(); $('bsheet').hidden = true; SFX.soft(); toast(n > 1 ? `${n} measurements saved.` : 'Saved.');
};
$('bsHistBtn').onclick = () => { const open = $('bsList').hidden; $('bsList').hidden = !open; $('bsHistBtn').textContent = (open ? 'Hide' : 'Show') + ` earlier ${METRICS[bKey].n.toLowerCase()} entries`; };
$('bsGoalSave').onclick = () => { const g = parseFloat(String($('bsGoal').value).replace(',', '.')); if (isNaN(g) || g <= 0) { $('bsGoal').focus(); return; }
  if (bMode === 'height') { hero = { ...hero, height: g }; save('hero', hero); render(); $('bsheet').hidden = true; toast('Height saved.'); return; }
  setBody(bKey, { ...body(bKey), goal: g }); $('bsheet').hidden = true; toast('Goal saved.'); };
$('bsGoalDel').onclick = () => { setBody(bKey, { ...body(bKey), goal: null }); $('bsheet').hidden = true; toast('Goal removed.'); };
document.addEventListener('click', e => {
  let b = e.target.closest('[data-blog]'); if (b) { openBody(b.dataset.blog); return; }
  b = e.target.closest('[data-bview]'); if (b) { bView = b.dataset.bview; renderBody(); return; }
  b = e.target.closest('[data-brange]'); if (b) { bRangeV = +b.dataset.brange; renderBody(); return; }
  b = e.target.closest('[data-bgoal]'); if (b) { openBody(b.dataset.bgoal, 'goal'); return; }
  b = e.target.closest('[data-bp]'); if (b) { const [d, v, tip, u] = b.dataset.bp.split('|'); $(tip).innerHTML = `<b>${fmtDay(d)}</b> · ${fmt1(+v)} ${u}`; document.querySelectorAll('.bpt.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); return; }
  b = e.target.closest('[data-bdel]'); if (b) { const m = body(bKey); setBody(bKey, { ...m, entries: m.entries.filter(p => p.d !== b.dataset.bdel) }); renderBodyList(); }
});
document.querySelectorAll('input[name=gView]').forEach(r => r.addEventListener('change', renderGoals));
$('bsheet').addEventListener('click', e => { if (e.target === $('bsheet')) $('bsheet').hidden = true; });
$('bLogAll').onclick = () => openBody(bView === 'bmi' ? 'weight' : bView);

/* =====================================================
   FOOD TRACKER: calories and macros per day (days[d].food), goals in hero.foodGoal
   ===================================================== */
const MEALS = { b: 'Breakfast', l: 'Lunch', d: 'Dinner', s: 'Snacks' };
const FGOAL0 = { kcal: 2000, p: 100, c: 250, f: 70 };
const fGoal = () => ({ ...FGOAL0, ...(hero.foodGoal || {}) });
let fDate = today(), fEdit = null;
const foodOn = d => getDay(d).food || [];
const sumFood = l => l.reduce((a, x) => ({ kcal: a.kcal + (+x.kcal || 0), p: a.p + (+x.p || 0), c: a.c + (+x.c || 0), f: a.f + (+x.f || 0) }), { kcal: 0, p: 0, c: 0, f: 0 });
const r0 = v => Math.round(v);
function mealGuess() { const h = new Date().getHours(); return h < 11 ? 'b' : h < 15 ? 'l' : h < 21 ? 'd' : 's'; }
function renderFood() {
  const t = today(), G = fGoal(), l = foodOn(fDate), S = sumFood(l);
  $('fDay').textContent = fDate === t ? 'Today' : fDate === addDays(t, -1) ? 'Yesterday' : fmtDay(fDate);
  $('fNext').disabled = fDate >= t;
  const pc = Math.min(1, S.kcal / G.kcal), diff = G.kcal - S.kcal;
  const mac = [['p', 'Protein', '#ff7f5c'], ['c', 'Carbs', '#f4b740'], ['f', 'Fat', '#5b8cff']];
  $('fSum').innerHTML = `<div class="fring"><svg viewBox="0 0 120 120"><circle class="b" cx="60" cy="60" r="50" pathLength="100"/><circle class="f" cx="60" cy="60" r="50" pathLength="100" style="stroke-dasharray:${pc * 100} 100"/></svg>
      <div><b>${r0(S.kcal)}</b><small>of ${G.kcal} kcal</small></div></div>
    <div class="fmac"><p class="fleft">${diff >= 0 ? `<b>${r0(diff)}</b> kcal left` : `<b>${r0(-diff)}</b> kcal over your goal`}</p>
      ${mac.map(([k, n, c]) => `<div class="mrow" style="--c:${c}"><span>${n}</span><div class="mbar"><i style="width:${Math.min(100, 100 * S[k] / (G[k] || 1))}%"></i></div><small>${r0(S[k])} / ${G[k]} g</small></div>`).join('')}
      <button class="linkbtn" id="fGoals">Edit daily goals ›</button></div>`;
  $('fMeals').innerHTML = Object.entries(MEALS).map(([m, n]) => {
    const items = l.filter(x => x.meal === m); if (!items.length) return '';
    return `<div class="fmealcard"><div class="fmh"><b>${n}</b><span>${r0(sumFood(items).kcal)} kcal</span></div>${items.map(x => `<button class="fitem" data-fedit="${x.id}"><span><b>${esc(x.name)}</b><small>${[x.p ? `P ${r0(x.p)}g` : '', x.c ? `C ${r0(x.c)}g` : '', x.f ? `F ${r0(x.f)}g` : ''].filter(Boolean).join(' · ') || '&nbsp;'}</small></span><em>${r0(x.kcal)} kcal</em></button>`).join('')}</div>`;
  }).join('') || `<p class="empty muted">Nothing logged ${fDate === t ? 'today' : 'this day'} yet.</p>`;
  const wk = []; for (let i = 6; i >= 0; i--) { const d = addDays(t, -i); wk.push([d, sumFood(foodOn(d)).kcal]); }
  const mx = Math.max(G.kcal * 1.2, ...wk.map(w => w[1])), logged = wk.filter(w => w[1] > 0);
  $('fWeekAvg').textContent = logged.length ? `Avg ${r0(logged.reduce((a, w) => a + w[1], 0) / logged.length)} kcal` : '';
  $('fWeek').innerHTML = `<i class="fgl" style="bottom:${100 * G.kcal / mx}%"></i>` + wk.map(([d, v]) => `<button class="fwcol ${d === fDate ? 'now' : ''}" data-fday="${d}"><span class="v">${v ? r0(v) : ''}</span><div class="bar" style="height:${Math.max(2, 100 * v / mx)}%"></div><span class="d">${'SMTWTFS'[parse(d).getDay()]}</span></button>`).join('');
}
function openFood(id) {
  fEdit = id || null; const x = id ? foodOn(fDate).find(y => y.id === id) : null;
  $('fsTitle').textContent = x ? 'Edit food' : 'Add food'; $('fsDel').hidden = !x;
  $('fsName').value = x ? x.name : ''; setRadio('fsMeal', x ? x.meal : mealGuess());
  $('fsKcal').value = x ? x.kcal : ''; $('fsP').value = x && x.p ? x.p : ''; $('fsC').value = x && x.c ? x.c : ''; $('fsF').value = x && x.f ? x.f : '';
  // recent foods: tap to fill in
  const seen = new Map(); Object.keys(days).sort().reverse().forEach(d => (days[d].food || []).forEach(y => { if (!seen.has(y.name.toLowerCase())) seen.set(y.name.toLowerCase(), y); }));
  const rec = [...seen.values()].slice(0, 8);
  $('fsRecent').innerHTML = !x && rec.length ? `<p class="lbl">Recent</p><div class="symchips">${rec.map((y, i) => `<button class="symchip" data-frec="${i}">${esc(y.name)}</button>`).join('')}</div>` : '';
  $('fsRecent').onclick = e => { const b = e.target.closest('[data-frec]'); if (!b) return; const y = rec[+b.dataset.frec]; $('fsName').value = y.name; $('fsKcal').value = y.kcal; $('fsP').value = y.p || ''; $('fsC').value = y.c || ''; $('fsF').value = y.f || ''; };
  $('fsheet').hidden = false; setTimeout(() => $('fsName').focus(), 50);
}
const num = id => { const v = parseFloat(String($(id).value).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
$('fsSave').onclick = () => {
  const name = $('fsName').value.trim(), kcal = num('fsKcal');
  if (!name) { $('fsName').focus(); return; } if (!kcal && !num('fsP') && !num('fsC') && !num('fsF')) { $('fsKcal').focus(); return; }
  const item = { name, meal: radio('fsMeal') || 's', kcal, p: num('fsP'), c: num('fsC'), f: num('fsF') };
  dayList(fDate, 'food', l => fEdit ? l.map(y => y.id === fEdit ? { ...y, ...item } : y) : [...l, { id: jid(), ...item }]);
  $('fsheet').hidden = true; SFX.soft(); renderFood();
};
$('fsDel').onclick = () => { if (!fEdit) return; dayList(fDate, 'food', l => l.filter(y => y.id !== fEdit)); $('fsheet').hidden = true; renderFood(); toast('Removed.'); };
$('fAdd').onclick = () => openFood();
$('fPrev').onclick = () => { fDate = addDays(fDate, -1); renderFood(); };
$('fNext').onclick = () => { if (fDate < today()) { fDate = addDays(fDate, 1); renderFood(); } };
document.addEventListener('click', e => {
  let b = e.target.closest('[data-fedit]'); if (b) { openFood(b.dataset.fedit); return; }
  b = e.target.closest('[data-fday]'); if (b) { fDate = b.dataset.fday; renderFood(); return; }
  if (e.target.closest('#fGoals')) { const G = fGoal(); $('fgKcal').value = G.kcal; $('fgP').value = G.p; $('fgC').value = G.c; $('fgF').value = G.f; $('fgsheet').hidden = false; }
});
$('fgSave').onclick = () => { hero = { ...hero, foodGoal: { kcal: num('fgKcal') || FGOAL0.kcal, p: num('fgP'), c: num('fgC'), f: num('fgF') } }; save('hero', hero); $('fgsheet').hidden = true; renderFood(); toast('Daily goals saved.'); };
['fsheet', 'fgsheet'].forEach(id => $(id).addEventListener('click', e => { if (e.target === $(id)) $(id).hidden = true; }));


/* barcode scanner: camera → barcode → Open Food Facts → fill in the food form */
let scanStop = null, scanLib = null, scanItem = null;
function scanMsg(t) { $('scMsg').textContent = t; }
function loadScanLib() {
  if (window.Html5Qrcode) return Promise.resolve();
  if (!scanLib) scanLib = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  return scanLib;
}
async function stopScan() { const s = scanStop; scanStop = null; if (s) try { await s(); } catch (e) {} $('scView').innerHTML = ''; $('scView').classList.remove('on'); }
async function startScan() {
  await stopScan(); $('scRes').innerHTML = ''; $('scCode').value = ''; $('scsheet').hidden = false;
  scanMsg('Starting the camera…'); const found = code => { stopScan(); lookupFood(code); };
  try {
    if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('ean_13')) {
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.srcObject = stream; $('scView').appendChild(v); $('scView').classList.add('on'); await v.play();
      let live = true; scanStop = async () => { live = false; stream.getTracks().forEach(t => t.stop()); };
      const tick = async () => { if (!live) return; try { const r = await det.detect(v); if (r.length) return found(r[0].rawValue); } catch (e) {} setTimeout(tick, 250); };
      tick();
    } else {
      await loadScanLib(); $('scView').classList.add('on');
      const F = Html5QrcodeSupportedFormats, q = new Html5Qrcode('scView', { formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E], verbose: false });
      await q.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 250, height: 110 } }, code => found(code), () => {});
      scanStop = async () => { await q.stop(); q.clear(); };
    }
    scanMsg('Point your camera at the barcode on the package.');
  } catch (e) { await stopScan(); scanMsg('Couldn’t open the camera. You can type the barcode number below instead.'); }
}
async function lookupFood(code) {
  code = String(code).replace(/\D/g, ''); if (code.length < 8) { scanMsg('That doesn’t look like a full barcode number.'); return; }
  scanMsg('Looking it up…'); $('scRes').innerHTML = '';
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity`);
    const j = await r.json(), p = j && j.product, n = (p && p.nutriments) || {};
    let kcal = n['energy-kcal_100g']; if (kcal == null && n['energy_100g'] != null) kcal = n['energy_100g'] / 4.184;
    if (!p || j.status !== 1 || kcal == null) { scanMsg('We couldn’t find nutrition info for this product. You can fill it in yourself.'); return; }
    scanItem = { name: [p.product_name, p.brands && p.brands.split(',')[0]].filter(Boolean).join(' · ') || 'Scanned food', kcal: +kcal, p: +(n.proteins_100g || 0), c: +(n.carbohydrates_100g || 0), f: +(n.fat_100g || 0) };
    const g0 = Math.round(+p.serving_quantity || 100);
    scanMsg('Found it!');
    $('scRes').innerHTML = `<div class="scprod"><b>${esc(scanItem.name)}</b><small>Per 100 g: ${r0(scanItem.kcal)} kcal · P ${fmt1(scanItem.p)} g · C ${fmt1(scanItem.c)} g · F ${fmt1(scanItem.f)} g</small>
      <label class="lbl" for="scGrams">How much did you eat? (grams)</label><input id="scGrams" type="number" inputmode="numeric" min="1" value="${g0}">
      <p class="scprev" id="scPrev"></p><button class="primary" id="scUse">Use this</button></div>`;
    const prev = () => { const g = num('scGrams') / 100; $('scPrev').textContent = `= ${r0(scanItem.kcal * g)} kcal · P ${r0(scanItem.p * g)} g · C ${r0(scanItem.c * g)} g · F ${r0(scanItem.f * g)} g`; };
    $('scGrams').oninput = prev; prev();
    $('scUse').onclick = () => { const g = num('scGrams') / 100 || 1; $('fsName').value = scanItem.name.slice(0, 60); $('fsKcal').value = r0(scanItem.kcal * g); $('fsP').value = fmt1(scanItem.p * g); $('fsC').value = fmt1(scanItem.c * g); $('fsF').value = fmt1(scanItem.f * g); $('scsheet').hidden = true; SFX.soft(); };
  } catch (e) { scanMsg('Couldn’t reach the food database. Check your connection and try again.'); }
}
$('fsScan').onclick = startScan;
$('scLook').onclick = () => { stopScan(); lookupFood($('scCode').value); };
$('scCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('scLook').onclick(); });
$('scsheet').addEventListener('click', e => { if (e.target === $('scsheet')) $('scsheet').hidden = true; });
new MutationObserver(() => { if ($('scsheet').hidden) stopScan(); }).observe($('scsheet'), { attributes: true, attributeFilter: ['hidden'] });


/* =====================================================
   SMALL WINS: little extras (bath, skin care…) for +5 XP, not daily tasks
   ===================================================== */
// every fast log you can pick from, per category (you choose which ones show, but can't make your own)
const FAST = {
  spi: ['Made my bed', 'Brushed teeth (morning)', 'Brushed teeth (evening)', 'Flossed', 'Skin care (morning)', 'Skin care (evening)', 'Shower', 'Washed my hair', 'Bath', 'Did the dishes', 'Did laundry', 'Took out the trash', 'Watered the plants', 'Changed the bedsheets', 'Vacuumed'],
  vit: ['Took vitamins', 'Ate breakfast', 'Packed lunch', 'Ate fruit', 'Ate vegetables', 'Cooked dinner', 'Meal prepped'],
  str: ['Stretched', 'Took the stairs', 'Went for a walk', 'Did 10 push-ups', 'Foam rolled'],
  int: ['Cleared my inbox', 'Planned tomorrow', 'Reviewed my notes', 'Tidied my desk', 'Read 10 pages'],
  art: ['Sketched something', 'Wrote in my notebook', 'Played an instrument', 'Took a photo'],
  soc: ['Texted a friend', 'Called family', 'Replied to messages', 'Gave a compliment']
};
const WINS0 = Object.entries(FAST).flatMap(([cat, l]) => l.map(n => [n, cat]));
const ownFast = k => ((hero.fastOwn || {})[k] || []);   // fast logs you added yourself (in Edit)
const fastAll = k => [...(FAST[k] || []), ...ownFast(k)];
const inFast = w => fastAll(w.cat).includes(w.n);
const winList = () => (hero.fast || WINS0.map(([n, cat]) => ({ n, cat }))).filter(inFast);
let winEditing = false, winAll = false, winEditCat = null; const winOpenCats = new Set(), fastOpenCats = new Set();
function renderWins() {}   // fast logs now live as +5 chips inside each category on Today
// +5 chips under a category's tiles; tapping one logs it and it becomes a tile above
function fastChips(k, day) {
  const t = viewDate, done = new Set(logsOn(t).filter(e => e.win).map(e => e.name.toLowerCase()));
  const shown = winList().map((w, i) => ({ ...w, i })).filter(w => w.cat === k), editing = winEditCat === k;
  if (editing) {   // pick which of this category's fast logs show
    const on = new Set(shown.map(w => w.n));
    const own = new Set(ownFast(k));
    return `<div class="fastrow"><div class="fasthead"><span>⚡ Edit fast logs · tap ✕ to hide, + to add</span></div>${fastAll(k).map(n => own.has(n) ? `<button class="fchip pick on mine" data-winown="${esc(n)}" aria-label="Delete ${esc(n)}">${esc(n)}<i>✕</i></button>` : `<button class="fchip pick ${on.has(n) ? 'on' : ''}" data-winpick="${esc(n)}" aria-label="${on.has(n) ? 'Hide' : 'Show'} ${esc(n)}">${on.has(n) ? `${esc(n)}<i>✕</i>` : `+ ${esc(n)}`}</button>`).join('')}<div class="winown"><input id="winName" maxlength="30" placeholder="Add your own, e.g. Ironed a shirt" aria-label="Your own fast log"><button class="iconbtn" id="winAdd" aria-label="Add">+</button></div><button class="fchip addf done" data-winedit="">Done</button></div>`;
  }
  const open = shown.filter(w => !done.has(w.n.toLowerCase())), isOpen = fastOpenCats.has(k);   // folded away until you tap it
  const bolt = '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
  const preview = open.length ? open.slice(0, 2).map(w => esc(w.n)).join(', ') + (open.length > 2 ? ` +${open.length - 2} more` : '') : 'All done for today 🎉';
  const head = `<button class="fastcard ${isOpen ? 'open' : ''}" data-fastopen="${k}" aria-expanded="${isOpen}"><span class="fbolt">${bolt}</span><span class="ftx"><b>Fast logs</b><small>${open.length ? `${open.length} · +${QUICK_XP} XP each` : 'all done 🎉'}</small></span><span class="fchev"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>`;
  if (!isOpen) return `<div class="fastrow closed">${head}</div>`;
  return `<div class="fastrow">${head}<div class="fastbody">${open.map(w => `<button class="fchip" data-win="${w.i}"><em>+${QUICK_XP}</em>${esc(w.n)}</button>`).join('')}${open.length ? '' : '<p class="fastdone">All done for today 🎉</p>'}<button class="fastedit" data-winedit="${k}" aria-label="Choose fast logs for ${STATS[k].n}">✎ Edit list</button></div></div>`;
}
function toggleWin(i, el) {
  const w = winList()[i]; if (!w) return; startReal(); const d = viewDate;
  const before = { L: level(totals().t).L, perfect: isPerfect(getDay(d)), badges: unlocked(summary()), xp: dayTotal(days[d]) };
  const ex = logsOn(d).find(e => e.win && e.name.toLowerCase() === w.n.toLowerCase());
  if (ex) { setEvents(evs().filter(x => x.id !== ex.id).map(x => ({ ...x }))); SFX.undo(); return; }   // tap again = undo
  const ev = { id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), src: 'log', win: true, name: w.n, date: d, time: '', cat: w.cat, mins: 0, xp: QUICK_XP, remind: false, note: '' };
  events = [...evs().map(x => ({ ...x })), ev]; save('events', { list: events });
  const day = copyDay(d); day.sp[ev.id] = true; days[d] = finalize(day); save('day-' + d, days[d]);
  const gained = dayTotal(days[d]) - before.xp, won = claimGoals(); render();
  const nb = document.querySelector(`[data-sptile="${ev.id}"]`) || el;   // the new tile, so the +5 starts where you see it
  if (gained > 0) { floatXP(nb, `+${gained} XP`); SFX.tick(); buzz(12); }
  afterGain(before, d, won);
}
function addOwnFast() {
  const n = ($('winName').value || '').trim().replace(/\s+/g, ' ').slice(0, 30), k = winEditCat; if (!n || !k) return;
  if (fastAll(k).some(x => x.toLowerCase() === n.toLowerCase())) { toast('That one is already in the list.'); return; }
  hero = { ...hero, fastOwn: { ...(hero.fastOwn || {}), [k]: [...ownFast(k), n] }, fast: [...winList(), { n, cat: k }] }; save('hero', hero); SFX.tick();
  refreshFast(); setTimeout(() => $('winName') && $('winName').focus(), 30);
}
$('sections').addEventListener('keydown', e => { if (e.target.id === 'winName' && e.key === 'Enter') { e.preventDefault(); addOwnFast(); } });
function fastClick(e) {
  const fo = e.target.closest('[data-fastopen]'); if (fo) { const k = fo.dataset.fastopen; fastOpenCats.has(k) ? fastOpenCats.delete(k) : fastOpenCats.add(k); refreshFast(); return; }
  const mo = e.target.closest('[data-winmore]'); if (mo) { const k = mo.dataset.winmore; winOpenCats.has(k) ? winOpenCats.delete(k) : winOpenCats.add(k); refreshFast(); return; }
  const ed = e.target.closest('[data-winedit]'); if (ed) { winEditCat = ed.dataset.winedit || null; refreshFast(); return; }
  const od = e.target.closest('[data-winown]');
  if (od) { const n = od.dataset.winown, k = winEditCat; hero = { ...hero, fastOwn: { ...(hero.fastOwn || {}), [k]: ownFast(k).filter(x => x !== n) }, fast: winList().filter(w => !(w.n === n && w.cat === k)) }; save('hero', hero); refreshFast(); return; }
  if (e.target.closest('#winAdd')) { addOwnFast(); return; }
  const pk = e.target.closest('[data-winpick]');
  if (pk) { const n = pk.dataset.winpick, k = winEditCat, l = winList(); hero = { ...hero, fast: l.some(w => w.n === n && w.cat === k) ? l.filter(w => !(w.n === n && w.cat === k)) : [...l, { n, cat: k }] }; save('hero', hero); refreshFast(); return; }
  const b = e.target.closest('[data-win]'); if (b) { if (e.currentTarget === $('fFast')) $('sheet').hidden = true; toggleWin(+b.dataset.win, b); return; }
}
function refreshFast() { renderToday(); if (!$('sheet').hidden && $('qform').classList.contains('logmode')) renderSheetFast(); }
function renderSheetFast() {   // fast logs as a drop-down inside "Log more", only for that category
  const k = radio('fStat'), on = !$('qform').classList.contains('logmode') || editLog ? false : true;
  $('fFast').innerHTML = on && k ? fastChips(k, getDay(viewDate)) : ''; if (k) $('fFast').style.setProperty('--c', STATS[k].c);
}
$('fFast').addEventListener('click', fastClick);
$('fFast').addEventListener('keydown', e => { if (e.target.id === 'winName' && e.key === 'Enter') { e.preventDefault(); addOwnFast(); } });


/* feel-better tools: breathing, grounding, small things */
let brT = null;
const BREATH = { box: { n: 'Box breathing', steps: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0], ['Hold', 4, 0]], c: '#5bc6d0' },
                 calm: { n: 'Calm breathing', steps: [['Breathe in', 4, 1], ['Breathe out', 6, 0]], c: '#2fbf8a' } };
const GROUND = [[5, 'things you can see'], [4, 'things you can touch'], [3, 'things you can hear'], [2, 'things you can smell'], [1, 'thing you can taste']];
const SMALL = ['Drink a glass of water', 'Step outside for 5 minutes', 'Stretch or shake out your body', 'Put on a song you like', 'Text or call someone you trust', 'Eat something small', 'Tidy one tiny thing', 'Write down what’s on your mind'];
function stopBreath() { clearTimeout(brT); brT = null; }
function openTool(k) {
  $('tsheet').classList.remove('thsheet'); stopBreath(); const b = $('tsBody');
  if (BREATH[k]) {
    const B = BREATH[k]; $('tsTitle').textContent = B.n;
    b.innerHTML = `<div class="breath" style="--c:${B.c}"><div class="bcirc" id="bCirc"><b id="bNum"></b><span id="bTxt">Ready?</span></div></div><p class="muted small center" id="bRound">Find a comfy position. Breathe through your nose if you can.</p><button class="primary" id="bGo">Start</button>`;
    let i = 0, n = 0, left = 0, round = 0;
    const tick = () => {
      if ($('tsheet').hidden) return stopBreath();
      if (left <= 0) { const [txt, sec, grow] = B.steps[i]; left = sec; n = sec; $('bTxt').textContent = txt; const c = $('bCirc'); c.style.transitionDuration = sec + 's'; c.classList.toggle('big', !!grow); if (i === 0) $('bRound').textContent = `Round ${++round}`; i = (i + 1) % B.steps.length; }
      $('bNum').textContent = left; left--; brT = setTimeout(tick, 1000);
    };
    $('bGo').onclick = () => { if (brT) { stopBreath(); $('bGo').textContent = 'Start'; $('bTxt').textContent = 'Paused'; $('bNum').textContent = ''; $('bCirc').classList.remove('big'); i = 0; left = 0; } else { $('bGo').textContent = 'Stop'; tick(); } };
  } else if (k === 'ground') {
    $('tsTitle').textContent = '5-4-3-2-1 grounding'; let s = 0;
    const show = () => {
      b.innerHTML = s < GROUND.length
        ? `<div class="gstep"><b>${GROUND[s][0]}</b><p>Notice ${GROUND[s][1]}.</p><small class="muted">Take your time. Name them in your head or out loud.</small></div><div class="gdots">${GROUND.map((_, j) => `<i class="${j <= s ? 'on' : ''}"></i>`).join('')}</div><div class="row2"><button class="ghost" id="gBack" ${s ? '' : 'disabled'}>Back</button><button class="primary" id="gNext">Next</button></div>`
        : `<div class="gstep"><b>✓</b><p>Well done.</p><small class="muted">Notice how you feel now. Take one more slow breath.</small></div><button class="primary" id="gAgain">Start over</button>`;
      if ($('gNext')) { $('gNext').onclick = () => { s++; show(); }; $('gBack').onclick = () => { s = Math.max(0, s - 1); show(); }; } else $('gAgain').onclick = () => { s = 0; show(); };
    }; show();
  } else {
    $('tsTitle').textContent = 'Small things that can help';
    b.innerHTML = `<p class="muted small">Pick one. Even a tiny step counts.</p>${SMALL.map((x, i) => `<label class="smallrow"><input type="checkbox"><span>${x}</span></label>`).join('')}`;
  }
  $('tsheet').hidden = false;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (!b) return; if (b.dataset.tool === 'sounds') openSounds(); else openTool(b.dataset.tool); });
/* calming sounds: made live with Web Audio, so there are no files to load */
const SND = {
  rain:  { n: 'Rain',        e: '🌧️' },
  waves: { n: 'Ocean waves', e: '🌊' },
  wind:  { n: 'Wind',        e: '🍃' },
  brown: { n: 'Soft noise',  e: '🤎' },
  hum:   { n: 'Calm hum',    e: '🎐' },
  purr:  { n: 'Cat purring', e: '🐈' }
};
let AC = null, master = null, sndOn = {}, sndVol = 0.6, sndEnd = 0, sndMin = 0, sndTimerT = null;
function noiseBuf(kind) {
  const len = AC.sampleRate * 4, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else if (kind === 'pink') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.05) * 1.6; }
    else d[i] = w * 0.5;
  }
  return buf;
}
function lfo(target, rate, depth, base) {   // slow swell, e.g. waves coming in
  const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = rate; g.gain.value = depth; target.value = base; o.connect(g).connect(target); o.start(); return o;
}
function startSound(k) {
  if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = sndVol; master.connect(AC.destination); }
  AC.resume();
  const out = AC.createGain(); out.gain.value = 0; out.connect(master); const nodes = [out];
  const src = b => { const s = AC.createBufferSource(); s.buffer = b; s.loop = true; s.start(); nodes.push(s); return s; };
  const filt = (type, f, q) => { const x = AC.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; nodes.push(x); return x; };
  let level = 0.5;
  if (k === 'rain') { src(noiseBuf('white')).connect(filt('highpass', 900)).connect(filt('lowpass', 7000)).connect(out); level = 0.35; }
  else if (k === 'waves') { const g = AC.createGain(); nodes.push(g); src(noiseBuf('brown')).connect(filt('lowpass', 700)).connect(g).connect(out); nodes.push(lfo(g.gain, 0.09, 0.45, 0.55)); level = 0.9; }
  else if (k === 'wind') { const f = filt('bandpass', 500, 0.8); src(noiseBuf('pink')).connect(f).connect(out); nodes.push(lfo(f.frequency, 0.06, 300, 600)); level = 0.9; }
  else if (k === 'brown') { src(noiseBuf('brown')).connect(filt('lowpass', 1100)).connect(out); level = 0.6; }
  else if (k === 'purr') {   // a purr = low rumble pulsing ~25 times a second, swelling with each breath in and out
    const pulse = AC.createGain(), breath = AC.createGain(); nodes.push(pulse, breath);
    src(noiseBuf('brown')).connect(filt('lowpass', 260)).connect(pulse).connect(breath).connect(out);
    const sub = AC.createOscillator(), sg = AC.createGain(); sub.type = 'triangle'; sub.frequency.value = 50; sg.gain.value = 0.25; sub.connect(sg).connect(pulse); sub.start(); nodes.push(sub, sg);
    nodes.push(lfo(pulse.gain, 25, 0.5, 0.5), lfo(breath.gain, 0.42, 0.45, 0.55));
    level = 1;
  }
  else if (k === 'hum') {
    const lp = filt('lowpass', 900); lp.connect(out);
    [196, 293.66, 392].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.12; o.connect(g).connect(lp); o.start(); nodes.push(o, g, lfo(g.gain, 0.05 + i * 0.03, 0.08, 0.12)); });
    level = 0.5;
  }
  out.gain.linearRampToValueAtTime(level, AC.currentTime + 1.5);   // fade in
  sndOn[k] = nodes;
}
function stopSound(k, fade = 1) {
  const nodes = sndOn[k]; if (!nodes) return; delete sndOn[k];
  const out = nodes[0]; out.gain.cancelScheduledValues(AC.currentTime); out.gain.setValueAtTime(out.gain.value, AC.currentTime); out.gain.linearRampToValueAtTime(0, AC.currentTime + fade);
  setTimeout(() => nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }), fade * 1000 + 100);
}
function stopAllSounds(fade = 1) { Object.keys(sndOn).forEach(k => stopSound(k, fade)); clearTimeout(sndTimerT); sndEnd = 0; syncSounds(); }
function syncSounds() {
  const on = Object.keys(sndOn);
  $('nowPlay').hidden = !on.length || !$('tsheet').hidden && $('tsTitle').textContent === 'Calming sounds';
  $('npTxt').textContent = on.map(k => SND[k].n).join(' + ') + (sndEnd ? ` · ${Math.max(1, Math.ceil((sndEnd - Date.now()) / 60000))} min` : '');
  document.querySelectorAll('[data-snd]').forEach(b => b.classList.toggle('on', !!sndOn[b.dataset.snd]));
  document.querySelectorAll('[data-stimer]').forEach(b => b.classList.toggle('on', +b.dataset.stimer === (sndEnd ? sndMin : 0)));
}
function setSoundTimer(min) {
  clearTimeout(sndTimerT); sndMin = min; sndEnd = min ? Date.now() + min * 60000 : 0;
  if (min) sndTimerT = setTimeout(() => { stopAllSounds(8); toast('Sounds faded out.'); }, min * 60000);
  syncSounds();
}
function openSounds() {
  $('tsheet').classList.remove('thsheet'); stopBreath(); $('tsTitle').textContent = 'Calming sounds';
  $('tsBody').innerHTML = `<p class="muted small">Tap to play. You can mix a few. They keep playing while you breathe or write.</p>
    <div class="sndgrid">${Object.entries(SND).map(([k, s]) => `<button class="snd" data-snd="${k}"><span class="se">${s.e}</span><b>${s.n}</b><i class="eq"><span></span><span></span><span></span></i></button>`).join('')}</div>
    <label class="lbl" for="sndVol">Volume</label><input type="range" id="sndVol" min="0" max="1" step="0.01" value="${sndVol}">
    <p class="lbl">Stop after</p><div class="stimers">${[0, 10, 20, 30, 60].map(m => `<button data-stimer="${m}">${m ? m + ' min' : 'Never'}</button>`).join('')}</div>
    <button class="ghost" id="sndStop" style="width:100%;margin-top:14px">Stop all</button>`;
  $('sndVol').oninput = e => { sndVol = +e.target.value; if (master) master.gain.setTargetAtTime(sndVol, AC.currentTime, 0.05); };
  $('sndStop').onclick = () => stopAllSounds();
  $('tsheet').hidden = false; syncSounds();
}
document.addEventListener('click', e => {
  let b = e.target.closest('[data-snd]'); if (b) { const k = b.dataset.snd; if (sndOn[k]) stopSound(k); else startSound(k); syncSounds(); return; }
  b = e.target.closest('[data-stimer]'); if (b) { setSoundTimer(+b.dataset.stimer); return; }
});
$('npOpen').onclick = openSounds; $('npStop').onclick = () => stopAllSounds();
new MutationObserver(syncSounds).observe($('tsheet'), { attributes: true, attributeFilter: ['hidden'] });
setInterval(() => { if (sndEnd) syncSounds(); }, 30000);

$('tsheet').addEventListener('click', e => { if (e.target === $('tsheet')) { $('tsheet').hidden = true; stopBreath(); } });


function renderYou() {
  const { st, t: xp } = totals(), s = summary(), t = today(), lv = level(xp), tr = tierOf(lv.L);
  $('yav').innerHTML = avatarArt(lv.L);
  $('yname').textContent = hero.name || 'Hero';
  $('ytier').textContent = `Level ${lv.L} · ${tr[1]} ${title(lv.L)} · ${lv.need - lv.into} XP to go`;
  $('yxp').style.width = (100 * lv.into / lv.need) + '%';
  $('ystreak').classList.toggle('off', !s.streak);
  $('ystreak').innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg><b>${s.streak}-day streak</b>${s.best > s.streak ? `<span>Best ${s.best}</span>` : s.streak ? '<span>Best!</span>' : ''}`;
  $('rings').innerHTML = CATS.map(k => { const v = st[k], into = v % 60, p = into / 60 * 100, S = STATS[k]; return `<div class="stat3" style="--c:${S.c}"><div class="s3top"><span class="sic"><svg viewBox="0 0 16 16">${S.ic}</svg></span><em><small>Lv</small>${catLv(v)}</em></div><b class="s3n">${S.n}</b><div class="sbar"><i style="width:${Math.max(4, p)}%"></i></div><small class="s3x">${60 - into} XP to level ${catLv(v) + 1}</small></div>`; }).join('');
  const wk = []; for (let i = 6; i >= 0; i--) { const d = addDays(t, -i); wk.push([d, dayTotal(days[d])]); }
  const max = Math.max(50, ...wk.map(w => w[1]));
  $('weekTotal').textContent = wk.reduce((a, w) => a + w[1], 0) + ' XP';
  $('week').innerHTML = wk.map(([d, v]) => `<div class="wcol ${v ? '' : 'zero'} ${d === t ? 'now' : ''}"><span class="v">${v || ''}</span><div class="bar" style="height:${Math.max(3, 100 * v / max)}%"></div><span class="d">${'SMTWTFS'[parse(d).getDay()]}</span></div>`).join('');
  $('nums').innerHTML = [[s.xp, 'Total XP', '#ffb547'], [s.done, 'Quests done', '#2fbf8a'], [s.perfect, 'Perfect days', '#ec6fb3'], [s.streak, 'Day streak', '#ff7f5c'], [s.best, 'Best streak', '#9a86f4'], [s.goals, 'Goals reached', '#5b8cff']].map(([v, l, c]) => `<div class="num" style="--c:${c}"><b>${v}</b><span>${l}</span></div>`).join('');
  const got = unlocked(s);
  $('badgeCount').textContent = `${got.size} of ${BADGES.length}`;
  $('badges').innerHTML = BADGES.map(b => { const has = got.has(b.id), v = Math.min(b.val(s), b.need); return `<div class="badge ${has ? '' : 'locked'}" style="--c:${has ? b.c : '#9a92a8'}">${medal(b)}<b>${b.n}</b><span>${b.d}</span>${has ? '' : `<div class="bp"><i style="width:${100 * v / b.need}%"></i></div>`}</div>`; }).join('');
  hToggleLabel();
  $('hlist').innerHTML = hab().map((h, i) => { const S = STATS[h.stat], what = h.type === 'count' ? `${h.target}× a day` : h.type === 'time' ? `${h.target} min${h.kinds && h.kinds.length ? ' · ' + h.kinds.slice(0, 3).map(esc).join('/') + (h.kinds.length > 3 ? '…' : '') : ''}` : 'Tick'; return `<li><button class="hrow" data-edit="${i}" style="--c:${S.c}"><div class="ic"><svg viewBox="0 0 16 16">${S.ic}</svg></div><div><div class="t">${esc(h.name)}</div><div class="m">${S.n} · ${what} · +${h.xp} XP${h.time ? ' · ' + esc(h.time) : ''}</div></div><span class="chev">›</span></button></li>`; }).join('');
  if (document.activeElement !== $('hname')) $('hname').value = hero.name || 'Hero';
  setRadio('theme', hero.theme || 'time'); setRadio('skin', hero.skin || 'sky'); renderPushRow();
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
  root.dataset.skin = hero.skin || 'sky';   // Sky (new) or Classic look
  if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = mode;
  const dark = mode === 'dark';
  document.querySelector('meta[name=theme-color]').content = (hero.skin || 'sky') === 'sky' ? (dark ? '#0a1828' : '#eef5fb') : (dark ? '#141220' : '#fdf7f1');
  document.querySelectorAll('.themebtn').forEach(b => { b.setAttribute('aria-label', dark ? 'Switch to day mode' : 'Switch to night mode'); b.classList.toggle('dark', dark); });
  const o = hero.themeOverride;
  $('lookHelp').textContent = t === 'time' ? (o && Date.now() < o.until ? `${o.mode === 'dark' ? 'Night' : 'Day'} until ${hhmm(o.until)}, then back to the clock` : `Day ${String(DAY_START).padStart(2, '0')}:00–${NIGHT_START}:00, night after`) : t === 'auto' ? 'Follows your device' : '';
}
function render() {
  if (!catSnap) try { catSnap = catLevels(); } catch (e) {}
  if (catSnap) { const cl = catLevels(); CATS.forEach(k => { if (cl[k] < catSnap[k]) catSnap[k] = cl[k]; }); } applyTheme(); renderToday(); renderCal(); renderGoals(); renderJournal(); renderYou(); }

/* =====================================================
   TABS
   ===================================================== */
const TABS = ['today', 'cal', 'goals', 'journal', 'you'];
let swipeDir = '';
// coming back to a page starts on its first tab (and the calendar on today)
function resetView(t) {
  try {
    if (t === 'cal') { setRadio('calView', 'cal'); calMonth = today().slice(0, 7); calSel = today(); renderCal(); }
    if (t === 'journal') { setRadio('jView', 'mood'); renderJournal(); }
    if (t === 'goals') { setRadio('gView', 'goals'); fDate = today(); bView = 'weight'; renderGoals(); }
  } catch (e) {}
}
let depth = 0;   // how many in-app pages deep we are, so Back knows where to go
/* daily task list on You: folded until you open it */
function hToggleLabel() {
  const L = hab(), n = L.length, on = !$('hBody').hidden;
  const chips = L.slice(0, 6).map(h => `<i style="--c:${STATS[h.stat].c}"><svg viewBox="0 0 16 16">${STATS[h.stat].ic}</svg></i>`).join('') + (n > 6 ? `<i class="more">+${n - 6}</i>` : '');
  $('hToggleTxt').innerHTML = `<span class="hchips">${chips}</span><span class="hlab"><b>${n} task${n === 1 ? '' : 's'}</b>${on ? 'Hide' : 'Show all'}</span>`;
}
function openTasks(on) { $('hBody').hidden = !on; $('hToggle').setAttribute('aria-expanded', String(on)); $('hToggle').classList.toggle('open', on); hToggleLabel(); }
$('hToggle').onclick = () => openTasks($('hBody').hidden);
// "Manage" on Today: jump to the daily task list on the You page
document.addEventListener('click', e => {
  if (!e.target.closest('[data-manage]')) return;
  showTab('you'); openTasks(true); setTimeout(() => { const el = $('add'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1400); }, 450);
});
function showTab(t, push = true, keep = false) {
  if (!TABS.includes(t)) t = 'today';
  if (push && t !== tab) { history.pushState(null, '', '#' + t); depth++; }
  if (t !== tab && TABS.includes(tab)) swipeDir = TABS.indexOf(t) > TABS.indexOf(tab) ? 'r' : 'l';   // new page slides in from the side it lives on
  if (t !== tab && !keep) resetView(t);
  if (t !== tab || !enterView.done) { enterView.done = true; setTimeout(() => enterView(t), 0); }
  tab = t;
  for (const v of TABS) $('v-' + v).hidden = v !== t;
  document.querySelectorAll('.tabs button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
}
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); });
/* swipe left/right on a page to go to the next/previous tab */
{ let sx = 0, sy = 0, st = 0, ok = false;
  const blocked = el => el.closest('input, textarea, select, [contenteditable], .sheet-wrap, #amenu, .cropbox, #cropBox, canvas, svg.chart, .bchart, [data-noswipe]') ||
    [...(function* () { for (let n = el; n && n !== document.body; n = n.parentElement) yield n; })()].some(n => n.scrollWidth > n.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(n).overflowX));
  document.addEventListener('touchstart', e => { const t = e.touches[0]; ok = e.touches.length === 1 && !blocked(e.target) && !document.body.classList.contains('locked'); sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const i = TABS.indexOf(tab), n = i + (dx < 0 ? 1 : -1);
    if (n < 0 || n >= TABS.length) return;
    swipeDir = dx < 0 ? 'r' : 'l'; showTab(TABS[n]); buzz(6);
  }, { passive: true });
}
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
function floatXP(el, txt) {
  if (!el) return;
  const c = getComputedStyle(el).getPropertyValue('--c').trim() || '#ffb547', n = parseInt(String(txt).replace(/\D/g, ''), 10);
  burst(el, c); const t = el.closest('.tile'); if (t) { t.classList.remove('justdone'); void t.offsetWidth; t.classList.add('justdone'); }
  if (String(txt).startsWith('+') && n && flyXP(el, n)) return;   // the XP flies into your bar
  const r = el.getBoundingClientRect(), f = document.createElement('span'); f.className = 'float'; f.textContent = txt; f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}
/* ---------- game feel: sparkles, XP that flies into your bar, pages gliding in ---------- */
function burst(el, c) {
  if (reduced || !el) return; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i'), a = i / 14 * Math.PI * 2 + Math.random() * .4, d = 60 + Math.random() * 55, k = i % 3;
    s.className = 'spark' + (k === 0 ? ' star' : ''); s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${k === 1 ? '#fff' : k === 2 ? c : '#ffd56b'}`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function flyXP(el, n) {
  const bar = tab === 'today' ? $('xpfill') : tab === 'you' ? $('yxp') : null; if (reduced || !bar || !el.getBoundingClientRect) return false;
  const a = el.getBoundingClientRect(), b = bar.getBoundingClientRect(), wrap = bar.parentElement;
  const sx = a.left + a.width / 2, sy = a.top + a.height / 2, ex = Math.max(30, Math.min(innerWidth - 30, b.right)), ey = Math.max(40, Math.min(innerHeight - 90, b.top + b.height / 2));
  const o = document.createElement('span'); o.className = 'xporb'; o.innerHTML = `<b>+${n}</b><small>XP</small>`; document.body.appendChild(o);
  const an = o.animate([
    { transform: `translate(${sx}px,${sy}px) scale(.5)`, opacity: 0 },
    { transform: `translate(${sx}px,${sy - 44}px) scale(1.15)`, opacity: 1, offset: .22 },
    { transform: `translate(${(sx + ex) / 2}px,${Math.max(70, Math.min(sy, ey) - 70)}px) scale(1)`, opacity: 1, offset: .6 },
    { transform: `translate(${ex}px,${ey}px) scale(.35)`, opacity: .3 }
  ], { duration: 950, easing: 'cubic-bezier(.45,0,.3,1)' });
  an.onfinish = () => {
    o.remove(); [wrap, $('herocard')].forEach(x => { if (!x) return; x.classList.remove('gain'); void x.offsetWidth; x.classList.add('gain'); setTimeout(() => x.classList.remove('gain'), 800); });
  };
  return true;
}
function enterView(t) {
  if (reduced) return; const v = $('v-' + t); if (!v) return;
  v.classList.remove('enter', 'from-r', 'from-l'); void v.offsetWidth; v.classList.add('enter'); if (swipeDir) v.classList.add('from-' + swipeDir); swipeDir = '';
  clearTimeout(v._et); v._et = setTimeout(() => v.classList.remove('enter', 'from-r', 'from-l'), 600);
}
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
  showing = true; $('modal').querySelector('.modal').className = 'modal ' + (m.kind || ''); $('mArt').innerHTML = m.art; $('mKick').textContent = m.kick; $('mTitle').textContent = m.title; $('mTxt').textContent = m.txt;
  $('modal').hidden = false; m.sfx && m.sfx(); if (m.confetti !== false) confetti(); buzz([30, 40, 30]); setTimeout(() => $('mOk').focus(), 50);
}
$('mOk').onclick = () => { $('modal').hidden = true; nextModal(); };
let tT = null;
function toast(msg, opts = {}) { $('tmsg').textContent = msg; $('tic').innerHTML = opts.icon || ''; $('tbtn').hidden = !opts.undo; $('toast').className = 'toast on'; clearTimeout(tT); tT = setTimeout(() => $('toast').className = 'toast', opts.undo ? 5000 : 3200); }

/* =====================================================
   SAVING (Claude account inside Claude, browser storage elsewhere)
   ===================================================== */
function status(s) { $('status').textContent = s; }
function stateNow() { return { habits, goals: goalsList, events, rems, todos, days: demo ? {} : days, hero }; }
/* what to notify about in the next 7 days, worked out here so the server only has to send it.
   Each item: at (ms, your local time), k (unique key), title, body. */
function pushQueue() {
  const out = [], now = Date.now(), t = today();
  const add = (d, time, k, title, body) => { const at = new Date(`${d}T${time}:00`).getTime(); if (at > now - 15 * 60e3) out.push({ at, k: k + d, title, body }); };
  for (let i = 0; i < 7; i++) {
    const d = addDays(t, i), day = getDay(d);
    for (const e of remsOn(d)) if (e.remind !== false && e.time && !(day.ev || {})[e.id]) add(d, e.time, 'r' + e.id, e.name, e.note || `It’s ${e.time}`);
    for (const e of specialsOn(d)) if (e.remind !== false && e.time && !spDone(e, day)) add(d, e.time, 'e' + e.id, e.name, e.note || `It’s ${e.time}`);
    if (hero.qrem) for (const h of hab()) if (h.time && prog(h, day) < 1) add(d, h.time, 'q' + h.id, `Quest: ${h.name}`, `+${h.xp} XP waiting`);
    for (const e of evs()) {
      if (!(e.dl || e.imp) || spDone(e, days[e.date])) continue; const n = daysBetween(d, e.date);
      if (n >= 1 && n <= 7) add(d, '09:00', 'p' + e.id, `${e.imp ? '★ ' : ''}${e.name} ${n === 1 ? 'is tomorrow' : `in ${n} days`}`, `${e.dl ? 'Deadline' : 'Coming up'} on ${fmtDay(e.date, { weekday: 'long', day: 'numeric', month: 'short' })}${e.time ? ' at ' + e.time : ''}`);
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(0, 300);
}
function saveLocal(upload = true) {
  try { localStorage.setItem('levelup-life', JSON.stringify(stateNow())); if (!user) status('Saved in this browser.'); } catch (e) { status('Could not save in this browser.'); }
  if (user && upload) { clearTimeout(upT); upT = setTimeout(upload_, 700); }
}
function save(k, v) { pend[k] = v; if (store === 'local') { delete pend[k]; saveLocal(); } else if (store === 'db') { clearTimeout(flushT); flushT = setTimeout(flush, 300); } }
function flush() { for (const k of Object.keys(pend)) { const v = JSON.parse(JSON.stringify({ ...pend[k], key: k })); delete pend[k]; chain = chain.then(() => col.doc(k).set(v)).then(() => status('Saved to your Claude account.'), () => status('Could not save. Check your connection.')); } }
function migrate() {
  if (!hero.musclePct) {   // muscle used to be kg: turn it into % of the closest weigh-in
    const mu = (hero.body || {}).muscle, ws = ((hero.body || {}).weight || {}).entries || [];
    if (mu && mu.entries.length) {
      const near = d => ws.reduce((b, w) => !b || Math.abs(parse(w.d) - parse(d)) < Math.abs(parse(b.d) - parse(d)) ? w : b, null);
      const entries = mu.entries.map(p => { const w = near(p.d); return p.v > 100 || !w ? null : { d: p.d, v: Math.round(p.v / w.v * 1000) / 10 }; }).filter(Boolean);
      hero = { ...hero, body: { ...hero.body, muscle: { goal: null, entries } } };
    }
    hero = { ...hero, musclePct: true };
  }
  if (!hero.socV1) {   // the Social category arrived later: give existing players its two starter quests once
    if (habits && !habits.some(h => h.stat === 'soc')) { const i = habits.findIndex(h => h.stat === 'spi'); const add = DEF.filter(h => h.stat === 'soc').map(h => ({ ...h })); habits = i < 0 ? [...habits, ...add] : [...habits.slice(0, i), ...add, ...habits.slice(i)]; }
    hero = { ...hero, socV1: true };
  }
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
function readState(s) {   // put a saved state (from this browser or your account) into the app
  habits = s.habits || null; goalsList = s.goals || null; events = s.events || null; rems = s.rems || null; todos = s.todos || null; days = s.days || {}; hero = { ...HERO0, ...(s.hero || {}) };
  migrate(); for (const d in days) days[d] = finalize({ ...days[d], date: days[d].date || d });   // recount XP with the latest rules
  demo = !Object.keys(days).length && !hero.demoOff; if (demo) days = demoDays();
  try { catSnap = catLevels(); } catch (e) {}
}
function useLocal() {
  if (store) return; store = 'local';
  try { const s = JSON.parse(localStorage.getItem('levelup-life') || localStorage.getItem('habit-quest') || 'null'); if (s) readState(s); else readState({}); } catch (e) { readState({}); }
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
/* =====================================================
   ACCOUNT: Google sign-in (cloud.js), your progress follows you to every device
   ===================================================== */
let user = null, upT = null;
const ACCOUNTS_ON = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey) && !(window.claude && window.claude.use);
const locked = () => document.body.classList.contains('locked');
if (ACCOUNTS_ON) {   // you need to sign in first; a small spinner shows while we check
  document.body.classList.add('locked', 'authwait');
  setTimeout(() => { if (document.body.classList.contains('authwait')) { document.body.classList.remove('locked', 'authwait'); status('Offline: saving on this device for now.'); } }, 9000);   // can't reach the sign-in service (offline): let you in on this device
}
function lockApp(on) {
  document.body.classList.remove('authwait'); document.body.classList.toggle('locked', on);
  if (on) { closeAllSheets(); closeMenu(); openAuth('in'); }
}
function upload_() { upT = null; if (!user) return; let q = []; try { q = pushQueue(); } catch (e) {} window.LUCloud.save(user.uid, stateNow(), q).then(() => status('Saved to your account (' + user.email + ').'), () => status('Could not save online. Check your connection.')); }
function renderAcct() {
  try { renderPushRow(); } catch (e) {}
  $('acctOut').hidden = !!user; $('acctIn').hidden = !user;
  if (!user) return;
  $('acctName').textContent = user.name || 'Signed in'; $('acctMail').textContent = user.email;
  $('acctPic').innerHTML = user.photo ? `<img src="${esc(user.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="aic">${esc((user.name || user.email || '?')[0].toUpperCase())}</span>`;
}
async function signIn() {   // Google
  try { await window.LUCloud.signIn(); } catch (e) { authErr('Google sign-in didn’t work here. Try your email instead.'); console.warn(e); }
}
/* sign-in pop-up: email + password, or Google */
const AUTH_ERR = {
  'auth/invalid-email': 'That email doesn’t look right.',
  'auth/missing-password': 'Type your password.',
  'auth/weak-password': 'Pick a password with at least 6 characters.',
  'auth/email-already-in-use': 'There’s already an account with that email. Try logging in.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'No account with that email yet. Create one?',
  'auth/too-many-requests': 'Too many tries. Wait a moment and try again.',
  'auth/network-request-failed': 'No connection. Check your internet.',
  'auth/operation-not-allowed': 'Email sign-in isn’t switched on in Firebase yet.'
};
const authMode = () => radio('authMode');
function authErr(t, ok) { const p = $('authErr'); p.textContent = t || ''; p.hidden = !t; p.classList.toggle('ok', !!ok); }
function syncAuth() {
  const nw = authMode() === 'new';
  $('authTitle').textContent = nw ? 'Create your account' : 'Welcome back';
  $('authGo').textContent = nw ? 'Create account' : 'Log in';
  $('authNameRow').hidden = !nw; $('authForgot').hidden = nw;
  $('authPw').autocomplete = nw ? 'new-password' : 'current-password';
  authErr('');
}
function openAuth(mode = 'in') {
  if (!window.LUCloud) { toast('Accounts aren’t switched on yet. Add your Firebase settings first.'); return; }
  setRadio('authMode', mode); syncAuth(); $('authName').value = hero.name && hero.name !== 'Hero' ? hero.name : '';
  $('authPw').value = ''; $('authPw').type = 'password'; $('authPwShow').textContent = 'Show';
  $('wsheet').hidden = true; $('authsheet').hidden = false; setTimeout(() => (mode === 'new' && !$('authName').value ? $('authName') : $('authEmail')).focus(), 60);
}
function closeAuth() { if (locked()) return; $('authsheet').hidden = true; }
document.querySelectorAll('input[name=authMode]').forEach(r => r.addEventListener('change', syncAuth));
$('authX').onclick = closeAuth;
$('authsheet').addEventListener('click', e => { if (e.target === $('authsheet')) closeAuth(); });
$('authPwShow').onclick = () => { const s = $('authPw').type === 'password'; $('authPw').type = s ? 'text' : 'password'; $('authPwShow').textContent = s ? 'Hide' : 'Show'; };
$('authGoogle').onclick = signIn;
$('authform').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('authEmail').value.trim(), pw = $('authPw').value, nw = authMode() === 'new', name = $('authName').value.trim().slice(0, 18);
  if (!email) { authErr('Type your email.'); return; }
  if (!pw) { authErr('Type your password.'); return; }
  if (nw && pw.length < 6) { authErr('Pick a password with at least 6 characters.'); return; }
  const b = $('authGo'), txt = b.textContent; b.disabled = true; b.textContent = nw ? 'Creating…' : 'Logging in…'; authErr('');
  try {
    if (nw) { if (name) { hero = { ...hero, name }; save('hero', hero); } await window.LUCloud.createEmail(email, pw, name); }
    else await window.LUCloud.signInEmail(email, pw);
  } catch (err) { authErr(AUTH_ERR[err.code] || 'Something went wrong. Try again.'); console.warn(err); }
  b.disabled = false; b.textContent = txt;
});
$('authForgot').onclick = async () => {
  const email = $('authEmail').value.trim();
  if (!email) { authErr('Type your email above first, then tap “Forgot your password?” again.'); $('authEmail').focus(); return; }
  try { await window.LUCloud.resetPw(email); authErr(`We sent a link to ${email} to make a new password. Check your inbox (and spam).`, true); }
  catch (err) { authErr(AUTH_ERR[err.code] || 'Could not send the email. Try again.'); }
};
window.addEventListener('lu-cloud-ready', () => { if (window.LUCloud && store !== 'db') $('acctBox').hidden = false; });
let firstAuth = true;
window.addEventListener('lu-user', e => {
  const was = user; user = e.detail; renderAcct();
  if (ACCOUNTS_ON) lockApp(!user);
  if (user) { document.body.classList.remove('locked'); $('authsheet').hidden = true; }
  if (user) {
    localStorage.setItem('lu-welcomed', '1'); $('wsheet').hidden = true; status('Connecting to your account…');
    let greet1 = !was && !firstAuth; const nm = user.name || (user.email || '').split('@')[0];   // say hello once, only right after pressing sign in
    window.LUCloud.watch(user.uid, data => {
      if (upT) return;   // you have changes that are not uploaded yet: they win
      if (!data) {       // brand new account: a clean slate (no demo, nothing from this device), only your name and look carry over
        const name = (hero.name && hero.name !== 'Hero' ? hero.name : (nm || 'Hero').split(' ')[0]).slice(0, 18);
        readState({ hero: { name, theme: hero.theme, skin: hero.skin, sound: hero.sound, demoOff: true } });
        saveLocal(false); upload_(); render();
        if (greet1) toast(`Welcome, ${hero.name}! Your account is ready.`); greet1 = false;
        return;
      }
      readState(data); saveLocal(false); render(); status('Saved to your account (' + user.email + ').');
      if (greet1) toast(`Signed in as ${user.email}.`); greet1 = false;
    }, () => status('Could not reach your account. Saving in this browser for now.'));
  } else {
    window.LUCloud.stop();
    if (was) {           // logged out: clear this device so the next person starts fresh
      clearTimeout(upT); upT = null; localStorage.removeItem('levelup-life'); readState({}); render();
      status('Saved in this browser.'); toast('Logged out.');
    } else if (!ACCOUNTS_ON && firstAuth && !localStorage.getItem('lu-welcomed') && store !== 'db') $('wsheet').hidden = false;
  }
  firstAuth = false;
});
/* account menu: tap your picture in the corner */
const MIC = { user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>', home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>', out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>' };
function closeMenu() { $('amenu').hidden = true; }
function openMenu(btn) {
  const m = $('amenu'), on = tab === 'today' ? '' : `<button role="menuitem" data-go="today">${MIC.home}Today</button>`;
  m.innerHTML = user
    ? `<div class="amhead">${user.photo ? `<img src="${esc(user.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="aic">${esc((user.name || user.email || '?')[0].toUpperCase())}</span>`}<div><b>${esc(hero.name || user.name)}</b><small>${esc(user.email)}</small></div></div>
       <button role="menuitem" data-m="profile">${MIC.user}Edit profile</button>${on}<hr><button role="menuitem" class="amout" data-m="out">${MIC.out}Log out</button>`
    : `<div class="amhead"><span class="aic">?</span><div><b>Not signed in</b><small>Your progress is only saved on this device.</small></div></div>
       <button role="menuitem" class="ampri" data-m="in">Log in</button><button role="menuitem" class="amsec" data-m="new">Create account</button><hr>
       <button role="menuitem" data-m="profile">${MIC.user}Edit profile</button>${on}`;
  const r = btn.getBoundingClientRect();
  m.style.top = r.bottom + 8 + 'px'; m.style.right = Math.max(8, innerWidth - r.right) + 'px'; m.hidden = false;
  m.querySelector('button').focus();
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-acct]');
  if (a) { if ($('amenu').hidden) openMenu(a); else closeMenu(); return; }
  if (!$('amenu').hidden && !e.target.closest('#amenu')) { closeMenu(); return; }
  const it = e.target.closest('#amenu button'); if (!it) return;
  closeMenu();
  if (it.dataset.m === 'profile') openProfile();
  else if (it.dataset.m === 'in' || it.dataset.m === 'new') openAuth(it.dataset.m);
  else if (it.dataset.m === 'out') $('gSignOut').onclick();
}, true);
window.addEventListener('scroll', closeMenu, { passive: true });
$('gSignIn').onclick = () => openAuth('in'); $('wSignIn').onclick = () => openAuth('new');
$('wLater').onclick = () => { localStorage.setItem('lu-welcomed', '1'); $('wsheet').hidden = true; };
$('wsheet').addEventListener('click', e => { if (e.target === $('wsheet')) $('wLater').onclick(); });
$('gSignOut').onclick = async () => {
  if (upT) { clearTimeout(upT); upT = null; try { await window.LUCloud.save(user.uid, stateNow()); } catch (e) {} }   // send the last changes first
  window.LUCloud.signOut(); $('psheet').hidden = true;
};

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
let catSnap = null;   // the category levels we last celebrated
const catLevels = () => { const st = totals().st; return Object.fromEntries(CATS.map(k => [k, catLv(st[k] || 0)])); };
function afterGain(before, d, won = []) {
  const after = { L: level(totals().t).L, perfect: isPerfect(getDay(d)), badges: unlocked(summary()) };
  // a category levelled up (Training Lv 3 → 4 …)
  const cl = catLevels(); if (!catSnap) catSnap = cl;
  CATS.forEach(k => { if (cl[k] > catSnap[k]) { const S = STATS[k]; celebrate({ kind: 'lvl cat', art: medal({ c: S.c, ic: S.ic }), kick: `${S.n} level up!`, title: `${S.n} Lv ${cl[k]}`, txt: catLine(k, cl[k]), sfx: SFX.level, confetti: true }); } });
  catSnap = cl;
  if (after.perfect && !before.perfect) celebrate({ art: chestArt(), kick: 'Daily chest opened', title: 'Perfect day!', txt: `Every quest done. +${PERFECT_BONUS} bonus XP.`, sfx: SFX.chest });
  won.forEach(g => celebrate(goalWin(g)));
  if (after.L > before.L) celebrate({ kind: 'lvl', art: avatarArt(after.L), kick: 'Level up!', title: `Level ${after.L}`, txt: `You’re now a ${title(after.L)}.${TIERS.some(x => x[0] === after.L) ? ` Your frame upgraded to ${tierOf(after.L)[1]}!` : ''}`, sfx: SFX.level });
  const fresh = BADGES.filter(b => after.badges.has(b.id) && !before.badges.has(b.id)).map(b => () => { toast(`Badge unlocked: ${b.n}`, { icon: medal(b) }); SFX.tick(); });
  if (showing) later.push(...fresh); else fresh.forEach((f, i) => setTimeout(f, i * 3300));
}
const catLine = (k, L) => ({ str: 'Your body thanks you. Keep moving!', vit: 'Fuelling yourself well. Nice!', int: 'Brain getting stronger every day.', art: 'Your creative side is growing.', soc: 'Your social skills are levelling up.', spi: 'Taking care of yourself pays off.' }[k] || 'Keep going!') + ` ${(L - 1) * 60} XP in total.`;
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
const DIST_RX = /cardio|run|jog|walk|hike|cycl|bike|swim|row/i;
const hasDist = (h, kind) => DIST_RX.test(h.name) || (!!kind && DIST_RX.test(kind));   // cardio, or a workout logged as a run/walk/ride
function openLog(id) {
  const h = hab().find(x => x.id === id); if (!h) return; logId = id;
  const cur = (getDay(viewDate).done || {})[id] || 0; logVal = cur || h.target;
  const kinds = h.kinds || []; logKind = (getDay(viewDate).kind || {})[id] || kinds[0] || '';
  $('lKindRow').hidden = !kinds.length;
  $('lKinds').innerHTML = kinds.map(k => `<button type="button" data-kind="${esc(k)}">${esc(k)}</button>`).join('');
  $('lTitle').textContent = h.name; $('lSub').textContent = `${h.target} min = +${h.xp} XP. Do more, earn more (up to 3×).`;
  const pre = [...new Set([15, 30, 45, 60, 90, h.target])].sort((a, b) => a - b);
  $('lPresets').innerHTML = pre.map(m => `<button type="button" data-min="${m}">${m} min</button>`).join('');
  const dv = (getDay(viewDate).dist || {})[id]; $('lDistRow').hidden = !hasDist(h, logKind); $('lDist').value = dv || '';
  $('lDel').hidden = !cur; syncLog(); $('lsheet').hidden = false;
}
function syncLog() {
  const h = hab().find(x => x.id === logId); if (!h) return;
  $('lVal').textContent = logVal; $('lXp').textContent = `+${Math.round(h.xp * Math.min(logVal / h.target, 3))} XP`;
  document.querySelectorAll('#lPresets button').forEach(b => b.classList.toggle('on', +b.dataset.min === logVal));
  document.querySelectorAll('#lKinds button').forEach(b => b.classList.toggle('on', b.dataset.kind === logKind));
  $('lTitle').textContent = h.name + (logKind ? ' · ' + logKind : '');
  $('lDistRow').hidden = !hasDist(h, logKind);
}
$('lKinds').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b) { logKind = b.dataset.kind; syncLog(); } });
$('lPresets').addEventListener('click', e => { const b = e.target.closest('[data-min]'); if (b) { logVal = +b.dataset.min; syncLog(); } });
$('lMinus').onclick = () => { logVal = Math.max(5, logVal - 5); syncLog(); };
$('lPlus').onclick = () => { logVal = Math.min(600, logVal + 5); syncLog(); };
const stepDist = d => { const v = Math.max(0, Math.round(((parseFloat($('lDist').value) || 0) + d) * 10) / 10); $('lDist').value = v || ''; };
$('lDMinus').onclick = () => stepDist(-0.5); $('lDPlus').onclick = () => stepDist(0.5);
const closeLog = () => { $('lsheet').hidden = true; };
$('lCancel').onclick = closeLog;
$('lsheet').addEventListener('click', e => { if (e.target === $('lsheet')) closeLog(); });
$('lform').addEventListener('submit', e => {
  e.preventDefault(); closeLog(); const v = logVal, k = logKind, km = Math.round((parseFloat($('lDist').value) || 0) * 10) / 10;
  if (!$('lDistRow').hidden) { const day = copyDay(viewDate), dist = { ...(day.dist || {}) }; if (km > 0) dist[logId] = km; else delete dist[logId]; days[viewDate] = { ...day, dist }; save('day-' + viewDate, days[viewDate]); }
  setVal(logId, () => v, viewDate, k);
});
$('lDel').onclick = () => { closeLog(); const day = copyDay(viewDate); if (day.dist) { const dist = { ...day.dist }; delete dist[logId]; days[viewDate] = { ...day, dist }; } setVal(logId, () => 0, viewDate, ''); };

/* ---------- calendar ticks on Today ---------- */
$('sched').addEventListener('click', e => {
  const b = e.target.closest('[data-evt]'); if (!b) return;
  startReal(); const t = today(), day = copyDay(t), id = b.dataset.evt;
  const before = { L: level(totals().t).L, perfect: isPerfect(getDay(t)), badges: unlocked(summary()), xp: dayTotal(days[t]) };
  day.ev[id] = !day.ev[id]; if (!day.ev[id]) delete day.ev[id];
  days[t] = finalize(day); save('day-' + t, days[t]); render();
  const el = document.querySelector(`#sched [data-evt="${CSS.escape(id)}"]`);
  if (day.ev[id]) { if (el) floatXP(el, `+${PLAN_XP} XP`); SFX.soft(); buzz(10); afterGain(before, t, []); } else SFX.undo();
});

/* ---------- calendar quests: tap to complete ---------- */
function spClick(e) {
  const b = e.target.closest('[data-sp]'); if (!b) return;
  startReal(); const d = viewDate, id = b.dataset.sp, ev = evs().find(x => x.id === id); if (!ev) return;
  if (ev.win && spDone(ev, getDay(d))) { setEvents(evs().filter(x => x.id !== id).map(x => ({ ...x }))); SFX.undo(); return; }   // untick a fast log = back to its chip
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
function moodFx(box, m) {   // the face you picked gives a small pop
  const b = box.querySelector(`[data-mood="${m}"]`); if (!b || reduced) return;
  b.classList.remove('moodpop'); void b.offsetWidth; b.classList.add('moodpop'); setTimeout(() => b.classList.remove('moodpop'), 400);
}
$('jMood').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (!b) return; const m = +b.dataset.mood, on = getDay(today()).mood !== m; saveEntry(today(), { mood: on ? m : 0 }); SFX.soft(); buzz(10); if (on) moodFx($('jMood'), m); });
let jNoteT = null;   // the note saves by itself while you type
const saveJNote = () => { clearTimeout(jNoteT); jNoteT = null; const v = $('jNote').value.trim(); if (v === (getDay(today()).note || '')) return; saveEntry(today(), { note: v }); $('jwSaved').textContent = '✓ Saved'; };
$('jNote').addEventListener('input', () => { $('jwSaved').textContent = ''; clearTimeout(jNoteT); jNoteT = setTimeout(saveJNote, 900); });
$('jNote').addEventListener('blur', saveJNote);
let jDay = null, jMoodSel = 0;
function openEntry(d) {
  jDay = d; const x = getDay(d); jMoodSel = x.mood || 0;
  $('jsTitle').textContent = d === today() ? 'Today' : fmtDay(d);
  $('jsMood').innerHTML = moodBtns(jMoodSel); $('jsNote').value = x.note || '';
  $('jsheet').hidden = false; setTimeout(() => $('jsNote').focus(), 50);
}
$('jsMood').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (!b) return; const m = +b.dataset.mood; jMoodSel = jMoodSel === m ? 0 : m; $('jsMood').innerHTML = moodBtns(jMoodSel); if (jMoodSel) moodFx($('jsMood'), m); });
document.addEventListener('click', e => { const b = e.target.closest('[data-jd]'); if (b) openEntry(b.dataset.jd); });
$('jsCancel').onclick = () => { $('jsheet').hidden = true; };
$('jsheet').addEventListener('click', e => { if (e.target === $('jsheet')) $('jsheet').hidden = true; });
$('jform').addEventListener('submit', e => { e.preventDefault(); $('jsheet').hidden = true; saveEntry(jDay, { mood: jMoodSel, note: $('jsNote').value.trim() }); SFX.soft(); toast('Entry saved.'); });
$('jsDel').onclick = () => { $('jsheet').hidden = true; saveEntry(jDay, { mood: 0, note: '' }); toast('Entry cleared.'); };

$('moodPick').addEventListener('click', e => {
  const b = e.target.closest('[data-mood]'); if (!b) return;
  startReal(); const t = today(), day = copyDay(t), m = +b.dataset.mood, before = unlocked(summary());
  day.mood = day.mood === m ? 0 : m; days[t] = finalize(day); save('day-' + t, days[t]); render(); SFX.soft(); if (day.mood) moodFx($('moodPick'), m);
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
  $('dsEvents').innerHTML = list.length ? `<span class="lbl">Events</span>` + list.map(e => `<button class="evcard" data-eedit="${esc(e.id)}"><span class="et">${e.time ? esc(e.time) : 'All day'}</span><div><div class="en">${e.imp ? '<span class="dltag imp">Important</span> ' : ''}${e.dl ? '<span class="dltag">Deadline</span> ' : ''}${esc(e.name)}</div>${e.note ? `<div class="ex">${esc(e.note)}</div>` : ''}</div><span class="chev">›</span></button>`).join('') : `<p class="muted">Nothing planned${d < t ? '' : ' yet'}.</p>`;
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
  $('eRem').checked = ev.remind !== false; $('eNote').value = ev.note || ''; setRadio('eKind', ev.imp ? 'imp' : ev.dl ? 'dl' : ''); 
  $('eDel').hidden = !id; $('esheet').hidden = false; setTimeout(() => $('eName').focus(), 50);
}
const closeEvent = () => { $('esheet').hidden = true; };

$('eCancel').onclick = closeEvent;
$('esheet').addEventListener('click', e => { if (e.target === $('esheet')) closeEvent(); });
function setEvents(list) { events = list; save('events', { list }); for (const d in days) days[d] = finalize({ ...days[d] }); render(); }
$('eform').addEventListener('submit', e => {
  e.preventDefault();
  const q = { name: $('eName').value.trim() || 'Calendar quest', date: $('eDate').value || today(), time: $('eTime').value, cat: radio('eCat'), xp: +radio('eXp'), remind: $('eRem').checked, note: $('eNote').value.trim(), dl: radio('eKind') === 'dl', imp: radio('eKind') === 'imp' };
  const list = evs().map(x => ({ ...x }));
  if (eId) { const i = list.findIndex(x => x.id === eId); list[i] = { ...list[i], ...q }; } else list.push({ id: 'e' + Date.now().toString(36), ...q });
  calSel = q.date; calMonth = q.date.slice(0, 7); setEvents(list); closeEvent(); SFX.tick(); openDay(q.date);
  if ((q.remind && q.time) || q.dl || q.imp) askNotify();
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
document.addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; setRadio('calView', b.dataset.plan); showTab('cal', true, true); renderCal(); });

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
let fired; try { fired = new Set(JSON.parse(localStorage.getItem('lul-fired') || '[]').filter(k => k.endsWith(today()))); } catch (e) { fired = new Set(); }   // remembered across app opens, so a ping never repeats the same day
function checkReminders() {
  const t = today(), now = nowHM(), day = getDay(t);
  const due = [];
  for (const e of remsOn(t)) if (e.remind !== false && e.time && e.time <= now && !(day.ev || {})[e.id]) due.push({ k: 'r' + e.id + t, time: e.time, title: e.name, body: e.note || `It’s ${e.time}` });
  for (const e of specialsOn(t)) if (e.remind !== false && e.time && e.time <= now && !spDone(e, day)) due.push({ k: 'e' + e.id + t, time: e.time, title: e.name, body: e.note || `It’s ${e.time}` });
  if (hero.qrem) for (const h of hab()) if (h.time && h.time <= now && prog(h, day) < 1) due.push({ k: 'q' + h.id + t, time: h.time, title: `Quest: ${h.name}`, body: `+${h.xp} XP waiting` });
  for (const e of evs()) {   // "coming up" pings each morning in the days before an event
    if (!(e.dl || e.imp) || spDone(e, days[e.date])) continue; const n = daysBetween(t, e.date);
    if (n >= 1 && n <= 7 && now >= '09:00') due.push({ k: 'p' + e.id + t, time: now, title: `${e.imp ? '★ ' : ''}${e.name} ${n === 1 ? 'is tomorrow' : `in ${n} days`}`, body: `${e.dl ? 'Deadline' : 'Coming up'} on ${fmtDay(e.date, { weekday: 'long', day: 'numeric', month: 'short' })}${e.time ? ' at ' + e.time : ''}` });
  }
  for (const d of due) {
    if (fired.has(d.k)) continue; fired.add(d.k);
    const [hh, mm] = now.split(':').map(Number), mins = hh * 60 + mm;
    const [eh, em] = (d.time || '00:00').split(':').map(Number);
    if (mins - (eh * 60 + em) > 15) continue;          // only ping if we're within 15 min of the time
    ping(d.title, d.body); SFX.ding(); buzz([80, 60, 80]); toast(`Reminder: ${d.title}`);
  }
  try { localStorage.setItem('lul-fired', JSON.stringify([...fired].filter(k => k.endsWith(t)))); } catch (e) {}
  if (tab === 'today') renderSched();
}

/* =====================================================
   YOU PAGE: settings + quest pop-up
   ===================================================== */
function setHabits(list) { habits = list; save('habits', { list }); render(); }
function openProfile() {
  $('hname').value = hero.name || 'Hero';
  const t = tierOf(level(totals().t).L); $('cropBox').style.setProperty('--tier', t[2]);
  if (hero.photoSrc) startCrop(hero.photoSrc, hero.photoCrop || {});
  else if (hero.photo) startCrop(hero.photo);
  else { crop = null; $('cropImg').hidden = true; $('cropEmpty').hidden = false; $('cropZoom').disabled = true; }
  $('psheet').hidden = false;
}
$('yav').onclick = openProfile;
$('editProfile').onclick = openProfile;
$('cropZoom').addEventListener('input', e => { if (!crop) return; const c0 = CROP / 2, ox = (c0 - crop.x) / crop.sc, oy = (c0 - crop.y) / crop.sc; crop.zoom = +e.target.value; const sc = CROP / Math.min(crop.img.naturalWidth, crop.img.naturalHeight) * crop.zoom; crop.x = c0 - ox * sc; crop.y = c0 - oy * sc; fitCrop(); });
{ let drag = null;   // drag the photo around inside the circle
  $('cropBox').addEventListener('pointerdown', e => { if (!crop) { $('photoIn').click(); return; } drag = { px: e.clientX, py: e.clientY, x: crop.x, y: crop.y }; $('cropBox').setPointerCapture(e.pointerId); });
  $('cropBox').addEventListener('pointermove', e => { if (!drag) return; crop.x = drag.x + e.clientX - drag.px; crop.y = drag.y + e.clientY - drag.py; fitCrop(); });
  $('cropBox').addEventListener('pointerup', () => { drag = null; }); $('cropBox').addEventListener('pointercancel', () => { drag = null; }); }
$('saveProfile').onclick = () => {
  hero = { ...hero, name: $('hname').value.trim() || 'Hero' };
  if (crop) hero = { ...hero, photo: cropResult(), photoSrc: crop.src, photoCrop: { zoom: crop.zoom, x: crop.x, y: crop.y } };
  save('hero', hero); render(); $('psheet').hidden = true; toast('Profile saved.'); SFX.soft();
};
$('psheet').addEventListener('click', e => { if (e.target === $('psheet')) $('psheet').hidden = true; });
$('herocard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTab('you'); } });

$('photoBtn').onclick = () => $('photoIn').click();
$('photoIn').addEventListener('change', e => { loadPhoto(e.target.files[0]); e.target.value = ''; });
$('photoDel').onclick = () => { crop = null; $('cropImg').hidden = true; $('cropEmpty').hidden = false; $('cropZoom').disabled = true; hero = { ...hero, photo: '', photoSrc: '', photoCrop: null }; save('hero', hero); render(); };

const flipTheme = () => {
  const want = effectiveMode() === 'dark' ? 'light' : 'dark', t = hero.theme || 'time';
  if (t === 'time') {   // override until the next automatic switch, then the clock takes over again
    const until = nextSwitch(), auto = isDayHour() ? 'light' : 'dark';
    hero = { ...hero, themeOverride: want === auto ? null : { mode: want, until } };
    toast(want === auto ? 'Back to following the clock.' : `${want === 'dark' ? 'Night' : 'Day'} mode until ${hhmm(until)}.`);
  } else hero = { ...hero, theme: want };
  save('hero', hero); applyTheme(); setRadio('theme', hero.theme); SFX.soft();
};
document.querySelectorAll('.themebtn').forEach(b => b.onclick = flipTheme);
document.querySelectorAll('input[name=theme]').forEach(r => r.addEventListener('change', () => { hero = { ...hero, theme: r.value, themeOverride: null }; save('hero', hero); applyTheme(); }));
/* phone notifications (sent by the server even when the app is closed) */
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function renderPushRow() {
  const sw = $('pushOn'), help = $('pushHelp'); if (!sw) return;
  const on = !!hero.pushOn && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  sw.checked = on;
  help.textContent = !window.FIREBASE_VAPID ? 'Not set up yet' : !user ? 'Log in first' : isIOS && !standalone ? 'Open the app from your Home Screen first' : on ? 'On for this device' : 'Reminders even when the app is closed';
}
$('pushOn').addEventListener('change', async e => {
  const want = e.target.checked;
  if (want) {
    if (!window.FIREBASE_VAPID || !window.LUCloud || !user) { e.target.checked = false; toast(!user ? 'Log in first.' : 'Phone notifications aren’t set up yet.'); return; }
    if (isIOS && !standalone) { e.target.checked = false; toast('On iPhone: add the app to your Home Screen, open it from there, then turn this on.'); return; }
    try { await window.LUCloud.enablePush(user.uid, window.FIREBASE_VAPID); hero = { ...hero, pushOn: true }; save('hero', hero); upload_(); toast('Notifications are on for this device.'); }
    catch (err) { e.target.checked = false; console.warn(err); toast(err && err.message === 'denied' ? 'Notifications are blocked. Allow them in your phone’s Settings → Notifications.' : 'Couldn’t turn on notifications here.'); }
  } else { try { await window.LUCloud.disablePush(user && user.uid); } catch (err) {} hero = { ...hero, pushOn: false }; save('hero', hero); toast('Notifications off for this device.'); }
  renderPushRow();
});
document.querySelectorAll('input[name=skin]').forEach(r => r.addEventListener('change', () => { hero = { ...hero, skin: r.value }; save('hero', hero); applyTheme(); }));
setInterval(() => { applyTheme(); renderClock(); }, 30000);   // clock ticks, and the theme flips at 07:00 and 20:00
renderClock();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
$('sound').addEventListener('change', e => { hero = { ...hero, sound: e.target.checked }; save('hero', hero); if (e.target.checked) SFX.tick(); });
$('qrem').addEventListener('change', e => { hero = { ...hero, qrem: e.target.checked }; save('hero', hero); });
$('fresh').onclick = () => {   // clean slate: level 1, no logs, default quests; keeps your name, photo and look
  if (!confirm('Start over from level 1?\n\nThis erases all your XP, logs, moods, notes, goals and plans' + (user ? ' on every device where you are logged in' : '') + '. It can’t be undone.')) return;
  readState({ hero: { name: hero.name, photo: hero.photo, theme: hero.theme, skin: hero.skin, sound: hero.sound, demoOff: true } });
  saveLocal(false); if (user) upload_(); $('psheet').hidden = true; render(); showTab('today'); toast('Fresh start! Level 1, here you come.');
};
const restoreDefaults = () => { if (!confirm('Restore the default daily quests? Your own daily tasks will be replaced.')) return; lastDel = null; setHabits(DEF.map(h => ({ ...h }))); toast('Default quests restored.'); };
$('reset').onclick = restoreDefaults; $('reset2').onclick = restoreDefaults;

$('fStat').innerHTML = CATS.map(k => `<label style="--c:${STATS[k].c}"><input type="radio" name="fStat" value="${k}"><span><i style="background:${STATS[k].c}"></i>${STATS[k].n}</span></label>`).join('');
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
let sheetFromToday = false, editLog = null;
function openLogEdit(id) {   // edit or delete a one-off log straight from its tile on Today
  const e = evs().find(x => x.id === id); if (!e) return;
  openSheet(-1, true, 'once', e.cat); editLog = id;
  $('sheetTitle').textContent = 'Edit log'; $('fName').value = e.name; $('fTime').value = e.time || '';
  logMin = e.mins || e.xp || 30; syncXpPrev(); $('fDoneRow').hidden = true; $('fDel').hidden = false; renderPresets(); syncFDist(); $('fDist').value = e.km || '';
}
document.addEventListener('click', ev => { const b = ev.target.closest('[data-logedit]'); if (b) { ev.stopPropagation(); openLogEdit(b.dataset.logedit); } });

/* quick logs: one tap for small everyday things, +5 XP */
const QUICK_XP = 5;
const PRESETS = {   // only small everyday things that you just tick off (+5 XP each)
  str: [],
  vit: ['Drank enough water', 'Took vitamins', 'Ate fruit or veggies'],
  int: ['Emails & admin', 'Tidied my desk'],
  art: [],
  soc: ['Called a friend', 'Texted someone back'],
  spi: ['Brushed teeth (morning)', 'Brushed teeth (night)', 'Skin care', 'Shower', 'Bath']
};
const myQuick = cat => ((hero.quick || {})[cat] || []);
function renderPresets() {
  $('fPresets').hidden = true; return;   // fast log lives on Today now
  $('fPresets').hidden = !once; if (!once) return;
  const done = new Set(logsOn(viewDate).filter(e => e.cat === cat).map(e => e.name.toLowerCase()));
  const chip = (n, mine) => done.has(n.toLowerCase()) ? '' : `<button type="button" class="prechip" data-pre="${esc(n)}"><em>+${QUICK_XP}</em>${esc(n)}${mine ? `<i data-qdel="${esc(n)}" aria-label="Remove ${esc(n)}">✕</i>` : ''}</button>`;
  $('fPresets').innerHTML = `<div class="prechips">${(PRESETS[cat] || []).map(n => chip(n)).join('')}${myQuick(cat).map(n => chip(n, true)).join('')}<button type="button" class="prechip addq" id="qAddBtn">+ New +5 shortcut</button></div>
    <div class="qadd" id="qAddBox" hidden><input id="qAddName" maxlength="30" placeholder="Name it, e.g. Made my bed"><button type="button" class="iconbtn" id="qAddSave" aria-label="Add">+</button></div>`;
}
function quickLog(name, cat, xp) {
  const ev = { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), src: 'log', name, date: viewDate, time: '', cat, mins: 0, xp, remind: false, note: '' };
  setEvents([...evs().map(x => ({ ...x })), ev]); closeSheet();
  setTimeout(() => { const b = document.querySelector(`[data-sp="${ev.id}"]`); if (b) b.click(); }, 50);
}
$('fPresets').addEventListener('click', e => {
  const cat = radio('fStat') || 'spi';
  const del = e.target.closest('[data-qdel]');
  if (del) { e.stopPropagation(); hero = { ...hero, quick: { ...(hero.quick || {}), [cat]: myQuick(cat).filter(n => n !== del.dataset.qdel) } }; save('hero', hero); renderPresets(); return; }
  if (e.target.closest('#qAddBtn')) { $('qAddBox').hidden = false; $('qAddName').focus(); return; }
  if (e.target.closest('#qAddSave')) { addQuick(cat); return; }
  const b = e.target.closest('[data-pre]'); if (b) quickLog(b.dataset.pre, cat, QUICK_XP);
});
$('fPresets').addEventListener('keydown', e => { if (e.target.id === 'qAddName' && e.key === 'Enter') { e.preventDefault(); addQuick(radio('fStat') || 'spi'); } });
function addQuick(cat) {   // your own +5 one-tap thing for this category
  const n = ($('qAddName').value || '').trim(); if (!n) { $('qAddName').focus(); return; }
  if (![...(PRESETS[cat] || []), ...myQuick(cat)].some(x => x.toLowerCase() === n.toLowerCase())) { hero = { ...hero, quick: { ...(hero.quick || {}), [cat]: [...myQuick(cat), n] } }; save('hero', hero); }
  renderPresets(); toast(`Added “${n}”. Tap it to log +${QUICK_XP} XP.`);
}
$('fStat').addEventListener('change', renderPresets);

const syncFDist = () => {
  const once = sheetFromToday && radio('fFreq') === 'once', k = radio('fStat') || 'str';
  $('fDistRow').hidden = !(once && k === 'str');
  $('qform').classList.toggle('logmode', !!once); $('qform').style.setProperty('--lc', STATS[k].c);
  if (once && !editLog) $('sheetTitle').textContent = `Log in ${STATS[k].n}`;
  try { renderSheetFast(); } catch (e) {}
  const sb = $('qform').querySelector('button[type=submit]'); sb.textContent = once ? `Save · +${logMin} XP` : 'Save';
};   // distance for one-off training logs
document.querySelectorAll('input[name=fStat]').forEach(r => r.addEventListener('change', syncFDist));
const stepFDist = d => { const v = Math.max(0, Math.round(((parseFloat($('fDist').value) || 0) + d) * 10) / 10); $('fDist').value = v || ''; };
$('fDMinus').onclick = () => stepFDist(-0.5); $('fDPlus').onclick = () => stepFDist(0.5);
const fKm = () => $('fDistRow').hidden ? 0 : Math.round((parseFloat($('fDist').value) || 0) * 10) / 10;
function syncFreq() {
  const once = sheetFromToday && radio('fFreq') === 'once';
  $('fTypeWrap').hidden = once; $('fDoneRow').hidden = !once;
  $('fFreqHelp').textContent = once ? `Only on ${viewDate === today() ? 'today' : fmtDay(viewDate, { weekday: 'long', day: 'numeric', month: 'short' })}. It won’t come back tomorrow.` : 'Shows up on Today every day. Manage these under You → Your quests.';
  $('fMinRow').hidden = !once; $('fXpRow').hidden = once;
  syncFDist();
  $('fXp').innerHTML = XP_STEPS.map(x => `<label><input type="radio" name="fXp" value="${x}"><span>+${x}</span></label>`).join('');
  setRadio('fXp', 10); logMin = 30; syncXpPrev(); renderPresets();
}
document.querySelectorAll('input[name=fFreq]').forEach(r => r.addEventListener('change', syncFreq));
function syncXpPrev() {
  $('fMinVal').textContent = logMin; $('fXpPrev').textContent = `+${logMin} XP`; if ($('qform').classList.contains('logmode')) $('qform').querySelector('button[type=submit]').textContent = `Save · +${logMin} XP`;
  $('fMinPre').innerHTML = LOG_MINS.map(m => `<button type="button" data-fmin="${m}" class="${m === logMin ? 'on' : ''}">${m} min</button>`).join('');
}
$('fMinPre').addEventListener('click', e => { const b = e.target.closest('[data-fmin]'); if (b) { logMin = +b.dataset.fmin; syncXpPrev(); } });
$('fMinus').onclick = () => { logMin = Math.max(5, logMin - 5); syncXpPrev(); };
$('fPlus').onclick = () => { logMin = Math.min(600, logMin + 5); syncXpPrev(); };
function openSheet(i, fromToday = false, freq = 'daily', cat) {
  editLog = null;
  sheetFromToday = fromToday && i < 0; $('fFreqRow').hidden = true; $('fDist').value = '';
  setRadio('fFreq', sheetFromToday ? 'once' : 'daily'); $('fDone').checked = true; $('fOnceLbl').textContent = viewDate === today() ? 'Just today' : 'Just this day';
  if (sheetFromToday) syncFreq(); else { $('fTypeWrap').hidden = false; $('fMinRow').hidden = true; $('fXpRow').hidden = false; $('fXp').innerHTML = XP_STEPS.map(x => `<label><input type="radio" name="fXp" value="${x}"><span>+${x}</span></label>`).join(''); }
  editIdx = i; const h = i >= 0 ? hab()[i] : { name: '', stat: cat || 'str', type: 'check', target: 8, xp: 10, time: '' };
  $('sheetTitle').textContent = i >= 0 ? 'Edit daily task' : sheetFromToday ? `Log in ${STATS[cat || 'str'].n}` : 'New daily task';
  $('fName').value = h.name; $('fTime').value = h.time || ''; $('fKinds').value = (h.kinds || []).join(', '); setRadio('fStat', h.stat); setRadio('fType', h.type);
  if (!sheetFromToday) setRadio('fXp', XP_STEPS.reduce((a, b) => Math.abs(b - h.xp) < Math.abs(a - h.xp) ? b : a));
  target = h.type === 'check' ? 8 : h.target; syncType();
  $('fName').placeholder = sheetFromToday ? 'What did you do?' : 'e.g. Stretch';
  $('fDel').hidden = i < 0; $('sheet').hidden = false; setTimeout(() => $('fName').focus(), 50);
  renderPresets(); syncFDist();
}
const closeSheet = () => { $('sheet').hidden = true; };
$('hlist').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) openSheet(+b.dataset.edit); });
$('add').onclick = () => openSheet(-1);
$('fCancel').onclick = closeSheet;
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
$('qform').addEventListener('submit', e => {
  e.preventDefault();
  if (editLog) {
    const mins = logMin;
    setEvents(evs().map(x => x.id === editLog ? { ...x, name: $('fName').value.trim() || 'Log', time: $('fTime').value, cat: radio('fStat'), mins, xp: mins, km: fKm() || undefined } : { ...x }));
    closeSheet(); SFX.soft(); toast('Log updated.'); return;
  }
  if (sheetFromToday && radio('fFreq') === 'once') {   // a one-off quest is stored like a calendar quest for that day
    const mins = logMin;
    const ev = { id: 'e' + Date.now().toString(36), src: 'log', name: $('fName').value.trim() || 'Log', date: viewDate, time: $('fTime').value, cat: radio('fStat'), mins, xp: mins, km: fKm() || undefined, remind: !$('fDone').checked && !!$('fTime').value, note: '' };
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
$('fDel').onclick = () => {
  if (editLog) { const all = evs().map(x => ({ ...x })), i = all.findIndex(x => x.id === editLog); lastDel = { ev: all[i], i }; all.splice(i, 1); setEvents(all); closeSheet(); toast(`Deleted “${lastDel.ev.name}”.`, { undo: true }); return; }
  const list = hab().map(h => ({ ...h })); lastDel = { h: list[editIdx], i: editIdx }; list.splice(editIdx, 1); setHabits(list); closeSheet(); toast(`Deleted “${lastDel.h.name}”.`, { undo: true }); };
$('tbtn').onclick = () => { if (!lastDel) return;
  if (lastDel.ev) { const all = evs().map(x => ({ ...x })); all.splice(lastDel.i, 0, lastDel.ev); lastDel = null; setEvents(all); $('toast').className = 'toast'; return; }
  const list = hab().map(h => ({ ...h })); list.splice(lastDel.i, 0, lastDel.h); lastDel = null; setHabits(list); $('toast').className = 'toast'; };

/* =====================================================
   GOALS PAGE + GOAL POP-UP
   ===================================================== */
let gIdx = -1, gTarget = 10;
// the reward follows the size of the goal: more steps = more XP (weekly steps count a bit more, since they reset faster)
// bigger goals pay more per step (target^1.2), so being ambitious is worth it
function goalXP(target, period, kind) { return Math.max(20, Math.min(600, 5 * Math.round(Math.pow(target, 1.2) * (kind === 'manual' ? 5 : period === 'week' ? 10 : 8) / 5))); }
const gMax = () => radio('gKind') === 'manual' ? 365 : radio('gPer') === 'week' ? 7 : 31;   // a week has 7 days, a month 31
function setGoals(list) { goalsList = list; save('goals', { list }); render(); }
$('gCat').innerHTML = CATS.map(k => `<label><input type="radio" name="gCat" value="${k}"><span><i style="background:${STATS[k].c}"></i>${STATS[k].n}</span></label>`).join('');
function syncGoal() {
  const q = radio('gKind') === 'quest', per = radio('gPer');
  gTarget = Math.min(gTarget, gMax());
  $('gQuestRow').hidden = !q; $('gDeadRow').hidden = q; $('gTarget').textContent = gTarget; $('gRewTxt').textContent = `+${goalXP(gTarget, radio('gPer'), radio('gKind'))} XP when reached`;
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
$('gPlus').onclick = () => { gTarget = Math.min(gMax(), gTarget + 1); syncGoal(); };
function openGoal(i) {
  gIdx = i; const g = i >= 0 ? gls()[i] : { name: '', cat: 'str', kind: 'quest', quest: '', period: 'month', target: 10, reward: 100, deadline: '' };
  $('gTitle').textContent = i >= 0 ? 'Edit goal' : 'New goal';
  $('gName').value = g.name; delete $('gName').dataset.typed; if (i >= 0) $('gName').dataset.typed = '1';
  setRadio('gCat', g.cat); setRadio('gKind', g.kind); setRadio('gPer', g.period || 'month');
  fillQuestSelect(g.cat, g.quest); $('gDead').value = g.deadline || ''; gTarget = g.target; $('gDel').hidden = i < 0;
  syncGoal(); $('gsheet').hidden = false; setTimeout(() => $('gName').focus(), 50);
}
const closeGoal = () => { $('gsheet').hidden = true; };
$('addGoal').onclick = () => openGoal(-1);
$('gCancel').onclick = closeGoal;
$('gsheet').addEventListener('click', e => { if (e.target === $('gsheet')) closeGoal(); });
$('gform').addEventListener('submit', e => {
  e.preventDefault();
  const kind = radio('gKind'), q = { name: $('gName').value.trim() || 'My goal', cat: radio('gCat'), kind, quest: kind === 'quest' ? $('gQuest').value : '', period: radio('gPer'), target: gTarget, reward: goalXP(gTarget, radio('gPer'), kind), deadline: kind === 'manual' ? $('gDead').value : '' };
  const list = gls().map(g => ({ ...g }));
  if (gIdx >= 0) list[gIdx] = { ...list[gIdx], ...q }; else list.push({ id: 'g' + Date.now().toString(36), count: 0, claimed: {}, made: today(), ...q });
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
  if (!$('amenu').hidden) { closeMenu(); return; }
  if (!$('nsheet').hidden) { closeNote(); return; }
  for (const id of ['lsheet', 'sheet', 'esheet', 'rsheet', 'gsheet', 'jsheet', 'dsheet', 'psheet', 'wsheet', 'tsheet', 'nsheet', 'thlsheet', 'bsheet', 'scsheet', 'fsheet', 'fgsheet']) if (!$(id).hidden) { $(id).hidden = true; return; }
  if (!$('modal').hidden) $('mOk').click();
});

setInterval(checkReminders, 20000);
setTimeout(checkReminders, 1500);
boot();
}
