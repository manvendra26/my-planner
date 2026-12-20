/* ============================================================
   Group sessions with a host. Local-first, code based.
   Host owns the task list. Students join with a session code,
   tick their own tasks, and send progress back by update code.
   Personal notes are locked with the student's PIN (AES-GCM).
   ============================================================ */

let gsHostOpen = false;
let gsJoinOpen = false;
let gsNoteOpenKey = '';
let gsLastNote = null;
const NOTE_ITERATIONS = 60000;

/* ---------- bytes <-> base64url ---------- */
function bytesToB64u(bytes) {
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uToBytes(s) {
  let t = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const bin = atob(t);
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
function hasNoteCrypto() { return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues); }
async function noteKey(pin, salt) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: NOTE_ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}
async function makeNoteCode(session, toPin, text) {
  if (!hasNoteCrypto()) throw new Error('nocrypto');
  const payload = JSON.stringify({
    v: 1, q: session.key, to: toPin, from: ensureProfilePin(), fromName: myName(), at: Date.now(), text: String(text).slice(0, 500)
  });
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await noteKey(toPin, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(payload)));
  const all = new Uint8Array(salt.length + iv.length + ct.length);
  all.set(salt, 0); all.set(iv, salt.length); all.set(ct, salt.length + iv.length);
  return 'N1.' + bytesToB64u(all);
}
async function readNoteCode(text) {
  const m = String(text || '').match(/N1\.[A-Za-z0-9_-]+/);
  if (!m || m[0].length > 20000 || !hasNoteCrypto()) return null;
  try {
    const bytes = b64uToBytes(m[0].slice(3));
    if (bytes.length < 16 + 12 + 17) return null;
    const salt = bytes.slice(0, 16), iv = bytes.slice(16, 28), ct = bytes.slice(28);
    const pin = ensureProfilePin();
    const key = await noteKey(pin, salt);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    const o = JSON.parse(new TextDecoder().decode(plain));
    if (!o || o.v !== 1 || String(o.to || '').toUpperCase() !== pin) return null;
    return {
      q: String(o.q || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24),
      from: String(o.from || '').toUpperCase().slice(0, 12),
      fromName: String(o.fromName || 'Host').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Host',
      at: Number(o.at) || Date.now(),
      text: String(o.text || '').slice(0, 500)
    };
  } catch (e) { return null; }
}

/* ---------- session codes ---------- */
function makeSessionCode(session) {
  const o = {
    v: 1, k: session.key, ti: session.title, s: session.start, e: session.end,
    g: session.goals, t: session.tasks.map(t => [t.id, t.text]),
    hp: session.hostPin || '', hn: session.hostName || ''
  };
  return 'G1.' + b64uEncode(JSON.stringify(o));
}
function parseSessionToken(tok) {
  try {
    const o = JSON.parse(b64uDecode(String(tok).replace(/^G1\./, '')));
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    if (!isDateKeyStr(o.s) || !isDateKeyStr(o.e)) return null;
    const start = parseKey(o.s), end = parseKey(o.e);
    if (end < start || (end - start) / 86400000 > 62) return null;
    const title = String(o.ti || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!title) return null;
    const goals = (Array.isArray(o.g) ? o.g : []).filter(x => SQUAD_METRIC_IDS.includes(x));
    if (!goals.length) return null;
    const key = String(o.k || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
    if (!key) return null;
    const tasks = cleanTasks(o.t);
    const hp = String(o.hp || '').toUpperCase();
    const hostPin = /^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(hp) ? hp : '';
    const hostName = String(o.hn || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return { key, title, start: o.s, end: o.e, goals, tasks, hostPin, hostName };
  } catch (e) { return null; }
}
function parseSessionCode(text) {
  const m = String(text || '').match(/G1\.[A-Za-z0-9_-]+/);
  return m && m[0].length <= 20000 ? parseSessionToken(m[0]) : null;
}

/* ---------- data ---------- */
function normalizeSessions(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(raw => {
    if (!raw || typeof raw !== 'object') return;
    const key = (txt(raw.key) || txt(raw.id) || uid()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) || uid();
    const start = isDateKeyStr(raw.start) ? raw.start : dateKey(TODAY);
    let end = isDateKeyStr(raw.end) ? raw.end : dateKey(addDays(TODAY, 6));
    if (parseKey(end) < parseKey(start)) end = start;
    const goals = (Array.isArray(raw.goals) ? raw.goals : SQUAD_METRIC_IDS).filter(x => SQUAD_METRIC_IDS.includes(x));
    const tasks = cleanTasks(raw.tasks);
    const taskIds = new Set(tasks.map(t => t.id));
    const members = {};
    if (raw.members && typeof raw.members === 'object' && !Array.isArray(raw.members)) {
      Object.keys(raw.members).forEach(pin => {
        const m = raw.members[pin];
        const p = txt(pin).toUpperCase();
        if (!m || typeof m !== 'object' || !/^[A-Z0-9]{1,4}-[A-Z0-9]{4}$/.test(p)) return;
        const d = {};
        if (m.d && typeof m.d === 'object' && !Array.isArray(m.d)) {
          Object.keys(m.d).slice(0, 70).forEach(k => { if (isDateKeyStr(k)) d[k] = m.d[k]; });
        }
        members[p] = {
          p,
          n: txt(m.n).replace(/\s+/g, ' ').trim().slice(0, 40),
          u: Number(m.u) || null,
          g: Array.isArray(m.g) ? m.g.slice(0, 3).map(x => clamp(Number(x) || 0, 0, 9999)) : [8, 30, 8],
          d,
          t: Array.isArray(m.t) ? m.t.map(String).filter(id => taskIds.has(id)) : []
        };
      });
    }
    const cleanNote = (n, dir) => {
      if (!n || typeof n !== 'object') return null;
      const text = txt(n.text).slice(0, 500);
      if (!text.trim()) return null;
      const o = {
        id: (txt(n.id) || uid()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) || uid(),
        at: Number(n.at) || Date.now(),
        text
      };
      if (dir === 'sent') {
        o.to = txt(n.to).toUpperCase();
        o.toName = txt(n.toName).replace(/\s+/g, ' ').trim().slice(0, 40);
        o.code = txt(n.code).slice(0, 20000);
      } else {
        o.from = txt(n.from).toUpperCase().slice(0, 12);
        o.fromName = (txt(n.fromName) || 'Host').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Host';
      }
      return o;
    };
    out.push({
      id: String(raw.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || uid(),
      key,
      role: raw.role === 'host' ? 'host' : 'student',
      title: (txt(raw.title) || 'Group session').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Group session',
      hostPin: txt(raw.hostPin).toUpperCase().slice(0, 12),
      hostName: txt(raw.hostName).replace(/\s+/g, ' ').trim().slice(0, 40),
      start, end, goals, tasks,
      myDone: Array.isArray(raw.myDone) ? raw.myDone.map(String).filter(id => taskIds.has(id)) : [],
      members,
      notes: Array.isArray(raw.notes) ? raw.notes.map(n => cleanNote(n, 'in')).filter(Boolean).slice(-100) : [],
      sent: Array.isArray(raw.sent) ? raw.sent.map(n => cleanNote(n, 'sent')).filter(Boolean).slice(-100) : [],
      createdAt: Number(raw.createdAt) || Date.now()
    });
  });
  return out;
}
function findSessionByKey(key) { return (state.sessions || []).find(s => s.key === key) || null; }
function gsStatus(s) { return squadStatus(s); }

function sessionRows(s) {
  const rows = Object.keys(s.members || {}).map(pin => {
    const m = s.members[pin];
    const mm = { p: m.p, n: m.n || 'Student', u: m.u, g: m.g || [8, 30, 8], d: m.d || {}, t: m.t || [] };
    return { pin: m.p, name: mm.n, me: false, u: m.u || null, t: m.t || [], st: memberStats(mm, s) };
  });
  rows.sort((a, b) => b.st.score - a.st.score || b.st.goalDays - a.st.goalDays || b.st.tasksDone - a.st.tasksDone || a.name.localeCompare(b.name));
  return rows;
}
function activeSessionTasks() {
  const todayKey = dateKey(TODAY);
  const out = [];
  (state.sessions || []).forEach(s => {
    if (s.role !== 'student') return;
    if (todayKey < s.start || todayKey > s.end) return;
    s.tasks.forEach(t => out.push({ session: s, task: t, done: (s.myDone || []).includes(t.id) }));
  });
  return out;
}
function toggleSessionTask(taskId, sessionId) {
  const s = (state.sessions || []).find(x => x.id === sessionId) || (state.sessions || []).find(x => x.tasks.some(t => t.id === taskId));
  if (!s) return;
  if (!Array.isArray(s.myDone)) s.myDone = [];
  const at = s.myDone.indexOf(taskId);
  if (at >= 0) s.myDone.splice(at, 1); else s.myDone.push(taskId);
  save();
  renderToday(); renderSquad();
}

/* ---------- section html (inside Squad view) ---------- */
function gsHostFormHtml() {
  if (!gsHostOpen) return '';
  const goals = SQUAD_METRICS.map(m => `<label class="onboard-card"><input type="checkbox" data-gsgoal value="${m.id}" checked /> <span>${m.label}</span></label>`).join('');
  return `
  <section class="card squad-form gs-form">
    <div class="card-head">
      <span class="chip">${icon('users')}</span>
      <span class="card-title">Host a group session</span>
    </div>
    <div class="squad-form-grid">
      <label>Session title<input id="gsTitle" class="field" type="text" maxlength="60" placeholder="e.g. Unit 1 Revision Sprint" autocomplete="off" /></label>
      <label>Start<input id="gsStart" class="field" type="date" value="${dateKey(TODAY)}" /></label>
      <label>End<input id="gsEnd" class="field" type="date" value="${dateKey(addDays(TODAY, 6))}" /></label>
    </div>
    <div class="squad-form-block">
      <span class="squad-label">Daily goals that count</span>
      <div class="squad-metrics">${goals}</div>
    </div>
    <div class="squad-form-block">
      <label>Task list (one per line, only you can edit it)<textarea id="gsTasks" class="field" rows="3" placeholder="Read pages 10 to 20&#10;Solve exercise 1 to 5"></textarea></label>
    </div>
    <div class="gs-warn">Students will see this list read-only. To change it later, edit here and send the new session code to the class.</div>
    <div class="squad-form-actions">
      <button class="btn btn--ghost" type="button" data-action="gs-host-toggle">Cancel</button>
      <button class="btn" type="button" data-action="gs-create">${icon('plus')} Start session</button>
    </div>
  </section>`;
}
function gsJoinFormHtml() {
  if (!gsJoinOpen) return '';
  return `
  <section class="card squad-form gs-form">
    <div class="card-head">
      <span class="chip">${icon('link')}</span>
      <span class="card-title">Join a group session</span>
    </div>
    <p class="squad-hint">Paste the session code your host sent you. It starts with <b>G1.</b></p>
    <div class="squad-paste-row">
      <textarea class="field squad-paste" id="gsJoinCode" rows="2" placeholder="G1...." aria-label="Session code"></textarea>
      <button class="btn" type="button" data-action="gs-join">Join session</button>
    </div>
    <div class="squad-form-actions">
      <button class="btn btn--ghost" type="button" data-action="gs-join-toggle">Cancel</button>
    </div>
  </section>`;
}
function gsReceivedNotesHtml(s) {
  if (!s.notes.length) return '';
  return `<div class="gs-notes">
      <div class="squad-sub">Notes from your host <span>${s.notes.length}</span></div>
      ${s.notes.slice().reverse().map(n => `
        <div class="gs-note">
          <div class="gs-note-head"><b>${esc(n.fromName || 'Host')}</b><span>${esc(shortDay(dateKey(new Date(n.at))))}</span></div>
          <p>${esc(n.text)}</p>
        </div>`).join('')}
    </div>`;
}
function gsSentLogHtml(s) {
  if (!s.sent.length) return '';
  return `<div class="gs-sent">
      <div class="squad-sub">Sent notes <span>${s.sent.length}</span></div>
      ${s.sent.slice().reverse().slice(0, 12).map(n => `
        <div class="gs-sent-row">
          <div class="gs-sent-info"><b>${esc(n.toName || n.to || 'Student')}</b><span>${esc(shortDay(dateKey(new Date(n.at))))}</span><p>${esc(n.text)}</p></div>
          <button class="btn btn--ghost gs-mini" type="button" data-action="gs-copy-sent" data-id="${s.id}" data-nid="${n.id}" title="Copy the locked note code again">${icon('copy')} Code</button>
        </div>`).join('')}
    </div>`;
}
function gsHostCardHtml(s) {
  const rows = sessionRows(s);
  const st = gsStatus(s);
  const goalLabels = SQUAD_METRICS.filter(m => s.goals.includes(m.id)).map(m => m.short).join(' · ');
  const invite = makeSessionCode(s);
  const noteKey = (pin) => s.id + '|' + pin;
  const tasksHtml = s.tasks.length ? `<ul class="squad-tasklist gs-host-tasks">${s.tasks.map(t => `
      <li class="squad-trow">
        <span class="gs-bullet"></span>
        <span class="todo-txt">${esc(t.text)}</span>
        <button class="icon-ghost" type="button" data-action="gs-task-del" data-id="${s.id}" data-tid="${t.id}" title="Remove task" aria-label="Remove task">${icon('trash')}</button>
      </li>`).join('')}</ul>` : `<div class="squad-empty">No tasks yet. Add one below.</div>`;
  const rosterHtml = rows.length ? rows.map((r, i) => {
    const top = Math.max(1, ...rows.map(x => x.st.score));
    const pct = Math.round((r.st.score / top) * 100);
    const key = noteKey(r.pin);
    const open = gsNoteOpenKey === key;
    const showCode = gsLastNote && gsLastNote.session === s.id && gsLastNote.pin === r.pin;
    const bits = [`${r.st.goalDays} goal ${r.st.goalDays === 1 ? 'day' : 'days'}`, `${r.st.habitTicks} habit ticks`, `${r.st.tasksDone}/${s.tasks.length} tasks`];
    return `
      <div class="gs-student">
        <div class="squad-row">
          <span class="squad-rank">${i + 1}</span>
          <div class="squad-who">
            <b>${esc(r.name)}</b>
            <small class="squad-upd">PIN ${esc(r.pin)} · ${esc(fmtUpdated(r))}</small>
          </div>
          <div class="squad-score"><span class="num">${r.st.score}</span><small>pts</small></div>
          <div class="squad-bar"><i style="width:${pct}%"></i></div>
          <div class="squad-subline">${esc(bits.join(' · '))}</div>
          <button class="btn btn--ghost gs-note-btn" type="button" data-action="gs-note-toggle" data-id="${s.id}" data-pin="${r.pin}">${icon('pen')} ${open ? 'Close note' : 'Personal note'}</button>
        </div>
        ${open ? `<div class="gs-note-box">
          <textarea class="field" id="gsNoteText-${s.id}-${r.pin}" rows="2" maxlength="400" placeholder="Write a short note for ${esc(r.name)}..."></textarea>
          <div class="gs-note-actions">
            <span class="squad-hint">Locked for ${esc(r.pin)}. Send the code to the student privately.</span>
            <button class="btn btn--ghost" type="button" data-action="gs-note-toggle" data-id="${s.id}" data-pin="${r.pin}">Cancel</button>
            <button class="btn" type="button" data-action="gs-note-send" data-id="${s.id}" data-pin="${r.pin}">Lock &amp; make code</button>
          </div>
        </div>` : ''}
        ${showCode ? `<div class="squad-codebox gs-note-code">
          <textarea class="field squad-code" id="gsNoteCode-${s.id}" readonly rows="3" aria-label="Locked note code">${esc(gsLastNote.code)}</textarea>
          <div class="squad-code-row">
            <button class="btn btn--ghost" type="button" data-action="gs-copy-lastnote">${icon('copy')} Copy note code</button>
            <span class="squad-hint">Send this privately to ${esc(r.name)}. Only their PIN opens it.</span>
          </div>
        </div>` : ''}
      </div>`;
  }).join('') : `<div class="squad-empty">No students yet. Copy the session code below and send it to the class. Their progress appears here when they send you their update code.</div>`;
  return `
  <section class="card squad-card gs-card">
    <div class="card-head">
      <span class="chip">${icon('users')}</span>
      <span class="card-title">${esc(s.title)}</span>
      <span class="head-note ${st.ended ? 'squad-ended' : ''}"><b>${esc(st.text)}</b> · You host</span>
    </div>
    <div class="squad-meta">
      <span>${esc(shortDay(s.start))} – ${esc(shortDay(s.end))}</span>
      <span class="squad-dot">·</span>
      <span>Counts: ${esc(goalLabels)}</span>
      <span class="squad-dot">·</span>
      <span>${rows.length} ${rows.length === 1 ? 'student' : 'students'}</span>
    </div>
    <div class="squad-grid">
      <div class="squad-col">
        <div class="squad-sub">Task list <span>only you can edit</span></div>
        ${tasksHtml}
        <div class="plan-add gs-task-add">
          <input id="gsNewTask-${s.id}" class="field" type="text" maxlength="140" placeholder="Add a task for the class..." autocomplete="off" />
          <button class="step step--accent" type="button" data-action="gs-task-add" data-id="${s.id}" aria-label="Add task">${icon('plus')}</button>
        </div>
        <div class="squad-sub gs-sub-gap">Share</div>
        <div class="squad-share-btns">
          <button class="btn" type="button" data-action="gs-invite" data-id="${s.id}">${icon('link')} Copy session code</button>
        </div>
        ${codeReveal === s.id + ':invite' ? codeBoxHtml(s.id + ':invite', invite, 'Send this session code to your students. After you edit the task list, copy it again so they can refresh.') : ''}
        <div class="squad-hint">Students paste their update codes below to show their progress.</div>
        <div class="squad-paste-row">
          <textarea class="field squad-paste" id="squadPaste-${s.id}" rows="2" placeholder="Paste a student's update code here..." aria-label="Paste student update code"></textarea>
          <button class="btn btn--ghost" type="button" data-action="gs-merge" data-id="${s.id}">Add progress</button>
        </div>
      </div>
      <div class="squad-col">
        <div class="squad-sub">Class progress <span>${rows.length}</span></div>
        ${rosterHtml}
        <div class="squad-rule">Score: 10 per goal day, 2 per habit tick (when Habits counts), 15 per shared task.</div>
        <div class="squad-sub squad-sub--awards">${st.ended ? 'Final awards' : 'Awards if it ended today'}</div>
        ${rows.length ? awardsHtml(s, rows) : `<div class="squad-empty">Awards appear when students send progress.</div>`}
        ${gsSentLogHtml(s)}
      </div>
    </div>
    <div class="squad-foot">
      <span class="squad-hint">Only the host can edit this list. Students can only tick their own progress. Notes are locked with the student's PIN before they leave this planner.</span>
      <button class="squad-del" type="button" data-action="gs-del" data-id="${s.id}">Delete session</button>
    </div>
  </section>`;
}
function gsStudentCardHtml(s) {
  const st = gsStatus(s);
  const goalLabels = SQUAD_METRICS.filter(m => s.goals.includes(m.id)).map(m => m.short).join(' · ');
  const me = myMemberRecord(s);
  const my = memberStats(me, s);
  const tasksHtml = s.tasks.length ? `<ul class="squad-tasklist gs-student-tasks">${s.tasks.map(t => {
    const done = (s.myDone || []).includes(t.id);
    return `
      <li class="squad-trow ${done ? 'is-done' : ''}">
        <button class="todo-check" type="button" data-action="gs-task" data-id="${t.id}" data-sq="${s.id}" aria-label="Toggle task">${icon('check')}</button>
        <span class="todo-txt">${esc(t.text)}</span>
      </li>`;
  }).join('')}</ul>` : `<div class="squad-empty">Your host has not added tasks yet.</div>`;
  return `
  <section class="card squad-card gs-card">
    <div class="card-head">
      <span class="chip">${icon('users')}</span>
      <span class="card-title">${esc(s.title)}</span>
      <span class="head-note ${st.ended ? 'squad-ended' : ''}"><b>${esc(st.text)}</b> · Hosted by ${esc(s.hostName || 'your host')}</span>
    </div>
    <div class="squad-meta">
      <span>${esc(shortDay(s.start))} – ${esc(shortDay(s.end))}</span>
      <span class="squad-dot">·</span>
      <span>Counts: ${esc(goalLabels)}</span>
      <span class="squad-dot">·</span>
      <span>${s.tasks.length} ${s.tasks.length === 1 ? 'task' : 'tasks'}</span>
    </div>
    <div class="squad-grid">
      <div class="squad-col">
        <div class="squad-sub">Task list <span>read only</span></div>
        ${tasksHtml}
        ${gsReceivedNotesHtml(s)}
      </div>
      <div class="squad-col">
        <div class="squad-sub">Your progress</div>
        <div class="gs-my">
          <div class="gs-my-score"><span class="num">${my.score}</span><small>pts</small></div>
          <div class="gs-my-bits">${my.goalDays} goal ${my.goalDays === 1 ? 'day' : 'days'} · ${my.habitTicks} habit ticks · ${my.tasksDone}/${s.tasks.length} tasks</div>
        </div>
        <div class="squad-share-btns">
          <button class="btn" type="button" data-action="gs-share" data-id="${s.id}">${icon('copy')} Share my update</button>
        </div>
        ${codeReveal === s.id + ':update' ? codeBoxHtml(s.id + ':update', makeUpdateCode(s), 'Send this update code to your host. It has only your numbers and task ticks for these dates.') : ''}
        <div class="squad-sub gs-sub-gap">Notes from your host</div>
        <div class="squad-hint">Paste a note code you got from your host. It opens only with your PIN.</div>
        <div class="squad-paste-row">
          <textarea class="field squad-paste" id="gsNoteIn-${s.id}" rows="2" placeholder="Paste a note code here..." aria-label="Paste note code"></textarea>
          <button class="btn btn--ghost" type="button" data-action="gs-note-add" data-id="${s.id}">Open note</button>
        </div>
      </div>
    </div>
    <div class="squad-foot">
      <span class="squad-hint">Only your host can edit the task list. Your journal, todos and notes stay on your device.</span>
      <button class="squad-del" type="button" data-action="gs-del" data-id="${s.id}">Leave session</button>
    </div>
  </section>`;
}
function sessionsSectionHtml() {
  const list = state.sessions || [];
  return `
  <div class="gs-section">
    <div class="gs-head">
      <div>
        <h3>Group <em>sessions</em></h3>
        <p>For classes and teams. The host sets the task list; students join with a session code and send back progress. The host can send a private note to any student.</p>
      </div>
      <div class="week-nav">
        <button class="btn btn--ghost" type="button" data-action="gs-host-toggle">${icon(gsHostOpen ? 'minus' : 'plus')} Host a session</button>
        <button class="btn" type="button" data-action="gs-join-toggle">${icon('link')} Join a session</button>
      </div>
    </div>
    ${gsHostFormHtml()}
    ${gsJoinFormHtml()}
    <div class="squad-list">
      ${list.length ? list.map(s => s.role === 'host' ? gsHostCardHtml(s) : gsStudentCardHtml(s)).join('') : `<div class="card docs-empty">${icon('users')}<p>No group sessions yet. A host starts one and shares the code. Students join with it.</p></div>`}
    </div>
  </div>`;
}

/* ---------- actions ---------- */
function gsCreateFromForm() {
  const titleEl = $('#gsTitle'), startEl = $('#gsStart'), endEl = $('#gsEnd'), tasksEl = $('#gsTasks');
  const title = ((titleEl && titleEl.value) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!title) { toast('Give the session a title.'); if (titleEl) titleEl.focus(); return; }
  const start = startEl ? startEl.value : '', end = endEl ? endEl.value : '';
  if (!isDateKeyStr(start) || !isDateKeyStr(end)) { toast('Pick a start and an end date.'); return; }
  const startD = parseKey(start), endD = parseKey(end);
  if (endD < startD) { toast('The end date must be after the start date.'); return; }
  if ((endD - startD) / 86400000 > 62) { toast('Keep a session to 62 days or less.'); return; }
  const goals = $$('#view-squad input[data-gsgoal]:checked').map(i => i.value).filter(x => SQUAD_METRIC_IDS.includes(x));
  if (!goals.length) { toast('Pick at least one daily goal to count.'); return; }
  const tasks = cleanTasks(((tasksEl && tasksEl.value) || '').split(/\r?\n/).map(line => ({ id: uid(), text: line })).filter(t => t.text.trim()));
  const s = {
    id: uid(), key: uid(), role: 'host', title, hostPin: ensureProfilePin(), hostName: myName(),
    start, end, goals, tasks, myDone: [], members: {}, notes: [], sent: [], createdAt: Date.now()
  };
  state.sessions.unshift(s);
  save();
  gsHostOpen = false;
  codeReveal = s.id + ':invite';
  renderSquad(); renderToday();
  toast('Session started. Copy the session code and send it to your students.');
}
function gsJoinFromForm() {
  const el = $('#gsJoinCode');
  const parsed = parseSessionCode(el ? el.value : '');
  if (!parsed) { toast('That session code is not valid. Check that you pasted all of it.'); return; }
  const existing = findSessionByKey(parsed.key);
  if (existing && existing.role === 'host') { toast('You host this session, so it is already in your list.'); return; }
  if (existing) {
    existing.title = parsed.title; existing.start = parsed.start; existing.end = parsed.end;
    existing.goals = parsed.goals; existing.tasks = parsed.tasks;
    existing.hostPin = parsed.hostPin || existing.hostPin; existing.hostName = parsed.hostName || existing.hostName;
    const ids = new Set(parsed.tasks.map(t => t.id));
    existing.myDone = (existing.myDone || []).filter(id => ids.has(id));
    save(); gsJoinOpen = false; codeReveal = existing.id + ':update';
    renderSquad(); renderToday();
    toast('Session list updated from the code.');
    return;
  }
  const s = {
    id: uid(), key: parsed.key, role: 'student', title: parsed.title, hostPin: parsed.hostPin, hostName: parsed.hostName,
    start: parsed.start, end: parsed.end, goals: parsed.goals, tasks: parsed.tasks,
    myDone: [], members: {}, notes: [], sent: [], createdAt: Date.now()
  };
  state.sessions.unshift(s);
  save(); gsJoinOpen = false; codeReveal = s.id + ':update';
  renderSquad(); renderToday();
  toast('Joined <b>' + esc(s.title) + '</b>. Tick tasks, then copy your update code for your host.');
}
function gsMergeFromBox(sessionId) {
  const s = (state.sessions || []).find(x => x.id === sessionId);
  const box = document.getElementById('squadPaste-' + sessionId);
  if (!s || !box) return;
  const res = applyUpdateTokens(box.value);
  const parts = [];
  if (res.added) parts.push(`${res.added} new`);
  if (res.updated) parts.push(`${res.updated} updated`);
  if (res.old) parts.push(`${res.old} already newer`);
  if (res.invalid) parts.push(`${res.invalid} not valid`);
  if (res.unknown) parts.push(`${res.unknown} for another group`);
  if (res.added || res.updated) { box.value = ''; renderSquad(); renderToday(); toast('Progress added: ' + parts.join(', ') + '.'); }
  else if (parts.length) toast('Nothing new added (' + parts.join(', ') + ').');
  else toast('Paste a student update code first. It starts with U1.');
}
function gsAddTask(sessionId) {
  const s = (state.sessions || []).find(x => x.id === sessionId);
  const inp = document.getElementById('gsNewTask-' + sessionId);
  if (!s || !inp || s.role !== 'host') return;
  const text = inp.value.replace(/\s+/g, ' ').trim().slice(0, 140);
  if (!text) { inp.focus(); return; }
  if (s.tasks.length >= 20) { toast('A session can have up to 20 tasks.'); return; }
  s.tasks.push({ id: uid(), text });
  save(); renderSquad(); renderToday();
  const f = document.getElementById('gsNewTask-' + sessionId); if (f) f.focus();
  toast('Task added. Copy the session code again so students get the new list.');
}
async function gsSendNote(sessionId, pin) {
  const s = (state.sessions || []).find(x => x.id === sessionId);
  const ta = document.getElementById(`gsNoteText-${sessionId}-${pin}`);
  if (!s || !ta) return;
  const text = ta.value.replace(/[ \t]+/g, ' ').trim().slice(0, 400);
  if (!text) { toast('Write a note first.'); ta.focus(); return; }
  if (!hasNoteCrypto()) { toast('Notes need a secure window (https or localhost) in a modern browser.'); return; }
  try {
    const code = await makeNoteCode(s, pin, text);
    const m = s.members[pin];
    const toName = (m && m.n) || 'Student';
    const note = { id: uid(), to: pin, toName, at: Date.now(), text, code };
    s.sent.push(note);
    if (s.sent.length > 100) s.sent = s.sent.slice(-100);
    save();
    gsLastNote = { session: sessionId, pin, code };
    gsNoteOpenKey = '';
    renderSquad();
    const el = document.getElementById('gsNoteCode-' + sessionId);
    if (el) { try { el.focus(); el.select(); } catch (e) {} }
    toast('Note locked for ' + esc(toName) + '. Send the code privately.');
  } catch (e) {
    toast('Could not lock that note. Try again.');
  }
}
async function gsOpenNote(sessionId) {
  const s = (state.sessions || []).find(x => x.id === sessionId);
  const box = document.getElementById('gsNoteIn-' + sessionId);
  if (!s || !box) return;
  if (!box.value.trim()) { toast('Paste a note code first. It starts with N1.'); return; }
  if (!hasNoteCrypto()) { toast('Notes need a secure window (https or localhost) in a modern browser.'); return; }
  const n = await readNoteCode(box.value);
  if (!n) { toast('That note did not open. It is not for your PIN, or the code is damaged.'); return; }
  if (n.q !== s.key) { toast('That note belongs to a different session.'); return; }
  if (s.notes.some(x => x.from === n.from && x.at === n.at && x.text === n.text)) { toast('That note is already in your list.'); return; }
  s.notes.push({ id: uid(), from: n.from, fromName: n.fromName, at: n.at, text: n.text });
  if (s.notes.length > 100) s.notes = s.notes.slice(-100);
  save(); renderSquad();
  toast('Note added from ' + esc(n.fromName) + '.');
}

function bindSessions() {
  const view = $('#view-squad');
  if (!view) return;
  view.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    if (!act.startsWith('gs-')) return;
    if (act === 'gs-host-toggle') { gsHostOpen = !gsHostOpen; if (gsHostOpen) gsJoinOpen = false; renderSquad(); return; }
    if (act === 'gs-join-toggle') { gsJoinOpen = !gsJoinOpen; if (gsJoinOpen) gsHostOpen = false; renderSquad(); return; }
    if (act === 'gs-create') { gsCreateFromForm(); return; }
    if (act === 'gs-join') { gsJoinFromForm(); return; }
    if (act === 'gs-task') { toggleSessionTask(el.dataset.id, el.dataset.sq); return; }
    if (act === 'gs-note-toggle') {
      const key = el.dataset.id + '|' + el.dataset.pin;
      gsNoteOpenKey = gsNoteOpenKey === key ? '' : key;
      renderSquad();
      return;
    }
    if (act === 'gs-copy-lastnote') {
      if (gsLastNote && gsLastNote.code) copyText(gsLastNote.code, 'Note code copied. Send it to the student privately.');
      return;
    }
    const s = (state.sessions || []).find(x => x.id === el.dataset.id);
    if (!s) return;
    if (act === 'gs-task-add') { gsAddTask(s.id); return; }
    if (act === 'gs-task-del') {
      if (s.role !== 'host') return;
      const t = s.tasks.find(x => x.id === el.dataset.tid);
      if (!t) return;
      if (!confirm(`Remove "${t.text}" from the list? Send the new session code to students after this.`)) return;
      s.tasks = s.tasks.filter(x => x.id !== t.id);
      save(); renderSquad(); renderToday();
      toast('Task removed. Copy the session code again so students get the new list.');
      return;
    }
    if (act === 'gs-invite') {
      if (s.role !== 'host') return;
      codeReveal = s.id + ':invite';
      renderSquad();
      copyText(makeSessionCode(s), 'Session code copied. Send it to your students.');
      return;
    }
    if (act === 'gs-share') {
      if (s.role !== 'student') return;
      codeReveal = s.id + ':update';
      renderSquad();
      copyText(makeUpdateCode(s), 'Update code copied. Send it to your host.');
      return;
    }
    if (act === 'gs-merge') { if (s.role === 'host') gsMergeFromBox(s.id); return; }
    if (act === 'gs-note-send') { if (s.role === 'host') gsSendNote(s.id, el.dataset.pin); return; }
    if (act === 'gs-note-add') { if (s.role === 'student') gsOpenNote(s.id); return; }
    if (act === 'gs-copy-sent') {
      const n = s.sent.find(x => x.id === el.dataset.nid);
      if (n && n.code) copyText(n.code, 'Note code copied. Send it to the student privately.');
      return;
    }
    if (act === 'gs-del') {
      if (!confirm(s.role === 'host' ? 'Delete this session and all its progress from this planner?' : 'Leave this session?')) return;
      state.sessions = state.sessions.filter(x => x.id !== s.id);
      if (gsLastNote && gsLastNote.session === s.id) gsLastNote = null;
      save(); renderSquad(); renderToday();
      toast(s.role === 'host' ? 'Session deleted.' : 'Left the session.');
    }
  });
  view.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.id) return;
    if (e.target.id.indexOf('squadPaste-') === 0) {
      e.preventDefault();
      const b = view.querySelector(`[data-action="gs-merge"][data-id="${e.target.id.slice(11)}"]`);
      if (b) b.click();
    } else if (e.target.id.indexOf('gsNewTask-') === 0) {
      e.preventDefault();
      const b = view.querySelector(`[data-action="gs-task-add"][data-id="${e.target.id.slice(10)}"]`);
      if (b) b.click();
    }
  });
}
