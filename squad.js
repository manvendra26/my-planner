/* ============================================================
   Squad: PINs, shared squads, progress updates and awards.
   Works offline. Friends swap short update codes by chat.
   ============================================================ */

const SQUAD_METRICS = [
  { id: 'move', label: 'Exercise', short: 'Move' },
  { id: 'water', label: 'Water', short: 'Water' },
  { id: 'sleep', label: 'Sleep', short: 'Sleep' },
  { id: 'habits', label: 'Habits', short: 'Habits' }
];
const SQUAD_METRIC_IDS = SQUAD_METRICS.map(m => m.id);
const PIN_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let squadFormOpen = false;
let joinFormOpen = false;
let codeReveal = '';
function txt(v) { return typeof v === 'string' ? v : (typeof v === 'number' && isFinite(v) ? String(v) : ''); }

function myName() { return ((state.name || '').trim()) || 'Riya'; }
function makePin(name) {
  const letters = String(name || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || 'YOU';
  let rand = '';
  for (let i = 0; i < 4; i++) rand += PIN_ALPHABET[Math.floor(Math.random() * PIN_ALPHABET.length)];
  return `${letters}-${rand}`;
}
function ensureProfilePin() {
  if (!state.profilePin || !/^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(state.profilePin)) {
    state.profilePin = makePin(myName());
    save();
  }
  return state.profilePin;
}
function shortDay(k) { const d = parseKey(k); return `${d.getDate()} ${MON_TITLE[d.getMonth()]}`; }

/* ---------- codes: base64url JSON ---------- */
function b64uEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uDecode(s) {
  let t = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const bin = atob(t);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function cleanTasks(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  raw.forEach(t => {
    let id = '', text = '';
    if (Array.isArray(t)) { id = txt(t[0]); text = txt(t[1]); }
    else if (t && typeof t === 'object') { id = txt(t.id); text = txt(t.text); }
    id = id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
    text = text.replace(/\s+/g, ' ').trim().slice(0, 140);
    if (!id) id = uid();
    if (text && out.length < 20 && !out.some(x => x.id === id)) out.push({ id, text });
  });
  return out;
}

function makeInviteCode(sq) {
  const o = {
    v: 1, k: sq.key, n: sq.name, s: sq.start, e: sq.end,
    m: sq.metrics, t: sq.tasks.map(t => [t.id, t.text]),
    op: (sq.owner && sq.owner.pin) || '', on: (sq.owner && sq.owner.name) || ''
  };
  return 'SQ1.' + b64uEncode(JSON.stringify(o));
}
function parseInviteToken(tok) {
  try {
    const o = JSON.parse(b64uDecode(String(tok).replace(/^SQ1\./, '')));
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    if (!isDateKeyStr(o.s) || !isDateKeyStr(o.e)) return null;
    const start = parseKey(o.s), end = parseKey(o.e);
    if (end < start) return null;
    if ((end - start) / 86400000 > 62) return null;
    const name = String(o.n || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!name) return null;
    const metrics = (Array.isArray(o.m) ? o.m : []).filter(x => SQUAD_METRIC_IDS.includes(x));
    if (!metrics.length) return null;
    const key = String(o.k || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
    if (!key) return null;
    const tasks = cleanTasks(o.t);
    const op = String(o.op || '').toUpperCase();
    const ownerPin = /^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(op) ? op : '';
    const ownerName = String(o.on || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return { key, name, start: o.s, end: o.e, metrics, tasks, ownerPin, ownerName };
  } catch (e) { return null; }
}
function parseInviteCode(text) {
  const m = String(text || '').match(/SQ1\.[A-Za-z0-9_-]+/);
  return m && m[0].length <= 20000 ? parseInviteToken(m[0]) : null;
}

function makeUpdateCode(sq) {
  const me = myMemberRecord(sq);
  const o = { v: 1, q: sq.key, p: me.p, n: me.n, u: me.u, g: me.g, d: me.d, t: me.t };
  return 'U1.' + b64uEncode(JSON.stringify(o));
}
function parseUpdateToken(tok) {
  try {
    const o = JSON.parse(b64uDecode(String(tok).replace(/^U1\./, '')));
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    const q = String(o.q || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
    const p = String(o.p || '').toUpperCase();
    if (!q || !/^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(p)) return null;
    const n = String(o.n || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Friend';
    const u = Number(o.u) || 0;
    const g = Array.isArray(o.g) ? o.g.slice(0, 3).map(x => clamp(Number(x) || 0, 0, 9999)) : [8, 30, 8];
    while (g.length < 3) g.push([8, 30, 8][g.length]);
    const d = {};
    if (o.d && typeof o.d === 'object' && !Array.isArray(o.d)) {
      Object.keys(o.d).slice(0, 70).forEach(k => {
        if (!isDateKeyStr(k)) return;
        const e = o.d[k];
        if (!Array.isArray(e)) return;
        const w = clamp(Number(e[0]) || 0, 0, 40);
        const s = clamp(Number(e[1]) || 0, 0, 24);
        const m = clamp(Number(e[2]) || 0, 0, 2000);
        const h = clamp(Number(e[3]) || 0, 0, 60);
        if (w || s || m || h) d[k] = [w, Math.round(s * 10) / 10, m, Math.round(h)];
      });
    }
    const t = Array.isArray(o.t) ? o.t.map(x => String(x).replace(/[^a-zA-Z0-9]/g, '')).filter(Boolean).slice(0, 30) : [];
    return { q, p, n, u, g, d, t };
  } catch (e) { return null; }
}
function applyUpdateTokens(text) {
  const tokens = (String(text || '').match(/U1\.[A-Za-z0-9_-]+/g) || []).filter(t => t.length <= 20000).slice(0, 50);
  if (!tokens.length) return { added: 0, updated: 0, unknown: 0, old: 0, invalid: 0 };
  const res = { added: 0, updated: 0, unknown: 0, old: 0, invalid: 0 };
  let changed = false;
  tokens.forEach(tok => {
    const u = parseUpdateToken(tok);
    if (!u) { res.invalid++; return; }
    let sq = (state.squads || []).find(s => s.key === u.q);
    if (!sq && typeof findSessionByKey === 'function') sq = findSessionByKey(u.q);
    if (!sq) { res.unknown++; return; }
    if (!sq.members || typeof sq.members !== 'object') sq.members = {};
    const cur = sq.members[u.p];
    if (cur && cur.u && u.u && u.u <= cur.u) { res.old++; return; }
    const isNew = !cur || cur.u == null;
    sq.members[u.p] = { p: u.p, n: u.n, u: u.u || Date.now(), g: u.g, d: u.d, t: u.t };
    if (isNew) res.added++; else res.updated++;
    changed = true;
  });
  if (changed) save();
  return res;
}

/* ---------- squads data ---------- */
function normalizeSquads(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(raw => {
    if (!raw || typeof raw !== 'object') return;
    const key = (txt(raw.key) || txt(raw.id) || uid()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) || uid();
    const start = isDateKeyStr(raw.start) ? raw.start : dateKey(TODAY);
    let end = isDateKeyStr(raw.end) ? raw.end : dateKey(addDays(TODAY, 6));
    if (parseKey(end) < parseKey(start)) end = start;
    const metrics = (Array.isArray(raw.metrics) ? raw.metrics : SQUAD_METRIC_IDS).filter(x => SQUAD_METRIC_IDS.includes(x));
    const tasks = cleanTasks(raw.tasks);
    const taskIds = new Set(tasks.map(t => t.id));
    const members = {};
    if (raw.members && typeof raw.members === 'object' && !Array.isArray(raw.members)) {
      Object.keys(raw.members).forEach(pin => {
        const m = raw.members[pin];
        const p = txt(pin).toUpperCase();
        if (!m || typeof m !== 'object' || !/^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(p)) return;
        members[p] = {
          p,
          n: txt(m.n).replace(/\s+/g, ' ').trim().slice(0, 40),
          u: Number(m.u) || null,
          g: Array.isArray(m.g) ? m.g.slice(0, 3).map(x => clamp(Number(x) || 0, 0, 9999)) : [8, 30, 8],
          d: (() => {
            const clean = {};
            if (m.d && typeof m.d === 'object' && !Array.isArray(m.d)) {
              Object.keys(m.d).slice(0, 70).forEach(k => {
                if (!isDateKeyStr(k)) return;
                const e = m.d[k];
                if (!Array.isArray(e)) return;
                const w = clamp(Number(e[0]) || 0, 0, 40), s = clamp(Number(e[1]) || 0, 0, 24), mm = clamp(Number(e[2]) || 0, 0, 2000), h = clamp(Number(e[3]) || 0, 0, 60);
                if (w || s || mm || h) clean[k] = [w, Math.round(s * 10) / 10, mm, Math.round(h)];
              });
            }
            return clean;
          })(),
          t: Array.isArray(m.t) ? m.t.map(String).filter(id => taskIds.has(id)) : []
        };
      });
    }
    out.push({
      id: String(raw.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || uid(),
      key,
      name: (txt(raw.name) || 'Squad').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Squad',
      start, end, metrics, tasks,
      owner: { pin: txt(raw.owner && raw.owner.pin).toUpperCase(), name: txt(raw.owner && raw.owner.name).slice(0, 40) },
      myDone: Array.isArray(raw.myDone) ? raw.myDone.map(String).filter(id => taskIds.has(id)) : [],
      members,
      createdAt: Number(raw.createdAt) || Date.now()
    });
  });
  return out;
}
function squadDates(sq) {
  const out = [];
  const start = parseKey(sq.start), end = parseKey(sq.end);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return out;
  const stop = end < TODAY ? end : TODAY;
  let d = start;
  for (let i = 0; i < 63 && d <= stop; i++) { out.push(dateKey(d)); d = addDays(d, 1); }
  return out;
}
function squadDayCount(sq) {
  const start = parseKey(sq.start), end = parseKey(sq.end);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}
function myMemberRecord(sq) {
  const pin = ensureProfilePin();
  const g = [clamp(+state.waterGoal || 8, 1, 40), clamp(+state.moveGoal || 30, 1, 600), clamp(+state.sleepGoal || 8, 0.5, 12)];
  const d = {};
  squadDates(sq).forEach(k => {
    const e = getDay(k); if (!e) return;
    const w = clamp(+e.water || 0, 0, 40);
    const s = clamp(+e.sleep || 0, 0, 24);
    const m = clamp(+e.move || 0, 0, 2000);
    const h = Math.min(60, Array.isArray(e.habitsDone) ? e.habitsDone.length : 0);
    if (w || s || m || h) d[k] = [w, Math.round(s * 10) / 10, m, h];
  });
  const t = (sq.myDone || []).filter(id => sq.tasks.some(x => x.id === id));
  return { p: pin, n: myName(), u: Date.now(), g, d, t, me: true };
}
function squadMembers(sq) {
  const mine = myMemberRecord(sq);
  const list = [mine];
  Object.keys(sq.members || {}).forEach(pin => {
    if (pin === mine.p) return;
    const m = sq.members[pin];
    list.push({ p: m.p, n: m.n || 'Invited friend', u: m.u, g: m.g || [8, 30, 8], d: m.d || {}, t: m.t || [] });
  });
  return list;
}

/* ---------- scoring & awards ---------- */
function memberStats(member, sq) {
  const dates = squadDates(sq);
  const met = new Set(sq.metrics || sq.goals || []);
  const g = member.g || [8, 30, 8];
  const wg = +g[0] || 0, mg = +g[1] || 0, sg = +g[2] || 0;
  const days = member.d || {};
  const half = Math.floor(dates.length / 2);
  let goalDays = 0, activeDays = 0, longest = 0, run = 0, firstGoal = null;
  let waterGoalDays = 0, moveTotal = 0, sleepGoalNights = 0, habitTicks = 0;
  let p1 = 0, p2 = 0;
  dates.forEach((k, i) => {
    const e = days[k];
    if (!e) { run = 0; return; }
    const w = +e[0] || 0, s = +e[1] || 0, m = +e[2] || 0, h = +e[3] || 0;
    if (!(w || s || m || h)) { run = 0; return; }
    activeDays++;
    let hit = false;
    if (met.has('water') && wg > 0 && w >= wg) { waterGoalDays++; hit = true; }
    if (met.has('move') && mg > 0 && m >= mg) hit = true;
    if (met.has('sleep') && sg > 0 && s >= sg) { sleepGoalNights++; hit = true; }
    if (met.has('habits') && h > 0) hit = true;
    moveTotal += m;
    const hTicks = met.has('habits') ? h : 0;
    habitTicks += hTicks;
    const dayPts = (hit ? 10 : 0) + hTicks * 2;
    if (i < half) p1 += dayPts; else p2 += dayPts;
    if (hit) {
      goalDays++;
      if (!firstGoal) firstGoal = k;
      run++; if (run > longest) longest = run;
    } else run = 0;
  });
  const n1 = Math.max(1, half), n2 = Math.max(1, dates.length - half);
  const avg1 = p1 / n1, avg2 = p2 / n2;
  const tasksDone = (member.t || []).filter(id => sq.tasks.some(t => t.id === id)).length;
  const score = goalDays * 10 + habitTicks * 2 + tasksDone * 15;
  return { score, goalDays, activeDays, longest, firstGoal, waterGoalDays, moveTotal, sleepGoalNights, habitTicks, tasksDone, rise: avg2 - avg1, avg1, avg2 };
}
function squadStandings(sq) {
  const rows = squadMembers(sq).map(m => {
    const st = memberStats(m, sq);
    return { pin: m.p, name: m.n, me: !!m.me, u: m.u || null, t: m.t || [], st };
  });
  rows.sort((a, b) => b.st.score - a.st.score || b.st.goalDays - a.st.goalDays || b.st.tasksDone - a.st.tasksDone || a.name.localeCompare(b.name));
  return rows;
}
function namesOf(rows) {
  return rows.map(r => `${esc(r.name)}${r.me ? ' <em>(you)</em>' : ''}`).join(' &amp; ');
}
function maxWinners(rows, valFn, minVal = 0.0001) {
  const vals = rows.map(valFn);
  const best = Math.max(...vals);
  if (!isFinite(best) || best < minVal) return [];
  return rows.filter(r => Math.abs(valFn(r) - best) < 0.0001);
}
function computeAwards(rows) {
  const awards = [];
  const leader = maxWinners(rows, r => r.st.score);
  if (leader.length) awards.push({ icon: '🏆', label: 'Leader', names: namesOf(leader), desc: 'Highest total score.' });
  const withGoal = rows.filter(r => r.st.firstGoal);
  if (withGoal.length) {
    const earliest = withGoal.map(r => r.st.firstGoal).sort()[0];
    const win = withGoal.filter(r => r.st.firstGoal === earliest);
    awards.push({ icon: '🐆', label: 'Unit 1 Cheetah', names: namesOf(win), desc: `First to hit a daily goal (${shortDay(earliest)}).` });
  }
  const slow = maxWinners(rows, r => r.st.activeDays);
  if (slow.length) awards.push({ icon: '🐢', label: 'Slow Winner', names: namesOf(slow), desc: 'Most days with something logged. Steady wins.' });
  const rise = maxWinners(rows, r => r.st.rise, 0.01);
  if (rise.length) awards.push({ icon: '🎬', label: 'Baazigar', names: namesOf(rise), desc: 'Biggest comeback: second half minus first half.' });
  const water = maxWinners(rows, r => r.st.waterGoalDays);
  if (water.length) awards.push({ icon: '💧', label: 'Water Warrior', names: namesOf(water), desc: 'Most water goal days.' });
  const move = maxWinners(rows, r => r.st.moveTotal);
  if (move.length) awards.push({ icon: '🏃', label: 'Marathoner', names: namesOf(move), desc: 'Most exercise minutes.' });
  const sleep = maxWinners(rows, r => r.st.sleepGoalNights);
  if (sleep.length) awards.push({ icon: '😴', label: 'Deep Sleeper', names: namesOf(sleep), desc: 'Most sleep goal nights.' });
  const hab = maxWinners(rows, r => r.st.habitTicks);
  if (hab.length) awards.push({ icon: '🔥', label: 'Habit Hero', names: namesOf(hab), desc: 'Most habit ticks.' });
  const task = maxWinners(rows, r => r.st.tasksDone);
  if (task.length) awards.push({ icon: '✅', label: 'Task Master', names: namesOf(task), desc: 'Most shared tasks done.' });
  return awards;
}

/* ---------- helpers ---------- */
async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg);
    return true;
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) { toast(okMsg); return true; }
    } catch (err) { /* fall through */ }
    toast('Could not copy. Select the code and copy it by hand.');
    return false;
  }
}
function fmtUpdated(m) {
  if (m.me) return 'Live from your planner';
  if (!m.u) return 'Invited. Waiting for their update.';
  const diff = Math.max(0, Math.round((Date.now() - m.u) / 60000));
  if (diff < 2) return 'Updated just now';
  if (diff < 60) return `Updated ${diff} min ago`;
  const h = Math.round(diff / 60);
  if (h < 24) return `Updated ${h} h ago`;
  const d = Math.round(h / 24);
  return `Updated ${d} ${d === 1 ? 'day' : 'days'} ago`;
}
function squadStatus(sq) {
  const start = parseKey(sq.start), end = parseKey(sq.end);
  if (TODAY < start) {
    const n = Math.ceil((start - TODAY) / 86400000);
    return { ended: false, text: `Starts in ${n} ${n === 1 ? 'day' : 'days'}` };
  }
  if (TODAY > end) return { ended: true, text: 'Ended' };
  const day = Math.round((TODAY - start) / 86400000) + 1;
  const total = squadDayCount(sq);
  return { ended: false, text: `Day ${day} of ${total}` };
}

/* ---------- Today card ---------- */
function activeSquadTasks() {
  const todayKey = dateKey(TODAY);
  const out = [];
  (state.squads || []).forEach(sq => {
    if (todayKey < sq.start || todayKey > sq.end) return;
    sq.tasks.forEach(t => out.push({ sq, task: t, done: (sq.myDone || []).includes(t.id) }));
  });
  return out;
}
function todaySquadHtml() {
  const items = activeSquadTasks().map(x => ({ task: x.task, done: x.done, tag: x.sq.name, action: 'squad-task', groupId: x.sq.id }));
  if (typeof activeSessionTasks === 'function') {
    activeSessionTasks().forEach(x => items.push({ task: x.task, done: x.done, tag: x.session.title, action: 'gs-task', groupId: x.session.id }));
  }
  if (!items.length) return '';
  const open = items.filter(x => !x.done).length;
  const rows = items.map(x => `
      <li class="squad-trow ${x.done ? 'is-done' : ''}">
        <button class="todo-check" data-action="${x.action}" data-id="${x.task.id}" data-sq="${x.groupId}" aria-label="Toggle group task">${icon('check')}</button>
        <span class="todo-txt">${esc(x.task.text)}</span>
        <span class="area-tag">${esc(x.tag)}</span>
      </li>`).join('');
  return `
    <section class="card a-squad" data-card="squad" id="cardSquad">
      <div class="card-head">
        <span class="chip">${icon('users')}</span>
        <span class="card-title">Group tasks</span>
        <span class="head-note"><b>${open}</b> open</span>
      </div>
      <ul class="squad-tlist">${rows}</ul>
      <div class="squad-tfoot">Shared with your squad or session. Tick a task here to update your progress.</div>
    </section>`;
}
function toggleSquadTask(taskId, squadId) {
  const sq = (state.squads || []).find(s => s.id === squadId) || (state.squads || []).find(s => s.tasks.some(t => t.id === taskId));
  if (!sq) return;
  if (!Array.isArray(sq.myDone)) sq.myDone = [];
  const at = sq.myDone.indexOf(taskId);
  if (at >= 0) sq.myDone.splice(at, 1); else sq.myDone.push(taskId);
  save();
  renderToday(); renderSquad();
}

/* ---------- Squad view ---------- */
function codeBoxHtml(key, code, hint) {
  if (codeReveal !== key) return '';
  return `<div class="squad-codebox">
      <textarea class="field squad-code" id="squadCode-${key}" readonly rows="3" aria-label="Share code">${esc(code)}</textarea>
      <div class="squad-code-row">
        <button class="btn btn--ghost" type="button" data-action="squad-copy-code" data-key="${key}">${icon('copy')} Copy code</button>
        <span class="squad-hint">${hint}</span>
      </div>
    </div>`;
}
function standingsHtml(sq, rows) {
  const top = Math.max(1, ...rows.map(r => r.st.score));
  return rows.map((r, i) => {
    const pct = Math.round((r.st.score / top) * 100);
    const bits = [];
    bits.push(`${r.st.goalDays} goal ${r.st.goalDays === 1 ? 'day' : 'days'}`);
    if ((sq.metrics || []).includes('habits')) bits.push(`${r.st.habitTicks} habit ticks`);
    bits.push(`${r.st.tasksDone}/${sq.tasks.length} tasks`);
    return `
      <div class="squad-row ${r.me ? 'is-me' : ''}">
        <span class="squad-rank">${i + 1}</span>
        <div class="squad-who">
          <b>${esc(r.name)}${r.me ? ' <em>you</em>' : ''}</b>
          <small class="squad-upd">${esc(fmtUpdated(r))}</small>
        </div>
        <div class="squad-score"><span class="num">${r.st.score}</span><small>pts</small></div>
        <div class="squad-bar"><i style="width:${pct}%"></i></div>
        <div class="squad-subline">${esc(bits.join(' · '))}</div>
      </div>`;
  }).join('');
}
function tasksHtml(sq, rows) {
  if (!sq.tasks.length) return `<div class="squad-empty">No shared tasks in this squad.</div>`;
  return `<ul class="squad-tasklist">${sq.tasks.map(t => {
    const mine = (sq.myDone || []).includes(t.id);
    const doneN = rows.filter(r => (r.t || []).includes(t.id)).length;
    return `
      <li class="squad-trow ${mine ? 'is-done' : ''}">
        <button class="todo-check" data-action="squad-task" data-id="${t.id}" data-sq="${sq.id}" aria-label="Toggle task">${icon('check')}</button>
        <span class="todo-txt">${esc(t.text)}</span>
        <span class="squad-done-n" title="Members who finished this task">${doneN}/${rows.length} done</span>
      </li>`;
  }).join('')}</ul>`;
}
function awardsHtml(sq, rows) {
  const awards = computeAwards(rows);
  if (!awards.length) return `<div class="squad-empty">Add progress or task ticks to unlock awards.</div>`;
  return `<div class="award-grid">${awards.map(a => `
      <div class="award">
        <span class="award-ico">${a.icon}</span>
        <div>
          <b>${esc(a.label)}</b>
          <span class="award-name">${a.names}</span>
          <small>${esc(a.desc)}</small>
        </div>
      </div>`).join('')}</div>`;
}
function squadCardHtml(sq) {
  const rows = squadStandings(sq);
  const st = squadStatus(sq);
  const metricLabels = SQUAD_METRICS.filter(m => (sq.metrics || []).includes(m.id)).map(m => m.short).join(' · ');
  const invite = makeInviteCode(sq);
  const update = makeUpdateCode(sq);
  const revealInvite = codeReveal === sq.id + ':invite';
  const revealUpdate = codeReveal === sq.id + ':update';
  return `
  <section class="card squad-card">
    <div class="card-head">
      <span class="chip">${icon('trophy')}</span>
      <span class="card-title">${esc(sq.name)}</span>
      <span class="head-note ${st.ended ? 'squad-ended' : ''}"><b>${esc(st.text)}</b></span>
    </div>
    <div class="squad-meta">
      <span>${esc(shortDay(sq.start))} – ${esc(shortDay(sq.end))}</span>
      <span class="squad-dot">·</span>
      <span>Counts: ${esc(metricLabels || 'No daily goals')}</span>
      <span class="squad-dot">·</span>
      <span>${rows.length} ${rows.length === 1 ? 'member' : 'members'}</span>
    </div>
    <div class="squad-grid">
      <div class="squad-col">
        <div class="squad-sub">Leaderboard</div>
        ${standingsHtml(sq, rows)}
        <div class="squad-rule">Score: 10 per goal day, 2 per habit tick (when Habits counts), 15 per shared task.</div>
      </div>
      <div class="squad-col">
        <div class="squad-sub">Shared tasks <span>${sq.tasks.length}</span></div>
        ${tasksHtml(sq, rows)}
        <div class="squad-sub squad-sub--awards">${st.ended ? 'Final awards' : 'Awards if it ended today'}</div>
        ${awardsHtml(sq, rows)}
      </div>
    </div>
    <div class="squad-share">
      <div class="squad-share-btns">
        <button class="btn btn--ghost" type="button" data-action="squad-invite" data-id="${sq.id}">${icon('users')} Copy invite code</button>
        <button class="btn" type="button" data-action="squad-share" data-id="${sq.id}">${icon('copy')} Share my update</button>
      </div>
      ${revealInvite ? codeBoxHtml(sq.id + ':invite', invite, 'Send this invite code to a friend. They paste it in Join a squad.') : ''}
      ${revealUpdate ? codeBoxHtml(sq.id + ':update', update, 'Send this update code to your squad. They paste it in Add update below.') : ''}
      <div class="squad-paste-row">
        <textarea class="field squad-paste" id="squadPaste-${sq.id}" rows="2" placeholder="Paste a friend's update code here..." aria-label="Paste update code"></textarea>
        <button class="btn btn--ghost" type="button" data-action="squad-merge" data-id="${sq.id}">Add update</button>
      </div>
    </div>
    <div class="squad-foot">
      <span class="squad-hint">Only competition progress is in a code: name, daily numbers for these dates and task ticks. No journal, notes or to-do text.</span>
      <button class="squad-del" type="button" data-action="squad-del" data-id="${sq.id}">Leave squad</button>
    </div>
  </section>`;
}
function createFormHtml() {
  if (!squadFormOpen) return '';
  const metrics = SQUAD_METRICS.map(m => `<label class="onboard-card"><input type="checkbox" data-sqmetric value="${m.id}" checked /> <span>${m.label}</span></label>`).join('');
  return `
  <section class="card squad-form">
    <div class="card-head">
      <span class="chip">${icon('trophy')}</span>
      <span class="card-title">Create a squad</span>
    </div>
    <div class="squad-form-grid">
      <label>Squad name<input id="sqName" class="field" type="text" maxlength="40" placeholder="e.g. Unit 1 Squad" autocomplete="off" /></label>
      <label>Start<input id="sqStart" class="field" type="date" value="${dateKey(TODAY)}" /></label>
      <label>End<input id="sqEnd" class="field" type="date" value="${dateKey(addDays(TODAY, 6))}" /></label>
    </div>
    <div class="squad-form-block">
      <span class="squad-label">Daily goals that count</span>
      <div class="squad-metrics">${metrics}</div>
    </div>
    <div class="squad-form-block">
      <label>Shared tasks (one per line)<textarea id="sqTasks" class="field" rows="3" placeholder="Revise Unit 1&#10;Walk 30 minutes"></textarea></label>
    </div>
    <div class="squad-form-block">
      <label>Friend PINs (optional, comma separated)<input id="sqPins" class="field" type="text" placeholder="RIYA-7K4Q, AMAN-3P9X" autocomplete="off" /></label>
    </div>
    <div class="squad-form-actions">
      <button class="btn btn--ghost" type="button" data-action="squad-form-toggle">Cancel</button>
      <button class="btn" type="button" data-action="squad-create">${icon('plus')} Create squad</button>
    </div>
  </section>`;
}
function joinFormHtml() {
  if (!joinFormOpen) return '';
  return `
  <section class="card squad-form">
    <div class="card-head">
      <span class="chip">${icon('users')}</span>
      <span class="card-title">Join a squad</span>
    </div>
    <p class="squad-hint">Paste the invite code a friend sent you. It starts with <b>SQ1.</b></p>
    <div class="squad-paste-row">
      <textarea class="field squad-paste" id="sqJoinCode" rows="2" placeholder="SQ1...." aria-label="Invite code"></textarea>
      <button class="btn" type="button" data-action="squad-join">Join squad</button>
    </div>
    <div class="squad-form-actions">
      <button class="btn btn--ghost" type="button" data-action="join-form-toggle">Cancel</button>
    </div>
  </section>`;
}
function renderSquad() {
  const view = $('#view-squad');
  if (!view) return;
  const pin = ensureProfilePin();
  const squads = state.squads || [];
  const html = `
  <div class="page-head">
    <div>
      <h2>Your <em>squad</em></h2>
      <p>Start a friendly competition with friends. Share goals and tasks, watch each other's progress, and win titles at the end.</p>
    </div>
    <span class="spacer"></span>
    <div class="week-nav">
      <button class="btn btn--ghost" type="button" data-action="squad-form-toggle">${icon(squadFormOpen ? 'minus' : 'plus')} Create a squad</button>
      <button class="btn" type="button" data-action="join-form-toggle">${icon('users')} Join a squad</button>
    </div>
  </div>
  <section class="card squad-pin-card">
    <div class="card-head">
      <span class="chip">${icon('star')}</span>
      <span class="card-title">Your PIN</span>
      <span class="head-note">your name in every squad</span>
    </div>
    <div class="squad-pin-row">
      <code class="squad-pin" id="myPin">${esc(pin)}</code>
      <button class="btn btn--ghost" type="button" data-action="copy-pin">${icon('copy')} Copy PIN</button>
    </div>
    <p class="squad-hint">Share your PIN with friends. When they add it to a squad, your progress fills their leaderboard as soon as you send an update code. Your planner stays private.</p>
  </section>
  ${createFormHtml()}
  ${joinFormHtml()}
  <div class="squad-list">
    ${squads.length ? squads.map(squadCardHtml).join('') : `<div class="card docs-empty">${icon('users')}<p>No squads yet. Create one, share the invite code with friends, and start the competition.</p></div>`}
  </div>
  ${typeof sessionsSectionHtml === 'function' ? sessionsSectionHtml() : ''}`;
  view.innerHTML = html;
}

/* ---------- Squad actions ---------- */
function createSquadFromForm() {
  const nameEl = $('#sqName'), startEl = $('#sqStart'), endEl = $('#sqEnd'), tasksEl = $('#sqTasks'), pinsEl = $('#sqPins');
  const name = ((nameEl && nameEl.value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!name) { toast('Give the squad a name.'); if (nameEl) nameEl.focus(); return; }
  const start = startEl ? startEl.value : '';
  const end = endEl ? endEl.value : '';
  if (!isDateKeyStr(start) || !isDateKeyStr(end)) { toast('Pick a start and an end date.'); return; }
  const startD = parseKey(start), endD = parseKey(end);
  if (endD < startD) { toast('The end date must be after the start date.'); return; }
  if ((endD - startD) / 86400000 > 62) { toast('Keep a squad to 62 days or less.'); return; }
  const metrics = $$('#view-squad input[data-sqmetric]:checked').map(i => i.value).filter(x => SQUAD_METRIC_IDS.includes(x));
  if (!metrics.length) { toast('Pick at least one daily goal to count.'); return; }
  const tasks = cleanTasks(((tasksEl && tasksEl.value) || '').split(/\r?\n/).map(line => ({ id: uid(), text: line })).filter(t => t.text.trim()));
  const myPin = ensureProfilePin();
  const pins = Array.from(new Set((((pinsEl && pinsEl.value) || '').toUpperCase().match(/[A-Z0-9]{1,4}-[A-Z0-9]{4}/g) || []))).filter(p => p !== myPin).slice(0, 20);
  const sq = {
    id: uid(), key: uid(), name, start, end, metrics, tasks,
    owner: { pin: myPin, name: myName() },
    myDone: [], members: {}, createdAt: Date.now()
  };
  pins.forEach(p => { sq.members[p] = { p, n: '', u: null, g: [8, 30, 8], d: {}, t: [] }; });
  state.squads.unshift(sq);
  save();
  squadFormOpen = false;
  codeReveal = sq.id + ':invite';
  renderSquad(); renderToday();
  toast('Squad created. Send the invite code to your friends.');
}
function joinSquadFromForm() {
  const el = $('#sqJoinCode');
  const parsed = parseInviteCode(el ? el.value : '');
  if (!parsed) { toast('That invite code is not valid. Check that you pasted all of it.'); return; }
  if ((state.squads || []).some(s => s.key === parsed.key)) { toast('You are already in that squad.'); return; }
  const myPin = ensureProfilePin();
  const sq = {
    id: uid(), key: parsed.key, name: parsed.name, start: parsed.start, end: parsed.end,
    metrics: parsed.metrics, tasks: parsed.tasks,
    owner: { pin: parsed.ownerPin, name: parsed.ownerName },
    myDone: [], members: {}, createdAt: Date.now()
  };
  if (parsed.ownerPin && parsed.ownerPin !== myPin) sq.members[parsed.ownerPin] = { p: parsed.ownerPin, n: parsed.ownerName || 'Invited friend', u: null, g: [8, 30, 8], d: {}, t: [] };
  state.squads.unshift(sq);
  save();
  joinFormOpen = false;
  codeReveal = sq.id + ':update';
  renderSquad(); renderToday();
  toast('Joined <b>' + esc(sq.name) + '</b>. Copy your update code and send it to the squad.');
}
function mergeUpdateFromBox(squadId) {
  const sq = (state.squads || []).find(s => s.id === squadId);
  const box = document.getElementById('squadPaste-' + squadId);
  if (!sq || !box) return;
  const res = applyUpdateTokens(box.value);
  const parts = [];
  if (res.added) parts.push(`${res.added} new`);
  if (res.updated) parts.push(`${res.updated} updated`);
  if (res.old) parts.push(`${res.old} already newer`);
  if (res.invalid) parts.push(`${res.invalid} not valid`);
  if (res.unknown) parts.push(`${res.unknown} for another squad`);
  if (res.added || res.updated) {
    box.value = '';
    renderSquad(); renderToday();
    toast('Progress added: ' + parts.join(', ') + '.');
  } else if (parts.length) {
    toast('Nothing new added (' + parts.join(', ') + ').');
  } else {
    toast('Paste an update code first. It starts with U1.');
  }
}
function bindSquad() {
  const view = $('#view-squad');
  if (!view) return;
  view.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    if (act === 'copy-pin') { copyText(ensureProfilePin(), 'PIN copied.'); return; }
    if (act === 'squad-form-toggle') { squadFormOpen = !squadFormOpen; if (squadFormOpen) joinFormOpen = false; renderSquad(); return; }
    if (act === 'join-form-toggle') { joinFormOpen = !joinFormOpen; if (joinFormOpen) squadFormOpen = false; renderSquad(); return; }
    if (act === 'squad-create') { createSquadFromForm(); return; }
    if (act === 'squad-join') { joinSquadFromForm(); return; }
    if (act === 'squad-task') { toggleSquadTask(el.dataset.id, el.dataset.sq); return; }
    if (act === 'squad-copy-code') {
      const ta = document.getElementById('squadCode-' + el.dataset.key);
      if (ta) copyText(ta.value, 'Code copied.');
      return;
    }
    const sq = (state.squads || []).find(s => s.id === el.dataset.id);
    if (!sq && ['squad-invite', 'squad-share', 'squad-merge', 'squad-del'].includes(act)) return;
    if (act === 'squad-invite') {
      codeReveal = sq.id + ':invite';
      renderSquad();
      copyText(makeInviteCode(sq), 'Invite code copied. Send it to a friend.');
      return;
    }
    if (act === 'squad-share') {
      codeReveal = sq.id + ':update';
      renderSquad();
      copyText(makeUpdateCode(sq), 'Update code copied. Send it to your squad.');
      return;
    }
    if (act === 'squad-merge') { mergeUpdateFromBox(sq.id); return; }
    if (act === 'squad-del') {
      if (!confirm(`Leave "${sq.name}"? Your progress in this squad will be removed from this planner.`)) return;
      state.squads = state.squads.filter(s => s.id !== sq.id);
      save(); renderSquad(); renderToday();
      toast('Left the squad.');
    }
  });
  view.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id && e.target.id.indexOf('squadPaste-') === 0) {
      e.preventDefault();
      const b = view.querySelector(`[data-action="squad-merge"][data-id="${e.target.id.slice(11)}"]`);
      if (b) b.click();
    }
  });
}
