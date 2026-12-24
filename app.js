/* ============================================================
   My Planner — app logic (no dependencies, localStorage)
   ============================================================ */

/* ---------- tiny helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function safeText(v) { return typeof v === 'string' ? v : (typeof v === 'number' && isFinite(v) ? String(v) : ''); }
const uid = () => 'id' + Math.random().toString(36).slice(2, 9);
const avg = arr => arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
const sum = arr => arr.reduce((a, b) => a + b, 0);

/* ---------- icons ---------- */
const ICONS = {
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3v5.8M12 15.2V21M3 12h5.8M15.2 12H21M5.6 5.6l4.1 4.1M14.3 14.3l4.1 4.1M18.4 5.6l-4.1 4.1M9.7 14.3l-4.1 4.1"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  reset: '<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8"/><path d="M3 3v5h5"/>',
  droplet: '<path d="M12 3s6 6.3 6 10.5a6 6 0 01-12 0C6 9.3 12 3 12 3z"/>',
  moon: '<path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  book: '<path d="M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2z"/><path d="M8 7h8M8 11h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3.3 2-4.5 0 1.8.8 3 2 3.5C11.5 9 10.5 6 12 3z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v4M8 21h8"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>',
  users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>',
  link: '<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/>',
  bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3h.1a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5h.1a1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9v.1a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'
};
function icon(name, stroke = 1.9) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ---------- dates ---------- */
const NOW = new Date();
let TODAY = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MON_TITLE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
let DOW_IDX = (TODAY.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
function refreshToday() {
  const n = new Date();
  TODAY = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  DOW_IDX = (TODAY.getDay() + 6) % 7;
}
function isDateKeyStr(k) { return typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(parseKey(k).getTime()); }
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SAFE_ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
function safeId(v, fallback) { const s = safeText(v); return SAFE_ID_RE.test(s) ? s : (fallback || uid()); }
function hasDangerousKeys(v, depth = 0) {
  if (!v || typeof v !== 'object' || depth > 10) return false;
  if (Array.isArray(v)) return v.some(x => hasDangerousKeys(x, depth + 1));
  return Object.keys(v).some(k => BAD_KEYS.has(k) || hasDangerousKeys(v[k], depth + 1));
}
function stripDangerousKeys(v, depth = 0) {
  if (v === null || typeof v !== 'object') return v;
  if (depth > 10) return null;
  if (Array.isArray(v)) return v.map(x => stripDangerousKeys(x, depth + 1));
  const out = {};
  Object.keys(v).forEach(k => { if (!BAD_KEYS.has(k)) out[k] = stripDangerousKeys(v[k], depth + 1); });
  return out;
}
const WEEK_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const weekStart = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const longDate = d => `${DOW_SHORT[d.getDay()]}, ${d.getDate()} ${MON_TITLE[d.getMonth()]} ${d.getFullYear()}`;
function fmtTime(dec) {
  let h = Math.floor(dec), m = Math.round((dec - h) * 60);
  if (m === 60) { h += 1; m = 0; }
  const ap = h >= 12 ? 'pm' : 'am';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${pad(m)} ${ap}`;
}
const REPEATS = [['none', 'Does not repeat'], ['daily', 'Daily'], ['weekdays', 'Weekdays (Mon–Fri)'], ['weekly', 'Weekly'], ['monthly', 'Monthly']];
const REPEAT_LABEL = { daily: 'Daily', weekdays: 'Weekdays', weekly: 'Weekly', monthly: 'Monthly' };
function normalizeRepeat(v) { return ['daily', 'weekdays', 'weekly', 'monthly'].includes(v) ? v : 'none'; }
function nextRepeatDate(keyStr, repeat) {
  const d = parseKey(keyStr);
  if (isNaN(d.getTime())) return null;
  const rep = normalizeRepeat(repeat);
  if (rep === 'daily') return dateKey(addDays(d, 1));
  if (rep === 'weekdays') { let n = addDays(d, 1); while (n.getDay() === 0 || n.getDay() === 6) n = addDays(n, 1); return dateKey(n); }
  if (rep === 'weekly') return dateKey(addDays(d, 7));
  if (rep === 'monthly') {
    const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    const last = new Date(y, m + 1, 0).getDate();
    return dateKey(new Date(y, m, Math.min(day, last)));
  }
  return null;
}
function eventOccursOn(ev, date) {
  if (!ev) return false;
  const rep = normalizeRepeat(ev.repeat);
  const dkey = dateKey(date);
  if (rep !== 'none') {
    if (!ev.date) return false;
    const start = parseKey(ev.date);
    if (isNaN(start.getTime()) || date < start) return false;
    const diff = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
    if (rep === 'daily') return true;
    if (rep === 'weekdays') return date.getDay() >= 1 && date.getDay() <= 5;
    if (rep === 'weekly') return diff % 7 === 0;
    if (rep === 'monthly') return date.getDate() === start.getDate();
  }
  if (ev.date) return ev.date === dkey;
  return ev.day === ((date.getDay() + 6) % 7);
}
function decToTime(dec) {
  let h = Math.floor(dec), m = Math.round((dec - h) * 60);
  if (m === 60) { h += 1; m = 0; }
  h = clamp(h, 0, 23);
  return pad(h) + ':' + pad(m);
}
function fmtClock(d) {
  const h = d.getHours() % 12 || 12;
  return `${h}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`;
}
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
function daysLeftToYear() {
  const y = TODAY.getMonth() === 11 ? TODAY.getFullYear() + 1 : TODAY.getFullYear();
  const target = new Date(y, 0, 1);
  return { year: y, days: Math.max(0, Math.ceil((target - TODAY) / 86400000)) };
}
function parseTimeLabel(label) {
  const m = String(label || '').trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!m) return 0;
  let h = +m[1]; const mm = +m[2]; const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  if (!ap && h <= 6) h += 12;
  return h * 60 + mm;
}
function nextPlanTime() {
  const n = new Date();
  let m = Math.ceil((n.getHours() * 60 + n.getMinutes() + 5) / 30) * 30;
  if (m >= 23 * 60 + 30) m = 23 * 60;
  return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
}
const parseKey = k => { const p = String(k).split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); };
const fmtMoney = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const goalStep = g => g.step || Math.max(1, Math.round((g.goal || 0) / 100));
const goalValText = (g, v) => g.unit === '₹' ? fmtMoney(v) : String(v);
const goalPairText = g => `${goalValText(g, g.value)}/${goalValText(g, g.goal)}${g.unit === '₹' ? '' : ' ' + g.unit}`;
const QUARTERS = ['Q1 · JAN – MAR', 'Q2 · APR – JUN', 'Q3 · JUL – SEP', 'Q4 · OCT – DEC'];
function syncName() {
  const raw = (state.name || '').trim();
  const bn = $('#brandName');
  if (bn) bn.innerHTML = raw ? `${esc(raw.toUpperCase())}'S <em>PLANNER</em>` : `MY <em>PLANNER</em>`;
  document.title = raw ? `${raw}'s Planner` : 'My Planner';
}

/* ---------- state ---------- */
const KEY = 'riya-planner-v2';
const MOODS = [
  { e: '😵‍💫', l: 'Drained', note: 'Champions show up tired. Win one small thing now.' },
  { e: '😔', l: 'Low', note: 'Low energy is not a stop sign. Do the next small thing.' },
  { e: '😐', l: 'Okay', note: 'Steady is strong. Stay on the plan.' },
  { e: '🙂', l: 'Good', note: 'Good energy. Hit your hardest task now.' },
  { e: '🤩', l: 'Great', note: 'Unstoppable. Use this fire.' }
];

function defaultEvents() {
  return [
    { id: 'e1',  day: 0, start: 7,    dur: 1,    title: 'Gym', hot: false },
    { id: 'e2',  day: 0, start: 8.25, dur: 0.75, title: 'Morning pages', hot: false },
    { id: 'e3',  day: 0, start: 9.25, dur: 2.75, title: 'Deep work', hot: false },
    { id: 'e4',  day: 0, start: 17,   dur: 0.75, title: 'Walk', hot: false },

    { id: 'e5',  day: 1, start: 7,    dur: 1,    title: 'Gym', hot: false },
    { id: 'e6',  day: 1, start: 8.25, dur: 0.75, title: 'Morning', hot: false },
    { id: 'e7',  day: 1, start: 9.25, dur: 0.75, title: 'Morning pages', hot: false },
    { id: 'e8',  day: 1, start: 10.5, dur: 2,    title: 'Deep work', hot: false },
    { id: 'e9',  day: 1, start: 13,   dur: 1,    title: 'Zoom w/ Priya', hot: true },
    { id: 'e10', day: 1, start: 17,   dur: 0.75, title: 'Walk', hot: false },
    { id: 'e11', day: 1, start: 19,   dur: 2,    title: 'Dinner with friends', hot: true },

    { id: 'e12', day: 2, start: 8,    dur: 0.75, title: 'Morning pages', hot: false },
    { id: 'e13', day: 2, start: 9.5,  dur: 2.5,  title: 'Deep work', hot: false },
    { id: 'e14', day: 2, start: 12.5, dur: 0.5,  title: 'Call Mom', hot: true },
    { id: 'e15', day: 2, start: 14.5, dur: 1,    title: 'Dentist', hot: true },
    { id: 'e16', day: 2, start: 17,   dur: 0.75, title: 'Walk', hot: false },

    { id: 'e17', day: 3, start: 7,    dur: 1,    title: 'Gym', hot: false },
    { id: 'e18', day: 3, start: 8.25, dur: 0.75, title: 'Morning', hot: false },
    { id: 'e19', day: 3, start: 9,    dur: 2.5,  title: 'Deep work', hot: false },
    { id: 'e20', day: 3, start: 17,   dur: 0.75, title: 'Walk', hot: false },

    { id: 'e21', day: 4, start: 7,    dur: 1,    title: 'Gym', hot: false },
    { id: 'e22', day: 4, start: 8.25, dur: 0.75, title: 'Morning', hot: false },
    { id: 'e23', day: 4, start: 9.25, dur: 0.75, title: 'Morning pages', hot: false },
    { id: 'e24', day: 4, start: 10.5, dur: 2,    title: 'Deep work', hot: false },
    { id: 'e25', day: 4, start: 12.5, dur: 0.5,  title: 'Call Mom', hot: true },
    { id: 'e26', day: 4, start: 15,   dur: 1,    title: 'Zoom w/ Priya', hot: true },
    { id: 'e27', day: 4, start: 17,   dur: 0.75, title: 'Walk', hot: false },
    { id: 'e28', day: 4, start: 19,   dur: 2,    title: 'Dinner with friends', hot: true },

    { id: 'e29', day: 5, start: 8,    dur: 0.75, title: 'Morning', hot: false },
    { id: 'e30', day: 5, start: 9,    dur: 1.5,  title: 'Long run', hot: true },
    { id: 'e31', day: 5, start: 16,   dur: 0.75, title: 'Walk', hot: false },
    { id: 'e32', day: 5, start: 19.5, dur: 2,    title: 'Date night', hot: true },

    { id: 'e33', day: 6, start: 9,    dur: 0.75, title: 'Morning pages', hot: false },
    { id: 'e34', day: 6, start: 11,   dur: 1.5,  title: 'Meal prep', hot: false },
    { id: 'e35', day: 6, start: 16,   dur: 0.75, title: 'Walk', hot: false },
    { id: 'e36', day: 6, start: 18,   dur: 1,    title: 'Plan the week', hot: true }
  ];
}

const ALL_CARDS = ['hero', 'brain', 'top3', 'plan', 'water', 'sleep', 'move', 'habits', 'reading', 'checkin', 'list', 'streaks', 'oneline', 'y2027', 'squad'];
const DEFAULT_CUSTOM = { accent: '#ff5b1f', accent2: '#ff9b3d', bg: '#0b0706' };
const BG_PHOTO_MAX_CHARS = 1600000;
function normBackgroundImage(v) {
  if (typeof v !== 'string' || !v || v.length > BG_PHOTO_MAX_CHARS) return '';
  return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
}
const PALETTES = [
  { id: 'ember', name: 'Ember', c1: '#ff5b1f', c2: '#ffb04a', bg: '#140a07' },
  { id: 'ocean', name: 'Ocean', c1: '#4f8cff', c2: '#72c7ff', bg: '#07101f' },
  { id: 'violet', name: 'Violet', c1: '#9b7bff', c2: '#c4a7ff', bg: '#0d081c' },
  { id: 'rose', name: 'Rose', c1: '#ff4f86', c2: '#ff9ab8', bg: '#180810' },
  { id: 'emerald', name: 'Emerald', c1: '#16b179', c2: '#6ee7b7', bg: '#06160f' },
  { id: 'amber', name: 'Amber', c1: '#f0a020', c2: '#ffc65c', bg: '#160f05' },
  { id: 'teal', name: 'Teal', c1: '#12a4a8', c2: '#5eead4', bg: '#061514' },
  { id: 'graphite', name: 'Graphite', c1: '#7c8ba1', c2: '#cbd5e1', bg: '#0d0f13' },
  { id: 'custom', name: 'Custom', c1: '#ff5b1f', c2: '#ff9b3d', bg: '#0b0706' }
];
const PALETTE_IDS = PALETTES.map(p => p.id);
function normHexColor(v) {
  if (typeof v !== 'string') return '';
  let h = v.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(h)) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  return /^#[0-9a-fA-F]{6}$/.test(h) ? h.toLowerCase() : '';
}

function emptyState() {
  const s = {
    name: '',
    theme: 'dark',
    palette: 'ember',
    customColors: { accent: DEFAULT_CUSTOM.accent, accent2: DEFAULT_CUSTOM.accent2, bg: DEFAULT_CUSTOM.bg },
    backgroundImage: '',
    remindersOn: false,
    notified: {},
    brainDump: '',
    brainChips: [],
    top3: [],
    plan: [],
    waterGoal: 8,
    sleepGoal: 8,
    moveGoal: 30,
    habits: [],
    reading: { book: '', author: '', pages: 0, goal: 20, minutesWeek: 0, step: 1 },
    mood: null,
    todos: [],
    streaks: [],
    journal: [],
    y2027: { word: '', quarters: ['', '', '', ''], goals: [] },
    wheel: [
      { id: 'w1', name: 'BODY', cur: 0 }, { id: 'w2', name: 'MIND', cur: 0 }, { id: 'w3', name: 'WORK', cur: 0 }, { id: 'w4', name: 'MONEY', cur: 0 },
      { id: 'w5', name: 'LOVE', cur: 0 }, { id: 'w6', name: 'FAMILY', cur: 0 }, { id: 'w7', name: 'FUN', cur: 0 }, { id: 'w8', name: 'GROWTH', cur: 0 }
    ],
    events: [],
    projects: [],
    profilePin: '',
    squads: [],
    sessions: [],
    visibleCards: ALL_CARDS.slice(),
    lastBackup: null,
    backupSnooze: null,
    onboarded: false,
    days: {},
    reviews: {}
  };
  s.schemaVersion = SCHEMA_VERSION;
  return migrate(s);
}

function defaultState() {
  return emptyState();
}

function demoState() {
  const d = DOW_IDX;
  const s = {
    name: 'Sam',
    brainDump: 'buy wifey flowers\nsend new client onboarding\nbudget review for Q1',
    brainChips: ['call Mom sat 10am', 'walk every day 6pm', 'book dentist'],
    top3: [
      { text: 'Ship the new onboarding flow', done: true },
      { text: 'Book the flights to Lisbon', done: true },
      { text: 'Renew the passport', done: false }
    ],
    plan: [
      { t: '7:00',  label: '7:00 am',  title: 'Gym', done: true },
      { t: '9:00',  label: '9:00 am',  title: 'Deep work', done: true },
      { t: '11:00', label: '11:00 am', title: 'Morning pages', done: true },
      { t: '1:00',  label: '1:00 pm',  title: 'Lunch & walk', done: true },
      { t: '4:30',  label: '4:30 pm',  title: 'Zoom w/ Priya', done: false },
      { t: '6:00',  label: '6:00 pm',  title: 'Walk', done: false },
      { t: '7:00',  label: '7:00 pm',  title: 'Dinner with friends', done: false },
      { t: '10:30', label: '10:30 pm', title: 'Phone down', done: false }
    ],
    water: 4, waterGoal: 8,
    waterWeek: [6, 8, 7, 5, 8, 6, 5],
    sleep: 7.5, sleepGoal: 8,
    sleepWeek: [7.1, 7.4, 8.0, 6.9, 7.6, 7.2, 7.5],
    move: 10, moveGoal: 30,
    moveWeek: [30, 20, 45, 15, 30, 40, 10],
    habits: [
      { id: 'h1', name: 'Exercise for 30 minutes', week: [1, 1, 0, 1, 1, 1, 0], streak: 5 },
      { id: 'h2', name: 'Read before bed',      week: [0, 1, 1, 1, 0, 1, 0], streak: 1 },
      { id: 'h3', name: 'Phone down by 10',     week: [1, 1, 1, 0, 0, 1, 0], streak: 2 },
      { id: 'h4', name: 'Plan tomorrow',        week: [1, 0, 1, 1, 0, 1, 1], streak: 4 }
    ],
    reading: { book: 'Atomic Habits', author: 'James Clear', pages: 0, goal: 20, minutesWeek: 42, step: 1 },
    mood: 3,
    todos: [
      { id: 't1', text: 'Book the flights', done: false },
      { id: 't2', text: 'Renew passport', done: false },
      { id: 't3', text: 'Order vitamins', done: true }
    ],
    streaks: [
      { id: 's1', name: 'No scrolling in bed', days: 5, goal: 21, lastLogged: null },
      { id: 's2', name: 'No sugar on weekdays', days: 12, goal: 30, lastLogged: null }
    ],
    journal: [
      { key: dateKey(addDays(TODAY, -1)), text: 'Slow morning, long walk, finished the chapter.' },
      { key: dateKey(addDays(TODAY, -2)), text: 'Inbox zero. First cold run of the season.' },
      { key: dateKey(addDays(TODAY, -3)), text: 'Said no to a meeting. Best decision of the day.' }
    ],
    y2027: {
      word: 'STEADY',
      quarters: [
        'Sleep 8 hours and exercise 5 days a week.',
        'Finish the big project and run 10 km.',
        'Take 3 trips and read every day.',
        'Save more, spend less, and rest well.'
      ],
      goals: [
        { id: 'g1', title: 'Run 10 km without stopping', value: 4, goal: 10, unit: 'km' },
        { id: 'g2', title: 'Read 24 books', value: 8, goal: 24, unit: 'books' },
        { id: 'g3', title: 'Take 3 trips', value: 1, goal: 3, unit: 'trips' },
        { id: 'g4', title: 'Build my savings', value: 60000, goal: 200000, unit: '₹', step: 5000 },
        { id: 'g5', title: 'Invest in the market', value: 25000, goal: 150000, unit: '₹', step: 5000 },
        { id: 'g6', title: 'Grow my emergency fund', value: 50000, goal: 150000, unit: '₹', step: 5000 }
      ]
    },
    wheel: [
      { name: 'BODY',   cur: 6 },
      { name: 'MIND',   cur: 8 },
      { name: 'WORK',   cur: 8 },
      { name: 'MONEY',  cur: 5 },
      { name: 'LOVE',   cur: 8 },
      { name: 'FAMILY', cur: 7 },
      { name: 'FUN',    cur: 3 },
      { name: 'GROWTH', cur: 7 }
    ],
    events: defaultEvents(),
    projects: []
  };
  // make today's columns match today's values
  s.sleepWeek[d] = s.sleep;
  s.moveWeek[d] = s.move;
  s.waterWeek[d] = s.water;
  s.habits.forEach(h => { h.week[d] = h.week[d] ? 1 : 0; });
  return migrate(s);
}

/* ---------- daily history (schema v2) ---------- */
const SCHEMA_VERSION = 7;
function ensureWheelIds(wheel) {
  if (!Array.isArray(wheel)) return;
  const used = new Set();
  wheel.forEach((w, i) => {
    if (!w || typeof w !== 'object') return;
    let id = typeof w.id === 'string' ? w.id.trim() : '';
    if (!id || !SAFE_ID_RE.test(id) || used.has(id)) {
      let n = i + 1;
      do { id = 'w' + n; n++; } while (used.has(id));
      w.id = id;
    }
    used.add(id);
  });
}
function wheelAreaIdByName(wheel, name) {
  const u = normArea(name);
  if (!u) return '';
  const hit = (wheel || []).find(w => normArea(w.name) === u);
  return hit ? hit.id : '';
}
function emptyDay() { return { water: 0, sleep: 0, move: 0, read: 0, mood: null, habitsDone: [] }; }
function getDay(dateOrKey) {
  const key = typeof dateOrKey === 'string' ? dateOrKey : dateKey(dateOrKey);
  const d = state.days && state.days[key];
  return d || null;
}
function ensureDay(dateOrKey) {
  const key = typeof dateOrKey === 'string' ? dateOrKey : dateKey(dateOrKey);
  if (!state.days) state.days = {};
  if (!state.days[key]) state.days[key] = emptyDay();
  const d = state.days[key];
  if (!Array.isArray(d.habitsDone)) d.habitsDone = [];
  if (typeof d.read !== 'number' || !isFinite(d.read)) d.read = 0;
  return d;
}
function weekDates(ref) {
  const ws = weekStart(ref || TODAY);
  return Array.from({ length: 7 }, (_, i) => addDays(ws, i));
}
function habitStreak(id) {
  if (!state.days) return 0;
  let cur = TODAY;
  const t = getDay(cur);
  if (!t || !t.habitsDone.includes(id)) cur = addDays(cur, -1);
  let n = 0;
  for (let i = 0; i < 3660; i++) {
    const e = getDay(cur);
    if (e && e.habitsDone.includes(id)) { n++; cur = addDays(cur, -1); } else break;
  }
  return n;
}
function dayScore(e) {
  if (!e) return { level: 0, logged: false, pct: 0 };
  const ids = new Set((state.habits || []).map(h => h.id));
  const hDone = (e.habitsDone || []).filter(id => ids.has(id)).length;
  const hTotal = (state.habits || []).length;
  const trackers = (e.water > 0 ? 1 : 0) + (e.sleep > 0 ? 1 : 0) + (e.move > 0 ? 1 : 0) + (e.mood != null ? 1 : 0);
  const logged = hDone > 0 || trackers > 0;
  const habitPart = hTotal ? Math.min(1, hDone / hTotal) : 0;
  const score = hTotal ? habitPart * 0.65 + (trackers / 4) * 0.35 : trackers / 4;
  const level = !logged ? 0 : score >= 0.78 ? 4 : score >= 0.52 ? 3 : score >= 0.27 ? 2 : 1;
  return { level, logged, pct: Math.round(score * 100) };
}
function daysFromLegacy(s) {
  const days = {};
  const ws = weekStart(TODAY);
  for (let i = 0; i < 7; i++) {
    const dt = addDays(ws, i);
    if (dt > TODAY) continue; // future slots are placeholders, not history
    const e = emptyDay();
    let has = false;
    if (Array.isArray(s.waterWeek) && s.waterWeek[i]) { e.water = +s.waterWeek[i] || 0; has = true; }
    if (Array.isArray(s.sleepWeek) && s.sleepWeek[i]) { e.sleep = +s.sleepWeek[i] || 0; has = true; }
    if (Array.isArray(s.moveWeek) && s.moveWeek[i]) { e.move = +s.moveWeek[i] || 0; has = true; }
    (s.habits || []).forEach(h => { if (Array.isArray(h.week) && h.week[i]) { e.habitsDone.push(h.id); has = true; } });
    if (i === DOW_IDX) {
      if (s.mood != null) { e.mood = +s.mood; has = true; }
      if (s.water != null) e.water = +s.water || 0;
      if (s.sleep != null) e.sleep = +s.sleep || 0;
      if (s.move != null) e.move = +s.move || 0;
    }
    if (has) days[dateKey(dt)] = e;
  }
  return days;
}
function migrate(saved) {
  const s = Object.assign({}, saved || {});
  const prevVer = +s.schemaVersion || 0;
  const hadDays = !!(saved && saved.days && typeof saved.days === 'object' && !Array.isArray(saved.days));
  if (!hadDays) s.days = {};
  const isLegacy = !(s.schemaVersion >= SCHEMA_VERSION) || !hadDays;
  if (isLegacy) {
    const hasWeek = Array.isArray(s.waterWeek) || Array.isArray(s.sleepWeek) || Array.isArray(s.moveWeek) || (s.habits || []).some(h => Array.isArray(h.week));
    if (hasWeek) {
      const conv = daysFromLegacy(s);
      Object.keys(conv).forEach(k => { s.days[k] = Object.assign({}, conv[k], s.days[k] || {}); });
    }
  }
  const norm = {};
  Object.keys(s.days).forEach(k => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
    const d = s.days[k] || {};
    norm[k] = {
      water: clamp(+d.water || 0, 0, 40),
      sleep: clamp(+d.sleep || 0, 0, 24),
      move: clamp(+d.move || 0, 0, 2000),
      read: clamp(Math.round(+d.read || 0), 0, 10000),
      mood: d.mood == null || !isFinite(+d.mood) ? null : clamp(Math.round(+d.mood), 0, 4),
      habitsDone: Array.isArray(d.habitsDone) ? d.habitsDone.filter(x => typeof x === 'string').slice(0, 100) : []
    };
  });
  s.days = norm;
  if (!s.reviews || typeof s.reviews !== 'object' || Array.isArray(s.reviews)) s.reviews = {};
  if (Array.isArray(s.habits)) s.habits = s.habits.map(h => { const o = Object.assign({}, h); delete o.week; delete o.streak; return o; });
  ['waterWeek', 'sleepWeek', 'moveWeek', 'water', 'sleep', 'move', 'mood'].forEach(k => { delete s[k]; });
  if (prevVer < 3) {
    if (Array.isArray(s.visibleCards) && !s.visibleCards.includes('squad')) s.visibleCards.push('squad');
    if (!Array.isArray(s.squads)) s.squads = [];
    if (typeof s.profilePin !== 'string') s.profilePin = '';
  }
  if (prevVer < 4 && !Array.isArray(s.sessions)) s.sessions = [];
  if (prevVer < 6) {
    if (typeof s.remindersOn !== 'boolean') s.remindersOn = false;
    if (!s.notified || typeof s.notified !== 'object' || Array.isArray(s.notified)) s.notified = {};
  }
  if (prevVer < 7 && Array.isArray(s.wheel)) {
    ensureWheelIds(s.wheel);
    const backfill = list => { (Array.isArray(list) ? list : []).forEach(it => { if (it && it.area && !it.areaId) { const id = wheelAreaIdByName(s.wheel, it.area); if (id) it.areaId = id; } }); };
    backfill(s.habits); backfill(s.todos); backfill(s.events);
  }
  if (prevVer < 5) {
    const legacyPages = +((s.reading || {}).pages) || 0;
    if (legacyPages > 0) {
      const tk = dateKey(TODAY);
      const cur = (s.days && s.days[tk]) || {};
      s.days[tk] = Object.assign({}, cur, { read: Math.max(legacyPages, +(cur.read) || 0) });
    }
    if (s.reading && typeof s.reading === 'object') s.reading.pages = 0;
  }
  s.schemaVersion = SCHEMA_VERSION;
  return s;
}

function sanitizeStateData(s) {
  s.name = safeText(s.name).replace(/\s+/g, ' ').trim().slice(0, 40);
  s.brainDump = typeof s.brainDump === 'string' ? s.brainDump.slice(0, 20000) : '';
  s.brainChips = Array.isArray(s.brainChips) ? s.brainChips.map(x => safeText(x).trim().slice(0, 60)).filter(Boolean).slice(0, 12) : [];
  s.waterGoal = clamp(Math.round(+s.waterGoal || 8), 1, 20);
  s.sleepGoal = clamp(Math.round((+s.sleepGoal || 8) * 2) / 2, 0.5, 12);
  s.moveGoal = clamp(Math.round(+s.moveGoal || 30), 1, 600);
  s.visibleCards = Array.isArray(s.visibleCards) ? Array.from(new Set(s.visibleCards.filter(k => ALL_CARDS.includes(k)))) : ALL_CARDS.slice();
  if (!s.visibleCards.length) s.visibleCards = ALL_CARDS.slice();
  s.profilePin = /^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(String(s.profilePin || '')) ? s.profilePin : '';
  s.reading = Object.assign({}, s.reading || {});
  s.reading.book = safeText(s.reading.book).slice(0, 120);
  s.reading.author = safeText(s.reading.author).slice(0, 120);
  s.reading.goal = clamp(Math.round(+s.reading.goal || 20), 1, 999);
  s.reading.pages = clamp(Math.round(+s.reading.pages || 0), 0, 100000);
  s.reading.minutesWeek = clamp(Math.round(+s.reading.minutesWeek || 0), 0, 100000);
  s.y2027 = Object.assign({}, s.y2027 || {});
  s.y2027.word = String(s.y2027.word || '').toUpperCase().replace(/[^A-Z0-9 '&-]/g, '').slice(0, 14);
  s.y2027.quarters = Array.from({ length: 4 }, (_, i) => String((Array.isArray(s.y2027.quarters) && s.y2027.quarters[i]) || '').slice(0, 300));
  s.y2027.goals = (Array.isArray(s.y2027.goals) ? s.y2027.goals : []).filter(g => g && typeof g === 'object' && !Array.isArray(g)).slice(0, 50).map(g => {
    const goal = clamp(Math.round(+g.goal || 0), 1, 1e12);
    const unit = safeText(g.unit).slice(0, 8) || 'times';
    const o = { id: safeId(g.id), title: safeText(g.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Goal', value: clamp(+g.value || 0, 0, goal), goal, unit };
    const step = +g.step;
    if (isFinite(step) && step > 0) o.step = step;
    return o;
  });
  s.wheel = (Array.isArray(s.wheel) && s.wheel.length === 8 ? s.wheel : []).filter(w => w && typeof w === 'object').map(w => ({
    id: w.id, name: safeText(w.name).trim().toUpperCase().slice(0, 14) || 'AREA', cur: clamp(Math.round(+w.cur || 0), 0, 10)
  }));
  if (s.wheel.length !== 8) { const fresh = emptyState(); s.wheel = fresh.wheel; }
  else ensureWheelIds(s.wheel);
  const usedIds = () => { const seen = new Set(); return () => { let id = ''; do { id = uid(); } while (seen.has(id)); seen.add(id); return id; }; };
  const normId = (used, v) => { let id = safeId(v); while (used.has(id)) id = usedIds(); used.add(id); return id; };
  const sT = new Set();
  s.todos = (Array.isArray(s.todos) ? s.todos : []).filter(t => t && typeof t === 'object' && !Array.isArray(t)).slice(0, 500).map(t => {
    const o = { id: normId(sT, t.id), text: safeText(t.text).replace(/\s+/g, ' ').trim().slice(0, 300) || 'Task', done: !!t.done };
    if (isDateKeyStr(t.dueDate)) o.dueDate = t.dueDate;
    if (t.deadline) { o.deadline = true; o.dueTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t.dueTime || '')) ? t.dueTime : '09:00'; }
    if (['high', 'med', 'low'].includes(t.priority)) o.priority = t.priority;
    const rep = normalizeRepeat(t.repeat); if (rep !== 'none') o.repeat = rep;
    if (typeof t.area === 'string' && t.area.trim()) o.area = t.area.trim().slice(0, 24);
    if (typeof t.areaId === 'string' && SAFE_ID_RE.test(t.areaId)) o.areaId = t.areaId;
    if (t.completedAt && isFinite(+t.completedAt)) o.completedAt = +t.completedAt;
    if (t.deadlineDone) o.deadlineDone = true;
    return o;
  });
  const sE = new Set();
  s.events = (Array.isArray(s.events) ? s.events : []).filter(e => e && typeof e === 'object' && !Array.isArray(e)).slice(0, 500).map(e => {
    const o = {
      id: normId(sE, e.id), title: safeText(e.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Event',
      day: clamp(Math.round(+e.day || 0), 0, 6), start: clamp(Math.round((+e.start || 9) * 4) / 4, 6, 22.75),
      dur: clamp(Math.round((+e.dur || 1) * 4) / 4, 0.25, 17), hot: !!e.hot
    };
    if (isDateKeyStr(e.date)) o.date = e.date;
    if (typeof e.area === 'string' && e.area.trim()) o.area = e.area.trim().slice(0, 24);
    if (typeof e.areaId === 'string' && SAFE_ID_RE.test(e.areaId)) o.areaId = e.areaId;
    const rep = normalizeRepeat(e.repeat); if (rep !== 'none') o.repeat = rep;
    return o;
  });
  const sH = new Set();
  s.habits = (Array.isArray(s.habits) ? s.habits : []).filter(h => h && typeof h === 'object' && !Array.isArray(h)).slice(0, 60).map(h => {
    const o = { id: normId(sH, h.id), name: safeText(h.name).replace(/\s+/g, ' ').trim().slice(0, 80) || 'Habit' };
    if (typeof h.area === 'string' && h.area.trim()) o.area = h.area.trim().slice(0, 24);
    if (typeof h.areaId === 'string' && SAFE_ID_RE.test(h.areaId)) o.areaId = h.areaId;
    return o;
  });
  const sS = new Set();
  s.streaks = (Array.isArray(s.streaks) ? s.streaks : []).filter(st => st && typeof st === 'object' && !Array.isArray(st)).slice(0, 100).map(st => ({
    id: normId(sS, st.id), name: safeText(st.name).replace(/\s+/g, ' ').trim().slice(0, 80) || 'Streak',
    days: clamp(Math.round(+st.days || 0), 0, 9999), goal: clamp(Math.round(+st.goal || 21), 1, 9999), lastLogged: isDateKeyStr(st.lastLogged) ? st.lastLogged : null
  }));
  s.plan = (Array.isArray(s.plan) ? s.plan : []).filter(p => p && typeof p === 'object' && !Array.isArray(p)).slice(0, 100).map(p => ({
    t: safeText(p.t).slice(0, 10), label: safeText(p.label).slice(0, 20), title: safeText(p.title).replace(/\s+/g, ' ').trim().slice(0, 160) || 'Session', done: !!p.done
  }));
  s.top3 = (Array.isArray(s.top3) ? s.top3 : []).filter(x => x && typeof x === 'object' && !Array.isArray(x)).slice(0, 3).map(x => ({
    text: safeText(x.text).replace(/\s+/g, ' ').trim().slice(0, 200), done: !!x.done
  })).filter(x => x.text);
  s.journal = (Array.isArray(s.journal) ? s.journal : []).filter(j => j && typeof j === 'object' && !Array.isArray(j)).slice(0, 500).map(j => ({
    key: isDateKeyStr(j.key) ? j.key : '', date: safeText(j.date).slice(0, 40), text: safeText(j.text).slice(0, 2000)
  })).filter(j => j.text.trim());
  const sP = new Set();
  s.projects = (Array.isArray(s.projects) ? s.projects : []).filter(p => p && typeof p === 'object' && !Array.isArray(p)).slice(0, 100).map(p => ({
    id: normId(sP, p.id), title: safeText(p.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Untitled',
    kind: ['event', 'syllabus', 'doc'].includes(p.kind) ? p.kind : 'doc', due: isDateKeyStr(p.due) ? p.due : null,
    source: safeText(p.source).slice(0, 120), createdAt: +p.createdAt || Date.now(),
    items: (Array.isArray(p.items) ? p.items : []).filter(it => it && typeof it === 'object' && !Array.isArray(it)).slice(0, 500).map(it => {
      const o = { id: safeId(it.id), text: safeText(it.text).replace(/\s+/g, ' ').trim().slice(0, 300), done: !!it.done };
      if (isDateKeyStr(it.date)) o.date = it.date;
      return o;
    }).filter(it => it.text)
  }));
  if (!s.reviews || typeof s.reviews !== 'object' || Array.isArray(s.reviews)) s.reviews = {};
  Object.keys(s.reviews).slice(0, 500).forEach(k => { if (!s.reviews[k] || typeof s.reviews[k] !== 'object') delete s.reviews[k]; });
  s.lastBackup = isDateKeyStr(s.lastBackup) ? s.lastBackup : null;
  s.backupSnooze = isDateKeyStr(s.backupSnooze) ? s.backupSnooze : null;
  const notif = {};
  Object.keys(s.notified && typeof s.notified === 'object' && !Array.isArray(s.notified) ? s.notified : {}).slice(0, 500).forEach(k => { const v = +s.notified[k]; if (isFinite(v)) notif[k] = v; });
  s.notified = notif;
  s.theme = s.theme === 'light' ? 'light' : 'dark';
  s.palette = PALETTE_IDS.includes(s.palette) ? s.palette : 'ember';
  const cc = s.customColors && typeof s.customColors === 'object' && !Array.isArray(s.customColors) ? s.customColors : {};
  s.customColors = {
    accent: normHexColor(cc.accent) || DEFAULT_CUSTOM.accent,
    accent2: normHexColor(cc.accent2) || DEFAULT_CUSTOM.accent2,
    bg: normHexColor(cc.bg) || DEFAULT_CUSTOM.bg
  };
  s.backgroundImage = normBackgroundImage(s.backgroundImage);
  s.remindersOn = !!s.remindersOn;
  return s;
}

function hydrateState(saved, hadSaved) {
  const base = defaultState();
  const s = Object.assign({}, base, saved);
  if (!Array.isArray(s.visibleCards)) s.visibleCards = ALL_CARDS.slice();
  s.onboarded = (hadSaved && saved.onboarded !== false);
  s.reading = Object.assign({}, base.reading, saved.reading || {});
  s.y2027 = Object.assign({}, base.y2027, saved.y2027 || {});
  if (!Array.isArray(s.y2027.goals)) s.y2027.goals = base.y2027.goals;
  if (!Array.isArray(s.y2027.quarters) || s.y2027.quarters.length !== 4) s.y2027.quarters = base.y2027.quarters;
  if (Array.isArray(s.wheel)) ensureWheelIds(s.wheel);
  if (!Array.isArray(s.events)) s.events = base.events;
  if (!Array.isArray(s.habits)) s.habits = base.habits;
  if (!Array.isArray(s.streaks)) s.streaks = base.streaks;
  if (!Array.isArray(s.todos)) s.todos = base.todos;
  if (!Array.isArray(s.journal)) s.journal = base.journal;
  if (!Array.isArray(s.top3)) s.top3 = base.top3;
  if (!Array.isArray(s.plan)) s.plan = base.plan;
  if (!Array.isArray(s.wheel) || s.wheel.length !== 8) s.wheel = base.wheel;
  if (!Array.isArray(s.projects)) s.projects = [];
  if (typeof s.profilePin !== 'string') s.profilePin = '';
  s.squads = (typeof normalizeSquads === 'function') ? normalizeSquads(s.squads) : (Array.isArray(s.squads) ? s.squads : []);
  s.sessions = (typeof normalizeSessions === 'function') ? normalizeSessions(s.sessions) : (Array.isArray(s.sessions) ? s.sessions : []);
  if (!s.reviews || typeof s.reviews !== 'object' || Array.isArray(s.reviews)) s.reviews = {};
  if (typeof s.lastBackup !== 'string') s.lastBackup = null;
  if (typeof s.backupSnooze !== 'string') s.backupSnooze = null;
  s.theme = s.theme === 'light' ? 'light' : 'dark';
  s.remindersOn = !!s.remindersOn;
  if (!s.notified || typeof s.notified !== 'object' || Array.isArray(s.notified)) s.notified = {};
  return sanitizeStateData(s);
}
function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(KEY);
    const hadSaved = !!raw;
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
    const saved = migrate(stripDangerousKeys(parsed));
    const s = hydrateState(saved, hadSaved);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
    return s;
  } catch (e) { return base; }
}

/* ---------- backup: export / import ---------- */
function exportState() {
  const data = Object.assign({}, state, { schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString() });
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner-backup-${dateKey(TODAY)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('Backup downloaded. Keep it somewhere safe.');
    return true;
  } catch (e) { toast('Could not export. Your browser blocked the download.'); return false; }
}
function doExport() {
  if (!exportState()) return;
  state.lastBackup = dateKey(TODAY);
  state.backupSnooze = null;
  save();
  if (currentView === 'today') renderToday();
}
function hasPlannerData() {
  const s = state;
  const dayHas = Object.values(s.days || {}).some(d => d && ((d.water || 0) > 0 || (d.sleep || 0) > 0 || (d.move || 0) > 0 || d.mood != null || (Array.isArray(d.habitsDone) && d.habitsDone.length)));
  return dayHas || ['todos', 'habits', 'plan', 'top3', 'events', 'projects', 'journal', 'streaks'].some(k => Array.isArray(s[k]) && s[k].length > 0);
}
function backupBarHtml() {
  if (!hasPlannerData()) return '';
  const todayKey = dateKey(TODAY);
  if (state.backupSnooze && todayKey < state.backupSnooze) return '';
  let need = !state.lastBackup;
  if (!need) {
    const last = parseKey(state.lastBackup);
    if (isNaN(last.getTime())) need = true;
    else need = (TODAY - last) / 86400000 >= 7;
  }
  if (!need) return '';
  const msg = state.lastBackup
    ? `Your last backup was on <b>${esc(longDate(parseKey(state.lastBackup)))}</b>. Back up again to keep your planner safe.`
    : 'You have no backup yet. Your planner lives only in this browser.';
  return `<div class="backup-bar">
    <span>${msg}</span>
    <button class="btn btn--accent backup-btn" type="button" data-action="backup-now">Back up now</button>
    <button class="backup-x" type="button" data-action="backup-snooze" title="Remind me in 3 days" aria-label="Remind me in 3 days">Not now</button>
  </div>`;
}
function validateImportState(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, error: 'The file is not a planner backup.' };
  if (hasDangerousKeys(obj)) return { ok: false, error: 'The file has unsafe field names.' };
  const known = ['name', 'days', 'todos', 'habits', 'plan', 'top3', 'events', 'journal', 'streaks', 'wheel', 'y2027', 'reading', 'reviews', 'visibleCards', 'brainDump', 'brainChips', 'waterGoal', 'sleepGoal', 'moveGoal', 'projects', 'squads', 'sessions', 'profilePin', 'waterWeek', 'sleepWeek', 'moveWeek', 'theme', 'palette', 'customColors', 'backgroundImage', 'remindersOn', 'notified', 'onboarded', 'lastBackup', 'backupSnooze', 'schemaVersion'];
  if (!known.some(k => k in obj)) return { ok: false, error: 'No planner fields found in this file.' };
  for (const k of ['waterGoal', 'sleepGoal', 'moveGoal']) {
    if (k in obj && (typeof obj[k] !== 'number' || !isFinite(obj[k]))) return { ok: false, error: `"${k}" must be a number.` };
  }
  for (const k of ['brainDump', 'profilePin']) {
    if (k in obj && typeof obj[k] !== 'string') return { ok: false, error: `"${k}" must be text.` };
  }
  if ('theme' in obj && obj.theme !== 'light' && obj.theme !== 'dark') return { ok: false, error: '"theme" must be light or dark.' };
  if ('palette' in obj && !PALETTE_IDS.includes(obj.palette)) return { ok: false, error: '"palette" is not a known colour theme.' };
  if ('customColors' in obj) {
    const cc = obj.customColors;
    if (!cc || typeof cc !== 'object' || Array.isArray(cc)) return { ok: false, error: '"customColors" has the wrong shape.' };
    for (const k of ['accent', 'accent2', 'bg']) {
      if (k in cc && !normHexColor(cc[k])) return { ok: false, error: `"customColors.${k}" must be a hex colour.` };
    }
  }
  if ('backgroundImage' in obj && typeof obj.backgroundImage !== 'string') return { ok: false, error: '"backgroundImage" must be text.' };
  if ('notified' in obj && (!obj.notified || typeof obj.notified !== 'object' || Array.isArray(obj.notified))) return { ok: false, error: '"notified" has the wrong shape.' };
  if ('schemaVersion' in obj && (typeof obj.schemaVersion !== 'number' || !isFinite(obj.schemaVersion) || obj.schemaVersion < 1)) return { ok: false, error: 'schemaVersion is not valid.' };
  for (const k of ['todos', 'habits', 'plan', 'top3', 'events', 'journal', 'streaks', 'projects', 'brainChips', 'squads', 'sessions']) {
    if (k in obj && !Array.isArray(obj[k])) return { ok: false, error: `"${k}" must be a list.` };
  }
  if ('days' in obj && (!obj.days || typeof obj.days !== 'object' || Array.isArray(obj.days))) return { ok: false, error: '"days" must be an object keyed by date.' };
  if ('wheel' in obj && (!Array.isArray(obj.wheel) || obj.wheel.length !== 8 || obj.wheel.some(w => !w || typeof w !== 'object'))) return { ok: false, error: '"wheel" must have 8 areas.' };
  if ('y2027' in obj && (!obj.y2027 || typeof obj.y2027 !== 'object' || Array.isArray(obj.y2027))) return { ok: false, error: '"y2027" has the wrong shape.' };
  if ('reading' in obj && (!obj.reading || typeof obj.reading !== 'object' || Array.isArray(obj.reading))) return { ok: false, error: '"reading" has the wrong shape.' };
  if ('reviews' in obj && (!obj.reviews || typeof obj.reviews !== 'object' || Array.isArray(obj.reviews))) return { ok: false, error: '"reviews" has the wrong shape.' };
  if ('visibleCards' in obj && !Array.isArray(obj.visibleCards)) return { ok: false, error: '"visibleCards" must be a list.' };
  if ('name' in obj && typeof obj.name !== 'string') return { ok: false, error: '"name" must be text.' };
  return { ok: true };
}
function closeImportOverlay() {
  const o = $('#importOverlay');
  if (o) { o.hidden = true; o.innerHTML = ''; }
}
function showImportConfirm(parsed, fileName) {
  const overlay = $('#importOverlay');
  if (!overlay) return;
  const n = v => Array.isArray(v) ? v.length : 0;
  const dayN = parsed.days && typeof parsed.days === 'object' ? Object.keys(parsed.days).length : 0;
  const version = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 'old (no version)';
  overlay.innerHTML = `
    <div class="onboard-box event-box">
      <h2>Import this backup?</h2>
      <p><b>${esc(fileName || 'backup.json')}</b> has the name <b>${esc(parsed.name || '—')}</b>, ${n(parsed.todos)} tasks, ${n(parsed.habits)} habits and ${dayN} logged days. Schema: ${esc(String(version))}.</p>
      <p class="import-warn">This replaces all planner data in this browser. Export first if you want to keep your current data.</p>
      <div class="onboard-actions">
        <button class="btn btn--ghost" type="button" id="importCancel">Cancel</button>
        <button class="btn btn--accent" type="button" id="importConfirm">Import and replace</button>
      </div>
    </div>`;
  overlay.hidden = false;
  $('#importCancel').onclick = closeImportOverlay;
  $('#importConfirm').onclick = () => { closeImportOverlay(); applyImportedState(parsed); };
}
function applyImportedState(parsed) {
  const migrated = migrate(parsed);
  const s = hydrateState(migrated, true);
  s.onboarded = true;
  state = s;
  weekOffset = 0; weekScroll = null; planFormOpen = false; waterPrev = null; movePrev = null; goalForm = null; eventForm = null; reviewOpenKey = null;
  renderEventForm();
  save(); syncName(); applyTheme(); closeOnboarding(); closeImportOverlay();
  renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs(); renderSquad();
  toast('Backup imported.');
}
function handleImportText(text, fileName) {
  if (String(text || '').length > 5 * 1024 * 1024) { toast('That backup file is too large.'); return; }
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { toast('That file is not valid JSON.'); return; }
  const check = validateImportState(parsed);
  if (!check.ok) { toast('Import failed: ' + esc(check.error)); return; }
  showImportConfirm(parsed, fileName);
}

let state = loadState();
let weekOffset = 0;
let weekScroll = null;
let currentView = 'today';
let planFormOpen = false;
let waterPrev = null;
let movePrev = null;
let goalForm = null;
let eventForm = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; /* storage full or blocked */ }
}

/* ---------- toast ---------- */
let toastTimer = null;
function toast(html, actionLabel, actionFn, ms = 4600) {
  const t = $('#toast');
  t.innerHTML = `<span>${html}</span>` + (actionLabel ? `<button type="button" id="toastBtn">${esc(actionLabel)}</button>` : '');
  t.hidden = false;
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  if (actionLabel) {
    $('#toastBtn').onclick = () => { t.hidden = true; clearTimeout(toastTimer); if (actionFn) actionFn(); };
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

/* ---------- shared chart bits ---------- */
let gradSeq = 0;
function ringSvg(pct, size, stroke, trackColor = 'rgba(20,8,4,.35)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - clamp(pct, 0, 100) / 100);
  const id = 'ringGrad' + (++gradSeq);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style="stop-color:var(--accent-3)"/><stop offset=".5" style="stop-color:var(--accent-2)"/><stop offset="1" style="stop-color:var(--accent)"/>
    </linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${trackColor}" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"
      transform="rotate(-90 ${size / 2} ${size / 2})" style="filter:drop-shadow(0 0 6px rgba(255,120,45,.55))"/>
  </svg>`;
}

function waterGlass(count, goal, animPrev) {
  const ratio = clamp(count / goal, 0, 1);
  const top = 86 - ratio * 70;
  const prevRatio = animPrev == null ? ratio : clamp(animPrev / goal, 0, 1);
  const oldTop = 86 - prevRatio * 70;
  const changed = animPrev != null && animPrev !== count;
  const rising = changed && count > animPrev;
  const levelCls = changed ? ' class="water-rise"' : '';
  const levelStyle = changed ? ` style="--rise:${(oldTop - top).toFixed(1)}px"` : '';
  const drops = rising ? `
      <ellipse class="ripple" cx="35" cy="${top.toFixed(1)}" rx="11" ry="2.4"/>
      <path class="drop d1" d="M27 4 c-2.4 3.4 -3.6 5.4 -3.6 6.8 a3.6 3.6 0 0 0 7.2 0 c0 -1.4 -1.2 -3.4 -3.6 -6.8z" style="--fall:${(top - 12).toFixed(1)}px"/>
      <path class="drop d2" d="M36 0 c-2.4 3.4 -3.6 5.4 -3.6 6.8 a3.6 3.6 0 0 0 7.2 0 c0 -1.4 -1.2 -3.4 -3.6 -6.8z" style="--fall:${(top - 8).toFixed(1)}px"/>
      <path class="drop d3" d="M44 5 c-2 2.8 -3 4.4 -3 5.6 a3 3 0 0 0 6 0 c0 -1.2 -1 -2.8 -3 -5.6z" style="--fall:${(top - 13).toFixed(1)}px"/>` : '';
  return `<svg width="70" height="96" viewBox="0 0 70 96" aria-hidden="true">
    <defs>
      <clipPath id="glassClip"><path d="M13 8 H57 L50.5 86 Q50 90.5 45.5 90.5 H24.5 Q20 90.5 19.5 86 Z"/></clipPath>
      <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--accent-2)"/><stop offset=".55" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--accent)"/>
      </linearGradient>
    </defs>
    <path d="M13 8 H57 L50.5 86 Q50 90.5 45.5 90.5 H24.5 Q20 90.5 19.5 86 Z" fill="rgba(255,235,220,.06)" stroke="rgba(255,220,200,.55)" stroke-width="2" stroke-linejoin="round"/>
    <g clip-path="url(#glassClip)">
      <g${levelCls}${levelStyle}>
        <rect x="0" y="${top.toFixed(1)}" width="70" height="96" fill="url(#waterGrad)"/>
        <rect x="0" y="${top.toFixed(1)}" width="70" height="3" fill="rgba(255,228,180,.85)" opacity=".8"/>
      </g>
      <rect x="25" y="14" width="5" height="64" rx="2.5" fill="rgba(255,255,255,.18)" transform="rotate(7 27 40)"/>
      ${drops}
    </g>
    <path d="M13 8 H57" stroke="rgba(255,225,210,.8)" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

function bicepArm(move, goal, animPrev) {
  const g = Math.max(1, +goal || 1);
  const ratio = clamp(move / g, 0, 1);
  const prevRatio = animPrev == null ? ratio : clamp(animPrev / g, 0, 1);
  const changed = animPrev != null && animPrev !== move;
  const rising = changed && move > animPrev;
  const armBase = 0.86 + ratio * 0.30;
  const armFrom = 0.86 + prevRatio * 0.30;
  const armOver = armBase + 0.08;
  const bicepBase = 0.72 + ratio * 0.55;
  const bicepFrom = 0.72 + prevRatio * 0.55;
  const bicepOver = bicepBase + 0.09;
  const complete = ratio >= 1;
  const cls = 'arm-svg' + (rising ? ' is-pump' : '') + (complete ? ' is-goal' : '');
  const fx = rising ? `
    <circle class="arm-ring" cx="54" cy="58" r="36"/>
    <g class="arm-sparks">
      <line class="arm-spark s1" x1="90" y1="46" x2="101" y2="40"/>
      <line class="arm-spark s2" x1="22" y1="44" x2="11" y2="38"/>
      <line class="arm-spark s3" x1="84" y1="24" x2="94" y2="14"/>
    </g>` : '';
  return `<div class="arm-wrap">
  <svg class="${cls}" viewBox="0 0 110 105" aria-hidden="true" style="--arm-scale:${armBase.toFixed(3)};--arm-from:${armFrom.toFixed(3)};--arm-over:${armOver.toFixed(3)};--bicep-scale:${bicepBase.toFixed(3)};--bicep-from:${bicepFrom.toFixed(3)};--bicep-over:${bicepOver.toFixed(3)}">
    <defs>
      <linearGradient id="armGrad" gradientUnits="userSpaceOnUse" x1="22" y1="16" x2="86" y2="92">
        <stop offset="0" style="stop-color:var(--accent-3)"/>
        <stop offset=".52" style="stop-color:var(--accent-2)"/>
        <stop offset="1" style="stop-color:var(--accent)"/>
      </linearGradient>
      <linearGradient id="armShade" gradientUnits="userSpaceOnUse" x1="50" y1="54" x2="62" y2="92">
        <stop offset="0" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".26"/>
      </linearGradient>
      <linearGradient id="bicepGrad" gradientUnits="userSpaceOnUse" x1="34" y1="45" x2="58" y2="78">
        <stop offset="0" style="stop-color:var(--accent-3)"/>
        <stop offset=".55" style="stop-color:var(--accent-2)"/>
        <stop offset="1" style="stop-color:var(--accent)"/>
      </linearGradient>
    </defs>
    <g class="arm-pose">
      <!-- Shoulder, upper arm, elbow, and forearm -->
      <path d="M16 66 C12 76 16 88 30 89 C46 90 68 90 81 87 C92 84 94 74 88 62 C83 50 76 40 71 31 L55 34 C60 44 64 56 66 64 C52 60 32 58 16 66 Z" fill="url(#armGrad)"/>
      <!-- Underside triceps & elbow depth shading -->
      <path d="M17 77 C21 86 29 88 45 89 C63 90 78 88 85 83 C90 79 91 72 87 64 C84 74 77 80 65 81 C48 82 28 81 17 77 Z" fill="url(#armShade)"/>
      <!-- Flexed bicep muscle -->
      <g class="arm-bicep">
        <path d="M27 68 C28 50 44 45 57 50 C65 54 68 62 66 69 C62 74 48 76 35 74 C29 73 27 71 27 68 Z" fill="url(#bicepGrad)"/>
        <path d="M36 56 C43 51 53 51 59 56" fill="none" stroke="rgba(255,255,255,.36)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M31 71 C41 75 55 75 64 70" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Elbow crease & forearm muscle definition -->
      <path d="M63 60 C66 64 67 69 64 73" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M72 41 C77 50 82 60 84 69" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M20 71 C19 77 22 82 28 84" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Clenched fist & thumb -->
      <path d="M54 36 C46 34 42 27 45 20 C48 14 57 12 65 15 C72 17 75 24 72 32 C70 36 63 38 54 36 Z" fill="url(#armGrad)"/>
      <path d="M50 18 C55 15 62 15 66 18" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M49 23 C53 21 60 21 65 24" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M48 28 C52 26 58 27 62 29" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M55 34 C58 30 64 29 68 32" fill="none" stroke="rgba(0,0,0,.24)" stroke-width="2" stroke-linecap="round"/>
      ${fx}
    </g>
  </svg>
</div>`;
}

function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ============================================================
   TODAY VIEW
   ============================================================ */
function renderToday(focusSel) {
  const s = state, t = TODAY, d = DOW_IDX;
  const now = new Date();
  const dayPct = Math.round(((now.getHours() * 60 + now.getMinutes()) / 1440) * 100);
  const daysInMonth = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  const monthPct = Math.round((t.getDate() / daysInMonth) * 100);
  const planDone = s.plan.filter(p => p.done).length;
  const planPct = s.plan.length ? Math.round((planDone / s.plan.length) * 100) : 0;
  const firstOpen = s.plan.findIndex(p => !p.done);
  const topDone = s.top3.filter(x => x.done).length;
  const topPct = s.top3.length ? Math.round((topDone / s.top3.length) * 100) : 0;
  const wkDates = weekDates(t);
  const td = getDay(t) || emptyDay();
  const habitIds = new Set(s.habits.map(h => h.id));
  const doneToday = (td.habitsDone || []).filter(id => habitIds.has(id));
  const water = td.water || 0, sleep = td.sleep || 0, move = td.move || 0, moodIdx = td.mood;
  const sleepSeries = wkDates.map(dt => { const e = getDay(dt); return e && e.sleep > 0 ? e.sleep : 0; });
  const moveSeries = wkDates.map(dt => { const e = getDay(dt); return e && e.move > 0 ? e.move : 0; });
  const sleepLogged = sleepSeries.filter(v => v > 0);
  const habitDone = doneToday.length;
  const avgSleep = sleepLogged.length ? avg(sleepLogged) : 0;
  const movePct = Math.round(clamp(move / s.moveGoal, 0, 1) * 100);
  const moveDays = moveSeries.filter(m => m >= s.moveGoal && m > 0).length;
  const readGoal = Math.max(1, +s.reading.goal || 20);
  const pages = clamp(Math.round(+td.read || 0), 0, readGoal);
  const readPct = Math.round((pages / readGoal) * 100);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const waterAnim = waterPrev;
  waterPrev = null;
  const moveAnim = movePrev;
  movePrev = null;
  const openTodos = s.todos.filter(x => !x.done).length;
  const doneTodos = s.todos.filter(x => x.done).length;
  const mood = MOODS[moodIdx] || MOODS[3];
  const word = (s.y2027.word || '').trim() || '—';
  const dl = daysLeftToYear();

  const nowRow = `<li class="plan-now" aria-label="Current time"><span class="plan-time">${fmtClock(now)}</span><span class="plan-now-line"><i></i></span><em>now</em></li>`;
  let nowPlaced = false;
  const planHtml = s.plan.map((p, i) => {
    let out = '';
    const min = parseTimeLabel(p.label);
    if (!nowPlaced && nowMin < min) { out += nowRow; nowPlaced = true; }
    out += `
    <li class="plan-item ${p.done ? 'is-done' : ''} ${i === firstOpen ? 'is-now' : ''}" data-action="plan" data-i="${i}" title="Tap to mark ${p.done ? 'not done' : 'done'}">
      <span class="plan-time">${esc(p.label)}</span>
      <span class="plan-title editable" contenteditable="true" data-edit="plan" data-i="${i}">${esc(p.title)}</span>
      <button class="icon-ghost plan-del" data-action="plan-del" data-i="${i}" aria-label="Delete session" title="Delete session">${icon('trash')}</button>
      <span class="plan-tick">${icon('check')}</span>
    </li>`;
    return out;
  }).join('') + (nowPlaced ? '' : nowRow);

  const planAddForm = planFormOpen ? `
    <div class="plan-add">
      <input id="planTime" class="field" type="time" value="${nextPlanTime()}" aria-label="Session time" />
      <input id="planTitle" class="field" type="text" placeholder="Session name..." autocomplete="off" />
      <button class="step step--accent" data-action="plan-add" aria-label="Add session">${icon('plus')}</button>
    </div>` : '';

  const habitsHtml = s.habits.map(h => {
    const wk = wkDates.map((dt, i) => { const e = getDay(dt); return `<i class="${e && e.habitsDone.includes(h.id) ? 'on' : ''} ${i === d ? 'today' : ''}"></i>`; }).join('');
    const st = habitStreak(h.id);
    return `
    <li class="habit-row ${doneToday.includes(h.id) ? 'is-done' : ''}" data-action="habit" data-id="${h.id}">
      <span class="habit-check">${icon('check')}</span>
      <span class="habit-name editable" contenteditable="true" data-edit="habit" data-id="${h.id}">${esc(h.name)}</span>
      ${areaLabel(h) ? `<span class="area-tag" title="Wheel area">${esc(areaLabel(h))}</span>` : ''}
      <span class="habit-week">${wk}</span>
      <span class="habit-streak ${st ? '' : 'zero'}">${st ? st + 'd' : '—'}</span>
      <button class="icon-ghost habit-del" data-action="habit-del" data-id="${h.id}" aria-label="Delete habit" title="Delete habit">${icon('trash')}</button>
    </li>`;
  }).join('') || `<li class="todo-empty">No habits yet. Add one below.</li>`;

  const slo = sleepLogged.length ? Math.max(0, Math.min(...sleepLogged) - 1.5) : 0;
  const shi = sleepLogged.length ? Math.max(Math.max(...sleepLogged) + 1, slo + 2.5) : 3;
  const sleepBars = sleepSeries.map((v, i) => {
    const hgt = v > 0 ? Math.round(clamp((v - slo) / (shi - slo), 0.08, 1) * 100) : 4;
    return `
    <div class="sb ${i === d ? 'is-today' : ''}" title="${WEEK_LETTERS[i]} · ${v > 0 ? v.toFixed(1) + 'h' : 'No entry'}">
      <i style="height:${hgt}%"></i>
      <span>${WEEK_LETTERS[i]}</span>
    </div>`;
  }).join('');

  const waterDots = Array.from({ length: s.waterGoal }, (_, i) => `<i class="${i < water ? 'on' : ''}"></i>`).join('');

  const todosHtml = s.todos.length ? s.todos.map(x => todoRowHtml(x)).join('') : `<li class="todo-empty">Nothing on the list. Add one small thing below.</li>`;

  const streaksHtml = s.streaks.length ? s.streaks.map(st => {
    const logged = st.lastLogged === dateKey(t);
    const pct = clamp(Math.round((st.days / Math.max(1, st.goal)) * 100), 0, 100);
    return `<li class="streak-row ${logged ? 'is-logged' : ''}">
      <div class="streak-days">${st.days}</div>
      <div class="streak-meta">
        <div class="streak-name editable" contenteditable="true" data-edit="streak" data-id="${st.id}">${esc(st.name)}</div>
        <div class="streak-sub">${logged ? 'Logged today — keep going' : `Goal ${st.goal} days · ${pct}%`}</div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="streak-ctl">
          <button class="streak-log" data-action="streak" data-id="${st.id}" ${logged ? 'disabled' : ''}>${logged ? 'Logged ✓' : 'Log today'}</button>
          <button class="step step--sm" data-action="streak-minus" data-id="${st.id}" aria-label="One day less" ${st.days <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
          <button class="step step--sm" data-action="streak-plus" data-id="${st.id}" aria-label="One day more" ${st.days >= 9999 ? 'disabled' : ''}>${icon('plus')}</button>
          <button class="icon-ghost streak-del" data-action="streak-del" data-id="${st.id}" aria-label="Delete streak" title="Delete streak">${icon('trash')}</button>
        </div>
      </div>
    </li>`;
  }).join('') : `<li class="todo-empty">No streaks yet. Add one to start a chain.</li>`;

  const journalHtml = s.journal.slice(0, 6).map(j => {
    const dateText = j.key ? longDate(parseKey(j.key)) : (j.date || '');
    return `<li><time>${esc(dateText)}</time><span class="editable" contenteditable="true" data-edit="journal" data-id="${esc(j.key || '')}">${esc(j.text)}</span></li>`;
  }).join('') || `<li class="todo-empty">No lines yet. Write the first one above.</li>`;

  const goalsMini = s.y2027.goals.slice(0, 2).map(g => {
    const pct = g.goal ? clamp(Math.round((g.value / g.goal) * 100), 0, 100) : 0;
    return `<li><span class="g-box">
        <div class="g-row"><span>${esc(g.title)}</span><span class="g-val">${esc(goalPairText(g))}</span></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
      </span></li>`;
  }).join('') || `<li class="todo-empty">No goals yet.</li>`;

  const focusTasks = focusNowTasks();
  const focusHtml = focusTasks.length ? `
  <section class="focus-strip" aria-label="Focus now">
    <div class="focus-lead">
      <span class="chip">${icon('target')}</span>
      <div class="fl-text"><b>Focus now</b><span>${focusTasks.length} task${focusTasks.length === 1 ? '' : 's'} to handle first</span></div>
    </div>
    <ul class="focus-list">
      ${focusTasks.map(t => `<li class="focus-task"><span class="focus-txt">${esc(t.text)}</span>${focusReasonTags(t)}</li>`).join('')}
    </ul>
    <button class="btn btn--accent focus-copy" type="button" data-action="focus-copy">Copy to Top 3</button>
  </section>` : '';

  const html = `
  ${backupBarHtml()}
  ${focusHtml}
  ${TODAY.getDay() === 0 ? `<div class="wkrev-today">${reviewCardHtml()}</div>` : ''}
  <div class="bento">
    <!-- HERO -->
    <section class="card card--hero a-hero" data-card="hero">
      <div class="hero-top">
        <div>
          <div class="hero-date"><span class="m">${MON[t.getMonth()]}</span><span class="d">${pad(t.getDate())}</span></div>
          <div class="hero-greet">${greeting()}, <span class="hero-name editable" contenteditable="true" data-edit="name" title="Click to change your name">${esc(s.name || 'friend')}</span>.</div>
          <div class="hero-sub">Make today a good one.</div>
        </div>
        <div class="hero-ring">
          ${ringSvg(dayPct, 104, 8)}
          <div class="ring-in"><b>${dayPct}<em>%</em></b><small>today</small></div>
        </div>
      </div>
      <div class="hero-foot" title="${t.getDate()} of ${daysInMonth} days of ${MON_FULL[t.getMonth()]} are done">
        <span class="month">${MON_FULL[t.getMonth()]} ${t.getFullYear()}</span>
        <div class="progress"><i style="width:${monthPct}%"></i></div>
        <span class="pct">${monthPct}%</span>
      </div>
    </section>

    <!-- BRAIN DUMP -->
    <section class="card card--brain a-brain" data-card="brain">
      <div class="card-head">
        <span class="chip">${icon('sparkle')}</span>
        <span class="card-title">Clear your head</span>
        <span class="head-note">one thought per line</span>
      </div>
      <div class="brain-box">
        <textarea id="brainDump" class="field" placeholder="dump it all here...">${esc(s.brainDump)}</textarea>
      </div>
      <div class="brain-foot">
        <button class="brain-mic" data-action="brain-mic" id="brainMic" title="Voice input" aria-label="Voice input">${icon('mic')}</button>
        ${s.brainChips.map(c => `<button class="pill" data-action="brain-chip" data-text="${esc(c)}">+ ${esc(c)}</button>`).join('')}
        <button class="btn" data-action="brain-sort">Sort it ${icon('arrow')}</button>
      </div>
    </section>

    <!-- TOP 3 -->
    <section class="card card--top3 a-top3" data-card="top3">
      <div class="card-head">
        <span class="chip">${icon('target')}</span>
        <span class="card-title">Top 3</span>
        <span class="head-note"><b>${topDone}</b>/${s.top3.length}</span>
      </div>
      <ul class="top3-list">
        ${s.top3.map((x, i) => `
          <li class="${x.done ? 'is-done' : ''}">
            <button class="idx" data-action="top3" data-i="${i}" title="Mark ${x.done ? 'open' : 'done'}">${pad(i + 1)}</button>
            <span class="txt editable" contenteditable="true" data-edit="top3" data-i="${i}">${esc(x.text)}</span>
            <button class="icon-ghost top3-del" data-action="top3-del" data-i="${i}" aria-label="Remove priority" title="Remove">${icon('trash')}</button>
            <button class="tick" data-action="top3" data-i="${i}" aria-label="Mark ${x.done ? 'open' : 'done'}">${icon('check')}</button>
          </li>`).join('') || `<li class="top3-empty">No priorities yet. Name what matters most.</li>`}
      </ul>
      ${s.top3.length < 3 ? `<div class="top3-add">
        <input id="top3Input" class="field" type="text" placeholder="Add priority ${s.top3.length + 1}..." autocomplete="off" />
        <button class="step step--accent" data-action="top3-add" aria-label="Add priority">${icon('plus')}</button>
      </div>` : ''}
      <div class="top3-foot">
        <div class="progress"><i style="width:${topPct}%"></i></div>
        <span>${s.top3.length >= 3 ? 'Full. Remove one to swap it.' : 'Keep it to three.'}</span>
      </div>
    </section>

    <!-- TODAY'S PLAN -->
    <section class="card card--plan a-plan" data-card="plan">
      <div class="card-head">
        <span class="chip">${icon('clock')}</span>
        <span class="card-title">Today's plan</span>
        <span class="head-note"><b>${planDone}</b> of ${s.plan.length}</span>
        <button class="icon-ghost head-btn" data-action="plan-add-toggle" title="${planFormOpen ? 'Close' : 'Add a session'}" aria-label="Add a session">${icon(planFormOpen ? 'minus' : 'plus')}</button>
      </div>
      <ul class="plan-list">${planHtml}</ul>
      ${planAddForm}
      <div class="plan-foot">
        <div class="progress"><i style="width:${planPct}%"></i></div>
        <span>${!s.plan.length ? 'No sessions yet. Add one with + above.' : planDone === s.plan.length ? 'All done — enjoy the evening.' : `${s.plan.length - planDone} left today`}</span>
      </div>
    </section>

    <!-- WATER -->
    <section class="card card--water a-water" data-card="water">
      <div class="card-head">
        <span class="chip">${icon('droplet')}</span>
        <span class="card-title">Water</span>
        <span class="head-note">${water * 250} ml</span>
      </div>
      <div class="water-body">
        ${waterGlass(water, s.waterGoal, waterAnim)}
        <div class="water-meta">
          <div class="water-count"><span class="num">${water}</span><span class="of">/${s.waterGoal}</span></div>
          <div class="water-goal-line">
            <span>GOAL</span>
            <button class="wstep" data-action="water-goal-minus" aria-label="Lower glass goal" ${s.waterGoal <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
            <b>${s.waterGoal}</b>
            <button class="wstep" data-action="water-goal-plus" aria-label="Raise glass goal" ${s.waterGoal >= 20 ? 'disabled' : ''}>${icon('plus')}</button>
          </div>
          <div class="water-dots">${waterDots}</div>
          <div class="water-ctl">
            <button class="step" data-action="water-minus" aria-label="One glass less" ${water <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
            <button class="step step--accent" data-action="water-plus" aria-label="One glass more" ${water >= s.waterGoal ? 'disabled' : ''}>${icon('plus')}</button>
          </div>
        </div>
      </div>
    </section>

    <!-- SLEEP -->
    <section class="card card--sleep a-sleep" data-card="sleep">
      <div class="card-head">
        <span class="chip">${icon('moon')}</span>
        <span class="card-title">Sleep</span>
        <span class="head-note">${sleepLogged.length ? `${sleepLogged.length} night avg` : 'this week'} <b>${avgSleep.toFixed(1)}h</b></span>
      </div>
      <div class="sleep-top">
        <div class="sleep-val"><span class="num">${sleep.toFixed(1)}</span><span class="u">h</span></div>
        <div class="sleep-btns">
          <button class="step" data-action="sleep-minus" aria-label="Half an hour less" ${sleep <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
          <button class="step step--accent" data-action="sleep-plus" aria-label="Half an hour more" ${sleep >= 12 ? 'disabled' : ''}>${icon('plus')}</button>
        </div>
      </div>
      <div class="sleep-bars">${sleepBars}</div>
    </section>

    <!-- EXERCISE -->
    <section class="card card--move a-move" data-card="move">
      <div class="card-head">
        <span class="chip">${icon('activity')}</span>
        <span class="card-title">Exercise</span>
        <span class="head-note">${moveDays} of 7 days</span>
      </div>
      <div class="move-body">
        ${bicepArm(move, s.moveGoal, moveAnim)}
        <div class="move-meta">
          <div class="move-count"><span class="num">${move}</span><span class="of">/ ${s.moveGoal} min</span></div>
          <div class="progress move-progress"><i style="width:${movePct}%"></i></div>
          <div class="goal">Goal <b style="color:var(--accent-2)">${s.moveGoal} min</b> a day. ${move >= s.moveGoal ? 'Goal hit. Nice work.' : `${s.moveGoal - move} min to go.`}</div>
          <div class="move-ctl">
            <button class="pill" data-action="move-plus" data-n="5" ${move >= 600 ? 'disabled' : ''}>${icon('plus')} 5 min</button>
            <button class="pill" data-action="move-plus" data-n="1" ${move >= 600 ? 'disabled' : ''}>${icon('plus')} 1</button>
          </div>
        </div>
      </div>
    </section>

    <!-- HABITS -->
    <section class="card a-habits" data-card="habits">
      <div class="card-head">
        <span class="chip">${icon('flame')}</span>
        <span class="card-title">Habits</span>
        <span class="head-note"><b>${habitDone}</b> of ${s.habits.length} today</span>
      </div>
      <ul class="habit-list">${habitsHtml}</ul>
      <div class="habit-add">
        <input id="habitInput" class="field" type="text" placeholder="Add a habit..." autocomplete="off" />
        <select id="habitArea" class="field area-select" aria-label="Wheel area" title="Wheel area (optional)">${areaOptions('')}</select>
        <button class="step step--accent" data-action="habit-add" aria-label="Add habit">${icon('plus')}</button>
      </div>
    </section>

    <!-- READING -->
    <section class="card card--reading a-reading" data-card="reading">
      <div class="card-head">
        <span class="chip">${icon('book')}</span>
        <span class="card-title">Reading</span>
        <span class="head-note">${s.reading.minutesWeek} min this week</span>
      </div>
      <div class="book-title editable" contenteditable="true" data-edit="read-book" title="Click to edit the book">${esc(s.reading.book)}</div>
      <div class="book-author editable" contenteditable="true" data-edit="read-author" title="Click to edit the author">${esc(s.reading.author)}</div>
      <div class="reading-val"><span class="num">${pages}</span><span class="of">/<span class="editable" contenteditable="true" data-edit="read-goal" title="Click to change your daily page goal">${s.reading.goal}</span> pages</span></div>
      <div class="progress"><i style="width:${readPct}%"></i></div>
      <div class="reading-foot" style="margin-top:12px">
        <div class="reading-ctl">
          <button class="step" data-action="read-minus" aria-label="One page less" ${pages <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
          <button class="step step--accent" data-action="read-plus" aria-label="One page more" ${pages >= readGoal ? 'disabled' : ''}>${icon('plus')}</button>
        </div>
        <span class="reading-note">${pages >= readGoal ? 'Daily pages done ✓' : `About <b>${Math.max(1, (readGoal - pages) * 2)}</b> min left`}</span>
      </div>
    </section>

    <!-- CHECK-IN -->
    <section class="card card--checkin a-checkin" data-card="checkin">
      <div class="card-head">
        <span class="chip">${icon('heart')}</span>
        <span class="card-title">Check-in</span>
        <span class="head-note">how's your energy?</span>
      </div>
      <div class="mood-row">
        ${MOODS.map((m, i) => `
          <button class="mood ${moodIdx === i ? 'is-on' : ''}" data-action="mood" data-i="${i}" title="${m.l}">
            <span class="face">${m.e}</span><span>${m.l}</span>
          </button>`).join('')}
      </div>
      <p class="checkin-note">${moodIdx === null || moodIdx === undefined ? 'Tap a face to log how you feel today.' : mood.note}</p>
    </section>

    <!-- THE LIST -->
    <section class="card card--list a-list" id="cardList" data-card="list">
      <div class="card-head">
        <span class="chip">${icon('list')}</span>
        <span class="card-title">The list</span>
        <span class="head-note">quick things</span>
      </div>
      <ul class="todo-list">${todosHtml}</ul>
      <div class="todo-add">
        <input id="todoInput" class="field" type="text" placeholder="Add a thing within the next 5 minutes..." autocomplete="off" />
        <input id="todoDue" class="field todo-date" type="date" aria-label="Due date" title="Due date (optional)" />
        <select id="todoPriority" class="field todo-prio" aria-label="Priority" title="Priority (optional)">
          <option value="">Priority</option>
          <option value="high">High</option>
          <option value="med">Med</option>
          <option value="low">Low</option>
        </select>
        <select id="todoArea" class="field todo-area" aria-label="Wheel area" title="Wheel area (optional)">${areaOptions('')}</select>
        <button class="step step--accent" data-action="todo-add" aria-label="Add todo">${icon('plus')}</button>
      </div>
      <div class="todo-foot"><span>Small things, out of your head.</span>${doneTodos ? `<button class="todo-clear" data-action="todo-clear-done" type="button">Clear ${doneTodos} done</button>` : ''}<b>${openTodos} open</b></div>
    </section>

    <!-- STREAKS -->
    <section class="card a-streaks" data-card="streaks">
      <div class="card-head">
        <span class="chip">${icon('flame')}</span>
        <span class="card-title">Streaks</span>
        <span class="head-note">don't break the chain</span>
      </div>
      <ul class="streak-list">${streaksHtml}</ul>
      <div class="streak-add">
        <input id="streakName" class="field" type="text" placeholder="New streak (e.g. Drink 2L water)" autocomplete="off" />
        <input id="streakGoal" class="field streak-goal" type="number" min="1" max="999" value="21" title="Goal days" aria-label="Goal days" />
        <button class="step step--accent" data-action="streak-add" aria-label="Add streak">${icon('plus')}</button>
      </div>
    </section>

    <!-- ONE LINE A DAY -->
    <section class="card card--oneline a-oneline" data-card="oneline">
      <div class="card-head">
        <span class="chip">${icon('pen')}</span>
        <span class="card-title">One line a day</span>
        <span class="head-note">${s.journal.length} lines</span>
      </div>
      <div class="oneline-form">
        <input id="onelineInput" class="field" type="text" placeholder="Write a line about today..." autocomplete="off" />
        <button class="btn" data-action="oneline-save">Save</button>
      </div>
      <ul class="oneline-list">${journalHtml}</ul>
    </section>

    <!-- 2027 MINI -->
    <section class="card card--y2027 a-y2027" data-card="y2027">
      <div class="card-head">
        <span class="chip">${icon('star')}</span>
        <span class="card-title">${dl.year}</span>
        <span class="head-note">word of the year</span>
      </div>
      <div class="word-line"><span class="word">${esc(word)}</span></div>
      <ul class="goal-mini">${goalsMini}</ul>
      <div class="countdown"><b>${dl.days}</b> days until ${dl.year} · open the year tab ${icon('arrow')}</div>
    </section>
    ${typeof todaySquadHtml === 'function' ? todaySquadHtml() : ''}
  </div>`;

  const view = $('#view-today');
  view.innerHTML = html;
  const visibleSet = new Set(state.visibleCards || ALL_CARDS);
  $$('[data-card]').forEach(sec => { sec.hidden = !visibleSet.has(sec.dataset.card); });
  if (focusSel) {
    const el = document.getElementById(focusSel);
    if (el) { el.focus(); try { if (el.setSelectionRange && typeof el.value === 'string' && el.type !== 'time' && el.type !== 'number') el.setSelectionRange(el.value.length, el.value.length); } catch (err) { /* input type has no text cursor */ } }
  }
}

/* ---------- today actions ---------- */
const PRIO_LABEL = { high: 'High', med: 'Med', low: 'Low' };
function todoTagHtml(t) {
  if (!t || t.done) return '';
  const tags = [];
  const todayKey = dateKey(TODAY);
  if (t.dueDate) {
    if (t.dueDate < todayKey) tags.push('<span class="todo-badge is-overdue">Overdue</span>');
    else if (t.dueDate === todayKey) tags.push('<span class="todo-badge is-today">Due today</span>');
    else {
      const dt = parseKey(t.dueDate);
      tags.push(`<span class="todo-badge is-due">${DOW_SHORT[dt.getDay()]} ${dt.getDate()} ${MON_TITLE[dt.getMonth()]}</span>`);
    }
  }
  if (t.deadline && t.dueTime) tags.push(`<span class="todo-badge is-deadline">Due ${fmtHM(t.dueTime)}</span>`);
  if (t.repeat && REPEAT_LABEL[t.repeat]) tags.push(`<span class="todo-badge is-due" title="Repeats">↻ ${REPEAT_LABEL[t.repeat]}</span>`);
  if (t.priority && PRIO_LABEL[t.priority]) tags.push(`<span class="todo-prio-tag prio-${t.priority}">${PRIO_LABEL[t.priority]}</span>`);
  if (areaLabel(t)) tags.unshift(`<span class="area-tag" title="Wheel area">${esc(areaLabel(t))}</span>`);
  return tags.join('');
}
function todoRowHtml(x) {
  return `
    <li class="todo-row ${x.done ? 'is-done' : ''}">
      <button class="todo-check" data-action="todo-toggle" data-id="${x.id}" aria-label="Toggle todo">${icon('check')}</button>
      <span class="todo-txt editable" contenteditable="true" data-edit="todo" data-id="${x.id}">${esc(x.text)}</span>
      <span class="todo-tags">${todoTagHtml(x)}</span>
      <button class="todo-edit" data-action="todo-edit" data-id="${x.id}" aria-label="Edit task" title="Edit task">${icon('pen')}</button>
      <button class="todo-del" data-action="todo-del" data-id="${x.id}" aria-label="Delete todo">${icon('trash')}</button>
    </li>`;
}
function todoUrgency(t) {
  if (!t || t.done) return -1;
  const todayKey = dateKey(TODAY);
  if (t.dueDate && t.dueDate < todayKey) return 0;
  if (t.dueDate && t.dueDate === todayKey) return 1;
  if (t.priority === 'high') return 2;
  return -1;
}
function focusNowTasks() {
  return state.todos
    .map((t, idx) => ({ t, idx, rank: todoUrgency(t) }))
    .filter(x => x.rank >= 0)
    .sort((a, b) => a.rank - b.rank || String(a.t.dueDate || '9999').localeCompare(String(b.t.dueDate || '9999')) || a.idx - b.idx)
    .slice(0, 3)
    .map(x => x.t);
}
function focusReasonTags(t) {
  const tags = [];
  const todayKey = dateKey(TODAY);
  if (t.dueDate && t.dueDate < todayKey) tags.push('<span class="todo-badge is-overdue">Overdue</span>');
  else if (t.dueDate && t.dueDate === todayKey) tags.push('<span class="todo-badge is-today">Due today</span>');
  if (t.priority === 'high') tags.push('<span class="todo-prio-tag prio-high">High</span>');
  return tags.join('');
}
function copyFocusToTop3() {
  const tasks = focusNowTasks();
  if (!tasks.length) { toast('No urgent tasks to copy.'); return; }
  const texts = tasks.map(t => t.text);
  if (state.top3.length) {
    const same = state.top3.length === texts.length && state.top3.every((x, i) => x.text === texts[i]);
    if (same) { toast('These tasks are already in Top 3.'); return; }
    if (!confirm('Replace your current Top 3 with these tasks?')) return;
  }
  state.top3 = texts.map(text => ({ text, done: false }));
  save(); renderToday();
  toast(`Copied <b>${texts.length}</b> task${texts.length === 1 ? '' : 's'} into Top 3.`);
}
function addTodo() {
  const input = $('#todoInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const due = $('#todoDue') ? $('#todoDue').value : '';
  const prio = $('#todoPriority') ? $('#todoPriority').value : '';
  const ar = resolveArea($('#todoArea') ? $('#todoArea').value : '');
  const todo = { id: uid(), text, done: false };
  if (due) todo.dueDate = due;
  if (prio) todo.priority = prio;
  if (ar) { todo.area = ar.name; todo.areaId = ar.id; }
  state.todos.push(todo);
  save(); renderToday('todoInput');
}
function addTop3() {
  const input = $('#top3Input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) { toast('Type a priority first.'); return; }
  if (state.top3.length >= 3) return;
  state.top3.push({ text, done: false });
  save(); renderToday(state.top3.length < 3 ? 'top3Input' : null);
}
function addHabit() {
  const input = $('#habitInput');
  if (!input) return;
  const name = input.value.trim();
  if (!name) { toast('Type a habit first.'); return; }
  const ar = resolveArea($('#habitArea') ? $('#habitArea').value : '');
  const habit = { id: uid(), name };
  if (ar) { habit.area = ar.name; habit.areaId = ar.id; }
  state.habits.push(habit);
  save(); renderToday('habitInput');
}
function addPlan() {
  const tm = $('#planTime'), tt = $('#planTitle');
  if (!tm || !tt) return;
  const title = tt.value.trim();
  if (!title) { toast('Give the session a name.'); tt.focus(); return; }
  if (!tm.value) { toast('Pick a time for the session.'); tm.focus(); return; }
  const [h, m] = tm.value.split(':').map(Number);
  state.plan.push({ t: pad(h) + ':' + pad(m), label: fmtTime(h + m / 60), title, done: false });
  state.plan.sort((a, b) => parseTimeLabel(a.label) - parseTimeLabel(b.label));
  planFormOpen = false;
  save(); renderToday();
}
function addStreak() {
  const nameEl = $('#streakName'), goalEl = $('#streakGoal');
  if (!nameEl) return;
  const name = nameEl.value.trim();
  if (!name) { toast('Name the streak first.'); return; }
  const goal = clamp(Math.round(Number(goalEl ? goalEl.value : 21) || 21), 1, 999);
  state.streaks.push({ id: uid(), name, days: 0, goal, lastLogged: null });
  save(); renderToday('streakName');
}
const DAY_WORD_RE = /(?:\bon\s+)?\b(today|tomorrow|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/i;
const TIME_12_RE = /(?:\b(?:at|on|@)\s+)?\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i;
const TIME_24_RE = /(?:\b(?:at|on|@)\s+)?\b(\d{1,2}):(\d{2})\b/;
function matchDayWord(text) {
  const m = String(text).match(DAY_WORD_RE);
  if (!m) return null;
  const w = m[1].toLowerCase();
  let d;
  if (w === 'today') d = TODAY;
  else if (w === 'tomorrow') d = addDays(TODAY, 1);
  else {
    const idx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(w.slice(0, 3));
    if (idx < 0) return null;
    d = addDays(TODAY, (idx - DOW_IDX + 7) % 7);
  }
  return { date: d, text: m[0] };
}
function matchTime(text) {
  const m = String(text).match(TIME_12_RE);
  if (m) {
    let h = +m[1]; const mi = +(m[2] || 0);
    const ap = m[3].toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (h > 23 || mi > 59) return null;
    return { start: h + mi / 60, text: m[0] };
  }
  const m2 = String(text).match(TIME_24_RE);
  if (m2) {
    let h = +m2[1]; const mi = +m2[2];
    if (h > 23 || mi > 59) return null;
    if (h <= 6) h += 12;
    return { start: h + mi / 60, text: m2[0] };
  }
  return null;
}
function cleanBrainTitle(str) {
  return String(str).replace(/\s+/g, ' ').replace(/^[\s,;:\-–—.!]+|[\s,;:\-–—.!]+$/g, '').trim();
}
function parseBrainLine(line) {
  const raw = String(line || '').trim();
  if (!raw) return null;
  const high = /^!\s*/.test(raw);
  const body = raw.replace(/^!\s*/, '').trim();
  if (!body) return null;
  const day = matchDayWord(body);
  const time = matchTime(body);
  let titleSrc = body;
  if (day) titleSrc = titleSrc.replace(day.text, ' ');
  if (time) titleSrc = titleSrc.replace(time.text, ' ');
  const title = cleanBrainTitle(titleSrc) || cleanBrainTitle(body);
  if (time) {
    const date = day ? day.date : TODAY;
    const start = clamp(Math.round(clamp(time.start, H0, H1 - 0.5) * 4) / 4, H0, H1 - 0.25);
    const dur = Math.min(1, +(H1 - start).toFixed(2));
    return { kind: 'event', title, date, start, dur, hot: high };
  }
  if (day) return { kind: 'todo', text: title, dueDate: dateKey(day.date), priority: high ? 'high' : null };
  return { kind: 'todo', text: title, priority: high ? 'high' : null };
}
function sortBrain() {
  const lines = (state.brainDump || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (!lines.length) { toast('Write a thought first, then press Sort it.'); return; }
  const prev = { todos: JSON.stringify(state.todos), events: JSON.stringify(state.events), brainDump: state.brainDump };
  const seen = new Set(state.todos.map(x => String(x.text || '').toLowerCase()));
  let nTodos = 0, nEvents = 0;
  lines.forEach(line => {
    const p = parseBrainLine(line);
    if (!p) return;
    if (p.kind === 'event') {
      state.events.push({ id: uid(), day: (p.date.getDay() + 6) % 7, date: dateKey(p.date), start: p.start, dur: p.dur, title: p.title, hot: p.hot });
      nEvents++;
    } else {
      const key = String(p.text || '').toLowerCase();
      if (seen.has(key)) return;
      const todo = { id: uid(), text: p.text, done: false };
      if (p.dueDate) todo.dueDate = p.dueDate;
      if (p.priority) todo.priority = p.priority;
      state.todos.push(todo);
      seen.add(key);
      nTodos++;
    }
  });
  if (!nTodos && !nEvents) { toast('Nothing new to add. Try a clearer line.'); return; }
  state.brainDump = '';
  save(); renderToday(); renderWeek();
  const bits = [];
  if (nTodos) bits.push(`<b>${nTodos}</b> task${nTodos === 1 ? '' : 's'}`);
  if (nEvents) bits.push(`<b>${nEvents}</b> week event${nEvents === 1 ? '' : 's'}`);
  toast(`Created ${bits.join(' and ')}.`, 'Undo', () => {
    state.todos = JSON.parse(prev.todos);
    state.events = JSON.parse(prev.events);
    state.brainDump = prev.brainDump;
    save(); renderToday(); renderWeek();
    toast('Sort undone.');
  }, 6500);
}
function saveOneline() {
  const input = $('#onelineInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const n = new Date();
  const key = dateKey(n);
  const existing = state.journal.find(j => j.key === key);
  if (existing) existing.text = text;
  else state.journal.unshift({ key, text });
  state.journal.sort((a, b) => String(b.key || '').localeCompare(String(a.key || '')));
  save(); renderToday('onelineInput');
  toast(`Saved for ${longDate(n)}.`);
}
function logStreak(id) {
  const st = state.streaks.find(x => x.id === id);
  if (!st || st.lastLogged === dateKey(TODAY)) return;
  st.days += 1;
  st.lastLogged = dateKey(TODAY);
  save(); renderToday();
  toast(`<b>${esc(st.name)}</b> logged — ${st.days} days in a row.`);
}
let recognizer = null;
function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Voice input is not available in this browser.'); return; }
  const mic = $('#brainMic');
  if (recognizer) { try { recognizer.stop(); } catch (e) {} recognizer = null; mic.classList.remove('is-live'); return; }
  try {
    recognizer = new SR();
    recognizer.lang = 'en-US';
    recognizer.interimResults = false;
    recognizer.onresult = ev => {
      const text = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
      if (text) {
        state.brainDump = ((state.brainDump || '').trim() ? state.brainDump.trim() + '\n' : '') + text;
        save(); renderToday();
        toast('Thought added from your voice.');
      }
    };
    recognizer.onerror = () => { toast('Could not hear anything. Try again.'); };
    recognizer.onend = () => { recognizer = null; const m = $('#brainMic'); if (m) m.classList.remove('is-live'); };
    recognizer.start();
    mic.classList.add('is-live');
  } catch (e) { toast('Voice input could not start in this browser.'); recognizer = null; }
}

function bindToday() {
  const view = $('#view-today');
  view.addEventListener('click', e => {
    if (e.target.closest('[contenteditable="true"]')) return;
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const d = DOW_IDX;
    switch (el.dataset.action) {
      case 'backup-now': doExport(); break;
      case 'squad-task': if (typeof toggleSquadTask === 'function') toggleSquadTask(el.dataset.id, el.dataset.sq); break;
      case 'gs-task': if (typeof toggleSessionTask === 'function') toggleSessionTask(el.dataset.id, el.dataset.sq); break;
      case 'backup-snooze': state.backupSnooze = dateKey(addDays(TODAY, 3)); save(); renderToday(); break;
      case 'water-plus': {
        const today = ensureDay(TODAY);
        const prev = today.water;
        today.water = clamp(today.water + 1, 0, state.waterGoal); waterPrev = prev;
        save(); renderToday(); break;
      }
      case 'water-minus': {
        const today = ensureDay(TODAY);
        const prev = today.water;
        today.water = clamp(today.water - 1, 0, state.waterGoal); waterPrev = prev;
        save(); renderToday(); break;
      }
      case 'water-goal-plus':
        state.waterGoal = clamp(state.waterGoal + 1, 1, 20); save(); renderToday(); break;
      case 'water-goal-minus':
        state.waterGoal = clamp(state.waterGoal - 1, 1, 20);
        if (ensureDay(TODAY).water > state.waterGoal) ensureDay(TODAY).water = state.waterGoal;
        save(); renderToday(); break;
      case 'sleep-plus': {
        const today = ensureDay(TODAY);
        today.sleep = clamp(+(today.sleep + 0.5).toFixed(1), 0, 12); save(); renderToday(); break;
      }
      case 'sleep-minus': {
        const today = ensureDay(TODAY);
        today.sleep = clamp(+(today.sleep - 0.5).toFixed(1), 0, 12); save(); renderToday(); break;
      }
      case 'move-plus': {
        const today = ensureDay(TODAY);
        const prev = today.move;
        today.move = clamp(today.move + (+el.dataset.n || 1), 0, 600);
        movePrev = prev;
        save(); renderToday(); break;
      }
      case 'habit': {
        const h = state.habits.find(x => x.id === el.dataset.id); if (!h) break;
        const arr = ensureDay(TODAY).habitsDone;
        const at = arr.indexOf(h.id);
        if (at >= 0) arr.splice(at, 1); else arr.push(h.id);
        save(); renderToday(); break;
      }
      case 'habit-add': addHabit(); break;
      case 'habit-del': {
        if (!confirm('Delete this habit?')) break;
        state.habits = state.habits.filter(x => x.id !== el.dataset.id);
        save(); renderToday(); break;
      }
      case 'read-plus': {
        const td = ensureDay(TODAY); const goal = Math.max(1, +state.reading.goal || 20);
        td.read = clamp(Math.round(+td.read || 0) + 1, 0, goal); save(); renderToday(); break;
      }
      case 'read-minus': {
        const td = ensureDay(TODAY); const goal = Math.max(1, +state.reading.goal || 20);
        td.read = clamp(Math.round(+td.read || 0) - 1, 0, goal); save(); renderToday(); break;
      }
      case 'mood':
        ensureDay(TODAY).mood = +el.dataset.i; save(); renderToday(); break;
      case 'top3': {
        const item = state.top3[+el.dataset.i]; if (!item) break; item.done = !item.done; save(); renderToday(); break;
      }
      case 'top3-add': addTop3(); break;
      case 'top3-del': state.top3.splice(+el.dataset.i, 1); save(); renderToday(); break;
      case 'plan': {
        const p = state.plan[+el.dataset.i]; if (!p) break; p.done = !p.done; save(); renderToday(); break;
      }
      case 'plan-add-toggle': planFormOpen = !planFormOpen; renderToday(planFormOpen ? 'planTime' : null); break;
      case 'plan-add': addPlan(); break;
      case 'plan-del': state.plan.splice(+el.dataset.i, 1); planFormOpen = false; save(); renderToday(); break;
      case 'brain-chip': {
        const txt = el.dataset.text || '';
        state.brainDump = ((state.brainDump || '').replace(/\s+$/, '') ? state.brainDump.replace(/\s+$/, '') + '\n' : '') + txt;
        save(); renderToday('brainDump'); break;
      }
      case 'brain-sort': sortBrain(); break;
      case 'brain-mic': startVoice(); break;
      case 'todo-add': addTodo(); break;
      case 'focus-copy': copyFocusToTop3(); break;
      case 'todo-toggle': {
        const t = state.todos.find(x => x.id === el.dataset.id); if (!t) break;
        t.done = !t.done;
        if (t.done) t.completedAt = Date.now(); else delete t.completedAt;
        if (t.done && t.repeat && REPEAT_LABEL[t.repeat]) {
          const baseKey = t.dueDate && isDateKeyStr(t.dueDate) ? t.dueDate : dateKey(TODAY);
          let nk = nextRepeatDate(baseKey, t.repeat);
          for (let i = 0; i < 400 && nk && nk <= dateKey(TODAY); i++) nk = nextRepeatDate(nk, t.repeat);
          if (nk && !state.todos.some(x => !x.done && x.text === t.text && x.repeat === t.repeat && x.dueDate === nk)) {
            const nt = { id: uid(), text: t.text, done: false, dueDate: nk, repeat: t.repeat };
            if (t.priority) nt.priority = t.priority;
            if (t.area) nt.area = t.area;
            if (t.areaId) nt.areaId = t.areaId;
            state.todos.push(nt);
          }
        }
        save(); renderToday(); break;
      }
      case 'todo-del': {
        state.todos = state.todos.filter(x => x.id !== el.dataset.id); save(); renderToday(); break;
      }
      case 'todo-edit': openEditTodo(el.dataset.id); break;
      case 'todo-clear-done': clearDoneTodos(); break;
      case 'streak': logStreak(el.dataset.id); break;
      case 'streak-plus': { const st = state.streaks.find(x => x.id === el.dataset.id); if (st) { st.days = clamp(st.days + 1, 0, 9999); save(); renderToday(); } break; }
      case 'streak-minus': { const st = state.streaks.find(x => x.id === el.dataset.id); if (st) { st.days = clamp(st.days - 1, 0, 9999); save(); renderToday(); } break; }
      case 'streak-add': addStreak(); break;
      case 'streak-del': {
        if (!confirm('Delete this streak?')) break;
        state.streaks = state.streaks.filter(x => x.id !== el.dataset.id);
        save(); renderToday(); break;
      }
      case 'oneline-save': saveOneline(); break;
    }
  });
  view.addEventListener('input', e => {
    if (e.target.id === 'brainDump') { state.brainDump = e.target.value; save(); }
  });
  view.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.isContentEditable) { e.preventDefault(); e.target.blur(); return; }
    if (e.target.id === 'todoInput') { e.preventDefault(); addTodo(); }
    if (e.target.id === 'onelineInput') { e.preventDefault(); saveOneline(); }
    if (e.target.id === 'top3Input') { e.preventDefault(); addTop3(); }
    if (e.target.id === 'habitInput') { e.preventDefault(); addHabit(); }
    if (e.target.id === 'planTitle') { e.preventDefault(); addPlan(); }
    if (e.target.id === 'streakName' || e.target.id === 'streakGoal') { e.preventDefault(); addStreak(); }
  });
  view.addEventListener('focusout', e => {
    const el = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (!el) return;
    const kind = el.dataset.edit;
    const txt = el.textContent.replace(/\s+/g, ' ').trim();
    let changed = false, rerender = false;
    const needText = () => { if (!txt) { rerender = true; return false; } return true; };
    if (kind === 'name') {
      if (!txt) rerender = true;
      else if (txt !== state.name) { state.name = txt.slice(0, 24); changed = true; syncName(); }
    } else if (kind === 'top3') {
      const x = state.top3[+el.dataset.i];
      if (x && needText() && x.text !== txt) { x.text = txt; changed = true; }
    } else if (kind === 'plan') {
      const p = state.plan[+el.dataset.i];
      if (p && needText() && p.title !== txt) { p.title = txt; changed = true; }
    } else if (kind === 'habit') {
      const h = state.habits.find(x => x.id === el.dataset.id);
      if (h && needText() && h.name !== txt) { h.name = txt; changed = true; }
    } else if (kind === 'streak') {
      const st = state.streaks.find(x => x.id === el.dataset.id);
      if (st && needText() && st.name !== txt) { st.name = txt; changed = true; }
    } else if (kind === 'todo') {
      const t = state.todos.find(x => x.id === el.dataset.id);
      if (t) { if (!txt) { state.todos = state.todos.filter(x => x.id !== t.id); rerender = true; } else if (t.text !== txt) { t.text = txt; changed = true; } }
    } else if (kind === 'read-book') {
      if (needText() && state.reading.book !== txt) { state.reading.book = txt; changed = true; }
    } else if (kind === 'read-author') {
      if (needText() && state.reading.author !== txt) { state.reading.author = txt; changed = true; }
    } else if (kind === 'read-goal') {
      const n = parseInt(txt, 10);
      if (n > 0) state.reading.goal = clamp(n, 1, 9999);
      if (state.reading.pages > state.reading.goal) state.reading.pages = state.reading.goal;
      changed = true; rerender = true;
    } else if (kind === 'journal') {
      const j = state.journal.find(x => x.key && x.key === el.dataset.id);
      if (j) { if (!txt) { state.journal = state.journal.filter(x => x !== j); rerender = true; } else if (j.text !== txt) { j.text = txt; changed = true; } }
    }
    if (changed) save();
    if (rerender) { save(); renderToday(); }
  });
}

/* ============================================================
   WEEK VIEW
   ============================================================ */
const H0 = 6, H1 = 23, HH = 48;
function hmDecimal(hm) {
  const parts = String(hm || '').split(':').map(Number);
  if (isNaN(parts[0]) || isNaN(parts[1])) return 0;
  return parts[0] + parts[1] / 60;
}
function fmtHM(hm) { return fmtTime(hmDecimal(hm)); }

function rangeLabel(ws) {
  const we = addDays(ws, 6);
  const m1 = MON_TITLE[ws.getMonth()], m2 = MON_TITLE[we.getMonth()];
  if (ws.getFullYear() !== we.getFullYear()) return `${m1} ${ws.getDate()}, ${ws.getFullYear()} – ${m2} ${we.getDate()}, ${we.getFullYear()}`;
  if (ws.getMonth() === we.getMonth()) return `${m1} ${ws.getDate()} – ${we.getDate()}, ${we.getFullYear()}`;
  return `${m1} ${ws.getDate()} – ${m2} ${we.getDate()}, ${we.getFullYear()}`;
}

function weekAgendaHtml(days) {
  return `<section class="card week-agenda" id="weekAgenda" aria-label="Day agenda">
    ${days.map(day => {
      const dkey = dateKey(day), isT = sameDay(day, TODAY);
      const evs = state.events.filter(ev => eventOccursOn(ev, day)).sort((a, b) => a.start - b.start);
      const dls = state.todos.filter(t => t.deadline && !t.done && t.dueDate === dkey && t.dueTime).sort((a, b) => String(a.dueTime).localeCompare(String(b.dueTime)));
      const tasks = state.todos.filter(t => !t.done && !t.deadline && t.dueDate === dkey);
      const rows = [];
      const items = [];
      evs.forEach(ev => items.push({ t: ev.start, html: `<button class="ag-row ag-ev" type="button" data-id="${ev.id}"><time>${fmtTime(ev.start)}${ev.dur >= 1 ? '–' + fmtTime(ev.start + ev.dur) : ''}</time><span class="ag-title">${esc(ev.title)}</span></button>` }));
      dls.forEach(t => items.push({ t: clamp(hmDecimal(t.dueTime), 0, 24), html: `<button class="ag-row ag-dl" type="button" data-deadline="${t.id}"><time>${fmtHM(t.dueTime)}</time><span class="ag-title">${esc(t.text)}</span></button>` }));
      items.sort((a, b) => a.t - b.t).forEach(x => rows.push(x.html));
      tasks.forEach(t => rows.push(`<button class="ag-row ag-task" type="button" data-action="agenda-task" data-id="${t.id}"><span class="ag-check">${icon('check')}</span><span class="ag-title">${esc(t.text)}</span></button>`));
      return `<div class="ag-day ${isT ? 'is-today' : ''}" data-date="${dkey}">
        <div class="ag-dayhead">
          <span class="ag-dow">${DOW_SHORT[day.getDay()]}</span><b>${day.getDate()} ${MON_TITLE[day.getMonth()]}</b>${isT ? '<em>Today</em>' : ''}
          <button class="ag-add" type="button" data-agenda-add="${dkey}" aria-label="Add event on ${DOW_SHORT[day.getDay()]} ${day.getDate()}">${icon('plus')} Add</button>
        </div>
        ${rows.length ? rows.join('') : '<div class="ag-empty">Nothing planned. Tap Add to put something here.</div>'}
      </div>`;
    }).join('')}
  </section>`;
}

function renderWeek(resetScroll) {
  const body0 = $('#weekBody');
  if (body0 && !resetScroll) weekScroll = body0.scrollTop;
  const ws = addDays(weekStart(TODAY), weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const thisWeek = weekOffset === 0;
  const d = DOW_IDX;

  const head = days.map(day => {
    const isT = sameDay(day, TODAY);
    return `<div class="wd ${isT ? 'is-today' : ''}"><div class="dow">${DOW_SHORT[day.getDay()]}</div><div class="dnum">${day.getDate()}</div></div>`;
  }).join('');

  let hours = '';
  for (let h = H0; h < H1; h++) {
    const top = (h - H0) * HH;
    hours += `<span style="top:${top}px">${h === 12 ? '12 pm' : h > 12 ? (h - 12) + ' pm' : h + ' am'}</span>`;
  }

  const cols = days.map((day, i) => {
    const dkey = dateKey(day);
    const evs = state.events.filter(ev => eventOccursOn(ev, day)).sort((a, b) => a.start - b.start).map(ev => {
      const top = (ev.start - H0) * HH + 2;
      const hgt = Math.max(26, ev.dur * HH - 4);
      const cls = ev.hot ? 'is-hot' : '';
      const compact = hgt < 44 ? ' short' : '';
      const repNote = ev.repeat && REPEAT_LABEL[ev.repeat] ? ` · repeats ${REPEAT_LABEL[ev.repeat].toLowerCase()}` : '';
      return `<button class="wev ${cls}${compact}" data-id="${ev.id}" type="button" style="top:${top}px;height:${hgt}px"       title="${esc(ev.title)} · ${fmtTime(ev.start)}${areaLabel(ev) ? ' · ' + esc(areaLabel(ev)) : ''}${repNote}">
        <b>${esc(ev.title)}</b><span>${fmtTime(ev.start)}${hgt > 40 && ev.dur >= 1 ? ' – ' + fmtTime(ev.start + ev.dur) : ''}</span>
      </button>`;
    }).join('');
    const deadlines = state.todos.filter(t => t.deadline && !t.done && t.dueDate === dkey && t.dueTime).map(t => {
      const start = clamp(hmDecimal(t.dueTime), H0, H1 - 0.25);
      const top = (start - H0) * HH + 2;
      return `<button class="wdl" type="button" data-deadline="${t.id}" style="top:${top}px" title="Deadline: ${esc(t.text)} · ${fmtTime(start)}${areaLabel(t) ? ' · ' + esc(areaLabel(t)) : ''}">
        <i></i><b>${esc(t.text)}</b><span>${fmtTime(start)}</span>
      </button>`;
    }).join('');
    return `<div class="week-col ${sameDay(day, TODAY) ? 'is-today' : ''}" data-day="${i}" data-date="${dkey}">${evs}${deadlines}</div>`;
  }).join('');

  const habitIds = new Set(state.habits.map(h => h.id));
  const dayEntries = days.map(dt => getDay(dt));
  const habitCells = dayEntries.reduce((a, e) => a + (e ? (e.habitsDone || []).filter(id => habitIds.has(id)).length : 0), 0);
  const habitCellTotal = state.habits.length * 7;
  const habitWeekPct = habitCellTotal ? Math.round((habitCells / habitCellTotal) * 100) : 0;
  const sleepVals = dayEntries.filter(e => e && e.sleep > 0).map(e => e.sleep);
  const avgSleep = sleepVals.length ? avg(sleepVals) : 0;
  const moveTotal = dayEntries.reduce((a, e) => a + (e ? (e.move || 0) : 0), 0);
  const waterVals = dayEntries.filter(e => e && e.water > 0).map(e => e.water);
  const waterAvg = waterVals.length ? avg(waterVals) : 0;

  const mini = days.map((day, i) => {
    const e = dayEntries[i];
    const done = e ? state.habits.filter(h => e.habitsDone.includes(h.id)).length : 0;
    const pct = state.habits.length ? Math.round((done / state.habits.length) * 100) : 0;
    return `<div class="mini-day"><span class="mini-ring ${done ? 'on' : ''}">${done ? pct + '%' : '·'}</span>${DOW_SHORT[day.getDay()][0]}</div>`;
  }).join('');

  const html = `
  <div class="page-head">
    <div>
      <h2>Your <em>week</em></h2>
      <p>Click an empty slot to add an event, task or deadline. Drag an event to a new slot, or tap an event or deadline to edit or delete it. On a small screen you get a simple day list. ${thisWeek ? 'Today is highlighted.' : 'You are viewing another week.'}</p>
    </div>
    <span class="spacer"></span>
    <div class="week-nav">
      <button class="icon-btn" data-wnav="prev" aria-label="Previous week">${icon('chevL')}</button>
      <span class="week-label">${rangeLabel(ws)}</span>
      <button class="icon-btn" data-wnav="next" aria-label="Next week">${icon('chevR')}</button>
      ${thisWeek ? '' : `<button class="btn btn--ghost" data-wnav="today">Back to today</button>`}
      <button class="btn btn--ghost" type="button" data-action="week-ics" title="Download events and deadlines for Google or Apple Calendar">${icon('download')} Export .ics</button>
      <button class="btn" type="button" data-action="week-add-event">${icon('plus')} Add event</button>
    </div>
  </div>

  ${weekAgendaHtml(days)}

  <div class="week-layout">
    <div class="card week-grid-card">
      <div class="week-head">
        <div class="wd" style="border-left:0"></div>${head}
      </div>
      <div class="week-body" id="weekBody">
        <div class="week-hours">${hours}</div>
        ${cols}
      </div>
    </div>

    <aside class="week-side">
      <div class="card card--weeknum">
        <div class="card-head">
          <span class="chip">${icon('flame')}</span>
          <span class="card-title">The week in numbers</span>
        </div>
        <div class="wn-num">${habitWeekPct}%</div>
        <div class="wn-label">of your habits showed up this week. Keep the streak warm.</div>
        <div class="wn-grid">
          <div><b>${avgSleep.toFixed(1)}h</b><span>SLEEP AVERAGE</span></div>
          <div><b>${moveTotal} min</b><span>EXERCISE</span></div>
          <div><b>${waterAvg.toFixed(1)}</b><span>GLASSES / DAY</span></div>
          <div><b>${state.journal.length}</b><span>JOURNAL LINES</span></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="chip">${icon('activity')}</span>
          <span class="card-title">Habit pulse</span>
          <span class="head-note">this week</span>
        </div>
        <div class="mini-week">${mini}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="chip">${icon('target')}</span>
          <span class="card-title">Focus for the week</span>
        </div>
        <ul class="week-note-list">
          ${state.top3.map(x => `<li><i></i><span style="${x.done ? 'text-decoration:line-through;opacity:.65' : ''}">${esc(x.text)}</span><b>${x.done ? 'Done' : 'Open'}</b></li>`).join('')}
          ${state.y2027.goals.slice(0, 2).map(g => `<li><i></i><span>${esc(g.title)}</span><b>${g.value}/${g.goal}</b></li>`).join('')}
        </ul>
      </div>
    </aside>
  </div>`;

  $('#view-week').innerHTML = html;
  const body = $('#weekBody');
  if (body) {
    if (resetScroll || weekScroll === null) {
      const targetH = thisWeek ? clamp(new Date().getHours() - 7, 0, 12) : 2;
      body.scrollTop = targetH * HH;
    } else {
      body.scrollTop = weekScroll;
    }
  }
}

function onEventClick(id) {
  const ev = state.events.find(e => e.id === id);
  if (!ev) return;
  const ws = addDays(weekStart(TODAY), weekOffset * 7);
  const day = ev.date ? parseKey(ev.date) : addDays(ws, ev.day);
  eventForm = {
    mode: 'edit', editId: id, kind: 'event', area: ev.areaId || ev.area || '', date: ev.date || dateKey(day),
    time: decToTime(ev.start), dur: String(ev.dur || 1), prio: '', repeat: normalizeRepeat(ev.repeat), title: ev.title || '', fromWheel: false
  };
  renderEventForm();
}

function openEditTodo(id) {
  const t = state.todos.find(x => x.id === id);
  if (!t) return;
  if (t.deadline) { onDeadlineClick(id); return; }
  eventForm = {
    mode: 'edit', editId: id, kind: 'task', area: t.areaId || t.area || '', date: t.dueDate || '', time: '',
    dur: '1', prio: t.priority || '', repeat: normalizeRepeat(t.repeat), title: t.text || '', fromWheel: false
  };
  renderEventForm();
}
function clearDoneTodos() {
  const removed = state.todos.filter(x => x.done);
  if (!removed.length) return;
  state.todos = state.todos.filter(x => !x.done);
  save(); renderToday();
  toast(`Cleared ${removed.length} finished ${removed.length === 1 ? 'task' : 'tasks'}.`, 'Undo', () => {
    state.todos = state.todos.concat(removed); save(); renderToday();
  });
}

function onDeadlineClick(id) {
  const t = state.todos.find(x => x.id === id);
  if (!t) return;
  eventForm = {
    mode: 'edit', editId: id, kind: 'deadline', area: t.areaId || t.area || '', date: t.dueDate || dateKey(TODAY),
    time: t.dueTime || '', dur: '1', prio: t.priority || '', repeat: 'none', title: t.text || '', fromWheel: false
  };
  renderEventForm();
}

function bindWeek() {
  const view = $('#view-week');
  let drag = null;
  let justDragged = false;

  view.addEventListener('click', e => {
    if (justDragged) return;
    const addBtn = e.target.closest('[data-action="week-add-event"]');
    if (addBtn) { openEventForm(''); return; }
    const icsBtn = e.target.closest('[data-action="week-ics"]');
    if (icsBtn) { downloadICS(); return; }
    const nav = e.target.closest('[data-wnav]');
    if (nav) {
      const k = nav.dataset.wnav;
      if (k === 'prev') weekOffset -= 1;
      else if (k === 'next') weekOffset += 1;
      else weekOffset = 0;
      renderWeek(true);
      return;
    }
    const agAdd = e.target.closest('[data-agenda-add]');
    if (agAdd) { openEventForm('', { date: agAdd.dataset.agendaAdd }); return; }
    const agTask = e.target.closest('[data-action="agenda-task"]');
    if (agTask) {
      const t = state.todos.find(x => x.id === agTask.dataset.id);
      if (t) {
        t.done = true; t.completedAt = Date.now(); save(); renderWeek(); renderToday(); renderWheel();
        toast(`Done: <b>${esc(t.text)}</b>.`, 'Undo', () => { t.done = false; delete t.completedAt; save(); renderWeek(); renderToday(); renderWheel(); });
      }
      return;
    }
    const agEv = e.target.closest('.ag-ev');
    if (agEv) { onEventClick(agEv.dataset.id); return; }
    const agDl = e.target.closest('.ag-dl');
    if (agDl) { onDeadlineClick(agDl.dataset.deadline); return; }
    const dl = e.target.closest('.wdl');
    if (dl) { onDeadlineClick(dl.dataset.deadline); return; }
    const ev = e.target.closest('.wev');
    if (ev) { onEventClick(ev.dataset.id); return; }
    const col = e.target.closest('.week-col');
    if (col && col.dataset.date) {
      const rect = col.getBoundingClientRect();
      const h = clamp(Math.round((H0 + (e.clientY - rect.top) / HH) * 4) / 4, H0, H1 - 0.25);
      const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      openEventForm('', { date: col.dataset.date, time: pad(hh) + ':' + pad(mm) });
    }
  });

  view.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const el = e.target.closest('.wev');
    if (!el) return;
    const ev = state.events.find(x => x.id === el.dataset.id);
    const body = $('#weekBody');
    if (!ev || !body) return;
    const rect = el.getBoundingClientRect();
    drag = { ev, el, body, x0: e.clientX, y0: e.clientY, grabY: e.clientY - rect.top, moved: false, targetDay: ev.day, targetStart: ev.start };
  });

  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      drag.el.classList.add('is-dragging');
    }
    const r = drag.body.getBoundingClientRect();
    const colW = (r.width - 62) / 7;
    const relX = e.clientX - r.left - 62;
    drag.targetDay = clamp(Math.floor(relX / colW), 0, 6);
    const contentY = e.clientY - r.top + drag.body.scrollTop - drag.grabY;
    let st = H0 + (contentY - 2) / HH;
    st = Math.round(st * 4) / 4;
    st = clamp(st, H0, Math.min(H1 - 0.25, H1 - drag.ev.dur));
    drag.targetStart = st;
    drag.el.style.transform = `translate(${(dx + (drag.targetDay - drag.ev.day) * colW).toFixed(1)}px, ${dy.toFixed(1)}px)`;
    $$('.week-col', drag.body).forEach((c, i) => c.classList.toggle('is-drop', i === drag.targetDay && (drag.targetDay !== drag.ev.day || drag.targetStart !== drag.ev.start)));
  });

  function endDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    d.el.classList.remove('is-dragging');
    d.el.style.transform = '';
    $$('.week-col', d.body).forEach(c => c.classList.remove('is-drop'));
    if (!d.moved) return;
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 60);
    const ev = d.ev;
    if (d.targetDay === ev.day && d.targetStart === ev.start) return;
    const old = { day: ev.day, start: ev.start, date: ev.date };
    const ws = addDays(weekStart(TODAY), weekOffset * 7);
    ev.day = d.targetDay; ev.start = d.targetStart;
    if (ev.date) ev.date = dateKey(addDays(ws, d.targetDay));
    save(); renderWeek();
    const nd = ev.date ? parseKey(ev.date) : addDays(ws, ev.day);
    toast(`Moved <b>${esc(ev.title)}</b> to ${DOW_SHORT[nd.getDay()]} ${fmtTime(ev.start)}`, 'Undo', () => {
      ev.day = old.day; ev.start = old.start;
      if (old.date === undefined) delete ev.date; else ev.date = old.date;
      save(); renderWeek();
    });
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
}

/* ============================================================
   2027 VIEW
   ============================================================ */
function renderY2027() {
  const y = state.y2027;
  const dl = daysLeftToYear();
  const year = dl.year;
  const done = y.goals.filter(g => g.value >= g.goal).length;

  const newGoalForm = goalForm && goalForm.mode === 'new' ? `
    <li class="goal-item goal-form">
      <div class="goal-form-row">
        <input class="field" id="goalTitle" type="text" placeholder="Goal name (e.g. Save for a trip)" />
        <input class="field goal-target-input" id="goalTarget" type="number" min="1" placeholder="Target" />
        <input class="field goal-unit-input" id="goalUnit" type="text" placeholder="Unit (km, ₹)" maxlength="8" />
      </div>
      <div class="goal-form-actions">
        <button class="btn" data-action="goal-create">Add goal</button>
        <button class="btn btn--ghost" data-action="goal-cancel">Cancel</button>
      </div>
    </li>` : '';
  const goalsHtml = (y.goals.length ? y.goals.map(g => {
    if (goalForm && goalForm.mode === 'edit' && goalForm.id === g.id) {
      return `<li class="goal-item goal-form">
      <div class="goal-form-row">
        <input class="field" id="goalTitle" type="text" value="${esc(g.title)}" placeholder="Goal name" />
        <input class="field goal-target-input" id="goalTarget" type="number" min="1" value="${g.goal}" placeholder="Target" />
        <input class="field goal-unit-input" id="goalUnit" type="text" value="${esc(g.unit)}" placeholder="Unit" maxlength="8" />
      </div>
      <div class="goal-form-actions">
        <button class="btn" data-action="goal-save" data-id="${g.id}">Save</button>
        <button class="btn btn--ghost" data-action="goal-cancel">Cancel</button>
      </div>
    </li>`;
    }
    const pct = g.goal ? clamp(Math.round((g.value / g.goal) * 100), 0, 100) : 0;
    const complete = g.value >= g.goal;
    const remain = Math.max(0, g.goal - g.value);
    const remainTxt = g.unit === '₹' ? fmtMoney(remain) : `${remain} ${esc(g.unit)}`;
    return `<li class="goal-item" style="${complete ? 'border-color:rgba(255,150,80,.5);background:linear-gradient(160deg,rgba(255,110,40,.16),rgba(18,11,9,.45))' : ''}">
      <div class="goal-head">
        <span class="g-title">${esc(g.title)}</span>
        <span class="g-num">${esc(goalPairText(g))}</span>
      </div>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <div class="goal-sub">
        <span>${complete ? '✓ Complete — beautifully done.' : `${pct}% there · ${remainTxt} to go`}</span>
        <span class="goal-ctl">
          <button class="icon-ghost" data-action="goal-edit" data-id="${g.id}" aria-label="Edit goal" title="Edit goal">${icon('pen')}</button>
          <button class="step" data-action="goal-minus" data-id="${g.id}" aria-label="One step back" ${g.value <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
          <button class="step step--accent" data-action="goal-plus" data-id="${g.id}" aria-label="One step forward" ${g.value >= g.goal ? 'disabled' : ''}>${icon('plus')}</button>
          <button class="icon-ghost goal-del" data-action="goal-del" data-id="${g.id}" aria-label="Delete goal" title="Delete goal">${icon('trash')}</button>
        </span>
      </div>
    </li>`;
  }).join('') : `<li class="todo-empty">No goals yet. Add one with + above.</li>`) + newGoalForm;

  const html = `
  <div class="page-head">
    <div>
      <h2>The year <em>${year}</em></h2>
      <p>One word, a few goals, and a clear direction for the year ahead. Click a quarter to edit it.</p>
    </div>
  </div>

  <div class="y2027-layout">
    <section class="card card--bigyear">
      <div class="by-num">${year}</div>
      <div class="by-right">
        <div class="cd"><b>${dl.days}</b> ${dl.days === 1 ? 'day' : 'days'} to go</div>
        <p>A blank page starts in January. Set the direction now, then let the small days do the work.</p>
      </div>
    </section>

    <div style="display:flex;flex-direction:column;gap:15px">
      <section class="card word-card">
        <div class="card-head">
          <span class="chip">${icon('sparkle')}</span>
          <span class="card-title">Word of the year</span>
          <span class="head-note">one word to steer ${year}</span>
        </div>
        <div class="word-big" id="wordBig">${esc(y.word || '—')}</div>
        <input class="word-input" id="wordInput" type="text" maxlength="14" value="${esc(y.word)}" placeholder="TYPE A WORD" aria-label="Word of the year" />
        <p style="margin:0;font-size:11.5px;color:var(--dim);line-height:1.5">Pick a word you want to feel at the end of ${year}. It shows up on your Today page too.</p>
      </section>

      <section class="card">
        <div class="card-head">
          <span class="chip">${icon('calendar')}</span>
          <span class="card-title">Quarterly focus</span>
          <span class="head-note">one focus per quarter</span>
        </div>
        <div class="quarter-grid">
          ${(y.quarters || []).map((q, i) => `<div class="q-card"><div class="q-label">${QUARTERS[i]}</div><p class="editable" contenteditable="true" data-edit="quarter" data-i="${i}" title="Click to edit">${esc(q)}</p></div>`).join('')}
        </div>
      </section>
    </div>

    <section class="card">
      <div class="card-head">
        <span class="chip">${icon('target')}</span>
        <span class="card-title">${year} goals</span>
        <span class="head-note"><b>${done}</b> of ${y.goals.length} complete</span>
        <button class="icon-ghost head-btn" data-action="goal-new-toggle" title="Add a goal" aria-label="Add a goal">${icon('plus')}</button>
      </div>
      <ul class="goal-list">${goalsHtml}</ul>
    </section>
  </div>`;

  $('#view-y2027').innerHTML = html;
}

function createGoal() {
  const title = (($('#goalTitle') || {}).value || '').trim();
  const target = Math.max(1, Math.round(Number((($('#goalTarget') || {}).value) || 0)));
  const unit = ((($('#goalUnit') || {}).value || '').trim()) || 'times';
  if (!title || !target) { toast('Add a goal name and a target number.'); return; }
  const goal = { id: uid(), title, value: 0, goal: target, unit };
  if (unit === '₹') goal.step = Math.max(1000, Math.round(target / 100 / 1000) * 1000);
  state.y2027.goals.push(goal);
  goalForm = null; save(); renderY2027();
  toast('Goal added.');
}
function saveGoal(id) {
  const g = state.y2027.goals.find(x => x.id === id); if (!g) return;
  const title = (($('#goalTitle') || {}).value || '').trim() || g.title;
  const target = Math.max(1, Math.round(Number((($('#goalTarget') || {}).value) || g.goal)));
  const unit = ((($('#goalUnit') || {}).value || '').trim()) || g.unit;
  g.title = title; g.goal = target;
  if (unit !== g.unit) { g.unit = unit; if (unit === '₹') g.step = Math.max(1000, Math.round(target / 100 / 1000) * 1000); else delete g.step; }
  if (g.value > g.goal) g.value = g.goal;
  goalForm = null; save(); renderY2027();
}
function bindY2027() {
  const view = $('#view-y2027');
  view.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    if (act === 'goal-new-toggle') {
      goalForm = (goalForm && goalForm.mode === 'new') ? null : { mode: 'new' };
      renderY2027();
      const t = $('#goalTitle'); if (t) t.focus();
      return;
    }
    if (act === 'goal-cancel') { goalForm = null; renderY2027(); return; }
    if (act === 'goal-edit') {
      goalForm = { mode: 'edit', id: el.dataset.id };
      renderY2027();
      const t = $('#goalTitle'); if (t) t.focus();
      return;
    }
    if (act === 'goal-del') {
      if (!confirm('Delete this goal?')) return;
      state.y2027.goals = state.y2027.goals.filter(g => g.id !== el.dataset.id);
      goalForm = null; save(); renderY2027(); return;
    }
    if (act === 'goal-create') { createGoal(); return; }
    if (act === 'goal-save') { saveGoal(el.dataset.id); return; }
    const g = state.y2027.goals.find(x => x.id === el.dataset.id);
    if (!g) return;
    if (act === 'goal-plus') g.value = clamp(g.value + goalStep(g), 0, g.goal);
    if (act === 'goal-minus') g.value = clamp(g.value - goalStep(g), 0, g.goal);
    save(); renderY2027();
  });
  view.addEventListener('input', e => {
    if (e.target.id === 'wordInput') {
      const w = e.target.value.toUpperCase().replace(/[^A-Z0-9 '&-]/g, '').slice(0, 14);
      if (e.target.value !== w) e.target.value = w;
      state.y2027.word = w;
      const big = $('#wordBig');
      if (big) big.textContent = w || '—';
      save();
    }
  });
  view.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.isContentEditable) { e.preventDefault(); e.target.blur(); return; }
    if (e.target.id && e.target.id.indexOf('goal') === 0) {
      e.preventDefault();
      if (goalForm && goalForm.mode === 'edit') saveGoal(goalForm.id); else createGoal();
    }
  });
  view.addEventListener('focusout', e => {
    const el = e.target.closest ? e.target.closest('[data-edit="quarter"]') : null;
    if (!el) return;
    const i = +el.dataset.i;
    const txt = el.textContent.replace(/\s+/g, ' ').trim();
    if (!txt) { renderY2027(); return; }
    state.y2027.quarters[i] = txt;
    save();
  });
}

/* ============================================================
   WHEEL VIEW
   ============================================================ */
function radarSvg() {
  const W = 470, H = 400, cx = 235, cy = 204, R = 132, n = 8;
  const ang = i => (-90 + i * 45) * Math.PI / 180;
  const P = (i, v) => { const a = ang(i), r = R * v / 10; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const pts = arr => arr.map((v, i) => P(i, v).map(x => x.toFixed(1)).join(',')).join(' ');
  let grid = '';
  [2, 4, 6, 8, 10].forEach((lv, idx) => {
    grid += `<polygon points="${pts(Array(n).fill(lv))}" fill="none" stroke="rgba(255,170,120,${idx === 4 ? 0.22 : 0.11})" stroke-width="1"/>`;
  });
  for (let i = 0; i < n; i++) {
    const [x, y] = P(i, 10);
    grid += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(255,170,120,.12)" stroke-width="1"/>`;
  }
  const cur = state.wheel.map(w => w.cur);
  let dots = '', labels = '';
  state.wheel.forEach((w, i) => {
    const [x, y] = P(i, w.cur);
    dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="var(--text)" stroke="var(--accent-2)" stroke-width="2" style="filter:drop-shadow(0 0 6px var(--accent))"/>`;
    const [lx, ly] = P(i, 11.9);
    const a = ang(i), c = Math.cos(a), s = Math.sin(a);
    const anchor = Math.abs(c) < 0.2 ? 'middle' : (c > 0 ? 'start' : 'end');
    const dy = s < -0.9 ? -4 : (s > 0.9 ? 13 : 4);
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}" class="radar-label"><tspan>${esc(w.name)}</tspan><tspan style="fill:var(--accent-2)" dx="4">${w.cur}</tspan></text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Wheel of life radar chart">
    <defs>
      <radialGradient id="radarFill" cx="50%" cy="50%" r="60%">
        <stop offset="0" style="stop-color:var(--accent-2)" stop-opacity=".58"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity=".32"/>
      </radialGradient>
      <filter id="rBlur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    ${grid}
    <polygon points="${pts(cur)}" style="fill:var(--accent)" opacity=".5" filter="url(#rBlur)"/>
    <polygon points="${pts(cur)}" fill="url(#radarFill)" style="stroke:var(--accent-2)" stroke-width="2.4" stroke-linejoin="round"/>
    ${dots}${labels}
  </svg>`;
}

function wheelTipHtml() {
  const top = Math.max(...state.wheel.map(w => w.cur));
  const cap = n => n.charAt(0) + n.slice(1).toLowerCase();
  if (top <= 0) return 'Strongest right now: <b>none yet</b>. Pull one slider up and start there.';
  const list = state.wheel.filter(w => w.cur === top).map(w => `<b>${esc(cap(w.name))}</b>`);
  const names = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0];
  return `Strongest right now: ${names} at ${top}/10. Keep it up.`;
}

function heatData() {
  const start = addDays(weekStart(TODAY), -25 * 7);
  const cols = [];
  let logged = 0;
  const ids = new Set((state.habits || []).map(h => h.id));
  for (let w = 0; w < 26; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      if (date > TODAY) { col.push({ date, future: true, level: 0 }); continue; }
      const e = getDay(date);
      const sc = dayScore(e);
      let tip = 'No activity';
      if (sc.logged) {
        logged++;
        const parts = [];
        const hDone = (e.habitsDone || []).filter(id => ids.has(id)).length;
        if (hDone) parts.push(`${hDone} ${hDone === 1 ? 'habit' : 'habits'}`);
        if (e.water > 0) parts.push(`${e.water} water`);
        if (e.sleep > 0) parts.push(`${e.sleep}h sleep`);
        if (e.move > 0) parts.push(`${e.move} min exercise`);
        if (e.mood != null) parts.push('mood logged');
        tip = parts.join(' · ');
      }
      col.push({ date, level: sc.level, future: false, logged: sc.logged, tip });
    }
    cols.push(col);
  }
  return { cols, logged, start };
}

function heatHtml() {
  const { cols, logged } = heatData();
  const CW = 17; // 13px cell + 4px gap
  let months = '';
  let lastMonth = -1;
  cols.forEach((col, c) => {
    const m = col[0].date.getMonth();
    if (m !== lastMonth) {
      const firstOfMonth = col.find(x => x.date.getDate() <= 7);
      if (firstOfMonth) {
        months += `<span style="left:${c * CW}px">${MON_TITLE[m]}</span>`;
        lastMonth = m;
      }
    }
  });
  const grid = cols.map(col => `<div class="heat-col">${col.map(cell => {
    if (cell.future) return `<i class="heat-cell is-future" style="visibility:hidden"></i>`;
    const isT = sameDay(cell.date, TODAY);
    return `<i class="heat-cell ${isT ? 'is-today' : ''}" data-l="${cell.level}" data-date="${dateKey(cell.date)}" data-tip="${esc(cell.tip || 'No activity')}" data-label="${longDate(cell.date)}"></i>`;
  }).join('')}</div>`).join('');

  return `
  <div class="card-head">
    <span class="chip">${icon('flame')}</span>
    <span class="card-title">Consistency</span>
    <span class="head-note"><b>${logged}</b> ${logged === 1 ? 'day' : 'days'} logged · last 26 weeks</span>
  </div>
  <div class="heat-scroll">
    <div class="heat-inner">
      <div class="heat-months">${months}</div>
      <div class="heat-grid" id="heatGrid">${grid}</div>
    </div>
  </div>
  <div class="heat-foot">
    <span>${logged ? 'Every square is a day. Brighter orange means more habits and trackers logged.' : 'No history yet. Log a habit, water, sleep or exercise to fill the squares.'}</span>
    <span class="heat-scale">Less
      <i style="background:var(--p-heat0,rgba(255,255,255,.055))"></i>
      <i style="background:var(--p-heat1,#4b2717)"></i>
      <i style="background:var(--p-heat2,#8b3b1b)"></i>
      <i style="background:var(--p-heat3,#dc571d)"></i>
      <i style="background:var(--p-heat4,linear-gradient(135deg,#ffb04c,#ff5418))"></i>
    More</span>
  </div>`;
}

/* ---------- wheel areas & linked activity ---------- */
function wheelAreaNames() { return (state.wheel || []).map(w => w.name); }
function normArea(a) { return String(a || '').trim().toUpperCase(); }
function resolveArea(val) {
  const v = String(val || '').trim();
  if (!v) return null;
  const list = state.wheel || [];
  return list.find(w => w.id === v) || list.find(w => normArea(w.name) === normArea(v)) || null;
}
function areaLabel(item) {
  if (!item) return '';
  const w = item.areaId ? (state.wheel || []).find(x => x.id === item.areaId) : null;
  return w ? w.name : (item.area || '');
}
function areaOptions(selected) {
  const cur = resolveArea(selected);
  return `<option value="">Area</option>` + (state.wheel || []).map(w => `<option value="${esc(w.id)}"${cur && cur.id === w.id ? ' selected' : ''}>${esc(w.name)}</option>`).join('');
}
function wheelActivity() {
  const map = {};
  (state.wheel || []).forEach(w => { map[w.id] = { habits: 0, tasks: 0, events: 0, total: 0 }; });
  const keyFor = item => { const w = item && resolveArea(item.areaId || item.area); return w && map[w.id] ? w.id : null; };
  const days = weekDates(TODAY);
  const weekKeys = new Set(days.map(dateKey));
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  (state.habits || []).forEach(h => {
    const k = keyFor(h); if (!k) return;
    days.forEach(dt => { const e = getDay(dt); if (e && (e.habitsDone || []).includes(h.id)) map[k].habits++; });
  });
  (state.todos || []).forEach(t => {
    if (!t.done) return;
    const k = keyFor(t); if (!k) return;
    let ck = '';
    if (t.completedAt) {
      const cd = new Date(+t.completedAt);
      if (!isNaN(cd.getTime())) ck = dateKey(cd);
    } else if (t.dueDate && isDateKeyStr(t.dueDate)) ck = t.dueDate;
    if (ck && weekKeys.has(ck)) map[k].tasks++;
  });
  (state.events || []).forEach(ev => {
    const k = keyFor(ev); if (!k) return;
    if (ev.date) {
      const d = parseKey(ev.date);
      if (weekKeys.has(ev.date) && d.getTime() + ev.start * 3600000 <= now.getTime()) map[k].events++;
    } else if (ev.day < DOW_IDX || (ev.day === DOW_IDX && ev.start <= nowH)) {
      map[k].events++;
    }
  });
  Object.keys(map).forEach(k => { map[k].total = map[k].habits + map[k].tasks + map[k].events; });
  return map;
}
function areaPretty(n) { const s = String(n || ''); return s.charAt(0) + s.slice(1).toLowerCase(); }
function openEventForm(area, preset) {
  const p = preset || {};
  const aw = resolveArea(p.area !== undefined ? p.area : area);
  eventForm = {
    kind: p.kind || 'event',
    area: aw ? aw.id : '',
    date: p.date || dateKey(TODAY),
    time: p.time || nextPlanTime(),
    dur: p.dur || '1',
    prio: p.prio || '',
    repeat: normalizeRepeat(p.repeat),
    title: p.title || '',
    fromWheel: !!area && !preset
  };
  renderEventForm();
}
function captureEventForm() {
  if (!eventForm) return;
  const val = id => { const el = document.getElementById(id); return el ? el.value : undefined; };
  const t = val('evTitle'); if (t !== undefined) eventForm.title = t;
  const a = val('evArea'); if (a !== undefined) eventForm.area = a;
  const d = val('evDate'); if (d !== undefined) eventForm.date = d;
  const tm = val('evTime'); if (tm !== undefined) eventForm.time = tm;
  const du = val('evDur'); if (du !== undefined) eventForm.dur = du;
  const pr = val('evPrio'); if (pr !== undefined) eventForm.prio = pr;
  const rp = val('evRepeat'); if (rp !== undefined) eventForm.repeat = rp;
}
function renderEventForm() {
  const overlay = $('#eventOverlay');
  if (!overlay) return;
  if (!eventForm) { overlay.hidden = true; overlay.innerHTML = ''; overlay.onclick = null; return; }
  const f = eventForm;
  const kind = f.kind || 'event';
  const area = f.area || '';
  const curArea = resolveArea(area);
  const durs = [['0.5', '30 min'], ['0.75', '45 min'], ['1', '1 hour'], ['1.5', '1.5 hours'], ['2', '2 hours']];
  const prios = [['', 'Normal'], ['high', 'High'], ['med', 'Medium'], ['low', 'Low']];
  const kindBtn = (k, label) => `<button type="button" class="kind-tab${kind === k ? ' is-active' : ''}" data-kind="${k}" role="tab" aria-selected="${kind === k}">${label}</button>`;
  const hint = kind === 'event' ? 'Shows on your Week calendar.' : kind === 'task' ? 'Adds a task to your Today list.' : 'Shows on your Week at the due time and in your task list.';
  const dateLabel = kind === 'deadline' ? 'Due date' : 'Date';
  const prioSelect = `<select id="evPrio" class="field">${prios.map(([v, l]) => `<option value="${v}"${v === (f.prio || '') ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const repeatField = `<label class="onboard-field">Repeat
          <select id="evRepeat" class="field">${REPEATS.map(([v, l]) => `<option value="${v}"${v === normalizeRepeat(f.repeat) ? ' selected' : ''}>${l}</option>`).join('')}</select>
        </label>`;
  const mainRow = `
      <div class="event-row">
        <label class="onboard-field">Area
          <select id="evArea" class="field"><option value="">No area</option>${(state.wheel || []).map(w => `<option value="${esc(w.id)}"${curArea && curArea.id === w.id ? ' selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
        </label>
        <label class="onboard-field">${dateLabel}
          <input id="evDate" class="field" type="date" value="${esc(f.date || '')}" />
        </label>
      </div>`;
  const timeRow = kind === 'event' ? `
      <div class="event-row">
        <label class="onboard-field">Start time
          <input id="evTime" class="field" type="time" value="${esc(f.time || '')}" />
        </label>
        <label class="onboard-field">Length
          <select id="evDur" class="field">${durs.map(([v, l]) => `<option value="${v}"${String(v) === String(f.dur || '1') ? ' selected' : ''}>${l}</option>`).join('')}</select>
        </label>
      </div>
      <div class="event-row">${repeatField}<span></span></div>` : kind === 'deadline' ? `
      <div class="event-row">
        <label class="onboard-field">Due time
          <input id="evTime" class="field" type="time" value="${esc(f.time || '')}" />
        </label>
        <label class="onboard-field">Priority
          ${prioSelect}
        </label>
      </div>` : `
      <div class="event-row">
        <label class="onboard-field">Priority
          ${prioSelect}
        </label>
        ${repeatField}
      </div>`;
  const isEdit = f.mode === 'edit';
  const saveLabel = isEdit ? 'Save' : kind === 'task' ? 'Add task' : kind === 'deadline' ? 'Add deadline' : 'Add event';
  const heading = isEdit ? (kind === 'task' ? 'Edit task' : kind === 'deadline' ? 'Edit deadline' : 'Edit event') : f.fromWheel ? 'Plan something' : kind === 'task' ? 'New task' : kind === 'deadline' ? 'New deadline' : 'New event';
  const placeholder = kind === 'task' ? 'e.g. Pay electricity bill' : kind === 'deadline' ? 'e.g. Submit project report' : 'e.g. Evening walk';
  const tabsHtml = isEdit ? '' : `<div class="kind-tabs" role="tablist" aria-label="Item type">
        ${kindBtn('event', 'Event')}${kindBtn('task', 'Task')}${kindBtn('deadline', 'Deadline')}
      </div>`;
  const deleteBtn = isEdit ? `<button class="btn btn--ghost ev-del-btn" type="button" id="evDelete">${icon('trash')} Delete</button>` : '';
  const doneBtn = isEdit && kind === 'deadline' ? `<button class="btn btn--ghost" type="button" id="evDone">Mark done</button>` : '';
  overlay.innerHTML = `
    <div class="onboard-box event-box">
      <h2>${heading}</h2>
      ${tabsHtml}
      <p>${hint}${curArea ? ` Area: <b>${esc(areaPretty(curArea.name))}</b>.` : ''}</p>
      <label class="onboard-field">What?
        <input id="evTitle" class="field" type="text" value="${esc(f.title || '')}" placeholder="${placeholder}" autocomplete="off" />
      </label>
      ${mainRow}
      ${timeRow}
      <div class="onboard-actions">
        ${deleteBtn}
        ${doneBtn}
        <button class="btn btn--ghost" type="button" id="evCancel">Cancel</button>
        <button class="btn btn--accent" type="button" id="evSave">${saveLabel}</button>
      </div>
    </div>`;
  overlay.hidden = false;
  overlay.onclick = e => { if (e.target === overlay) { eventForm = null; renderEventForm(); } };
  $$('.kind-tab', overlay).forEach(b => { b.onclick = () => { captureEventForm(); eventForm.kind = b.dataset.kind; renderEventForm(); }; });
  $('#evCancel').onclick = () => { eventForm = null; renderEventForm(); };
  $('#evSave').onclick = createEventFromForm;
  if ($('#evDelete')) $('#evDelete').onclick = deleteEventFromForm;
  if ($('#evDone')) $('#evDone').onclick = markDeadlineDoneFromForm;
  const t = $('#evTitle');
  if (t) {
    t.focus();
    const n = (t.value || '').length;
    try { t.setSelectionRange(n, n); } catch (err) { /* no text cursor */ }
  }
}
function deleteEventFromForm() {
  if (!eventForm || eventForm.mode !== 'edit') return;
  const f = eventForm;
  if (f.kind === 'deadline') {
    const t = state.todos.find(x => x.id === f.editId);
    if (!t) { eventForm = null; renderEventForm(); return; }
    if (!confirm('Delete this deadline?')) return;
    state.todos = state.todos.filter(x => x.id !== f.editId);
    save(); eventForm = null; renderEventForm(); renderWeek(); renderToday(); renderWheel();
    toast('Deadline deleted.');
    return;
  }
  const ev = state.events.find(e => e.id === f.editId);
  if (!ev) { eventForm = null; renderEventForm(); return; }
  if (!confirm('Delete this event?')) return;
  state.events = state.events.filter(e => e.id !== f.editId);
  save(); eventForm = null; renderEventForm(); renderWeek(); renderWheel();
  toast('Event deleted.');
}
function markDeadlineDoneFromForm() {
  if (!eventForm || eventForm.mode !== 'edit' || eventForm.kind !== 'deadline') return;
  const t = state.todos.find(x => x.id === eventForm.editId);
  if (!t) { eventForm = null; renderEventForm(); return; }
  t.done = true;
  t.completedAt = Date.now();
  save(); eventForm = null; renderEventForm(); renderWeek(); renderToday(); renderWheel();
  toast(`Deadline done: <b>${esc(t.text)}</b>.`, 'Undo', () => {
    t.done = false;
    delete t.completedAt;
    save(); renderWeek(); renderToday(); renderWheel();
  });
}
function createEventFromForm() {
  if (!eventForm) return;
  captureEventForm();
  const f = eventForm;
  const kind = f.kind || 'event';
  if (f.mode === 'edit') {
    const title = String(f.title || '').trim();
    const ar = resolveArea(f.area);
    const area = ar ? ar.name : '';
    const areaId = ar ? ar.id : '';
    const dateStr = f.date || '';
    const timeStr = f.time || '';
    if (!title) { toast('Give it a name.'); return; }
    if (kind === 'task') {
      const t = state.todos.find(x => x.id === f.editId);
      if (!t) { eventForm = null; renderEventForm(); return; }
      if (dateStr && isNaN(parseKey(dateStr).getTime())) { toast('That due date is not valid.'); return; }
      t.text = title;
      if (dateStr) t.dueDate = dateKey(parseKey(dateStr)); else delete t.dueDate;
      if (f.prio) t.priority = f.prio; else delete t.priority;
      if (normalizeRepeat(f.repeat) !== 'none') t.repeat = normalizeRepeat(f.repeat); else delete t.repeat;
      if (area) t.area = area; else delete t.area;
      if (areaId) t.areaId = areaId; else delete t.areaId;
      save(); eventForm = null; renderEventForm(); renderToday(); renderWeek(); renderWheel();
      toast('Task saved.');
      return;
    }
    if (!dateStr || isNaN(parseKey(dateStr).getTime())) { toast('Pick a date.'); return; }
    const d = parseKey(dateStr);
    if (kind === 'deadline') {
      const t = state.todos.find(x => x.id === f.editId);
      if (!t) { eventForm = null; renderEventForm(); return; }
      const parts = timeStr.split(':').map(Number);
      if (!timeStr || isNaN(parts[0]) || isNaN(parts[1])) { toast('Pick a due time.'); return; }
      t.text = title;
      t.dueDate = dateKey(d);
      t.dueTime = pad(clamp(parts[0], 0, 23)) + ':' + pad(clamp(parts[1], 0, 59));
      if (f.prio) t.priority = f.prio; else delete t.priority;
      if (area) t.area = area; else delete t.area;
      if (areaId) t.areaId = areaId; else delete t.areaId;
      delete t.deadlineDone;
      save(); eventForm = null; renderEventForm(); renderWeek(); renderToday(); renderWheel();
      toast(`Deadline saved for ${DOW_SHORT[d.getDay()]} ${d.getDate()} ${MON_TITLE[d.getMonth()]}.`);
      return;
    }
    const ev = state.events.find(e => e.id === f.editId);
    if (!ev) { eventForm = null; renderEventForm(); return; }
    if (!timeStr) { toast('Pick a start time.'); return; }
    const [hh, mm] = timeStr.split(':').map(Number);
    if (isNaN(hh) || isNaN(mm)) { toast('Pick a start time.'); return; }
    const start = clamp(Math.round((hh + mm / 60) * 4) / 4, H0, H1 - 0.25);
    const dur = Number(f.dur || 1) || 1;
    ev.title = title;
    ev.date = dateKey(d);
    ev.day = (d.getDay() + 6) % 7;
    ev.start = start;
    ev.dur = Math.min(dur, +(H1 - start).toFixed(2));
    if (area) ev.area = area; else delete ev.area;
    if (areaId) ev.areaId = areaId; else delete ev.areaId;
    if (normalizeRepeat(f.repeat) !== 'none') ev.repeat = normalizeRepeat(f.repeat); else delete ev.repeat;
    save(); eventForm = null; renderEventForm(); renderWeek(); renderWheel();
    toast(`Event saved: <b>${esc(title)}</b> on ${DOW_SHORT[d.getDay()]} at ${fmtTime(start)}.`);
    return;
  }
  const title = String(f.title || '').trim();
  const ar = resolveArea(f.area);
  const area = ar ? ar.name : '';
  const areaId = ar ? ar.id : '';
  const dateStr = f.date || '';
  let timeStr = f.time || '';
  const dur = Number(f.dur || 1) || 1;
  const prio = f.prio || '';
  if (!title) { toast(kind === 'event' ? 'Give the event a name.' : 'Give it a name.'); return; }
  if (!dateStr) { toast('Pick a date.'); return; }
  const d = parseKey(dateStr);
  if (isNaN(d.getTime())) { toast('Pick a date.'); return; }
  if (kind === 'event') {
    if (!timeStr) { toast('Pick a start time.'); return; }
    const [hh, mm] = timeStr.split(':').map(Number);
    if (isNaN(hh) || isNaN(mm)) { toast('Pick a start time.'); return; }
    const start = clamp(Math.round((hh + mm / 60) * 4) / 4, H0, H1 - 0.25);
    const durFit = Math.min(dur, +(H1 - start).toFixed(2));
    const ev = { id: uid(), day: (d.getDay() + 6) % 7, date: dateKey(d), start, dur: durFit, title, hot: false };
    if (area) { ev.area = area; ev.areaId = areaId; }
    if (normalizeRepeat(f.repeat) !== 'none') ev.repeat = normalizeRepeat(f.repeat);
    state.events.push(ev);
    eventForm = null;
    save(); renderEventForm(); renderWeek(); renderWheel();
    toast(`Added <b>${esc(title)}</b> on ${DOW_SHORT[d.getDay()]} at ${fmtTime(start)}${area ? ` · ${esc(area)}` : ''}.`, 'Open Week', () => switchView('week'));
    return;
  }
  if (kind === 'deadline') {
    const parts = timeStr.split(':').map(Number);
    if (!timeStr || isNaN(parts[0]) || isNaN(parts[1])) { toast('Pick a due time.'); return; }
    timeStr = pad(parts[0]) + ':' + pad(parts[1]);
  }
  const todo = { id: uid(), text: title, done: false, dueDate: dateStr };
  if (prio) todo.priority = prio;
  if (area) { todo.area = area; todo.areaId = areaId; }
  if (kind === 'task' && normalizeRepeat(f.repeat) !== 'none') todo.repeat = normalizeRepeat(f.repeat);
  if (kind === 'deadline') { todo.deadline = true; todo.dueTime = timeStr; }
  state.todos.push(todo);
  eventForm = null;
  save(); renderEventForm(); renderToday(); renderWeek(); renderWheel();
  if (kind === 'deadline') {
    toast(`Added deadline <b>${esc(title)}</b> on ${DOW_SHORT[d.getDay()]} ${d.getDate()} ${MON_TITLE[d.getMonth()]} at ${fmtHM(todo.dueTime)}.`, 'Open Week', () => switchView('week'));
  } else {
    toast(`Added task <b>${esc(title)}</b> for ${DOW_SHORT[d.getDay()]} ${d.getDate()} ${MON_TITLE[d.getMonth()]}.`, 'Open Today', () => switchView('today'));
  }
}

function renderWheel() {
  const activity = wheelActivity();
  const rows = state.wheel.map((w, i) => {
    const act = activity[w.id] || { habits: 0, tasks: 0, events: 0, total: 0 };
    const low = w.cur <= 5 && act.total === 0;
    const parts = [];
    if (act.habits) parts.push(`${act.habits} habit${act.habits === 1 ? '' : 's'}`);
    if (act.tasks) parts.push(`${act.tasks} task${act.tasks === 1 ? '' : 's'}`);
    if (act.events) parts.push(`${act.events} event${act.events === 1 ? '' : 's'}`);
    const breakdown = act.total ? parts.join(' · ') : 'No tagged activity this week';
    return `
    <div class="wheel-item ${low ? 'is-low' : ''}">
      <div class="wheel-row">
        <span class="wl-name editable" contenteditable="true" data-edit="wheel-name" data-i="${i}" title="Click to rename">${esc(w.name)}</span>
        <span class="wl-val wl-val--now" data-wname="${i}">${w.cur}</span>
        <span class="wl-slash">/10</span>
        <input class="slider" type="range" min="0" max="10" step="1" value="${w.cur}" data-wheel="${i}" aria-label="${esc(w.name)} now" style="--fill:${(w.cur / 10 * 100).toFixed(1)}%">
        <span class="wl-count" title="Tagged items completed this week"><b>${act.total}</b> done</span>
      </div>
      <div class="wheel-act">
        <span class="wl-breakdown">${esc(breakdown)}</span>
        ${low ? `<button class="btn btn--ghost wl-plan" type="button" data-action="wheel-plan" data-area="${esc(w.id)}">Plan something</button>` : ''}
      </div>
    </div>`;
  }).join('');

  const curAvg = (sum(state.wheel.map(w => w.cur)) / state.wheel.length).toFixed(1);

  const html = `
  <div class="page-head">
    <div>
      <h2>Wheel of <em>life</em></h2>
      <p>Rate eight areas from 0 to 10. Pull a slider and watch the shape change.</p>
    </div>
  </div>

  <div class="wheel-layout">
    <div class="wheel-left">
      <section class="card">
        <div class="card-head">
          <span class="chip">${icon('wheel')}</span>
          <span class="card-title">Your wheel</span>
          <span class="head-note">now / 10</span>
        </div>
        <div class="wheel-dial">${rows}</div>
        <div class="wheel-tip" id="wheelTip">${wheelTipHtml()}</div>
      </section>
    </div>

    <section class="card card--radar">
      <div class="card-head">
        <span class="chip">${icon('target')}</span>
        <span class="card-title">Balance map</span>
        <span class="head-note">average <b>${curAvg}</b></span>
      </div>
      <div class="radar-wrap" id="radarWrap">${radarSvg()}</div>
      <div class="radar-legend">
        <span><i style="background:linear-gradient(90deg,var(--accent-2),var(--accent))"></i>where you are now</span>
        <span>Every area is scored out of 10. Click a label to rename it.</span>
      </div>
    </section>
  </div>

  <section class="card card--heat" id="heatCard">${heatHtml()}</section>`;

  $('#view-wheel').innerHTML = html;
}

/* ---------- past day viewer ---------- */
let dayViewKey = null;
function closeDayOverlay() {
  dayViewKey = null;
  const ov = $('#dayOverlay');
  if (ov) { ov.hidden = true; ov.innerHTML = ''; }
}
function openDayOverlay(key) {
  if (!isDateKeyStr(key)) return;
  const dt = parseKey(key);
  if (dt > TODAY) return;
  dayViewKey = key;
  renderDayOverlay();
  const ov = $('#dayOverlay');
  if (ov) ov.hidden = false;
}
function renderDayOverlay() {
  const ov = $('#dayOverlay');
  if (!ov || !dayViewKey) return;
  const key = dayViewKey;
  const e = getDay(key) || emptyDay();
  const dt = parseKey(key);
  const todays = getDay(TODAY) || null;
  const pagesGoal = Math.max(1, +state.reading.goal || 20);
  const habits = state.habits || [];
  const habitsDone = Array.isArray(e.habitsDone) ? e.habitsDone : [];
  const ctl = (name, label, html) => `<div class="day-row"><span>${label}</span><div class="day-ctl">${html}</div></div>`;
  ov.innerHTML = `
  <div class="onboard-box event-box day-box">
    <h2>${esc(longDate(dt))}</h2>
    <p>${sameDay(dt, TODAY) ? 'Today. Adjust what you logged.' : 'Check or fix what you logged on this day.'}</p>
    <div class="day-grid">
      ${ctl('water', 'Water', `<button class="step" type="button" data-day="water-" ${(e.water || 0) <= 0 ? 'disabled' : ''}>${icon('minus')}</button><b>${+e.water || 0} glasses</b><button class="step" type="button" data-day="water+" ${(e.water || 0) >= Math.max(1, +state.waterGoal || 8) ? 'disabled' : ''}>${icon('plus')}</button>`)}
      ${ctl('sleep', 'Sleep', `<button class="step" type="button" data-day="sleep-" ${(e.sleep || 0) <= 0 ? 'disabled' : ''}>${icon('minus')}</button><b>${(+e.sleep || 0).toFixed(1)} h</b><button class="step" type="button" data-day="sleep+" ${(e.sleep || 0) >= 12 ? 'disabled' : ''}>${icon('plus')}</button>`)}
      ${ctl('move', 'Exercise', `<button class="step" type="button" data-day="move-" ${(e.move || 0) <= 0 ? 'disabled' : ''}>${icon('minus')}</button><b>${+e.move || 0} min</b><button class="step" type="button" data-day="move+" ${(e.move || 0) >= 600 ? 'disabled' : ''}>${icon('plus')}</button>`)}
      ${ctl('read', 'Pages read', `<button class="step" type="button" data-day="read-" ${(e.read || 0) <= 0 ? 'disabled' : ''}>${icon('minus')}</button><b>${+e.read || 0} pages</b><button class="step" type="button" data-day="read+" ${(e.read || 0) >= pagesGoal ? 'disabled' : ''}>${icon('plus')}</button>`)}
    </div>
    <div class="day-sub">Mood</div>
    <div class="mood-row">${MOODS.map((m, i) => `<button type="button" class="mood ${e.mood === i ? 'is-on' : ''}" data-day="mood" data-i="${i}" aria-label="${esc(m.l)}"><span class="face">${m.e}</span><span>${m.l}</span></button>`).join('')}</div>
    <div class="day-sub">Habits</div>
    <ul class="day-habits">${habits.length ? habits.map(h => `<li class="squad-trow ${habitsDone.includes(h.id) ? 'is-done' : ''}"><button class="todo-check" type="button" data-day="habit" data-id="${h.id}" aria-label="Toggle habit">${icon('check')}</button><span class="todo-txt">${esc(h.name)}</span></li>`).join('') : '<li class="todo-empty">No habits yet.</li>'}</ul>
    <div class="onboard-actions"><button class="btn" type="button" id="dayDoneBtn">Done</button></div>
  </div>`;
}
function editDayFromOverlay(el) {
  if (!dayViewKey) return;
  const key = dayViewKey;
  const e = ensureDay(key);
  const act = el.dataset.day;
  if (act === 'water+') e.water = clamp((+e.water || 0) + 1, 0, Math.max(1, +state.waterGoal || 8));
  else if (act === 'water-') e.water = clamp((+e.water || 0) - 1, 0, 40);
  else if (act === 'sleep+') e.sleep = clamp(+((+e.sleep || 0) + 0.5).toFixed(1), 0, 12);
  else if (act === 'sleep-') e.sleep = clamp(+((+e.sleep || 0) - 0.5).toFixed(1), 0, 12);
  else if (act === 'move+') e.move = clamp((+e.move || 0) + 5, 0, 600);
  else if (act === 'move-') e.move = clamp((+e.move || 0) - 5, 0, 600);
  else if (act === 'read+') e.read = clamp((+e.read || 0) + 1, 0, Math.max(1, +state.reading.goal || 20));
  else if (act === 'read-') e.read = clamp((+e.read || 0) - 1, 0, 10000);
  else if (act === 'mood') e.mood = +el.dataset.i;
  else if (act === 'habit') {
    const id = el.dataset.id;
    const at = e.habitsDone.indexOf(id);
    if (at >= 0) e.habitsDone.splice(at, 1); else e.habitsDone.push(id);
  } else return;
  save();
  renderDayOverlay(); renderToday(); renderWheel(); renderStats();
}
function bindDayOverlay() {
  const ov = $('#dayOverlay');
  if (!ov) return;
  ov.addEventListener('click', e => {
    if (e.target === ov) { closeDayOverlay(); return; }
    if (e.target.closest('#dayDoneBtn')) { closeDayOverlay(); return; }
    const el = e.target.closest('[data-day]');
    if (el) editDayFromOverlay(el);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !ov.hidden) closeDayOverlay();
  });
}

function bindWheel() {
  const view = $('#view-wheel');
  view.addEventListener('input', e => {
    const r = e.target.closest('input[data-wheel]');
    if (!r) return;
    const i = +r.dataset.wheel;
    state.wheel[i].cur = +r.value;
    r.style.setProperty('--fill', (+r.value / 10 * 100).toFixed(1) + '%');
    const val = view.querySelector(`[data-wname="${i}"]`);
    if (val) val.textContent = r.value;
    const rw = $('#radarWrap');
    if (rw) rw.innerHTML = radarSvg();
    const tip = $('#wheelTip');
    if (tip) tip.innerHTML = wheelTipHtml();
    const note = view.querySelector('.card--radar .head-note b');
    if (note) note.textContent = (sum(state.wheel.map(w => w.cur)) / state.wheel.length).toFixed(1);
    save();
  });
  view.addEventListener('change', e => {
    if (e.target.closest('input[data-wheel]')) renderWheel();
  });
  view.addEventListener('click', e => {
    const cell = e.target.closest('.heat-cell[data-date]');
    if (cell) { openDayOverlay(cell.dataset.date); return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.dataset.action === 'wheel-plan') openEventForm(el.dataset.area);
  });
  view.addEventListener('focusout', e => {
    const el = e.target.closest ? e.target.closest('[data-edit="wheel-name"]') : null;
    if (!el) return;
    const i = +el.dataset.i;
    const txt = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 14);
    if (!txt) { renderWheel(); return; }
    state.wheel[i].name = txt.toUpperCase();
    save(); renderWheel();
  });
  view.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); }
  });
  view.addEventListener('mouseover', e => {
    const cell = e.target.closest('.heat-cell');
    if (!cell || !cell.dataset.label) return;
    const tip = $('#tooltip');
    tip.innerHTML = `<b>${esc(cell.dataset.label)}</b> · ${esc(cell.dataset.tip || 'No activity')}`;
    tip.hidden = false;
  });
  view.addEventListener('mousemove', e => {
    if ($('#tooltip').hidden) return;
    const tip = $('#tooltip');
    const x = clamp(e.clientX, 110, window.innerWidth - 110);
    tip.style.left = x + 'px';
    tip.style.top = (e.clientY - 10) + 'px';
  });
  view.addEventListener('mouseout', e => {
    if (e.target.closest('.heat-cell')) $('#tooltip').hidden = true;
  });
}

/* ============================================================
   WEEKLY REVIEW
   ============================================================ */
let reviewOpenKey = null;
function reviewKey() { return dateKey(weekStart(TODAY)); }
function reviewFor(key) {
  if (!state.reviews || typeof state.reviews !== 'object' || Array.isArray(state.reviews)) state.reviews = {};
  if (!state.reviews[key]) state.reviews[key] = { well: '', change: '', focus: '', nextTop3: ['', '', ''], updatedAt: null };
  const r = state.reviews[key];
  if (!Array.isArray(r.nextTop3)) r.nextTop3 = [];
  while (r.nextTop3.length < 3) r.nextTop3.push('');
  ['well', 'change', 'focus'].forEach(k => { if (typeof r[k] !== 'string') r[k] = ''; });
  return r;
}
function reviewStats() {
  const s = state;
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const rows = days.map(dt => ({ dt, e: getDay(dt) })).filter(x => x.e);
  const habits = s.habits || [];
  const habitIds = new Set(habits.map(h => h.id));
  const hN = habits.length;
  const checks = rows.reduce((a, x) => a + (x.e.habitsDone || []).filter(id => habitIds.has(id)).length, 0);
  const habitGoal = hN * 7;
  const habitPct = hN ? Math.round((checks / (habitGoal || 1)) * 100) : null;
  const sleepRows = rows.filter(x => x.e.sleep > 0);
  const avgSleep = sleepRows.length ? avg(sleepRows.map(x => x.e.sleep)) : null;
  const waterTotal = sum(rows.map(x => x.e.water || 0));
  const moveTotal = sum(rows.map(x => x.e.move || 0));
  const moodRows = rows.filter(x => x.e.mood != null);
  const moodAvg = moodRows.length ? avg(moodRows.map(x => x.e.mood)) : null;
  let moodTrend = 'steady';
  if (moodRows.length >= 2) {
    const mid = Math.ceil(moodRows.length / 2);
    const early = avg(moodRows.slice(0, mid).map(x => x.e.mood));
    const late = avg(moodRows.slice(mid).map(x => x.e.mood));
    if (late - early >= 0.35) moodTrend = 'up';
    else if (early - late >= 0.35) moodTrend = 'down';
  }
  const scored = rows.map(x => ({ dt: x.dt, sc: dayScore(x.e) })).filter(x => x.sc.logged);
  let best = null, worst = null;
  scored.forEach(x => {
    if (!best || x.sc.pct > best.sc.pct) best = x;
    if (!worst || x.sc.pct < worst.sc.pct) worst = x;
  });
  let streakDays = 0, streakName = '';
  habits.forEach(h => { const n = habitStreak(h.id); if (n > streakDays) { streakDays = n; streakName = h.name; } });
  return {
    habitPct, checks, habitGoal, hN,
    avgSleep, sleepNights: sleepRows.length,
    waterTotal, waterGoal: s.waterGoal * 7,
    moveTotal, moveGoal: s.moveGoal * 7,
    moodAvg, moodN: moodRows.length, moodTrend,
    best, worst, streakDays, streakName,
    logged: rows.length
  };
}
function reviewDayText(dt) { return `${DOW_SHORT[dt.getDay()]} ${dt.getDate()} ${MON_TITLE[dt.getMonth()]}`; }
function reviewCardHtml() {
  const s = state;
  const key = reviewKey();
  const r = reviewFor(key);
  const m = reviewStats();
  const a = addDays(TODAY, -6), b = TODAY;
  const rangeText = `${a.getDate()} ${MON_TITLE[a.getMonth()]} – ${b.getDate()} ${MON_TITLE[b.getMonth()]}`;
  const moodEmoji = m.moodN ? MOODS[Math.round(m.moodAvg)].e : '';
  const moodLabel = m.moodN ? MOODS[Math.round(m.moodAvg)].l : '';
  const trendText = m.moodTrend === 'up' ? 'Trending up' : m.moodTrend === 'down' ? 'Trending down' : 'Steady';
  const tiles = `
    <div class="wkrev-tile">
      <div class="wt-label">Habits</div>
      <div class="wt-val">${m.habitPct == null ? '—' : `${m.habitPct}<small>%</small>`}</div>
      <div class="wt-sub">${m.hN ? `${m.checks} of ${m.habitGoal} check-ins` : 'No habits yet'}</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Sleep</div>
      <div class="wt-val">${m.avgSleep == null ? '—' : `${m.avgSleep.toFixed(1)}<small>h</small>`}</div>
      <div class="wt-sub">${m.sleepNights ? `${m.sleepNights} nights logged · goal ${s.sleepGoal}h` : `No nights logged · goal ${s.sleepGoal}h`}</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Water</div>
      <div class="wt-val">${m.waterTotal}<small>glasses</small></div>
      <div class="wt-sub">of ${m.waterGoal} goal over 7 days</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Movement</div>
      <div class="wt-val">${m.moveTotal}<small>min</small></div>
      <div class="wt-sub">of ${m.moveGoal} min goal over 7 days</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Mood</div>
      <div class="wt-val">${m.moodN ? `${moodEmoji} ${m.moodAvg.toFixed(1)}` : '—'}</div>
      <div class="wt-sub">${m.moodN ? `${moodLabel} · ${trendText}` : 'No check-ins yet'}</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Best day</div>
      <div class="wt-val">${m.best ? `${DOW_SHORT[m.best.dt.getDay()]} ${m.best.dt.getDate()}` : '—'}</div>
      <div class="wt-sub">${m.best ? `${MON_TITLE[m.best.dt.getMonth()]} · ${m.best.sc.pct}% done` : 'No logged days yet'}</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Worst day</div>
      <div class="wt-val">${m.worst ? `${DOW_SHORT[m.worst.dt.getDay()]} ${m.worst.dt.getDate()}` : '—'}</div>
      <div class="wt-sub">${m.worst ? `${MON_TITLE[m.worst.dt.getMonth()]} · ${m.worst.sc.pct}% done` : 'No logged days yet'}</div>
    </div>
    <div class="wkrev-tile">
      <div class="wt-label">Longest streak</div>
      <div class="wt-val">${m.hN ? `${m.streakDays}<small>days</small>` : '—'}</div>
      <div class="wt-sub">${m.streakDays && m.streakName ? esc(m.streakName) : (m.hN ? 'No active streak' : 'No habits yet')}</div>
    </div>`;

  const past = Object.keys(s.reviews || {})
    .filter(k => k !== key && /^\d{4}-\d{2}-\d{2}$/.test(k))
    .filter(k => {
      const x = s.reviews[k];
      return x && (String(x.well || '').trim() || String(x.change || '').trim() || String(x.focus || '').trim() || (x.nextTop3 || []).some(t => String(t || '').trim()));
    })
    .sort().reverse();
  const pastHtml = past.length ? past.map(k => {
    const ws = parseKey(k), we = addDays(ws, 6);
    const x = s.reviews[k];
    const open = reviewOpenKey === k;
    const label = `${ws.getDate()} ${MON_TITLE[ws.getMonth()]} – ${we.getDate()} ${MON_TITLE[we.getMonth()]} ${we.getFullYear()}`;
    const top = (x.nextTop3 || []).map(t => String(t || '').trim()).filter(Boolean);
    const body = open ? `
      <div class="wkrev-past-body">
        <div><span>What went well</span><p>${esc(String(x.well || '').trim() || '—')}</p></div>
        <div><span>What to change</span><p>${esc(String(x.change || '').trim() || '—')}</p></div>
        <div><span>One focus for next week</span><p>${esc(String(x.focus || '').trim() || '—')}</p></div>
        ${top.length ? `<div><span>Next week's top 3</span><ol>${top.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
      </div>` : '';
    return `<li class="wkrev-past-item ${open ? 'is-open' : ''}">
      <button type="button" class="wkrev-past-head" data-action="review-open" data-key="${k}" aria-expanded="${open ? 'true' : 'false'}">
        <span>${label}</span>
        <em>${esc(String(x.focus || '').trim() || String(x.well || '').trim() || 'Open review')}</em>
      </button>
      ${body}
    </li>`;
  }).join('') : `<li class="wkrev-empty">Past reviews will appear here after each week.</li>`;

  return `
  <section class="card wkrev-card" data-review-card>
    <div class="card-head">
      <span class="chip">${icon('target')}</span>
      <span class="card-title">Weekly review</span>
      <span class="head-note">last 7 days · ${rangeText}</span>
    </div>
    <div class="wkrev-grid">${tiles}</div>
    ${m.logged ? '' : `<div class="wkrev-note">No activity logged in the last 7 days yet. Add water, sleep, movement, mood or habits to fill this review.</div>`}
    <div class="wkrev-fields">
      <label class="wkrev-field"><span>What went well</span>
        <textarea class="field" rows="2" data-rfield="well" data-key="${key}" placeholder="Three wins, big or small...">${esc(r.well)}</textarea>
      </label>
      <label class="wkrev-field"><span>What to change</span>
        <textarea class="field" rows="2" data-rfield="change" data-key="${key}" placeholder="One thing to do differently...">${esc(r.change)}</textarea>
      </label>
      <label class="wkrev-field"><span>One focus for next week</span>
        <textarea class="field" rows="2" data-rfield="focus" data-key="${key}" placeholder="The one thing that matters most...">${esc(r.focus)}</textarea>
      </label>
    </div>
    <div class="wkrev-top3">
      <div class="wkrev-subhead"><span class="card-title">Next week's top 3</span><span class="head-note">writes into your Top 3 list</span></div>
      <div class="wkrev-top3-row">
        ${[0, 1, 2].map(i => `<input class="field" type="text" data-rtop3="${i}" data-key="${key}" value="${esc(r.nextTop3[i])}" placeholder="Priority ${i + 1}..." autocomplete="off" aria-label="Next week priority ${i + 1}" />`).join('')}
      </div>
      <div class="wkrev-actions">
        <button class="btn btn--accent" type="button" data-action="review-top3" data-key="${key}">Set next week's top 3</button>
      </div>
    </div>
    <div class="wkrev-past">
      <div class="wkrev-subhead"><span class="card-title">Past reviews</span><span class="head-note">${past.length} saved</span></div>
      <ul class="wkrev-past-list">${pastHtml}</ul>
    </div>
  </section>`;
}
function setNextTop3(key) {
  const r = reviewFor(key);
  const items = r.nextTop3.map(t => String(t || '').trim()).filter(Boolean).slice(0, 3);
  if (!items.length) { toast('Type at least one task for next week.'); return; }
  if (state.top3 && state.top3.length && !confirm('Replace your current Top 3 with next week\'s Top 3?')) return;
  state.top3 = items.map(text => ({ text, done: false }));
  save();
  toast(`Top 3 set: <b>${items.length}</b> ${items.length === 1 ? 'task' : 'tasks'} ready on Today.`, 'Open Today', () => switchView('today'));
  if (currentView === 'stats') renderStats(); else renderToday();
}
function bindReview(root) {
  if (!root) return;
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.dataset.action === 'review-top3') setNextTop3(el.dataset.key);
    else if (el.dataset.action === 'review-open') {
      reviewOpenKey = reviewOpenKey === el.dataset.key ? null : el.dataset.key;
      if (currentView === 'stats') renderStats(); else renderToday();
    }
  });
  root.addEventListener('input', e => {
    const f = e.target.closest('[data-rfield]');
    if (f) {
      const r = reviewFor(f.dataset.key);
      r[f.dataset.rfield] = f.value;
      r.updatedAt = Date.now();
      save();
      return;
    }
    const t = e.target.closest('[data-rtop3]');
    if (t) {
      const r = reviewFor(t.dataset.key);
      const i = +t.dataset.rtop3;
      if (!Array.isArray(r.nextTop3)) r.nextTop3 = ['', '', ''];
      r.nextTop3[i] = t.value;
      r.updatedAt = Date.now();
      save();
    }
  });
}

/* ============================================================
   STATS VIEW
   ============================================================ */
function sleepLineChart(vals) {
  vals = vals || [];
  if (!vals.length) return '';
  const W = 640, H = 232, L = 38, R = 18, T = 22, B = 32;
  const labels = WEEK_LETTERS;
  const lo = Math.max(0, Math.floor(Math.min(...vals) - 1));
  const hiRaw = Math.ceil(Math.max(...vals) + 0.5);
  const minY = lo, maxY = hiRaw < lo + 1 ? lo + 1 : hiRaw;
  const last = vals.length - 1;
  const x = i => L + i * (W - L - R) / Math.max(1, last);
  const y = v => T + (1 - (v - minY) / (maxY - minY)) * (H - T - B);
  const avgV = avg(vals);
  let grid = '';
  for (let k = 0; k <= 4; k++) {
    const v = minY + (maxY - minY) * k / 4;
    const lbl = (Math.round(v * 10) / 10).toString() + 'h';
    grid += `<line x1="${L}" y1="${y(v).toFixed(1)}" x2="${W - R}" y2="${y(v).toFixed(1)}" stroke="rgba(255,170,120,.10)" stroke-width="1"/>
      <text x="${L - 8}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end" class="axis-label">${lbl}</text>`;
  }
  const pts = vals.map((v, i) => [x(i), y(v)]);
  const line = smoothPath(pts);
  const area = line + ` L${x(last).toFixed(1)},${H - B} L${x(0).toFixed(1)},${H - B} Z`;
  const dots = vals.map((v, i) => {
    const isT = i === DOW_IDX;
    return `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${isT ? 5.5 : 4}" style="fill:${isT ? 'var(--accent-3)' : 'var(--p-base,#22140f)'};stroke:${isT ? 'var(--accent)' : 'var(--accent-2)'}" stroke-width="${isT ? 3 : 2}" style="${isT ? 'filter:drop-shadow(0 0 8px rgba(255,120,45,.9))' : ''}"/>`;
  }).join('');
  const xl = labels.map((l, i) => `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="axis-label ${i === DOW_IDX ? 'is-today' : ''}">${l}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sleep this week line chart">
    <defs>
      <linearGradient id="sleepArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".38"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient>
      <linearGradient id="sleepLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--accent-2)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient>
    </defs>
    ${grid}
    <line x1="${L}" y1="${y(avgV).toFixed(1)}" x2="${W - R}" y2="${y(avgV).toFixed(1)}" stroke="rgba(255,200,150,.45)" stroke-width="1.2" stroke-dasharray="5 5"/>
    <text x="${L + 6}" y="${(y(avgV) - 7).toFixed(1)}" text-anchor="start" class="axis-label" style="fill:var(--accent-2)">avg ${avgV.toFixed(1)}h</text>
    <path d="${area}" fill="url(#sleepArea)"/>
    <path d="${line}" fill="none" stroke="url(#sleepLine)" stroke-width="3" stroke-linecap="round" style="filter:drop-shadow(0 0 8px rgba(255,110,40,.45))"/>
    ${dots}
    <text x="${x(last).toFixed(1)}" y="${(y(vals[last]) - 13).toFixed(1)}" text-anchor="middle" class="val-label">${vals[last].toFixed(1)}h</text>
    ${xl}
  </svg>`;
}

function barChart(values, opts) {
  const W = 560, H = 226, L = 34, R = 14, T = 24, B = 30;
  const goal = opts.goal || 0;
  const maxV = Math.max(goal * 1.08, ...values, 1);
  const slot = (W - L - R) / values.length;
  const bw = Math.min(26, slot * 0.5);
  const y = v => T + (1 - v / maxV) * (H - T - B);
  let grid = '';
  [0.25, 0.5, 0.75, 1].forEach(f => {
    const gv = maxV * f;
    grid += `<line x1="${L}" y1="${y(gv).toFixed(1)}" x2="${W - R}" y2="${y(gv).toFixed(1)}" stroke="rgba(255,170,120,.09)" stroke-width="1"/>`;
  });
  const bars = values.map((v, i) => {
    const cx = L + slot * i + slot / 2;
    const isT = i === DOW_IDX;
    const top = y(v), base = H - B;
    const h = Math.max(4, base - top);
    const fill = isT ? 'url(#barHot)' : 'url(#barCool)';
    const glow = isT ? 'style="filter:drop-shadow(0 0 9px rgba(255,110,40,.7))"' : '';
    return `<rect x="${(cx - bw / 2).toFixed(1)}" y="${T}" width="${bw.toFixed(1)}" height="${(base - T).toFixed(1)}" rx="${(bw / 2).toFixed(1)}" fill="rgba(255,255,255,.045)"/>
      <rect x="${(cx - bw / 2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(bw / 2, h / 2).toFixed(1)}" fill="${fill}" ${glow}/>
      <text x="${cx.toFixed(1)}" y="${(base - h - 7).toFixed(1)}" text-anchor="middle" class="axis-label ${isT ? 'is-today' : ''}">${opts.fmt ? opts.fmt(v) : v}</text>
      <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="axis-label ${isT ? 'is-today' : ''}">${WEEK_LETTERS[i]}</text>`;
  }).join('');
  const goalLine = goal ? `<line x1="${L}" y1="${y(goal).toFixed(1)}" x2="${W - R}" y2="${y(goal).toFixed(1)}" style="stroke:var(--accent-2)" opacity=".5" stroke-width="1.2" stroke-dasharray="5 5"/>
    <text x="${W - R}" y="${(y(goal) - 6).toFixed(1)}" text-anchor="end" class="axis-label" style="fill:var(--accent-2)">goal ${opts.goalLabel || goal}</text>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || 'Bar chart')}">
    <defs>
      <linearGradient id="barHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent-3)"/><stop offset=".5" style="stop-color:var(--accent-2)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient>
      <linearGradient id="barCool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(160,160,178,.72)"/><stop offset="1" stop-color="rgba(92,94,112,.55)"/></linearGradient>
    </defs>
    ${grid}${bars}${goalLine}
  </svg>`;
}

function donutChart(pct, size = 158, stroke = 17) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - clamp(pct, 0, 100) / 100);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Habits complete today">
    <defs><linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--accent-3)"/><stop offset=".5" style="stop-color:var(--accent-2)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.075)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#donutGrad)" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"
      style="filter:drop-shadow(0 0 8px rgba(255,110,40,.5));transition:stroke-dashoffset .5s"/>
    <text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" class="donut-num">${pct}%</text>
    <text x="${size / 2}" y="${size / 2 + 19}" text-anchor="middle" class="donut-sub">TODAY</text>
  </svg>`;
}

function renderStats() {
  const s = state, d = DOW_IDX;
  const wkDates = weekDates(TODAY);
  const entries = wkDates.map(dt => getDay(dt));
  const habitIds = new Set(s.habits.map(h => h.id));
  const todayE = entries[d] || emptyDay();
  const doneToday = (todayE.habitsDone || []).filter(id => habitIds.has(id));
  const sleepVals = entries.filter(e => e && e.sleep > 0).map(e => e.sleep);
  const moveVals = entries.filter(e => e && e.move > 0).map(e => e.move);
  const waterVals = entries.filter(e => e && e.water > 0).map(e => e.water);
  const avgSleep = sleepVals.length ? avg(sleepVals) : 0;
  const moveTotal = sum(moveVals);
  const moveAvg = moveVals.length ? Math.round(avg(moveVals)) : 0;
  const waterAvg = waterVals.length ? avg(waterVals) : 0;
  const sleepSeries = wkDates.map(dt => { const e = getDay(dt); return e && e.sleep > 0 ? e.sleep : 0; });
  const moveSeries = wkDates.map(dt => { const e = getDay(dt); return e && e.move > 0 ? e.move : 0; });
  const waterSeries = wkDates.map(dt => { const e = getDay(dt); return e && e.water > 0 ? e.water : 0; });
  const habitsDone = doneToday.length;
  const habitN = s.habits.length || 1;
  const habitPct = s.habits.length ? Math.round((habitsDone / habitN) * 100) : 0;
  const weekChecks = entries.reduce((a, e) => a + (e ? (e.habitsDone || []).filter(id => habitIds.has(id)).length : 0), 0);
  const weekChecksGoal = habitN * 7;
  const streakMax = Math.max(0, ...s.habits.map(h => habitStreak(h.id)));

  const tiles = `
  <div class="stat-tiles">
    <div class="card stat-tile">
      <div class="st-label"><span class="chip" style="width:22px;height:22px">${icon('moon')}</span>Sleep</div>
      <div class="st-num">${avgSleep.toFixed(1)}<small>h</small></div>
      <div class="st-sub">${sleepVals.length ? sleepVals.length + '-night average' : 'No nights logged yet'} · goal <b>${s.sleepGoal}h</b></div>
    </div>
    <div class="card stat-tile">
      <div class="st-label"><span class="chip" style="width:22px;height:22px">${icon('activity')}</span>Exercise</div>
      <div class="st-num">${moveTotal}<small>min</small></div>
      <div class="st-sub">this week · ${moveAvg} min a day${moveVals.length ? '' : ' (no entry yet)'}</div>
    </div>
    <div class="card stat-tile">
      <div class="st-label"><span class="chip" style="width:22px;height:22px">${icon('droplet')}</span>Hydration</div>
      <div class="st-num">${waterAvg.toFixed(1)}<small>glasses</small></div>
      <div class="st-sub">daily average · goal <b>${s.waterGoal}</b></div>
    </div>
    <div class="card stat-tile">
      <div class="st-label"><span class="chip" style="width:22px;height:22px">${icon('flame')}</span>Best habit streak</div>
      <div class="st-num">${streakMax}<small>days</small></div>
      <div class="st-sub">${habitsDone} of ${s.habits.length} habits done today</div>
    </div>
  </div>`;

  const legend = s.habits.length ? s.habits.map(h => {
    const done = doneToday.includes(h.id);
    return `<li><i style="background:${done ? 'linear-gradient(135deg,var(--accent-2),var(--accent))' : 'rgba(255,255,255,.16)'}"></i>${esc(h.name)}<b>${done ? 'Done' : 'Pending'}</b></li>`;
  }).join('') : `<li class="todo-empty">No habits yet.</li>`;

  const goalRows = [
    { name: 'Sleep', pct: clamp(Math.round((avgSleep / (s.sleepGoal || 1)) * 100), 0, 100), val: `${avgSleep.toFixed(1)}h of ${s.sleepGoal}h` },
    { name: 'Exercise', pct: clamp(Math.round((moveAvg / (s.moveGoal || 1)) * 100), 0, 100), val: `${moveAvg} of ${s.moveGoal} min a day` },
    { name: 'Water', pct: clamp(Math.round((waterAvg / s.waterGoal) * 100), 0, 100), val: `${waterAvg.toFixed(1)} of ${s.waterGoal} glasses` },
    { name: 'Habits this week', pct: clamp(Math.round((weekChecks / weekChecksGoal) * 100), 0, 100), val: `${weekChecks} of ${weekChecksGoal} check-ins` }
  ].map(g => `
    <div class="statbar">
      <div class="sb-head"><span>${g.name}</span><b>${g.val}</b></div>
      <div class="progress"><i style="width:${g.pct}%"></i></div>
    </div>`).join('');

  const projectBars = (state.projects || []).map(p => {
    const tot = p.items.length, dn = p.items.filter(i => i.done).length;
    const pct = tot ? clamp(Math.round((dn / tot) * 100), 0, 100) : 0;
    return `
    <div class="statbar">
      <div class="sb-head"><span>${esc(p.title)}</span><b>${dn} of ${tot} · ${pct}%</b></div>
      <div class="progress"><i style="width:${pct}%"></i></div>
    </div>`;
  }).join('');

  const html = `
  <div class="page-head">
    <div>
      <h2>The week in <em>review</em></h2>
      <p>Sleep, exercise, water and habits — the week at a glance.</p>
    </div>
  </div>
  ${reviewCardHtml()}
  ${tiles}
  <div class="stats-grid">
    <section class="card s-span7">
      <div class="card-head">
        <span class="chip">${icon('moon')}</span>
        <span class="card-title">Sleep trend</span>
        <span class="head-note">this week · avg <b>${avgSleep.toFixed(1)}h</b></span>
      </div>
      <div class="chart-wrap">${sleepLineChart(sleepSeries)}</div>
      <div class="chart-caption">The dashed line is your average. Today's point glows. Aim for ${s.sleepGoal} hours a night.</div>
    </section>

    <section class="card s-span5">
      <div class="card-head">
        <span class="chip">${icon('target')}</span>
        <span class="card-title">Habits today</span>
        <span class="head-note">${habitsDone} of ${s.habits.length} done</span>
      </div>
      <div class="donut-wrap">
        ${donutChart(habitPct)}
        <ul class="donut-legend">${legend}</ul>
      </div>
      <div class="chart-caption">${habitPct === 100 ? 'All habits checked. A perfect day.' : `Tick ${s.habits.length - habitsDone} more to close the ring.`}</div>
    </section>

    <section class="card s-span6">
      <div class="card-head">
        <span class="chip">${icon('activity')}</span>
        <span class="card-title">Exercise</span>
        <span class="head-note">minutes per day · total <b>${moveTotal}</b></span>
      </div>
      <div class="chart-wrap">${barChart(moveSeries, { goal: s.moveGoal, goalLabel: `${s.moveGoal} min`, label: 'Exercise minutes per day', fmt: v => v >= 60 ? (v / 60).toFixed(1) + 'h' : v + 'm' })}</div>
      <div class="chart-caption">Orange bars mark today. The dashed line is your daily goal.</div>
    </section>

    <section class="card s-span6">
      <div class="card-head">
        <span class="chip">${icon('droplet')}</span>
        <span class="card-title">Hydration</span>
        <span class="head-note">glasses per day · avg <b>${waterAvg.toFixed(1)}</b></span>
      </div>
      <div class="chart-wrap">${barChart(waterSeries, { goal: s.waterGoal, goalLabel: `${s.waterGoal} glasses`, label: 'Glasses of water per day' })}</div>
      <div class="chart-caption">A glass is about 250 ml. Small sips all day beat one big gulp.</div>
    </section>

    <section class="card s-span12">
      <div class="card-head">
        <span class="chip">${icon('chart')}</span>
        <span class="card-title">Goals progress</span>
        <span class="head-note">this week vs daily targets</span>
      </div>
      <div class="stat-bars">${goalRows}${projectBars}</div>
    </section>
  </div>`;

  $('#view-stats').innerHTML = html;
}

/* ============================================================
   DOCS / UPLOADS VIEW
   ============================================================ */
const LIB_SRC = {
  tess: 'libs/tesseract.min.js'
};
let uploadState = { busy: '', error: '', review: null };

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const old = document.querySelector(`script[data-src="${src}"]`);
    if (old) {
      if (old.dataset.loaded) { resolve(); return; }
      old.addEventListener('load', () => resolve());
      old.addEventListener('error', () => reject(new Error('Could not load the reader. Reload the page and try again.')));
      return;
    }
    const s = document.createElement('script');
    s.src = src; s.dataset.src = src;
    s.onload = () => { s.dataset.loaded = '1'; resolve(); };
    s.onerror = () => reject(new Error('Could not load the reader. Reload the page and try again.'));
    document.head.appendChild(s);
  });
}

function prepImageForOcr(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
        if (!nw || !nh) throw new Error('image');
        let scale = clamp(1800 / nw, 1, 2.5);
        if (nw * scale > 2600) scale = 2600 / nw;
        const w = Math.round(nw * scale), h = Math.round(nh * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const data = ctx.getImageData(0, 0, w, h);
          const px = data.data;
          for (let i = 0; i < px.length; i += 4) {
            let g = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
            g = g < 120 ? Math.max(0, g - 18) : Math.min(255, g + 18);
            px[i] = px[i + 1] = px[i + 2] = g;
          }
          ctx.putImageData(data, 0, 0);
        } catch (err) { /* keep the plain copy if pixel access is blocked */ }
        URL.revokeObjectURL(url);
        if (c.toBlob) c.toBlob(blob => blob ? resolve(blob) : reject(new Error('image')), 'image/png');
        else reject(new Error('image'));
      } catch (err) { URL.revokeObjectURL(url); reject(err); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

async function ocrImage(file) {
  await loadScript(LIB_SRC.tess);
  if (!window.Tesseract) throw new Error('The image reader did not load.');
  let src = file;
  try { src = await prepImageForOcr(file); } catch (e) { src = file; }
  const base = new URL('libs/', location.href).href;
  const res = await window.Tesseract.recognize(src, 'eng', {
    workerPath: base + 'tesseract-worker.min.js',
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    gzip: true
  });
  return (res && res.data && res.data.text) || '';
}

function fileKind(file) {
  const n = (file.name || '').toLowerCase();
  const t = (file.type || '').toLowerCase();
  if (t.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/.test(n)) return 'image';
  return 'other';
}

const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function findDate(text) {
  const t = String(text || '');
  const mk = name => MONTH_KEYS.indexOf(String(name).slice(0, 3).toLowerCase());
  const build = (d, mo, y, hasYear) => {
    if (mo < 0 || d < 1 || d > 31) return null;
    const dt = new Date(y, mo, d);
    if (dt.getMonth() !== mo) return null;
    if (!hasYear && dt < TODAY) dt.setFullYear(y + 1);
    return dateKey(dt);
  };
  const yNow = TODAY.getFullYear();
  const months = 'january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec';
  const reDMY = new RegExp('(\\d{1,2})(?:st|nd|rd|th)?\\s+(' + months + ')[a-z]*\\.?,?\\s*(\\d{4})?', 'i');
  const reMDY = new RegExp('(' + months + ')[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s*(\\d{4})?', 'i');
  let m = t.match(reDMY);
  if (m) { const r = build(+m[1], mk(m[2]), m[3] ? +m[3] : yNow, !!m[3]); if (r) return r; }
  m = t.match(reMDY);
  if (m) { const r = build(+m[2], mk(m[1]), m[3] ? +m[3] : yNow, !!m[3]); if (r) return r; }
  m = t.match(/(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?!\d)/);
  if (m) { const r = build(+m[3], +m[2] - 1, +m[1], true); if (r) return r; }
  m = t.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; const r = build(+m[1], +m[2] - 1, y, true); if (r) return r; }
  return null;
}

function cleanTitleFromFile(name) {
  const t = String(name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t || /^(img|image|doc|document|scan|photo|whatsapp|screenshot)[\s\d-]*$/i.test(t)) return '';
  return t.replace(/\b\w/g, c => c.toUpperCase()).slice(0, 60);
}

const HEAD_WORD_RE = /^(unit|chapter|module|part|section|semester|paper|topic|lesson)\b\s*[-–—:.)]*\s*([ivxlcdm]+|\d+)?\s*[-–—:.)]*\s*(.*)$/i;
const HEAD_LABEL = { unit: 'Unit', chapter: 'Chapter', module: 'Module', part: 'Part', section: 'Section', semester: 'Semester', paper: 'Paper', topic: 'Topic', lesson: 'Lesson' };
const DOC_NOISE_RE = /^(page\s*\d+(\s*(of|\/)\s*\d+)?|\d+\s*[\/|]\s*\d+|https?:\/\/\S+|www\.\S+)$/i;
const DOC_BOILER_RE = /^(syllabus|contents?|topics?|index|course\s+(?:title|code|objectives?|outcomes?|description|structure)|credit(?:s)?|total\s+(?:marks|credits|hours)|marks|hours|references?|text\s*books?|recommended\s+books?|prescribed\s+books?|evaluation|assessment|attendance|examination|pattern)\b[\s:.–-]*\d*\s*$/i;
function cleanOcrLine(l) {
  return String(l || '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—•*·▪◦●○■□>]+/, '')
    .trim();
}
function splitTopicLine(l) {
  let s = String(l || '').trim();
  if (/\b\d{1,2}[.)]\s*[A-Za-z]/.test(s) && s.length > 20) {
    s = s.split(/(?=\b\d{1,2}[.)]\s*[A-Za-z])/).map(x => x.replace(/^\d{1,2}[.)]\s*/, '').trim()).filter(x => x.length >= 3).join(' | ');
  } else {
    s = s.replace(/^\d{1,2}[.)]\s*/, '');
  }
  return s.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
}
function parseDocument(raw, fileName) {
  const rawText = String(raw || '').replace(/\r/g, '').replace(/\u00a0/g, ' ');
  const text = rawText.replace(/(\s)(?=(?:unit|chapter|module|part|section|semester|paper|topic|lesson)\b\s*[-–—:.)]*\s*(?:[ivxlcdm]+\d*|\d+)\b)/gi, '\n');
  const lines = text.split('\n').map(cleanOcrLine).filter(Boolean);
  const work = lines.filter(l => !DOC_NOISE_RE.test(l) && !DOC_BOILER_RE.test(l));
  const low = (text + ' ' + fileName).toLowerCase();
  const isSyllabus = /syllabus|semester|course|subject|unit\s*[-:]?\s*[ivx\d]|chapter\s*\d|module\s*\d/.test(low);
  const isEvent = !isSyllabus && /wedding|shaadi|marriage|invitation|reception|engagement|sangeet|mehendi|haldi|birthday|anniversary|ceremony|(?:birthday|dinner|house|pool)\s+party/.test(low);

  /* 1. Find headings, then collect the topics under each heading. */
  const heads = [];
  work.forEach((l, i) => {
    const m = l.match(HEAD_WORD_RE);
    if (!m) return;
    const rest = (m[3] || '').trim();
    if (!m[2] && !rest) return;
    if (!m[2] && rest.length > 70) return;
    if (/^of\b/i.test(rest)) return;
    const base = l.replace(/[\s:–—.\-]+$/, '');
    const label = (base + (rest && base.toLowerCase().indexOf(rest.toLowerCase()) === -1 ? ': ' + rest : '')).replace(/\s+/g, ' ').trim();
    if (label.length < 3) return;
    const tag = m[2] ? `${HEAD_LABEL[m[1].toLowerCase()] || 'Unit'} ${m[2]}` : (HEAD_LABEL[m[1].toLowerCase()] || 'Unit');
    heads.push({ idx: i, label: label.slice(0, 90), tag, plain: !rest || base.toLowerCase() === rest.toLowerCase() });
  });
  const fromHeads = [];
  if (heads.length) {
    heads.forEach((h, k) => {
      const end = k + 1 < heads.length ? heads[k + 1].idx : work.length;
      const topics = [];
      const seen = {};
      for (let i = h.idx + 1; i < end; i++) {
        const l = work[i];
        if (!/[a-z]/i.test(l) || l.length < 3) continue;
        if (l.toLowerCase() === h.tag.toLowerCase()) continue;
        if (DOC_NOISE_RE.test(l) || DOC_BOILER_RE.test(l)) continue;
        if (/^(due|deadline|submit|submission|last date|exam|test|quiz|assignment|date)\b/i.test(l)) continue;
        splitTopicLine(l).forEach(tp => {
          if (tp.length < 3 || tp.length > 130) return;
          const key = tp.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!key || seen[key]) return;
          seen[key] = 1;
          topics.push(tp);
        });
      }
      if (topics.length) {
        topics.forEach(tp => fromHeads.push(`${h.tag} · ${tp}`));
      } else if (h.label.length >= 3) {
        fromHeads.push(h.label);
      }
    });
  }

  /* 2. Fall back to bullets, numbered lines or plain lines. */
  const bulleted = [];
  work.forEach(l => {
    const m = l.match(/^(?:\d{1,2}[.)]|[-–—•*▪◦●])\s+(.{3,110})$/);
    if (m) bulleted.push(m[1].trim());
  });
  const loose = [];
  work.forEach(l => { if (l.length >= 4 && l.length <= 90) loose.push(l); });

  let items = fromHeads.length >= 2 ? fromHeads : bulleted.length >= 2 ? bulleted : loose.length >= 2 ? loose : fromHeads;
  if (isEvent && items.length < 2) {
    items = ['RSVP to the invitation', 'Pick the outfit', 'Buy a gift', 'Plan the travel', 'Confirm the date and venue'];
  }
  const seen = {};
  items = items.filter(x => {
    const k = String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!k || seen[k]) return false;
    seen[k] = 1;
    return true;
  }).slice(0, 80);
  let title = '';
  if (isEvent) {
    const line = lines.find(l => /wedding|shaadi|marriage|reception|engagement|birthday|anniversary|invitation|ceremony/i.test(l) && l.length <= 70);
    if (line) title = line.replace(/^[^\w]+/, '').slice(0, 60);
  }
  if (!title) title = cleanTitleFromFile(fileName);
  if (!title && lines.length) {
    const first = lines.find(l => l.length >= 4 && !/^(syllabus|contents?|index|page\s*\d+)$/i.test(l));
    title = (first || lines[0]).slice(0, 60);
  }
  if (!title) title = isEvent ? 'Event plan' : 'New planner';
  return { title, kind: isEvent ? 'event' : isSyllabus ? 'syllabus' : 'doc', due: findDate(text), items, snippet: text.replace(/[ \t]+/g, ' ').trim().slice(0, 4000) };
}

const UNIT_ITEM_RE = /^\s*((?:Unit|Chapter|Module|Part|Section|Semester|Paper|Topic|Lesson)\s+(?:[IVXLCDM]+|\d+))\s*[·:.\-–—]\s*(.+)$/i;
function splitUnitItem(text) {
  const m = String(text || '').match(UNIT_ITEM_RE);
  return m ? { group: m[1], topic: m[2].trim() } : { group: '', topic: String(text || '').trim() };
}
function projectItemsHtml(p) {
  const rowHtml = (it, i, label) => `<li class="${it.done ? 'is-done' : ''}">
          <button class="todo-check" data-action="proj-toggle" data-id="${p.id}" data-i="${i}" aria-label="Toggle item">${icon('check')}</button>
          <span class="todo-txt editable" contenteditable="true" data-edit="project-item" data-id="${p.id}" data-i="${i}">${esc(label)}</span>
          <input class="proj-date" type="date" value="${isDateKeyStr(it.date) ? it.date : ''}" data-proj-date="${p.id}" data-i="${i}" aria-label="Study day" title="Study day" />
          <button class="todo-del" data-action="proj-item-del" data-id="${p.id}" data-i="${i}" aria-label="Delete item">${icon('trash')}</button>
        </li>`;
  if (!p.items.length) return `<li class="todo-empty">No items yet. Add one below.</li>`;
  const entries = p.items.map((it, i) => ({ it, i, ...splitUnitItem(it.text) }));
  const groups = [];
  entries.forEach(en => { if (en.group && !groups.includes(en.group)) groups.push(en.group); });
  const isStudy = p.kind === 'syllabus' || groups.length > 0;
  if (!isStudy || !groups.length) return p.items.map((it, i) => rowHtml(it, i, it.text)).join('');
  let out = '';
  groups.forEach(g => {
    const list = entries.filter(en => en.group === g);
    const gDone = list.filter(en => en.it.done).length;
    out += `<li class="proj-group"><span>${esc(g)}</span><em>${gDone}/${list.length}</em></li>`;
    out += list.map(en => rowHtml(en.it, en.i, en.topic)).join('');
  });
  const rest = entries.filter(en => !en.group);
  if (rest.length) {
    const rDone = rest.filter(en => en.it.done).length;
    out += `<li class="proj-group"><span>Other topics</span><em>${rDone}/${rest.length}</em></li>`;
    out += rest.map(en => rowHtml(en.it, en.i, en.topic)).join('');
  }
  return out;
}

function projectCardHtml(p) {
  const total = p.items.length;
  const done = p.items.filter(i => i.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  let dueTxt = '';
  if (p.due) {
    const days = Math.round((parseKey(p.due) - TODAY) / 86400000);
    dueTxt = days > 1 ? `${days} days to go` : days === 1 ? 'Tomorrow' : days === 0 ? 'Today' : `${Math.abs(days)} days ago`;
  }
  const kindIcon = p.kind === 'event' ? 'calendar' : p.kind === 'syllabus' ? 'book' : 'list';
  return `<section class="card project-card ${total && done === total ? 'is-complete' : ''}">
    <div class="proj-head">
      <span class="chip">${icon(kindIcon)}</span>
      <div class="proj-titles">
        <div class="proj-title editable" contenteditable="true" data-edit="project-title" data-id="${p.id}">${esc(p.title)}</div>
        <div class="proj-sub">
          <span>${esc(p.source || 'Screenshot')}${p.due ? ' · ' + esc(dueTxt) : ''}</span>
          <label class="proj-duelabel">Date <input class="proj-date" type="date" value="${p.due || ''}" data-proj-due="${p.id}" aria-label="Planner date" /></label>
        </div>
      </div>
      <button class="icon-ghost proj-del" data-action="proj-del" data-id="${p.id}" title="Delete planner" aria-label="Delete planner">${icon('trash')}</button>
    </div>
    <div class="proj-body">
      <div class="proj-ring">
        ${ringSvg(pct, 96, 8, 'rgba(255,255,255,.08)')}
        <div class="ring-in"><b>${pct}<em>%</em></b><small>done</small></div>
      </div>
      <ul class="proj-items">${projectItemsHtml(p)}</ul>
    </div>
    <div class="proj-add">
      <input class="field" id="projAdd-${p.id}" type="text" placeholder="Add a topic or task..." autocomplete="off" />
      <button class="step step--accent" data-action="proj-add" data-id="${p.id}" aria-label="Add item">${icon('plus')}</button>
    </div>
    <div class="proj-foot">
      <span>${done} of ${total} done</span>
      <button class="pill" data-action="proj-send" data-id="${p.id}" title="Copy open items into The List with their dates">${icon('list')} Send open items to The List</button>
    </div>
  </section>`;
}

function renderDocs() {
  const up = uploadState || {};
  const rv = up.review;
  let statusHtml = '';
  if (up.busy) statusHtml = `<div class="upload-status"><span class="spinner"></span>${esc(up.busy)}</div>`;
  else if (up.error) statusHtml = `<div class="upload-status is-error">${esc(up.error)}</div>`;
  let reviewHtml = '';
  if (rv) {
    const picked = rv.items.filter(i => i.on).length;
    const kindLabel = rv.kind === 'event' ? 'Event plan' : rv.kind === 'syllabus' ? 'Study plan' : 'Checklist';
    reviewHtml = `<section class="card review-card">
      <div class="card-head">
        <span class="chip">${icon('sparkle')}</span>
        <span class="card-title">New planner found</span>
        <span class="head-note">${kindLabel}</span>
      </div>
      <div class="review-row">
        <span class="review-label">Name</span>
        <input class="field" id="reviewTitle" type="text" value="${esc(rv.title)}" aria-label="Planner name" />
      </div>
      <div class="review-row">
        <span class="review-label">Date</span>
        <input class="field review-date" id="reviewDue" type="date" value="${rv.due || ''}" aria-label="Planner date" />
        <span class="head-note">${rv.due ? 'Date found in the screenshot' : 'Optional'}</span>
      </div>
      <div class="review-count-line"><b id="reviewCount">${picked}</b> of ${rv.items.length} ${rv.kind === 'event' ? 'tasks' : 'topics'} selected. Tick the ones you want to track. Click any topic to edit its text.</div>
      <ul class="review-list">
        ${rv.items.map((it, i) => `<li>
          <div class="review-item ${it.on ? 'is-on' : ''}"><input type="checkbox" id="rvchk-${i}" data-review-item="${i}" ${it.on ? 'checked' : ''} /><span class="review-text editable" contenteditable="true" data-review-text="${i}">${esc(it.text)}</span></div>
          <button class="icon-ghost" data-action="review-del" data-i="${i}" aria-label="Remove item" title="Remove">${icon('trash')}</button>
        </li>`).join('')}
      </ul>
      <div class="review-add">
        <input class="field" id="reviewAddInput" type="text" placeholder="Add one more topic or task..." autocomplete="off" />
        <button class="step step--accent" data-action="review-add" aria-label="Add item">${icon('plus')}</button>
      </div>
      <details class="raw-text"><summary>Show the text I read from the screenshot</summary><pre>${esc(rv.rawSnippet || '')}</pre></details>
      <div class="review-actions">
        <button class="btn" data-action="review-create">Create planner ${icon('arrow')}</button>
        <button class="btn btn--ghost" data-action="review-cancel">No, cancel</button>
      </div>
    </section>`;
  }
  const projects = state.projects || [];
  const html = `
  <div class="page-head">
    <div>
      <h2>Upload a <em>screenshot</em></h2>
      <p>Drop a screenshot of a syllabus, timetable, invitation or task list. It reads the text and asks before it builds a tracker.</p>
    </div>
  </div>
  <section class="card upload-card">
    <input type="file" id="docFile" accept="image/png,image/jpeg,image/webp,image/bmp,image/*" hidden />
    <div class="upload-zone ${up.busy ? 'is-busy' : ''}" id="uploadZone" role="button" tabindex="0" aria-label="Upload a screenshot">
      <span class="upload-ico">${icon('upload')}</span>
      <div class="upload-txt">
        <b>${up.busy ? 'Reading your screenshot...' : 'Drop a screenshot here, or click to choose'}</b>
        <span>PNG, JPG or WebP screenshot only. It stays in your browser.</span>
      </div>
    </div>
    ${statusHtml}
    ${reviewHtml}
  </section>
  <div class="docs-list-wrap">
    <div class="docs-title">Your screenshot planners ${projects.length ? `<span>${projects.length}</span>` : ''}</div>
    <div class="projects-grid">
      ${projects.length ? projects.map(projectCardHtml).join('') : `<div class="card docs-empty">${icon('file')}<p>No screenshot planners yet. Drop a screenshot and I will break it into topics you can tick off and move between days.</p></div>`}
    </div>
  </div>`;
  $('#view-docs').innerHTML = html;
}

function syncReviewInputs() {
  const rv = uploadState && uploadState.review;
  if (!rv) return;
  const t = $('#reviewTitle'), d = $('#reviewDue');
  if (t) rv.title = t.value;
  if (d) rv.due = d.value;
}

async function handleFile(file) {
  if (!file) return;
  if (fileKind(file) !== 'image') { uploadState = { busy: '', error: 'Use a screenshot image (PNG, JPG or WebP). Other file types are not supported.', review: null }; renderDocs(); return; }
  if (file.size > 25 * 1024 * 1024) { uploadState = { busy: '', error: 'That screenshot is larger than 25 MB. Try a smaller one.', review: null }; renderDocs(); return; }
  uploadState = { busy: 'Reading the screenshot... this can take a few seconds.', error: '', review: null };
  renderDocs();
  try {
    const text = await ocrImage(file);
    const parsed = parseDocument(text, file.name);
    if (!parsed.items.length) throw new Error('I could not find readable text in this screenshot.');
    uploadState = { busy: '', error: '', review: { title: parsed.title, kind: parsed.kind, due: parsed.due, items: parsed.items.map(t => ({ text: t, on: true })), rawSnippet: parsed.snippet, source: file.name } };
    renderDocs();
  } catch (err) {
    uploadState = { busy: '', error: (err && err.message) || 'Could not read that screenshot.', review: null };
    renderDocs();
  }
}

function createProject() {
  const rv = uploadState && uploadState.review;
  if (!rv) return;
  const title = ((($('#reviewTitle') || {}).value || rv.title || 'Untitled').trim()) || 'Untitled';
  const due = ((($('#reviewDue') || {}).value || rv.due || '').trim()) || null;
  const items = rv.items.filter(i => i.on && i.text.trim()).map(i => {
    const o = { id: uid(), text: i.text.trim(), done: false };
    if (isDateKeyStr(due)) o.date = due;
    return o;
  });
  if (!items.length) { toast('Pick at least one item to track.'); return; }
  const p = { id: uid(), title, kind: rv.kind, due, source: rv.source || '', createdAt: Date.now(), items };
  state.projects.unshift(p);
  uploadState = { busy: '', error: '', review: null };
  save(); renderDocs();
  toast(`Created <b>${esc(title)}</b> with ${items.length} ${items.length === 1 ? 'item' : 'items'}.`);
}

function bindDocs() {
  const view = $('#view-docs');
  view.addEventListener('click', e => {
    if (e.target.closest('[contenteditable="true"], input, textarea, select')) return;
    if (e.target.closest('#uploadZone')) { const f = $('#docFile'); if (f) f.click(); return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    if (act === 'review-cancel') { uploadState = { busy: '', error: '', review: null }; renderDocs(); return; }
    if (act === 'review-create') { syncReviewInputs(); createProject(); return; }
    if (act === 'review-add' || act === 'review-del') {
      syncReviewInputs();
      const rv = uploadState && uploadState.review; if (!rv) return;
      if (act === 'review-add') {
        const inp = $('#reviewAddInput');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        rv.items.push({ text: txt, on: true });
      } else {
        rv.items.splice(+el.dataset.i, 1);
      }
      renderDocs();
      if (act === 'review-add') { const f = $('#reviewAddInput'); if (f) f.focus(); }
      return;
    }
    const p = (state.projects || []).find(x => x.id === el.dataset.id);
    if (!p) return;
    if (act === 'proj-toggle') { const it = p.items[+el.dataset.i]; if (it) { it.done = !it.done; save(); renderDocs(); } return; }
    if (act === 'proj-item-del') { p.items.splice(+el.dataset.i, 1); save(); renderDocs(); return; }
    if (act === 'proj-del') {
      if (!confirm('Delete this planner?')) return;
      state.projects = state.projects.filter(x => x.id !== p.id);
      save(); renderDocs(); return;
    }
    if (act === 'proj-add') {
      const inp = document.getElementById('projAdd-' + p.id);
      const txt = inp ? inp.value.trim() : '';
      if (!txt) { if (inp) inp.focus(); return; }
      const nt = { id: uid(), text: txt, done: false };
      if (isDateKeyStr(p.due)) nt.date = p.due;
      p.items.push(nt);
      save(); renderDocs();
      const f = document.getElementById('projAdd-' + p.id); if (f) f.focus();
      return;
    }
    if (act === 'proj-send') {
      const open = p.items.filter(i => !i.done);
      if (!open.length) { toast('Everything in this planner is done.'); return; }
      let added = 0, moved = 0;
      const hasDue = p.due && isDateKeyStr(p.due);
      open.forEach(i => {
        const date = isDateKeyStr(i.date) ? i.date : (hasDue ? p.due : null);
        const ex = state.todos.find(t => t.text.toLowerCase() === i.text.toLowerCase());
        if (ex) {
          if (!ex.done && date && ex.dueDate !== date) { ex.dueDate = date; moved++; }
          return;
        }
        const nt = { id: uid(), text: i.text, done: false };
        if (date) nt.dueDate = date;
        state.todos.push(nt); added++;
      });
      save();
      const bits = [];
      if (added) bits.push(`Added <b>${added}</b> ${added === 1 ? 'item' : 'items'} to The List`);
      if (moved) bits.push(`moved <b>${moved}</b> to a new day`);
      const msg = bits.length ? bits.join(', ') + '.' : 'Those items are already on The List with the same dates.';
      toast(msg, 'Open list', () => {
        switchView('today');
        setTimeout(() => { const c = $('#cardList'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
      });
    }
  });
  view.addEventListener('change', e => {
    const f = e.target.closest('#docFile');
    if (f) { handleFile(f.files && f.files[0]); return; }
    const pd = e.target.closest('input[data-proj-date]');
    if (pd) {
      const p = (state.projects || []).find(x => x.id === pd.dataset.projDate);
      const it = p && p.items[+pd.dataset.i];
      if (!it) return;
      if (isDateKeyStr(pd.value)) it.date = pd.value; else delete it.date;
      save();
      return;
    }
    const pdu = e.target.closest('input[data-proj-due]');
    if (pdu) {
      const p = (state.projects || []).find(x => x.id === pdu.dataset.projDue);
      if (!p) return;
      p.due = isDateKeyStr(pdu.value) ? pdu.value : null;
      save(); renderDocs();
      return;
    }
    const cb = e.target.closest('input[data-review-item]');
    if (cb) {
      const rv = uploadState && uploadState.review; if (!rv) return;
      const i = +cb.dataset.reviewItem;
      if (rv.items[i]) rv.items[i].on = cb.checked;
      const lab = cb.closest('.review-item'); if (lab) lab.classList.toggle('is-on', cb.checked);
      const cnt = $('#reviewCount'); if (cnt) cnt.textContent = rv.items.filter(x => x.on).length;
    }
  });
  view.addEventListener('input', e => {
    if (e.target.id === 'reviewTitle' || e.target.id === 'reviewDue') syncReviewInputs();
  });
  view.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.id === 'uploadZone') { e.preventDefault(); const f = $('#docFile'); if (f) f.click(); }
    else if (e.target.id === 'reviewAddInput') { e.preventDefault(); const b = view.querySelector('[data-action="review-add"]'); if (b) b.click(); }
    else if (e.target.id && e.target.id.indexOf('projAdd-') === 0) { e.preventDefault(); const pid = e.target.id.slice(8); const b = view.querySelector(`[data-action="proj-add"][data-id="${pid}"]`); if (b) b.click(); }
  });
  view.addEventListener('focusout', e => {
    const rvEl = e.target.closest ? e.target.closest('[data-review-text]') : null;
    if (rvEl) {
      const rv = uploadState && uploadState.review;
      if (rv) {
        const it = rv.items[+rvEl.dataset.reviewText];
        const txt = rvEl.textContent.replace(/\s+/g, ' ').trim();
        if (it) { if (!txt) rvEl.textContent = it.text; else it.text = txt; }
      }
      return;
    }
    const el = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (!el) return;
    const p = (state.projects || []).find(x => x.id === el.dataset.id); if (!p) return;
    const txt = el.textContent.replace(/\s+/g, ' ').trim();
    let changed = false, rerender = false;
    if (el.dataset.edit === 'project-title') {
      if (!txt) rerender = true; else if (p.title !== txt) { p.title = txt; changed = true; }
    } else if (el.dataset.edit === 'project-item') {
      const it = p.items[+el.dataset.i];
      if (it) {
        if (!txt) { p.items.splice(+el.dataset.i, 1); rerender = true; }
        else {
          const cur = splitUnitItem(it.text);
          const nextText = cur.group && !UNIT_ITEM_RE.test(txt) ? `${cur.group} · ${txt}` : txt;
          if (it.text !== nextText) { it.text = nextText; changed = true; }
        }
      }
    }
    if (changed) save();
    if (rerender) { save(); renderDocs(); }
  });
  view.addEventListener('dragover', e => { const z = e.target.closest('#uploadZone'); if (!z) return; e.preventDefault(); z.classList.add('is-over'); });
  view.addEventListener('dragleave', e => { const z = e.target.closest('#uploadZone'); if (z) z.classList.remove('is-over'); });
  view.addEventListener('drop', e => {
    const z = e.target.closest('#uploadZone'); if (!z) return;
    e.preventDefault(); z.classList.remove('is-over');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  });
  window.addEventListener('dragover', e => { if (!(e.target.closest && e.target.closest('#uploadZone'))) e.preventDefault(); });
  window.addEventListener('drop', e => { if (!(e.target.closest && e.target.closest('#uploadZone'))) e.preventDefault(); });
}

/* ============================================================
   NAVIGATION / SEARCH / CLOCK / INIT
   ============================================================ */
function switchView(name) {
  if (!['today', 'week', 'y2027', 'wheel', 'squad', 'stats', 'docs'].includes(name)) name = 'today';
  currentView = name;
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.view === name));
  $$('.view').forEach(v => v.classList.toggle('is-active', v.id === 'view-' + name));
  if (name === 'today') renderToday();
  if (name === 'week') renderWeek();
  if (name === 'y2027') renderY2027();
  if (name === 'wheel') renderWheel();
  if (name === 'squad' && typeof renderSquad === 'function') renderSquad();
  if (name === 'stats') renderStats();
  if (name === 'docs') renderDocs();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

let lastTickMin = new Date().getHours() * 60 + new Date().getMinutes();
function tickClock() {
  const n = new Date();
  if (dateKey(n) !== dateKey(TODAY)) {
    refreshToday();
    closeDayOverlay();
    renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs();
    if (typeof renderSquad === 'function') renderSquad();
    lastTickMin = n.getHours() * 60 + n.getMinutes();
    return;
  }
  $('#clockTime').textContent = fmtClock(n);
  $('#clockDate').textContent = `${DOW_SHORT[n.getDay()]}, ${MON_TITLE[n.getMonth()]} ${n.getDate()}`;
  const mk = n.getHours() * 60 + n.getMinutes();
  if (mk !== lastTickMin) {
    lastTickMin = mk;
    const ae = document.activeElement;
    const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable);
    const so = $('#searchOverlay');
    if (currentView === 'today' && !typing && (!so || so.hidden) && $('#toast').hidden) renderToday();
  }
}

function bindSearch() {
  const overlay = $('#searchOverlay');
  const input = $('#searchInput');
  const results = $('#searchResults');

  function close() { overlay.hidden = true; $('#tooltip').hidden = true; }
  function open() {
    overlay.hidden = false;
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 30);
  }
  function renderResults(q) {
    q = q.trim().toLowerCase();
    const items = [];
    [['today', 'Today'], ['week', 'Week'], ['y2027', '2027'], ['wheel', 'Wheel'], ['stats', 'Stats'], ['docs', 'Screenshots']].forEach(([v, l]) => {
      items.push({ label: 'Go to ' + l, tag: 'view', go: () => switchView(v) });
    });
    state.todos.forEach(t => items.push({ label: t.text, tag: 'list', go: () => { switchView('today'); setTimeout(() => { const el = $('#cardList'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80); } }));
    state.habits.forEach(h => items.push({ label: h.name, tag: 'habit', go: () => switchView('today') }));
    state.y2027.goals.forEach(g => items.push({ label: g.title, tag: '2027 goal', go: () => switchView('y2027') }));
    state.journal.forEach(j => items.push({ label: j.text, tag: 'journal', go: () => switchView('today') }));
    state.wheel.forEach(w => items.push({ label: 'Wheel of life · ' + w.name.toLowerCase(), tag: 'wheel', go: () => switchView('wheel') }));

    let res;
    if (!q) res = items.filter(i => i.tag === 'view');
    else res = items.filter(i => i.label.toLowerCase().includes(q)).slice(0, 12);

    results._items = res;
    if (!res.length) {
      results.innerHTML = `<div class="sr-empty">Nothing found for “${esc(q)}”.</div>`;
      return;
    }
    results.innerHTML = res.map((i, idx) => `<button type="button" class="sr-item ${idx === 0 ? 'is-sel' : ''}" data-sr="${idx}"><span>${esc(i.label)}</span><span class="sr-tag">${esc(i.tag)}</span></button>`).join('');
  }
  function choose(idx) {
    const item = (results._items || [])[idx];
    if (!item) return;
    close();
    item.go();
  }

  $('#searchBtn').addEventListener('click', open);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  input.addEventListener('input', () => renderResults(input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter') { e.preventDefault(); choose(0); }
  });
  results.addEventListener('click', e => {
    const b = e.target.closest('.sr-item');
    if (b) choose(+b.dataset.sr);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.hidden) close();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });
}

const CARD_LABELS = {
  hero: 'Date and month progress', brain: 'Clear your head', top3: 'Top 3', plan: "Today's plan",
  water: 'Water', sleep: 'Sleep', move: 'Exercise', habits: 'Habits', reading: 'Reading',
  checkin: 'Check-in', list: 'The list', streaks: 'Streaks', oneline: 'One line a day', y2027: '2027 goals', squad: 'Group tasks'
};

function closeOnboarding() {
  const o = $('#onboardOverlay');
  if (o) o.hidden = true;
}
function finishOnboarding(demo) {
  const name = ($('#onboardName') ? $('#onboardName').value : '').trim();
  const checked = $$('#onboardOverlay input[type="checkbox"]:checked').map(i => i.value);
  const visible = checked.length ? checked : ALL_CARDS.slice();
  if (demo) state = demoState();
  if (!state) state = emptyState();
  state.name = name || (demo ? 'Sam' : (state.name || ''));
  state.visibleCards = visible;
  state.onboarded = true;
  save(); syncName(); applyTheme();
  closeOnboarding();
  renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats();
  toast(demo ? 'Demo data loaded.' : 'Planner ready.');
}
function showOnboarding() {
  const overlay = $('#onboardOverlay');
  if (!overlay) return;
  const selected = new Set(state.visibleCards || ALL_CARDS);
  const checks = ALL_CARDS.map(k => `
    <label class="onboard-card">
      <input type="checkbox" value="${k}" ${selected.has(k) ? 'checked' : ''} />
      <span>${esc(CARD_LABELS[k])}</span>
    </label>`).join('');
  overlay.innerHTML = `
    <div class="onboard-box">
      <h2>Welcome</h2>
      <p>Set your name and pick the cards you want to see. You can change this later.</p>
      <label class="onboard-field">Name
        <input id="onboardName" class="field" type="text" value="${esc(state.name || '')}" placeholder="Your name" />
      </label>
      <div class="onboard-cards">${checks}</div>
      <div class="onboard-actions">
        <button class="btn" id="onboardDemo" type="button">Load demo data</button>
        <button class="btn btn--accent" id="onboardStart" type="button">Start empty</button>
        <button class="btn btn--ghost" id="onboardSkip" type="button">Skip</button>
      </div>
    </div>`;
  overlay.hidden = false;
  $('#onboardStart').onclick = () => finishOnboarding(false);
  $('#onboardDemo').onclick = () => finishOnboarding(true);
  $('#onboardSkip').onclick = () => {
    state.onboarded = true;
    if (!Array.isArray(state.visibleCards)) state.visibleCards = ALL_CARDS.slice();
    save(); syncName(); closeOnboarding();
  };
}

/* ---------- settings ---------- */
let paletteDraft = null;
let bgPhotoDraft = null;
function bgPhotoThumbHtml(cur) {
  return `<div class="bg-photo-row">
      <div class="bg-photo-thumb" id="setBgThumb"${cur ? ` style="background-image:url(&quot;${cur}&quot;)"` : ''}>${cur ? '' : 'No photo'}</div>
      <div class="bg-photo-actions">
        <button class="btn btn--ghost" type="button" data-set="bg-pick">Choose photo</button>
        <button class="btn btn--ghost" type="button" data-set="bg-clear" id="setBgClear"${cur ? '' : ' disabled'}>Remove photo</button>
      </div>
    </div>
    <p class="palette-note">Pick any photo (JPG, PNG or WebP). It stays in this browser and works in dark and light mode. Colours, buttons and card blur stay the same. Press Save settings to keep it.</p>`;
}
function syncBgPhotoUI() {
  const cur = bgPhotoDraft !== null ? bgPhotoDraft : '';
  const thumb = $('#setBgThumb');
  if (thumb) {
    thumb.style.backgroundImage = cur ? `url("${cur}")` : '';
    thumb.textContent = cur ? '' : 'No photo';
  }
  const clr = $('#setBgClear');
  if (clr) clr.disabled = !cur;
}
function loadPhotoAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
        if (!w0 || !h0) { reject(new Error('empty image')); return; }
        const attempts = [[1920, 0.8], [1600, 0.72], [1280, 0.66], [1024, 0.6]];
        let data = '';
        for (const [maxDim, q] of attempts) {
          const scale = Math.min(1, maxDim / Math.max(w0, h0));
          const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          if (!ctx) { reject(new Error('no canvas')); return; }
          ctx.fillStyle = '#0b0706'; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          data = c.toDataURL('image/jpeg', q);
          if (data.length <= BG_PHOTO_MAX_CHARS) break;
        }
        resolve(data);
      } catch (e) { reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('read failed')); };
    img.src = url;
  });
}
async function handleBgPhotoFile(file) {
  if (!file) return;
  if (!/^image\//.test(file.type || '')) { toast('Pick an image file (JPG, PNG or WebP).'); return; }
  if (file.size > 20 * 1024 * 1024) { toast('That photo is too large. Pick one under 20 MB.'); return; }
  try {
    const data = await loadPhotoAsDataUrl(file);
    const clean = normBackgroundImage(data);
    if (!clean) { toast('That photo is too large to save. Try a smaller photo.'); return; }
    bgPhotoDraft = clean;
    applyTheme();
    syncBgPhotoUI();
    toast('Photo ready. Press Save settings to keep it.');
  } catch (e) { toast('Could not read that photo. Try a different image.'); }
}
function palettePreviewHtml(p) {
  const cc = p.custom || DEFAULT_CUSTOM;
  const c1 = normHexColor(p.id === 'custom' ? cc.accent : p.c1) || DEFAULT_CUSTOM.accent;
  const c2 = normHexColor(p.id === 'custom' ? cc.accent2 : p.c2) || DEFAULT_CUSTOM.accent2;
  const bgc = normHexColor(p.id === 'custom' ? cc.bg : p.bg) || DEFAULT_CUSTOM.bg;
  const active = p.active === p.id;
  return `<button class="palette-tile${active ? ' is-active' : ''}" type="button" data-set="palette" data-id="${p.id}" aria-pressed="${active}">
    <span class="palette-swatch" style="background:linear-gradient(135deg, ${c1} 0%, ${c2} 55%, ${bgc} 100%)"></span>
    <em>${esc(p.name)}</em>
  </button>`;
}
function paletteSettingsHtml() {
  const pd = paletteDraft || { palette: state.palette || 'ember', custom: Object.assign({}, DEFAULT_CUSTOM, state.customColors || {}) };
  return PALETTES.map(p => palettePreviewHtml({ id: p.id, name: p.name, c1: p.c1, c2: p.c2, bg: p.bg, custom: pd.custom, active: pd.palette })).join('');
}
function syncPaletteUI() {
  if (!paletteDraft) return;
  const grid = $('#setPaletteGrid');
  if (grid) {
    PALETTES.forEach(p => {
      const btn = grid.querySelector('.palette-tile[data-id="' + p.id + '"]');
      if (!btn) return;
      const cc = paletteDraft.custom;
      const c1 = normHexColor(p.id === 'custom' ? cc.accent : p.c1) || DEFAULT_CUSTOM.accent;
      const c2 = normHexColor(p.id === 'custom' ? cc.accent2 : p.c2) || DEFAULT_CUSTOM.accent2;
      const bgc = normHexColor(p.id === 'custom' ? cc.bg : p.bg) || DEFAULT_CUSTOM.bg;
      const sw = btn.querySelector('.palette-swatch');
      if (sw) sw.style.background = `linear-gradient(135deg, ${c1} 0%, ${c2} 55%, ${bgc} 100%)`;
      const on = paletteDraft.palette === p.id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  const box = $('#setCustomBox');
  if (box) box.hidden = paletteDraft.palette !== 'custom';
  const cc = paletteDraft.custom;
  [['setCustomAccent', 'accent'], ['setCustomAccent2', 'accent2'], ['setCustomBg', 'bg']].forEach(([id, key]) => {
    const inp = $('#' + id);
    if (inp && document.activeElement !== inp) inp.value = normHexColor(cc[key]) || DEFAULT_CUSTOM[key];
  });
}

let setHabitsDraft = [];
function settingsHabitRowsHtml() {
  return setHabitsDraft.map((h, i) => `<div class="set-habit-row">
      <input class="field set-habit-input" type="text" data-si="${i}" value="${esc(h.name)}" placeholder="Habit name" maxlength="80" aria-label="Habit name" />
      <button class="icon-ghost" type="button" data-set="habit-del" data-i="${i}" aria-label="Remove habit" title="Remove habit">${icon('trash')}</button>
    </div>`).join('') || '<div class="todo-empty">No habits yet. Add one below.</div>';
}
function renderSettings() {
  const ov = $('#settingsOverlay');
  if (!ov) return;
  paletteDraft = { palette: PALETTE_IDS.includes(state.palette) ? state.palette : 'ember', custom: { accent: normHexColor(state.customColors && state.customColors.accent) || DEFAULT_CUSTOM.accent, accent2: normHexColor(state.customColors && state.customColors.accent2) || DEFAULT_CUSTOM.accent2, bg: normHexColor(state.customColors && state.customColors.bg) || DEFAULT_CUSTOM.bg } };
  bgPhotoDraft = state.backgroundImage || '';
  const selected = new Set(state.visibleCards || ALL_CARDS);
  const checks = ALL_CARDS.map(k => `
    <label class="onboard-card">
      <input type="checkbox" value="${k}" ${selected.has(k) ? 'checked' : ''} />
      <span>${esc(CARD_LABELS[k] || k)}</span>
    </label>`).join('');
  ov.innerHTML = `
    <div class="onboard-box settings-box">
      <h2>Settings</h2>
      <p>Change your name, colours, goals, habits and Today cards.</p>
      <div class="set-section">
        <div class="day-sub">Colour palette</div>
        <div class="palette-grid" id="setPaletteGrid">${paletteSettingsHtml()}</div>
        <div class="palette-custom" id="setCustomBox" ${paletteDraft.palette === 'custom' ? '' : 'hidden'}>
          <div class="palette-custom-grid">
            <label class="palette-color">Main colour
              <input type="color" id="setCustomAccent" value="${paletteDraft.custom.accent}" aria-label="Main colour" />
            </label>
            <label class="palette-color">Second colour
              <input type="color" id="setCustomAccent2" value="${paletteDraft.custom.accent2}" aria-label="Second colour" />
            </label>
            <label class="palette-color">Background
              <input type="color" id="setCustomBg" value="${paletteDraft.custom.bg}" aria-label="Background colour" />
            </label>
          </div>
          <p class="palette-note">Pick any three colours. Text, cards and borders adjust to stay readable. Works in dark and light mode.</p>
        </div>
        <p class="palette-note">Each pre-built palette works in dark and light mode. The preview changes at once. Press Save settings to keep it.</p>
      </div>
      <div class="set-section">
        <div class="day-sub">Background photo</div>
        <input type="file" id="setBgFile" accept="image/*" hidden />
        ${bgPhotoThumbHtml(bgPhotoDraft || '')}
      </div>
      <div class="set-section">
        <div class="day-sub">Your name</div>
        <label class="onboard-field">Name
          <input id="setName" class="field" type="text" value="${esc(state.name || '')}" placeholder="Your name" maxlength="40" autocomplete="off" />
        </label>
      </div>
      <div class="set-section">
        <div class="day-sub">Daily goals</div>
        <div class="settings-grid">
          <label class="onboard-field">Water (glasses a day)
            <input id="setWaterGoal" class="field" type="number" min="1" max="20" step="1" value="${clamp(+state.waterGoal || 8, 1, 20)}" />
          </label>
          <label class="onboard-field">Sleep (hours a night)
            <input id="setSleepGoal" class="field" type="number" min="0.5" max="12" step="0.5" value="${clamp(+state.sleepGoal || 8, 0.5, 12)}" />
          </label>
          <label class="onboard-field">Exercise (minutes a day)
            <input id="setMoveGoal" class="field" type="number" min="1" max="600" step="5" value="${clamp(+state.moveGoal || 30, 1, 600)}" />
          </label>
          <label class="onboard-field">Reading (pages a day)
            <input id="setReadGoal" class="field" type="number" min="1" max="500" step="1" value="${clamp(+((state.reading || {}).goal) || 20, 1, 500)}" />
          </label>
        </div>
      </div>
      <div class="set-section">
        <div class="day-sub">Habits</div>
        <div id="setHabitRows" class="set-habit-rows">${settingsHabitRowsHtml()}</div>
        <div class="habit-add">
          <input id="setHabitNew" class="field" type="text" placeholder="New habit..." maxlength="80" autocomplete="off" />
          <button class="step step--accent" type="button" data-set="habit-add" aria-label="Add habit">${icon('plus')}</button>
        </div>
      </div>
      <div class="set-section">
        <div class="day-sub">Cards on Today</div>
        <div class="onboard-cards">${checks}</div>
      </div>
      <p class="privacy-link"><a href="privacy.html" target="_blank" rel="noopener">Privacy and data</a> — your planner stays in this browser.</p>
      <div class="onboard-actions">
        <button class="btn btn--accent" type="button" id="setSave">Save settings</button>
        <button class="btn btn--ghost" type="button" id="setClose">Cancel</button>
      </div>
    </div>`;
  ov.hidden = false;
}
function openSettings() {
  setHabitsDraft = (state.habits || []).map(h => Object.assign({}, h));
  renderSettings();
}
function closeSettings(keepPreview) {
  const ov = $('#settingsOverlay');
  if (ov) { ov.hidden = true; ov.innerHTML = ''; }
  setHabitsDraft = [];
  bgPhotoDraft = null;
  if (!keepPreview) {
    paletteDraft = null;
    applyTheme();
  }
}
function collectSettingsHabitInputs() {
  $$('#setHabitRows [data-si]').forEach(inp => {
    const i = +inp.dataset.si;
    if (setHabitsDraft[i]) setHabitsDraft[i].name = inp.value.trim();
  });
}
function saveSettings() {
  collectSettingsHabitInputs();
  const name = $('#setName') ? $('#setName').value.trim() : '';
  const checked = $$('#settingsOverlay input[type="checkbox"]:checked').map(i => i.value);
  if (!checked.length) { toast('Keep at least one card on Today.'); return; }
  state.name = name;
  state.waterGoal = clamp(Math.round(+($('#setWaterGoal') || {}).value || 8), 1, 20);
  state.sleepGoal = clamp(Math.round((+($('#setSleepGoal') || {}).value || 8) * 2) / 2, 0.5, 12);
  state.moveGoal = clamp(Math.round(+($('#setMoveGoal') || {}).value || 30), 1, 600);
  if (!state.reading || typeof state.reading !== 'object') state.reading = {};
  state.reading.goal = clamp(Math.round(+($('#setReadGoal') || {}).value || 20), 1, 500);
  const seen = new Set();
  state.habits = setHabitsDraft.filter(h => h.name).map(h => {
    let id = h.id;
    if (!id || seen.has(id)) id = uid();
    seen.add(id);
    return Object.assign({}, h, { id, name: h.name });
  });
  state.visibleCards = checked;
  if (paletteDraft) {
    state.palette = PALETTE_IDS.includes(paletteDraft.palette) ? paletteDraft.palette : 'ember';
    state.customColors = {
      accent: normHexColor(paletteDraft.custom.accent) || DEFAULT_CUSTOM.accent,
      accent2: normHexColor(paletteDraft.custom.accent2) || DEFAULT_CUSTOM.accent2,
      bg: normHexColor(paletteDraft.custom.bg) || DEFAULT_CUSTOM.bg
    };
  }
  const prevBg = state.backgroundImage || '';
  if (bgPhotoDraft !== null) state.backgroundImage = normBackgroundImage(bgPhotoDraft);
  paletteDraft = null;
  bgPhotoDraft = null;
  if (!save() && state.backgroundImage !== prevBg) {
    state.backgroundImage = prevBg;
    save();
    applyTheme();
    toast('Could not save. The photo is too large for this browser. Try a smaller photo.');
    return;
  }
  syncName(); applyTheme();
  closeSettings(true);
  renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs();
  if (typeof renderSquad === 'function') renderSquad();
  toast('Settings saved.');
}
function bindSettings() {
  const ov = $('#settingsOverlay');
  if (!ov) return;
  ov.addEventListener('click', e => {
    if (e.target === ov) { closeSettings(); return; }
    const el = e.target.closest('[data-set]');
    if (!el) return;
    const kind = el.dataset.set;
    if (kind === 'palette') {
      const id = el.dataset.id;
      if (!PALETTE_IDS.includes(id) || !paletteDraft) return;
      paletteDraft.palette = id;
      applyColorScheme(paletteDraft.palette, paletteDraft.custom, state.theme);
      syncPaletteUI();
    } else if (kind === 'bg-pick') {
      const f = $('#setBgFile');
      if (f) { f.value = ''; f.click(); }
    } else if (kind === 'bg-clear') {
      bgPhotoDraft = '';
      applyTheme();
      syncBgPhotoUI();
    } else if (kind === 'habit-del') {
      collectSettingsHabitInputs();
      setHabitsDraft.splice(+el.dataset.i, 1);
      const box = $('#setHabitRows'); if (box) box.innerHTML = settingsHabitRowsHtml();
    } else if (kind === 'habit-add') {
      collectSettingsHabitInputs();
      const inp = $('#setHabitNew');
      const nm = inp ? inp.value.trim() : '';
      if (!nm) { if (inp) inp.focus(); return; }
      setHabitsDraft.push({ id: uid(), name: nm });
      if (inp) inp.value = '';
      const box = $('#setHabitRows'); if (box) box.innerHTML = settingsHabitRowsHtml();
      if (inp) inp.focus();
    }
  });
  ov.addEventListener('input', e => {
    const id = e.target && e.target.id;
    if (!id || !paletteDraft) return;
    const key = id === 'setCustomAccent' ? 'accent' : (id === 'setCustomAccent2' ? 'accent2' : (id === 'setCustomBg' ? 'bg' : ''));
    if (!key) return;
    const h = normHexColor(e.target.value);
    if (!h) return;
    paletteDraft.custom[key] = h;
    paletteDraft.palette = 'custom';
    applyColorScheme('custom', paletteDraft.custom, state.theme);
    syncPaletteUI();
  });
  ov.addEventListener('change', e => {
    if (e.target && e.target.id === 'setBgFile') {
      const file = e.target.files && e.target.files[0];
      if (file) handleBgPhotoFile(file);
    }
  });
  ov.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSettings();
    if (e.key === 'Enter' && e.target && e.target.id === 'setHabitNew') { e.preventDefault(); const b = ov.querySelector('[data-set="habit-add"]'); if (b) b.click(); }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('#setSave')) saveSettings();
    else if (e.target.closest('#setClose')) closeSettings();
  });
}

/* ---------- reminders (.ics export + in-app alerts) ---------- */
function icsEscText(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
}
function icsFold(line) {
  const out = [];
  let s = String(line);
  while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); }
  out.push(s);
  return out.join('\r\n');
}
function icsDateParts(dateKeyStr, timeStr) {
  const d = parseKey(dateKeyStr);
  const [hh, mm] = String(timeStr || '09:00').split(':').map(Number);
  return { y: d.getFullYear(), m: pad(d.getMonth() + 1), day: pad(d.getDate()), hh: pad(clamp(hh || 0, 0, 23)), mm: pad(clamp(mm || 0, 0, 59)) };
}
function generateICS() {
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const ws = weekStart(TODAY);
  const addEvent = (uidStr, summary, dateStr, startTime, durMin, desc, repeat) => {
    const st = icsDateParts(dateStr, startTime);
    const startD = new Date(+st.y, +st.m - 1, +st.day, +st.hh, +st.mm);
    const endD = new Date(startD.getTime() + durMin * 60000);
    const dt = n => `${n.getFullYear()}${pad(n.getMonth() + 1)}${pad(n.getDate())}T${pad(n.getHours())}${pad(n.getMinutes())}00`;
    lines.push('BEGIN:VEVENT');
    lines.push(icsFold('UID:' + uidStr + '@riya-planner.local'));
    lines.push('DTSTAMP:' + nowUtc);
    lines.push('DTSTART:' + dt(startD));
    lines.push('DTEND:' + dt(endD));
    const rep = normalizeRepeat(repeat);
    const rrule = rep === 'daily' ? 'FREQ=DAILY' : rep === 'weekdays' ? 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : rep === 'weekly' ? 'FREQ=WEEKLY' : rep === 'monthly' ? 'FREQ=MONTHLY' : '';
    if (rrule) lines.push('RRULE:' + rrule);
    lines.push(icsFold('SUMMARY:' + icsEscText(summary)));
    if (desc) lines.push(icsFold('DESCRIPTION:' + icsEscText(desc)));
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT10M', icsFold('DESCRIPTION:' + icsEscText(summary)), 'END:VALARM');
    lines.push('END:VEVENT');
  };
  const addAllDay = (uidStr, summary, dateStr, desc) => {
    const d = parseKey(dateStr);
    const nd = addDays(d, 1);
    const mk = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`;
    lines.push('BEGIN:VEVENT');
    lines.push(icsFold('UID:' + uidStr + '@riya-planner.local'));
    lines.push('DTSTAMP:' + nowUtc);
    lines.push('DTSTART;VALUE=DATE:' + mk(d));
    lines.push('DTEND;VALUE=DATE:' + mk(nd));
    lines.push(icsFold('SUMMARY:' + icsEscText(summary)));
    if (desc) lines.push(icsFold('DESCRIPTION:' + icsEscText(desc)));
    lines.push('END:VEVENT');
  };
  (state.events || []).forEach(ev => {
    if (!ev || !ev.title) return;
    const dateStr = ev.date || dateKey(addDays(ws, ev.day || 0));
    if (!isDateKeyStr(dateStr)) return;
    const desc = [areaLabel(ev) ? 'Area: ' + areaPretty(areaLabel(ev)) : '', ev.hot ? 'Important' : ''].filter(Boolean).join(' · ');
    addEvent('ev-' + ev.id, ev.title, dateStr, decToTime(ev.start || 9), Math.max(15, Math.round((ev.dur || 1) * 60)), desc, ev.repeat);
  });
  (state.todos || []).forEach(t => {
    if (!t || t.done || !t.text || !t.dueDate || !isDateKeyStr(t.dueDate)) return;
    const desc = [t.deadline ? 'Deadline' : 'Task due', areaLabel(t) ? 'Area: ' + areaPretty(areaLabel(t)) : '', t.priority ? 'Priority: ' + t.priority : ''].filter(Boolean).join(' · ');
    if (t.deadline && t.dueTime && /^\d{2}:\d{2}$/.test(t.dueTime)) addEvent('dl-' + t.id, (t.deadline ? 'Deadline: ' : '') + t.text, t.dueDate, t.dueTime, 30, desc);
    else addAllDay((t.deadline ? 'dl-' : 'td-') + t.id, (t.deadline ? 'Deadline: ' : 'Due: ') + t.text, t.dueDate, desc);
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
function downloadICS() {
  try {
    const ics = generateICS();
    const count = (ics.match(/BEGIN:VEVENT/g) || []).length;
    if (!count) { toast('No events or deadlines to export yet.'); return; }
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner-${dateKey(TODAY)}.ics`;
    document.body.appendChild(a);
    a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`Calendar file ready with ${count} ${count === 1 ? 'item' : 'items'}. Open it in Google or Apple Calendar.`);
  } catch (e) { toast('Could not create the calendar file.'); }
}

function updateRemindBtn() {
  const b = $('#remindBtn');
  if (!b) return;
  b.innerHTML = icon('bell');
  b.classList.toggle('is-on', !!state.remindersOn);
  const label = state.remindersOn ? 'Reminders on (click to turn off)' : 'Turn event and deadline reminders on';
  b.title = label; b.setAttribute('aria-label', label);
}
function notifyReminder(title, body) {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification(title, { body, tag: 'planner-reminder' });
      n.onclick = () => { try { window.focus(); } catch (e) {} };
    }
  } catch (e) { /* in-app toast below still shows */ }
}
function reminderItems() {
  const items = [];
  const ws = weekStart(TODAY);
  (state.events || []).forEach(ev => {
    if (!ev || !ev.title) return;
    const dates = normalizeRepeat(ev.repeat) !== 'none'
      ? [addDays(TODAY, -1), TODAY]
      : [ev.date ? parseKey(ev.date) : addDays(ws, ev.day || 0)];
    const timeStr = decToTime(ev.start || 9);
    dates.forEach(dt => {
      if (!eventOccursOn(ev, dt)) return;
      const dateStr = dateKey(dt);
      if (!isDateKeyStr(dateStr)) return;
      items.push({ key: `ev:${ev.id}:${dateStr}:${timeStr}`, date: dateStr, time: timeStr, title: ev.title, kind: 'Event', go: 'week' });
    });
  });
  (state.todos || []).forEach(t => {
    if (!t || t.done || !t.text || !t.dueDate || !isDateKeyStr(t.dueDate)) return;
    if (t.deadline && t.dueTime && /^\d{2}:\d{2}$/.test(t.dueTime)) items.push({ key: `dl:${t.id}:${t.dueDate}:${t.dueTime}`, date: t.dueDate, time: t.dueTime, title: t.text, kind: 'Deadline', go: 'week' });
    else if (!t.deadline) items.push({ key: `td:${t.id}:${t.dueDate}:09:00`, date: t.dueDate, time: '09:00', title: t.text, kind: 'Due today', go: 'today' });
  });
  return items;
}
function checkReminders() {
  if (!state.remindersOn) return;
  if (!state.notified || typeof state.notified !== 'object' || Array.isArray(state.notified)) state.notified = {};
  const now = new Date();
  let changed = false;
  const due = [];
  reminderItems().forEach(item => {
    if (state.notified[item.key]) return;
    const d = parseKey(item.date);
    const [hh, mm] = item.time.split(':').map(Number);
    const target = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh || 0, mm || 0).getTime();
    if (now.getTime() >= target && now.getTime() - target <= 12 * 3600 * 1000) {
      state.notified[item.key] = now.getTime();
      changed = true;
      due.push(item);
    }
  });
  if (changed) {
    const cutoff = Date.now() - 14 * 86400000;
    Object.keys(state.notified).forEach(k => { if (state.notified[k] < cutoff) delete state.notified[k]; });
    save();
    due.sort((a, b) => a.time.localeCompare(b.time));
    const first = due.slice(0, 3);
    const html = first.map(x => `⏰ <b>${esc(x.title)}</b> · ${esc(x.kind)} at ${fmtHM(x.time)}`).join('<br>') + (due.length > 3 ? `<br>+${due.length - 3} more` : '');
    const go = first[0].go;
    toast(html, go === 'week' ? 'Open Week' : 'Open Today', () => switchView(go), 9000);
    notifyReminder('Planner reminder', first.map(x => `${x.kind}: ${x.title} at ${fmtHM(x.time)}`).join('\n'));
  }
}
function toggleReminders() {
  state.remindersOn = !state.remindersOn;
  save(); updateRemindBtn();
  if (!state.remindersOn) { toast('Reminders off.'); return; }
  const okMsg = 'Reminders on while the planner is open. Events, deadlines and tasks due today will alert you.';
  if ('Notification' in window && typeof Notification.requestPermission === 'function' && Notification.permission === 'default') {
    try {
      Notification.requestPermission().then(p => {
        if (p === 'granted') toast('Reminders on with desktop alerts.'); else toast(okMsg);
      }).catch(() => toast(okMsg));
    } catch (e) { toast(okMsg); }
  } else toast(okMsg);
}

/* ---------- colour palettes ---------- */
const CUSTOM_VAR_KEYS = ['--bg', '--panel', '--panel-2', '--panel-3', '--line', '--line-strong', '--text', '--muted', '--dim', '--accent', '--accent-2', '--accent-3', '--shadow', '--p-base', '--p-bg-a', '--p-bg-b', '--p-bg-c', '--p-glow-a', '--p-glow-b', '--p-card', '--p-card-2', '--p-surface', '--p-field', '--p-opt', '--p-modal', '--p-topbar', '--p-tabs', '--p-ghost', '--p-ghost-hover', '--p-tab-active', '--p-tab-ink', '--p-grad', '--p-hero', '--p-hero-glow', '--p-hero-ink', '--p-hero-accent', '--p-ink', '--p-rgb', '--p-rgb2', '--p-heat0', '--p-heat1', '--p-heat2', '--p-heat3', '--p-heat4'];
function hxRgb(h) { const c = normHexColor(h) || '#000000'; return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function rgbHx(rgb) { return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function rgbMix(a, b, t) { const A = Array.isArray(a) ? a : hxRgb(a), B = Array.isArray(b) ? b : hxRgb(b); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; }
function hxLight(c, t) { return rgbHx(rgbMix(c, [255, 255, 255], t)); }
function hxDark(c, t) { return rgbHx(rgbMix(c, [0, 0, 0], t)); }
function rgbCsv(c) { const rgb = Array.isArray(c) ? c : hxRgb(c); return rgb.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(','); }
function rgbaC(c, a) { return 'rgba(' + rgbCsv(c) + ',' + a + ')'; }
function rgbLum(c) { const [r, g, b] = Array.isArray(c) ? c : hxRgb(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function contrastRatio(a, b) {
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const l1 = 0.2126 * lin(a[0]) + 0.7152 * lin(a[1]) + 0.0722 * lin(a[2]);
  const l2 = 0.2126 * lin(b[0]) + 0.7152 * lin(b[1]) + 0.0722 * lin(b[2]);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
function bestInk(hex) {
  const bg = hxRgb(hex);
  return contrastRatio(hxRgb('#14121a'), bg) >= contrastRatio([255, 255, 255], bg) ? '#14121a' : '#ffffff';
}
function customPaletteTokens(cc, theme) {
  const accent = normHexColor(cc.accent) || DEFAULT_CUSTOM.accent;
  const accent2 = normHexColor(cc.accent2) || DEFAULT_CUSTOM.accent2;
  const bg = normHexColor(cc.bg) || DEFAULT_CUSTOM.bg;
  const t = {};
  const isLightLook = theme === 'light' || rgbLum(bg) >= 0.5;
  if (!isLightLook) {
    const text = rgbHx(rgbMix('#ffffff', accent2, 0.06));
    const ink = bestInk(rgbHx(rgbMix(accent, accent2, 0.5)));
    t['--bg'] = bg;
    t['--panel'] = rgbaC(hxLight(bg, 0.12), .58);
    t['--panel-2'] = rgbaC(hxDark(bg, 0.10), .70);
    t['--panel-3'] = rgbaC(hxLight(bg, 0.18), .50);
    t['--line'] = rgbaC(accent2, .14);
    t['--line-strong'] = rgbaC(accent2, .30);
    t['--text'] = text;
    t['--muted'] = rgbHx(rgbMix(text, bg, 0.30));
    t['--dim'] = rgbHx(rgbMix(text, bg, 0.50));
    t['--accent'] = accent;
    t['--accent-2'] = accent2;
    t['--accent-3'] = hxLight(accent2, 0.35);
    t['--shadow'] = '0 24px 50px -26px rgba(0,0,0,.85)';
    t['--p-base'] = hxDark(bg, 0.50);
    t['--p-bg-a'] = hxLight(bg, 0.06);
    t['--p-bg-b'] = bg;
    t['--p-bg-c'] = hxDark(bg, 0.35);
    t['--p-glow-a'] = rgbaC(accent, .30);
    t['--p-glow-b'] = rgbaC(accent2, .16);
    t['--p-card'] = `linear-gradient(158deg,${rgbaC(hxLight(bg, 0.16), .58)} 0%,${rgbaC(hxLight(bg, 0.05), .68)} 52%,${rgbaC(hxDark(bg, 0.20), .74)} 100%)`;
    t['--p-card-2'] = `linear-gradient(158deg,${rgbaC(hxLight(bg, 0.22), .60)} 0%,${rgbaC(hxDark(bg, 0.22), .76)} 100%)`;
    t['--p-surface'] = rgbaC(hxLight(bg, 0.12), .50);
    t['--p-field'] = rgbaC(hxDark(bg, 0.25), .55);
    t['--p-opt'] = hxDark(bg, 0.12);
    t['--p-modal'] = `linear-gradient(158deg,${rgbaC(hxLight(bg, 0.14), .97)} 0%,${rgbaC(hxDark(bg, 0.20), .98)} 100%)`;
    t['--p-topbar'] = `linear-gradient(180deg,${rgbaC(hxDark(bg, 0.10), .88)},${rgbaC(hxDark(bg, 0.10), .42)} 78%,transparent)`;
    t['--p-tabs'] = rgbaC(hxLight(bg, 0.18), .66);
    t['--p-ghost'] = rgbaC(hxLight(bg, 0.18), .62);
    t['--p-ghost-hover'] = rgbaC(hxLight(bg, 0.28), .76);
    t['--p-tab-active'] = `linear-gradient(135deg,${hxLight(accent2, 0.45)} 0%,${hxLight(accent2, 0.15)} 45%,${hxLight(accent, 0.10)} 100%)`;
    t['--p-tab-ink'] = bestInk(hxLight(accent2, 0.2));
    t['--p-grad'] = `linear-gradient(135deg,${hxLight(accent2, 0.22)} 0%,${hxLight(accent, 0.06)} 42%,${accent} 100%)`;
    t['--p-hero'] = `radial-gradient(120% 130% at 88% -10%,${rgbaC(hxLight(accent2, 0.5), .42)},transparent 46%),linear-gradient(135deg,${hxLight(accent, 0.10)} 0%,${accent} 34%,${hxDark(accent, 0.32)} 68%,${hxDark(accent, 0.62)} 100%)`;
    t['--p-hero-glow'] = rgbaC(accent, .58);
    t['--p-hero-ink'] = '#ffffff';
    t['--p-hero-accent'] = hxLight(accent2, 0.40);
    t['--p-ink'] = ink;
    t['--p-rgb'] = rgbCsv(accent);
    t['--p-rgb2'] = rgbCsv(accent2);
    t['--p-heat0'] = rgbaC(accent2, .12);
    t['--p-heat1'] = rgbHx(rgbMix(bg, accent, 0.28));
    t['--p-heat2'] = rgbHx(rgbMix(bg, accent, 0.52));
    t['--p-heat3'] = rgbHx(rgbMix(hxDark(bg, 0.1), accent, 0.76));
    t['--p-heat4'] = `linear-gradient(135deg,${hxLight(accent2, 0.10)},${accent})`;
  } else {
    const paper = theme === 'light' && rgbLum(bg) < 0.5 ? hxLight(bg, 0.91) : bg;
    const at = hxDark(accent, 0.22);
    const text = rgbHx(rgbMix('#17151b', at, 0.06));
    const ink = bestInk(rgbHx(rgbMix(accent, accent2, 0.5)));
    t['--bg'] = paper;
    t['--panel'] = rgbaC(hxLight(paper, 0.60), .80);
    t['--panel-2'] = rgbaC(hxLight(paper, 0.45), .90);
    t['--panel-3'] = rgbaC(hxLight(paper, 0.30), .75);
    t['--line'] = rgbaC(at, .16);
    t['--line-strong'] = rgbaC(at, .32);
    t['--text'] = text;
    t['--muted'] = rgbHx(rgbMix(text, paper, 0.38));
    t['--dim'] = rgbHx(rgbMix(text, paper, 0.56));
    t['--accent'] = accent;
    t['--accent-2'] = at;
    t['--accent-3'] = hxDark(accent, 0.38);
    t['--shadow'] = `0 22px 46px -26px rgba(${rgbCsv(at)},.26)`;
    t['--p-base'] = paper;
    t['--p-bg-a'] = hxLight(paper, 0.55);
    t['--p-bg-b'] = paper;
    t['--p-bg-c'] = hxDark(paper, 0.05);
    t['--p-glow-a'] = rgbaC(accent, .24);
    t['--p-glow-b'] = rgbaC(accent2, .18);
    t['--p-card'] = `linear-gradient(158deg,${rgbaC(hxLight(paper, 0.78), .96)} 0%,${rgbaC(hxLight(paper, 0.55), .93)} 52%,${rgbaC(hxLight(paper, 0.32), .95)} 100%)`;
    t['--p-card-2'] = `linear-gradient(158deg,${rgbaC(hxLight(paper, 0.70), .96)} 0%,${rgbaC(hxLight(paper, 0.28), .93)} 100%)`;
    t['--p-surface'] = rgbaC(hxLight(paper, 0.62), .84);
    t['--p-field'] = hxLight(paper, 0.76);
    t['--p-opt'] = hxLight(paper, 0.82);
    t['--p-modal'] = `linear-gradient(158deg,${hxLight(paper, 0.82)} 0%,${hxLight(paper, 0.40)} 100%)`;
    t['--p-topbar'] = `linear-gradient(180deg,${rgbaC(hxLight(paper, 0.72), .94)},${rgbaC(hxLight(paper, 0.72), .74)} 78%,transparent)`;
    t['--p-tabs'] = rgbaC(hxLight(paper, 0.78), .88);
    t['--p-ghost'] = rgbaC(hxLight(paper, 0.78), .88);
    t['--p-ghost-hover'] = '#ffffff';
    t['--p-tab-active'] = `linear-gradient(135deg,${hxLight(accent2, 0.50)} 0%,${hxLight(accent2, 0.22)} 45%,${hxLight(accent, 0.12)} 100%)`;
    t['--p-tab-ink'] = bestInk(hxLight(accent2, 0.25));
    t['--p-grad'] = `linear-gradient(135deg,${hxLight(accent2, 0.10)} 0%,${accent} 45%,${hxDark(accent, 0.18)} 100%)`;
    t['--p-hero'] = `radial-gradient(120% 130% at 88% -10%,rgba(255,255,255,.28),transparent 46%),linear-gradient(135deg,${hxLight(accent, 0.08)} 0%,${accent} 34%,${hxDark(accent, 0.28)} 68%,${hxDark(accent, 0.55)} 100%)`;
    t['--p-hero-glow'] = rgbaC(accent, .42);
    t['--p-hero-ink'] = '#ffffff';
    t['--p-hero-accent'] = hxLight(accent2, 0.55);
    t['--p-ink'] = ink;
    t['--p-rgb'] = rgbCsv(accent);
    t['--p-rgb2'] = rgbCsv(accent2);
    t['--p-heat0'] = rgbaC(accent, .10);
    t['--p-heat1'] = rgbHx(rgbMix(paper, accent, 0.22));
    t['--p-heat2'] = rgbHx(rgbMix(paper, accent, 0.45));
    t['--p-heat3'] = rgbHx(rgbMix(paper, accent, 0.72));
    t['--p-heat4'] = `linear-gradient(135deg,${hxLight(accent2, 0.15)},${accent})`;
  }
  return t;
}
function applyColorScheme(paletteId, customColors, theme) {
  const root = document.documentElement;
  CUSTOM_VAR_KEYS.forEach(k => root.style.removeProperty(k));
  const id = PALETTE_IDS.includes(paletteId) ? paletteId : 'ember';
  if (id === 'custom') {
    const vars = customPaletteTokens(customColors || DEFAULT_CUSTOM, theme);
    Object.keys(vars).forEach(k => root.style.setProperty(k, vars[k]));
  }
  root.dataset.palette = id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    let bg = '';
    if (id !== 'ember') bg = normHexColor(getComputedStyle(root).getPropertyValue('--p-bg-b').trim());
    meta.setAttribute('content', bg || (theme === 'light' ? '#fff6ec' : '#ff5b1f'));
  }
}
function applyBackground(image) {
  const root = document.documentElement;
  const img = normBackgroundImage(image);
  if (img) {
    root.dataset.bgPhoto = 'on';
    root.style.setProperty('--bg-photo', 'url("' + img + '")');
  } else {
    delete root.dataset.bgPhoto;
    root.style.removeProperty('--bg-photo');
  }
}
function applyTheme() {
  const light = state.theme === 'light';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  const ov = $('#settingsOverlay');
  const previewing = !!(paletteDraft && ov && !ov.hidden);
  applyColorScheme(previewing ? paletteDraft.palette : (state.palette || 'ember'), previewing ? paletteDraft.custom : (state.customColors || DEFAULT_CUSTOM), state.theme);
  applyBackground(previewing && bgPhotoDraft !== null ? bgPhotoDraft : (state.backgroundImage || ''));
  const tb = $('#themeBtn');
  if (tb) {
    tb.innerHTML = icon(light ? 'moon' : 'sun');
    const label = light ? 'Switch to dark mode' : 'Switch to light mode';
    tb.title = label; tb.setAttribute('aria-label', label);
  }
}
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  save(); applyTheme();
  renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs();
  if (typeof renderSquad === 'function') renderSquad();
}

function init() {
  $('#brandMark').innerHTML = icon('sparkle', 2);
  applyTheme();
  syncName();
  $$('[data-ico]').forEach(el => { el.innerHTML = icon(el.dataset.ico); });
  $('#resetBtn').innerHTML = icon('reset');
  if ($('#settingsBtn')) { $('#settingsBtn').innerHTML = icon('gear'); $('#settingsBtn').addEventListener('click', openSettings); }
  bindSettings();
  updateRemindBtn();
  if ($('#remindBtn')) $('#remindBtn').addEventListener('click', toggleReminders);
  if ($('#themeBtn')) $('#themeBtn').addEventListener('click', toggleTheme);
  if ($('#exportBtn')) { $('#exportBtn').innerHTML = icon('download'); $('#exportBtn').addEventListener('click', doExport); }
  if ($('#importBtn')) $('#importBtn').innerHTML = icon('upload');
  if ($('#importBtn')) $('#importBtn').addEventListener('click', () => { const f = $('#importFile'); if (!f) return; f.value = ''; f.click(); });
  const impFile = $('#importFile');
  if (impFile) impFile.addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('That backup file is too large.'); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => handleImportText(String(reader.result || ''), file.name);
    reader.onerror = () => toast('Could not read that file.');
    reader.readAsText(file);
  });
  const impOverlay = $('#importOverlay');
  if (impOverlay) impOverlay.addEventListener('click', e => { if (e.target === impOverlay) closeImportOverlay(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && impOverlay && !impOverlay.hidden) closeImportOverlay(); });

  $$('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  $('#brandHome').addEventListener('click', e => { e.preventDefault(); switchView('today'); });

  bindToday(); bindWeek(); bindY2027(); bindWheel(); bindDocs(); bindDayOverlay();
  if (typeof bindSquad === 'function') bindSquad();
  if (typeof bindSessions === 'function') bindSessions();
  bindReview($('#view-today')); bindReview($('#view-stats'));

  const evOverlay = $('#eventOverlay');
  if (evOverlay) {
    evOverlay.addEventListener('click', e => { if (e.target === evOverlay) { eventForm = null; renderEventForm(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && eventForm) { eventForm = null; renderEventForm(); } });
  }

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Reset all planner data? You can undo this right after.')) return;
    let snapshot = null;
    try { snapshot = JSON.stringify(state); } catch (e) {}
    try { localStorage.removeItem(KEY); } catch (e) {}
    state = defaultState();
    weekOffset = 0; weekScroll = null;
    planFormOpen = false; goalForm = null; waterPrev = null; movePrev = null; reviewOpenKey = null; eventForm = null; renderEventForm();
    save(); syncName(); applyTheme();
    renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs(); renderSquad();
    if (!state.onboarded) showOnboarding();
    const undoReset = () => {
      if (!snapshot) { toast('Could not undo the reset.'); return; }
      try {
        const old = JSON.parse(snapshot);
        if (!old || typeof old !== 'object') { toast('Could not undo the reset.'); return; }
        state = hydrateState(migrate(old), true);
        weekOffset = 0; weekScroll = null;
        save(); syncName(); applyTheme(); closeOnboarding();
        renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderDocs(); renderSquad();
        toast('Reset undone. Your data is back.');
      } catch (err) { toast('Could not undo the reset.'); }
    };
    toast('Planner reset.', 'Undo', undoReset, 15000);
  });

  renderToday(); renderWeek(true); renderY2027(); renderWheel(); renderStats(); renderSquad();
  if (!state.onboarded) showOnboarding();
  tickClock();
  setInterval(tickClock, 20000);
  setInterval(checkReminders, 30000);
  checkReminders();

  // deep-link hash support (#week, #wheel, ...)
  const h = (location.hash || '').replace('#', '');
  if (['today', 'week', 'y2027', 'wheel', 'squad', 'stats', 'docs'].includes(h)) switchView(h);
}

init();
